import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright/index.js');
const [,, out] = process.argv;
const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } });
const err = [];
for (const [w, sch, n] of [[1400, 'light', 'desk'], [400, 'dark', 'tel']]){
  const page = await browser.newPage({ viewport: { width: w, height: 1000 }, colorScheme: sch });
  page.on('pageerror', e => err.push(e.message));
  await page.goto('http://127.0.0.1:8772/', { waitUntil: 'networkidle' }); await page.waitForTimeout(800);
  console.log(n, 'scrollWidth', await page.evaluate(() => document.documentElement.scrollWidth), 'carte', await page.evaluate(() => document.querySelectorAll('.carta img').length));
  await page.screenshot({ path: `${out}/gal-${n}.png` });
}
console.log(err.join('\n') || 'nessun errore'); await browser.close();
