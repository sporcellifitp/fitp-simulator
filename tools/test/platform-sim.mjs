// Generatori sintetici per le prove della piattaforma multisport (site/js/platform). Non è un file di prova: lo importano
// i platform-*.test.mjs. I dati sintetici NON bastano a tarare (lezione del tennis: il telefono finto aveva gli assi
// sbagliati, B90): per questo le prove usano anche i campioni veri del 28/10 (session-28-10.data.mjs).
import { makeSensorFrame } from '../../site/js/platform/motion-contracts.js';
import { G, quatRotate, quatConj, integrateGyro, QI, scale, unit } from '../../site/js/platform/motion-frames.js';

export const HZ = 60, DT = 1000/HZ;
// generatore pseudo-casuale con seme (mulberry32): prove ripetibili
export function rng(seed = 1){
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0)/4294967296; };
}
export const gauss = r => Math.sqrt(-2*Math.log(r() || 1e-12))*Math.cos(2*Math.PI*r());

// Sequenza di campioni a HZ con una velocità angolare data (funzione del tempo, °/s, riferimento del dispositivo):
// la gravità ruota con l'orientamento integrato (coerente), accelerazione lineare nulla salvo linear(t).
// gravity0: alto nel riferimento del dispositivo all'inizio (unitario). noise: °/s di tremolio gaussiano.
export function simulate({ durationMs = 1000, omega = () => [0, 0, 0], gravity0 = [0, 1, 0], noise = 0, seed = 1, t0 = 1000, linear = () => [0, 0, 0], jitterMs = 0 } = {}){
  const r = rng(seed), frames = [];
  // q: dal dispositivo al mondo; il mondo ha l'alto lungo gravity0 iniziale
  let q = [...QI], t = 0, seq = 0;
  const up0 = unit(gravity0);
  while (t <= durationMs){
    const w = omega(t).map(x => x + noise*gauss(r));
    const upD = quatRotate(quatConj(q), up0), g = scale(upD, G), lin = linear(t);
    const f = makeSensorFrame({ t: t0 + t, seq: seq++, gyro: w, accel: lin, accelG: g.map((x, i) => x + lin[i]), source: 'synthetic' });
    frames.push(f);
    const step = DT + (jitterMs ? (r() - .5)*2*jitterMs : 0);
    // il moto vero non ha il rumore del sensore: si integra ω senza rumore al centro dell'intervallo
    q = integrateGyro(q, omega(t + step/2), step); t += step;
  }
  return frames;
}
// gesto «a campana»: picco peakDps all'istante tp (ms dall'inizio), larghezza sigmaMs, attorno all'asse axis
export const bell = ({ axis = [0, 1, 0], peakDps = 800, tp = 500, sigmaMs = 40 }) => t => scale(unit(axis), peakDps*Math.exp(-.5*((t - tp)/sigmaMs)**2));
export const sum = (...fs) => t => fs.reduce((s, f) => { const v = f(t); return [s[0] + v[0], s[1] + v[1], s[2] + v[2]]; }, [0, 0, 0]);
