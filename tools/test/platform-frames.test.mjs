// Piattaforma multisport · riferimenti, assi, mano e orientamento (site/js/platform/motion-frames.js).
// Verifica matematica delle trasformazioni (prompt §5.3) e confronto con le funzioni del tennis che restano com'erano.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  gyroToDevice, deviceToGyro, accelToDevice, forHand, mirrorPolar, mirrorAxial, cross, dot, len, sub, unit,
  playerBasis, toPlayer, fromPlayer, quatRotate, quatConj, integrateGyro, QI, createOrientationFilter, scoreGyroOrder, G,
} from '../../site/js/platform/motion-frames.js';
import { codeRotation, normalizeSample } from '../../site/js/tennis/motion-sign.js';
import { WINDOWS_2810 } from './session-28-10.data.mjs';
import { simulate, bell, rng } from './platform-sim.mjs';

const near = (a, b, eps = 1e-9, msg = '') => a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) <= eps, `${msg} ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`));
const angleDeg = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b)))))*180/Math.PI;

test('assi: gyroToDevice e deviceToGyro sono inverse per i due ordini', () => {
  const w = [11, -22, 33];
  for (const o of ['xyz', 'zxy']) near(gyroToDevice(deviceToGyro(w, o), o), w);
  assert.deepEqual(gyroToDevice([1, 2, 3], 'zxy'), [2, 3, 1]);
  assert.equal(gyroToDevice([1, 2], 'xyz'), null);
  assert.throws(() => gyroToDevice([1, 2, 3], 'abc'), RangeError);
});

test('assi: un campione di Chrome Android riordinato dal tennis («Corretti») dà lo stesso ω del dispositivo', () => {
  // motion-sign.codeRotation porta [x,y,z] di Chrome nell'«ordine del codice» [z,x,y]: letto come 'zxy' torna [x,y,z]
  const raw = [120.5, -48.2, 9.9];
  near(gyroToDevice(codeRotation(raw, 'chrome'), 'zxy'), gyroToDevice(raw, 'xyz'));
  // iPhone: il tennis gira solo il segno dell'accelerazione (normalizeSample con sign −1)
  const k = { t: 1, rot: [1, 2, 3], acc: [.1, .2, .3], accG: [0, -9.8, 0] }, n = normalizeSample(k, -1, 'w3c');
  near(accelToDevice(k.accG, -1), n.accG); near(accelToDevice(k.acc, -1), n.acc);
});

test('mano: la riflessione è esplicita, applicata due volte è l\'identità, e rispetta il prodotto vettoriale', () => {
  const r = rng(7), v = () => [r()*2 - 1, r()*2 - 1, r()*2 - 1];
  for (let i = 0; i < 50; i++){
    const a = v(), w = v();
    near(forHand(forHand(a, 'left', 'polar'), 'left', 'polar'), a);
    near(forHand(forHand(w, 'left', 'axial'), 'left', 'axial'), w);
    // la velocità di un punto (ω × r) di un gesto speculare è lo speculare della velocità: M(ω×r) = (−Mω)×(Mr)·(−1)…
    // cioè mirrorPolar(ω × r) = mirrorAxial(ω) × mirrorPolar(r): è la regola dei vettori assiali
    near(mirrorPolar(cross(w, a)), cross(mirrorAxial(w), mirrorPolar(a)), 1e-12);
  }
  // dritto del destrorso: rotazione attorno all'alto (+y) da destra a sinistra; il dritto del mancino gira al contrario
  assert.deepEqual(forHand([0, 300, 0], 'left', 'axial'), [0, -300, 0]);
  // il top spin (rotazione attorno all'asse destra-sinistra, x) è uguale per le due mani
  assert.deepEqual(forHand([250, 0, 0], 'left', 'axial'), [250, 0, 0]);
  assert.deepEqual(forHand([1, 2, 3], 'right', 'axial'), [1, 2, 3]);
  assert.throws(() => forHand([1, 2, 3], 'ambidestro'), RangeError);
});

test('giocatore: la base dalla posa neutra è ortonormale e destrorsa (destra, alto, indietro); avanti parallelo all\'alto = null', () => {
  const g = [0.29931459178254477, 0.9427317252129058, 0.14719942059378804].map(x => x*G);  // posa del 28/10 (profilo vero)
  const B = playerBasis(g);
  for (const [a, b] of [['right', 'up'], ['up', 'back'], ['right', 'back']]) assert.ok(Math.abs(dot(B[a], B[b])) < 1e-12);
  for (const k of ['right', 'up', 'back']) assert.ok(Math.abs(len(B[k]) - 1) < 1e-12);
  near(cross(B.right, B.up), B.back, 1e-12);
  near(B.forward, B.back.map(x => -x), 0);
  near(toPlayer(g, B), [0, len(g), 0], 1e-9);
  near(fromPlayer(toPlayer([3, -1, 2], B), B), [3, -1, 2], 1e-12);
  assert.equal(playerBasis([0, 0, 9.81], [0, 0, -1]), null);   // telefono steso: il dorso guarda in basso
});

