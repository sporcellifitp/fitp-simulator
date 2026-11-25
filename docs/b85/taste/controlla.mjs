// controlla.mjs · adattatore tra il gioco (una pagina sola con tanti stati) e i controlli di TasteSkill.
//
// Il gioco non ha un indirizzo per ogni schermata: menu, «Con chi giochi?», «Pronto», Opzioni, guida, pannello del
// telefono e fine partita sono stati della stessa pagina. Gli script di TasteSkill invece aprono un indirizzo o un file.
// Questo script fa da ponte in tre fasi, una sola finestra di Chromium alla volta:
//
//   1. SONDA (gioco vivo, misura esatta): avvia vite sulla porta 3710, porta il gioco nello stato con
//      window.__natpfTennis (passi presi da b84/vetrina.mjs), e fa girare dentro la pagina le sonde e le regole
//      dell'ispettore di TasteSkill 2.1.5 (scripts/lib/probe.mjs: probe, frame, layout, app; scripts/lib/rules.mjs:
//      judge, judgeLayout, judgeApp), cioè quello che fa `inspect.mjs --app`, ma alla misura vera dello schermo
//      (1280x720, 1024x600: inspect.mjs da solo userebbe 1280x800 e 1024x768). Salva schermata e JSON.
//   2. ISTANTANEA: salva lo stato come pagina statica (HTML con tutti gli stili, caratteri e immagini copiati accanto,
//      script tolti, la tela 3D sostituita dalla sua schermata come sfondo), servibile agli script di TasteSkill.
//   3. CLI: fa girare sugli istantanei gli script veri, come file: inspect.mjs --app (2.1.5), consistency.mjs,
//      shoot.mjs, copy-lint.mjs (2.5.1); e perf.mjs (2.5.1) sulla build di produzione già presente (natpf-tennis/dist),
//      servita da un piccolo server statico in sola lettura con ?edizione=generico.
//
// Uso:
//   node controlla.mjs [--viste 1280x720,1024x600] [--stati menu,mode,match,options,telefono,guida,primo,partita,fine]
//        [--istantanee menu,match,options] [--cli inspect,consistency,shoot,copylint] [--perf] [--solo-cli]
//        [--edizione generico|torino-2026] [--port 3710] [--out lavoro]
// Niente viene scritto nel repository: tutto va in --out (di base ./lavoro accanto a questo file).
import { createRequire } from 'node:module';
import { spawn, spawnSync } from 'node:child_process';
import http from 'node:http';
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const QUI = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
const lista = (k, d) => String(arg(k, d) || '').split(',').map(s => s.trim()).filter(Boolean);

const GAME = '/home/user/foro-italico-world/natpf-tennis';
const T215 = path.join(QUI, 'repo-215/skills/taste-skill');
const T251 = path.join(QUI, 'repo/skills/taste-skill');
const PORT = +arg('port', 3710);
const EDIZIONE = arg('edizione', 'generico');
const OUT = path.resolve(QUI, arg('out', 'lavoro'));
const VISTE = lista('viste', '1280x720,1024x600').map(v => { const [w, h] = v.split('x').map(Number); return { w, h, id: `${w}x${h}` }; });
const STATI = lista('stati', 'menu,mode,match,options,telefono,guida');
const ISTANT = lista('istantanee', 'menu,match,options');
const CLI = lista('cli', '');
const SOLO_CLI = !!arg('solo-cli', false);
const PERF = !!arg('perf', false);
const CHROME = path.join(QUI, 'bin/chrome');           // Chromium di Playwright con --no-sandbox (si gira come root)
const ENV_TS = { ...process.env, CHROME_PATH: CHROME, TASTE_SKILL_TMP: path.join(OUT, 'tmp-taste') };

for (const d of ['sonde', 'schermate', 'istantanee', 'cli', 'tmp-taste']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log('[controlla]', ...a);
const ok200 = url => new Promise(r => http.get(url, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false)));

