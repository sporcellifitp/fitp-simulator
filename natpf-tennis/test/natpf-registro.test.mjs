// Registro dello stand (B30): formato delle righe e riservatezza (nessun nome, nessun campo vietato), coda dei blocchi
// con il tetto, invio al Worker (rete assente, riprova, niente doppioni), registratore con un motore finto (partita
// contro la CPU e nello stesso schermo), registro spento, registro che non si può scrivere, testi del pannello.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../src/natpf/registro/registro_formato.js';
import { codaMemoria, codaProgramma, conRiserva, controllaBlocco, daScartare } from '../src/natpf/registro/registro_coda.js';
import { InvioRegistro, percheNo } from '../src/natpf/registro/registro_invio.js';
import { RegistroStand, LINEE } from '../src/natpf/registro/registro_registratore.js';
import { MisureTelefono, Pause, percentile } from '../src/natpf/registro/registro_misure.js';
import fs from 'node:fs';
import { testoStato, nomeNelloZip } from '../src/natpf/natpf_registro.js';
import zlib from 'node:zlib';
import worker, { dimentica } from '../cloudflare/registro-worker.js';
import { r2Finto } from '../scripts/registro/r2-finto.mjs';

const { REGISTRO } = F;
const storageFinto = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, m }; };
const righe = (n = 3, k = 'colpo') => Array.from({ length: n }, (_, i) => JSON.stringify({ k: i ? k : 'partita', t: i*10, n: 1 })).join('\n') + '\n';
const ID = (seq, giorno = '2026-11-14') => `${giorno}_abcdefgh_${String(seq).padStart(5, '0')}-ab12`;
const tutte = async coda => { await new Promise(r => setImmediate(r)); const out = []; for (const b of await coda.elenco()) for (const l of (await coda.leggi(b.id)).trim().split('\n')) out.push(JSON.parse(l)); return out; };

/* ---------- formato e riservatezza ---------- */
test('registro: è sempre acceso di base; la scelta dello staff comanda e resta salvata', () => {
  const st = storageFinto();
  assert.equal(F.registroDiBase(), true);
  assert.equal(F.registroAcceso({ storage: st }), true, 'niente di salvato: acceso');
  assert.equal(F.registroAcceso({ storage: null }), true, 'senza spazio del browser: acceso');
  F.scriviScelta(false, st); assert.equal(F.registroAcceso({ storage: st }), false);
  F.scriviScelta(true, st); assert.equal(F.registroAcceso({ storage: st }), true);
  assert.equal(F.registroAcceso({ storage: { getItem(){ throw new Error('bloccato'); } } }), true);
});

test('registro: una riga tiene solo i campi previsti; nomi, indirizzi, e-mail e campi vietati non passano', () => {
  const nomi = ['Mario Rossi', 'Lulù'];
  const row = F.pulisci({ k: 'errore', t: 12, n: 3, msg: 'Errore di Mario Rossi su https://192.168.1.20:8443/natpf/tennis/racchetta.html?room=AB12#x scritto a mario@example.com da 10.0.0.7:5000', file: 'index-abc.js', riga: 10, col: 2,
    nome: 'Mario Rossi', nickname: 'Lulù', giocatore: 'x', ip: '10.0.0.7', ua: 'Mozilla/5.0', video: 'AAAA', campioni: [1, 2, 3], roomId: 'AB12', qualcosaDiNuovo: 1,
    tel: { so: 'Android 14', browser: 'Chrome 126', strada: 'lan', rtt: 12, deviceId: 'abc', modello: 'SM-S911B' }, scartati: { 'gesto di Lulù troppo debole': 2, presto: 1, testo: 'no' }, stand: { chiosco: true, password: 'x' } }, { nomi });
  const s = JSON.stringify(row);
  for (const no of ['Mario', 'Lulù', '192.168', '10.0.0.7', 'example.com', 'room=', 'Mozilla', 'AAAA', 'AB12', 'SM-S911B', 'qualcosaDiNuovo', 'password', 'campioni']) assert.ok(!s.includes(no), no);
  assert.deepEqual(row.tel, { so: 'Android 14', browser: 'Chrome 126', strada: 'lan', rtt: 12 });
  assert.deepEqual(row.scartati, { 'gesto di [nome] troppo debole': 2, presto: 1 });
  assert.deepEqual(row.stand, { chiosco: true });
  assert.match(row.msg, /\[nome\]/); assert.match(row.msg, /racchetta\.html/); assert.match(row.msg, /\[e-mail\]/); assert.match(row.msg, /\[indirizzo\]/);
  assert.deepEqual(F.controllaRiga(row, { nomi }), []);
  // non sono righe del registro
  for (const bad of [null, 'testo', [1], { t: 1 }, { k: 'video', t: 1 }, { k: 'colpo' }, { k: 'colpo', t: -1 }, { k: 'colpo', t: 1.5 }]) assert.equal(F.pulisci(bad), null, JSON.stringify(bad));
  // il controllo dei test vede ogni cosa che non va
  const male = F.controllaRiga({ k: 'colpo', t: 1, nome: 'x', boh: 2, msg: 'vai su http://sito.example/a', gesto: 'colpo di Mario Rossi', tel: { ip: '1.2.3.4', so: 'a@b.it' } }, { nomi });
  for (const atteso of [/nome: campo vietato/, /boh: campo non previsto/, /indirizzo di una pagina/, /nome di chi gioca/, /ip: campo vietato/, /e-mail/]) assert.ok(male.some(m => atteso.test(m)), String(atteso));
  // ogni campo vietato è davvero fuori dai campi previsti
  const norm = k => String(k).toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const c of F.CAMPI) assert.ok(!F.CAMPI_VIETATI.includes(norm(c)), `campo previsto e vietato insieme: ${c}`);
  // riga troppo lunga: restano tipo, tempo, partita
  const lunga = F.testoRiga({ k: 'visita', t: 5, n: 2, posti: Object.fromEntries(Array.from({ length: 400 }, (_, i) => [`posto-${i}-${'x'.repeat(20)}`, i])) });
  assert.deepEqual(Object.keys(JSON.parse(lunga)), ['k', 't', 'n', 'tagliata']);
});

test('registro: blocchi, giornata, telefono a grandi linee, strada, fine del punto, indirizzo del Worker', () => {
  const id = F.idBlocco('2026-11-14', 'abcdefgh', 12, () => .5);
  assert.match(id, F.BLOCCO_RE); assert.deepEqual(F.leggiIdBlocco(id), { giorno: '2026-11-14', postazione: 'abcdefgh', parte: id.split('_')[2] });
  assert.ok(F.idBlocco('2026-11-14', 'abcdefgh', 9) < F.idBlocco('2026-11-14', 'abcdefgh', 10), 'in ordine alfabetico = in ordine di tempo');
  assert.equal(F.leggiIdBlocco('../x'), null);
  assert.equal(F.indirizzoBlocco('https://r.example.workers.dev/', id), `https://r.example.workers.dev/?giorno=2026-11-14&postazione=abcdefgh&parte=${id.split('_')[2]}`);
  const st = storageFinto(), g1 = F.leggiGiornata('2026-11-14', st);
  assert.match(g1.g, /^[a-z0-9]{8}$/); g1.n = 4; g1.b = 9; F.scriviGiornata(g1, st);
  assert.deepEqual(F.leggiGiornata('2026-11-14', st), { giorno: '2026-11-14', g: g1.g, n: 4, b: 9, aperta: null });
  const g2 = F.leggiGiornata('2026-11-15', st); assert.equal(g2.n, 0); assert.notEqual(g2.g, g1.g, 'identificativo casuale nuovo ogni giorno');
  assert.deepEqual(F.dispositivo('Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 Chrome/126.0.6478.122 Mobile Safari/537.36'), { so: 'Android 14', browser: 'Chrome 126' });
  assert.deepEqual(F.dispositivo('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1'), { so: 'iPhone iOS 17', browser: 'Safari 17' });
  assert.equal(F.strada({ locale: 'host', remoto: 'host' }), 'lan'); assert.equal(F.strada({ locale: 'relay', remoto: 'srflx' }), 'relay'); assert.equal(F.strada({ turn: true }), 'relay');
  assert.equal(F.strada({ locale: 'srflx', remoto: 'srflx' }), 'internet'); assert.equal(F.strada(null, 'lan-webrtc'), 'lan'); assert.equal(F.strada(null), null);
  assert.equal(F.gpuVera('ANGLE (Intel, Intel(R) UHD Graphics 630 Direct3D11)'), true); assert.equal(F.gpuVera('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))'), false);
  assert.equal(F.finePunto({ motivo: 'Net', colpi: 1 }), 'servizio.rete'); assert.equal(F.finePunto({ motivo: 'Out', colpi: 4 }), 'fuori');
  assert.equal(F.finePunto({ motivo: 'Nice Shot!', colpi: 1 }), 'ace'); assert.equal(F.finePunto({ motivo: 'Nice Shot!', colpi: 5 }), 'vincente');
  assert.equal(F.finePunto({ motivo: 'Point', colpi: 3, vuoto: true }), 'a vuoto'); assert.equal(F.finePunto({ motivo: 'Point', colpi: 3 }), 'passata');
  for (const f of ['servizio.rete', 'fuori', 'ace', 'vincente', 'a vuoto', 'passata']) assert.ok(F.FINI.includes(f));
  assert.equal(F.indirizzoRegistro({ url: 'https://r.example.workers.dev' }), 'https://r.example.workers.dev/');
  assert.equal(F.indirizzoRegistro({ url: 'https://r.example.workers.dev/?chiave=segreta' }), 'https://r.example.workers.dev/', 'niente parametri: la chiave non ci deve mai finire');
  for (const bad of [null, {}, { url: '' }, { url: 'http://r.example/' }, { url: 'https://u:p@r.example/' }, { url: 'javascript:alert(1)' }]) assert.equal(F.indirizzoRegistro(bad), null);
});

/* ---------- coda ---------- */
test('registro, coda: accetta solo blocchi del registro, in ordine; oltre il tetto scarta i più vecchi', async () => {
  const uno = new TextEncoder().encode(righe(4)).length, Q = codaMemoria({ limiti: { ...REGISTRO, maxCoda: uno*3 + 5 } });
  for (const [id, t] of [['x', righe()], [ID(1), 'ciao\n'], [ID(1), righe().trimEnd()], [ID(1), 5], [ID(1), righe(1) + 'x'.repeat(REGISTRO.maxBlocco) + '\n']]) assert.equal((await Q.metti(id, t)).ok, false);
  for (const i of [2, 1, 3, 4, 5]) assert.equal((await Q.metti(ID(i), righe(4))).ok, true);
  assert.deepEqual((await Q.metti(ID(5), righe(4))), { ok: true, doppione: true });
  assert.deepEqual((await Q.elenco()).map(b => b.id), [ID(3), ID(4), ID(5)], 'restano i tre più nuovi');
  const s = await Q.stato(); assert.equal(s.blocchi, 3); assert.equal(s.righe, 12); assert.equal(s.scartati, 2); assert.ok(s.byte <= uno*3 + 5);
  assert.equal(await Q.leggi(ID(3)), righe(4)); assert.equal(await Q.leggi(ID(1)), null);
  await Q.togli(ID(3)); assert.deepEqual((await Q.elenco()).map(b => b.id), [ID(4), ID(5)]);
  assert.deepEqual(daScartare([{ id: ID(1), byte: 60 }, { id: ID(2), byte: 60 }], 50, { maxCoda: 100 }), [ID(1), ID(2)].slice(0, 2));
  assert.deepEqual(daScartare([{ id: ID(1), byte: 30 }], 50, { maxCoda: 100 }), []);
  assert.equal(REGISTRO.maxCoda, 200*1024*1024, 'tetto della coda sul PC: 200 MB');
  assert.equal(controllaBlocco(ID(1), righe(2)).righe, 2);
});

