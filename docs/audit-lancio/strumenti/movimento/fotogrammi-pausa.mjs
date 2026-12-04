// Audit per il lancio · fotogrammi della pausa tra i punti (generico), per GUARDARE che cosa succede: chi correva frena,
// tutti vanno a piedi al posto del prossimo servizio, nessuno compare di colpo.
//   node docs/audit-lancio/strumenti/movimento/fotogrammi-pausa.mjs --out <cartella> [--punti 3] [--morbido 1|0] [--port 3771]
// Gioco vero nel browser (vite, ?ed=generico), scambio con seme fisso, motore fatto avanzare a passi di 1/60 s.
// Per ogni punto: un fotogramma ogni 0,25 s dalla fine del punto fino al servizio, da una camera alta dietro chi gioca.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR || '/opt/node22/lib/node_modules/playwright/')(process.env.PLAYWRIGHT_DIR || '/opt/node22/lib/node_modules/playwright');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('--out', 'fotogrammi-pausa')), PUNTI = +arg('--punti', '3'), MORBIDO = arg('--morbido', '1'), PORT = +arg('--port', '3771');
const GAME = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../../natpf-tennis');
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const env = { ...process.env, DISABLE_HMR: 'true' }; delete env.NATPF_EDIZIONE;
const srv = spawn(process.execPath, [path.join(GAME, 'node_modules/vite/bin/vite.js'), '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env, stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const up = async u => { for (let i = 0; i < 160; i++){ if (await new Promise(r => http.get(u, s => { s.resume(); r(s.statusCode === 200); }).on('error', () => r(false)))) return true; await sleep(500); } return false; };
const errori = []; let B;
try {
  if (!await up(`http://127.0.0.1:${PORT}/`)) throw new Error('vite non parte');
  B = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await B.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); p.on('pageerror', e => errori.push(e.message));
  await p.goto(`http://127.0.0.1:${PORT}/?ed=generico&intro=0&menu=vecchio`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__natpfTennis?.natpfUi?.lobby && window.__natpfTennis.player?.root, null, { timeout: 240000 });
  await p.waitForTimeout(3000);
  const ed = await p.evaluate(async MORBIDO => {
    const E = __natpfTennis, ui = E.natpfUi;
    const C = window.__C = await import('/src/natpf/natpf_character.js');
    const ED = await import('/src/natpf/natpf_edition.js');
    if (MORBIDO === '0') ED.impostaGioco({ finePuntoMorbido: 0, rientroGiusto: 0 });
    E.__upd = E.update.bind(E); E.update = () => {}; E.__render = E.render.bind(E); E.render = () => {};
    { let x = 20261204; Math.random = () => ((x = (x * 16807) % 2147483647) / 2147483647); }
    if (ui.events) ui.events.nickname = 'Ada'; E.hud.hideTitleModal?.(); if (ui.lobby?.el) ui.lobby.el.style.display = 'none'; ui.testInput = true; ui.selectController?.('mouse', { open: false });
    E.autoPlayMode = false; E.userHasInteracted = true; E.isMultiplayer = false;
    E._applyDifficultyTuning?.('evento'); E.matchConfig.difficulty = 'evento';
    E.natpfFair = false; E.setViewMode('third'); E.startNewMatch({ showStartBanner: false });
    let s = 4242; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), g = () => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());
    let intent = null, serveAt = null; const step = E._stepPhysics.bind(E);
    E._stepPhysics = dt => {
      if (E.phase === 'SERVE_STANCE'){ intent = null; if (E.score.server === 'player' && E.phaseTimer > 0.7){ E._handleUserTossInput({}); serveAt = E.elapsedTime + 0.55 + g() * 0.04; } }
      if (E.phase === 'SERVE_TOSS' && E.score.server === 'player' && serveAt != null && E.elapsedTime >= serveAt){ serveAt = null; E._handleUserSwingInput({ source: 'audit', speed: 1.25 + g() * 0.08, dirX: g() * 0.25 }); }
      if (E.phase === 'RALLY' && E.ball.inPlay){
        if (E.ball.lastHitter === 'player') intent = null;
        else if (E.ball.vel.z > 0.5 && E.ball.pos.z > -6){
          if (!intent) intent = { err: g() * 0.06, sent: false };
          const r = E.ball.pos.z - E.player.pos.z, tti = (-0.45 - r) / Math.max(0.5, E.ball.vel.z - E.player.vel.z);
          if (!intent.sent && tti <= -intent.err){ intent.sent = true; E._handleUserSwingInput({ source: 'audit', shotType: 'topspin', speed: 1.2 + g() * 0.1, dirX: Math.max(-1, Math.min(1, g() * 0.75)) }); }
        }
      }
      step(dt);
    };
    E.__passo = () => { E.__upd(1/60); C.updateNatpfCharacters(E); };
    return { id: ED.edizione()?.id, morbido: ED.finePuntoMorbido() };
  }, MORBIDO);
  console.log('edizione', JSON.stringify(ed));
  let k = 0;
  for (let punto = 0; punto < PUNTI; punto++){
    // fino alla fine del prossimo punto
    const ok = await p.evaluate(() => { const E = __natpfTennis; let n = 0; while (E.phase === 'POINT_OVER' && n++ < 400) E.__passo(); n = 0; while (E.phase !== 'POINT_OVER' && E.phase !== 'MATCH_OVER' && n++ < 60*120) E.__passo(); return E.phase; });
    if (ok !== 'POINT_OVER') break;
    for (let f = 0; f <= 10; f++){
      const info = await p.evaluate(passi => {
        const E = __natpfTennis; for (let i = 0; i < passi; i++) E.__passo();
        const c = E.__cam || (E.__cam = new E.camera.constructor(40, innerWidth/innerHeight, 0.05, 300));
        c.position.set(0, 9.5, 21); c.lookAt(0, 0.6, 0); c.updateMatrixWorld(true); window.__C.updateNatpfCharacters(E); E.renderer.render(E.scene, c);
        const q = a => ({ x: +a.pos.x.toFixed(2), z: +a.pos.z.toFixed(2), v: +Math.hypot(a.vel.x, a.vel.z).toFixed(2) });
        return { ph: E.phase, t: +E.phaseTimer.toFixed(2), A: q(E.player), B: q(E.opponent), batte: E.score.server };
      }, f === 0 ? 1 : 15);
      await p.screenshot({ path: path.join(OUT, `p${punto}-f${String(f).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 84 });
      fs.appendFileSync(path.join(OUT, 'info.txt'), `punto ${punto} fotogramma ${f} ${JSON.stringify(info)}\n`); k++;
    }
  }
  console.log('fotogrammi', k, 'errori', JSON.stringify([...new Set(errori)].slice(0, 5)));
} finally { await B?.close(); srv.kill(); }
