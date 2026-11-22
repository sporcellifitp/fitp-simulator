// B71 (19/11, registri della fiera del 18 e 19/11, docs/b71/sensori.md) · sensori presi dall'app «NATPF Racchetta» 1.0.5
// invece che da devicemotion. Senza DOM: lo provano i test (tools/test/sensori-nativi.test.mjs); racchetta.js lo collega.
//
// Perché: devicemotion di Chrome legge l'ultimo valore dei sensori con un timer a 60 Hz sul thread della pagina; se la
// pagina si ferma (tocchi sul blocco del B51: buchi da ~200 ms in 137 partite-telefono su 437, correlazione con i tocchi
// 0,87) quei campioni si perdono. L'app li tiene in un buffer con l'istante vero (natpf-android CampioniNativi.java) e la
// pagina li prende a lotti: un thread fermo li riceve in ritardo, ma tutti e con l'istante giusto (il rilevatore lavora
// sul tempo dei campioni).
//
// Prudenza, nell'ordine:
//  1. solo con il ponte dell'app della versione giusta (sensoriVersione() === NATIVI.protocollo), altrimenti niente:
//     senza l'app (Chrome) il percorso dei sensori è quello di sempre, identico;
//  2. PROVA: browser e app insieme; i colpi li guida ancora il browser. Blocchi di 1 s confrontati: gravità media uguale
//     entro 0,5 m/s² a telefono quasi fermo (stesso segno e stesse unità dell'accelerazione), rotazione dello stesso segno
//     e della stessa misura sugli assi che si muovono (correlazione dei tratti da 50 ms ≥ 0,8, rapporto 0,8–1,25). Solo
//     con la gravità e almeno un blocco di rotazione giusti si passa all'app; se qualcosa non torna, resta il browser
//     (motivo 'g' gravità, 'r' rotazione). Senza movimento la prova aspetta (i colpi intanto vanno come prima);
//     B71 (revisione): l'evento del browser arriva dopo la lettura del sensore (età della lettura più i passaggi interni,
//     stimati 8–15 ms). In ogni blocco con movimento si misura questo ritardo sugli stessi movimenti (misura della rotazione
//     ricampionata ogni 5 ms, spostamenti da 0 a 40 ms: stimaRitardo) e la rotazione si giudica allo spostamento migliore:
//     prima, con 15–20 ms, i colpi veloci davano un rifiuto 'r' senza motivo nel 7–45% dei blocchi. Il ritardo (mediana dei
//     blocchi, lag) va nel registro (lg) e, con l'app, si somma all'istante dei campioni: i colpi restano con l'istante del
//     browser, quello su cui sono tarate le finestre del tempo (registri del 18-19/11, tutti presi con il browser);
//  3. con l'app: nessun campione per FERMI_MS a pagina visibile → di nuovo il browser (motivo 'f'); ponte che dà errore →
//     browser (motivo 'p').
// Unità e assi uguali a Chrome su Android (accelerationIncludingGravity, acceleration in m/s², rotationRate in °/s con
// alpha = x, beta = y, gamma = z: device_motion_event_pump.cc di Chromium): il segno salvato del telefono dello stand
// (motion-sign.js) non cambia.
//
// B77 (22/11, docs/b77/sensori-app.md) · i sensori dell'app TORNANO. Nei registri dello stand del 21/11 i sensori dell'app
// sono stati persi per 118 partite: il passaggio al browser per 'f' era definitivo fino alla pagina nuova, cioè per ore
// (bastava un buco di mezzo secondo). Decisione dell'utente del 22/11: «sensori dell'app che tornano». Ora:
//  - 'f' e 'p' non sono più definitivi. Dopo una caduta 'f' i sensori dell'app restano accesi e la pagina ASCOLTA (un
//    lotto ogni ascoltoMs, non dato al rilevatore: i colpi li guida il browser). Quando i campioni tornano con un ritmo
//    regolare per verificaMs (verifica breve, sotto) e l'attesa è passata, i colpi tornano all'app. Se non arriva niente,
//    alla scadenza dell'attesa i sensori dell'app si riaccendono da capo (sensoriFerma + sensoriAvvia: listener nuovi) e
//    l'orologio si riallinea. Dopo un 'p' (ponte in errore) niente chiamate al ponte fino alla scadenza;
//  - niente altalena: le attese crescono a ogni caduta (NATIVI.attese, da 1 s a 5 min, poi sempre 5 min: mai «per
//    sempre») e a ogni riaccensione senza esito. La scala delle cadute riparte dalla più breve solo se i sensori dell'app
//    hanno retto stabileMs. Al ritorno in primo piano della pagina, a «Riattiva i sensori» e quando racchetta.js dice che
//    si riparte (again(): partita nuova) si riprova subito, ma la scala delle cadute resta dov'è: un'app che perde i
//    campioni di continuo fa una caduta a partita, non sei. Sensori non ripartiti dopo il ritorno in primo piano (nessun
//    campione da allora): riaccesi subito, e non contano per la scala;
//  - al ritorno NON si rifà la prova incrociata se in questa pagina è già passata: segno, assi e unità dipendono dal
//    telefono, dall'app e dal browser, che in una pagina non cambiano (SensoriNativi.accendi registra sempre gli stessi tre
//    sensori con le stesse conversioni), e lo sfasamento misurato (shift) deve restare quello: rifare la prova lo
//    rimisurerebbe (istanti dei colpi diversi a metà partita) e a telefono fermo non finirebbe mai. Quello che può cambiare
//    con un buco è il ritmo dei campioni e l'allineamento degli orologi (quello dell'app corre anche nel sonno profondo):
//    la verifica breve guarda questi due (campioni senza buchi oltre bucoMs, almeno verificaRitmo del ritmo di 60 Hz,
//    l'ultimo non più vecchio di frescoMs e nessuno nel futuro);
//  - senza la prova passata (motivo 'p' all'avvio o durante la prova) si riparte dalla prova intera, con le stesse attese;
//    lo stesso se l'app resta muta per provaFermiMs durante la prova (prima la prova aspettava per sempre): motivo 'f',
//    sensori dell'app spenti fino alla scadenza, poi riaccesi e prova da capo. Mai i sensori dell'app senza la prova;
//  - 'g' e 'r' restano definitivi fino alla pagina nuova: la prova ha visto sensori diversi da quelli del browser, e
//    riprovare darebbe a un telefono con un asse sbagliato un'altra occasione di passare con un blocco fortunato;
//  - cambio di sorgente a metà di un colpo: al ritorno all'app passano al rilevatore solo i campioni con l'istante (con lo
//    stesso shift di prima) dopo l'ultimo del browser (lastFed), a partire dal lotto stesso del cambio: nessuna lettura
//    due volte, nessun buco, sempre in avanti. Alla caduta il buco è quello dei campioni che l'app non ha dato (≥ fermiMs);
//  - un campione con l'istante nel futuro (oltre futuroMs) non può esistere: orologio dell'app staccato da quello della
//    pagina. Si riallinea subito e, se non basta, il campione si butta (prima un istante nel futuro fermava il rilevatore
//    fino a quell'istante);
//  - conti per il registro (counts): cadute, ritorni, secondi passati sul browser dopo una caduta.
// Niente di questo esiste senza il ponte dell'app (Chrome, app di prima della 1.0.5): stato 'off', nessun timer.

