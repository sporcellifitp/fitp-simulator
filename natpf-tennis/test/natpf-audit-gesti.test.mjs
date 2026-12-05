// Audit per il lancio · dati della fiera, rilievo 2 (docs/audit-lancio/rilievi/dati-natpf.md §3): dritto e rovescio al
// sicuro anche a casa, letti SOLO dal blocco «gesti» del pacchetto (il generico lo accende, la fiera lo ha null: in fiera
// valgono le regole della modalità fiera del B71, e fuori dalla modalità fiera il gioco di prima).
//   1. latoDallaPalla: con il verso del gesto incerto il lato lo dà la palla, come in fiera;
//   2. votiSegno: negli scambi di prova il segno si gira con 3 voti al contrario e nessuno a favore (prima 2 in tutto), sul
//      telefono con 6 voti (cfg sn); provaIncerta: con i voti misti fino a 2 palle in più (al più 8);
//   3. il telefono si ricorda solo con i voti concordi, e con la mano (con l'altra mano la prova si rifà);
//   4. rete di sicurezza in partita: con il 70% dei primi 10 colpi chiari dalla parte opposta alla palla il segno si gira
//      una volta e il computer lo dice («Ho invertito dritto e rovescio»).
// Le prove girano in fiera (test/register.mjs); quelle del generico lo mettono e lo tolgono alla fine. Telefoni simulati:
// nessuna prova con un telefono vero.
import test from 'node:test';
import assert from 'node:assert/strict';
import GENERICO from '../src/natpf/edizioni/generico.js';
import TORINO from '../src/natpf/edizioni/torino-2026.js';
import { impostaEdizione, latoDallaPalla, votiSegno, provaIncerta, controlloLato } from '../src/natpf/natpf_edition.js';
import { createTrialLearner, trialOltre, TRIAL, TRIAL_EXTRA, TRIAL_SIGN } from '../src/natpf/natpf_trial_learn.js';
import * as T from '../src/natpf/natpf_telefoni_noti.js';
import { NatpfPhoneRacket, LATO_INVERTITO, expectedStrokeDir, strokeSide } from '../src/natpf/natpf_phone_racket.js';
import { playWorld, playTrial, stroke } from './trial-world.mjs';

const conEdizione = (t, id) => { impostaEdizione(id); t.after(() => impostaEdizione(null)); };
const S = (dir, peak = 700) => ({ dir, peak, rawPeak: peak*1.1, heading: 0, head: .2*dir, shape: { rise: .1 } });
const info = { counts: true, normal: true, shot: 'topspin', rise: true };
// voti scritti a mano: [lato della palla, verso letto]
const vota = (L, pairs) => { pairs.forEach(([want, dir], i) => { L.vote({ ball: i + 1, want, s: S(dir) }); L.mark(i + 1, info); }); return L; };
const ID = '0123456789abcdef';

test('audit gesti · pacchetti: il generico accende le protezioni, la fiera non le dichiara (null)', t => {
  assert.deepEqual({ ...GENERICO.gesti, votiSegno: { ...GENERICO.gesti.votiSegno }, provaIncerta: { ...GENERICO.gesti.provaIncerta }, controlloLato: { ...GENERICO.gesti.controlloLato } },
    { latoDallaPalla: true, votiSegno: { prova: 3, rilevatore: 6 }, provaIncerta: { palle: 8, secondi: 18 }, controlloLato: { colpi: 10, quota: .7 } });
  assert.deepEqual({ ...TORINO.gesti }, { latoDallaPalla: null, votiSegno: null, provaIncerta: null, controlloLato: null });
  conEdizione(t, 'torino-2026');
  assert.deepEqual([latoDallaPalla(), votiSegno(), provaIncerta(), controlloLato()], [false, null, null, null]);
  impostaEdizione('generico');
  assert.deepEqual([latoDallaPalla(), votiSegno(), provaIncerta(), controlloLato()], [true, { prova: 3, rilevatore: 6 }, { palle: 8, secondi: 18 }, { colpi: 10, quota: .7 }]);
  // valori fuori misura: come non dichiarati
  assert.equal(controlloLato({ gesti: { controlloLato: { colpi: 10, quota: .5 } } }), null, 'metà dei colpi non basta per girare');
  assert.equal(controlloLato({ gesti: { controlloLato: { colpi: 0, quota: .7 } } }), null);
  assert.equal(votiSegno({ gesti: { votiSegno: { prova: 0, rilevatore: null } } }), null);
  assert.equal(provaIncerta({ gesti: { provaIncerta: { palle: 8 } } }), null);
  assert.equal(latoDallaPalla({ gesti: { latoDallaPalla: 1 } }), false, 'solo true');
  assert.equal(latoDallaPalla({}), false);
});

