// Piattaforma multisport · contratti (site/js/platform/motion-contracts.js): validazione, adattatori dal tennis,
// isolamento della calibrazione per sport, telemetria senza dati personali.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MOTION_CONTRACT_VERSION, QUALITY, makeSensorFrame, checkSensorFrame, frameFromRawMotion, frameFromTennisSample,
  frameFromSensorPacket, makeGestureCandidate, makeSportAction, makeControllerFeedback, makeCalibrationProfile,
  withSportCalibration, sanitizeTelemetry,
} from '../../site/js/platform/motion-contracts.js';
import { normalizeSample } from '../../site/js/tennis/motion-sign.js';
import { encodeSensor, decodeSensor } from '../../site/js/tennis/sensor-packet.js';
import { WINDOWS_2810 } from './session-28-10.data.mjs';

test('SensorFrame: campione valido, congelato, con le qualità calcolate', () => {
  const f = makeSensorFrame({ t: 12.5, seq: 3, gyro: [1, 2, 3], accel: null, accelG: [0, 9.8, 0] });
  assert.equal(f.v, MOTION_CONTRACT_VERSION);
  assert.ok(Object.isFrozen(f));
  assert.equal(f.quality & QUALITY.NO_LINEAR, QUALITY.NO_LINEAR);
  assert.equal(f.quality & QUALITY.NO_GYRO, 0);
  const sat = makeSensorFrame({ t: 1, gyro: [1999, 0, 0], accelG: [0, 80, 0] });
  assert.equal(sat.quality & (QUALITY.SAT_GYRO | QUALITY.SAT_ACCEL), QUALITY.SAT_GYRO | QUALITY.SAT_ACCEL);
  const noGyro = makeSensorFrame({ t: 1, accel: [0, 0, 0], accelG: [0, 9.8, 0] });
  assert.equal(noGyro.gyro, null); assert.equal(noGyro.quality & QUALITY.NO_GYRO, QUALITY.NO_GYRO);
});

test('SensorFrame: i campioni non validi si rifiutano con il motivo', () => {
  assert.equal(makeSensorFrame({ t: -1, gyro: [0, 0, 0] }), null);
  assert.equal(makeSensorFrame({ t: 1 }), null);                                 // nessun vettore
  assert.equal(makeSensorFrame({ t: 1, gyro: [0, 0, 20000] }), null);            // oltre i limiti del pacchetto del tennis
  assert.equal(makeSensorFrame({ t: 1, gyro: [0, 0, 0], source: 'webcam' }), null);
  assert.deepEqual(checkSensorFrame({ v: 1, t: 1, seq: 0, gyro: [0, 0, NaN], accel: null, accelG: null, source: 'browser', quality: 0 }),
    ['gyro non è un vettore di 3 numeri']);
  assert.ok(checkSensorFrame({ v: 2, t: 1, seq: 0, gyro: [0, 0, 0], source: 'browser', quality: 0 })[0].startsWith('versione'));
});

test('adattatori: il campione del tennis (dopo normalizeSample) e il grezzo danno lo stesso SensorFrame', () => {
  for (const r of WINDOWS_2810.dritto.slice(0, 20)){
    const raw = { t: 1000 + r[0], rot: r.slice(1, 4), acc: r.slice(4, 7), accG: r.slice(7, 10) };
    // Android con «Assi: Corretti»: il tennis riordina in [z,x,y]
    const a = frameFromTennisSample(normalizeSample(raw, 1, 'chrome')), b = frameFromRawMotion(raw, { order: 'xyz' });
    assert.deepEqual(a.gyro, b.gyro); assert.deepEqual(a.accelG, b.accelG);
  }
  // iPhone (segno dell'accelerazione girato, ordine W3C presunto: non verificato su un iPhone vero)
  const ios = { t: 5, rot: [10, 20, 30], acc: [.1, .2, .3], accG: [0, -9.8, 0] };
  const a = frameFromTennisSample(normalizeSample(ios, -1, 'w3c')), b = frameFromRawMotion(ios, { order: 'zxy', accSign: -1 });
  const plain = x => JSON.parse(JSON.stringify(x));   // il tennis gira il segno con «−x» (dà −0), qui con «0 − x»
  assert.deepEqual(plain(a), plain(b));
  assert.deepEqual(plain(a.accelG), [0, 9.8, 0]);
});

