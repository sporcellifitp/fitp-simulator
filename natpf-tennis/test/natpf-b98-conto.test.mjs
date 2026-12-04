// B98 · dopo «Sono pronto» (segnalazione dell'utente del 04/12: «salto della camera» e «conto troppo rapido»):
// il conto alla rovescia non perde i numeri quando il computer si ferma un attimo a preparare il campo (un giro conta al più
// PREMATCH.step ms) e in Super Shot la telecamera scivola all'inquadratura del servizio (aspetto.cameraConto; fiera 0).
// node --import ./test/register.mjs --test test/natpf-b98-conto.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { NatpfPrematch, PREMATCH, cameraConto, scivolata, prematchLeft } from '../src/natpf/natpf_prematch.js';
import GENERICO from '../src/natpf/edizioni/generico.js';
import TORINO from '../src/natpf/edizioni/torino-2026.js';

test('telecamera durante il conto: Super Shot scivola, la fiera taglia come sempre', () => {
  assert.equal(cameraConto(GENERICO), 1100);
  assert.equal(cameraConto(TORINO), 0);
  assert.equal(cameraConto({}), 0);
  assert.equal(scivolata(0), 0); assert.equal(scivolata(1), 1); assert.equal(scivolata(.5), .5);
  assert.ok(scivolata(.1) < .1 && scivolata(.9) > .9, 'lenta all\'inizio e alla fine');
  for (let t = 0; t < 1; t += .05) assert.ok(scivolata(t + .05) >= scivolata(t));
});

test('conto: un attimo fermo del computer non mangia i numeri', () => {
  assert.equal(PREMATCH.step, 250);
  const P = Object.create(NatpfPrematch.prototype);
  Object.assign(P, { engine: {}, ui: {}, active: true, elapsed: 0, left: 3, _last: 0, _held: false, kind: 'match', _phones: () => [], _paint(){}, _end(){ this.active = false; } });
  P.tick(1400);                                   // un giro dopo 1,4 s di campo in preparazione
  assert.equal(P.elapsed, 250); assert.equal(prematchLeft(P.elapsed), 3, 'si vede ancora il 3');
  let t = 1400; for (let i = 0; i < 7; i++) P.tick(t += 100);   // poi i giri normali da 100 ms
  assert.equal(P.elapsed, 950); assert.equal(P.left, 3);
  P.tick(t += 100); assert.equal(P.left, 2);
});
