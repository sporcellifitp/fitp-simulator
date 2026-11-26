// B86 · Cosmetici di Super Shot (edizione generica): racchetta, scarpe e abbigliamento del giocatore di questo computer,
// scelti nello Spogliatoio (natpf_super_shot.js) con l'anteprima sul personaggio e salvati a parte, in una chiave sua
// (tennis-simulator.cosmetici, con il numero di versione): mai nei dati del gioco (record, classifiche, profilo, scelte
// della partita). Regola: SOLO L'ASPETTO. Nessun valore qui entra nella fisica, nei colpi, nella CPU o nel punteggio
// (prova: natpf-b86-cosmetici.test.mjs, lo stesso scambio con e senza cosmetici).
// Qui niente three.js né DOM: dati, validazione e memoria. Il disegno: natpf_cosmetici_modello.js.
// «base» = quello del personaggio scelto (nessun cambiamento). Con i personaggi 3D (modelli già vestiti) si cambia
// solo la racchetta: scarpe e abbigliamento valgono per i personaggi disegnati nel codice (web).
import { edizione } from './natpf_edition.js';

export const COSMETICI_KEY = 'tennis-simulator.cosmetici';
export const COSMETICI_VERSIONE = 1;

const congela = o => { for (const v of Object.values(o)) if (v && typeof v === 'object') congela(v); return Object.freeze(o); };
// colori originali (palette di Super Shot), nessun marchio
export const CATALOGO = congela({
  racchetta: [
    { id: 'base', nome: 'Quella del personaggio' },
    { id: 'lampo', nome: 'Lampo', colore: '#FFD23F', accento: '#121212', corde: '#FFFFFF' },
    { id: 'corallo', nome: 'Corallo', colore: '#FF5DA2', accento: '#FFF6E0', corde: '#FFFFFF' },
    { id: 'notte', nome: 'Notte', colore: '#151515', accento: '#FFD23F', corde: '#FFD23F' },
    { id: 'ghiaccio', nome: 'Ghiaccio', colore: '#E9F3FF', accento: '#3D7BFF', corde: '#3D7BFF' },
    { id: 'lime', nome: 'Lime', colore: '#7CE34A', accento: '#121212', corde: '#F3F2E6' },
  ],
  scarpe: [
    { id: 'base', nome: 'Quelle del personaggio' },
    { id: 'bianche', nome: 'Bianche', colore: '#FBFBF9', suola: '#262626' },
    { id: 'gialle', nome: 'Gialle', colore: '#FFD23F', suola: '#121212' },
    { id: 'rosa', nome: 'Rosa', colore: '#FF5DA2', suola: '#FFFFFF' },
    { id: 'nere', nome: 'Nere', colore: '#1B1B1B', suola: '#FFD23F' },
    { id: 'blu', nome: 'Blu', colore: '#3D7BFF', suola: '#FFFFFF' },
  ],
  abiti: [
    { id: 'base', nome: 'Quello del personaggio' },
    { id: 'super', nome: 'Super', maglia: '#FFD23F', rifiniture: '#121212', basso: '#121212' },
    { id: 'rosa', nome: 'Fucsia', maglia: '#FF5DA2', rifiniture: '#FFFFFF', basso: '#FFFFFF' },
    { id: 'notte', nome: 'Notte', maglia: '#1D1D1D', rifiniture: '#FFD23F', basso: '#1D1D1D' },
    { id: 'cielo', nome: 'Cielo', maglia: '#7EC8FF', rifiniture: '#1D2B5C', basso: '#1D2B5C' },
    { id: 'bianco', nome: 'Tutto bianco', maglia: '#F5F6F2', rifiniture: '#3D7BFF', basso: '#F5F6F2' },
  ],
});
export const PARTI = Object.freeze(['racchetta', 'scarpe', 'abiti']);
export const NOMI_PARTI = Object.freeze({ racchetta: 'Racchetta', scarpe: 'Scarpe', abiti: 'Abbigliamento' });
export const COSMETICI_BASE = Object.freeze({ racchetta: 'base', scarpe: 'base', abiti: 'base' });

export const voce = (parte, id) => CATALOGO[parte]?.find(v => v.id === id) || CATALOGO[parte]?.[0] || null;
// sempre un insieme completo e valido: un valore mancante o sconosciuto torna «base», mai un'eccezione
export function validaCosmetici(x){
  const o = x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const out = {};
  for (const p of PARTI){ let v; try { v = o[p]; } catch { v = null; } out[p] = typeof v === 'string' && CATALOGO[p].some(c => c.id === v) ? v : 'base'; }
  return Object.freeze(out);
}
export const accesi = (ed = edizione()) => ed?.id === 'generico';
export function leggiCosmetici({ storage = globalThis.localStorage } = {}){
  let x = null;
  try { x = JSON.parse(storage?.getItem?.(COSMETICI_KEY) || 'null'); } catch { x = null; }
  // versione diversa (futura o vecchia): si leggono solo le parti che si riconoscono, le altre tornano «base»
  return validaCosmetici(x && typeof x === 'object' ? x.scelte ?? x : null);
}
export function salvaCosmetici(c, { storage = globalThis.localStorage } = {}){
  const v = validaCosmetici(c);
  try { storage?.setItem?.(COSMETICI_KEY, JSON.stringify({ v: COSMETICI_VERSIONE, scelte: v })); return true; } catch { return false; }
}
export const uguali = (a, b) => PARTI.every(p => a?.[p] === b?.[p]);

// stato in uso: quello salvato, oppure l'anteprima dello Spogliatoio (che si annulla uscendo senza salvare). versione()
// cambia a ogni modifica: il disegno lo confronta a ogni fotogramma senza creare oggetti.
let salvati = null, anteprima = null, ver = 1;
export const cosmeticiSalvati = () => salvati || (salvati = leggiCosmetici());
export const cosmeticiInUso = () => anteprima || cosmeticiSalvati();
export const versione = () => ver;
export function mostraAnteprima(c){ anteprima = c ? validaCosmetici(c) : null; ver++; return cosmeticiInUso(); }
export function confermaCosmetici(c = anteprima || cosmeticiSalvati(), opz){
  const v = validaCosmetici(c), ok = salvaCosmetici(v, opz);
  salvati = v; anteprima = null; ver++;
  return ok;
}
export function annullaAnteprima(){ if (anteprima){ anteprima = null; ver++; } return cosmeticiSalvati(); }
// per le prove: rilegge la memoria
export function azzeraCosmetici(){ salvati = null; anteprima = null; ver++; }
