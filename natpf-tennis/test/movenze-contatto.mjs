// Audit per il lancio · movenze: aiuto per le prove dell'arrivo della racchetta sulla palla (natpf-b99-movenze-contatto).
// Gioca una partita vera senza browser (motore vero, giocatore simulato contro la CPU, caso fissato, fisica a 120 Hz e
// disegno a 60 Hz come nel gioco) con i personaggi 3D veri o con quelli costruiti nel codice, e a ogni fotogramma di
// disegno legge dove sono la racchetta, la mano e il gomito. Poi, colpo per colpo, misura quello che si vede intorno
// all'istante in cui la palla riparte. Solo lettura: la partita non cambia (si confronta l'impronta della traiettoria).
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { impostaEdizione } from '../src/natpf/natpf_edition.js';
import { createNatpfCast, updateNatpfCharacters } from '../src/natpf/natpf_character.js';
import { setPersonaggio } from '../src/natpf/natpf_personaggi_generici.js';
import { impostaScalaVisiva, impostaPassi, SCALA_GENERICO } from '../src/natpf/natpf_proporzioni.js';
import { impostaContattoVisivo, installaContattoVisivo } from '../src/natpf/natpf_contatto_visivo.js';
import { impostaMovenze } from '../src/natpf/natpf_movenze.js';
import { setCast, resetCast } from '../src/natpf/natpf_personaggi.js';
import { setPersonaggi3d, personaggio3dFile } from '../src/natpf/natpf_personaggi3d.js';
import { setMascotMode, adoptMascotModel, resetMascotModels } from '../src/natpf/natpf_mascot_models.js';
import { strokeKind } from '../src/natpf/natpf_persona_colpi.js';
import { RacketKinematicsController } from '../src/racket_kinematics.js';
import { PlayerBodyAnimator } from '../src/player_body_animation.js';
import { simulate } from '../scripts/audit/rally-balance.mjs';
import { buildMascotScene } from './mascotte-glb.mjs';

const CARTELLA = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DT = 1/120, CENTRO = 0.545, PUNTA = 0.76;      // passo della fisica; centro delle corde e punta lungo la racchetta
const W = o => [o.x, o.y, o.z];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const gradi = (u, v) => { const lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1; return Math.acos(Math.max(-1, Math.min(1, (u[0]*v[0] + u[1]*v[1] + u[2]*v[2])/(lu*lv))))*180/Math.PI; };
export const mediana = a => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.floor(s.length/2)] : NaN; };
export const massimo = a => a.reduce((m, x) => (Number.isFinite(x) && x > m ? x : m), -Infinity);

