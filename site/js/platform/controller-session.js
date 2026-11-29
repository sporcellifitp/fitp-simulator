// Piattaforma multisport · stato della sessione del controller (docs/multisport/MULTISPORT_ARCHITECTURE.md §4).
// Nel tennis lo stato è distribuito in sei posti (link.L.state, L.phone, fase ph, createPhoneWatch, schede «pronto»,
// stato del telefono: docs/multisport/audit/A3_trasporto_sessione.md §5.1). Qui è UNA macchina a stati esplicita, pura,
// con il tempo iniettato (nessun timer): chi la usa chiama observe() con i segnali (collegamento, sensori, pagina
// visibile) e send() con gli eventi del flusso. Proposta per i nuovi sport; il tennis NON la usa ancora.
//
// Valori di base presi dal tennis, dove sono stati misurati e corretti in fiera:
//   lostAfterMs 10000 (B45.1, site/js/tennis/link-life.js: ogni messaggio vale come segno di vita);
//   graceMs 300, steadyMs 700, countdownMs 2400 (natpf-tennis/src/natpf/natpf_phone_watch.js).
// Contro i cicli «pronto ↔ connessione persa» (docs/multisport/audit/A3_trasporto_sessione.md §6): la caduta si dichiara
// solo dopo lostAfterMs di silenzio vero contato da quando il telefono è collegato, la ripresa solo dopo steadyMs di
// salute continua, e ogni transizione resta nella storia con il motivo.
// Revisione del 29/11: azione interrotta registrata all'uscita dal gioco (non sulla caduta successiva) e azzerata a ogni
// nuovo inizio; «profile-kept» solo con un profilo davvero tenuto; silenzio contato solo da collegati; t obbligatorio.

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
const LINKED = new Set(['connected', 'calibrating', 'ready', 'active', 'paused', 'resuming']);

export function createControllerSession(opts = {}){
  const C = { ...SESSION_DEFAULTS, ...opts };
  let state = 'unpaired', since = 0, okSince = null, badSince = null, silentSince = null, interrupted = null, profileKept = false;
  const history = [];
  let listeners = [];
  const log = e => { history.push(e); if (history.length > C.historyMax) history.shift(); for (const f of [...listeners]) f(e); };
  function send(event, { t, reason = '' } = {}){
    if (!Number.isFinite(t)) throw new TypeError(`send('${event}'): t (ms) obbligatorio`);
    const to = T[event]?.[state];
    if (!to){ log({ t, event, from: state, to: state, ok: false, reason: reason || 'non ammesso' }); return false; }
    // la ripresa vuole salute continua da almeno steadyMs (niente ripresa su un segnale che va e viene)
    if (event === 'resume' && !(okSince != null && t - okSince >= C.steadyMs)){ log({ t, event, from: state, to: state, ok: false, reason: 'salute non stabile' }); return false; }
    // un profilo «tenuto» deve esistere davvero (calibrato in questa sessione o ripristinato da chi usa la macchina)
    if (event === 'profile-kept' && !profileKept){ log({ t, event, from: state, to: state, ok: false, reason: 'nessun profilo' }); return false; }
    const from = state;
    // azione interrotta: si registra quando si ESCE dal gioco (pausa o caduta), con il motivo; una caduta che arriva
    // durante una pausa non la sovrascrive; ogni nuovo inizio la azzera
    if (PLAYING.has(from) && (to === 'paused' || to === 'lost')) interrupted = { from, t, event, reason };
    if (event === 'start' || event === 'end' || event === 'unpair' || event === 'close') interrupted = null;
    if (event === 'calibrated') profileKept = true;
    if (event === 'unpair' || event === 'close') profileKept = false;
    if (to === 'connected'){ silentSince = null; badSince = null; okSince = null; }
    state = to; since = t;
    log({ t, event, from, to, ok: true, reason });
    return true;
  }
  // segnali osservati (a ogni fotogramma o a ogni messaggio): linkUp = un messaggio qualunque arrivato di recente;
  // healthy = sensori vivi; visible = pagina del telefono visibile (se false la pausa è immediata).
  function observe({ t, linkUp = true, healthy = true, visible = true } = {}){
    if (!Number.isFinite(t)) throw new TypeError('observe: t (ms) obbligatorio');
    if (state === 'closed') return state;
    // collegamento: il silenzio conta solo da collegati; caduta dopo lostAfterMs di silenzio vero
    if (linkUp){ silentSince = null; if (state === 'lost') send('link-restored', { t, reason: 'collegamento tornato' }); }
    else if (LINKED.has(state)){ if (silentSince == null) silentSince = t; if (t - silentSince >= C.lostAfterMs) send('link-lost', { t, reason: `silenzio ${Math.round(t - silentSince)} ms` }); }
    else silentSince = null;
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
    // azione interrotta: lo sport decide (punto rigiocato, swing annullato, tiro ripetuto)
    get interrupted(){ return interrupted && { ...interrupted }; },
    consumeInterrupted(){ const i = interrupted; interrupted = null; return i; },
    get profileKept(){ return profileKept; }, set profileKept(v){ profileKept = !!v; },
    send, observe,
    on(f){ listeners = [...listeners, f]; let on = true; return () => { if (on){ on = false; listeners = listeners.filter(g => g !== f); } }; },
    can: event => !!T[event]?.[state],
  };
}
