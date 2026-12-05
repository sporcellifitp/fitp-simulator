// B86 · Movenze sui personaggi costruiti nel codice (testa grande, sei parti: busto, testa, due mani, due piedi; le
// braccia e le gambe le disegna natpf_character.updateNatpfActorLimbs tra il busto e mani e piedi). Solo generico.
// La posa di natpf_movenze.js (clip di un giocatore vero) si riporta sui perni del tennista del motore, per quanto le
// sue parti permettono:
//   busto (un pezzo solo): posizione dal bacino della posa, giro = media tra anche e spalle, inclinazione dal busto;
//   testa: resta verso la palla (contro-gira rispetto al busto);
//   piedi: dove li mette la posa (appoggi piantati, passi, alzata) e girati come la punta;
//   mano della racchetta e racchetta: polso della posa rispetto alla spalla, in proporzione al braccio; verso e piatto
//   della racchetta dalle chiavi della clip; intorno all'impatto vale la posa del motore con la racchetta sulla palla
//   (natpf_contatto_visivo.js), come prima; mano libera: polso sinistro della posa.
//   NON si trasferiscono: anche e spalle separate (il busto è rigido), gomiti e ginocchia del riferimento (li decide il
//   disegno degli arti), il tallone che si alza.
// È solo disegno e non lascia tracce nel motore: prima di scrivere si salvano i perni così come li ha lasciati il motore
// e al passo successivo del motore si rimettono (ripristinaToy, chiamata da racket_kinematics.update e da
// player_body_animation.updatePlayerBodyAnimation), così le sue molle e le sue sfumature ripartono dai loro valori.
import * as THREE from 'three';
import { G, movenzeAttive, posaPronta } from './natpf_movenze.js';
import { CONTATTO, pesoContatto, frazioneVista, posaInLinea, quatRacchetta, contattoAttivo } from './natpf_contatto_visivo.js';

// gamba del tennista del motore (anca–caviglia, metri della radice): la scala delle clip per lui
// braccio: metri della radice per metro di braccio del riferimento (braccio del riferimento 0,42 m → 0,52 m: il braccio del
// tennista del motore, che si allunga)
export const TOY = Object.freeze({ gamba: 0.42, braccio: 1.24, spalla: Object.freeze([-0.25, 1.2, 0.05]), spallaS: Object.freeze([0.25, 1.2, 0.05]), anca: 0.56, torso: 0.62, modello: 1.16, piega: 0.4 });
const NOMI = ['hipPivot', 'neckPivot', 'footLPivot', 'footRPivot', 'handLPivot', 'handRPivot'];
const nuovo = () => ({ on: false, p: NOMI.map(() => new THREE.Vector3()), r: NOMI.map(() => new THREE.Euler()), rp: new THREE.Vector3(), rr: new THREE.Euler(),
  // B86 fluidità: ultima posa scritta dalle movenze (per passare all'esultanza di fine punto senza scatto)
  ultima: false, uscita: 9, cw: 0, dg: new THREE.Vector3(), dq: new THREE.Quaternion(), recT: 0, mp: NOMI.map(() => new THREE.Vector3()), mq: NOMI.map(() => new THREE.Quaternion()), mrp: new THREE.Vector3(), mrq: new THREE.Quaternion() });
export const USCITA_TOY = 0.3;
// (audit per il lancio) Arrivo sulla palla. Prima la racchetta seguiva la clip fino al colpo e nel fotogramma del colpo
// saltava sulla posa del motore (0,3–0,6 m in un fotogramma). Ora nell'ultimo tratto il suo percorso si sposta e si gira di
// quanto serve perché la posa della clip nell'istante del colpo coincida con quella che il motore darà (stessa spalla,
// stesso verso, piatto alla rete): quando la palla arriva la racchetta è già lì, e ci arriva in movimento.
// entra: secondi in cui la racchetta raggiunge la posa del motore se il colpo arriva senza preavviso (gesto di chi gioca)
// salto, giro: se lo spostamento chiesto cambia più in fretta di così (m/s, rad/s: il colpo senza preavviso, la previsione che
// cambia dopo il rimbalzo) lo si raggiunge in `entra` secondi invece che in un fotogramma
export const ARRIVO_TOY = Object.freeze({ entra: 0.045, salto: 15, giro: 20 });