export const NATIVI = Object.freeze({
  protocollo: 1,
  ogniMs: 16,            // ogni quanto la pagina chiede i campioni all'app
  intervallo: 16.7,      // intervallo dichiarato dei campioni dell'app (ms): come «interval» di devicemotion
  bloccoMs: 1000,        // blocco della prova
  trattoMs: 50,          // tratti della prova sulla rotazione (giudicati dopo aver tolto il ritardo tra i due flussi)
  ritardoPasso: 5,       // B71 (revisione): ricampionamento della misura della rotazione per stimare il ritardo (ms)
  ritardoMax: 40,        // ritardo del browser sull'app cercato fino a tanto (ms)
  ritardoCorr: .8,       // correlazione minima della misura della rotazione per fidarsi della stima
  tolG: .5,              // gravità media: scarto massimo per asse (m/s²)
  fermoStd: 1.5,         // gravità giudicata solo a telefono quasi fermo (deviazione per asse sotto questa, m/s²)
  g: [7, 12.5],          // gravità credibile (m/s²)
  minRot: 15,            // un asse si giudica se si muove almeno così (°/s, media quadratica dei tratti)
  minCorr: .8,           // correlazione minima dei tratti (con il segno: un segno opposto dà −1)
  rapporto: [.8, 1.25],  // misura della rotazione app/browser
  maxNo: 2,              // blocchi di rotazione sbagliati: al secondo resta il browser
  fermiMs: 500,          // con l'app: nessun campione per tanto a pagina visibile → browser
  graziaMs: 1500,        // dopo l'avvio o il ritorno in primo piano i sensori hanno tempo per ripartire
  orologioMs: 5000,      // ogni quanto si riallinea l'orologio dell'app con quello della pagina
  // B77 · ritorno ai sensori dell'app dopo una caduta ('f', 'p')
  attese: Object.freeze([1000, 2000, 5000, 15000, 30000, 60000, 120000, 300000]),   // attesa dopo ogni caduta o riaccensione senza esito (ms); l'ultima si ripete
  stabileMs: 60000,      // sensori dell'app senza cadute per tanto: le attese ripartono dalla più breve
  ascoltoMs: 100,        // sul browser, ogni quanto la pagina guarda se i campioni dell'app sono tornati
  verificaMs: 400,       // verifica breve: campioni regolari per tanto prima di tornare all'app
  verificaRitmo: .6,     // … almeno questa parte del ritmo dichiarato (60 Hz)
  bucoMs: 100,           // … senza buchi più lunghi di così tra due campioni
  frescoMs: 150,         // … e con l'ultimo campione non più vecchio di così (orologi allineati)
  futuroMs: 100,         // un campione più avanti di così dell'orologio della pagina: orologio dell'app da riallineare
  ripresaMs: 300,        // dopo il ritorno in primo piano o una ripartenza: tempo all'app prima della riaccensione
  provaFermiMs: 3000,    // in prova: nessun campione dell'app per tanto a pagina visibile → 'f' e, alla scadenza, prova da capo
});

