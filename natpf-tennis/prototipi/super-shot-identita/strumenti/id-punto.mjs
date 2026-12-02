import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright/index.js');
const [,, id, x, y] = process.argv;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1952, height: 1300 } });
await page.goto(`http://127.0.0.1:8770/super-shot-identita/#${id}`); await page.waitForFunction(() => document.querySelector('#carica').classList.contains('via'), null, { timeout: 120000 });
await page.evaluate(() => { const tv = document.querySelector('#tv'); tv.style.transform = 'none'; const w = document.querySelector('#tv-wrap'); w.style.maxHeight = 'none'; w.style.width = '1920px'; w.style.height = '1080px'; w.style.aspectRatio = 'auto'; });
await page.waitForTimeout(500);
console.log(await page.evaluate(([x, y]) => { const r = document.querySelector('#tv').getBoundingClientRect(); return document.elementsFromPoint(r.left + +x, r.top + +y).map(e => e.tagName + '.' + e.className + '#' + e.id).join(' > '); }, [x, y]));
await browser.close();
