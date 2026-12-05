// Audit per il lancio (04/12/2026) · movimento dei personaggi in campo (docs/audit-lancio/rilievi/movimento.md).
// R2, gioco.rientroGiusto: dopo il proprio colpo chi gioca non scatta più via durante l'accompagnamento per poi aspettare
// fermo: resta piantato e rientra «giusto in tempo» (game_engine._natpfRientroGiusto, natpf_movement.startHold).
// R1, gioco.finePuntoMorbido: a punto finito nessuno diventa una statua nello stesso passo e nessuno compare di colpo sul
// posto del servizio: chi correva frena e nella pausa tutti ci vanno a piedi (natpf_movement.pausaStep,
// game_engine._natpfPausaPasso). Punteggio, fasi, tempi e posti al servizio restano quelli: stessa partita.
// Solo nel generico: la fiera resta com'era (la sua impronta è in natpf-b86-cpu-servizio.test.mjs).
// Motore vero senza disegno: quello che si vede a schermo non è provato qui.
// node --import ./test/register.mjs --test test/natpf-audit-movimento.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHeadlessEngine } from '../scripts/audit/headless-engine.mjs';
import { simulate } from '../scripts/audit/rally-balance.mjs';
import * as NM from '../src/natpf/natpf_movement.js';
import * as NI from '../src/natpf/natpf_impact.js';
import { rientroGiusto, RIENTRO, finePuntoMorbido, impostaEdizione, impostaGioco, GIOCO_FIERA } from '../src/natpf/natpf_edition.js';
import GENERICO from '../src/natpf/edizioni/generico.js';
import TORINO from '../src/natpf/edizioni/torino-2026.js';

const q = (a, f) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(f*s.length))] : null; };
// con un'edizione (e valori di gioco forzati) e poi di nuovo quella delle prove
const con = (edizione, gioco, fn) => { impostaEdizione(edizione); impostaGioco(gioco); try { return fn(); } finally { impostaEdizione(null); impostaGioco(null); } };

test('rientroGiusto: Super Shot sì, la fiera no (e un pacchetto che non lo dice gioca come la fiera)', () => {
  assert.equal(GIOCO_FIERA.rientroGiusto, 0);
  assert.equal(rientroGiusto(TORINO), false);
  assert.equal(rientroGiusto(GENERICO), true);
  assert.equal(rientroGiusto({}), false);
  assert.equal(rientroGiusto(), false, 'le prove girano con la fiera');
  assert.ok(RIENTRO.pianta > 0 && RIENTRO.pianta < .36, 'piantato meno dell\'accompagnamento (0,36 s)');
});

// chi gioca ha appena colpito: palla lanciata dall'altra parte e posto del rientro scelto, come nel motore
function dopoIlColpo(difficulty = 'pro'){
  const e = createHeadlessEngine({ difficulty }), a = e.player;
  e.startNewMatch({ showStartBanner: false });
  e.phase = 'RALLY'; e.elapsedTime = 10;
  a.pos.set(3, 0, 11.6); a.vel.set(6, 0, 0); a.natpfRunHold = a.natpfRunBy = 0;
  e.ball.pos.set(3.5, 1, 11.2); e.ball.inPlay = true; e.ball.lastHitter = 'player';
  e._launchBallToTarget(e.ball.pos, e.ball.targetLanding.set(-2, 0, -9.5), 1.1, { topspin: 14 });
  a.targetPos.set(.4, 0, NI.PLAN.baseline);
  return e;
}

