// B96.8 · Telefoni che hanno già fatto la prima prova (revisione UX del 29/11: «la calibrazione deve essere obbligatoria
// la prima volta e non va richiesta di nuovo a ogni partita»). Solo nel generico (Super Shot), sul computer che gioca.
// Il telefono si riconosce da un identificativo casuale che la sua pagina tiene per sé (racchetta.js, nessun dato
// personale: 16 cifre esadecimali tirate a sorte). Qui per ogni telefono: la versione della prova e il verso imparato
// dagli scambi di prova (il segno del learner, natpf_trial_learn.js), così con lo stesso telefono non si rifanno.
// Si rifà la prova: telefono nuovo (identificativo diverso: altro telefono o dati della pagina cancellati), versione
// della prova cambiata (PROVA_VERSIONE), «Ricalibra» o «Nuovo giocatore» (dimentica), memoria del browser cancellata.
// Una prova saltata o interrotta non conta (si segna solo alla fine vera degli scambi di prova).
// Audit per il lancio (dati della fiera, rilievo 1): con il telefono si ricorda anche l'anticipo abituale di chi gioca
// (anticipo, ms da 0 a 150: natpf_impact.ANTICIPO, pacchetti con tempo.anticipo 'adattivo'), aggiornato giocando
// (aggiornaTelefono); un telefono senza il campo riparte da 0. Rilievo 2: anche la mano con cui è stato imparato il verso
// (mano, 'right' | 'left'): con l'altra mano il verso ricordato non vale e la prova si rifà (natpf_phone_racket.provaFatta);
// e il telefono si segna solo con i voti del segno concordi. PROVA_VERSIONE 2: i telefoni segnati prima (verso deciso con due
// voti, senza mano) rifanno la prova una volta.
export const TELEFONI_KEY = 'supershot.telefoni';
export const PROVA_VERSIONE = 2;
export const TELEFONI_MAX = 8;
export const idValido = id => typeof id === 'string' && /^[0-9a-f]{16}$/.test(id);
const leggi = storage => { try { const v = JSON.parse(storage?.getItem?.(TELEFONI_KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } };
const scrivi = (storage, v) => { try { storage?.setItem?.(TELEFONI_KEY, JSON.stringify(v)); } catch {} };
const memoria = () => { try { return globalThis.localStorage || null; } catch { return null; } };
// la prova di questo telefono vale ancora? (stessa versione)
export function telefonoNoto(id, { storage = memoria() } = {}){
  if (!idValido(id)) return null;
  const t = leggi(storage)[id];
  return t && t.v === PROVA_VERSIONE ? { segno: t.segno === -1 ? -1 : 1, at: Number(t.at) || 0, ...campiExtra(t) } : null;
}
// campi aggiunti dopo il B96.8, solo se ci sono (mano; anticipo in ms, intero da 0 a ANTICIPO_MAX_MS)
export const ANTICIPO_MAX_MS = 150;
const anticipoMs = v => (Number.isFinite(v) ? Math.max(0, Math.min(ANTICIPO_MAX_MS, Math.round(v))) : null);
function campiExtra(t){ const a = anticipoMs(t?.anticipo); return { ...(t?.mano === 'right' || t?.mano === 'left' ? { mano: t.mano } : {}), ...(a == null ? {} : { anticipo: a }) }; }
// prova finita davvero: si ricorda il telefono (al più TELEFONI_MAX, i più vecchi escono)
export function segnaTelefono(id, { segno = 1, mano = null, anticipo = null, storage = memoria(), now = Date.now() } = {}){
  if (!idValido(id)) return false;
  const v = leggi(storage);
  v[id] = { v: PROVA_VERSIONE, segno: segno === -1 ? -1 : 1, at: now, ...campiExtra({ mano, anticipo }) };
  const ids = Object.keys(v).sort((a, b) => (v[b].at || 0) - (v[a].at || 0)).slice(0, TELEFONI_MAX);
  scrivi(storage, Object.fromEntries(ids.map(k => [k, v[k]])));
  return true;
}
// telefono già noto (prova della versione di oggi): cambia solo i campi dati (segno, anticipo), senza segnarlo se non lo è.
// true se l'ha scritto
export function aggiornaTelefono(id, { segno, anticipo } = {}, { storage = memoria() } = {}){
  if (!idValido(id)) return false;
  const v = leggi(storage), t = v[id];
  if (!t || t.v !== PROVA_VERSIONE) return false;
  if (segno === 1 || segno === -1) t.segno = segno;
  const a = anticipoMs(anticipo); if (a != null) t.anticipo = a;
  scrivi(storage, v);
  return true;
}
export function dimenticaTelefono(id, { storage = memoria() } = {}){
  if (!idValido(id)) return false;
  const v = leggi(storage); if (!(id in v)) return false;
  delete v[id]; scrivi(storage, v); return true;
}