test('giocatore: nella posa neutra (schermo verso chi gioca, cima in alto) P coincide con D e la destra è la destra', () => {
  // revisione del 29/11: la prima versione imponeva destra × alto = avanti e rovesciava la destra
  const B = playerBasis([0, 9.81, 0]);
  near(B.right, [1, 0, 0], 1e-12); near(B.up, [0, 1, 0], 1e-12); near(B.back, [0, 0, 1], 1e-12); near(B.forward, [0, 0, -1], 1e-12);
  // un'accelerazione verso la destra di chi gioca (+x del telefono) resta a destra
  near(toPlayer([3, 0, 0], B), [3, 0, 0], 1e-12);
  // telefono ruotato di 90° attorno alla verticale (schermo verso la destra di chi gioca): il dorso guarda a sinistra
  const R = playerBasis([0, 9.81, 0], [1, 0, 0]);
  near(R.right, [0, 0, 1], 1e-12);       // la destra di chi gioca è dove esce lo schermo
});

test('quaternioni: 90 °/s attorno a y per 1 s a 60 Hz portano z su x', () => {
  let q = [...QI];
  for (let i = 0; i < 60; i++) q = integrateGyro(q, [0, 90, 0], 1000/60);
  assert.ok(angleDeg(quatRotate(q, [0, 0, 1]), [1, 0, 0]) < .01);
});

test('quaternioni: l\'integrazione è nel riferimento del corpo (90° su x poi 90° su y ≠ ordine inverso)', () => {
  // nel riferimento del corpo q = qx ⊗ qy: z va su x; nell'ordine sbagliato (qy ⊗ qx) andrebbe su −y
  let q = [...QI];
  for (let i = 0; i < 60; i++) q = integrateGyro(q, [90, 0, 0], 1000/60);
  for (let i = 0; i < 60; i++) q = integrateGyro(q, [0, 90, 0], 1000/60);
  assert.ok(angleDeg(quatRotate(q, [0, 0, 1]), [1, 0, 0]) < .01, JSON.stringify(quatRotate(q, [0, 0, 1])));
});

test('orientamento: da un\'inclinazione sbagliata il filtro torna sulla gravità vera in meno di 3 s, telefono fermo', () => {
  const tilt = unit([.3, .94, .15]), f = createOrientationFilter();
  f.align([0, 1, 0]);      // partenza volutamente sbagliata (~20°)
  const err = () => angleDeg(quatRotate(quatConj(f.q), [0, 1, 0]), tilt);
  assert.ok(err() > 15);
  for (let i = 0; i <= 180; i++) f.feed({ t: 1000 + i*1000/60, gyro: [0, 0, 0], accel: [0, 0, 0], accelG: tilt.map(x => x*G) });
  assert.ok(err() < 2, `errore ${err().toFixed(2)}°`);
});

test('orientamento: durante un gesto veloce la gravità non corregge (solo integrazione), e la segue', () => {
  const frames = simulate({ durationMs: 800, omega: bell({ axis: [0, 0, 1], peakDps: 700, tp: 400, sigmaMs: 60 }) });
  const f = createOrientationFilter(); f.align(frames[0].accelG);
  let worst = 0;
  for (const k of frames){ f.feed(k); worst = Math.max(worst, angleDeg(quatRotate(quatConj(f.q), [0, 1, 0]), k.accelG)); }
  assert.ok(worst < 2, `errore massimo ${worst.toFixed(2)}°`);
});

test('ordine degli assi: sui dati sintetici l\'ordine giusto ha l\'errore più basso', () => {
  const frames = simulate({ durationMs: 1500, omega: t => [200*Math.sin(t/90), 150*Math.cos(t/70), 120*Math.sin(t/50)], gravity0: unit([.3, .9, .2]) });
  const rows = frames.map(k => ({ t: k.t, gyro: deviceToGyro(k.gyro, 'xyz'), gravity: sub(k.accelG, k.accel) }));
  const ok = scoreGyroOrder(rows, 'xyz'), bad = scoreGyroOrder(rows, 'zxy');
  assert.ok(ok.meanDeg < 1, `xyz ${ok.meanDeg}`);
  assert.ok(bad.meanDeg > 5*ok.meanDeg + 3, `zxy ${bad.meanDeg}`);
});

test('ordine degli assi: sui campioni VERI del 28/10 (Chrome Android) vince l\'ordine x,y,z, come trovato dal B74', () => {
  // conferma indipendente di docs/b74/verifica-assi.md con un altro metodo (gravità del sistema = accG − acc, 100 ms)
  let sumOk = 0, sumBad = 0;
  for (const [name, rows] of Object.entries(WINDOWS_2810)){
    const s = rows.map(r => ({ t: r[0], gyro: r.slice(1, 4), gravity: [r[7] - r[4], r[8] - r[5], r[9] - r[6]] }));
    const ok = scoreGyroOrder(s, 'xyz'), bad = scoreGyroOrder(s, 'zxy');
    assert.ok(ok.n > 40, name);
    assert.ok(ok.meanDeg < bad.meanDeg, `${name}: xyz ${ok.meanDeg.toFixed(1)}° contro zxy ${bad.meanDeg.toFixed(1)}°`);
    sumOk += ok.meanDeg; sumBad += bad.meanDeg;
  }
  assert.ok(sumBad - sumOk > 5*5, `in media ${(sumOk/5).toFixed(1)}° contro ${(sumBad/5).toFixed(1)}°`);
});
