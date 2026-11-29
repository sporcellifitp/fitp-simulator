// Piattaforma multisport · contratti tra controller, piattaforma e sport (docs/multisport/MOTION_CONTROLLER_SPEC.md §2).
// Modulo puro, versionato. Ogni contratto ha: unità, riferimento, campi facoltativi, comportamento con dato mancante.
// NON è ancora usato dal tennis: il tennis continua a parlare il suo protocollo (sw/fo/st…, site/js/tennis/swing-message.js);
// gli adattatori frameFrom* traducono i suoi campioni senza cambiarli (prove: tools/test/platform-contracts.test.mjs).

import { isVec3, gyroToDevice, accelToDevice, len, HANDS } from './motion-frames.js';

export const MOTION_CONTRACT_VERSION = 1;
export const UNITS = Object.freeze({ t: 'ms', gyro: 'deg/s', accel: 'm/s^2', angle: 'deg', speed: 'deg/s' });
// limiti di plausibilità (gli stessi del pacchetto binario del tennis, site/js/tennis/sensor-packet.js)
export const LIMITS = Object.freeze({ gyro: 10000, accel: 2000 });
// fondo scala tipici per la saturazione: giroscopio 2000 °/s (dichiarato dall'app, docs/b71/sensori.md), accelerometro ±8 g
// (DICHIARATO, docs/b71/sensori.md: saturo nel 97% delle partite di tennis). Il CDD di Android garantisce solo 1000 °/s.
export const FULL_SCALE = Object.freeze({ gyro: 2000, accel: 78.5 });

// qualità del campione: bit combinabili
export const QUALITY = Object.freeze({
  SAT_GYRO: 1,        // almeno un asse del giroscopio vicino al fondo scala
  SAT_ACCEL: 2,       // almeno un asse dell'accelerometro vicino al fondo scala
  GAP_BEFORE: 4,      // buco prima di questo campione (oltre 2 periodi e oltre 25 ms, come phone-stats.js)
  TIME_ESTIMATED: 8,  // istante stimato (es. ora d'arrivo), non quello del sensore
  NO_GYRO: 16,        // giroscopio assente
  NO_LINEAR: 32,      // accelerazione lineare assente (solo con gravità)
});
export const SOURCES = Object.freeze(['browser', 'app', 'replay', 'synthetic']);

const finite = x => Number.isFinite(x);
// copia congelata in profondità (array e oggetti semplici): i contratti non si possono cambiare dopo la creazione,
// nemmeno nei vettori o nei dati annidati (revisione del 29/11: prima il congelamento era solo in superficie)
export function frozenCopy(x){
  if (Array.isArray(x)) return Object.freeze(x.map(frozenCopy));
  if (x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype) return Object.freeze(Object.fromEntries(Object.entries(x).map(([k, v]) => [k, frozenCopy(v)])));
  return x;
}
const vec = v => (isVec3(v) ? Object.freeze([v[0], v[1], v[2]]) : null);

/**
 * SensorFrame: un campione del telefono nel riferimento del DISPOSITIVO (motion-frames.js).
 * @typedef {object} SensorFrame
 * @property {number} v contratto (MOTION_CONTRACT_VERSION)
 * @property {number} t ms, orologio monotono del telefono (performance.now o SensorEvent.timestamp convertito)
 * @property {number} seq intero ≥ 0 crescente (perdite: buchi nella sequenza)
 * @property {number[]|null} gyro [ωx, ωy, ωz] °/s; null se assente (QUALITY.NO_GYRO)
 * @property {number[]|null} accel accelerazione senza gravità m/s²; null se assente
 * @property {number[]|null} accelG accelerazione con gravità m/s², segno di Android (a riposo punta in alto)
 * @property {string} source browser | app | replay | synthetic
 * @property {number} quality bit di QUALITY
 */
