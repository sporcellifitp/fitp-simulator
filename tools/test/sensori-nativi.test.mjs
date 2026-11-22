// B71 · sensori presi dall'app NATPF Racchetta 1.0.5 (site/js/tennis/sensori-nativi.js, natpf-android CampioniNativi.java,
// docs/b71/sensori.md): testo dei lotti, orologio, prova all'avvio con il browser (segno, assi, unità), ritorno al browser,
// lotti in ritardo con l'istante giusto e i gesti veri del 28/10 passati dal percorso dell'app con la stessa impronta del
// browser (phone-stats.test.mjs). Un ponte finto al posto dell'app: niente di questo sostituisce il telefono vero.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { NATIVI, nativeBridge, parseBatch, createClock, createCrossCheck, createNativeMotion, stimaRitardo } from '../../site/js/tennis/sensori-nativi.js';
import { createSwingDetector } from '../../site/js/tennis/swing-detect.js';
import { PROFILE_2810, WINDOWS_2810 } from './session-28-10.data.mjs';

const r1 = v => Math.round(v*10)/10;
const tenth = v => Math.round(v*10);          // come CampioniNativi.decimi (i valori di prova non cadono a metà)
const APP_OFF = 123456789.25;                 // orologio dell'app = orologio della pagina + APP_OFF

// lotto come CampioniNativi.svuota: «persi;t µs,ax,ay,az,lx,ly,lz,ra,rb,rg;…»
function encode(samples, persi = 0){
  return [String(persi), ...samples.map(k => [Math.round((k.t + APP_OFF + (k.skew || 0))*1000), ...k.accG.map(tenth), ...(k.acc ? k.acc.map(tenth) : ['', '', '']), ...k.rot.map(tenth)].join(','))].join(';');
}

// movimento vero del telefono: fermo (gravità sull'asse y, poco rumore) e poi colpi attorno all'asse gamma (e un po' alpha)
function motion(t, { swingFrom = 1200 } = {}){
  const s = t >= swingFrom ? Math.sin((t - swingFrom)/1000*2*Math.PI*1.6) : 0;
  const rot = [0.4*Math.sin(t/37) + 60*s, -0.4, 0.3 + 420*s*Math.abs(s)];
  const acc = [-3*s, 0.4*s, 0.2];
  return { rot, acc, accG: [0.3 + acc[0], 9.4 + acc[1], 1.4 + acc[2]] };
}
const round = m => ({ rot: m.rot.map(r1), acc: m.acc.map(r1), accG: m.accG.map(r1) });

// mondo finto: orologio della pagina, app con il suo buffer, poll con il ritmo chiesto dalla sorgente (every/stopEvery finti)
// B77: come l'app vera, i sensori danno campioni solo se accesi (sensoriAvvia) e sensoriFerma li spegne; mute = accesi ma
// muti (il buco nei campioni); bloccata = muti finché la pagina non li riaccende (sensoriFerma + sensoriAvvia); skew = ms
// in più sull'orologio dell'app (elapsedRealtime corre anche nel sonno profondo, performance.now no). Come racchetta.js,
// il campione del browser va alla sorgente e al rilevatore solo se i colpi non li guida l'app (W.all: quello che riceve
// il rilevatore, dal browser 'b' e dall'app 'n', nell'ordine d'arrivo). motionAt: movimento al posto di quello finto;
// browserLag(T): ritardo dell'evento del browser sulla lettura (di base 8 ms, come l'app finta); sfasa: ms tra la lettura
// dell'app e quella del browser nello stesso passo (di base 0: la stessa lettura)
function world({ change = k => k, swingFrom = 1200, avvia = true, motionAt = null, browserLag = () => 8, bridge = true, sfasa = 0 } = {}){
  const W = { T: 0, queue: [], polls: null, pace: null, due: 0, calls: { avvia: 0, ferma: 0, campioni: 0, orologio: 0 }, persi: 0, fail: false, avvia, on: false, mute: false, bloccata: false, skew: 0 };
  const mot = t => round(motionAt ? motionAt(t) : motion(t, { swingFrom }));
  W.bridge = {
    sensoriVersione: () => 1,
    sensoriAvvia: () => { W.calls.avvia++; if (W.fail) throw new Error('ponte'); if (W.avvia && !W.on){ W.on = true; W.queue = []; W.bloccata = false; } return W.avvia; },
    sensoriFerma: () => { W.calls.ferma++; W.on = false; W.queue = []; },
    orologio: () => { if (W.fail) throw new Error('ponte'); W.calls.orologio++; return W.T + APP_OFF + W.skew; },
    campioni: () => { if (W.fail) throw new Error('ponte'); W.calls.campioni++; const due = W.queue.filter(k => k.t <= W.T); W.queue = W.queue.filter(k => k.t > W.T); const s = encode(due, W.persi); W.persi = 0; return s; },
    infoSensori: () => JSON.stringify({ p: 1, us: 16667, acc: [78.5, 0.0024, 2404, 0], gir: [2000, 0.061, 2404, 300], lin: [78.5, 0.0024, 2404, 0] }),
  };
  W.fed = []; W.states = []; W.all = [];
  W.nm = createNativeMotion({ bridge: bridge ? W.bridge : null, now: () => W.T, every: (f, ms) => { W.polls = f; W.pace = ms; W.due = W.T + ms; return 1; }, stopEvery: () => { W.polls = null; W.pace = null; },
    onSample: k => { W.fed.push(k); W.all.push({ ...k, via: 'n' }); }, onState: (s, w) => W.states.push([s, w]) });
  // un passo di 1/60 s: il sensore dell'app (istante vero, 8 ms prima), l'evento del browser (istante dell'evento), il poll
  W.step = ({ native = true, browser = true, poll = true } = {}) => {
    W.T += 1000/60;
    if (native && W.on && !W.mute && !W.bloccata){ const tn = W.T - 8 + sfasa; W.queue.push(change({ t: tn, skew: W.skew, ...mot(tn) })); }
    if (browser && !W.nm.feeds){ const k = { t: W.T, ...mot(W.T - browserLag(W.T)) }; W.nm.browser(k); W.all.push({ ...k, via: 'b' }); }
    if (poll && W.polls && W.T >= W.due - 1e-6){ W.due = W.T + W.pace; W.polls(); }
  };
  W.run = (ms, o) => { const end = W.T + ms; while (W.T < end) W.step(o); };
  // fino allo stato voluto (al più ms): true se ci arriva
  W.until = (state, ms = 10000, o) => { const end = W.T + ms; while (W.T < end && W.nm.state !== state) W.step(o); return W.nm.state === state; };
  return W;
}

test('B71: testo dei lotti dell’app (lo stesso di CampioniNativiTest): unità, assi, accelerazione lineare che manca, testo rotto', () => {
  const b = parseBatch('0;5000000,0,98,-3,0,0,1,573,-1146,286;5016667,1,97,-2,,,,0,0,-5');
  assert.equal(b.persi, 0);
  assert.deepEqual(b.campioni[0], { t: 5000, accG: [0, 9.8, -0.3], acc: [0, 0, 0.1], rot: [57.3, -114.6, 28.6] });
  assert.deepEqual(b.campioni[1], { t: 5016.667, accG: [0.1, 9.7, -0.2], acc: null, rot: [0, 0, -0.5] });
  assert.equal(parseBatch('25').persi, 25);
  assert.deepEqual(parseBatch('').campioni, []);
  assert.deepEqual(parseBatch(null).campioni, []);
  assert.deepEqual(parseBatch('0;1,2,3;x,1,2,3,4,5,6,7,8,9').campioni, [], 'campioni rotti: via');
});

test('B71: il ponte vale solo se è della versione giusta (Chrome e app 1.0.4: niente, il browser come sempre)', () => {
  assert.equal(nativeBridge({}), null);
  assert.equal(nativeBridge(undefined), null);
  assert.equal(nativeBridge({ NATPFApp: { lock(){}, version: () => '1.0.4', stato: () => '{}' } }), null, 'app 1.0.4');
  const app = { sensoriVersione: () => 0, sensoriAvvia(){}, sensoriFerma(){}, campioni(){}, orologio(){} };
  assert.equal(nativeBridge({ NATPFApp: app }), null, 'app senza un sensore');
  assert.equal(nativeBridge({ NATPFApp: { ...app, sensoriVersione: () => 2 } }), null, 'protocollo di domani');
  const ok = { ...app, sensoriVersione: () => 1 };
  assert.equal(nativeBridge({ NATPFApp: ok }), ok);
  assert.equal(nativeBridge({ NATPFApp: { ...app, sensoriVersione(){ throw new Error('x'); } } }), null);
});

