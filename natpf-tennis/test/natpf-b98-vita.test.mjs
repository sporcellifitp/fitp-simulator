// B98.8 · Super Shot «Stadio»: personaggi del menu vivi (attesa del motore) e sguardo verso la telecamera.
// Solo disegno: il ciclo non tocca posizione e verso della posa, si spegne dove il disegno costa troppo, e lo sguardo
// (natpf_mascot_rig.sguardoVerso) vale solo con actor.natpfGuarda, che c'è solo nel menu dello Stadio.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { VITA, passoVita, nuovoStatoVita, creaVitaMenu } from '../src/natpf/natpf_ss_vita.js';
import { sguardoVerso, GUARDA, RIPOSO, pesoRiposo, mescolaRiposo } from '../src/natpf/natpf_mascot_rig.js';

test('B98.8 passoVita: al più VITA.fps disegni al secondo, dt in secondi', () => {
  const st = nuovoStatoVita(), passo = 1000/VITA.fps;
  assert.equal(passoVita(st, 1000), true); assert.equal(st.dt, 1/VITA.fps);
  assert.equal(passoVita(st, 1000 + passo/3), false);
  assert.equal(passoVita(st, 1000 + passo), true); assert.ok(Math.abs(st.dt - passo/1000) < 1e-9);
  assert.equal(passoVita(st, 5000), true); assert.equal(st.dt, 0.1, 'dopo una pausa lunga il passo resta piccolo');
});

test('B98.8 passoVita: con il disegno lento (media sopra VITA.lentoMs) il ciclo si spegne e resta spento', () => {
  const st = nuovoStatoVita();
  for (let i = 0; i < VITA.campioni - 1; i++) passoVita(st, 0, 80);
  assert.equal(st.spento, false, 'servono VITA.campioni misure');
  passoVita(st, 0, 80); assert.equal(st.spento, true);
  assert.equal(passoVita(st, 99999), false);
  const ok = nuovoStatoVita(); for (let i = 0; i < 40; i++) passoVita(ok, 0, 6);
  assert.equal(ok.spento, false);
});

const attore = (x, z, ry) => { const root = new THREE.Object3D(); root.position.set(x, 0, z); root.rotation.y = ry; return { root, pos: new THREE.Vector3(x, 0, z) }; };
function motore(){
  const E = { natpfBackdrop: true, camera: { position: new THREE.Vector3(0, 1.5, 11) }, player: attore(1.05, 6.2, 0.18), opponent: attore(2.35, 6, -0.22), anim: 0, disegni: 0, natpfBackdropDirty: false };
  E._updatePlayerAnimation = (a, dt) => { E.anim++; assert.ok(dt > 0 && dt <= 0.1); a.root.position.x += 0.3; a.root.rotation.y += 1; a.pos.z += 2; };
  E.render = () => { E.disegni++; };
  return E;
}
function orologio(){ let t = 0, coda = []; return { ora: () => t, raf: f => (coda.push(f), coda.length), caf: () => { coda = []; }, avanti(ms){ t += ms; const c = coda; coda = []; c.forEach(f => f()); }, get attesa(){ return coda.length; } }; }

test('B98.8 creaVitaMenu: anima e ridisegna, la posa della schermata non si sposta, la testa va verso la telecamera', () => {
  const E = motore(), O = orologio(), V = creaVitaMenu(E, { raf: O.raf, caf: O.caf, ora: O.ora });
  V.avvia(); assert.equal(V.attiva, true);
  for (let i = 0; i < 10; i++) O.avanti(1000/VITA.fps);
  assert.ok(E.disegni >= 9 && E.anim >= 18, `disegni ${E.disegni}, animazioni ${E.anim}`);
  assert.deepEqual([E.player.root.position.x, E.player.root.position.z, E.player.root.rotation.y], [1.05, 6.2, 0.18]);
  assert.deepEqual([E.opponent.pos.x, E.opponent.pos.z, E.opponent.root.rotation.y], [2.35, 6, -0.22]);
  assert.equal(E.player.natpfGuarda, E.camera.position); assert.equal(E.opponent.natpfGuarda, E.camera.position);
  assert.equal(E.player.natpfRiposo, true); assert.equal(E.opponent.natpfRiposo, true);
  V.ferma(); assert.equal(V.attiva, false); assert.equal(E.player.natpfGuarda, null); assert.equal(E.opponent.natpfGuarda, null);
  assert.equal(E.player.natpfRiposo, false); assert.equal(E.opponent.natpfRiposo, false);
});

