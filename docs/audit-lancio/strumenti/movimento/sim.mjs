// Audit del MOVIMENTO dei personaggi in campo (locomozione, non l'animazione degli arti).
// Motore vero senza disegno (scripts/audit/headless-engine.mjs + il giocatore simulato di rally-balance.mjs), con il
// ciclo dei fotogrammi del gioco vero: ogni fotogramma di dt secondi diventa n passi uguali ≤ 1/120 s
// (natpf_skill.physicsSteps, come game_engine.update) e dt è limitato a 0,08 s (game_engine.js:910).
//
// Uso (dalla cartella natpf-tennis):
//   node --import ./test/register.mjs ../docs/audit-lancio/strumenti/movimento/sim.mjs \
//        [--ed=fiera|generico] [--formato=singles|doubles] [--fps=60|30|120|144|irr] [--livelli=casual,evento,pro,leggenda,bambini]
//        [--profilo=umano] [--punti=120] [--semi=3] [--json] [--traccia=file.csv --tracciaSec=40] [--gioco=chiave=valore,…]
// Non scrive niente nel repository. Solo lettura del gioco: aggancia funzioni sull'istanza del motore.
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const REPO = process.env.NATPF_REPO || new URL('../../../../natpf-tennis', import.meta.url).pathname;
const imp = p => import(pathToFileURL(path.join(REPO, p)).href);
const arg = (k, d = null) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const has = k => process.argv.includes(`--${k}`);

const ED = arg('ed', 'fiera') === 'generico' ? 'generico' : 'torino-2026';
const NE = await imp('src/natpf/natpf_edition.js');
NE.impostaEdizione(ED);
// --gioco=chiave=valore,…: valori di gioco forzati (natpf_edition.impostaGioco), per misurare una regola accesa e spenta
const GIOCO = Object.fromEntries((arg('gioco', '') || '').split(',').filter(Boolean).map(x => { const [k, v] = x.split('='); return [k, +v]; }));
if (Object.keys(GIOCO).length) NE.impostaGioco(GIOCO);
const { simulate } = await imp('scripts/audit/rally-balance.mjs');
const { mulberry32 } = await imp('scripts/audit/headless-engine.mjs');
const NS = await imp('src/natpf/natpf_skill.js');
const NI = await imp('src/natpf/natpf_impact.js');
const NM = await imp('src/natpf/natpf_movement.js');
// PROTOTIPI delle correzioni proposte (solo in questo banco, il gioco non cambia): --proto=rientro[,pianta=0.18][,margine=0.1]
//   rientro: dopo il proprio colpo chi gioca resta piantato `pianta` secondi (accompagnamento) e poi rientra «giusto in
//   tempo» (arriva `margine` secondi prima del rimbalzo del proprio colpo dall'altra parte) invece di scattare a tutta
//   velocità e aspettare fermo. Usa il meccanismo che c'è già (natpf_movement.startHold / runStep).
const PROTO = Object.fromEntries((arg('proto', '') || '').split(',').filter(Boolean).map(x => { const [k, v] = x.split('='); return [k, v == null ? true : +v]; }));
const protoStats = { n: 0, stretch: 0, plans: 0 };

const FIXED = 1/120, CAP = 0.08;
// programma dei fotogrammi: restituisce il prossimo dt (s)
function frameClock(kind, seed){
  const r = mulberry32(seed*31 + 5);
  if (kind === 'irr') return () => { const u = r(); if (u < 0.02) return 0.05 + r()*0.07; if (u < 0.10) return 1/30 + (r() - .5)*0.004; return (1/60)*(0.8 + 0.4*r()); };
  const f = +kind || 60; return () => 1/f;
}

const q = (a, f) => { if (!a.length) return null; const s = Float64Array.from(a).sort(); return s[Math.min(s.length - 1, Math.floor(f*s.length))]; };
const r2 = v => (v == null || !Number.isFinite(v) ? null : Math.round(v*100)/100);
const r3 = v => (v == null || !Number.isFinite(v) ? null : Math.round(v*1000)/1000);
const pct = (n, d) => (d ? Math.round(1000*n/d)/10 : null);
const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);

