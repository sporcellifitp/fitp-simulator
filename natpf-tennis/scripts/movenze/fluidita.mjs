// B86 movenze · Misura della FLUIDITÀ dei movimenti in partite vere senza browser (richiesta dell'utente del 27/11/2026:
// «Fai nuovo giro sui movimenti per far sì che siano fluidi e naturali, soprattutto durante il servizio e le varie
// risposte»). Stessa partita di scripts/audit/b86-scala.mjs (giocatore simulato contro la CPU, caso fissato, fisica a
// 120 Hz e disegno a 60 Hz come nel gioco), con i personaggi 3D veri (modelli GLB letti senza browser) o con quelli
// costruiti nel codice. A ogni fotogramma di disegno si leggono:
//   · la POSA delle movenze (natpf_movenze.js: 18 giunti) portata nel mondo con la radice dell'attore;
//   · le OSSA disegnate (personaggi 3D) o le PARTI (personaggi del codice) e il centro delle corde, nel mondo;
//   · fase delle movenze, tempo della clip, pesi, split-step, fase del motore, palla e colpi.
// Poi le misure per situazione (servizio di chi batte, risposta, colpi con poco tempo, passaggi; docs/b86/movenze.md §8):
// accelerazione e strappo (jerk) dei giunti (percentili e fotogrammi oltre la soglia: «scatti»), velocità del tempo della
// clip, salti di velocità all'inizio e alla fine delle sfumature, tempo con la posa ferma, split-step al colpo
// dell'avversario. Solo lettura: il gioco non cambia (la traiettoria della palla si stampa per confrontare due prove).
//   node --import ./test/register.mjs scripts/movenze/fluidita.mjs [--personaggi 3d|codice] [--punti 16] [--seme 86]
//        [--livello casual] [--profilo medio] [--out misura.json] [--fotogrammi fotogrammi.json]
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { impostaEdizione } from '../../src/natpf/natpf_edition.js';
import { createNatpfCast, updateNatpfCharacters } from '../../src/natpf/natpf_character.js';
import { setPersonaggio } from '../../src/natpf/natpf_personaggi_generici.js';
import { impostaScalaVisiva, impostaPassi, SCALA_GENERICO } from '../../src/natpf/natpf_proporzioni.js';
import { impostaContattoVisivo, installaContattoVisivo } from '../../src/natpf/natpf_contatto_visivo.js';
import { impostaMovenze, G, NG } from '../../src/natpf/natpf_movenze.js';
import { setCast, resetCast } from '../../src/natpf/natpf_personaggi.js';
import { setPersonaggi3d, personaggio3dFile } from '../../src/natpf/natpf_personaggi3d.js';
import { setMascotMode, adoptMascotModel, resetMascotModels } from '../../src/natpf/natpf_mascot_models.js';
import { RacketKinematicsController } from '../../src/racket_kinematics.js';
import { PlayerBodyAnimator } from '../../src/player_body_animation.js';
import { simulate } from '../audit/rally-balance.mjs';
import { buildMascotScene } from '../../test/mascotte-glb.mjs';

const CARTELLA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const DT = 1/120, FD = 1/60;