export function checkSensorFrame(f){
  const e = [];
  if (!f || typeof f !== 'object') return ['non è un oggetto'];
  if (f.v !== MOTION_CONTRACT_VERSION) e.push(`versione ${f.v} diversa da ${MOTION_CONTRACT_VERSION}`);
  if (!finite(f.t) || f.t < 0) e.push('t non valido');
  if (!Number.isInteger(f.seq) || f.seq < 0) e.push('seq non valido');
  for (const k of ['gyro', 'accel', 'accelG']){
    if (f[k] == null) continue;
    if (!isVec3(f[k])) e.push(`${k} non è un vettore di 3 numeri`);
    else if (f[k].some(x => Math.abs(x) > (k === 'gyro' ? LIMITS.gyro : LIMITS.accel))) e.push(`${k} fuori dai limiti`);
  }
  if (f.gyro == null && f.accel == null && f.accelG == null) e.push('nessun vettore');
  if (!SOURCES.includes(f.source)) e.push(`sorgente ${f.source} sconosciuta`);
  if (!Number.isInteger(f.quality) || f.quality < 0 || f.quality > 63) e.push('quality non valido');
  return e;
}
// Dalla qualità d'ingresso si tengono i bit che il campione non può ricalcolare: buco prima, istante stimato e la
// saturazione dichiarata da chi conosce il sensore (es. valori ripetuti al fondo scala, come phone-stats.js). Giroscopio
// o lineare assenti si ricalcolano sempre dai vettori; la saturazione si ricalcola anche dai valori con il fondo scala
// del DISPOSITIVO (fullScale, dal `caps.gyroFS` del telefono o dallo strato device del tuning): con il solo valore
// tipico di 2000 °/s un telefono con il minimo del CDD (1000 °/s) non verrebbe mai segnato (revisione del 29/11).
const KEPT_QUALITY = QUALITY.GAP_BEFORE | QUALITY.TIME_ESTIMATED | QUALITY.SAT_GYRO | QUALITY.SAT_ACCEL;
export function makeSensorFrame({ t, seq = 0, gyro = null, accel = null, accelG = null, source = 'browser', quality = 0, fullScale = FULL_SCALE } = {}){
  const f = { v: MOTION_CONTRACT_VERSION, t, seq, gyro: vec(gyro), accel: vec(accel), accelG: vec(accelG), source, quality: (quality | 0) & KEPT_QUALITY };
  if (f.gyro == null) f.quality |= QUALITY.NO_GYRO;
  if (f.accel == null && f.accelG != null) f.quality |= QUALITY.NO_LINEAR;
  f.quality |= saturationFlags(f, { fullScale: { ...FULL_SCALE, ...fullScale } });
  return checkSensorFrame(f).length ? null : Object.freeze(f);
}
// saturazione: valore oltre la frazione `near` del fondo scala su un asse qualunque
export function saturationFlags(f, { fullScale = FULL_SCALE, near = .98 } = {}){
  let q = 0;
  if (isVec3(f?.gyro) && f.gyro.some(x => Math.abs(x) >= fullScale.gyro*near)) q |= QUALITY.SAT_GYRO;
  const a = isVec3(f?.accelG) ? f.accelG : f?.accel;
  if (isVec3(a) && a.some(x => Math.abs(x) >= fullScale.accel*near)) q |= QUALITY.SAT_ACCEL;
  return q;
}

// ── adattatori dal tennis (nessun cambiamento al tennis: si leggono i suoi oggetti) ──
// Campione grezzo di devicemotion o dell'app: rot nell'ordine del sensore, acc/accG col segno della piattaforma.
export function frameFromRawMotion(raw, { seq = 0, order = 'xyz', accSign = 1, source = 'browser', quality = 0, fullScale = FULL_SCALE } = {}){
  if (!raw) return null;
  return makeSensorFrame({ t: raw.t, seq, gyro: gyroToDevice(raw.rot, order), accel: accelToDevice(raw.acc, accSign), accelG: accelToDevice(raw.accG, accSign), source, quality, fullScale });
}
// Campione del tennis DOPO motion-sign.normalizeSample: accelerazione già col segno di Android, rotazione nell'«ordine
// del codice» [α(z), β(x), γ(y)] (con «Assi: Corretti» su Android è già riordinata; senza, resta quella del sensore: in quel
// caso usare frameFromRawMotion con order 'xyz').
export const frameFromTennisSample = (k, opts = {}) => frameFromRawMotion(k, { ...opts, order: 'zxy', accSign: 1 });
// Pacchetto binario del tennis decodificato (sensor-packet.decodeSensor): rot già normalizzata come sopra.
export function frameFromSensorPacket(p, { source = 'browser', fullScale = FULL_SCALE } = {}){
  if (!p) return null;
  return makeSensorFrame({ t: p.t, seq: p.sequence, gyro: gyroToDevice(p.rot, 'zxy'), accel: p.acc, accelG: p.accG, source, fullScale });
}

