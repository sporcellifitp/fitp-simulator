// B86 · Movenze da tennista vero (solo l'aspetto, solo nel generico): clip ricavate dallo scheletro di un giocatore vero
// (natpf_movenze_dati.js), tempo della clip legato all'impatto del motore, preparazione mentre la palla arriva, passi
// piantati nel mondo, personaggi 3D e personaggi costruiti nel codice. La fiera resta identica; il gioco non cambia.
// Richiesta dell'utente del 26/11/2026; analisi e numeri in docs/b86/movenze.md.
// node --import ./test/register.mjs --test test/natpf-b86-movenze.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { impostaEdizione, EDIZIONI, lancioVy, LANCIO, GIOCO_FIERA } from '../src/natpf/natpf_edition.js';
import { quotaLancio, LANCIO_DA } from '../src/natpf/natpf_contatto_visivo.js';
import { CLIP_DATI } from '../src/natpf/natpf_movenze_dati.js';
import { G, NG, IMPATTO, MOV, PASSI, clips, campiona, racchettaClip, tempoColpo, previsione, aggiornaMovenze, nuovoStato, movenzeAttive, impostaMovenze, impostaRovescioSpecchiato, imbardataBacino, imbardataSpalle, scalaGamba, clipDelColpo, posaPronta } from '../src/natpf/natpf_movenze.js';
import { applicaMovenzeToy, ripristinaToy, TOY } from '../src/natpf/natpf_movenze_toy.js';
import { setCast, resetCast } from '../src/natpf/natpf_personaggi.js';
import { setPersonaggi3d, personaggio3dFile } from '../src/natpf/natpf_personaggi3d.js';
import { setMascotMode, adoptMascotModel, resetMascotModels } from '../src/natpf/natpf_mascot_models.js';
import { updatePlayerBodyAnimation } from '../src/player_body_animation.js';
import { buildMascotScene } from './mascotte-glb.mjs';
import { mem, engineOf, mountActor, swing, world } from './mascotte-campo.mjs';

const CARTELLA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const gradi = r => r*180/Math.PI;
const dist = (J, a, b) => Math.hypot(J[a*3] - J[b*3], J[a*3 + 1] - J[b*3 + 1], J[a*3 + 2] - J[b*3 + 2]);
const OSSA = [[G.lhip, G.pelvis], [G.rhip, G.pelvis], [G.chest, G.pelvis], [G.lsh, G.chest], [G.rsh, G.chest], [G.head, G.chest], [G.lel, G.lsh], [G.lwr, G.lel], [G.rel, G.rsh], [G.rwr, G.rel], [G.lkn, G.lhip], [G.lank, G.lkn], [G.rkn, G.rhip], [G.rank, G.rkn]];
test.after(() => { impostaMovenze(null); impostaRovescioSpecchiato(false); impostaEdizione(null); setPersonaggi3d(undefined); resetMascotModels(); setMascotMode(null); resetCast(); });

test('pacchetti: le movenze sono del generico, la fiera non le ha', () => {
  assert.equal(EDIZIONI.generico.aspetto.movenze, true);
  assert.equal(EDIZIONI['torino-2026'].aspetto.movenze, false);
  impostaMovenze(null);
  impostaEdizione('torino-2026'); assert.equal(movenzeAttive(), false);
  impostaEdizione('generico'); assert.equal(movenzeAttive(), true);
  impostaEdizione(null);
});

