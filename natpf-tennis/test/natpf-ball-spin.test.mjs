// B82.1 · spin visibile sulla palla (natpf_ball_spin.js): il top gira in avanti, il tagliato all'indietro, il piatto
// lento; mai oltre 60° a fotogramma; palla ferma senza velocità. Solo disegno: la fisica resta identica.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BALL_SPIN, spinKind, spinRates, spinAxis, ballSpinVisual, spinStep } from '../src/natpf/natpf_ball_spin.js';
import { frameOf, sampleAt } from '../src/natpf/natpf_replay.js';

const DEG = 180/Math.PI;
// velocità del punto più alto della palla (raggio 1) con la rotazione data: ω × su
const topPointVel = v => { const w = new THREE.Vector3(v.x, v.y, v.z).multiplyScalar(v.omega); return w.cross(new THREE.Vector3(0, 1, 0)); };
const DIRS = [[0, -1], [0, 1], [1, 0], [-1, 0], [.6, -.8], [-.28, .96], [.15, -.99]];

test('spin visibile: il tipo del colpo sceglie quanto gira, il segno dello spin il verso', () => {
  assert.equal(spinKind('TOPSPIN', 18), 'top');
  assert.equal(spinKind('LOB', 5), 'top');
  assert.equal(spinKind('SLICE', -6.5), 'slice');
  assert.equal(spinKind('DROP', -3), 'slice');
  assert.equal(spinKind('TOPSPIN', -5), 'slice');          // spin negativo: all'indietro comunque
  for (const t of ['FLAT', 'POWER', 'SMASH', 'flat']) assert.equal(spinKind(t, 12), 'flat');
  const top = spinRates(18, 0, 'TOPSPIN'), cut = spinRates(-6.5, 0, 'SLICE'), flat = spinRates(12, 0, 'FLAT'), drop = spinRates(-3, 0, 'DROP');
  assert.ok(top.top > 3.5 && top.top <= BALL_SPIN.maxRev, `top ${top.top} giri/s`);
  assert.ok(cut.top < -3 && cut.top >= -BALL_SPIN.maxRev, `tagliato ${cut.top} giri/s`);
  assert.ok(drop.top < -2, `palla corta ${drop.top} giri/s`);
  assert.ok(flat.top > 0 && flat.top < 1.5, `piatto ${flat.top} giri/s: quasi fermo`);
  // proporzionale all'intensità: più top → più giri, fino al limite
  assert.ok(spinRates(26, 0, 'TOPSPIN').top > spinRates(15, 0, 'TOPSPIN').top);
  assert.ok(spinRates(-8, 0, 'SLICE').top < spinRates(-4, 0, 'SLICE').top);
  assert.equal(spinRates(500, 0, 'TOPSPIN').top, BALL_SPIN.maxRev);
  assert.equal(spinRates(0, 0, 'TOPSPIN').top, 0);
  assert.equal(spinRates(NaN, undefined, null).top, 0);
});

test('spin visibile: top in avanti e tagliato all’indietro rispetto alla direzione del volo, in ogni direzione', () => {
  for (const [dx, dz] of DIRS){
    const v = 20, top = ballSpinVisual(18, 0, 'TOPSPIN', dx*v, dz*v), up = topPointVel(top);
    const along = up.x*dx + up.z*dz;
    assert.ok(along > 0, `top verso (${dx}, ${dz}): la parte alta della palla va avanti (${along.toFixed(2)})`);
    assert.ok(Math.abs(top.y) < 1e-9, 'senza spin laterale l’asse è orizzontale');
    assert.ok(Math.abs(top.x*dx + top.z*dz) < 1e-9, 'asse perpendicolare al volo');
    const cut = ballSpinVisual(-6.5, 0, 'SLICE', dx*v, dz*v), upc = topPointVel(cut);
    assert.ok(upc.x*dx + upc.z*dz < 0, `tagliato verso (${dx}, ${dz}): la parte alta della palla va indietro`);
    const flat = ballSpinVisual(12, 0, 'FLAT', dx*v, dz*v);
    assert.ok(flat.omega < top.omega/3, `piatto ${flat.omega.toFixed(1)} rad/s contro top ${top.omega.toFixed(1)}`);
  }
  // il verso del disegno è quello dell'effetto Magnus del motore: ω × v spinge in basso il top, in alto il tagliato
  const v = new THREE.Vector3(1, 0, -20), t = ballSpinVisual(18, 0, 'TOPSPIN', v.x, v.z), c = ballSpinVisual(-6.5, 0, 'SLICE', v.x, v.z);
  assert.ok(new THREE.Vector3(t.x, t.y, t.z).cross(v).y < 0 && new THREE.Vector3(c.x, c.y, c.z).cross(v).y > 0);
});

