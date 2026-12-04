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
// TV.3: telecomando dei menu dal telefono (frecce, OK, Indietro) → il menu sulla TV cambia
const tvStato = () => tv.evaluate(() => ({ schermo: document.querySelector('[data-schermo]')?.dataset.schermo ?? null,
  fuoco: (document.activeElement?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40) }));
const tasto = async c => { await tel.locator(`#tvPad [data-nav="${c}"]`).click(); await tv.waitForTimeout(600); };
const pad = await tel.locator('#tvPad').isVisible();
const passi = [['inizio', await tvStato()]];
// (OK due volte: il primo può chiudere l'intro, che sulla TV si salta con OK; poi Indietro; poi le frecce, che dipendono
// da come è disposto il menu)
await tasto('ok'); passi.push(['OK', await tvStato()]);
await tasto('ok'); passi.push(['OK', await tvStato()]);
await tel.screenshot({ path: OUT + '/tel-telecomando.png' }); await tv.screenshot({ path: OUT + '/tv-dopo-ok.png' });
await tasto('back'); passi.push(['indietro', await tvStato()]);
await tasto('down'); passi.push(['giù', await tvStato(), await tel.locator('#tvPadMsg').textContent()]);
await tasto('up'); passi.push(['su', await tvStato(), await tel.locator('#tvPadMsg').textContent()]);
console.log('telecomando:', pad, JSON.stringify(passi));
// OK porta fuori dal menu, Indietro torna indietro; le frecce spostano il fuoco e il telefono ne scrive il nome
const fuochi = new Set(passi.slice(3).map(p => p[1].fuoco));
const telecomando = pad && passi[0][1].schermo === 'menu' && passi[2][1].schermo !== 'menu' && passi[3][1].schermo !== passi[2][1].schermo
  && fuochi.size > 1 && !!passi[4][2] && !!passi[5][2];
console.log('errori:', errori);
const ok = /Collegato/.test(stato.testo) && telecomando && !errori.length;
console.log(ok ? 'OK' : 'NO');
process.exitCode = ok ? 0 : 1;
await b.close();
