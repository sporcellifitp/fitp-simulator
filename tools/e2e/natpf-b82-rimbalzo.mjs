// B82.2 · Rimbalzo realistico (natpf-tennis/src/natpf/natpf_rimbalzo.js), opzione spenta di base. Prova nel browser, con
// le due edizioni (?edizione=torino-2026 = fiera, ?edizione=generico):
//   1) Opzioni: la voce «Rimbalzo realistico» c'è, è su «No» di base; «Sì» con un clic vero accende il rimbalzo (motore e
//      scelta salvata, avviso a schermo), «No» lo spegne. Nella pagina «Pronto per la partita» la voce non c'è;
//   2) partita vera contro la CPU, una con l'opzione spenta e una accesa (la scelta salvata, letta all'avvio del gioco):
//      chi gioca colpisce dalla tastiera del gioco (motion_controls._emitSwing) alternando top, tagliato e piatto, la CPU
//      risponde da sola. A ogni rimbalzo si misurano nel motore la velocità orizzontale prima e dopo, la velocità verticale
//      dopo, il colmo dopo il rimbalzo e a quanti metri dal rimbalzo (volo libero da lì, con la fisica del motore: chi
//      gioca colpisce spesso prima del colmo), per tipo di colpo (top, tagliato, piatto); più colpi, punti e scambi.
//   cd tools/e2e && CHROMIUM_PATH=/percorso/chrome node natpf-b82-rimbalzo.mjs
//   SHOTS=cartella (schermata delle Opzioni) · GAME_PORT (3183) · JSON=file (misure)
process.env.CAL ||= 'gesti';
import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch, check, summary } from './th.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const GAME = path.resolve(process.env.GAME || path.join(here, '../../natpf-tennis'));
const GAME_PORT = +(process.env.GAME_PORT || 3183), MIN_HITS = +(process.env.MIN_HITS || 20);
// SOLO=torino-2026:1 (edizione:acceso) per una partita sola
const SHOTS = process.env.SHOTS || path.join(tmpdir(), 'natpf-b82-rimbalzo'); mkdirSync(SHOTS, { recursive: true });
const KEY = 'natpf-tennis.rimbalzoRealistico';
const sleep = ms => new Promise(r => setTimeout(r, ms));
// una sola copia del gioco senza edizione nella costruzione: l'edizione la sceglie l'indirizzo (natpf_edition.js)
const env = { ...process.env, DISABLE_HMR: 'true' }; delete env.NATPF_EDIZIONE;
const vite = spawn(process.execPath, [path.join(GAME, 'node_modules/vite/bin/vite.js'), '--port', String(GAME_PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env, stdio: 'pipe' });
process.on('exit', () => { try { vite.kill(); } catch {} });
const up = async url => { for (let i = 0; i < 120; i++){ const ok = await new Promise(r => http.get(url, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false))); if (ok) return true; await sleep(500); } return false; };
check('gioco avviato con vite', await up(`http://127.0.0.1:${GAME_PORT}/`));
const B = await launch();

// saved: '1' | '0' | null (niente di salvato)
async function game(edizione, saved, { w = 1280, h = 720 } = {}){
  const ctx = await B.newContext({ viewport: { width: w, height: h } }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await p.addInitScript(([key, saved]) => {
    let a = 20261124; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; };
    try {
      localStorage.setItem('natpf-tennis.controller', 'mouse'); localStorage.setItem('natpf-tennis.testInput', '1'); localStorage.setItem('natpf-tennis.salvaschermo', '0');
      if (!sessionStorage.getItem('b82-init')){ sessionStorage.setItem('b82-init', '1'); if (saved == null) localStorage.removeItem(key); else localStorage.setItem(key, saved); }
    } catch {}
  }, [KEY, saved]);
  for (let k = 0; ; k++){
    await p.goto(`http://127.0.0.1:${GAME_PORT}/?intro=0&edizione=${edizione}`, { waitUntil: 'domcontentloaded' });
    const ok = await p.waitForFunction(() => window.__natpfTennis?.player?.model && __natpfTennis.natpfUi?.lobby && __natpfTennis.ball?.mesh, null, { timeout: 60000 }).then(() => true, () => false);
    if (ok) break;
    if (k >= 3) throw new Error('gioco non avviato');
    errs.length = 0;
  }
  await p.waitForTimeout(1000);
  return { ctx, p, errs };
}

