// B82.2 · Rimbalzo realistico (natpf_rimbalzo.js, opzione spenta di base; docs/b82/rimbalzo.md):
//   - spento = identico: il rimbalzo del motore e quello della previsione fanno le stesse operazioni di prima, bit per bit;
//   - acceso: la palla frena dopo il rimbalzo nei limiti scelti, il top resta più alto e va più lontano del tagliato, la
//     previsione (natpf_impact.predictBall: piano di chi gioca e della CPU, segnale del momento giusto) è la traiettoria vera;
//   - opzione salvata (Opzioni → «Rimbalzo realistico») e, nella sfida tra due computer, quella dell'host arriva al P2;
//   - la prova «SOLO L'ASPETTO» del B81 (stessa partita su ogni campo) vale anche con l'opzione accesa.
// Mondo di prova con l'interfaccia vera (ui-world.mjs, sostituisce variabili globali): file a sé.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { makeWorld, fetches, $ } from './ui-world.mjs';
import { REAL_BOUNCE, REAL_BOUNCE_KEY, CLASSIC_BOUNCE, applyBounce, realBounceFactors, realBounceOf, readRealBounce, writeRealBounce } from '../src/natpf/natpf_rimbalzo.js';
import { PHYS, predictBall } from '../src/natpf/natpf_impact.js';
import { bounceSpin } from '../src/natpf/natpf_skill.js';
import { impostaEdizione } from '../src/natpf/natpf_edition.js';
// la scelta c'è solo in Tennis Simulator (le prove girano in fiera, test/register.mjs): le prove dell'opzione la forzano
const nelGenerico = t => { impostaEdizione('generico'); t.after(() => impostaEdizione(null)); };
import { createHeadlessEngine, mulberry32 } from '../scripts/audit/headless-engine.mjs';
import { SHOTS, fly } from '../scripts/audit/b82-rimbalzo.mjs';

const CARTELLA = fileURLToPath(new URL('..', import.meta.url));
const SPINS = [-40, -7, -6.5, -6, -5, -3, 0, 5, 9, 12, 13, 14, 15, 18, 22, 23, 26, 28, 60, NaN];

/* ---------- spento: identico ---------- */
test('B82.2 spento: il rimbalzo è quello di prima, bit per bit (motore e previsione), con le costanti di prima', () => {
  assert.deepEqual([CLASSIC_BOUNCE.up, CLASSIC_BOUNCE.along], [PHYS.BOUNCE, PHYS.FRICTION]);
  assert.deepEqual([PHYS.BOUNCE, PHYS.FRICTION], [.77, .86]);
  const rng = mulberry32(82);
  for (let i = 0; i < 2000; i++){
    const vx = (rng() - .5)*12, vy = -rng()*14, vz = (rng() - .5)*50, sx = SPINS[i % SPINS.length];
    // le operazioni del motore di prima (game_engine._stepPhysics fino a c9f947c)
    const old = new THREE.Vector3(vx, vy, vz);
    old.y = -old.y * 0.77 * bounceSpin(sx).up; old.x *= 0.86; old.z *= 0.86 * bounceSpin(sx).along;
    const now = applyBounce(new THREE.Vector3(vx, vy, vz), sx, false);
    assert.ok(Object.is(now.x, old.x) && Object.is(now.y, old.y) && Object.is(now.z, old.z), `spin ${sx}: ${now.toArray()} ≠ ${old.toArray()}`);
  }
});

// predictBall di prima (natpf_impact.js fino a c9f947c), copiata per il confronto
function predictOld(b, { maxT = 2.8, dt = PHYS.DT, stopZ = 14.5 } = {}){
  const f = v => (Number.isFinite(v) ? v : 0);
  let x = f(b.pos.x), y = f(b.pos.y), z = f(b.pos.z), vx = f(b.vel.x), vy = f(b.vel.y), vz = f(b.vel.z);
  const sx = f(b.spin?.x), sy = f(b.spin?.y), bs = bounceSpin(sx), out = [];
  let bounces = 0;
  for (let t = dt; t <= maxT; t += dt){
    const d = Math.max(0, 1 - PHYS.AIR_DRAG*Math.hypot(vx, vy, vz)*dt);
    vx *= d; vy *= d; vz *= d; vy -= (PHYS.GRAVITY + sx*.14)*dt; vx += sy*.12*dt;
    x += vx*dt; y += vy*dt; z += vz*dt;
    if (y <= .075 && vy < 0){ y = .075; vy = -vy*PHYS.BOUNCE*bs.up; vx *= PHYS.FRICTION; vz *= PHYS.FRICTION*bs.along; bounces++; }
    out.push({ t, x, y, z, vy, bounces });
    if ((vz >= 0 ? z : -z) > stopZ || bounces > 1) break;
  }
  return out;
}

