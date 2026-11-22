// B71 (docs/b71/sensori.md) · la pagina vera del telefono-racchetta con un ponte FINTO dell’app NATPF Racchetta 1.0.5
// (sensoriVersione/sensoriAvvia/campioni/orologio/infoSensori/inUso, come MainActivity.Bridge) e gli eventi devicemotion
// del browser fatti dallo stesso movimento: il browser li dà all'istante dell'evento, l'app con l'istante vero (8 ms prima)
// e a lotti. Prova:
//   1. senza il ponte nuovo (app 1.0.4): sorgente 'off', lo stato dice sr 'b', nessuna chiamata ai sensori dell’app;
//   2. con il ponte: «Attiva i sensori» → prova (browser e app insieme) → con la rotazione passa ai sensori dell’app
//      ('nativi'), lo stato dice sr 'n' e il fondo scala, i campioni continuano (frequenza ~60 Hz, sensori vivi);
//      l’app sa che il telefono è in uso (calibrazione);
//   3. l'app smette di mandare campioni a pagina visibile → di nuovo devicemotion (sr 'b', rp 'f') e i sensori restano vivi;
//      B77 (docs/b77/sensori-app.md): non è più definitivo. La pagina riaccende i sensori dell'app per riprovare e, quando
//      dopo 2 s i campioni tornano, la sorgente torna 'n' da sola: stesso ritardo lg, conti cr [1 caduta, 1 ritorno,
//      secondi], istanti al rilevatore sempre in avanti con il solo buco della caduta;
//   4. app con la gravità al contrario → la prova lo vede e resta il browser (rp 'g'), e lì resta (nessun tentativo);
//   5. nessun errore nella pagina.
// Il ponte e il telefono sono finti: non sostituiscono la prova sul telefono vero (docs/b71/sensori.md §6).
//   CHROMIUM_PATH=… node tools/e2e/run-local.mjs natpf-sensori-nativi.mjs     (prima: npm ci --prefix tools/e2e)
import { check, launch, page, summary } from './th.mjs';

