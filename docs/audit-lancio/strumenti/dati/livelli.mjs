// Banco dei rilievi 5 e 6 (docs/audit-lancio/rilievi/dati-natpf.md) nel generico: giocatori simulati, non persone vere.
// Uso: cd natpf-tennis && node --import ./test/register.mjs ../docs/audit-lancio/strumenti/dati/livelli.mjs <parte> [opzioni]
//   lenta [--valori=0,-0.6,-1,-1.6] [--profili=bambino,umano,amatore] [--semi=7,11,23,41] [--punti=200]
//        «Lenta» (livello bambini) con gioco.profonditaLenta forzata: rimbalzo → impatto p10/p50 (rhythm.mjs, 120 punti) e
//        punti vinti
//   sumisura [--profili=amatore,umano,tennista] [--semi=2001,2038] [--dopo=100]
//        «Su misura» da capo: 40 punti, pagina riaperta (eventoRicarica, memoria finta al posto di localStorage), poi --dopo
//        punti: punti vinti dopo la ricarica e k (a 40 punti → riaperta → fine)
//   curva [--k=1,1.5,2] [--profili=tennista] [--semi=2001,2038] [--punti=160]
//        «Su misura» con k fermo (eventoTuning.fixed): punti vinti
// --gioco=assi=0,superRelativo=0  valori forzati (natpf_edition.impostaGioco), come nelle prove
const ROOT = new URL('../../../../natpf-tennis', import.meta.url).pathname;
const { simulate } = await import(`${ROOT}/scripts/audit/rally-balance.mjs`);
const { rhythm } = await import(`${ROOT}/scripts/audit/rhythm.mjs`);
const NE = await import(`${ROOT}/src/natpf/natpf_edition.js`);
const NV = await import(`${ROOT}/src/natpf/natpf_evento.js`);
const NS = await import(`${ROOT}/src/natpf/natpf_skill.js`);
const arg = (k, d) => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const nums = s => String(s).split(',').map(Number), pct = (w, p) => (100*w/Math.max(1, p)).toFixed(1);
const forzati = arg('gioco') ? Object.fromEntries(arg('gioco').split(',').map(kv => { const [k, v] = kv.split('='); return [k, +v]; })) : {};
NE.impostaEdizione('generico');
const parte = process.argv[2];
const mem = new Map();
NV.eventoArchivio({ getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) });

if (parte === 'lenta'){
  const semi = nums(arg('semi', '7,11,23,41')), punti = +arg('punti', 200);
  console.log('profonditaLenta | profilo | rimbalzo → impatto p10 | p50 | punti vinti');
  for (const v of nums(arg('valori', '0,-0.6,-1,-1.6'))){
    NE.impostaGioco({ ...forzati, profonditaLenta: v });
    for (const profile of arg('profili', 'bambino,umano,amatore').split(',')){
      const t = rhythm({ profile, difficulty: 'bambini', points: 120 })['rimbalzo → impatto (s)'];
      let P = 0, W = 0;
      for (const seed of semi){ const o = simulate({ profile, difficulty: 'bambini', points: punti, seed }); P += o.points; W += o.won; }
      console.log(`${v} | ${profile} | ${t.p10} | ${t.p50} | ${pct(W, P)}%`);
    }
  }
} else if (parte === 'sumisura'){
  NE.impostaGioco(Object.keys(forzati).length ? forzati : null);
  for (const profile of arg('profili', 'amatore,umano,tennista').split(',')){
    let P = 0, W = 0; const ks = [];
    for (const seed of nums(arg('semi', '2001,2038'))){
      mem.clear(); NV.eventoRicarica();
      simulate({ profile, difficulty: 'evento', points: 40, seed, maxSeconds: 1e6 });
      const k40 = NS.eventoK(); NV.eventoRicarica(); const k1 = NS.eventoK();
      const o = simulate({ profile, difficulty: 'evento', points: +arg('dopo', 100), seed: seed + 1, maxSeconds: 1e6 });
      P += o.points; W += o.won; ks.push(`${k40.toFixed(2)}→${k1.toFixed(2)}→${NS.eventoK().toFixed(2)}`);
    }
    console.log(`${profile}: ${pct(W, P)}% dei punti dopo i primi 40 e la pagina riaperta (k ${ks.join(', ')})`);
  }
} else if (parte === 'curva'){
  NE.impostaGioco(Object.keys(forzati).length ? forzati : null);
  for (const k of nums(arg('k', '1,1.5,2'))){
    NV.eventoTuning.fixed = k;
    for (const profile of arg('profili', 'tennista').split(',')){
      let P = 0, W = 0;
      for (const seed of nums(arg('semi', '2001,2038'))){ const o = simulate({ profile, difficulty: 'evento', points: +arg('punti', 160), seed, maxSeconds: 1e6 }); P += o.points; W += o.won; }
      console.log(`k ${k} · ${profile}: ${pct(W, P)}% dei punti`);
    }
  }
  delete NV.eventoTuning.fixed;
} else console.log('parte: lenta | sumisura | curva (vedi l\'intestazione)');
