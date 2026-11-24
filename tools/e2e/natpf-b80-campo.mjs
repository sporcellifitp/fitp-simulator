// B80 · campo all'aperto del gioco generico (docs/b80/campo-aperto.md): schermate, numeri del disegno e contrasto della
// palla, misurati nel gioco vero con vite. Non è una prova con attese sul gioco della fiera: serve a guardare e a contare.
//   B80_EDIZIONE=generico (di base) | torino-2026     quale gioco si avvia
//   OUT=<cartella>                                     dove finiscono le schermate (png) e numeri.json
// Che cosa fa:
//   1. menu (schermata della pagina);
//   2. una partita con il giocatore simulato (come natpf-generico.mjs), fermata a metà di uno scambio con la palla in
//      volo: schermata in terza persona, in prima persona, di lato e panoramica (queste due con una camera a parte);
//   3. numeri del disegno con la camera di gioco: chiamate di disegno, triangoli, millisecondi per fotogramma (mediana di
//      15 disegni con gl.finish; in queste prove WebGL è in software: vale il confronto prima/dopo, non il valore);
//   4. contrasto della palla: la palla viene messa in una griglia di punti (sul campo, in aria, contro il fondo) e per
//      ogni punto si legge il pixel al centro della palla con e senza la palla, dalla camera in terza e in prima persona;
//   5. un'impronta (sha256) di un'inquadratura ferma con il caso fissato (Math.random con seme): serve a dire che la
//      fiera prima e dopo è la stessa immagine.
//   cd tools/e2e && CHROMIUM_PATH=/percorso/chrome node natpf-b80-campo.mjs
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch, page, check, summary, SP } from './th.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), GAME = path.resolve(here, '../../natpf-tennis');
const ED = process.env.B80_EDIZIONE === 'torino-2026' ? 'torino-2026' : 'generico';
const GAME_PORT = +(process.env.GAME_PORT || 3437);
const OUT = path.join(SP, 'b80-' + ED); mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const env = { ...process.env, DISABLE_HMR: 'true' }; delete env.NATPF_EDIZIONE; if (ED !== 'generico') env.NATPF_EDIZIONE = ED;
const vite = spawn(process.execPath, [path.join(GAME, 'node_modules/vite/bin/vite.js'), '--port', String(GAME_PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env, stdio: 'pipe' });
const stop = () => { try { vite.kill(); } catch {} };
process.on('exit', stop);
const up = async url => { for (let i = 0; i < 120; i++){ const ok = await new Promise(r => http.get(url, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false))); if (ok) return true; await sleep(500); } return false; };
const URL0 = `http://127.0.0.1:${GAME_PORT}/`;
check(`gioco «${ED}» avviato con vite`, await up(URL0));
const ready = p => p.waitForFunction(() => window.__natpfTennis?.player?.model && window.__natpfTennis?.opponent?.model && __natpfTennis.natpfUi?.lobby, null, { timeout: 120000 });
// caso fissato: il pubblico e le piante escono uguali a ogni avvio
const seme = () => { let s = 20261123; Math.random = () => ((s = (s*16807) % 2147483647) / 2147483647); };
const salva = (nome, dataUrl) => writeFileSync(`${OUT}/${nome}.png`, Buffer.from(dataUrl.split(',')[1], 'base64'));
// disegno diretto con una camera a parte (niente interfaccia sopra)
const scatta = (p, pos, guarda, fov) => p.evaluate(([pos, guarda, fov]) => { const E = __natpfTennis, T = E.camera.constructor, c = new T(fov, E.renderer.domElement.width/E.renderer.domElement.height, .1, 400); c.position.set(...pos); c.lookAt(...guarda); c.updateMatrixWorld(); E.renderer.render(E.scene, c); return E.renderer.domElement.toDataURL('image/png'); }, [pos, guarda, fov]);