const URL0 = 'http://127.0.0.1:8765/tennis/racchetta.html#s=racchetta-tel-prova123456789&k=provanativi1234567';
const init = () => {
  window.sent = [];
  class Emitter {
    constructor(){ this.handlers = new Map(); }
    on(type, callback){ this.handlers.set(type, callback); }
    emit(type, data){ this.handlers.get(type)?.(data); }
  }
  window.Peer = class extends Emitter {
    constructor(){ super(); setTimeout(() => this.emit('open'), 0); }
    connect(){
      const conn = new Emitter();
      conn.open = true;
      window.fromGame = msg => conn.emit('data', msg);
      conn.send = data => {
        window.sent.push(data);
        if (data.t === 'hello') setTimeout(() => window.fromGame({ t: 'welcome', r: 'ripresa-prova' }), 0);
        if (data.t === 'ping') setTimeout(() => window.fromGame({ t: 'pong', c: data.c }), 0);
      };
      conn.close = () => { conn.open = false; };
      setTimeout(() => conn.emit('open'), 0);
      return conn;
    }
    destroy(){ this.destroyed = true; }
  };
  // movimento del telefono: in verticale, fermo per 1,5 s dall'avvio dei sensori, poi oscillazioni attorno a gamma
  const r1 = v => Math.round(v*10)/10;
  window.motionFrom = null;
  window.motion = t => {
    const u = window.motionFrom == null ? 0 : t - window.motionFrom, s = u > 1500 ? Math.sin((u - 1500)/1000*2*Math.PI*1.4) : 0;
    const rot = [r1(0.4*Math.sin(t/37) + 50*s), -0.4, r1(0.3 + 380*s*Math.abs(s))], acc = [r1(-3*s), r1(0.4*s), 0.2];
    return { rot, acc, accG: [r1(0.3 + acc[0]), r1(9.4 + acc[1]), r1(1.4 + acc[2])] };
  };
  window.motionTick = setInterval(() => {
    const m = window.motion(performance.now() - 8);
    dispatchEvent(new DeviceMotionEvent('devicemotion', { rotationRate: { alpha: m.rot[0], beta: m.rot[1], gamma: m.rot[2] }, acceleration: { x: m.acc[0], y: m.acc[1], z: m.acc[2] },
      accelerationIncludingGravity: { x: m.accG[0], y: m.accG[1], z: m.accG[2] }, interval: 16 }));
  }, 16);
};
// ponte finto dell’app 1.0.5: campioni dello stesso movimento all'istante vero, testo di CampioniNativi.svuota
const bridge = ({ flipG = false } = {}) => {
  const OFF = 987654321.5, q = [];
  window.app = { calls: { avvia: 0, ferma: 0, campioni: 0 }, inUso: [], on: false, mute: false };
  const tenth = v => Math.round(v*10);
  setInterval(() => {
    if (!window.app.on || window.app.mute) return;
    const t = performance.now() - 8, m = window.motion(t), g = flipG ? m.accG.map(v => -v) : m.accG;
    q.push([Math.round((t + OFF)*1000), ...g.map(tenth), ...m.acc.map(tenth), ...m.rot.map(tenth)].join(','));
  }, 16);
  window.NATPFApp = {
    lock(){}, version: () => '1.0.5', stato: () => '{"rssi":-58,"ghz":5,"mbps":433,"batt":80,"carica":0,"fissa":1,"spenti":0}',
    sensoriVersione: () => 1,
    sensoriAvvia(){ window.app.calls.avvia++; window.app.on = true; if (window.motionFrom == null) window.motionFrom = performance.now(); return true; },
    sensoriFerma(){ window.app.calls.ferma++; window.app.on = false; },
    campioni(){ window.app.calls.campioni++; const s = ['0', ...q.splice(0)].join(';'); return s; },
    orologio: () => performance.now() + OFF,
    infoSensori: () => '{"p":1,"us":16667,"acc":[78.5,0.0024,2404,0],"gir":[2000.0,0.0610,2404,300],"lin":[78.5,0.0024,2404,0]}',
    inUso(v){ window.app.inUso.push(v); },
  };
};
// pagina vera del telefono con lo script iniziale (il ponte c'è prima degli script della pagina, come nella WebView con
// addJavascriptInterface)
const open = async script => page(browser, URL0, { w: 390, h: 844, mobile: true, init: script });
const st = () => window.sent.filter(m => m.t === 'st').at(-1) || null;

