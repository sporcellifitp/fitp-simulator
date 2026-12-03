// Presa e gesti del telefono in 3D vero (B98.10 · richiesta dell'utente del 03/12/2026: «migliora anche le schermate per
// l'impugnatura del telefono che sono 2D e poco comprensibili. Go all out con modelli 3D per far capire come impugnare e
// come muovere il cellulare»).
//
// Una figura a solidi (three.js, la stessa libreria del gioco): telefono con schermo e fotocamere, mano con le dita che
// si chiudono attorno al bordo, avambraccio, braccio, busto, testa, gambe e braccio libero, palla, scia della punta e arco
// del colpo. La camera gira attorno alla figura: è il giro che fa capire il volume (prima due viste piatte).
//
// FONDAMENTA (CLAUDE.md, regola del 02/12): la posa NON si inventa qui. Ogni fotogramma si legge da
// natpf_gesture_pose.gesturePose(id, t, { rig: true }): la stessa catena fisica del braccio (lunghezze costanti) e lo
// stesso moto che test/natpf-gesture-demo fa riconoscere al rilevatore vero del telefono. Questo modulo aggiunge solo i
// solidi, la luce e la camera. Animazione nativa (codice sui modelli), niente immagini o video generati.
//
// Stessa interfaccia di NatpfGestureDemo (mount, setSize, play, stop, available, pose): chi la usa non cambia.
//   const d = getPresa3D('guida'); d.mount(el); d.play('grip', { hand: 'right' });  …  d.stop()
// Senza WebGL (o nei test, senza DOM) available è false: chi la usa ripiega sul disegno di prima (demoGesti).
// Mancino: la stessa figura allo specchio (come NatpfGestureDemo). Edizione della fiera: resta il disegno di prima
// (natpf_edition.gesti3D), così NATPF Simulator non cambia.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GESTURES, GRIP_STYLE } from './natpf_gesture_motion.js';
import { gesturePose, gesturePlan, gestureBall, gestureFreeHand, camSpec, setFor, fingerChain, HAND, HAND_RACCHETTA, HAND_MARTELLO, PHONE, BALL_R,
  add, sub, mul, len, norm, lerp, qrot, qslerp, D } from './natpf_gesture_pose.js';
import { freeArm, getGestureDemo } from './natpf_gesture_demo.js';
import { gesti3D } from './natpf_edition.js';

/* ---------- colori (palette «Stadio» di Super Shot) ---------- */
export const COLORI_3D = Object.freeze({ pelle: 0xeeb08a, maglia: 0xf4f6fb, calzoni: 0x1c2230, scarpe: 0xc8f031, cappello: 0x10131a, telefono: 0x161b28,
  dorso: 0x2a3242, lente: 0x0a0d14, palla: 0xd9f23a, lime: 0xc8f031, occhi: 0x10131a });
const clamp01 = x => Math.max(0, Math.min(1, x));
const liscio = u => { u = clamp01(u); return u*u*(3 - 2*u); };

/* ---------- mano nel riferimento del telefono (m), con le dita più o meno chiuse ---------- */
const MANI = Object.freeze({ racchetta: HAND_RACCHETTA, palmo: HAND, martello: HAND_MARTELLO });
const mm = v => v.map(x => x/1000);
// k = 1: la presa insegnata (gli stessi punti di gestureRig); k = 0: mano aperta, dita distese, pollice scostato dal bordo
export function manoLocale(grip = GRIP_STYLE, k = 1){
  const H = MANI[grip] || MANI.racchetta; k = clamp01(k);
  return {
    polso: mm(H.wrist), palmo: H.heel.map(h => ({ p: mm(h.slice(0, 3)), r: h[3]/1000 })),
    dita: H.fingers.map(f => ({ nome: f.name, r: f.r.map(x => x/1000),
      pts: fingerChain({ ...f, flex: f.flex.map(a => a*(.24 + .76*k)) }, H.palmN).map(mm) })),
    pollice: { r: H.thumb.r.map(x => x/1000), pts: H.thumb.pts.map((p, i) => mm(add(p, mul([16, -3, -12], (1 - k)*i/3)))) },
  };
}
// quanto il telefono è staccato dal palmo quando la mano è aperta (m, riferimento del telefono: verso lo schermo e un poco su)
export const STACCO = Object.freeze([.012, .02, .085]);

/* ---------- la scheda «Presa»: la mano si apre, il telefono si appoggia, le dita si chiudono ---------- */
// tempi (s) dentro il ciclo della scheda (STILL_TIMING.grip): aperta, chiusura, tenuta, riapertura alla fine
export const PRESA_TEMPI = Object.freeze({ aperta: .7, chiusa: 2.0, riapre: .6 });
export function aperturaPresa(t, ciclo){
  const T = PRESA_TEMPI, tt = ((t % ciclo) + ciclo) % ciclo;
  if (tt < T.aperta) return 0;
  if (tt < T.chiusa) return liscio((tt - T.aperta)/(T.chiusa - T.aperta));
  if (tt > ciclo - T.riapre) return 1 - liscio((tt - (ciclo - T.riapre))/T.riapre);
  return 1;
}
// le tre cose da guardare nella presa: punto della figura e testo
export const ETICHETTE_PRESA = Object.freeze([
  // (richiesta dell'utente del 03/12: si dice «punta» del telefono e la si indica: la riga parte dalla punta)
  Object.freeze({ id: 'cima', testo: 'Punta in avanti' }),
  Object.freeze({ id: 'pollice', testo: 'Pollice lungo il bordo' }),
  Object.freeze({ id: 'dita', testo: 'Dita sotto, attorno al bordo' }),
]);

