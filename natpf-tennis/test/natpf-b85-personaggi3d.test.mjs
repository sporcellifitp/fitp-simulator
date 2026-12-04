// B85.4 · Personaggi 3D (voce spenta ?personaggi3d=): file, scelta dall'indirizzo, rig con il profilo «persona» (ginocchia
// a due ossa, braccio che non si allunga, piedi a terra), mascotte che vincono, niente con il parametro assente.
// node --import ./test/register.mjs --test test/natpf-b85-personaggi3d.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { setCast, resetCast } from '../src/natpf/natpf_personaggi.js';
import { PERSONAGGI_3D, PERSONAGGI3D_PARAM, personaggi3dFromSearch, personaggio3dPer, setPersonaggi3d, personaggio3dFile } from '../src/natpf/natpf_personaggi3d.js';
import { setMascotMode, adoptMascotModel, resetMascotModels, mascotModelStatus, PERSONA_LOOK, mascotMaterial } from '../src/natpf/natpf_mascot_models.js';
import { MASCOT_BONES, RIG_PROFILES, ARM_REACH } from '../src/natpf/natpf_mascot_rig.js';
import { FIERA_ONLY } from '../scripts/pacchetto-cloudflare.mjs';
import { impostaEdizione } from '../src/natpf/natpf_edition.js';
import { resolveCast, CAST_LABEL } from '../src/natpf/natpf_personaggi.js';
import { persone3dDisponibili, listaPersonaggi3d, getPersonaggio3d, setPersonaggio3d, resetPersonaggio3d, ID_PERSONAGGI_3D, ritratto3d, PERSONAGGIO3D_KEY } from '../src/natpf/natpf_personaggi3d.js';
import { hitterOf, auraForte, auraPeso, AURA } from '../src/natpf/natpf_aura_campo.js';
import { readGlb, accessor, buildMascotScene } from './mascotte-glb.mjs';
import { FILE, mem, engineOf, swing, world } from './mascotte-campo.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fileOf = id => path.join(ROOT, 'public', personaggio3dFile(id).replace(/^\.\//, ''));
test.after(() => { setPersonaggi3d(undefined); resetMascotModels(); setMascotMode(null); resetCast(); resetPersonaggio3d(); impostaEdizione(null); delete globalThis.natpfDesktop; });

test('file dei personaggi: nella cartella solo per Windows, leggeri, 24 ossa, attributi compatti, ginocchia tenute', () => {
  assert.ok(FIERA_ONLY.includes('media/personaggi'), 'fuori dallo zip Cloudflare');
  for (const id of Object.keys(PERSONAGGI_3D)){
    assert.equal(personaggio3dFile(id), `./media/personaggi/personaggio-${id}.glb`);
    const glb = readGlb(fileOf(id)), j = glb.json, prim = j.meshes[0].primitives[0];
    assert.ok(glb.bytes <= 700_000, `${id}: ${glb.bytes} byte, al più 0,7 MB`);
    assert.equal(j.animations, undefined);
    assert.deepEqual([...j.extensionsRequired].sort(), ['EXT_texture_webp', 'KHR_mesh_quantization']);
    assert.deepEqual(j.skins[0].joints.map(i => j.nodes[i].name).sort(), [...MASCOT_BONES].sort());
    const tri = j.accessors[prim.indices].count/3;
    assert.ok(tri > 7000 && tri < 11000, `${id}: ${tri} triangoli`);
    // ginocchia: lo stinco (Leg) pesa da solo su parecchi vertici, la coscia (UpLeg) pure (nelle mascotte la coscia
    // tiene solo la parte alta e la gamba scorre)
    const names = j.skins[0].joints.map(i => j.nodes[i].name), J = accessor(glb, prim.attributes.JOINTS_0).array, W = accessor(glb, prim.attributes.WEIGHTS_0).array;
    const upL = names.indexOf('LeftUpLeg'), legL = names.indexOf('LeftLeg');
    let up = 0, leg = 0;
    for (let i = 0; i < J.length; i += 4) for (let c = 0; c < 4; c++){ if (J[i + c] === upL && W[i + c] > 200) up++; if (J[i + c] === legL && W[i + c] > 200) leg++; }
    assert.ok(up > 100 && leg > 100, `${id}: coscia ${up}, stinco ${leg}`);
  }
});

