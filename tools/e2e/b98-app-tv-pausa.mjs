// B98 TV.3b · prova nel browser della pausa in partita dal telefono nell'app (ponte finto come in b98-app-tv.mjs): dal
// telefono (con i tocchi) menu → partita con OK; in partita «Pausa» apre la pausa sulla TV e il telefono diventa il
// telecomando; Indietro riprende e il telefono torna racchetta con «Pausa». Uso: build generica servita su :8771, poi
// node tools/e2e/b98-app-tv-pausa.mjs <cartella per le schermate>.
import { createRequire } from 'module'; const require = createRequire('/opt/');
const { chromium } = require('playwright');
const OUT = process.argv[2] || '.';
const b = await chromium.launch();
const ctx = await b.newContext();
await ctx.addInitScript(() => {
  const ruolo = location.pathname.includes('racchetta') ? 'tel' : 'tv';
  const bc = new BroadcastChannel('ponte-prova');
  bc.onmessage = e => { if (e.data.da !== ruolo && e.data.t) window.__superShotApp?.(e.data.t); };
  window.SuperShotApp = {
    invia(t){ window.__inviati = (window.__inviati || 0) + 1; bc.postMessage({ da: ruolo, t }); },
    abbina(url){ console.log('ABBINA ' + url); },
  };
});
const tv = await ctx.newPage({ viewport: { width: 1280, height: 720 } });
const errori = [];
let abbina = null;
tv.on('console', m => { const t = m.text(); if (t.startsWith('ABBINA ')) abbina = t.slice(7); });
tv.on('pageerror', e => errori.push('tv: ' + e.message));
await tv.goto('http://127.0.0.1:8771/?app=1&menu=nuovo');
for (let i = 0; i < 40 && !abbina; i++) await tv.waitForTimeout(250);
console.log('abbina:', abbina);
if (!abbina){ await tv.screenshot({ path: OUT + '/tv-senza.png' }); await b.close(); process.exit(1); }
const tel = await ctx.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
tel.on('pageerror', e => errori.push('tel: ' + e.message));
await tel.goto(abbina);
await tel.waitForTimeout(5000);
const stato = await tel.evaluate(() => ({ testo: document.body.innerText.slice(0, 300), inviati: window.__inviati || 0 }));
console.log('telefono:', JSON.stringify(stato));
await tel.screenshot({ path: OUT + '/tel.png' });
await tv.screenshot({ path: OUT + '/tv.png' });
const tvStato = () => tv.evaluate(() => ({ schermo: document.querySelector('[data-schermo]')?.dataset.schermo ?? null,
  pausa: !document.getElementById('natpf-pause')?.classList.contains('hidden'),
  fuoco: (document.activeElement?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30) }));
const telStato = () => tel.evaluate(() => ({ pad: !document.getElementById('tvPad').classList.contains('hidden'), pausa: !document.getElementById('tvPause').classList.contains('hidden'), lock: !document.getElementById('phoneTouchLock').classList.contains('hidden'), testo: document.getElementById('big')?.textContent }));
const premi = async sel => { try { await tel.locator(sel).click({ timeout: 1500 }); return sel; } catch { return '-'; } };
await tel.locator('#enableTouch').click(); await tel.waitForTimeout(1500);
for (let i = 0; i < 14; i++){
  const t = await telStato();
  console.log(i, JSON.stringify(await tvStato()), JSON.stringify(t));
  if (t.pausa) break;
  console.log('  premuto', t.pad ? await premi('#tvPad [data-nav="ok"]') : await premi('#next'));
  await tv.waitForTimeout(1500);
}
await tel.screenshot({ path: OUT + '/tel-partita.png' });
const pr = [];
if (await tel.locator('#tvPause').isVisible()){
  await tel.locator('#tvPause').click(); await tv.waitForTimeout(1200);
  pr.push(['pausa', await tvStato(), await telStato()]);
  await tel.screenshot({ path: OUT + '/tel-pausa.png' }); await tv.screenshot({ path: OUT + '/tv-pausa.png' });
  await premi('#tvPad [data-nav="down"]'); await tv.waitForTimeout(600);
  pr.push(['giù', await tvStato(), await tel.locator('#tvPadMsg').textContent()]);
  await premi('#tvPad [data-nav="back"]'); await tv.waitForTimeout(1500);
  pr.push(['indietro', await tvStato(), await telStato()]);
}
console.log('pausa:', JSON.stringify(pr));
console.log('errori:', errori);
const ok = pr.length === 3 && pr[0][1].pausa && pr[0][2].pad && !pr[0][2].lock && !!pr[1][2] && !pr[2][1].pausa && pr[2][2].pausa && !pr[2][2].pad && !errori.length;
console.log(ok ? 'OK' : 'NO');
process.exitCode = ok ? 0 : 1;
await b.close();
