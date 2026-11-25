// B85.8–B85.9 · prova nel browser: pagina «Pronto per la partita» con «Personaggi 3D» e il nastro dei ritratti (clic come con il
// mouse), poi partita con i personaggi scelti e un colpo super per l'aura. Uso: node scelta3d.mjs <uscita>
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/playwright/')('/opt/node22/lib/node_modules/playwright');
const [OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const GAME = '/home/user/foro-italico-world/natpf-tennis', PORT = 3801;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ok = u => new Promise(r => http.get(u, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false)));
const vite = spawn(process.execPath, [GAME + '/node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env: { ...process.env, DISABLE_HMR: 'true' }, stdio: 'ignore' });
const out = { check: [] }; const check = (n, v, d = '') => out.check.push(`${v ? 'OK' : 'NO'} ${n} ${d}`);
try {
let su = false; for (let i = 0; i < 120 && !su; i++){ su = await ok(`http://127.0.0.1:${PORT}/`); if (!su) await sleep(500); }
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => { try { Element.prototype.requestFullscreen = function(){ return Promise.resolve(); }; } catch {} });
const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
await p.goto(`http://127.0.0.1:${PORT}/?intro=0&edizione=torino-2026`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__natpfTennis?.natpfUi?.lobby && window.__natpfTennis.player?.natpfLimbs, null, { timeout: 240000 });
await p.waitForTimeout(2500);
await p.evaluate(() => { const ui = __natpfTennis.natpfUi; ui.onboarding?.close?.(); document.getElementById('natpf-onboarding')?.classList.add('hidden'); ui.events.nickname = 'Ada'; ui.lobby.go('match'); });
await p.waitForTimeout(800);
const btn = p.locator('[data-match-cast="persone3d"]');
check('voce «Personaggi 3D» visibile', await btn.isVisible());
await btn.click(); await p.waitForTimeout(600);
check('nastro dei ritratti visibile', await p.locator('#match-char3d-row').isVisible());
check('11 schede', (await p.locator('[data-personaggio3d]').count()) === 11);
await p.screenshot({ path: OUT + '/scelta-1.jpg', type: 'jpeg', quality: 85 });
await p.locator('[data-personaggio3d="aura"]').click(); await p.waitForTimeout(600);
const vs = await p.locator('#char3d-vs').textContent();
check('scelta Aura', /Aura/.test(vs), vs);
await p.screenshot({ path: OUT + '/scelta-2.jpg', type: 'jpeg', quality: 85 });
// partita
await p.evaluate(() => {
  const E = __natpfTennis, ui = E.natpfUi; E.hud.hideTitleModal?.(); ui.lobby.visible = false; ui.testInput = true; ui.selectController('mouse', { open: false });
  E.autoPlayMode = false; E.userHasInteracted = true; E.isMultiplayer = false; E._applyDifficultyTuning('evento'); E.matchConfig.difficulty = 'evento';
  E.natpfFair = false; E.setViewMode('third'); E.startNewMatch({ showStartBanner: false });
});
await p.waitForTimeout(5000);
const st = await p.evaluate(() => { const E = __natpfTennis; return ['player', 'opponent'].map(k => ({ k, p3d: E[k].natpfPersona3d, on: E[k].natpfMascot3dOn })); });
check('in campo Aura contro un altro personaggio', st[0].p3d === 'aura' && st[0].on && st[1].on && st[1].p3d !== 'aura', JSON.stringify(st));
// colpo super: si forza l'aura sul giocatore come farebbe un colpo super (palla veloce verso l'avversario)
await p.evaluate(() => { const E = __natpfTennis; E.autoPlayMode = true; });
let auraVista = false;
for (let i = 0; i < 40 && !auraVista; i++){
  await p.waitForTimeout(500);
  auraVista = await p.evaluate(() => { const A = __natpfTennis.natpfAura; return !!A && Object.keys(A.t || {}).length > 0; });
}
if (!auraVista){ await p.evaluate(() => { const E = __natpfTennis; E.ball.natpfSuper = { forzato: true }; E.ball.vel.set(0, 2, -40); E.ball.inPlay = true; }); await p.waitForTimeout(150); auraVista = await p.evaluate(() => Object.keys(__natpfTennis.natpfAura?.t || {}).length > 0); }
check('aura accesa in un colpo forte', auraVista);
await p.screenshot({ path: OUT + '/aura-campo.jpg', type: 'jpeg', quality: 85 });
// primo piano dell'aura
await p.evaluate(() => { const E = __natpfTennis; E.__upd = E.update.bind(E); E.update = () => {}; const k = Object.keys(E.natpfAura.t)[0] || 'player'; E.natpfAura.t[k] = 0.4; const a = E[k], c = E.camera; a.root.updateMatrixWorld(true); const e = a.root.matrixWorld.elements; const f = a.sideSign > 0 ? -1 : 1; c.position.set(e[12] + 1.6, 1.5, e[14] + f*3.4); c.lookAt(e[12], 1.0, e[14]); c.fov = 42; c.updateProjectionMatrix(); });
await p.waitForTimeout(600);
await p.screenshot({ path: OUT + '/aura-vicino.jpg', type: 'jpeg', quality: 85 });
out.errori = err; console.log(JSON.stringify(out, null, 1));
await b.close();
} finally { vite.kill(); }