test('registro, coda: se il disco non si scrive il blocco resta in memoria e parte lo stesso; niente errori fuori', async () => {
  const rotta = { tipo: 'browser', metti: async () => { throw new Error('QuotaExceededError'); }, elenco: async () => [], leggi: async () => null, togli: async () => ({ ok: true }), stato: async () => ({ tipo: 'browser', blocchi: 0, byte: 0, righe: 0, scartati: 0 }) };
  const Q = conRiserva(rotta);
  const r = await Q.metti(ID(1), righe());
  assert.equal(r.ok, true); assert.equal(r.riserva, true);
  assert.deepEqual((await Q.elenco()).map(b => b.id), [ID(1)]); assert.equal(await Q.leggi(ID(1)), righe());
  assert.equal((await Q.stato()).inMemoria, 1);
  await Q.togli(ID(1)); assert.deepEqual(await Q.elenco(), []);
  // un blocco non valido non va nemmeno in riserva
  assert.equal((await conRiserva(codaMemoria()).metti('x', righe())).ok, false);
  // programma Windows: il ponte che lancia errori non li fa uscire
  const P = codaProgramma({ put: async () => { throw new Error('EPERM'); }, list: async () => { throw new Error('x'); }, read: async () => { throw new Error('x'); }, remove: async () => { throw new Error('x'); }, state: async () => { throw new Error('x'); }, open: async () => { throw new Error('x'); } });
  assert.equal((await P.metti(ID(1), righe())).ok, false); assert.deepEqual(await P.elenco(), []); assert.equal(await P.leggi(ID(1)), null);
  assert.equal((await P.togli(ID(1))).ok, false); assert.equal((await P.stato()).errore, true); assert.equal((await P.apri()).ok, false);
  const visti = [], ok = codaProgramma({ put: async (id, t) => { visti.push([id, t]); return { ok: true }; }, list: async () => [{ id: ID(2), byte: 9, righe: 1 }, { id: 'estraneo', byte: 1 }], read: async () => righe(1), remove: async () => ({ ok: true }), state: async () => ({ blocchi: 1, byte: 9, righe: 1, scartati: 0, cartella: 'C:/x' }) });
  assert.equal((await ok.metti(ID(2), righe(1))).ok, true); assert.deepEqual(visti, [[ID(2), righe(1)]]);
  assert.deepEqual((await ok.elenco()).map(b => b.id), [ID(2)]); assert.equal((await ok.stato()).tipo, 'programma');
});

/* ---------- invio ---------- */
// Spazio finto dall'altra parte della rete: tiene i blocchi per identificativo, non riscrive i doppioni, apre il gzip.
// (Il Worker vero ha il suo test: test/registro-worker.test.mjs; qui si prova il lato del gioco.)
function reteFinta(){
  const R = { blocchi: new Map(), giu: false, status: null, chiamate: 0, doppioni: 0, fetch: async (url, init = {}) => {
    R.chiamate++;
    if (R.giu) throw new TypeError('Failed to fetch');
    if (R.status) return new Response('{"ok":false}', { status: R.status });
    const u = new URL(url), id = `${u.searchParams.get('giorno')}_${u.searchParams.get('postazione')}_${u.searchParams.get('parte')}`;
    if (init.method !== 'POST' || !F.BLOCCO_RE.test(id) || init.credentials !== 'omit') return new Response('{"ok":false}', { status: 400 });
    if (u.searchParams.get('giorno') < '2026-01-01') return new Response('{"ok":false}', { status: 400 });
    let testo = init.body; if (typeof testo !== 'string'){ const buf = Buffer.from(testo); testo = buf[0] === 0x1f && buf[1] === 0x8b ? zlib.gunzipSync(buf).toString('utf8') : buf.toString('utf8'); }
    if (R.blocchi.has(id)){ R.doppioni++; return new Response('{"ok":true,"doppione":true}', { status: 200 }); }
    R.blocchi.set(id, testo);
    return new Response(JSON.stringify({ ok: true, righe: testo.trim().split('\n').length, scartate: 0 }), { status: 200 });
  } };
  return R;
}
const URL_R = 'https://registro.example.workers.dev/';

test('registro, invio: i blocchi partono in ordine, a invio confermato si cancellano dal PC; lo spazio ha le stesse righe', async () => {
  const rete = reteFinta(), coda = codaMemoria();
  const I = new InvioRegistro({ coda, indirizzo: () => URL_R, fetch: rete.fetch });
  for (const i of [2, 3, 1]) await coda.metti(ID(i), righe(2 + i));
  const r = await I.invia();
  assert.equal(r.ok, true); assert.equal(r.inviati, 3);
  assert.deepEqual(await coda.elenco(), [], 'sul PC non resta niente');
  assert.deepEqual([...rete.blocchi.keys()], [ID(1), ID(2), ID(3)], 'in ordine');
  assert.equal(rete.blocchi.get(ID(2)), righe(4));
  const s = I.stato(); assert.equal(s.inviati, 3); assert.equal(s.righe, 12); assert.ok(s.ultimoOk > 0); assert.equal(s.ultimoErrore, null); assert.equal(s.configurato, true);
  assert.equal(I.daInviare, false);
});

test('registro, invio: senza rete i blocchi restano in coda e si rimandano dopo, in ordine, senza doppioni', async () => {
  const rete = reteFinta(), coda = codaMemoria(); let ora = 1_000_000;
  const I = new InvioRegistro({ coda, indirizzo: () => URL_R, fetch: rete.fetch, wallNow: () => ora });
  await coda.metti(ID(1), righe(3)); await coda.metti(ID(2), righe(4));
  rete.giu = true;
  const no = await I.invia();
  assert.equal(no.ok, false); assert.match(no.perche, /rete assente/); assert.equal((await coda.elenco()).length, 2, 'niente perso');
  assert.equal(rete.chiamate, 1, 'ci si ferma al primo che non passa');
  // prima dei 30 s non si riprova (nemmeno dal controllo al secondo); «Invia adesso» sì
  I.tic(); assert.equal((await I.invia()).perche, 'in attesa di riprovare'); assert.equal(rete.chiamate, 1);
  assert.equal((await I.invia({ forza: true })).ok, false); assert.equal(rete.chiamate, 2);
  // l'attesa raddoppia: 30 s, 60 s… fino a 10 minuti
  assert.equal(I.stato().riprovaAlle - ora, 60000);
  for (let i = 0; i < 12; i++) await I.invia({ forza: true });
  assert.equal(I.stato().riprovaAlle - ora, REGISTRO.riprovaMaxMs);
  // la conferma del primo blocco si era persa (scritto nello spazio, risposta mai arrivata): si rimanda, e lo spazio
  // non lo scrive due volte
  rete.giu = false; rete.blocchi.set(ID(1), righe(3));
  ora += REGISTRO.riprovaMaxMs + 1; I.tic();
  const r = await I.invia();
  assert.equal(r.ok, true); assert.equal(r.inviati, 2); assert.deepEqual(await coda.elenco(), []);
  assert.equal(rete.doppioni, 1);
  assert.equal([...rete.blocchi.values()].join(''), righe(3) + righe(4), 'ogni riga una volta sola, in ordine');
});

test('registro, invio: blocco rifiutato per sempre si toglie; giorno pieno resta; origine non permessa e troppi invii si riprovano; senza indirizzo solo coda', async () => {
  const rete = reteFinta(), coda = codaMemoria();
  const I = new InvioRegistro({ coda, indirizzo: () => URL_R, fetch: rete.fetch });
  // blocco di un giorno troppo vecchio: lo spazio risponde 400, non passerà mai → via dalla coda, contato
  await coda.metti(ID(1, '2020-01-01'), righe()); await coda.metti(ID(1), righe());
  const r = await I.invia();
  assert.equal(r.ok, true); assert.equal(r.inviati, 1); assert.equal(I.stato().rifiutati, 1); assert.deepEqual(await coda.elenco(), []);
  for (const [status, perche] of [[403, /origine non permessa/], [429, /troppi invii/], [500, /non risponde/], [404, /indirizzo del registro sbagliato/]]){
    const c = codaMemoria(), J = new InvioRegistro({ coda: c, indirizzo: () => URL_R, fetch: rete.fetch });
    await c.metti(ID(2), righe()); rete.status = status;
    const x = await J.invia(); assert.equal(x.ok, false); assert.match(x.perche, perche); assert.equal((await c.elenco()).length, 1, `${status}: resta in coda`);
    assert.equal(J.daInviare, true);
  }
  // giorno pieno (507): il blocco resta, gli altri del giro si provano lo stesso
  rete.status = 507; const c = codaMemoria(), J = new InvioRegistro({ coda: c, indirizzo: () => URL_R, fetch: rete.fetch });
  await c.metti(ID(3), righe()); await c.metti(ID(4), righe());
  const prima507 = rete.chiamate, pieno = await J.invia();
  assert.equal(pieno.ok, false); assert.equal((await c.elenco()).length, 2); assert.equal(rete.chiamate - prima507, 2); assert.equal(J.stato().pieno, true);
  rete.status = null;
  // senza indirizzo: niente chiamate, tutto in coda, il pannello lo dice
  const prima = rete.chiamate, S = new InvioRegistro({ coda: c, indirizzo: () => null, fetch: rete.fetch });
  S.tic(); const s = await S.invia({ forza: true });
  assert.equal(s.ok, false); assert.match(s.perche, /non configurato/); assert.equal(rete.chiamate, prima); assert.equal(S.stato().configurato, false);
  for (const st of [0, 403, 404, 429, 500, 507, 418]) assert.ok(percheNo(st).length > 10);
  // fetch che non risponde mai: il tempo massimo lo ferma (qui 20 ms) e il blocco resta
  const lenta = new InvioRegistro({ coda: c, indirizzo: () => URL_R, limiti: { ...REGISTRO, attesaMs: 20 }, fetch: (_u, init) => new Promise((_res, rej) => init.signal.addEventListener('abort', () => rej(new Error('abort')))) });
  const l = await lenta.invia(); assert.equal(l.ok, false); assert.equal((await c.elenco()).length, 2);
  // chiusura della pagina: sendBeacon con l'indirizzo del blocco; senza indirizzo niente
  const visti = [], B = new InvioRegistro({ coda: c, indirizzo: () => URL_R, fetch: rete.fetch, beacon: (u, t) => { visti.push([u, t]); return true; } });
  assert.equal(B.allaChiusura(ID(9), righe(1)), true); assert.match(visti[0][0], /parte=00009-ab12$/); assert.equal(visti[0][1], righe(1));
  assert.equal(new InvioRegistro({ coda: c, indirizzo: () => null, beacon: () => true }).allaChiusura(ID(9), righe(1)), false);
});

test('registro, invio: giorno non accettato (409, orologio del PC) e lettura della coda non riuscita per un attimo: il blocco resta; il pannello lo dice', async () => {
  const rete = reteFinta(), coda = codaMemoria(); let ora = 1_000_000;
  const I = new InvioRegistro({ coda, indirizzo: () => URL_R, fetch: rete.fetch, wallNow: () => ora });
  await coda.metti(ID(1), righe()); await coda.metti(ID(2), righe());
  rete.status = 409;
  const r = await I.invia();
  assert.equal(r.ok, false); assert.match(r.perche, /orologio/); assert.equal((await coda.elenco()).length, 2, 'niente tolto'); assert.equal(I.stato().fuoriGiorno, 2);
  assert.match(testoStato({ acceso: true, partite: 1, inMemoria: 0, coda: { righe: 6, byte: 100 }, invio: { configurato: true, ultimoOk: null, fuoriGiorno: 2, rifiutati: 1 } }), /2 blocchi con un giorno non accettato \(orologio del computer\?\) · 1 blocco rifiutati dallo spazio/);
  rete.status = null;
  // la coda non riesce a leggere un blocco (errore passeggero): resta; si toglie solo se manca davvero (tre volte di fila)
  const leggi = coda.leggi.bind(coda); let rotta = 2;
  coda.leggi = async id => (id === ID(1) && rotta-- > 0 ? null : leggi(id));
  ora += REGISTRO.riprovaMaxMs + 1; await I.invia();
  assert.deepEqual((await coda.elenco()).map(b => b.id), [ID(1)], 'il blocco non letto resta in coda, l’altro parte');
  ora += REGISTRO.riprovaMaxMs + 1; await I.invia();
  ora += REGISTRO.riprovaMaxMs + 1; const fine = await I.invia();
  assert.equal(fine.ok, true); assert.deepEqual(await coda.elenco(), []); assert.equal(rete.blocchi.get(ID(1)), righe(), 'alla fine è partito');
  // un blocco che manca davvero (lettura sempre vuota) esce dalla coda alla terza volta
  await coda.metti(ID(5), righe()); coda.leggi = async () => null;
  for (let i = 0; i < 3; i++){ ora += REGISTRO.riprovaMaxMs + 1; await I.invia(); }
  assert.deepEqual(await coda.elenco(), []);
});

