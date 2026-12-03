// Moti dei gesti del tutorial: UNA sola definizione per l'animazione 3D (natpf_gesture_demo.js) e per la verifica con
// il rilevatore vero del telefono (test/natpf-gesture-demo.test.mjs fa eseguire questi stessi moti al braccio simulato
// di test/arm-sim.mjs e controlla che il gioco riconosca il colpo mostrato). Senza DOM e senza three.js.
//
// Formato del colpo (lo stesso di arm-sim.armSwing): il telefono nel pugno gira con il braccio attorno a un perno
// (la spalla) di un angolo φ attorno all'asse `axis` (campo: x a destra, y in alto, −z verso lo schermo, giocatore
// destro); `rc` è il vettore spalla → mano all'impatto (m); il picco di velocità è `peak` °/s, la parte veloce dura `ms`.
// Prima la preparazione lenta (−metà dell'angolo a 90 °/s), poi il colpo, poi il ritorno lento. `wrist`: rotazione del
// polso (°/s di picco) attorno a `wristAxis` nella seconda metà del colpo. `preYaw`: gradi di rotazione del piatto
// attorno alla verticale prima del colpo (mira: positivo = piatto girato a sinistra).
// Presa insegnata: quella scelta in site/js/tennis/grip-art.js (GRIP_STYLE). Dal 04/11/2026 la presa nel palmo della foto
// dell'utente: schermo verso chi gioca, cima ~35° verso l'interno e ~40° in avanti (rollback: 'martello', il pugno sulla
// base, punta in avanti, display di lato). Il riconoscimento regge tutte e due e le prese di prima (in piedi nel pugno;
// base nel palmo con lo schermo in alto): test/natpf-gesture-demo.test.mjs e test/natpf-presa-palmo-29-10.test.mjs.
import { GRIP_STYLE } from '@natpf/tennis/grip-art.js';

// B48 (miglioramento 10 del rapporto B16): la regola del servizio dal telefono in una riga, la stessa nella scheda
// «Servizio» del tutorial, nell'esercizio «Servizio» dell'allenamento e nelle istruzioni dei primi servizi sul grande
// schermo (natpf_serve_coach). Colpire prima del punto più alto del lancio manda la palla verso il centro (alla «T»),
// dopo verso l'esterno (larga)
export const SERVE_CHOICE = 'Prima del punto più alto: palla al centro · dopo: larga';
export const GRIP_TILT = 80;     // gradi: punta del telefono in avanti dalla verticale nell'impugnatura a martello
// Posa del telefono nella mano per l'animazione 3D, Euler XYZ in gradi a partire dal telefono dritto con lo schermo verso
// chi gioca (come test/phone-sim.mjs): prima la rotazione attorno a z (punta verso l'interno), poi attorno a x (in avanti).
// racchetta (B17.1, foto dell'utente del 09/11, docs/b17/presa-foto.md): il telefono disteso lungo l'avambraccio come il
// manico di una racchetta, punta in avanti e alzata di `cock` gradi rispetto all'avambraccio (verso il pollice), dorso sul
// palmo, quattro dita attorno al bordo lungo inferiore, pollice disteso lungo il bordo lungo superiore, polso dritto. È
// definita nel riferimento della MANO della catena (natpf_gesture_pose.PHONE_IN_HAND_RACCHETTA: dal passo B2 la presa
// MISURATA nei colpi del video; `cock` resta per l'alternativa delle foto PHONE_IN_HAND_FOTO); `euler` è la posa nel campo
// che ne risulta nella posa della scheda «Presa» REST_RACCHETTA (come nelle foto: gomito al fianco, telefono lungo
// l'avambraccio, punta in avanti e in alto, pollice in alto, schermo verso l'interno), verificata dal test
// natpf-gesture-physics (scarto < 0,01°)
export const GRIP_POSE = Object.freeze({
  racchetta: Object.freeze({ cock: 20, euler: [-69.918, -66.694, 0.071] }),
  palmo: Object.freeze({ lean: 35, tilt: 40, euler: [-40, 0, 35] }),
  martello: Object.freeze({ tilt: GRIP_TILT, euler: [-GRIP_TILT, 90, 0] }),
});
export { GRIP_STYLE };
const D = Math.PI/180;

