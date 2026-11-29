// Piattaforma multisport · primitive di movimento (docs/multisport/MOTION_CONTROLLER_SPEC.md §6, SPORTS_COMPARISON.md §3).
// Le primitive sono elementi d'INGRESSO (picco di rotazione, pausa, inversione), non colpi: ogni sport le combina nel suo
// adattatore. Moduli puri, deterministici (stesso ingresso → stesse uscite), tempo dai campioni (mai dall'orologio).
// Ingresso: SensorFrame (motion-contracts.js) con gyro nel riferimento del dispositivo in °/s.
//
// createAngularPeakDetector riprende il NUCLEO del rilevatore del tennis (site/js/tennis/swing-detect.js: media mobile
// leggera, isteresi on/off, picco minimo, ampiezza, durata, pausa contro i doppi picchi solo nello stesso verso, istante del
// picco dalla parabola sui campioni grezzi) SENZA le regole del tennis (preparazione, rientro, verso atteso, soglie a
// rete, scala dei colpi veri). Le prove lo confrontano con il rilevatore del tennis sui campioni veri del 28/10
// (tools/test/platform-primitives.test.mjs): stessi picchi, stessi istanti.

import { len, dot, unit, sub, isVec3 } from './motion-frames.js';
import { makeGestureCandidate } from './motion-contracts.js';

const clamp01 = x => Math.max(0, Math.min(1, x));
const quantile = (a, q) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(q*s.length))] : 0; };

// Valori di base = quelli del tennis (swing-detect.js DEFAULTS), da ritarare per sport con misure (non riciclarli: §6.6 del
// prompt e lezione del tennis). Unità: °/s, gradi, ms.
export const PEAK_DEFAULTS = Object.freeze({
  on: 140, offRatio: .6, minPeak: 230, minAngle: 18, minDur: 30, maxDur: 700,
  refractory: 170, sameAxisDot: -.3, plateau: 40, smooth: .55, rawDrop: .88, rawFall: .97, topCap: 1.15,
  gap: 140,            // ms: un buco più lungo annulla il gesto in corso (campioni persi, pagina ferma)
  reportWeak: .6,      // gesto finito sotto soglia ma oltre questa frazione del picco minimo: candidato «cancel» con il motivo
});

