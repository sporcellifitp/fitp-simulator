// Audit movenze · CORSA e SPOSTAMENTI: passo, cadenza, piedi che scivolano, frenate, verso del corpo rispetto alla corsa.
//   node --import ./test/register.mjs .../corsa.mjs [--personaggi 3d|codice] [--mano destra|mancino] [--disegno 2|4] [--punti 16] [--livello ..] [--profilo ..]
import { cattura } from './cattura.mjs';
import { scheletro } from './analisi.mjs';
import * as L from './lib.mjs';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const dis = arg('--disegno', '2');
const C = cattura({ personaggi: arg('--personaggi', '3d'), mano: arg('--mano', 'destra'), disegno: dis === 'singhiozzo' ? dis : +dis, punti: +arg('--punti', '16'), livello: arg('--livello', 'casual'), profilo: arg('--profilo', 'medio'), edizione: arg('--edizione', 'generico') });
const F = C.F;
for (const k of [0, 1]){
  const S = F.map(f => scheletro(f.A[k]));
  const terra = [L.pct(S.map(s => s?.anA?.[1]), 0.05), L.pct(S.map(s => s?.anB?.[1]), 0.05)];
  const st = { vel: [], acc: [], frenate: 0, partenze: 0, corsa: 0, tot: 0, aria2: 0, aria0: 0, scivola: [], scivolaClip: [], passi: [], alzata: [], lungh: [], versoVsCorsa: [], versoVsCorsaLat: 0, ginMax: [], fermoMaPiedi: 0, fermo: 0, bob: [], dondolio: [] };
  let vPrec = null, ultimoApp = [null, null], aTerra = [false, false], yMaxVolo = [0, 0];
  const corseIstanti = [];
  for (let i = 1; i < F.length; i++){
    const a = F[i].A[k], b = F[i - 1].A[k], dt = F[i].dt, s = S[i], p = S[i - 1];
    if (!s || !p || !(dt > 0) || dt > 0.2) { vPrec = null; continue; }
    const dx = a.pos[0] - b.pos[0], dz = a.pos[2] - b.pos[2], d = Math.hypot(dx, dz);
    if (d > 0.5){ vPrec = null; continue; }                                  // riposizionamento tra i punti
    const v = d/dt; st.vel.push(v); st.tot += dt;
    if (vPrec != null){ const ac = (v - vPrec)/dt; st.acc.push(Math.abs(ac)); if (ac < -25 && vPrec > 2.5) st.frenate++; if (ac > 25 && v > 2.5) st.partenze++; }
    vPrec = v;
    const pv = [L.dist([s.anA[0], 0, s.anA[2]], [p.anA[0], 0, p.anA[2]])/dt, L.dist([s.anB[0], 0, s.anB[2]], [p.anB[0], 0, p.anB[2]])/dt];
    const py = [s.anA[1] - terra[0], s.anB[1] - terra[1]];
    const giu = [py[0] < 0.02, py[1] < 0.02];
    if (v < 0.3){ st.fermo += dt; if (pv[0] > 0.5 || pv[1] > 0.5) st.fermoMaPiedi += dt; }
    if (v > 2){
      st.corsa += dt; corseIstanti.push(i);
      if (!giu[0] && !giu[1]) st.aria2 += dt; if (giu[0] && giu[1]) st.aria0 += dt;
      for (const j of [0, 1]) if (giu[j]) st.scivola.push(pv[j]);
      // verso del bacino rispetto alla corsa: 0 = corre in avanti, 90 = di lato, 180 = all'indietro
      const lat = L.norm([s.hipB[0] - s.hipA[0], 0, s.hipB[2] - s.hipA[2]]);   // da anca racchetta ad anca libera
      const av = (a.sx < 0 ? -1 : 1); const fw = [-lat[2]*av, 0, lat[0]*av];      // avanti del bacino (destro: anca libera a sinistra)
      st.versoVsCorsa.push(L.tra(fw, [dx, 0, dz]));
      st.bob.push(s.bacino[1]);
    }
    for (const j of [0, 1]){
      if (!giu[j]) yMaxVolo[j] = Math.max(yMaxVolo[j], py[j]);
      if (giu[j] && !aTerra[j]){                                                  // appoggio
        const q = j ? s.anB : s.anA;
        if (v > 2 && ultimoApp[j]){ const T = F[i].t - ultimoApp[j].t; if (T < 1.5){ st.passi.push(T); st.lungh.push(L.dist([q[0], 0, q[2]], ultimoApp[j].q)); st.alzata.push(yMaxVolo[j]); } }
        ultimoApp[j] = { t: F[i].t, q: [q[0], 0, q[2]] }; yMaxVolo[j] = 0;
      }
      aTerra[j] = giu[j];
    }
  }
  const v = st.vel;
  console.log(`\n== ${k ? 'CPU' : 'giocatore'} · ${arg('--personaggi', '3d')} · ${arg('--mano', 'destra')} · ${dis === 'singhiozzo' ? dis : 120/dis + ' Hz'} · ${st.tot.toFixed(0)} s`);
  console.log(`velocità corpo: mediana ${L.r(L.med(v))} p90 ${L.r(L.pct(v, 0.9))} max ${L.r(L.max(v))} m/s · accelerazione p50 ${L.r(L.med(st.acc))} p95 ${L.r(L.pct(st.acc, 0.95))} p99 ${L.r(L.pct(st.acc, 0.99))} max ${L.r(L.max(st.acc))} m/s² · frenate secche (>25 m/s² da >2,5 m/s) ${st.frenate} · partenze secche ${st.partenze}`);
  console.log(`in corsa (>2 m/s) ${st.corsa.toFixed(1)} s: tutti e due i piedi in aria ${(100*st.aria2/st.corsa).toFixed(0)}% · tutti e due a terra ${(100*st.aria0/st.corsa).toFixed(0)}%`);
  console.log(`piede a terra in corsa: velocità sul terreno mediana ${L.r(L.med(st.scivola))} p90 ${L.r(L.pct(st.scivola, 0.9))} m/s (0 = piantato)`);
  console.log(`ciclo dello stesso piede in corsa: n ${st.passi.length} · periodo mediana ${L.r(L.med(st.passi))} s (cadenza ${L.r(120/L.med(st.passi), 0)} passi/min) · distanza tra due appoggi dello stesso piede mediana ${L.r(L.med(st.lungh))} m p90 ${L.r(L.pct(st.lungh, 0.9))} · alzata del piede mediana ${L.r(L.med(st.alzata), 3)} m p90 ${L.r(L.pct(st.alzata, 0.9), 3)}`);
  const vv = st.versoVsCorsa; const lat = vv.filter(x => x > 60 && x < 120).length, ind = vv.filter(x => x >= 120).length, av = vv.filter(x => x <= 60).length;
  console.log(`verso del bacino rispetto alla corsa: avanti (<60°) ${(100*av/vv.length).toFixed(0)}% · di lato (60–120°) ${(100*lat/vv.length).toFixed(0)}% · all'indietro (>120°) ${(100*ind/vv.length).toFixed(0)}% · mediana ${L.r(L.med(vv), 0)}°`);
  console.log(`bacino in corsa: quota min ${L.r(L.min(st.bob))} mediana ${L.r(L.med(st.bob))} max ${L.r(L.max(st.bob))} · da fermo (v<0,3) ${st.fermo.toFixed(0)} s, di cui con un piede che si muove >0,5 m/s ${st.fermoMaPiedi.toFixed(1)} s`);
}
