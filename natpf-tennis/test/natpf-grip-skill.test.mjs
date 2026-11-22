// Presa orizzontale «il telefono è il piatto» (angolo del piatto → colpo) e skill gap del motore.
// node --import ./test/register.mjs --test test/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createFaceTracker, aimFromFace, faceReference, flatGrip, FACE } from '@natpf/tennis/face-tracker.js';
import { createSwingDetector } from '@natpf/tennis/swing-detect.js';
import { createCalibration } from '@natpf/tennis/calibration.js';
import { natpfSwingToEngine, racketTiltFromFace, faceShot, NatpfPhoneRacket, normalizeGrip } from '../src/natpf/natpf_phone_racket.js';
import * as NS from '../src/natpf/natpf_skill.js';
import { createHeadlessEngine, mulberry32 } from '../scripts/audit/headless-engine.mjs';
import { simulate } from '../scripts/audit/rally-balance.mjs';

const G = 9.81, LAND = [G, 0, 0];          // telefono in orizzontale, display verso chi gioca: gravità lungo il lato corto
const feedFor = (tr, { ms, rot = [0, 0, 0], accG = LAND, t0 = 0 }) => { let t = t0; for (; t < t0 + ms; t += 10) tr.feed({ t, rot, acc: [0, 0, 0], accG }); return t; };

/* ---------- presa orizzontale: orientamento del piatto ---------- */
test('piatto: girare il telefono attorno alla verticale cambia l’imbardata, il segno dice sinistra/destra', () => {
  const tr = createFaceTracker({ relax: 1e9 });
  assert.ok(tr.setRest(LAND));
  let t = feedFor(tr, { ms: 200 });
  assert.ok(Math.abs(tr.face.yaw) < .5 && Math.abs(tr.face.pitch) < .5, JSON.stringify(tr.face));
  t = feedFor(tr, { ms: 500, rot: [0, -60, 0], t0: t });                 // beta < 0: piatto verso destra
  assert.ok(tr.face.yaw > 25 && tr.face.yaw < 35, `destra ${tr.face.yaw}`);
  t = feedFor(tr, { ms: 1000, rot: [0, 60, 0], t0: t });                 // e poi oltre il centro, verso sinistra
  assert.ok(tr.face.yaw < -25 && tr.face.yaw > -35, `sinistra ${tr.face.yaw}`);
  assert.ok(Math.abs(tr.face.pitch) < 3, 'girare a destra/sinistra non apre il piatto');
});

test('piatto: aprirlo verso l’alto alza il beccheggio; la gravità corregge l’inclinazione stimata', () => {
  const tr = createFaceTracker({ relax: 1e9 });
  tr.setRest(LAND);
  for (let t = 0; t < 500; t += 10) tr.feed({ t, rot: [0, 0, -40], acc: null, accG: null });   // gamma < 0: dorso verso l’alto
  assert.ok(tr.face.pitch > 16 && tr.face.pitch < 24, `aperto ${tr.face.pitch}`);
  // fermo, con la gravità di un piatto aperto di 30°: la stima va verso 30°
  const a = 30*Math.PI/180, tilted = [G*Math.cos(a), 0, -G*Math.sin(a)];
  feedFor(tr, { ms: 3000, accG: tilted, t0: 600 });
  assert.ok(Math.abs(tr.face.pitch - 30) < 3, `corretto ${tr.face.pitch}`);
});

test('piatto: da fermo la posa «pronto» assorbe la deriva dell’imbardata; si legge il piatto all’istante del picco', () => {
  const tr = createFaceTracker();
  tr.setRest(LAND);
  let t = feedFor(tr, { ms: 300, rot: [0, -60, 0] });                    // girato a destra di ~18°
  const atTurn = t - 10;
  t = feedFor(tr, { ms: 4000, t0: t });                                  // poi fermo: la posa «pronto» lo segue
  assert.ok(Math.abs(tr.face.yaw) < 3, `assorbita ${tr.face.yaw}`);
  assert.ok(tr.faceAt(t - 10).yaw < 3);
  assert.equal(flatGrip(LAND), true); assert.equal(flatGrip([0, G, 0]), false);
  void atTurn;
});

