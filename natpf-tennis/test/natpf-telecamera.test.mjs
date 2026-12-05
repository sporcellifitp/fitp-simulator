// Super Shot · telefono come telecamera, lato gioco (solo edizione generica). Il video del telefono entra nella catena
// della webcam (motion_controls.js: enableWebcam({ stream }), setCameraSource, useRemoteStream, remoteStreamEnded):
// - con il video del telefono la camera del computer non si apre MAI (né all'accensione né alla riapertura dopo un blocco);
// - senza, la webcam del computer come prima (getUserMedia una volta, tracce fermate allo spegnimento);
// - fine del video o video fermo: la webcam resta accesa e aspetta il telefono, la salute lo dice con parole sue;
// - una persona per telefono: con la webcam per due (stesso schermo) si usa la webcam del computer, mai il telefono;
// - riga di stato e avvisi sull'immagine (natpf_telecamera.js), solo nel gioco generico.
import test from 'node:test';
import assert from 'node:assert/strict';
import { webcamHealth, webcamHoldText, webcamOpenError, TESTO_DUO } from '../src/natpf/natpf_webcam_watch.js';
import { statoTelecamera, avvisoVideo, telecameraOfferta, sorgenteDi, NatpfTelecamera, TESTO_LAN, AVVISO, TELECAMERA_TEMPI } from '../src/natpf/natpf_telecamera.js';
import { ARGON_TRACK } from '../src/natpf/webcam_argon_track.js';
import { impostaEdizione, edizione } from '../src/natpf/natpf_edition.js';

const { MotionController: MC } = await import('../src/motion_controls.js');

// traccia e stream finti (quelli del telefono arrivano dalla chiamata WebRTC; quelli del computer da getUserMedia)
function fakeStream(){
  const tr = { kind: 'video', readyState: 'live', stopped: false, on: {}, stop(){ this.stopped = true; this.readyState = 'ended'; }, addEventListener(k, f){ this.on[k] = f; }, getSettings: () => ({ width: 1280, height: 720 }), applyConstraints: async () => {} };
  return { tr, getTracks: () => [tr], getVideoTracks: () => [tr] };
}
// controller sul prototipo vero con i campi della webcam; il modello delle mani e il disegno sono finti, la catena dei
// fotogrammi (requestVideoFrameCallback → _watchFrames → _wcStats) è quella vera
function rig(){
  const mc = Object.create(MC.prototype), diag = [], calls = { hands: 0, wcStart: 0, badge: [], notify: [] };
  let frameCb = null;
  const video = { readyState: 0, currentTime: 0, srcObject: null, videoWidth: 0, videoHeight: 0, plays: 0,
    play(){ this.plays++; return new Promise(() => {}); },                     // (WebRTC: il play può aspettare a lungo)
    requestVideoFrameCallback(cb){ frameCb = cb; } };
  Object.assign(mc, {
    webcamMode: 'argon', webcamActive: false, webcamDuo: false, videoElem: video, phoneState: { connected: false },
    handTracker: { reset(){} }, _listeners: { status: [] }, onTrack: d => diag.push(d),
    _ensureMediaPipeHands(){ calls.hands++; this.mpHands = { send: () => Promise.resolve(), setOptions(){}, close(){} }; return Promise.resolve(); },
    _wcStart(){ calls.wcStart++; this._wcStats = { n: 0, frame(){ this.n++; } }; },
    _updateWebcamBadgeUI(on){ calls.badge.push(on); }, _notifyStatus(s){ calls.notify.push(s); },
    _kickInference(){},
  });
  // un fotogramma nuovo del video (come il browser con requestVideoFrameCallback)
  const frame = now => { const cb = frameCb; frameCb = null; cb && cb(now, { captureTime: now }); };
  return { mc, diag, calls, video, frame };
}
// navigator.mediaDevices.getUserMedia contato: con il telefono non deve mai essere chiamato
async function withCamera(fn){
  const had = Object.getOwnPropertyDescriptor(globalThis.navigator, 'mediaDevices');
  const asked = [];
  Object.defineProperty(globalThis.navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: async c => { asked.push(c); return fakeStream(); } } });
  try { return await fn(asked); }
  finally { if (had) Object.defineProperty(globalThis.navigator, 'mediaDevices', had); else delete globalThis.navigator.mediaDevices; }
}

