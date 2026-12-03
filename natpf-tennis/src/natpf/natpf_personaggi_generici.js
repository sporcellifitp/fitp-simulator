// B83 · Personaggi di Tennis Simulator (richiesta dell'utente del 24/11/2026: «nuovi personaggi, non Lob e Drop ma
// inventati, quasi una ventina, dove puoi personalizzare l'abbigliamento (in futuro) insieme a manici, racchetta, etc»).
// Scelte dell'utente: SOLO il generico (la fiera resta con Classici e Lob & Drop, identica); nel codice, nello stile «toy»
// di oggi (natpf_character.js: niente modelli né file nuovi); base pronta, editor dopo; scelta nella pagina «Pronto per
// la partita» accanto ai campi, e il gioco ricorda l'ultimo.
//
// Qui niente three.js né DOM: solo dati, validazione e memoria (li usano il modello 3D, i ritratti SVG, il menu e le prove).
//
// MODELLO DEI DATI (per l'editor futuro: ogni parte si sceglie a parte, ogni valore viene da un elenco o è un colore):
//   aspetto = {
//     corpo:         { carnagione, forma, capelli: { taglio, colore }, viso: { sopracciglia } },
//     abbigliamento: { maglia: { tipo, colore, rifiniture, motivo, coloreMotivo }, basso: { tipo, colore },
//                      calze: { tipo, colore }, scarpe: { colore, suola }, testa: { tipo, colore },
//                      polsini: { tipo, colore }, occhiali: { tipo, colore } },
//     racchetta:     { telaio, colore, accento, corde },
//     manico:        { tipo, colore },
//   }
// validaAspetto() rende sempre un aspetto completo: un valore mancante o sconosciuto (tipo sbagliato, nome che non c'è,
// colore scritto male) prende quello di base, mai un'eccezione. I colori sono stringhe '#rrggbb'.
// Regola: SOLO L'ASPETTO. Forma, capelli, vestiti, racchetta e manico cambiano il disegno; posizione, portata, hitbox,
// velocità, colpi e CPU non li leggono (prova: natpf-personaggi-b83.test.mjs, lo stesso scambio con personaggi diversi).
import { edizione } from './natpf_edition.js';

export const PERSONAGGIO_KEY = 'tennis-simulator.personaggio';   // ultima scelta (solo il generico la legge e la scrive)

/* ---------- elenchi delle scelte (le voci di un editor futuro) ---------- */
// carnagioni: dalla più chiara alla più scura
export const CARNAGIONI = Object.freeze({
  chiarissima: '#f7d6be', chiara: '#f0c19a', rosata: '#e8b092', media: '#d79f78', olivastra: '#c68b5f',
  ambrata: '#a96d45', bruna: '#8a5533', scura: '#6b4026', profonda: '#4f2d1a',
});
// forme del corpo: altezza (scala verticale del modello), larghezza (scala di lato), arti (spessore di braccia e gambe).
// Limiti stretti: le animazioni, l'IK di braccia e gambe e la racchetta (che la mano segue in ogni caso) restano giuste.
export const FORME = Object.freeze({
  media: Object.freeze({ altezza: 1, larghezza: 1, arti: 1 }),
  alta: Object.freeze({ altezza: 1.05, larghezza: .97, arti: .95 }),
  bassa: Object.freeze({ altezza: .95, larghezza: 1.03, arti: 1.04 }),
  robusta: Object.freeze({ altezza: 1.01, larghezza: 1.1, arti: 1.16 }),
  snella: Object.freeze({ altezza: 1.03, larghezza: .93, arti: .87 }),
  giovane: Object.freeze({ altezza: .92, larghezza: .95, arti: .9 }),
});
export const LIMITI_FORMA = Object.freeze({ altezza: Object.freeze([.9, 1.06]), larghezza: Object.freeze([.9, 1.12]), arti: Object.freeze([.84, 1.18]) });
export const SCELTE = Object.freeze({
  taglio: Object.freeze(['corti', 'ciuffo', 'rasati', 'ricci', 'afro', 'coda', 'chignon', 'treccine', 'caschetto', 'calvo']),
  sopracciglia: Object.freeze(['sottili', 'normali', 'folte']),
  maglia: Object.freeze(['polo', 'maglietta', 'canotta', 'vestito']),
  motivo: Object.freeze(['tinta', 'fascia', 'righe', 'bordo']),
  basso: Object.freeze(['pantaloncini', 'gonna']),
  calze: Object.freeze(['corte', 'alte', 'invisibili']),
  testa: Object.freeze(['nessuno', 'fascia', 'cappellino', 'visiera']),
  polsini: Object.freeze(['nessuno', 'destro', 'sinistro', 'entrambi']),
  occhiali: Object.freeze(['nessuno', 'sportivi']),
  telaio: Object.freeze(['classico', 'bicolore']),
  manico: Object.freeze(['liscio', 'overgrip']),
});
// nomi in italiano delle voci (per l'editor e le descrizioni)
export const NOMI_SCELTE = Object.freeze({
  corti: 'Corti', ciuffo: 'Ciuffo', rasati: 'Rasati', ricci: 'Ricci', afro: 'Afro', coda: 'Coda', chignon: 'Chignon', treccine: 'Treccine', caschetto: 'Caschetto', calvo: 'Calvo',
  polo: 'Polo', maglietta: 'Maglietta', canotta: 'Canotta', vestito: 'Vestito', pantaloncini: 'Pantaloncini', gonna: 'Gonna',
  tinta: 'Tinta unita', fascia: 'Fascia', righe: 'Righe', bordo: 'Bordi', cappellino: 'Cappellino', visiera: 'Visiera',
  sportivi: 'Occhiali sportivi', classico: 'Classico', bicolore: 'Bicolore', liscio: 'Grip liscio', overgrip: 'Overgrip',
});

