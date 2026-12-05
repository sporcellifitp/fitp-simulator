// B86 · Proporzioni dei personaggi e racchetta incontro alla palla (solo l'aspetto, solo nel generico).
// Richiesta dell'utente del 25–26/11/2026: personaggi troppo alti rispetto al campo; rivedere posizioni, movenze e il modo
// in cui colpiscono la palla. La fiera resta identica (scala 1, contatto spento); il gioco non cambia.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { impostaEdizione, EDIZIONI } from '../src/natpf/natpf_edition.js';
import { SCALA_GENERICO, scalaVisiva, sopraTesta, applicaScala, impostaScalaVisiva, scalaDi } from '../src/natpf/natpf_proporzioni.js';
import { CONTATTO, frazioneVista, contattoAttivo, notaLancio, installaContattoVisivo, pesoContatto, posaInLinea, posaContatto, quatRacchetta, nellaRadice, impostaContattoVisivo } from '../src/natpf/natpf_contatto_visivo.js';
import { strokeKind } from '../src/natpf/natpf_persona_colpi.js';
import { RacketKinematicsController } from '../src/racket_kinematics.js';
import { updateCharacterContactShadow } from '../src/player_materials.js';
import { updatePlayerBodyAnimation, PASSO } from '../src/player_body_animation.js';
import { createNatpfCharacter } from '../src/natpf/natpf_character.js';
import { passiPiantati } from '../src/natpf/natpf_proporzioni.js';

test('B86: passi piantati (generico): nella corsa il piede a terra resta fermo sul campo; senza, scivolava', () => {
  assert.equal(EDIZIONI.generico.aspetto.passi, true); assert.equal(EDIZIONI['torino-2026'].aspetto.passi, false);
  con('torino-2026', () => assert.equal(passiPiantati(), false));
  const corsa = (passi, vel) => {
    const model = createNatpfCharacter('p1'), root = new THREE.Group();
    model.scale.setScalar(1.16); root.add(model); root.rotation.y = Math.PI; root.scale.setScalar(passi ? 0.91 : 1);
    const a = { role: 'player', sideSign: 1, root, model, pos: new THREE.Vector3(0, 0, 11), vel: vel.clone(), maxSpeed: 9, natpfPassi: passi, userData: {} };
    const dt = 1/60, v = vel.length(), L = new THREE.Vector3(), R = new THREE.Vector3(), pL = new THREE.Vector3(), pR = new THREE.Vector3();
    const r = [];
    for (let i = 0; i < 150; i++){
      a.pos.addScaledVector(vel, dt);
      updatePlayerBodyAnimation(a, dt, { phase: 'RALLY', elapsedTime: i*dt });
      root.updateMatrixWorld(true); a.parts.footL.getWorldPosition(L); a.parts.footR.getWorldPosition(R);
      if (i > 30) r.push(Math.min(Math.hypot(L.x - pL.x, L.z - pL.z), Math.hypot(R.x - pR.x, R.z - pR.z))/dt/v);
      pL.copy(L); pR.copy(R);
    }
    return r.reduce((s, x) => s + x, 0)/r.length;
  };
  for (const vel of [new THREE.Vector3(0, 0, -4), new THREE.Vector3(0, 0, 3), new THREE.Vector3(4, 0, 0)]){
    const prima = corsa(false, vel), dopo = corsa(true, vel);
    assert.ok(prima > 0.6, `prima il piede più fermo scivolava a ${prima.toFixed(2)} della velocità`);
    assert.ok(dopo < (vel.x ? 0.65 : 0.25) && dopo < prima*(vel.x ? 0.75 : 0.3), `${vel.toArray()}: piede a terra ${dopo.toFixed(2)} della velocità (prima ${prima.toFixed(2)})`);
  }
  assert.ok(PASSO.lato < 0.105, 'di lato i piedi non si incrociano');
  // posizione d'attesa: nello scambio il bacino scende (ginocchia piegate); chi batte resta dritto
  const bacino = (passi, phase, role = 'player') => {
    const model = createNatpfCharacter('p1'), root = new THREE.Group(); model.scale.setScalar(1.16); root.add(model);
    const a = { role, sideSign: 1, root, model, pos: new THREE.Vector3(0, 0, 11), vel: new THREE.Vector3(), maxSpeed: 9, natpfPassi: passi, userData: {} };
    for (let i = 0; i < 90; i++) updatePlayerBodyAnimation(a, 1/60, { phase, elapsedTime: i/60, score: { server: 'opponent' } });
    return a.rig.hipPivot.position.y;
  };
  assert.ok(bacino(false, 'RALLY') - bacino(true, 'RALLY') > 0.045, 'nello scambio il bacino scende di ~5 cm del modello');
  assert.ok(Math.abs(bacino(false, 'SERVE_STANCE', 'opponent') - bacino(true, 'SERVE_STANCE', 'opponent')) < 1e-6, 'chi batte resta dritto');
});

