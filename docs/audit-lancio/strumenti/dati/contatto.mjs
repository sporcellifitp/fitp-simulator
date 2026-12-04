// Dove colpisce chi gioca (distanza dalla rete), quanto dopo il rimbalzo e a che altezza, per edizione e livello. Sola lettura.
const ROOT = new URL('../../../../natpf-tennis', import.meta.url).pathname;
const { simulate } = await import(`${ROOT}/scripts/audit/rally-balance.mjs`);
const { edizione, impostaGioco } = await import(`${ROOT}/src/natpf/natpf_edition.js`);
const arg = k => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1];
if (arg('gioco')) impostaGioco(Object.fromEntries(arg('gioco').split(',').map(p => { const [k, v] = p.split(':'); return [k, +v]; })));
const q = (a, f) => { const s = [...a].sort((x, y) => x - y); return s.length ? +s[Math.min(s.length - 1, Math.floor(f*s.length))].toFixed(2) : null; };
for (const [difficulty, profile] of (arg('combos') || 'bambini/bambino,casual/bambino,casual/amatore,pro/amatore').split(',').map(s => s.split('/'))){
  const Z = [], Y = [], AB = [], VOL = [0, 0], PL = {};
  for (const seed of [7, 11]){
    let last = null, tB = null, lastPlan = null;
    simulate({ profile, difficulty, points: +(arg('points') || 150), seed, onStep: e => {
      const b = e.ball; if (!b.inPlay || e.phase !== 'RALLY'){ last = null; return; }
      if (b.lastHitter === 'opponent' && tB == null && b.bounceCountOnCurrentSide >= 1 && b.pos.z > 0) tB = e.elapsedTime;
      const pl = e.natpfPlan; if (pl && pl !== lastPlan){ lastPlan = pl; PL[pl.kind] = (PL[pl.kind] || 0) + 1; }
      if (b.lastHitter !== last){
        if (b.lastHitter === 'player' && last === 'opponent'){ Z.push(Math.abs(e.player.pos.z)); Y.push(e.natpfLastRacket?.contactY ?? NaN); VOL[tB == null ? 1 : 0]++; if (tB != null) AB.push(e.elapsedTime - tB); }
        if (b.lastHitter === 'opponent') tB = null;
        last = b.lastHitter;
      }
    } });
  }
  console.log(`${edizione().id} ${arg('gioco') || ''} ${difficulty}/${profile}: z impatto p10/p50/p90 ${q(Z, .1)}/${q(Z, .5)}/${q(Z, .9)} m · altezza p50 ${q(Y.filter(Number.isFinite), .5)} · dopo il rimbalzo p10/p50/p90 ${q(AB, .1)}/${q(AB, .5)}/${q(AB, .9)} s · al volo ${(100*VOL[1]/(VOL[0] + VOL[1])).toFixed(1)}% · piani ${JSON.stringify(PL)}`);
}
