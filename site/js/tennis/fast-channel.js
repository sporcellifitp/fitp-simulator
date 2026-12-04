// Canale veloce via internet: un RTCDataChannel senza ordine e SENZA ritrasmissioni sulla stessa connessione WebRTC che
// PeerJS ha già aperto (telefono ↔ computer, computer ↔ computer nella sfida).
//
// Perché. PeerJS 1.5.4 crea i suoi canali con { ordered: !!reliable } e nient'altro: un canale «non affidabile» di PeerJS è
// solo non ordinato, le ritrasmissioni restano. Su una rete di casa che perde pacchetti (Wi-Fi lontano, 4G) ogni
// pacchetto perso viene rispedito dopo il tempo di attesa di SCTP (centinaia di ms) e, sul canale ordinato, tutti i
// messaggi dopo aspettano dietro di lui: i sensori della racchetta e lo stato della partita arrivano a scatti e in
// ritardo, cioè proprio quando non servono più. In LAN il problema non c'è, perché lan-transport.js apre un canale
// «motion» con maxRetransmits 0. Questo modulo dà la stessa cosa via internet.
//
// Come. Canale «negoziato»: i due lati lo creano da soli con lo stesso numero (id), senza annunciarlo sulla rete. Così
// non scatta ondatachannel, che PeerJS usa per il suo canale, e non serve rinegoziare (l'associazione SCTP c'è già).
// Compatibilità: un lato vecchio non lo crea e basta: i messaggi di questo lato cadono nel vuoto, il canale non diventa
// mai «pronto» (ready) e chi lo usa resta sulla strada di prima. Pronto = è arrivato almeno un messaggio dall'altro lato
// (la prova «fv» qui sotto, mandata ogni PROBE_MS finché l'altro non risponde).
//
// Regola per chi lo usa: qui passa solo ciò che vale se arriva subito e che può andare perso (sensori, stato più
// recente, copie in più di un messaggio che viaggia anche sul canale affidabile). Mai l'unica copia di un comando.

export const FAST = Object.freeze({
  label: 'natpf-veloce',
  id: 100,                 // sotto 256 (i flussi SCTP che ogni browser concede) e lontano dagli id 0/1 di PeerJS
  maxBuffered: 16384,      // testo: oltre, il messaggio si salta (è già vecchio)
  maxBufferedBinary: 2048, // sensori: oltre, il campione si salta (come lan-transport.sendMotion)
  maxText: 8192,           // messaggio di testo più lungo accettato (come il canale «motion» della LAN)
  probeMs: 500,            // ogni quanto si manda la prova finché l'altro lato non si è fatto sentire
  probeMax: 40,            // dopo 20 s senza risposta l'altro lato non ha il canale: si smette (resta la strada di prima)
});
// Un messaggio non affidabile più grande di un pacchetto viene diviso in pezzi e basta un pezzo perso per perderlo
// tutto: sotto questa misura (byte UTF-8) sta in un pacchetto solo con qualunque rete (MTU 1280 − intestazioni).
export const ONE_PACKET_BYTES = 1100;

const PROBE = '{"t":"fv"}', PROBE_ACK = '{"t":"fv","a":1}';