test('scelta dall\'indirizzo: nomi validi nell\'ordine (al più 4), sconosciuti ignorati, niente parametro = niente', () => {
  assert.equal(PERSONAGGI3D_PARAM, 'personaggi3d');
  assert.equal(personaggi3dFromSearch(''), null);
  assert.equal(personaggi3dFromSearch('?personaggi3d='), null);
  assert.equal(personaggi3dFromSearch('?personaggi3d=nessuno'), null);
  assert.deepEqual([...personaggi3dFromSearch('?personaggi3d=Skater,nessuno,codini')], ['skater', 'codini']);
  assert.equal(personaggi3dFromSearch('?personaggi3d=blu,blu,blu,blu,blu').length, 4);
  const L = ['blu', 'codini'];
  assert.equal(personaggio3dPer('player', L), 'blu'); assert.equal(personaggio3dPer('opponent', L), 'codini');
  assert.equal(personaggio3dPer('playerPartner', L), 'blu'); assert.equal(personaggio3dPer('opponentPartner', L), 'codini');
  assert.equal(personaggio3dPer('player', null), null); assert.equal(personaggio3dPer('arbitro', L), null);
});

test('materiale delle persone: poca luce propria (il bianco non brucia)', () => {
  const m = mascotMaterial('skater', null);
  assert.equal(m.emissiveIntensity, PERSONA_LOOK.glow);
  assert.ok(PERSONA_LOOK.glow < 0.15);
  assert.equal(mascotMaterial('drop', null).emissiveIntensity, 0.22, 'Drop come prima');
});

// motore di prova con i due personaggi 3D al posto dei tennisti
function campo(ids = ['skater', 'codini']){
  resetMascotModels(); setMascotMode('3d'); resetCast(); setCast('sempre', { storage: mem() }); setPersonaggi3d(ids);
  for (const id of new Set(ids)) adoptMascotModel(id, buildMascotScene(fileOf(id)).scene);
  const E = engineOf();
  E.step(1/60);
  return E;
}
const bone = (a, n) => a.natpfMascot3d.bones[n];

test('in campo: il personaggio 3D prende il posto del tennista con il profilo «persona», alto come lui', () => {
  const E = campo();
  for (const [k, id] of [['player', 'skater'], ['opponent', 'codini']]){
    const a = E[k], rig = a.natpfMascot3d;
    assert.equal(a.natpfPersona3d, id); assert.equal(a.natpfMascot3dOn, true); assert.equal(rig.key, id);
    assert.equal(rig.profile.id, 'persona');
    assert.equal(a.model.visible, false, 'tennista nascosto');
    // altezza in campo: la punta della testa a ~1,86 m (profilo), qualunque sia l'altezza del modello
    const top = world(bone(a, 'head_end')).y;
    assert.ok(top > 1.6 && top < 2.0, `${id}: cima della testa a ${top.toFixed(2)} m`);
  }
});

test('ginocchia: coscia e stinco tengono la loro lunghezza, il ginocchio va avanti, la pianta resta a terra; braccio mai oltre 1,04', () => {
  const E = campo();
  let maxStretch = 0, minFoot = Infinity, bent = 0;
  for (let f = 0; f < 240; f++){
    if (f === 20) swing(E, 'player', 'forehand');
    if (f === 90) swing(E, 'player', 'backhand');
    if (f === 160) swing(E, 'player', 'serve');
    // il busto scende e sale (piegamento delle gambe), il tennista si sposta
    E.player.parts.torso.position.y = E.player.parts.torso.userData.basePos.y - 0.12*Math.sin(f/12)**2;
    E.player.root.position.x = Math.sin(f/30)*0.8;
    E.step(1/60);
    const rig = E.player.natpfMascot3d;
    for (const s of [rig.left, rig.right]){
      maxStretch = Math.max(maxStretch, s.stretch);
      const H = world(s.upleg.bone), K = world(s.leg.bone), A = world(s.ankle.bone), S = rig.group.scale.y;
      assert.ok(Math.abs(H.distanceTo(K) - s.thighLen*S) < 0.01, `coscia ${H.distanceTo(K)}`);
      assert.ok(Math.abs(K.distanceTo(A) - s.shinLen*S) < 0.01, `stinco ${K.distanceTo(A)}`);
      assert.ok(s.leg.bone.position.distanceTo(s.leg.t) < 1e-9, 'lo stinco non scorre');
      minFoot = Math.min(minFoot, A.y);
      // piegatura: ginocchio davanti alla retta anca-caviglia (verso in cui guarda il personaggio)
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(E.player.root.getWorldQuaternion(new THREE.Quaternion()));
      const mid = H.clone().add(A).multiplyScalar(0.5), off = K.clone().sub(mid).dot(fwd);
      assert.ok(off > -0.02, `ginocchio dietro di ${off}`);
      if (off > 0.04) bent++;
    }
  }
  assert.ok(maxStretch <= RIG_PROFILES.persona.armMaxStretch + 1e-9, `braccio allungato ${maxStretch}`);
  assert.ok(minFoot > 0.02, `caviglia a ${minFoot} m: il piede non entra nel campo`);
  assert.ok(bent > 50, `ginocchia piegate in ${bent} casi`);
  assert.ok(ARM_REACH < 1);
});

