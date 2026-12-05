// Il telefono come racchetta, lato computer: sessione WebRTC (PeerJS), QR, controllo di chi si collega, orologi.
// Il computer è la «base»: si registra sul server di segnalazione con un id casuale e aspetta il telefono.
// Dal telefono: hello {k|r}, ping, dq (risposta all'orologio), st (stato), cal (passi della calibrazione), sw (colpo, con v e tw facoltativi), toss,
// fo (orientamento del piatto, solo con la presa orizzontale: facoltativo, chi non lo usa lo ignora), pr (preparazione
// del colpo) e sm (giroscopio in JSON), facoltativi e solo se il gioco li chiede con cfg; per la diagnostica gx (gesto
// scartato sul telefono, con il motivo), mk (segno «qui è successo un problema») e dev (telefono e browser).
// Al telefono: welcome {r}, deny, pong, dp (orologio), cmd (comandi della calibrazione), ev (esito del colpo, punto), ph (fase),
// e facoltativi cfg (preparazione, flusso dei sensori, tutorial: tut/tv), tp (avanzamento del tutorial: scheda, schede
// viste; B9) ed ex (verso del colpo atteso).
// Percorso veloce: i messaggi che valgono solo se arrivano subito (copie del colpo, piatto, campioni della diagnostica)
// viaggiano anche su una seconda strada senza ordine. In LAN è il canale dei sensori, davvero senza ritrasmissioni
// (lan-transport.js: maxRetransmits 0): un pacchetto perso non ferma quelli dopo. Via internet è una seconda connessione
// WebRTC «fast-…» dello stesso telefono: PeerJS 1.5.4 con reliable false imposta solo ordered false, quindi è non
// ordinata ma con le ritrasmissioni (prima questo commento diceva «senza ritrasmissioni» anche qui); essendo una
// connessione separata non aspetta le code della principale. Il colpo
// arriva con la prima copia buona e le altre si scartano con il numero del colpo (n). Il computer lo annuncia nel
// benvenuto (f: 1): un telefono aggiornato con un gioco più vecchio usa solo il canale affidabile, come prima. Il
// controllo di vita resta sul canale principale (ping e stato ogni secondo).
// B45.1 (14/11, docs/b45/b45-1-collegamento.md): ogni messaggio del telefono vale come segno di vita (anche i sensori e il
// percorso veloce), il computer manda il suo battito anche sul percorso veloce («hb»: le pagine di prima lo ignorano) e il
// collegamento si dà per perso dopo LIFE.silentMs (10 s) di silenzio vero, non più 5; un controllo arrivato in ritardo
// (pagina del gioco ferma) prima legge la coda. A ogni caduta l'evento «drop» { motivo, causa, ms } dice perché
// (link-life.closeMotivo; la parola breve «cl» del telefono prima di chiudere), e il «dev» del telefono porta il suo
// racconto (cd → story). Telefono che si muove (sensori): L.movedAt, per il chiosco.
// Orologi: ogni secondo il computer chiede l'ora al telefono e tiene la stima col viaggio più breve; così l'istante del
// colpo (il picco del movimento, misurato sul telefono) si porta sull'orologio del computer senza dipendere da quando il
// computer, magari impegnato a disegnare, riesce a leggere il messaggio.
import { LanPeer as LanPeerRete, isLanMode, isPhoneLanMode as isPhoneLanModeRete } from './lan-transport.js';
// B98 TV.1: gioco e telefono nella stessa app (Super Shot per Android, docs/b98/tv.md §6): il ponte dell'app
// (app-transport.js) al posto della rete. Per il collegamento del telefono è un collegamento locale come la LAN (niente
// TURN, trasporto «lan-webrtc» nel registro); nel QR «app=1». Fuori dall'app (nessun ponte) tutto come prima
import { AppPeer, isAppMode } from './app-transport.js';
const LanPeer = isAppMode() ? AppPeer : LanPeerRete;
const isPhoneLanMode = () => isAppMode() || isPhoneLanModeRete();
import { decodeSensor } from './sensor-packet.js';
import { createRacketMotion } from './racket-motion.js';
import { phoneInputTime } from './input-time.js';
import { parseSwingMessage } from './swing-message.js';
import { createGate, newSessionId, pairingUrl, createClock, same } from './pairing.js';
import { STAND, createStandGate, gameStoreKey, newStandNonce, newPairNumber, NONCE, hasSubtle } from './stand-pairing.js';
import { iceReady, ourIceServers, mergeIceServers, followIce, watchRoute } from './ice-route.js';
// B45.1 «telefono che non si scollega»: controllo di vita a 10 s con ogni messaggio come segno di vita, motivo di ogni caduta
import { LIFE, lifeCheck, readStory, closeMotivo, silenceMotivo, CLOSE_WORDS, moving } from './link-life.js';
// Audit per il lancio (docs/audit-lancio): canale veloce senza ritrasmissioni anche via internet (fast-channel.js)
import { openFastChannel } from './fast-channel.js';
export { iceReady } from './ice-route.js';