const fin = Number.isFinite;
const MAX_BLOCCO = 400;

// Il ponte dell'app, se c'è ed è della versione giusta; altrimenti null (Chrome, app di prima della 1.0.5)
export function nativeBridge(win){
  const b = win?.NATPFApp;
  if (!b) return null;
  for (const f of ['sensoriVersione', 'sensoriAvvia', 'sensoriFerma', 'campioni', 'orologio']) if (typeof b[f] !== 'function') return null;
  try { return Number(b.sensoriVersione()) === NATIVI.protocollo ? b : null; } catch { return null; }
}

// Testo dell'app (CampioniNativi.svuota): «persi;t,ax,ay,az,lx,ly,lz,ra,rb,rg;…» in interi (µs, decimi). Campioni come
// sampleFromMotion (swing-detect.js): { t (ms sull'orologio dell'app), rot [alpha, beta, gamma], acc, accG }
export function parseBatch(text){
  if (typeof text !== 'string' || !text) return { persi: 0, campioni: [] };
  const parti = text.split(';'), persi = Number(parti[0]), campioni = [];
  const n = s => (s === '' || s == null ? NaN : Number(s));
  for (let i = 1; i < parti.length; i++){
    const c = parti[i].split(',');
    if (c.length !== 10) continue;
    const v = c.map(n), t = v[0]/1000;
    if (!fin(t)) continue;
    const tre = (a, k = 10) => (fin(v[a]) && fin(v[a + 1]) && fin(v[a + 2]) ? [v[a]/k, v[a + 1]/k, v[a + 2]/k] : null);
    campioni.push({ t, rot: tre(7), acc: tre(4), accG: tre(1) });
  }
  return { persi: fin(persi) && persi > 0 ? persi : 0, campioni };
}

// Orologio dell'app (elapsedRealtime, ms) → orologio della pagina (performance.now): la lettura con l'andata e ritorno più
// breve tra alcune. Si rifà ogni orologioMs e al ritorno in primo piano (con il telefono addormentato i due orologi si
// staccano: elapsedRealtime corre anche nel sonno profondo, performance.now no)
export function createClock(bridge, now){
  let off = null, at = -Infinity;
  const sync = (n = 5) => {
    let best = null;
    for (let i = 0; i < n; i++){
      const a = now(), c = Number(bridge.orologio()), z = now();
      if (!fin(c)) continue;
      if (!best || z - a < best.rtt) best = { rtt: z - a, off: (a + z)/2 - c };
    }
    if (best){ off = best.off; at = now(); }
    return best;
  };
  return {
    sync,
    get offset(){ return off; },
    maybe(t){ if (t - at >= NATIVI.orologioMs) sync(3); },
    // (al microsecondo, come gli istanti dell'app: niente decimali spuri dalla somma)
    toPage(tApp){ return off == null ? null : Math.round((tApp + off)*1000)/1000; },
  };
}

