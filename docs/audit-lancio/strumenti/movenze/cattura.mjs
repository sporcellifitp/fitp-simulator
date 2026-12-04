// Audit movenze · 2) CATTURA di una partita vera senza browser (motore vero, fisica a 120 Hz, disegno a 60/30 Hz o con
// singhiozzi), come scripts/movenze/fluidita.mjs ma con più dati: tutte le ossa dei personaggi 3D (o parti e arti dei
// personaggi del codice), pugni, punti della racchetta, piatto, palla, colpi (punto e istante di partenza della palla).
// Solo lettura: non scrive niente nel repository e non cambia il gioco (la traiettoria si confronta con l'impronta).
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import * as THREE from 'three';
export const REPO = process.env.NATPF_REPO || new URL('../../../../natpf-tennis', import.meta.url).pathname;
const imp = f => import(pathToFileURL(path.join(REPO, f)).href);
const ED = await imp('src/natpf/natpf_edition.js');
const CH = await imp('src/natpf/natpf_character.js');
const PG = await imp('src/natpf/natpf_personaggi_generici.js');
const PR = await imp('src/natpf/natpf_proporzioni.js');
const CV = await imp('src/natpf/natpf_contatto_visivo.js');
export const MV = await imp('src/natpf/natpf_movenze.js');
const PE = await imp('src/natpf/natpf_personaggi.js');
const P3 = await imp('src/natpf/natpf_personaggi3d.js');
const MM = await imp('src/natpf/natpf_mascot_models.js');
const RIG = await imp('src/natpf/natpf_mascot_rig.js');
const PC = await imp('src/natpf/natpf_persona_colpi.js');
const { RacketKinematicsController } = await imp('src/racket_kinematics.js');
const { PlayerBodyAnimator } = await imp('src/player_body_animation.js');
const { simulate } = await imp('scripts/audit/rally-balance.mjs');
const { buildMascotScene } = await imp('test/mascotte-glb.mjs');
export const { G, NG } = MV;
export const OSSA = RIG.MASCOT_BONES;
export const PUNTI_RACC = { fondello: 0, pugno: 0.1, gola: 0.27, centro: 0.545, punta: 0.76 };
const DT = 1/120;

