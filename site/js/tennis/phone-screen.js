// Pagina del telefono (racchetta.js): UNA schermata alla volta, ricavata da poche variabili con funzioni pure (B9, richiesta
// del 05/11; docs/b9/analisi-telefono.md §a.4). Prima ogni elemento della pagina aveva la sua condizione e le condizioni si
// sovrapponevano: con il telefono già calibrato «Tutto chiaro, ho capito» compariva sopra «Pronto» con Ricalibra,
// Ricollega e Scollega (difetto riprodotto in Allenamento e nello stesso schermo, a ogni ricollegamento).
//
// Variabili:
//   linkState  off | connecting | on | lost | denied
//   sensor     off | denied | nomotion | insecure | idle | cal | ready
//              (idle: sensori attivi, calibrazione non ancora partita perché il computer mostra il tutorial)
//   gate       null (nessun tutorial) | { v, i, n, s, m, all, name }: il computer mostra il tutorial e aspetta «Tutto
//              chiaro, ho capito». v 2: il computer manda l'avanzamento («tp»: scheda i di n, s viste, m maschera delle
//              viste, all tutte viste); il pulsante è acceso da subito (B28; prima con v 2 restava spento finché all era falso)
//   inputMode  motion | touch
//
// Schermate (la prima condizione vera vince):
//   link      collegamento non attivo        enable    «Attiva i sensori»        error     sensori non disponibili
//   tutorial  il computer mostra il tutorial cal       calibrazione              ready     «Pronto» con Ricalibra,
//                                                                                          Ricollega, Scollega
import { validNickname, NAME_MAX } from './player-name.js';

export const PHONE_SCREENS = Object.freeze(['link', 'error', 'enable', 'tutorial', 'cal', 'ready']);
const ERRORS = new Set(['denied', 'nomotion', 'insecure']);
const int = (v, d = 0) => (Number.isFinite(+v) ? Math.trunc(+v) : d);
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';

export function screenOf({ linkState = 'off', sensor = 'off', gate = null } = {}){
  if (linkState !== 'on') return 'link';
  if (ERRORS.has(sensor)) return 'error';
  if (sensor === 'off') return 'enable';
  if (gate) return 'tutorial';
  if (sensor === 'ready') return 'ready';
  return 'cal';
}
// «Tutto chiaro, ho capito» toccabile: dal B28 (12/11, richiesta dell'utente allo stand) sempre, da qualunque scheda. Prima,
// con un computer che manda l'avanzamento (v 2), solo dopo tutte le schede viste
export const tutConfirmable = gate => !!gate;

