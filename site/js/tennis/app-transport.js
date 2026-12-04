// B98 TV.1 · gioco e pagina del telefono nella stessa app (Super Shot per Android, docs/b98/tv.md §6): il gioco sta sulla
// TV (secondo schermo), la pagina della racchetta sul telefono, tutte e due in WebView della stessa app. Niente rete: i
// messaggi passano dal ponte dell'app. Stessa forma di LanPeer (lan-transport.js) e di PeerJS per chi li usa
// (link.js, racchetta.js): Peer con open/connection/error/disconnected, connessione con open/data/close e, come in LAN,
// i due percorsi in più del canale dei sensori: sendFast (JSON che vale solo se arriva subito) e sendMotion (pacchetti
// binari dei sensori). Il ponte non perde e non riordina: i messaggi arrivano tutti e in ordine.
//
// Contratto con l'app (natpf-android, Super Shot): window.SuperShotApp.invia(testo) consegna il testo all'altra pagina,
// che lo riceve con window.__superShotApp(testo). Il gioco chiede di aprire la pagina del telefono con
// SuperShotApp.abbina(indirizzo) (natpf_phone_racket.js). Si accende solo con «app=1» nell'indirizzo E il ponte presente:
// la stessa pagina in un browser resta quella di sempre.
export const ponteApp = (win = globalThis) => {
  const b = win?.SuperShotApp;
  return b && typeof b.invia === 'function' ? b : null;
};
export const isAppMode = (search = globalThis.location?.search || '', win = globalThis) =>
  new URLSearchParams(search).get('app') === '1' && !!ponteApp(win);

class Events {
  constructor(){ this.events = {}; }
  on(name, fn){ (this.events[name] ||= []).push(fn); return this; }
  off(name, fn){ const l = this.events[name]; if (l) this.events[name] = l.filter(f => f !== fn); return this; }
  emit(name, value){ for (const fn of this.events[name] || []) try { fn(value); } catch (e){ console.error(e); } }
}

// pacchetti binari dei sensori nel ponte (solo testo): base64
export function aBase64(buf){
  const u = new Uint8Array(buf); let s = '';
  for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
  return btoa(s);
}
export function daBase64(b64){
  const s = atob(String(b64 || '')), u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u.buffer;
}

// Un solo ricevitore per pagina (window.__superShotApp), più Peer nella stessa pagina (il gioco ne ha uno per il
// telefono): ogni messaggio porta l'indirizzo «a» e va al Peer con quell'id.
const MAX_TESTO = 65536;
function bus(win){
  if (win.__superShotBus) return win.__superShotBus;
  const peers = new Map();
  const B = win.__superShotBus = {
    peers,
    invia(m){ const b = ponteApp(win); if (!b) return false; try { b.invia(JSON.stringify(m)); return true; } catch { return false; } },
  };
  win.__superShotApp = testo => {
    if (typeof testo !== 'string' || testo.length > MAX_TESTO) return;
    let m; try { m = JSON.parse(testo); } catch { return; }
    if (!m || typeof m.a !== 'string') return;
    peers.get(m.a)?._ricevi(m);
  };
  return B;
}

export class AppConnection extends Events {
  constructor(owner, remote, id){
    super();
    this.owner = owner; this.peer = remote; this.id = id || `c-${Math.random().toString(36).slice(2, 12)}`;
    this.open = false; this.closed = false;
    this.reliable = true; this.metadata = null;
  }
  _manda(m){ return this.owner._bus.invia({ ...m, a: this.peer, da: this.owner.id, c: this.id }); }
  send(data){ if (this.open) this._manda({ k: 'd', d: data }); }
  sendFast(data){ return this.open ? this._manda({ k: 'f', d: data }) : false; }
  sendMotion(buffer){ if (!this.open || !(buffer instanceof ArrayBuffer)) return false; return this._manda({ k: 'm', b: aBase64(buffer) }); }
  _apri(){ if (this.open || this.closed) return; this.open = true; this.emit('iceStateChanged', 'connected'); this.emit('open'); }
  _ricevi(m){
    if (this.closed) return;
    if (m.k === 'ok') this._apri();
    else if (m.k === 'd') this.emit('data', m.d);
    else if (m.k === 'f') this.emit('fast', m.d);
    else if (m.k === 'm'){ try { this.emit('motion', daBase64(m.b)); } catch {} }
    else if (m.k === 'chiudi') this.close(false);
  }
  close(avvisa = true){
    if (this.closed) return;
    if (avvisa) this._manda({ k: 'chiudi' });
    this.closed = true; this.open = false;
    if (this.owner.connections.get(this.id) === this) this.owner.connections.delete(this.id);
    this.emit('close');
  }
}

export class AppPeer extends Events {
  constructor(id, _config, win = globalThis){
    super();
    this.id = typeof id === 'string' && id ? id : `phone-${Math.random().toString(36).slice(2, 14)}`;
    this.destroyed = false; this.disconnected = false; this.connections = new Map();
    this._win = win; this._bus = bus(win);
    if (this._bus.peers.has(this.id)) queueMicrotask(() => this.emit('error', { type: 'unavailable-id' }));
    else { this._bus.peers.set(this.id, this); queueMicrotask(() => { if (!this.destroyed) this.emit('open', this.id); }); }
  }
  // l'altra pagina apre (k «apri»): connessione nuova, risposta «ok», poi aperta da tutte e due le parti
  _ricevi(m){
    if (this.destroyed || typeof m.c !== 'string' || m.c.length > 64) return;
    let c = this.connections.get(m.c);
    if (m.k === 'apri'){
      if (c) return;
      if (typeof m.da !== 'string') return;
      c = new AppConnection(this, m.da, m.c); this.connections.set(c.id, c);
      this.emit('connection', c);
      c._manda({ k: 'ok' });
      queueMicrotask(() => c._apri());
      return;
    }
    c?._ricevi(m);
  }
  connect(remote){
    const c = new AppConnection(this, String(remote)); this.connections.set(c.id, c);
    if (!c._manda({ k: 'apri' })) queueMicrotask(() => { c.emit('error', { type: 'app-bridge' }); c.close(false); });
    return c;
  }
  reconnect(){ this.disconnected = false; }
  destroy(){
    if (this.destroyed) return;
    this.destroyed = true;
    for (const c of [...this.connections.values()]) c.close();
    if (this._bus.peers.get(this.id) === this) this._bus.peers.delete(this.id);
    this.emit('close');
  }
}

// Testi della pagina del telefono nell'app: il gioco è sulla TV, non sul computer («Collegato al computer» → «Collegato
// alla TV», «Guarda il computer» → «Guarda la TV»; anche in inglese). Solo nell'app (racchetta.js, LS).
const SULLA_TV = Object.freeze([
  [/\bal computer\b/g, 'alla TV'], [/\bsul computer\b/g, 'sulla TV'], [/\bdel computer\b/g, 'della TV'],
  [/\bdal computer\b/g, 'dalla TV'], [/\bil computer\b/g, 'la TV'], [/\bIl computer\b/g, 'La TV'],
  [/\bthe computer\b/g, 'the TV'], [/\bThe computer\b/g, 'The TV'], [/\bcomputer\b/g, 'TV'],
]);
export const perLaTv = s => typeof s === 'string' ? SULLA_TV.reduce((t, [r, v]) => t.replace(r, v), s) : s;
