// B85.12 · prova del Campo base collegato (stile B): scelte che cambiano la lobby, Allenamento e ritorno, Gioca che avvia
// la partita (mouse), fine e ritorno al Campo base. Uso: node campo-base-flusso.mjs <uscita> [edizione]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/playwright/')('/opt/node22/lib/node_modules/playwright');
const [OUT, ED = 'generico'] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const GAME = '/home/user/foro-italico-world/natpf-tennis', PORT = 3803;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ok = u => new Promise(r => http.get(u, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false)));
const vite = spawn(process.execPath, [GAME + '/node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env: { ...process.env, DISABLE_HMR: 'true' }, stdio: 'ignore' });
const out = { check: [] }; const check = (n, v, d = '') => out.check.push(`${v ? 'OK' : 'NO'} ${n} ${d}`);
try {
let su = false; for (let i = 0; i < 120 && !su; i++){ su = await ok(`http://127.0.0.1:${PORT}/`); if (!su) await sleep(500); }
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => { try { Element.prototype.requestFullscreen = function(){ return Promise.resolve(); }; } catch {} });
const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
await p.goto(`http://127.0.0.1:${PORT}/?intro=0&edizione=${ED}&menu=nuovo`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__natpfTennis?.natpfCampoBase && window.__natpfTennis.player?.natpfLimbs, null, { timeout: 240000 });
await p.evaluate(() => { const ui = __natpfTennis.natpfUi; ui.onboarding?.close?.(); document.getElementById('natpf-onboarding')?.classList.add('hidden'); ui.events.nickname = 'Ada'; });
await p.waitForTimeout(1500);
const vis = () => p.evaluate(() => { const el = document.getElementById('natpf-campo-base'); return !!el && !el.classList.contains('cb-via') && getComputedStyle(el).display !== 'none'; });
check('Campo base al posto del menu', await vis());
check('menu di oggi nascosto', await p.evaluate(() => document.getElementById('title-modal')?.classList.contains('cb-nascosto')));
await p.click('[data-cb-durata="3"]'); await p.waitForTimeout(300);
check('durata → lobby', await p.evaluate(() => document.querySelector('#match-length-group .selected')?.dataset.games === '3'));
await p.click('[data-cb-velocita="lenta"]'); await p.waitForTimeout(300);
check('velocità lenta → Bambino', await p.evaluate(() => __natpfTennis.hud?.selectedDifficulty === 'bambini'), await p.evaluate(() => __natpfTennis.hud?.selectedDifficulty));
await p.click('[data-cb-modo="due"]'); await p.waitForTimeout(400);
check('modalità In due qui → split', await p.evaluate(() => __natpfTennis.natpfUi.lobby.mode === 'split'));
check('velocità spenta con due persone', await p.evaluate(() => document.querySelector('[data-cb-riga="velocita"]').classList.contains('cb-spenta')));
await p.screenshot({ path: OUT + '/due-qui.jpg', type: 'jpeg', quality: 85 });
await p.click('[data-cb-modo="solo"]'); await p.waitForTimeout(400);
await p.click('[data-cb-pers="gamer"]'); await p.waitForTimeout(600);
check('personaggio Gamer in scena', await p.evaluate(() => __natpfTennis.player.natpfPersona3d === 'gamer'));
await p.click('[data-cb-minigiochi]'); await p.waitForTimeout(600);
check('Minigiochi: pagina di oggi, Campo base via', !(await vis()) && await p.evaluate(() => __natpfTennis.natpfUi.lobby.step === 'challenges'));
await p.evaluate(() => __natpfTennis.natpfUi.lobby.go('menu')); await p.waitForTimeout(700);
check('ritorno al menu: Campo base di nuovo', await vis());
// mouse e tastiera, poi Gioca
await p.evaluate(() => __natpfTennis.natpfUi.selectController('mouse', { open: false })); await p.waitForTimeout(500);
check('Senza telefono: niente attesa del telefono', await p.evaluate(() => !document.querySelector('[data-cb-gioca]').classList.contains('cb-attesa')));
await p.screenshot({ path: OUT + '/campo-base.jpg', type: 'jpeg', quality: 85 });
await p.click('[data-cb-gioca]'); await p.waitForTimeout(6000);
const inPartita = await p.evaluate(() => { const E = __natpfTennis; return { lobby: E.natpfUi.lobby.visible, fase: E.phase, p3d: E.player.natpfPersona3d, gioco: E.gameStarted ?? null }; });
check('Gioca avvia la partita', !inPartita.lobby && !(await vis()), JSON.stringify(inPartita));
await p.screenshot({ path: OUT + '/partita.jpg', type: 'jpeg', quality: 85 });
out.errori = err; console.log(JSON.stringify(out, null, 1));
await b.close();
} finally { vite.kill(); }