// cosa mostra la pagina: { screen, show: { selettore: visibile }, tutOk: { on, lit } } (lit: appena acceso)
// phase, rematch (B20): a fine partita nello stesso schermo il computer offre la rivincita (rematchOn) e sotto «Pronto»
// compare il pulsante «Rivincita»
// stand, staff (B41.3): telefono dello stand; Ricalibra, Ricollega e Scollega solo dopo la pressione lunga dello staff
// (un visitatore non li tocca per sbaglio). «Riprova» resta: il telefono dello stand riprova comunque da solo
// name (B54): il computer chiede il nome (nameOnMsg) sulla pagina «Pronto per la partita»: al posto di «Sono pronto», che
// arriva dopo la risposta
export function phoneView({ linkState = 'off', sensor = 'off', gate = null, inputMode = 'motion', calStep = null, hasPair = false, diag = false, intentGate = false, phase = null, rematch = null, next = null, stand = false, staff = false, name = null } = {}){
  const screen = screenOf({ linkState, sensor, gate });
  const S = s => screen === s, touch = inputMode === 'touch';
  const naming = S('ready') && phase === 'menu' && !!name;
  const show = {
    '#retry': S('link') && (linkState === 'lost' || linkState === 'denied') && hasPair,
    '#enable': S('enable') || (S('error') && sensor !== 'insecure'),
    // «Gioca con i tocchi»: prima di attivare i sensori e durante la calibrazione (via d'uscita se i sensori non vanno,
    // come prima di B9); non nel tutorial né in «Pronto»
    '#enableTouch': (S('enable') || S('error') || S('cal')) && !touch,
    // mano e movimento: prima di attivare i sensori e alla verifica della calibrazione (non nel tutorial né in «Pronto»)
    '#profileOptions': S('enable') || S('error') || (S('cal') && calStep === 'review'),
    // «Opzioni» (movimento, «solo mentre tengo premuto»): chiuse sotto «Attiva i sensori», quando c'è la riga della mano
    '#moreOpts': S('enable') || S('error') || (S('cal') && calStep === 'review'),
    '#shotPanel': (S('ready') && !naming) || (S('cal') && calStep === 'free'),
    '#manualAim': touch,
    '#touchHit': touch || !!intentGate,
    '#shotChoices': touch,
    // Ricalibra, Ricollega, Scollega: solo sotto «Pronto» (scelta del 05/11: nella calibrazione bloccata decide il computer)
    // (B54: con il nome chiesto niente Ricalibra/Ricollega/Scollega sotto il campo; quelli dello staff sì, dopo la pressione
    // lunga sul telefono dello stand: il telefono resta sulla richiesta del nome tra un visitatore e l'altro)
    '#tools': S('ready') && (stand ? !!staff : !naming),
    '#rematch': S('ready') && phase === 'over' && !!rematch,
    // B28, niente blocchi: «Avanti ›» offerto dal computer dove chiede un gesto (esercizi, scambi di prova) e «Salta la
    // calibrazione» durante la calibrazione con i gesti (profilo semplice: si gioca subito)
    '#next': S('ready') && !naming && !!next && phase !== 'over' && !(next.ready && phase !== 'menu'),
    // B54: «Come ti chiami?» con il campo del nome, «Conferma» e «Salta» in alto a destra
    '#nameBox': naming,
    // B41.3: numero grande del posto dello stand, sempre in vista (anche mentre si ricollega)
    '#standTag': !!stand,
    '#calSkip': S('cal') && !touch && ['still', 'grip', 'swings', 'shots', 'review'].includes(calStep),
    '#tutOk': S('tutorial'),
    '#tutBox': S('tutorial'),
    '#mark': linkState === 'on' && !!diag,
  };
  return { screen, show, tutOk: { on: S('tutorial') && tutConfirmable(gate) } };
}

/* ---------- tutorial: il cancello del computer ---------- */
// cfg dal computer: tut 1 apre (tv 2: manderà l'avanzamento), senza tut chiude. Un cfg ripetuto (ricollegamento, cambio
// di mano) non azzera l'avanzamento
export function gateOnCfg(gate, cfg = {}){
  if (!cfg.tut) return null;
  const v = cfg.tv >= 2 ? 2 : 1;
  return gate ? { ...gate, v } : { v, i: 0, n: 0, s: 0, m: 0, all: false, name: '' };
}
// avanzamento dal computer (tp): il computer è la fonte di verità; «all» non torna falso nella stessa apertura
export function gateOnProgress(gate, tp = {}){
  if (!gate) return gate;
  const n = Math.max(0, Math.min(32, int(tp.n))), i = n ? Math.max(0, Math.min(n - 1, int(tp.i))) : 0, s = Math.max(0, Math.min(n, int(tp.s)));
  return { ...gate, v: 2, i, n, s, m: int(tp.m) >>> 0, all: !!gate.all || tp.all === 1 || tp.all === true || (n > 0 && s >= n), name: typeof tp.nm === 'string' ? tp.nm.slice(0, 40) : gate.name || '' };
}
// gate salvato nella scheda (pagina ricaricata): solo se ha la forma giusta
export function gateRestore(saved){
  if (!saved || typeof saved !== 'object' || !(saved.v === 1 || saved.v === 2)) return null;
  const base = { v: saved.v, i: 0, n: 0, s: 0, m: 0, all: !!saved.all, name: '' };
  return saved.n ? { ...gateOnProgress(base, { i: saved.i, n: saved.n, s: saved.s, m: saved.m, nm: saved.name }), v: saved.v } : base;
}
// frecce ‹ › del telefono: si possono usare (computer v2), e quali sono spente agli estremi
export function gateNav(gate){
  if (!gate || gate.v < 2) return { show: false, prev: false, next: false };
  return { show: true, prev: gate.i > 0, next: gate.n > 0 && gate.i < gate.n - 1 };
}

