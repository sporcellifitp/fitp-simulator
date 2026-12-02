// J · Stadio · le 15 schermate, l'HUD e i messaggi. Tutto succede dentro lo stadio: la camera cambia inquadratura,
// l'interfaccia resta bianca da console. Due forme sole: la striscia in basso (scelte: menu, avvio, personaggio, pronti,
// in due, minigiochi, pausa, fine) e i pannelli bianchi accanto alla scena (contenuti: collega, sfida, allenamento,
// spogliatoio, classifiche, opzioni). Il lime sta solo sull'azione principale e sotto la voce a fuoco.
// Testi: solo quelli del contratto (LEGGIMI.md) e di base.js. Azioni e dati: come base.js.
import { C, logo, ic, icp, esc, T, testa, indietro, stato, SPUNTA, FRECCIA, PAUSA } from './comuni.js';
import { QR } from '../../base.js';
import { ST, POSE_MENU, VISTE, mira, tabellone } from './stadio.js';
import { personaggio as pers } from '../../dati.js';

const MAIUSC = s => String(s).toUpperCase();

// ---------- menu: quello della direzione approvata, con le azioni del percorso ----------
const tile = (act, voce, testo, cls, icon) => T(act, voce, `<span class="ic">${ic(icon)}</span><span class="txt">${testo}</span>`, `j-tile ${cls}`);
function menu(S){
  return `<div class="j-ui j-menu">
    <div class="j-logo">${logo('menu')}</div>
    <div class="j-alto">${stato(S)}${T('vai:opzioni', 'Opzioni', `${ic('opzioni')}<span>OPZIONI</span>`, 'j-opz')}</div>
    <div class="j-info via" aria-live="polite"><span class="v"></span><span class="d"></span></div>
    <div class="j-striscia"><nav class="j-fila">
      ${T('gioca', 'Gioca', `<span class="ic">${icp('gioca')}</span><span class="txt">GIOCA</span><span class="sub">Contro il computer</span>`, 'j-tile j-gioca', 'data-primo')}
      ${tile('modo:indue', 'In due qui', 'IN DUE<br>QUI', 'grande', 'indue')}
      ${tile('modo:sfida', 'Sfida un amico', 'SFIDA UN<br>AMICO', 'grande', 'sfida')}
      <div class="j-quattro">
        ${tile('vai:allenamento', 'Allenamento', 'ALLENAMENTO', 'pic', 'allenamento')}
        ${tile('vai:minigiochi', 'Minigiochi', 'MINIGIOCHI', 'pic', 'minigiochi')}
        ${tile('vai:spogliatoio', 'Spogliatoio', 'SPOGLIATOIO', 'pic', 'spogliatoio')}
        ${tile('vai:classifiche', 'Classifiche', 'CLASSIFICHE', 'pic', 'classifiche')}
      </div>
    </nav></div>
  </div>`;
}
// testo di contesto per la voce a fuoco (solo i dati ammessi dalla direzione approvata)
const info = (v, S, c) => ({ 'Sfida un amico': 'Hai un codice? Entra nella sfida', 'Minigiochi': 'Bersagli · Precisione · Combo',
  'Spogliatoio': `Il tuo personaggio · ${MAIUSC(c.personaggio(S.io).nome)}`, 'Classifiche': 'Record di oggi · 121 km/h' })[v];

// ---------- avvio ----------
const avvio = () => `<div class="j-ui j-avvio">
  <div class="j-emblema">${logo('menu')}</div>
  <div class="j-striscia j-str-avvio">
    ${T('avvia', 'Tocca o premi Invio per iniziare', `<span class="ic">${icp('gioca')}</span><span class="txt">Tocca o premi Invio per iniziare</span>`, 'j-prim j-avvia', 'data-primo')}
  </div>
</div>`;

// ---------- collega il telefono ----------
function collega(S){
  const fase = { spento: 0, scan: 1, attiva: 2, pronto: 3 }[S.telefono] ?? 0;
  const passi = ['Inquadra il QR con il telefono', 'Tocca «Attiva»', 'Punta la TV e tocca'];
  return `<div class="j-ui">${testa('Collega il telefono')}
    <div class="j-pann j-collega">
      <div class="j-qr">${QR()}</div>
      <ol class="j-passi">${passi.map((p, i) => `<li class="${i < fase ? 'fatto' : i === fase ? 'ora' : ''}"><span class="n">${i < fase ? SPUNTA : i + 1}</span><span class="tx">${p}</span></li>`).join('')}</ol>
      <div class="j-indirizzo"><span class="url">supershot.gg/tv</span><span class="j-et">codice</span><span class="j-codice">${esc(S.codice)}</span></div>
      ${T('senza-telefono', 'Senza telefono', `${ic('telefono')}<span>Senza telefono</span>`, 'j-btn j-senza', 'data-primo')}
    </div>
  </div>`;
}

