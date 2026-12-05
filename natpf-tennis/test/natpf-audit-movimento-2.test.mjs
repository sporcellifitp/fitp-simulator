// Audit per il lancio (05/12/2026) · movimento dei personaggi in campo, seconda parte (docs/audit-lancio/rilievi/movimento.md,
// rilievi R3–R8 e il salto residuo della Leggenda al servizio). La prima parte (R1, R2) è in natpf-audit-movimento.test.mjs.
// R4, gioco.lentaInerzia e gioco.compagniInerzia: a «Lenta» (Bambini) e per i compagni del doppio accelerazione e frenata
// al posto della velocità di prima (da fermi a 8–10 m/s in un passo), e al servizio i compagni al loro posto d'attesa.
// R5, gioco.cpuPianta: la CPU si pianta prima del colpo (niente colpi scivolando) e non parte dalla parte sbagliata.
// R7, gioco.doppioSpazio: nel doppio il compagno si sposta quando il compagno di squadra gli corre addosso, invece di farsi
// attraversare.
// R8, gioco.campoLimiti: chi corre frena prima dei limiti del piano d'intercetto (14,65 m dalla rete, 5,6 m di lato)
// invece di finire di slancio vicino ai cartelloni.
// Leggenda, gioco.pausaRincorsa: nella pausa tra i punti chi è troppo lontano dal posto del servizio parte subito con un
// passo più svelto e ci arriva, invece dell'ultimo tratto con il salto.
// R3 (versione ridotta), gioco.corsaIndietro: chi gioca corre all'indietro, verso il suo fondo, al più al 70 % della velocità.
// Solo nel generico: la fiera resta com'era (la sua impronta è in natpf-b86-cpu-servizio.test.mjs).
// Motore vero senza disegno: quello che si vede a schermo non è provato qui.
// node --import ./test/register.mjs --test test/natpf-audit-movimento-2.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHeadlessEngine } from '../scripts/audit/headless-engine.mjs';
import { simulate } from '../scripts/audit/rally-balance.mjs';
import * as NM from '../src/natpf/natpf_movement.js';
import * as NDB from '../src/natpf/natpf_doubles.js';
import * as NI from '../src/natpf/natpf_impact.js';
import { impostaEdizione, impostaGioco, GIOCO_FIERA, lentaInerzia, compagniInerzia, cpuPianta, doppioSpazio, campoLimiti, pausaRincorsa, corsaIndietro } from '../src/natpf/natpf_edition.js';
import GENERICO from '../src/natpf/edizioni/generico.js';
import TORINO from '../src/natpf/edizioni/torino-2026.js';

const q = (a, f) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(f*s.length))] : null; };
const con = (edizione, gioco, fn) => { impostaEdizione(edizione); impostaGioco(gioco); try { return fn(); } finally { impostaEdizione(null); impostaGioco(null); } };
const vel = a => Math.hypot(a.vel.x, a.vel.z);
const DT = 1/120;
// runStep: frenata più forte del passo, più l'ultimo passo che ferma sotto 0,05 m/s (0,05/DT in un passo)
const LIM = R => R.decel + .05/DT + 1e-6;

// ---------------------------------------------------------------------------------------------------------------
// R4 · inerzia a «Lenta» e per i compagni del doppio
test('lentaInerzia e compagniInerzia: Super Shot sì, la fiera no (e un pacchetto che non lo dice gioca come la fiera)', () => {
  for (const [k, f] of [['lentaInerzia', lentaInerzia], ['compagniInerzia', compagniInerzia]]){
    assert.equal(GIOCO_FIERA[k], 0, k);
    assert.equal(f(TORINO), false, k); assert.equal(f(GENERICO), true, k); assert.equal(f({}), false, k);
    assert.equal(f(), false, `${k}: le prove girano con la fiera`);
  }
  // più svelto del passo degli altri livelli (22–24 / 30–32 m/s²): un bambino non perde palle per l'accelerazione
  assert.ok(NM.LENTA.accel > 30 && NM.LENTA.decel >= NM.LENTA.accel && NM.LENTA.decel <= 50);
  assert.ok(NM.COMPAGNO.accel >= 15 && NM.COMPAGNO.decel >= NM.COMPAGNO.accel && NM.COMPAGNO.decel <= 40);
});

