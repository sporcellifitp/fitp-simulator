// Super Shot · telefono come telecamera (pagina del telefono, site/tennis/telecamera.html). Il telefono, appoggiato a
// 2–3 metri, riprende chi gioca con la racchetta vera in mano; questa pagina si collega al gioco con i dati del QR
// (dopo il «#», prefisso CAMERA_PREFIX), apre la fotocamera (dietro di base, un pulsante per quella davanti) e manda il
// video al gioco con una chiamata WebRTC (PeerJS), con la stessa segnalazione e gli stessi STUN/TURN della racchetta.
// Qui non si riconosce niente: mano e colpi li legge il gioco con il riconoscimento della webcam (camera-link.js,
// motion_controls.js). Schermo sempre acceso (phone-keep.js), anteprima piccola, ricollegamento da solo come la
// racchetta (link-life.js: tentativi senza fine, più radi dopo i primi). Messaggi con il gioco: vedi camera-link.js.
import { parsePairing, newSessionId, CAMERA_PREFIX } from './pairing.js';
import { peerConfig, loadPeer, LINK_TIMES, netWhy, iceReady } from './link.js';
import { LIFE, retryPlan, kickNow } from './link-life.js';
import { createWakeKeeper } from './phone-keep.js';
import { NATPF_BUILD } from './version.js';
import { cameraConstraints, otherFacing, facingOf, cameraErrorKind, camWord, tuneVideoTrack, keepFrameRate, cameraView } from './camera-phone.js';

const $ = s => document.querySelector(s);
const ss = { get(k){ try { return JSON.parse(sessionStorage.getItem('natpf-telecamera.' + k)); } catch (e){ return null; } }, set(k, v){ try { sessionStorage.setItem('natpf-telecamera.' + k, JSON.stringify(v)); } catch (e){} }, del(k){ try { sessionStorage.removeItem('natpf-telecamera.' + k); } catch (e){} } };

// i dati del QR: si leggono e si tolgono subito dalla barra degli indirizzi (restano solo in questa scheda)
let pair = parsePairing(location.hash, CAMERA_PREFIX);
if (pair){ ss.set('pair', pair); ss.del('resume'); history.replaceState(null, '', location.pathname + location.search); }
else pair = ss.get('pair');

let facing = facingOf(ss.get('facing'));
let peer = null, conn = null, pending = null, call = null, stream = null;
let linkState = 'off', why = null, cam = 'wait', want = true, tries = 0, epoch = 0, retryT = null, connectT = null, recallT = null, lastRx = 0, rtt = null, netInfo = null;
// errori della sola segnalazione: con il canale aperto non lo chiudono (come la racchetta)
const SIGNAL_ERRORS = new Set(['network', 'disconnected', 'socket-error', 'socket-closed', 'server-error', 'unavailable-id', 'id-unavailable']);
const awake = createWakeKeeper({ onChange: () => paint() });
// traccia breve di quello che succede (prove nel browser e diagnosi con un telefono vero: window.__telecamera.trace)
const trace = [];
const note = (what, extra) => { trace.push([Math.round(performance.now()), what, ...(extra === undefined ? [] : [extra])]); if (trace.length > 60) trace.shift(); };
const preview = $('#preview');

/* ---------- schermata ---------- */
function paint(){
  const v = cameraView({ link: linkState, why, cam, want, calling: !!call, netText: linkState === 'lost' ? netWhy(netInfo, { lan: false, casa: true }) : null });
  const b = $('#bar'); b.className = v.barCls; $('#barTxt').textContent = v.bar; $('#lat').textContent = linkState === 'on' && rtt != null ? `${Math.round(rtt)} ms` : '';
  $('#big').textContent = v.big; $('#sub').textContent = v.sub; $('#ring').className = v.ring;
  $('#retry').classList.toggle('hidden', !v.retry);
  $('#flip').textContent = facing === 'user' ? 'Usa la fotocamera dietro' : 'Usa la fotocamera davanti';
  $('#wake').classList.toggle('hidden', awake.state !== 0 || linkState !== 'on');
  preview.classList.toggle('mirror', facing === 'user');
}