/* ---------- registratore con un motore finto ---------- */
function mondo({ storage = storageFinto(), coda = codaMemoria(), invio = null, split = false, livello = 'adulto', nick = 'Mario Rossi', ctrl = 'phone', raf = null, tut = {}, stats = null } = {}){
  let now = 0;
  const E = {
    phase: 'MENU', autoPlayMode: true, natpfPaused: false, isMultiplayer: false, playerRole: 'p1', player: { id: 'p' }, opponent: { id: 'o' },
    ball: { rallyStrokeCount: 0, lastHitter: null, inPlay: false }, score: { server: 'player', playerPoints: 0, opponentPoints: 0, playerGames: 0, opponentGames: 0, fair: false },
    matchConfig: { difficulty: livello, gamesToWin: 2 }, matchFormat: { id: 'breve' }, natpfTossMisses: 0, natpfLastWhiff: null, natpfLastRacket: null, natpfLastServe: null,
    natpfSplit: split ? { active: true } : null, natpfSplitNames: split ? { p1: 'Giulia Bianchi', p2: 'Player 2' } : null, natpfSplitBands: split ? { p1: 'bambino', p2: 'adulto' } : null,
    natpfDuo: split ? { help: { p1: true }, autoToss: true, open: false } : null, natpfHot: false,
    natpfPhone: { connected: true, hand: 'right', device: { ua: 'Mozilla/5.0 (Linux; Android 14; SM-S911B) Chrome/126.0.0.0 Mobile' }, link: { route: { locale: 'host', remoto: 'host' }, transport: 'webrtc' }, state: { rtt: 14, state: 'on' },
      onChange(fn){ this._c = fn; }, onCal(fn){ this._cal = fn; }, onSwing(fn){ this._sw = fn; }, onDropped(fn){ this._dr = fn; }, onDiag(fn){ this._dg = fn; }, onState(fn){ this._st = fn; },
      unlockTouch(){ this.sblocchi = (this.sblocchi || 0) + 1; return true; } },
    renderer: { getContext: () => ({ getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 1 }), getParameter: () => 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0)' }) },
    startNewMatch(){ this.autoPlayMode = false; this.phase = 'SERVE'; Object.assign(this.score, { playerPoints: 0, opponentPoints: 0, playerGames: 0, opponentGames: 0, server: 'player' }); },
    _startServeToss(){ this.phase = 'SERVE_TOSS'; },
    _executeServeHit(actor){ if (this.noGesto && this.ball.inPlay) return; if (!this.noGesto) this.natpfLastServe = { kind: 'piatto', q: .8, tau: .02, kmh: 142, grade: 'Perfetto • 142 km/h' }; this.ball.inPlay = true; this.ball.rallyStrokeCount = 1; this.ball.lastHitter = actor === this.player ? 'player' : 'opponent'; this.phase = 'RALLY'; },
    // (B36.0: face, derived, t, rule facoltativi: piatto e intenzione ricostruita, tempo in finestre, regola dell'esito; B77:
    // int = altri campi dell'intenzione (typePower, riseRef, why…), esito = altri campi dell'esito (cred);
    // la palla appena colpita non ha ancora rimbalzato)
    _natpfRacketShot(e){ this.ball.rallyStrokeCount++; this.ball.lastHitter = e.who === 'p2' ? 'opponent' : 'player'; this.ball.bounceCountOnCurrentSide = 0;
      this.natpfLastRacket = { who: e.who || 'player', intent: { shot: e.intento || e.shot || 'forehand', power: e.power ?? .6, typePower: e.power ?? .6, ...(e.face != null ? { face: e.face } : {}), ...(e.derived ? { derived: true } : {}), ...(e.conf != null ? { conf: e.conf } : {}), ...(e.int || {}) },
        out: { shot: e.shot || 'forehand', grade: e.grade || 'Perfetto', aim: .2, failed: !!e.failed, netFault: !!e.net, ...(e.t != null ? { t: e.t } : {}), ...(e.rule ? { rule: e.rule } : {}), ...(e.esito || {}) },
        timing: e.tau ?? .01, source: 'phone', ...(e.contact != null ? { contact: e.contact } : {}), ...(e.super ? { super: e.super } : { superWhy: ['palla troppo bassa'] }) };
      return { E: 1.5, N: -8.2 }; },
    // B36.0: anello del rimbalzo (il motore vero lo chiama a ogni rimbalzo, prima di contarlo)
    _spawnBounceRing(){},
    _natpfEarlyWhiff(){}, _natpfWeakDropped(){},
    _awardPoint(winner){ const k = winner === 'player' ? 'playerPoints' : 'opponentPoints'; this.score[k]++; this.ball.inPlay = false; this.ball.rallyStrokeCount = 0;
      if (this.score[k] >= 4){ this.score[winner === 'player' ? 'playerGames' : 'opponentGames']++; this.score.playerPoints = this.score.opponentPoints = 0; if (this.score.playerGames >= 2 || this.score.opponentGames >= 2) this.phase = 'MATCH_OVER'; } },
  };
  const ui = { controller: ctrl, hand: { hand: 'right' }, cue: { enabled: true }, kiosk: { enabled: true, reset(){} }, lobby: { visible: true, step: 'menu' }, _holdAction(){},
    events: { nickname: nick, active: null, start(){}, finish(){}, abort(){} }, training: { active: false, start(){}, stop(){}, tutorial: null, stats: {} }, split: split ? { webcam: false, tut } : null,
    // B28: scambi di prova (natpf_trial.js) a grandi linee: start, «Salta ›», fine dell'apprendimento, chiusura
    trial: { S: null, get active(){ return !!this.S; }, start({ split: sp = false } = {}){ if (this.S) return false; this.S = { players: Object.fromEntries((sp ? ['p1', 'p2'] : ['p1']).map(id => [id, { balls: 0 }])), result: null }; return true; },
      skip(){ if (this.S && !this.S.result) this._outro(); }, _outro(){ this.S.result = Object.fromEntries(Object.keys(this.S.players).map(id => [id, { level: 'pieno', n: { forehand: 3, backhand: 2 } }])); }, _close(){ this.S = null; } } };
  const errori = {}, win = { addEventListener: (t, fn) => { errori[t] = fn; }, screen: { width: 1920, height: 1080 }, innerWidth: 1920, innerHeight: 1080, devicePixelRatio: 1, navigator: { hardwareConcurrency: 8 }, performance: { getEntriesByType: () => [{ type: 'reload' }] } };
  if (stats) E.natpfStats = stats;   // (B60: le statistiche della partita, a cui il motore dà i km/h dei colpi)
  const R = new RegistroStand({ engine: E, ui, coda, invio, storage, now: () => now, wallNow: () => Date.UTC(2026, 10, 14, 10, 0, 0) + now, win, raf, timers: false, programma: true });
  return { E, ui, R, coda, storage, win, errori, avanti: ms => { now += ms; }, nomi: ['Mario Rossi', 'Giulia Bianchi', 'Mario', 'Giulia'] };
}
// una partita: chi gioca batte, n colpi, il punto finisce; fino alla fine della partita
function gioca(M, { punti = 99, vince = i => (i % 3 ? 'player' : 'opponent') } = {}){
  const { E, ui } = M; ui.lobby.visible = false; E.startNewMatch();
  for (let i = 0; i < punti && E.phase !== 'MATCH_OVER'; i++){
    M.avanti(3000); E._startServeToss(E.player); M.avanti(900); E._executeServeHit(E.player, {});
    for (let c = 0; c < 3; c++){ M.avanti(1200); E._natpfRacketShot({ who: c % 2 && E.natpfSplit ? 'p2' : 'player', shot: c ? 'backhand' : 'forehand', power: c === 2 ? .9 : .5, tau: (c - 1)*.03, grade: c ? 'Anticipo' : 'Perfetto', super: c === 1 && i === 0 ? 'alta' : null }); }
    M.avanti(800); E._awardPoint(vince(i), i % 2 ? 'Out' : 'Nice Shot!');
  }
}

test('registro, registratore: una partita contro la CPU dà le righe attese, senza nomi né campi vietati, in pochi kB', async () => {
  const M = mondo(); gioca(M);
  M.R.secondo(); await M.R.blocco();
  const rows = await tutte(M.coda), di = k => rows.filter(r => r.k === k);
  assert.deepEqual([...new Set(rows.map(r => r.k))].sort(), ['avvio', 'colpo', 'partita', 'partita.fine', 'punto', 'servizio']);
  const [avvio] = di('avvio'), [partita] = di('partita'), [fine] = di('partita.fine');
  assert.equal(avvio.dove, 'programma'); assert.deepEqual(avvio.schermo, [1920, 1080]); assert.equal(avvio.gpu, true); assert.match(avvio.gpuTipo, /RTX 3060/); assert.equal(avvio.pagina, 'reload');
  assert.match(avvio.g, /^[a-z0-9]{8}$/); assert.match(avvio.versione, /^\d{4}-\d{2}-\d{2}\.\d+$/); assert.equal(typeof avvio.fuso, 'number');
  assert.equal(partita.n, 1); assert.equal(partita.modo, 'cpu'); assert.equal(partita.livello, 'adulto'); assert.equal(partita.formato, 'breve'); assert.equal(partita.ctrl, 'telefono'); assert.equal(partita.mano, 'right');
  assert.equal(partita.nomeInserito, true, 'del nome resta solo «inserito: sì»'); assert.equal(partita.segnale, true); assert.equal(partita.stand.chiosco, true);
  assert.deepEqual(partita.tel, { strada: 'lan', rtt: 14, so: 'Android 14', browser: 'Chrome 126' });
  const punti = di('punto'); assert.ok(punti.length >= 8);
  assert.deepEqual(punti[0], { k: 'punto', t: punti[0].t, n: 1, p: 1, batte: 'g', vince: 'a', fine: 'vincente', ultimo: 'g', colpi: 4, durS: 4.4, attesaS: 3.9, pt: [0, 1, 0, 0], lanci: 1 });
  assert.equal(punti[1].fine, 'fuori');
  const colpi = di('colpo'); assert.equal(colpi.length, punti.length*3);
  // righe compatte: il colpo non ripete il punto (è quello della riga «punto» che segue), chi gioca ('g'), «dentro» né il controller
  assert.deepEqual(colpi[0], { k: 'colpo', t: colpi[0].t, n: 1, gesto: 'forehand', ms: -30, voto: 'perfetto', f: .5, d: .2, x: 1.5, z: -8.2 });
  assert.ok(rows.indexOf(colpi[2]) < rows.indexOf(punti[0]) && rows.indexOf(punti[0]) < rows.indexOf(colpi[3]), 'i colpi di un punto stanno prima della sua riga «punto»');
  assert.equal(colpi[1].sup, 'alta'); assert.equal(colpi[2].supNo, 'palla troppo bassa', 'colpo super mancato: il perché, solo con un gesto forte');
  assert.equal(colpi[2].voto, 'anticipo'); assert.equal(colpi[2].ms, 30);
  const servizi = di('servizio'); assert.equal(servizi.length, punti.length); assert.equal(servizi[0].kmh, 142); assert.equal(servizi[0].voto, 'perfetto');
  assert.equal(fine.esito, 'finita'); assert.equal(fine.punti, punti.length); assert.equal(fine.colpi, colpi.length); assert.ok(fine.durS > 20); assert.deepEqual(fine.game.reduce((a, b) => a + b), fine.game[0] + fine.game[1]);
  assert.ok(['g', 'a'].includes(fine.vince)); assert.equal(typeof fine.costoMs, 'number');
  // riservatezza: nessuna riga con un nome o un campo vietato o non previsto
  const testo = rows.map(r => JSON.stringify(r)).join('\n');
  for (const no of ['Mario', 'Rossi', 'Mozilla', 'SM-S911B']) assert.ok(!testo.includes(no), no);
  for (const r of rows) assert.deepEqual(F.controllaRiga(r, { nomi: M.nomi }), [], JSON.stringify(r));
  // peso: pochi kB a partita
  const byte = new TextEncoder().encode(testo).length;
  assert.ok(byte < 12000, `${byte} byte per una partita di ${punti.length} punti`);
  // i blocchi hanno l'identificativo della giornata e il numero d'ordine
  const ids = (await M.coda.elenco()).map(b => b.id);
  assert.ok(ids.length >= 1, 'il blocco fatto a fine partita'); for (const id of ids) assert.equal(F.leggiIdBlocco(id).postazione, avvio.g);
  assert.equal(M.R.stato().partite, 1); assert.equal(M.R.stato().perse, 0);
});

