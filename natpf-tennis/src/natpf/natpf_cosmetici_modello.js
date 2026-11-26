// B86 · Cosmetici di Super Shot sul modello 3D del giocatore di questo computer (dati: natpf_cosmetici.js).
// Si cambiano solo i materiali (colori) di pezzi che ci sono già: racchetta (telaio, gola, fondello, manico, corde) per
// tutti, scarpe (tomaia, suola) e abbigliamento (maglia, colletto, pantaloncini) per i personaggi disegnati nel codice.
// Niente geometrie nuove, niente oggetti a ogni fotogramma: si riapplica solo quando cambia il personaggio o la scelta.
// I materiali non si modificano mai: si assegna quello del colore (toyMaterial, uno per colore e tipo) e per tornare a
// «base» si rimettono quelli di prima (il personaggio li rimette da sé con applyNatpfLook; la racchetta dei Classici
// con quelli salvati qui al primo cambio). Mai nella fiera (accesi(): solo l'edizione generica).
import * as THREE from 'three';
import { accesi, cosmeticiInUso, versione, voce } from './natpf_cosmetici.js';

const hex = s => parseInt(String(s).slice(1), 16);
const scurisci = (c, k) => { const f = v => Math.max(0, Math.min(255, Math.round(v * (1 - k)))); return (f((c >> 16) & 255) << 16) | (f((c >> 8) & 255) << 8) | f(c & 255); };
const CORDE = new Map();
const materialeCorde = c => { if (!CORDE.has(c)) CORDE.set(c, new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.9 })); return CORDE.get(c); };
const PARTI_RACCHETTA = /^Natpf(Telaio|Gola|Manico|Fondello|Corde)$/;
const SLOT_ABITI = Object.freeze({ polo: 'maglia', placket: 'maglia', collar: 'rifiniture', button: 'rifiniture', shorts: 'basso' });
const SLOT_SCARPE = Object.freeze({ shoe: 'colore', sole: 'suola' });

// L'attore ha bisogno di essere ridipinto? (confronto senza allocazioni, a ogni fotogramma)
export function daRifare(actor){
  return actor.natpfCosVer !== versione() || actor.natpfCosLook !== actor.natpfLook || actor.natpfCosPersona !== (actor.natpfPersona3d || null);
}
// Applica i cosmetici in uso all'attore (il giocatore di questo computer). rifaiLook: rimette l'aspetto del personaggio
// (applyNatpfLook di natpf_character). toyMaterial(hex, tipo): i materiali del personaggio. true se ha cambiato qualcosa.
export function applicaCosmetici(actor, { toyMaterial, rifaiLook } = {}){
  if (!actor || !toyMaterial) return false;
  const primaVolta = actor.natpfCosVer === undefined;
  actor.natpfCosVer = versione(); actor.natpfCosLook = actor.natpfLook; actor.natpfCosPersona = actor.natpfPersona3d || null;
  const c = accesi() ? cosmeticiInUso() : null;
  const tutto = !c || (c.racchetta === 'base' && c.scarpe === 'base' && c.abiti === 'base');
  // niente da fare: mai toccato e tutto «base» (la fiera e chi non ha scelto niente: disegno identico)
  if (tutto && primaVolta) return false;
  // 1) di nuovo come il personaggio: racchetta dei Classici con i materiali salvati, poi l'aspetto (anche la racchetta
  //    dei personaggi del generico)
  const R = actor.racketMesh;
  R?.traverse?.(o => { if (PARTI_RACCHETTA.test(o.name) && o.userData.natpfCosOrig){ o.material = o.userData.natpfCosOrig; } });
  if (actor.natpfLook) rifaiLook?.(actor, actor.natpfLook);
  if (tutto) return true;
  // 2) racchetta (tutti, anche i personaggi 3D che la tengono in mano)
  const rq = voce('racchetta', c.racchetta);
  if (rq?.colore && R){
    const telaio = toyMaterial(hex(rq.colore), 'graphite'), accento = toyMaterial(hex(rq.accento), 'graphite'), corde = materialeCorde(hex(rq.corde));
    R.traverse(o => {
      if (!PARTI_RACCHETTA.test(o.name)) return;
      if (!o.userData.natpfCosOrig) o.userData.natpfCosOrig = o.material;
      const p = o.name.slice(5);
      o.material = p === 'Corde' ? corde : p === 'Fondello' || p === 'Manico' ? accento : telaio;
    });
  }
  // 3) scarpe e abbigliamento: solo il modello disegnato nel codice (i personaggi 3D sono già vestiti)
  if (actor.natpfPersona3d) return true;
  const sc = voce('scarpe', c.scarpe), ab = voce('abiti', c.abiti);
  const tinta = slot => {
    if (sc?.colore && SLOT_SCARPE[slot]) return toyMaterial(hex(sc[SLOT_SCARPE[slot]]), 'cloth');
    if (ab?.maglia && SLOT_ABITI[slot]){ const v = hex(ab[SLOT_ABITI[slot]]); return toyMaterial(slot === 'placket' ? scurisci(v, 0.06) : v, 'cloth'); }
    return null;
  };
  const veste = o => { if (o.isMesh && o.userData.natpfSlot){ const m = tinta(o.userData.natpfSlot); if (m) o.material = m; } };
  actor.model?.traverse?.(veste);
  actor.natpfLimbs?.container?.traverse?.(veste);
  // il motivo della maglia del personaggio (righe, fascia) non va con una maglia nuova
  if (ab?.maglia && actor.natpfGenerico?.motivo) actor.natpfGenerico.motivo.visible = false;
  return true;
}
