// B79 · il gioco generico «Tennis Simulator» (docs/b79/piano-separazione.md): senza il pacchetto di un evento.
// Gioco vero con vite, avviato SENZA NATPF_EDIZIONE (le altre prove lo avviano con il pacchetto della fiera, th.mjs):
//   A. titolo e testi: «Tennis Simulator» nella scheda, nell'intro e nel menu; nessun marchio dell'evento né riga dei
//      partner; nessuna richiesta di rete per i loghi e le mascotte dell'evento;
//   B. stand nascosto: Ctrl+Maiusc+K, F9, il comando del programma Windows (ponte finto), 3 s sul marchio del menu, 3 s
//      su ❚❚ in campo, kiosk.open(), remote.open() e fieraSheet.open() dal codice non aprono niente; ?stand=fiera non
//      accende la modalità fiera; chiosco, salvaschermo e registro spenti anche con i valori della fiera rimasti salvati
//      e con il ponte del programma Windows;
//   C. personaggi: solo Classici (la riga «Personaggi» non si vede; ?personaggi=lobdrop e il valore salvato non valgono);
//   D. arena senza le grafiche dell'evento; intro senza il trailer dell'evento;
//   E. una partita contro l'avversario parte e finisce (giocatore simulato, come natpf-fine-partita.mjs): card con il
//      ritratto del tennista, nessuna mascotte;
//   F. la stessa copia con ?edizione=torino-2026 è la fiera: titolo, partner, pannello dello stand, Lob & Drop.
// Schermate a 1280×720 e 1920×1080 in OUT (di base la cartella temporanea delle prove).
//   cd tools/e2e && CHROMIUM_PATH=/percorso/chrome node natpf-generico.mjs
// Non sostituisce un telefono vero né il programma Windows vero (qui il ponte è finto).
import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch, page, check, summary, SP } from './th.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), GAME = path.resolve(here, '../../natpf-tennis');
const GAME_PORT = +(process.env.GAME_PORT || 3431);
const OUT = path.join(SP, 'generico'); mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
// il generico è il gioco di base: nessuna edizione nella costruzione (th.mjs mette quella della fiera: qui si toglie)
const env = { ...process.env, DISABLE_HMR: 'true' }; delete env.NATPF_EDIZIONE;
const vite = spawn(process.execPath, [path.join(GAME, 'node_modules/vite/bin/vite.js'), '--port', String(GAME_PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env, stdio: 'pipe' });
const stop = () => { try { vite.kill(); } catch {} };
process.on('exit', stop);
const up = async url => { for (let i = 0; i < 120; i++){ const ok = await new Promise(r => http.get(url, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false))); if (ok) return true; await sleep(500); } return false; };
check('gioco avviato con vite senza NATPF_EDIZIONE', await up(`http://127.0.0.1:${GAME_PORT}/`));
const URL0 = `http://127.0.0.1:${GAME_PORT}/`;
const EVENTO = /NATPF|Nitto|ATP Finals|Torino|Lob\b|Drop\b|FITP|stand\b|fiera/i;
const ready = p => p.waitForFunction(() => window.__natpfTennis?.player?.model && window.__natpfTennis?.opponent?.model && __natpfTennis.natpfUi?.lobby, null, { timeout: 120000 });
// ponte finto del programma Windows: quanto basta perché il gioco creda di essere nel programma (F9, salvaschermo, mascotte)
const ponte = () => { window.__staffCb = null; window.natpfDesktop = { staffPanel: { onToggle: cb => { window.__staffCb = cb; } } }; };
// valori che un computer dello stand può avere salvati
const salvati = () => { try { const L = localStorage; L.setItem('natpf-tennis.fiera', '1'); L.setItem('natpf-tennis.chiosco', JSON.stringify({ enabled: true, limit: 30 })); L.setItem('natpf-tennis.salvaschermo', '60'); L.setItem('natpf-tennis.personaggi', 'lobdrop'); L.setItem('natpf-tennis.classificaFine', '1'); } catch {} };
const fogli = p => p.evaluate(() => ['natpf-staff', 'natpf-remote', 'natpf-fiera', 'natpf-fiera-alert'].filter(id => { const n = document.getElementById(id); return n && (!n.classList.contains('hidden') || getComputedStyle(n).display !== 'none'); }));
const hold = async (p, sel, ms = 3600) => { const b = await p.locator(sel).first().boundingBox(); if (!b) return false; await p.mouse.move(b.x + b.width/2, b.y + b.height/2); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); return true; };