test('audit gesti · voti del segno a casa: 3 al contrario e nessuno a favore; 2 al contrario e 2 a favore non girano e non sono concordi', () => {
  const casa = pairs => vota(createTrialLearner({ signHome: 3 }), pairs);
  const due = [[1, -1], [-1, 1]];
  assert.equal(vota(createTrialLearner(), due).sign, -1, 'regola di prima: 2 bastano (in fiera il segno girava in 147 scambi su 493)');
  assert.equal(casa(due).sign, 1, 'a casa no');
  const misti = casa([...due, [1, 1], [-1, -1]]);
  assert.equal(misti.sign, 1); assert.equal(misti.concordi, false, '2 contro 2: il segno non è deciso');
  const tre = casa([...due, [1, -1]]);
  assert.equal(tre.sign, -1); assert.equal(tre.flips, 1); assert.equal(tre.concordi, true);
  const torna = casa([...due, [1, -1], [-1, -1]]);
  assert.equal(torna.sign, 1, '3 al contrario e 1 a favore: resta (torna) +1'); assert.equal(torna.concordi, false);
  assert.equal(casa([[1, -1], [1, -1], [1, -1]]).sign, 1, 'al contrario da un lato solo: no (gioca da un lato)');
  // concordi con il segno tenuto: almeno 3 voti a favore e al più un quarto contro
  assert.equal(casa([[1, 1], [-1, -1], [1, 1], [-1, -1]]).concordi, true);
  assert.equal(casa([[1, 1], [-1, -1], [1, 1], [-1, 1]]).concordi, true, '3 su 4');
  assert.equal(casa([[1, 1], [-1, -1]]).concordi, false, 'solo 2 voti');
  // senza signHome (la fiera e il gioco di prima) concordi è sempre vero; con signNeed (modalità fiera) vale quello
  assert.equal(vota(createTrialLearner(), [...due, [1, 1], [-1, -1]]).concordi, true);
  assert.equal(vota(createTrialLearner({ signNeed: TRIAL_SIGN.fiera, signHome: 3 }), [...due, [1, -1]]).sign, 1, 'modalità fiera: 6 voti');
  const L = createTrialLearner({ signHome: 3 }); L.reset(); assert.equal(L.signHome, 3); L.signHome = 0; assert.equal(L.signHome, 0);
});

test('audit gesti · con i voti misti gli scambi di prova vanno avanti di 2 palle al più (fino a 8 palle e 18 s)', () => {
  const X = { palle: 8, secondi: 18 };
  assert.equal(TRIAL_EXTRA, 2); assert.equal(TRIAL.maxBalls, 6, 'la regola di sempre resta 6');
  assert.equal(trialOltre({ done: null, P: { balls: 3 }, incerto: true, extra: X }), null);
  assert.equal(trialOltre({ done: 'imparato', P: { balls: 4 }, incerto: true, extra: null }), 'imparato', 'senza il blocco del pacchetto: come sempre');
  assert.equal(trialOltre({ done: 'imparato', P: { balls: 4 }, incerto: false, extra: X }), 'imparato', 'voti concordi: come sempre');
  const P = { balls: 4 };
  assert.equal(trialOltre({ done: 'imparato', P, t: 9, incerto: true, extra: X }), null); assert.equal(P.oltre, 4);
  P.balls = 5; assert.equal(trialOltre({ done: 'imparato', P, t: 10, incerto: true, extra: X }), null);
  P.balls = 6; assert.equal(trialOltre({ done: 'imparato', P, t: 11, incerto: true, extra: X }), 'imparato', '2 palle in più');
  const Q = { balls: 6 };
  assert.equal(trialOltre({ done: 'palle', P: Q, t: 12, incerto: true, extra: X }), null, 'alle 6 palle si va avanti');
  Q.balls = 8; assert.equal(trialOltre({ done: 'palle', P: Q, t: 15, incerto: true, extra: X }), 'palle', 'al più 8');
  const R = { balls: 7 };
  assert.equal(trialOltre({ done: 'palle', P: R, t: 18, incerto: true, extra: X }), 'palle', 'al più 18 s');
});

