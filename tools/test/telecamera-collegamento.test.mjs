// Super Shot · telefono come telecamera, lato computer (site/js/tennis/camera-link.js). Con un Peer finto (canali e
// chiamate di PeerJS): il computer risponde SOLO alla chiamata del telefono ammesso con il QR (stesso peer del canale,
// chiave di ripresa giusta nei metadati); la fine del video arriva come evento «end»; il telefono che si ricollega con la
// sua chiave rientra e richiama; LAN pura e app per la TV: niente video (stato 'lan').
import test from 'node:test';
import assert from 'node:assert/strict';

class Emitter {
  constructor(){ this.h = {}; }
  on(k, f){ (this.h[k] ||= []).push(f); return this; }
  emit(k, v){ for (const f of this.h[k] || []) f(v); }
}
class FakeConn extends Emitter {
  constructor(peer){ super(); this.peer = peer; this.open = false; this.sent = []; this.closed = false; }
  send(m){ this.sent.push(m); }
  close(){ if (this.closed) return; this.open = false; this.closed = true; this.emit('close'); }
}
class FakeTrack extends Emitter {
  constructor(){ super(); this.kind = 'video'; this.readyState = 'live'; }
  addEventListener(k, f){ this.on(k, f); }
  end(){ this.readyState = 'ended'; this.emit('ended'); }
}
class FakeStream { constructor(){ this.t = new FakeTrack(); } getVideoTracks(){ return [this.t]; } getTracks(){ return [this.t]; } }
class FakeCall extends Emitter {
  constructor(peer, metadata){ super(); this.peer = peer; this.metadata = metadata; this.answered = false; this.closed = false; this.peerConnection = null; }
  answer(s){ this.answered = true; this.answerStream = s; }
  close(){ if (this.closed) return; this.closed = true; this.emit('close'); }
}
class FakePeer extends Emitter {
  constructor(id, options){ super(); this.id = id; this.options = options; this.destroyed = false; FakePeer.all.push(this); FakePeer.last = this; }
  destroy(){ this.destroyed = true; }
}
FakePeer.all = [];

function setup(search = ''){
  globalThis.window = { Peer: FakePeer };
  globalThis.location = { search, href: 'https://gioco.example/', protocol: 'https:' };
}
// telefono che si presenta con il codice del QR: canale aperto, hello, welcome
function pair(link, peerId = 'telecamera-aaaa', hello = { t: 'hello', role: 'camera', v: 1, k: link.token }){
  const c = new FakeConn(peerId);
  FakePeer.last.emit('connection', c);
  c.open = true; c.emit('open');
  c.emit('data', hello);
  return c;
}

test('telecamera: abbinamento con il QR, solo il ruolo «camera», un telefono alla volta', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  setup();
  const { createCameraLink } = await import('../../site/js/tennis/camera-link.js');
  const { CAMERA_PREFIX } = await import('../../site/js/tennis/pairing.js');
  const link = createCameraLink({ peerLib: FakePeer });
  await link.start();
  try {
    assert.ok(link.session.startsWith(CAMERA_PREFIX), 'sessione con il prefisso della telecamera, non quello della racchetta');
    assert.equal(FakePeer.last.id, link.session);
    FakePeer.last.emit('open');
    assert.equal(link.L.state, 'waiting');
    // la racchetta (o il telecomando) con il codice giusto: rifiutata, il codice resta valido
    const racket = pair(link, 'racchetta-x', { t: 'hello', v: 2, k: link.token });
    assert.deepEqual(racket.sent[0], { t: 'deny', why: 'role' });
    const tok = link.token;
    const c = pair(link);
    assert.equal(c.sent[0].t, 'welcome'); assert.equal(c.sent[0].on, 1); assert.ok(c.sent[0].r.length >= 10);
    assert.equal(link.L.state, 'connected'); assert.equal(link.connected, true);
    assert.notEqual(link.token, tok, 'il codice del QR vale una volta sola');
    // un secondo telefono con il codice nuovo: occupato
    const other = pair(link, 'telecamera-bbbb');
    assert.deepEqual(other.sent[0], { t: 'deny', why: 'busy' });
    // codice sbagliato
    link.forget();
    const bad = pair(link, 'telecamera-cccc', { t: 'hello', role: 'camera', v: 1, k: 'sbagliato123456' });
    assert.equal(bad.sent[0].t, 'deny');
  } finally { link.stop(); }
});

