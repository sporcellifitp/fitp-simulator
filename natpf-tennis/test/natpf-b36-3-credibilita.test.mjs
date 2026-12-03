// B36.3 «Cima non credibile → tempo pieno come Classica» (B77, docs/b77/direzione-b36-3.md; decisione dell'utente del 22/11).
// Con la direzione «Nuova» ogni colpo dei telefoni con la forma ha una CREDIBILITÀ DELLA PUNTA `cred` (0…1): la fiducia che
// natpf_stroke_intent.faceAimFromDev dà allo scarto della punta (piena fino a 45°, in calo fino a 0 a 60°; 0 se lo scarto
// manca). L'intenzione la porta nel campo faceCred, l'esito nel campo cred (solo con rule: 'nuova').
//   - cred 1: la regola nuova della B36.1, IDENTICA (impronta di 10 000 colpi presa sulla base 2600953, prima della B36.3, e
//     i numeri della tabella del §2 di docs/b73/direzione-b36-1.md);
//   - cred 0: lo stesso punto d'atterraggio (e tutto il resto dell'esito) che lo stesso colpo ha con «Classica»;
//   - in mezzo (45–60°): miscela continua dei due punti d'atterraggio, senza gradini (prova di continuità da 0° a 90°);
//   - «Classica» resta identica (impronta della base) e non ha né rule né cred; webcam, mouse, telefoni senza la forma e
//     schiacciata restano con la regola di sempre anche con «Nuova», senza cred.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { casiB36 } from './b36-casi.mjs';
import { strokeOutcome, OUTCOME } from '../src/natpf/natpf_stroke_outcome.js';
import { faceAimFromDev, faceCredFromDev, strokeIntent, INTENT, AIM_FULL } from '../src/natpf/natpf_stroke_intent.js';
import { natpfSwingToEngine } from '../src/natpf/natpf_phone_racket.js';
import { skillLevel } from '../src/natpf/natpf_skill.js';
import { createHeadlessEngine } from '../scripts/audit/headless-engine.mjs';
import * as DIR from '../src/natpf/natpf_direction.js';

const sha = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
// impronte dei 10 000 colpi (test/b36-casi.mjs) prese sulla base 2600953 (2026-11-20.2 + B76), PRIMA della B36.3:
// con «Classica» (la stessa di 09cdac6b: natpf-b36-interruttore) e con «Nuova» della B36.1
const BASE_CLASSICA = 'c71d83aa71dc60200e730c9984089ffd1817a959e59547d06b7872fbe86a94df';
const BASE_NUOVA_B36_1 = 'e4c6cc82bca364213d25c0fd231708530d58462d18c2fc0f0e34b28e587e87eb';
const senzaCred = o => { const { cred, ...resto } = o; return resto; };
const conCred = (c, faceCred) => ({ ...c, intent: { ...c.intent, faceCred }, dir: 'nuova' });
const nuovaPer = c => !c.intent.derived && String(c.intent.shot).toUpperCase() !== 'SMASH';

test('B36.3: credibilità della punta — la stessa fiducia di faceAimFromDev: 1 fino a 45°, in calo fino a 0 a 60°, 0 se lo scarto manca', () => {
  assert.equal(INTENT.faceTrust, 45); assert.equal(INTENT.faceTrustSpan, 15);
  for (const dev of [0, 3, 10, 17, 30, 44.9, 45, -45, -12]) assert.equal(faceCredFromDev(dev), 1, `${dev}°`);
  assert.ok(Math.abs(faceCredFromDev(48) - .8) < 1e-12 && Math.abs(faceCredFromDev(52.5) - .5) < 1e-12 && Math.abs(faceCredFromDev(-57) - .2) < 1e-12);
  for (const dev of [60, 61, 90, 147, 180, -60, -179]) assert.equal(faceCredFromDev(dev), 0, `${dev}°`);
  // scarto che manca: centro della mira non ancora imparato, gesto verticale, telefono senza direzione
  for (const dev of [null, undefined, NaN, Infinity, '10']) assert.equal(faceCredFromDev(dev), 0, `scarto ${dev}`);
  // il piatto di sempre non cambia (formula di prima della B36.3, riscritta qui) ed è la curva per la credibilità
  const cl = v => Math.max(0, Math.min(1, v));
  const prima = (dev, full = null) => { if (!Number.isFinite(dev)) return 0; const span = Number.isFinite(full) && full > 3 ? full - 3 : 14;
    return +(Math.sign(dev)*cl(Math.max(0, Math.abs(dev) - 3)/span)*(1 - cl((Math.abs(dev) - 45)/15))).toFixed(3); };
  for (const full of [null, AIM_FULL.alta, AIM_FULL.media, AIM_FULL.bassa]) for (let k = -1800; k <= 1800; k++){
    const dev = k/10;
    assert.equal(faceAimFromDev(dev, full), prima(dev, full), `piatto a ${dev}° con la mira piena ${full}`);
    if (Math.abs(dev) >= (full ?? 17)) assert.ok(Math.abs(Math.abs(faceAimFromDev(dev, full)) - faceCredFromDev(dev)) <= 5e-4, `oltre la mira piena il piatto è la credibilità (${dev}°)`);
  }
  assert.equal(faceAimFromDev(null), 0); assert.equal(faceAimFromDev(undefined), 0);
});