// Partita catturata. personaggi: '3d' | 'codice'; edizione: 'generico' | 'torino-2026' (fiera); punti: quanti punti giocare.
// Restituisce i fotogrammi (F), i colpi (con il fotogramma in cui si vedono), l'impronta della traiettoria e quella del disegno.
// disegno: passi di fisica (120 Hz) per fotogramma di disegno (2 = 60 Hz, 4 = 30 Hz)
export function cattura({ personaggi = '3d', edizione = 'generico', punti = 8, seme = 86, livello = 'casual', profilo = 'medio', modelli = ['fulmine', 'aura'], disegno = 2 } = {}){
  const gen = edizione === 'generico', tre = personaggi === '3d';
  impostaEdizione(edizione);
  if (gen){ impostaScalaVisiva(SCALA_GENERICO); impostaContattoVisivo(true); impostaPassi(true); impostaMovenze(true); }
  let virtuale = 1000; const oraVera = Object.getOwnPropertyDescriptor(performance, 'now');
  Object.defineProperty(performance, 'now', { value: () => virtuale, configurable: true, writable: true });
  try {
    const casoFisso = (s = 7) => () => ((s = (s*16807) % 2147483647)/2147483647);
    const aParte = fn => { const caso = Math.random; Math.random = casoFisso(); try { return fn(); } finally { Math.random = caso; } };
    const h = createHash('sha256'), hd = createHash('sha256'), F = [], colpi = [], v = new THREE.Vector3();
    let passi = 0, prossimo = 0, ultimo = 0, lancioVisto = -1, movenzeViste = 0, primaPasso = null;
    const leggi = (e, a) => {
      const mv = a.natpfMov, o = { pos: W(a.pos), salto: a.natpfSalto || 0, fase: mv?.attivo ? mv.fase : null, lato: mv?.attivo ? mv.lato : null };
      if (mv?.attivo || a.natpfMascot3d?.mov?.on || a.natpfMovToy?.on) movenzeViste++;
      a.root.updateMatrixWorld(true);
      const rig = tre && a.natpfMascot3dOn ? a.natpfMascot3d : null;
      if (rig?.bones){
        rig.group.updateMatrixWorld(true);
        const s = a.root.scale.x < 0 ? rig.left : rig.right, lato = s.name === 'left' ? 'Left' : 'Right', osso = n => W(v.setFromMatrixPosition(rig.bones[n].matrixWorld));
        o.manico = W(v.set(0, 0, s.handleZ).transformDirection(s.hand.bone.matrixWorld));   // asse del manico nella mano
        o.braccio = [osso(lato + 'Arm'), osso(lato + 'ForeArm'), osso(lato + 'Hand')];
        // (gambe: anca, ginocchio, caviglia, punta; destra e sinistra)
        o.gambe = ['Right', 'Left'].map(n => [osso(n + 'UpLeg'), osso(n + 'Leg'), osso(n + 'Foot'), osso(n + 'ToeBase')]);
      }
      const rm = a.racketMesh;
      if (rm){ rm.updateWorldMatrix(true, false); o.fondello = W(v.set(0, 0, 0).applyMatrix4(rm.matrixWorld)); o.centro = W(v.set(0, CENTRO, 0).applyMatrix4(rm.matrixWorld)); o.punta = W(v.set(0, PUNTA, 0).applyMatrix4(rm.matrixWorld)); }
      for (const p of [o.centro, o.punta, o.fondello]) if (p) hd.update(p.map(x => x.toFixed(4)).join(',') + ';');
      return o;
    };
    simulate({ profile: profilo, difficulty: livello, points: punti, seed: seme,
      setup: e => aParte(() => {
        e.scene = new THREE.Scene();
        resetMascotModels(); resetCast();
        if (tre){
          setMascotMode('3d'); setCast('sempre', { save: false }); setPersonaggi3d(modelli);
          for (const id of modelli) adoptMascotModel(id, buildMascotScene(path.join(CARTELLA, 'public', personaggio3dFile(id).replace(/^\.\//, ''))).scene);
        } else { setMascotMode(null); setPersonaggi3d(undefined); if (gen) setPersonaggio('leo', { save: false }); }
        e.racketKinematics = new RacketKinematicsController();
        if (gen) installaContattoVisivo(e);
        e.bodyAnimator = new PlayerBodyAnimator();
        const c = createNatpfCast();
        e._preparePlayerActor(e.player, c.player, c.racket); e._preparePlayerActor(e.playerPartner, c.playerPartner, c.racket);
        e._preparePlayerActor(e.opponent, c.opponent, c.racket); e._preparePlayerActor(e.opponentPartner, c.opponentPartner, c.racket);
        updateNatpfCharacters(e);
      }),
      onStep: e => {
        virtuale = 1000 + e.elapsedTime*1000;
        const b = e.ball; h.update(`${b.pos.x.toFixed(6)},${b.pos.y.toFixed(6)},${b.pos.z.toFixed(6)},${e.player.pos.x.toFixed(5)},${e.player.pos.z.toFixed(5)},${e.opponent.pos.x.toFixed(5)},${e.opponent.pos.z.toFixed(5)};`);
        passi++;
        // colpo: la palla riparte in questo passo di fisica; si vedrà nel prossimo fotogramma di disegno
        const L = e.natpfLancio;
        if (L && L.at !== lancioVisto && L.at >= 0){
          lancioVisto = L.at;
          const chi = L.bound === e.player ? 0 : L.bound === e.opponent ? 1 : (b.lastHitter === 'opponent' ? 1 : 0), rk = (chi ? e.opponent : e.player).racketKinematics;
          // (pv: dove le corde incontrano la palla disegnata, natpf_contatto_visivo.PALLA_VISTA; prima del 05/12 era p)
          // (prima: la palla del motore alla fine del passo di fisica precedente, per sapere dov'era davvero nell'istante del colpo)
          colpi.push({ chi, p: W(L.p), pv: W(L.pv || L.p), t: L.at, scambio: e.phase === 'RALLY', servizio: !!rk?.isServe, tipo: rk?.swingActive ? strokeKind(rk) : null, taglio: rk?.swingShotType || null, fotogramma: F.length, prima: primaPasso });
        }
        primaPasso = { palla: W(b.pos), v: W(b.vel), t: e.elapsedTime };
        if (passi < prossimo) return;
        prossimo = passi + disegno;
        const dt = (passi - ultimo)*DT; ultimo = passi;
        aParte(() => { for (const k of ['player', 'opponent']) e._updatePlayerAnimation(e[k], dt); updateNatpfCharacters(e); });
        // (palla: quella disegnata; fisica: quella del motore, con la sua velocità)
        F.push({ dt, t: e.elapsedTime, palla: W(e._natpfBallDrawPos ? e._natpfBallDrawPos() : b.pos), fisica: W(b.pos), vFisica: W(b.vel), A: [leggi(e, e.player), leggi(e, e.opponent)] });
      },
    });
    return { F, colpi, traiettoria: h.digest('hex').slice(0, 16), disegno: hd.digest('hex').slice(0, 16), movenzeViste };
  } finally {
    if (oraVera) Object.defineProperty(performance, 'now', oraVera); else delete performance.now;
    setPersonaggi3d(undefined); resetMascotModels(); setMascotMode(null); resetCast();
    impostaMovenze(null); impostaPassi(null); impostaContattoVisivo(null); impostaScalaVisiva(null); impostaEdizione(null);
  }
}

// Per ogni colpo dello scambio (non il servizio): che cosa fa la racchetta di chi colpisce intorno al fotogramma del colpo.
//   salto      metri percorsi dal centro delle corde nel fotogramma del colpo (rispetto a chi colpisce)
//   vColpo     lo stesso, in m/s
//   vPrima     velocità media del centro delle corde nei 4 fotogrammi prima (m/s)
//   fermi      quanti di quei 4 fotogrammi con il centro delle corde sotto 0,5 m/s
//   errore     distanza del centro delle corde dal punto in cui si disegna la palla nell'istante del colpo (pv), nel
//              fotogramma del colpo (m). (Fino al 05/12 era il punto da cui il motore fa ripartire la palla, p)
//   saltoPalla quanto la palla disegnata salta nell'istante del colpo: da dove era (palla del motore alla fine del passo di
//              fisica prima del colpo, portata all'istante del colpo) al punto da cui la si disegna ripartire (pv) (m).
//              (Fino al 05/12 dal fotogramma prima, due passi: un rimbalzo in mezzo non si vedeva e la palla appena rimbalzata
//              a 0,12 m risultava a 0,01 m)
//   scattoPalla di quanto al più la palla disegnata si sposta in un fotogramma oltre la palla del motore, nei 10 dopo il colpo (m)
//   giroPugno  (solo 3D) di quanto al più cambia in un fotogramma l'angolo tra il manico della racchetta e l'asse del
//              manico nella mano (gradi), da 14 fotogrammi prima a 10 dopo
//   gomito     (solo 3D) di quanto al più cambia in un fotogramma l'angolo del gomito (gradi), negli stessi fotogrammi
//   cambioLato true se nei 12 fotogrammi prima chi colpisce preparava l'altro lato
//   acc        accelerazione del centro delle corde (differenza seconda rispetto a chi colpisce, m per fotogramma), il
//              massimo da 14 fotogrammi prima a 2 dopo: uno scatto della racchetta
export function misuraColpi({ F, colpi }){
  const out = [];
  for (const c of colpi){
    if (!c.scambio || c.servizio || !c.tipo || c.tipo === 'serve') continue;
    const f0 = c.fotogramma, A = d => F[f0 + d]?.A[c.chi];
    if (!A(-14) || !A(10) || !A(0).centro) continue;
    const rel = d => sub(A(d).centro, [A(d).pos[0], 0, A(d).pos[2]]), vel = d => dist(rel(d), rel(d - 1))/F[f0 + d].dt;
    const prima = [-4, -3, -2, -1].map(vel), m = { chi: c.chi ? 'cpu' : 'giocatore', tipo: c.tipo, taglio: c.taglio };
    m.acc = 0; for (let d = -14; d <= 2; d++){ const a = rel(d), p = rel(d - 1), q = rel(d - 2); m.acc = Math.max(m.acc, Math.hypot(a[0] - 2*p[0] + q[0], a[1] - 2*p[1] + q[1], a[2] - 2*p[2] + q[2])); }
    m.salto = dist(rel(0), rel(-1)); m.vColpo = vel(0); m.vPrima = prima.reduce((a, b) => a + b, 0)/4; m.fermi = prima.filter(x => x < 0.5).length;
    m.errore = dist(A(0).centro, c.pv || c.p);
    { const fp = c.prima || { palla: F[f0 - 1].palla, v: F[f0 - 1].vFisica, t: F[f0 - 1].t }, h = Math.max(0, (c.t ?? fp.t) - fp.t), v = fp.v || [0, 0, 0], pp = [fp.palla[0] + v[0]*h, fp.palla[1] + v[1]*h - 4.575*h*h, fp.palla[2] + v[2]*h];
      m.saltoPalla = dist(pp, c.pv || c.p); m.scattoPalla = 0;
      for (let d = 1; d <= 10; d++){ const a = F[f0 + d], p = F[f0 + d - 1]; if (!a || !p) break; m.scattoPalla = Math.max(m.scattoPalla, dist(sub(a.palla, p.palla), sub(a.fisica, p.fisica))); } }
    // (lato delle movenze: il nome della clip, 'dritto' o 'rovescio')
    const lato = c.tipo === 'backhand' || c.tipo === 'volleyB' ? 'rovescio' : 'dritto';
    m.cambioLato = false; for (let d = -12; d < 0; d++){ const l = A(d).lato; if ((l === 'dritto' || l === 'rovescio') && l !== lato) m.cambioLato = true; }
    if (A(0).manico){
      let pg = null, pe = null; m.giroPugno = 0; m.gomito = 0;
      for (let d = -14; d <= 10; d++){
        const a = A(d), g = gradi(a.manico, sub(a.punta, a.fondello)), e = gradi(sub(a.braccio[0], a.braccio[1]), sub(a.braccio[2], a.braccio[1]));
        if (pg != null){ m.giroPugno = Math.max(m.giroPugno, Math.abs(g - pg)); m.gomito = Math.max(m.gomito, Math.abs(e - pe)); }
        pg = g; pe = e;
      }
    }
    out.push(m);
  }
  return out;
}

// Per ogni servizio: corde e palla disegnata nel colpo, scatti di racchetta e gomito, salto di chi batte.
//   quota, quotaV  quota della palla del motore e di quella disegnata nell'istante del colpo (m)
//   centro         quota del centro delle corde nel fotogramma del colpo (m)
//   errore         distanza del centro delle corde dalla palla disegnata nel fotogramma del colpo (m)
//   acc            accelerazione del centro delle corde (differenza seconda rispetto a chi batte, m per fotogramma), il
//                  massimo da 6 fotogrammi prima a 4 dopo: uno scatto della racchetta
//   gomito         (solo 3D) di quanto al più cambia in un fotogramma l'angolo del gomito (gradi), da 14 prima a 10 dopo
//   salto          di quanto chi batte è sollevato da terra nel fotogramma del colpo (m)
export function misuraServizi({ F, colpi }){
  const out = [];
  for (const c of colpi){
    if (!c.servizio) continue;
    const f0 = c.fotogramma, A = d => F[f0 + d]?.A[c.chi];
    if (!A(-14) || !A(10) || !A(0).centro) continue;
    const rel = d => sub(A(d).centro, [A(d).pos[0], 0, A(d).pos[2]]);
    const m = { chi: c.chi ? 'cpu' : 'giocatore', quota: c.p[1], quotaV: (c.pv || c.p)[1], centro: A(0).centro[1], errore: dist(A(0).centro, c.pv || c.p), salto: A(0).salto || 0, acc: 0 };
    for (let d = -6; d <= 4; d++){ const a = rel(d), p = rel(d - 1), q = rel(d - 2); m.acc = Math.max(m.acc, Math.hypot(a[0] - 2*p[0] + q[0], a[1] - 2*p[1] + q[1], a[2] - 2*p[2] + q[2])); }
    if (A(0).braccio){
      const el = d => gradi(sub(A(d).braccio[0], A(d).braccio[1]), sub(A(d).braccio[2], A(d).braccio[1]));
      m.gomito = 0; for (let d = -13; d <= 10; d++) m.gomito = Math.max(m.gomito, Math.abs(el(d) - el(d - 1)));
    }
    out.push(m);
  }
  return out;
}

// Ginocchio contro il piede (personaggi 3D), come docs/audit-lancio/strumenti/movenze/verifiche.mjs: in un fotogramma con
// le movenze, una gamba con il ginocchio che sporge (rispetto alla linea anca–caviglia, in pianta) a più di 110° dalla
// punta del piede e piegata di più di 25°. Per attore (0 chi gioca, 1 la CPU): { n, indietro, fasi: { fase: [n, indietro] } }
export function misuraGinocchia({ F }){
  const gin = (hip, kn, an, toe) => {
    const t = (hip[1] - kn[1])/Math.max(1e-6, hip[1] - an[1]), px = hip[0] + (an[0] - hip[0])*t, pz = hip[2] + (an[2] - hip[2])*t;
    return { ang: gradi([kn[0] - px, 0, kn[2] - pz], [toe[0] - an[0], 0, toe[2] - an[2]]), fless: 180 - gradi(sub(hip, kn), sub(an, kn)) };
  };
  return [0, 1].map(k => {
    const o = { n: 0, indietro: 0, fasi: {} };
    for (const f of F){
      const a = f.A[k]; if (!a?.gambe || !a.fase) continue;
      const fase = a.fase + (a.lato ? ':' + a.lato : ''), q = (o.fasi[fase] ||= [0, 0]);
      const male = a.gambe.some(g => { const r = gin(...g); return r.ang > 110 && r.fless > 25; });
      o.n++; q[0]++; if (male){ o.indietro++; q[1]++; }
    }
    return o;
  });
}
