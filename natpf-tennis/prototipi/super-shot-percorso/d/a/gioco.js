// A · Diretta · in campo: tabellone da TV (pallino del servizio, game, punti), Aura shot, messaggi della regia, pausa
// come la grafica del cambio di campo, fine partita come le statistiche di fine incontro.
import { esc, ic, icp, SEGNI, T, barra, via, titolo, pagina } from './kit.js';

const pt = (cls = '') => `<span class="a-pt ${cls}"></span>`;

// tabellone: due righe (pallino, nome, game, punti); `grande` per la pausa
function tabellone(P, grande = false){
  const righe = [0, 1].map(i => `<div class="r"><span class="srv">${P.servizio === i ? '<i></i>' : ''}</span><b>${esc(P.nomi[i])}</b><i class="g">${P.game[i]}</i><i class="p">${esc(P.testoPunti[i])}</i></div>`).join('');
  return `<div class="a-score${grande ? ' grande' : ''}">${righe}</div>`;
}
function tabelloneLezione(P){
  const L = P.lezione || { nome: '', obiettivo: 1 };
  const seg = Array.from({ length: L.obiettivo }, (_, i) => `<i class="${i < P.fatti ? 'f' : ''}"></i>`).join('');
  return `<div class="a-score a-score-lez"><div class="r"><span class="srv">${ic('allenamento')}</span><b>${esc(L.nome)}</b><span class="seg">${seg}</span></div></div>`;
}

