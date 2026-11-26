// B85.9 · «Aura» in campo (richiesta dell'utente del 25/11: «Scelta in fiera + aura»; pubblico Gen Z, «aura battle»).
// Quando un personaggio 3D (natpf_personaggi3d.js) fa un colpo super (ball.natpfSuper, natpf_stroke_outcome.superShot) o
// un colpo molto forte (palla oltre AURA.kmh appena colpita), intorno a lui si accende per poco più di un secondo l'alone
// con le fiammelle della card «Aura» (natpf_card_fx.js), che sale, pulsa e si spegne. Solo l'aspetto: il gioco non cambia.
// Solo i personaggi 3D (con i tennisti di sempre e con Lob & Drop niente aura). Le texture e gli sprite si creano la
// prima volta che servono; poi un effetto per attore, riusato (niente allocazioni a ogni colpo).
import * as THREE from 'three';
import { createCardFx } from './natpf_card_fx.js';

export const AURA = Object.freeze({ kmh: 110, durata: 1.15, entra: 0.12, esce: 0.35, altezza: 1.86 });
const ATTORI = ['player', 'playerPartner', 'opponent', 'opponentPartner'];

// Chi ha colpito: il lato dal verso della palla (il Player 1 sta a z > 0 e manda la palla verso z < 0); nel doppio, dei due
// del lato quello più vicino alla palla. Restituisce la chiave dell'attore o null.
export function hitterOf(engine, vz){
  const side = vz < 0 ? 1 : -1, b = engine?.ball?.pos;
  let best = null, bd = Infinity;
  for (const k of ATTORI){
    const a = engine?.[k];
    if (!a?.root?.visible || (a.sideSign || 1) !== side) continue;
    const d = b ? Math.hypot(a.root.position.x - b.x, a.root.position.z - b.z) : 0;
    if (d < bd){ bd = d; best = k; }
  }
  return best;
}
// Il colpo appena fatto merita l'aura? (super, oppure palla molto veloce)
export const auraForte = (superShot, kmh) => !!superShot || kmh >= AURA.kmh;
// Peso dell'effetto nel tempo t (0..durata): entra, resta, esce
export function auraPeso(t){
  if (!(t >= 0) || t >= AURA.durata) return 0;
  return Math.min(1, t/AURA.entra, (AURA.durata - t)/AURA.esce);
}

const _box = new THREE.Box3(), _head = new THREE.Vector3(), _c = new THREE.Vector3();
// A ogni fotogramma (natpf_character.updateNatpfCharacters, dopo i personaggi). dt in secondi.
export function updateAuraCampo(engine, dt){
  const ball = engine?.ball, S = engine && (engine.natpfAura || (engine.natpfAura = { vz: 0, sup: null, fx: {}, t: {} }));
  if (!ball?.vel || !S) return;
  // colpo: la palla cambia verso in z (o arriva un colpo super nuovo)
  const vz = ball.vel.z, flip = ball.inPlay && Math.sign(vz) !== 0 && Math.sign(vz) !== Math.sign(S.vz || 0);
  const sup = ball.natpfSuper && ball.natpfSuper !== S.sup;
  S.vz = vz; S.sup = ball.natpfSuper || null;
  if (flip || sup){
    const kmh = ball.vel.length()*3.6, who = hitterOf(engine, vz);
    if (who && auraForte(sup || ball.natpfSuper, kmh) && engine[who]?.natpfMascot3dOn && engine[who]?.natpfPersona3d) S.t[who] = 0;
  }
  for (const k of ATTORI){
    // (B85.11: S.ferma[k] tiene l'aura accesa e ferma a quel tempo: menu nuovo, sfondo fermo)
    if (S.ferma?.[k] != null) S.t[k] = S.ferma[k];
    const t = S.t[k];
    if (t == null) continue;
    const a = engine[k], w = auraPeso(t);
    if (!(t < AURA.durata) || !a?.root || !engine.scene || !engine.camera){ delete S.t[k]; if (S.fx[k]) S.fx[k].group.visible = false; continue; }
    let fx = S.fx[k];
    if (!fx){ if (!globalThis.document) { delete S.t[k]; continue; } fx = S.fx[k] = createCardFx('aura', 0); fx.group.name = `NatpfAuraCampo-${k}`; }
    if (fx.group.parent !== engine.scene) engine.scene.add(fx.group);
    fx.group.visible = true;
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