const browser = await launch();
try {
  // 1. app 1.0.4: il percorso di sempre
  {
    const { p, errs } = await open(`(${init})(); window.NATPFApp = { lock(){}, version: () => '1.0.4', stato: () => '{"batt":80}' };`);
    await p.waitForFunction(() => window.__racchetta?.state.linkState === 'on', null, { timeout: 15000 });
    await p.locator('#enable').tap();
    await p.waitForTimeout(2500);
    const r = await p.evaluate(`({ s: __racchetta.state, st: (${st})() })`);
    check('app 1.0.4 (o Chrome): sorgente «off», i sensori del browser come sempre', r.s.sorgente === 'off' && ['cal', 'ready', 'idle'].includes(r.s.sensor), JSON.stringify(r.s));
    check('lo stato dice sr «b», niente fondo scala né motivo, sensori vivi', r.st?.sr === 'b' && !r.st.fs && !r.st.rp && r.st.sa != null && r.st.sa < 200, JSON.stringify(r.st));
    // (B77: senza il ponte nuovo niente conti delle cadute nello stato: il messaggio è quello di sempre)
    check('B77: senza il ponte dei sensori lo stato non ha i conti cr', r.st && !('cr' in r.st) && r.s.conti === null, JSON.stringify(r.st) + ' ' + JSON.stringify(r.s.conti));
    check('nessun errore (app 1.0.4)', !errs.length, errs.join(' | ').slice(0, 300));
    await p.context().close();
  }
  // 1b. B77 · Chrome senza l'app (per esempio l'Android 10 che si è collegato dopo il riavvio del PC dello stand il 21/11):
  // nessun ponte, niente del percorso dei sensori dell'app, nemmeno dopo qualche secondo e un ritorno in primo piano
  {
    const { p, errs } = await open(`(${init})();`);
    await p.waitForFunction(() => window.__racchetta?.state.linkState === 'on', null, { timeout: 15000 });
    await p.locator('#enable').tap();
    await p.waitForTimeout(2500);
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await p.waitForTimeout(1500);
    const r = await p.evaluate(`({ s: __racchetta.state, st: (${st})(), app: typeof window.NATPFApp })`);
    const chiavi = Object.keys(r.st || {}).filter(k => ['cr', 'fs', 'rp', 'lg', 'ap'].includes(k));
    check('B77: Chrome senza app: sorgente «off», nessun conto, sensori del browser vivi (sr «b»)', r.app === 'undefined' && r.s.sorgente === 'off' && r.s.ripiego == null && r.s.conti === null && r.st?.sr === 'b' && r.st.sa != null && r.st.sa < 200, JSON.stringify(r.s));
    check('B77: Chrome senza app: lo stato non ha nessun campo dei sensori dell’app (cr, fs, rp, lg, ap)', r.st && chiavi.length === 0, JSON.stringify(r.st));
    check('nessun errore (Chrome senza app)', !errs.length, errs.join(' | ').slice(0, 300));
    await p.context().close();
  }
  // 2–3. app 1.0.5: prova, sensori dell’app, poi l'app che si ferma
  {
    const { p, errs } = await open(`(${init})(); (${bridge})();`);
    await p.waitForFunction(() => window.__racchetta?.state.linkState === 'on', null, { timeout: 15000 });
    await p.locator('#enable').tap();
    await p.waitForFunction(() => __racchetta.state.sorgente === 'prova', null, { timeout: 5000 }).catch(() => {});
    const a = await p.evaluate(() => ({ s: __racchetta.state.sorgente, calls: { ...window.app.calls } }));
    check('app 1.0.5: «Attiva i sensori» accende i sensori dell’app e parte la prova con il browser', a.s === 'prova' && a.calls.avvia >= 1, JSON.stringify(a));
    await p.waitForFunction(() => __racchetta.state.sorgente === 'nativi', null, { timeout: 12000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const b = await p.evaluate(`({ s: __racchetta.state, st: (${st})(), calls: { ...window.app.calls }, inUso: window.app.inUso.slice() })`);
    check('con il movimento la prova passa ai sensori dell’app («nativi»)', b.s.sorgente === 'nativi', JSON.stringify(b.s));
    check('lo stato dice sr «n» e il fondo scala dell’app [78,5 m/s², 2000 °/s]', b.st?.sr === 'n' && JSON.stringify(b.st.fs) === '[78.5,2000]', JSON.stringify(b.st));
    check('i campioni dell’app arrivano al rilevatore: sensori vivi, ~60 Hz', b.st?.sa != null && b.st.sa < 200 && b.st.hz >= 50 && b.st.hz <= 70, `sa ${b.st?.sa} hz ${b.st?.hz}`);
    // B71 revisione: la prova misura il ritardo del browser sull'app (qui almeno gli 8 ms del ponte finto, più l'attesa
    // dell'evento del browser) e lo stato lo dice (lg, ms interi)
    check('lo stato dice il ritardo del browser sull’app misurato dalla prova (lg, 0–40 ms)', Number.isInteger(b.st?.lg) && b.st.lg >= 0 && b.st.lg <= 40, JSON.stringify(b.st?.lg));
    check('la pagina chiede i lotti all’app (~60 volte al secondo)', b.calls.campioni > 100, JSON.stringify(b.calls));
    check('l’app sa che il telefono è in uso (calibrazione)', b.inUso[0] === true, JSON.stringify(b.inUso));
    check('B77: con l’app lo stato porta i conti cr, a zero finché non cade [0, 0, 0]', JSON.stringify(b.st?.cr) === '[0,0,0]', JSON.stringify(b.st?.cr));
    // (B77: gli istanti dei campioni che arrivano al rilevatore, dal browser e dall'app, nell'ordine d'arrivo)
    await p.evaluate(() => { window.fedT = []; const det = __racchetta.det, feed = det.feed; det.feed = k => { window.fedT.push(k.t); return feed(k); }; });
    await p.waitForTimeout(400);
    // 3. l'app smette di mandare campioni (a pagina visibile): di nuovo devicemotion
    const muta = await p.evaluate(() => { window.app.mute = true; return performance.now(); });
    await p.waitForFunction(() => __racchetta.state.sorgente === 'browser', null, { timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const c = await p.evaluate(`({ s: __racchetta.state, st: (${st})(), calls: { ...window.app.calls } })`);
    // (B77: 1 s dopo la caduta, senza campioni, la pagina riaccende i sensori dell'app da capo: sensoriFerma + sensoriAvvia)
    check('app ferma a pagina visibile: di nuovo il browser (rp «f»); la pagina riaccende i sensori dell’app per riprovare', c.s.sorgente === 'browser' && c.s.ripiego === 'f' && c.calls.ferma >= 1 && c.calls.avvia >= 2, JSON.stringify(c.s) + JSON.stringify(c.calls));
    check('dopo il ritorno al browser i sensori restano vivi (sr «b», ultimo campione recente)', c.st?.sr === 'b' && c.st.rp === 'f' && c.st.sa != null && c.st.sa < 200, JSON.stringify(c.st));
    check('B77: lo stato conta la caduta (cr [1, 0, secondi sul browser])', c.st?.cr?.[0] === 1 && c.st.cr[1] === 0 && c.st.cr[2] >= 0 && c.st.cr[2] <= 3, JSON.stringify(c.st?.cr));
    // B77 · l'app ha perso i campioni per 2 s e poi torna: la sorgente torna «n» da sola (prima restava «b» fino alla
    // pagina nuova: 118 partite sui sensori del browser il 21/11)
    const torna = await p.evaluate(async muta => { while (performance.now() - muta < 2000) await new Promise(r => setTimeout(r, 20)); window.app.mute = false; return performance.now(); }, muta);
    await p.waitForFunction(() => __racchetta.state.sorgente === 'nativi', null, { timeout: 8000 }).catch(() => {});
    const tornata = await p.evaluate(() => performance.now());
    await p.waitForTimeout(1500);
    const e = await p.evaluate(`({ s: __racchetta.state, st: (${st})(), calls: { ...window.app.calls }, fedT: window.fedT.slice() })`);
    check('B77: i campioni dell’app tornano dopo 2 s → la sorgente torna «nativi» da sola, in meno di 1,5 s', e.s.sorgente === 'nativi' && e.s.ripiego == null && tornata - torna < 1500, `${JSON.stringify(e.s.sorgente)} ${JSON.stringify(e.s.ripiego)} dopo ${Math.round(tornata - torna)} ms`);
    check('B77: lo stato dice di nuovo sr «n», senza motivo, con lo stesso ritardo lg di prima', e.st?.sr === 'n' && !e.st.rp && e.st.lg === b.st.lg, JSON.stringify(e.st));
    check('B77: conti cr [1 caduta, 1 ritorno, 2–4 s sul browser]', e.st?.cr?.[0] === 1 && e.st.cr[1] === 1 && e.st.cr[2] >= 2 && e.st.cr[2] <= 4 && JSON.stringify(e.s.conti) === JSON.stringify(e.st.cr), JSON.stringify(e.st?.cr));
    // (frequenza dal conto vero dei campioni dell'ultimo secondo, sq: la media mobile hz risente dei timer di questa prova
    // quando la macchina è carica; intervallo dichiarato 16,7 ms = campioni dell'app)
    const hzVero = e.st?.sq?.[1] > 0 ? e.st.sq[0]*1000/e.st.sq[1] : 0;
    check('B77: di nuovo i campioni dell’app al rilevatore: sensori vivi, ~60 Hz', e.st?.sa != null && e.st.sa < 200 && hzVero >= 50 && hzVero <= 70 && e.st.sq[4] === 16.7 && e.calls.campioni > c.calls.campioni + 60, `sa ${e.st?.sa} sq ${JSON.stringify(e.st?.sq)} hz ${e.st?.hz}`);
    // il rilevatore riceve gli istanti sempre in avanti; un solo buco, quello della caduta (≥ 0,5 s senza campioni
    // dell'app); al ritorno all'app nessun buco e nessun campione due volte
    const dt = e.fedT.slice(1).map((t, i) => t - e.fedT[i]), buchi = dt.filter(d => d > 250);
    check('B77: istanti al rilevatore sempre in avanti', e.fedT.length > 200 && dt.every(d => d > 0), `${e.fedT.length} campioni, minimo ${Math.min(...dt)}`);
    check('B77: un solo buco, quello della caduta (0,5–0,8 s); nessuno al ritorno all’app', buchi.length === 1 && buchi[0] >= 500 && buchi[0] < 800, JSON.stringify(buchi.map(Math.round)));
    const attorno = e.fedT.filter(t => t > tornata - 400 && t < tornata + 400), passi = attorno.slice(1).map((t, i) => t - attorno[i]);
    check('B77: attorno al ritorno i campioni continuano al ritmo di prima (nessun salto oltre 100 ms)', attorno.length >= 30 && Math.max(...passi) < 100, `${attorno.length} campioni, salto più lungo ${Math.round(Math.max(...passi))} ms`);
    check('nessun errore nella pagina (app 1.0.5)', !errs.length, errs.join(' | ').slice(0, 300));
    await p.context().close();
  }
  // 4. gravità al contrario dall'app: resta il browser
  {
    const { p, errs } = await open(`(${init})(); (${bridge})({ flipG: true });`);
    await p.waitForFunction(() => window.__racchetta?.state.linkState === 'on', null, { timeout: 15000 });
    await p.locator('#enable').tap();
    await p.waitForFunction(() => __racchetta.state.sorgente === 'browser', null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(1200);
    const d = await p.evaluate(`({ s: __racchetta.state, st: (${st})() })`);
    check('app con la gravità al contrario: la prova lo vede e resta il browser (rp «g»)', d.s.sorgente === 'browser' && d.s.ripiego === 'g', JSON.stringify(d.s));
    check('con il browser i sensori sono vivi', d.st?.sr === 'b' && d.st.sa != null && d.st.sa < 200, JSON.stringify(d.st));
    // B77: «g» resta definitivo (la prova ha visto sensori diversi): nessun tentativo, nemmeno dopo qualche secondo
    const prima = await p.evaluate(() => ({ ...window.app.calls }));
    await p.waitForTimeout(3500);
    const f = await p.evaluate(`({ s: __racchetta.state, st: (${st})(), calls: { ...window.app.calls } })`);
    check('B77: con «g» nessun tentativo di tornare all’app (ponte lasciato stare, conti a zero)', f.s.sorgente === 'browser' && f.s.ripiego === 'g' && f.calls.avvia === prima.avvia && f.calls.campioni === prima.campioni && JSON.stringify(f.st?.cr) === '[0,0,0]', JSON.stringify(f.s) + JSON.stringify(f.calls) + JSON.stringify(prima));
    check('nessun errore (gravità al contrario)', !errs.length, errs.join(' | ').slice(0, 300));
    await p.context().close();
  }
} catch (e){ check('prova dei sensori dell\'app', false, String(e.stack || e)); }
finally { await browser.close(); }
summary();