// colpi tipici del destro, gli stessi verificati nei test dei gesti (arm-sim.STROKES) o varianti verificate qui
const S = Object.freeze({
  forehand: { axis: [-.18, 1, .08], peak: 650, ms: 260, rc: [.45, -.5, -.25], wrist: 350, wristAxis: [0, 0, -1] },
  backhand: { axis: [.18, -1, .08], peak: 600, ms: 260, rc: [-.45, -.5, -.25], wrist: -300, wristAxis: [0, 0, -1] },
  // piatto: il dritto stesso (asse e polso in proporzione), più veloce. Il gioco legge il piatto come un colpo forte con la
  // salita del proprio colpo normale (natpf_stroke_intent: |salita − abituale| ≤ flatRise): con la presa nel palmo il dritto
  // di chi gioca scende un poco e il vecchio piatto perfettamente orizzontale (asse [0, 1, 0]) diventava top spin (04/11:
  // 64/80 prese simulate, ora 80/80, scripts/audit/sim-piatto-prese.mjs)
  flat:     { axis: [-.18, 1, .08], peak: 1000, ms: 220, rc: [.45, -.5, -.25], wrist: 540, wristAxis: [0, 0, -1] },
  volley:   { axis: [-.18, 1, .08], peak: 480, ms: 200, rc: [.45, -.42, -.42], wrist: 150, wristAxis: [0, 0, -1] },
  lob:      { axis: [1, .35, 0], peak: 520, ms: 300, rc: [.3, -.55, -.3] },
  drop:     { axis: [-1, .45, 0], peak: 330, ms: 240, rc: [.3, -.35, -.45], wrist: -250, wristAxis: [0, 0, -1] },
  slice:    { axis: [-.6, 1, 0], peak: 600, ms: 260, rc: [.45, -.4, -.3] },
  smash:    { axis: [-1, 0, 0], peak: 700, ms: 240, rc: [.15, .5, -.3] },
  toss:     { axis: [1, 0, 0], peak: 300, ms: 420, rc: [.25, -.35, -.4] },
});

// indicazioni della presa (posizione di partenza e impugnatura) per ciascuna presa insegnabile
const GRIP_CUES = Object.freeze({
  // posizione di partenza come nel video dell'utente (B17.1 passo B2, REST_VIDEO): braccio che pende, mano all'anca destra
  racchetta: { ready: ['Braccio rilassato lungo il fianco, mano all’anca', 'Telefono lungo l’avambraccio, punta in avanti e in basso', 'Pollice in avanti, schermo verso la gamba'],
    // le prime due concordate con l'utente (docs/b17/presa-foto.md); la terza diceva «schermo verso lo schermo di gioco»: con la
    // presa MISURATA nel video (decisione del 09/11 sera) e il telefono in avanti lungo l'avambraccio lo schermo guarda verso
    // l'interno (docs/b17/ottimizzazione.md §1; verso lo schermo di gioco va all'impatto dei colpi)
    grip: ['Telefono disteso nel palmo, punta in avanti', 'Dita sotto, attorno al bordo', 'Pollice in alto lungo il bordo, schermo verso l’interno'] },
  palmo: { ready: ['Il telefono nel palmo, schermo verso di te', 'Punta in avanti e un poco verso l’interno', 'Braccio rilassato, di fronte allo schermo'],
    grip: ['Nel palmo, le dita attorno alla parte bassa', 'Pollice sul bordo, lontano dallo schermo', 'Punta in avanti, verso lo schermo'] },
  martello: { ready: ['Il telefono nel pugno, come un martello', 'Punta in avanti, display di lato', 'Braccio rilassato, di fronte allo schermo'],
    grip: ['Come il manico di un martello', 'Punta in avanti, verso lo schermo', 'Bordo stretto in alto, display di lato'] },
});

