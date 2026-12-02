// A · Diretta · percorso completo. Il menu è la grafica di una diretta di tennis; tutto il resto parla la stessa lingua:
// la scelta del personaggio come schede dei giocatori, «Pronti» come la grafica pre-partita, la partita con il tabellone
// da TV e i messaggi della regia, la fine come le statistiche di fine incontro, le altre voci come pagine dello stesso
// canale. Pezzi in d/a/: kit.js (tavolozza, logo, mattoni), stile.js (CSS), pagine.js, gioco.js, scena.js.
import { C, TESTO, DISPLAY, logo } from './a/kit.js';
import { css } from './a/stile.js';
import { pagine } from './a/pagine.js';
import { hud, messaggio, schermateGioco } from './a/gioco.js';
import { studio, schermate as scene, ricorda } from './a/scena.js';
import { personaggio } from '../dati.js';

const IN_CAMPO = ['pronti', 'partita', 'pausa', 'fine'];
// ogni schermata ricorda lo stato (serve alla scena di partita e fine)
const conS = f => (S, c) => { ricorda(S); return f(S, c); };
const schermate = Object.fromEntries(Object.entries({ ...pagine, ...schermateGioco }).map(([k, f]) => [k, conS(f)]));

export default {
  id: 'a', nome: 'Diretta',
  font: 'family=Sofia+Sans+Extra+Condensed:ital,wght@0,800;0,900;1,700;1,800;1,900&family=Sofia+Sans:wght@500;600;700;800',
  css, logo,
  colori: { palla: '#E2F43F', aura: C.corallo, anello: '#FFFFFF', anelloOk: C.lime },
  fondo: nome => `<div class="a-fondo${IN_CAMPO.includes(nome) ? ' arena' : ''}"></div>`,
  cursore: '<div class="a-cur"></div>',
  transizione: 'a-stacco',
  telefono: {
    bg: C.carta, ink: C.inch, pad: C.inch, padInk: '#fff', ind: '#fff', indInk: C.inch, acc: C.lime, accInk: C.inch, font: TESTO, r: '4px',
    titolo: `italic 900 34px/0.95 ${DISPLAY}`,
    logo: `<div style="width:96px">${logo('menu')}</div>`,
    icona: `<span style="display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:${C.lime}"><span style="width:20px;height:20px;border-radius:50%;background:${C.inch}"></span></span>`,
  },
  scena: { base: studio, schermate: scene },
  schermate,
  hud: (S, c) => { ricorda(S); return hud(S, c); },
  messaggio,
  // il colore del personaggio in anteprima passa nella sovrimpressione col nome
  alPersonaggio(S, { tv }){
    tv.querySelector('.a-terzo-p, .a-terzo-s')?.style.setProperty('--pc', personaggio(S.anteprima).colore);
  },
};
