// B86 · verso di gioco dei personaggi (src/natpf/natpf_verso_di_gioco.js). Difetto del 27/11: partita avviata dal menu
// Super Shot (Gioca → Avanti → durata) con il giocatore vicino girato verso la camera per tutta la partita, perché la
// posa del menu («Pronti a giocare», ryIo 0,18) restava sulla radice del personaggio. Uscendo dal menu (Super Shot e
// Campo base) i due personaggi tornano nel verso che il motore dà loro quando li crea.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { versoDiGioco, rimettiVersoDiGioco } from '../src/natpf/natpf_verso_di_gioco.js';
import { POSE } from '../src/natpf/natpf_super_shot.js';

const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const attore = (sideSign, ry) => ({ sideSign, root: { rotation: { y: ry } } });

test('il verso di gioco è quello del motore alla creazione: π dal lato sideSign > 0, 0 dall\'altro', () => {
  assert.equal(versoDiGioco({ sideSign: 1 }), Math.PI);
  assert.equal(versoDiGioco({ sideSign: -1 }), 0);
  assert.equal(versoDiGioco(null), 0);
  // la stessa regola del motore (game_engine.js, _createActor)
  assert.match(read('../src/game_engine.js'), /e\.root\.rotation\.y = e\.sideSign > 0 \? Math\.PI : 0/);
});

test('dopo ogni posa dei menu i due personaggi tornano nel verso di gioco', () => {
  for (const [nome, P] of Object.entries(POSE)){
    const E = { player: attore(1, P.ryIo), opponent: attore(-1, P.ryLui) };
    rimettiVersoDiGioco(E);
    assert.equal(E.player.root.rotation.y, Math.PI, `${nome}: giocatore`);
    assert.equal(E.opponent.root.rotation.y, 0, `${nome}: avversario`);
  }
  // la posa di «Pronti a giocare» è proprio quella del difetto: girati verso la camera
  assert.notEqual(POSE.pronti.ryIo, Math.PI);
});

test('senza personaggi o senza radice non fa nulla e non si rompe', () => {
  assert.doesNotThrow(() => rimettiVersoDiGioco(null));
  assert.doesNotThrow(() => rimettiVersoDiGioco({}));
  assert.doesNotThrow(() => rimettiVersoDiGioco({ player: {}, opponent: { root: null } }));
  const E = { player: attore(1, 0.18), opponent: null };
  rimettiVersoDiGioco(E);
  assert.equal(E.player.root.rotation.y, Math.PI);
});

test('Super Shot e Campo base rimettono il verso quando il menu esce di vista', () => {
  const ss = read('../src/natpf/natpf_super_shot.js'), cb = read('../src/natpf/natpf_campo_base.js');
  // (B93: nel premium, entrando nel menu, si spengono anche gli effetti fermi nella scena: il verso si rimette come prima)
  assert.match(ss, /if \(v\)\{ posato = ''; setTimeout\(fuocoIniziale, 30\);(?: if \(premium\) pulisciEffetti\(\);)? \} else rimettiVersoDiGioco\(engine\);/);
  assert.match(cb, /if \(v\)\{ posato = false; \} else rimettiVersoDiGioco\(engine\);/);
  for (const s of [ss, cb]) assert.match(s, /import \{ rimettiVersoDiGioco \} from '\.\/natpf_verso_di_gioco\.js';/);
});