test('nel motore: piantato per RIENTRO.pianta secondi, poi arrivo poco prima del rimbalzo della propria palla', () => {
  con('generico', null, () => {
    const e = dopoIlColpo(), a = e.player, R = NM.runProfile(e, a), dt = 1/120;
    const path = NI.predictBall(e.ball), tb = path.find(p => p.bounces === 1).t;
    assert.ok(tb > .8 && tb < 1.5, `rimbalzo dall'altra parte dopo ${tb} s`);
    e._natpfRientroGiusto();
    assert.ok(Math.abs(a.natpfRunHold - (10 + RIENTRO.pianta)) < 1e-9, 'piedi piantati');
    assert.ok(Math.abs(a.natpfRunBy - (10 + tb - RIENTRO.margine)) < 1e-9, `arrivo ${a.natpfRunBy - 10} s dopo il colpo, rimbalzo a ${tb}`);
    assert.equal(a.natpfRunX, a.targetPos.x); assert.equal(a.natpfRunZ, a.targetPos.z);
    assert.equal(a.natpfRunThrough, 0, 'al posto ci si ferma');
    // i passi del motore: frena (era in corsa a 6 m/s), resta lì, poi va al posto senza la velocità massima e ci arriva in tempo
    let top = 0, arrivo = null, x18 = null;
    for (let i = 1; i <= Math.round(tb/dt); i++){
      e.elapsedTime += dt; NM.runStep(e, a, dt, R, a.maxSpeed);
      const t = e.elapsedTime - 10, v = Math.hypot(a.vel.x, a.vel.z);
      if (t <= RIENTRO.pianta + 1e-9){ assert.ok(v <= Math.max(0, 6 - R.decel*t) + 1e-6, `a ${t.toFixed(3)} s frena soltanto: ${v}`); x18 = a.pos.x; }
      else top = Math.max(top, v);
      if (arrivo == null && Math.hypot(a.pos.x - a.targetPos.x, a.pos.z - a.targetPos.z) < .1) arrivo = t;
    }
    assert.ok(x18 > 3 && x18 < 3 + 6*6/(2*R.decel) + .05, `nella pianta solo lo spazio della frenata: x ${x18}`);
    assert.ok(top > 2 && top < .75*a.maxSpeed, `rientro al passo che serve: punta ${top.toFixed(2)} m/s (a tutta ${a.maxSpeed})`);
    assert.ok(arrivo != null && arrivo <= tb && arrivo > .6*tb, `arrivato ${arrivo} s dopo il colpo, la palla rimbalza a ${tb.toFixed(2)} s`);
    // palla corta o colpo al volo dell'avversario vicino: almeno pianta + minimo secondi per arrivare
    const c = dopoIlColpo(), b = c.player;
    c._launchBallToTarget(c.ball.pos, c.ball.targetLanding.set(0, 0, -1.5), .45, { topspin: 4 });
    const tc = NI.predictBall(c.ball).find(p => p.bounces === 1).t;
    c._natpfRientroGiusto();
    assert.ok(b.natpfRunBy - 10 >= RIENTRO.pianta + RIENTRO.minimo - 1e-9 && b.natpfRunBy - 10 >= tc - RIENTRO.margine - 1e-9, `arrivo ${b.natpfRunBy - 10} s, rimbalzo ${tc}`);
    // dove chi gioca non ha accelerazione e frenata (sfida tra due computer; Bambini senza gioco.lentaInerzia, R4) non cambia niente
    for (const set of [x => { x.matchConfig.difficulty = 'bambini'; impostaGioco({ lentaInerzia: 0 }); }, x => { x.isMultiplayer = true; }]){
      const k = dopoIlColpo(); set(k); k._natpfRientroGiusto(); impostaGioco(null);
      assert.equal(k.player.natpfRunHold, 0); assert.equal(k.player.natpfRunBy, 0);
    }
  });
});

test('nella fiera, e nel generico con la regola spenta, dopo il colpo non si tocca niente', () => {
  for (const [ed, gioco] of [['torino-2026', null], ['generico', { rientroGiusto: 0 }]]) con(ed, gioco, () => {
    const e = dopoIlColpo(), a = e.player;
    e._natpfRientroGiusto();
    assert.equal(a.natpfRunHold, 0, ed); assert.equal(a.natpfRunBy, 0, ed);
  });
});

