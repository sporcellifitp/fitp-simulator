// Audit per il lancio · rete (N4): a casa chi gioca sa, una volta per sessione, che il telefono passa da un server di
// inoltro e che cosa può fare. Fiera e stand: niente avviso.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { avvisoInoltro, AVVISO_INOLTRO } from '../src/natpf/natpf_phone_racket.js';

test('avvisoInoltro: solo a casa, solo con la strada attraverso un server di inoltro, una volta', () => {
  const inoltro = { locale: 'relay', remoto: 'srflx', relay: 'udp', turn: true }, diretta = { locale: 'host', remoto: 'host', relay: null, turn: false };
  assert.equal(avvisoInoltro(inoltro, { casa: true }), AVVISO_INOLTRO);
  assert.equal(avvisoInoltro({ locale: 'srflx', remoto: 'relay', turn: true }, { casa: true }), AVVISO_INOLTRO, 'anche se è il telefono a passare dall\'inoltro');
  assert.equal(avvisoInoltro(inoltro, { casa: true, giaDetto: true }), null, 'una volta sola');
  assert.equal(avvisoInoltro(inoltro, { casa: false }), null, 'fiera e stand');
  assert.equal(avvisoInoltro(diretta, { casa: true }), null);
  assert.equal(avvisoInoltro(null, { casa: true }), null);
  assert.match(AVVISO_INOLTRO, /stessa rete Wi-Fi/);
  assert.doesNotMatch(AVVISO_INOLTRO, /cima|dorso/);
});

test('il telefono del gioco ascolta la strada e avvisa con un toast, solo per il collegamento attuale', () => {
  const src = fs.readFileSync(new URL('../src/natpf/natpf_phone_racket.js', import.meta.url), 'utf8');
  assert.match(src, /link\.on\('route', r => \{\n\s+if \(this\.link !== link\) return;\n\s+const t = avvisoInoltro\(r, \{ casa: this\.casa, giaDetto: this\.inoltroDetto \}\);/);
  assert.match(src, /if \(t\)\{ this\.inoltroDetto = true; this\.engine\.natpfUi\?\.toast\?\.\(t, 7000\); \}/);
});