test('B36.3: l’intenzione del telefono porta la credibilità della punta (faceCred) accanto al piatto (face)', () => {
  const s = { peak: 800, angle: 80, shape: { rise: .3, plane: .9, tilt: 0, roll: 0 } };
  for (const [dev, cred] of [[0, 1], [10, 1], [45, 1], [48, .8], [52.5, .5], [60, 0], [120, 0], [null, 0], [undefined, 0]]){
    const it = strokeIntent(s, { headingDev: dev });
    assert.equal(it.faceCred, cred, `scarto ${dev}`);
    assert.equal(it.face, faceAimFromDev(dev), `scarto ${dev}: il piatto resta quello di sempre`);
  }
  assert.equal(strokeIntent(s).faceCred, 0, 'senza scarto (telefono senza direzione): 0');
  // dal telefono al motore (natpfSwingToEngine): centro della mira imparato → scarto → piatto e credibilità; centro non
  // ancora imparato (aim() nullo) o gesto verticale (dir 0, nessun centro): credibilità 0
  const sw = { dir: 1, peak: 800, angle: 80, at: 0, heading: 20, shape: { rise: .3, plane: .9, tilt: 0, roll: 0 } };
  const con = dev => natpfSwingToEngine(sw, { now: 0, aimModel: { aim: () => (dev == null ? null : { aim: .3, dev }) } }).natpf;
  assert.deepEqual([con(12).aimDev, con(12).intent.faceCred, con(12).intent.face], [12, 1, faceAimFromDev(12)]);
  assert.deepEqual([con(50).aimDev, con(50).intent.faceCred, con(50).intent.face], [50, +(2/3).toFixed(3), faceAimFromDev(50)]);
  assert.deepEqual([con(-75).intent.faceCred, con(-75).intent.face], [0, 0]);
  assert.deepEqual([con(null).aimDev, con(null).intent.faceCred, con(null).intent.face], [null, 0, 0]);
  assert.equal(natpfSwingToEngine(sw, { now: 0 }).natpf.intent.faceCred, 0, 'senza modello della mira: 0');
});

// esito di un colpo del telefono con la catena vera scarto → piatto e credibilità (Esperta, dritto del destro, palla a 0,6 m:
// i colpi della tabella del §2 di docs/b73/direzione-b36-1.md); + = lungolinea, − = incrociato
const esito = ({ dev = 0, full = 17, timing = 0, contact = 1, hitX = .6, level = 'pro', dir = 'nuova', ...o } = {}) =>
  strokeOutcome({ intent: { shot: 'topspin', power: .5, depth: .5, rise: .3, face: faceAimFromDev(dev, full), faceCred: +faceCredFromDev(dev).toFixed(3), conf: 1 }, timing, lateSpan: .08, ballVz: 18, contact, hitX, hitZ: 11, quality: .92, level: skillLevel(level), dir, ...o });

