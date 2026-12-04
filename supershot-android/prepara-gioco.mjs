#!/usr/bin/env node
// Super Shot per Android (B98 TV.2): mette il gioco dentro l'app. Copia la build generica del gioco (natpf-tennis/dist,
// fatta con `VITE_SS_MENU=stadio npm run build`) in app/src/main/assets/, che l'app serve all'indirizzo
// https://appassets.androidplatform.net/ (Risorse.java). Si ferma se la build non c'è o non è Super Shot (edizione
// generica): la fiera non va mai dentro questa app.
//
//   node prepara-gioco.mjs [--dist=<cartella della build>]
import { cpSync, existsSync, readFileSync, rmSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const arg = process.argv.find(a => a.startsWith('--dist='));
const DIST = resolve(arg ? arg.slice(7) : join(QUI, '../natpf-tennis/dist'));
const ASSETS = join(QUI, 'app/src/main/assets');

if (!existsSync(join(DIST, 'index.html'))) throw new Error(`build del gioco non trovata in ${DIST}: cd natpf-tennis && VITE_SS_MENU=stadio npm run build`);
let ed = null;
try { ed = JSON.parse(readFileSync(join(DIST, 'edizione.json'), 'utf8')); } catch {}
if (ed?.edizione !== 'generico') throw new Error(`la build in ${DIST} è l'edizione «${ed?.edizione ?? '?'}»: serve quella di Super Shot (generico)`);
if (!existsSync(join(DIST, 'natpf/js/tennis/app-transport.js'))) throw new Error('la build non ha il ponte dell\'app (natpf/js/tennis/app-transport.js): rifarla');

rmSync(ASSETS, { recursive: true, force: true });
mkdirSync(ASSETS, { recursive: true });
cpSync(DIST, ASSETS, { recursive: true });

const conta = d => readdirSync(d).reduce((n, f) => { const p = join(d, f), s = statSync(p); return s.isDirectory() ? { f: n.f + conta(p).f, b: n.b + conta(p).b } : { f: n.f + 1, b: n.b + s.size }; }, { f: 0, b: 0 });
const { f, b } = conta(ASSETS);
console.log(`gioco nell'app: ${f} file, ${(b/1e6).toFixed(1)} MB in ${ASSETS}`);