// ------------------------------------------------------------------------------------------------ fase 1 e 2
async function faseBrowser(){
  const env = { ...process.env, DISABLE_HMR: 'true' };
  if (EDIZIONE === 'generico') delete env.NATPF_EDIZIONE; else env.NATPF_EDIZIONE = EDIZIONE;
  const srv = spawn(process.execPath, [path.join(GAME, 'node_modules/vite/bin/vite.js'), '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env, stdio: 'ignore' });
  const ORIGIN = `http://127.0.0.1:${PORT}`;
  const errori = [], chiudere = [];
  const { probe, frame, layout, app, colourShare } = await import(pathToFileURL(path.join(T215, 'scripts/lib/probe.mjs')).href);
  const { judge, judgeLayout, judgeApp, APP_SKIP } = await import(pathToFileURL(path.join(T215, 'scripts/lib/rules.mjs')).href);
  let B;
  try {
    let su = false; for (let i = 0; i < 120 && !su; i++){ su = await ok200(ORIGIN + '/'); if (!su) await sleep(500); }
    if (!su) throw new Error('vite non parte sulla porta ' + PORT);
    B = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const helper = await (await B.newContext({ viewport: { width: 800, height: 600 } })).newPage();
    // server statico delle istantanee (porta + 2), solo per la prova di fedeltà
    const ROOT_IST = path.join(OUT, 'istantanee');
    const sIst = http.createServer((req, res) => { try { let f = path.resolve(path.join(ROOT_IST, decodeURIComponent(new URL(req.url, 'http://x').pathname))); if (!f.startsWith(ROOT_IST)) { res.writeHead(403); return res.end(); } const ext = path.extname(f).toLowerCase(); res.writeHead(200, { 'content-type': { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' }[ext] || 'application/octet-stream' }); res.end(fs.readFileSync(f)); } catch { res.writeHead(404); res.end(); } });
    await new Promise(r => sIst.listen(PORT + 2, '127.0.0.1', r)); chiudere.push(() => sIst.close());

    async function apri(v, { chiudiGuida = true } = {}){
      const ctx = await B.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: 1 });
      await ctx.addInitScript(() => {
        try { Element.prototype.requestFullscreen = function(){ return Promise.resolve(); }; } catch {}
        try { localStorage.setItem('tennis-simulator.personaggio', 'giada'); } catch {}
        let s = 42; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      });
      const p = await ctx.newPage();
      p.on('pageerror', e => errori.push(`${v.id} pageerror: ${e.message}`));
      p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|404|Failed to load resource/.test(m.text())) errori.push(`${v.id} console: ${m.text()}`); });
      await p.goto(`${ORIGIN}/?intro=0${EDIZIONE !== 'generico' ? '&edizione=' + EDIZIONE : ''}`, { waitUntil: 'domcontentloaded' });
      await p.waitForFunction(() => window.__natpfTennis?.natpfUi?.lobby && window.__natpfTennis.player?.natpfLimbs, null, { timeout: 180000 });
      await p.waitForTimeout(2500);
      if (chiudiGuida) await p.evaluate(() => { const U = __natpfTennis.natpfUi; U.onboarding?.close?.(); document.getElementById('natpf-onboarding')?.classList.add('hidden'); });
      return { ctx, p };
    }

    // stato -> passi (da b84/vetrina.mjs); ritorna una funzione di pulizia o null
    async function porta(p, stato){
      if (['menu', 'mode', 'options', 'challenges', 'controller', 'connect'].includes(stato)) await p.evaluate(s => __natpfTennis.natpfUi.lobby.go(s), stato);
      else if (stato === 'match') await p.evaluate(() => { const L = __natpfTennis.natpfUi.lobby; L.setMode?.('cpu'); L.go('match'); });
      else if (stato === 'telefono') { await p.evaluate(() => { __natpfTennis.natpfUi.lobby.go('menu'); document.getElementById('natpf-phone-modal')?.classList.remove('hidden'); }); return () => p.evaluate(() => document.getElementById('natpf-phone-modal')?.classList.add('hidden')); }
      else if (stato === 'guida') { await p.evaluate(() => { const U = __natpfTennis.natpfUi; U.lobby.go('menu'); U.training.start({}); U.pause?.open?.() ?? U.pause?.toggle?.(); }); return () => p.evaluate(() => { const U = __natpfTennis.natpfUi; U.pause?.close?.(); document.getElementById('natpf-pause')?.classList.add('hidden'); U.training.stop({ completed: false, silent: true }); U.lobby.go('menu'); }); }
      else if (stato === 'primo') { /* la pagina come la vede chi arriva la prima volta: niente da fare */ }
      else throw new Error('stato sconosciuto ' + stato);
      return null;
    }

    async function simulaPartita(p){
      await p.evaluate(() => {
        const E = __natpfTennis, ui = E.natpfUi;
        ui.events.nickname = 'Ada'; E.hud.hideTitleModal?.(); ui.lobby.visible = false;
        ui.testInput = true; ui.selectController('mouse', { open: false });
        E.autoPlayMode = false; E.userHasInteracted = true; E.isMultiplayer = false;
        E._applyDifficultyTuning('evento'); E.matchConfig.difficulty = 'evento';
        E.natpfFair = false; E.setViewMode('third'); E.startNewMatch({ showStartBanner: false });
        let s = 12345; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), gauss = () => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());
        let intent = null, serveAt = null; const step = E._stepPhysics.bind(E);
        E._stepPhysics = dt => {
          if (E.phase === 'SERVE_STANCE'){ intent = null; if (E.score.server === 'player' && E.phaseTimer > .6){ E._handleUserTossInput({}); serveAt = E.elapsedTime + .55 + gauss() * .05; } }
          if (E.phase === 'SERVE_TOSS' && E.score.server === 'player' && serveAt != null && E.elapsedTime >= serveAt){ serveAt = null; E._handleUserSwingInput({ source: 'audit', speed: 1.25 + gauss() * .1, dirX: gauss() * .3 }); }
          if (E.phase === 'RALLY' && E.ball.inPlay){
            if (E.ball.lastHitter === 'player') intent = null;
            else if (E.ball.vel.z > .5 && E.ball.pos.z > -6){
              if (!intent) intent = { error: gauss() * .09, sent: false };
              const r = E.ball.pos.z - E.player.pos.z, tti = (-.45 - r) / Math.max(.5, E.ball.vel.z - E.player.vel.z);
              if (!intent.sent && tti <= -intent.error){ intent.sent = true; E._handleUserSwingInput({ source: 'audit', shotType: 'topspin', speed: 1.22 + gauss() * .12, dirX: Math.max(-1, Math.min(1, gauss() * .5)) }); }
            }
          }
          step(dt);
        };
        E.__upd = E.update.bind(E); E.update = () => {};
      });
    }

    // sonde e regole dell'ispettore 2.1.5 sulla pagina viva, alla misura vera
    async function sonda(p, v, nome){
      await p.waitForTimeout(900);
      await p.evaluate(() => document.fonts.ready.then(() => true));
      const jpg = await p.screenshot({ type: 'jpeg', quality: 82 });
      fs.writeFileSync(path.join(OUT, 'schermate', `${nome}.jpg`), jpg);
      // Le sonde girano due volte nella stessa chiamata: «grezza» (come inspect.mjs: tutto il DOM) e «visibile» (i rami
      // con display:none staccati per un istante e rimessi al loro posto). Il gioco tiene nel DOM decine di finestre
      // nascoste; app() di 2.1.5 conta i testi dentro rami nascosti (salta solo il genitore diretto nascosto) e
      // querySelector('h1') prende il primo h1 anche se nascosto: la differenza tra le due misure sono falsi allarmi.
      const SRC = { probe: probe.toString(), frame: frame.toString(), layout: layout.toString(), app: app.toString() };
      const misura = solo => p.evaluate(({ src, solo }) => {
        const F = k => (0, eval)('(' + src[k] + ')');
        const marks = [];
        if (solo){
          const tops = []; const walk = el => { for (const c of [...el.children]) { if (/^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName)) continue; if (getComputedStyle(c).display === 'none') tops.push(c); else walk(c); } };
          walk(document.body);
          for (const e of tops){ const m = document.createComment('ts'); e.replaceWith(m); marks.push([m, e]); }
        }
        const safe = f => { try { return F(f)(); } catch (e) { return { errore: String(e) }; } };
        try { return { m: safe('probe'), fr: safe('frame'), lay: safe('layout'), appM: safe('app'), staccati: marks.length }; }
        finally { for (const [m, e] of marks) m.replaceWith(e); }
      }, { src: SRC, solo });
      const share = await helper.evaluate(colourShare, 'data:image/jpeg;base64,' + jpg.toString('base64')).catch(() => null);
      const giudica = ({ m, fr, lay, appM }) => {
        if (appM && !appM.errore) appM.colourShare = share;
        const pagina = [...(m && !m.errore ? judge(m, { width: v.w }) : []), ...(lay && !lay.errore ? judgeLayout(lay, { width: v.w }) : [])];
        if (fr?.covered?.length) pagina.push({ level: 'FAIL', id: 'covered-text', width: v.w, message: 'Large text covered: ' + fr.covered.slice(0, 4).map(c => `"${c.text}" (${Math.round(c.share * 100)}%)`).join('; ') });
        if (fr?.clipped?.length) pagina.push({ level: 'FAIL', id: 'clipped-text', width: v.w, message: 'Large text clipped at the top: ' + fr.clipped.slice(0, 3).map(c => `"${c.text}"`).join('; ') });
        // come inspect.mjs --app: via le regole da pagina che non valgono per uno schermo d'uso, più le regole delle app
        const appF = [...pagina.filter(f => !APP_SKIP.has(f.id) && f.id !== 'no-title' && f.id !== 'small-title'), ...(appM && !appM.errore ? judgeApp(appM, m, { width: v.w }) : [])];
        return { pagina, appF };
      };
      const grezza = await misura(false), vis = await misura(true);
      const G = giudica(grezza), V = giudica(vis);
      const { m, appM } = vis; const pagina = V.pagina, appF = V.appF;
      const chiave = f => `${f.level} ${f.id}: ${f.message}`;
      const soloGrezza = G.appF.filter(f => !appF.some(x => chiave(x) === chiave(f)));
      const r = { stato: nome, vista: v.id, edizione: EDIZIONE, ramiNascostiStaccati: vis.staccati, falsiAllarmiDalDomNascosto: soloGrezza, misure: { hero: m.hero, tipi: m.type?.families?.slice(0, 5), taglie: m.type?.sizes, corpo: m.type?.body, piccoli: m.type?.smallText, microEtichette: m.type?.microSamples, pulsanti: m.buttons, colori: { fondo: m.color?.bodyBg, bassoContrasto: m.color?.lowContrast }, superfici: { gradienti: m.surfaces?.gradients, ombre: m.surfaces?.shadowStatic, esempiOmbre: m.surfaces?.shadowSamples?.slice(0, 4), textShadow: m.surfaces?.textShadow, sfocate: m.surfaces?.blurred, filetti: m.surfaces?.hairlines, riquadri1px: m.surfaces?.outlinedBoxes, tratteggi: m.surfaces?.dashed }, titoli: m.headings?.map(h => ({ testo: h.text?.slice(0, 50), px: h.size, righe: h.lines, tag: h.tag })), app: appM && !appM.errore ? { titolo: appM.title, raggi: appM.panels?.radii, ombrePesanti: appM.panels?.heavyShadows, vetro: appM.panels?.glass, chip: appM.chips, piccoli: appM.type, colore: appM.colourShare, figure: appM.numbers } : appM }, inspectApp: appF, regoleDaPagina: pagina.filter(f => !appF.includes(f)) };
      fs.writeFileSync(path.join(OUT, 'sonde', `${nome}.json`), JSON.stringify(r, null, 1));
      const n = l => appF.filter(f => f.level === l).length;
      log(`sonda ${nome}: inspect --app ${n('FAIL')} FAIL, ${n('WARN')} WARN · regole da pagina in più ${r.regoleDaPagina.length}`);
      return r;
    }

    // istantanea statica dello stato
    async function istantanea(p, v, nome){
      const dir = path.join(OUT, 'istantanee', nome); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(path.join(dir, 'res'), { recursive: true });
      // 1) la scena 3D da sola (interfaccia nascosta, niente filtri sulla tela: li rimette il CSS dell'istantanea)
      const tag = await p.addStyleTag({ content: 'html.__ts-scena *{visibility:hidden!important} html.__ts-scena #canvas-container, html.__ts-scena #canvas-container *{visibility:visible!important;filter:none!important}' });
      await p.evaluate(() => document.documentElement.classList.add('__ts-scena'));
      await p.waitForTimeout(250);
      const rect = await p.evaluate(() => { const c = document.getElementById('game-canvas'); const r = c?.getBoundingClientRect(); return r && r.width > 2 ? { x: Math.max(0, r.x), y: Math.max(0, r.y), width: Math.min(innerWidth, r.width), height: Math.min(innerHeight, r.height) } : null; });
      if (rect) fs.writeFileSync(path.join(dir, 'scena.jpg'), await p.screenshot({ type: 'jpeg', quality: 80, clip: rect }));
      await p.evaluate(() => document.documentElement.classList.remove('__ts-scena'));
      await tag.evaluate(n => n.remove());
      // 2) il documento come lo vede chi guarda adesso
      const s = await p.evaluate(() => {
        const abs = u => { try { return new URL(u, location.href).href; } catch { return u; } };
        const fixStyle = t => t.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) => /^(data:|#)/.test(u) ? m : `url("${abs(u)}")`);
        const sheets = [...document.styleSheets].map(sh => { let css = null; try { css = [...sh.cssRules].map(r => r.cssText).join('\n'); } catch {} return { href: sh.href, media: sh.media?.mediaText || '', disabled: sh.disabled, css }; });
        const adopted = (document.adoptedStyleSheets || []).map(sh => [...sh.cssRules].map(r => r.cssText).join('\n'));
        // rami non disegnati (display:none) segnati per toglierli dall'istantanea: non si vedono e confondono i controlli
        const tops = []; const walk = el => { for (const c of [...el.children]) { if (/^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName)) continue; if (getComputedStyle(c).display === 'none') tops.push(c); else walk(c); } };
        walk(document.body); tops.forEach(e => e.setAttribute('data-ts-nascosto', ''));
        const clone = document.documentElement.cloneNode(true);
        tops.forEach(e => e.removeAttribute('data-ts-nascosto'));
        // stato dei campi
        const sf = [...document.querySelectorAll('input,textarea,select')], df = [...clone.querySelectorAll('input,textarea,select')];
        sf.forEach((e, i) => { const d = df[i]; if (!d) return; if (e.type === 'checkbox' || e.type === 'radio'){ if (e.checked) d.setAttribute('checked', ''); else d.removeAttribute('checked'); } else if (e.tagName === 'SELECT'){ [...d.options].forEach((o, k) => { if (e.options[k]?.selected) o.setAttribute('selected', ''); else o.removeAttribute('selected'); }); } else if (e.tagName === 'TEXTAREA') d.textContent = e.value; else d.setAttribute('value', e.value); });
        // tele: la scena 3D prende la sua schermata come sfondo, le tele 2D il loro disegno
        const sc = [...document.querySelectorAll('canvas')], dc = [...clone.querySelectorAll('canvas')];
        sc.forEach((c, i) => { const d = dc[i]; if (!d) return; if (c.id === 'game-canvas'){ d.setAttribute('data-ts-scena', ''); return; } if (!c.width || !c.height) return; let url = null; try { url = c.toDataURL('image/png'); } catch {} if (url && url.length > 200) d.setAttribute('style', (d.getAttribute('style') || '') + `;background:url("${url}") center / 100% 100% no-repeat`); });
        // immagini: indirizzi assoluti, i blob diventano data:
        const si = [...document.querySelectorAll('img')], di = [...clone.querySelectorAll('img')];
        si.forEach((im, i) => { const d = di[i]; if (!d) return; const src = im.currentSrc || im.src; if (/^blob:/.test(src) && im.complete && im.naturalWidth){ try { const k = document.createElement('canvas'); k.width = im.naturalWidth; k.height = im.naturalHeight; k.getContext('2d').drawImage(im, 0, 0); d.setAttribute('src', k.toDataURL('image/png')); } catch {} } else if (src && !/^data:/.test(src)) d.setAttribute('src', abs(src)); d.removeAttribute('srcset'); d.removeAttribute('loading'); });
        clone.querySelectorAll('video[poster]').forEach(e => e.setAttribute('poster', abs(e.getAttribute('poster'))));
        clone.querySelectorAll('source[src], video[src], audio[src]').forEach(e => e.setAttribute('src', abs(e.getAttribute('src'))));
        clone.querySelectorAll('image, use').forEach(e => { for (const a of ['href', 'xlink:href']) { const v = e.getAttribute(a); if (v && !/^(#|data:)/.test(v)) e.setAttribute(a, abs(v)); } });
        clone.querySelectorAll('[data-ts-nascosto]').forEach(e => e.remove());
        clone.querySelectorAll('[style]').forEach(e => e.setAttribute('style', fixStyle(e.getAttribute('style'))));
        clone.querySelectorAll('script, style, link[rel="stylesheet"], link[rel="modulepreload"], link[rel="preload"], link[rel="icon"]').forEach(e => e.remove());
        clone.querySelectorAll('*').forEach(e => { for (const a of [...e.attributes]) if (/^on/i.test(a.name)) e.removeAttribute(a.name); });
        return { html: clone.outerHTML, sheets, adopted, base: location.href };
      });
      // 3) CSS in ordine, con gli url risolti
      const resolveCss = (css, base) => css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) => /^(data:|#)/.test(u) ? m : `url("${new URL(u, base).href}")`);
      let css = '';
      for (const sh of s.sheets){ if (sh.disabled) continue; let t = sh.css; if (t == null && sh.href) t = await (await fetch(sh.href)).text(); if (!t) continue; t = resolveCss(t, sh.href || s.base); css += sh.media && sh.media !== 'all' ? `@media ${sh.media}{\n${t}\n}\n` : t + '\n'; }
      for (const t of s.adopted) css += t + '\n';
      css += 'canvas[data-ts-scena]{background:url("scena.jpg") center / 100% 100% no-repeat}\n';
      // 4) copia accanto ogni file del server di vite (caratteri, immagini, foto)
      const re = new RegExp(ORIGIN.replace(/[.:/]/g, m => '\\' + m) + '(/[^"\')\\s,]*)', 'g');
      const presi = new Map();
      const prendi = async u => {
        if (presi.has(u)) return presi.get(u);
        const clean = u.split('#')[0];
        let nomeFile = 'res/' + crypto.createHash('sha1').update(clean).digest('hex').slice(0, 10) + (path.extname(new URL(clean).pathname) || '.bin');
        try { const r = await fetch(clean); if (r.ok) fs.writeFileSync(path.join(dir, nomeFile), Buffer.from(await r.arrayBuffer())); else nomeFile = clean; } catch { nomeFile = clean; }
        presi.set(u, nomeFile); return nomeFile;
      };
      const sostituisci = async t => { const tutti = [...new Set([...t.matchAll(re)].map(m => m[0]))]; for (const u of tutti) { const f = await prendi(u); t = t.split(u).join(f); } return t; };
      css = await sostituisci(css);
      let html = await sostituisci(s.html);
      html = '<!doctype html>\n' + html.replace('</head>', `<style data-ts="stili del gioco al momento dell'istantanea">\n${css}</style>\n</head>`);
      fs.writeFileSync(path.join(dir, 'index.html'), html);
      fs.writeFileSync(path.join(dir, 'LEGGIMI.txt'), `Istantanea statica di uno stato del gioco (${nome}, edizione ${EDIZIONE}) fatta da controlla.mjs il ${new Date().toISOString()}.\nScript tolti, stili e file copiati, scena 3D come immagine di sfondo della tela (scena.jpg). Serve solo ai controlli.\n`);
      log(`istantanea ${nome}: ${presi.size} file copiati, ${(html.length / 1024).toFixed(0)} KB di HTML`);
      // 5) fedeltà: l'istantanea servita in http e fotografata alla stessa misura, confrontata pixel per pixel col vivo
      const viva = await p.screenshot({ type: 'png' });
      const ctx2 = await B.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: 1 });
      const q = await ctx2.newPage();
      await q.goto(`http://127.0.0.1:${PORT + 2}/${encodeURIComponent(nome)}/index.html`, { waitUntil: 'load' });
      await q.evaluate(() => document.fonts.ready.then(() => true)); await q.waitForTimeout(900);
      const stat = await q.screenshot({ type: 'png' });
      fs.writeFileSync(path.join(OUT, 'schermate', `${nome}-istantanea.jpg`), await q.screenshot({ type: 'jpeg', quality: 80 }));
      await ctx2.close();
      const diff = await helper.evaluate(async ([a, b]) => {
        const load = u => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = u; });
        const [A, Bm] = await Promise.all([load(a), load(b)]); const w = A.width, h = A.height;
        const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(A, 0, 0); const da = x.getImageData(0, 0, w, h).data; x.clearRect(0, 0, w, h); x.drawImage(Bm, 0, 0); const db = x.getImageData(0, 0, w, h).data;
        let sum = 0, big = 0; for (let k = 0; k < da.length; k += 4){ const d = (Math.abs(da[k] - db[k]) + Math.abs(da[k + 1] - db[k + 1]) + Math.abs(da[k + 2] - db[k + 2])) / 3; sum += d; if (d > 32) big++; }
        return { mediaDiff: +(sum / (w * h)).toFixed(2), pixelDiversiOltre32: +((big / (w * h)) * 100).toFixed(2) + '%' };
      }, ['data:image/png;base64,' + viva.toString('base64'), 'data:image/png;base64,' + stat.toString('base64')]);
      fs.writeFileSync(path.join(dir, 'fedelta.json'), JSON.stringify(diff));
      log(`fedeltà ${nome}: differenza media ${diff.mediaDiff}/255, pixel molto diversi ${diff.pixelDiversiOltre32}`);
    }

    const fatti = [];
    for (const v of VISTE){
      // stati del menu in una sola sessione
      const statiMenu = STATI.filter(s => !['primo', 'partita', 'fine'].includes(s));
      if (statiMenu.length){
        const { ctx, p } = await apri(v);
        for (const st of statiMenu){
          const nome = `${EDIZIONE}-${st}-${v.id}`;
          try {
            const pulisci = await porta(p, st);
            await p.waitForTimeout(700);
            fatti.push(await sonda(p, v, nome));
            if (ISTANT.includes(st)) await istantanea(p, v, nome);
            if (pulisci) { await pulisci(); await p.waitForTimeout(300); }
          } catch (e) { errori.push(`${nome}: ${e.message}`); log('ERRORE', nome, e.message); }
        }
        await ctx.close();
      }
      if (STATI.includes('primo')){
        const nome = `${EDIZIONE}-primo-${v.id}`;
        try { const { ctx, p } = await apri(v, { chiudiGuida: false }); fatti.push(await sonda(p, v, nome)); if (ISTANT.includes('primo')) await istantanea(p, v, nome); await ctx.close(); }
        catch (e) { errori.push(`${nome}: ${e.message}`); }
      }
      if (STATI.includes('partita') || STATI.includes('fine')){
        try {
          const { ctx, p } = await apri(v);
          await simulaPartita(p);
          if (STATI.includes('partita')){
            await p.evaluate(() => { const E = __natpfTennis, b = E.ball; let k = 0;
              for (; k < 40000; k++){ E.__upd(1 / 60); if (E.score && (E.score.playerPoints + E.score.opponentPoints) >= 2 && E.phase === 'RALLY' && b.inPlay && b.rallyStrokeCount >= 2 && b.vel.z > 2 && b.pos.z > 2.5 && b.pos.z < 6 && b.pos.y > .7 && b.pos.y < 2.2) break; }
              for (let i = 0; i < 3; i++) E.__upd(1 / 60); E._snapCameraImmediate?.(); E.render(); });
            const nome = `${EDIZIONE}-partita-${v.id}`; fatti.push(await sonda(p, v, nome)); if (ISTANT.includes('partita')) await istantanea(p, v, nome);
          }
          if (STATI.includes('fine')){
            await p.evaluate(() => { const E = __natpfTennis; for (let k = 0; k < 400000 && E.phase !== 'MATCH_OVER' && !E.matchOver; k++) E.__upd(1 / 60); E.update = E.__upd; });
            await p.waitForTimeout(4000);
            const nome = `${EDIZIONE}-fine-${v.id}`; fatti.push(await sonda(p, v, nome)); if (ISTANT.includes('fine')) await istantanea(p, v, nome);
          }
          await ctx.close();
        } catch (e) { errori.push(`partita/fine ${v.id}: ${e.message}`); log('ERRORE partita/fine', e.message); }
      }
    }
    fs.writeFileSync(path.join(OUT, 'sonde', `riepilogo-${EDIZIONE}.json`), JSON.stringify(fatti.map(f => ({ stato: f.stato, FAIL: f.inspectApp.filter(x => x.level === 'FAIL').map(x => x.id), WARN: f.inspectApp.filter(x => x.level === 'WARN').map(x => x.id), daPagina: f.regoleDaPagina.map(x => `${x.level} ${x.id}`) })), null, 1));
  } finally {
    fs.writeFileSync(path.join(OUT, `errori-${EDIZIONE}.txt`), [...new Set(errori)].join('\n'));
    if (B) await B.close().catch(() => {});
    for (const c of chiudere) { try { c(); } catch {} }
    srv.kill('SIGTERM'); await sleep(500); try { srv.kill('SIGKILL'); } catch {}
  }
}

