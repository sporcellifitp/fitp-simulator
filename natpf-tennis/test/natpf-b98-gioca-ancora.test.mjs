// B98.4 · «Gioca ancora» diretto in Super Shot (revisione del 03/12/2026: fine partita con azioni chiare, niente schermate
// intermedie): contro il computer la stessa partita riparte subito, dal pulsante del computer e dal telefono (che a fine
// partita mostra «Gioca ancora»). In fiera resta la scelta del livello (B47) e il telefono non offre niente.
import test from 'node:test';
import assert from 'node:assert/strict';
import { $, visible } from './ui-world.mjs';
import { playWorld, playTrial, stroke } from './trial-world.mjs';
import { impostaEdizione, rivincitaDiretta, EDIZIONI } from '../src/natpf/natpf_edition.js';
import { soloOffer } from '../src/natpf/natpf_rematch.js';

test('B98.4 · la regola sta nell\'edizione: Super Shot sì, fiera no', () => {
  assert.equal(rivincitaDiretta(EDIZIONI.generico), true);
  assert.equal(rivincitaDiretta(EDIZIONI['torino-2026']), false);
  assert.equal(rivincitaDiretta({}), false);
});

test('B98.4 · quando si offre: partita contro il computer finita, con la schermata finale in vista', () => {
  const si = { diretta: true, mode: 'cpu', phase: 'MATCH_OVER', finale: true };
  assert.equal(soloOffer(si), true);
  for (const no of [{ diretta: false }, { split: true }, { mode: 'friend' }, { phase: 'RALLY' }, { autoPlay: true }, { open: true }, { role: 'p2' }, { versus: true }, { finale: false }])
    assert.equal(soloOffer({ ...si, ...no }), false, JSON.stringify(no));
});

// partita contro il computer fino alla schermata finale, con il telefono collegato e pronto
async function finita(){
  const w = await playWorld({ cal: 'none' }), { E } = w;
  w.hud._setDifficultySelection = l => { w.hud.selectedDifficulty = l; };
  w.lobby.setLevel('casual');
  // (Super Shot: la prima volta su questo computer il telefono fa gli scambi di prova, poi non più: provaFatta, B96.8)
  if (!w.pressStart()) playTrial(w, (id, n, want) => stroke({ dir: want }));
  w.advance(200); assert.ok(!w.ui.trial.active && !w.lobby.visible, 'partita partita');
  E.matchConfig.gamesToWin = 1; w.advance(3100);
  for (let i = 0; i < 4; i++) E._awardPoint('player', 'Out');
  w.advance(2600);
  assert.ok(visible('victory-modal') && E.phase === 'MATCH_OVER');
  return w;
}
const rm = w => w.link.sent.filter(m => m.t === 'rm');
// (nel mondo di prova il telefono non ha un'identità: per il gioco è sempre «nuovo» e rifà gli scambi di prova, che qui si
// giocano; un telefono vero già visto da questo computer non li rifà, NatpfPhoneRacket.provaFatta)
const dopoProva = w => { if (w.ui.trial.active) playTrial(w, (id, n, want) => stroke({ dir: want }), { gioca: false }); w.advance(100); };

test('B98.4 · Super Shot, dal computer: «Gioca ancora» riparte subito con il livello di prima, senza la scelta', async () => {
  impostaEdizione('generico');
  try {
    const w = await finita(), { E, ui, lobby } = w, seq = E.natpfMatchSeq;
    $('btn-play-again').click(); w.advance(100);
    assert.ok(!ui.rematch.isOpen && !visible('natpf-rematch'), 'nessuna scelta del livello');
    assert.ok(!lobby.visible && !visible('victory-modal'), 'niente menu');
    dopoProva(w);
    assert.equal(E.natpfMatchSeq, seq + 1, 'partita nuova');
    assert.equal(E.matchConfig.difficulty, 'casual', 'stesso livello');
    assert.ok(ui.prematch.active, 'conto alla rovescia grande');
  } finally { impostaEdizione(null); }
});

test('B98.4 · Super Shot, dal telefono: a fine partita il gioco offre «Gioca ancora», il tocco fa ripartire, poi l\'offerta si ritira', async () => {
  impostaEdizione('generico');
  try {
    const w = await finita(), { E, ui } = w, seq = E.natpfMatchSeq;
    w.advance(300);
    assert.deepEqual(rm(w).at(-1), { t: 'rm', on: 1, me: 0, ot: 0, nm: '', so: 1 }, 'offerta al telefono, una volta');
    assert.equal(rm(w).length, 1);
    for (const fn of ui.phone.rematchListeners) fn(ui.phone);   // il telefono ha toccato «Gioca ancora» (rm y)
    w.advance(200);
    assert.deepEqual(rm(w).at(-1), { t: 'rm', on: 0 }, 'offerta ritirata subito');
    dopoProva(w);
    assert.equal(E.natpfMatchSeq, seq + 1, 'partita nuova');
    assert.ok(!ui.rematch.isOpen && !visible('natpf-rematch'));
    assert.deepEqual(rm(w).at(-1), { t: 'rm', on: 0 }, 'offerta ritirata');
    // un secondo tocco a partita ripartita non fa niente
    for (const fn of ui.phone.rematchListeners) fn(ui.phone);
    w.advance(200); assert.equal(E.natpfMatchSeq, seq + 1);
  } finally { impostaEdizione(null); }
});

test('B98.4 · Super Shot: tornando al menu l\'offerta al telefono si ritira', async () => {
  impostaEdizione('generico');
  try {
    const w = await finita(), { ui } = w;
    w.advance(300); assert.equal(rm(w).at(-1).on, 1);
    ui.backToMenu('match'); w.advance(300);
    assert.deepEqual(rm(w).at(-1), { t: 'rm', on: 0 });
  } finally { impostaEdizione(null); }
});

test('B98.4 · fiera identica: «Rivincita» apre la scelta del livello, il telefono non riceve offerte', async () => {
  const w = await finita(), { E, ui } = w, seq = E.natpfMatchSeq;
  w.advance(300);
  assert.equal(rm(w).length, 0, 'nessuna offerta al telefono');
  for (const fn of ui.phone.rematchListeners) fn(ui.phone);
  w.advance(200); assert.equal(E.natpfMatchSeq, seq, 'un tocco dal telefono non fa partire niente');
  $('btn-play-again').click();
  assert.ok(ui.rematch.isOpen && visible('natpf-rematch'), 'scelta del livello (B47)');
});