// Indicazioni dei colpi con la presa a racchetta (B17.1 passo B3, correzioni dalla revisione): dicono quello che il disegno
// mostra (CHOREO_VIDEO): all'impatto del dritto (piatto e volée compresi) lo SCHERMO verso la palla, nel rovescio a una mano
// (lo specchio del dritto) il DORSO; la volée è un gesto corto (parte veloce 0,08 s, 26 cm dalla carica all'impatto), il piatto
// sale come il dritto ma è più corto e più veloce. Con le altre prese (rollback) restano quelle del B13/B14.
const STROKE_CUES = Object.freeze({
  racchetta: {
    forehand: ['Dall’anca destra, rotazione attorno a te', 'Dal basso verso l’alto, braccio disteso', 'Schermo verso la palla quando colpisci'],
    backhand: ['A una mano: il dritto, dall’altro lato', 'Dall’anca sinistra, braccio disteso', 'Dorso del telefono verso la palla'],
    flat: ['Come il dritto, più veloce', 'Più corto, contatto più basso', 'Schermo in pieno verso la palla'],
    volley: ['A rete, palla al volo', 'Gesto corto, quasi senza preparazione', 'Telefono davanti a te, schermo verso la palla'],
  },
});
const cuesFor = (id, legacy) => STROKE_CUES[GRIP_STYLE]?.[id] || legacy;

