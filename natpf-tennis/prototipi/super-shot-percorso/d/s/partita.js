// Versione unica · partita, pausa e fine (scelte dell'utente del 02/12/2026, dopo il confronto delle varianti):
//  - partita: tabellone come A · Diretta (grafica da diretta TV), con colori e caratteri di J; niente Aura shot: in basso a
//    sinistra Potenza (dopo ogni colpo, tacca della soglia del super, POWER SHOT) ed Energia, come in NATPF Simulator
//    (natpf_power_hud.js), con le stesse dinamiche (partita.js, modo «potenza»)
//  - pausa: impaginazione di I · Studio (pannello pieno a destra, PAUSA gigante, voci in colonna) nei colori di J
//  - fine: J · Stadio, con le statistiche in grafica (tachimetro, anello dei perfetti, punti vinti, scambi punto per punto)
import { C, esc, T, icp, ic, FRECCIA, PAUSA, SPUNTA } from '../j/comuni.js';
import { ST, tabellone as tabStadio } from '../j/stadio.js';
import { SOGLIA_SUPER } from '../../partita.js';
import { personaggio as pers } from '../../dati.js';
import { premio } from './schermate.js';

const MAIUSC = s => String(s).toUpperCase();
const FULMINE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M27 4 L10 27 h12 l-3 17 L38 19 H25 Z" fill="currentColor"/></svg>';

// ---------- partita ----------
function score(S, P){
  const ids = [S.io, S.avversario];
  return `<div class="s-score">${[0, 1].map(i => `<div class="r${P.servizio === i ? ' srv' : ''}">
      <span class="sv"><i></i></span><i class="c" style="background:${pers(ids[i]).colore}"></i>
      <b>${esc(P.nomi[i])}</b><span class="g">${P.game[i]}</span><span class="p">${P.testoPunti[i]}</span></div>`).join('')}</div>`;
}
function scoreLezione(P){
  const l = P.lezione || { nome: '', obiettivo: 0 };
  return `<div class="s-score s-score-lez"><div class="r"><b>${esc(MAIUSC(l.nome))}</b>
    <span class="seg">${Array.from({ length: l.obiettivo }, (_, i) => `<i class="${i < P.fatti ? 'f' : ''}"></i>`).join('')}</span><span class="p">${P.fatti}/${l.obiettivo}</span></div></div>`;
}
function misuratori(P){
  const pot = P.potenza, e = Math.max(0, Math.min(1, P.energia ?? 1)), st = P.statoEnergia || 'ok';
  const potenza = `<div class="s-met s-met-pot${pot ? ' on' : ''}${pot?.super ? ' super' : ''}">
      <span class="l">${pot?.super ? `${FULMINE}<span>${pot.label}</span>` : esc(pot?.label || 'Potenza')}</span>
      <span class="bar"><i style="width:${Math.round((pot?.fill ?? 0)*100)}%"></i><b style="left:${Math.round(SOGLIA_SUPER*100)}%"></b></span></div>`;
  const energia = `<div class="s-met s-met-en" data-stato="${st}">
      <span class="l">${st === 'stanco' ? 'Stanco' : st === 'affaticato' ? 'Affaticato' : 'Energia'}</span>
      <span class="bar"><i style="width:${Math.round(e*100)}%"></i></span></div>`;
  return `<div class="s-metri">${potenza}${energia}</div>`;
}
export function hud(S){
  const P = S.partita; if (!P) return '';
  ST.S = S; tabStadio();
  const lez = P.modo === 'lezione', inPausa = S.schermata === 'pausa';
  return `<div class="s-hud">
    <div class="s-hud-sx">${lez ? scoreLezione(P) : score(S, P)}${P.stato ? `<div class="s-hud-stato">${esc(P.stato)}</div>` : ''}</div>
    ${inPausa ? '' : T('pausa', 'Pausa', `${PAUSA}<span>PAUSA</span>`, 's-hud-pausa')}
    ${lez ? '' : misuratori(P)}
    ${P.suggerimento && !inPausa ? `<div class="s-sugg"><span class="tab">${icp('gioca')}</span><span class="txt">${esc(P.suggerimento)}</span></div>` : ''}
  </div>`;
}
// messaggi come la sovrimpressione di A (linguetta + fascia), nei colori di J
export function messaggio(testo, tipo){
  const icona = tipo === 'aura' ? FULMINE : tipo === 'perfetto' ? SPUNTA : tipo === 'errore' ? FRECCIA('sx') : icp('pallina');
  return `<div class="s-msg s-msg-${tipo}"><span class="tab">${icona}</span><span class="txt">${esc(testo)}</span></div>`;
}

// ---------- pausa: impaginazione di Studio, colori di J ----------
export function pausa(S){
  const p = pers(S.io);
  const voci = S.conferma
    ? `<div class="s-conf"><b>Lasci la partita?</b><span>Il risultato non conta.</span></div>
       ${T('lascia-no', 'No, resto', `<span class="txt">NO, RESTO</span><span class="ic">${icp('gioca')}</span>`, 'j-prim s-p-prim', 'data-primo')}
       ${T('lascia-si', 'Sì, esci', `${FRECCIA('sx')}<span>SÌ, ESCI</span>`, 'j-btn s-p-voce')}`
    : `${T('riprendi', 'Riprendi', `<span class="txt">RIPRENDI</span><span class="ic">${icp('gioca')}</span>`, 'j-prim s-p-prim', 'data-primo')}
       ${T('vai:opzioni', 'Opzioni', `${ic('opzioni')}<span>OPZIONI</span>`, 'j-btn s-p-voce')}
       ${T('lascia', 'Lascia la partita', `${FRECCIA('sx')}<span>LASCIA LA PARTITA</span>`, 'j-btn s-p-voce')}`;
  return `<div class="j-ui s-pausa"><div class="s-velo"></div>
    <div class="s-pann-p" style="--c:${p.colore}"><div class="s-pn-nome">PAUSA</div><div class="s-pila">${voci}</div></div></div>`;
}