test('registro, registratore: stesso schermo (fasce, aiuto, nomi mai scritti), partita abbandonata, errori JavaScript puliti', async () => {
  const M = mondo({ split: true, nick: '' }); gioca(M, { punti: 3 });
  // errore JavaScript con un nome e un indirizzo dentro
  M.errori.error({ message: 'TypeError: Giulia Bianchi is not defined', filename: 'https://192.168.1.5:8443/assets/index-abc123.js?v=1', lineno: 42, colno: 7 });
  for (let i = 0; i < 12; i++) M.errori.error({ message: 'TypeError: Giulia Bianchi is not defined', filename: 'https://192.168.1.5:8443/assets/index-abc123.js?v=1', lineno: 42, colno: 7 });
  M.errori.unhandledrejection({ reason: new Error('rete giù per mario@example.com') });
  // servizio del Player 2 senza il tempo del gesto (mouse, webcam): una riga senza tipo né voto; palla già in gioco: niente
  M.E.noGesto = true; M.E.ball.inPlay = false; M.E._executeServeHit(M.E.opponent); M.E._executeServeHit(M.E.opponent); M.E.noGesto = false;
  // ritorno al menu a metà partita
  M.E.autoPlayMode = true; M.ui.lobby.visible = true; M.avanti(1000); M.R.secondo();
  await M.R.blocco();
  const rows = await tutte(M.coda), di = k => rows.filter(r => r.k === k);
  const [partita] = di('partita'), [fine] = di('partita.fine');
  assert.equal(partita.modo, 'stesso-schermo'); assert.deepEqual(partita.fasce, ['bambino', 'adulto']); assert.equal(partita.aiuto, 'g');
  assert.equal(partita.nomeInserito, true); assert.equal(partita.nomeInserito2, false, '«Player 2» non è un nome scritto');
  // (B77, formato 6: la scelta degli assi del giroscopio è sempre scritta; senza niente di salvato «corretti», la scelta di base)
  assert.deepEqual(partita.stand, { chiosco: true, caldo: false, lancioAuto: true, campoAperto: false, assi: 'corretti', ...(partita.stand.fiera != null ? { fiera: partita.stand.fiera } : {}), ...(partita.stand.mira != null ? { mira: partita.stand.mira } : {}) });
  assert.ok(di('colpo').some(c => c.chi === 'a'), 'i colpi del secondo giocatore');
  assert.deepEqual(di('servizio').filter(r => r.fonte).map(r => [r.chi, r.fonte, r.voto]), [['a', 'senza gesto', undefined]], 'servizio senza gesto: uno solo, del Player 2');
  assert.equal(fine.esito, 'abbandonata'); assert.equal(fine.dove, 'a metà partita'); assert.equal(fine.come, 'menu'); assert.equal(fine.punti, 3); assert.equal(fine.errori, 14);
  const errori = di('errore');
  assert.deepEqual(errori.map(e => e.volte), [1, 10, 1], 'lo stesso errore si conta, non si ripete');
  assert.equal(errori[0].file, 'index-abc123.js'); assert.equal(errori[0].riga, 42); assert.match(errori[0].msg, /\[nome\] is not defined/); assert.match(errori[2].msg, /\[e-mail\]/);
  const testo = rows.map(r => JSON.stringify(r)).join('\n');
  for (const no of ['Giulia', 'Bianchi', '192.168', 'example.com']) assert.ok(!testo.includes(no), no);
  for (const r of rows) assert.deepEqual(F.controllaRiga(r, { nomi: M.nomi }), [], JSON.stringify(r));
});

test('registro, registratore: calibrazione giocando (scambi di prova del B28): una riga per giocatore, colpi a parte, saltata o lasciata', async () => {
  const M = mondo({ split: true, nick: '' }), { E, ui, R } = M;
  ui.lobby.visible = false;
  ui.trial.start({ split: true }); R.secondo();
  for (const id of ['p1', 'p2']) ui.trial.S.players[id].balls = 4;
  M.avanti(1500); E._natpfRacketShot({ who: 'player', shot: 'forehand', power: .5, tau: .02 });
  M.avanti(1500); E._natpfRacketShot({ who: 'p2', shot: 'backhand', power: .5, tau: -.04 });
  M.avanti(1000); R.secondo(); ui.trial.skip(); ui.trial._close(true);
  // gli scambi di prova lasciati a metà (ritorno al menu)
  ui.trial.start({ split: false }); ui.trial.S.players.p1.balls = 2; M.avanti(3000); ui.trial._close(false);
  gioca(M, { punti: 2 });
  M.E.autoPlayMode = true; ui.lobby.visible = true; M.avanti(1000); R.secondo();
  await R.blocco();
  const rows = await tutte(M.coda), cal = rows.filter(r => r.k === 'calibrazione');
  assert.deepEqual(cal.map(c => [c.chi, c.tipo, c.finita, !!c.saltato, c.prove]), [['g', 'giocando', true, true, 4], ['a', 'giocando', true, true, 4], ['g', 'giocando', false, false, 2]]);
  assert.deepEqual(cal[0].passi, { dritto: [3, 0], rovescio: [2, 0] }); assert.equal(cal[0].colpi, 5); assert.equal(cal[0].livello, 'pieno'); assert.equal(cal[0].durS, 4);
  const prova = rows.filter(r => r.k === 'colpo' && r.amb === 'prova');
  assert.deepEqual(prova.map(c => [c.chi || 'g', c.gesto, c.ms]), [['g', 'forehand', 20], ['a', 'backhand', -40]], 'i colpi degli scambi di prova si registrano a parte');
  const [fine] = rows.filter(r => r.k === 'partita.fine'); assert.equal(fine.colpi + (fine.colpi2 || 0), rows.filter(r => r.k === 'colpo' && !r.amb).length, 'e non entrano nei conti della partita');
  const [visita] = rows.filter(r => r.k === 'visita'); assert.ok(visita.posti.calibrazione >= 1, JSON.stringify(visita));
  for (const r of rows) assert.deepEqual(F.controllaRiga(r, { nomi: M.nomi }), [], JSON.stringify(r));
});

test('registro, registratore: fotogrammi al secondo della partita (medi, secondo peggiore, più lungo, lenti); a gioco in pausa non contano', async () => {
  let cb = null; const raf = f => { cb = f; };
  const M = mondo({ raf }), { E, ui, R } = M;
  ui.lobby.visible = false; E.startNewMatch();
  let t = 1000; const frame = dt => { t += dt; const f = cb; cb = null; f(t); };
  frame(16);                                                               // il primo dà solo il tempo di partenza
  for (let i = 0; i < 120; i++) frame(1000/60);                            // 2 s a 60
  for (let i = 0; i < 30; i++) frame(1000/30);                             // 1 s a 30
  frame(80);                                                               // un fotogramma lento
  E.natpfPaused = true; for (let i = 0; i < 50; i++) frame(5); E.natpfPaused = false;   // in pausa: non conta
  frame(1500);                                                             // pagina nascosta: non conta
  for (let i = 0; i < 10; i++) frame(1000/60);
  E.phase = 'MATCH_OVER'; M.avanti(1000); R.secondo(); await R.blocco();
  const [fine] = (await tutte(M.coda)).filter(r => r.k === 'partita.fine');
  assert.equal(fine.fps.n, 161); assert.equal(fine.fps.maxMs, 80); assert.equal(fine.fps.lunghi, 1);
  assert.ok(fine.fps.medi > 48 && fine.fps.medi < 51, JSON.stringify(fine.fps)); assert.ok(fine.fps.peggiori >= 27 && fine.fps.peggiori <= 31, JSON.stringify(fine.fps));
  frame(16); assert.equal(cb, null, 'a partita finita il conto si ferma al fotogramma dopo (nessun altro fotogramma chiesto)');
});

test('registro, registratore: spento = nessuna riga; la scelta resta salvata; riacceso riparte', async () => {
  const storage = storageFinto(); F.scriviScelta(false, storage);
  const M = mondo({ storage }); assert.equal(M.R.on, false);
  gioca(M, { punti: 4 }); M.R.secondo(); await M.R.blocco();
  assert.deepEqual(await M.coda.elenco(), [], 'registro spento: niente in coda'); assert.equal(M.R.buf.length, 0); assert.equal(M.R.stato().righe, 0);
  // il motore non cambia comportamento: i punti sono stati giocati
  assert.equal(M.E.score.playerPoints + M.E.score.opponentPoints + 4*(M.E.score.playerGames + M.E.score.opponentGames), 4);
  M.R.accendi(true); assert.equal(F.leggiScelta(storage), true);
  gioca(M, { punti: 2 }); await M.R.blocco();
  const rows = await tutte(M.coda); assert.equal(rows[0].k, 'avvio'); assert.equal(rows[0].motivo, 'acceso'); assert.equal(rows.filter(r => r.k === 'punto').length, 2);
  M.R.accendi(false); assert.equal(F.leggiScelta(storage), false);
  await new Promise(r => setTimeout(r, 5));
  const dopo = await tutte(M.coda); assert.equal(dopo.at(-1).k, 'chiusura'); assert.equal(dopo.at(-1).motivo, 'spento');
  const n = dopo.length; gioca(M, { punti: 2 }); await M.R.blocco(); assert.equal((await tutte(M.coda)).length, n);
});

test('registro, registratore: coda che non si scrive e rete assente non fermano il gioco; le righe perse si contano e si dichiarano', async () => {
  const rotta = { tipo: 'browser', metti: async () => { throw new Error('disco pieno'); }, elenco: async () => [], leggi: async () => null, togli: async () => ({ ok: true }), stato: async () => ({}) };
  const M = mondo({ coda: rotta, invio: { daInviare: false, tic(){ throw new Error('non deve uscire'); }, invia: async () => { throw new Error('rete'); }, allaChiusura(){ throw new Error('x'); } } });
  assert.doesNotThrow(() => gioca(M, { punti: 5 }));
  await assert.doesNotReject(M.R.blocco());
  const s = M.R.stato(); assert.ok(s.perse > 10); assert.equal(s.scritte, 0); assert.match(s.problema, /coda non scrivibile/);
  // la coda torna a funzionare: il blocco dopo comincia con la nota delle righe perse
  const buona = codaMemoria(); M.R.coda = buona; M.R.invio = null;
  gioca(M, { punti: 1 }); await M.R.blocco();
  const rows = await tutte(buona); assert.equal(rows[0].k, 'nota'); assert.equal(rows[0].perse, s.perse);
  // memoria ferma da molto (nessun blocco fatto): oltre 4000 righe non si accumula
  const N = mondo(); N.ui.lobby.visible = false; N.E.startNewMatch();
  for (let i = 0; i < 4200; i++) N.E._natpfRacketShot({});
  assert.equal(N.R.buf.length, 4000); assert.ok(N.R.stato().perse >= 200);
  // blocchi grandi si dividono: nessuno oltre il limite
  await N.R.blocco(); for (const b of await N.coda.elenco()) assert.ok(b.byte <= REGISTRO.maxBlocco);
  assert.ok((await N.coda.elenco()).length > 1);
});

test('registro, registratore: con l\'invio le righe arrivano nello spazio (Worker vero, R2 finto) e la coda si svuota', async () => {
  dimentica();
  const CHIAVE = 'chiave-di-prova-123', env = { REGISTRO: r2Finto(), CHIAVE_LETTURA: CHIAVE, ALLOWED_ORIGINS: 'https://localhost:8443' }, coda = codaMemoria();
  const fetchW = (url, init = {}) => worker.fetch(new Request(url, { method: init.method, headers: { ...(init.headers || {}), Origin: 'https://localhost:8443', 'CF-Connecting-IP': '203.0.113.1' }, body: init.body }), env);
  const invio = new InvioRegistro({ coda, indirizzo: () => URL_R, fetch: fetchW });
  const M = mondo({ coda, invio });
  M.R.wallNow = () => Date.now(); M.R.giornata = null;       // il Worker accetta solo giorni vicini a oggi
  gioca(M); M.R.secondo(); await M.R.blocco(); await invio.invia({ forza: true });
  assert.deepEqual(await coda.elenco(), [], 'niente resta sul PC');
  assert.equal(invio.stato().rifiutati, 0); assert.ok(invio.stato().ultimoOk > 0);
  // con la chiave: il giorno c'è, con tutte le righe (il Worker non ne ha scartata nessuna: stessi campi previsti)
  const g = await (await worker.fetch(new Request(`${URL_R}giorni`, { headers: { Authorization: `Bearer ${CHIAVE}`, Accept: 'application/json' } }), env)).json();
  assert.equal(g.ok, true); assert.equal(g.giorni.length, 1); assert.equal(g.giorni[0].righe, M.R.stato().righe); assert.ok(g.giorni[0].blocchi >= 1);
});