// ---------- scelta del personaggio: il personaggio in campo, i riquadri nella striscia ----------
function personaggio(S, c){
  const p = c.personaggio(S.anteprima);
  return `<div class="j-ui j-scelta" style="--j-pers:${p.colore}">${testa('Scegli il personaggio')}${indietro()}
    <div class="j-cartellino"><i class="col"></i><b data-nome-anteprima>${esc(p.nome)}</b></div>
    <div class="j-striscia j-str-pers"><div class="j-griglia-pers">
      ${c.DATI.PERSONAGGI.map(x => T(`scegli:${x.id}`, x.nome, `<i class="col" style="background:${x.colore}"></i><span>${esc(x.nome)}</span>`, 'j-btn j-pers', `data-anteprima="${x.id}" ${x.id === S.anteprima ? 'data-primo' : ''}`)).join('')}
    </div></div>
  </div>`;
}

// ---------- pronti: le due targhe sopra la striscia, impostazioni e SI GIOCA nella striscia ----------
function pronti(S, c){
  const io = c.personaggio(S.io), av = c.personaggio(S.avversario);
  const chi = S.modo === 'indue' ? 'Giocatore 2' : S.modo === 'sfida' ? 'Amico' : 'Computer';
  return `<div class="j-ui">${testa('Pronti a giocare')}
    <div class="j-alto j-alto-ind">${stato(S, 'Telefono pronto')}${indietro()}</div>
    <div class="j-targa j-targa-io" style="--c:${io.colore}"><span class="j-et">Tu</span><b>${esc(io.nome)}</b></div>
    <div class="j-targa j-targa-avv" style="--c:${av.colore}"><span class="j-et">Avversario · ${chi}</span>
      <div class="riga">${T('avversario:prec', '‹', FRECCIA('sx'), 'j-btn j-quadro')}<b>${esc(av.nome)}</b>${T('avversario:succ', '›', FRECCIA('dx'), 'j-btn j-quadro')}</div></div>
    <div class="j-striscia j-str-pronti">
      <div class="j-imp">
        <div class="gr"><span class="j-et">Velocità</span>${c.DATI.VELOCITA.map(v => T(`velocita:${v}`, v, `<span>${v}</span>`, `j-btn j-op${S.velocita === v ? ' on' : ''}`)).join('')}</div>
        <div class="gr"><span class="j-et">Durata</span>${c.DATI.DURATE.map(d => T(`durata:${d.id}`, d.nome, `<span>${d.nome}</span>`, `j-btn j-op${S.durata === d.id ? ' on' : ''}`)).join('')}</div>
      </div>
      ${T('inizia', 'SI GIOCA', `<span class="ic">${icp('gioca')}</span><span class="txt">SI GIOCA</span>`, 'j-tile j-gioca j-inizia', 'data-primo')}
    </div>
  </div>`;
}

// ---------- in due qui: due posti nella striscia, i due personaggi in campo sopra ----------
function indue(S){
  const ok = S.p2 === 'pronto';
  const collegato = '<span class="st"><span class="pt"></span>Telefono collegato</span>';
  return `<div class="j-ui">${testa('In due qui')}${indietro()}
    <div class="j-striscia j-str-indue"><div class="j-posti">
      <div class="j-posto"><span class="num">1</span><h2>Giocatore 1</h2>${collegato}</div>
      <div class="j-posto${ok ? '' : ' attesa'}"><span class="num">2</span><h2>Giocatore 2</h2>
        ${ok ? collegato : `<span class="st attesa">Inquadra il secondo QR</span><div class="j-qr piccolo">${QR()}</div>`}</div>
      <div class="j-azione">${ok
        ? T('vai:personaggio', 'Avanti', `<span class="ic">${icp('gioca')}</span><span class="txt">AVANTI</span>`, 'j-tile j-gioca j-avanti', 'data-primo')
        : T('p2', 'Simula: secondo telefono', `${ic('telefono')}<span>Simula: secondo telefono</span>`, 'j-btn j-simula', 'data-primo')}</div>
    </div></div>
  </div>`;
}

