// Piattaforma multisport · replay e confronto con etichette (site/js/platform/replay.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { rowsToFrames, matchEvents, compareConfigs } from '../../site/js/platform/replay.js';
import { createAngularPeakDetector } from '../../site/js/platform/motion-primitives.js';
import { WINDOWS_2810 } from './session-28-10.data.mjs';
import { simulate, bell, sum } from './platform-sim.mjs';

test('replay: le righe registrate diventano SensorFrame validi, in ordine, con la sequenza', () => {
  const rows = WINDOWS_2810.dritto, frames = rowsToFrames(rows, { t0: 1000 });
  assert.equal(frames.length, rows.length);
  assert.deepEqual(frames.map(f => f.seq), rows.map((_, i) => i));
  assert.ok(frames.every((f, i) => i === 0 || f.t > frames[i - 1].t));
  assert.equal(frames[0].source, 'replay');
});

test('matchEvents: veri positivi, falsi positivi, falsi negativi e scarto medio', () => {
  const m = matchEvents([{ t: 100 }, { t: 500 }, { t: 900 }], [{ t: 110 }, { t: 480 }, { t: 700 }], { toleranceMs: 30 });
  assert.equal(m.tp, 2); assert.equal(m.fp, 1); assert.equal(m.fn, 1);
  assert.equal(m.meanAbsDtMs, 15);
  assert.equal(m.precision, 2/3); assert.equal(m.recall, 2/3);
  // abbinamento massimo (revisione del 29/11): attesi 100 e 115, trovati 112 e 80, tolleranza 20 → 2 veri positivi
  const best = matchEvents([{ t: 100 }, { t: 115 }], [{ t: 112 }, { t: 80 }], { toleranceMs: 20 });
  assert.deepEqual([best.tp, best.fp, best.fn], [2, 0, 0]);
  // con il tipo, un evento di un altro tipo non conta
  assert.equal(matchEvents([{ t: 100, kind: 'still' }], [{ t: 100, kind: 'angular-peak' }]).tp, 0);
});

test('replay lab: due configurazioni sulla stessa registrazione etichettata mostrano cosa si guadagna e cosa si perde', () => {
  // tre gesti voluti (uno morbido da 300 °/s) e un movimento accidentale veloce ma corto (non etichettato)
  const frames = simulate({ durationMs: 3000, omega: sum(
    bell({ peakDps: 900, tp: 400 }), bell({ axis: [0, -1, 0], peakDps: 300, tp: 1200, sigmaMs: 50 }),
    bell({ peakDps: 1000, tp: 2000 }), bell({ axis: [1, 0, 0], peakDps: 600, tp: 2600, sigmaMs: 15 })) });
  const labels = [400, 1200, 2000].map(t => ({ t: 1000 + t }));
  const r = compareConfigs(frames, labels, () => createAngularPeakDetector({ minPeak: 230, minAngle: 10 }), () => createAngularPeakDetector({ minPeak: 400, minAngle: 10 }), { toleranceMs: 20 });
  assert.deepEqual([r.a.tp, r.a.fp, r.a.fn], [3, 1, 0]);
  assert.deepEqual([r.b.tp, r.b.fp, r.b.fn], [2, 1, 1]);   // soglia alta: perde il gesto morbido, il falso resta
  assert.deepEqual(r.delta, { tp: -1, fp: 0, fn: 1 });
});