test('adattatori: il pacchetto binario del tennis (52 byte) decodificato dà lo stesso campione, a meno del float32', () => {
  const r = WINDOWS_2810.rovescio[30], raw = { t: 1000 + r[0], rot: r.slice(1, 4), acc: r.slice(4, 7), accG: r.slice(7, 10) };
  const k = normalizeSample(raw, 1, 'chrome'), p = decodeSensor(encodeSensor(k, 42));
  const f = frameFromSensorPacket(p), g = frameFromTennisSample(k);
  assert.equal(f.seq, 42); assert.equal(f.t, g.t);
  f.gyro.forEach((x, i) => assert.ok(Math.abs(x - g.gyro[i]) < 1e-3));
});

test('GestureCandidate e SportAction: la busta è controllata, i parametri dello sport no', () => {
  const c = makeGestureCandidate({ kind: 'angular-peak', t: 10, confidence: .8, reasons: ['peak>=minPeak'], data: { peakDps: 900 } });
  assert.ok(Object.isFrozen(c));
  assert.throws(() => makeGestureCandidate({ kind: 'dritto', t: 10, reasons: ['x'] }), /primitiva/);   // i colpi non sono primitive
  assert.throws(() => makeGestureCandidate({ kind: 'still', t: 10, reasons: [] }), /reasons/);         // ogni decisione ha un perché
  const a = makeSportAction({ sport: 'golf', type: 'swing', t: 100, params: { clubSpeedMps: 31.2, faceDeg: -2 }, confidence: .7, reasons: ['sequence-ok'] });
  assert.equal(a.params.faceDeg, -2);
  assert.throws(() => makeSportAction({ sport: 'padel', type: 'smash', t: 1 }), /sport/);
  assert.throws(() => makeSportAction({ sport: 'bowling', type: 'release', t: 1, params: { speed: Infinity } }), /non finito/);
});

test('ControllerFeedback: la vibrazione è limitata e non è mai obbligatoria', () => {
  const f = makeControllerFeedback({ kind: 'hint', code: 'golf.swing-short', text: 'Swing corto: porta più indietro le mani', haptic: [30] });
  assert.equal(f.code, 'golf.swing-short');
  assert.ok(makeControllerFeedback({ kind: 'confirm', code: 'ready' }).haptic === null);
  assert.throws(() => makeControllerFeedback({ code: 'x.y', haptic: [1000] }), /haptic/);
  assert.throws(() => makeControllerFeedback({ code: 'Ok!' }), /code/);
});

test('CalibrationProfile: la calibrazione di uno sport non cambia quella degli altri', () => {
  const base = makeCalibrationProfile({ hand: 'left', grip: 'paddle', gravity: [0, 1, 0], sports: { bowling: { releaseLeadMs: 40 } } });
  const golf = withSportCalibration(base, 'golf', { backswingDeg: 110 });
  assert.deepEqual(golf.sports.bowling, base.sports.bowling);
  assert.equal(golf.sports.golf.backswingDeg, 110);
  assert.equal(base.sports.golf, undefined);                           // il profilo di prima non è cambiato
  assert.equal(golf.hand, 'left');
  assert.throws(() => makeCalibrationProfile({ gyroBias: [8, 0, 0] }), /deriva/);
  assert.throws(() => makeCalibrationProfile({ sports: { curling: {} } }), /sport/);
});

test('telemetria: campi fuori elenco, vietati o con aspetto di dati personali si tolgono', () => {
  const { row, dropped } = sanitizeTelemetry({ k: 'colpo', t: 1, sport: 'golf', peakDps: 900, nome: 'Mario', note: 'mario@example.com', ua: 'Android' }, ['peakDps', 'note']);
  assert.deepEqual(row, { k: 'colpo', t: 1, sport: 'golf', peakDps: 900 });
  assert.deepEqual(dropped.sort(), ['nome', 'note', 'ua']);
  assert.equal(sanitizeTelemetry({ t: 1 }), null);
});

