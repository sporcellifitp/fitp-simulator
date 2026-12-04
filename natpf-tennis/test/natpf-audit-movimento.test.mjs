// Audit per il lancio (04/12/2026) · movimento dei personaggi in campo (docs/audit-lancio/rilievi/movimento.md).
// R2, gioco.rientroGiusto: dopo il proprio colpo chi gioca non scatta più via durante l'accompagnamento per poi aspettare
// fermo: resta piantato e rientra «giusto in tempo» (game_engine._natpfRientroGiusto, natpf_movement.startHold).
// Solo nel generico: la fiera resta com'era (la sua impronta è in natpf-b86-cpu-servizio.test.mjs).
// Motore vero senza disegno: quello che si vede a schermo non è provato qui.
// node --import ./test/register.mjs --test test/natpf-audit-movimento.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHeadlessEngine } from '../scripts/audit/headless-engine.mjs';
import { simulate } from '../scripts/audit/rally-balance.mjs';
import * as NM from '../src/natpf/natpf_movement.js';
import * as NI from '../src/natpf/natpf_impact.js';
import { rientroGiusto, RIENTRO, impostaEdizione, impostaGioco, GIOCO_FIERA } from '../src/natpf/natpf_edition.js';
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
    // dove chi gioca non ha accelerazione e frenata (Bambini, sfida tra due computer) non cambia niente
    for (const set of [x => { x.matchConfig.difficulty = 'bambini'; }, x => { x.isMultiplayer = true; }]){
      const k = dopoIlColpo(); set(k); k._natpfRientroGiusto();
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
