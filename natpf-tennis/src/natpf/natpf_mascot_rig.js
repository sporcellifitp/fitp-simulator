// B29 · Lob & Drop dai modelli 3D: le animazioni del gioco riportate sulle ossa del modello.
//
// Il motore non muove ossa: muove SEI PARTI del tennista (busto, testa, due mani, due piedi; natpf_character.js) e la
// racchetta, che ha un perno suo. I modelli 3D delle mascotte (public/media/mascotte-*.glb) hanno invece una pelle
// sola e uno scheletro di 24 ossa. Qui, a ogni fotogramma e senza creare oggetti, si leggono le sei parti e si
// scrivono le ossa: così corsa, colpi, servizio, schiacciata, volée, esultanza, destri e mancini, giocatore, CPU,
// Player 2, stesso schermo, moviola e schermo del Player 2 valgono anche per i modelli senza toccare il motore.
// Il punto d'impatto e la fisica non c'entrano: la racchetta resta dove la mette il motore, è la mano che ci va.
//
// TABELLA «parte del tennista → osso» (RIG_TABLE qui sotto):
//   busto            → Hips: posizione (di quanto il busto si è spostato dal riposo) e rotazione;
//   testa            → Head: rotazione; in più Spine02 si piega di quanto la testa si è spostata rispetto al busto;
//   mano della racchetta e mano libera → Arm, ForeArm, Hand del lato giusto: il palmo va dove sta la mano del
//                      tennista (posizione assoluta: la racchetta è lì). Braccio a due ossa, gomito verso dietro e
//                      fuori; se la mano è più lontana del braccio, il braccio si allunga come un peluche;
//   piedi            → Leg del lato giusto: gamba e piede sono un pezzo solo (vedi scripts/mascotte-modelli.py) che
//                      gira intorno all'attacco della gamba; la pianta va dove sta il piede del tennista rispetto al
//                      suo riposo (spostamento, non posizione assoluta: le mascotte stanno a gambe più larghe).
//   Ossa che restano a riposo: Spine01, Spine, neck, le spalle, UpLeg, Foot, ToeBase, head_end, headfront.
//
// ASSI. Il modello guarda verso +z come il tennista; la sua sinistra è a x > 0 (ossa Left…), la destra a x < 0
// (ossa Right…). Nel motore il lato della racchetta è quello a x < 0 (parti Hand_R e Foot_L, perni handR e footL).
// MANCINI. Il motore specchia la radice dell'attore (scala x negativa). Il modello NON si specchia (le scritte DROP,
// LOB e il marchio sul petto resterebbero al contrario): il suo contenitore ha la scala x opposta, e le parti si
// leggono nel sistema della radice con la x cambiata di segno. Così per il mancino la mano della racchetta cade a
// x > 0 e la prende l'osso LeftHand; per il destro RightHand (racketHandBone).
// UNITÀ. Il modello è alto 1; in campo è alto MASCOT_SCALE metri. I conti si fanno nel sistema del modello.
import * as THREE from 'three';
import { RACKET_FRAME } from './natpf_racket_clear.js';
import { STROKES, READY, strokeKind, strokePose, newPose, contactWeight } from './natpf_persona_colpi.js';
import { posaInLinea, CONTATTO, pesoContatto, contattoAttivo } from './natpf_contatto_visivo.js';   // B86 (solo generico)
import { G as MG } from './natpf_movenze.js';                          // B86 movenze (solo generico): giunti della posa

export const MASCOT_BONES = Object.freeze(['Hips', 'Spine02', 'Spine01', 'Spine', 'neck', 'Head', 'head_end', 'headfront',
  'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand',
  'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase']);
// parte del tennista → ossa che la seguono («Lato» = Left o Right, secondo il lato e la mano del giocatore)
export const RIG_TABLE = Object.freeze({
  torso: Object.freeze({ bones: Object.freeze(['Hips']), follows: 'posizione e rotazione' }),
  head: Object.freeze({ bones: Object.freeze(['Head', 'Spine02']), follows: 'rotazione (Head) e inclinazione testa-busto (Spine02)' }),
  handRacket: Object.freeze({ bones: Object.freeze(['LatoArm', 'LatoForeArm', 'LatoHand']), follows: 'posizione del palmo' }),
  handFree: Object.freeze({ bones: Object.freeze(['LatoArm', 'LatoForeArm', 'LatoHand']), follows: 'posizione del palmo' }),
  footRacketSide: Object.freeze({ bones: Object.freeze(['LatoLeg']), follows: 'spostamento della pianta' }),
  footFreeSide: Object.freeze({ bones: Object.freeze(['LatoLeg']), follows: 'spostamento della pianta' }),
});
// Lato del modello che prende le parti del lato della racchetta (x < 0 nel motore): destro per i destri, sinistro
// per i mancini (radice specchiata)
export const racketSide = mirrored => (mirrored ? 'Left' : 'Right');
export const racketHandBone = mirrored => `${racketSide(mirrored)}Hand`;

// Altezza in campo (metri). Il tennista è alto 1,91 m e le mascotte nel codice 1,95 m, ma hanno la testa in cima a
// un corpo lungo. Qui la testa è metà del pupazzo: a 1,6 m è larga 0,85 m (come quella delle mascotte nel codice) e
// copre meno campo a chi gioca. La testa (da 0,8 a 1,6 m) sta all'altezza della mano della racchetta, che passa
// spesso davanti alla faccia; più in alto la copre lo stesso, in un altro punto (docs/b29, foglio scala.webp).
export const MASCOT_SCALE = 1.6;
// Riposo delle parti del tennista nel sistema della radice (metri, destro): natpf_character.PART_BASE passato per i
// perni del rig (player_body_animation.MII_RIG_PIVOTS) e la scala 1,16. Il test di unità li confronta con il motore.
export const ENGINE_REST = Object.freeze({
  torso: Object.freeze([0, 0.638, 0]), head: Object.freeze([0, 1.4152, 0]),
  footA: Object.freeze([-0.1218, 0.1508, 0.0116]), footB: Object.freeze([0.1218, 0.1508, 0.0116]),
  handFree: Object.freeze([0.3248, 0.928, 0.1624]),
});
// Forma della testa nel sistema dell'osso Head (unità del modello): ciò che la racchetta non deve attraversare
// (natpf_racket_clear.keepRacketClear). Il primo ellissoide è la testa; per Lob in più la punta e la tesa della visiera.
export const MASCOT_HEAD_SHAPE = Object.freeze({
  drop: Object.freeze([
    Object.freeze({ rx: 0.272, ry: 0.235, rz: 0.275, cx: -0.008, cy: 0.165, cz: 0 }),
    Object.freeze({ rx: 0.075, ry: 0.085, rz: 0.075, cx: -0.2, cy: 0.3, cz: 0.165 }),    // ciuffo sopra la fascia
  ]),
  lob: Object.freeze([
    Object.freeze({ rx: 0.28, ry: 0.236, rz: 0.275, cx: -0.012, cy: 0.172, cz: 0 }),
    Object.freeze({ rx: 0.1, ry: 0.11, rz: 0.1, cx: 0.03, cy: 0.4, cz: -0.03 }),         // punta in cima
    Object.freeze({ rx: 0.2, ry: 0.095, rz: 0.15, cx: -0.14, cy: 0.17, cz: 0.19 }),      // tesa della visiera
  ]),
});
export const mascotModelHeadShape = key => MASCOT_HEAD_SHAPE[key] || null;
// Quanto della rotazione della testa del tennista (sguardo, scatti, esultanza) passa alla testa della mascotte, e
// quanto dell'inclinazione testa-busto passa alla schiena
export const HEAD_TURN = 0.6, SPINE_LEAN = 0.8;
// Punto del palmo che impugna il manico, nel sistema dell'osso della mano (y lungo le dita, z verso il palmo)
export const GRIP_LOCAL = Object.freeze([0, 0.055, 0.02]);
// Mano libera. Il tennista la tiene a 0,93 m, più o meno all'altezza della spalla della mascotte: riportata tale e
// quale resterebbe alzata accanto alla guancia. A riposo il palmo sta qui (sistema del modello, lato sinistro: braccio
// giù e un po' aperto) e segue gli spostamenti della mano del tennista; quando quella si allontana dal suo riposo
// (lancio della palla al servizio, esultanza, rovescio) il palmo passa alla posizione vera, dove sta la palla.
export const FREE_HAND_REST = Object.freeze([0.3, 0.41, 0.1]);
export const FREE_HAND_BLEND = Object.freeze([0.06, 0.3]);       // metri dal riposo: sotto resta bassa, sopra è quella vera
// La mano libera gira intorno alla testa: il tennista la alza dritta sopra la spalla (lancio della palla, esultanza),
// ma lì la mascotte ha la testa. Il palmo non sale oltre FREE_HAND_TOP (frazione del semiasse verticale sopra il centro
// della testa) e, all'altezza della testa, resta fuori dal suo contorno con FREE_HAND_GAP di margine.
export const FREE_HAND_RATE = 12;          // 1/s: quanto in fretta la mano libera insegue il suo bersaglio
export const FREE_HAND_TOP = 0.15, FREE_HAND_GAP = 0.075, FREE_HAND_MIN_REACH = 0.55;
// Mano libera davanti alla faccia: scende fino a FREE_HAND_CHIN sotto il mento (unità del modello), tranne quando la
// mano del tennista sale oltre FREE_HAND_UP (metri dal campo: da 1,5 comincia a salire, a 1,75 è libera)
export const FREE_HAND_CHIN = 0.02, FREE_HAND_UP = Object.freeze([1.5, 1.75]);
// 0 prima di a, 1 dopo b, morbida in mezzo (a > b va al contrario)
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a)/(b - a))); return t*t*(3 - 2*t); };
// Passo: i piedi del tennista si spostano di pochi centimetri; alle gambe corte e larghe delle mascotte serve di più
// Il piede insegue il suo bersaglio a velocità limitata (unità del modello al secondo): il passo di corsa (al più
// 2,6 al secondo) passa intero, un salto del bersaglio (cambio di passo, punto nuovo) si spalma su qualche fotogramma
export const FOOT_SPEED = 3.2;
export const LEG_TILT = 0.55;              // quanta dell'inclinazione verso il piede prende la gamba
export const FOOT_EDGE = 0.07;             // di quanto si alza il piede per unità di inclinazione (unità del modello)
// B73 · Gamba e piede sono un pezzo solo: quando la gamba si inclina (corsa veloce in avanti, piedi larghi dei colpi) si
// inclina anche la pianta, e punta o tallone scendevano nel campo fino a 6–7 cm (FOOT_EDGE alzava il piede di metà del
// necessario) mentre il centro della pianta saliva sopra i 5 cm. Ora il piede si alza di FOOT_EDGE come prima (il passo
// non cambia) e di più solo quando serve perché il suo punto più basso non scenda sotto quello a riposo: si calcola dai
// vertici della pelle legati alla gamba, ridotti ai pochi che fanno da punto più basso con le inclinazioni di SOLE_TILTS
// (gradi) in SOLE_AZIMUTHS versi (footRaise, soleSupport; docs/b73/prove-rotte.md §1)
export const SOLE_TILTS = Object.freeze([8, 16, 24, 32, 40, 50]), SOLE_AZIMUTHS = 32;
export const FOOT_GAIN = 1.8, FOOT_LIFT_DEAD = 0.012;      // sotto 1,2 cm di alzata il piede resta a terra (il tennista fermo sposta il peso)
export const FOOT_LIFT_GAIN = 2.4;         // l'alzata del piede si vede di più dell'avanti e indietro: gambe corte
export const FOOT_LIFT_MAX = 0.11;         // ...ma si addolcisce verso questo tetto (unità del modello: 18 cm in campo;
                                           // con il piede inclinato, FOOT_EDGE, la pianta arriva a circa 22 cm)
// Verso del gomito a riposo e in movimento (sistema del modello, lato sinistro: per il destro la x cambia segno):
// fuori, giù e dietro, come il polo dei gomiti del tennista (natpf_character.ELBOW_POLE)
const ELBOW_POLE = Object.freeze([0.25, -0.35, -0.9]), ELBOW_POLE2 = Object.freeze([0.85, -0.5, 0.1]);
// quanto in fretta il verso della piega del gomito insegue quello voluto (1/s)
const BEND_RATE = 12;
// Quanto può allungarsi il braccio prima che la mano resti indietro (oltre, la mano non arriva alla racchetta: non
// capita con le pose del gioco, serve da tetto contro posizioni impossibili)
export const ARM_MAX_STRETCH = 3.5;
// Il braccio comincia ad allungarsi un po' prima di essere teso: resta sempre un poco piegato (un braccio a due ossa
// quasi teso cambia angolo di colpo a ogni piccolo spostamento della mano)
export const ARM_REACH = 0.93;
// B85 · Profili del rig. «mascotte»: Lob e Drop (pupazzo alto 1, testa grande, gamba e piede di un pezzo che scorre).
// «persona»: i personaggi 3D (natpf_personaggi3d.js), usciti dallo stesso generatore con lo stesso scheletro ma alti
// 1,5–1,9 nel loro sistema (metri) e con le ginocchia. Le misure della persona sono quelle di una persona alta 1,8
// (si scalano con l'altezza del modello): braccio che non si allunga, mano libera all'altezza della coscia, passi
// della misura del motore, testa che gira quasi quanto quella del tennista, ginocchia a due ossa (legKnee). In campo
// ogni persona è alta `height` metri, come il tennista (le pose del motore sono fatte per lui: le mani ci arrivano).
export const RIG_PROFILES = Object.freeze({
  mascotte: Object.freeze({ id: 'mascotte', knees: false, armMaxStretch: ARM_MAX_STRETCH, headTurn: 0.6, footGain: 1.8, footLiftGain: 2.4,
    footLiftMax: 0.11, freeHandRest: Object.freeze([0.3, 0.41, 0.1]), height: null, headShape: null }),
  persona: Object.freeze({ id: 'persona', knees: true, armMaxStretch: 1.04, headTurn: 0.9, footGain: 1.1, footLiftGain: 1.2,
    footLiftMax: 0.22, freeHandRest: Object.freeze([0.24, 0.84, 0.06]), height: 1.86, torsoTwist: 1, twoHands: true, strokes: true, wrist: true,
    headShape: Object.freeze({ rx: 0.1, ry: 0.12, rz: 0.12, cx: 0, cy: 0.13, cz: 0.01 }) }),
});

const _m = new THREE.Matrix4(), _inv = new THREE.Matrix4();
const _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3(), _u = new THREE.Vector3(), _w = new THREE.Vector3();
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3();
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _qi = new THREE.Quaternion();
const _b0 = new THREE.Matrix4(), _b1 = new THREE.Matrix4();
const UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0);

// Base di un osso del braccio: y = verso dell'osso, z = perno del gomito (la normale al piano in cui il braccio si
// piega). Braccio e avambraccio stanno tutti e due in quel piano, quindi la base è sempre ben definita, anche a
// braccio tutto piegato o tutto teso: niente giri improvvisi intorno all'osso.
function basis(out, dir, normal){
  _y.copy(dir).normalize();
  _z.copy(normal).addScaledVector(_y, -normal.dot(_y));
  if (_z.lengthSq() < 1e-10) _z.set(0, 0, 1).addScaledVector(_y, -_y.z);
  if (_z.lengthSq() < 1e-10) _z.set(1, 0, 0);
  _z.normalize(); _x.crossVectors(_y, _z);
  return out.makeBasis(_x, _y, _z);
}
// Verso in cui piega il gomito, perpendicolare all'asse spalla→palmo. Il gomito tira verso il polo (dietro, un po' giù
// e in fuori); quando il braccio punta proprio lungo il polo quel verso non è definito e si usa un secondo polo.
function restBend(out, ax, sx, torsoQ, hint = null){
  // (B86 movenze: hint, se c'è, è il verso del gomito del riferimento)
  if (hint){ out.copy(hint).addScaledVector(ax, -hint.dot(ax)); if (out.lengthSq() > 0.0009) return out.normalize(); }
  out.set(ELBOW_POLE[0]*sx, ELBOW_POLE[1], ELBOW_POLE[2]).normalize().applyQuaternion(torsoQ);
  out.addScaledVector(ax, -out.dot(ax));                 // lungo quanto il seno dell'angolo tra braccio e polo
  if (out.lengthSq() < 0.03){
    out.set(ELBOW_POLE2[0]*sx, ELBOW_POLE2[1], ELBOW_POLE2[2]).normalize().applyQuaternion(torsoQ);
    out.addScaledVector(ax, -out.dot(ax));
  }
  return out;
}
// In movimento il verso della piega insegue quello voluto partendo da quello del fotogramma prima (portato sul nuovo
// asse): così non salta mai, neanche quando il braccio passa lungo il polo. Senza tempo (scene ferme, prove) o dopo
// un salto di tempo va subito a quello voluto.
function bendDir(out, ax, side, torsoQ, dt){
  restBend(out, ax, side.sx, torsoQ, side.poleHint || null);
  if (side.bendSet && dt > 0 && dt <= 0.25){
    _w.copy(side.bend).addScaledVector(ax, -side.bend.dot(ax));
    if (_w.lengthSq() > 1e-8) out.multiplyScalar(1 - Math.exp(-dt*BEND_RATE)).add(_w.normalize());
  }
  if (out.lengthSq() < 1e-10) out.set(0, 0, -1).addScaledVector(ax, ax.z);
  out.normalize();
  side.bend.copy(out); side.bendSet = true;
  return out;
}

const boneInfo = bone => ({ bone, t: bone.position.clone(), q: bone.quaternion.clone().normalize(), wp: new THREE.Vector3(), wq: new THREE.Quaternion() });

// B73 · Punti del piede che possono fare da punto più basso quando la gamba si inclina (sistema del modello, rispetto al
// centro della pianta `sole`): vertici della pelle a riposo legati per almeno metà all'osso della gamba; di questi si
// tengono quelli più bassi per ogni inclinazione di SOLE_TILTS in SOLE_AZIMUTHS versi (pochi: il conto a ogni fotogramma
// è una manciata di prodotti scalari). rest: il punto più basso a riposo. null se il modello non ha la pelle.
export function soleSupport(model, inv, legName, sole){
  let mesh = null;
  model.traverse(o => { if (!mesh && o.isSkinnedMesh) mesh = o; });
  const bi = mesh ? mesh.skeleton.bones.findIndex(b => b.name === legName) : -1;
  if (bi < 0) return null;
  const pos = mesh.geometry.attributes.position, si = mesh.geometry.attributes.skinIndex, sw = mesh.geometry.attributes.skinWeight;
  if (!pos || !si || !sw) return null;
  mesh.skeleton.bones.forEach(b => b.updateMatrixWorld(true));
  _m.multiplyMatrices(inv, mesh.matrixWorld);
  const pts = [], v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++){
    let w = 0;
    if (si.getX(i) === bi) w += sw.getX(i);
    if (si.getY(i) === bi) w += sw.getY(i);
    if (si.getZ(i) === bi) w += sw.getZ(i);
    if (si.getW(i) === bi) w += sw.getW(i);
    if (w < 0.5) continue;
    mesh.getVertexPosition(i, v);
    pts.push(v.applyMatrix4(_m).sub(sole).clone());
  }
  if (!pts.length) return null;
  const keep = new Set(), dir = new THREE.Vector3();
  const lowest = d => { let k = 0, m = Infinity; for (let i = 0; i < pts.length; i++){ const y = pts[i].dot(d); if (y < m){ m = y; k = i; } } keep.add(k); return m; };
  const rest = lowest(UP);
  for (const deg of SOLE_TILTS){
    const t = deg*Math.PI/180;
    for (let a = 0; a < SOLE_AZIMUTHS; a++){ const az = a/SOLE_AZIMUTHS*Math.PI*2; lowest(dir.set(Math.sin(t)*Math.cos(az), Math.cos(t), Math.sin(t)*Math.sin(az))); }
  }
  const out = new Float32Array(keep.size*3);
  [...keep].forEach((k, i) => pts[k].toArray(out, i*3));
  return { pts: out, rest };
}

