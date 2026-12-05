// Audit per il lancio · dati della fiera, rilievo 1 (docs/audit-lancio/rilievi/dati-natpf.md §3): le correzioni del tempo
// imparate allo stand valgono anche a casa, lette SOLO dal blocco «tempo» del pacchetto (il generico lo accende, la fiera lo
// ha null: in fiera le correzioni restano quelle della modalità fiera, B56 e B71, e fuori dalla modalità fiera il gioco di
// prima).
//   passo 1: «Perfetto» più largo dalla parte dell'anticipo (tempo.perfettoAnticipo 0,55, come FAIR_PERFECT);
//   passo 2: anticipo di ogni giocatore (tempo.anticipo 'adattivo', natpf_impact.ANTICIPO), ricordato con il telefono.
// Le prove girano in fiera (test/register.mjs); quelle del generico lo forzano e lo rimettono alla fine.
import test from 'node:test';
import assert from 'node:assert/strict';
import GENERICO from '../src/natpf/edizioni/generico.js';
import TORINO from '../src/natpf/edizioni/torino-2026.js';
import { impostaEdizione, impostaGioco, perfettoAnticipo, tempoEdizione, anticipoAdattivo } from '../src/natpf/natpf_edition.js';
import { fairPerfect, FAIR_PERFECT, swingGrade, SWING_AIM, SKILL_LEVELS } from '../src/natpf/natpf_skill.js';
import * as NI from '../src/natpf/natpf_impact.js';
import { simulate } from '../scripts/audit/rally-balance.mjs';
import { NatpfPhoneRacket } from '../src/natpf/natpf_phone_racket.js';
import { telefonoNoto } from '../src/natpf/natpf_telefoni_noti.js';
const { ANTICIPO, createAnticipo, anticipoModel, withAnticipo } = NI;

const conEdizione = (t, id) => { impostaEdizione(id); t.after(() => { impostaEdizione(null); impostaGioco(null); }); };

test('audit tempo · pacchetti: il generico ha «Perfetto» 0,55 in anticipo e l\'anticipo adattivo, la fiera non li dichiara (null)', t => {
  assert.equal(GENERICO.tempo.perfettoAnticipo, FAIR_PERFECT.early);
  assert.equal(TORINO.tempo.perfettoAnticipo, null);
  assert.equal(GENERICO.tempo.anticipo, 'adattivo'); assert.equal(TORINO.tempo.anticipo, null);
  conEdizione(t, 'torino-2026');
  assert.equal(perfettoAnticipo(), null); assert.equal(anticipoAdattivo(), false);
  assert.equal(tempoEdizione().perfettoAnticipo, null);
  impostaEdizione('generico');
  assert.equal(perfettoAnticipo(), .55); assert.equal(anticipoAdattivo(), true);
  // un pacchetto che non dice niente: come la fiera
  assert.equal(perfettoAnticipo({ id: 'x' }), null);
  // spento nei banchi (impronta della fiera, b86)
  impostaGioco({ perfettoAnticipo: 0, anticipoAdattivo: 0 }); assert.equal(perfettoAnticipo(), null); assert.equal(anticipoAdattivo(), false);
});

test('audit tempo · fairPerfect: nel generico «Perfetto» 0,55 in anticipo anche senza modalità fiera; in fiera fuori dalla modalità fiera lo stesso livello', t => {
  const L = SKILL_LEVELS.casual;
  conEdizione(t, 'torino-2026');
  assert.equal(fairPerfect(L, false), L, 'fiera, modalità fiera spenta: lo stesso oggetto di prima');
  assert.equal(fairPerfect(L, true).perfectEarly, FAIR_PERFECT.early, 'fiera, modalità fiera accesa: come il B71');
  impostaEdizione('generico');
  const G = fairPerfect(L, false);
  assert.notEqual(G, L); assert.equal(G.perfectEarly, .55); assert.equal(G.timingSpan, L.timingSpan);
  assert.equal(fairPerfect(null, false), null);
  impostaGioco({ perfettoAnticipo: 0 });
  assert.equal(fairPerfect(L, false), L, 'spento nei banchi: lo stesso oggetto');
});

test('audit tempo · voto: un colpo 0,5 unità in anticipo è «Perfetto» a casa e «In anticipo» in fiera; il ritardo non cambia', t => {
  const L = SKILL_LEVELS.casual, span = L.timingSpan;
  conEdizione(t, 'torino-2026');
  const fiera = s => swingGrade(s*span, fairPerfect(L, false)).grade;
  assert.equal(fiera(.5), 'EARLY'); assert.equal(fiera(.3), 'PERFECT'); assert.equal(fiera(-.4), 'LATE');
  impostaEdizione('generico');
  const casa = s => swingGrade(s*span, fairPerfect(L, false)).grade;
  assert.equal(casa(.5), 'PERFECT'); assert.equal(casa(.56), 'EARLY'); assert.equal(casa(.3), 'PERFECT');
  // il lato del ritardo resta SWING_AIM.centre (0,35)
  assert.equal(casa(-SWING_AIM.centre + 1e-9), 'PERFECT'); assert.equal(casa(-.4), 'LATE'); assert.equal(casa(-1.3), 'VERY LATE');
});