// Revisione del 12/11: un nome può finire in un messaggio d'errore. Coperti anche il nome di prima di «Nuovo giocatore»,
// una parola sola di un nome e cognome, la forma senza accenti e i testi tra virgolette (chiavi della classifica)
test('registro, riservatezza: i nomi di tutta la giornata, anche a pezzi o senza accenti, non finiscono negli errori', async () => {
  const M = mondo({ nick: 'Zorbetta' }), { ui } = M;
  M.R.nomi();                                                                // il gioco ha visto il nome
  ui.events.nickname = '';                                                   // «Nuovo giocatore»: il nome di prima non c'è più
  M.errori.error({ message: 'dopo il reset: Zorbetta ancora qui', filename: 'https://x.example/assets/index-1.js', lineno: 1, colno: 1 });
  ui.events.nickname = 'Pippetta Ferràguti';  M.R.nomi(); ui.events.nickname = 'Gennarina Scoppola';
  M.errori.error({ message: 'Pippetta contro Gennarina, poi Ferraguti e SCOPPOLA', filename: 'a.js', lineno: 2, colno: 1 });
  M.errori.unhandledrejection({ reason: new TypeError("Cannot read properties of undefined (reading 'Zorbett')") });
  M.errori.error({ message: 'Zorbetta', filename: 'https://x.example/Zorbetta/b.js', lineno: 3, colno: 1 });
  await M.R.blocco();
  const rows = await tutte(M.coda), testo = rows.map(r => JSON.stringify(r)).join('\n'), err = rows.filter(r => r.k === 'errore');
  assert.equal(err.length, 4);
  for (const no of ['Zorbett', 'Pippetta', 'Ferr', 'Gennarina', 'Scoppola', 'SCOPPOLA']) assert.ok(!testo.includes(no), `${no} nel registro: ${testo}`);
  assert.equal(err[0].msg, 'dopo il reset: [nome] ancora qui'); assert.equal(err[1].msg, '[nome] contro [nome], poi [nome] e [nome]');
  assert.match(err[2].msg, /reading \[testo\]/); assert.equal(err[3].file, 'b.js');
  const nomi = ['Zorbetta', 'Pippetta Ferràguti', 'Gennarina Scoppola'];
  for (const r of rows) assert.deepEqual(F.controllaRiga(r, { nomi }), [], JSON.stringify(r));
  // il controllo dei test vede anche un pezzo di nome e la forma senza accenti
  assert.ok(F.controllaRiga({ k: 'errore', t: 1, msg: 'ciao ferraguti' }, { nomi }).some(m => /nome di chi gioca/.test(m)));
  // i nomi restano solo in memoria: nello spazio del browser non ci sono
  assert.ok(![...M.storage.m.values()].some(v => /Zorbetta|Pippetta|Gennarina/.test(v)));
});

test('registro, riservatezza: un soprannome uguale a un valore del gioco non rovina le righe (nomi solo nei testi liberi, a parola intera)', async () => {
  const M = mondo({ split: true, nick: 'Ace', livello: 'pro' }); M.E.natpfSplitNames = { p1: 'Ste', p2: 'an' };
  gioca(M, { punti: 2 }); M.ui.events.nickname = 'Pro'; M.R.nomi();
  M.errori.error({ message: 'Ace e Ste: stesso-schermo, anticipo', filename: 'a.js', lineno: 1, colno: 1 });
  await M.R.blocco();
  const rows = await tutte(M.coda), [partita] = rows.filter(r => r.k === 'partita'), colpi = rows.filter(r => r.k === 'colpo');
  assert.equal(partita.modo, 'stesso-schermo'); assert.ok(colpi.some(c => c.voto === 'anticipo')); assert.ok(colpi.some(c => c.gesto === 'backhand'));
  assert.equal(F.pulisci({ k: 'punto', t: 1, fine: 'ace', livello: 'pro' }, { nomi: ['Ace', 'Pro'] }).fine, 'ace');
  assert.equal(rows.find(r => r.k === 'errore').msg, '[nome] e [nome]: stesso-schermo, anticipo');
});

test('registro, testi enormi: pulire un testo di 1 MB costa pochi millisecondi (prima: un secondo fermo per 40.000 caratteri)', () => {
  const grande = 'x'.repeat(1024*1024), nomi = ['Mario Rossi'];
  for (const s of [grande, 'a.'.repeat(500000), '1.'.repeat(500000)]){
    const t0 = performance.now(); const out = F.pulisciTesto(s, { nomi, max: REGISTRO.maxMessaggio, virgolette: true }); const ms = performance.now() - t0;
    assert.ok(out.length <= REGISTRO.maxMessaggio); assert.ok(ms < 20, `${ms.toFixed(1)} ms`);
  }
  // anche dentro l'ascolto degli errori del gioco
  const M = mondo(), t0 = performance.now();
  M.errori.error({ message: 'y'.repeat(2*1024*1024), filename: 'z'.repeat(100000), lineno: 1, colno: 1 });
  M.errori.unhandledrejection({ reason: { message: 'w'.repeat(1024*1024), stack: ('at f (' + 'q'.repeat(300000) + ':1:2)\n').repeat(3) } });
  assert.ok(performance.now() - t0 < 50, `${(performance.now() - t0).toFixed(1)} ms`);
  assert.equal(M.R.buf.filter(l => l.includes('"k":"errore"')).length, 2);
});

test('registro, registratore: «voluto» solo se il gesto è davvero diverso; palla della CPU che arrivava; calibrazione automatica senza riga', async () => {
  const M = mondo(), { E, ui } = M; ui.lobby.visible = false; E.startNewMatch();
  E.ball.vel = { x: 1, y: -2, z: 20 }; E.ball.pos = { x: 0, y: 0.9, z: -11 };
  E._natpfRacketShot({ shot: 'TOPSPIN', intento: 'topspin' }); E._natpfRacketShot({ shot: 'slice', intento: 'flat' });
  // calibrazione: profilo automatico (nessun gesto chiesto) → niente; con i gesti → una riga
  E.natpfPhone._cal({ kind: 'step', step: 'still' }); E.natpfPhone._cal({ kind: 'done', profile: { simple: true } });
  E.natpfPhone._cal({ kind: 'step', step: 'still' }); E.natpfPhone._cal({ kind: 'attempt', want: 'dritto', ok: true }); E.natpfPhone._cal({ kind: 'done', profile: { simple: false } });
  await M.R.blocco();
  const rows = await tutte(M.coda), colpi = rows.filter(r => r.k === 'colpo');
  assert.equal(colpi[0].voluto, undefined, 'stesso gesto con le maiuscole diverse: niente «voluto»'); assert.equal(colpi[1].voluto, 'flat');
  assert.deepEqual(colpi[0].in, [null, 72, 0.9], 'palla che arrivava: tipo (solo Leggenda), km/h, altezza');
  const cal = rows.filter(r => r.k === 'calibrazione'); assert.equal(cal.length, 1); assert.equal(cal[0].prove, 1);
});

test('registro, registratore: tutorial dello stesso schermo «finito» solo con tutte le schede viste', async () => {
  const tut = (all) => ({ open: false, set: 'base', cards: [1, 2, 3], state: { visited: new Set(all ? [0, 1, 2] : []), all }, openFor(){ this.open = true; }, close(){ this.open = false; } });
  const p1 = tut(false), p2 = tut(true), M = mondo({ split: true, nick: '', tut: { p1, p2 } });
  p1.openFor({}); p2.openFor({}); M.avanti(500); p1.close('phone'); p2.close('phone');
  await M.R.blocco();
  const t = (await tutte(M.coda)).filter(r => r.k === 'tutorial');
  assert.deepEqual(t.map(r => [r.chi, r.chiusura, r.viste]), [['g', 'altro', 0], ['a', 'finito', 3]]);
});

test('registro, registratore: una partita a cavallo della mezzanotte resta tutta nella sua giornata; poi «avvio» del giorno nuovo', async () => {
  const M = mondo(); let wall = new Date(2026, 10, 14, 23, 59, 0).getTime(), t = 0;
  M.R.wallNow = () => wall + t; M.R.now = () => t; M.R.giornata = null; M.R.t0 = 0;
  const avanti = ms => { t += ms; M.avanti(ms); };
  const { E, ui } = M; ui.lobby.visible = false; E.startNewMatch();
  const g0 = M.R.stato().giorno;
  M.errori.error({ message: 'errore di ieri', filename: 'a.js', lineno: 1, colno: 1 });
  for (let i = 0; i < 6; i++){ avanti(15000); E._natpfRacketShot({}); E._awardPoint('player', 'Out'); M.R.secondo(); if (i === 2) await M.R.blocco(); }
  assert.notEqual(new Date(wall + t).getDate(), 14, 'siamo dopo mezzanotte');
  assert.equal(M.R.stato().giorno, g0, 'a partita in corso la giornata non cambia');
  for (let i = 0; i < 20 && E.phase !== 'MATCH_OVER'; i++){ E._awardPoint('player', 'Out'); }
  avanti(1000); M.R.secondo(); await M.R.blocco();
  assert.equal(M.R.stato().giorno, '2026-11-15');
  M.errori.error({ message: 'errore di ieri', filename: 'a.js', lineno: 1, colno: 1 });
  await M.R.blocco();
  const elenco = await M.coda.elenco(), per = {};
  for (const b of elenco){ const { giorno, postazione } = F.leggiIdBlocco(b.id); for (const l of (await M.coda.leggi(b.id)).trim().split('\n')){ const r = JSON.parse(l); (per[giorno] ||= []).push({ ...r, _post: postazione }); } }
  const [partita] = per['2026-11-14'].filter(r => r.k === 'partita');
  assert.ok(per['2026-11-14'].some(r => r.k === 'partita.fine'), 'la fine della partita sta nel giorno in cui è cominciata');
  for (const r of per['2026-11-14']) assert.equal(r._post, partita.g, 'stessa postazione della riga «partita»');
  const nuovo = per['2026-11-15']; assert.equal(nuovo[0].k, 'avvio'); assert.equal(nuovo[0].motivo, 'giorno nuovo'); assert.notEqual(nuovo[0].g, partita.g);
  assert.ok(!nuovo.some(r => ['punto', 'partita.fine'].includes(r.k)));
  assert.equal(nuovo.filter(r => r.k === 'errore').length, 1, 'gli errori si ricontano da zero nel giorno nuovo');
});

/* ---------- pannello dello stand ---------- */
test('registro, pannello: stato in parole semplici', () => {
  const base = { acceso: true, partite: 12, inMemoria: 4, coda: { righe: 30, blocchi: 2, byte: 5000, tipo: 'programma' }, invio: { configurato: true, ultimoOk: new Date(2026, 10, 14, 14, 32).getTime(), ultimoErrore: null, inCorso: false }, cerca: false };
  assert.equal(testoStato(base), 'Oggi 12 partite registrate · ultimo invio riuscito alle 14:32 · 34 righe ancora in coda (5 kB).');
  assert.equal(testoStato({ ...base, partite: 1, inMemoria: 0, coda: { righe: 0, blocchi: 0, byte: 0, tipo: 'browser' } }), 'Oggi 1 partita registrata · ultimo invio riuscito alle 14:32 · niente in coda.');
  assert.match(testoStato({ ...base, invio: { configurato: false } }), /indirizzo dello spazio non configurato: 34 righe in coda su questo computer/);
  assert.match(testoStato({ ...base, invio: { configurato: true, ultimoOk: null, ultimoErrore: 'rete assente o Worker non raggiungibile' } }), /ancora nessun invio riuscito · 34 righe ancora in coda \(5 kB\) · invio non riuscito: rete assente o Worker non raggiungibile; si riprova da solo/);
  assert.match(testoStato({ ...base, coda: { righe: 3, tipo: 'memoria' } }), /solo in memoria/);
  assert.match(testoStato({ ...base, acceso: false }), /^Registro spento/);
  assert.match(testoStato({ ...base, cerca: true }), /cerco l’indirizzo/);
  // area stretta: testo corto su una riga, con il problema
  assert.equal(testoStato({ ...base, invio: { configurato: true, ultimoOk: 1, ultimoErrore: 'rete assente o Worker non raggiungibile' } }, { corto: true }), 'Oggi 12 partite · 34 righe in coda · invio non riuscito: rete assente o Worker non raggiungibile.');
  assert.equal(testoStato({ ...base, invio: { configurato: false } }, { corto: true }), 'Oggi 12 partite · indirizzo non configurato · 34 righe in coda.');
  assert.equal(testoStato({ ...base, acceso: false }, { corto: true }), 'Registro spento.');
  assert.equal(nomeNelloZip(ID(7)), 'registro/2026-11-14/abcdefgh/00007-ab12.jsonl'); assert.equal(nomeNelloZip('x'), null);
});

