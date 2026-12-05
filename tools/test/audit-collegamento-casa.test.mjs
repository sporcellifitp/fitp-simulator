// Audit per il lancio (docs/audit-lancio) · collegamento telefono ↔ gioco via internet, giocando da casa.
//  1. canale veloce senza ritrasmissioni sulla connessione principale (hello.fu → welcome.fu), solo nel prodotto per casa;
//  2. orologio che si accorge del telefono rimasto sospeso (salto);
//  3. tentativi di ricollegamento senza fine a casa, più radi dopo il decimo;
//  4. blocco dei tocchi tolto mentre il collegamento è giù (a casa), così «Riprova» si vede e si tocca.
// In fiera (createPhoneLink senza casa, pagina senza ed=generico) tutto resta com'era: lo dicono le prove «fiera» qui sotto.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createClock } from '../../site/js/tennis/pairing.js';
import { retryPlan, RETRY, suspectSeen, SUSPECT_MS, lifeCheck, LIFE } from '../../site/js/tennis/link-life.js';
import { touchLockActive } from '../../site/js/tennis/phone-touch-lock.js';

class Emitter {
  constructor(){ this.h = {}; }
  on(k, f){ (this.h[k] ||= []).push(f); return this; }
  emit(k, v){ for (const f of this.h[k] || []) f(v); }
}
class FakeConn extends Emitter {
  constructor(peer){ super(); this.peer = peer; this.open = true; this.sent = []; this.peerConnection = { nome: 'pc-' + peer }; }
  send(m){ this.sent.push(m); }
  close(){ this.open = false; this.emit('close'); }
}
class FakePeer extends Emitter {
  constructor(){ super(); this.destroyed = false; FakePeer.last = this; setTimeout(() => this.emit('open'), 0); }
  destroy(){ this.destroyed = true; }
}
// canale veloce finto: registra su quale connessione nasce, cosa parte, se è stato chiuso
function fakeFast(){
  const made = [];
  const open = (pc, opts) => { const f = { pc, opts, ready: true, sent: [], closed: false, stats: { sent: 0 }, send(m){ if (this.closed || !this.ready) return false; this.sent.push(m); return true; }, close(){ this.closed = true; } }; made.push(f); return f; };
  return { made, open };
}
async function gioco({ casa, hello = {} } = {}){
  globalThis.window = { Peer: FakePeer };
  globalThis.location = { search: '', href: 'http://127.0.0.1/' };
  const { createPhoneLink, CLOCK_STEP_MS } = await import('../../site/js/tennis/link.js');
  const F = fakeFast();
  const link = createPhoneLink({ casa, openFast: F.open }), swings = [];
  link.on('swing', s => swings.push(s));
  await link.start();
  const main = new FakeConn('phone-1');
  FakePeer.last.emit('connection', main);
  main.emit('data', { t: 'hello', v: 2, k: link.token, ...hello });
  return { link, main, swings, F, CLOCK_STEP_MS };
}
const sw = n => ({ t: 'sw', n, pk: 1000 + n, lat: 30, p: .7, dir: 1, l: 0 });

test('casa: il telefono chiede il canale veloce (fu) → il gioco lo apre sulla connessione principale e lo dice nel benvenuto', async () => {
  const { link, main, swings, F } = await gioco({ casa: true, hello: { fu: 1 } });
  try {
    assert.deepEqual({ t: main.sent[0].t, f: main.sent[0].f, fu: main.sent[0].fu }, { t: 'welcome', f: 1, fu: 1 });
    assert.equal(F.made.length, 1);
    assert.equal(F.made[0].pc, main.peerConnection, 'stessa connessione WebRTC, nessuna seconda connessione');
    // colpo: copie dal canale veloce e dal canale affidabile → una volta sola, contata sulla strada veloce
    F.made[0].opts.onText(sw(1)); main.emit('data', sw(1)); F.made[0].opts.onText(sw(1));
    assert.equal(swings.length, 1);
    assert.deepEqual(link.stats().swings, { fast: 1, reliable: 0, dup: 2 });
    // piatto: il più recente vince anche qui
    F.made[0].opts.onText({ t: 'fo', k: 500, y: 10, p: 0, r: 0 });
    F.made[0].opts.onText({ t: 'fo', k: 480, y: -40, p: 0, r: 0 });
    assert.equal(link.face().yaw, 10);
    assert.ok(link.stats().veloce, 'le misure del canale veloce stanno nella diagnostica');
  } finally { link.stop(); }
});

