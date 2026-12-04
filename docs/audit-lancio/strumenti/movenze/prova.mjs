import { cattura } from './cattura.mjs';
for (const o of [{ personaggi: '3d' }, { personaggi: 'codice' }, { personaggi: '3d', mano: 'mancino' }]){
  const c = cattura({ ...o, punti: 4 });
  console.log(JSON.stringify(c.opzioni), c.traiettoria, 'fot', c.F.length, 'colpi', c.colpi.length);
  const k = {}; for (const x of c.colpi){ const n = `${x.chi}:${x.kind}:${x.shot}:${x.tipoPalla}${x.volee ? ':volee' : ''}${x.legato ? '' : ':NONLEGATO'}`; k[n] = (k[n] || 0) + 1; } console.log(k);
  const f = c.F[200].A[0]; console.log(Object.keys(f), f.mv, f.B ? Object.keys(f.B).length : f.P && Object.keys(f.P), f.R, f.pugnoA, f.latoA, f.arti?.braccia?.[0]);
}