/* ---------- sensori e tutorial ---------- */
// il tutorial si apre: una calibrazione in corso si ferma (ripartirà da capo dopo), un telefono pronto resta pronto
export const sensorOnGateOpen = sensor => (sensor === 'cal' ? 'idle' : sensor);
// il tutorial si chiude («ho capito» o il computer che lo chiude): chi aspettava calibra, gli altri restano dove sono
export const sensorOnGateClose = sensor => (sensor === 'idle' ? 'cal' : sensor);
// il telefono chiede (o deve rifare) la calibrazione: con il tutorial aperto aspetta la sua fine
export const sensorForCal = gate => (gate ? 'idle' : 'cal');
// stato dei sensori per il computer (st.s): «sensors» spenti, «tut» in attesa del tutorial senza calibrazione, gli altri
// come sono (un telefono pronto resta «ready» anche durante il tutorial: niente pausa del computer sopra la modale)
export const reportedSensor = sensor => (sensor === 'off' ? 'sensors' : sensor === 'idle' ? 'tut' : sensor);

/* ---------- stesso schermo: rivincita dai telefoni e pausa per il telefono dell'altro (B20) ---------- */
// Rivincita (messaggio del computer { t:'rm', on, me, ot, nm }, natpf_split_ui._tickRematch): on 1 = partita finita nello
// stesso schermo, si può chiedere la rivincita; me = questo telefono l'ha già chiesta; ot = l'ha chiesta l'altro; nm = il
// nome dell'altro. La rivincita parte quando l'hanno chiesta tutti e due (o dal computer). on 0 (o un computer di prima,
// che non manda niente) = nessun pulsante
export function rematchOnMsg(d = {}){
  if (!d || !d.on) return null;
  // (B98.4: so 1 = partita contro il computer in Super Shot: «Gioca ancora», basta il tocco di questo telefono)
  return { me: d.me === 1 || d.me === true, other: d.ot === 1 || d.ot === true, name: typeof d.nm === 'string' ? d.nm.slice(0, 24) : '', ...(d.so === 1 || d.so === true ? { solo: true } : {}) };
}
// cosa dice il telefono a fine partita: pulsante (testo, spento dopo il tocco) e le due righe sotto l'anello
export function rematchView(r){
  if (!r) return null;
  if (r.solo) return r.me ? { label: 'Si riparte…', disabled: true, big: 'Si riparte', sub: 'Guarda lo schermo.' } : { label: 'Gioca ancora', disabled: false, big: 'Partita finita', sub: 'Tocca «Gioca ancora» per rigiocare.' };
  const who = r.name || 'l’altro giocatore';
  if (r.me) return { label: 'Rivincita chiesta ✓', disabled: true, big: 'Rivincita chiesta', sub: r.other ? 'Si riparte…' : `Aspetto ${who}: deve toccare «Rivincita» sul suo telefono.` };
  return { label: 'Rivincita', disabled: false, big: 'Partita finita', sub: r.other ? `${cap(who)} vuole la rivincita: tocca «Rivincita».` : 'Tocca «Rivincita» per rigiocare: si riparte quando la chiedete tutti e due.' };
}
// pausa con il motivo (messaggio { t:'ph', ph:'pause', txt }): la partita è ferma per il telefono dell'altro giocatore.
// Senza testo (computer di prima, o pausa del proprio telefono) resta la frase di sempre
export const pauseNote = d => (d && d.ph === 'pause' && typeof d.txt === 'string' ? d.txt.slice(0, 160) : '');

