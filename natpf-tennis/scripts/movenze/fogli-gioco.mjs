// B86 movenze · Fotogrammi del gioco intorno a un passo (per esempio un colpo), con una camera vicina all'attore.
//   node fogli-gioco.mjs --out <cartella> --nome <nome> --passo <N> [--prima 1.2] [--dopo 0.8] [--ogni 3] [--chi A|B]
//        [--vista lato|sinistra|fronte|dietro|gioco] [--rovescio specchiato] [--movenze 0|1] [--w 480] [--h 400] [--port 3763] [--parametri "&personaggi3d=fulmine,aura"]
// Stesso scambio di misura-gioco.mjs (gioco fermo, caso con seme fisso): il passo N è l'indice del fotogramma nella cattura.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
// Playwright: quello installato nella macchina (qui /opt/node22/lib/node_modules/playwright; altrove NODE_PATH o npm ci in tools/e2e)
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR || '/opt/node22/lib/node_modules/playwright/')(process.env.PLAYWRIGHT_DIR || '/opt/node22/lib/node_modules/playwright');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('--out', 'fogli')), NOME = arg('--nome', 'colpo'), PASSO = +arg('--passo', '600'), PRIMA = +arg('--prima', '1.2'), DOPO = +arg('--dopo', '0.8'), OGNI = +arg('--ogni', '3');
const CHI = arg('--chi', 'A'), VISTA = arg('--vista', 'lato'), MOV = arg('--movenze', ''), ROV = arg('--rovescio', ''), W = +arg('--w', '480'), H = +arg('--h', '400'), PORT = +arg('--port', '3763');
const PAR = arg('--parametri', '&personaggi3d=fulmine,aura'), GAME = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), SALTA = +arg('--salta', '0');
const DIR = path.join(OUT, NOME); fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
const env = { ...process.env, DISABLE_HMR: 'true' }; delete env.NATPF_EDIZIONE;
const srv = spawn(process.execPath, [path.join(GAME, 'node_modules/vite/bin/vite.js'), '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env, stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const up = async u => { for (let i = 0; i < 160; i++){ if (await new Promise(r => http.get(u, s => { s.resume(); r(s.statusCode === 200); }).on('error', () => r(false)))) return true; await sleep(500); } return false; };
const errori = []; let B;
try {
  if (!await up(`http://127.0.0.1:${PORT}/`)) throw new Error('vite non parte');
  await sleep(1000); if (srv.exitCode !== null) throw new Error('porta occupata');
  B = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await B.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await ctx.addInitScript(s => { let x = s; Math.random = () => ((x = (x * 16807) % 2147483647) / 2147483647); }, 7);
  const p = await ctx.newPage(); p.on('pageerror', e => errori.push(e.message));
  await p.goto(`http://127.0.0.1:${PORT}/?intro=0&menu=vecchio${PAR}`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__natpfTennis?.natpfUi?.lobby && window.__natpfTennis.player?.root, null, { timeout: 240000 });
  await p.waitForTimeout(3000);
  const TRE = /personaggi3d=/.test(PAR);
  await p.evaluate(async ({ MOV, TRE, ROV }) => {
    const E = __natpfTennis, ui = E.natpfUi;
    const C = window.__C = await import('/src/natpf/natpf_character.js');
    let MV = null; try { MV = await import('/src/natpf/natpf_movenze.js'); } catch {}
    if (MV && MOV !== '') MV.impostaMovenze(MOV === '1');
    if (MV && ROV === 'specchiato') MV.impostaRovescioSpecchiato?.(true);   // confronto con il rovescio ricavato dal dritto
    if (TRE){ for (let k = 0; k < 150 && !(E.player.natpfMascot3dOn && E.opponent.natpfMascot3dOn); k++){ C.updateNatpfCharacters(E); await new Promise(r => setTimeout(r, 200)); } }
    E.__upd = E.update.bind(E); E.update = () => {}; E.__render = E.render.bind(E); E.render = () => {};
    { let x = 20261126; Math.random = () => ((x = (x * 16807) % 2147483647) / 2147483647); }
    ui.events.nickname = 'Ada'; E.hud.hideTitleModal?.(); ui.lobby.visible = false; ui.testInput = true; ui.selectController('mouse', { open: false });
    E.autoPlayMode = false; E.userHasInteracted = true; E.isMultiplayer = false;
    E._applyDifficultyTuning?.('casual'); E.matchConfig.difficulty = 'casual';
    E.natpfFair = false; E.setViewMode('third'); E.startNewMatch({ showStartBanner: false });
    let s = 4242; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), g = () => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());
    const tipi = ['topspin', 'topspin', 'flat', 'topspin', 'slice', 'topspin'];
    let intent = null, serveAt = null, n = 0; const step = E._stepPhysics.bind(E);
    E._stepPhysics = dt => {
      if (E.phase === 'SERVE_STANCE'){ intent = null; if (E.score.server === 'player' && E.phaseTimer > 0.7){ E._handleUserTossInput({}); serveAt = E.elapsedTime + 0.55 + g() * 0.04; } }
      if (E.phase === 'SERVE_TOSS' && E.score.server === 'player' && serveAt != null && E.elapsedTime >= serveAt){ serveAt = null; E._handleUserSwingInput({ source: 'audit', speed: 1.25 + g() * 0.08, dirX: g() * 0.25 }); }
      if (E.phase === 'RALLY' && E.ball.inPlay){
        if (E.ball.lastHitter === 'player') intent = null;
        else if (E.ball.vel.z > 0.5 && E.ball.pos.z > -6){
          if (!intent) intent = { err: g() * 0.06, sent: false };
          const r = E.ball.pos.z - E.player.pos.z, tti = (-0.45 - r) / Math.max(0.5, E.ball.vel.z - E.player.vel.z);
          if (!intent.sent && tti <= -intent.err){ intent.sent = true; const tipo = tipi[n++ % tipi.length];
            E._handleUserSwingInput({ source: 'audit', shotType: tipo, speed: 1.2 + g() * 0.1, dirX: Math.max(-1, Math.min(1, g() * 0.55)) }); }
        }
      }
      step(dt);
    };
    // come misura-gioco.mjs: un passo, e i tempi morti dopo il punto saltati (stesso conto dei passi)
    E.__n = 0;
    E.__passo = () => { E.__upd(1/60); C.updateNatpfCharacters(E); E.__n++;
      if (E.phase === 'POINT_OVER' && E.phaseTimer > 1.2){ let k = 0; while (E.phase === 'POINT_OVER' && k++ < 900){ E.__upd(1/60); C.updateNatpfCharacters(E); } } };
  }, { MOV, TRE, ROV });
  const da = Math.max(0, Math.round(PASSO - PRIMA*60)), a = Math.round(PASSO + DOPO*60);
  await p.evaluate(n => { const E = __natpfTennis; while (E.__n < n) E.__passo(); }, da);
  let k = 0; const t0 = Date.now();
  for (let i = da; i <= a; i += OGNI){
    const info = await p.evaluate(({ n, CHI, VISTA }) => {
      const E = __natpfTennis; while (E.__n < n) E.__passo();
      const a = CHI === 'A' ? E.player : E.opponent;
      if (VISTA === 'gioco'){ E.__render(); }
      else {
        const c = E.__cam || (E.__cam = new E.camera.constructor(34, innerWidth/innerHeight, 0.05, 300));
        const f = a.pos.z > 0 ? -1 : 1;                    // verso la rete
        const m = a.root.scale.x < 0 ? -1 : 1, dx = -f*m;  // lato della racchetta nel mondo
        if (VISTA === 'lato') { c.position.set(a.pos.x + dx*6.2, 1.15, a.pos.z + f*0.15); c.lookAt(a.pos.x, 0.98, a.pos.z + f*0.15); }
        else if (VISTA === 'sinistra') { c.position.set(a.pos.x - dx*6.2, 1.15, a.pos.z + f*0.15); c.lookAt(a.pos.x, 0.98, a.pos.z + f*0.15); }   // dal lato opposto alla racchetta
        else if (VISTA === 'fronte') { c.position.set(a.pos.x, 1.3, a.pos.z + f*6.5); c.lookAt(a.pos.x, 0.95, a.pos.z); }
        else { c.position.set(a.pos.x + dx*1.2, 2.3, a.pos.z - f*6.2); c.lookAt(a.pos.x, 0.95, a.pos.z + f*1); }
        c.updateMatrixWorld(true); window.__C.updateNatpfCharacters(E); E.renderer.render(E.scene, c);
      }
      const rk = a.racketKinematics, mv = a.natpfMov;
      const lato = x => (x?.racketKinematics?.swingActive ? (x.racketKinematics.isServe ? 'servizio' : x.racketKinematics.swingSide) : '');
      return { n: E.__n, ph: E.phase, sw: rk?.swingActive ? +(rk.swingElapsed/rk.swingDuration).toFixed(2) : -1, fase: mv?.attivo ? mv.fase : '', t: mv?.attivo ? +mv.t.toFixed(2) : -1, clip: mv?.attivo ? mv.lato || '' : '', A: lato(E.player), B: lato(E.opponent) };
    }, { n: i, CHI, VISTA });
    await p.screenshot({ path: path.join(DIR, `f${String(k).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 86 });
    fs.appendFileSync(path.join(DIR, 'info.txt'), `${k} passo ${i} ${JSON.stringify(info)}\n`); k++;
  }
  console.log(NOME, 'fotogrammi', k, 'secondi per fotogramma', ((Date.now() - t0)/1000/k).toFixed(1), 'errori', [...new Set(errori)].slice(0, 3));
} finally { await B?.close(); srv.kill(); }