/* ---------- la figura di un fotogramma: capsule, sfere, telefono, busto, testa, palla (destro; il mancino è lo specchio) ---------- */
const GAMBE = Object.freeze({ anca: [.105, -.17, 0], ginocchio: [.12, -.56, .01], caviglia: [.13, -.93, -.01], punta: [.14, -.975, -.15] });
export const CORPO_3D = Object.freeze({ collo: [[0, .4, -.005], [0, .56, -.015]], testa: [0, .655, -.02], testaR: .112, spallaL: [-.19, .42, 0], spallaR: .058 });
export function figura3D(id, t, { grip = GRIP_STYLE, set = undefined, apertura = 1 } = {}){
  const gid = GESTURES[id] ? id : 'ready';
  const pose = gesturePose(gid, t, { hand: 'right', grip, set, rig: true }), ch = pose.chain, R = pose.rig;
  const k = clamp01(apertura), M = manoLocale(grip, k);
  const T = v => add(pose.pos, qrot(pose.q, v));
  const capsule = [], sfere = [];
  const cap = (kk, a, b, ra, rb, m) => capsule.push({ k: kk, a, b, ra, rb, m });
  // mano: dita, pollice, metacarpi (dal polso alle nocche), palmo
  M.dita.forEach((f, i) => { for (let s = 0; s < 3; s++) cap(`dito${i}${s}`, T(f.pts[s]), T(f.pts[s + 1]), f.r[s], f.r[s + 1], 'pelle'); });
  for (let s = 0; s < 3; s++) cap(`pollice${s}`, T(M.pollice.pts[s]), T(M.pollice.pts[s + 1]), M.pollice.r[s], M.pollice.r[s + 1], 'pelle');
  M.dita.forEach((f, i) => cap(`meta${i}`, T(lerp(M.palmo[0].p, M.palmo[1].p, i/3)), T(f.pts[0]), .0165, f.r[0] + .0032, 'pelle'));
  M.palmo.forEach((h, i) => sfere.push({ k: `palmo${i}`, p: T(h.p), r: h.r, m: 'pelle' }));
  const W = T(M.polso);
  sfere.push({ k: 'polso', p: W, r: .0255, m: 'pelle' });
  // braccio che gioca: avambraccio, braccio (pelle), manica e spalla (maglia)
  const E = ch.E, S = ch.S, manica = lerp(S, E, .45);
  cap('avambraccio', W, E, .027, .04, 'pelle');
  cap('braccio', E, manica, .042, .047, 'pelle');
  cap('manica', manica, S, .052, .055, 'maglia');
  sfere.push({ k: 'spallaR', p: S, r: CORPO_3D.spallaR, m: 'maglia' });
  // busto, collo, testa
  const at = v => add(ch.pelvis, qrot(ch.trunk, v));
  const SL = at(CORPO_3D.spallaL);
  sfere.push({ k: 'spallaL', p: SL, r: CORPO_3D.spallaR, m: 'maglia' });
  cap('collo', at(CORPO_3D.collo[0]), at(CORPO_3D.collo[1]), .054, .05, 'pelle');
  // gambe: le anche girano con il busto a metà, ginocchia e piedi (fermi a terra) a un quarto (come NatpfGestureDemo)
  const meta = qslerp([0, 0, 0, 1], ch.trunk, .5), quarto = qslerp([0, 0, 0, 1], ch.trunk, .25), atQ = (q, v) => add(ch.pelvis, qrot(q, v));
  for (const [nome, sg] of [['R', 1], ['L', -1]]){
    const x = v => [sg*v[0], v[1], v[2]];
    const anca = atQ(meta, x(GAMBE.anca)), gin = atQ(quarto, x(GAMBE.ginocchio)), cav = atQ(quarto, x(GAMBE.caviglia)), punta = atQ(quarto, x(GAMBE.punta));
    cap(`coscia${nome}`, anca, gin, .092, .066, 'calzoni'); cap(`gamba${nome}`, gin, cav, .056, .042, 'pelle'); cap(`piede${nome}`, cav, punta, .048, .04, 'scarpe');
  }
  // braccio libero (lancio del servizio, equilibrio del rovescio, altrimenti lungo il fianco)
  const A = freeArm(pose, gestureFreeHand(gid, t, { hand: 'right', grip, set }));
  if (A){
    const man = lerp(A.S, A.E, .45);
    cap('liberoManica', A.S, man, .055, .052, 'maglia'); cap('liberoBraccio', man, A.E, .047, .042, 'pelle'); cap('liberoAvambraccio', A.E, A.W, .04, .028, 'pelle');
    sfere.push({ k: 'liberoMano', p: A.W, r: .046, m: 'pelle' });
  }
  return { id: gid, pose, capsule, sfere, apertura: k,
    telefono: { pos: T(mul(STACCO, 1 - k)), q: pose.q }, busto: { pos: ch.pelvis, q: ch.trunk }, testa: { pos: at(CORPO_3D.testa), q: ch.trunk, r: CORPO_3D.testaR },
    palla: gestureBall(gid, t, { hand: 'right', grip, set }),
    punti: { cima: R.phone.tip, base: R.phone.base, polso: W, gomito: E, spalla: S, spallaL: SL, testa: at(CORPO_3D.testa), bacino: ch.pelvis,
      pollice: T(M.pollice.pts[3]), dita: T(M.dita[1].pts[2]) } };
}

