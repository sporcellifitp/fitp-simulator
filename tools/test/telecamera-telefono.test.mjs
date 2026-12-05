// Super Shot · telefono come telecamera, pagina del telefono (site/tennis/telecamera.html, site/js/tennis/telecamera.js
// con le regole di camera-phone.js): QR della telecamera separato da quello della racchetta, fotocamera dietro di base e
// 1280×720 a 30 fotogrammi (ideal), video «motion» che tiene il ritmo, messaggi chiari con la fotocamera negata o il
// collegamento caduto. Testi in italiano, mai «cima» né «dorso».
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('telecamera: il QR della telecamera e quello della racchetta non si confondono', async () => {
  const { parsePairing, CAMERA_PREFIX, SESSION_PREFIX, newSessionId } = await import('../../site/js/tennis/pairing.js');
  const cam = newSessionId(undefined, CAMERA_PREFIX), tel = newSessionId();
  const k = 'abcdefghijkmnpqrstuvwxyz';
  assert.deepEqual(parsePairing(`#s=${cam}&k=${k}`, CAMERA_PREFIX), { session: cam, token: k });
  assert.equal(parsePairing(`#s=${cam}&k=${k}`), null, 'la pagina della racchetta non legge il QR della telecamera');
  assert.equal(parsePairing(`#s=${tel}&k=${k}`, CAMERA_PREFIX), null, 'la pagina della telecamera non legge il QR della racchetta');
  assert.deepEqual(parsePairing(`#s=${tel}&k=${k}`), { session: tel, token: k }, 'la racchetta come prima');
  assert.ok(tel.startsWith(SESSION_PREFIX));
});

test('telecamera: fotocamera dietro di base, 1280×720 a 30 fotogrammi ideali (mai exact), niente audio', async () => {
  const { cameraConstraints, otherFacing, facingOf, CAMERA_VIDEO } = await import('../../site/js/tennis/camera-phone.js');
  assert.deepEqual(CAMERA_VIDEO, { width: 1280, height: 720, fps: 30 });
  const c = cameraConstraints();
  assert.equal(c.audio, false);
  assert.deepEqual(c.video.facingMode, { ideal: 'environment' });
  assert.deepEqual(c.video.width, { ideal: 1280 }); assert.deepEqual(c.video.height, { ideal: 720 }); assert.deepEqual(c.video.frameRate, { ideal: 30 });
  assert.ok(!JSON.stringify(c).includes('exact'));
  assert.deepEqual(cameraConstraints('user').video.facingMode, { ideal: 'user' });
  assert.equal(otherFacing('environment'), 'user'); assert.equal(otherFacing('user'), 'environment');
  assert.equal(facingOf('boh'), 'environment'); assert.equal(facingOf(null), 'environment');
});

test('telecamera: errori della fotocamera riconosciuti e spiegati', async () => {
  const { cameraErrorKind, CAMERA_TEXT, camWord } = await import('../../site/js/tennis/camera-phone.js');
  assert.equal(cameraErrorKind({ name: 'NotAllowedError' }), 'denied');
  assert.equal(cameraErrorKind({ name: 'SecurityError' }), 'denied');
  assert.equal(cameraErrorKind({ name: 'NotFoundError' }), 'none');
  assert.equal(cameraErrorKind({ name: 'OverconstrainedError' }), 'none');
  assert.equal(cameraErrorKind({ name: 'NotReadableError' }), 'busy');
  assert.equal(cameraErrorKind({ name: 'AbortError', message: 'Device in use' }), 'busy');
  assert.equal(cameraErrorKind({ name: 'TypeError' }), 'error');
  assert.equal(cameraErrorKind(null), 'error');
  for (const k of ['denied', 'none', 'busy', 'insecure', 'error']) assert.ok(CAMERA_TEXT[k]?.length > 20, k);
  // al gioco arrivano solo le parole che conosce (camera-link.readCameraState)
  assert.equal(camWord('busy'), 'error'); assert.equal(camWord('insecure'), 'error'); assert.equal(camWord('denied'), 'denied'); assert.equal(camWord('on'), 'on');
});

