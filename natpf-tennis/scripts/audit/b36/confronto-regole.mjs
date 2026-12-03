// B36.1 «La punta comanda (interna)» (docs/b73/direzione-b36-1.md) e B36.3 «Cima non credibile → tempo pieno come Classica»
// (B77, docs/b77/direzione-b36-3.md): la stessa misura con le tre regole della direzione, «Classica», «Nuova B36.1» (PRIMA:
// «Nuova» con la B36.3 spenta) e «Nuova B36.3» (DOPO: quella del gioco). SIMULAZIONE (telefono simulato con il braccio,
// giocatori simulati, motore vero senza grafica): non persone.
//   node --import ./test/register.mjs scripts/audit/b36/confronto-regole.mjs matrice   criterio 1 del piano (≈ 2,5 min)
//   node --import ./test/register.mjs scripts/audit/b36/confronto-regole.mjs fuori [stand]   fuori a Esperta e Leggenda (≈ 1 min)
//   node --import ./test/register.mjs scripts/audit/b36/confronto-regole.mjs partite [profili] [livelli] [punti]   (≈ 5 min)
//   node --import ./test/register.mjs scripts/audit/b36/confronto-regole.mjs stand [profili] [livelli] [punti] [visitatori]   (≈ 6 min)
// «stand» (e «fuori stand»): con la «cima come allo stand» (b36/simulati.CIMA_STAND: lo scarto della punta letto con un errore
// normale di deviazione 71,2°, cioè metà dei colpi entro ±48° e 52,7% oltre 45°, i due numeri del registro dello stand del
// 21/11; i giocatori simulati fanno lo stesso gesto con le tre regole, come chi gioca allo stand senza sapere quale è accesa).
// «stand» gioca come allo stand anche le partite: tanti visitatori, ognuno pochi punti (di base 60 visitatori da 8 punti per
// riga: in fiera si gioca un game) e il livello «Evento» che riparte a ogni visitatore.
// In tutte le partite del banco il livello adattivo «Evento» riparte prima di ogni simulazione (natpf_evento.eventoReset):
// altrimenti ricorda la partita di prima (la riga di prima del banco). Le uscite del B36.1 non lo facevano.
// Uscite del 20/11 (B36.1) in scripts/audit/b36/risultati/b36-1-*.txt, del 22/11 (B36.3) in b36-3-*.txt
import { pathToFileURL } from 'node:url';
import * as D from '../direzione-telefono.mjs';
import { simulate, courtStats } from '../rally-balance.mjs';
import { REGOLA, REGOLE_B36, NOME_REGOLA, conRegola, CIMA_STAND } from './simulati.mjs';
import { eventoReset } from '../../../src/natpf/natpf_evento.js';

const pct = (a, b) => (b ? (100*a/b).toFixed(1) : '–');

// matrice della direzione (B35a esteso del B36.0: semi 1–4, tre posizioni, destri e mancini, tre calibrazioni, rimbalzo
// vero) e serie come quote (20 semi). Criterio 1: «piatto» buono ≥ 78% e persona vera ≥ 55%; «insegnato» ≥ 88% e ≥ 62%;
// incrociato e lungolinea scambiati 0% con il gesto buono, ≤ 2% con la persona vera
export function matrice({ models = ['piatto', 'naturale', 'tempo', 'insegnato'], regole = REGOLE_B36 } = {}){
  for (const regola of regole) conRegola(regola, dir => {
    console.log(`\n== direzione «${NOME_REGOLA[regola]}» ==\ngesto                         posizione  giusti  fuori/rete  incr→lung  lung→incr  colpi`);
    for (const noise of ['buono', 'vero']){
      const M = D.matriceB36({ models, noise, dir });
      for (const model of models){
        const all = [], riga = (pos, rs) => { const S = D.sintesi(rs); console.log(`${(`${model} (${noise === 'buono' ? 'gesto buono' : 'persona vera'})`).padEnd(30)}${pos.padEnd(11)}${String(S.giusti).padStart(5)}%${String(S.fuori).padStart(10)}%${String(S.incrLung).padStart(10)}%${String(S.lungIncr).padStart(10)}%${String(S.colpi).padStart(7)}`); };
        for (const [pos, rows] of Object.entries(M)){ const rs = rows.filter(r => r.model === model); all.push(...rs); riga(pos, rs); }
        riga('TUTTE', all);
      }
    }
    console.log('-- serie: lo stesso voluto 14 volte, 20 serie (dritto del destro, scambi di prova, gesto buono, rimbalzo vero) --');
    for (const r of D.serieB36({ semi: 20, models: ['piatto', 'insegnato'], dir })) console.log(`${r.model.padEnd(10)} ${r.want.padEnd(7)} giusti ${String(r.giusti).padStart(3)}% ± ${r.errore}  fuori/rete ${r.fuori}%  (${r.colpi} colpi)`);
  });
  console.log(`\ncolpi con la regola nuova: ${REGOLA.nuova} su ${REGOLA.colpi} (cima non del tutto credibile ${REGOLA.credMeno || 0}, per niente ${REGOLA.credZero || 0})`);
}

