// Smartphone come racchetta: il controller di NATPF Simulator collegato al motore di motore base.
// Il telefono apre la pagina NATPF (site/tennis/racchetta.html, servita sotto /natpf/) e si collega al computer
// in WebRTC (PeerJS) con il QR monouso di NATPF; calibrazione e riconoscimento dei gesti restano quelli di NATPF.
// Qui si traducono soltanto gli eventi NATPF negli eventi del motore base (gli stessi di mouse, webcam e tastiera):
//   sw  → swing { side, shotType, speed, dirX, dirY }      toss → lancio di palla al servizio
//   orientamento del telefono → inclinazione della racchetta virtuale (phoneState del motore base)
// Impugnatura NATPF (dal 23/10): telefono di taglio, come il manico, il palmo sui lati lunghi e il display verso destra o
// sinistra (prima: schermo verso il palmo). Verso del colpo e forma del gesto si misurano rispetto alla gravità e non
// cambiano con la rotazione del telefono attorno al suo lato lungo. Con la presa di prima l'asse lungo del
// telefono (Y) è il manico della racchetta, la normale allo schermo (Z) è la normale del piatto e X corre lungo la
// larghezza dell'ovale. La rotazione integrata dal giroscopio (racket-motion.js, nel riferimento del telefono e
// relativa alla presa di riposo) si scompone quindi così:
//   attorno a X → beccheggio della testa della racchetta (pitch)
//   attorno a Y → apertura/chiusura del piatto, pronazione/supinazione (roll)
//   attorno a Z → testa che oscilla a destra/sinistra nel piano del piatto (yaw)
// Presa orizzontale «il telefono è il piatto» (predefinita in NATPF motore base): telefono in orizzontale nel palmo, display
// verso chi gioca, il dorso guarda la rete come le corde. Il telefono calcola l'angolo del piatto all'impatto
// (face-tracker.js) e lo manda nel colpo: la direzione la decide soprattutto il piatto (natpfSwingToEngine), e la
// racchetta in gioco segue l'orientamento del piatto (racketTiltFromFace).
import { NATPF_BUILD } from '@natpf/tennis/version.js';
import * as THREE from 'three';
import { createPhoneLink, phoneTestSearch } from '@natpf/tennis/link.js';
import { pairingUrl } from '@natpf/tennis/pairing.js';
import { isAppMode, ponteApp } from '@natpf/tennis/app-transport.js';   // B98 TV.1
import { searchConEdizione } from '@natpf/tennis/edizione-telefono.js';
import { edizione, AURA_SHOT_TESTI, linguaGioco, telefonoChiedeNome, anticipoAdattivo, latoDallaPalla, votiSegno, controlloLato } from './natpf_edition.js';
import { telefonoNoto, segnaTelefono, dimenticaTelefono, aggiornaTelefono } from './natpf_telefoni_noti.js';   // B96.8
import { standPairingUrl, isSlot } from '@natpf/tennis/stand-pairing.js';
import { gestureAim } from '@natpf/match/shot-quality.js';
import { lanOrigin } from './natpf_lan.js';
import { VIBRATION } from './natpf_shot_feedback.js';
import { swingPower } from './natpf_skill.js';
import { classifyPhoneShot, aimFromSignals, ENGINE_SHOT, liftBaselineFromProfile, headBaselineFromProfile, resolveLiftBaseline, createLiftModel, createFaceModel, createAimModel, centeredFace, learnSpecials } from './natpf_gestures.js';
import { calReduce, CAL_VIEW_EMPTY } from './natpf_cal_view.js';
import { readHand, readP2Hand, writeP2Hand, normalizeHand } from './natpf_hand.js';
import { strokeIntent, shapeDistinct, strokePower, INTENT } from './natpf_stroke_intent.js';
import { aimFullNow } from './natpf_aim_level.js';
import { weakSwing, livePlan, planOf, anticipoModel } from './natpf_impact.js';
import { SMASH_FROM } from './natpf_stroke_outcome.js';
import { createTrialLearner, readCalMode, phoneThresholds, TRIAL, TRIAL_SIGN, signedSwing, wantOfSide } from './natpf_trial_learn.js';
// B45.1: perché cade il collegamento (motivo finale, cadute di oggi per la riga del pannello dello stand)
import { MOTIVI, motivoFinale, cadutaPrimaDellaPagina, segnaCaduta, chiarisciCaduta } from './natpf_cadute.js';
// B74: interruttore dello staff «Assi del giroscopio» (cfg ax al telefono)
import { axesOn } from './natpf_gyro_axes.js';
// tempo concesso al telefono per tornare «pronto» dopo il profilo da capo chiesto dal gioco (freshPlayer): tre richieste
// del profilo semplice a 700 ms l'una. Oltre, vale la pausa «telefono non pronto» di sempre
export const RESET_GRACE_MS = 2500;
// B45.1: il racconto di una caduta che questo computer non ha visto, se è più vecchio di STORY_MAX_MS (scheda del telefono
// rimasta aperta), non si usa. (B45.2: non c'è più STORY_MATCH_MS, i 20 s entro cui racconto e caduta del computer
// valevano come la stessa: con lo schermo del telefono spento per più di 30 s la stessa caduta si contava due volte.
// Ora vale il collegamento, non il tempo: _onStory)
export const STORY_MAX_MS = 10*60*1000;
// B41.3 (revisione della B41 seconda parte, difetto 1): il pulsante del telefono è uno solo (#next) e passa da un'offerta
// all'altra in pochi millisecondi («Sono pronto» → «Salta ›» degli scambi di prova). Un doppio tocco su «Sono pronto», o il
// tocco del visitatore mentre lo staff clicca «Gioca ›», arrivava a «Salta ›» e gli scambi di prova si saltavano. Ogni
// offerta ha un numero (id) che il telefono rimanda con il tocco (pagine dalla B41.3): un tocco per un'offerta che non c'è
// più non vale. In più graceMs: per così tanto da quando è offerta non vale nessun tocco, anche dalle pagine del telefono
// di prima che non mandano il numero («Salta ›» degli scambi di prova appena offerto, natpf_trial.js)
export const NEXT_TAP = Object.freeze({ graceMs: 1000 });
// Il tocco vale? (funzione pura) offer: { id, at, graceMs } dell'offerta di adesso (null: nessuna); tapId: numero
// rimandato dal telefono (null: pagina di prima); now: adesso (ms). → { ok, why }
export function nextTapVerdict({ offer = null, tapId = null, now = 0 } = {}){
  if (!offer) return { ok: false, why: 'nessuna offerta' };
  if (tapId != null && tapId !== offer.id) return { ok: false, why: 'offerta vecchia' };
  if (now - (offer.at || 0) < (offer.graceMs || 0)) return { ok: false, why: 'troppo presto' };
  return { ok: true, why: '' };
}

const NATPF_BASE = '/natpf/';
// B18 (difetto 10): voto del colpo per il telefono dall'esito del computer (natpf_shot_feedback.shotQuality); senza esito
// dal grade del motore, come prima
// (B86: «AURA SHOT!», il colpo super del generico, al telefono come «Super!»: perfetto)
const PHONE_LABEL = Object.freeze({ Perfetto: 'perfetto', 'Super!': 'perfetto', [AURA_SHOT_TESTI.scritta]: 'perfetto', Anticipo: 'anticipo', Ritardo: 'ritardo', Buono: 'buono' });
export function phoneLabel(quality = null, grade = ''){
  if (quality && PHONE_LABEL[quality.label]) return PHONE_LABEL[quality.label];
  return /PERFECT|POWER/i.test(grade) ? 'perfetto' : /EARLY/i.test(grade) ? 'anticipo' : /LATE/i.test(grade) ? 'ritardo' : 'buono';
}
// perché del colpo per il telefono (riga piccola): il motivo del tempo e, per la palla corta lunga o in rete, la causa se è
// diversa («in ritardo · da troppo lontano»); revisione finale: prima solo il tempo, la causa vera si perdeva
export function phoneWhy(quality = null){
  const w = quality?.why || '', c = quality?.cause || '';
  return w && c && w !== c ? `${w} · ${c}` : w || c;
}
// motivo del punto finito (_awardPoint) in italiano per il telefono: prima arrivava «Out», «Net», «Nice Shot!» in inglese
const POINT_REASON = Object.freeze({ OUT: 'Fuori', NET: 'In rete', 'NICE SHOT!': 'Vincente', POINT: 'Palla non presa', 'POINT WON!': '', 'POINT LOST': '' });
export function pointReason(grade = ''){
  const k = String(grade || '').trim().toUpperCase();
  return k in POINT_REASON ? POINT_REASON[k] : '';
}
const scripts = new Map();
const loadScript = src => scripts.get(src) || scripts.set(src, new Promise((resolve, reject) => {
  const s = document.createElement('script'); s.src = src; s.onload = resolve; s.onerror = () => { scripts.delete(src); reject(new Error(src)); }; document.head.appendChild(s);
})).get(src);

// Pagina del telefono: stessa origine, oppure un'altra in https (?phone=https://…/tennis/racchetta.html o
// VITE_NATPF_PHONE_PAGE) quando il gioco è aperto in http sulla LAN e il telefono ha bisogno di https per i sensori.
// origin: indirizzo di rete del computer quando il gioco è aperto da localhost sul server LAN (natpf_lan.js).
export function phonePageUrl(location = window.location, origin = null){
  const fromQuery = new URLSearchParams(location.search).get('phone');
  const fromEnv = import.meta.env?.VITE_NATPF_PHONE_PAGE;
  return fromQuery || fromEnv || new URL(`${NATPF_BASE}tennis/racchetta.html`, origin || location.origin).href;
}

// B79.7 · parte «?…» dell'indirizzo del QR: quella di sempre (LAN, prove), più «ed=generico» quando il gioco è il
// generico, così la pagina del telefono non dice «NATPF» (site/js/tennis/edizione-telefono.js). In fiera non cambia.
// B98.2: nel generico anche «lg=…» con la lingua del gioco principale: il telefono la segue e non la chiede
export const phoneSearch = (search = phoneTestSearch(), ed = edizione(), lingua = linguaGioco(undefined, ed)) => searchConEdizione(search, ed.id === 'generico', lingua);