export function hud(S){
  const P = S.partita; if (!P) return '';
  const lez = P.modo === 'lezione';
  const aura = lez ? '' : P.auraPronto
    ? `<div class="a-aura pronto"><span class="ic">${icp('pallina')}</span><b>Aura shot pronto</b></div>`
    : `<div class="a-aura"><b>Aura shot</b><span class="seg">${Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.round(P.aura/10) ? 'f' : ''}"></i>`).join('')}</span></div>`;
  return `<div class="a-hud">
    <div class="a-hud-sx">${lez ? tabelloneLezione(P) : tabellone(P)}${P.stato ? `<div class="a-hud-stato">${esc(P.stato)}</div>` : ''}${aura}</div>
    ${T('pausa', 'Pausa', `${SEGNI.pausa}<span>Pausa</span>`, 'a-hud-pausa', 'data-primo')}
    ${P.suggerimento ? `<div class="a-sugg"><span class="tab">${icp('pallina')}</span><span class="txt">${esc(P.suggerimento)}</span></div>` : ''}
  </div>`;
}

// messaggi della regia: una sovrimpressione che entra a tendina sopra il campo
export function messaggio(testo, tipo){
  const t = esc(testo);
  const corpo = {
    perfetto: `<span class="tab">${SEGNI.fatto}</span><span class="txt">${t}</span>`,
    aura: `<span class="tab">${icp('pallina')}</span><span class="txt">${t}</span>`,
    info: `<span class="tab">${icp('pallina')}</span><span class="txt">${t}</span>`,
    punto: `<span class="tab">${pt('lime')}</span><span class="txt">${t}</span>`,
    game: `<span class="tab">${icp('trofeo')}</span><span class="txt">${t}</span>`,
    errore: `<span class="tab">${SEGNI.x}</span><span class="txt">${t}</span>`,
  }[tipo] || `<span class="txt">${t}</span>`;
  return `<div class="a-msg a-msg-${tipo || 'info'}">${corpo}</div>`;
}

// pausa: la grafica del cambio di campo, con il punteggio grande
function pausa(S){
  const P = S.partita;
  const score = P ? (P.modo === 'lezione' ? tabelloneLezione(P) : tabellone(P, true)) : '';
  const scelte = S.conferma
    ? `<div class="a-domanda"><b>Lasci la partita?</b><span>Il risultato non conta.</span></div>
       ${via('lascia-no', 'No, resto', 'No, resto', 'data-primo', SEGNI.sx)}
       ${barra('lascia-si', 'Sì, esci', 'Sì, esci', SEGNI.x, 'a-chiara')}`
    : `${via('riprendi', 'Riprendi', 'Riprendi', 'data-primo')}
       ${barra('vai:opzioni', 'Opzioni', 'Opzioni', ic('opzioni'), 'a-chiara')}
       ${barra('lascia', 'Lascia la partita', 'Lascia la partita', SEGNI.x, 'a-chiara')}`;
  return `<div class="a-pg a-pg-pausa"><div class="a-velo"></div>
    ${titolo('Pausa', SEGNI.pausa, 'chiaro')}
    <div class="a-pausa-score">${score}</div>
    <div class="a-pausa-voci">${scelte}</div>
  </div>`;
}

// fine: le statistiche di fine incontro (solo le tue: niente colonne contrapposte)
function fine(S, c){
  const u = S.ultima || {}, st = u.stats || {};
  if (u.modo === 'lezione'){
    const L = u.lezione || { nome: '', obiettivo: 1 };
    const seg = Array.from({ length: L.obiettivo }, (_, i) => `<i class="${i < u.fatti ? 'f' : ''}"></i>`).join('');
    return pagina('fine', `
      <div class="a-tab a-fine-lez"><div class="h">Allenamento</div>
        <div class="a-stat"><span class="k">${esc(L.nome)}</span><b>${u.fatti ?? 0} <small>di ${L.obiettivo}</small></b></div>
        <div class="a-seg-lez">${seg}</div></div>
      <div class="a-fine-voci">
        ${via('avanti-lezione', 'Lezione successiva', 'Lezione successiva', 'data-primo', SEGNI.dx)}
        <div class="a-coppia">${barra('rivincita', 'Ripeti', 'Ripeti', ic('allenamento'), 'a-media')}${barra('menu', 'Menu', 'Menu', SEGNI.menu, 'a-media')}</div>
      </div>`,
    { tit: titolo(u.vinta ? 'Lezione completata' : 'Riprova la lezione', u.vinta ? SEGNI.fatto : ic('allenamento'), u.vinta ? 'vinto' : ''), ind: false });
  }
  const nomi = u.nomi || [c.personaggio(u.io || S.io).nome.toUpperCase(), c.personaggio(u.avversario || S.avversario).nome.toUpperCase()];
  const v = u.vinta ? 0 : 1, g = u.game || [0, 0];
  const score = `<div class="a-score a-score-fine"><div class="h">Partita</div>${[0, 1].map(i => `<div class="r${i === v ? ' vince' : ''}"><span class="srv">${i === v ? icp('trofeo') : ''}</span><b>${esc(nomi[i])}</b><i class="g">${g[i]}</i></div>`).join('')}</div>`;
  const stat = (k, val, unita = '') => `<div class="a-stat"><span class="k">${k}</span><b>${val}${unita ? ` <small>${unita}</small>` : ''}</b></div>`;
  return pagina('fine', `
    ${score}
    <div class="a-tab a-stats">${stat('Colpi perfetti', st.perfetti ?? 0)}${stat('Colpo più veloce', st.kmh ?? 0, 'km/h')}${stat('Scambio più lungo', st.scambioMax ?? 0)}</div>
    <div class="a-fine-voci">
      ${via('rivincita', 'Rivincita', 'Rivincita', 'data-primo')}
      <div class="a-coppia">${barra('vai:personaggio', 'Cambia personaggio', 'Cambia personaggio', ic('spogliatoio'), 'a-media')}${barra('menu', 'Menu', 'Menu', SEGNI.menu, 'a-media')}</div>
    </div>`,
  { tit: titolo(u.vinta ? 'Hai vinto' : `Ha vinto ${esc(c.personaggio(u.avversario || S.avversario).nome)}`, u.vinta ? icp('trofeo') : ic('classifiche'), u.vinta ? 'vinto' : ''), ind: false });
}

export const schermateGioco = { pausa, fine };