/* ---------- niente blocchi: «Avanti ›» dal telefono (B28, 12/11) ---------- */
// Il computer offre di andare avanti senza fare il gesto chiesto (messaggio { t:'nx', on:1, lb }, NatpfPhoneRacket.offerNext:
// esercizi dell'Allenamento e del riscaldamento, scambi di prova); on 0 lo toglie. Il tocco manda { t:'nx', y:1 }. Un
// computer di prima non manda niente: nessun pulsante
export function nextOnMsg(d = {}){
  if (!d || !d.on) return null;
  const label = typeof d.lb === 'string' && d.lb.trim() ? d.lb.slice(0, 24) : 'Avanti ›';
  // B41.3: numero dell'offerta (computer dalla B41.3), da rimandare con il tocco (nextTap); i computer di prima non lo mandano
  const id = Number.isInteger(d.id) ? { id: d.id } : {};
  // B41.6: «Sono pronto» sulla pagina «Pronto per la partita» (rd 1): grande, al posto di «Pronto»; me 1 = già toccato
  // (pulsante spento con la spunta), tx = riga sotto («Aspetto Player 2», «Si parte tra poco…»)
  if (d.rd === 1) return { label, ready: true, me: d.me === 1, note: typeof d.tx === 'string' ? d.tx.slice(0, 80) : '', ...id };
  return { label, ...id };
}
// B41.3 (revisione della B41 seconda parte): tocco sul pulsante (funzione pura). Il pulsante è uno solo e passa da
// un'offerta all'altra («Sono pronto» → «Salta ›» degli scambi di prova): un doppio tocco arrivava alla seconda. Il tocco
// vale una volta per offerta: → { msg, offer } con il messaggio per il computer (con il numero dell'offerta, se c'è) e
// l'offerta segnata come toccata (sent: pulsante spento finché non arriva un'offerta nuova), oppure null (niente offerta,
// già toccata, «Pronto ✓»)
export function nextTap(offer){
  if (!offer || offer.me || offer.sent) return null;
  return { msg: { t: 'nx', y: 1, ...(Number.isInteger(offer.id) ? { id: offer.id } : {}) }, offer: { ...offer, sent: true } };
}
// pulsante spento dopo il tocco: se dal computer non arriva niente (un computer di prima, che non rinnova l'offerta dopo
// il tocco, o un messaggio perso) si riaccende da solo dopo così tanto (ms)
export const NEXT_REARM_MS = 2500;
// Cosa dice il telefono con «Sono pronto» offerto (B41.6, funzione pura): scritte dell'anello e del pulsante
export function readyView(next){
  if (!next?.ready) return null;
  if (next.me) return { ring: 'ready', big: 'Pronto ✓', sub: next.note || 'Si parte tra poco…', label: 'Pronto ✓', disabled: true };
  // (B41.3: appena toccato, spento finché il computer non risponde)
  return { ring: '', big: 'Partita', sub: 'Quando sei pronto tocca «Sono pronto»: la partita parte da sola.', label: next.label || 'Sono pronto', disabled: !!next.sent };
}

/* ---------- nome del giocatore (B54, 16/11/2026) ---------- */
// Richiesta del computer (messaggio nm: on, v = nome da proporre, er = perché quello mandato non va, id), null se tolta
export function nameOnMsg(d = {}){
  if (!d || !d.on) return null;
  return { v: typeof d.v === 'string' ? d.v.slice(0, 24) : '', er: typeof d.er === 'string' ? d.er.slice(0, 80) : '', ...(Number.isInteger(d.id) ? { id: d.id } : {}) };
}
// «Conferma» o «Salta» (funzione pura): → { msg, offer } con il messaggio per il computer e la richiesta segnata come
// mandata (pulsanti spenti finché il computer non risponde), { why } se il nome scritto non va (si dice subito, senza
// aspettare il computer, che lo ricontrolla), null se non c'è richiesta o è già partita la risposta
export function nameSubmit(offer, raw = '', { skip = false } = {}){
  if (!offer || offer.sent) return null;
  const id = Number.isInteger(offer.id) ? { id: offer.id } : {};
  if (skip) return { msg: { t: 'nm', y: 1, skip: 1, ...id }, offer: { ...offer, sent: true } };
  if (!String(raw || '').trim()) return { why: 'Scrivi il tuo nome, oppure tocca «Salta».' };
  const v = validNickname(raw);
  if (!v.ok) return { why: v.why };
  return { msg: { t: 'nm', y: 1, v: v.nick, ...id }, offer: { ...offer, sent: true, v: v.nick } };
}
// pulsanti spenti dopo «Conferma» o «Salta»: se dal computer non arriva niente (messaggio perso) si riaccendono da soli
export const NAME_REARM_MS = 4000;
export const NAME_TEXT = Object.freeze({ big: 'Come ti chiami?', sub: 'Il tuo nome va sul tabellone e sulla schermata finale. Se non vuoi metterlo, tocca «Salta».', max: NAME_MAX });

