// Audit per il lancio (05/12/2026) · livelli contro il computer (docs/audit-lancio/rilievi/dati-natpf.md, rilievi 5 e 6).
// Rilievo 6, gioco.profonditaLenta: a «Lenta» (livello Bambini) del generico la palla buona della CPU cade più corta, così chi
// gioca colpisce dopo aver visto il rimbalzo come nella fiera (natpf_skill.cpuDepthLenta). La fiera resta com'era (la sua
// impronta è in natpf-b86-cpu-servizio.test.mjs, con profonditaLenta=0 nella lista dei valori forzati).
// Giocatori simulati (scripts/audit/rally-balance.mjs), non persone vere.
// node --import ./test/register.mjs --test test/natpf-audit-livelli.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate } from '../scripts/audit/rally-balance.mjs';
import { rhythm } from '../scripts/audit/rhythm.mjs';
import { cpuDepthLenta } from '../src/natpf/natpf_skill.js';
import { profonditaLenta, impostaEdizione, impostaGioco, GIOCO_FIERA } from '../src/natpf/natpf_edition.js';
import GENERICO from '../src/natpf/edizioni/generico.js';
import TORINO from '../src/natpf/edizioni/torino-2026.js';

// con un'edizione (e valori di gioco forzati) e poi di nuovo quella delle prove
const con = (edizione, gioco, fn) => { impostaEdizione(edizione); impostaGioco(gioco); try { return fn(); } finally { impostaEdizione(null); impostaGioco(null); } };
const punti = (profile, difficulty, semi = [7, 11]) => {
  let P = 0, W = 0;
  for (const seed of semi){ const o = simulate({ profile, difficulty, points: 200, seed }); P += o.points; W += o.won; }
  return 100*W/P;
};

/* ---------- rilievo 6 · «Lenta» ---------- */
test('profonditaLenta: Super Shot −1,6 m, la fiera 0 (e un pacchetto che non lo dice gioca come la fiera)', () => {
  assert.equal(GIOCO_FIERA.profonditaLenta, 0);
  assert.equal(profonditaLenta(TORINO), 0);
  assert.equal(profonditaLenta(GENERICO), -1.6);
  assert.equal(profonditaLenta({}), 0);
  assert.equal(profonditaLenta(), 0, 'le prove girano con la fiera');
});

test('cpuDepthLenta: solo a Bambini, solo sul colpo buono e lungo; nella fiera la profondità identica', () => {
  const e = d => ({ matchConfig: { difficulty: d }, isMultiplayer: false });
  // fiera: sempre lo stesso numero, a ogni livello
  for (const d of ['bambini', 'casual', 'evento', 'pro', 'leggenda']) for (const z of [4.4, 6.5, 8.1, 10.9]) assert.ok(Object.is(cpuDepthLenta(e(d), z, { plan: { kind: 'ok' } }), z));
  con('generico', null, () => {
    assert.equal(cpuDepthLenta(e('bambini'), 8.1, { plan: { kind: 'ok' } }), 8.1 - 1.6);
    assert.equal(cpuDepthLenta(e('bambini'), 7, { plan: { kind: 'ok' } }), 6, 'mai sotto 6 m dalla rete');
    assert.equal(cpuDepthLenta(e('bambini'), 5.2, { plan: { kind: 'weak' } }), 5.2, 'la palla già corta resta');
    for (const kind of ['wide', 'long', 'net']) assert.equal(cpuDepthLenta(e('bambini'), 9.5, { plan: { kind } }), 9.5, `errore «${kind}»`);
    assert.equal(cpuDepthLenta(e('bambini'), 9.5, { plan: { kind: 'ok' }, special: true }), 9.5, 'palla corta, volée, schiacciata');
    assert.equal(cpuDepthLenta({ ...e('bambini'), isMultiplayer: true }, 9.5), 9.5);
    for (const d of ['casual', 'evento', 'pro', 'leggenda']) assert.equal(cpuDepthLenta(e(d), 9.5, { plan: { kind: 'ok' } }), 9.5, d);
  });
});

test('«Lenta» nel generico: chi gioca colpisce dopo aver visto il rimbalzo (p50 ≥ 0,38 s, p10 ≥ 0,15 s) e «bambino» vince l\'80–88% dei punti (al massimo 90% con tutte le regole del generico)', () => {
  const r = con('generico', null, () => rhythm({ profile: 'bambino', difficulty: 'bambini', points: 120 }));
  const t = r['rimbalzo → impatto (s)'];
  // (prima di questo intervento: p10 0,09, p50 0,24 s; nella fiera 0,09 e 0,46)
  assert.ok(t.p50 >= .38, `rimbalzo → impatto p50 ${t.p50} s`);
  assert.ok(t.p10 >= .15, `rimbalzo → impatto p10 ${t.p10} s`);
  // (quattro semi: un seme da 200 punti va da 85 a 92%). Questo rilievo da solo, con le altre regole nuove del generico
  // spente (colpo super relativo, rilievo 7; assi al servizio, rilievo 8): 80–88%
  const semi = [7, 11, 23, 41];
  const w = con('generico', { superRelativo: 0, assi: 0 }, () => punti('bambino', 'bambini', semi));
  assert.ok(w >= 80 && w <= 88, `«bambino» a «Lenta»: ${w.toFixed(1)}% dei punti`);
  // con tutte le regole del generico i colpi super e gli assi del bambino aggiungono un punto o poco più: al massimo 90%
  const tutto = con('generico', null, () => punti('bambino', 'bambini', semi));
  assert.ok(tutto >= 80 && tutto <= 90, `«bambino» a «Lenta», tutte le regole: ${tutto.toFixed(1)}% dei punti`);
  console.log(`«bambino» a «Lenta»: ${w.toFixed(1)}% dei punti (rilievo 6 da solo), ${tutto.toFixed(1)}% con tutte le regole del generico`);
});