// Swing NATPF → swing motore base. dir NATPF: +1 da destra a sinistra (dritto per un destro), -1 da sinistra a destra.
// aim NATPF: -1 sinistra … +1 destra, nel riferimento del giocatore, come dirX del motore base (per P2 motore base specchia già).
export const GRIPS = Object.freeze(['flat', 'upright']);
export const GRIP_STORAGE_KEY = 'natpf-tennis.grip';
// La presa orizzontale («il telefono è il piatto») è stata provata e tolta: scomoda. Resta solo la verticale.
export const normalizeGrip = () => 'upright';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Presa orizzontale: il colpo dall'angolo del piatto all'impatto.
//   yaw (piatto girato a sinistra/destra) → direzione: incrociato o lungolinea
//   pitch aperto → lob (gesto deciso) o palla corta (gesto morbido); chiuso → colpo coperto
//   gesto dal basso verso l'alto → topspin, tagliato dall'alto → slice; forza del gesto → velocità della palla
export const FACE_SHOT = Object.freeze({ open: 18, openSlice: 8, closed: -10, liftSlice: -.3, softDrop: .5 });
export function faceShot(s){
  const f = s.face, lift = Number.isFinite(s.lift) ? s.lift : 0, power = Number.isFinite(s.power) ? s.power : .6;
  if (f.pitch >= FACE_SHOT.open) return power < FACE_SHOT.softDrop ? 'drop' : 'lob';
  if (lift <= FACE_SHOT.liftSlice || (f.pitch >= FACE_SHOT.openSlice && lift < -.1)) return 'slice';
  return 'topspin';
}
// Telefono in verticale (la sola presa in gioco). Il tipo di colpo lo decide la tabella di natpf_gestures.js
// (classifyPhoneShot) da tutti i segnali insieme; la mira viene dal piatto all'impatto (filtro d'orientamento del
// telefono, uguale in LAN e via internet), il tempo del colpo lo misura il motore (latency: dal picco sul telefono a ora).
// La forza mescola il gesto rispetto alla calibrazione e la velocità vera del telefono (peak, °/s).
const SPECIALS_KEY = 'natpf-tennis.specials';
// colpo più vecchio di così all'arrivo (s dal picco sul telefono): consegnato in ritardo dopo un'interruzione della rete
// (il canale recapita tutto insieme quando torna), non si gioca. Di solito arrivano 30–60 ms dopo il picco
export const PHONE_STALE_S = .6;
export const NORMAL_SHOTS = new Set(['topspin', 'flat']);
// salita abituale della testa della racchetta nel verso del colpo (+1/−1), dai gesti della calibrazione
// (profile.rises); null con il profilo semplice («Salta»), senza dati o con il verso 0
export const riseRefOf = (profile, dir) => (profile && !profile.simple && (dir === 1 || dir === -1) && Number.isFinite(profile.rises?.[dir]) ? profile.rises[dir] : null);
// Salita abituale imparata giocando, per verso, quando la calibrazione non la dà («Salta», profili di prima): mediana
// degli ultimi colpi dello scambio in quel verso, pallonetti e schiacciate esclusi, da tre colpi in poi. Senza, chi
// tiene il telefono in verticale con il polso che prona (presa del 19/10) e salta la calibrazione vedeva i dritti
// diventare tagliati per tutta la partita. Come quella della calibrazione sposta le soglie dei colpi speciali solo per
// renderli più difficili (classifyStroke): con molti tagliati voluti i tagliati diventano più difficili, mai più facili.
// 07/11, palle corte: quelle riconosciute dalla forma senza la salita abituale (taglio verticale morbido, o come la
// propria palla corta degli esercizi: intent.byShape) non insegnano niente, come pallonetti e schiacciate (learn). Prima
// la salita abituale le contava (circa −0,88): dopo 4 palle corte e 2 dritti era −0,60 e da lì un tagliato voluto e un
// piatto si leggevano top spin. Quella regola della palla corta non dipende dalla salita abituale, quindi impararla da lì
// non serve a niente e sposta solo le soglie degli altri colpi. Le palle corte «dall'alto in basso» (sotto la soglia del
// tagliato, morbide o corte) restano come i tagliati: senza calibrazione è così che i colpi normali compatti di chi
// prona, letti all'inizio palle corte, diventano colpi normali (escluderle tutte, con 'drop' in skip, lasciava palle
// corte per tutta la partita 31 combinazioni in più su 324 di presa, polso, ampiezza e velocità del telefono simulato)
// 29/10 pomeriggio: anche con la calibrazione, dopo «verified» colpi in quel verso vale quella imparata giocando. Con il
// telefono nel palmo e la punta in avanti la calibrazione dava al rovescio +0,30 e in partita il rovescio normale scendeva
// (mediana −0,45): 15 rovesci su 21 erano tagliati, e i colpi dal basso verso l'alto non arrivavano al pallonetto
export const RISE_LEARN = Object.freeze({ min: 3, verified: 5, keep: 9, skip: Object.freeze(['lob', 'smash']) });
// Colpo tipico di chi gioca (velocità al picco, °/s): la mediana dei colpi dello scambio oltre «from», da «min» colpi in
// poi; prima, il verso più deciso della calibrazione. Dice al motore se un gesto è debole rispetto ai propri colpi
// (natpf_impact.WEAK: preparazione o micro-movimento, che da solo non colpisce in anticipo). Chi gioca con colpetti
// piccoli ha un colpo tipico piccolo
// 07/11 (passaggio di consegne §3.6, verificato con il telefono simulato e le pose del tutorial): il colpo tipico
// imparava da tutti i colpi dello scambio. Le palle corte morbide (≈ 381 °/s contro i 670 del dritto) lo abbassavano:
// dopo 4 palle corte era 381 e il dritto successivo si leggeva colpo piatto (forza 0,69 invece di 0,51; il tagliato 0,59
// invece di 0,40), destro e mancino, calibrazione con il braccio e con l'animazione. Ora, come la salita abituale
// (createRiseModel.learn), non insegnano il colpo tipico pallonetti, schiacciate e i colpi riconosciuti dalla forma
// (byShape: palla corta verticale e morbida, o come il proprio gesto degli esercizi). Le palle corte «dall'alto in basso»
// restano: senza calibrazione possono essere colpi normali compatti letti male, e il colpo tipico che li impara li fa
// tornare colpi normali. Senza la forma (telefoni vecchi) si impara come prima
// B15 (08/11): keep 24 (era 9). Con la mediana degli ultimi 9 colpi chi tirava più forte del solito per cinque colpi
// vedeva il colpo tipico raggiungerlo e la forza tornare a metà (banco colpi.mjs: dieci dritti a 1,5× del proprio colpo,
// forza 0,80 → 0,65 dal sesto, 120 → 114 km/h, 10,9 → 10,3 m); la forza relativa ha senso solo se il riferimento è la
// propria scala di gioco, non gli ultimi colpi. Con 24 serve più di metà finestra al nuovo livello perché il riferimento
// si sposti (una dozzina di colpi forti di fila: allora è davvero il proprio colpo)
export const TYPICAL = Object.freeze({ keep: 24, min: 3, from: 200, skip: Object.freeze(['lob', 'smash']) });
export function createTypicalModel({ keep = TYPICAL.keep, min = TYPICAL.min, from = TYPICAL.from } = {}){
  const h = [];
  return {
    reset(){ h.length = 0; },
    add(peak){ if (Number.isFinite(peak) && peak >= from){ h.push(peak); if (h.length > keep) h.shift(); } },
    // da un colpo letto (strokeIntent): solo i colpi normali
    learn(peak, intent){ if (intent && (intent.byShape || TYPICAL.skip.includes(intent.shot))) return; this.add(peak); },
    get value(){ if (h.length < min) return null; const v = [...h].sort((a, b) => a - b), m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m])/2; },
    // colpi già imparati (picchi), anche meno di min: i primi colpi della partita (powerRefs)
    get seen(){ return h.slice(); },
  };
}
// Primi colpi senza il colpo tipico (B16, riscaldamento facoltativo, decisione dell'utente dell'08/11 sera). Il riscaldamento
// prima della partita (2 dritti, 2 rovesci) insegnava il colpo tipico: senza, i primi tre colpi della partita avevano come
// riferimento la calibrazione, spesso un colpetto (il 23/10 143 °/s contro 670 del dritto): forza letta piena e colpi piatti.
// Banco scripts/audit/riscaldamento.mjs (telefono simulato con il braccio, calibrazione a 0,3–0,6 del proprio colpo): primi
// tre colpi |forza − forza col colpo tipico| 0,20–0,25 senza riscaldamento, 0,00 con. Finché il colpo tipico non c'è, il
// riferimento della calibrazione non sta sotto la mediana dei colpi già fatti né sotto self volte il colpo che si legge (un
// colpo vale al massimo 1/self del riferimento): alza solo i riferimenti troppo bassi, mai li abbassa (una calibrazione
// giusta o decisa resta com'era)
export const BOOT = Object.freeze({ self: .75 });
// riferimento della forza (natpf_stroke_intent.strokeIntent): il colpo tipico imparato giocando, nella stessa misura del
// picco (peak); finché non c'è, quelli della calibrazione (ref sul picco, rawRef sul picco vero), con il pavimento BOOT dei
// colpi già fatti (seen, picchi) e del colpo che si legge (peak)
export function powerRefs(profile, typical = null, { seen = null, peak = null } = {}){
  if (Number.isFinite(typical)) return { ref: typical, rawRef: null };
  const ok = profile && !profile.simple;
  const ref = ok && Number.isFinite(profile.ref) ? profile.ref : null, rawRef = ok && Number.isFinite(profile.rawRef) ? profile.rawRef : null;
  if (!Number.isFinite(ref) || ref <= 0) return { ref, rawRef };
  const prev = (seen || []).filter(Number.isFinite).sort((a, b) => a - b), m = prev.length >> 1;
  const floor = Math.max(prev.length ? (prev.length % 2 ? prev[m] : (prev[m - 1] + prev[m])/2) : 0, Number.isFinite(peak) ? BOOT.self*peak : 0);
  if (!(floor > ref)) return { ref, rawRef };
  return { ref: +floor.toFixed(1), rawRef: Number.isFinite(rawRef) ? +(rawRef*floor/ref).toFixed(1) : null };
}
export const profileTypical = profile => { if (!profile || profile.simple) return null; const v = [profile.refs?.[1], profile.refs?.[-1], profile.ref].filter(x => Number.isFinite(x) && x > 0); return v.length ? Math.max(...v) : null; };
export function createRiseModel({ min = RISE_LEARN.min, keep = RISE_LEARN.keep } = {}){
  const seen = { 1: [], '-1': [] };
  return {
    reset(){ seen[1] = []; seen[-1] = []; },
    add(dir, rise, shot){ if ((dir === 1 || dir === -1) && Number.isFinite(rise) && !RISE_LEARN.skip.includes(shot)){ const h = seen[dir]; h.push(rise); if (h.length > keep) h.shift(); } },
    // da un colpo letto (strokeIntent): non dai colpi riconosciuti dalla forma senza la salita abituale (byShape)
    learn(dir, rise, intent){ if (intent && !intent.byShape) this.add(dir, rise, intent.shot); },
    ref(dir, need = min){ const h = seen[dir]; if (!h || h.length < need) return null; const v = [...h].sort((a, b) => a - b), m = v.length >> 1; return +(v.length % 2 ? v[m] : (v[m - 1] + v[m])/2).toFixed(3); },
  };
}
// salita abituale per il colpo: quella imparata giocando (da RISE_LEARN.verified colpi in quel verso se c'è la
// calibrazione, da min senza), altrimenti quella della calibrazione (o null)
export const habitualRise = (profile, dir, model = null) => { const cal = riseRefOf(profile, dir); return model?.ref(dir, cal == null ? RISE_LEARN.min : RISE_LEARN.verified) ?? cal ?? null; };
// Forma del proprio colpo normale per il confronto con i propri colpi speciali (natpf_stroke_intent.personalSpecial):
// |piano| e forza assoluta (shapePower) dei colpi normali dello scambio (mediana degli ultimi «keep», da «min» in poi;
// prima, un dritto con la forza del colpo della calibrazione, seed, o di un dritto tipico)
export const NORMAL_SHAPE = Object.freeze({ keep: 9, min: 3, plane: .8, power: .4, rise: -.05 });
const median = a => { const v = [...a].sort((x, y) => x - y), m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m])/2; };
export function createShapeModel({ keep = NORMAL_SHAPE.keep, min = NORMAL_SHAPE.min } = {}){
  const h = [];
  let base = NORMAL_SHAPE.power;
  return {
    reset(){ h.length = 0; },
    // forza del proprio colpo normale prima dei colpi della partita: quella del colpo della calibrazione
    seed(power){ base = Number.isFinite(power) ? power : NORMAL_SHAPE.power; },
    add(plane, power){ if (Number.isFinite(plane) && Number.isFinite(power)){ h.push({ plane: Math.abs(plane), power }); if (h.length > keep) h.shift(); } },
    get value(){ return h.length < min ? { plane: NORMAL_SHAPE.plane, power: base } : { plane: +median(h.map(x => x.plane)).toFixed(3), power: +median(h.map(x => x.power)).toFixed(3) }; },
  };
}
// forza assoluta del colpo della calibrazione (picco vero, se c'è): il colpo normale prima dei colpi della partita
export const profileShapePower = profile => (profile && !profile.simple && (Number.isFinite(profile.rawRef) || Number.isFinite(profile.ref)) ? +strokePower(Number.isFinite(profile.rawRef) ? profile.rawRef : profile.ref).toFixed(3) : null);
// Il colpo insegna i riferimenti del colpo normale (forma, colpo tipico, salita, piatto, mira)? Solo un colpo normale dello
// scambio, e mai un gesto fatto a richiesta negli esercizi del pallonetto e della palla corta (expect). Prima i primi gesti
// degli esercizi, letti «normali» prima che il gioco li avesse imparati, finivano nel colpo normale: in partita il colpo
// normale diventava la propria palla corta e la palla corta si leggeva come un dritto
export const teachesNormal = (ev, { rally = true, expect = null } = {}) => !!rally && !expect && !!ev?.natpf && NORMAL_SHOTS.has(ev.natpf.shot) && !weakSwing(ev);
// B71 · un colpo di prova per gli scambi di prova (natpf_trial_learn, mark): conta ogni colpo dello scambio non debole per
// il gioco (anche tagliati, pallonetti, palle corte: prima solo top spin e piatto, e metà dei visitatori della fiera restava
// «none»); normal per il verso verticale del piatto; rise: insegna la salita abituale come in partita (createRiseModel.learn:
// non pallonetti, schiacciate e palle corte riconosciute dalla forma)
export function trialMark(ev, { rally = true, expect = null } = {}){
  const N = ev?.natpf, I = N?.intent, counts = !!rally && !expect && !!N && !weakSwing(ev);
  return { counts, normal: teachesNormal(ev, { rally, expect }), shot: typeof N?.shot === 'string' ? N.shot : null,
    rise: counts && !!I && !I.byShape && !RISE_LEARN.skip.includes(I.shot) };
}
// B71 · verso del gesto incerto (modalità fiera): confidenza del verso bassa (vc dal telefono, swing-detect.simpleVerse),
// gesto trattenuto come preparazione e poi giocato (hd), o colpo arrivato late s o più dopo il picco. Nei registri del
// 18-19/11 i colpi arrivati 150 ms o più dopo il picco erano dalla parte sbagliata della palla nel 73% dei casi (120 su 164)
export const VERSE_FAIR = Object.freeze({ conf: .35, hold: 20, late: .15 });
export function verseUnsure(s, arrive = null){
  if (!s) return false;
  if (Number.isFinite(s.dirConf) && s.dirConf < VERSE_FAIR.conf) return true;
  if (Number.isFinite(s.holdMs) && s.holdMs >= VERSE_FAIR.hold) return true;
  return Number.isFinite(arrive) && arrive >= VERSE_FAIR.late;
}
// prototipi del proprio pallonetto e della propria palla corta dai gesti degli esercizi (mediana degli ultimi 6): { lob, drop }
export function learnShapeSpecials(samples = {}){
  const out = {};
  for (const k of ['lob', 'drop']){
    const a = (samples[k] || []).filter(x => Number.isFinite(x?.rise) && Number.isFinite(x?.plane) && Number.isFinite(x?.power));
    if (a.length) out[k] = { rise: +median(a.map(x => x.rise)).toFixed(3), plane: +median(a.map(x => Math.abs(x.plane))).toFixed(3), power: +median(a.map(x => x.power)).toFixed(3), n: a.length };
  }
  return out;
}
// prototipi per strokeIntent: il colpo normale nel verso del colpo (salita abituale; per i gesti verticali quella del
// dritto) e i colpi speciali imparati
export function ownShapes(own, { rise = null, forehandRise = null, normal = null } = {}){
  if (!own?.lob && !own?.drop) return null;
  const r = Number.isFinite(rise) ? rise : Number.isFinite(forehandRise) ? forehandRise : NORMAL_SHAPE.rise;
  return { normal: { rise: r, ...(normal || { plane: NORMAL_SHAPE.plane, power: NORMAL_SHAPE.power }) }, lob: own.lob || null, drop: own.drop || null };
}
const finiteOr = (v, d = 0) => (Number.isFinite(v) ? v : d);
// ritardo dello schermo (ms) salvato su questo computer: 0 finché non lo si misura (pannello della diagnostica)
// B56 (16/11/2026, decisione dell'utente «Prima l'anticipo»): nel registro della fiera di Torino (587 partite, 10.690 colpi)
// l'84–91 % dei colpi del telefono è in anticipo, di circa 120 ms a ogni velocità della palla tra 30 e 75 km/h, su tutte le
// postazioni e le versioni (docs/b36/misure-torino.md §3): «Perfetto» solo in un colpo su quattro, e il tempo decide il 72–77 %
// della direzione. In modalità fiera (prodotto FIERA) il gesto del telefono vale come fatto ANTICIPATION_S più tardi: il
// centro della finestra torna dove colpiscono le persone. Da rimisurare con il registro della giornata dopo.
export const ANTICIPATION_S = .1;
// audit per il lancio (rilievo 2): scritta della rete di sicurezza in partita (NatpfPhoneRacket._controlloLato)
export const LATO_INVERTITO = 'Ho invertito dritto e rovescio';
export const anticipationFor = engine => (engine?.natpfUi?.fiera?.on ? ANTICIPATION_S : 0);
// B71 (revisione): in modalità fiera il ritardo dello schermo salvato non si somma (natpfSwingToEngine): lo dicono il pannello
// della diagnostica, il messaggio dopo «Salva» e il risultato della prova del ritardo (natpf_diag, natpf_lag_test)
export const LAG_FAIR_NOTE = `In modalità fiera il ritardo salvato non si somma: la correzione della fiera (${Math.round(ANTICIPATION_S*1000)} ms) lo comprende già. Serve fuori dalla fiera.`;
export const DISPLAY_LAG_KEY = 'natpf.displayLagMs';
export function readDisplayLagMs(){ try { const v = +localStorage.getItem(DISPLAY_LAG_KEY); return Number.isFinite(v) ? Math.max(0, Math.min(200, Math.round(v))) : 0; } catch { return 0; } }
export function writeDisplayLagMs(ms){ const v = Math.max(0, Math.min(200, Math.round(+ms || 0))); try { localStorage.setItem(DISPLAY_LAG_KEY, String(v)); } catch {} return v; }
function readSpecials(key = SPECIALS_KEY){ try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch { return {}; } }
function writeSpecials(v, key = SPECIALS_KEY){ try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }
// displayLag (s): ritardo dello schermo misurato (impostazione della diagnostica, 0 se non misurato). Chi gioca colpisce
// la palla che vede: con uno schermo in ritardo ogni colpo risulterebbe in ritardo di altrettanto
// own: prototipi dei propri gesti per i telefoni con la forma (ownShapes); personal: soglie personali della tabella di prima
// aimFull: gradi della mira piena (sensibilità della mira, AIM_FULL); null = la base (17°). Torna in natpf.aimFull con
// l'intenzione, per la diagnostica
// anticipation (s, B56): anticipo medio dei visitatori da togliere (modalità fiera): il gesto vale come fatto così più tardi
// axesFixed (B77): il telefono riordina gli assi del giroscopio (Android con «Corretti»): regola «pallonetto da gesto forte»
// di natpf_stroke_intent.classifyStroke; false (di base) = la lettura di prima
export function natpfSwingToEngine(s, { hand = 'right', grip = null, liftBaseline = 0, headBaseline = 0, faceCenter = null, aimModel = null, personal = null, own = null, now = null, prep = null, prepCapable = false, ballHigh = false, anticipation = 0, displayLag = 0, ref = null, rawRef = null, riseRef = null, aimFull = null, axesFixed = false, latMax = .3 } = {}){
  const flat = !!s.face && Number.isFinite(s.face.yaw) && (s.grip === 'flat' || grip === 'flat');
  if (flat) return faceSwingToEngine(s, { hand });
  const dirX = Math.max(-1, Math.min(1, gestureAim(s)));
  const forehandDir = hand === 'left' ? -1 : 1;
  // preparazione nel verso opposto poco prima del colpo (0,08…1 s): colpo preparato; dà il lato anche senza calibrazione
  const pr = prep && Number.isFinite(prep.at) && Number.isFinite(s.at) && s.at - prep.at >= .08 && s.at - prep.at <= 1 && (!s.dir || prep.dir === -s.dir) ? prep : null;
  const strokeDir = s.dir || (pr ? -pr.dir : 0);
  const side = strokeDir === forehandDir ? 'forehand' : strokeDir === -forehandDir ? 'backhand' : null;
  const lift = Number.isFinite(s.lift) ? s.lift : 0;
  // la preparazione carica il colpo: un poco più di forza
  const power = clamp(swingPower(Number.isFinite(s.power) ? s.power : .6, Number.isFinite(s.peak) ? s.peak : null) + (pr ? .07*clamp((pr.angle || 30)/50, .3, 1) : 0), 0, 1);
  // forza (0…1) → velocità del motore base (0,8…1,65); un colpo deciso diventa un colpo potente
  const speed = .8 + power*.85;
  // piatto rispetto al proprio colpo abituale in partita (se ci sono abbastanza colpi), altrimenti come dal telefono
  const face = s.face && Number.isFinite(s.face.yaw) ? centeredFace(s.face, faceCenter) : null;
  // colpo scelto a mano sul telefono (gioco con i tocchi: nessun dato dei sensori nel messaggio) → vale la scelta
  const chosen = !Number.isFinite(s.peak) && !face ? (s.drop ? 'drop' : s.lob ? 'lob' : s.slice ? 'slice' : null) : null;
  // verso verticale del piatto che colpisce: il telefono lo misura sul dorso (−z); nel dritto colpisce il palmo, cioè
  // lo schermo (+z), quindi il segno si inverte (anche nel gesto verticale, fatto con il palmo in avanti)
  const head = Number.isFinite(s.head) ? +(s.head*(strokeDir === -forehandDir ? 1 : -1)).toFixed(3) : null;
  // mira dalla direzione assoluta del piatto (telefoni aggiornati); senza, come prima dalla rotazione durante il colpo
  const heading = aimModel && Number.isFinite(s.heading) ? aimModel.aim(s.dir || 0, s.heading) : null;
  // telefoni con la forma del colpo (stroke-shape.js): intenzione dalla forma (natpf_stroke_intent.js), deterministica;
  // il motore aggiunge tempo ed esecuzione all'impatto (natpf_stroke_outcome.js). Senza forma, la tabella di prima.
  const intent = chosen ? null : strokeIntent(s, { ref, rawRef, ballHigh, headingDev: heading?.dev ?? null, riseRef, personal: own, aimFull, axesFixed });
  const cls = chosen ? { shot: chosen, why: ['scelto sul telefono'] } : intent ? { shot: intent.shot, conf: intent.conf, why: intent.why } : classifyPhoneShot({ dir: s.dir || 0, vert: s.vert || null, lift, liftBaseline, head, headBaseline, personal, facePitch: face ? face.pitch : null, power, speed: Number.isFinite(s.speed) ? s.speed : null, ballHigh });
  const shot = cls.shot;
  const faceAim = heading ? heading.aim : face ? face.aim : null, faceUnreliable = heading ? heading.aim == null : !!face && !Number.isFinite(face.aim);
  const aimed = aimFromSignals({ faceAim, faceUnreliable, twist: s.twist, aim: s.aim, dir: s.dir || 0 });
  // (B56: con la correzione dell'anticipo la latenza può scendere sotto zero fino a −0,15 s, il limite di eventLatency: il
  // gesto vale come fatto dopo l'arrivo del messaggio; senza, come prima)
  // B71 (registri del 18 e 19/11, docs/b71/registro-tempo.md): in fiera il ritardo dello schermo non si somma. La correzione
  // del B56 è misurata sui colpi veri allo stand, cioè guardando lo schermo dello stand: il suo ritardo c'è già dentro
  // (nei due giorni, con il ritardo dello schermo a 0, i colpi forti hanno la mediana a +26 ms). Sommarlo spostava ogni gesto
  // di altrettanto verso l'anticipo (con 80 ms salvati, i colpi forti a circa +106 ms). Fuori dalla fiera come prima
  const ant = clamp(finiteOr(anticipation), 0, .15), lag = ant ? 0 : clamp(finiteOr(displayLag), 0, .2);
  // (audit per il lancio: a casa latMax = PHONE_STALE_S, così un colpo arrivato 0,3–0,6 s dopo il gesto vale con il suo
  // tempo vero, come lo accetta _onSwing; prima si tagliava a 0,3 s e il gesto era giudicato fino a 0,3 s più tardi del
  // vero. lm nell'evento dice al motore il limite, natpf_skill.eventLatency; fuori casa niente lm e tutto come prima)
  const lm = clamp(finiteOr(latMax, .3), .3, PHONE_STALE_S);
  const latency = Number.isFinite(s.at) && Number.isFinite(now) ? clamp(now - s.at + lag - ant, ant ? -.15 : 0, lm) : .06 - ant;
  const rel = lift - resolveLiftBaseline(liftBaseline, s.dir || 0).base;
  const engineSpeed = intent ? .8 + intent.power*.85 : shot === 'drop' ? Math.min(speed, .9) : shot === 'flat' ? Math.max(speed, 1.32) : speed;
  return { source: 'natpf-phone', side, shotType: ENGINE_SHOT[shot], speed: engineSpeed, dirX,
    dirY: shot === 'lob' ? -.85 : shot === 'slice' || shot === 'drop' ? .3 : shot === 'smash' ? .5 : -.45 + clamp(rel, -.5, .5)*.2, timing: null,
    natpf: { aim: 'swing', shot, head, v: cls.v ?? null, move: cls.move ?? null, conf: cls.conf ?? null, speed: Number.isFinite(s.speed) ? s.speed : null, wrist: +aimed.aim.toFixed(3), aimSource: aimed.source, power: +power.toFixed(3), latency: +latency.toFixed(3), hand,
      // (B71: ant, la correzione tolta dalla latenza, solo in fiera: il motore allarga di altrettanto il limite in ritardo, natpf_impact.eventAnticipation)
      ...(ant ? { ant: +ant.toFixed(3) } : {}),
      ...(lm > .3 ? { lm } : {}),
      aimDev: heading ? heading.dev : null, why: cls.why, prep: pr ? { lead: +(s.at - pr.at).toFixed(3), amount: clamp((pr.angle || 30)/50, .3, 1) } : null, prepCapable: !!prepCapable,
      ...(intent ? { intent, peak: Number.isFinite(s.peak) ? s.peak : null, aimFull: Number.isFinite(aimFull) ? aimFull : INTENT.faceDead + INTENT.faceSpan } : {}) } };
}
function faceSwingToEngine(s, { hand = 'right' } = {}){
  const f = s.face, lift = Number.isFinite(s.lift) ? s.lift : 0, power = Number.isFinite(s.power) ? s.power : .6;
  const forehandDir = hand === 'left' ? -1 : 1;
  const side = s.dir === forehandDir ? 'forehand' : s.dir === -forehandDir ? 'backhand' : null;
  // la mira viene dal piatto (yaw rispetto alla posa «pronto»), un poco anche dal gesto
  const faceAim = Number.isFinite(f.aim) ? f.aim : clamp(f.yaw/30, -1, 1);
  const dirX = clamp(faceAim*.88 + gestureAim(s)*.12, -1, 1);
  const shot = faceShot(s);
  const speed = .8 + clamp((power - .3)/.7, 0, 1)*.85;
  const closed = f.pitch <= FACE_SHOT.closed;
  return {
    source: 'natpf-phone', side, shotType: shot === 'drop' ? 'slice' : shot, speed: shot === 'drop' ? Math.min(speed, .9) : speed, dirX,
    dirY: shot === 'lob' ? -.85 : shot === 'slice' || shot === 'drop' ? .3 : -.45 + lift*.2 - (closed ? .1 : 0), timing: null,
    natpf: { aim: 'face', shot, face: { yaw: f.yaw, pitch: f.pitch, roll: f.roll || 0 } },
  };
}
// Orientamento del piatto → inclinazione della racchetta del motore base (gradi, come phoneState.orientation):
// piatto girato → oscillazione della testa (yaw), aperto/chiuso → apertura del piatto (roll), rotazione → beccheggio.
export function racketTiltFromFace(face){
  if (!face || !Number.isFinite(face.yaw)) return null;
  return { pitch: clamp((face.roll || 0)*.5, -40, 40), roll: clamp(face.pitch || 0, -45, 45), yaw: clamp(face.yaw, -50, 50) };
}