test('mira dal piatto: si toglie il piatto abituale del proprio gesto dritto (calibrazione), scalato con l’ampiezza', () => {
  const ref = faceReference([{ dir: 1, yaw: -10, pitch: 2, angle: 40 }, { dir: 1, yaw: -14, pitch: 4, angle: 44 }, { dir: -1, yaw: 12, pitch: 0, angle: 40 }]);
  assert.deepEqual(Object.keys(ref).sort(), ['-1', '1']);
  const straight = aimFromFace({ yaw: -14, pitch: 4 }, ref, { dir: 1, angle: 44 });
  assert.ok(Math.abs(straight.yaw) < 1.5 && Math.abs(straight.aim) < .06, JSON.stringify(straight));
  const right = aimFromFace({ yaw: 15, pitch: 4 }, ref, { dir: 1, angle: 44 });
  assert.ok(right.aim > .5 && right.aim < .8, 'piatto girato a destra rispetto al solito → mira a destra, curva morbida');
  assert.ok(aimFromFace({ yaw: 70, pitch: 0 }, null).aim > .9);
  assert.equal(aimFromFace({ yaw: 95, pitch: 0 }, null).aim, null, 'oltre il limite la misura non vale: mira dal tempo');
  assert.equal(aimFromFace(null, ref), null);
  assert.ok(FACE.aimYaw > 0);
});

test('calibrazione con la presa orizzontale: 2 s fermi, quattro gesti, piatto abituale nel profilo; la verticale resta com’era', () => {
  const det = createSwingDetector();
  const tr = createFaceTracker();
  det.on('swing', s => { if (tr.ready) s.face = tr.faceAt(s.peakT); });
  det.on('status', s => { if (s.s === 'still-ok') tr.setRest(s.gravity, det.profile.bias); });
  const cal = createCalibration(det);
  const events = [];
  cal.on(e => events.push(e));
  let t = 0;
  const sample = (rot, accG = LAND) => { const k = { t, rot, acc: [0, 0, 0], accG }; tr.feed(k); det.feed(k); cal.tick(t, k); t += 10; };
  cal.start({ grip: 'flat', quick: true, gestural: true });
  assert.equal(det.config.stillTime, 2000);
  for (let i = 0; i < 150; i++) sample([0, 0, 0]);
  assert.equal(cal.state.step, 'still', 'dopo 1,5 s si è ancora fermi');
  for (let i = 0; i < 60; i++) sample([0, 0, 0]);
  assert.equal(cal.state.step, 'swings');
  assert.equal(events.find(e => e.kind === 'step' && e.grip === 'flat')?.flat, true);
  for (const want of ['L', 'R', 'L', 'R']){
    const sign = want === 'L' ? 1 : -1;
    for (let i = 0; i <= 22; i++) sample([0, sign*700*Math.sin(Math.PI*i/22)**2, 0]);
    for (let i = 0; i < 60; i++) sample([0, 0, 0]);
  }
  assert.equal(cal.state.step, 'review', JSON.stringify(cal.state.result));
  assert.equal(cal.state.result.pass, true);
  assert.equal(cal.state.profile.grip, 'flat');
  assert.ok(cal.state.profile.faceRef?.[1] && cal.state.profile.faceRef?.[-1], JSON.stringify(cal.state.profile.faceRef));
  // presa verticale (predefinita di NATPF Simulator): tempo da fermo di sempre, niente presa nel profilo
  cal.start({ quick: true });
  assert.equal(det.config.stillTime, 600);
  assert.equal(cal.state.options.grip, undefined);
});

/* ---------- ponte: angolo del piatto → colpo del motore base ---------- */
test('presa orizzontale: il piatto girato a sinistra/destra dà la direzione, aperto lob o palla corta, il gesto lo spin', () => {
  const sw = (face, extra = {}) => natpfSwingToEngine({ dir: 1, power: .75, lift: 0, grip: 'flat', face: { roll: 0, ...face }, ...extra }, { grip: 'flat' });
  const right = sw({ yaw: 24, pitch: 0, aim: .8 }), left = sw({ yaw: -24, pitch: 0, aim: -.8 });
  assert.ok(right.dirX > .6 && left.dirX < -.6, `${right.dirX} ${left.dirX}`);
  assert.equal(right.natpf.aim, 'face'); assert.equal(right.shotType, 'topspin');
  // la direzione viene dal piatto anche con un gesto da destra a sinistra (dritto di un destro)
  assert.ok(sw({ yaw: 20, pitch: 0, aim: .67 }, { dir: 1, aim: -.7 }).dirX > .4);
  const lob = sw({ yaw: 0, pitch: 25, aim: 0 }), drop = sw({ yaw: 0, pitch: 25, aim: 0 }, { power: .4 });
  assert.equal(lob.shotType, 'lob'); assert.ok(lob.dirY < -.5);
  assert.equal(drop.natpf.shot, 'drop'); assert.equal(drop.shotType, 'slice'); assert.ok(drop.speed <= .9);
  assert.equal(sw({ yaw: 0, pitch: 0, aim: 0 }, { lift: -.5 }).shotType, 'slice');                 // tagliato dall’alto
  const cover = sw({ yaw: 0, pitch: -15, aim: 0 }, { lift: .5 });                                   // chiuso e dal basso verso l’alto
  assert.equal(cover.shotType, 'topspin'); assert.ok(cover.dirY < -.4);
  assert.ok(sw({ yaw: 0, pitch: 0, aim: 0 }, { power: 1 }).speed > sw({ yaw: 0, pitch: 0, aim: 0 }, { power: .35 }).speed);
  assert.equal(faceShot({ face: { pitch: 30 }, power: .9 }), 'lob');
  // senza dati del piatto (presa verticale, la sola in gioco) la direzione la decidono tempo e polso
  const upright = natpfSwingToEngine({ dir: 1, power: .3 });
  assert.equal(upright.natpf.aim, 'swing'); assert.equal(upright.side, 'forehand');
  assert.equal(natpfSwingToEngine({ dir: 1, drop: true }).natpf.shot, 'drop');
});

