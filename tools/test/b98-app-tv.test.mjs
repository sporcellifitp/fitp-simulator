// B98 TV.1 · gioco e pagina del telefono nella stessa app (Super Shot per Android, docs/b98/tv.md §6): trasporto dal ponte
// dell'app (site/js/tennis/app-transport.js) con la stessa forma di LanPeer. Qui due «pagine» finte (due oggetti window)
// collegate da un ponte che consegna il testo all'altra, come farà l'app.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AppPeer, isAppMode, ponteApp, aBase64, daBase64, perLaTv } from '../../site/js/tennis/app-transport.js';

const LINK = fs.readFileSync(new URL('../../site/js/tennis/link.js', import.meta.url), 'utf8');
const PHONE = fs.readFileSync(new URL('../../site/js/tennis/racchetta.js', import.meta.url), 'utf8');
const GIOCO = fs.readFileSync(new URL('../../natpf-tennis/src/natpf/natpf_phone_racket.js', import.meta.url), 'utf8');

// ponte finto: invia(testo) → l'altra pagina riceve window.__superShotApp(testo), in un compito successivo (come
// evaluateJavascript dell'app); log dei testi passati
function duePagine(){
  const log = [];
  const tv = {}, tel = {};
  const ponte = (da, a) => ({ invia(t){ log.push([da, t]); setTimeout(() => a.__superShotApp?.(t), 0); }, abbina(url){ log.push([da, 'abbina', url]); } });
  tv.SuperShotApp = ponte('tv', tel); tel.SuperShotApp = ponte('tel', tv);
  return { tv, tel, log };
}
const attendi = (ms = 5) => new Promise(r => setTimeout(r, ms));
const evento = (o, nome) => new Promise(r => o.on(nome, r));

test('TV.1 · si accende solo con «app=1» e il ponte dell\'app: nel browser la pagina resta quella di sempre', () => {
  const { tv } = duePagine();
  assert.equal(isAppMode('?app=1', tv), true);
  assert.equal(isAppMode('?app=1', {}), false, 'senza ponte');
  assert.equal(isAppMode('', tv), false, 'senza app=1');
  assert.equal(isAppMode('?lan=1', tv), false);
  assert.equal(ponteApp({ SuperShotApp: {} }), null, 'ponte senza invia');
});

test('TV.1 · telefono → gioco: apertura da tutte e due le parti, messaggi in ordine, percorso veloce e sensori binari', async () => {
  const { tv, tel } = duePagine();
  const gioco = new AppPeer('natpf-s-prova12345', null, tv);
  assert.equal(await evento(gioco, 'open'), 'natpf-s-prova12345');
  const telefono = new AppPeer(undefined, null, tel);
  await evento(telefono, 'open');
  const arrivate = evento(gioco, 'connection');
  const c = telefono.connect('natpf-s-prova12345', { reliable: true, serialization: 'json' });
  const g = await arrivate;
  assert.equal(g.peer, telefono.id, 'il gioco sa chi si collega');
  await Promise.all([evento(c, 'open'), g.open ? null : evento(g, 'open')]);
  assert.equal(c.open, true); assert.equal(g.open, true);
  const dati = [], veloci = [], sensori = [];
  g.on('data', d => dati.push(d)); g.on('fast', d => veloci.push(d)); g.on('motion', b => sensori.push(b));
  for (let i = 0; i < 50; i++) c.send({ t: 'st', i });
  assert.equal(c.sendFast({ t: 'fo', k: 1 }), true);
  const pacchetto = new Uint8Array(52).map((_, i) => (i*37) & 255).buffer;
  assert.equal(c.sendMotion(pacchetto), true);
  await attendi(20);
  assert.deepEqual(dati.map(d => d.i), [...Array(50).keys()], 'tutti, in ordine');
  assert.deepEqual(veloci, [{ t: 'fo', k: 1 }]);
  assert.equal(sensori.length, 1);
  assert.deepEqual(new Uint8Array(sensori[0]), new Uint8Array(pacchetto), 'pacchetto dei sensori identico');
  // e dal gioco al telefono
  const risposte = []; c.on('data', d => risposte.push(d));
  g.send({ t: 'welcome', r: 'x' }); g.sendFast({ t: 'hb' });
  await attendi(10);
  assert.deepEqual(risposte, [{ t: 'welcome', r: 'x' }]);
});