/* ---------- B36.0: campi della direzione dei colpi (docs/b36/misure-b36-0.md) ---------- */
// un rimbalzo come lo fa il motore: anello, poi il conto dei rimbalzi
const rimbalza = (E, x, z) => { E._spawnBounceRing(x, z); E.ball.bounceCountOnCurrentSide = (E.ball.bounceCountOnCurrentSide || 0) + 1; };

test('registro, B36.0: la riga del colpo aspetta il primo rimbalzo vero (rx, rz, fu come l’arbitro del motore); piatto, scarto, tempo; modello nella partita', async () => {
  const M = mondo(), { E, ui, R } = M; ui.lobby.visible = false; E.startNewMatch(); E.ball.inPlay = true;
  const colpo = o => { M.avanti(900); E._natpfRacketShot({ shot: 'topspin', ...o }); };
  colpo({ face: .42, t: -.38, natpf: { aimDev: 8.94 } });              // 1: dentro
  M.avanti(700); rimbalza(E, 1.414, -8.617); rimbalza(E, 1.1, -3);      // (il secondo rimbalzo non conta)
  E.ball.lastHitter = 'opponent'; E.ball.bounceCountOnCurrentSide = 0; rimbalza(E, .3, 7.5);   // palla della CPU: niente
  colpo({ face: -1, t: .6, natpf: { aimDev: -21.5 } }); rimbalza(E, -4.48, -9.7);              // 2: fuori di lato
  colpo({ face: 0, t: 1.4, natpf: { aimDev: null } }); rimbalza(E, .5, 3);                    // 3: nella propria metà: fuori
  colpo({ face: .1, t: 0 }); rimbalza(E, 1, -12.3);                                           // 4: lungo: fuori
  colpo({ face: .2, t: .1, natpf: { aimDev: 5 } }); rimbalza(E, 4.3, -12.1);                  // 5: sulle righe, dentro la tolleranza
  colpo({ face: .3, derived: true, t: .2 }); rimbalza(E, 0, -8);                              // 6: intenzione ricostruita: niente piatto
  colpo({ face: .5, t: 0, rule: 'nuova' });                                                   // 7: preso al volo dalla CPU
  E.ball.lastHitter = 'opponent'; M.avanti(800); E._awardPoint('player', 'Nice Shot!');
  await R.blocco();
  const rows = await tutte(M.coda), colpi = rows.filter(r => r.k === 'colpo'), [partita] = rows.filter(r => r.k === 'partita'), [avvio] = rows.filter(r => r.k === 'avvio');
  assert.equal(avvio.v, 6, 'formato delle righe 6: con i campi della direzione, le misure del B66, i campi del B71, gli assi del B74 e, dal B77, gli assi sempre scritti e la forma dei colpi'); assert.equal(partita.dir, 'classica');
  const v = c => [c.pf, c.dv, c.tu, c.rx, c.rz, c.fu, c.nr];
  assert.deepEqual(colpi.map(v), [
    [.42, 8.9, -.38, 1.41, -8.62, undefined, undefined],
    [-1, -21.5, .6, -4.48, -9.7, 1, undefined],
    [0, undefined, 1.4, .5, 3, 1, undefined],
    [.1, undefined, 0, 1, -12.3, 1, undefined],
    [.2, 5, .1, 4.3, -12.1, undefined, undefined],
    [undefined, undefined, .2, 0, -8, undefined, undefined],
    [.5, undefined, 0, undefined, undefined, undefined, 1],
  ]);
  // il tempo della riga è quello del colpo (non del rimbalzo), le righe restano nell'ordine dei colpi e prima del punto
  const t0 = colpi.map(c => c.t); assert.deepEqual([...t0].sort((a, b) => a - b), t0);
  assert.equal(colpi[0].t, 900, 'tempo del colpo');
  const [punto] = rows.filter(r => r.k === 'punto'); assert.ok(rows.indexOf(colpi.at(-1)) < rows.indexOf(punto));
  for (const r of rows) assert.deepEqual(F.controllaRiga(r, { nomi: M.nomi }), [], JSON.stringify(r));
});

test('registro, B36.0: Precision scrive la zona chiesta (zp) e il modello della direzione nella riga del minigioco', async () => {
  const M = mondo(), { E, ui, R } = M; ui.lobby.visible = false;
  ui.events.active = { id: 'precision', zoneIdx: 1, score: 0, over: false }; ui.events.start('precision');
  E.ball.inPlay = true; M.avanti(1000); E._natpfRacketShot({ face: -.6, t: .05, natpf: { aimDev: -11.4 } }); rimbalza(E, -2.6, -9.1);
  ui.events.active.zoneIdx = 2; M.avanti(3000); E._natpfRacketShot({ face: .7, t: -.2, natpf: { aimDev: 12.8 } }); rimbalza(E, 2.9, -9.6);
  ui.events.active.score = 160; M.avanti(2000); ui.events.finish();
  await R.blocco();
  const rows = await tutte(M.coda), colpi = rows.filter(r => r.k === 'colpo'), [mini] = rows.filter(r => r.k === 'minigioco');
  assert.deepEqual(colpi.map(c => [c.amb, c.zp, c.pf, c.dv, c.rx, c.rz]), [['minigioco', 1, -.6, -11.4, -2.6, -9.1], ['minigioco', 2, .7, 12.8, 2.9, -9.6]]);
  assert.equal(mini.gioco, 'precision'); assert.equal(mini.dir, 'classica'); assert.equal(mini.punti, 160);
  assert.ok(rows.indexOf(colpi[1]) < rows.indexOf(mini));
  // negli altri minigiochi niente zona
  ui.events.active = { id: 'rush', zoneIdx: 0, score: 0, over: false }; ui.events.start('rush');
  E._natpfRacketShot({ face: 0, t: 0 }); rimbalza(E, 0, -8); ui.events.finish(); await R.blocco();
  const ultimo = (await tutte(M.coda)).filter(r => r.k === 'colpo').at(-1); assert.equal(ultimo.zp, undefined); assert.equal(ultimo.amb, 'minigioco');
});

test('registro, B36.0: stesso schermo, il colpo del Player 2 prende il suo rimbalzo; nessuna riga persa (palla in volo, menu, 6 s senza rimbalzo)', async () => {
  const M = mondo({ split: true, nick: '' }), { E, ui, R } = M; ui.lobby.visible = false; E.startNewMatch(); E.ball.inPlay = true;
  M.avanti(900); E._natpfRacketShot({ who: 'p2', face: .3, t: .2 }); rimbalza(E, -1.2, 9.4);          // P2 verso +z: dentro
  M.avanti(900); E._natpfRacketShot({ who: 'p2', face: .3, t: .2 }); rimbalza(E, 1, -2);              // P2, nella sua metà: fuori
  M.avanti(900); E._natpfRacketShot({ who: 'player', face: .1, t: 0 });
  await R.blocco();                                                                                   // palla ancora in volo: aspetta
  let rows = await tutte(M.coda);
  assert.deepEqual(rows.filter(r => r.k === 'colpo').map(c => [c.chi, c.rx, c.rz, c.fu]), [['a', -1.2, 9.4, undefined], ['a', 1, -2, 1]]);
  rimbalza(E, .4, -7.7); await R.blocco();
  rows = await tutte(M.coda);
  assert.deepEqual(rows.filter(r => r.k === 'colpo').at(-1).rx, .4, 'scritta nel blocco dopo, con il rimbalzo');
  // nessun rimbalzo per più di 6 s: si scrive senza; poi menu a metà scambio: il colpo prima della fine della partita
  M.avanti(900); E._natpfRacketShot({ who: 'player', face: .1, t: 0 }); M.avanti(6500); R.secondo(); await R.blocco();
  rows = await tutte(M.coda); assert.equal(rows.filter(r => r.k === 'colpo').length, 4);
  M.avanti(900); E._natpfRacketShot({ who: 'player', face: .1, t: 0 });
  E.autoPlayMode = true; ui.lobby.visible = true; M.avanti(1000); R.secondo(); await R.blocco();
  rows = await tutte(M.coda);
  const colpi = rows.filter(r => r.k === 'colpo'), [fine] = rows.filter(r => r.k === 'partita.fine');
  assert.equal(colpi.length, 5); assert.ok(rows.indexOf(colpi.at(-1)) < rows.indexOf(fine)); assert.equal(fine.colpi + (fine.colpi2 || 0), 5);
});

test('registro, B36.0: la riga del colpo dice «fuori» con la regola dell’arbitro del motore (righe e tolleranza)', () => {
  const src = fs.readFileSync(new URL('../src/game_engine.js', import.meta.url), 'utf8');
  assert.match(src, /BASELINE_Z: 11\.89,/); assert.match(src, /SINGLES_X: 4\.115,/);
  assert.match(src, /Math\.abs\(this\.ball\.pos\.x\) > S\.SINGLES_X \+ 0\.22/); assert.match(src, /Math\.abs\(this\.ball\.pos\.z\) > S\.BASELINE_Z \+ 0\.28/);
  assert.match(src, /this\._spawnBounceRing\(this\.ball\.pos\.x, this\.ball\.pos\.z\)/);
  assert.equal(LINEE.x, 4.115 + .22); assert.equal(LINEE.z, 11.89 + .28);
});

// B60: km/h del colpo della racchetta nella riga «colpo» (il motore li dà alle statistiche della partita subito dopo il
// colpo, mentre la riga aspetta il rimbalzo): solo di chi ha colpito, non dei servizi né del compagno, il primo valore
test('registro, B60: la riga «colpo» porta i km/h del colpo (quelli scritti sopra il colpo), solo di chi ha colpito', async () => {
  const visti = [], stats = { shot(E, q){ visti.push(q); } };
  const M = mondo({ stats }), { E, ui } = M; ui.lobby.visible = false; E.startNewMatch();
  M.avanti(3000); E._startServeToss(E.player); M.avanti(900); E._executeServeHit(E.player, {});
  E.natpfStats.shot(E, { role: 'p1', kmh: 142, serve: true });                        // il servizio: non va nei colpi
  M.avanti(1200); E._natpfRacketShot({ who: 'player', shot: 'forehand', power: .6, tau: .01, grade: 'Perfetto' });
  E.natpfStats.shot(E, { role: 'p2', kmh: 70 });                                       // l'altro giocatore: non è suo
  E.natpfStats.shot(E, { role: 'p1', kmh: 97.4, partner: true });                      // il compagno nel doppio: no
  E.natpfStats.shot(E, { role: 'p1', kmh: 96.6 });
  E.natpfStats.shot(E, { role: 'p1', kmh: 120 });                                      // (un secondo valore non cambia)
  M.avanti(1200); E._natpfRacketShot({ who: 'player', shot: 'backhand', power: .5, tau: .02, grade: 'Buono' });
  E.natpfStats.shot(E, { role: 'p1', kmh: 'boh' });                                    // valore che non è un numero: niente
  M.avanti(800); E._awardPoint('player', 'Out');
  M.R.secondo(); await M.R.blocco();
  const colpi = (await tutte(M.coda)).filter(r => r.k === 'colpo');
  assert.equal(colpi.length, 2); assert.equal(colpi[0].kmh, 97); assert.equal('kmh' in colpi[1], false);
  assert.equal(visti.length, 6, 'le statistiche della partita ricevono tutto come prima');
  assert.ok(F.CAMPI.includes('kmh'), 'campo già accettato dal Worker (lo usa il servizio): niente da ricaricare');
});

