// B81 · campi di Tennis Simulator (docs/b81/campi.md): scelta dal menu, memoria, ogni campo nel gioco vero con vite.
//   A. generico, pagina «Pronto per la partita»: la riga «Campo» con quattro schede (anteprima disegnata e nome in
//      italiano), di base il turchese; con la tastiera le frecce passano sulle schede senza cambiare campo, Invio sceglie;
//      con il mouse un clic sceglie; la scelta si vede subito dietro il menu e resta salvata (chiave tennis-simulator.campo);
//      dopo cinque cambi la memoria del disegno (geometrie, texture) torna quella di prima; dopo un ricaricamento il campo
//      è l'ultimo scelto; con un valore salvato sconosciuto il turchese;
//   B. per ogni campo: si costruisce senza errori né richieste fallite; uno scambio con la camera di gioco (terza e prima
//      persona): chiamate di disegno, triangoli, millisecondi per fotogramma (WebGL in software qui: vale il confronto),
//      contrasto della palla sui pixel veri (palla messa in una griglia di punti, pixel con e senza la palla), schermate;
//      nessun campo supera il turchese di oltre il 20% nelle chiamate di disegno;
//   C. fiera (NATPF_EDIZIONE=torino-2026): niente riga «Campo», sempre il palazzetto anche con una scelta salvata, la chiave
//      non viene mai letta; impronta di un'inquadratura ferma (la stessa del B80).
//   OUT=<cartella> (schermate png e numeri.json; di base la cartella temporanea delle prove)
//   B81_PARTI=ABC (di base tutte)
//   cd tools/e2e && CHROMIUM_PATH=/percorso/chrome node natpf-b81-campi.mjs
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch, page, check, summary, SP } from './th.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), GAME = path.resolve(here, '../../natpf-tennis');
const OUT = path.join(SP, 'b81'); mkdirSync(OUT, { recursive: true });
const PARTI = process.env.B81_PARTI || 'ABC';
const KEY = 'tennis-simulator.campo', CAMPI = ['aperto', 'erba', 'terra', 'cemento', 'stadio'];
// B81_CAMPI=erba,terra: solo quei campi nella parte B (il turchese serve per il confronto delle chiamate)
const CAMPI_B = (process.env.B81_CAMPI || CAMPI.join(',')).split(',').filter(c => CAMPI.includes(c));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const servers = [];
process.on('exit', () => { for (const s of servers) try { s.kill(); } catch {} });
const up = async url => { for (let i = 0; i < 120; i++){ const ok = await new Promise(r => http.get(url, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false))); if (ok) return true; await sleep(500); } return false; };
async function avvia(ed, port){
  const env = { ...process.env, DISABLE_HMR: 'true' }; delete env.NATPF_EDIZIONE; if (ed !== 'generico') env.NATPF_EDIZIONE = ed;
  servers.push(spawn(process.execPath, [path.join(GAME, 'node_modules/vite/bin/vite.js'), '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env, stdio: 'pipe' }));
  const url = `http://127.0.0.1:${port}/`;
  check(`gioco «${ed}» avviato con vite`, await up(url));
  return url;
}
const ready = p => p.waitForFunction(() => window.__natpfTennis?.player?.model && window.__natpfTennis?.opponent?.model && __natpfTennis.natpfUi?.lobby, null, { timeout: 120000 });
// caso fissato: pubblico e piante uguali a ogni avvio
const seme = () => { let s = 20261123; Math.random = () => ((s = (s*16807) % 2147483647) / 2147483647); };
// richieste fallite (rete o risposta ≥ 400), tranne i caratteri di Google bloccati da th.mjs
// (natpf/turn.json: configurazione facoltativa del server TURN per la sfida tra due computer, che il gioco chiede sempre e
// che nel server di sviluppo non c'è: non c'entra con i campi)
const rete = p => { const ko = [], noto = u => /fonts\.g|\/natpf\/turn\.json$/.test(u); p.on('requestfailed', r => { if (!noto(r.url())) ko.push(r.url()); }); p.on('response', r => { if (r.status() >= 400 && !noto(r.url())) ko.push(r.status() + ' ' + r.url()); }); return ko; };
const scatta = (p, pos, guarda, fov) => p.evaluate(([pos, guarda, fov]) => { const E = __natpfTennis, T = E.camera.constructor, c = new T(fov, E.renderer.domElement.width/E.renderer.domElement.height, .1, 400); c.position.set(...pos); c.lookAt(...guarda); c.updateMatrixWorld(); E.renderer.render(E.scene, c); return E.renderer.domElement.toDataURL('image/png'); }, [pos, guarda, fov]);
const salva = (nome, dataUrl) => writeFileSync(`${OUT}/${nome}.png`, Buffer.from(dataUrl.split(',')[1], 'base64'));
const memoria = p => p.evaluate(() => { const E = __natpfTennis; E.render(); const m = E.renderer.info.memory; let oggetti = 0; E.scene.traverse(o => { if (o.isMesh || o.isSprite) oggetti++; }); return { geometrie: m.geometries, texture: m.textures, oggetti }; });

const B = await launch();
const numeri = { campi: {} };
try {
  /* ---------- A. scelta dal menu e memoria ---------- */
  if (PARTI.includes('A')){
    const URL0 = await avvia('generico', 3441);
    const ctx = await B.newContext({ viewport: { width: 1280, height: 720 } });
    const { p, errs } = await page(B, `${URL0}?intro=0`, { context: ctx, init: seme }); const ko = rete(p);
    await ready(p); await p.waitForTimeout(2500);
    const prima = await p.evaluate(k => ({ ambiente: __natpfTennis.natpfArena.ambiente, salvato: localStorage.getItem(k) }), KEY);
    check('A: chi non ha mai scelto gioca sul turchese (nessuna chiave salvata)', prima.ambiente === 'aperto' && prima.salvato === null, JSON.stringify(prima));
    await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('match')); await p.waitForTimeout(600);
    const riga = await p.evaluate(() => {
      const r = document.getElementById('match-court-row'), cards = [...r.querySelectorAll('[data-campo]')];
      // anteprime: quante tinte diverse (a passi di 16) ci sono in ogni tela
      const tinte = cards.map(c => { const t = c.querySelector('canvas'), d = t.getContext('2d').getImageData(0, 0, t.width, t.height).data, s = new Set(); for (let i = 0; i < d.length; i += 4*37) s.add(((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4)); return s.size; });
      const b = r.getBoundingClientRect();
      return { visibile: getComputedStyle(r).display !== 'none' && r.offsetParent !== null, campi: cards.map(c => c.dataset.campo), nomi: cards.map(c => c.querySelector('.court-name').textContent), scelto: cards.filter(c => c.classList.contains('selected')).map(c => c.dataset.campo), tinte, alto: Math.round(b.top), basso: Math.round(b.bottom), gioca: Math.round(document.getElementById('btn-start-match').getBoundingClientRect().top) };
    });
    check('A: riga «Campo» nella pagina della partita, cinque schede con il nome in italiano, il turchese scelto', riga.visibile && riga.campi.join() === CAMPI.join() && riga.nomi.join() === 'Turchese,Erba,Terra rossa,Cemento,Stadio' && riga.scelto.join() === 'aperto', JSON.stringify(riga));
    check('A: anteprime disegnate (ogni tela ha almeno 12 tinte)', riga.tinte.every(n => n >= 12), riga.tinte.join(' '));
    check('A: la riga sta tutta sopra la barra di «Gioca» (1280 × 720)', riga.basso <= riga.gioca, `${riga.alto}–${riga.basso}, Gioca ${riga.gioca}`);
    await p.screenshot({ path: `${OUT}/scelta-campi-1280x720.png` });
    // tastiera: fuoco sulla prima scheda, freccia a destra (il campo non cambia), Invio (sceglie)
    await p.evaluate(() => document.querySelector('#match-court-row [data-campo="aperto"]').focus());
    await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);
    const freccia = await p.evaluate(() => ({ fuoco: document.activeElement?.dataset?.campo, ambiente: __natpfTennis.natpfArena.ambiente }));
    check('A: con la freccia il fuoco passa all\'erba senza cambiare campo', freccia.fuoco === 'erba' && freccia.ambiente === 'aperto', JSON.stringify(freccia));
    await p.keyboard.press('Enter'); await p.waitForTimeout(900);
    const invio = await p.evaluate(k => ({ ambiente: __natpfTennis.natpfArena.ambiente, salvato: localStorage.getItem(k), scelto: document.querySelector('.court-card.selected')?.dataset.campo, pagina: __natpfTennis.natpfUi.lobby.step, visibile: __natpfTennis.natpfUi.lobby.visible, bordo: __natpfTennis.natpfArena.bordoPalla?.parent === __natpfTennis.ball.mesh }), KEY);
    check('A: Invio sceglie l\'erba (dietro il menu, salvata, palla con il bordo scuro), si resta nella pagina', invio.ambiente === 'erba' && invio.salvato === 'erba' && invio.scelto === 'erba' && invio.pagina === 'match' && invio.visibile && invio.bordo, JSON.stringify(invio));
    await p.screenshot({ path: `${OUT}/scelta-campi-erba-1280x720.png` });
    // mouse
    await p.click('#match-court-row [data-campo="terra"]'); await p.waitForTimeout(900);
    const clic = await p.evaluate(k => ({ ambiente: __natpfTennis.natpfArena.ambiente, salvato: localStorage.getItem(k), bordi: __natpfTennis.ball.mesh.children.filter(o => o.name === 'NatpfBordoPalla').length }), KEY);
    check('A: un clic sceglie la terra rossa (il bordo della palla sparisce)', clic.ambiente === 'terra' && clic.salvato === 'terra' && clic.bordi === 0, JSON.stringify(clic));
    // memoria del disegno: cemento, poi cinque cambi che tornano al cemento
    await p.click('#match-court-row [data-campo="cemento"]'); await p.waitForTimeout(700);
    const m0 = await memoria(p), giro = [];
    for (const c of ['erba', 'aperto', 'terra', 'erba', 'cemento']){ await p.click(`#match-court-row [data-campo="${c}"]`); await p.waitForTimeout(500); giro.push({ campo: c, ...(await memoria(p)) }); }
    const m1 = giro.at(-1);
    numeri.memoria = { prima: m0, giro };
    check('A: dopo cinque cambi di campo la memoria del disegno è quella di prima (geometrie e texture liberate)', m1.geometrie === m0.geometrie && m1.texture === m0.texture && m1.oggetti === m0.oggetti, `prima ${JSON.stringify(m0)} · dopo ${JSON.stringify(m1)} · giro ${giro.map(g => `${g.campo} ${g.geometrie}/${g.texture}`).join(', ')}`);
    // ricaricamento: si ricorda l'ultimo
    await p.reload({ waitUntil: 'domcontentloaded' }); await ready(p); await p.waitForTimeout(1500);
    await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('match')); await p.waitForTimeout(500);
    const dopo = await p.evaluate(() => ({ ambiente: __natpfTennis.natpfArena.ambiente, scelto: document.querySelector('.court-card.selected')?.dataset.campo }));
    check('A: dopo il ricaricamento il campo è l\'ultimo scelto (cemento)', dopo.ambiente === 'cemento' && dopo.scelto === 'cemento', JSON.stringify(dopo));
    await p.screenshot({ path: `${OUT}/scelta-campi-cemento-1280x720.png` });
    // valore salvato sconosciuto: turchese
    await p.evaluate(k => localStorage.setItem(k, 'luna'), KEY);
    await p.reload({ waitUntil: 'domcontentloaded' }); await ready(p); await p.waitForTimeout(1200);
    const strano = await p.evaluate(() => __natpfTennis.natpfArena.ambiente);
    check('A: con un valore salvato sconosciuto si gioca sul turchese', strano === 'aperto', strano);
    check('A: nessun errore nella pagina e nessuna richiesta fallita', errs.length === 0 && ko.length === 0, [...errs, ...ko].join(' · '));
    // schermo stretto: la riga va su due colonne e resta leggibile
    await p.setViewportSize({ width: 1024, height: 600 }); await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('match')); await p.waitForTimeout(700);
    await p.screenshot({ path: `${OUT}/scelta-campi-1024x600.png` });
    await ctx.close();
  }

  /* ---------- B. ogni campo nel gioco ---------- */
  if (PARTI.includes('B')){
    const URL0 = await avvia('generico', 3443);
    for (const campo of CAMPI_B){
      const ctx = await B.newContext({ viewport: { width: 1280, height: 720 } });
      await ctx.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch {} }, [KEY, campo]);
      const { p, errs } = await page(B, `${URL0}?intro=0`, { context: ctx, init: seme }); const ko = rete(p);
      await ready(p); await p.waitForTimeout(3000);
      const N = { ambiente: await p.evaluate(() => __natpfTennis.natpfArena.ambiente) };
      await p.screenshot({ path: `${OUT}/${campo}-menu-1280x720.png` });
      // partita con il giocatore simulato, ferma a metà di uno scambio (come natpf-b80-campo.mjs)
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
        E.__upd = E.update.bind(E); E.update = () => {};
      });
      const scambio = await p.evaluate(() => { const E = __natpfTennis, b = E.ball; let k = 0;
        for (; k < 40000; k++){ E.__upd(1/60); if (E.phase === 'RALLY' && b.inPlay && b.rallyStrokeCount >= 3 && b.vel.z > 2 && b.pos.z > -5 && b.pos.z < 1 && b.pos.y > 1.1) break; }
        return { k, phase: E.phase, palla: b.pos.toArray().map(v => +v.toFixed(2)), colpi: b.rallyStrokeCount }; });
      N.scambio = scambio;
      check(`B ${campo}: si costruisce e lo scambio va (palla in volo)`, N.ambiente === campo && scambio.phase === 'RALLY' && scambio.k < 40000, JSON.stringify({ ambiente: N.ambiente, ...scambio }));
      await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/${campo}-gioco-terza-1280x720.png` });
      N.disegno = await p.evaluate(() => { const E = __natpfTennis, R = E.renderer, gl = R.getContext(), t = [];
        for (let i = 0; i < 15; i++){ const a = performance.now(); E.render(); gl.finish(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); t.push(performance.now() - a); }
        t.sort((a, b) => a - b);
        let oggetti = 0; E.scene.traverse(o => { if (o.isMesh || o.isSprite) oggetti++; });
        return { chiamate: R.info.render.calls, triangoli: R.info.render.triangles, msMediana: +t[7].toFixed(1), msMin: +t[0].toFixed(1), geometrie: R.info.memory.geometries, texture: R.info.memory.textures, oggetti }; });
      // contrasto della palla: punti a terra sul campo e sul fuori campo, e in aria; pixel con e senza la palla
      // senzaBordo: il contorno scuro della palla (solo sull'erba) nascosto durante la misura, per il confronto prima/dopo
      const contrasto = (senzaBordo = false) => p.evaluate(senzaBordo => {
        const E = __natpfTennis, R = E.renderer, gl = R.getContext(), m = E.ball.mesh, W = R.domElement.width, H = R.domElement.height;
        const prima = m.position.clone(), vis = m.visible, px = new Uint8Array(4);
        const lin = v => { v /= 255; return v <= .04045 ? v/12.92 : ((v + .055)/1.055)**2.4; }, lum = c => .2126*lin(c[0]) + .7152*lin(c[1]) + .0722*lin(c[2]);
        const cr = (a, b) => { const la = lum(a), lb = lum(b); return (Math.max(la, lb) + .05)/(Math.min(la, lb) + .05); };
        const leggi = (x, y) => { gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [px[0], px[1], px[2]]; };
        // contorno: il pixel che stacca di più in un riquadro 9 × 9 attorno al centro della palla (bordo compreso)
        const blocco = (x, y) => { const b = new Uint8Array(81*4); gl.readPixels(x - 4, y - 4, 9, 9, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
        const bordo = E.natpfArena.bordoPalla, bordoVis = bordo?.visible; if (bordo && senzaBordo) bordo.visible = false;
        const scia = [E.ballTrail?.mesh, E.ballTrail?.line, E.natpfBallGlow?.mesh, E.natpfBallGlow?.group].filter(Boolean), sciaVis = scia.map(o => o.visible); for (const o of scia) o.visible = false;
        const punti = [];
        for (const x of [-4.3, -1.6, 1.1, 3.8]) for (const z of [-10.8, -7.4, -4.1, 2.4, 5.6, 9.2]) punti.push(['campo', x, .07, z]);
        for (const x of [-8.4, 8.4]) for (const z of [-15, -7, 0, 7]) punti.push(['fuori', x, .07, z]);
        for (const x of [-2.5, 2.5]) for (const z of [-12, -4]) for (const y of [1.5, 4, 8]) punti.push(['aria', x, y, z]);
        const out = [];
        for (const [dove, x, y, z] of punti){
          m.position.set(x, y, z); m.updateMatrixWorld(true);
          const v = m.position.clone().project(E.camera); if (Math.abs(v.x) > .96 || Math.abs(v.y) > .96 || v.z > 1 || v.z < -1) continue;
          const sx = Math.round((v.x + 1)/2*W), sy = Math.round((v.y + 1)/2*H);
          m.visible = true; E.render(); const palla = leggi(sx, sy), bp = blocco(sx, sy);
          m.visible = false; E.render(); const fondo = leggi(sx, sy), bf = blocco(sx, sy);
          let cont = 1; for (let i = 0; i < 81*4; i += 4){ const a = [bp[i], bp[i + 1], bp[i + 2]], f = [bf[i], bf[i + 1], bf[i + 2]]; if (Math.hypot(a[0] - f[0], a[1] - f[1], a[2] - f[2]) >= 12) cont = Math.max(cont, cr(a, f)); }
          out.push({ dove, p: [x, y, z], palla, fondo, cr: +cr(palla, fondo).toFixed(2), cont: +cont.toFixed(2), d: Math.round(Math.hypot(palla[0] - fondo[0], palla[1] - fondo[1], palla[2] - fondo[2])), chiaro: lum(fondo) > .5 });
        }
        if (bordo) bordo.visible = bordoVis;
        m.position.copy(prima); m.visible = vis; scia.forEach((o, i) => { o.visible = sciaVis[i]; }); m.updateMatrixWorld(true); E.render();
        const visti = out.filter(o => o.d >= 12);
        const riassunto = l => { const v = l.map(o => o.cr).sort((a, b) => a - b); return v.length ? { punti: v.length, min: v[0], p10: v[Math.floor(v.length*.1)], mediana: v[v.length >> 1] } : null; };
        const per = {};
        for (const k of ['campo', 'fuori', 'aria']) per[k] = riassunto(visti.filter(o => o.dove === k && !o.chiaro));
        per.righe = riassunto(visti.filter(o => o.chiaro));
        // contorno (il pixel più staccato attorno alla palla): in aria e sul campo
        const riassuntoC = l => { const v = l.map(o => o.cont).sort((a, b) => a - b); return v.length ? { punti: v.length, min: v[0], p10: v[Math.floor(v.length*.1)], mediana: v[v.length >> 1] } : null; };
        per.contornoAria = riassuntoC(visti.filter(o => o.dove === 'aria')); per.contornoCampo = riassuntoC(visti.filter(o => o.dove === 'campo' && !o.chiaro));
        per.bordo = !!bordo && !senzaBordo;
        const campo = visti.filter(o => o.dove === 'campo' && !o.chiaro), fondo = campo.map(o => o.fondo);
        per.coloreCampo = fondo.length ? fondo.reduce((a, c) => a.map((v, i) => v + c[i]/fondo.length), [0, 0, 0]).map(Math.round) : null;
        per.palla = campo.length ? campo.reduce((a, o) => a.map((v, i) => v + o.palla[i]/campo.length), [0, 0, 0]).map(Math.round) : null;
        per.peggiori = [...visti].filter(o => !o.chiaro).sort((a, b) => a.cr - b.cr).slice(0, 4).map(o => ({ dove: o.dove, p: o.p, cr: o.cr, fondo: o.fondo }));
        return per;
      }, senzaBordo);
      N.contrastoTerza = await contrasto();
      salva(`${campo}-panoramica-1280x720`, await scatta(p, [17, 12, 30], [-1, 1, -4], 50));
      salva(`${campo}-panoramica-2-1280x720`, await scatta(p, [-30, 16, 26], [4, 2, -6], 55));
      salva(`${campo}-fondo-1280x720`, await scatta(p, [0, 5.2, 13.5], [0, 2.2, -24], 55));
      await p.evaluate(() => { const E = __natpfTennis; E.setViewMode('first'); for (let i = 0; i < 2; i++) E.__upd(1/60); E._snapCameraImmediate?.(); });
      await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/${campo}-gioco-prima-1280x720.png` });
      N.contrastoPrima = await contrasto();
      // B81: bordo scuro della palla solo sull'erba; sull'erba la stessa misura senza il bordo (com'era prima)
      N.bordo = await p.evaluate(() => { const b = __natpfTennis.natpfArena.bordoPalla; return b ? { presente: true, figlio: b.parent === __natpfTennis.ball.mesh, nome: b.name } : { presente: false }; });
      check(`B ${campo}: bordo scuro della palla ${campo === 'erba' ? 'presente (figlio della palla)' : 'assente'}`, campo === 'erba' ? N.bordo.presente && N.bordo.figlio : !N.bordo.presente, JSON.stringify(N.bordo));
      if (campo === 'erba'){
        N.contrastoPrimaSenzaBordo = await contrasto(true);
        console.log('erba, prima persona, palla in aria: contorno senza bordo', JSON.stringify(N.contrastoPrimaSenzaBordo.contornoAria), 'con il bordo', JSON.stringify(N.contrastoPrima.contornoAria), '· centro', JSON.stringify(N.contrastoPrima.aria));
        // schermate: palla alta contro il cielo in prima persona, con e senza il bordo
        // (la palla messa a mano in alto davanti al cielo, a gioco fermo: avanzare la partita a cercarla può finire il game)
        await p.evaluate(() => { const E = __natpfTennis, m = E.ball.mesh; E.ball.pos.set(.9, 7.6, -6.5); m.position.copy(E.ball.pos); m.updateMatrixWorld(true); E.natpfBackdropDirty = true; });
        await p.waitForTimeout(800); await p.screenshot({ path: `${OUT}/erba-prima-palla-alta-1280x720.png` });
        await p.evaluate(() => { __natpfTennis.natpfArena.bordoPalla.visible = false; __natpfTennis.natpfBackdropDirty = true; });
        await p.waitForTimeout(800); await p.screenshot({ path: `${OUT}/erba-prima-palla-alta-senza-bordo-1280x720.png` });
        await p.evaluate(() => { __natpfTennis.natpfArena.bordoPalla.visible = true; });
        await p.evaluate(() => { const E = __natpfTennis; E.setViewMode('first'); });
      }
      // per le schermate: la palla in volo verso chi gioca, a metà del suo campo (si vede bene contro la superficie)
      await p.evaluate(() => { const E = __natpfTennis; E.setViewMode('third'); const b = E.ball; for (let k = 0; k < 20000; k++){ E.__upd(1/60); if (E.phase === 'RALLY' && b.inPlay && b.rallyStrokeCount >= 2 && b.vel.z > 2 && b.pos.z > 2.5 && b.pos.z < 6 && b.pos.y > .7 && b.pos.y < 2.2) break; } E._snapCameraImmediate?.(); });
      await p.waitForTimeout(800); await p.screenshot({ path: `${OUT}/${campo}-gioco-palla-1280x720.png` });
      N.errori = errs.length; N.richiesteFallite = ko.length;
      check(`B ${campo}: nessun errore nella pagina e nessuna richiesta fallita`, errs.length === 0 && ko.length === 0, [...errs, ...ko].join(' · '));
      numeri.campi[campo] = N;
      console.log(campo, JSON.stringify({ disegno: N.disegno, campo: N.contrastoTerza.campo, campoPrima: N.contrastoPrima.campo, colore: N.contrastoTerza.coloreCampo }));
      await ctx.close();
    }
    const base = numeri.campi.aperto?.disegno?.chiamate;
    for (const c of CAMPI_B.filter(c => c !== "aperto")){ const n = numeri.campi[c]?.disegno?.chiamate; if (base) check(`B ${c}: chiamate di disegno entro +20% del turchese`, n <= base*1.2, `${n} contro ${base}`); }
  }

  /* ---------- C. fiera ---------- */
  if (PARTI.includes('C')){
    const URL0 = await avvia('torino-2026', 3445);
    const ctx = await B.newContext({ viewport: { width: 1280, height: 720 } });
    // una scelta salvata (come su un computer dove ha girato anche Tennis Simulator) e chi la legge
    await ctx.addInitScript(k => { try { localStorage.setItem(k, 'erba'); const g = Storage.prototype.getItem; window.__letture = 0; Storage.prototype.getItem = function(x){ if (x === k) window.__letture++; return g.call(this, x); }; } catch {} }, KEY);
    const { p, errs } = await page(B, `${URL0}?intro=0`, { context: ctx, init: seme }); const ko = rete(p);
    await ready(p); await p.waitForTimeout(3500);
    await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('match')); await p.waitForTimeout(500);
    const f = await p.evaluate(() => { const r = document.getElementById('match-court-row'); return { ambiente: __natpfTennis.natpfArena.ambiente, riga: r ? (r.offsetParent !== null) : 'manca', schede: document.querySelectorAll('[data-campo]').length, letture: window.__letture }; });
    check('C fiera: niente riga «Campo», sempre il palazzetto, la chiave del generico non viene letta', f.ambiente === 'palazzetto' && f.riga === false && f.schede === 0 && f.letture === 0, JSON.stringify(f));
    await p.screenshot({ path: `${OUT}/fiera-partita-1280x720.png` });
    await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('menu')); await p.waitForTimeout(600);
    await p.evaluate(() => { const E = __natpfTennis; E.natpfArena.update(1, 0); });
    const ferma = await scatta(p, [0, 5.2, 13.5], [0, 2.2, -24], 55);
    salva('fiera-ferma-fondo-1280x720', ferma); numeri.fieraImpronta = createHash('sha256').update(ferma).digest('hex');
    console.log('impronta della fiera', numeri.fieraImpronta);
    check('C fiera: nessun errore nella pagina', errs.length === 0, [...errs, ...ko].join(' · '));
    await ctx.close();
  }
} finally { await B.close(); for (const s of servers) try { s.kill(); } catch {} }
writeFileSync(`${OUT}/numeri-${PARTI}-${CAMPI_B.join('-')}.json`, JSON.stringify(numeri, null, 1));
console.log('schermate e numeri in', OUT);
summary();
