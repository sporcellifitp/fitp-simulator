// B82.2 · Taratura del rimbalzo realistico: game e punti di chi gioca (audit:legend, metrics) con valori di prova al posto
// di REAL_BOUNCE (natpf_rimbalzo.realBounceTuning). Ogni riga in un processo a sé (il motore di prova tiene memoria).
//   NATPF_RIMBALZO=1 node --import ./test/register.mjs scripts/audit/b82-taratura.mjs '{"along":.75}' [--seeds=24]
//     [--cells=pro:medio,pro:umano,casual:medio,leggenda:tennista] [--points=300]
import { realBounceTuning } from '../../src/natpf/natpf_rimbalzo.js';
import { run, metrics, SEEDS, MORE_SEEDS } from './legend.mjs';

const arg = k => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1];
const tuning = JSON.parse(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '{}');
Object.assign(realBounceTuning, tuning);
const seeds = [...SEEDS, ...MORE_SEEDS].slice(0, +(arg('seeds') || 24)), points = +(arg('points') || 300);
const cells = (arg('cells') || 'pro:medio').split(',').map(c => c.split(':'));
const out = { rimbalzo: process.env.NATPF_RIMBALZO === '1' ? 'realistico' : 'di sempre', tuning, seeds: seeds.length, points };
for (const [difficulty, profile] of cells){
  const m = metrics(run({ profile, difficulty, points, seeds }));
  out[`${difficulty}/${profile}`] = { gameG: m.gameG, puntiG: m.puntiG, colpi: m.colpiPerPunto ?? m.colpi, erroriCPU: m.erroriCPU };
}
console.log(JSON.stringify(out));
