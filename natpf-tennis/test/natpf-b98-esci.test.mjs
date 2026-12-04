// B98 · «Esci» nel menu di Super Shot (richiesta dell'utente del 04/12: «manca ancora il tasto di uscita dal gioco»): solo
// con il ponte del programma Windows (window.natpfDesktop.esci), con conferma; nel browser niente pulsante.
// node --test test/natpf-b98-esci.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { esciDisponibile, markupStadio } from '../src/natpf/natpf_ss_stadio.js';

test('B98: «Esci» solo dove il programma Windows lo offre', () => {
  assert.equal(esciDisponibile(undefined), false, 'browser');
  assert.equal(esciDisponibile({ shell: 'electron', version: 6 }), false, 'programma vecchio senza esci');
  assert.equal(esciDisponibile({ esci: () => Promise.resolve({ ok: true }) }), true);
});

test('B98: conferma con «Resta» e «Esci», Esc vale «Resta»', () => {
  const m = markupStadio();
  assert.match(m, /data-st-esci hidden role="dialog"/);
  assert.ok(m.indexOf('data-st-esci-no') < m.indexOf('data-st-esci-si'), 'Resta prima di Esci');
  const st = fs.readFileSync(new URL('../src/natpf/natpf_ss_stadio.js', import.meta.url), 'utf8');
  assert.match(st, /q\('\[data-st-esci-no\]'\)\?\.focus\(\)/, 'aperta la conferma il fuoco è su Resta');
  const ss = fs.readFileSync(new URL('../src/natpf/natpf_super_shot.js', import.meta.url), 'utf8');
  assert.match(ss, /\[q\('\[data-st-sfida\]'\), q\('\[data-st-esci\]'\)\]/);
  assert.match(ss, /querySelector\('\[data-st-sfida-chiudi\], \[data-st-esci-no\]'\)\?\.click\(\)/);
});
