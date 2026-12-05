// Calibrazione giocando (B28, 12/11/2026, richiesta dell'utente allo stand delle Nitto ATP Finals: «Se ho tanta gente, la
// calibrazione ogni volta me la rallenta… Per me la calibrazione deve avvenire direttamente giocando: si parte con qualche
// scambio, il software deve capire bene destra e sinistra, velocità ed i parametri necessari, e poi dopo circa 10-15
// secondi di scambi, parte il match vero»).
//
// Due cose, tutte e due pure (senza DOM né motore: le usano il gioco, il telefono simulato dei test e il banco
// scripts/audit/scambi-di-prova.mjs):
//
// 1. L'opzione dello stand «Calibrazione» (pannello dell'addetto, natpf_kiosk.js; salvata in localStorage):
//      'play'   Giocando (di base): il telefono parte subito con il profilo semplice (verso dalla gravità, tipo di colpo dalla
//               forma, forza dalla velocità vera: quello di «Salta») e a ogni partita nuova gli scambi di prova insegnano al
//               gioco il resto, da capo;
//      'gesti'  Con i gesti: la calibrazione di prima (fermo, un dritto e un rovescio a vuoto), prima della partita;
//      'none'   Nessuna: profilo semplice senza scambi di prova (il gioco impara dai primi colpi veri, come «Salta»).
//    Dall'indirizzo (?cal=giocando|gesti|nessuna) per le prove: comanda sulla scelta salvata, senza cambiarla.
//
// 2. Cosa si impara dagli scambi di prova (createTrialLearner). Il gioco SA da che parte manda ogni palla (alla destra o
//    alla sinistra di chi gioca): è l'informazione che i due gesti a vuoto davano chiedendo «dritto» e «rovescio». Da ogni
//    colpo di prova:
//      - il VERSO: un colpo su una palla a destra di chi gioca gira in senso antiorario visto dall'alto (+1: il dritto del
//        destro, il rovescio del mancino), su una palla a sinistra al contrario (−1). Vale per destri e mancini allo stesso
//        modo: la mano scelta nel gioco decide solo quale dei due si chiama dritto. Se il verso letto dal telefono (dalla
//        gravità: swing-detect.js, profilo semplice) non concorda con il lato delle palle, il segno si gira (sign = −1) e
//        il computer legge al contrario tutti i colpi di quel telefono (anche i colpi di prova già fatti); il verso atteso
//        mandato al telefono si gira anche lui, così il telefono resta coerente con se stesso (preparazioni, voti). Serve ai
//        browser che danno l'accelerazione con il segno opposto (motion-sign.js lo sa per iPhone e Android dal nome del
//        browser: questo lo misura);
//      - la FORZA di riferimento per verso (refs: mediana dei picchi; ref; rawRef sul picco vero), la SALITA abituale
//        (rises), il verso verticale del piatto (heads) e il CENTRO DELLA MIRA per verso (faceRef[verso].heading, che semina
//        natpf_gestures.createAimModel): gli stessi campi che la calibrazione con i gesti mette nel profilo
//        (site/js/tennis/calibration.js, review).
//    Livelli (level): 'full' almeno TRIAL.perSide colpi normali per verso · 'ok' almeno uno per verso (quanto i due gesti
//    di prima: un dritto e un rovescio) · 'partial' almeno due colpi ma da una parte sola (forza e salita valgono, l'altro
//    verso si impara dai primi colpi veri) · 'none' meno di due colpi: resta il profilo semplice. Con 'full', 'ok' e
//    'partial' il profilo non è più «semplice» (simple: false, trial: true).
//    Un colpo di prova conta se ha un verso e non è debole (per il gioco e rispetto agli altri colpi di prova: una
//    preparazione, un micro-movimento); per ogni palla conta il gesto più forte. B71 (registri della fiera del 18-19/11):
//    prima contavano solo top spin e piatto e metà dei visitatori restava «none» (i loro colpi normali, senza la salita
//    abituale, si leggevano tagliati); ora contano anche tagliati, pallonetti e palle corte (TRIAL_SHOTS dice quali
//    insegnano forza, salita e mira) e la salita abituale si impara anche dai tagliati, come in partita.
//    In fiera il segno cambia solo con prova forte e concorde (TRIAL_SIGN.fiera voti, signNeed). Audit per il lancio (dati
//    della fiera, rilievo 2): a casa, se il pacchetto lo chiede (gesti.votiSegno, Super Shot), con almeno signHome voti al
//    contrario e nessuno a favore; con i voti misti si gioca qualche palla in più (trialOltre) e il telefono non si ricorda.
import { memoriaStand } from './natpf_edition.js';   // B79.9: nel generico le regolazioni dello staff salvate non si leggono