// ---------- sfida un amico: pannello con link e codice; il codice è anche sul tabellone dello stadio ----------
function sfida(S){
  const ok = S.amico === 'collegato';
  return `<div class="j-ui">${testa('Sfida un amico')}${indietro()}
    <div class="j-pann j-sfida">
      <span class="j-et">Mandagli il link</span>
      <div class="j-link">${esc(S.link)}</div>
      <div class="j-codice-riga"><span class="j-et">codice</span><span class="j-codice grande">${esc(S.codice)}</span></div>
      <div class="riga">${T('copia', 'Copia link', `<span>Copia link</span>`, 'j-btn', 'data-primo')}${T('condividi', 'Condividi', `${ic('sfida')}<span>Condividi</span>`, 'j-btn')}</div>
      <div class="j-amico${ok ? ' ok' : ''}"><span class="pt"></span><span>Amico: ${ok ? 'collegato' : 'in attesa…'}</span></div>
      ${T('vai:personaggio', 'Avanti', `<span class="ic">${icp('gioca')}</span><span class="txt">Avanti</span>`, 'j-prim j-avanti-sfida')}
    </div>
  </div>`;
}

// ---------- allenamento: le 11 lezioni in un pannello, il lanciapalle in fondo al campo ----------
function allenamento(S, c){
  const L = c.DATI.LEZIONI, sel = L[S.lezione] || L[0];
  return `<div class="j-ui">${testa('Allenamento')}${indietro()}
    <div class="j-pann j-allena">
      <div class="j-prog"><span class="tx">Una lezione alla volta · ${S.lezioniFatte} di ${L.length} fatte</span>
        <span class="barra">${L.map((l, i) => `<i class="${i < S.lezioniFatte ? 'f' : ''}${i === S.lezione ? ' s' : ''}"></i>`).join('')}</span></div>
      <div class="j-lezioni">${L.map((l, i) => T(`lezione:${i}`, `${i + 1}. ${l.nome}`, `<span class="n">${i + 1}</span><span class="tx">${l.nome}</span>${i < S.lezioniFatte ? SPUNTA : ''}`, `j-btn j-lez${i === S.lezione ? ' on' : ''}${i < S.lezioniFatte ? ' fatta' : ''}`)).join('')}</div>
      ${T('inizia-lezione', `Inizia: ${sel.nome}`, `<span class="ic">${icp('gioca')}</span><span class="txt">Inizia: ${sel.nome}</span>`, 'j-prim j-inizia-lez', 'data-primo')}
    </div>
  </div>`;
}

// ---------- minigiochi: il campo visto dall'alto con i bersagli, i cinque giochi nella striscia ----------
function minigiochi(S, c){
  const M = c.DATI.MINIGIOCHI, m = M.find(x => x.id === S.minigioco) || M[0];
  return `<div class="j-ui">${testa('Minigiochi')}${indietro()}
    <div class="j-scheda-mini"><b class="nm">${m.nome}</b><p>${m.breve}</p><span class="j-dato">${ic(m.icona)}<span>${m.dato}</span></span></div>
    <div class="j-striscia j-str-mini"><nav class="j-fila">
      ${M.map(x => T(`mini:${x.id}`, x.nome, `<span class="ic">${ic(x.icona)}</span><span class="txt">${x.nome}</span>`, `j-tile grande j-mini${x.id === S.minigioco ? ' on' : ''}`, x.id === S.minigioco ? 'data-primo' : '')).join('')}
      ${T('gioca-mini', 'Gioca', `<span class="ic">${icp('gioca')}</span><span class="txt">GIOCA</span><span class="sub">${m.nome}</span>`, 'j-tile j-gioca j-gioca-mini')}
    </nav></div>
  </div>`;
}

