// B86 · Banco delle due regole del pacchetto «gioco» (natpf_edition.js: cpuImpatto, lancioVy; docs/b86/cpu-servizio.md):
// dove la CPU colpisce la palla (distanza lungo il campo, di lato, altezza, palle prese) e il servizio (colmo del lancio,
// altezza della battuta, km/h, rimbalzo, ace, falli, risposte sbagliate) di chi gioca e della CPU. Motore vero senza disegno
// (simulate di rally-balance.mjs, profili simulati): è una misura del gioco simulato, non di persone vere.
// L'edizione è quella della variabile NATPF_EDIZIONE (test/register.mjs: la fiera se manca):
//   NATPF_EDIZIONE=generico node --import ./test/register.mjs scripts/audit/b86-cpu-servizio.mjs
//        [--difficulty=casual,pro,leggenda] [--profiles=medio,tennista,amatore] [--points=200] [--nsemi=4]
//        [--gioco=cpuImpatto=0.7,lancioVy=6.32]   valori forzati (natpf_edition.impostaGioco): una regola alla volta
//        [--servizio=insegnato]   chi gioca batte il servizio del telefono «con la forma» (servizio.mjs PHONE_SERVES)
//        [--doppio]   doppio contro la CPU (il compagno di chi gioca fa da solo; il compagno della CPU sta a rete)
//        [--json]
//   … scripts/audit/b86-cpu-servizio.mjs --impronta [--edizione=generico] [--gioco=…]   impronta di una partita fissa (medio,
//        Pro, seme 86, 40 punti): punti, scambi, perché, distanza e altezza di ogni colpo della CPU, altezza e velocità di
//        ogni servizio. La prova natpf-b86-cpu-servizio.test.mjs la confronta con quella del gioco di prima nella fiera
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { simulate } from './rally-balance.mjs';
import { phoneServeOf } from './servizio.mjs';
import * as NE from '../../src/natpf/natpf_edition.js';
// (con i valori di sempre se il gioco non ha ancora le regole del pacchetto: serve a misurare il «prima» su una copia di prima)
const { edizione } = NE, impostaGioco = NE.impostaGioco || (() => { throw new Error('--gioco: questo gioco non ha impostaGioco'); });
const cpuImpatto = NE.cpuImpatto || (() => 1.32), lancioVy = NE.lancioVy || (() => 6.32);

const q = (a, f) => { const s = [...a].sort((x, y) => x - y); return s.length ? +s[Math.min(s.length - 1, Math.floor(f*s.length))].toFixed(3) : null; };
const avg = a => (a.length ? +(a.reduce((s, v) => s + v, 0)/a.length).toFixed(3) : null);
const pct = (a, n) => +(100*a/Math.max(1, n)).toFixed(1);
export const SEMI = n => Array.from({ length: n }, (_, i) => 1001 + 37*i);

// una partita simulata con gli agganci: { cpu: [...colpi della CPU], serves: [...servizi], tosses: [...], points, won, reasons }
export function watch({ profile = 'medio', difficulty = 'pro', points = 200, seed = 7, serveModel = null, doppio = false } = {}){
  const R = { cpu: [], serves: [], tosses: [], partner: [], points: 0, won: 0, rallies: [], reasons: {} };
  let toss = null, curServe = null;
  const out = simulate({ profile, difficulty, points, seed, maxSeconds: 1e6,
    serve: serveModel ? (e, rng) => phoneServeOf(serveModel, e, rng) : null,
    setup: e => {
      doppio && e.setMatchFormat('doubles');   // doppio contro la CPU (compagno della CPU a rete)
      const ret = e._executeOpponentReturn.bind(e);
      e._executeOpponentReturn = (a = e.opponent) => {
        const b = e.ball, row = { dz: Math.abs(b.pos.z - a.pos.z), dietro: (b.pos.z - a.pos.z)*Math.sign(-a.pos.z || -1) < 0, dx: Math.abs(b.pos.x - a.pos.x), y: b.pos.y, cpuZ: Math.abs(a.pos.z), volley: (b.bounceCountOnCurrentSide | 0) === 0,
          run: a.vel.length(), stroke: b.rallyStrokeCount };
        const r = ret(a);
        row.kmh = b.vel.length()*3.6; row.kind = e.natpfSkill?.lastCpu?.kind || 'ok';
        (a === e.opponent ? R.cpu : R.partner).push(row);
        return r;
      };
      const hit = e._executeServeHit.bind(e);
      e._executeServeHit = (actor, evt = {}) => {
        const was = e.ball.inPlay, y = e.ball.pos.y, tau = e.ball.vel.y/9.15;
        hit(actor, evt);
        if (was || !e.ball.inPlay) return;
        R.serves.push(curServe = { who: actor === e.player ? 'player' : 'cpu', y, tau, kmh: e.ball.vel.length()*3.6, landX: e.ball.targetLanding.x, landZ: Math.abs(e.ball.targetLanding.z),
          grade: actor === e.player ? e.natpfLastServe?.grade || null : null, res: null });
      };
      const award = e._awardPoint.bind(e);
      e._awardPoint = (who, why = '') => {
        if (curServe && curServe.res == null){
          const n = e.ball.rallyStrokeCount, last = e.ball.lastHitter, server = curServe.who === 'player' ? 'player' : 'opponent';
          curServe.res = n === 1 && who === server ? 'ace' : n === 1 ? 'fallo' : n === 2 && last !== server && who === server ? 'risposta sbagliata' : 'scambio';
          curServe = null;
        }
        return award(who, why);
      };
    },
    onStep: e => {
      // colmo del lancio: quello che la palla raggiungerebbe (dal primo passo del lancio, senza aria come nel motore) e
      // secondi dal lancio al colmo; la battuta di solito arriva prima
      if (e.phase === 'SERVE_TOSS'){ if (!toss){ const v = e.ball.vel.y; toss = { max: e.ball.pos.y + v*v/(2*9.15), tMax: v/9.15 + (e.phaseTimer || 0) }; } }
      else if (toss){ R.tosses.push(toss); toss = null; }
    } });
  return Object.assign(R, { points: out.points, won: out.won, rallies: out.rallies, reasons: out.reasons });
}