function motore({ difficulty = 'bambini', doppio = false } = {}){
  const e = createHeadlessEngine({ difficulty });
  if (doppio) e.setMatchFormat('doubles');
  e.startNewMatch({ showStartBanner: false });
  e.phase = 'RALLY'; e.elapsedTime = 10;
  return e;
}

test('profili: «Lenta» solo per chi gioca contro la CPU a Bambini, i compagni solo nel doppio sullo stesso computer', () => {
  con('generico', null, () => {
    const e = motore();
    assert.equal(NM.lentaProfile(e, e.player), NM.LENTA);
    assert.equal(NM.lentaProfile(e, e.opponent), null);
    assert.equal(NM.runProfile(e, e.player), null, 'a Bambini il piano resta quello di sempre (senza playerRun)');
    for (const set of [x => { x.isMultiplayer = true; }, x => { x.autoPlayMode = true; }, x => { x.natpfUi = { training: { active: true } }; }, x => { x.matchConfig.difficulty = 'pro'; }]){
      const k = motore(); set(k); assert.equal(NM.lentaProfile(k, k.player), null);
    }
    const d = motore({ difficulty: 'pro', doppio: true });
    assert.equal(NM.partnerProfile(d, d.playerPartner), NM.COMPAGNO); assert.equal(NM.partnerProfile(d, d.opponentPartner), NM.COMPAGNO);
    assert.equal(NM.partnerProfile(d, d.player), null); assert.equal(NM.partnerProfile(d, d.opponent), null);
    d.isMultiplayer = true; assert.equal(NM.partnerProfile(d, d.playerPartner), null);
  });
  con('torino-2026', null, () => { const e = motore({ doppio: true }); assert.equal(NM.lentaProfile(e, e.player), null); assert.equal(NM.partnerProfile(e, e.playerPartner), null); });
});

// passi del motore verso un bersaglio a `d` metri di lato: velocità più alta, cambio di velocità più grande in un passo,
// e se la velocità è sempre quella dello spostamento
function corsa(e, a, d = 3, n = 150){
  a.pos.set(0, 0, a.pos.z); a.vel.set(0, 0, 0); a.targetPos.set(d, 0, a.pos.z);
  let top = 0, dv = 0, coerente = true;
  for (let i = 0; i < n; i++){
    const x = a.pos.x, vx = a.vel.x, vz = a.vel.z;
    e.elapsedTime += DT; e._stepActorFootwork(a, DT);
    top = Math.max(top, vel(a)); dv = Math.max(dv, Math.hypot(a.vel.x - vx, a.vel.z - vz)/DT);
    if (Math.abs((a.pos.x - x)/DT - a.vel.x) > 1e-6) coerente = false;
  }
  return { top, dv, x: a.pos.x, v: vel(a), coerente };
}

test('nel motore, Super Shot: a «Lenta» chi gioca accelera e frena (niente 0 → 10 m/s in un passo) e arriva fermo sul punto', () => {
  const ss = con('generico', null, () => { const e = motore(); return corsa(e, e.player); });
  assert.ok(ss.dv <= LIM(NM.LENTA), `cambio di velocità ${ss.dv} m/s²`);
  assert.ok(ss.top > 5 && Math.abs(ss.x - 3) < .1 && ss.v === 0 && ss.coerente, JSON.stringify(ss));
  // la fiera, e il generico con la regola spenta: la velocità di prima (piena nel primo passo)
  for (const [ed, g] of [['torino-2026', null], ['generico', { lentaInerzia: 0 }]]){
    const r = con(ed, g, () => { const e = motore(); return corsa(e, e.player); });
    assert.ok(r.dv > 500 && Math.abs(r.x - 3) < .1, `${ed}: ${JSON.stringify(r)}`);
  }
});