/* ---------- 1) Opzioni ---------- */
async function options(edizione){
  const g = await game(edizione, null), p = g.p, tag = `[${edizione}]`;
  await p.evaluate(() => { const U = __natpfTennis.natpfUi; U.onboarding?.close?.(); U.lobby.go('options'); });
  await p.waitForTimeout(400);
  const row = await p.evaluate(key => {
    const b = [...document.querySelectorAll('[data-natpf-rimbalzo]')], page = b[0]?.closest('.lobby-page');
    const r = b[0]?.getBoundingClientRect();
    return { n: b.length, page: page?.dataset.page, label: b[0]?.closest('.lobby-row')?.querySelector('.lobby-label')?.textContent, texts: b.map(x => x.textContent.trim()),
      sel: b.filter(x => x.classList.contains('selected')).map(x => x.dataset.natpfRimbalzo), visible: !!r && r.width > 0 && r.height > 0,
      engine: __natpfTennis.natpfRealBounce, saved: localStorage.getItem(key), ready: !!document.querySelector('[data-page="match"] [data-natpf-rimbalzo]') };
  }, KEY);
  // fiera (scelta dell'utente del 24/11): la riga non si vede e non si può accendere
  if (edizione !== 'generico'){
    check(`${tag} Opzioni: la riga «Rimbalzo realistico» non si vede nella fiera`, !row.visible && row.engine === false && row.saved === null, JSON.stringify(row));
    check(`${tag} Opzioni: nessun errore`, !g.errs.length, g.errs.join(' | ').slice(0, 300));
    await g.ctx.close();
    return;
  }
  check(`${tag} Opzioni: voce «Rimbalzo realistico» con Sì · No, su «No» di base`, row.n === 2 && row.page === 'options' && row.label === 'Rimbalzo realistico' && row.texts.join('|') === 'Sì|No' && row.sel.join() === '0' && row.engine === false && row.saved === null, JSON.stringify(row));
  check(`${tag} la voce non è nella pagina «Pronto per la partita»`, !row.ready);
  // un clic vero (si scorre fino alla voce se serve)
  await p.locator('[data-natpf-rimbalzo="1"]').scrollIntoViewIfNeeded();
  await p.screenshot({ path: path.join(SHOTS, `opzioni-${edizione}.png`) });
  await p.click('[data-natpf-rimbalzo="1"]');
  await p.waitForTimeout(200);
  const on = await p.evaluate(key => ({ engine: __natpfTennis.natpfRealBounce, saved: localStorage.getItem(key), sel: [...document.querySelectorAll('[data-natpf-rimbalzo].selected')].map(x => x.dataset.natpfRimbalzo).join(), toast: document.getElementById('natpf-toast')?.textContent || '' }), KEY);
  check(`${tag} «Sì»: acceso subito, salvato, avviso a schermo`, on.engine === true && on.saved === '1' && on.sel === '1' && /Rimbalzo realistico acceso/.test(on.toast), JSON.stringify(on));
  await p.click('[data-natpf-rimbalzo="0"]');
  await p.waitForTimeout(200);
  const off = await p.evaluate(key => ({ engine: __natpfTennis.natpfRealBounce, saved: localStorage.getItem(key), sel: [...document.querySelectorAll('[data-natpf-rimbalzo].selected')].map(x => x.dataset.natpfRimbalzo).join() }), KEY);
  check(`${tag} «No»: spento e salvato`, off.engine === false && off.saved === '0' && off.sel === '0', JSON.stringify(off));
  check(`${tag} Opzioni: nessun errore`, !g.errs.length, g.errs.join(' | ').slice(0, 300));
  await g.ctx.close();
}