// Audit per il lancio (solo casa): via internet un buco di 300 ms nei dati del piatto faceva tornare la racchetta al
// centro e poi saltare di nuovo dov'era. Qui l'ultima inclinazione buona resta per TILT_HOLD.holdMs e poi rientra al
// centro in modo continuo in TILT_HOLD.easeMs. In fiera (stessa rete) resta il ritorno immediato di prima.
export const TILT_HOLD = Object.freeze({ holdMs: 1000, easeMs: 400 });
const TILT_ZERO = Object.freeze({ pitch: 0, roll: 0, yaw: 0 });
export function tiltTenuto(last, ageMs, { holdMs = TILT_HOLD.holdMs, easeMs = TILT_HOLD.easeMs } = {}){
  if (!last || !Number.isFinite(ageMs) || ageMs < 0) return { ...TILT_ZERO };
  if (ageMs <= holdMs) return { pitch: last.pitch, roll: last.roll, yaw: last.yaw };
  const u = Math.min(1, (ageMs - holdMs)/Math.max(1, easeMs)), k = 1 - u*u*(3 - 2*u);
  return { pitch: last.pitch*k + 0, roll: last.roll*k + 0, yaw: last.yaw*k + 0 };   // + 0: mai «-0»
}
// Audit per il lancio (solo casa): il tocco del lancio consegnato tardi (rete ferma e poi ripartita) alzava la palla
// quando chi gioca non se lo aspettava più. Come per i colpi: oltre PHONE_STALE_S non vale.
export const tossVecchio = (t, nowS, casa) => !!casa && Number.isFinite(t?.at) && Number.isFinite(nowS) && nowS - t.at > PHONE_STALE_S;

const euler = new THREE.Euler(), quat = new THREE.Quaternion(), identity = new THREE.Quaternion();
// Come character.js di NATPF: la rotazione integrata è solo presentazione e deriva nel tempo, quindi se ne
// mostra una parte limitata (al massimo ~0,7 rad), pesata dall'affidabilità del campione.
export function racketTiltFromRotation(rotation, confidence = 1){
  if (!rotation || rotation.length !== 4 || !rotation.every(Number.isFinite)) return null;
  quat.fromArray(rotation).normalize();
  const angle = 2*Math.acos(Math.min(1, Math.abs(quat.w))), c = Math.max(0, Math.min(1, Number.isFinite(confidence) ? confidence : 1));
  quat.slerp(identity, 1 - (angle > .001 ? Math.min(.55, .7/angle) : .55)*c);
  euler.setFromQuaternion(quat, 'ZXY');
  const deg = THREE.MathUtils.RAD2DEG;
  return { pitch: euler.x*deg, roll: euler.y*deg, yaw: euler.z*deg };
}

// Le funzioni qui sotto guardano la partita dal lato di chi tiene il telefono: role 'p1' (player) o 'p2' (opponent),
// predefinito il ruolo di questo computer. Nello split screen (natpf_split.js) il secondo telefono è il P2 locale.
const mineOf = (engine, role = engine.playerRole) => (role === 'p2' ? 'opponent' : 'player');
const actorOf = (engine, role = engine.playerRole) => (role === 'p2' ? engine.opponent : engine.player);
// Fase di gioco mandata al telefono: decide se e come il telefono riconosce i gesti (vedi racchetta.js).
function readGrip(){ try { return globalThis.localStorage?.getItem(GRIP_STORAGE_KEY); } catch { return null; } }
function writeGrip(g){ try { globalThis.localStorage?.setItem(GRIP_STORAGE_KEY, g); } catch {} }

export function phoneGamePhase(engine, role = engine.playerRole){
  const local = mineOf(engine, role);
  switch (engine.phase){
    case 'SERVE_STANCE': return engine.score.server === local ? 'serve' : 'play';
    case 'SERVE_TOSS': return engine.score.server === local ? 'toss' : 'play';
    case 'RALLY': case 'POINT_OVER': return engine.autoPlayMode ? 'menu' : 'play';
    case 'MATCH_OVER': return 'over';
    // B45.1 (revisione del B46, punto 4): la moviola a metà partita (natpf_replay.js) è una pausa, non il menu: con 'menu'
    // i tocchi sullo schermo votavano ancora il segno dei sensori (phone-screen.tapVotesSign) con il telefono in mano come
    // una racchetta. 'pause' non vota e non riconosce colpi, come 'menu'
    case 'REPLAY': return engine.autoPlayMode ? 'menu' : 'pause';
    default: return 'menu';
  }
}
// B51: i telefoni in campo (o attesi dal conto) restano protetti finché il gioco non torna al menu.
export function phoneTouchRequested({ phase, inUse, countdown, enabled = true, autoPlay = false } = {}){
  return enabled && !autoPlay && (countdown || (inUse && ['serve', 'toss', 'play', 'pause'].includes(phase)));
}
// testo per il telefono in pausa per la moviola (riga sotto «Partita in pausa»; le pagine di prima lo ignorano)
export const REPLAY_NOTE = 'Moviola del punto: guarda il computer, si riprende da solo.';

// Palla da schiacciata: alta sopra la testa del giocatore locale, o in arrivo e ancora in salita sopra i 2 m
// Palla alta per chi gioca qui: alta E vicina (entro 6 m). Prima contava solo l'altezza: a metà volo la palla è sempre
// alta e un dritto anticipato con la mano che scende diventava una schiacciata (nelle registrazioni succedeva).
// Palla alta all'impatto (zona della schiacciata, natpf_stroke_outcome.SMASH_FROM): dal piano d'intercetto in corso,
// che sa dove si colpirà (29/10 pomeriggio: con la sola posizione di adesso un gesto arrivato con la palla ancora
// lontana non era «palla alta»); senza piano, dalla palla vicina come prima
// B18 (D7, decisione dell'utente del 31/10: in risposta schiacciata solo se voluta): in risposta al servizio
// (rallyStrokeCount ≤ 1) la palla è «alta» solo molto sopra la testa (SMASH_FROM.always, 2,3 m). La risposta si prende
// fino a 1,72 m (natpf_impact.PLAN.returnTop), sopra SMASH_FROM.gesture: prima ogni risposta al servizio vero della CPU era
// «palla alta» (60 su 60) e tagliati e pallonetti del tutorial diventavano schiacciate a circa 180 km/h
// Revisione: le palle del lanciapalle (natpf_training: rallyStrokeCount 1 anche loro) non sono risposte al servizio
// (ball.natpfFeed, tolto al servizio della partita): l'esercizio «Schiacciata» resta com'era
export const isServeReturn = b => { const n = Number(b?.rallyStrokeCount); return Number.isFinite(n) && n <= 1 && !b?.natpfFeed; };
export function ballIsHigh(engine, role = engine.playerRole){
  const b = engine.ball; if (!b || !b.inPlay) return false;
  const me = actorOf(engine, role), plan = me ? livePlan(engine, me) : null, ret = isServeReturn(b);
  if (plan && plan.kind !== 'letgo' && Number.isFinite(plan.contact?.y))
    return ret ? plan.contact.y >= SMASH_FROM.always : plan.kind === 'smash' || plan.contact.y >= SMASH_FROM.gesture;
  if (me?.pos && Number.isFinite(b.pos?.z) && Math.abs(b.pos.z - me.pos.z) > 6) return false;
  if (ret) return b.pos.y >= SMASH_FROM.always;
  return b.pos.y > 1.7 || (b.pos.y > 1.2 && b.targetLanding && Math.abs(b.vel.y) < 2 && b.pos.y > 1.5);
}
// Audit per il lancio (docs/audit-lancio, rete N4): a casa, quando la strada scelta con il telefono passa da un server di
// inoltro (TURN: reti che bloccano il collegamento diretto, telefono con i dati mobili), chi gioca lo sa una volta per
// sessione, con il rimedio. Prima lo vedeva solo la diagnostica (Maiusc+D, riga «strada»). Fiera e stand: niente.
export const AVVISO_INOLTRO = 'Il telefono passa da un server di inoltro: i colpi possono arrivare con un po\u2019 di ritardo. Per un collegamento più diretto, metti telefono e computer sulla stessa rete Wi-Fi.';
export const avvisoInoltro = (route, { casa = false, giaDetto = false } = {}) => (casa && !giaDetto && route?.turn === true ? AVVISO_INOLTRO : null);
export function ballMovingAway(engine, role = engine.playerRole){
  const b = engine.ball, mine = mineOf(engine, role);
  return engine.phase === 'RALLY' && !!b?.inPlay && b.lastHitter === mine;
}
// Lato del colpo dal verso del gesto (+1 da destra a sinistra = dritto del destro)
export const strokeSide = (dir, hand = 'right') => { const fh = hand === 'left' ? -1 : 1; return dir === fh ? 'forehand' : dir === -fh ? 'backhand' : null; };
// Verso del colpo atteso per il giocatore locale: la palla arriva verso di lui e cade alla sua destra o sinistra.
// 0 quando la palla non arriva o è al centro (lì non si trattiene nessun gesto).
// palla «diretta»: entro 0,6 m dal corpo si gioca sia di dritto sia di rovescio, il telefono non deve aspettarsi un
// verso (prima bastavano 0,25 m: il rovescio su una palla appena a destra veniva trattenuto come preparazione)
export const BODY_ZONE = .6;
function ballRel(engine, role = engine.playerRole){
  const b = engine.ball, p2 = role === 'p2', me = actorOf(engine, role);
  if (!b || !me) return null;
  const x = Number.isFinite(b.targetLanding?.x) ? b.targetLanding.x : b.pos.x;
  return (x - me.pos.x)*(p2 ? -1 : 1);                                         // + alla sua destra
}
// lato del colpo dalla posizione della palla, per i gesti senza verso orizzontale (verticali): prima lo decideva la
// mira nel motore, e un colpo mirato verso sinistra diventava sempre un dritto
export function sideFromBall(engine, hand = 'right', role = engine.playerRole){
  const rel = ballRel(engine, role);
  if (rel == null) return null;
  return (rel >= 0) !== (hand === 'left') ? 'forehand' : 'backhand';
}
// Palla alta o piano della schiacciata (ballIsHigh): 0. La schiacciata si fa dall'alto, di dritto o di rovescio, e il
// lato della palla non dice il verso del gesto: diagnostica 20261030-142438 n. 124, una schiacciata di rovescio con la
// palla dal lato del dritto è stata trattenuta 300 ms sul telefono come preparazione e colpita lontano dalla racchetta
// Chi gioca è a rete (B17.4): entro NET_Z.in m dalla rete durante lo scambio; una volta a rete ci resta fino a NET_Z.out
// (isteresi). Stessa soglia di «net» dell'esito del colpo (game_engine._natpfRacketShot: |z| < 5)
export const NET_Z = Object.freeze({ in: 5, out: 5.6 });
export function atNet(engine, role = engine.playerRole, was = false){
  const me = actorOf(engine, role), z = Math.abs(Number(me?.pos?.z));
  if (!Number.isFinite(z) || engine.phase !== 'RALLY') return false;
  return z < (was ? NET_Z.out : NET_Z.in);
}
// B28, scambi di prova: lato della palla per chi gioca adesso, +1 alla sua destra, −1 alla sua sinistra, 0 se non si sa
// (uguale per destri e mancini: è il verso del gesto che ci si aspetta). Dal piano d'intercetto in corso, che decide da
// che parte della palla si mette il personaggio (natpf_impact: a 0,72 m, dal lato plan.side) ed è quello che chi gioca
// vede; senza piano, dalla posizione della palla (oltre 0,3 m di lato)
// since: istante del motore (elapsedTime) in cui è partita questa palla (scambi di prova: trialBall). Il piano fatto da
// allora è quello di questa palla anche quando, vicino all'impatto, non «combacia» più con la traccia prevista (livePlan:
// nello stesso schermo, nel browser, il piano del Player 2 non combaciava più 0,2 s prima del colpo e il lato tornava 0)
export function ballSideNow(engine, role = engine.playerRole, since = null){
  const me = actorOf(engine, role), b = engine.ball;
  if (!me?.pos || !b) return 0;
  const any = planOf(engine, me), plan = any && Number.isFinite(since) && any.at >= since - .05 && engine.elapsedTime - any.at < 4 ? any : livePlan(engine, me);
  if (plan && plan.kind !== 'letgo' && plan.side) return plan.side*(Math.sign(me.pos.z) || 1) >= 0 ? 1 : -1;
  const rel = ballRel(engine, role);
  return rel == null || Math.abs(rel) < .3 ? 0 : rel > 0 ? 1 : -1;
}
// B71: lato del colpo dalla palla per chi gioca (verso del gesto incerto, modalità fiera): dal verso atteso (la palla
// arriva da quella parte, oltre BODY_ZONE: src 'a') o, senza, dal piano d'intercetto o dalla posizione della palla
// (ballSideNow, oltre 0,3 m: src 'p'). null se la palla non dice niente (al centro, alta, non in arrivo)
export function ballSide(engine, hand = 'right', role = engine.playerRole){
  const ex = expectedStrokeDir(engine, hand, role);
  if (ex) return { side: strokeSide(ex, hand), src: 'a' };
  const bs = ballSideNow(engine, role);
  return bs ? { side: (bs === 1) !== (hand === 'left') ? 'forehand' : 'backhand', src: 'p' } : null;
}
export function expectedStrokeDir(engine, hand = 'right', role = engine.playerRole){
  const b = engine.ball, p2 = role === 'p2', me = actorOf(engine, role);
  if (!b || !me || !b.inPlay || engine.phase !== 'RALLY' || b.lastHitter === (p2 ? 'opponent' : 'player')) return 0;
  const toward = p2 ? b.vel.z < -.5 : b.vel.z > .5;
  if (!toward || ballIsHigh(engine, role)) return 0;
  const rel = ballRel(engine, role);
  if (Math.abs(rel) < BODY_ZONE) return 0;
  const fh = hand === 'left' ? -1 : 1;                                        // verso del dritto
  return (rel > 0) !== (hand === 'left') ? fh : -fh;
}