test('contratti congelati in profondità: vettori, motivi, dati, parametri e profili non si cambiano dopo la creazione', () => {
  // revisione del 29/11: prima il congelamento era solo in superficie
  const f = makeSensorFrame({ t: 1, gyro: [1, 2, 3], accelG: [0, 9.8, 0] });
  assert.throws(() => { f.gyro[0] = 1e9; }, TypeError);
  const axis = [0, 1, 0];
  const c = makeGestureCandidate({ kind: 'angular-peak', t: 1, reasons: ['x'], data: { axis } });
  assert.throws(() => { c.reasons.push('y'); }, TypeError);
  assert.throws(() => { c.data.peakDps = -5; }, TypeError);
  axis[1] = 99; assert.equal(c.data.axis[1], 1);            // copia, non lo stesso array del chiamante
  const a = makeSportAction({ sport: 'golf', type: 'swing', t: 1, params: { face: [1, 2] } });
  assert.throws(() => { a.params.face[0] = 0; }, TypeError);
  const p = makeCalibrationProfile({ gravity: [0, 1, 0], sports: { golf: { backswingDeg: 100 } } });
  assert.throws(() => { p.gravity[1] = 50; }, TypeError);
  assert.throws(() => { p.gyroBias[0] = 999; }, TypeError);
  assert.throws(() => { p.sports.golf.backswingDeg = 1; }, TypeError);
});

test('SensorFrame: la qualità si ricalcola dai vettori; dall\'ingresso restano solo buco e istante stimato', () => {
  const noGyro = makeSensorFrame({ t: 1, accelG: [0, 9.8, 0] });
  const withGyro = makeSensorFrame({ ...noGyro, gyro: [1, 2, 3] });
  assert.equal(withGyro.quality & QUALITY.NO_GYRO, 0);
  // buco, istante stimato e saturazione dichiarata da chi conosce il sensore restano; NO_GYRO dichiarato a torto no
  const kept = makeSensorFrame({ t: 1, gyro: [0, 0, 0], quality: QUALITY.GAP_BEFORE | QUALITY.TIME_ESTIMATED | QUALITY.SAT_GYRO | QUALITY.NO_GYRO });
  assert.equal(kept.quality, QUALITY.GAP_BEFORE | QUALITY.TIME_ESTIMATED | QUALITY.SAT_GYRO);
});

test('saturazione con il fondo scala del dispositivo (revisione del 29/11): a 1000 °/s il telefono del CDD minimo è segnato', () => {
  const r = { t: 1, rot: [999, 0, 0], acc: [0, 0, 0], accG: [0, 9.8, 0] };
  assert.equal(frameFromRawMotion(r).quality & QUALITY.SAT_GYRO, 0);                          // con 2000 °/s di base no
  assert.equal(frameFromRawMotion(r, { fullScale: { gyro: 1000 } }).quality & QUALITY.SAT_GYRO, QUALITY.SAT_GYRO);
  const sat = makeSensorFrame({ t: 1, gyro: [0, 0, 0], accelG: [0, 40, 0], fullScale: { accel: 39.2 } });
  assert.equal(sat.quality & QUALITY.SAT_ACCEL, QUALITY.SAT_ACCEL);                          // ±4 g
});

test('telemetria: l\'identificativo anonimo di sessione si scrive come «anonSid» (id e sessione restano vietati)', () => {
  const { row, dropped } = sanitizeTelemetry({ k: 'partita', t: 1, anonSid: 'k7f3q9x2', id: 'k7f3q9x2', sessione: 'x' }, ['anonSid', 'id', 'sessione']);
  assert.deepEqual(row, { k: 'partita', t: 1, anonSid: 'k7f3q9x2' });
  assert.deepEqual(dropped.sort(), ['id', 'sessione']);
});

test('telemetria: oggetti annidati e valori non semplici si tolgono anche se il campo è ammesso', () => {
  const { row, dropped } = sanitizeTelemetry({ k: 'colpo', t: 1, meta: { nome: 'Mario', email: 'm@x.it', ip: '10.0.0.7' }, trace: [[1, 2, 3]], sh: [0.1, -0.2, 0.3], ok: true }, ['meta', 'trace', 'sh', 'ok']);
  assert.deepEqual(row, { k: 'colpo', t: 1, sh: [0.1, -0.2, 0.3], ok: true });
  assert.deepEqual(dropped.sort(), ['meta', 'trace']);
});