test('casa: telefono con la pagina di prima (senza fu) → nessun canale veloce, benvenuto come prima', async () => {
  const { link, main, F } = await gioco({ casa: true });
  try {
    assert.equal(main.sent[0].t, 'welcome');
    assert.equal('fu' in main.sent[0], false);
    assert.equal(F.made.length, 0);
    assert.equal('veloce' in link.stats(), false);
  } finally { link.stop(); }
});

test('fiera: anche se un telefono lo chiede il canale veloce non nasce, il benvenuto resta quello di prima', async () => {
  const { link, main, F } = await gioco({ casa: false, hello: { fu: 1 } });
  try {
    assert.deepEqual(Object.keys(main.sent[0]).sort(), ['f', 'r', 't']);
    assert.equal(F.made.length, 0);
  } finally { link.stop(); }
});

test('casa: il browser non permette il canale (openFastChannel → null) → benvenuto senza fu, si resta sulla strada di prima', async () => {
  globalThis.window = { Peer: FakePeer };
  globalThis.location = { search: '', href: 'http://127.0.0.1/' };
  const { createPhoneLink } = await import('../../site/js/tennis/link.js');
  const link = createPhoneLink({ casa: true, openFast: () => null });
  try {
    await link.start();
    const main = new FakeConn('phone-1');
    FakePeer.last.emit('connection', main);
    main.emit('data', { t: 'hello', v: 2, k: link.token, fu: 1 });
    assert.equal(main.sent[0].t, 'welcome');
    assert.equal('fu' in main.sent[0], false);
  } finally { link.stop(); }
});

test('casa: il canale veloce muore con il suo telefono (ricollegamento, chiusura, stop) e i suoi messaggi tardivi non contano', async () => {
  const { link, main, swings, F } = await gioco({ casa: true, hello: { fu: 1 } });
  try {
    const again = new FakeConn('phone-2');
    FakePeer.last.emit('connection', again);
    again.emit('data', { t: 'hello', v: 2, r: main.sent[0].r, fu: 1 });
    assert.equal(F.made.length, 2);
    assert.equal(F.made[0].closed, true, 'quello della connessione di prima è chiuso');
    assert.equal(F.made[1].pc, again.peerConnection);
    F.made[0].opts.onText(sw(7));
    assert.equal(swings.length, 0, 'un messaggio dal canale del collegamento di prima non vale');
    again.close();
    assert.equal(F.made[1].closed, true, 'connessione chiusa → canale chiuso');
  } finally { link.stop(); }
});

test('orologio: telefono sospeso qualche secondo con il collegamento vivo → la differenza nuova vale subito (prima: dopo 12 scambi)', () => {
  const casa = createClock(12, { stepMs: 40 }), prima = createClock();
  for (const c of [casa, prima]) for (let i = 0; i < 12; i++) c.add(1000*i, 1000*i + 500 + 10, 1000*i + 20);   // viaggio 20 ms, differenza 500
  assert.equal(Math.round(casa.best.off), 500); assert.equal(Math.round(prima.best.off), 500);
  // il telefono ha dormito 8 s: il suo orologio è rimasto indietro di 8000 ms; ora la rete è un po' più lenta (60 ms)
  for (const c of [casa, prima]) c.add(20000, 20000 + 500 - 8000 + 30, 20060);
  assert.equal(Math.round(casa.best.off), -7500, 'con il controllo del salto la differenza è quella nuova');
  assert.equal(casa.steps, 1);
  assert.equal(Math.round(prima.best.off), 500, 'senza (fiera): resta la vecchia finché gli scambi di prima non escono');
  assert.equal(prima.steps, 0);
});

test('orologio: la rete che ballonzola non è un salto (differenze entro metà della somma dei viaggi più il margine)', () => {
  const c = createClock(12, { stepMs: 40 });
  c.add(0, 505, 10);                 // viaggio 10, differenza 500
  c.add(1000, 1500 + 290, 1300);     // viaggio 300 tutto all'andata: differenza 640, lontana 140 ≤ (300+10)/2 + 40
  c.add(2000, 2500 + 10, 2300);      // viaggio 300 tutto al ritorno: differenza 360
  assert.equal(c.steps, 0);
  assert.equal(c.samples, 3);
  assert.equal(Math.round(c.best.off), 500, 'vale ancora lo scambio più veloce');
});

