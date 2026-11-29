// Piattaforma multisport · parametri a strati (docs/multisport/MULTISPORT_ARCHITECTURE.md §7).
// Oggi nel tennis le soglie sono decine di Object.freeze sparsi più interruttori in localStorage (docs/multisport/audit/A2_host_gesti.md §3): per i
// nuovi sport ogni parametro ha UNO schema (valore di base, limiti, unità) e si risolve da strati con precedenza fissa:
//   defaults < sport < device < player < player.sports[sportId] < difficulty < session
// - sport: valori di base della disciplina (sopra i valori dello schema, sotto tutto ciò che è misurato o personale);
// - device: valori del modello di telefono (frequenza, fondo scala, ritardo misurato);
// - player: profilo della persona; player.sports[sportId]: la sua estensione per lo sport attivo (le altre non si leggono
//   mai: la calibrazione del golf non tocca quella del bowling);
// - difficulty: livello scelto; session: ritocchi temporanei (staff, prove).
// Revisione del 29/11: prima «sport» stava sopra device e player e cancellava in silenzio la calibrazione personale.
// Le chiavi che lo schema non conosce si scartano con un avviso (tranne «v», la versione di un contratto); i numeri fuori
// limite si riportano nei limiti con un avviso.

export const LAYERS = Object.freeze(['defaults', 'sport', 'device', 'player', 'player.sports', 'difficulty', 'session']);
const SILENT = new Set(['v']);

/**
 * schema: { chiave: { value, min?, max?, unit?, values? (elenco ammesso) } }
 * layers: { device?, player?, sport?, difficulty?, session? } (oggetti chiave → valore)
 * sportId: sport attivo (per player.sports[sportId])
 * Torna { values (congelato), sources (chiave → strato da cui viene), warnings }.
 */
export function resolveTuning(schema, layers = {}, sportId = null){
  if (!schema || typeof schema !== 'object') throw new TypeError('schema mancante');
  const values = {}, sources = {}, warnings = [];
  for (const [k, s] of Object.entries(schema)){ values[k] = s.value; sources[k] = 'defaults'; }
  const player = layers.player ? { ...layers.player } : null;
  const perSport = player?.sports && sportId ? player.sports[sportId] : null;
  if (player) delete player.sports;
  const ordered = [['sport', layers.sport], ['device', layers.device], ['player', player], ['player.sports', perSport], ['difficulty', layers.difficulty], ['session', layers.session]];
  for (const [name, layer] of ordered){
    if (!layer) continue;
    for (const [k, x] of Object.entries(layer)){
      const s = schema[k];
      if (!s){ if (!SILENT.has(k)) warnings.push(`${name}: chiave sconosciuta «${k}» scartata`); continue; }
      const v = check(k, s, x, name, warnings);
      if (v !== undefined){ values[k] = v; sources[k] = name; }
    }
  }
  return { values: Object.freeze(values), sources: Object.freeze(sources), warnings };
}
function check(k, s, x, name, warnings){
  if (s.values){
    if (s.values.includes(x)) return x;
    warnings.push(`${name}: «${k}» = ${JSON.stringify(x)} non ammesso`); return undefined;
  }
  if (typeof s.value === 'boolean'){
    if (typeof x === 'boolean') return x;
    warnings.push(`${name}: «${k}» non è sì/no`); return undefined;
  }
  if (typeof s.value === 'number'){
    if (!Number.isFinite(x)){ warnings.push(`${name}: «${k}» non è un numero`); return undefined; }
    if (s.min != null && x < s.min){ warnings.push(`${name}: «${k}» ${x} sotto ${s.min}${s.unit ? ' ' + s.unit : ''}, portato a ${s.min}`); return s.min; }
    if (s.max != null && x > s.max){ warnings.push(`${name}: «${k}» ${x} sopra ${s.max}${s.unit ? ' ' + s.unit : ''}, portato a ${s.max}`); return s.max; }
    return x;
  }
  if (typeof x === typeof s.value) return x;
  warnings.push(`${name}: «${k}» di tipo sbagliato`); return undefined;
}
// differenze tra due risoluzioni (per il replay lab: «cosa cambia tra la configurazione A e la B»)
export function diffTuning(a, b){
  const keys = new Set([...Object.keys(a.values), ...Object.keys(b.values)]), out = [];
  for (const k of keys) if (!Object.is(a.values[k], b.values[k])) out.push({ key: k, a: a.values[k], b: b.values[k], from: [a.sources[k], b.sources[k]] });
  return out;
}
