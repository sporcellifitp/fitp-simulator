// Piattaforma multisport · stato della sessione del controller (docs/multisport/MULTISPORT_ARCHITECTURE.md §4).
// Nel tennis lo stato è distribuito in sei posti (link.L.state, L.phone, fase ph, createPhoneWatch, schede «pronto»,
// stato del telefono: docs/multisport/audit/A3_trasporto_sessione.md §5.1). Qui è UNA macchina a stati esplicita, pura, con il tempo iniettato (nessun timer):
// chi la usa chiama observe() con i segnali (collegamento, sensori, pagina visibile) e send() con gli eventi del flusso.
// Proposta per i nuovi sport; il tennis NON la usa ancora.
//
// Valori di base presi dal tennis, dove sono stati misurati e corretti in fiera:
//   lostAfterMs 10000 (B45.1, site/js/tennis/link-life.js: ogni messaggio vale come segno di vita);
//   graceMs 300, steadyMs 700, countdownMs 2400 (natpf-tennis/src/natpf/natpf_phone_watch.js).
// Contro i cicli «pronto ↔ connessione persa» (docs/multisport/audit/A3_trasporto_sessione.md §6): la caduta si dichiara solo dopo lostAfterMs di silenzio vero,
// la ripresa solo dopo steadyMs di salute continua, e ogni transizione resta nella storia con il motivo.

export const SESSION_STATES = Object.freeze(['unpaired', 'pairing', 'connected', 'calibrating', 'ready', 'active', 'paused', 'resuming', 'lost', 'closed']);
export const SESSION_DEFAULTS = Object.freeze({ lostAfterMs: 10000, graceMs: 300, steadyMs: 700, countdownMs: 2400, historyMax: 200 });

// tabella delle transizioni: evento → { da: a }
const T = Object.freeze({
  pair:                 { unpaired: 'pairing' },
  paired:               { pairing: 'connected' },
  'pair-failed':        { pairing: 'unpaired' },
  calibrate:            { connected: 'calibrating', ready: 'calibrating' },
  calibrated:           { calibrating: 'ready' },
  'calibration-failed': { calibrating: 'connected' },
  // collegato con un profilo ancora valido (stessa persona, stessa sessione): niente calibrazione rifatta
  'profile-kept':       { connected: 'ready' },
  start:                { ready: 'active' },
  pause:                { active: 'paused', resuming: 'paused' },
  resume:               { paused: 'resuming' },
  'countdown-done':     { resuming: 'active' },
  end:                  { active: 'ready', paused: 'ready', resuming: 'ready' },
  'link-lost':          { connected: 'lost', calibrating: 'lost', ready: 'lost', active: 'lost', paused: 'lost', resuming: 'lost' },
  'link-restored':      { lost: 'connected' },
  unpair:               { pairing: 'unpaired', connected: 'unpaired', calibrating: 'unpaired', ready: 'unpaired', active: 'unpaired', paused: 'unpaired', resuming: 'unpaired', lost: 'unpaired' },
  close:                Object.fromEntries(SESSION_STATES.filter(s => s !== 'closed').map(s => [s, 'closed'])),
});
export const SESSION_EVENTS = Object.freeze(Object.keys(T));
const PLAYING = new Set(['active', 'resuming']);

export function createControllerSession(opts = {}){
  const C = { ...SESSION_DEFAULTS, ...opts };
  let state = 'unpaired', since = 0, okSince = null, badSince = null, silentSince = null, interrupted = null, profileKept = false;
  const history = [], listeners = [];
  const log = e => { history.push(e); if (history.length > C.historyMax) history.shift(); for (const f of listeners) f(e); };
  function send(event, { t = since, reason = '' } = {}){
    const to = T[event]?.[state];
    if (!to){ log({ t, event, from: state, to: state, ok: false, reason: reason || 'non ammesso' }); return false; }
    // la ripresa vuole salute continua da almeno steadyMs (niente ripresa su un segnale che va e viene)
    if (event === 'resume' && !(okSince != null && t - okSince >= C.steadyMs)){ log({ t, event, from: state, to: state, ok: false, reason: 'salute non stabile' }); return false; }
    const from = state;
    if (PLAYING.has(from) || from === 'paused'){ if (event === 'link-lost') interrupted = { from, t }; }
    if (event === 'end' || event === 'unpair' || event === 'close') interrupted = null;
    state = to; since = t;
    log({ t, event, from, to, ok: true, reason, ...(event === 'link-lost' && interrupted ? { interrupted: { ...interrupted } } : {}) });
    return true;
  }
  // segnali osservati (a ogni fotogramma o a ogni messaggio): linkUp = un messaggio qualunque arrivato di recente;
  // healthy = sensori vivi E pagina del telefono visibile; visible = pagina visibile (se false la pausa è immediata).
  function observe({ t, linkUp = true, healthy = true, visible = true } = {}){
    if (!Number.isFinite(t) || state === 'closed') return state;
    // collegamento: caduta solo dopo lostAfterMs di silenzio vero
    if (linkUp){ silentSince = null; if (state === 'lost') send('link-restored', { t, reason: 'collegamento tornato' }); }
    else { if (silentSince == null) silentSince = t; if (t - silentSince >= C.lostAfterMs && T['link-lost'][state]) send('link-lost', { t, reason: `silenzio ${Math.round(t - silentSince)} ms` }); }
    // salute: finestra di grazia (0 se la pagina è nascosta) prima della pausa; stabilità prima della ripresa
    const ok = linkUp && healthy && visible;
    if (ok){ badSince = null; if (okSince == null) okSince = t; }
    else { okSince = null; if (badSince == null) badSince = t; }
    if (!ok && PLAYING.has(state) && (!visible || t - badSince >= C.graceMs)) send('pause', { t, reason: !visible ? 'pagina nascosta' : !healthy ? 'sensori fermi' : 'collegamento debole' });
    if (state === 'resuming' && t - since >= C.countdownMs) send('countdown-done', { t, reason: 'conto finito' });
    return state;
  }
  return {
    get state(){ return state; }, get since(){ return since; },
    get history(){ return history.map(e => ({ ...e })); },
    // azione interrotta da una caduta durante il gioco: lo sport decide (punto rigiocato, swing annullato, tiro ripetuto)
    get interrupted(){ return interrupted && { ...interrupted }; },
    consumeInterrupted(){ const i = interrupted; interrupted = null; return i; },
    get profileKept(){ return profileKept; }, set profileKept(v){ profileKept = !!v; },
    send, observe, on(f){ listeners.push(f); return () => listeners.splice(listeners.indexOf(f), 1); },
    can: event => !!T[event]?.[state],
  };
}
