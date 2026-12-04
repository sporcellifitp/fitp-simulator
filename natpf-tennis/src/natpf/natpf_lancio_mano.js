// B94 · Lancio del servizio con la palla nella mano e palla in proporzione (richiesta dell'utente del 29/11/2026: «la pallina
// è sproporzionata rispetto al corpo», «il lancio sembra muoversi indipendentemente dal corpo»). Solo dove il pacchetto
// dell'edizione lo chiede (natpf_edition.lancioMano: il generico, Super Shot); nella fiera tutto resta come sempre.
// Misure di partenza (docs/b94/LEGGIMI.md): palla disegnata 3,2 volte quella vera; lancio che nasceva a 1,18 m, a 32 cm di
// lato e 22 cm davanti a chi batte, già in salita a 5,4 m/s, con la mano libera 0,6–1 m sotto la palla e, nei personaggi
// 3D, il braccio del lancio fermo all'altezza del fianco mentre la palla saliva a 2,8 m.
// Ora:
//   • CARICA: al comando del lancio la palla resta nella mano, che la porta su per `carica` secondi (percorso di Hermite:
//     parte ferma, arriva al rilascio con la velocità del lancio); poi parte dal punto di RILASCIO, davanti alla spalla della
//     mano libera, con la velocità che porta la palla al colmo di sempre (le soglie del servizio, scritte rispetto al colmo,
//     restano giuste). La fase resta SERVE_STANCE finché la palla è in mano;
//   • BRACCIO DEL LANCIO: la mano libera segue la palla nella carica, dopo il rilascio continua a salire fino a braccio
//     teso (trofeo) e resta su finché parte lo swing; poi torna alle movenze;
//   • PALLA IN MANO nell'attesa: si disegna nel palmo della mano libera (solo disegno: la palla del gioco non serve);
//   • PALLA IN PROPORZIONE: grandezza vera vicino alla telecamera, mai sotto `schermo` (diametro rispetto all'altezza dello
//     schermo) da lontano e mai sopra la grandezza di sempre (`massimo`, la scala 1,65 della palla del motore).
// Funzioni pure o quasi (three.js per i vettori), provate in test/natpf-b94-lancio.test.mjs.
import * as THREE from 'three';
import { edizione, lancioVy, LANCIO, giocoForzatoVal, lancioSopra } from './natpf_edition.js';
import { BALL_RADIUS } from './natpf_character.js';
import { impostaCaricaPrevista } from './natpf_movenze.js';

