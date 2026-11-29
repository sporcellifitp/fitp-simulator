// Piattaforma multisport · sistemi di coordinate del controller (docs/multisport/MOTION_CONTROLLER_SPEC.md §3).
// Modulo puro: niente DOM, niente stato globale, si prova con Node. NON è ancora usato dal tennis (fase 2 del piano:
// contratti con prove; il tennis resta com'è, vedi docs/multisport/MULTISPORT_ARCHITECTURE.md §8).
//
// Riferimento del DISPOSITIVO (D), quello di Android e del W3C per devicemotion:
//   x verso la destra dello schermo, y verso la cima dello schermo, z fuori dallo schermo (verso chi lo guarda).
//   Velocità angolare ω_D = [ωx, ωy, ωz] in °/s, positiva in senso antiorario guardando dall'estremo positivo dell'asse.
//   Accelerazione in m/s² con il segno di Android: a telefono fermo accelG punta in ALTO (+9,81 sull'asse verso il cielo).
//   Il riferimento non dipende dall'orientamento dello schermo: devicemotion è sempre nel riferimento del dispositivo.
// Riferimento del GIOCATORE (P): x = destra di chi gioca, y = alto, z = INDIETRO (verso chi gioca; l'avanti, verso lo
//   schermo del gioco, è −z). Terna destrorsa come quella del dispositivo e di three.js: nella posa neutra con lo schermo
//   del telefono verso chi gioca e la cima in alto, P coincide con D. (La terna «destra, alto, avanti» è sinistrorsa:
//   una prima versione la imponeva destrorsa e così la destra veniva rovesciata; trovato dalla revisione del 29/11.)
//   Si costruisce dalla gravità e da una direzione «avanti» misurate nella posa neutra (playerBasis).
// Mano: il mancino è UNA riflessione esplicita del piano sagittale di chi gioca (x → −x nel riferimento P), applicata ai
//   vettori polari (accelerazione, direzioni) come M·v e ai vettori assiali (velocità angolare) come det(M)·M·ω = −M·ω.
//   Nessuna inversione di segno sparsa: chi ha bisogno del verso «da destrorso» chiama forHand una volta sola.

export const G = 9.80665;
export const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
export const cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
export const len = v => Math.hypot(v[0], v[1], v[2]);
export const scale = (v, k) => [v[0]*k, v[1]*k, v[2]*k];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const unit = v => { const l = len(v); return l > 1e-9 ? scale(v, 1/l) : [0, 0, 0]; };
export const isVec3 = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
const DEG = Math.PI/180;

// Ordine degli assi di rotationRate (alpha, beta, gamma) → asse del dispositivo.
//   'xyz': alpha = ωx, beta = ωy, gamma = ωz. Chrome su Android e l'app NATPF Racchetta (MISURATO sui campioni veri del
//          28–29/10: docs/b74/verifica-assi.md; ricontrollato da scoreGyroOrder nelle prove di questo modulo). È anche
//          la definizione della bozza attuale della specifica W3C (Editor's Draft del 18/11/2026, §6.3.2: «x axis rotation
//          rate» per alpha), secondo la ricerca di docs/multisport/MOTION_CONTROLLER_SPEC.md §1.
//   'zxy': alpha = ωz, beta = ωx, gamma = ωy. Definizione della specifica W3C di prima, che i commenti del tennis chiamano
//          «ordine W3C»; è l'ordine «del codice» del tennis dopo motion-sign.normalizeSample (site/js/tennis/motion-sign.js).
//   Safari su iPhone: NON verificato in nessuno dei due ordini (nessun campione grezzo): va misurato con scoreGyroOrder.
export const GYRO_ORDERS = Object.freeze(['xyz', 'zxy']);
export function gyroToDevice(rot, order = 'xyz'){
  if (!isVec3(rot)) return null;
  if (order === 'xyz') return [rot[0], rot[1], rot[2]];
  if (order === 'zxy') return [rot[1], rot[2], rot[0]];
  throw new RangeError(`ordine degli assi sconosciuto: ${order}`);
}
export function deviceToGyro(w, order = 'xyz'){
  if (!isVec3(w)) return null;
  if (order === 'xyz') return [w[0], w[1], w[2]];
  if (order === 'zxy') return [w[2], w[0], w[1]];
  throw new RangeError(`ordine degli assi sconosciuto: ${order}`);
}
// accelerazione nel segno di Android: sign −1 per Safari su iPhone/iPad (motion-sign.platformAccSign, MISURATO il 29/10)
export const accelToDevice = (acc, sign = 1) => (isVec3(acc) ? (sign === -1 ? acc.map(x => 0 - x) : [acc[0], acc[1], acc[2]]) : null);

