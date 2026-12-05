// Canale veloce via internet (site/js/tennis/fast-channel.js): canale negoziato senza ordine e senza ritrasmissioni
// sulla connessione che PeerJS ha già aperto. Qui con connessioni finte in memoria (nessuna rete): chi è pronto e
// quando, cosa passa e cosa si salta, compatibilità con un lato che non ha il canale. La prova con due browser veri e
// la perdita di pacchetti è tools/e2e/natpf-canale-veloce.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openFastChannel, createLatest, createSeen, FAST, ONE_PACKET_BYTES } from '../../site/js/tennis/fast-channel.js';

const tick = (ms = 0) => new Promise(r => setTimeout(r, ms));
// (sotto carico i messaggi a catena del canale finto, ognuno con il suo setTimeout 0, possono finire dopo un'attesa fissa
// di 5 ms: si aspetta che la condizione diventi vera, fino a 2 s)
const until = async (fn, ms = 2000) => { const t0 = Date.now(); while (!fn() && Date.now() - t0 < ms) await tick(1); };

// Due RTCPeerConnection finte: un canale negoziato con lo stesso id sui due lati è lo stesso tubo. lose(testo) → true
// per perdere quel messaggio. Un messaggio per un id che l'altro lato non ha creato cade nel vuoto (come nei browser).
function fakePair({ lose = () => false } = {}){
  const sides = [new Map(), new Map()], made = [];
  const pc = k => ({
    createDataChannel(label, opts){
      if (!opts?.negotiated) throw new Error('solo canali negoziati');
      if (sides[k].has(opts.id)) throw new Error('id in uso');
      const ch = {
        label, id: opts.id, ordered: opts.ordered, maxRetransmits: opts.maxRetransmits, negotiated: true,
        readyState: 'connecting', bufferedAmount: 0, binaryType: 'blob', sent: [],
        onopen: null, onclose: null, onmessage: null, onerror: null,
        send(data){
          if (this.readyState !== 'open') throw new Error('canale chiuso');
          this.sent.push(data);
          if (typeof data === 'string' && lose(data)) return;
          const other = sides[1 - k].get(opts.id);
          setTimeout(() => { if (other && other.readyState !== 'closed') other.onmessage?.({ data }); }, 0);
        },
        close(){ if (this.readyState === 'closed') return; this.readyState = 'closed'; this.onclose?.(); },
      };
      sides[k].set(opts.id, ch); made.push(ch);
      return ch;
    },
  });
  const openAll = () => { for (const ch of made) if (ch.readyState === 'connecting'){ ch.readyState = 'open'; ch.onopen?.(); } };
  return { a: pc(0), b: pc(1), openAll, made };
}
// orologio a mano per le prove «fv»
function fakeTimers(){
  const list = [];
  return {
    setInterval(fn, ms){ const t = { fn, ms }; list.push(t); return t; },
    clearInterval(t){ const i = list.indexOf(t); if (i >= 0) list.splice(i, 1); },
    fire(){ for (const t of [...list]) t.fn(); },
    get n(){ return list.length; },
  };
}

test('canale veloce: negoziato, senza ordine e senza ritrasmissioni; id sotto 256', () => {
  const { a, made } = fakePair();
  const f = openFastChannel(a);
  assert.ok(f);
  assert.deepEqual({ ordered: made[0].ordered, maxRetransmits: made[0].maxRetransmits, negotiated: made[0].negotiated, id: made[0].id, label: made[0].label }, { ordered: false, maxRetransmits: 0, negotiated: true, id: FAST.id, label: FAST.label });
  assert.ok(FAST.id > 1 && FAST.id < 256);
  assert.equal(made[0].binaryType, 'arraybuffer');
  assert.ok(ONE_PACKET_BYTES <= 1200);
});

test('canale veloce: dove non si può creare (niente connessione, browser che rifiuta) → null, chi chiama resta sulla strada di prima', () => {
  assert.equal(openFastChannel(null), null);
  assert.equal(openFastChannel({}), null);
  assert.equal(openFastChannel({ createDataChannel(){ throw new Error('non supportato'); } }), null);
  const { a } = fakePair();
  assert.ok(openFastChannel(a));
  assert.equal(openFastChannel(a), null, 'id già in uso sulla stessa connessione');
});

test('canale veloce: pronto solo quando l’altro lato si è fatto sentire; prima non parte niente', async () => {
  const { a, b, openAll } = fakePair();
  const got = [], ready = [];
  const fa = openFastChannel(a, { onReady: () => ready.push('a') });
  const fb = openFastChannel(b, { onText: d => got.push(d), onReady: () => ready.push('b') });
  assert.equal(fa.ready, false);
  assert.equal(fa.send({ t: 'x' }), false, 'non pronto: il messaggio non parte (chi chiama usa l’altra strada)');
  openAll();
  await tick(5);
  assert.ok(fa.ready && fb.ready);
  assert.deepEqual(ready.sort(), ['a', 'b'], 'onReady una volta per lato');
  assert.equal(fa.send({ t: 'x', n: 1 }), true);
  await tick(5);
  assert.deepEqual(got, [{ t: 'x', n: 1 }], 'le prove «fv» non arrivano a chi usa il canale');
});

