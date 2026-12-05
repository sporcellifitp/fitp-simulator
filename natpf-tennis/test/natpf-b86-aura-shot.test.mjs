// B86 · «Aura shot» (src/natpf/natpf_aura_campo.js, natpf_edition.auraShot): nel generico l'aura si accende SOLO sul colpo
// super (ball.natpfSuper) nuovo, intorno a chi l'ha fatto davvero, con ogni personaggio, senza mai coprire la palla, ed è
// SOLO l'aspetto. In fiera (torino-2026) tutto come prima. La prova che è solo l'aspetto: lo stesso scambio simulato
// (motore vero senza disegno, stessi semi) con l'aura accesa a ogni passo e senza aura dà la stessa palla passo per passo
// (posizione e velocità esatte), gli stessi punti, lo stesso punteggio.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { impostaEdizione, impostaGioco, auraShot, AURA_SHOT_TESTI } from '../src/natpf/natpf_edition.js';
import { updateAuraCampo, autoreColpo, hitterOf, lasciaPalla, auraPeso, AURA, AURA_SHOT, impostaMovimentoRidotto } from '../src/natpf/natpf_aura_campo.js';
import { simulate } from '../scripts/audit/rally-balance.mjs';
import { powerView } from '../src/natpf/natpf_power_hud.js';
import { tipsOf } from '../src/natpf/natpf_match_stats.js';
import { trophiesOf, nextTrophy } from '../src/natpf/natpf_trofei.js';
import { superHint, SUPER_RULE } from '../src/natpf/natpf_super_hint.js';
import { GUIDE } from '../src/natpf/natpf_onboarding.js';
import { phoneLabel } from '../src/natpf/natpf_phone_racket.js';
import { gameEn } from '../src/natpf/natpf_lang.js';

const DT = 1/120;
const con = (id, fn) => { impostaEdizione(id); try { return fn(); } finally { impostaEdizione(null); } };
const ATTORI = ['player', 'playerPartner', 'opponent', 'opponentPartner'];

// documento finto SOLO durante l'aggiornamento dell'aura: le texture delle fiammelle (natpf_card_fx.js) si disegnano su un
// canvas che qui non fa niente; così in Node si creano e si muovono anche gli sprite, come nel browser
const ctx2d = new Proxy({}, { get: (t, k) => (k === 'createRadialGradient' ? () => ({ addColorStop(){} }) : () => {}) });
const DOC = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };
function conDocumento(fn){
  const prima = Object.getOwnPropertyDescriptor(globalThis, 'document');
  globalThis.document = DOC;
  try { return fn(); } finally { if (prima) Object.defineProperty(globalThis, 'document', prima); else delete globalThis.document; }
}

// motore senza disegno con scena, camera di gioco dietro il Player 1 (come _computeTargetCameraPose: 7,8 m d'altezza,
// 22,8 m dietro) e la seconda camera dello stesso schermo dietro l'avversario: l'aura deve lasciare la palla in vista da tutte e due
function preparaScena(e){
  e.scene = new THREE.Scene();
  e.camera = new THREE.PerspectiveCamera(42, 16/9, 0.1, 400);
  for (const k of ATTORI){ const a = e[k]; e.scene.add(a.root); a.root.position.copy(a.pos); a.root.visible = k === 'player' || k === 'opponent'; }
  e.natpfSplit.shown = true;
  e.natpfSplit.cam2.aspect = 16/9; e.natpfSplit.cam2.fov = 42; e.natpfSplit.cam2.updateProjectionMatrix();
}
function muoviCamere(e){
  e.camera.position.set(e.player.pos.x*0.16, 7.8, 22.8); e.camera.lookAt(e.ball.pos.x*0.12, 0.35, 1.8); e.camera.updateMatrixWorld();
  const c2 = e.natpfSplit.cam2; c2.position.set(e.opponent.pos.x*0.16, 7.8, -22.8); c2.lookAt(e.ball.pos.x*0.12, 0.35, -1.8); c2.updateMatrixWorld();
  for (const k of ATTORI) e[k].root.position.copy(e[k].pos);   // (nel gioco lo fa l'animazione dei personaggi)
}

