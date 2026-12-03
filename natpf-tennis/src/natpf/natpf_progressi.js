// B97.11 · Sblocchi e SuperCoin (scelte dell'utente del 02/12/2026, docs/super-shot-ui/sblocchi.md):
// - personaggi con i traguardi: 6 liberi subito, gli altri 5 si sbloccano giocando, mai con le monete;
// - oggetti dello Spogliatoio con le SuperCoin, a prezzo fisso, scelti dal giocatore; la versione «base» di ogni parte è
//   sempre libera; due oggetti speciali arrivano solo con un traguardo;
// - niente premi giornalieri, scadenze, offerte, scatole a sorpresa o acquisti con soldi veri (regole PEGI dal 06/2026);
// - in due vale per tutti e due quello che è sbloccato su questo computer.
// Solo l'edizione generica (Super Shot «Stadio»): in fiera tutto resta libero come prima. Stato salvato sul computer
// (localStorage), niente rete. Le funzioni sono pure sullo stato S, così si provano senza pagina; leggi/salva lo caricano.
// I numeri (prezzi, traguardi, monete a partita) sono un primo bilanciamento: si rivedono con le partite vere.
import { AURA_SHOT_TESTI } from './natpf_edition.js';

export const MONETA = 'SuperCoin';
export const PROGRESSI_KEY = 'natpf-tennis.progressi';
export const PROGRESSI_VERSIONE = 1;

// personaggi liberi da subito (6 su 11, id di natpf_personaggi3d.PERSONAGGI_3D)
export const LIBERI = Object.freeze(['fulmine', 'aura', 'treccine', 'lavanda', 'blu', 'codini']);
// gli altri 5: il traguardo che li sblocca (chiave del conteggio e obiettivo)
export const TRAGUARDI_PERS = Object.freeze({
  ricciolo: Object.freeze({ testo: 'Finisci l’Allenamento Base', chiave: 'base', ob: 1 }),
  gamer: Object.freeze({ testo: 'Vinci 3 partite contro il computer', chiave: 'vittorie', ob: 3 }),
  skater: Object.freeze({ testo: 'Gioca una partita in due', chiave: 'inCompagnia', ob: 1 }),
  bicolore: Object.freeze({ testo: '25 colpi perfetti in tutto', chiave: 'perfetti', ob: 25 }),
  perline: Object.freeze({ testo: 'Vinci contro Esperto o Leggenda', chiave: 'forte', ob: 1 }),
});
// prezzi degli oggetti per parte (id di natpf_cosmetici.CATALOGO); un oggetto { speciale } si ha solo col traguardo
export const PREZZI = Object.freeze({
  racchetta: Object.freeze({ lampo: 180, corallo: 120, notte: 150, lime: 100,
    ghiaccio: Object.freeze({ speciale: `Fai 5 ${AURA_SHOT_TESTI.nome}`, chiave: 'aure', ob: 5 }) }),
  scarpe: Object.freeze({ bianche: 100, gialle: 120, rosa: 120, nere: 150, blu: 100 }),
  abiti: Object.freeze({ super: 200, rosa: 150, notte: 150, cielo: 120,
    bianco: Object.freeze({ speciale: 'Vinci una partita al meglio di 5', chiave: 'lunga', ob: 1 }) }),
});
// livelli del computer che contano come «forti» (natpf_super_shot.LIVELLI: Esperto, Leggenda)
export const LIVELLI_FORTI = Object.freeze(['pro', 'leggenda']);
const CONTI = Object.freeze({ base: 0, vittorie: 0, inCompagnia: 0, perfetti: 0, forte: 0, lunga: 0, aure: 0 });

export const nuovoStato = () => ({ v: PROGRESSI_VERSIONE, monete: 0, conti: { ...CONTI }, posseduti: { racchetta: [], scarpe: [], abiti: [] }, sbloccati: [] });
const num = x => (Number.isFinite(+x) && +x > 0 ? Math.floor(+x) : 0);
const lista = (x, ok) => (Array.isArray(x) ? [...new Set(x.filter(ok))] : []);
// stato letto da fuori (localStorage, prove): valori strani diventano quelli di partenza
export function validaStato(x){
  const S = nuovoStato();
  if (!x || typeof x !== 'object') return S;
  S.monete = num(x.monete);
  for (const k of Object.keys(CONTI)) S.conti[k] = num(x.conti?.[k]);
  for (const p of Object.keys(S.posseduti)) S.posseduti[p] = lista(x.posseduti?.[p], id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(PREZZI[p], id));
  S.sbloccati = lista(x.sbloccati, id => Object.prototype.hasOwnProperty.call(TRAGUARDI_PERS, id));
  return S;
}
export function leggi({ storage = globalThis.localStorage } = {}){
  try { const t = storage?.getItem?.(PROGRESSI_KEY); return validaStato(t ? JSON.parse(t) : null); } catch { return nuovoStato(); }
}
export function salva(S, { storage = globalThis.localStorage } = {}){
  try { storage?.setItem?.(PROGRESSI_KEY, JSON.stringify(validaStato(S))); return true; } catch { return false; }
}