test('B36.3: cima credibile (cred 1) — i numeri della B36.1, identici (tabella del §2 di docs/b73/direzione-b36-1.md)', () => {
  // [scarto della punta, tempo (s: −0,08 = ritardo pieno, +0,08 = un attimo prima), Classica, Nuova]
  for (const [dev, timing, classica, nuova] of [[0, 0, -.149, 0], [0, -.08, 3.59, 1.095], [0, .08, -2.016, -.584], [10, 0, 1.604, 1.825], [17, 0, 3.305, 3.59], [17, .08, 1.672, 3.066], [30, 0, 3.305, 3.59], [45, .08, 1.672, 3.066]]){
    const n = esito({ dev, timing }), c = esito({ dev, timing, dir: null });
    assert.equal(c.x, classica, `Classica, cima ${dev}°, tempo ${timing}`); assert.equal(n.x, nuova, `Nuova, cima ${dev}°, tempo ${timing}`);
    assert.deepEqual([n.rule, n.cred, n.x0], ['nuova', 1, 0]); assert.deepEqual([c.rule, c.cred], [undefined, undefined]);
  }
});

test('B36.3: cred 1 su 10 000 colpi a caso = «Nuova» della B36.1 (impronta della base 2600953); «Classica» identica e senza cred', () => {
  const casi = casiB36();
  // «Classica»: l'impronta di sempre, anche con la credibilità nell'intenzione (non la guarda)
  const classica = casi.map(c => strokeOutcome(c));
  assert.equal(sha(classica), BASE_CLASSICA, 'senza dir');
  for (const fc of [1, .5, 0]) assert.equal(sha(casi.map(c => strokeOutcome({ ...conCred(c, fc), dir: 'classica' }))), BASE_CLASSICA, `dir «classica» con faceCred ${fc} nell'intenzione`);
  assert.ok(classica.every(o => !('rule' in o) && !('cred' in o)), 'con la regola di sempre l’esito non ha né rule né cred');
  // «Nuova» con la punta credibile: la B36.1, colpo per colpo (tolto il solo campo nuovo cred)
  const piena = casi.map(c => strokeOutcome(conCred(c, 1)));
  assert.equal(sha(piena.map(senzaCred)), BASE_NUOVA_B36_1, 'cred 1: esito della B36.1');
  for (const [i, c] of casi.entries()){
    if (nuovaPer(c)) assert.deepEqual([piena[i].rule, piena[i].cred, piena[i].x0], ['nuova', 1, 0], `caso ${i}`);
    else { assert.deepEqual(piena[i], classica[i], `caso ${i}: regola di sempre`); assert.ok(!('cred' in piena[i]) && !('rule' in piena[i]), `caso ${i}: niente cred`); }
  }
  // (solo prove di confronto e banchi) credRules.off: la B36.3 spenta, cioè la B36.1 per ogni colpo, qualunque credibilità
  DIR.credRules.off = true;
  try {
    assert.equal(sha(casi.map(c => senzaCred(strokeOutcome({ ...c, dir: 'nuova' })))), BASE_NUOVA_B36_1, 'B36.3 spenta, intenzione senza credibilità');
    assert.equal(sha(casi.map(c => senzaCred(strokeOutcome(conCred(c, 0))))), BASE_NUOVA_B36_1, 'B36.3 spenta, credibilità 0');
    assert.equal(sha(casi.map(c => strokeOutcome(c))), BASE_CLASSICA, '«Classica» non la guarda');
  } finally { DIR.credRules.off = false; }
  assert.equal(DIR.credRules.off, false, 'nel gioco la B36.3 è sempre accesa');
});

