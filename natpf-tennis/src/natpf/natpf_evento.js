// B18.2 · tappa 2, gruppo 3 · Livello «Evento»: la CPU si regola da sola su chi gioca (difetto 3 / D3 del rapporto B16,
// docs/b16/rapporto-gameplay.md; documento docs/b18/t2-4-evento-bambini.md).
//
// La regola, detta a parole (una sola, uguale per tutti):
//   • la bravura della CPU è un numero k tra 0 e 1: a 0 è la CPU facile (quella di «Ragazzo»), a 1 è la più brava del
//     livello (corre, legge e sbaglia poco: natpf_skill.EVENTO_CPU). In mezzo i valori sono una media tra i due;
//   • a ogni PUNTO VINTO da chi gioca k sale di un gradino piccolo (gain × (1 − target)); a ogni PUNTO PERSO scende di un
//     gradino più grande (gain × target). I due gradini stanno nel rapporto 35 a 65: così k non si muove più, in media,
//     quando chi gioca vince `target` punti su 100 (65), che è l'obiettivo del rapporto (adulto medio 60–70%);
//   • nei primi `fastPoints` punti di un giocatore i gradini sono doppi (`fast`): il gioco non sa ancora chi ha davanti;
//   • k cambia solo TRA UN PUNTO E L'ALTRO, mai durante lo scambio, e resta tra `min` e `max`: la CPU non scende mai
//     sotto quella facile e non regala punti. Non c'è nessun altro aiuto: nessun punto dato, nessun colpo sbagliato
//     apposta, le regole dei colpi di chi gioca sono sempre quelle di «Ragazzo»;
//   • una partita nuova dello stesso giocatore («Gioca ancora») riparte da dove k era arrivato; «Nuovo giocatore», il
//     chiosco che riparte, il ritorno al menu principale («Menu» a fine partita, «Torna al menu» dalla pausa), la scelta
//     di «Chi gioca» e l'avvio del gioco lo riportano a `start`.
// Non oscilla: i gradini sono piccoli (un punto sposta k di 0,035–0,065 su 1, il doppio nei primi sei punti) e più k si allontana dal punto giusto più i
// punti lo riportano indietro. Non «fa vincere apposta»: un punto perso abbassa la CPU, ma solo dal punto dopo, di poco
// e fino alla CPU facile, mai oltre.
// Senza DOM e senza motore: lo stato è uno solo perché la partita contro la CPU è una sola (nello stesso schermo e nella
// sfida tra due computer il livello è «1v1» e questo modulo non viene usato).

import { ricordaSuMisura, suMisuraFinoALeggenda } from './natpf_edition.js';   // audit per il lancio (rilievo 5): «Su misura» a casa

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const finite = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

export const EVENTO = Object.freeze({
  start: .8,     // k alla partenza (taratura: scripts/audit/evento-bambini.mjs --curva)
  target: .65,   // quota di punti di chi gioca attorno a cui k si ferma
  gain: .1,      // punto vinto: k + gain × (1 − target) = +0,035; punto perso: k − gain × target = −0,065
  fast: 2,       // … nei primi `fastPoints` punti di un giocatore i gradini valgono `fast` volte (+0,07 e −0,13):
  fastPoints: 6, //   all'inizio il gioco non sa chi ha davanti, e la partita da 1 game dura 4–7 punti
  min: 0, max: 1,
});
// Solo per misure e prove (scripts/audit/evento-bambini.mjs): valori che sostituiscono quelli sopra; `fixed` blocca k a
// un valore (la regola non lo muove). Vuoto nel gioco
export const eventoTuning = {};
// Audit per il lancio (05/12, docs/audit-lancio/rilievi/dati-natpf.md rilievo 5; pacchetto livelli, solo il generico):
//   • suMisuraFinoALeggenda: k sale fino a SU_MISURA.max (2) invece di 1: tra 1 e 2 la CPU va da Esperto verso Leggenda
//     (natpf_skill.eventoLevelAt). Prima a casa chi gioca bene vinceva il 91% dei punti con k fermo a 1;
//   • ricordaSuMisura: k, punti giocati e vinti si ricordano nel browser (localStorage, SU_MISURA.chiave) dopo ogni punto e si
//     riprendono all'apertura della pagina e a ogni «ripartenza» (ritorno al menu, scelta del livello): una persona a casa
//     non ricomincia ogni volta da `start` perdendo i primi punti. I gradini doppi dei primi `fastPoints` punti valgono solo
//     finché i punti ricordati sono meno di quelli.
// Nella fiera (chiavi assenti) tutto come sempre: k tra 0 e 1, si riparte da `start`, niente nel browser
export const SU_MISURA = Object.freeze({ chiave: 'supershot.suMisura', max: 2 });
export const eventoConfig = () => ({ ...EVENTO, ...(suMisuraFinoALeggenda() ? { max: SU_MISURA.max } : null), ...eventoTuning });