// ── primitive e candidati ──
// Primitive di movimento: elementi d'INGRESSO, non colpi sportivi (docs/multisport/SPORTS_COMPARISON.md §3).
export const PRIMITIVES = Object.freeze([
  'still',            // pausa intenzionale / posa neutra (deriva, rumore, gravità)
  'angular-peak',     // picco della velocità angolare (colpo, swing, impatto, rilascio)
  'reversal',         // inversione del verso di rotazione attorno a un asse (fine backswing, apice del pendolo)
  'short-linear',     // movimento lineare breve (spinta del polso, push)
  'long-linear',      // movimento lineare ampio (accompagnamento)
  'wrist-roll',       // rotazione del polso attorno all'asse lungo del telefono (spin, faccia, hook)
  'orientation-hold', // orientamento mantenuto entro una tolleranza (mira, address)
  'pendulum',         // oscillazione a pendolo (bowling)
  'swing-sequence',   // sequenza backswing → transizione → downswing (golf)
  'release',          // rilascio virtuale (bowling): evento stimato, mai un lancio vero
]);
export const PHASES = Object.freeze(['start', 'peak', 'end', 'cancel']);
/**
 * GestureCandidate: una primitiva riconosciuta (o rifiutata) con la sua ragione leggibile.
 * @typedef {object} GestureCandidate
 * @property {number} v
 * @property {string} kind una di PRIMITIVES
 * @property {string} phase start | peak | end | cancel
 * @property {number} t ms (orologio del telefono) dell'evento
 * @property {number} confidence 0…1
 * @property {string[]} reasons codici brevi (es. 'peak>minPeak', 'angle<minAngle')
 * @property {object} data numeri di supporto (unità nel nome: peakDps, angleDeg, durMs…)
 */
export function checkGestureCandidate(c){
  const e = [];
  if (!c || typeof c !== 'object') return ['non è un oggetto'];
  if (c.v !== MOTION_CONTRACT_VERSION) e.push('versione');
  if (!PRIMITIVES.includes(c.kind)) e.push(`primitiva ${c.kind} sconosciuta`);
  if (!PHASES.includes(c.phase)) e.push(`fase ${c.phase} sconosciuta`);
  if (!finite(c.t)) e.push('t non valido');
  if (!finite(c.confidence) || c.confidence < 0 || c.confidence > 1) e.push('confidence fuori da 0…1');
  if (!Array.isArray(c.reasons) || !c.reasons.length || !c.reasons.every(r => typeof r === 'string' && r.length <= 40)) e.push('reasons vuoto o non valido');
  if (c.data != null && typeof c.data !== 'object') e.push('data non è un oggetto');
  return e;
}
export function makeGestureCandidate({ kind, phase = 'peak', t, confidence = 0, reasons = [], data = {} } = {}){
  const c = { v: MOTION_CONTRACT_VERSION, kind, phase, t, confidence: Math.round(confidence*1000)/1000, reasons: [...reasons], data: { ...data } };
  const e = checkGestureCandidate(c);
  if (e.length) throw new TypeError(`GestureCandidate non valido: ${e.join('; ')}`);
  return frozenCopy(c);
}