/* ---------- passo 2: anticipo di ogni giocatore (tempo.anticipo 'adattivo') ---------- */
test('audit tempo · createAnticipo: mediana degli ultimi colpi oltre «centro», al più 10 ms a colpo, tra 0 e 150 ms', () => {
  assert.deepEqual({ ...ANTICIPO }, { keep: 12, min: 3, centro: .09, gain: .3, step: .01, max: .15, range: .4 });
  const m = createAnticipo();
  m.add(.24); m.add(.24); assert.equal(m.value, 0, 'meno di min colpi: niente');
  let prev = 0;
  for (let i = 0; i < 40; i++){ m.add(.24); assert.ok(m.value - prev <= ANTICIPO.step + 1e-12 && m.value >= prev, `colpo ${i}: ${prev} → ${m.value}`); prev = m.value; }
  assert.ok(m.value <= .15 && m.value > .1499, `al più 150 ms (${m.value})`);
  // chi colpisce 120 ms prima: dopo 10 colpi la correzione è già vicina a 30 ms (120 − centro 90)
  const b = createAnticipo(); for (let i = 0; i < 10; i++) b.add(.12); assert.ok(b.value > .02 && b.value <= .03 + 1e-9, String(b.value));
  // chi colpisce entro «centro» (anche se in anticipo) non ha correzione; chi colpisce in ritardo nemmeno
  const z = createAnticipo(); for (let i = 0; i < 20; i++){ z.add(.06); z.add(-.08); } assert.equal(z.value, 0);
  // un colpo lontano dal punto d'impatto più di range non insegna; il valore ricordato torna con reset
  const r = createAnticipo(.07); assert.equal(r.value, .07); r.add(.9); assert.equal(r.count, 0); r.reset(.5); assert.equal(r.value, .15); r.reset(); assert.equal(r.value, 0);
  // torna indietro anche lui di al più step a colpo
  const g = createAnticipo(.12); for (let i = 0; i < 3; i++) g.add(0); assert.ok(g.value >= .12 - 3*ANTICIPO.step - 1e-12 && g.value < .12, String(g.value));
});

test('audit tempo · withAnticipo: solo nel generico, solo per i colpi del telefono, mai sopra la correzione della fiera', t => {
  const E = {}, P = { pos: { z: 11 } }, ev = { side: 'forehand', natpf: { aim: 'swing', latency: .05 } };
  conEdizione(t, 'torino-2026');
  anticipoModel(E, 'p1').reset(.1);
  assert.equal(withAnticipo(E, ev, P), ev, 'fiera: lo stesso evento');
  impostaEdizione('generico');
  const a = withAnticipo(E, ev, P);
  assert.equal(a.natpf.latency, -.05); assert.equal(a.natpf.ant, .1); assert.equal(a.natpf.antAd, .1);
  assert.equal(NI.eventAnticipation(a), .1, 'il motore allarga il limite in ritardo come per la fiera (B71)');
  assert.equal(ev.natpf.latency, .05, 'l\'evento di partenza non cambia');
  const fiera = { natpf: { aim: 'swing', latency: -.04, ant: .1 } };
  assert.equal(withAnticipo(E, fiera, P), fiera, 'con la correzione della fiera già dentro: niente in più');
  const mouse = { side: 'forehand' }; assert.equal(withAnticipo(E, mouse, P), mouse);
  anticipoModel(E, 'p1').reset(0);
  assert.deepEqual(withAnticipo(E, ev, P).natpf, { ...ev.natpf, antAd: 0 }, 'senza anticipo: solo il segno per misurare il colpo grezzo');
  // il limite della latenza (−0,15 s) vale anche qui: la correzione usata è quella che ci sta
  anticipoModel(E, 'p1').reset(.15);
  const c = withAnticipo(E, { natpf: { aim: 'swing', latency: -.05 } }, P);
  assert.equal(c.natpf.latency, -.15); assert.equal(c.natpf.antAd, .1);
  impostaGioco({ anticipoAdattivo: 0 }); assert.equal(withAnticipo(E, ev, P), ev, 'spento nei banchi');
});