// Rimette i perni come li aveva lasciati il motore (se il disegno li aveva spostati). Niente se le movenze non hanno toccato l'attore.
export function ripristinaToy(actor){
  const S = actor?.natpfMovToy;
  if (!S?.on) return false;
  const R = actor.rig;
  if (R) NOMI.forEach((n, i) => { const o = R[n]; if (o){ o.position.copy(S.p[i]); o.rotation.copy(S.r[i]); } });
  if (actor.racketPivot){ actor.racketPivot.position.copy(S.rp); actor.racketPivot.rotation.copy(S.rr); }
  S.on = false;
  return true;
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _g = new THREE.Vector3(), _o = new THREE.Vector3();
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q0 = new THREE.Quaternion(), _e = new THREE.Euler();
const _gc = new THREE.Vector3(), _dc = new THREE.Vector3(), _fc = new THREE.Vector3(), _gs = new THREE.Vector3(), _ds = new THREE.Vector3(), _ss = new THREE.Vector3(), _os = new THREE.Vector3(), _bs = new THREE.Vector3(), _qc = new THREE.Quaternion(), _qs = new THREE.Quaternion(), _qi = new THREE.Quaternion();
const yaw = (J, a, b) => Math.atan2(-(J[a*3 + 2] - J[b*3 + 2]), J[a*3] - J[b*3]);

// Scrive la posa sui perni del tennista del motore. Da chiamare nel disegno, dopo aggiornaMovenze(engine, actor, dt,
// TOY.gamba/gamba della clip) e prima di updateNatpfActorLimbs. Restituisce true se ha scritto.
// (salva i perni del motore, che ripristinaToy rimette prima del suo passo)
function salvaMotore(actor, S, R){
  if (S.on) return;
  for (let i = 0; i < NOMI.length; i++){ const o = R[NOMI[i]]; if (o){ S.p[i].copy(o.position); S.r[i].copy(o.rotation); } }
  if (actor.racketPivot){ S.rp.copy(actor.racketPivot.position); S.rr.copy(actor.racketPivot.rotation); }
  S.on = true;
}
// Esultanza di fine punto (la fa il motore): nei primi USCITA_TOY s i perni passano dall'ultima posa delle movenze alla sua
function uscitaToy(actor, S, R, dt){
  if (!S.ultima || !(S.uscita < USCITA_TOY)) return false;
  salvaMotore(actor, S, R);
  const u = Math.min(1, S.uscita/USCITA_TOY), w = u*u*(3 - 2*u);
  for (let i = 0; i < NOMI.length; i++){
    const o = R[NOMI[i]]; if (!o) continue;
    o.position.lerpVectors(S.mp[i], o.position, w);
    _q.setFromEuler(o.rotation); _q0.copy(S.mq[i]).slerp(_q, w); o.rotation.setFromQuaternion(_q0, o.rotation.order);
  }
  const piv = actor.racketPivot;
  if (piv){ piv.position.lerpVectors(S.mrp, piv.position, w); _q.setFromEuler(piv.rotation); _q0.copy(S.mrq).slerp(_q, w); piv.rotation.setFromQuaternion(_q0, piv.rotation.order); }
  S.uscita = dt > 0 && dt <= 0.25 ? S.uscita + dt : USCITA_TOY;
  return true;
}
export function applicaMovenzeToy(actor, dt = 0){
  const mv = actor?.natpfMov, R = actor?.rig;
  if (!mv?.attivo || !R?.initialized || !movenzeAttive()) return false;
  const S = actor.natpfMovToy || (actor.natpfMovToy = nuovo());
  if (R.reaction?.active) return uscitaToy(actor, S, R, dt);
  salvaMotore(actor, S, R);
  const J = mv.J, k = mv.scala, u = 1/TOY.modello, P0 = posaPronta();
  // --- busto: bacino della posa rispetto all'attesa, giro medio tra anche e spalle, inclinazione del busto
  const yb = yaw(J, G.lhip, G.rhip), ys = yaw(J, G.lsh, G.rsh), giro = yb + 0.5*Math.atan2(Math.sin(ys - yb), Math.cos(ys - yb));
  const tx = J[G.chest*3] - J[0], ty = J[G.chest*3 + 1] - J[1], tz = J[G.chest*3 + 2] - J[2];
  const cg = Math.cos(giro), sg = Math.sin(giro), avanti = tx*sg + tz*cg, fianco = tx*cg - tz*sg;
  const hip = R.hipPivot;
  hip.position.set(J[0]*u, TOY.anca + (J[1] - P0[1]*k)*u, J[2]*u);
  // (inclinazione al più TOY.piega: con la testa grande un busto rigido piegato come quello di una persona sembra cadere)
  const lim = a => Math.max(-TOY.piega, Math.min(TOY.piega, a*0.8));
  hip.rotation.set(lim(Math.atan2(avanti, ty)), giro, -lim(Math.atan2(fianco, ty)), 'YXZ');
  // --- testa: verso la palla (contro il giro del busto)
  const neck = R.neckPivot; neck.rotation.set(0.04, (mv.sguardo || 0) - giro*0.85, 0, 'YXZ');
  // --- piedi (lato della racchetta: perno FootL, il destro della posa)
  for (const [piv, ank, toe, rx] of [[R.footLPivot, G.rank, G.rtoe, -0.105], [R.footRPivot, G.lank, G.ltoe, 0.105]]){
    if (!piv) continue;
    piv.position.set(J[ank*3]*u, 0.08 + Math.max(0, J[ank*3 + 1] - 0.09*k)*u*1.6, J[ank*3 + 2]*u + 0.01);
    piv.rotation.set(0, Math.atan2(J[toe*3] - J[ank*3], J[toe*3 + 2] - J[ank*3 + 2]), 0);
    void rx;
  }
  // --- mani: polso della posa rispetto alla spalla, dalla spalla del tennista (che gira col busto intorno all'anca)
  const spalla = (out, s) => { const x = s[0], y = s[1] - TOY.anca*TOY.modello, z = s[2]; out.set(x*cg + z*sg, y, -x*sg + z*cg); out.x += hip.position.x*TOY.modello; out.y += hip.position.y*TOY.modello; out.z += hip.position.z*TOY.modello; return out; };
  const mano = (out, s, sh, wr) => spalla(out, s).add(_o.set(J[wr*3] - J[sh*3], J[wr*3 + 1] - J[sh*3 + 1], J[wr*3 + 2] - J[sh*3 + 2]).multiplyScalar(TOY.braccio/Math.max(0.2, k)));
  mano(_a, TOY.spalla, G.rsh, G.rwr);                    // pugno della racchetta (metri della radice)
  mano(_b, TOY.spallaS, G.lsh, G.lwr);                   // mano libera
  _d.set(mv.dir[0], mv.dir[1], mv.dir[2]).normalize();
  const piv = actor.racketPivot, rm = actor.racketMesh;
  if (piv && rm){
    const rs = rm.scale?.y || 1.22, Lg = CONTATTO.grip*rs;
    if (mv.dueMani) _a.copy(_b).addScaledVector(_d, -0.17*rs);
    // mira: il percorso della mano si sposta verso il punto in cui arriverà la palla
    const arrivo = contattoAttivo();
    if (!arrivo && mv.mira.w > 1e-3 && mv.contatto){
      const C = mv.contatto, sc = TOY.braccio/Math.max(0.2, k);
      spalla(_c, TOY.spalla); _g.set(mv.mira.x, mv.mira.y, mv.mira.z);
      posaInLinea(_c, _g, CONTATTO.center*rs, Lg, CONTATTO.braccio.toy, _x, _y, _c);
      _x.addScaledVector(_y, Lg);                                                   // pugno voluto all'impatto
      _z.set(TOY.spalla[0], TOY.spalla[1], TOY.spalla[2]).add(_o.set(C.wr[0] - C.sh[0], C.wr[1] - C.sh[1], C.wr[2] - C.sh[2]).multiplyScalar(sc));
      _x.sub(_z); const dl = _x.length(); if (dl > 0.6) _x.multiplyScalar(0.6/dl);
      _a.addScaledVector(_x, mv.mira.w);
    }
    // racchetta: nel pugno, col verso e il piatto della clip
    _y.copy(_d); _z.set(mv.face[0], mv.face[1], mv.face[2]); _z.addScaledVector(_y, -_z.dot(_y));
    if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1).addScaledVector(_y, -_y.z);
    _z.normalize(); _x.crossVectors(_y, _z);
    _q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
    _g.copy(_a).addScaledVector(_d, -Lg);                                           // fondello
    // intorno all'impatto vale la posa del motore (racchetta sulla palla), poi si torna alla clip
    const rk = actor.racketKinematics;
    let we = rk?.swingActive ? pesoContatto(frazioneVista(rk), actor.natpfContatto?.volee, true) : 0;
    if (arrivo){
      const W = mv.mira.w;
      if (W > 1e-3 && mv.Jc){
        // la racchetta della clip nell'istante del colpo: busto, spalla e polso di quell'istante (mv.Jc), verso e piatto (mv.dirC, mv.faceC)
        const Jc = mv.Jc, sc = TOY.braccio/Math.max(0.2, k), ybc = yaw(Jc, G.lhip, G.rhip), ysc = yaw(Jc, G.lsh, G.rsh);
        const gc = ybc + 0.5*Math.atan2(Math.sin(ysc - ybc), Math.cos(ysc - ybc)), cc = Math.cos(gc), sn = Math.sin(gc);
        const sp = mv.dueMani ? TOY.spallaS : TOY.spalla, sh = mv.dueMani ? G.lsh : G.rsh, wr = mv.dueMani ? G.lwr : G.rwr, sy = sp[1] - TOY.anca*TOY.modello;
        _dc.set(mv.dirC[0], mv.dirC[1], mv.dirC[2]).normalize();
        _gc.set(sp[0]*cc + sp[2]*sn + Jc[0]*u*TOY.modello, sy + (TOY.anca + (Jc[1] - P0[1]*k)*u)*TOY.modello, -sp[0]*sn + sp[2]*cc + Jc[2]*u*TOY.modello)
          .add(_o.set(Jc[wr*3] - Jc[sh*3], Jc[wr*3 + 1] - Jc[sh*3 + 1], Jc[wr*3 + 2] - Jc[sh*3 + 2]).multiplyScalar(sc))
          .addScaledVector(_dc, -(mv.dueMani ? 0.17*rs : 0) - Lg);                                  // fondello nell'istante del colpo
        _fc.set(mv.faceC[0], mv.faceC[1], mv.faceC[2]); _fc.addScaledVector(_dc, -_fc.dot(_dc));
        if (_fc.lengthSq() < 1e-6) _fc.set(0, 0, 1).addScaledVector(_dc, -_dc.z);
        _fc.normalize(); _x.crossVectors(_dc, _fc);
        _qc.setFromRotationMatrix(_m.makeBasis(_x, _dc, _fc));
        // la posa che il motore darà nel colpo (come natpf_contatto_visivo.posaContatto), con la palla dove è prevista
        const s = CONTATTO.spalla.toy;
        _bs.set(mv.mira.x, mv.mira.y, mv.mira.z); _ss.set(s[0], s[1], s[2]);
        if (_bs.x > 0.05) _os.set(0, s[1], s[2] + 0.07); else _os.copy(_ss);
        posaInLinea(_ss, _bs, CONTATTO.center*rs, Lg, CONTATTO.braccio.toy, _gs, _ds, _os);
        quatRacchetta(_ds, _qs, 0);
        // spostamento e giro del percorso, con il peso della mira
        _gs.sub(_gc).multiplyScalar(W);
        _qs.multiply(_qc.invert()); _qi.identity().slerp(_qs, W);
      } else { _gs.set(0, 0, 0); _qi.identity(); }
      // (se cambiano di colpo si raggiungono in ARRIVO_TOY.entra s)
      let segue = 1;
      if (dt > 0 && dt <= 0.25 && S.ultima){
        if (S.recT <= 0 && (_gs.distanceTo(S.dg) > ARRIVO_TOY.salto*dt || S.dq.angleTo(_qi) > ARRIVO_TOY.giro*dt)) S.recT = ARRIVO_TOY.entra;
        if (S.recT > 0){ segue = Math.min(1, dt/S.recT); S.recT -= dt; }
      } else S.recT = 0;
      S.dg.lerp(_gs, segue); S.dq.slerp(_qi, segue);
      _g.add(S.dg); _q.premultiply(S.dq);
      // colpo senza preavviso: la posa del motore si raggiunge in ARRIVO_TOY.entra s, non in un fotogramma
      // (audit per il lancio, §2: dal 05/12 anche il servizio, con il lancio disegnato)
      if (!mv.atteso && we > S.cw && dt > 0) we = Math.min(we, S.cw + dt/ARRIVO_TOY.entra);
      S.cw = we;
    }
    if (we > 1e-3){ _g.lerp(S.rp, we); _q0.setFromEuler(S.rr); _q.slerp(_q0, we); }
    if (arrivo || we > 1e-3) _a.copy(_g).addScaledVector(_y.set(0, 1, 0).applyQuaternion(_q), Lg);
    piv.position.copy(_g); piv.rotation.copy(_e.setFromQuaternion(_q, piv.rotation.order));
  }
  // perni delle mani (nel modello: metri della radice / scala del modello)
  if (R.handRPivot){ R.handRPivot.position.set(_a.x*u, _a.y*u, _a.z*u); }
  if (R.handLPivot){
    // mano libera sulla racchetta (attesa, rovescio a due mani): sul cuore della racchetta
    // (B94, generico: con la palla nella mano del lancio la mano libera lascia la racchetta)
    const ML = actor.natpfManoLancio, wl = ML?.w || 0;
    if (mv.freeW > 1e-3 && piv){ _c.set(0, 0.27*(rm?.scale?.y || 1.22), 0).applyEuler(piv.rotation).add(piv.position); _b.lerp(_c, mv.freeW*(1 - wl)); }
    R.handLPivot.position.set(_b.x*u, _b.y*u, _b.z*u);
    // B94 (generico, natpf_lancio_mano.js): mano del lancio, con la palla nella carica e a braccio teso dopo il rilascio
    if (wl > 1e-3 && R.handLPivot.parent){ R.handLPivot.parent.updateWorldMatrix(true, false); _c.copy(ML.p); R.handLPivot.parent.worldToLocal(_c); R.handLPivot.position.lerp(_c, wl); }
  }
  // ultima posa delle movenze (per l'uscita verso l'esultanza)
  for (let i = 0; i < NOMI.length; i++){ const o = R[NOMI[i]]; if (o){ S.mp[i].copy(o.position); S.mq[i].setFromEuler(o.rotation); } }
  if (piv){ S.mrp.copy(piv.position); S.mrq.setFromEuler(piv.rotation); }
  S.ultima = true; S.uscita = 0;
  return true;
}