/* ---------- fotocamera ---------- */
const stopStream = s => { for (const t of s?.getTracks?.() || []) try { t.stop(); } catch (e){} };
const live = s => !!s && s.getVideoTracks().some(t => t.readyState !== 'ended');
let opening = null;
function openCamera(){ return opening || (opening = doOpen().finally(() => { opening = null; })); }
async function doOpen(){
  if (live(stream)) return stream;
  if (!navigator.mediaDevices?.getUserMedia){ cam = globalThis.isSecureContext === false ? 'insecure' : 'none'; paint(); sendState(); return null; }
  cam = 'wait'; paint();
  try {
    const s = await navigator.mediaDevices.getUserMedia(cameraConstraints(facing));
    // (il gioco nel frattempo non vuole più il video: la fotocamera si spegne subito)
    if (!want){ stopStream(s); cam = 'off'; paint(); return null; }
    stopStream(stream); stream = s;
    const tr = s.getVideoTracks()[0];
    tuneVideoTrack(tr);
    // fotocamera chiusa dal sistema (schermo spento, un'altra app): al ritorno si riapre e si richiama il gioco
    tr?.addEventListener?.('ended', () => { if (stream !== s) return; stream = null; cam = 'off'; paint(); sendState(); if (!document.hidden && conn?.open && want) setTimeout(() => recall(), 500); });
    preview.srcObject = s; preview.play?.()?.catch?.(() => {});
    cam = 'on'; paint(); sendState();
    return s;
  } catch (e){
    cam = cameraErrorKind(e); paint(); sendState();
    return null;
  }
}
function closeCamera(){ const s = stream; stream = null; stopStream(s); preview.srcObject = null; cam = 'off'; paint(); sendState(); }
// l'altra fotocamera: stessa chiamata con la traccia nuova (niente da rinegoziare); se non si può, si richiama
async function flip(){
  facing = otherFacing(facing); ss.set('facing', facing);
  const old = stream; stream = null; stopStream(old);   // alcuni telefoni non aprono la seconda con la prima accesa
  const s = await openCamera();
  note('flip', facing);
  if (!s || !call) return paint();
  const sender = call.peerConnection?.getSenders?.().find(x => x.track?.kind === 'video');
  try { if (!sender) throw new Error('nessun mittente'); await sender.replaceTrack(s.getVideoTracks()[0]); keepFrameRate(call.peerConnection); }
  catch (e){ note('flip-richiama', String(e?.message || e)); recall(); }
  paint();
}