// colpi fuori o in rete sul rimbalzo vero: Esperta e Leggenda, da fermi e in corsa (corsa 0,7, palla a 1,6 m), gesto buono e
// persona vera; destri e mancini, tre calibrazioni, semi 1–2. cima 'stand': con la «cima come allo stand».
// «tempo largo» (B36.3): da fermo, errore di tempo con deviazione 1,2 finestre senza limite (circa 4 colpi su 10 oltre la
// finestra): i colpi fuori tempo, dove «Classica» manda fuori di lato e la B36.1 no
export function fuori({ cima = null, regole = REGOLE_B36, livelli = ['pro', 'leggenda'], models = ['naturale', 'insegnato', 'riga'] } = {}){
  const out = [];
  console.log(`${cima === 'stand' ? `== «cima come allo stand» (errore di lettura dello scarto: normale, deviazione ${CIMA_STAND.sd}°) ==\n` : ''}livello   situazione  gesto            rumore  regola        fuori/rete  giusti  oltre 2,5 m  cred<1  cred 0  colpi`);
  for (const difficulty of livelli) for (const [sit, o] of [['da fermo', {}], ['in corsa', { run: .7, lateral: 1.6 }], ['tempo largo', { tempoSd: 1.2 }]]) for (const model of models) for (const noise of ['buono', 'vero']) for (const regola of regole){
    const rows = conRegola(regola, dir => D.audit({ seeds: [1, 2], n: 4, cals: D.CALS_B36, models: [model], noise, difficulty, giudice: 'rimbalzo', dir, cima, ...o })), S = D.sintesi(rows);
    const caduti = rows.filter(r => Number.isFinite(r.x)), larghi = caduti.filter(r => Math.abs(r.x) > 2.5).length, conCred = rows.filter(r => r.cred != null);
    const r = { difficulty, sit, model, noise, regola, fuori: S.fuori, giusti: S.giusti, colpi: S.colpi, larghi: +pct(larghi, caduti.length), credMeno: conCred.length ? +pct(conCred.filter(x => x.cred < 1).length, conCred.length) : null, credZero: conCred.length ? +pct(conCred.filter(x => x.cred === 0).length, conCred.length) : null };
    out.push(r);
    console.log(`${difficulty.padEnd(9)} ${sit.padEnd(11)} ${model.padEnd(16)} ${noise.padEnd(7)} ${NOME_REGOLA[regola].padEnd(13)} ${String(r.fuori).padStart(9)}% ${String(r.giusti).padStart(6)}% ${String(r.larghi).padStart(11)}% ${String(r.credMeno ?? '–').padStart(6)}% ${String(r.credZero ?? '–').padStart(6)}% ${String(r.colpi).padStart(6)}`);
  }
  return out;
}