test('ricollegamento a casa: senza fine; i primi dieci come prima (1–6 s), poi uno ogni 10 s. Via internet in fiera si ferma a dieci', () => {
  for (let t = 0; t < RETRY.tries; t++) assert.deepEqual(retryPlan({ tries: t, casa: true }), retryPlan({ tries: t }), 'i primi dieci identici');
  assert.deepEqual(retryPlan({ tries: 10 }), { again: false, waitMs: null });
  assert.deepEqual(retryPlan({ tries: 10, casa: true }), { again: true, waitMs: RETRY.casaMs });
  assert.deepEqual(retryPlan({ tries: 500, casa: true }), { again: true, waitMs: 10000 });
  // LAN e stand: come prima anche con casa (attese fino a 6 s)
  assert.deepEqual(retryPlan({ tries: 50, casa: true, lan: true }), retryPlan({ tries: 50, lan: true }));
  assert.deepEqual(retryPlan({ tries: 50, stand: true }), { again: true, waitMs: 6000 });
});

test('blocco dei tocchi: a casa con il collegamento giù si toglie (sotto ci sono il motivo e «Riprova»)', () => {
  const base = { requested: true, paired: true, sensor: 'ready' };
  assert.equal(touchLockActive(base), true);
  assert.equal(touchLockActive({ ...base, linkDown: true }), false);
});

/* ---------- pagina del telefono: le funzioni vere, estratte da racchetta.js ---------- */
const source = fs.readFileSync(new URL('../../site/js/tennis/racchetta.js', import.meta.url), 'utf8');
const strada = source.slice(source.indexOf('const sendFast = m => {'), source.indexOf('/* ---------- B41 · telefono dello stand ---------- */'));
function telefono({ veloceNasce = true } = {}){
  const timers = [], made = [], second = [];
  const sandbox = {
    isLanMode: () => false, performance: { now: () => 123 }, Math, Number, det: { seen: [], setExpect(d){ this.seen.push(d); } },
    setTimeout: (fn, ms) => { const t = { fn, ms }; timers.push(t); return t; }, clearTimeout: t => { const i = timers.indexOf(t); if (i >= 0) timers.splice(i, 1); },
    openFastChannel: (pc, opts) => { if (!veloceNasce) return null; const f = { pc, opts, ready: false, sent: [], closed: false, send(m){ if (!this.ready) return false; this.sent.push(m); return true; }, close(){ this.closed = true; } }; made.push(f); return f; },
  };
  vm.createContext(sandbox);
  vm.runInContext(`let fast=null,fastOk=true,veloce=null,veloceT=null,lastRx=0;const VELOCE_WAIT_MS=3000;
    const pair={session:'game'};
    const peer={destroyed:false,connect(id,o){const f={o,open:true,sent:[],h:{},on(k,fn){this.h[k]=fn;},send(m){this.sent.push(m);},close(){this.open=false;}};globalThis.second.push(f);return f;}};
    const conn={open:true,peerConnection:{nome:'pc'}};
    ${strada}
    globalThis.api={sendFast,openVeloce,openFast,closeFast,onExpect,det,conn,get lastRx(){return lastRx},get veloce(){return veloce},get fast(){return fast}};`, Object.assign(sandbox, { second }));
  // (scatta la prima attesa in corso, come farebbe il tempo)
  const scatta = () => timers.shift().fn();
  // (gli oggetti nati nel contesto di prova hanno un altro Array: si confrontano come testo)
  const j = v => JSON.parse(JSON.stringify(v));
  return { api: sandbox.api, timers, made, second, scatta, j };
}

