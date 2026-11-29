// Piattaforma multisport · macchina a stati della sessione del controller (site/js/platform/controller-session.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createControllerSession, SESSION_STATES, SESSION_EVENTS } from '../../site/js/platform/controller-session.js';

const toActive = (s, t = 0) => { s.send('pair', { t }); s.send('paired', { t }); s.send('calibrate', { t }); s.send('calibrated', { t }); s.observe({ t }); s.send('start', { t }); };

test('flusso: abbinamento → calibrazione → pronto → in gioco → fine (si torna pronti senza ricalibrare)', () => {
  const s = createControllerSession();
  toActive(s);
  assert.equal(s.state, 'active');
  assert.ok(s.send('end', { t: 50 }));
  assert.equal(s.state, 'ready');
  assert.deepEqual(s.history.filter(e => e.ok).map(e => e.to), ['pairing', 'connected', 'calibrating', 'ready', 'active', 'ready']);
});

test('flusso: le transizioni non ammesse si rifiutano e restano nella storia con il motivo', () => {
  const s = createControllerSession();
  assert.equal(s.send('start'), false);
  assert.equal(s.state, 'unpaired');
  assert.deepEqual(s.history.at(-1), { t: 0, event: 'start', from: 'unpaired', to: 'unpaired', ok: false, reason: 'non ammesso' });
  assert.ok(SESSION_EVENTS.includes('profile-kept') && SESSION_STATES.length === 10);
});

test('collegamento: 9,9 s di silenzio non bastano, 10 s sì; al ritorno si riparte da «connected» e con il profilo tenuto da «ready»', () => {
  const s = createControllerSession();
  toActive(s);
  s.send('end', { t: 0 });
  for (let t = 0; t <= 9900; t += 100) s.observe({ t, linkUp: false });
  assert.equal(s.state, 'ready');
  s.observe({ t: 10000, linkUp: false });
  assert.equal(s.state, 'lost');
  s.observe({ t: 10500, linkUp: true });
  assert.equal(s.state, 'connected');
  s.profileKept = true;
  assert.ok(s.send('profile-kept', { t: 10500 }));
  assert.equal(s.state, 'ready');
});

test('salute che va e viene ogni 400 ms durante il gioco: UNA pausa e nessuna ripresa finché non è stabile 700 ms (niente cicli)', () => {
  const s = createControllerSession();
  toActive(s);
  let t = 0;
  for (; t < 4000; t += 50) s.observe({ t, healthy: Math.floor(t/400) % 2 === 0 });
  assert.equal(s.state, 'paused');
  for (let k = 0; k < 20; k++) s.send('resume', { t });           // lo staff o lo sport insistono: rifiutato
  assert.equal(s.state, 'paused');
  const pauses = s.history.filter(e => e.ok && e.to === 'paused').length;
  assert.equal(pauses, 1);
  for (; t < 4800; t += 50) s.observe({ t, healthy: true });
  assert.ok(s.send('resume', { t }));
  for (; t < 4800 + 2400; t += 50) s.observe({ t });
  assert.equal(s.state, 'resuming');
  s.observe({ t });
  assert.equal(s.state, 'active');
});

test('pagina nascosta: pausa subito, senza grazia; sensori fermi: pausa dopo 300 ms', () => {
  const a = createControllerSession(); toActive(a);
  a.observe({ t: 1000, visible: false });
  assert.equal(a.state, 'paused');
  assert.equal(a.history.at(-1).reason, 'pagina nascosta');
  // buchi di salute più corti della grazia (200 ms) non mettono in pausa
  const c = createControllerSession(); toActive(c);
  for (let t = 0; t < 3000; t += 50) c.observe({ t, healthy: Math.floor(t/200) % 2 === 0 });
  assert.equal(c.state, 'active');
  const b = createControllerSession(); toActive(b);
  b.observe({ t: 1000, healthy: false }); b.observe({ t: 1250, healthy: false });
  assert.equal(b.state, 'active');
  b.observe({ t: 1300, healthy: false });
  assert.equal(b.state, 'paused');
});

test('caduta durante il gioco: l\'azione interrotta resta segnata finché lo sport non la consuma', () => {
  const s = createControllerSession();
  toActive(s);
  for (let t = 0; t <= 10000; t += 500) s.observe({ t, linkUp: false });
  assert.equal(s.state, 'lost');
  assert.deepEqual(s.interrupted, { from: 'paused', t: 10000 });   // prima la pausa (sensori), poi la caduta
  assert.deepEqual(s.consumeInterrupted(), { from: 'paused', t: 10000 });
  assert.equal(s.interrupted, null);
});