const CARTELLA = fileURLToPath(new URL('..', import.meta.url));
const con = (id, fn) => { impostaEdizione(id); try { return fn(); } finally { impostaEdizione(null); } };

test('B86: scala dei personaggi 0,91 nel generico, 1 nella fiera (pacchetti: aspetto)', () => {
  assert.equal(EDIZIONI.generico.aspetto.scalaPersonaggi, SCALA_GENERICO);
  assert.equal(EDIZIONI['torino-2026'].aspetto.scalaPersonaggi, 1);
  con('generico', () => { assert.equal(scalaVisiva(), 0.91); assert.equal(contattoAttivo(), true); assert.ok(Math.abs(sopraTesta(2.35) - 2.35*0.91) < 1e-12); });
  con('torino-2026', () => { assert.equal(scalaVisiva(), 1); assert.equal(contattoAttivo(), false); assert.equal(sopraTesta(2.35), 2.35, 'scritta del colpo alla stessa altezza di sempre'); });
  // fascia voluta (misura a 1440×900 in terza persona, docs/b86/personaggi.md): 0,183 × 0,91 = 0,166
  assert.ok(0.1827*SCALA_GENERICO >= 0.162 && 0.1827*SCALA_GENERICO <= 0.168);
  impostaScalaVisiva(0.8); assert.equal(scalaVisiva(EDIZIONI['torino-2026']), 0.8); impostaScalaVisiva(null); assert.equal(scalaVisiva(EDIZIONI['torino-2026']), 1);
});

test('B86: la scala va sulla radice tenendo il segno del mancino; ombra di contatto e scala dell\'attore', () => {
  const root = new THREE.Group(), actor = { root, pos: new THREE.Vector3(1, 0, 11), shadowBlob: new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial()) };
  assert.equal(applicaScala(actor, 0.91), true); assert.deepEqual(root.scale.toArray(), [0.91, 0.91, 0.91]);
  assert.equal(applicaScala(actor, 0.91), false, 'già a posto: niente');
  root.scale.x = -0.91; applicaScala(actor, 1); assert.deepEqual(root.scale.toArray(), [-1, 1, 1], 'mancino: la x resta negativa');
  applicaScala(actor, 0.91); assert.deepEqual(root.scale.toArray(), [-0.91, 0.91, 0.91]); assert.equal(scalaDi(actor), 0.91);
  root.position.set(1, 0, 11);
  updateCharacterContactShadow(actor, 0); const a = actor.shadowBlob.scale.x;
  applicaScala(actor, 1); updateCharacterContactShadow(actor, 0);
  assert.ok(Math.abs(a - 0.91*actor.shadowBlob.scale.x) < 1e-9, `ombra ${a} contro ${actor.shadowBlob.scale.x}`);
});

test('B86: posa in linea dalla spalla alla palla: il centro delle corde arriva sulla palla dentro la portata, il pugno mai oltre', () => {
  const S = new THREE.Vector3(-0.25, 1.2, 0.05), G = new THREE.Vector3(), D = new THREE.Vector3(), Lc = 0.545*1.22, Lg = 0.1*1.22, R = 0.58;
  for (const B of [new THREE.Vector3(-0.9, 0.85, 0.6), new THREE.Vector3(-0.8, 1.3, 0.5), new THREE.Vector3(0.7, 1.0, 0.5), new THREE.Vector3(-0.4, 1.7, 0.6)]){
    const miss = posaInLinea(S, B, Lc, Lg, R, G, D);
    const c = G.clone().addScaledVector(D, Lc), fist = G.clone().addScaledVector(D, Lg);
    assert.ok(fist.distanceTo(S) <= R + 1e-6, 'pugno entro la portata');
    if (miss === 0) assert.ok(c.distanceTo(B) < 1e-6, `centro sulla palla ${c.distanceTo(B)}`);
    assert.ok(Math.abs(D.length() - 1) < 1e-9);
  }
  // rovescio: la racchetta punta alla palla dal centro del petto, il pugno resta alla portata del braccio della racchetta
  const O = new THREE.Vector3(0, 1.2, 0.12), Bb = new THREE.Vector3(0.75, 0.95, 0.45);
  const missB = posaInLinea(S, Bb, Lc, Lg, R, G, D, O), fistB = G.clone().addScaledVector(D, Lg);
  assert.ok(fistB.distanceTo(S) <= R + 1e-6); assert.ok(D.dot(Bb.clone().sub(O).normalize()) > 0.98, 'verso dal petto');
  assert.ok(G.clone().addScaledVector(D, Lc).distanceTo(Bb) < 0.2 + missB, `rovescio: centro a ${G.clone().addScaledVector(D, Lc).distanceTo(Bb).toFixed(2)} m`);
  // palla lontana (1,5 m avanti, come la CPU che colpisce a 1,32 m): il centro arriva fin dove il braccio permette
  const far = new THREE.Vector3(-0.6, 0.9, 1.6), miss = posaInLinea(S, far, Lc, Lg, R, G, D);
  assert.ok(miss > 0); assert.ok(G.clone().addScaledVector(D, Lc).distanceTo(far) - miss < 1e-6);
  // racchetta con il manico lungo dir e il piatto verso l'avanti
  const q = quatRacchetta(new THREE.Vector3(-1, 0.2, 0.3).normalize(), new THREE.Quaternion());
  const y = new THREE.Vector3(0, 1, 0).applyQuaternion(q), z = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
  assert.ok(y.distanceTo(new THREE.Vector3(-1, 0.2, 0.3).normalize()) < 1e-6); assert.ok(z.z > 0.9 && Math.abs(z.dot(y)) < 1e-6);
});