test('telefono: canale veloce pronto → piatto e copie dei colpi passano di lì; coda piena = saltato, non rimandato sul canale affidabile', () => {
  const T = telefono();
  T.api.openVeloce(T.api.conn);
  assert.equal(T.made.length, 1); assert.equal(T.made[0].pc, T.api.conn.peerConnection);
  assert.equal(T.second.length, 0, 'nessuna seconda connessione');
  assert.equal(T.api.sendFast({ t: 'fo' }), false, 'non ancora pronto: chi chiama usa il canale affidabile');
  T.made[0].ready = true;
  assert.equal(T.api.sendFast({ t: 'fo', k: 1 }), true);
  assert.deepEqual(T.made[0].sent, [{ t: 'fo', k: 1 }]);
  T.made[0].send = () => false;       // coda piena
  assert.equal(T.api.sendFast({ t: 'fo', k: 2 }), true, 'true lo stesso: non deve tornare sul canale affidabile');
  // battito del gioco sul canale veloce: segno di vita
  T.made[0].opts.onText({ t: 'hb' });
  assert.equal(T.api.lastRx, 123);
});

test('telefono: canale veloce mai pronto (gioco o browser che non lo ha) → dopo 3 s si apre la seconda connessione di prima', () => {
  const T = telefono();
  T.api.openVeloce(T.api.conn);
  assert.equal(T.timers.length, 1); assert.equal(T.timers[0].ms, 3000);
  T.scatta();
  assert.equal(T.second.length, 1, 'seconda connessione aperta');
  assert.equal(T.second[0].o.reliable, false);
  assert.equal(T.made[0].closed, false, 'il canale veloce resta: può ancora diventare pronto');
  assert.equal(T.api.sendFast({ t: 'fo', k: 1 }), true);
  assert.deepEqual(T.j(T.second[0].sent), [{ t: 'fo', k: 1 }]);
  // diventa pronto più tardi: da lì in poi si usa lui
  T.made[0].ready = true;
  T.api.sendFast({ t: 'fo', k: 2 });
  assert.deepEqual(T.made[0].sent, [{ t: 'fo', k: 2 }]);
  assert.equal(T.second[0].sent.length, 1);
});

test('telefono: se il canale è pronto in tempo la seconda connessione non si apre; closeFast chiude tutto e ferma l’attesa', () => {
  const T = telefono();
  T.api.openVeloce(T.api.conn);
  T.made[0].ready = true;
  T.scatta();
  assert.equal(T.second.length, 0);
  T.api.openVeloce(T.api.conn);
  assert.equal(T.made[0].closed, true, 'collegamento nuovo: il canale di prima è chiuso');
  T.api.closeFast();
  assert.equal(T.made[1].closed, true);
  assert.equal(T.timers.length, 0);
  assert.equal(T.api.veloce, null);
});

test('telefono: il browser non crea il canale → subito la seconda connessione, come prima', () => {
  const T = telefono({ veloceNasce: false });
  T.api.openVeloce(T.api.conn);
  assert.equal(T.second.length, 1);
  assert.equal(T.api.veloce, null);
});

test('telefono: fu nel saluto solo a casa e via internet; canale veloce solo se il gioco risponde fu; piatto a ogni campione solo con il canale pronto', () => {
  assert.match(source, /const fu = CASA && !isLanMode\(\) \? \{ fu: 1 \} : \{\};/);
  assert.match(source, /if \(d\.fu === 1 && CASA && !isLanMode\(\)\) openVeloce\(c\); else openFast\(\);/);
  assert.match(source, /k\.t - lastFaceSent >= \(isLanMode\(\) \|\| veloce\?\.ready \? 0 : 33\)/);
  assert.match(source, /retryPlan\(\{ tries, stand: !!pair\?\.stand, lan: isLanMode\(\), casa: CASA \}\)/);
  assert.match(source, /linkDown: CASA && linkState === 'lost'/);
});

test('rete cambiata da collegati (casa): il silenzio concesso scende a 4 s; se il gioco risponde non succede niente', () => {
  // il gioco si è fatto sentire 200 ms fa; la rete cambia adesso
  const now = 50000, seen = suspectSeen({ lastSeen: now - 200, now });
  assert.equal(seen, now - (LIFE.silentMs - SUSPECT_MS));
  // il gioco tace: a 3,5 s ancora niente, a 4,5 s il controllo di vita chiude (prima: a 10 s)
  assert.equal(lifeCheck({ now: now + 3500, lastSeen: seen, prevTick: now + 2500 }).drop, false);
  assert.equal(lifeCheck({ now: now + 4500, lastSeen: seen, prevTick: now + 3500 }).drop, true);
  assert.equal(lifeCheck({ now: now + 4500, lastSeen: now - 200, prevTick: now + 3500 }).drop, false, 'senza il sospetto: si aspettavano i 10 s');
  // il gioco risponde dopo 300 ms (lastRx torna a adesso): tutto come prima
  assert.equal(lifeCheck({ now: now + 9000, lastSeen: now + 300, prevTick: now + 8000 }).drop, false);
  // un silenzio già più lungo di così non si accorcia (non si regala tempo)
  assert.equal(suspectSeen({ lastSeen: now - 9000, now }), now - 9000);
});

