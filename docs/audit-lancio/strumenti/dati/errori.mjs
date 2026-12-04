// Punti persi da chi gioca con un proprio colpo fuori o in rete: con che voto, a che colpo dello scambio, per quale causa.
// Uso: cd natpf-tennis && NATPF_EDIZIONE=generico node --import ./test/register.mjs <questo file> [--points=200]
const ROOT = new URL('../../../../natpf-tennis', import.meta.url).pathname;
const { simulate } = await import(`${ROOT}/scripts/audit/rally-balance.mjs`);
const { edizione } = await import(`${ROOT}/src/natpf/natpf_edition.js`);
const arg = k => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1];
const points = +(arg('points') || 200), seeds = (arg('seeds') || '7,11,23').split(',').map(Number);
const combos = (arg('combos') || 'bambini/bambino,casual/bambino,casual/amatore,evento/amatore,pro/amatore,pro/tennista,leggenda/amatore,leggenda/tennista').split(',').map(s => s.split('/'));
const rows = [];
for (const [difficulty, profile] of combos){
  const T = { pts: 0, own: 0, byGrade: {}, hot: 0, cold: 0, perfHot: 0, perfCold: 0, cause: {}, failed: 0, pushed: 0, clean: 0, press: [], q: [], tAbs: [], superN: 0, superWin: 0, shots: 0, lastSuperAt: null, supPts: 0 };
  for (const seed of seeds){
    let supInPoint = false, lastR = null;
    simulate({ profile, difficulty, points, seed,
      setup: e => {
        const a = e._awardPoint;
        e._awardPoint = (who, why = '') => {
          T.pts++;
          const lr = e.natpfLastRacket, n = e.ball.rallyStrokeCount;
          if (supInPoint){ T.supPts++; if (who === 'player') T.superWin++; } supInPoint = false;
          if (who !== 'player' && e.ball.lastHitter === 'player' && lr && /Out|Net/.test(why)){
            T.own++;
            const g = lr.out?.grade || '?'; T.byGrade[g] = (T.byGrade[g] || 0) + 1;
            const hot = n >= 20; if (hot) T.hot++; else T.cold++;
            if (g === 'PERFECT'){ if (hot) T.perfHot++; else T.perfCold++; }
            const c = lr.cause || (lr.out?.failed ? 'fallito' : (lr.out?.excess > 0 ? 'oltre la finestra (spinta di lato)' : 'dentro la finestra')); T.cause[c] = (T.cause[c] || 0) + 1;
            if (lr.out?.failed) T.failed++; else if (lr.out?.excess > 0) T.pushed++; else T.clean++;
            T.press.push(lr.pressure); T.q.push(lr.quality); T.tAbs.push(Math.abs(lr.out?.t ?? 0));
          }
          return a(who, why);
        };
      },
      onStep: e => { const lr = e.natpfLastRacket; if (lr && lr !== lastR && lr.who === 'player'){ lastR = lr; T.shots++; if (lr.super){ T.superN++; supInPoint = true; } } } });
  }
  const pc = (a, b) => +(100*a/Math.max(1, b)).toFixed(1), med = a => (a.length ? +[...a].sort((x, y) => x - y)[a.length >> 1].toFixed(2) : null);
  const row = { difficulty, profile, punti: T.pts, persiPerErrorePct: pc(T.own, T.pts), voti: Object.fromEntries(Object.entries(T.byGrade).map(([k, v]) => [k, pc(v, T.own)])), conPerfettoPct: pc(T.perfHot + T.perfCold, T.own), perfettoPrima20: T.perfCold, perfettoDal20: T.perfHot,
    dal20Pct: pc(T.hot, T.own), cause: T.cause, falliti: T.failed, spinti: T.pushed, dentroFinestra: T.clean, pressioneMediana: med(T.press), qualitaMediana: med(T.q), tMediana: med(T.tAbs), superOgni100Colpi: +(100*T.superN/Math.max(1, T.shots)).toFixed(2), puntiConSuper: T.supPts, vintiConSuperPct: pc(T.superWin, T.supPts) };
  rows.push(row); console.error(JSON.stringify(row));
}
console.log(JSON.stringify({ edizione: edizione().id, rows }));
