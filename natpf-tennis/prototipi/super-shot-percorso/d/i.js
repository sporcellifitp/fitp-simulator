// I · Studio · percorso completo. Il tuo personaggio è il protagonista e il suo colore dà il tono a tutto: lo studio prende il
// suo colore (la scelta del personaggio è lo studio che cambia colore), Pronti mette i due personaggi con i due colori, la
// partita è un campo vero con il fuori e i dintorni del tuo colore, la fine torna nello studio del colore di chi ha vinto.
// Menu: quello approvato in super-shot-identita/d/i.js. Parti in d/i/: comune, fondo, scena, schermate, gioco, stile.
import { C, DISPLAY, TESTO, logo, studio, statoS, ricorda } from './i/comune.js';
import { css } from './i/stile.js';
import { fondo, alPersonaggio } from './i/fondo.js';
import { scena } from './i/scena.js';
import { schermate } from './i/schermate.js';
import { hud, messaggio } from './i/gioco.js';

export default {
  id: 'i', nome: 'Studio',
  font: 'family=Gabarito:wght@700;800;900&family=Onest:wght@500;600;700',
  css, logo, fondo,
  cursore: '<div class="i-cur"></div>',
  transizione: 'i-via',
  // 3D della partita: palla gialla, Aura shot del colore del tuo personaggio, anello bianco che diventa lime al momento giusto
  get colori(){ return { palla: '#E2F24A', aura: studio(statoS()?.io).c, anello: '#FFFFFF', anelloOk: C.lime }; },
  // telefono: struttura del prototipo C; fondo del colore del tuo personaggio, tappetino nero, Indietro bianco
  get telefono(){
    const c = studio(statoS()?.io).c;
    return { bg: c, ink: C.nero, pad: C.nero, padInk: C.bianco, ind: C.bianco, indInk: C.nero, acc: C.nero, accInk: C.lime, font: TESTO, r: '6px',
      titolo: `900 26px/1.05 ${DISPLAY}`, logo: `<div style="width:30px">${logo('simbolo')}</div>`,
      icona: `<span style="display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:${C.bianco};box-shadow:inset 0 0 0 5px ${C.nero}"><span style="width:22px;height:22px;border-radius:50%;background:${c}"></span></span>` };
  },
  scena, schermate, hud, messaggio,
  alPersonaggio,
  alFuoco(el, { sc, S }){ ricorda(S, sc); },
};