/* ---------- inquadratura e camera (funzioni pure) ---------- */
export const CAMERA_3D = Object.freeze({ fov: 26, giro: 16, periodo: 9, margine: 1.12 });
const inquadrature = new Map();
// centro e raggio della sfera che contiene il gesto intero (stretta: solo braccio e telefono, per i riquadri piccoli)
export function inquadra(id, { grip = GRIP_STYLE, set = undefined, stretta = false } = {}){
  const key = `${id}|${grip}|${set}|${stretta}`; if (inquadrature.has(key)) return inquadrature.get(key);
  const P = gesturePlan(GESTURES[id] ? id : 'ready', { grip, ...(set ? { set } : {}) }), pts = [], N = P.still ? 1 : 48;
  for (let i = 0; i < N; i++){
    const F = figura3D(id, P.total*i/N, { grip, set }), p = F.punti;
    if (id === 'grip'){ pts.push(p.cima, p.base, p.polso, p.pollice, p.dita, lerp(p.polso, p.gomito, .2)); continue; }
    pts.push(p.cima, p.base, p.polso, p.gomito, p.spalla);
    if (!stretta) pts.push(add(p.testa, [0, .11, 0]), p.spallaL, add(p.bacino, [.16, -.3, 0]), add(p.bacino, [-.16, -.3, 0]));
    else pts.push(p.testa);
  }
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const q of pts) for (let a = 0; a < 3; a++){ lo[a] = Math.min(lo[a], q[a]); hi[a] = Math.max(hi[a], q[a]); }
  const centro = mul(add(lo, hi), .5), raggio = Math.max(...pts.map(q => len(sub(q, centro)))) + (id === 'grip' ? .05 : .06);
  const o = Object.freeze({ centro: Object.freeze(centro), raggio });
  inquadrature.set(key, o); return o;
}
const ruotaY = (v, a) => [v[0]*Math.cos(a) + v[2]*Math.sin(a), v[1], -v[0]*Math.sin(a) + v[2]*Math.cos(a)];
// direzione soggetto → camera al tempo T (s dall'inizio): la camera della scheda (natpf_gesture_pose CAMERAS, le stesse
// del disegno di prima) più un giro lento attorno alla verticale; nella presa il giro tra le due viste della scheda.
// specchio: l'immagine va ribaltata (camere «allo specchio» del B17.1: chi guarda vede il proprio braccio dalla sua parte)
export function vistaCamera(id, T, { hand = 'right', grip = GRIP_STYLE, set = setFor(grip, id), aspetto = 1, stretta = false } = {}){
  const gid = GESTURES[id] ? id : 'ready', C = camSpec(gid, set) || camSpec('ready', set), I = inquadra(gid, { grip, set, stretta });
  let dir, specchio;
  if (C.views){
    const [a, b] = (C.viewsBy?.[grip] || C.views).map(norm), [ha, m1, hb, m2] = C.seq || [3, 1.5, 3, 1.5], tot = ha + m1 + hb + m2, tt = ((T % tot) + tot) % tot;
    const u = tt < ha ? 0 : tt < ha + m1 ? liscio((tt - ha)/m1) : tt < ha + m1 + hb ? 1 : 1 - liscio((tt - ha - m1 - hb)/m2);
    // giro sull'arco tra le due viste, con un piccolo dondolio anche nelle soste (la figura non resta mai piatta)
    dir = ruotaY(norm(lerp(a, b, u)), Math.sin(2*Math.PI*T/4.5)*5*D);
    specchio = !!C.mirrorBy?.[grip];
  } else {
    dir = ruotaY(norm(C.dir), Math.sin(2*Math.PI*T/CAMERA_3D.periodo)*CAMERA_3D.giro*D);
    specchio = !!C.mirror;
  }
  const v = CAMERA_3D.fov*D, h = 2*Math.atan(Math.tan(v/2)*aspetto), dist = I.raggio*CAMERA_3D.margine/Math.sin(Math.min(v, h)/2);
  return { pos: add(I.centro, mul(dir, dist)), guarda: I.centro, fov: CAMERA_3D.fov, dist, raggio: I.raggio, specchio: specchio !== (hand === 'left') };
}
// arco del colpo: i punti del centro del telefono dall'accelerazione alla fine dell'accompagnamento (m, campo)
export function arcoColpo(id, { grip = GRIP_STYLE, set = undefined } = {}){
  const P = gesturePlan(GESTURES[id] ? id : 'ready', { grip, ...(set ? { set } : {}) }); if (P.still) return [];
  const fasi = P.phases.filter(f => ['accelerazione', 'impatto', 'accompagnamento', 'battuta'].includes(f.id)); if (!fasi.length) return [];
  const da = fasi[0].from, a = fasi[fasi.length - 1].to, pts = [];
  for (let i = 0; i <= 24; i++) pts.push(P.raw(da + (a - da)*i/24).pos);
  return pts;
}