// Gesti del tutorial. expect: cosa deve riconoscere il gioco (verificato nei test). cues: le tre cose da guardare.
// ball: come arriva la palla nell'animazione ('ground' dopo il rimbalzo, 'volley' al volo, 'high' alta, 'toss' lancio)
export const GESTURES = Object.freeze({
  ready: { id: 'ready', label: 'Posizione di partenza', still: true, cues: GRIP_CUES[GRIP_STYLE].ready },
  grip: { id: 'grip', label: 'Impugnatura', still: true, turntable: true, cues: GRIP_CUES[GRIP_STYLE].grip },
  forehand: { id: 'forehand', label: 'Dritto', stroke: S.forehand, ball: 'ground', expect: { shot: ['topspin'], side: 'forehand' },
    cues: cuesFor('forehand', ['Rotazione attorno a te, in orizzontale', 'Dall’esterno verso il corpo', 'Un poco dal basso verso l’alto']) },
  // balance: rovescio A UNA MANO (B17.1 passo B3, decisione dell'utente del 09/11 notte: «Per il rovescio, a una mano»; prima
  // a due mani come nel video): la mano libera non tocca il telefono, dalla carica si apre dietro e di lato per l'equilibrio
  // (natpf_gesture_pose.gestureFreeHand). Solo disegno: il riconoscimento non lo legge
  backhand: { id: 'backhand', label: 'Rovescio', stroke: S.backhand, ball: 'ground', balance: true, expect: { shot: ['topspin'], side: 'backhand' },
    cues: cuesFor('backhand', ['Rotazione orizzontale, verso opposto', 'Parti da davanti al corpo', 'Chiudi verso l’esterno']) },
  flat: { id: 'flat', label: 'Colpo piatto', stroke: S.flat, ball: 'ground', expect: { shot: ['flat'], side: 'forehand' },
    cues: cuesFor('flat', ['Come il dritto, ma più veloce', 'Traiettoria orizzontale', 'Senza alzare la mano']) },
  volley: { id: 'volley', label: 'Volée', stroke: S.volley, ball: 'volley', expect: { shot: ['topspin'], side: 'forehand' }, short: true,
    cues: cuesFor('volley', ['A rete, palla al volo', 'Gesto corto, quasi senza preparazione', 'Il telefono resta davanti a te']) },
  lob: { id: 'lob', label: 'Pallonetto', stroke: S.lob, ball: 'ground', expect: { shot: ['lob'] },
    cues: ['Gesto in verticale', 'Dal basso verso l’alto', 'La mano sale davvero'] },
  drop: { id: 'drop', label: 'Palla corta', stroke: S.drop, ball: 'ground', expect: { shot: ['drop'] }, soft: true,
    cues: ['Dall’alto verso il basso', 'Lento e morbido', 'Gesto corto, come una carezza'] },
  slice: { id: 'slice', label: 'Tagliato', stroke: S.slice, ball: 'ground', expect: { shot: ['slice'] },
    cues: ['Dall’alto verso il basso', 'Deciso, non lento', 'Più ampio della palla corta'] },
  // variante di rovescio del tagliato (B17.1, dal video dell'utente: tagliati 1 e 3): stessa lettura, lato opposto. Non è
  // una scheda del tutorial (CARD_IDS): è una posa in più (natpf_gesture_pose.VARIANT_IDS) per il disegno e le prove
  sliceBackhand: { id: 'sliceBackhand', label: 'Tagliato di rovescio', stroke: S.slice, ball: 'ground', expect: { shot: ['slice'] }, variantOf: 'slice',
    cues: ['Dall’alto verso il basso, dal lato del rovescio', 'Deciso, non lento', 'La mano finisce bassa, davanti a te'] },
  smash: { id: 'smash', label: 'Schiacciata', stroke: S.smash, ball: 'high', ballHigh: true, expect: { shot: ['smash'] },
    cues: ['Palla alta sopra la testa', 'Braccio in alto, poi giù deciso', 'Colpisci prima del rimbalzo'] },
  // B48: la quarta riga è la regola della direzione del servizio (natpf_stroke_outcome.SERVE.choiceTau); la dimostrazione
  // batte nel colmo della palla (serveTimeline), cioè al centro del quadrato
  serve: { id: 'serve', label: 'Servizio', toss: S.toss, stroke: S.smash, ball: 'toss', ballHigh: true, expect: { messages: 2 },
    cues: ['1 · Alza il telefono: lanci la palla', '2 · Aspetta che arrivi in alto', '3 · Colpisci dall’alto, deciso', SERVE_CHOICE] },
  cross: { id: 'cross', label: 'Incrociato', stroke: S.forehand, preYaw: 22, ball: 'ground', aim: -1, expect: { shot: ['topspin'], side: 'forehand', aim: -1 },
    cues: ['Punta girata verso il centro', 'Colpisci un attimo prima del solito', 'La palla va nell’altra metà del campo'] },
  line: { id: 'line', label: 'Lungolinea', stroke: S.forehand, preYaw: -22, ball: 'ground', aim: 1, expect: { shot: ['topspin'], side: 'forehand', aim: 1 },
    cues: ['Punta girata verso l’esterno', 'Colpisci un attimo dopo il solito', 'La palla corre lungo il tuo lato'] },
});