// 17/11 (collaudo dell'utente sulla 17.1: «dritto e rovescio invertiti a volte»): la riga «colpo» dice da che parte di chi
// colpisce era la palla prima del colpo (pl: +1 alla sua destra, −1 alla sua sinistra, 0 entro 0,3 m), nel riferimento di
// chi colpisce (il Player 2 guarda dall'altra parte), accanto a «lato» (parte del corpo del colpo)
test('registro, 17/11: la riga «colpo» porta il lato della palla (pl) accanto al lato del colpo, anche per il Player 2', async () => {
  const M = mondo(), { E, ui } = M; ui.lobby.visible = false; E.startNewMatch();
  E.player.pos = { x: 0, y: 0, z: 11 }; E.opponent.pos = { x: 1, y: 0, z: -11 };
  M.avanti(3000); E._startServeToss(E.player); M.avanti(900); E._executeServeHit(E.player, {});
  const colpo = (x, o) => { E.ball.pos = { x, y: 1, z: 0 }; E.ball.vel = { x: 0, y: 0, z: 10 }; M.avanti(1200); E._natpfRacketShot(o); };
  colpo(.9, { who: 'player', shot: 'forehand', contact: 1 });          // palla a destra, dritto di un destro: d'accordo
  colpo(-.8, { who: 'player', shot: 'forehand', contact: 1 });         // palla a sinistra, dritto: dalla parte opposta
  colpo(.1, { who: 'player', shot: 'backhand', contact: -1 });         // palla addosso: 0
  colpo(1.9, { who: 'p2', shot: 'forehand', contact: 1 });             // Player 2: 0,9 m alla sua SINISTRA (guarda verso +z)
  M.avanti(800); E._awardPoint('player', 'Out');
  M.R.secondo(); await M.R.blocco();
  const colpi = (await tutte(M.coda)).filter(r => r.k === 'colpo');
  assert.deepEqual(colpi.map(r => [r.pl, r.lato]), [[1, 1], [-1, 1], [0, -1], [-1, 1]]);
  assert.ok(F.CAMPI.includes('pl'), 'campo nuovo (il Worker lo tiene dopo la ricarica; prima lo scarta, la riga resta)');
});

/* ---------- B66: sensori, calibrazione, collegamento, rete e blocco del telefono (docs/b66/registro-sensori.md) ---------- */
test('registro, B66: misure di un telefono in una partita (sensori, ritardo, numeri dei colpi, rete, blocco, calibrazione)', () => {
  const M = new MisureTelefono();
  // sensori: rapporti dal telefono [campioni, ms, buchi, buco più lungo, intervallo dichiarato, saturi acc, saturi giro]
  M.stato({ sq: [60, 1000, 0, 0, 16, 0, 0] }, 1000); M.stato({ sq: [55, 1000, 2, 140, 16, 0, 1] }, 2000); M.stato({ sq: [3, 40, 0, 0, 16, 0, 0] }, 2040);
  M.stato({ sq: [42, 1000, 1, 90, 16, 1, 0] }, 3040); M.stato({ sq: 'x' }, 3100); M.stato({ sq: [1, 2] }, 3200);
  // collegamento: 5 colpi, uno perso (il 4), uno fuori ordine (il 3 dopo il 5), orologi allineati tranne l'ultimo
  const colpo = (seq, ritardo, now, extra = {}) => M.arrivato({ seq, at: (now - ritardo)/1000, receivedAt: now/1000, path: seq % 2 ? 'fast' : 'reliable', confidence: .8, margin: 1.1 + seq/10, ...extra }, { now, clockOk: !extra.stimato });
  colpo(1, 40, 5000); colpo(2, 60, 7000, { gapMs: 66 }); colpo(5, 50, 9000); colpo(3, 200, 9100); colpo(6, 0, 11000, { stimato: true });
  const g = M.giocato(2, 7010); assert.deepEqual(g, { rit: [60, 70], mg: 1.3, gb: 66 }, 'B71: la confidenza del telefono non c\'è più (cf è quella del gioco)');
  assert.equal(M.giocato(2, 7020), null, 'una volta sola'); assert.equal(M.giocato(5, 13000), null, 'troppo tardi');
  assert.equal(M.giocato(6, 11005).rit, null, 'senza orologi allineati il ritardo non si misura');
  // pagina del telefono ricaricata: i numeri ripartono, il tratto di prima si chiude (manca il 4)
  colpo(1, 45, 20000); colpo(2, 45, 21000);
  // rete e batteria dall'app [rssi, GHz, Mbps, batteria, carica, temperatura ×10, fissa, schermi spenti]
  M.stato({ ap: [-60, 5, 433, 80, 0, 305, 1, 3] }, 4000); M.stato({ ap: [-75, 5, 144, 79, 0, 331, 1, 3] }, 9000); M.stato({ ap: [-58, 2.4, 72, 78, 1, 320, 0, 4] }, 15000);
  // blocco dei tocchi: [tocchi bloccati, sblocchi dello staff sul telefono, pagina nascosta]
  M.stato({ lk: 1, lc: [0, 0, 0] }, 1000); M.stato({ lk: 1, lc: [3, 0, 1] }, 5000); M.stato({ lk: 0, lc: [3, 1, 1] }, 6000);   // sblocco dello staff
  M.stato({ lk: 1 }, 7000); M.sbloccoDalPc(9000); M.stato({ lk: 0 }, 9500);                                                // dal PC
  M.stato({ lk: 1 }, 10000); M.stato({ lk: 0 }, 20000);                                                                    // da solo
  M.stato({ lk: 1, lc: [1, 0, 0] }, 21000);                                                                                // pagina ricaricata: i conti ripartono
  // calibrazione: 3 colpi con il colpo tipico non ancora suo, il centro della mira dal 4° colpo
  for (let i = 0; i < 25; i++) M.calColpo({ proprio: i >= 3, dev: i >= 3 ? 10 - i : null });
  M.segni++; M.ricalibra++;
  const o = JSON.parse(JSON.stringify(M.fine(25000, { tip: [520, 610], ref: [600, 600], tipo: 'calibrato', soglia: [70, 120] })));
  assert.deepEqual(o.tq, { hz: [55, 42], n: 160, b: 3, bm: 140, bg: 1, iv: 16, sat: [1, 1] });
  assert.deepEqual(o.lat, { arr: [45, 200, 200], ris: [70, 70, 70], jit: 67, n: 7, stimati: 1, persi: 1, ordine: 1, vie: [4, 3] });
  assert.deepEqual(o.wifi, { rssi: [-60, -75], bd: 5, mbps: [144, 72], bt: [80, 78], ch: 1, tc: 33.1, fx: .67 });
  assert.deepEqual(o.blocco, { durS: 22, tb: 4, ss: 1, sp: 1, sd: 1, us: 1, sc: 1 });
  assert.deepEqual(o.cal, { tip: [520, 610], tipN: 3, cen: 3, dvi: [2.5, -9.5], seg: 1, ric: 1, ref: [600, 600], tipo: 'calibrato', soglia: [70, 120] });
  // un telefono di prima (nessuna misura nuova): la frequenza dalla media mobile del telefono, niente altro
  const V = new MisureTelefono(); V.hzTelefono(60); V.hzTelefono(58); V.hzTelefono(0);
  assert.deepEqual(JSON.parse(JSON.stringify(V.fine(1000))), { tq: { hz: [59, 58], fonte: 'telefono' } });
  assert.deepEqual(new MisureTelefono().fine(0), {});
  assert.equal(percentile([5, 1, 3, 2, 4], .5), 3); assert.equal(percentile([], .5), null);
  // pause: motivo, volte, secondi (anche cambiando motivo e per il Player 2)
  const P = new Pause(); P.cambia('', 'segnale debole', 1000); P.cambia('', 'segnale debole', 1500); P.cambia('', 'pagina nascosta', 3000); P.cambia('', null, 4000);
  P.cambia(' (2)', 'scollegato', 5000); P.cambia('', 'segnale debole', 6000);
  assert.deepEqual(P.fine(7000), { 'segnale debole': [2, 3], 'pagina nascosta': [1, 1], 'scollegato (2)': [1, 2] });
});

test('registro, B66: la partita scrive le misure del telefono e il colpo confidenza, margine, buco e ritardo; righe pulite e accettate', async () => {
  const M = mondo(), { E, ui, R } = M, ph = E.natpfPhone;
  let ora = 0; const adesso = () => { ora = R.now(); return ora; };
  Object.assign(ph, { device: { ...ph.device, version: '2026-11-10.1', app: '1.0.4' }, profile: { ref: 600, on: 70, minPeak: 120 }, typicalModel: { value: null }, link: { ...ph.link, stats: () => ({ clockOk: true }) } });
  ui.lobby.visible = false; E.startNewMatch(); E.ball.inPlay = true;
  let seq = 0;
  // (B71: cf è la confidenza del tipo di colpo del gioco, intent.conf; quella del telefono, confidence, non si scrive più)
  const colpo = (dev, gap, conf) => {
    M.avanti(900); seq++; const now = adesso();
    ph._sw({ natpf: {} }, { seq, at: (now - 55)/1000, receivedAt: now/1000, path: 'fast', confidence: .45, margin: 1.08, ...(gap ? { gapMs: gap } : {}) });
    M.avanti(8); E._natpfRacketShot({ shot: 'forehand', ...(conf != null ? { conf } : {}), natpf: { seq, typicalOwn: seq > 2, aimDev: dev } });
  };
  ph._st({ sq: [60, 1000, 0, 0, 16, 0, 0], lk: 1, lc: [0, 0, 0], ap: [-62, 5, 390, 70, 0, 300, 1, 0] }); M.avanti(1000);
  ph._st({ sq: [58, 1000, 1, 120, 16, 0, 0], lk: 1, lc: [2, 0, 0], ap: [-66, 5, 300, 69, 0, 310, 1, 1] });
  colpo(null, 0, .5); colpo(null, 70, .123); colpo(4.2);
  ph.typicalModel.value = 640;
  ui._holdAction({ kind: 'pause', why: 'segnale debole' }, 'telefono'); M.avanti(2000); ui._holdAction({ kind: 'resume' }, 'telefono');
  ph.unlockTouch(); M.avanti(100); ph._st({ lk: 0 });
  ph._dg('verso', { causa: 'rilevatore', stato: -1, ruolo: 'p1' });
  E.ball.lastHitter = 'opponent'; M.avanti(800); E._awardPoint('player', 'Nice Shot!');
  E.phase = 'MATCH_OVER'; M.avanti(10); R.secondo(); await R.blocco();
  const rows = await tutte(M.coda), colpi = rows.filter(r => r.k === 'colpo'), [partita] = rows.filter(r => r.k === 'partita'), [fine] = rows.filter(r => r.k === 'partita.fine');
  assert.deepEqual(partita.tel, { strada: 'lan', rtt: 14, so: 'Android 14', browser: 'Chrome 126', pv: '2026-11-10.1', app: '1.0.4' }, 'pagina del telefono rimasta indietro e app');
  assert.deepEqual(colpi.map(c => [c.cf, c.mg, c.gb, c.rit]), [[.5, 1.08, undefined, [55, 63]], [.12, 1.08, 70, [55, 63]], [undefined, 1.08, undefined, [55, 63]]], 'cf: la confidenza del gioco (2 decimali), mai quella del telefono');
  assert.deepEqual(fine.tq, { g: { hz: [59, 58], n: 118, b: 1, bm: 120, bg: 1, iv: 16 } });
  assert.deepEqual(fine.lat, { g: { arr: [55, 55, 55], ris: [63, 63, 63], jit: 0, n: 3, vie: [3, 0] } });
  assert.deepEqual(fine.wifi, { g: { rssi: [-64, -66], bd: 5, mbps: [345, 300], bt: [70, 69], ch: 0, tc: 31, fx: 1 } });
  assert.equal(fine.blocco.g.sp, 1, 'sbloccato dal PC'); assert.equal(fine.blocco.g.tb, 2); assert.equal(fine.blocco.g.sc, 1);
  assert.deepEqual(fine.cal, { g: { tip: [null, 640], tipN: 2, cen: 2, seg: 1, ref: [600, 600], tipo: 'calibrato', soglia: [70, 120] } });
  assert.deepEqual(fine.pause, { 'segnale debole': [1, 2] });
  for (const r of rows) assert.deepEqual(F.controllaRiga(r, { nomi: M.nomi }), [], JSON.stringify(r));
  // la stessa riga, dal Worker: identica (campi del B66 nella sua lista)
  const W = await import('../cloudflare/registro-worker.js');
  for (const r of [fine, ...colpi, partita]) assert.deepEqual(W.pulisci(r), r);
  // peso: la riga di fine partita con tutte le misure resta piccola
  assert.ok(JSON.stringify(fine).length < 900, `partita.fine: ${JSON.stringify(fine).length} caratteri`);
});