// ---------------------------------------------------------------------------------------------------------------
// CATTURA
export const OSSA = ['Hips', 'Spine', 'Head', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot'];
export const PARTI = ['torso', 'head', 'handL', 'handR', 'footL', 'footR'];
const FASI = ['', 'base', 'prepara', 'colpo', 'chiusura', 'battuta', 'lancio'], CLIP = ['', 'dritto', 'rovescio', 'servizio'];
const PH = ['', 'SERVE_STANCE', 'SERVE_TOSS', 'RALLY', 'POINT_OVER', 'MATCH_OVER'];
const cod = (L, v) => Math.max(0, L.indexOf(v));
export function cattura({ personaggi = '3d', punti = 16, seme = 86, livello = 'casual', profilo = 'medio', movenze = true } = {}){
  impostaEdizione('generico'); impostaScalaVisiva(SCALA_GENERICO); impostaContattoVisivo(true); impostaPassi(true); impostaMovenze(movenze);
  let virtuale = 1000; const oraVera = Object.getOwnPropertyDescriptor(performance, 'now');
  Object.defineProperty(performance, 'now', { value: () => virtuale, configurable: true, writable: true });
  try {
  const casoFisso = (s = 7) => () => ((s = (s*16807) % 2147483647) / 2147483647);
  const aParte = fn => { const caso = Math.random; Math.random = casoFisso(); try { return fn(); } finally { Math.random = caso; } };
  const tre = personaggi === '3d', NR = tre ? OSSA.length + 1 : PARTI.length + 1;
  const h = createHash('sha256'), F = [], v = new THREE.Vector3();
  let passi = 0;
  const ATT = ['player', 'opponent'];
  const leggiAttore = (e, a) => {
    const mv = a.natpfMov, rk = a.racketKinematics, o = new Float32Array(16 + NG*3 + NR*3 + 2);
    o[0] = a.pos.x; o[1] = a.pos.z;
    o[2] = mv?.attivo ? cod(FASI, mv.fase) : 0; o[3] = mv?.attivo ? cod(CLIP, mv.lato || '') : 0; o[4] = mv?.t ?? 0; o[5] = mv?.w ?? 0; o[6] = mv?.wg ?? 0; o[7] = mv?.corto ?? 0;
    o[8] = mv?.split ?? 0; o[9] = mv?.eta ?? 9; o[10] = rk?.swingActive ? Math.min(1, ((rk.swingElapsed || 0) + (rk.natpfAnticipo || 0))/Math.max(1e-3, rk.swingDuration || 0.33)) : -1;
    o[11] = rk?.swingActive ? (rk.isServe ? 1 : rk.swingShotType === 'smash' || rk.swingSide === 'overhead' ? 2 : 3) : 0;
    o[12] = a.rig?.reaction?.active ? 1 : 0; o[13] = a.root.position.y; o[14] = a.root.scale.x < 0 ? -1 : 1; o[15] = mv?.attivo ? 1 : 0;
    a.root.updateMatrixWorld(true);
    const M = a.root.matrixWorld;
    for (let g = 0; g < NG; g++){ if (mv?.attivo){ v.set(mv.J[g*3], mv.J[g*3 + 1], mv.J[g*3 + 2]).applyMatrix4(M); } else v.set(NaN, NaN, NaN); o[16 + g*3] = v.x; o[17 + g*3] = v.y; o[18 + g*3] = v.z; }
    const base = 16 + NG*3, rig = tre && a.natpfMascot3dOn ? a.natpfMascot3d : null;
    if (rig?.bones){ rig.group.updateMatrixWorld(true); OSSA.forEach((n, i) => { v.setFromMatrixPosition(rig.bones[n].matrixWorld); o[base + i*3] = v.x; o[base + i*3 + 1] = v.y; o[base + i*3 + 2] = v.z; }); }
    else if (!tre){ PARTI.forEach((n, i) => { const b = a.parts?.[n]; if (b){ v.setFromMatrixPosition(b.matrixWorld); o[base + i*3] = v.x; o[base + i*3 + 1] = v.y; o[base + i*3 + 2] = v.z; } }); }
    else o.fill(NaN, base, base + (NR - 1)*3);
    const rm = a.racketMesh; if (rm){ rm.updateWorldMatrix(true, false); v.set(0, 0.545, 0).applyMatrix4(rm.matrixWorld); const i = base + (NR - 1)*3; o[i] = v.x; o[i + 1] = v.y; o[i + 2] = v.z; }
    o[base + NR*3] = a.root.rotation.y; o[base + NR*3 + 1] = mv?.giu ?? 0;
    return o;
  };
  const out = simulate({ profile: profilo, difficulty: livello, points: punti, seed: seme,
    setup: e => aParte(() => {
      e.scene = new THREE.Scene();
      if (tre){
        resetMascotModels(); setMascotMode('3d'); resetCast(); setCast('sempre', { save: false }); setPersonaggi3d(['fulmine', 'aura']);
        for (const id of ['fulmine', 'aura']) adoptMascotModel(id, buildMascotScene(path.join(CARTELLA, 'public', personaggio3dFile(id).replace(/^\.\//, ''))).scene);
      } else { resetMascotModels(); setMascotMode(null); resetCast(); setPersonaggi3d(undefined); setPersonaggio('leo', { save: false }); }
      e.racketKinematics = new RacketKinematicsController();
      installaContattoVisivo(e);
      e.bodyAnimator = new PlayerBodyAnimator();
      const c = createNatpfCast();
      e._preparePlayerActor(e.player, c.player, c.racket); e._preparePlayerActor(e.playerPartner, c.playerPartner, c.racket);
      e._preparePlayerActor(e.opponent, c.opponent, c.racket); e._preparePlayerActor(e.opponentPartner, c.opponentPartner, c.racket);
      updateNatpfCharacters(e);
    }),
    onStep: e => {
      virtuale = 1000 + e.elapsedTime*1000;
      const b = e.ball; h.update(`${b.pos.x.toFixed(6)},${b.pos.y.toFixed(6)},${b.pos.z.toFixed(6)},${e.player.pos.x.toFixed(5)},${e.player.pos.z.toFixed(5)},${e.opponent.pos.x.toFixed(5)},${e.opponent.pos.z.toFixed(5)};`);
      if (++passi % 2) return;
      aParte(() => { for (const k of ATT) e._updatePlayerAnimation(e[k], 2*DT); updateNatpfCharacters(e); });
      const L = e.natpfLancio;
      // FLUIDITA_DBG=da,a,attore (0 chi gioca, 1 la CPU): stato delle movenze di quei fotogrammi, per capire uno scatto
      if (process.env.FLUIDITA_DBG){ const [a0, a1, ia] = process.env.FLUIDITA_DBG.split(',').map(Number), n = F.length; if (n >= a0 && n <= a1){ const a = e[ATT[ia]], m = a.natpfMov, r = a.natpfMascot3d; console.log(n, e.phase, m.fase, m.lato, m.t.toFixed(3), 'w', m.w.toFixed(2), 'wg', m.wg.toFixed(2), 'uscente', m.clip0?.nome || '-', 'molla', m.eta.toFixed(2), 'split', m.split.toFixed(2), 'cala', m.cala.toFixed(3), 'libera', m.freeW.toFixed(2), r ? `presa ${r.right.presaMov}/${r.left.presaMov} polso ${r.right.twMov?.toFixed(2)}/${r.left.twMov?.toFixed(2)}`: ''); } }
      F.push({ t: e.elapsedTime, ph: cod(PH, e.phase), pt: e.phaseTimer, srv: e.score.server === 'opponent' ? 1 : 0, ball: [b.pos.x, b.pos.y, b.pos.z, b.vel.x, b.vel.y, b.vel.z],
        lat: L?.at ?? -1, lb: L?.bound === e.player ? 0 : L?.bound === e.opponent ? 1 : -1, lv: L?.volee ? 1 : 0, lh: b.lastHitter === 'opponent' ? 1 : 0, A: [leggiAttore(e, e.player), leggiAttore(e, e.opponent)] });
    },
  });
  return { traiettoria: h.digest('hex'), punti: out.points, scambi: out.rallies, tre, NR, F };
  } finally {
    // (per le prove, che girano nello stesso processo: tutto com'era)
    if (oraVera) Object.defineProperty(performance, 'now', oraVera); else delete performance.now;
    setPersonaggi3d(undefined); resetMascotModels(); setMascotMode(null); resetCast();
    impostaMovenze(null); impostaPassi(null); impostaContattoVisivo(null); impostaScalaVisiva(null); impostaEdizione(null);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// MISURE
// Gruppi di giunti della posa (indici G) e delle ossa disegnate (indici in OSSA, poi il centro delle corde)
export const GRUPPI_POSA = { corpo: [G.pelvis, G.chest, G.head, G.lsh, G.rsh, G.lhip, G.rhip], braccia: [G.lel, G.rel, G.lwr], polso: [G.rwr], ginocchia: [G.lkn, G.rkn], piedi: [G.lank, G.rank] };
const oi = n => OSSA.indexOf(n);
export const GRUPPI_OSSA = { corpo: ['Hips', 'Spine', 'Head', 'LeftArm', 'RightArm', 'LeftUpLeg', 'RightUpLeg'].map(oi), braccia: ['LeftForeArm', 'RightForeArm', 'LeftHand'].map(oi), polso: [oi('RightHand'), OSSA.length], ginocchia: ['LeftLeg', 'RightLeg'].map(oi), piedi: ['LeftFoot', 'RightFoot'].map(oi) };
export const GRUPPI_PARTI = { corpo: [0, 1], braccia: [2], polso: [3, 6], piedi: [4, 5] };
// soglie degli scatti (m/s²): circa 1,5 volte il massimo delle clip del giocatore vero campionate a 60 Hz al tempo vero
// (scratchpad b86/fluidita: corpo 57–158, braccia 210–340, polso 117–481, ginocchia 42–133, piedi 70–195)
export const SOGLIA = { corpo: 150, braccia: 450, polso: 700, ginocchia: 220, piedi: 280 };
// la posa ferma: nessun giunto (riferito all'attore, piedi esclusi) più veloce di così per almeno FERMO_T secondi di fila
export const FERMO = 0.01, FERMO_T = 0.25;
const pct = (s, p) => (s.length ? s[Math.min(s.length - 1, Math.floor(p*s.length))] : 0);
const r1 = x => Math.round(x*10)/10;

// Indici dei giunti di un gruppo nel vettore dell'attore: posa (16 + g*3) o disegno (16 + NG*3 + i*3)
// I piedi si misurano nel mondo (il piede a terra è fermo sul campo), il resto riferito alla posizione dell'attore (il
// motore sposta l'attore come vuole: la misura è quella che aggiunge il disegno)
function serie(F, k, i0, mondo){
  const n = F.length, X = new Float64Array(n*3);
  for (let f = 0; f < n; f++){ const o = F[f].A[k]; X[f*3] = o[i0] - (mondo ? 0 : o[0]); X[f*3 + 1] = o[i0 + 1]; X[f*3 + 2] = o[i0 + 2] - (mondo ? 0 : o[1]); }
  return X;
}
// Fotogrammi validi per le derivate: niente salti di posto dell'attore (punto nuovo), posa presente
function validi(F, k){
  const n = F.length, ok = new Uint8Array(n);
  for (let f = 1; f < n; f++){ const a = F[f].A[k], b = F[f - 1].A[k]; ok[f] = Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.25 && Math.abs(F[f].t - F[f - 1].t - FD) < 1e-6 ? 1 : 0; }
  return ok;
}
// accelerazione e strappo di ogni giunto a ogni fotogramma (NaN dove non si può)
export function derivate(F, k, modo = 'posa'){
  const n = F.length, ok = validi(F, k), NRj = (F[0].A[k].length - 18 - NG*3)/3;
  const gruppi = modo === 'posa' ? GRUPPI_POSA : NRj === OSSA.length + 1 ? GRUPPI_OSSA : GRUPPI_PARTI;
  const res = {};
  for (const [nome, js] of Object.entries(gruppi)){
    const A = new Float64Array(n).fill(NaN), Jk = new Float64Array(n).fill(NaN), V = new Float64Array(n).fill(NaN);
    for (const j of js){
      const X = serie(F, k, modo === 'posa' ? 16 + j*3 : 16 + NG*3 + j*3, nome === 'piedi');
      for (let f = 1; f < n - 1; f++){
        if (!ok[f] || !ok[f + 1] || !Number.isFinite(X[f*3]) || !Number.isFinite(X[(f - 1)*3]) || !Number.isFinite(X[(f + 1)*3])) continue;
        let a = 0, vv = 0;
        for (let q = 0; q < 3; q++){ const d = (X[(f + 1)*3 + q] - 2*X[f*3 + q] + X[(f - 1)*3 + q])/(FD*FD); a += d*d; const w = (X[(f + 1)*3 + q] - X[(f - 1)*3 + q])/(2*FD); vv += w*w; }
        a = Math.sqrt(a); vv = Math.sqrt(vv);
        if (!(A[f] >= a)) A[f] = a; if (!(V[f] >= vv)) V[f] = vv;
        if (f < n - 2 && ok[f + 2] && Number.isFinite(X[(f + 2)*3])){
          let jj = 0; for (let q = 0; q < 3; q++){ const d = (X[(f + 2)*3 + q] - 3*X[(f + 1)*3 + q] + 3*X[f*3 + q] - X[(f - 1)*3 + q])/(FD*FD*FD); jj += d*d; }
          jj = Math.sqrt(jj); if (!(Jk[f] >= jj)) Jk[f] = jj;
        }
      }
    }
    res[nome] = { A, J: Jk, V };
  }
  return res;
}

// Etichette per situazione (un fotogramma può averne più d'una), per attore
export function situazioni(F, k){
  const n = F.length, E = Array.from({ length: n }, () => []);
  const io = f => F[f].A[k], fase = f => FASI[io(f)[2]], clip = f => CLIP[io(f)[3]];
  const batte = f => F[f].srv === k;
  // punti: dal primo SERVE_STANCE al POINT_OVER
  let colpoN = 0, primoServizio = false, rispostaFatta = false, ultimo = null, dopoServ = -1, dopoRisp = -1, tPrep = -1, tempo = 0, corto = 0, smash = false, serveStroke = false, rispStroke = false;
  const segna = (f, ...et) => { for (const x of et) if (!E[f].includes(x)) E[f].push(x); };
  for (let f = 0; f < n; f++){
    const ph = PH[F[f].ph], fs = fase(f), o = io(f);
    if (ph === 'SERVE_STANCE'){ colpoN = 0; primoServizio = false; rispostaFatta = false; dopoServ = dopoRisp = -1; }
    if (ph === 'SERVE_STANCE') segna(f, batte(f) ? 'a1 servizio · attesa' : 'b1 risposta · attesa dell\'avversario');
    if (ph === 'SERVE_TOSS') segna(f, batte(f) ? 'a2 servizio · lancio' : 'b2 risposta · lancio dell\'avversario');
    const prima = f > 0 ? fase(f - 1) : '';
    // colpo di questo attore
    if (fs === 'colpo' && prima !== 'colpo'){
      colpoN++; serveStroke = batte(f) && !primoServizio && clip(f) === 'servizio'; if (serveStroke) primoServizio = true;
      rispStroke = !batte(f) && !rispostaFatta && ph === 'RALLY'; if (rispStroke) rispostaFatta = true;
      smash = !serveStroke && clip(f) === 'servizio';
      // tempo avuto: dal colpo dell'avversario (o dalla battuta) allo swing
      tempo = F[f].lat >= 0 && F[f].lb !== k ? F[f].t - F[f].lat : -1;
      for (let g = f - 1; g >= 0 && g > f - 240; g--){ if (F[g].lb === 1 - k && F[g].lat >= 0 && (g === 0 || F[g - 1].lat !== F[g].lat)){ tempo = F[f].t - F[g].lat; break; } }
      corto = o[7] > 0.5 ? 1 : 0;
      // indietro: la preparazione di questo colpo prende l'etichetta del colpo
      for (let g = f - 1; g >= 0 && fase(g) === 'prepara'; g--){
        if (rispStroke) segna(g, 'b4 risposta · preparazione'); else if (!serveStroke) segna(g, corto ? 'c1 volée · preparazione' : smash ? 'c3 schiacciata · preparazione' : tempo > 0 && tempo < 0.95 ? 'c2 palla veloce · preparazione' : 'c4 scambio · preparazione');
      }
    }
    if (fs === 'colpo'){
      if (serveStroke) segna(f, 'a3 servizio · colpo'); else if (rispStroke) segna(f, 'b5 risposta · colpo');
      else segna(f, corto ? 'c1 volée · colpo' : smash ? 'c3 schiacciata · colpo' : tempo > 0 && tempo < 0.95 ? 'c2 palla veloce · colpo' : 'c4 scambio · colpo');
    }
    if (fs === 'chiusura'){
      if (serveStroke) segna(f, 'a4 servizio · atterraggio e accompagnamento'); else if (rispStroke) segna(f, 'b6 risposta · accompagnamento e rientro');
      else segna(f, corto ? 'c1 volée · accompagnamento' : smash ? 'c3 schiacciata · accompagnamento' : 'c4 scambio · accompagnamento');
    }
    // rientro dopo il servizio e dopo la risposta: 0,6 s dopo la fine della chiusura
    if (prima === 'chiusura' && fs !== 'chiusura'){ if (serveStroke) dopoServ = F[f].t; if (rispStroke) dopoRisp = F[f].t; }
    if (dopoServ >= 0 && F[f].t - dopoServ < 0.6 && fs !== 'colpo') segna(f, 'a5 servizio · rientro nello scambio');
    if (dopoRisp >= 0 && F[f].t - dopoRisp < 0.6 && fs !== 'colpo') segna(f, 'b6 risposta · accompagnamento e rientro');
    if (ph === 'RALLY' && fs === 'base') segna(f, 'e scambio · tra un colpo e l\'altro');
    if (ph === 'POINT_OVER') segna(f, 'd5 fine punto · esultanza');
  }
  // passaggi (finestre intorno all'evento)
  const fin = (f, a, b, et) => { for (let g = Math.max(0, f + a); g <= Math.min(n - 1, f + b); g++) segna(g, et); };
  for (let f = 1; f < n; f++){
    const a = fase(f - 1), b = fase(f), o = io(f), p = io(f - 1);
    if (b === 'prepara' && a !== 'prepara') fin(f, -6, 15, 'd1 passaggio · attesa → preparazione');
    if (a === 'chiusura' && b === 'base') fin(f, -6, 24, 'd2 passaggio · accompagnamento → attesa');
    if (a === 'prepara' && b === 'prepara' && o[3] !== p[3]) fin(f, -6, 15, 'd3 passaggio · cambio di lato nella preparazione');
    if (b === 'colpo' && a !== 'colpo' && o[9] < p[9] && o[9] < 0.02) fin(f, -6, 15, 'd4 passaggio · colpo fuori tempo (salto di posa)');
    if (PH[F[f].ph] === 'POINT_OVER' && PH[F[f - 1].ph] !== 'POINT_OVER') fin(f, -6, 30, 'd5 fine punto · inizio dell\'esultanza');
    if (o[12] < 0.5 && p[12] > 0.5) fin(f, -6, 30, 'd5 fine punto · fine dell\'esultanza');
    if (a === 'battuta' && b === 'lancio' || PH[F[f].ph] === 'SERVE_TOSS' && PH[F[f - 1].ph] === 'SERVE_STANCE') fin(f, -6, 12, 'd6 passaggio · attesa → lancio');
  }
  return E;
}

// Split-step: per ogni colpo dell'altra parte (battuta e scambio), se e quando parte il saltello di questo attore
export function splitStep(F, k){
  const r = { servizio: { colpi: 0, split: 0, ritardi: [] }, scambio: { colpi: 0, split: 0, ritardi: [] } };
  for (let f = 1; f < F.length; f++){
    if (F[f].lat < 0 || F[f].lat === F[f - 1].lat || F[f].lb !== 1 - k) continue;
    const at = F[f].lat, serv = PH[F[f].ph] === 'RALLY' && F[f - 1] && (PH[F[f - 1].ph] === 'SERVE_TOSS' || F[f].A[1 - k][11] === 1);
    const R = serv ? r.servizio : r.scambio; R.colpi++;
    // saltello: split di questo attore che riparte (st.split sale) tra 0,3 s prima e 0,2 s dopo il colpo
    for (let g = Math.max(1, f - 20); g < Math.min(F.length, f + 12); g++){ if (F[g].A[k][8] > F[g - 1].A[k][8] + 0.1){ R.split++; R.ritardi.push(Math.round((F[g].t - at)*1000)); break; } }
  }
  return r;
}

export function riassunto(F, attori = [0, 1], modo = 'posa'){
  const ris = {}, split = { servizio: { colpi: 0, split: 0, ritardi: [] }, scambio: { colpi: 0, split: 0, ritardi: [] } };
  let gruppi = null;
  for (const k of [].concat(attori)){
  const D = derivate(F, k, modo), E = situazioni(F, k), n = F.length;
  gruppi = Object.keys(D);
  // fotogrammi fermi: dentro un tratto di almeno FERMO_T s con tutti i giunti (piedi esclusi) sotto FERMO, nel sistema della
  // radice (senza il saltello che il motore dà alla radice: conta il movimento della posa)
  const fermo = new Uint8Array(n), ok = validi(F, k), NRj = (F[0].A[k].length - 18 - NG*3)/3;
  const giunti = modo === 'posa' ? [G.pelvis, G.chest, G.head, G.lsh, G.rsh, G.lwr, G.rwr].map(g => 16 + g*3) : (NRj === OSSA.length + 1 ? [0, 1, 2, 3, 4, 7, 8] : [0, 1, 2, 3]).map(i => 16 + NG*3 + i*3);
  { let da = -1;
    for (let f = 0; f <= n; f++){
      let vmax = Infinity;
      if (f < n && f > 0 && ok[f]){ vmax = 0; const o = F[f].A[k], p = F[f - 1].A[k]; for (const i of giunti){ const v = Math.hypot(o[i] - o[0] - p[i] + p[0], o[i + 1] - o[13] - p[i + 1] + p[13], o[i + 2] - o[1] - p[i + 2] + p[1])/FD; if (Number.isFinite(v) && v > vmax) vmax = v; } }
      if (vmax < FERMO){ if (da < 0) da = f; }
      else { if (da >= 0 && (f - da)*FD >= FERMO_T) fermo.fill(1, da, f); da = -1; }
    } }
  const sp = splitStep(F, k); for (const q of ['servizio', 'scambio']){ split[q].colpi += sp[q].colpi; split[q].split += sp[q].split; split[q].ritardi.push(...sp[q].ritardi); }
  for (let f = 0; f < n; f++){
    for (const et of E[f].concat(['tutto'])){
      const R = ris[et] || (ris[et] = { peggio: [], fotogrammi: 0, scatti: 0, fermi: 0, rate: [], A: Object.fromEntries(gruppi.map(g => [g, []])), J: Object.fromEntries(gruppi.map(g => [g, []])), sc: Object.fromEntries(gruppi.map(g => [g, 0])) });
      R.fotogrammi++;
      let pop = false, alcuno = false;
      for (const g of gruppi){
        const a = D[g].A[f], j = D[g].J[f];
        if (Number.isFinite(a)){ R.A[g].push(a); alcuno = true; if (a > SOGLIA[g]){ pop = true; R.sc[g]++; } }
        if (Number.isFinite(j)) R.J[g].push(j);
      }
      if (pop){ R.scatti++; let gg = null, aa = 0; for (const g of gruppi){ const a = D[g].A[f]; if (a > SOGLIA[g] && a/SOGLIA[g] > aa){ aa = a/SOGLIA[g]; gg = g; } }
        const o = F[f].A[k]; R.peggio.push([+(aa).toFixed(2), gg, k, f, +F[f].t.toFixed(3), PH[F[f].ph], FASI[o[2]], CLIP[o[3]], +o[4].toFixed(3), +o[5].toFixed(2), +o[9].toFixed(3)]); }
      if (alcuno && fermo[f]) R.fermi++;
      // velocità del tempo della clip (secondi di clip per secondo vero), stessa clip in due fotogrammi di fila
      const o = F[f].A[k], p = f > 0 ? F[f - 1].A[k] : null;
      if (p && o[3] && o[3] === p[3] && o[2] && p[2] && Math.abs(F[f].t - F[f - 1].t - FD) < 1e-6) R.rate.push((o[4] - p[4])/FD);
    }
  }
  }
  const out = {};
  for (const [et, R] of Object.entries(ris)){
    const s = { fotogrammi: R.fotogrammi, secondi: r1(R.fotogrammi*FD), scatti: R.scatti, scattiAlSecondo: r1(R.scatti/(R.fotogrammi*FD)), fermi: Math.round(100*R.fermi/R.fotogrammi), acc: {}, strappo: {}, scattiPerGruppo: R.sc };
    for (const g of gruppi){
      const A = R.A[g].sort((x, y) => x - y), J = R.J[g].sort((x, y) => x - y);
      s.acc[g] = { p50: r1(pct(A, 0.5)), p95: r1(pct(A, 0.95)), p99: r1(pct(A, 0.99)), max: r1(A.at(-1) || 0) };
      s.strappo[g] = { p95: Math.round(pct(J, 0.95)), p99: Math.round(pct(J, 0.99)) };
    }
    s.peggio = R.peggio.sort((x, y) => y[0] - x[0]).slice(0, 6);
    const rr = R.rate.sort((x, y) => x - y);
    s.velocitaClip = rr.length ? { p05: r1(pct(rr, 0.05)*10)/10, p50: r1(pct(rr, 0.5)*10)/10, p95: r1(pct(rr, 0.95)*10)/10, max: r1(rr.at(-1)*10)/10, sopra2: Math.round(100*rr.filter(x => x > 2).length/rr.length) } : null;
    out[et] = s;
  }
  out.split = split;
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)){
  const personaggi = arg('--personaggi', '3d'), punti = +arg('--punti', '16'), seme = +arg('--seme', '86');
  const livello = arg('--livello', 'casual'), profilo = arg('--profilo', 'medio'), movenze = arg('--movenze', '1') === '1';
  const t0 = Date.now();
  const C = cattura({ personaggi, punti, seme, livello, profilo, movenze });
  const ris = { personaggi, punti: C.punti, seme, livello, profilo, traiettoria: C.traiettoria, scambi: C.scambi, fotogrammi: C.F.length, secondi: Math.round((Date.now() - t0)/1000) };
  ris.posa = riassunto(C.F, [0, 1], 'posa'); ris.disegno = riassunto(C.F, [0, 1], 'disegno');
  const OUT = arg('--out', null);
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(ris, null, 1));
  const FOT = arg('--fotogrammi', null);
  if (FOT) fs.writeFileSync(FOT, JSON.stringify({ NR: C.NR, F: C.F.map(f => ({ ...f, A: f.A.map(a => Array.from(a, x => Math.round(x*1e4)/1e4)) })) }));
  console.log(JSON.stringify({ personaggi, traiettoria: C.traiettoria, punti: C.punti, fotogrammi: C.F.length, secondi: ris.secondi }));
}
