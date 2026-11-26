// B86 · SOLO L'ASPETTO: lo scambio fissato di b83-scambio.mjs (giocatore simulato, caso fissato) con tutto il disegno dei
// personaggi che gira a ogni passo come nel gioco: racket_kinematics (swing e racchetta), animazione del corpo
// (player_body_animation), personaggi del generico montati sugli attori (updateNatpfCharacters: forma, braccia e gambe)
// e il viso (player_facial_fx: espressioni, gocce e stelline, che usano Math.random, cioè il caso della partita; spento con
// B86_VISO=0) e, a scelta, la scala dei personaggi (natpf_proporzioni.js), la racchetta incontro alla palla
// (natpf_contatto_visivo.js), i passi piantati, la posizione d'attesa e i saltelli. Stampa l'impronta della partita:
// traiettoria della palla e dei due giocatori a ogni passo, punti, scambi, perché, rimbalzi. La prova
// natpf-b86-personaggi.test.mjs la lancia con «senza» (nessun disegno), «scala1» (disegno a scala 1, tutto spento) e
// «b86» (scala del generico, tutto acceso), con e senza viso, ognuna in un processo a sé: senza viso «b86» deve dare
// l'impronta di «senza», con il viso quella di «scala1» (il viso consuma il caso come prima, negli stessi istanti).
//   [B86_VISO=0] node --import ./test/register.mjs scripts/audit/b86-scala.mjs <senza|scala1|b86> [punti]
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { impostaEdizione } from '../../src/natpf/natpf_edition.js';
import { createNatpfCast, updateNatpfCharacters } from '../../src/natpf/natpf_character.js';
import { setPersonaggio } from '../../src/natpf/natpf_personaggi_generici.js';
import { impostaScalaVisiva, impostaPassi, SCALA_GENERICO } from '../../src/natpf/natpf_proporzioni.js';
import { impostaContattoVisivo, installaContattoVisivo } from '../../src/natpf/natpf_contatto_visivo.js';
import { impostaMovenze } from '../../src/natpf/natpf_movenze.js';
import { RacketKinematicsController } from '../../src/racket_kinematics.js';
import { PlayerBodyAnimator } from '../../src/player_body_animation.js';
import { PlayerFacialFXController } from '../../src/player_facial_fx.js';
import { simulate } from './rally-balance.mjs';

const quale = process.argv[2] || 'senza', PUNTI = +(process.argv[3] || 6), DT = 1/120;
impostaEdizione('generico');
impostaScalaVisiva(quale === 'b86' ? SCALA_GENERICO : 1);
impostaContattoVisivo(quale === 'b86');
impostaPassi(quale === 'b86');
// B86 movenze (natpf_movenze.js): accese con «b86» come nel generico; B86_MOVENZE=0|1 le forza (prova natpf-b86-movenze:
// stessa impronta con le movenze accese e spente); B86_CONTA=1 aggiunge all'uscita in quanti fotogrammi hanno mosso il corpo
impostaMovenze(process.env.B86_MOVENZE != null ? process.env.B86_MOVENZE === '1' : quale === 'b86');
let virtuale = 1000; Object.defineProperty(performance, 'now', { value: () => virtuale, configurable: true, writable: true });
const casoFisso = (s = 7) => () => ((s = (s*16807) % 2147483647) / 2147483647);
// three.js dà a ogni oggetto nuovo un identificativo fatto con Math.random, che durante la simulazione è il caso della
// partita: modelli e pezzi nuovi si costruiscono con un caso loro
const aParte = fn => { const caso = Math.random; Math.random = casoFisso(); try { return fn(); } finally { Math.random = caso; } };
const h = createHash('sha256');
let passi = 0, legati = 0, scala = 0, allungo = 0, mosse = 0, colpi = 0;
const ATT = ['player', 'opponent'];
const out = simulate({ profile: 'medio', difficulty: 'evento', points: PUNTI, seed: 86,
  setup: e => aParte(() => {
    e.scene = new THREE.Scene();
    if (quale === 'senza') return;
    setPersonaggio('leo', { save: false });
    e.racketKinematics = new RacketKinematicsController();
    installaContattoVisivo(e);
    e.bodyAnimator = new PlayerBodyAnimator();
    // viso ed effetti del viso (gocce, stelline: usano Math.random, cioè il caso della partita): se il disegno dei colpi
    // cambiasse quando partono, il caso della CPU cambierebbe e l'impronta con lui
    if (process.env.B86_VISO !== '0') e.facialFX = new PlayerFacialFXController(e.scene);
    const c = createNatpfCast();
    e._preparePlayerActor(e.player, c.player, c.racket); e._preparePlayerActor(e.playerPartner, c.playerPartner, c.racket);
    e._preparePlayerActor(e.opponent, c.opponent, c.racket); e._preparePlayerActor(e.opponentPartner, c.opponentPartner, c.racket);
    updateNatpfCharacters(e);
  }),
  onStep: e => {
    virtuale = 1000 + e.elapsedTime*1000;
    const b = e.ball; h.update(`${b.pos.x.toFixed(6)},${b.pos.y.toFixed(6)},${b.pos.z.toFixed(6)},${e.player.pos.x.toFixed(5)},${e.player.pos.z.toFixed(5)},${e.opponent.pos.x.toFixed(5)},${e.opponent.pos.z.toFixed(5)};`);
    if (quale === 'senza') return;
    // un fotogramma di disegno ogni due passi della fisica (60 Hz), come nel gioco: animazione, poi personaggi
    if (++passi % 2) return;
    for (const k of ATT) e._updatePlayerAnimation(e[k], 2*DT);
    updateNatpfCharacters(e);
    for (const k of ATT){ const c = e[k].natpfContatto; if (c?.w > 0.5) allungo++; }
    for (const k of ATT){ const m = e[k].natpfMov; if (m?.attivo && m.fase !== 'base') mosse++; if (m?.attivo && m.fase === 'colpo') colpi++; }
    scala = Math.abs(e.player.root.scale.y);
    legati = (e.player.natpfContatto?.at >= 0 ? 1 : 0) + (e.opponent.natpfContatto?.at >= 0 ? 1 : 0);
  },
});
console.log(JSON.stringify({ quale, traiettoria: h.digest('hex'), punti: out.points, vinti: out.won, scambi: out.rallies.join(','), perche: out.reasons, rimbalzi: out.landings,
  scala: +scala.toFixed(3), legati, allungo, ...(process.env.B86_CONTA === '1' ? { mosse, colpi } : {}) }));
