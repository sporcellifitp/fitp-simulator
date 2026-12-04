// Audit per il lancio (docs/audit-lancio) · telefono via internet da casa, con il gioco vero e la pagina vera del telefono.
// Build del gioco (natpf-tennis/dist, edizione generico) servita come un sito statico, pagina del telefono in un secondo
// contesto del browser con i sensori emulati, PeerJS vero attraverso un server di incontro locale (?peer=…).
//   1. pagina di casa (ed=generico): il telefono chiede il canale veloce senza ritrasmissioni (hello.fu), il gioco lo apre
//      (welcome.fu), è pronto sui due lati e NON nasce la seconda connessione di prima;
//   2. pagina di prima (senza ed=generico, cioè senza fu): resta la seconda connessione, come prima;
//   4. (senza PERDITA) pagina del gioco ricaricata: il telefono rientra da solo con la chiave di ripresa;
//   3. misura: flusso dei campioni grezzi dei sensori (rs, numerati, uno per campione sulla strada veloce) per SECONDI
//      secondi, sulle due strade: quanti arrivano, ritardo in più rispetto al più veloce, buco più lungo.
// Con PERDITA=5 (percentuale; serve root e iptables) si scartano a caso i pacchetti UDP sull'interfaccia locale.
//   cd natpf-tennis && npm run build
//   cd tools/e2e && npm ci && CHROMIUM_PATH=/percorso/chrome [PERDITA=5] [SECONDI=20] node natpf-telefono-internet.mjs
// Limiti: stessa macchina (viaggio di rete zero: su una rete vera le attese dei canali con ritrasmissione sono più lunghe),
// sensori emulati, niente scheda video. Non sostituisce un telefono vero su una rete vera.
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { ExpressPeerServer } from 'peer';
import { launch, page, check, summary } from './th.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), DIST = path.resolve(process.env.DIST || path.resolve(here, '../../natpf-tennis/dist'));
if (!fs.existsSync(path.join(DIST, 'index.html'))){ console.log('Manca natpf-tennis/dist: eseguire prima la build'); process.exit(1); }
const PEER_PORT = +(process.env.PEER_PORT || 9127), GAME_PORT = +(process.env.GAME_PORT || 3127);
const LOSS = Math.max(0, Math.min(40, Number(process.env.PERDITA || 0))), SECONDS = Math.max(4, Number(process.env.SECONDI || 12));
const sleep = ms => new Promise(r => setTimeout(r, ms));

const peerApp = express(), peerServer = http.createServer(peerApp);
peerApp.use('/fiw', ExpressPeerServer(peerServer, { path: '/' }));
await new Promise(r => peerServer.listen(PEER_PORT, '127.0.0.1', r));
const site = express(); site.use(express.static(DIST));
const gameServer = await new Promise(r => { const s = site.listen(GAME_PORT, '127.0.0.1', () => r(s)); });

// perdita di pacchetti: regola di iptables sull'interfaccia locale, solo UDP (WebRTC), tolta alla fine in ogni caso
const RULE = ['INPUT', '-i', 'lo', '-p', 'udp', '-m', 'statistic', '--mode', 'random', '--probability', String(LOSS/100), '-j', 'DROP'];
let lossOn = false;
const loss = on => { if (!LOSS || on === lossOn) return; try { execFileSync('iptables', [on ? '-A' : '-D', ...RULE], { stdio: 'ignore' }); lossOn = on; } catch { if (on) console.log('  (iptables non disponibile: prova senza perdita)'); } };
process.on('exit', () => loss(false));

// sensori emulati: 60 campioni al secondo, telefono quasi fermo che ruota piano (niente colpi)
const SENSORI = () => {
  let k = 0;
  setInterval(() => { k++; dispatchEvent(new DeviceMotionEvent('devicemotion', {
    acceleration: { x: 0, y: 0, z: 0 }, accelerationIncludingGravity: { x: 0, y: -9.81, z: 0 },
    rotationRate: { alpha: 8*Math.sin(k/20), beta: 5*Math.cos(k/27), gamma: 0 }, interval: 16 })); }, 16);
};
const pct = (a, q) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q*s.length))]; };