// ── azione dello sport ──
export const SPORTS = Object.freeze(['tennis', 'table-tennis', 'pickleball', 'golf', 'bowling']);
export const ACTION_SOURCES = Object.freeze(['motion', 'touch', 'assist', 'debug']);
/**
 * SportAction: ciò che l'adattatore di uno sport chiede al gameplay. type e params sono dello sport (es. golf
 * 'swing' { clubSpeedMps, faceDeg, pathDeg, tempo }); la piattaforma controlla solo la busta.
 * @typedef {object} SportAction
 */
export function checkSportAction(a){
  const e = [];
  if (!a || typeof a !== 'object') return ['non è un oggetto'];
  if (a.v !== MOTION_CONTRACT_VERSION) e.push('versione');
  if (!SPORTS.includes(a.sport)) e.push(`sport ${a.sport} sconosciuto`);
  if (typeof a.type !== 'string' || !/^[a-z][a-z0-9-]{1,31}$/.test(a.type)) e.push('type non valido');
  if (!finite(a.t)) e.push('t non valido');
  if (!ACTION_SOURCES.includes(a.source)) e.push(`sorgente ${a.source} sconosciuta`);
  if (!finite(a.confidence) || a.confidence < 0 || a.confidence > 1) e.push('confidence fuori da 0…1');
  if (!a.params || typeof a.params !== 'object') e.push('params mancante');
  else for (const [k, x] of Object.entries(a.params)) if (typeof x === 'number' && !finite(x)) e.push(`param ${k} non finito`);
  if (!Array.isArray(a.reasons)) e.push('reasons mancante');
  return e;
}
export function makeSportAction({ sport, type, t, params = {}, source = 'motion', confidence = 1, reasons = [], candidates = [] } = {}){
  const a = { v: MOTION_CONTRACT_VERSION, sport, type, t, params: { ...params }, source, confidence, reasons: [...reasons], candidates: [...candidates] };
  const e = checkSportAction(a);
  if (e.length) throw new TypeError(`SportAction non valida: ${e.join('; ')}`);
  return frozenCopy(a);
}

// ── ritorno al telefono ──
export const FEEDBACK_KINDS = Object.freeze(['status', 'error', 'hint', 'confirm']);
export const HAPTIC = Object.freeze({ maxPulses: 5, maxPulseMs: 400 });
export function makeControllerFeedback({ kind = 'status', code, text = '', haptic = null } = {}){
  const e = [];
  if (!FEEDBACK_KINDS.includes(kind)) e.push(`tipo ${kind} sconosciuto`);
  if (typeof code !== 'string' || !/^[a-z][a-z0-9.-]{1,39}$/.test(code)) e.push('code non valido');
  if (typeof text !== 'string' || text.length > 80) e.push('text oltre 80 caratteri');
  if (haptic != null && (!Array.isArray(haptic) || haptic.length > HAPTIC.maxPulses || !haptic.every(x => Number.isInteger(x) && x >= 0 && x <= HAPTIC.maxPulseMs))) e.push('haptic non valido');
  if (e.length) throw new TypeError(`ControllerFeedback non valido: ${e.join('; ')}`);
  // la vibrazione non è mai l'unico segnale (iPhone non la offre nel browser): text o code bastano da soli
  return frozenCopy({ v: MOTION_CONTRACT_VERSION, kind, code, text, haptic: haptic ? [...haptic] : null });
}

// ── profilo di calibrazione ──
export const GRIPS = Object.freeze(['racchetta', 'palmo', 'martello', 'paddle', 'mazza', 'bowling', 'libera']);
/**
 * CalibrationProfile comune: ciò che vale per ogni sport. Le estensioni di uno sport stanno in sports[sportId] e non
 * toccano quelle degli altri (tuning.js le legge solo per lo sport attivo).
 * gravity/forward: unitari nel riferimento D, dalla posa neutra; gyroBias °/s; noiseDps p90 del tremolio a riposo;
 * amplitude: scala personale dei gesti (1 = tipica); sensitivity 0,5…2; simplified: modalità principianti.
 */
