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