/* ---------- solidi ---------- */
const Y = new THREE.Vector3(0, 1, 0);
function capsulaGeo(L, ra, rb){
  const cil = new THREE.CylinderGeometry(rb, ra, L, 24, 1, true), s1 = new THREE.SphereGeometry(ra, 24, 14), s2 = new THREE.SphereGeometry(rb, 24, 14);
  s1.translate(0, -L/2, 0); s2.translate(0, L/2, 0);
  return mergeGeometries([cil, s1, s2]);
}
function rettangoloTondo(w, h, r){
  const s = new THREE.Shape(), x = -w/2, y = -h/2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI/2, 0, false); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI/2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI/2, Math.PI, false); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI*1.5, false);
  return s;
}
// busto: anelli ellittici nel riferimento del bacino (y, raggio x, raggio z), chiuso sopra e sotto; sotto la vita i calzoncini
const ANELLI = Object.freeze([[-.285, .08, .07, 1], [-.2, .165, .115, 1], [-.075, .152, .108, 1], [-.075, .15, .106, 0], [.06, .15, .105, 0], [.22, .175, .118, 0], [.36, .185, .1, 0], [.425, .13, .075, 0], [.445, .06, .05, 0]]);
function bustoGeo(){
  const N = 28, pos = [], col = [], idx = [], cm = new THREE.Color(COLORI_3D.maglia), cc = new THREE.Color(COLORI_3D.calzoni);
  ANELLI.forEach(([y, rx, rz, calz]) => { for (let i = 0; i < N; i++){ const a = i/N*2*Math.PI; pos.push(rx*Math.cos(a), y, rz*Math.sin(a)); const c = calz ? cc : cm; col.push(c.r, c.g, c.b); } });
  for (let j = 0; j < ANELLI.length - 1; j++) for (let i = 0; i < N; i++){ const a = j*N + i, b = j*N + (i + 1)%N, c = a + N, d = b + N; idx.push(a, c, b, b, c, d); }
  const giu = pos.length/3; pos.push(0, ANELLI[0][0] - .02, 0); col.push(cc.r, cc.g, cc.b);
  const su = giu + 1, ult = (ANELLI.length - 1)*N; pos.push(0, ANELLI[ANELLI.length - 1][0] + .015, 0); col.push(cm.r, cm.g, cm.b);
  for (let i = 0; i < N; i++){ idx.push(giu, i, (i + 1)%N); idx.push(su, ult + (i + 1)%N, ult + i); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// schermo del telefono: una freccia verso la punta e un anello, simmetrici (allo specchio restano uguali)
function schermoTexture(){
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = 160; c.height = 328; const x = c.getContext('2d'); if (!x) return null;
  const g = x.createLinearGradient(0, 0, 0, 328); g.addColorStop(0, '#22346e'); g.addColorStop(1, '#101a3c'); x.fillStyle = g; x.fillRect(0, 0, 160, 328);
  x.strokeStyle = '#c8f031'; x.lineWidth = 15; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(40, 104); x.lineTo(80, 56); x.lineTo(120, 104); x.moveTo(80, 60); x.lineTo(80, 178); x.stroke();
  x.globalAlpha = .28; x.lineWidth = 5; x.beginPath(); x.roundRect?.(26, 232, 108, 62, 14); x.stroke(); x.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function ombraTexture(){
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); if (!x) return null;
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(16,19,26,.34)'); g.addColorStop(1, 'rgba(16,19,26,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// La scena: si costruisce una volta, poi aggiorna(figura) sposta i solidi. Senza renderer: vale anche nei test.
export class Scena3D {
  constructor(){
    const C = COLORI_3D;
    this.scene = new THREE.Scene(); this.figura = new THREE.Group(); this.scene.add(this.figura);
    const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .62, metalness: 0, ...o });
    this.mat = { pelle: std(C.pelle, { roughness: .7 }), maglia: std(C.maglia, { roughness: .8 }), calzoni: std(C.calzoni, { roughness: .8 }), scarpe: std(C.scarpe, { roughness: .5 }),
      cappello: std(C.cappello), telefono: std(C.telefono, { roughness: .35, metalness: .4 }), dorso: std(C.dorso, { roughness: .4, metalness: .3 }), lente: std(C.lente, { roughness: .15, metalness: .6 }),
      palla: std(C.palla, { roughness: .8, emissive: 0x3a4208 }), busto: std(0xffffff, { roughness: .8, vertexColors: true }) };
    this.capsule = new Map(); this.sfere = new Map(); this.sferaGeo = new THREE.SphereGeometry(1, 24, 16);
    // luci: cielo morbido, luce principale e controluce lime; seguono la camera (la figura è sempre illuminata di tre quarti)
    this.luci = new THREE.Group(); this.scene.add(this.luci);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xb4bdd0, 1.5));
    const chiave = new THREE.DirectionalLight(0xffffff, 2.1); chiave.position.set(-.5, .9, .8); this.luci.add(chiave, chiave.target);
    const contro = new THREE.DirectionalLight(C.lime, 1.1); contro.position.set(.7, .5, -1); this.luci.add(contro, contro.target);
    // busto e testa (cappellino con la visiera: si capisce da che parte guarda)
    this.busto = new THREE.Mesh(bustoGeo(), this.mat.busto); this.figura.add(this.busto);
    this.testa = new THREE.Group(); this.figura.add(this.testa);
    const r = CORPO_3D.testaR;
    this.testa.add(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), this.mat.pelle));
    const cap = new THREE.Mesh(new THREE.SphereGeometry(r*1.045, 28, 12, 0, 2*Math.PI, 0, Math.PI*.46), this.mat.cappello); cap.rotation.x = -.16; this.testa.add(cap);
    const visiera = new THREE.Mesh(new THREE.CylinderGeometry(r*.92, r*.92, .01, 24, 1, false, Math.PI*.62, Math.PI*.76), this.mat.cappello); visiera.position.set(0, r*.34, -r*.42); visiera.rotation.x = .12; this.testa.add(visiera);
    const fascia = new THREE.Mesh(new THREE.TorusGeometry(r*1.02, .007, 8, 32), new THREE.MeshStandardMaterial({ color: C.lime, roughness: .5 })); fascia.rotation.x = Math.PI/2 - .16; fascia.position.y = r*.3; this.testa.add(fascia);
    for (const sx of [-1, 1]){ const o = new THREE.Mesh(this.sferaGeo, new THREE.MeshStandardMaterial({ color: C.occhi, roughness: .3 })); o.scale.setScalar(.0125); o.position.set(sx*.036, .008, -r*.93); this.testa.add(o); }
    // telefono: corpo ad angoli tondi, schermo acceso, isola delle fotocamere sul dorso
    this.telefono = new THREE.Group(); this.figura.add(this.telefono);
    const sm = .0012, corpo = new THREE.ExtrudeGeometry(rettangoloTondo(PHONE.w - 2*sm, PHONE.h - 2*sm, PHONE.r), { depth: PHONE.d - 2*sm, bevelEnabled: true, bevelThickness: sm, bevelSize: sm, bevelSegments: 3, curveSegments: 10 });
    corpo.translate(0, 0, -(PHONE.d - 2*sm)/2);
    this.telefono.add(new THREE.Mesh(corpo, this.mat.telefono));
    const sw = PHONE.w - .007, sh = PHONE.h - .007, vetro = new THREE.ShapeGeometry(rettangoloTondo(sw, sh, PHONE.r - .003), 10), uv = vetro.attributes.uv, pp = vetro.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i)/sw + .5, pp.getY(i)/sh + .5);
    const tex = schermoTexture();
    this.schermo = new THREE.Mesh(vetro, new THREE.MeshBasicMaterial(tex ? { map: tex } : { color: 0x22346e })); this.schermo.position.z = PHONE.d/2 + .0004; this.telefono.add(this.schermo);
    const dorso = new THREE.Mesh(new THREE.ShapeGeometry(rettangoloTondo(sw, sh, PHONE.r - .003), 10), this.mat.dorso); dorso.rotation.y = Math.PI; dorso.position.z = -PHONE.d/2 - .0004; this.telefono.add(dorso);
    const isola = new THREE.Mesh(new THREE.ExtrudeGeometry(rettangoloTondo(.03, .034, .008), { depth: .0016, bevelEnabled: false }), this.mat.lente); isola.rotation.y = Math.PI; isola.position.set(PHONE.w/2 - .024, PHONE.h/2 - .027, -PHONE.d/2 - .0002); this.telefono.add(isola);
    for (const dy of [-.008, .008]){ const l = new THREE.Mesh(new THREE.CylinderGeometry(.0056, .0056, .0012, 20), new THREE.MeshStandardMaterial({ color: 0x3d5fae, roughness: .1, metalness: .8 })); l.rotation.x = Math.PI/2; l.position.set(PHONE.w/2 - .024, PHONE.h/2 - .027 + dy, -PHONE.d/2 - .0024); this.telefono.add(l); }
    // palla, lampo dell'impatto, ombra a terra
    this.palla = new THREE.Mesh(this.sferaGeo, this.mat.palla); this.palla.scale.setScalar(BALL_R); this.palla.visible = false; this.figura.add(this.palla);
    this.lampo = new THREE.Mesh(this.sferaGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); this.lampo.visible = false; this.figura.add(this.lampo);
    const ot = ombraTexture();
    this.ombra = new THREE.Mesh(new THREE.CircleGeometry(.62, 40), new THREE.MeshBasicMaterial(ot ? { map: ot, transparent: true, depthWrite: false } : { color: 0x10131a, transparent: true, opacity: .12, depthWrite: false }));
    this.ombra.rotation.x = -Math.PI/2; this.ombra.position.y = .002; this.figura.add(this.ombra);
    // scia della punta (nastro tra cima e base del telefono negli ultimi istanti) e arco del colpo con la punta
    this.sciaN = 18;
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(this.sciaN*2*3), 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(this.sciaN*2*4), 4));
    const si = []; for (let i = 0; i < this.sciaN - 1; i++){ const a = i*2; si.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } sg.setIndex(si);
    this.scia = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false })); this.scia.frustumCulled = false; this.scia.visible = false; this.figura.add(this.scia);
    this.arco = new THREE.Group(); this.figura.add(this.arco); this.arcoKey = '';
  }
  _capsula(c){
    let m = this.capsule.get(c.k);
    if (!m){ const L0 = Math.max(.004, len(sub(c.b, c.a))); m = new THREE.Mesh(capsulaGeo(L0, c.ra, c.rb), this.mat[c.m] || this.mat.pelle); m.userData.L0 = L0; this.capsule.set(c.k, m); this.figura.add(m); }
    return m;
  }
  // sposta i solidi sulla figura del fotogramma (figura3D)
  aggiorna(F){
    const v = new THREE.Vector3(), visti = new Set();
    for (const c of F.capsule){
      const m = this._capsula(c), d = sub(c.b, c.a), L = len(d) || 1e-6; visti.add(c.k);
      m.position.set((c.a[0] + c.b[0])/2, (c.a[1] + c.b[1])/2, (c.a[2] + c.b[2])/2);
      m.quaternion.setFromUnitVectors(Y, v.set(d[0]/L, d[1]/L, d[2]/L)); m.scale.set(1, L/m.userData.L0, 1); m.visible = true;
    }
    for (const [k, m] of this.capsule) if (!visti.has(k)) m.visible = false;
    visti.clear();
    for (const s of F.sfere){
      let m = this.sfere.get(s.k); if (!m){ m = new THREE.Mesh(this.sferaGeo, this.mat[s.m] || this.mat.pelle); this.sfere.set(s.k, m); this.figura.add(m); }
      m.position.set(...s.p); m.scale.setScalar(s.r); m.visible = true; visti.add(s.k);
    }
    for (const [k, m] of this.sfere) if (!visti.has(k)) m.visible = false;
    this.telefono.position.set(...F.telefono.pos); this.telefono.quaternion.set(...F.telefono.q);
    this.busto.position.set(...F.busto.pos); this.busto.quaternion.set(...F.busto.q);
    this.testa.position.set(...F.testa.pos); this.testa.quaternion.set(...F.testa.q);
    this.palla.visible = !!F.palla; if (F.palla) this.palla.position.set(...F.palla);
    this.ombra.position.x = F.busto.pos[0]; this.ombra.position.z = F.busto.pos[2];
    return this;
  }
  // scia: campioni [{ cima, base }] dal più vecchio al più recente (vuoto: spenta)
  mettiScia(campioni){
    const n = campioni.length; this.scia.visible = n > 1; if (n < 2) return;
    const P = this.scia.geometry.attributes.position, K = this.scia.geometry.attributes.color, c = new THREE.Color(COLORI_3D.lime);
    for (let i = 0; i < this.sciaN; i++){
      const s = campioni[Math.min(n - 1, Math.round(i/(this.sciaN - 1)*(n - 1)))], a = (i/(this.sciaN - 1))**1.6*.62;
      P.setXYZ(i*2, ...s.cima); P.setXYZ(i*2 + 1, ...s.base); K.setXYZW(i*2, c.r, c.g, c.b, a); K.setXYZW(i*2 + 1, c.r, c.g, c.b, a*.25);
    }
    P.needsUpdate = true; K.needsUpdate = true;
  }
  // arco del colpo: tubo sottile lungo il percorso del telefono, con la punta di freccia alla fine
  mettiArco(key, pts){
    if (key === this.arcoKey) return; this.arcoKey = key;
    for (const m of [...this.arco.children]){ this.arco.remove(m); m.geometry.dispose(); }
    if (!pts || pts.length < 3) return;
    const curva = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), mat = this._matArco ||= new THREE.MeshBasicMaterial({ color: COLORI_3D.lime, transparent: true, opacity: .5, depthWrite: false });
    this.arco.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 40, .007, 8, false), mat));
    const fine = curva.getPoint(1), tg = curva.getTangent(1), punta = new THREE.Mesh(new THREE.ConeGeometry(.026, .07, 16), mat);
    punta.position.copy(fine).addScaledVector(tg, .03); punta.quaternion.setFromUnitVectors(Y, tg); this.arco.add(punta);
  }
  // camera e luci per una vista (vistaCamera)
  metti(camera, V){
    camera.position.set(...V.pos); camera.fov = V.fov; camera.near = Math.max(.02, V.dist - V.raggio*2.2); camera.far = V.dist + V.raggio*3 + 3;
    camera.lookAt(...V.guarda); camera.updateProjectionMatrix(); this.luci.position.set(...V.guarda); this.luci.quaternion.copy(camera.quaternion);
  }
}