/* ---------- telefono dello stand (B41.3, modalità fiera) ---------- */
// Scritte del telefono dello stand tra una persona e l'altra e mentre si ricollega (funzione pura). slot 'p1' | 'p2'.
// Partita finita o menu: «Dai il telefono al prossimo giocatore»; collegamento giù: si ricollega da solo, senza QR
export function standView({ slot = 'p1', linkState = 'on', sensor = 'ready', phase = 'menu' } = {}){
  const n = slot === 'p2' ? 2 : 1, tag = `Telefono ${n}`;
  if (linkState !== 'on') return { tag, big: tag, sub: 'Cerco il gioco: mi ricollego da solo. Se non torna, chiama lo staff.', bar: `${tag} · mi ricollego…` };
  if (sensor === 'off') return { tag, big: tag, sub: 'Telefono dello stand: lo staff tocca «Attiva i sensori».', bar: `${tag} · collegato` };
  if (phase === 'over') return { tag, big: 'Partita finita', sub: 'Dai il telefono al prossimo giocatore.', bar: `${tag} · collegato` };
  if (phase === 'menu') return { tag, big: 'Pronto ✓', sub: 'Dai il telefono al prossimo giocatore.', bar: `${tag} · collegato` };
  return { tag, big: null, sub: null, bar: `${tag} · collegato` };
}
// pressione lunga sul numero del posto per i pulsanti dello staff (ms) e per quanto restano in vista (ms)
export const STAFF_HOLD = Object.freeze({ holdMs: 3000, showMs: 20000 });
// Batteria bassa (B41.3, solo dove il browser la dà: Chrome su Android; Safari no). level in 0…1. Funzione pura
export const LOW_BATTERY = 0.2;
export function batteryAlert({ level = null, charging = false } = {}){
  if (!Number.isFinite(level) || charging || level >= LOW_BATTERY) return null;
  return { t: `Batteria bassa · ${Math.round(level*100)}%`, p: 'Metti in carica il telefono dello stand (o dallo allo staff).' };
}
// Segno dei sensori del telefono dello stand («taratura», motion-sign.js): confermato da SIGN.votes tocchi concordi si
// salva sul telefono e non si vota più (un visitatore che tocca «Sono pronto» con il telefono storto non deve far
// ricalibrare). saved: segno salvato (1 | -1 | null); votes { up, down }; need, agree: SIGN.votes e SIGN.agree.
// → { vote: si vota ancora?, save: segno da salvare adesso o null }
export function standSignStep({ saved = null, votes = { up: 0, down: 0 }, sign = 1, need = 4, agree = .8 } = {}){
  if (saved === 1 || saved === -1) return { vote: false, save: null };
  const up = votes?.up || 0, down = votes?.down || 0, n = up + down;
  if (n >= need && Math.max(up, down)/n >= agree) return { vote: false, save: sign === -1 ? -1 : 1 };
  return { vote: true, save: null };
}

