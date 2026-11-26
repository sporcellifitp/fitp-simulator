// B85.6 · Colpi dei personaggi 3D (persone): pose chiave da tennista vero, con il tempo del colpo del motore.
// Richiesta dell'utente del 25/11/2026: «Il movimento delle mani continua a non essere realistico. L'impugnatura,
// soprattutto durante il colpo, nelle varie posizioni da tennista, ancora non mi soddisfa». Il motore muove la racchetta
// per il tennista a testa grande (racket_kinematics.js): portata su un braccio di persona torceva il polso. Qui, per i
// personaggi 3D, si fa il contrario: la mano segue pose chiave pensate per una persona e la racchetta segue la mano
// (natpf_mascot_rig.poseStrokeArms). La fisica e la palla non cambiano: vicino all'impatto la mano va dove la mette il
// motore, così la palla tocca la racchetta.
//
// Riferimento delle pose: sistema della radice dell'attore, in metri, per un DESTRO alto 1,86 m che guarda verso +z (la
// racchetta sta dal lato x < 0, il rovescio dal lato x > 0). Per i mancini il rig specchia la x (come le parti del motore).
//   hand: dove sta il centro del pugno della racchetta · dir: verso della racchetta (dal manico alla testa)
//   face: normale del piatto (verso cui guardano le corde) · free: mano libera (null = sul cuore della racchetta)
//   turn: rotazione delle spalle intorno alla verticale (radianti, > 0 verso sinistra) · lean: busto in avanti (radianti)
// Tempo del colpo: l = 0..1 come nel motore (preparazione fino a 0,18, frusta con l'impatto a 0,34, accompagnamento).

