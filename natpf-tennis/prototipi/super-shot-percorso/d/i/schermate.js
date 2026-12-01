// I · Studio · le quindici schermate (la partita ha solo l'HUD, in gioco.js). Regola di tutto il percorso: il bianco si tocca
// (pulsanti, scelte), il nero con il testo lime è l'azione principale, le informazioni stanno in nero direttamente sul colore
// dello studio; il fuoco fa diventare nero il bianco e lo sposta verso il personaggio (o lo solleva, nelle righe e griglie).
import { QR } from '../../base.js';
import { icona } from '../../icone.js';
import { C, studio, nomeDi, ricorda, logo, ic, spunta, segno, bers, principale, voce, chip, testa, freccia, corpo, esc } from './comune.js';
import { vincitore } from './fondo.js';

const N = s => String(s).toUpperCase();
// riga di una lista (bianca, a tutta larghezza): .on = scelta attuale, con la spunta a destra
const riga = (act, testo, sinistra, on, extra = '', voceTxt) =>
  bers(act, voceTxt || testo, `${sinistra || ''}<span class="tx">${testo}</span>${on ? `<span class="ok">${spunta()}</span>` : ''}`, `i-r${on ? ' on' : ''}`, extra);
// titolo di un pulsante principale adattato alla larghezza (testi variabili: nome della lezione)
const titoloP = (t, max, alto) => `<span style="font-size:${corpo(t, max, alto, 56)}px">${t}</span>`;

function menu(S){
  const conn = S.telefono === 'pronto';
  return `<div class="i-ui i-menu">
    <div class="i-logo">${logo('menu')}</div>
    <div class="i-alto"><span class="i-stato${conn ? '' : ' no'}"><span class="pt"></span>${conn ? 'Telefono collegato' : 'Senza telefono'}</span>${voce('vai:opzioni', 'OPZIONI', 'opzioni', 'i-opz', '', 'Opzioni')}</div>
    <nav class="i-pila">
      ${principale('gioca', 'Gioca', 'GIOCA', 'Contro il computer', 'i-gioca', 'data-primo')}
      ${voce('modo:indue', 'IN DUE QUI', 'indue', '', '', 'In due qui')}
      ${voce('modo:sfida', 'SFIDA UN AMICO', 'sfida', '', '', 'Sfida un amico')}
      <div class="i-griglia">
        ${voce('vai:allenamento', 'ALLENAMENTO', 'allenamento', 'i-pic', '', 'Allenamento')}
        ${voce('vai:minigiochi', 'MINIGIOCHI', 'minigiochi', 'i-pic', '', 'Minigiochi')}
        ${voce('vai:spogliatoio', 'SPOGLIATOIO', 'spogliatoio', 'i-pic', '', 'Spogliatoio')}
        ${voce('vai:classifiche', 'CLASSIFICHE', 'classifiche', 'i-pic', '', 'Classifiche')}
      </div>
      <div class="i-piede">${icona('telefono', 'linea', { tratto: 3.2 })}Punta e tocca per scegliere</div>
    </nav>
    <div class="i-sel">${freccia('pers:prec', 'Personaggio precedente', -1)}<div class="i-nome">${nomeDi(S.io)}</div>${freccia('pers:succ', 'Personaggio successivo', 1)}</div>
  </div>`;
}