test('B98.8 creaVitaMenu: menu chiuso (partita) → il ciclo si ferma da solo e lo sguardo sparisce', () => {
  const E = motore(), O = orologio(), V = creaVitaMenu(E, { raf: O.raf, caf: O.caf, ora: O.ora });
  V.avvia(); O.avanti(40); assert.ok(E.player.natpfGuarda);
  E.natpfBackdrop = false; const d = E.disegni; O.avanti(40);
  assert.equal(V.attiva, false); assert.equal(E.player.natpfGuarda, null); assert.equal(E.disegni, d);
  V.avvia(); assert.equal(V.attiva, false, 'senza menu non riparte');
});

test('B98.8 creaVitaMenu: senza movimento (riduci movimento, grafica Bassa) niente ciclo, solo lo sguardo e un disegno', () => {
  const E = motore(), O = orologio(), V = creaVitaMenu(E, { raf: O.raf, caf: O.caf, ora: O.ora });
  V.avvia({ moto: false });
  assert.equal(V.attiva, false); assert.equal(O.attesa, 0); assert.equal(E.anim, 0);
  assert.equal(E.player.natpfGuarda, E.camera.position); assert.equal(E.natpfBackdropDirty, true);
});

test('B98.8 creaVitaMenu: disegno lento → il ciclo si spegne, lo sguardo resta (menu fermo come prima)', () => {
  const E = motore(), O = orologio(); let t = 0;
  E.render = () => { t += 60; };
  const V = creaVitaMenu(E, { raf: O.raf, caf: O.caf, ora: () => O.ora() + t });
  V.avvia(); for (let i = 0; i < VITA.campioni + 3; i++) O.avanti(100);
  assert.equal(V.stato.spento, true); assert.equal(V.attiva, false); assert.ok(E.player.natpfGuarda);
});

// rig finto: radice ferma nell'origine, che guarda +z (come il modello), scala 1
const rigFinto = (mirrored = false) => ({ rootInv: new THREE.Matrix4(), scale: 1, mirrored });
const E0 = () => new THREE.Euler(0.06, 0.2, 0, 'YXZ');
const spalle = new THREE.Vector3(0, 1.3, 0);

test('B98.8 sguardoVerso: senza natpfGuarda (partita, fiera) lo sguardo resta quello di prima', () => {
  const M = {}, E = E0();
  assert.equal(sguardoVerso(rigFinto(), {}, M, spalle, E, 1/60), 0);
  assert.deepEqual([E.x, E.y], [0.06, 0.2]);
});

test('B98.8 sguardoVerso: verso il punto, limitato a quanto gira un collo, con un passaggio morbido', () => {
  const avanti = new THREE.Vector3(0, 1.3 + GUARDA.collo, 10);
  let M = {}, E = E0(); assert.equal(sguardoVerso(rigFinto(), { natpfGuarda: avanti }, M, spalle, E, 0), 1);
  assert.ok(Math.abs(E.y) < 1e-9 && Math.abs(E.x) < 1e-9, 'dritto davanti: testa dritta');
  M = {}; E = E0(); sguardoVerso(rigFinto(), { natpfGuarda: new THREE.Vector3(10, 1.5, 10) }, M, spalle, E, 0);
  assert.ok(Math.abs(E.y - Math.PI/4) < 0.02, `a sinistra del modello (+x): ${E.y}`);
  M = {}; E = E0(); sguardoVerso(rigFinto(), { natpfGuarda: new THREE.Vector3(0, 30, 1) }, M, spalle, E, 0);
  assert.equal(E.x, -GUARDA.suGiu, 'in alto, fin dove arriva');
  M = {}; E = E0(); sguardoVerso(rigFinto(), { natpfGuarda: new THREE.Vector3(-1, 1.5, -10) }, M, spalle, E, 0);
  assert.equal(E.y, -GUARDA.imbardata, 'dietro: fin dove arriva il collo');
  M = {}; E = E0(); sguardoVerso(rigFinto(true), { natpfGuarda: new THREE.Vector3(10, 1.5, 10) }, M, spalle, E, 0);
  assert.ok(Math.abs(E.y + Math.PI/4) < 0.02, 'mancino (modello specchiato): l\'altro verso');
  // passaggio morbido: a 60 fotogrammi al secondo il peso sale poco alla volta e torna a zero quando il punto sparisce
  M = {}; const a = { natpfGuarda: avanti }; E = E0();
  const w1 = sguardoVerso(rigFinto(), a, M, spalle, E, 1/60);
  assert.ok(w1 > 0 && w1 < 0.2, `primo fotogramma ${w1}`);
  for (let i = 0; i < 120; i++) sguardoVerso(rigFinto(), a, M, spalle, E0(), 1/60);
  assert.ok(M.gw > 0.99);
  a.natpfGuarda = null; for (let i = 0; i < 180; i++) sguardoVerso(rigFinto(), a, M, spalle, E0(), 1/60);
  E = E0(); assert.equal(sguardoVerso(rigFinto(), a, M, spalle, E, 1/60), 0); assert.deepEqual([E.x, E.y], [0.06, 0.2]);
});