test('canale veloce: la prova arriva prima che questo lato veda il canale aperto (Chromium) → l’altro diventa pronto lo stesso al giro dopo', async () => {
  const T = fakeTimers();
  const { a, b, made } = fakePair();
  const fa = openFastChannel(a, { timers: T }), fb = openFastChannel(b, { timers: T });
  // a è aperto e manda la prova; b la riceve quando per lui il canale è ancora «connecting»: la sua risposta non parte
  made[0].readyState = 'open'; made[0].onopen();
  await until(() => fb.stats.ready); await tick(5);
  assert.equal(fb.stats.ready, true, 'b ha sentito a');
  assert.equal(fa.ready, false, 'a non ha ancora sentito b (la risposta non è partita)');
  // b vede il canale aperto: non manda prove (è già pronto); a riprova al giro dopo e b gli risponde
  made[1].readyState = 'open'; made[1].onopen();
  T.fire();
  await until(() => fa.ready && fb.ready);
  assert.ok(fa.ready && fb.ready, 'pronti tutti e due');
  assert.equal(T.n, 0, 'nessuna prova più in giro');
});

test('canale veloce: l’altro lato non ha il canale (gioco o pagina di prima) → mai pronto, le prove si fermano da sole', async () => {
  const T = fakeTimers();
  const { a, openAll, made } = fakePair();
  const fa = openFastChannel(a, { timers: T });
  openAll();
  for (let i = 0; i < FAST.probeMax + 5; i++) T.fire();
  await tick(5);
  assert.equal(fa.ready, false);
  assert.equal(fa.send({ t: 'x' }), false);
  assert.equal(T.n, 0, 'dopo probeMax prove si smette');
  assert.equal(made[0].sent.length, FAST.probeMax, 'solo le prove, e non per sempre');
});

test('canale veloce: coda piena o messaggio troppo lungo → saltato (è già vecchio), contato', async () => {
  const { a, b, openAll, made } = fakePair();
  const fa = openFastChannel(a); openFastChannel(b);
  openAll(); await tick(5);
  made[0].bufferedAmount = FAST.maxBuffered + 1;
  assert.equal(fa.send({ t: 'x' }), false);
  made[0].bufferedAmount = 0;
  assert.equal(fa.send({ t: 'x', pad: 'y'.repeat(FAST.maxText) }), false);
  assert.equal(fa.send({ t: 'x' }), true);
  assert.equal(fa.stats.skipped, 2);
  // sensori: soglia più bassa (un campione in coda è già superato dal successivo)
  made[0].bufferedAmount = FAST.maxBufferedBinary + 1;
  assert.equal(fa.sendBinary(new ArrayBuffer(24)), false);
  made[0].bufferedAmount = 0;
  assert.equal(fa.sendBinary(new ArrayBuffer(24)), true);
  assert.equal(fa.sendBinary('testo'), false, 'solo ArrayBuffer');
});

test('canale veloce: pacchetti binari e testo arrivano ognuno al suo gestore; testo non valido ignorato', async () => {
  const { a, b, openAll, made } = fakePair();
  const text = [], bin = [];
  const fa = openFastChannel(a); openFastChannel(b, { onText: d => text.push(d), onBinary: buf => bin.push(buf.byteLength) });
  openAll(); await tick(5);
  fa.sendBinary(new ArrayBuffer(24)); fa.send({ t: 'ps', q: 3 });
  made[0].send('non è json'); made[0].send('"una stringa"'); made[0].send('x'.repeat(FAST.maxText + 1));
  await tick(5);
  assert.deepEqual(bin, [24]);
  assert.deepEqual(text, [{ t: 'ps', q: 3 }]);
});

test('canale veloce: chiuso → non manda più, onClose una volta', async () => {
  const { a, b, openAll, made } = fakePair();
  let closed = 0;
  const fa = openFastChannel(a, { onClose: () => closed++ }); openFastChannel(b);
  openAll(); await tick(5);
  made[0].close();
  assert.equal(closed, 1);
  assert.equal(fa.ready, false);
  assert.equal(fa.send({ t: 'x' }), false);
  fa.close(); fa.close();
  assert.equal(closed, 1);
});

test('più recente vince: un messaggio arrivato dopo uno più nuovo si scarta; reset per il collegamento nuovo', () => {
  const L = createLatest();
  assert.deepEqual([5, 7, 6, 7, 8, NaN, 'x', 9].map(q => L.newer(q)), [true, true, false, false, true, false, false, true]);
  assert.equal(L.last, 9);
  L.reset();
  assert.equal(L.newer(1), true);
});

test('già visto: la prima copia vale, le altre no; ricorda solo le ultime', () => {
  const S = createSeen(3);
  assert.deepEqual([1, 2, 1, 3, 2].map(i => S.first(i)), [true, true, false, true, false]);
  assert.equal(S.first(4), true);        // esce l'1
  assert.equal(S.first(1), true, 'oltre la memoria torna nuovo');
  assert.equal(S.first(null), true, 'senza numero non si scarta mai');
  S.clear(); assert.equal(S.size, 0);
});