/* ---------- 2) partita vera contro la CPU ---------- */
async function match(edizione, on){
  const g = await game(edizione, on ? '1' : '0'), p = g.p, tag = `[${edizione} · ${on ? 'acceso' : 'spento'}]`;
  const salvato = on;
  on = on && edizione === 'generico';   // nella fiera la scelta salvata non conta: il rimbalzo di sempre
  const start = await p.evaluate(() => ({ engine: __natpfTennis.natpfRealBounce }));
  check(`${tag} all'avvio il gioco legge la scelta salvata${salvato && !on ? ' (fiera: la ignora)' : ''}`, start.engine === on, JSON.stringify(start));
  await p.evaluate(() => {
    const E = __natpfTennis, U = E.natpfUi;
    U.onboarding?.close?.(); if (!U.testInput) U.toggleTestInput(); U.selectController('mouse', { open: false });
    E.hud.hideTitleModal(); E.autoPlayMode = false; E.userHasInteracted = true;
    if (E.matchConfig){ E.matchConfig.difficulty = 'pro'; E._applyDifficultyTuning?.('pro'); }
    // si disegna solo per la schermata: con la grafica in software la partita andrebbe al rallentatore
    E.__render = E.render.bind(E); E.render = () => {};
    const kindOf = b => { const t = String(b.shotType || '').toUpperCase(); return ['FLAT', 'POWER', 'SMASH'].includes(t) ? 'flat' : (['SLICE', 'DROP'].includes(t) || b.spin.x < 0) ? 'slice' : 'top'; };
    const S = window.__rb = { bounces: [], hits: { player: 0, opponent: 0 }, points: 0, ends: [], rallies: [], real: [], missed: [] };
    let cur = null, strokes = 0;
    const SHOTS = ['topspin', 'slice', 'flat'];
    const rally = () => {
      E.phase = 'RALLY'; E.phaseTimer = 0; E.natpfPaused = false; E.player.pos.set(0, 0, 11.4); E.player.targetPos.copy(E.player.pos);
      Object.assign(E.ball, { inPlay: true, lastHitter: 'opponent', bounceCountOnCurrentSide: 0, rallyStrokeCount: 1, shotType: 'TOPSPIN' });
      E.ballTrail.clear(); E.ball.pos.set(-.5, 1, -11); E._launchBallToTarget(E.ball.pos, new E.ball.pos.constructor(1.4, 0, 8.6), 1.05, { topspin: 14 }); E._natpfPlanPlayer?.();
      S.points++; strokes = 0; last = { n: 1, who: 'opponent' };
    };
    const award = E._awardPoint.bind(E);
    // fine del punto: chi, perché, e per le palle di chi gioca non prese dalla CPU il colpo, dove è rimbalzata e dov'era la CPU
    let land = null;
    E._awardPoint = (who, why) => {
      S.ends.push(`${who}:${why}`); S.rallies.push(strokes);
      if (who === 'player' && why === 'Nice Shot!') S.missed.push({ shot: E.ball.shotType, spin: +E.ball.spin.x.toFixed(1), land, cpu: [+E.opponent.pos.x.toFixed(2), +E.opponent.pos.z.toFixed(2)], ball: [+E.ball.pos.x.toFixed(2), +E.ball.pos.z.toFixed(2)] });
      return award(who, why);
    };
    // a ogni passo della fisica: rimbalzo (velocità prima e dopo), poi il colmo fino al colpo o al secondo rimbalzo
    const step = E._stepPhysics.bind(E), v0 = E.ball.vel.clone();
    E._stepPhysics = dt => {
      const b = E.ball, live = E.phase === 'RALLY' && b.inPlay, y0 = b.pos.y, n0 = b.rallyStrokeCount, h0 = b.lastHitter;
      // colpo (anche fuori dal passo della fisica): il colmo di quel rimbalzo finisce lì
      if (cur && (n0 !== cur.n || h0 !== cur.who)) cur = null;
      v0.copy(b.vel);
      step(dt);
      if (!live) { cur = null; return; }
      S.real.push(b.realBounce === true);
      if (b.rallyStrokeCount !== n0 || b.lastHitter !== h0){ cur = null; return; }
      if (v0.y < 0 && b.vel.y > 0 && b.pos.y <= .0751 && y0 > .0749){
        // colmo libero dopo il rimbalzo (stessa fisica del volo del motore, senza che nessuno colpisca): chi gioca spesso
        // colpisce prima del colmo, quindi l'altezza vera prima del colpo non basta
        let y = b.pos.y, vx = b.vel.x, vy = b.vel.y, vz = b.vel.z, top = y, dist = 0;
        for (let i = 0; i < 600 && vy > -1e-9; i++){ const d = Math.max(0, 1 - .012*Math.hypot(vx, vy, vz)/120); vx *= d; vy *= d; vz *= d; vy -= (9.15 + b.spin.x*.14)/120; y += vy/120; dist += Math.hypot(vx, vz)/120; if (y > top) top = y; }
        cur = { kind: kindOf(b), spin: +b.spin.x.toFixed(1), hIn: Math.hypot(v0.x, v0.z), hOut: Math.hypot(b.vel.x, b.vel.z), vyOut: b.vel.y, peak: top, peakDist: dist, z: b.pos.z, n: n0, who: h0 };
        S.bounces.push(cur); if (b.bounceCountOnCurrentSide === 1) land = [+b.pos.x.toFixed(2), +b.pos.z.toFixed(2)];
      }
    };
    let swung = -1, idle = 0, last = { n: 0, who: '' }, k = 0;
    const tick = () => {
      requestAnimationFrame(tick);
      const b = E.ball, live = E.phase === 'RALLY' && b.inPlay;
      if (live){
        idle = 0;
        const who = b.lastHitter === 'player' ? 'player' : 'opponent';
        if (b.rallyStrokeCount !== last.n || who !== last.who){ last = { n: b.rallyStrokeCount, who }; S.hits[who]++; strokes++; }
        if (who === 'opponent' && b.vel.z > 0 && Math.hypot(b.pos.x - E.player.pos.x, b.pos.z - E.player.pos.z) < 4.2 && swung !== b.rallyStrokeCount){
          swung = b.rallyStrokeCount; E.motionController._emitSwing({ source: 'keyboard', shotType: SHOTS[k++ % 3], speed: 1.18, dirX: 0, dirY: -.45 });
        }
      } else if (++idle > 40 && !window.__rbStop){ idle = 0; swung = -1; rally(); }
    };
    rally(); requestAnimationFrame(tick);
  });
  await p.waitForFunction(MIN => { const c = { top: 0, slice: 0, flat: 0 }; for (const b of __rb.bounces) c[b.kind]++; return c.top >= 12 && c.slice >= 6 && c.flat >= 6 && __rb.hits.player >= MIN && __rb.points >= 6; }, MIN_HITS, { timeout: 240000 }).catch(() => {});
  const S = await p.evaluate(() => { window.__rbStop = true; return __rb; });
  const by = {};
  for (const b of S.bounces){ const K = (by[b.kind] ||= { n: 0, keep: [], hOut: [], vy: [], peak: [], dist: [] }); K.n++; K.keep.push(b.hOut/b.hIn); K.hOut.push(b.hOut); K.vy.push(b.vyOut); K.peak.push(b.peak); K.dist.push(b.peakDist); }
  const med = a => (a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : NaN);
  const sum = Object.fromEntries(Object.entries(by).map(([k, K]) => [k, { n: K.n, tiene: +med(K.keep).toFixed(3), vDopo: +med(K.hOut).toFixed(2), vyDopo: +med(K.vy).toFixed(2), colmo: +med(K.peak).toFixed(2), colmoA: +med(K.dist).toFixed(2) }]));
  const realOk = S.real.length > 100 && S.real.every(r => r === on);
  check(`${tag} la palla rimbalza con la regola scelta in ogni passo dello scambio`, realOk, `${S.real.length} passi, regola ${on}`);
  // (i colpi dalla tastiera della prova sono spesso angoli corti che la CPU non prende, con l'opzione spenta come accesa:
  // quanto la CPU arriva sulle palle lo misurano i banchi, audit:cpu e audit:drop; qui serve una partita con dei rimbalzi)
  check(`${tag} partita giocata: colpi di tutti e due, rimbalzi di top, tagliato e piatto`, S.hits.player >= 10 && S.hits.opponent >= 3 && sum.top?.n >= 6 && sum.slice?.n >= 3 && sum.flat?.n >= 3,
    `colpi: giocatore ${S.hits.player}, CPU ${S.hits.opponent} in ${S.points} punti; rimbalzi ${JSON.stringify(Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, v.n])))}`);
  const lo = on ? [.58, .88] : [.78, .95];
  check(`${tag} velocità orizzontale dopo il rimbalzo: tiene ${lo[0]}–${lo[1]} (mediana per tipo)`, ['top', 'slice', 'flat'].every(k => sum[k] && sum[k].tiene >= lo[0] && sum[k].tiene <= lo[1]), JSON.stringify(sum));
  if (on) check(`${tag} il top tiene più velocità del tagliato e sale di più`, sum.top && sum.slice && sum.top.tiene > sum.slice.tiene && sum.top.colmo > sum.slice.colmo, JSON.stringify({ top: sum.top, tagliato: sum.slice }));
  const avgRally = S.rallies.length ? S.rallies.reduce((a, b) => a + b, 0)/S.rallies.length : 0;
  console.log(`${tag} misure dopo il rimbalzo (mediane): ${JSON.stringify(sum)}; punti ${S.points}, colpi per punto ${avgRally.toFixed(1)}, fine dei punti ${JSON.stringify(S.ends.reduce((a, e) => ((a[e] = (a[e] || 0) + 1), a), {}))}`);
  if (S.missed.length) console.log(`${tag} palle di chi gioca non prese dalla CPU: ${JSON.stringify(S.missed)}`);
  check(`${tag} nessun errore nella pagina`, !g.errs.length, g.errs.join(' | ').slice(0, 300));
  await g.ctx.close();
  return { edizione, on: salvato, sum, hits: S.hits, points: S.points, rallyAvg: +avgRally.toFixed(2), ends: S.ends };
}

