// B82.2 · Rimbalzo realistico (opzione spenta di base). Scelta dell'utente del 24/11 dall'analisi di docs/b82/
// analisi-tennis-lab.md (proposta 3, «Rimbalzo più realistico, spegnibile»). Prodotto: solo Tennis Simulator (scelta
// dell'utente del 24/11): nella fiera la riga non c'è e il rimbalzo è sempre quello di sempre (edizione: fisica.sceltaRimbalzo). Numeri, taratura e limiti: docs/b82/rimbalzo.md.
//
// Che cosa cambia: SOLO il rimbalzo a terra. Il volo (gravità, aria, top spin come gravità in più, laterale) non si tocca
// e non c'è un effetto Magnus vero (escluso dall'utente).
//   • spento (di base): il rimbalzo di sempre, con le stesse operazioni di prima (game_engine._stepPhysics e
//     natpf_impact.predictBall): verticale × 0,77 × bounceSpin.up, orizzontale × 0,86 (e lungo il campo × bounceSpin.along);
//   • acceso: la palla frena di più dopo il rimbalzo (orizzontale × 0,74 invece di 0,86, come nel tennis vero ~0,6–0,75) e
//     lo spin conta di più: il top «salta» avanti e più alto, il tagliato resta basso e frena (realBounceFactors).
//
// Un solo punto di verità per motore e previsione: la regola della palla è ball.realBounce (true / false), che il motore
// rinfresca a ogni passo della fisica con realBounceOf(engine). Il rimbalzo del motore e la traiettoria prevista
// (predictBall, usata dal piano di chi gioca e della CPU, dal segnale del momento giusto, dalla volée della CPU e dal
// compagno del doppio) leggono lo stesso valore e applicano gli stessi fattori (bounceFactors), nello stesso ordine.
//
// Chi decide:
//   • contro la CPU, allenamento, minigiochi e stesso schermo (un motore solo): la scelta salvata di questo computer
//     (Opzioni → «Rimbalzo realistico: Sì · No», localStorage, chiave natpf-tennis.rimbalzoRealistico, '1' / '0');
//   • sfida tra due computer: l'host. Lo manda negli snapshot (campo rb) e il computer del Player 2 usa quello
//     (engine.natpfHostRealBounce), non la sua scelta: niente due fisiche diverse. Un host di prima non manda il campo e
//     il P2 usa il rimbalzo di sempre (quello dell'host di prima).
// Banchi e prove senza browser (scripts/audit/headless-engine.mjs): spento, oppure acceso con NATPF_RIMBALZO=1.
import { bounceSpin } from './natpf_skill.js';
import { edizione, sceltaRimbalzo } from './natpf_edition.js';

export const REAL_BOUNCE_KEY = 'natpf-tennis.rimbalzoRealistico';
export const REAL_BOUNCE_DEFAULT = false;

// Rimbalzo di sempre (game_engine.L.BOUNCE_RESTITUTION e SURFACE_FRICTION, natpf_impact.PHYS.BOUNCE e FRICTION)
export const CLASSIC_BOUNCE = Object.freeze({ up: .77, along: .86 });
// Rimbalzo realistico. up, along: fattori della palla piatta (spin = ref). Con lo spin s:
//   verticale    up × clamp(1 + (s − ref)·upK,    upMin,    upMax)
//   orizzontale  along × clamp(1 + (s − ref)·alongK, alongMin, alongMax)   (tutte e due le componenti orizzontali)
// Spin del gioco: piatto 12–14, top 15–23, servizio 9–28, pallonetto 5, tagliato −5…−7, palla corta −3.
// Valori scelti con i banchi (docs/b82/rimbalzo.md), verticale e orizzontale: top 18 → 0,84 e 0,82; top 23 → 0,88 e 0,86;
// piatto 12 → 0,77 e 0,74; tagliato −6,5 → 0,60 e 0,64 (prima 0,81 / 0,88, 0,85 / 0,91, 0,75 / 0,85, 0,62 / 0,82).
export const REAL_BOUNCE = Object.freeze({
  up: .77, along: .74, ref: 12,
  upK: .015, upMin: .78, upMax: 1.15,
  alongK: .018, alongMin: .86, alongMax: 1.16,
});

// Solo per i banchi e la taratura (scripts/audit): valori che sostituiscono REAL_BOUNCE (vuoto nel gioco)
export const realBounceTuning = {};
const realCfg = () => (Object.keys(realBounceTuning).length ? { ...REAL_BOUNCE, ...realBounceTuning } : REAL_BOUNCE);
const finite = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// pura: fattori del rimbalzo realistico per lo spin s → { up, along } (già moltiplicati per i valori di base)
export function realBounceFactors(spin, R = realCfg()){
  const s = finite(spin, R.ref);
  return { up: R.up*clamp(1 + (s - R.ref)*R.upK, R.upMin, R.upMax), along: R.along*clamp(1 + (s - R.ref)*R.alongK, R.alongMin, R.alongMax) };
}

// Applica il rimbalzo a una velocità { x, y, z } (THREE.Vector3 del motore o oggetto della previsione), sul posto.
// real falso: ESATTAMENTE le operazioni di prima (stesso ordine: risultati identici bit per bit).
export function applyBounce(v, spinX, real){
  if (real){
    const f = realBounceFactors(spinX);
    v.y = -v.y*f.up; v.x *= f.along; v.z *= f.along;
    return v;
  }
  const bs = bounceSpin(spinX);
  v.y = -v.y*CLASSIC_BOUNCE.up*bs.up; v.x *= CLASSIC_BOUNCE.along; v.z *= CLASSIC_BOUNCE.along*bs.along;
  return v;
}

// Regola della partita su questo motore: sul computer del P2 della sfida tra due computer quella dell'host
export const realBounceOf = engine => (engine?.playerRole === 'p2' && engine?.isMultiplayer ? engine.natpfHostRealBounce === true : engine?.natpfRealBounce === true);

// Scelta salvata. Solo nelle edizioni che mostrano la riga (sceltaRimbalzo: il generico); nella fiera la chiave non si
// legge né si scrive e il rimbalzo è sempre quello di sempre (scelta dell'utente del 24/11)
const memoria = storage => (storage === undefined ? globalThis.localStorage : storage);
export function readRealBounce({ storage, ed = edizione() } = {}){
  if (!sceltaRimbalzo(ed)) return false;
  try { const v = memoria(storage)?.getItem(REAL_BOUNCE_KEY); return v === '1' ? true : v === '0' ? false : REAL_BOUNCE_DEFAULT; } catch { return REAL_BOUNCE_DEFAULT; }
}
export function writeRealBounce(on, { storage, ed = edizione() } = {}){
  if (!sceltaRimbalzo(ed)) return false;
  try { memoria(storage)?.setItem(REAL_BOUNCE_KEY, on ? '1' : '0'); } catch {}
  return !!on;
}
export const realBounceToast = on => (on ? 'Rimbalzo realistico acceso: la palla frena dopo il rimbalzo' : 'Rimbalzo realistico spento: il rimbalzo di sempre');