/* ---------- aspetto di base (chi non ha scelto, e il riempitivo di ogni valore che manca) ---------- */
const congela = o => { for (const v of Object.values(o)) if (v && typeof v === 'object') congela(v); return Object.freeze(o); };
export const ASPETTO_BASE = congela({
  corpo: { carnagione: 'chiara', forma: 'media', capelli: { taglio: 'corti', colore: '#7b4a2b' }, viso: { sopracciglia: 'normali' } },
  abbigliamento: {
    maglia: { tipo: 'polo', colore: '#f5f6f2', rifiniture: '#1f4fc4', motivo: 'tinta', coloreMotivo: '#1f4fc4' },
    basso: { tipo: 'pantaloncini', colore: '#1d2b5c' },
    calze: { tipo: 'corte', colore: '#ffffff' },
    scarpe: { colore: '#fbfbf9', suola: '#1f4fc4' },
    testa: { tipo: 'fascia', colore: '#ffffff' },
    polsini: { tipo: 'entrambi', colore: '#ffffff' },
    occhiali: { tipo: 'nessuno', colore: '#20242c' },
  },
  racchetta: { telaio: 'classico', colore: '#1b1d22', accento: '#2b2f38', corde: '#f3f2e6' },
  manico: { tipo: 'liscio', colore: '#0e0f12' },
});