test('B82.2 spento: la previsione della palla è identica a prima (2000 palle a caso), anche con la palla senza regola', () => {
  const rng = mulberry32(2082);
  for (let i = 0; i < 2000; i++){
    const b = { pos: new THREE.Vector3((rng() - .5)*8, .2 + rng()*2.5, (rng() - .5)*24), vel: new THREE.Vector3((rng() - .5)*8, (rng() - .5)*12, (rng() - .5)*50),
      spin: new THREE.Vector3(SPINS[i % SPINS.length], (rng() - .5)*12, 0) };
    if (i % 3 === 1) b.realBounce = false;
    const opts = i % 4 === 0 ? { maxT: 3.5, stopZ: 40 } : {};
    assert.deepEqual(predictBall(b, opts), predictOld(b, opts), `palla ${i}`);
  }
});

test('B82.2 spento: nel motore il valore di base è spento; partita uguale con l’opzione mai toccata e spenta', async () => {
  const play = async setup => {
    const e = createHeadlessEngine({ difficulty: 'pro' }); setup(e); e.startNewMatch({ showStartBanner: false });
    e.autoPlayMode = false; e.userHasInteracted = true;
    const real = Math.random; Math.random = mulberry32(7); const trace = [];
    try {
      e.score.server = 'opponent'; e._setupPointServe({ showBanner: false });
      for (let k = 0; k < 120*8; k++){ e.step(1/120); if (k % 12 === 0) trace.push([e.phase, e.ball.realBounce, ...e.ball.pos.toArray(), ...e.ball.vel.toArray()]); }
    } finally { Math.random = real; }
    return trace;
  };
  const a = await play(e => { delete e.natpfRealBounce; }), b = await play(e => { e.natpfRealBounce = false; }), c = await play(e => { e.natpfRealBounce = true; });
  assert.deepEqual(b, a);
  assert.ok(a.every(r => r[1] === false), 'la palla rimbalza con la regola di sempre');
  assert.ok(c.every(r => r[1] === true));
  assert.notDeepEqual(c, a, 'acceso: la partita cambia');
  assert.equal(readRealBounce({ storage: null }), false, 'senza niente di salvato: spento');
});

/* ---------- acceso ---------- */
test('B82.2 acceso: fattori nei limiti; il top tiene più velocità e salta più del piatto, il piatto più del tagliato', () => {
  const top = realBounceFactors(18), carico = realBounceFactors(23), flat = realBounceFactors(12), cut = realBounceFactors(-6.5), drop = realBounceFactors(-3);
  assert.ok(Math.abs(flat.along - REAL_BOUNCE.along) < 1e-12 && Math.abs(flat.up - REAL_BOUNCE.up) < 1e-12, 'il piatto (12) ha i valori di base');
  assert.ok(REAL_BOUNCE.along >= .72 && REAL_BOUNCE.along <= .75, `orizzontale di base ${REAL_BOUNCE.along} (proposta 0,72–0,75)`);
  assert.ok(REAL_BOUNCE.up >= .74 && REAL_BOUNCE.up <= .77, `verticale di base ${REAL_BOUNCE.up} (oggi 0,77, riferimento 0,74)`);
  assert.ok(carico.along >= top.along && top.along > flat.along && flat.along > drop.along && drop.along >= cut.along);
  assert.ok(carico.up >= top.up && top.up > flat.up && flat.up > cut.up);
  for (const s of SPINS){
    const r = realBounceFactors(s), c = bounceSpin(s);
    assert.ok(r.along >= .6 && r.along <= .87, `spin ${s}: orizzontale × ${r.along.toFixed(3)}`);
    assert.ok(r.up >= .58 && r.up <= .9, `spin ${s}: verticale × ${r.up.toFixed(3)}`);
    // frena sempre più di prima (oggi 0,86 × 0,95…1,06)
    assert.ok(r.along < CLASSIC_BOUNCE.along*c.along, `spin ${s}: ${r.along.toFixed(3)} < ${(CLASSIC_BOUNCE.along*c.along).toFixed(3)}`);
  }
  // la componente laterale frena come quella lungo il campo (prima solo × 0,86)
  const v = applyBounce({ x: 2, y: -6, z: -20 }, 18, true);
  assert.ok(Math.abs(v.x/2 - v.z/-20) < 1e-12 && v.y > 0);
});