test('con Lob & Drop vincono le mascotte; senza il parametro non cambia niente e non si scarica niente', () => {
  let E = campo();
  setCast('lobdrop', { storage: mem() });
  for (const key of ['drop', 'lob']) adoptMascotModel(key, buildMascotScene(FILE[key]).scene);
  E.step(1/60);
  assert.equal(E.player.natpfPersona3d, null); assert.equal(E.player.natpfMascot3d.key, 'drop'); assert.equal(E.player.natpfMascot3d.profile.id, 'mascotte');
  resetMascotModels(); setCast('sempre', { storage: mem() }); setPersonaggi3d(null);
  E = engineOf(); E.step(1/60);
  assert.equal(E.player.natpfPersona3d, null); assert.equal(E.player.natpfMascot3dOn, undefined);
  assert.equal(E.player.model.visible, true);
  for (const id of Object.keys(PERSONAGGI_3D)) assert.equal(mascotModelStatus(id), 'idle', `${id} non chiesto`);
});

test('impugnatura: il manico sta nel pugno in tutti i fotogrammi (dritto, rovescio, servizio); rovescio a due mani', () => {
  const E = campo(['fulmine', 'aura']);
  const a = E.player, grip = new THREE.Vector3(), fist = new THREE.Vector3(), throat = new THREE.Vector3(), free = new THREE.Vector3();
  let worst = 0, twoHands = 0, backFrames = 0;
  for (let f = 0; f < 200; f++){
    if (f === 10) swing(E, 'player', 'forehand');
    if (f === 70) swing(E, 'player', 'backhand');
    if (f === 130) swing(E, 'player', 'serve');
    E.step(1/60);
    const rig = a.natpfMascot3d, side = rig.mirrored ? rig.left : rig.right, other = rig.mirrored ? rig.right : rig.left;
    a.root.updateMatrixWorld(true);
    grip.set(0, 0.1, 0).applyMatrix4(a.racketMesh.matrixWorld);
    fist.copy(side.fist).applyMatrix4(side.hand.bone.matrixWorld);
    worst = Math.max(worst, grip.distanceTo(fist));
    if (f > 70 && f < 92){   // il rovescio: il motore lo fa a una mano, braccio teso; la mano libera ci arriva per circa metà del colpo
      backFrames++;
      throat.set(0, 0.27, 0).applyMatrix4(a.racketMesh.matrixWorld);
      free.copy(other.fist).applyMatrix4(other.hand.bone.matrixWorld);
      if (free.distanceTo(throat) < 0.12) twoHands++;
    }
  }
  assert.ok(worst < 0.03, `manico a ${worst.toFixed(3)} m dal centro del pugno`);
  assert.ok(twoHands >= 0.5*backFrames, `rovescio a due mani in ${twoHands} fotogrammi su ${backFrames}`);
});

test('polso: piegatura dentro i limiti di una persona (WRIST) in tutti i fotogrammi dei colpi, mano della racchetta e mano libera', async () => {
  const { WRIST } = await import('../src/natpf/natpf_mascot_rig.js');
  const E = campo(['skater', 'perline']);
  const q = new THREE.Quaternion();
  let worst = 0;
  for (let f = 0; f < 200; f++){
    if (f === 10) swing(E, 'player', 'forehand');
    if (f === 70) swing(E, 'player', 'backhand');
    if (f === 130) swing(E, 'player', 'serve');
    E.step(1/60);
    const rig = E.player.natpfMascot3d;
    for (const side of [rig.left, rig.right]){
      q.copy(side.hand.q).invert().multiply(side.hand.bone.quaternion);
      if (q.w < 0){ q.x = -q.x; q.y = -q.y; q.z = -q.z; q.w = -q.w; }
      const n = Math.hypot(q.x, q.y, q.z), ang = 2*Math.atan2(n, q.w);
      if (n < 1e-9) continue;
      const lim = 1/Math.sqrt((q.x/n/WRIST.side)**2 + (q.z/n/WRIST.flex)**2 + 1e-12);
      worst = Math.max(worst, ang - Math.min(Math.PI, lim));
    }
  }
  assert.ok(worst < 0.02, `polso oltre il limite di ${worst.toFixed(3)} rad`);
});

