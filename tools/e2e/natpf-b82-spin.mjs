// B82.1 · spin visibile sulla palla (natpf-tennis/src/natpf/natpf_ball_spin.js, game_engine._natpfBallSpinFrame). Prova
// nel browser, con le due edizioni (?edizione=torino-2026 = fiera, ?edizione=generico):
//   1) partita vera contro la CPU: chi gioca colpisce dalla tastiera del gioco (motion_controls._emitSwing) alternando
//      top, tagliato e piatto; a ogni fotogramma si legge la rotazione della palla disegnata (quaternione della mesh rispetto
//      al fotogramma prima) e si guarda dove va il punto più alto della palla rispetto al volo: top → avanti, tagliato →
//      indietro, piatto → lento; mai oltre 60° a fotogramma; ferma fuori dallo scambio;
//   2) foglio di fotogrammi ravvicinati (telecamera di lato, la palla vola verso destra: top in senso orario, tagliato
//      antiorario) in FOGLIO (webp), più una schermata con la telecamera di gioco;
//   3) costo: ms del calcolo dello spin a fotogramma, ms di update() e di render() a fotogramma, chiamate di disegno.
//      Con GAME=cartella/natpf-tennis di un commit di prima si misura lo stesso costo là (COSTO=1: solo la parte 3).
//   cd tools/e2e && CHROMIUM_PATH=/percorso/chrome node natpf-b82-spin.mjs
//   SOLO_FOGLIO=1: solo la parte 2 · FOGLIO=file.webp (predefinito docs/b82/img/spin-fotogrammi.webp) · SHOTS=cartella · GAME_PORT (3182)
process.env.CAL ||= 'gesti';
import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch, check, summary } from './th.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const GAME = path.resolve(process.env.GAME || path.join(here, '../../natpf-tennis'));
const GAME_PORT = +(process.env.GAME_PORT || 3182), COSTO = !!process.env.COSTO;
const SHOTS = process.env.SHOTS || path.join(tmpdir(), 'natpf-b82-spin'); mkdirSync(SHOTS, { recursive: true });
const FOGLIO = process.env.FOGLIO || path.join(here, '../../docs/b82/img/spin-fotogrammi.webp');
const sleep = ms => new Promise(r => setTimeout(r, ms));
// una sola copia del gioco senza edizione nella costruzione: l'edizione la sceglie l'indirizzo (natpf_edition.js)
const env = { ...process.env, DISABLE_HMR: 'true' }; delete env.NATPF_EDIZIONE;
const vite = spawn(process.execPath, [path.join(GAME, 'node_modules/vite/bin/vite.js'), '--port', String(GAME_PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env, stdio: 'pipe' });
process.on('exit', () => { try { vite.kill(); } catch {} });
const up = async url => { for (let i = 0; i < 120; i++){ const ok = await new Promise(r => http.get(url, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false))); if (ok) return true; await sleep(500); } return false; };
check('gioco avviato con vite', await up(`http://127.0.0.1:${GAME_PORT}/`));
const B = await launch();

async function game(edizione, { w = 1280, h = 720 } = {}){
  const ctx = await B.newContext({ viewport: { width: w, height: h } }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await p.addInitScript(() => {
    let a = 20261124; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; };
    try { localStorage.setItem('natpf-tennis.controller', 'mouse'); localStorage.setItem('natpf-tennis.testInput', '1'); localStorage.setItem('natpf-tennis.salvaschermo', '0'); } catch {}
  });
  for (let k = 0; ; k++){
    await p.goto(`http://127.0.0.1:${GAME_PORT}/?intro=0&edizione=${edizione}`, { waitUntil: 'domcontentloaded' });
    const ok = await p.waitForFunction(() => window.__natpfTennis?.player?.model && __natpfTennis.natpfUi?.lobby && __natpfTennis.ball?.mesh, null, { timeout: 60000 }).then(() => true, () => false);
    if (ok) break;
    if (k >= 3) throw new Error('gioco non avviato');
    errs.length = 0;
  }
  await p.waitForTimeout(1200);
  return { ctx, p, errs };
}

