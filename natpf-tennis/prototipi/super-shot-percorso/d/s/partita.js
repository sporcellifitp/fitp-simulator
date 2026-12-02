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

// ---------- fine: J, rifatta (02/12 notte: «tante info sparse e poco comprensibili») ----------
// Una lettura sola, dall'alto in basso: esito → risultato → tre numeri della partita, tutti nella stessa forma (etichetta,
// valore, barra rispetto a un riferimento) → una frase sul premio → pulsanti. Il vincitore esulta a destra nello stadio.
const MONETA = 'Palline';
function fraseTraguardo(S, u){
  const nuovo = (u.nuovi || [])[0];
  if (nuovo) return { nuovo: true, id: nuovo, html: `Hai sbloccato <b>${esc(MAIUSC(pers(nuovo).nome))}</b>: lo trovi tra i personaggi` };
  const t = u.prossimo; if (!t) return null;
  const manca = t.ob - t.n, nome = `<b>${esc(MAIUSC(pers(t.id).nome))}</b>`;
  const testo = t.chiave === 'vittorie' ? `Ancora ${manca} ${manca === 1 ? 'vittoria' : 'vittorie'} per sbloccare ${nome}`
    : t.chiave === 'perfetti' ? `Ancora ${manca} colpi perfetti per sbloccare ${nome}`
    : `Per sbloccare ${nome}: ${esc(t.testo.charAt(0).toLowerCase() + t.testo.slice(1))}`;
  return { nuovo: false, id: t.id, html: testo, k: t.n/t.ob };
}
const TACHIMETRO = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 34 A17 17 0 1 1 41 34" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M24 31 L33 19" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="31" r="4" fill="currentColor"/></svg>';
const RECORD_OGGI = 121;   // record di oggi del prototipo (lo stesso del tabellone dello stadio)
// una riga: icona, etichetta (con una nota che spiega il numero), valore; sotto, se serve, una barra che vuol dire qualcosa
function riga(icona, etichetta, valore, unita, sotto = '', nota = ''){
  return `<div class="s-fr${sotto ? '' : ' senza'}"><span class="ic">${icona}</span><span class="et">${etichetta}${nota ? `<small>${nota}</small>` : ''}</span>
    <b>${valore}${unita ? `<small>${unita}</small>` : ''}</b>${sotto}</div>`;
}
const barra = k => `<span class="bar"><i style="width:${Math.round(Math.max(0, Math.min(1, k))*100)}%"></i></span>`;
export function fine(S){
  const u = S.ultima || {};
  if (u.modo === 'lezione') return null;   // la lezione resta quella di J
  const st = u.stats || {}, g = u.game || [0, 0], vinta = !!u.vinta;
  const io = pers(u.io || S.io), avv = pers(u.avversario || S.avversario);
  const durata = { 1: '1 game', 2: 'Al meglio di 3', 3: 'Al meglio di 5' }[S.durata] || '';
  const colpi = st.colpi || 0, perf = st.perfetti || 0, sup = st.super || 0;
  const tr = fraseTraguardo(S, u);
  return `<div class="j-ui s-fine2">
    <div class="j-pann s-fine-pann">
      <span class="j-et">Partita finita · ${durata}</span>
      <h1>${vinta ? 'Hai vinto!' : `Ha vinto ${esc(avv.nome)}`}</h1>
      <div class="s-ris">
        <span class="n${vinta ? ' v' : ''}" style="--c:${io.colore}">${esc(MAIUSC(io.nome))}</span>
        <span class="g">${g[0] ?? 0}<i>–</i>${g[1] ?? 0}</span>
        <span class="n dx${vinta ? '' : ' v'}" style="--c:${avv.colore}">${esc(MAIUSC(avv.nome))}</span>
      </div>
      <div class="s-frs">
        ${riga(TACHIMETRO, 'Colpo più veloce', st.kmh || 0, 'km/h', '', (st.kmh || 0) > RECORD_OGGI ? 'Nuovo record di oggi!' : `Record di oggi: ${RECORD_OGGI} km/h`)}
        ${riga(SPUNTA, 'Colpi perfetti', perf, `su ${colpi}`, barra(colpi ? perf/colpi : 0), 'Colpi presi al momento giusto')}
        ${riga(FULMINE, 'Power shot', sup, '', '', 'Colpi oltre la soglia della potenza')}
      </div>
    </div>
    <div class="j-striscia s-str-fine2">
      <div class="s-premio2">
        <div class="s-pal"><i class="s-pallina"></i><b>+${u.monete ?? 0}</b><span>${MONETA}</span></div>
        ${tr ? `<div class="s-tr${tr.nuovo ? ' nuovo' : ''}" style="--c:${pers(tr.id).colore}"><span class="tx">${tr.html}</span>${tr.nuovo ? '' : `<span class="bar"><i style="width:${Math.round(tr.k*100)}%"></i></span>`}</div>` : ''}
      </div>
      <nav class="j-fila dx">
        ${T('rivincita', 'Rivincita', `<span class="ic">${icp('gioca')}</span><span class="txt">Rivincita</span>`, 'j-tile j-gioca s-f-prim', 'data-primo')}
        ${T('vai:personaggio', 'Cambia personaggio', `<span class="ic">${ic('spogliatoio')}</span><span class="txt">Cambia<br>personaggio</span>`, 'j-tile grande s-f-sec largo')}
        ${T('menu', 'Menu', `<span class="ic">${FRECCIA('sx')}</span><span class="txt">Menu</span>`, 'j-tile grande s-f-sec')}
      </nav>
    </div>
  </div>`;
}
