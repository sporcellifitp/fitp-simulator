// I · Studio · in partita: HUD bianco e nero (tabellone in alto a sinistra con il colore di ciascun personaggio e l'Aura shot
// come ultima riga, Pausa in alto a destra, indicazione in alto al centro) e messaggi a blocchi pieni. Tutto sta nella fascia
// sopra il muro di fondo: il campo resta libero.
import { icona } from '../../icone.js';
import { studio, ricorda, bers, segnoPausa, corpo } from './comune.js';

export function hud(S){
  ricorda(S);
  const P = S.partita; if (!P) return '';
  const inPausa = S.schermata === 'pausa';
  const pausa = inPausa ? '' : bers('pausa', 'Pausa', `${segnoPausa()}<span>PAUSA</span>`, 'i-k i-hpausa');
  const sugg = P.suggerimento && !inPausa ? `<div class="i-hsugg">${icona('telefono', 'linea', { tratto: 3.5 })}<span>${P.suggerimento}</span></div>` : '';
  if (P.modo === 'lezione'){
    const l = P.lezione || { nome: '', obiettivo: 0 };
    return `<div class="i-hud">
      <div class="i-tab i-tab-lez"><div class="i-hr"><span class="i-hn">${l.nome.toUpperCase()}</span><span class="i-hp">${P.fatti} di ${l.obiettivo}</span></div>
        <div class="pip">${Array.from({ length: l.obiettivo }, (_, i) => `<i${i < P.fatti ? ' class="si"' : ''}></i>`).join('')}</div></div>
      ${sugg}${pausa}</div>`;
  }
  const ids = [S.io, S.avversario];
  const riga = i => `<div class="i-hr"><span class="i-hs">${P.servizio === i ? '<i></i>' : ''}</span><span class="i-hc" style="background:${studio(ids[i]).c}"></span>
    <span class="i-hn">${P.nomi[i]}</span><span class="i-hg">${P.game[i]}</span><span class="i-hp">${P.testoPunti[i]}</span></div>`;
  const a = Math.max(0, Math.min(100, P.aura || 0));
  const aura = `<div class="i-aura${P.auraPronto ? ' pronto' : ''}" style="--a:${studio(S.io).c}">
    <span class="l">${P.auraPronto ? 'AURA SHOT PRONTO' : 'AURA SHOT'}</span>
    <span class="bar"><i style="width:${P.auraPronto ? 100 : a}%"></i><b style="left:33.3%"></b><b style="left:66.6%"></b></span></div>`;
  return `<div class="i-hud">
    <div class="i-tab">${riga(0)}${riga(1)}${aura}</div>
    ${P.stato ? `<div class="i-hstato">${P.stato}</div>` : ''}
    ${sugg}${pausa}
  </div>`;
}

// Messaggi: durante lo scambio stanno nella fascia vuota sopra il muro di fondo (non coprono il campo né l'avversario);
// game e partita, a gioco fermo, al centro e grandi. perfetto (nero, testo lime come l'anello giusto) · aura (il tuo
// colore) · info (il tuo colore, piccolo) · punto (nero) · game (nero, lime, barra del tuo colore) · errore (bianco).
export function messaggio(testo, tipo){
  const centro = tipo === 'game';
  const px = centro ? corpo(testo, 1100, 150, 80) : corpo(testo, tipo === 'info' ? 520 : 470, tipo === 'info' ? 64 : 104, 48);
  return `<div class="i-msg m-${tipo}${centro ? ' centro' : ''}" style="font-size:${px}px"><span>${testo}</span></div>`;
}
