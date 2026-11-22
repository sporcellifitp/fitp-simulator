// Telefono simulato per i test del riconoscimento dei colpi: sensori a 60 Hz con orientamento fisicamente coerente (la
// gravità e l'accelerazione della mano ruotano con il telefono), stessa catena della pagina del telefono
// (site/js/tennis/racchetta.js: rilevatore, filtro d'orientamento, strokeFace e headAt prima del messaggio), calibrazione
// rapida vera, poi la mappatura del gioco con i riferimenti che si adattano ai colpi come in partita (natpf_phone_racket).
// I gesti si descrivono nel riferimento del campo, come si vedono da fuori: x a destra, y in alto, −z verso la rete.
// Serve a riprodurre le prese e i movimenti veri (video del 19/10: telefono in verticale nel pugno, inclinato in avanti,
// schermo girato di lato, pronazione del polso di 60–90° a fine dritto), non solo i gesti «da manuale».
import { createSwingDetector } from '@natpf/tennis/swing-detect.js';
import { createFaceTracker } from '@natpf/tennis/face-tracker.js';
import { createCalibration, calibrationPlan } from '@natpf/tennis/calibration.js';
import { swingMessage, parseSwingMessage } from '@natpf/tennis/swing-message.js';
import { strokeShape } from '@natpf/tennis/stroke-shape.js';
import { normalizeSample, rotOrderFor } from '@natpf/tennis/motion-sign.js';
import { natpfSwingToEngine, NORMAL_SHOTS, habitualRise, createRiseModel, createTypicalModel, powerRefs, profileTypical, teachesNormal, trialMark } from '../src/natpf/natpf_phone_racket.js';
import { createTrialLearner, phoneThresholds, signedSwing } from '../src/natpf/natpf_trial_learn.js';
import { trialThresholds } from '@natpf/tennis/phone-screen.js';
import { createLiftModel, createFaceModel, createAimModel, liftBaselineFromProfile, headBaselineFromProfile } from '../src/natpf/natpf_gestures.js';

export const G = 9.81, DT = 1000/60;
const qmul = (a, b) => [a[3]*b[0] + a[0]*b[3] + a[1]*b[2] - a[2]*b[1], a[3]*b[1] - a[0]*b[2] + a[1]*b[3] + a[2]*b[0], a[3]*b[2] + a[0]*b[1] - a[1]*b[0] + a[2]*b[3], a[3]*b[3] - a[0]*b[0] - a[1]*b[1] - a[2]*b[2]];
const qconj = q => [-q[0], -q[1], -q[2], q[3]];
const rotate = (q, v) => qmul(qmul(q, [v[0], v[1], v[2], 0]), qconj(q)).slice(0, 3);
const qaxis = (axis, deg) => { const h = deg*Math.PI/360, l = Math.hypot(...axis) || 1; return [axis[0]/l*Math.sin(h), axis[1]/l*Math.sin(h), axis[2]/l*Math.sin(h), Math.cos(h)]; };
// generatore deterministico (rumore della mano)
export function rng(seed = 1){ let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; }