test('B36.3: cima non credibile (cred 0) — lo stesso punto d’atterraggio e lo stesso esito di «Classica», con rule «nuova» e cred 0', () => {
  const casi = casiB36(), classica = casi.map(c => strokeOutcome(c));
  let nuovi = 0;
  // credibilità 0 (scarto oltre 60° o che manca) e intenzione senza il campo (telefono di una versione di prima): come «Classica»
  for (const [nome, fa] of [['faceCred 0', c => conCred(c, 0)], ['senza faceCred', c => ({ ...c, dir: 'nuova' })], ['faceCred non valido', c => conCred(c, 'x')], ['faceCred negativo', c => conCred(c, -3)]]){
    for (const [i, c] of casi.entries()){
      const n = strokeOutcome(fa(c));
      if (!nuovaPer(c)){ assert.deepEqual(n, classica[i], `${nome}, caso ${i}: regola di sempre`); continue; }
      nuovi++;
      assert.equal(n.x, classica[i].x, `${nome}, caso ${i}: punto d'atterraggio laterale`);
      assert.deepEqual(n, { ...classica[i], rule: 'nuova', cred: 0 }, `${nome}, caso ${i}`);
      assert.ok(DIR.usedNewRule(n), 'il registro continua a contarlo tra i colpi del modello «Nuova»');
    }
  }
  assert.ok(nuovi > 4*7000, `colpi del modello «Nuova»: ${nuovi}`);
  // con la catena vera: scarto oltre 60° o che manca → piatto 0 e credibilità 0 → la palla di «Classica» (spinta naturale,
  // tempo con peso pieno, punto neutro che segue la palla, ritmo)
  for (const dev of [60, 75, 140, null]) for (const timing of [-.08, -.03, 0, .04, .08]) for (const rhythm of [0, .4, -.5]) for (const hitX of [-2.4, .6, 2.4]) for (const contact of [1, -1]){
    const n = esito({ dev, timing, rhythm, hitX, contact }), c = esito({ dev, timing, rhythm, hitX, contact, dir: null });
    assert.deepEqual(n, { ...c, rule: 'nuova', cred: 0 }, `scarto ${dev}, tempo ${timing}, ritmo ${rhythm}, palla ${hitX}`);
  }
  // … e NON più la palla al centro della B36.1 (cima dritta a 70°: 0 / +1,10 / −0,58 m; ora −0,15 / +3,59 / −2,02 m)
  assert.deepEqual([0, -.08, .08].map(timing => esito({ dev: 70, timing }).x), [-.149, 3.59, -2.016]);
});

test('B36.3: in mezzo (0 < cred < 1) la palla cade tra «Classica» e la B36.1, sempre più vicina alla B36.1 al crescere della credibilità; cambia solo la direzione', () => {
  const casi = casiB36(), classica = casi.map(c => strokeOutcome(c)), piena = casi.map(c => strokeOutcome(conCred(c, 1)));
  const MM = 1e-3 + 1e-9;   // l'esito è arrotondato al millimetro
  let nuovi = 0, inMezzo = 0;
  for (const [i, c] of casi.entries()){
    const fc = (1 + (i*37) % 99)/100, n = strokeOutcome(conCred(c, fc));
    if (!nuovaPer(c)){ assert.deepEqual(n, classica[i], `caso ${i}: regola di sempre`); continue; }
    nuovi++;
    assert.deepEqual([n.rule, n.cred], ['nuova', fc], `caso ${i}`);
    // voto, tempo, qualità, effetto, colpo fallito o in rete: quelli di sempre (uguali con le due regole)
    for (const k of ['grade', 'cursor', 't', 'excess', 'q', 'lag', 'topspin', 'failed', 'netFault', 'weak', 'pressured', 'shot', 'assist', 'controlled'])
      assert.deepEqual(n[k], classica[i][k], `caso ${i}: ${k}`);
    const lo = Math.min(classica[i].x, piena[i].x), hi = Math.max(classica[i].x, piena[i].x);
    assert.ok(n.x >= lo - MM && n.x <= hi + MM, `caso ${i}: x ${n.x} tra ${lo} e ${hi} (cred ${fc})`);
    if (n.x > lo + MM && n.x < hi - MM) inMezzo++;
    // mira e punto neutro dell'esito (registro e diagnostica): mescolati allo stesso modo
    assert.ok(Math.abs(n.aim - (fc*piena[i].aim + (1 - fc)*classica[i].aim)) <= 2*MM, `caso ${i}: mira`);
    assert.ok(Math.abs(n.x0 - (1 - fc)*classica[i].x0) <= 2*MM, `caso ${i}: punto neutro`);
  }
  assert.ok(nuovi > 7000 && inMezzo > .8*nuovi, `colpi ${nuovi}, davvero in mezzo ${inMezzo}`);
  // monotono nella credibilità: da «Classica» (0) alla B36.1 (1) senza tornare indietro
  for (let i = 0; i < casi.length; i += 23){
    const c = casi[i]; if (!nuovaPer(c)) continue;
    const verso = Math.sign(piena[i].x - classica[i].x); let prev = classica[i].x;
    for (let k = 0; k <= 20; k++){ const x = strokeOutcome(conCred(c, k/20)).x; assert.ok(verso*(x - prev) >= -MM, `caso ${i}, cred ${k/20}: ${x} dopo ${prev}`); prev = x; }
    assert.equal(prev, piena[i].x);
  }
});

