// B97.8 · SUPER SHOT «Stadio»: coreografie di fine partita sul personaggio 3D in campo (richiesta dell'utente del 02/12:
// «il giocatore faccia qualche animazione, come quelle fatte per NATPF Simulator in caso di vittoria o sconfitta; solo
// animazioni native»). Regola delle fondamenta: le mosse sono quelle del gioco (natpf_card_moves.js: balletti del B69,
// passi veri del B73, giro CARD_LOOP, scelta a caso che non ripete l'ultima) e la posa del corpo è quella delle card
// (natpf_character → natpf_mascot_rig.poseMascotCard, che vale anche per i personaggi 3D). Qui c'è solo la SCENA: dove sta
// il personaggio, da dove guarda la camera, quando si comincia e quando si finisce.
// Il motore chiama applica() a ogni fotogramma prima del disegno (game_engine._natpfFrame, engine.natpfFineScena); fuori da
// MATCH_OVER la scena si toglie da sola e rimette il personaggio com'era.
import { pickCardMove, applyCardMove } from './natpf_card_moves.js';

// inquadrature (larga 16:9 e quadrata o verticale): il personaggio sulla riga di fondo del suo lato, girato verso la rete;
// la camera davanti a lui (dalla rete), spostata di lato perché il personaggio stia a destra del pannello di J, con i piedi
// appena sopra la striscia bianca
export const SCENE_FINE = Object.freeze({
  // (guardando verso +z la destra dello schermo è −x: il punto guardato a +x mette il personaggio a destra, a 3/4 circa)
  largo: Object.freeze({ io: [0, 0, 9.2], camera: [1.55, 1.1, 2.2], guarda: [1.55, 0.85, 9.2], fov: 30 }),
  quadrato: Object.freeze({ io: [0, 0, 9.2], camera: [1.5, 1.1, 1.0], guarda: [1.5, 1.15, 9.2], fov: 34 }),
  // verticale: il pannello prende tutta la larghezza in alto, il personaggio al centro tra il pannello e la striscia
  verticale: Object.freeze({ io: [0, 0, 9.2], camera: [0, 1.4, 0.4], guarda: [0, 1.5, 9.2], fov: 40 }),
});
export const scenaPer = (w = 16, h = 9) => (w/h < 0.8 ? SCENE_FINE.verticale : w/h < 21/20 ? SCENE_FINE.quadrato : SCENE_FINE.largo);

// vinta: chi gioca su questo computer ha vinto (o, nello stesso schermo, il Player 1). opts.rnd e opts.storage per le prove
export function creaFine3d(engine, { vinta = true, area = null, rnd, storage } = {}){
  const E = engine, a = E?.player;
  if (!a?.root) return null;
  const mossa = pickCardMove(vinta ? 'win' : 'lose', { rnd, storage });
  const prima = { pos: a.root.position.clone?.(), rotY: a.root.rotation.y, rotX: a.root.rotation.x, rotZ: a.root.rotation.z };
  const avv = E.opponent?.root ? { pos: E.opponent.root.position.clone?.(), vis: E.opponent.root.visible } : null;
  let t0 = null, base = null, attiva = true;
  const scena = () => { const v = area?.() || { w: 16, h: 9 }; return scenaPer(v.w || 16, v.h || 9); };
  const S = {
    mossa,
    applica(_E = E, now = globalThis.performance?.now?.() ?? 0){
      if (!attiva) return false;
      if (_E.phase !== 'MATCH_OVER'){ S.ferma(); return false; }
      const P = scena();
      if (!base){
        // girato verso la rete (verso la camera): la rotazione di base del giocatore del lato vicino
        base = { pos: { x: P.io[0], y: P.io[1], z: P.io[2] }, rotY: Math.PI, rotX: 0, rotZ: 0 };
        a.pos?.set?.(P.io[0], P.io[1], P.io[2]);
        try { _E.bodyAnimator?.triggerPointReaction?.(a, mossa.base); } catch {}
        // scie dei colpi e stelline rimaste a mezz'aria dall'ultimo punto
        try { _E.swingVfx?.update?.(30); } catch {}
        for (const p of _E.starParticles || []){ p.active = false; if (p.mesh) p.mesh.visible = false; }
        t0 = now;
      }
      // l'avversario fuori dall'inquadratura (dietro la camera), la palla sotto il campo
      if (_E.opponent?.root) _E.opponent.root.visible = false;
      _E.ball?.mesh?.position?.set?.(0, -5, 0); _E.ballShadowBlob?.position?.set?.(0, -5, 0);
      // reazione del corpo tenuta accesa (il motore la spegne a tempo)
      if (a.rig?.reaction && a.rig.reaction.type !== mossa.base){ try { _E.bodyAnimator?.triggerPointReaction?.(a, mossa.base); } catch {} }
      applyCardMove(a, mossa, (now - t0)/1000, base, -1);
      const c = _E.camera;
      if (c){ c.position.set(...P.camera); c.lookAt(...P.guarda); if (c.fov !== P.fov){ c.fov = P.fov; c.updateProjectionMatrix(); } }
      return true;
    },
    ferma(){
      if (!attiva) return; attiva = false;
      a.natpfCardPose = null;
      if (prima.pos) a.root.position.copy?.(prima.pos);
      a.root.rotation.set?.(prima.rotX || 0, prima.rotY || 0, prima.rotZ || 0);
      if (avv && E.opponent?.root){ E.opponent.root.visible = avv.vis !== false; }
      if (E.natpfFineScena === S) E.natpfFineScena = null;
    },
  };
  return S;
}