export class NatpfPhoneRacket {
  // role: null = il giocatore di questo computer (P1, o P2 sul computer del Player 2); 'p2' = Player 2 locale dello
  // split screen (secondo telefono sullo stesso computer): i suoi colpi vanno all'avversario come quelli del P2 in rete,
  // e mano e gesti imparati si salvano a parte (chiavi con «.p2»)
  constructor(engine, { role = null } = {}){
    this.engine = engine;
    this.fixedRole = role === 'p2' ? 'p2' : null;
    this.keySuffix = this.fixedRole ? '.p2' : '';
    this.link = null;
    // mano di chi gioca: una sola, quella del gioco (NatpfHand, salvata sul computer). Va al telefono con la configurazione
    // e la calibrazione non la cambia più (nella sessione del 22/10 il telefono era «mancino» e il gioco «destro»)
    this.hand = this.fixedRole ? readP2Hand() : readHand();
    this.grip = normalizeGrip(readGrip());
    this.gripSent = false;
    this.listeners = new Set();
    this.swingListeners = new Set();
    this.rawListeners = new Set();
    this.dropListeners = new Set();       // colpi arrivati con il telefono non ancora pronto (solo diagnostica)
    // diagnostica dal telefono: gesti scartati sul telefono (scartato), preparazioni (prep), segno «qui è successo un
    // problema» (segno) e telefono/browser (dispositivo, l'ultimo resta in device per chi inizia a registrare dopo)
    this.diagListeners = new Set();
    // B66: ogni stato del telefono (messaggio «st», uno al secondo e a ogni cambio) per il registro dello stand: misure dei
    // sensori, del blocco dei tocchi e dall'app (registro/registro_misure.js). Solo lettura
    this.stateListeners = new Set();
    this.device = null;
    this.displayLagMs = readDisplayLagMs(); // ritardo dello schermo misurato (0 finché non lo si misura)
    this.liftBaseline = 0;               // verso verticale abituale (calibrazione, per verso del colpo): lob e tagliato si leggono rispetto a questo
    this.liftModel = createLiftModel();  // … poi si adatta ai colpi veri della partita
    this.faceModel = createFaceModel();  // piatto abituale per verso del colpo (mira = scarto da questo)
    this.aimModel = createAimModel();    // direzione abituale del piatto all'impatto (mira dei telefoni aggiornati)
    this.headModel = createLiftModel(0); // verso verticale abituale del piatto che colpisce, per verso del colpo
    this.riseModel = createRiseModel();  // salita abituale imparata giocando, se la calibrazione non la dà
    this.typicalModel = createTypicalModel(); // colpo tipico imparato giocando (gesti deboli: natpf_impact.WEAK)
    // pallonetto e palla corta di chi gioca, imparati negli esercizi del riscaldamento (si azzerano con una nuova calibrazione)
    this.specialSamples = readSpecials(SPECIALS_KEY + this.keySuffix); this.personal = learnSpecials(this.specialSamples);
    // … e con la forma del colpo (telefoni di oggi): prototipi dei propri gesti, confrontati con il proprio colpo normale
    // (in «forma», con la forza assoluta del gesto: gli esempi di prima, con la forza relativa, non si usano)
    this.shapeModel = createShapeModel(); this.ownShape = learnShapeSpecials(this.specialSamples.forma);
    // gesto speciale chiesto in questo momento («lob», «drop» o null): lo dice l'allenamento (natpf_training.js)
    this.expectSpecial = null;
    this.calListeners = new Set();
    // tutorial prima della calibrazione (richiesta del 04/11): tutWait = il computer chiede al telefono di aspettare
    // «Tutto chiaro, ho capito»; tutProgress = avanzamento della modale mandato al telefono (tp); tutAnswer = risposta
    // del telefono «so aspettare» (tut w) in questo abbinamento, da cui tutSupported e tutV2 (getter qui sotto)
    this.tutWait = false; this.tutAnswer = null; this.tutProgress = null;
    this.tutListeners = new Set(); this.tutNavListeners = new Set();
    // «Rivincita» toccata sul telefono a fine partita (stesso schermo, B20): la decide natpf_split_ui
    this.rematchListeners = new Set();
    // B28, niente blocchi: «Avanti ›» sul telefono. Dove il gioco chiede un gesto (esercizi dell'Allenamento e del
    // riscaldamento, scambi di prova) il computer offre al telefono un pulsante per andare avanti senza farlo (messaggio
    // nx: on, lb = scritta); il tocco torna come «next» (onNext). Le pagine del telefono di prima ignorano il messaggio
    this.nextListeners = new Set(); this.nextOffer = null; this.nextSent = '';
    // B41.3: numero dell'offerta di adesso (nextId; nextSeq il contatore, da un punto a caso: un tocco rimasto da prima di
    // un ricaricamento del gioco non trova lo stesso numero), quando è nata (nextAt) e per quanto non vale nessun tocco
    this.nextSeq = 1 + Math.floor(Math.random()*1e6); this.nextId = 0; this.nextAt = 0; this.nextGrace = 0;
    // B41.6: dati in più dell'offerta («Sono pronto»: rd 1, me 1 dopo il tocco, tx riga sotto), null per le altre
    this.nextExtra = null;
    // B54 (16/11/2026): nome chiesto al telefono prima di «Sono pronto» (messaggio nm: on, v = nome di adesso da proporre o
    // '', er = perché il nome mandato non va, id = numero della richiesta); la risposta torna come «name» (onName). Solo con
    // le pagine del telefono che lo sanno fare (device.names, messaggio dev nm 1): con quelle di prima non si chiede
    this.nameListeners = new Set(); this.nameOffer = null; this.nameSent = ''; this.nameSeq = 1 + Math.floor(Math.random()*1e6);
    // B72 (19/11): lingua di chi tiene questo telefono, scelta sul telefono (IT | EN, messaggio «lang»): null finché il
    // telefono non l'ha detta (pagina di prima: vale IT, natpf_lang.langOfPhone). La decide il gioco come la mano: quella
    // toccata sul telefono vale sempre; quella annunciata al collegamento solo se qui non si conosce ancora (un giocatore
    // nuovo la rimette a IT, natpf_lang.resetLangs, e il telefono la riceve in cfg lg). langListeners: chi ridisegna i testi
    // B98.2: nel generico la lingua è quella del gioco principale da subito (il telefono la riceve nel QR e in cfg)
    this.lang = linguaGioco(); this.langListeners = new Set();
    // B41.2: posto dello stand di questo telefono ('p1' Telefono 1, 'p2' Telefono 2) con la modalità fiera, null per la
    // racchetta normale (QR a ogni abbinamento). Lo decide natpf_fiera.js (useStand)
    this.standSlot = null;
    // tutorial visto per questo abbinamento del telefono (link.L.pairs): si rivede solo con un abbinamento nuovo (QR), non
    // a ogni ricollegamento (pagina ricaricata, schermo spento, «Ricollega»); tutSaved = dove era arrivata la modale chiusa
    // prima della fine (stesso abbinamento: si riprende da lì). Uno per telefono: vale per Allenamento e stesso schermo.
    // tutSeenSet: quale tutorial è stato visto ('short' prima della partita, 'full' nell'Allenamento: B16)
    this.tutSeenPairs = null; this.tutSeenSet = null; this.tutSaved = null;
    this.lastPhase = null;
    this.cal = { step: null, review: null, freeOk: false, grip: null, attempts: [], idle: false };
    // passo della calibrazione come lo vede il computer (natpf_cal_view.js): si aggiorna con ogni evento del telefono,
    // anche prima di entrare in campo, così il riscaldamento parte sempre dal passo vero
    this.calView = CAL_VIEW_EMPTY;
    // B28, calibrazione giocando (natpf_trial_learn.js): cosa si impara dagli scambi di prova (verso, forza, salita, centro
    // della mira); trial = scambi di prova in corso { ball: numero della palla, want: verso atteso dal lato della palla };
    // gestureCal = calibrazione con i gesti chiesta apposta («Calibra con i gesti») anche se l'opzione dello stand è «Giocando»
    this.learner = createTrialLearner(); this.trial = null; this.gestureCal = false; this.skipAskedAt = -1e9; this.resetAt = null;
    // (revisione del B28, difetto 4) il profilo ricorda come è stato fatto: madeBy = 'gesti' (calibrazione con i gesti),
    // 'salta' («Salta» premuto apposta con «Con i gesti»), 'auto' (profilo semplice dato dal gioco con «Giocando» o
    // «Nessuna»), 'prova' (imparato dagli scambi di prova o dal riscaldamento), null (non si sa: telefono appena tornato).
    // gestureAt: numero dell'attività (activitySeq: partite, minigiochi, allenamenti e riscaldamenti cominciati) in cui
    // è finita una calibrazione con i gesti fatta fuori da un'attività: con «Giocando» e «Nessuna» quel profilo vale
    // per l'attività che segue, qualunque sia, e basta (B28.1: prima contavano solo le partite, e due minigiochi dopo
    // «Calibra con i gesti» lasciavano quel profilo anche alla partita del visitatore dopo)
    this.madeBy = null; this.gestureAt = null;
    // B46: segno dell'accelerazione della pagina del telefono (motion-sign.js, messaggio «dev» as) e numero del collegamento
    // in cui è arrivato; segno del rilevatore del telefono (swing-detect.js, absSign: dal colpo o dal messaggio «sgn»)
    this.accSign = null; this.accSignJoins = null; this.phoneSign = 1;
    // B74: ordine degli assi del giroscopio usato dal telefono (1 riordinati, 0 no, null non ancora visto: _axesSeen) e
    // scelta mandata nell'ultimo cfg (cfgAx: true «Corretti», false «Come prima», null nessun cfg ancora)
    this.axesApplied = null; this.cfgAx = null;
    // B46 (revisione, punto 6): telefono (ua) e abbinamento (pairs) del segno visto per ultimo: un telefono diverso tra due
    // visitatori è un «telefono nuovo», non una «pagina» ricaricata
    this.accSignUa = null; this.accSignPairs = null;
    // B45.1: attività di chi ha in mano il telefono (gesti e tocchi arrivati dal telefono: il chiosco la conta) e ultima
    // caduta del collegamento con il suo motivo (natpf_cadute.js: { motivo, causa, ms, at, counted, end, before, fonte })
    this.activityListeners = new Set(); this.drop = null;
    // B98 TV.1 · gioco dentro l'app di Super Shot (sulla TV, docs/b98/tv.md §6): il collegamento parte subito e la pagina
    // del telefono la apre l'app (_abbinaApp), senza QR. Fuori dall'app (nessun ponte) non cambia niente
    this._appUrl = null;
    if (isAppMode() && this.fixedRole !== 'p2') queueMicrotask(() => this.start().catch(() => {}));
  }
  // indirizzo del QR all'app, una volta per indirizzo e solo senza telefono collegato (gate nuovo → indirizzo nuovo)
  // B98 TV.3 · telecomando dei menu dal telefono, solo nell'app (gioco sulla TV, nessuna tastiera): stessi passi del
  // telecomando dello staff (NatpfRemote.comandoGiocatore, natpf_remote_map.navPlan: in campo frecce e OK non fanno
  // niente). Risposta al telefono («navr»): fatto o no e la voce a fuoco
  _onNav(c){
    if (!isAppMode() || typeof this.onNav !== 'function') return;
    this._activity();
    Promise.resolve().then(() => this.onNav(c)).catch(() => null).then(r => {
      if (this.connected) this.link?.send({ t: 'navr', ok: r?.ok ? 1 : 0, ...(r?.ok && r.msg ? { m: String(r.msg).slice(0, 60) } : {}) });
    });
  }
  _abbinaApp(){
    if (!isAppMode() || this.connected || this.standSlot) return;
    const url = this.pairingUrl;
    if (!url || url === this._appUrl) return;
    this._appUrl = url;
    try { ponteApp()?.abbina?.(url); } catch {}
  }
  // B28: calibrazione dello stand (natpf_trial_learn.readCalMode: 'play' giocando, 'gesti', 'none') e profilo semplice
  // automatico. Con «Giocando» e «Nessuna» il telefono non fa i gesti: appena ha i sensori attivi e comincia a calibrare il
  // computer gli chiede il profilo semplice (lo stesso comando di «Salta», che ogni pagina del telefono conosce, anche una
  // di prima rimasta in cache); con il tutorial aperto il telefono aspetta e lo si chiede dopo
  get calMode(){ return readCalMode(); }
  get autoSimple(){ return this.calMode !== 'gesti' && !this.gestureCal; }
  _autoProfile(){
    if (!this.connected || this.ready || !this.autoSimple || this.tutWait || this.state.phone !== 'cal') return false;
    const now = performance.now();
    if (now - this.skipAskedAt < 700) return false;         // già chiesto: la risposta è in viaggio (si richiede se si perde)
    this.skipAskedAt = now; this.skipCalibration();
    return true;
  }
  // verso del telefono corretto dagli scambi di prova (+1 com'è, −1 al contrario)
  get dirSign(){ return this.learner.sign; }
  // profilo fatto con i gesti (non semplice e non imparato dagli scambi di prova): chi l'ha chiesto apposta lo tiene
  get gestureProfile(){ return !!this.profile && !this.profile.simple && !this.profile.trial; }
  // Il profilo fatto con i gesti vale per chi gioca adesso? Con «Con i gesti» sempre (finché «Nuovo giocatore» o
  // «Ricalibra»: com'era prima del B28). Con «Giocando» e «Nessuna» solo se la calibrazione con i gesti è stata fatta
  // apposta dopo la fine dell'ultima partita, e vale per quella che segue: niente passa da un visitatore al successivo
  get keepsGesture(){
    if (!this.gestureProfile) return false;
    return this.calMode === 'gesti' || (this.gestureAt != null && this.gestureAt === this.activitySeq);
  }
  // attività cominciate finora: partite (motore) più minigiochi, allenamenti e riscaldamenti (NatpfUi.activityStarted)
  get activitySeq(){ return (this.engine.natpfMatchSeq || 0) + (this.engine.natpfUi?.activitySeq || 0); }
  // Con «Con i gesti» conta come calibrato solo un profilo fatto con i gesti (o saltato apposta): un profilo dato dal
  // gioco o imparato dagli scambi di prova, rimasto da quando l'opzione era un'altra, no
  get calStale(){ return this.calMode === 'gesti' && this.connected && this.ready && !this.gestureCal && !!this.profile && (!!this.profile.trial || this.madeBy === 'auto' || this.madeBy === 'prova'); }
  // … e allora il telefono torna a calibrare con i gesti (senza rifare il QR). true se l'ha fatto
  demoteIfStale(){ if (!this.calStale) return false; this.recalibrate(); return true; }
  // pronto, o lo sarà tra un attimo: sensori attivi e profilo semplice già chiesto o da chiedere (senza i gesti)
  get soonReady(){ return this.ready || (this.connected && this.autoSimple && !this.tutWait && ['cal', 'tut', 'ready'].includes(this.state.phone)); }
  // ruolo di chi tiene questo telefono ('p1' o 'p2') e P2 locale (split screen: colpi all'avversario su questo computer)
  get role(){ return this.fixedRole || this.engine.playerRole || 'p1'; }
  get localP2(){ return this.fixedRole === 'p2' && this.engine.playerRole !== 'p2'; }
  get actor(){ return actorOf(this.engine, this.role); }
  get connected(){ return !!this.link?.connected; }
  get ready(){ return !!this.link?.ready; }
  get touchLocked(){
    return this.connected && this.touchLockAck != null && this.touchLockAck === this.state.joins;
  }
  unlockTouch(){
    if (!this.touchLocked) return false;
    this.link.cmd('unlockTouch');
    return true;
  }
  get state(){ return this.link?.L || { state: 'off', phone: null }; }
  // presa scelta nel gioco (lobby, pannello del telefono): va al telefono, che rifà la calibrazione se serve
  // mano scelta nel gioco (NatpfHand.set): va subito al telefono, che la mostra e la usa nella calibrazione
  // B46: ogni cambio vero va alla diagnostica e al registro dello stand (_diag 'mano': mano, causa, ruolo) e, se viene dal
  // telefono, all'avviso grande sul computer (natpf_hand_notice.js). causa: 'gioco' (pulsanti del gioco), 'telefono'
  // (pagina del telefono, due tocchi), 'nuovo giocatore', 'chiosco', 'fiera' (natpf_hand.resetHands)
  setHand(h, causa = 'gioco'){
    const next = normalizeHand(h);
    if (next === this.hand) return;
    this.hand = next; if (this.fixedRole) writeP2Hand(next); this.gripSent = false; this._sendGrip(); this._changed();
    this._segnoDalTelefono();   // (audit per il lancio: il verso ricordato vale solo con la mano con cui è stato imparato)
    this._diag('mano', { mano: next, causa: String(causa || 'gioco'), ruolo: this.role });
  }
  // mano cambiata sulla pagina del telefono: la decide il gioco (onHand la applica a NatpfHand, che la rimanda qui)
  _onPhoneHand(h){
    const next = normalizeHand(h);
    if (next === this.hand) return;
    if (this.onHand) this.onHand(next, 'telefono'); else this.setHand(next, 'telefono');
  }
  // B72: lingua di chi tiene il telefono ('it' | 'en'). causa: 'telefono' (toccata sul telefono), 'gioco', 'nuovo
  // giocatore' (natpf_lang.resetLangs). Va al telefono in cfg (lg) e ai ridisegni dei testi (onLang); niente al registro
  setLang(l, causa = 'gioco'){
    const next = l === 'en' ? 'en' : 'it';
    if (next === this.lang) return false;
    this.lang = next;
    if (this.connected) this.link.send(this._cfg());
    for (const fn of this.langListeners) try { fn(next, causa); } catch (e){ console.error(e); }
    return true;
  }
  // lingua dal telefono: toccata (vale sempre) o annunciata al collegamento (link: vale solo se qui non si sa ancora; se
  // il gioco ne ha già una diversa, per esempio IT dopo «Nuovo giocatore» con il telefono scollegato, la rimanda)
  _onPhoneLang(l, { link = false } = {}){
    if (l !== 'it' && l !== 'en') return;
    // B98.2: nel generico decide il gioco; un telefono con un'altra lingua riceve quella del gioco
    if (linguaGioco()){ if (l !== this.lang && this.connected) this.link.send(this._cfg()); return; }
    if (link && this.lang != null){ if (l !== this.lang && this.connected) this.link.send(this._cfg()); return; }
    if (!this.setLang(l, 'telefono') && this.connected) this.link.send(this._cfg());
  }
  onLang(fn){ this.langListeners.add(fn); return () => this.langListeners.delete(fn); }
  setGrip(g){
    this.grip = normalizeGrip(g); writeGrip(this.grip); this.gripSent = false; this._sendGrip(); this._changed();
  }
  // con la presa vanno al telefono anche le richieste facoltative: preparazione del colpo e flusso dei sensori in JSON
  _sendGrip(){
    // telefono ricollegato (anche senza che il computer l'abbia visto cadere: pagina ricaricata entro 5 s): presa,
    // impostazioni, fase e verso atteso vanno rimandati. Prima la fase restava quella vecchia sul computer e il telefono
    // ricaricato, fermo su «menu», scartava i colpi fino al punto dopo
    const joins = this.state.joins || 0;
    if (joins !== this.joins){
      this.joins = joins; this.gripSent = false; this.lastPhase = null; this.lastExpect = null;
      // Un nuovo collegamento può essere una pagina ricaricata: il suo frame d'orientamento riparte da zero.
      // Senza una nuova calibrazione il riferimento si reimpara dai colpi, mai da heading del frame precedente.
      // «Ricollega» (relinked: stessa pagina, canali nuovi) tiene il frame: i riferimenti restano
      if (!this.state.relinked){ this.aimModel.reset(); this.faceModel.reset(); }
    }
    // diag: se la diagnostica sta registrando, anche dopo una riconnessione il telefono rimanda i campioni grezzi
    // (con il tutorial aperto anche l'avanzamento: il telefono riprende dalla scheda raggiunta, B9)
    if (this.connected && !this.gripSent){ this.link.send({ t: 'grip', g: this.grip }); this.link.send(this._cfg()); this._sendTp(); this.gripSent = true; this.lastExpect = null; }
    if (!this.connected) this.gripSent = false;
    // «Nuovo giocatore» con il telefono scollegato (resetPlayer): appena torna, la calibrazione da capo
    if (this.connected && this.recalPending){ this.recalPending = false; this.recalibrate(); }
  }
  // (posto dello stand: nessun QR pubblico, B41.2)
  get pairingUrl(){ return this.link && !this.standSlot ? pairingUrl(phonePageUrl(window.location, this.lanOrigin), phoneSearch(), this.link.session, this.link.token) : null; }
  // QR dell'abbinamento del posto dello stand, solo a foglio aperto (B41.1: lo mostra il foglio «Telefoni dello stand»)
  get standPairingUrl(){ const i = this.standSlot ? this.link?.standInfo?.() : null; return i ? standPairingUrl(phonePageUrl(window.location, this.lanOrigin), phoneSearch(), i.pairId, i.token) : null; }
  // B41.2 · modalità fiera: questo telefono diventa (slot) o smette di essere (null) il telefono dello stand di un posto.
  // Il collegamento cambia: il posto dello stand si ascolta all'indirizzo fisso con la prova della chiave (link.js,
  // stand), la racchetta normale con il QR. Promise del collegamento avviato
  useStand(slot = null){
    const want = isSlot(slot) ? slot : null;
    if (want !== this.standSlot){
      this.standSlot = want;
      const old = this.link;
      if (old){ this.link = null; this.gripSent = false; this.joins = undefined; this.lastPhase = null; this.nextSent = ''; this.touchLockSent = null; this.touchLockAck = null; try { old.stop(); } catch (e){ console.error(e); } }
      this._changed();
    }
    // posto dello stand: in ascolto subito (il telefono si ricollega da solo); racchetta normale: si avvia quando serve
    // (pagina «Collega», pannello del telefono), come prima
    return want || this.link || this._starting ? this.start() : Promise.resolve(this);
  }
  onChange(fn){ this.listeners.add(fn); return () => this.listeners.delete(fn); }
  _changed(){ for (const fn of this.listeners) try { fn(this); } catch (e){ console.error(e); } }

