// B85 · d3: fotografa le schermate (schermate/*.html → img/schermate-*.jpg), la tavola (tavola.html → tavola.jpg) e il prototipo.
// foto delle schermate d3 e del prototipo (server statico con /three dal gioco)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const PW = process.env.PLAYWRIGHT_DIR || `${execSync('npm root -g').toString().trim()}/playwright`; const { chromium } = createRequire(PW + '/')(PW);
// uso: node docs/b85/direzioni/d3/foto.mjs [nomi separati da virgola | tutte] (Playwright: quello globale o PLAYWRIGHT_DIR)
const QUI = path.dirname(new URL(import.meta.url).pathname), BASE = path.resolve(QUI, '..'), REPO = path.resolve(BASE, '../../..'), THREE = `${REPO}/natpf-tennis/node_modules/three`;
const tipi = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); const f = u.startsWith('/three/') ? path.join(THREE, u.slice(7)) : path.join(BASE, u);
  fs.readFile(f, (e, b) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tipi[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }).listen(4385);
const OUT = `${BASE}/d3/img`;
const lista = (process.argv[2] || 'tutte');
const S = [
  ['campo-base-prima', 1280, 720], ['campo-base-torna', 1280, 720], ['campo-base-torna', 1024, 600], ['prova', 1280, 720],
  ['partita-punto', 1280, 720], ['partita-punto', 1024, 600], ['fine-casa', 1280, 720], ['operatore', 1280, 720],
  ['ledwall-entrata', 1920, 1080], ['telefono-pronto', 390, 844], ['telefono-partita', 390, 844], ['tavola', 1920, 1080],
];
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errori = [];
for (const [nome, w, h] of S){
  if (lista !== 'tutte' && !lista.split(',').includes(nome)) continue;
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  p.on('pageerror', e => errori.push(`${nome}: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error') errori.push(`${nome}: ${m.text()}`); });
  const dir = nome === 'tavola' ? 'd3' : 'd3/schermate';
  await p.goto(`http://127.0.0.1:4385/${dir}/${nome}.html`); await p.waitForFunction(() => window.__pronto === true, null, { timeout: 30000 });
  const full = nome === 'tavola';
  const file = nome === 'tavola' ? `${BASE}/d3/tavola.jpg` : `${OUT}/schermate-${nome}-${w}x${h}.jpg`;
  await p.screenshot({ path: file, type: 'jpeg', quality: 86, fullPage: full });
  console.log('foto', path.relative(BASE, file)); await p.close();
}
// prototipo: numeri e sagoma
if (lista === 'tutte' || lista.includes('proto')){
  for (const [q, f, w, h] of [['vista=tutti', 'proto-p-tutti-stat', 1280, 720], ['vista=tutti&sagoma=1', 'proto-p-sagoma', 1280, 720]]){
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errori.push(`${f}: ${e.message}`));
    await p.goto(`http://127.0.0.1:4385/d3/proto/personaggio.html?${q}`); await p.waitForFunction(() => window.__pronto === true, null, { timeout: 60000 });
    console.log(f, JSON.stringify(await p.evaluate(() => window.__stat)));
    if (f === 'proto-p-sagoma') await p.screenshot({ path: `${OUT}/${f}.jpg`, type: 'jpeg', quality: 86 });
    await p.close();
  }
}
console.log('errori', JSON.stringify(errori)); await b.close(); srv.close();