/* ---------- opzione dello stand ---------- */
export const CAL_MODE_KEY = 'natpf-tennis.calibrazione';
export const CAL_MODES = Object.freeze(['play', 'gesti', 'none']);
export const CAL_MODE_DEFAULT = 'play';
const CAL_ALIASES = Object.freeze({ play: 'play', giocando: 'play', gioco: 'play', gesti: 'gesti', gesto: 'gesti', none: 'none', nessuna: 'none', no: 'none' });
export const calModeOf = v => CAL_ALIASES[String(v ?? '').toLowerCase()] || CAL_MODE_DEFAULT;
const validMode = v => (Object.hasOwn(CAL_ALIASES, String(v ?? '').toLowerCase()) ? CAL_ALIASES[String(v).toLowerCase()] : null);
// dall'indirizzo (?cal=…): per le prove nel browser e le postazioni che lo vogliono fisso; null se non c'è
export function calModeFromUrl(search = typeof location !== 'undefined' ? location.search : ''){
  try { return validMode(new URLSearchParams(search || '').get('cal')); } catch { return null; }
}
let saved = null;
// la scelta salvata (pannello dello stand), senza l'indirizzo
export function readSavedCalMode(){
  if (saved) return saved;
  let v = null; try { v = memoriaStand(localStorage).getItem(CAL_MODE_KEY); } catch {}
  return (saved = calModeOf(v));
}
// la scelta che vale adesso: l'indirizzo, se c'è, altrimenti quella salvata
export const readCalMode = search => calModeFromUrl(search) || readSavedCalMode();
export function writeCalMode(mode){ const v = calModeOf(mode); saved = v; try { memoriaStand(localStorage).setItem(CAL_MODE_KEY, v); } catch {} return v; }
export const nextCalMode = (mode = readSavedCalMode()) => CAL_MODES[(CAL_MODES.indexOf(calModeOf(mode)) + 1) % CAL_MODES.length];
// per i test: dimentica la scelta letta
export const forgetCalMode = () => { saved = null; };
const CAL_LABEL = Object.freeze({ play: 'Giocando', gesti: 'Con i gesti', none: 'Nessuna' });
export const calModeButton = (mode = readSavedCalMode(), forced = false) => `${CAL_LABEL[calModeOf(mode)]}${forced ? ' (indirizzo)' : ''}`;
export function calModeToast(mode, forced = false){
  const m = calModeOf(mode);
  const t = m === 'play' ? 'Calibrazione giocando: niente gesti a vuoto; ogni partita comincia con circa 10 secondi di scambi di prova, poi il match da 0-0'
    : m === 'gesti' ? 'Calibrazione con i gesti: prima della partita telefono fermo, un dritto e un rovescio a vuoto, come prima'
    : 'Nessuna calibrazione: si gioca subito, il gioco impara dai primi colpi veri (forza meno precisa all’inizio)';
  return forced ? `Calibrazione salvata «${CAL_LABEL[m]}», ma in questa pagina comanda l’indirizzo (?cal=…)` : `${t}. Vale dalla prossima partita; resta salvata`;
}

