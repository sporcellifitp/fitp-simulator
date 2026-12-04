// Sfida tra due computer, canale veloce (audit per il lancio, docs/audit-lancio): stato della partita spinto dall'host
// e copia dei colpi del P2 su un canale senza ritrasmissioni (site/js/tennis/fast-channel.js), con le letture di sempre
// che continuano dietro. Niente rete: canali, Peer e canale veloce finti in memoria.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRpcClient, serveRpc, createP2pHost, createP2pGuest, createGuestState, createLocalRelay, urgentRequest, PUSH } from '../src/natpf/natpf_p2p.js';

const tick = (ms = 0) => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 2000){ const t0 = Date.now(); while (!fn()){ if (Date.now() - t0 > ms) throw new Error('tempo scaduto'); await tick(2); } }

/* ---------- canali finti ---------- */
class FakeConn {
  constructor(){ this.open = true; this.h = {}; this.other = null; this.sent = []; this.hold = false; this.queue = []; this.peerConnection = { id: Math.random() }; }
  on(ev, fn){ (this.h[ev] ||= []).push(fn); return this; }
  emit(ev, v){ for (const fn of this.h[ev] || []) fn(v); }
  // hold: il canale affidabile sta rispedendo un pacchetto perso, i messaggi dopo aspettano in coda (release li consegna)
  send(d){ if (!this.open) throw new Error('chiuso'); const copy = JSON.parse(JSON.stringify(d)); this.sent.push(copy); if (this.hold) this.queue.push(copy); else setTimeout(() => this.other.open && this.other.emit('data', copy), 0); }
  release(){ this.hold = false; for (const m of this.queue.splice(0)) this.other.emit('data', m); }
  close(){ if (!this.open) return; this.open = false; this.emit('close'); this.other?.close(); }
}
const pair = () => { const a = new FakeConn(), b = new FakeConn(); a.other = b; b.other = a; return [a, b]; };
// canale veloce finto: i due lati si trovano con la stessa connessione finta (pc). lose → messaggi persi
function fakeFastNet(){
  const ends = new Map(), net = { lose: false, sent: [] };
  const openFast = (pc, { onText = null } = {}) => {
    if (!pc) return null;
    const me = { pc, onText, closed: false };
    (ends.get(pc.link) || ends.set(pc.link, []).get(pc.link)).push(me);
    return {
      get ready(){ return !me.closed && (ends.get(pc.link) || []).filter(e => !e.closed).length === 2; },
      get stats(){ return {}; },
      send(obj){
        if (!this.ready) return false;
        const copy = JSON.parse(JSON.stringify(obj)); net.sent.push(copy);
        if (net.lose) return true;
        for (const e of ends.get(pc.link)) if (e !== me && !e.closed) setTimeout(() => e.onText?.(copy), 0);
        return true;
      },
      close(){ me.closed = true; },
    };
  };
  return { openFast, net };
}
// Peer finti: un host per id, connect apre una coppia di canali con la stessa «link» sui due lati
function fakePeers(){
  const peers = new Map(); let n = 0;
  class Peer {
    constructor(id){ this.id = id || `ospite-${++n}`; this.h = {}; this.destroyed = false; setTimeout(() => { peers.set(this.id, this); this.emit('open', this.id); }, 0); }
    on(ev, fn){ (this.h[ev] ||= []).push(fn); return this; }
    emit(ev, v){ for (const fn of this.h[ev] || []) fn(v); }
    connect(id){
      const [a, b] = pair(); a.open = b.open = false;
      const link = {}; a.peerConnection = { link }; b.peerConnection = { link };
      setTimeout(() => { const host = peers.get(id); if (!host) return this.emit('error', { type: 'peer-unavailable' }); host.emit('connection', b); a.open = b.open = true; b.emit('open'); a.emit('open'); }, 0);
      return a;
    }
    reconnect(){}
    destroy(){ this.destroyed = true; if (peers.get(this.id) === this) peers.delete(this.id); }
  }
  return { Peer };
}
const noWatch = () => () => {};

test('richieste urgenti: solo colpo e lancio del P2 vanno anche sul canale veloce', () => {
  assert.ok(urgentRequest('POST', '/api/racket/swing?room=AT-K3ZQ&role=p2'));
  assert.ok(urgentRequest('post', '/api/racket/swing'));
  for (const [m, u] of [['GET', '/api/match/state'], ['POST', '/api/racket/telemetry'], ['POST', '/api/body'], ['POST', '/api/racket/swingx'], ['GET', '/api/racket/swing']]) assert.ok(!urgentRequest(m, u), `${m} ${u}`);
});