test('spin visibile: lo spin laterale gira attorno alla verticale, con il verso della curva del motore', () => {
  // motore: vel.x += spin.y·0,12·dt → spin.y > 0 curva verso x positive; ω × v deve avere x dello stesso segno
  for (const sy of [6, -6]) for (const v of [new THREE.Vector3(0, 0, -18), new THREE.Vector3(2, 0, 18)]){
    const r = ballSpinVisual(0, sy, 'TOPSPIN', v.x, v.z);
    assert.ok(Math.abs(Math.abs(r.y) - 1) < 1e-9, 'solo laterale: asse verticale');
    assert.equal(Math.sign(new THREE.Vector3(r.x, r.y, r.z).cross(v).x), Math.sign(sy));
  }
  const both = ballSpinVisual(14, 6, 'TOPSPIN', 0, -18);
  assert.ok(Math.abs(both.y) > .1 && Math.abs(both.y) < .9 && Math.abs(Math.hypot(both.x, both.y, both.z) - 1) < 1e-9, 'servizio top + slice: asse inclinato, unitario');
  assert.ok(both.omega <= BALL_SPIN.maxRev*2*Math.PI + 1e-9);
});

test('spin visibile: mai oltre 60° a fotogramma (niente «ruota che gira al contrario»), anche a 30 fps', () => {
  assert.ok(BALL_SPIN.maxStep*DEG < 60);
  assert.ok(BALL_SPIN.maxRev*360/60 < 60, `${BALL_SPIN.maxRev} giri/s = ${(BALL_SPIN.maxRev*6).toFixed(0)}° a fotogramma a 60 fps`);
  for (const sx of [-40, -6.5, -3, 5, 12, 18, 26, 40, 1e6]) for (const type of ['TOPSPIN', 'SLICE', 'FLAT', 'LOB', 'DROP', 'SMASH'])
    for (const sy of [0, 6, -40]){
      const r = ballSpinVisual(sx, sy, type, 3, -30);
      for (const dt of [1/120, 1/60, 1/30, .08, 1]) assert.ok(spinStep(r.omega, dt)*DEG < 60, `${type} ${sx}/${sy} a ${dt} s: ${(spinStep(r.omega, dt)*DEG).toFixed(1)}°`);
    }
  // a 60 fps il top carico resta sotto il limite senza tagli (la velocità è quella disegnata davvero)
  const top = ballSpinVisual(26, 0, 'TOPSPIN', 0, -25);
  assert.ok(Math.abs(spinStep(top.omega, 1/60) - top.omega/60) < 1e-12);
  assert.equal(spinStep(top.omega, 0), 0); assert.equal(spinStep(top.omega, -1), 0); assert.equal(spinStep(NaN, 1/60), 0);
});

test('spin visibile: palla ferma o senza velocità orizzontale → non gira', () => {
  for (const [vx, vz] of [[0, 0], [.1, -.2], [NaN, 0], [undefined, undefined]]) assert.equal(ballSpinVisual(18, 4, 'TOPSPIN', vx, vz).omega, 0);
  assert.equal(ballSpinVisual(0, 0, 'TOPSPIN', 0, -20).omega, 0, 'spin zero: ferma');
  assert.equal(spinAxis(null, 0, -20).omega, 0);
  // il risultato si riusa: lo stesso oggetto, niente oggetti nuovi a ogni fotogramma
  const out = { x: 0, y: 0, z: 0, omega: 0 };
  assert.equal(ballSpinVisual(18, 0, 'TOPSPIN', 0, -20, out), out);
  assert.ok(out.omega > 0);
});

