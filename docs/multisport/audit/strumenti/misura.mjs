// Rigioca i campioni veri del 28/10 nella catena del telefono del tennis (audit A1, appendice). Uso, dalla radice:
//   node docs/multisport/audit/strumenti/misura.mjs
const R = new URL('../../../../', import.meta.url).href;
const { createSwingDetector } = await import(R + 'site/js/tennis/swing-detect.js');
const { createFaceTracker } = await import(R + 'site/js/tennis/face-tracker.js');
const { strokeShape } = await import(R + 'site/js/tennis/stroke-shape.js');
const { swingMessage } = await import(R + 'site/js/tennis/swing-message.js');
const { encodeSensor, SENSOR_HZ } = await import(R + 'site/js/tennis/sensor-packet.js');
const { normalizeSample } = await import(R + 'site/js/tennis/motion-sign.js');
const { PROFILE_2810, WINDOWS_2810 } = await import(R + 'tools/test/session-28-10.data.mjs');
const sizes = [], detect = [], intervals = [], binSent = [];
for (const [name, rows] of Object.entries(WINDOWS_2810)){
  const det = createSwingDetector(), face = createFaceTracker({ quietHold: 400, relax: 2.5 });
  det.setProfile(PROFILE_2810); det.run(); det.setContext('play'); det.setPrepMode(true); det.setExpect(0);
  face.setRest(PROFILE_2810.gravity, PROFILE_2810.bias);
  det.on('swing', s => { s.face = face.strokeFace(s.peakT, s.t - s.dur); s.head = face.headAt(s.peakT, s.axis); s.shape = strokeShape(face.history(), face.up, { peakT: s.peakT });
    const m = swingMessage(s, { flags: { lob: !!s.lob, slice: !!s.slice, drop: !!s.drop }, faceRef: PROFILE_2810.faceRef, rtt: 20, now: s.t + 1, sampleHz: 60, seq: 1, gapMs: null });
    sizes.push(JSON.stringify(m).length); detect.push(s.detectMs); });
  let prev = null, lastSent = -Infinity, nSent = 0, n = 0, t0 = null, t1 = null;
  for (const r of rows){
    const k = normalizeSample({ t: 1000 + r[0], rot: r.slice(1, 4), acc: r.slice(4, 7), accG: r.slice(7, 10) }, 1, 'w3c');
    if (prev != null) intervals.push(k.t - prev); prev = k.t; n++; t0 ??= k.t; t1 = k.t;
    if (k.t - lastSent >= 1000/SENSOR_HZ){ const p = encodeSensor(k, nSent); if (p){ lastSent = k.t; nSent++; } }
    face.feed(k); det.feed(k);
  }
  binSent.push([name, n, nSent, +((t1 - t0)/1000).toFixed(2)]);
}
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p*s.length))]; };
console.log('finestre', Object.keys(WINDOWS_2810).length, 'campioni', intervals.length + Object.keys(WINDOWS_2810).length);
console.log('intervallo campioni ms: p50', q(intervals, .5), 'p95', q(intervals, .95), 'max', Math.max(...intervals), 'min', Math.min(...intervals));
console.log('colpi', sizes.length, 'JSON sw byte: min', Math.min(...sizes), 'p50', q(sizes, .5), 'max', Math.max(...sizes));
console.log('detectMs (picco→fire) ms:', detect.map(x => x).join(','));
console.log('binari [finestra, campioni, pacchetti, s]:', JSON.stringify(binSent));
const fo = { t: 'fo', k: 123456.7, y: -12.34, p: 5.67, r: -1.23 }; console.log('fo byte ~', JSON.stringify(fo).length);
const rs = { t: 'rs', q: 1234, k: 123456.7, r: [-123.4, 456.7, 12.3], a: [1.23, -4.56, 7.89], g: [1.23, 9.81, -0.45] }; console.log('rs byte ~', JSON.stringify(rs).length);
