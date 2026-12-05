// Audit per il lancio (05/12/2026) · livelli contro il computer (docs/audit-lancio/rilievi/dati-natpf.md, rilievi 5 e 6).
// Rilievo 5, pacchetto livelli: «Su misura» si ricorda nel browser (ricordaSuMisura) e sale oltre Esperto verso Leggenda
// (suMisuraFinoALeggenda): natpf_evento.js, natpf_skill.eventoLevelAt. Nella fiera «Evento» come sempre.
// Rilievo 6, gioco.profonditaLenta: a «Lenta» (livello Bambini) del generico la palla buona della CPU cade più corta, così chi
// gioca colpisce dopo aver visto il rimbalzo come nella fiera (natpf_skill.cpuDepthLenta). La fiera resta com'era (la sua
// impronta è in natpf-b86-cpu-servizio.test.mjs, con profonditaLenta=0 nella lista dei valori forzati).
// Giocatori simulati (scripts/audit/rally-balance.mjs), non persone vere.
// node --import ./test/register.mjs --test test/natpf-audit-livelli.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate } from '../scripts/audit/rally-balance.mjs';
import { rhythm } from '../scripts/audit/rhythm.mjs';
import { cpuDepthLenta, eventoRestart, eventoLevelAt, EVENTO_ENDS, SKILL_LEVELS } from '../src/natpf/natpf_skill.js';
import { EVENTO, SU_MISURA, eventoArchivio, eventoRicarica, eventoReset, eventoPoint, eventoK, eventoState, eventoConfig } from '../src/natpf/natpf_evento.js';
import { profonditaLenta, impostaEdizione, impostaGioco, GIOCO_FIERA, ricordaSuMisura, suMisuraFinoALeggenda } from '../src/natpf/natpf_edition.js';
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
test('profonditaLenta: Super Shot −0,8 m, la fiera 0 (e un pacchetto che non lo dice gioca come la fiera)', () => {
  assert.equal(GIOCO_FIERA.profonditaLenta, 0);
  assert.equal(profonditaLenta(TORINO), 0);
  assert.equal(profonditaLenta(GENERICO), -0.8);
  assert.equal(profonditaLenta({}), 0);
  assert.equal(profonditaLenta(), 0, 'le prove girano con la fiera');
});

test('cpuDepthLenta: solo a Bambini, solo sul colpo buono e lungo; nella fiera la profondità identica', () => {
  const e = d => ({ matchConfig: { difficulty: d }, isMultiplayer: false });
  // fiera: sempre lo stesso numero, a ogni livello
  for (const d of ['bambini', 'casual', 'evento', 'pro', 'leggenda']) for (const z of [4.4, 6.5, 8.1, 10.9]) assert.ok(Object.is(cpuDepthLenta(e(d), z, { plan: { kind: 'ok' } }), z));
  con('generico', null, () => {
    assert.equal(cpuDepthLenta(e('bambini'), 8.1, { plan: { kind: 'ok' } }), 8.1 - 0.8);
    assert.equal(cpuDepthLenta(e('bambini'), 6.5, { plan: { kind: 'ok' } }), 6, 'mai sotto 6 m dalla rete');
    assert.equal(cpuDepthLenta(e('bambini'), 5.2, { plan: { kind: 'weak' } }), 5.2, 'la palla già corta resta');
    for (const kind of ['wide', 'long', 'net']) assert.equal(cpuDepthLenta(e('bambini'), 9.5, { plan: { kind } }), 9.5, `errore «${kind}»`);
    assert.equal(cpuDepthLenta(e('bambini'), 9.5, { plan: { kind: 'ok' }, special: true }), 9.5, 'palla corta, volée, schiacciata');
    assert.equal(cpuDepthLenta({ ...e('bambini'), isMultiplayer: true }, 9.5), 9.5);
    for (const d of ['casual', 'evento', 'pro', 'leggenda']) assert.equal(cpuDepthLenta(e(d), 9.5, { plan: { kind: 'ok' } }), 9.5, d);
  });
});