test('B82.2 acceso nel motore: velocità dopo il rimbalzo nei limiti, top più alto e più lungo del tagliato, previsione = traiettoria vera', () => {
  const r = {};
  for (const s of SHOTS) for (const real of [false, true]) r[`${s.id}${real ? '+' : ''}`] = fly(s, real);
  for (const s of SHOTS){
    const off = r[s.id], on = r[`${s.id}+`];
    assert.ok(on.keep >= .6 && on.keep <= .87, `${s.id}: tiene ${on.keep} della velocità orizzontale`);
    assert.ok(on.keep < off.keep - .04, `${s.id}: frena più di prima (${on.keep} contro ${off.keep})`);
    assert.ok(on.secondDist < off.secondDist, `${s.id}: secondo rimbalzo più vicino (${on.secondDist} contro ${off.secondDist} m)`);
    // previsione = traiettoria vera (stessa fisica, stesso passo), spento e acceso
    assert.ok(off.predErr < 1e-9 && on.predErr < 1e-9, `${s.id}: scarto della previsione ${off.predErr} / ${on.predErr} m`);
  }
  const top = r['top+'], cut = r['tagliato+'], flat = r['piatto+'];
  assert.ok(top.peakY > flat.peakY && flat.peakY > cut.peakY, `colmo: top ${top.peakY}, piatto ${flat.peakY}, tagliato ${cut.peakY} m`);
  assert.ok(top.keep > flat.keep && flat.keep > cut.keep, `tiene: top ${top.keep}, piatto ${flat.keep}, tagliato ${cut.keep}`);
  assert.ok(top.secondDist > cut.secondDist + 2, `top più lungo: ${top.secondDist} contro ${cut.secondDist} m`);
  // il tagliato resta basso: sulla riga di fondo più basso di prima; il top sale almeno come prima
  assert.ok(cut.baseY < r['tagliato'].baseY && cut.peakY < .7, `tagliato sul fondo ${cut.baseY} m (prima ${r['tagliato'].baseY})`);
  assert.ok(top.peakY >= r['top'].peakY, `top: colmo ${top.peakY} m (prima ${r['top'].peakY})`);
});

/* ---------- opzione ---------- */
test('B82.2 Opzioni → «Rimbalzo realistico»: spento di base; Sì lo accende subito e lo salva, No lo spegne', async t => {
  nelGenerico(t);
  const w = await makeWorld({ controller: 'mouse' }), L = w.lobby, E = w.E;
  assert.equal(localStorage.getItem(REAL_BOUNCE_KEY), null);
  assert.equal(readRealBounce(), false); assert.equal(realBounceOf(E), false);
  L.setRealBounce(true);
  assert.equal(localStorage.getItem(REAL_BOUNCE_KEY), '1'); assert.equal(readRealBounce(), true);
  assert.equal(E.natpfRealBounce, true); assert.equal(realBounceOf(E), true);
  assert.match($('natpf-toast').textContent, /Rimbalzo realistico acceso/);
  E.step(1/120); assert.equal(E.ball.realBounce, true, 'la palla rimbalza con la regola nuova dal passo dopo');
  // il clic sul pulsante della pagina passa da qui
  const click = v => { const ev = { target: { closest: sel => (sel === '[data-natpf-rimbalzo]' ? { dataset: { natpfRimbalzo: v } } : null) }, stopPropagation(){} }; for (const l of $('title-modal').ls.click || []) l.fn(ev); };
  click('0'); assert.equal(localStorage.getItem(REAL_BOUNCE_KEY), '0'); assert.equal(E.natpfRealBounce, false);
  assert.match($('natpf-toast').textContent, /spento/);
  E.step(1/120); assert.equal(E.ball.realBounce, false);
  click('1'); assert.equal(localStorage.getItem(REAL_BOUNCE_KEY), '1'); assert.equal(E.natpfRealBounce, true);
  // valori salvati strani: spento
  for (const v of ['', 'si', 'true', '2']){ localStorage.setItem(REAL_BOUNCE_KEY, v); assert.equal(readRealBounce(), false, v); }
  assert.equal(writeRealBounce(false), false); assert.equal(localStorage.getItem(REAL_BOUNCE_KEY), '0');
  // storage che non funziona (finestra privata): spento, nessun errore
  const broken = { getItem(){ throw new Error('x'); }, setItem(){ throw new Error('x'); } };
  assert.equal(readRealBounce({ storage: broken }), false); assert.equal(writeRealBounce(true, { storage: broken }), true);
});