const mediana = v => (v.length ? [...v].sort((a, b) => a - b)[v.length >> 1] : null);
// Impronta della partita fissa (la stessa funzione misurata sul gioco di prima: fiera afbcac23abc18ad4)
export function impronta(){
  const r6 = v => Math.round(v*1e6)/1e6, cpu = [], serves = [], chi = [];   // (chi: B98, fuori dall'impronta)
  const out = simulate({ profile: 'medio', difficulty: 'pro', points: 40, seed: 86, setup: e => {
    const ret = e._executeOpponentReturn.bind(e);
    e._executeOpponentReturn = a => { cpu.push([r6(e.ball.pos.z - a.pos.z), r6(e.ball.pos.y)]); return ret(a); };
    const hit = e._executeServeHit.bind(e);
    e._executeServeHit = (a, ev) => { const y = e.ball.pos.y; hit(a, ev); serves.push([r6(y), r6(e.ball.vel.length())]); chi.push(a === e.opponent ? 'cpu' : 'gioca'); };
  } });
  const hash = createHash('sha256').update(JSON.stringify({ rallies: out.rallies, reasons: out.reasons, won: out.won, cpu, serves })).digest('hex').slice(0, 16);
  // (la CPU sta nella metà con z negativa: z palla − z CPU > 0 è la palla davanti a lei, verso la rete)
  const dz = cpu.map(c => Math.abs(c[0])).sort((a, b) => a - b), davanti = cpu.filter(c => c[0] >= 0).map(c => c[0]);
  return { edizione: edizione().id, punti: out.points, vinti: out.won, colpiCpu: cpu.length, servizi: serves.length, hash,
    dzMediana: dz[dz.length >> 1], dzMax: dz.at(-1), davantiMax: Math.max(...davanti), dietro: cpu.length - davanti.length,
    battutaMediana: serves.map(s => s[0]).sort((a, b) => a - b)[serves.length >> 1],
    // B98: altezza mediana della battuta della CPU e di chi gioca (con il colpo in discesa chi gioca batte un po' prima, più in alto)
    battutaCpu: mediana(serves.filter((s, i) => chi[i] === 'cpu').map(s => s[0])), battutaGioca: mediana(serves.filter((s, i) => chi[i] === 'gioca').map(s => s[0])) };
}

