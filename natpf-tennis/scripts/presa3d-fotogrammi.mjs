// B98.12 · Fotogrammi della presa in 3D per la pagina del telefono (Super Shot).
// La pagina del telefono è leggera e non carica three.js: la figura della presa è la stessa del gioco
// (src/natpf/natpf_presa3d.js, sulla posa gesturePose) fotografata in una striscia di fotogrammi quadrati, come le clip
// della guida (public/guide). Se cambia la posa della presa, si rifà la striscia con questo script.
//   cd natpf-tennis && node scripts/presa3d-fotogrammi.mjs            → ../site/tennis/presa-3d.webp
// Serve Chromium con Playwright (CHROMIUM_PATH se non è quello di base). Avvia da sé il server di sviluppo di vite.
// I tempi dei fotogrammi stanno in site/js/tennis/presa-3d.js (PRESA_3D.tempi): lo script li legge da lì.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { PRESA_3D } from '../../site/js/tennis/presa-3d.js';

const qui = fileURLToPath(new URL('..', import.meta.url)), PORTA = 3117;
const fuori = fileURLToPath(new URL('../../site/tennis/presa-3d.webp', import.meta.url));
const { chromium } = createRequire(import.meta.url)('playwright');
const vite = spawn('npx', ['vite', '--port', String(PORTA), '--host', '127.0.0.1', '--strictPort'], { cwd: qui, stdio: 'ignore' });
const fine = () => { try { vite.kill(); } catch {} };
try {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 640, height: 640 }, deviceScaleFactor: 1 })).newPage();
  for (let i = 0; i < 60; i++){ try { await p.goto(`http://127.0.0.1:${PORTA}/prototipi/presa-3d/index.html?id=grip&t=0`, { waitUntil: 'domcontentloaded' }); break; } catch { await new Promise(r => setTimeout(r, 500)); } }
  await p.waitForFunction(() => window.pronto === true, null, { timeout: 60000 });
  const dati = await p.evaluate(async ({ lato, istanti, qualita }) => {
    const { NatpfPresa3D } = await import('/src/natpf/natpf_presa3d.js');
    document.body.innerHTML = `<div id="q" style="width:${lato}px;height:${lato}px;position:relative"></div>`;
    const d = new NatpfPresa3D(); d.mount(document.getElementById('q')); d.play('grip', { hand: 'right', speed: 1 }); d.stop();
    await new Promise(r => setTimeout(r, 300)); d._misura();
    const tela = document.createElement('canvas'); tela.width = lato*istanti.length; tela.height = lato;
    const c = tela.getContext('2d');
    istanti.forEach((t, i) => {
      d.t = t; d._disegna();
      // fondo del riquadro (lo stesso gradiente chiaro del gioco), poi la figura; specchio come lo mette il gioco
      const g = c.createLinearGradient(0, 0, 0, lato); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dfe5ee'); c.fillStyle = g; c.fillRect(i*lato, 0, lato, lato);
      c.save();
      if (/scaleX\(-1\)/.test(d.canvas.style.transform)){ c.translate((i + 1)*lato, 0); c.scale(-1, 1); } else c.translate(i*lato, 0);
      c.drawImage(d.canvas, 0, 0, lato, lato); c.restore();
    });
    return tela.toDataURL('image/webp', qualita);
  }, { lato: PRESA_3D.lato, istanti: PRESA_3D.istanti, qualita: .8 });
  await b.close();
  if (!/^data:image\/webp;base64,/.test(dati)) throw new Error('il browser non ha dato un webp');
  const buf = Buffer.from(dati.split(',')[1], 'base64');
  writeFileSync(fuori, buf);
  console.log(`${fuori}: ${PRESA_3D.istanti.length} fotogrammi da ${PRESA_3D.lato} px, ${buf.length} byte`);
} finally { fine(); }