// ── mano ──
export const HANDS = Object.freeze(['right', 'left']);
// (0 − x invece di −x: niente «−0» nelle uscite)
export const mirrorPolar = v => [0 - v[0], v[1], v[2]];
export const mirrorAxial = w => [w[0], 0 - w[1], 0 - w[2]];
// vettore nel riferimento P «come se giocasse un destrorso». kind: 'polar' | 'axial'. Applicata due volte = identità.
export function forHand(v, hand = 'right', kind = 'polar'){
  if (!isVec3(v)) return null;
  if (!HANDS.includes(hand)) throw new RangeError(`mano sconosciuta: ${hand}`);
  if (hand === 'right') return [v[0], v[1], v[2]];
  if (kind === 'polar') return mirrorPolar(v);
  if (kind === 'axial') return mirrorAxial(v);
  throw new RangeError(`tipo di vettore sconosciuto: ${kind}`);
}

// ── riferimento del giocatore ──
// Il dorso del telefono (−z) proiettato in orizzontale è l'«avanti» quando lo schermo guarda chi gioca (posa neutra del
// tennis: site/js/tennis/face-tracker.js). Ogni sport può dare un altro asse (golf: la normale dello schermo, rivolto verso il bersaglio).
export const REST_FORWARD = Object.freeze([0, 0, -1]);
// gravityDevice: accelG medio da fermo (punta in alto). Torna { right, up, back, forward } in coordinate D, ortonormali,
// con (right, up, back) destrorsa (right × up = back) e forward = −back, oppure null se «avanti» è quasi parallelo alla
// verticale (telefono steso: serve un'altra direzione di riferimento).
export function playerBasis(gravityDevice, forwardDevice = REST_FORWARD, { minHorizontal = .2 } = {}){
  if (!isVec3(gravityDevice) || !isVec3(forwardDevice) || len(gravityDevice) < 1e-6) return null;
  const up = unit(gravityDevice), f = sub(forwardDevice, scale(up, dot(forwardDevice, up)));
  if (len(f) < minHorizontal*len(forwardDevice)) return null;
  const forward = unit(f), right = cross(forward, up), back = scale(forward, -1);
  return { right, up, back, forward };
}
// coordinate P = [destra, alto, indietro]
export const toPlayer = (v, B) => (isVec3(v) && B ? [dot(v, B.right), dot(v, B.up), dot(v, B.back)] : null);
export const fromPlayer = (p, B) => (isVec3(p) && B ? add(add(scale(B.right, p[0]), scale(B.up, p[1])), scale(B.back, p[2])) : null);

// ── quaternioni [w, x, y, z]: q porta un vettore dal dispositivo al mondo (v_W = q v_D q*) ──
export const QI = Object.freeze([1, 0, 0, 0]);
export const quatMul = (a, b) => [
  a[0]*b[0] - a[1]*b[1] - a[2]*b[2] - a[3]*b[3],
  a[0]*b[1] + a[1]*b[0] + a[2]*b[3] - a[3]*b[2],
  a[0]*b[2] - a[1]*b[3] + a[2]*b[0] + a[3]*b[1],
  a[0]*b[3] + a[1]*b[2] - a[2]*b[1] + a[3]*b[0],
];
export const quatConj = q => [q[0], -q[1], -q[2], -q[3]];
export const quatNormalize = q => { const l = Math.hypot(...q); return l > 1e-12 ? q.map(x => x/l) : [...QI]; };
export function quatFromAxisAngle(axis, deg){
  const a = unit(axis), h = deg*DEG/2, s = Math.sin(h);
  return [Math.cos(h), a[0]*s, a[1]*s, a[2]*s];
}
export function quatRotate(q, v){
  const p = quatMul(quatMul(q, [0, v[0], v[1], v[2]]), quatConj(q));
  return [p[1], p[2], p[3]];
}
export const quatAngleDeg = q => 2*Math.acos(Math.min(1, Math.abs(quatNormalize(q)[0])))/DEG;
// integra la velocità angolare del dispositivo (°/s, riferimento D) per dtMs: rotazione nel riferimento del corpo
export function integrateGyro(q, wDeg, dtMs){
  const ang = len(wDeg)*dtMs/1000;
  if (!(ang > 0)) return [...q];
  return quatNormalize(quatMul(q, quatFromAxisAngle(wDeg, ang)));
}
// quaternione minimo che porta il vettore a sul vettore b
export function quatBetween(a, b){
  const u = unit(a), v = unit(b), c = dot(u, v);
  if (c < -1 + 1e-9){ const ax = Math.abs(u[0]) < .9 ? cross(u, [1, 0, 0]) : cross(u, [0, 1, 0]); return quatFromAxisAngle(ax, 180); }
  const x = cross(u, v);
  return quatNormalize([1 + c, x[0], x[1], x[2]]);
}