const out = [];
try {
  if (process.env.SOLO){ const [ed, on] = process.env.SOLO.split(':'); out.push(await match(ed, on === '1')); }
  else {
    // fiera: la riga non c'è e anche con «1» salvato si gioca con il rimbalzo di sempre
    await options('torino-2026'); out.push(await match('torino-2026', true));
    await options('generico'); for (const on of [false, true]) out.push(await match('generico', on));
  }
} finally {
  await B.close();
}
if (process.env.JSON) writeFileSync(process.env.JSON, JSON.stringify(out, null, 1));
// confronto spento / acceso nella stessa edizione: con l'opzione accesa la palla frena di più per ogni tipo di colpo
// (almeno 3 punti percentuali: il top carico, di proposito, frena poco più di prima: 0,86 contro 0,91)
for (const ed of process.env.SOLO ? [] : ['generico']){
  const a = out.find(r => r.edizione === ed && !r.on)?.sum, b = out.find(r => r.edizione === ed && r.on)?.sum;
  check(`[${ed}] acceso contro spento: la palla frena di più dopo il rimbalzo (top, tagliato, piatto)`, !!a && !!b && ['top', 'slice', 'flat'].every(k => a[k] && b[k] && b[k].tiene < a[k].tiene - .03),
    JSON.stringify(Object.fromEntries(['top', 'slice', 'flat'].map(k => [k, [a?.[k]?.tiene, b?.[k]?.tiene]]))));
}
summary();
process.exit(process.exitCode || 0);