// Continuità sullo scarto della punta, da 0° a 90° (e dall'altra parte), con la catena vera scarto → piatto e credibilità.
// Soglie, misurate il 22/11 su una griglia più larga di questa (9,8 milioni di colpi: quattro livelli, palla fino a 5 m dal
// centro, qualità 0,92 e 0,55, tempi da −0,2 a +0,3 s, ritmo e ritardo abituale): il gioco di sempre sposta la palla al più
// di 0,37 m per grado («Classica», all'uscita dalla zona morta) e 0,26 m (B36.1). Con la B36.3 nella fascia 45–60° cala il
// piatto e insieme cresce il peso del tempo: quando vanno in versi opposti (punta girata da una parte, tempo dall'altra) la
// palla attraversa più campo negli stessi 15°: al più 0,551 m per grado e 0,058 m per 0,1°. Mai un gradino: a passi di 0,1°
// il salto è un decimo di quello per grado. La profondità segue il punto d'atterraggio (colpo in diagonale, incrociato
// stretto): al più 0,113 m per 0,1° (0,078 con «Classica»)
const PER_GRADO = .56, PER_DECIMO = .06, PROF_PER_DECIMO = .13;
test('B36.3: continuità da 0° a 90° — nessun salto del punto d’atterraggio (né della profondità) al crescere dello scarto della punta', () => {
  let max = 0, maxDove = '', maxProf = 0, maxGrado = 0, n = 0;
  // a passi di 0,1° da 0° a 90°, dalle due parti
  for (const level of ['casual', 'pro', 'leggenda']) for (const contact of [1, -1]) for (const hitX of [-2.4, .6, 5]) for (const timing of [-.12, -.04, 0, .08, .25]) for (const rhythm of [0, -.5]) for (const segno of [1, -1]){
    const tag = `${level} c ${contact} palla ${hitX} tempo ${timing} ritmo ${rhythm}`;
    let prev = null;
    for (let k = 0; k <= 900; k++){
      const dev = segno*k/10, o = esito({ dev, level, contact, hitX, timing, rhythm });
      if (prev){
        const d = Math.abs(o.x - prev.x), dp = Math.abs(o.depth - prev.depth); n++;
        if (d > max){ max = d; maxDove = `${tag}: ${dev}° (${prev.x} → ${o.x})`; }
        maxProf = Math.max(maxProf, dp);
        assert.ok(d <= PER_DECIMO, `salto di ${d.toFixed(3)} m in 0,1°: ${tag}, ${dev}°`);
      }
      // agli estremi: fino a 45° la B36.1 (credibilità 1), da 60° «Classica» (credibilità 0, la stessa palla)
      if (k % 150 === 0){
        assert.deepEqual([o.rule, o.cred], ['nuova', k <= 450 ? 1 : k >= 600 ? 0 : o.cred], `${tag}, ${dev}°`);
        if (k >= 600) assert.equal(o.x, esito({ dev, level, contact, hitX, timing, rhythm, dir: null }).x, `${tag}, ${dev}°: la palla di «Classica»`);
      }
      prev = o;
    }
  }
  // per grado intero, griglia larga: tre mire piene dello staff, palla fino alle righe e oltre, qualità buona e bassa
  // (assistenza spenta), tempo dentro e fuori dalla finestra, ritmo, ritardo abituale
  for (const full of [AIM_FULL.alta, AIM_FULL.bassa]) for (const level of ['casual', 'pro', 'leggenda']) for (const quality of [.92, .55]) for (const contact of [1, -1]) for (const hitX of [-5, -2.4, .6, 3.6]) for (const timing of [-.2, -.08, -.02, .03, .09, .3])
    for (const [rhythm, rhythmLag] of [[0, 0], [.6, 0], [-2, .08]]) for (const segno of [1, -1]){
      let prev = null;
      for (let g = 0; g <= 90; g++){
        const o = esito({ dev: segno*g, full, level, quality, contact, hitX, timing, rhythm, rhythmLag });
        if (prev){ const d = Math.abs(o.x - prev.x); maxGrado = Math.max(maxGrado, d); n++;
          assert.ok(d <= PER_GRADO, `salto di ${d.toFixed(3)} m tra ${segno*(g - 1)}° e ${segno*g}°: mira piena ${full}° ${level} q ${quality} c ${contact} palla ${hitX} tempo ${timing} ritmo ${rhythm}`); }
        prev = o;
      }
    }
  assert.ok(n > 5e5 && max > .03 && maxGrado > .3, `passi ${n}; salto più grande: ${max.toFixed(4)} m in 0,1° (${maxDove}), ${maxGrado.toFixed(4)} m in 1°; profondità ${maxProf.toFixed(4)} m in 0,1°`);
  assert.ok(maxProf <= PROF_PER_DECIMO, `la profondità segue il punto d'atterraggio senza gradini: al più ${maxProf.toFixed(4)} m in 0,1°`);
  // nella fascia 45–60° la credibilità scende senza gradini: 1 → 0 in 15°
  let pc = 1; for (let k = 450; k <= 600; k++){ const c = esito({ dev: k/10 }).cred; assert.ok(c <= pc && pc - c <= .008, `${k/10}°: ${c} dopo ${pc}`); pc = c; }
  assert.equal(pc, 0);
});

