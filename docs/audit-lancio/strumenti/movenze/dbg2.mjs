// serie fotogramma per fotogramma di un colpo: node ... dbg2.mjs <n colpo> [--da -30 --a 12] [opzioni di cattura]
import { cattura } from './cattura.mjs';
import { scheletro } from './analisi.mjs';
import * as L from './lib.mjs';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const C = cattura({ personaggi: arg('--personaggi', '3d'), mano: arg('--mano', 'destra'), disegno: arg('--disegno', '2') === 'singhiozzo' ? 'singhiozzo' : +arg('--disegno', '2'), punti: +arg('--punti', '16'), livello: arg('--livello', 'casual'), profilo: arg('--profilo', 'medio') });
const da = +arg('--da', '-24'), a = +arg('--a', '10');
const f2 = x => (x == null || !Number.isFinite(x) ? '  - ' : x.toFixed(2));
for (const n of process.argv[2].split(',').map(Number)){
  const c = C.colpi[n], k = c.chi, f0 = c.fotogramma; console.log(`\ncolpo ${n} t=${c.t.toFixed(3)} chi=${k ? 'CPU' : 'giocatore'} kind=${c.kind} shot=${c.shot} palla=${c.tipoPalla} p=${c.p.map(x => x.toFixed(2))} vel=${L.len(c.vel).toFixed(1)}`);
  console.log('  i    ms fase     clip      t     l   | centro→p vCentro vPolso | gomito polso giroManico pugno↔manico mano2fuori | ginA° ginB° g/piedeA g/piedeB | pieA(y,v) pieB(y,v) aria wg app | testa↔palla | pallaY salto');
  let pc = null, pw = null, pa = null, pb = null;
  for (let i = f0 + da; i <= f0 + a; i++){ const f = C.F[i]; if (!f) continue; const A = f.A[k], s = scheletro(A); const rel = p => [p[0] - A.pos[0], p[1], p[2] - A.pos[2]];
    const ce = rel(A.R.centro), wr = rel(s.wrA), vC = pc ? L.dist(ce, pc)/f.dt : NaN, vW = pw ? L.dist(wr, pw)/f.dt : NaN; pc = ce; pw = wr;
    const asse = A.asseManoA ? L.tra(A.asseManoA, L.sub(A.R.punta, A.R.fondello)) : NaN;
    const d = L.norm(L.sub(A.R.punta, A.R.fondello)), w = s.pugnoB ? L.sub(s.pugnoB, A.R.fondello) : null, fuori = w ? L.len(L.sub(w, L.mul(d, L.dot(w, d)))) : NaN;
    const gin = (hip, kn, an, toe) => { if (!s[toe]) return NaN; const ax = L.sub(s[an], s[hip]), kk = L.sub(s[kn], s[hip]), p = L.sub(kk, L.mul(ax, L.dot(kk, ax)/L.dot(ax, ax))); const t = L.sub(s[toe], s[an]); t[1] = 0; return L.len(p) > 0.035 ? L.tra([p[0], 0, p[2]], t) : 0; };
    const vA = pa ? Math.hypot(s.anA[0] - pa[0], s.anA[2] - pa[2])/f.dt : NaN, vB = pb ? Math.hypot(s.anB[0] - pb[0], s.anB[2] - pb[2])/f.dt : NaN; pa = s.anA; pb = s.anB;
    const tp = A.testaAvanti && s.testa ? L.tra(L.sub(f.palla, s.testa), A.testaAvanti) : NaN;
    console.log(String(i - f0).padStart(4), String(Math.round((f.t - c.t)*1000)).padStart(5), (A.mv?.fase || '-').padEnd(8), (A.mv?.lato || '-').padEnd(8), f2(A.mv?.t), A.rk ? f2(A.rk.l) : '  - ', '|', f2(L.dist(A.R.centro, c.p)), f2(vC).padStart(6), f2(vW).padStart(6), '|', String(Math.round(L.angolo(s.shA, s.elA, s.wrA))).padStart(4), String(Math.round(A.polsoA ?? NaN)).padStart(4), String(Math.round(asse)).padStart(5), f2(s.pugnoA ? L.dist(s.pugnoA, A.R.pugno) : NaN), f2(fuori), '|', String(Math.round(180 - L.angolo(s.hipA, s.knA, s.anA))).padStart(4), String(Math.round(180 - L.angolo(s.hipB, s.knB, s.anB))).padStart(4), String(Math.round(gin('hipA', 'knA', 'anA', 'toeA'))).padStart(4), String(Math.round(gin('hipB', 'knB', 'anB', 'toeB'))).padStart(4), '|', f2(s.anA[1]), f2(vA), f2(s.anB[1]), f2(vB), A.mv ? `${A.mv.aria[1]}${A.mv.aria[0]} ${f2(A.mv.wg)} ${A.mv.appoggi}` : '', '|', String(Math.round(tp)).padStart(4), '|', f2(f.palla[1]), f2(A.salto), f.ph === 'RALLY' ? '' : f.ph);
  }
}
