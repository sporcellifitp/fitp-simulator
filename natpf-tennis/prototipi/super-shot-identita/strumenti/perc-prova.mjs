// Percorso: node perc-prova.mjs <dir> <out> → scatti di ogni passo del percorso e della partita, errori della console
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright/index.js');
const [,, dir = 'a', out = '.', passi = 'avvio,collega,menu,personaggio,pronti,partita,pausa,fine,indue,sfida,allenamento,minigiochi,spogliatoio,classifiche,opzioni'] = process.argv;
const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' }, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 2300, height: 1220 } });
const err = []; page.on('pageerror', e => err.push('[pageerror] ' + e.message)); page.on('console', m => { if (m.type() === 'error') err.push('[console] ' + m.text()); });
await page.goto(`http://127.0.0.1:8770/prototipi/super-shot-percorso/#${dir}-avvio`, { waitUntil: 'load' });
await page.waitForFunction(() => document.querySelector('#carica')?.classList.contains('via'), null, { timeout: 120000 });
await page.waitForTimeout(1500);
const foto = async n => { await page.locator('#tv').screenshot({ path: `${out}/${dir}-${n}.png` }); };
for (const p of passi.split(',')){
  if (p === 'partita'){
    await page.evaluate(() => { window.__ssp.auto = true; window.__ssp.vai('pronti'); });
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.__ssp.azione('inizia'));
    await page.waitForTimeout(6500); await foto('partita');
    continue;
  }
  if (p === 'pausa'){ await page.evaluate(() => window.__ssp.azione('pausa')); await page.waitForTimeout(900); await foto('pausa'); await page.evaluate(() => window.__ssp.azione('riprendi')); continue; }
  if (p === 'fine'){
    await page.waitForFunction(() => window.__ssp.S().schermata === 'fine', null, { timeout: 180000 }).catch(() => err.push('fine non raggiunta'));
    await page.waitForTimeout(1500); await foto('fine'); await page.evaluate(() => { window.__ssp.auto = false; }); continue;
  }
  if (p === 'collega'){ await page.evaluate(() => window.__ssp.vai('collega')); await page.waitForTimeout(2600); await foto('collega'); await page.locator('#phone').screenshot({ path: `${out}/${dir}-telefono.png` }); continue; }
  await page.evaluate(n => window.__ssp.vai(n), p); await page.waitForTimeout(p === 'avvio' ? 1200 : 1600); await foto(p);
}
console.log(err.join('\n') || 'nessun errore');
await browser.close();