export function createAngularPeakDetector(opts = {}){
  const C = { ...PEAK_DEFAULTS, ...opts };
  const bias = isVec3(opts.bias) ? opts.bias : [0, 0, 0];
  let sm = 0, raw = [], cur = null, lastT = null, lastFire = -1e12, lastAxis = null;
  const reset = () => { cur = null; sm = 0; raw = []; };
  const reject = (c, why) => makeGestureCandidate({ kind: 'angular-peak', phase: 'cancel', t: c.truePeakT, confidence: 0, reasons: [why],
    data: { peakDps: Math.round(c.rawTop || c.peak), smoothPeakDps: Math.round(c.peak), angleDeg: Math.round(c.angle), durMs: Math.round(lastT - c.t0) } });
  function feed(f){
    const out = [];
    if (!f || !Number.isFinite(f.t) || (lastT != null && f.t <= lastT)) return out;
    if (lastT != null && f.t - lastT > C.gap){ if (cur && !cur.fired) out.push(reject(cur, 'gap')); reset(); }
    const dt = lastT == null ? 0 : Math.min(60, f.t - lastT); lastT = f.t;
    if (!isVec3(f.gyro)){ return out; }
    const w = sub(f.gyro, bias), mag = len(w);
    sm += (mag - sm)*C.smooth;
    raw.push([f.t, mag]); if (raw.length > 3) raw.shift();
    // rotazione decisa nel verso opposto a quella in corso: è un gesto nuovo (preparazione seguita dal colpo)
    if (cur && dot(unit(w), unit(cur.peakW)) < C.sameAxisDot && mag > C.on){ if (!cur.fired && cur.peak >= C.minPeak*C.reportWeak) out.push(reject(cur, 'reversed')); cur = null; sm = mag*C.smooth; }
    if (!cur){
      const sameWay = !lastAxis || dot(unit(w), lastAxis) > C.sameAxisDot;
      if ((f.t - lastFire < C.refractory && sameWay) || sm < C.on) return out;
      cur = { t0: f.t, peak: 0, peakT: f.t, peakW: w, angle: 0, axisSum: [0, 0, 0], fired: false, rawPeak: 0, truePeakT: f.t, rawTop: 0, fallN: 0 };
    }
    cur.angle += mag*dt/1000;
    cur.axisSum = cur.axisSum.map((v, i) => v + w[i]*dt/1000);
    cur.fallN = raw.length > 1 && mag < raw[raw.length - 2][1] ? cur.fallN + 1 : 0;
    if (raw.length === 3 && !cur.fired){
      const [[ta, a], [tb, b], [tc, c3]] = raw;
      if (b >= a && b >= c3 && b > cur.rawPeak && tb >= cur.t0){
        const den = a - 2*b + c3, off = den < 0 ? Math.max(-.5, Math.min(.5, .5*(a - c3)/den)) : 0;
        cur.rawPeak = b; cur.truePeakT = tb + off*(off < 0 ? tb - ta : tc - tb);
        cur.rawTop = den < 0 ? Math.min(b*C.topCap, b - (a - c3)**2/(8*den)) : b;
      }
    }
    if (sm > cur.peak){ cur.peak = sm; cur.peakT = f.t; cur.peakW = w; }
    const ready = cur.peak >= C.minPeak && cur.angle >= C.minAngle && f.t - cur.t0 >= C.minDur;
    const rawDrop = cur.rawPeak > 0 && f.t > cur.truePeakT && cur.rawPeak >= C.minPeak && mag < cur.rawPeak*C.rawDrop;
    const rawFall = cur.rawPeak > 0 && f.t > cur.truePeakT && cur.rawPeak >= C.minPeak && cur.fallN >= 2 && mag < cur.rawPeak*C.rawFall;
    const why = rawDrop ? 'raw-drop' : rawFall ? 'raw-fall' : sm < cur.peak*.9 ? 'smooth-drop' : f.t - cur.peakT >= C.plateau ? 'plateau' : null;
    if (!cur.fired && ready && why){
      cur.fired = true; lastFire = f.t; lastAxis = unit(cur.peakW);
      const peak = cur.rawTop || cur.peak, margin = peak/C.minPeak, span = cur.angle/C.minAngle;
      out.push(makeGestureCandidate({
        kind: 'angular-peak', phase: 'peak', t: cur.truePeakT,
        // confidenza grezza: margine sul picco e sull'ampiezza. Va tarata su dati etichettati prima di usarla per decidere
        // (nel tennis la confidenza che satura vicino a 1 non separava i colpi giusti: PROJECT_MEMORY.md B77)
        confidence: clamp01(.5*clamp01(margin - 1) + .5*clamp01((span - 1)/2)),
        reasons: ['peak>=minPeak', 'angle>=minAngle', 'dur>=minDur', why],
        data: { peakDps: Math.round(peak), smoothPeakDps: Math.round(cur.peak), angleDeg: Math.round(cur.angle*10)/10,
          durMs: Math.round(f.t - cur.t0), detectMs: Math.round((f.t - cur.truePeakT)*10)/10, axis: unit(cur.peakW).map(x => Math.round(x*1000)/1000),
          meanAxis: unit(cur.axisSum).map(x => Math.round(x*1000)/1000) },
      }));
    }
    if (sm < C.on*C.offRatio || f.t - cur.t0 > C.maxDur){
      if (!cur.fired && cur.peak >= C.minPeak*C.reportWeak) out.push(reject(cur, cur.peak < C.minPeak ? 'peak<minPeak' : f.t - cur.t0 > C.maxDur ? 'dur>maxDur' : 'angle<minAngle'));
      cur = null;
    }
    return out;
  }
  return { feed, reset, get config(){ return { ...C, bias: [...bias] }; } };
}

