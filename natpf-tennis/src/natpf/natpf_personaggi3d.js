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