// motore senza disegno con una palla «disegnata» (Object3D): la rotazione segue lo spin del colpo e non cambia la fisica
async function engineWithBall(){
  const { createHeadlessEngine, mulberry32 } = await import('../scripts/audit/headless-engine.mjs');
  const e = createHeadlessEngine({ difficulty: 'pro' }); e.startNewMatch({ showStartBanner: false });
  e.autoPlayMode = false; e.userHasInteracted = true;
  return { e, mulberry32 };
}
const fly = (e, { from, to, spin, type, flight = 1.05 }) => {
  e.phase = 'RALLY'; Object.assign(e.ball, { inPlay: true, lastHitter: from[2] < 0 ? 'opponent' : 'player', bounceCountOnCurrentSide: 0, rallyStrokeCount: 1, shotType: type });
  e.ball.pos.set(...from); e._launchBallToTarget(e.ball.pos, new THREE.Vector3(...to), flight, { topspin: spin });
};
// spostamento, nel verso del volo, del punto più alto della palla dopo un fotogramma
const frameTurn = (e, dt = 1/60) => {
  const m = e.ball.mesh, q0 = m.quaternion.clone();
  e.step(dt); e._natpfBallSpinFrame(dt);
  const dq = m.quaternion.clone().multiply(q0.invert()), up = new THREE.Vector3(0, 1, 0).applyQuaternion(dq), h = Math.hypot(e.ball.vel.x, e.ball.vel.z);
  return { along: (up.x*e.ball.vel.x + up.z*e.ball.vel.z)/h, angle: 2*Math.acos(Math.min(1, Math.abs(dq.w)))*DEG };
};

test('spin visibile nel motore: top avanti e tagliato indietro, anche dopo il rimbalzo; ferma fuori dallo scambio', async () => {
  const { e } = await engineWithBall();
  e.ball.mesh = new THREE.Object3D();
  for (const [type, spin, sign] of [['TOPSPIN', 18, 1], ['SLICE', -6.5, -1], ['TOPSPIN', 14, 1]]){
    fly(e, { from: [-.5, 1, -11], to: [1.2, 0, 8.4], spin, type });
    let before = 0, after = 0, maxDeg = 0, frames = 0;
    for (let k = 0; k < 90 && e.ball.inPlay && e.phase === 'RALLY'; k++){
      const bounced = e.ball.bounceCountOnCurrentSide > 0, r = frameTurn(e);
      if (!e.ball.inPlay) break;
      maxDeg = Math.max(maxDeg, r.angle); frames++;
      if (Math.sign(r.along) === sign) bounced ? after++ : before++;
      else assert.fail(`${type} ${spin}: verso sbagliato al fotogramma ${k} (${r.along.toFixed(3)})`);
    }
    assert.ok(before > 20, `${type}: ${before} fotogrammi in volo nel verso giusto`);
    assert.ok(after > 3, `${type}: ${after} fotogrammi dopo il rimbalzo nel verso giusto`);
    assert.ok(maxDeg < 60, `${type}: al massimo ${maxDeg.toFixed(1)}° a fotogramma`);
  }
  // fuori dallo scambio (pausa tra i punti) la palla non gira
  e.phase = 'POINT_OVER'; e.ball.inPlay = false; const q = e.ball.mesh.quaternion.clone();
  e._natpfBallSpinFrame(1/60); assert.ok(e.ball.mesh.quaternion.equals(q));
  // fermo del colpo (tempo della fisica 0): ferma
  fly(e, { from: [-.5, 1, -11], to: [1.2, 0, 8.4], spin: 18, type: 'TOPSPIN' }); const q2 = e.ball.mesh.quaternion.clone();
  e._natpfBallSpinFrame(0); assert.ok(e.ball.mesh.quaternion.equals(q2));
});