// una prova: gioco nuovo, telefono nuovo. casa: la pagina del telefono con ed=generico (canale veloce) o senza (come prima)
async function prova(B, { casa }){
  const { ctx, p: game } = await page(B, `http://127.0.0.1:${GAME_PORT}/?intro=0&peer=127.0.0.1:${PEER_PORT}`, { w: 1280, h: 720 });
  await game.waitForFunction(() => window.__natpfTennis?.natpfPhone && window.__natpfTennis.natpfUi?.lobby && window.__natpfTennis.player?.model, null, { timeout: 120000 });
  // il disegno con WebGL software ferma la pagina per 1–2 s a fotogramma: si toglie solo il disegno
  await game.evaluate(() => { const e = window.__natpfTennis; e.render = () => {}; e.natpfUi.intro?.skip?.(); e.natpfUi.selectController('phone', { open: false }); });
  await game.waitForFunction(() => __natpfTennis.natpfPhone.link?.L.state === 'waiting' && __natpfTennis.natpfPhone.pairingUrl, null, { timeout: 30000 });
  const qr = await game.evaluate(() => __natpfTennis.natpfPhone.pairingUrl);
  const url = casa ? qr : qr.replace(/([?&])ed=generico(&|(?=#))/, (m, a, b) => (b === '&' ? a : a === '?' ? '?' : ''));
  const { ctx: pctx, p: phone } = await page(B, url, { w: 390, h: 844, mobile: true, init: SENSORI });
  await phone.waitForFunction(() => window.__racchetta?.state.linkState === 'on', null, { timeout: 40000 });
  await phone.click('#enable').catch(() => {});
  // flusso dei campioni grezzi (come la diagnostica): il gioco lo chiede, il telefono lo manda a ogni campione
  await game.evaluate(() => { const P = __natpfTennis.natpfPhone; window.__rs = []; P.link.on('raw', r => window.__rs.push([r.q, r.at, r.t])); P.diagStream = true; P.link.send(P._cfg()); });
  await sleep(3500);                                   // il canale veloce diventa pronto (o, senza, scatta la seconda connessione)
  const stato = await game.evaluate(() => { const s = __natpfTennis.natpfPhone.link.stats(); return { veloce: s.veloce || null, rates: Object.fromEntries(Object.entries(s.rates).map(([k, r]) => [k, Math.round(r.hz)])) }; });
  loss(true);
  await game.evaluate(() => { window.__rs.length = 0; });
  await sleep(SECONDS*1000);
  const rs = await game.evaluate(() => window.__rs);
  loss(false);
  const fine = await game.evaluate(() => { const P = __natpfTennis.natpfPhone, s = P.link.stats(); return { connected: !!P.connected, veloce: s.veloce || null }; });
  await pctx.close(); await ctx.close();
  // misura: ritardo in più rispetto al campione arrivato più in fretta (gli orologi delle due pagine non sono allineati)
  const seq = rs.map(r => r[0]).filter(Number.isInteger), d = rs.map(r => r[1] - r[2]), base = Math.min(...d), extra = d.map(v => v - base);
  const gaps = rs.slice(1).map((r, i) => r[1] - rs[i][1]);
  let disorder = 0; for (let i = 1; i < seq.length; i++) if (seq[i] < seq[i - 1]) disorder++;
  const span = seq.length ? Math.max(...seq) - Math.min(...seq) + 1 : 0;
  return { stato, fine, n: rs.length, arrivati: span ? Math.round(1000*new Set(seq).size/span)/10 : 0, p50: Math.round(pct(extra, .5)), p95: Math.round(pct(extra, .95)), max: Math.round(Math.max(...extra)), buco: Math.round(Math.max(...gaps)), disorder };
}
const riga = (nome, r) => `  ${nome.padEnd(34)} campioni ${String(r.n).padStart(5)} · arrivati ${String(r.arrivati).padStart(5)}% · ritardo in più: mediana ${r.p50} ms, 95° ${r.p95} ms, massimo ${r.max} ms · buco più lungo ${r.buco} ms · fuori ordine ${r.disorder}`;

// 4. pagina del gioco ricaricata (F5, programma che riparte): il telefono rientra da solo, senza QR
async function ricarica(B){
  const { ctx, p: game } = await page(B, `http://127.0.0.1:${GAME_PORT}/?intro=0&peer=127.0.0.1:${PEER_PORT}`, { w: 1280, h: 720 });
  const avvia = async () => {
    await game.waitForFunction(() => window.__natpfTennis?.natpfPhone && window.__natpfTennis.natpfUi?.lobby && window.__natpfTennis.player?.model, null, { timeout: 120000 });
    await game.evaluate(() => { const e = window.__natpfTennis; e.render = () => {}; e.natpfUi.intro?.skip?.(); e.natpfUi.selectController('phone', { open: false }); });
  };
  await avvia();
  await game.waitForFunction(() => __natpfTennis.natpfPhone.link?.L.state === 'waiting' && __natpfTennis.natpfPhone.pairingUrl, null, { timeout: 30000 });
  const { ctx: pctx, p: phone } = await page(B, await game.evaluate(() => __natpfTennis.natpfPhone.pairingUrl), { w: 390, h: 844, mobile: true, init: SENSORI });
  await phone.waitForFunction(() => window.__racchetta?.state.linkState === 'on', null, { timeout: 40000 });
  await phone.click('#enable').catch(() => {});
  await game.waitForFunction(() => __natpfTennis.natpfPhone.connected, null, { timeout: 20000 });
  const prima = await game.evaluate(() => __natpfTennis.natpfPhone.link.session);
  const t0 = Date.now();
  await game.reload({ waitUntil: 'domcontentloaded' });
  await avvia();
  const tornato = await game.waitForFunction(() => __natpfTennis.natpfPhone.connected, null, { timeout: 60000 }).then(() => true, () => false);
  const ms = Date.now() - t0;
  const dopo = await game.evaluate(() => ({ session: __natpfTennis.natpfPhone.link.session, veloce: __natpfTennis.natpfPhone.link.stats().veloce || null, phone: __natpfTennis.natpfPhone.state?.phone }));
  await sleep(1500);
  const tel = await phone.evaluate(() => ({ link: __racchetta.state.linkState, sensor: __racchetta.state.sensor, testo: document.body.innerText.slice(0, 200) }));
  await pctx.close(); await ctx.close();
  return { prima, dopo, tornato, ms, tel };
}

const B = await launch();
try {
  if (!LOSS){
    const r = await ricarica(B);
    check('4. pagina del gioco ricaricata: stesso indirizzo e il telefono rientra da solo, senza inquadrare di nuovo il QR', r.tornato && r.dopo.session === r.prima && r.tel.link === 'on', `${Math.round(r.ms/1000)} s dal ricaricamento (compreso il caricamento del gioco) · telefono ${JSON.stringify(r.tel.link)}, sensori ${r.tel.sensor}`);
    check('   dopo il rientro il canale veloce è di nuovo pronto', r.dopo.veloce?.ready === true, JSON.stringify(r.dopo.veloce));
  }
  const nuova = await prova(B, { casa: true });
  check('1. pagina di casa: canale veloce pronto sul gioco (hello.fu → welcome.fu con PeerJS vero)', nuova.stato.veloce?.ready === true, JSON.stringify(nuova.stato));
  check('   i campioni dei sensori passano dal canale veloce (ricevuti lì)', (nuova.fine.veloce?.received || 0) > nuova.n*.8, `ricevuti sul canale veloce ${nuova.fine.veloce?.received}, campioni ${nuova.n}`);
  check('   telefono ancora collegato alla fine', nuova.fine.connected);
  const prima = await prova(B, { casa: false });
  check('2. pagina di prima (senza ed=generico): nessun canale veloce, il flusso arriva lo stesso', !prima.stato.veloce && prima.n > SECONDS*20, JSON.stringify(prima.stato));
  console.log(`\n  ${SECONDS} s di campioni dei sensori a 60 al secondo, ${LOSS ? `perdita del ${LOSS}% dei pacchetti` : 'senza perdita'}`);
  console.log(riga('canale veloce nuovo (casa)', nuova));
  console.log(riga('strada di prima (ritrasmette)', prima));
  console.log('');
  if (!LOSS) check('3. senza perdita il canale nuovo porta (quasi) tutto (≥ 97%)', nuova.arrivati >= 97, `${nuova.arrivati}%`);
  else {
    check(`3. con il ${LOSS}% di perdita il canale nuovo perde solo i pacchetti persi (arrivati ≥ ${100 - 2.5*LOSS}%)`, nuova.arrivati >= 100 - 2.5*LOSS, `${nuova.arrivati}%`);
    check('   e non resta indietro: ritardo massimo in più non peggiore della strada di prima', nuova.max <= prima.max + 5, `nuovo ${nuova.max} ms, prima ${prima.max} ms`);
  }
} finally {
  loss(false);
  await B.close().catch(() => {});
  peerServer.close(); gameServer.close();
}
summary();
process.exit(process.exitCode || 0);
