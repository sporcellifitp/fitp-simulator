// B88 · verso dei personaggi in fiera (segnalazione dell'utente del 28/11 sulla versione 2026-11-26.1, con una foto: arena
// della fiera, Lob & Drop, Drop al servizio con «Al servizio» sopra, girato verso la camera invece che verso la rete).
// Causa: il Campo base (menu nuovo, acceso di base nella 26.1 anche in fiera) mette i personaggi in posa verso la camera
// (radice a 0,18 e -0,22 rad) e il motore gira la radice solo quando crea il personaggio: la posa restava per tutta la
// partita, le rivincite e le partite dopo. Ora il motore li rimette nel verso di gioco (natpf_verso_di_gioco.js) quando il
// menu esce di vista e a ogni servizio. Qui: il motore vero (senza browser) e i personaggi veri della fiera (Classici,
// Lob & Drop con i modelli 3D, personaggi 3D), con le pose vere dei menu.
// node --import ./test/register.mjs --test test/natpf-b88-verso-fiera.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { createHeadlessEngine } from '../scripts/audit/headless-engine.mjs';
import { posa as posaCampoBase } from '../src/natpf/natpf_campo_base.js';
import { POSE } from '../src/natpf/natpf_super_shot.js';
import { versoDiGioco, rimettiVersoDiGioco } from '../src/natpf/natpf_verso_di_gioco.js';
import { impostaEdizione, edizione } from '../src/natpf/natpf_edition.js';
import { setCast, resetCast, getCast } from '../src/natpf/natpf_personaggi.js';
import { setPersonaggi3d, resetPersonaggio3d, setPersonaggio3d, listaPersonaggi3d, personaggio3dFile } from '../src/natpf/natpf_personaggi3d.js';
import { setMascotMode, adoptMascotModel, resetMascotModels } from '../src/natpf/natpf_mascot_models.js';
import { buildMascotScene } from './mascotte-glb.mjs';
import { FILE, mem, engineOf } from './mascotte-campo.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const ATTORI = ['player', 'opponent', 'playerPartner', 'opponentPartner'];
test.after(() => { setPersonaggi3d(undefined); resetMascotModels(); setMascotMode(null); resetCast(); resetPersonaggio3d(); impostaEdizione(null); delete globalThis.natpfDesktop; });

// motore vero senza browser, con le radici dei quattro personaggi girate come le gira _createActor
function motore(){
  impostaEdizione('torino-2026');
  const e = createHeadlessEngine({ difficulty: 'evento' });
  for (const k of ATTORI){ const a = e[k]; a.root = new THREE.Group(); a.root.rotation.y = a.sideSign > 0 ? Math.PI : 0; a.root.position.copy(a.pos); a.swingArcMesh = { visible: false }; }
  return e;
}
const versi = e => Object.fromEntries(ATTORI.map(k => [k, e[k].root.rotation.y]));
const giusti = e => { for (const k of ATTORI) assert.equal(e[k].root.rotation.y, versoDiGioco(e[k]), `${k}: radice ${e[k].root.rotation.y}`); };

test('il motore crea i personaggi nel verso di gioco: π dal lato del Player 1, 0 dall\'altro (anche i compagni)', () => {
  const e = motore();
  assert.equal(edizione().id, 'torino-2026');
  assert.deepEqual(versi(e), { player: Math.PI, opponent: 0, playerPartner: Math.PI, opponentPartner: 0 });
  assert.match(read('../src/game_engine.js'), /e\.root\.rotation\.y = e\.sideSign > 0 \? Math\.PI : 0/);
});

test('Campo base → partita (il difetto della 26.1): la posa del menu non resta in partita, né nelle rivincite', () => {
  const e = motore();
  posaCampoBase(e, 'b');
  assert.equal(e.player.root.rotation.y, 0.18, 'la posa del menu gira chi gioca verso la camera');
  assert.equal(e.opponent.root.rotation.y, -0.22);
  e.startNewMatch({ showStartBanner: false });
  giusti(e);
  // la partita va avanti: a ogni servizio resta così; rivincita dalla fine partita: uguale
  e._setupPointServe({ showBanner: false }); giusti(e);
  posaCampoBase(e, 'a'); e.startNewMatch({ showStartBanner: false }); giusti(e);
});

test('qualunque posa dei menu (Campo base, Super Shot in ogni schermata): la partita parte nel verso di gioco', () => {
  for (const [nome, P] of Object.entries(POSE)){
    const e = motore();
    e.player.root.rotation.y = P.ryIo; e.opponent.root.rotation.y = P.ryLui;
    e.startNewMatch({ showStartBanner: false });
    giusti(e);
    assert.ok(nome);
  }
});

test('uscendo dal menu (sfondo fermo del motore) i personaggi tornano nel verso di gioco prima del primo fotogramma', () => {
  // scambi di prova, allenamento e minigiochi partono senza un servizio: vale l'uscita dal menu
  const e = motore();
  let menu = true;
  e.natpfUi = { menuBackdrop: () => menu };
  e.render = () => {};      // (senza browser niente disegno)
  e.natpfBackdrop = true;   // menu in vista (il motore ha già fatto la sua posa d'ingresso)
  posaCampoBase(e, 'b');
  assert.equal(e._natpfBackdropFrame(1/60), true, 'menu ancora in vista: lo sfondo fermo');
  assert.equal(e.player.root.rotation.y, 0.18, 'nel menu la posa resta');
  menu = false;
  assert.equal(e._natpfBackdropFrame(1/60), false, 'menu chiuso: il gioco riprende');
  giusti(e);
});