test('telecamera: con il video del telefono la camera del computer non si apre mai, e la catena della webcam gira su quel video', async () => {
  await withCamera(async asked => {
    const { mc, calls, video, frame, diag } = rig();
    const s = fakeStream();
    assert.equal(await mc.enableWebcam({ stream: s }), true);
    assert.equal(asked.length, 0, 'getUserMedia mai chiamato');
    assert.equal(mc.webcamActive, true); assert.equal(mc.webcamRemote, true); assert.equal(mc.webcamSource, 'telefono');
    assert.equal(mc.webcamStream, s); assert.equal(video.srcObject, s);
    assert.equal(calls.hands, 1, 'modello delle mani acceso come con la webcam');
    assert.equal(calls.wcStart, 1); assert.deepEqual(calls.badge, [true]);
    assert.equal(video.plays, 1, 'play chiesto (non aspettato: i fotogrammi arrivano quando la strada è aperta)');
    // fotogrammi del telefono contati dalla catena di sempre
    frame(1000); frame(1033); frame(1066);
    assert.equal(mc._wcStats.n, 3);
    assert.equal(mc.webcamHealth(1100).frameAgeMs, 1100 - 1066);
    assert.equal(mc.webcamHealth(1100).source, 'telefono');
    // stesso stream di nuovo: niente da rifare
    assert.equal(await mc.enableWebcam({ stream: s }), true); assert.equal(calls.hands, 1);
    // camera ferma o «chiusa» (stessi richiami della webcam): con il telefono si aspetta, niente camera del computer
    await mc._reopenCamera('camera ferma', 5000);
    s.tr.on.ended?.();
    await new Promise(r => setTimeout(r, 0));
    assert.equal(asked.length, 0, 'nemmeno alla riapertura');
    assert.equal(mc.webcamActive, true, 'la webcam resta accesa e aspetta il telefono');
    assert.equal(mc.remoteStall.why, 'camera ferma');
    assert.ok(diag.some(d => d.kind === 'riapertura' && d.stato === 'attesa del telefono'));
    // video nuovo del telefono (richiamata): scambiato senza toccare il modello delle mani
    const s2 = fakeStream();
    mc.setCameraSource('telefono');
    assert.equal(await mc.useRemoteStream(s2), true);
    assert.equal(mc.webcamStream, s2); assert.equal(video.srcObject, s2); assert.equal(calls.hands, 1); assert.equal(mc.remoteStall, null);
    assert.ok(diag.some(d => d.kind === 'riapertura' && d.motivo === 'telefono' && d.stato === 'riuscita'));
    // spenta: le tracce del telefono non si fermano da qui (sono della chiamata)
    mc.disableWebcam();
    assert.equal(s2.tr.stopped, false); assert.equal(mc.webcamRemote, false); assert.equal(mc.webcamActive, false);
    assert.equal(asked.length, 0);
  });
});

test('telecamera: sorgente «telefono» senza video ancora: la webcam aspetta il telefono (motivo per il pannello), mai la camera del computer', async () => {
  await withCamera(async asked => {
    const { mc } = rig();
    mc.setCameraSource('telefono');
    // le chiamate senza argomenti di sempre (motore all'avvio della partita, allenamento, pannello)
    assert.equal(await mc.enableWebcam(), false);
    assert.equal(asked.length, 0);
    assert.equal(mc.webcamError.name, 'telefono-attesa');
    assert.equal(webcamOpenError(mc.webcamError).badge, 'Aspetto il telefono');
    assert.equal(webcamHealth(mc.webcamHealth(0)).why, 'telefono spento');
    // il video arriva: la stessa chiamata senza argomenti lo usa
    const s = fakeStream();
    await mc.useRemoteStream(s);
    assert.equal(await mc.enableWebcam(), true);
    assert.equal(mc.webcamStream, s); assert.equal(asked.length, 0);
    // fine del video: la webcam resta accesa, fotogrammi fermi → «telefono fermo» con il suo testo
    mc.remoteStreamEnded(s, 'chiamata chiusa');
    assert.equal(mc.webcamActive, true); assert.equal(mc.remoteStall.why, 'chiamata chiusa');
    const h = webcamHealth(mc.webcamHealth(performance.now() + 5000));
    assert.equal(h.why, 'telefono fermo');
    assert.match(webcamHoldText('telefono fermo'), /telefono non manda più il video/);
    assert.match(webcamHoldText('telefono spento'), /non è collegato/);
    // tornati alla webcam del computer: la webcam del telefono si spegne, la prossima accensione apre la camera
    mc.setCameraSource('computer');
    assert.equal(mc.webcamActive, false);
    assert.equal(s.tr.stopped, false);
  });
});