test('B82.2: la voce è nella pagina Opzioni (non in «Pronto per la partita»), in italiano, con Sì · No', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const opts = html.slice(html.indexOf('data-page="options"'), html.indexOf('data-page="controller"'));
  assert.match(opts, /<span class="lobby-label">Rimbalzo realistico<\/span>/);
  const row = opts.slice(opts.indexOf('Rimbalzo realistico</span>'));
  assert.match(row.slice(0, 700), /data-natpf-rimbalzo="1"[^>]*>Sì<\/button\s*><button type="button" class="seg-btn" data-natpf-rimbalzo="0"[^>]*>No<\/button>/);
  assert.equal(html.split('data-natpf-rimbalzo="1"').length, 2, 'una voce sola');
});

test('B82.2 nella fiera: nessuna riga, la chiave non si legge né si scrive, il rimbalzo è sempre quello di sempre', async () => {
  localStorage.setItem(REAL_BOUNCE_KEY, '1');                     // anche se qualcuno l'avesse salvata
  const w = await makeWorld({ controller: 'mouse' }), L = w.lobby, E = w.E;
  assert.equal(readRealBounce(), false); assert.equal(E.natpfRealBounce, false); assert.equal(realBounceOf(E), false);
  L._paintOptions();
  assert.ok($('natpf-rimbalzo-row').classList.contains('hidden'), 'la riga resta nascosta');
  localStorage.removeItem(REAL_BOUNCE_KEY);
  L.setRealBounce(true);
  assert.equal(localStorage.getItem(REAL_BOUNCE_KEY), null, 'niente scritto'); assert.equal(E.natpfRealBounce, false);
  assert.equal(writeRealBounce(true), false);
  E.step(1/120); assert.equal(E.ball.realBounce, false);
});

test('B82.2 in Tennis Simulator: la riga si vede', async t => {
  nelGenerico(t);
  const w = await makeWorld({ controller: 'mouse' }); w.lobby._paintOptions();
  assert.equal($('natpf-rimbalzo-row').classList.contains('hidden'), false);
});

/* ---------- sfida tra due computer ---------- */
const snapshots = since => fetches.slice(since).filter(f => String(f.url).includes('/api/match/sync')).map(f => JSON.parse(f.body).snapshot);

test('B82.2, sfida tra due computer: l’host manda il suo rimbalzo nello snapshot (partita e lobby)', async t => {
  nelGenerico(t);
  for (const on of [false, true]){
    const w = await makeWorld({ controller: 'mouse' }); w.advance(300);
    const { E, lobby, hud } = w;
    lobby.setRealBounce(on);
    const s0 = fetches.length;
    lobby.menu('play'); hud.selectedDifficulty = '1v1'; E._applyDifficultyTuning('1v1'); await E.createMultiplayerRoom(); await w.flush();
    lobby.setMode('friend'); lobby.go('match'); w.advance(300);
    E._handleRoomStateUpdate({ p2Online: true, p2Ready: true }); w.advance(200);
    const lob = snapshots(s0).filter(s => s.lobby);
    assert.ok(lob.length && lob.every(s => s.rb === on), `lobby, acceso ${on}: ${JSON.stringify(lob.map(s => s.rb))}`);
    w.pressStart(); w.advance(300); if (w.ui.training?.active) w.ui.training.skip(); w.advance(300);
    assert.ok(E._versusInMatch(), `fase ${E.phase}`);
    const since = fetches.length; w.advance(600);
    const match = snapshots(since).filter(s => !s.lobby && !s.paused && s.phase);
    assert.ok(match.length && match.every(s => s.rb === on), `partita, acceso ${on}: ${JSON.stringify(match.map(s => s.rb))}`);
  }
});

