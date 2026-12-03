// B85.9 · «Aura» in campo (richiesta dell'utente del 25/11: «Scelta in fiera + aura»; pubblico Gen Z, «aura battle»).
// Quando un personaggio 3D (natpf_personaggi3d.js) fa un colpo super (ball.natpfSuper, natpf_stroke_outcome.superShot) o
// un colpo molto forte (palla oltre AURA.kmh appena colpita), intorno a lui si accende per poco più di un secondo l'alone
// con le fiammelle della card «Aura» (natpf_card_fx.js), che sale, pulsa e si spegne. Solo l'aspetto: il gioco non cambia.
// Solo i personaggi 3D (con i tennisti di sempre e con Lob & Drop niente aura). Le texture e gli sprite si creano la
// prima volta che servono; poi un effetto per attore, riusato (niente allocazioni a ogni colpo).
// Così resta nella FIERA (pacchetto torino-2026), identico.
//
// B86 · «Aura shot» (generico: natpf_edition.auraShot; richiesta dell'utente del 26/11: l'aura SOLO sui colpi speciali,
// SOLO l'aspetto; colpo speciale = il colpo super di sempre). Nel generico:
//   • si accende solo quando arriva un colpo super NUOVO (ball.natpfSuper), mai per la velocità della palla;
//   • intorno a chi l'ha fatto davvero (autoreColpo: il lato da ball.lastHitter, nel doppio il più vicino alla palla);
//   • con ogni personaggio: tennisti di sempre, i venti del generico (B83), mascotte e personaggi 3D (altezza dalla testa);
//   • accento breve e leggibile (AURA_SHOT, pattern 9 della ricerca B86: «super colpo senza coprire il gioco»): anello a
//     terra che si allarga sotto chi ha colpito, fiammelle e scintille intorno alla sagoma, un alone stretto dietro di lui
//     che spunta intorno alla sagoma come un contorno (non quello grande della fiera, che copriva la palla appena partita);
//   • palla SEMPRE in vista (lasciaPalla): un pezzo dell'effetto che, visto da una camera, starebbe davanti alla palla e
//     sopra di lei si spegne; l'anello sta a terra e una palla in aria gli sta sempre davanti;
//   • «riduci movimento» del sistema (prefers-reduced-motion): solo l'anello, fermo, che compare e sfuma;
//   • in prima persona, intorno a chi guarda solo l'anello (le fiammelle sarebbero davanti agli occhi).
// Niente Math.random (nemmeno per gli uuid di three.js: senzaCaso), niente scritture su palla, attori o punteggio: si legge
// lo stato del motore e si muovono solo gli oggetti dell'effetto (prova: test/natpf-b86-aura-shot.test.mjs, stesso scambio
// con e senza aura). engine.natpfAuraSpenta (prove) tiene l'aura spenta; engine.natpfAura.conta conta i colpi super visti e
// le aure accese.
import * as THREE from 'three';
import { createCardFx, AURA_FLAMES } from './natpf_card_fx.js';
import { auraShot } from './natpf_edition.js';

export const AURA = Object.freeze({ kmh: 110, durata: 1.15, entra: 0.12, esce: 0.35, altezza: 1.86 });
// B86 · «Aura shot»: durata, entrata e uscita (s); anello: raggio a terra dall'inizio alla fine (m); palla: raggio della palla
// con il suo alone (m) e margine (frazione del raggio sullo schermo oltre cui un pezzo è acceso pieno) per lasciaPalla;
// testa: dalla testa alla punta della sagoma (m); alta: altezza della sagoma tra questi valori (m)
// alone: larghezza e altezza (frazioni dell'altezza della sagoma), distanza dietro il centro (m), opacità; fiamme: quanto
// più grandi delle fiammelle della card
export const AURA_SHOT = Object.freeze({ durata: 0.7, entra: 0.06, esce: 0.28, anello: Object.freeze([0.55, 1.35]), palla: 0.09, margine: 1.6,
  testa: 0.3, alta: Object.freeze([1.1, 2.4]), alone: Object.freeze({ w: 0.95, h: 1.15, dietro: 0.3, opacita: 0.75 }), fiamme: 1.25 });
const ATTORI = ['player', 'playerPartner', 'opponent', 'opponentPartner'];