test('colpo del P2 con il canale affidabile fermo: arriva dal canale veloce, si gioca una volta sola, la risposta torna quando il canale riparte', async () => {
  const [guestC, hostC] = pair();
  const handled = [];
  const rpc = serveRpc(hostC, { roomId: 'AT-K3ZQ', handle: async req => { handled.push(`${req.method} ${req.url}`); return { status: 200, text: '{"ok":true}' }; } });
  const fastSent = [];
  const client = createRpcClient(guestC, { sendFast: m => { fastSent.push(m); setTimeout(() => rpc.fast(JSON.parse(JSON.stringify(m))), 0); return true; } });
  guestC.hold = true;                                    // un pacchetto perso prima: il canale affidabile è in coda
  const p = client.request({ method: 'POST', url: '/api/racket/swing?role=p2', body: { type: 'swing', speed: 1.2 } });
  await until(() => handled.length === 1);
  assert.deepEqual(handled, ['POST /api/racket/swing?role=p2&room=AT-K3ZQ'], 'l’host ha il colpo senza aspettare il canale affidabile');
  assert.equal(fastSent.length, 1);
  assert.equal(fastSent[0].t, 'fq');
  guestC.release();                                       // arriva anche la copia affidabile
  const res = await p;
  assert.equal(res.status, 200);
  await tick(5);
  assert.equal(handled.length, 1, 'la seconda copia non si gioca');
  assert.deepEqual(rpc.stats, { fast: 1, reliable: 0, dup: 1 });
});

test('copia veloce persa: il colpo arriva dal canale affidabile come prima; le letture non passano mai dal canale veloce', async () => {
  const [guestC, hostC] = pair();
  const handled = [];
  const rpc = serveRpc(hostC, { roomId: 'AT-K3ZQ', handle: async req => { handled.push(req.method); return { status: 200, text: '{}' }; } });
  const fastSent = [];
  const client = createRpcClient(guestC, { sendFast: m => { fastSent.push(m); return true; } });   // perso
  await client.request({ method: 'POST', url: '/api/racket/swing', body: {} });
  await client.request({ method: 'GET', url: '/api/match/state' });
  assert.deepEqual(handled, ['POST', 'GET']);
  assert.equal(fastSent.length, 1, 'solo il colpo ha una copia veloce');
  assert.deepEqual(rpc.stats, { fast: 0, reliable: 2, dup: 0 });
  // dal canale veloce l'host non accetta altro che colpo e lancio
  await rpc.fast({ t: 'fq', i: 99, m: 'GET', u: '/api/match/state', b: null });
  await rpc.fast({ t: 'rq', i: 98, m: 'POST', u: '/api/racket/swing', b: null });
  assert.equal(handled.length, 2);
});

test('P2 di prima (senza canale veloce): createRpcClient e serveRpc si comportano come sempre', async () => {
  const [guestC, hostC] = pair();
  serveRpc(hostC, { roomId: 'AT-K3ZQ', handle: async () => ({ status: 200, text: '{"ok":1}' }) });
  const client = createRpcClient(guestC);
  assert.equal((await client.request({ method: 'POST', url: '/api/racket/swing', body: {} })).text, '{"ok":1}');
  assert.ok(guestC.sent.every(m => m.t === 'rq'));
});

