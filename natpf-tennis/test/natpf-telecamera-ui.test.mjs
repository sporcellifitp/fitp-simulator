// Super Shot · telefono come telecamera nell'interfaccia vera (ui-world: NatpfUi, lobby, Super Shot avviato come nel
// browser). Solo nel gioco generico: in fiera niente telecamera (ui.telecamera null, menu e webcam come prima).
// Nel generico «Gioca a mano libera: telefono come telecamera» sotto il QR della racchetta porta alla racchetta «Webcam»
// con il telefono come sorgente (pannello con il QR della pagina della telecamera e la riga di stato). Stesso schermo
// per due con la webcam: la webcam per due usa la webcam del computer e la scritta lo dice (una persona per telefono).
import test from 'node:test';
import assert from 'node:assert/strict';
import { impostaEdizione } from '../src/natpf/natpf_edition.js';
import { makeWorld, El, $ } from './ui-world.mjs';
import { TESTO_DUO } from '../src/natpf/natpf_webcam_watch.js';

const { MotionController: MC } = await import('../src/motion_controls.js');
El.prototype.contains ||= function(){ return false; };
test.after(() => impostaEdizione(null));

async function conSuperShot(w){
  for (let i = 0; i < 20 && !w.ui.superShot; i++){ await new Promise(r => setImmediate(r)); w.advance(100); }
  assert.ok(w.ui.superShot, 'Super Shot avviato');
  return w.ui.superShot;
}
const tocca = (ss, sel, dataset = {}) => { const t = { closest: s => (s === sel ? { dataset, disabled: false } : null) }; for (const l of ss.el.ls.click) l.fn({ target: t }); };
// il controller del mondo di prova con la scelta della sorgente e la webcam per due veri (motion_controls.js)
function sorgenteVera(mc){
  for (const k of ['setCameraSource', 'setWebcamDuo', 'useRemoteStream', 'remoteStreamEnded']) mc[k] = MC.prototype[k];
  mc._applyCameraSize = async () => null; mc.mpHands = null;
}

test('fiera: niente telefono come telecamera (nessun pannello, nessuna sorgente toccata)', async () => {
  impostaEdizione('torino-2026');
  const w = await makeWorld({ controller: 'webcam' }), { ui, E } = w;
  w.advance(500);
  assert.equal(ui.telecamera, null);
  ui.selectController('webcam', { open: false }); w.advance(300);
  assert.equal(E.motionController.cameraSource, undefined);
  assert.equal(ui._phoneHoldTitle(false), 'Webcam in pausa');
});