// ── personaggi ──
export const liberoPers = (S, id) => LIBERI.includes(id) || !TRAGUARDI_PERS[id] || !!S?.sbloccati?.includes(id);
export function traguardoPers(S, id){
  const t = TRAGUARDI_PERS[id]; if (!t || liberoPers(S, id)) return null;
  const n = Math.min(t.ob, S?.conti?.[t.chiave] ?? 0);
  return { id, testo: t.testo, n, ob: t.ob, riga: `${t.testo} · ${n}/${t.ob}` };
}
// il traguardo più vicino tra quelli ancora chiusi (per la fine partita e il menu), o null
export function prossimoTraguardo(S){
  return Object.keys(TRAGUARDI_PERS).map(id => traguardoPers(S, id)).filter(Boolean).sort((a, b) => b.n / b.ob - a.n / a.ob)[0] || null;
}

// ── oggetti ── { stato: 'tuo' | 'compra' | 'speciale', prezzo, riga, basta }
export function statoOggetto(S, parte, id){
  if (id === 'base' || S?.posseduti?.[parte]?.includes(id)) return { stato: 'tuo' };
  const p = PREZZI[parte]?.[id];
  if (p == null) return { stato: 'tuo' };   // oggetto senza prezzo (nuovo nel catalogo): libero
  if (typeof p === 'object'){
    const n = Math.min(p.ob, S?.conti?.[p.chiave] ?? 0);
    return n >= p.ob ? { stato: 'tuo' } : { stato: 'speciale', riga: `${p.speciale} · ${n}/${p.ob}` };
  }
  return { stato: 'compra', prezzo: p, basta: (S?.monete ?? 0) >= p };
}
// acquisto con le SuperCoin: { ok, motivo }; cambia S solo se va a buon fine
export function compra(S, parte, id){
  const o = statoOggetto(S, parte, id);
  if (o.stato === 'tuo') return { ok: false, motivo: 'gia' };
  if (o.stato === 'speciale') return { ok: false, motivo: 'speciale' };
  if (!o.basta) return { ok: false, motivo: 'monete', mancano: o.prezzo - (S.monete | 0) };
  S.monete -= o.prezzo; (S.posseduti[parte] ||= []).push(id);
  return { ok: true, prezzo: o.prezzo };
}

// ── premi (sempre dopo un'attività finita, mai a tempo) ──
// partita: { modo: 'cpu' | 'split' | 'friend', vinta, perfetti, aure, livello, durata: '1' | '3' | '5' }
export function guadagnoPartita(u = {}){
  const base = u.modo === 'cpu' ? (u.vinta ? 40 : 20) : 30;
  return base + 2 * num(u.perfetti) + 10 * num(u.aure);
}
const MEDAGLIE = Object.freeze({ bronze: 10, silver: 20, gold: 30 });
export const guadagnoMinigioco = (r = {}) => 20 + (MEDAGLIE[r.medal] || 0);
export const guadagnoAllenamento = (a = {}) => (a.completed ? 30 : 0);
// applica un'attività finita: { monete, nuovi: [id personaggi sbloccati ora], prossimo }
export function registra(S, tipo, u = {}){
  const c = S.conti;
  let monete = 0;
  if (tipo === 'partita'){
    monete = guadagnoPartita(u);
    if (u.modo === 'cpu' && u.vinta){ c.vittorie++; if (LIVELLI_FORTI.includes(u.livello)) c.forte = 1; if (String(u.durata) === '5') c.lunga = 1; }
    if (u.modo === 'split' || u.modo === 'friend') c.inCompagnia = 1;
    c.perfetti += num(u.perfetti); c.aure += num(u.aure);
  } else if (tipo === 'minigioco') monete = guadagnoMinigioco(u);
  else if (tipo === 'allenamento'){
    monete = guadagnoAllenamento(u);
    if (u.completed && u.livello === 'base') c.base = 1;
  }
  S.monete += monete;
  const nuovi = [];
  for (const [id, t] of Object.entries(TRAGUARDI_PERS)) if (!S.sbloccati.includes(id) && (c[t.chiave] ?? 0) >= t.ob){ S.sbloccati.push(id); nuovi.push(id); }
  return { monete, nuovi, prossimo: prossimoTraguardo(S) };
}
