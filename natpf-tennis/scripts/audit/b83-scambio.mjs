// B83 · SOLO L'ASPETTO: gioca uno scambio fissato (giocatore simulato di rally-balance.mjs, caso fissato) con i personaggi
// del generico montati davvero sugli attori del motore (modello, braccia e gambe, racchetta) e aggiornati a ogni passo
// come nel gioco (updateNatpfCharacters: colori, pezzi, forma, IK), e stampa l'impronta della partita: traiettoria della
// palla e dei due giocatori a ogni passo, punti, scambi, perché, rimbalzi. La prova natpf-personaggi-b83.test.mjs la
// lancia una volta per personaggio, ognuna in un processo a sé (il motore tiene qualche memoria tra una partita e l'altra
// nello stesso processo), e vuole la stessa impronta di «senza» (nessun modello).
//   node --import ./test/register.mjs scripts/audit/b83-scambio.mjs <senza|id del personaggio|cambi> [punti]
// «cambi»: a ogni punto si cambia personaggio (e con lui l'avversario).
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { impostaEdizione } from '../../src/natpf/natpf_edition.js';
import { createNatpfCast, updateNatpfCharacters } from '../../src/natpf/natpf_character.js';
import { setPersonaggio, ID_PERSONAGGI, rivaleDi } from '../../src/natpf/natpf_personaggi_generici.js';
import { simulate } from './rally-balance.mjs';

const quale = process.argv[2] || 'senza', PUNTI = +(process.argv[3] || 6);
impostaEdizione('generico');
let virtuale = 1000; Object.defineProperty(performance, 'now', { value: () => virtuale, configurable: true, writable: true });
const casoFisso = (s = 7) => () => ((s = (s*16807) % 2147483647) / 2147483647);
// three.js dà a ogni oggetto nuovo un identificativo fatto con Math.random, che durante la simulazione è il caso della
// partita: modelli e pezzi nuovi si costruiscono con un caso loro (se no sposterebbero le estrazioni senza c'entrare)
const aParte = fn => { const caso = Math.random; Math.random = casoFisso(); try { return fn(); } finally { Math.random = caso; } };
const h = createHash('sha256');
let punti = 0, cambi = 0, montati = 0;
const visti = new Set();
const out = simulate({ profile: 'medio', difficulty: 'evento', points: PUNTI, seed: 83,
  setup: e => aParte(() => {
    e.scene = new THREE.Scene();
    if (quale === 'senza') return;
    setPersonaggio(quale === 'cambi' ? ID_PERSONAGGI[0] : quale, { save: false });
    const c = createNatpfCast();
    e._preparePlayerActor(e.player, c.player, c.racket); e._preparePlayerActor(e.playerPartner, c.playerPartner, c.racket);
    e._preparePlayerActor(e.opponent, c.opponent, c.racket); e._preparePlayerActor(e.opponentPartner, c.opponentPartner, c.racket);
    updateNatpfCharacters(e);
    montati = [e.player, e.opponent].filter(a => a.natpfPersonaggio).length;
  }),
  onStep: e => {
    virtuale = 1000 + e.elapsedTime*1000;
    const b = e.ball; h.update(`${b.pos.x.toFixed(6)},${b.pos.y.toFixed(6)},${b.pos.z.toFixed(6)},${e.player.pos.x.toFixed(5)},${e.player.pos.z.toFixed(5)},${e.opponent.pos.x.toFixed(5)},${e.opponent.pos.z.toFixed(5)};`);
    if (quale === 'senza') return;
    updateNatpfCharacters(e);
    visti.add(`${e.player.natpfPersonaggio}/${e.opponent.natpfPersonaggio}`);
    const n = e.score.playerPoints + e.score.opponentPoints + 10*(e.score.playerGames + e.score.opponentGames);
    if (quale === 'cambi' && n !== punti){ punti = n; aParte(() => { setPersonaggio(ID_PERSONAGGI[(n*3) % ID_PERSONAGGI.length], { save: false }); updateNatpfCharacters(e); }); cambi++; }
  },
});
console.log(JSON.stringify({ quale, traiettoria: h.digest('hex'), punti: out.points, vinti: out.won, scambi: out.rallies.join(','), perche: out.reasons, rimbalzi: out.landings,
  cambi, montati, coppie: [...visti].length, rivale: quale !== 'senza' && quale !== 'cambi' ? rivaleDi(quale) : null }));
