// B77 · banco della regola «pallonetto da gesto forte» (docs/b77/riconoscimento.md §2).
//   node --import ./test/register.mjs scripts/audit/pallonetto-forte.mjs [cartella di una registrazione della diagnostica…]
// Con «Assi del giroscopio: Corretti» la salita della testa e il piano dello swing sono quelli veri, e la regola «testa che
// sale decisa + swing verticale» di natpf_stroke_intent.classifyStroke legge pallonetto un gesto che sale a qualunque forza.
// Qui il difetto si riproduce e si misura, prima e dopo la regola (INTENT.lobStrong), con i dati che ci sono:
//   • famiglia: il braccio simulato (test/arm-sim.mjs) fa gesti che salgono, dall'asse a 20° (dritto quasi orizzontale) a
//     80° (pallonetto), da 450 a 1400 °/s, con tre prese e i profili calibrato e semplice, sul telefono Android simulato
//     con la rotazione di Chrome e «Corretti» (test/phone-sim.mjs: order 'chrome', fix, axes);
//   • tutorial: il pallonetto della scheda (posa animata → sensori, test/pose-sensors.mjs) imitato da 0,7× a 1,6×: fino a
//     che velocità resta pallonetto con la regola (la specifica dei gesti chiede 0,8–1,25×);
//   • veri2810: i cinque gesti veri del 28/10 (tools/test/session-28-10.data.mjs) rigiocati nell'ordine corretto;
//   • con una o più cartelle di registrazioni della diagnostica estratte (eventi.jsonl, telefono-sensori.jsonl: non stanno
//     nel repository), gli stessi conti sui campioni veri rigiocati nell'ordine di prima e in quello corretto.
// «prima» = lettura senza la regola, «dopo» = con la regola (gli assi corretti). Solo numeri, niente dati di chi gioca.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSwingDetector } from '@natpf/tennis/swing-detect.js';
import { createFaceTracker } from '@natpf/tennis/face-tracker.js';
import { strokeShape } from '@natpf/tennis/stroke-shape.js';
import { codeRotation } from '@natpf/tennis/motion-sign.js';
import { swingMessage, parseSwingMessage } from '@natpf/tennis/swing-message.js';
import { simPhone } from '../../test/phone-sim.mjs';
import { photoGrip, grip, palmGrip, armSwing, STROKES } from '../../test/arm-sim.mjs';
import { readCard, calibratedPhone } from '../../test/pose-sensors.mjs';
import { gesturePose, gesturePlan } from '../../src/natpf/natpf_gesture_pose.js';
import { GRIP_STYLE } from '../../src/natpf/natpf_gesture_motion.js';
import { INTENT } from '../../src/natpf/natpf_stroke_intent.js';
import { natpfSwingToEngine, NORMAL_SHOTS, habitualRise, createRiseModel, createTypicalModel, powerRefs } from '../../src/natpf/natpf_phone_racket.js';
import { createLiftModel, createFaceModel, createAimModel, liftBaselineFromProfile, headBaselineFromProfile } from '../../src/natpf/natpf_gestures.js';
import { PROFILE_2810, WINDOWS_2810 } from '../../../tools/test/session-28-10.data.mjs';

export const ANDROID_CORRETTI = Object.freeze({ order: 'chrome', fix: true, axes: true });
const r2 = v => (Number.isFinite(v) ? +(+v).toFixed(2) : null);
// una lettura: il colpo senza la regola (prima) e con (dopo), con gli ingressi della classificazione
const riga = (extra, prima, dopo, s) => { const I = dopo.natpf.intent || {}; return { ...extra, prima: prima.natpf.shot, dopo: dopo.natpf.shot, typePower: r2(I.typePower), forza: r2(I.power), salita: r2(I.rise), piano: r2(Math.abs(I.plane)), abituale: r2(I.riseRef), picco: Math.round(s.peak) }; };

