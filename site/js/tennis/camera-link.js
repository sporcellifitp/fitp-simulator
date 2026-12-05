// Super Shot · il telefono come telecamera, lato computer. Il telefono, appoggiato in modo da riprendere chi gioca
// (pagina site/tennis/telecamera.html), manda il video al gioco in WebRTC (chiamata PeerJS), con la stessa segnalazione
// e gli stessi STUN/TURN della racchetta (link.js: peerConfig, loadPeer, iceReady). Il gioco usa quel video al posto
// della webcam del computer (motion_controls.js, enableWebcam con lo stream): modello della mano, colpi e tempi restano
// quelli della webcam. Il telefono non riconosce niente, riprende e basta.
//
// Abbinamento come la racchetta (pairing.js): nel QR l'indirizzo della sessione (prefisso CAMERA_PREFIX, diverso da
// quello della racchetta) e un codice monouso dopo il «#». Sul canale dati il telefono dice hello { role: 'camera', k }
// (oppure r, la chiave di ripresa avuta prima: pagina ricaricata, collegamento caduto) e riceve welcome { r, on }. Poi
// chiama con la sua camera; il computer risponde SOLO alla chiamata dello stesso telefono (stesso peer del canale
// ammesso) con la sua chiave di ripresa nei metadati, e solo se il video serve. Ogni altra chiamata si chiude.
// Dal telefono: hello, st (camera, lato, misure, pagina in vista: ogni secondo, vale come segno di vita), ping.
// Al telefono: welcome, deny, pong, hb (battito), on (v 1: accendi la camera e chiama; v 0: spegnila e aspetta),
// recall (il video qui è fermo: richiama), bye (scollegato dal computer: serve un QR nuovo).
// Eventi: change (stato L), stream (MediaStream arrivato), end ({ stream, why }: video finito), state (st del telefono).
// In LAN pura (LanPeer del programma Windows senza internet) e nell'app per la TV (AppPeer) i canali sono solo dati: il
// video non passa, niente collegamento e stato 'lan' (lo dice l'interfaccia).
import { isPhoneLanMode } from './lan-transport.js';
import { isAppMode } from './app-transport.js';
import { createGate, newSessionId, pairingUrl, same, CAMERA_PREFIX } from './pairing.js';
import { peerConfig, loadPeer, iceReady, LINK_TIMES } from './link.js';
import { LIFE, lifeCheck } from './link-life.js';
import { watchRoute } from './ice-route.js';

// pagina del telefono, accanto a quella della racchetta (stessa cartella, stesso sito: anche quello pubblico del
// programma Windows con «tel=internet»)
export const CAMERA_PAGE = 'telecamera.html';
// il video del telefono non può passare (canali solo dati: rete locale senza internet, app per la TV)
export const cameraVideoBlocked = (search = globalThis.location?.search || '') => isAppMode(search) || isPhoneLanMode(search);
// stato del telefono dal messaggio st: camera ('on' accesa, 'off' spenta, 'denied' negata, 'none' assente, 'wait' in
// richiesta), lato ('environment' dietro, 'user' davanti), misure del video, pagina in vista
const CAMS = new Set(['on', 'off', 'denied', 'none', 'wait', 'error']);
export function readCameraState(d = {}){
  const n = v => (Number.isFinite(v) && v >= 0 && v < 10000 ? Math.round(v) : null);
  return {
    cam: CAMS.has(d.cam) ? d.cam : null,
    facing: d.f === 'user' || d.f === 'environment' ? d.f : null,
    w: n(d.w), h: n(d.h), fps: n(d.fps),
    visible: d.vis === 0 ? false : d.vis === 1 ? true : null,
  };
}

// Pagina del gioco ricaricata (F5, programma che riparte): come la racchetta a casa (link.js, sessionMemo) indirizzo e
// chiave di ripresa restano nella memoria della scheda per MEMO_MS, così il telefono rientra da solo. Chiave sua: la
// sessione della racchetta resta quella di link.js. «Scollega» la cancella
export const CAMERA_MEMO_KEY = 'natpf-tennis.telecamera.sessione', CAMERA_MEMO_MS = 12*3600*1000;
export function cameraMemo(store = (() => { try { return globalThis.sessionStorage || null; } catch { return null; } })(), now = () => Date.now()){
  return {
    load(){
      try {
        const v = JSON.parse(store?.getItem(CAMERA_MEMO_KEY) || 'null');
        return v && typeof v.session === 'string' && /^[a-z0-9-]{10,64}$/.test(v.session) && v.session.startsWith(CAMERA_PREFIX) && typeof v.resume === 'string' && v.resume.length >= 10 && now() - v.at >= 0 && now() - v.at <= CAMERA_MEMO_MS ? { session: v.session, resume: v.resume } : null;
      } catch { return null; }
    },
    save(session, resume){ try { store?.setItem(CAMERA_MEMO_KEY, JSON.stringify({ session, resume, at: now() })); } catch {} },
    clear(){ try { store?.removeItem(CAMERA_MEMO_KEY); } catch {} },
  };
}
// errori della segnalazione con cui l'indirizzo è ancora occupato (come link.js)
const ID_TAKEN = new Set(['unavailable-id', 'id-unavailable']);

