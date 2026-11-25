import { createRequire } from 'node:module'; import { avvia } from './server.mjs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/playwright/')('/opt/node22/lib/node_modules/playwright');
const srv = await avvia(4391);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }).catch(async () => chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }));
const out = {};
for (const d of ['d1', 'd2', 'd3']) for (const extra of ['', '&contorno=0', '&n=1', '&n=1&contorno=0']){
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const err = []; p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
  await p.goto(`http://127.0.0.1:4391/banco.html?d=${d}${extra}`); await p.waitForFunction(() => window.__pronto, null, { timeout: 120000 }).catch(() => {});
  const s = await p.evaluate(() => window.__stat); out[d + extra] = { ...s, err };
  if (extra === '') await p.screenshot({ path: `${process.cwd()}/banco-${d}.jpg`, type: 'jpeg', quality: 80 });
  console.log(d + extra, JSON.stringify(s), err.length ? err : ''); await p.close();
}
await b.close(); srv.close();