// Pausa / posa neutra: finestra scorrevole di holdMs con rotazione mediana ≤ stillMax e nessun campione oltre stillPeak
// (il tremolio della mano resta, un movimento vero no: tennis, swing-detect.js feedStill). Emette UN candidato per
// pausa, con deriva (accettata solo se ≤ biasMax, altrimenti 0: era la mano), rumore p90 (limitato a [1, 30]) e
// gravità media (campioni con |‖g‖ − 9,81| < 1,5). Ritorna a cercare dopo un movimento oltre stillPeak.
export const STILL_DEFAULTS = Object.freeze({ holdMs: 600, stillMax: 30, stillPeak: 90, biasMax: 1.5, noiseMin: 1, noiseMax: 30, gTol: 1.5 });
export function createStillDetector(opts = {}){
  const C = { ...STILL_DEFAULTS, ...opts };
  let win = [], done = false;
  function feed(f){
    if (!f || !Number.isFinite(f.t) || !isVec3(f.gyro)) return [];
    const m = len(f.gyro);
    if (m > C.stillPeak){ win = []; done = false; return []; }
    win.push({ t: f.t, w: f.gyro, m, g: f.accelG && f.accel ? sub(f.accelG, f.accel) : f.accelG });
    while (win.length && f.t - win[0].t > C.holdMs) win.shift();
    if (done || f.t - win[0].t < C.holdMs*.95 || quantile(win.map(k => k.m), .5) > C.stillMax) return [];
    done = true;
    const mean = [0, 1, 2].map(i => win.reduce((s, k) => s + k.w[i], 0)/win.length);
    const biasOk = len(mean) <= C.biasMax, bias = biasOk ? mean : [0, 0, 0];
    const noise = Math.max(C.noiseMin, Math.min(C.noiseMax, quantile(win.map(k => len(sub(k.w, bias))), .9)));
    const gs = win.map(k => k.g).filter(g => isVec3(g) && Math.abs(len(g) - 9.81) < C.gTol).map(unit);
    const gravity = gs.length ? unit([0, 1, 2].map(i => gs.reduce((s, g) => s + g[i], 0))) : null;
    return [makeGestureCandidate({ kind: 'still', phase: 'end', t: f.t, confidence: gravity ? 1 : .5,
      reasons: [biasOk ? 'bias-ok' : 'bias-too-large', gravity ? 'gravity-ok' : 'no-gravity'],
      data: { biasDps: bias.map(x => Math.round(x*100)/100), noiseDps: Math.round(noise*10)/10, gravity: gravity && gravity.map(x => Math.round(x*1000)/1000), holdMs: Math.round(f.t - win[0].t), n: win.length } })];
  }
  return { feed, reset(){ win = []; done = false; } };
}

// Inversione del verso di rotazione attorno a un asse (fine del backswing del golf, apice del pendolo del bowling).
// Si integra la componente ω·asse; quando cambia segno dopo almeno minSwingDeg percorsi in un verso con un picco ≥
// minRate, si emette 'reversal' all'istante dello zero (interpolato tra i due campioni). axis nel riferimento del
// dispositivo (unitario); senza axis si usa l'asse del primo movimento deciso (≥ minRate) e lo si tiene.
export const REVERSAL_DEFAULTS = Object.freeze({ minSwingDeg: 20, minRate: 60, maxSegmentMs: 3000, gap: 140 });
export function createReversalDetector(opts = {}){
  const C = { ...REVERSAL_DEFAULTS, ...opts };
  let axis = isVec3(opts.axis) ? unit(opts.axis) : null, seg = null, last = null;
  function feed(f){
    if (!f || !Number.isFinite(f.t) || !isVec3(f.gyro) || (last && f.t <= last.t)) return [];
    if (last && f.t - last.t > C.gap){ seg = null; last = null; }
    if (!axis){ if (len(f.gyro) >= C.minRate) axis = unit(f.gyro); else { last = { t: f.t, r: 0 }; return []; } }
    const r = dot(f.gyro, axis), out = [];
    if (last && seg){
      const dt = f.t - last.t;
      seg.angle += Math.abs((r + last.r)/2)*dt/1000; seg.peak = Math.max(seg.peak, Math.abs(r));
      const flipped = Math.sign(r) !== 0 && Math.sign(r) !== seg.sign;
      if (flipped){
        if (seg.angle >= C.minSwingDeg && seg.peak >= C.minRate && f.t - seg.t0 <= C.maxSegmentMs){
          const tz = last.t + dt*Math.abs(last.r)/(Math.abs(last.r) + Math.abs(r) || 1);
          out.push(makeGestureCandidate({ kind: 'reversal', phase: 'peak', t: tz, confidence: clamp01((seg.angle/C.minSwingDeg - 1)/2 + .5),
            reasons: ['sign-change', 'angle>=minSwing', 'rate>=minRate'],
            data: { fromSign: seg.sign, angleBeforeDeg: Math.round(seg.angle*10)/10, peakRateBeforeDps: Math.round(seg.peak), segmentMs: Math.round(tz - seg.t0) } }));
        }
        seg = { sign: Math.sign(r), t0: f.t, angle: 0, peak: Math.abs(r) };
      }
    } else if (Math.sign(r) !== 0) seg = { sign: Math.sign(r), t0: f.t, angle: 0, peak: Math.abs(r) };
    last = { t: f.t, r };
    return out;
  }
  return { feed, get axis(){ return axis && [...axis]; }, reset(){ seg = null; last = null; if (!opts.axis) axis = null; } };
}

// esegue più primitive sullo stesso flusso (ordine stabile, uscita unica ordinata per tempo d'emissione)
export function runPrimitives(frames, detectors){
  const out = [];
  for (const f of frames) for (const [name, d] of Object.entries(detectors)) for (const c of d.feed(f)) out.push({ source: name, ...c });
  return out;
}