// Il più vicino alla palla tra gli attori in vista di un lato (+1: il Player 1, a z > 0; −1: l'altro). Chiave o null.
function sideHitter(engine, side){
  const b = engine?.ball?.pos;
  let best = null, bd = Infinity;
  for (const k of ATTORI){
    const a = engine?.[k];
    if (!a?.root?.visible || (a.sideSign || 1) !== side) continue;
    const d = b ? Math.hypot(a.root.position.x - b.x, a.root.position.z - b.z) : 0;
    if (d < bd){ bd = d; best = k; }
  }
  return best;
}
// Chi ha colpito: il lato dal verso della palla (il Player 1 sta a z > 0 e manda la palla verso z < 0); nel doppio, dei due
// del lato quello più vicino alla palla. Restituisce la chiave dell'attore o null.
export const hitterOf = (engine, vz) => sideHitter(engine, vz < 0 ? 1 : -1);
// B86: chi ha fatto il colpo che vola: il lato da ball.lastHitter ('player' = lato del Player 1; 'opponent' = l'altro, CPU o
// P2), dal verso della palla solo se manca; nel doppio, dei due del lato il più vicino alla palla (l'ha appena colpita lui)
export function autoreColpo(engine){
  const lh = engine?.ball?.lastHitter;
  return lh === 'player' ? sideHitter(engine, 1) : lh === 'opponent' ? sideHitter(engine, -1) : hitterOf(engine, engine?.ball?.vel?.z || 0);
}
// Il colpo appena fatto merita l'aura? (super, oppure palla molto veloce) · solo la fiera
export const auraForte = (superShot, kmh) => !!superShot || kmh >= AURA.kmh;
// Peso dell'effetto nel tempo t (0..durata): entra, resta, esce (A: AURA della fiera o AURA_SHOT)
export function auraPeso(t, A = AURA){
  if (!(t >= 0) || t >= A.durata) return 0;
  return Math.min(1, t/A.entra, (A.durata - t)/A.esce);
}

// «riduci movimento» del sistema, letto una volta (impostaMovimentoRidotto per le prove: true/false, null rilegge)
let ridotto = null;
export function movimentoRidotto(){
  if (ridotto == null){ try { ridotto = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches; } catch { ridotto = false; } }
  return ridotto;
}
export function impostaMovimentoRidotto(v){ ridotto = v == null ? null : !!v; }