/* ---------- validazione: mai un'eccezione, sempre un aspetto completo ---------- */
const HEX = /^#[0-9a-f]{6}$/;
// colore: '#rrggbb' (anche maiuscolo), '#rgb' o un numero 0…0xffffff; altro → quello di base
export function coloreValido(v, base){
  try {
    if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 0xffffff) return `#${v.toString(16).padStart(6, '0')}`;
    if (typeof v !== 'string') return base;
    let s = v.trim().toLowerCase();
    if (/^#[0-9a-f]{3}$/.test(s)) s = `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
    return HEX.test(s) ? s : base;
  } catch { return base; }
}
const scelta = (v, elenco, base) => (typeof v === 'string' && elenco.includes(v) ? v : base);
const nome = (v, tabella, base) => (typeof v === 'string' && Object.prototype.hasOwnProperty.call(tabella, v) ? v : base);
const ogg = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
// Rende un aspetto completo e congelato. Le parti si leggono una per una: un errore in una non tocca le altre.
export function validaAspetto(x, base = ASPETTO_BASE){
  const leggi = (fn, riserva) => { try { return fn(); } catch { return riserva; } };
  const a = ogg(leggi(() => x, null)), B = base;
  const corpo = ogg(leggi(() => a.corpo)), ab = ogg(leggi(() => a.abbigliamento)), rq = ogg(leggi(() => a.racchetta)), mn = ogg(leggi(() => a.manico));
  const cap = ogg(leggi(() => corpo.capelli)), viso = ogg(leggi(() => corpo.viso));
  const pezzo = k => ogg(leggi(() => ab[k]));
  const m = pezzo('maglia'), bs = pezzo('basso'), cz = pezzo('calze'), sc = pezzo('scarpe'), ts = pezzo('testa'), po = pezzo('polsini'), oc = pezzo('occhiali');
  const BA = B.abbigliamento;
  const out = {
    corpo: {
      carnagione: nome(leggi(() => corpo.carnagione), CARNAGIONI, B.corpo.carnagione),
      forma: nome(leggi(() => corpo.forma), FORME, B.corpo.forma),
      capelli: { taglio: scelta(leggi(() => cap.taglio), SCELTE.taglio, B.corpo.capelli.taglio), colore: coloreValido(leggi(() => cap.colore), B.corpo.capelli.colore) },
      viso: { sopracciglia: scelta(leggi(() => viso.sopracciglia), SCELTE.sopracciglia, B.corpo.viso.sopracciglia) },
    },
    abbigliamento: {
      maglia: { tipo: scelta(leggi(() => m.tipo), SCELTE.maglia, BA.maglia.tipo), colore: coloreValido(leggi(() => m.colore), BA.maglia.colore),
        rifiniture: coloreValido(leggi(() => m.rifiniture), BA.maglia.rifiniture), motivo: scelta(leggi(() => m.motivo), SCELTE.motivo, BA.maglia.motivo),
        coloreMotivo: coloreValido(leggi(() => m.coloreMotivo), BA.maglia.coloreMotivo) },
      basso: { tipo: scelta(leggi(() => bs.tipo), SCELTE.basso, BA.basso.tipo), colore: coloreValido(leggi(() => bs.colore), BA.basso.colore) },
      calze: { tipo: scelta(leggi(() => cz.tipo), SCELTE.calze, BA.calze.tipo), colore: coloreValido(leggi(() => cz.colore), BA.calze.colore) },
      scarpe: { colore: coloreValido(leggi(() => sc.colore), BA.scarpe.colore), suola: coloreValido(leggi(() => sc.suola), BA.scarpe.suola) },
      testa: { tipo: scelta(leggi(() => ts.tipo), SCELTE.testa, BA.testa.tipo), colore: coloreValido(leggi(() => ts.colore), BA.testa.colore) },
      polsini: { tipo: scelta(leggi(() => po.tipo), SCELTE.polsini, BA.polsini.tipo), colore: coloreValido(leggi(() => po.colore), BA.polsini.colore) },
      occhiali: { tipo: scelta(leggi(() => oc.tipo), SCELTE.occhiali, BA.occhiali.tipo), colore: coloreValido(leggi(() => oc.colore), BA.occhiali.colore) },
    },
    racchetta: { telaio: scelta(leggi(() => rq.telaio), SCELTE.telaio, B.racchetta.telaio), colore: coloreValido(leggi(() => rq.colore), B.racchetta.colore),
      accento: coloreValido(leggi(() => rq.accento), B.racchetta.accento), corde: coloreValido(leggi(() => rq.corde), B.racchetta.corde) },
    manico: { tipo: scelta(leggi(() => mn.tipo), SCELTE.manico, B.manico.tipo), colore: coloreValido(leggi(() => mn.colore), B.manico.colore) },
  };
  // coerenza: il vestito è un pezzo solo (sotto la gonna, dello stesso colore)
  if (out.abbigliamento.maglia.tipo === 'vestito') out.abbigliamento.basso = { tipo: 'gonna', colore: out.abbigliamento.maglia.colore };
  return congela(out);
}
// unione profonda di un aspetto parziale sopra uno completo (gli elenchi non ci sono: solo oggetti e valori)
function sopra(base, parziale){
  const out = {};
  for (const [k, v] of Object.entries(base)) out[k] = v && typeof v === 'object' ? sopra(v, ogg(parziale?.[k])) : (parziale && k in parziale ? parziale[k] : v);
  return out;
}

