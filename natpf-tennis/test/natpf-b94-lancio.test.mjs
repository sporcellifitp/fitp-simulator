// B94 · lancio del servizio con la palla nella mano e palla in proporzione (richiesta dell'utente del 29/11/2026; solo il
// generico, la fiera resta identica). Funzioni pure, motore senza disegno (createHeadlessEngine), agganci nel codice.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import GENERICO from '../src/natpf/edizioni/generico.js';
import TORINO from '../src/natpf/edizioni/torino-2026.js';
import { impostaEdizione, impostaGioco, lancioVy, LANCIO } from '../src/natpf/natpf_edition.js';
import * as LM from '../src/natpf/natpf_lancio_mano.js';
import { BALL_RADIUS } from '../src/natpf/natpf_character.js';
import { createHeadlessEngine } from '../scripts/audit/headless-engine.mjs';

const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const conEdizione = (t, id) => { impostaEdizione(id); t.after(() => { impostaEdizione(null); impostaGioco(null); }); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

test('B94 pacchetti: carica del lancio e palla vera solo nel generico; spenta con carica=0', t => {
  assert.deepEqual(Object.keys(GENERICO.lancio).sort(), Object.keys(TORINO.lancio).sort(), 'stessa forma');
  for (const v of Object.values(TORINO.lancio)) assert.equal(v, null);
  assert.equal(LM.lancioMano(TORINO), null);
  const G = LM.lancioMano(GENERICO);
  assert.equal(G.carica, 0.3); assert.deepEqual([...G.rilascio], [0.24, 1.6, 0.3]); assert.equal(G.braccio, 0.3);
  assert.deepEqual({ ...G.pallaVera }, { schermo: 0.0095, massimo: 1.65 });
  t.after(() => impostaGioco(null));
  impostaGioco({ carica: 0 }); assert.equal(LM.lancioMano(GENERICO), null, 'carica=0: il lancio di prima');
  impostaGioco({ carica: 0.2 }); assert.equal(LM.lancioMano(GENERICO).carica, 0.2);
});

test('B94 fisica: dal rilascio la palla arriva al colmo di sempre; la carica parte ferma e arriva con la velocità del lancio', () => {
  const v0 = 5.4, A = LM.colmo(v0);
  assert.ok(Math.abs(A - (1.18 + v0*v0/(2*LANCIO.g))) < 1e-9 && Math.abs(A - 2.77) < 0.01, `colmo ${A}`);
  const vy = LM.velocitaRilascio(1.6, v0);
  assert.ok(Math.abs(1.6 + vy*vy/(2*LANCIO.g) - A) < 1e-9, 'stesso colmo dal rilascio');
  assert.ok(vy > 4.4 && vy < 4.8, `rilascio a ${vy} m/s`);
  // un servizio vero: rilascio a 1,6–1,9 m e 4–5 m/s, palla che sale ~1 m sopra il rilascio in ~0,5 s
  assert.ok(vy/LANCIO.g > 0.45 && vy/LANCIO.g < 0.55);
  const H = V(1, 0.95, 12), R = V(0.9, 1.6, 11.7), p = new THREE.Vector3(), v = new THREE.Vector3();
  LM.percorsoCarica(H, R, vy, 0.3, 0, p, v); assert.ok(p.distanceTo(H) < 1e-9 && v.length() < 1e-9, 'parte ferma dalla mano');
  LM.percorsoCarica(H, R, vy, 0.3, 1, p, v); assert.ok(p.distanceTo(R) < 1e-9 && Math.abs(v.y - vy) < 1e-9 && Math.abs(v.x) < 1e-9 && Math.abs(v.z) < 1e-9, 'arriva al rilascio in salita');
  // sale sempre (niente ritorno in basso) e accelera
  let y0 = H.y, vy0 = 0;
  for (let u = 0.05; u <= 1.0001; u += 0.05){ LM.percorsoCarica(H, R, vy, 0.3, u, p, v); assert.ok(p.y >= y0 - 1e-9, `sale a u=${u}`); y0 = p.y; if (u > 0.3) assert.ok(v.y >= vy0 - 1e-6, 'accelera'); vy0 = v.y; }
});

test('B94 punti del lancio: davanti alla spalla della mano libera, specchiati per l\'avversario e per il mancino', () => {
  const cfg = LM.lancioMano(GENERICO);
  const io = { sideSign: 1, pos: V(1.35, 0, 12) }, cpu = { sideSign: -1, pos: V(-1, 0, -12) }, mancino = { sideSign: 1, pos: V(1.35, 0, 12), root: { scale: { x: -1 } } };
  assert.deepEqual(LM.puntoRilascio(io, cfg).toArray().map(x => +x.toFixed(3)), [1.11, 1.6, 11.7], 'sinistra (−x) e avanti (−z) di chi sta in basso');
  assert.deepEqual(LM.puntoRilascio(cpu, cfg).toArray().map(x => +x.toFixed(3)), [-0.76, 1.6, -11.7]);
  assert.deepEqual(LM.puntoRilascio(mancino, cfg).toArray().map(x => +x.toFixed(3)), [1.59, 1.6, 11.7], 'il mancino lancia con la destra');
  const h = LM.puntoAttesa(io); assert.ok(h.y < 1.2 && h.x < io.pos.x && h.z < io.pos.z, 'attesa: davanti al fianco della mano libera');
});

test('B94 palla in proporzione: vera vicino alla telecamera, mai sotto la grandezza minima sullo schermo, mai sopra quella di sempre', () => {
  const cfg = LM.lancioMano(GENERICO), vera = LM.RAGGIO_VERO/BALL_RADIUS;
  assert.equal(LM.scalaPalla(10, 45, TORINO), null, 'fiera: come sempre');
  assert.ok(Math.abs(LM.scalaPalla(1, 45, cfg) - vera) < 1e-9, 'vicinissima (prima persona): la grandezza vera');
  assert.equal(LM.scalaPalla(40, 45, cfg), 1.65, 'a fondo campo: quella di sempre (si vede)');
  const vicino = LM.scalaPalla(11, 45, cfg);   // chi batte, dalla telecamera di gioco
  assert.ok(vicino > vera && vicino < 0.8, `vicino ${vicino}`);
  // diametro sullo schermo vicino: la grandezza minima (0,95% dell'altezza)
  const diam = 2*BALL_RADIUS*vicino/(2*11*Math.tan(22.5*Math.PI/180));
  assert.ok(Math.abs(diam - 0.0095) < 1e-6, `diametro ${diam}`);
  // cresce con la distanza fino al tetto
  let s0 = 0; for (const d of [2, 6, 11, 20, 30, 40]){ const s = LM.scalaPalla(d, 45, cfg); assert.ok(s >= s0); s0 = s; }
});

test('B94 motore (generico): carica con la palla nella mano, poi il lancio dal rilascio al colmo di sempre; la CPU batte lì', t => {
  conEdizione(t, 'generico');
  const e = createHeadlessEngine({ difficulty: 'pro' });
  e.startNewMatch({ showStartBanner: false });
  e.score.server = 'player'; e.phase = 'SERVE_STANCE';
  e._startServeToss(e.player);
  assert.equal(e.phase, 'SERVE_STANCE', 'nella carica la palla è ancora in mano'); assert.ok(e.natpfCarica);
  assert.equal(e.ball.vel.length(), 0);
  const C = e.natpfCarica;
  e._startServeToss(e.player); assert.equal(e.natpfCarica, C, 'un secondo comando nella carica non la ricomincia');
  let passi = 0, prima = e.ball.pos.y;
  while (e.phase === 'SERVE_STANCE' && passi < 200){ e.step(1/120); passi++; assert.ok(e.ball.pos.y >= prima - 1e-9, 'la mano porta la palla su'); prima = e.ball.pos.y; }
  assert.equal(e.phase, 'SERVE_TOSS'); assert.ok(Math.abs(passi/120 - 0.3) < 0.02, `carica di ${passi/120} s`);
  const R = LM.puntoRilascio(e.player, LM.lancioMano());
  assert.ok(Math.abs(e.ball.vel.y - LM.velocitaRilascio(R.y)) < 0.2, `vy ${e.ball.vel.y}`);
  let top = 0; for (let i = 0; i < 240 && e.phase === 'SERVE_TOSS'; i++){ e.step(1/120); top = Math.max(top, e.ball.pos.y); }
  assert.ok(Math.abs(top - LM.colmo(lancioVy())) < 0.04, `colmo ${top}`);
  // la CPU: carica, lancio e battuta appena prima del colmo, come prima
  const c = createHeadlessEngine({ difficulty: 'pro' });
  c.startNewMatch({ showStartBanner: false });
  c.score.server = 'opponent'; c.phase = 'SERVE_STANCE'; c.phaseTimer = 0;
  let carica = false, battuta = null;
  for (let i = 0; i < 600 && c.phase !== 'RALLY'; i++){ c.step(1/120); carica ||= !!c.natpfCarica; if (c.phase === 'RALLY' && !battuta) battuta = c.ball.pos.y; }
  assert.ok(carica, 'anche la CPU carica il lancio'); assert.equal(c.phase, 'RALLY');
});

test('B94 motore (fiera): nessuna carica, il lancio di sempre da 1,18 m a 6,32 m/s', t => {
  conEdizione(t, 'torino-2026');
  const e = createHeadlessEngine({ difficulty: 'pro' });
  e.startNewMatch({ showStartBanner: false });
  e.score.server = 'player'; e.phase = 'SERVE_STANCE';
  e._startServeToss(e.player);
  assert.equal(e.phase, 'SERVE_TOSS'); assert.equal(e.natpfCarica, undefined);
  assert.equal(e.ball.pos.y, 1.18); assert.equal(e.ball.vel.y, 6.32);
});

test('B94 mano del lancio: tiene la palla nella carica, sale a braccio teso dopo il rilascio, lascia allo swing', () => {
  const cfg = LM.lancioMano(GENERICO), actor = { sideSign: 1, pos: V(1.35, 0, 12), racketKinematics: { swingActive: false } };
  const ball = { pos: V(1.2, 1.1, 11.9), vel: V(0, 2, 0) }, R = LM.puntoRilascio(actor, cfg);
  const engine = { phase: 'SERVE_STANCE', score: { server: 'player' }, player: actor, opponent: {}, ball, natpfCarica: { actor, a: R } };
  let M; for (let i = 0; i < 10; i++) M = LM.aggiornaManoLancio(engine, actor, 1/60, cfg);
  assert.ok(M.w > 0.99, `peso ${M.w}`); assert.ok(Math.abs(M.p.y - (ball.pos.y - LM.PALMO)) < 1e-9, 'palmo sotto la palla');
  engine.natpfCarica = null; engine.phase = 'SERVE_TOSS'; ball.pos.set(R.x, 2.2, R.z); ball.vel.set(0, 3, 0);
  for (let i = 0; i < 30; i++) M = LM.aggiornaManoLancio(engine, actor, 1/60, cfg);
  assert.ok(Math.abs(M.p.y - (R.y - LM.PALMO + cfg.braccio)) < 1e-6 && M.w > 0.99, `braccio teso a ${M.p.y}, peso ${M.w}`);
  actor.racketKinematics.swingActive = true;
  LM.aggiornaManoLancio(engine, actor, 1/60, cfg);
  for (let i = 0; i < 9; i++) M = LM.aggiornaManoLancio(engine, actor, 1/60, cfg);
  assert.equal(M.w, 0, 'in 0,15 s torna alle movenze');
  // chi non batte: niente
  const altro = { sideSign: -1, pos: V(0, 0, -12) };
  assert.equal(LM.aggiornaManoLancio(engine, altro, 1/60, cfg).w, 0);
});

test('B94 agganci: motore, movenze, personaggi 3D e del codice; il disegno della palla non tocca la palla del gioco', () => {
  const eng = read('../src/game_engine.js');
  assert.match(eng, /const LM = lancioMano\(\);\n\s+if \(LM\) \{\n\s+if \(this\.natpfCarica\) return;/);
  assert.match(eng, /this\._natpfLancioParte\(e, auto\);\n\s+\}/, 'fiera: il lancio di sempre');
  assert.match(eng, /pos \? this\.ball\.pos\.copy\(pos\) : this\.ball\.pos\.set\(e\.pos\.x \+ t, 1\.18, e\.pos\.z - e\.sideSign \* 0\.22\),\n\s+this\.ball\.vel\.set\(0, vy != null \? vy : lancioVyVero\(\), 0\),/);   // (B98: lancioVyVero, lancioVy più lancioSopra)
  assert.match(eng, /bp = \(this\._natpfBpMano \|\| \(this\._natpfBpMano = new o\.Vector3\(\)\)\)\.copy\(P\);/, 'vettore a parte per la palla in mano');
  const mov = read('../src/natpf/natpf_movenze.js');
  assert.match(mov, /if \(C && C\.actor === actor && engine\.phase === 'SERVE_STANCE'\) return Math\.max\(0, C\.dur - C\.t\);/);
  const rig = read('../src/natpf/natpf_mascot_rig.js');
  assert.match(rig, /const ML = actor\.natpfManoLancio, wl = clap \? 0 : ML\?\.w \|\| 0;/);
  assert.match(rig, /if \(wl > 1e-3 && rig\.group\)\{ rig\.group\.updateWorldMatrix\(true, false\); _sT\.copy\(ML\.p\); rig\.group\.worldToLocal\(_sT\); _T\.lerp\(_sT, wl\); \}/);
  const toy = read('../src/natpf/natpf_movenze_toy.js');
  assert.match(toy, /R\.handLPivot\.parent\.worldToLocal\(_c\); R\.handLPivot\.position\.lerp\(_c, wl\);/);
});
