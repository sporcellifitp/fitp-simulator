// B82.2 · Grafico per docs/b82/rimbalzo.md: traiettoria della palla attorno al rimbalzo per top, piatto e tagliato, rimbalzo
// di sempre contro rimbalzo realistico (motore senza disegno, scripts/audit/b82-rimbalzo.mjs). Scrive l'SVG e la PNG
// (disegnata con il Chromium delle prove nel browser, tools/e2e).
//   node --import ./test/register.mjs scripts/audit/b82-rimbalzo-grafico.mjs [cartella]   (predefinita: docs/b82/img)
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SHOTS, fly } from './b82-rimbalzo.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(process.argv[2] || path.join(here, '../../../docs/b82/img'));
mkdirSync(OUT, { recursive: true });

const PANELS = ['top', 'piatto', 'tagliato'].map(id => SHOTS.find(s => s.id === id));
const C = { surface: '#fcfcfb', ink: '#0b0b0b', ink2: '#52514e', grid: '#e4e3df', axis: '#b9b8b2', old: '#2a78d6', real: '#eb6834' };
const W = 1200, H = 540, M = { l: 64, r: 24, t: 118, b: 92 }, GAP = 34;
const pw = (W - M.l - M.r - GAP*(PANELS.length - 1))/PANELS.length, ph = H - M.t - M.b;
const X0 = -3, X1 = 11, Y1 = 2;     // m dal primo rimbalzo; altezza
const sx = (i, x) => M.l + i*(pw + GAP) + (x - X0)/(X1 - X0)*pw, sy = y => M.t + ph - y/Y1*ph;
const fmt = v => String(v).replace('.', ',');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Helvetica, Arial, sans-serif">
<rect width="${W}" height="${H}" fill="${C.surface}"/>
<text x="${M.l}" y="34" font-size="21" font-weight="700" fill="${C.ink}">Rimbalzo di sempre e rimbalzo realistico (B82.2)</text>
<text x="${M.l}" y="58" font-size="14" fill="${C.ink2}">Palla della CPU da 11 m verso chi gioca, rimbalzo a 8,4 m oltre la rete. Altezza della palla attorno al rimbalzo, fino al secondo rimbalzo.</text>
`;
const meta = [];
PANELS.forEach((s, i) => {
  const rows = [fly(s, false), fly(s, true)];
  // griglia e assi
  for (let y = 0; y <= Y1 + 1e-9; y += .5) svg += `<line x1="${sx(i, X0)}" x2="${sx(i, X1)}" y1="${sy(y)}" y2="${sy(y)}" stroke="${y === 0 ? C.axis : C.grid}" stroke-width="1"/>` + (i === 0 ? `<text x="${M.l - 8}" y="${sy(y) + 4}" font-size="12" fill="${C.ink2}" text-anchor="end">${fmt(y.toFixed(1))}</text>` : '');
  for (let x = 0; x <= X1; x += 2) svg += `<text x="${sx(i, x)}" y="${sy(0) + 18}" font-size="12" fill="${C.ink2}" text-anchor="middle">${x}</text>`;
  // riga di fondo (11,89 m dalla rete)
  const base = 11.89 - s.to;
  svg += `<line x1="${sx(i, base)}" x2="${sx(i, base)}" y1="${sy(0)}" y2="${sy(Y1)}" stroke="${C.axis}" stroke-width="1" stroke-dasharray="2 3"/><text x="${sx(i, base) + 4}" y="${sy(Y1) + 12}" font-size="11" fill="${C.ink2}">riga di fondo</text>`;
  svg += `<text x="${sx(i, X0)}" y="${M.t - 12}" font-size="16" font-weight="700" fill="${C.ink}">${esc(s.name)}</text>`;
  for (const r of rows){
    const b1 = r.path.find(p => p[3] === 1), z1 = b1[2];
    // il punto del rimbalzo c'è sempre (la traccia ha un passo sì e uno no)
    const pts = r.path.filter(p => p[2] - z1 >= X0 && p[3] <= 2 && p[2] - z1 <= X1).flatMap(p => (p === b1 ? [[sx(i, 0), sy(.075)]] : []).concat([[sx(i, p[2] - z1), sy(p[1])]]));
    svg += `<polyline points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${r.real ? C.real : C.old}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"${r.real ? '' : ' stroke-dasharray="7 5"'}/>`;
    // colmo e secondo rimbalzo
    const px = sx(i, r.peakDist), py = sy(r.peakY);
    svg += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="${r.real ? C.real : C.old}" stroke="${C.surface}" stroke-width="2"/>`;
    meta.push({ shot: s.id, real: r.real, keep: r.keep, peakY: r.peakY, peakDist: r.peakDist, secondDist: r.secondDist });
  }
  // numeri sotto il pannello
  const [o, n] = rows;
  svg += `<text x="${sx(i, X0)}" y="${sy(0) + 40}" font-size="12.5" fill="${C.ink}"><tspan fill="${C.old}" font-weight="700">di sempre</tspan>: tiene ${Math.round(o.keep*100)}% · colmo ${fmt(o.peakY.toFixed(2))} m · 2° rimbalzo a ${fmt(o.secondDist.toFixed(1))} m</text>`;
  svg += `<text x="${sx(i, X0)}" y="${sy(0) + 58}" font-size="12.5" fill="${C.ink}"><tspan fill="${C.real}" font-weight="700">realistico</tspan>: tiene ${Math.round(n.keep*100)}% · colmo ${fmt(n.peakY.toFixed(2))} m · 2° rimbalzo a ${fmt(n.secondDist.toFixed(1))} m</text>`;
});
// asse x e legenda
svg += `<text x="${M.l + (W - M.l - M.r)/2}" y="${H - 14}" font-size="12.5" fill="${C.ink2}" text-anchor="middle">metri dal primo rimbalzo (verso chi gioca) · altezza del centro della palla in m (rimbalza a 0,075) · il punto è il colmo dopo il rimbalzo · «tiene»: velocità orizzontale dopo il rimbalzo / prima</text>`;
const lx = M.l;
svg += `<line x1="${lx}" x2="${lx + 30}" y1="80" y2="80" stroke="${C.old}" stroke-width="2.5" stroke-dasharray="7 5"/><text x="${lx + 38}" y="84" font-size="13" fill="${C.ink}">Rimbalzo di sempre (opzione spenta)</text>`;
svg += `<line x1="${lx + 290}" x2="${lx + 320}" y1="80" y2="80" stroke="${C.real}" stroke-width="2.5"/><text x="${lx + 328}" y="84" font-size="13" fill="${C.ink}">Rimbalzo realistico (opzione accesa)</text>`;
svg += '</svg>\n';
const svgFile = path.join(OUT, 'rimbalzo-traiettorie.svg');
writeFileSync(svgFile, svg);
console.log(JSON.stringify(meta));

// PNG con il Chromium delle prove nel browser
const { chromium } = await import(pathToFileURL(path.join(here, '../../../tools/e2e/node_modules/playwright-core/index.mjs')).href);
const B = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const p = await B.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await p.screenshot({ path: path.join(OUT, 'rimbalzo-traiettorie.png'), clip: { x: 0, y: 0, width: W, height: H } });
} finally { await B.close(); }
console.log(`scritti ${svgFile} e rimbalzo-traiettorie.png`);
