// B85.11 · foto del prototipo del Campo base: due stili × fiera e casa, 1280x720 e 1024x600. Uso: node campo-base.mjs <uscita>
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/playwright/')('/opt/node22/lib/node_modules/playwright');
const [OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const GAME = '/home/user/foro-italico-world/natpf-tennis', PORT = 3802;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ok = u => new Promise(r => http.get(u, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false)));
const vite = spawn(process.execPath, [GAME + '/node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env: { ...process.env, DISABLE_HMR: 'true' }, stdio: 'ignore' });
const out = [];
try {
let su = false; for (let i = 0; i < 120 && !su; i++){ su = await ok(`http://127.0.0.1:${PORT}/`); if (!su) await sleep(500); }
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const casi = (process.env.CASI || 'a-torino-2026,b-torino-2026,a-generico,b-generico').split(',');
for (const caso of casi){
  const [stile, ...ed] = caso.split('-'), edz = ed.join('-');
  for (const [w, h] of (process.env.SOLO_HD ? [[1280, 720]] : [[1280, 720], [1024, 600]])){
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await ctx.addInitScript(() => { try { Element.prototype.requestFullscreen = function(){ return Promise.resolve(); }; } catch {} try { localStorage.setItem('natpf-tennis.personaggio3d', 'aura'); } catch {} });
    const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
    await p.goto(`http://127.0.0.1:${PORT}/?intro=0&edizione=${edz}&menu=nuovo-${stile}`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.__natpfTennis?.natpfCampoBase && window.__natpfTennis.player?.natpfLimbs, null, { timeout: 240000 }).catch(() => err.push('campo base non partito'));
    await p.evaluate(() => { const ui = __natpfTennis.natpfUi; ui.onboarding?.close?.(); document.getElementById('natpf-onboarding')?.classList.add('hidden'); });
    await p.waitForFunction(() => __natpfTennis.player?.natpfMascot3dOn && __natpfTennis.opponent?.natpfMascot3dOn, null, { timeout: 60000 }).catch(() => err.push('modelli non montati'));
    await p.evaluate(() => __natpfTennis.natpfCampoBase?.dipingi());
    await p.waitForTimeout(2500);
    const f = `${OUT}/campo-base-${stile}-${edz}-${w}x${h}.jpg`;
    await p.screenshot({ path: f, type: 'jpeg', quality: 86 });
    const sc = await p.evaluate(() => { const d = document.documentElement; return { scroll: d.scrollWidth > d.clientWidth || d.scrollHeight > d.clientHeight }; });
    out.push({ caso, w, h, f, errori: err, ...sc });
    await ctx.close();
  }
}
console.log(JSON.stringify(out, null, 1));
await b.close();
} finally { vite.kill(); }