/* ---------- i personaggi ---------- */
// nome inventato (breve, italiano o neutro), chi è (per il ritratto e chi legge con lo screen reader) e l'aspetto, scritto
// come differenza da quello di base. Ordine delle schede nel menu; l'avversario di chi è in posizione i è in i + 10.
const P = (id, nome, chi, parziale) => congela({ id, nome, chi, aspetto: validaAspetto(sopra(ASPETTO_BASE, parziale)) });
const maglia = (tipo, colore, rifiniture, motivo = 'tinta', coloreMotivo = rifiniture) => ({ tipo, colore, rifiniture, motivo, coloreMotivo });
export const PERSONAGGI_GENERICI = Object.freeze([
  P('leo', 'Leo', 'uomo, capelli corti, polo bianca', {}),
  P('giada', 'Giada', 'donna, coda di cavallo, visiera', {
    corpo: { carnagione: 'olivastra', forma: 'alta', capelli: { taglio: 'coda', colore: '#2b1a12' } },
    abbigliamento: { maglia: maglia('canotta', '#ff4f8b', '#ffffff', 'bordo', '#ffffff'), basso: { tipo: 'gonna', colore: '#ffffff' }, calze: { colore: '#ffffff' },
      scarpe: { suola: '#ff4f8b' }, testa: { tipo: 'visiera', colore: '#ffffff' }, polsini: { tipo: 'destro', colore: '#ff4f8b' } },
    racchetta: { telaio: 'bicolore', colore: '#f4f4f6', accento: '#ff4f8b', corde: '#ffffff' }, manico: { tipo: 'overgrip', colore: '#ffffff' } }),
  P('tobia', 'Tobia', 'ragazzo, ricci, maglietta rossa', {
    corpo: { carnagione: 'media', forma: 'giovane', capelli: { taglio: 'ricci', colore: '#3a2418' }, viso: { sopracciglia: 'sottili' } },
    abbigliamento: { maglia: maglia('maglietta', '#e23b3b', '#ffffff', 'righe', '#ffffff'), basso: { colore: '#1b1d24' }, calze: { tipo: 'alte', colore: '#ffffff' },
      scarpe: { suola: '#e23b3b' }, testa: { tipo: 'nessuno' }, polsini: { tipo: 'sinistro', colore: '#1b1d24' } },
    racchetta: { colore: '#c8202c', accento: '#1b1d22' }, manico: { colore: '#1b1d22' } }),
  P('dalia', 'Dalia', 'donna, treccine, vestito bianco', {
    corpo: { carnagione: 'scura', capelli: { taglio: 'treccine', colore: '#1a1210' } },
    abbigliamento: { maglia: maglia('vestito', '#ffffff', '#7a3fd1', 'fascia', '#7a3fd1'), calze: { tipo: 'invisibili' },
      scarpe: { suola: '#7a3fd1' }, testa: { tipo: 'fascia', colore: '#7a3fd1' }, polsini: { tipo: 'entrambi', colore: '#7a3fd1' } },
    racchetta: { telaio: 'bicolore', colore: '#7a3fd1', accento: '#f4f4f6', corde: '#f7f0ff' }, manico: { colore: '#ffffff', tipo: 'overgrip' } }),
  P('bruno', 'Bruno', 'uomo robusto, testa rasata, occhiali sportivi', {
    corpo: { carnagione: 'ambrata', forma: 'robusta', capelli: { taglio: 'rasati', colore: '#1c130e' }, viso: { sopracciglia: 'folte' } },
    abbigliamento: { maglia: maglia('polo', '#18264f', '#f5c400', 'fascia', '#f5c400'), basso: { colore: '#c9ced8' }, calze: { colore: '#ffffff' },
      scarpe: { colore: '#ffffff', suola: '#18264f' }, testa: { tipo: 'nessuno' }, polsini: { tipo: 'destro', colore: '#f5c400' }, occhiali: { tipo: 'sportivi', colore: '#16181d' } },
    racchetta: { telaio: 'bicolore', colore: '#f5c400', accento: '#16181d', corde: '#f8f4dc' }, manico: { colore: '#16181d' } }),
  P('irene', 'Irene', 'donna, chignon ramato', {
    corpo: { carnagione: 'rosata', capelli: { taglio: 'chignon', colore: '#b8622e' } },
    abbigliamento: { maglia: maglia('polo', '#f6b3c6', '#ffffff'), basso: { tipo: 'gonna', colore: '#1d2b5c' }, calze: { colore: '#ffffff' },
      scarpe: { suola: '#1d2b5c' }, testa: { tipo: 'fascia', colore: '#ffffff' }, polsini: { tipo: 'nessuno' } },
    racchetta: { colore: '#1d2b5c', accento: '#f6b3c6' }, manico: { colore: '#f6b3c6', tipo: 'overgrip' } }),
  P('samu', 'Samu', 'ragazzo, ciuffo, cappellino', {
    corpo: { carnagione: 'bruna', forma: 'giovane', capelli: { taglio: 'ciuffo', colore: '#120c08' } },
    abbigliamento: { maglia: maglia('maglietta', '#ffd23f', '#1d2b5c', 'bordo', '#1d2b5c'), basso: { colore: '#1d2b5c' }, calze: { colore: '#ffffff' },
      scarpe: { suola: '#ffd23f' }, testa: { tipo: 'cappellino', colore: '#1d2b5c' }, polsini: { tipo: 'nessuno' } },
    racchetta: { telaio: 'bicolore', colore: '#1d2b5c', accento: '#ffd23f' }, manico: { colore: '#ffd23f' } }),
  P('mia', 'Mia', 'ragazza, caschetto biondo', {
    corpo: { carnagione: 'chiarissima', forma: 'giovane', capelli: { taglio: 'caschetto', colore: '#e0b55a' }, viso: { sopracciglia: 'sottili' } },
    abbigliamento: { maglia: maglia('maglietta', '#ffffff', '#ff6fa5', 'righe', '#ff6fa5'), basso: { tipo: 'gonna', colore: '#ff6fa5' }, calze: { colore: '#ffffff' },
      scarpe: { suola: '#ff6fa5' }, testa: { tipo: 'fascia', colore: '#ff6fa5' }, polsini: { tipo: 'nessuno' } },
    racchetta: { colore: '#ff6fa5', accento: '#ffffff', corde: '#ffffff' }, manico: { colore: '#ffffff', tipo: 'overgrip' } }),
  P('ettore', 'Ettore', 'uomo alto, polo nera', {
    corpo: { carnagione: 'olivastra', forma: 'alta', capelli: { taglio: 'corti', colore: '#16110d' }, viso: { sopracciglia: 'folte' } },
    abbigliamento: { maglia: maglia('polo', '#1e1f24', '#ffffff', 'bordo', '#ffffff'), basso: { colore: '#f2f3f5' }, calze: { colore: '#ffffff' },
      scarpe: { colore: '#1e1f24', suola: '#ffffff' }, testa: { tipo: 'nessuno' }, polsini: { tipo: 'entrambi', colore: '#1e1f24' } },
    racchetta: { telaio: 'bicolore', colore: '#f4f4f6', accento: '#1e1f24' }, manico: { colore: '#1e1f24' } }),
  P('zoe', 'Zoe', 'ragazza, capelli afro', {
    corpo: { carnagione: 'ambrata', forma: 'giovane', capelli: { taglio: 'afro', colore: '#2a1b12' } },
    abbigliamento: { maglia: maglia('canotta', '#e0408f', '#ffffff', 'fascia', '#ffffff'), basso: { tipo: 'gonna', colore: '#ffffff' }, calze: { colore: '#ffffff' },
      scarpe: { suola: '#e0408f' }, testa: { tipo: 'nessuno' }, polsini: { tipo: 'entrambi', colore: '#ffffff' } },
    racchetta: { colore: '#e0408f', accento: '#2b2f38', corde: '#ffffff' }, manico: { colore: '#2b2f38' } }),
  P('omar', 'Omar', 'uomo, cappellino bianco, maglietta con fascia rossa', {
    corpo: { carnagione: 'bruna', capelli: { taglio: 'corti', colore: '#120c08' } },
    abbigliamento: { maglia: maglia('maglietta', '#ffffff', '#d7263d', 'fascia', '#d7263d'), basso: { colore: '#d7263d' }, calze: { colore: '#ffffff' },
      scarpe: { suola: '#d7263d' }, testa: { tipo: 'cappellino', colore: '#ffffff' }, polsini: { tipo: 'destro', colore: '#ffffff' } },
    racchetta: { colore: '#d7263d', accento: '#f4f4f6' }, manico: { colore: '#ffffff', tipo: 'overgrip' } }),
  P('viola', 'Viola', 'donna, coda, polo viola', {
    corpo: { carnagione: 'chiara', forma: 'snella', capelli: { taglio: 'coda', colore: '#5b3420' } },
    abbigliamento: { maglia: maglia('polo', '#8e5bd9', '#ffffff'), basso: { tipo: 'gonna', colore: '#ffffff' }, calze: { colore: '#ffffff' },
      scarpe: { suola: '#8e5bd9' }, testa: { tipo: 'visiera', colore: '#8e5bd9' }, polsini: { tipo: 'sinistro', colore: '#ffffff' } },
    racchetta: { telaio: 'bicolore', colore: '#8e5bd9', accento: '#f4f4f6' }, manico: { colore: '#8e5bd9' } }),
  P('pietro', 'Pietro', 'uomo snello, ricci rossi', {
    corpo: { carnagione: 'chiarissima', forma: 'snella', capelli: { taglio: 'ricci', colore: '#a54b25' }, viso: { sopracciglia: 'sottili' } },
    abbigliamento: { maglia: maglia('polo', '#ffffff', '#1d2b5c', 'righe', '#1d2b5c'), basso: { colore: '#ffffff' }, calze: { tipo: 'alte', colore: '#ffffff' },
      scarpe: { suola: '#1d2b5c' }, testa: { tipo: 'fascia', colore: '#1d2b5c' }, polsini: { tipo: 'nessuno' } },
    racchetta: { colore: '#2c3a6b', accento: '#c9ced8' }, manico: { colore: '#ffffff', tipo: 'overgrip' } }),
  P('ada', 'Ada', 'donna, capelli rasati, occhiali sportivi', {
    corpo: { carnagione: 'profonda', capelli: { taglio: 'rasati', colore: '#1a1210' } },
    abbigliamento: { maglia: maglia('canotta', '#d7263d', '#ffffff'), basso: { colore: '#1b1d24' }, calze: { colore: '#ffffff' },
      scarpe: { suola: '#d7263d' }, testa: { tipo: 'nessuno' }, polsini: { tipo: 'entrambi', colore: '#ffffff' }, occhiali: { tipo: 'sportivi', colore: '#f4f4f6' } },
    racchetta: { telaio: 'bicolore', colore: '#1b1d22', accento: '#d7263d', corde: '#ffffff' }, manico: { colore: '#d7263d' } }),
  P('elia', 'Elia', 'ragazzo, canotta bianca, visiera', {
    corpo: { carnagione: 'olivastra', forma: 'giovane', capelli: { taglio: 'corti', colore: '#4a2e1c' }, viso: { sopracciglia: 'sottili' } },
    abbigliamento: { maglia: maglia('canotta', '#ffffff', '#e23b3b', 'bordo', '#e23b3b'), basso: { colore: '#e23b3b' }, calze: { colore: '#ffffff' },
      scarpe: { suola: '#e23b3b' }, testa: { tipo: 'visiera', colore: '#e23b3b' }, polsini: { tipo: 'nessuno' } },
    racchetta: { colore: '#f4f4f6', accento: '#e23b3b' }, manico: { colore: '#e23b3b', tipo: 'overgrip' } }),
  P('noemi', 'Noemi', 'donna, coda alta, vestito blu', {
    corpo: { carnagione: 'media', capelli: { taglio: 'coda', colore: '#141010' } },
    abbigliamento: { maglia: maglia('vestito', '#1d2b5c', '#ffffff', 'bordo', '#ffffff'), calze: { colore: '#ffffff' },
      scarpe: { suola: '#1d2b5c' }, testa: { tipo: 'fascia', colore: '#ffffff' }, polsini: { tipo: 'destro', colore: '#ffffff' } },
    racchetta: { telaio: 'bicolore', colore: '#f4f4f6', accento: '#1d2b5c' }, manico: { colore: '#ffffff' } }),
  P('remo', 'Remo', 'signore robusto, capelli grigi, cappellino', {
    corpo: { carnagione: 'rosata', forma: 'robusta', capelli: { taglio: 'rasati', colore: '#c9c9c4' }, viso: { sopracciglia: 'folte' } },
    abbigliamento: { maglia: maglia('polo', '#c8243a', '#ffffff'), basso: { colore: '#ffffff' }, calze: { tipo: 'alte', colore: '#ffffff' },
      scarpe: { suola: '#c8243a' }, testa: { tipo: 'cappellino', colore: '#ffffff' }, polsini: { tipo: 'nessuno' } },
    racchetta: { colore: '#2b2f38', accento: '#c8243a' }, manico: { colore: '#2b2f38' } }),
  P('sole', 'Sole', 'donna, chignon biondo, canotta a righe', {
    corpo: { carnagione: 'chiarissima', forma: 'snella', capelli: { taglio: 'chignon', colore: '#e3bd74' } },
    abbigliamento: { maglia: maglia('canotta', '#ffffff', '#3f8ef0', 'righe', '#3f8ef0'), basso: { tipo: 'gonna', colore: '#3f8ef0' }, calze: { colore: '#ffffff' },
      scarpe: { suola: '#3f8ef0' }, testa: { tipo: 'visiera', colore: '#ffffff' }, polsini: { tipo: 'nessuno' } },
    racchetta: { telaio: 'bicolore', colore: '#f4f4f6', accento: '#3f8ef0' }, manico: { colore: '#3f8ef0', tipo: 'overgrip' } }),
  P('dario', 'Dario', 'uomo, treccine, maglietta bianca', {
    corpo: { carnagione: 'scura', forma: 'alta', capelli: { taglio: 'treccine', colore: '#120c08' } },
    abbigliamento: { maglia: maglia('maglietta', '#ffffff', '#1d2b5c', 'fascia', '#1d2b5c'), basso: { colore: '#1d2b5c' }, calze: { colore: '#ffffff' },
      scarpe: { suola: '#1d2b5c' }, testa: { tipo: 'fascia', colore: '#1d2b5c' }, polsini: { tipo: 'entrambi', colore: '#1d2b5c' } },
    racchetta: { colore: '#1d2b5c', accento: '#f4f4f6' }, manico: { colore: '#1d2b5c' } }),
  P('lina', 'Lina', 'donna, caschetto nero, polo gialla', {
    corpo: { carnagione: 'media', forma: 'bassa', capelli: { taglio: 'caschetto', colore: '#16110d' } },
    abbigliamento: { maglia: maglia('polo', '#ffd23f', '#1d2b5c'), basso: { tipo: 'gonna', colore: '#1d2b5c' }, calze: { colore: '#ffffff' },
      scarpe: { suola: '#1d2b5c' }, testa: { tipo: 'nessuno' }, polsini: { tipo: 'sinistro', colore: '#1d2b5c' }, occhiali: { tipo: 'sportivi', colore: '#ff4f8b' } },
    racchetta: { telaio: 'bicolore', colore: '#ffd23f', accento: '#1d2b5c' }, manico: { colore: '#1d2b5c', tipo: 'overgrip' } }),
]);
export const ID_PERSONAGGI = Object.freeze(PERSONAGGI_GENERICI.map(p => p.id));
const PER_ID = new Map(PERSONAGGI_GENERICI.map(p => [p.id, p]));
export const PERSONAGGIO_BASE = 'leo';
export const personaggioNoto = id => typeof id === 'string' && PER_ID.has(id);
export const personaggioGenerico = id => PER_ID.get(id) || null;
export const nomePersonaggio = id => PER_ID.get(id)?.nome || '';
// colore che rappresenta il personaggio (linguetta del tabellone): la maglia; se è quasi bianca il colore del motivo o
// delle rifiniture. '' per chi non è un personaggio del generico.
const chiarezza = h => { const n = parseInt(h.slice(1), 16); return (0.299*(n >> 16) + 0.587*((n >> 8) & 255) + 0.114*(n & 255))/255; };
export function coloreLinguetta(id){
  const m = PER_ID.get(id)?.aspetto.abbigliamento.maglia;
  if (!m) return '';
  if (chiarezza(m.colore) < .85) return m.colore;
  return [m.coloreMotivo, m.rifiniture].find(c => chiarezza(c) < .85) || m.colore;
}

