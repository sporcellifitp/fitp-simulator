// B85 · prova dei personaggi 3D veri nella scena vera del gioco (vite, edizione fiera con «Lob & Drop», partita 1280x720).
// I due modelli della prova prendono il posto dei file delle mascotte (instradamento di Playwright: nessun file del
// repository viene scritto). Uso: node scena3d.mjs <glb-player> <glb-avversario> <cartella-uscita> [scala]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/playwright/')('/opt/node22/lib/node_modules/playwright');
const [GLB_P, GLB_O, OUT, SCALA = '1.06'] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const GAME = '/home/user/foro-italico-world/natpf-tennis', PORT = 3798;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ok = u => new Promise(r => http.get(u, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false)));
const vite = spawn(process.execPath, [GAME + '/node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env: { ...process.env, DISABLE_HMR: 'true' }, stdio: 'ignore' });
try {
let su = false; for (let i = 0; i < 120 && !su; i++){ su = await ok(`http://127.0.0.1:${PORT}/`); if (!su) await sleep(500); }
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => { try { Element.prototype.requestFullscreen = function(){ return Promise.resolve(); }; } catch {} let s = 42; Math.random = () => ((s = (s*16807) % 2147483647)/2147483647); });
await ctx.route('**/media/mascotte-drop.glb', r => r.fulfill({ body: fs.readFileSync(GLB_P), contentType: 'model/gltf-binary' }));
await ctx.route('**/media/mascotte-lob.glb', r => r.fulfill({ body: fs.readFileSync(GLB_O), contentType: 'model/gltf-binary' }));
// persona alta ~1,8 m invece di un pupazzo alto 1: scala in campo e forma della testa (per la racchetta) da persona
const TESTA = `export const MASCOT_HEAD_SHAPE = Object.freeze({ drop: [{ rx: 0.11, ry: 0.13, rz: 0.12, cx: 0, cy: 0.12, cz: 0.01 }], lob: [{ rx: 0.11, ry: 0.13, rz: 0.12, cx: 0, cy: 0.12, cz: 0.01 }] });\n`;
if (process.env.SENZA_MOD !== '1') await ctx.route('**/natpf_mascot_rig.js*', async r => { const res = await r.fetch(); let t = await res.text();
  t = t.replace(/export const MASCOT_SCALE = [\d.]+;/, `export const MASCOT_SCALE = ${SCALA};`).replace(/export const ARM_MAX_STRETCH = [\d.]+;/, 'export const ARM_MAX_STRETCH = 1.04;').replace(/export const FREE_HAND_REST = Object\.freeze\(\[[^\]]*\]\);/, 'export const FREE_HAND_REST = Object.freeze([0.24, 0.84, 0.06]);').replace(/export const MASCOT_HEAD_SHAPE = Object\.freeze\(\{[\s\S]*?\n\}\);\n/, TESTA);
  r.fulfill({ response: res, body: t }); });
const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (/mascotte/.test(m.text())) err.push(m.text()); });
await p.goto(`http://127.0.0.1:${PORT}/?intro=0&edizione=torino-2026&personaggi=lobdrop`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__natpfTennis?.natpfUi?.lobby && window.__natpfTennis.player?.natpfLimbs, null, { timeout: 240000 });
await p.waitForTimeout(2500);
await p.evaluate(() => {
  const E = __natpfTennis, ui = E.natpfUi; ui.onboarding?.close?.(); document.getElementById('natpf-onboarding')?.classList.add('hidden');
  ui.events.nickname = 'Ada'; E.hud.hideTitleModal?.(); ui.lobby.visible = false; ui.testInput = true; ui.selectController('mouse', { open: false });
  E.autoPlayMode = false; E.userHasInteracted = true; E.isMultiplayer = false; E._applyDifficultyTuning('evento'); E.matchConfig.difficulty = 'evento';
  E.natpfFair = false; E.setViewMode('third'); E.startNewMatch({ showStartBanner: false });
});
await p.waitForTimeout(4000);   // i modelli arrivano
const stato = await p.evaluate(async () => { const E = __natpfTennis; E.__upd = E.update.bind(E); E.update = () => {};
  for (let k = 0; k < 240; k++) E.__upd(1/60); E._snapCameraImmediate?.();
  let m3d = 0; E.scene.traverse(o => { if (o.userData?.natpfMascot3d && o.isSkinnedMesh) m3d++; }); return { mesh3d: m3d }; });
const misura = () => p.evaluate(() => { const E = __natpfTennis, R = E.renderer; E.render(); return { chiamate: R.info.render.calls, triangoli: R.info.render.triangles }; });
const out = { stato, partita: await misura() };
await p.screenshot({ path: OUT + '/partita.jpg', type: 'jpeg', quality: 85 });
// gioco che va avanti: qualche scambio con il gioco automatico
out.attori = await p.evaluate(() => { const E = __natpfTennis; const c = a => { let tri = 0, m = 0; a.root.traverse(o => { if (o.isMesh && o.visible){ m++; const g = o.geometry; tri += (g.index ? g.index.count : g.attributes.position.count)/3; } }); return { mesh: m, triangoli: Math.round(tri) }; }; return { player: c(E.player), opponent: c(E.opponent) }; });
out.senzaAttori = await p.evaluate(() => { const E = __natpfTennis, R = E.renderer; E.player.root.visible = false; E.opponent.root.visible = false; E.render(); const r = { chiamate: R.info.render.calls, triangoli: R.info.render.triangles }; E.player.root.visible = true; E.opponent.root.visible = true; return r; });
await p.evaluate(() => { const E = __natpfTennis; E.update = E.__upd; E.autoPlayMode = true; });
for (let i = 0; i < 4; i++){ await p.waitForTimeout(2500); await p.screenshot({ path: `${OUT}/azione-${i}.jpg`, type: 'jpeg', quality: 85 }); }
await p.evaluate(() => { const E = __natpfTennis; E.update = () => {}; });
// primi piani: camera vicina a ciascun attore (davanti, all'altezza del petto)
for (const [nome, chi] of [['primo-piano-avversario', 'opponent'], ['primo-piano-giocatore', 'player']]){
  await p.evaluate(async chi => { const E = __natpfTennis, a = E[chi], c = E.camera; const THREE = await import('/node_modules/.vite/deps/three.js').catch(() => null);
    a.root.updateMatrixWorld(true); const e = a.root.matrixWorld.elements; const x = e[12], y = e[13], z = e[14];
    const fz = e[10] >= 0 ? 1 : -1;   // verso in cui guarda (asse z della radice)
    E.__camSave = E.__camSave || { p: c.position.clone(), q: c.quaternion.clone(), f: c.fov };
    c.position.set(x + 0.9, y + 1.45, z + fz*2.6); c.lookAt(x, y + 1.15, z); c.fov = 40; c.updateProjectionMatrix(); E.renderer.render(E.scene, c); }, chi);
  await p.screenshot({ path: `${OUT}/${nome}.jpg`, type: 'jpeg', quality: 88 });
}
out.errori = err; console.log(JSON.stringify(out, null, 1));
await b.close();
} finally { vite.kill(); }
