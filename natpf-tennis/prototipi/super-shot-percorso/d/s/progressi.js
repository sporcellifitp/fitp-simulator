// Versione unica · progressi: sblocchi di personaggi e oggetti, monete, livelli dell'Allenamento.
// Scelta dell'utente del 02/12/2026 (docs/super-shot-ui/sblocchi.md): personaggi con i traguardi (6 subito, 5 da
// sbloccare giocando, mai con le monete), oggetti con le monete a prezzo fisso scelti dal giocatore, 2-3 oggetti speciali
// solo con un traguardo. Niente premi giornalieri, scadenze, offerte, scatole a sorpresa o acquisti veri.
// Nel prototipo i numeri sono di esempio (da bilanciare con le partite vere) e lo stato parte «dopo qualche partita».

export const MONETA = 'Palline';   // nome provvisorio della moneta (da scegliere con l'utente)

// personaggi liberi da subito (6 su 11)
export const LIBERI = ['aura', 'fulmine', 'treccine', 'lavanda', 'blu', 'codini'];
// gli altri 5: traguardo, conteggio attuale (esempio) e obiettivo
export const TRAGUARDI_PERS = {
  ricciolo: { testo: "Finisci l'Allenamento Base", chiave: 'base', ob: 1 },
  gamer: { testo: 'Vinci 3 partite contro il computer', chiave: 'vittorie', ob: 3 },
  skater: { testo: 'Gioca una partita in due o online', chiave: 'inCompagnia', ob: 1 },
  bicolore: { testo: '25 colpi perfetti in tutto', chiave: 'perfetti', ob: 25 },
  perline: { testo: 'Vinci al meglio di 3 a velocità Veloce', chiave: 'veloce3', ob: 1 },
};

// prezzi degli oggetti (la versione «base» di ogni categoria è sempre libera); speciale = solo con un traguardo
export const PREZZI = {
  completo: { super: 200, rosa: 150, notte: 150, cielo: 120, bianco: { speciale: 'Vinci al meglio di 5 a Veloce', chiave: 'veloce5', ob: 1 } },
  racchetta: { lampo: 180, corallo: 120, notte: 150, ghiaccio: { speciale: 'Fai 5 Aura shot', chiave: 'aure', ob: 5 }, lime: 100 },
  scarpe: { bianche: 100, gialle: 120, rosa: 120, nere: 150, blu: 100 },
};

// livelli dell'Allenamento (richiesta dell'utente: Base, Medio, Avanzato al posto della lista delle 11 lezioni)
// i numeri sono gli indici di DATI.LEZIONI (Dritto, Rovescio, Servizio, Incrociato, Lungolinea, Volée, Pallonetto,
// Palla corta, Tagliato, Schiacciata, Colpo piatto)
export const LIVELLI = [
  { id: 'base', nome: 'Base', breve: 'I colpi per giocare subito', lezioni: [0, 1, 2] },
  { id: 'medio', nome: 'Medio', breve: 'Dirigere la palla e venire a rete', lezioni: [3, 4, 5, 6] },
  { id: 'avanzato', nome: 'Avanzato', breve: 'Effetti e colpi da campione', lezioni: [7, 8, 9, 10] },
];
export const livelloDi = i => LIVELLI.find(l => l.lezioni.includes(i)) || LIVELLI[0];

// stato di partenza del prototipo: qualche partita già giocata, per vedere lucchetti, barre e acquisti
export function statoProgressi(S){
  S.monete = 340;
  S.conti = { base: 0, vittorie: 1, inCompagnia: 0, perfetti: 14, veloce3: 0, veloce5: 0, aure: 2 };
  S.posseduti = { completo: ['base', 'cielo'], racchetta: ['base'], scarpe: ['base', 'bianche'] };
  S.salvato = { io: S.io, cosmetici: { ...S.cosmetici } };
  S.lezioniFatte = 2;   // Dritto e Rovescio fatti: manca il Servizio per finire il Base
  S.livello = 'base'; S.lezione = 2;
  S.sfidaModo = 'stesso';
  S.sbloccatiOra = [];
}

export const libero = (S, id) => LIBERI.includes(id) || !!S.sbloccati?.includes(id);
export function traguardo(S, id){
  const t = TRAGUARDI_PERS[id]; if (!t) return null;
  const n = Math.min(t.ob, S.conti?.[t.chiave] ?? 0);
  return { ...t, n, testoN: `${t.testo} · ${n}/${t.ob}` };
}
// oggetto: { stato: 'tuo' | 'compra' | 'speciale', prezzo, testo }
export function oggetto(S, cat, id){
  if (id === 'base' || S.posseduti?.[cat]?.includes(id)) return { stato: 'tuo' };
  const p = PREZZI[cat]?.[id];
  if (p && typeof p === 'object'){ const n = Math.min(p.ob, S.conti?.[p.chiave] ?? 0); return { stato: 'speciale', testo: `${p.speciale} · ${n}/${p.ob}` }; }
  return { stato: 'compra', prezzo: p ?? 100 };
}

// dopo una partita (nel prototipo): monete e conti salgono, i traguardi raggiunti sbloccano i personaggi
export function dopoPartita(S, u){
  if (!u) return;
  const st = u.stats || {};
  const lez = u.modo === 'lezione';
  const guadagno = lez ? (u.vinta ? 30 : 10) : (u.vinta ? 40 : 20) + 2*(st.perfetti || 0) + 10*(st.aure || 0);
  S.monete = (S.monete || 0) + guadagno; u.monete = guadagno;
  const c = S.conti;
  if (lez){ if (u.vinta && livelloDi(S.lezione).id === 'base' && S.lezione === 2) c.base = 1; }
  else {
    if (u.vinta && S.modo === 'cpu') c.vittorie++;
    if (S.modo === 'indue' || S.modo === 'sfida') c.inCompagnia = 1;
    if (u.vinta && S.velocita === 'Veloce' && S.durata >= 2) c.veloce3 = 1;
    if (u.vinta && S.velocita === 'Veloce' && S.durata >= 3) c.veloce5 = 1;
  }
  c.perfetti += st.perfetti || 0; c.aure += st.aure || 0;
  S.sbloccati = S.sbloccati || [];
  u.nuovi = [];
  for (const [id, t] of Object.entries(TRAGUARDI_PERS)) if (!S.sbloccati.includes(id) && (c[t.chiave] ?? 0) >= t.ob){ S.sbloccati.push(id); u.nuovi.push(id); }
  // prossimo traguardo da mostrare nella fine partita
  u.prossimo = Object.keys(TRAGUARDI_PERS).filter(id => !libero(S, id)).map(id => ({ id, ...traguardo(S, id) })).sort((a, b) => b.n/b.ob - a.n/a.ob)[0] || null;
}