// partite dei giocatori simulati contro la CPU (rally-balance): punti vinti, colpi per punto, palle oltre 2,5 m dal centro
// (sul bersaglio del motore), quota delle tre celle di 1 m più colpite, punti persi con la propria palla fuori o in rete,
// colpi con la regola nuova e, tra questi, con la punta non del tutto credibile (cred < 1) e per niente (cred 0).
// cima 'stand': «cima come allo stand» (in fondo la distribuzione dello scarto letto, misurata)
export function righePartite({ profili = ['tennista', 'amatore', 'bambino', 'umano', 'medioTel', 'giraTanto', 'giraTanto40'], livelli = ['bambini', 'casual', 'evento', 'pro', 'leggenda'], points = 150, seeds = [7, 11, 23], cima = null, regole = REGOLE_B36 } = {}){
  const righe = [], scarti = [];
  for (const difficulty of livelli) for (const profile of profili) for (const regola of regole){
    const runs = conRegola(regola, dir => seeds.map(seed => { eventoReset(); return simulate({ profile, difficulty, points, seed, dir, cima }); }));
    const pts = runs.reduce((a, r) => a + r.points, 0), won = runs.reduce((a, r) => a + r.won, 0), hits = runs.flatMap(r => r.rallies);
    const L = runs.flatMap(r => r.landings), wide = L.filter(l => Math.abs(l.x) > 2.5).length, cs = courtStats(runs);
    let out = 0; for (const r of runs) for (const [k, v] of Object.entries(r.reasons)) if (/^perso: (Out|Net)/.test(k)) out += v;
    const somma = k => runs.reduce((a, r) => a + (r.direzione[k] || 0), 0), nuovi = somma('nuova'), colpi = somma('colpi');
    if (regola === regole[0]) for (const r of runs) scarti.push(...(r.direzione.scarti || []));
    righe.push({ difficulty, profile, regola, punti: pts, vinti: +pct(won, pts), colpiPunto: +(hits.reduce((a, b) => a + b, 0)/Math.max(1, hits.length)).toFixed(2), larghi: +pct(wide, L.length), top3: cs.top3Pct, persiFuori: +pct(out, pts),
      nuovi, colpi, credMeno: nuovi ? +pct(somma('credMeno'), nuovi) : null, credZero: nuovi ? +pct(somma('credZero'), nuovi) : null });
  }
  const a = scarti.map(Math.abs).sort((x, y) => x - y);
  return { righe, scarti: a.length ? { colpi: a.length, meta: a[a.length >> 1], entro48: +pct(a.filter(v => v <= 48).length, a.length), oltre45: +pct(a.filter(v => v > 45).length, a.length), oltre60: +pct(a.filter(v => v >= 60).length, a.length) } : null };
}
export function partite(o = {}){
  if (o.cima === 'stand') console.log(`== «cima come allo stand»: scarto della punta letto con un errore normale di deviazione ${CIMA_STAND.sd}° (riportato in ±180°); stesso gesto con le tre regole ==`);
  console.log('livello    profilo      regola        punti  vinti%  colpi/p  oltre2,5m%  3celle%  persi fuori/rete%  colpi nuovi   cred<1%  cred0%');
  const { righe, scarti } = righePartite(o);
  for (const r of righe) console.log(`${r.difficulty.padEnd(10)} ${r.profile.padEnd(12)} ${NOME_REGOLA[r.regola].padEnd(13)} ${String(r.punti).padStart(5)} ${r.vinti.toFixed(1).padStart(7)} ${r.colpiPunto.toFixed(2).padStart(8)} ${r.larghi.toFixed(1).padStart(11)} ${String(r.top3).padStart(8)} ${r.persiFuori.toFixed(1).padStart(18)}  ${`${r.nuovi}/${r.colpi}`.padEnd(12)} ${String(r.credMeno ?? '–').padStart(8)} ${String(r.credZero ?? '–').padStart(7)}`);
  // per regola, tutti i profili e i livelli insieme (media semplice delle righe)
  const regole = [...new Set(righe.map(r => r.regola))], media = (rs, k) => (rs.reduce((a, r) => a + r[k], 0)/Math.max(1, rs.length)).toFixed(1);
  console.log('\n-- media delle righe, per regola --\nregola        vinti%  colpi/p  oltre2,5m%  persi fuori/rete%  cred<1%  cred0%');
  for (const g of regole){ const rs = righe.filter(r => r.regola === g), cr = rs.filter(r => r.credMeno != null);
    console.log(`${NOME_REGOLA[g].padEnd(13)} ${media(rs, 'vinti').padStart(6)} ${(rs.reduce((a, r) => a + r.colpiPunto, 0)/rs.length).toFixed(2).padStart(8)} ${media(rs, 'larghi').padStart(11)} ${media(rs, 'persiFuori').padStart(18)} ${(cr.length ? media(cr, 'credMeno') : '–').padStart(8)} ${(cr.length ? media(cr, 'credZero') : '–').padStart(7)}`); }
  for (const lv of [...new Set(righe.map(r => r.difficulty))]){ console.log(`-- ${lv} --`); for (const g of regole){ const rs = righe.filter(r => r.regola === g && r.difficulty === lv);
    console.log(`${NOME_REGOLA[g].padEnd(13)} ${media(rs, 'vinti').padStart(6)} ${(rs.reduce((a, r) => a + r.colpiPunto, 0)/rs.length).toFixed(2).padStart(8)} ${media(rs, 'larghi').padStart(11)} ${media(rs, 'persiFuori').padStart(18)}`); } }
  if (scarti) console.log(`\nscarto della punta letto (colpi del telefono con «${NOME_REGOLA[regole[0]]}», ${scarti.colpi} colpi): metà entro ±${scarti.meta.toFixed(1)}°, entro ±48° ${scarti.entro48}%, oltre 45° ${scarti.oltre45}%, da 60° in su ${scarti.oltre60}%  (stand, 21/11: metà entro ±48°, 52,7% oltre 45°)`);
  return { righe, scarti };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href){
  const [cmd, a, b, c] = process.argv.slice(2), scelte = { ...(a ? { profili: a.split(',') } : {}), ...(b ? { livelli: b.split(',') } : {}), ...(c ? { points: +c } : {}) };
  if (cmd === 'matrice') matrice();
  else if (cmd === 'fuori') fuori({ cima: a === 'stand' ? 'stand' : null });
  else if (cmd === 'partite') partite(scelte);
  else if (cmd === 'stand'){ const [, , , , d] = process.argv.slice(2); partite({ profili: ['bambino', 'amatore', 'umano', 'medioTel', 'tennista'], points: 8, ...scelte, seeds: Array.from({ length: +(d || 60) }, (_, i) => i + 1), cima: 'stand' }); }
  else console.log('uso: confronto-regole.mjs matrice | fuori [stand] | partite [profili] [livelli] [punti] | stand [profili] [livelli] [punti] [visitatori]');
}