  start(){
    if (this.link){ this.link.start(); return Promise.resolve(this); }
    // una sola creazione anche con due chiamate ravvicinate (pagina «Collega», pannello del telefono): prima, durante il
    // caricamento delle librerie, ne partivano due, con due collegamenti registrati e un QR che poteva essere l'altro
    return this._starting || (this._starting = this._start().finally(() => { this._starting = null; }));
  }
  async _start(){
    // librerie di NATPF (PeerJS per WebRTC, generatore di QR) dalla cartella del sito
    if (!window.Peer) await loadScript(`${NATPF_BASE}js/vendor/peerjs.min.js`);
    if (!window.qrcode) await loadScript(`${NATPF_BASE}js/vendor/qrcode.js`).catch(() => {});
    // server LAN aperto da localhost: nel QR va l'indirizzo di rete del computer
    this.lanOrigin = await lanOrigin();
    // (posto dello stand con la modalità fiera, B41.2: niente QR, indirizzo fisso e prova della chiave)
    // (audit per il lancio, docs/audit-lancio: casa = prodotto per casa. Canale veloce senza ritrasmissioni via internet e
    // orologio che si accorge del telefono rimasto sospeso; in fiera il collegamento resta com'era)
    this.casa = !this.standSlot && edizione()?.id === 'generico'; this.tiltBuono = null;
    const link = this.link = createPhoneLink(this.standSlot ? { stand: { slot: this.standSlot } } : { casa: this.casa });
    // (B45.1: sensori attivati sul telefono, «Attiva i sensori», o telefono abbinato con il QR: c'è qualcuno, per il chiosco)
    let seenPhone = link.L.phone, seenPairs = link.L.pairs || 0;
    link.on('change', () => {
      if (this.link !== link) return;
      const ph = link.L.phone, pairs = link.L.pairs || 0;
      if (pairs > seenPairs || ((seenPhone === 'off' || seenPhone === 'sensors') && ph && ph !== 'off' && ph !== 'sensors')) this._activity();
      seenPhone = ph; seenPairs = pairs;
      this._sendGrip(); this._autoProfile(); this._syncPhoneState(); this._changed(); this._abbinaApp();
    });
    // B45.1: anche i gesti della calibrazione, i tocchi sul telefono («Tutto chiaro», frecce, «Sono pronto», «Avanti ›»,
    // mano, rivincita, segno «qui è successo un problema») e i colpi valgono come attività per il chiosco
    link.on('state', d => {
      if (this.link === link) this.touchLockAck = d.lk === 1 ? link.L.joins : null;
      if (this.link === link) for (const fn of this.stateListeners) try { fn(d); } catch (e){ console.error(e); }
    });
    link.on('cal', e => { if (['attempt', 'free', 'selection'].includes(e?.kind)) this._activity(); this._onCal(e); });
    link.on('tut', e => { if (e?.ok || e?.nav) this._activity(); this._onTut(e); });
    link.on('swing', s => { this._activity(); this._onSwing(s); });
    link.on('toss', t => { this._activity(); this._onToss(t); });
    link.on('prep', p => { this._activity(); this._onPrep(p); });
    link.on('hand', e => { this._activity(); this._onPhoneHand(e.hand); });
    // B72: lingua scelta sul telefono (toccata, o annunciata al collegamento: link)
    link.on('lang', e => { if (!e?.link) this._activity(); this._onPhoneLang(e?.lang, { link: !!e?.link }); });
    link.on('rematch', () => { this._activity(); for (const fn of this.rematchListeners) try { fn(this); } catch (e){ console.error(e); } });
    link.on('next', e => this._onNext(e));
    link.on('nav', e => { if (this.link === link) this._onNav(e.c); });
    link.on('name', e => this._onName(e));
    link.on('raw', k => { for (const fn of this.rawListeners) try { fn(k); } catch (e){ console.error(e); } });
    link.on('dropped', d => { for (const fn of this.dropListeners) try { fn(d.reason, { seq: d.seq, path: d.path }); } catch (e){ console.error(e); } });
    link.on('discard', d => this._diag('scartato', d));
    link.on('mark', d => { this._activity(); this._diag('segno', d); });
    // (B46: il segno dei sensori; B45.1: il racconto della caduta del telefono, una volta dopo il benvenuto)
    // (B74: l'ordine degli assi del giroscopio che il telefono usa, con l'interruttore «Assi del giroscopio» acceso)
    link.on('device', d => this._onDevice(d));
    // B45.1: il collegamento è caduto, con il motivo visto da questo computer (link.js, evento «drop»)
    // (B45.2: non gli eventi di un collegamento di prima, fermato da useStand)
    link.on('drop', d => { if (this.link === link) this._onDrop(d); });
    // (B46: il rilevatore del telefono ha girato il suo segno, pagine dal B46; quelle di prima lo dicono solo con il colpo)
    link.on('sign', e => this._detectorSign(e?.detector, e?.votes));
    // (audit per il lancio: strada attraverso un server di inoltro → avviso a chi gioca, una volta, solo a casa)
    link.on('route', r => {
      if (this.link !== link) return;
      const t = avvisoInoltro(r, { casa: this.casa, giaDetto: this.inoltroDetto });
      if (t){ this.inoltroDetto = true; this.engine.natpfUi?.toast?.(t, 7000); }
    });
    await link.start();
    // (cambiato posto mentre partiva: vale il collegamento nuovo)
    if (this.link !== link){ this._starting = null; return this.start(); }
    this._changed(); this._abbinaApp();
    return this;
  }

  _onCal(e){
    const c = this.cal;
    this.calView = calReduce(this.calView, e);
    if (e.step) c.step = e.step;
    if (e.kind === 'grip' || (e.kind === 'step' && 'upright' in e)) c.grip = !!e.upright;
    if (e.kind === 'step' && e.step === 'still'){ c.review = null; c.freeOk = false; c.attempts = []; }
    if (e.kind === 'attempt'){
      c.attempts[e.globalIdx ?? e.idx ?? c.attempts.length] = e.ok ? 'ok' : 'ko';
      if (e.ok && Number.isFinite(e.lift)){ c.lifts = [...(c.lifts || []), e.lift].slice(-6); const v = [...c.lifts].sort((a, b) => a - b); this.liftBaseline = v[v.length >> 1]; }
    }
    c.idle = e.kind === 'idle';
    if (e.kind === 'review'){ c.review = e; c.freeOk = false; if (e.pass) this.link.cmd('free'); }   // prova libera, poi conferma
    // B28: senza i gesti («Giocando», «Nessuna») il profilo dei tocchi si conferma da solo (prima lo faceva la calibrazione in campo)
    if (e.kind === 'review' && e.touch && e.pass && this.autoSimple) this.link.cmd('confirm');
    // … e un telefono che comincia a calibrare riceve subito la richiesta del profilo semplice
    if (e.kind === 'step') this._autoProfile();
    if (e.kind === 'free' && e.ok) c.freeOk = true;
    if (e.kind === 'done'){
      c.step = 'done'; this.profile = e.profile || null;
      // B28: profilo nuovo, niente di imparato dagli scambi di prova di prima (verso compreso); una calibrazione con i
      // gesti chiesta apposta è finita
      // (come è stato fatto: prima di spegnere gestureCal, che decide autoSimple)
      this.madeBy = !this.profile ? null : this.profile.simple ? (this.autoSimple ? 'auto' : 'salta') : 'gesti';
      // (fatta a metà di una partita, di un minigioco o di un allenamento vale per quell'attività e basta)
      this.gestureAt = this.madeBy === 'gesti' && !this.engine.natpfUi?.activityLive?.() ? this.activitySeq : null;
      // B46: il profilo nuovo rimette a +1 anche il segno del rilevatore sul telefono (swing-detect setProfile): se uno dei
      // due segni era girato lo si registra (una calibrazione a metà partita toglie la compensazione degli scambi di prova)
      const turned = this.learner.sign === -1 || this.phoneSign === -1;
      this.learner.reset(); this.phoneSign = 1; this.gestureCal = false; this.simple = !!this.profile?.simple; this.lastExpect = null;
      if (turned) this._signEvent('calibrazione', 1);
      this.liftBaseline = liftBaselineFromProfile(this.profile) ?? this.liftBaseline;
      this.liftModel.reset(this.liftBaseline); this.faceModel.reset();
      // Allinea prima il collegamento: _sendGrip azzera i riferimenti di un eventuale frame precedente.
      if (e.profile && e.profile.hand !== this.hand) this.gripSent = false;
      this._sendGrip();
      this.aimModel.reset();
      if (!this.profile?.simple) for (const dir of [1, -1]) this.aimModel.seed(dir, this.profile?.faceRef?.[dir]?.heading);
      this.riseModel.reset(); this.typicalModel.reset(); this.shapeModel.reset();
      this.shapeModel.seed(profileShapePower(this.profile)); this.resetSpecials();
      this.headModel.reset(headBaselineFromProfile(this.profile, this.hand) ?? 0);
    }
    c.last = e;
    for (const fn of this.calListeners) try { fn(e); } catch (err){ console.error(err); }
    this._changed();
  }
  onCal(fn){ this.calListeners.add(fn); return () => this.calListeners.delete(fn); }
  // configurazione mandata al telefono (a ogni collegamento e quando cambia l'attesa del tutorial). tv 2: il computer manda
  // l'avanzamento (tp: scheda mostrata e schede viste; dal B28 «Tutto chiaro» è acceso da subito)
  // net (B17.4): chi gioca è a rete (entro NET_Z m), il telefono abbassa la soglia del picco per i tocchi morbidi (swing-detect
  // setNet); si rimanda cfg senza net al rientro
  // sn (B71): segno di fiera, in modalità fiera il rilevatore del telefono gira il segno dei sensori solo con almeno
  // TRIAL_SIGN.detector voti contrari concordi (prima 4 voti in tutto: il 18-19/11 74 cambi in partita con lo stesso telefono)
  // (audit per il lancio, Super Shot: fuori dalla fiera gesti.votiSegno.rilevatore del pacchetto, 6; senza, 0 come sempre)
  get signNeed(){ return this.engine.natpfUi?.fiera?.on ? TRIAL_SIGN.detector : votiSegno()?.rilevatore || 0; }
  // lg (B72): la lingua di chi tiene il telefono, solo quando il gioco la conosce (le pagine di prima ignorano il campo)
  // ax (B74; B77: sempre, esplicito): 1 con la voce dello staff «Assi del giroscopio: Corretti» (di base dal B77,
  // natpf_gyro_axes.js), 0 con «Come prima». Il telefono Android con 1 riordina la rotazione, con 0 torna all'ordine di
  // prima (anche se aveva ricevuto 1); le pagine del telefono del B74 leggono «ax === 1», quelle di prima ignorano il campo
  get axesWanted(){ return axesOn(); }
  // il telefono collegato riordina davvero la rotazione (messaggio «dev» ax 1: Android con «Corretti»): solo allora vale
  // la regola «pallonetto da gesto forte» (B77, natpf_stroke_intent.classifyStroke). false finché il telefono non lo dice
  // (pagine di prima del B74), con «Come prima» e sugli iPhone
  get axesFixed(){ return this.axesApplied === 1; }
  _cfg(){ const sn = this.signNeed, ax = this.axesWanted; this.cfgSn = sn; this.cfgAx = ax; return { t: 'cfg', prep: 1, mo: 1, hand: this.hand, ...(this.diagStream ? { diag: 1 } : {}), ...(this.tutWait ? { tut: 1, tv: 2 } : {}), ...(this.atNet ? { net: 1 } : {}), ...(sn ? { sn } : {}), ...(this.lang ? { lg: this.lang } : {}), ax: ax ? 1 : 0 }; }
  // a rete: entro NET_Z.in m dalla rete nello scambio; si esce oltre NET_Z.out (isteresi: niente cfg a ogni passo sul confine).
  // Manda cfg al telefono quando cambia; true se è cambiato
  setNet(v){
    const on = !!v; if (on === !!this.atNet) return false;
    this.atNet = on; if (this.connected) this.link.send(this._cfg());
    return true;
  }
  // il telefono aspetta il tutorial (on) o calibra subito (off); onTutorial: «Tutto chiaro, ho capito» toccato sul telefono.
  // Si chiama con false solo quando il tutorial si chiude davvero (visto, saltato, si lascia la pagina): un telefono che
  // cade a tutorial aperto continua ad aspettare, e al ricollegamento riceve di nuovo cfg con tut e l'avanzamento
  // (_sendGrip). Prima la pagina «Collega» dello stesso schermo lo chiamava anche alla caduta: il telefono ricollegato
  // riceveva un cfg senza tut, calibrava da solo e il tutorial si chiudeva come visto (revisione B9 del 06/11)
  waitTutorial(on){
    const v = !!on; if (v === this.tutWait) return;
    this.tutWait = v; if (!v) this.tutProgress = null;
    if (this.connected) this.link.send(this._cfg());
  }
  // la pagina del telefono sa aspettare il tutorial (ha risposto tut w in questo abbinamento) e tiene il pulsante spento
  // fino all'ultima scheda (v 2). Descrivono la pagina, non l'attesa: valgono finché non cambia l'abbinamento (QR nuovo,
  // link.L.pairs), anche dopo una chiusura del tutorial o un ricollegamento. Senza risposta (pagina di prima) un passo
  // della calibrazione chiude la modale (natpf_split_ui._onCal, natpf_training._onCal)
  get tutSupported(){ return !!this.tutAnswer && this.tutAnswer.pairs === (this.state.pairs || 0); }
  get tutV2(){ return this.tutSupported && this.tutAnswer.v === 2; }
  onTutorial(fn){ this.tutListeners.add(fn); return () => this.tutListeners.delete(fn); }
  // frecce ‹ › toccate sul telefono (-1 indietro, 1 avanti): chi mostra la modale cambia scheda
  onTutorialNav(fn){ this.tutNavListeners.add(fn); return () => this.tutNavListeners.delete(fn); }
  // B20: rivincita dai telefoni nello stesso schermo. onRematch: il telefono ha toccato «Rivincita» (messaggio rm y);
  // offerRematch: il computer dice al telefono se la rivincita si può chiedere e chi l'ha già chiesta (messaggio rm:
  // on, me, ot, nm = nome dell'altro), null per toglierla. Le pagine del telefono di prima ignorano il messaggio
  onRematch(fn){ this.rematchListeners.add(fn); return () => this.rematchListeners.delete(fn); }
  offerRematch(st){
    if (!this.connected) return false;
    // (B98.4: so 1 = partita contro il computer, il telefono mostra «Gioca ancora» e basta il suo tocco)
    this.link.send(st ? { t: 'rm', on: 1, me: st.me ? 1 : 0, ot: st.other ? 1 : 0, nm: String(st.name || '').slice(0, 24), ...(st.solo ? { so: 1 } : {}) } : { t: 'rm', on: 0 });
    return true;
  }
  onNext(fn){ this.nextListeners.add(fn); return () => this.nextListeners.delete(fn); }
  // label: scritta del pulsante («Avanti ›», «Salta ›»), null per toglierlo. Rimandato a ogni collegamento nuovo (update)
  // extra (B41.6): campi in più del messaggio, per «Sono pronto» { rd: 1, me: 0 | 1, tx }: le pagine del telefono di oggi
  // lo mostrano grande al posto di «Pronto», quelle di prima (B28) come il pulsante «Avanti ›» con la stessa scritta, che
  // funziona lo stesso; quelle ancora prima lo ignorano (resta «Gioca» sul computer)
  // B41.3: ogni offerta diversa (scritta o dati) ha un numero nuovo (id nel messaggio: il telefono lo rimanda con il tocco);
  // la stessa offerta ripetuta (natpf_ready_go la rinnova ogni 100 ms) no. graceMs: per così tanto non vale nessun tocco
  offerNext(label = null, extra = null, { graceMs = 0 } = {}){
    const lb = label ? String(label).slice(0, 24) : null, ex = lb && extra ? { ...extra } : null;
    const same = lb === this.nextOffer && JSON.stringify(ex) === JSON.stringify(this.nextExtra);
    this.nextOffer = lb; this.nextExtra = ex;
    if (!same && lb){ this.nextId = ++this.nextSeq; this.nextAt = performance.now(); this.nextGrace = Math.max(0, +graceMs || 0); }
    if (!lb){ this.nextId = 0; this.nextGrace = 0; }
    this._sendNext();
  }
  _sendNext(){
    if (!this.connected){ this.nextSent = ''; return; }
    const key = `${this.state.joins || 0}:${this.nextId}:${this.nextOffer || ''}:${this.nextExtra ? JSON.stringify(this.nextExtra) : ''}`;
    if (key === this.nextSent) return;
    this.nextSent = key;
    this.link.send(this.nextOffer ? { t: 'nx', on: 1, lb: this.nextOffer, ...(this.nextExtra || {}), id: this.nextId } : { t: 'nx', on: 0 });
  }
  // B41.3: tocco sul pulsante del telefono (link.js: nx y 1, con id dalle pagine della B41.3). Vale solo per l'offerta di
  // adesso e, se l'offerta lo chiede, non appena offerta (nextTapVerdict). Dopo il tocco il telefono spegne il pulsante
  // finché non arriva un'offerta nuova: se il tocco arriva troppo presto, o se dopo il tocco l'offerta resta la stessa
  // («Avanti ›» degli esercizi), la stessa offerta riparte con un numero nuovo e il telefono riaccende il pulsante (il
  // tempo di graceMs conta sempre da quando è nata). Per un tocco con il numero di un'offerta vecchia no: quella di adesso
  // è già in viaggio verso il telefono e lo riaccende lei
  _onNext(e = {}){
    this._activity();
    if (!this.nextOffer) return false;
    const tapId = Number.isInteger(e?.id) ? e.id : null;
    const v = nextTapVerdict({ offer: { id: this.nextId, at: this.nextAt, graceMs: this.nextGrace }, tapId, now: performance.now() });
    if (!v.ok){ this._diag('tocco', { valido: false, motivo: v.why, offerta: this.nextOffer, id: tapId }); if (v.why === 'troppo presto') this._renewNext(); return false; }
    const id = this.nextId;
    for (const fn of this.nextListeners) try { fn(this); } catch (err){ console.error(err); }
    if (this.nextOffer && this.nextId === id) this._renewNext();
    return true;
  }
  _renewNext(){ if (!this.nextOffer) return; this.nextId = ++this.nextSeq; this._sendNext(); }
  // B54.1 (16/11, foto dell'utente: telefono dello stand senza la richiesta del nome): una volta per collegamento la
  // versione del gioco al telefono (messaggio bv). Una pagina di un'altra versione si ricarica da sola fuori dalla partita
  // (racchetta.js): il telefono dello stand, che dopo l'aggiornamento del PC si ricollega senza ricaricare, prende la pagina
  // nuova. Le pagine di prima della 16.2 ignorano il messaggio
  _sendBuild(){
    if (!this.connected){ this.buildSent = ''; return; }
    const key = String(this.state.joins || 0);
    if (this.buildSent === key) return;
    this.buildSent = key;
    this.link.send({ t: 'bv', v: NATPF_BUILD });
  }
  // B54: la pagina del telefono sa chiedere il nome (dalle pagine del B54: dev nm 1)
  // B98.2: nel generico il nome non si chiede sul telefono (il gioco sa già chi gioca: personaggio e nickname)
  get asksName(){ return !!this.device?.names && telefonoChiedeNome(); }
  onName(fn){ this.nameListeners.add(fn); return () => this.nameListeners.delete(fn); }
  // st { v, er } chiede il nome (v: il nome di adesso, '' per un giocatore nuovo; er: perché quello mandato non va), null
  // per togliere la richiesta. La stessa richiesta ripetuta (natpf_ready_go la rinnova ogni 100 ms) tiene il suo numero;
  // una con un errore nuovo ne prende uno nuovo (il telefono riaccende i pulsanti)
  offerName(st = null){
    const nx = st ? { v: String(st.v || '').slice(0, 24), er: String(st.er || '').slice(0, 80) } : null;
    const cur = this.nameOffer;
    if (!nx) this.nameOffer = null;
    else if (!cur || cur.v !== nx.v || cur.er !== nx.er) this.nameOffer = { ...nx, id: ++this.nameSeq };
    this._sendName();
  }
  _sendName(){
    if (!this.connected){ this.nameSent = ''; return; }
    const j = this.state.joins || 0, o = this.nameOffer, key = o ? `${j}:on:${o.id}:${o.v}:${o.er}` : `${j}:off`;
    if (key === this.nameSent) return;
    // «tolta» solo a un telefono che l'aveva ricevuta in questo collegamento (alle pagine di prima niente messaggi nuovi)
    const wasOn = this.nameSent.startsWith(`${j}:on:`);
    this.nameSent = key;
    if (!o && !wasOn) return;
    this.link.send(o ? { t: 'nm', on: 1, v: o.v, ...(o.er ? { er: o.er } : {}), id: o.id } : { t: 'nm', on: 0 });
  }
  // risposta del telefono: vale solo per la richiesta di adesso (un tocco per una richiesta che non c'è più no)
  _onName(e = {}){
    this._activity();
    const o = this.nameOffer;
    if (!o || (e.id !== null && e.id !== undefined && e.id !== o.id)) return false;
    for (const fn of this.nameListeners) try { fn(this, { name: e.skip ? null : String(e.v || ''), skip: !!e.skip }); } catch (err){ console.error(err); }
    return true;
  }
  // avanzamento della modale { i, n, s, m, all, nm } (NatpfTutorial.progress), mandato al telefono finché aspetta
  tutorialProgress(p){ this.tutProgress = p ? { ...p } : null; this._sendTp(); }
  // B28 (12/11): il tutorial si chiude da qualunque scheda. «all» va al telefono sempre a 1: una pagina del telefono di
  // prima (in cache) tiene «Tutto chiaro, ho capito» spento finché non lo riceve, e così lo accende subito; le schede viste
  // davvero restano in s e m (puntini). av: tutte le schede viste davvero (solo informazione, pagine nuove)
  _sendTp(){
    const p = this.tutProgress;
    if (!this.tutWait || !p || !this.connected) return;
    this.link.send({ t: 'tp', i: p.i, n: p.n, s: p.s, m: p.m || 0, all: 1, ...(p.all ? { av: 1 } : {}), ...(p.nm ? { nm: String(p.nm).slice(0, 40) } : {}) });
  }
  // messaggi del tutorial dal telefono: w (sa aspettare; v 2 conosce l'avanzamento), nav (frecce), ok («ho capito»).
  // B28: «ok» chiude sempre, da qualunque scheda (prima, da un telefono v2, solo dopo tutte le schede viste)
  _onTut(e){
    if (e.wait) this.tutAnswer = { pairs: this.state.pairs || 0, v: e.v === 2 ? 2 : 1 };
    if (e.nav && this.tutWait) for (const fn of this.tutNavListeners) try { fn(e.nav); } catch (err){ console.error(err); }
    // (chi mostra la modale la chiude e toglie l'attesa con waitTutorial(false), che pulisce anche l'avanzamento)
    if (e.ok){ for (const fn of this.tutListeners) try { fn(e); } catch (err){ console.error(err); } this.tutWait = false; }
    this._changed();
  }
  // tutorial già visto da chi tiene questo telefono (stesso abbinamento): uno qualunque, corto o completo
  // (telefono dello stand, B41.2: conta come visto, il visitatore riceve il telefono pronto: niente tutorial)
  get tutorialSeen(){ return !!this.standSlot || (this.tutSeenPairs != null && this.tutSeenPairs === (this.state.pairs || 0)); }
  // visto il tutorial di questa serie: il completo vale anche per il corto, il corto no per il completo (l'Allenamento dopo
  // una partita mostra le schede che mancano, natpf_tutorial.tutorialResumeAfterShort)
  tutorialSeenFor(set = 'full'){ return this.tutorialSeen && (this.tutSeenSet === 'full' || set === 'short'); }
  // set: la serie appena vista ('short' | 'full'); non si torna dal completo al corto
  markTutorialSeen(set = 'full'){
    const was = this.tutorialSeen ? this.tutSeenSet : null;
    this.tutSeenPairs = this.state.pairs || 0; this.tutSeenSet = was === 'full' || set !== 'short' ? 'full' : 'short'; this.tutSaved = null;
  }
  // visitatore nuovo (chiosco): il tutorial si rivede anche con lo stesso telefono
  forgetTutorial(){ this.tutSeenPairs = null; this.tutSeenSet = null; this.tutSaved = null; }
  // modale chiusa prima della fine (si esce, il telefono cade nella pagina «Collega»): si riprende da lì, stesso abbinamento
  saveTutorial(snap){ this.tutSaved = snap ? { ...snap, pairs: this.state.pairs || 0 } : null; }
  savedTutorial(){ const t = this.tutSaved; return t && t.pairs === (this.state.pairs || 0) ? t : null; }
  // gesto fatto a richiesta (esercizio «Pallonetto» o «Palla corta»): esempio per le soglie personali. Con la forma del
  // colpo (telefoni di oggi) è un esempio della forma del proprio gesto (prima con questi telefoni non si imparava niente,
  // e l'esercizio diceva comunque «Ho imparato il tuo gesto»). Restituisce { learned, distinct }: distinct se il gesto
  // si distingue dal proprio colpo normale (altrimenti il gioco non lo può riconoscere e lo dice)
  learnSpecial(kind, natpf){
    if (!natpf || !['lob', 'drop'].includes(kind)) return { learned: false };
    const I = natpf.intent;
    if (I && Number.isFinite(I.rise) && Number.isFinite(I.plane) && Number.isFinite(I.shapePower)){
      const shapes = this.specialSamples.forma || (this.specialSamples.forma = {});
      shapes[kind] = [...(shapes[kind] || []), { rise: I.rise, plane: Math.abs(I.plane), power: I.shapePower }].slice(-6);
      this.ownShape = learnShapeSpecials(shapes); writeSpecials(this.specialSamples, SPECIALS_KEY + this.keySuffix);
      const own = ownShapes(this.ownShape, { rise: this.profileRise(this.hand === 'left' ? -1 : 1), normal: this.shapeModel.value });
      return { learned: true, distinct: !!own && !!own[kind] && shapeDistinct(own[kind], own.normal) };
    }
    if (!Number.isFinite(natpf.v)) return { learned: false };
    this.specialSamples[kind] = [...(this.specialSamples[kind] || []), kind === 'lob' ? natpf.v : { v: natpf.v, speed: natpf.speed }].slice(-6);
    this.personal = learnSpecials(this.specialSamples); writeSpecials(this.specialSamples, SPECIALS_KEY + this.keySuffix);
    return { learned: true, distinct: Number.isFinite(kind === 'lob' ? this.personal.lob : this.personal.cut) };
  }
  // salita abituale del colpo nel verso dir (calibrazione o imparata giocando), per i prototipi
  profileRise(dir){ return habitualRise(this.profile, dir, this.riseModel); }
  resetSpecials(){ this.specialSamples = {}; this.personal = {}; this.ownShape = {}; writeSpecials({}, SPECIALS_KEY + this.keySuffix); }
  probeSwings(fn){
    this.lagProbe = fn;
    this.lastPhase = null;
    return () => {
      if (this.lagProbe === fn){ this.lagProbe = null; this.lastPhase = null; }
    };
  }