/* ---------- video verso il gioco ---------- */
function hangUp(){ clearTimeout(recallT); const m = call; call = null; try { m?.close(); } catch (e){} }
async function callGame(){
  if (!(conn && conn.open) || !want || !peer || peer.destroyed) return;
  const s = live(stream) ? stream : await openCamera();
  if (!s || !(conn && conn.open) || !want || !peer || peer.destroyed) return;
  hangUp();
  let m = null;
  try { m = peer.call(pair.session, s, { metadata: { r: ss.get('resume'), f: facing } }); } catch (e){ m = null; }
  if (!m) return;
  call = m; note('chiamata');
  const again = ev => { if (call !== m) return; call = null; note('chiamata chiusa', ev?.type || ev); paint(); if (conn?.open && want){ clearTimeout(recallT); recallT = setTimeout(callGame, 1000); } };
  m.on('close', () => again('close'));
  m.on('error', e => again(e?.type || 'error'));
  // ritmo dei fotogrammi prima della risoluzione, appena la strada è aperta
  const pc = m.peerConnection;
  const tune = () => { if (pc && (pc.connectionState === 'connected' || pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed')) keepFrameRate(pc); };
  pc?.addEventListener?.('connectionstatechange', tune); pc?.addEventListener?.('iceconnectionstatechange', tune);
  // (se la strada c'era già o il browser non avvisa: si riprova dopo 2 s)
  setTimeout(() => { if (call === m) keepFrameRate(m.peerConnection); }, 2000);
  paint(); sendState();
}
// il gioco non riceve più fotogrammi (o la fotocamera è stata riaperta): chiamata nuova
function recall(){ hangUp(); callGame(); }

/* ---------- collegamento ---------- */
const send = m => { if (conn && conn.open) try { conn.send(m); } catch (e){} };
function sendState(){
  const tr = stream?.getVideoTracks?.()[0], st = (tr && tr.getSettings && tr.getSettings()) || {};
  send({ t: 'st', cam: camWord(cam), f: facing, w: st.width ?? null, h: st.height ?? null, fps: Number.isFinite(st.frameRate) ? Math.round(st.frameRate) : null, vis: document.hidden ? 0 : 1, wk: awake.state });
}
async function connect(){
  clearTimeout(retryT); clearTimeout(connectT);
  const my = ++epoch, previous = peer;
  peer = null; conn = null; pending = null; hangUp();
  if (previous && !previous.destroyed) previous.destroy();
  if (!pair){ linkState = 'denied'; why = 'qr'; paint(); return; }
  linkState = 'connecting'; why = null; paint();
  // come la racchetta: a 12 s, se la strada si sta ancora cercando (il gioco ha risposto), si aspetta fino a 30 s
  const net = netInfo = { signal: false, ice: 'new' };
  const giveUp = () => { if (my === epoch && linkState === 'connecting') lost('tempo scaduto'); };
  connectT = setTimeout(() => {
    if (my !== epoch || linkState !== 'connecting') return;
    if (net.ice === 'checking' || net.ice === 'connected') connectT = setTimeout(giveUp, LINK_TIMES.phoneSlowMs - LINK_TIMES.phoneMs);
    else giveUp();
  }, LINK_TIMES.phoneMs);
  try {
    const Peer = (await Promise.all([loadPeer(), iceReady().catch(() => null)]))[0];
    if (my !== epoch) return;
    // indirizzo a caso, nuovo a ogni tentativo (come la racchetta a casa)
    const p = peer = new Peer(newSessionId(undefined, 'telecamera-'), peerConfig());
    const current = () => my === epoch && peer === p;
    p.on('open', () => {
      if (current()) net.signal = true;
      if (!current() || conn?.open || pending) return;
      const c = pending = p.connect(pair.session, { reliable: true, serialization: 'json' });
      c.on('iceStateChanged', st => { if (current()) net.ice = String(st); });
      c.on('open', () => {
        if (!current() || pending !== c) return;
        const r = ss.get('resume');
        c.send(r ? { t: 'hello', role: 'camera', v: 1, r } : { t: 'hello', role: 'camera', v: 1, k: pair.token });
      });
      c.on('data', d => { if (current() && (c === conn || c === pending)) onData(c, d); });
      c.on('close', () => { if (current() && (c === conn || c === pending)) lost('canale chiuso'); });
      c.on('error', () => { if (current() && (c === conn || c === pending)) lost('errore del canale'); });
    });
    p.on('error', e => {
      if (!current()) return;
      if (conn?.open && SIGNAL_ERRORS.has(e.type)) return;
      if (e.type === 'peer-unavailable' && !ss.get('resume')){ linkState = 'denied'; why = 'nogame'; clearTimeout(connectT); paint(); return; }
      lost(e.type);
    });
    p.on('disconnected', () => {
      if (!current()) return;
      setTimeout(() => { if (!current() || p.destroyed) return; if (conn?.open) try { p.reconnect(); } catch (e){} else lost('segnalazione'); }, 1500);
    });
  } catch (e){ if (my === epoch) lost('libreria'); }
}
function onData(c, d){
  if (!d || typeof d !== 'object') return;
  lastRx = performance.now();
  switch (d.t){
    case 'welcome':
      clearTimeout(connectT); clearTimeout(retryT);
      conn = c; pending = null; linkState = 'on'; why = null; tries = 0; note('collegato', d.on);
      if (typeof d.r === 'string') ss.set('resume', d.r);
      want = d.on !== 0;
      sendState();
      if (want) callGame(); else closeCamera();
      paint(); break;
    case 'deny':
      linkState = 'denied'; why = d.why === 'busy' ? 'busy' : 'code'; ss.del('resume'); note('rifiutato', d.why);
      clearTimeout(connectT); paint(); try { c.close(); } catch (e){} break;
    case 'pong': if (Number.isFinite(d.c)){ const r = performance.now() - d.c; rtt = rtt == null ? r : rtt*.7 + r*.3; paint(); } break;
    case 'on':
      want = d.v === 1;
      if (want) callGame(); else { hangUp(); closeCamera(); }
      paint(); break;
    case 'recall': note('richiamata chiesta'); if (want) recall(); break;
    case 'bye':
      ss.del('resume'); ss.del('pair'); pair = null; hangUp(); closeCamera();
      linkState = 'denied'; why = 'bye'; paint(); try { c.close(); } catch (e){} break;
  }
}
// collegamento caduto o non riuscito: si riprova da solo, senza fine (a casa nessuno tocca «Riprova»)
function lost(why = null){
  if (linkState === 'denied' || linkState === 'lost') return;
  note('perso', why);
  clearTimeout(retryT); clearTimeout(connectT); ++epoch;
  const previous = peer; peer = null; pending = null; conn = null; hangUp();
  linkState = 'lost';
  if (previous && !previous.destroyed) previous.destroy();
  paint();
  const plan = retryPlan({ tries, casa: true }); tries++;
  if (plan.again) retryT = setTimeout(connect, plan.waitMs);
}

/* ---------- vita del collegamento, schermo acceso ---------- */
setInterval(() => {
  if (!(conn && conn.open)) return;
  send({ t: 'ping', c: performance.now() });
  sendState();
  // il gioco manda il battito ogni secondo: se tace per LIFE.silentMs il collegamento è perso
  if (performance.now() - lastRx > LIFE.silentMs) lost('gioco muto');
}, LIFE.tickMs);
document.addEventListener('visibilitychange', () => {
  if (document.hidden){ sendState(); return; }
  awake.visible();
  if (kickNow({ linkState, hidden: document.hidden })){ tries = 0; connect(); return; }
  // al ritorno (schermo riacceso) la fotocamera può essere stata chiusa dal sistema: si riapre e si richiama
  if (conn?.open && want && !live(stream)) recall();
});
addEventListener('online', () => { if (kickNow({ linkState, hidden: document.hidden })){ tries = 0; connect(); } });
document.addEventListener('pointerdown', () => awake.tap(), { passive: true });
$('#flip').addEventListener('click', () => { flip(); });
$('#retry').addEventListener('click', async () => { if (await openCamera()) recall(); else paint(); });
$('#ver').textContent = NATPF_BUILD;

// per le prove nel browser (tools/e2e/natpf-telecamera.mjs)
window.__telecamera = { get state(){ return { linkState, why, cam, facing, want, calling: !!call, tries, resume: !!ss.get('resume') }; }, trace, flip, recall };

awake.request();
paint();
// la fotocamera subito (il permesso si chiede mentre ci si collega), poi il collegamento
if (pair) openCamera();
connect();