test('generico: «Gioca a mano libera: telefono come telecamera» porta alla webcam con il telefono come sorgente', async () => {
  impostaEdizione('generico');
  const w = await makeWorld({ controller: 'phone' }), ss = await conSuperShot(w), { ui, link, E } = w;
  sorgenteVera(E.motionController);
  link.forget(); w.advance(200);                              // racchetta non collegata: QR della racchetta e passi
  ss.vai('giocatore'); ss.vai('pronti'); w.advance(400);
  const corpo = () => ss.el.querySelector('[data-ss-racc-corpo]').innerHTML, t = sel => ss.el.querySelector(sel).textContent;
  assert.ok(ui.telecamera, 'telecamera offerta nel generico');
  assert.equal(ui.telecamera.attiva, false, 'di base la webcam del computer');
  assert.match(corpo(), /data-ss-telecamera>Gioca a mano libera: telefono come telecamera</);
  tocca(ss, '[data-ss-telecamera]'); w.advance(400);
  assert.equal(ui.controller, 'webcam');
  assert.equal(ui.telecamera.sorgente, 'telefono'); assert.equal(ui.telecamera.inUso, true);
  assert.equal(E.motionController.cameraSource, 'telefono');
  assert.match(corpo(), /natpf-tc/, 'pannello della telecamera');
  assert.match(corpo(), /data-natpf-tc-qr/); assert.match(corpo(), /data-natpf-tc-stato/);
  assert.match(corpo(), /data-ss-usa-telefono>Usa il telefono come racchetta</);
  assert.doesNotMatch(corpo(), /data-natpf-tc="computer"/, 'nel generico la webcam del computer non si offre (B95.8)');
  assert.equal(t('[data-ss-racchetta-testo]'), 'Telefono come telecamera');
  assert.equal(ui._phoneHoldTitle(false), 'Telecamera in pausa');
  // QR della pagina del telefono accanto a quella della racchetta, con la sua sessione (prefisso della telecamera)
  assert.match(ui.telecamera.pairingUrl, /^https:\/\/stand\.local\/natpf\/tennis\/telecamera\.html\?[^#]*ed=generico[^#]*#s=racchetta-cam-[a-z0-9]{26}&k=[a-z0-9]{26}$/);
  // di nuovo il telefono come racchetta: il telefono della telecamera spegne la fotocamera
  tocca(ss, '[data-ss-usa-telefono]'); w.advance(300);
  assert.equal(ui.controller, 'phone');
  assert.equal(ui.telecamera.link.wanted, false);
  ui.telecamera.stop();
});

test('generico: programma Windows con internet (tel=internet&phone=…): il QR porta alla pagina pubblica della telecamera', async () => {
  impostaEdizione('generico');
  const w = await makeWorld({ controller: 'webcam' }), { ui } = w;
  globalThis.location = { ...globalThis.location, search: '?intro=0&lan=1&tel=internet&phone=' + encodeURIComponent('https://supershot.example/natpf/tennis/racchetta.html') };
  try {
    assert.match(ui.telecamera.pageUrl, /^https:\/\/supershot\.example\/natpf\/tennis\/telecamera\.html$/);
    assert.equal(ui.telecamera.lan, false, 'via internet il video passa');
    globalThis.location = { ...globalThis.location, search: '?intro=0&lan=1' };
    assert.equal(ui.telecamera.lan, true, 'LAN pura: il video non passa (lo dice il pannello)');
  } finally { globalThis.location = { ...globalThis.location, search: '?intro=0' }; ui.telecamera.stop(); }
});

test('generico: stesso schermo con la webcam per due e il telefono scelto → webcam del computer, scritta chiara; con la webcam del computer come prima', async () => {
  impostaEdizione('generico');
  const w = await makeWorld({ controller: 'webcam' }), { ui, E } = w;
  const mc = E.motionController;
  sorgenteVera(mc);
  ui.telecamera.scegli('telefono'); w.advance(300);
  assert.equal(mc.cameraSource, 'telefono');
  ui.lobby.setMode('split'); w.advance(200);
  ui.split.setInput('webcam'); w.advance(500);
  assert.equal(mc.webcamDuo, true, 'la webcam per due si accende');
  assert.equal(mc.cameraSource, 'computer', '…con la webcam del computer, mai con il telefono');
  assert.equal(mc.duoTookPhone, true);
  assert.equal(ui.telecamera.link.wanted, false, 'il telefono non manda video');
  assert.equal($('natpf-toast').textContent, TESTO_DUO, 'la scritta lo dice');
  assert.equal(ui.telecamera.stato().testo, TESTO_DUO);
  // di nuovo da soli: si torna al telefono
  ui.split.setInput('phones'); w.advance(300);
  assert.equal(mc.webcamDuo, false); assert.equal(mc.cameraSource, 'telefono');
  ui.telecamera.stop();
  // con la webcam del computer scelta la webcam per due resta com'è
  ui.telecamera.scegli('computer'); w.advance(200);
  $('natpf-toast').textContent = '';
  ui.split.setInput('webcam'); w.advance(500);
  assert.equal(mc.webcamDuo, true); assert.equal(mc.cameraSource, 'computer'); assert.ok(!mc.duoTookPhone);
  assert.notEqual($('natpf-toast').textContent, TESTO_DUO);
  ui.split.setInput('phones'); w.advance(200);
});