test('dati delle clip: leggeri, ossa di lunghezza costante, impatto dentro la clip, il giocatore guarda la rete, destro', () => {
  assert.deepEqual(Object.keys(CLIP_DATI).sort(), ['dritto', 'rovescio', 'servizio']);
  const file = fs.statSync(path.join(CARTELLA, 'src/natpf/natpf_movenze_dati.js')).size;
  assert.ok(file < 100_000, `file dei dati ${file} byte`);
  for (const [nome, d] of Object.entries(CLIP_DATI)){
    assert.ok(JSON.stringify(d).length <= 40_000, `${nome}: ${JSON.stringify(d).length} byte, al più 40 KB`);
    assert.equal(d.q.length, d.n*NG*3); assert.ok(d.q.every(Number.isInteger), 'millimetri interi');
    assert.equal(d.appoggi.length, d.n);
    const c = clips()[nome], J = new Float32Array(NG*3), F = c.fasi;
    // fasi in ordine, impatto dentro la clip (con spazio prima e dopo)
    assert.ok(F.pronto >= 0 && F.pronto <= F.giro && F.contatto > F.giro + 0.4 && F.chiusura > F.contatto + 0.15 && F.fine > F.chiusura && F.fine <= c.dur + 1e-6, JSON.stringify(F));
    // ossa: la stessa lunghezza in tutti i fotogrammi (i dati sono in millimetri interi: tolleranza 2%)
    const L0 = {};
    for (let f = 0; f < c.n; f++){
      campiona(c, f/c.fps, J);
      for (const [a, b] of OSSA){ const l = dist(J, a, b), k = `${a}-${b}`; L0[k] ??= l; assert.ok(Math.abs(l - L0[k]) < 0.02*L0[k] + 0.002, `${nome} fotogramma ${f} osso ${k}: ${l.toFixed(3)} invece di ${L0[k].toFixed(3)}`); }
      // niente sotto il campo, bacino a un'altezza da persona
      for (let g = 0; g < NG; g++) assert.ok(J[g*3 + 1] > -0.02, `${nome} ${f}: giunto ${g} sotto terra`);
      assert.ok(J[1] > 0.5 && J[1] < 1.1, `${nome} ${f}: bacino a ${J[1]}`);
    }
    // destra e sinistra uguali, misure da persona
    assert.ok(Math.abs(L0[`${G.lkn}-${G.lhip}`] - L0[`${G.rkn}-${G.rhip}`]) < 0.004);
    assert.ok(Math.abs(d.gamba - (L0[`${G.lkn}-${G.lhip}`] + L0[`${G.lank}-${G.lkn}`])) < 0.006, 'gamba dichiarata');
    assert.ok(d.gamba > 0.65 && d.gamba < 0.95 && d.braccio > 0.35 && d.braccio < 0.65);
    // piedi piantati: nei tratti d'appoggio la caviglia non si sposta (meno di 4 mm tra due fotogrammi)
    for (let f = 1; f < c.n; f++) for (const [bit, ank] of [[1, G.lank], [2, G.rank]]){
      if (!(+d.appoggi[f] & bit) || !(+d.appoggi[f - 1] & bit)) continue;
      const o = f*NG*3 + ank*3, p = o - NG*3, sp = Math.hypot(d.q[o] - d.q[p], d.q[o + 2] - d.q[p + 2]);
      assert.ok(sp <= 4, `${nome} fotogramma ${f}: piede in appoggio che scivola di ${sp} mm`);
    }
    // chiavi della racchetta: versori, in ordine di tempo, dentro la clip
    let tp = -1;
    for (const k of d.racchetta){ assert.ok(k[0] >= tp && k[0] <= c.dur + 1e-4);   // (tempi delle chiavi a quattro decimali)
      tp = k[0]; assert.ok(Math.abs(Math.hypot(k[1], k[2], k[3]) - 1) < 0.01); assert.ok(Math.abs(Math.hypot(k[4], k[5], k[6]) - 1) < 0.01); }
  }
  // DRITTO. Attesa: guarda la rete. Carica: spalle girate verso destra più delle anche (giro del busto), racchetta dietro.
  // Impatto: polso dal lato della racchetta e davanti al bacino, all'altezza del fianco. Chiusura: spalle girate dall'altra parte.
  const c = clips().dritto, J = new Float32Array(NG*3), F = c.fasi;
  campiona(c, F.pronto, J);
  assert.ok(Math.abs(gradi(imbardataBacino(J))) < 12 && Math.abs(gradi(imbardataSpalle(J))) < 15, `attesa: bacino ${gradi(imbardataBacino(J)).toFixed(0)}°, spalle ${gradi(imbardataSpalle(J)).toFixed(0)}°`);
  assert.ok(J[G.lsh*3] > J[G.rsh*3] + 0.2, 'la spalla sinistra è a +x');
  campiona(c, F.carica, J);
  const bc = gradi(imbardataBacino(J)), sc = gradi(imbardataSpalle(J));
  assert.ok(sc < -80 && sc > -115 && bc < -45 && sc < bc - 20, `carica: bacino ${bc.toFixed(0)}°, spalle ${sc.toFixed(0)}°`);
  assert.ok(J[G.rwr*3 + 2] < J[2] - 0.35, 'racchetta dietro');
  campiona(c, F.contatto, J);
  assert.ok(J[G.rwr*3] < J[0] - 0.3 && J[G.rwr*3 + 2] > J[2] + 0.15 && J[G.rwr*3 + 1] > 0.8 && J[G.rwr*3 + 1] < 1.35, `impatto: polso ${[J[G.rwr*3] - J[0], J[G.rwr*3 + 1], J[G.rwr*3 + 2] - J[2]].map(v => v.toFixed(2))}`);
  assert.ok(Math.abs(gradi(imbardataSpalle(J))) < 30, `impatto: spalle a ${gradi(imbardataSpalle(J)).toFixed(0)}°`);
  // piede sinistro avanti (appoggio neutro, passo verso la palla) e peso che è passato avanti dalla carica
  assert.ok(J[G.lank*3 + 2] > J[G.rank*3 + 2] + 0.35, 'appoggio: sinistro avanti');
  const zc = J[2]; campiona(c, F.carica, J); assert.ok(zc > J[2] + 0.2, `peso avanti di ${(zc - J[2]).toFixed(2)} m`);
  campiona(c, F.chiusura, J);
  assert.ok(gradi(imbardataSpalle(J)) > 35, `chiusura: spalle a ${gradi(imbardataSpalle(J)).toFixed(0)}°`);
  // SERVIZIO: di fianco alla rete; lancio: mano libera in alto; impatto: polso della racchetta sopra la testa
  const s = clips().servizio; campiona(s, s.fasi.pronto, J);
  assert.ok(gradi(imbardataBacino(J)) < -35, `servizio, attesa: bacino ${gradi(imbardataBacino(J)).toFixed(0)}°`);
  campiona(s, s.fasi.trofeo, J); assert.ok(J[G.lwr*3 + 1] > J[G.head*3 + 1], 'trofeo: braccio del lancio sopra la testa');
  campiona(s, s.fasi.contatto, J); assert.ok(J[G.rwr*3 + 1] > J[G.head*3 + 1] && J[G.rwr*3 + 1] > 1.5, `servizio, impatto: polso a ${J[G.rwr*3 + 1].toFixed(2)} m`);
});

