// B36.3 (B77, docs/b77/direzione-b36-3.md): i banchi dei giocatori simulati per misurare «Classica», «Nuova B36.1» (prima) e
// «Nuova B36.3» (dopo), anche con la «cima come allo stand».
//   - CIMA_STAND: l'errore di lettura dichiarato (normale, deviazione 71,2°) dà i due numeri del registro dello stand del
//     21/11: metà dei colpi entro ±48°, 52,7% oltre 45°;
//   - senza l'opzione i giocatori simulati sono quelli di sempre (stessi sorteggi: le impronte di natpf-b36-misure, b25, b42
//     restano), con in più la credibilità della punta nell'intenzione, come la manda il telefono;
//   - con la punta credibile (profili di sempre) le partite con «Nuova» B36.3 sono IDENTICHE a quelle della B36.1;
//   - con la «cima come allo stand» metà dei colpi ha la punta non del tutto credibile e con la B36.3 il campo si riapre.
// SIMULAZIONE: giocatori simulati, non persone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate as simulate0, PHONE_PROFILES } from '../scripts/audit/rally-balance.mjs';
import { cimaSimulata, cimaStandEv, CIMA_STAND, REGOLE_B36, NOME_REGOLA, conRegola, contaColpo, rigaRegola } from '../scripts/audit/b36/simulati.mjs';
import { righePartite } from '../scripts/audit/b36/confronto-regole.mjs';
import { mulberry32, gauss } from '../scripts/audit/headless-engine.mjs';
import { faceAimFromDev, faceCredFromDev } from '../src/natpf/natpf_stroke_intent.js';
import { credRules, devOfFace } from '../src/natpf/natpf_direction.js';
import { eventoReset } from '../src/natpf/natpf_evento.js';

// funzione degli errori (Abramowitz e Stegun 7.1.26, errore sotto 1,5e-7): quota di una normale entro ±a
const erf = x => { const t = 1/(1 + .3275911*Math.abs(x)), y = 1 - (((((1.061405429*t - 1.453152027)*t) + 1.421413741)*t - .284496736)*t + .254829592)*t*Math.exp(-x*x); return Math.sign(x)*y; };
const entro = (a, sd) => erf(a/(sd*Math.SQRT2));

test('B36.3, «cima come allo stand»: l’errore dichiarato (normale, 71,2°) dà i due numeri dello stand — metà entro ±48°, 52,7% oltre 45°', () => {
  assert.equal(CIMA_STAND.sd, 71.2);
  // in teoria
  assert.ok(Math.abs(entro(48, CIMA_STAND.sd) - .5) < .003, `entro ±48°: ${entro(48, CIMA_STAND.sd)}`);
  assert.ok(Math.abs((1 - entro(45, CIMA_STAND.sd)) - .527) < .002, `oltre 45°: ${1 - entro(45, CIMA_STAND.sd)}`);
  // … e con i sorteggi dei banchi (chi non mira: piatto voluto 0, polso ±0,45 della mira piena come il «bambino»)
  const rng = mulberry32(77), P = { wristSd: .45 }, N = 40000, dev = [], cred = [];
  for (let i = 0; i < N; i++){ const c = cimaSimulata(P, 0, false, gauss(rng), { errore: gauss(rng)*CIMA_STAND.sd }); dev.push(Math.abs(c.aimDev)); cred.push(c.faceCred);
    assert.ok(Math.abs(c.aimDev) <= 180); assert.equal(c.face, faceAimFromDev(c.aimDev, 17)); assert.equal(c.faceCred, +faceCredFromDev(c.aimDev).toFixed(3)); }
  const q = f => dev.filter(f).length/N, s = [...dev].sort((a, b) => a - b);
  assert.ok(Math.abs(s[N >> 1] - 48) < 1.5, `metà dei colpi entro ±${s[N >> 1]}°`);
  assert.ok(Math.abs(q(v => v > 45) - .527) < .012, `oltre 45°: ${q(v => v > 45)}`);
  // credibilità: circa il 47% dei colpi piena, il 13% in calo, il 40% nulla
  const piena = cred.filter(c => c === 1).length/N, nulla = cred.filter(c => c === 0).length/N;
  assert.ok(Math.abs(piena - .473) < .012 && Math.abs(nulla - .40) < .012, `credibilità piena ${piena}, nulla ${nulla}`);
});