// B71 (revisione) · ritardo (ms) dei campioni del browser su quelli dell'app negli stessi movimenti: la misura della
// rotazione dei due flussi ricampionata ogni passo ms e confrontata spostando il browser da 0 a max ms (app all'istante t,
// browser a t + spostamento). { lag, corr } allo spostamento con la correlazione più alta (affinata tra i due vicini), null
// se il telefono si muove poco (deviazione della misura sotto minRot °/s) o la correlazione resta sotto minCorr. La misura
// non ha segno né ordine degli assi: un segno, un ordine o un'unità sbagliati si vedono dopo, asse per asse
const magnitudes = L => L.filter(k => k.rot && fin(k.t)).map(k => ({ t: k.t, m: Math.hypot(k.rot[0], k.rot[1], k.rot[2]) }));
function resample(M, t0, step, count){
  const out = new Float64Array(count).fill(NaN);
  let j = 0;
  for (let i = 0; i < count; i++){
    const t = t0 + i*step;
    while (j + 1 < M.length && M[j + 1].t <= t) j++;
    if (j + 1 >= M.length || M[j].t > t) continue;
    const A = M[j], Z = M[j + 1], f = Z.t > A.t ? (t - A.t)/(Z.t - A.t) : 0;
    out[i] = A.m + (Z.m - A.m)*f;
  }
  return out;
}
export function stimaRitardo(browser, native, { passo = NATIVI.ritardoPasso, max = NATIVI.ritardoMax, minCorr = NATIVI.ritardoCorr, minRot = NATIVI.minRot } = {}){
  const mb = magnitudes(browser), mn = magnitudes(native);
  if (mb.length < 10 || mn.length < 10) return null;
  const a = Math.max(mb[0].t, mn[0].t), z = Math.min(mb[mb.length - 1].t, mn[mn.length - 1].t), count = Math.floor((z - a)/passo) + 1;
  const shifts = Math.floor(max/passo);
  if (count < 2*shifts + 20) return null;
  const xn = resample(mn, a, passo, count), xb = resample(mb, a, passo, count);
  const corr = [];
  for (let s = 0; s <= shifts; s++){
    let m = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
    for (let i = 0; i + s < count; i++){
      const x = xn[i], y = xb[i + s];
      if (!fin(x) || !fin(y)) continue;
      m++; sx += x; sy += y; sxx += x*x; syy += y*y; sxy += x*y;
    }
    const vx = sxx - sx*sx/m, vy = syy - sy*sy/m;
    if (m < 20 || !(vx > 0) || !(vy > 0)){ corr.push(-Infinity); continue; }
    if (s === 0 && Math.sqrt(vx/m) < minRot) return null;                   // telefono quasi fermo: niente da misurare
    corr.push((sxy - sx*sy/m)/Math.sqrt(vx*vy));
  }
  let i = 0;
  for (let s = 1; s < corr.length; s++) if (corr[s] > corr[i]) i = s;
  if (!(corr[i] >= minCorr)) return null;
  let d = 0;
  if (i > 0 && i < corr.length - 1 && fin(corr[i - 1]) && fin(corr[i + 1])){
    const den = corr[i - 1] - 2*corr[i] + corr[i + 1];
    if (den < 0) d = Math.max(-.5, Math.min(.5, (corr[i - 1] - corr[i + 1])/(2*den)));
  }
  return { lag: Math.max(0, Math.min(max, (i + d)*passo)), corr: corr[i] };
}
const mediana = a => { const v = [...a].sort((x, y) => x - y), m = v.length >> 1; return v.length ? (v.length % 2 ? v[m] : (v[m - 1] + v[m])/2) : null; };