const B = await launch();
const numeri = { edizione: ED };
try {
  const { ctx, p, errs } = await page(B, `${URL0}?intro=0`, { w: 1280, h: 720, init: seme });
  await ready(p); await p.waitForTimeout(3500);
  numeri.ambiente = await p.evaluate(() => __natpfTennis.natpfArena.ambiente || 'palazzetto');
  await p.screenshot({ path: `${OUT}/menu-1280x720.png` });
  // inquadratura ferma con il tempo fissato: impronta dell'immagine
  await p.evaluate(() => { const E = __natpfTennis; E.natpfArena.update(1, 0); });
  const ferma = await scatta(p, [0, 5.2, 13.5], [0, 2.2, -24], 55);
  salva('ferma-fondo-1280x720', ferma); numeri.improntaFerma = createHash('sha256').update(ferma).digest('hex');

  /* partita con il giocatore simulato, ferma a metà di uno scambio */
  await p.evaluate(() => {
    const E = __natpfTennis, ui = E.natpfUi;
    ui.events.nickname = 'Ada'; ui.onboarding?.close?.(); E.hud.hideTitleModal?.(); ui.lobby.visible = false;
    ui.testInput = true; ui.selectController('mouse', { open: false });
    E.autoPlayMode = false; E.userHasInteracted = true; E.isMultiplayer = false;
    E._applyDifficultyTuning('evento'); E.matchConfig.difficulty = 'evento';
    E.natpfFair = false; E.setViewMode('third'); E.startNewMatch({ showStartBanner: false });
    let s = 12345; const rnd = () => ((s = (s*16807) % 2147483647) / 2147483647), gauss = () => Math.sqrt(-2*Math.log(rnd() || 1e-9))*Math.cos(2*Math.PI*rnd());
    let intent = null, serveAt = null; const step = E._stepPhysics.bind(E);
    E._stepPhysics = dt => {
      if (E.phase === 'SERVE_STANCE'){ intent = null; if (E.score.server === 'player' && E.phaseTimer > .6){ E._handleUserTossInput({}); serveAt = E.elapsedTime + .55 + gauss()*.05; } }
      if (E.phase === 'SERVE_TOSS' && E.score.server === 'player' && serveAt != null && E.elapsedTime >= serveAt){ serveAt = null; E._handleUserSwingInput({ source: 'audit', speed: 1.25 + gauss()*.1, dirX: gauss()*.3 }); }
      if (E.phase === 'RALLY' && E.ball.inPlay){
        if (E.ball.lastHitter === 'player') intent = null;
        else if (E.ball.vel.z > .5 && E.ball.pos.z > -6){
          if (!intent) intent = { error: gauss()*.09, sent: false };
          const r = E.ball.pos.z - E.player.pos.z, tti = (-.45 - r)/Math.max(.5, E.ball.vel.z - E.player.vel.z);
          if (!intent.sent && tti <= -intent.error){ intent.sent = true; E._handleUserSwingInput({ source: 'audit', shotType: 'topspin', speed: 1.22 + gauss()*.12, dirX: Math.max(-1, Math.min(1, gauss()*.5)) }); }
        }
      }
      step(dt);
    };
    // da qui il tempo del gioco lo muove la prova (il ciclo della pagina continua a disegnare)
    E.__upd = E.update.bind(E); E.update = () => {};
  });
  // avanti fino a uno scambio con la palla in volo verso chi gioca, sopra la rete
  const scambio = await p.evaluate(() => { const E = __natpfTennis, b = E.ball; let k = 0;
    for (; k < 40000; k++){ E.__upd(1/60); if (E.phase === 'RALLY' && b.inPlay && b.rallyStrokeCount >= 3 && b.vel.z > 2 && b.pos.z > -5 && b.pos.z < 1 && b.pos.y > 1.1) break; }
    return { k, phase: E.phase, palla: b.pos.toArray().map(v => +v.toFixed(2)), colpi: b.rallyStrokeCount }; });
  check('scambio in corso con la palla in volo', scambio.phase === 'RALLY' && scambio.k < 40000, JSON.stringify(scambio));
  await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/campo-terza-1280x720.png` });

  /* numeri del disegno con la camera di gioco */
  numeri.disegno = await p.evaluate(() => { const E = __natpfTennis, R = E.renderer, gl = R.getContext(), t = [];
    for (let i = 0; i < 15; i++){ const a = performance.now(); E.render(); gl.finish(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); t.push(performance.now() - a); }
    t.sort((a, b) => a - b);
    let oggetti = 0; E.scene.traverse(o => { if (o.isMesh || o.isSprite) oggetti++; });
    return { chiamate: R.info.render.calls, triangoli: R.info.render.triangles, msMediana: +t[7].toFixed(1), msMin: +t[0].toFixed(1), geometrie: R.info.memory.geometries, texture: R.info.memory.textures, oggetti, pixel: [R.domElement.width, R.domElement.height] }; });

  /* contrasto della palla, dalla camera in terza e in prima persona */
  const contrasto = () => p.evaluate(() => {
    const E = __natpfTennis, R = E.renderer, gl = R.getContext(), m = E.ball.mesh, W = R.domElement.width, H = R.domElement.height;
    const prima = m.position.clone(), vis = m.visible, px = new Uint8Array(4);
    // luminanza relativa (sRGB) e rapporto di contrasto, come nelle regole di accessibilità
    const lin = v => { v /= 255; return v <= .04045 ? v/12.92 : ((v + .055)/1.055)**2.4; }, lum = c => .2126*lin(c[0]) + .7152*lin(c[1]) + .0722*lin(c[2]);
    const cr = (a, b) => { const la = lum(a), lb = lum(b); return (Math.max(la, lb) + .05)/(Math.min(la, lb) + .05); };
    const leggi = (x, y) => { gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [px[0], px[1], px[2]]; };
    const scia = [E.ballTrail?.mesh, E.ballTrail?.line, E.natpfBallGlow?.mesh, E.natpfBallGlow?.group].filter(Boolean), sciaVis = scia.map(o => o.visible); for (const o of scia) o.visible = false;
    const out = [];
    for (const x of [-4.5, 0, 4.5]) for (const z of [-13, -7, -1, 5]) for (const y of [.07, 1, 2.5, 5, 8]){
      m.position.set(x, y, z); m.updateMatrixWorld(true);
      const v = m.position.clone().project(E.camera); if (Math.abs(v.x) > .96 || Math.abs(v.y) > .96 || v.z > 1 || v.z < -1) continue;
      const sx = Math.round((v.x + 1)/2*W), sy = Math.round((v.y + 1)/2*H);
      m.visible = true; E.render(); const palla = leggi(sx, sy);
      m.visible = false; E.render(); const fondo = leggi(sx, sy);
      out.push({ p: [x, y, z], palla, fondo, cr: +cr(palla, fondo).toFixed(2), d: Math.round(Math.hypot(palla[0] - fondo[0], palla[1] - fondo[1], palla[2] - fondo[2])) });
    }
    m.position.copy(prima); m.visible = vis; scia.forEach((o, i) => { o.visible = sciaVis[i]; }); m.updateMatrixWorld(true); E.render();
    // punti in cui la palla è coperta (dietro un giocatore, la rete, la racchetta): il pixel non cambia, non contano
    const visti = out.filter(o => o.d >= 12).sort((a, b) => a.d - b.d);
    // per tipo di sfondo (dal colore del pixel senza la palla): campo turchese, fuori campo blu, scuro (telo, muro, rete,
    // piante), chiaro (righe, nastro della rete, scritte, maglie bianche), cielo, altro (pubblico, cartelloni, oggetti)
    const tipo = c => { const L = lum(c); return L > .5 ? 'chiaro' : L < .03 ? 'scuro' : (c[0] < 70 && c[1] > 95 && c[2] > 110 && c[2] - c[1] < 70) ? 'turchese' : (c[0] < 60 && c[1] < 100 && c[2] > 90) ? 'blu' : (c[0] < 120 && c[1] > 100 && c[2] > 205) ? 'cielo' : 'altro'; };
    const perSfondo = {};
    for (const o of visti) (perSfondo[tipo(o.fondo)] ||= []).push(o.cr);
    for (const k of Object.keys(perSfondo)){ const v = perSfondo[k].sort((a, b) => a - b); perSfondo[k] = { punti: v.length, min: v[0], mediana: v[v.length >> 1] }; }
    return { punti: out.length, coperti: out.length - visti.length, perSfondo, minDistanza: visti[0], minContrasto: visti.reduce((a, b) => (b.cr < a.cr ? b : a)), medianaDistanza: visti[visti.length >> 1].d, medianaContrasto: [...visti].sort((a, b) => a.cr - b.cr)[visti.length >> 1].cr, peggiori: visti.slice(0, 5) };
  });
  numeri.contrastoTerza = await contrasto();
  // di lato e panoramica (camera a parte), poi prima persona
  salva('campo-lato-1280x720', await scatta(p, [-11, 3, 11], [6, 1, -8], 60));
  salva('campo-panoramica-1280x720', await scatta(p, [17, 12, 30], [-1, 1, -4], 50));
  salva('campo-fondo-1280x720', await scatta(p, [0, 5.2, 13.5], [0, 2.2, -24], 55));
  await p.evaluate(() => { const E = __natpfTennis; E.setViewMode('first'); for (let i = 0; i < 2; i++) E.__upd(1/60); E._snapCameraImmediate?.(); });
  await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/campo-prima-1280x720.png` });
  numeri.contrastoPrima = await contrasto();
  // in prima persona avanti fino alla palla alta sopra l'avversario (contro il fondo e il cielo)
  await p.evaluate(() => { const E = __natpfTennis, b = E.ball; for (let k = 0; k < 20000; k++){ E.__upd(1/60); if (E.phase === 'RALLY' && b.inPlay && b.vel.z > 2 && b.pos.z < -4 && b.pos.z > -9 && b.pos.y > 1.6) break; } E._snapCameraImmediate?.(); });
  await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/campo-prima-palla-alta-1280x720.png` });
  await p.evaluate(() => { const E = __natpfTennis; E.setViewMode('third'); E.__upd(1/60); E._snapCameraImmediate?.(); });
  await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/campo-terza-2-1280x720.png` });
  check('nessun errore nella pagina', errs.length === 0, errs.join(' · '));
  await ctx.close();
} finally { await B.close(); stop(); }
writeFileSync(`${OUT}/numeri.json`, JSON.stringify(numeri, null, 1));
console.log(JSON.stringify(numeri, null, 1)); console.log('schermate in', OUT);
summary();
