// Audit movenze · VERIFICHE mirate (3D): ginocchio contro il piede, piede piantato che scivola per categoria, gomito che scatta, braccio teso.
//   node --import ./test/register.mjs .../verifiche.mjs [--personaggi 3d] [--mano destra] [--punti 12]
import { cattura } from './cattura.mjs';
import { scheletro } from './analisi.mjs';
import * as L from './lib.mjs';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const C = cattura({ personaggi: arg('--personaggi', '3d'), mano: arg('--mano', 'destra'), punti: +arg('--punti', '12'), disegno: +arg('--disegno', '2') });
const F = C.F;
// angolo tra il verso in cui sporge il ginocchio (rispetto alla linea anca–caviglia) e la punta del piede, in pianta; flessione del ginocchio
function gin(hip, kn, an, toe){
  if (!toe) return null;
  const t = (hip[1] - kn[1])/Math.max(1e-6, hip[1] - an[1]); const px = hip[0] + (an[0] - hip[0])*t, pz = hip[2] + (an[2] - hip[2])*t;
  const o = [kn[0] - px, 0, kn[2] - pz], f = [toe[0] - an[0], 0, toe[2] - an[2]];
  return { ang: L.tra(o, f), sporge: L.len(o), fless: 180 - L.angolo(hip, kn, an) };
}
for (const k of [0, 1]){
  const S = F.map(f => scheletro(f.A[k]));
  const perFase = {}; const add = (fase, key, val) => { const o = (perFase[fase] ||= { n: 0, ind: 0, indA: 0, indB: 0, sciv: [], scivClip: [], teso: 0, gomSalto: [] }); if (key === 'n') o.n++; else if (Array.isArray(o[key])) o[key].push(val); else o[key] += val; };
  let peggio = [];
  for (let i = 1; i < F.length; i++){
    const a = F[i].A[k], s = S[i], p = S[i - 1], dt = F[i].dt; if (!s || !p || !a.mv || !(dt > 0) || dt > 0.1) continue;
    if (Math.hypot(a.pos[0] - F[i - 1].A[k].pos[0], a.pos[2] - F[i - 1].A[k].pos[2]) > 0.4) continue;
    const fase = a.mv.fase + (a.mv.fase === 'base' ? '' : ':' + a.mv.lato);
    add(fase, 'n');
    const gA = gin(s.hipA, s.knA, s.anA, s.toeA), gB = gin(s.hipB, s.knB, s.anB, s.toeB);
    const iA = gA && gA.ang > 110 && gA.fless > 25, iB = gB && gB.ang > 110 && gB.fless > 25;
    if (iA || iB) add(fase, 'ind', 1); if (iA) add(fase, 'indA', 1); if (iB) add(fase, 'indB', 1);
    if (iA || iB) peggio.push({ i, fase, lato: iA ? 'A' : 'B', ang: Math.round((iA ? gA : gB).ang), fl: Math.round((iA ? gA : gB).fless) });
    // piede piantato: passi (wg < 0,05, aria = 0) e clip (wg > 0,95, il piede più basso entro 1 cm dal terreno)
    const vA = L.dist([s.anA[0], 0, s.anA[2]], [p.anA[0], 0, p.anA[2]])/dt, vB = L.dist([s.anB[0], 0, s.anB[2]], [p.anB[0], 0, p.anB[2]])/dt;
    const pa = F[i - 1].A[k].mv;
    if (a.mv.wg < 0.05 && pa && pa.wg < 0.05){ if (!a.mv.aria[1] && !pa.aria[1]) add(fase, 'sciv', vA); if (!a.mv.aria[0] && !pa.aria[0]) add(fase, 'sciv', vB); }
    if (a.mv.wg > 0.95){ const yA = s.anA[1], yB = s.anB[1]; if (yA < yB - 0.03 && Math.abs(yA - p.anA[1]) < 0.004) add(fase, 'scivClip', vA); if (yB < yA - 0.03 && Math.abs(yB - p.anB[1]) < 0.004) add(fase, 'scivClip', vB); }
    const e = L.angolo(s.shA, s.elA, s.wrA), e0 = L.angolo(p.shA, p.elA, p.wrA);
    if (e > 177) add(fase, 'teso', 1); add(fase, 'gomSalto', Math.abs(e - e0));
  }
  console.log(`\n== ${k ? 'CPU' : 'giocatore'}`);
  const righe = Object.entries(perFase).filter(([, o]) => o.n > 60).map(([fase, o]) => ({ fase, fotogrammi: o.n, 'ginocchio indietro %': (100*o.ind/o.n).toFixed(1), 'lato A/B': `${o.indA}/${o.indB}`,
    'piede piantato (passi) m/s med/p90/max': o.sciv.length ? `${L.r(L.med(o.sciv))}/${L.r(L.pct(o.sciv, 0.9))}/${L.r(L.max(o.sciv))} (n ${o.sciv.length})` : '',
    'piede d\'appoggio (clip) m/s med/p90/max': o.scivClip.length ? `${L.r(L.med(o.scivClip))}/${L.r(L.pct(o.scivClip, 0.9))}/${L.r(L.max(o.scivClip))} (n ${o.scivClip.length})` : '',
    'braccio teso (gomito >177°) %': (100*o.teso/o.n).toFixed(1), 'gomito: salto in un fotogramma p99/max °': `${L.r(L.pct(o.gomSalto, 0.99), 0)}/${L.r(L.max(o.gomSalto), 0)}` }));
  console.log(L.tabella(righe, Object.keys(righe[0])));
  // dove cade il ginocchio all'indietro rispetto ai colpi
  const tC = C.colpi.filter(c => c.chi === k || c.chi === (k ? 'CPU' : 'giocatore')).map(c => c.fotogramma);
  const off = peggio.map(x => { let m = 1e9; for (const f of tC) if (Math.abs(x.i - f) < Math.abs(m)) m = x.i - f; return m; });
  const isto = {}; for (const o of off){ const b = o < -90 ? '<-1,5 s' : o < -30 ? '-1,5…-0,5 s' : o < -6 ? '-0,5…-0,1 s' : o <= 6 ? 'contatto ±0,1 s' : o <= 30 ? '+0,1…+0,5 s' : o <= 90 ? '+0,5…+1,5 s' : '>+1,5 s'; isto[b] = (isto[b] || 0) + 1; }
  console.log('ginocchio indietro rispetto al colpo più vicino:', JSON.stringify(isto), '· flessione mediana', L.med(peggio.map(x => x.fl)), '· angolo mediano', L.med(peggio.map(x => x.ang)));
}