/* ---------- la dimostrazione: scena + renderer + tempo ---------- */
export const MAX_DPR_3D = 2;
const RALLENTATO = .5;
export class NatpfPresa3D {
  constructor({ width = 320, height = 320 } = {}){
    this.w = width; this.h = height; this.hand = 'right'; this.speed = 'auto'; this.id = 'ready'; this.set = undefined; this.grip = GRIP_STYLE;
    this.t = 0; this.T = 0; this.cycles = 0; this.running = false; this.raf = 0; this.last = 0; this.frames = 0; this.auto = true;
    this.available = false; this.root = null; this.renderer = null;
    if (typeof document === 'undefined') return;
    try {
      const canvas = document.createElement('canvas'); canvas.className = 'presa3d-canvas';
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
      this.renderer.setClearColor(0x000000, 0); this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.canvas = canvas; this.scena = new Scena3D(); this.camera = new THREE.PerspectiveCamera(CAMERA_3D.fov, width/height, .05, 20);
      this.root = document.createElement('div'); this.root.className = 'presa3d';
      this.root.innerHTML = '<div class="presa3d-etichette" aria-hidden="true"></div><p class="presa3d-fase" aria-hidden="true"></p>';
      this.root.prepend(canvas); this.etichette = this.root.querySelector('.presa3d-etichette'); this.fase = this.root.querySelector('.presa3d-fase');
      this.available = true;
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.stop(); });
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => this._misura()).observe(this.root);
    } catch { this.available = false; this.renderer = null; }
  }
  mount(el){ if (!this.root || !el) return; if (this.root.parentNode !== el) el.appendChild(this.root); this._misura(); }
  // misure CSS del riquadro (px): fissa le proporzioni; la larghezza vera la dà il contenitore
  setSize(w, h){ if (!this.available || !(w > 0 && h > 0)) return; this.w = w; this.h = h; this.auto = false; this.root.style.aspectRatio = `${w} / ${h}`; this._misura(); }
  _misura(){
    if (!this.available) return;
    const r = this.root.getBoundingClientRect(), w = Math.round(r.width) || this.w, h = Math.round(r.height) || this.h;
    if (w === this.pw && h === this.ph) return; this.pw = w; this.ph = h;
    this.renderer.setPixelRatio(Math.min(MAX_DPR_3D, globalThis.devicePixelRatio || 1)); this.renderer.setSize(w, h, false);
    this.camera.aspect = w/h; this.camera.updateProjectionMatrix(); if (!this.running) this._disegna();
  }
  // riquadro piccolo (lato corto sotto i 300 px): si inquadrano solo braccio, testa e telefono, e niente etichette
  get stretta(){ return Math.min(this.pw || this.w, this.ph || this.h) < 300; }
  // le etichette della presa (cima, pollice, dita) stanno anche in un riquadro basso e largo (la scheda della guida)
  get conEtichette(){ return (this.pw || this.w) >= 300 && (this.ph || this.h) >= 190; }
  _o(){ return { grip: this.grip, set: this.set }; }
  // id: chiave di GESTURES; hand: 'right' | 'left'; speed: numero o 'auto' (un ciclo a tempo reale e uno rallentato, alternati)
  play(id, { hand = this.hand, speed = 'auto', set = this.set } = {}){
    const next = GESTURES[id] ? id : 'ready', h = hand === 'left' ? 'left' : 'right';
    if (next !== this.id || h !== this.hand || set !== this.set){ this.t = 0; this.T = 0; this.cycles = 0; }
    this.id = next; this.hand = h; this.speed = speed; this.set = set;
    this.start();
  }
  start(){
    if (!this.available || this.running) return;
    this.running = true; this.last = performance.now();
    const loop = now => { if (!this.running) return; this.raf = requestAnimationFrame(loop); this._frame(now); };
    this.raf = requestAnimationFrame(loop);
  }
  stop(){ this.running = false; if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; }
  cycle(){ return gesturePlan(this.id, this.set ? this._o() : { grip: this.grip }).total; }
  hitTime(){ return gesturePlan(this.id, this.set ? this._o() : { grip: this.grip }).contact ?? 0; }
  get slow(){ return this.speed === 'auto' ? (this.cycles % 2 === 1 && !GESTURES[this.id]?.still) : this.speed < 1; }
  // posa mostrata al tempo t (la stessa di gesturePose: il disegno non aggiunge moto)
  pose(t = this.t){ return gesturePose(this.id, t, { hand: this.hand, grip: this.grip, set: this.set }); }
  _frame(now){
    const dt = Math.min(.1, Math.max(0, (now - this.last)/1000)); this.last = now;
    if (!this.root.offsetParent || document.hidden) return;                    // si disegna solo quando si vede
    const k = this.speed === 'auto' ? (this.slow ? RALLENTATO : 1) : Math.max(.05, +this.speed || 1), c = this.cycle();
    this.t += dt*k; this.T += dt;
    if (this.t >= c){ this.t -= c; this.cycles++; }
    this._disegna(); this.frames++;
  }
  _disegna(){
    if (!this.available) return;
    const id = this.id, c = this.cycle(), fermo = !!GESTURES[id]?.still;
    const F = figura3D(id, this.t, { ...this._o(), apertura: id === 'grip' ? aperturaPresa(this.t, c) : 1 });
    this.scena.aggiorna(F);
    // scia e arco solo nei colpi
    if (fermo){ this.scena.mettiScia([]); this.scena.mettiArco('', null); }
    else {
      const camp = []; for (let i = 0; i < 12; i++){ const tt = this.t - .2*(1 - i/11); if (tt < 0) continue; const p = figura3D(id, tt, this._o()).punti; camp.push({ cima: p.cima, base: p.base }); }
      this.scena.mettiScia(F.pose.speed > 90 ? camp : []);
      this.scena.mettiArco(`${id}|${this.set}|${this.grip}`, arcoColpo(id, this._o()));
    }
    // lampo all'impatto (120 ms)
    const dc = fermo ? 9 : this.t - (F.pose.contact ?? -9), L = this.scena.lampo;
    if (dc >= 0 && dc < .12 && F.palla){ L.visible = true; L.position.set(...F.palla); L.scale.setScalar(BALL_R*(1.2 + dc*14)); L.material.opacity = .8*(1 - dc/.12); } else L.visible = false;
    const V = vistaCamera(id, id === 'grip' ? this.t : this.T, { hand: this.hand, grip: this.grip, ...(this.set ? { set: this.set } : {}), aspetto: this.camera.aspect, stretta: this.stretta });
    this.scena.metti(this.camera, V);
    this.canvas.style.transform = V.specchio ? 'scaleX(-1)' : '';
    this.renderer.render(this.scena.scene, this.camera);
    this._scritte(F, V, fermo);
  }
  // etichette della presa (seguono i punti della figura) e fase del colpo
  _scritte(F, V, fermo){
    const W = this.pw || this.w, H = this.ph || this.h, v = new THREE.Vector3();
    const px = p => { v.set(...p).project(this.camera); const x = (v.x*.5 + .5)*W; return [V.specchio ? W - x : x, (-v.y*.5 + .5)*H]; };
    if (this.id === 'grip' && this.conEtichette){
      if (!this._et){
        const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'presa3d-linee'); this.etichette.appendChild(svg);
        this._ln = ETICHETTE_PRESA.map(() => svg.appendChild(document.createElementNS(NS, 'line'))); this._pt = ETICHETTE_PRESA.map(() => { const c = svg.appendChild(document.createElementNS(NS, 'circle')); c.setAttribute('r', '4.5'); return c; });
        this._et = ETICHETTE_PRESA.map(e => { const s = document.createElement('span'); s.className = 'presa3d-et'; s.dataset.et = e.id; s.textContent = e.testo; this.etichette.appendChild(s); return s; });
      }
      const c0 = px(F.telefono.pos), vis = F.apertura > .92;
      ETICHETTE_PRESA.forEach((e, i) => {
        const a = px(F.punti[e.id]), dx = a[0] - c0[0], dy = a[1] - c0[1], n = Math.hypot(dx, dy) || 1, s = this._et[i], gap = Math.max(20, H*.07);
        // l'etichetta sta dalla parte del punto rispetto al telefono e resta tutta dentro il riquadro
        const lw = s.offsetWidth || 120, x0 = a[0] + dx/n*gap - (dx >= 0 ? 0 : lw), x = Math.max(6, Math.min(W - lw - 6, x0)), y = Math.max(16, Math.min(H - 16, a[1] + dy/n*gap));
        s.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateY(-50%)`; s.classList.toggle('on', vis);
        const ln = this._ln[i]; ln.setAttribute('x1', a[0].toFixed(1)); ln.setAttribute('y1', a[1].toFixed(1)); ln.setAttribute('x2', (x + lw/2).toFixed(1)); ln.setAttribute('y2', y.toFixed(1)); ln.style.opacity = vis ? 1 : 0;
        const pt = this._pt[i]; pt.setAttribute('cx', a[0].toFixed(1)); pt.setAttribute('cy', a[1].toFixed(1)); pt.style.opacity = vis ? 1 : 0;
      });
      this.etichette.hidden = false;
    } else if (this.etichette) this.etichette.hidden = true;
    const testo = fermo ? '' : F.pose.phase === 'pronto' ? (this.slow ? 'Al rallentatore' : '') : (F.pose.label || '');
    if (this.fase.textContent !== testo) this.fase.textContent = testo;
    this.fase.hidden = !testo;
  }
  dispose(){ this.stop(); this.root?.remove(); try { this.renderer?.dispose(); this.renderer?.forceContextLoss?.(); } catch {} this.available = false; }
}

/* ---------- istanze condivise ---------- */
const istanze = new Map();
export function getPresa3D(key = 'main'){
  if (!istanze.has(key)) istanze.set(key, new NatpfPresa3D());
  return istanze.get(key);
}
// La dimostrazione dei gesti da usare: in 3D dove l'edizione lo chiede (Super Shot) e WebGL c'è; altrimenti il disegno di prima
export function demoGesti(key = 'main'){
  if (gesti3D()){ const d = getPresa3D(key); if (d.available) return d; }
  return getGestureDemo(key);
}
