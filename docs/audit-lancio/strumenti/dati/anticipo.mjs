// Esperimento (sola lettura): chi gioca a casa colpisce in anticipo come i visitatori di Torino (+120 ms di mediana, docs/b36/misure-torino.md §5)?
// Tre condizioni sullo stesso profilo: A banco di sempre (anticipo 0) · B anticipo +120 ms senza correzione (generico di oggi)
// · C anticipo +120 ms con la correzione della fiera (ANTICIPATION_S 0,1: latenza −0,1 e natpf.ant 0,1) e «Perfetto» 0,55 in anticipo.
// Uso: cd natpf-tennis && NATPF_EDIZIONE=generico node --import ./test/register.mjs <questo file> [--points=200]
const ROOT = new URL('../../../../natpf-tennis', import.meta.url).pathname;
const { simulate } = await import(`${ROOT}/scripts/audit/rally-balance.mjs`);
const { edizione } = await import(`${ROOT}/src/natpf/natpf_edition.js`);
const arg = k => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1];
const points = +(arg('points') || 200), seeds = (arg('seeds') || '7,11,23').split(',').map(Number);
const levels = (arg('levels') || 'bambini,casual,evento,pro').split(','), profiles = (arg('profiles') || 'bambino,amatore,tennista').split(',');
const bias = +(arg('bias') || .12);
const CONDS = { A: { lat: 0, ant: 0, fair: false }, B: { lat: bias, ant: 0, fair: false }, C: { lat: bias - .1, ant: .1, fair: true }, D: { lat: bias - .1, ant: .1, fair: false } };
const res = [];
for (const difficulty of levels) for (const profile of profiles) for (const [name, c] of Object.entries(CONDS)){
  const T = { pts: 0, won: 0, grades: {}, sup: 0, shots: 0, reasons: {}, whiffs: 0, rallies: [], supWhy: {} };
  for (const seed of seeds){
    let lastR = null;
    const r = simulate({ profile, difficulty, points, seed,
      setup: e => {
        const orig = e._handleUserSwingInput.bind(e);
        e._handleUserSwingInput = sw => orig(sw?.natpf?.aim === 'swing' && e.phase === 'RALLY' ? { ...sw, natpf: { ...sw.natpf, latency: (sw.natpf.latency || 0) + c.lat, ...(c.ant ? { ant: c.ant } : {}) } } : sw);
        // solo il voto «Perfetto» della fiera (game_engine legge natpfUi.fiera.on in _natpfRacketShot): il resto del motore non usa natpfUi nei banchi
        
      },
      onStep: e => { if (c.fair && !e.natpfUi) e.natpfUi = { fiera: { on: true } }; const lr = e.natpfLastRacket; if (lr && lr !== lastR && lr.who === 'player'){ lastR = lr; T.shots++; if (lr.super) T.sup++; else for (const w of lr.superWhy || []) T.supWhy[w] = (T.supWhy[w] || 0) + 1; } } });
    T.pts += r.points; T.won += r.won; T.whiffs += r.whiffs; T.rallies.push(...r.rallies);
    for (const [k, v] of Object.entries(r.grades)) T.grades[k] = (T.grades[k] || 0) + v;
    for (const [k, v] of Object.entries(r.reasons)) T.reasons[k] = (T.reasons[k] || 0) + v;
  }
  const g = T.grades, tot = (g.PERFECT || 0) + (g.EARLY || 0) + (g.LATE || 0) + (g.VERY || 0) + (g.TOO || 0);
  const lost = Object.entries(T.reasons).filter(([k]) => k.startsWith('perso')), nl = lost.reduce((s, [, v]) => s + v, 0);
  const row = { difficulty, profile, cond: name, vinti: +(100*T.won/T.pts).toFixed(1), perfetti: +(100*(g.PERFECT || 0)/Math.max(1, tot)).toFixed(1), early: +(100*(g.EARLY || 0)/Math.max(1, tot)).toFixed(1), very: +(100*(g.VERY || 0)/Math.max(1, tot)).toFixed(1), late: +(100*(g.LATE || 0)/Math.max(1, tot)).toFixed(1),
    vuoto: T.whiffs, superPer100: +(100*T.sup/Math.max(1, T.shots)).toFixed(2), colpi: T.shots, colpiMedi: +(T.rallies.reduce((s, v) => s + v, 0)/T.rallies.length).toFixed(1),
    persiFuori: +(100*lost.filter(([k]) => /Out/.test(k)).reduce((s, [, v]) => s + v, 0)/T.pts).toFixed(1), persiRete: +(100*lost.filter(([k]) => /Net/.test(k)).reduce((s, [, v]) => s + v, 0)/T.pts).toFixed(1), supWhy: T.supWhy, reasons: T.reasons };
  res.push(row);
  console.error(`${edizione().id} ${difficulty}/${profile} ${name}: vinti ${row.vinti}% perfetti ${row.perfetti}% early ${row.early}% very ${row.very}% late ${row.late}% super/100 ${row.superPer100} fuori ${row.persiFuori}% rete ${row.persiRete}% vuoto ${row.vuoto}`);
}
console.log(JSON.stringify({ edizione: edizione().id, bias, rows: res }));
