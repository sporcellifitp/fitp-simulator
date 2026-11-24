// B83 · personaggi di Tennis Simulator (docs/b83/personaggi.md): scelta nella pagina «Pronto per la partita», memoria,
// i personaggi nel gioco vero con vite.
//   A. generico, pagina «Pronto per la partita»: la riga «Personaggio» accanto a «Campo», venti schede (ritratto e nome),
//      di base Leo contro Omar; «Tu VS Avversario» dentro la riga con i nomi; frecce (il fuoco passa senza scegliere),
//      Invio sceglie, Tab esce dal nastro; un clic sceglie; la scelta si vede subito sui personaggi 3D e nei ritratti,
//      resta salvata (chiave tennis-simulator.personaggio) e dopo un ricaricamento c'è ancora; un valore salvato
//      sconosciuto vale Leo; a 1280 × 720 e 1024 × 600 la riga e «Tu VS Avversario» stanno sopra la barra di «Gioca»;
//   F. fogli: tutti i personaggi in 3D (di tre quarti davanti e di schiena) e i ritratti, in fila (png da comporre);
//   P. due partite con coppie diverse (scambio fermo a metà, terza persona; una anche in prima persona) con il tabellone;
//   D. chiamate di disegno e triangoli nella scena di gioco: i Classici (pacchetto della fiera acceso per un disegno,
//      stessa scena) contro le coppie nuove; limite +15 %;
//   C. fiera (NATPF_EDIZIONE=torino-2026): niente riga «Personaggio», la chiave non viene mai letta né scritta, in campo
//      i Classici (p1 e cpu); impronta dell'inquadratura ferma (la stessa del B81: FIERA_PRIMA=<sha256> per il confronto).
//   OUT=<cartella> (schermate png e numeri.json; di base la cartella temporanea delle prove)
//   B83_PARTI=AFPDC (di base tutte)
//   cd tools/e2e && CHROMIUM_PATH=/percorso/chrome node natpf-b83-personaggi.mjs
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch, page, check, summary, SP } from './th.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), GAME = path.resolve(process.env.GAME_DIR || path.join(here, '../../natpf-tennis'));
const OUT = path.join(SP, 'b83'); mkdirSync(OUT, { recursive: true });
const PARTI = process.env.B83_PARTI || 'AFPDC';
const KEY = 'tennis-simulator.personaggio';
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
// (lo stesso seme del B81: con la fiera l'inquadratura ferma si confronta con la sua)
const seme = () => { let s = 20261123; Math.random = () => ((s = (s*16807) % 2147483647) / 2147483647); };
const rete = p => { const ko = [], noto = u => /fonts\.g|\/natpf\/turn\.json$/.test(u); p.on('requestfailed', r => { if (!noto(r.url())) ko.push(r.url()); }); p.on('response', r => { if (r.status() >= 400 && !noto(r.url())) ko.push(r.status() + ' ' + r.url()); }); return ko; };
const scatta = (p, pos, guarda, fov) => p.evaluate(([pos, guarda, fov]) => { const E = __natpfTennis, T = E.camera.constructor, c = new T(fov, E.renderer.domElement.width/E.renderer.domElement.height, .1, 400); c.position.set(...pos); c.lookAt(...guarda); c.updateMatrixWorld(); E.render(); E.renderer.render(E.scene, c); return E.renderer.domElement.toDataURL('image/png'); }, [pos, guarda, fov]);
const salva = (nome, dataUrl) => writeFileSync(`${OUT}/${nome}.png`, Buffer.from(dataUrl.split(',')[1], 'base64'));
// stato della pagina della partita: schede, scelta, ritratti, personaggi 3D, posizione delle righe rispetto a «Gioca»
const stato = (p, k = KEY) => p.evaluate(k => {
  const E = __natpfTennis, r = document.getElementById('match-char-row'), cards = [...(r?.querySelectorAll('[data-personaggio]') || [])];
  const rect = el => { const b = el?.getBoundingClientRect(); return b ? { alto: Math.round(b.top), basso: Math.round(b.bottom), sx: Math.round(b.left), dx: Math.round(b.right) } : null; };
  const look = id => document.querySelector(`svg[data-for-canvas="${id}"]`)?.getAttribute('data-look') || null;
  const vs = document.querySelector('[data-page="match"] .lobby-versus');
  return {
    visibile: !!r && getComputedStyle(r).display !== 'none' && r.offsetParent !== null, schede: cards.map(c => c.dataset.personaggio), nomi: cards.map(c => c.querySelector('.char-name')?.textContent),
    scelta: cards.filter(c => c.classList.contains('selected')).map(c => c.dataset.personaggio), salvato: localStorage.getItem(k),
    p1: E.player.natpfPersonaggio || E.player.natpfLook, cpu: E.opponent.natpfPersonaggio || E.opponent.natpfLook,
    ritratti: [look('setup-pl-player'), look('setup-pl-opponent')], nomiVs: [...document.querySelectorAll('.char-vs-name')].map(n => n.textContent),
    vsDentro: !!vs && !!r?.contains(vs), riga: rect(r), versus: rect(vs), campo: rect(document.getElementById('match-court-row')), gioca: rect(document.getElementById('btn-start-match')),
    barra: rect(document.querySelector('.lobby-bottom')), fuoco: document.activeElement?.dataset?.personaggio || document.activeElement?.className || null,
  };
}, k);

