// B98.15 · Super Shot su Windows: con «tel=internet» il gioco resta servito in LAN (?lan=1) ma il TELEFONO passa da
// internet: pagina pubblica nel QR (niente ?lan=1), PeerJS invece del collegamento LAN. Sfida tra computer e telecomando
// restano in LAN (testSearch e isLanMode non cambiano). Senza «tel» tutto come prima (fiera, LAN classica, sito).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { telefonoViaInternet, isPhoneLanMode, isLanMode } from '../../site/js/tennis/lan-transport.js';

const conIndirizzo = (search, fn) => { const prima = globalThis.location; globalThis.location = { search, href: `https://localhost:8443/${search}`, origin: 'https://localhost:8443' }; try { return fn(); } finally { globalThis.location = prima; } };

test('B98.15 isPhoneLanMode: in LAN il telefono resta in LAN, salvo «tel=internet»', () => {
  assert.equal(isPhoneLanMode('?lan=1'), true);
  assert.equal(isPhoneLanMode('?lan=1&tel=internet&phone=https%3A%2F%2Fx'), false);
  assert.equal(isPhoneLanMode(''), false); assert.equal(isPhoneLanMode('?tel=internet'), false);
  assert.equal(telefonoViaInternet('?lan=1&tel=internet'), true); assert.equal(telefonoViaInternet('?lan=1&tel=lan'), false);
  conIndirizzo('?lan=1&tel=internet', () => { assert.equal(isLanMode(), true, 'il resto del gioco resta in LAN'); assert.equal(isPhoneLanMode(), false); });
});

test('B98.15 QR del telefono: con «tel=internet» niente ?lan=1; la sfida tra computer resta in LAN', async () => {
  const { phoneTestSearch, testSearch } = await import('../../site/js/tennis/link.js');
  conIndirizzo('?lan=1&tel=internet&phone=https%3A%2F%2Fsuper-shot.pages.dev%2Fnatpf%2Ftennis%2Fracchetta.html', () => {
    assert.equal(phoneTestSearch(), ''); assert.equal(testSearch(), '?lan=1');
  });
  conIndirizzo('?lan=1', () => { assert.equal(phoneTestSearch(), '?lan=1'); assert.equal(testSearch(), '?lan=1'); });
  conIndirizzo('?peer=127.0.0.1:9000', () => assert.equal(phoneTestSearch(), '?peer=127.0.0.1:9000'));
});

test('B98.15 link.js: il Peer del telefono (PeerJS o LAN) e il trasporto seguono isPhoneLanMode', () => {
  const src = readFileSync(new URL('../../site/js/tennis/link.js', import.meta.url), 'utf8');
  assert.equal((src.match(/const Peer = isPhoneLanMode\(\) \? LanPeer :/g) || []).length, 2);
  assert.doesNotMatch(src, /const Peer = isLanMode\(\)/);
  assert.match(src, /pairingUrl\(new URL\('racchetta\.html', location\.href\)\.href, phoneTestSearch\(\)/);
  assert.match(src, /get transport\(\)\{ return isPhoneLanMode\(\) \? 'lan-webrtc' : 'webrtc'; \}/);
});

test('B98.15 gioco: QR con la pagina pubblica, niente certificato né consigli della LAN con il telefono via internet', () => {
  const tel = readFileSync(new URL('../../natpf-tennis/src/natpf/natpf_phone_racket.js', import.meta.url), 'utf8');
  assert.match(tel, /export const phoneSearch = \(search = phoneTestSearch\(\),/);
  const ui = readFileSync(new URL('../../natpf-tennis/src/natpf/natpf_ui.js', import.meta.url), 'utf8');
  assert.match(ui, /certificateButton\.hidden = .*\|\| telefonoViaInternet\(\);/);
  const ss = readFileSync(new URL('../../natpf-tennis/src/natpf/natpf_super_shot.js', import.meta.url), 'utf8');
  assert.match(ss, /lan: !telefonoViaInternet\(\) && \(/);
});