test('rovescio a due mani vero: le due mani sul manico per tutto il colpo, giro a sinistra, impatto davanti, chiusura sopra la spalla destra', () => {
  impostaRovescioSpecchiato(false);
  const C = clips(), c = C.rovescio, F = c.fasi, J = new Float32Array(NG*3), rel = (g, k) => J[g*3 + k] - J[k];
  assert.equal(c.presa2, true); assert.equal(c.dueMani, false); assert.equal(C.dritto.presa2, false);
  assert.equal(CLIP_DATI.rovescio.fonte, '8-rovescio2-lato + 9-rovescio2-34');
  assert.equal(clipDelColpo('backhand'), 'rovescio'); assert.equal(clipDelColpo('volleyB'), 'rovescio'); assert.equal(clipDelColpo('forehand'), 'dritto'); assert.equal(clipDelColpo('serve'), 'servizio');
  // le due mani insieme dall'inizio alla fine (polsi a non più di 0,45 m nei dati: la sinistra sta sopra la destra sul manico)
  for (let f = 0; f < c.n; f++){ campiona(c, f/c.fps, J); assert.ok(dist(J, G.lwr, G.rwr) <= 0.45, `fotogramma ${f}: polsi a ${dist(J, G.lwr, G.rwr).toFixed(2)} m`); }
  campiona(c, F.pronto, J);
  assert.ok(Math.abs(gradi(imbardataBacino(J))) < 12 && Math.abs(gradi(imbardataSpalle(J))) < 15, 'attesa: di fronte alla rete');
  // carica: girato verso SINISTRA (angoli positivi), mani dietro e dal lato sinistro
  campiona(c, F.carica, J);
  const bc = gradi(imbardataBacino(J)), sc = gradi(imbardataSpalle(J));
  assert.ok(sc > 75 && sc < 115 && bc > 60, `carica: bacino ${bc.toFixed(0)}°, spalle ${sc.toFixed(0)}°`);
  assert.ok(rel(G.rwr, 0) > 0.15 && rel(G.lwr, 0) > 0.25 && rel(G.lwr, 2) < -0.3 && rel(G.rwr, 2) < 0, `carica: polso destro ${[rel(G.rwr, 0), rel(G.rwr, 2)].map(v => v.toFixed(2))}, sinistro ${[rel(G.lwr, 0), rel(G.lwr, 2)].map(v => v.toFixed(2))}`);
  // impatto: mani davanti al bacino, all'altezza del fianco; piede DESTRO avanti (passo verso la palla); spalle ancora un po' chiuse
  campiona(c, F.contatto, J);
  assert.ok(rel(G.rwr, 2) > 0.2 && rel(G.lwr, 2) > 0.1 && J[G.rwr*3 + 1] > 0.8 && J[G.rwr*3 + 1] < 1.3, `impatto: polso destro avanti di ${rel(G.rwr, 2).toFixed(2)} m a ${J[G.rwr*3 + 1].toFixed(2)} m`);
  assert.ok(J[G.rank*3 + 2] > J[G.lank*3 + 2] + 0.35, 'appoggio: destro avanti');
  const si = gradi(imbardataSpalle(J)); assert.ok(si > 0 && si < 50, `impatto: spalle a ${si.toFixed(0)}°`);
  const zc = J[2]; campiona(c, F.carica, J); assert.ok(zc > J[2] + 0.05, `peso avanti di ${(zc - J[2]).toFixed(2)} m`);
  // chiusura: le mani salgono sopra la spalla destra (polso destro alto, dal lato destro), le spalle hanno continuato a girare
  campiona(c, F.chiusura, J);
  assert.ok(J[G.rwr*3 + 1] > J[G.rsh*3 + 1] - 0.05 && J[G.rwr*3] < J[G.chest*3], `chiusura: polso destro a ${J[G.rwr*3 + 1].toFixed(2)} m (spalla ${J[G.rsh*3 + 1].toFixed(2)}), x ${(J[G.rwr*3] - J[G.chest*3]).toFixed(2)} dal petto`);
  assert.ok(gradi(imbardataSpalle(J)) < si, 'le spalle continuano a girare dopo l\'impatto');
  const d = [0, 0, 0], f = [0, 0, 0];
  racchettaClip(c, F.contatto, d, f); assert.ok(d[0] > 0.8, 'all\'impatto la racchetta punta verso la sinistra del giocatore');
  racchettaClip(c, F.chiusura, d, f); assert.ok(d[0] < -0.3 && d[2] < -0.5, 'in chiusura la racchetta punta dietro la spalla destra');
});

test('ripiego: senza la clip vera il rovescio si ricava dal dritto specchiato (come prima)', () => {
  impostaRovescioSpecchiato(true);
  const C = clips(), a = new Float32Array(NG*3), b = new Float32Array(NG*3);
  assert.equal(C.rovescio.dueMani, true); assert.equal(C.dritto.dueMani, false);
  for (const t of [0.1, C.dritto.fasi.carica, C.dritto.fasi.contatto, C.dritto.fasi.chiusura]){
    campiona(C.dritto, t, a); campiona(C.rovescio, t, b);
    assert.ok(Math.abs(imbardataSpalle(a) + imbardataSpalle(b)) < 1e-4, 'giro delle spalle opposto');
    assert.ok(Math.abs(a[G.rwr*3] + b[G.lwr*3]) < 1e-5 && Math.abs(a[G.rwr*3 + 1] - b[G.lwr*3 + 1]) < 1e-5, 'il polso sinistro fa il percorso del destro');
  }
  impostaRovescioSpecchiato(false);
  assert.equal(clips().rovescio.presa2, true, 'tolto il ripiego torna la clip vera');
});

test('tempo: l\'impatto della clip cade all\'impatto del motore (0,34 dello swing)', () => {
  assert.equal(IMPATTO, 0.34);
  for (const c of Object.values(clips())){
    assert.equal(tempoColpo(c, IMPATTO, 0.33), c.fasi.contatto);
    assert.ok(Math.abs(tempoColpo(c, 0.64, 0.33) - c.fasi.contatto - 0.099) < 1e-9, 'intorno all\'impatto il tempo è quello vero');
  }
});

// attore e motore finti: quello che le movenze leggono
function scena({ z = 11.5, x = 0, mancino = false } = {}){
  const sg = z > 0 ? 1 : -1;
  const actor = { pos: { x, y: 0, z }, sideSign: sg, root: { rotation: { y: sg > 0 ? Math.PI : 0 }, scale: { x: (mancino ? -1 : 1)*0.91, y: 0.91, z: 0.91 } }, racketKinematics: { swingActive: false } };
  const altro = { sideSign: -sg, pos: { x: 0, y: 0, z: -z } };
  const engine = { phase: 'RALLY', elapsedTime: 10, phaseTimer: 0, ball: { pos: { x: 0, y: 1, z: -sg*11 }, vel: { x: 0, y: 0, z: sg*16 }, inPlay: true, lastHitter: sg > 0 ? 'opponent' : 'player' }, score: { server: 'nessuno' },
    player: sg > 0 ? actor : altro, opponent: sg > 0 ? altro : actor };
  return { actor, engine, altro };
}