test('TV.1 · chiusura: chi chiude lo dice all\'altro; un id già usato nella pagina dà errore come PeerJS', async () => {
  const { tv, tel } = duePagine();
  const gioco = new AppPeer('natpf-s-chiusura01', null, tv); await evento(gioco, 'open');
  const doppio = new AppPeer('natpf-s-chiusura01', null, tv);
  assert.equal((await evento(doppio, 'error')).type, 'unavailable-id');
  const telefono = new AppPeer(undefined, null, tel); await evento(telefono, 'open');
  const arrivate = evento(gioco, 'connection');
  const c = telefono.connect('natpf-s-chiusura01'); const g = await arrivate; await evento(c, 'open');
  const chiusa = evento(g, 'close');
  c.close();
  await chiusa;
  assert.equal(g.open, false); assert.equal(c.open, false);
  assert.equal(gioco.connections.size, 0); assert.equal(telefono.connections.size, 0);
  // telefono distrutto: il gioco resta in ascolto per il collegamento dopo (pagina del telefono ricaricata)
  telefono.destroy();
  const t2 = new AppPeer(undefined, null, tel); await evento(t2, 'open');
  const di = evento(gioco, 'connection'); const c2 = t2.connect('natpf-s-chiusura01'); await di; await evento(c2, 'open');
  assert.equal(c2.open, true);
});

test('TV.1 · senza ponte la connessione dà errore e si chiude (niente attese infinite)', async () => {
  const win = {};
  const p = new AppPeer(undefined, null, win); await evento(p, 'open');
  const c = p.connect('natpf-s-nessuno0001');
  const e = await evento(c, 'error');
  assert.equal(e.type, 'app-bridge'); assert.equal(c.closed, true);
});

test('TV.1 · base64 dei pacchetti dei sensori: andata e ritorno identici', () => {
  const b = new Uint8Array([0, 1, 127, 128, 254, 255]).buffer;
  assert.deepEqual(new Uint8Array(daBase64(aBase64(b))), new Uint8Array(b));
});