// ---------- fine: J, con le statistiche in grafica ----------
function tachimetro(kmh){
  const max = 180, k = Math.max(0, Math.min(1, kmh/max)), a = Math.PI*(1 - k), r = 62, cx = 80, cy = 78;
  const x = cx + r*Math.cos(a), y = cy - r*Math.sin(a), arco = `M${cx - r} ${cy} A${r} ${r} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`;
  return `<svg viewBox="0 0 160 92" class="s-graf" aria-hidden="true">
    <path d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="${C.grigio}" stroke-width="16" stroke-linecap="round"/>
    ${k > 0 ? `<path d="${arco}" fill="none" stroke="${C.aura}" stroke-width="16" stroke-linecap="round"/>` : ''}
    <line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${C.inch}" stroke-width="6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="9" fill="${C.inch}"/></svg>`;
}
function anello(parte, tot, col){
  const k = tot ? Math.min(1, parte/tot) : 0, r = 40, L = 2*Math.PI*r;
  return `<svg viewBox="0 0 100 100" class="s-graf s-anello" aria-hidden="true"><circle cx="50" cy="50" r="${r}" fill="none" stroke="${C.grigio}" stroke-width="14"/>
    <circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(L*k).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 50 50)"/></svg>`;
}
function statistiche(u){
  const st = u.stats || {}, colpi = st.colpi || 0, perf = st.perfetti || 0;
  const pt = [st.punti ?? 0, st.puntiAvv ?? 0], totPt = pt[0] + pt[1];
  const sc = (st.perScambio || []).slice(-14), maxSc = Math.max(1, ...sc, st.scambioMax || 0);
  const card = (graf, num, et) => `<div class="s-stat">${graf}<b>${num}</b><span class="j-et">${et}</span></div>`;
  return `<div class="j-pann s-stats">
    ${card(tachimetro(st.kmh || 0), `${st.kmh || 0}<small>km/h</small>`, 'Colpo più veloce')}
    ${card(`<div class="s-anello-box">${anello(perf, colpi, C.lime)}<span>${colpi ? Math.round(100*perf/colpi) : 0}%</span></div>`, `${perf}<small>di ${colpi}</small>`, 'Colpi perfetti')}
    ${card(`<div class="s-duo"><i style="flex:${pt[0] || 0.001};background:${pers(u.io).colore}"></i><i style="flex:${pt[1] || 0.001};background:${pers(u.avversario).colore}"></i></div>
      <div class="s-duo-n"><span>${pt[0]}</span><span>${pt[1]}</span></div>`, `${totPt ? Math.round(100*pt[0]/totPt) : 0}<small>%</small>`, 'Punti vinti')}
    ${card(`<div class="s-barre">${(sc.length ? sc : [0]).map(n => `<i class="${n === maxSc ? 'max' : ''}" style="height:${Math.max(6, Math.round(100*n/maxSc))}%"></i>`).join('')}</div>`, `${st.scambioMax || 0}<small>colpi</small>`, 'Scambio più lungo')}
    ${card(`<div class="s-fulmini">${Array.from({ length: Math.max(3, st.super || 0) }, (_, i) => `<span class="${i < (st.super || 0) ? 'on' : ''}">${FULMINE}</span>`).join('')}</div>`, `${st.super || 0}`, 'Power shot')}
  </div>`;
}
export function fine(S, c){
  const u = S.ultima || {};
  if (u.modo === 'lezione') return null;   // la lezione resta quella di J
  const nomi = u.nomi || [MAIUSC(pers(u.io).nome), MAIUSC(pers(u.avversario).nome)], g = u.game || [0, 0], vince = u.vinta ? 0 : 1;
  return `<div class="j-ui s-fine">
    <div class="j-pann j-esito s-esito"><h1>${u.vinta ? 'Hai vinto' : `Ha vinto ${esc(pers(u.avversario).nome)}`}</h1>
      <div class="j-mini-tab">${[0, 1].map(i => `<div class="riga${i === vince ? ' vince' : ''}"><i class="pl"></i><span class="nm">${esc(nomi[i])}</span><span class="gm">${g[i] ?? 0}</span></div>`).join('')}</div></div>
    ${statistiche(u)}
    <div class="j-striscia s-str-fine">
      ${premio(S)}
      <nav class="j-fila dx">
        ${T('rivincita', 'Rivincita', `<span class="ic">${icp('gioca')}</span><span class="txt">Rivincita</span>`, 'j-tile j-gioca j-p', 'data-primo')}
        ${T('vai:personaggio', 'Cambia personaggio', `<span class="ic">${ic('spogliatoio')}</span><span class="txt">Cambia<br>personaggio</span>`, 'j-tile grande j-p2 largo')}
        ${T('menu', 'Menu', `<span class="ic">${FRECCIA('sx')}</span><span class="txt">Menu</span>`, 'j-tile grande j-p2')}
      </nav>
    </div>
  </div>`;
}
