// B86 movenze · Passi nei video di riferimento visti di fronte e da lontano (6 e 7): dalle posizioni nell'IMMAGINE
// (lo scheletro 3D di un giocatore alto 80 pixel non è affidabile; caviglie, anche e spalle nell'immagine sì).
//   node analisi-passi.mjs <scheletro.json> [passo di stampa]
// Scala: la distanza spalle–caviglie nell'attesa vale 1,30 m (persona di 1,80 m con le ginocchia piegate): ±10%.
import fs from 'node:fs';
const S = JSON.parse(fs.readFileSync(process.argv[2])), P = +(process.argv[3] || 0), fps = S.fps, F = S.frames;
const W = F[0].W, H = F[0].H, px = (f, i) => [f.l[i][0]*W, f.l[i][1]*H], mid = (a, b) => [(a[0] + b[0])/2, (a[1] + b[1])/2];
const liscia = (v, s = 1) => v.map((_, i) => { let a = 0, w = 0; for (let k = -3; k <= 3; k++){ const j = Math.min(v.length - 1, Math.max(0, i + k)), g = Math.exp(-0.5*(k/s)**2); a += v[j]*g; w += g; } return a/w; });
const col = fn => liscia(F.map(f => (f.l ? fn(f) : NaN)).map((v, i, a) => (Number.isFinite(v) ? v : a[i - 1] ?? 0)));
const sc0 = (() => { const v = F.slice(0, 8).filter(f => f.l).map(f => mid(px(f, 27), px(f, 28))[1] - mid(px(f, 11), px(f, 12))[1]); return v.reduce((a, b) => a + b, 0)/v.length/1.30; })();   // px per metro
const xs = col(f => px(f, 27)[0]/sc0), xd = col(f => px(f, 28)[0]/sc0), ys = col(f => -px(f, 27)[1]/sc0), yd = col(f => -px(f, 28)[1]/sc0);
const xb = col(f => mid(px(f, 23), px(f, 24))[0]/sc0), yb = col(f => -mid(px(f, 23), px(f, 24))[1]/sc0), sp = col(f => Math.abs(px(f, 11)[0] - px(f, 12)[0])/sc0);
const n = F.length, d = (v, i) => (v[Math.min(n - 1, i + 1)] - v[Math.max(0, i - 1)])*fps/2;
const terra = Math.min(...ys.slice(0, 8), ...yd.slice(0, 8)), sp0 = sp.slice(0, 6).reduce((a, b) => a + b, 0)/6, largo0 = Math.abs(xs[2] - xd[2]);
console.log(`${S.video}: ${sc0.toFixed(0)} px per metro, appoggio nell'attesa largo ${largo0.toFixed(2)} m, spalle larghe ${sp0.toFixed(2)} m`);
// appoggi: il piede è a terra quando è lento (< 0,6 m/s di lato e in quota)
const fermo = (x, y, i) => Math.abs(d(x, i)) < 0.6 && Math.abs(d(y, i)) < 0.35;
const passi = { s: [], d: [] };
for (const [k, x, y] of [['s', xs, ys], ['d', xd, yd]]){ let da = null, x0 = x[0];
  for (let i = 1; i < n; i++){ const f = fermo(x, y, i); if (!f && da == null){ da = i; x0 = x[i - 1]; } if (f && da != null){ if (i - da >= 2 && Math.abs(x[i] - x0) > 0.08) passi[k].push({ da, a: i, lungo: x[i] - x0, alza: Math.max(...y.slice(da, i + 1)) - Math.min(y[da], y[i]) }); da = null; } } }
const tutti = [...passi.s.map(p => ({ ...p, piede: 'S' })), ...passi.d.map(p => ({ ...p, piede: 'D' }))].sort((a, b) => a.da - b.da);
console.log('passi (piede, da–a in fotogrammi, lunghezza di lato in m, alzata in m):'); console.log(tutti.map(p => `${p.piede} ${p.da}–${p.a} ${p.lungo.toFixed(2)} ${p.alza.toFixed(2)}`).join(' | '));
// tratti di spostamento: il bacino va di lato a più di 1 m/s
let tr = null; const tratti = [];
for (let i = 0; i < n; i++){ const v = d(xb, i); if (Math.abs(v) > 1 && !tr) tr = { da: i, v: [] }; if (tr){ if (Math.abs(v) > 1) tr.v.push(v); else { tr.a = i; if (tr.v.length >= 4) tratti.push(tr); tr = null; } } }
for (const t of tratti){
  const pp = tutti.filter(p => p.a > t.da && p.da < t.a), dur = (t.a - t.da)/fps, vm = t.v.reduce((a, b) => a + b, 0)/t.v.length, vmax = Math.max(...t.v.map(Math.abs));
  let incr = 0; for (let i = t.da; i < t.a; i++) if ((xs[i] - xd[i])*(xs[2] - xd[2]) < 0) incr++;
  const giro = []; for (let i = t.da; i < t.a; i++) giro.push(Math.acos(Math.min(1, sp[i]/sp0))*180/Math.PI);
  console.log(`spostamento ${t.da}–${t.a} (${dur.toFixed(2)} s): bacino a ${vm.toFixed(1)} m/s in media (massimo ${vmax.toFixed(1)}), ${pp.length} passi = ${(pp.length/dur).toFixed(1)} al secondo, lunghi ${(pp.reduce((a, p) => a + Math.abs(p.lungo), 0)/Math.max(1, pp.length)).toFixed(2)} m in media, piedi incrociati nel ${(100*incr/(t.a - t.da)).toFixed(0)}% dei fotogrammi, spalle girate di ${(giro.reduce((a, b) => a + b, 0)/giro.length).toFixed(0)}° in media (dal restringimento nell'immagine)`);
}
// split-step: i due piedi si staccano insieme prima del primo spostamento
const primo = tratti[0]?.da ?? n;
let best = null; for (let i = 2; i < primo + 4 && i < n; i++){ const h = Math.min(ys[i], yd[i]) - terra; if (!best || h > best.h) best = { i, h }; }
if (best) console.log(`split-step: i due piedi insieme a ${best.h.toFixed(2)} m da terra al fotogramma ${best.i} (${((primo - best.i)/fps*1000).toFixed(0)} ms prima che il bacino parta); bacino: scende di ${(Math.max(...yb.slice(0, 6)) - Math.min(...yb.slice(best.i, best.i + 10))).toFixed(2)} m dopo`);
if (P) for (let i = 0; i < n; i += P) console.log(String(i).padStart(3), 'S', xs[i].toFixed(2), (ys[i] - terra).toFixed(2), 'D', xd[i].toFixed(2), (yd[i] - terra).toFixed(2), 'bacino', xb[i].toFixed(2), 'v', d(xb, i).toFixed(1), 'spalle', (sp[i]/sp0).toFixed(2));