export function summary(runs){
  const cpu = runs.flatMap(r => r.cpu), sv = runs.flatMap(r => r.serves), ts = runs.flatMap(r => r.tosses), part = runs.flatMap(r => r.partner);
  const pts = runs.reduce((s, r) => s + r.points, 0), won = runs.reduce((s, r) => s + r.won, 0), ral = runs.flatMap(r => r.rallies);
  const reasons = {}; for (const r of runs) for (const [k, v] of Object.entries(r.reasons)) reasons[k] = (reasons[k] || 0) + v;
  const ground = cpu.filter(c => !c.volley), sideOf = w => { const s = sv.filter(x => x.who === w), n = s.length, c = k => s.filter(x => x.res === k).length;
    return { n, kmh: avg(s.map(x => x.kmh)), y: avg(s.map(x => x.y)), tau: avg(s.map(x => x.tau)), rimbalzoZ: avg(s.map(x => x.landZ)), ace: pct(c('ace'), n), falli: pct(c('fallo'), n), rispostaSbagliata: pct(c('risposta sbagliata'), n) }; };
  // palle di chi gioca che la CPU non tocca (vincenti: la palla passa la CPU o rimbalza due volte) su 100 punti
  const passate = Object.entries(reasons).filter(([k]) => k.startsWith('vinto: Nice Shot')).reduce((s, [, v]) => s + v, 0);
  const erroriCpu = Object.entries(reasons).filter(([k]) => /^vinto: (Out|Net)/.test(k)).reduce((s, [, v]) => s + v, 0);
  return {
    punti: pts, vinti: pct(won, pts), colpiPerPunto: avg(ral), passatePer100: pct(passate, pts), erroriCpuPer100: pct(erroriCpu, pts),
    cpu: { n: cpu.length, dz: { p10: q(cpu.map(c => c.dz), .1), p50: q(cpu.map(c => c.dz), .5), p90: q(cpu.map(c => c.dz), .9) }, dxP50: q(cpu.map(c => c.dx), .5), dxP90: q(cpu.map(c => c.dx), .9),
      yP50: q(cpu.map(c => c.y), .5), yTerraP50: q(ground.map(c => c.y), .5), sotto082: pct(ground.filter(c => c.y < .82).length, ground.length), volee: pct(cpu.length - ground.length, cpu.length), dietro: pct(cpu.filter(c => c.dietro).length, cpu.length),
      cpuZP50: q(cpu.map(c => c.cpuZ), .5), kmh: avg(cpu.map(c => c.kmh)), sbagliate: pct(cpu.filter(c => ['net', 'wide', 'long'].includes(c.kind)).length, cpu.length) },
    compagnoCpu: part.length ? { n: part.length, dzP50: q(part.map(c => c.dz), .5) } : null,
    lancio: { n: ts.length, colmo: q(ts.map(t => t.max), .5), tColmo: q(ts.map(t => t.tMax), .5) },
    servizio: { giocatore: sideOf('player'), cpu: sideOf('cpu') },
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href){
  const arg = k => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : undefined; }, has = k => process.argv.includes(`--${k}`);
  if (arg('edizione')) NE.impostaEdizione(arg('edizione'));
  if (arg('gioco')) impostaGioco(Object.fromEntries(arg('gioco').split(',').map(kv => { const [k, v] = kv.split('='); return [k, Number(v)]; })));
  if (has('impronta')){ console.log(JSON.stringify(impronta())); process.exit(0); }
  const diffs = (arg('difficulty') || 'casual,pro,leggenda').split(','), profiles = (arg('profiles') || 'medio,tennista,amatore').split(',');
  const points = +(arg('points') || 200), seeds = SEMI(+(arg('nsemi') || 4)), serveModel = arg('servizio') || null, doppio = has('doppio');
  const rows = [];
  for (const difficulty of diffs) for (const profile of profiles) rows.push({ difficulty, profile, ...summary(seeds.map(seed => watch({ profile, difficulty, points, seed, serveModel, doppio }))) });
  if (has('json')){ console.log(JSON.stringify({ edizione: edizione().id, cpuImpatto: cpuImpatto(), lancioVy: lancioVy(), seeds, points, serveModel, rows }, null, 1)); }
  else {
    console.log(`edizione ${edizione().id} · cpuImpatto ${cpuImpatto()} · lancioVy ${lancioVy()} · ${seeds.length} semi × ${points} punti${serveModel ? ` · servizio ${serveModel}` : ''}${doppio ? ' · doppio' : ''}`);
    for (const r of rows){
      const c = r.cpu, g = r.servizio.giocatore, s = r.servizio.cpu;
      console.log(`\n${r.difficulty}/${r.profile}  punti ${r.punti}  vinti ${r.vinti}%  colpi/punto ${r.colpiPerPunto}  passate ${r.passatePer100}/100  errori CPU ${r.erroriCpuPer100}/100`);
      console.log(`  CPU colpi ${c.n}  |dz| p10/p50/p90 ${c.dz.p10}/${c.dz.p50}/${c.dz.p90} m  |dx| p50/p90 ${c.dxP50}/${c.dxP90}  y p50 ${c.yP50} (da terra ${c.yTerraP50}, sotto 0,82 ${c.sotto082}%)  volée ${c.volee}%  palla dietro ${c.dietro}%  z CPU p50 ${c.cpuZP50}  ${c.kmh} km/h  sbagliate ${c.sbagliate}%`);
      if (r.compagnoCpu) console.log(`  compagno CPU colpi ${r.compagnoCpu.n}  |dz| p50 ${r.compagnoCpu.dzP50}`);
      console.log(`  lancio n ${r.lancio.n}  colmo p50 ${r.lancio.colmo} m  al colmo dopo ${r.lancio.tColmo} s`);
      console.log(`  servizio giocatore n ${g.n}  ${g.kmh} km/h  battuta a ${g.y} m  τ ${g.tau} s  rimbalzo ${g.rimbalzoZ} m  ace ${g.ace}%  falli ${g.falli}%  risposta sbagliata ${g.rispostaSbagliata}%`);
      console.log(`  servizio CPU      n ${s.n}  ${s.kmh} km/h  battuta a ${s.y} m  τ ${s.tau} s  rimbalzo ${s.rimbalzoZ} m  ace ${s.ace}%  falli ${s.falli}%  risposta sbagliata ${s.rispostaSbagliata}%`);
    }
  }
}