/* ---------- avversario e compagni: deterministici ---------- */
// L'avversario (CPU, o il Player 2 in due giocatori e nello schermo diviso) è il personaggio a metà elenco da quello
// scelto: sempre diverso, sempre lo stesso per la stessa scelta (niente caso: stessa partita, stessa coppia; le prove e le
// schermate sono ripetibili; nessun dato passa in rete). Nel doppio i compagni sono a un quarto e a tre quarti dell'elenco:
// quattro personaggi diversi.
const dopo = (id, passi) => { const n = ID_PERSONAGGI.length, i = Math.max(0, ID_PERSONAGGI.indexOf(id)); return ID_PERSONAGGI[(i + passi) % n]; };
export const rivaleDi = id => dopo(personaggioNoto(id) ? id : PERSONAGGIO_BASE, ID_PERSONAGGI.length >> 1);
export const compagnoDi = id => dopo(personaggioNoto(id) ? id : PERSONAGGIO_BASE, ID_PERSONAGGI.length >> 2);

/* ---------- memoria (solo il generico) ---------- */
// Con i cookie bloccati anche solo toccare globalThis.localStorage lancia un errore (revisione B81): la memoria si
// raggiunge e si legge dentro il try, e senza memoria vale il personaggio di base.
export const personaggiAccesi = (ed = edizione()) => ed?.personaggi?.generici === true;
const memoria = storage => (storage === undefined ? globalThis.localStorage : storage);
export function leggiPersonaggio({ storage, ed = edizione() } = {}){
  if (!personaggiAccesi(ed)) return null;          // fiera: non si legge niente
  try { const v = memoria(storage)?.getItem(PERSONAGGIO_KEY); return personaggioNoto(v) ? v : PERSONAGGIO_BASE; } catch { return PERSONAGGIO_BASE; }
}
export function salvaPersonaggio(id, { storage, ed = edizione() } = {}){
  if (!personaggiAccesi(ed)) return null;          // fiera: non si scrive niente
  const v = personaggioNoto(id) ? id : PERSONAGGIO_BASE;
  try { memoria(storage)?.setItem(PERSONAGGIO_KEY, v); } catch {}
  return v;
}

