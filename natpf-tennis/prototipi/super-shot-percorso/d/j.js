// J · Stadio · percorso completo. Tutto succede dentro lo stesso stadio luminoso della direzione approvata
// (../../super-shot-identita/d/j.js): ogni schermata è un'inquadratura diversa del luogo (campo, tribune, panchina,
// tabellone) e l'interfaccia resta una striscia o pannelli bianchi da console. La partita si gioca nello stesso stadio;
// il tabellone dell'HUD ha la forma di quello dello stadio, che intanto mostra il punteggio.
// File: j/comuni.js (colori, emblema, bersagli), j/stadio.js (scena, viste, tabellone), j/schermate.js (schermate,
// HUD, messaggi), j/stile.js (CSS).
import { C, DISPLAY, TESTO, logo } from './j/comuni.js';
import { css } from './j/stile.js';
import { schermate, hud, messaggio, alFuoco, alPersonaggio } from './j/schermate.js';
import { base, schermate as inquadrature, aggiorna } from './j/stadio.js';

const MIRINO = `<svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#fff" stroke="${C.inch}" stroke-width="7"/><circle cx="32" cy="32" r="8" fill="${C.lime}"/></svg>`;

export default {
  id: 'j', nome: 'Stadio',
  font: 'family=Khand:wght@500;600;700&family=Figtree:wght@500;600;700;800',
  css, logo,
  colori: { palla: '#E4F53C', aura: C.aura, anello: '#FFFFFF', anelloOk: C.lime },
  // il fondo è il cielo dietro il canvas; la funzione serve anche a dire alla scena in che schermata siamo
  fondo: (nome, S) => { aggiorna(nome, S); return '<div class="j-cielo"></div>'; },
  cursore: '<div class="j-cur"></div>',
  transizione: 'j-passa',
  telefono: { bg: '#FFFFFF', ink: C.inch, pad: C.campo, padInk: '#FFFFFF', ind: C.inch, indInk: '#FFFFFF', acc: C.lime, accInk: C.inch, font: TESTO, r: '8px',
    titolo: `700 38px/0.92 ${DISPLAY}`, logo: `<div style="width:46px">${logo('segno')}</div>`, icona: MIRINO },
  scena: { base, schermate: inquadrature },
  schermate, hud, messaggio, alFuoco, alPersonaggio,
};
