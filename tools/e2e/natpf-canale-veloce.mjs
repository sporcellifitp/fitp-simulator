// Canale veloce via internet (site/js/tennis/fast-channel.js) con due sessioni vere del browser e PeerJS.
// Due pagine si collegano come telefono e computer (server di segnalazione locale), poi per qualche secondo una manda
// all'altra lo stesso flusso numerato a 60 messaggi al secondo su tre strade insieme:
//   A · canale di PeerJS ordinato e affidabile (reliable: true): quello dei comandi e, fino a oggi, dei sensori «sm»;
//   B · canale di PeerJS «non affidabile» (reliable: false): non ordinato ma con le ritrasmissioni (il «fast-…» di oggi);
//   C · canale veloce nuovo: non ordinato e senza ritrasmissioni.
// Per ogni strada: quanti arrivati, ritardo (mediana, 95°, massimo) e buco più lungo tra due arrivi.
// Con PERDITA=5 (percentuale, serve root e iptables) si scartano a caso i pacchetti UDP sull'interfaccia locale: è la
// rete di casa che perde. Senza, la prova controlla solo che il canale si apra e che i messaggi arrivino.
//   cd tools/e2e && npm ci && CHROMIUM_PATH=/percorso/chrome [PERDITA=5] node natpf-canale-veloce.mjs
// Limiti: stessa macchina (nessun ritardo di rete: i ritardi misurati sono solo quelli delle ritrasmissioni), Chromium
// soltanto. Non sostituisce la prova con un telefono vero su una rete vera.
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { ExpressPeerServer } from 'peer';
import { launch, check, summary } from './th.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), SITE = path.resolve(here, '../../site');
const PEER_PORT = +(process.env.PEER_PORT || 9127), PAGE_PORT = +(process.env.PAGE_PORT || 3127);
const LOSS = Math.max(0, Math.min(40, Number(process.env.PERDITA || 0)));
const SECONDS = +(process.env.SECONDI || 12), HZ = 60;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const peerApp = express(), peerServer = http.createServer(peerApp);
peerApp.use('/fiw', ExpressPeerServer(peerServer, { path: '/' }));
await new Promise(r => peerServer.listen(PEER_PORT, '127.0.0.1', r));
const app = express();
app.get('/banco.html', (req, res) => res.type('html').send('<!doctype html><meta charset="utf-8"><title>banco</title><script src="/js/vendor/peerjs.min.js"></script><body>banco'));
app.use(express.static(SITE));
const pageServer = await new Promise(r => { const s = app.listen(PAGE_PORT, '127.0.0.1', () => r(s)); });

// perdita di pacchetti: regola di iptables sull'interfaccia locale, solo UDP (WebRTC), tolta alla fine in ogni caso
const RULE = ['INPUT', '-i', 'lo', '-p', 'udp', '-m', 'statistic', '--mode', 'random', '--probability', String(LOSS / 100), '-j', 'DROP'];
let lossOn = false;
const setLoss = on => {
  if (!LOSS || on === lossOn) return lossOn;
  try { execFileSync('iptables', [on ? '-A' : '-D', ...RULE], { stdio: 'ignore' }); lossOn = on; } catch { if (on) console.log('  (iptables non disponibile: prova senza perdita)'); }
  return lossOn;
};
const stop = () => { setLoss(false); peerServer.close(); pageServer.close(); };
process.on('SIGINT', () => { stop(); process.exit(1); });

