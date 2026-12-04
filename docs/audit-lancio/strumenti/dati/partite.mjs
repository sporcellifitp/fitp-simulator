// Banco di lettura (sola lettura sul repository): scambi per edizione × livello × profilo del telefono.
// Uso: cd natpf-tennis && NATPF_EDIZIONE=generico node --import ./test/register.mjs <questo file> [--points=250]
const ROOT = new URL('../../../../natpf-tennis', import.meta.url).pathname;
const { simulate } = await import(`${ROOT}/scripts/audit/rally-balance.mjs`);
const { edizione } = await import(`${ROOT}/src/natpf/natpf_edition.js`);
const arg = k => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1];
const points = +(arg('points') || 250), seeds = (arg('seeds') || '7,11,23').split(',').map(Number);
const levels = (arg('levels') || 'bambini,casual,evento,pro,leggenda').split(',');
const profiles = (arg('profiles') || 'bambino,amatore,umano,tennista').split(',');
const q = (a, f) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(f*s.length))] : null; };
const out = { edizione: edizione().id, points, seeds, rows: [] };
for (const difficulty of levels) for (const profile of profiles){
  const R = { difficulty, profile, pts: 0, won: 0, rallies: [], reasons: {}, grades: {}, whiffs: 0, capped: 0,
    cpuKmh: [], react: [], reactBounce: [], plKmh: [], shots: {}, failed: 0, nShots: 0, games: { p: 0, o: 0 } };
  for (const seed of seeds){
    let last = null, tHit = 0, tBounce = null, prevB = 0;
    const r = simulate({ profile, difficulty, points, seed, onStep: e => {
      const b = e.ball; if (!b.inPlay || e.phase !== 'RALLY'){ last = null; return; }
      if (b.lastHitter !== last){
        if (b.lastHitter === 'opponent'){ tHit = e.elapsedTime; tBounce = null; R.cpuKmh.push(Math.hypot(b.vel.x, b.vel.y, b.vel.z)*3.6); }
        else if (b.lastHitter === 'player' && last === 'opponent'){ R.react.push(e.elapsedTime - tHit); if (tBounce != null) R.reactBounce.push(e.elapsedTime - tBounce); R.plKmh.push(Math.hypot(b.vel.x, b.vel.y, b.vel.z)*3.6); }
        else if (b.lastHitter === 'player') R.plKmh.push(Math.hypot(b.vel.x, b.vel.y, b.vel.z)*3.6);
        last = b.lastHitter; prevB = b.bounceCountOnCurrentSide;
      }
      if (b.lastHitter === 'opponent' && tBounce == null && b.bounceCountOnCurrentSide >= 1 && b.pos.z > 0) tBounce = e.elapsedTime;
    } });
    R.pts += r.points; R.won += r.won; R.rallies.push(...r.rallies); R.whiffs += r.whiffs; R.capped += r.capped;
    for (const [k, v] of Object.entries(r.reasons)) R.reasons[k] = (R.reasons[k] || 0) + v;
    for (const [k, v] of Object.entries(r.grades)) R.grades[k] = (R.grades[k] || 0) + v;
    for (const [k, v] of Object.entries(r.racket.shots)){ R.shots[k] = (R.shots[k] || 0) + v; R.nShots += v; }
    R.failed += r.racket.failed;
  }
  const n = R.rallies.length, h = a => ({ p10: q(a, .1), p50: q(a, .5), p90: q(a, .9) });
  const row = { difficulty, profile, punti: R.pts, vinti: +(100*R.won/R.pts).toFixed(1), colpiMedi: +(R.rallies.reduce((s, v) => s + v, 0)/n).toFixed(2),
    scambi: { le2: +(100*R.rallies.filter(x => x <= 2).length/n).toFixed(1), da3a6: +(100*R.rallies.filter(x => x >= 3 && x <= 6).length/n).toFixed(1), da7a12: +(100*R.rallies.filter(x => x >= 7 && x <= 12).length/n).toFixed(1), oltre12: +(100*R.rallies.filter(x => x > 12).length/n).toFixed(1), oltre30: +(100*R.rallies.filter(x => x > 30).length/n).toFixed(1), p50: q(R.rallies, .5), p90: q(R.rallies, .9), max: q(R.rallies, 1) },
    infiniti: R.capped, reasons: R.reasons, grades: R.grades, whiffs: R.whiffs, colpi: R.shots, falliti: +(100*R.failed/Math.max(1, R.nShots)).toFixed(1),
    cpuKmh: h(R.cpuKmh.map(v => +v.toFixed(0))), plKmh: h(R.plKmh.map(v => +v.toFixed(0))), reazione: h(R.react.map(v => +v.toFixed(2))), dopoRimbalzo: h(R.reactBounce.map(v => +v.toFixed(2))) };
  out.rows.push(row);
  console.error(`${out.edizione} ${difficulty}/${profile}: vinti ${row.vinti}% colpi ${row.colpiMedi} reazione p50 ${row.reazione.p50}s cpu ${row.cpuKmh.p50} km/h`);
}
console.log(JSON.stringify(out));