test('B71: orologio dell’app allineato a quello della pagina (lettura con l’andata e ritorno più breve)', () => {
  let T = 1000, i = 0;
  const lat = [3, 0.2, 5, 0.4, 2];
  const C = createClock({ orologio(){ T += lat[i % lat.length]; i++; return T + APP_OFF; } }, () => T);
  C.sync(5);
  // scarto vero −APP_OFF; con la lettura migliore l'errore è al più metà dell'andata e ritorno più breve
  assert.ok(Math.abs(C.offset + APP_OFF) <= .1 + 1e-6, `scarto ${C.offset + APP_OFF}`);
  assert.ok(Math.abs(C.toPage(APP_OFF + 5000) - 5000) <= .1 + 1e-6);
  assert.equal(createClock({ orologio: () => NaN }, () => 0).toPage(1), null);
});

test('B71: prova all’avvio, stessi sensori → si passa all’app; gravità o rotazione diverse → resta il browser', () => {
  // stessi valori (l'app ha l'istante vero, 8 ms prima): fermo → gravità giusta; colpi → rotazione giusta
  const A = world();
  A.nm.start();
  assert.equal(A.nm.state, 'prova');
  A.run(1100);
  assert.equal(A.nm.state, 'prova', 'telefono fermo: la rotazione non si giudica, si aspetta');
  A.run(2500);
  assert.equal(A.nm.state, 'nativi', JSON.stringify(A.states));
  assert.equal(A.nm.source, 'n');
  // segno della gravità opposto (un browser che desse l'accelerazione al contrario): resta il browser
  const G = world({ change: k => ({ ...k, accG: k.accG.map(v => -v) }) });
  G.nm.start(); G.run(3000);
  assert.deepEqual([G.nm.state, G.nm.why], ['browser', 'g']);
  assert.equal(G.calls.ferma, 1, 'sensori dell’app spenti');
  // gravità in g invece che in m/s²
  const U = world({ change: k => ({ ...k, accG: k.accG.map(v => v/9.81) }) });
  U.nm.start(); U.run(3000);
  assert.deepEqual([U.nm.state, U.nm.why], ['browser', 'g']);
  // assi della rotazione nell'ordine della specifica (alpha = z…) invece di quello di Chrome: rotazione sbagliata
  const R = world({ change: k => ({ ...k, rot: [k.rot[2], k.rot[0], k.rot[1]] }) });
  R.nm.start(); R.run(5000);
  assert.deepEqual([R.nm.state, R.nm.why], ['browser', 'r']);
  // rotazione in rad/s invece che in °/s
  const D = world({ change: k => ({ ...k, rot: k.rot.map(v => v*Math.PI/180) }) });
  D.nm.start(); D.run(5000);
  assert.deepEqual([D.nm.state, D.nm.why], ['browser', 'r']);
  // segno della rotazione opposto
  const S = world({ change: k => ({ ...k, rot: k.rot.map(v => -v) }) });
  S.nm.start(); S.run(5000);
  assert.deepEqual([S.nm.state, S.nm.why], ['browser', 'r']);
  // telefono sempre fermo: si resta in prova (i colpi li guida il browser, come prima)
  const F = world({ swingFrom: Infinity });
  F.nm.start(); F.run(8000);
  assert.equal(F.nm.state, 'prova');
  assert.equal(F.fed.length, 0, 'in prova nessun campione dell’app va al rilevatore');
});

test('B71: con l’app i campioni arrivano tutti, in ordine e con l’istante vero, anche in un lotto in ritardo', () => {
  const A = world();
  A.nm.start(); A.run(3600);
  assert.equal(A.nm.state, 'nativi');
  A.fed.length = 0;
  A.run(500);
  const n0 = A.fed.length;
  assert.ok(n0 >= 29 && n0 <= 31, `60 Hz: ${n0} in 0,5 s`);
  // la pagina si ferma 200 ms (un tocco sul blocco del B51): nessun poll, l'app tiene i campioni
  A.fed.length = 0;
  A.run(200, { poll: false });
  assert.equal(A.fed.length, 0);
  A.polls();
  assert.ok(A.fed.length >= 11 && A.fed.length <= 13, `lotto in ritardo: ${A.fed.length} campioni`);
  for (let i = 1; i < A.fed.length; i++){
    const dt = A.fed[i].t - A.fed[i - 1].t;
    assert.ok(Math.abs(dt - 1000/60) < .01, `istanti veri, uno ogni 16,7 ms (${dt})`);
  }
  // l'istante sulla pagina = quello vero del sensore (8 ms prima del passo), non l'arrivo, più il ritardo del browser
  // misurato dalla prova (B71 revisione: 8 ms in questo mondo): l'istante che avrebbe dato il browser
  assert.equal(A.nm.lag, 8); assert.equal(A.nm.shift, 8);
  const last = A.fed[A.fed.length - 1];
  assert.ok(Math.abs(A.T - 8 + A.nm.shift - last.t) < .5, `${A.T - 8 + A.nm.shift} ≠ ${last.t}`);
  assert.deepEqual(last.accG, round(motion(last.t - A.nm.shift)).accG);
  assert.equal(A.nm.persi, 0);
  // campioni buttati dall'app (buffer pieno): contati
  A.persi = 4; A.step();
  assert.equal(A.nm.persi, 4);
  // il browser non guida più niente
  const before = A.fed.length; A.nm.browser({ t: A.T + 1, rot: [0, 0, 0], acc: [0, 0, 0], accG: [0, 9.8, 0] });
  assert.equal(A.fed.length, before);
  assert.deepEqual(A.nm.fullScale, [78.5, 2000]);
});

test('B71: ritorno al browser se l’app non manda più niente a pagina visibile; a pagina nascosta no (schermo spento)', () => {
  const A = world();
  A.nm.start(); A.run(3600);
  assert.equal(A.nm.state, 'nativi');
  // pagina nascosta 3 s: l'app ha spento i sensori, non è un guasto
  A.nm.hidden(); A.run(3000, { native: false, browser: false });
  assert.equal(A.nm.state, 'nativi');
  // di nuovo visibile: un po' di tempo per ripartire, poi i campioni tornano
  A.nm.visible(); A.run(1000, { native: false, browser: false }); A.run(500);
  assert.equal(A.nm.state, 'nativi');
  // a pagina visibile niente per più di 0,5 s: browser
  A.run(700, { native: false });
  assert.deepEqual([A.nm.state, A.nm.why], ['browser', 'f']);
  assert.deepEqual(A.states.at(-1), ['browser', 'f']);
  // (B77: non è più definitivo. I sensori dell'app restano accesi e la pagina ascolta ogni 0,1 s se tornano; prima:
  // sensori spenti, niente più poll e «resta il browser fino alla pagina nuova»)
  assert.equal(A.calls.ferma, 0, 'sensori dell’app ancora accesi: si ascolta');
  assert.equal(A.pace, NATIVI.ascoltoMs, 'poll lento di ascolto');
  assert.equal(A.nm.start(), 'browser', 'subito resta il browser: il ritorno passa dalla verifica');
  // ponte che dà errore; app che non accende i sensori
  const P = world(); P.nm.start(); P.run(200); P.fail = true; P.step();
  assert.deepEqual([P.nm.state, P.nm.why], ['browser', 'p']);
  const Q = world({ avvia: false });
  assert.equal(Q.nm.start(), 'browser'); assert.equal(Q.nm.why, 'p');
  // senza ponte: sempre «off» (Chrome)
  const N = createNativeMotion({ bridge: null });
  assert.equal(N.start(), 'off'); assert.equal(N.source, 'b'); assert.equal(N.feeds, false); assert.equal(N.wantsBrowser, false);
  N.browser({ t: 1, rot: [0, 0, 0] }); N.stop(); assert.equal(N.state, 'off');
});

test('B71: prova a blocchi: verdetto solo con la gravità a telefono fermo e la rotazione degli assi che si muovono', () => {
  const C = createCrossCheck();
  for (let t = 0; t <= 1000; t += 1000/60){ C.browser({ t, ...round(motion(t - 8, { swingFrom: Infinity })) }); C.native({ t: t - 8, ...round(motion(t - 8, { swingFrom: Infinity })) }); }
  assert.equal(C.tick(1000), null);
  assert.deepEqual(C.blocks, [{ g: true, r: null }]);
  // browser muto (devicemotion fermo): niente verdetto e i campioni dell'app non si accumulano senza fine
  const M = createCrossCheck();
  for (let t = 0; t < 60000; t += 1000/60){ M.native({ t, ...round(motion(t)) }); assert.equal(M.tick(t), null); }
  assert.deepEqual(M.blocks, []);
});