test('preparazione e colpo: il giro parte mentre la palla arriva, l\'impatto è a tempo, poi accompagnamento e ritorno', () => {
  impostaMovenze(true);
  for (const caso of [{ lato: 'dritto', bx: 0.9, z: 11.5 }, { lato: 'rovescio', bx: -0.9, z: 11.5 }, { lato: 'dritto', bx: -0.9, z: -11.5 }, { lato: 'dritto', bx: -0.9, z: 11.5, mancino: true }]){
    const { actor, engine } = scena({ z: caso.z, mancino: caso.mancino }), b = engine.ball, sg = actor.sideSign, rk = actor.racketKinematics, C = clips(), c = C[caso.lato];
    b.pos.x = caso.bx;      // chi gioca (z > 0) guarda −z: la sua destra è +x del campo
    const pv = previsione(engine, actor);
    assert.equal(pv.ok, true); assert.equal(pv.lato, caso.lato, JSON.stringify(caso));
    assert.ok(Math.abs(pv.tau - (22.5 - (sg > 0 ? MOV.impattoGiocatore : 0.7))/16) < 0.05, `arrivo previsto tra ${pv.tau.toFixed(2)} s`);
    let st, colpito = -1, maxGiro = 0, tPrima = 0, giroAMeta = 0, giroImpatto = null, giroDopo = null; const dt = 1/60, segno = caso.lato === 'dritto' ? -1 : 1;
    for (let i = 0; i < 260; i++){
      engine.elapsedTime += dt; b.pos.z += b.vel.z*dt;
      if (colpito < 0 && Math.abs(actor.pos.z - b.pos.z) < 0.3 + 16*dt){
        // il motore decide il colpo adesso: lo swing parte già vicino all'impatto (come nel gioco: 0,29–0,35)
        colpito = i; tPrima = st.t; Object.assign(rk, { swingActive: true, swingElapsed: 0.3*0.33, swingDuration: 0.33, swingSide: caso.lato === 'dritto' ? 'forehand' : 'backhand', swingShotType: 'topspin' });
        b.vel.z = -b.vel.z; b.lastHitter = sg > 0 ? 'player' : 'opponent';
      } else if (rk.swingActive){ rk.swingElapsed += dt; if (rk.swingElapsed >= rk.swingDuration) rk.swingActive = false; }
      st = aggiornaMovenze(engine, actor, dt, 1.15);
      assert.equal(st.attivo, true);
      const giro = segno*gradi(imbardataSpalle(st.J));
      if (colpito < 0){ maxGiro = Math.max(maxGiro, giro); if (Math.abs(pv.tau - i*dt - 0.5) < dt) giroAMeta = giro; }
      if (rk.swingActive && giroImpatto == null && rk.swingElapsed/rk.swingDuration >= IMPATTO){ giroImpatto = giro; assert.ok(Math.abs(st.t - (c.fasi.contatto + (rk.swingElapsed/rk.swingDuration - IMPATTO)*0.33)) < 1e-6, 'tempo della clip sullo swing del motore'); }
      if (colpito > 0 && i === colpito + 15) giroDopo = giro;
      if (i === colpito){ assert.equal(st.fase, 'colpo'); assert.equal(st.lato, caso.lato); }
    }
    assert.ok(colpito > 60, 'la palla è arrivata');
    // mezzo secondo prima dell'arrivo le spalle sono già girate dalla parte del colpo; il giro massimo è quello del riferimento
    assert.ok(giroAMeta > 70, `${caso.lato}: spalle a ${giroAMeta.toFixed(0)}° mezzo secondo prima dell'impatto`);
    assert.ok(maxGiro > 85 && maxGiro < 115, `${caso.lato}: giro massimo ${maxGiro.toFixed(0)}°`);
    // nel fotogramma del colpo la clip era già a un passo dall'impatto (niente salto dalla posizione d'attesa)
    assert.ok(c.fasi.contatto - tPrima < 0.08 && c.fasi.contatto - tPrima > 0, `la clip era a ${(c.fasi.contatto - tPrima).toFixed(3)} s dall'impatto`);
    // (dritto: spalle quasi parallele alla rete all'impatto e oltre i 30° dall'altra parte 0,25 s dopo; rovescio a due mani
    // vero: ancora chiuse di 30–40° all'impatto, poi continuano a girare più piano)
    if (caso.lato === 'dritto'){ assert.ok(Math.abs(giroImpatto) < 30, `spalle all'impatto ${giroImpatto?.toFixed(0)}°`); assert.ok(giroDopo < -30, `accompagnamento: spalle dall'altra parte (${giroDopo?.toFixed(0)}°)`); }
    else { assert.ok(giroImpatto > 0 && giroImpatto < 50, `rovescio: spalle all'impatto ${giroImpatto?.toFixed(0)}°`); assert.ok(giroDopo < giroImpatto, `rovescio: le spalle continuano a girare (${giroDopo?.toFixed(0)}° dopo ${giroImpatto?.toFixed(0)}°)`); }
    // dopo l'accompagnamento si torna alla posizione d'attesa
    assert.equal(st.fase, 'base'); assert.ok(st.w < 0.05 && Math.abs(gradi(imbardataSpalle(st.J))) < 15, `ritorno: peso ${st.w.toFixed(2)}, spalle ${gradi(imbardataSpalle(st.J)).toFixed(0)}°`);
  }
  impostaMovenze(null);
});

