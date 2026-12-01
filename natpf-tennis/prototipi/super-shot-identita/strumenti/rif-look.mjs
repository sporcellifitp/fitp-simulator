import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright/index.js');
const [,, out] = process.argv;
const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } });
const err = [];
for (const [w, sch, n] of [[1400, 'light', 'desk'], [400, 'dark', 'tel']]){
  const page = await browser.newPage({ viewport: { width: w, height: 900 }, colorScheme: sch });
  page.on('pageerror', e => err.push(e.message)); page.on('console', m => m.type() === 'error' && err.push(m.text()));
  await page.goto('http://127.0.0.1:8771/', { waitUntil: 'networkidle' });
  console.log(n, 'scrollWidth', await page.evaluate(() => document.documentElement.scrollWidth), 'h', await page.evaluate(() => document.body.scrollHeight));
  await page.screenshot({ path: `${out}/rif-${n}.png`, fullPage: false });
  if (n === 'desk'){ await page.evaluate(() => document.querySelector('#f-cat').scrollIntoView()); await page.waitForTimeout(800); await page.screenshot({ path: `${out}/rif-${n}-2.png` }); }
}
console.log(err.join('\n') || 'nessun errore');
await browser.close();