test('telefono: il sospetto scatta solo a casa, via internet, da collegati; su «online», cambio del tipo di rete, strada «disconnected»', () => {
  assert.match(source, /const suspect = \(\) => \{\n  if \(!CASA \|\| isLanMode\(\) \|\| linkState !== 'on' \|\| !\(conn && conn\.open\)\) return;/);
  assert.match(source, /addEventListener\('online', \(\) => \{ netChangedAt = performance\.now\(\); kick\(\); suspect\(\); \}\);/);
  assert.match(source, /netKind = t; kick\(\); suspect\(\); \}/);
  assert.match(source, /if \(CASA && st === 'disconnected' && c === conn\) suspect\(\);/);
});

/* ---------- pagina del gioco ricaricata: il telefono rientra da solo (solo a casa) ---------- */
test('verso atteso del colpo (ex): a casa va anche sul canale veloce con un contatore; in fiera e senza canale resta com’era', async () => {
  const A = await gioco({ casa: true, hello: { fu: 1 } });
  try {
    A.main.sent.length = 0;
    A.link.send({ t: 'ex', d: 1 }); A.link.send({ t: 'ex', d: -1 }); A.link.send({ t: 'ph', ph: 'play' });
    assert.deepEqual(A.F.made[0].sent.filter(m => m.t === 'ex'), [{ t: 'ex', d: 1, n: 1 }, { t: 'ex', d: -1, n: 2 }]);
    assert.deepEqual(A.main.sent, [{ t: 'ex', d: 1, n: 1 }, { t: 'ex', d: -1, n: 2 }, { t: 'ph', ph: 'play' }], 'la copia sul canale ordinato resta, gli altri messaggi solo lì');
    A.F.made[0].ready = false; A.link.send({ t: 'ex', d: 0 });
    assert.deepEqual(A.main.sent.at(-1), { t: 'ex', d: 0 }, 'canale non pronto: come prima, senza contatore');
  } finally { A.link.stop(); }
  const B = await gioco({ casa: false, hello: { fu: 1 } });
  try {
    B.main.sent.length = 0; B.link.send({ t: 'ex', d: 1 });
    assert.deepEqual(B.main.sent, [{ t: 'ex', d: 1 }]); assert.equal(B.F.made.length, 0);
  } finally { B.link.stop(); }
});

test('telefono: del verso atteso vale il più nuovo (la copia in ritardo del canale ordinato non rimette quello di prima)', () => {
  const T = telefono();
  T.api.openVeloce(T.api.conn); T.made[0].ready = true;
  T.made[0].opts.onText({ t: 'ex', d: 1, n: 1 });
  T.made[0].opts.onText({ t: 'ex', d: -1, n: 3 });       // il 2 si è perso
  T.api.onExpect({ t: 'ex', d: 1, n: 1 });               // copie in ritardo dal canale ordinato
  T.api.onExpect({ t: 'ex', d: 0, n: 2 });
  T.api.onExpect({ t: 'ex', d: -1, n: 3 });
  assert.deepEqual(T.j(T.api.det.seen), [1, -1]);
  T.api.onExpect({ t: 'ex', d: 1 });                     // gioco di prima (senza contatore): vale sempre
  assert.deepEqual(T.j(T.api.det.seen), [1, -1, 1]);
  // collegamento nuovo (gioco ricaricato: il contatore riparte da 1)
  T.api.openVeloce(T.api.conn); T.made[1].ready = true;
  T.made[1].opts.onText({ t: 'ex', d: 0, n: 1 });
  assert.deepEqual(T.j(T.api.det.seen), [1, -1, 1, 0]);
});