// Prova all'avvio: i campioni del browser e dell'app degli stessi istanti. tick(now) chiude un blocco ogni bloccoMs e dà
// il verdetto: null (si continua), { ok: true } (si passa all'app) o { ok: false, why: 'g' | 'r' }. lag: ritardo del browser
// sull'app (ms interi, mediana dei blocchi con movimento; null finché non si sa)
export function createCrossCheck(o = {}){
  const P = { ...NATIVI, ...o };
  let B = [], N = [], t0 = null, gOk = 0, rOk = 0, rNo = 0, verdict = null;
  const blocks = [], lags = [];
  const inside = (L, a, z) => L.filter(k => k.t >= a && k.t <= z);
  function evaluate(){
    if (B.length < 10 || N.length < 10) return;
    const a = Math.max(B[0].t, N[0].t), z = Math.min(B[B.length - 1].t, N[N.length - 1].t);
    if (z - a < P.bloccoMs/2) return;
    const b = inside(B, a, z), n = inside(N, a, z), out = { g: null, r: null };
    // gravità: medie per asse a telefono quasi fermo
    const gb = b.filter(k => k.accG), gn = n.filter(k => k.accG);
    if (gb.length >= 10 && gn.length >= 10){
      const mean = (L, i) => L.reduce((s, k) => s + k.accG[i], 0)/L.length;
      const mb = [0, 1, 2].map(i => mean(gb, i)), mn = [0, 1, 2].map(i => mean(gn, i));
      const sd = [0, 1, 2].map(i => Math.sqrt(gb.reduce((s, k) => s + (k.accG[i] - mb[i])**2, 0)/gb.length));
      const g = Math.hypot(...mb);
      if (Math.max(...sd) < P.fermoStd && g >= P.g[0] && g <= P.g[1]) out.g = mb.every((v, i) => Math.abs(v - mn[i]) <= P.tolG);
    }
    // rotazione: tratti da trattoMs, media per asse in ogni tratto, correlazione con il segno e rapporto delle misure
    // (B71 revisione: con il browser riportato indietro del ritardo misurato in questo blocco, o in quelli di prima)
    const L = stimaRitardo(B, N, { passo: P.ritardoPasso, max: P.ritardoMax, minCorr: P.ritardoCorr, minRot: P.minRot });
    if (L) lags.push(L.lag);
    const sh = L ? L.lag : lags.length ? mediana(lags) : 0;
    const bs = sh ? B.filter(k => k.t - sh >= a && k.t - sh <= z).map(k => ({ ...k, t: k.t - sh })) : b;
    const bins = Math.floor((z - sh - a)/P.trattoMs), xb = [[], [], []], xn = [[], [], []];
    for (let j = 0; j < bins; j++){
      const lo = a + j*P.trattoMs, hi = lo + P.trattoMs;
      const sb = bs.filter(k => k.rot && k.t >= lo && k.t < hi), sn = n.filter(k => k.rot && k.t >= lo && k.t < hi);
      if (!sb.length || !sn.length) continue;
      for (let i = 0; i < 3; i++){ xb[i].push(sb.reduce((s, k) => s + k.rot[i], 0)/sb.length); xn[i].push(sn.reduce((s, k) => s + k.rot[i], 0)/sn.length); }
    }
    const judged = [];
    for (let i = 0; i < 3; i++){
      const m = xb[i].length;
      if (m < 5) continue;
      const bb = xb[i].reduce((s, v) => s + v*v, 0), nn = xn[i].reduce((s, v) => s + v*v, 0), bn = xb[i].reduce((s, v, j) => s + v*xn[i][j], 0);
      const rmsB = Math.sqrt(bb/m);
      if (rmsB < P.minRot) continue;
      const corr = bb && nn ? bn/Math.sqrt(bb*nn) : 0, ratio = Math.sqrt(nn/m)/rmsB;
      judged.push(corr >= P.minCorr && ratio >= P.rapporto[0] && ratio <= P.rapporto[1]);
    }
    if (judged.length) out.r = judged.every(Boolean);
    if (L) out.lag = Math.round(L.lag);
    blocks.push(out);
    if (out.g === true) gOk++;
    if (out.r === true) rOk++;
    if (out.r === false) rNo++;
    if (out.g === false) verdict = { ok: false, why: 'g' };
    else if (rNo >= P.maxNo) verdict = { ok: false, why: 'r' };
    else if (gOk >= 1 && rOk >= 1 && rOk > 2*rNo) verdict = { ok: true };
  }
  return {
    // (al più MAX_BLOCCO campioni per flusso in un blocco: se il browser tace, quelli dell'app non si accumulano)
    browser(k){ if (!verdict && k && fin(k.t) && B.length < MAX_BLOCCO){ if (t0 == null) t0 = k.t; B.push(k); } },
    native(k){ if (!verdict && k && fin(k.t) && N.length < MAX_BLOCCO) N.push(k); },
    tick(now){
      if (verdict || t0 == null || now - t0 < P.bloccoMs) return verdict;
      evaluate(); B = []; N = []; t0 = null;
      return verdict;
    },
    get verdict(){ return verdict; },
    get blocks(){ return blocks.slice(); },
    get lag(){ return lags.length ? Math.round(mediana(lags)) : null; },
  };
}

