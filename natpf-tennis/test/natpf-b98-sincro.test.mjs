// B98 (05/12/2026, proposta dell'audit per il lancio, scelta dell'utente): «Sincronizza lo schermo» nelle opzioni di Super
// Shot apre la prova del ritardo della diagnostica (natpf_lag_test.js) in versione per casa: stesso risultato e stesso
// salvataggio, senza il riferimento del monitor e il ledwall dello stand. Nella fiera la riga resta nascosta.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { NatpfLagTest } from '../src/natpf/natpf_lag_test.js';
import { lagPlan } from '../src/natpf/natpf_lag_measure.js';

globalThis.cancelAnimationFrame ||= () => {};   // finish() ferma il disegno della palla
const src = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');

// prova finita con colpi regolari 90 ms dopo ogni rimbalzo (nessun colpo nei rimbalzi «finti»)
function finita(casa){
  const salvati = [], diag = { recorder: { log(){} }, saveLag: ms => salvati.push(ms), ui: {} };
  const L = new NatpfLagTest(diag);
  L.casa = casa;
  L.plan = lagPlan(7);
  L.peaks = L.plan.cycles.filter(c => c.kind !== 'catch').map(c => c.touch + 0.09);
  L.layer = { innerHTML: '', querySelector: () => ({ focus(){} }) };
  L.finish();
  return { L, html: L.layer.innerHTML, salvati };
}

test('B98 sincro · a casa il risultato propone il valore da salvare, senza riferimento del monitor né ledwall', () => {
  const { L, html } = finita(true);
  assert.equal(L.result.ok, true, JSON.stringify(L.result));
  assert.equal(L.result.lagMs, 90);
  assert.match(html, /Ritardo misurato: 90 ms/);
  assert.match(html, /data-lag-action="save">Salva 90 ms</);
  assert.match(html, /Con «Salva» i colpi del telefono tengono conto di 90 ms/);
  assert.doesNotMatch(html, /data-lag-action="reference"/);
  assert.doesNotMatch(html, /ledwall/i);
});

test('B98 sincro · nella diagnostica (stand) la prova resta com\'era: riferimento del monitor e nota del ledwall', () => {
  const { html } = finita(false);
  assert.match(html, /data-lag-action="reference">Questa era sul monitor</);
  assert.match(html, /Per stimare il ledwall/);
});

test('B98 sincro · la riga c\'è nelle opzioni, nascosta di base, accesa solo con Super Shot; «Rifai la prova» resta per casa', () => {
  const html = src('../index.html'), lobby = src('../src/natpf/natpf_lobby.js'), lag = src('../src/natpf/natpf_lag_test.js');
  assert.match(html, /<div class="lobby-row hidden" id="natpf-sincro-row">[\s\S]*?Sincronizza lo schermo[\s\S]*?data-option="sincro"/);
  assert.match(lobby, /const sincro = !!this\.ui\.superShot/);
  assert.match(lobby, /\$\('natpf-sincro-row'\)\?\.classList\.toggle\('hidden', !sincro\)/);
  assert.match(lobby, /name === 'sincro'\)\{ if \(!this\.ui\.diag\?\.lagTest\?\.start\(\{ casa: true \}\)\) this\.ui\.toast/);
  assert.match(lobby, /if \(this\.ui\.diag\?\.lagTest\?\.layer\) return;/, 'con la prova aperta i tasti non vanno al menu (Esc chiudeva le opzioni)');
  assert.match(lag, /action === 'again'\) this\.start\(\{ casa: this\.casa \}\)/);
});
