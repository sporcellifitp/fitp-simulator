// B98.10 · presa e gesti del telefono in 3D vero (natpf_presa3d.js). Richiesta dell'utente del 03/12/2026: «migliora anche le
// schermate per l'impugnatura del telefono che sono 2D e poco comprensibili… modelli 3D per far capire come impugnare e come
// muovere il cellulare». Qui si verifica che i solidi stiano ESATTAMENTE sulla posa del gioco (gesturePose, la stessa che i
// test dei gesti fanno riconoscere al rilevatore vero): il 3D non aggiunge moto. La resa si guarda in Chromium
// (prototipi/presa-3d/index.html).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { figura3D, manoLocale, aperturaPresa, PRESA_TEMPI, STACCO, ETICHETTE_PRESA, inquadra, vistaCamera, arcoColpo, Scena3D, NatpfPresa3D, getPresa3D, demoGesti, CAMERA_3D } from '../src/natpf/natpf_presa3d.js';
import { gesturePose, gesturePlan, HAND_LOCAL_RACCHETTA, ARM, PHONE, sub, len, add, qrot, D } from '../src/natpf/natpf_gesture_pose.js';
import { GESTURES } from '../src/natpf/natpf_gesture_motion.js';
import { getGestureDemo, NatpfGestureDemo } from '../src/natpf/natpf_gesture_demo.js';
import { impostaEdizione, gesti3D } from '../src/natpf/natpf_edition.js';
import { GUIDE } from '../src/natpf/natpf_onboarding.js';

const vicino = (a, b, eps = 1e-9) => a.every((x, i) => Math.abs(x - b[i]) < eps);

test('B98.10: edizioni: 3D in Super Shot, la fiera resta com’era', () => {
  assert.equal(gesti3D(), false, 'fiera: niente 3D');
  assert.ok(demoGesti('prova-fiera') instanceof NatpfGestureDemo, 'fiera: la dimostrazione di prima');
  impostaEdizione('generico');
  try {
    assert.equal(gesti3D(), true);
    // nei test non c'è WebGL: si ripiega sulla dimostrazione di prima, senza errori
    assert.equal(getPresa3D('prova').available, false);
    assert.equal(demoGesti('prova'), getGestureDemo('prova'));
  } finally { impostaEdizione(null); }
});

test('B98.10: la mano chiusa è la presa del gioco, punto per punto; aperta le dita si distendono', () => {
  const M = manoLocale('racchetta', 1);
  HAND_LOCAL_RACCHETTA.fingers.forEach((f, i) => f.pts.forEach((p, s) => assert.ok(vicino(M.dita[i].pts[s], p), `dito ${i} punto ${s}`)));
  HAND_LOCAL_RACCHETTA.thumb.pts.forEach((p, s) => assert.ok(vicino(M.pollice.pts[s], p), `pollice ${s}`));
  assert.ok(vicino(M.polso, HAND_LOCAL_RACCHETTA.wrist));
  const A = manoLocale('racchetta', 0);
  for (let i = 0; i < 4; i++){
    // dita distese: il polpastrello è più lontano dalla nocca; le falangi restano lunghe uguali
    assert.ok(len(sub(A.dita[i].pts[3], A.dita[i].pts[0])) > len(sub(M.dita[i].pts[3], M.dita[i].pts[0])) + .01);
    for (let s = 0; s < 3; s++) assert.ok(Math.abs(len(sub(A.dita[i].pts[s + 1], A.dita[i].pts[s])) - len(sub(M.dita[i].pts[s + 1], M.dita[i].pts[s]))) < 1e-9);
  }
});