// Partita simulata (profilo «umano»): per ogni colpo di chi gioca la velocità 0,2 s dopo il colpo e i metri fatti nei 0,36 s
// dell'accompagnamento; al colpo della CPU, quanto manca al posto del rientro
function rientri({ difficulty, points = 40, seed = 3001 }){
  const v2 = [], metri = [], manca = [];
  let cur = null;
  const out = simulate({ profile: 'umano', difficulty, points, seed, maxSeconds: 1e6,
    setup: e => {
      const colpo = e._attemptPlayerRallyStrike.bind(e);
      e._attemptPlayerRallyStrike = (...a) => { const n = e.ball.rallyStrokeCount, r = colpo(...a); if (e.ball.rallyStrokeCount > n) cur = { t0: e.elapsedTime, x: e.player.pos.x, z: e.player.pos.z, v: null }; return r; };
      const cpu = e._executeOpponentReturn.bind(e);
      e._executeOpponentReturn = (...a) => { const p = e.player; if (e.ball.lastHitter === 'player' && e.ball.rallyStrokeCount > 1) manca.push(Math.hypot(p.targetPos.x - p.pos.x, p.targetPos.z - p.pos.z)); return cpu(...a); };
    },
    onStep: e => {
      if (!cur) return;
      if (!(e.phase === 'RALLY' && e.ball.inPlay && e.ball.lastHitter === 'player')){ cur = null; return; }
      const dt = e.elapsedTime - cur.t0, p = e.player;
      if (cur.v == null && dt >= .2) cur.v = Math.hypot(p.vel.x, p.vel.z);
      if (dt >= .36){ v2.push(cur.v); metri.push(Math.hypot(p.pos.x - cur.x, p.pos.z - cur.z)); cur = null; }
    } });
  return { n: v2.length, v2: q(v2, .5), v2p90: q(v2, .9), metri: q(metri, .5), metriP90: q(metri, .9), alPosto: manca.filter(d => d < .3).length/Math.max(1, manca.length), punti: out.points };
}

test('partita simulata, Super Shot: 0,2 s dopo il colpo sotto 1,2 m/s, meno di 0,6 m nell\'accompagnamento, al posto quando la CPU colpisce', () => {
  for (const difficulty of ['casual', 'pro']){
    // (misurato il 04/12, 40 punti: 0,73–0,80 m/s e 0,42–0,46 m, mediana e 90° percentile; prima 4,6–5,0 m/s e 1,45–1,65 m;
    // al posto entro 0,3 m quando la CPU colpisce: 99 % a Media, 87 % a Esperto, prima 99 % e 95 %)
    const r = con('generico', null, () => rientri({ difficulty }));
    assert.ok(r.n > 100 && r.punti === 40, JSON.stringify(r));
    assert.ok(r.v2 < 1.2 && r.v2p90 < 1.2, `${difficulty}: velocità a +0,2 s ${r.v2} (p90 ${r.v2p90})`);
    assert.ok(r.metri < .6 && r.metriP90 < .6, `${difficulty}: metri nell'accompagnamento ${r.metri} (p90 ${r.metriP90})`);
    assert.ok(r.alPosto >= .8, `${difficulty}: al posto al colpo della CPU ${r.alPosto}`);
  }
});

test('partita simulata, fiera e generico con la regola spenta: lo scatto di sempre', () => {
  for (const [ed, gioco] of [['torino-2026', null], ['generico', { rientroGiusto: 0 }]]){
    const r = con(ed, gioco, () => rientri({ difficulty: 'pro' }));
    assert.ok(r.n > 100, JSON.stringify(r));
    assert.ok(r.v2 > 4 && r.metri > 1.2, `${ed}: ${JSON.stringify(r)}`);
  }
});

// ---------------------------------------------------------------------------------------------------------------
// R1 · pausa tra i punti (gioco.finePuntoMorbido)
const P = NM.PAUSA, QUATTRO = ['player', 'playerPartner', 'opponent', 'opponentPartner'];
const vel = a => Math.hypot(a.vel.x, a.vel.z);

test('finePuntoMorbido: Super Shot sì, la fiera no (e un pacchetto che non lo dice gioca come la fiera)', () => {
  assert.equal(GIOCO_FIERA.finePuntoMorbido, 0);
  assert.equal(finePuntoMorbido(TORINO), false);
  assert.equal(finePuntoMorbido(GENERICO), true);
  assert.equal(finePuntoMorbido({}), false);
  assert.equal(finePuntoMorbido(), false, 'le prove girano con la fiera');
  // tempi dentro la pausa del motore (2,15 s) e frenata più dolce di ogni frenata dello scambio (16 m/s² la più dolce)
  assert.ok(P.attesa > 0 && P.attesa < .5 && P.entro > 1.5 && P.entro < 2.15 && P.decel < 16 && P.accel <= P.decel && P.passo < P.corsa);
});