/* ---------- scelta in uso ---------- */
// Letta una volta sola, la prima volta che serve (a ogni fotogramma si legge solo la variabile)
let attuale = null;
export const getPersonaggio = () => attuale || (attuale = leggiPersonaggio() || PERSONAGGIO_BASE);
const ascolta = new Set();
export function onPersonaggio(fn){ ascolta.add(fn); return () => ascolta.delete(fn); }
export function setPersonaggio(id, { storage, save = true } = {}){
  if (!personaggiAccesi()) return null;
  const v = personaggioNoto(id) ? id : PERSONAGGIO_BASE, cambiato = v !== attuale;
  attuale = v;
  if (save) salvaPersonaggio(v, { storage });
  if (cambiato) for (const fn of ascolta) try { fn(v); } catch (err) { console.warn('[natpf-personaggi-generici]', err); }
  return v;
}
// Per le prove: dimentica la scelta in uso (alla prossima lettura si rilegge la memoria)
export function resetPersonaggio(){ attuale = null; avversario = undefined; cache.clear(); }

/* ---------- avversario scelto (B98.1) ---------- */
// Revisione del 03/12/2026 («modificando il mio personaggio cambiava anche quello della CPU»): l'avversario è una scelta
// sua, ricordata a parte. Senza una scelta vale la regola di sempre (rivaleDi). Solo il generico (personaggi accesi).
export const AVVERSARIO_KEY = 'supershot.avversario';
let avversario;
export function leggiAvversario({ storage, ed = edizione() } = {}){
  if (!personaggiAccesi(ed)) return null;
  try { const v = memoria(storage)?.getItem(AVVERSARIO_KEY); return personaggioNoto(v) ? v : null; } catch { return null; }
}
export const getAvversario = () => (avversario === undefined ? (avversario = leggiAvversario()) : avversario);
export function setAvversario(id, { storage, save = true } = {}){
  if (!personaggiAccesi() || !personaggioNoto(id)) return getAvversario();
  avversario = id;
  if (save) try { memoria(storage)?.setItem(AVVERSARIO_KEY, id); } catch {}
  for (const fn of ascolta) try { fn(getPersonaggio()); } catch (err) { console.warn('[natpf-personaggi-generici]', err); }
  return id;
}
// l'avversario in campo contro chi gioca: quello scelto se c'è ed è un altro, altrimenti quello di sempre
export const avversarioDi = (id, avv = getAvversario()) => (personaggioNoto(avv) && avv !== id ? avv : rivaleDi(id));