// Controllo indipendente (non usa lasciaPalla): ogni pezzo acceso dell'effetto, proiettato sullo schermo di ogni camera con
// Vector3.project, non deve contenere il centro della palla se le sta davanti
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(), _q = new THREE.Vector3();
function copreLaPalla(part, ball, cam){
  const dist = p => _q.copy(p).applyMatrix4(cam.matrixWorldInverse).z*-1;
  if (!(dist(part.position) <= dist(ball))) return false;            // dietro la palla: la copre lei
  _r.setFromMatrixColumn(cam.matrixWorld, 0); _u.setFromMatrixColumn(cam.matrixWorld, 1);
  const c = _a.copy(part.position).project(cam), bx = _b.copy(ball).project(cam);
  const ex = _q.copy(part.position).addScaledVector(_r, part.scale.x/2).project(cam).x - c.x;
  const ey = _q.copy(part.position).addScaledVector(_u, part.scale.y/2).project(cam).y - c.y;
  return Math.abs(bx.x - c.x) <= Math.abs(ex) && Math.abs(bx.y - c.y) <= Math.abs(ey);
}

// Uno scambio lungo (profilo «tennista»: gesti forti, qualche colpo super), con o senza aura. Campioni della palla a ogni
// passo (posizione e velocità esatte), punteggio, punti; con l'aura: colpi super visti, aure accese, controlli della palla
// (audit per il lancio, rilievo 7: nel generico il colpo super è relativo al proprio colpo abituale, colpi.superRelativo, e
// «tennista» ne fa molti meno; qui si guarda l'aura, non quando c'è il colpo super: la soglia di sempre, superRelativo 0)
function scambio({ aura, spenta = false, seed = 11, points = 30, edizione = 'generico' }){
  impostaGioco({ superRelativo: 0 });
  try { return scambioCon({ aura, spenta, seed, points, edizione }); } finally { impostaGioco(null); }
}
function scambioCon({ aura, spenta, seed, points, edizione }){
  return con(edizione, () => {
    const campioni = [], punteggi = [], M = { super: 0, kmh110: 0, controlli: 0, coperta: 0, spenti: 0, anelloSotto: 0, auraSenzaSuper: 0 };
    let ultimo = null, vz = 0, E = null;
    const out = simulate({ profile: 'tennista', difficulty: 'pro', points, seed, setup: e => { E = e; preparaScena(e); if (spenta) e.natpfAuraSpenta = true; }, onStep: e => {
      const b = e.ball;
      campioni.push([b.pos.x, b.pos.y, b.pos.z, b.vel.x, b.vel.y, b.vel.z, b.inPlay ? 1 : 0, b.lastHitter, b.rallyStrokeCount]);
      const s = `${e.score.playerPoints}-${e.score.opponentPoints} ${e.score.playerGames}-${e.score.opponentGames}`;
      if (punteggi[punteggi.length - 1] !== s) punteggi.push(s);
      const nuovo = !!b.natpfSuper && b.natpfSuper !== ultimo;
      if (nuovo) M.super++;
      ultimo = b.natpfSuper || null;
      if (b.inPlay && Math.sign(b.vel.z) && Math.sign(b.vel.z) !== Math.sign(vz) && b.vel.length()*3.6 >= AURA.kmh && !b.natpfSuper) M.kmh110++;
      vz = b.vel.z;
      muoviCamere(e);   // (anche senza aura: l'unica differenza tra le prove è l'aura)
      if (!aura) return;
      const prima = { ...(e.natpfAura?.t || {}) };
      conDocumento(() => updateAuraCampo(e, DT));
      const S = e.natpfAura;
      // un'aura nuova solo con un colpo super nuovo in questo passo
      for (const k of ATTORI) if (S.t[k] != null && prima[k] == null && !nuovo) M.auraSenzaSuper++;
      for (const k of ATTORI){
        if (S.t[k] == null) continue;
        const fx = S.fx[k], an = S.anello?.[k];
        if (an?.visible && !(b.pos.y > an.position.y)) M.anelloSotto++;
        if (!fx?.group.visible) continue;
        for (const p of fx.parts){
          if (!p.visible) continue;
          if (p.material.opacity <= 0.01){ M.spenti++; continue; }
          for (const cam of [e.camera, e.natpfSplit.cam2]){ M.controlli++; if (copreLaPalla(p, b.pos, cam)) M.coperta++; }
        }
      }
    } });
    return { out, campioni, punteggi, score: { ...E.score }, M, conta: E.natpfAura?.conta || null, fx: Object.keys(E.natpfAura?.fx || {}) };
  });
}