// colpo del telefono con la forma, come lo manda natpf_phone_racket.natpfSwingToEngine: scarto della punta dev (gradi; null =
// centro della mira non ancora imparato), piatto e credibilità dallo scarto
const colpoTel = (dev, { hand = 'right', side = 'forehand', full = 17, shot = 'topspin' } = {}) => ({ source: 'natpf-phone', side, shotType: shot, speed: 1.2, dirX: 0, timing: null,
  natpf: { aim: 'swing', shot, power: .5, latency: 0, hand, aimDev: dev, peak: 800, typical: 780, aimFull: full,
    intent: { shot, power: .5, typePower: .5, depth: .5, rise: .3, face: faceAimFromDev(dev, full), faceCred: +faceCredFromDev(dev).toFixed(3), conf: 1 } } });
function nelMotore(ev, { who = 'p1', tau = 0, lat = .6, x = 0, dir = 'nuova', prima = [] } = {}){
  const real = Math.random; Math.random = () => .5;
  try {
    const e = createHeadlessEngine({ difficulty: 'pro' }); e.natpfDirRule = dir; e.startNewMatch({ showStartBanner: false });
    const s = who === 'p1' ? 1 : -1, p = who === 'p1' ? e.player : e.opponent;
    const colpo = (v, t) => {
      e.phase = 'RALLY'; e.ball.inPlay = true; e.ball.lastHitter = who === 'p1' ? 'opponent' : 'player'; e.ball.bounceCountOnCurrentSide = 1; e.ball.rallyStrokeCount = 3;
      p.pos.set(s*x, 0, s*11.4); p.vel.set(0, 0, 0); p.targetPos.copy(p.pos);
      e.ball.pos.set(s*(x + lat), 1, s*10.9); e.ball.vel.set(0, 0, s*18);
      return e._natpfRacketShot({ ...v, natpfTau: t, natpfLateSpan: .075 }, p, { lateral: Math.abs(lat) });
    };
    for (const t of prima) colpo(ev, t);            // colpi di prima: il ritmo di chi gioca (tempo abituale)
    const r = colpo(ev, tau);
    return { E: r.E, N: r.N, out: r.out, model: e.natpfDirModel };
  } finally { Math.random = real; }
}