// Sorgente dei sensori per racchetta.js. Stati: 'off' (niente app o non avviato), 'prova' (browser e app insieme: i colpi
// li guida il browser), 'nativi' (li guida l'app), 'browser' (l'app non va: di nuovo devicemotion, motivo in why; B77: con
// 'f' e 'p' la sorgente riprova da sola a tornare all'app, vedi in cima).
//   bridge: nativeBridge(window) (null = sempre 'off'); onSample(k): un campione dell'app per il rilevatore (solo in
//   'nativi'); onState(state, why): cambio di stato; every/stopEvery: setInterval/clearInterval (le prove li fingono)
export function createNativeMotion({ bridge = null, now = () => performance.now(), every = (f, ms) => setInterval(f, ms), stopEvery = id => clearInterval(id), onSample = () => {}, onState = () => {}, check = {} } = {}){
  // shift (B71 revisione): ms sommati all'istante dei campioni dell'app quando guidano i colpi (il ritardo del browser
  // misurato dalla prova): i colpi restano con l'istante del browser, su cui sono tarate le finestre del tempo
  let state = 'off', why = null, timer = null, pace = 0, clock = null, cross = null, lastNative = -Infinity, lastFed = -Infinity, lastArrival = -Infinity, graceUntil = 0, hidden = false, persi = 0, info = null, shift = 0;
  // B77 · wanted: racchetta.js vuole i sensori (start … stop); verified: la prova è passata in questa pagina (shift vale);
  // passo: scala delle cadute (quante di fila senza stabileMs sui sensori dell'app: la difesa dall'altalena); giro: scala
  // delle riaccensioni senza esito in questa permanenza sul browser (parte dal gradino della caduta); nextAt: prima di
  // allora non si torna all'app; kickAt: riaccensione dei sensori dell'app
  // se a quell'ora non arriva niente; listening: sensori dell'app accesi, si ascolta; flow: istanti (veri, senza shift)
  // degli ultimi campioni arrivati senza buchi; since: da quando i colpi li guida l'app; falls, returns, awayMs: conti per
  // il registro (away: sul browser dopo una caduta; awayFrom: da quando, a pagina visibile); resumedAt: ultimo ritorno in
  // primo piano o «Riattiva i sensori»; fedByBrowser: l'ultimo campione dato al rilevatore (lastFed) era del browser
  let fedByBrowser = false;
  let wanted = false, verified = false, passo = 0, giro = 0, nextAt = Infinity, kickAt = Infinity, listening = false, flow = null, since = null, falls = 0, returns = 0, awayMs = 0, awayFrom = null, away = false, resumedAt = -Infinity;
  const set = (s, w = null) => { if (s === state && w === why) return; state = s; why = w; onState(s, w); };
  const run = ms => { if (timer != null && pace === ms) return; if (timer != null) stopEvery(timer); pace = ms; timer = every(poll, ms); };
  const idle = () => { if (timer != null){ stopEvery(timer); timer = null; } };
  const off = () => { try { bridge?.sensoriFerma(); } catch {} };
  const final = () => why === 'g' || why === 'r';
  const attesa = i => NATIVI.attese[Math.min(i, NATIVI.attese.length - 1)];
  const awayClock = (on, t) => { if (on){ if (away && awayFrom == null) awayFrom = t; } else if (awayFrom != null){ awayMs += Math.max(0, t - awayFrom); awayFrom = null; } };
  // istante sulla pagina di un campione dell'app (senza shift), null se non vale. B77: un istante oltre futuroMs nel futuro
  // non può esistere, è l'orologio dell'app che si è staccato da quello della pagina (sonno profondo): si riallinea subito
  // (una volta per lotto) e, se non basta, il campione si butta. Al rilevatore mai un istante nel futuro
  function stamp(k0, t, lot){
    let tp = clock.toPage(k0.t);
    if (tp != null && tp > t + NATIVI.futuroMs && !lot.sync){ lot.sync = true; try { clock.sync(3); } catch {} tp = clock.toPage(k0.t); }
    return tp != null && tp <= t + NATIVI.futuroMs ? tp : null;
  }
  // un campione dell'app al rilevatore (i colpi li guida l'app), con lo shift e sempre in avanti: dopo il passaggio dal
  // browser i campioni dell'app hanno l'istante vero, un po' prima di quello dell'evento del browser, e i primi possono
  // essere già coperti (lastFed). B77: il primo dopo un campione del browser deve venire almeno mezzo intervallo dopo: la
  // stessa lettura del sensore, già data dal browser, con lo shift cade entro pochi ms dal suo evento (prima o dopo, secondo
  // il ritardo di quell'evento) e non va data due volte; la lettura dopo cade oltre mezzo intervallo
  function feed(k0, t0p, t){
    const tp = shift ? Math.round((t0p + shift)*1000)/1000 : t0p;
    if (tp <= lastNative) return;
    lastNative = tp; lastArrival = t;
    if (tp <= lastFed + (fedByBrowser ? NATIVI.intervallo/2 : 0)) return;
    lastFed = tp; fedByBrowser = false; onSample({ ...k0, t: tp });
  }
  // avvio da capo: sensori dell'app accesi, orologio allineato, prova incrociata con il browser
  function begin(){
    let ok = false;
    try { clock = createClock(bridge, now); ok = !!bridge.sensoriAvvia() && !!clock.sync(); } catch { ok = false; }
    if (!ok){ fall('p'); return; }
    cross = createCrossCheck(check); lastNative = -Infinity; lastArrival = now(); graceUntil = lastArrival + NATIVI.graziaMs; hidden = false; shift = 0; verified = false; listening = false; flow = null;
    run(NATIVI.ogniMs); set('prova');
  }
  // i colpi tornano al browser (motivo w). 'g' e 'r': definitivo fino alla pagina nuova, sensori dell'app spenti. 'f' e 'p'
  // (B77): si riprova. Con 'f' i sensori dell'app restano accesi e si ascolta (solo con la prova già passata: senza, i
  // sensori dell'app non guidano mai i colpi, alla scadenza si rifà la prova); con 'p' il ponte non si tocca fino alla
  // scadenza dell'attesa
  function fall(w){
    const t = now();
    if (w === 'g' || w === 'r'){ idle(); off(); listening = false; flow = null; set('browser', w); return; }
    // (nessun campione da quando la pagina è tornata in primo piano, o da «Riattiva i sensori»: i sensori dell'app non
    // sono ripartiti. Non è un'app che perde i campioni: si riaccendono subito, senza attesa e senza allungare le attese)
    const mai = w === 'f' && lastArrival < resumedAt;
    if (state === 'nativi'){
      // una caduta dai sensori dell'app: un gradino in più sulla scala delle cadute, da capo se l'app aveva retto stabileMs.
      // (Revisione del B77: con `mai` la scala non sale e non si azzera: il ramo qui sotto riprova già subito; azzerarla
      // faceva ripartire da 1 s, a ogni schermo spento, un'app che perde i campioni di continuo)
      falls++; away = true; awayClock(!hidden, t);
      if (since != null && t - since >= NATIVI.stabileMs) passo = 0;
      if (mai){ nextAt = kickAt = t; giro = 0; }
      else { nextAt = kickAt = t + attesa(passo); passo++; giro = passo; }
    } else {
      // avvio o prova non riusciti (non è una caduta): solo la scala delle riaccensioni
      nextAt = kickAt = mai ? t : t + attesa(giro); giro++;
    }
    listening = w === 'f' && verified; flow = null; lastNative = -Infinity;
    if (!listening) off();
    if (wanted) run(NATIVI.ascoltoMs); else idle();
    set('browser', w);
  }
  // sensori dell'app riaccesi da capo (sensoriFerma + sensoriAvvia: listener nuovi, buffer vuoto) e orologio riallineato.
  // Senza la prova passata in questa pagina si riparte dalla prova intera
  function kick(t){
    if (!verified){ off(); begin(); return; }
    let ok = false;
    try { bridge.sensoriFerma(); ok = !!bridge.sensoriAvvia() && !!clock.sync(); } catch { ok = false; }
    listening = ok; flow = null; lastNative = -Infinity;
    if (!ok) off();
    kickAt = t + attesa(giro); giro++;
  }
  // verifica breve: campioni regolari da verificaMs, al ritmo giusto, con l'ultimo fresco
  // (flow: istanti degli ultimi campioni senza buchi, quanto basta a coprire verificaMs: conta solo l'ultimo tratto)
  function note(t0p){
    if (!flow || t0p - flow[flow.length - 1] > NATIVI.bucoMs){ flow = [t0p]; return; }
    flow.push(t0p);
    while (flow.length > 2 && flow[1] <= t0p - NATIVI.verificaMs) flow.shift();
  }
  const steady = t => { const last = flow[flow.length - 1], d = last - flow[0]; return d >= NATIVI.verificaMs && flow.length - 1 >= NATIVI.verificaRitmo*d/NATIVI.intervallo && t - last <= NATIVI.frescoMs; };
  // un tratto che promette: regolare fin qui (stesso ritmo della verifica) e fresco, ma non ancora lungo verificaMs. Alla
  // scadenza della riaccensione lo si lascia finire (i campioni stanno tornando da soli: riaccendere li butterebbe via)
  const building = t => { const last = flow[flow.length - 1], d = last - flow[0]; return d < NATIVI.verificaMs && flow.length - 1 >= NATIVI.verificaRitmo*d/NATIVI.intervallo && t - last <= NATIVI.frescoMs; };
  // i colpi tornano all'app: prima lo stato (racchetta.js toglie devicemotion: da qui il browser non dà più niente), poi i
  // campioni di questo lotto che vengono dopo l'ultimo del browser
  function back(t, got){
    returns++; awayClock(false, t); away = false;
    listening = false; flow = null; since = t; lastNative = -Infinity; lastArrival = t;
    run(NATIVI.ogniMs);
    set('nativi');
    for (const [k0, t0p] of got) feed(k0, t0p, t);
  }
  // sul browser dopo 'f' o 'p': si ascolta se i campioni dell'app sono tornati e, alla scadenza, si riaccendono
  function listen(t){
    if (!wanted || hidden || final()) return;
    if (listening){
      let text = null;
      try { clock.maybe(t); text = bridge.campioni(); } catch { listening = false; flow = null; off(); }
      if (text != null){
        const { persi: p, campioni } = parseBatch(text), lot = {}, got = [];
        persi += p;
        for (const k0 of campioni){
          const t0p = stamp(k0, t, lot);
          if (t0p == null || t0p <= lastNative) continue;
          lastNative = t0p; lastArrival = t; got.push([k0, t0p]);
          note(t0p);
        }
        if (flow && t - lastArrival > NATIVI.fermiMs) flow = null;
        if (flow && t >= nextAt && steady(t)){ back(t, got); return; }
      }
    }
    // (revisione del B77: anche con un flusso che c'è ma non promette. Prima solo senza flusso: un'app che dà campioni
    // radi e irregolari, uno ogni 100–500 ms, tiene `flow` sempre vivo e mai regolare, e i sensori non si riaccendevano mai)
    if (t >= kickAt && !(flow && building(t))) kick(t);
  }
  function poll(){
    const t = now();
    if (state === 'browser'){ listen(t); return; }
    if (state !== 'prova' && state !== 'nativi') return;
    let text;
    try { clock.maybe(t); text = bridge.campioni(); } catch { fall('p'); return; }
    const { persi: p, campioni } = parseBatch(text), lot = {};
    persi += p;
    for (const k0 of campioni){
      const t0p = stamp(k0, t, lot);
      if (t0p == null) continue;
      if (state === 'nativi'){ feed(k0, t0p, t); continue; }
      if (t0p <= lastNative) continue;
      lastNative = t0p; lastArrival = t;
      cross.native({ ...k0, t: t0p });
    }
    if (state === 'prova'){
      const v = cross.tick(t);
      if (v?.ok){ shift = cross.lag ?? 0; verified = true; since = t; giro = 0; set('nativi'); }
      else if (v) fall(v.why);
      // (B77: app muta durante la prova, a pagina visibile. Prima la prova aspettava per sempre e il telefono restava sul
      // browser senza un motivo; ora 'f', e alla scadenza i sensori dell'app si riaccendono e la prova riparte)
      else if (!hidden && t > graceUntil && t - lastArrival > NATIVI.provaFermiMs) fall('f');
    } else if (!hidden && t > graceUntil && t - lastArrival > NATIVI.fermiMs) fall('f');
  }
  // B77 · si riparte: ritorno in primo piano, partita nuova, «Riattiva i sensori», «Attiva i sensori» di nuovo. Si riprova
  // subito (ripresaMs: il tempo all'app di riaccendere i suoi sensori) e le riaccensioni ripartono dalla più breve. La scala
  // delle cadute NON riparte (un'app che perde i campioni di continuo tornerebbe a farlo a ogni partita): quella riparte
  // solo quando i sensori dell'app hanno retto stabileMs. Con 'g' e 'r' niente
  function again(){
    if (!bridge || !wanted || state !== 'browser' || final()) return;
    const t = now();
    giro = 0; nextAt = kickAt = t + NATIVI.ripresaMs; awayClock(!hidden, t);
    run(NATIVI.ascoltoMs);
  }
  return {
    get state(){ return state; },
    get why(){ return why; },
    // 'n' se i colpi li guidano i sensori dell'app, 'b' se li guida il browser
    get source(){ return state === 'nativi' ? 'n' : 'b'; },
    // il browser serve ancora (prova in corso): racchetta.js gli passa i suoi campioni
    get wantsBrowser(){ return state === 'prova'; },
    get feeds(){ return state === 'nativi'; },
    get persi(){ return persi; },
    // B71 (revisione): ritardo del browser sull'app misurato dalla prova (ms interi, null finché non si sa) e quello sommato
    // agli istanti dell'app quando guidano i colpi
    get lag(){ return cross?.lag ?? null; },
    get shift(){ return state === 'nativi' ? shift : 0; },
    get interval(){ return NATIVI.intervallo; },
    // B77 · per il registro, dall'apertura della pagina: [cadute dai sensori dell'app al browser, ritorni all'app, secondi
    // passati sul browser dopo una caduta (a pagina visibile e con i sensori voluti)]; null senza l'app
    get counts(){ return bridge ? [falls, returns, Math.round((awayMs + (awayFrom != null ? Math.max(0, now() - awayFrom) : 0))/1000)] : null; },
    // fondo scala dichiarato dall'app [accelerazione m/s², rotazione °/s] (infoSensori), null se non c'è
    get fullScale(){
      if (info === null && bridge && typeof bridge.infoSensori === 'function'){
        try { const j = JSON.parse(bridge.infoSensori()); const a = j?.acc?.[0], g = j?.gir?.[0]; info = fin(a) && fin(g) ? [a, g] : false; } catch { info = false; }
      }
      return info || null;
    },
    // (B77: sul browser per 'f' o 'p' non è più «niente fino alla pagina nuova»: si riparte)
    start(){
      if (!bridge) return state;
      wanted = true;
      if (state === 'off'){ lastFed = -Infinity; passo = 0; giro = 0; begin(); }
      else if (state === 'browser') again();
      return state;
    },
    // campione del browser quando i colpi li guida lui (il rilevatore lo usa comunque, come sempre): in prova va anche al
    // confronto; sempre, è l'ultimo istante dato al rilevatore (B77: al ritorno all'app si riparte da dopo)
    browser(k){
      if (state === 'prova') cross.browser(k);
      if (state !== 'nativi' && fin(k?.t) && k.t > lastFed){ lastFed = k.t; fedByBrowser = true; }
    },
    poll,
    again,
    hidden(){ hidden = true; flow = null; awayClock(false, now()); },
    // (B77: al ritorno in primo piano, se i colpi li guida il browser per 'f' o 'p', si riparte)
    visible(){ hidden = false; resumedAt = now(); graceUntil = resumedAt + NATIVI.graziaMs; try { clock?.sync(3); } catch {} again(); },
    // «Riattiva i sensori»: con l'app si riaccendono anche i suoi (B77: e se li guida il browser si riparte)
    revive(){ if (state === 'prova' || state === 'nativi'){ try { bridge.sensoriAvvia(); } catch {} resumedAt = now(); graceUntil = resumedAt + NATIVI.graziaMs; } else again(); },
    stop(){ wanted = false; idle(); off(); listening = false; flow = null; awayClock(false, now()); if (state !== 'browser') set('off'); },
  };
}
