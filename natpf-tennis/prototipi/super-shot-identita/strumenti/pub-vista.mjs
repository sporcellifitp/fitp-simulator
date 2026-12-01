import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright/index.js');
const [,, out] = process.argv;
const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' }, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const err = [];
for (const [w, h, n] of [[1600, 800, 'basso'], [1000, 900, 'stretto'], [420, 860, 'tel']]){
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', e => err.push(e.message));
  await page.goto('http://127.0.0.1:8772/#e', { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('#carica').classList.contains('via'), null, { timeout: 120000 });
  await page.waitForTimeout(1200);
  const m = await page.evaluate(() => { const w = document.querySelector('#tv-wrap').getBoundingClientRect(), t = document.querySelector('#tv').getBoundingClientRect(); return { wrap: [w.width, w.height].map(Math.round), tv: [t.left - w.left, t.top - w.top, t.width, t.height].map(Math.round), sw: document.documentElement.scrollWidth }; });
  console.log(n, JSON.stringify(m));
  await page.screenshot({ path: `${out}/vista-${n}.png` });
}
console.log(err.join('\n') || 'nessun errore'); await browser.close();