test('B36.3 nel motore: con «Nuova» la punta credibile comanda come nella B36.1; non credibile o che manca, la palla è quella di «Classica» (ritmo compreso)', () => {
  const ritmo = [.05, .05, .05, .05, .05, .05];    // sei colpi sempre un po' in anticipo: il ritmo di «Classica»
  for (const tau of [-.05, 0, .06]) for (const prima of [[], ritmo]){
    // credibile: regola nuova piena, palla diversa da «Classica»
    const n10 = nelMotore(colpoTel(10), { tau, prima }), c10 = nelMotore(colpoTel(10), { tau, prima, dir: 'classica' });
    assert.deepEqual([n10.out.rule, n10.out.cred, n10.out.x0], ['nuova', 1, 0]); assert.deepEqual([c10.out.rule, c10.out.cred], [undefined, undefined]);
    assert.notEqual(n10.E, c10.E, `tempo ${tau}: con la punta credibile la palla segue la regola nuova`);
    // non credibile (oltre 60°) e scarto che manca (centro non imparato, gesto verticale, telefono senza direzione)
    for (const dev of [70, -120, null]){
      const n = nelMotore(colpoTel(dev), { tau, prima }), c = nelMotore(colpoTel(dev), { tau, prima, dir: 'classica' });
      assert.equal(n.model, 'nuova'); assert.deepEqual([n.out.rule, n.out.cred], ['nuova', 0], `scarto ${dev}: resta un colpo del modello «Nuova»`);
      assert.equal(n.E, c.E, `scarto ${dev}, tempo ${tau}: stesso punto d'atterraggio laterale di «Classica»`); assert.equal(n.N, c.N);
      assert.deepEqual(n.out, { ...c.out, rule: 'nuova', cred: 0 }, `scarto ${dev}, tempo ${tau}`);
    }
    // a metà della fascia (52,5°): credibilità 0,5, palla tra le due
    const m = nelMotore(colpoTel(52.5), { tau, prima }), mc = nelMotore(colpoTel(52.5), { tau, prima, dir: 'classica' });
    DIR.credRules.off = true; let mn; try { mn = nelMotore(colpoTel(52.5), { tau, prima }); } finally { DIR.credRules.off = false; }
    assert.equal(m.out.cred, .5); assert.equal(mn.out.cred, 1);
    assert.ok(m.E >= Math.min(mc.E, mn.E) - 1e-3 && m.E <= Math.max(mc.E, mn.E) + 1e-3, `52,5°, tempo ${tau}: ${m.E} tra ${mc.E} («Classica») e ${mn.E} (B36.1)`);
  }
  // il ritmo conta davvero nei colpi non credibili (come in «Classica») e non in quelli credibili (come nella B36.1)
  assert.notEqual(nelMotore(colpoTel(null), { tau: .05, prima: ritmo }).E, nelMotore(colpoTel(null), { tau: .05 }).E);
  assert.equal(nelMotore(colpoTel(10), { tau: .05, prima: ritmo }).E, nelMotore(colpoTel(10), { tau: .05 }).E);
  // specchio: P1 e P2, destro e mancino, anche nei colpi non credibili e nella fascia
  for (const dev of [null, 52.5, 80]) for (const tau of [-.05, .06]){
    const p1 = nelMotore(colpoTel(dev), { tau }), p2 = nelMotore(colpoTel(dev), { who: 'p2', tau });
    assert.equal(p2.E, -p1.E, `P1/P2, scarto ${dev}, tempo ${tau}`); assert.equal(p2.N, -p1.N); assert.equal(p2.out.cred, p1.out.cred);
    const sx = nelMotore(colpoTel(dev == null ? null : -dev, { hand: 'left' }), { tau, lat: -.6 });
    assert.equal(sx.E, -p1.E === 0 ? 0 : -p1.E, `mancino, scarto ${dev}, tempo ${tau}`); assert.equal(sx.out.cred, p1.out.cred);
    assert.deepEqual(nelMotore(colpoTel(dev), { tau }), p1, 'determinismo');
  }
  // schiacciata e intenzioni ricostruite (webcam, mouse, telefoni senza la forma): regola di sempre, niente cred
  const mouse = nelMotore({ source: 'audit', side: 'forehand', shotType: 'topspin', speed: 1.2, dirX: .5 });
  assert.deepEqual([mouse.out.rule, mouse.out.cred], [undefined, undefined]);
  assert.equal(DIR.newRuleFor('nuova', { shot: 'smash', face: 0, faceCred: 1 }), false);
  assert.equal(OUTCOME.timingAim, 1); assert.deepEqual({ ...DIR.DIRECTION }, { timeWeight: .3, natural: 0, follow: 0 });
});