test('B85.8 scelta in fiera: «Personaggi 3D» solo nella fiera e solo nel programma Windows; avversario e compagni diversi', () => {
  impostaEdizione('torino-2026');
  assert.equal(persone3dDisponibili({ desktop: null, dev: false }), false, 'browser (Cloudflare): no');
  assert.equal(persone3dDisponibili({ desktop: {}, dev: false }), true, 'programma Windows: sì');
  assert.equal(persone3dDisponibili({ desktop: {}, dev: false, evento: false }), false, 'edizione che non la accende: no');
  assert.equal(persone3dDisponibili({ desktop: null, dev: false, app: true }), true, 'app di Super Shot per Android (B98 TV.2): sì');
  assert.equal(persone3dDisponibili({ desktop: null, dev: false, app: true, evento: false }), false);
  delete globalThis.natpfDesktop;
  assert.equal(resolveCast('persone3d'), null, 'senza il programma Windows la voce non vale');
  globalThis.natpfDesktop = {};
  assert.equal(resolveCast('persone3d'), 'persone3d');
  assert.equal(CAST_LABEL.persone3d, 'Personaggi 3D');
  impostaEdizione('generico');
  assert.equal(resolveCast('persone3d'), null, 'nel generico no');
  impostaEdizione('torino-2026');
  // scelta ricordata; quattro personaggi sempre diversi, per ogni scelta
  resetPersonaggio3d();
  const m = mem();
  assert.equal(setPersonaggio3d('aura', { storage: m }), 'aura');
  assert.equal(m.getItem(PERSONAGGIO3D_KEY), 'aura');
  assert.equal(getPersonaggio3d(), 'aura');
  assert.equal(setPersonaggio3d('nessuno', { storage: m }), 'aura', 'sconosciuto: resta la scelta');
  for (const id of ID_PERSONAGGI_3D){
    const L = listaPersonaggi3d(id);
    assert.equal(L[0], id); assert.equal(new Set(L).size, 4, `${id}: ${L}`);
    assert.ok(fs.existsSync(path.join(ROOT, 'public', ritratto3d(id).replace(/^\.\//, ''))), `ritratto di ${id}`);
  }
  assert.equal(listaPersonaggi3d('aura'), listaPersonaggi3d('aura'), 'stesso oggetto (si legge a ogni fotogramma)');
});

test('B85.8 in campo con «Personaggi 3D»: chi gioca ha il suo personaggio, l\'avversario un altro', () => {
  impostaEdizione('torino-2026'); globalThis.natpfDesktop = {};
  resetMascotModels(); setMascotMode('3d'); resetCast(); setPersonaggi3d(null); resetPersonaggio3d();
  setPersonaggio3d('gamer', { storage: mem() });
  assert.equal(setCast('persone3d', { storage: mem() }), 'persone3d');
  const L = listaPersonaggi3d('gamer');
  for (const id of L.slice(0, 2)) adoptMascotModel(id, buildMascotScene(fileOf(id)).scene);
  const E = engineOf(); E.step(1/60);
  assert.equal(E.player.natpfPersona3d, 'gamer'); assert.equal(E.opponent.natpfPersona3d, L[1]);
  assert.equal(E.player.natpfMascot3dOn, true); assert.equal(E.player.model.visible, false);
  setCast('sempre', { storage: mem() }); E.step(1/60);
  assert.equal(E.player.natpfPersona3d, null, 'Classici: niente personaggi 3D');
});

test('B85.9 aura: chi ha colpito, colpo forte o super, entrata e uscita morbide', () => {
  const E = { ball: { pos: { x: 1, z: 2 } },
    player: { sideSign: 1, root: { visible: true, position: { x: 0.8, z: 11 } } }, playerPartner: { sideSign: 1, root: { visible: true, position: { x: -3, z: 6 } } },
    opponent: { sideSign: -1, root: { visible: true, position: { x: 0, z: -11 } } }, opponentPartner: { sideSign: -1, root: { visible: false, position: { x: 0, z: -6 } } } };
  assert.equal(hitterOf(E, -20), 'playerPartner', 'palla verso z < 0: lato del Player 1, il più vicino');
  assert.equal(hitterOf(E, 20), 'opponent');
  assert.equal(auraForte(null, AURA.kmh - 1), false); assert.equal(auraForte(null, AURA.kmh), true); assert.equal(auraForte({}, 40), true);
  assert.equal(auraPeso(-0.1), 0); assert.equal(auraPeso(AURA.durata), 0);
  assert.ok(auraPeso(0.06) > 0 && auraPeso(0.06) < 1); assert.equal(auraPeso(0.5), 1); assert.ok(auraPeso(AURA.durata - 0.1) < 0.5);
});
