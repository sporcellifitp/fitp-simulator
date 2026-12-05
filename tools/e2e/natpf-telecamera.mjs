// Super Shot · telefono come telecamera, con il gioco vero (build di natpf-tennis/dist, edizione generica) e la pagina
// vera del telefono (dist/natpf/tennis/telecamera.html) in un secondo contesto del browser. PeerJS vero (dati e video)
// attraverso un server di incontro locale (?peer=…, percorso /fiw). La «fotocamera» del telefono è quella finta di
// Chromium (--use-fake-device-for-media-stream: un'immagine sintetica che si muove, senza persone né mani).
//   1. nel menu di Super Shot «Gioca a mano libera: telefono come telecamera» porta al pannello con il QR della pagina
//      della telecamera (sessione «racchetta-cam-…»);
//   2. la pagina del telefono dal QR si collega, apre la fotocamera e chiama il gioco;
//   3. il gioco riceve il video e la catena della webcam gira su quello: fotogrammi contati (registro «ritmo», richiami
//      dei fotogrammi), modello delle mani acceso e inferenze; la riga di stato dice «Video in arrivo»;
//   4. la pagina del gioco non apre MAI la sua camera (getUserMedia contato: zero), nemmeno dopo la richiamata, il cambio
//      di fotocamera, il telefono che si ricarica (rientra da solo con la chiave di ripresa);
//   5. telefono chiuso: il gioco lo dice e aspetta il telefono, sempre senza aprire la sua camera.
// Il riconoscimento dei colpi sul video finto NON si prova (nessuna mano nell'immagine): qui si prova che il video arriva
// e che la catena di sempre lo elabora. Non sostituisce un telefono vero su una rete vera (stessa macchina, niente TURN).
//   cd natpf-tennis && npm run build
//   cd tools/e2e && npm ci && CHROMIUM_PATH=/percorso/chrome node natpf-telecamera.mjs
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { ExpressPeerServer } from 'peer';
import { chromium } from 'playwright-core';
import { page, check, summary } from './th.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), DIST = path.resolve(process.env.DIST || path.resolve(here, '../../natpf-tennis/dist'));
if (!fs.existsSync(path.join(DIST, 'index.html'))){ console.log('Manca natpf-tennis/dist: eseguire prima la build'); process.exit(1); }
if (!fs.existsSync(path.join(DIST, 'natpf/tennis/telecamera.html'))){ console.log('Manca dist/natpf/tennis/telecamera.html: rifare la build'); process.exit(1); }
const PEER_PORT = +(process.env.PEER_PORT || 9131), GAME_PORT = +(process.env.GAME_PORT || 3131);
const sleep = ms => new Promise(r => setTimeout(r, ms));

const peerApp = express(), peerServer = http.createServer(peerApp);
peerApp.use('/fiw', ExpressPeerServer(peerServer, { path: '/' }));
await new Promise(r => peerServer.listen(PEER_PORT, '127.0.0.1', r));
const site = express(); site.use(express.static(DIST));
const gameServer = await new Promise(r => { const s = site.listen(GAME_PORT, '127.0.0.1', () => r(s)); });

// stessi argomenti di th.launch, più la fotocamera finta di Chromium (permesso già dato; 15 fotogrammi al secondo
// invece di 30 perché codifica, decodifica e modello delle mani girano tutti sulla stessa CPU)
const B = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--allow-loopback-in-peer-connection', '--disable-features=WebRtcHideLocalIpsWithMdns', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--use-fake-device-for-media-stream=fps=15', '--use-fake-ui-for-media-stream'] });
// (menu=nuovo: con il browser guidato Super Shot non parte da solo, natpf_super_shot.superShotDaIndirizzo)
// pagina del gioco: ogni richiesta della camera del computer contata (deve restare zero)
const CONTA_CAMERA = () => {
  window.__gum = [];
  const md = navigator.mediaDevices, orig = md?.getUserMedia?.bind(md);
  if (orig) md.getUserMedia = c => { window.__gum.push(JSON.stringify(c)); return orig(c); };
};
// tracce brevi del gioco (collegamento, video, richiamate) e del telefono, stampate quando una prova non passa
const tracce = async (game, phone) => JSON.stringify({ gioco: await game.evaluate(() => __natpfTennis.natpfUi.telecamera.trace.slice(-12)).catch(() => null),
  telefono: phone ? await phone.evaluate(() => window.__telecamera?.trace?.slice(-12)).catch(() => null) : null });