/* ---------- famiglia di gesti del braccio che salgono ---------- */
// asse di rotazione del braccio: 0° = verticale (dritto orizzontale), 90° = asse x (pallonetto puro: la mano sale davanti)
const asse = gradi => { const a = gradi*Math.PI/180; return [Math.sin(a), Math.cos(a), .08*Math.cos(a)]; };
export const PRESE = Object.freeze({ foto: p => photoGrip(p), 'pugno 30°': p => grip(p, { tilt: 30 }), 'palmo 65°': p => palmGrip(p, { tilt: 65 }) });
export const FAMIGLIA = Object.freeze({ gradi: [20, 35, 50, 65, 80], picchi: [450, 600, 750, 900, 1050, 1200, 1400] });
export function famiglia({ sim = ANDROID_CORRETTI, seed = 11 } = {}){
  const out = [];
  for (const [presa, impugna] of Object.entries(PRESE)) for (const profilo of ['calibrato', 'semplice']) for (const gradi of FAMIGLIA.gradi) for (const picco of FAMIGLIA.picchi){
    const p = simPhone({ seed, shape: true, ...sim }); impugna(p);
    if (profilo === 'semplice') p.skip(); else p.calibrate({ armGesture: w => armSwing(p, w === 'L' ? STROKES.dritto : STROKES.rovescio) });
    // tre dritti e tre rovesci normali prima: colpo tipico e salita abituale come in partita
    for (let i = 0; i < 3; i++) for (const g of [STROKES.dritto, STROKES.rovescio]){ const b = p.msgs.length; armSwing(p, g); p.rest(900, 4); for (const d of p.msgs.slice(b)) p.game(d); }
    const b = p.msgs.length;
    armSwing(p, { axis: asse(gradi), peak: picco, ms: 260, rc: [.45 - .15*gradi/90, -.5, -.25], wrist: 350*picco/650*(1 - gradi/90), wristAxis: [0, 0, -1] });
    p.rest(900, 4);
    const d = p.msgs.slice(b)[0]; if (!d) continue;
    const prima = p.game(d, { learn: false, fixed: false }), dopo = p.game(d, { learn: false, fixed: true });
    // (chiesto: il picco del gesto del braccio; picco: quello letto dal telefono, media mobile)
    out.push(riga({ presa, profilo, gradi, chiesto: picco }, prima.ev, dopo.ev, dopo.s));
  }
  return out;
}

/* ---------- il pallonetto del tutorial, a varie velocità ---------- */
const sorgente = g => ({ pose: (id, t, hand) => gesturePose(id, t, { hand, grip: g }), plan: id => gesturePlan(id, { grip: g }) });
export const VELOCITA = Object.freeze([.7, .8, .9, 1, 1.1, 1.2, 1.25, 1.3, 1.4, 1.5, 1.6]);
export function tutorial({ sim = ANDROID_CORRETTI, id = 'lob', prese = [GRIP_STYLE, 'palmo', 'martello'], velocita = VELOCITA } = {}){
  const out = [];
  for (const presa of prese) for (const cal of ['pose', 'arm']) for (const mano of ['right', 'left']) for (const v of velocita){
    const src = sorgente(presa), leggi = fixed => readCard(src, id, { hand: mano, cal, rate: v, fixed, phone: calibratedPhone(src, { hand: mano, cal, sim }) }).read[0];
    const prima = leggi(false), dopo = leggi(true); if (!prima || !dopo) continue;
    out.push(riga({ presa, cal, mano, velocita: v }, prima.ev, dopo.ev, dopo.s));
  }
  return out;
}