test('audit gesti · telefoni noti: con la mano e l\'anticipo; versione 2 (i telefoni segnati prima rifanno la prova una volta)', () => {
  const mem = (() => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; })();
  assert.equal(T.PROVA_VERSIONE, 2);
  mem.setItem(T.TELEFONI_KEY, JSON.stringify({ [ID]: { v: 1, segno: -1, at: 5 } }));
  assert.equal(T.telefonoNoto(ID, { storage: mem }), null, 'segnato con due voti e senza mano: si rifà');
  assert.equal(T.aggiornaTelefono(ID, { segno: 1 }, { storage: mem }), false, 'un telefono non noto non si segna aggiornandolo');
  T.segnaTelefono(ID, { segno: -1, mano: 'left', anticipo: 212.4, storage: mem, now: 9 });
  assert.deepEqual(T.telefonoNoto(ID, { storage: mem }), { segno: -1, at: 9, mano: 'left', anticipo: 150 });
  assert.equal(T.aggiornaTelefono(ID, { segno: 1, anticipo: 42.6 }, { storage: mem }), true);
  assert.deepEqual(T.telefonoNoto(ID, { storage: mem }), { segno: 1, at: 9, mano: 'left', anticipo: 43 });
  T.segnaTelefono(ID, { segno: 1, mano: 'boh', storage: mem, now: 10 });
  assert.deepEqual(T.telefonoNoto(ID, { storage: mem }), { segno: 1, at: 10 }, 'mano non valida e senza anticipo: i campi di prima');
});

// telefono del gioco senza mondo: motore finto, memoria del browser finta
function racchetta(t, { fiera = false } = {}){
  const prev = globalThis.localStorage, m = new Map();
  globalThis.localStorage = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), clear: () => m.clear() };
  t.after(() => { globalThis.localStorage = prev; });
  const R = new NatpfPhoneRacket({ natpfUi: { fiera: { on: fiera } }, playerRole: 'p1' });
  R.hand = 'right';
  return R;
}

test('audit gesti · Super Shot: il telefono si ricorda solo con i voti concordi, con la mano; con l\'altra mano la prova si rifà', t => {
  conEdizione(t, 'generico');
  const R = racchetta(t);
  R.device = { id: ID };
  // scambi di prova a casa: signHome 3, segno del rilevatore 6
  R.beginTrial();
  assert.deepEqual([R.learner.signHome, R.learner.signNeed, R.signNeed], [3, 0, 6]);
  vota(R.learner, [[1, -1], [-1, 1], [1, 1], [-1, -1]]);
  assert.equal(R.trialIncerto, true, 'voti misti: qualche palla in più');
  R.trial = null; R.provaConcorde = R.learner.concordi;   // (fine degli scambi di prova, come endTrial)
  assert.equal(R.segnaProva(), false, 'voti misti: il telefono non si ricorda');
  assert.equal(T.telefonoNoto(ID), null); assert.equal(R.provaFatta, false);
  R.beginTrial(); vota(R.learner, [[1, -1], [-1, 1], [1, -1]]);
  assert.equal(R.learner.sign, -1); assert.equal(R.trialIncerto, false);
  R.trial = null; R.provaConcorde = R.learner.concordi;
  assert.equal(R.segnaProva(), true);
  assert.deepEqual({ ...T.telefonoNoto(ID), at: 0 }, { segno: -1, at: 0, mano: 'right', anticipo: 0 });
  assert.equal(R.provaFatta, true);
  // stesso telefono, sessione dopo: il verso torna con la stessa mano
  R.learner.reset(); R._segnoDalTelefono(); assert.equal(R.learner.sign, -1);
  // con l'altra mano: il verso ricordato non vale, si torna a +1 e la prova si rifà
  R.hand = 'left'; R._segnoDalTelefono();
  assert.equal(R.learner.sign, 1); assert.equal(R.provaFatta, false);
  R.hand = 'right'; R._segnoDalTelefono(); assert.equal(R.learner.sign, -1, 'di nuovo la mano di prima');
  // un telefono segnato prima dell'audit (senza mano) vale con tutte e due le mani
  T.segnaTelefono(ID, { segno: -1 }); R.hand = 'left'; assert.equal(R.provaFatta, true);
});

