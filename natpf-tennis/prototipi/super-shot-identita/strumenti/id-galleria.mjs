// Fotografa le direzioni per la galleria: node id-galleria.mjs a,b,c [outdir] [attesa]
// Salva <outdir>/<id>.png a 1920x1080 (TV intera) e stampa gli errori della console.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright/index.js');
const [,, ids = 'a', out = '.', attesa = '3000'] = process.argv;
const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' }, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1952, height: 1300 } });
const err = []; page.on('pageerror', e => err.push('[pageerror] ' + e.message)); page.on('console', m => { if (m.type() === 'error') err.push('[console] ' + m.text()); });
for (const id of ids.split(',')){
  await page.goto(`http://127.0.0.1:8770/super-shot-identita/?foto#${id}`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('#carica').classList.contains('via'), null, { timeout: 120000 }).catch(() => err.push(`[${id}] carica non finita`));
  await page.waitForTimeout(+attesa);
  // la TV va fotografata a scala 1: si toglie la trasformazione per lo scatto
  await page.locator('#tv').screenshot({ path: `${out}/${id}.png` });
  const scheda = page.locator('#scheda'); await scheda.scrollIntoViewIfNeeded(); await scheda.screenshot({ path: `${out}/${id}-scheda.png` });
  console.log(id, 'ok');
}
console.log(err.join('\n') || 'nessun errore');
await browser.close();
