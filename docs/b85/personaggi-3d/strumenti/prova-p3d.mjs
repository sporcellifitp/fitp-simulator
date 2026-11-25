// B85.4 · prova dei personaggi 3D nel gioco vero (codice del ramo, voce spenta ?personaggi3d=): partita a 1280x720
// (SwiftShader), gioco automatico in tempo reale, a intervalli si ferma e si fotografano i due attori da vicino.
// Uso: node prova-p3d.mjs <nomi separati da virgola> <cartella-uscita> [edizione] [giri]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/playwright/')('/opt/node22/lib/node_modules/playwright');
const [NOMI, OUT, ED = 'torino-2026', GIRI = '3'] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const GAME = '/home/user/foro-italico-world/natpf-tennis', PORT = 3799;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ok = u => new Promise(r => http.get(u, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false)));
const vite = spawn(process.execPath, [GAME + '/node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env: { ...process.env, DISABLE_HMR: 'true' }, stdio: 'ignore' });
try {
let su = false; for (let i = 0; i < 120 && !su; i++){ su = await ok(`http://127.0.0.1:${PORT}/`); if (!su) await sleep(500); }
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
if (process.env.DOPPIO === '1') await ctx.addInitScript(() => { window.__doppio = true; });
await ctx.addInitScript(() => { try { Element.prototype.requestFullscreen = function(){ return Promise.resolve(); }; } catch {} let s = 42; Math.random = () => ((s = (s*16807) % 2147483647)/2147483647); });
const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (/mascotte|personagg/i.test(m.text())) err.push(m.text()); });
await p.goto(`http://127.0.0.1:${PORT}/?intro=0&edizione=${ED}&personaggi3d=${NOMI}`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__natpfTennis?.natpfUi?.lobby && window.__natpfTennis.player?.natpfLimbs, null, { timeout: 240000 });
await p.waitForTimeout(2500);
await p.evaluate(() => {
  const E = __natpfTennis, ui = E.natpfUi; ui.onboarding?.close?.(); document.getElementById('natpf-onboarding')?.classList.add('hidden');
  ui.events.nickname = 'Ada'; E.hud.hideTitleModal?.(); ui.lobby.visible = false; ui.testInput = true; ui.selectController('mouse', { open: false });
  E.autoPlayMode = false; E.userHasInteracted = true; E.isMultiplayer = false; E._applyDifficultyTuning('evento'); E.matchConfig.difficulty = 'evento';
  if (window.__doppio){ ui.lobby.mode = 'cpu'; ui.lobby.setFormat?.('doubles'); E.setMatchFormat?.('doubles'); }
  E.natpfFair = false; E.setViewMode('third'); E.startNewMatch({ showStartBanner: false });
});
await p.waitForTimeout(5000);
const out = { stato: await p.evaluate(() => { const E = __natpfTennis; return ['player', 'opponent'].map(k => ({ k, p3d: E[k].natpfPersona3d, on: E[k].natpfMascot3dOn, scala: E[k].natpfMascot3d?.scale, u: E[k].natpfMascot3d?.u })); }) };
out.doppio = await p.evaluate(() => { const E = __natpfTennis; return ['playerPartner', 'opponentPartner'].map(k => ({ k, p3d: E[k]?.natpfPersona3d, on: E[k]?.natpfMascot3dOn, vis: E[k]?.root?.visible })); });
out.misura = await p.evaluate(() => { const E = __natpfTennis, R = E.renderer; E.render(); return { chiamate: R.info.render.calls, triangoli: R.info.render.triangles }; });
await p.evaluate(() => { const E = __natpfTennis; E.autoPlayMode = true; });
for (let g = 0; g < +GIRI; g++){
  await p.waitForTimeout(2600 + g*700);
  await p.screenshot({ path: `${OUT}/campo-${g}.jpg`, type: 'jpeg', quality: 85 });
  await p.evaluate(() => { const E = __natpfTennis; E.__upd = E.__upd || E.update.bind(E); E.update = () => {}; });
  for (const [nome, chi] of [['avversario', 'opponent'], ['giocatore', 'player']]){
    await p.evaluate(chi => { const E = __natpfTennis, a = E[chi], c = E.camera;
      a.root.updateMatrixWorld(true); const e = a.root.matrixWorld.elements; const x = e[12], y = e[13], z = e[14]; const fz = e[10] >= 0 ? 1 : -1;
      c.position.set(x + 1.1, y + 1.2, z + fz*3.0); c.lookAt(x, y + 0.95, z); c.fov = 40; c.updateProjectionMatrix(); E.renderer.render(E.scene, c); }, chi);
    await p.screenshot({ path: `${OUT}/${nome}-${g}.jpg`, type: 'jpeg', quality: 88 });
  }
  await p.evaluate(() => { const E = __natpfTennis; E.update = E.__upd; });
}
out.errori = err; console.log(JSON.stringify(out));
await b.close();
} finally { vite.kill(); }