test('racchetta in gioco: segue il piatto del telefono', () => {
  const t = racketTiltFromFace({ yaw: 30, pitch: 20, roll: 10 });
  assert.deepEqual(t, { pitch: 5, roll: 20, yaw: 30 });
  assert.equal(racketTiltFromFace(null), null);
  assert.equal(racketTiltFromFace({ yaw: 200, pitch: 0 }).yaw, 50);
});

test('presa: solo verticale; il gioco la manda al telefono appena è collegato', () => {
  const sent = [];
  const phone = new NatpfPhoneRacket({ playerRole: 'p1' });
  assert.equal(phone.grip, 'upright');
  phone.link = { connected: true, send: m => sent.push(m) };
  phone._sendGrip(); phone._sendGrip();
  phone.setGrip('flat');
  // con la presa: preparazione, flusso dei sensori e mano del gioco e, dal B77, sempre la scelta degli assi del giroscopio
  // (ax 1 = «Corretti», la scelta di base; prima del B77, con «Come oggi» di base, il cfg non la portava)
  const cfg = { t: 'cfg', prep: 1, mo: 1, hand: 'right', ax: 1 };
  assert.deepEqual(sent, [{ t: 'grip', g: 'upright' }, cfg, { t: 'grip', g: 'upright' }, cfg]);
  assert.equal(normalizeGrip('flat'), 'upright');
});
// controprova con la scelta di prima: con «Come prima» salvato il gioco manda il cfg di sempre più il solo ax 0
test('presa, con «Assi del giroscopio: Come prima» salvato: lo stesso cfg di sempre, con ax 0 al posto di ax 1', () => {
  const prima = globalThis.localStorage, m = new Map();
  globalThis.localStorage = { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } };
  try {
    localStorage.setItem('natpf-tennis.assiGiroscopio', 'oggi');
    const sent = [], phone = new NatpfPhoneRacket({ playerRole: 'p1' });
    phone.link = { connected: true, send: x => sent.push(x) };
    phone._sendGrip();
    assert.deepEqual(sent, [{ t: 'grip', g: 'upright' }, { t: 'cfg', prep: 1, mo: 1, hand: 'right', ax: 0 }]);
    const { ax, ...resto } = sent[1]; assert.deepEqual(resto, { t: 'cfg', prep: 1, mo: 1, hand: 'right' }, 'il cfg di prima del B74, senza altro');
  } finally { globalThis.localStorage = prima; }
});

/* ---------- skill gap ---------- */
test('skill gap: l’attesa dello sweet spot è breve e graduata, e «perfetto» solo con poco anticipo', () => {
  const casual = NS.skillLevel('casual'), pro = NS.skillLevel('pro');
  assert.ok(casual.assistWindow < .48 && pro.assistWindow < casual.assistWindow);
  assert.equal(NS.assistGrade(.05, casual).grade, 'PERFECT');
  assert.equal(NS.assistGrade(.12, pro).grade, 'EARLY');
  assert.ok(NS.assistGrade(.25, casual).quality < NS.assistGrade(.05, casual).quality);
  assert.ok(Math.abs(NS.leadToSweetSpot(-2.1, 10) - .2) < 1e-9);
  assert.equal(NS.skillLevel('sconosciuto'), casual);
});