test('B98.10: i solidi stanno sulla posa del gioco (telefono, dita, braccio di lunghezza costante) in ogni gesto', () => {
  for (const id of Object.keys(GESTURES)){
    const P = gesturePlan(id);
    for (let i = 0; i < 12; i++){
      const t = P.total*i/12, F = figura3D(id, t), pose = gesturePose(id, t, { rig: true }), R = pose.rig;
      assert.ok(vicino(F.telefono.pos, pose.pos) && vicino(F.telefono.q, pose.q), `${id}: telefono sulla posa`);
      const cap = k => F.capsule.find(c => c.k === k);
      R.fingers.forEach((f, n) => { for (let s = 0; s < 3; s++){ const c = cap(`dito${n}${s}`); assert.ok(vicino(c.a, f.pts[s]) && vicino(c.b, f.pts[s + 1]), `${id}: dito ${n}`); } });
      const av = cap('avambraccio'); assert.ok(vicino(av.a, R.wrist) && vicino(av.b, R.elbow), `${id}: avambraccio`);
      assert.ok(Math.abs(len(sub(av.b, av.a)) - ARM.fore) < 2e-3, `${id}: avambraccio lungo ${len(sub(av.b, av.a))}`);
      assert.ok(Math.abs(len(sub(R.shoulder, R.elbow)) - ARM.upper) < 2e-3);
      assert.ok(vicino(cap('manica').b, R.shoulder), `${id}: spalla`);
      for (const c of F.capsule) assert.ok(c.a.concat(c.b).every(Number.isFinite) && c.ra > 0 && c.rb > 0, `${id}: ${c.k}`);
      // piedi a terra, testa sopra le spalle
      assert.ok(cap('piedeR').b[1] < .12 && F.testa.pos[1] > R.shoulder[1]);
    }
    assert.equal(!!figura3D(id, (P.contact ?? 0)).palla, !P.still, `${id}: palla solo nei colpi`);
  }
});

test('B98.10: scheda «Presa»: mano aperta con il telefono staccato, poi chiusa, poi riaperta alla fine del ciclo', () => {
  const c = gesturePlan('grip').total;
  assert.equal(aperturaPresa(0, c), 0); assert.equal(aperturaPresa(PRESA_TEMPI.chiusa + .5, c), 1); assert.equal(aperturaPresa(c/2, c), 1);
  assert.ok(aperturaPresa(c - .05, c) < .1 && aperturaPresa(PRESA_TEMPI.aperta + .3, c) > 0 && aperturaPresa(PRESA_TEMPI.aperta + .3, c) < 1);
  const aperta = figura3D('grip', 0, { apertura: 0 }), chiusa = figura3D('grip', 3, { apertura: 1 }), pose = gesturePose('grip', 0);
  assert.ok(vicino(aperta.telefono.pos, add(pose.pos, qrot(pose.q, STACCO))), 'aperta: telefono staccato dal palmo verso lo schermo');
  assert.ok(len(sub(aperta.telefono.pos, pose.pos)) > .06 && vicino(chiusa.telefono.pos, gesturePose('grip', 3).pos));
  for (const e of ETICHETTE_PRESA) assert.ok(chiusa.punti[e.id]?.every(Number.isFinite) && e.testo.length > 5, e.id);
  // la punta è davvero in avanti (verso lo schermo di gioco, −z) rispetto alla base, e più in alto
  assert.ok(chiusa.punti.cima[2] < chiusa.punti.base[2] && chiusa.punti.cima[1] > chiusa.punti.base[1]);
});

test('B98.10: camera: contiene il gesto intero, gira attorno alla figura, allo specchio per l’altra mano', () => {
  const Ig = inquadra('grip'), If = inquadra('forehand'), Ist = inquadra('forehand', { stretta: true });
  assert.ok(Ig.raggio < .3 && If.raggio > .5 && Ist.raggio <= If.raggio, `presa ${Ig.raggio}, dritto ${If.raggio}`);
  for (const id of ['grip', 'ready', 'forehand', 'backhand', 'serve', 'lob']){
    const P = gesturePlan(id), I = inquadra(id);
    for (let i = 0; i < 24; i++){ const p = figura3D(id, P.total*i/24).punti; for (const k of id === 'grip' ? ['cima', 'base', 'polso', 'pollice', 'dita'] : ['cima', 'base', 'polso', 'gomito']) assert.ok(len(sub(p[k], I.centro)) <= I.raggio, `${id}: ${k} dentro l'inquadratura`); }
    const V = vistaCamera(id, 1.3, { aspetto: 16/9 }), half = CAMERA_3D.fov*D/2;
    assert.ok(Math.abs(len(sub(V.pos, V.guarda)) - V.dist) < 1e-9 && V.dist*Math.sin(half) >= I.raggio, `${id}: la sfera sta nel campo visivo`);
    assert.equal(vistaCamera(id, 1.3, { hand: 'left' }).specchio, !V.specchio, `${id}: mancino = specchio`);
    // riquadro stretto: la camera si allontana, la sfera ci sta anche in larghezza
    assert.ok(vistaCamera(id, 1.3, { aspetto: .6 }).dist > V.dist);
  }
  // il giro: la camera non resta ferma (colpi) e passa per le due viste della presa
  const a = vistaCamera('forehand', 0), b = vistaCamera('forehand', CAMERA_3D.periodo/4);
  assert.ok(len(sub(a.pos, b.pos)) > .3);
  assert.ok(len(sub(vistaCamera('grip', 1).pos, vistaCamera('grip', 5.5).pos)) > .3);
});