test('posti del servizio: gli stessi numeri di _setupPointServe, per chi batte e per il lato', () => {
  for (const server of ['player', 'opponent']) for (const deuceSide of [true, false]){
    const e = createHeadlessEngine({ difficulty: 'pro' });
    e.startNewMatch({ showStartBanner: false });
    e.score.server = server; e.score.deuceSide = deuceSide;
    const Q = e._natpfPostiServizio(), q0 = Object.fromEntries(QUATTRO.map(k => [k, [...Q[k]]]));
    e._setupPointServe({ showBanner: false });
    for (const k of QUATTRO) assert.deepEqual(q0[k], [e[k].pos.x, e[k].pos.z], `${k}, batte ${server}, lato ${deuceSide}`);
    assert.equal(e._natpfPostiServizio(), Q, 'un solo oggetto, riusato');
  }
});

// un attore finto con i soli campi che il passo usa
const attore = (x, z, vx, vz, sideSign = 1) => { const a = { pos: { x, z }, vel: { x: vx, z: vz, set(X, Y, Z){ this.x = X; this.z = Z; } }, sideSign, stridePhase: 0 }; return a; };
// n passi; controlla a ogni passo che la velocità sia quella dello spostamento e cambi entro il limite
function passi(a, n, dt, tx, tz, t0, limite = P.decel){
  for (let i = 0; i < n; i++){
    const x = a.pos.x, z = a.pos.z, vx = a.vel.x, vz = a.vel.z;
    NM.pausaStep(a, dt, tx, tz, P.entro - (t0 + i*dt));
    assert.ok(Math.abs((a.pos.x - x)/dt - a.vel.x) < 1e-9 && Math.abs((a.pos.z - z)/dt - a.vel.z) < 1e-9, 'la velocità è quella dello spostamento');
    assert.ok(Math.hypot(a.vel.x - vx, a.vel.z - vz) <= limite*dt + 1e-9, `passo ${i}: cambio di velocità ${Math.hypot(a.vel.x - vx, a.vel.z - vz)/dt} m/s²`);
  }
}

test('pausaStep, solo frenata: chi correva a 5 m/s dopo 10 passi corre ancora (3–5 m/s), poi si ferma in meno di mezzo secondo', () => {
  const a = attore(2, -10, 5, 0, -1), dt = 1/120;
  passi(a, 10, dt, NaN, NaN, 0);
  assert.ok(vel(a) > 3 && vel(a) < 5, `dopo 10 passi ${vel(a)} m/s`);
  assert.ok(Math.abs(vel(a) - (5 - P.decel*10*dt)) < 1e-9, 'frenata costante');
  passi(a, 110, dt, NaN, NaN, 10*dt);
  assert.equal(vel(a), 0, 'fermo dopo 1 s');
  assert.ok(Math.abs(a.pos.x - (2 + 25/(2*P.decel))) < .03 && a.pos.z === -10, `spazio di frenata: x ${a.pos.x}`);
  assert.ok(a.stridePhase > 0, 'i passi contati (stridePhase)');
  // fermo resta fermo
  const b = attore(1, 11, 0, 0); passi(b, 60, dt); assert.deepEqual([b.pos.x, b.pos.z, vel(b)], [1, 11, 0]);
});

test('pausaStep, verso il posto: vicino si va al passo, lontano si corre quanto serve; arrivo entro PAUSA.entro, fermi', () => {
  for (const dt of [1/120, 1/60]) for (const [d, piano] of [[.6, true], [1.6, true], [3.3, false], [6, false]]){
    const a = attore(0, 11.5, 0, 0), n = Math.round((2.15 - P.attesa)/dt);
    let top = 0;
    for (let i = 0; i < n; i++){ passi(a, 1, dt, d, 11.5, P.attesa + i*dt, P.decel); top = Math.max(top, vel(a)); }
    assert.ok(Math.abs(a.pos.x - d) <= P.arrivo + .01 && Math.abs(a.pos.z - 11.5) < 1e-9 && vel(a) < .05, `${d} m (dt ${dt}): arrivato a ${a.pos.x}, velocità ${vel(a)}`);
    assert.ok(top <= P.corsa + 1e-9 && (piano ? top <= P.passo + 1e-9 : top > P.passo), `${d} m: punta ${top} m/s`);
  }
  // troppo lontano: al massimo, senza superarlo, e alla fine manca un pezzo (lo fa il salto di sempre)
  const a = attore(-5, 11, 0, 0), dt = 1/120; let top = 0;
  for (let i = 0; i < Math.round((2.15 - P.attesa)/dt); i++){ passi(a, 1, dt, 5, 11, P.attesa + i*dt); top = Math.max(top, vel(a)); }
  assert.ok(Math.abs(top - P.corsa) < 1e-9 && a.pos.x > 3 && a.pos.x < 5, `10 m: punta ${top}, arrivato a ${a.pos.x}`);
  // chi correva dalla parte opposta prima frena (entro il limite), poi torna
  const b = attore(0, 11.5, -8, 0);
  passi(b, Math.round((2.15 - P.attesa)/dt), dt, 2, 11.5, P.attesa);
  assert.ok(Math.abs(b.pos.x - 2) < .2, `torna al posto: ${b.pos.x}`);
});