// ------------------------------------------------------------------------------------------------ fase 3
function lancia(nome, args, cwd, timeoutMs = 600000){
  const t0 = Date.now();
  const r = spawnSync(process.execPath, args, { cwd, env: ENV_TS, encoding: 'utf8', timeout: timeoutMs, maxBuffer: 64 * 1024 * 1024 });
  const testo = `$ node ${args.map(a => (/\s/.test(a) ? JSON.stringify(a) : a)).join(' ')}\n(cartella ${cwd}; uscita ${r.status}${r.signal ? ' segnale ' + r.signal : ''}; ${((Date.now() - t0) / 1000).toFixed(0)} s)\n\n${r.stdout || ''}\n--- stderr ---\n${r.stderr || ''}${r.error ? '\n--- errore ---\n' + r.error.message : ''}`;
  fs.writeFileSync(path.join(OUT, 'cli', nome + '.txt'), testo);
  log(`${nome}: uscita ${r.status} in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  return r;
}

// come lancia(), ma senza bloccare il ciclo di Node: serve quando lo stesso processo fa anche da server (perf sulla build:
// con spawnSync il server statico resta fermo e Chrome aspetta per sempre la pagina)
function lanciaAsync(nome, args, cwd, timeoutMs = 900000){
  const t0 = Date.now();
  return new Promise(res => {
    const ch = spawn(process.execPath, args, { cwd, env: ENV_TS });
    let out = '', err = ''; ch.stdout.on('data', d => out += d); ch.stderr.on('data', d => err += d);
    const k = setTimeout(() => ch.kill('SIGKILL'), timeoutMs);
    ch.on('close', (code, sig) => { clearTimeout(k);
      fs.writeFileSync(path.join(OUT, 'cli', nome + '.txt'), `$ node ${args.join(' ')}\n(cartella ${cwd}; uscita ${code}${sig ? ' segnale ' + sig : ''}; ${((Date.now() - t0) / 1000).toFixed(0)} s)\n\n${out}\n--- stderr ---\n${err}`);
      log(`${nome}: uscita ${code} in ${((Date.now() - t0) / 1000).toFixed(0)} s`); res(code); });
  });
}

function faseCli(){
  const dirs = fs.readdirSync(path.join(OUT, 'istantanee')).filter(d => fs.existsSync(path.join(OUT, 'istantanee', d, 'index.html')) && d.startsWith(EDIZIONE + '-')).filter(d => ISTANT.some(s => d.includes(`-${s}-`)) && VISTE.some(v => d.endsWith(v.id)));
  for (const d of dirs){
    const cwd = path.join(OUT, 'istantanee', d);
    const [w, h] = d.split('-').pop().split('x').map(Number);
    if (CLI.includes('inspect')) lancia(`inspect-app-${d}`, [path.join(T215, 'scripts/inspect.mjs'), 'index.html', '--app', '--widths', String(w), '--out', path.join(OUT, 'cli', `inspect-${d}`)], cwd);
    if (CLI.includes('consistency')) lancia(`consistency-${d}`, [path.join(T251, 'scripts/consistency.mjs'), 'index.html', '--widths', `${w}x${h}`, '--page', 'gaming', '--category', 'tennis', '--primary', 'Gioca', '--quick', '--no-slow', '--no-gl-fallback', '--no-rhythm', '--out', path.join(OUT, 'cli', `consistency-${d}`)], cwd, 900000);
    if (CLI.includes('shoot')) lancia(`shoot-${d}`, [path.join(T251, 'scripts/shoot.mjs'), '--url', 'index.html', '--w', String(w), '--h', String(h), '--out', path.join(OUT, 'cli', `shoot-${d}`, 'pagina.png'), '--tiles', path.join(OUT, 'cli', `shoot-${d}`, 'tiles')], cwd);
    if (CLI.includes('copylint')) lancia(`copylint-${d}`, [path.join(T251, 'scripts/copy-lint.mjs'), 'index.html', '--kind', 'gaming'], cwd, 60000);
    if (CLI.includes('ritmo')) lancia(`consistency-ritmo-${d}`, [path.join(T251, 'scripts/consistency.mjs'), 'index.html', '--widths', `${w}x${h}`, '--page', 'gaming', '--category', 'tennis', '--primary', 'Gioca', '--no-slow', '--no-gl-fallback', '--out', path.join(OUT, 'cli', `consistency-ritmo-${d}`)], cwd, 1200000);
  }
}

// perf.mjs sulla build di produzione già presente (sola lettura), servita gzip come un hosting statico
async function fasePerf(){
  const DIST = path.join(GAME, 'dist');
  const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.task': 'application/octet-stream', '.tflite': 'application/octet-stream', '.data': 'application/octet-stream' };
  const srv = http.createServer((req, res) => {
    try {
      let f = path.resolve(path.join(DIST, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
      if (!f.startsWith(DIST)) { res.writeHead(403); return res.end(); }
      if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      const type = MIME[path.extname(f).toLowerCase()] || 'application/octet-stream';
      let body = fs.readFileSync(f);
      const h = { 'content-type': type, 'cache-control': 'no-store' };
      if (/text|javascript|json|svg|wasm/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) { body = zlib.gzipSync(body); h['content-encoding'] = 'gzip'; }
      h['content-length'] = body.length; res.writeHead(200, h); res.end(body);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(r => srv.listen(3711, '127.0.0.1', r));
  try {
    const url = `http://127.0.0.1:3711/?edizione=${EDIZIONE}&intro=0`;
    await lanciaAsync(`perf-${EDIZIONE}-dist`, [path.join(T251, 'scripts/perf.mjs'), url, '--w', '1280', '--runs', String(arg('runs', 3)), '--json', path.join(OUT, 'cli', `perf-${EDIZIONE}-dist.json`)], OUT, 900000);
  } finally { srv.close(); }
}

if (!SOLO_CLI) await faseBrowser();
if (CLI.length) faseCli();
if (PERF) await fasePerf();
log('fatto; risultati in', OUT);
