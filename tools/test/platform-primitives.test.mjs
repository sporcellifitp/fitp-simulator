// Piattaforma multisport · primitive di movimento (site/js/platform/motion-primitives.js).
// Dati sintetici per i casi limite e campioni VERI del 28/10 per la caratterizzazione contro il rilevatore del tennis.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAngularPeakDetector, createStillDetector, createReversalDetector, runPrimitives, PEAK_DEFAULTS } from '../../site/js/platform/motion-primitives.js';
import { rowsToFrames, runDetector, matchEvents } from '../../site/js/platform/replay.js';
import { makeSensorFrame } from '../../site/js/platform/motion-contracts.js';
import { gyroToDevice, deviceToGyro, forHand } from '../../site/js/platform/motion-frames.js';
import { createSwingDetector } from '../../site/js/tennis/swing-detect.js';
import { PROFILE_2810, WINDOWS_2810 } from './session-28-10.data.mjs';
import { simulate, bell, sum } from './platform-sim.mjs';

const peaks = out => out.filter(c => c.kind === 'angular-peak' && c.phase === 'peak');

test('picco: un gesto a campana a 60 Hz dà un candidato, con l\'istante entro 3 ms e l\'ampiezza giusta', () => {
  const frames = simulate({ durationMs: 1000, omega: bell({ axis: [0, 1, 0], peakDps: 900, tp: 503, sigmaMs: 45 }) });
  const out = runDetector(frames, createAngularPeakDetector());
  assert.equal(peaks(out).length, 1, JSON.stringify(out));
  const c = peaks(out)[0];
  assert.ok(Math.abs(c.t - 1503) < 3, `istante ${c.t}`);
  assert.ok(c.data.peakDps > 850 && c.data.peakDps < 1000);
  // ∫ω dt di una gaussiana = picco · σ · √(2π); la parte sopra la soglia «on» è un po' meno
  assert.ok(c.data.angleDeg > 70 && c.data.angleDeg < 900*.045*Math.sqrt(2*Math.PI), `angolo ${c.data.angleDeg}`);
  assert.deepEqual(c.data.axis.map(Math.round), [0, 1, 0]);
  assert.ok(c.reasons.includes('peak>=minPeak') && c.reasons.length === 4);
  assert.ok(c.data.detectMs > 0 && c.data.detectMs < 60, `decisione dopo ${c.data.detectMs} ms`);
});

test('picco: 10 s di tremolio a 15 °/s (la mano ferma) non danno nessun candidato', () => {
  const frames = simulate({ durationMs: 10000, noise: 15, seed: 3 });
  assert.equal(peaks(runDetector(frames, createAngularPeakDetector())).length, 0);
});

test('picco: doppio picco nello stesso verso entro la pausa = un solo gesto; verso opposto = due (preparazione e colpo)', () => {
  const same = simulate({ durationMs: 1000, omega: sum(bell({ peakDps: 700, tp: 400, sigmaMs: 30 }), bell({ peakDps: 650, tp: 520, sigmaMs: 30 })) });
  assert.equal(peaks(runDetector(same, createAngularPeakDetector())).length, 1);
  const opposite = simulate({ durationMs: 1000, omega: sum(bell({ axis: [0, -1, 0], peakDps: 500, tp: 350, sigmaMs: 40 }), bell({ peakDps: 900, tp: 520, sigmaMs: 40 })) });
  const p = peaks(runDetector(opposite, createAngularPeakDetector()));
  assert.equal(p.length, 2);
  assert.ok(p[0].data.axis[1] < 0 && p[1].data.axis[1] > 0);
});

test('picco: un buco nei campioni a metà gesto annulla il gesto con il motivo «gap» (mai un colpo inventato)', () => {
  const frames = simulate({ durationMs: 1000, omega: bell({ peakDps: 900, tp: 500, sigmaMs: 60 }) }).filter(f => f.t < 1470 || f.t > 1700);
  const out = runDetector(frames, createAngularPeakDetector());
  assert.ok(out.some(c => c.phase === 'cancel' && c.reasons[0] === 'gap'), JSON.stringify(out));
  assert.ok(peaks(out).every(c => c.t > 1700 || c.t < 1470));
});

test('picco: gesti sotto soglia producono un «cancel» con il motivo, non un colpo', () => {
  const out = runDetector(simulate({ omega: bell({ peakDps: 200, tp: 500, sigmaMs: 40 }) }), createAngularPeakDetector());
  assert.equal(peaks(out).length, 0);
  assert.deepEqual(out.map(c => c.reasons[0]), ['peak<minPeak']);
});

test('picco: deterministico, indipendente dall\'ordine degli assi e dalla mano (usa solo |ω|)', () => {
  const frames = simulate({ durationMs: 1200, omega: sum(bell({ axis: [.2, 1, .1], peakDps: 800, tp: 400 }), bell({ axis: [1, -.3, 0], peakDps: 600, tp: 850 })), noise: 8, seed: 11 });
  const run = fs => peaks(runDetector(fs, createAngularPeakDetector())).map(c => [c.t, c.data.peakDps, c.data.angleDeg]);
  const base = run(frames);
  assert.equal(base.length, 2);
  assert.deepEqual(run(frames), base);
  // gli stessi campioni letti con l'ordine sbagliato (l'errore del B74): stessi istanti e stessi picchi
  const swapped = frames.map(f => makeSensorFrame({ ...f, gyro: gyroToDevice(deviceToGyro(f.gyro, 'xyz'), 'zxy') }));
  assert.deepEqual(run(swapped), base);
  const mirrored = frames.map(f => makeSensorFrame({ ...f, gyro: forHand(f.gyro, 'left', 'axial') }));
  assert.deepEqual(run(mirrored), base);
});

