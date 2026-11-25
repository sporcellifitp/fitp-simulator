// Vetrina del design: schermate delle pagine principali di Tennis Simulator (edizione generica) nel gioco VERO,
// con un foglio di stile in più iniettato alla fine (le proposte di design sono CSS che sovrascrive i token e i componenti).
//   node vetrina.mjs --out <cartella> [--css <file.css>] [--port 3600] [--only menu,match]
// Schermate: menu, mode, match (Pronto per la partita), options, partita (HUD a metà scambio), pausa, telefono (QR),
// fine (fine partita), match-1024 (Pronto a 1024x600). Scrive anche errori.txt e colori.json (colori calcolati di alcuni elementi).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('--out', 'vetrina'));
const CSS = arg('--css', '');
const PORT = +arg('--port', '3600');
const ONLY = (arg('--only', '') || '').split(',').filter(Boolean);
const GAME = '/home/user/foro-italico-world/natpf-tennis';
fs.mkdirSync(OUT, { recursive: true });
const css = CSS ? fs.readFileSync(CSS, 'utf8') : '';

const env = { ...process.env, DISABLE_HMR: 'true' }; delete env.NATPF_EDIZIONE;
const srv = spawn(process.execPath, [path.join(GAME, 'node_modules/vite/bin/vite.js'), '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env, stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const up = async url => { for (let i = 0; i < 120; i++){ const ok = await new Promise(r => http.get(url, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false))); if (ok) return true; await sleep(500); } return false; };
const errors = [];
const want = n => !ONLY.length || ONLY.includes(n);

async function open(B, { w = 1280, h = 720 } = {}){
  const ctx = await B.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => {
    try { Element.prototype.requestFullscreen = function(){ return Promise.resolve(); }; } catch {}
    try { localStorage.setItem('tennis-simulator.personaggio', 'giada'); } catch {}
    // stesso caso a ogni giro (stesse schermate tra le proposte)
    let s = 42; Math.random = () => ((s = (s*16807) % 2147483647) / 2147483647);
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await p.goto(`http://127.0.0.1:${PORT}/?intro=0`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__natpfTennis?.natpfUi?.lobby && window.__natpfTennis.player?.natpfLimbs, null, { timeout: 120000 });
  if (css) await p.addStyleTag({ content: css });
  await p.waitForTimeout(2500);
  await p.evaluate(() => { const U = __natpfTennis.natpfUi; U.onboarding?.close?.(); document.getElementById('natpf-onboarding')?.classList.add('hidden'); });
  return { ctx, p };
}
const shot = async (p, name) => { if (!want(name)) return; await p.waitForTimeout(700); await p.screenshot({ path: path.join(OUT, `${name}.png`), timeout: 120000 }); console.log('schermata', name); };

try {
  if (!await up(`http://127.0.0.1:${PORT}/`)) throw new Error('vite non parte');
  const B = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

  // 1) pagine del menu
  {
    const { ctx, p } = await open(B);
    for (const step of ['menu', 'mode', 'match', 'options']){
      if (!want(step)) continue;
      await p.evaluate(s => { const L = __natpfTennis.natpfUi.lobby; if (s === 'match'){ L.setMode?.('cpu'); } L.go(s); }, step);
      await shot(p, step);
    }
    // colori calcolati (per i controlli di contrasto delle proposte)
    await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('match'));
    await p.waitForTimeout(600);
    const colori = await p.evaluate(() => {
      const out = {};
      const q = (k, sel) => { const e = document.querySelector(sel); if (!e) return; const c = getComputedStyle(e); out[k] = { color: c.color, bg: c.backgroundColor, font: c.fontFamily.split(',')[0], size: c.fontSize, weight: c.fontWeight }; };
      q('titolo', '[data-page="match"] h1, [data-page="match"] h2'); q('tessera', '[data-page="match"] .lobby-tile'); q('gioca', '[data-page="match"] .lobby-cta, [data-page="match"] [data-natpf-play], #natpf-play');
      q('body', 'body');
      out.fonts = [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family} ${f.weight}`).slice(0, 20);
      return out;
    });
    fs.writeFileSync(path.join(OUT, 'colori.json'), JSON.stringify(colori, null, 1));
    // pausa e telefono sopra il menu
    if (want('guida')){
      await p.evaluate(() => { const U = __natpfTennis.natpfUi; U.lobby.go('menu'); U.training.start({}); U.pause?.open?.() ?? U.pause?.toggle?.(); });
      await shot(p, 'guida');
      await p.evaluate(() => { const U = __natpfTennis.natpfUi; U.pause?.close?.(); document.getElementById('natpf-pause')?.classList.add('hidden'); U.training.stop({ completed: false, silent: true }); });
    }
    if (want('telefono')){
      await p.evaluate(() => document.getElementById('natpf-phone-modal')?.classList.remove('hidden'));
      await shot(p, 'telefono');
      await p.evaluate(() => document.getElementById('natpf-phone-modal')?.classList.add('hidden'));
    }
    await ctx.close();
  }
  // 2) Pronto a 1024x600
  if (want('match-1024')){
    const { ctx, p } = await open(B, { w: 1024, h: 600 });
    await p.evaluate(() => { const L = __natpfTennis.natpfUi.lobby; L.setMode?.('cpu'); L.go('match'); });
    await shot(p, 'match-1024');
    await ctx.close();
  }
  // 3) partita: scambio simulato fermato a metà (HUD, tabellone, segnale del momento giusto)
  if (want('partita') || want('fine')){
    const { ctx, p } = await open(B);
    await p.evaluate(() => {
      const E = __natpfTennis, ui = E.natpfUi;
      ui.events.nickname = 'Ada'; E.hud.hideTitleModal?.(); ui.lobby.visible = false;
      ui.testInput = true; ui.selectController('mouse', { open: false });
      E.autoPlayMode = false; E.userHasInteracted = true; E.isMultiplayer = false;
      E._applyDifficultyTuning('evento'); E.matchConfig.difficulty = 'evento';
      E.natpfFair = false; E.setViewMode('third'); E.startNewMatch({ showStartBanner: false });
      let s = 12345; const rnd = () => ((s = (s*16807) % 2147483647) / 2147483647), gauss = () => Math.sqrt(-2*Math.log(rnd() || 1e-9))*Math.cos(2*Math.PI*rnd());
      let intent = null, serveAt = null; const step = E._stepPhysics.bind(E);
      E._stepPhysics = dt => {
        if (E.phase === 'SERVE_STANCE'){ intent = null; if (E.score.server === 'player' && E.phaseTimer > .6){ E._handleUserTossInput({}); serveAt = E.elapsedTime + .55 + gauss()*.05; } }
        if (E.phase === 'SERVE_TOSS' && E.score.server === 'player' && serveAt != null && E.elapsedTime >= serveAt){ serveAt = null; E._handleUserSwingInput({ source: 'audit', speed: 1.25 + gauss()*.1, dirX: gauss()*.3 }); }
        if (E.phase === 'RALLY' && E.ball.inPlay){
          if (E.ball.lastHitter === 'player') intent = null;
          else if (E.ball.vel.z > .5 && E.ball.pos.z > -6){
            if (!intent) intent = { error: gauss()*.09, sent: false };
            const r = E.ball.pos.z - E.player.pos.z, tti = (-.45 - r)/Math.max(.5, E.ball.vel.z - E.player.vel.z);
            if (!intent.sent && tti <= -intent.error){ intent.sent = true; E._handleUserSwingInput({ source: 'audit', shotType: 'topspin', speed: 1.22 + gauss()*.12, dirX: Math.max(-1, Math.min(1, gauss()*.5)) }); }
          }
        }
        step(dt);
      };
      E.__upd = E.update.bind(E); E.update = () => {};
    });
    if (want('partita')){
      await p.evaluate(() => { const E = __natpfTennis, b = E.ball; let k = 0;
        for (; k < 40000; k++){ E.__upd(1/60); if (E.score && (E.score.playerPoints + E.score.opponentPoints) >= 2 && E.phase === 'RALLY' && b.inPlay && b.rallyStrokeCount >= 2 && b.vel.z > 2 && b.pos.z > 2.5 && b.pos.z < 6 && b.pos.y > .7 && b.pos.y < 2.2) break; }
        for (let i = 0; i < 3; i++) E.__upd(1/60);
        E._snapCameraImmediate?.(); E.render(); });
      await shot(p, 'partita');
    }
    if (want('fine')){
      // si gioca fino alla fine (giocatore simulato), poi la card di fine partita
      await p.evaluate(() => { const E = __natpfTennis; for (let k = 0; k < 400000 && E.phase !== 'MATCH_OVER' && !E.matchOver; k++) E.__upd(1/60); E.update = E.__upd; });
      await p.waitForTimeout(4000);
      await shot(p, 'fine');
    }
    await ctx.close();
  }
  await B.close();
} finally {
  fs.writeFileSync(path.join(OUT, 'errori.txt'), [...new Set(errors)].join('\n'));
  console.log(errors.length ? `errori nella pagina: ${new Set(errors).size}` : 'nessun errore nella pagina');
  srv.kill();
}