// Impronta dei gesti veri del 28/10 (phone-stats.test.mjs, 933e330650269e1e): gli stessi campioni passati dal percorso
// dell'app (testo dei lotti, orologio, consegna a lotti di 5 come dopo un thread fermo) danno gli stessi colpi, scarti e
// preparazioni, con gli stessi istanti
const IMPRONTA = { swing: 35, altri: 9, firma: '933e330650269e1e' };
test('B71: i gesti veri del 28/10 dal percorso dell’app danno la stessa impronta del browser', () => {
  let swing = 0, altri = 0, firma = '';
  for (const [name, rows] of Object.entries(WINDOWS_2810)) for (const expect of [-1, 0, 1]) for (const prep of [false, true]){
    const det = createSwingDetector();
    det.setProfile(PROFILE_2810); det.run(); det.setContext('play'); det.setPrepMode(prep); det.setExpect(expect);
    for (const k of ['swing', 'discard', 'prep']) det.on(k, v => {
      if (k === 'swing') swing++; else altri++;
      firma += `${name}|${expect}|${prep}|${k}|${v.dir}|${v.peak}|${v.shot || ''}|${v.why || ''}|${v.power ?? ''}|${v.peakT ?? ''};`;
    });
    // l'app passa la prova prima della finestra (tempi della pagina −6 s … −2 s), poi i campioni della finestra
    const A = world({ swingFrom: -6000 + 1200 });
    A.T = -6000; A.nm.start(); A.run(3600);
    assert.equal(A.nm.state, 'nativi', name);
    A.fed.length = 0;
    const out = [];
    const rowsK = rows.map(r => ({ t: 1000 + r[0], rot: r.slice(1, 4), acc: r.slice(4, 7), accG: r.slice(7, 10) }));
    for (let i = 0; i < rowsK.length; i += 5){
      A.queue.push(...rowsK.slice(i, i + 5));
      A.T = rowsK[Math.min(rowsK.length, i + 5) - 1].t + 3;
      A.polls();
      out.push(...A.fed.splice(0));
    }
    assert.equal(out.length, rowsK.length, `${name}: tutti i campioni`);
    // (B71 revisione: istanti spostati tutti dello stesso ritardo del browser misurato dalla prova, 8 ms in questo mondo;
    // l'impronta si confronta con gli istanti veri)
    assert.equal(A.nm.shift, 8, name);
    for (const [i, k] of out.entries()){
      assert.ok(Math.abs(k.t - A.nm.shift - rowsK[i].t) < 1e-6, `${name}: istante del campione ${i}`);
      assert.deepEqual([k.rot, k.acc, k.accG], [rowsK[i].rot, rowsK[i].acc, rowsK[i].accG]);
      det.feed({ ...k, t: rowsK[i].t });
    }
  }
  assert.deepEqual({ swing, altri, firma: createHash('sha256').update(firma).digest('hex').slice(0, 16) }, IMPRONTA);
});