test('previsione: solo la palla che viene verso l\'attore, colpita dall\'altra parte; niente fuori dallo scambio', () => {
  const { actor, engine } = scena();
  assert.equal(previsione(engine, actor).ok, true);
  engine.ball.lastHitter = 'player'; assert.equal(previsione(engine, actor).ok, false);
  engine.ball.lastHitter = 'opponent'; engine.ball.vel.z = -16; assert.equal(previsione(engine, actor).ok, false);
  engine.ball.vel.z = 16; engine.phase = 'POINT_OVER'; assert.equal(previsione(engine, actor).ok, false);
  engine.phase = 'RALLY'; engine.ball.inPlay = false; assert.equal(previsione(engine, actor).ok, false);
  // lato: quello che il motore della racchetta sta preparando (anticipationSide), se c'è; altrimenti dalla palla
  engine.ball.inPlay = true; engine.ball.pos.x = 0.9;   // a destra di chi gioca (che guarda −z): dritto
  assert.equal(previsione(engine, actor).lato, 'dritto');
  actor.racketKinematics.anticipationSide = 'backhand'; assert.equal(previsione(engine, actor).lato, 'rovescio');
  actor.racketKinematics.anticipationSide = 'overhead'; assert.equal(previsione(engine, actor).lato, 'dritto');
});

test('servizio: attesa di fianco, lancio che porta la clip all\'impatto nel tempo del lancio del gioco', () => {
  impostaMovenze(true);
  const { actor, engine } = scena(), c = clips().servizio, rk = actor.racketKinematics, dt = 1/60;
  engine.score.server = 'player'; engine.phase = 'SERVE_STANCE'; engine.ball.inPlay = false;
  let st;
  for (let i = 0; i < 40; i++){ engine.elapsedTime += dt; st = aggiornaMovenze(engine, actor, dt, 1.15); }
  assert.equal(st.fase, 'battuta'); assert.ok(gradi(imbardataBacino(st.J)) < -30, 'di fianco alla rete');
  // lancio del generico: 5,4 m/s, colmo dopo 0,59 s (il valore si legge dalla palla, non è scritto qui)
  engine.phase = 'SERVE_TOSS'; engine.phaseTimer = 0; Object.assign(engine.ball.pos, { x: actor.pos.x, y: 1.18, z: actor.pos.z }); Object.assign(engine.ball.vel, { x: 0, y: 5.4, z: 0 });
  let alto = 0;
  for (let i = 0; i < 34; i++){
    engine.elapsedTime += dt; engine.phaseTimer += dt; engine.ball.vel.y -= 9.15*dt; engine.ball.pos.y += engine.ball.vel.y*dt;
    st = aggiornaMovenze(engine, actor, dt, 1.15); alto = Math.max(alto, st.J[G.lwr*3 + 1]);
  }
  assert.equal(st.fase, 'lancio');
  assert.ok(c.fasi.contatto - st.t < 0.12 && st.t < c.fasi.contatto, `al colmo la clip è a ${(c.fasi.contatto - st.t).toFixed(2)} s dall'impatto`);
  assert.ok(alto > 1.7*1.15*0.9, `braccio del lancio in alto (${alto.toFixed(2)} m)`);
  Object.assign(rk, { swingActive: true, swingElapsed: IMPATTO*0.38, swingDuration: 0.38, swingSide: 'overhead', swingShotType: 'serve', isServe: true });
  engine.phase = 'RALLY'; st = aggiornaMovenze(engine, actor, dt, 1.15);
  assert.equal(st.fase, 'colpo'); assert.equal(st.lato, 'servizio'); assert.ok(Math.abs(st.t - c.fasi.contatto) < 1e-6);
  impostaMovenze(null);
});

test('passi piantati nel mondo: il piede a terra non scivola, passi alternati, di lato accostati e poi incrociati col bacino girato; split-step', () => {
  impostaMovenze(true);
  const corsa = (vx, vz, secondi = 3) => {
    const { actor, engine } = scena(); engine.ball.inPlay = false;
    const dt = 1/60, prima = [null, null], r = { scivola: 0, passi: 0, insieme: 0, incrocio: 0, giro: [], n: 0, tesa: 0 }, su = [false, false];
    for (let i = 0; i < secondi*60; i++){
      actor.pos.x += vx*dt; actor.pos.z += vz*dt; engine.elapsedTime += dt;
      const st = aggiornaMovenze(engine, actor, dt, 1.15), P = st.passi.p;
      if (i < 40) { prima[0] = { ...P[0] }; prima[1] = { ...P[1] }; continue; }
      for (let k = 0; k < 2; k++){
        if (!P[k].aria && !prima[k].aria) r.scivola = Math.max(r.scivola, Math.hypot(P[k].x - prima[k].x, P[k].z - prima[k].z));
        if (P[k].aria && !su[k]) r.passi++; su[k] = P[k].aria; prima[k] = { ...P[k] };
      }
      if (P[0].aria && P[1].aria) r.insieme++;
      if (st.J[G.lank*3] < st.J[G.rank*3]) r.incrocio++;
      r.giro.push(gradi(imbardataBacino(st.J))); r.n++;
      // la caviglia resta alla portata della gamba (anca–caviglia non oltre la gamba del riferimento)
      for (const [h, a] of [[G.lhip, G.lank], [G.rhip, G.rank]]) if (dist(st.J, h, a) > clips().dritto.gamba*1.15*1.02) r.tesa++;
    }
    r.passiAlSecondo = r.passi/(r.n/60); r.giroMedio = r.giro.reduce((a, b) => a + b, 0)/r.giro.length;
    return r;
  };
  // chi gioca guarda −z: +x del campo è la sua destra (x canonico negativo)
  const piano = corsa(2, 0), forte = corsa(5, 0), avanti = corsa(0, -4), fermo = corsa(0, 0, 1.5);
  for (const [nome, r] of [['di lato 2 m/s', piano], ['di lato 5 m/s', forte], ['avanti 4 m/s', avanti], ['fermo', fermo]]) assert.ok(r.scivola < 1e-9, `${nome}: il piede a terra si sposta di ${r.scivola} m`);
  assert.equal(fermo.passi, 0, 'da fermo nessun passo');
  assert.ok(piano.passiAlSecondo > 3 && piano.passiAlSecondo < 6.5 && forte.passiAlSecondo > 3.5 && forte.passiAlSecondo < 7, `passi al secondo: ${piano.passiAlSecondo.toFixed(1)} e ${forte.passiAlSecondo.toFixed(1)} (riferimento 4–5)`);
  assert.equal(piano.insieme, 0, 'sotto la velocità di corsa mai tutti e due i piedi in aria');
  assert.equal(piano.incrocio, 0, 'passi accostati: i piedi non si incrociano');
  assert.ok(Math.abs(piano.giroMedio) < 12, `passi accostati: bacino verso la rete (${piano.giroMedio.toFixed(0)}°)`);
  assert.ok(forte.giroMedio < -40, `corsa di lato verso destra: bacino girato a destra (${forte.giroMedio.toFixed(0)}°)`);
  assert.ok(forte.incrocio > 10, `corsa di lato: i piedi si incrociano (${forte.incrocio} fotogrammi)`);
  assert.ok(piano.tesa + forte.tesa + avanti.tesa === 0, 'gamba mai oltre la sua lunghezza');
  // split-step: al colpo di chi sta dall'altra parte i due piedi si staccano insieme e atterrano più larghi
  const { actor, engine, altro } = scena(); engine.ball.inPlay = false;
  let st; const dt = 1/60;
  for (let i = 0; i < 30; i++){ engine.elapsedTime += dt; st = aggiornaMovenze(engine, actor, dt, 1.15); }
  const largo0 = Math.abs(st.J[G.lank*3] - st.J[G.rank*3]), y0 = st.J[1];
  engine.natpfLancio = { at: engine.elapsedTime, bound: altro };
  let volo = 0, largo1 = 0, giu = 0;
  for (let i = 0; i < 40; i++){ engine.elapsedTime += dt; st = aggiornaMovenze(engine, actor, dt, 1.15); if (st.passi.p[0].aria && st.passi.p[1].aria) volo++; largo1 = Math.max(largo1, Math.abs(st.J[G.lank*3] - st.J[G.rank*3])); giu = Math.max(giu, y0 - st.J[1]); }
  assert.ok(volo >= 10 && volo <= 20, `split-step: ${volo} fotogrammi in volo (${PASSI.splitT} s)`);
  assert.ok(largo1 > largo0 + 0.12, `appoggio più largo: da ${largo0.toFixed(2)} a ${largo1.toFixed(2)} m`);
  assert.ok(giu > 0.04, `ginocchia: il bacino scende di ${giu.toFixed(3)} m`);
  impostaMovenze(null);
});

