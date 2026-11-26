// B86 movenze · Serie delle misure intorno a un colpo del gioco. node analisi-gioco.mjs <cattura.json> <A|B> [n del colpo] [passo]
import fs from 'node:fs';
import { serie, velocita, G, len } from './scheletro.mjs';
import { attore, colpi } from './gioco.mjs';
const [FILE, CHI, N, PASSO] = process.argv.slice(2);
const D = JSON.parse(fs.readFileSync(FILE)), A = attore(D, CHI), H = colpi(D, CHI);
console.log('colpi di', CHI, H.map((h, k) => `${k}:${h.tipo}/${h.colpo}@${h.t}`).join(' '));
if (N == null || !A) process.exit(0);
const h = H[+N], M = serie(A), vd = velocita(A, G.rwr), f = (x, n = 0) => (x >= 0 ? ' ' : '') + x.toFixed(n);
console.log('colpo', JSON.stringify(h));
console.log(' ms   bacino spalle  sep avanti rete | piedi ang ginS ginD bacY peso | polsoD x     y     z   v(m/s) gom | polsoS x    y    z  | vel attore | swing');
for (let i = h.i - 72; i <= h.i + 60; i += +(PASSO || 4)){ const m = M[i]; if (!m) continue; const a = A.fr[i][CHI];
  console.log(String(Math.round((i - h.i)*1000/60)).padStart(5), f(m.bacino).padStart(6), f(m.spalle).padStart(6), f(m.separazione).padStart(5), f(m.avanti).padStart(5), f(m.bustoRete).padStart(5), '|', m.piediDist.toFixed(2), f(m.piediAng).padStart(4), f(m.ginS).padStart(4), f(m.ginD).padStart(4), m.bacinoY.toFixed(2), m.pesoPiede.toFixed(2), '|',
    f(m.polsoD[0], 2), f(m.polsoDy, 2), f(m.polsoD[2], 2), len(vd[i]).toFixed(1).padStart(5), f(m.gomitoD).padStart(4), '|', f(m.polsoS[0], 2), f(m.polsoSy, 2), f(m.polsoS[2], 2), '|', a.v ? f(Math.hypot(a.v[0], a.v[1]), 1) : '', '|', a.sw ? a.sw[0].toFixed(2) + '+' + (a.sw[1]/a.sw[2]).toFixed(2) : '', i === h.i ? '<< colpo' : ''); }
