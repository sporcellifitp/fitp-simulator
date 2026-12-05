// Audit per il lancio · punto perso nel buco della rete (solo casa via internet): se il telefono taceva già quando il
// punto è finito, alla ripresa dalla pausa il punto si rigioca con il punteggio di prima. Fiera, LAN e punti vinti come prima.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPhoneWatch, puntoNelBuco, PROTEGGI, WATCH, WATCH_CASA } from '../src/natpf/natpf_phone_watch.js';
import { makeWorld } from './ui-world.mjs';

test('puntoNelBuco: solo a casa, solo per la rete, solo se il telefono taceva da prima del punto', () => {
  const base = { protect: true, why: 'segnale debole', lostAt: 1000, silentMs: 1800, now: 1900 };
  assert.equal(puntoNelBuco(base), true, 'taceva da 1,8 s, punto perso 0,9 s fa: il telefono era muto da 0,9 s prima');
  assert.equal(puntoNelBuco({ ...base, why: 'scollegato' }), true);
  assert.equal(puntoNelBuco({ ...base, protect: false }), false, 'fiera, LAN, stand: come prima');
  assert.equal(puntoNelBuco({ ...base, why: 'pagina nascosta' }), false, 'schermo spento: non è la rete');
  assert.equal(puntoNelBuco({ ...base, why: 'sensori fermi' }), false);
  assert.equal(puntoNelBuco({ ...base, silentMs: 900 + PROTEGGI.primaMs - 1 }), false, 'muto da troppo poco prima della fine del punto');
  assert.equal(puntoNelBuco({ ...base, silentMs: 900 + PROTEGGI.primaMs }), true);
  assert.equal(puntoNelBuco({ ...base, lostAt: null }), false, 'nessun punto perso');
  assert.equal(puntoNelBuco({ ...base, silentMs: null }), false);
});

test('macchina della pausa: con protect il punto perso nel buco torna come «restore»; senza, come prima', () => {
  const run = protect => {
    const w = createPhoneWatch(), acts = []; let now = 0;
    // telefono che tace: la salute resta buona (ultimo segnale recente), poi diventa «segnale debole» (silent)
    for (; now < 1000; now += 50) w.update({ ok: true }, { inField: true, rally: true, now });
    const lostAt = 1400;                                                   // punto perso con il telefono muto da 0,4 s
    for (; now < 2400; now += 50) w.update({ ok: true }, { inField: true, rally: now < lostAt, now });
    for (; now < 2400 + WATCH.graceMs + 50; now += 50){ const a = w.update({ ok: false, why: 'segnale debole', silent: true }, { inField: true, rally: false, now, protect, lostAt, silentMs: now - 1000 }); if (a) acts.push(a); }
    for (; now < 9000; now += 50){ const a = w.update({ ok: true }, { inField: true, rally: false, now, protect, lostAt, silentMs: 0 }); if (a) acts.push(a); }
    return acts;
  };
  const casa = run(true).find(a => a.kind === 'resume');
  assert.deepEqual(casa, { kind: 'resume', replay: true, restore: true });
  const fiera = run(false).find(a => a.kind === 'resume');
  assert.deepEqual(fiera, { kind: 'resume', replay: false }, 'come prima: lo scambio era già finito, niente da rigiocare');
  assert.ok(WATCH_CASA.beatMs + WATCH.graceMs > 1000, 'il buco che si protegge è quello prima della pausa');
});

test('nel gioco: alla ripresa il punto perso si rigioca con il punteggio di prima; un punto vinto resta', async () => {
  for (const winner of ['opponent', 'player']){
    const { E } = await makeWorld({ controller: 'phone' });
    const ui = E.natpfUi;
    E.autoPlayMode = false; E.startNewMatch({ showStartBanner: false });
    E.score.playerPoints = 2; E.score.opponentPoints = 1;
    const before = { ...E.score };
    E._awardPoint(winner);
    assert.equal(E.phase, 'POINT_OVER');
    assert.deepEqual(E.natpfPrimaDelPunto.score, before);
    const after = { ...E.score };
    assert.notDeepEqual(after, before);
    ui._holdAction({ kind: 'pause', why: 'segnale debole' }, 'telefono');
    ui._holdAction({ kind: 'resume', replay: winner !== 'player', restore: winner !== 'player' }, 'telefono');
    if (winner === 'opponent'){
      assert.deepEqual({ ...E.score }, before, 'punteggio di prima');
      assert.equal(E.phase, 'SERVE_STANCE', 'si riparte dal servizio');
      assert.equal(E.natpfPrimaDelPunto, null);
    } else assert.deepEqual({ ...E.score }, after, 'restore non chiesto: punteggio invariato');
  }
});