// B98.11 · indicazioni asciutte (Super Shot, natpf_edition.guidaAsciutta): al massimo due per gesto, poche parole, da leggere
// a tre metri. Sono le indicazioni di sopra accorciate, non altre: dicono le stesse cose che il telefono riconosce.
// Parole di tutti i giorni (richieste dell'utente del 03/12: «non usare parole come "cima", non si capiscono»; «parla di
// punta del telefono oppure indica»): la parte alta del telefono si chiama «punta», in tutto il gioco e sul telefono; qui
// niente «dorso» («retro del telefono») (prova: natpf-b98-asciutto).
export const CUES_CORTE = Object.freeze({
  ready: ['Braccio rilassato lungo il fianco', 'Telefono lungo l’avambraccio'],
  grip: ['Come un manico, punta in avanti', 'Pollice lungo il bordo'],
  forehand: ['Ruota attorno a te', 'Schermo verso la palla'],
  backhand: ['Stessa rotazione, dall’altro lato', 'Retro del telefono verso la palla'],
  flat: ['Come il dritto, più veloce', 'Gesto più corto'],
  volley: ['Gesto corto', 'Palla al volo'],
  lob: ['Dal basso verso l’alto', 'La mano sale davvero'],
  drop: ['Dall’alto verso il basso', 'Lento e morbido'],
  slice: ['Dall’alto verso il basso', 'Deciso, non lento'],
  sliceBackhand: ['Dall’alto, dal lato del rovescio', 'Deciso, non lento'],
  smash: ['Braccio in alto, poi giù deciso', 'Prima del rimbalzo'],
  serve: ['Alza: lanci la palla', 'Colpisci quando è in alto'],
  cross: ['Punta verso il centro', 'Colpisci un attimo prima'],
  line: ['Punta verso l’esterno', 'Colpisci un attimo dopo'],
});
// indicazioni di un gesto da mostrare: asciutte o complete
export const gestureCues = (id, corte = false) => (corte && CUES_CORTE[id]) || GESTURES[id]?.cues || [];
export const gestureById = id => GESTURES[id] || null;

/* ---------- vettori ---------- */
const len = v => Math.hypot(v[0], v[1], v[2]);
const unit = v => { const l = len(v) || 1; return [v[0]/l, v[1]/l, v[2]/l]; };
const cross3 = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
const dot3 = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
export const rotate = (v, a, ang) => { const c = Math.cos(ang), s = Math.sin(ang), k = cross3(a, v), d = dot3(a, v); return v.map((x, j) => x*c + k[j]*s + a[j]*d*(1 - c)); };
// Specchio per il mancino (x → −x): un vettore cambia x, un asse di rotazione (pseudovettore) cambia y e z
export const mirrorVec = v => [-v[0], v[1], v[2]];
export const mirrorAxis = a => [a[0], -a[1], -a[2]];
export function mirrorStroke(s){
  if (!s) return s;
  return { ...s, axis: mirrorAxis(s.axis), rc: mirrorVec(s.rc), ...(s.wristAxis ? { wristAxis: mirrorAxis(s.wristAxis) } : {}) };
}
// colpo per la mano: il destro è quello scritto, il mancino lo specchio
export const strokeFor = (s, hand = 'right') => (hand === 'left' ? mirrorStroke(s) : s);