test('spente (fiera): la posa non si calcola e i personaggi restano quelli di prima', () => {
  impostaMovenze(null); impostaEdizione('torino-2026');
  const { actor, engine } = scena();
  const st = aggiornaMovenze(engine, actor, 1/60, 1.15);
  assert.equal(st.attivo, false);
  // personaggio costruito nel codice: niente sui perni
  const m = mountActor('p1').actor; m.natpfMov = nuovoStato();
  const prima = m.rig.hipPivot.rotation.toArray().join();
  assert.equal(applicaMovenzeToy(m), false); assert.equal(ripristinaToy(m), false);
  assert.equal(m.rig.hipPivot.rotation.toArray().join(), prima);
  // stesso passo del motore con le movenze spente a mano e con il pacchetto della fiera: stessi perni
  const E1 = engineOf(), E2 = engineOf();
  impostaMovenze(false);
  for (let f = 0; f < 50; f++){ if (f === 10) swing(E1, 'player', 'forehand'); E1.step(1/60); }
  impostaMovenze(null);
  for (let f = 0; f < 50; f++){ if (f === 10) swing(E2, 'player', 'forehand'); E2.step(1/60); }
  for (const n of ['hipPivot', 'neckPivot', 'footLPivot', 'footRPivot', 'handLPivot', 'handRPivot']) assert.deepEqual(E2.player.rig[n].position.toArray(), E1.player.rig[n].position.toArray(), n);
  assert.equal(E2.player.natpfMovToy, undefined, 'nella fiera nessuna traccia delle movenze');
  impostaEdizione(null);
});

test('personaggi del codice: il busto gira con la clip, la racchetta resta nel pugno, e il motore non se ne accorge', () => {
  impostaEdizione('generico');
  // due motori uguali: uno con le movenze disegnate a ogni fotogramma, l'altro senza. Lo stato dell'animazione del motore
  // (perni prima del disegno) deve restare identico: il disegno rimette i perni come li aveva trovati
  const A = engineOf(), B = engineOf(), v = new THREE.Vector3();
  const palla = E => { E.phase = 'RALLY'; E.score = { server: 'nessuno' }; E.ball = { pos: new THREE.Vector3(1.0, 1, -11), vel: new THREE.Vector3(0, 0, 16), inPlay: true, lastHitter: 'opponent' }; };
  palla(A); palla(B);
  let giroMin = 0, differenze = 0, pugno = 0, passi = 0;
  for (let f = 0; f < 150; f++){
    for (const [E, on] of [[A, true], [B, false]]){
      impostaMovenze(on);
      E.ball.pos.z += E.ball.vel.z/60;
      if (f === 82){ swing(E, 'player', 'forehand'); E.ball.vel.z = -16; E.ball.lastHitter = 'player'; }
      E.step(1/60);
    }
    const a = A.player, b = B.player;
    assert.equal(a.natpfMov.attivo, true); assert.equal(a.natpfMovToy.on, true);
    giroMin = Math.min(giroMin, a.rig.hipPivot.rotation.y);
    // la racchetta è nel pugno: il punto del manico sta sulla mano della racchetta
    a.root.updateMatrixWorld(true);
    const manico = v.set(0, 0.1, 0).applyMatrix4(a.racketMesh.matrixWorld).clone(), mano = world(a.rig.handRPivot);
    pugno = Math.max(pugno, manico.distanceTo(mano));
    // prima del prossimo passo del motore i perni tornano quelli del motore: uguali al gemello senza movenze
    ripristinaToy(a);
    for (const n of ['hipPivot', 'neckPivot', 'footLPivot', 'footRPivot', 'handLPivot', 'handRPivot']){ if (a.rig[n].position.distanceTo(b.rig[n].position) > 1e-12 || Math.abs(a.rig[n].rotation.y - b.rig[n].rotation.y) > 1e-12) differenze++; }
    if (a.racketPivot.position.distanceTo(b.racketPivot.position) > 1e-12) differenze++;
    passi++;
  }
  assert.equal(differenze, 0, 'i perni del motore non portano traccia del disegno');
  assert.ok(giroMin < -1.0, `il busto gira di ${gradi(giroMin).toFixed(0)}° nella preparazione del dritto`);
  assert.ok(pugno < 0.2, `manico a ${pugno.toFixed(2)} m dalla mano`);
  assert.ok(Math.abs(scalaGamba(TOY.gamba) - TOY.gamba/clips().dritto.gamba) < 1e-9 && posaPronta().length === NG*3);
  impostaMovenze(null); impostaEdizione(null);
});