const _v = new THREE.Vector3(), _w = new THREE.Vector3();
// B86 · palla sempre in vista. Quanto può restare acceso un pezzo dell'effetto (sprite di centro pos e lati sx × sy, che
// guarda sempre la camera, quindi tutto alla stessa profondità) perché, visto da cam, non copra la palla (centro ball):
// 1 se è lontano dalla palla sullo schermo o se le sta dietro (la palla è opaca e scrive la profondità: lo copre lei);
// 0 se le sta davanti e sopra di lei sullo schermo (raggio del pezzo, metà diagonale, più quello della palla); in mezzo
// sfuma fino a margine volte quel raggio. Misure sullo schermo in tangenti dell'angolo di vista (uguali in x e in y).
export function lasciaPalla(pos, sx, sy, ball, cam, { r = AURA_SHOT.palla, margine = AURA_SHOT.margine } = {}){
  if (!cam?.matrixWorldInverse || !ball || !pos) return 1;
  _v.copy(pos).applyMatrix4(cam.matrixWorldInverse); _w.copy(ball).applyMatrix4(cam.matrixWorldInverse);
  const dp = -_v.z, db = -_w.z;
  if (!(db > 0) || !(dp > 0)) return 1;          // palla o pezzo dietro la camera: non si vedono
  if (dp > db + r) return 1;                     // pezzo dietro la palla
  const k = Math.hypot(sx, sy)/2/dp + r/db, d = Math.hypot(_v.x/dp - _w.x/db, _v.y/dp - _w.y/db);
  return d >= k*margine ? 1 : d <= k ? 0 : (d - k)/(k*(margine - 1));
}
// camere che disegnano la scena in questo fotogramma: quella del motore e, con lo stesso schermo diviso, la seconda metà
const camere = engine => (engine.natpfSplit?.shown && engine.natpfSplit.cam2 ? [engine.camera, engine.natpfSplit.cam2] : [engine.camera]);
// altezza della sagoma (m): dalla testa (ossa del modello 3D o pezzo «Head» del personaggio costruito nel codice) più AURA_SHOT.testa
function altezzaDi(a){
  const head = a.natpfMascot3dOn ? a.natpfMascot3d?.head?.bone : a.parts?.head;
  if (!head?.getWorldPosition) return AURA.altezza;
  const y = head.getWorldPosition(_v).y + AURA_SHOT.testa;
  return Number.isFinite(y) ? Math.min(AURA_SHOT.alta[1], Math.max(AURA_SHOT.alta[0], y)) : AURA.altezza;
}
// B86 · niente caso del gioco. Gli oggetti di three.js prendono l'identificativo (uuid) da Math.random: creati a metà
// scambio (la prima aura) sposterebbero la sequenza dei numeri casuali con cui il gioco decide CPU, errori e rimbalzi. Si
// creano con un generatore solo loro (crypto, o un contatore) e Math.random torna com'era subito dopo.
let semeProprio = 0x2545f491;
function casoProprio(){
  try { const u = new Uint32Array(1); globalThis.crypto.getRandomValues(u); return u[0]/4294967296; }
  catch { semeProprio ^= semeProprio << 13; semeProprio ^= semeProprio >>> 17; semeProprio ^= semeProprio << 5; return (semeProprio >>> 0)/4294967296; }
}
function senzaCaso(crea){
  const mr = Math.random;
  Math.random = casoProprio;
  try { return crea(); } finally { Math.random = mr; }
}
// anello a terra (geometria condivisa, materiale per attore): raggio esterno 1, interno 0,8, steso sul campo
let ANELLO_GEO = null;
function creaAnello(k){
  ANELLO_GEO ||= new THREE.RingGeometry(0.8, 1, 48).rotateX(-Math.PI/2);
  const m = new THREE.Mesh(ANELLO_GEO, new THREE.MeshBasicMaterial({ color: 0xffc23a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.name = `NatpfAuraShotAnello-${k}`; m.renderOrder = 2; m.frustumCulled = false; m.visible = false;
  return m;
}

const _box = new THREE.Box3(), _head = new THREE.Vector3(), _c = new THREE.Vector3();
// A ogni fotogramma (natpf_character.updateNatpfCharacters, dopo i personaggi). dt in secondi.
export function updateAuraCampo(engine, dt){
  const ball = engine?.ball, S = engine && (engine.natpfAura || (engine.natpfAura = { vz: 0, sup: null, fx: {}, t: {} }));
  if (!ball?.vel || !S) return;
  const shotMode = auraShot();
  // colpo: la palla cambia verso in z (o arriva un colpo super nuovo)
  const vz = ball.vel.z, flip = ball.inPlay && Math.sign(vz) !== 0 && Math.sign(vz) !== Math.sign(S.vz || 0);
  const sup = ball.natpfSuper && ball.natpfSuper !== S.sup;
  S.vz = vz; S.sup = ball.natpfSuper || null;
  if (shotMode){
    // B86: solo il colpo super nuovo, intorno a chi l'ha fatto, con ogni personaggio
    const C = S.conta || (S.conta = { super: 0, aure: 0 }), tipo = S.tipo || (S.tipo = {});
    if (sup){
      C.super++;
      const who = engine.natpfAuraSpenta ? null : autoreColpo(engine);
      if (who){ S.t[who] = 0; tipo[who] = 'shot'; C.aure++; }
    }
  } else if (flip || sup){
    const kmh = ball.vel.length()*3.6, who = hitterOf(engine, vz);
    if (who && auraForte(sup || ball.natpfSuper, kmh) && engine[who]?.natpfMascot3dOn && engine[who]?.natpfPersona3d) S.t[who] = 0;
  }
  for (const k of ATTORI){
    // (B85.11: S.ferma[k] tiene l'aura accesa e ferma a quel tempo: menu nuovo, sfondo fermo; sempre con l'aspetto della fiera)
    if (S.ferma?.[k] != null){ S.t[k] = S.ferma[k]; if (S.tipo) delete S.tipo[k]; }
    const t = S.t[k];
    if (t == null) continue;
    const a = engine[k], shot = S.tipo?.[k] === 'shot', A = shot ? AURA_SHOT : AURA, w = auraPeso(t, A);
    if (!(t < A.durata) || !a?.root || !engine.scene || !engine.camera){
      delete S.t[k]; if (S.tipo) delete S.tipo[k];
      if (S.fx[k]) S.fx[k].group.visible = false;
      if (S.anello?.[k]) S.anello[k].visible = false;
      continue;
    }
    if (shot){ auraShotFotogramma(engine, S, k, a, t, w); S.t[k] = t + (dt > 0 && dt < 0.25 ? dt : 1/60); continue; }
    if (S.anello?.[k]) S.anello[k].visible = false;
    let fx = S.fx[k];
    if (!fx){ if (!globalThis.document) { delete S.t[k]; continue; } fx = S.fx[k] = createCardFx('aura', 0); fx.group.name = `NatpfAuraCampo-${k}`; }
    if (fx.group.parent !== engine.scene) engine.scene.add(fx.group);
    fx.group.visible = true;
    fx.parts[0].visible = true;
    // riquadro del personaggio: dai piedi alla testa, largo come le spalle
    a.root.getWorldPosition(_c);
    _box.min.set(_c.x - 0.4, 0, _c.z - 0.4); _box.max.set(_c.x + 0.4, AURA.altezza, _c.z + 0.4);
    _head.set(_c.x, AURA.altezza, _c.z);
    fx.update((t/0.9) % 1, _box, _head, engine.camera);
    for (const p of fx.parts) p.material.opacity *= w;
    fx.parts[0].material.opacity = 0.92*w;
    S.t[k] = t + (dt > 0 && dt < 0.25 ? dt : 1/60);
  }
}

// B86 · un fotogramma dell'«Aura shot» intorno all'attore k (tempo t, peso w)
function auraShotFotogramma(engine, S, k, a, t, w){
  // (la palla disegnata: sul computer del P2 della sfida a distanza è quella che recupera lo scarto dall'host)
  const quieto = movimentoRidotto(), io = engine.fpBodyActor === a, cams = camere(engine), bp = engine.ball?.mesh?.position || engine.ball?.pos;
  engine.camera.updateMatrixWorld?.();   // (la camera di questo fotogramma: il disegno lo rifarebbe uguale)
  a.root.getWorldPosition(_c);
  // anello a terra: si allarga e sfuma (fermo a metà con «riduci movimento»)
  const an = (S.anello || (S.anello = {}))[k] || (S.anello[k] = senzaCaso(() => creaAnello(k)));
  if (an.parent !== engine.scene) engine.scene.add(an);
  const u = Math.min(1, t/AURA_SHOT.durata), e = 1 - (1 - u)**3, [r0, r1] = AURA_SHOT.anello;
  const r = quieto ? (r0 + r1)/2 : r0 + (r1 - r0)*e;
  an.position.set(_c.x, 0.025, _c.z); an.scale.set(r, 1, r);
  an.material.opacity = 0.85*w*(quieto ? 1 : 1 - 0.45*u);
  an.visible = true;
  // alone stretto, fiammelle e scintille intorno alla sagoma: non in prima persona per chi guarda, non con «riduci
  // movimento», mai sopra la palla
  let fx = S.fx[k];
  if (io || quieto){ if (fx) fx.group.visible = false; return; }
  if (!fx && !globalThis.document) return;
  if (!fx){ fx = S.fx[k] = senzaCaso(() => createCardFx('aura', 0)); fx.group.name = `NatpfAuraCampo-${k}`; }
  if (fx.group.parent !== engine.scene) engine.scene.add(fx.group);
  fx.group.visible = true;
  fx.parts[0].visible = true;
  const h = altezzaDi(a), AL = AURA_SHOT.alone;
  _box.min.set(_c.x - 0.4, 0, _c.z - 0.4); _box.max.set(_c.x + 0.4, h, _c.z + 0.4);
  _head.set(_c.x, h, _c.z);
  fx.update((t/0.9) % 1, _box, _head, engine.camera);
  // alone stretto dietro la sagoma (vista dalla camera del motore), fiammelle più grandi
  const [glow] = fx.parts;
  _box.getCenter(_v); _w.subVectors(_v, engine.camera.position).setY(0).normalize();
  glow.position.copy(_v).addScaledVector(_w, AL.dietro); glow.scale.set(AL.w*h, AL.h*h, 1); glow.material.opacity = AL.opacita;
  for (let i = 1; i <= AURA_FLAMES; i++) fx.parts[i].scale.multiplyScalar(AURA_SHOT.fiamme);
  for (const p of fx.parts){
    let lascia = 1;
    if (bp) for (const cam of cams) lascia = Math.min(lascia, lasciaPalla(p.position, p.scale.x, p.scale.y, bp, cam));
    p.material.opacity *= w*lascia;
  }
}
