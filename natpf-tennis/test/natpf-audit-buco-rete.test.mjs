// Audit per il lancio · buco di rete via internet (solo casa): la racchetta non torna di scatto al centro quando per
// qualche centinaio di ms non arriva il piatto, e un lancio al servizio consegnato tardi non alza la palla.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld } from './ui-world.mjs';
import { tiltTenuto, tossVecchio, TILT_HOLD, PHONE_STALE_S } from '../src/natpf/natpf_phone_racket.js';

test('inclinazione tenuta: resta per un secondo, poi rientra al centro senza salti', () => {
  const last = { pitch: 10, roll: -20, yaw: 30 };
  assert.deepEqual(tiltTenuto(last, 0), last);
  assert.deepEqual(tiltTenuto(last, TILT_HOLD.holdMs), last);
  const mid = tiltTenuto(last, TILT_HOLD.holdMs + TILT_HOLD.easeMs/2);
  assert.ok(Math.abs(mid.yaw - 15) < 1e-9 && Math.abs(mid.roll + 10) < 1e-9, 'a metà rientro è a metà strada');
  assert.deepEqual(tiltTenuto(last, TILT_HOLD.holdMs + TILT_HOLD.easeMs), { pitch: 0, roll: 0, yaw: 0 });
  assert.deepEqual(tiltTenuto(last, 60000), { pitch: 0, roll: 0, yaw: 0 });
  assert.deepEqual(tiltTenuto(null, 10), { pitch: 0, roll: 0, yaw: 0 });
  assert.deepEqual(tiltTenuto(last, NaN), { pitch: 0, roll: 0, yaw: 0 });
  // continuo: tra due fotogrammi (16 ms) il salto resta piccolo per tutto il rientro
  let prev = last.yaw, max = 0;
  for (let ms = 0; ms <= TILT_HOLD.holdMs + TILT_HOLD.easeMs + 50; ms += 16){ const y = tiltTenuto(last, ms).yaw; max = Math.max(max, Math.abs(y - prev)); prev = y; }
  assert.ok(max < 2, `salto massimo tra due fotogrammi ${max.toFixed(2)}° su 30°`);
});

test('lancio vecchio: non vale solo a casa e solo oltre il limite dei colpi', () => {
  const now = 100;
  assert.equal(tossVecchio({ at: now - PHONE_STALE_S - .05 }, now, true), true);
  assert.equal(tossVecchio({ at: now - PHONE_STALE_S + .05 }, now, true), false);
  assert.equal(tossVecchio({ at: now - 2 }, now, false), false, 'in fiera come prima');
  assert.equal(tossVecchio(undefined, now, true), false, 'senza tempo (chiamata diretta) vale');
  assert.equal(tossVecchio({ at: NaN }, now, true), false);
});

// telefono del mondo di prova: il piatto arriva, poi la rete si ferma
async function mondo(casa){
  const w = await makeWorld({ controller: 'phone' });
  w.link.cmd?.('skip');
  const P = w.E.natpfPhone; P.casa = casa; P.tiltBuono = null;
  let face = { yaw: 30, pitch: -20, roll: 20, at: 0 };
  P.link.face = () => face; P.link.motion = () => null;
  return { ...w, P, senzaPiatto(){ face = null; } };
}

test('buco di rete a casa: la racchetta resta dov’era, poi rientra; in fiera torna subito al centro', async () => {
  const realNow = performance.now.bind(performance);
  let t = realNow();
  performance.now = () => t;
  try {
    for (const casa of [true, false]){
      const { E, P, senzaPiatto } = await mondo(casa);
      assert.equal(P.ready, true, 'telefono pronto');
      P._syncPhoneState();
      const o = () => E.motionController.phoneState.orientation;
      assert.equal(o().yaw, 30); assert.equal(o().roll, -20); assert.equal(o().pitch, 10);
      senzaPiatto(); t += 300; P._syncPhoneState();
      if (casa){
        assert.equal(o().yaw, 30, 'a casa dopo 300 ms senza piatto la racchetta è ancora lì');
        t += 600; P._syncPhoneState(); assert.equal(o().yaw, 30, 'anche dopo 900 ms');
        t += 300; P._syncPhoneState(); assert.ok(o().yaw > 0 && o().yaw < 30, `a 1,2 s sta rientrando (${o().yaw})`);
        t += 400; P._syncPhoneState(); assert.equal(o().yaw, 0, 'a 1,6 s è al centro');
      } else {
        assert.equal(o().yaw, 0, 'in fiera come prima: subito al centro'); assert.equal(o().roll, 0);
        assert.equal(P.tiltBuono, null, 'in fiera niente memoria');
      }
    }
  } finally { performance.now = realNow; }
});

test('lancio consegnato tardi: a casa non alza la palla (e si conta), in fiera sì come prima', async () => {
  for (const casa of [true, false]){
    const { E, P } = await mondo(casa);
    // partita in corso, menu chiuso (con il menu aperto nessun lancio arriva al motore: natpf_ui._gateDesktopInput)
    if (E.natpfUi?.lobby?.el) E.natpfUi.lobby.el.style.display = 'none';
    E.autoPlayMode = false; E.startNewMatch({ showStartBanner: false });
    E.phase = 'SERVE_STANCE'; E.score.server = 'player';
    P._onToss({ at: performance.now()/1000 - 1.5 });
    if (casa){
      assert.equal(E.phase, 'SERVE_STANCE', 'lancio vecchio di 1,5 s: non vale'); assert.equal(P.ignoredTosses, 1);
      P._onToss({ at: performance.now()/1000 - .1 });
      assert.equal(E.phase, 'SERVE_TOSS', 'lancio appena fatto: vale');
    } else assert.equal(E.phase, 'SERVE_TOSS', 'in fiera vale come prima');
  }
});
