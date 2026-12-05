// Audit per il lancio (05/12/2026) · movimento dei personaggi in campo, seconda parte (docs/audit-lancio/rilievi/movimento.md,
// rilievi R3–R8 e il salto residuo della Leggenda al servizio). La prima parte (R1, R2) è in natpf-audit-movimento.test.mjs.
// R4, gioco.lentaInerzia e gioco.compagniInerzia: a «Lenta» (Bambini) e per i compagni del doppio accelerazione e frenata
// al posto della velocità di prima (da fermi a 8–10 m/s in un passo), e al servizio i compagni al loro posto d'attesa.
// Solo nel generico: la fiera resta com'era (la sua impronta è in natpf-b86-cpu-servizio.test.mjs).
// Motore vero senza disegno: quello che si vede a schermo non è provato qui.
// node --import ./test/register.mjs --test test/natpf-audit-movimento-2.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHeadlessEngine } from '../scripts/audit/headless-engine.mjs';
import { simulate } from '../scripts/audit/rally-balance.mjs';
import * as NM from '../src/natpf/natpf_movement.js';
import * as NDB from '../src/natpf/natpf_doubles.js';
import { impostaEdizione, impostaGioco, GIOCO_FIERA, lentaInerzia, compagniInerzia } from '../src/natpf/natpf_edition.js';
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