test('pausaStep: frenando non si passa la rete e non si esce dai lati e dal fondo', () => {
  const dt = 1/120;
  for (const s of [1, -1]){
    const rete = attore(0, s*2, 0, -s*9, s); for (let i = 0; i < 240; i++) NM.pausaStep(rete, dt);
    assert.ok(rete.pos.z*s >= P.rete - 1e-9 && rete.pos.z*s < P.rete + .2 && vel(rete) < .05, `verso la rete (lato ${s}): z ${rete.pos.z}`);
    const fondo = attore(0, s*16.5, 0, s*9, s); for (let i = 0; i < 240; i++) NM.pausaStep(fondo, dt);
    assert.ok(fondo.pos.z*s <= P.fondo + 1e-6, `verso il fondo: z ${fondo.pos.z}`);
    const lato = attore(s*7, s*11, s*9, 0, s); for (let i = 0; i < 240; i++) NM.pausaStep(lato, dt);
    assert.ok(Math.abs(lato.pos.x) <= P.lato + 1e-6, `di lato: x ${lato.pos.x}`);
  }
});

// motore a punto appena finito: la CPU correva di lato a 5 m/s, chi gioca era fermo lontano dal suo posto
function finePunto({ vince = 'player', setup = null } = {}){
  const e = createHeadlessEngine({ difficulty: 'pro' });
  e.startNewMatch({ showStartBanner: false });
  setup?.(e);
  e.phase = 'RALLY'; e.ball.inPlay = true; e.ball.rallyStrokeCount = 4;
  e.opponent.pos.set(1, 0, -11.5); e.opponent.vel.set(5, 0, 0);
  e.player.pos.set(-3, 0, 10); e.player.vel.set(0, 0, 0);
  e._awardPoint(vince, 'Out');
  return e;
}
// passi della pausa fino al servizio: quanti, il salto di ognuno nel passo del servizio, la frenata più forte
function finoAlServizio(e, dt = 1/120){
  let n = 0, frenata = 0; const salto = {};
  while (e.phase === 'POINT_OVER' && n < 600){
    const prima = QUATTRO.map(k => [e[k].pos.x, e[k].pos.z, vel(e[k])]);
    e.step(dt); n++;
    QUATTRO.forEach((k, i) => { if (e.phase === 'POINT_OVER') frenata = Math.max(frenata, (prima[i][2] - vel(e[k]))/dt); else salto[k] = Math.hypot(e[k].pos.x - prima[i][0], e[k].pos.z - prima[i][1]); });
  }
  return { n, salto, frenata };
}

test('nel motore, Super Shot: a punto finito la CPU frena invece di bloccarsi, tutti vanno al posto, al servizio nessun salto', () => {
  con('generico', null, () => {
    const e = finePunto(), o = e.opponent, dt = 1/120;
    assert.equal(e.phase, 'POINT_OVER');
    assert.equal(vel(o), 5, 'nel passo del punto la velocità resta');
    for (let i = 0; i < 10; i++) e.step(dt);
    assert.ok(vel(o) > 3 && vel(o) < 5, `10 passi dopo: ${vel(o)} m/s`);
    assert.ok(o.pos.x > 1.3 && o.pos.z === -11.5, 'continua dove correva');
    assert.deepEqual([e.player.pos.x, e.player.pos.z], [-3, 10], `chi era fermo aspetta ${P.attesa} s`);
    const Q = e._natpfPostiServizio(), r = finoAlServizio(e, dt);
    assert.equal(e.phase, 'SERVE_STANCE');
    for (const k of QUATTRO){
      assert.ok(r.salto[k] <= P.arrivo + .02, `${k}: salto al servizio ${r.salto[k]} m`);
      assert.deepEqual([e[k].pos.x, e[k].pos.z, vel(e[k])], [Q[k][0], Q[k][1], 0], `${k} sul posto esatto, fermo`);
    }
    // (gioco.pausaRincorsa: chi è lontano dal posto, qui chi gioca, ci va con il passo svelto NM.PAUSA_RINCORSA)
    assert.ok(r.frenata <= NM.PAUSA_RINCORSA.decel + 1e-6, `frenata più forte nella pausa ${r.frenata} m/s²`);
    // il passo dopo il servizio non tocca niente (la pausa è chiusa)
    e.step(dt); assert.equal(e.natpfPausa, false); assert.equal(vel(e.player), 0);
  });
});

