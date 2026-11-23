// B79.7 · pagina del telefono senza «NATPF» quando il gioco è il generico «Tennis Simulator»
// (site/js/tennis/edizione-telefono.js, docs/b79/piano-separazione.md). La pagina di suo resta quella della fiera.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ED_PARAM, ED_GENERICO, TESTI_TELEFONO, edizioneTelefono, testiTelefono, searchConEdizione, applicaEdizioneTelefono } from '../../site/js/tennis/edizione-telefono.js';
import { pairingUrl, parsePairing, newSessionId } from '../../site/js/tennis/pairing.js';
import { standPairingUrl, parseStandPairing } from '../../site/js/tennis/stand-pairing.js';
import { phoneText } from '../../site/js/tennis/lingua.js';

const HTML = readFileSync(new URL('../../site/tennis/racchetta.html', import.meta.url), 'utf8');
const JS = readFileSync(new URL('../../site/js/tennis/racchetta.js', import.meta.url), 'utf8');

test('B79.7: senza «ed=generico» la pagina è quella della fiera, come sempre', () => {
  for (const s of ['', '?lan=1', '?peer=abc', '?ed=torino-2026', '?ed=', '?edizione=generico', '?x=ed=generico']) assert.equal(edizioneTelefono(s), 'fiera', s);
  assert.equal(testiTelefono('?lan=1'), TESTI_TELEFONO.fiera);
  // i testi della fiera sono quelli scritti nella pagina
  assert.ok(HTML.includes(`<title>${TESTI_TELEFONO.fiera.titolo}</title>`));
  assert.ok(HTML.includes(`<div id="big">${TESTI_TELEFONO.fiera.marchio}</div>`));
  // sulla pagina della fiera non si tocca niente
  const doc = { title: 'x', getElementById: () => { throw new Error('non deve cercare niente'); } };
  assert.equal(applicaEdizioneTelefono(doc, '?lan=1'), false); assert.equal(doc.title, 'x');
});

test('B79.7: con «ed=generico» titolo, anello e testo del certificato senza il nome dell\'evento', () => {
  assert.equal(edizioneTelefono('?ed=generico'), 'generico'); assert.equal(edizioneTelefono('?lan=1&ed=generico'), 'generico');
  const big = { textContent: 'NATPF' }, doc = { title: TESTI_TELEFONO.fiera.titolo, getElementById: id => (id === 'big' ? big : null) };
  assert.equal(applicaEdizioneTelefono(doc, '?lan=1&ed=generico'), true);
  assert.equal(doc.title, 'Tennis Simulator · controller smartphone'); assert.equal(big.textContent, 'TENNIS');
  // una scritta già cambiata dalla pagina (stato del collegamento) non si tocca
  const poi = { textContent: 'Collegato' }; applicaEdizioneTelefono({ title: '', getElementById: () => poi }, '?ed=generico'); assert.equal(poi.textContent, 'Collegato');
  for (const v of Object.values(TESTI_TELEFONO.generico)) assert.doesNotMatch(v, /NATPF|Nitto|ATP|Torino|FITP/i);
  assert.deepEqual(Object.keys(TESTI_TELEFONO.generico), Object.keys(TESTI_TELEFONO.fiera));
  // testi in italiano con la loro traduzione inglese (B72)
  assert.equal(phoneText(TESTI_TELEFONO.generico.certificato, 'en'), 'The sensors need an https page. On the LAN the phone needs the game certificate.');
  assert.equal(phoneText(TESTI_TELEFONO.fiera.certificato, 'en'), 'The sensors need an https page. On the LAN the phone needs the NATPF certificate.');
  // la pagina li usa
  assert.match(JS, /^applicaEdizioneTelefono\(\);$/m);
  assert.match(JS, /insecure: testiTelefono\(location\.search\)\.certificato/);
  assert.ok(JS.indexOf('applicaEdizioneTelefono();') < JS.indexOf('let pair = parsePairing(location.hash);'), 'prima di tutto il resto');
});

test('B79.7: il QR del gioco generico porta «ed=generico» e resta un QR valido; quello della fiera non cambia', () => {
  assert.equal(searchConEdizione('', false), ''); assert.equal(searchConEdizione('?lan=1', false), '?lan=1'); assert.equal(searchConEdizione(undefined, false), '');
  assert.equal(searchConEdizione('', true), `?${ED_PARAM}=${ED_GENERICO}`); assert.equal(searchConEdizione('?lan=1', true), '?lan=1&ed=generico'); assert.equal(searchConEdizione('?peer=x', true), '?peer=x&ed=generico');
  const base = 'https://192.168.1.5:8443/natpf/tennis/racchetta.html', s = newSessionId(), k = 'abcdefghijkmnpqrstuv';
  for (const search of ['', '?lan=1']){
    const url = new URL(pairingUrl(base, searchConEdizione(search, true), s, k));
    assert.equal(edizioneTelefono(url.search), 'generico');
    assert.deepEqual(parsePairing(url.hash), parsePairing(new URL(pairingUrl(base, search, s, k)).hash), 'gli stessi dati di collegamento');
    assert.equal(url.searchParams.get('lan'), search ? '1' : null);
    // la pagina toglie il «#» e tiene il resto: ricaricata, è ancora la pagina generica
    assert.equal(edizioneTelefono(new URL(url.pathname + url.search, url).search), 'generico');
    assert.equal(pairingUrl(base, searchConEdizione(search, false), s, k), pairingUrl(base, search, s, k), 'fiera: lo stesso indirizzo di prima');
  }
  const st = new URL(standPairingUrl(base, searchConEdizione('?lan=1', true), 'abcdefghijkl', 'k'.repeat(24)));
  assert.equal(edizioneTelefono(st.search), 'generico'); assert.equal(st.hash.startsWith('#sp='), true);
  assert.equal(parseStandPairing('#x'), null);
});
