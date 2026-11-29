// B96.8 · Telefoni che hanno già fatto la prima prova (revisione UX del 29/11: «la calibrazione deve essere obbligatoria
// la prima volta e non va richiesta di nuovo a ogni partita»). Solo nel generico (Super Shot), sul computer che gioca.
// Il telefono si riconosce da un identificativo casuale che la sua pagina tiene per sé (racchetta.js, nessun dato
// personale: 16 cifre esadecimali tirate a sorte). Qui per ogni telefono: la versione della prova e il verso imparato
// dagli scambi di prova (il segno del learner, natpf_trial_learn.js), così con lo stesso telefono non si rifanno.
// Si rifà la prova: telefono nuovo (identificativo diverso: altro telefono o dati della pagina cancellati), versione
// della prova cambiata (PROVA_VERSIONE), «Ricalibra» o «Nuovo giocatore» (dimentica), memoria del browser cancellata.
// Una prova saltata o interrotta non conta (si segna solo alla fine vera degli scambi di prova).
export const TELEFONI_KEY = 'supershot.telefoni';
export const PROVA_VERSIONE = 1;
export const TELEFONI_MAX = 8;
export const idValido = id => typeof id === 'string' && /^[0-9a-f]{16}$/.test(id);
const leggi = storage => { try { const v = JSON.parse(storage?.getItem?.(TELEFONI_KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } };
const scrivi = (storage, v) => { try { storage?.setItem?.(TELEFONI_KEY, JSON.stringify(v)); } catch {} };
const memoria = () => { try { return globalThis.localStorage || null; } catch { return null; } };
// la prova di questo telefono vale ancora? (stessa versione)
export function telefonoNoto(id, { storage = memoria() } = {}){
  if (!idValido(id)) return null;
  const t = leggi(storage)[id];
  return t && t.v === PROVA_VERSIONE ? { segno: t.segno === -1 ? -1 : 1, at: Number(t.at) || 0 } : null;
}
// prova finita davvero: si ricorda il telefono (al più TELEFONI_MAX, i più vecchi escono)
export function segnaTelefono(id, { segno = 1, storage = memoria(), now = Date.now() } = {}){
  if (!idValido(id)) return false;
  const v = leggi(storage);
  v[id] = { v: PROVA_VERSIONE, segno: segno === -1 ? -1 : 1, at: now };
  const ids = Object.keys(v).sort((a, b) => (v[b].at || 0) - (v[a].at || 0)).slice(0, TELEFONI_MAX);
  scrivi(storage, Object.fromEntries(ids.map(k => [k, v[k]])));
  return true;
}
export function dimenticaTelefono(id, { storage = memoria() } = {}){
  if (!idValido(id)) return false;
  const v = leggi(storage); if (!(id in v)) return false;
  delete v[id]; scrivi(storage, v); return true;
}