test('B82.2, computer del P2: vale il rimbalzo dell’host, non la scelta salvata qui; un host di prima = il rimbalzo di sempre', async t => {
  nelGenerico(t);
  const w = await makeWorld({ controller: 'mouse', role: 'p2' }); w.advance(300);
  const { E } = w;
  w.lobby.setRealBounce(true);                                    // sul computer del P2 era acceso
  E.startNewMatch({ showStartBanner: false }); E.autoPlayMode = false;
  assert.ok(E.isMultiplayer && E.playerRole === 'p2');
  assert.equal(realBounceOf(E), false, 'fino allo snapshot dell’host: il rimbalzo di sempre');
  let seq = 0;
  const snap = (extra = {}) => { E._handleRoomStateUpdate({ p1Online: true, hostName: 'Ada', epoch: 'x', snapshotSeq: ++seq,
    snapshot: { phase: 'RALLY', phaseTimer: 1, score: { ...E.score }, ball: { px: 0, py: 1.4, pz: 0, vx: 0, vy: 3, vz: -4, inPlay: true, lastHitter: 'player', shotType: 'TOPSPIN', rallyStrokeCount: 3 }, ...extra } }); w.advance(50); };
  snap({ rb: true }); assert.equal(realBounceOf(E), true, 'host acceso');
  E.step(1/120); assert.equal(E.ball.realBounce, true, 'la palla del P2 rimbalza come quella dell’host');
  w.lobby.setRealBounce(false);                                   // la scelta di qui non conta durante la sfida
  E.step(1/120); assert.equal(E.ball.realBounce, true);
  snap({ rb: false }); E.step(1/120); assert.equal(E.ball.realBounce, false, 'host spento');
  w.lobby.setRealBounce(true);
  snap(); E.step(1/120); assert.equal(E.ball.realBounce, false, 'host di prima (nessun campo): il rimbalzo di sempre');
  // fuori dalla sfida torna la scelta di questo computer
  E.isMultiplayer = false; E.playerRole = 'p1'; E.step(1/120); assert.equal(E.ball.realBounce, true);
  // stesso schermo: un motore solo, vale la scelta di questo computer
  const one = createHeadlessEngine({ difficulty: 'pro' }); Object.assign(one, { isMultiplayer: true, playerRole: 'p1', natpfRealBounce: true, natpfHostRealBounce: false });
  assert.equal(realBounceOf(one), true);
});

/* ---------- B81: solo l'aspetto, anche con l'opzione accesa ---------- */
test('B82.2 + B81: con il rimbalzo realistico acceso lo stesso scambio ha la stessa traiettoria su ogni campo (e cambiando campo)', () => {
  const gioca = (campo, on) => {
    const testo = execFileSync(process.execPath, ['--import', './test/register.mjs', 'scripts/audit/b81-scambio.mjs', campo, '6'], { cwd: CARTELLA, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], env: { ...process.env, NATPF_RIMBALZO: on ? '1' : '0' } });
    const { campo: _, cambi, ...impronta } = JSON.parse(testo.split('\n').filter(r => r.startsWith('{')).at(-1));
    return { impronta, cambi };
  };
  const senza = gioca('senza', true).impronta, spento = gioca('senza', false).impronta;
  assert.ok(senza.punti === 6 && senza.rimbalzi.length > 20, JSON.stringify(senza).slice(0, 300));
  assert.notEqual(senza.traiettoria, spento.traiettoria, 'l’opzione accesa cambia davvero la partita');
  for (const c of ['aperto', 'erba', 'terra', 'cemento']) assert.deepEqual(gioca(c, true).impronta, senza, `${c}: stessa traiettoria e stesso esito`);
  const cambi = gioca('cambi', true);
  assert.ok(cambi.cambi >= 4, `${cambi.cambi} cambi di campo`);
  assert.deepEqual(cambi.impronta, senza, 'cambiando campo: stessa traiettoria e stesso esito');
});