test('nel motore, Super Shot: i compagni del doppio accelerano e frenano; nella fiera la velocità di prima', () => {
  for (const k of ['playerPartner', 'opponentPartner']){
    const ss = con('generico', null, () => { const e = motore({ difficulty: 'pro', doppio: true }); return corsa(e, e[k], 2); });
    assert.ok(ss.dv <= LIM(NM.COMPAGNO) && Math.abs(ss.x - 2) < .1 && ss.v === 0 && ss.coerente, `${k}: ${JSON.stringify(ss)}`);
    const f = con('torino-2026', null, () => { const e = motore({ difficulty: 'pro', doppio: true }); return corsa(e, e[k], 2); });
    assert.ok(f.dv > 400, `${k} nella fiera: ${JSON.stringify(f)}`);
  }
});

test('servizio nel doppio, Super Shot: i compagni partono dal loro posto d\'attesa (niente salto al primo colpo); la fiera come sempre', () => {
  for (const server of ['player', 'opponent']) for (const deuceSide of [true, false]){
    const posti = (ed, g) => con(ed, g, () => {
      const e = motore({ difficulty: 'pro', doppio: true });
      e.score.server = server; e.score.deuceSide = deuceSide;
      const Q = e._natpfPostiServizio(), q0 = [[...Q.playerPartner], [...Q.opponentPartner]];
      e._setupPointServe({ showBanner: false });
      assert.deepEqual(q0, [[e.playerPartner.pos.x, e.playerPartner.pos.z], [e.opponentPartner.pos.x, e.opponentPartner.pos.z]], 'stessi posti della pausa');
      return { e, H: NDB.partnerHome(e), pp: [e.playerPartner.pos.x, e.playerPartner.pos.z], op: [e.opponentPartner.pos.x, e.opponentPartner.pos.z] };
    });
    const ss = posti('generico', null);
    assert.deepEqual(ss.pp, [ss.H.x, ss.H.z], `compagno di chi gioca sul posto d'attesa (batte ${server}, lato ${deuceSide})`);
    assert.deepEqual(ss.op, [-Math.sign(ss.H.x)*1.35, -5.1], 'compagno della CPU: lo specchio');
    for (const [ed, g] of [['torino-2026', null], ['generico', { compagniInerzia: 0 }]]){
      const f = posti(ed, g), h = deuceSide ? -2.05 : 2.05;
      assert.deepEqual([f.pp, f.op], [[h, 5.2], [-h, -5.2]], ed);
    }
  }
  // nel singolo i posti (invisibili) dei compagni non cambiano
  con('generico', null, () => { const e = motore({ difficulty: 'pro' }); e.score.deuceSide = false; e._setupPointServe({ showBanner: false }); assert.deepEqual([e.playerPartner.pos.x, e.playerPartner.pos.z], [2.05, 5.2]); });
});

// Partita simulata: per chi è indicato, cambio di velocità più grande in un passo dello scambio (m/s²) e tempo fermo sul
// posto prima del colpo di chi gioca
function misura({ difficulty, doppio = false, points = 30, seed = 3001, chi = ['player'] }){
  const acc = Object.fromEntries(chi.map(k => [k, []])), attesa = [];
  let prima = null, fermoDa = null;
  const out = simulate({ profile: 'umano', difficulty, points, seed, maxSeconds: 1e6,
    setup: e => {
      if (doppio) e.setMatchFormat('doubles');
      const colpo = e._attemptPlayerRallyStrike.bind(e);
      e._attemptPlayerRallyStrike = (...a) => { const n = e.ball.rallyStrokeCount, r = colpo(...a); if (e.ball.rallyStrokeCount > n && fermoDa != null && e.natpfTeamHit !== 'partner') attesa.push(e.elapsedTime - fermoDa); return r; };
    },
    onStep: e => {
      const live = e.phase === 'RALLY' && e.ball.inPlay, now = chi.map(k => [e[k].vel.x, e[k].vel.z]);
      if (live && prima) chi.forEach((k, i) => acc[k].push(Math.hypot(now[i][0] - prima[i][0], now[i][1] - prima[i][1])/DT));
      prima = live ? now : null;
      const p = e.player; fermoDa = live && vel(p) < .05 ? fermoDa ?? e.elapsedTime : null;
    } });
  return { out, acc: Object.fromEntries(chi.map(k => [k, { max: q(acc[k], 1), p99: q(acc[k], .99) }])), attesa50: q(attesa, .5), n: attesa.length };
}

