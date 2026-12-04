// B85 · Personaggi 3D (prova, voce spenta). Richiesta dell'utente del 25/11/2026: personaggi fatti come modelli 3D veri
// («Cartoon 3D curato», facce non troppo cartoon, personaggi tosti) e in più una serie cartoon tondeggiante, diversa dal
// gioco di riferimento. Sono modelli GLB con lo stesso scheletro di 24 ossa di Lob e Drop (public/media/personaggi/,
// fatti con scripts/mascotte-modelli.py --persona): li anima il rig delle mascotte con il profilo «persona»
// (natpf_mascot_rig.RIG_PROFILES.persona, ginocchia a due ossa), li carica natpf_mascot_models.js solo quando servono.
//
// Si accendono SOLO dall'indirizzo: ?personaggi3d=skater,codini (chi sta dalla parte del Player 1, l'altro lato, poi i
// compagni del doppio; se i nomi sono meno degli attori si ricomincia dal primo). Senza il parametro non cambia niente e
// non si scarica niente. Con Lob & Drop in campo vincono le mascotte. Finché il modello non è arrivato (o se non arriva)
// in campo resta il tennista di sempre. Documenti: docs/b85/personaggi-3d/LEGGIMI.md.
import { ponteApp } from '@natpf/tennis/app-transport.js';
import { persone3dAccese, edizione } from './natpf_edition.js';
export const PERSONAGGI3D_PARAM = 'personaggi3d';
const file = id => `./media/personaggi/personaggio-${id}.glb`;
// Serie cartoon per un pubblico Gen Z e più piccolo (richiesta dell'utente del 25/11: ragazzini, cultura pop, «aura»;
// niente anziani; i tennisti realistici della prima prova erano troppo seri e restano solo nei documenti)
export const PERSONAGGI_3D = Object.freeze({
  fulmine: Object.freeze({ nome: 'Fulmine', file: file('fulmine') }),
  lavanda: Object.freeze({ nome: 'Lavanda', file: file('lavanda') }),
  ricciolo: Object.freeze({ nome: 'Ricciolo', file: file('ricciolo') }),
  gamer: Object.freeze({ nome: 'Gamer', file: file('gamer') }),
  skater: Object.freeze({ nome: 'Skater', file: file('skater') }),
  aura: Object.freeze({ nome: 'Aura', file: file('aura') }),
  bicolore: Object.freeze({ nome: 'Bicolore', file: file('bicolore') }),
  perline: Object.freeze({ nome: 'Perline', file: file('perline') }),
  codini: Object.freeze({ nome: 'Codini', file: file('codini') }),
  blu: Object.freeze({ nome: 'Blu', file: file('blu') }),
  treccine: Object.freeze({ nome: 'Treccine', file: file('treccine') }),
});
export const isPersonaggio3d = id => Object.prototype.hasOwnProperty.call(PERSONAGGI_3D, id);
export const personaggio3dFile = id => (isPersonaggio3d(id) ? PERSONAGGI_3D[id].file : null);

// Nomi validi dall'indirizzo (al più 4, nell'ordine), oppure null
export function personaggi3dFromSearch(search = ''){
  try {
    const v = new URLSearchParams(search || '').get(PERSONAGGI3D_PARAM);
    if (!v) return null;
    const ids = v.toLowerCase().split(',').map(s => s.trim()).filter(isPersonaggio3d).slice(0, 4);
    return ids.length ? Object.freeze(ids) : null;
  } catch { return null; }
}
let current;
export const getPersonaggi3d = () => (current === undefined ? (current = personaggi3dFromSearch(globalThis.location?.search)) : current);
// Per le prove: lista da usare (null spegne; undefined fa rileggere l'indirizzo)
export function setPersonaggi3d(list){ current = list === undefined ? undefined : (list && list.filter(isPersonaggio3d).length ? Object.freeze(list.filter(isPersonaggio3d)) : null); return current; }

// Personaggio di un attore del motore (player, opponent, playerPartner, opponentPartner), oppure null
const ORDINE = Object.freeze({ player: 0, opponent: 1, playerPartner: 2, opponentPartner: 3 });
export function personaggio3dPer(chiave, list = getPersonaggi3d()){
  if (!list?.length || !(chiave in ORDINE)) return null;
  return list[ORDINE[chiave] % list.length];
}

// B95 (audit del 29/11): nomi dei personaggi 3D in campo per lato del motore ({ player, opponent }), oppure null se in
// campo non ci sono personaggi 3D. Il tabellone e la fine partita di Super Shot li usano al posto dei nomi dei tennisti
// del codice (prima: LEO e OMAR sul tabellone con Fulmine e Aura in campo)
export function nomi3dInCampo(list = getPersonaggi3d()){
  if (!list?.length) return null;
  const nome = k => PERSONAGGI_3D[personaggio3dPer(k, list)]?.nome || '';
  const player = nome('player'), opponent = nome('opponent');
  return player && opponent ? Object.freeze({ player, opponent }) : null;
}