test('TV.1 · gioco, collegamento e pagina del telefono usano il ponte dell\'app solo nell\'app; LAN e internet come prima', () => {
  // (gli alias tengono i nomi di sempre: i rami della LAN valgono anche per il ponte, fuori dall'app sono quelli di prima)
  assert.match(LINK, /const LanPeer = isAppMode\(\) \? AppPeer : LanPeerRete;\nconst isPhoneLanMode = \(\) => isAppMode\(\) \|\| isPhoneLanModeRete\(\);/);
  assert.match(LINK, /export const phoneTestSearch = \(\) => \{ if \(isAppMode\(\)\) return '\?app=1'; if \(isPhoneLanMode\(\)\) return '\?lan=1';/);
  assert.match(PHONE, /const LanPeer = isAppMode\(\) \? AppPeer : LanPeerRete;\nconst isLanMode = \(\) => isAppMode\(\) \|\| isLanModeRete\(\);/);
  assert.match(PHONE, /if \(!fastOk \|\| isLanMode\(\) \|\| !peer/, 'niente seconda connessione: il ponte ha già il percorso veloce');
  // il gioco nell'app: collegamento subito e indirizzo del QR all'app (abbina), solo senza telefono collegato
  assert.match(GIOCO, /if \(isAppMode\(\) && this\.fixedRole !== 'p2'\) queueMicrotask\(\(\) => this\.start\(\)/);
  assert.match(GIOCO, /_abbinaApp\(\)\{\n    if \(!isAppMode\(\) \|\| this\.connected \|\| this\.standSlot\) return;/);
  assert.match(GIOCO, /ponteApp\(\)\?\.abbina\?\.\(url\)/);
});

// TV.2 · l'app Android (supershot-android/) parla con le pagine con gli stessi nomi e limiti di app-transport.js
test('TV.2 · app Android e pagine usano lo stesso contratto: SuperShotApp.invia/abbina, __superShotApp, 65536, app=1', () => {
  const dir = new URL('../../supershot-android/app/src/main/java/it/supershot/tennis/', import.meta.url);
  const MAIN = fs.readFileSync(new URL('MainActivity.java', dir), 'utf8');
  const PONTE = fs.readFileSync(new URL('Ponte.java', dir), 'utf8');
  const RIS = fs.readFileSync(new URL('Risorse.java', dir), 'utf8');
  const JS = fs.readFileSync(new URL('../../site/js/tennis/app-transport.js', import.meta.url), 'utf8');
  assert.match(MAIN, /addJavascriptInterface\(new PonteJs\(daTv\), "SuperShotApp"\)/);
  assert.match(MAIN, /@JavascriptInterface public void invia\(String testo\)/);
  assert.match(MAIN, /@JavascriptInterface public void abbina\(String url\) \{ if \(daTv\)/, 'solo il gioco (sulla TV) apre la pagina del telefono');
  assert.match(PONTE, /window\.__superShotApp&&window\.__superShotApp\(/);
  assert.match(JS, /win\.__superShotApp = testo =>/);
  assert.equal(+PONTE.match(/static final int MAX = (\d+);/)[1], +JS.match(/const MAX_TESTO = (\d+);/)[1]);
  assert.match(RIS, /GIOCO = ORIGINE \+ "\/index\.html\?app=1"/);
  assert.match(RIS, /TELEFONO = ORIGINE \+ "\/natpf\/tennis\/racchetta\.html"/);
  // la pagina del telefono che il gioco chiede (link.js: racchetta.html accanto al gioco, ?app=1, #s=…&k=…) è quella che l'app accetta
  assert.match(RIS, /for \(String kv : q\.split\("&"\)\) if \(kv\.equals\("app=1"\)\) app = true;/);
  // senza secondo schermo (Chromecast, Pixel) solo un messaggio chiaro (scelta dell'utente del 04/12): si gioca dal computer
  assert.match(MAIN, /Chromecast e telefoni Pixel copiano solo lo schermo[\s\S]{0,200}long-limit-7a12\.s-porcelli\.workers\.dev/);
});

test('TV.2 · nell\'app il telefono dice «TV» e non «computer», con gli articoli giusti; fuori dall\'app come prima', () => {
  assert.equal(perLaTv('Collegato al computer'), 'Collegato alla TV');
  assert.equal(perLaTv('Guarda il computer per iniziare.'), 'Guarda la TV per iniziare.');
  assert.equal(perLaTv('Mi collego al gioco sul computer.'), 'Mi collego al gioco sulla TV.');
  assert.equal(perLaTv('Il computer ha scollegato il telefono.'), 'La TV ha scollegato il telefono.');
  assert.equal(perLaTv('Connected to the computer'), 'Connected to the TV');
  assert.equal(perLaTv('Collegamento…'), 'Collegamento…');
  assert.equal(perLaTv(null), null);
  assert.match(PHONE, /const L = isAppMode\(\) \? s => perLaTv\(phoneText\(s, lang\)\) : s => phoneText\(s, lang\);/);
});

// TV.3 · nell'app il telefono fa da telecomando dei menu: frecce, OK e Indietro come i tasti, con la mappa del telecomando
// dello staff (in campo non muovono niente). Solo nell'app: fuori la pagina e il gioco sono quelli di prima
test('TV.3 · telecomando dei menu: solo nell\'app, solo nei menu, sei tasti, gli stessi passi del telecomando dello staff', () => {
  const HTML = fs.readFileSync(new URL('../../site/tennis/racchetta.html', import.meta.url), 'utf8');
  const UI = fs.readFileSync(new URL('../../natpf-tennis/src/natpf/natpf_ui.js', import.meta.url), 'utf8');
  const REMOTE = fs.readFileSync(new URL('../../natpf-tennis/src/natpf/natpf_remote.js', import.meta.url), 'utf8');
  // pagina del telefono: nascosto di base, acceso solo nell'app, collegato, nelle fasi senza gioco, mai col blocco del tocco
  assert.match(HTML, /<div id="tvPad" class="hidden"/);
  assert.deepEqual([...HTML.matchAll(/<button type="button"[^>]*data-nav="(\w+)"/g)].map(m => m[1]).sort(), ['back', 'down', 'left', 'ok', 'right', 'up']);
  assert.match(PHONE, /const tvPad = isAppMode\(\);\nconst TV_PAD_PHASES = new Set\(\['menu', 'over', 'pause'\]\);/);
  assert.match(PHONE, /const on = tvPad && linkState === 'on' && TV_PAD_PHASES\.has\(phase\) && \(v\.screen === 'enable' \|\| v\.screen === 'ready'\) && !v\.show\['#nameBox'\] && !touchLocked;/);
  assert.match(PHONE, /if \(!tvPad \|\| linkState !== 'on'\) return;\n  send\(\{ t: 'nav', c: b\.dataset\.nav \}\);/);
  // collegamento: solo i sei tasti passano
  assert.match(LINK, /case 'nav': if \(\['up', 'down', 'left', 'right', 'ok', 'back'\]\.includes\(d\.c\)\) emit\('nav', \{ c: d\.c \}\); break;/);
  // gioco: solo nell'app, poi la stessa navigazione del telecomando dello staff (remoteScreen + navPlan + _nav)
  assert.match(GIOCO, /_onNav\(c\)\{\n    if \(!isAppMode\(\) \|\| typeof this\.onNav !== 'function'\) return;/);
  assert.match(UI, /if \(this\.phone\) this\.phone\.onNav = c => this\.remote\.comandoGiocatore\(c\);/);
  assert.match(REMOTE, /comandoGiocatore\(c\)\{\n    if \(!\['up', 'down', 'left', 'right', 'ok', 'back'\]\.includes\(c\)\) return \{ ok: false \};\n    const screen = remoteScreen\(this\.snapshot\(\)\), plan = navPlan\(screen, c\);/);
});

// TV.3b · pausa in partita dal telefono nell'app (scelta dell'utente del 04/12: pulsante «Pausa»): Indietro del telecomando
// (in campo il gioco apre la pausa); in pausa la fase al telefono è «pause» e lo schermo resta libero (telecomando)
test('TV.3b · «Pausa» solo nell\'app e solo in partita; in pausa il telefono è il telecomando, anche a motore fermo', () => {
  const HTML = fs.readFileSync(new URL('../../site/tennis/racchetta.html', import.meta.url), 'utf8');
  const UI = fs.readFileSync(new URL('../../natpf-tennis/src/natpf/natpf_ui.js', import.meta.url), 'utf8');
  // il pulsante sta nel velo del blocco del tocco (in partita il resto della pagina non si tocca)
  const velo = HTML.slice(HTML.indexOf('<div id="phoneTouchLock"'), HTML.indexOf('<div id="wakeVeil"'));
  assert.match(velo, /<button type="button" class="btn alt hidden" id="tvPause">Pausa<\/button>/);
  assert.match(PHONE, /const TV_GAME_PHASES = new Set\(\['serve', 'toss', 'play'\]\);/);
  assert.match(PHONE, /show\('#tvPause', tvPad && linkState === 'on' && TV_GAME_PHASES\.has\(phase\)\);/);
  assert.match(PHONE, /if \(!tvPad \|\| linkState !== 'on' \|\| !TV_GAME_PHASES\.has\(phase\)\) return;\n  send\(\{ t: 'nav', c: 'back' \}\);/);
  // gioco: fase «pause» e niente blocco del tocco solo nell'app; a motore fermo la fase va lo stesso (giro di natpf_ui)
  assert.match(GIOCO, /if \(isAppMode\(\) && \['serve', 'toss', 'play'\]\.includes\(phase\) && this\.engine\.natpfUi\?\.pause\?\.isOpen\) phase = 'pause';/);
  assert.match(GIOCO, /const on = !\(isAppMode\(\) && phase === 'pause'\) && phoneTouchRequested\(/);
  assert.match(GIOCO, /tickInPausa\(\)\{\n    if \(!this\.link \|\| !isAppMode\(\)\) return;/);
  assert.match(UI, /if \(this\.engine\.natpfPaused\) this\.phone\?\.tickInPausa\?\.\(\);/);
});