test('partita simulata, Super Shot: a «Lenta» niente strappi e meno attesa ferma; nel doppio i compagni senza strappi', () => {
  // (misurato il 05/12 con sim.mjs, 900 punti: «Lenta» accelerazione massima 1224 → 50 m/s², fermo prima del colpo p50
  // 1,08 → 0,64 s, spostamenti minimi 54 → 3 %; compagni 618–1032 → 26–36 m/s²)
  const ss = con('generico', null, () => misura({ difficulty: 'bambini' })), prima = con('generico', { lentaInerzia: 0 }, () => misura({ difficulty: 'bambini' }));
  assert.ok(ss.acc.player.max <= LIM(NM.LENTA) && prima.acc.player.max > 500, `Lenta: ${JSON.stringify(ss.acc)} (prima ${JSON.stringify(prima.acc)})`);
  assert.ok(ss.attesa50 < prima.attesa50 - .2, `fermo prima del colpo ${ss.attesa50} s (prima ${prima.attesa50})`);
  const d = con('generico', null, () => misura({ difficulty: 'pro', doppio: true, chi: ['playerPartner', 'opponentPartner'] }));
  for (const k of ['playerPartner', 'opponentPartner']) assert.ok(d.acc[k].max <= LIM(NM.COMPAGNO), `${k}: ${JSON.stringify(d.acc[k])}`);
});

// ---------------------------------------------------------------------------------------------------------------
// R5 · la CPU si pianta prima del colpo e non parte dalla parte sbagliata (gioco.cpuPianta)
test('cpuPianta: Super Shot sì, la fiera no; mai alla Leggenda (arriva già ferma) né tra due computer', () => {
  assert.equal(GIOCO_FIERA.cpuPianta, 0);
  assert.equal(cpuPianta(TORINO), false); assert.equal(cpuPianta(GENERICO), true); assert.equal(cpuPianta({}), false);
  assert.equal(cpuPianta(), false, 'le prove girano con la fiera');
  assert.ok(NM.PIANTA.prima > 0 && NM.PIANTA.prima <= .3 && NM.PIANTA.lato < 1, 'ci si pianta solo all\'ultimo e solo con la palla comoda');
  for (const [ed, diff, set] of [['torino-2026', 'pro'], ['generico', 'leggenda'], ['generico', 'pro', x => { x.isMultiplayer = true; }]]) con(ed, null, () => {
    const e = motore({ difficulty: diff }); set?.(e);
    e.ball.inPlay = true; e.ball.lastHitter = 'player'; e.ball.vel.set(0, 0, -20);
    assert.equal(NM.cpuPianta(e, e.opponent, () => { throw new Error('nessuna previsione'); }), null, `${ed} ${diff}`);
    assert.equal(NM.cpuLetturaFerma(e, e.opponent), false);
  });
});