test('B86 · solo l\'aspetto: lo stesso scambio con l\'aura accesa e senza aura dà la stessa palla passo per passo, gli stessi punti e lo stesso punteggio', t => {
  const con1 = scambio({ aura: true }), senza = scambio({ aura: false }), spenta = scambio({ aura: true, spenta: true });
  t.diagnostic(`passi ${con1.campioni.length} (${(con1.campioni.length*DT).toFixed(0)} s di gioco), punti ${con1.out.points}, colpi super ${con1.M.super}, aure ${con1.conta.aure}, punteggio ${JSON.stringify(con1.score)}`);
  // lo scambio ha davvero colpi super e l'aura si è davvero accesa (sprite creati), altrimenti la prova non dice niente
  assert.ok(con1.M.super >= 3, `colpi super nello scambio: ${con1.M.super}`);
  assert.equal(con1.conta.super, con1.M.super); assert.equal(con1.conta.aure, con1.M.super, 'un\'aura per ogni colpo super');
  assert.ok(con1.fx.length >= 1, 'effetti creati');
  assert.equal(spenta.conta.aure, 0, 'aura forzata spenta: nessuna');
  // identici: ogni campione (a ogni passo di 1/120 s), i punti, come sono finiti, il punteggio
  assert.ok(con1.campioni.length > 20000, `passi: ${con1.campioni.length}`);
  for (const altro of [senza, spenta]){
    assert.equal(altro.campioni.length, con1.campioni.length);
    for (let i = 0; i < con1.campioni.length; i++) if (con1.campioni[i].join() !== altro.campioni[i].join()) assert.fail(`passo ${i}: ${con1.campioni[i]} ≠ ${altro.campioni[i]}`);
    assert.deepEqual(altro.punteggi, con1.punteggi);
    assert.deepEqual(altro.score, con1.score);
    assert.deepEqual([altro.out.points, altro.out.won, altro.out.rallies, altro.out.reasons], [con1.out.points, con1.out.won, con1.out.rallies, con1.out.reasons]);
  }
});

test('B86 · nel generico l\'aura solo sui colpi super: nessuna sui colpi normali (anche oltre 110 km/h); palla mai coperta, anello sempre sotto la palla', t => {
  // (seme 11 dal B98.20: con il lancio più alto del generico il seme 9 dava un solo colpo super, la prova non diceva niente)
  const r = scambio({ aura: true, seed: 11, points: 24 });
  t.diagnostic(`colpi super ${r.M.super}, aure ${r.conta.aure}, colpi normali oltre ${AURA.kmh} km/h ${r.M.kmh110} (in fiera avrebbero acceso l'aura), pezzi×camere controllati ${r.M.controlli}, spenti per la palla ${r.M.spenti}, palla coperta ${r.M.coperta}`);
  assert.ok(r.M.super >= 2 && r.M.kmh110 >= 10, `super ${r.M.super}, colpi normali oltre ${AURA.kmh} km/h ${r.M.kmh110}`);
  assert.equal(r.conta.aure, r.M.super);
  assert.equal(r.M.auraSenzaSuper, 0);
  assert.ok(r.M.controlli > 2000, `pezzi controllati: ${r.M.controlli}`);
  assert.equal(r.M.coperta, 0, 'nessun pezzo acceso davanti alla palla');
  assert.equal(r.M.anelloSotto, 0);
});