// Filtro d'orientamento complementare (stile Mahony, solo correzione dell'inclinazione con la gravità): stessa idea di
// site/js/tennis/face-tracker.js ma senza la semantica del «piatto» della racchetta. La correzione vale solo quasi da
// fermi (accelerazione con gravità vicina a g, accelerazione lineare piccola, rotazione lenta), come nel tennis.
// Il mondo W ha y in alto; l'imbardata resta quella di partenza (nessun magnetometro: deriva lenta, vedi la specifica §5).
export const ORIENTATION_DEFAULTS = Object.freeze({ kp: 2.2, gTol: 1.8, linMax: 1.5, rateMax: 120, maxDt: 60 });
export function createOrientationFilter(opts = {}){
  const C = { ...ORIENTATION_DEFAULTS, ...opts };
  let q = [...QI], lastT = null, lastW = null, corrected = 0;
  return {
    get q(){ return [...q]; },
    get corrections(){ return corrected; },
    // q iniziale dalla gravità a riposo: il cielo del dispositivo va sull'alto del mondo
    align(gravityDevice){ if (isVec3(gravityDevice) && len(gravityDevice) > 1e-6){ q = quatBetween(gravityDevice, [0, 1, 0]); } return [...q]; },
    feed(frame){
      if (!frame || !Number.isFinite(frame.t) || (lastT != null && frame.t <= lastT)) return [...q];
      const dt = lastT == null ? 0 : Math.min(C.maxDt, frame.t - lastT); lastT = frame.t;
      // regola del trapezio: sull'intervallo vale la media tra il campione di prima e questo (con il solo campione nuovo
      // l'orientamento resta indietro di un campione: 11,7° a 700 °/s e 60 Hz)
      const now = isVec3(frame.gyro) ? [...frame.gyro] : [0, 0, 0];
      let w = lastW ? scale(add(now, lastW), .5) : now; lastW = now;
      const g = frame.accelG, lin = frame.accel;
      if (isVec3(g) && Math.abs(len(g) - G) < C.gTol && (!isVec3(lin) || len(lin) < C.linMax) && len(w) < C.rateMax){
        // errore tra l'alto misurato e l'alto stimato (nel riferimento D): spinge ω verso la correzione
        const upEst = quatRotate(quatConj(q), [0, 1, 0]), e = cross(unit(g), upEst);
        w = add(w, scale(e, C.kp/DEG)); corrected++;
      }
      if (dt > 0) q = integrateGyro(q, w, dt);
      return [...q];
    },
  };
}

// Verifica matematica dell'ordine degli assi (metodo del B74, docs/b74/verifica-assi.md): la gravità di un istante,
// ruotata con il giroscopio letto in un certo ordine, deve arrivare sulla gravità misurata poco dopo. Torna l'errore medio
// in gradi (più basso = ordine giusto). samples: { t ms, gyro [α,β,γ] °/s grezzo, gravity [x,y,z] } (gravity = accG − acc
// di Android, o la gravità del sistema). horizonMs: tratto su cui si confronta.
export function scoreGyroOrder(samples, order = 'xyz', { horizonMs = 100, minSteps = 3 } = {}){
  const s = (samples || []).filter(k => k && Number.isFinite(k.t) && isVec3(k.gyro) && isVec3(k.gravity) && len(k.gravity) > 5);
  let total = 0, n = 0;
  for (let i = 0; i < s.length; i++){
    let q = [...QI], j = i, steps = 0;
    while (j + 1 < s.length && s[j + 1].t - s[i].t <= horizonMs){
      const dt = s[j + 1].t - s[j].t;
      if (dt <= 0 || dt > 60){ steps = -1; break; }
      q = integrateGyro(q, scale(add(gyroToDevice(s[j].gyro, order), gyroToDevice(s[j + 1].gyro, order)), .5), dt); j++; steps++;
    }
    if (steps < minSteps) continue;
    // un vettore fisso nel mondo, visto dal dispositivo che ruota di q, diventa q* v q
    const pred = quatRotate(quatConj(q), unit(s[i].gravity)), meas = unit(s[j].gravity);
    total += Math.acos(Math.max(-1, Math.min(1, dot(pred, meas))))/DEG; n++;
  }
  return n ? { meanDeg: total/n, n } : { meanDeg: NaN, n: 0 };
}