test('lettura sbagliata della CPU: dalla parte opposta resta ferma, vicina al punto vero va subito lì, altrimenti come sempre', () => {
  con('generico', null, () => {
    const caso = (read, truth) => {
      const e = motore({ difficulty: 'pro' }), o = e.opponent;
      o.pos.set(0, 0, -11.6);
      e.natpfSkill = { ...(e.natpfSkill || {}), cpuPlan: { hold: o.pos.clone(), read: o.pos.clone().setX(read), truth: o.pos.clone().setX(truth), readAt: 9.9, fixAt: 10.2 } };
      o.targetPos.copy(e.natpfSkill.cpuPlan.read);
      const r = NM.cpuLetturaFerma(e, o), again = NM.cpuLetturaFerma(e, o);
      return { r, again, read: e.natpfSkill.cpuPlan.read.x, target: o.targetPos.x };
    };
    assert.deepEqual(caso(-1.2, 2), { r: true, again: false, read: 0, target: 0 }, 'dalla parte opposta: resta dov\'è, una volta sola');
    assert.deepEqual(caso(1.85, 2), { r: true, again: false, read: 2, target: 2 }, 'a 15 cm dal punto vero: subito lì');
    assert.deepEqual(caso(1, 2), { r: false, again: false, read: 1, target: 1 }, 'dalla stessa parte e lontana: come sempre');
  });
});

// Partita simulata: velocità della CPU quando colpisce, palle con due cambi di verso di lato (isteresi 0,6 m/s come sim.mjs)
function cpuAlColpo({ difficulty = 'pro', points = 40, seed = 3001 } = {}){
  const v = []; let palle = 0, doppi = 0, cur = null;
  const out = simulate({ profile: 'umano', difficulty, points, seed, maxSeconds: 1e6,
    setup: e => { const f = e._executeOpponentReturn.bind(e); e._executeOpponentReturn = (a = e.opponent, ...r) => { if (a === e.opponent) v.push(vel(e.opponent)); return f(a, ...r); }; },
    onStep: e => {
      const live = e.phase === 'RALLY' && e.ball.inPlay && e.ball.lastHitter === 'player', key = live ? e.ball.rallyStrokeCount : null;
      if (cur && cur.key !== key){ palle++; if (cur.flips >= 2) doppi++; cur = null; }
      if (!live) return;
      cur ||= { key, dir: 0, flips: 0 };
      const vx = e.opponent.vel.x, dir = vx > .6 ? 1 : vx < -.6 ? -1 : 0;
      if (dir && cur.dir && dir !== cur.dir) cur.flips++;
      if (dir) cur.dir = dir;
    } });
  return { inCorsa: v.filter(x => x > 2).length/v.length, n: v.length, doppi: doppi/Math.max(1, palle), vinti: out.won/out.points };
}

test('partita simulata, Super Shot: la CPU colpisce in corsa e cambia verso due volte molto meno spesso', () => {
  // (misurato il 05/12 con sim.mjs, 1800 punti per livello: in corsa oltre 2 m/s al colpo 47 / 34 / 32 % → 19 / 18 / 17 % a
  // Media, Su misura, Esperto; palle con due cambi di verso 5,2 / 5,3 / 5,1 % → 1,1 / 1,8 / 2,0 %)
  const ss = con('generico', null, () => cpuAlColpo()), prima = con('generico', { cpuPianta: 0 }, () => cpuAlColpo());
  assert.ok(ss.n > 150 && prima.n > 150, JSON.stringify({ ss, prima }));
  assert.ok(ss.inCorsa < .22 && prima.inCorsa > .25, `in corsa al colpo ${ss.inCorsa} (prima ${prima.inCorsa})`);
  assert.ok(ss.doppi < prima.doppi, `due cambi di verso ${ss.doppi} (prima ${prima.doppi})`);
});

// ---------------------------------------------------------------------------------------------------------------
// R7 · i compagni del doppio non si attraversano (gioco.doppioSpazio)
test('doppioSpazio: Super Shot sì, la fiera no', () => {
  assert.equal(GIOCO_FIERA.doppioSpazio, 0);
  assert.equal(doppioSpazio(TORINO), false); assert.equal(doppioSpazio(GENERICO), true); assert.equal(doppioSpazio({}), false);
  assert.ok(NM.SPAZIO.raggio > .6 && NM.SPAZIO.raggio < 1.5);
});

