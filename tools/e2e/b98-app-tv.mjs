// B98 TV.1 · prova nel browser: gioco (scheda «TV») e pagina del telefono (scheda «telefono») collegati dal ponte dell'app,
// qui finto con un BroadcastChannel. Uso: build generica servita su :8771 (cd natpf-tennis/dist && python3 -m http.server
// 8771), poi node tools/e2e/b98-app-tv.mjs <cartella per le schermate>. Passa se il telefono scrive «Collegato».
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
console.log('errori:', errori);
const ok = /Collegato/.test(stato.testo) && !errori.length;
console.log(ok ? 'OK' : 'NO');
process.exitCode = ok ? 0 : 1;
await b.close();