/* ---------- scambi di prova: tempi e numeri ---------- */
// perSide: colpi normali per verso per il profilo «pieno»; balls: palle di base (due per lato, alternate); maxBalls: palle
// al massimo (le ultime vanno dal lato che ha meno colpi); maxS: tetto in secondi dalla prima palla (allo scadere il match
// parte comunque con quello che si è imparato); intro: s tra «Scambi di prova» e la prima palla; afterCount (B59): s tra la
// fine del conto alla rovescia («Allenati un po'!», natpf_prematch.js) e la prima palla; gap: s tra il colpo e la
// palla dopo; miss: s tra una palla persa e la palla dopo; outro: s di «Si comincia!» prima del match
export const TRIAL = Object.freeze({ perSide: 2, balls: 4, maxBalls: 6, maxS: 14, intro: 1, afterCount: 1.2, gap: .6, miss: .45, outro: 1,
  minTotal: 2, signMin: 2, signFlip: .25, signKeep: .75, weak: .5 });
// B71 (registri della fiera del 18-19/11, 493 scambi di prova con lo stesso telefono tutto il giorno): il segno girava
// in 147 scambi su 493 (30%) con due soli colpi letti al contrario, uno per lato (con un colpo su tre letto dalla parte
// sbagliata succede per caso nel 14% degli scambi), e specchiava tutta la partita. In fiera (segno della postazione) il
// segno cambia solo con almeno fiera voti contrari concordi (da tutti e due i lati, al più signFlip d'accordo)
export const TRIAL_SIGN = Object.freeze({ fiera: 6, detector: 8 });
// Audit per il lancio (dati della fiera, rilievo 2; pacchetti con gesti.provaIncerta): con i voti sul segno misti gli scambi
// di prova che sarebbero finiti (done: trialDone) vanno avanti di TRIAL_EXTRA palle al più rispetto a quando sarebbero finiti
// (P.oltre, segnato qui la prima volta nel giocatore P degli scambi di prova), mai oltre extra.palle palle né extra.secondi s
// dalla prima palla. Senza extra o con i voti concordi (incerto false): done, come sempre
export const TRIAL_EXTRA = 2;
export function trialOltre({ done = null, P = {}, t = 0, incerto = false, extra = null } = {}){
  if (!done || !extra || !incerto) return done;
  if (P.oltre == null) P.oltre = P.balls || 0;
  return (P.balls || 0) < Math.min(P.oltre + TRIAL_EXTRA, extra.palle) && t < extra.secondi ? null : done;
}
// B71: colpi che contano negli scambi di prova. Prima contavano solo top spin e piatto: il 49% dei visitatori restava «none»
// e il 44% dei loro colpi di prova era letto tagliato (senza la salita abituale il colpo normale di chi scende con la testa
// della racchetta si legge così). Ora conta ogni colpo non debole con un verso, uno per palla; tra questi:
//   force: colpi per il colpo tipico (refs, ref, rawRef): tutti tranne le palle corte (gesti morbidi per natura);
//   rise:  colpi per la salita abituale (rises): tranne pallonetti, schiacciate e palle corte riconosciute dalla forma,
//          come la salita imparata in partita (natpf_phone_racket.RISE_LEARN, createRiseModel.learn);
//   aim:   colpi per il centro della mira (faceRef): tranne pallonetti e palle corte (piatto aperto per natura).
export const TRIAL_SHOTS = Object.freeze({ noForce: Object.freeze(['drop']), noAim: Object.freeze(['drop', 'lob']) });

const median = a => { const v = [...a].sort((x, y) => x - y), m = v.length >> 1; return v.length ? (v.length % 2 ? v[m] : (v[m - 1] + v[m])/2) : NaN; };
const wrapDeg = a => { while (a > 180) a -= 360; while (a < -180) a += 360; return a; };
const circMedian = a => (a.length ? wrapDeg(a[0] + median(a.map(h => wrapDeg(h - a[0])))) : null);
const fin = Number.isFinite;

// lato della palla → verso atteso del colpo: palla alla destra di chi gioca +1, alla sinistra −1 (per destri e mancini)
export const wantOfBallSide = right => (right ? 1 : -1);
// lato chiesto ('forehand' | 'backhand') e mano → verso atteso: il dritto del destro è +1, quello del mancino −1
export const wantOfSide = (side, hand = 'right') => ((side === 'forehand') !== (hand === 'left') ? 1 : -1);