const ROLES = ['player', 'playerPartner', 'opponent', 'opponentPartner'];
const SIDE = { player: 'player', playerPartner: 'player', opponent: 'opponent', opponentPartner: 'opponent' };

function newActorStats(){
  return { speed: [], acc: [], fSpeed: [], fAcc: [], speedIn: [], speedOut: [], velMismatchMax: 0, teleports: 0, teleportMax: 0,
    liveSec: 0, movingSec: 0, flipsX: 0, startStops: 0, microMoves: 0, moveEpisodes: 0,
    minAbsZ: Infinity, maxAbsZ: 0, maxAbsX: 0, crossedNet: 0, outSide: 0, outBack: 0,
    freezeSpeed: [], snap: [], back: [], lat: [], segIn: [], hits: [], after: [], accOverLimitSec: 0, maxSpeedCfg: 0 };
}

function run({ difficulty, profile, points, seed, fps, doubles, trace }){
  const A = Object.fromEntries(ROLES.map(k => [k, newActorStats()]));
  const pair = { minPP: Infinity, closePP: 0, minOO: Infinity, closeOO: 0, sec: 0 };
  const nextDt = frameClock(fps, seed);
  let queue = [], frameEnd = false, frameDt = 0, frames = 0, simSec = 0, hCur = FIXED;
  const st = {}; // stato per attore
  let prevLive = false, prevPhase = null, prevHitter = null, prevStroke = 0, E = null;
  const pending = []; // misure dopo il colpo
  const T = trace ? [] : null;
  const out = simulate({ profile, difficulty, points, seed, maxSeconds: 1e6,
    setup: e => {
      E = e;
      if (doubles) e.setMatchFormat('doubles');
      e.step = () => {
        if (!queue.length){ const dt = Math.min(nextDt(), CAP), s = NS.physicsSteps(dt, FIXED); queue = Array(s.n).fill(s.h); frameDt = dt; frames++; }
        const h = queue.shift(); frameEnd = !queue.length; hCur = h;
        e.elapsedTime += h; e._stepPhysics(h); e.natpfReplay?.record(h); simSec += h;
      };
      const onHit = (actor, role, bp, kind) => {
        const b = e.ball, s = A[role], sgn = actor.sideSign, plan = role === 'player' ? e.natpfPlan : null;
        const dx = Math.abs(bp.x - actor.pos.x), dz = (actor.pos.z - bp.z)*sgn; // dz > 0: palla davanti a chi colpisce (verso la rete)
        const spd = Math.hypot(actor.vel.x, actor.vel.z);
        const S0 = st[role];
        const seg = S0?.seg;
        const h = { t: e.elapsedTime, kind, dx, dz, y: bp.y, d2: Math.hypot(dx, dz), d3: Math.hypot(dx, dz, bp.y - 1.3), spd, rel: spd/Math.max(1, actor.maxSpeed),
          dTarget: seg ? dist(actor.pos.x, actor.pos.z, seg.tx, seg.tz) : null, plan: plan?.kind || null, stretch: plan?.stretch ?? null,
          wait: seg && seg.arrivedAt != null ? e.elapsedTime - seg.arrivedAt : null, late: seg ? seg.arrivedAt == null : null,
          bounces: b.bounceCountOnCurrentSide };
        s.hits.push(h);
        if (seg){ seg.hit = true; seg.dur = e.elapsedTime - seg.t0; s.segIn.push(seg); S0.seg = null; }
        pending.push({ role, actor, t0: e.elapsedTime, x0: actor.pos.x, z0: actor.pos.z, v: [], done: false });
      };
      const wrap = (name, who) => {
        const f = e[name].bind(e);
        e[name] = (...args) => {
          const b = e.ball, n0 = b.rallyStrokeCount, bp = { x: b.pos.x, y: b.pos.y, z: b.pos.z }, inPlay0 = b.inPlay;
          const r = f(...args);
          if (b.rallyStrokeCount > n0 && inPlay0){ const [actor, role] = who(args); onHit(actor, role, bp, name);
            if (PROTO.rientro && role === 'player' && b.lastHitter === 'player'){
              const R = NM.runProfile(e, e.player);
              if (R){ const path = NI.predictBall(b), tb = (path.find(p => p.bounces === 1) || path[path.length - 1] || { t: 1 }).t, pianta = PROTO.pianta ?? 0.18, margine = PROTO.margine ?? 0.1;
                NM.startHold(e, e.player, R, { hold: pianta, t: Math.max(pianta + 0.25, tb - margine) + (R.settle ?? .25), x: e.player.targetPos.x, z: e.player.targetPos.z, through: false }); protoStats.n++; } } }
          return r;
        };
      };
      wrap('_executeOpponentReturn', a => (a[0] && a[0] === e.opponentPartner ? [e.opponentPartner, 'opponentPartner'] : [e.opponent, 'opponent']));
      wrap('_executePartnerReturn', () => [e.playerPartner, 'playerPartner']);
      wrap('_attemptPlayerRallyStrike', () => (e.natpfTeamHit === 'partner' ? [e.playerPartner, 'playerPartner'] : [e.player, 'player']));
      const award = e._awardPoint.bind(e);
      e._awardPoint = (who, why) => {
        if (e.phase !== 'POINT_OVER') for (const k of ROLES){ if (!doubles && k.endsWith('Partner')) continue; const a = e[k]; A[k].freezeSpeed.push(Math.hypot(a.vel.x, a.vel.z)); }
        return award(who, why);
      };
    },
    onStep: e => {
      const h = hCur, live = e.phase === 'RALLY' && e.ball.inPlay, b = e.ball, now = e.elapsedTime;
      const hitter = b.lastHitter, newBall = live && (hitter !== prevHitter || b.rallyStrokeCount !== prevStroke || !prevLive);
      if (live){ pair.sec += h; if (doubles){ const d1 = dist(e.player.pos.x, e.player.pos.z, e.playerPartner.pos.x, e.playerPartner.pos.z), d2 = dist(e.opponent.pos.x, e.opponent.pos.z, e.opponentPartner.pos.x, e.opponentPartner.pos.z); pair.minPP = Math.min(pair.minPP, d1); pair.minOO = Math.min(pair.minOO, d2); if (d1 < .6) pair.closePP += h; if (d2 < .6) pair.closeOO += h; } }
      for (const k of ROLES){
        if (!doubles && k.endsWith('Partner')) continue;
        const a = e[k], s = A[k], S0 = st[k] || (st[k] = { px: a.pos.x, pz: a.pos.z, vx: 0, vz: 0, live: false, fx: a.pos.x, fz: a.pos.z, fvx: 0, fvz: 0, fLive: false, fT: 0, dirX: 0, moving: false, epStart: null, seg: null });
        s.maxSpeedCfg = Math.max(s.maxSpeedCfg, a.maxSpeed);
        const dxp = a.pos.x - S0.px, dzp = a.pos.z - S0.pz, vx = dxp/h, vz = dzp/h, sp = Math.hypot(vx, vz);
        // salto di posto tra una fase e l'altra (fine punto → servizio)
        if (!live && prevPhase === 'POINT_OVER' && e.phase === 'SERVE_STANCE') s.snap.push(Math.hypot(dxp, dzp));
        if (live && S0.live){
          s.liveSec += h; s.speed.push(sp);
          const ac = Math.hypot(vx - S0.vx, vz - S0.vz)/h; s.acc.push(ac);
          (SIDE[k] === (hitter === 'player' ? 'opponent' : 'player') ? s.speedIn : s.speedOut).push(sp);
          s.velMismatchMax = Math.max(s.velMismatchMax, Math.abs(sp - Math.hypot(a.vel.x, a.vel.z)));
          const lim = 1.25*a.maxSpeed*h + 0.01; if (Math.hypot(dxp, dzp) > lim){ s.teleports++; s.teleportMax = Math.max(s.teleportMax, Math.hypot(dxp, dzp)); }
          if (sp > .25){ s.movingSec += h; s.back.push(vz*a.sideSign); s.lat.push(Math.abs(vx)); }
          // cambi di verso laterale (isteresi 0,6 m/s)
          const dir = vx > .6 ? 1 : vx < -.6 ? -1 : 0;
          if (dir && S0.dirX && dir !== S0.dirX){ s.flipsX++; if (S0.seg) S0.seg.flips++; }
          if (dir) S0.dirX = dir;
          // partenze e fermate (soglia dell'animazione della corsa: 0,25 m/s) e spostamenti minimi
          const mv = sp > .25;
          if (mv !== S0.moving){ s.startStops++; if (mv) S0.epStart = { t: now, x: a.pos.x, z: a.pos.z, len: 0 }; else if (S0.epStart){ s.moveEpisodes++; if (S0.epStart.len < .3 || now - S0.epStart.t < .2) s.microMoves++; S0.epStart = null; } S0.moving = mv; }
          if (S0.epStart) S0.epStart.len += Math.hypot(dxp, dzp);
          const az = Math.abs(a.pos.z), ax = Math.abs(a.pos.x);
          s.minAbsZ = Math.min(s.minAbsZ, az); s.maxAbsZ = Math.max(s.maxAbsZ, az); s.maxAbsX = Math.max(s.maxAbsX, ax);
          if (Math.sign(a.pos.z) !== Math.sign(a.sideSign)) s.crossedNet += h;
          if (ax > 5.485 + 1.5) s.outSide += h; if (az > 11.89 + 3) s.outBack += h;
          // segmento «palla in arrivo»
          const incoming = SIDE[k] !== hitter;
          if (newBall || (S0.seg && !incoming)){
            if (S0.seg){ S0.seg.dur = now - S0.seg.t0; S0.seg.hit = false; s.segIn.push(S0.seg); S0.seg = null; }
            if (incoming) S0.seg = { t0: now - h, stroke: b.rallyStrokeCount, tReact: null, idleFar: 0, idleFarAfter: 0, arrivedAt: null, left: 0, tChanges: -1, tJumpMax: 0, tx: NaN, tz: NaN, flips: 0, run: 0, d0: null };
          }
          const g = S0.seg;
          if (g){
            const d = dist(a.pos.x, a.pos.z, a.targetPos.x, a.targetPos.z);
            if (!(Math.abs(a.targetPos.x - g.tx) < .05 && Math.abs(a.targetPos.z - g.tz) < .05)){ if (g.tChanges >= 0) g.tJumpMax = Math.max(g.tJumpMax, dist(a.targetPos.x, a.targetPos.z, g.tx, g.tz)); g.tChanges++; g.tx = a.targetPos.x; g.tz = a.targetPos.z; }
            if (g.d0 == null) g.d0 = d;
            g.run += Math.hypot(dxp, dzp);
            if (g.tReact == null && sp > .3) g.tReact = now - g.t0;
            if (sp < .1 && d > .5){ g.idleFar += h; if (g.tReact != null) g.idleFarAfter += h; }
            if (g.arrivedAt == null){ if (d < .15 && sp < .6) g.arrivedAt = now; }
            else if (d > .4){ g.arrivedAt = null; g.left++; }
          }
        } else if (S0.seg && !live){ S0.seg.dur = now - S0.seg.t0; S0.seg.hit = false; s.segIn.push(S0.seg); S0.seg = null; S0.moving = false; S0.epStart = null; S0.dirX = 0; }
        // per fotogramma disegnato
        if (frameEnd){
          S0.fT += 0; const fdx = a.pos.x - S0.fx, fdz = a.pos.z - S0.fz, fvx = fdx/frameDt, fvz = fdz/frameDt;
          if (live && S0.fLive){ s.fSpeed.push(Math.hypot(fvx, fvz)); s.fAcc.push(Math.hypot(fvx - S0.fvx, fvz - S0.fvz)/frameDt); }
          S0.fx = a.pos.x; S0.fz = a.pos.z; S0.fvx = fvx; S0.fvz = fvz; S0.fLive = live;
        }
        S0.px = a.pos.x; S0.pz = a.pos.z; S0.vx = vx; S0.vz = vz; S0.live = live;
      }
      // dopo il colpo: velocità di chi ha colpito a +0,1 / +0,2 / +0,36 s (durata dello swing nel motore)
      for (const p of pending){ if (p.done) continue; const dt = now - p.t0; if (!live){ p.done = true; continue; }
        const sp = Math.hypot(p.actor.vel.x, p.actor.vel.z);
        if (p.v.length === 0 && dt >= .1) p.v.push(sp); else if (p.v.length === 1 && dt >= .2) p.v.push(sp); else if (p.v.length === 2 && dt >= .36){ p.v.push(sp); p.moved = dist(p.actor.pos.x, p.actor.pos.z, p.x0, p.z0); A[p.role].after.push(p); p.done = true; } }
      if (pending.length > 64) pending.splice(0, pending.length - 16);
      if (T && frameEnd && simSec < trace.sec) T.push([now.toFixed(4), e.phase, b.lastHitter, b.rallyStrokeCount, b.pos.x.toFixed(3), b.pos.y.toFixed(3), b.pos.z.toFixed(3),
        ...ROLES.flatMap(k => [e[k].pos.x.toFixed(3), e[k].pos.z.toFixed(3), e[k].vel.x.toFixed(3), e[k].vel.z.toFixed(3), e[k].targetPos.x.toFixed(2), e[k].targetPos.z.toFixed(2)])].join(','));
      prevLive = live; prevPhase = e.phase; prevHitter = hitter; prevStroke = b.rallyStrokeCount;
    } });
  if (T) fs.writeFileSync(trace.file, 't,phase,lastHitter,stroke,bx,by,bz,' + ROLES.flatMap(k => ['x', 'z', 'vx', 'vz', 'tx', 'tz'].map(c => `${k}_${c}`)).join(',') + '\n' + T.join('\n') + '\n');
  return { A, pair, frames, simSec, points: out.points, won: out.won, avgHits: out.avgHits };
}