// Aspetto dei quattro attori in campo (chiavi dell'aspetto = id dei personaggi). Lo stesso oggetto per la stessa
// situazione: si chiede a ogni fotogramma (niente allocazioni). guest: sul computer di chi è stato invitato (sfida tra due
// computer) chi gioca lì sta dalla parte dell'avversario: il SUO personaggio va su quel lato.
const cache = new Map();
export function looksGenerici(scelto = getPersonaggio(), multiplayer = false, guest = false, avv = getAvversario()){
  const id = personaggioNoto(scelto) ? scelto : PERSONAGGIO_BASE, altro = avversarioDi(id, avv), k = multiplayer ? (guest ? 2 : 1) : 0, ck = `${id}|${altro}`;
  let righe = cache.get(ck);
  if (!righe) cache.set(ck, righe = []);
  let v = righe[k];
  if (!v){
    const mio = id;
    const [player, opponent] = guest && multiplayer ? [altro, mio] : [mio, altro];
    // compagni del doppio: quelli di sempre, o il primo libero dell'elenco se coincidono con uno dei due in campo
    const libero = (c, presi) => (presi.includes(c) ? ID_PERSONAGGI.find(x => !presi.includes(x)) : c);
    const playerPartner = libero(compagnoDi(player), [player, opponent]), opponentPartner = libero(compagnoDi(opponent), [player, opponent, playerPartner]);
    v = Object.freeze({ player, opponent, playerPartner, opponentPartner });
    righe[k] = v;
  }
  return v;
}
