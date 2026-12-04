// B98 · Card di fine partita sui personaggi 3D di Super Shot (schermata dell'utente del 04/12: racchetta che penzola dalle
// dita, mano libera sul fianco). Con i modelli veri (senza browser): il manico nel pugno della persona (side.fist) in tutte
// le pose, destri e mancini, la mano non schiacciata; le mani riportate dalle proporzioni della mascotte a quelle della
// persona (braccio che pende all'altezza della coscia, la mano della lacrima al viso). Le mascotte: test B67, invariato.
// node --import ./test/register.mjs --test test/natpf-b98-card-persona.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { CARD_MOVES, cardMove } from '../src/natpf/natpf_card_moves.js';
import { RACKET_GRIP_Y, CARD_MASCOTTE, mascotGripProbe } from '../src/natpf/natpf_mascot_rig.js';
import { updateNatpfCharacters } from '../src/natpf/natpf_character.js';
import { resetMascotModels, setMascotMode, adoptMascotModel } from '../src/natpf/natpf_mascot_models.js';
import { resetCast, setCast } from '../src/natpf/natpf_personaggi.js';
import { setPersonaggi3d, personaggio3dFile } from '../src/natpf/natpf_personaggi3d.js';
import { buildMascotScene } from './mascotte-glb.mjs';
import { engineOf, mem } from './mascotte-campo.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ALL = [...CARD_MOVES.win, ...CARD_MOVES.lose], K = 12;
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ctx), set: (t, k, v) => { t[k] = v; return true; } });
test.before(() => { globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) }; });
test.after(() => { delete globalThis.document; resetMascotModels(); setMascotMode(null); resetCast(); setPersonaggi3d(null); });

function campo(ids, lefty = false){
  resetMascotModels(); setMascotMode('3d'); resetCast(); setCast('sempre', { storage: mem() }); setPersonaggi3d(ids);
  for (const id of new Set(ids)) adoptMascotModel(id, buildMascotScene(path.join(ROOT, 'public', personaggio3dFile(id).replace(/^\.\//, ''))).scene);
  const E = engineOf();
  if (lefty) for (const a of [E.player, E.opponent]) a.root.scale.x = -1;
  E.step(1/60);
  return E;
}
const pose = (E, move, k) => { const a = E.player; a.natpfCardPose = { move, u: k/K }; updateNatpfCharacters(E); a.root.updateMatrixWorld(true); return a; };
const W = o => o.getWorldPosition(new THREE.Vector3());

test('B98: misure della mascotte di riferimento per le pose (tra Drop e Lob)', () => {
  assert.deepEqual([...CARD_MASCOTTE.spalla], [0.15, 0.023, 0.006]);
  assert.equal(CARD_MASCOTTE.braccio, 0.24); assert.equal(CARD_MASCOTTE.testa, 0.275);
});

test('B98: personaggi 3D, racchetta nel loro pugno in tutte le pose (destri e mancini), mano non schiacciata', () => {
  let worst = 0, n = 0;
  for (const lefty of [false, true]) for (const ids of [['lavanda', 'fulmine'], ['ricciolo', 'skater']]){
    const E = campo(ids, lefty);
    for (const move of ALL) for (let k = 0; k < K; k++){
      const a = pose(E, move, k), rig = a.natpfMascot3d, spec = move.mascot(k/K, rig);
      assert.equal(rig.profile.id, 'persona'); assert.ok(rig.cardPosed);
      const side = rig.mirrored ? rig.left : rig.right;
      assert.equal(side.hand.bone.scale.y, 1, `${move.id}: mano schiacciata`);
      if (spec.rest) continue;
      const fist = side.fist.clone().applyMatrix4(side.hand.bone.matrixWorld);
      const grip = new THREE.Vector3(0, RACKET_GRIP_Y, 0).applyMatrix4(a.racketMesh.matrixWorld);
      const d = fist.distanceTo(grip); worst = Math.max(worst, d); n++;
      assert.ok(d < 0.005, `${ids[0]} ${lefty ? 'mancino' : 'destro'} ${move.id} ${k}: manico a ${(d*100).toFixed(1)} cm dal pugno`);
      // la mano arriva dove la vuole la posa (riportata sul braccio della persona)
      assert.ok(mascotGripProbe(rig, a).reach < 0.01, `${move.id} ${k}: mano lontana dalla posa`);
    }
  }
  assert.ok(n > 600, `${n} fotogrammi`);
  console.log(`   manico-pugno al più ${(worst*1000).toFixed(2)} mm (${n} fotogrammi)`);
});

test('B98: braccio libero che pende nella sconfitta, mano della lacrima al viso', () => {
  for (const lefty of [false, true]){
    const E = campo(['lavanda', 'fulmine'], lefty);
    const top = W(E.player.natpfMascot3d.bones.head_end).y;
    for (const id of ['lose-trascina', 'lose-sospiro', 'lose-indietro']){
      const a = pose(E, cardMove(id), 0), rig = a.natpfMascot3d, free = rig.mirrored ? rig.right : rig.left;
      const y = W(free.hand.bone).y;
      assert.ok(y < 0.53*top, `${id}: mano libera a ${y.toFixed(2)} m su ${top.toFixed(2)} (prima sul fianco, 1,14 m)`);
    }
    const a = pose(E, cardMove('lose-lacrima'), 3), rig = a.natpfMascot3d, free = rig.mirrored ? rig.right : rig.left;
    const d = W(free.hand.bone).distanceTo(W(rig.bones.Head));
    assert.ok(d < 0.25, `lacrima: mano a ${d.toFixed(2)} m dalla testa`);
  }
});
