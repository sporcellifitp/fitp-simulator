// B81 · SOLO L'ASPETTO: gioca uno scambio fissato (giocatore simulato di rally-balance.mjs, caso fissato) con un campo
// costruito davvero nella scena e stampa l'impronta della partita: traiettoria della palla e dei due giocatori a ogni
// passo, punti, scambi, perché, rimbalzi. La prova natpf-campi-b81.test.mjs la lancia una volta per campo, ognuna in un
// processo a sé (il motore tiene qualche memoria tra una partita e l'altra nello stesso processo: due partite di fila
// non sono uguali nemmeno senza campo), e vuole la stessa impronta.
//   node --import ./test/register.mjs scripts/audit/b81-scambio.mjs <senza|aperto|erba|terra|cemento|cambi> [punti]
// «cambi»: si parte sulla terra rossa e a ogni punto si cambia campo (erba, cemento, turchese, terra…).
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { impostaEdizione } from '../../src/natpf/natpf_edition.js';
import { installNatpfArena } from '../../src/natpf/natpf_arena.js';
import { buildCampoAperto, costruisciAllAperto } from '../../src/natpf/natpf_campo_aperto.js';
import { TEMI_CAMPI } from '../../src/natpf/natpf_campi_aperti.js';
import { simulate } from './rally-balance.mjs';

const campo = process.argv[2] || 'senza', PUNTI = +(process.argv[3] || 6);
impostaEdizione('generico');
// il motore di prova legge in qualche calcolo anche l'orologio (performance.now): qui segue il tempo della partita
let virtuale = 1000; Object.defineProperty(performance, 'now', { value: () => virtuale, configurable: true, writable: true });
const casoFisso = (s = 7) => () => ((s = (s*16807) % 2147483647) / 2147483647);
// three.js dà a ogni oggetto nuovo un identificativo fatto con Math.random, che durante la simulazione è il caso della
// partita: la scena si costruisce con un caso suo (se no sposterebbe le estrazioni senza c'entrare niente)
const aParte = fn => { const caso = Math.random; Math.random = casoFisso(); try { return fn(); } finally { Math.random = caso; } };
function finto(){
  const base = { measureText: t => ({ width: String(t).length*10 }), createLinearGradient: () => ({ addColorStop(){} }), createRadialGradient: () => ({ addColorStop(){} }) };
  return new Proxy(base, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
}
const tela = (w, h) => { const x = finto(); return { width: w, height: h, getContext: () => x }; };
const costruttori = { aperto: (sc, o) => buildCampoAperto(sc, { ...o, tela, caso: casoFisso(3) }), ...Object.fromEntries(Object.entries(TEMI_CAMPI).map(([id, T]) => [id, (sc, o) => costruisciAllAperto(sc, T, { ...o, tela, caso: casoFisso(3) })])) };
function scena(){
  const scene = new THREE.Scene(), hemi = new THREE.HemisphereLight(0xa6dcff, 0x55a224, 1.22), sunLight = new THREE.DirectionalLight(0xfffaec, 2.55), fill = new THREE.DirectionalLight(0xcbe6ff, .72);
  scene.add(hemi, sunLight, fill);
  return { scene, sunLight, playerRole: 'p1', renderer: null };
}
const h = createHash('sha256'), giro = ['erba', 'cemento', 'aperto', 'terra'];
let punti = 0, cambi = 0;
const out = simulate({ profile: 'medio', difficulty: 'evento', points: PUNTI, seed: 81,
  setup: e => aParte(() => {
    Object.assign(e, scena());   // senza campo: la stessa scena con le luci e l'arena finta del motore di prova
    if (campo !== 'senza'){ e.natpfArena = installNatpfArena(e, { ambiente: campo === 'cambi' ? 'terra' : campo, costruttori }); e.natpfArena.setPractice(false); }
  }),
  onStep: e => {
    virtuale = 1000 + e.elapsedTime*1000;
    const b = e.ball; h.update(`${b.pos.x.toFixed(6)},${b.pos.y.toFixed(6)},${b.pos.z.toFixed(6)},${e.player.pos.x.toFixed(5)},${e.player.pos.z.toFixed(5)},${e.opponent.pos.x.toFixed(5)},${e.opponent.pos.z.toFixed(5)};`);
    e.natpfArena?.update?.(e.elapsedTime, e.cheerEnergy);
    const n = e.score.playerPoints + e.score.opponentPoints + 10*(e.score.playerGames + e.score.opponentGames);
    if (campo === 'cambi' && n !== punti){ punti = n; aParte(() => { if (e.natpfArena.cambiaAmbiente(giro[n % giro.length])) cambi++; }); }
  },
});
console.log(JSON.stringify({ campo, traiettoria: h.digest('hex'), punti: out.points, vinti: out.won, scambi: out.rallies.join(','), perche: out.reasons, rimbalzi: out.landings, cambi }));
