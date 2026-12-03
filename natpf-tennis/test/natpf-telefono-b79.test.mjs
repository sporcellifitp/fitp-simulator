// B79.7 · lato del gioco: l'indirizzo del QR del telefono dice alla pagina che il gioco è il generico
// (site/js/tennis/edizione-telefono.js; la pagina è provata in tools/test/b79-telefono.test.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { impostaEdizione } from '../src/natpf/natpf_edition.js';

const con = (id, fn) => { impostaEdizione(id); try { return fn(); } finally { impostaEdizione(null); } };

test('B79.7: il QR del telefono porta «ed=generico» solo nel gioco generico; in fiera l\'indirizzo è quello di sempre', async () => {
  const { phoneSearch } = await import('../src/natpf/natpf_phone_racket.js');
  for (const s of ['', '?lan=1', '?peer=abc']) assert.equal(con('torino-2026', () => phoneSearch(s)), s);
  assert.equal(con('generico', () => phoneSearch('')), '?ed=generico&lg=it');   // B98.2: anche la lingua del gioco
  assert.equal(con('generico', () => phoneSearch('?lan=1')), '?lan=1&ed=generico&lg=it');
});
