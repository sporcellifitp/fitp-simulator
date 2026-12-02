// Versione unica · coreografie di fine partita (richiesta dell'utente del 02/12/2026: «il giocatore faccia qualche
// animazione, come quelle fatte per NATPF Simulator in caso di vittoria o sconfitta; solo animazioni native, non immagini
// generate»; e la regola: «le fondamenta sono tutto ciò che abbiamo costruito»).
// NIENTE COPIE: le mosse sono quelle del gioco, importate dai suoi moduli (natpf_card_moves.js con i balletti del B69 e i
// passi veri del B73): stessi nomi, stesso giro (CARD_LOOP, 2,05 s), stesso spostamento di tutto il personaggio (at(u):
// destra/avanti per chi guarda, su, giro, alzata dei piedi) e stessa scelta a caso che non ripete l'ultima (pickCardMoves).
// Qui c'è solo l'ADATTATORE della posa: il gioco la scrive per lo scheletro delle mascotte 3D (natpf_mascot_rig.poseMascotCard:
// mano della racchetta, mano libera, busto, testa, in unità del modello alto 1, misurate dall'osso Spine, lato della
// racchetta a x < 0); il prototipo la traduce nelle direzioni di braccio e avambraccio dei personaggi 3D (scena.js).
// La faccia triste delle mascotte e gli effetti disegnati (alone, nuvoletta) qui non ci sono: i personaggi 3D non li hanno.
import { CARD_MOVES, CARD_LOOP, pickCardMoves } from '../../../../src/natpf/natpf_card_moves.js';

// misure dello scheletro delle mascotte usate dalle pose (riposo): bacino e busto (osso Spine) in unità del modello
const RIG = { key: 'drop', hips: { wp: { y: 0.37 } }, spine: { wp: { y: 0.5 } }, racketReach: 0.5 };
const SPALLA = { y: 0.06, x: 0.11 }, TESTA = 0.3;   // spalle e testa rispetto all'osso Spine
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x/l); };
const meno = (a, b) => a.map((x, i) => x - b[i]);

// una mano della posa → [braccio, avambraccio] nelle direzioni del prototipo (x+ = lato della mano libera, y su, z verso
// chi guarda; il lato della racchetta è x < 0 come nelle mascotte)
function braccio(m, lato){
  if (!m) return null;
  const at = m.at || [lato*0.2, -0.28, 0.04];
  const mano = m.frame === 'head' ? [at[0], at[1] + TESTA, at[2]] : at;
  const spalla = [lato*SPALLA.x, SPALLA.y, 0];
  const d = meno(mano, spalla);
  // il gomito un po' in fuori e indietro: braccio verso la mano, avambraccio lungo la racchetta o le dita
  const su = norm([d[0] + lato*0.06, d[1] - 0.04, d[2] - 0.03]);
  const giu = norm(m.dir || m.fingers || d);
  return [su, giu];
}
export function posaDaMascotte(p){
  if (!p) return null;
  const r = braccio(p.racket || (p.rest ? { at: p.rest.at, dir: p.rest.dir } : null), -1), f = braccio(p.free, 1);
  const out = {};
  if (r){ out.ra = r[0]; out.rf = r[1]; }
  if (f){ out.la = f[0]; out.lf = f[1]; }
  out.busto = (p.spine?.pitch || 0) + (p.hips?.pitch || 0);
  out.testa = { pitch: p.head?.pitch || 0, roll: p.head?.roll || 0, yaw: p.head?.yaw || 0 };
  out.molla = 1.6*(p.hips?.y || 0);   // il molleggio del bacino delle mascotte (alta 1 → circa 1,6 m in campo)
  return out;
}
// mossa del gioco → { id, nome, giro, at(u), posa(u) } per scena.mossa()
export const mossa = m => m && ({ id: m.id, nome: m.name, giro: CARD_LOOP, at: m.at, posa: u => posaDaMascotte(m.mascot ? m.mascot(u, RIG) : null) || {} });

// a fine partita: una mossa di vittoria per chi vince e una di sconfitta per chi perde, come nella card di NATPF
export function scegliMosse(vinta){
  const [a, b] = pickCardMoves(vinta ? ['win', 'lose'] : ['lose', 'win']);
  return { io: mossa(a), avversario: mossa(b) };
}
export const NUMERO = { vittoria: CARD_MOVES.win.length, sconfitta: CARD_MOVES.lose.length };