/* ---------- campioni veri: catena del telefono e del gioco ---------- */
const SEMPLICE = Object.freeze({ version: 4, automaticGesture: true, simple: true, hand: 'right', bias: [0, 0, 0], noise: 3, gravity: [0, 1, 0], axis: null, ref: 420, refs: null, refAngle: 30, on: 70, minPeak: 120, minAngle: 6 });
// campioni [{ t, rot, acc, accG }] nell'ordine del sensore (Chrome su Android) → colpi letti dal gioco, con i riferimenti che
// imparano come in partita (come test/phone-sim.mjs game). ordine: 'chrome' = «Corretti» (rotazione riordinata), 'w3c' =
// com'era. Il profilo calibrato porta asse e deriva nell'ordine del codice, come una calibrazione rifatta con quell'ordine
export function rigioca(campioni, profilo, { ordine = 'chrome', mano = 'right', expect = 0 } = {}){
  const prof = profilo.simple ? profilo : { ...profilo, axis: codeRotation(profilo.axis, ordine), bias: codeRotation(profilo.bias, ordine) };
  const det = createSwingDetector(), face = createFaceTracker({ quietHold: 400, relax: 2.5 }), out = [];
  const lifts = createLiftModel(liftBaselineFromProfile(prof) ?? 0), heads = createLiftModel(headBaselineFromProfile(prof, mano) ?? 0), faces = createFaceModel(), aims = createAimModel(), rises = createRiseModel(), typical = createTypicalModel();
  if (!prof.simple) for (const d of [1, -1]) aims.seed(d, prof.faceRef?.[d]?.heading);
  let seq = 0, segno = 1;
  det.on('swing', s0 => {
    if (face.ready){ s0.face = face.strokeFace(s0.peakT, s0.t - s0.dur); s0.head = face.headAt(s0.peakT, s0.axis); s0.shape = strokeShape(face.history(), face.up, { peakT: s0.peakT }); }
    const s = parseSwingMessage(JSON.parse(JSON.stringify(swingMessage(s0, { grip: 'upright', faceRef: det.profile.faceRef, rtt: 20, now: s0.t + 5, seq: ++seq }))), { at: 10, now: 10020 });
    if (!s.shape) return;
    const sg = s.absSign === -1 ? -1 : 1; if (sg !== segno){ segno = sg; aims.reset(); rises.reset(); faces.reset(); }
    const { ref, rawRef } = powerRefs(prof, typical.value, { seen: typical.seen, peak: s.peak }), riseRef = habitualRise(prof, s.dir, rises);
    const leggi = axesFixed => natpfSwingToEngine(s, { hand: mano, now: 10.02, liftBaseline: lifts.value, headBaseline: heads.value, faceCenter: faces.center(s.dir), aimModel: aims, ref, rawRef, riseRef, axesFixed });
    const prima = leggi(false), dopo = leggi(ordine === 'chrome');
    // i riferimenti imparano dalla lettura che il gioco fa davvero con quell'ordine
    if (NORMAL_SHOTS.has(dopo.natpf.shot)){ lifts.add(s.dir, s.lift); heads.add(s.dir, dopo.natpf.head); }
    faces.add(s.dir, s.face); aims.add(s.dir, s.heading); rises.learn(s.dir, s.shape.rise, dopo.natpf.intent); typical.learn(s.peak, dopo.natpf.intent);
    out.push(riga({}, prima, dopo, s));
  });
  det.setProfile(prof); det.run(); det.setContext('play'); det.setPrepMode(true); det.setExpect(expect);
  face.setRest(prof.gravity, det.profile.bias);
  for (const c of campioni){ const k = { t: c.t, rot: codeRotation(c.rot, ordine), acc: c.acc, accG: c.accG }; if (face.ready) face.feed(k); det.feed(k); }
  return out;
}
// i cinque gesti veri del 28/10 del repository (finestre di un secondo attorno al gesto), con il profilo della loro
// calibrazione rapida e con quello semplice (quello della fiera), nell'ordine corretto

export function veri2810({ ordine = 'chrome' } = {}){
  const out = [];
  for (const [profilo, P] of [['calibrato', PROFILE_2810], ['semplice', { ...SEMPLICE, gravity: PROFILE_2810.gravity }]]) for (const [finestra, righe] of Object.entries(WINDOWS_2810)){
    const campioni = righe.map(r => ({ t: 1000 + r[0], rot: r.slice(1, 4), acc: r.slice(4, 7), accG: r.slice(7, 10) }));
    // (verso atteso della palla −1, 0, +1, come le impronte dei gesti veri: il rilevatore decide anche con quello)
    for (const atteso of [-1, 0, 1]) for (const x of rigioca(campioni, P, { ordine, expect: atteso })) out.push({ finestra, profilo, atteso, ...x });
  }
  return out;
}
// una registrazione della diagnostica estratta in una cartella (fuori dal repository)
export function registrazione(dir, { ordine = 'chrome', semplice = false } = {}){
  const righe = f => fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').filter(Boolean).flatMap(l => { try { return [JSON.parse(l)]; } catch { return []; } });
  const P = righe('eventi.jsonl').filter(e => e.k === 'tel.profilo').at(-1); if (!P?.profilo) return [];
  const campioni = righe('telefono-sensori.jsonl').sort((a, b) => a.k - b.k).map(k => ({ t: k.k, rot: k.r, acc: k.a, accG: k.g }));
  return rigioca(campioni, semplice ? { ...SEMPLICE, hand: P.mano || 'right', gravity: P.profilo.gravity } : P.profilo, { ordine, mano: P.mano || 'right' });
}