// attori finti: personaggio costruito nel codice (pezzo «Head»), mascotte o personaggio 3D (osso della testa)
function attore(kind, side, x, z){
  const root = new THREE.Group(); root.position.set(x, 0, z);
  const a = { sideSign: side, root, pos: root.position };
  if (kind === 'classico'){ a.parts = { head: new THREE.Object3D() }; a.parts.head.position.set(0, 1.62, 0); root.add(a.parts.head); }
  else { const bone = new THREE.Object3D(); bone.position.set(0, kind === 'mascotte' ? 1.2 : 1.6, 0); root.add(bone); a.natpfMascot3dOn = true; a.natpfMascot3d = { head: { bone } }; if (kind === 'persona') a.natpfPersona3d = 'fulmine'; else a.natpfMascot = 'lob'; }
  return a;
}
function campo(kind, { lastHitter = 'player', ballZ = 10, vz = -30 } = {}){
  const E = { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(42, 16/9, 0.1, 400), ball: { pos: new THREE.Vector3(0.6, 1.1, ballZ), vel: new THREE.Vector3(0, 2, vz), inPlay: true, lastHitter, natpfSuper: null } };
  E.camera.position.set(0, 7.8, 22.8); E.camera.lookAt(0, 0.35, 1.8); E.camera.updateMatrixWorld();
  E.player = attore(kind, 1, 0.9, 11.5); E.opponent = attore(kind, -1, -0.5, -11.5);
  for (const k of ['player', 'opponent']) E.scene.add(E[k].root);
  return E;
}
const colpoSuper = (E, dt = DT) => { E.ball.natpfSuper = { ball: 'alta' }; conDocumento(() => updateAuraCampo(E, dt)); };

test('B86 · con ogni personaggio (Classici e del generico, mascotte, 3D): l\'aura parte sul colpo super, intorno a chi ha colpito, alta come lui', () => con('generico', () => {
  assert.equal(auraShot(), true);
  const cime = {};
  for (const kind of ['classico', 'mascotte', 'persona']){
    const E = campo(kind);
    conDocumento(() => updateAuraCampo(E, DT));
    assert.equal(E.natpfAura.t.player, undefined, `${kind}: niente aura senza colpo super`);
    colpoSuper(E);
    assert.ok(E.natpfAura.t.player >= 0 && E.natpfAura.t.player < 0.02, `${kind}: aura su chi ha colpito`); assert.equal(E.natpfAura.t.opponent, undefined);
    for (let i = 0; i < 20; i++) conDocumento(() => updateAuraCampo(E, DT));
    const fx = E.natpfAura.fx.player, an = E.natpfAura.anello.player;
    assert.ok(fx.group.visible && an.visible, kind);
    const h = Math.max(...fx.parts.slice(1).map(p => p.position.y)), glow = fx.parts[0];
    assert.ok(glow.scale.y <= AURA_SHOT.alone.h*AURA_SHOT.alta[1] && glow.scale.x < glow.scale.y, `alone stretto, non quello grande della fiera: ${glow.scale.toArray()}`); void h;
    cime[kind] = Math.max(...fx.parts.slice(1).map(p => p.position.y));
    assert.ok(Math.abs(an.position.x - 0.9) < 1e-9 && Math.abs(an.position.z - 11.5) < 1e-9 && an.position.y < 0.05, 'anello a terra sotto chi ha colpito');
    // dura AURA_SHOT.durata, poi tutto spento
    for (let t = 0; t < AURA_SHOT.durata + 0.1; t += DT) conDocumento(() => updateAuraCampo(E, DT));
    assert.equal(E.natpfAura.t.player, undefined); assert.equal(fx.group.visible, false); assert.equal(an.visible, false);
  }
  assert.ok(cime.mascotte < cime.persona, `altezza dalla testa: ${JSON.stringify(cime)}`);
}));