test('B36.3: senza l’opzione la punta simulata è quella di sempre, con in più la credibilità; con l’errore il piatto è quello letto dallo scarto sbagliato', () => {
  const rng = mulberry32(5);
  for (const [nome, P] of Object.entries(PHONE_PROFILES)) for (let i = 0; i < 300; i++){
    const face = i % 3 ? (rng() - .5)*2 : 0, aimed = i % 3 > 0, g = gauss(rng), c = cimaSimulata(P, face, aimed, g);
    // (i numeri del B36.0: piatto tagliato a ±1, scarto dall'inversa del piatto senza il tetto)
    assert.equal(c.aimDev, +devOfFace(c.f, 17).toFixed(1), nome); assert.equal(c.face, Math.max(-1, Math.min(1, c.f)), nome); assert.equal(c.aimFull, 17);
    assert.equal(c.faceCred, +faceCredFromDev(c.aimDev).toFixed(3), nome);
    if (!P.giro) assert.equal(c.faceCred, 1, `${nome}: la punta dei profili di sempre è credibile (scarto ${c.aimDev}°)`);
    const e = cimaSimulata(P, face, aimed, g, { errore: 50 });
    assert.equal(e.f, c.f); assert.ok(Math.abs(e.aimDev - (c.aimDev + 50 > 180 ? c.aimDev + 50 - 360 : c.aimDev + 50)) < .11, `${nome}: ${c.aimDev} + 50 = ${e.aimDev}`);
    assert.equal(e.face, faceAimFromDev(e.aimDev, 17)); assert.equal(e.faceCred, +faceCredFromDev(e.aimDev).toFixed(3));
  }
  // lo stesso errore su un colpo del telefono simulato con il braccio (direzione-telefono.mjs)
  const ev = { side: 'forehand', natpf: { aimDev: 10, aimFull: 17, intent: { shot: 'topspin', face: faceAimFromDev(10), faceCred: 1 } } };
  const m = cimaStandEv(ev, 45);
  assert.deepEqual([m.natpf.aimDev, m.natpf.intent.face, m.natpf.intent.faceCred], [55, faceAimFromDev(55), +faceCredFromDev(55).toFixed(3)]);
  assert.equal(ev.natpf.aimDev, 10, 'il colpo di partenza non cambia');
  assert.equal(cimaStandEv(ev, 0), ev); assert.equal(cimaStandEv({ natpf: { aimDev: null, intent: { face: 0, faceCred: 0 } } }, 30).natpf.aimDev, null, 'lo scarto che manca resta mancante');
  assert.equal(cimaStandEv(ev, 200).natpf.aimDev, -150, 'riportato in ±180°');
});

test('B36.3: le tre regole dei banchi — «Nuova B36.1» è «Nuova» con la B36.3 spenta, solo per la durata della misura', () => {
  assert.deepEqual([...REGOLE_B36], ['classica', 'nuova-b36-1', 'nuova']);
  assert.deepEqual(REGOLE_B36.map(r => NOME_REGOLA[r]), ['Classica', 'Nuova B36.1', 'Nuova B36.3']);
  assert.equal(credRules.off, false);
  assert.deepEqual(REGOLE_B36.map(r => conRegola(r, dir => [dir, credRules.off])), [['classica', false], ['nuova', true], ['nuova', false]]);
  assert.equal(credRules.off, false, 'dopo la misura la B36.3 è di nuovo accesa');
  assert.throws(() => conRegola('nuova-b36-1', () => { throw new Error('x'); })); assert.equal(credRules.off, false, 'anche se la misura fallisce');
  // i conti dei colpi: con «Classica» quelli di sempre; con la regola nuova anche la punta non credibile
  const c = { colpi: 0, nuova: 0 };
  contaColpo({ x: 1 }, c); assert.deepEqual(c, { colpi: 1, nuova: 0 });
  contaColpo({ rule: 'nuova', cred: 1 }, c); contaColpo({ rule: 'nuova', cred: .4 }, c); contaColpo({ rule: 'nuova', cred: 0 }, c);
  assert.deepEqual(c, { colpi: 4, nuova: 3, credMeno: 2, credZero: 1 });
  assert.match(rigaRegola({ colpi: 4, nuova: 3, credMeno: 2, credZero: 1 }), /3 su 4 \(cima non del tutto credibile 2, per niente 1\)/);
  assert.match(rigaRegola({ colpi: 4, nuova: 0 }), /0 su 4 \(con «Classica» sono sempre 0\)/);
});