// pc: RTCPeerConnection (di PeerJS: conn.peerConnection). Restituisce null se il browser non lo permette (canale
// negoziato non disponibile, id già in uso): chi chiama resta sulla strada di prima.
//   onText(obj)   messaggio JSON arrivato (oggetto)
//   onBinary(buf) pacchetto binario arrivato (ArrayBuffer)
//   onReady()     l'altro lato ha il canale (una volta sola)
//   onClose()
export function openFastChannel(pc, { id = FAST.id, label = FAST.label, onText = null, onBinary = null, onReady = null, onClose = null, timers = globalThis } = {}){
  if (!pc || typeof pc.createDataChannel !== 'function') return null;
  let ch;
  try { ch = pc.createDataChannel(label, { negotiated: true, id, ordered: false, maxRetransmits: 0 }); } catch { return null; }
  if (!ch) return null;
  try { ch.binaryType = 'arraybuffer'; } catch {}
  let ready = false, closed = false, probes = 0, probeT = null;
  const stats = { sent: 0, skipped: 0, received: 0 };
  const stopProbe = () => { if (probeT != null){ timers.clearInterval(probeT); probeT = null; } };
  const raw = text => { try { if (ch.readyState === 'open'){ ch.send(text); return true; } } catch {} return false; };
  const heard = () => { if (ready) return; ready = true; stopProbe(); try { onReady?.(); } catch (e){ console.error(e); } };
  const probe = () => {
    if (ready || closed) return stopProbe();
    if (++probes > FAST.probeMax) return stopProbe();
    raw(PROBE);
  };
  ch.onopen = () => { if (closed) return; probe(); if (!ready && probeT == null) probeT = timers.setInterval(probe, FAST.probeMs); probeT?.unref?.(); };
  ch.onclose = () => { if (closed) return; closed = true; stopProbe(); try { onClose?.(); } catch (e){ console.error(e); } };
  ch.onerror = () => {};
  ch.onmessage = e => {
    if (closed) return;
    stats.received++;
    const d = e.data;
    if (typeof d !== 'string'){ heard(); if (d instanceof ArrayBuffer) try { onBinary?.(d); } catch (err){ console.error(err); } return; }
    if (d.length > FAST.maxText) return;
    // prova: dice che l'altro lato c'è ma non sa ancora di noi. Gli si risponde ogni volta (non solo alla prima): la
    // prima prova può arrivare prima che questo lato veda il canale aperto, e allora la risposta non parte (visto con
    // Chromium: l'altro lato restava «non pronto» per sempre). Alla risposta non si risponde
    if (d === PROBE){ heard(); raw(PROBE_ACK); return; }
    if (d === PROBE_ACK){ heard(); return; }
    heard();
    let o; try { o = JSON.parse(d); } catch { return; }
    if (o && typeof o === 'object') try { onText?.(o); } catch (err){ console.error(err); }
  };
  // aperto già alla creazione (non succede con i browser veri, ma nei canali finti delle prove sì)
  if (ch.readyState === 'open') ch.onopen();
  return {
    channel: ch,
    get open(){ return !closed && ch.readyState === 'open'; },
    // l'altro lato ha il canale: solo allora ha senso contarci
    get ready(){ return ready && !closed && ch.readyState === 'open'; },
    get stats(){ return { ...stats, ready, probes }; },
    // messaggio JSON; false se non è partito (canale non pronto, coda piena, messaggio troppo lungo): chi chiama ha
    // sempre un'altra strada o può semplicemente perderlo
    send(obj){
      if (!this.ready) return false;
      let text; try { text = typeof obj === 'string' ? obj : JSON.stringify(obj); } catch { return false; }
      if (text.length > FAST.maxText || ch.bufferedAmount > FAST.maxBuffered){ stats.skipped++; return false; }
      if (!raw(text)) return false;
      stats.sent++; return true;
    },
    sendBinary(buffer){
      if (!this.ready || !(buffer instanceof ArrayBuffer)) return false;
      if (ch.bufferedAmount > FAST.maxBufferedBinary){ stats.skipped++; return false; }
      try { ch.send(buffer); } catch { return false; }
      stats.sent++; return true;
    },
    close(){ if (closed) return; closed = true; stopProbe(); try { ch.close(); } catch {} },
  };
}

// Più recente vince: su un canale senza ordine un messaggio può arrivare dopo uno più nuovo. newer(seq) dice se questo
// numero è più nuovo dell'ultimo accettato (e lo ricorda). I numeri ripartono da capo con reset() (collegamento nuovo).
export function createLatest(){
  let last = -Infinity;
  return {
    newer(seq){ const n = Number(seq); if (!Number.isFinite(n) || n <= last) return false; last = n; return true; },
    get last(){ return last; },
    reset(){ last = -Infinity; },
  };
}

// Già visto? Per le copie dello stesso messaggio arrivate da due strade (canale veloce e canale affidabile): la prima
// vale, le altre si scartano. Ricorda gli ultimi «keep» identificatori.
export function createSeen(keep = 64){
  const set = new Set(), order = [];
  return {
    first(id){
      if (id == null) return true;
      if (set.has(id)) return false;
      set.add(id); order.push(id);
      if (order.length > keep) set.delete(order.shift());
      return true;
    },
    clear(){ set.clear(); order.length = 0; },
    get size(){ return set.size; },
  };
}