/* ---------- B46 «dritto e rovescio al sicuro» (14/11) ---------- */
// Segnalazione dell'utente sulla 2026-11-14.1 (stesso schermo, Player 1, Android, «Giocando»): «se provavo a fare un
// rovescio mi veniva fuori un dritto lungolinea, se facevo un dritto veniva fuori un rovescio incrociato».
//
// Segno dei sensori votato dai tocchi (motion-sign.js) solo dove chi gioca tiene il telefono davanti per leggerlo:
// «Attiva i sensori», tutorial, calibrazione e «Pronto» con il computer al menu (pagine «Collega» e «Pronto per la
// partita», «Sono pronto»). Mai al servizio, nello scambio e negli scambi di prova (fase serve | toss | play, o tr 1): lì il
// telefono è la racchetta e un tocco (il lancio di palla) arriva con il telefono storto. Un segno cambiato DOPO gli scambi
// di prova gira tutti i colpi della partita (il segno imparato dagli scambi di prova compensava quello di prima).
// screen: schermata della pagina (phoneView); phase: fase mandata dal computer; trial: scambi di prova in corso
const GAME_PHASES = new Set(['serve', 'toss', 'play']);
export function tapVotesSign({ screen = 'link', phase = 'menu', trial = false } = {}){
  if (trial || GAME_PHASES.has(phase)) return false;
  if (screen === 'enable' || screen === 'tutorial' || screen === 'cal') return true;
  return screen === 'ready' && phase === 'menu';
}
// Mano dal telefono con la conferma: un tocco solo su «Sinistra» (o su «Destra») non cambia niente, il pulsante chiede
// «Mancino? Tocca di nuovo» per HAND_CONFIRM.ms e solo il secondo tocco cambia la mano. Prima bastava un tocco (anche
// per sbaglio, nella pagina «Attiva i sensori» o nel riepilogo della calibrazione) e la mano sinistra restava salvata sul
// computer anche dopo un riavvio: per un destro ogni dritto diventava un rovescio, senza mai guarire.
export const HAND_CONFIRM = Object.freeze({ ms: 4000 });
export const HAND_LABEL = Object.freeze({ right: 'Destra', left: 'Sinistra' });
export const HAND_ASK = Object.freeze({ right: 'Destro? Tocca di nuovo', left: 'Mancino? Tocca di nuovo' });
// armed: domanda in corso { hand, until } o null; want: pulsante toccato; current: mano di adesso; now: ms.
// → { armed: la domanda dopo il tocco, commit: la mano da applicare adesso o null }. Funzione pura
export function handTap(armed = null, { want = null, current = 'right', now = 0 } = {}){
  if (want !== 'left' && want !== 'right') return { armed: armed || null, commit: null };
  if (want === current) return { armed: null, commit: null };
  if (armed && armed.hand === want && now <= armed.until) return { armed: null, commit: want };
  return { armed: { hand: want, until: now + HAND_CONFIRM.ms }, commit: null };
}
// scritta del pulsante di una mano: la domanda finché è aperta, altrimenti il nome
export const handLabel = (hand, armed = null, now = 0) => (armed && armed.hand === hand && now <= armed.until ? HAND_ASK[hand] : HAND_LABEL[hand] || '');

/* ---------- calibrazione giocando: scambi di prova (B28, 12/11) ---------- */
// Il computer manda la fase con tr 1 ({ t:'ph', ph:'play', tr:1 }) mentre gioca gli scambi di prova (natpf_trial.js): il
// telefono lo scrive al posto di «Pronto». Un computer di prima non manda tr: resta «Pronto»
export const trialOnMsg = d => !!d && d.tr === 1 && d.ph === 'play';
export const TRIAL_TEXT = Object.freeze({ big: 'Scambi di prova', sub: 'Colpisci la palla quando arriva: il gioco impara il tuo colpo. Poi si comincia.' });
// Soglie dal colpo imparato negli scambi di prova (messaggio del computer { t:'pf', ref, refs: {1, -1}, on, minPeak },
// natpf_trial_learn.phoneThresholds): colpo tipico per verso e soglie d'inizio e di picco, al posto di quelle fisse del
// profilo semplice. Valori fuori misura: niente (restano le soglie di prima). Funzione pura
export function trialThresholds(d = {}){
  const num = (v, a, b) => (typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b ? v : null);
  const ref = num(d.ref, 60, 4000), a = num(d.refs?.[1], 60, 4000), b = num(d.refs?.[-1] ?? d.refs?.['-1'], 60, 4000), on = num(d.on, 12, 180), minPeak = num(d.minPeak, 15, 300);
  if (ref == null || a == null || b == null || on == null || minPeak == null) return null;
  return { ref, refs: { 1: a, '-1': b }, on, minPeak };
}