function merge(list){
  const A = Object.fromEntries(ROLES.map(k => [k, newActorStats()])), pair = { minPP: Infinity, closePP: 0, minOO: Infinity, closeOO: 0, sec: 0 };
  let points = 0, won = 0, frames = 0, simSec = 0, hits = 0;
  for (const r of list){
    points += r.points; won += r.won; frames += r.frames; simSec += r.simSec; hits += r.avgHits*r.points;
    pair.minPP = Math.min(pair.minPP, r.pair.minPP); pair.minOO = Math.min(pair.minOO, r.pair.minOO); pair.closePP += r.pair.closePP; pair.closeOO += r.pair.closeOO; pair.sec += r.pair.sec;
    for (const k of ROLES){ const a = A[k], b = r.A[k];
      for (const f of ['speed', 'acc', 'fSpeed', 'fAcc', 'speedIn', 'speedOut', 'freezeSpeed', 'snap', 'segIn', 'hits', 'after', 'back', 'lat']) for (const v of b[f]) a[f].push(v);
      for (const f of ['teleports', 'liveSec', 'movingSec', 'flipsX', 'startStops', 'microMoves', 'moveEpisodes', 'crossedNet', 'outSide', 'outBack']) a[f] += b[f];
      a.velMismatchMax = Math.max(a.velMismatchMax, b.velMismatchMax); a.teleportMax = Math.max(a.teleportMax, b.teleportMax); a.maxSpeedCfg = Math.max(a.maxSpeedCfg, b.maxSpeedCfg);
      a.minAbsZ = Math.min(a.minAbsZ, b.minAbsZ); a.maxAbsZ = Math.max(a.maxAbsZ, b.maxAbsZ); a.maxAbsX = Math.max(a.maxAbsX, b.maxAbsX); } }
  return { A, pair, points, won, frames, simSec, avgHits: hits/Math.max(1, points) };
}