/* ---------- conti ---------- */
// gesti, pallonetti prima e dopo la regola, pallonetti (prima) da gesto forte (forza per il tipo oltre la soglia), cambiati
export function banco(righe, soglia = INTENT.lobStrong){
  return { gesti: righe.length, pallonettiPrima: righe.filter(x => x.prima === 'lob').length, pallonettiDopo: righe.filter(x => x.dopo === 'lob').length,
    daForte: righe.filter(x => x.prima === 'lob' && x.typePower > soglia).length, cambiati: righe.filter(x => x.prima !== x.dopo).length };
}
export const FASCE = Object.freeze([[0, .3], [.3, .5], [.5, .62], [.62, .7], [.7, .8], [.8, 1.01]]);
// pallonetti (letti senza la regola) per fascia della forza per il tipo
export const perFascia = righe => FASCE.map(([a, b]) => ({ fascia: `${a.toFixed(2)}–${Math.min(1, b).toFixed(2)}`, gesti: righe.filter(x => x.typePower >= a && x.typePower < b).length, pallonetti: righe.filter(x => x.prima === 'lob' && x.typePower >= a && x.typePower < b).length }));

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)){
  const dirs = process.argv.slice(2), tab = righe => console.table(righe);
  console.log(`Regola «pallonetto da gesto forte»: soglia INTENT.lobStrong = ${INTENT.lobStrong} (forza per il tipo)\n`);
  const F = famiglia();
  console.log('1. Gesti del braccio che salgono, telefono Android simulato con «Corretti» (righe: inclinazione dell’asse; colonne: picco °/s; cella: colpo senza la regola → con la regola, forza per il tipo)');
  for (const presa of Object.keys(PRESE)) for (const profilo of ['calibrato', 'semplice']){
    console.log(`\n   presa ${presa} · profilo ${profilo}`);
    for (const gradi of FAMIGLIA.gradi) console.log(`   ${String(gradi).padStart(2)}°  ` + F.filter(x => x.presa === presa && x.profilo === profilo && x.gradi === gradi).map(x => `${x.prima === x.dopo ? x.prima.padEnd(13) : `${x.prima}→${x.dopo}`.padEnd(13)} ${x.typePower.toFixed(2)}`).join(' | '));
  }
  console.log('\n   conti:', JSON.stringify(banco(F))); tab(perFascia(F));
  const T = tutorial();
  console.log('\n2. Il pallonetto del tutorial imitato a varie velocità (forza per il tipo più alta tra prese, mani e calibrazioni; quante letture restano pallonetto con la regola)');
  tab(VELOCITA.map(v => { const R = T.filter(x => x.velocita === v); return { velocita: `×${v}`, letture: R.length, 'picco °/s (max)': Math.max(...R.map(x => x.picco)), 'forza per il tipo (max)': Math.max(...R.map(x => x.typePower)), 'pallonetto senza la regola': R.filter(x => x.prima === 'lob').length, 'pallonetto con la regola': R.filter(x => x.dopo === 'lob').length }; }));
  for (const ordine of ['w3c', 'chrome']){
    const V = veri2810({ ordine });
    console.log(`\n3. Gesti veri del 28/10, ordine ${ordine === 'chrome' ? 'corretto' : 'di prima'}: ${JSON.stringify(banco(V))}`);
    tab(V.map(x => ({ finestra: x.finestra, profilo: x.profilo, atteso: x.atteso, 'picco °/s': x.picco, 'forza tipo': x.typePower, salita: x.salita, piano: x.piano, abituale: x.abituale, prima: x.prima, dopo: x.dopo })));
  }
  if (dirs.length){
    console.log('\n4. Registrazioni vere della diagnostica (campioni rigiocati; fuori dal repository)');
    for (const semplice of [false, true]) for (const ordine of ['w3c', 'chrome']){
      const R = dirs.flatMap(d => registrazione(d, { ordine, semplice }));
      const tipi = R.reduce((m, x) => { m[x.dopo] = (m[x.dopo] || 0) + 1; return m; }, {});
      console.log(`\n   profilo ${semplice ? 'semplice' : 'calibrato'} · ordine ${ordine === 'chrome' ? 'corretto' : 'di prima'}: ${JSON.stringify(banco(R))} · tipi (dopo) ${JSON.stringify(tipi)}`);
      tab(perFascia(R));
    }
  }
}
