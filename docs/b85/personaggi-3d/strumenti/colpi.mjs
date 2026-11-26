// B85.4 · fotogrammi dei colpi del giocatore da vicino (gioco automatico a passi fissi): per vedere impugnatura, verso e
// movimenti dei personaggi 3D accanto al tennista di oggi. Uso: node colpi.mjs <personaggi3d|nessuno> <uscita> [chi]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/playwright/')('/opt/node22/lib/node_modules/playwright');
const [NOMI, OUT, CHI = 'player'] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const GAME = '/home/user/foro-italico-world/natpf-tennis', PORT = 3800;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ok = u => new Promise(r => http.get(u, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false)));
const vite = spawn(process.execPath, [GAME + '/node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env: { ...process.env, DISABLE_HMR: 'true' }, stdio: 'ignore' });
try {
let su = false; for (let i = 0; i < 120 && !su; i++){ su = await ok(`http://127.0.0.1:${PORT}/`); if (!su) await sleep(500); }
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 640, height: 640 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => { try { Element.prototype.requestFullscreen = function(){ return Promise.resolve(); }; } catch {} let s = 7; Math.random = () => ((s = (s*16807) % 2147483647)/2147483647); });
const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
await p.goto(`http://127.0.0.1:${PORT}/?intro=0&edizione=torino-2026&personaggi3d=${NOMI}`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__natpfTennis?.natpfUi?.lobby && window.__natpfTennis.player?.natpfLimbs, null, { timeout: 240000 });
await p.waitForTimeout(2500);
await p.evaluate(() => {
  const E = __natpfTennis, ui = E.natpfUi; ui.onboarding?.close?.(); document.getElementById('natpf-onboarding')?.classList.add('hidden');
  ui.events.nickname = 'Ada'; E.hud.hideTitleModal?.(); ui.lobby.visible = false; ui.testInput = true; ui.selectController('mouse', { open: false });
  E.autoPlayMode = false; E.userHasInteracted = true; E.isMultiplayer = false; E._applyDifficultyTuning('evento'); E.matchConfig.difficulty = 'evento';
  E.natpfFair = false; E.setViewMode('third'); E.startNewMatch({ showStartBanner: false });
  document.querySelectorAll('#natpf-hud, .natpf-hud, #hud, .hud').forEach(e => e.style.visibility = 'hidden');
});
await p.waitForTimeout(5000);
await p.evaluate(() => { const E = __natpfTennis; E.__upd = E.update.bind(E); E.update = () => {}; E.__render = E.render.bind(E); E.render = () => {}; E.autoPlayMode = true; });
const shot = async () => p.evaluate(chi => { const E = __natpfTennis, a = E[chi], c = E.camera;
  E.__render();   // il lavoro di prima del disegno (personaggi 3D sulle ossa) sta nel disegno del gioco
  a.root.updateMatrixWorld(true); const e = a.root.matrixWorld.elements; const x = e[12], z = e[14];
  const f = a.sideSign > 0 ? -1 : 1;
  c.position.set(x + 1.9, 1.45, z + f*3.0); c.lookAt(x, 1.05, z); c.fov = 42; c.aspect = 1; c.updateProjectionMatrix(); E.renderer.render(E.scene, c);
  return { tipo: a.swingType, t: +(a.swingTimer || 0).toFixed(2) }; }, CHI);
let n = 0; const info = [];
for (let colpo = 0; colpo < 4; colpo++){
  // avanti fino all'inizio di un colpo
  const ok = await p.evaluate(chi => { const E = __natpfTennis; let prima = E[chi].swingTimer || 0;
    for (let k = 0; k < 2400; k++){ E.__upd(1/60); const s = E[chi].swingTimer || 0; if (s > 0 && prima <= 0) return true; prima = s; } return false; }, CHI);
  if (!ok) break;
  for (let i = 0; i < 12; i++){
    info.push(await shot()); await p.screenshot({ path: `${OUT}/c${colpo}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); n++;
    await p.evaluate(() => { const E = __natpfTennis; E.__upd(1/60); E.__upd(1/60); });
  }
}
console.log(JSON.stringify({ n, info, err }));
await b.close();
} finally { vite.kill(); }