test('telecamera: il video tiene il ritmo (contentHint motion, maintain-framerate, 30 fotogrammi al massimo)', async () => {
  const { tuneVideoTrack, keepFrameRate } = await import('../../site/js/tennis/camera-phone.js');
  const tr = { kind: 'video', contentHint: '' };
  assert.equal(tuneVideoTrack(tr), true); assert.equal(tr.contentHint, 'motion');
  assert.equal(tuneVideoTrack(null), true);
  let set = null;
  const sender = { track: { kind: 'video' }, getParameters: () => ({ encodings: [{}] }), setParameters: async p => { set = p; } };
  const audio = { track: { kind: 'audio' }, getParameters: () => { throw new Error('mai'); } };
  assert.equal(await keepFrameRate({ getSenders: () => [audio, sender] }), true);
  assert.equal(set.degradationPreference, 'maintain-framerate'); assert.equal(set.encodings[0].maxFramerate, 30);
  // browser che rifiuta (iPhone vecchi): nessun errore
  const no = { track: { kind: 'video' }, getParameters: () => ({}), setParameters: async () => { throw new Error('no'); } };
  assert.equal(await keepFrameRate({ getSenders: () => [no] }), false);
  assert.equal(await keepFrameRate(null), false);
});

test('telecamera: la schermata del telefono dice chiaro fotocamera negata, collegamento caduto, pausa, video in corso', async () => {
  const { cameraView } = await import('../../site/js/tennis/camera-phone.js');
  const denied = cameraView({ link: 'on', cam: 'denied' });
  assert.equal(denied.big, 'Fotocamera negata'); assert.equal(denied.retry, true); assert.match(denied.sub, /consenti la fotocamera/);
  // la fotocamera negata si dice anche con il collegamento caduto (è la cosa da sistemare)
  assert.equal(cameraView({ link: 'lost', cam: 'denied' }).big, 'Fotocamera negata');
  const lost = cameraView({ link: 'lost', cam: 'on', netText: 'Il telefono non raggiunge il server.' });
  assert.equal(lost.big, 'Connessione persa'); assert.match(lost.sub, /^Il telefono non raggiunge il server\. Riprovo da solo/); assert.equal(lost.barCls, 'bad');
  assert.match(cameraView({ link: 'denied', why: 'nogame' }).sub, /inquadra di nuovo il codice/);
  assert.match(cameraView({ link: 'denied', why: 'busy' }).sub, /già un altro telefono/);
  assert.equal(cameraView({ link: 'denied', why: 'bye' }).big, 'Scollegato');
  assert.equal(cameraView({ link: 'on', cam: 'off', want: false }).big, 'In pausa');
  const live = cameraView({ link: 'on', cam: 'on', want: true, calling: true });
  assert.equal(live.big, 'Telecamera accesa'); assert.equal(live.ring, 'ok'); assert.equal(live.barCls, 'ok');
  assert.equal(cameraView({ link: 'connecting', cam: 'on' }).big, 'Collegamento…');
});

test('telecamera: la pagina del telefono (html e modulo) con le istruzioni per una persona, in italiano', () => {
  const html = fs.readFileSync(path.join(ROOT, 'site/tennis/telecamera.html'), 'utf8');
  const js = fs.readFileSync(path.join(ROOT, 'site/js/tennis/telecamera.js'), 'utf8');
  const phone = fs.readFileSync(path.join(ROOT, 'site/js/tennis/camera-phone.js'), 'utf8');
  assert.match(html, /lang="it"/);
  assert.match(html, /<script type="module" src="\.\.\/js\/tennis\/telecamera\.js"><\/script>/);
  for (const id of ['bar', 'barTxt', 'lat', 'preview', 'big', 'sub', 'ring', 'flip', 'retry', 'wake', 'ver', 'how', 'turn']) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.match(html, /in orizzontale/); assert.match(html, /2–3 metri/); assert.match(html, /all’altezza del petto/);
  assert.match(html, /busto e il braccio della racchetta, con la racchetta alzata/); assert.match(html, /una persona sola/);
  assert.match(html, /<video id="preview" muted playsinline autoplay>/);
  // niente parole vietate (CLAUDE.md) né unità della finestra per i testi dei moduli
  for (const t of [html, js, phone]) assert.doesNotMatch(t, /\b(cima|dorso)\b/i);
  // il modulo: QR della telecamera, chiamata al gioco, schermo acceso, ricollegamento senza fine
  assert.match(js, /parsePairing\(location\.hash, CAMERA_PREFIX\)/);
  assert.match(js, /peer\.call\(pair\.session, s,/);
  assert.match(js, /createWakeKeeper/);
  assert.match(js, /retryPlan\(\{ tries, casa: true \}\)/);
  assert.match(js, /role: 'camera'/);
  // racchetta.js e link.js non toccati dalla telecamera
  assert.doesNotMatch(fs.readFileSync(path.join(ROOT, 'site/js/tennis/racchetta.js'), 'utf8'), /telecamera|camera-link/);
  assert.doesNotMatch(fs.readFileSync(path.join(ROOT, 'site/js/tennis/link.js'), 'utf8'), /telecamera|camera-link/);
});