// conto alla rovescia dello stesso schermo (messaggio del computer { t:'ev', k:'count' }, natpf_split_ui._announce):
// n = 3, 2, 1 («Si gioca tra» con il numero, anello verde) e 0 («Si gioca!»); stop = conto fermato o annullato, con il
// motivo. Anello rosso solo per un problema (un telefono non più pronto); soft = fermato sul computer («Aspetta», si
// scelgono le impostazioni, pannello aperto): anello neutro, non è un errore (revisione B9 del 06/11, prima sempre rosso)
// B59: trial = conto prima degli scambi di prova (natpf_prematch.beginTrial): «Allenamento tra» e «Allenati un po'!»
export function countFlash(d = {}){
  if (d.stop) return { ring: d.soft ? '' : 'miss', big: 'Aspetta', sub: String(d.txt || 'Guarda il computer.').slice(0, 140), ms: 2400, arrow: '', buzz: null };
  const n = Math.round(+d.n || 0);
  if (d.trial) return n > 0 ? { ring: 'ready', big: 'Allenamento tra', sub: 'Tieni il telefono come in partita.', ms: 1150, arrow: String(n), buzz: [25] }
    : { ring: 'ready', big: "Allenati un po'!", sub: 'Colpisci le palle facili.', ms: 1400, arrow: '', buzz: [70] };
  return n > 0 ? { ring: 'ready', big: 'Si gioca tra', sub: 'Tieni il telefono come in partita.', ms: 1150, arrow: String(n), buzz: [25] }
    : { ring: 'ready', big: 'Si gioca!', sub: '', ms: 1000, arrow: '', buzz: [70] };
}

// Esito del colpo e del punto dal computer (messaggio ev: contact, miss, point) → avviso del telefono. B18 (difetto 10
// dell'audit B16): il telefono dice la stessa cosa del grande schermo. «Fuori» e «In rete» (out, net) prima erano
// ignorati e il telefono diceva «In anticipo» mentre il computer diceva «Fuori»; il perché (why: «troppo presto»,
// «in ritardo») va nella riga piccola. «Punto avversario» arriva solo a punto finito (il computer non manda più «fault»
// per il colpo difensivo con la palla in gioco), con il motivo già in italiano (txt).
const SHOT_FLASH = { drop: 'Palla corta!', lob: 'Lob!', slice: 'Tagliato!', smash: 'Smash!' };
const LABEL_FLASH = { perfetto: 'Perfetto!', buono: 'Bel colpo', anticipo: 'In anticipo', ritardo: 'In ritardo' };
const MISS_FLASH = { presto: 'Troppo presto', tardi: 'Troppo tardi', nessuno: 'Nessun colpo', portata: 'Troppo lontana', lancio: 'Lancio a vuoto' };
// lancio a vuoto al servizio (B18): come il grande schermo, più a lungo perché c'è da leggere
const MISS_SUB = { nessuno: 'Il movimento non è arrivato: riprova con un colpetto comodo.', lancio: 'Colpisci quando la palla è in alto. Alza il telefono e riprova.' };
// B37 (collaudo del 13/11): in partita il computer manda «Fuori» / «In rete» quando la palla tocca terra o la rete (late),
// non al colpo: al colpo arriva wait (scritta neutra, nessun esito). Il punto che segue subito dopo un verdetto (verdict:
// «Fuori · in anticipo») lo tiene nella riga piccola, così il motivo non si perde
export function verdictText(d = {}){
  if (!(d.out || d.net)) return '';
  const why = typeof d.why === 'string' ? d.why.slice(0, 40) : '';
  return [d.net ? 'In rete' : 'Fuori', cap(why)].filter(Boolean).join(' · ');
}
export function eventFlash(d = {}, { verdict = '' } = {}){
  const why = typeof d.why === 'string' ? d.why.slice(0, 40) : '';
  if (d.k === 'contact'){
    const name = SHOT_FLASH[d.shot] || '';
    if (d.wait) return { ring: '', big: name || 'Colpo!', sub: '', ms: 650, buzz: [20] };
    if (d.net || d.out) return { ring: 'miss', big: d.net ? 'In rete' : 'Fuori', sub: [cap(why), name.replace('!', '')].filter(Boolean).join(' · '), ms: 900, buzz: d.label === 'perfetto' ? [40] : [20] };
    // palla corta troppo lunga (B18.2 passo 3): la palla resta in gioco, ma lenta a metà campo; sotto il perché
    if (d.long) return { ring: 'hit', big: 'Troppo lunga', sub: [cap(why), name.replace('!', '')].filter(Boolean).join(' · '), ms: 900, buzz: [20] };
    return { ring: 'hit', big: name || LABEL_FLASH[d.label] || 'Colpo!', sub: '', ms: 650, buzz: d.label === 'perfetto' ? [40] : [20] };
  }
  if (d.k === 'miss') return { ring: 'miss', big: MISS_FLASH[d.why] || 'Mancata', sub: MISS_SUB[d.why] || '', ms: d.why === 'lancio' ? 1800 : 650, buzz: [90] };
  if (d.k === 'point') return { ring: d.mine ? 'hit' : 'miss', big: d.mine ? 'Punto tuo' : 'Punto avversario', sub: String(verdict || d.txt || '').slice(0, 60), ms: 1300, buzz: null };
  return null;
}