test('B86 · chi ha colpito: il lato da ball.lastHitter (non dal verso della palla), nel doppio il più vicino alla palla', () => {
  const g = (x, z, vis = true) => ({ root: { visible: vis, position: { x, z } } });
  const E = { ball: { pos: { x: 1, z: 4 }, vel: { z: 25 }, lastHitter: 'player' },
    player: { sideSign: 1, ...g(0.8, 11) }, playerPartner: { sideSign: 1, ...g(1.2, 5) }, opponent: { sideSign: -1, ...g(0, -11) }, opponentPartner: { sideSign: -1, ...g(0, -6) } };
  assert.equal(autoreColpo(E), 'playerPartner', 'lastHitter «player» anche se la palla (rimbalzata) va verso z > 0');
  assert.equal(hitterOf(E, E.ball.vel.z), 'opponentPartner', '(la regola della fiera, dal verso, qui sbaglia lato)');
  E.ball.lastHitter = 'opponent'; E.ball.pos = { x: 0, z: -10 };
  assert.equal(autoreColpo(E), 'opponent');
  E.ball.lastHitter = undefined; E.ball.vel.z = -20; E.ball.pos = { x: 0.8, z: 10.5 };
  assert.equal(autoreColpo(E), 'player', 'senza lastHitter: dal verso');
});

test('B86 · palla sempre in vista: un pezzo davanti alla palla e sopra di lei sullo schermo si spegne, uno dietro o lontano resta', () => {
  const cam = new THREE.PerspectiveCamera(42, 16/9, 0.1, 400); cam.position.set(0, 7.8, 22.8); cam.lookAt(0, 0.35, 1.8); cam.updateMatrixWorld();
  const ball = new THREE.Vector3(0.5, 1.2, 9);
  const davanti = ball.clone().lerp(cam.position, 0.1);           // sulla stessa linea di vista, più vicino alla camera
  assert.equal(lasciaPalla(davanti, 0.4, 0.6, ball, cam), 0);
  assert.equal(lasciaPalla(ball.clone().lerp(cam.position, -0.1), 0.4, 0.6, ball, cam), 1, 'dietro la palla');
  assert.equal(lasciaPalla(davanti.clone().add(new THREE.Vector3(3, 0, 0)), 0.4, 0.6, ball, cam), 1, 'lontano sullo schermo');
  const v = lasciaPalla(davanti.clone().add(new THREE.Vector3(0.62, 0, 0)), 0.4, 0.6, ball, cam);
  assert.ok(v > 0 && v < 1, `al bordo sfuma: ${v}`);
});

test('B86 · «riduci movimento»: solo l\'anello, fermo; in prima persona intorno a chi guarda solo l\'anello', () => con('generico', () => {
  impostaMovimentoRidotto(true);
  try {
    const E = campo('classico'); colpoSuper(E);
    const scale = [];
    for (let i = 0; i < 40; i++){ conDocumento(() => updateAuraCampo(E, DT)); scale.push(E.natpfAura.anello.player.scale.x); }
    assert.ok(!E.natpfAura.fx.player?.group.visible, 'niente fiammelle'); assert.ok(E.natpfAura.anello.player.visible);
    assert.equal(new Set(scale).size, 1, 'anello fermo');
  } finally { impostaMovimentoRidotto(false); }
  const E = campo('classico'); E.fpBodyActor = E.player; colpoSuper(E);
  for (let i = 0; i < 10; i++) conDocumento(() => updateAuraCampo(E, DT));
  assert.ok(!E.natpfAura.fx.player?.group.visible, 'niente fiammelle davanti agli occhi'); assert.ok(E.natpfAura.anello.player.visible);
  const a = E.natpfAura.anello.player.scale.x; conDocumento(() => updateAuraCampo(E, DT));
  assert.ok(E.natpfAura.anello.player.scale.x > a, 'senza «riduci movimento» l\'anello si allarga');
  impostaMovimentoRidotto(null);
}));