test('nel motore, Super Shot: chi gioca corre verso il compagno fermo e il compagno si sposta; nella fiera ci passa attraverso', () => {
  const prova = (ed, g) => con(ed, g, () => {
    const e = motore({ difficulty: 'pro', doppio: true }), p = e.player, m = e.playerPartner;
    p.pos.set(-1, 0, 8); p.vel.set(0, 0, 0); p.targetPos.set(2.5, 0, 4.2);
    m.pos.set(1.4, 0, 5.1); m.vel.set(0, 0, 0); m.targetPos.set(1.4, 0, 5.1);
    let min = Infinity, top = 0;
    for (let i = 0; i < 240; i++){
      e.elapsedTime += DT; e._stepActorFootwork(p, DT); e._stepActorFootwork(m, DT);
      min = Math.min(min, Math.hypot(p.pos.x - m.pos.x, p.pos.z - m.pos.z)); top = Math.max(top, vel(m));
    }
    return { min, top, mate: [m.targetPos.x, m.targetPos.z] };
  });
  const ss = prova('generico', null);
  assert.ok(ss.min > .6 && ss.top > .5, `Super Shot: distanza minima ${ss.min.toFixed(2)} m, il compagno si sposta a ${ss.top.toFixed(2)} m/s`);
  assert.deepEqual(ss.mate, [1.4, 5.1], 'il bersaglio del piano resta quello');
  for (const [ed, g] of [['torino-2026', null], ['generico', { doppioSpazio: 0 }]]){
    const f = prova(ed, g);
    assert.ok(f.min < .3 && f.top === 0, `${ed}: ${JSON.stringify(f)}`);
  }
  // durante la volée del compagno di chi gioca comanda la palla: nessuno spostamento
  con('generico', null, () => {
    const e = motore({ difficulty: 'pro', doppio: true }), m = e.playerPartner;
    e.player.pos.set(1.4, 0, 5); m.targetPos.set(1.4, 0, 5.1);
    e.ball.lastHitter = 'opponent'; e.ball.rallyStrokeCount = 3; e.natpfPartnerBall = { stroke: 3 };
    assert.equal(NM.spazioCompagno(e, m), null);
    e.natpfPartnerBall = null;
    const t = NM.spazioCompagno(e, m);
    assert.ok(t && Math.hypot(t[0] - 1.4, t[1] - 5) >= NM.SPAZIO.raggio - 1e-9, JSON.stringify(t));
  });
});

// ---------------------------------------------------------------------------------------------------------------
// R8 · limiti del campo per chi corre (gioco.campoLimiti)
test('campoLimiti: Super Shot sì, la fiera no; i limiti sono quelli del piano d\'intercetto', () => {
  assert.equal(GIOCO_FIERA.campoLimiti, 0);
  assert.equal(campoLimiti(TORINO), false); assert.equal(campoLimiti(GENERICO), true); assert.equal(campoLimiti({}), false);
  assert.ok(Math.abs(NM.LIMITI.fondo - (NI.PLAN.deepBack + .35)) < 1e-9 && NM.LIMITI.lato > 5.515 && NM.LIMITI.lato < 5.7);
});

test('nel motore, Super Shot: una corsa «in corsa» verso il fondo e di lato si ferma prima dei limiti; nella fiera va oltre', () => {
  const prova = (ed, g) => con(ed, g, () => {
    const e = motore({ difficulty: 'pro' }), a = e.player, R = NM.runProfile(e, a);
    a.pos.set(4.6, 0, 13.6); a.vel.set(5, 0, 7); a.targetPos.set(5.2, 0, 14.4); a.natpfRunHold = 0;
    NM.startHold(e, a, R, { t: .12, x: 5.2, z: 14.4, through: true });
    let zmax = 0, xmax = 0, dv = 0;
    for (let i = 0; i < 180; i++){ const vx = a.vel.x, vz = a.vel.z; e.elapsedTime += DT; e._stepActorFootwork(a, DT); zmax = Math.max(zmax, a.pos.z); xmax = Math.max(xmax, a.pos.x); dv = Math.max(dv, Math.hypot(a.vel.x - vx, a.vel.z - vz)/DT); }
    return { zmax, xmax, dv, R };
  });
  const ss = prova('generico', null);
  assert.ok(ss.zmax <= NM.LIMITI.fondo + 1e-6 && ss.xmax <= NM.LIMITI.lato + 1e-6, JSON.stringify(ss));
  // frena con la frenata di chi corre (R.decel per lato; nell'angolo, fondo e lato insieme, circa √2·R.decel), senza lo
  // strappo dell'ultimo passo (prima della correzione 2·R.decel e oltre)
  assert.ok(ss.dv <= 1.5*ss.R.decel, `frenata ai limiti ${ss.dv} m/s²`);
  const f = prova('torino-2026', null);
  assert.ok(f.zmax > NM.LIMITI.fondo + .1 || f.xmax > NM.LIMITI.lato + .1, `fiera: ${JSON.stringify(f)}`);
});