test('audit tempo · l\'anticipo va con il telefono (Super Shot): torna con lo stesso telefono, un altro riparte da 0; la fiera no', t => {
  const prev = globalThis.localStorage, m = new Map();
  globalThis.localStorage = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), clear: () => m.clear() };
  t.after(() => { globalThis.localStorage = prev; });
  conEdizione(t, 'generico');
  const E = { natpfUi: { fiera: { on: false } }, playerRole: 'p1' }, R = new NatpfPhoneRacket(E), A = '0123456789abcdef', B = 'fedcba9876543210';
  const mod = anticipoModel(E, 'p1');
  R.device = { id: A }; R._anticipoDalTelefono(R.device); assert.equal(mod.value, 0, 'telefono nuovo: da 0');
  mod.reset(.042);
  assert.equal(R.segnaProva(), true); assert.equal(telefonoNoto(A).anticipo, 42, 'fine della prova: ricordato con il telefono');
  // giocando si aggiorna quando cambia di almeno 5 ms
  mod.reset(.06); R._salvaAnticipo(); assert.equal(telefonoNoto(A).anticipo, 60);
  mod.reset(.063); R._salvaAnticipo(); assert.equal(telefonoNoto(A).anticipo, 60, 'meno di 5 ms: non si scrive');
  // un altro telefono (un'altra persona): da 0, e non si ricorda finché non ha fatto la prova
  R.device = { id: B }; R._anticipoDalTelefono(R.device); assert.equal(mod.value, 0);
  mod.reset(.1); R._salvaAnticipo(); assert.equal(telefonoNoto(B), null);
  // di nuovo il primo: torna il suo; lo stesso telefono che si ricollega tiene quello imparato nel frattempo
  R.device = { id: A }; R._anticipoDalTelefono(R.device); assert.equal(mod.value, .06);
  mod.reset(.07); R._anticipoDalTelefono(R.device); assert.equal(mod.value, .07);
  // fiera: niente anticipo con il telefono
  impostaEdizione('torino-2026');
  const F = { natpfUi: { fiera: { on: false } }, playerRole: 'p1' }, Q = new NatpfPhoneRacket(F);
  Q.device = { id: A }; Q._anticipoDalTelefono(Q.device); assert.deepEqual(Q._anticipoMs(), {}); assert.equal(Q.segnaProva(), false);
  assert.equal(anticipoModel(F, 'p1').value, 0);
});

// Esperimento del rilievo 1 come prova (rally-balance: profilo simulato, non persone): chi gioca colpisce 120 ms prima
// del solito su ogni colpo dello scambio. Si conta dall'11° colpo (dopo 10 colpi di adattamento), 3 semi × 200 punti
function banco({ bias = 0, adattivo = true, semi = [7, 11, 23] } = {}){
  impostaEdizione('generico'); impostaGioco(adattivo ? null : { anticipoAdattivo: 0 });
  const T = { colpi: 0, perfetti: 0, punti: 0, fuori: 0, vinti: 0 };
  for (const seed of semi){
    let n = 0;
    simulate({ profile: 'amatore', difficulty: 'casual', points: 200, seed, setup: e => {
      const orig = e._handleUserSwingInput.bind(e);
      e._handleUserSwingInput = sw => orig(sw?.natpf?.aim === 'swing' && e.phase === 'RALLY' ? { ...sw, natpf: { ...sw.natpf, latency: (sw.natpf.latency || 0) + bias } } : sw);
      const hud = e.hud; e.hud = new Proxy({}, { get: (o, k) => (k === 'showTimingPopup' ? p => { if (++n > 10){ T.colpi++; if (/^PERFECT/.test(p?.grade || '')) T.perfetti++; } return hud.showTimingPopup(p); } : hud[k]) });
      const award = e._awardPoint.bind(e);
      e._awardPoint = (who, why = '') => { if (n > 10){ T.punti++; if (who === 'player') T.vinti++; else if (/Out/i.test(why) && e.ball.lastHitter === 'player') T.fuori++; } return award(who, why); };
    } });
  }
  return { perfetti: 100*T.perfetti/T.colpi, fuori: 100*T.fuori/T.punti, vinti: 100*T.vinti/T.punti };
}
test('audit tempo · banco: 120 ms in anticipo a Media (amatore) → Perfetto ≥ 35% e fuori ≤ 12% dopo 10 colpi; senza anticipo in più entro ±2 punti', t => {
  t.after(() => { impostaEdizione(null); impostaGioco(null); });
  const prima = banco({ bias: .12, adattivo: false }), dopo = banco({ bias: .12 });
  assert.ok(dopo.perfetti >= 35 && dopo.fuori <= 12, `con l'anticipo adattivo ${JSON.stringify(dopo)} (senza: ${JSON.stringify(prima)})`);
  assert.ok(dopo.perfetti > prima.perfetti + 5 && dopo.fuori < prima.fuori - 3, `${JSON.stringify(prima)} → ${JSON.stringify(dopo)}`);
  // (nove semi: con tre la differenza oscilla fino a 2 punti per il solo caso, con nove 0,1–0,7)
  const NOVE = [7, 11, 23, 41, 59, 73, 97, 101, 131];
  const oggi = banco({ adattivo: false, semi: NOVE }), zero = banco({ semi: NOVE });
  for (const k of ['perfetti', 'fuori', 'vinti']) assert.ok(Math.abs(zero[k] - oggi[k]) <= 2, `${k}: ${oggi[k].toFixed(1)} → ${zero[k].toFixed(1)}`);
});
