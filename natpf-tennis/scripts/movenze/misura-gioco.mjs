// B86 movenze · Cattura delle articolazioni dei personaggi nel gioco vero (senza disegnare): scambio tra due CPU
// (autoplay), gioco a 60 Hz, a ogni passo le ossa nel mondo dei due attori.
//   node misura-gioco.mjs --out <file.json> [--secondi 40] [--port 3761] [--parametri "&personaggi3d=fulmine,aura"] [--seme 7] [--movenze 0|1]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
// Playwright: quello installato nella macchina (qui /opt/node22/lib/node_modules/playwright; altrove NODE_PATH o npm ci in tools/e2e)
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR || '/opt/node22/lib/node_modules/playwright/')(process.env.PLAYWRIGHT_DIR || '/opt/node22/lib/node_modules/playwright');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('--out', 'misura.json')), SEC = +arg('--secondi', '40'), PORT = +arg('--port', '3761'), GAME = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const PAR = arg('--parametri', '&personaggi3d=fulmine,aura'), SEME = +arg('--seme', '7'), MOV = arg('--movenze', ''), ROV = arg('--rovescio', ''), MODO = arg('--modo', 'umano');
const env = { ...process.env, DISABLE_HMR: 'true' }; delete env.NATPF_EDIZIONE;
const srv = spawn(process.execPath, [path.join(GAME, 'node_modules/vite/bin/vite.js'), '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env, stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const up = async u => { for (let i = 0; i < 160; i++){ if (await new Promise(r => http.get(u, s => { s.resume(); r(s.statusCode === 200); }).on('error', () => r(false)))) return true; await sleep(500); } return false; };
const errori = []; let B;
try {
  if (!await up(`http://127.0.0.1:${PORT}/`)) throw new Error('vite non parte');
  await sleep(1000); if (srv.exitCode !== null) throw new Error('porta occupata');
  B = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await B.newContext({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(s => { let x = s; Math.random = () => ((x = (x * 16807) % 2147483647) / 2147483647); }, SEME);
  const p = await ctx.newPage(); p.on('pageerror', e => errori.push(e.message));
  await p.goto(`http://127.0.0.1:${PORT}/?intro=0&menu=vecchio${PAR}`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__natpfTennis?.natpfUi?.lobby && window.__natpfTennis.player?.root, null, { timeout: 240000 });
  await p.waitForTimeout(3000);
  const TRE = /personaggi3d=/.test(PAR);
  const ris = await p.evaluate(async ({ SEC, MOV, TRE, MODO, ROV }) => {
    const E = __natpfTennis, ui = E.natpfUi;
    const C = await import('/src/natpf/natpf_character.js');
    let MV = null; try { MV = await import('/src/natpf/natpf_movenze.js'); } catch {}
    if (MV && MOV !== '') MV.impostaMovenze(MOV === '1');
    if (MV && ROV === 'specchiato') MV.impostaRovescioSpecchiato?.(true);   // confronto con il rovescio ricavato dal dritto
    if (TRE){ for (let k = 0; k < 150 && !(E.player.natpfMascot3dOn && E.opponent.natpfMascot3dOn); k++){ C.updateNatpfCharacters(E); await new Promise(r => setTimeout(r, 200)); } }
    // il gioco avanza solo qui (niente tempo vero) e il caso riparte da un seme fisso: stesso scambio a ogni prova
    E.__upd = E.update.bind(E); E.update = () => {};
    { let x = 20261126; Math.random = () => ((x = (x * 16807) % 2147483647) / 2147483647); }
    if (MODO === 'auto'){
    ui.lobby.visible = false; E.hud.hideTitleModal?.(); document.getElementById('title-modal')?.classList.add('hidden');
    E.isMultiplayer = false; E.userHasInteracted = true; E.natpfFair = false; E.setViewMode?.('third');
    E._applyDifficultyTuning?.('pro'); E.matchConfig.difficulty = 'pro';
    E.score.playerPoints = 1; E.score.opponentPoints = 0; E.score.playerGames = 1; E.score.opponentGames = 1; E._syncScoreboardHUD?.();
    E.autoPlayMode = true; E._setupMidRallyShowcase({ scorePlayer: 1, scoreOpponent: 0 }); E._snapCameraImmediate?.();
    } else {
    // giocatore simulato contro la CPU (come video-scambio.mjs): lancia e serve, risponde con un po' di errore, varia i colpi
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
    }
    const T = Object.getPrototypeOf(E.camera.position).constructor, v = new T();
    const OSSA = ['Hips', 'Spine', 'neck', 'Head', 'head_end', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'];
    const PARTI = ['torso', 'head', 'handR', 'handL', 'footL', 'footR'];
    const r3 = x => Math.round(x*1000)/1000;
    const leggi = a => {
      const o = { p: [r3(a.pos.x), r3(a.pos.y), r3(a.pos.z)], v: a.vel ? [r3(a.vel.x), r3(a.vel.z)] : null, ry: r3(a.root.rotation.y), sx: Math.sign(a.root.scale.x), sc: r3(Math.abs(a.root.scale.y)), salto: r3(a.natpfSalto || 0), hop: r3(a.rig?.verticalHopOffset || 0) };
      const rk = a.racketKinematics;
      if (rk?.swingActive) o.sw = [r3((rk.swingElapsed || 0)/Math.max(1e-3, rk.swingDuration)), r3(rk.natpfAnticipo || 0), r3(rk.swingDuration), rk.swingSide || '', rk.swingShotType || '', rk.isServe ? 1 : 0];
      o.st = r3(a.swingTimer || 0); o.ty = a.swingType || ''; if (rk) o.an = [rk.anticipationSide || '', r3(rk.anticipationCharge || 0)];
      const mv = a.natpfMov; if (mv?.attivo) o.mv = [mv.fase, r3(mv.t), r3(mv.w), r3(mv.wg), mv.corto ? 1 : 0, mv.lato || '', r3(mv.mira.w)];
      const rig = a.natpfMascot3dOn ? a.natpfMascot3d : null;
      if (rig?.bones){ rig.group.updateMatrixWorld(true); o.b = OSSA.map(n => { const b = rig.bones[n]; v.setFromMatrixPosition(b.matrixWorld); return [r3(v.x), r3(v.y), r3(v.z)]; }); }
      else if (a.parts){ a.root.updateMatrixWorld(true); o.q = PARTI.map(n => { const b = a.parts[n]; if (!b) return null; v.setFromMatrixPosition(b.matrixWorld); return [r3(v.x), r3(v.y), r3(v.z)]; });
        // rotazione del busto intorno alla verticale (nel mondo): verso «avanti» del busto
        const t = a.parts.torso; if (t){ v.set(0, 0, 1).transformDirection(t.matrixWorld); o.tf = [r3(v.x), r3(v.y), r3(v.z)]; v.set(0, 1, 0).transformDirection(t.matrixWorld); o.tu = [r3(v.x), r3(v.y), r3(v.z)]; } }
      const rm = a.racketMesh; if (rm){ rm.updateWorldMatrix(true, false); v.set(0, 0.545, 0).applyMatrix4(rm.matrixWorld); o.rc = [r3(v.x), r3(v.y), r3(v.z)]; v.set(0, 0.1, 0).applyMatrix4(rm.matrixWorld); o.rg = [r3(v.x), r3(v.y), r3(v.z)]; }
      return o;
    };
    const out = [], N = Math.round(SEC*60); let ultimoLancio = -1;
    for (let i = 0; i < N; i++){
      E.__upd(1/60); C.updateNatpfCharacters(E);
      const L = E.natpfLancio, b = E.ball, f = { t: r3(E.elapsedTime), ph: E.phase, ball: [r3(b.pos.x), r3(b.pos.y), r3(b.pos.z), r3(b.vel.x), r3(b.vel.y), r3(b.vel.z)], lh: b.lastHitter || '', A: leggi(E.player), B: leggi(E.opponent) };
      if (L && L.at !== ultimoLancio && L.at >= 0){ ultimoLancio = L.at; f.hit = { chi: L.bound === E.player ? 'A' : L.bound === E.opponent ? 'B' : '?', p: [r3(L.p.x), r3(L.p.y), r3(L.p.z)], volee: !!L.volee }; }
      out.push(f);
      // tempi morti tra i punti: si saltano (senza registrare)
      if (E.phase === 'POINT_OVER' && E.phaseTimer > 1.2){ let k = 0; while (E.phase === 'POINT_OVER' && k++ < 900) { E.__upd(1/60); C.updateNatpfCharacters(E); } }
    }
    return { ossa: OSSA, parti: PARTI, movenze: MV ? MV.movenzeAttive?.() : null, tre: !!E.player.natpfMascot3dOn, frames: out };
  }, { SEC, MOV, TRE, MODO, ROV });
  fs.writeFileSync(OUT, JSON.stringify(ris));
  console.log(OUT, 'fotogrammi', ris.frames.length, 'colpi', ris.frames.filter(f => f.hit).length, '3D', ris.tre, 'movenze', ris.movenze, 'errori', [...new Set(errori)].slice(0, 3));
} finally { await B?.close(); srv.kill(); }