test('nel motore: stessi tempi con la regola accesa e spenta, e nella fiera le statue e il salto di sempre', () => {
  const passi = (ed, gioco) => con(ed, gioco, () => { const e = finePunto(); return { e, v: vel(e.opponent), ...finoAlServizio(e) }; });
  const ss = passi('generico', null), spento = passi('generico', { finePuntoMorbido: 0 }), fiera = passi('torino-2026', null);
  assert.equal(ss.n, fiera.n, 'il servizio si prepara nello stesso passo'); assert.equal(spento.n, fiera.n);
  assert.ok(Math.abs(ss.n/120 - 2.15) < .02, `pausa di ${ss.n/120} s`);
  for (const r of [spento, fiera]){
    assert.equal(r.v, 0, 'fermi nel passo del punto');
    assert.ok(r.salto.opponent > 1 && r.salto.player > 3, `salto al servizio ${JSON.stringify(r.salto)}`);
  }
  // punteggio e posti al servizio uguali
  assert.deepEqual(ss.e.score, fiera.e.score);
  for (const k of QUATTRO) assert.deepEqual([ss.e[k].pos.x, ss.e[k].pos.z], [fiera.e[k].pos.x, fiera.e[k].pos.z], k);
  // allenamento, eventi, scambi di prova e demo: come sempre anche in Super Shot
  con('generico', null, () => {
    for (const setup of [e => { e.natpfUi = { training: { active: true } }; }, e => { e.natpfUi = { events: { active: true } }; }, e => { e.natpfUi = { trial: { active: true } }; }, e => { e.autoPlayMode = true; }])
      assert.equal(vel(finePunto({ setup }).opponent), 0);
  });
});

test('nel motore, Super Shot, partita finita: la frenata dell\'ultimo punto e poi fermi dove sono (niente cammino)', () => {
  con('generico', null, () => {
    const e = finePunto(), o = e.opponent, dt = 1/120;
    e.phase = 'MATCH_OVER';   // (come quando il punto chiude la partita: _awardPoint cambia la fase dopo aver contato il punto)
    for (let i = 0; i < 10; i++) e.step(dt);
    assert.ok(vel(o) > 3 && vel(o) < 5, `frena: ${vel(o)}`);
    for (let i = 0; i < 60; i++) e.step(dt);
    assert.equal(vel(o), 0); assert.equal(e.natpfPausa, false, 'pausa chiusa');
    const x = o.pos.x, px = e.player.pos.x;
    assert.ok(Math.abs(x - (1 + 25/(2*P.decel))) < .05, `fermo dopo lo spazio di frenata: ${x}`);
    for (let i = 0; i < 240; i++) e.step(dt);
    assert.equal(o.pos.x, x); assert.equal(px, -3); assert.equal(e.player.pos.x, -3, 'nessuno va ai posti del servizio');
  });
});