test('B71: racchetta.js usa i sensori dell’app solo con il ponte giusto e per il resto tiene il percorso del browser', () => {
  const js = readFileSync(new URL('../../site/js/tennis/racchetta.js', import.meta.url), 'utf8');
  assert.match(js, /createNativeMotion\(\{ bridge: nativeBridge\(window\), onSample: k => feedSample\(k, NATIVE_EV\)/);
  // devicemotion: il campione del browser va al confronto in prova e al rilevatore come sempre (stessa funzione per i due)
  assert.match(js, /if \(native\.state !== 'off'\)\{ if \(native\.feeds\) return; native\.browser\(raw\); \}\n  feedSample\(raw, e\);/);
  // (B74: con l'ordine degli assi del giroscopio, rotOrder: 'w3c' com'è con l'interruttore spento, b74-assi.test.mjs)
  assert.match(js, /function feedSample\(raw, e\)\{\n  lastRawG = raw\.accG;\n  const k = normalizeSample\(raw, accSign\.sign, rotOrder\);/);
  // misure per il registro: sorgente, fondo scala, motivo del ritorno al browser, tocchi prima dei buchi
  assert.match(js, /sr: native\.source/);
  assert.match(js, /addEventListener\('pointerdown', e => sampleStats\.touch\(e\.timeStamp\), \{ capture: true, passive: true \}\);/);
  assert.match(js, /if \(document\.hidden\) native\.hidden\(\); else native\.visible\(\);/);
  assert.equal(NATIVI.intervallo, 16.7);
});

// B71 (revisione) · ritardo tra i due flussi nella prova all'avvio. L'evento del browser arriva dopo la lettura del sensore
// (età della lettura più i passaggi interni): prima la rotazione si confrontava senza riallineare e con 20 ms il dritto vero
// del 28/10 era un blocco «rotazione sbagliata» (rifiuto 'r' senza motivo). Ora il ritardo si misura sugli stessi movimenti
// e la rotazione si giudica allo spostamento migliore
const blocchi2810 = (L, check = {}) => {
  const C = createCrossCheck(check); let base = 0;
  for (const W of Object.values(WINDOWS_2810)){
    const rows = W.map(r => ({ t: base + r[0], rot: r.slice(1, 4), acc: r.slice(4, 7), accG: r.slice(7, 10) }));
    for (const k of rows){ C.browser({ ...k, t: k.t + L }); C.native(k); }
    C.tick(base + 1300 + L); base += 3000;
  }
  return C;
};
test('B71 revisione: la prova misura il ritardo del browser sui colpi veri del 28/10 (12, 15, 20 ms) e non rifiuta più i colpi veloci', () => {
  for (const L of [0, 8, 12, 15, 20]){
    const C = blocchi2810(L);
    assert.equal(C.blocks.length, 5, `${L} ms`);
    assert.ok(C.blocks.every(b => b.r === true), `${L} ms: ${JSON.stringify(C.blocks)}`);
    assert.ok(Math.abs(C.lag - L) <= 1, `${L} ms: stimato ${C.lag}`);
  }
  // com'era (nessuno spostamento cercato): con 20 ms il dritto vero è un blocco «rotazione sbagliata»
  const prima = blocchi2810(20, { ritardoMax: 0 });
  assert.ok(prima.blocks.some(b => b.r === false), JSON.stringify(prima.blocks));
  // segno, ordine degli assi e unità sbagliati si vedono anche allo spostamento giusto (la misura non ha segno né assi)
  const C = createCrossCheck(); let base = 0;
  for (const W of Object.values(WINDOWS_2810)){
    for (const r of W){ const k = { t: base + r[0], rot: r.slice(1, 4), acc: r.slice(4, 7), accG: r.slice(7, 10) }; C.browser({ ...k, t: k.t + 12 }); C.native({ ...k, rot: k.rot.map(v => -v) }); }
    C.tick(base + 1312); base += 3000;
  }
  assert.deepEqual(C.verdict, { ok: false, why: 'r' }, 'segno opposto');
  // telefono fermo o rumore: nessuna stima
  assert.equal(stimaRitardo([{ t: 0, rot: [0, 0, 0] }], [{ t: 0, rot: [0, 0, 0] }]), null);
  const fermo = [], fermoN = []; for (let t = 0; t < 1000; t += 1000/60){ fermo.push({ t: t + 10, rot: [.3*Math.sin(t), .2, 0] }); fermoN.push({ t, rot: [.3*Math.sin(t), .2, 0] }); }
  assert.equal(stimaRitardo(fermo, fermoN), null);
});

test('B71 revisione: con l’app gli istanti dei campioni prendono il ritardo del browser misurato (convenzione delle finestre del tempo); il ritardo va nello stato del telefono', () => {
  const A = world();
  A.nm.start(); A.run(1500);
  assert.equal(A.nm.state, 'prova'); assert.equal(A.nm.shift, 0, 'in prova gli istanti non si toccano');
  A.run(2100);
  assert.equal(A.nm.state, 'nativi'); assert.equal(A.nm.lag, 8);
  A.fed.length = 0; A.run(300);
  for (const k of A.fed) assert.deepEqual(k.rot, round(motion(k.t - 8)).rot, 'valore del sensore 8 ms prima dell’istante dato');
  // senza app niente
  const N = createNativeMotion({ bridge: null }); assert.equal(N.lag, null); assert.equal(N.shift, 0);
  // racchetta.js manda il ritardo nello stato (lg, ms interi) quando si sa
  const js = readFileSync(new URL('../../site/js/tennis/racchetta.js', import.meta.url), 'utf8');
  assert.match(js, /\.\.\.\(native\.lag != null \? \{ lg: native\.lag \} : \{\}\)/);
});

// ============================================================================================================
// B77 (22/11, docs/b77/sensori-app.md) · i sensori dell'app TORNANO dopo il passaggio al browser. Registri veri dello
// stand del 21/11 (analisi B75): sensori dell'app persi per 118 partite, perché il ritorno al browser per il motivo 'f'
// era definitivo fino alla pagina nuova (ore). Decisione dell'utente del 22/11: «sensori dell'app che tornano».
// ============================================================================================================

// Il difetto, riprodotto: l'app smette di dare campioni per più di fermiMs (0,5 s) a pagina visibile e poi riprende.
// Prima del B77 questa prova era ROSSA: la sorgente restava 'browser' (motivo 'f') per sempre
test('B77: un buco di 0,7 s nei campioni dell’app non lascia più il telefono sui sensori del browser: l’app torna da sola', () => {
  const A = world();
  A.nm.start(); A.run(3600);
  assert.equal(A.nm.state, 'nativi');
  // buco di 0,7 s (telefono passato di mano, schermo, app in secondo piano per un attimo): i colpi passano al browser
  A.mute = true; A.run(700);
  assert.deepEqual([A.nm.state, A.nm.why, A.nm.source], ['browser', 'f', 'b']);
  // i campioni dell'app riprendono: la sorgente deve tornare all'app da sola, in pochi secondi
  A.mute = false;
  assert.ok(A.until('nativi', 5000), `dopo 5 s ancora ${A.nm.state} (${A.nm.why}): ${JSON.stringify(A.states)}`);
  assert.deepEqual([A.nm.state, A.nm.why, A.nm.source], ['nativi', null, 'n']);
});

const tempi = W => W.all.map(k => k.t);
const sempreAvanti = (W, da = -Infinity) => { const t = tempi(W).filter(v => v >= da); for (let i = 1; i < t.length; i++) if (!(t[i] > t[i - 1])) return `${t[i - 1]} → ${t[i]}`; return true; };

test('B77: al ritorno niente prova rifatta, stesso sfasamento, nessun campione due volte né perso, istanti sempre in avanti', () => {
  const A = world();
  A.nm.start(); A.run(3600);
  assert.equal(A.nm.state, 'nativi'); assert.equal(A.nm.shift, 8);
  const cadeDa = A.T;
  A.mute = true; assert.ok(A.until('browser', 1000));
  const caduta = A.T;
  assert.ok(caduta - cadeDa >= NATIVI.fermiMs && caduta - cadeDa <= NATIVI.fermiMs + 40, `caduta dopo ${caduta - cadeDa} ms senza campioni`);
  assert.deepEqual(A.nm.counts, [1, 0, 0]);
  A.run(100); A.mute = false;
  assert.ok(A.until('nativi', 3000));
  const ritorno = A.T;
  // la prima attesa (1 s) più il passo dell'ascolto: i campioni sono tornati dopo 0,1 s e la verifica breve (0,4 s) è già
  // passata quando l'attesa scade
  assert.ok(ritorno - caduta >= NATIVI.attese[0] && ritorno - caduta <= NATIVI.attese[0] + NATIVI.ascoltoMs + 20, `ritorno dopo ${ritorno - caduta} ms`);
  assert.deepEqual(A.states, [['prova', null], ['nativi', null], ['browser', 'f'], ['nativi', null]], 'nessuna prova rifatta');
  assert.deepEqual([A.calls.avvia, A.calls.ferma], [1, 0], 'i campioni sono tornati da soli: nessuna riaccensione');
  assert.deepEqual(A.nm.counts, [1, 1, 1], 'una caduta, un ritorno, 1 s sul browser');
  // stesso sfasamento di prima della caduta: il valore è quello del sensore 8 ms prima dell'istante dato
  assert.equal(A.nm.shift, 8); assert.equal(A.nm.lag, 8);
  A.run(600);
  const dopo = A.all.filter(k => k.t > ritorno);
  assert.ok(dopo.length >= 34 && dopo.every(k => k.via === 'n'), 'dopo il ritorno solo campioni dell’app');
  for (const k of dopo) assert.deepEqual(k.rot, round(motion(k.t - 8)).rot);
  // quello che riceve il rilevatore: sempre in avanti, e un solo buco, quello dei campioni che l'app non ha dato
  assert.equal(sempreAvanti(A), true);
  const t = tempi(A).filter(v => v > 3400), salti = t.slice(1).map((v, i) => v - t[i]).filter(d => d > 17);
  assert.equal(salti.length, 1, JSON.stringify(salti));
  assert.ok(salti[0] >= NATIVI.fermiMs && salti[0] <= NATIVI.fermiMs + 60, `buco della caduta: ${salti[0]} ms`);
  // ogni lettura una volta sola (in questo mondo lettura = istante − 8 ms, dal browser e dall'app)
  assert.equal(new Set(t.map(v => Math.round(v*10))).size, t.length);
});

// la sorgente con i colpi che passano al rilevatore vero, come in racchetta.js; motionAt: gesti veri del 28/10 messi sulla
// linea del tempo (interpolati sulla griglia dei campioni), fermo tra un gesto e l'altro
const FERMO = { rot: [0.2, -0.4, 0.3], acc: [0, 0, 0.2], accG: PROFILE_2810.gravity.map(v => v*9.8) };
function linea(posti){
  return t => {
    if (t < 4000) return motion(t);                       // la prova all'avvio (fermo, poi oscillazioni)
    for (const P of posti){
      const u = t - P.at, R = P.rows;
      if (u < R[0][0] || u > R[R.length - 1][0]) continue;
      let i = 1; while (i < R.length - 1 && R[i][0] < u) i++;
      const a = R[i - 1], z = R[i], f = z[0] > a[0] ? (u - a[0])/(z[0] - a[0]) : 0, v = j => a[j] + (z[j] - a[j])*f;
      return { rot: [v(1), v(2), v(3)], acc: [v(4), v(5), v(6)], accG: [v(7), v(8), v(9)] };
    }
    return FERMO;
  };
}
const picco = rows => rows.reduce((b, r) => (Math.hypot(r[1], r[2], r[3]) > b[1] ? [r[0], Math.hypot(r[1], r[2], r[3])] : b), [0, 0])[0];
function colpi(W, da){
  const det = createSwingDetector(), out = [];
  det.setProfile(PROFILE_2810); det.run(); det.setContext('play');
  det.on('swing', s => { if (s.peakT >= da) out.push({ dir: s.dir, shot: s.shot || '', peakT: s.peakT, peak: s.peak }); });
  for (const k of W.all) det.feed({ t: k.t, rot: k.rot, acc: k.acc, accG: k.accG });
  return out;
}
const uguali = (a, b, tol) => a.length === b.length && a.every((s, i) => s.dir === b[i].dir && s.shot === b[i].shot && Math.abs(s.peakT - b[i].peakT) <= tol);

test('B77: il ritorno all’app a metà di un colpo vero non lo fa perdere né raddoppiare (rilevatore vero, 37 allineamenti)', () => {
  const G = WINDOWS_2810, p = picco(G.dritto);
  let provati = 0, aMeta = 0;
  for (let d = -300; d <= 300; d += 1000/60){
    // tre gesti veri: uno prima della caduta, uno attorno al ritorno all'app (spostato di d), uno dopo
    const posti = [{ at: 4500, rows: G.rovescio }, { at: 7560 - p + d, rows: G.dritto }, { at: 9600, rows: G.rovescioMatchPoint }];
    const R = world({ bridge: false, motionAt: linea(posti) }); R.nm.start(); R.run(11500);
    assert.equal(R.nm.state, 'off');
    const attesi = colpi(R, 4300);
    assert.equal(attesi.length, 4, `riferimento (solo browser: rovescio, dritto, preparazione e rovescio): ${JSON.stringify(attesi)}`);
    const A = world({ motionAt: linea(posti) }); A.nm.start(); A.run(3600);
    assert.equal(A.nm.state, 'nativi');
    A.run(6000 - A.T); A.mute = true; assert.ok(A.until('browser', 1000));
    A.run(80); A.mute = false;
    assert.ok(A.until('nativi', 3000)); const ritorno = A.T;
    A.run(11500 - A.T);
    assert.equal(sempreAvanti(A), true, `d ${d}`);
    const visti = colpi(A, 4300);
    // stessi colpi, stesso verso e tipo, stesso istante del picco (i campioni dell'app hanno l'istante del browser)
    assert.ok(uguali(visti, attesi, 1), `d ${d.toFixed(0)} ms, ritorno a ${ritorno.toFixed(0)}: ${JSON.stringify(visti)} ≠ ${JSON.stringify(attesi)}`);
    provati++;
    if (attesi[1].peakT - 400 < ritorno && ritorno < attesi[1].peakT + 300) aMeta++;
  }
  assert.equal(provati, 37);
  assert.ok(aMeta >= 30, `ritorni dentro il gesto: ${aMeta}`);
});

test('B77: lo stesso con il ritardo del browser che cambia a ogni evento (2–14 ms): al più una lettura doppia o saltata, il colpo è uno', () => {
  const G = WINDOWS_2810, p = picco(G.dritto);
  let seme = 7; const caso = () => (seme = (seme*1103515245 + 12345) % 2147483648)/2147483648;
  for (let d = -300; d <= 300; d += 50){
    const posti = [{ at: 4500, rows: G.rovescio }, { at: 7560 - p + d, rows: G.dritto }, { at: 9600, rows: G.rovescioMatchPoint }];
    const lag = new Map(), browserLag = T => { if (!lag.has(T)) lag.set(T, 2 + Math.round(caso()*12)); return lag.get(T); };
    const R = world({ bridge: false, motionAt: linea(posti), browserLag }); R.nm.start(); R.run(11500);
    const attesi = colpi(R, 4300);
    assert.equal(attesi.length, 4);
    const A = world({ motionAt: linea(posti), browserLag }); A.nm.start(); A.run(3600);
    assert.equal(A.nm.state, 'nativi', `d ${d}`);
    A.run(6000 - A.T); A.mute = true; assert.ok(A.until('browser', 1000));
    A.run(80); A.mute = false;
    assert.ok(A.until('nativi', 3000));
    A.run(11500 - A.T);
    assert.equal(sempreAvanti(A), true, `d ${d}`);
    const visti = colpi(A, 4300);
    assert.ok(uguali(visti, attesi, 20), `d ${d}: ${JSON.stringify(visti)} ≠ ${JSON.stringify(attesi)}`);
  }
});

test('B77: la caduta a metà di un colpo può perderlo (l’app non ha dato i campioni), mai raddoppiarlo', () => {
  const G = WINDOWS_2810, p = picco(G.dritto);
  let persi = 0, provati = 0;
  for (let d = -400; d <= 400; d += 50){
    const posti = [{ at: 4500, rows: G.rovescio }, { at: 6250 - p + d, rows: G.dritto }, { at: 9600, rows: G.rovescioMatchPoint }];
    const R = world({ bridge: false, motionAt: linea(posti) }); R.nm.start(); R.run(11500);
    const attesi = colpi(R, 4300);
    const A = world({ motionAt: linea(posti) }); A.nm.start(); A.run(3600);
    A.run(6000 - A.T); A.mute = true; assert.ok(A.until('browser', 1000));
    A.run(80); A.mute = false;
    assert.ok(A.until('nativi', 3000));
    A.run(11500 - A.T);
    assert.equal(sempreAvanti(A), true);
    const visti = colpi(A, 4300);
    // ogni colpo visto è uno dei colpi veri, ognuno al più una volta
    const usati = new Set();
    for (const s of visti){
      const i = attesi.findIndex((a, j) => !usati.has(j) && a.dir === s.dir && Math.abs(a.peakT - s.peakT) <= 60);
      assert.ok(i >= 0, `d ${d}: colpo in più ${JSON.stringify(s)} (attesi ${JSON.stringify(attesi)})`);
      usati.add(i);
    }
    assert.ok(visti.length >= attesi.length - 1, `d ${d}: al più il colpo dentro il buco`);
    persi += attesi.length - visti.length; provati++;
  }
  // il colpo si perde quando il suo picco cade nel buco di 0,5 s (non è una novità del B77: quei campioni non esistono)
  assert.ok(persi >= 1 && persi < provati, `colpi persi nel buco: ${persi} su ${provati}`);
});

test('B77: niente altalena: attese crescenti a ogni caduta (1 s … 5 min), mai «per sempre»; partita nuova e primo piano riprovano subito ma la scala delle cadute riparte solo dopo 60 s stabili', () => {
  const A = world();
  A.nm.start(); A.run(3600);
  assert.equal(A.nm.state, 'nativi');
  // l'app perde i campioni di continuo: 0,2 s dopo ogni ritorno un buco di 0,6 s
  const cade = () => { A.run(200); A.mute = true; assert.ok(A.until('browser', 1000)); const t = A.T; A.run(80); A.mute = false; return t; };
  const sulBrowser = [];
  for (let i = 0; i < 10; i++){ const t = cade(); assert.ok(A.until('nativi', 400000), `giro ${i}: ${A.nm.state}`); sulBrowser.push(A.T - t); }
  const attese = [...NATIVI.attese, 300000, 300000];
  for (const [i, ms] of sulBrowser.entries()) assert.ok(ms >= attese[i] && ms <= attese[i] + NATIVI.ascoltoMs + 20, `giro ${i}: ${ms} ms sul browser, attesa ${attese[i]}`);
  assert.deepEqual(NATIVI.attese.slice(), [1000, 2000, 5000, 15000, 30000, 60000, 120000, 300000]);
  assert.equal(A.nm.counts[0], 10); assert.equal(A.nm.counts[1], 10);
  assert.equal(A.nm.counts[2], Math.round(sulBrowser.reduce((s, v) => s + v, 0)/1000));
  assert.deepEqual([A.calls.avvia, A.calls.ferma], [1, 0], 'i campioni tornavano da soli: mai una riaccensione');
  // again() (partita nuova): l'attesa lunga in corso si chiude, si torna subito
  let t = cade(); A.run(2000); assert.equal(A.nm.state, 'browser');
  A.nm.again(); assert.ok(A.until('nativi', 1000)); assert.ok(A.T - t < 3000);
  // … ma la scala delle cadute NON è ripartita: l'app che perde i campioni di continuo, alla caduta dopo, aspetta ancora
  // 5 min (una caduta a partita, non sei); again() durante l'attesa fa tornare subito anche stavolta
  t = cade(); assert.equal(A.until('nativi', 290000), false, 'la caduta dopo aspetta ancora i 5 min');
  A.nm.again(); const dopo = A.T; assert.ok(A.until('nativi', 1000)); assert.ok(A.T - dopo <= NATIVI.ripresaMs + NATIVI.ascoltoMs + 20, `${A.T - dopo}`);
  // 60 s sui sensori dell'app senza cadute: la scala riparte da sola (1 s, poi 2 s, poi 5 s)
  A.run(NATIVI.stabileMs + 100);
  t = cade(); assert.ok(A.until('nativi', 5000)); assert.ok(A.T - t <= 1000 + NATIVI.ascoltoMs + 20, `dopo 60 s stabili: ${A.T - t}`);
  t = cade(); assert.ok(A.until('nativi', 5000)); assert.ok(A.T - t >= 2000 && A.T - t <= 2000 + NATIVI.ascoltoMs + 20, `${A.T - t}`);
  // pagina nascosta e di nuovo in primo piano durante un'attesa (la terza, 5 s): si riprova subito
  cade(); A.run(500); assert.equal(A.nm.state, 'browser');
  A.nm.hidden(); A.run(1000, { native: false, browser: false }); A.nm.visible();
  const visibile = A.T;
  assert.ok(A.until('nativi', 2000)); assert.ok(A.T - visibile <= 1000, `in primo piano: ${A.T - visibile} ms`);
  // … e anche qui la scala resta: la caduta dopo aspetta la quarta attesa (15 s)
  t = cade(); assert.ok(A.until('nativi', 20000)); assert.ok(A.T - t >= 15000 && A.T - t <= 15000 + NATIVI.ascoltoMs + 20, `${A.T - t}`);
});

test('B77: se i campioni non tornano da soli la pagina riaccende i sensori dell’app (sensoriFerma + sensoriAvvia) alle scadenze, mai «per sempre»', () => {
  // sensori dell'app bloccati finché non si riaccendono da capo: basta la prima riaccensione, 1 s dopo la caduta
  const A = world();
  A.nm.start(); A.run(3600);
  A.bloccata = true; assert.ok(A.until('browser', 1000)); const caduta = A.T;
  assert.deepEqual([A.calls.avvia, A.calls.ferma], [1, 0]);
  assert.ok(A.until('nativi', 3000), A.nm.state);
  assert.deepEqual([A.calls.avvia, A.calls.ferma], [2, 1], 'una riaccensione da capo');
  assert.ok(A.T - caduta >= 1400 && A.T - caduta <= 1700, `ritorno ${A.T - caduta} ms dopo la caduta (1 s di attesa + 0,4 s di verifica)`);
  assert.equal(A.nm.shift, 8);
  assert.deepEqual(A.nm.counts.slice(0, 2), [1, 1]);
  // app che non dà più niente: riaccensioni a 1, 3, 8, 23, 53, 113, 233, 533 s dalla caduta, poi una ogni 5 min
  const D = world();
  D.nm.start(); D.run(3600);
  D.mute = true; assert.ok(D.until('browser', 1000)); const t0 = D.T, quando = [];
  let prima = D.calls.avvia;
  while (D.T - t0 < 3600e3){ D.step({ browser: false }); if (D.calls.avvia !== prima){ prima = D.calls.avvia; quando.push(Math.round((D.T - t0)/1000)); } }
  assert.deepEqual(quando.slice(0, 9), [1, 3, 8, 23, 53, 113, 233, 533, 833]);
  assert.equal(quando.length, 18, `riaccensioni in un'ora: ${quando}`);
  assert.deepEqual([D.nm.state, D.nm.why], ['browser', 'f']);
  assert.equal(D.calls.ferma, D.calls.avvia - 1, 'ogni riaccensione spegne e riaccende');
  assert.equal(D.fed.filter(k => k.t > t0).length, 0);
  assert.deepEqual(D.nm.counts, [1, 0, 3600]);
  // nella seconda ora ancora (12 volte), e quando l'app ricomincia a dare campioni si torna entro 0,6 s
  while (D.T - t0 < 7200e3) D.step({ browser: false });
  assert.equal(D.calls.avvia - 1, 30);
  D.mute = false; const riprende = D.T;
  assert.ok(D.until('nativi', 2000)); assert.ok(D.T - riprende <= 600, `${D.T - riprende}`);
  assert.equal(D.nm.shift, 8);
});

test('B77: ‘g’ e ‘r’ (la prova dice che i sensori dell’app sono diversi) restano definitivi: nessun tentativo, nemmeno in primo piano o con again()', () => {
  for (const [why, change] of [['g', k => ({ ...k, accG: k.accG.map(v => -v) })], ['r', k => ({ ...k, rot: k.rot.map(v => -v) })]]){
    const G = world({ change });
    G.nm.start(); G.run(5000);
    assert.deepEqual([G.nm.state, G.nm.why], ['browser', why]);
    assert.equal(G.polls, null, 'nessun timer');
    const prima = JSON.stringify(G.calls);
    assert.equal(G.calls.ferma, 1, 'sensori dell’app spenti');
    G.run(60000); G.nm.hidden(); G.run(1000, { native: false, browser: false }); G.nm.visible(); G.run(5000);
    G.nm.again(); G.run(5000); G.nm.revive(); G.run(5000); assert.equal(G.nm.start(), 'browser'); G.run(600000);
    assert.deepEqual([G.nm.state, G.nm.why], ['browser', why]);
    assert.equal(G.polls, null);
    // (visible riallinea l'orologio, come prima: tre letture; nient'altro)
    assert.deepEqual({ ...G.calls, orologio: 0 }, { ...JSON.parse(prima), orologio: 0 }, 'nessuna chiamata ai sensori dell’app');
    assert.equal(G.fed.length, 0);
    assert.deepEqual(G.nm.counts, [0, 0, 0]);
    // dopo stop() resta definitivo (solo la pagina nuova rifà la prova)
    G.nm.stop(); assert.equal(G.nm.start(), 'browser'); G.run(5000);
    assert.deepEqual([G.nm.state, G.nm.why], ['browser', why]);
  }
});

test('B77: ‘p’ (ponte in errore): si riprova con le stesse attese; senza la prova passata si rifà la prova intera, con la prova passata basta la verifica breve', () => {
  // app che all'avvio non accende i sensori (per esempio non è in primo piano): niente ponte fino alla scadenza, poi di nuovo
  // (telefono fermo fino a 9,5 s e poi in movimento: la prova vuole un blocco a telefono fermo e uno con la rotazione)
  const Q = world({ avvia: false, swingFrom: 9500 });
  assert.equal(Q.nm.start(), 'browser'); assert.equal(Q.nm.why, 'p');
  assert.deepEqual([Q.calls.avvia, Q.calls.campioni], [1, 0]);
  Q.run(900); assert.deepEqual([Q.calls.avvia, Q.calls.campioni], [1, 0], 'nessuna chiamata al ponte durante l’attesa');
  Q.run(200); assert.equal(Q.calls.avvia, 2, 'riprova dopo 1 s');
  Q.run(2100); assert.equal(Q.calls.avvia, 3, 'e dopo altri 2 s');
  assert.deepEqual([Q.nm.state, Q.nm.why], ['browser', 'p']);
  // ora l'app li accende: alla scadenza dopo (5 s) parte la PROVA intera (mai i sensori dell'app senza la prova)
  Q.avvia = true;
  assert.ok(Q.until('prova', 6000), Q.nm.state);
  assert.equal(Q.fed.length, 0);
  assert.ok(Q.until('nativi', 20000), JSON.stringify(Q.states));
  assert.deepEqual(Q.states.map(s => s[0]), ['browser', 'prova', 'nativi']);
  assert.deepEqual(Q.nm.counts, [0, 0, 0], 'non è una caduta dai sensori dell’app né un ritorno');
  // ponte che dà errore durante la prova: di nuovo la prova intera
  const R = world({ swingFrom: 3000 }); R.nm.start(); R.run(500); R.fail = true; R.step();
  assert.deepEqual([R.nm.state, R.nm.why], ['browser', 'p']);
  R.fail = false; assert.ok(R.until('prova', 2000)); assert.ok(R.until('nativi', 20000));
  assert.deepEqual(R.states.map(s => s[0]), ['prova', 'browser', 'prova', 'nativi']);
  // ponte che dà errore con i sensori dell'app in uso: caduta 'p', ponte lasciato in pace fino alla scadenza, poi sensori
  // riaccesi e verifica breve (la prova era passata)
  const P = world(); P.nm.start(); P.run(3600);
  assert.equal(P.nm.state, 'nativi');
  P.fail = true; P.step(); const caduta = P.T;
  assert.deepEqual([P.nm.state, P.nm.why], ['browser', 'p']);
  const chiamate = [P.calls.avvia, P.calls.campioni, P.calls.orologio];
  P.run(900); assert.deepEqual([P.calls.avvia, P.calls.campioni, P.calls.orologio], chiamate, 'ponte lasciato in pace');
  P.fail = false;
  assert.ok(P.until('nativi', 3000)); assert.ok(P.T - caduta <= 1700, `${P.T - caduta}`);
  assert.deepEqual(P.states.map(s => s[0]), ['prova', 'nativi', 'browser', 'nativi'], 'nessuna prova rifatta');
  assert.equal(P.nm.shift, 8); assert.deepEqual(P.nm.counts.slice(0, 2), [1, 1]);
  assert.equal(sempreAvanti(P), true);
  // ponte rotto per sempre: in un'ora 18 tentativi (uno ogni 5 min a regime), i colpi restano al browser
  const X = world(); X.nm.start(); X.run(3600); X.fail = true; X.step();
  const da = X.calls.avvia; X.run(3600e3, { native: false, browser: false });
  assert.equal(X.calls.avvia - da, 18);
  assert.deepEqual([X.nm.state, X.nm.why], ['browser', 'p']);
});

test('B77: a pagina nascosta nessun tentativo; il tempo sul browser si conta solo a pagina visibile; stop() ferma tutto e start() riparte', () => {
  const A = world();
  A.nm.start(); A.run(3600);
  A.mute = true; assert.ok(A.until('browser', 1000));
  A.run(300); A.nm.hidden();
  const prima = JSON.stringify(A.calls);
  A.run(120000, { native: false, browser: false });
  assert.equal(JSON.stringify(A.calls), prima, 'pagina nascosta: nessuna chiamata al ponte');
  assert.deepEqual(A.nm.counts, [1, 0, 0], '0,3 s sul browser a pagina visibile');
  // di nuovo in primo piano con l'app che non dà campioni: riaccensione dopo ripresaMs
  A.nm.visible(); A.run(NATIVI.ripresaMs + 120);
  assert.equal(A.calls.avvia, 2);
  // stop() («Scollega», sensori negati): sensori dell'app spenti, niente più timer né chiamate
  A.nm.stop();
  assert.equal(A.polls, null); assert.deepEqual([A.nm.state, A.nm.why], ['browser', 'f']);
  const fermo = JSON.stringify(A.calls);
  A.mute = false; A.run(60000);
  assert.equal(JSON.stringify(A.calls), fermo);
  // start() («Attiva i sensori» di nuovo): si riparte, e con i campioni che arrivano si torna all'app senza rifare la prova
  assert.equal(A.nm.start(), 'browser');
  assert.ok(A.until('nativi', 2000)); assert.equal(A.nm.shift, 8);
  assert.deepEqual(A.states.map(s => s[0]), ['prova', 'nativi', 'browser', 'nativi']);
});

test('B77: la verifica breve non fa tornare un’app che dà campioni a singhiozzo, lenti o vecchi', () => {
  const prova = (nome, dopo, ms = 20000) => {
    const A = world({ change: k => (A.guasto ? dopo(k, A) : k) });
    A.nm.start(); A.run(3600); assert.equal(A.nm.state, 'nativi', nome);
    A.mute = true; assert.ok(A.until('browser', 1000), nome); A.mute = false; A.guasto = true; A.n = 0;
    const fed = A.fed.length;
    A.run(ms);
    assert.deepEqual([A.nm.state, A.nm.why], ['browser', 'f'], nome);
    assert.equal(A.fed.length, fed, `${nome}: nessun campione dell’app al rilevatore`);
    assert.equal(sempreAvanti(A), true, nome);
    // … e appena l'app torna regolare si rientra
    A.guasto = false; assert.ok(A.until('nativi', 6000), `${nome}: ${A.nm.state}`);
    return A;
  };
  // a singhiozzo: 0,3 s di campioni e 0,2 s di niente (mai 0,4 s regolari)
  prova('singhiozzo', k => (Math.floor(k.t/100) % 5 < 3 ? k : { ...k, t: NaN }));
  // lenti: un campione su tre (20 Hz: sotto il 60% del ritmo)
  prova('lenti', (k, A) => (A.n++ % 3 === 0 ? k : { ...k, t: NaN }));
  // vecchi: istanti 0,4 s indietro (orologi non allineati): mai «freschi»
  prova('vecchi', k => ({ ...k, t: k.t - 400 }));
});

test('B77: orologio dell’app che salta avanti (sonno profondo) → campioni «nel futuro»: si riallinea subito, al rilevatore mai un istante nel futuro', () => {
  const A = world();
  A.nm.start(); A.run(3600);
  assert.equal(A.nm.state, 'nativi');
  const n = A.fed.length, sync = A.calls.orologio;
  // elapsedRealtime è andato avanti di 5 s rispetto a performance.now, senza che la pagina se ne accorga
  A.skew = 5000; A.run(1000);
  assert.equal(A.nm.state, 'nativi');
  assert.ok(A.calls.orologio > sync, 'orologio riallineato');
  const dopo = A.fed.slice(n);
  assert.ok(dopo.length >= 58, `campioni dopo il salto: ${dopo.length}`);
  for (const k of dopo) assert.ok(k.t <= A.T + 1 && k.t > A.T - 1100, `istante ${k.t} con la pagina a ${A.T}`);
  assert.equal(sempreAvanti(A), true);
  const t = tempi(A).filter(v => v > 3000);
  assert.ok(t.slice(1).every((v, i) => v - t[i] < 17.5), 'nessun buco');
  // orologio che non si lascia riallineare (campioni sempre 5 s avanti): buttati, poi caduta 'f' come un'app muta
  const B = world({ change: k => (B.avanti ? { ...k, t: k.t + 5000 } : k) });
  B.nm.start(); B.run(3600); B.avanti = true; const m = B.fed.length;
  B.run(700, { browser: false });
  assert.equal(B.fed.length, m, 'nessun campione dal futuro al rilevatore');
  assert.deepEqual([B.nm.state, B.nm.why], ['browser', 'f']);
});

test('B77: senza il ponte dell’app (Chrome, Android 10 senza app, app di prima) non cambia niente: stato «off», nessun timer, nessun conto', () => {
  let timer = 0, stati = 0, campioni = 0;
  const N = createNativeMotion({ bridge: nativeBridge({}), now: () => 0, every: () => { timer++; return 1; }, stopEvery: () => {}, onSample: () => { campioni++; }, onState: () => { stati++; } });
  assert.equal(N.start(), 'off');
  for (let i = 0; i < 100; i++){ N.browser({ t: i*16, rot: [1, 2, 3], acc: [0, 0, 0], accG: [0, 9.8, 0] }); N.poll(); }
  N.hidden(); N.visible(); N.revive(); N.again(); N.poll(); N.stop(); assert.equal(N.start(), 'off');
  assert.deepEqual([N.state, N.why, N.source, N.feeds, N.wantsBrowser, N.lag, N.shift, N.counts, N.fullScale], ['off', null, 'b', false, false, null, 0, null, null]);
  assert.deepEqual([timer, stati, campioni], [0, 0, 0]);
  // app 1.0.4 (ponte senza i sensori): lo stesso
  assert.equal(createNativeMotion({ bridge: nativeBridge({ NATPFApp: { lock(){}, version: () => '1.0.4', stato: () => '{}' } }) }).start(), 'off');
  // con il ponte ma senza «Attiva i sensori»: again(), visible() e revive() non accendono niente
  const A = world();
  A.nm.again(); A.nm.visible(); A.nm.revive(); A.nm.hidden(); A.nm.visible();
  assert.equal(A.nm.state, 'off'); assert.equal(A.polls, null); assert.equal(A.calls.avvia, 0);
  assert.deepEqual(A.nm.counts, [0, 0, 0]);
});

test('B77: racchetta.js: conti nello stato solo con l’app (cr), si riparte a ogni partita nuova, il percorso senza app resta quello di sempre', () => {
  const js = readFileSync(new URL('../../site/js/tennis/racchetta.js', import.meta.url), 'utf8');
  // cr nello stato «st» solo se la sorgente ha i conti (cioè c'è il ponte dell'app): senza app il messaggio è quello di prima
  assert.match(js, /const cr = native\.counts;\n    return \{ \.\.\.\(sq \? \{ sq \} : \{\}\), lc, \.\.\.\(ap \? \{ ap \} : \{\}\), sr: native\.source, .*\.\.\.\(cr \? \{ cr \} : \{\}\) \};/);
  // partita nuova (si esce dal menu o dalla fine partita): le attese ripartono
  assert.match(js, /if \(d\.t === 'ph' && d\.ph !== phase && \(phase === 'menu' \|\| phase === 'over'\)\) native\.again\(\);\n  switch \(d\.t\)\{/);
  // cambio di stato della sorgente: con l'app devicemotion si toglie, con il browser si rimette (anche dopo ogni caduta)
  assert.match(js, /function nativeState\(s\)\{\n  if \(s === 'nativi'\) removeEventListener\('devicemotion', onMotion\);\n  else if \(s === 'browser' && motionWanted\)\{ removeEventListener\('devicemotion', onMotion\); addEventListener\('devicemotion', onMotion\); \}\n  sendState\(\);\n\}/);
  // il campione del browser passa dalla sorgente ogni volta che i colpi li guida lui (in prova e dopo una caduta): è da lì
  // che la sorgente sa da dove ripartire al ritorno (lastFed)
  assert.match(js, /if \(native\.state !== 'off'\)\{ if \(native\.feeds\) return; native\.browser\(raw\); \}\n  feedSample\(raw, e\);/);
  // «Riattiva i sensori» e il ritorno in primo piano passano dalla sorgente
  assert.match(js, /native\.revive\(\);/);
  assert.match(js, /if \(document\.hidden\) native\.hidden\(\); else native\.visible\(\);/);
});

test('B77: sensori dell’app che non ripartono dopo il ritorno in primo piano (schermo spento e riacceso): riaccesi subito, ogni volta, senza attese che crescono', () => {
  const A = world();
  A.nm.start(); A.run(3600);
  assert.equal(A.nm.state, 'nativi');
  for (let giro = 0; giro < 6; giro++){
    // schermo spento 2 s, poi di nuovo in primo piano; i sensori dell'app non ripartono da soli
    A.run(5000);
    A.nm.hidden(); A.bloccata = true; A.run(2000, { native: false, browser: false }); A.nm.visible();
    const visibile = A.T, riaccensioni = A.calls.avvia;
    assert.ok(A.until('browser', 3000), `giro ${giro}`);
    assert.ok(A.T - visibile >= NATIVI.graziaMs && A.T - visibile <= NATIVI.graziaMs + 40, `caduta ${A.T - visibile} ms dopo il ritorno in primo piano`);
    const caduta = A.T;
    assert.ok(A.until('nativi', 3000), `giro ${giro}: ${A.nm.state}`);
    // riaccensione al primo ascolto (0,1 s), poi 0,4 s di verifica: mai l'attesa di 1, 2, 5… s
    assert.ok(A.T - caduta <= 800, `giro ${giro}: ritorno ${A.T - caduta} ms dopo la caduta`);
    assert.equal(A.calls.avvia, riaccensioni + 1, `giro ${giro}: una riaccensione`);
  }
  assert.deepEqual(A.nm.counts.slice(0, 2), [6, 6]);
  assert.equal(A.nm.shift, 8); assert.equal(sempreAvanti(A), true);
});

test('B77: al cambio dal browser all’app la stessa lettura non arriva due volte al rilevatore (primo campione dell’app almeno mezzo intervallo dopo l’ultimo del browser)', () => {
  // letture dell'app sfasate rispetto a quelle del browser (due timer diversi sullo stesso sensore): senza la regola il
  // primo campione dell'app poteva cadere a pochi ms dall'ultimo del browser (stessa lettura due volte; la frequenza che
  // il telefono dice al computer saltava a centinaia di Hz per un paio di secondi)
  for (const sfasa of [-7.5, -4, -1, 0, 1, 3, 5.9, 7.9]){
    const A = world({ sfasa });
    A.nm.start(); A.run(3600);
    assert.equal(A.nm.state, 'nativi', `sfasa ${sfasa}`);
    A.mute = true; assert.ok(A.until('browser', 1000));
    A.run(80); A.mute = false;
    assert.ok(A.until('nativi', 3000)); A.run(500);
    assert.equal(sempreAvanti(A), true);
    const t = tempi(A), dt = t.slice(1).map((v, i) => v - t[i]), stretti = dt.filter(d => d < NATIVI.intervallo/2), larghi = dt.filter(d => d > 26);
    assert.deepEqual(stretti, [], `sfasa ${sfasa}: campioni troppo vicini ${JSON.stringify(stretti)}`);
    // (un solo buco, quello della caduta; ai due cambi, dalla prova all'app e dal browser all'app, al più un intervallo e mezzo)
    assert.equal(larghi.length, 1, `sfasa ${sfasa}: ${JSON.stringify(larghi)}`);
  }
});

test('B77: app muta durante la prova all’avvio: non si aspetta più per sempre, i sensori dell’app si riaccendono e la prova riparte (mai l’app senza la prova)', () => {
  // telefono fermo fino a 9 s; a 0,5 s dall'avvio i sensori dell'app si bloccano (muti finché non si riaccendono da capo)
  const A = world({ swingFrom: 9000 });
  A.nm.start(); A.run(500);
  assert.equal(A.nm.state, 'prova');
  A.bloccata = true;
  A.run(2900); assert.equal(A.nm.state, 'prova', 'fino a 3 s senza campioni si aspetta');
  assert.ok(A.until('browser', 400)); assert.equal(A.nm.why, 'f');
  assert.equal(A.calls.ferma, 1, 'senza la prova passata non si ascolta: sensori dell’app spenti fino alla scadenza');
  const chiamate = A.calls.campioni;
  A.run(900); assert.equal(A.calls.campioni, chiamate, 'nessuna chiamata al ponte durante l’attesa');
  // alla scadenza (1 s): sensori riaccesi e PROVA da capo; con il fermo e poi la rotazione si passa all'app
  assert.ok(A.until('prova', 300), A.nm.state);
  assert.equal(A.fed.length, 0, 'nessun campione dell’app al rilevatore prima della prova');
  assert.ok(A.until('nativi', 20000), JSON.stringify(A.states));
  assert.deepEqual(A.states.map(s => s[0]), ['prova', 'browser', 'prova', 'nativi']);
  assert.deepEqual(A.nm.counts, [0, 0, 0], 'non è una caduta dai sensori dell’app');
  // telefono fermo con i campioni che arrivano: la prova aspetta come prima, senza cadute
  const F = world({ swingFrom: Infinity });
  F.nm.start(); F.run(60000);
  assert.equal(F.nm.state, 'prova'); assert.equal(F.calls.avvia, 1); assert.equal(F.states.length, 1);
  // pagina nascosta durante la prova (schermo spento un minuto): nessuna caduta, e al ritorno i campioni riprendono
  const H = world({ swingFrom: Infinity });
  H.nm.start(); H.run(1000); H.nm.hidden(); H.run(60000, { native: false, browser: false }); H.nm.visible(); H.run(5000);
  assert.equal(H.nm.state, 'prova'); assert.equal(H.states.length, 1);
});

// B77 revisione: la scala delle cadute «non sale» quando i sensori non ripartono dopo lo schermo spento e riacceso; non
// deve nemmeno azzerarsi. Prima un'app che perdeva i campioni di continuo ripartiva dall'attesa di 1 s a ogni schermo
// spento (di nuovo l'altalena: sei cadute al minuto)
test('B77 revisione: app che perde i campioni di continuo e schermo spento e riacceso con i sensori che non ripartono: la scala delle cadute non riparte da 1 s', () => {
  const A = world();
  A.nm.start(); A.run(3600);
  assert.equal(A.nm.state, 'nativi');
  const cade = () => { A.run(200); A.mute = true; assert.ok(A.until('browser', 1000)); const t = A.T; A.run(80); A.mute = false; return t; };
  const sulBrowser = [];
  // quattro cadute: attese di 1, 2, 5, 15 s
  for (let i = 0; i < 4; i++){ const t = cade(); assert.ok(A.until('nativi', 400000)); sulBrowser.push(A.T - t); }
  for (const [i, ms] of sulBrowser.entries()) assert.ok(ms >= NATIVI.attese[i] && ms <= NATIVI.attese[i] + NATIVI.ascoltoMs + 20, `caduta ${i}: ${ms}`);
  // schermo spento 1 s e riacceso: i sensori dell'app non ripartono da soli → riaccesi subito (non è una caduta dell'app
  // che perde i campioni: nessuna attesa)
  A.run(1000);
  A.nm.hidden(); A.bloccata = true; A.run(1000, { native: false, browser: false }); A.nm.visible();
  assert.ok(A.until('browser', 3000)); const caduta = A.T;
  assert.ok(A.until('nativi', 3000)); assert.ok(A.T - caduta <= 800, `riaccesi subito: ${A.T - caduta} ms`);
  // … e la caduta dopo (l'app perde ancora i campioni) aspetta il gradino che le toccava (30 s), non 1 s
  const t = cade();
  assert.equal(A.until('nativi', 29000), false, 'non riparte dalla scala di 1 s');
  assert.ok(A.until('nativi', 5000)); assert.ok(A.T - t >= 30000 && A.T - t <= 30000 + NATIVI.ascoltoMs + 20, `${A.T - t}`);
});

// B77 revisione (dubbio del revisore, vero): la riaccensione partiva solo con il flusso assente (`!flow`). Un'app che dà
// campioni radi e irregolari (uno ogni 100–500 ms) tiene `flow` sempre vivo e mai regolare: la pagina non riaccendeva mai i
// sensori dell'app. Ora alla scadenza si riaccendono anche con un flusso che c'è ma non promette (non è un tratto
// regolare e fresco che sta arrivando a verificaMs)
test('B77 revisione: app che dà campioni radi e irregolari (uno ogni 100–500 ms) dopo una caduta: i sensori dell’app si riaccendono alle scadenze della scala, e la riaccensione che li rimette a posto fa tornare all’app', () => {
  let prossimo = 0, seme = 7;
  const caso = () => (seme = (seme*1103515245 + 12345) % 2147483648)/2147483648;
  const A = world({ change: k => { if (!A.guasto) return k; if (k.t < prossimo) return { ...k, t: NaN }; prossimo = k.t + 100 + caso()*400; return k; } });
  A.nm.start(); A.run(3600); assert.equal(A.nm.state, 'nativi');
  A.mute = true; assert.ok(A.until('browser', 1000)); A.mute = false; A.guasto = true;
  const caduta = A.T, avvia = A.calls.avvia, fed = A.fed.length;
  // 70 s di campioni radi: riaccensioni dopo 1, 2, 5, 15, 30 s (scala delle attese), mai il ritorno, niente al rilevatore
  const quando = []; let visti = avvia;
  while (A.T < caduta + 70000){ A.step(); if (A.calls.avvia > visti){ visti = A.calls.avvia; quando.push(A.T - caduta); } }
  assert.deepEqual([A.nm.state, A.nm.why], ['browser', 'f']); assert.equal(A.fed.length, fed);
  assert.equal(quando.length, 5, `riaccensioni a ${quando.map(v => Math.round(v))} ms`);
  const attese = [1000, 3000, 8000, 23000, 53000];
  for (const [i, ms] of quando.entries()) assert.ok(ms >= attese[i] && ms <= attese[i] + 1500, `riaccensione ${i} a ${Math.round(ms)} ms (attesa ${attese[i]})`);
  assert.equal(A.calls.ferma, quando.length, 'ogni riaccensione è sensoriFerma + sensoriAvvia');
  // la riaccensione dopo (60 s) rimette a posto i sensori: si torna all'app
  const avviaVero = A.bridge.sensoriAvvia; A.bridge.sensoriAvvia = () => { A.guasto = false; return avviaVero(); };
  assert.ok(A.until('nativi', 70000), A.nm.state); assert.equal(sempreAvanti(A), true);
});
test('B77 revisione: un flusso regolare che sta tornando proprio alla scadenza non viene interrotto da una riaccensione (i campioni tornavano da soli)', () => {
  const A = world();
  A.nm.start(); A.run(3600); assert.equal(A.nm.state, 'nativi');
  // l'app tace per 0,8 s dalla caduta: i campioni tornano 0,2 s prima della scadenza di 1 s (verifica di 0,4 s a metà)
  A.mute = true; assert.ok(A.until('browser', 1000)); const t = A.T; A.run(800); A.mute = false;
  assert.ok(A.until('nativi', 2000)); assert.ok(A.T - t <= 1400, `${A.T - t}`);
  assert.deepEqual([A.calls.avvia, A.calls.ferma], [1, 0], 'nessuna riaccensione');
});