test('audit gesti · fiera: niente di nuovo (segni della modalità fiera o di prima, nessun telefono ricordato)', t => {
  conEdizione(t, 'torino-2026');
  for (const fiera of [false, true]){
    const R = racchetta(t, { fiera });
    R.device = { id: ID };
    R.beginTrial();
    assert.deepEqual([R.learner.signHome, R.learner.signNeed, R.signNeed], fiera ? [0, TRIAL_SIGN.fiera, TRIAL_SIGN.detector] : [0, 0, 0]);
    vota(R.learner, [[1, -1], [-1, 1]]);
    assert.equal(R.learner.sign, fiera ? 1 : -1, 'le regole di sempre');
    assert.equal(R.trialIncerto, false);
    assert.equal(R.segnaProva(), false); assert.equal(R.provaFatta, false);
  }
});

// Partita contro il computer con il telefono simulato tenuto al contrario dopo scambi di prova giusti (o un telefono che si
// gira dopo la prova): la palla arriva da un lato (oltre BODY_ZONE, in arrivo, non alta) e il gesto, con il verso sicuro, va
// dall'altra parte. Restituisce i lati mostrati, le scritte del computer e il segno alla fine
async function partitaAlContrario({ edizione, colpi = 10, giusti = 0, conf = .9 }){
  impostaEdizione(edizione);
  const w = await playWorld(), { E, ui, P } = w;
  const toasts = [], toast = ui.toast.bind(ui);
  ui.toast = (txt, ms) => { toasts.push(txt); return toast(txt, ms); };
  playTrial(w, (id, n, want) => stroke({ dir: want }));
  w.advance(200);
  assert.ok(!ui.trial.active && !w.lobby.visible, 'partita partita');
  assert.equal(P.learner.sign, 1, 'scambi di prova giusti');
  const seen = []; P.onSwing((ev) => { if (ev.side) seen.push(ev.side); });
  // (i cambi del segno vanno alla diagnostica, _diag 'verso'; il registro dello stand c'è solo in fiera)
  const diag = [], d0 = P._diag.bind(P); P._diag = (k, o) => { diag.push([k, o]); return d0(k, o); };
  const sides = [];
  for (let i = 0; i < colpi; i++){
    // palla in arrivo da destra e da sinistra, a turno (oltre BODY_ZONE)
    const lato = i % 2 ? -1 : 1, b = E.ball;
    E.phase = 'RALLY'; b.inPlay = true; b.lastHitter = 'opponent'; b.targetLanding = null;
    b.pos.set(E.player.pos.x + 2*lato, 1, E.player.pos.z - 3); b.vel.set(0, 0, 15);
    const ex = expectedStrokeDir(E, P.hand, P.role);
    assert.ok(ex === 1 || ex === -1, `colpo ${i}: la palla dice il lato`);
    sides.push(strokeSide(ex, P.hand));
    const dir = i < giusti ? ex : -ex;
    P._onSwing({ ...stroke({ dir, peak: 700 }), dirConf: conf, rawDir: dir });
  }
  const verso = diag.filter(([k, o]) => k === 'verso' && o?.causa === 'controllo').map(([, o]) => o);
  return { seen, sides, toasts, sign: P.learner.sign, verso, P };
}