// ---------------------------------------------------------------------------------------------------------------
// Leggenda: il salto residuo al servizio (gioco.pausaRincorsa)
test('pausaRincorsa: Super Shot sì, la fiera no; il passo svelto resta dentro quello dello scambio della Leggenda', () => {
  assert.equal(GIOCO_FIERA.pausaRincorsa, 0);
  assert.equal(pausaRincorsa(TORINO), false); assert.equal(pausaRincorsa(GENERICO), true); assert.equal(pausaRincorsa({}), false);
  const F = NM.PAUSA_RINCORSA;
  assert.ok(F.accel > NM.PAUSA.accel && F.decel > NM.PAUSA.decel && F.accel <= 22 && F.decel <= 30 && F.corsa <= 8.6);
  // pausaArriva: vicino sì, lontanissimo no, e chi corre dalla parte opposta deve prima frenare
  const A = (x, vx) => ({ pos: { x, z: -11.6 }, vel: { x: vx, z: 0 } });
  assert.equal(NM.pausaArriva(A(0, 0), 2, -11.6, 1.9), true);
  assert.equal(NM.pausaArriva(A(-6, 0), 6, -11.6, 1.9), false);
  assert.equal(NM.pausaArriva(A(-1, 0), 6, -11.6, 1.9), true);
  assert.equal(NM.pausaArriva(A(-1, -8), 6, -11.6, 1.9), false, 'a 8 m/s dalla parte opposta');
});

test('nel motore, Super Shot: la CPU che a fine punto corre forte dalla parte opposta arriva al posto del servizio (niente salto)', () => {
  const prova = (ed, g) => con(ed, g, () => {
    const e = createHeadlessEngine({ difficulty: 'leggenda' }), o = e.opponent;
    e.startNewMatch({ showStartBanner: false });
    e.phase = 'RALLY'; e.ball.inPlay = true; e.ball.rallyStrokeCount = 4;
    e.score.server = 'opponent';
    o.pos.set(-5.5, 0, -13.2); o.vel.set(-8, 0, -2);
    e._awardPoint('player', 'Nice Shot!');
    const Q = e._natpfPostiServizio(), q = [...Q.opponent];
    let n = 0, prima = null, dv = 0;
    while (e.phase === 'POINT_OVER' && n < 600){ prima = [o.pos.x, o.pos.z, o.vel.x, o.vel.z]; e.step(DT); n++; if (e.phase === 'POINT_OVER') dv = Math.max(dv, Math.hypot(o.vel.x - prima[2], o.vel.z - prima[3])/DT); }
    return { salto: Math.hypot(o.pos.x - prima[0], o.pos.z - prima[1]), q, dv, n };
  });
  const ss = prova('generico', null), prima = prova('generico', { pausaRincorsa: 0 });
  assert.ok(Math.abs(prima.q[0] - ss.q[0]) < 1e-9 && prima.q[0] > 0, `posto del servizio a destra: ${ss.q}`);
  assert.equal(ss.n, prima.n, 'il servizio si prepara nello stesso passo');
  assert.ok(prima.salto > .5, `senza la regola: salto ${prima.salto}`);
  assert.ok(ss.salto < .05, `con la regola: salto ${ss.salto} m`);
  assert.ok(ss.dv <= NM.PAUSA_RINCORSA.decel + 1e-6, `cambio di velocità ${ss.dv} m/s²`);
});