test('moviola di riserva (scambio a rete messo in scena): il servizio dopo torna nel verso di gioco', () => {
  const e = motore();
  e.startNewMatch({ showStartBanner: false });
  e._resetReplayNetExchangePose();
  assert.notEqual(e.player.root.rotation.y, Math.PI, 'la scena della moviola gira i personaggi');
  e._setupPointServe({ showBanner: false });
  giusti(e);
});

test('nel gioco normale non cambia niente: a ogni servizio il verso è già quello (solo il disegno)', () => {
  const e = motore();
  e.startNewMatch({ showStartBanner: false });
  const prima = versi(e);
  for (let i = 0; i < 6; i++){ e._setupPointServe({ showBanner: false }); assert.deepEqual(versi(e), prima); }
  // la posizione al servizio non dipende dalla rotazione: stessa con e senza posa del menu prima
  const a = motore(); a.startNewMatch({ showStartBanner: false });
  const b = motore(); posaCampoBase(b, 'b'); b.startNewMatch({ showStartBanner: false });
  for (const k of ATTORI) assert.deepEqual(b[k].pos.toArray(), a[k].pos.toArray(), k);
  assert.deepEqual(b.ball.pos.toArray(), a.ball.pos.toArray());
});

// ---- i personaggi della fiera, disegnati: dopo il menu guardano dove guardano in una partita mai passata dal menu ----
const fileOf = id => path.join(ROOT, 'public', personaggio3dFile(id).replace(/^\.\//, ''));
function personaggi(tipo){
  impostaEdizione('torino-2026'); resetMascotModels(); setMascotMode('3d'); resetCast(); setPersonaggi3d(null); resetPersonaggio3d();
  delete globalThis.natpfDesktop;
  if (tipo === 'lobdrop'){ setCast('lobdrop', { storage: mem() }); for (const k of ['drop', 'lob']) adoptMascotModel(k, buildMascotScene(FILE[k]).scene); }
  else if (tipo === 'persone3d'){
    globalThis.natpfDesktop = {};   // nel programma Windows della fiera ci sono i file
    setPersonaggio3d('fulmine', { storage: mem() }); setCast('persone3d', { storage: mem() });
    for (const id of listaPersonaggi3d('fulmine').slice(0, 2)) adoptMascotModel(id, buildMascotScene(fileOf(id)).scene);
  } else setCast('sempre', { storage: mem() });
  assert.equal(getCast(), tipo);
  const E = engineOf(); E.step(1/60);
  return E;
}
// punti del disegno rispetto alla radice, nel mondo: racchetta, testa e tutto il modello visibile
function punti(a){
  a.root.updateMatrixWorld(true);
  const r = a.root.getWorldPosition(new THREE.Vector3()), out = [];
  const testa = a.natpfMascot3d?.bones?.Head || a.parts?.head;
  for (const o of [a.racketMesh, testa, a.natpfMascot3d?.group || a.model]) if (o) out.push(o.getWorldPosition(new THREE.Vector3()).sub(r));
  const box = new THREE.Box3();
  a.root.traverseVisible(o => { if (o.isMesh && o !== a.swingArcMesh) box.expandByObject(o); });
  out.push(box.getCenter(new THREE.Vector3()).sub(r));
  return out;
}
const distanza = (P, Q) => Math.max(...P.map((p, i) => p.distanceTo(Q[i])));

for (const [tipo, nome] of [['sempre', 'Classici'], ['lobdrop', 'Lob & Drop (modelli 3D)'], ['persone3d', 'Personaggi 3D']]){
  test(`fiera, ${nome}: dopo il Campo base i personaggi disegnati guardano la rete come in una partita normale`, () => {
    const rif = personaggi(tipo), E = personaggi(tipo);
    if (tipo === 'lobdrop') assert.equal(E.player.natpfMascot3dOn && E.player.natpfLook, 'drop');
    if (tipo === 'persone3d') assert.equal(E.player.natpfPersona3d, 'fulmine');
    const casa = Object.fromEntries(['player', 'opponent'].map(k => [k, E[k].pos.clone()]));
    posaCampoBase(E, 'b');
    for (const k of ['player', 'opponent']){ E[k].pos.copy(casa[k]); E[k].root.position.copy(casa[k]); }
    rif.step(1/60); E.step(1/60);
    // (chi gioca girato di quasi mezzo giro verso la camera, l'avversario di 0,22 rad)
    for (const [k, min] of [['player', 0.3], ['opponent', 0.03]]) assert.ok(distanza(punti(E[k]), punti(rif[k])) > min, `${nome}, ${k}: la posa del menu si vede (girato)`);
    rimettiVersoDiGioco(E);   // quello che il motore fa uscendo dal menu e a ogni servizio
    rif.step(1/60); E.step(1/60);
    for (const k of ['player', 'opponent']){
      const d = distanza(punti(E[k]), punti(rif[k]));
      assert.ok(d < 1e-6, `${nome}, ${k}: scarto ${d} m dal disegno di una partita normale`);
    }
  });
}

test('il motore lo fa in due punti: uscita dal menu e ogni servizio', () => {
  const g = read('../src/game_engine.js');
  assert.match(g, /import \{ rimettiVersoDiGioco \} from "\.\/natpf\/natpf_verso_di_gioco\.js";/);
  assert.match(g, /want \|\| rimettiVersoDiGioco\(this\);/);
  assert.match(g, /this\._natpfStandStill\(!0\),[^\n]*\n(?:\s*\/\/[^\n]*\n)*\s*rimettiVersoDiGioco\(this\),/);
});