  _onSwing(s){
    const mc = this.engine.motionController;
    if (!mc || !this.ready){ for (const fn of this.dropListeners) try { fn('telefono non pronto', s); } catch (e){ console.error(e); } return; }
    // colpo consegnato in forte ritardo: giocato ora sarebbe un colpo «fantasma» fuori tempo (prima si accettava fino a
    // 3 s dopo il picco, e il motore lo trattava come fatto al massimo 0,3 s prima)
    if (Number.isFinite(s?.at) && performance.now()/1000 - s.at > PHONE_STALE_S){
      this.ignoredSwings = (this.ignoredSwings || 0) + 1;
      for (const fn of this.swingListeners) try { fn({ ignored: 'arrivato in ritardo dalla rete', natpf: {} }, s); } catch (e){ console.error(e); }
      return;
    }
    if (this.lagProbe){ this.lagProbe(s); return; }
    this._salvaAnticipo();   // (audit per il lancio: l'anticipo imparato fin qui va con il telefono)
    // la palla si allontana (l'ha appena colpita chi gioca qui): è il rientro della mano o un gesto a vuoto, non un
    // colpo. Prima il motore faceva comunque partire swing e fruscio della racchetta.
    if (ballMovingAway(this.engine, this.role)){
      this.ignoredSwings = (this.ignoredSwings || 0) + 1;
      for (const fn of this.swingListeners) try { fn({ ignored: 'palla che si allontana', natpf: {} }, s); } catch (e){ console.error(e); }
      return;
    }
    // B28, scambi di prova: il gioco sa da che parte ha mandato la palla. Prima di leggere il colpo il suo verso vota (il
    // segno può girarsi con questo stesso colpo), poi il colpo si legge con il verso corretto
    // Il lato che vota è quello che si vede al momento del colpo (ballSideNow: dove il personaggio si è messo rispetto alla
    // palla), non quello deciso al lancio: chi gioca intanto si è mosso
    const T = this.trial, probe = T && !T.keep && T.want && this._incoming() ? T.ball : null;
    if (probe != null){
      const was = this.learner.sign;
      this.learner.vote({ ball: probe, want: ballSideNow(this.engine, this.role, T.at), s });
      // (B46: registrato; B71: con i voti che l'hanno deciso, [d'accordo, contrari])
      if (this.learner.sign !== was){ const v = this.learner.votes; this._signEvent('prova', this.learner.sign, [v.agree, v.against]); }
    }
    s = signedSwing(s, this.learner.sign);   // B35a: con il verso anche la direzione del piatto
    // B35a: il telefono ha girato da sé verso e piatto (voto del rilevatore, profilo semplice): i riferimenti per verso
    // imparati prima stanno dalla parte sbagliata e ripartono, come dopo gli scambi di prova con il segno girato
    // (B46: _detectorSign, lo stesso del messaggio «sgn», e il cambio va nel registro)
    if (this._detectorSign(s.absSign === -1 ? -1 : 1, s.signVotes) && this.ctrlLato) Object.assign(this.ctrlLato, { n: 0, contro: 0 });
    // B71 (revisione): in fiera, con il verso del gesto incerto (verseUnsure), il lato lo dà la palla, e con lui il verso di
    // tutto il colpo: lettura (salita abituale, centro della mira, verso verticale del piatto), modelli per verso e colpo
    // contato negli scambi di prova. Prima cambiava solo il lato (ev.side): gli scambi di prova contavano il colpo nel verso
    // appena scartato (a schermo 4 dritti e 2 rovesci, imparati 0 e 6: livello «partial», 6 palle invece di 4) e i
    // riferimenti del dritto finivano in quelli del rovescio. Il voto sul segno resta sul verso grezzo (sopra).
    // fair: { side, src } dalla palla; gestSide: il lato che diceva il gesto (natpf.gs, per la regola KEEP del motore)
    // (audit per il lancio, dati della fiera, rilievo 2: anche a casa se il pacchetto lo chiede, gesti.latoDallaPalla)
    const arrive = Number.isFinite(s.at) ? performance.now()/1000 - s.at : null;
    s = this._controlloLato(s, arrive);   // (audit per il lancio: rete di sicurezza in partita, gesti.controlloLato)
    const fiera = !!this.engine.natpfUi?.fiera?.on || latoDallaPalla(), unsure = fiera && verseUnsure(s, arrive);
    let fair = null, gestSide = null;
    if (unsure && (s.dir === 1 || s.dir === -1)){
      fair = ballSide(this.engine, this.hand, this.role);
      if (fair){ gestSide = strokeSide(s.dir, this.hand); const bd = wantOfSide(fair.side, this.hand); if (bd !== s.dir) s = { ...s, dir: bd }; }
    }
    // forza e profondità voluta rispetto al proprio colpo tipico imparato giocando (richiesta del 23/10, C4): un colpo più
    // forte del solito va più in fondo, uno più morbido più corto. Prima il riferimento era il gesto della calibrazione,
    // spesso un colpetto (il 23/10 143 °/s): la parte relativa della forza era sempre piena e la profondità non seguiva
    // l'intensità. Il colpo tipico è nella stessa misura del picco (peak), quindi la forza si legge su quello. Finché non
    // c'è (primi colpi dello scambio), il riferimento della calibrazione
    const { ref, rawRef } = powerRefs(this.profile, this.typicalModel.value, { seen: this.typicalModel.seen, peak: s.peak });
    // salita abituale dei propri colpi in questo verso (gesti della calibrazione, o imparata giocando): classifyStroke
    const riseRef = habitualRise(this.profile, s.dir, this.riseModel);
    // pallonetto e palla corta come li fa chi gioca (esercizi del riscaldamento), rispetto al proprio colpo normale
    const own = ownShapes(this.ownShape, { rise: riseRef, forehandRise: this.profileRise(this.hand === 'left' ? -1 : 1), normal: this.shapeModel.value });
    const ev = { ...natpfSwingToEngine(s, { hand: this.hand, grip: this.grip, liftBaseline: this.liftModel.value, headBaseline: this.headModel.value, personal: this.personal, own, faceCenter: this.faceModel.center(s.dir), aimModel: this.aimModel, now: performance.now()/1000, displayLag: this.displayLagMs/1000, anticipation: anticipationFor(this.engine), prep: this.lastPrep, prepCapable: !!this.state.prep, ballHigh: ballIsHigh(this.engine, this.role), ref, rawRef, riseRef, aimFull: aimFullNow(), axesFixed: this.axesFixed, ...(this.casa ? { latMax: PHONE_STALE_S } : {}) }), role: this.role };
    // numero del colpo del telefono: la diagnostica lega così il gesto (tel.colpo) al suo esito nel motore (colpo.gioco)
    ev.natpf.seq = Number.isFinite(s.seq) ? s.seq : null;
    // colpo tipico di chi gioca, prima di questo colpo: il motore decide così se il gesto è debole (natpf_impact.WEAK)
    ev.natpf.typical = this.typicalModel.value ?? profileTypical(this.profile);
    // B25: il colpo tipico è già quello imparato giocando (almeno 3 colpi) e non ancora quello della calibrazione, spesso un
    // colpetto: il colpo super sulla forza relativa (natpf_duo_rules.relStrong) vale solo da qui in poi
    ev.natpf.typicalOwn = this.typicalModel.value != null;
    if (Number.isFinite(s.peak) && !Number.isFinite(ev.natpf.peak)) ev.natpf.peak = s.peak;
    if (Number.isFinite(s.angle)) ev.natpf.angle = s.angle;
    // gesto fatto a richiesta negli esercizi del pallonetto e della palla corta: non insegna niente del colpo normale
    const expect = typeof this.expectSpecial === 'function' ? this.expectSpecial() || null : null, rally = this.engine.phase === 'RALLY';
    if (rally && !expect) this.typicalModel.learn(s.peak, ev.natpf.intent);
    this.lastPrep = null;
    // B71: da dove viene il lato del colpo (ls: 'g' gesto, 'a' verso atteso dalla palla, 'p' posizione della palla) e le
    // misure del verso per il registro (vg verso grezzo dei sensori, vc confidenza, dur durata del gesto, hold attesa
    // della preparazione)
    // In fiera, con il verso del gesto incerto (verseUnsure), il lato lo dà la palla: un colpo su tre era letto dalla parte
    // opposta alla palla, quasi sempre per un errore del verso (registri del 18-19/11). Il lato decide la direzione della
    // palla anticipata o ritardata e il colpo super (che con il lato dalla palla non è mai «innaturale»). Con un verso il
    // colpo è già stato letto nel verso della palla (fair, sopra); natpf.gs è il lato che diceva il gesto, per la regola
    // KEEP del motore (natpf_impact: il braccio che torna si riconosce dal lato del gesto, non da quello della palla)
    ev.natpf.ls = ev.side ? 'g' : null;
    if (fair){ ev.side = fair.side; ev.natpf.ls = fair.src; if (gestSide) ev.natpf.gs = gestSide; }
    else if (!ev.side){ ev.side = sideFromBall(this.engine, this.hand, this.role); if (ev.side) ev.natpf.ls = 'p'; }
    // (gesto senza verso con il lato dalla preparazione: come prima, il lato dalla palla e basta)
    else if (unsure && !s.dir){
      const b = ballSide(this.engine, this.hand, this.role);
      if (b){ ev.natpf.gs = ev.side; ev.side = b.side; ev.natpf.ls = b.src; }
    }
    if (s.rawDir === 1 || s.rawDir === -1 || s.rawDir === 0) ev.natpf.vg = s.rawDir;
    if (Number.isFinite(s.dirConf)) ev.natpf.vc = s.dirConf;
    if (Number.isFinite(s.dur)) ev.natpf.dur = Math.round(s.dur);
    if (Number.isFinite(s.holdMs)) ev.natpf.hold = Math.round(s.holdMs);
    // riferimenti personali solo dai colpi normali: prima entravano anche pallonetti e palle corte, e dopo tre di fila il
    // quarto sembrava «normale» (usciva un dritto)
    if (!expect && NORMAL_SHOTS.has(ev.natpf.shot)){ this.liftModel.add(s.dir, s.lift); this.headModel.add(s.dir, ev.natpf.head); }
    // piatto e direzione abituali solo dai colpi dello scambio non deboli: servizi, preparazioni e micro-movimenti
    // spostavano il centro (il 23/10 scarti di 50–77° in quasi tutti i colpi)
    if (teachesNormal(ev, { rally, expect })){ this.faceModel.add(s.dir, s.face); this.aimModel.add(s.dir, s.heading); }
    if (rally && !expect) this.riseModel.learn(s.dir, s.shape?.rise, ev.natpf.intent);
    if (ev.natpf.intent && teachesNormal(ev, { rally, expect })) this.shapeModel.add(ev.natpf.intent.plane, ev.natpf.intent.shapePower);
    // colpo di prova: insegna i riferimenti solo se non è debole (B71: di ogni tipo, trialMark); marcato per la diagnostica
    // (B71, revisione: con il lato dalla palla il colpo conta nel verso della palla, quello mostrato a schermo; dir è il
    // verso già corretto dal segno, il learner non lo rigira)
    if (probe != null){ this.learner.mark(probe, { ...trialMark(ev, { rally, expect }), ...(fair ? { dir: s.dir } : {}) }); ev.natpf.prova = true; }
    else if (T) ev.natpf.prova = true;
    for (const fn of this.swingListeners) try { fn(ev, s); } catch (e){ console.error(e); }
    // P2 locale dello split screen: come un colpo del Player 2 arrivato dalla rete (natpf_split.js); altrimenti
    // _emitSwing instrada già P1 in locale e P2 verso l'host (relay della stanza 1v1)
    if (this.localP2) mc._emitP2Swing({ ...ev, source: 'phone', hand: this.hand });
    else mc._emitSwing(ev);
  }
  // Preparazione del colpo (racchetta portata indietro, nel verso opposto al colpo): la racchetta in gioco si carica
  // da quella parte e il colpo che segue vale come «preparato» (natpfSwingToEngine → prep).
  _onPrep(p){
    if (!this.ready) return;
    if (this.learner.sign === -1) p = { ...p, dir: -p.dir };
    this.lastPrep = { ...p };
    this._diag('prep', p);
    const side = strokeSide(-p.dir, this.hand), actor = this.fixedRole ? this.actor : this.engine.localActor || this.engine.player;
    if (actor && side) (actor.userData || (actor.userData = {})).natpfPrep = { side, until: performance.now() + 750, amount: clamp((p.angle || 30)/50, .45, 1) };
  }
  /* ---------- B46 · segni coerenti ---------- */
  // Tre segni girano il verso del colpo (e con lui dritto e rovescio): quello dell'accelerazione sulla pagina del telefono
  // (motion-sign.js, votato dai tocchi: as nel messaggio «dev»), quello del rilevatore del telefono (swing-detect.js, voto
  // dei colpi con il verso atteso: sg nel colpo, messaggio «sgn») e quello imparato qui dagli scambi di prova
  // (learner.sign, natpf_trial_learn.js). Ogni cambio va alla diagnostica e al registro dello stand: _diag 'verso' con
  // causa ('tocchi' | 'pagina' | 'rilevatore' | 'prova' | 'calibrazione'), stato (il segno nuovo, ±1) e ruolo
  // (B71: voti = [d'accordo, contrari] che hanno deciso il cambio, quando si sanno: scambi di prova e rilevatore)
  _signEvent(causa, stato, voti = null){ this._diag('verso', { causa, stato: stato === -1 ? -1 : 1, ruolo: this.role, ...(Array.isArray(voti) && voti.length === 2 ? { voti: [voti[0], voti[1]] } : {}) }); }
  // Segno dell'accelerazione del telefono: cambiato nello stesso collegamento (i tocchi l'hanno votato al contrario) o da
  // un collegamento all'altro (pagina ricaricata, altro telefono). Il segno imparato dagli scambi di prova compensava quello
  // di prima: con il segno nuovo la compensazione girerebbe di nuovo ogni colpo (il 14/11: dritto e rovescio scambiati in
  // tutta la partita). Si riparte da +1 e da capo con i riferimenti che dipendono dal verso, come per il rilevatore. true
  // se è cambiato
  // B45.1 (revisione del B46, punto 6): la causa 'telefono nuovo' quando cambia il telefono (abbinamento nuovo o telefono e
  // browser diversi nel «dev»: tra due visitatori un iPhone dopo un Android è normale), 'pagina' solo per lo stesso telefono
  // con la pagina ricaricata. ua, prevUa: telefono di questo «dev» e di quello prima
  _accSignSeen(as, { ua = null, prevUa = null } = {}){
    if (as !== 1 && as !== -1) return false;
    const joins = this.state.joins || 0, pairs = this.state.pairs || 0, prev = this.accSign, same = this.accSignJoins === joins;
    const other = (this.accSignPairs != null && pairs !== this.accSignPairs) || (!!ua && !!prevUa && ua !== prevUa);
    this.accSign = as; this.accSignJoins = joins; this.accSignPairs = pairs; this.accSignUa = ua ?? this.accSignUa;
    if (prev == null || prev === as) return false;
    this.learner.reset(); this.aimModel.reset(); this.riseModel.reset(); this.faceModel.reset(); this.lastExpect = null;
    this._signEvent(same ? 'tocchi' : other ? 'telefono nuovo' : 'pagina', as);
    return true;
  }
  // Segno del rilevatore del telefono (profilo semplice): i riferimenti per verso imparati prima stanno dalla parte
  // sbagliata e ripartono (B35a). Il segno imparato dagli scambi di prova resta: il voto del rilevatore lo corregge, non lo
  // raddoppia (il telefono vota con il verso atteso già girato da quel segno). true se è cambiato
  _detectorSign(v, voti = null){
    const sign = v === -1 ? -1 : 1;
    if (sign === (this.phoneSign ?? 1)) return false;
    this.phoneSign = sign; this.aimModel.reset(); this.riseModel.reset(); this.faceModel.reset();
    this._signEvent('rilevatore', sign, voti);
    return true;
  }
  // B74: ordine degli assi del giroscopio che il telefono usa davvero (messaggio «dev» ax, natpf_gyro_axes.js): 1 rotazione
  // riordinata (Android con «Corretti»), 0 lasciata com'era (iPhone, o «Come prima»), senza = pagina del telefono di prima
  // (quelle del B74 lo dicevano solo con «Corretti»; dal B77 sempre; una scheda nuova su Android dice 0 provvisorio, che
  // _onDevice salta, e 1 dopo il primo cfg: non c'è niente da azzerare).
  // Quando cambia tra riordinata e no, la punta, la salita e il piatto imparati con l'altro ordine non valgono più e ripartono,
  // con quello che si era imparato dagli scambi di prova (come al cambio del segno); il telefono, se era calibrato, rifà la
  // calibrazione da sé. true se è cambiato
  // «dev» del telefono. (Revisione del B77: axesWait = scheda del telefono che non ha ancora ricevuto il cfg; il suo ordine
  // degli assi è provvisorio, quello vero arriva con il «dev» dopo il cfg: fino ad allora non si tocca niente)
  _onDevice(d){
    const prevUa = this.device?.ua ?? null; this.device = d; this._diag('dispositivo', d);
    this._accSignSeen(d?.accSign, { ua: d?.ua ?? null, prevUa });
    // B96.8 (Super Shot): telefono che ha già fatto gli scambi di prova su questo computer: il verso imparato torna
    this._segnoDalTelefono();
    this._anticipoDalTelefono(d);
    if (!d?.axesWait) this._axesSeen(d?.axes);
    this._onStory(d?.story);
  }
  _axesSeen(ax){
    const v = ax === 1 ? 1 : 0, prev = this.axesApplied;
    this.axesApplied = v;
    if (prev == null || prev === v) return false;
    this.learner.reset(); this.aimModel.reset(); this.riseModel.reset(); this.faceModel.reset(); this.lastExpect = null;
    this._diag('assi', { corretti: v === 1, ruolo: this.role });
    return true;
  }
  onDiag(fn){ this.diagListeners.add(fn); return () => this.diagListeners.delete(fn); }
  onState(fn){ this.stateListeners.add(fn); return () => this.stateListeners.delete(fn); }
  _diag(kind, d){ for (const fn of this.diagListeners) try { fn(kind, d); } catch (e){ console.error(e); } }
  onRaw(fn){ this.rawListeners.add(fn); return () => this.rawListeners.delete(fn); }
  onDropped(fn){ this.dropListeners.add(fn); return () => this.dropListeners.delete(fn); }
  onSwing(fn){ this.swingListeners.add(fn); return () => this.swingListeners.delete(fn); }
  /* ---------- B45.1 · attività e cadute ---------- */
  // attività di chi ha in mano il telefono (gesti, tocchi, sensori attivati): il chiosco la conta come un clic sul computer
  onActivity(fn){ this.activityListeners.add(fn); return () => this.activityListeners.delete(fn); }
  _activity(){ for (const fn of this.activityListeners) try { fn(this); } catch (e){ console.error(e); } }
  // ultimo istante (performance.now) in cui il telefono si è mosso (link.js: sensori oltre MOVE.dps), null se mai
  get movedAt(){ return Number.isFinite(this.link?.L?.movedAt) ? this.link.L.movedAt : null; }
  // posto per le cadute di oggi: il telefono di sempre è il Telefono 1, il secondo telefono dello stesso schermo il Telefono 2
  get dropSlot(){ return this.fixedRole === 'p2' ? 'p2' : 'p1'; }
  // caduta vista da questo computer (evento «drop» di link.js): contata subito con il suo motivo
  // (link, joins, B45.2: di quale collegamento era, cioè il numero dell'ingresso del telefono che è caduto: link.L.joins)
  _onDrop(d){
    const motivo = MOTIVI.includes(d?.motivo) ? d.motivo : 'chiuso', causa = d?.causa === 'computer' || d?.causa === 'telefono' ? d.causa : null;
    this.drop = { motivo, causa, ms: Number.isFinite(d?.ms) ? Math.round(d.ms) : null, at: performance.now(), counted: motivo, end: null, link: this.link, joins: this.state.joins || 0 };
    segnaCaduta(this.dropSlot, motivo);
    this._diag('caduta', { motivo, causa, ms: this.drop.ms });
  }
  // B45.2: motivo della caduta del collegamento che c'era, vista da questo computer, finché il telefono non è rientrato
  // (null da collegato, dopo «Scollega» fatto dal computer, che non è una caduta, o se non si sa): il riquadro della pausa
  // dice «pagina chiusa» o «scollegato dal telefono» e apre subito il QR (natpf_phone_watch.GONE_HOLDS)
  get dropMotivo(){
    const d = this.drop;
    return d && !d.fonte && !this.connected && d.link === this.link && d.joins === (this.state.joins || 0) ? d.motivo : null;
  }
  // Racconto della caduta del telefono (messaggio «dev» dopo il benvenuto, link-life.readStory): chiarisce il motivo della
  // caduta che questo computer ha visto; se il computer non l'ha vista, è una caduta del telefono che il computer non ha
  // fatto in tempo a vedere (fonte 'telefono'), oppure, se è di prima che partisse questa pagina del gioco, l'ha fatta la
  // pagina del gioco ricaricata (o il programma chiuso e riaperto)
  // B45.2 (revisione del B45.1, punto 2): il racconto arriva nel primo «dev» dell'ingresso nuovo e parla della caduta del
  // collegamento di prima. Se questo computer quella caduta l'ha già (stesso collegamento, ingresso di prima: joins − 1) il
  // racconto la chiarisce e basta, qualunque sia il tempo passato: una caduta nuova si aggiunge solo se il computer non ne ha
  // già una di quel telefono dall'ultimo collegamento. Prima valevano 20 s tra le due: con lo schermo del telefono spento per
  // più di 30 s il telefono raccontava al risveglio, e la stessa caduta si contava due volte (due righe «caduto»)
  _onStory(tel, now = performance.now()){
    if (!tel || !Number.isFinite(tel.ms)) return;
    const d = this.drop, telAt = now - tel.ms, joins = (this.state.joins || 0) - 1, extra = { prove: tel.prove ?? 0, fallite: tel.fallite ?? 0, ...(tel.tipo ? { tipo: tel.tipo } : {}) };
    if (d && d.link === this.link && d.joins === joins){
      if (d.end) return;                                   // già chiarita (o già raccontata): un racconto per caduta
      const end = motivoFinale(d, tel);
      d.end = { ...end, ...extra };
      if (end.motivo !== d.counted){ chiarisciCaduta(this.dropSlot, d.counted, end.motivo); d.counted = end.motivo; }
      return;
    }
    if (tel.ms > STORY_MAX_MS) return;                     // racconto troppo vecchio (scheda rimasta aperta): non si sa
    const before = cadutaPrimaDellaPagina({ tel, now, pageStart: 0 });
    const end = before ? { motivo: 'pagina del gioco ricaricata', causa: 'computer' } : { ...motivoFinale(null, tel), causa: 'telefono' };
    this.drop = { motivo: end.motivo, causa: end.causa, ms: null, at: telAt, counted: end.motivo, end: { ...end, ...extra }, before, fonte: 'telefono', link: this.link, joins };
    segnaCaduta(this.dropSlot, end.motivo);
    this._diag('caduta', { motivo: end.motivo, causa: end.causa, fonte: 'telefono', before, dopoS: Math.round(tel.ms/100)/10 });
  }
  _onToss(t){
    const mc = this.engine.motionController;
    if (!mc || !this.ready) return;
    if (tossVecchio(t, performance.now()/1000, this.casa)){ this.ignoredTosses = (this.ignoredTosses || 0) + 1; return; }
    if (this.localP2) mc._emitP2Toss({ source: 'phone', shotType: 'lob', speed: 1.1, dirX: 0, dirY: -.9 });
    else mc._emitToss({ source: 'natpf-phone', shotType: 'lob', speed: 1.1, dirX: 0, dirY: -.9, role: this.engine.playerRole });
  }