test('personaggi 3D: le ossa seguono la clip (giro di anche e spalle, piedi piantati, ossa lunghe uguali, manico nel pugno); rovescio a due mani', () => {
  impostaEdizione('generico'); impostaMovenze(true);
  const fileOf = id => path.join(CARTELLA, 'public', personaggio3dFile(id).replace(/^\.\//, ''));
  resetMascotModels(); setMascotMode('3d'); resetCast(); setCast('sempre', { storage: mem() }); setPersonaggi3d(['fulmine', 'aura']);
  for (const id of ['fulmine', 'aura']) adoptMascotModel(id, buildMascotScene(fileOf(id)).scene);
  const E = engineOf(); E.step(1/60);
  E.phase = 'RALLY'; E.score = { server: 'nessuno' }; E.ball = { pos: new THREE.Vector3(1.0, 1, -11), vel: new THREE.Vector3(0, 0, 16), inPlay: true, lastHitter: 'opponent' };
  const a = E.player, rig = a.natpfMascot3d, B = n => world(rig.bones[n]);
  assert.equal(rig.profile.id, 'persona');
  const yaw = (l, r) => { const L = B(l), R = B(r); return gradi(Math.atan2(-(-(L.z - R.z)), -(L.x - R.x))); };   // chi gioca guarda −z: canonico = −mondo
  let spalleMin = 0, ancheMin = 0, sep = 0, manico = 0, scivola = 0, spalleDopo = 0, grip = new THREE.Vector3(), fist = new THREE.Vector3(), pS = null, pD = null, fermi = 0;
  for (let f = 0; f < 150; f++){
    E.ball.pos.z += E.ball.vel.z/60;
    if (f === 82){ swing(E, 'player', 'forehand'); E.ball.vel.z = -16; E.ball.lastHitter = 'player'; }
    E.step(1/60);
    assert.equal(rig.mov?.on, true, 'il rig prende la posa delle movenze');
    const ys = yaw('LeftArm', 'RightArm'), yb = yaw('LeftUpLeg', 'RightUpLeg');
    if (f < 82){ spalleMin = Math.min(spalleMin, ys); ancheMin = Math.min(ancheMin, yb); sep = Math.min(sep, ys - yb); }
    if (f > 95 && f < 112) spalleDopo = Math.max(spalleDopo, ys);
    // ossa: coscia e stinco tengono la lunghezza, il manico resta nel pugno
    for (const s of [rig.left, rig.right]){
      const H = world(s.upleg.bone), K = world(s.leg.bone), An = world(s.ankle.bone), S = rig.group.scale.y*a.root.scale.y;   // nel generico la radice è a 0,91
      assert.ok(Math.abs(H.distanceTo(K) - s.thighLen*S) < 0.01 && Math.abs(K.distanceTo(An) - s.shinLen*S) < 0.01, 'gamba');
      assert.ok(An.y > 0.02, `caviglia a ${An.y}`);
    }
    const side = rig.right; a.root.updateMatrixWorld(true);
    grip.set(0, 0.1, 0).applyMatrix4(a.racketMesh.matrixWorld); fist.copy(side.fist).applyMatrix4(side.hand.bone.matrixWorld);
    manico = Math.max(manico, grip.distanceTo(fist));
    // piedi piantati: tra la carica e l'impatto l'attore è fermo e tutti e due i piedi sono in appoggio nella clip
    if (f > 60 && f < 80){ const s = world(rig.left.ankle.bone), d = world(rig.right.ankle.bone); if (pS){ scivola = Math.max(scivola, s.distanceTo(pS), d.distanceTo(pD)); fermi++; } pS = s; pD = d; }
  }
  assert.ok(spalleMin < -80, `spalle girate di ${spalleMin.toFixed(0)}° nella carica`);
  assert.ok(ancheMin < -45 && sep < -15, `anche ${ancheMin.toFixed(0)}°, spalle oltre le anche di ${sep.toFixed(0)}°`);
  assert.ok(spalleDopo > 30, `accompagnamento: spalle a ${spalleDopo.toFixed(0)}°`);
  assert.ok(manico < 0.03, `manico a ${manico.toFixed(3)} m dal centro del pugno`);
  assert.ok(fermi > 10 && scivola < 0.012, `piedi in appoggio: al più ${(scivola*1000).toFixed(1)} mm tra due fotogrammi`);
  // ROVESCIO a due mani vero: stessa palla dall'altra parte. La mano sinistra tiene la racchetta (sul cuore, sopra la destra)
  // dalla preparazione alla chiusura; il manico resta nel pugno destro; chiusura con il pugno sopra la spalla destra
  for (let f = 0; f < 60; f++) E.step(1/60);
  E.ball = { pos: new THREE.Vector3(-1.0, 1, -11), vel: new THREE.Vector3(0, 0, 16), inPlay: true, lastHitter: 'opponent' };
  E.step(1/60, { ball: E.ball }); assert.equal(a.racketKinematics.anticipationSide, 'backhand', 'il motore della racchetta prepara il rovescio');
  const throat = new THREE.Vector3(), libera = new THREE.Vector3(); let insieme = 0, visti = 0, manico2 = 0, spalleMax = 0, sopra = false;
  for (let f = 0; f < 150; f++){
    E.ball.pos.z += E.ball.vel.z/60;
    if (f === 82){ swing(E, 'player', 'backhand'); E.ball.vel.z = -16; E.ball.lastHitter = 'player'; }
    E.step(1/60, { ball: E.ball });   // (la palla anche al motore della racchetta: è lui che dice il lato che sta preparando)
    a.root.updateMatrixWorld(true);
    grip.set(0, 0.1, 0).applyMatrix4(a.racketMesh.matrixWorld); fist.copy(rig.right.fist).applyMatrix4(rig.right.hand.bone.matrixWorld); manico2 = Math.max(manico2, grip.distanceTo(fist));
    if (f > 25 && f < 115){ visti++; throat.set(0, 0.27, 0).applyMatrix4(a.racketMesh.matrixWorld); libera.copy(rig.left.fist).applyMatrix4(rig.left.hand.bone.matrixWorld); if (libera.distanceTo(throat) < 0.12) insieme++; }
    if (f < 82) spalleMax = Math.max(spalleMax, yaw('LeftArm', 'RightArm'));
    if (f > 95 && f < 125 && fist.y > B('RightArm').y) sopra = true;
  }
  assert.ok(spalleMax > 75, `rovescio: spalle girate a sinistra di ${spalleMax.toFixed(0)}°`);
  assert.ok(insieme >= 0.85*visti, `due mani sulla racchetta in ${insieme} fotogrammi su ${visti}`);
  assert.ok(manico2 < 0.03, `rovescio: manico a ${manico2.toFixed(3)} m dal centro del pugno`);
  assert.ok(sopra, 'chiusura: il pugno destro sale sopra la spalla destra');
  // spente: il rig torna al modo di prima (nessun resto delle movenze sulle gambe e sui gomiti)
  impostaMovenze(false); E.step(1/60);
  assert.equal(rig.mov.on, false); assert.equal(rig.left.kneeDir, null); assert.equal(rig.left.footYaw, null); assert.equal(rig.right.poleHint, null);
  impostaMovenze(null); impostaEdizione(null); setPersonaggi3d(undefined); resetMascotModels(); setMascotMode(null); resetCast();
});

test('lancio più basso del generico: le sfumature del lancio (braccio, busto, racchetta, sguardo) seguono la salita in proporzione; nella fiera identiche', () => {
  const colmo = vy => LANCIO_DA + vy*vy/(2*LANCIO.g);
  impostaEdizione('torino-2026');
  assert.equal(lancioVy(), GIOCO_FIERA.lancioVy);
  for (const y of [0.4, LANCIO_DA, 1.3, 2.05, 2.6, 2.75, 3.2, colmo(6.32)]) assert.equal(quotaLancio(y), y, `fiera: quota ${y} tale e quale`);
  impostaEdizione('generico');
  const vy = lancioVy(); assert.ok(vy < GIOCO_FIERA.lancioVy, 'il generico lancia più basso');
  assert.equal(quotaLancio(LANCIO_DA), LANCIO_DA, 'alla partenza niente cambia');
  assert.ok(Math.abs(quotaLancio(colmo(vy)) - colmo(GIOCO_FIERA.lancioVy)) < 1e-9, 'al colmo del generico la quota riportata è il colmo della fiera');
  // le quattro sfumature scritte per il lancio della fiera arrivano in fondo anche con il lancio del generico (prima si fermavano)
  const fondo = y => [(quotaLancio(y) - 1.1)/2.1, (quotaLancio(y) - 1.12)/1.95, (quotaLancio(y) - 1.15)/1.65, (quotaLancio(y) - 1.3)/1.3];
  const prima = [(colmo(vy) - 1.1)/2.1, (colmo(vy) - 1.12)/1.95, (colmo(vy) - 1.15)/1.65, (colmo(vy) - 1.3)/1.3];
  fondo(colmo(vy)).forEach((v, i) => assert.ok(v >= 1, `sfumatura ${i} al colmo: ${v.toFixed(2)} (prima ${prima[i].toFixed(2)})`));
  assert.ok(prima[0] < 0.82 && prima[1] < 0.86, 'senza la correzione braccio e busto si fermavano all\'80–85%');
  // i quattro punti del codice passano dalla quota riportata
  const src = f => fs.readFileSync(path.join(CARTELLA, f), 'utf8');
  assert.equal((src('src/player_body_animation.js').match(/quotaLancio\(h\.pos\.y\)/g) || []).length, 2);
  assert.equal((src('src/racket_kinematics.js').match(/quotaLancio\(c\.pos\.y\)/g) || []).length, 1);
  assert.equal((src('src/game_engine.js').match(/NV\.quotaLancio\(this\.ball\.pos\.y\)/g) || []).length, 1);
  impostaEdizione(null);
});

test('SOLO L\'ASPETTO: lo scambio ha la stessa impronta con le movenze accese e spente (con il viso e senza)', () => {
  const gioca = (movenze, viso) => {
    const testo = execFileSync(process.execPath, ['--import', './test/register.mjs', 'scripts/audit/b86-scala.mjs', 'b86', '6'], { cwd: CARTELLA, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], env: { ...process.env, B86_VISO: viso ? '1' : '0', B86_MOVENZE: movenze ? '1' : '0', B86_CONTA: '1' } });
    const { mosse, colpi, ...impronta } = JSON.parse(testo.split('\n').filter(r => r.startsWith('{')).at(-1));
    return { impronta, mosse, colpi };
  };
  for (const viso of [false, true]){
    const on = gioca(true, viso), off = gioca(false, viso);
    assert.ok(on.impronta.punti === 6 && on.impronta.rimbalzi.length > 20);
    assert.ok(on.mosse > 2000 && on.colpi > 200, `movenze davvero accese: ${on.mosse} fotogrammi fuori dall'attesa, ${on.colpi} nei colpi`);
    assert.equal(off.mosse, 0);
    assert.deepEqual(on.impronta, off.impronta, `stessa traiettoria e stesso esito (viso ${viso ? 'acceso' : 'spento'})`);
  }
});