// configurazione del pacchetto: { carica, rilascio: [lato, altezza, avanti], braccio, pallaVera: { schermo, massimo } } o null
// (le prove e i banchi la forzano con impostaGioco({ carica }): 0 la spegne, come il lancio di prima del B94; nel browser
// ?lancio=prima rimette lancio e palla di prima, per il confronto)
const PRIMA = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('lancio') === 'prima'; } catch { return false; } })();
export function lancioMano(ed = edizione()){
  const L = ed?.lancio, f = giocoForzatoVal('carica');
  if (PRIMA || !L || !Number.isFinite(L.carica) || !Array.isArray(L.rilascio) || f === 0) return null;
  return f > 0 ? { ...L, carica: f } : L.carica > 0 ? L : null;
}
// B98.8: le movenze sanno quanto dura la carica (lancio previsto della CPU continuo, natpf_movenze.lancioPrevisto)
impostaCaricaPrevista(() => lancioMano()?.carica || 0);
export const RAGGIO_VERO = 0.0335;                     // m: palla da tennis vera (6,54–6,86 cm di diametro)
export const PARTENZA_FIERA = 1.18;                    // m: altezza da cui il motore lancia da sempre
// colmo del lancio del pacchetto (dalla partenza di sempre con la sua velocità): lo stesso con la carica
// (B98: più lancioSopra, il colpo in discesa; la palla di riferimento è in natpf_edition.pallaServizio)
export const colmo = (v0 = lancioVy()) => PARTENZA_FIERA + v0*v0/(2*LANCIO.g) + lancioSopra();
// velocità verticale al rilascio perché la palla arrivi al colmo di sempre
export const velocitaRilascio = (y, v0 = lancioVy()) => Math.sqrt(Math.max(0.25, 2*LANCIO.g*(colmo(v0) - y)));
// versi di chi batte nel mondo: avanti (verso la rete, in z) e lato della mano libera (in x). Il destro lancia con la
// sinistra; il mancino (radice specchiata) con la destra
export function assi(actor){
  const s = actor?.sideSign > 0 ? 1 : -1, m = (actor?.root?.scale?.x ?? 1) < 0 ? -1 : 1;
  return { avanti: -s, lato: -s*m };
}
// punto di rilascio della palla (mondo): davanti alla spalla della mano libera
export function puntoRilascio(actor, cfg, out = new THREE.Vector3()){
  const { avanti, lato } = assi(actor), [l, y, f] = cfg.rilascio;
  return out.set((actor?.pos?.x || 0) + lato*l, y, (actor?.pos?.z || 0) + avanti*f);
}
// punto della palla in mano nell'attesa quando il disegno non lo dice (prove senza personaggi disegnati): davanti al fianco
export function puntoAttesa(actor, out = new THREE.Vector3()){
  const { avanti, lato } = assi(actor);
  return out.set((actor?.pos?.x || 0) + lato*0.2, 0.95, (actor?.pos?.z || 0) + avanti*0.3);
}
// Percorso della carica, u da 0 a 1: Hermite cubico da H (ferma) a R (in salita a vy). x e z senza velocità agli estremi.
// Restituisce la posizione in out e, se c'è, la velocità (m/s) in vel
export function percorsoCarica(H, R, vy, dur, u, out, vel = null){
  const t = Math.min(1, Math.max(0, u)), t2 = t*t, t3 = t2*t;
  const h01 = 3*t2 - 2*t3, h11 = t3 - t2, m1 = vy*dur;
  out.set(H.x + (R.x - H.x)*h01, H.y + (R.y - H.y)*h01 + m1*h11, H.z + (R.z - H.z)*h01);
  if (vel){ const d01 = (6*t - 6*t2)/dur, d11 = (3*t2 - 2*t)/dur; vel.set((R.x - H.x)*d01, (R.y - H.y)*d01 + m1*d11, (R.z - H.z)*d01); }
  return out;
}
// Scala della palla disegnata (raggio del modello BALL_RADIUS): vera vicino, mai sotto la grandezza minima sullo schermo,
// mai sopra quella di sempre. d: distanza dalla telecamera (m), fov: campo visivo verticale (gradi)
export function scalaPalla(d, fov, cfg){
  const P = cfg?.pallaVera; if (!P) return null;
  const vera = RAGGIO_VERO/BALL_RADIUS, tan = Math.tan((fov || 45)*Math.PI/360);
  const minima = P.schermo*Math.max(0, d)*tan/BALL_RADIUS;   // diametro = schermo × altezza dello schermo
  return Math.min(P.massimo, Math.max(vera, minima));
}
// Mano del lancio di un attore: { w, p } con il bersaglio della mano libera nel mondo (palmo) e il suo peso 0..1.
// carica: la palla è nella mano; dopo il rilascio la mano sale ancora di cfg.braccio fino al trofeo e resta su finché parte
// lo swing (o la palla ricade sotto il rilascio); poi lascia piano le movenze
export const PALMO = 0.045;                            // m: il centro della palla sta così sopra il palmo
export function aggiornaManoLancio(engine, actor, dt, cfg){
  if (!actor) return null;
  const M = actor.natpfManoLancio || (actor.natpfManoLancio = { w: 0, p: new THREE.Vector3(), su: 0, R: new THREE.Vector3(), lasciata: false });
  const C = engine?.natpfCarica, b = engine?.ball, swing = !!actor.racketKinematics?.swingActive;
  const batte = (engine?.score?.server === 'opponent' ? engine.opponent : engine?.player) === actor;
  let vuole = 0;
  if (C && C.actor === actor && b){
    // nella carica la mano tiene la palla (il palmo appena sotto il suo centro)
    M.p.copy(b.pos); M.p.y -= PALMO; M.R.copy(C.a); M.R.y -= PALMO; M.su = 0; M.lasciata = false; vuole = 1;
  } else if (engine?.phase === 'SERVE_TOSS' && batte && b && !M.lasciata){
    // dopo il rilascio: la mano continua a salire (frenando) fino a braccio teso sopra il rilascio, poi resta lì
    M.su = Math.min(1, M.su + Math.max(0, dt)/0.22);
    const e = 1 - (1 - M.su)*(1 - M.su);
    M.p.copy(M.R); M.p.y += cfg.braccio*e;
    if (swing || (b.vel.y < 0 && b.pos.y < M.R.y)) M.lasciata = true;
    vuole = M.lasciata ? 0 : 1;
  }
  // il peso entra in fretta (la mano prende la palla) ed esce in 0,15 s (lo swing riporta il braccio alle movenze)
  const h = Math.max(0, dt);
  if (vuole > M.w) M.w += (vuole - M.w)*(1 - Math.exp(-h*40)); else M.w = Math.max(vuole, M.w - h/0.15);
  if (M.w < 1e-3) M.w = 0;
  return M;
}
// Palmo della mano libera nel mondo (dove si disegna la palla in mano): l'osso della mano dei personaggi 3D visibili,
// altrimenti la mano del personaggio del codice. null se non c'è
export function palmoLibero(actor, out = new THREE.Vector3()){
  const rig = actor?.natpfMascot3d;
  if (rig?.group?.visible){
    const side = rig.mirrored ? rig.right : rig.left, bone = side?.hand?.bone;
    if (bone){ bone.updateWorldMatrix(true, false); return bone.getWorldPosition(out); }
  }
  const h = actor?.parts?.handL;
  if (h){ h.updateWorldMatrix(true, false); return h.getWorldPosition(out); }
  return null;
}