test('«Lenta» nel generico: chi gioca colpisce dopo aver visto il rimbalzo (p50 ≥ 0,38 s come nella fiera, p10 non sotto la fiera) e «bambino» vince l\'80–88% dei punti (al massimo 90% con tutte le regole del generico)', () => {
  const r = con('generico', null, () => rhythm({ profile: 'bambino', difficulty: 'bambini', points: 120 }));
  const t = r['rimbalzo → impatto (s)'];
  // (prima di questo intervento: p10 0,09, p50 0,24 s; nella fiera 0,09 e 0,46. Con −1,6 m p50 0,63 s, più lento della
  // fiera; con −0,8 m p50 0,52 s, il più vicino ai dati della fiera: scelto −0,8)
  assert.ok(t.p50 >= .38, `rimbalzo → impatto p50 ${t.p50} s`);
  assert.ok(t.p10 >= .08, `rimbalzo → impatto p10 ${t.p10} s`);
  console.log(`«Lenta», rimbalzo → impatto: p10 ${t.p10} s, p50 ${t.p50} s`);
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

/* ---------- rilievo 5 · «Su misura» a casa ---------- */
// memoria finta al posto di localStorage
const memoriaFinta = () => { const m = new Map(); return { m, getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
const conMemoria = (gioco, fn) => { const M = memoriaFinta(); eventoArchivio(M); try { return con('generico', gioco, () => { eventoRicarica(); return fn(M); }); } finally { eventoArchivio(null); eventoReset(); } };

test('livelli: Super Shot ricorda «Su misura» e lo porta fino verso Leggenda, la fiera no', () => {
  assert.equal(GENERICO.livelli.ricordaSuMisura, true); assert.equal(GENERICO.livelli.suMisuraFinoALeggenda, true);
  assert.equal(ricordaSuMisura(TORINO), false); assert.equal(suMisuraFinoALeggenda(TORINO), false);
  assert.equal(ricordaSuMisura({}), false); assert.equal(suMisuraFinoALeggenda({}), false);
  assert.equal(ricordaSuMisura(), false, 'le prove girano con la fiera');
  assert.equal(eventoConfig().max, 1);
  con('generico', null, () => assert.equal(eventoConfig().max, SU_MISURA.max));
  con('generico', { ricordaSuMisura: 0, suMisuraFinoALeggenda: 0 }, () => { assert.equal(ricordaSuMisura(), false); assert.equal(eventoConfig().max, 1); });
});

test('evento: nel generico k si ricorda nel browser e riparte da lì (anche dopo il ritorno al menu); nella fiera riparte da capo', () => {
  // fiera: niente nel browser, si riparte dal valore di base
  const F = memoriaFinta(); eventoArchivio(F);
  try { eventoReset(); eventoPoint(true); eventoPoint(true); assert.equal(F.m.size, 0); assert.equal(eventoReset().k, EVENTO.start); }
  finally { eventoArchivio(null); eventoReset(); }
  conMemoria(null, M => {
    assert.equal(eventoK(), EVENTO.start, 'niente di ricordato: il valore di base');
    for (let i = 0; i < 8; i++) eventoPoint(true);
    const k = eventoK(), saved = JSON.parse(M.m.get(SU_MISURA.chiave));
    assert.ok(k > 1, `oltre Esperto (${k})`);
    assert.deepEqual(saved, { k: +k.toFixed(4), points: 8, won: 8 });
    // ritorno al menu, scelta del livello, «Chi gioca»: si riprende da dove era
    eventoRestart({});
    assert.equal(eventoK(), saved.k); assert.equal(eventoState().points, 8);
    // pagina riaperta
    eventoRicarica();
    assert.equal(eventoK(), saved.k);
    // dopo i primi sei punti ricordati i gradini sono quelli normali
    const k0 = eventoK(); eventoPoint(false);
    assert.ok(Math.abs((k0 - eventoK()) - EVENTO.gain*EVENTO.target) < 1e-9);
    // k non supera SU_MISURA.max
    for (let i = 0; i < 100; i++) eventoPoint(true);
    assert.equal(eventoK(), SU_MISURA.max);
    // un valore rovinato nel browser: il valore di base
    M.m.set(SU_MISURA.chiave, '{rotto'); eventoRicarica(); assert.equal(eventoK(), EVENTO.start);
  });
});

test('eventoLevelAt: tra k 1 e 2 la CPU va da Esperto verso Leggenda; fino a 1 identico', () => {
  const H = eventoLevelAt(1), T = eventoLevelAt(2), M = eventoLevelAt(1.5);
  assert.equal(H.cpuSpeed, EVENTO_ENDS.hard.cpuSpeed);
  assert.equal(eventoLevelAt(1.000001).cpuSpeed.toFixed(3), H.cpuSpeed.toFixed(3), 'continuo a k = 1');
  for (const key of ['cpuSpeed', 'cpuReach']) assert.ok(T[key] > M[key] && M[key] > H[key], key);
  for (const key of ['cpuReact', 'cpuReadSd']) assert.ok(T[key] < M[key] && M[key] < H[key], key);
  assert.ok(T.cpuErr.stretch < H.cpuErr.stretch && T.cpuErr.base < H.cpuErr.base);
  assert.ok(T.cpuSpeed < SKILL_LEVELS.leggenda.cpuSpeed && T.cpuReach < SKILL_LEVELS.leggenda.cpuReach, 'sotto la CPU di Leggenda');
  assert.equal(T.assist.assistQ, .62); assert.equal(M.assist.assistQ, .56);
  assert.equal(H.assist, undefined, 'fino a k = 1 l\'assistenza di Media dalla finestra, come sempre');
});

// «Su misura» nel generico: 40 punti da capo, pagina riaperta (eventoRicarica), poi `dopo` punti. Punti vinti dopo la
// ricarica e k prima e dopo
function suMisura(profile, semi = [2001, 2038], dopo = 100){
  let P = 0, W = 0; const ks = [];
  conMemoria(null, () => {
    for (const seed of semi){
      eventoArchivio(memoriaFinta()); eventoRicarica();
      simulate({ profile, difficulty: 'evento', points: 40, seed, maxSeconds: 1e6 });
      const k40 = eventoK(); eventoRicarica(); const k1 = eventoK();
      const o = simulate({ profile, difficulty: 'evento', points: dopo, seed: seed + 1, maxSeconds: 1e6 });
      P += o.points; W += o.won; ks.push([k40, k1, eventoK()]);
    }
  });
  return { punti: 100*W/P, ks };
}

test('«Su misura» nel generico: amatore, umano e tennista arrivano al 60–70% dei punti entro 40 punti, anche dopo aver riaperto la pagina', () => {
  const R = {};
  for (const p of ['amatore', 'umano', 'tennista']) R[p] = suMisura(p);
  console.log('«Su misura», punti vinti dopo i primi 40 e la pagina riaperta (k a 40 punti → riaperta → fine):', Object.entries(R).map(([p, r]) => `${p} ${r.punti.toFixed(1)}% (${r.ks.map(k => k.map(v => v.toFixed(2)).join('→')).join(', ')})`).join(' · '));
  for (const [p, r] of Object.entries(R)){
    assert.ok(r.punti >= 60 && r.punti <= 70, `${p}: ${r.punti.toFixed(1)}% dei punti dopo i primi 40`);
    for (const [k40, k1] of r.ks) assert.equal(k1, +k40.toFixed(4), `${p}: k ripreso dopo la pagina riaperta`);
  }
  // (prima: «tennista» fermo a k = 1 vinceva il 91% dei punti)
  assert.ok(R.tennista.ks.every(([k40]) => k40 > 1), 'tennista oltre Esperto');
});