test('telecamera: senza telefono la webcam del computer come prima (getUserMedia, tracce fermate allo spegnimento)', async () => {
  const { mc } = rig();
  let opens = 0;
  mc._openWebcam = async function(){ opens++; this.webcamActive = true; this.webcamStream = fakeStream(); return true; };
  assert.equal(await mc.enableWebcam(), true);
  assert.equal(opens, 1, 'la strada di sempre (_openWebcam)');
  assert.equal(mc.webcamRemote, undefined); assert.equal(mc.cameraSource, undefined, 'nessuna sorgente toccata');
  const s = mc.webcamStream;
  mc.disableWebcam();
  assert.equal(s.tr.stopped, true, 'la camera del computer si chiude');
  // la salute senza telefono: parole della webcam
  assert.equal(webcamHealth({ active: false }).why, 'webcam spenta');
  assert.equal(mc.webcamHealth(0).source, undefined);
  // con la sorgente «computer» scelta esplicitamente: uguale
  mc.setCameraSource('computer');
  assert.equal(await mc.enableWebcam(), true); assert.equal(opens, 2);
});

test('telecamera: una persona per telefono, nello stesso schermo per due la webcam del computer (mai la webcam per due sul telefono)', async () => {
  await withCamera(async asked => {
    const { mc } = rig();
    mc._applyCameraSize = async () => null;
    mc.setCameraSource('telefono');
    const s = fakeStream();
    await mc.enableWebcam({ stream: s });
    assert.equal(mc.webcamRemote, true);
    mc.setWebcamDuo(true);
    assert.equal(mc.webcamDuo, true);
    assert.equal(mc.cameraSource, 'computer', 'la webcam per due usa la webcam del computer');
    assert.equal(mc.duoTookPhone, true);
    assert.equal(mc.webcamActive, false, 'il video del telefono lasciato');
    // il video del telefono con la webcam per due: rifiutato con il suo motivo
    assert.equal(await mc.enableWebcam({ stream: s }), false);
    assert.equal(mc.webcamError.name, 'telefono-duo');
    assert.equal(webcamOpenError(mc.webcamError).text, TESTO_DUO);
    assert.match(TESTO_DUO, /gioca una persona.*webcam del computer o i telefoni come racchetta/);
    // la scelta del telefono durante la webcam per due si tiene da parte
    mc.setCameraSource('telefono');
    assert.equal(mc.cameraSource, 'computer');
    // spenta la webcam per due: si torna al telefono
    mc.setWebcamDuo(false);
    assert.equal(mc.cameraSource, 'telefono'); assert.equal(mc.duoTookPhone, false);
    assert.equal(asked.length, 0);
  });
  // con la webcam del computer la webcam per due resta com'è (formato della camera chiesto come prima)
  const { mc } = rig();
  const sized = [];
  mc._applyCameraSize = async st => { sized.push(st); return null; };
  mc.webcamStream = fakeStream(); mc.webcamActive = true;
  mc.setWebcamDuo(true);
  assert.equal(mc.webcamDuo, true); assert.equal(mc.cameraSource, undefined); assert.ok(!mc.duoTookPhone);
  assert.equal(sized.length, 1, 'camera della webcam per due al campo visivo più largo, come prima');
  mc.setWebcamDuo(false);
  assert.equal(mc.cameraSource, undefined); assert.equal(sized.length, 2);
});