test('sfida tra due computer, Super Shot: sul computer del P2 lo stesso cammino, e al servizio dell\'host nessuno corre sul posto', () => {
  con('generico', null, () => {
    const e = createHeadlessEngine({ difficulty: 'pro' }), dt = 1/120;
    e.startNewMatch({ showStartBanner: false });
    e.isMultiplayer = true; e.playerRole = 'p2';
    // il punto lo chiude l'host: fase, tempo e punteggio arrivano con lo snapshot
    e.phase = 'POINT_OVER'; e.phaseTimer = 0; e.ball.inPlay = false; e.score.server = 'opponent'; e.score.deuceSide = false;
    e.opponent.pos.set(1, 0, -11.5); e.opponent.vel.set(5, 0, 0); e.player.pos.set(-3, 0, 10); e.player.vel.set(0, 0, 0);
    for (let i = 0; i < 10; i++) e.step(dt);
    assert.ok(vel(e.opponent) > 3 && vel(e.opponent) < 5, 'frena, non si blocca');
    for (let i = 0; i < 120; i++) e.step(dt);
    assert.equal(e.phase, 'POINT_OVER', 'il servizio non lo prepara il P2');
    assert.ok(vel(e.player) > 1, `in cammino verso il posto: ${vel(e.player)} m/s`);
    const Q = e._natpfPostiServizio(), d = Math.hypot(Q.player[0] - e.player.pos.x, Q.player[1] - e.player.pos.z);
    assert.ok(d < Math.hypot(Q.player[0] + 3, Q.player[1] - 10), 'più vicino al posto');
    // snapshot dell'host con il servizio pronto mentre qualcuno cammina ancora: fermi (le gambe non corrono sul posto)
    e.phase = 'SERVE_STANCE'; e.step(dt);
    for (const k of QUATTRO) assert.equal(vel(e[k]), 0, k);
    assert.equal(e.natpfPausa, false);
  });
  // nella fiera sul computer del P2 fermi per tutta la pausa, come sempre
  const e = createHeadlessEngine({ difficulty: 'pro' });
  e.startNewMatch({ showStartBanner: false }); e.isMultiplayer = true; e.playerRole = 'p2'; e.phase = 'POINT_OVER'; e.opponent.vel.set(5, 0, 0);
  const x = e.opponent.pos.x; e.step(1/120);
  assert.equal(vel(e.opponent), 0); assert.equal(e.opponent.pos.x, x);
});

// Partita simulata: velocità persa nel passo del punto e salto nel passo del servizio, per chi gioca e per la CPU
function pause({ difficulty = 'pro', points = 40, seed = 3001 } = {}){
  const persa = [], salto = [];
  let prima = null;
  const out = simulate({ profile: 'umano', difficulty, points, seed, maxSeconds: 1e6,
    setup: e => {
      const award = e._awardPoint.bind(e);
      e._awardPoint = (w, y) => { const v = [vel(e.player), vel(e.opponent)], r = award(w, y); persa.push(v[0] - vel(e.player), v[1] - vel(e.opponent)); return r; };
      const passo = e.step;
      e.step = dt => { prima = e.phase === 'POINT_OVER' ? [e.player.pos.x, e.player.pos.z, e.opponent.pos.x, e.opponent.pos.z] : null; passo(dt);
        if (prima && e.phase === 'SERVE_STANCE') salto.push(Math.hypot(e.player.pos.x - prima[0], e.player.pos.z - prima[1]), Math.hypot(e.opponent.pos.x - prima[2], e.opponent.pos.z - prima[3])); };
    } });
  return { partita: { rallies: out.rallies, reasons: out.reasons, won: out.won, points: out.points }, bloccati: persa.filter(v => v > 2).length/persa.length, persaMax: Math.max(...persa),
    salto50: q(salto, .5), salto90: q(salto, .9), saltoMax: q(salto, 1), n: salto.length };
}

test('partita simulata, Super Shot: nessuno si blocca in corsa, salto al servizio sotto 5 cm nel 90 % dei casi, e la partita è la stessa', () => {
  // (misurato il 04/12, Esperto, 40 punti: bloccati in corsa oltre 2 m/s 0 % (prima 45 %), salto mediano 0,02 m (prima 2,3 m))
  const ss = con('generico', null, () => pause()), spento = con('generico', { finePuntoMorbido: 0 }, () => pause());
  assert.ok(ss.n > 60 && spento.n === ss.n, `${ss.n} pause`);
  assert.equal(ss.bloccati, 0); assert.ok(ss.persaMax <= 1e-9, `velocità persa nel passo del punto ${ss.persaMax}`);
  assert.ok(ss.salto50 < .05 && ss.salto90 < .05 && ss.saltoMax < 2.5, JSON.stringify(ss));
  assert.ok(spento.bloccati > .2 && spento.salto50 > 1.2, `prima: ${JSON.stringify({ ...spento, partita: 0 })}`);
  // tra un punto e l'altro si cammina soltanto: scambi, motivi dei punti e punti vinti identici con la regola spenta
  assert.deepEqual(ss.partita, spento.partita);
});