// Prepara il rig di un modello (la scena del GLB o una sua copia, con le ossa a riposo). Restituisce null se manca
// un osso. `group` è il contenitore da mettere nella radice dell'attore.
const scaleShape = (H, u) => Object.freeze({ rx: H.rx*u, ry: H.ry*u, rz: H.rz*u, cx: H.cx*u, cy: H.cy*u, cz: (H.cz || 0)*u });
export function createMascotRig(model, key, scale = MASCOT_SCALE, profile = RIG_PROFILES.mascotte){
  const bones = {};
  model.traverse(o => { if (o.isBone && MASCOT_BONES.includes(o.name) && !bones[o.name]) bones[o.name] = o; });
  for (const n of MASCOT_BONES) if (!bones[n]) return null;
  const group = new THREE.Group();
  group.name = `NatpfMascotte3d-${key}`;
  group.add(model);
  group.scale.setScalar(scale);
  model.updateMatrixWorld(true);
  const B = {};
  // riposo: posizione e rotazione locali, posizione e rotazione nel sistema del modello
  model.matrixWorld.decompose(_p, _q, _s);
  _inv.copy(model.matrixWorld).invert();
  for (const n of MASCOT_BONES){
    const info = B[n] = boneInfo(bones[n]);
    _m.multiplyMatrices(_inv, bones[n].matrixWorld).decompose(info.wp, info.wq, _s);
  }
  // B85: misure del profilo nel sistema del modello (u: altezza del modello rispetto alla persona di 1,8 delle misure)
  const P = profile || RIG_PROFILES.mascotte, u = P.knees ? Math.max(0.5, B.head_end.wp.y)/1.8 : 1;
  if (P.height){ scale = P.height/(1.8*u); group.scale.setScalar(scale); }
  const side = name => {
    const sx = name === 'Left' ? 1 : -1, arm = B[`${name}Arm`], fore = B[`${name}ForeArm`], hand = B[`${name}Hand`], leg = B[`${name}Leg`];
    const upleg = B[`${name}UpLeg`], ankle = B[`${name}Foot`];
    // punto del palmo nel sistema dell'avambraccio (a riposo) e sua distanza dal gomito
    const grip = new THREE.Vector3().fromArray(GRIP_LOCAL).applyQuaternion(hand.q).add(hand.t);
    const gripDir = grip.clone().normalize();                                      // dal gomito al palmo, nel sistema dell'avambraccio
    const armDir = fore.wp.clone().sub(arm.wp).normalize();
    const gripW = new THREE.Vector3().fromArray(GRIP_LOCAL).applyQuaternion(hand.wq).add(hand.wp);
    const foreDir = gripW.clone().sub(fore.wp).normalize();
    // perno del gomito a riposo: come in movimento, dall'asse spalla→palmo e dal verso della piega
    const ax0 = gripW.clone().sub(arm.wp).normalize(), ident = new THREE.Quaternion();
    const normal0 = new THREE.Vector3().crossVectors(ax0, restBend(new THREE.Vector3(), ax0, sx, ident).normalize()).normalize();
    return {
      name, sx, shoulder: B[`${name}Shoulder`], arm, fore, hand, upleg: B[`${name}UpLeg`], leg,
      a: fore.t.length(), b: grip.length(), grip, gripDir,
      // rotazioni di riposo riferite alla base «osso + piega»: basta moltiplicarle per la base di adesso
      armFrom: new THREE.Quaternion().setFromRotationMatrix(basis(new THREE.Matrix4(), armDir, normal0)).invert().multiply(arm.wq),
      foreFrom: new THREE.Quaternion().setFromRotationMatrix(basis(new THREE.Matrix4(), foreDir, normal0)).invert().multiply(fore.wq),
      // B67 (pose della card): l'avambraccio punta al polso (l'origine dell'osso della mano), la mano gira per conto suo
      bw: hand.t.length(),
      foreFromW: new THREE.Quaternion().setFromRotationMatrix(basis(new THREE.Matrix4(), hand.wp.clone().sub(fore.wp), normal0)).invert().multiply(fore.wq),
      wrist: new THREE.Vector3(), handQ: new THREE.Quaternion(), gsin: 0.5,
      legLen: leg.wp.y, sole: P.knees ? new THREE.Vector3(ankle.wp.x, 0, ankle.wp.z) : new THREE.Vector3(leg.wp.x, 0, leg.wp.z),
      support: P.knees ? null : soleSupport(model, _inv, `${name}Leg`, new THREE.Vector3(leg.wp.x, 0, leg.wp.z)),
      // B85 (persona): caviglia, coscia e stinco a riposo; versi dell'osso nel suo sistema (anca→ginocchio, ginocchio→caviglia)
      // B85 (persona): centro del pugno nell'osso della mano (scripts/mascotte-modelli.py --persona) e verso del manico
      // nell'osso (asse z, col segno che a riposo porta la racchetta in avanti)
      fist: P.knees && Array.isArray(hand.bone.userData?.natpfPugno) ? new THREE.Vector3().fromArray(hand.bone.userData.natpfPugno) : null,
      handleZ: Math.sign(new THREE.Vector3(0, 0, 1).applyQuaternion(hand.wq.clone().invert()).z) || 1,
      ankle, ankleH: ankle.wp.y, thighLen: leg.wp.distanceTo(upleg.wp), shinLen: ankle.wp.distanceTo(leg.wp),
      thighLocal: leg.wp.clone().sub(upleg.wp).normalize().applyQuaternion(upleg.wq.clone().invert()),
      shinLocal: ankle.wp.clone().sub(leg.wp).normalize().applyQuaternion(leg.wq.clone().invert()),
      elbow: new THREE.Vector3(), palm: new THREE.Vector3(), foot: new THREE.Vector3(), stretch: 1, bend: new THREE.Vector3(), bendSet: false, free: new THREE.Vector3(), freeSet: false, footSet: false,
    };
  };
  const rig = {
    key, scale, group, model, bones, B, profile: P, u,
    freeHandRest: P.freeHandRest.map(v => v*u), footLiftMax: P.footLiftMax*u,
    hips: B.Hips, spine02: B.Spine02, spine01: B.Spine01, spine: B.Spine, neck: B.neck, head: B.Head,
    left: side('Left'), right: side('Right'),
    headShape: P.headShape ? scaleShape(P.headShape, u) : (s => (Array.isArray(s) ? s[0] : s))(MASCOT_HEAD_SHAPE[key] || MASCOT_HEAD_SHAPE.drop),
    mirrored: false,
    // stato del fotogramma (sistema del modello)
    hipsP: new THREE.Vector3(), hipsQ: new THREE.Quaternion(), spineP: new THREE.Vector3(), spineQ: new THREE.Quaternion(), torsoQ: new THREE.Quaternion(),
    rootInv: new THREE.Matrix4(),
    // B67: posa della card (testa nel modello, punta della racchetta)
    cardPosed: false, cardHeadP: new THREE.Vector3(), cardHeadQ: new THREE.Quaternion(), racketReach: 0.5,
    probe: null,
  };
  // misure per le prove (nel browser non si può importare questo modulo dalla pagina)
  rig.probe = (actor, out) => mascotRigProbe(rig, actor, out);
  return rig;
}

// Parte del tennista nel sistema del modello: posizione (unità del modello) e rotazione. sigma: -1 per il mancino.
function readPart(rig, node, outP, outQ){
  _m.multiplyMatrices(rig.rootInv, node.matrixWorld).decompose(outP, outQ || _q2, _s);
  if (rig.mirrored){ outP.x = -outP.x; if (outQ){ outQ.y = -outQ.y; outQ.z = -outQ.z; } }
  return outP;
}
const _tp = new THREE.Vector3(), _hp = new THREE.Vector3(), _hq = new THREE.Quaternion(), _lean = new THREE.Quaternion();
const _pUp = new THREE.Vector3(), _qUp = new THREE.Quaternion(), _K = new THREE.Vector3(), _F = new THREE.Vector3(), _d = new THREE.Vector3();

// Primo tempo, prima di scostare la racchetta dalla testa: bacino, busto, testa e gambe. Dopo, l'osso della testa
// (rig.head.bone) ha la matrice nel mondo aggiornata: è il «nodo della testa» da dare a keepRacketClear.
export function poseMascotBody(rig, actor, dt){
  const P = actor.parts, root = actor.root;
  if (!P?.torso || !P.head || !root) return false;
  if (rig.cardPosed) leaveCardPose(rig);
  // B86 movenze (solo generico, solo persone): il corpo intero dalla posa di natpf_movenze.js (clip di un giocatore vero)
  if (rig.profile.strokes && actor.natpfMov?.attivo && poseMovenzeBody(rig, actor, dt)) return true;
  if (rig.mov?.on) lasciaMovenze(rig);
  const S = rig.scale, mirrored = root.scale.x < 0;
  rig.passi = actor.natpfPassi === true;   // B86: solo nel generico (natpf_proporzioni.passiPiantati)
  rig.mirrored = mirrored;
  rig.group.scale.set(mirrored ? -S : S, S, S);
  root.updateMatrixWorld(true);
  rig.rootInv.copy(root.matrixWorld).invert();
  const R = ENGINE_REST, k = 1/S;
  // busto → bacino: spostamento dal riposo e rotazione
  readPart(rig, P.torso, _tp, rig.torsoQ);
  // B85 (persona): il busto gira di più intorno alla verticale (il tennista del motore è fatto per la testa grande: con le
  // proporzioni di una persona il caricamento dei colpi si vedeva appena)
  if (rig.profile.torsoTwist && rig.profile.torsoTwist !== 1){
    _u.set(0, 0, 1).applyQuaternion(rig.torsoQ);
    rig.torsoQ.premultiply(_q.setFromAxisAngle(UP, (rig.profile.torsoTwist - 1)*Math.atan2(_u.x, _u.z)));
  }
  rig.hipsP.set(_tp.x - R.torso[0], _tp.y - R.torso[1], _tp.z - R.torso[2]).multiplyScalar(k).add(rig.hips.wp);
  rig.hipsQ.multiplyQuaternions(rig.torsoQ, rig.hips.wq);
  rig.hips.bone.position.copy(rig.hipsP); rig.hips.bone.quaternion.copy(rig.hipsQ);
  // testa → inclinazione del busto (Spine02): di quanto il verso busto→testa è cambiato, tolta la rotazione del busto
  // B85.6 (persona): posa del colpo (natpf_persona_colpi.js) per le spalle e, dopo, per le braccia
  const ST = rig.profile.strokes ? personaStroke(rig, actor, dt) : null;
  readPart(rig, P.head, _hp, _hq);
  _u.subVectors(_hp, _tp).normalize();
  _v.copy(UP).applyQuaternion(rig.torsoQ);
  _lean.setFromUnitVectors(_v, _u); _lean.slerp(_qi.identity(), 1 - SPINE_LEAN);
  if (ST){
    // spalle che girano (solo la parte alta: i piedi restano piantati) e busto un po' in avanti
    _v.set(1, 0, 0).applyQuaternion(rig.torsoQ);
    _lean.premultiply(_qST.setFromAxisAngle(UP, (rig.mirrored ? -1 : 1)*ST.cur.turn)).premultiply(_qST.setFromAxisAngle(_v, ST.cur.lean));
  }
  // rotazioni nel sistema del modello lungo la schiena: Spine02 (piegata), Spine01, Spine, neck
  _q.multiplyQuaternions(rig.hipsQ, rig.spine02.q).premultiply(_lean);              // Spine02 nel modello
  rig.spine02.bone.quaternion.copy(_qi.copy(rig.hipsQ).invert()).multiply(_q);
  _p.copy(rig.spine02.t).applyQuaternion(rig.hipsQ).add(rig.hipsP);                 // dov'è Spine02
  _p.add(_v.copy(rig.spine01.t).applyQuaternion(_q)); _q.multiply(rig.spine01.q);   // Spine01
  _p.add(_v.copy(rig.spine.t).applyQuaternion(_q)); _q.multiply(rig.spine.q);       // Spine: porta le spalle
  rig.spineP.copy(_p); rig.spineQ.copy(_q);
  _q.multiply(rig.neck.q);                                                          // neck
  // testa → Head: la rotazione della parte, portata sul riposo dell'osso
  // (smorzata: una testa così grande che si gira o si piega quanto quella del tennista sembra cadere)
  _q2.identity().slerp(_hq, rig.profile.headTurn).multiply(rig.head.wq);
  rig.head.bone.quaternion.copy(_qi.copy(_q).invert()).multiply(_q2);
  // piedi → gambe. Lato della racchetta nel motore: x < 0 (parte Foot_L); nel modello è il destro, o il sinistro
  // per il mancino
  const sideA = mirrored ? rig.left : rig.right, sideB = mirrored ? rig.right : rig.left;
  poseLeg(rig, sideA, P.footL, R.footA, k, dt);
  poseLeg(rig, sideB, P.footR, R.footB, k, dt);
  // B86 fluidità: appena lasciate le movenze (esultanza di fine punto) il corpo passa dalla loro ultima posa a quella del
  // motore in USCITA_MOVENZE s, invece che di colpo
  if (rig.mov) uscitaMovenze(rig, dt);
  rig.group.updateMatrixWorld(true);
  return true;
}
// ---------------------------------------------------------------------------------------------------------------
// B86 · MOVENZE (solo generico, profilo «persona»). Il corpo intero dalla posa di natpf_movenze.js: giunti nel sistema
// della radice (metri; +z la rete, +x la sinistra del giocatore, destro; per il mancino la x cambia segno e i lati si
// scambiano, come per le parti del motore). Qui si scrivono le ossa:
//   bacino: posizione e rotazione dalla linea delle anche e dal verso del busto;
//   schiena: la rotazione dalle anche alle spalle (linea delle spalle del riferimento) divisa sulle tre ossa della schiena;
//   testa: resta verso la palla mentre le spalle girano (sguardo);
//   gambe: caviglie sui punti della posa (piedi piantati), ginocchio tra dove guarda il bacino e dove punta il piede;
//   braccia: il pugno a (polso − spalla) del riferimento, in proporzione al braccio del modello, dalla spalla vera del
//   modello; gomito dal lato del riferimento. La racchetta e la correzione verso la palla restano quelle di prima
//   (poseStrokeArms: natpf_contatto_visivo.js porta le corde sulla palla all'impatto).
const _mvA = new THREE.Vector3(), _mvB = new THREE.Vector3(), _mvC = new THREE.Vector3(), _mvX = new THREE.Vector3(), _mvY = new THREE.Vector3(), _mvZ = new THREE.Vector3();
const _mvQ = new THREE.Quaternion(), _mvQc = new THREE.Quaternion(), _mvD = new THREE.Quaternion(), _mvT = new THREE.Quaternion(), _mvM = new THREE.Matrix4(), _mvE = new THREE.Euler();
const _mvG = new THREE.Vector3(), _mvDir = new THREE.Vector3();
// ossa del corpo di cui si tiene l'ultima posa delle movenze (per il passaggio all'esultanza)
const USCITA_MOVENZE = 0.3;
const corpoOssa = rig => [rig.hips, rig.spine02, rig.spine01, rig.spine, rig.neck, rig.head, rig.left.upleg, rig.left.leg, rig.left.ankle, rig.right.upleg, rig.right.leg, rig.right.ankle];
function salvaMovenze(rig){
  const M = rig.mov, O = M.ossa || (M.ossa = corpoOssa(rig));
  if (!M.q) M.q = O.map(() => new THREE.Quaternion());
  for (let i = 0; i < O.length; i++) M.q[i].copy(O[i].bone.quaternion);
  M.hp.copy(rig.hips.bone.position); M.salvata = true;
}
function uscitaMovenze(rig, dt){
  const M = rig.mov;
  if (!M.salvata || !(M.uscita < USCITA_MOVENZE)){ M.wU = 0; return; }
  const u = Math.min(1, M.uscita/USCITA_MOVENZE), w = u*u*(3 - 2*u);
  M.wU = 1 - w;
  for (let i = 0; i < M.ossa.length; i++){ const b = M.ossa[i].bone; _q.copy(M.q[i]).slerp(b.quaternion, w); b.quaternion.copy(_q); }
  rig.hips.bone.position.lerpVectors(M.hp, rig.hips.bone.position, w);
  // bacino e schiena come sono adesso (le braccia partono dalle spalle vere)
  rig.hipsP.copy(rig.hips.bone.position); rig.hipsQ.copy(rig.hips.bone.quaternion);
  rig.torsoQ.copy(rig.hipsQ).multiply(_qi.copy(rig.hips.wq).invert());
  rig.group.updateMatrixWorld(true);
  _mU.copy(rig.group.matrixWorld).invert().multiply(rig.spine.bone.matrixWorld).decompose(rig.spineP, rig.spineQ, _sU);
  if (dt > 0 && dt <= 0.25) M.uscita += dt; else M.uscita = USCITA_MOVENZE;
}
const _mU = new THREE.Matrix4(), _sU = new THREE.Vector3();
const nuovoMov = () => ({ on: false, kneeSet: false, salvata: false, uscita: 9, wU: 0, hp: new THREE.Vector3(), ossa: null, q: null, dir: new THREE.Vector3(0, 1, 0), face: new THREE.Vector3(0, 0, 1), fistFin: new THREE.Vector3(), dirFin: new THREE.Vector3(0, 1, 0), liberaFin: 1, fistA: new THREE.Vector3(), palmB: new THREE.Vector3(), poleA: new THREE.Vector3(), poleB: new THREE.Vector3(), kneeA: new THREE.Vector3(), kneeB: new THREE.Vector3(), miraDelta: new THREE.Vector3(), miraW: 0,
  // (audit per il lancio) posa nell'istante del colpo, palla prevista e correzione del percorso della mano (poseStrokeArms)
  fistC: new THREE.Vector3(), dirC: new THREE.Vector3(0, 1, 0), faceC: new THREE.Vector3(0, 0, 1), miraB: new THREE.Vector3(), cw: 0, pB: new THREE.Vector3(), pBok: false, corr: new THREE.Vector3(), corrS: new THREE.Vector3(), recT: 0, tn: 0, giro: new THREE.Quaternion(), giroW: 0 });