test('registro, B66: senza telefono (mouse) e con un telefono di prima la partita non scrive misure vuote', async () => {
  const M = mondo({ ctrl: 'mouse' }), { E } = M; E.natpfPhone.connected = false;
  gioca(M, { punti: 3 }); M.avanti(10); M.R.secondo(); M.R._finePartita('interrotta', 'menu'); await M.R.blocco();
  const [fine] = (await tutte(M.coda)).filter(r => r.k === 'partita.fine');
  for (const k of ['tq', 'lat', 'wifi', 'blocco', 'cal', 'pause']) assert.equal(fine[k], undefined, k);
});

/* ---------- B71: registri della fiera del 18 e 19/11 (docs/b71/registro-tempo.md) ---------- */
test('registro, B71: la pausa del Player 2 nello stesso schermo si conta una volta, con i suoi secondi (prima una pausa al secondo)', async () => {
  // il motivo nudo e la chiave salvata («pagina nascosta (2)») si confrontavano: a ogni controllo la pausa si chiudeva e
  // si riapriva (nei registri: «pagina nascosta (2)» 127 volte in 127 s, «sensori fermi (2)» 33 in 33 s)
  const P = new Pause();
  for (let s = 1; s <= 5; s++) P.cambia(' (2)', 'pagina nascosta', s*1000);
  P.cambia(' (2)', null, 6000);
  assert.deepEqual(P.fine(7000), { 'pagina nascosta (2)': [1, 5] });
  // con il registratore: il controllo al secondo legge il motivo della pausa del Player 2 (ui.split.hold)
  const M = mondo({ split: true }), { E, ui, R } = M;
  ui.lobby.visible = false; E.startNewMatch();
  ui.split.hold = { why: 'pagina nascosta' }; for (let i = 0; i < 5; i++){ M.avanti(1000); R.secondo(); }
  ui.split.hold = null; M.avanti(1000); R.secondo();
  ui.split.hold = { why: 'sensori fermi' }; for (let i = 0; i < 3; i++){ M.avanti(1000); R.secondo(); }
  ui.split.hold = null; M.avanti(1000); R.secondo();
  // il Player 1 (motivo e ripresa dal gioco, _holdAction) come prima
  ui._holdAction({ kind: 'pause', why: 'segnale debole' }, 'telefono'); M.avanti(2000); ui._holdAction({ kind: 'wait', why: 'segnale debole' }, 'telefono'); M.avanti(1000); ui._holdAction({ kind: 'resume' }, 'telefono');
  R._finePartita('interrotta', 'menu'); await R.blocco();
  const [fine] = (await tutte(M.coda)).filter(r => r.k === 'partita.fine');
  assert.deepEqual(fine.pause, { 'pagina nascosta (2)': [1, 5], 'sensori fermi (2)': [1, 3], 'segnale debole': [1, 3] });
});

test('registro, B71: colpo a vuoto «tardi» con l’errore di tempo e la forza; ritardo dello schermo nella riga della partita', async () => {
  const M = mondo(), { E, ui, R } = M; E.natpfPhone.displayLagMs = 80;
  ui.lobby.visible = false; E.startNewMatch();
  M.avanti(500); E._natpfEarlyWhiff({ actor: E.player, natpfWhy: 'tardi', lead: -.2341, strength: 1180.4 });
  M.avanti(500); E._natpfEarlyWhiff({ actor: E.player, natpfWhy: 'tardi' });                    // un motore di prima: senza misure
  M.avanti(500); E._natpfEarlyWhiff({ actor: E.player, lead: .6123, strength: 700 });             // in anticipo come prima
  R._finePartita('interrotta', 'menu'); await R.blocco();
  const rows = await tutte(M.coda), vuoti = rows.filter(r => r.k === 'vuoto'), [p] = rows.filter(r => r.k === 'partita');
  assert.deepEqual(vuoti.map(v => [v.perche, v.ms, v.f]), [['tardi', -234, 1180], ['tardi', undefined, undefined], ['presto', 612, 700]]);
  assert.equal(p.displayLagMs, 80);
  for (const r of rows) assert.deepEqual(F.controllaRiga(r, { nomi: M.nomi }), [], JSON.stringify(r));
  const W = await import('../cloudflare/registro-worker.js'); assert.deepEqual(W.pulisci(p), p, 'il Worker nuovo tiene il campo');
  assert.deepEqual([...F.CAMPI_B71T], ['displayLagMs']); assert.ok(F.CAMPI.includes('displayLagMs'));
  // mai misurato: 0; con il mouse niente
  const M0 = mondo(); M0.ui.lobby.visible = false; M0.E.startNewMatch(); await M0.R.blocco();
  assert.equal((await tutte(M0.coda)).find(r => r.k === 'partita').displayLagMs, 0);
  const Mm = mondo({ ctrl: 'mouse' }); Mm.ui.lobby.visible = false; Mm.E.startNewMatch(); await Mm.R.blocco();
  assert.equal((await tutte(Mm.coda)).find(r => r.k === 'partita').displayLagMs, undefined);
});

// B71, revisione: la modalità fiera (natpfUi.fiera.on) decide correzione dell'anticipo, ritardo dello schermo non sommato,
// «Perfetto» e segno di fiera, ma non era scritta: «fiera» e stand.fiera sono il formato della partita in fiera
test('registro, B71 revisione: la riga «partita» dice la modalità fiera (stand.modo), che non è il formato in fiera', async () => {
  for (const [on, fair] of [[true, false], [false, true], [false, false]]){
    const M = mondo(), { E, ui } = M; E.natpfUi = ui; ui.fiera = { on }; E.score.fair = fair;
    ui.lobby.visible = false; E.startNewMatch(); await M.R.blocco();
    const p = (await tutte(M.coda)).find(r => r.k === 'partita'), tag = `fiera ${on} formato ${fair}`;
    assert.equal(p.stand.modo, on ? 'fiera' : undefined, tag); assert.equal(p.fiera, fair, tag);
    assert.deepEqual(F.controllaRiga(p, { nomi: M.nomi }), [], tag);
    const W = await import('../cloudflare/registro-worker.js'); assert.deepEqual(W.pulisci(p), p, `${tag}: anche il Worker (modo è un campo di sempre)`);
  }
});

/* ---------- B77: forma del colpo e credibilità della cima (formato 6, docs/b77/riconoscimento.md §3) ---------- */
// La riga «colpo» del telefono porta, compatti: sh la forma [piano, salita, rotazione sul manico, inclinazione del manico,
// velocità della testa, della mano], rr la salita abituale usata, tp la forza per il tipo, pk il picco °/s (quello vero se
// c'è), an l'ampiezza in gradi, vt il gesto verticale (u, d, v), pp 1 = tipo dal proprio gesto degli esercizi, cr la
// credibilità della cima (esito.cred: lo aggiunge la tappa B36.3 della direzione «Nuova»; qui con un esito finto)
test('registro, B77 (formato 6): la riga del colpo del telefono porta la forma (sh), gli ingressi del tipo (rr, tp, pk, an, vt, pp) e la credibilità della cima (cr)', async () => {
  const M = mondo(), { E, ui, R } = M, ph = E.natpfPhone;
  Object.assign(ph, { link: { ...ph.link, stats: () => ({ clockOk: true }) } });
  ui.lobby.visible = false; E.startNewMatch(); E.ball.inPlay = true;
  let seq = 0;
  const colpo = (s, e = {}) => { M.avanti(900); seq++; const now = R.now(); ph._sw({ natpf: {} }, { seq, at: (now - 55)/1000, receivedAt: now/1000, path: 'fast', margin: 1.2, ...s }); M.avanti(8); E._natpfRacketShot({ shot: 'TOPSPIN', ...e, natpf: { seq } }); };
  // 1: forma intera, salita abituale, gesto verticale, picco vero, credibilità della cima
  colpo({ peak: 987.4, rawPeak: 1153.2, angle: 156, vert: 'up', shape: { plane: .4264, rise: -.6781, roll: -.0094, tilt: .3812, head: 13.43, hand: 4.97 } },
    { shot: 'SLICE', power: .731, int: { typePower: .7349, riseRef: -.228, why: ["dall'alto in basso (-0.68, abituale -0.23)"] }, esito: { cred: .8472 } });
  // 2: senza salita abituale né gesto verticale né picco vero; tipo dal proprio pallonetto degli esercizi
  colpo({ peak: 520, angle: 80.6, shape: { plane: -.2, rise: .95, roll: 0, tilt: .5, head: 5.04, hand: 2 } },
    { shot: 'LOB', power: .4, int: { typePower: .25, riseRef: null, byShape: true, why: ['come il tuo pallonetto', 'distanza 0.4 (dal colpo normale 2.1)'] } });
  // 3: pagina del telefono senza la forma: nessun campo nuovo (nemmeno tp)
  colpo({ peak: 700, angle: 60 }, { power: .5, int: { typePower: .5, riseRef: .1 } });
  // 4: colpo senza numero (webcam, mouse) e credibilità non finita: niente
  M.avanti(900); E._natpfRacketShot({ shot: 'TOPSPIN', esito: { cred: NaN } });
  // 5: estremi (credibilità 0, forma ai limiti, gesto verticale verso il basso)
  colpo({ peak: 800, rawPeak: 850, angle: 90, vert: 'down', shape: { plane: 1, rise: 0, roll: 1, tilt: -1, head: 0, hand: 0 } }, { int: { typePower: 1, riseRef: .3 }, esito: { cred: 0 } });
  // 6: gesto verticale senza verso, credibilità 1
  colpo({ peak: 300, angle: 20, vert: 'v', shape: { plane: 0, rise: .5, roll: 0, tilt: 0, head: 2, hand: 1 } }, { int: { typePower: .05 }, esito: { cred: 1 } });
  E.ball.lastHitter = 'opponent'; M.avanti(800); E._awardPoint('player', 'Nice Shot!');
  await R.blocco();
  const rows = await tutte(M.coda), colpi = rows.filter(r => r.k === 'colpo');
  const N = undefined;
  assert.deepEqual(colpi.map(c => [c.sh, c.rr, c.tp, c.pk, c.an, c.vt, c.pp, c.cr]), [
    [[.43, -.68, -.01, .38, 13.4, 5], -.23, .73, 1153, 156, 'u', N, .85],
    [[-.2, .95, 0, .5, 5, 2], N, .25, 520, 81, N, 1, N],
    [N, N, N, N, N, N, N, N],
    [N, N, N, N, N, N, N, N],
    [[1, 0, 1, -1, 0, 0], .3, 1, 850, 90, 'd', N, 0],
    [[0, .5, 0, 0, 2, 1], N, .05, 300, 20, 'v', N, 1],
  ]);
  assert.deepEqual([...F.CAMPI_B77], ['sh', 'rr', 'tp', 'pk', 'an', 'vt', 'pp', 'cr', 'cs']); for (const c of F.CAMPI_B77) assert.ok(F.CAMPI.includes(c), c);
  for (const r of rows) assert.deepEqual(F.controllaRiga(r, { nomi: M.nomi }), [], JSON.stringify(r));
  const W = await import('../cloudflare/registro-worker.js'); for (const r of colpi) assert.deepEqual(W.pulisci(r), r, 'il Worker nuovo tiene i campi');
  // peso: i campi nuovi di un colpo con tutto costano meno di 100 caratteri
  const { sh, rr, tp, pk, an, vt, pp, cr, ...prima } = colpi[0];
  const piu = JSON.stringify(colpi[0]).length - JSON.stringify(prima).length; assert.ok(piu > 40 && piu < 100, `${piu} caratteri in più`);
});