// Strade per il collegamento diretto (ICE) via internet. Prima quelle di serie di PeerJS: STUN di Google e i TURN
// pubblici di PeerJS solo in UDP. Su reti che bloccano l'UDP o isolano i dispositivi (Wi-Fi aziendale o per ospiti,
// alcune reti mobili) non restava nessuna strada: il telefono ripeteva «Connessione persa» (segnalazione del 29/10 sera,
// Pixel con la versione Cloudflare). In più: STUN di Cloudflare e gli stessi TURN anche in TCP.
// Con il TURN di Cloudflare configurato nel pacchetto (ice-route.js, iceReady) i suoi server vanno prima di questi, che
// restano come riserva.
export const ICE_SERVERS = Object.freeze([
  { urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] },
  { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478', 'turn:eu-0.turn.peerjs.com:3478?transport=tcp', 'turn:us-0.turn.peerjs.com:3478?transport=tcp'], username: 'peerjs', credential: 'peerjsp' },
]);
// server di segnalazione: quello pubblico di PeerJS; per le prove «?peer=127.0.0.1:9000». Resta sincrona: chi crea un
// Peer via internet aspetta prima iceReady() (al massimo ICE_WAIT_MS, una volta per pagina) per avere anche i TURN nostri
export function peerConfig(){
  // followIce: credenziali arrivate dopo la creazione del Peer valgono per i suoi collegamenti successivi
  const config = followIce({ iceServers: mergeIceServers(ourIceServers(), ICE_SERVERS), sdpSemantics: 'unified-plan' }, ICE_SERVERS);
  const m = /[?&]peer=([^&#]+)/.exec(location.search);
  if (!m) return { debug: 0, config };
  const [host, port] = decodeURIComponent(m[1]).split(':');
  return { host, port: +(port || 443), path: '/fiw', secure: location.protocol === 'https:' && !/^(127\.|localhost)/.test(host), debug: 0, config };
}
// Tempi del collegamento del telefono: il canale diretto può metterci più di 6 s ad aprirsi quando passa da un server di
// inoltro (TURN); prima il computer chiudeva chi non diceva «hello» entro 6 s dal primo contatto, cioè spesso prima
// ancora che il canale fosse aperto, e il telefono rinunciava a 12 s: con quelle reti il collegamento non riusciva mai
export const LINK_TIMES = Object.freeze({ negotiateMs: 30000, helloMs: 6000, phoneMs: 12000, phoneSlowMs: 30000 });
// motivo di un collegamento del telefono non riuscito, da quello che il tentativo ha visto ({ signal, ice }, racchetta.js)
// In LAN (lan: versione con il server sul computer) i consigli sono quelli della rete locale: niente internet né «versione
// LAN» a chi la sta già usando
// B98.3 · casa: prodotto per casa (Super Shot, ed=generico nel QR): le stesse cause con parole di tutti i giorni, senza
// file .cmd, firewall, server o «versione LAN» (NET_CASA); la fiera tiene i testi di sempre
export const NET_CASA = Object.freeze({
  lan: Object.freeze({
    segnale: 'Il telefono non trova il computer. Controlla che telefono e computer siano sulla stessa Wi-Fi.',
    strada: 'La Wi-Fi non lascia parlare telefono e computer. Usa per tutti e due la Wi-Fi di casa (non quella per gli ospiti). Se non basta, sul computer: tasto destro sul gioco, «Rete per i telefoni», «Ripara il collegamento».',
  }),
  rete: Object.freeze({
    segnale: 'Il telefono non ha internet in questo momento: controlla Wi-Fi o dati.',
    strada: 'La rete non lascia parlare telefono e computer. Mettili sulla stessa Wi-Fi (non quella per gli ospiti).',
  }),
  nuovo: 'Il gioco sul computer è ripartito: inquadra di nuovo il codice sullo schermo.',
});
// (di base dall'indirizzo della pagina del telefono: «ed=generico», come edizione-telefono.js)
export const paginaDiCasa = (search = globalThis.location?.search || '') => /[?&]ed=generico(&|$)/.test(String(search));
export function netWhy(n, { lan = isLanMode(), casa = paginaDiCasa() } = {}){
  if (!n) return null;
  if (casa){
    const T = NET_CASA[lan ? 'lan' : 'rete'];
    if (!n.signal) return T.segnale;
    if (n.ice === 'failed' || n.ice === 'checking' || n.ice === 'disconnected') return T.strada;
    return n.ice === 'new' ? NET_CASA.nuovo : null;
  }
  if (!n.signal) return lan ? 'Il telefono non raggiunge il computer: controlla che sia sulla stessa rete Wi-Fi del computer (sul computer apri «SBLOCCA LA RETE.cmd» nella cartella del gioco), poi «Riprova».' : 'Il telefono non raggiunge il server di collegamento: controlla che abbia internet (Wi-Fi o dati), poi «Riprova».';
  if (n.ice === 'failed' || n.ice === 'checking' || n.ice === 'disconnected') return lan
    ? 'La rete non lascia passare il collegamento tra telefono e computer. Prova: telefono e computer sulla stessa rete Wi-Fi (non quella per ospiti); sul computer consenti Chrome o Edge se Windows chiede il permesso del firewall, oppure collega il computer all’hotspot del telefono.'
    : 'La rete non lascia passare il collegamento tra telefono e computer. Prova: telefono e computer sulla stessa rete Wi-Fi (non quella per ospiti), oppure il computer collegato all’hotspot del telefono, oppure la versione LAN.';
  if (n.ice === 'new') return 'Il computer non risponde: se il gioco sul computer è stato ricaricato, inquadra di nuovo il QR.';
  return null;
}

// solo il parametro di prova passa al telefono e all'amico, nient'altro dell'indirizzo
export const testSearch = () => { if (isLanMode()) return '?lan=1'; const m = /[?&](peer=[^&#]+)/.exec(location.search); return m ? '?' + m[1] : ''; };
// B98.15: per il QR del telefono: con «tel=internet» la pagina del telefono non va in LAN (niente ?lan=1)
export const phoneTestSearch = () => { if (isAppMode()) return '?app=1'; if (isPhoneLanMode()) return '?lan=1'; const m = /[?&](peer=[^&#]+)/.exec(location.search); return m ? '?' + m[1] : ''; };

let libP = null;
export const loadPeer = () => libP || (libP = new Promise((res, rej) => {
  if (window.Peer) return res(window.Peer);
  const s = document.createElement('script'); s.src = new URL('../vendor/peerjs.min.js', import.meta.url).href;
  s.onload = () => res(window.Peer); s.onerror = () => { libP = null; rej(new Error('peerjs')); }; document.head.appendChild(s);
}));

// errori della segnalazione con cui l'id resta occupato dal collegamento di prima (pagina ricaricata, programma
// riavviato): l'indirizzo fisso di un posto dello stand si riprova finché il server non lo libera (come remote-link.js)
const ID_TAKEN = new Set(['unavailable-id', 'id-unavailable']);
const browserStore = key => ({
  load(){ try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } },
  save(v){ try { localStorage.setItem(key, JSON.stringify(v)); } catch {} },
});

// stand (B41.2, modalità fiera): { slot: 'p1' | 'p2', store? } → telefono dello stand di quel posto (stand-pairing.js).
// Niente QR pubblico né codice monouso: si entra solo all'indirizzo fisso del posto con la prova della chiave (HMAC,
// come il telecomando dello staff), oppure dall'indirizzo dell'abbinamento a foglio aperto con la conferma dello staff
// (standPairing / standConfirm). Dopo l'ingresso il telefono è una racchetta come le altre: stessi messaggi
// casa (audit per il lancio): prodotto per casa (Super Shot). Solo allora, via internet: canale veloce senza
// ritrasmissioni sulla connessione principale se il telefono lo chiede (hello.fu → welcome.fu, vedi fast-channel.js) e
// orologio che si accorge dei salti (CLOCK_STEP_MS). Senza, tutto come prima.
export const CLOCK_STEP_MS = 40;
// Audit per il lancio · pagina del gioco ricaricata (F5, il programma Windows che riparte dopo un blocco della pagina):
// indirizzo e chiave di ripresa erano nuovi a ogni caricamento, il telefono riprovava quello vecchio per sempre e andava
// inquadrato di nuovo il QR. A casa restano nella memoria della scheda (sessionStorage: stessa scheda, sparisce
// chiudendola) per MEMO_MS: il gioco ricaricato torna allo stesso indirizzo e il telefono rientra da solo con la sua
// chiave. «Scollega» la cancella. Se l'indirizzo risulta ancora occupato si riparte con uno nuovo, come prima.
export const MEMO_KEY = 'natpf-tennis.telefono.sessione', MEMO_MS = 12*3600*1000;
export function sessionMemo(store = (() => { try { return globalThis.sessionStorage || null; } catch { return null; } })(), now = () => Date.now()){
  return {
    load(){
      try {
        const v = JSON.parse(store?.getItem(MEMO_KEY) || 'null');
        return v && typeof v.session === 'string' && /^[a-z0-9-]{10,64}$/.test(v.session) && typeof v.resume === 'string' && v.resume.length >= 10 && now() - v.at >= 0 && now() - v.at <= MEMO_MS ? { session: v.session, resume: v.resume } : null;
      } catch { return null; }
    },
    save(session, resume){ try { store?.setItem(MEMO_KEY, JSON.stringify({ session, resume, at: now() })); } catch {} },
    clear(){ try { store?.removeItem(MEMO_KEY); } catch {} },
  };
}
export function createPhoneLink({ stand = null, casa = false, openFast = openFastChannel, memo = casa && !stand ? sessionMemo() : null } = {}){
  const saved = memo?.load() || null;
  const gate = createGate({ resume: saved?.resume || null });
  let session = saved?.session || newSessionId(), restored = !!saved;
  const sgate = stand ? createStandGate({ slot: stand.slot, store: stand.store || browserStore(gameStoreKey(stand.slot)) }) : null;
  const L = { state: 'off', phone: null, rtt: null, error: null, grip: null, ...(sgate ? { stand: { slot: sgate.slot, paired: sgate.paired, pairing: false, request: null, closedWhy: null } } : {}) };
  let faceSample = null;                     // ultimo orientamento del piatto { yaw, pitch, roll, at }
  let lastFaceK = -Infinity;                 // istante (telefono) dell'ultimo piatto: sul percorso veloce l'ordine non è garantito
  // copie del colpo: numeri già visti (ultimi 64) e da quale percorso è arrivata la prima copia
  const seen = new Set(), seenOrder = [], copies = { fast: 0, reliable: 0, dup: 0 };
  // arrivi per tipo di messaggio (diagnostica, non entra nel gioco): quanti nell'ultimo secondo intero (hz), il buco più
  // lungo tra due arrivi (gap, ms) e quanti arrivati a grappolo (meno di 3 ms dal precedente). Prima era una media
  // mobile di 1000/intervallo: con i messaggi arrivati a grappoli segnava 200–520 «Hz» per un flusso da 60 (23/10)
  const rates = {};
  const countMsg = k => {
    const now = performance.now(), r = rates[k] || (rates[k] = { hz: 0, last: null, count: 0, win: { at: now, n: 0, gap: 0, bunch: 0 }, gap: null, bunch: 0 });
    if (now - r.win.at >= 1000){ r.hz = Math.round(r.win.n*1000/(now - r.win.at)); r.gap = Math.round(r.win.gap); r.bunch = r.win.bunch; r.win = { at: now, n: 0, gap: 0, bunch: 0 }; }
    if (r.last != null){ const dt = now - r.last; if (dt > r.win.gap) r.win.gap = dt; if (dt < 3) r.win.bunch++; }
    r.win.n++; r.last = now; r.count++;
  };
  // clock: ogni scambio dell'orologio { d invio, p telefono, r ricezione } (ms); state: ogni stato del telefono (st), per
  // la diagnostica
  // route: strada scelta del collegamento con il telefono (ice-route.js, routeSummary), all'apertura e a ogni cambio
  // sign (B46): il rilevatore del telefono ha girato il segno dei sensori ({ detector: ±1 })
  // drop (B45.1): il collegamento è caduto, con il motivo ({ motivo, causa, ms })
  const handlers = { swing: [], toss: [], change: [], cal: [], prep: [], raw: [], clock: [], state: [], dropped: [], hand: [], discard: [], mark: [], device: [], route: [], sign: [], drop: [] };
  let peer = null, conn = null, lastTok = gate.token, tick = null, lastSeen = 0, starting = null, startEpoch = 0;
  // B45.1: controllo di prima (lato fermo), parola breve del telefono prima di chiudere, «Ricollega» chiesto da qui, seconda
  // connessione del telefono via internet (per il battito sul percorso veloce)
  let prevTick = null, clSaid = null, relinkAt = -Infinity, fastConn = null;
  // canale veloce senza ritrasmissioni del telefono collegato (solo casa, via internet; null altrimenti)
  let veloce = null, exN = 0;
  const closeVeloce = () => { const v = veloce; veloce = null; if (v) try { v.close(); } catch (e){} };
  const dropped = d => emit('drop', d);
  // stand: indirizzo del Peer fisso (cambia con un abbinamento nuovo), Peer dell'abbinamento (solo a foglio aperto),
  // telefono in attesa della conferma ({ c, num }), nuovo tentativo dell'indirizzo occupato
  let peerId = null, pairPeer = null, pairPending = null, idRetry = null;
  // strada del collegamento con il telefono (ice-route.js): letta all'apertura e poi ogni 10 s, «route» se cambia
  let stopRoute = () => {};
  const clock = createClock(12, { stepMs: casa ? CLOCK_STEP_MS : Infinity }), racketMotion = createRacketMotion();
  // un evento senza ascoltatori non è un errore: la pagina storica non ascolta «hand» (mano cambiata sul telefono) e
  // l'errore fermava la gestione del messaggio
  const emit = (k, v) => { for (const f of handlers[k] || []) try { f(v); } catch (e){ console.error(e); } };
  const set = patch => { Object.assign(L, patch); emit('change', L); };

  // due start() ravvicinati (o uno stop() nel frattempo) non devono creare due Peer: ora l'avvio può aspettare i server
  // TURN (iceReady)
  function start(){
    if (starting) return starting;
    const p = starting = run().finally(() => { if (starting === p) starting = null; });
    return p;
  }
  // credenziali TURN nostre (ice-route.js): in cache fino a metà della loro durata, poi si richiedono. Il Peer del
  // computer nasce una volta sola e la pagina può restare aperta per giorni (chiosco, ledwall): senza queste chiamate
  // dopo 24 h i collegamenti nuovi del telefono avrebbero usato credenziali scadute. Non si aspetta: le credenziali
  // nuove (o, se scadute, le sole strade di base) arrivano nella configurazione del Peer (followIce)
  const renewIce = () => { if (!isPhoneLanMode()) iceReady().catch(() => null); };
  async function run(){
    if (sgate) return runStand();
    if (peer && !peer.destroyed){ renewIce(); return; }
    const epoch = ++startEpoch;
    set({ state: 'starting', error: null });
    try {
      // libreria e TURN nostri (niente in LAN) insieme: l'attesa delle credenziali (al massimo 2,5 s) non si somma al
      // caricamento della libreria. Un errore o un ritardo delle credenziali non ferma il collegamento
      const Peer = isPhoneLanMode() ? LanPeer : (await Promise.all([loadPeer(), iceReady().catch(() => null)]))[0];
      if (epoch !== startEpoch) return;
      peer = new Peer(session, peerConfig());
      peer.on('open', () => set({ state: conn ? 'connected' : 'waiting' }));
      peer.on('connection', c => accept(c));
      // (audit: try/catch come nel ramo dello stand; due «disconnected» di fila facevano lanciare la seconda chiamata)
      peer.on('disconnected', () => { if (!peer.destroyed) setTimeout(() => { if (peer && !peer.destroyed) try { peer.reconnect(); } catch (e){} }, 1500); });
      const p = peer;
      peer.on('error', e => {
        if (e.type === 'peer-unavailable') return;
        // (audit: indirizzo ripreso dalla memoria della scheda ma ancora occupato sul server di incontro: si riparte
        // con uno nuovo, come se la memoria non ci fosse. Il telefono di prima dovrà inquadrare il QR, come sempre)
        if (restored && ID_TAKEN.has(e.type) && peer === p && !conn){
          restored = false; memo?.clear(); gate.forget(); session = newSessionId();
          try { p.destroy(); } catch (err){} peer = null; run(); return;
        }
        set({ state: conn ? L.state : 'error', error: e.type || String(e) });
      });
    } catch (e){ set({ state: 'error', error: 'libreria' }); }
    startTick();
  }
  // Peer della libreria (PeerJS via internet, LanPeer in LAN) per un indirizzo
  const makePeer = async id => {
    const Peer = isPhoneLanMode() ? LanPeer : (await Promise.all([loadPeer(), iceReady().catch(() => null)]))[0];
    return new Peer(id, peerConfig());
  };
  // B41.2 · posto dello stand: in ascolto all'indirizzo fisso solo se il posto è abbinato (senza, nessun indirizzo: si
  // aspetta l'abbinamento a foglio aperto). Con l'indirizzo ancora occupato dal collegamento di prima (gioco ricaricato,
  // programma riavviato) si riprova dopo STAND.idRetryMs finché il server non lo libera (prima link.js segnava solo
  // «error» e il telefono restava fuori)
  async function runStand(){
    startTick();
    const id = sgate.session;
    if (!id){ if (peer){ const p = peer; peer = null; peerId = null; try { p.destroy(); } catch {} } if (!conn) set({ state: 'off', error: null }); return; }
    if (peer && !peer.destroyed && peerId === id){ renewIce(); return; }
    const epoch = ++startEpoch;
    if (peer){ const p = peer; peer = null; peerId = null; try { p.destroy(); } catch {} }
    set({ state: 'starting', error: null });
    try {
      const p = await makePeer(id);
      if (epoch !== startEpoch || sgate.session !== id){ try { p.destroy(); } catch {} return; }
      peer = p; peerId = id;
      p.on('open', () => { if (peer === p) set({ state: conn ? 'connected' : 'waiting', error: null }); });
      p.on('connection', c => { if (peer === p) accept(c, 'main'); });
      p.on('disconnected', () => { if (!p.destroyed) setTimeout(() => { if (!p.destroyed) try { p.reconnect(); } catch {} }, 1500); });
      p.on('error', e => {
        if (e?.type === 'peer-unavailable' || peer !== p) return;
        if (ID_TAKEN.has(e?.type)){
          set({ state: 'retry', error: e.type });
          clearTimeout(idRetry);
          idRetry = setTimeout(() => { if (peer === p && L.state === 'retry'){ try { p.destroy(); } catch {} peer = null; peerId = null; start(); } }, STAND.idRetryMs);
          return;
        }
        set({ state: conn ? L.state : 'error', error: e?.type || String(e) });
      });
    } catch { set({ state: 'error', error: 'libreria' }); }
  }
  function startTick(){
    clearInterval(tick);
    tick = setInterval(() => {
      renewIce();
      // (stand: foglio aperto da più di 5 minuti, il QR non vale più)
      if (sgate && L.stand.pairing && sgate.expired) endPairing('expired');
      if (gate.expired && !conn) gate.rotate();
      if (gate.token !== lastTok){ lastTok = gate.token; emit('change', L); }                 // QR nuovo
      const now = Date.now(), life = lifeCheck({ now, lastSeen, prevTick }); prevTick = now;
      if (conn){
        conn.send({ t: 'dp', d: performance.now() });
        // B45.1: battito anche sul percorso veloce (in LAN il canale dei sensori, senza ritrasmissioni: arriva anche quando il
        // canale affidabile è in coda); il telefono lo conta come segno di vita. Le pagine di prima lo ignorano
        if (conn.sendFast) conn.sendFast({ t: 'hb' });
        else if (veloce?.ready) veloce.send({ t: 'hb' });
        else if (fastConn?.open && fastConn.peer === conn.peer) try { fastConn.send({ t: 'hb' }); } catch (e){}
      }
      // il telefono manda un segnale ogni secondo (e i sensori): se tace per LIFE.silentMs (schermo spento, rete persa) è
      // scollegato. B45.1: 10 s (prima 5) e, con questo controllo in ritardo (pagina del gioco ferma), prima si legge la coda
      // B45.2: se l'ultimo segnale del telefono diceva pagina nascosta il motivo è quello, non «silenzio» (silenceMotivo)
      if (conn && life.drop){ const c = conn; conn = null; closeVeloce(); gate.release(); dropped({ ...silenceMotivo({ hidden: L.vis === false }), ms: Math.round(life.silence) }); try { c.close(); } catch (e){} set({ state: 'lost', phone: null }); }
    }, LIFE.tickMs);
    tick.unref?.();
  }
  // via internet: seconda connessione non ordinata dello stesso telefono (stesso peer della connessione principale)
  function acceptFast(c){
    // (B45.1: è la strada veloce del telefono collegato: ogni messaggio vale come segno di vita, e ci passa il battito)
    if (conn && c.peer === conn.peer) fastConn = c;
    c.on('data', d => { if (conn && conn.open && c.peer === conn.peer && d && typeof d === 'object'){ lastSeen = Date.now(); fastConn = c; onTimely(d, 'fast'); } });
    c.on('error', () => {});
    setTimeout(() => { if (!conn || c.peer !== conn.peer) try { c.close(); } catch (e){} }, 6000);
  }
  // messaggi che contano solo se arrivano subito, da tutti e due i percorsi
  function onTimely(d, path){
    switch (d.t){
      case 'sw': {
        if (Number.isInteger(d.n) && d.n > 0){
          if (seen.has(d.n)){ copies.dup++; return; }
          seen.add(d.n); seenOrder.push(d.n); if (seenOrder.length > 64) seen.delete(seenOrder.shift());
          copies[path]++;
        }
        countMsg('sw');
        // istante del colpo sull'orologio di questo computer (ms → s), con orologi allineati; se no, ritardo stimato
        const now = performance.now();
        const at = phoneInputTime({ peakMs: d.pk, nowMs: now, clock, latencyMs: d.lat });
        if (at != null) emit('swing', { ...parseSwingMessage(d, { at, now }), path });
        // istante del picco fuori dalla finestra accettata (orologio stimato male o colpo vecchio): scartato, e lo si
        // dice (prima spariva in silenzio)
        else emit('dropped', { reason: 'istante del colpo non valido', seq: Number.isInteger(d.n) ? d.n : null, path, pk: d.pk ?? null });
        return;
      }
      case 'fo': {
        if (typeof d.k === 'number'){ if (d.k <= lastFaceK) return; lastFaceK = d.k; }
        countMsg('fo');
        const f = v => typeof v === 'number' && isFinite(v) ? Math.max(-180, Math.min(180, v)) : null;
        if (f(d.y) != null) faceSample = { yaw: f(d.y), pitch: f(d.p) ?? 0, roll: f(d.r) ?? 0, at: performance.now() };
        return;
      }
      // (audit per il lancio, N5: il giroscopio prima della calibrazione dal canale veloce; arriva anche fuori ordine,
      // racketMotion tiene solo il più nuovo per numero e istante)
      case 'sm':
        if (Array.isArray(d.r) && d.r.length === 3 && Number.isInteger(d.q) && typeof d.k === 'number'){ racketMotion.push({ sequence: d.q, t: d.k, rot: d.r.map(Number), acc: null, accG: null }, performance.now()); if (moving(d.r)) L.movedAt = performance.now(); }
        return;
      case 'rs':
        countMsg('rs');
        // (B74: o 'c' = rotazione com'è il sensore, letta dal telefono riordinata con l'ordine di Chrome: motion-sign.js)
        if (typeof d.k === 'number') emit('raw', { t: d.k, q: Number.isInteger(d.q) ? d.q : null, rot: Array.isArray(d.r) ? d.r : null, acc: Array.isArray(d.a) ? d.a : null, accG: Array.isArray(d.g) ? d.g : null, at: performance.now(), path, ...(d.o === 'c' ? { o: 'c' } : {}) });
        return;
    }
  }
  function accept(c, kind = 'main'){
    if (typeof c.label === 'string' && c.label.startsWith('fast-')) return acceptFast(c);
    let ok = false;
    // chi non si presenta entro 6 s dall'apertura del canale viene chiuso; prima che il canale si apra c'è più tempo
    // (LINK_TIMES: il percorso attraverso un server di inoltro è lento)
    let timer = setTimeout(() => { if (!ok && !waiting) c.close(); }, LINK_TIMES.negotiateMs);
    c.on('open', () => { if (ok || waiting) return; clearTimeout(timer); timer = setTimeout(() => { if (!ok && !waiting) c.close(); }, LINK_TIMES.helloMs); });
    const deny = why => { try { c.send({ t: 'deny', why }); } catch (e){} setTimeout(() => { try { c.close(); } catch (e){} }, 200); };
    // telefono ammesso: diventa quello di questo collegamento (welcome: il benvenuto da mandargli)
    const enter = (welcome, { pairs = 0, resumed = false, relinked = false, fresh = false, fu = false } = {}) => {
      ok = true; clearTimeout(timer);
      const previous = conn; conn = c;
      // canale veloce del telefono di prima: via. Quello nuovo nasce qui se il telefono l'ha chiesto (casa, via internet):
      // ci arrivano piatto e copie dei colpi (come dal canale dei sensori della LAN) e ci parte il battito
      closeVeloce();
      if (fu){
        try { veloce = openFast(c.peerConnection, { onText: d => { if (c === conn && c.open && d && typeof d === 'object'){ lastSeen = Date.now(); onTimely(d, 'fast'); } } }); } catch (e){ veloce = null; }
        if (veloce) welcome = { ...welcome, fu: 1 };
      }
      // (stand: la stessa chiave entrata da un'altra scheda; lo stesso telefono che si ricollega lo ignora, come il telecomando)
      if (previous && previous !== c && sgate) try { previous.send({ t: 'bye', why: 'other' }); } catch (e){}
      if (previous && previous !== c) try { previous.close(); } catch (e){}
      // (B45.2: un collegamento nuovo chiude anche il «Ricollega» chiesto prima, relinkAt: per 15 s ogni chiusura del
      // collegamento nuovo risultava ancora «ricollega», anche con la pagina del telefono chiusa)
      conn = c; lastSeen = Date.now(); clSaid = null; relinkAt = -Infinity; fastConn = null; clock.reset(); faceSample = null; lastFaceK = -Infinity; seen.clear(); seenOrder.length = 0; racketMotion.setBias([0,0,0]); racketMotion.reset(); c.send(welcome);
      // strada di questo collegamento (via internet c.peerConnection di PeerJS, in LAN c.pc)
      stopRoute(); L.route = null;
      stopRoute = watchRoute(c.peerConnection || c.pc, r => { if (c === conn){ L.route = r; emit('route', r); } });
      // joins: un collegamento nuovo (anche lo stesso telefono che si ricollega senza che il computer l'abbia visto
      // cadere): chi usa il collegamento rimanda al telefono quello che la pagina ricaricata ha perso
      // relinked: lo stesso telefono, senza ricaricare la pagina, ha rifatto il collegamento («Ricollega»): calibrazione e
      // riferimenti della pagina restano validi
      // pairs: abbinamenti nuovi (hello con il codice del QR, k), non le riprese con la chiave (r: pagina ricaricata,
      // ricollegamento automatico dopo lo schermo spento, «Ricollega»). Il tutorial si rivede solo con un abbinamento
      // nuovo (B9, docs/b9/analisi-telefono.md C4): prima ripartiva a ogni collegamento (joins)
      set({ state: 'connected', phone: 'sensors', error: null, joins: (L.joins || 0) + 1, pairs: (L.pairs || 0) + pairs, resumed, relinked, sensorAge: null, beatAt: null, ...(fresh ? { vis: true, hiddenAt: null } : {}) });
    };
    // B41.2 · ingresso di un telefono dello stand. stage: 'hello' → ('proof' →) dentro | 'wait' (abbinamento da
    // confermare) | 'done'. Un tentativo per collegamento: dopo il primo messaggio gli altri «hello» non contano
    let stage = 'hello', gameNonce = null, relink = false, waiting = false;
    async function standAdmit(d){
      if (stage === 'hello'){
        stage = 'done';
        if (d.t !== 'hello'){ try { c.close(); } catch (e){} return; }
        // la racchetta normale (QR del gioco) e il telecomando non diventano mai un telefono dello stand
        if (d.role !== 'stand') return deny('role');
        if (kind === 'pair'){
          const res = sgate.request(d);
          if (!res.ok){ deny(res.why); if (!sgate.open && L.stand.pairing) endPairing(sgate.closedWhy); return; }
          // il codice del QR è giusto ma non basta: numero sul computer e sul telefono, poi «Conferma» dello staff
          clearTimeout(timer); stage = 'wait'; waiting = true;
          pairPending = { c, num: newPairNumber() };
          c.send({ t: 'wait', num: pairPending.num });
          setStand({ request: { num: pairPending.num } });
          return;
        }
        // indirizzo fisso: la chiave non viaggia, la si prova (il gioco per primo, sul numero del telefono)
        if (!sgate.paired || typeof d.n !== 'string' || !NONCE.test(d.n)) return deny('unpaired');
        if (!hasSubtle()) return deny('insecure');
        gameNonce = newStandNonce(); relink = d.rl === 1;
        const m = await sgate.prove('game', d.n);
        if (!m) return deny('unpaired');
        stage = 'proof';
        try { c.send({ t: 'proof', m, n: gameNonce }); } catch (e){}
        return;
      }
      if (stage === 'proof'){
        stage = 'done';
        const want = d.t === 'proof' && typeof d.m === 'string' ? await sgate.prove('phone', gameNonce) : null;
        if (!want || !same(d.m, want)) return deny('unpaired');
        if (!c.open) return;
        enter({ t: 'welcome', f: 1, st: 1, slot: sgate.slot }, { resumed: true, relinked: relink });
      }
    }
    c.on('data', d => {
      if (!d || typeof d !== 'object') return;
      if (c === conn) lastSeen = Date.now();
      if (!ok){
        if (sgate){ standAdmit(d).catch(() => deny('unpaired')); return; }
        if (d.t !== 'hello') return c.close();
        // il telecomando dello staff (B27, remote-link.js) non è mai una racchetta, nemmeno con il codice del QR giusto;
        // un telefono dello stand (B41) neanche: il suo posto ha un indirizzo suo
        if (d.role === 'remote' || d.role === 'stand'){ c.send({ t: 'deny', why: 'role' }); setTimeout(() => c.close(), 200); return; }
        // c'è già un telefono collegato: può entrare solo lo stesso telefono che si ricollega (chiave di ripresa)
        if (conn && conn.open && conn !== c && !d.r){ c.send({ t: 'deny', why: 'busy' }); setTimeout(() => c.close(), 200); return; }
        const res = gate.admit(c.peer, d.r ? { r: d.r } : d);
        if (!res.ok){ c.send({ t: 'deny', why: res.why }); setTimeout(() => c.close(), 200); return; }
        // (audit: telefono entrato con il QR → indirizzo e chiave di ripresa nella memoria della scheda, solo a casa)
        if (!d.r) memo?.save(session, res.resume);
        enter({ t: 'welcome', r: res.resume, f: 1 }, { pairs: d.r ? 0 : 1, resumed: !!d.r, relinked: d.rl === 1, fresh: !d.r, fu: casa && d.fu === 1 && !isPhoneLanMode() && !c.sendFast });
        return;
      }
      if (c !== conn) return;
      if (d.t === 'sw' || d.t === 'fo' || d.t === 'rs') return onTimely(d, 'reliable');
      if (typeof d.t === 'string') countMsg(d.t);
      switch (d.t){
        case 'ping': c.send({ t: 'pong', c: d.c }); break;
        case 'dq': if (typeof d.p === 'number'){ const now = performance.now(); clock.add(d.d, d.p, now); emit('clock', { d: d.d, p: d.p, r: now }); } break;
        // sa: ms dall'ultimo campione dei sensori sul telefono (telefoni dal 29/10), con l'istante di arrivo (beatAt): il
        // computer distingue i sensori fermi sul telefono dal flusso dei sensori che non arriva (canale veloce bloccato)
        // vis: pagina del telefono in primo piano; hiddenAt: da quando è nascosta (schermo spento, altra app), per dire da
        // quanto sul computer. tu: il telefono mostra il tutorial (B9; s resta quello dei sensori). bt, bc: batteria in % e in
        // carica (B27, per il telecomando dello staff; solo dove il browser del telefono la dà)
        case 'st': emit('state', d); if (d.s === 'ready' && d.b) racketMotion.setBias(d.b); if (d.s === 'ready' && L.phone !== 'ready') racketMotion.reset(); set({ phone: String(d.s || ''), rtt: clock.rtt != null ? Math.round(clock.rtt) : L.rtt, grip: d.gp === 'flat' || d.gp === 'upright' ? d.gp : L.grip, prep: d.pm === 1, hz: typeof d.hz === 'number' && isFinite(d.hz) ? Math.round(d.hz) : L.hz, ...(d.vis === 0 || d.vis === 1 ? { vis: d.vis === 1, hiddenAt: d.vis === 1 ? null : L.vis === false && L.hiddenAt != null ? L.hiddenAt : performance.now() } : {}), ...([-1, 0, 1].includes(d.wk) ? { wake: d.wk } : {}), touch: d.in === 't', tut: d.tu === 1, sensorAge: typeof d.sa === 'number' && isFinite(d.sa) ? Math.max(0, Math.round(d.sa)) : null, beatAt: performance.now(), ...(Number.isFinite(d.bt) ? { battery: Math.max(0, Math.min(100, Math.round(d.bt))), charging: d.bc === 1 } : {}) }); break;
        case 'cal': if (d.e?.kind === 'done') racketMotion.setBias(d.e.profile?.bias || [0,0,0]); emit('cal', d.e || {}); break;
        // facoltativi: preparazione del colpo (pr) e giroscopio in JSON quando non c'è il canale binario (sm)
        case 'pr': { const at = phoneInputTime({ peakMs: d.pk, nowMs: performance.now(), clock, latencyMs: d.lat }); if (at != null && (d.dir === 1 || d.dir === -1)) emit('prep', { dir: d.dir, peak: typeof d.v === 'number' ? d.v : null, angle: typeof d.a === 'number' ? d.a : null, at }); break; }
        case 'sm': if (Array.isArray(d.r) && d.r.length === 3 && Number.isInteger(d.q) && typeof d.k === 'number'){ racketMotion.push({ sequence: d.q, t: d.k, rot: d.r.map(Number), acc: null, accG: null }, performance.now()); if (moving(d.r)) L.movedAt = performance.now(); } break;
        case 'toss': { const at = phoneInputTime({ peakMs: d.pk, nowMs: performance.now(), clock, latencyMs: 0 }); if (at != null) emit('toss', { at }); break; }
        // mano cambiata sulla pagina del telefono (la decide il gioco: il computer la applica e la rimanda)
        case 'hand': if (d.h === 'left' || d.h === 'right') emit('hand', { hand: d.h }); break;
        // B72: lingua scelta sulla pagina del telefono (IT | EN, lingua.js): toccata (link false) o annunciata al collegamento
        // (k 1, link true: vale solo se il computer non conosce ancora la lingua di questo telefono). Le pagine di prima non
        // la mandano (vale IT); i computer di prima ignorano il messaggio
        case 'lang': if (d.l === 'it' || d.l === 'en') emit('lang', { lang: d.l, link: d.k === 1 }); break;
        // «Rivincita» toccata sul telefono a fine partita (stesso schermo, B20): decide il computer (natpf_split_ui)
        case 'rm': if (d.y === 1) emit('rematch', {}); break;
        // «Avanti ›» toccato sul telefono (B28): il computer aveva offerto di andare avanti senza fare il gesto. B41.3: con il
        // numero dell'offerta toccata (id, pagine dalla B41.3; null dalle pagine di prima): un tocco per un'offerta che non
        // c'è più non vale (NatpfPhoneRacket._onNext)
        case 'nx': if (d.y === 1) emit('next', { id: Number.isInteger(d.id) ? d.id : null }); break;
        // B98 TV.3: telecomando dei menu dalla pagina del telefono nell'app (frecce, OK, Indietro); lo usa il gioco solo
        // nell'app (NatpfPhoneRacket._onNav). Le pagine di prima non lo mandano
        case 'nav': if (['up', 'down', 'left', 'right', 'ok', 'back'].includes(d.c)) emit('nav', { c: d.c }); break;
        // B54: nome scritto sul telefono prima di «Sono pronto» (v), oppure «Salta» (skip 1), con il numero della richiesta
        // (id). Lo controlla e lo usa il computer (natpf_ready_go). Le pagine di prima non lo mandano
        case 'nm': if (d.y === 1) emit('name', { v: typeof d.v === 'string' ? d.v.slice(0, 40) : '', skip: d.skip === 1, id: Number.isInteger(d.id) ? d.id : null }); break;
        // tutorial prima della calibrazione: w = il telefono aspetta «Tutto chiaro, ho capito» (v 2: lo tiene spento finché
        // non si sono viste tutte le schede, con l'avanzamento «tp» del computer), ok = toccato, nav = frecce ‹ › del
        // telefono (-1 indietro, 1 avanti)
        case 'tut': emit('tut', { wait: !!d.w, ok: !!d.ok, v: d.v === 2 ? 2 : 1, nav: d.nav === 1 || d.nav === -1 ? d.nav : 0 }); break;
        // diagnostica: gesto scartato sul telefono, con il motivo (solo se la diagnostica lo chiede, al massimo pochi al
        // secondo); segno «qui è successo un problema» toccato sul telefono; telefono e browser (una volta per collegamento)
        case 'gx': { const at = phoneInputTime({ peakMs: d.pk, nowMs: performance.now(), clock, latencyMs: 0 }); emit('discard', { why: typeof d.r === 'string' ? d.r.slice(0, 40) : '?', peak: Number.isFinite(d.v) ? d.v : null, angle: Number.isFinite(d.a) ? d.a : null, dir: [-1, 0, 1].includes(d.d) ? d.d : null, at }); break; }
        case 'mk': emit('mark', { text: typeof d.x === 'string' ? d.x.slice(0, 80) : 'segno dal telefono' }); break;
        // (B74: axes = ordine degli assi del giroscopio che il telefono usa (dal B77 la pagina lo dice sempre):
        // 1 riordinati, 0 lasciati com'erano; senza, pagina del B74 con «Come oggi» o pagina di prima)
        case 'dev': emit('device', { ua: typeof d.ua === 'string' ? d.ua.slice(0, 200) : null, wakeLock: d.wl ?? null, motion: d.dm ?? null, orientation: typeof d.or === 'string' ? d.or.slice(0, 30) : null, screen: Array.isArray(d.sc) ? d.sc.slice(0, 3) : null, version: typeof d.vr === 'string' ? d.vr.slice(0, 40) : null, accSign: d.as === -1 ? -1 : d.as === 1 ? 1 : null, names: d.nm === 1, ...(typeof d.av === 'string' ? { app: d.av.slice(0, 16) } : {}), ...(readStory(d.cd) ? { story: readStory(d.cd) } : {}), ...(d.ax === 1 || d.ax === 0 ? { axes: d.ax } : {}), ...(d.axp === 1 ? { axesWait: true } : {}), ...(typeof d.id === 'string' && /^[0-9a-f]{16}$/.test(d.id) ? { id: d.id } : {}) }); break;
        // B46: il rilevatore del telefono ha girato il suo segno (swing-detect.js vote, profilo semplice): il computer lo
        // registra subito, senza aspettare il colpo dopo (che lo porta comunque, sg). Le pagine di prima non lo mandano
        case 'sgn': if (d.d === 1 || d.d === -1) emit('sign', { detector: d.d, ...(Array.isArray(d.v) && d.v.length === 2 && d.v.every(x => Number.isInteger(x) && x >= 0 && x < 1000) ? { votes: [d.v[0], d.v[1]] } : {}) }); break;
        // B45.1: il telefono sta per chiudere il canale e dice perché (silenzio, ricollega, pagina, scollega): il motivo della
        // caduta che si vede subito dopo. Le pagine di prima non lo mandano
        case 'cl': if (CLOSE_WORDS.includes(d.w)) clSaid = { w: d.w, at: Date.now() }; break;
      }
    });
    // (B45.1: anche i sensori valgono come segno di vita; il telefono che si muove lo dice al chiosco, L.movedAt)
    c.on('motion', buffer => { if (ok && c === conn){ lastSeen = Date.now(); countMsg('bin'); const sample = decodeSensor(buffer); if (sample){ racketMotion.push(sample, performance.now()); if (moving(sample.rot)) L.movedAt = performance.now(); } } });
    // LAN: percorso veloce sul canale dei sensori
    c.on('fast', d => { if (ok && c === conn && d && typeof d === 'object'){ lastSeen = Date.now(); onTimely(d, 'fast'); } });
    c.on('close', () => {
      clearTimeout(timer);
      // (stand: il telefono in attesa della conferma se n'è andato: si torna al QR, la finestra non si allunga)
      if (pairPending?.c === c){ pairPending = null; sgate.rejectPairing(); setStand({ request: null }); syncPairPeer(); }
      if (c === conn){
        conn = null; closeVeloce(); stopRoute(); gate.release();
        // B45.1: perché (link-life.closeMotivo): «Ricollega» chiesto da qui, la parola del telefono, pagina nascosta, strada persa
        const now = Date.now();
        dropped({ ...closeMotivo({ said: clSaid?.w, saidAgeMs: clSaid ? now - clSaid.at : Infinity, relinkAgeMs: now - relinkAt, hidden: L.vis === false, failed: !!c.failed, silentMs: now - lastSeen }), ms: Math.round(now - lastSeen) });
        clSaid = null;
        set({ state: peer && !peer.destroyed ? 'lost' : 'off', phone: null });
      }
    });
    c.on('error', () => {});
  }
  /* ---------- B41.1 · abbinamento del posto dello stand (solo con stand) ---------- */
  const setStand = patch => { if (!sgate) return; L.stand = { ...L.stand, ...patch, paired: sgate.paired }; emit('change', L); };
  // indirizzo dell'abbinamento in ascolto solo a foglio aperto (con un telefono in attesa resta quello da cui è arrivato)
  let pairSync = null;
  async function syncPairPeer(){
    if (!sgate || pairPending) return;
    const want = L.stand.pairing && sgate.open ? sgate.pairId : null;
    if (want === pairSync) return;
    pairSync = want;
    if (pairPeer){ const p = pairPeer; pairPeer = null; try { p.destroy(); } catch (e){} }
    if (!want) return;
    try {
      const p = await makePeer(want);
      if (pairSync !== want){ try { p.destroy(); } catch (e){} return; }
      pairPeer = p;
      p.on('connection', c => { if (pairPeer === p) accept(c, 'pair'); });
      p.on('error', () => {});
    } catch (e){}
  }
  function dropPending(why){
    const p = pairPending; pairPending = null;
    if (p){ try { p.c.send({ t: 'deny', why }); } catch (e){} setTimeout(() => { try { p.c.close(); } catch (e){} }, 200); }
    sgate?.rejectPairing();
  }
  function endPairing(why = null){
    if (!sgate) return;
    const waited = !!pairPending;
    dropPending(why === 'expired' ? 'expired' : 'closed');
    sgate.closePairing(why);
    setStand({ pairing: false, request: null, closedWhy: why });
    if (waited) setTimeout(syncPairPeer, 300); else syncPairPeer();
  }
  return {
    L,
    // (stand: l'indirizzo fisso del posto, che non va mai in un QR; null se non abbinato)
    get session(){ return sgate ? sgate.session : session; },
    on(k, f){ (handlers[k] ||= []).push(f); return this; },
    start,
    // QR del collegamento: niente per un posto dello stand (sul ledwall il pubblico non deve trovare un QR che valga)
    url(){ return sgate ? null : pairingUrl(new URL('racchetta.html', location.href).href, phoneTestSearch(), session, gate.token); },
    get token(){ return sgate ? null : gate.token; },
    // B41.1 · posto dello stand (null per la racchetta normale)
    get stand(){ return sgate ? { slot: sgate.slot, paired: sgate.paired, session: sgate.session } : null; },
    // abbinamento a foglio aperto (on) o chiuso; { pairId, token } da mettere nel QR (null a foglio chiuso o con un
    // telefono in attesa della conferma)
    standPairing(on){
      if (!sgate) return false;
      if (on){ dropPending('closed'); sgate.openPairing(); setStand({ pairing: true, request: null, closedWhy: null }); start(); syncPairPeer(); return true; }
      if (L.stand.pairing || pairPending) endPairing(null);
      return true;
    },
    standInfo(){ return sgate && L.stand.pairing && sgate.open && !pairPending ? { pairId: sgate.pairId, token: sgate.token } : null; },
    // «Conferma» (chi chiama controlla che sia un clic vero dello staff): il telefono che chiede diventa quello del
    // posto, con indirizzo fisso e chiave nuovi; il telefono di prima riceve «non sei più il Telefono N»
    standConfirm(){
      if (!sgate) return false;
      const p = pairPending; if (!p) return false;
      const fixed = sgate.confirmPairing();
      if (!fixed){ dropPending('closed'); setStand({ request: null }); return false; }
      pairPending = null;
      const old = conn; conn = null;
      if (old){ try { old.send({ t: 'bye', why: 'replaced' }); } catch (e){} setTimeout(() => { try { old.close(); } catch (e){} }, 150); stopRoute(); }
      try { p.c.send({ t: 'welcome', st: 1, s: fixed.session, key: fixed.key, slot: fixed.slot }); } catch (e){}
      setTimeout(() => { try { p.c.close(); } catch (e){} }, 600);
      setStand({ pairing: false, request: null, closedWhy: null });
      set({ state: 'starting', phone: null });
      // il telefono confermato si ricollega all'indirizzo nuovo con la prova della chiave
      setTimeout(() => { syncPairPeer(); start(); }, 400);
      return true;
    },
    // «Rifiuta»: quel telefono non entra, il foglio torna al QR (nuovo)
    standRefuse(){ if (!sgate || !pairPending) return false; dropPending('refused'); setStand({ request: null }); setTimeout(syncPairPeer, 300); return true; },
    motion(now = performance.now()){ const sample = racketMotion.sample(now); return sample ? { ...sample, rtt: clock.rtt ?? L.rtt, transport: isPhoneLanMode() ? 'lan-webrtc' : 'webrtc' } : null; },
    get transport(){ return isPhoneLanMode() ? 'lan-webrtc' : 'webrtc'; },
    // strada attuale del collegamento con il telefono (null se non collegato o non ancora letta)
    get route(){ return conn ? L.route || null : null; },
    // diagnostica: frequenza e età dell'ultimo arrivo per tipo di messaggio (fo, sw, bin, sm, rs…), orologio
    // swings: da quale percorso è arrivata la prima copia di ogni colpo e quante copie in più sono state scartate
    // gap: buco più lungo tra due arrivi nell'ultimo secondo intero (ms), contando anche il silenzio fino a ora; bunch:
    // arrivi a grappolo nello stesso secondo
    stats(now = performance.now()){ const out = {}; for (const [k, r] of Object.entries(rates)){ const age = r.last == null ? null : now - r.last; out[k] = { hz: r.hz, gap: r.gap == null && age == null ? null : Math.round(Math.max(r.gap || 0, age || 0)), bunch: r.bunch, ageMs: age == null ? null : Math.round(age), count: r.count }; } return { rates: out, rtt: clock.rtt ?? L.rtt, clockOk: clock.ok, clockSamples: clock.samples ?? null, swings: { ...copies }, route: conn ? L.route || null : null, silentMs: conn ? Date.now() - lastSeen : null, ...(veloce ? { veloce: veloce.stats } : {}), ...(clock.steps ? { clockSteps: clock.steps } : {}) }; },
    // orientamento del piatto (presa orizzontale), se arrivato negli ultimi 250 ms
    face(now = performance.now()){ return faceSample && now - faceSample.at < 250 ? { ...faceSample, age: now - faceSample.at } : null; },
    get clock(){ return clock.ok ? { off: clock.off, rtt: clock.rtt } : null; },
    get connected(){ return !!(conn && conn.open); },
    get ready(){ return this.connected && L.phone === 'ready'; },
    // latenza di un colpo: metà del viaggio più il tempo per riconoscerlo sul telefono (serve per l'attesa del colpo)
    get latency(){ return ((clock.rtt ?? 80)/2 + 40)/1000; },
    // (audit per il lancio, solo casa via internet: il verso atteso del colpo «ex» va anche sul canale veloce, con un
    // contatore. Con il canale ordinato fermo dietro un pacchetto perso arrivava quello della palla di prima; il telefono
    // tiene il più nuovo. Le pagine di prima ignorano il campo in più.)
    send(m){
      if (!conn || !conn.open) return;
      if (veloce?.ready && m && m.t === 'ex'){ m = { ...m, n: ++exN }; veloce.send(m); }
      try { conn.send(m); } catch (e){}
    },
    cmd(c){ this.send({ t: 'cmd', c }); },
    // «Ricollega»: il telefono rifà il collegamento (canali nuovi) con la sua chiave di ripresa, senza ricaricare la pagina
    relink(){ if (!this.connected) return false; relinkAt = Date.now(); this.cmd('relink'); return true; },
    // «Scollega»: il telefono perde la chiave di ripresa, per ricollegarsi serve un QR nuovo. Posto dello stand: indirizzo
    // e chiave buttati (il telefono dice «non sei più il Telefono N»), per riaverlo serve un abbinamento nuovo
    forget(){
      if (sgate){
        if (L.stand.pairing || pairPending) endPairing(null);
        this.send({ t: 'bye', why: 'unpaired' }); sgate.forget();
        const c = conn; conn = null; stopRoute(); if (c) setTimeout(() => { try { c.close(); } catch (e){} }, 150);
        ++startEpoch; clearTimeout(idRetry); if (peer){ const p = peer; peer = null; peerId = null; try { p.destroy(); } catch (e){} }
        setStand({}); set({ state: 'off', phone: null });
        return;
      }
      // B45.2 (revisione del B45.1, punto 1): «Scollega» dal computer non è una caduta. La chiusura è sincrona (PeerJS e
      // LanConnection emettono subito «close»): con conn ancora impostato passava dal gestore qui sopra, che contava una caduta
      // «chiuso» del telefono e passava da «lost». conn si toglie prima, come nel ramo dello stand e nel controllo di vita
      this.send({ t: 'bye' }); gate.forget(); memo?.clear(); closeVeloce(); { const c = conn; conn = null; stopRoute(); if (c) try { c.close(); } catch (e){} } set({ state: peer && !peer.destroyed ? 'waiting' : 'off', phone: null });
    },
    stop(){
      ++startEpoch; starting = null; clearInterval(tick); clearTimeout(idRetry); stopRoute();
      if (sgate){ if (pairPending) dropPending('closed'); sgate.closePairing(); L.stand = { ...L.stand, pairing: false, request: null }; pairSync = null; if (pairPeer){ const p = pairPeer; pairPeer = null; try { p.destroy(); } catch (e){} } }
      // (B45.2: anche qui conn si toglie prima di chiudere: fermare il collegamento, useStand, non è una caduta. peer resta
      // impostato finché destroy() non ha finito: PeerJS emette «disconnected» mentre chiude e il gestore lo legge)
      conn = null; closeVeloce(); if (peer) peer.destroy(); peer = null; peerId = null; set({ state: 'off', phone: null });
    },
  };
}