test('telefono a casa via internet: indirizzo a caso scelto dal telefono (una richiesta in meno al server di collegamento); in fiera e in LAN come prima', async () => {
  assert.match(source, /peer = CASA && !isLanMode\(\) \? new Peer\(newSessionId\(undefined, 'mano-'\), peerConfig\(\)\) : new Peer\(peerConfig\(\)\);/);
  const { newSessionId } = await import('../../site/js/tennis/pairing.js');
  const a = newSessionId(undefined, 'mano-'), b = newSessionId(undefined, 'mano-');
  assert.match(a, /^mano-[A-Za-z0-9]{26}$/, 'formato accettato dalla libreria (lettere e cifre, trattino in mezzo)');
  assert.notEqual(a, b, 'nuovo a ogni tentativo');
});

function memoria(){ const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), m }; }

test('memoria della scheda: indirizzo e chiave di ripresa valgono 12 ore; dati rovinati o vecchi non valgono', async () => {
  const { sessionMemo, MEMO_KEY, MEMO_MS } = await import('../../site/js/tennis/link.js');
  let t = 1000; const store = memoria(), memo = sessionMemo(store, () => t);
  assert.equal(memo.load(), null);
  memo.save('racchetta-abc123def456', 'chiavediripresa1234');
  assert.deepEqual(memo.load(), { session: 'racchetta-abc123def456', resume: 'chiavediripresa1234' });
  t += MEMO_MS + 1; assert.equal(memo.load(), null, 'dopo 12 ore non vale più');
  t = 1000; store.setItem(MEMO_KEY, '{"session":"x","resume":"y","at":1000}'); assert.equal(memo.load(), null, 'indirizzo non valido');
  store.setItem(MEMO_KEY, 'non json'); assert.equal(memo.load(), null);
  memo.save('racchetta-abc123def456', 'chiavediripresa1234'); memo.clear(); assert.equal(memo.load(), null);
  assert.equal(sessionMemo(null).load(), null, 'senza memoria (node, browser che la nega): come prima');
});

test('gioco ricaricato a casa: stesso indirizzo, il telefono rientra con la sua chiave senza QR; «Scollega» cancella la memoria', async () => {
  globalThis.window = { Peer: FakePeer };
  globalThis.location = { search: '', href: 'http://127.0.0.1/' };
  const { createPhoneLink, sessionMemo } = await import('../../site/js/tennis/link.js');
  const store = memoria(), F = fakeFast();
  const uno = createPhoneLink({ casa: true, openFast: F.open, memo: sessionMemo(store) });
  await uno.start();
  const tel = new FakeConn('phone-1');
  FakePeer.last.emit('connection', tel);
  tel.emit('data', { t: 'hello', v: 2, k: uno.token });
  const chiave = tel.sent[0].r, indirizzo = uno.session;
  assert.ok(chiave && store.m.size === 1, 'telefono entrato con il QR: memoria scritta');
  uno.stop();
  // pagina ricaricata: collegamento nuovo con la stessa memoria della scheda
  const due = createPhoneLink({ casa: true, openFast: F.open, memo: sessionMemo(store) });
  try {
    assert.equal(due.session, indirizzo, 'stesso indirizzo di prima');
    await due.start();
    const torna = new FakeConn('phone-1b');
    FakePeer.last.emit('connection', torna);
    torna.emit('data', { t: 'hello', v: 2, r: chiave });
    assert.equal(torna.sent[0]?.t, 'welcome', 'il telefono rientra con la chiave di prima');
    assert.equal(torna.sent[0].r, chiave);
    // una chiave sbagliata no
    const altro = new FakeConn('phone-x');
    FakePeer.last.emit('connection', altro);
    altro.emit('data', { t: 'hello', v: 2, r: 'chiavesbagliata12345' });
    assert.equal(altro.sent[0]?.t, 'deny');
    due.forget();
    assert.equal(store.m.size, 0, '«Scollega»: memoria cancellata');
  } finally { due.stop(); }
});