test('caratterizzazione sui campioni VERI del 28/10: ogni colpo del rilevatore del tennis ha un picco generico, stesso istante e stesso picco', () => {
  // soglie in partita del profilo vero del 28/10 (swing-detect thr(): on 180, minPeak 283, ampiezza 38°)
  const expect = { rovescioMatchPoint: -1, preparazioneAlta: 1, dritto: 1, rovescio: -1, pallonettoDritto: 1 };
  let total = 0;
  for (const [name, rows] of Object.entries(WINDOWS_2810)){
    const det = createSwingDetector(), swings = [];
    det.setProfile(PROFILE_2810); det.run(); det.setContext('play'); det.setPrepMode(true); det.setExpect(expect[name]);
    det.on('swing', s => swings.push(s));
    for (const r of rows) det.feed({ t: 1000 + r[0], rot: r.slice(1, 4), acc: r.slice(4, 7), accG: r.slice(7, 10) });
    const prim = peaks(runDetector(rowsToFrames(rows, { t0: 1000 }), createAngularPeakDetector({ on: 180, minPeak: 283, minAngle: 38 })));
    const m = matchEvents(swings.map(s => ({ t: s.peakT })), prim, { toleranceMs: 1 });
    assert.equal(m.fn, 0, `${name}: colpi del tennis senza picco generico`);
    for (const p of m.pairs){
      const sw = swings.find(s => s.peakT === p.expected.t);
      assert.ok(Math.abs(p.got.data.smoothPeakDps - sw.peak)/sw.peak < .01, `${name}: picco ${p.got.data.smoothPeakDps} contro ${sw.peak}`);
    }
    total += m.tp;
  }
  assert.equal(total, 6);   // 6 colpi nelle 5 finestre
});

test('pausa: telefono fermo con tremolio → deriva, rumore e gravità; deriva troppo grande scartata (era la mano)', () => {
  const f1 = simulate({ durationMs: 900, omega: () => [.8, -.4, .2], noise: 6, seed: 5, gravity0: [.3, .94, .15] });
  const [c] = runDetector(f1, createStillDetector());
  assert.equal(c.kind, 'still'); assert.ok(c.reasons.includes('bias-ok'));
  assert.ok(Math.abs(c.data.biasDps[0] - .8) < .5, JSON.stringify(c.data));
  assert.ok(c.data.noiseDps >= 1 && c.data.noiseDps <= 30);
  assert.ok(c.data.gravity[1] > .9);
  const f2 = simulate({ durationMs: 900, omega: () => [3, 0, 0], noise: 4, seed: 6 });
  assert.ok(runDetector(f2, createStillDetector())[0].reasons.includes('bias-too-large'));
  // un movimento vero (oltre 90 °/s) fa ripartire la finestra
  const moving = simulate({ durationMs: 900, omega: t => (t > 300 && t < 340 ? [0, 200, 0] : [0, 0, 0]) });
  assert.equal(runDetector(moving, createStillDetector()).length, 0);
});

test('inversione: un pendolo da ±40° a 0,8 Hz dà un\'inversione per apice, all\'istante giusto', () => {
  const f = .8, A = 40*2*Math.PI*f;   // ω = A·cos(2πft): angolo ±40°, zeri di ω a t = (2k+1)/(4f)
  const frames = simulate({ durationMs: 3000, omega: t => [A*Math.cos(2*Math.PI*f*t/1000), 0, 0] });
  const out = runDetector(frames, createReversalDetector({ axis: [1, 0, 0] }));
  const want = [];
  for (let k = 1; 1000 + 1000*k/(4*f) < 3990; k += 2) want.push(1000 + 1000*k/(4*f));   // 5 apici in 3 s
  const m = matchEvents(want.map(t => ({ t })), out, { toleranceMs: 10 });
  assert.equal(m.tp, want.length, JSON.stringify(out.map(c => c.t)));
  assert.equal(m.fp, 0);
  // il primo apice viene dal centro (40°), gli altri da un apice all'altro (80°)
  assert.ok(Math.abs(out[0].data.angleBeforeDeg - 40) < 2 && out.slice(1).every(c => Math.abs(c.data.angleBeforeDeg - 80) < 3), JSON.stringify(out.map(c => c.data.angleBeforeDeg)));
});

test('runPrimitives: più primitive sullo stesso flusso, con il nome della sorgente', () => {
  const frames = simulate({ durationMs: 1600, omega: bell({ peakDps: 900, tp: 1200 }) });
  const out = runPrimitives(frames, { still: createStillDetector(), peak: createAngularPeakDetector() });
  assert.deepEqual(out.map(c => c.source), ['still', 'peak']);
  assert.equal(PEAK_DEFAULTS.on, 140);
});
