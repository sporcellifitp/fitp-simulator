// B98.15 · Super Shot su Windows: il telefono via internet di base, la rete locale come riserva (decisione dell'utente
// del 04/12). La fiera non ha un sito per il telefono: resta in rete locale, identica.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DESKTOP, TELEFONO_INTERNET, percorsoGioco, telefonoInternetPronto, paginaTelefonoDi } from '../src/desktop-core.mjs';
import { PRODOTTI } from '../src/prodotto.mjs';

test('B98.15 pagina del telefono: Super Shot sul suo sito pubblico, la fiera nessuna', () => {
  assert.equal(paginaTelefonoDi(PRODOTTI.generico), 'https://long-limit-7a12.s-porcelli.workers.dev/natpf/tennis/racchetta.html');
  assert.equal(paginaTelefonoDi(PRODOTTI.fiera), '');
  assert.equal(paginaTelefonoDi({ sitoTelefono: 'http://esempio.it' }), '', 'solo https: il telefono vuole https per i sensori');
  assert.equal(paginaTelefonoDi({ sitoTelefono: 'non un indirizzo' }), '');
});

test('B98.15 percorso del gioco: sempre ?lan=1; con la pagina pubblica anche tel=internet e phone=…', () => {
  assert.equal(percorsoGioco(''), DESKTOP.gamePath);
  assert.equal(percorsoGioco('http://x.it/p.html'), DESKTOP.gamePath);
  const p = percorsoGioco('https://long-limit-7a12.s-porcelli.workers.dev/natpf/tennis/racchetta.html');
  const q = new URLSearchParams(p.slice(p.indexOf('?')));
  assert.equal(q.get('lan'), '1'); assert.equal(q.get('tel'), 'internet');
  assert.equal(q.get('phone'), 'https://long-limit-7a12.s-porcelli.workers.dev/natpf/tennis/racchetta.html');
});

const finto = (risposte, chiamate = []) => (url, o) => { chiamate.push([url, o?.method]); const r = risposte[url]; return r instanceof Error ? Promise.reject(r) : r === 'mai' ? new Promise(() => {}) : Promise.resolve({ status: r }); };
const PAG = 'https://long-limit-7a12.s-porcelli.workers.dev/natpf/tennis/racchetta.html', SEG = TELEFONO_INTERNET.segnale;

test('B98.15 controllo all\'avvio: internet solo se pagina (2xx) e server di collegamento (sotto 500) rispondono', async () => {
  const ch = [];
  assert.deepEqual(await telefonoInternetPronto(PAG, { fetchImpl: finto({ [PAG]: 200, [SEG]: 200 }, ch) }), { ok: true, motivo: 'internet' });
  assert.deepEqual(ch.map(c => c[0]).sort(), [PAG, SEG].sort());
  assert.equal((await telefonoInternetPronto(PAG, { fetchImpl: finto({ [PAG]: 200, [SEG]: 404 }) })).ok, true, 'il server risponde, anche con un 404');
  const no404 = await telefonoInternetPronto(PAG, { fetchImpl: finto({ [PAG]: 404, [SEG]: 200 }) });
  assert.equal(no404.ok, false); assert.match(no404.motivo, /pagina del telefono: stato 404/);
  const giu = await telefonoInternetPronto(PAG, { fetchImpl: finto({ [PAG]: 200, [SEG]: 502 }) });
  assert.equal(giu.ok, false); assert.match(giu.motivo, /server di collegamento/);
  const senza = await telefonoInternetPronto(PAG, { fetchImpl: finto({ [PAG]: new TypeError('rete'), [SEG]: new TypeError('rete') }) });
  assert.equal(senza.ok, false); assert.match(senza.motivo, /errore/);
  assert.equal((await telefonoInternetPronto('', { fetchImpl: finto({}) })).ok, false);
});

test('B98.15 controllo all\'avvio: senza risposta entro attesaMs vale la rete locale (il gioco non resta fermo)', async () => {
  const t0 = Date.now();
  const r = await telefonoInternetPronto(PAG, { fetchImpl: finto({ [PAG]: 'mai', [SEG]: 200 }), attesaMs: 80 });
  assert.equal(r.ok, false); assert.match(r.motivo, /tempo/);
  assert.ok(Date.now() - t0 < 1000);
  assert.ok(TELEFONO_INTERNET.attesaMs <= 5000, 'l\'avvio aspetta al più pochi secondi');
});