// B85.8 · Scelta in fiera (richiesta dell'utente del 25/11: «Scelta in fiera + aura»): nella riga «Personaggi» di «Pronto
// per la partita» la voce «3D» (natpf_personaggi.js, cast 'persone3d') e il nastro con i ritratti (natpf_lobby.js). Solo
// dove ci sono i file (programma Windows) e nel server di sviluppo per le prove, e solo se l'edizione la accende
// (personaggi.persone3d: la fiera sì, il generico no). Chi gioca sceglie il suo; l'avversario e i compagni del doppio
// sono altri personaggi, sempre diversi tra loro. La scelta si ricorda (natpf-tennis.personaggio3d).
export const PERSONAGGIO3D_KEY = 'natpf-tennis.personaggio3d';
export const PERSONAGGIO3D_BASE = 'fulmine';
export const ID_PERSONAGGI_3D = Object.freeze(Object.keys(PERSONAGGI_3D));
export const ritratto3d = id => (isPersonaggio3d(id) ? `./media/personaggi/ritratti/${id}.webp` : null);
// B98 TV.2: anche nell'app di Super Shot per Android (ponte window.SuperShotApp), che ha i file come il programma Windows
export function persone3dDisponibili({ desktop = globalThis.natpfDesktop, dev = !!import.meta.env?.DEV, evento = persone3dAccese(), app = !!ponteApp() } = {}){
  return !!evento && (!!desktop || !!dev || !!app);
}
export function leggiPersonaggio3d({ storage = globalThis.localStorage } = {}){
  try { const v = storage?.getItem(PERSONAGGIO3D_KEY); return isPersonaggio3d(v) ? v : null; } catch { return null; }
}
let scelto = null, lista = null;
export const getPersonaggio3d = () => scelto || (scelto = leggiPersonaggio3d() || PERSONAGGIO3D_BASE);
export function setPersonaggio3d(id, { storage = globalThis.localStorage, save = true } = {}){
  if (!isPersonaggio3d(id)) return getPersonaggio3d();
  scelto = id;
  if (save) try { storage?.setItem(PERSONAGGIO3D_KEY, id); } catch {}
  return id;
}
export function resetPersonaggio3d(){ scelto = null; lista = null; avversario = undefined; }
// avversario e compagni: gli altri dell'elenco, a passi fissi (5, 3, 8 su 11: sempre quattro diversi)
const altro = (id, n) => { const L = ID_PERSONAGGI_3D, i = Math.max(0, L.indexOf(id)); return L[(i + n) % L.length]; };
export const rivale3d = id => altro(id, 5);
// B98.1 (revisione del 03/12: «modificando il mio personaggio cambiava anche quello della CPU»): in Super Shot l'avversario
// è una scelta sua, ricordata a parte (supershot.avversario3d). Prima era sempre calcolato da chi gioca (cinque posti più
// avanti nell'elenco) e cambiava a ogni clic. Solo nel generico: la fiera non legge e non scrive questa chiave, e senza
// una scelta vale la regola di sempre.
export const AVVERSARIO3D_KEY = 'supershot.avversario3d';
let avversario;
const avversarioAcceso = (ed = edizione()) => ed?.id === 'generico';
export function leggiAvversario3d({ storage = globalThis.localStorage, ed = edizione() } = {}){
  if (!avversarioAcceso(ed)) return null;
  try { const v = storage?.getItem(AVVERSARIO3D_KEY); return isPersonaggio3d(v) ? v : null; } catch { return null; }
}
export const getAvversario3d = () => (avversario === undefined ? (avversario = leggiAvversario3d()) : avversario);
export function setAvversario3d(id, { storage = globalThis.localStorage, save = true, ed = edizione() } = {}){
  if (!avversarioAcceso(ed) || !isPersonaggio3d(id)) return getAvversario3d();
  avversario = id;
  if (save) try { storage?.setItem(AVVERSARIO3D_KEY, id); } catch {}
  return id;
}
// l'avversario in campo contro chi gioca: quello scelto se c'è ed è un altro, altrimenti quello di sempre
export const avversario3dDi = (id, avv = getAvversario3d()) => (isPersonaggio3d(avv) && avv !== id ? avv : altro(id, 5));
// [chi gioca, avversario, compagno, compagno dell'avversario] (stesso oggetto finché la scelta non cambia: si legge a ogni
// fotogramma). Sempre quattro diversi: i compagni sono i primi liberi tra quelli a 3, 8, 5, 1, 2 posti da chi gioca
export function listaPersonaggi3d(id = getPersonaggio3d(), avv = getAvversario3d()){
  const lui = avversario3dDi(id, avv);
  if (!lista || lista[0] !== id || lista[1] !== lui){
    const compagni = [3, 8, 5, 1, 2].map(n => altro(id, n)).filter((c, i, a) => c !== id && c !== lui && a.indexOf(c) === i);
    lista = Object.freeze([id, lui, compagni[0], compagni[1]]);
  }
  return lista;
}