export function makeCalibrationProfile({ hand = 'right', grip = 'libera', gravity = null, forward = null, gyroBias = [0, 0, 0], noiseDps = 5, amplitude = 1, sensitivity = 1, simplified = false, sports = {} } = {}){
  const e = [];
  if (!HANDS.includes(hand)) e.push('mano non valida');
  if (!GRIPS.includes(grip)) e.push('impugnatura non valida');
  for (const [k, x] of [['gravity', gravity], ['forward', forward]]) if (x != null && (!isVec3(x) || Math.abs(len(x) - 1) > .05)) e.push(`${k} non unitario`);
  if (!isVec3(gyroBias) || len(gyroBias) > 5) e.push('gyroBias oltre 5 °/s (era un movimento, non la deriva)');
  if (!finite(noiseDps) || noiseDps < 0 || noiseDps > 60) e.push('noiseDps fuori da 0…60');
  if (!finite(amplitude) || amplitude < .2 || amplitude > 3) e.push('amplitude fuori da 0,2…3');
  if (!finite(sensitivity) || sensitivity < .5 || sensitivity > 2) e.push('sensitivity fuori da 0,5…2');
  if (!sports || typeof sports !== 'object' || Object.keys(sports).some(s => !SPORTS.includes(s))) e.push('sports con uno sport sconosciuto');
  if (e.length) throw new TypeError(`CalibrationProfile non valido: ${e.join('; ')}`);
  return frozenCopy({ v: MOTION_CONTRACT_VERSION, hand, grip, gravity: vec(gravity), forward: vec(forward), gyroBias: vec(gyroBias), noiseDps, amplitude, sensitivity, simplified: !!simplified, sports });
}
// nuova versione del profilo con l'estensione di UN solo sport cambiata: gli altri sport restano identici
export function withSportCalibration(profile, sport, values){
  if (!SPORTS.includes(sport)) throw new RangeError(`sport ${sport} sconosciuto`);
  return makeCalibrationProfile({ ...profile, sports: { ...profile.sports, [sport]: { ...(profile.sports[sport] || {}), ...values } } });
}

// ── telemetria ──
// Mai dati personali né grezzi nel registro di sessione (stesse regole del registro dello stand,
// natpf-tennis/src/natpf/registro/registro_formato.js): elenco chiuso di campi per tipo di riga, campi vietati sempre tolti.
export const TELEMETRY_FORBIDDEN = Object.freeze(['nome', 'name', 'email', 'ip', 'ua', 'userAgent', 'token', 'id', 'sessione', 'video', 'audio', 'campioni', 'samples', 'rot', 'acc', 'accG', 'url', 'ssid', 'bssid']);
// Valori ammessi in una riga: numeri finiti, sì/no, stringhe brevi senza aspetto di dati personali, elenchi corti di
// numeri (es. la forma di un gesto). Oggetti annidati e altri tipi si tolgono sempre (revisione del 29/11: prima un
// oggetto annidato con nome, email e indirizzo passava intero).
const TELEMETRY_LIST_MAX = 16;
const personalLike = x => x.length > 64 || /@|https?:\/\/|\b\d{1,3}(\.\d{1,3}){3}\b/.test(x);
const telemetryValueOk = x => (typeof x === 'number' && finite(x)) || typeof x === 'boolean' || (typeof x === 'string' && !personalLike(x))
  || (Array.isArray(x) && x.length <= TELEMETRY_LIST_MAX && x.every(v => typeof v === 'number' && finite(v)));
export function sanitizeTelemetry(event, allowed = []){
  if (!event || typeof event.k !== 'string' || !finite(event.t)) return null;
  const keep = new Set(['k', 't', 'sport', ...allowed]), out = {}, dropped = [];
  for (const [k, x] of Object.entries(event)){
    if (TELEMETRY_FORBIDDEN.includes(k) || !keep.has(k) || !telemetryValueOk(x)){ dropped.push(k); continue; }
    out[k] = Array.isArray(x) ? [...x] : x;
  }
  return { row: out, dropped };
}
