// B85.11–B85.13 · menu nuovo «Campo base» (src/natpf/natpf_campo_base.js): acceso di base con lo stile B scelto
// dall'utente, ?menu=vecchio per il menu di prima; scelte uguali a quelle della lobby; telecomando dello staff
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { campoBaseDaIndirizzo, sceltaModo, sceltaVelocita, campoBaseInVista } from '../src/natpf/natpf_campo_base.js';

const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

test('B86: spento di base (Super Shot nel generico, pagina dello stand nella fiera); solo con ?menu=campobase', () => {
  for (const q of ['', '?intro=0&edizione=torino-2026', '?menu=nuovo', '?menu=vecchio', '?menu=VECCHIO', '?menu=altro']) assert.equal(campoBaseDaIndirizzo(q), null, q);
  assert.equal(campoBaseDaIndirizzo('?menu=campobase'), 'b');
  assert.equal(campoBaseDaIndirizzo('?menu=campobase-b'), 'b');
  assert.equal(campoBaseDaIndirizzo('?menu=CampoBase-A'), 'a');
  assert.equal(campoBaseDaIndirizzo('?menu=nuovo-a'), 'a');
  assert.equal(campoBaseDaIndirizzo('?menu=nuovo-b'), 'b');
});

test('le scelte sono quelle della lobby (modalità e velocità)', () => {
  assert.deepEqual(['cpu', 'split', 'friend', 'altro', undefined].map(sceltaModo), ['solo', 'due', 'distanza', 'solo', 'solo']);
  assert.deepEqual(['bambini', 'casual', 'evento', 'leggenda'].map(sceltaVelocita), ['lenta', 'media', 'veloce', null]);
});

test('si vede al posto del menu principale (e della pagina della fiera), non nelle altre pagine', () => {
  const ui = (step, { fiera = false, sfondo = true } = {}) => ({ lobby: { step }, menuBackdrop: () => sfondo, fieraPage: { on: fiera } });
  assert.equal(campoBaseInVista(ui('menu')), true);
  assert.equal(campoBaseInVista(ui('match')), false);
  assert.equal(campoBaseInVista(ui('match', { fiera: true })), true);
  assert.equal(campoBaseInVista(ui('options')), false);
  assert.equal(campoBaseInVista(ui('menu', { sfondo: false })), false);   // in partita
  assert.equal(campoBaseInVista({}), false);
});

test('collegato: CSS nella pagina, acceso nel browser, telecomando come «Gioca», due QR e invito', () => {
  const html = read('../index.html'), uiSrc = read('../src/natpf/natpf_ui.js'), cb = read('../src/natpf/natpf_campo_base.js'), rem = read('../src/natpf/natpf_remote.js');
  assert.match(html, /href="\.\/natpf-campo-base\.css"/);
  assert.doesNotMatch(cb, /import '[^']*\.css'/);   // il modulo resta importabile nelle prove
    assert.match(uiSrc, /import\('\.\/natpf_campo_base\.js'\)/);
  assert.match(rem, /natpfCampoBase[\s\S]{0,80}inVista\?\.\(\)\)\{ cb\.gioca\(\)/);
  for (const s of ['data-cb-qr-${id}', 'data-cb-qr-invito', 'data-cb-codice', 'ui?.split?.bothReady', 'ui?.inviteUrl']) assert.ok(cb.includes(s), s);
  // senza personaggi 3D (web) il Campo base c'è lo stesso, senza nastro
  assert.match(cb, /cb-nastro\$\{p3 \? '' : ' cb-nascosto'\}/);
  assert.match(cb, /if \(p3\) setPersonaggi3d/);
});