// Lato della palla numero i (da 0) degli scambi di prova: le prime TRIAL.balls alternate dritto, rovescio; poi dal lato
// che ha meno colpi imparati (counts: { forehand, backhand }), a parità alternando. Funzione pura
export function trialSide(i, counts = null){
  if (i < TRIAL.balls || !counts) return i % 2 ? 'backhand' : 'forehand';
  const f = counts.forehand || 0, b = counts.backhand || 0;
  return f < b ? 'forehand' : b < f ? 'backhand' : i % 2 ? 'backhand' : 'forehand';
}
// Gli scambi di prova sono finiti? balls: palle già giocate (colpite o perse); counts: colpi imparati per lato; t: secondi
// dalla prima palla. Finiti appena ci sono perSide colpi per lato (dopo almeno TRIAL.balls palle non serve aspettare),
// oppure a maxBalls palle, oppure a maxS secondi: non si resta mai fermi
export function trialDone({ balls = 0, counts = null, t = 0 } = {}){
  const f = counts?.forehand || 0, b = counts?.backhand || 0;
  if (f >= TRIAL.perSide && b >= TRIAL.perSide) return 'imparato';
  if (balls >= TRIAL.maxBalls) return 'palle';
  if (t >= TRIAL.maxS) return 'tempo';
  return null;
}

// Il colpo come lo legge il computer con il segno degli scambi di prova (sign −1: sensori con l'accelerazione al contrario,
// il verso del colpo si gira). B35a (collaudo del 13/11, «volevo incrociare e usciva lungolinea, nel dritto e nel
// rovescio»): l'alto della posa di riposo del telefono è al contrario anche per la direzione del piatto (rotazione attorno
// alla verticale, face-tracker.js): prima si girava solo il verso e la mira restava specchiata, l'incrociato voluto diventava
// lungolinea e viceversa, per destri e mancini. Ora si girano insieme verso, mira del gesto, rotazione del polso, direzione
// del piatto (heading) e piatto rispetto alla posa (face.yaw, face.aim)
export function signedSwing(s, sign = 1){
  if (sign !== -1 || !s) return s;
  const neg = v => (Number.isFinite(v) ? -v : v);
  return { ...s, dir: -s.dir, ...(Number.isFinite(s.aim) ? { aim: -s.aim } : {}), ...(Number.isFinite(s.twist) ? { twist: -s.twist } : {}),
    ...(Number.isFinite(s.heading) ? { heading: -s.heading } : {}),
    ...(s.face ? { face: { ...s.face, yaw: neg(s.face.yaw), aim: s.face.aim == null ? s.face.aim : neg(s.face.aim) } } : {}) };
}

