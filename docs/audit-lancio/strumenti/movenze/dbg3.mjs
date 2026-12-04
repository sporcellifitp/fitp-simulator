// posa canonica (m) di un attore in un fotogramma relativo a un colpo: node ... dbg3.mjs <n colpo> <fotogrammi relativi separati da virgola>
import { cattura, G } from './cattura.mjs';
import { scheletro } from './analisi.mjs';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const C = cattura({ personaggi: arg('--personaggi', '3d'), mano: arg('--mano', 'destra'), punti: +arg('--punti', '16') });
const c = C.colpi[+process.argv[2]], k = c.chi;
for (const d of process.argv[3].split(',').map(Number)){
  const f = C.F[c.fotogramma + d], A = f.A[k], s = scheletro(A);
  const can = p => { const x = p[0] - A.pos[0], z = p[2] - A.pos[2], co = Math.cos(-A.rot), si = Math.sin(-A.rot); return [((A.sx < 0 ? -1 : 1)*(x*co + z*si)).toFixed(2), p[1].toFixed(2), (-x*si + z*co).toFixed(2)].join(' '); };
  console.log(`\nfot ${d} fase ${A.mv?.fase} clip ${A.mv?.lato} t ${A.mv?.t.toFixed(3)} wg ${A.mv?.wg.toFixed(2)}  (canonico: x sinistra, y su, z rete)`);
  for (const n of ['bacino', 'petto', 'testa', 'shA', 'elA', 'wrA', 'shB', 'elB', 'wrB', 'hipA', 'knA', 'anA', 'toeA', 'hipB', 'knB', 'anB', 'toeB']) console.log('  osso', n.padEnd(7), can(s[n]));
  const J = A.J; if (J) for (const [n, g] of Object.entries(G)) console.log('  posa', n.padEnd(7), can(J[g]));
  console.log('  racchetta fondello', can(A.R.fondello), 'centro', can(A.R.centro), 'punta', can(A.R.punta), ' palla', can(f.palla));
}