/* ---------- 1) partita vera contro la CPU: verso e velocità della rotazione ---------- */
async function live(edizione){
  const g = await game(edizione), p = g.p;
  const ed = await p.evaluate(() => document.documentElement.dataset.edizione || window.__natpfEdizione || null).catch(() => null);
  await p.evaluate(() => {
    const E = __natpfTennis, U = E.natpfUi;
    U.onboarding?.close?.(); if (!U.testInput) U.toggleTestInput(); U.selectController('mouse', { open: false });
    E.hud.hideTitleModal(); E.autoPlayMode = false; E.userHasInteracted = true;
    // si disegna solo per la schermata finale: con la grafica in software la partita andrebbe al rallentatore
    E.__render = E.render.bind(E); E.render = () => {};
    const kindOf = b => { const t = String(b.shotType || '').toUpperCase(); return ['FLAT', 'POWER', 'SMASH'].includes(t) ? 'flat' : (['SLICE', 'DROP'].includes(t) || b.spin.x < 0) ? 'slice' : 'top'; };
    const S = window.__spin = { top: { fwd: 0, back: 0, deg: 0, n: 0 }, slice: { fwd: 0, back: 0, deg: 0, n: 0 }, flat: { fwd: 0, back: 0, deg: 0, n: 0 },
      maxDeg: 0, idleTurns: 0, idleFrames: 0, hits: { player: 0, opponent: 0 }, shots: {}, points: 0, bounced: { top: 0, slice: 0 } };
    const SHOTS = ['topspin', 'slice', 'flat'];
    const rally = () => {
      E.phase = 'RALLY'; E.phaseTimer = 0; E.natpfPaused = false; E.player.pos.set(0, 0, 11.4); E.player.targetPos.copy(E.player.pos);
      Object.assign(E.ball, { inPlay: true, lastHitter: 'opponent', bounceCountOnCurrentSide: 0, rallyStrokeCount: 1, shotType: 'TOPSPIN' });
      E.ballTrail.clear(); E.ball.pos.set(-.5, 1, -11); E._launchBallToTarget(E.ball.pos, new E.ball.pos.constructor(1.4, 0, 8.6), 1.05, { topspin: 14 }); E._natpfPlanPlayer?.();
      S.points++;
    };
    // la rotazione di ogni fotogramma del gioco: si legge attorno alla chiamata del motore (quaternione prima e dopo)
    const m = E.ball.mesh, q0 = m.quaternion.clone(), dq = m.quaternion.clone(), up = new E.ball.pos.constructor(), spinFrame = E._natpfBallSpinFrame;
    let calls = 0;
    E._natpfBallSpinFrame = function(dt){
      q0.copy(m.quaternion); spinFrame.call(this, dt); calls++;
      dq.copy(m.quaternion).multiply(q0.invert());
      const deg = 2*Math.acos(Math.min(1, Math.abs(dq.w)))*180/Math.PI, b = E.ball, on = E.phase === 'RALLY' && b.inPlay, h = Math.hypot(b.vel.x, b.vel.z);
      S.maxDeg = Math.max(S.maxDeg, deg);
      if (!on){ S.idleFrames++; if (deg > .01) S.idleTurns++; return; }
      if (h > .5 && deg > .05){
        up.set(0, 1, 0).applyQuaternion(dq);
        const along = (up.x*b.vel.x + up.z*b.vel.z)/h, K = S[kindOf(b)];
        K.n++; K.deg += deg; along > 0 ? K.fwd++ : K.back++;
        if (b.bounceCountOnCurrentSide > 0 && K !== S.flat) S.bounced[K === S.top ? 'top' : 'slice']++;
      }
    };
    let swung = -1, idle = 0, last = { n: 0, who: '' }, k = 0;
    const tick = () => {
      requestAnimationFrame(tick);
      S.maxCalls = Math.max(S.maxCalls || 0, calls); calls = 0;
      const b = E.ball, on = E.phase === 'RALLY' && b.inPlay;
      if (on){
        idle = 0;
        const who = b.lastHitter === 'player' ? 'player' : 'opponent';
        if (b.rallyStrokeCount !== last.n || who !== last.who){ last = { n: b.rallyStrokeCount, who }; S.hits[who]++; S.shots[b.shotType] = (S.shots[b.shotType] || 0) + 1; }
        // la palla della CPU sta arrivando: un colpo dalla tastiera del gioco, a turno top, tagliato, piatto
        if (who === 'opponent' && b.vel.z > 0 && Math.hypot(b.pos.x - E.player.pos.x, b.pos.z - E.player.pos.z) < 4.2 && swung !== b.rallyStrokeCount){
          swung = b.rallyStrokeCount; E.motionController._emitSwing({ source: 'keyboard', shotType: SHOTS[k++ % 3], speed: 1.18, dirX: 0, dirY: -.45 });
        }
      } else if (++idle > 40 && !window.__spinStop){ idle = 0; swung = -1; rally(); }
    };
    rally(); requestAnimationFrame(tick);
  });
  await p.waitForFunction(() => __spin.top.n > 60 && __spin.slice.n > 40 && __spin.flat.n > 20 && __spin.hits.player >= 6 && __spin.idleFrames > 20, null, { timeout: 150000 }).catch(() => {});
  const S = await p.evaluate(() => __spin);
  const avg = K => (K.n ? K.deg/K.n : 0).toFixed(1);
  const tag = `[${edizione}]`;
  check(`${tag} top: la palla gira in avanti (verso il volo)`, S.top.n > 60 && S.top.back === 0, `${S.top.fwd} fotogrammi in avanti, ${S.top.back} indietro, ${avg(S.top)}° a fotogramma; dopo il rimbalzo ${S.bounced.top}`);
  check(`${tag} tagliato: la palla gira all'indietro`, S.slice.n > 40 && S.slice.fwd === 0, `${S.slice.back} fotogrammi indietro, ${S.slice.fwd} in avanti, ${avg(S.slice)}° a fotogramma; dopo il rimbalzo ${S.bounced.slice}`);
  check(`${tag} piatto: gira lento (meno della metà del top)`, S.flat.n > 20 && S.flat.deg/S.flat.n < .5*S.top.deg/S.top.n, `${avg(S.flat)}° a fotogramma contro ${avg(S.top)}° del top`);
  check(`${tag} mai oltre 60° a fotogramma`, S.maxDeg < 60, `massimo ${S.maxDeg.toFixed(1)}°; al più ${S.maxCalls} fotogrammi del gioco per fotogramma del browser`);
  check(`${tag} fuori dallo scambio la palla non gira`, S.idleFrames > 20 && S.idleTurns === 0, `${S.idleTurns} su ${S.idleFrames} fotogrammi`);
  console.log(`${tag} colpi: giocatore ${S.hits.player}, CPU ${S.hits.opponent} in ${S.points} punti; tipi ${JSON.stringify(S.shots)}`);
  // un fotogramma vero con la telecamera di gioco
  await p.waitForFunction(() => { const E = __natpfTennis; return E.phase === 'RALLY' && E.ball.inPlay && E.ball.lastHitter === 'opponent' && E.ball.pos.z > 4 && E.ball.pos.z < 9; }, null, { timeout: 60000 }).catch(() => {});
  await p.evaluate(() => { const E = __natpfTennis; window.__spinStop = true; E.natpfPaused = true; E._natpfFrame = () => 'paused'; E._updateEffects(0); E.__render(); });
  await p.screenshot({ path: path.join(SHOTS, `spin-partita-${edizione}.png`) });
  check(`${tag} nessun errore nella pagina`, !g.errs.length, g.errs.join(' | ').slice(0, 300));
  await g.ctx.close();
  return { ed, S };
}