test('host e P2: il canale veloce nasce all’ingresso del P2; lo stato spinto arriva, il più recente vince, stanza rinata riparte', async () => {
  const { Peer } = fakePeers(), { openFast, net } = fakeFastNet();
  const local = createLocalRelay();
  const host = createP2pHost({ Peer, roomId: 'AT-K3ZQ', handle: local.handle, watch: noWatch, openFast });
  await host.ready;
  assert.equal(host.fastReady, false, 'nessun P2: niente canale');
  assert.equal(host.pushFast({ t: 'ps', q: 1, s: {} }), false);
  const guest = createP2pGuest({ Peer, roomId: 'AT-K3ZQ', watch: noWatch, openFast });
  const got = []; guest.onPush(p => got.push(p.seq));
  await until(() => guest.connected && host.fastReady && guest.fastReady);
  assert.equal(guest.pushed, null);
  assert.equal(host.pushFast({ t: 'ps', q: 5, e: 'abc', s: { phase: 'RALLY' } }), true);
  assert.equal(host.pushFast({ t: 'ps', q: 7, e: 'abc', s: { phase: 'RALLY', n: 7 } }), true);
  host.pushFast({ t: 'ps', q: 6, e: 'abc', s: { phase: 'RALLY', n: 6 } });        // arrivato dopo uno più nuovo
  host.pushFast({ t: 'ps', q: 8, e: 'abc' });                                     // senza snapshot: ignorato
  await until(() => got.length === 2);
  await tick(5);
  assert.deepEqual(got, [5, 7]);
  assert.deepEqual({ seq: guest.pushed.seq, epoch: guest.pushed.epoch, n: guest.pushed.snapshot.n }, { seq: 7, epoch: 'abc', n: 7 });
  assert.equal(guest.fastStats.old, 1);
  // stanza rinata sull'host: epoca nuova, i numeri ripartono da capo
  host.pushFast({ t: 'ps', q: 1, e: 'nuova', s: { phase: 'SERVE_STANCE' } });
  await until(() => guest.pushed.epoch === 'nuova');
  assert.equal(guest.pushed.seq, 1);
  // il P2 cade: canale chiuso sui due lati, niente stato vecchio in giro
  guest.destroy();
  await until(() => host.state.status === 'lost');
  assert.equal(host.fastReady, false);
  assert.equal(guest.pushed, null);
  host.destroy();
  assert.ok(net.sent.length >= 5);
});

test('host e P2: colpo del P2 anche sul canale veloce, giocato una volta', async () => {
  const { Peer } = fakePeers(), { openFast, net } = fakeFastNet();
  const swings = [];
  const handle = async req => { if (req.method === 'POST') swings.push(JSON.parse(req.body).n); return { status: 200, text: '{"ok":true}' }; };
  const host = createP2pHost({ Peer, roomId: 'AT-K3ZQ', handle, watch: noWatch, openFast });
  await host.ready;
  const guest = createP2pGuest({ Peer, roomId: 'AT-K3ZQ', watch: noWatch, openFast });
  await until(() => guest.connected && guest.fastReady);
  await guest.request({ method: 'POST', url: '/api/racket/swing?role=p2', body: { n: 1 } });
  await tick(10);
  assert.deepEqual(swings, [1]);
  assert.equal(net.sent.filter(m => m.t === 'fq').length, 1);
  guest.destroy(); host.destroy();
});

/* ---------- stato della partita sul P2 ---------- */
const full = (seq, extra = {}) => ({ status: 200, text: JSON.stringify({ ok: true, roomId: 'AT-K3ZQ', epoch: 'abc', p2Ready: true, snapshotSeq: seq, snapshot: { phase: 'RALLY', seq }, snapshotAgeMs: 12, now: 1000 + seq, p1: { swingHistory: [] }, ...extra }) });
function guestRig({ epoch = 'abc' } = {}){
  const R = { calls: [], pending: [], push: null, usable: true, t: 0 };
  const request = url => new Promise((resolve, reject) => { R.calls.push(url); R.pending.push({ resolve, reject }); });
  R.state = createGuestState({ request, pushed: () => R.push, usable: () => R.usable, now: () => R.t });
  R.answer = res => R.pending.shift().resolve(res);
  R.pushSnap = (seq, e = epoch) => { R.push = { seq, epoch: e, snapshot: { phase: 'RALLY', seq, spinto: true } }; R.state.notify(); };
  return R;
}

test('stato sul P2: la prima lettura è quella vera; poi lo stato spinto si dà subito, senza la rete', async () => {
  const R = guestRig();
  const first = R.state.read('/api/match/state?role=p2');
  R.pushSnap(11);                                         // spinto prima della prima lettura intera: non basta da solo
  await tick(2);
  assert.equal(R.calls.length, 1);
  R.answer(full(10));
  assert.equal(JSON.parse((await first).text).snapshotSeq, 10);
  // ora c'è la lettura intera: lo stato spinto 11 esce subito, e la lettura vera riparte dietro
  const a = JSON.parse((await R.state.read('/api/match/state?role=p2')).text);
  assert.deepEqual({ seq: a.snapshotSeq, spinto: a.snapshot.spinto, pushed: a.pushed, age: a.snapshotAgeMs }, { seq: 11, spinto: true, pushed: 1, age: 0 });
  assert.equal('now' in a, false, 'senza «now»: l’orologio dell’host non si allinea su una risposta che non ha viaggiato');
  assert.deepEqual({ p2Ready: a.p2Ready, roomId: a.roomId, epoch: a.epoch }, { p2Ready: true, roomId: 'AT-K3ZQ', epoch: 'abc' }, 'il resto viene dall’ultima lettura intera');
  assert.equal(R.calls.length, 2, 'la lettura vera continua, una alla volta');
  assert.deepEqual(R.state.stats, { letture: 1, spinti: 1 });
});