test('B98.8 menu: la vita c\'è solo con lo Stadio, si ferma uscendo e chiudendo; lo sguardo solo nel ramo delle movenze', () => {
  const ss = fs.readFileSync(new URL('../src/natpf/natpf_super_shot.js', import.meta.url), 'utf8');
  assert.match(ss, /const vita = stadio \? creaVitaMenu\(engine\) : null;/);
  assert.match(ss, /if \(vita\)\{ if \(v\) vita\.avvia\(\{ moto: movimentoConsentito\(/);
  assert.match(ss, /else vita\.ferma\(\); \}/);
  assert.match(ss, /const chiudi = \(\) => \{ vita\?\.ferma\(\);/);
  const src = fs.readdirSync(new URL('../src/', import.meta.url), { recursive: true }).filter(f => f.endsWith('.js'));
  for (const campo of ['natpfGuarda', 'natpfRiposo']){
    const chi = src.filter(f => new RegExp(`${campo}\\s*=[^=]`).test(fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8')));
    assert.deepEqual(chi, ['natpf/natpf_ss_vita.js'], `${campo} lo scrive solo la vita del menu`);
  }
});

test('B98.8b racchetta a riposo: peso morbido all\'andata e al ritorno, subito al primo disegno', () => {
  const M = {};
  assert.equal(pesoRiposo(M, false, 1/60), 0);
  const w1 = pesoRiposo(M, true, 1/60); assert.ok(w1 > 0 && w1 < 0.1, `${w1}`);
  for (let i = 0; i < 200; i++) pesoRiposo(M, true, 1/60);
  assert.equal(M.rw, 1);
  for (let i = 0; i < 200; i++) pesoRiposo(M, false, 1/60);
  assert.equal(M.rw, 0);
  assert.equal(pesoRiposo({}, true, 0), 1, 'senza un passo di tempo valido: subito');
});

test('B98.8b racchetta a riposo: testa verso terra lungo il fianco, corde perpendicolari, mano libera staccata', () => {
  const c = { dir: [0.1, 0.95, 0.2], face: [0, 0, 1], freeW: 0.8 };
  mescolaRiposo(c, 1);
  const d = new THREE.Vector3().fromArray(c.dir), f = new THREE.Vector3().fromArray(c.face);
  assert.ok(Math.abs(d.length() - 1) < 1e-9 && Math.abs(f.length() - 1) < 1e-9);
  assert.ok(d.y < -0.95, `testa verso terra: ${d.y}`);
  assert.ok(Math.abs(d.dot(f)) < 1e-9, 'corde perpendicolari al manico');
  assert.equal(c.freeW, 0);
  // a metà strada: tra la posa di prima e il riposo, sempre perpendicolari
  const h = { dir: [0.1, 0.95, 0.2], face: [0, 0, 1], freeW: 0.8 }; mescolaRiposo(h, 0.5);
  assert.ok(Math.abs(new THREE.Vector3().fromArray(h.dir).dot(new THREE.Vector3().fromArray(h.face))) < 1e-9);
  assert.ok(Math.abs(h.freeW - 0.4) < 1e-12);
  // il pugno sta sotto la spalla, verso l'esterno, appena davanti (lunghezze del braccio)
  assert.ok(RIPOSO.pugno[0] > 0 && RIPOSO.pugno[1] < -0.8 && RIPOSO.pugno[2] > 0);
});

test('B98.8b racchetta a riposo: gira nel pugno solo con il peso del riposo (in partita rw è 0)', () => {
  const rig = fs.readFileSync(new URL('../src/natpf/natpf_mascot_rig.js', import.meta.url), 'utf8');
  assert.match(rig, /const ru = MV\?\.rw \|\| 0;\n  if \(ru > 1e-3\)\{/);
  assert.match(rig, /const w = pesoRiposo\(M, !!actor\.natpfRiposo, dt\);/);
});