test('skill gap: la mira decide la direzione; col piatto il tempo pesa meno; rischio con potenza vicino alle righe', () => {
  const lv = NS.skillLevel('casual'), rng = () => .5;
  const aim = v => NS.playerLandingX({ grade: 'PERFECT', aim: v, quality: 1, power: .5, level: lv, rng });
  assert.ok(aim(.9) > 2.5 && aim(-.9) < -2.5);
  const early = mode => NS.playerLandingX({ grade: 'EARLY', aim: .9, aimMode: mode, side: 1, quality: .45, power: .5, level: lv, rng });
  assert.ok(early('face') > 1.5, 'col piatto a destra la palla va a destra anche in anticipo');
  assert.ok(early(null) < early('face'));
  const risk = (p, x, q = 1) => NS.playerErrorChance({ power: p, aimX: x, quality: q, level: lv });
  assert.ok(risk(1, 3.6) > risk(.3, 3.6) && risk(1, 3.6) > risk(1, .5) && risk(.5, 1, .3) > risk(.5, 1, 1));
  assert.ok(risk(1, 3.6) < .2, 'il colpo forte e angolato resta conveniente');
  const plan = NS.playerErrorPlan({ power: 1, aimX: 3.6, quality: .2, level: lv, rng: () => 0 });
  assert.notEqual(plan.kind, 'ok');
  assert.ok(Math.abs(plan.x) > NS.COURT.OUT_X || Math.abs(plan.z) > NS.COURT.OUT_Z);
  assert.ok(NS.streakFlight(.8, 4, lv) < NS.streakFlight(.8, 1, lv));
  const h = NS.minClearFlight({ fromY: .8, fromZ: 12, toZ: -10, flight: .35, topspin: 21 });
  assert.ok(h > .35, 'un colpo troppo teso viene rallentato quanto basta per passare la rete');
});

// B18.2 passo 2 (D1 del rapporto B16): prima gli errori crescevano anche con la sola lunghezza dello scambio («gli scambi
// lunghi finiscono») e con angolo, velocità e pressione su una palla comoda. Ora la CPU sbaglia quando è in allungo, in
// corsa o sulla palla veloce; angolo e pressione aggravano solo la palla difficile; lo scambio lungo da solo non conta
test('skill gap: gli errori della CPU crescono con allungo, corsa e velocità; in Pro meno che in Casual; lo scambio lungo da solo non conta', () => {
  const c = NS.skillLevel('casual'), p = NS.skillLevel('pro');
  const e = (o, lv = c) => NS.cpuErrorChance({ angle: .2, speed: 16, pressure: 0, stretch: .2, running: 0, rally: 3, quality: 1, level: lv, ...o });
  assert.ok(e({ stretch: 1 }) > e({}) && e({ running: 1 }) > e({}) && e({ speed: 30 }) > e({}));
  assert.equal(e({ rally: 20 }), e({}), 'lo scambio lungo da solo non fa sbagliare');
  assert.equal(e({ angle: .9 }), e({}), 'l\'angolo da solo, con la CPU comoda sulla palla, non basta');
  assert.equal(e({ pressure: 2 }), e({}), 'la pressione da sola nemmeno');
  assert.ok(e({ stretch: 1, angle: .9 }) > e({ stretch: 1 }) && e({ stretch: 1, pressure: 2 }) > e({ stretch: 1 }));
  assert.ok(e({ stretch: 1, angle: .9, quality: .3, threat: .4 }) < e({ stretch: 1, angle: .9, threat: 1.1 }), 'una palla debole e fuori tempo mette meno in difficoltà');
  assert.ok(e({ shot: 'DROP', cpuDeep: true }) > e({}) && e({ shot: 'SMASH' }) > e({}));
  assert.ok(e({ stretch: 1, running: 1, speed: 28 }, p) < e({ stretch: 1, running: 1, speed: 28 }, c));
  assert.ok(e({}, p) < e({}, c) && e({}, c) <= .03, 'sulla palla comoda al massimo il 3%');
});