const B = await launch();
const numeri = {};
try {
  /* ---------- A. scelta nella pagina della partita, memoria ---------- */
  if (PARTI.includes('A')){
    const URL0 = await avvia('generico', 3451);
    const ctx = await B.newContext({ viewport: { width: 1280, height: 720 } });
    const { p, errs } = await page(B, `${URL0}?intro=0`, { context: ctx, init: seme }); const ko = rete(p);
    await ready(p); await p.waitForTimeout(2500);
    await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('match')); await p.waitForTimeout(800);
    let s = await stato(p);
    numeri.base = s;
    check('A: riga «Personaggio» con venti schede e nomi unici; di base Leo contro Omar, niente salvato',
      s.visibile && s.schede.length === 20 && new Set(s.nomi).size === 20 && s.scelta.join() === 'leo' && s.salvato === null && s.p1 === 'leo' && s.cpu === 'omar', JSON.stringify({ ...s, schede: s.schede.length }));
    check('A: «Tu VS Avversario» dentro la riga, ritratti e nomi di Leo e Omar', s.vsDentro && s.ritratti.join() === 'leo,omar' && s.nomiVs.join() === 'Leo,Omar', JSON.stringify([s.vsDentro, s.ritratti, s.nomiVs]));
    check('A: a 1280 × 720 la riga e «Tu VS Avversario» stanno sopra la barra di «Gioca»', s.riga.basso <= s.gioca.alto && s.versus.basso <= s.gioca.alto, JSON.stringify({ riga: s.riga, versus: s.versus, gioca: s.gioca }));
    check('A: campo e personaggio fianco a fianco (stessa altezza)', Math.abs(s.campo.alto - s.riga.alto) <= 2 && s.campo.dx < s.riga.sx, JSON.stringify({ campo: s.campo, riga: s.riga }));
    await p.mouse.move(5, 5); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/pronto-1280x720.png` });
    // tastiera: fuoco su Leo, freccia a destra (il fuoco passa a Giada, la scelta resta), Invio (sceglie Giada)
    await p.evaluate(() => document.querySelector('[data-personaggio="leo"]').focus());
    await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);
    s = await stato(p);
    check('A: con la freccia il fuoco passa a Giada senza cambiare personaggio', s.fuoco === 'giada' && s.scelta.join() === 'leo' && s.p1 === 'leo', JSON.stringify({ fuoco: s.fuoco, scelta: s.scelta, p1: s.p1 }));
    await p.keyboard.press('Enter'); await p.waitForTimeout(900);
    s = await stato(p);
    check('A: Invio sceglie Giada: salvata, in campo contro Viola, ritratti e nomi aggiornati, si resta nella pagina',
      s.scelta.join() === 'giada' && s.salvato === 'giada' && s.p1 === 'giada' && s.cpu === 'viola' && s.ritratti.join() === 'giada,viola' && s.nomiVs.join() === 'Giada,Viola'
      && await p.evaluate(() => __natpfTennis.natpfUi.lobby.step === 'match' && __natpfTennis.natpfUi.lobby.visible), JSON.stringify(s));
    await p.keyboard.press('Tab'); await p.waitForTimeout(200);
    const tab = await p.evaluate(() => ({ dove: document.activeElement?.dataset?.personaggio || document.activeElement?.id || document.activeElement?.className || '', tag: document.activeElement?.tagName }));
    check('A: Tab porta il fuoco avanti (non resta chiuso nel nastro)', tab.dove !== 'giada', JSON.stringify(tab));
    // tutte le schede si raggiungono con le frecce (il nastro scorre): dalla prima all'ultima
    await p.evaluate(() => document.querySelector('[data-personaggio="leo"]').focus());
    for (let i = 0; i < 19; i++) await p.keyboard.press('ArrowRight');
    await p.waitForTimeout(400);
    const ultimo = await p.evaluate(() => { const a = document.activeElement, box = a?.parentElement, b = a?.getBoundingClientRect(), c = box?.getBoundingClientRect(); return { id: a?.dataset?.personaggio, dentro: !!b && !!c && b.left >= c.left - 1 && b.right <= c.right + 1 }; });
    check('A: con le frecce si arriva all\'ultima scheda (Lina), che scorre in vista', ultimo.id === 'lina' && ultimo.dentro, JSON.stringify(ultimo));
    // mouse: Zoe
    await p.evaluate(() => { const b = document.querySelector('[data-personaggio="zoe"]'); b.scrollIntoView({ inline: 'center', block: 'nearest' }); });
    await p.click('[data-personaggio="zoe"]'); await p.waitForTimeout(900);
    s = await stato(p);
    check('A: un clic sceglie Zoe (contro Lina)', s.scelta.join() === 'zoe' && s.salvato === 'zoe' && s.p1 === 'zoe' && s.cpu === 'lina', JSON.stringify({ scelta: s.scelta, salvato: s.salvato, p1: s.p1, cpu: s.cpu }));
    // memoria del disegno: dieci cambi non fanno crescere geometrie e texture oltre i pezzi di una volta
    const mem = () => p.evaluate(() => { const E = __natpfTennis; E.render(); const m = E.renderer.info.memory; let o = 0; E.scene.traverse(x => { if (x.isMesh || x.isSprite || x.isLineSegments) o++; }); return { geometrie: m.geometries, texture: m.textures, oggetti: o }; });
    for (const id of ['leo', 'giada', 'tobia', 'dalia', 'bruno', 'irene', 'samu', 'mia', 'ettore', 'zoe']) await p.evaluate(id => __natpfTennis.natpfUi.lobby.setPersonaggio(id), id);
    const m0 = await mem();
    for (const id of ['leo', 'giada', 'tobia', 'dalia', 'bruno', 'irene', 'samu', 'mia', 'ettore', 'zoe']) await p.evaluate(id => __natpfTennis.natpfUi.lobby.setPersonaggio(id), id);
    const m1 = await mem();
    numeri.memoria = { prima: m0, dopo: m1 };
    check('A: rifacendo gli stessi dieci cambi la memoria del disegno e gli oggetti della scena restano uguali', m0.geometrie === m1.geometrie && m0.texture === m1.texture && m0.oggetti === m1.oggetti, `${JSON.stringify(m0)} → ${JSON.stringify(m1)}`);
    // ricaricamento
    await p.reload({ waitUntil: 'domcontentloaded' }); await ready(p); await p.waitForTimeout(1500);
    await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('match')); await p.waitForTimeout(700);
    s = await stato(p);
    check('A: dopo il ricaricamento il personaggio è l\'ultimo scelto (Zoe), in vista nel nastro', s.scelta.join() === 'zoe' && s.p1 === 'zoe' && s.ritratti[0] === 'zoe'
      && await p.evaluate(() => { const a = document.querySelector('[data-personaggio="zoe"]'), b = a.getBoundingClientRect(), c = a.parentElement.getBoundingClientRect(); return b.left >= c.left - 1 && b.right <= c.right + 1; }), JSON.stringify({ scelta: s.scelta, p1: s.p1, ritratti: s.ritratti }));
    await p.mouse.move(5, 5); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/pronto-zoe-1280x720.png` });
    // 1024 × 600
    await p.setViewportSize({ width: 1024, height: 600 }); await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('match')); await p.waitForTimeout(900);
    s = await stato(p);
    numeri.piccolo = s;
    check('A: a 1024 × 600 la riga e «Tu VS Avversario» stanno sopra la barra di «Gioca»', s.riga.basso <= s.gioca.alto && s.versus.basso <= s.gioca.alto, JSON.stringify({ riga: s.riga, versus: s.versus, gioca: s.gioca }));
    await p.screenshot({ path: `${OUT}/pronto-1024x600.png` });
    // valore salvato sconosciuto
    await p.setViewportSize({ width: 1280, height: 720 });
    await p.evaluate(k => localStorage.setItem(k, 'luna'), KEY);
    await p.reload({ waitUntil: 'domcontentloaded' }); await ready(p); await p.waitForTimeout(1200);
    const strano = await p.evaluate(() => { __natpfTennis.render(); return __natpfTennis.player.natpfPersonaggio; });
    check('A: con un valore salvato sconosciuto in campo c\'è Leo', strano === 'leo', strano);
    check('A: nessun errore nella pagina e nessuna richiesta fallita', errs.length === 0 && ko.length === 0, [...errs, ...ko].join(' · '));
    await ctx.close();
  }

  /* ---------- F. fogli: tutti i personaggi in 3D e i ritratti ---------- */
  if (PARTI.includes('F')){
    const URL0 = await avvia('generico', 3453);
    const ctx = await B.newContext({ viewport: { width: 1280, height: 720 } });
    const { p, errs } = await page(B, `${URL0}?intro=0`, { context: ctx, init: seme });
    await ready(p); await p.waitForTimeout(2500);
    await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('menu')); await p.waitForTimeout(400);
    const ids = await p.evaluate(() => [...document.querySelectorAll('[data-personaggio]')].map(b => b.dataset.personaggio));
    const pos = await p.evaluate(() => __natpfTennis.player.pos.toArray());
    numeri.foglio = { ids, pos };
    for (const id of ids){
      await p.evaluate(id => { __natpfTennis.natpfUi.lobby.setPersonaggio(id); __natpfTennis.render(); }, id);
      const [x, , z] = pos;
      salva(`fig-${id}-davanti`, await scatta(p, [x - 1.9, 1.4, z - 5.2], [x, .98, z], 28));
      salva(`fig-${id}-dietro`, await scatta(p, [x + 1.6, 1.55, z + 5.2], [x, 1.0, z], 28));
    }
    // ritratti: tutti in fila, grandi, sopra la pagina
    await p.evaluate(ids => {
      const d = document.createElement('div'); d.id = 'b83-ritratti';
      d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#0b1430;display:grid;grid-template-columns:repeat(10,1fr);gap:14px;padding:30px;align-content:center;font:800 italic 20px/1 sans-serif;color:#fff;text-transform:uppercase;text-align:center';
      d.innerHTML = ids.map(id => `<div>${document.querySelector(`[data-personaggio="${id}"] svg`).outerHTML.replace(/class="char-svg"/, 'style="width:100%;height:auto;display:block"').replace(/char-/g, 'foglio-')}<div style="margin-top:6px">${document.querySelector(`[data-personaggio="${id}"] .char-name`).textContent}</div></div>`).join('');
      document.body.appendChild(d);
    }, ids);
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${OUT}/ritratti-tutti-1280x720.png` });
    check('F: fogli dei personaggi fatti senza errori', errs.length === 0, errs.join(' · '));
    await ctx.close();
  }

  /* ---------- P e D. partite con coppie diverse; chiamate di disegno ---------- */
  if (PARTI.includes('P') || PARTI.includes('D')){
    const URL0 = await avvia('generico', 3455);
    numeri.disegno = {};
    const coppie = PARTI.includes('D') ? ['giada', 'bruno', 'dalia', 'samu', 'leo', 'zoe'] : ['giada', 'bruno'];
    for (const id of coppie){
      const ctx = await B.newContext({ viewport: { width: 1280, height: 720 } });
      await ctx.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch {} }, [KEY, id]);
      const { p, errs } = await page(B, `${URL0}?intro=0`, { context: ctx, init: seme }); const ko = rete(p);
      await ready(p); await p.waitForTimeout(2500);
      // partita con il giocatore simulato, ferma a metà di uno scambio (come natpf-b81-campi.mjs)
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
        for (; k < 40000; k++){ E.__upd(1/60); if (E.phase === 'RALLY' && b.inPlay && b.rallyStrokeCount >= 2 && b.vel.z > 2 && b.pos.z > 2.5 && b.pos.z < 6 && b.pos.y > .7 && b.pos.y < 2.2) break; }
        E._snapCameraImmediate?.(); E.render();
        return { k, phase: E.phase, colpi: b.rallyStrokeCount, p1: E.player.natpfPersonaggio, cpu: E.opponent.natpfPersonaggio, tab: [...document.querySelectorAll('#natpf-scoreboard [data-sb-tab]')].map(r => r.getAttribute('data-sb-look')) }; });
      check(`P ${id}: lo scambio va con ${scambio.p1} contro ${scambio.cpu}; linguette del tabellone dei due personaggi`, scambio.phase === 'RALLY' && scambio.k < 40000 && scambio.p1 === id && scambio.tab.join() === `${scambio.p1},${scambio.cpu}`, JSON.stringify(scambio));
      if (PARTI.includes('P') && (id === 'giada' || id === 'bruno')){
        await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/partita-${id}-terza-1280x720.png` });
        if (id === 'bruno'){
          await p.evaluate(() => { const E = __natpfTennis; E.setViewMode('first'); for (let i = 0; i < 2; i++) E.__upd(1/60); E._snapCameraImmediate?.(); });
          await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/partita-${id}-prima-1280x720.png` });
          await p.evaluate(() => __natpfTennis.setViewMode('third'));
        }
        // l'avversario da vicino (dal suo lato del campo)
        const o = await p.evaluate(() => __natpfTennis.opponent.pos.toArray());
        salva(`partita-${id}-avversario-1280x720`, await scatta(p, [o[0] + 1.4, 1.7, o[2] + 5.2], [o[0], 1.0, o[2]], 34));
      }
      if (PARTI.includes('D')){
        // stessa scena: chiamate e triangoli con la coppia nuova e con i Classici (pacchetto della fiera acceso per il disegno)
        const misura = () => p.evaluate(() => { const E = __natpfTennis, R = E.renderer; E.render(); return { chiamate: R.info.render.calls, triangoli: R.info.render.triangles }; });
        const nuovi = await misura();
        const classici = await p.evaluate(async () => {
          const ed = await import('/src/natpf/natpf_edition.js'), E = __natpfTennis, R = E.renderer;
          ed.impostaEdizione('torino-2026'); E.render(); const out = { chiamate: R.info.render.calls, triangoli: R.info.render.triangles, p1: E.player.natpfLook, cpu: E.opponent.natpfLook };
          ed.impostaEdizione(null); E.render(); out.dopo = E.player.natpfLook; return out; });
        numeri.disegno[id] = { nuovi, classici };
        console.log(`disegno ${id}`, JSON.stringify(numeri.disegno[id]));
        check(`D ${id}: chiamate e triangoli entro +15 % dei Classici nella stessa scena`, classici.p1 === 'p1' && classici.dopo === id && nuovi.chiamate <= classici.chiamate*1.15 && nuovi.triangoli <= classici.triangoli*1.15,
          `${nuovi.chiamate} chiamate / ${nuovi.triangoli} triangoli contro ${classici.chiamate} / ${classici.triangoli}`);
      }
      check(`P ${id}: nessun errore nella pagina e nessuna richiesta fallita`, errs.length === 0 && ko.length === 0, [...errs, ...ko].join(' · '));
      await ctx.close();
    }
  }

  /* ---------- C. fiera ---------- */
  if (PARTI.includes('C')){
    const URL0 = await avvia('torino-2026', 3457);
    const ctx = await B.newContext({ viewport: { width: 1280, height: 720 } });
    // una scelta salvata (come su un computer dove ha girato anche Tennis Simulator), e chi la legge o la scrive
    await ctx.addInitScript(k => { try { localStorage.setItem(k, 'zoe'); const g = Storage.prototype.getItem, s = Storage.prototype.setItem; window.__letture = 0; window.__scritture = 0;
      Storage.prototype.getItem = function(x){ if (x === k) window.__letture++; return g.call(this, x); }; Storage.prototype.setItem = function(x, v){ if (x === k) window.__scritture++; return s.call(this, x, v); }; } catch {} }, KEY);
    const { p, errs } = await page(B, `${URL0}?intro=0`, { context: ctx, init: seme }); const ko = rete(p);
    await ready(p); await p.waitForTimeout(3500);
    await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('match')); await p.waitForTimeout(500);
    const f = await p.evaluate(() => { const r = document.getElementById('match-char-row'), E = __natpfTennis;
      return { riga: r ? r.offsetParent !== null : 'manca', schede: document.querySelectorAll('[data-personaggio]').length, contenitore: getComputedStyle(document.getElementById('match-picks')).display,
        p1: E.player.natpfLook, cpu: E.opponent.natpfLook, pezzi: [E.player, E.opponent].map(a => !!a.natpfGenerico), letture: window.__letture, scritture: window.__scritture }; });
    check('C fiera: niente riga «Personaggio», in campo i Classici, nessun pezzo nuovo, la chiave del generico non viene letta né scritta',
      f.riga === false && f.schede === 0 && f.contenitore === 'contents' && f.p1 === 'p1' && f.cpu === 'cpu' && f.pezzi.join() === 'false,false' && f.letture === 0 && f.scritture === 0, JSON.stringify(f));
    await p.screenshot({ path: `${OUT}/fiera-partita-1280x720.png` });
    await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('menu')); await p.waitForTimeout(600);
    await p.evaluate(() => { const E = __natpfTennis; E.natpfArena.update(1, 0); });
    const ferma = await p.evaluate(() => { const E = __natpfTennis, T = E.camera.constructor, c = new T(55, E.renderer.domElement.width/E.renderer.domElement.height, .1, 400); c.position.set(0, 5.2, 13.5); c.lookAt(0, 2.2, -24); c.updateMatrixWorld(); E.renderer.render(E.scene, c); return E.renderer.domElement.toDataURL('image/png'); });
    salva('fiera-ferma-fondo-1280x720', ferma); numeri.fieraImpronta = createHash('sha256').update(ferma).digest('hex');
    console.log('impronta della fiera', numeri.fieraImpronta);
    if (process.env.FIERA_PRIMA) check('C fiera: inquadratura ferma identica a prima del B83 (stesso PNG byte per byte)', numeri.fieraImpronta === process.env.FIERA_PRIMA, `${numeri.fieraImpronta} contro ${process.env.FIERA_PRIMA}`);
    check('C fiera: nessun errore nella pagina', errs.length === 0, [...errs, ...ko].join(' · '));   // (registro.json: 404 anche prima, come nel B81)
    await ctx.close();
  }
} finally { await B.close(); for (const s of servers) try { s.kill(); } catch {} }
writeFileSync(`${OUT}/numeri-${PARTI}.json`, JSON.stringify(numeri, null, 1));
console.log('schermate e numeri in', OUT);
summary();