// ---------- spogliatoio: il personaggio accanto alla panchina, gli oggetti in un pannello ----------
function spogliatoio(S, c){
  const p = c.personaggio(S.anteprima), cat = S.categoria, L = c.DATI.COSMETICI[cat] || [];
  return `<div class="j-ui">${testa('Spogliatoio')}${indietro()}
    <div class="j-targa j-targa-sp" style="--c:${p.colore}">${T('pers:prec', '‹', FRECCIA('sx'), 'j-btn j-quadro')}<b>${esc(p.nome)}</b>${T('pers:succ', '›', FRECCIA('dx'), 'j-btn j-quadro')}</div>
    <div class="j-pann j-sp">
      <div class="j-schede">${c.DATI.CATEGORIE.map(k => T(`cat:${k.id}`, k.nome, `<span>${k.nome}</span>`, `j-scheda${cat === k.id ? ' on' : ''}`)).join('')}</div>
      <div class="j-oggetti">${L.map(x => {
        const col = x.colore || (cat === 'racchetta' ? C.inch : p.colore), on = S.cosmetici[cat] === x.id;
        return T(`cosm:${cat}:${x.id}`, x.nome, `<i class="cp${x.colore ? '' : ' suo'}" style="--cp:${col}"></i><span class="tx">${x.nome}</span>${on ? SPUNTA : ''}`, `j-btn j-ogg${on ? ' on' : ''}`, on ? 'data-primo' : '');
      }).join('')}</div>
    </div>
  </div>`;
}

// ---------- classifiche: la tabella ha la forma del tabellone dello stadio, che la camera inquadra ----------
function classifiche(S, c){
  const t = S.tabClassifica, R = c.DATI.CLASSIFICA[t] || [];
  const scheda = (id, nome) => T(`tab:${id}`, nome, `<span>${nome}</span>`, `j-scheda${t === id ? ' on' : ''}`, t === id ? 'data-primo' : '');
  return `<div class="j-ui">${testa('Classifiche')}${indietro()}
    <div class="j-classifica">
      <div class="j-schede">${scheda('oggi', 'Oggi')}${scheda('settimana', 'Settimana')}</div>
      <div class="j-tab-cl">
        <div class="j-cl-testa"><span></span><span>km/h</span><span>scambio</span></div>
        ${R.map((r, i) => { const p = c.personaggio(r.pers || S.io); return `<div class="j-cl-riga${r.tu ? ' tu' : ''}"><span class="pos">${i + 1}</span><i class="col" style="background:${p.colore}"></i><span class="nm">${esc(r.nome)}</span><span class="kmh">${r.kmh}</span><span class="sc">${r.scambio}</span></div>`; }).join('')}
        <div class="j-cl-piede">Dati di esempio</div>
      </div>
    </div>
  </div>`;
}