function lasciaMovenze(rig){
  rig.mov.on = false; rig.mov.kneeSet = false; rig.mov.uscita = 0;
  for (const side of [rig.left, rig.right]){ side.kneeDir = null; side.footYaw = null; side.footPitch = 0; side.poleHint = null; side.footSet = false; side.movW = 0; }
  // la schiena e il collo tornano a riposo (fuori dalle movenze si piega solo Spine02)
  rig.spine01.bone.quaternion.copy(rig.spine01.q); rig.spine.bone.quaternion.copy(rig.spine.q); rig.neck.bone.quaternion.copy(rig.neck.q);
  if (rig.stroke) rig.stroke.set = false;
}
// presa del motore vicino all'impatto con le movenze: come contactWeight, più larga (± 0,05 s invece di ± 0,025 s)
const contattoMovenze = l => CONTACT_MOV.weight*Math.exp(-(((l - CONTACT_MOV.l)/CONTACT_MOV.width)**2));
const CONTACT_MOV = Object.freeze({ l: 0.34, width: 0.15, weight: 0.85 });
export const MOVENZE_RIG = Object.freeze({ bacinoSu: 0.6, testa: 0.3, caviglia: 0.09, bracciaMax: 0.93 });
// Audit per il lancio (05/12/2026, docs/audit-lancio/rilievi/movenze.md §6) · GINOCCHIA DELLE MOVENZE (solo poseMovenzeBody:
// il ginocchio della posa della scheda e della fiera non passa da qui). piega: metri del riferimento del ginocchio della clip
// fuori dalla linea anca–caviglia tra cui il suo verso comincia e finisce di contare; vsPiede: il ginocchio al più tanti
// radianti dalla punta del piede, in pianta (50°); piedeMax: il piede al più tanti radianti dall'avanti del bacino (80°)
export const GINOCCHIA = Object.freeze({ piega: Object.freeze([0.08, 0.16]), vsPiede: 0.87, piedeMax: 1.4 });
const liscio01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3 - 2*x));
// B98.8 · SGUARDO VERSO UN PUNTO (Super Shot, menu: i personaggi guardano la telecamera). Il punto (actor.natpfGuarda, mondo)
// si porta nel sistema del modello (quello delle ossa: la radice con il suo specchio, in unità del modello); imbardata e
// beccheggio della testa limitati a quanto gira un collo vero (GUARDA) e raggiunti con un passaggio morbido (anche
// quando il punto sparisce: si torna allo sguardo di prima). Restituisce il peso dello sguardo (0: come prima).
export const GUARDA = Object.freeze({ imbardata: 1.0, suGiu: 0.35, velocita: 5, collo: 0.22 });
const _gP = new THREE.Vector3();
export function sguardoVerso(rig, actor, M, spalle, E, dt){
  const G = actor.natpfGuarda, passo = dt > 0 && dt <= 0.25 ? Math.min(1, dt*GUARDA.velocita) : 1;
  M.gw = (M.gw || 0) + ((G ? 1 : 0) - (M.gw || 0))*passo;
  if (M.gw < 1e-3){ M.gw = 0; return 0; }
  if (G){
    _gP.copy(G).applyMatrix4(rig.rootInv).multiplyScalar(1/rig.scale);
    if (rig.mirrored) _gP.x = -_gP.x;      // il gruppo del modello è specchiato quanto la radice: il modello torna dritto
    _gP.sub(spalle); _gP.y -= GUARDA.collo/rig.scale;
    const o = Math.hypot(_gP.x, _gP.z) || 1e-6;
    const y = Math.max(-GUARDA.imbardata, Math.min(GUARDA.imbardata, Math.atan2(_gP.x, _gP.z)));
    const x = Math.max(-GUARDA.suGiu, Math.min(GUARDA.suGiu, -Math.atan2(_gP.y, o)));
    if (M.gy == null || !(M.gwPrima > 0)){ M.gy = y; M.gx = x; }
    else { M.gy += (y - M.gy)*passo; M.gx += (x - M.gx)*passo; }
  }
  M.gwPrima = M.gw;
  E.y += ((M.gy ?? 0) - E.y)*M.gw; E.x += ((M.gx ?? E.x) - E.x)*M.gw;
  return M.gw;
}
// B98.8b · RACCHETTA A RIPOSO (Super Shot, menu dello Stadio: actor.natpfRiposo). In attesa la racchetta sta su, davanti
// al petto (prima fotografia del dritto): nel menu copriva la faccia e, nello Spogliatoio, la maglia. Con natpfRiposo il
// braccio della racchetta scende lungo il fianco con la testa verso terra, la mano libera lungo l'altro fianco; passaggio
// morbido all'andata e al ritorno. Proporzioni dal braccio del modello (non metri). In partita e in fiera non c'è.
export const RIPOSO = Object.freeze({
  pugno: Object.freeze([0.3, -0.84, 0.12]),   // dal punto della spalla, in lunghezze del braccio: fuori, giù, avanti
  palmo: Object.freeze([0.14, -0.9, 0.08]),
  dir: Object.freeze([-0.05, -1, 0.1]),      // racchetta (sistema canonico: +x la sinistra del giocatore, +z avanti)
  face: Object.freeze([-0.35, 0, 0.94]),      // corde verso chi guarda, un po' di lato
  velocita: 4,
});
const _rS = new THREE.Vector3(), _rQ = new THREE.Quaternion(), _rT = new THREE.Vector3();
function spallaModello(rig, side, out){
  _rQ.multiplyQuaternions(rig.spineQ, side.shoulder.q);
  return out.copy(side.shoulder.t).applyQuaternion(rig.spineQ).add(rig.spineP).add(_v.copy(side.arm.t).applyQuaternion(_rQ));
}
export function pesoRiposo(M, voluto, dt){
  const passo = dt > 0 && dt <= 0.25 ? Math.min(1, dt*RIPOSO.velocita) : 1;
  M.rw = (M.rw || 0) + ((voluto ? 1 : 0) - (M.rw || 0))*passo;
  if (M.rw < 1e-3) M.rw = 0; else if (M.rw > 0.999) M.rw = 1;
  return M.rw;
}
function riposoMenu(rig, actor, M, sideA, sideB, m, dt){
  const w = pesoRiposo(M, !!actor.natpfRiposo, dt);
  if (!w) return 0;
  const u = w*w*(3 - 2*w);
  for (const [side, out, R, fuori] of [[sideA, M.fistA, RIPOSO.pugno, -m], [sideB, M.palmB, RIPOSO.palmo, m]]){
    const L = side.a + side.bw;
    spallaModello(rig, side, _rS);
    _rT.set(fuori*R[0]*L, R[1]*L, R[2]*L).applyQuaternion(rig.torsoQ).add(_rS);
    out.lerp(_rT, u);
  }
  if (u > 0.5){ M.poleA && (sideA.poleHint = null); sideB.poleHint = null; }
  return u;
}
const _rD = new THREE.Vector3(), _rF = new THREE.Vector3(), _rD0 = new THREE.Vector3(), _rF0 = new THREE.Vector3();
export function mescolaRiposo(c, u){
  _rD0.fromArray(c.dir).normalize(); _rF0.fromArray(c.face).normalize();
  _rD.fromArray(RIPOSO.dir).normalize(); _rF.fromArray(RIPOSO.face); _rF.addScaledVector(_rD, -_rF.dot(_rD)).normalize();
  _rD.lerpVectors(_rD0, _rD, u).normalize(); _rF.lerpVectors(_rF0, _rF, u); _rF.addScaledVector(_rD, -_rF.dot(_rD)).normalize();
  c.dir[0] = _rD.x; c.dir[1] = _rD.y; c.dir[2] = _rD.z; c.face[0] = _rF.x; c.face[1] = _rF.y; c.face[2] = _rF.z;
  c.freeW *= 1 - u;
}
function poseMovenzeBody(rig, actor, dt){
  const mv = actor.natpfMov, root = actor.root;
  if (!mv?.attivo || !rig.profile.knees || !rig.right.fist || !actor.racketMesh?.parent) return false;
  // esultanza, applauso, tristezza di fine punto: come prima (le fa il motore)
  if (actor.rig?.reaction?.active) return false;
  const S = rig.scale, mirrored = root.scale.x < 0, m = mirrored ? -1 : 1, k = 1/S, J = mv.J;
  const M = rig.mov || (rig.mov = nuovoMov());
  rig.passi = actor.natpfPassi === true; rig.mirrored = mirrored;
  rig.group.scale.set(mirrored ? -S : S, S, S);
  root.updateMatrixWorld(true);
  rig.rootInv.copy(root.matrixWorld).invert();
  const P = (out, g) => out.set(m*J[g*3]*k, J[g*3 + 1]*k, J[g*3 + 2]*k);
  // lato della racchetta (canonico: destro) e lato libero nel modello
  const sideA = mirrored ? rig.left : rig.right, sideB = mirrored ? rig.right : rig.left;
  // --- bacino
  P(_mvA, MG.lhip); P(_mvB, MG.rhip); _mvX.subVectors(_mvA, _mvB).multiplyScalar(m).normalize();
  P(_mvA, MG.pelvis); P(_mvB, MG.chest); _mvC.subVectors(_mvB, _mvA).normalize();                       // verso del busto
  _mvY.set(0, 1, 0).lerp(_mvC, MOVENZE_RIG.bacinoSu).normalize();
  _mvZ.crossVectors(_mvX, _mvY).normalize(); _mvY.crossVectors(_mvZ, _mvX).normalize();
  rig.torsoQ.setFromRotationMatrix(_mvM.makeBasis(_mvX, _mvY, _mvZ));
  // l'osso Hips sta sopra il punto a metà tra le anche (riposo): segue il bacino girato; quota: la caviglia del modello
  // non è alta come quella del riferimento
  const cavRif = MOVENZE_RIG.caviglia*mv.scala*k, dy = sideA.ankleH - cavRif;
  _mvB.copy(rig.left.upleg.wp).add(rig.right.upleg.wp).multiplyScalar(0.5);
  rig.hipsP.copy(rig.hips.wp).sub(_mvB).applyQuaternion(rig.torsoQ).add(_mvA); rig.hipsP.y += dy;
  rig.hipsQ.multiplyQuaternions(rig.torsoQ, rig.hips.wq);
  rig.hips.bone.position.copy(rig.hipsP); rig.hips.bone.quaternion.copy(rig.hipsQ);
  // --- schiena: dalle anche alle spalle
  P(_mvA, MG.lsh); P(_mvB, MG.rsh); _mvX.subVectors(_mvA, _mvB).multiplyScalar(m).normalize();
  _mvZ.crossVectors(_mvX, _mvC).normalize(); _mvY.crossVectors(_mvZ, _mvX).normalize();
  _mvQc.setFromRotationMatrix(_mvM.makeBasis(_mvX, _mvY, _mvZ));                                       // petto nel modello
  // prima la schiena punta dove sta il petto della posa (dal «su» del bacino al verso del busto: così le spalle sono al
  // posto giusto, per esempio piegate verso la rete dopo il servizio), poi il giro che resta (quasi tutto intorno al busto)
  // metà a Spine01 e tutto a Spine
  _mvY.set(0, 1, 0).applyQuaternion(rig.torsoQ);
  _mvT.setFromUnitVectors(_mvY, _mvC);                                                                 // mira della schiena
  _mvD.copy(_mvQc).multiply(_qi.copy(rig.torsoQ).invert()).multiply(_q2.copy(_mvT).invert());          // giro che resta, dopo la mira
  _q.multiplyQuaternions(rig.hipsQ, rig.spine02.q).premultiply(_mvT);
  rig.spine02.bone.quaternion.copy(_qi.copy(rig.hipsQ).invert()).multiply(_q);
  _p.copy(rig.spine02.t).applyQuaternion(rig.hipsQ).add(rig.hipsP);
  _mvQ.copy(_q);
  _mvT.identity().slerp(_mvD, 0.5);
  _p.add(_v.copy(rig.spine01.t).applyQuaternion(_q)); _q.multiply(rig.spine01.q).premultiply(_mvT);
  rig.spine01.bone.quaternion.copy(_qi.copy(_mvQ).invert()).multiply(_q); _mvQ.copy(_q);
  _p.add(_v.copy(rig.spine.t).applyQuaternion(_q)); _q.multiply(rig.spine.q).premultiply(_mvT);
  rig.spine.bone.quaternion.copy(_qi.copy(_mvQ).invert()).multiply(_q);
  rig.spineP.copy(_p); rig.spineQ.copy(_q);
  _q.multiply(rig.neck.q);
  rig.neck.bone.quaternion.copy(rig.neck.q);
  // --- testa: verso la palla (imbardata dello sguardo), con un po' del giro delle spalle e un filo in avanti
  _mvE.set(0.06, 0, 0, 'YXZ'); _mvE.y = m*(mv.sguardo || 0);
  // B98.8 (solo Super Shot, menu): con actor.natpfGuarda (un punto del mondo, la telecamera) la testa va verso quel punto
  // invece che verso la palla, con un passaggio morbido; in partita e in fiera natpfGuarda non c'è e non cambia niente
  const gw = sguardoVerso(rig, actor, M, _p, _mvE, dt);
  _q2.setFromEuler(_mvE).slerp(_mvQc, MOVENZE_RIG.testa*(1 - gw)).multiply(rig.head.wq);
  rig.head.bone.quaternion.copy(_qi.copy(_q).invert()).multiply(_q2);
  // --- gambe
  const okDt = dt > 0 && dt <= 0.25, pesoPiedi = Math.min(1, Math.max(0, mv.wg || 0));
  for (const [side, ank, toe, kn, hip, kj] of [[sideA, MG.rank, MG.rtoe, M.kneeA, MG.rhip, MG.rkn], [sideB, MG.lank, MG.ltoe, M.kneeB, MG.lhip, MG.lkn]]){
    P(_mvA, ank); P(_mvB, toe);
    const su = Math.max(0, _mvA.y - cavRif);
    // tallone su quando la caviglia sale e la punta resta giù
    const piede = Math.hypot(_mvB.x - _mvA.x, _mvB.z - _mvA.z) || 0.1, giu = Math.min(0.9, Math.max(0, Math.atan2(su - Math.max(0, _mvB.y - 0.02*mv.scala*k - 0.01), piede)));
    side.foot.set(_mvA.x, su, _mvA.z); side.footSet = true;
    side.footYaw = Math.atan2(_mvB.x - _mvA.x, _mvB.z - _mvA.z); side.footPitch = giu*0.8;
    // (audit per il lancio, §6: piede della clip girato all'indietro rispetto al bacino, oltre GINOCCHIA.piedeMax dal suo
    // avanti: un errore di profondità del riferimento ripreso da una telecamera sola; il piede resta entro quell'angolo)
    _v.set(0, 0, 1).applyQuaternion(rig.torsoQ);
    { const av = Math.atan2(_v.x, _v.z), d = Math.atan2(Math.sin(side.footYaw - av), Math.cos(side.footYaw - av));
      if (Math.abs(d) > GINOCCHIA.piedeMax) side.footYaw = av + Math.sign(d)*GINOCCHIA.piedeMax; }
    // ginocchio: tra dove guarda il bacino e dove punta il piede; (B86 fluidità) quando i piedi sono quelli della clip, verso
    // il ginocchio del riferimento (rispetto alla linea anca–caviglia), e sempre con un filo di inerzia: prima, con il piede
    // girato all'indietro rispetto al bacino (atterraggio del servizio, chiusura del rovescio), la somma dei due versi si
    // annullava e il ginocchio saltava di lato da un fotogramma all'altro
    _v.set(0, 0, 1).applyQuaternion(rig.torsoQ); _mvG.set(Math.sin(side.footYaw), 0, Math.cos(side.footYaw));
    if (_mvG.dot(_v) < -0.2) _mvG.multiplyScalar(0.25);
    _mvG.add(_v);
    if (_mvG.lengthSq() < 1e-6) _mvG.copy(_v);
    _mvG.normalize();
    if (pesoPiedi > 0.01){
      P(_mvC, hip); P(_mvX, kj); _mvY.subVectors(_mvA, _mvC); const L2 = _mvY.lengthSq();
      _mvX.sub(_mvC); if (L2 > 1e-8) _mvX.addScaledVector(_mvY, -_mvX.dot(_mvY)/L2);
      // (audit per il lancio, §6: il verso del ginocchio della clip vale solo se la gamba della clip è piegata davvero, tra
      // GINOCCHIA.piega metri del riferimento fuori dalla linea anca–caviglia; prima pesava tutto da 5 cm, e con la gamba quasi
      // tesa quel verso è rumore: ginocchio girato contro il piede di 135–146°, «gamba d'uccello» nel servizio)
      const piega = _mvX.length(), pr = piega/(mv.scala*k), G0 = GINOCCHIA.piega, wk = pesoPiedi*liscio01((pr - G0[0])/(G0[1] - G0[0]));
      if (wk > 1e-3){ _mvX.multiplyScalar(1/piega); _mvG.multiplyScalar(1 - wk).addScaledVector(_mvX, wk); if (_mvG.lengthSq() < 1e-6) _mvG.copy(_v); _mvG.normalize(); }
    }
    // (... e il ginocchio resta entro GINOCCHIA.vsPiede dalla punta del piede, in pianta: un ginocchio vero va sopra le dita)
    { const fy = side.footYaw, h = Math.hypot(_mvG.x, _mvG.z);
      if (h > 0.25){ const a = Math.atan2(_mvG.x, _mvG.z), d = Math.atan2(Math.sin(a - fy), Math.cos(a - fy));
        if (Math.abs(d) > GINOCCHIA.vsPiede){ const b = fy + Math.sign(d)*GINOCCHIA.vsPiede; _mvG.x = h*Math.sin(b); _mvG.z = h*Math.cos(b); } } }
    if (M.kneeSet && okDt){ kn.lerp(_mvG, 1 - Math.exp(-dt*22)); if (kn.lengthSq() < 1e-6) kn.copy(_mvG); kn.normalize(); } else kn.copy(_mvG);
    side.kneeDir = kn;
    legKnee(rig, side);
  }
  M.kneeSet = true;
  // --- braccia: bersagli per poseStrokeArms (pugno della racchetta e palmo libero nel sistema del modello)
  const braccio = (side, sh, el, wr, out, pole, palmo = false) => {
    _qSh.multiplyQuaternions(rig.spineQ, side.shoulder.q);
    _S.copy(side.shoulder.t).applyQuaternion(rig.spineQ).add(rig.spineP).add(_v.copy(side.arm.t).applyQuaternion(_qSh));
    P(_mvA, sh); P(_mvB, wr); P(_mvC, el);
    const tot = (side.a + side.bw), rif = (mv.braccio || 0.42)*mv.scala*k, rho = tot/rif;
    // (il braccio più disteso del riferimento arriva dove il braccio del modello comincia a tendersi: il gomito resta piegato)
    out.subVectors(_mvB, _mvA).multiplyScalar(rho*MOVENZE_RIG.bracciaMax);
    // gomito: dal lato del riferimento
    _mvC.sub(_mvA); _mvX.copy(out).normalize(); _mvC.addScaledVector(_mvX, -_mvC.dot(_mvX));
    // (B86 fluidità: con il gomito quasi sulla linea spalla–polso si tiene il verso di prima; prima tornava al polo di riposo
    // e il gomito girava di colpo, con l'avambraccio e la mano)
    if (pole){ if (_mvC.lengthSq() > 0.0016*rif*rif){ pole.copy(_mvC).normalize(); side.poleHint = pole; } else if (side.poleHint !== pole) side.poleHint = null; }
    // polso (mano della racchetta: solveFist con side.movW) oppure palmo, poco oltre il polso lungo l'avambraccio (mano libera)
    out.add(_S);
    if (palmo){ P(_mvC, el); _mvY.subVectors(_mvB, _mvC).normalize(); out.addScaledVector(_mvY, 0.055*rig.u); }
    return out;
  };
  braccio(sideA, MG.rsh, MG.rel, MG.rwr, M.fistA, mv.dueMani ? null : M.poleA); if (mv.dueMani) sideA.poleHint = null;
  braccio(sideB, MG.lsh, MG.lel, MG.lwr, M.palmB, M.poleB, true);
  // rovescio a due mani: la clip (dritto specchiato) guida la mano sinistra; la destra tiene il fondo del manico, cioè
  // sta più indietro lungo la racchetta di quanto distano le due mani sul manico
  const rs = (actor.racketMesh.scale?.y || 1.22)*k;
  _mvDir.set(m*mv.dir[0], mv.dir[1], mv.dir[2]).normalize();
  if (mv.dueMani){
    M.fistA.copy(M.palmB).addScaledVector(_mvDir, -(RACKET_POINTS_THROAT - RACKET_GRIP_Y)*rs);
    // ... e resta alla portata del braccio destro un po' piegato (la sinistra segue: tiene la racchetta)
    _qSh.multiplyQuaternions(rig.spineQ, sideA.shoulder.q);
    _S.copy(sideA.shoulder.t).applyQuaternion(rig.spineQ).add(rig.spineP).add(_v.copy(sideA.arm.t).applyQuaternion(_qSh));
    const mx = (sideA.a + sideA.bw + sideA.fist.length())*0.94, d = M.fistA.distanceTo(_S);
    if (d > mx) M.fistA.sub(_S).multiplyScalar(mx/d).add(_S);
  }
  // B98.8b (solo Super Shot, menu): racchetta a riposo lungo il fianco (actor.natpfRiposo), invece che davanti alla faccia
  const rw = riposoMenu(rig, actor, M, sideA, sideB, m, dt);
  // --- mira: di quanto spostare il percorso della mano perché all'impatto il centro delle corde sia sulla palla prevista
  M.miraW = 0;
  if (mv.mira.w > 1e-3 && mv.contatto){
    const C = mv.contatto, Lg = RACKET_GRIP_Y*rs, R = (sideA.a + sideA.bw + sideA.fist.length())*rig.profile.armMaxStretch*0.97;
    _mvA.set(m*C.sh[0]*k, C.sh[1]*k + dy, C.sh[2]*k);                                    // spalla all'impatto (clip)
    _mvB.set(m*mv.mira.x*k, mv.mira.y*k, mv.mira.z*k);                                   // palla prevista
    if (mv.mira.x > 0.05) _mvC.set(m*C.petto[0]*k, C.petto[1]*k + dy, C.petto[2]*k + 0.07*k); else _mvC.copy(_mvA);
    posaInLinea(_mvA, _mvB, CONTATTO.center*rs, Lg, R, _mvG, _mvX, _mvC);
    _mvG.addScaledVector(_mvX, Lg);                                                      // pugno voluto all'impatto
    // pugno della clip all'impatto: come in braccio(), dalla spalla
    { const tot = sideA.a + sideA.bw, rho = tot/((mv.braccio || 0.42)*mv.scala*k);
      _mvC.set(m*(C.wr[0] - C.sh[0])*k, (C.wr[1] - C.sh[1])*k, (C.wr[2] - C.sh[2])*k).multiplyScalar(rho*MOVENZE_RIG.bracciaMax);
      _mvY.set(m*(C.wr[0] - C.el[0]), C.wr[1] - C.el[1], C.wr[2] - C.el[2]).normalize();
      _mvC.add(_mvA).addScaledVector(_mvY, sideA.fist.length()); }
    M.miraDelta.subVectors(_mvG, _mvC); M.miraW = mv.mira.w;
    const dl = M.miraDelta.length(); if (dl > 0.75*k) M.miraDelta.multiplyScalar(0.75*k/dl);
  }
  // (audit per il lancio) pugno, verso e piatto come saranno nell'istante del colpo (mv.Jc, dirC, faceC) e palla prevista
  // (quota da cui il motore la farà ripartire): poseStrokeArms sposta il percorso della mano perché lì le corde la incontrino
  M.miraB.set(m*mv.mira.x*k, mv.mira.y*k, mv.mira.z*k);
  if (mv.Jc && !mv.dueMani){
    const Jc = mv.Jc, a = MG.rsh*3, b = MG.rwr*3, rho = (sideA.a + sideA.bw)/((mv.braccio || 0.42)*mv.scala*k);
    _qSh.multiplyQuaternions(rig.spineQ, sideA.shoulder.q);
    _S.copy(sideA.shoulder.t).applyQuaternion(rig.spineQ).add(rig.spineP).add(_v.copy(sideA.arm.t).applyQuaternion(_qSh));
    M.fistC.set(m*(Jc[b] - Jc[a])*k, (Jc[b + 1] - Jc[a + 1])*k, (Jc[b + 2] - Jc[a + 2])*k).multiplyScalar(rho*MOVENZE_RIG.bracciaMax).add(_S);
    M.dirC.set(m*mv.dirC[0], mv.dirC[1], mv.dirC[2]).normalize(); M.faceC.set(m*mv.faceC[0], mv.faceC[1], mv.faceC[2]);
  } else { M.fistC.copy(M.fistA); M.dirC.copy(_mvDir); M.faceC.set(m*mv.face[0], mv.face[1], mv.face[2]); }
  // --- stato del colpo per poseStrokeArms (racchetta nel pugno, mano libera, contatto)
  const st = rig.stroke || (rig.stroke = { pose: newPose(), cur: newPose(), set: false, l: 0, active: false, kind: null, toss: 0 });
  const rk = actor.racketKinematics, active = !!rk?.swingActive;
  st.active = active; st.kind = active ? strokeKind(rk) : null; st.toss = 0; st.set = true;
  st.l = active ? Math.min(1, Math.max(0, ((rk.swingElapsed || 0) + (rk.natpfAnticipo || 0))/Math.max(1e-3, rk.swingDuration || 0.33))) : 0;
  const c = st.cur;
  c.dir[0] = mv.dir[0]; c.dir[1] = mv.dir[1]; c.dir[2] = mv.dir[2]; c.face[0] = mv.face[0]; c.face[1] = mv.face[1]; c.face[2] = mv.face[2];
  c.freeW = mv.freeW; c.turn = 0; c.lean = 0;
  if (rw > 0) mescolaRiposo(c, rw);
  M.on = true; M.dueMani = !!mv.dueMani; M.uscita = 9; M.wU = 0;
  M.dir.set(m*c.dir[0], c.dir[1], c.dir[2]); M.face.set(m*c.face[0], c.face[1], c.face[2]);
  salvaMovenze(rig);
  rig.group.updateMatrixWorld(true);
  return true;
}
function poseLeg(rig, side, foot, rest, k, dt){
  if (!foot) return;
  readPart(rig, foot, _F, null);
  // spostamento del piede dal suo riposo (nel sistema del modello la x del riposo segue il lato)
  const rx = rig.mirrored ? -rest[0] : rest[0];
  const Pr = rig.profile, M = rig.footLiftMax, lift = Math.max(0, _F.y - rest[1] - FOOT_LIFT_DEAD)*Pr.footLiftGain*k;
  // B86 (generico, passi piantati della persona: rig.passi): il passo del motore tale e quale, così il piede a terra resta
  // fermo sul campo (con footGain sarebbe più lungo del dovuto)
  const fg = rig.passi && Pr.knees ? k : Pr.footGain*k;
  _F.set((_F.x - rx)*fg, M*Math.tanh(lift/M), (_F.z - rest[2])*fg).add(side.sole);
  // il piede insegue il suo bersaglio a velocità limitata: quando il tennista cambia passo di colpo (cambio di
  // direzione, punto nuovo) la gamba della mascotte non scatta, e il passo normale non si accorcia. Senza tempo
  // (scene ferme, prove) ci va subito.
  if (side.footSet && dt > 0 && dt <= 0.25){
    _d.subVectors(_F, side.foot);
    const l = _d.length(), m = FOOT_SPEED*rig.u*dt*(rig.passi && rig.profile.knees ? 3 : 1);   // B86: passi piantati più rapidi
    if (l > m) side.foot.addScaledVector(_d, m/l); else side.foot.copy(_F);
  } else { side.foot.copy(_F); side.footSet = true; }
  if (rig.profile.knees) legKnee(rig, side); else legTo(rig, side);
}
// B73 · Di quanto alzare il piede inclinato (unità del modello): come prima FOOT_EDGE per unità di inclinazione (il passo
// non cambia), e di più quando non basta perché il punto più basso del piede non scenda sotto quello a riposo (il campo,
// con il piede a terra: punta o tallone, nella corsa veloce in avanti e con i piedi larghi dei colpi). qt: inclinazione
// della gamba (dal «giù» di riposo); senza la pelle, solo FOOT_EDGE
const _qt = new THREE.Quaternion(), _up = new THREE.Vector3();
export function footRaise(side, qt){
  const edge = FOOT_EDGE*Math.sqrt(Math.max(0, 1 - _up.copy(DOWN).applyQuaternion(qt).y**2)), S = side.support;
  if (!S) return edge;
  // quota di un punto del piede dopo l'inclinazione, rispetto al centro della pianta: il punto per il «su» riportato indietro
  _up.copy(UP).applyQuaternion(_qi.copy(qt).invert());
  const P = S.pts;
  let low = Infinity;
  for (let i = 0; i < P.length; i += 3){ const y = P[i]*_up.x + P[i + 1]*_up.y + P[i + 2]*_up.z; if (y < low) low = y; }
  return Math.max(edge, S.rest - low - side.foot.y);
}
// Gamba verso il piede side.foot (sistema del modello)
function legTo(rig, side){
  // la coscia resta ferma con il bacino
  _pUp.copy(side.upleg.t).applyQuaternion(rig.hipsQ).add(rig.hipsP);
  _qUp.multiplyQuaternions(rig.hipsQ, side.upleg.q);
  _K.copy(side.leg.t).applyQuaternion(_qUp).add(_pUp);                               // attacco della gamba
  _d.subVectors(side.foot, _K);
  const len = _d.length();
  if (len < 1e-6) _d.copy(DOWN); else _d.multiplyScalar(1/len);
  // la gamba gira dal «giù» di riposo verso la pianta e scorre lungo il suo asse perché la pianta arrivi giusta
  // (solo una parte dell'inclinazione: gamba e piede sono un pezzo solo, e un piede molto inclinato punta nel campo;
  // quello che manca lo fa l'attacco della gamba, che scorre: è un peluche)
  _d.lerp(DOWN, 1 - LEG_TILT).normalize();
  _qt.setFromUnitVectors(DOWN, _d);
  _q.copy(_qt).multiply(side.leg.wq);
  _K.copy(side.foot).addScaledVector(_d, -side.legLen);
  // il piede inclinato si alza perché punta o tallone non scendano sotto il campo
  _K.y += footRaise(side, _qt);
  _qi.copy(_qUp).invert();
  side.leg.bone.quaternion.copy(_qi).multiply(_q);
  side.leg.bone.position.copy(_K.sub(_pUp).applyQuaternion(_qi));
}
// B85 · Gamba della persona verso la pianta side.foot: coscia (UpLeg) e stinco (Leg) come il braccio, a due ossa, con il
// ginocchio che va avanti (dove guarda il bacino); la caviglia sta ankleH sopra la pianta. Il piede (Foot) resta piatto
// e gira solo con il bacino intorno alla verticale. Se la pianta è troppo lontana la gamba resta quasi tesa e il piede
// si ferma un filo prima (non si allunga mai). Niente allocazioni.
const _H = new THREE.Vector3(), _A = new THREE.Vector3(), _fw = new THREE.Vector3(), _dk = new THREE.Vector3();
const _q0 = new THREE.Quaternion(), _q1 = new THREE.Quaternion(), _qT = new THREE.Quaternion(), _qS = new THREE.Quaternion(), _qy = new THREE.Quaternion();
function legKnee(rig, side){
  _q0.multiplyQuaternions(rig.hipsQ, side.upleg.q);                                   // coscia a riposo sul bacino di adesso
  _H.copy(side.upleg.t).applyQuaternion(rig.hipsQ).add(rig.hipsP);                    // anca
  _A.copy(side.foot); _A.y += side.ankleH;                                            // caviglia
  _ax.subVectors(_A, _H);
  let d = _ax.length();
  if (d < 1e-6){ _ax.copy(DOWN); d = 1e-6; } else _ax.multiplyScalar(1/d);
  const a = side.thighLen, b = side.shinLen;
  d = Math.min(Math.max(d, Math.abs(a - b) + 1e-4), (a + b)*0.9995);
  const x = (a*a - b*b + d*d)/(2*d), h = Math.sqrt(Math.max(0, a*a - x*x));
  // (B86 movenze: side.kneeDir, se c'è, dice dove va il ginocchio: tra dove guarda il bacino e dove punta il piede)
  if (side.kneeDir) _fw.copy(side.kneeDir); else _fw.set(0, 0, 1).applyQuaternion(rig.torsoQ);
  _fw.addScaledVector(_ax, -_fw.dot(_ax));
  if (_fw.lengthSq() < 1e-8) _fw.set(0, 0, 1).addScaledVector(_ax, -_ax.z);
  _fw.normalize();
  _E.copy(_H).addScaledVector(_ax, x).addScaledVector(_fw, h);                         // ginocchio
  // coscia: dal suo verso di adesso (a riposo sul bacino) a quello anca→ginocchio
  _dk.subVectors(_E, _H).normalize();
  _qT.setFromUnitVectors(_v.copy(side.thighLocal).applyQuaternion(_q0), _dk).multiply(_q0);
  side.upleg.bone.quaternion.copy(_qi.copy(rig.hipsQ).invert()).multiply(_qT);
  // stinco: dal suo verso (a riposo sulla coscia nuova) a quello ginocchio→caviglia
  _q1.multiplyQuaternions(_qT, side.leg.q);
  _dk.subVectors(_A, _E).normalize();
  _qS.setFromUnitVectors(_v.copy(side.shinLocal).applyQuaternion(_q1), _dk).multiply(_q1);
  side.leg.bone.quaternion.copy(_qi.copy(_qT).invert()).multiply(_qS);
  side.leg.bone.position.copy(side.leg.t);
  // piede piatto, girato come il bacino intorno alla verticale
  _fw.set(0, 0, 1).applyQuaternion(rig.torsoQ);
  // (B86 movenze: side.footYaw, se c'è, è il verso del piede piantato, che non gira col bacino; side.footPitch alza il tallone)
  _qy.setFromAxisAngle(UP, side.footYaw != null ? side.footYaw : Math.atan2(_fw.x, _fw.z));
  if (side.footPitch) _qy.multiply(_q2.setFromAxisAngle(_v.set(1, 0, 0), side.footPitch));
  _qy.multiply(side.ankle.wq);
  side.ankle.bone.quaternion.copy(_qi.copy(_qS).invert()).multiply(_qy);
}