const conTracce = async (ok, det, game, phone) => ok ? det : `${det} · tracce ${await tracce(game, phone)}`;
const stato = game => game.evaluate(() => {
  const E = __natpfTennis, mc = E.motionController, tc = E.natpfUi.telecamera, v = mc.videoElem;
  return { link: tc?.link.L.state, video: tc?.link.L.video, stream: !!tc?.link.stream, attiva: !!mc.webcamActive, remota: !!mc.webcamRemote, sorgente: mc.cameraSource || null,
    w: v?.videoWidth || 0, h: v?.videoHeight || 0, mani: !!mc.mpHands, testo: tc?.stato().testo, telefono: tc?.link.L.phone, gum: window.__gum.length, stallo: mc.remoteStall?.why || null };
});

try {
  const { ctx, p: game, errs } = await page(B, `http://127.0.0.1:${GAME_PORT}/?intro=0&menu=nuovo&peer=127.0.0.1:${PEER_PORT}`, { w: 1280, h: 720, init: CONTA_CAMERA });
  await game.waitForFunction(() => window.__natpfTennis?.natpfUi?.lobby && window.__natpfTennis.motionController && window.__natpfTennis.natpfUi.superShot, null, { timeout: 180000 });
  const edizione = await game.evaluate(() => { const e = window.__natpfTennis; e.render = () => {}; e.natpfUi.intro?.skip?.(); return document.documentElement.dataset.edizione || null; });
  // registro della webcam (camera, ritmo, riaperture), come natpf-webcam-pipeline.mjs
  await game.evaluate(() => { const mc = __natpfTennis.motionController; window.__wc = []; const prev = mc.onTrack; mc.onTrack = d => { prev?.(d); if (d.kind !== 'frame') __wc.push({ ...d, at: performance.now() }); }; });
  check('gioco generico con il telefono come telecamera offerto', await game.evaluate(() => !!__natpfTennis.natpfUi.telecamera), `edizione ${edizione}`);

  // 1. menu di Super Shot: «Pronti a giocare», racchetta non collegata → «Gioca a mano libera: telefono come telecamera»
  await game.evaluate(() => { const ui = __natpfTennis.natpfUi; ui.selectController('phone', { open: false }); ui.superShot.vai('giocatore'); ui.superShot.vai('pronti'); });
  const bottone = await game.waitForSelector('[data-ss-telecamera]', { timeout: 20000 }).then(() => true, () => false);
  check('1. sotto il QR della racchetta: «Gioca a mano libera: telefono come telecamera»', bottone);
  if (bottone) await game.click('[data-ss-telecamera]'); else await game.evaluate(() => __natpfTennis.natpfUi.telecamera.usaTelefono());
  await game.waitForFunction(() => __natpfTennis.natpfUi.telecamera.link.L.state === 'waiting' && __natpfTennis.natpfUi.telecamera.pairingUrl, null, { timeout: 30000 });
  await game.waitForFunction(() => document.querySelector('[data-ss-racc-corpo] [data-natpf-tc-qr] svg'), null, { timeout: 15000 }).catch(() => {});
  const pannello = await game.evaluate(() => {
    const ui = __natpfTennis.natpfUi, box = document.querySelector('[data-ss-racc-corpo] [data-natpf-tc-qr]');
    return { controller: ui.controller, url: ui.telecamera.pairingUrl, qr: box?.dataset.url || null, svg: !!box?.querySelector('svg'), stato: document.querySelector('[data-ss-racc-corpo] [data-natpf-tc-stato]')?.textContent || '', pillola: document.querySelector('[data-ss-racchetta-testo]')?.textContent || '' };
  });
  check('   pannello: QR della pagina della telecamera (sessione a sé) e «In attesa del telefono»',
    pannello.controller === 'webcam' && pannello.svg && pannello.qr === pannello.url && /\/natpf\/tennis\/telecamera\.html\?[^#]*#s=racchetta-cam-[a-z0-9]{26}&k=/.test(pannello.url) && /^In attesa del telefono/.test(pannello.stato),
    JSON.stringify({ ...pannello, url: pannello.url?.replace(/#.*/, '#…'), qr: !!pannello.qr }));
  check('   pillola in alto: «Telefono come telecamera»', pannello.pillola === 'Telefono come telecamera', pannello.pillola);

  // 2. pagina del telefono dal QR (contesto a sé, come un altro dispositivo)
  const { ctx: pctx, p: phone, errs: perrs } = await page(B, pannello.url, { w: 844, h: 390, mobile: true });
  const collegato = await phone.waitForFunction(() => { const s = window.__telecamera?.state; return s && s.linkState === 'on' && s.cam === 'on' && s.calling; }, null, { timeout: 60000 }).then(() => true, () => false);
  const tel = await phone.evaluate(() => ({ ...window.__telecamera?.state, big: document.getElementById('big')?.textContent, url: location.href.includes('#') }));
  check('2. pagina del telefono: collegata, fotocamera accesa (dietro), chiamata al gioco', collegato && tel.facing === 'environment' && tel.url === false, JSON.stringify(tel));

  // 3. il video arriva e la catena della webcam gira su quello (righe di stato viste, una ogni 250 ms)
  await game.evaluate(() => { window.__testi = new Set(); setInterval(() => { try { __testi.add(__natpfTennis.natpfUi.telecamera.stato().testo); } catch {} }, 250); });
  const arrivato = await game.waitForFunction(() => { const mc = __natpfTennis.motionController; return mc.webcamActive && mc.webcamRemote && mc.videoElem?.videoWidth > 0; }, null, { timeout: 60000 }).then(() => true, () => false);
  await game.waitForFunction(() => __natpfTennis.motionController.mpHands, null, { timeout: 60000 }).catch(() => {});
  // (su una macchina di prova carica il gioco può restare fermo vari secondi mentre carica il modello delle mani: il
  // telefono allora si ricollega da solo. Si aspetta, entro 90 s, il collegamento su, «Video in arrivo» e tre secondi
  // di fila con fotogrammi nel registro «ritmo»)
  await game.waitForFunction(() => {
    const tc = __natpfTennis.natpfUi.telecamera, r = __wc.filter(d => d.kind === 'ritmo').slice(-3);
    return tc.link.L.state === 'connected' && /^Video in arrivo/.test(tc.stato().testo || '') && r.length === 3 && r.every(x => x.fps > 0);
  }, null, { timeout: 90000, polling: 500 }).catch(() => {});
  let s = await stato(game);
  const rit = await game.evaluate(() => __wc.filter(d => d.kind === 'ritmo'));
  const live = rit.filter(r => r.fps > 0), inf = rit.filter(r => r.inferenze > 0);
  const cam = await game.evaluate(() => __wc.find(d => d.kind === 'camera') || null);
  check('3. il gioco riceve il video del telefono (webcam accesa sulla sorgente «telefono»)', arrivato && s.remota && s.attiva && s.sorgente === 'telefono' && s.w > 0, JSON.stringify(s));
  check('   fotogrammi contati dalla catena di sempre (registro «ritmo», richiami dei fotogrammi)', live.length >= 3 && cam?.richiamiFotogrammi === true && cam?.sorgente === 'telefono', JSON.stringify({ ritmo: rit.slice(-4).map(r => ({ fps: r.fps, inf: r.inferenze, liv: r.livello })), camera: cam && { sorgente: cam.sorgente, richiami: cam.richiamiFotogrammi } }));
  check('   modello delle mani acceso e inferenze sul video del telefono', s.mani && inf.length >= 2, `inferenze in ${inf.length} secondi su ${rit.length}`);
  // (con la macchina di prova carica i fotogrammi arrivano a raffiche: la riga può passare anche da «Video fermo»)
  const testi = await game.evaluate(() => [...__testi]), okTesto = testi.some(t => /^Video in arrivo/.test(t || ''));
  check('   riga di stato: «Video in arrivo» mentre arrivano i fotogrammi', okTesto, await conTracce(okTesto, JSON.stringify({ viste: testi, adesso: s.testo }), game, phone));
  const okTel = s.telefono?.cam === 'on' && s.telefono?.facing === 'environment' && s.telefono?.w > 0;
  check('   stato del telefono letto dal gioco (fotocamera, lato, misure)', okTel, await conTracce(okTel, JSON.stringify(s.telefono), game, phone));
  check('4. la pagina del gioco non ha mai aperto la sua camera', s.gum === 0, `getUserMedia sul gioco: ${s.gum}`);
  const anteprima = await game.evaluate(() => { const v = document.querySelector('[data-ss-racc-corpo] [data-natpf-tc-video]'); return !!v && v.srcObject === __natpfTennis.natpfUi.telecamera.link.stream; });
  check('   anteprima del video del telefono nel pannello', anteprima);

  // richiamata (come quando il gioco vede il video fermo): stream nuovo, stessa catena, niente camera del computer
  // (lo stream ricevuto ha lo stesso id di quello mandato dal telefono, anche in una chiamata nuova: si confronta l'oggetto)
  await game.evaluate(() => { window.__prima = __natpfTennis.motionController.webcamStream; __natpfTennis.natpfUi.telecamera.link.recall(); });
  const nuovo = await game.waitForFunction(() => { const mc = __natpfTennis.motionController; return mc.webcamStream && mc.webcamStream !== window.__prima && mc.webcamRemote && mc.videoElem.videoWidth > 0; }, null, { timeout: 30000 }).then(() => true, () => false);
  const n0 = await game.evaluate(() => __wc.filter(d => d.kind === 'ritmo').length);
  await game.waitForFunction(n => { const r = __wc.filter(d => d.kind === 'ritmo').slice(n); return r.length >= 2 && r.slice(-2).every(x => x.fps > 0); }, n0, { timeout: 30000, polling: 500 }).catch(() => {});
  const dopo = await game.evaluate(n => __wc.filter(d => d.kind === 'ritmo').slice(n), n0);
  s = await stato(game);
  const okRich = nuovo && dopo.some(r => r.fps > 0) && s.gum === 0;
  check('   richiamata del telefono: video nuovo, fotogrammi che continuano, camera del computer mai aperta', okRich, await conTracce(okRich, JSON.stringify({ nuovo, fps: dopo.map(r => r.fps), gum: s.gum }), game, phone));

  // cambio di fotocamera sul telefono (davanti): la stessa chiamata con la traccia nuova
  const tFlip = await phone.evaluate(() => performance.now());
  await phone.click('#flip');
  await phone.waitForFunction(() => window.__telecamera.state.facing === 'user' && window.__telecamera.state.cam === 'on', null, { timeout: 15000 }).catch(() => {});
  const n1 = await game.evaluate(() => __wc.filter(d => d.kind === 'ritmo').length), t1 = Date.now();
  // (dopo il cambio: tre secondi di fila con fotogrammi entro 45 s; si dice se è servita una richiamata)
  await game.waitForFunction(n => { const r = __wc.filter(d => d.kind === 'ritmo').slice(n); return r.length >= 3 && r.slice(-3).every(x => x.fps > 0); }, n1, { timeout: 45000, polling: 500 }).catch(() => {});
  const flip = await game.evaluate(n => __wc.filter(d => d.kind === 'ritmo').slice(n).map(r => r.fps), n1);
  s = await stato(game);
  const tf = await phone.evaluate(t0 => ({ ...window.__telecamera.state, bottone: document.getElementById('flip').textContent, specchio: document.getElementById('preview').classList.contains('mirror'),
    richiamata: window.__telecamera.trace.some(x => x[0] >= t0 && (x[1] === 'flip-richiama' || x[1] === 'richiamata chiesta')) }), tFlip);
  const okFlip = tf.facing === 'user' && tf.specchio && flip.length >= 3 && flip.slice(-3).every(f => f > 0) && s.remota && s.gum === 0;
  check('   fotocamera davanti: il video continua ad arrivare', okFlip, await conTracce(okFlip, JSON.stringify({ fps: flip, secondi: Math.round((Date.now() - t1) / 1000), tel: tf }), game, phone));

  // telefono che si ricarica (stessa scheda): rientra da solo con la chiave di ripresa e richiama
  await phone.reload({ waitUntil: 'domcontentloaded' });
  const rientro = await phone.waitForFunction(() => { const s = window.__telecamera?.state; return s && s.linkState === 'on' && s.calling && s.resume; }, null, { timeout: 60000 }).then(() => true, () => false);
  const ripreso = await game.waitForFunction(() => { const mc = __natpfTennis.motionController, tc = __natpfTennis.natpfUi.telecamera; return tc.link.connected && tc.link.stream && mc.webcamStream === tc.link.stream && mc.videoElem.videoWidth > 0; }, null, { timeout: 40000 }).then(() => true, () => false);
  s = await stato(game);
  check('   pagina del telefono ricaricata: rientra senza QR (chiave di ripresa) e il video riparte', rientro && ripreso && s.gum === 0, JSON.stringify(s));

  // 5. telefono chiuso: il gioco lo dice e aspetta il telefono, senza aprire la sua camera
  await pctx.close();
  const via = await game.waitForFunction(() => { const tc = __natpfTennis.natpfUi.telecamera; return !tc.link.stream && ['perso', 'collegato', 'fermo', 'attesa'].includes(tc.stato().stato); }, null, { timeout: 30000 }).then(() => true, () => false);
  await sleep(3000);
  s = await stato(game);
  const salute = await game.evaluate(() => { const mc = __natpfTennis.motionController; return mc.webcamHealth(performance.now()); });
  check('5. telefono chiuso: il gioco aspetta il telefono (webcam accesa sul telefono, fotogrammi fermi), camera del computer mai aperta', via && s.attiva && s.remota && s.gum === 0 && salute.source === 'telefono' && salute.frameAgeMs > 1000, JSON.stringify({ ...s, salute: { source: salute.source, frameAgeMs: Math.round(salute.frameAgeMs) } }));
  const veri = errs.filter(e => !/WebGL|THREE|webgl|GPU|swiftshader|AudioContext|favicon/i.test(e));
  check('nessun errore nelle pagine', !veri.length && !perrs.length, JSON.stringify([...veri, ...perrs].slice(0, 5)));
  await ctx.close();
} finally {
  await B.close().catch(() => {});
  peerServer.close(); gameServer.close();
}
summary();
process.exit(process.exitCode || 0);