const K = (l, hand, dir, face, free, turn = 0, lean = 0) => Object.freeze({ l, hand, dir, face, free, turn, lean });
// attesa: racchetta davanti, testa in su e in avanti, le due mani sul manico (la libera sul cuore)
export const READY = K(0, [-0.06, 1.0, 0.36], [0.25, 0.7, 0.65], [1, 0, -0.35], null, 0, 0.12);
// colpi da fondo (dritto, rovescio): anche tagliato e palla corta
export const STROKES = Object.freeze({
  forehand: Object.freeze([
    READY,
    K(0.18, [-0.52, 1.18, -0.28], [-0.25, 0.75, -0.6], [-1, 0, -0.2], [0.34, 1.32, 0.42], -1.15, 0.1),   // spalle girate, racchetta dietro e su
    K(0.28, [-0.55, 0.92, -0.06], [-0.3, -0.55, -0.78], [0.15, -0.25, 1], [0.32, 1.25, 0.4], -0.75, 0.14), // la testa cade dietro (ritardo)
    K(0.34, [-0.46, 0.98, 0.46], [-0.96, 0.08, 0.22], [0.1, 0.1, 1], [0.2, 1.18, 0.3], -0.05, 0.12),      // impatto davanti, piatto verso la rete
    K(0.5, [-0.05, 1.25, 0.56], [0.05, 0.9, 0.42], [0.65, 0, 0.75], [0.2, 1.1, 0.12], 0.45, 0.08),
    K(0.7, [0.3, 1.42, 0.12], [0.35, -0.25, -0.9], [0.1, 0.95, -0.3], [0.18, 1.05, -0.02], 0.7, 0.05),    // sopra la spalla opposta
    Object.freeze({ ...READY, l: 1 }),
  ]),
  backhand: Object.freeze([                                                                             // a due mani
    READY,
    K(0.18, [0.42, 1.1, -0.26], [0.3, 0.72, -0.62], [1, 0, -0.2], null, 1.15, 0.1),
    K(0.28, [0.46, 0.88, -0.04], [0.3, -0.55, -0.78], [-0.15, -0.25, 1], null, 0.75, 0.14),
    K(0.34, [0.42, 0.98, 0.46], [0.96, 0.08, 0.22], [-0.1, 0.1, 1], null, 0.05, 0.12),
    K(0.52, [0.06, 1.25, 0.56], [-0.05, 0.9, 0.42], [-0.65, 0, 0.75], null, -0.45, 0.08),
    K(0.72, [-0.32, 1.44, 0.12], [-0.35, -0.25, -0.9], [-0.1, 0.95, -0.3], null, -0.7, 0.05),
    Object.freeze({ ...READY, l: 1 }),
  ]),
  // servizio e schiacciata: trofeo, la racchetta cade dietro la schiena, impatto in alto davanti, chiusura verso il fianco
  serve: Object.freeze([
    K(0, [-0.36, 1.58, -0.12], [-0.15, 0.75, -0.62], [-1, 0, -0.1], [0.12, 2.0, 0.3], -0.95, -0.12),
    K(0.2, [-0.3, 1.68, -0.08], [0.05, -0.88, -0.45], [-1, 0, 0.1], [0.14, 1.75, 0.3], -0.7, -0.08),
    K(0.34, [-0.22, 2.02, 0.32], [0.02, 0.95, 0.3], [0.05, -0.3, 1], [0.2, 1.25, 0.25], 0, 0.1),
    K(0.6, [0.18, 1.05, 0.38], [0.45, -0.7, 0.55], [0.2, 0.6, 0.75], [0.25, 1.05, 0.1], 0.45, 0.35),
    K(0.8, [0.26, 0.86, 0.16], [0.4, -0.85, -0.35], [0.9, 0.3, 0.2], [0.25, 0.95, 0.05], 0.4, 0.2),
    Object.freeze({ ...READY, l: 1 }),
  ]),
  // volée: corta, la testa della racchetta sempre su, spinta in avanti
  volleyF: Object.freeze([
    READY,
    K(0.2, [-0.42, 1.18, 0.22], [-0.35, 0.85, 0.3], [-0.6, 0, 0.8], [0.3, 1.25, 0.45], -0.55, 0.15),
    K(0.34, [-0.4, 1.12, 0.62], [-0.6, 0.75, 0.25], [0, 0.1, 1], [0.25, 1.2, 0.4], -0.25, 0.18),
    K(0.6, [-0.3, 1.05, 0.7], [-0.45, 0.8, 0.35], [0, 0.25, 1], [0.2, 1.15, 0.35], -0.15, 0.15),
    Object.freeze({ ...READY, l: 1 }),
  ]),
  volleyB: Object.freeze([
    READY,
    K(0.2, [0.36, 1.18, 0.22], [0.35, 0.85, 0.3], [0.6, 0, 0.8], null, 0.55, 0.15),
    K(0.34, [0.38, 1.12, 0.62], [0.6, 0.75, 0.25], [0, 0.1, 1], [0.1, 1.15, 0.2], 0.25, 0.18),
    K(0.6, [0.3, 1.05, 0.7], [0.45, 0.8, 0.35], [0, 0.25, 1], [0.08, 1.1, 0.2], 0.15, 0.15),
    Object.freeze({ ...READY, l: 1 }),
  ]),
});
// quale serie per il colpo del motore (racketKinematics: swingShotType, swingSide, isServe)
export function strokeKind(rk){
  if (!rk) return null;
  const shot = String(rk.swingShotType || ''), side = rk.swingSide === 'backhand' ? 'backhand' : 'forehand';
  if (rk.isServe || shot === 'serve' || shot === 'smash' || rk.swingSide === 'overhead') return 'serve';
  // (B86: natpfVolee lo mette solo il generico, natpf_contatto_visivo.js, per la palla presa al volo nello scambio)
  if (shot === 'volley' || rk.natpfVolee === true) return side === 'backhand' ? 'volleyB' : 'volleyF';
  return side;
}
// Quanto la mano va dove la mette il motore, intorno all'impatto (l = 0,34): così la palla tocca la racchetta
export const CONTACT = Object.freeze({ l: 0.34, width: 0.07, weight: 0.85 });
export const contactWeight = l => CONTACT.weight*Math.exp(-(((l - CONTACT.l)/CONTACT.width)**2));

const ease = t => t*t*(3 - 2*t);
const lerp3 = (o, a, b, t) => { o[0] = a[0] + (b[0] - a[0])*t; o[1] = a[1] + (b[1] - a[1])*t; o[2] = a[2] + (b[2] - a[2])*t; return o; };
// Posa al tempo l della serie (out: oggetto riusato, niente allocazioni). La mano libera: null nelle chiavi = sul cuore
// della racchetta (out.freeW = 1); tra una chiave con la mano libera e una senza si sfuma.
export function strokePose(keys, l, out){
  let i = 0;
  while (i < keys.length - 2 && l > keys[i + 1].l) i++;
  const a = keys[i], b = keys[i + 1], t = ease(Math.min(1, Math.max(0, (l - a.l)/Math.max(1e-6, b.l - a.l))));
  lerp3(out.hand, a.hand, b.hand, t); lerp3(out.dir, a.dir, b.dir, t); lerp3(out.face, a.face, b.face, t);
  const fa = a.free ? 0 : 1, fb = b.free ? 0 : 1;
  out.freeW = fa + (fb - fa)*t;
  const A = a.free || b.free || out.free, B = b.free || a.free || out.free;
  lerp3(out.free, A, B, t);
  out.turn = a.turn + (b.turn - a.turn)*t; out.lean = a.lean + (b.lean - a.lean)*t;
  return out;
}
export const newPose = () => ({ hand: [0, 0, 0], dir: [0, 1, 0], face: [0, 0, 1], free: [0.2, 1.1, 0.3], freeW: 1, turn: 0, lean: 0 });