test('B86 · in fiera come prima: niente aura con i tennisti costruiti nel codice; con i personaggi 3D anche sul colpo oltre 110 km/h', () => con('torino-2026', () => {
  assert.equal(auraShot(), false);
  const E = campo('classico'); colpoSuper(E);
  assert.equal(E.natpfAura.t.player, undefined, 'tennista di sempre: niente aura');
  const P = campo('persona', { vz: 30 });               // la palla va verso il Player 1: poi il suo colpo forte la gira
  conDocumento(() => updateAuraCampo(P, DT));
  P.ball.vel.set(0, 2, -(AURA.kmh + 5)/3.6); P.ball.pos.set(0.9, 1.1, 11);
  conDocumento(() => updateAuraCampo(P, DT));
  assert.ok(P.natpfAura.t.player >= 0 && P.natpfAura.t.player < 0.02, 'colpo forte di un personaggio 3D: aura (regola della fiera)');
  const fx = P.natpfAura.fx.player;
  for (let i = 0; i < 10; i++) conDocumento(() => updateAuraCampo(P, DT));
  assert.equal(fx.parts[0].visible, true, 'alone grande della fiera'); assert.ok(fx.parts[0].material.opacity > 0.5);
  assert.equal(P.natpfAura.anello, undefined, 'niente anello');
  assert.equal(auraPeso(0.5), 1); assert.equal(auraPeso(AURA.durata), 0);
}));

test('B86 · scritte: «POWER SHOT!» e «Power shot» nel generico (B97: prima «AURA SHOT!»), quelle di sempre in fiera (scritta, barra, telefono, fine partita, spiegazione, guida, inglese)', () => {
  const shot = { intent: { power: .95 }, super: 'alta' };
  const sum = { superOk: 2, timing: { perfetto: 0 }, rated: 0, errors: { whiff: 0 }, aces: 0, winners: 0, longest: 0, hits: 4, points: 1, lost: 4, pct: 20, won: false };
  const miss = { who: 'player', intent: { power: .95 }, superWhy: ['fuori tempo'], out: {} };
  const guida = () => GUIDE.find(s => s.id === 'shots').game;
  const tro = s => trophiesOf({ ...sum, ...s }).find(t => t.id === 'super');
  con('generico', () => {
    assert.equal(powerView(shot).label, 'POWER SHOT!');
    assert.equal(AURA_SHOT_TESTI.scritta, 'POWER SHOT!');   // B97: nome scelto dall'utente il 02/12
    assert.equal(phoneLabel({ label: AURA_SHOT_TESTI.scritta }, 'GOOD • SUPER SHOT'), 'perfetto', 'al telefono come «Super!»');
    assert.equal(tipsOf(sum).good, 'Hai fatto 2 Power shot!'); assert.equal(tipsOf({ ...sum, superOk: 1 }).good, 'Hai fatto un Power shot!');
    const t = tro({ superOk: 3 }); assert.ok(t && t.name === 'Power shot' && t.text === '3 Power shot', JSON.stringify(t));
    assert.match(superHint(miss, { first: true }).text, /^Power shot: gesto fortissimo/); assert.equal(superHint(miss).text, 'Power shot mancato: eri fuori tempo.');
    assert.match(guida(), /<b>Power shot<\/b>/);
    assert.equal(gameEn('Hai fatto un Power shot!'), 'You hit a Power shot!'); assert.equal(gameEn('2 Power shot'), '2 Power shots'); assert.equal(gameEn('Power shot riusciti'), 'Power shots landed');
    const n = nextTrophy({ ...sum, superOk: 1 }); if (n?.id === 'super') assert.match(n.text, /Power shot/);
  });
  con('torino-2026', () => {
    assert.equal(powerView(shot).label, 'SUPER!');
    assert.equal(tipsOf(sum).good, 'Hai fatto 2 colpi super!');
    const t = tro({ superOk: 3 }); assert.ok(t && t.name === 'Super' && t.text === '3 colpi super');
    assert.ok(superHint(miss, { first: true }).text.startsWith(SUPER_RULE)); assert.equal(superHint(miss).text, 'Super mancato: eri fuori tempo.');
    assert.match(guida(), /<b>Colpo super<\/b>/);
  });
});