// signNeed (B71): 0 = la regola di prima (TRIAL.signMin voti in tutto); n > 0 = segno di fiera, il segno cambia solo con
// almeno n voti concordi (contrari per girarlo, d'accordo per tornare a +1). Resta anche dopo reset (è della postazione)
// signHome (audit per il lancio, gesti.votiSegno.prova del pacchetto): n > 0 = il segno si gira solo con almeno n voti al
// contrario (dai due lati) e nessuno a favore, altrimenti resta +1; concordi dice se i voti hanno deciso davvero. Con
// signNeed acceso vale signNeed (la fiera)
export function createTrialLearner({ signNeed = 0, signHome = 0 } = {}){
  // un campione per palla: { ball, raw (verso grezzo del telefono), want (verso atteso dal lato della palla), peak, rawPeak,
  // rise, heading, head, normal (top spin o piatto non debole), counts (B71: colpo non debole che conta), shot, teachRise,
  // dir (B71, revisione: verso in cui il gioco ha letto il colpo, già corretto dal segno, quando non è sign·raw: in fiera con
  // il verso incerto il lato dalla palla; null altrimenti) }
  let samples = [], sign = 1, flips = 0, need = signNeed > 0 ? signNeed : 0, home = signHome > 0 ? Math.round(signHome) : 0;
  // B71: l'ultimo voto (palla e se il gesto è stato tenuto): mark vale solo per il gesto tenuto per quella palla. Prima un
  // gesto più debole per la stessa palla (il rientro o la preparazione), ignorato dal voto, sovrascriveva «normale» di
  // quello più forte (natpf_phone_racket._onSwing chiama sempre mark dopo vote)
  let lastVote = null;
  // voti sul segno: agree = verso letto uguale al lato della palla, against = al contrario; both = i colpi al contrario
  // ci sono stati da tutti e due i lati (palle a destra colpite «a sinistra» e palle a sinistra colpite «a destra»)
  const votes = () => {
    let agree = 0, against = 0; const cross = { 1: 0, '-1': 0 };
    for (const x of samples) if (x.raw && x.want){ if (x.raw === x.want) agree++; else { against++; cross[x.want]++; } }
    return { agree, against, both: cross[1] > 0 && cross[-1] > 0 };
  };
  // Il lato della palla dice qualcosa sul segno solo se chi gioca ha mostrato i due versi, uno per lato: chi fa sempre
  // lo stesso gesto (solo dritti, anche sulle palle di rovescio) non ha il telefono al contrario, gioca da un lato solo.
  // Senza i due versi al contrario non c'è informazione: non si gira mai, resta la lettura della gravità (revisione del
  // B28, difetto 1: bastavano due dritti su due palle di rovescio per specchiare destra e sinistra per tutta la partita)
  // (B71, segno di fiera: almeno need voti concordi, contrari per girare e d'accordo per tornare a +1)
  const decide = () => {
    const { agree, against, both } = votes(), n = agree + against;
    let next = sign;
    if (!both) next = 1;
    else if (need > 0){ if (n >= need){ const share = agree/n; next = against >= need && share <= TRIAL.signFlip ? -1 : agree >= need && share >= TRIAL.signKeep ? 1 : sign; } }
    else if (home > 0) next = against >= home && agree === 0 ? -1 : 1;
    else if (n >= TRIAL.signMin){ const share = agree/n; next = share <= TRIAL.signFlip ? -1 : share >= TRIAL.signKeep ? 1 : sign; }
    if (next !== sign){ sign = next; flips++; }
    return sign;
  };
  // colpi che insegnano i riferimenti: quelli che contano (B71: ogni colpo non debole per il gioco, prima solo i normali),
  // con un verso, e non deboli rispetto agli altri (una preparazione letta come colpo vale meno della metà del proprio colpo)
  const teaching = () => {
    const ok = samples.filter(x => x.counts && x.raw && fin(x.peak));
    const m = median(ok.map(x => x.peak));
    return ok.filter(x => !(x.peak < TRIAL.weak*m));
  };
  // (B71, revisione: il colpo conta nel verso in cui il gioco l'ha letto, x.dir, se l'ha deciso la palla; il voto sul segno
  // resta sul verso grezzo, votes. x.dir non dipende dal segno: se il segno gira dopo, quel colpo resta dove si è visto)
  const split = list => { const by = { 1: [], '-1': [] }; for (const x of list) by[x.dir || sign*x.raw].push(x); return by; };
  const byDir = () => split(teaching());
  return {
    reset(){ samples = []; sign = 1; flips = 0; lastVote = null; },
    // B96.8: il verso imparato con lo stesso telefono in una sessione di prima (Super Shot, natpf_telefoni_noti.js)
    ripristina(s){ samples = []; sign = s === -1 ? -1 : 1; flips = 0; lastVote = null; },
    // segno da applicare al verso che arriva dal telefono (+1 com'è, −1 al contrario)
    get sign(){ return sign; },
    get flips(){ return flips; },
    // B71: voti concordi richiesti per cambiare il segno (0 = la regola di prima); il gioco lo mette a TRIAL_SIGN.fiera in fiera
    get signNeed(){ return need; },
    set signNeed(n){ need = Number.isFinite(n) && n > 0 ? Math.round(n) : 0; },
    // (audit per il lancio) voti per girare il segno a casa (0 = la regola di prima); il gioco lo mette da gesti.votiSegno.prova
    get signHome(){ return home; },
    set signHome(n){ home = Number.isFinite(n) && n > 0 ? Math.round(n) : 0; },
    // Il segno di adesso è deciso da voti concordi? Girato (la regola di signHome lo chiede già) o tenuto con almeno signHome
    // voti a favore e al più signFlip al contrario. Senza signHome sempre (la regola di prima non lo chiede)
    get concordi(){
      if (!(home > 0) || sign === -1) return true;
      const { agree, against } = votes(), n = agree + against;
      return agree >= home && agree/n >= TRIAL.signKeep;
    },
    get samples(){ return samples.map(x => ({ ...x })); },
    get votes(){ return votes(); },
    // Un colpo arrivato durante uno scambio di prova, prima di leggerlo: vota il verso. ball: numero della palla; want: verso
    // atteso (+1 palla a destra di chi gioca, −1 a sinistra, 0 non si sa); s: il colpo come arriva dal telefono (dir, peak,
    // rawPeak, heading, head, shape.rise). Per ogni palla resta il gesto più forte. Restituisce il segno da usare da subito
    vote({ ball = 0, want = 0, s = null } = {}){
      if (!s) return sign;
      const raw = s.dir === 1 ? 1 : s.dir === -1 ? -1 : 0, peak = fin(s.peak) ? s.peak : NaN;
      const x = { ball, raw, want: want === 1 ? 1 : want === -1 ? -1 : 0, peak, rawPeak: fin(s.rawPeak) ? s.rawPeak : null,
        rise: fin(s.shape?.rise) ? s.shape.rise : null, heading: fin(s.heading) ? s.heading : null, head: fin(s.head) ? s.head : null, normal: false, counts: false, shot: null, teachRise: false, dir: null };
      const i = samples.findIndex(y => y.ball === ball);
      if (i < 0) samples.push(x);
      else if (!(samples[i].peak >= peak)) samples[i] = x;
      else { lastVote = { ball, kept: false }; return sign; }   // gesto più debole per la stessa palla: non conta
      lastVote = { ball, kept: true };
      return decide();
    },
    // … e dopo averlo letto. info: true/false = colpo normale (top spin o piatto) non debole per il gioco (com'era); oppure
    // (B71) { counts: colpo non debole per il gioco (conta, qualunque tipo), normal, shot (tipo letto), rise: insegna la
    // salita abituale, dir: verso in cui il gioco l'ha letto se non è quello del telefono (±1, già corretto dal segno) }.
    // Vale solo per il gesto tenuto dall'ultimo voto di quella palla (B71: non per un gesto più debole)
    mark(ball, info){
      if (lastVote && lastVote.ball === ball && !lastVote.kept) return;
      const x = samples.find(y => y.ball === ball); if (!x) return;
      const o = info && typeof info === 'object' ? info : { normal: !!info, counts: !!info, rise: !!info };
      x.normal = !!o.normal; x.counts = !!o.counts; x.shot = typeof o.shot === 'string' ? o.shot : null; x.teachRise = o.rise == null ? x.counts : !!o.rise;
      x.dir = o.dir === 1 || o.dir === -1 ? o.dir : null;
    },
    // colpi imparati per verso (già corretto) e per lato di chi gioca con quella mano
    counts(hand = 'right'){
      const by = byDir(), fh = hand === 'left' ? -1 : 1;
      return { 1: by[1].length, '-1': by[-1].length, forehand: by[fh].length, backhand: by[-fh].length, total: by[1].length + by[-1].length };
    },
    level(){
      const by = byDir(), a = by[1].length, b = by[-1].length;
      if (a >= TRIAL.perSide && b >= TRIAL.perSide) return 'full';
      if (a >= 1 && b >= 1) return 'ok';
      return a + b >= TRIAL.minTotal ? 'partial' : 'none';
    },
    // Il profilo imparato, sopra quello semplice del telefono (base); null se non basta (resta il profilo semplice)
    profile(base = null){
      const level = this.level(); if (level === 'none') return null;
      const T = teaching(), by = split(T);
      // B71: il colpo tipico senza le palle corte (se ci sono altri colpi), la salita senza pallonetti, schiacciate e palle
      // corte della forma, il centro della mira senza pallonetti e palle corte, il verso verticale del piatto dai normali
      const forceAll = T.filter(x => !TRIAL_SHOTS.noForce.includes(x.shot)), all = forceAll.length ? forceAll : T, F = split(all);
      const R = split(T.filter(x => x.teachRise)), A = split(T.filter(x => !TRIAL_SHOTS.noAim.includes(x.shot))), H = split(T.filter(x => x.normal));
      const med = (a, k) => median(a.map(x => x[k]).filter(fin));
      const ref = Math.max(60, med(all, 'peak'));
      const out = { ...(base || {}), simple: false, trial: true, trialLevel: level, trialN: { 1: by[1].length, '-1': by[-1].length }, trialSign: sign,
        ref: +ref.toFixed(1), refs: { 1: +(F[1].length ? med(F[1], 'peak') : ref).toFixed(1), '-1': +(F[-1].length ? med(F[-1], 'peak') : ref).toFixed(1) } };
      // colpo tipico con la velocità vera al picco, se tutti i colpi la portano (come la calibrazione con i gesti)
      if (all.every(x => fin(x.rawPeak))) out.rawRef = +Math.max(60, med(all, 'rawPeak')).toFixed(1);
      const rises = {}, heads = {}, faceRef = {};
      for (const d of [1, -1]){
        const r = R[d].map(x => x.rise).filter(fin); if (r.length) rises[d] = +median(r).toFixed(3);
        const h = H[d].map(x => x.head).filter(fin); if (h.length) heads[d] = +median(h).toFixed(3);
        // B35a: con il segno girato anche la direzione del piatto è al contrario (signedSwing)
        const f = A[d].map(x => x.heading).filter(fin).map(h => sign*h); if (f.length) faceRef[d] = { heading: +circMedian(f).toFixed(1) };
      }
      if (Object.keys(rises).length) out.rises = rises; else delete out.rises;
      if (Object.keys(heads).length) out.heads = heads; else delete out.heads;
      if (Object.keys(faceRef).length) out.faceRef = faceRef; else delete out.faceRef;
      return out;
    },
  };
}

