// Dati del percorso: presi dal gioco dove esistono (natpf-simulator, 01/12/2026), altrimenti esempi segnati come tali.
export const PERSONAGGI = [
  { id: 'aura', nome: 'Aura', colore: '#FF7A1F' },
  { id: 'fulmine', nome: 'Fulmine', colore: '#14B3E6' },
  { id: 'treccine', nome: 'Treccine', colore: '#F2B416' },
  { id: 'lavanda', nome: 'Lavanda', colore: '#8E5CF0' },
  { id: 'ricciolo', nome: 'Ricciolo', colore: '#E8452C' },
  { id: 'gamer', nome: 'Gamer', colore: '#D7263D' },
  { id: 'skater', nome: 'Skater', colore: '#3FBF7F' },
  { id: 'bicolore', nome: 'Bicolore', colore: '#5B7BE0' },
  { id: 'blu', nome: 'Blu', colore: '#2F6BFF' },
  { id: 'codini', nome: 'Codini', colore: '#FF5DA2' },
  { id: 'perline', nome: 'Perline', colore: '#14A89A' },
];
export const personaggio = id => PERSONAGGI.find(p => p.id === id) || PERSONAGGI[0];

// impostazioni della partita del gioco (livelli e durata come nel menu Campo base)
export const VELOCITA = ['Lenta', 'Media', 'Veloce'];
export const DURATE = [{ id: 1, nome: '1 game' }, { id: 2, nome: 'Al meglio di 3' }, { id: 3, nome: 'Al meglio di 5' }];   // id = game per vincere

// colpi dell'allenamento (natpf_training.js): una lezione alla volta
export const LEZIONI = ['Dritto', 'Rovescio', 'Servizio', 'Incrociato', 'Lungolinea', 'Volée', 'Pallonetto', 'Palla corta', 'Tagliato', 'Schiacciata', 'Colpo piatto']
  .map((nome, i) => ({ id: i, nome, obiettivo: i < 2 ? 3 : 2 }));

// minigiochi del gioco (natpf_arcade.js)
export const MINIGIOCHI = [
  { id: 'rush', nome: 'Target Rush', breve: 'Un minuto per abbattere più bersagli possibile.', dato: '60 secondi', icona: 'minigiochi' },
  { id: 'precision', nome: 'Precision', breve: 'Dieci palle, dieci zone del campo: più vicino al centro, più punti.', dato: '10 palle', icona: 'minigiochi' },
  { id: 'combo', nome: 'Combo Challenge', breve: 'Esegui in ordine le sequenze di colpi richieste.', dato: '90 secondi', icona: 'allenamento' },
  { id: 'survival', nome: 'Survival', breve: 'Tre vite contro un lanciapalle sempre più cattivo.', dato: '3 vite', icona: 'pallina' },
  { id: 'radar', nome: 'Radar del servizio', breve: 'Tre servizi: vale il più veloce dentro il campo.', dato: '3 servizi', icona: 'racchetta' },
];

// cosmetici dello Spogliatoio (natpf_cosmetici.js)
export const COSMETICI = {
  completo: [{ id: 'base', nome: 'Quello del personaggio' }, { id: 'super', nome: 'Super', colore: '#FFD23F' }, { id: 'rosa', nome: 'Fucsia', colore: '#FF5DA2' }, { id: 'notte', nome: 'Notte', colore: '#1D1D1D' }, { id: 'cielo', nome: 'Cielo', colore: '#7EC8FF' }, { id: 'bianco', nome: 'Tutto bianco', colore: '#F5F6F2' }],
  racchetta: [{ id: 'base', nome: 'Quella del personaggio' }, { id: 'lampo', nome: 'Lampo', colore: '#FFD23F' }, { id: 'corallo', nome: 'Corallo', colore: '#FF5DA2' }, { id: 'notte', nome: 'Notte', colore: '#151515' }, { id: 'ghiaccio', nome: 'Ghiaccio', colore: '#E9F3FF' }, { id: 'lime', nome: 'Lime', colore: '#7CE34A' }],
  scarpe: [{ id: 'base', nome: 'Quelle del personaggio' }, { id: 'bianche', nome: 'Bianche', colore: '#FBFBF9' }, { id: 'gialle', nome: 'Gialle', colore: '#FFD23F' }, { id: 'rosa', nome: 'Rosa', colore: '#FF5DA2' }, { id: 'nere', nome: 'Nere', colore: '#1B1B1B' }, { id: 'blu', nome: 'Blu', colore: '#3D7BFF' }],
};
export const CATEGORIE = [{ id: 'completo', nome: 'Completo' }, { id: 'racchetta', nome: 'Racchetta' }, { id: 'scarpe', nome: 'Scarpe' }];

// classifiche: dati di esempio (nel gioco ci sono le classifiche di oggi; i nomi qui sono inventati per il prototipo)
export const CLASSIFICA = {
  oggi: [
    { nome: 'MARTA', pers: 'aura', kmh: 142, scambio: 23 }, { nome: 'LEO', pers: 'fulmine', kmh: 138, scambio: 19 },
    { nome: 'GIULIA', pers: 'lavanda', kmh: 131, scambio: 27 }, { nome: 'TU', pers: null, kmh: 121, scambio: 14, tu: true },
    { nome: 'OMAR', pers: 'treccine', kmh: 117, scambio: 12 }, { nome: 'SARA', pers: 'codini', kmh: 109, scambio: 15 },
  ],
  settimana: [
    { nome: 'PIETRO', pers: 'skater', kmh: 151, scambio: 31 }, { nome: 'MARTA', pers: 'aura', kmh: 148, scambio: 26 },
    { nome: 'ANNA', pers: 'perline', kmh: 144, scambio: 22 }, { nome: 'LEO', pers: 'fulmine', kmh: 140, scambio: 29 },
    { nome: 'TU', pers: null, kmh: 121, scambio: 14, tu: true }, { nome: 'OMAR', pers: 'treccine', kmh: 119, scambio: 18 },
  ],
};

// stato iniziale condiviso da motore, partita e direzioni
export function statoIniziale(){
  return {
    schermata: 'avvio', storia: [], telefono: 'spento', senzaTelefono: false,
    modo: 'cpu', io: 'aura', avversario: 'blu', anteprima: 'aura',
    velocita: 'Media', durata: 2, p2: 'spento', amico: 'attesa', codice: 'K4R7', link: 'supershot.gg/s/K4R7',
    lezioniFatte: 2, lezione: 2, minigioco: 'rush', categoria: 'racchetta', cosmetici: { completo: 'base', racchetta: 'base', scarpe: 'base' },
    tabClassifica: 'oggi',
    opzioni: { musica: 70, effetti: 80, sottotitoli: false, grafica: 'Media', movimento: false },
    partita: null, conferma: false, ultima: { vinta: true, io: 'aura', avversario: 'blu', game: [2, 1] },
  };
}
