// Piedi che scivolano («pattinare»), giro del bacino e racchetta↔palla al colpo, sul DISEGNO vero dell'edizione generica
// (Super Shot: personaggi 3D o del codice, movenze e passi piantati accesi), con la cattura di scripts/movenze/fluidita.mjs
// (fisica 120 Hz, disegno 60 Hz, giocatore simulato). Solo lettura.
//   cd natpf-tennis && node --import ./test/register.mjs ../docs/audit-lancio/strumenti/movimento/passi.mjs [--personaggi=3d|codice] [--punti=16] [--livello=evento] [--seme=86] [--profilo=umano]
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const REPO = process.env.NATPF_REPO || new URL('../../../../natpf-tennis', import.meta.url).pathname;
const imp = p => import(pathToFileURL(path.join(REPO, p)).href);
const arg = (k, d = null) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const { cattura, OSSA, PARTI } = await imp('scripts/movenze/fluidita.mjs');
const { G, NG } = await imp('src/natpf/natpf_movenze.js');
const personaggi = arg('personaggi', '3d'), punti = +arg('punti', 16), livello = arg('livello', 'evento'), seme = +arg('seme', 86), profilo = arg('profilo', 'umano');
const C = cattura({ personaggi, punti, seme, livello, profilo });
const F = C.F, FD = 1/60, tre = C.tre, NR = C.NR, base = 16 + NG*3;
const q = (a, f) => { if (!a.length) return null; const s = Float64Array.from(a).sort(); return s[Math.min(s.length - 1, Math.floor(f*s.length))]; };
const r2 = v => (v == null ? null : Math.round(v*100)/100);
const P = (o, i) => [o[i], o[i + 1], o[i + 2]];
const BINS = [[0.5, 1.5], [1.5, 3], [3, 5], [5, 7], [7, 99]];
console.log(`# generico · personaggi ${personaggi} · ${livello} · ${profilo} · ${C.punti} punti · ${F.length} fotogrammi (60 Hz) · traiettoria ${C.traiettoria.slice(0, 16)}`);
for (const [k, nome] of [[0, 'chi gioca'], [1, 'CPU']]){
  const tutti = [], perFase = {}, slipPose = BINS.map(() => []), slipDraw = BINS.map(() => []), yawRate = [], yawAbs = [], yawPoseRate = [], stepUp = BINS.map(() => 0), secBin = BINS.map(() => 0), backYaw = [];
  let prev = null, prevYaw = null, prevYawP = null, airPrev = null;
  for (let f = 1; f < F.length; f++){
    const a = F[f].A[k], b = F[f - 1].A[k];
    const rally = F[f].ph === 3 && F[f - 1].ph === 3;
    if (!rally || Math.abs(F[f].t - F[f - 1].t - FD) > 1e-6 || Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.25){ prevYaw = prevYawP = null; continue; }
    const v = Math.hypot(a[0] - b[0], a[1] - b[1])/FD, bin = BINS.findIndex(B => v >= B[0] && v < B[1]);
    // posa delle movenze: caviglie nel mondo
    if (a[15] && b[15]){
      const la = 16 + G.lank*3, ra = 16 + G.rank*3;
      const sl = Math.hypot(a[la] - b[la], a[la + 2] - b[la + 2])/FD, sr = Math.hypot(a[ra] - b[ra], a[ra + 2] - b[ra + 2])/FD;
      // piede d'appoggio: il più basso dei due (a terra); se tutti e due bassi, il più lento
      const yl = a[la + 1], yr = a[ra + 1], planted = Math.abs(yl - yr) < 0.015 ? Math.min(sl, sr) : yl < yr ? sl : sr;
      if (bin >= 0){ slipPose[bin].push(planted/v); secBin[bin] += FD; }
      if (v > 1.5){ const terra = yl <= yr ? sl : sr; tutti.push(terra/v); const fs = ['-', 'base', 'prepara', 'colpo', 'chiusura', 'battuta', 'lancio'][a[2]] || '?'; (perFase[fs] ||= []).push(terra/v); }
      const lh = 16 + G.lhip*3, rh = 16 + G.rhip*3, yaw = Math.atan2(a[rh + 2] - a[lh + 2], a[rh] - a[lh])*180/Math.PI;
      if (prevYawP != null){ let d = yaw - prevYawP; d = ((d + 540) % 360) - 180; yawPoseRate.push(Math.abs(d)); }
      prevYawP = yaw;
      // verso della corsa rispetto a dove guarda il bacino (0° = corre dove guarda, 180° = all'indietro)
      if (v > 3){ const side = k === 0 ? 1 : -1; /* chi gioca guarda −z */ const fx = -(a[rh + 2] - a[lh + 2]), fz = (a[rh] - a[lh]); const fn = Math.hypot(fx, fz) || 1; const vx = (a[0] - b[0])/FD, vz = (a[1] - b[1])/FD; let cs = (vx*fx + vz*fz)/(fn*v); const ang = Math.acos(Math.max(-1, Math.min(1, cs)))*180/Math.PI; backYaw.push(Math.min(ang, 180 - ang) === ang ? ang : 180 - (180 - ang)); }
    } else prevYawP = null;
    // disegno: ossa dei piedi (3D) o parti footL/footR (codice)
    const iL = tre ? OSSA.indexOf('LeftFoot') : PARTI.indexOf('footL'), iR = tre ? OSSA.indexOf('RightFoot') : PARTI.indexOf('footR');
    const l0 = base + iL*3, r0 = base + iR*3;
    if (Number.isFinite(a[l0]) && Number.isFinite(b[l0]) && bin >= 0){
      const sl = Math.hypot(a[l0] - b[l0], a[l0 + 2] - b[l0 + 2])/FD, sr = Math.hypot(a[r0] - b[r0], a[r0 + 2] - b[r0 + 2])/FD;
      const yl = a[l0 + 1], yr = a[r0 + 1], planted = Math.abs(yl - yr) < 0.015 ? Math.min(sl, sr) : yl < yr ? sl : sr;
      slipDraw[bin].push(planted/v);
    }
    if (tre && Number.isFinite(a[base + OSSA.indexOf('LeftUpLeg')*3])){
      const lu = base + OSSA.indexOf('LeftUpLeg')*3, ru = base + OSSA.indexOf('RightUpLeg')*3, yaw = Math.atan2(a[ru + 2] - a[lu + 2], a[ru] - a[lu])*180/Math.PI;
      if (prevYaw != null){ let d = yaw - prevYaw; d = ((d + 540) % 360) - 180; yawRate.push(Math.abs(d)); }
      prevYaw = yaw;
    } else prevYaw = null;
  }
  console.log(`\n[${nome}]`);
  console.log('  velocità del corpo (m/s)      ' + BINS.map(B => `${B[0]}–${B[1] === 99 ? '…' : B[1]}`.padStart(10)).join(''));
  console.log('  secondi                       ' + secBin.map(s => s.toFixed(1).padStart(10)).join(''));
  console.log('  POSA  piede a terra/corpo p50 ' + slipPose.map(a => String(r2(q(a, .5)) ?? '-').padStart(10)).join(''));
  console.log('  POSA  piede a terra/corpo p90 ' + slipPose.map(a => String(r2(q(a, .9)) ?? '-').padStart(10)).join(''));
  console.log('  DISEGNO piede a terra/corpo p50' + slipDraw.map(a => String(r2(q(a, .5)) ?? '-').padStart(9)).join(' '));
  console.log('  DISEGNO piede a terra/corpo p90' + slipDraw.map(a => String(r2(q(a, .9)) ?? '-').padStart(9)).join(' '));
  console.log(`  oltre 1,5 m/s (definizione di riepilogo.mjs): piede a terra/corpo mediana ${r2(q(tutti, .5))} · quota dei fotogrammi con il piede a terra oltre 0,5 della velocità del corpo: ${r2(tutti.filter(v => v > .5).length/Math.max(1, tutti.length))} · per fase: ` + Object.entries(perFase).map(([f, a]) => `${f} ${r2(q(a, .5))} (n ${a.length})`).join(' · '));
  console.log(`  giro del bacino (posa)  °/fotogramma: p50 ${r2(q(yawPoseRate, .5))} p99 ${r2(q(yawPoseRate, .99))} max ${r2(q(yawPoseRate, 1))} · fotogrammi oltre 12°: ${yawPoseRate.filter(v => v > 12).length} su ${yawPoseRate.length}`);
  if (yawRate.length) console.log(`  giro del bacino (ossa)  °/fotogramma: p50 ${r2(q(yawRate, .5))} p99 ${r2(q(yawRate, .99))} max ${r2(q(yawRate, 1))} · fotogrammi oltre 12°: ${yawRate.filter(v => v > 12).length} su ${yawRate.length}`);
}
// racchetta ↔ palla nel fotogramma del colpo (centro delle corde disegnato): chi ha colpito = lh cambia
{ const D = [[], []]; const iR = base + (NR - 1)*3;
  for (let f = 1; f < F.length; f++){ if (F[f].ph !== 3 || F[f - 1].ph !== 3 || F[f].lh === F[f - 1].lh) continue; const k = F[f].lh; // chi ha appena colpito
    // palla e corde nel fotogramma PRIMA del colpo e in quello del colpo: il minimo dei due
    let best = Infinity; for (const g of [f - 1, f]){ const o = F[g].A[k], b = F[g].ball; if (Number.isFinite(o[iR])) best = Math.min(best, Math.hypot(o[iR] - b[0], o[iR + 1] - b[1], o[iR + 2] - b[2])); }
    if (best < Infinity) D[k].push(best); }
  for (const [k, nome] of [[0, 'chi gioca'], [1, 'CPU']]) console.log(`\n[${nome}] centro delle corde ↔ palla al colpo (m): n ${D[k].length} · p50 ${r2(q(D[k], .5))} · p90 ${r2(q(D[k], .9))} · max ${r2(q(D[k], 1))} · oltre 0,5 m: ${D[k].filter(v => v > .5).length} · oltre 1 m: ${D[k].filter(v => v > 1).length}`);
}