// shape: anche la forma del colpo (stroke-shape.js), come la pagina del telefono di oggi; il computer legge allora
// l'intenzione dalla forma (natpf_stroke_intent.js). Senza: il telefono di prima, letto con la tabella dei segnali.
// habitual: false per leggere la forma senza la salita abituale della calibrazione (solo per i confronti)
// ios: accelerazione con il segno di Safari su iPhone (opposto ad Android, motion-sign.js); fix: la pagina del telefono
// la riporta al segno di Android (normalizeSample), come racchetta.js
// makeAim: fabbrica del centro della mira (predefinita createAimModel; il banco scripts/audit/colpi.mjs ci prova dei candidati)
// B74 (docs/b74/assi-giroscopio.md): order 'chrome' = il telefono manda la rotazione come Chrome su Android e l'app NATPF
// Racchetta (α attorno a x, β attorno a y, γ attorno a z); di base 'w3c' (α attorno a z), come prima. axes: voce dello
// staff «Assi del giroscopio: Corretti» (dal B77 di base nel gioco; qui spenta di base: il telefono simulato di sempre manda
// già la rotazione nell'ordine del codice); con fix la pagina del telefono riordina allora la rotazione dei
// telefoni Android (normalizeSample con motion-sign.rotOrderFor), come racchetta.js. Telefono Android, iPhone con ios.
// B77: axesFixed = quello che la pagina dice al computer con il messaggio «dev» (ax 1: riordina); il computer legge allora
// i colpi con la regola «pallonetto da gesto forte» (game: opzione fixed, di base axesFixed)
export const SIM_UA = Object.freeze({ android: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36', iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
export function simPhone({ hand = 'right', seed = 7, shape = false, habitual = true, calibrationHeading = true, ios = false, fix = false, makeAim = createAimModel, order = 'w3c', axes = false } = {}){
  const rotOrder = rotOrderFor(axes, { ua: ios ? SIM_UA.iphone : SIM_UA.android }), axesFixed = !!fix && rotOrder === 'chrome';
  const det = createSwingDetector(), face = createFaceTracker({ quietHold: 400, relax: 2.5 });
  const cal = createCalibration(det), R = rng(seed);
  det.on('status', s => { if (s.s === 'still-ok') face.setRest(s.gravity, det.profile.bias); });
  // come racchetta.js: piatto e verso del piatto all'impatto prima del messaggio
  det.on('swing', s => { if (face.ready){ s.face = face.strokeFace(s.peakT, s.t - s.dur); s.head = face.headAt(s.peakT, s.axis); if (shape) s.shape = strokeShape(face.history(), face.up, { peakT: s.peakT }); } });
  const msgs = [];
  let t = 0, seq = 0, ready = false, q = [0, 0, 0, 1];
  det.on('swing', s => { if (ready) msgs.push(JSON.parse(JSON.stringify(swingMessage(s, { grip: 'upright', faceRef: det.profile.faceRef, rtt: 20, now: s.t + 5, seq: ++seq })))); });
  // un campione: velocità di rotazione nel riferimento del campo (°/s) e accelerazione della mano (m/s², campo)
  const sampleWorld = (wWorld, acc = [0, 0, 0]) => {
    const wr = wWorld.map(v => v*Math.PI/180), th = Math.hypot(...wr)*DT/1000;
    // rotazione nel riferimento del telefono (quella che misura il giroscopio)
    const wd = rotate(qconj(q), wr);
    if (th > 1e-9) q = qmul(qaxis(wr, th*180/Math.PI), q);
    const g = rotate(qconj(q), [0, G, 0]), a = rotate(qconj(q), acc);
    // ordine del W3C: α(z), β(x), γ(y); B74: con order 'chrome' quello di Chrome su Android, α(x), β(y), γ(z)
    const rot = (order === 'chrome' ? [wd[0], wd[1], wd[2]] : [wd[2], wd[0], wd[1]]).map(v => v*180/Math.PI);
    let k = { t, rot, acc: a, accG: [g[0] + a[0], g[1] + a[1], g[2] + a[2]] };
    if (ios) k = { ...k, acc: k.acc.map(v => -v), accG: k.accG.map(v => -v) };
    if (fix) k = normalizeSample(k, ios ? -1 : 1, rotOrder);
    if (face.ready) face.feed(k);
    det.feed(k); if (cal.state.step !== 'done' && cal.state.step !== 'idle') cal.tick(t, k);
    t += DT;
  };
  const jitter = amp => [0, 1, 2].map(() => (R() - .5)*2*amp);
  // fermo, con il tremolio della mano vera (°/s)
  const rest = (ms, tremor = 0) => { for (const end = t + ms; t < end;) sampleWorld(jitter(tremor)); };
  // porta il telefono in una posa (gradi attorno a un asse del campo) lentamente, sotto la soglia dei colpi
  const pose = (axis, deg, rate = 60) => { const n = Math.max(1, Math.round(Math.abs(deg)/rate*1000/DT)), w = Math.sign(deg)*rate; const l = Math.hypot(...axis); for (let i = 0; i < n; i++) sampleWorld(axis.map(a => a/l*w)); };
  // colpo: rotazione a campana attorno a «axis» (campo) con picco «peak» °/s in «ms», più una rotazione del polso
  // (pronazione) attorno a «wristAxis» che cresce nella seconda metà, più l'accelerazione della mano (campo): spinta nel
  // verso del colpo (push, avanti) e verso l'alto/basso (vy) nella prima metà, frenata nella seconda. back: apertura
  // lenta prima e rientro dopo, come una mano vera.
  // torna lentamente (90 °/s) a un orientamento: la mano che rientra nella sua posa «pronto»
  const returnTo = (target, rate = 90) => {
    const d = qmul(target, qconj(q)), w = Math.max(-1, Math.min(1, d[3]*(d[3] < 0 ? -1 : 1))), ang = 2*Math.acos(w)*180/Math.PI;
    if (ang < .05) return;
    const ax = d[3] < 0 ? [-d[0], -d[1], -d[2]] : [d[0], d[1], d[2]];
    pose(ax, ang, rate);
  };
  const swing = ({ axis = [0, 1, 0], peak = 700, ms = 260, wrist = 0, wristAxis = [0, 0, -1], vy = 0, push = 4, tremor = 0, back = true } = {}) => {
    const n = Math.round(ms/DT), travel = peak*ms/1000*.5, l = Math.hypot(...axis), wl = Math.hypot(...wristAxis);
    const start = q.slice();
    if (back) pose(axis, -travel/2, 90);
    for (let i = 0; i <= n; i++){
      const u = i/n, w = peak*Math.sin(Math.PI*u)**2, pr = wrist*Math.sin(Math.PI*Math.min(1, u*1.4 - .2 > 0 ? u*1.4 - .2 : 0))**2;
      const ww = axis.map(a => a/l*w).map((v, j) => v + wristAxis[j]/wl*pr + jitter(tremor)[j]);
      sampleWorld(ww, [0, vy*Math.sin(2*Math.PI*u), -push*Math.sin(Math.PI*u)]);
    }
    // rientro: la mano torna al centro e il polso torna nella posa di prima (la pronazione non si accumula)
    if (back){ rest(120, tremor); returnTo(start); }
  };
  // calibrazione rapida vera: i gesti del percorso rapido della mano (calibrationPlan: prima il dritto); opzioni del gesto (peak, ms, wrist,
  // tremor…) come in swing.
  // soft: restituisce l'esito invece di fermarsi (per le prove con prese e gesti diversi)
  // armGesture(w): il gesto della calibrazione fatto da fuori (braccio simulato, test/arm-sim.mjs), w = 'L' o 'R'
  const calibrate = ({ soft = false, rest: pause = 500, tremor = 0, armGesture = null, ...gesture } = {}) => {
    const events = []; const off = cal.on(e => events.push(e));
    cal.start({ quick: true, hand }); rest(800, tremor);
    for (const w of calibrationPlan({ quick: true, hand })){ if (armGesture) armGesture(w); else swing({ axis: [0, w === 'L' ? 1 : -1, 0], tremor, ...gesture }); rest(pause, tremor); }
    const ok = cal.state.step === 'review' && !!cal.state.result?.pass;
    if (!ok && !soft) throw new Error('calibrazione non riuscita: ' + JSON.stringify(cal.state.result));
    if (ok){ cal.confirm(); ready = true; rest(600, tremor); }
    void off;
    return { ok, step: cal.state.step, result: cal.state.result, attempts: events.filter(e => e.kind === 'attempt').map(e => ({ want: e.want, dir: e.dir, ok: e.ok, why: e.why, peak: Math.round(e.peak) })) };
  };
  // «Salta» durante la calibrazione: profilo semplice (niente colpo tipico né salita abituale), si gioca subito
  const skip = ({ tremor = 0 } = {}) => { cal.start({ quick: true, hand }); rest(800, tremor); const p = cal.skip(); ready = true; rest(600, tremor); return p; };
  // sul computer: come NatpfPhoneRacket._onSwing, con i riferimenti che si adattano ai colpi della partita
  // (learned: profilo imparato dagli scambi di prova, B28: sul computer sostituisce quello semplice del telefono)
  let learned = null, trial = null, phoneSign = 1;
  // legacyMark (B71, solo per i confronti): i colpi di prova contano come prima del B71 (solo top spin e piatto)
  let legacyMark = false;
  const learner = createTrialLearner();
  const prof = () => learned || det.profile;
  const lifts = { model: null }, heads = { model: null }, faces = createFaceModel(), aims = makeAim(), rises = createRiseModel(), typical = createTypicalModel();
  cal.on(e => {
    if (e.kind !== 'done') return;
    // come NatpfPhoneRacket._onCal (done): profilo nuovo, riferimenti da capo
    learned = null; learner.reset(); lifts.model = null; heads.model = null; faces.reset(); rises.reset(); typical.reset();
    aims.reset();
    // false riproduce i telefoni precedenti, il cui profilo non contiene l'heading assoluto.
    if (calibrationHeading && !e.profile?.simple) for (const dir of [1, -1]) aims.seed(dir, e.profile?.faceRef?.[dir]?.heading);
  });
  // rally: colpo nello scambio (impara il colpo tipico, riferimento della forza dal terzo colpo come nel gioco)
  // own: prototipi dei propri gesti (pallonetto e palla corta degli esercizi, natpf_phone_racket.ownShapes)
  // expect: gesto speciale chiesto da un esercizio («lob», «drop»): come nel gioco, non insegna il colpo normale
  // learn: false legge il colpo senza che insegni niente ai riferimenti (banchi: la stessa variante letta più volte)
  // aimFull: gradi della mira piena (sensibilità della mira dello staff, B16); null = la base (17°)
  // fixed (B77): il computer sa che il telefono riordina gli assi (NatpfPhoneRacket.axesFixed); di base quello che dice il telefono
  const game = (d, { ballHigh = false, rally = true, own = null, expect = null, learn = true, aimFull = null, fixed = axesFixed } = {}) => {
    lifts.model ||= createLiftModel(liftBaselineFromProfile(prof()) ?? 0);
    heads.model ||= createLiftModel(headBaselineFromProfile(prof(), hand) ?? 0);
    let s = parseSwingMessage(d, { at: 10, now: 10020 });
    // scambi di prova (B28): il verso vota prima della lettura, poi il colpo si legge con il verso corretto
    const probe = learn && trial && trial.want ? trial.ball : null;
    if (probe != null) learner.vote({ ball: probe, want: trial.want, s });
    s = signedSwing(s, learner.sign);
    // come NatpfPhoneRacket._onSwing (B35a): il telefono ha girato da sé verso e piatto, i riferimenti per verso ripartono
    const ps = s.absSign === -1 ? -1 : 1; if (ps !== phoneSign){ phoneSign = ps; aims.reset(); rises.reset(); faces.reset(); }
    const p = prof(), { ref, rawRef } = powerRefs(p, typical.value, { seen: typical.seen, peak: s.peak });
    const ev = natpfSwingToEngine(s, { hand, now: 10.02, ballHigh, liftBaseline: lifts.model.value, headBaseline: heads.model.value, faceCenter: faces.center(s.dir), aimModel: aims, ref, rawRef, riseRef: habitual ? habitualRise(p, s.dir, rises) : null, own: typeof own === 'function' ? own(s, habitual ? habitualRise(p, s.dir, rises) : null) : own, aimFull, axesFixed: !!fixed });
    // come NatpfPhoneRacket._onSwing: colpo tipico di prima di questo colpo (il motore decide così se il gesto è debole)
    ev.natpf.typical = typical.value ?? profileTypical(p); if (Number.isFinite(s.peak) && !Number.isFinite(ev.natpf.peak)) ev.natpf.peak = s.peak;
    if (!learn) return { s, ev };
    if (probe != null) learner.mark(probe, legacyMark ? teachesNormal(ev, { rally, expect }) : trialMark(ev, { rally, expect }));   // B71: ogni colpo non debole conta
    if (!expect && NORMAL_SHOTS.has(ev.natpf.shot)){ lifts.model.add(s.dir, s.lift); heads.model.add(s.dir, ev.natpf.head); }
    if (!expect){ faces.add(s.dir, s.face); aims.add(s.dir, s.heading); }
    if (!expect) rises.learn(s.dir, s.shape?.rise, ev.natpf.intent);
    if (rally && !expect) typical.learn(s.peak, ev.natpf.intent);
    return { s, ev };
  };
  /* ---------- calibrazione giocando (B28), come NatpfPhoneRacket ---------- */
  // freshPlayer: il telefono riparte dal profilo semplice (cal + skip senza pausa: azzera i colpi giocati e il segno sul
  // telefono; la fine della calibrazione azzera i riferimenti sul computer)
  const fresh = ({ tremor = 0 } = {}) => { cal.start({ quick: true, hand }); const p = cal.skip(); ready = true; rest(600, tremor); return p; };
  // (negli scambi di prova il telefono non vota il segno: racchetta.js, messaggio ph con tr)
  const beginTrial = o => { fresh(o); learner.reset(); trial = { ball: 0, want: 0 }; det.setSignVote(false); };
  // palla nuova: want = +1 alla destra di chi gioca, −1 alla sinistra
  const trialBall = (want = 0) => { if (trial){ trial.ball++; trial.want = want; } };
  const endTrial = () => {
    if (!trial) return null;
    trial = null; det.setSignVote(true);
    const level = learner.level(), L = learner.profile(det.profile), counts = learner.counts(hand);
    if (L){
      learned = L;
      aims.reset(); for (const dir of [1, -1]) aims.seed(dir, L.faceRef?.[dir]?.heading, { trusted: true });
      rises.reset(); faces.reset(); lifts.model = null; heads.model = null;
      // soglie al telefono (messaggio pf, pagina del telefono dal B28)
      const th = trialThresholds(phoneThresholds(L, L.noise) || {});
      if (th && det.profile.simple) det.setThresholds(th);
    } else if (learner.flips){ aims.reset(); rises.reset(); faces.reset(); }
    return { level, n: { forehand: counts.forehand, backhand: counts.backhand }, sign: learner.sign, ref: L?.ref ?? null, votes: learner.votes };
  };
  return { det, face, cal, msgs, rest, pose, swing, calibrate, skip, game, sampleWorld, fresh, beginTrial, trialBall, endTrial, learner, get profile(){ return prof(); },
    set legacyMark(v){ legacyMark = !!v; }, get legacyMark(){ return legacyMark; },
    models: { aims, typical, rises }, get t(){ return t; }, get q(){ return q; }, axesFixed };
}
