// Audit movenze (05/12/2026) · FOTOGRAMMI VERI DEL GIOCO intorno ai colpi, scelti da soli. Come
// natpf-tennis/scripts/movenze/fogli-gioco.mjs (stesso scambio: chi gioca simulato contro la CPU, gioco fermo, caso fisso,
// 60 Hz), ma in due giri: nel primo si gioca senza disegnare e si annotano i colpi (chi, servizio o scambio, quota della
// palla e del punto disegnato), nel secondo (pagina ricaricata, stessa partita) si fotografano i colpi scelti.
//   cd natpf-tennis
//   node ../docs/audit-lancio/strumenti/movenze/fogli-eventi.mjs --out <cartella> [--cpu 2] [--servizio 1] [--giocatore 1]
//        [--basse 1] [--prima 0.5] [--dopo 0.3] [--ogni 2] [--vista lato|fronte|dietro|gioco] [--secondi 70] [--disegno 60|30]
//        [--w 360] [--h 300] [--port 3767] [--parametri "&personaggi3d=fulmine,aura"] [--batte cpu]
// --batte cpu: battuta «Alternata» e la CPU batte per prima (di base, contro la CPU, batte sempre chi gioca)
// Ogni colpo: una cartella con i fotogrammi (fNNNN.jpg, il colpo è quello segnato in info.txt) e un foglio unico foglio.jpg
// (montage di ImageMagick, se c'è). --basse: colpi della CPU con la palla sotto 0,6 m nell'istante del colpo.
import { createRequire } from 'node:module'; import { spawn, spawnSync } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR || '/opt/node22/lib/node_modules/playwright/')(process.env.PLAYWRIGHT_DIR || '/opt/node22/lib/node_modules/playwright');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('--out', 'fogli-eventi')), PRIMA = +arg('--prima', '0.5'), DOPO = +arg('--dopo', '0.3'), OGNI = +arg('--ogni', '2');
const VISTA = arg('--vista', 'lato'), W = +arg('--w', '360'), H = +arg('--h', '300'), PORT = +arg('--port', '3767'), SEC = +arg('--secondi', '70');
const VUOI = { cpu: +arg('--cpu', '2'), servizio: +arg('--servizio', '1'), giocatore: +arg('--giocatore', '1'), basse: +arg('--basse', '1'), servizioCpu: +arg('--servizio-cpu', '0') };
const FPS = +arg('--disegno', '60'), BATTE = arg('--batte', '');
const PAR = arg('--parametri', '&personaggi3d=fulmine,aura'), GAME = process.cwd();
fs.mkdirSync(OUT, { recursive: true });
const env = { ...process.env, DISABLE_HMR: 'true' }; delete env.NATPF_EDIZIONE;
const srv = spawn(process.execPath, [path.join(GAME, 'node_modules/vite/bin/vite.js'), '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env, stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const up = async u => { for (let i = 0; i < 160; i++){ if (await new Promise(r => http.get(u, s => { s.resume(); r(s.statusCode === 200); }).on('error', () => r(false)))) return true; await sleep(500); } return false; };
const errori = []; let B;
// prepara la pagina: stessa partita di fogli-gioco.mjs; E.__passo() fa un fotogramma (1/FPS s) e annota i colpi in E.__colpi
async function pagina(ctx){
  const p = await ctx.newPage(); p.on('pageerror', e => errori.push(e.message));
  await p.goto(`http://127.0.0.1:${PORT}/?intro=0&menu=vecchio${PAR}`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__natpfTennis?.natpfUi?.lobby && window.__natpfTennis.player?.root, null, { timeout: 240000 });
  await p.waitForTimeout(3000);
  await p.evaluate(async ({ TRE, FPS, BATTE }) => {
    const E = __natpfTennis, ui = E.natpfUi;
    const C = window.__C = await import('/src/natpf/natpf_character.js');
    if (TRE){ for (let k = 0; k < 150 && !(E.player.natpfMascot3dOn && E.opponent.natpfMascot3dOn); k++){ C.updateNatpfCharacters(E); await new Promise(r => setTimeout(r, 200)); } }
    E.__upd = E.update.bind(E); E.update = () => {}; E.__render = E.render.bind(E); E.render = () => {};
    { let x = 20261126; Math.random = () => ((x = (x * 16807) % 2147483647) / 2147483647); }
    ui.events.nickname = 'Ada'; E.hud.hideTitleModal?.(); ui.lobby.visible = false; ui.testInput = true; ui.selectController('mouse', { open: false });
    E.autoPlayMode = false; E.userHasInteracted = true; E.isMultiplayer = false;
    E._applyDifficultyTuning?.('casual'); E.matchConfig.difficulty = 'casual';
    if (BATTE === 'cpu'){ E.natpfServeRule = 'alternata'; E.natpfServeFirst = 'opponent'; }
    E.natpfFair = false; E.setViewMode('third'); E.startNewMatch({ showStartBanner: false });
    let s = 4242; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), g = () => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());
    const tipi = ['topspin', 'topspin', 'flat', 'topspin', 'slice', 'topspin'];
    let intent = null, serveAt = null, n = 0; const step = E._stepPhysics.bind(E);
    E._stepPhysics = dt => {
      if (E.phase === 'SERVE_STANCE'){ intent = null; if (E.score.server === 'player' && E.phaseTimer > 0.7){ E._handleUserTossInput({}); serveAt = E.elapsedTime + 0.55 + g() * 0.04; } }
      if (E.phase === 'SERVE_TOSS' && E.score.server === 'player' && serveAt != null && E.elapsedTime >= serveAt){ serveAt = null; E._handleUserSwingInput({ source: 'audit', speed: 1.25 + g() * 0.08, dirX: g() * 0.25 }); }
      if (E.phase === 'RALLY' && E.ball.inPlay){
        if (E.ball.lastHitter === 'player') intent = null;
        else if (E.ball.vel.z > 0.5 && E.ball.pos.z > -6){
          if (!intent) intent = { err: g() * 0.06, sent: false };
          const r = E.ball.pos.z - E.player.pos.z, tti = (-0.45 - r) / Math.max(0.5, E.ball.vel.z - E.player.vel.z);
          if (!intent.sent && tti <= -intent.err){ intent.sent = true; const tipo = tipi[n++ % tipi.length];
            E._handleUserSwingInput({ source: 'audit', shotType: tipo, speed: 1.2 + g() * 0.1, dirX: Math.max(-1, Math.min(1, g() * 0.55)) }); }
        }
      }
      step(dt);
    };
    E.__n = 0; E.__colpi = []; let visto = -1;
    E.__passo = () => {
      E.__upd(1/FPS); C.updateNatpfCharacters(E); E.__n++;
      const L = E.natpfLancio;
      if (L && L.at >= 0 && L.at !== visto){ visto = L.at; const a = L.bound || (E.ball.lastHitter === 'opponent' ? E.opponent : E.player), rk = a.racketKinematics;
        E.__colpi.push({ n: E.__n, chi: a === E.player ? 'A' : 'B', servizio: !!rk?.isServe, lato: rk?.swingSide || '', y: +L.p.y.toFixed(2), yv: +(L.pv || L.p).y.toFixed(2) }); }
      if (E.phase === 'POINT_OVER' && E.phaseTimer > 1.2){ let k = 0; while (E.phase === 'POINT_OVER' && k++ < 900){ E.__upd(1/FPS); C.updateNatpfCharacters(E); } }
    };
  }, { TRE: /personaggi3d=/.test(PAR), FPS, BATTE });
  return p;
}
try {
  if (!await up(`http://127.0.0.1:${PORT}/`)) throw new Error('vite non parte');
  await sleep(1000); if (srv.exitCode !== null) throw new Error('porta occupata');
  B = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await B.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await ctx.addInitScript(s => { let x = s; Math.random = () => ((x = (x * 16807) % 2147483647) / 2147483647); }, 7);
  // 1° giro: i colpi
  let p = await pagina(ctx);
  const colpi = await p.evaluate(N => { const E = __natpfTennis; while (E.__n < N) E.__passo(); return E.__colpi; }, Math.round(SEC*FPS));
  fs.writeFileSync(path.join(OUT, 'colpi.json'), JSON.stringify(colpi, null, 1));
  const scelti = [], conta = { cpu: 0, servizio: 0, giocatore: 0, basse: 0, servizioCpu: 0 };
  for (const c of colpi){
    const tipo = c.servizio ? (c.chi === 'A' ? 'servizio' : 'servizioCpu') : c.chi === 'B' ? (c.y - c.yv > 0.15 && conta.basse < VUOI.basse ? 'basse' : 'cpu') : 'giocatore';
    if (conta[tipo] < VUOI[tipo] && c.n > PRIMA*FPS + 2){ conta[tipo]++; scelti.push({ ...c, tipo }); }
  }
  await p.close();
  // 2° giro: le foto
  p = await pagina(ctx);
  for (const c of scelti){
    const nome = `${c.tipo}-${c.n}`, DIR = path.join(OUT, nome); fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
    const da = Math.round(c.n - PRIMA*FPS), a = Math.round(c.n + DOPO*FPS); let k = 0;
    for (let i = da; i <= a; i += OGNI){
      const info = await p.evaluate(({ n, CHI, VISTA }) => {
        const E = __natpfTennis; while (E.__n < n) E.__passo();
        const a = CHI === 'A' ? E.player : E.opponent;
        // (il disegno in più di questo giro non deve consumare il caso della partita: altrimenti non è più quella del primo giro)
        const caso = Math.random; let x = 99; Math.random = () => ((x = (x * 16807) % 2147483647) / 2147483647);
        try {
        if (VISTA === 'gioco') E.__render();
        else {
          const c = E.__cam || (E.__cam = new E.camera.constructor(34, innerWidth/innerHeight, 0.05, 300));
          const f = a.pos.z > 0 ? -1 : 1, m = a.root.scale.x < 0 ? -1 : 1, dx = -f*m;
          const alto = a.racketKinematics?.isServe || E.phase === 'SERVE_TOSS' ? 0.6 : 0;
          if (VISTA === 'lato'){ c.position.set(a.pos.x + dx*6.2, 1.15 + alto, a.pos.z + f*0.15); c.lookAt(a.pos.x, 0.98 + alto, a.pos.z + f*0.15); }
          else if (VISTA === 'fronte'){ c.position.set(a.pos.x, 1.3 + alto, a.pos.z + f*6.5); c.lookAt(a.pos.x, 0.95 + alto, a.pos.z); }
          else { c.position.set(a.pos.x + dx*1.2, 2.3 + alto, a.pos.z - f*6.2); c.lookAt(a.pos.x, 0.95 + alto, a.pos.z + f*1); }
          c.updateMatrixWorld(true); window.__C.updateNatpfCharacters(E); E.renderer.render(E.scene, c);
        }
        } finally { Math.random = caso; }
        const mv = a.natpfMov;
        return { n: E.__n, ph: E.phase, fase: mv?.attivo ? mv.fase : '', clip: mv?.attivo ? mv.lato || '' : '', palla: +E.ball.pos.y.toFixed(2) };
      }, { n: i, CHI: c.chi, VISTA });
      await p.screenshot({ path: path.join(DIR, `f${String(k).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 82 });
      fs.appendFileSync(path.join(DIR, 'info.txt'), `${k} passo ${i}${i - c.n === 0 || (i < c.n && i + OGNI > c.n) ? ' <- colpo' : ''} ${JSON.stringify(info)}\n`); k++;
    }
    const m = spawnSync('montage', [path.join(DIR, 'f*.jpg'), '-tile', '6x', '-geometry', `${Math.round(W*0.6)}x${Math.round(H*0.6)}+2+2`, path.join(DIR, 'foglio.jpg')], { stdio: 'ignore' });
    console.log(nome, JSON.stringify(c), 'fotogrammi', k, m.status === 0 ? 'foglio.jpg' : '');
  }
  console.log('errori', [...new Set(errori)].slice(0, 3));
} finally { await B?.close(); srv.kill(); }