test('B98.10: arco del colpo e scena: si costruiscono senza DOM e seguono la figura', () => {
  assert.deepEqual(arcoColpo('grip'), []); assert.deepEqual(arcoColpo('ready'), []);
  for (const id of ['forehand', 'backhand', 'serve', 'lob', 'smash']){ const a = arcoColpo(id); assert.equal(a.length, 25, id); assert.ok(len(sub(a[24], a[0])) > .2, `${id}: l'arco è lungo`); }
  const S = new Scena3D(), F = figura3D('forehand', gesturePlan('forehand').contact);
  S.aggiorna(F);
  assert.ok(vicino(S.telefono.position.toArray(), F.telefono.pos, 1e-6) && S.palla.visible);
  assert.equal(S.capsule.size, F.capsule.length); assert.equal(S.sfere.size, F.sfere.length);
  const av = S.capsule.get('avambraccio'), c = F.capsule.find(x => x.k === 'avambraccio');
  assert.ok(vicino(av.position.toArray(), [(c.a[0] + c.b[0])/2, (c.a[1] + c.b[1])/2, (c.a[2] + c.b[2])/2], 1e-6));
  S.aggiorna(figura3D('grip', 3)); assert.equal(S.palla.visible, false);
  S.mettiArco('k', arcoColpo('forehand')); assert.equal(S.arco.children.length, 2); S.mettiArco('', null); assert.equal(S.arco.children.length, 0);
  S.mettiScia([{ cima: [0, 1, 0], base: [0, .9, 0] }, { cima: [.1, 1, 0], base: [.1, .9, 0] }]); assert.equal(S.scia.visible, true); S.mettiScia([]); assert.equal(S.scia.visible, false);
  // il telefono del modello ha le misure del telefono del gioco
  S.telefono.children[0].geometry.computeBoundingBox();
  const bb = S.telefono.children[0].geometry.boundingBox; assert.ok(Math.abs(bb.max.x - bb.min.x - PHONE.w) < 1e-3 && Math.abs(bb.max.y - bb.min.y - PHONE.h) < 1e-3 && Math.abs(bb.max.z - bb.min.z - PHONE.d) < 1e-3);
  // senza DOM la dimostrazione non c'è e non lancia errori
  const d = new NatpfPresa3D(); assert.equal(d.available, false); d.mount(null); d.play('forehand'); d.stop(); assert.equal(d.id, 'forehand');
});

test('B98.10: guida e pagine: ogni passo ha il suo gesto vero, il foglio di stile è collegato', () => {
  for (const g of GUIDE.filter(x => x.gesto)) assert.ok(GESTURES[g.gesto], `${g.id}: ${g.gesto}`);
  assert.equal(GUIDE.find(g => g.id === 'grip').gesto, 'grip'); assert.equal(GUIDE.find(g => g.id === 'serve').gesto, 'serve');
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), css = fs.readFileSync(new URL('../natpf-presa3d.css', import.meta.url), 'utf8');
  assert.match(html, /href="\.\/natpf-presa3d\.css"/);
  assert.ok(!/\d(vw|vh)\b/.test(css) && !/@media/.test(css), 'niente vw/vh né @media');
  const ss = fs.readFileSync(new URL('../src/natpf/natpf_super_shot.js', import.meta.url), 'utf8');
  assert.match(ss, /data-ss-presa3d="grip"/); assert.match(ss, /data-ss-presa3d="forehand"/);
});