test('stato sul P2: lo stesso stato spinto non si dà due volte; la lettura in attesa prende quello nuovo appena arriva', async () => {
  const R = guestRig();
  const p0 = R.state.read('/s'); R.answer(full(10)); await p0;
  R.pushSnap(11);
  await R.state.read('/s');                                // 11, subito (parte la lettura vera n. 2)
  let done = null;
  const waiting = R.state.read('/s').then(r => { done = JSON.parse(r.text); });   // niente di nuovo: aspetta
  await tick(5);
  assert.equal(done, null, 'nessuno stato nuovo: si aspetta la rete, non si ridà l’11');
  assert.equal(R.calls.length, 2, 'una lettura vera alla volta');
  R.pushSnap(12);                                          // l'host spinge mentre la lettura vera è ancora in viaggio
  await waiting;
  assert.deepEqual({ seq: done.snapshotSeq, pushed: done.pushed }, { seq: 12, pushed: 1 });
  // la lettura vera arriva dopo con uno snapshot più vecchio: il motore la scarta da solo (seqGate), qui resta il resto
  R.answer(full(11, { p2Ready: false }));
  await tick(2);
  R.pushSnap(13);
  const b = JSON.parse((await R.state.read('/s')).text);
  assert.deepEqual({ seq: b.snapshotSeq, p2Ready: b.p2Ready }, { seq: 13, p2Ready: false }, 'presenza e «pronto» dall’ultima lettura vera');
});

test('stato sul P2: lettura intera troppo vecchia (canale affidabile fermo), P2 scollegato o stanza rinata → niente stato spinto, si aspetta la lettura vera', async () => {
  const R = guestRig();
  const p0 = R.state.read('/s'); R.answer(full(10)); await p0;
  R.t = PUSH.fullMaxMs + 1;
  R.pushSnap(11);
  let got = null; const w = R.state.read('/s').then(r => { got = JSON.parse(r.text); });
  await tick(5);
  assert.equal(got, null, 'lettura intera vecchia: non ci si fida');
  R.answer(full(12)); await w;
  assert.equal(got.pushed, undefined);
  // scollegato
  R.usable = false; R.pushSnap(20);
  let got2 = null; const w2 = R.state.read('/s').then(r => { got2 = JSON.parse(r.text); });
  await tick(5); assert.equal(got2, null);
  R.usable = true; R.answer(full(13)); await w2;
  // epoca diversa da quella della lettura intera: aspetta la lettura con l'epoca nuova, poi i numeri ripartono
  R.pushSnap(2, 'nuova');
  let got3 = null; const w3 = R.state.read('/s').then(r => { got3 = JSON.parse(r.text); });
  await tick(5); assert.equal(got3, null);
  R.answer(full(1, { epoch: 'nuova' })); await w3;
  assert.equal(got3.epoch, 'nuova');
  const c = JSON.parse((await R.state.read('/s')).text);
  assert.deepEqual({ seq: c.snapshotSeq, pushed: c.pushed }, { seq: 2, pushed: 1 });
});

test('stato sul P2: errori della lettura vera come prima (host non collegato, stanza inesistente)', async () => {
  const R = guestRig();
  const p0 = R.state.read('/s'); R.pending.shift().reject(new TypeError('host non collegato'));
  await assert.rejects(p0, /host non collegato/);
  const p1 = R.state.read('/s'); R.answer({ status: 404, text: '{"ok":false,"error":"stanza"}' });
  assert.equal((await p1).status, 404);
  // con una lettura intera alle spalle, l'errore della lettura in attesa arriva lo stesso a chi legge
  const p2 = R.state.read('/s'); R.answer(full(10)); await p2;
  const p3 = R.state.read('/s'); await tick(2); R.pending.shift().reject(new TypeError('host senza risposta'));
  await assert.rejects(p3, /host senza risposta/);
});