const browser = await launch();
let fatal = null;
try {
  const peerOpts = { host: '127.0.0.1', port: PEER_PORT, path: '/fiw', secure: false, debug: 0 };
  const open = async () => { const ctx = await browser.newContext(); const p = await ctx.newPage(); await p.goto(`http://127.0.0.1:${PAGE_PORT}/banco.html`); return p; };
  const pc = await open(), phone = await open();
  if (process.env.DEBUG_BANCO) for (const [n, p] of [['pc', pc], ['tel', phone]]){ p.on('console', m => console.log(n + ':', m.text())); p.on('pageerror', e => console.log(n + ' errore:', e.message)); }

  // «computer»: aspetta le connessioni, conta gli arrivi per strada
  await pc.evaluate(async opts => {
    const { openFastChannel } = await import('/js/tennis/fast-channel.js');
    const B = window.banco = { got: { A: [], B: [], C: [] }, fast: null, ready: false, conns: 0 };
    const note = (k, d) => { if (d && d.t === 'n') B.got[k].push([d.i, Date.now() - d.at, performance.now()]); };
    const peer = B.peer = new Peer('banco-pc', opts);
    await new Promise((res, rej) => { peer.on('open', res); peer.on('error', rej); });
    peer.on('connection', c => {
      B.conns++;
      const k = c.label === 'principale' ? 'A' : 'B';
      c.on('data', d => note(k, d));
      if (k === 'A') c.on('open', () => { B.fast = openFastChannel(c.peerConnection, { onText: d => note('C', d), onReady: () => { B.ready = true; } }); });
    });
  }, peerOpts);

  // «telefono»: due connessioni PeerJS (come oggi) e il canale veloce sulla prima
  await phone.evaluate(async opts => {
    const { openFastChannel } = await import('/js/tennis/fast-channel.js');
    const B = window.banco = { fast: null, ready: false, sent: 0 };
    const peer = B.peer = new Peer(undefined, opts);
    await new Promise((res, rej) => { peer.on('open', res); peer.on('error', rej); });
    const main = B.main = peer.connect('banco-pc', { reliable: true, serialization: 'json', label: 'principale' });
    await new Promise((res, rej) => { main.on('open', res); main.on('error', rej); setTimeout(() => rej(new Error('canale principale non aperto')), 15000); });
    B.fast = openFastChannel(main.peerConnection, { onReady: () => { B.ready = true; } });
    const side = B.side = peer.connect('banco-pc', { reliable: false, serialization: 'json', label: 'fast-banco' });
    await new Promise((res, rej) => { side.on('open', res); side.on('error', rej); setTimeout(() => rej(new Error('canale secondario non aperto')), 15000); });
  }, peerOpts);

  // il canale veloce diventa pronto sui due lati senza che nessuno lo annunci
  let ready = false;
  for (let i = 0; i < 40 && !ready; i++){ await sleep(250); ready = await pc.evaluate(() => window.banco.ready) && await phone.evaluate(() => window.banco.ready); }
  if (process.env.DEBUG_BANCO) console.log('pronto:', await pc.evaluate(() => ({ ready: window.banco.ready, s: window.banco.fast?.stats, st: window.banco.fast?.channel.readyState })), await phone.evaluate(() => ({ ready: window.banco.ready, s: window.banco.fast?.stats, st: window.banco.fast?.channel.readyState })));
  check('il canale veloce è pronto sui due lati (creato da ognuno per conto suo, senza rinegoziare)', ready);
  check('PeerJS non ha preso il canale veloce per una sua connessione (due connessioni, non tre)', await pc.evaluate(() => window.banco.conns) === 2);
  const info = await phone.evaluate(() => { const c = window.banco.fast.channel; return { ordered: c.ordered, maxRetransmits: c.maxRetransmits, negotiated: c.negotiated, id: c.id }; });
  check(`canale non ordinato, senza ritrasmissioni, negoziato (${JSON.stringify(info)})`, info.ordered === false && info.maxRetransmits === 0 && info.negotiated === true);

  // flusso numerato sulle tre strade
  const on = setLoss(true);
  const total = await phone.evaluate(async ({ seconds, hz }) => {
    const B = window.banco, n = seconds * hz;
    await new Promise(done => {
      let i = 0;
      const t = setInterval(() => {
        const m = { t: 'n', i, at: Date.now(), pad: 'x'.repeat(60) };
        try { B.main.send(m); } catch {}
        try { B.side.send(m); } catch {}
        B.fast.send(m);
        if (++i >= n){ clearInterval(t); done(); }
      }, 1000 / hz);
    });
    return n;
  }, { seconds: SECONDS, hz: HZ });
  await sleep(1500);     // le ritrasmissioni in coda arrivano
  setLoss(false);
  await sleep(500);

  const got = await pc.evaluate(() => window.banco.got);
  const q = (a, p) => a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : null;
  const stat = rows => {
    const lat = rows.map(r => r[1]).sort((a, b) => a - b), at = rows.map(r => r[2]).sort((a, b) => a - b);
    let gap = 0; for (let i = 1; i < at.length; i++) gap = Math.max(gap, at[i] - at[i - 1]);
    let late = 0, top = -1; for (const r of rows){ if (r[0] < top) late++; else top = r[0]; }
    return { arrivati: rows.length, pct: Math.round(rows.length * 1000 / total) / 10, mediana: q(lat, .5), p95: q(lat, .95), max: lat[lat.length - 1] ?? null, buco: Math.round(gap), fuoriOrdine: late };
  };
  const S = { A: stat(got.A), B: stat(got.B), C: stat(got.C) };
  const NAMES = { A: 'A · PeerJS ordinato e affidabile ', B: 'B · PeerJS «fast» (ritrasmette)    ', C: 'C · canale veloce (senza ritrasm.) ' };
  console.log(`\n  ${total} messaggi a ${HZ} al secondo${on ? `, perdita ${LOSS}% dei pacchetti UDP` : ', senza perdita'}`);
  for (const k of ['A', 'B', 'C']) console.log(`  ${NAMES[k]} arrivati ${String(S[k].pct).padStart(5)}% · ritardo mediana ${S[k].mediana} ms, 95° ${S[k].p95} ms, massimo ${S[k].max} ms · buco più lungo ${S[k].buco} ms · fuori ordine ${S[k].fuoriOrdine}`);
  console.log('');

  check('strada A: arrivano tutti (affidabile)', S.A.arrivati === total);
  if (!on){
    check('senza perdita il canale veloce porta (quasi) tutto (≥ 99%)', S.C.pct >= 99);
    check('senza perdita il canale veloce non è più lento del canale affidabile (95° entro 10 ms)', S.C.p95 <= S.A.p95 + 10);
  } else {
    check(`con la perdita il canale veloce perde circa quei pacchetti e nient'altro (arrivati ${S.C.pct}%, attesi ≥ ${100 - 3 * LOSS}%)`, S.C.pct >= 100 - 3 * LOSS && S.C.pct < 100);
    check(`con la perdita il canale veloce non aspetta nessuno: ritardo massimo ${S.C.max} ms (≤ 60), sul canale affidabile ${S.A.max} ms`, S.C.max <= 60);
    check(`sul canale affidabile un pacchetto perso ferma quelli dopo: ritardo al 95° ${S.A.p95} ms contro ${S.C.p95} ms`, S.A.p95 > S.C.p95);
  }
  fs.mkdirSync(path.resolve(here, 'dati'), { recursive: true });
  if (process.env.SALVA) fs.writeFileSync(path.resolve(here, 'dati', `canale-veloce-perdita-${on ? LOSS : 0}.json`), JSON.stringify({ total, hz: HZ, perdita: on ? LOSS : 0, strade: S }, null, 2) + '\n');
} catch (e){ fatal = e; console.error(e); }
finally { stop(); await browser.close(); }
if (fatal) process.exit(1);
summary();
process.exit(process.exitCode || 0);