// pura: k dopo un punto. won: il punto è di chi gioca; played: punti già giocati da questo giocatore prima di questo
export function eventoStep(k, won, E = eventoConfig(), played = Infinity){
  const t = clamp(finite(E.target, EVENTO.target), .05, .95);
  const g = Math.max(0, finite(E.gain, EVENTO.gain))*(played < finite(E.fastPoints) ? Math.max(1, finite(E.fast, 1)) : 1);
  return clamp(finite(k, E.start) + (won ? g*(1 - t) : -g*t), finite(E.min, 0), finite(E.max, 1));
}

const fresh = () => ({ k: clamp(finite(eventoConfig().start, EVENTO.start), 0, 1), points: 0, won: 0, trail: [] });
// audit per il lancio (rilievo 5): dove si ricorda «Su misura» (le prove ne passano uno finto con eventoArchivio)
let archivio = null;
export const eventoArchivio = a => { archivio = a || null; };
const memoria = () => { if (archivio) return archivio; try { return globalThis.localStorage || null; } catch { return null; } };
function ricordato(){
  try {
    const v = JSON.parse(memoria()?.getItem(SU_MISURA.chiave) ?? 'null'), E = eventoConfig();
    if (!v || !Number.isFinite(v.k)) return null;
    const points = Math.max(0, Math.floor(finite(v.points))), won = Math.min(points, Math.max(0, Math.floor(finite(v.won))));
    return { k: clamp(v.k, finite(E.min, 0), finite(E.max, 1)), points, won, trail: [] };
  } catch { return null; }
}
function ricorda(){
  if (!ricordaSuMisura() || eventoTuning.fixed != null) return;
  try { memoria()?.setItem(SU_MISURA.chiave, JSON.stringify({ k: +S.k.toFixed(4), points: S.points, won: S.won })); } catch { /* memoria piena o negata: si gioca lo stesso */ }
}
// stato di partenza: quello ricordato (solo con ricordaSuMisura) o il valore di base
const partenza = () => (ricordaSuMisura() && ricordato()) || fresh();
let S = null;
const st = () => (S ||= partenza());
// stato di adesso: { k, points, won, trail } (trail: k dopo ogni punto, gli ultimi 400: per le misure e la diagnostica)
export const eventoState = () => st();
// k in uso adesso (quello fissato dalle prove, se c'è)
export const eventoK = () => (eventoTuning.fixed != null ? clamp(finite(eventoTuning.fixed), 0, finite(eventoConfig().max, 1)) : st().k);
// si riparte dal valore di base: giocatore nuovo, chiosco, scelta di «Chi gioca», avvio del gioco. Con ricordaSuMisura (il
// generico) si riprende invece il valore ricordato, se c'è
export function eventoReset(){ S = partenza(); return S; }
// come all'apertura della pagina: lo stato si rilegge al primo uso (solo misure e prove: «ricarica» simulata)
export function eventoRicarica(){ S = null; }
// un punto è finito (won: di chi gioca): k si muove di un gradino. Restituisce il k nuovo
export function eventoPoint(won){
  const s = st();
  if (eventoTuning.fixed == null) s.k = eventoStep(s.k, !!won, eventoConfig(), s.points);
  s.points++; if (won) s.won++;
  s.trail.push(+eventoK().toFixed(3)); if (s.trail.length > 400) s.trail.shift();
  ricorda();
  return eventoK();
}

// pura: media tra due gruppi di valori (numeri, o gruppi di numeri come cpuErr): a a t = 0, b a t = 1. Una voce che manca
// da una parte vale quella dell'altra (resta ferma); le voci non numeriche si prendono da a
export function blend(a = {}, b = {}, t = 0){
  const out = {}, u = clamp(finite(t));
  for (const key of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])){
    const x = a?.[key], y = b?.[key];
    if (x && typeof x === 'object' || y && typeof y === 'object') out[key] = Object.freeze(blend(x && typeof x === 'object' ? x : {}, y && typeof y === 'object' ? y : {}, u));
    else if (typeof x === 'number' && typeof y === 'number') out[key] = u <= 0 ? x : u >= 1 ? y : x + (y - x)*u;   // agli estremi i valori esatti
    else out[key] = x ?? y;
  }
  return out;
}