test('telecamera: riga di stato del pannello (in attesa del telefono · video in arrivo · video fermo) e avvisi sull\'immagine', () => {
  assert.equal(statoTelecamera({ link: 'waiting' }).stato, 'attesa');
  assert.match(statoTelecamera({ link: 'waiting' }).testo, /^In attesa del telefono/);
  assert.equal(statoTelecamera({ link: 'waiting' }).qr, true);
  assert.equal(statoTelecamera({ link: 'lost' }).qr, true);
  assert.equal(statoTelecamera({ link: 'lan' }).testo, TESTO_LAN);
  assert.match(TESTO_LAN, /rete locale senza internet il video del telefono non passa/);
  assert.equal(statoTelecamera({ link: 'connected', phone: { cam: 'denied' } }).stato, 'negata');
  assert.equal(statoTelecamera({ link: 'connected', phone: { cam: 'on', visible: false } }).stato, 'nascosta');
  assert.equal(statoTelecamera({ link: 'connected' }).stato, 'collegato');
  const ok = statoTelecamera({ link: 'connected', stream: true, active: true, frameAgeMs: 30 });
  assert.equal(ok.testo, 'Video in arrivo ✓'); assert.equal(ok.ok, true);
  assert.equal(statoTelecamera({ link: 'connected', stream: true, active: true, frameAgeMs: 2500 }).testo.startsWith('Video fermo'), true);
  assert.equal(statoTelecamera({ link: 'connected', stream: true, active: true, frameAgeMs: 30, duo: true }).testo, TESTO_DUO);
  const v = statoTelecamera({ link: 'connected', stream: true, active: true, frameAgeMs: 30, avviso: 'verticale' });
  assert.equal(v.testo, `Video in arrivo ✓ · ${AVVISO.verticale}`); assert.equal(v.ok, false);
  // avvisi: verticale prima, poi sotto 640 di larghezza; niente senza misure
  assert.equal(avvisoVideo({ w: 720, h: 1280 }), 'verticale');
  assert.equal(avvisoVideo({ w: 480, h: 360 }), 'piccola');
  assert.equal(avvisoVideo({ w: 640, h: 480 }), null);
  assert.equal(avvisoVideo({ w: 1280, h: 720 }), null);
  assert.equal(avvisoVideo({ w: 0, h: 0 }), null);
  assert.equal(AVVISO.verticale, 'Gira il telefono in orizzontale');
  assert.equal(AVVISO.piccola, 'Immagine troppo piccola: avvicina il telefono');
  assert.equal(sorgenteDi('telefono'), 'telefono'); assert.equal(sorgenteDi('boh'), 'computer'); assert.equal(sorgenteDi(null), 'computer');
});

// collegamento finto con la stessa forma di camera-link.js
function fakeLink(){
  const h = {};
  return {
    L: { state: 'off', phone: null, video: 'none' }, session: 'racchetta-cam-prova', token: 'tokenprova12345', stream: null, connected: false, wanted: true, recalls: 0, starts: 0, stops: 0,
    on(k, f){ (h[k] ||= []).push(f); return this; }, emit(k, v){ for (const f of h[k] || []) f(v); },
    start(){ this.starts++; this.L.state = 'waiting'; return Promise.resolve(); }, stop(){ this.stops++; this.L.state = 'off'; },
    want(on){ this.wanted = !!on; }, recall(){ this.recalls++; return this.connected; },
  };
}