function summarize(M, doubles){
  const R = { punti: M.points, vinti: pct(M.won, M.points), colpiPerPunto: r2(M.avgHits), secSimulati: Math.round(M.simSec), fotogrammi: M.frames, attori: {} };
  for (const k of ROLES){
    if (!doubles && k.endsWith('Partner')) continue;
    const s = M.A[k], mv = s.speed.filter(v => v > .25), H = s.hits, G = s.segIn.filter(g => g.hit), GA = s.segIn;
    const hi = s.acc.filter(v => v > 12).length; // passi con accelerazione > 12 m/s² (≈ 1,2 g: oltre lo sprint umano)
    R.attori[k] = {
      vmaxCfg: r2(s.maxSpeedCfg), secInGioco: Math.round(s.liveSec), inMovimento: pct(s.movingSec, s.liveSec),
      vel: { p50: r2(q(mv, .5)), p90: r2(q(mv, .9)), p99: r2(q(mv, .99)), max: r2(q(s.speed, 1)), in_p90: r2(q(s.speedIn.filter(v => v > .25), .9)), in_max: r2(q(s.speedIn, 1)), out_p50: r2(q(s.speedOut.filter(v => v > .25), .5)), out_p90: r2(q(s.speedOut.filter(v => v > .25), .9)), out_max: r2(q(s.speedOut, 1)),
        tempoOltre7: pct(s.speed.filter(v => v > 7).length, s.speed.length), tempoOltre5: pct(s.speed.filter(v => v > 5).length, s.speed.length) },
      verso: { indietro_p90: r2(q(s.back.filter(v => v > .25), .9)), indietro_max: r2(q(s.back, 1)), tempoIndietroOltre3: pct(s.back.filter(v => v > 3).length, s.speed.length), tempoIndietroOltre5: pct(s.back.filter(v => v > 5).length, s.speed.length), laterale_p90: r2(q(s.lat, .9)), laterale_max: r2(q(s.lat, 1)), tempoLateraleOltre5: pct(s.lat.filter(v => v > 5).length, s.speed.length) },
      acc: { p50mov: r2(q(s.acc.filter(v => v > .5), .5)), p90mov: r2(q(s.acc.filter(v => v > .5), .9)), p99: r2(q(s.acc, .99)), max: r2(q(s.acc, 1)), tempoOltre12: pct(hi, s.acc.length), perFotogramma_p99: r2(q(s.fAcc, .99)), perFotogramma_max: r2(q(s.fAcc, 1)) },
      velMotoreVsSpostamento_max: r3(s.velMismatchMax), teletrasporti: s.teleports, teletrasportoMax: r2(s.teleportMax),
      cambiVersoX_alSec: r3(s.flipsX/Math.max(1, s.liveSec)), partenzeFermate_alSec: r3(s.startStops/Math.max(1, s.liveSec)), spostamentiMinimi: pct(s.microMoves, s.moveEpisodes), episodi: s.moveEpisodes,
      campo: { minDallaRete: r2(s.minAbsZ), maxDallaRete: r2(s.maxAbsZ), maxLato: r2(s.maxAbsX), secOltreRete: r2(s.crossedNet), secFuoriLato: r2(s.outSide), secFuoriFondo: r2(s.outBack) },
      finePunto: { n: s.freezeSpeed.length, velAlFermo_p50: r2(q(s.freezeSpeed, .5)), p90: r2(q(s.freezeSpeed, .9)), max: r2(q(s.freezeSpeed, 1)), fermatiOltre2: pct(s.freezeSpeed.filter(v => v > 2).length, s.freezeSpeed.length) },
      saltoAlServizio: { n: s.snap.length, p50: r2(q(s.snap, .5)), p90: r2(q(s.snap, .9)), max: r2(q(s.snap, 1)), oltre0_5: pct(s.snap.filter(v => v > .5).length, s.snap.length) },
      pallaInArrivo: { n: GA.length, colpite: G.length,
        reazione_p50: r3(q(GA.filter(g => g.tReact != null).map(g => g.tReact), .5)), reazione_p90: r3(q(GA.filter(g => g.tReact != null).map(g => g.tReact), .9)), maiMosso: pct(GA.filter(g => g.tReact == null && g.d0 > .5).length, GA.length),
        fermoLontano_p90: r3(q(GA.map(g => g.idleFar), .9)), fermoLontanoDopoPartenza_p90: r3(q(GA.map(g => g.idleFarAfter), .9)), fermoLontanoDopoPartenza_max: r3(q(GA.map(g => g.idleFarAfter), 1)),
        cambiBersaglio_p50: q(GA.map(g => Math.max(0, g.tChanges)), .5), cambiBersaglio_p90: q(GA.map(g => Math.max(0, g.tChanges)), .9), cambiBersaglio_max: q(GA.map(g => Math.max(0, g.tChanges)), 1), saltoBersaglio_p90: r2(q(GA.map(g => g.tJumpMax), .9)),
        conCambioVerso: pct(GA.filter(g => g.flips >= 1).length, GA.length), con2CambiVerso: pct(GA.filter(g => g.flips >= 2).length, GA.length),
        corsa_p50: r2(q(GA.map(g => g.run), .5)), corsa_p90: r2(q(GA.map(g => g.run), .9)) },
      colpi: { n: H.length,
        attesaFermo_p10: r3(q(H.filter(h => h.wait != null).map(h => h.wait), .1)), attesaFermo_p50: r3(q(H.filter(h => h.wait != null).map(h => h.wait), .5)), attesaFermo_p90: r3(q(H.filter(h => h.wait != null).map(h => h.wait), .9)),
        nonArrivato: pct(H.filter(h => h.late).length, H.length), distBersaglioSeNonArrivato_p50: r2(q(H.filter(h => h.late && h.dTarget != null).map(h => h.dTarget), .5)), distBersaglioSeNonArrivato_p90: r2(q(H.filter(h => h.late && h.dTarget != null).map(h => h.dTarget), .9)),
        velAlColpo_p50: r2(q(H.map(h => h.spd), .5)), velAlColpo_p90: r2(q(H.map(h => h.spd), .9)), velAlColpo_max: r2(q(H.map(h => h.spd), 1)), inCorsaOltre2: pct(H.filter(h => h.spd > 2).length, H.length),
        lato_p50: r2(q(H.map(h => h.dx), .5)), lato_p90: r2(q(H.map(h => h.dx), .9)), lato_p99: r2(q(H.map(h => h.dx), .99)), lato_max: r2(q(H.map(h => h.dx), 1)), latoOltre1_3: pct(H.filter(h => h.dx > 1.3).length, H.length), latoOltre1_8: pct(H.filter(h => h.dx > 1.8).length, H.length),
        davanti_p10: r2(q(H.map(h => h.dz), .1)), davanti_p50: r2(q(H.map(h => h.dz), .5)), davanti_p90: r2(q(H.map(h => h.dz), .9)), davanti_min: r2(q(H.map(h => h.dz), 0)), davanti_max: r2(q(H.map(h => h.dz), 1)), dietroIlCorpo: pct(H.filter(h => h.dz < -.3).length, H.length),
        dist2D_p50: r2(q(H.map(h => h.d2), .5)), dist2D_p90: r2(q(H.map(h => h.d2), .9)), dist2D_p99: r2(q(H.map(h => h.d2), .99)), dist2D_max: r2(q(H.map(h => h.d2), 1)), dist2DOltre1_5: pct(H.filter(h => h.d2 > 1.5).length, H.length), dist2DOltre2: pct(H.filter(h => h.d2 > 2).length, H.length),
        dallaSpalla_p90: r2(q(H.map(h => h.d3), .9)), dallaSpalla_max: r2(q(H.map(h => h.d3), 1)),
        altezza_p10: r2(q(H.map(h => h.y), .1)), altezza_p90: r2(q(H.map(h => h.y), .9)), altezza_max: r2(q(H.map(h => h.y), 1)), altezza_min: r2(q(H.map(h => h.y), 0)) },
      dopoIlColpo: { n: s.after.length, vel_0_1s_p50: r2(q(s.after.map(p => p.v[0]), .5)), vel_0_2s_p50: r2(q(s.after.map(p => p.v[1]), .5)), vel_0_36s_p50: r2(q(s.after.map(p => p.v[2]), .5)), vel_0_2s_p90: r2(q(s.after.map(p => p.v[1]), .9)), metriNelloSwing_p50: r2(q(s.after.map(p => p.moved), .5)), metriNelloSwing_p90: r2(q(s.after.map(p => p.moved), .9)) },
    };
  }
  if (doubles) R.coppie = { minChiGiocaCompagno: r2(M.pair.minPP), secSovrapposti: r2(M.pair.closePP), minCpuCompagno: r2(M.pair.minOO), secSovrappostiCpu: r2(M.pair.closeOO), secInGioco: Math.round(M.pair.sec) };
  return R;
}