  // comandi della calibrazione (vedi racchetta.js → command)
  // gestures (B28): calibrazione con i gesti anche se l'opzione dello stand è «Giocando» o «Nessuna» («Calibra con i gesti»
  // nel pannello del telefono); senza, con quelle opzioni il telefono riceve subito il profilo semplice (_autoProfile)
  recalibrate({ gestures = false } = {}){
    this.simple = false; this.gestureCal = !!gestures; this.skipAskedAt = -1e9;
    this.cal = { step: null, review: null, freeOk: false, grip: null, attempts: [], idle: false }; this.calView = CAL_VIEW_EMPTY; this.link?.cmd('cal'); this._changed();
  }
  // B28, «molte persone, un telefono»: chi gioca adesso non eredita niente da chi c'era prima. Il telefono riparte dal
  // profilo semplice (cal + skip: azzera sul telefono i colpi giocati e il segno imparato, swing-detect setProfile; lo
  // capisce anche una pagina di prima) e sul computer la fine della «calibrazione» azzera colpo tipico, salita, piatto,
  // mira, verso e prototipi dei colpi speciali (_onCal done). Con la calibrazione «Con i gesti» non si tocca niente: il
  // profilo dei gesti resta finché non si preme «Nuovo giocatore» o «Ricalibra». false se non si è fatto niente
  freshPlayer(){
    if (!this.autoSimple || !this.connected || this.tutWait) return false;
    this.recalibrate(); this.skipAskedAt = this.resetAt = performance.now(); this.skipCalibration();
    return true;
  }
  // Il profilo da capo chiesto dal gioco è in viaggio: per un attimo il telefono dice «calibrazione» e non «pronto», ed
  // è previsto. Vale al massimo RESET_GRACE_MS dalla richiesta, solo con il telefono collegato in quello stato; chi
  // guarda la salute del telefono (natpf_phone_watch.phoneHealthOf) in quel tratto non lo prende per «non pronto»
  // (revisione del B28, difetto 6: con 500 ms di rete la partita andava in pausa 3 s all'inizio degli scambi di prova)
  get resetting(){
    return this.resetAt != null && this.connected && !this.ready && this.autoSimple && this.state.phone === 'cal' && performance.now() - this.resetAt < RESET_GRACE_MS;
  }
  /* ---------- scambi di prova (B28): il gioco manda palle di cui conosce il lato ---------- */
  // inizio: profilo da capo e niente di imparato; il telefono mostra «Scambi di prova» (messaggio ph con tr)
  // (keep: chi ha un profilo fatto con i gesti lo tiene: gioca gli scambi di prova ma il gioco non ne impara niente)
  beginTrial({ keep = this.keepsGesture } = {}){
    if (!keep){ this.gestureCal = false; this.freshPlayer(); }
    // (revisione del B46, punto 7: il segno imparato dagli scambi di prova di prima che torna a +1 si scrive)
    const turned = this.learner.sign === -1;
    // (B71: in fiera il segno cambia solo con prova forte e concorde, TRIAL_SIGN.fiera voti)
    // (audit per il lancio, Super Shot: a casa almeno gesti.votiSegno.prova voti al contrario e nessuno a favore, signHome)
    const fiera = !!this.engine.natpfUi?.fiera?.on;
    this.learner.reset(); this.learner.signNeed = fiera ? TRIAL_SIGN.fiera : 0; this.learner.signHome = fiera ? 0 : votiSegno()?.prova || 0;
    this.provaConcorde = null;
    this.trial = { ball: 0, want: 0, keep }; this.lastPhase = null; this.lastExpect = null;
    if (turned) this._signEvent('prova', 1);
    this._changed();
  }
  // palla nuova in arrivo: want = +1 alla destra di chi gioca, −1 alla sinistra (0: non si sa, il colpo non vota)
  trialBall(want = 0){ if (this.trial){ this.trial.ball++; this.trial.want = want === 1 ? 1 : want === -1 ? -1 : 0; this.trial.at = this.engine.elapsedTime; } }
  // palla finita (colpita o persa): fino alla prossima i gesti non votano
  trialIdle(){ if (this.trial) this.trial.want = 0; }
  get trialOn(){ return !!this.trial; }
  // (audit per il lancio, Super Shot) scambi di prova con i voti sul segno ancora misti: natpf_trial gioca qualche palla in più
  get trialIncerto(){ return !!this.trial && !this.trial.keep && this.learner.signHome > 0 && !this.learner.concordi; }
  // B96.8 (Super Shot): questo telefono ha già fatto la prima prova su questo computer (scambi di prova da non rifare)
  // (audit per il lancio, dati della fiera, rilievo 2: e con la stessa mano; chi lo prende con l'altra mano rifà la prova)
  get provaFatta(){ const n = edizione()?.id === 'generico' ? telefonoNoto(this.device?.id) : null; return !!n && (!n.mano || n.mano === this.hand); }
  // fine vera degli scambi di prova: si ricorda il telefono con il verso imparato
  // (audit per il lancio: solo se i voti sul segno erano concordi, provaConcorde da endTrial, e con la mano di chi gioca;
  // con i voti misti il telefono non si ricorda e la prova si rifà la volta dopo)
  segnaProva(){ return edizione()?.id === 'generico' && this.provaConcorde !== false && segnaTelefono(this.device?.id, { segno: this.learner.sign, mano: this.hand, ...this._anticipoMs() }); }
  // B96.8 (Super Shot): il verso imparato con questo telefono torna. Audit per il lancio: solo con la mano con cui è stato
  // imparato; con l'altra mano (un'altra persona, o la presa al contrario) si torna al verso del telefono (+1) e la prova si
  // rifà (provaFatta)
  _segnoDalTelefono(){
    if (!this.device?.id || edizione()?.id !== 'generico' || this.trial) return;
    const n = telefonoNoto(this.device.id), ok = !!n && (!n.mano || n.mano === this.hand);
    if (ok && n.segno !== this.learner.sign){ this.learner.ripristina?.(n.segno); this.segnoNoto = true; }
    else if (!ok && this.segnoNoto && this.learner.sign === -1){ this.learner.ripristina?.(1); this.segnoNoto = false; this._signEvent('mano', 1); }
  }
  // Audit per il lancio (dati della fiera, rilievo 2; pacchetti con gesti.controlloLato, Super Shot): rete di sicurezza in
  // partita. Nei primi «colpi» colpi chiari di ogni attività (partita, minigioco…) il verso letto dal gesto, già corretto dai
  // segni, si confronta con quello atteso dal lato della palla (expectedStrokeDir: palla in arrivo oltre BODY_ZONE, non
  // alta). Colpo chiaro: verso del gesto sicuro (non verseUnsure) e palla da una parte. Se almeno quota dei colpi è al
  // contrario (con 10 colpi e 0,7: al settimo, anche prima del decimo) il segno imparato si gira, una volta: questo colpo e i
  // seguenti si leggono al contrario, il telefono noto si aggiorna e il computer lo dice (LATO_INVERTITO). Un cambio del
  // segno del rilevatore del telefono fa ripartire il conto (_onSwing). Restituisce il colpo (girato o com'era)
  _controlloLato(s, arrive = null){
    const C = controlloLato();
    if (!C || this.trial || this.engine.phase !== 'RALLY' || !this._incoming() || this.expectSpecial?.()) return s;
    const seq = this.activitySeq;
    let K = this.ctrlLato;
    if (!K || K.seq !== seq) K = this.ctrlLato = { seq, n: 0, contro: 0, fatto: false };
    if (K.fatto || K.n >= C.colpi || (s.dir !== 1 && s.dir !== -1) || verseUnsure(s, arrive)) return s;
    const ex = expectedStrokeDir(this.engine, this.hand, this.role);
    if (!ex) return s;
    K.n++; if (s.dir !== ex) K.contro++;
    if (K.contro < Math.ceil(C.quota*C.colpi - 1e-9)) return s;
    K.fatto = true;
    const next = this.learner.sign === -1 ? 1 : -1;
    this.learner.ripristina?.(next); this.aimModel.reset(); this.riseModel.reset(); this.faceModel.reset(); this.lastExpect = null;
    this._signEvent('controllo', next, [K.n - K.contro, K.contro]);
    if (edizione()?.id === 'generico' && this.device?.id) aggiornaTelefono(this.device.id, { segno: next });
    this.engine.natpfUi?.toast?.(LATO_INVERTITO);
    return signedSwing(s, -1);
  }
  // Audit per il lancio (dati della fiera, rilievo 1; pacchetti con tempo.anticipo 'adattivo', Super Shot): l'anticipo
  // abituale di chi gioca (natpf_impact.anticipoModel, uno per ruolo nel motore) si ricorda con il telefono. Al «dev» di un
  // telefono noto torna quello ricordato; un telefono diverso da quello di prima (un'altra persona) riparte da 0; lo stesso
  // telefono che si ricollega tiene quello che il motore ha imparato
  _anticipoMs(){ return anticipoAdattivo() ? { anticipo: Math.round((anticipoModel(this.engine, this.role)?.value || 0)*1000) } : {}; }
  _anticipoDalTelefono(d){
    if (!anticipoAdattivo() || !d?.id || d.id === this.antId) return;
    const prev = this.antId, n = telefonoNoto(d.id), m = anticipoModel(this.engine, this.role);
    this.antId = d.id;
    if (n && Number.isFinite(n.anticipo)){ m?.reset(n.anticipo/1000); this.antSalvato = n.anticipo; }
    else if (prev){ m?.reset(0); this.antSalvato = 0; }
  }
  // giocando: si scrive quando è cambiato di almeno 5 ms da quello scritto, e solo per un telefono già noto (aggiornaTelefono)
  _salvaAnticipo(){
    const id = this.device?.id, a = this._anticipoMs().anticipo;
    if (!id || a == null || Math.abs(a - (this.antSalvato ?? 0)) < 5) return;
    if (aggiornaTelefono(id, { anticipo: a })) this.antSalvato = a;
  }
  // «Ricalibra», «Nuovo giocatore»: la prova si rifà
  dimenticaProva(){ return dimenticaTelefono(this.device?.id); }
  // colpi di prova imparati finora per lato di chi gioca: { forehand, backhand, total }
  // (chi tiene il profilo dei gesti non ha niente da imparare: conta come fatto. Revisione del B28, difetto 7: nello
  // stesso schermo con un giocatore calibrato con i gesti gli scambi di prova arrivavano sempre al tetto di tempo)
  trialCounts(){
    if (this.trial?.keep) return { 1: TRIAL.perSide, '-1': TRIAL.perSide, forehand: TRIAL.perSide, backhand: TRIAL.perSide, total: 2*TRIAL.perSide, keep: true };
    return this.learner.counts(this.hand);
  }
  // fine: il profilo imparato sostituisce quello semplice (se i colpi bastano) e semina i riferimenti come fa la
  // calibrazione con i gesti; colpo tipico e forma del colpo normale restano quelli imparati dai colpi di prova (come dopo
  // il riscaldamento). Restituisce il riassunto { level, n, sign, ref } per chi mostra l'esito e per la diagnostica
  endTrial(){
    if (!this.trial) return null;
    const keep = !!this.trial.keep;
    this.trial = null; this.lastPhase = null; this.lastExpect = null;
    this.provaConcorde = keep || this.learner.concordi;   // (audit per il lancio: segnaProva solo con i voti concordi)
    // (keep: ha tenuto il profilo dei gesti, niente da imparare: chi mostra l'esito lo dice e riempie i puntini)
    if (keep) return { level: 'gesti', keep: true, n: { forehand: 0, backhand: 0 }, sign: 1, ref: this.profile?.ref ?? null, votes: { agree: 0, against: 0 } };
    const L = this.learner, level = L.level(), learned = L.profile(this.profile), counts = L.counts(this.hand);
    if (learned){
      this.profile = learned; this.simple = false; this.madeBy = 'prova'; this.gestureAt = null;
      // i riferimenti per verso hanno visto i primi colpi con il verso di prima della correzione: da capo, dal profilo
      // B35a: seme dai colpi veri dello scambio (trusted): una mira tenuta non sposta il centro (natpf_gestures.AIM)
      this.aimModel.reset(); for (const dir of [1, -1]) this.aimModel.seed(dir, learned.faceRef?.[dir]?.heading, { trusted: true });
      this.riseModel.reset(); this.faceModel.reset();
      this.liftModel.reset(this.liftBaseline); this.headModel.reset(headBaselineFromProfile(learned, this.hand) ?? 0);
      this.shapeModel.seed(profileShapePower(learned));
      // soglie del telefono sul colpo di chi gioca (pagine dal B28; quelle di prima ignorano il messaggio)
      const th = phoneThresholds(learned, learned.noise);
      if (th && this.connected) this.link.send({ t: 'pf', ...th });
    } else if (L.flips){ this.aimModel.reset(); this.riseModel.reset(); this.faceModel.reset(); }
    const out = { level, n: { forehand: counts.forehand, backhand: counts.backhand }, sign: L.sign, ref: learned?.ref ?? null, votes: L.votes };
    this._changed();
    return out;
  }
  // palla in arrivo verso chi tiene questo telefono (l'ha mandata l'altro, o il lanciapalle)
  _incoming(){ const b = this.engine.ball; return this.engine.phase === 'RALLY' && !!b?.inPlay && b.lastHitter !== mineOf(this.engine, this.role); }
  retry(){ this.cal.attempts = []; this.link?.cmd('retry'); }
  confirm(){ this.link?.cmd('confirm'); }
  invert(){ this.link?.cmd('invert'); }
  skipGrip(){ this.link?.cmd('skipGrip'); }
  forget(){ this.link?.forget(); this.recalibrate(); }
  // «Nuovo giocatore» (B18, difetto 5 del B16): chi arriva dopo non eredita niente di chi c'era prima, e il telefono resta
  // collegato (niente link.forget, niente QR da rifare). Si azzerano: tutorial visto (anche il corto), calibrazione
  // (profilo e riferimenti della forza di powerRefs: con il profilo nullo e il colpo tipico vuoto non resta niente del
  // giocatore di prima), colpo tipico, salita, piatto, verso e mira abituali, prototipi dei colpi speciali (pallonetto e
  // palla corta). Sul telefono «cal» cancella il profilo salvato e la calibrazione nuova azzera i colpi giocati
  // (swing-detect setProfile: effRef). gate: il telefono aspetta il tutorial prima di calibrare (lo apre chi porta il
  // visitatore in campo: natpf_training, o la metà dello stesso schermo). Telefono non collegato in quel momento (schermo
  // spento, pagina ricaricata): la calibrazione si chiede appena torna (_sendGrip), anche se il telefono ha ancora il
  // profilo di prima. La mano non si tocca qui: la decide il gioco (natpf_new_player)
  // causa (B45.1): chi lo chiede, per la riga del segno del registro ('nuovo giocatore' | 'chiosco')
  resetPlayer({ gate = true, causa = 'nuovo giocatore' } = {}){
    this.dimenticaProva?.();   // B96.8: «Nuovo giocatore» rifà la prova
    this.forgetTutorial();
    this.profile = null; this.madeBy = null; this.gestureAt = null; this.liftBaseline = 0; this.lastExpect = null;
    this.liftModel.reset(null); this.faceModel.reset(); this.aimModel.reset(); this.headModel.reset(0);
    this.riseModel.reset(); this.typicalModel.reset(); this.shapeModel.reset(); this.resetSpecials();
    // (revisione del B46, punto 7: il segno imparato che torna a +1 si scrive, come con la calibrazione)
    const turned = this.learner.sign === -1;
    this.learner.reset(); this.trial = null;
    if (turned) this._signEvent(String(causa || 'nuovo giocatore'), 1);
    if (anticipoAdattivo()){ anticipoModel(this.engine, this.role)?.reset(0); this.antSalvato = 0; }   // (audit per il lancio)
    this.recalPending = !this.connected;
    if (this.connected && gate) this.waitTutorial(true);
    this.recalibrate();
  }
  // salta i gesti della calibrazione: il telefono usa un profilo semplice (verso dalla gravità, tipo di colpo dalla forma,
  // forza dalla velocità vera; manca solo il colpo tipico)
  skipCalibration(){ this.simple = true; this.link?.cmd('skip'); this._changed(); }
  // «Ricollega»: il telefono rifà il collegamento con la sua chiave di ripresa (canali nuovi), senza ricaricare la pagina.
  // false se non è collegato (allora si ricollega da solo o con il QR)
  relink(){ return !!this.link?.relink?.(); }