test('gioco ricaricato: indirizzo di prima ancora occupato → si riparte con uno nuovo; in fiera la memoria non si usa', async () => {
  globalThis.window = { Peer: FakePeer };
  globalThis.location = { search: '', href: 'http://127.0.0.1/' };
  const { createPhoneLink, sessionMemo } = await import('../../site/js/tennis/link.js');
  const store = memoria(); sessionMemo(store).save('racchetta-abc123def456', 'chiavediripresa1234');
  const link = createPhoneLink({ casa: true, memo: sessionMemo(store) });
  try {
    assert.equal(link.session, 'racchetta-abc123def456');
    await link.start();
    const vecchio = FakePeer.last;
    vecchio.emit('error', { type: 'unavailable-id' });
    await new Promise(r => setTimeout(r, 5));
    assert.notEqual(link.session, 'racchetta-abc123def456', 'indirizzo nuovo');
    assert.equal(vecchio.destroyed, true);
    assert.notEqual(FakePeer.last, vecchio, 'Peer nuovo');
    assert.equal(store.m.size, 0);
  } finally { link.stop(); }
  // fiera (senza casa): niente memoria, indirizzo nuovo a ogni caricamento
  const st2 = memoria(); sessionMemo(st2).save('racchetta-abc123def456', 'chiavediripresa1234');
  globalThis.sessionStorage = st2;
  try {
    const fiera = createPhoneLink();
    assert.notEqual(fiera.session, 'racchetta-abc123def456');
    const casa = createPhoneLink({ casa: true });
    assert.equal(casa.session, 'racchetta-abc123def456', 'a casa la memoria della scheda si legge da sola');
  } finally { delete globalThis.sessionStorage; }
});

/* ---------- N5 e N7: giroscopio dal canale veloce, coda affidabile piena ---------- */
test('casa: il giroscopio prima della calibrazione (sm) arriva anche dal canale veloce, il più nuovo vince', async () => {
  const { link, F } = await gioco({ casa: true, hello: { fu: 1 } });
  try {
    const on = F.made[0].opts.onText;
    assert.equal(link.L.movedAt ?? null, null, 'prima: nessun movimento');
    on({ t: 'sm', q: 1, k: 100, r: [0, 0, 0] });
    on({ t: 'sm', q: 2, k: 133, r: [200, 0, 0] });
    on({ t: 'sm', q: 1, k: 100, r: [0, 0, 0] });                       // copia vecchia arrivata dopo: scartata
    assert.ok(link.L.movedAt != null, 'il movimento del telefono si vede (come dal canale affidabile)');
  } finally { link.stop(); }
});

test('pagina del telefono: a casa via internet i messaggi «solo se subito» si saltano con la coda affidabile piena; i colpi no', () => {
  const corpo = source.slice(source.indexOf('const CODA_MAX'), source.indexOf('const sendSoloSubito'));
  const def = source.slice(source.indexOf('const sendSoloSubito'), source.indexOf('\n', source.indexOf('const sendSoloSubito')));
  const prova = ({ casa, lan = false, bufferSize = 0, buffered = 0 }) => {
    const sb = { CASA: casa, isLanMode: () => lan, conn: { open: true, bufferSize, dataChannel: { bufferedAmount: buffered } }, inviati: [] };
    vm.createContext(sb);
    vm.runInContext(`const send = m => inviati.push(m); ${corpo}${def}; globalThis.r = sendSoloSubito({ t: 'fo' }); globalThis.n = saltatiCoda;`, sb);
    return { partito: sb.inviati.length === 1, r: sb.r, saltati: sb.n };
  };
  assert.deepEqual(prova({ casa: true }), { partito: true, r: true, saltati: 0 });
  assert.deepEqual(prova({ casa: true, bufferSize: 3 }), { partito: false, r: false, saltati: 1 }, 'PeerJS sta già trattenendo messaggi');
  assert.deepEqual(prova({ casa: true, buffered: 20000 }), { partito: false, r: false, saltati: 1 });
  assert.equal(prova({ casa: true, buffered: 16000 }).partito, true);
  assert.equal(prova({ casa: false, bufferSize: 3 }).partito, true, 'fiera: come prima');
  assert.equal(prova({ casa: true, lan: true, bufferSize: 3 }).partito, true, 'LAN: come prima');
  // usato solo per piatto, giroscopio e diagnostica; colpi e lanci restano su send/sendFast di sempre
  assert.equal((source.match(/sendSoloSubito\(/g) || []).length, 3, 'solo fo, rs e sm (la definizione non conta)');
  assert.match(source, /if \(!sendFast\(rs\)\) sendSoloSubito\(rs\);/);
  assert.match(source, /if \(!sendFast\(fo\)\) sendSoloSubito\(fo\);/);
  assert.match(source, /if \(veloce\?\.ready\) veloce\.send\(sm\); else sendSoloSubito\(sm\);/);
});