/* ---------- 2) foglio di fotogrammi ravvicinati ---------- */
async function sheet(){
  const g = await game('torino-2026'), p = g.p;
  const data = await p.evaluate(() => {
    const E = __natpfTennis, U = E.natpfUi;
    U.onboarding?.close?.(); E.hud.hideTitleModal(); E.autoPlayMode = false; E.userHasInteracted = true;
    E._natpfFrame = () => 'paused';
    for (const el of document.body.querySelectorAll('*')){ const cv = E.renderer.domElement; if (el !== cv && !el.contains(cv)) el.style.visibility = 'hidden'; }
    E.natpfSplit.active = false; E.natpfBallGlow?.setEnabled?.(false);
    const V3 = E.ball.pos.constructor, cam = E.camera, cv = E.renderer.domElement;
    const N = 8, CELL = 150, ROWS = [
      { label: 'Top spin (TOPSPIN, spin 18): in avanti, senso orario (il punto rosso scende verso destra)', type: 'TOPSPIN', spin: 18 },
      { label: 'Tagliato (SLICE, spin −6,5): all’indietro, senso antiorario (il punto rosso scende dal lato sinistro)', type: 'SLICE', spin: -6.5 },
      { label: 'Piatto (FLAT, spin 12): lento', type: 'FLAT', spin: 12 },
    ];
    const out = document.createElement('canvas'); out.width = N*CELL; out.height = ROWS.length*(CELL + 24);
    const c2 = out.getContext('2d'); c2.fillStyle = '#111'; c2.fillRect(0, 0, out.width, out.height);
    const fov0 = cam.fov, info = [], felt = E.ball.mesh.children.find(c => c.isMesh);
    const dot = new felt.constructor(felt.geometry.clone().scale(.12, .12, .12), new felt.material.constructor({ color: 0xff2020 }));
    ROWS.forEach((R, r) => {
      // palla della CPU verso chi gioca (+z), poi fotogrammi veri di update() a 60 fps
      E.phase = 'RALLY'; E.phaseTimer = 0; E.natpfPaused = false;
      Object.assign(E.ball, { inPlay: true, lastHitter: 'opponent', bounceCountOnCurrentSide: 0, rallyStrokeCount: 1, shotType: R.type, isPowerShot: false });
      E.ball.pos.set(0, 1, -6); E._launchBallToTarget(E.ball.pos, new V3(0, 0, 8.5), 1.0, { topspin: R.spin });
      E.ball.mesh.quaternion.identity(); E.ball.mesh.rotation.set(.35, .2, .1);   // la cucitura di traverso, ben visibile
      // solo nel foglio: un punto rosso fisso sulla palla (in alto, verso la telecamera) per leggere il verso a occhio
      dot.position.set(-1, .55, -.25).normalize().multiplyScalar(.066).applyQuaternion(E.ball.mesh.quaternion.clone().invert());
      E.ball.mesh.add(dot);
      const turns = [];
      for (let i = 0; i < N; i++){
        if (i) E.update(1/60); else E._updateEffects(0);
        E.ballTrail.clear(); E.swingVfx?.clearAllTrails?.();
        // telecamera di lato (da x negative): la palla vola verso destra
        const b = E.ball.pos; cam.fov = 30; cam.updateProjectionMatrix();
        cam.position.set(b.x - 1.05, b.y + .06, b.z); cam.lookAt(b.x, b.y, b.z);
        E.renderer.render(E.scene, cam);
        const H = cv.height, W = cv.width, s = Math.round(H*.5);
        c2.drawImage(cv, Math.round(W/2 - s/2), Math.round(H/2 - s/2), s, s, i*CELL, r*(CELL + 24) + 24, CELL, CELL);
        turns.push(+E.ball.mesh.rotation.x.toFixed(3));
      }
      c2.fillStyle = '#fff'; c2.font = '15px sans-serif'; c2.fillText(`${R.label} · un fotogramma ogni 1/60 s →`, 8, r*(CELL + 24) + 17);
      info.push({ row: R.type, turns });
    });
    cam.fov = fov0; cam.updateProjectionMatrix(); E.ball.mesh.remove(dot);
    return { url: out.toDataURL('image/webp', .82), info };
  });
  writeFileSync(FOGLIO, Buffer.from(data.url.split(',')[1], 'base64'));
  console.log(`foglio di fotogrammi: ${FOGLIO} (${JSON.stringify(data.info)})`);
  check('foglio di fotogrammi scritto', data.url.startsWith('data:image/webp'), FOGLIO);
  await g.ctx.close();
}