test('spin visibile nel motore: la fisica è identica con e senza la palla che gira', async () => {
  const run = async withMesh => {
    const { e, mulberry32 } = await engineWithBall();
    // la palla prima del generatore fisso: Object3D usa Math.random per il suo uuid
    if (withMesh) e.ball.mesh = new THREE.Object3D();
    const real = Math.random; Math.random = mulberry32(7);
    const trace = [];
    try {
      e.score.server = 'opponent'; e._setupPointServe({ showBanner: false });
      for (let k = 0; k < 120*8; k++){
        e.step(1/120); withMesh && k % 2 && e._natpfBallSpinFrame(1/60);
        if (k % 12 === 0) trace.push([e.phase, ...e.ball.pos.toArray().map(v => +v.toFixed(6)), ...e.ball.vel.toArray().map(v => +v.toFixed(6)), e.ball.spin.x]);
      }
    } finally { Math.random = real; }
    return trace;
  };
  const a = await run(false), b = await run(true), c = await run(false);
  assert.deepEqual(c, a, 'stessa simulazione due volte');
  assert.deepEqual(b, a);
  assert.ok(a.some(r => r[0] === 'RALLY'), 'c’è stato uno scambio');
});

test('spin visibile nella moviola: lo spin si registra e la palla rivista gira nello stesso verso', async () => {
  const { e } = await engineWithBall();
  const f = frameOf({ phase: 'RALLY', ball: { pos: new THREE.Vector3(0, 1, 0), inPlay: true, spin: new THREE.Vector3(-6.5, 0, 0), shotType: 'SLICE' } }, 0);
  assert.ok(f.b[4] < -3 && f.b[5] === 0, `tagliato registrato: ${f.b}`);
  const g = frameOf({ phase: 'POINT_OVER', ball: { pos: new THREE.Vector3(0, 1, 0), inPlay: false, spin: new THREE.Vector3(18, 0, 0) } }, 0);
  assert.deepEqual(g.b.slice(4), [0, 0], 'palla non in gioco: niente spin');
  // registrazioni di prima (4 numeri per la palla): spin 0, nessun errore
  assert.deepEqual(sampleAt([{ t: 0, b: [0, 1, 0, 1], a: {} }, { t: 1, b: [0, 1, 2, 1], a: {} }], .5).b.slice(4), [0, 0]);
  // un punto vero: top della CPU verso chi gioca, registrato, poi rivisto
  e.ball.mesh = new THREE.Object3D();
  e.natpfReplay.cur = { frames: [], t: 0, ended: null, count: {} };
  fly(e, { from: [-.5, 1, -11], to: [1.2, 0, 8.4], spin: 18, type: 'TOPSPIN' });
  for (let k = 0; k < 240 && e.ball.inPlay; k++) e.step(1/120);
  e.phase = 'POINT_OVER'; for (let k = 0; k < 150; k++) e.step(1/120);
  assert.ok(e.natpfReplay.available, 'punto registrato');
  assert.ok(e.natpfReplay.last.frames.some(fr => fr.b[4] > 3), 'top registrato');
  e._enterInstantReplayState({ persistent: false });
  assert.ok(e.natpfReplay.playing);
  let fwd = 0, back = 0;
  for (let k = 0; k < 60; k++){
    const m = e.ball.mesh, q0 = m.quaternion.clone(), p0 = e.ball.pos.clone(), dt = 1/60*e.natpfReplay.speed;
    e.step(dt); e._natpfBallSpinFrame(dt);
    const d = e.ball.pos.clone().sub(p0); d.y = 0; if (d.length() < 1e-4) continue;
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(m.quaternion.clone().multiply(q0.invert()));
    const along = up.dot(d.normalize()); along > 1e-6 ? fwd++ : along < -1e-6 && back++;
  }
  assert.ok(fwd > 20 && back === 0, `moviola: ${fwd} fotogrammi in avanti, ${back} all'indietro`);
});