// ---------------------------------------------------------------------------------------------------------------
// R3 (versione ridotta) · chi gioca corre più piano all'indietro (gioco.corsaIndietro)
test('corsaIndietro: Super Shot sì, la fiera no; il tetto vale solo all\'indietro, verso il proprio fondo', () => {
  assert.equal(GIOCO_FIERA.corsaIndietro, 0);
  assert.equal(corsaIndietro(TORINO), false); assert.equal(corsaIndietro(GENERICO), true); assert.equal(corsaIndietro({}), false);
  assert.ok(NM.CORSA.indietro > 0 && NM.CORSA.indietro <= .4);
  const R = { accel: 24, decel: 32 };
  con('generico', null, () => {
    const k = 1 - NM.CORSA.indietro;
    assert.ok(Math.abs(NM.corsaVmax(R, 9, 0, 3, 1) - 9*k) < 1e-9, 'dritti all\'indietro, metà di chi gioca (z > 0)');
    assert.ok(Math.abs(NM.corsaVmax(R, 9, 0, -3, -1) - 9*k) < 1e-9, 'dritti all\'indietro, metà della CPU (z < 0)');
    assert.equal(NM.corsaVmax(R, 9, 0, -3, 1), 9, 'in avanti: velocità piena');
    assert.equal(NM.corsaVmax(R, 9, 4, 0, 1), 9, 'di lato: velocità piena');
    assert.ok(Math.abs(NM.corsaVmax(R, 9, 3, 3, 1) - 9*(1 - NM.CORSA.indietro*Math.SQRT1_2)) < 1e-9, 'in diagonale: in proporzione');
    assert.equal(NM.corsaVmax(NM.LENTA, 9, 0, 3, 1), 9, '«Lenta» com\'era');
    assert.equal(NM.corsaVmax(null, 9, 0, 3, 1), 9);
  });
  con('generico', { corsaIndietro: 0 }, () => assert.equal(NM.corsaVmax(R, 9, 0, 3, 1), 9));
});

test('nel motore, Super Shot: all\'indietro chi gioca corre al 70 % della velocità di prima, di lato come prima; nella fiera come sempre', () => {
  const prova = (ed, g, tx, tz) => con(ed, g, () => {
    const e = motore({ difficulty: 'leggenda' }), a = e.player;
    assert.ok(NM.runProfile(e, a), 'a Leggenda chi gioca ha playerRun');
    a.pos.set(0, 0, 5); a.vel.set(0, 0, 0); a.targetPos.set(tx, 0, tz); a.natpfRunHold = 0;
    let top = 0;
    for (let i = 0; i < 240; i++){ e.elapsedTime += DT; e._stepActorFootwork(a, DT); top = Math.max(top, vel(a)); }
    return top;
  });
  const dietro = prova('generico', null, 0, 14), dietroF = prova('torino-2026', null, 0, 14), dietroOff = prova('generico', { corsaIndietro: 0 }, 0, 14);
  assert.ok(dietroF > 7.5, `fiera: all'indietro fino a ${dietroF.toFixed(2)} m/s`);
  assert.ok(Math.abs(dietroOff - dietroF) < 1e-9, 'il generico senza la regola corre come la fiera');
  assert.ok(Math.abs(dietro/dietroF - (1 - NM.CORSA.indietro)) < .02, `Super Shot: all'indietro ${dietro.toFixed(2)} m/s contro ${dietroF.toFixed(2)}`);
  const lato = prova('generico', null, 5.4, 5), latoF = prova('torino-2026', null, 5.4, 5);
  assert.ok(Math.abs(lato - latoF) < 1e-9, `di lato come prima: ${lato.toFixed(2)} e ${latoF.toFixed(2)} m/s`);
});