const B = await launch();
try {
  /* ---------- A. intro e menu ---------- */
  for (const [w, h] of [[1280, 720], [1920, 1080]]){
    const reqs = [];
    const { ctx, p, errs } = await page(B, URL0, { w, h });
    p.on('request', r => reqs.push(r.url()));
    await ready(p);
    const tag = `${w}×${h}`;
    const intro = await p.evaluate(() => { const n = document.getElementById('natpf-intro'), f = n.querySelector('.intro-partners'); return { title: document.title, h1: n.querySelector('.intro-title').textContent.trim(), aria: n.getAttribute('aria-label'), partner: getComputedStyle(f).display, partnerHtml: f.innerHTML, ed: document.documentElement.dataset.edizione, active: !!__natpfTennis.natpfUi.intro?.active }; });
    check(`A ${tag}: scheda e intro «Tennis Simulator», niente riga dei partner`, intro.title === 'Tennis Simulator' && intro.h1 === 'TennisSimulator' && intro.aria === 'Tennis Simulator' && intro.partner === 'none' && intro.partnerHtml === '' && intro.ed === 'generico', JSON.stringify(intro));
    await p.waitForTimeout(9500);
    if (intro.active) await p.screenshot({ path: `${OUT}/intro-${w}x${h}.png` });
    const video = await p.evaluate(() => ({ video: __natpfTennis.natpfUi.intro?.video ?? null, plan: [...document.querySelectorAll('#natpf-intro video')].map(v => v.currentSrc || v.src) }));
    check(`A ${tag}: intro senza il trailer dell'evento`, video.video !== 'trailer' && !video.plan.some(s => /trailer/.test(s)) && !reqs.some(u => /trailer-/.test(u)), JSON.stringify(video));
    await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    await p.waitForFunction(() => __natpfTennis.natpfUi.lobby.visible && !__natpfTennis.natpfUi.intro?.active, null, { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${OUT}/menu-${w}x${h}.png` });
    const menu = await p.evaluate(() => { const m = document.getElementById('title-modal'); const vis = [...m.querySelectorAll('[data-page="menu"] *, .lobby-top *')].filter(e => e.children.length === 0 && e.offsetParent && e.textContent.trim()).map(e => e.textContent.trim());
      return { brand: m.querySelector('.menu-brand').textContent.trim(), partner: getComputedStyle(m.querySelector('.menu-partners')).display, text: vis.join(' | '), items: [...m.querySelectorAll('[data-page="menu"] .menu-item')].filter(e => e.offsetParent).map(e => e.dataset.menu), scroll: m.scrollHeight - m.clientHeight }; });
    check(`A ${tag}: menu «Tennis Simulator» con le cinque voci, senza scorrere`, menu.brand === 'TennisSimulator' && menu.partner === 'none' && menu.items.length === 5 && menu.scroll <= 0, JSON.stringify({ brand: menu.brand, items: menu.items, scroll: menu.scroll }));
    check(`A ${tag}: nessun nome dell'evento, dei partner, delle mascotte o dello stand nei testi del menu`, !EVENTO.test(menu.text), (menu.text.match(EVENTO) || [''])[0] + ' · ' + menu.text.slice(0, 200));
    // tutte le pagine del menu: nessun testo dell'evento in vista
    const pagine = {};
    for (const step of ['mode', 'controller', 'match', 'options', 'challenges', 'ranking']){
      await p.evaluate(s => __natpfTennis.natpfUi.lobby.go(s), step); await p.waitForTimeout(350);
      pagine[step] = await p.evaluate(() => { const m = document.getElementById('title-modal'); const t = [...m.querySelectorAll('*')].filter(e => e.children.length === 0 && e.offsetParent && e.textContent.trim()).map(e => e.textContent.trim() + ' ' + (e.title || '')).join(' | '); return t; });
      if (step === 'match' || step === 'options' || step === 'controller') await p.screenshot({ path: `${OUT}/pagina-${step}-${w}x${h}.png` });
    }
    const trovati = Object.entries(pagine).map(([k, t]) => [k, (t.match(new RegExp(EVENTO.source, 'gi')) || [])]).filter(([, m]) => m.length);
    check(`A ${tag}: pagine Modalità, Racchetta, Partita, Opzioni, Sfide, Classifica senza testi dell'evento o dello stand`, trovati.length === 0, JSON.stringify(trovati));
    const cast = await p.evaluate(() => { __natpfTennis.natpfUi.lobby.go('match'); const r = document.getElementById('match-cast-row'); return { row: r ? getComputedStyle(r).display : 'manca', btn: [...document.querySelectorAll('[data-match-cast], [data-natpf-cast]')].filter(b => b.offsetParent).length }; });
    check(`C ${tag}: la riga «Personaggi» non si vede`, cast.row === 'none' && cast.btn === 0, JSON.stringify(cast));
    check(`A ${tag}: nessun file dell'evento chiesto alla rete (loghi dei partner, mascotte, trailer)`, !reqs.some(u => /assets\/brand\/|mascotte|trailer-/.test(u)), reqs.filter(u => /assets\/brand\/|mascotte|trailer-/.test(u)).join(' '));
    check(`A ${tag}: nessun errore nella pagina`, errs.length === 0, errs.join(' · '));
    await ctx.close();
  }

  /* ---------- B. stand nascosto, C. personaggi, D. arena ---------- */
  {
    const { ctx, p, errs } = await page(B, `${URL0}?intro=0&stand=fiera&personaggi=lobdrop&mascotte3d=1`, { w: 1280, h: 720, init: `(${ponte})(); (${salvati})();` });
    await ready(p); await p.waitForTimeout(800);
    const st = await p.evaluate(async () => { const E = __natpfTennis, ui = E.natpfUi, P = await import('/src/natpf/natpf_personaggi.js'), Ed = await import('/src/natpf/natpf_edition.js');
      return { ed: Ed.edizione().id, fiera: !!ui.fiera?.on, kiosk: !!ui.kiosk?.enabled, saver: ui.screensaver?.secs, registro: ui.registro == null, remote: !!ui.remote?.link?.started, cast: P.getCast(), step: ui.lobby.step, f9: typeof window.__staffCb,
        look: [E.player?.natpfLook ?? null, E.opponent?.natpfLook ?? null] }; });
    check('B: edizione generico; modalità fiera, chiosco, salvaschermo e registro spenti con ?stand=fiera, i valori salvati e il ponte del programma', st.ed === 'generico' && !st.fiera && !st.kiosk && st.saver === 0 && st.registro && st.step === 'menu', JSON.stringify(st));
    check('B: il comando «Pannello dello stand» del programma Windows non è nemmeno collegato', st.f9 !== 'function', st.f9);
    check('C: in campo i Classici con ?personaggi=lobdrop e «Lob & Drop» salvato', st.cast === 'sempre', JSON.stringify(st.cast));
    const prove = [];
    await p.keyboard.press('Control+Shift+K'); await p.waitForTimeout(250); prove.push(['Ctrl+Maiusc+K', await fogli(p)]);
    await p.keyboard.press('F9'); await p.waitForTimeout(250); prove.push(['F9', await fogli(p)]);
    await hold(p, '.menu-brand'); await p.waitForTimeout(250); prove.push(['3 s sul titolo del menu', await fogli(p)]);
    await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('mode')); await p.waitForTimeout(300);
    await hold(p, '.lobby-brand'); await p.waitForTimeout(250); prove.push(['3 s sul marchio in alto', await fogli(p)]);
    await p.evaluate(async () => { const ui = __natpfTennis.natpfUi; ui.kiosk.open(); ui.kiosk.toggle(); ui.kiosk.run('fiera'); ui.kiosk.run('kiosk'); ui.kiosk.run('remote'); await ui.remote.open(); ui.fieraSheet.open(); });
    await p.waitForTimeout(400); prove.push(['kiosk.open, toggle, run, remote.open, fieraSheet.open dal codice', await fogli(p)]);
    const dopo = await p.evaluate(() => { const ui = __natpfTennis.natpfUi; return { fiera: !!ui.fiera?.on, kiosk: !!ui.kiosk?.enabled, staffOpen: ui.staffOpen(), saved: localStorage.getItem('natpf-tennis.fiera') }; });
    check('B: nessun tasto, pressione lunga o comando apre un foglio dello stand', prove.every(([, f]) => f.length === 0) && !dopo.staffOpen && !dopo.fiera && !dopo.kiosk, JSON.stringify({ prove: prove.filter(([, f]) => f.length), dopo }));
    // D. arena: nessuna grafica dell'evento disegnata
    const arena = await p.evaluate(async () => { const A = await import('/src/natpf/natpf_arena.js'); const names = [...A.ARENA_EVENT_LOGOS, ...A.ARENA_EVENT_SCREENS]; let shown = 0, hidden = 0, blank = 0;
      __natpfTennis.natpfArena.arena.group.traverse(o => { const n = o.material?.map?.name; if (n && names.includes(n)){ if (o.visible) shown++; else hidden++; } if (o.userData?.eventMaterial) blank++; }); return { shown, hidden, blank }; });
    check('D: arena senza le grafiche dell\'evento (scritte e loghi nascosti, schermi senza grafica)', arena.shown === 0 && arena.hidden >= 20 && arena.blank >= 10, JSON.stringify(arena));

    /* ---------- E. una partita che parte e finisce ---------- */
    await p.evaluate(() => {
      const E = __natpfTennis, ui = E.natpfUi;
      ui.events.nickname = 'Ada'; ui.onboarding?.close?.(); E.hud.hideTitleModal?.(); ui.lobby.visible = false;
      ui.testInput = true; ui.selectController('mouse', { open: false });
      E.autoPlayMode = false; E.userHasInteracted = true; E.isMultiplayer = false;
      E._applyDifficultyTuning('evento'); E.matchConfig.difficulty = 'evento';
      E.natpfFair = false; E.startNewMatch({ showStartBanner: false }); E.matchConfig.gamesToWin = 2;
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
    });
    await p.waitForTimeout(1500);
    const inCampo = await p.evaluate(() => { const E = __natpfTennis; return { phase: E.phase, lobby: !!E.natpfUi.lobby.visible, pauseBtn: (r => !!r && r.width > 0 && r.height > 0)(document.getElementById('natpf-pause-btn')?.getBoundingClientRect()) }; });
    check('E: la partita contro l\'avversario parte', inCampo.phase !== 'MATCH_OVER' && !inCampo.lobby, JSON.stringify(inCampo));
    await p.screenshot({ path: `${OUT}/campo-1280x720.png` });
    check('E: in campo c\'è il pulsante ❚❚', inCampo.pauseBtn);
    if (inCampo.pauseBtn){ await hold(p, '#natpf-pause-btn'); await p.waitForTimeout(300); const f = await fogli(p); check('B: in campo ❚❚ tenuto 3 secondi non apre il pannello dello stand', f.length === 0, f.join()); await p.evaluate(() => { const ui = __natpfTennis.natpfUi; if (ui.pause?.isOpen) ui.pause.close(); ui._syncPause?.(); }); }
    await p.setViewportSize({ width: 1920, height: 1080 }); await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/campo-1920x1080.png` }); await p.setViewportSize({ width: 1280, height: 720 });
    await p.evaluate(() => { const E = __natpfTennis; if (E.natpfUi.pause?.isOpen) E.natpfUi.pause.close(); E.__render = E.render.bind(E); E.render = () => {}; });
    let phase = '';
    for (let i = 0; i < 400 && phase !== 'MATCH_OVER'; i++) phase = await p.evaluate(() => { const E = __natpfTennis; for (let k = 0; k < 600 && E.phase !== 'MATCH_OVER'; k++) E.update(1/60); return E.phase; });
    check('E: la partita finisce (giocata dal motore con il giocatore simulato)', phase === 'MATCH_OVER', phase);
    const opened = await p.waitForFunction(() => !document.getElementById('victory-modal').classList.contains('hidden'), null, { timeout: 8000 }).then(() => true, () => false);
    await p.evaluate(() => { const E = __natpfTennis; E.render = E.__render; }); await p.waitForTimeout(2500);
    const fine = await p.evaluate(() => { const m = document.getElementById('victory-modal'); return { title: document.getElementById('victory-result-banner').textContent, cards: [...m.querySelectorAll('#victory-cards .end-card')].map(c => ({ look: c.dataset.look, mascot: !!c.querySelector('.card-mascot') })), text: m.innerText, board: !!document.querySelector('.natpf-dayboard:not(.hidden), #natpf-dayboard:not(.hidden)') }; });
    check('E: schermata finale con la card del tennista classico, senza mascotte né classifica dello stand', opened && fine.cards.length === 1 && !fine.cards[0].mascot && !['drop', 'lob'].includes(fine.cards[0].look) && !fine.board, JSON.stringify({ opened, title: fine.title, cards: fine.cards, board: fine.board }));
    check('E: nessun testo dell\'evento nella schermata finale', !/NATPF|Nitto|Torino|Lob\b|Drop\b|Prossimo giocatore/i.test(fine.text), fine.text.slice(0, 160).replace(/\n/g, ' '));
    await p.screenshot({ path: `${OUT}/fine-1280x720.png` });
    await p.setViewportSize({ width: 1920, height: 1080 }); await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/fine-1920x1080.png` });
    check('B–E: nessun errore nella pagina', errs.length === 0, errs.join(' · '));
    await ctx.close();
  }

  /* ---------- F. la stessa copia con il pacchetto della fiera dall'indirizzo ---------- */
  {
    const { ctx, p, errs } = await page(B, `${URL0}?intro=0&edizione=torino-2026`, { w: 1280, h: 720 });
    await ready(p); await p.waitForTimeout(800);
    const f = await p.evaluate(async () => { const m = document.getElementById('title-modal'), Ed = await import('/src/natpf/natpf_edition.js'); const r = document.documentElement;
      return { ed: Ed.edizione().id, attr: [r.dataset.edizione, r.hasAttribute('data-ed-stand'), r.hasAttribute('data-ed-personaggi'), r.hasAttribute('data-ed-partner')], title: document.title, brand: m.querySelector('.menu-brand').textContent.trim(),
        partner: getComputedStyle(m.querySelector('.menu-partners')).display, loghi: [...m.querySelectorAll('.menu-partners img')].map(i => i.alt), registro: __natpfTennis.natpfUi.registro != null }; });
    check('F: ?edizione=torino-2026 sulla copia generica: titolo, marchio e riga dei partner della fiera', f.ed === 'torino-2026' && f.title === 'NATPF Simulator' && f.brand === 'NATPFSimulator' && f.partner !== 'none' && f.loghi.join() === 'Esports FITP,Nitto ATP Finals' && f.attr.join() === 'torino-2026,true,true,true' && f.registro, JSON.stringify(f));
    await p.keyboard.press('Control+Shift+K'); await p.waitForTimeout(400);
    const voci = await p.evaluate(() => { const n = document.getElementById('natpf-staff'); return { open: !n.classList.contains('hidden') && getComputedStyle(n).display !== 'none', voci: n.querySelectorAll('[data-staff]').length }; });
    check('F: con il pacchetto Ctrl+Maiusc+K apre il pannello dello stand', voci.open && voci.voci >= 25, JSON.stringify(voci));
    await p.screenshot({ path: `${OUT}/fiera-da-indirizzo-pannello-1280x720.png` });
    await p.keyboard.press('Control+Shift+K'); await p.waitForTimeout(200);
    const cast = await p.evaluate(async () => { const ui = __natpfTennis.natpfUi; ui.lobby.go('match'); await new Promise(r => setTimeout(r, 300)); const row = document.getElementById('match-cast-row'); ui.lobby.setCast('lobdrop'); const P = await import('/src/natpf/natpf_personaggi.js'); return { row: getComputedStyle(row).display, cast: P.getCast() }; });
    check('F: con il pacchetto la riga «Personaggi» c\'è e «Lob & Drop» si sceglie', cast.row !== 'none' && cast.cast === 'lobdrop', JSON.stringify(cast));
    const arena = await p.evaluate(async () => { const A = await import('/src/natpf/natpf_arena.js'); const names = [...A.ARENA_EVENT_LOGOS, ...A.ARENA_EVENT_SCREENS]; let shown = 0, hidden = 0, blank = 0; __natpfTennis.natpfArena.arena.group.traverse(o => { const n = o.material?.map?.name; if (n && names.includes(n)){ if (o.visible) shown++; else hidden++; } if (o.userData?.eventMaterial) blank++; }); return { shown, hidden, blank }; });
    check('F: con il pacchetto l\'arena ha tutte le grafiche dell\'evento', arena.shown >= 30 && arena.hidden === 0 && arena.blank === 0, JSON.stringify(arena));
    await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('menu')); await p.waitForTimeout(600);
    await p.screenshot({ path: `${OUT}/fiera-da-indirizzo-menu-1280x720.png` });
    check('F: nessun errore nella pagina', errs.length === 0, errs.join(' · '));
    await ctx.close();
  }
} finally { await B.close(); stop(); }
summary();
