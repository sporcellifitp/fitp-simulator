// B74 · «Assi del giroscopio», voce dello staff nel pannello dello stand (docs/b74/verifica-assi.md,
// docs/b74/assi-giroscopio.md). B77 (decisione dell'utente del 22/11, docs/b77/riconoscimento.md): «Corretti» DI BASE.
//
// Chrome su Android (e l'app NATPF Racchetta) manda la rotazione del giroscopio con α attorno a x, β attorno a y, γ
// attorno a z; il codice del telefono la legge nell'ordine del W3C (α attorno a z). La verifica del B74 sui campioni veri lo
// conferma (gravità ruotata con il giroscopio: 5,2° di errore con l'ordine di Chrome, 20,7° con quello del codice), e i
// registri veri del 20 e 21/11 dicono che con «Corretti» il verso del gesto si legge meglio in modo certo (verso incerto
// 34% → 12%, lato dal gesto 63% → 83%).
//   • «Corretti» ('corretti', di base dal B77): il computer manda ax 1 nella configurazione del telefono (cfg); un telefono
//     Android riordina la rotazione all'ingresso (site/js/tennis/motion-sign.js). iPhone e gli altri restano com'erano
//     (l'ordine di Safari non è verificato). Solo con il telefono che riordina vale la regola «pallonetto da gesto forte»
//     (natpf_stroke_intent.classifyStroke, INTENT.lobStrong).
//   • «Come prima» ('oggi': il valore salvato e scritto nel registro resta quello del B74): l'ordine di prima del 22/11, il
//     gioco di prima del B74. Il computer manda ax 0: esplicito, così torna indietro anche un telefono che aveva ricevuto 1.
// Dove si cambia: pannello dello stand (Ctrl+Maiusc+K, F9 nel programma Windows, 3 s sul marchio NATPF del menu, ❚❚ tenuto
// 3 s in campo) → «Assi del giroscopio». Resta salvata (localStorage, chiave natpf-tennis.assiGiroscopio: 'oggi' |
// 'corretti'; senza chiave «Corretti»; una scelta già salvata resta quella salvata); il chiosco e «Nuovo giocatore» non la
// toccano (è dello stand). Vale subito: i telefoni collegati la ricevono (natpf_phone_racket.update) e quelli che cambiano
// ordine rifanno la calibrazione; nel registro la riga «partita» la scrive sempre (stand.assi, tel.assi:
// registro_registratore.js, formato 6).
import { memoriaStand } from './natpf_edition.js';   // B79.9: nel generico le regolazioni dello staff salvate non si leggono
export const AXES_MODES = Object.freeze(['oggi', 'corretti']);
export const AXES_DEFAULT = 'corretti';
export const AXES_KEY = 'natpf-tennis.assiGiroscopio';
export const axesModeFrom = v => (AXES_MODES.includes(v) ? v : AXES_DEFAULT);
export function readAxesMode({ storage = globalThis.localStorage } = {}){
  try { return axesModeFrom(memoriaStand(storage)?.getItem(AXES_KEY)); } catch { return AXES_DEFAULT; }
}
export function writeAxesMode(mode, { storage = globalThis.localStorage } = {}){
  const v = axesModeFrom(mode);
  try { memoriaStand(storage)?.setItem(AXES_KEY, v); } catch {}
  return v;
}
export const nextAxesMode = mode => (axesModeFrom(mode) === 'corretti' ? 'oggi' : 'corretti');
// «Corretti» adesso (il computer lo manda ai telefoni come ax 1; con «Come prima» ax 0)
export const axesOn = ({ storage = globalThis.localStorage } = {}) => readAxesMode({ storage }) === 'corretti';

// pannello dello stand: scritta del pulsante, scelta evidenziata (quella diversa da quella di base) e avviso dopo il clic
// (funzioni pure)
export const axesButton = mode => (axesModeFrom(mode) === 'corretti' ? 'Corretti' : 'Come prima');
export const axesHighlighted = mode => axesModeFrom(mode) !== AXES_DEFAULT;
export const axesToast = mode => (axesModeFrom(mode) === 'corretti'
  ? 'Assi del giroscopio: Corretti (di base). I telefoni Android leggono il giroscopio nell’ordine giusto; iPhone come prima. I telefoni Android collegati rifanno la calibrazione; resta salvata'
  : 'Assi del giroscopio: Come prima (l’ordine di prima del 22/11). I telefoni Android collegati rifanno la calibrazione; resta salvata');