const livelli = (arg('livelli', 'casual,evento,pro,leggenda,bambini')).split(','), profilo = arg('profilo', 'umano'), punti = +(arg('punti', 120)), nsemi = +(arg('semi', 2));
const fps = arg('fps', '60'), doubles = arg('formato', 'singles') === 'doubles';
const semi = Array.from({ length: nsemi }, (_, i) => 3001 + i*53);
const ALL = {};
for (const difficulty of livelli){
  const runs = semi.map((seed, i) => { if (difficulty === 'evento') {/* il banco riparte da k di partenza */}
    return run({ difficulty, profile: profilo, points: punti, seed, fps, doubles, trace: i === 0 && arg('traccia') && difficulty === livelli[0] ? { file: arg('traccia'), sec: +(arg('tracciaSec', 40)) } : null }); });
  ALL[difficulty] = summarize(merge(runs), doubles);
}
const head = { proto: PROTO, gioco: GIOCO, edizione: ED, formato: doubles ? 'doubles' : 'singles', fps, profilo, punti, semi };
if (has('json')) console.log(JSON.stringify({ ...head, livelli: ALL }, null, 1));
else {
  console.log(`# ${JSON.stringify(head)}`);
  for (const [lv, R] of Object.entries(ALL)){
    console.log(`\n== ${lv} · punti ${R.punti} · vinti ${R.vinti}% · colpi/punto ${R.colpiPerPunto} · ${R.secSimulati} s · ${R.fotogrammi} fotogrammi`);
    for (const [k, a] of Object.entries(R.attori)){
      console.log(` [${k}] vmax ${a.vmaxCfg} · in gioco ${a.secInGioco} s · in movimento ${a.inMovimento}%`);
      for (const f of ['vel', 'verso', 'acc', 'campo', 'finePunto', 'saltoAlServizio', 'pallaInArrivo', 'colpi', 'dopoIlColpo']) console.log(`   ${f}: ` + Object.entries(a[f]).map(([x, v]) => `${x} ${v}`).join(' · '));
      console.log(`   varie: velMotoreVsSpostamento_max ${a.velMotoreVsSpostamento_max} · teletrasporti ${a.teletrasporti} (max ${a.teletrasportoMax} m) · cambiVersoX/s ${a.cambiVersoX_alSec} · partenze+fermate/s ${a.partenzeFermate_alSec} · spostamenti minimi ${a.spostamentiMinimi}% di ${a.episodi}`);
    }
    if (R.coppie) console.log(` [coppie] ` + Object.entries(R.coppie).map(([x, v]) => `${x} ${v}`).join(' · '));
  }
}