/* ---------- linea del tempo dell'animazione ---------- */
// Tappe (secondi, al tempo reale) di un colpo come in arm-sim.armSwing: attesa, preparazione a 90 °/s, colpo veloce,
// pausa di 0,12 s, ritorno a 90 °/s, attesa. short: volée, quasi senza preparazione.
const travel = s => s.peak*s.ms/1000*.5;                // gradi percorsi nella parte veloce
export function strokeTimeline(s, { short = false, hold = .55, rest = .12, pause = .7 } = {}){
  const half = travel(s)/2, prep = short ? .08 : half/90, ret = half/90;
  const t0 = hold, t1 = t0 + prep, t2 = t1 + s.ms/1000, t3 = t2 + rest, t4 = t3 + ret, t5 = t4 + pause;
  return { half, hold: t0, prep: t1, hit: t1 + s.ms/2000, swing: t2, rest: t3, back: t4, total: t5 };
}
// angolo del braccio φ (gradi) al tempo t della linea del tempo: 0 = posizione d'impatto. Nella parte veloce la
// velocità è peak·sin²(πu), come nel braccio simulato
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x*x*(3 - 2*x);
export function strokeAngle(s, t, tl = strokeTimeline(s)){
  const H = tl.half, prepFrom = 0;
  if (t <= tl.hold) return prepFrom;
  if (t <= tl.prep) return -H*ease((t - tl.hold)/(tl.prep - tl.hold));
  if (t <= tl.swing){
    const u = (t - tl.prep)/(tl.swing - tl.prep), ms = s.ms/1000;
    return s.peak*ms*(u/2 - Math.sin(2*Math.PI*u)/(4*Math.PI)) - H;
  }
  if (t <= tl.rest) return H;
  if (t <= tl.back) return H*(1 - ease((t - tl.rest)/(tl.back - tl.rest)));
  return 0;
}
// velocità angolare del braccio (°/s) al tempo t (per la scia e l'indicatore di velocità)
export function strokeSpeed(s, t, tl = strokeTimeline(s)){
  if (t > tl.prep && t <= tl.swing){ const u = (t - tl.prep)/(tl.swing - tl.prep); return s.peak*Math.sin(Math.PI*u)**2; }
  if ((t > tl.hold && t <= tl.prep) || (t > tl.rest && t <= tl.back)) return 90;
  return 0;
}
// rotazione del polso (gradi) accumulata al tempo t: nella seconda metà del colpo, poi torna con il ritorno
export function wristAngle(s, t, tl = strokeTimeline(s)){
  if (!s.wrist) return 0;
  const ms = s.ms/1000, at = u => {
    // ∫ wrist·sin²(π·(1,4u − 0,2)) du su (0,2/1,4 … 1) come in armSwing
    const a = Math.max(0, Math.min(1, u*1.4 - .2)); return s.wrist*ms/1.4*(a/2 - Math.sin(2*Math.PI*a)/(4*Math.PI));
  };
  const full = at(1);
  if (t <= tl.prep) return 0;
  if (t <= tl.swing) return at((t - tl.prep)/(tl.swing - tl.prep));
  if (t <= tl.rest) return full;
  if (t <= tl.back) return full*(1 - ease((t - tl.rest)/(tl.back - tl.rest)));
  return 0;
}
// Posa al tempo t: posizione della mano rispetto alla spalla (m, campo) e rotazioni da applicare al telefono, nell'ordine:
// presa (GRIP_TILT, display di lato) → preYaw → braccio (axis, φ) → polso (asse del polso ruotato con il braccio, ψ).
export function strokePose(s, t, { hand = 'right', short = false, preYaw = 0 } = {}){
  const st = strokeFor(s, hand), tl = strokeTimeline(st, { short });
  const A = unit(st.axis), phi = strokeAngle(st, t, tl)*D;
  const handPos = rotate(st.rc, A, phi);
  const WA = st.wristAxis ? unit(rotate(unit(st.wristAxis), A, phi)) : null;
  return { hand: handPos, axis: A, phi, wristAxis: WA, psi: wristAngle(st, t, tl)*D, preYaw: (hand === 'left' ? -preYaw : preYaw)*D, speed: strokeSpeed(st, t, tl), tl };
}
// Servizio: lancio (gesto verso l'alto, lento) e battuta (dall'alto, deciso) nella stessa linea del tempo; la palla sale
// dopo il lancio e la battuta arriva quando è in alto. Restituisce le due fasi e l'altezza della palla.
export function serveTimeline(g = GESTURES.serve){
  const a = strokeTimeline(g.toss, { hold: .5, pause: 0, rest: .05 }), b = strokeTimeline(g.stroke, { hold: 0, pause: .9 });
  // la battuta parte quando il lancio ha finito la parte veloce; la palla è in cima a metà della battuta
  const hitStart = a.swing + .25;
  return { toss: a, stroke: b, hitStart, apex: hitStart + b.hit, total: hitStart + b.total };
}
// palla del lancio: sale dalla mano (all'uscita del lancio) e scende; altezza sopra la spalla (m) al tempo t
export function tossBall(t, st = serveTimeline()){
  const release = st.toss.hit, up = st.apex - release;
  if (t < release) return null;
  const k = (t - release)/up, h = 1.15*(1 - (1 - k)*(1 - k));      // parabola con il colmo all'impatto
  return k > 1.6 ? null : h;
}