// Soglie per il telefono dal profilo imparato (messaggio «pf», pagine del telefono dal B28: quelle di prima lo ignorano e
// restano con le soglie del profilo semplice): colpo tipico per verso e soglie d'inizio e di picco come le calcola la
// calibrazione con i gesti dal verso più debole (calibration.js, review, percorso rapido). null senza profilo imparato
// Provato e scartato (banco scripts/audit/scambi-di-prova.mjs, 12 telefoni × 10 colpi): mandare al telefono il colpo
// tipico ridotto a tre quarti, per abbassare la soglia sotto cui un gesto è «debole» (40–50 % del colpo tipico,
// gesture-intent.js). Al gesto impreciso i colpi persi scendevano da 12 a 7 su 120, ma al bambino debole la preparazione
// lenta diventava un secondo colpo (0 → 6 colpi doppi su 120). Resta il colpo tipico vero, come nella calibrazione con i gesti
export function phoneThresholds(profile, noise = 3){
  if (!profile || profile.simple || !profile.refs) return null;
  // per verso mai sopra il colpo tipico di tutti i colpi di prova: con due colpi per verso un colpo tirato forte alzerebbe
  // la soglia di quel verso e i colpi morbidi della partita non partirebbero (banco scambi-di-prova.mjs, gesto impreciso)
  const a = Math.min(profile.refs[1], profile.ref), b = Math.min(profile.refs[-1], profile.ref); if (!(a > 0) || !(b > 0)) return null;
  const base = Math.min(a, b), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), n = Math.max(1, noise || 3);
  return { ref: +profile.ref.toFixed(1), refs: { 1: +a.toFixed(1), '-1': +b.toFixed(1) },
    on: +Math.max(n*4, Math.min(clamp(.22*base, 22, 180), base*.18)).toFixed(1), minPeak: +Math.max(n*5, Math.min(clamp(.36*base, 35, 300), base*.28)).toFixed(1) };
}
