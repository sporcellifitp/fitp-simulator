// Piattaforma multisport · replay dei sensori e confronto con etichette (docs/multisport/MOTION_CONTROLLER_SPEC.md §9,
// PLAYTEST_PROTOCOL.md §6). Serve a ritarare senza chiedere a una persona di rifare il gesto: si carica una sequenza di
// SensorFrame, la si passa a una o più configurazioni e si misurano veri positivi, falsi positivi e falsi negativi contro
// gli eventi attesi (etichette della prova guidata). Modulo puro e deterministico.

import { makeSensorFrame } from './motion-contracts.js';
import { gyroToDevice, accelToDevice } from './motion-frames.js';

// righe [t, r0, r1, r2, a0, a1, a2, g0, g1, g2] (formato di tools/test/session-28-10.data.mjs e del flusso diagnostico
// «rs» del tennis): rotazione nell'ordine del sensore (order), accelerazione col segno della piattaforma (accSign)
export function rowsToFrames(rows, { order = 'xyz', accSign = 1, t0 = 0, source = 'replay', fullScale } = {}){
  const out = [];
  rows.forEach((r, i) => {
    const f = makeSensorFrame({ t: t0 + r[0], seq: i, gyro: gyroToDevice(r.slice(1, 4), order), accel: accelToDevice(r.slice(4, 7), accSign), accelG: accelToDevice(r.slice(7, 10), accSign), source, ...(fullScale ? { fullScale } : {}) });
    if (f) out.push(f);
  });
  return out;
}
// passa i campioni a un rilevatore (oggetto con feed(frame) → candidati) e raccoglie le uscite in ordine
export function runDetector(frames, detector){
  const out = [];
  for (const f of frames) out.push(...detector.feed(f));
  return out;
}
// Abbina eventi attesi e trovati per tempo, massimizzando i veri positivi: con le finestre tutte larghe uguali
// (±toleranceMs), scorrendo gli attesi in ordine di tempo e dando a ciascuno il PRIMO trovato libero dentro la sua
// finestra si ottiene l'abbinamento massimo (revisione del 29/11: la versione «al più vicino» poteva perdere un vero
// positivo). expected/got: [{ t, kind? }]; con kind presente su tutti e due deve coincidere.
export function matchEvents(expected, got, { toleranceMs = 50 } = {}){
  const used = new Set(), pairs = [];
  const order = got.map((g, i) => i).sort((a, b) => got[a].t - got[b].t);
  for (const e of [...expected].sort((a, b) => a.t - b.t)){
    for (const i of order){
      const g = got[i];
      if (used.has(i) || (e.kind && g.kind && e.kind !== g.kind) || g.t < e.t - toleranceMs) continue;
      if (g.t > e.t + toleranceMs) break;
      used.add(i); pairs.push({ expected: e, got: g, dtMs: g.t - e.t }); break;
    }
  }
  const tp = pairs.length, fp = got.length - tp, fn = expected.length - tp;
  const mean = a => (a.length ? a.reduce((s, x) => s + x, 0)/a.length : null);
  return { tp, fp, fn, pairs, precision: got.length ? tp/got.length : null, recall: expected.length ? tp/expected.length : null,
    meanAbsDtMs: mean(pairs.map(p => Math.abs(p.dtMs))) };
}
// Replay lab: stessa registrazione, due configurazioni. makeA/makeB creano un rilevatore nuovo; filter sceglie i
// candidati che contano (di base: phase 'peak'). Torna le metriche delle due e la differenza (b − a).
export function compareConfigs(frames, expected, makeA, makeB, { toleranceMs = 50, filter = c => c.phase === 'peak' } = {}){
  const run = make => matchEvents(expected, runDetector(frames, make()).filter(filter), { toleranceMs });
  const a = run(makeA), b = run(makeB);
  return { a, b, delta: { tp: b.tp - a.tp, fp: b.fp - a.fp, fn: b.fn - a.fn } };
}