// velo «Tocca lo schermo per riprendere» (schermo riacceso): cosa è rimasto, secondo dov'era il telefono. Prima diceva
// sempre «Il collegamento e la calibrazione sono rimasti», anche durante il tutorial o a calibrazione non finita
// (revisione B9 del 06/11)
export const VEIL_LEAD = 'Bentornato: un tocco tiene acceso lo schermo e riattiva i sensori.';
export function veilText({ linkState = 'on', sensor = 'off', gate = null } = {}){
  let kept;
  if (linkState !== 'on') kept = sensor === 'ready' ? 'La calibrazione è rimasta; il collegamento riparte da solo.' : 'Il collegamento riparte da solo.';
  else if (sensor === 'ready') kept = gate ? 'Il collegamento e la calibrazione sono rimasti; il tutorial è ancora sul computer.' : 'Il collegamento e la calibrazione sono rimasti.';
  else if (gate) kept = 'Il collegamento è rimasto e il tutorial è ancora sul computer: riprendi da dove eri, poi si calibra.';
  else if (sensor === 'cal') kept = 'Il collegamento è rimasto: la calibrazione continua dal passo in cui eri.';
  else kept = 'Il collegamento è rimasto.';
  return `${VEIL_LEAD} ${kept}`;
}

// testi della schermata del tutorial sul telefono. B28: una sola frase, il pulsante è acceso da subito (niente «poi si
// calibra»: di base la calibrazione si fa giocando); hint: schede viste, solo come informazione
export function tutorialTexts(gate, { sensor = 'idle' } = {}){
  void sensor;
  if (!gate) return null;
  const where = gate.n ? `Scheda ${gate.i + 1} di ${gate.n}${gate.name ? ` · ${gate.name}` : ''}` : '';
  const hint = gate.v >= 2 && gate.n ? `Viste ${gate.s} di ${gate.n}` : '';
  return { big: 'Guarda lo schermo', sub: gate.v >= 2 ? 'Presa e colpi sono sul computer: sfoglia con ‹ ›. Quando vuoi tocca «Tutto chiaro, ho capito».' : 'Presa e colpi sono sul computer. Quando vuoi tocca «Tutto chiaro, ho capito».', where, hint };
}