/* ---------- 3) costo ---------- */
async function cost(edizione){
  const g = await game(edizione), p = g.p;
  const r = await p.evaluate(async () => {
    const E = __natpfTennis, U = E.natpfUi;
    U.onboarding?.close?.(); E.hud.hideTitleModal(); E.autoPlayMode = false; E.userHasInteracted = true;
    E._natpfFrame = () => 'paused';
    const V3 = E.ball.pos.constructor, gl = E.renderer.getContext(), px = new Uint8Array(4), N = 240;
    const shot = () => {
      E.phase = 'RALLY'; E.phaseTimer = 0; E.natpfPaused = false;
      Object.assign(E.ball, { inPlay: true, lastHitter: 'opponent', bounceCountOnCurrentSide: 0, rallyStrokeCount: 1, shotType: 'TOPSPIN' });
      E.ball.pos.set(-.5, 1, -11); E._launchBallToTarget(E.ball.pos, new V3(1.4, 0, 8.6), 1.05, { topspin: 18 });
    };
    const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
    const up = [], dr = [], calls = [];
    shot();
    for (let i = 0; i < N; i++){
      if (!(E.phase === 'RALLY' && E.ball.inPlay) || i % 50 === 0) shot();
      let t0 = performance.now(); E.update(1/60); up.push(performance.now() - t0);
      // disegno (grafica in software: lento) solo su un fotogramma ogni 12
      if (i % 12 === 0){ t0 = performance.now(); E.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); dr.push(performance.now() - t0); calls.push(E.renderer.info.render.calls); }
    }
    // solo il calcolo dello spin (se c'è): 100.000 fotogrammi
    let spinUs = null;
    if (E._natpfBallSpinFrame){ shot(); const M = 100000, t0 = performance.now(); for (let i = 0; i < M; i++) E._natpfBallSpinFrame(1/60); spinUs = (performance.now() - t0)/M*1000; }
    return { update: med(up), render: med(dr), calls: med(calls), spinUs, n: N, nr: dr.length };
  });
  console.log(`[costo ${edizione}] ${GAME}: update ${r.update.toFixed(2)} ms, render ${r.render.toFixed(2)} ms (mediane di ${r.n} e ${r.nr}), ${r.calls} chiamate di disegno, spin ${r.spinUs == null ? 'assente' : r.spinUs.toFixed(3) + ' µs a fotogramma'}`);
  if (r.spinUs != null) check(`[${edizione}] calcolo dello spin sotto 0,01 ms a fotogramma`, r.spinUs < 10, `${r.spinUs.toFixed(3)} µs`);
  await g.ctx.close();
  return r;
}

try {
  if (process.env.SOLO_FOGLIO) await sheet();
  else {
    if (!COSTO){
      for (const ed of ['torino-2026', 'generico']) await live(ed);
      await sheet();
    }
    for (const ed of ['torino-2026', 'generico']) await cost(ed);
  }
} finally {
  await B.close();
}
summary();
process.exit(process.exitCode || 0);
