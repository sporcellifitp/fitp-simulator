// B86 · Livelli di qualità grafica dei campi di «Super Shot» (docs/b86/campi.md, richiesta dell'utente del 26/11/2026:
// campi nitidi e ricchi senza perdere la fluidità). Tre livelli, Alto, Medio e Basso, scelti da soli all'avvio (scheda video,
// memoria, numero di core, telefono o computer) o a mano (Opzioni → «Qualità grafica», chiave tennis-simulator.grafica,
// oppure ?grafica=alto|medio|basso nell'indirizzo, che vale solo per quella pagina). In automatico, se il gioco rallenta per
// alcuni secondi di fila, si scende di un livello (mai si risale da soli).
// Che cosa cambia tra i livelli (tutto il resto è uguale):
//   pixel      tetto della densità dei pixel del disegno (Basso 1, Medio 1,5, Alto 2: com'era per tutti)
//   ombre      lato della mappa delle ombre del sole (Basso 1024, gli altri 2048 come prima)
//   dettaglio  quante scale di dettaglio calcolato hanno le superfici (grana, fili d'erba, sabbia: 1, 2 o 3)
//   materiali  superficie del campo con riflessi e lucentezza (mappa d'ambiente fatta nel codice): Alto e Medio
//   quality    figura del pubblico (1: quella di sempre; sotto 0,75 la figura leggera, meno triangoli)
//   pubblico   quante persone sulle tribune (1 = tutte)
// SOLO nel generico: il pacchetto della fiera non accende i livelli (natpf_edition.js, livelliGrafica) e lì il disegno è
// identico a prima. Qui niente three.js né DOM all'import: funzioni pure, provate in test/natpf-b86-campi.test.mjs.
export const GRAFICA_KEY = 'tennis-simulator.grafica';
export const GRAFICA_PARAM = 'grafica';
export const SCELTE_GRAFICA = Object.freeze(['auto', 'alto', 'medio', 'basso']);
export const NOMI_GRAFICA = Object.freeze({ auto: 'Automatica', alto: 'Alta', medio: 'Media', basso: 'Bassa' });
export const LIVELLI = Object.freeze({
  alto: Object.freeze({ livello: 'alto', pixel: 2, ombre: 2048, dettaglio: 3, materiali: true, quality: 1, pubblico: 1 }),
  medio: Object.freeze({ livello: 'medio', pixel: 1.5, ombre: 2048, dettaglio: 2, materiali: true, quality: 1, pubblico: 1 }),
  basso: Object.freeze({ livello: 'basso', pixel: 1, ombre: 1024, dettaglio: 1, materiali: false, quality: .7, pubblico: .8 }),
});
export const ORDINE_LIVELLI = Object.freeze(['alto', 'medio', 'basso']);
export const livelloSotto = id => ORDINE_LIVELLI[ORDINE_LIVELLI.indexOf(id) + 1] || null;
export const sceltaValida = v => (SCELTE_GRAFICA.includes(v) ? v : null);

// Schede video: rendering in software (niente GPU) → Basso; schede dedicate o Apple M → Alto; integrate → Medio
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render|mesa offscreen/i;
const ARC = /\barc\b|arc\(tm\)/i;
const INTEGRATA = /intel|uhd|iris|radeon\s*(\(tm\)\s*)?graphics|vega \d+ graphics|mali|adreno|powervr|videocore/i;
const DEDICATA = /nvidia|geforce|quadro|rtx|gtx|radeon|apple m\d|apple gpu/i;
// Livello automatico. info: { gpu: nome della scheda (WEBGL_debug_renderer_info), memoria: GB (navigator.deviceMemory),
// core (navigator.hardwareConcurrency), mobile: telefono o tablet }. Funzione pura.
export function livelloAuto({ gpu = '', memoria = null, core = null, mobile = false } = {}){
  const g = String(gpu || '');
  if (SOFTWARE.test(g)) return 'basso';
  if (mobile){
    // telefoni: Medio solo se forti (8 core e almeno 6 GB), altrimenti Basso
    return (Number(core) >= 8 && Number(memoria) >= 6) ? 'medio' : 'basso';
  }
  if (Number.isFinite(memoria) && memoria > 0 && memoria < 4) return 'basso';
  if (ARC.test(g) && /intel/i.test(g)) return 'alto';
  if (INTEGRATA.test(g)) return 'medio';
  if (DEDICATA.test(g)) return 'alto';
  return 'medio';
}
// Scelta salvata o dall'indirizzo: indirizzo (non si salva), poi memoria locale, poi «auto». Funzione pura (search, storage).
export function leggiSceltaGrafica({ search = globalThis.location?.search || '', storage } = {}){
  try { const v = sceltaValida(String(new URLSearchParams(search || '').get(GRAFICA_PARAM) || '').toLowerCase()); if (v) return { scelta: v, daIndirizzo: true }; } catch {}
  try { const v = sceltaValida((storage === undefined ? globalThis.localStorage : storage)?.getItem(GRAFICA_KEY)); if (v) return { scelta: v, daIndirizzo: false }; } catch {}
  return { scelta: 'auto', daIndirizzo: false };
}
export function salvaSceltaGrafica(v, storage){
  const s = sceltaValida(v) || 'auto';
  try { (storage === undefined ? globalThis.localStorage : storage)?.setItem(GRAFICA_KEY, s); } catch {}
  return s;
}
// livello da usare per una scelta ('auto' → livelloAuto(info)); il risultato porta anche la scelta e il livello automatico
export function risolviLivello(scelta = 'auto', info = {}){
  const auto = livelloAuto(info), id = scelta === 'auto' || !LIVELLI[scelta] ? auto : scelta;
  return Object.freeze({ ...LIVELLI[id], scelta: sceltaValida(scelta) || 'auto', auto });
}
// Che macchina è (nel browser): nome della scheda video dal renderer, memoria, core, telefono o no
export function infoDispositivo(renderer, nav = globalThis.navigator){
  let gpu = '';
  try { const gl = renderer?.getContext?.(), dbg = gl?.getExtension?.('WEBGL_debug_renderer_info'); gpu = String((dbg && gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) || gl?.getParameter?.(gl.RENDERER) || ''); } catch {}
  const ua = String(nav?.userAgent || '');
  const mobile = nav?.userAgentData?.mobile === true || /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  return { gpu, memoria: Number(nav?.deviceMemory) || null, core: Number(nav?.hardwareConcurrency) || null, mobile };
}

// Controllo dei fotogrammi (solo con la scelta «auto»): finestre di `finestra` secondi; se `di_fila` finestre di seguito
// hanno la media sopra `soglia` secondi per fotogramma (sotto i 40 al secondo) dice di scendere di un livello. Le pause
// lunghe (scheda nascosta, caricamenti: più di 0,25 s) non contano. Dopo un passo riparte da zero. Funzione pura nello stato.
export function sorveglianzaFps({ soglia = 1/40, finestra = 4, di_fila = 2 } = {}){
  let somma = 0, n = 0, lente = 0;
  return {
    // dt: secondi dall'ultimo fotogramma; true = scendere di un livello adesso
    campione(dt){
      if (!(dt > 0) || dt > .25) return false;
      somma += dt; n++;
      if (somma < finestra) return false;
      const media = somma/n; somma = 0; n = 0;
      lente = media > soglia ? lente + 1 : 0;
      if (lente >= di_fila){ lente = 0; return true; }
      return false;
    },
    azzera(){ somma = 0; n = 0; lente = 0; },
  };
}