test('B98.15 main.mjs: sceglie all\'avvio, registra la scelta, la fiera non controlla niente', () => {
  const src = fs.readFileSync(new URL('../src/main.mjs', import.meta.url), 'utf8');
  assert.match(src, /const paginaTel = paginaTelefonoDi\(P\);\n  if \(paginaTel\)\{/);
  assert.match(src, /if \(t\.ok\) percorso = percorsoGioco\(paginaTel\);/);
  assert.match(src, /log\('collegamento del telefono', \{ via: t\.ok \? 'internet' : 'rete locale'/);
  assert.match(src, /await win\.loadURL\(`https:\/\/localhost:\$\{DESKTOP\.port\}\$\{percorso\}`\);/);
});

// Audit per il lancio: internet non pronto all'avvio → si riprova in sottofondo e si passa solo con il gioco fermo
import { riprovaTelefonoInternet, giocoFermo, TELEFONO_RIPROVA, STATO_GIOCO_JS } from '../src/desktop-core.mjs';
const orologio = () => {
  let ora = 0, coda = [];
  const timers = { setTimeout(fn, ms){ const id = Symbol(); coda.push({ id, at: ora + ms, fn }); return id; }, clearTimeout(id){ coda = coda.filter(x => x.id !== id); } };
  const avanti = async ms => { const fine = ora + ms; for (;;){ coda.sort((a, b) => a.at - b.at); const x = coda[0]; if (!x || x.at > fine) break; coda.shift(); ora = x.at; await x.fn(); await new Promise(r => setImmediate(r)); } ora = fine; };
  return { timers, ora: () => ora, avanti, get attesi(){ return coda.length; } };
};

test('audit · gioco fermo: menu iniziale o partita finita, senza telefono né sfida aperta', () => {
  assert.equal(giocoFermo({ fase: 'TITLE', telefono: false, sfida: false }), true);
  assert.equal(giocoFermo({ fase: 'MATCH_OVER', telefono: false, sfida: false }), true);
  assert.equal(giocoFermo({ fase: 'RALLY', telefono: false, sfida: false }), false, 'in partita');
  assert.equal(giocoFermo({ fase: 'RALLY', demo: true, telefono: false, sfida: false }), true, 'menu con la partita dimostrativa dietro');
  assert.equal(giocoFermo({ fase: 'RALLY', demo: true, telefono: true, sfida: false }), false);
  assert.equal(giocoFermo({ fase: 'TITLE', telefono: true, sfida: false }), false, 'telefono già collegato in rete locale');
  assert.equal(giocoFermo({ fase: 'TITLE', telefono: false, sfida: true }), false, 'sfida con un amico aperta');
  assert.equal(giocoFermo(null), false, 'pagina non pronta');
  assert.match(STATO_GIOCO_JS, /__natpfTennis/); assert.match(STATO_GIOCO_JS, /demo: !!E\.autoPlayMode/);
  assert.doesNotMatch(STATO_GIOCO_JS, /\bE\.\w+\s*=[^=>]/, 'solo lettura');
});

test('audit · riprova: internet che arriva dopo l\'avvio, gioco fermo → passa una volta sola', async () => {
  const o = orologio(), log = [], passi = [];
  let rete = false;
  riprovaTelefonoInternet({ prova: async () => ({ ok: rete, motivo: rete ? 'internet' : 'pagina del telefono: tempo' }), stato: async () => ({ fase: 'TITLE', telefono: false, sfida: false }),
    passa: async () => passi.push(o.ora()), log: (...a) => log.push(a), timers: o.timers, ora: o.ora });
  await o.avanti(TELEFONO_RIPROVA.ogniMs*2);
  assert.equal(passi.length, 0, 'senza internet resta la rete locale');
  rete = true;
  await o.avanti(TELEFONO_RIPROVA.ogniMs);
  assert.deepEqual(passi, [TELEFONO_RIPROVA.ogniMs*3]);
  await o.avanti(TELEFONO_RIPROVA.ogniMs*5);
  assert.equal(passi.length, 1, 'non si ricarica più');
  assert.equal(o.attesi, 0);
});

test('audit · riprova: con il gioco occupato aspetta, poi passa appena è fermo', async () => {
  const o = orologio(), passi = [];
  let s = { fase: 'RALLY', telefono: false, sfida: false };
  riprovaTelefonoInternet({ prova: async () => ({ ok: true }), stato: async () => s, passa: async () => passi.push(o.ora()), timers: o.timers, ora: o.ora });
  await o.avanti(TELEFONO_RIPROVA.ogniMs*3);
  assert.equal(passi.length, 0, 'in partita non si ricarica');
  s = { fase: 'TITLE', telefono: true, sfida: false };
  await o.avanti(TELEFONO_RIPROVA.ogniMs);
  assert.equal(passi.length, 0, 'telefono già collegato in rete locale: non si tocca');
  s = { fase: 'MATCH_OVER', telefono: false, sfida: false };
  await o.avanti(TELEFONO_RIPROVA.ogniMs);
  assert.equal(passi.length, 1);
});

test('audit · riprova: smette dopo perMs, e si può fermare prima', async () => {
  const o = orologio(), log = [];
  let prove = 0;
  riprovaTelefonoInternet({ prova: async () => (prove++, { ok: false, motivo: 'x' }), stato: async () => null, passa: async () => assert.fail('mai'), log: m => log.push(m), timers: o.timers, ora: o.ora });
  await o.avanti(TELEFONO_RIPROVA.perMs + TELEFONO_RIPROVA.ogniMs*3);
  assert.equal(prove, Math.floor(TELEFONO_RIPROVA.perMs/TELEFONO_RIPROVA.ogniMs));
  assert.equal(o.attesi, 0);
  assert.ok(log.some(m => /smesso di riprovare/.test(m)));
  const o2 = orologio(); let p2 = 0;
  const stop = riprovaTelefonoInternet({ prova: async () => (p2++, { ok: false }), stato: async () => null, passa: () => {}, timers: o2.timers, ora: o2.ora });
  await o2.avanti(TELEFONO_RIPROVA.ogniMs); stop(); await o2.avanti(TELEFONO_RIPROVA.ogniMs*4);
  assert.equal(p2, 1); assert.equal(o2.attesi, 0);
});

test('audit · main.mjs riprova solo se all\'avvio è rimasto in rete locale (la fiera non ha pagina e non riprova)', () => {
  const src = fs.readFileSync(new URL('../src/main.mjs', import.meta.url), 'utf8');
  assert.match(src, /if \(t\.ok\) percorso = percorsoGioco\(paginaTel\); else riprova = true;/);
  assert.match(src, /if \(riprova\) riprovaTelefonoInternet\(/);
  assert.match(src, /executeJavaScript\(STATO_GIOCO_JS, true\)/);
});
