// Audit per il lancio · colpi arrivati dal telefono 0,3–0,6 s dopo il gesto (solo casa, edizione generico). Prima il ritardo
// si tagliava a 0,3 s mentre il colpo si accettava fino a 0,6 s (PHONE_STALE_S): un gesto in tempo arrivato 0,5 s dopo era
// giudicato come fatto 0,2 s più tardi del vero («Ritardo» o a vuoto). A casa i due limiti ora coincidono; in fiera e
// allo stand l'evento e il giudizio sono quelli di prima.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as NI from '../src/natpf/natpf_impact.js';
import { eventLatency, latencyShift } from '../src/natpf/natpf_skill.js';
import { natpfSwingToEngine, PHONE_STALE_S } from '../src/natpf/natpf_phone_racket.js';

const swing = { at: 10, dir: 1, peak: 900, power: .6 };

test('evento del telefono: a casa la latenza vera fino a PHONE_STALE_S, fuori casa tagliata a 0,3 s come prima', () => {
  const fuori = natpfSwingToEngine(swing, { now: 10.5 }), casa = natpfSwingToEngine(swing, { now: 10.5, latMax: PHONE_STALE_S });
  assert.equal(fuori.natpf.latency, .3);
  assert.equal(fuori.natpf.lm, undefined, 'fuori casa l\'evento è identico a prima');
  assert.equal(casa.natpf.latency, .5);
  assert.equal(casa.natpf.lm, PHONE_STALE_S);
  // sotto 0,3 s non cambia niente, nemmeno a casa (solo il campo lm in più)
  const a = natpfSwingToEngine(swing, { now: 10.12 }), b = natpfSwingToEngine(swing, { now: 10.12, latMax: PHONE_STALE_S });
  assert.equal(a.natpf.latency, b.natpf.latency);
  // un latMax fuori misura non va oltre PHONE_STALE_S né sotto 0,3 s
  assert.equal(natpfSwingToEngine(swing, { now: 11, latMax: 5 }).natpf.latency, PHONE_STALE_S);
  assert.equal(natpfSwingToEngine(swing, { now: 11, latMax: .1 }).natpf.latency, .3);
});

test('eventLatency e latencyShift: il limite lo dà l\'evento (lm), senza lm 0,3 s come prima', () => {
  const ev = (latency, lm) => ({ natpf: { aim: 'swing', latency, ...(lm == null ? {} : { lm }) } });
  assert.equal(eventLatency(ev(.5)), .3);
  assert.equal(eventLatency(ev(.5, .6)), .5);
  assert.equal(eventLatency(ev(.9, .6)), .6);
  assert.equal(eventLatency(ev(.9, 3)), .6, 'mai oltre 0,6 s, qualunque cosa porti l\'evento');
  assert.equal(eventLatency(ev(-.4, .6)), -.15, 'il limite in anticipo resta');
  assert.ok(Math.abs(latencyShift(ev(.5, .6), -15) - 7.5) < 1e-9);
  assert.ok(Math.abs(latencyShift(ev(.5), -15) - 4.5) < 1e-9);
});

// motore finto (come natpf-b71-registro-tempo): chi gioca a z = 11,7, punto d'impatto 11,35, palla verso di lui a vz m/s
function finto({ vz = 15, dopo }){
  const colpi = [];
  const E = { matchConfig: { difficulty: '1v1' }, elapsedTime: 10, isMultiplayer: false, versus: null,
    ball: { inPlay: true, pos: { x: .6, y: 1, z: 11.35 + vz*dopo }, vel: { x: 0, y: 0, z: vz } },
    player: { pos: { x: 0, y: 0, z: 11.7 }, userData: {} }, opponent: { pos: { x: 0, y: 0, z: -11.7 }, userData: {} },
    _attemptPlayerRallyStrike(evt){ colpi.push(evt); return true; } };
  return { E, colpi };
}
// gesto con il picco «picco» s dopo il punto d'impatto, arrivato al computer «rete» s dopo il picco
function gesto({ picco, rete, casa }){
  const { E, colpi } = finto({ dopo: picco + rete });
  const ev = natpfSwingToEngine({ ...swing }, { now: 10 + rete, ...(casa ? { latMax: PHONE_STALE_S } : {}) });
  ev.natpf.peak = 900; ev.natpf.typical = 900; ev.side = 'forehand';
  return { q: NI.queueUserSwing(E, ev, E.player), colpi };
}

test('gesto in tempo arrivato 0,55 s dopo: a casa colpito con il suo tempo vero; fuori casa come prima (0,25 s più tardi)', () => {
  const casa = gesto({ picco: 0, rete: .55, casa: true });
  assert.equal(casa.q, 'late', 'la palla è passata mentre il colpo viaggiava: si colpisce adesso');
  assert.ok(Math.abs(casa.colpi[0].natpfTau) < 1e-9, `voto con il tempo vero del gesto (0): ${casa.colpi[0].natpfTau}`);
  const fuori = gesto({ picco: 0, rete: .55, casa: false });
  // fuori casa il ritardo si taglia a 0,3 s: il gesto vale 0,25 s dopo il punto d'impatto, oltre la finestra in ritardo
  assert.equal(fuori.q, 'whiff', 'come prima');
  // un gesto davvero in ritardo resta in ritardo anche a casa
  assert.equal(gesto({ picco: .3, rete: .55, casa: true }).q, 'whiff');
});

test('a casa, sotto 0,3 s di rete, il giudizio è identico a fuori casa', () => {
  for (const picco of [-.05, 0, .05, .1, .16, .18]){
    const a = gesto({ picco, rete: .2, casa: true }), b = gesto({ picco, rete: .2, casa: false });
    assert.equal(a.q, b.q, `picco ${picco}`);
    if (a.colpi.length) assert.ok(Math.abs(a.colpi[0].natpfTau - b.colpi[0].natpfTau) < 1e-9);
  }
});

test('nel gioco: il telefono di casa manda il limite (lm) con il colpo, quello della fiera no', async () => {
  const { makeWorld } = await import('./ui-world.mjs');
  for (const casa of [true, false]){
    const w = await makeWorld({ controller: 'phone' });
    w.link.cmd?.('skip');
    const P = w.E.natpfPhone; P.casa = casa;
    w.E.ball.lastHitter = 'opponent';                                  // palla che arriva verso chi gioca
    const visti = []; P.onSwing(ev => visti.push(ev));
    P._onSwing({ at: performance.now()/1000 - .5, dir: 1, peak: 900, power: .6, speed: 8 });
    const ev = visti.find(e => !e.ignored);
    assert.ok(ev, `colpo consegnato (${casa ? 'casa' : 'fiera'}): ${JSON.stringify(visti.map(e => e.ignored || 'ok'))}`);
    if (casa){ assert.equal(ev.natpf.lm, PHONE_STALE_S); assert.ok(Math.abs(ev.natpf.latency - .5) < .03, `${ev.natpf.latency}`); }
    else { assert.equal(ev.natpf.lm, undefined); assert.ok(ev.natpf.latency <= .3); }
  }
});