const _S = new THREE.Vector3(), _T = new THREE.Vector3(), _E = new THREE.Vector3(), _ax = new THREE.Vector3(), _bend = new THREE.Vector3(), _pole = new THREE.Vector3();
const _qSh = new THREE.Quaternion(), _qArm = new THREE.Quaternion(), _qFore = new THREE.Quaternion();
// Secondo tempo, dopo keepRacketClear (che può aver spostato la mano della racchetta): le braccia.
export function poseMascotArms(rig, actor, dt){
  const P = actor.parts;
  if (!P) return false;
  const handA = P.handR, handB = P.handL;                 // A: lato della racchetta nel motore (x < 0)
  if (handA) handA.updateWorldMatrix(true, false);
  if (handB) handB.updateWorldMatrix(true, false);
  const sideA = rig.mirrored ? rig.left : rig.right, sideB = rig.mirrored ? rig.right : rig.left;
  // B40: nell'applauso di fine partita la mano libera va dove va quella del tennista (sulle corde), senza le regole
  // del riposo e della faccia
  const clap = !!actor.rig?.reaction?.active && actor.rig.reaction.type === 'clap';
  if (rig.profile.strokes && sideA.fist && rig.stroke && poseStrokeArms(rig, actor, sideA, sideB, handB, dt, clap)) return true;
  if (!(sideA.fist && poseGripArm(rig, sideA, actor, dt))) poseArm(rig, sideA, handA, false, dt);
  if (rig.profile.twoHands) freeGrip(rig, actor, handB, dt, clap);
  poseArm(rig, sideB, handB, true, dt, clap);
  return true;
}
// B85 · Mano libera della persona sul cuore della racchetta (rig.freeGrip: punto nel modello e peso 0..1): nel rovescio
// (a due mani) e in attesa del colpo; libera quando il tennista la porta lontano dal suo riposo (lancio della palla,
// esultanza), quando corre forte e nell'applauso. Il peso va e viene in un decimo di secondo: niente scatti.
const _fg = new THREE.Vector3(), _fm = new THREE.Matrix4();
export const FREE_GRIP = Object.freeze({ backhand: 1, ready: 0.9, run: 2.6, far: 0.28, rate: 10 });
function freeGrip(rig, actor, hand, dt, clap){
  const rm = actor?.racketMesh;
  let want = 0;
  if (rm?.parent && hand && !clap){
    const swing = (actor.swingTimer || 0) > 0, type = actor.swingType;
    hand.updateWorldMatrix(true, false);
    readPart(rig, hand, _fg, null);
    const R = ENGINE_REST.handFree, far = Math.hypot(_fg.x - R[0]*(rig.mirrored ? -1 : 1)*(rig.left.sx), _fg.y - R[1], _fg.z - R[2]);
    const speed = actor.vel ? Math.hypot(actor.vel.x, actor.vel.z) : 0;
    if (swing && type === 'backhand') want = FREE_GRIP.backhand;
    else if (!swing && far < FREE_GRIP.far && speed < FREE_GRIP.run) want = FREE_GRIP.ready;
  }
  const g = rig.freeGrip || (rig.freeGrip = { p: new THREE.Vector3(), w: 0 });
  g.w = dt > 0 && dt <= 0.25 ? g.w + (want - g.w)*(1 - Math.exp(-dt*FREE_GRIP.rate)) : want;
  if (g.w > 1e-3 && rm?.parent){
    rm.updateWorldMatrix(true, false);
    _fm.copy(rig.group.matrixWorld).invert().multiply(rm.matrixWorld);
    g.p.set(0, RACKET_POINTS_THROAT, 0).applyMatrix4(_fm);                          // cuore della racchetta (gola)
  }
}
// B85.6 · Posa del colpo della persona: dalle pose chiave (natpf_persona_colpi.js) con il tempo del colpo del motore
// (racketKinematics: swingActive, swingElapsed/swingDuration). Fuori dai colpi: attesa, oppure, mentre il tennista lancia
// la palla (mano libera lontana dal suo riposo, nessun colpo), la posa del trofeo del servizio con la mano libera del
// motore. La posa che si vede (cur) insegue quella voluta in poche centinaia di secondo: niente scatti a inizio e fine.
const _qST = new THREE.Quaternion(), _sp = new THREE.Vector3();
export const STROKE_RATE = 28;          // 1/s
const IDLE_KEYS = Object.freeze([READY, READY]);
function personaStroke(rig, actor, dt){
  const st = rig.stroke || (rig.stroke = { pose: newPose(), cur: newPose(), set: false, l: 0, active: false, kind: null, toss: 0 });
  const rk = actor.racketKinematics, active = !!rk?.swingActive;
  st.active = active;
  if (active){
    st.kind = strokeKind(rk);
    st.l = Math.min(1, Math.max(0, ((rk.swingElapsed || 0) + (rk.natpfAnticipo || 0))/Math.max(1e-3, rk.swingDuration || 0.33)));   // (B86: natpfAnticipo solo nel generico)
    strokePose(STROKES[st.kind] || IDLE_KEYS, st.l, st.pose);
    st.toss = 0;
  } else {
    st.kind = null; st.l = 0;
    strokePose(IDLE_KEYS, 0, st.pose);
    // lancio della palla: la mano libera del tennista lontana dal suo riposo
    const hand = actor.parts?.handL;
    let toss = 0;
    if (hand){ hand.updateWorldMatrix(true, false); readPart(rig, hand, _sp, null); const R = ENGINE_REST.handFree; toss = Math.min(1, Math.max(0, (_sp.y - R[1] - 0.18)/0.35)); }
    st.toss = toss;
    if (toss > 0){
      const T = STROKES.serve[0], p = st.pose;
      for (const key of ['hand', 'dir', 'face']) for (let i = 0; i < 3; i++) p[key][i] += (T[key][i] - p[key][i])*toss;
      p.turn += (T.turn - p.turn)*toss; p.lean += (T.lean - p.lean)*toss; p.freeW *= 1 - toss;
    }
  }
  const c = st.cur, p = st.pose, a = st.set && dt > 0 && dt <= 0.25 ? 1 - Math.exp(-dt*STROKE_RATE) : 1;
  for (const key of ['hand', 'dir', 'face', 'free']) for (let i = 0; i < 3; i++) c[key][i] += (p[key][i] - c[key][i])*a;
  c.freeW += (p.freeW - c.freeW)*a; c.turn += (p.turn - c.turn)*a; c.lean += (p.lean - c.lean)*a;
  st.set = true;
  return st;
}
// Braccia della persona dalla posa del colpo. Mano della racchetta: centro del pugno dove dice la posa (vicino
// all'impatto dove lo mette il motore, perché la palla tocchi la racchetta), orientata come la racchetta della posa
// (manico lungo l'asse z dell'osso, piatto parallelo al palmo), braccio a due ossa fino al polso; poi la racchetta va
// nel pugno (segue la mano). Mano libera: dove dice la posa, sul cuore della racchetta (freeW) o, nel lancio, dove la
// mette il motore. Restituisce false se manca qualcosa (allora vale il modo di prima).
const _sH = new THREE.Vector3(), _sD = new THREE.Vector3(), _sF = new THREE.Vector3(), _sW = new THREE.Vector3(), _sB = new THREE.Vector3();
const _sx = new THREE.Vector3(), _sy = new THREE.Vector3(), _sz = new THREE.Vector3(), _sQ = new THREE.Quaternion(), _sQ2 = new THREE.Quaternion();
const _sM = new THREE.Matrix4(), _sR = new THREE.Matrix4(), _sQw = new THREE.Quaternion(), _sC = new THREE.Vector3(), _sT = new THREE.Vector3();
const _cvB = new THREE.Vector3(), _cvO = new THREE.Vector3(), _cvG = new THREE.Vector3(), _cvD = new THREE.Vector3();
function poseStrokeArms(rig, actor, side, other, handB, dt, clap){
  const rm = actor?.racketMesh, st = rig.stroke, c = st.cur, m = rig.mirrored ? -1 : 1, k = 1/rig.scale;
  if (!rm?.parent || !actor.racketPivot) return false;
  // bersaglio del pugno (radice → modello): vicino all'impatto quello del motore (perno della racchetta)
  _sH.set(c.hand[0], c.hand[1], c.hand[2]);
  if (st.active){ const w = contactWeight(st.l); if (w > 1e-3) _sH.lerp(actor.racketPivot.position, w); }
  _sH.set(m*_sH.x*k, _sH.y*k, _sH.z*k);
  _sD.set(m*c.dir[0], c.dir[1], c.dir[2]).normalize();
  // spalla
  _qSh.multiplyQuaternions(rig.spineQ, side.shoulder.q);
  _S.copy(side.shoulder.t).applyQuaternion(rig.spineQ).add(rig.spineP).add(_v.copy(side.arm.t).applyQuaternion(_qSh));
  // B86 movenze: il pugno dove lo mette la clip (rispetto alla spalla vera del modello); vicino all'impatto, come prima,
  // dove lo mette il motore
  const MV = rig.mov?.on ? rig.mov : null;
  // (B86 fluidità: con le movenze la presa del motore vicino all'impatto entra ed esce più piano: prima in ±0,025 s)
  // (audit per il lancio) con le movenze e il contatto visivo (Super Shot) le corde arrivano sulla palla lungo lo swing:
  // vedi mirataMovenze. Lì non servono né la presa del motore né la posa in linea presa di colpo all'impatto
  // (il servizio resta com'era: il punto del colpo dipende dal lancio e dal salto, natpf_contatto_visivo.js)
  // (audit per il lancio, §2: dal 05/12 anche il servizio, con il lancio disegnato e la mira del servizio di natpf_movenze.js)
  const mirata = !!MV && !MV.dueMani && contattoAttivo();
  const wC = st.active && !mirata ? (MV ? contattoMovenze(st.l) : contactWeight(st.l)) : 0;
  if (MV){
    _sH.copy(MV.fistA);
    if (wC > 1e-3) _sH.lerp(_v.set(m*actor.racketPivot.position.x*k, actor.racketPivot.position.y*k, actor.racketPivot.position.z*k), wC);
  }
  // appena lasciate le movenze (esultanza): pugno, palmo e racchetta passano dai loro bersagli a quelli del motore
  const wU = !MV && rig.mov?.wU > 1e-3 ? rig.mov.wU : 0;
  // B86 (generico, natpf_contatto_visivo.js): intorno all'impatto pugno e racchetta nella posa in linea verso il punto
  // d'impatto, con le spalle vere del modello (dritto: dalla spalla; rovescio: dal centro del petto) e il pugno alla
  // portata del braccio; cv.w è 0 nella fiera e fuori dai colpi
  const cv = actor.natpfContatto;
  // (B86 fluidità: con le movenze dopo l'impatto la posa in linea lascia il pugno più piano, CONTATTO.lento)
  if (MV && cv?.w > 1e-3) MV.cvAt = cv.at;
  const cw = !st.active || !cv || mirata ? 0 : MV && cv.at >= 0 && cv.at === MV.cvAt ? pesoContatto(st.l, cv.volee, true) : cv.w > 1e-3 ? cv.w : 0;
  // (B86 movenze: prima dello swing del motore il percorso della mano si sposta verso il punto in cui arriverà la palla)
  // (B86 fluidità: la mira pesa quanto manca alla posa in linea; prima entrava tutta di colpo quando cw arrivava a zero)
  if (MV && !mirata && MV.miraW > 1e-3 && cw < 1) _sH.addScaledVector(MV.miraDelta, MV.miraW*(1 - cw));
  const tiene = mirata ? mirataMovenze(rig, actor, side, MV, st, cv, m, k, dt) : 0;
  side.movW = mirata ? 1 : MV && !MV.dueMani ? Math.max(0, 1 - Math.max(cw, wC/0.85)) : wU && !rig.mov.dueMani ? wU : 0;
  if (cw){
    _cvB.set(m*cv.bl.x*k, cv.bl.y*k, cv.bl.z*k);
    const rs = (rm.scale?.y || 1.22)*k, Lg = RACKET_GRIP_Y*rs, R = (side.a + side.bw + side.fist.length())*rig.profile.armMaxStretch*0.97;
    if (cv.bl.x > 0.05){
      _qSh.multiplyQuaternions(rig.spineQ, other.shoulder.q);
      _cvO.copy(other.shoulder.t).applyQuaternion(rig.spineQ).add(rig.spineP).add(_v.copy(other.arm.t).applyQuaternion(_qSh)).add(_S).multiplyScalar(0.5);
      _cvO.add(_v.set(0, 0, 0.07*k).applyQuaternion(rig.spineQ));
      _qSh.multiplyQuaternions(rig.spineQ, side.shoulder.q);
    } else _cvO.copy(_S);
    posaInLinea(_S, _cvB, CONTATTO.center*rs, Lg, R, _cvG, _cvD, _cvO);
    _sH.lerp(_cvG.addScaledVector(_cvD, Lg), cw);
    _sD.lerp(_cvD, cw).normalize();
  }
  // (B86 fluidità: ultimo bersaglio delle movenze, mira e posa in linea comprese; appena lasciate, si parte da lì)
  if (MV){ MV.fistFin.copy(_sH); MV.dirFin.copy(_sD); }
  else if (wU){ _sH.lerp(rig.mov.fistFin, wU); _sD.lerp(rig.mov.dirFin, wU).normalize(); }
  _sF.set(m*c.face[0], c.face[1], c.face[2]);
  if (tiene > 0) _sF.lerp(MV.faceC, tiene);
  _sF.addScaledVector(_sD, -_sF.dot(_sD));
  if (_sF.lengthSq() < 1e-8) _sF.set(0, 0, 1).addScaledVector(_sD, -_sD.z);
  _sF.normalize();
  // mano: la presa più naturale per il polso (verso del palmo)
  rig.presaTieni = mirata && MV.cw > 0.35;
  const sg = bestFist(rig, side, _S, _sH, _sD, _sF, dt, true);
  rig.presaTieni = false;
  // racchetta nel pugno, orientata come la mano
  rig.group.updateMatrixWorld(true);
  const s = racketScale(actor), Hw = side.hand.bone.matrixWorld;
  _sQw.setFromRotationMatrix(_sR.extractRotation(Hw));
  _ry.set(0, 0, side.handleZ).applyQuaternion(_sQw).normalize();
  _rz.set(sg, 0, 0).applyQuaternion(_sQw).normalize();
  // B86 (generico): all'impatto il manico gira nel pugno verso la palla quanto il polso limitato non concede (fino a
  // 40–50° nel servizio e nei colpi alti), così il centro delle corde va sul punto d'impatto
  if (cw){
    _cvD.copy(_sD).transformDirection(rig.group.matrixWorld);
    _ry.lerp(_cvD, cw).normalize(); _rz.addScaledVector(_ry, -_rz.dot(_ry)).normalize();
  }
  // (audit per il lancio) swing mirato: con il peso della mira la racchetta prende il verso della clip (più MV.giro se il
  // braccio non arriva): entra piano prima del colpo, non di colpo all'impatto
  if (mirata && MV.giroW > 1e-3){
    _cvD.copy(_sD).applyQuaternion(_auQ.identity().slerp(MV.giro, MV.giroW)).transformDirection(rig.group.matrixWorld);
    _ry.lerp(_cvD, MV.giroW).normalize(); _rz.addScaledVector(_ry, -_rz.dot(_ry)).normalize();
  }
  // B98.8b (menu dello Stadio): a riposo la racchetta gira nel pugno fino a puntare verso terra, come all'impatto: il polso di
  // alcuni personaggi non arriva a quel verso e la racchetta restava di traverso
  const ru = MV?.rw || 0;
  if (ru > 1e-3){
    _cvD.copy(_sD).transformDirection(rig.group.matrixWorld);
    _ry.lerp(_cvD, ru*ru*(3 - 2*ru)).normalize(); _rz.addScaledVector(_ry, -_rz.dot(_ry)).normalize();
  }
  _rx.crossVectors(_ry, _rz); if (rig.mirrored) _rx.negate();
  _sC.copy(side.fist).applyMatrix4(Hw);
  _mR.makeBasis(_rx.multiplyScalar(s), _ry.multiplyScalar(s), _rz.multiplyScalar(s));
  _mR.setPosition(_sC.x - _ry.x*RACKET_GRIP_Y, _sC.y - _ry.y*RACKET_GRIP_Y, _sC.z - _ry.z*RACKET_GRIP_Y);
  placeRacket(actor, _mR);
  // mano libera
  // (appena lasciate le movenze anche la presa della mano libera passa piano a quella del motore)
  // (B94, generico: con la palla nella mano del lancio la mano libera lascia la racchetta)
  const ML = actor.natpfManoLancio, wl = clap ? 0 : ML?.w || 0;
  const w = (clap ? 0 : MV || !wU ? c.freeW : c.freeW + (rig.mov.liberaFin - c.freeW)*wU)*(1 - wl);
  if (MV) MV.liberaFin = c.freeW;
  _T.set(m*c.free[0]*k, c.free[1]*k, c.free[2]*k);
  if (MV) _T.copy(MV.palmB); else if (wU) _T.lerp(rig.mov.palmB, wU);
  if (st.toss > 0 && handB){ readPart(rig, handB, _sT, null); _T.lerp(_sT.multiplyScalar(k), st.toss); }
  // B94 (generico, natpf_lancio_mano.js): mano del lancio (bersaglio nel mondo → sistema del modello)
  if (wl > 1e-3 && rig.group){ rig.group.updateWorldMatrix(true, false); _sT.copy(ML.p); rig.group.worldToLocal(_sT); _T.lerp(_sT, wl); }
  if (clap && handB){ readPart(rig, handB, _T, null); _T.multiplyScalar(k); }
  if (w > 1e-3){
    rm.updateWorldMatrix(true, false);
    _sM.copy(rig.group.matrixWorld).invert().multiply(rm.matrixWorld);
    _sT.set(0, RACKET_POINTS_THROAT, 0).applyMatrix4(_sM);
    _T.lerp(_sT, w);
  }
  if (w < 1e-3){ armToPalm(rig, other, true, dt); return true; }
  // mano libera che stringe la racchetta: stessa presa della mano della racchetta (manico e piatto); polso dove serve
  // perché il pugno stia sul bersaglio, braccio fino al polso; l'orientamento si sfuma con quello di riposo (freeW)
  _qSh.multiplyQuaternions(rig.spineQ, other.shoulder.q);
  _S.copy(other.shoulder.t).applyQuaternion(rig.spineQ).add(rig.spineP).add(_v.copy(other.arm.t).applyQuaternion(_qSh));
  // racchetta: verso e piatto come li ha davvero adesso (segue la mano della racchetta)
  _sD.set(0, 1, 0).transformDirection(_sM); _sF.set(0, 0, 1).transformDirection(_sM);
  bestFist(rig, other, _S, _T, _sD, _sF, dt, false);
  if (w < 1) other.hand.bone.quaternion.slerp(other.hand.q, 1 - w);
  other.palm.copy(_T);
  return true;
}
// Audit per il lancio (04/12/2026, docs/audit-lancio/rilievi/movenze.md §1 e §5) · LE CORDE ARRIVANO SULLA PALLA LUNGO LO SWING.
// Solo con le movenze e il contatto visivo (Super Shot), non nel servizio. Prima la mano seguiva la clip fino al colpo e nel
// fotogramma del colpo pugno e racchetta saltavano nella posa in linea verso la palla (0,4–0,75 m in un fotogramma), con il
// manico che girava nel pugno di 70–110° in 3–4 fotogrammi, perché il polso del modello non arriva a quella posa. Ora:
//   · la posa dell'impatto è quella della clip nell'istante del colpo (MV.fistC, dirC, faceC), non più la posa in linea;
//   · si cerca di quanto spostare il polso (MV.corr) perché in quella posa, con il verso della racchetta della clip, il
//     centro delle corde stia sulla palla: tre o quattro prove del braccio per fotogramma, dalla correzione del fotogramma
//     prima. Se il braccio non arriva, il manico punta verso la palla di quanto manca;
//   · quello spostamento si somma a tutto il percorso della mano con il peso della mira (da 0,2 s prima dell'arrivo previsto):
//     lo swing resta quello della clip, al suo tempo, e passa per la palla nell'istante giusto, senza fermarsi né saltare;
//   · con lo stesso peso la racchetta prende il verso della clip (il polso del modello, WRIST, non ci arriva: quello che
//     manca lo fa il manico nel pugno, ma entrando piano prima del colpo, non di colpo all'impatto); se il braccio non
//     arriva, il manico gira ancora di quanto manca verso la palla (MV.giro);
//   · dopo il colpo la posa dell'impatto tiene quanto teneva la posa in linea (pesoContatto), poi lo swing prosegue;
//   · colpo non atteso (gesto del telefono fuori tempo): tutto questo entra in CONTATTO_MOV.entra s, circa 3 fotogrammi,
//     quelli in cui il motore tiene ferma la palla sul colpo (swing_vfx, hit-stop).
// Restituisce quanto tiene la posa dell'impatto (per il piatto). Scrive _sH e _sD (bersagli del polso e del manico).
// entra: secondi per raggiungere una correzione cambiata di colpo; vicina: di quanto deve cambiare (m) per dirla «di colpo»;
// palla: quanto in fretta si passa dalla palla prevista a quella del colpo (1/s); braccio: quota della portata del braccio
// usata; prove: tentativi del braccio per fotogramma; giroMax: giro del manico verso la palla, al più (rad);
// presa: vicino al colpo la presa cambia solo se l'altra è meglio di tanto (m del modello; di solito 0,06: bestFist)
// braccioServizio: la stessa quota nel servizio (audit per il lancio, §2)
export const CONTATTO_MOV = Object.freeze({ entra: 0.045, vicina: 0.1, palla: 90, braccio: 0.95, braccioServizio: 0.99, prove: 3, giroMax: 1.3, presa: 0.15 });
const _auB = new THREE.Vector3(), _auP = new THREE.Vector3(), _auT = new THREE.Vector3(), _auG = new THREE.Vector3(), _auF = new THREE.Vector3(), _auV = new THREE.Vector3(), _auW = new THREE.Vector3();
const _auQ = new THREE.Quaternion(), _auH = new THREE.Quaternion();
function mirataMovenze(rig, actor, side, MV, st, cv, m, k, dt){
  const okDt = dt > 0 && dt <= 0.25, legato = st.active && !!cv && cv.at >= 0 && cv.at === MV.cvAt;
  const tieneV = legato ? pesoContatto(st.l, cv.volee, true) : 0, wV = legato ? Math.max(tieneV, MV.miraW) : MV.miraW;
  MV.cw = !okDt ? wV : wV > MV.cw ? Math.min(wV, MV.cw + dt/CONTATTO_MOV.entra) : wV;
  const W = MV.cw, primo = !MV.pBok;
  MV.giroW = 0;
  if (!(W > 1e-3)){ MV.pBok = false; MV.corr.set(0, 0, 0); MV.corrS.set(0, 0, 0); MV.giro.identity(); MV.recT = 0; MV.tn = 0; return 0; }
  // palla: quella del colpo (dove il motore l'ha fatta ripartire) o quella prevista; il passaggio dall'una all'altra è morbido
  if (legato) _auB.set(m*cv.bl.x*k, cv.bl.y*k, cv.bl.z*k); else _auB.copy(MV.miraB);
  if (primo || !okDt) MV.pB.copy(_auB); else MV.pB.lerp(_auB, 1 - Math.exp(-dt*CONTATTO_MOV.palla));
  MV.pBok = true;
  // mano della posa dell'impatto, con la presa di adesso; il pugno deve stare sul manico della racchetta che ha le corde sulla palla
  // (servizio: braccio quasi teso, gomito sui 165–170° come nel servizio vero; negli altri colpi resta piegato)
  const servizio = st.kind === 'serve' || actor.natpfMov?.lato === 'servizio';
  const rs = (actor.racketMesh.scale?.y || 1.22)*k, ell = (CONTATTO.center - RACKET_GRIP_Y)*rs, Rw = (side.a + side.bw)*(servizio ? CONTATTO_MOV.braccioServizio : CONTATTO_MOV.braccio);
  _auF.copy(MV.faceC).addScaledVector(MV.dirC, -MV.faceC.dot(MV.dirC));
  if (_auF.lengthSq() < 1e-8) _auF.set(0, 0, 1).addScaledVector(MV.dirC, -MV.dirC.z);
  _auF.normalize();
  _sz.copy(MV.dirC).multiplyScalar(side.handleZ); _sx.copy(_auF).multiplyScalar(side.presaMov === 2 ? -1 : 1); _sy.crossVectors(_sz, _sx);
  _auH.setFromRotationMatrix(_sM.makeBasis(_sx, _sy, _sz));
  _auT.copy(MV.pB).addScaledVector(MV.dirC, -ell);
  const movW = side.movW; side.movW = 1;
  for (let i = 0; i <= CONTATTO_MOV.prove; i++){
    _auP.copy(MV.fistC).add(MV.corr);
    // (il polso resta alla portata del braccio senza tenderlo: il gomito non si blocca dritto)
    _auV.subVectors(_auP, _S); const d = _auV.length(), fuori = d > Rw;
    if (fuori){ _auP.copy(_S).addScaledVector(_auV, Rw/d); MV.corr.subVectors(_auP, MV.fistC); }
    solveFist(rig, side, _S, _auP, _auH, 0);
    _gq.copy(_qArm).multiply(side.fore.bone.quaternion).multiply(side.hand.bone.quaternion);
    _auG.copy(side.fist).applyQuaternion(_gq).add(side.wrist);
    if (i === CONTATTO_MOV.prove) break;
    // (braccio corto: il pugno va dove, puntando il manico verso la palla, le corde ci arrivano)
    if (fuori) _auT.copy(MV.pB).addScaledVector(_auW.subVectors(_auG, MV.pB).normalize(), ell);
    MV.corr.add(_auW.subVectors(_auT, _auG));
  }
  side.movW = movW;
  // colpo non atteso (la clip salta all'impatto, la palla del colpo non è dove si mirava): la correzione cambia di colpo. La
  // mano la raggiunge in CONTATTO_MOV.entra s, non in un fotogramma; quando cambia poco (colpo atteso) la segue subito
  let segue = 1;
  if (primo || !okDt) MV.recT = 0;
  else {
    if (!(MV.recT > 0) && MV.corrS.distanceToSquared(MV.corr) > (CONTATTO_MOV.vicina*k)**2) MV.recT = CONTATTO_MOV.entra;
    if (MV.recT > 0){ segue = Math.min(1, dt/MV.recT); MV.recT -= dt; }
  }
  MV.corrS.lerp(MV.corr, segue);
  // ... e intanto anche la posa dell'impatto prende la mano piano
  MV.tn = MV.recT > 0 && tieneV > (MV.tn || 0) ? Math.min(tieneV, (MV.tn || 0) + dt/CONTATTO_MOV.entra) : tieneV;
  const tiene = Math.min(MV.tn, W);
  // quello che manca (braccio corto): il manico gira ancora verso la palla, al più giroMax
  _auW.subVectors(MV.pB, _auG).normalize();
  const ang = MV.dirC.angleTo(_auW);
  if (ang > 1e-4){ _auH.setFromUnitVectors(MV.dirC, _auW); if (ang > CONTATTO_MOV.giroMax) _auH.slerp(_auQ.identity(), 1 - CONTATTO_MOV.giroMax/ang); } else _auH.identity();
  MV.giro.slerp(_auH, segue);
  MV.giroW = W;
  // bersagli: il percorso della clip spostato; intorno al colpo tenuto sulla posa dell'impatto
  _sH.copy(MV.fistA).lerp(MV.fistC, tiene).addScaledVector(MV.corrS, W);
  _auV.subVectors(_sH, _S); const d = _auV.length();
  if (d > Rw) _sH.copy(_S).addScaledVector(_auV, Rw/d);
  if (tiene > 0) _sD.lerp(MV.dirC, tiene).normalize();
  return tiene;
}
// Braccio a due ossa dalla spalla S al polso W con la mano orientata come Q (sistema del modello), gomito come poseArm
function solveArmTo(rig, side, S, W, Q, dt){
  _ax.subVectors(W, S);
  let d = _ax.length();
  if (d < 1e-6){ _ax.set(side.sx, 0, 0); d = 1e-6; } else _ax.multiplyScalar(1/d);
  const a0 = side.a, b0 = side.bw, full = a0 + b0, near = 1.3*Math.abs(a0 - b0);
  const stretch = d > full*ARM_REACH ? Math.min(rig.profile.armMaxStretch, d/(full*ARM_REACH)) : d < near ? Math.max(0.2, d/near) : 1;
  side.stretch = stretch;
  const A = a0*stretch, Bl = b0*stretch, dd = Math.min(Math.max(d, Math.abs(A - Bl) + 1e-4), A + Bl);
  const x = (A*A - Bl*Bl + dd*dd)/(2*dd), h = Math.sqrt(Math.max(0, A*A - x*x));
  bendDir(_bend, _ax, side, rig.torsoQ, dt);
  _pole.crossVectors(_ax, _bend);
  _E.copy(S).addScaledVector(_ax, x).addScaledVector(_bend, h);
  side.elbow.copy(_E);
  _qArm.setFromRotationMatrix(basis(_b0, _u.subVectors(_E, S), _pole)).multiply(side.armFrom);
  side.arm.bone.quaternion.copy(_qi.copy(_qSh).invert()).multiply(_qArm);
  _T.copy(_E).addScaledVector(_u.subVectors(W, _E).normalize(), Bl);
  _qFore.setFromRotationMatrix(basis(_b1, _u.subVectors(_T, _E), _pole)).multiply(side.foreFromW);
  side.fore.bone.quaternion.copy(_qi.copy(_qArm).invert()).multiply(_qFore);
  side.fore.bone.position.copy(side.fore.t).multiplyScalar(stretch);
  side.hand.bone.position.copy(side.hand.t).multiplyScalar(stretch);
  side.hand.bone.quaternion.copy(_qi.copy(_qFore).invert()).multiply(Q);
  if (rig.profile.wrist) limitWrist(rig, side);
  side.wrist.copy(_T); side.handQ.copy(Q);
}
// Pugno (centro: side.fist) sul punto P con la mano orientata come Q: polso, braccio; con il polso limitato la mano non
// arriva sempre a Q, quindi una seconda passata rifà il polso con l'orientamento che la mano ha davvero
const _gq = new THREE.Quaternion(), _gw = new THREE.Vector3();
// (B86 movenze: side.movW, tra 0 e 1, dice quanto P è il POLSO invece del centro del pugno: la clip dà il polso del
// riferimento, così il gomito resta piegato come il suo; all'impatto torna 0 e il pugno va sul punto esatto)
function solveFist(rig, side, S, P, Q, dt){
  const fw = 1 - (side.movW || 0);
  _gw.copy(side.fist).applyQuaternion(Q).multiplyScalar(fw); _gw.subVectors(P, _gw);
  solveArmTo(rig, side, S, _gw, Q, dt);
  if (!rig.profile.wrist) return;
  _gq.copy(_qArm).multiply(side.fore.bone.quaternion).multiply(side.hand.bone.quaternion);   // mano nel modello
  _gw.copy(side.fist).applyQuaternion(_gq).multiplyScalar(fw); _gw.subVectors(P, _gw);
  solveArmTo(rig, side, S, _gw, _gq.clone(), 0);
}
// Errore del pugno dopo solveFist (metri del modello): dove è finito il centro del pugno rispetto a P
function fistError(side, P, Q = null){
  _gq.copy(_qArm).multiply(side.fore.bone.quaternion).multiply(side.hand.bone.quaternion);
  const mw = side.movW || 0, d = _gw.copy(side.fist).applyQuaternion(_gq).multiplyScalar(1 - mw).add(side.wrist).distanceTo(P);
  // (B86 movenze: con il polso come bersaglio le prese arrivano tutte: vince quella che il polso limitato regge meglio)
  return mw > 0 && Q ? d + mw*0.08*2*Math.acos(Math.min(1, Math.abs(_gq.dot(Q)))) : d;
}
// Presa sul manico (verso D, piatto F) con la scelta più naturale per il polso: tra i versi possibili (manico e palmo)
// quello con il pugno più vicino a P; con sola = true il verso del manico resta quello di riposo (mano della racchetta:
// la testa sta dal lato dell'indice)
const _cQ = new THREE.Quaternion(), _cB = new THREE.Quaternion(), _cP = new THREE.Vector3();
function bestFist(rig, side, S, P, D, F, dt, sola){
  let best = Infinity, sg = 1, pick = 0;
  _cP.copy(P);
  // (B86 fluidità, solo con le movenze: la presa cambia solo se l'altra è meglio di 6 cm; prima, a errori quasi uguali, la
  // presa saltava da un fotogramma all'altro e la racchetta girava di colpo intorno al pugno)
  const mov = !!rig.mov && (rig.mov.on || rig.mov.wU > 1e-3), prima = mov ? side.presaMov | 0 : 0, isteresi = 0.06/rig.scale;
  let n = 0;
  for (const hz of sola ? [side.handleZ] : [side.handleZ, -side.handleZ]) for (const g of [1, -1]){
    n++;
    _sz.copy(D).multiplyScalar(hz); _sx.copy(F).multiplyScalar(g); _sy.crossVectors(_sz, _sx);
    _cQ.setFromRotationMatrix(_sM.makeBasis(_sx, _sy, _sz));
    solveFist(rig, side, S, _cP, _cQ, 0);
    // (audit per il lancio: nello swing mirato, rig.presaTieni, la presa cambia solo se l'altra è meglio di CONTATTO_MOV.presa:
    // prima a ridosso del colpo passava da una all'altra e la mano girava intorno al manico. Non «mai»: tenuta a ogni costo
    // restava quella sbagliata e a swing finito la racchetta scattava per tornare all'altra)
    const e = fistError(side, _cP, _cQ) + (prima && prima !== n ? (rig.presaTieni ? CONTATTO_MOV.presa/rig.scale : isteresi) : 0);
    if (e < best - 1e-6){ best = e; sg = g*hz*side.handleZ; _cB.copy(_cQ); pick = n; }
  }
  // (... e quando cambia lo stesso, la mano passa dall'orientamento di prima a quello nuovo in CAMBIO_PRESA s)
  if (mov){
    if (!side.qMov){ side.qMov = new THREE.Quaternion(); side.qDa = new THREE.Quaternion(); side.cambioT = 9; }
    if (prima && pick !== prima && side.qMovOk){ side.qDa.copy(side.qMov); side.cambioT = 0; }
    if (side.cambioT < CAMBIO_PRESA){ const u = side.cambioT/CAMBIO_PRESA; _cQ.copy(side.qDa).slerp(_cB, u*u*(3 - 2*u)); _cB.copy(_cQ); side.cambioT += dt > 0 && dt <= 0.25 ? dt : CAMBIO_PRESA; }
    side.qMov.copy(_cB); side.qMovOk = true;
  } else side.qMovOk = false;
  side.presaMov = mov ? pick : 0;
  rig.twScrivi = true; solveFist(rig, side, S, _cP, _cB, dt); rig.twScrivi = false;
  return sg;
}
const CAMBIO_PRESA = 0.25;
// B85.7 · Polso di una persona (richiesta dell'utente del 25/11: «la rotazione del polso mi sembra ancora innaturale»).
// La mano voluta, rispetto all'avambraccio, si divide in rotazione intorno all'asse delle dita (pronazione e supinazione:
// la fa l'avambraccio, fino a WRIST.twist) e piegatura del polso, limitata a un'ellisse: verso il palmo e il dorso fino a
// WRIST.flex, di lato fino a WRIST.side. La racchetta segue la mano, quindi prende l'orientamento che ne risulta.
export const WRIST = Object.freeze({ twist: 1.75, flex: 1.4, side: 0.6 });     // radianti (100°, 80°, 35°)
const _wq = new THREE.Quaternion(), _wt = new THREE.Quaternion(), _ws = new THREE.Quaternion(), _wf = new THREE.Quaternion(), _wa = new THREE.Vector3();
const Y_AXIS = new THREE.Vector3(0, 1, 0);
function limitWrist(rig, side){
  const hb = side.hand.bone;
  _wq.copy(side.hand.q).invert().multiply(hb.quaternion);                         // dal riposo del polso alla mano voluta
  if (_wq.w < 0){ _wq.x = -_wq.x; _wq.y = -_wq.y; _wq.z = -_wq.z; _wq.w = -_wq.w; }
  // rotazione intorno all'asse dell'avambraccio (portato nel sistema della mano a riposo) e resto (piegatura): q = twist·swing
  _wa.copy(side.hand.t).normalize().applyQuaternion(_wf.copy(side.hand.q).invert());
  const pr = _wq.x*_wa.x + _wq.y*_wa.y + _wq.z*_wa.z, tl = Math.hypot(pr, _wq.w);
  if (tl < 1e-9) _wt.identity(); else _wt.set(_wa.x*pr/tl, _wa.y*pr/tl, _wa.z*pr/tl, _wq.w/tl);
  _ws.copy(_wt).invert().multiply(_wq);
  let tw = 2*Math.atan2(pr, _wq.w); if (tw > Math.PI) tw -= 2*Math.PI; if (tw < -Math.PI) tw += 2*Math.PI;
  // (B86 fluidità, solo con le movenze: oltre il limite il polso resta dalla parte da cui arriva; prima, quando la rotazione
  // voluta passava da +180° a −180°, il limite saltava da +100° a −100° e la racchetta girava di colpo intorno al pugno)
  // e il limite è morbido (si avvicina senza spigolo)
  if (rig.mov?.on){
    if (side.twMov != null){
      while (tw - side.twMov > Math.PI) tw -= 2*Math.PI; while (tw - side.twMov < -Math.PI) tw += 2*Math.PI;
      // (vicino alla torsione impossibile la scomposizione salta: al più 0,3 rad per fotogramma, circa 18 rad/s)
      tw = side.twMov + Math.max(-0.3, Math.min(0.3, tw - side.twMov));
    }
    if (rig.twScrivi) side.twMov = Math.max(-WRIST.twist - 1.2, Math.min(WRIST.twist + 1.2, tw));   // (solo la soluzione scelta, non le prove delle prese)
    tw = WRIST.twist*Math.tanh(tw/WRIST.twist);
  } else { if (rig.twScrivi) side.twMov = null; tw = Math.max(-WRIST.twist, Math.min(WRIST.twist, tw)); }
  // piegatura: asse nel piano x–z dell'osso; verso il palmo/dorso è intorno a z, di lato intorno a x
  if (_ws.w < 0){ _ws.x = -_ws.x; _ws.y = -_ws.y; _ws.z = -_ws.z; _ws.w = -_ws.w; }
  const sn = Math.hypot(_ws.x, _ws.y, _ws.z);
  if (sn > 1e-9){
    const ang = 2*Math.atan2(sn, _ws.w), ax = _ws.x/sn, az = _ws.z/sn;
    const max = 1/Math.sqrt((ax/WRIST.side)**2 + (az/WRIST.flex)**2);
    if (ang > max) _ws.setFromAxisAngle(_wa.set(_ws.x, _ws.y, _ws.z).normalize(), max);
  }
  // la rotazione intorno all'asse la fa l'avambraccio (asse dal gomito al polso: il polso resta dov'è)
  _wf.setFromAxisAngle(_wa.copy(side.hand.t).normalize(), tw);
  side.fore.bone.quaternion.multiply(_wf);
  hb.quaternion.copy(side.hand.q).multiply(_ws);
}
// B85 · Mano della racchetta della persona: il manico passa nel pugno. La mano prende l'orientamento della racchetta (manico
// lungo l'asse z dell'osso, piatto parallelo al palmo, che è sull'asse x), il polso va dove serve perché il punto del
// manico RACKET_GRIP_Y stia al centro del pugno, il braccio a due ossa arriva al polso (gomito come in poseArm). Se il
// braccio non ci arriva (non si allunga oltre il profilo) la racchetta si sposta quel poco che serve verso il pugno: è
// solo il disegno (il motore la rimette a posto al fotogramma dopo; fisica e impatto non c'entrano).
const _kM = new THREE.Matrix4(), _kP = new THREE.Vector3(), _kH = new THREE.Vector3(), _kF = new THREE.Vector3(), _kW = new THREE.Vector3(), _kB = new THREE.Vector3();
const _kx = new THREE.Vector3(), _ky = new THREE.Vector3(), _kz = new THREE.Vector3(), _kQ = new THREE.Quaternion(), _kQ2 = new THREE.Quaternion(), _kMB = new THREE.Matrix4();
function poseGripArm(rig, side, actor, dt){
  const rm = actor?.racketMesh;
  if (!rm?.parent) return false;
  rm.updateWorldMatrix(true, false); rig.group.updateWorldMatrix(true, false);
  _kM.copy(rig.group.matrixWorld).invert().multiply(rm.matrixWorld);                 // racchetta nel sistema del modello
  _kP.set(0, RACKET_GRIP_Y, 0).applyMatrix4(_kM);                                    // punto del manico nel pugno
  _kH.set(0, 1, 0).transformDirection(_kM);                                          // verso del manico (verso la testa)
  _kF.set(0, 0, 1).transformDirection(_kM); _kF.addScaledVector(_kH, -_kF.dot(_kH)).normalize();   // normale del piatto
  // spalla (come poseArm)
  _qSh.multiplyQuaternions(rig.spineQ, side.shoulder.q);
  _S.copy(side.shoulder.t).applyQuaternion(rig.spineQ).add(rig.spineP).add(_v.copy(side.arm.t).applyQuaternion(_qSh));
  // mano: z = manico (col segno di riposo), x = palmo (verso il piatto, dei due quello col polso più vicino alla spalla)
  let best = Infinity;
  for (const sg of [1, -1]){
    _kz.copy(_kH).multiplyScalar(side.handleZ); _kx.copy(_kF).multiplyScalar(sg); _ky.crossVectors(_kz, _kx);
    _kQ2.setFromRotationMatrix(_kMB.makeBasis(_kx, _ky, _kz));
    _kB.copy(side.fist).applyQuaternion(_kQ2); _kB.subVectors(_kP, _kB);
    const d = _kB.distanceTo(_S);
    if (d < best){ best = d; _kQ.copy(_kQ2); _kW.copy(_kB); }
  }
  // braccio a due ossa fino al polso
  _ax.subVectors(_kW, _S);
  let d = _ax.length();
  if (d < 1e-6){ _ax.set(side.sx, 0, 0); d = 1e-6; } else _ax.multiplyScalar(1/d);
  const a0 = side.a, b0 = side.bw, full = a0 + b0, near = 1.3*Math.abs(a0 - b0);
  const stretch = d > full*ARM_REACH ? Math.min(rig.profile.armMaxStretch, d/(full*ARM_REACH)) : d < near ? Math.max(0.2, d/near) : 1;
  side.stretch = stretch;
  const A = a0*stretch, Bl = b0*stretch, dd = Math.min(Math.max(d, Math.abs(A - Bl) + 1e-4), A + Bl);
  const x = (A*A - Bl*Bl + dd*dd)/(2*dd), h = Math.sqrt(Math.max(0, A*A - x*x));
  bendDir(_bend, _ax, side, rig.torsoQ, dt);
  _pole.crossVectors(_ax, _bend);
  _E.copy(_S).addScaledVector(_ax, x).addScaledVector(_bend, h);
  side.elbow.copy(_E);
  _qArm.setFromRotationMatrix(basis(_b0, _u.subVectors(_E, _S), _pole)).multiply(side.armFrom);
  side.arm.bone.quaternion.copy(_qi.copy(_qSh).invert()).multiply(_qArm);
  // polso raggiunto (o il più vicino possibile)
  _T.copy(_E).addScaledVector(_u.subVectors(_kW, _E).normalize(), Bl);
  _qFore.setFromRotationMatrix(basis(_b1, _u.subVectors(_T, _E), _pole)).multiply(side.foreFromW);
  side.fore.bone.quaternion.copy(_qi.copy(_qArm).invert()).multiply(_qFore);
  side.fore.bone.position.copy(side.fore.t).multiplyScalar(stretch);
  side.hand.bone.position.copy(side.hand.t).multiplyScalar(stretch);
  side.hand.bone.quaternion.copy(_qi.copy(_qFore).invert()).multiply(_kQ);
  side.palm.copy(_kP); side.wrist.copy(_T); side.handQ.copy(_kQ);
  // racchetta dove sta il pugno, se il polso non ci è arrivato (spostamento nel mondo)
  const miss = _T.distanceTo(_kW);
  if (miss > 1e-4){
    _kB.subVectors(_T, _kW).transformDirection(rig.group.matrixWorld).multiplyScalar(miss*Math.abs(rig.group.matrixWorld.getMaxScaleOnAxis()));
    rm.parent.updateWorldMatrix(true, false);
    _kMB.copy(rm.matrixWorld); _kMB.elements[12] += _kB.x; _kMB.elements[13] += _kB.y; _kMB.elements[14] += _kB.z;
    placeRacket(actor, _kMB);
  }
  return true;
}
function poseArm(rig, side, hand, free, dt, clap = false){
  if (!hand) return;
  const k = 1/rig.scale;
  readPart(rig, hand, _T, null);                                                     // dove va il palmo (metri)
  if (free){
    // mano libera: bassa a riposo, alla posizione vera quando la mano del tennista si allontana dal suo riposo
    const R = ENGINE_REST.handFree, dx = _T.x - R[0]*side.sx, dy = _T.y - R[1], dz = _T.z - R[2], high = _T.y;
    const far = Math.sqrt(dx*dx + dy*dy + dz*dz), t = clap ? 1 : Math.min(1, Math.max(0, (far - FREE_HAND_BLEND[0])/(FREE_HAND_BLEND[1] - FREE_HAND_BLEND[0]))), w = t*t*(3 - 2*t);
    const FR = rig.freeHandRest;
    _w.set(FR[0]*side.sx + dx*k, FR[1] + dy*k, FR[2] + dz*k);
    _T.multiplyScalar(k).lerp(_w, 1 - w);
    // davanti alla faccia: il tennista porta la mano libera avanti all'altezza della spalla (dritto, rovescio), che
    // nella mascotte è l'altezza degli occhi. Lì il palmo scende sotto il mento, davanti al petto; se il tennista
    // alza la mano sopra la testa (esultanza, lancio alto) resta dov'è. Tutto continuo: niente scatti.
    const H = rig.headShape, cx = rig.head.wp.x + H.cx + rig.hipsP.x - rig.hips.wp.x, cy = rig.head.wp.y + H.cy + rig.hipsP.y - rig.hips.wp.y, cz = rig.head.wp.z + (H.cz || 0) + rig.hipsP.z - rig.hips.wp.z;
    const chin = cy - H.ry - FREE_HAND_CHIN;
    if (_T.y > chin && !clap){
      const front = smooth(H.rx, 0.4*H.rx, Math.abs(_T.x - cx))*smooth(0, 0.5*H.rz, _T.z - cz), up = smooth(FREE_HAND_UP[0], FREE_HAND_UP[1], high);
      _T.y -= (_T.y - chin)*front*(1 - up);
    }
    // la mano libera insegue il suo bersaglio con un filo di ritardo: quando il tennista la sposta di colpo (inizio
    // di un colpo, lancio) la mascotte non scatta. Senza tempo (scene ferme, prove) ci va subito.
    if (side.freeSet && dt > 0 && dt <= 0.25) _T.copy(side.free.lerp(_T, 1 - Math.exp(-dt*FREE_HAND_RATE)));
    else { side.free.copy(_T); side.freeSet = true; }
    // fuori dalla testa (il suo centro segue il bacino)
    _T.y = Math.min(_T.y, cy + FREE_HAND_TOP*H.ry);
    const v = (_T.y - cy)/(H.ry + FREE_HAND_GAP);
    if (v > -1 && v < 1){
      const f = Math.sqrt(1 - v*v), ex = (H.rx + FREE_HAND_GAP)*f, ez = (H.rz + FREE_HAND_GAP)*f;
      let ox = _T.x - cx, oz = _T.z - cz;
      if (ox*side.sx < 0.02) ox = 0.02*side.sx;                                     // sempre dal suo lato
      const e = Math.sqrt((ox/ex)*(ox/ex) + (oz/ez)*(oz/ez));
      if (e < 1){ _T.x = cx + ox/e; _T.z = cz + oz/e; }
    }
    // B85 (persona): sul cuore della racchetta quando serve (freeGrip)
    const G = rig.freeGrip;
    if (G && G.w > 1e-3) _T.lerp(G.p, G.w);
  } else _T.multiplyScalar(k);
  armToPalm(rig, side, free, dt);
}
// Braccio a due ossa fino al palmo _T (sistema del modello): la coda di poseArm (B85: anche per i colpi delle persone)
function armToPalm(rig, side, free, dt){
  side.palm.copy(_T);
  // spalla: segue la schiena, resta a riposo
  _qSh.multiplyQuaternions(rig.spineQ, side.shoulder.q);
  _S.copy(side.shoulder.t).applyQuaternion(rig.spineQ).add(rig.spineP);
  _S.add(_v.copy(side.arm.t).applyQuaternion(_qSh));                                 // attacco del braccio
  // due ossa: braccio (a) e avambraccio fino al palmo (b); se il palmo è lontano si allungano insieme
  _ax.subVectors(_T, _S);
  let d = _ax.length();
  if (free && d < FREE_HAND_MIN_REACH*(side.a + side.b)){
    // mano libera addosso alla spalla: il verso del braccio cambierebbe di colpo; la si tiene un poco in fuori
    _T.addScaledVector(_w.set(0.8*side.sx, -0.5, 0.33), FREE_HAND_MIN_REACH*(side.a + side.b) - d);
    side.palm.copy(_T);
    _ax.subVectors(_T, _S); d = _ax.length();
  }
  if (d < 1e-6){ _ax.set(side.sx, 0, 0); d = 1e-6; } else _ax.multiplyScalar(1/d);
  const a0 = side.a, b0 = side.b, full = a0 + b0;
  // lontano: si allunga (mai del tutto teso: resta un filo di piega); troppo vicino alla spalla: si accorcia, così le
  // due ossa formano sempre un triangolo e il palmo arriva dove deve
  const near = 1.3*Math.abs(a0 - b0);
  const stretch = d > full*ARM_REACH ? Math.min(rig.profile.armMaxStretch, d/(full*ARM_REACH)) : d < near ? Math.max(0.2, d/near) : 1;
  side.stretch = stretch;
  const A = a0*stretch, Bl = b0*stretch, dd = Math.min(Math.max(d, Math.abs(A - Bl) + 1e-4), A + Bl);
  const x = (A*A - Bl*Bl + dd*dd)/(2*dd), h = Math.sqrt(Math.max(0, A*A - x*x));
  bendDir(_bend, _ax, side, rig.torsoQ, dt);
  _pole.crossVectors(_ax, _bend);                                                    // perno del gomito
  _E.copy(_S).addScaledVector(_ax, x).addScaledVector(_bend, h);
  side.elbow.copy(_E);
  // braccio: base «verso dell'osso + piega» di adesso per la rotazione di riposo riferita alla stessa base
  _qArm.setFromRotationMatrix(basis(_b0, _u.subVectors(_E, _S), _pole)).multiply(side.armFrom);
  side.arm.bone.quaternion.copy(_qi.copy(_qSh).invert()).multiply(_qArm);
  // avambraccio: verso il palmo (se la mano è oltre il tetto dell'allungamento punta comunque verso di lei)
  _qFore.setFromRotationMatrix(basis(_b1, _u.subVectors(_T, _E), _pole)).multiply(side.foreFrom);
  side.fore.bone.quaternion.copy(_qi.copy(_qArm).invert()).multiply(_qFore);
  side.fore.bone.position.copy(side.fore.t).multiplyScalar(stretch);
  // mano: a riposo sull'avambraccio; si allontana dal gomito quanto serve perché il palmo arrivi
  side.hand.bone.position.copy(side.hand.t).addScaledVector(side.gripDir, side.b*(stretch - 1));
}