test('B86: peso dell\'allungo: pieno fino all\'impatto, poi torna allo swing (la volée resta avanti più a lungo)', () => {
  assert.equal(pesoContatto(0.3), 1); assert.equal(pesoContatto(CONTATTO.lc), 1);
  assert.ok(pesoContatto(0.44) > 0 && pesoContatto(0.44) < 1); assert.equal(pesoContatto(CONTATTO.lc + CONTATTO.dopo), 0);
  assert.ok(pesoContatto(0.6, true) > 0.2 && pesoContatto(0.6) === 0); assert.equal(pesoContatto(-1), 0);
});

// attore minimo con racket_kinematics vero
function attore(rk, sideSign = 1){
  const root = new THREE.Group(), pivot = new THREE.Group(), mesh = new THREE.Group();
  mesh.scale.setScalar(1.22); pivot.add(mesh); root.add(pivot); root.rotation.y = sideSign > 0 ? Math.PI : 0;
  const a = { role: sideSign > 0 ? 'player' : 'opponent', sideSign, pos: new THREE.Vector3(0.5, 0, sideSign > 0 ? 11.5 : -11.5), vel: new THREE.Vector3(), root, racketPivot: pivot, racketMesh: mesh, userData: {} };
  root.position.copy(a.pos); rk.initActor(a);
  return a;
}
const centro = a => { a.root.updateMatrixWorld(true); return new THREE.Vector3(0, 0.545, 0).applyMatrix4(a.racketMesh.matrixWorld); };

test('B86: colpo della CPU nel generico: lo swing si lega al colpo, arriva alla posa dell\'impatto e la racchetta va verso la palla', () => {
  for (const [ed, on] of [['generico', true], ['torino-2026', false]]) con(ed, () => {
    const rk = new RacketKinematicsController(), E = { elapsedTime: 3.5, phase: 'RALLY', ball: { bounceCountOnCurrentSide: 1, rallyStrokeCount: 3 }, racketKinematics: rk };
    installaContattoVisivo(E); assert.equal(installaContattoVisivo(E), false, 'una volta sola');
    const a = attore(rk, -1); E.opponent = a;
    applicaScala(a, scalaVisiva());
    // come _executeOpponentReturn: prima la palla, poi lo swing
    const B = new THREE.Vector3(a.pos.x - 0.7, 0.95, a.pos.z + 1.25);
    notaLancio(E, B);
    const st = rk.triggerSwing(a, { shotType: 'topspin', side: 'forehand', speed: 1.15 });
    const l0 = frazioneVista(st), e0 = st.swingElapsed;
    rk.update(a, 1/60, { phase: 'RALLY' }); const prima = centro(a).distanceTo(B);
    const w = posaContatto(E, a); const dopo = centro(a).distanceTo(B);
    if (on){
      assert.ok(l0 >= CONTATTO.skip - 1e-9, `posa dello swing all'impatto (${l0})`); assert.equal(e0, 0, 'il tempo dello swing del motore non cambia'); assert.equal(a.natpfContatto.volee, false);
      assert.ok(w > 0.95, `peso ${w}`); assert.ok(dopo < prima - 0.3, `racchetta più vicina alla palla: ${prima.toFixed(2)} → ${dopo.toFixed(2)} m`);
      assert.ok(dopo < 0.55, `${dopo}`);
    } else {
      assert.equal(l0, 0, 'fiera: swing intero come sempre'); assert.equal(a.natpfContatto, undefined); assert.equal(w, 0);
      assert.equal(dopo, prima, 'fiera: racchetta del motore');
    }
  });
});