test('telecamera: risponde solo alla chiamata del telefono ammesso, con la sua chiave; «stream» ed «end»', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  setup();
  const { createCameraLink } = await import('../../site/js/tennis/camera-link.js');
  const link = createCameraLink({ peerLib: FakePeer });
  const got = [], ended = [];
  link.on('stream', s => got.push(s)).on('end', e => ended.push(e));
  await link.start();
  try {
    FakePeer.last.emit('open');
    // chiamata prima di qualunque abbinamento: chiusa
    const early = new FakeCall('telecamera-aaaa', { r: 'qualcosa1234' });
    FakePeer.last.emit('call', early);
    assert.equal(early.closed, true); assert.equal(early.answered, false);
    const c = pair(link);
    const r = c.sent[0].r;
    // un altro peer con la chiave giusta (copiata): chiusa
    const thief = new FakeCall('telecamera-zzzz', { r });
    FakePeer.last.emit('call', thief);
    assert.equal(thief.closed, true); assert.equal(thief.answered, false);
    // lo stesso telefono senza chiave o con quella sbagliata: chiusa
    for (const md of [{}, { r: 'sbagliata123456' }, null]){
      const m = new FakeCall('telecamera-aaaa', md);
      FakePeer.last.emit('call', m);
      assert.equal(m.closed, true); assert.equal(m.answered, false);
    }
    assert.equal(got.length, 0);
    // la chiamata giusta: risposta senza camera (il computer riceve soltanto)
    const call = new FakeCall('telecamera-aaaa', { r, f: 'environment' });
    FakePeer.last.emit('call', call);
    assert.equal(call.answered, true); assert.equal(call.answerStream, undefined);
    const s = new FakeStream();
    call.emit('stream', s);
    assert.equal(got.length, 1); assert.equal(got[0], s); assert.equal(link.stream, s);
    assert.equal(link.L.video, 'arriving');
    // stato del telefono (st): letto e girato a chi ascolta
    c.emit('data', { t: 'st', cam: 'on', f: 'environment', w: 1280, h: 720, fps: 30, vis: 1 });
    assert.deepEqual(link.L.phone, { cam: 'on', facing: 'environment', w: 1280, h: 720, fps: 30, visible: true });
    // traccia finita (fotocamera chiusa dal sistema): «end» con lo stream di prima
    s.t.end();
    assert.equal(ended.length, 1); assert.equal(ended[0].stream, s); assert.equal(ended[0].why, 'video finito');
    assert.equal(link.stream, null); assert.equal(link.L.video, 'stopped');
    assert.equal(call.closed, true);
    // richiamata dello stesso telefono: video nuovo
    const again = new FakeCall('telecamera-aaaa', { r });
    FakePeer.last.emit('call', again);
    const s2 = new FakeStream();
    again.emit('stream', s2);
    assert.equal(got.length, 2); assert.equal(link.stream, s2);
    // chiamata chiusa dal telefono: «end»
    again.close();
    assert.equal(ended.length, 2); assert.equal(ended[1].stream, s2); assert.equal(ended[1].why, 'chiamata chiusa');
  } finally { link.stop(); }
});

test('telecamera: il video si chiede e si spegne (on), la richiamata (recall), il telefono muto si stacca', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  setup();
  const { createCameraLink } = await import('../../site/js/tennis/camera-link.js');
  const { LIFE } = await import('../../site/js/tennis/link-life.js');
  const link = createCameraLink({ peerLib: FakePeer });
  const ended = [];
  link.on('end', e => ended.push(e));
  await link.start();
  try {
    FakePeer.last.emit('open');
    link.want(false);
    const c = pair(link);
    assert.equal(c.sent[0].on, 0, 'il video non serve: il telefono tiene la fotocamera spenta');
    const r = c.sent[0].r;
    // con il video non richiesto la chiamata si chiude
    const m0 = new FakeCall('telecamera-aaaa', { r });
    FakePeer.last.emit('call', m0);
    assert.equal(m0.closed, true);
    link.want(true);
    assert.deepEqual(c.sent.at(-1), { t: 'on', v: 1 });
    const m = new FakeCall('telecamera-aaaa', { r });
    FakePeer.last.emit('call', m);
    const s = new FakeStream(); m.emit('stream', s);
    assert.equal(link.recall(), true);
    assert.deepEqual(c.sent.at(-1), { t: 'recall' });
    // video non più richiesto: chiamata chiusa, «end», il telefono spegne la fotocamera
    link.want(false);
    assert.equal(m.closed, true); assert.equal(ended.at(-1).stream, s);
    assert.deepEqual(c.sent.at(-1), { t: 'on', v: 0 });
    link.want(true);
    // battito al telefono ogni secondo
    const before = c.sent.length;
    t.mock.timers.tick(LIFE.tickMs);
    assert.ok(c.sent.slice(before).some(x => x.t === 'hb'));
    // il telefono tace per più di LIFE.silentMs: scollegato, si aspetta che si ricolleghi
    t.mock.timers.tick(LIFE.silentMs + 2*LIFE.tickMs);
    assert.equal(link.L.state, 'lost'); assert.equal(link.connected, false); assert.equal(c.closed, true);
  } finally { link.stop(); }
});