// opzioni: personaggi '3d' | 'codice'; mano 'destra' | 'mancino' (chi gioca); passi di fisica per fotogramma: 2 (60 Hz),
// 4 (30 Hz) o 'singhiozzo' (2 con un buco di 10–18 passi ogni ~1,3 s); edizione 'generico' | 'torino-2026' (fiera)
export function cattura({ personaggi = '3d', mano = 'destra', disegno = 2, punti = 12, seme = 86, livello = 'casual', profilo = 'medio', edizione = 'generico', modelli = ['fulmine', 'aura'], mascotte = false } = {}){
  const gen = edizione === 'generico';
  ED.impostaEdizione(edizione);
  if (gen){ PR.impostaScalaVisiva(PR.SCALA_GENERICO); CV.impostaContattoVisivo(true); PR.impostaPassi(true); MV.impostaMovenze(true); }
  let virtuale = 1000; const oraVera = Object.getOwnPropertyDescriptor(performance, 'now');
  Object.defineProperty(performance, 'now', { value: () => virtuale, configurable: true, writable: true });
  try {
    const casoFisso = (s = 7) => () => ((s = (s*16807) % 2147483647) / 2147483647);
    const aParte = fn => { const caso = Math.random; Math.random = casoFisso(); try { return fn(); } finally { Math.random = caso; } };
    const tre = personaggi === '3d';
    const h = createHash('sha256'), F = [], colpi = [], v = new THREE.Vector3(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4();
    let passi = 0, prossimo = 0, ultimoDisegno = 0, lancioVisto = -1, sing = 0, casoS = casoFisso(99);
    const ATT = ['player', 'opponent'];
    const W = o => [o.x, o.y, o.z];
    const leggi = (e, a) => {
      const mv = a.natpfMov, rk = a.racketKinematics, o = {};
      o.pos = [a.pos.x, a.pos.y, a.pos.z]; o.rootY = a.root.position.y; o.rot = a.root.rotation.y; o.sx = a.root.scale.x; o.sy = a.root.scale.y; o.side = a.sideSign;
      o.salto = a.natpfSalto || 0;
      o.mv = mv?.attivo ? { fase: mv.fase, lato: mv.lato, t: mv.t, w: mv.w, wg: mv.wg, amp: mv.amp, corto: mv.corto, eta: mv.eta, freeW: mv.freeW, dueMani: !!mv.dueMani, giro: mv.giro, arretra: mv.arretra, appoggi: mv.appoggi, aria: [mv.passi.p[0].aria ? 1 : 0, mv.passi.p[1].aria ? 1 : 0], miraW: mv.mira.w } : null;
      o.rk = rk?.swingActive ? { l: Math.min(1, ((rk.swingElapsed || 0) + (rk.natpfAnticipo || 0))/Math.max(1e-3, rk.swingDuration || 0.33)), dur: rk.swingDuration, shot: rk.swingShotType, side: rk.swingSide, serve: !!rk.isServe, volee: !!rk.natpfVolee, kind: PC.strokeKind(rk) } : null;
      o.reazione = !!a.rig?.reaction?.active;
      a.root.updateMatrixWorld(true);
      if (mv?.attivo){ const M = a.root.matrixWorld; o.J = []; for (let g = 0; g < NG; g++) o.J.push(W(v.set(mv.J[g*3], mv.J[g*3 + 1], mv.J[g*3 + 2]).applyMatrix4(M))); }
      const rig = tre && a.natpfMascot3dOn ? a.natpfMascot3d : null;
      if (rig?.bones){
        rig.group.updateMatrixWorld(true);
        o.B = {}; for (const n of OSSA) o.B[n] = W(v.setFromMatrixPosition(rig.bones[n].matrixWorld));
        const mir = a.root.scale.x < 0, sA = mir ? rig.left : rig.right, sB = mir ? rig.right : rig.left;
        o.latoA = sA.name; o.latoB = sB.name;
        for (const [k, s] of [['A', sA], ['B', sB]]){
          if (s.fist) o['pugno' + k] = W(v.copy(s.fist).applyMatrix4(s.hand.bone.matrixWorld));
          // asse del manico nell'osso della mano (z), nel mondo; rotazione del polso rispetto al riposo (gradi)
          o['asseMano' + k] = W(v.set(0, 0, s.handleZ).transformDirection(s.hand.bone.matrixWorld));
          o['polso' + k] = 2*Math.acos(Math.min(1, Math.abs(q.copy(s.hand.bone.quaternion).dot(s.hand.q))))*180/Math.PI;
          o['allungo' + k] = s.stretch;
        }
        o.testaAvanti = W(v.setFromMatrixPosition(rig.bones.headfront.matrixWorld).sub(new THREE.Vector3().setFromMatrixPosition(rig.bones.Head.matrixWorld)).normalize());
        o.riposo = rig.riposo || null;
      } else if (!tre && a.parts){
        o.P = {}; for (const n of ['torso', 'head', 'handL', 'handR', 'footL', 'footR']){ const b = a.parts[n]; if (b){ b.updateWorldMatrix(true, false); o.P[n] = W(v.setFromMatrixPosition(b.matrixWorld)); } }
        const Lm = a.natpfLimbs;
        if (Lm){ Lm.container.updateWorldMatrix(true, false); const cw = Lm.container.matrixWorld;
          o.arti = { braccia: Lm.arms.map(x => ({ spalla: x.shoulderAnchor ? W(x.shoulderAnchor.getWorldPosition(v)) : null, gomito: W(v.copy(x.joint).applyMatrix4(cw)), mano: x.hand ? W(x.hand.getWorldPosition(v)) : null })),
            gambe: Lm.legs.map(x => ({ anca: x.hipAnchor ? W(x.hipAnchor.getWorldPosition(v)) : null, ginocchio: W(v.copy(x.joint).applyMatrix4(cw)), caviglia: x.ankle ? W(x.ankle.getWorldPosition(v)) : null })) };
        }
        const hd = a.parts.head; if (hd){ o.testaAvanti = W(v.set(0, 0, 1).transformDirection(hd.matrixWorld)); }
        const to = a.parts.torso; if (to){ o.bustoAvanti = W(v.set(0, 0, 1).transformDirection(to.matrixWorld)); o.bustoLato = W(v.set(1, 0, 0).transformDirection(to.matrixWorld)); }
      }
      const rm = a.racketMesh;
      if (rm){ rm.updateWorldMatrix(true, false); o.R = {}; for (const [k, y] of Object.entries(PUNTI_RACC)) o.R[k] = W(v.set(0, y, 0).applyMatrix4(rm.matrixWorld)); o.Rn = W(v.set(0, 0, 1).transformDirection(rm.matrixWorld)); o.Rs = rm.getWorldScale(v).y; o.Rvis = rm.visible !== false && a.racketPivot?.visible !== false; }
      return o;
    };
    const out = simulate({ profile: profilo, difficulty: livello, points: punti, seed: seme,
      setup: e => aParte(() => {
        e.scene = new THREE.Scene();
        if (tre){
          MM.resetMascotModels(); MM.setMascotMode('3d'); PE.resetCast();
          if (mascotte){ PE.setCast('lobdrop', { save: false }); }
          else { PE.setCast('sempre', { save: false }); P3.setPersonaggi3d(modelli);
            for (const id of modelli) MM.adoptMascotModel(id, buildMascotScene(path.join(REPO, 'public', P3.personaggio3dFile(id).replace(/^\.\//, ''))).scene); }
        } else { MM.resetMascotModels(); MM.setMascotMode(null); PE.resetCast(); P3.setPersonaggi3d(undefined); if (gen) PG.setPersonaggio('leo', { save: false }); }
        e.racketKinematics = new RacketKinematicsController();
        if (gen) CV.installaContattoVisivo(e);
        e.bodyAnimator = new PlayerBodyAnimator();
        const c = CH.createNatpfCast();
        e._preparePlayerActor(e.player, c.player, c.racket); e._preparePlayerActor(e.playerPartner, c.playerPartner, c.racket);
        e._preparePlayerActor(e.opponent, c.opponent, c.racket); e._preparePlayerActor(e.opponentPartner, c.opponentPartner, c.racket);
        if (mano === 'mancino'){
          // come natpf_hand.apply(): mano sul personaggio, radice specchiata; il lato dei colpi dal campo «hand» dell'evento
          e.player.natpfHand = 'left'; e.player.root.scale.x = -Math.abs(e.player.root.scale.x || 1);
          const sw = e._handleUserSwingInput.bind(e); e._handleUserSwingInput = ev => sw({ ...ev, hand: 'left' });
        }
        CH.updateNatpfCharacters(e);
      }),
      onStep: e => {
        virtuale = 1000 + e.elapsedTime*1000;
        const b = e.ball; h.update(`${b.pos.x.toFixed(6)},${b.pos.y.toFixed(6)},${b.pos.z.toFixed(6)},${e.player.pos.x.toFixed(5)},${e.player.pos.z.toFixed(5)},${e.opponent.pos.x.toFixed(5)},${e.opponent.pos.z.toFixed(5)};`);
        passi++;
        // colpo: la palla parte (notaLancio) in questo passo di fisica
        const L = e.natpfLancio;
        if (L && L.at !== lancioVisto && L.at >= 0){
          lancioVisto = L.at;
          const chi = L.bound === e.player ? 0 : L.bound === e.opponent ? 1 : (b.lastHitter === 'opponent' ? 1 : 0), a = e[ATT[chi]], rk = a.racketKinematics;
          colpi.push({ t: L.at, tPasso: e.elapsedTime, chi, legato: !!L.bound, p: W(L.p), volee: !!L.volee, vel: W(b.vel), fase: e.phase, tipoPalla: b.shotType, potente: !!b.isPowerShot,
            kind: rk?.swingActive ? PC.strokeKind(rk) : null, shot: rk?.swingShotType || null, side: rk?.swingSide || null, serve: !!rk?.isServe, scambio: b.rallyStrokeCount | 0, rimbalzi: b.bounceCountOnCurrentSide | 0, velAttore: Math.hypot(a.vel?.x || 0, a.vel?.z || 0), fotogramma: F.length });
        }
        if (passi < prossimo) return;
        let n = disegno === 'singhiozzo' ? 2 : disegno;
        if (disegno === 'singhiozzo'){ sing += 2; if (sing > 156){ sing = 0; n = 10 + Math.floor(casoS()*9); } }
        prossimo = passi + n;
        const dtD = (passi - ultimoDisegno)*DT; ultimoDisegno = passi;
        aParte(() => { for (const k of ATT) e._updatePlayerAnimation(e[k], dtD); CH.updateNatpfCharacters(e); });
        F.push({ t: e.elapsedTime, dt: dtD, ph: e.phase, pt: e.phaseTimer, srv: e.score.server === 'opponent' ? 1 : 0, palla: W(b.pos), vPalla: W(b.vel), inGioco: b.inPlay !== false, ultimo: b.lastHitter === 'opponent' ? 1 : 0, A: [leggi(e, e.player), leggi(e, e.opponent)] });
      },
    });
    return { opzioni: { personaggi, mano, disegno, punti, seme, livello, profilo, edizione }, traiettoria: h.digest('hex').slice(0, 16), punti: out.points, scambi: out.rallies, F, colpi, tre };
  } finally {
    if (oraVera) Object.defineProperty(performance, 'now', oraVera); else delete performance.now;
    P3.setPersonaggi3d(undefined); MM.resetMascotModels(); MM.setMascotMode(null); PE.resetCast();
    MV.impostaMovenze(null); PR.impostaPassi(null); CV.impostaContattoVisivo(null); PR.impostaScalaVisiva(null); ED.impostaEdizione(null);
  }
}