test('audit gesti · rete di sicurezza in partita (Super Shot): 7 dei primi 10 colpi chiari dalla parte opposta alla palla → segno girato una volta, «Ho invertito dritto e rovescio»', async t => {
  t.after(() => impostaEdizione(null));
  assert.equal(LATO_INVERTITO, 'Ho invertito dritto e rovescio');
  const r = await partitaAlContrario({ edizione: 'generico', colpi: 12 });
  assert.equal(r.seen.length, 12);
  // i primi 6 colpi si leggono al contrario della palla; al settimo (70% di 10) il segno si gira e da lì i colpi tornano dalla
  // parte della palla
  r.seen.forEach((side, i) => assert.equal(side === r.sides[i], i >= 6, `colpo ${i}: ${side} con la palla di ${r.sides[i]}`));
  assert.equal(r.sign, -1);
  assert.deepEqual(r.toasts.filter(x => x === LATO_INVERTITO), [LATO_INVERTITO], 'detto una volta');
  assert.equal(r.verso.length, 1); assert.deepEqual([r.verso[0].stato, r.verso[0].voti], [-1, [0, 7]]);
});

test('audit gesti · rete di sicurezza: chi gioca giusto, o con meno del 70% al contrario, non la fa scattare; in fiera non c\'è', async t => {
  t.after(() => impostaEdizione(null));
  // 4 giusti e poi 6 al contrario: 6 su 10, sotto la quota; dopo i primi 10 colpi il controllo si ferma
  const misto = await partitaAlContrario({ edizione: 'generico', colpi: 14, giusti: 4 });
  assert.equal(misto.sign, 1); assert.ok(!misto.toasts.includes(LATO_INVERTITO)); assert.equal(misto.verso.length, 0);
  // la fiera senza la modalità fiera: come prima, nessun controllo
  const fiera = await partitaAlContrario({ edizione: 'torino-2026', colpi: 10 });
  assert.equal(fiera.sign, 1); assert.ok(!fiera.toasts.includes(LATO_INVERTITO)); assert.equal(fiera.verso.length, 0);
  assert.ok(fiera.seen.every((side, i) => side !== fiera.sides[i]), 'in fiera i colpi restano letti dal gesto');
});

test('audit gesti · lato dalla palla a casa (Super Shot): con il verso del gesto incerto il lato lo dà la palla, come in fiera', async t => {
  t.after(() => impostaEdizione(null));
  // verso incerto (confidenza 0,2) e al contrario della palla: a casa il lato viene dalla palla, e la rete di sicurezza non
  // conta questi colpi (non sono chiari); nella fiera senza modalità fiera il lato resta quello del gesto
  const casa = await partitaAlContrario({ edizione: 'generico', colpi: 10, conf: .2 });
  assert.ok(casa.seen.length === 10 && casa.seen.every((side, i) => side === casa.sides[i]), JSON.stringify([casa.seen, casa.sides]));
  assert.equal(casa.sign, 1); assert.equal(casa.verso.length, 0);
  const fiera = await partitaAlContrario({ edizione: 'torino-2026', colpi: 10, conf: .2 });
  assert.ok(fiera.seen.every((side, i) => side !== fiera.sides[i]));
});

test('audit gesti · scambi di prova con i voti misti (Super Shot): qualche palla in più (al più 8) e il telefono non si ricorda', async t => {
  t.after(() => impostaEdizione(null));
  const prova = async edizione => {
    impostaEdizione(edizione);
    const w = await playWorld(), { ui, P } = w;
    let res = null, balls = null; const end = P.endTrial.bind(P);
    P.endTrial = () => { balls = ui.trial.S?.players?.p1?.balls ?? null; return (res = end()); };
    // una palla al contrario e una giusta, a turno: voti misti
    playTrial(w, (id, n, want) => stroke({ dir: n % 2 ? -want : want }), { gioca: false });
    return { res, balls, concorde: P.provaConcorde, votes: P.learner.votes };
  };
  const fiera = await prova('torino-2026'), casa = await prova('generico');
  assert.ok(fiera.res && casa.res);
  assert.ok(casa.votes.against > 0 && casa.votes.agree > 0, JSON.stringify(casa.votes));
  assert.ok(casa.balls > fiera.balls && casa.balls <= 8, `palle: fiera ${fiera.balls}, casa ${casa.balls}`);
  assert.equal(casa.res.sign, 1, 'il segno non si gira con i voti misti');
  assert.equal(casa.concorde, false, 'non concordi: segnaProva non ricorda il telefono');
  assert.equal(fiera.concorde, true, 'la fiera come sempre');
});
