// Piattaforma multisport · parametri a strati (site/js/platform/tuning.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveTuning, diffTuning } from '../../site/js/platform/tuning.js';

const SCHEMA = {
  minPeak: { value: 230, min: 40, max: 2000, unit: '°/s' },
  refractory: { value: 170, min: 60, max: 600, unit: 'ms' },
  assist: { value: false },
  timingWindow: { value: 'normale', values: ['stretta', 'normale', 'larga'] },
  backswingDeg: { value: 90, min: 20, max: 200, unit: '°' },
};

test('strati: la precedenza è fissa (defaults < sport < device < player < player.sports < difficulty < session) e si sa da dove viene ogni valore', () => {
  const r = resolveTuning(SCHEMA, {
    sport: { refractory: 120, minPeak: 300, backswingDeg: 100 }, device: { minPeak: 200 }, player: { minPeak: 180 },
    difficulty: { timingWindow: 'larga' }, session: { assist: true },
  });
  assert.deepEqual(r.values, { minPeak: 180, refractory: 120, assist: true, timingWindow: 'larga', backswingDeg: 100 });
  assert.deepEqual(r.sources, { minPeak: 'player', refractory: 'sport', assist: 'session', timingWindow: 'difficulty', backswingDeg: 'sport' });
  assert.ok(Object.isFrozen(r.values));
  assert.deepEqual(r.warnings, []);
});

test('strati: le estensioni di un altro sport nel profilo non si leggono mai', () => {
  const player = { sports: { golf: { backswingDeg: 140 }, bowling: { backswingDeg: 60 } } };
  assert.equal(resolveTuning(SCHEMA, { player }, 'golf').values.backswingDeg, 140);
  assert.equal(resolveTuning(SCHEMA, { player }, 'bowling').values.backswingDeg, 60);
  assert.equal(resolveTuning(SCHEMA, { player }, 'pickleball').values.backswingDeg, 90);
  assert.equal(resolveTuning(SCHEMA, { player }).values.backswingDeg, 90);
  assert.ok(player.sports.golf, 'il profilo d\'ingresso non si tocca');
});

test('strati: chiavi sconosciute scartate, numeri riportati nei limiti, tipi sbagliati ignorati, sempre con un avviso', () => {
  const r = resolveTuning(SCHEMA, { session: { minPeak: 5, refractory: 9999, assist: 'sì', timingWindow: 'enorme', soglia: 3 } });
  assert.equal(r.values.minPeak, 40); assert.equal(r.values.refractory, 600);
  assert.equal(r.values.assist, false); assert.equal(r.values.timingWindow, 'normale');
  assert.equal(r.warnings.length, 5);
  assert.ok(r.warnings.some(w => w.includes('soglia')));
});

test('confronto: diffTuning dice cosa cambia tra due configurazioni e da quale strato', () => {
  const a = resolveTuning(SCHEMA, {}), b = resolveTuning(SCHEMA, { sport: { minPeak: 400 } });
  assert.deepEqual(diffTuning(a, b), [{ key: 'minPeak', a: 230, b: 400, from: ['defaults', 'sport'] }]);
});

test('strati: i valori di base dello sport non cancellano la calibrazione personale (revisione del 29/11)', () => {
  const r = resolveTuning(SCHEMA, { sport: { backswingDeg: 100 }, player: { v: 1, sports: { golf: { backswingDeg: 140 } } } }, 'golf');
  assert.equal(r.values.backswingDeg, 140);
  assert.equal(r.sources.backswingDeg, 'player.sports');
  assert.deepEqual(r.warnings, []);                            // «v» di un contratto si ignora in silenzio
});