test('B36.3: con la punta credibile (profili di sempre) le partite con «Nuova» sono identiche a quelle della B36.1, e con «Classica» a quelle di sempre', () => {
  // (il livello adattivo «Evento» ricorda la partita di prima: riparte prima di ogni simulazione, come un visitatore nuovo)
  const simulate = o => { eventoReset(); return simulate0(o); };
  for (const [profile, difficulty] of [['tennista', 'pro'], ['amatore', 'evento'], ['bambino', 'casual'], ['umano', 'leggenda']]){
    const o = { profile, difficulty, points: 14, seed: 5 };
    const dopo = conRegola('nuova', dir => simulate({ ...o, dir })), prima = conRegola('nuova-b36-1', dir => simulate({ ...o, dir }));
    assert.ok(dopo.direzione.nuova > 10, `${profile}: ${JSON.stringify(dopo.direzione)}`);
    assert.deepEqual([dopo.direzione.credMeno, dopo.direzione.credZero], [0, 0], `${profile}: tutti i colpi con la punta credibile`);
    assert.deepEqual(dopo, prima, `${profile} a ${difficulty}: la stessa partita, punto per punto`);
    // «Classica»: né la B36.3 spenta né la variabile dei banchi la cambiano
    const c = simulate(o), c1 = conRegola('nuova-b36-1', () => simulate(o)), cc = conRegola('classica', dir => simulate({ ...o, dir }));
    assert.deepEqual(c1, c); assert.deepEqual(cc, c); assert.deepEqual(c.direzione, { colpi: c.direzione.colpi, nuova: 0 });
    assert.notDeepEqual(dopo.landings, c.landings, `${profile}: con «Nuova» la palla va altrove`);
  }
  // «gira tanto» (40 ± 12°): una parte dei colpi mirati passa i 45°, lì la B36.3 e la B36.1 si separano
  const g = conRegola('nuova', dir => simulate0({ profile: 'giraTanto40', difficulty: 'pro', points: 30, seed: 5, dir }));
  assert.ok(g.direzione.credMeno > 0 && g.direzione.credMeno < g.direzione.nuova, JSON.stringify(g.direzione));
});

test('B36.3, «cima come allo stand»: metà dei colpi con la punta non del tutto credibile; con la B36.3 il campo si riapre verso «Classica»', () => {
  // profili che non mirano e che mirano, a Evento (il livello dello stand), stesso gesto con le tre regole
  const { righe, scarti } = righePartite({ profili: ['bambino', 'amatore'], livelli: ['evento'], points: 110, seeds: [7, 11], cima: 'stand' });
  assert.equal(righe.length, 6);
  // la distribuzione dello scarto letto è quella dichiarata (qui pochi colpi: tolleranza larga; il banco intero la stampa)
  assert.ok(scarti.colpi > 600 && Math.abs(scarti.meta - 48) < 6 && Math.abs(scarti.oltre45 - 52.7) < 6, JSON.stringify(scarti));
  for (const profile of ['bambino', 'amatore']){
    const di = regola => righe.find(r => r.profile === profile && r.regola === regola), C = di('classica'), P = di('nuova-b36-1'), D = di('nuova');
    assert.deepEqual([C.nuovi, C.credMeno], [0, null], `${profile}: «Classica» senza colpi nuovi`);
    assert.ok(P.nuovi > 300 && D.nuovi > 300, `${profile}: colpi con la regola nuova ${P.nuovi}, ${D.nuovi}`);
    assert.deepEqual([P.credMeno, P.credZero], [0, 0], `${profile}: con la B36.3 spenta la credibilità vale sempre 1`);
    assert.ok(D.credMeno > 42 && D.credMeno < 63 && D.credZero > 30 && D.credZero < 50, `${profile}: cred < 1 ${D.credMeno}%, cred 0 ${D.credZero}%`);
    // il campo: con la B36.1 chiuso, con la B36.3 di nuovo aperto (più vicino a «Classica» che alla B36.1)
    assert.ok(P.larghi < C.larghi - 5, `${profile}: con la B36.1 meno palle oltre 2,5 m (${C.larghi}% → ${P.larghi}%)`);
    assert.ok(D.larghi > P.larghi + 3, `${profile}: con la B36.3 le palle oltre 2,5 m risalgono (${P.larghi}% → ${D.larghi}%; «Classica» ${C.larghi}%)`);
  }
  // senza l'opzione niente «cima come allo stand»: nessuno scarto raccolto, partite di sempre
  const n = simulate0({ profile: 'bambino', difficulty: 'casual', points: 8, seed: 7 });
  assert.equal(n.direzione.scarti, undefined);
  // i profili di mouse e tastiera non hanno la punta: l'opzione non li tocca
  assert.deepEqual(simulate0({ profile: 'medio', difficulty: 'casual', points: 8, seed: 7, cima: 'stand' }), simulate0({ profile: 'medio', difficulty: 'casual', points: 8, seed: 7 }));
});