// peerLib (prove): Peer della libreria al posto di PeerJS. now: orologio del controllo di vita. memo: cameraMemo()
export function createCameraLink({ peerLib = null, now = () => Date.now(), memo = null } = {}){
  const saved = memo?.load() || null;
  const gate = createGate({ resume: saved?.resume || null });
  let session = saved?.session || newSessionId(undefined, CAMERA_PREFIX), restored = !!saved;
  // state: off | starting | waiting | connected | lost | error | lan. video: none (mai arrivato) | arriving | stopped
  const L = { state: 'off', error: null, phone: null, video: 'none', pairs: 0, route: null };
  const handlers = { change: [], stream: [], end: [], state: [] };
  let peer = null, conn = null, connResume = null, call = null, stream = null, tick = null, lastSeen = 0, prevTick = null;
  let starting = null, epoch = 0, wanted = true, lastTok = gate.token, stopRoute = () => {};
  const emit = (k, v) => { for (const f of handlers[k] || []) try { f(v); } catch (e){ console.error(e); } };
  const set = patch => { Object.assign(L, patch); emit('change', L); };
  const close = c => { try { c?.close(); } catch (e){} };
  const send = m => { if (conn && conn.open) try { conn.send(m); } catch (e){} };

  // la chiamata in corso è finita (o chiusa da qui): l'evento «end» porta lo stream che c'era
  function endCall(why){
    const s = stream;
    call = null; stream = null; stopRoute(); stopRoute = () => {}; L.route = null;
    if (s){ set({ video: 'stopped' }); emit('end', { stream: s, why }); }
  }
  function hangUp(why){ const m = call; endCall(why); close(m); }

  function start(){
    if (cameraVideoBlocked()){ set({ state: 'lan', error: null }); return Promise.resolve(); }
    if (starting) return starting;
    const p = starting = run().finally(() => { if (starting === p) starting = null; });
    return p;
  }
  async function run(){
    if (peer && !peer.destroyed) return;
    const my = ++epoch;
    set({ state: 'starting', error: null });
    try {
      // libreria e TURN nostri insieme, come la racchetta (link.js): l'attesa delle credenziali non si somma
      const Peer = peerLib || (await Promise.all([loadPeer(), iceReady().catch(() => null)]))[0];
      if (my !== epoch) return;
      const p = peer = new Peer(session, peerConfig());
      p.on('open', () => { if (peer === p) set({ state: conn ? 'connected' : 'waiting', error: null }); });
      p.on('connection', c => { if (peer === p) accept(c); });
      p.on('call', m => { if (peer === p) answer(m); });
      p.on('disconnected', () => { if (!p.destroyed) setTimeout(() => { if (peer === p && !p.destroyed) try { p.reconnect(); } catch (e){} }, 1500); });
      p.on('error', e => {
        if (peer !== p || e?.type === 'peer-unavailable') return;
        // indirizzo ripreso dalla memoria della scheda ma ancora occupato: si riparte con uno nuovo (servirà il QR)
        if (restored && ID_TAKEN.has(e?.type) && !conn){
          restored = false; memo?.clear(); gate.forget(); session = newSessionId(undefined, CAMERA_PREFIX);
          try { p.destroy(); } catch (err){} peer = null; run(); return;
        }
        set({ state: conn ? L.state : 'error', error: e?.type || String(e) });
      });
    } catch (e){ set({ state: 'error', error: 'libreria' }); }
    startTick();
  }
  function startTick(){
    clearInterval(tick);
    tick = setInterval(() => {
      if (gate.expired && !conn) gate.rotate();
      if (gate.token !== lastTok){ lastTok = gate.token; emit('change', L); }              // QR nuovo
      const t = now(), life = lifeCheck({ now: t, lastSeen, prevTick }); prevTick = t;
      send({ t: 'hb' });
      // il telefono manda il suo stato ogni secondo: se tace per LIFE.silentMs (schermo spento, rete persa) è scollegato
      if (conn && life.drop){ const c = conn; conn = null; connResume = null; gate.release(); hangUp('telefono muto'); close(c); set({ state: 'lost', phone: null }); }
    }, LIFE.tickMs);
    tick.unref?.();
  }
  function accept(c){
    let ok = false;
    // come la racchetta (LINK_TIMES): prima che il canale si apra c'è tempo (TURN lento), aperto il telefono ha 6 s
    let timer = setTimeout(() => { if (!ok) close(c); }, LINK_TIMES.negotiateMs);
    c.on('open', () => { if (ok) return; clearTimeout(timer); timer = setTimeout(() => { if (!ok) close(c); }, LINK_TIMES.helloMs); });
    const deny = why => { try { c.send({ t: 'deny', why }); } catch (e){} setTimeout(() => close(c), 200); };
    c.on('data', d => {
      if (!d || typeof d !== 'object') return;
      if (!ok){
        if (d.t !== 'hello') return close(c);
        // solo la pagina della telecamera: mai la racchetta, il telecomando o un telefono dello stand
        if (d.role !== 'camera') return deny('role');
        // c'è già un telefono collegato: può entrare solo lo stesso telefono che si ricollega (chiave di ripresa)
        if (conn && conn.open && conn !== c && !d.r) return deny('busy');
        const res = gate.admit(c.peer, d.r ? { r: d.r } : d);
        if (!res.ok) return deny(res.why);
        // telefono entrato con il QR: indirizzo e chiave nella memoria della scheda
        if (!d.r) memo?.save(session, res.resume);
        ok = true; clearTimeout(timer);
        const prev = conn; conn = c; connResume = res.resume; lastSeen = now();
        if (prev && prev !== c) close(prev);
        // la chiamata di un telefono di prima non vale più
        if (call && call.peer !== c.peer) hangUp('altro telefono');
        try { c.send({ t: 'welcome', r: res.resume, on: wanted ? 1 : 0 }); } catch (e){}
        set({ state: 'connected', error: null, phone: null, pairs: L.pairs + (d.r ? 0 : 1) });
        return;
      }
      if (c !== conn) return;
      lastSeen = now();
      if (d.t === 'ping'){ try { c.send({ t: 'pong', c: d.c }); } catch (e){} }
      else if (d.t === 'st'){ const s = readCameraState(d); set({ phone: s }); emit('state', s); }
    });
    c.on('close', () => {
      clearTimeout(timer);
      if (c !== conn) return;
      conn = null; connResume = null; gate.release(); hangUp('telefono scollegato');
      set({ state: peer && !peer.destroyed ? 'lost' : 'off', phone: null });
    });
    c.on('error', () => {});
  }
  // chiamata in arrivo (MediaConnection di PeerJS): solo il telefono ammesso, con la sua chiave, e solo se il video serve
  function answer(m){
    const r = m && m.metadata && typeof m.metadata.r === 'string' ? m.metadata.r : null;
    if (!wanted || !conn || !conn.open || m.peer !== conn.peer || !connResume || !same(r, connResume)){ close(m); return; }
    // una chiamata nuova dello stesso telefono (richiamata, camera cambiata) prende il posto di quella di prima
    if (call && call !== m) hangUp('nuova chiamata');
    call = m;
    m.on('stream', s => {
      if (call !== m || !s || stream === s) return;
      if (stream) endCall('video nuovo');
      call = m; stream = s;
      for (const tr of s.getVideoTracks?.() || []) tr.addEventListener?.('ended', () => { if (stream === s) hangUp('video finito'); });
      stopRoute(); stopRoute = watchRoute(m.peerConnection, rt => { if (call === m){ L.route = rt; emit('change', L); } });
      set({ video: 'arriving' });
      emit('stream', s);
    });
    m.on('close', () => { if (call === m) endCall('chiamata chiusa'); });
    m.on('error', () => { if (call === m) hangUp('errore della chiamata'); });
    // si risponde senza camera: il computer riceve soltanto
    try { m.answer(); } catch (e){ if (call === m){ call = null; close(m); } }
  }

  return {
    L,
    get session(){ return session; },
    get token(){ return gate.token; },
    // QR della pagina del telefono: base = indirizzo di telecamera.html, search = parametri (prova, edizione, lingua)
    url(base, search = ''){ return base ? pairingUrl(base, search, session, gate.token) : null; },
    on(k, f){ (handlers[k] ||= []).push(f); return this; },
    start,
    get connected(){ return !!(conn && conn.open); },
    get stream(){ return stream; },
    get wanted(){ return wanted; },
    // il video serve (pannello della webcam con il telefono come telecamera, partita con la webcam) o no: il telefono
    // accende o spegne la camera (batteria). Senza, la chiamata in corso si chiude
    want(on){
      on = !!on;
      if (on === wanted) return;
      wanted = on;
      if (!on) hangUp('video non richiesto');
      send({ t: 'on', v: on ? 1 : 0 });
      emit('change', L);
    },
    // video fermo qui (nessun fotogramma nuovo): il telefono chiude la chiamata e richiama
    recall(){ if (!(conn && conn.open)) return false; send({ t: 'recall' }); return true; },
    // «Scollega»: il telefono perde la chiave di ripresa, per tornare serve un QR nuovo
    forget(){
      send({ t: 'bye' }); gate.forget(); memo?.clear(); hangUp('scollegato');
      const c = conn; conn = null; connResume = null; close(c);
      set({ state: peer && !peer.destroyed ? 'waiting' : 'off', phone: null });
    },
    stop(){
      ++epoch; starting = null; clearInterval(tick); tick = null;
      hangUp('fermato');
      const c = conn; conn = null; connResume = null; close(c);
      if (peer) try { peer.destroy(); } catch (e){}
      peer = null;
      set({ state: 'off', phone: null });
    },
  };
}