test('telecamera nel gioco: la scelta, il video che accende la webcam, la richiamata con il video fermo, l\'avviso che dura', async () => {
  const realNow = performance.now;
  let NOW = 10000; performance.now = () => NOW;
  const store = new Map();
  const hadLs = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) } });
  try {
    const { mc, video, frame } = rig();
    const toasts = [], logs = [];
    const ui = { controller: 'phone', started: 0, selectController(id){ this.controller = id; tc.onController(id); }, startWebcam(){ this.started++; return mc.enableWebcam(); }, toast: t => toasts.push(t), diag: { recorder: { log: (k, v) => logs.push([k, v]) } } };
    const engine = { motionController: mc };
    const link = fakeLink();
    const tc = new NatpfTelecamera(engine, ui, { link });
    assert.equal(tc.attiva, false); assert.equal(link.starts, 0, 'di base la webcam del computer: nessun collegamento');
    assert.equal(link.wanted, false);
    // «Gioca a mano libera: telefono come telecamera»
    tc.usaTelefono();
    assert.equal(store.get('natpf-tennis.telecamera'), 'telefono', 'scelta ricordata');
    assert.equal(ui.controller, 'webcam'); assert.equal(mc.cameraSource, 'telefono');
    assert.equal(link.starts, 1); assert.equal(link.wanted, true, 'il telefono accende la fotocamera');
    assert.equal(mc.webcamActive, false, 'niente video ancora: la webcam aspetta');
    // il video arriva: la webcam si accende da sola sul video del telefono
    const s = fakeStream();
    link.stream = s; link.connected = true; link.L.state = 'connected';
    link.emit('stream', s);
    await new Promise(r => setTimeout(r, 0));
    assert.equal(mc.webcamActive, true); assert.equal(mc.webcamRemote, true); assert.equal(mc.webcamStream, s);
    // fotogrammi: tutto bene
    video.videoWidth = 1280; video.videoHeight = 720;
    frame(NOW); tc.tick(NOW);
    assert.equal(tc.stato(NOW).testo, 'Video in arrivo ✓');
    // video fermo oltre recallMs con la pagina che gira (un giro ogni 100 ms): si chiede al telefono di richiamare
    // (una volta ogni recallEveryMs). Un giro solo, in ritardo di secondi, è la pagina occupata: niente richiamata
    NOW += TELECAMERA_TEMPI.recallMs + 100; tc.tick(NOW);
    assert.equal(link.recalls, 0, 'pagina ferma, non il video: niente richiamata');
    for (let t = 100; t < TELECAMERA_TEMPI.recallMs; t += 100){ NOW += 100; tc.tick(NOW); }
    assert.equal(link.recalls, 0, 'non prima di recallMs di giri regolari');
    NOW += 100; tc.tick(NOW);
    assert.equal(link.recalls, 1);
    NOW += 1000; tc.tick(NOW);
    assert.equal(link.recalls, 1, 'non a ogni giro');
    assert.equal(tc.stato(NOW).stato, 'fermo');
    // il video torna in verticale: l'avviso solo se dura avvisoMs, senza fermare niente
    video.videoWidth = 720; video.videoHeight = 1280;
    for (let t = 0; t <= TELECAMERA_TEMPI.avvisoMs + 200; t += 100){ NOW += 100; frame(NOW); tc.tick(NOW); if (t === 1000) assert.equal(toasts.length, 0, 'non subito (WebRTC parte piccolo)'); }
    assert.deepEqual(toasts, ['Gira il telefono in orizzontale']);
    assert.equal(tc.avviso, 'verticale');
    assert.equal(mc.webcamActive, true, 'la webcam continua');
    assert.ok(logs.some(([k, v]) => k === 'telecamera.avviso' && v.avviso === 'verticale'));
    // fine del video: la webcam aspetta il telefono
    link.stream = null; link.emit('end', { stream: s, why: 'chiamata chiusa' });
    assert.equal(mc.remoteStall.why, 'chiamata chiusa'); assert.equal(mc.webcamActive, true);
    // racchetta di nuovo il telefono: la fotocamera del telefono si spegne
    ui.selectController('phone');
    assert.equal(link.wanted, false);
    // webcam per due con il telefono scelto: la scritta, una volta
    ui.controller = 'webcam'; mc.setWebcamDuo(true);
    tc.tick(NOW += 100); tc.tick(NOW += 100);
    assert.equal(toasts.filter(t => t === TESTO_DUO).length, 1);
    assert.equal(link.wanted, false, 'il telefono non manda video con la webcam per due');
    assert.equal(tc.stato(NOW).testo, TESTO_DUO);
    mc.setWebcamDuo(false);
    tc.tick(NOW += 100);
    assert.equal(mc.cameraSource, 'telefono'); assert.equal(link.wanted, true);
    // tornati alla webcam del computer
    tc.scegli('computer');
    assert.equal(store.get('natpf-tennis.telecamera'), 'computer'); assert.equal(mc.cameraSource, 'computer'); assert.equal(link.wanted, false);
  } finally {
    performance.now = realNow;
    if (hadLs) Object.defineProperty(globalThis, 'localStorage', hadLs); else delete globalThis.localStorage;
  }
});

test('telecamera: offerta solo nel gioco generico (la fiera resta com\'è)', () => {
  try {
    impostaEdizione('torino-2026');
    assert.equal(telecameraOfferta(), false);
    impostaEdizione('generico');
    assert.equal(edizione().id, 'generico');
    assert.equal(telecameraOfferta(), true);
  } finally { impostaEdizione(null); }
  assert.equal(telecameraOfferta({ id: 'generico' }), true);
  assert.equal(telecameraOfferta({ id: 'torino-2026' }), false);
  assert.equal(telecameraOfferta(null), false);
  assert.ok(ARGON_TRACK.reopenEveryMs > 0);
});
