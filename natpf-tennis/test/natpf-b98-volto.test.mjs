// B98 · Faccia triste della card della sconfitta (B67, natpf_mascot_face.js) solo sulle due mascotte, di cui ci sono le
// misure. Sugli altri personaggi 3D di Super Shot cadeva con le misure di Drop: chiazze blu e rosse sul viso
// (schermata dell'utente del 04/12, Lavanda). La fiera (Drop e Lob) resta com'era.
// node --import ./test/register.mjs --test test/natpf-b98-volto.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { faceDrawn, ensureSadFace, FACE_LAYOUT } from '../src/natpf/natpf_mascot_face.js';
import { PERSONAGGI_3D } from '../src/natpf/natpf_personaggi3d.js';

test('faccia triste: Drop e Lob sì, i personaggi 3D di Super Shot no', () => {
  assert.deepEqual(Object.keys(FACE_LAYOUT).sort(), ['drop', 'lob']);
  assert.equal(faceDrawn('drop'), true); assert.equal(faceDrawn('lob'), true);
  const persone = Object.keys(PERSONAGGI_3D);
  assert.ok(persone.includes('lavanda') && persone.length >= 10, persone.join());
  for (const k of [...persone, undefined, 'toString'])
    assert.equal(faceDrawn(k), false, String(k));
  // un personaggio senza misure: nessuna maschera costruita, e la risposta resta la stessa alle domande dopo
  const rig = { key: 'lavanda', model: { traverse(){ throw new Error('non deve guardare il modello'); } }, head: { bone: null } };
  const prima = globalThis.document; globalThis.document = {};   // (senza document la funzione non fa niente comunque)
  try { assert.equal(ensureSadFace(rig), null); assert.equal(rig.face, null); assert.equal(ensureSadFace(rig), null); }
  finally { if (prima === undefined) delete globalThis.document; else globalThis.document = prima; }
});