test('telecamera: il telefono che si ricollega con la sua chiave rientra senza QR e la sua nuova chiamata vale', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  setup();
  const { createCameraLink } = await import('../../site/js/tennis/camera-link.js');
  const link = createCameraLink({ peerLib: FakePeer });
  const got = [];
  link.on('stream', s => got.push(s));
  await link.start();
  try {
    FakePeer.last.emit('open');
    const c = pair(link);
    const r = c.sent[0].r;
    c.close();
    assert.equal(link.L.state, 'lost');
    // indirizzo nuovo del telefono (ogni tentativo ne ha uno), stessa chiave di ripresa
    const c2 = pair(link, 'telecamera-nuovo', { t: 'hello', role: 'camera', v: 1, r });
    assert.equal(c2.sent[0].t, 'welcome'); assert.equal(c2.sent[0].r, r);
    assert.equal(link.L.state, 'connected');
    assert.equal(link.L.pairs, 1, 'un abbinamento solo: la ripresa non conta');
    // la chiamata dal vecchio indirizzo non vale più; quella dal nuovo sì
    const old = new FakeCall('telecamera-aaaa', { r });
    FakePeer.last.emit('call', old);
    assert.equal(old.closed, true);
    const fresh = new FakeCall('telecamera-nuovo', { r });
    FakePeer.last.emit('call', fresh);
    assert.equal(fresh.answered, true);
    fresh.emit('stream', new FakeStream());
    assert.equal(got.length, 1);
    // «Scollega»: bye, la chiave non vale più
    link.forget();
    assert.deepEqual(c2.sent.at(-1), { t: 'bye' });
    const c3 = pair(link, 'telecamera-nuovo2', { t: 'hello', role: 'camera', v: 1, r });
    assert.equal(c3.sent[0].t, 'deny');
  } finally { link.stop(); }
});

test('telecamera: pagina del gioco ricaricata, il telefono rientra con la sessione ricordata (memoria della scheda)', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  setup();
  const { createCameraLink, cameraMemo, CAMERA_MEMO_KEY } = await import('../../site/js/tennis/camera-link.js');
  const data = new Map(), store = { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: k => data.delete(k) };
  const a = createCameraLink({ peerLib: FakePeer, memo: cameraMemo(store) });
  await a.start(); FakePeer.last.emit('open');
  const c = pair(a);
  const r = c.sent[0].r, session = a.session;
  assert.ok(data.has(CAMERA_MEMO_KEY));
  a.stop();
  const b = createCameraLink({ peerLib: FakePeer, memo: cameraMemo(store) });
  assert.equal(b.session, session);
  await b.start(); FakePeer.last.emit('open');
  try {
    const c2 = pair(b, 'telecamera-dopo', { t: 'hello', role: 'camera', v: 1, r });
    assert.equal(c2.sent[0].t, 'welcome');
    // memoria non valida (prefisso della racchetta): ignorata
    store.setItem(CAMERA_MEMO_KEY, JSON.stringify({ session: 'racchetta-tel-abcdefghijkmnpqrstuv', resume: r, at: Date.now() }));
    assert.equal(cameraMemo(store).load(), null);
  } finally { b.stop(); }
});

test('telecamera: in LAN pura (programma Windows senza internet) e nell\'app per la TV il video non passa', async () => {
  const { cameraVideoBlocked, createCameraLink } = await import('../../site/js/tennis/camera-link.js');
  assert.equal(cameraVideoBlocked('?lan=1'), true);
  // app per la TV: ?app=1 con il ponte dell'app (window.SuperShotApp)
  assert.equal(cameraVideoBlocked('?app=1'), false, 'senza il ponte dell\'app non è l\'app');
  globalThis.SuperShotApp = { invia(){} };
  try { assert.equal(cameraVideoBlocked('?app=1'), true); } finally { delete globalThis.SuperShotApp; }
  // programma Windows con internet: telefono via internet, il video passa
  assert.equal(cameraVideoBlocked('?lan=1&tel=internet&phone=https%3A%2F%2Fsito.example%2Fnatpf%2Ftennis%2Fracchetta.html'), false);
  assert.equal(cameraVideoBlocked(''), false);
  setup('?lan=1');
  const n = FakePeer.all.length;
  const link = createCameraLink({ peerLib: FakePeer });
  await link.start();
  assert.equal(link.L.state, 'lan');
  assert.equal(FakePeer.all.length, n, 'nessun collegamento aperto');
  link.stop();
});

test('telecamera: stato del telefono letto con giudizio (valori strani scartati)', async () => {
  const { readCameraState } = await import('../../site/js/tennis/camera-link.js');
  assert.deepEqual(readCameraState({ cam: 'boh', f: 'lato', w: -3, h: 1e9, fps: 'x', vis: 7 }), { cam: null, facing: null, w: null, h: null, fps: null, visible: null });
  assert.deepEqual(readCameraState({ cam: 'denied', f: 'user', w: 640.4, h: 480, fps: 29.6, vis: 0 }), { cam: 'denied', facing: 'user', w: 640, h: 480, fps: 30, visible: false });
});
