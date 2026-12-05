// Audit per il lancio (05/12/2026) · regole del gioco nel generico (docs/audit-lancio/rilievi/dati-natpf.md, rilievi 7, 8, 10).
// Rilievo 10, pacchetto «scambio»: negli scambi lunghi il «Perfetto» non fallisce più per la sola pressione (diventa una palla
// corta e alta) e a Leggenda, con lo scambio caldo, la pressione stringe la finestra del tempo invece di mandare in rete un
// colpo buono (natpf_stroke_outcome.longRallyRules). La fiera resta com'era: i 10 000 colpi a caso del B36 hanno la loro
// impronta, la partita fissa del B86 la sua (natpf-b86-cpu-servizio.test.mjs, valori forzati), e le impronte del banco
// scripts/audit/b42/scambi-lunghi.mjs nella fiera sono le stesse prima e dopo (misura a mano, non qui: è lento).
// Giocatori simulati (scripts/audit/rally-balance.mjs), non persone vere.
// node --import ./test/register.mjs --test test/natpf-audit-regole.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { casiB36 } from './b36-casi.mjs';
import { simulate } from '../scripts/audit/rally-balance.mjs';
import { strokeOutcome, longRallyRules, OUTCOME } from '../src/natpf/natpf_stroke_outcome.js';
import { SKILL_LEVELS } from '../src/natpf/natpf_skill.js';
import { impostaEdizione, impostaGioco, pressioneSuPerfetto, spanPressCaldo, caldoSulTempo } from '../src/natpf/natpf_edition.js';
import GENERICO from '../src/natpf/edizioni/generico.js';
import TORINO from '../src/natpf/edizioni/torino-2026.js';

const sha = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
// impronta dei 10 000 colpi a caso del B36 sulla base 09cdac6b (test/natpf-b36-interruttore.test.mjs)
const BASE_09cdac6b = 'c71d83aa71dc60200e730c9984089ffd1817a959e59547d06b7872fbe86a94df';
// con un'edizione (e valori di gioco forzati) e poi di nuovo quella delle prove
const con = (edizione, gioco, fn) => { impostaEdizione(edizione); impostaGioco(gioco); try { return fn(); } finally { impostaEdizione(null); impostaGioco(null); } };

/* ---------- rilievo 10 · scambi lunghi ---------- */
test('scambio: Super Shot { Perfetto al sicuro, spanPress 2, caldo sul tempo }, la fiera come sempre', () => {
  assert.deepEqual({ ...GENERICO.scambio }, { pressioneSuPerfetto: false, spanPressCaldo: 2, caldoSulTempo: 1 });
  assert.equal(pressioneSuPerfetto(TORINO), true); assert.equal(spanPressCaldo(TORINO), null); assert.equal(caldoSulTempo(TORINO), 0);
  assert.equal(pressioneSuPerfetto({}), true); assert.equal(spanPressCaldo({}), null); assert.equal(caldoSulTempo({}), 0);
  // fiera (le prove): sempre { false, null, 0 }, prima e dopo il 20° colpo, scambio caldo acceso o spento
  for (const n of [1, 19, 20, 35]) for (const hot of [false, true]) assert.deepEqual(longRallyRules(n, hot), { perfectSafe: false, spanPress: null, hotSpan: 0 });
  con('generico', null, () => {
    assert.deepEqual(longRallyRules(19, true), { perfectSafe: true, spanPress: null, hotSpan: 0 }, 'prima del 20° colpo solo il Perfetto al sicuro');
    assert.deepEqual(longRallyRules(20, true), { perfectSafe: true, spanPress: 2, hotSpan: 1 });
    assert.deepEqual(longRallyRules(30, false), { perfectSafe: true, spanPress: null, hotSpan: 0 }, 'scambio caldo spento');
  });
  // forzati come nella fiera (la lista dell'impronta del B86): neutri
  con('generico', { pressioneSuPerfetto: 1, spanPressCaldo: -1, caldoSulTempo: 0 }, () => assert.deepEqual(longRallyRules(30, true), { perfectSafe: false, spanPress: null, hotSpan: 0 }));
});