export const schermate = {
  avvio(S){
    ricorda(S);
    return `<div class="i-ui i-avvio">
      <div class="i-av">
        <div class="i-av-logo">${logo('grande')}</div>
        ${bers('avvia', 'Tocca o premi Invio per iniziare', `<span class="pt"></span><span>Tocca o premi Invio per iniziare</span>`, 'i-k i-av-via', 'data-primo')}
      </div>
    </div>`;
  },

  collega(S){
    ricorda(S);
    const ora = { spento: 0, scan: 1, attiva: 2, pronto: 3 }[S.telefono] ?? 0;
    const passi = ['Inquadra il QR con il telefono', 'Tocca «Attiva»', 'Punta la TV e tocca'];
    return `<div class="i-ui i-collega">
      <div class="i-logo">${logo('menu')}</div>
      ${testa('COLLEGA IL TELEFONO', false)}
      <div class="i-dx">
        <div class="i-qr-riga">
          <div class="i-qr">${QR()}</div>
          <div class="i-qr-dati"><span class="url">supershot.gg/tv</span><span class="i-et">codice</span><b>${esc(S.codice)}</b></div>
        </div>
        <ol class="i-passi">${passi.map((p, i) => `<li class="${i < ora ? 'fatto' : i === ora ? 'ora' : 'poi'}"><span class="n">${i < ora ? spunta() : i + 1}</span><span>${p}</span></li>`).join('')}</ol>
        ${chip('senza-telefono', 'Senza telefono', false, 'i-senza', 'data-primo')}
      </div>
    </div>`;
  },

  menu(S){ ricorda(S); return menu(S); },

  personaggio(S, c){
    ricorda(S);
    return `<div class="i-ui i-pers">
      ${testa('SCEGLI IL PERSONAGGIO')}
      <div class="i-dx"><div class="i-gr2">
        ${c.DATI.PERSONAGGI.map(p => bers(`scegli:${p.id}`, p.nome,
          `<span class="sw" style="background:${studio(p.id).c}"></span><span class="tx">${N(p.nome)}</span>${p.id === S.io ? `<span class="ok">${spunta()}</span>` : ''}`,
          'i-k i-pk', `data-anteprima="${p.id}" ${p.id === S.anteprima ? 'data-primo' : ''}`)).join('')}
      </div></div>
      <div class="i-sel"><div class="i-nome" data-nome-anteprima>${c.personaggio(S.anteprima).nome}</div></div>
    </div>`;
  },

  pronti(S, c){
    ricorda(S);
    const chi = S.modo === 'indue' ? 'Giocatore 2' : S.modo === 'sfida' ? 'amico' : 'computer';
    return `<div class="i-ui i-pronti">
      ${testa('PRONTI A GIOCARE', true, 684)}
      <div class="i-pr-tu"><div class="i-nome">${nomeDi(S.io)}</div></div>
      <div class="i-pr-avv">
        <span class="i-et">Avversario · ${chi}</span>
        <div class="i-sel2">${freccia('avversario:prec', 'Avversario precedente', -1)}<div class="i-nome">${nomeDi(S.avversario)}</div>${freccia('avversario:succ', 'Avversario successivo', 1)}</div>
      </div>
      <div class="i-dx">
        <div class="i-due">
          <div class="i-colonna v"><span class="i-et">Velocità</span>${c.DATI.VELOCITA.map(v => riga(`velocita:${v}`, v, '', S.velocita === v)).join('')}</div>
          <div class="i-colonna d"><span class="i-et">Durata</span>${c.DATI.DURATE.map(d => riga(`durata:${d.id}`, d.nome, '', S.durata === d.id)).join('')}</div>
        </div>
        ${principale('inizia', 'Si gioca', 'SI GIOCA', '<span class="pt"></span>Telefono pronto', 'i-medio', 'data-primo')}
      </div>
    </div>`;
  },

  indue(S){
    ricorda(S);
    const pronto = S.p2 === 'pronto';
    const stato = (ok, testo) => `<div class="i-gs${ok ? '' : ' attesa'}">${ok ? spunta() : '<span class="pts"><i></i><i></i><i></i></span>'}<span>${testo}</span></div>`;
    return `<div class="i-ui i-indue">
      ${testa('IN DUE QUI')}
      <div class="i-g i-g1"><div class="i-gt">GIOCATORE 1</div>${stato(true, 'telefono collegato')}</div>
      <div class="i-g i-g2">
        ${pronto ? '' : `<div class="i-qr i-qr2">${QR()}</div>`}
        <div class="i-gt">GIOCATORE 2</div>${stato(pronto, pronto ? 'telefono collegato' : 'inquadra il secondo QR')}
      </div>
      <div class="i-g2-az">${pronto ? principale('vai:personaggio', 'Avanti', 'AVANTI', '', 'i-piccolo', 'data-primo') : chip('p2', 'Simula: secondo telefono', false, 'i-sim', 'data-primo')}</div>
    </div>`;
  },

  sfida(S){
    ricorda(S);
    const ok = S.amico === 'collegato';
    return `<div class="i-ui i-sfida">
      ${testa('SFIDA UN AMICO')}
      <div class="i-dx">
        <div class="i-info"><span class="i-et">Mandagli il link</span><span class="link">${esc(S.link)}</span></div>
        <div class="i-info"><span class="i-et">codice</span><b class="codice">${esc(S.codice)}</b></div>
        <div class="i-riga2">${chip('copia', 'Copia link', false, '', 'data-primo')}${chip('condividi', 'Condividi', false)}</div>
        <div class="i-amico${ok ? ' ok' : ''}">${ok ? spunta() : '<span class="pts"><i></i><i></i><i></i></span>'}<span>Amico: ${ok ? 'collegato' : 'in attesa…'}</span></div>
        ${principale('vai:personaggio', 'Avanti', 'AVANTI', '', 'i-piccolo')}
      </div>
    </div>`;
  },

  allenamento(S, c){
    ricorda(S);
    const L = c.DATI.LEZIONI, l = L[S.lezione];
    return `<div class="i-ui i-allena">
      ${testa('ALLENAMENTO')}
      <div class="i-dx">
        <div class="i-sotto">Una lezione alla volta · ${S.lezioniFatte} di ${L.length} fatte</div>
        <div class="i-gr2">${L.map((x, i) => bers(`lezione:${i}`, `${i + 1}. ${x.nome}`,
          `<span class="n">${i < S.lezioniFatte ? spunta() : i + 1}</span><span class="tx">${x.nome}</span>`,
          `i-k i-lk${i === S.lezione ? ' on' : ''}${i < S.lezioniFatte ? ' fatta' : ''}`)).join('')}</div>
        ${principale('inizia-lezione', `Inizia: ${l.nome}`, titoloP(N(l.nome), 480, 104), 'Inizia', 'i-medio i-lez', 'data-primo')}
      </div>
    </div>`;
  },

  minigiochi(S, c){
    ricorda(S);
    const M = c.DATI.MINIGIOCHI, sel = M.find(m => m.id === S.minigioco) || M[0];
    return `<div class="i-ui i-mini">
      ${testa('MINIGIOCHI')}
      <div class="i-dx">
        <div class="i-lista">${M.map(m => riga(`mini:${m.id}`, m.nome, ic(m.icona), m.id === sel.id, m.id === sel.id ? 'data-primo' : '')).join('')}</div>
        <div class="i-mg-info"><span class="dato">${sel.dato}</span><p>${sel.breve}</p></div>
        ${principale('gioca-mini', 'Gioca', 'GIOCA', sel.nome, 'i-piccolo')}
      </div>
    </div>`;
  },

  spogliatoio(S, c){
    ricorda(S);
    const cat = S.categoria, base = studio(S.anteprima).c;
    return `<div class="i-ui i-spoglia">
      ${testa('SPOGLIATOIO')}
      <div class="i-sel">${freccia('pers:prec', 'Personaggio precedente', -1)}<div class="i-nome">${nomeDi(S.anteprima)}</div>${freccia('pers:succ', 'Personaggio successivo', 1)}</div>
      <div class="i-dx">
        <div class="i-riga3">${c.DATI.CATEGORIE.map(k => chip(`cat:${k.id}`, k.nome, cat === k.id)).join('')}</div>
        <div class="i-lista">${c.DATI.COSMETICI[cat].map(x => { const on = S.cosmetici[cat] === x.id;
          return riga(`cosm:${cat}:${x.id}`, x.nome, `<span class="sw${x.id === 'base' ? ' base' : ''}" style="background:${x.colore || base}"></span>`, on, on ? 'data-primo' : ''); }).join('')}</div>
      </div>
    </div>`;
  },

  classifiche(S, c){
    ricorda(S);
    const t = S.tabClassifica;
    const righe = c.DATI.CLASSIFICA[t].map((r, i) => `<div class="i-cr${r.tu ? ' tu' : ''}">
      <span class="pos">${i + 1}</span><span class="sw" style="background:${studio(r.pers || S.io).c}"></span>
      <span class="nm">${esc(r.nome)}</span><span class="v">${r.kmh}<small>km/h</small></span><span class="v sc">${r.scambio}</span></div>`).join('');
    return `<div class="i-ui i-class">
      ${testa('CLASSIFICHE', true, 944)}
      <div class="i-cl">
        <div class="i-cl-testa">${chip('tab:oggi', 'Oggi', t === 'oggi', '', t === 'oggi' ? 'data-primo' : '')}${chip('tab:settimana', 'Settimana', t === 'settimana', '', t === 'settimana' ? 'data-primo' : '')}<span class="i-et nota">Dati di esempio</span></div>
        <div class="i-ci"><span></span><span>km/h</span><span>scambio</span></div>
        <div class="i-tab-cl">${righe}</div>
      </div>
    </div>`;
  },

  opzioni(S){
    ricorda(S);
    const o = S.opzioni;
    const vol = (k, nome) => `<div class="i-ov"><span class="l">${nome}</span>
      ${bers(`opz:${k}:-10`, `${nome} meno`, segno('-'), 'i-q')}
      <span class="barra">${Array.from({ length: 10 }, (_, i) => `<i${i < Math.round(o[k]/10) ? ' class="si"' : ''}></i>`).join('')}</span>
      <span class="num">${o[k]}</span>
      ${bers(`opz:${k}:10`, `${nome} più`, segno('+'), 'i-q')}</div>`;
    const tg = v => `<span class="i-tg${v ? ' si' : ''}"><span>sì</span><span>no</span></span>`;
    return `<div class="i-ui i-opzioni">
      ${testa('OPZIONI')}
      <div class="i-dx">
        ${vol('musica', 'Musica')}
        ${vol('effetti', 'Effetti')}
        ${bers('opz:sottotitoli', `Sottotitoli della voce: ${o.sottotitoli ? 'sì' : 'no'}`, `<span class="tx">Sottotitoli della voce</span>${tg(o.sottotitoli)}`, 'i-r i-ot', 'data-primo')}
        ${bers('opz:movimento', `Riduci movimento: ${o.movimento ? 'sì' : 'no'}`, `<span class="tx">Riduci movimento</span>${tg(o.movimento)}`, 'i-r i-ot')}
        <div class="i-og"><span class="l">Grafica</span>${['Alta', 'Media', 'Bassa'].map(g => chip(`opz:grafica:${g}`, g, o.grafica === g)).join('')}</div>
        ${riga('opz:ricalibra', 'Ricentra il telefono', ic('telefono'), false)}
      </div>
    </div>`;
  },

  pausa(S){
    ricorda(S);
    const corpoPausa = S.conferma
      ? `<div class="i-conf"><p class="q">Lasci la partita?</p><p class="d">Il risultato non conta.</p></div>
         ${principale('lascia-no', 'No, resto', 'NO, RESTO', '', 'i-piccolo', 'data-primo')}
         ${voce('lascia-si', 'SÌ, ESCI', '', '', '', 'Sì, esci')}`
      : `${principale('riprendi', 'Riprendi', 'RIPRENDI', '', 'i-piccolo', 'data-primo')}
         ${voce('vai:opzioni', 'OPZIONI', 'opzioni', '', '', 'Opzioni')}
         ${voce('lascia', 'LASCIA LA PARTITA', '', '', '', 'Lascia la partita')}`;
    return `<div class="i-ui i-pausa"><div class="i-velo"></div>
      <div class="i-pannello"><div class="i-pn-nome">PAUSA</div><div class="i-pila2">${corpoPausa}</div></div>
    </div>`;
  },

  fine(S, c){
    ricorda(S);
    const u = S.ultima || {}, st = u.stats || {};
    if (u.modo === 'lezione'){
      const l = u.lezione || c.DATI.LEZIONI[S.lezione], ob = l?.obiettivo ?? 2, fatti = u.fatti ?? 0;
      return `<div class="i-ui i-fine">
        <div class="i-logo">${logo('menu')}</div>
        <div class="i-dx">
          <h1 class="i-fit due">${u.vinta ? 'LEZIONE<br>COMPLETATA' : 'RIPROVA<br>LA LEZIONE'}</h1>
          <div class="i-lez-es"><span class="nm">${l?.nome}:</span><span class="v">${fatti} di ${ob}</span>
            <span class="pip">${Array.from({ length: ob }, (_, i) => `<i${i < fatti ? ' class="si"' : ''}></i>`).join('')}</span></div>
          ${principale('avanti-lezione', 'Lezione successiva', titoloP('LEZIONE SUCCESSIVA', 470, 76), '', 'i-piccolo', 'data-primo')}
          <div class="i-riga2">${chip('rivincita', 'Ripeti', false)}${chip('menu', 'Menu', false)}</div>
        </div>
      </div>`;
    }
    const vinta = u.vinta !== false, io = u.io || S.io, avv = u.avversario || S.avversario;
    const nomi = u.nomi || [nomeDi(io), nomeDi(avv)], g = u.game || [0, 0];
    const rigaT = (i, id) => `<div class="i-hr${g[i] > g[1 - i] ? ' vince' : ''}"><span class="i-hc" style="background:${studio(id).c}"></span><span class="i-hn">${nomi[i]}</span><span class="i-hp">${g[i]}</span></div>`;
    const stat = (n, unita, et) => `<div class="i-st"><b>${n}${unita ? `<small>${unita}</small>` : ''}</b><span>${et}</span></div>`;
    return `<div class="i-ui i-fine">
      <div class="i-logo">${logo('menu')}</div>
      <div class="i-dx">
        <h1 class="i-fit${vinta ? '' : ' due'}">${vinta ? 'HAI VINTO' : `HA VINTO<br>${nomeDi(vincitore(S))}`}</h1>
        <div class="i-tab i-tab-fine">${rigaT(0, io)}${rigaT(1, avv)}</div>
        <div class="i-stats">${stat(st.perfetti ?? 0, '', 'colpi perfetti')}${stat(st.kmh ?? 0, 'km/h', 'colpo più veloce')}${stat(st.scambioMax ?? 0, '', 'scambio più lungo')}</div>
        ${principale('rivincita', 'Rivincita', 'RIVINCITA', '', 'i-piccolo', 'data-primo')}
        <div class="i-riga2">${chip('vai:personaggio', 'Cambia personaggio', false)}${chip('menu', 'Menu', false)}</div>
      </div>
    </div>`;
  },
};