// ---------- opzioni ----------
function opzioni(S){
  const o = S.opzioni;
  const volume = (k, nome) => `<div class="j-opz-riga"><span class="et">${nome}</span><div class="ctl">
      ${T(`opz:${k}:-10`, '–', '<span class="seg">–</span>', 'j-btn j-quadro', k === 'musica' ? 'data-primo' : '')}
      <span class="j-vol">${Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.round(o[k]/10) ? 'f' : ''}"></i>`).join('')}</span><b class="val">${o[k]}</b>
      ${T(`opz:${k}:10`, '+', '<span class="seg">+</span>', 'j-btn j-quadro')}</div></div>`;
  const interr = (k, nome, v) => `<div class="j-opz-riga"><span class="et">${nome}</span><div class="ctl">
      ${T(`opz:${k}`, `${nome}: ${v ? 'sì' : 'no'}`, `<span class="j-int${v ? ' si' : ''}"><i></i></span><span>${v ? 'Sì' : 'No'}</span>`, 'j-btn j-interr')}</div></div>`;
  return `<div class="j-ui">${testa('Opzioni')}${indietro()}
    <div class="j-pann j-opzioni">
      ${volume('musica', 'Musica')}${volume('effetti', 'Effetti')}
      ${interr('sottotitoli', 'Sottotitoli della voce', o.sottotitoli)}${interr('movimento', 'Riduci movimento', o.movimento)}
      <div class="j-opz-riga"><span class="et">Grafica</span><div class="ctl">${['Alta', 'Media', 'Bassa'].map(g => T(`opz:grafica:${g}`, g, `<span>${g}</span>`, `j-btn j-op j-op-g${o.grafica === g ? ' on' : ''}`)).join('')}</div></div>
      <div class="j-opz-riga"><span class="et">Telefono</span><div class="ctl">${T('opz:ricalibra', 'Ricentra il telefono', `${ic('telefono')}<span>Ricentra il telefono</span>`, 'j-btn')}</div></div>
    </div>
  </div>`;
}

// ---------- pausa: la striscia sale sopra la partita ferma ----------
function pausa(S){
  const corpo = S.conferma
    ? `<div class="j-pausa-tit j-conferma"><b>Lasci la partita?</b><span>Il risultato non conta.</span></div>
       <nav class="j-fila dx">${T('lascia-no', 'No, resto', `<span class="ic">${icp('gioca')}</span><span class="txt">No, resto</span>`, 'j-tile j-gioca j-p', 'data-primo')}${T('lascia-si', 'Sì, esci', `<span class="ic">${FRECCIA('sx')}</span><span class="txt">Sì, esci</span>`, 'j-tile grande j-p2')}</nav>`
    : `<div class="j-pausa-tit"><b>Pausa</b></div>
       <nav class="j-fila dx">${T('riprendi', 'Riprendi', `<span class="ic">${icp('gioca')}</span><span class="txt">Riprendi</span>`, 'j-tile j-gioca j-p', 'data-primo')}${T('vai:opzioni', 'Opzioni', `<span class="ic">${ic('opzioni')}</span><span class="txt">Opzioni</span>`, 'j-tile grande j-p2')}${T('lascia', 'Lascia la partita', `<span class="ic">${FRECCIA('sx')}</span><span class="txt">Lascia la<br>partita</span>`, 'j-tile grande j-p2')}</nav>`;
  return `<div class="j-ui"><div class="j-velo"></div><div class="j-striscia j-str-pausa">${corpo}</div></div>`;
}

// ---------- fine partita: esito e tabellino a sinistra, il vincitore esulta davanti al tabellone dello stadio ----------
function fine(S, c){
  const u = S.ultima || {}, st = u.stats || {};
  const stat = (n, et, unita = '') => `<div class="j-stat"><b>${n}${unita ? `<small>${unita}</small>` : ''}</b><span class="j-et">${et}</span></div>`;
  if (u.modo === 'lezione'){
    const ok = !!u.vinta;
    return `<div class="j-ui">
      <div class="j-pann j-esito"><h1>${ok ? 'Lezione completata' : 'Riprova la lezione'}</h1>
        <div class="j-mini-tab"><div class="riga lez"><i class="pl${ok ? ' on' : ''}"></i><span class="nm">${esc(MAIUSC(u.lezione?.nome || ''))}</span><span class="gm">${u.fatti ?? 0} di ${u.lezione?.obiettivo ?? 0}</span></div></div></div>
      <div class="j-striscia j-str-fine">
        <div class="j-stats">${stat(st.perfetti ?? 0, 'Colpi perfetti')}${stat(st.kmh ?? 0, 'Colpo più veloce', 'km/h')}</div>
        <nav class="j-fila dx">
        ${T('avanti-lezione', 'Lezione successiva', `<span class="ic">${icp('gioca')}</span><span class="txt lungo">Lezione<br>successiva</span>`, 'j-tile j-gioca j-p', 'data-primo')}
        ${T('rivincita', 'Ripeti', `<span class="ic">${ic('allenamento')}</span><span class="txt">Ripeti</span>`, 'j-tile grande j-p2')}
        ${T('menu', 'Menu', `<span class="ic">${FRECCIA('sx')}</span><span class="txt">Menu</span>`, 'j-tile grande j-p2')}
      </nav></div>
    </div>`;
  }
  const nomi = u.nomi || [MAIUSC(c.personaggio(u.io).nome), MAIUSC(c.personaggio(u.avversario).nome)], g = u.game || [0, 0];
  const vince = u.vinta ? 0 : 1;
  const tit = u.vinta ? 'Hai vinto' : `Ha vinto ${c.personaggio(u.avversario).nome}`;
  return `<div class="j-ui">
    <div class="j-pann j-esito"><h1>${tit}</h1>
      <div class="j-mini-tab">${[0, 1].map(i => `<div class="riga${i === vince ? ' vince' : ''}"><i class="pl"></i><span class="nm">${esc(nomi[i])}</span><span class="gm">${g[i] ?? 0}</span></div>`).join('')}</div></div>
    <div class="j-striscia j-str-fine">
      <div class="j-stats">${stat(st.perfetti ?? 0, 'Colpi perfetti')}${stat(st.kmh ?? 0, 'Colpo più veloce', 'km/h')}${stat(st.scambioMax ?? 0, 'Scambio più lungo')}</div>
      <nav class="j-fila dx">
        ${T('rivincita', 'Rivincita', `<span class="ic">${icp('gioca')}</span><span class="txt">Rivincita</span>`, 'j-tile j-gioca j-p', 'data-primo')}
        ${T('vai:personaggio', 'Cambia personaggio', `<span class="ic">${ic('spogliatoio')}</span><span class="txt">Cambia<br>personaggio</span>`, 'j-tile grande j-p2 largo')}
        ${T('menu', 'Menu', `<span class="ic">${FRECCIA('sx')}</span><span class="txt">Menu</span>`, 'j-tile grande j-p2')}
      </nav>
    </div>
  </div>`;
}

export const schermate = { avvio, collega, menu, personaggio, pronti, indue, sfida, allenamento, minigiochi, spogliatoio, classifiche, opzioni, pausa, fine };

// ---------- HUD della partita: tabellone come quello dello stadio (in alto a sinistra), Aura shot in basso a sinistra,
// suggerimento in basso a destra, Pausa in alto a destra; il centro resta al campo ----------
export function hud(S, c){
  const P = S.partita; if (!P) return '';
  ST.S = S; tabellone();
  const lez = P.modo === 'lezione';
  const durata = c.DATI.DURATE.find(d => d.id === S.durata)?.nome || '';
  const righe = lez
    ? `<div class="riga lez"><span class="nm">${esc(P.lezione?.nome || '')}</span><span class="pt">${P.fatti} di ${P.lezione?.obiettivo ?? 0}</span></div>`
    : [0, 1].map(i => `<div class="riga${P.servizio === i ? ' srv' : ''}"><i class="pl"></i><span class="nm">${esc(P.nomi[i])}</span><span class="gm">${P.game[i]}</span><span class="pt">${P.testoPunti[i]}</span></div>`).join('');
  const seg = Math.round(Math.min(100, P.aura)/10);
  return `<div class="j-hud">
      <div class="j-tabl"><div class="testa"><span class="pl"></span><span>${lez ? 'Allenamento' : durata}</span></div>${righe}</div>
      ${P.stato ? `<div class="j-hud-stato">${P.stato}</div>` : ''}
    </div>
    ${lez ? '' : `<div class="j-aura${P.auraPronto ? ' pronto' : ''}"><span class="et">Aura shot</span><span class="barra">${Array.from({ length: 10 }, (_, i) => `<i class="${i < seg ? 'f' : ''}"></i>`).join('')}</span><b>${P.auraPronto ? 'Pronto' : `${P.aura}%`}</b></div>`}
    ${P.suggerimento ? `<div class="j-sugg"><span class="ic">${icp('gioca')}</span><span>${esc(P.suggerimento)}</span></div>` : ''}
    ${T('pausa', 'Pausa', `${PAUSA}<span>PAUSA</span>`, 'j-pausa')}`;
}

// messaggi in partita: una fascia da console sopra la rete (non copre l'avversario né il proprio giocatore)
export const messaggio = (testo, tipo) => `<div class="j-msg j-msg-${tipo}"><span>${esc(testo)}</span></div>`;

// ---------- menu: a ogni voce la camera va dove porta la voce; testo di contesto sopra la striscia ----------
export function alFuoco(el, { sc, tv, S }){
  if (S?.schermata !== 'menu') return;
  const v = el?.dataset.voce; if (!v) return;
  const box = tv.querySelector('.j-info');
  if (box){
    const d = info(v, S, { personaggio: pers });
    box.classList.toggle('via', !d);
    if (d){ box.querySelector('.v').textContent = v; box.querySelector('.d').textContent = d; }
  }
  const p = POSE_MENU[v]; if (!p || v === ST.posa) return;
  ST.posa = v; sc.camera(p, 1100); mira(VISTE.menu.off, p.look, VISTE.menu.orbita, 1100);
}
// scelta del personaggio e spogliatoio: il colore del cartellino segue il personaggio a fuoco
export function alPersonaggio(S, { tv }){
  const el = tv.querySelector('.j-scelta'); if (!el) return;
  el.style.setProperty('--j-pers', pers(S.anteprima).colore);
}
