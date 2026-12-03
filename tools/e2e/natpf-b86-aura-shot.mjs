// B86 · «Aura shot» nel browser vero (Chromium con swiftshader, vite), edizione generica (src/natpf/natpf_aura_campo.js):
//   1. stessa partita contro la CPU tre volte con lo stesso seme di Math.random e lo stesso giocatore simulato (colpi del
//      telefono, gesti forti e normali, come il profilo «tennista» di scripts/audit/rally-balance.mjs): aura accesa, aura
//      spenta (engine.natpfAuraSpenta), di nuovo accesa. Ciclo del gioco fermato e fotogrammi a mano: a ogni fotogramma
//      update(1/60) e il disegno del gioco (E.render: personaggi e aura, come nel gioco); il disegno vero di WebGL
//      (swiftshader: più di un secondo a fotogramma) solo in alcuni fotogrammi dopo i primi colpi super, gli stessi in
//      tutte e tre le partite. Palla (posizione e velocità esatte) a ogni fotogramma, punteggio e colpi: IDENTICI;
//   2. nella partita con l'aura: aure accese = colpi super, intorno a chi l'ha fatto; nessuna sui colpi normali (anche
//      oltre 110 km/h); nei fotogrammi disegnati la palla con l'aura e con l'aura nascosta (stessa scena) ha gli stessi
//      pixel al suo interno (palla mai coperta);
//   3. schermate dei fotogrammi dell'aura e degli stessi fotogrammi senza aura, e la pagina con «AURA SHOT!».
//   OUT=<cartella> (schermate, registro.json) · B86_SECONDI=240 (tempo di gioco) · B86_SUPER=6 (colpi super disegnati)
//   cd tools/e2e && CHROMIUM_PATH=/percorso/chrome node natpf-b86-aura-shot.mjs
import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch, page, check, summary, SP } from './th.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), GAME = path.resolve(process.env.GAME_DIR || path.join(here, '../../natpf-tennis'));
const OUT = SP; mkdirSync(OUT, { recursive: true });
const PORT = +(process.env.PORT || 3722), SECONDI = +(process.env.B86_SECONDI || 240), SEME = 20261126, NSUPER = +(process.env.B86_SUPER || 6);
const QUERY = process.env.B86_QUERY || '?intro=0&menu=vecchio';
const PEZZO = 600, PARTITE = (process.env.B86_PARTITE || 'aura,senza,aura2').split(',');
// fotogrammi dopo il colpo super in cui si disegna davvero (pixel della palla e schermate): entrata, pieno, uscita
const CONTROLLI = [1, 3, 6, 12, 18, 27, 36];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const servers = [];
process.on('exit', () => { for (const s of servers) try { s.kill(); } catch {} });
const up = async url => { for (let i = 0; i < 120; i++){ const ok = await new Promise(r => http.get(url, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false))); if (ok) return true; await sleep(500); } return false; };
// vite del gioco GENERICO (senza NATPF_EDIZIONE, che th.mjs mette alla fiera per le altre prove)
const env = { ...process.env, DISABLE_HMR: 'true' }; delete env.NATPF_EDIZIONE;
servers.push(spawn(process.execPath, [path.join(GAME, 'node_modules/vite/bin/vite.js'), '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env, stdio: 'pipe' }));
const URL0 = `http://127.0.0.1:${PORT}/`;
check('gioco generico avviato con vite', await up(URL0), URL0);

// nella pagina: giocatore simulato, fotogrammi a mano, misure. Generatori propri (mulberry32) per il giocatore simulato;
// Math.random del gioco con il seme fisso da quando parte la partita
const PAGINA = ({ SEME, aura, CONTROLLI, NSUPER, DEBUG }) => {
  const E = window.__natpfTennis, ui = E.natpfUi;
  const mb = s => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; };
  const bot = mb(SEME ^ 0x5bd1e995), gauss = () => { let u = 0, v = 0; while (!u) u = bot(); while (!v) v = bot(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };
  // (come natpf-b83-personaggi.mjs: partita contro la CPU con il giocatore simulato, menu chiuso)
  ui.events.nickname = 'Ada'; ui.onboarding?.close?.(); E.hud.hideTitleModal?.(); ui.lobby.visible = false;
  ui.testInput = true; ui.selectController('mouse', { open: false });
  E.__frame0 = E._natpfFrame; E._natpfFrame = () => 'fermo';           // ciclo del gioco fermato: i fotogrammi li fa la prova
  E.natpfPaused = false; E.autoPlayMode = false; E.userHasInteracted = true; E.persistentStateLock = false; E.isMultiplayer = false;
  E.natpfFair = false; E.setViewMode('third');
  E.natpfAuraSpenta = !aura;
  E.matchConfig.difficulty = 'pro'; E._applyDifficultyTuning?.('pro');
  // caso del gioco: un generatore con il seme fisso che vale SOLO dentro i fotogrammi della prova (passi); fuori (timer e
  // animazioni della pagina tra un pezzo e l'altro, quanti dipende dal tempo vero) un altro generatore, così il caso del
  // gioco non dipende da quanto è lenta la macchina. La partita parte nel primo pezzo, con il tempo di gioco fisso
  const caso0 = mb(SEME), fuori = mb(SEME ^ 0x2c1b3c6d);
  let chiamate = 0, pile = null; const caso = () => { chiamate++; if (pile) pile.push(`${R.frames}: ${(new Error().stack || '').split('\n').slice(2, 6).map(x => x.trim().replace(/https?:\/\/[^/]+/, '')).join(' < ')}`); return caso0(); };
  Math.random = fuori;
  // Anche dentro i fotogrammi, i sistemi SOLO di aspetto e di suono che c'erano già (viso: occhi che sbattono e gocce di
  // sudore, suoni, scie e stelle dei colpi, pubblico) prendono i numeri da «fuori»: i loro timer partono dal menu, che dura
  // quanto vuole la macchina, e spostavano la sequenza del caso del gioco da una pagina all'altra. L'aura NON è separata:
  // gira con il caso del gioco (E.render → personaggi → aura), così se toccasse il caso la prova lo vedrebbe
  const separa = obj => {
    if (!obj) return;
    for (let o = obj; o && o !== Object.prototype; o = Object.getPrototypeOf(o)) for (const k of Object.getOwnPropertyNames(o)){
      const d = Object.getOwnPropertyDescriptor(o, k);
      if (k === 'constructor' || typeof d?.value !== 'function' || obj['__b86' + k]) continue;
      const f = obj[k]; obj['__b86' + k] = true;
      obj[k] = function(...a){ const m = Math.random; Math.random = fuori; try { return f.apply(this, a); } finally { Math.random = m; } };
    }
  };
  separa(E.facialFX); separa(E.audioEngine); separa(E.swingVfx); separa(E.ballTrail);
  for (const k of ['_updateCrowdAnimation', '_spawnStarBurst', '_spawnBounceRing']) if (typeof E[k] === 'function'){ const f = E[k]; E[k] = function(...a){ const m = Math.random; Math.random = fuori; try { return f.apply(this, a); } finally { Math.random = m; } }; }
  let partita = false;
  const avvia = () => { partita = true; E.elapsedTime = 1000; E.startNewMatch({ showStartBanner: false }); E._snapCameraImmediate(); };
  // disegno vero di WebGL solo nei fotogrammi di controllo (orario dallo stato del gioco: uguale in ogni partita)
  const disegnoVero = E.renderer.render.bind(E.renderer);
  let disegna = false;
  E.renderer.render = (sc, cam) => { if (disegna) disegnoVero(sc, cam); };
  const Vec = E.ball.pos.constructor, V = { a: new Vec(), b: new Vec(), d: new Vec() };
  const ATT = ['player', 'playerPartner', 'opponent', 'opponentPartner'];
  const R = { frames: 0, disegni: 0, debug: [], campioni: [], punteggi: [], colpi: [], controlli: [], pixel: { controlli: 0, diversiDentro: 0, diversiBordo: 0, pixelDentro: 0 }, auraFotogrammi: 0, errori: [] };
  let intent = null, serveAt = null, vz = 0, ultimoSuper = null, hitN = 0, nSuper = 0, dalSuper = null;
  const auraAttiva = () => { const S = E.natpfAura; return S ? ATT.filter(k => S.t?.[k] != null) : []; };
  const oggettiAura = () => { const S = E.natpfAura || {}; return [...Object.values(S.fx || {}).map(f => f.group), ...Object.values(S.anello || {})]; };
  const maglie = () => { const out = []; E.ball.mesh?.traverse?.(o => { if (o.isMesh) out.push(o); }); return out; };
  function raggioPalla(){
    let r = 0;
    for (const o of maglie()){ if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); r = Math.max(r, o.geometry.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()); }
    return r || .033;
  }
  // palla: centro e raggio in pixel del buffer (origine in basso a sinistra), o null se non è nell'inquadratura
  function pallaSulloSchermo(){
    const m = E.ball.mesh; if (!m?.visible) return null;
    const gl = E.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, r = raggioPalla();
    m.getWorldPosition(V.d);
    const c = V.a.copy(V.d).project(E.camera);
    if (c.z > 1 || Math.abs(c.x) > 1 || Math.abs(c.y) > 1) return null;
    const e = V.b.setFromMatrixColumn(E.camera.matrixWorld, 0).multiplyScalar(r).add(V.d).project(E.camera);
    return { x: (c.x + 1)/2*W, y: (c.y + 1)/2*H, r: Math.max(1, Math.hypot(e.x - c.x, e.y - c.y)/2*W), W, H };
  }
  const leggi = (gl, x, y, w, h) => { const px = new Uint8Array(w*h*4); gl.readPixels(x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
  // pixel della palla nel fotogramma appena disegnato (con l'aura) e nella stessa scena con l'aura nascosta: dentro (70% del
  // raggio) devono essere uguali; poi il fotogramma con l'aura torna a schermo
  function controllaPalla(){
    const b = pallaSulloSchermo(); if (!b) return null;
    const gl = E.renderer.getContext(), rr = Math.ceil(b.r) + 2, x0 = Math.max(0, Math.round(b.x) - rr), y0 = Math.max(0, Math.round(b.y) - rr);
    const w = Math.min(b.W - x0, 2*rr + 1), h = Math.min(b.H - y0, 2*rr + 1);
    const A = leggi(gl, x0, y0, w, h);
    const ogg = oggettiAura(), vis = ogg.map(o => o.visible); ogg.forEach(o => { o.visible = false; });
    disegnoVero(E.scene, E.camera); const B = leggi(gl, x0, y0, w, h);
    ogg.forEach((o, i) => { o.visible = vis[i]; });
    let dentro = 0, diversiDentro = 0, diversiBordo = 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){
      const d = Math.hypot(x0 + i + .5 - b.x, y0 + j + .5 - b.y), k = 4*(j*w + i);
      const diff = A[k] !== B[k] || A[k + 1] !== B[k + 1] || A[k + 2] !== B[k + 2];
      if (d <= .7*b.r){ dentro++; if (diff) diversiDentro++; } else if (d <= b.r + 1 && diff) diversiBordo++;
    }
    disegnoVero(E.scene, E.camera);
    return { dentro, diversiDentro, diversiBordo, x: Math.round(b.x), y: Math.round(b.H - b.y), r: +b.r.toFixed(1) };
  }
  // giocatore simulato (come il profilo «tennista» di rally-balance: servizio, poi colpi del telefono a tempo)
  function decidi(){
    const b = E.ball, P = E.player;
    if (E.phase === 'SERVE_STANCE'){ intent = null; if (E.score.server === 'player' && E.phaseTimer > .6){ E._handleUserTossInput({}); serveAt = E.elapsedTime + .55 + gauss()*.03; } }
    if (E.phase === 'SERVE_TOSS' && E.score.server === 'player' && serveAt != null && E.elapsedTime >= serveAt){ serveAt = null; E._handleUserSwingInput({ source: 'audit', speed: 1.35 + gauss()*.05, dirX: gauss()*.2 }); }
    if (E.phase === 'RALLY' && b.inPlay){
      if (b.lastHitter === 'player') intent = null;
      else if (b.vel.z > .5 && b.pos.z > -6){
        if (!intent){
          const forte = bot() < .85, power = forte ? .93 + bot()*.05 : .55 + bot()*.25, contact = b.targetLanding.x >= P.pos.x ? 1 : -1, face = (bot() - .5)*.6;
          intent = { error: gauss()*.035 + (-.1 + .45)/18, sent: false, swing: { source: 'audit', side: contact > 0 ? 'forehand' : 'backhand', shotType: 'topspin', speed: .8 + power*.85, dirX: 0,
            natpf: { aim: 'swing', shot: 'topspin', intent: { shot: 'topspin', power: +power.toFixed(3), depth: +(power*.91).toFixed(3), rise: .3, face, faceCred: 1 }, power, peak: Math.round(600 + power*700), latency: 0, hand: 'right', prepCapable: true, prep: { lead: .35, amount: .8 } } } };
        }
        const r = b.pos.z - P.pos.z, tti = (-.45 - r)/Math.max(.5, b.vel.z - P.vel.z);
        if (!intent.sent && tti <= -intent.error){ intent.sent = true; E._handleUserSwingInput(intent.swing); }
      }
    }
  }
  window.__b86 = {
    // n fotogrammi (fermo: si ferma dopo quel numero di fotogramma, per una schermata della pagina)
    passi(n, { fermo = null } = {}){
      const shots = [];
      // dentro i fotogrammi anche l'orologio è quello del gioco (60 fotogrammi al secondo): alcune animazioni (la racchetta
      // portata indietro, racket_kinematics) guardano performance.now, e da lì le espressioni del viso e le gocce di sudore
      // che prendono numeri da Math.random. Con l'orologio vero, quanti numeri prendono dipenderebbe da quanto è lenta la macchina
      const pn = performance.now, dn = Date.now, orologio = () => 1e6 + R.frames*1000/60;
      performance.now = orologio; Date.now = () => 1.7e12 + orologio();
      Math.random = caso;
      try {
      if (!partita) avvia();
      for (let f = 0; f < n && (fermo == null || R.frames < fermo); f++){
        const b = E.ball;
        if (DEBUG) pile = R.frames >= +DEBUG && R.frames < +DEBUG + 40 ? (R.pile ||= []) : null;
        try {
          decidi(); E.update(1/60);
          const nuovo = !!b.natpfSuper && b.natpfSuper !== ultimoSuper;
          if (nuovo){ nSuper++; dalSuper = 0; } else if (dalSuper != null) dalSuper++;
          disegna = nSuper <= NSUPER && dalSuper != null && CONTROLLI.includes(dalSuper);
          E.render();
        } catch (e){ R.errori.push(String(e?.stack || e).slice(0, 300)); }
        R.frames++;
        R.campioni.push([b.pos.x, b.pos.y, b.pos.z, b.vel.x, b.vel.y, b.vel.z].join(',') + `|${E.phase}|${b.lastHitter}|${b.rallyStrokeCount}`);
        if (DEBUG) R.debug.push(`${R.frames} rnd ${chiamate} t ${E.elapsedTime} P ${E.player.pos.x},${E.player.pos.z} O ${E.opponent.pos.x},${E.opponent.pos.z},${E.opponent.targetPos?.x} ${R.campioni[R.campioni.length - 1]}`);
        const s = `${E.score.playerPoints}-${E.score.opponentPoints} ${E.score.playerGames}-${E.score.opponentGames}`;
        if (R.punteggi[R.punteggi.length - 1] !== s) R.punteggi.push(s);
        // colpi: la palla cambia verso (in gioco) o arriva un super nuovo; aura appena accesa (chi)
        const nuovoSuper = !!b.natpfSuper && b.natpfSuper !== ultimoSuper; ultimoSuper = b.natpfSuper || null;
        if ((b.inPlay && Math.sign(b.vel.z) && Math.sign(b.vel.z) !== Math.sign(vz)) || nuovoSuper){
          hitN++;
          const S = E.natpfAura, chi = ATT.filter(k => S?.t?.[k] != null && S.t[k] < .05);
          R.colpi.push({ n: hitN, frame: R.frames, t: +E.elapsedTime.toFixed(3), da: b.lastHitter, kmh: Math.round(b.vel.length()*3.6), super: !!b.natpfSuper, aura: chi });
        }
        vz = b.vel.z;
        const attive = auraAttiva();
        if (attive.length) R.auraFotogrammi++;
        if (disegna){
          R.disegni++;
          const c = attive.length ? controllaPalla() : null;
          if (c){ R.pixel.controlli++; R.pixel.pixelDentro += c.dentro; R.pixel.diversiDentro += c.diversiDentro; R.pixel.diversiBordo += c.diversiBordo; }
          const t = attive.length ? E.natpfAura.t[attive[0]] : null;
          R.controlli.push({ frame: R.frames, super: nSuper, dalSuper, aura: attive, tAura: t == null ? null : +t.toFixed(3), palla: c });
          if ([1, 6, 18, 36].includes(dalSuper)) shots.push({ frame: R.frames, nome: `super${nSuper}-f${String(dalSuper).padStart(2, '0')}`, img: E.renderer.domElement.toDataURL('image/png') });
        }
        disegna = false;
      }
      } finally { Math.random = fuori; performance.now = pn; Date.now = dn; }
      return { frames: R.frames, disegni: R.disegni, shots, conta: E.natpfAura?.conta || null, score: { ...E.score }, phase: E.phase };
    },
    // disegno del fotogramma corrente per la schermata della pagina; la scritta del colpo resta (il motore la nasconde dopo
    // 0,9 s di tempo VERO, e qui i fotogrammi vanno più piano del tempo vero: il timer si ferma, la scritta è quella del gioco)
    adesso(){ clearTimeout(E.hud.timingPopupTimer); disegnoVero(E.scene, E.camera); },
    risultato(){ const mat = maglie().map(o => ({ tipo: o.material?.type, trasparente: !!o.material?.transparent, profondita: o.material?.depthWrite !== false }));
      return { ...R, conta: E.natpfAura?.conta || null, score: { ...E.score }, opaca: mat.length > 0 && mat.every(m => !m.trasparente && m.profondita), materialePalla: mat, raggioPalla: raggioPalla() }; },
  };
  return { fase: E.phase, palla: !!E.ball.mesh };
};

const salva = (nome, dataUrl) => writeFileSync(path.join(OUT, `${nome}.png`), Buffer.from(dataUrl.split(',')[1], 'base64'));
const apri = async () => {
  const ctx = await B.newContext({ viewport: { width: 1280, height: 720 } });
  const { p, errs } = await page(B, URL0 + QUERY, { context: ctx, init: () => { try { localStorage.setItem('natpf-tennis.controller', 'mouse'); localStorage.setItem('natpf-tennis.testInput', '1'); } catch {} } });
  await p.waitForFunction(() => window.__natpfTennis?.player?.model && __natpfTennis.natpfUi?.lobby && __natpfTennis.ball?.mesh, null, { timeout: 120000 });
  await p.waitForTimeout(2500);
  return { ctx, p, errs };
};
const B = await launch();
const runs = {};
try {
  for (const [nome, aura] of [['aura', true], ['senza', false], ['aura2', true]].filter(([n]) => PARTITE.includes(n))){
    const { ctx, p, errs } = await apri();
    const ed = await p.evaluate(() => document.documentElement.getAttribute('data-edizione'));
    const avvio = await p.evaluate(PAGINA, { SEME, aura, CONTROLLI, NSUPER, DEBUG: process.env.B86_DEBUG || '' });
    console.log(`${nome}: edizione ${ed}, avvio ${JSON.stringify(avvio)}`);
    const t0 = Date.now(), totale = Math.round(SECONDI*60);
    for (let f = 0; f < totale; f += PEZZO){
      const r = await p.evaluate(n => window.__b86.passi(n), Math.min(PEZZO, totale - f));
      if (nome !== 'aura2') for (const s of r.shots) salva(`${nome}-${s.nome}-fotogramma${s.frame}`, s.img);
      process.stdout.write(`\r${nome}: ${r.frames}/${totale} fotogrammi (${r.disegni} disegnati), ${((Date.now() - t0)/1000).toFixed(0)} s, ${JSON.stringify(r.conta)} game ${r.score.playerGames}-${r.score.opponentGames}   `);
    }
    console.log('');
    const R = await p.evaluate(() => window.__b86.risultato());
    if (process.env.B86_DEBUG){ writeFileSync(path.join(OUT, `debug-${nome}.txt`), R.debug.join('\n')); writeFileSync(path.join(OUT, `pile-${nome}.txt`), (R.pile || []).join('\n')); }
    runs[nome] = { R, errs: [...errs], ed, secondi: (Date.now() - t0)/1000 };
    await ctx.close();
  }
  if (PARTITE.length < 3){ console.log(JSON.stringify(Object.fromEntries(Object.entries(runs).map(([n, r]) => [n, { conta: r.R.conta, colpi: r.R.colpi.length, pixel: r.R.pixel, errori: r.R.errori }])))); process.exit(0); }

  // ---------- 1. identici con e senza aura ----------
  const A = runs.aura.R, S0 = runs.senza.R, A2 = runs.aura2.R;
  const primaDiversa = (x, y) => { for (let i = 0; i < Math.max(x.campioni.length, y.campioni.length); i++) if (x.campioni[i] !== y.campioni[i]) return i; return -1; };
  for (const [n, r] of Object.entries(runs)) check(`${n}: edizione generica, nessun errore nella pagina`, r.ed === 'generico' && !r.R.errori.length && !r.errs.length, `${r.ed} ${r.R.errori.concat(r.errs).join(' | ').slice(0, 300)}`);
  const d1 = primaDiversa(A, S0), d2 = primaDiversa(A, A2);
  check('stessa partita con l\'aura e senza: palla identica a ogni fotogramma (posizione, velocità, fase, chi ha colpito, colpi dello scambio)', d1 === -1 && A.campioni.length === S0.campioni.length, d1 === -1 ? `${A.campioni.length} fotogrammi` : `primo fotogramma diverso ${d1}: ${A.campioni[d1]} / ${S0.campioni[d1]}`);
  check('stessa partita: stessi punteggi in ordine e stesso punteggio finale', JSON.stringify(A.punteggi) === JSON.stringify(S0.punteggi) && JSON.stringify(A.score) === JSON.stringify(S0.score), `${A.punteggi.length} punteggi, finale ${JSON.stringify(A.score)} / ${JSON.stringify(S0.score)}`);
  check('stessa partita: stessi colpi (tempo, chi, km/h, super)', JSON.stringify(A.colpi.map(c => [c.t, c.da, c.kmh, c.super])) === JSON.stringify(S0.colpi.map(c => [c.t, c.da, c.kmh, c.super])), `${A.colpi.length} colpi`);
  // (i pixel del bordo della palla dipendono anche dalle stelle e dalle scie dei colpi, che prendono i numeri da «fuori»: non si confrontano)
  check('ripetibile: la partita con l\'aura rifatta è identica', d2 === -1 && JSON.stringify(A.score) === JSON.stringify(A2.score) && JSON.stringify(A.conta) === JSON.stringify(A2.conta) && A.pixel.controlli === A2.pixel.controlli && A.pixel.diversiDentro === A2.pixel.diversiDentro, d2 === -1 ? 'ok' : `diversa dal fotogramma ${d2}`);
  // ---------- 2. aure solo sui colpi super ----------
  const sup = A.colpi.filter(c => c.super), norm = A.colpi.filter(c => !c.super), forti = norm.filter(c => c.kmh >= 110);
  check('ci sono colpi super nella partita (la prova dice qualcosa)', sup.length >= 3, `${sup.length} colpi super su ${A.colpi.length} colpi`);
  check('un\'aura per ogni colpo super, intorno a chi l\'ha fatto (Player 1)', A.conta?.aure === A.conta?.super && A.conta?.super === sup.length && sup.every(c => c.aura.join() === 'player'), JSON.stringify({ conta: A.conta, super: sup.map(c => c.aura) }));
  check('nessuna aura sui colpi normali, anche oltre 110 km/h', norm.every(c => !c.aura.length), `${norm.length} colpi normali, ${forti.length} oltre 110 km/h, con aura ${norm.filter(c => c.aura.length).length}`);
  check('aura spenta (forzata): nessuna', (S0.conta?.aure || 0) === 0 && S0.auraFotogrammi === 0, JSON.stringify(S0.conta));
  // ---------- 3. palla mai coperta ----------
  check('palla mai coperta: con l\'aura e con l\'aura nascosta gli stessi pixel dentro la palla, in ogni fotogramma disegnato con l\'aura', A.pixel.controlli >= 10 && A.pixel.diversiDentro === 0, JSON.stringify(A.pixel));
  check('palla opaca (scrive la profondità: gli sprite dietro di lei non la coprono)', A.opaca, JSON.stringify(A.materialePalla));

  // ---------- 4. la pagina con la scritta «AURA SHOT!» e la barra, al primo colpo super ----------
  let scritte = [];
  if (sup.length){
    const { ctx, p } = await apri();
    await p.evaluate(PAGINA, { SEME, aura: true, CONTROLLI, NSUPER: 0, DEBUG: '' });   // (niente disegni lenti fino al colpo)
    for (const extra of [1, 6, 18]){
      await p.evaluate(fermo => { window.__b86.passi(1e9, { fermo }); window.__b86.adesso(); }, sup[0].frame + extra);
      await p.waitForTimeout(120);
      const txt = await p.evaluate(() => ({ visibile: !document.getElementById('timing-popup')?.classList.contains('hidden'), scritta: document.getElementById('timing-popup-grade')?.textContent || '', dettaglio: document.getElementById('timing-popup-detail')?.textContent || '', barra: [...document.querySelectorAll('.meter-power.on .meter-label')].map(e => e.textContent) }));
      scritte.push({ fotogrammiDopo: extra, ...txt });
      await p.screenshot({ path: path.join(OUT, `pagina-aura-shot-f${String(extra).padStart(2, '0')}.png`) });
    }
    console.log('scritte al primo colpo super:', JSON.stringify(scritte));
    check('la scritta del colpo dice «POWER SHOT!» (nome scelto il 02/12) e anche la barra della potenza', scritte.some(d => d.visibile && /POWER SHOT!/i.test(d.scritta)) && scritte.some(d => d.barra.some(b => /POWER SHOT!/i.test(b))), JSON.stringify(scritte));
    await ctx.close();
  }
  const registro = { seme: SEME, secondiDiGioco: SECONDI, query: QUERY, controlliDopoIlSuper: CONTROLLI,
    partite: Object.fromEntries(Object.entries(runs).map(([n, r]) => [n, { fotogrammi: r.R.frames, disegni: r.R.disegni, secondiVeri: +r.secondi.toFixed(0), conta: r.R.conta,
      punteggioFinale: r.R.score, punteggi: r.R.punteggi, colpi: r.R.colpi.length, super: r.R.colpi.filter(c => c.super).length, auraFotogrammi: r.R.auraFotogrammi, pixel: r.R.pixel }])),
    confronto: { primoFotogrammaDiverso_auraVsSenza: d1, primoFotogrammaDiverso_auraVsAura2: d2, campioniUguali: d1 === -1 && d2 === -1 },
    colpiSuper: sup, colpiNormali: norm.length, colpiNormaliOltre110: forti.length, controlliPalla: A.controlli, scritte,
    campioniOgni10s: A.campioni.map((c, i) => [i, c]).filter(([i]) => i % 600 === 0).map(([i, c]) => ({ fotogramma: i, aura: c, senza: S0.campioni[i], aura2: A2.campioni[i] })) };
  writeFileSync(path.join(OUT, 'registro.json'), JSON.stringify(registro, null, 2));
  writeFileSync(path.join(OUT, 'colpi.json'), JSON.stringify(A.colpi, null, 1));
  console.log(`registro: ${path.join(OUT, 'registro.json')}`);
} finally { await B.close(); }
summary();
process.exit(process.exitCode || 0);
