// stampa i fotogrammi intorno ai colpi scelti: node ... dbg.mjs "<n colpi separati da virgola>" [opzioni come il sampler]
import { cattura } from './cattura.mjs';
import * as L from './lib.mjs';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const C = cattura({ personaggi: arg('--personaggi', '3d'), mano: arg('--mano', 'destra'), disegno: arg('--disegno', '2') === 'singhiozzo' ? 'singhiozzo' : +arg('--disegno', '2'), punti: +arg('--punti', '12'), livello: arg('--livello', 'casual'), profilo: arg('--profilo', 'medio') });
const da = +arg('--da', '-6'), a = +arg('--a', '6');
for (const n of process.argv[2].split(',').map(Number)){
  const c = C.colpi[n], k = c.chi; console.log(`\ncolpo ${n} t=${c.t.toFixed(3)} chi=${k} kind=${c.kind} shot=${c.shot} p=${c.p.map(x => x.toFixed(2))} vel=${L.len(c.vel).toFixed(1)}`);
  const f0 = C.F.findIndex(f => f.t >= c.t - 1e-9);
  for (let i = f0 + da; i <= f0 + a; i++){ const f = C.F[i], A = f.A[k]; if (!A) continue;
    console.log(i - f0, ((f.t - c.t)*1000).toFixed(0).padStart(5), f.ph, 'mv', A.mv ? `${A.mv.fase} ${A.mv.lato} t=${A.mv.t.toFixed(3)} w=${A.mv.w.toFixed(2)} wg=${A.mv.wg.toFixed(2)} amp=${A.mv.amp.toFixed(2)} eta=${A.mv.eta.toFixed(2)} mira=${A.mv.miraW.toFixed(2)}` : '-', 'rk', A.rk ? `l=${A.rk.l.toFixed(3)} ${A.rk.kind}/${A.rk.shot}` : '-', 'centro→p', L.dist(A.R.centro, c.p).toFixed(3), 'centro', A.R.centro.map(x => x.toFixed(2)).join(','), 'palla', f.palla.map(x => x.toFixed(2)).join(','), A.B ? 'polso ' + A.B[A.latoA + 'Hand'].map(x => x.toFixed(2)).join(',') : '', 'salto', A.salto.toFixed(2));
  }
}