test('strokeOutcome: senza le regole nuove (false, null, 0) i 10 000 colpi a caso hanno l\'impronta di sempre', () => {
  const casi = casiB36();
  assert.equal(sha(casi.map(c => strokeOutcome({ ...c, perfectSafe: false, spanPress: null, hotSpan: 0 }))), BASE_09cdac6b);
  // spanPress e hotSpan valgono solo dove il livello stringe la finestra (Leggenda): altrove lo stesso esito
  const nonLeggenda = casi.filter(c => !c.level?.cpuLegend && !c.level?.assist?.spanPress);
  assert.ok(nonLeggenda.length > 1000);
  assert.equal(sha(nonLeggenda.map(c => strokeOutcome({ ...c, spanPress: 2, hotSpan: 1 }))), sha(nonLeggenda.map(c => strokeOutcome(c))));
});

test('strokeOutcome: il «Perfetto» che fallirebbe per la sola pressione diventa una palla corta e alta (perfectSafe)', () => {
  const base = { intent: { shot: 'topspin', power: .6, depth: .6, rise: .3, face: 0 }, timing: 0, quality: 1, pressure: .25, contactY: 1.1, hitZ: 11.5, level: SKILL_LEVELS.pro };
  const fiera = strokeOutcome(base), sicuro = strokeOutcome({ ...base, perfectSafe: true });
  assert.equal(fiera.grade, 'PERFECT'); assert.ok(fiera.pressured && fiera.failed && !fiera.weak, 'fiera: fallito per «scambio lungo»');
  assert.ok(fiera.depth > 12, `fiera: lunga oltre la riga (${fiera.depth})`);
  assert.ok(sicuro.pressured && sicuro.weak && !sicuro.netFault, 'generico: palla debole, non in rete');
  assert.ok(sicuro.depth <= OUTCOME.weakDepth && sicuro.clear > fiera.clear, `corta (${sicuro.depth}) e più alta (${sicuro.clear} > ${fiera.clear})`);
  // con il tempo sbagliato (non «Perfetto») la pressione resta un errore, anche nel generico
  const tardi = strokeOutcome({ ...base, timing: -.12, perfectSafe: true });
  assert.notEqual(tardi.grade, 'PERFECT'); assert.ok(tardi.failed && !tardi.weak);
});

// partite simulate nel generico: punti chiusi da un colpo fallito «scambio lungo» di chi gioca (come
// scripts/audit/palla-corta.mjs: colpo fallito o in rete, non preso dalla CPU), falliti con il voto «Perfetto», scambi oltre 40
function scambiLunghi(difficulty, profile, semi = [2001, 2038, 2075], points = 300){
  const R = { punti: 0, scambioLungo: 0, perfettoFallito: 0, oltre40: 0, max: 0 };
  for (const seed of semi){
    let last = null;
    const o = simulate({ profile, difficulty, points, seed, setup: e => {
      const racket = e._natpfRacketShot.bind(e);
      e._natpfRacketShot = (ev, p, opts) => {
        const r = racket(ev, p, opts);
        if (p === e.player && r?.out) last = { failed: !!r.out.failed, weak: !!r.out.weak, net: !!r.out.netFault, pressured: !!r.out.pressured, grade: r.out.grade, reached: false };
        return r;
      };
      const ret = e._executeOpponentReturn.bind(e);
      e._executeOpponentReturn = (a = e.opponent) => { if (last) last.reached = true; return ret(a); };
      const award = e._awardPoint.bind(e);
      e._awardPoint = (who, why = '') => {
        if (e.phase !== 'POINT_OVER'){
          const L = e.ball.lastHitter === 'player' ? last : null;
          if (who !== 'player' && L && (L.failed || L.net) && !L.reached && L.pressured){ R.scambioLungo++; if (L.grade === 'PERFECT' && !L.weak) R.perfettoFallito++; }
        }
        last = null;
        return award(who, why);
      };
    } });
    R.punti += o.points; R.oltre40 += o.rallies.filter(n => n > 40).length; R.max = Math.max(R.max, o.maxHits);
  }
  return { ...R, scambioLungoPct: 100*R.scambioLungo/R.punti };
}

test('Leggenda nel generico: «scambio lungo» chiude al massimo 1 punto su 10, mai un «Perfetto» fallito, nessuno scambio oltre 40 colpi', () => {
  // (prima di questo intervento, stessi semi di palla-corta.mjs --obiettivi: 28,7% contro «tennista»)
  const r = con('generico', null, () => scambiLunghi('leggenda', 'tennista'));
  assert.ok(r.scambioLungoPct <= 10, `punti chiusi da «scambio lungo» ${r.scambioLungoPct.toFixed(1)}%`);
  assert.equal(r.perfettoFallito, 0, 'nessun «Perfetto» fallito per la pressione');
  assert.equal(r.oltre40, 0, `scambi oltre 40 colpi (il più lungo ${r.max})`);
});