test('motore: finestra d\'impatto — lo swing in anticipo aspetta la palla a ogni livello, troppo in anticipo è a vuoto; allargata sulla palla lenta solo a rete', () => {
  // racchetta virtuale (natpf_impact.js): prima a Pro e Leggenda l'attesa era di 0,16 s e uno swing 0,29 s in anticipo
  // era un colpo a vuoto con la palla ancora lontana (sessione del 22/10). Ora si aspetta fino a IMPACT.early
  // playerZ: chi gioca; vz: velocità della palla; lead: s prima del punto d'impatto (0,35 m davanti); short: palla corta
  // rimbalzata con la caduta entro 6,4 m (la zona di rete della finestra allargata, come il colpo controllato)
  const run = (difficulty, { playerZ = 11.4, vz = 10, lead, short = false }) => {
    const realRandom = Math.random; Math.random = mulberry32(5);
    try {
      const e = createHeadlessEngine({ difficulty });
      e.startNewMatch({ showStartBanner: false });
      e.phase = 'RALLY'; e.ball.inPlay = true; e.ball.lastHitter = 'opponent';
      if (short){ e.ball.bounceCountOnCurrentSide = 1; e.ball.rallyStrokeCount = 4; e.ball.targetLanding.set(1.7, 0, 3); }
      e.player.pos.set(1, 0, playerZ); e.player.targetPos.copy(e.player.pos); e.player.vel.set(0, 0, 0);
      e.ball.pos.set(1.7, 1.0, playerZ - .35 - lead*vz); e.ball.vel.set(0, 0, vz);
      e._handleUserSwingInput({ source: 'test', speed: 1.2, dirX: .5 });
      for (let i = 0; i < 400 && e.ball.lastHitter === 'opponent' && e.phase === 'RALLY'; i++){ e.ball.vel.y = 0; e.step(1/120); }
      return { hitter: e.ball.lastHitter, hitZ: e.ball.lastHitter === 'player' ? e.natpfLastRacket?.timing : null };
    } finally { Math.random = realRandom; }
  };
  for (const difficulty of ['casual', 'pro', 'leggenda']){
    const held = run(difficulty, { lead: .265 });            // 0,27 s prima del punto d'impatto, da fondo campo
    assert.equal(held.hitter, 'player', difficulty);
    assert.ok(Math.abs(held.hitZ - .265) < .03, `${difficulty} ${held.hitZ}`);   // tempo vero dello swing, non quello dell'impatto
    assert.equal(run(difficulty, { lead: .705 }).hitter, 'opponent', difficulty);   // 0,7 s prima: a vuoto (IMPACT.early ≤ 0,5)
    // B17.4 (revisione): da fondo campo la finestra non si allarga sulla palla lenta (4,5 m/s): 0,65 s prima resta a vuoto
    // (con l'allargamento ×1,8 a tutti i livelli, 0,72–0,9 s, sarebbe stato giocato al posto del colpo vero)
    assert.equal(run(difficulty, { vz: 4.5, lead: .65 }).hitter, 'opponent', `${difficulty} fondo campo, palla lenta`);
    // a rete (4,95 m) sulla palla corta lenta la finestra è allargata di slowFactor 1,8 (0,72–0,9 s): 0,65 s prima si aspetta
    // la palla e si gioca con il tempo vero del gesto; 1,0 s prima è ancora a vuoto
    const net = run(difficulty, { playerZ: 4.95, vz: 4.5, lead: .65, short: true });
    assert.equal(net.hitter, 'player', `${difficulty} a rete`);
    assert.ok(Math.abs(net.hitZ - .65) < .03, `${difficulty} a rete ${net.hitZ}`);
    assert.equal(run(difficulty, { playerZ: 4.95, vz: 4.5, lead: 1.0, short: true }).hitter, 'opponent', `${difficulty} a rete, 1 s`);
  }
});

test('motore: col piatto girato a destra/sinistra la palla va a destra/sinistra', () => {
  for (const [dirX, sign] of [[.85, 1], [-.85, -1]]){
    const realRandom = Math.random; Math.random = mulberry32(9);
    try {
      const e = createHeadlessEngine({ difficulty: 'casual' });
      e.startNewMatch({ showStartBanner: false });
      e.phase = 'RALLY'; e.ball.inPlay = true; e.ball.lastHitter = 'opponent';
      e.player.pos.set(0, 0, 11.4); e.ball.pos.set(.3, 1.0, 11.0); e.ball.vel.set(0, 0, 14);
      assert.ok(e._attemptPlayerRallyStrike({ speed: 1.2, dirX, natpf: { aim: 'face' } }));
      assert.equal(Math.sign(e.ball.targetLanding.x), sign, `${dirX} → ${e.ball.targetLanding.x}`);
    } finally { Math.random = realRandom; }
  }
});

test('audit: nessuno scambio infinito, il giocatore preciso batte la CPU Casual e vince più dell’impreciso', () => {
  const precise = simulate({ profile: 'preciso', difficulty: 'casual', points: 60, seed: 3 });
  const sloppy = simulate({ profile: 'impreciso', difficulty: 'casual', points: 60, seed: 3 });
  assert.equal(precise.capped, 0); assert.equal(sloppy.capped, 0);
  assert.ok(precise.winPct > 70, `preciso ${precise.winPct}%`);
  assert.ok(precise.winPct > sloppy.winPct);
  assert.ok(precise.avgHits >= 3 && precise.avgHits <= 10, `colpi per punto ${precise.avgHits}`);
});