test('B86: la volée (palla al volo nello scambio) usa le pose della volée dei personaggi 3D solo nel generico', () => {
  const rk = { swingShotType: 'topspin', swingSide: 'forehand', isServe: false };
  assert.equal(strokeKind(rk), 'forehand');
  assert.equal(strokeKind({ ...rk, natpfVolee: true }), 'volleyF'); assert.equal(strokeKind({ ...rk, swingSide: 'backhand', natpfVolee: true }), 'volleyB');
  assert.equal(strokeKind({ ...rk, isServe: true, natpfVolee: true }), 'serve');
  con('generico', () => {
    const r = new RacketKinematicsController(), E = { elapsedTime: 1, phase: 'RALLY', ball: { bounceCountOnCurrentSide: 0, rallyStrokeCount: 4 }, racketKinematics: r };
    installaContattoVisivo(E); const a = attore(r); E.player = a;
    const st = r.triggerSwing(a, { shotType: 'slice', side: 'backhand', speed: 1.1 }); notaLancio(E, new THREE.Vector3(a.pos.x + 0.6, 1.2, a.pos.z - 0.5));
    assert.equal(a.natpfContatto.volee, true); assert.equal(st.natpfVolee, true); assert.equal(strokeKind(st), 'volleyB');
  });
});

test('B86: punto del mondo nel sistema della radice (scala e mancino)', () => {
  const root = new THREE.Group(); root.rotation.y = Math.PI; root.scale.set(-0.91, 0.91, 0.91); root.position.set(1, 0, 10);
  const a = { root, pos: new THREE.Vector3(1, 0, 10) }, P = new THREE.Vector3(0.3, 1.1, 9.2), out = nellaRadice(a, P, new THREE.Vector3());
  root.updateMatrixWorld(true); const back = out.clone().applyMatrix4(root.matrixWorld);
  assert.ok(back.distanceTo(P) < 1e-9, `${back.toArray()} ${P.toArray()}`);
});

/* ---------- SOLO L'ASPETTO ---------- */
test('B86: SOLO L\'ASPETTO: con la scala dei personaggi e la racchetta incontro alla palla lo scambio ha la stessa traiettoria e lo stesso esito', () => {
  // ogni partita in un processo a sé (scripts/audit/b86-scala.mjs), come la prova del B83
  // viso: con il viso e i suoi effetti (che usano il caso della partita) o senza (B86_VISO=0)
  const gioca = (quale, viso = true) => {
    const testo = execFileSync(process.execPath, ['--import', './test/register.mjs', 'scripts/audit/b86-scala.mjs', quale, '6'], { cwd: CARTELLA, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], env: { ...process.env, B86_VISO: viso ? '1' : '0' } });
    const { quale: _, scala, legati, allungo, ...impronta } = JSON.parse(testo.split('\n').filter(r => r.startsWith('{')).at(-1));
    return { impronta, scala, legati, allungo };
  };
  const senza = gioca('senza'), uno = gioca('scala1'), b86 = gioca('b86'), b86nv = gioca('b86', false);
  // (audit per il lancio R5, gioco.cpuPianta: scambi più corti, 8 rimbalzi di chi gioca in 26 colpi, prima 38 in 85; che la
  // partita sia vera lo dicono tutti i colpi)
  assert.ok(senza.impronta.punti === 6 && senza.impronta.scambi.split(',').reduce((s, x) => s + +x, 0) > 20, JSON.stringify(senza.impronta).slice(0, 200));
  assert.equal(uno.scala, 1); assert.equal(uno.legati, 0);
  assert.equal(b86.scala, SCALA_GENERICO, 'personaggi davvero scalati'); assert.equal(b86.legati, 2, 'colpi legati agli swing'); assert.ok(b86.allungo > 50, `allungo in ${b86.allungo} fotogrammi`);
  // senza il viso: il disegno non tocca il caso, stessa partita di «senza»
  assert.deepEqual(b86nv.impronta, senza.impronta, 'scala 0,91 e contatto (senza viso): stessa traiettoria e stesso esito');
  // con il viso: il viso e le sue gocce consumano il caso della partita come prima (stessi istanti): stessa partita della
  // scala 1 con tutto spento. Revisione del B86: portare avanti swingElapsed (come fa NS.swingFromContact) anticipava la
  // fine dello swing della CPU, il viso cambiava espressione prima e le gocce prendevano il caso in altri istanti; ora
  // va avanti solo la posa (natpfAnticipo)
  assert.deepEqual(b86.impronta, uno.impronta, 'scala 0,91, contatto e passi (con il viso): stessa traiettoria e stesso esito della scala 1');
});

test.after(() => { impostaScalaVisiva(null); impostaContattoVisivo(null); });