// Misure per le prove (sistema della radice dell'attore, metri): palmo e pianta delle due parti, allungamento
const _o = new THREE.Vector3();
export function mascotRigProbe(rig, actor, out = {}){
  rig.group.updateMatrixWorld(true);
  const world = (bone, local) => _o.fromArray(local).applyMatrix4(bone.matrixWorld).clone();
  const sideA = rig.mirrored ? rig.left : rig.right, sideB = rig.mirrored ? rig.right : rig.left;
  out.racketHandBone = sideA.hand.bone.name;
  out.palmA = world(sideA.hand.bone, GRIP_LOCAL); out.palmB = world(sideB.hand.bone, GRIP_LOCAL);
  out.stretchA = sideA.stretch; out.stretchB = sideB.stretch;
  // pianta: il punto sotto l'attacco della gamba, nel sistema dell'osso della gamba a riposo
  const sole = side => { _inv.compose(side.leg.wp, side.leg.wq, _s.set(1, 1, 1)).invert(); return _o.copy(side.sole).applyMatrix4(_inv).applyMatrix4(side.leg.bone.matrixWorld).clone(); };
  out.soleA = sole(sideA); out.soleB = sole(sideB);
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// B67 · POSE DELLA CARD DI FINE PARTITA (mascotte 3D; i movimenti sono in natpf_card_moves.js, docs/b67/pose-mascotte.md).
// Nella fotografia della card il corpo della mascotte non segue le parti del tennista: la posa è descritta qui, nel
// sistema del modello (unità del modello; lato della racchetta a x < 0 come nel motore, per il mancino la x cambia
// segno), e la racchetta va dove la tiene la mano. Una posa è un oggetto:
//   hips   { x, y, z, pitch, yaw, roll }   spostamento e rotazione del bacino (pitch > 0: in avanti);
//   spine  { pitch, yaw, roll }            piega della schiena (Spine02): porta spalle, braccia e testa;
//   head   { pitch, yaw, roll }            testa rispetto alla schiena (pitch > 0: guarda in basso);
//   racket { at, dir, palm?, pole?, drop? } mano della racchetta: centro del pugno (punto del modello a riposo, misurato
//                                          dall'osso Spine e che si muove con il busto), verso della racchetta dal manico
//                                          alla testa, palmo (facoltativo: di base le dita continuano l'avambraccio),
//                                          verso del gomito (facoltativo), spalla che cade (radianti);
//   rest   { at, dir, face }               in alternativa a racket.at: racchetta appoggiata (punto del manico e versi nel
//                                          sistema del modello a riposo, misurato dall'osso Hips: si muove con il bacino);
//   free   { at, palm, fingers, pole?, drop? } mano libera: centro del palmo, versi del palmo e delle dita;
//   (per le due mani: frame 'spine', di base, segue il busto; 'level' segue il busto solo nella posizione, così le
//   braccia pendono giù anche con la schiena piegata; 'head' è misurato dall'osso della testa e la segue. ground: true
//   con la racchetta: dir dà solo la direzione in pianta e la racchetta scende fino a toccare terra con la punta)
//   face   'sad' | null                    faccia triste disegnata sopra quella del modello (natpf_mascot_face.js).
// IMPUGNATURA: il manico passa per il centro del guanto (HAND_CENTER, la media dei vertici della mano: Drop (0,006,
// 0,084, 0,012), Lob (0,006, 0,071, −0,002)) lungo il pollice (asse x dell'osso: +x per la mano destra, −x per la
// sinistra), e il guanto, largo tre volte il manico, lo chiude: dal pugno escono il fondello da una parte e la gola
// dall'altra. Il piatto è parallelo al palmo (presa eastern). La racchetta si mette DOPO la mano, dalla mano: non
// fluttua mai staccata e non dipende da dove il motore aveva messo il perno.
export const HAND_CENTER = Object.freeze([0, 0.075, 0.006]);
// punto del manico (sistema della racchetta prima della sua scala: fondello a 0, manico da 0,02 a 0,21) al centro del pugno
export const RACKET_GRIP_Y = 0.1, RACKET_TIP = 0.76;
const RACKET_POINTS_THROAT = 0.27;                     // B85: dove la mano libera tiene la racchetta (tra manico e gola)
// scala dell'osso della mano che tiene la racchetta (x di traverso, y lungo le dita, z spessore): le dita aperte del
// guanto si accorciano e il pugno si chiude intorno al manico
export const FIST_SCALE = Object.freeze([0.88, 0.7, 1.08]);
const ONE = Object.freeze([1, 1, 1]);
// altezza della punta della racchetta trascinata (unità del modello: il telaio ha uno spessore)
const RACKET_GROUND = 0.012;
const NONE = Object.freeze({});
const _e = new THREE.Euler(), _D = new THREE.Quaternion(), _DH = new THREE.Quaternion(), _qH = new THREE.Quaternion(), _qA = new THREE.Quaternion();
const _hc = new THREE.Vector3(), _W = new THREE.Vector3(), _g = new THREE.Vector3(), _hx = new THREE.Vector3(), _hy = new THREE.Vector3(), _hz = new THREE.Vector3();
const _rx = new THREE.Vector3(), _ry = new THREE.Vector3(), _rz = new THREE.Vector3(), _c = new THREE.Vector3(), _sc = new THREE.Vector3();
const _mB = new THREE.Matrix4(), _mR = new THREE.Matrix4(), _mP = new THREE.Matrix4();
const mvec = (out, a, m) => out.set(m*a[0], a[1], a[2]);
const _qLevel = new THREE.Quaternion(), _FQ = new THREE.Quaternion();

// Uscita dalla posa della card (alla prima posa del gioco): spalle e mani tornano a riposo, la faccia triste si spegne
function leaveCardPose(rig){
  for (const side of [rig.left, rig.right]){ side.shoulder.bone.quaternion.copy(side.shoulder.q); side.hand.bone.quaternion.copy(side.hand.q); side.hand.bone.scale.set(1, 1, 1); }
  if (rig.face) rig.face.visible = false;
  rig.cardPosed = false;
}

export function poseMascotCard(rig, actor, P){
  const root = actor?.root;
  if (!root || !P) return false;
  const S = rig.scale, mirrored = root.scale.x < 0, m = mirrored ? -1 : 1;
  rig.mirrored = mirrored; rig.cardPosed = true;
  rig.group.scale.set(mirrored ? -S : S, S, S);
  root.updateMatrixWorld(true);
  rig.rootInv.copy(root.matrixWorld).invert();
  // bacino
  const H = P.hips || NONE;
  rig.torsoQ.setFromEuler(_e.set(H.pitch || 0, m*(H.yaw || 0), m*(H.roll || 0)));
  rig.hipsP.set(m*(H.x || 0), H.y || 0, H.z || 0).add(rig.hips.wp);
  rig.hipsQ.multiplyQuaternions(rig.torsoQ, rig.hips.wq);
  rig.hips.bone.position.copy(rig.hipsP); rig.hips.bone.quaternion.copy(rig.hipsQ);
  // schiena (Spine02 piegata), poi Spine01, Spine che porta le spalle, neck
  const Sp = P.spine || NONE;
  _lean.setFromEuler(_e.set(Sp.pitch || 0, m*(Sp.yaw || 0), m*(Sp.roll || 0)));
  _q.multiplyQuaternions(rig.hipsQ, rig.spine02.q).premultiply(_lean);
  rig.spine02.bone.quaternion.copy(_qi.copy(rig.hipsQ).invert()).multiply(_q);
  _p.copy(rig.spine02.t).applyQuaternion(rig.hipsQ).add(rig.hipsP);
  _p.add(_v.copy(rig.spine01.t).applyQuaternion(_q)); _q.multiply(rig.spine01.q);
  _p.add(_v.copy(rig.spine.t).applyQuaternion(_q)); _q.multiply(rig.spine.q);
  rig.spineP.copy(_p); rig.spineQ.copy(_q);
  _q.multiply(rig.neck.q);
  // testa: la rotazione del busto dal riposo, poi la sua
  _D.multiplyQuaternions(rig.spineQ, _qi.copy(rig.spine.wq).invert());
  const Hd = P.head || NONE;
  _q2.setFromEuler(_e.set(Hd.pitch || 0, m*(Hd.yaw || 0), m*(Hd.roll || 0))).premultiply(_D).multiply(rig.head.wq);
  rig.head.bone.quaternion.copy(_qi.copy(_q).invert()).multiply(_q2);
  rig.cardHeadQ.multiplyQuaternions(_q2, _qi.copy(rig.head.wq).invert());
  rig.cardHeadP.copy(rig.neck.t).applyQuaternion(rig.spineQ).add(rig.spineP).add(_v.copy(rig.head.t).applyQuaternion(_q));
  // punta della racchetta dal centro del pugno (unità del modello)
  rig.racketReach = actor.racketMesh ? (RACKET_TIP - RACKET_GRIP_Y)*actor.racketMesh.scale.y/S : 0.5;
  // gambe: dai piedi del tennista come in campo (il movimento della card li alza a ogni passo)
  const sideA = mirrored ? rig.left : rig.right, sideB = mirrored ? rig.right : rig.left, Pp = actor.parts || NONE;
  // (B69: oppure dove li mette la posa, per i passi dei balletti; B73: nel riferimento del suolo, fermi nel mondo mentre il
  // personaggio si sposta: legs.frame = 'ground')
  if (P.legs){ const g = P.legs.frame === 'ground' ? actor : null; cardLeg(rig, sideA, P.legs.a, m, g); cardLeg(rig, sideB, P.legs.b, m, g); }
  else {
    poseLeg(rig, sideA, Pp.footL, ENGINE_REST.footA, 1/S, 0);
    poseLeg(rig, sideB, Pp.footR, ENGINE_REST.footB, 1/S, 0);
  }
  // braccia (A: lato della racchetta)
  cardArm(rig, sideA, P.racket || null, m, !P.rest && !!P.racket?.dir);
  cardArm(rig, sideB, P.free || null, m, false);
  rig.group.updateMatrixWorld(true);
  if (P.rest) restRacket(rig, actor, P.rest, m, actor.natpfCardPose?.base);
  else if (P.racket) holdRacket(rig, actor, sideA);
  if (rig.face) rig.face.visible = P.face === 'sad';
  return true;
}

// B69 · Piede della posa (passi dei balletti): spostamento dalla pianta a riposo [x, alzata, z] (unità del modello, x
// con il lato come le mani: per il lato della racchetta x < 0 è in fuori); senza descrizione il piede resta al suo posto
// B73 · Con actor (legs.frame 'ground', natpf_card_passi.js): lo spostamento è dalla pianta a riposo sotto il POSTO DI
// PARTENZA (actor.natpfCardPose.base), nel riferimento di chi guarda (x verso la sua destra, con il lato come le mani; z
// verso di lui; alzata da terra), come lo spostamento di tutto il personaggio di natpf_card_moves.applyCardMove: il piede
// a terra resta fermo nel mondo mentre il personaggio si sposta, gira o si piega. Senza posto di partenza come prima.
const _gF = new THREE.Matrix4();
function cardLeg(rig, side, off, m, actor = null){
  const card = actor?.natpfCardPose, base = card?.base;
  if (base?.pos){
    const S = rig.scale, dir = card.dir || 1;
    side.foot.copy(side.sole).applyMatrix4(groundMatrix(_gF, rig, actor, base));
    if (off){ side.foot.x += dir*m*(off[0] || 0)*S; side.foot.y += Math.max(0, off[1] || 0)*S; side.foot.z += dir*(off[2] || 0)*S; }
    // (personaggio rimesso al suo posto fuori dal movimento: tra una fetta e l'altra della fotografia i piedi vanno con lui)
    if (Number.isFinite(card.px)){ side.foot.x += actor.root.position.x - card.px; side.foot.z += actor.root.position.z - card.pz; }
    // (revisione del B73: e in altezza. Nei «Salti di gioia» il saltello alza i piedi nel riferimento del suolo e la radice:
    // rimessa giù la radice, i piedi restavano sollevati fino a 8 cm. Solo verso il basso: un movimento con i piedi a terra e
    // il corpo piegato più in basso, rimesso al suo posto, non deve staccarli da terra)
    if (Number.isFinite(card.py)) side.foot.y += Math.min(0, actor.root.position.y - card.py);
    side.foot.applyMatrix4(_gF.copy(rig.group.matrixWorld).invert());
  } else {
    side.foot.copy(side.sole);
    if (off){ side.foot.x += m*(off[0] || 0); side.foot.y += Math.max(0, off[1] || 0); side.foot.z += off[2] || 0; }
  }
  side.footSet = true;
  if (rig.profile.knees) legKnee(rig, side); else legTo(rig, side);
}
// Una mano della posa: spalla, centro della mano, orientamento (pugno sul manico o mano aperta), braccio a due ossa
// fino al polso. Senza descrizione il braccio resta giù lungo il fianco.
const HANG = { at: [0, -0.24, 0.04], palm: [0, 0, 0], fingers: [0, -1, 0] };
// B98 · Pose della card sui personaggi 3D (Super Shot; schermata dell'utente del 04/12: racchetta che penzola dalle dita,
// mano libera sul fianco). Le pose di natpf_card_moves.js sono misurate sulle mascotte: braccia corte (dalla spalla al
// centro della mano 0,24) con le spalle a 0,15 dall'osso Spine e testa grande (0,275). Sulla persona la mano va nello
// stesso verso dalla sua spalla, in lunghezze del suo braccio (e vicino al viso in misure della sua testa): così il braccio
// che pende pende davvero e la mano che asciuga la lacrima arriva al viso. Le mascotte restano come prima.
export const CARD_MASCOTTE = Object.freeze({ spalla: Object.freeze([0.15, 0.023, 0.006]), braccio: 0.24, testa: 0.275 });
const _cS = new THREE.Vector3();
function cardTargetPersona(rig, side, s, ms){
  if (s.frame === 'head'){
    const k = (rig.headShape?.rz || CARD_MASCOTTE.testa)/CARD_MASCOTTE.testa;
    _T.copy(mvec(_v, s.at, ms).multiplyScalar(k)).applyQuaternion(_FQ).add(rig.cardHeadP);
    return;
  }
  const k = (side.a + side.bw + side.fist.length())/CARD_MASCOTTE.braccio, A = CARD_MASCOTTE.spalla;
  _cS.set(side.sx*A[0], A[1], A[2]).applyQuaternion(_FQ);
  mvec(_v, s.at, ms).applyQuaternion(_FQ).sub(_cS);
  _T.copy(_S).addScaledVector(_v, k);
  // (suolo: l'altezza della mano è già quella giusta da terra, misurata sul modello: per esempio la racchetta piantata come
  // una spada dell'«Aura», con la punta a terra)
  if (s.suolo) _T.y = mvec(_v, s.at, ms).applyQuaternion(_FQ).y + rig.spineP.y;
}
function cardArm(rig, side, spec, m, grip){
  let s = spec, ms = m;
  // (senza descrizione: giù lungo il fianco, il palmo verso il corpo; già nel sistema del modello)
  if (!s){ s = HANG; ms = 1; s.at[0] = 0.2*side.sx; s.palm[0] = -side.sx; }
  _qSh.multiplyQuaternions(rig.spineQ, side.shoulder.q);
  if (s.drop){ _v.set(0, 0, 1).applyQuaternion(_D); _qA.setFromAxisAngle(_v, -side.sx*s.drop); _qSh.premultiply(_qA); }
  side.shoulder.bone.quaternion.copy(_qi.copy(rig.spineQ).invert()).multiply(_qSh);
  _S.copy(side.shoulder.t).applyQuaternion(rig.spineQ).add(rig.spineP).add(_v.copy(side.arm.t).applyQuaternion(_qSh));
  // centro della mano: punto del modello a riposo misurato dall'osso Spine (o dalla testa) che segue il busto
  const F = s.frame === 'head' ? rig.cardHeadQ : s.frame === 'level' ? _qLevel : _D;
  _FQ.copy(F);
  const persona = !!(rig.profile.knees && side.fist);
  if (persona) cardTargetPersona(rig, side, s, ms);
  else mvec(_T, s.at, ms).applyQuaternion(_FQ).add(s.frame === 'head' ? rig.cardHeadP : rig.spineP);
  side.palm.copy(_T);
  // pugno: il guanto (che ha le dita aperte) un po' più corto e raccolto intorno al manico
  // (B98: la persona ha il suo pugno, side.fist, e la mano non si schiaccia)
  side.hand.bone.scale.fromArray(!persona && (grip || s.fist) ? FIST_SCALE : ONE);
  if (persona) _hc.copy(side.fist); else _hc.fromArray(HAND_CENTER).multiply(side.hand.bone.scale);
  _g.subVectors(_T, _S).normalize();
  side.gsin = Math.min(0.98, Math.max(0.02, (_T.y - RACKET_GROUND)/rig.racketReach));
  for (let it = 0; it < (grip ? (s.ground ? 5 : 3) : 1); it++){
    if (persona && grip) handFramePersona(_qH, rig, side, s, ms, _g, _S);
    else handFrame(_qH, rig, side, s, ms, _g, grip);
    _W.copy(_hc).applyQuaternion(_qH); _W.subVectors(_T, _W);
    // (B98, persona: il polso dove il braccio arriva; la mano voluta viene con lui, così la racchetta a terra si inclina
    // per la mano vera)
    if (persona){
      _u.subVectors(_W, _S); const d = _u.length(), Rw = 0.98*(side.a + side.bw)*rig.profile.armMaxStretch;
      if (d > Rw){ _u.multiplyScalar((d - Rw)/d); _W.sub(_u); _T.sub(_u); side.palm.copy(_T); }
    }
    solveCardArm(rig, side, s, ms, _S, _W);
    _g.subVectors(_W, side.elbow).normalize();
  }
  side.wrist.copy(_W); side.handQ.copy(_qH);
  _qArm.setFromRotationMatrix(basis(_b0, _u.subVectors(side.elbow, _S), _pole)).multiply(side.armFrom);
  side.arm.bone.quaternion.copy(_qi.copy(_qSh).invert()).multiply(_qArm);
  _qFore.setFromRotationMatrix(basis(_b1, _u.subVectors(_W, side.elbow), _pole)).multiply(side.foreFromW);
  side.fore.bone.quaternion.copy(_qi.copy(_qArm).invert()).multiply(_qFore);
  side.fore.bone.position.copy(side.fore.t).multiplyScalar(side.stretch);
  side.hand.bone.position.copy(side.hand.t).multiplyScalar(side.stretch);
  side.hand.bone.quaternion.copy(_qi.copy(_qFore).invert()).multiply(_qH);
}
// Orientamento della mano nel modello. Pugno: il pollice lungo la racchetta, le dita perpendicolari al manico (dal palmo
// voluto o continuando l'avambraccio). Mano aperta: palmo e dita come detto.
function handFrame(out, rig, side, s, m, g, grip){
  if (grip){
    mvec(_hx, s.dir, m).applyQuaternion(_FQ);
    if (s.ground){
      // a terra: in pianta come dir, giù quanto serve perché il telaio tocchi il campo (side.gsin, aggiustato a ogni passo
      // di cardArm: il punto più basso dipende anche da come gira il piatto)
      const sin = side.gsin, h = Math.hypot(_hx.x, _hx.z) || 1;
      _hx.set(_hx.x/h*Math.sqrt(1 - sin*sin), -sin, _hx.z/h*Math.sqrt(1 - sin*sin));
    }
    _hx.normalize().multiplyScalar(-side.sx);
    if (s.palm){ mvec(_hz, s.palm, m).applyQuaternion(_FQ); _hz.addScaledVector(_hx, -_hz.dot(_hx)).normalize(); _hy.crossVectors(_hz, _hx); }
    else {
      _hy.copy(g).addScaledVector(_hx, -g.dot(_hx));
      if (_hy.lengthSq() < 1e-6) _hy.set(0, -1, 0).addScaledVector(_hx, _hx.y);
      _hy.normalize(); _hz.crossVectors(_hx, _hy);
    }
  } else {
    mvec(_hz, s.palm, m).applyQuaternion(_FQ).normalize();
    mvec(_hy, s.fingers, m).applyQuaternion(_FQ); _hy.addScaledVector(_hz, -_hy.dot(_hz)).normalize();
    _hx.crossVectors(_hy, _hz);
  }
  if (grip && s.ground){
    // punto più basso del telaio sotto il centro del pugno: verso della racchetta ry (pollice), piatto rz (palmo)
    const sr = rig.racketReach/(RACKET_TIP - RACKET_GRIP_Y);
    _ry.copy(_hx).multiplyScalar(-side.sx); _rx.crossVectors(_ry, _hz);
    const drop = sr*((RACKET_FRAME.cy - RACKET_GRIP_Y)*-_ry.y + Math.hypot(RACKET_FRAME.rx*_rx.y, RACKET_FRAME.ry*_ry.y));
    if (drop > 1e-4) side.gsin = Math.min(0.98, Math.max(0.02, side.gsin*(_T.y - RACKET_GROUND)/drop));
  }
  return out.setFromRotationMatrix(_mB.makeBasis(_hx, _hy, _hz));
}
// B98 · Pugno della persona sul manico (come in partita, poseGripArm): il manico lungo l'asse z dell'osso della mano (col
// segno di riposo, side.handleZ), il piatto sull'asse x (il palmo), dei due versi quello col polso più vicino alla
// spalla. Verso della racchetta e piatto come per la mascotte (dir, palm; ground: giù fino a toccare terra)
const _pq = new THREE.Quaternion(), _pw = new THREE.Vector3(), _pn = new THREE.Vector3();
function handFramePersona(out, rig, side, s, m, g, S){
  const ground = !!s.ground;
  mvec(_ry, s.dir, m).applyQuaternion(_FQ);
  if (ground){
    const sin = side.gsin, h = Math.hypot(_ry.x, _ry.z) || 1;
    _ry.set(_ry.x/h*Math.sqrt(1 - sin*sin), -sin, _ry.z/h*Math.sqrt(1 - sin*sin));
  }
  _ry.normalize();
  if (s.palm) mvec(_pn, s.palm, m).applyQuaternion(_FQ); else _pn.crossVectors(g, _ry);
  _pn.addScaledVector(_ry, -_pn.dot(_ry));
  if (_pn.lengthSq() < 1e-8) _pn.set(0, 1, 0).addScaledVector(_ry, -_ry.y);
  _pn.normalize();
  let best = Infinity;
  for (const sg of [1, -1]){
    _hz.copy(_ry).multiplyScalar(side.handleZ); _hx.copy(_pn).multiplyScalar(sg); _hy.crossVectors(_hz, _hx);
    _pq.setFromRotationMatrix(_mB.makeBasis(_hx, _hy, _hz));
    const d = _pw.copy(side.fist).applyQuaternion(_pq).subVectors(_T, _pw).distanceTo(S);
    if (d < best){ best = d; out.copy(_pq); _rz.copy(_hx); }
  }
  if (ground){
    // punto più basso del telaio sotto il pugno (come handFrame): verso della racchetta _ry, piatto _rz
    const sr = rig.racketReach/(RACKET_TIP - RACKET_GRIP_Y);
    _rx.crossVectors(_ry, _rz);
    const drop = sr*((RACKET_FRAME.cy - RACKET_GRIP_Y)*-_ry.y + Math.hypot(RACKET_FRAME.rx*_rx.y, RACKET_FRAME.ry*_ry.y));
    if (drop > 1e-4) side.gsin = Math.min(0.98, Math.max(0.02, side.gsin*(_T.y - RACKET_GROUND)/drop));
  }
  return out;
}
// Braccio a due ossa dalla spalla al polso (come poseArm, senza memoria: la posa dipende solo dal tempo del giro)
function solveCardArm(rig, side, s, m, S, T){
  _ax.subVectors(T, S);
  let d = _ax.length();
  if (d < 1e-6){ _ax.set(side.sx, 0, 0); d = 1e-6; } else _ax.multiplyScalar(1/d);
  const a0 = side.a, b0 = side.bw, full = a0 + b0, near = 1.3*Math.abs(a0 - b0);
  const stretch = d > full*ARM_REACH ? Math.min(rig.profile.armMaxStretch, d/(full*ARM_REACH)) : d < near ? Math.max(0.2, d/near) : 1;
  side.stretch = stretch;
  const A = a0*stretch, Bl = b0*stretch, dd = Math.min(Math.max(d, Math.abs(A - Bl) + 1e-4), A + Bl);
  const x = (A*A - Bl*Bl + dd*dd)/(2*dd), h = Math.sqrt(Math.max(0, A*A - x*x));
  let ok = false;
  if (s.pole){ mvec(_bend, s.pole, m).applyQuaternion(_FQ); _bend.addScaledVector(_ax, -_bend.dot(_ax)); ok = _bend.lengthSq() > 1e-6; }
  if (!ok) restBend(_bend, _ax, side.sx, rig.torsoQ);
  _bend.normalize();
  _pole.crossVectors(_ax, _bend);
  side.elbow.copy(S).addScaledVector(_ax, x).addScaledVector(_bend, h);
}
// Perno della racchetta perché la racchetta (racketMesh, con la sua scala e l'eventuale scostamento dalla testa) sia
// nel mondo dove dice la matrice voluta (assi già con la scala)
function placeRacket(actor, M){
  const rm = actor.racketMesh, pv = actor.racketPivot;
  rm.updateMatrix();
  _mP.copy(rm.matrix).invert().premultiply(M).premultiply(_inv.copy(pv.parent.matrixWorld).invert());
  _mP.decompose(pv.position, pv.quaternion, _sc);
  pv.updateMatrixWorld(true);
}
const racketScale = actor => actor.racketMesh.scale.y*_sc.setFromMatrixScale(actor.racketPivot.parent.matrixWorld).y;
// Racchetta nel pugno: il punto del manico RACKET_GRIP_Y al centro del guanto, verso il pollice, piatto parallelo al palmo
function holdRacket(rig, actor, side){
  if (!actor.racketMesh || !actor.racketPivot?.parent) return;
  const G = rig.group.matrixWorld, s = racketScale(actor), persona = !!(rig.profile.knees && side.fist);
  // (B98: la persona tiene il manico lungo l'asse z della mano, il piatto sull'asse x, nel suo pugno side.fist)
  if (persona){
    _ry.set(0, 0, side.handleZ).applyQuaternion(side.handQ).transformDirection(G);
    _rz.set(1, 0, 0).applyQuaternion(side.handQ).transformDirection(G);
  } else {
    _ry.set(1, 0, 0).applyQuaternion(side.handQ).multiplyScalar(-side.sx).transformDirection(G);
    _rz.set(0, 0, 1).applyQuaternion(side.handQ).transformDirection(G);
  }
  _rx.crossVectors(_ry, _rz); if (rig.mirrored) _rx.negate();       // (radice specchiata: la racchetta lo è con lei)
  if (persona) _c.copy(side.fist).applyMatrix4(side.hand.bone.matrixWorld);
  else _c.fromArray(HAND_CENTER).applyMatrix4(side.hand.bone.matrixWorld);
  _mR.makeBasis(_rx.multiplyScalar(s), _ry.multiplyScalar(s), _rz.multiplyScalar(s));
  _mR.setPosition(_c.x - _ry.x*RACKET_GRIP_Y, _c.y - _ry.y*RACKET_GRIP_Y, _c.z - _ry.z*RACKET_GRIP_Y);
  placeRacket(actor, _mR);
}
// Racchetta appoggiata (per esempio alla gamba, con la testa a terra): punto del manico e versi nel sistema del modello
// a riposo misurato dall'osso Hips, che seguono il bacino.
// B69: frame 'ground': posata a terra (piantata o distesa) nel sistema del modello misurato dal suolo sotto il posto di
// partenza del personaggio (base, natpf_card_moves.applyCardMove): resta ferma mentre il personaggio balla
function restRacket(rig, actor, r, m, base){
  if (!actor.racketMesh || !actor.racketPivot?.parent) return;
  const s = racketScale(actor), ground = r.frame === 'ground';
  const G = ground ? groundMatrix(_mG, rig, actor, base) : rig.group.matrixWorld;
  if (ground) _DH.identity(); else _DH.multiplyQuaternions(rig.hipsQ, _qi.copy(rig.hips.wq).invert());
  _ry.copy(mvec(_ry, r.dir, m).applyQuaternion(_DH)).normalize();
  _rz.copy(mvec(_rz, r.face, m).applyQuaternion(_DH)); _rz.addScaledVector(_ry, -_rz.dot(_ry)).normalize();
  _c.copy(mvec(_c, r.at, m).applyQuaternion(_DH)); if (!ground) _c.add(rig.hipsP);
  _c.applyMatrix4(G); _ry.transformDirection(G); _rz.transformDirection(G);
  _rx.crossVectors(_ry, _rz); if (rig.mirrored) _rx.negate();
  _mR.makeBasis(_rx.multiplyScalar(s), _ry.multiplyScalar(s), _rz.multiplyScalar(s));
  _mR.setPosition(_c.x - _ry.x*RACKET_GRIP_Y, _c.y - _ry.y*RACKET_GRIP_Y, _c.z - _ry.z*RACKET_GRIP_Y);
  placeRacket(actor, _mR);
}
// Sistema del modello con la radice al posto di partenza (senza lo spostamento del movimento della card); senza posto di
// partenza quello di adesso
const _mG = new THREE.Matrix4(), _qG = new THREE.Quaternion(), _eG = new THREE.Euler();
function groundMatrix(out, rig, actor, base){
  if (!base?.pos) return out.copy(rig.group.matrixWorld);
  const root = actor.root;
  _qG.setFromEuler(_eG.set(base.rotX || 0, base.rotY || 0, base.rotZ || 0));
  out.compose(base.pos, _qG, root.scale);
  if (root.parent) out.premultiply(root.parent.matrixWorld);
  rig.group.updateMatrix();
  return out.multiply(rig.group.matrix);
}
// Misure per le prove (mondo): centro del pugno e punto del manico che ci deve stare
export function mascotGripProbe(rig, actor, out = {}){
  const side = rig.mirrored ? rig.left : rig.right;
  rig.group.updateMatrixWorld(true); actor.racketMesh?.updateMatrixWorld(true);
  out.hand = (rig.profile.knees && side.fist ? side.fist.clone() : new THREE.Vector3().fromArray(HAND_CENTER)).applyMatrix4(side.hand.bone.matrixWorld);
  out.handle = actor.racketMesh ? new THREE.Vector3(0, RACKET_GRIP_Y, 0).applyMatrix4(actor.racketMesh.matrixWorld) : null;
  out.dist = out.handle ? out.hand.distanceTo(out.handle) : Infinity;
  out.stretchA = side.stretch;
  // dove la posa voleva il centro della mano (mondo) e di quanto la mano ne resta lontana
  out.target = side.palm.clone().applyMatrix4(rig.group.matrixWorld);
  out.reach = out.hand.distanceTo(out.target);
  return out;
}