  // Esito dei colpi al telefono (vibrazione e scritta), dalle stesse chiamate che motore base usa per l'aptica.
  feedback({ role, kind, grade = '', shotType = '', quality = null, late = false } = {}){
    if (!this.ready || (role || 'p1') !== this.role) return;
    const shot = /SMASH/i.test(shotType) ? 'smash' : /LOB/i.test(shotType) ? 'lob' : /SLICE/i.test(shotType) ? 'slice' : 'drive';
    // vib: vibrazione per esito (lunga = perfetto, breve = buono, doppia = errore); i telefoni senza supporto la ignorano
    const vib = quality ? VIBRATION[quality.color] : undefined;
    // B18 (difetto 10): il telefono dice la stessa cosa del computer. Il voto viene dall'esito del computer (quality), poi
    // «Fuori» e «In rete» con il perché quando viene dal tempo (why: «troppo presto», «in ritardo»…); prima il telefono
    // ignorava fuori e rete e diceva «In anticipo» mentre il computer diceva «Fuori»
    // B37: in partita «Fuori» e «In rete» aspettano la palla: al colpo wait (scritta neutra, vibrazione breve), poi lo
    // stesso messaggio con l'esito vero e late quando la palla tocca terra o la rete (natpf_shot_feedback.settle)
    if (kind === 'hit') this.link.send({ t: 'ev', k: 'contact', label: phoneLabel(quality, grade), shot, vib,
      ...(quality?.wait ? { wait: 1 } : {}), ...(late ? { late: 1 } : {}),
      out: quality?.label === 'Fuori', net: quality?.label === 'In rete', ...(quality?.label === 'Troppo lunga' ? { long: true } : {}),
      // B18.2 passo 3 (D8): per la palla corta lunga o in rete, senza un errore di tempo, il motivo (cause: «da troppo lontano»…)
      // (revisione finale: con un errore di tempo e una causa diversa vanno tutti e due, «in ritardo · da troppo lontano»,
      // come sul computer; prima il telefono perdeva la causa)
      ...(quality?.why || quality?.cause ? { why: phoneWhy(quality) } : {}) });
    else if (kind === 'whiff') this.link.send({ t: 'ev', k: 'miss', why: /REACH/i.test(grade) ? 'portata' : /EARLY/i.test(grade) ? 'presto' : 'tardi', vib: VIBRATION.red });
    // «Punto tuo» / «Punto avversario» solo a punto finito (_awardPoint: point_won o fault), con il motivo in italiano
    else if (kind === 'point_won' || kind === 'fault') this.link.send({ t: 'ev', k: 'point', mine: kind === 'point_won', txt: pointReason(grade) });
  }

  // B18 (miglioramento 2): lancio del servizio senza battuta, la palla è ricaduta. Il telefono lo dice come il computer
  // (natpf_serve_coach.js): «Lancio a vuoto», poi si rilancia
  tossMissed(){
    if (!this.ready || !this.link) return;
    this.link.send({ t: 'ev', k: 'miss', why: 'lancio', vib: VIBRATION.red });
  }

  _sendTouchLock(phase){
    const E = this.engine, ui = E.natpfUi;
    if (!this.connected || !ui) return;
    const slot = this.role;
    const countdown = !!(ui.readyGo?.cd.running && ui.readyGo.ids.includes(slot))
      || !!(ui.split?.countdownRunning && !ui.split.webcam);
    const usingPhone = E.natpfSplit?.active ? !ui.split?.webcam : ui.phone === this && ui.controller === 'phone';
    const inField = ui.trial?.active || ui.matchLive?.() || phase === 'pause';
    const inUse = usingPhone && inField;
    // (B98 TV.3b: nell'app in pausa lo schermo resta libero: è il telecomando della pausa sulla TV)
    const on = !(isAppMode() && phase === 'pause') && phoneTouchRequested({ phase, inUse, countdown, enabled: ui.kiosk?.touchLockEnabled, autoPlay: E.autoPlayMode });
    const key = `${this.state.joins || 0}:${on ? 1 : 0}:${slot}`;
    if (this.touchLockSent === key) return;
    this.touchLockSent = key;
    this.link.send({ t: 'tl', on: on ? 1 : 0, slot });
  }

  // Fase al telefono (con «tr» e il testo della moviola), a ogni fotogramma da update()
  _syncPhase(){
    let phase = this.connected ? (this.lagProbe ? 'play' : phoneGamePhase(this.engine, this.role)) : null;
    // B98 TV.3b: nell'app la pausa aperta sulla TV (pulsante «Pausa» del telefono) va al telefono come «pause»: niente
    // colpi, telecomando acceso per Riprendi e le altre voci. Fuori dall'app come prima
    if (isAppMode() && ['serve', 'toss', 'play'].includes(phase) && this.engine.natpfUi?.pause?.isOpen) phase = 'pause';
    // (tr, B28: scambi di prova in corso, il telefono lo scrive; le pagine di prima lo ignorano)
    // (B45.1: la moviola è una pausa con il suo testo, REPLAY_NOTE)
    if (phase && phase !== this.lastPhase){ this.lastPhase = phase; this.link.send({ t: 'ph', ph: phase, ...(this.trial ? { tr: 1 } : {}), ...(phase === 'pause' && this.engine.phase === 'REPLAY' ? { txt: REPLAY_NOTE } : {}) }); }
    return phase;
  }
  // B98 TV.3b: a partita ferma il motore non chiama update(); nell'app la fase e il blocco del tocco vanno al telefono lo
  // stesso (giro di natpf_ui, 10 volte al secondo), così in pausa il telefono diventa il telecomando
  tickInPausa(){
    if (!this.link || !isAppMode()) return;
    this._sendTouchLock(this._syncPhase());
  }
  // Ogni fotogramma: fase al telefono e orientamento del telefono alla racchetta del motore base.
  update(){
    if (!this.link) return;
    const phase = this._syncPhase();
    this._autoProfile(); this._sendBuild(); this._sendNext(); this._sendName(); this._sendTouchLock(phase);
    // verso del colpo atteso: il telefono distingue così la preparazione (verso opposto) dal colpo. Con il verso corretto
    // dagli scambi di prova (dirSign −1) va al telefono girato: per lui dritto e rovescio sono scambiati
    const ex = phase === 'play' && this.ready ? expectedStrokeDir(this.engine, this.hand, this.role)*this.learner.sign : 0;
    if (this.connected && ex !== this.lastExpect){ this.lastExpect = ex; this.link.send({ t: 'ex', d: ex }); }
    // a rete (B17.4): soglie basse sul telefono per i tocchi morbidi, finché si resta entro NET_Z dalla rete nello scambio
    this.setNet(phase === 'play' && this.ready && atNet(this.engine, this.role, !!this.atNet));
    // B71: modalità fiera accesa o spenta con il telefono già collegato: il segno di fiera va al telefono (cfg sn)
    if (this.connected && this.gripSent && this.signNeed !== (this.cfgSn ?? 0)) this.link.send(this._cfg());
    // B74: «Assi del giroscopio» cambiato nel pannello dello stand con il telefono già collegato: va al telefono (cfg ax)
    // (B77: cfgAx null = nessun cfg ancora mandato a questo collegamento: lo manda _sendGrip)
    else if (this.connected && this.gripSent && this.cfgAx != null && this.axesWanted !== this.cfgAx) this.link.send(this._cfg());
    if (!this.connected) this.lastPhase = null;
    this._syncPhoneState();
  }
  _syncPhoneState(){
    const mc = this.engine.motionController;
    // il P2 locale non tocca lo stato del telefono del motore: quello inclina la racchetta del P1
    if (!mc || this.fixedRole) return;
    const ready = this.ready, was = mc.externalRacket === 'natpf-phone';
    if (!ready && !was) return;                                  // telefono NATPF non in uso: stato del relay del motore base
    // finché il telefono NATPF è pronto il polling del relay non sovrascrive stato e orientamento
    mc.externalRacket = ready ? 'natpf-phone' : null;
    mc.phoneState.connected = ready;
    if (ready){
      // presa orizzontale: la racchetta segue il piatto del telefono; altrimenti il flusso dei sensori (LAN)
      const face = this.link.face && this.link.face(), motion = face ? null : this.link.motion();
      const now = performance.now();
      let tilt = face ? racketTiltFromFace(face) : motion && !motion.stale ? racketTiltFromRotation(motion.rotation, motion.confidence) : null;
      if (tilt && this.casa) this.tiltBuono = { tilt, at: now };
      else if (!face && !(motion && !motion.stale)) tilt = this.casa && this.tiltBuono ? tiltTenuto(this.tiltBuono.tilt, now - this.tiltBuono.at) : { pitch: 0, roll: 0, yaw: 0 };
      if (tilt) mc.phoneState.orientation = { ...mc.phoneState.orientation, ...tilt, accelMag: 0 };
    }
    if (was !== ready) mc._notifyStatus({ webcam: mc.webcamActive, phone: ready, p1Phone: ready && this.engine.playerRole === 'p1', p2Phone: ready && this.engine.playerRole === 'p2' });
  }
}
