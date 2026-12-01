// A · Diretta · le schermate fuori dal campo, come pagine dello stesso canale: titolo a barra con la linguetta della voce
// del menu, logo del canale in alto a destra, Indietro in basso a sinistra, tabellini bianchi per le scelte. Il pallino
// (quello del servizio) segna sempre la scelta attuale; il lime è solo per l'azione che porta in campo e per chi vince.
import { QR } from '../../base.js';
import { C, esc, ic, icp, SEGNI, T, barra, via, titolo, pagina, logo } from './kit.js';

const pt = (cls = '') => `<span class="a-pt ${cls}"></span>`;
const nomeP = (c, id) => c.personaggio(id).nome;
const coloreP = (c, id) => c.personaggio(id).colore;

// ---------- avvio ----------
function avvio(){
  return `<div class="a-pg a-pg-avvio">
    <div class="a-avvio-logo">${logo('grande')}</div>
    ${via('avvia', 'Tocca o premi Invio per iniziare', 'Tocca o premi Invio per iniziare', 'data-primo')}
  </div>`;
}

// ---------- collega il telefono ----------
function collega(S){
  const st = S.telefono, ora = { spento: 0, scan: 1, attiva: 2, pronto: 3 }[st] ?? 0;
  const passi = ['Inquadra il QR con il telefono', 'Tocca «Attiva»', 'Punta la TV e tocca'];
  const righe = passi.map((p, i) => {
    const cls = i < ora ? 'fatto' : i === ora ? 'ora' : '';
    return `<div class="a-passo ${cls}"><span class="n">${i < ora ? SEGNI.fatto : i + 1}</span><span class="t">${p}</span></div>`;
  }).join('');
  return pagina('collega', `
    <div class="a-qr">${QR()}</div>
    <div class="a-indirizzo"><div class="r"><span class="k">${ic('telefono')}</span><b>supershot.gg/tv</b></div><div class="r"><span class="k l">codice</span><b class="cod">${esc(S.codice)}</b></div></div>
    <div class="a-passi">${righe}</div>
    ${barra('senza-telefono', 'Senza telefono', 'Senza telefono', ic('telefono'), 'a-senza', 'data-primo')}`,
  { tit: titolo('Collega il telefono', ic('telefono')), ind: false });
}

// ---------- menu (quello scelto, con le azioni) ----------
let ultimaPartita = null;   // dopo una lezione il menu continua a mostrare l'ultima partita giocata
function menu(S, c){
  const u0 = S.ultima || {};
  if (u0.modo !== 'lezione' && u0.game) ultimaPartita = u0;
  const u = ultimaPartita || {};
  const bug = !u.game ? '' : (() => {
    const v = u.vinta ? 0 : 1, nomi = [nomeP(c, u.io || S.io), nomeP(c, u.avversario || S.avversario)];
    return `<div class="a-bug a-bug-menu" aria-label="Ultima partita"><div class="h">Ultima partita</div>
      ${[0, 1].map(i => `<div class="r"><span class="srv${i === v ? '' : ' off'}"></span><b>${esc(nomi[i]).toUpperCase()}</b><i${i === v ? ' class="v"' : ''}>${u.game[i] ?? 0}</i></div>`).join('')}</div>`;
  })();
  return `<div class="a-ui">
    <div class="a-logo">${logo('menu')}</div>
    <div class="a-stato">${pt('lime')}${S.senzaTelefono && S.telefono !== 'pronto' ? 'Senza telefono' : 'Telefono collegato'}</div>
    ${T('vai:opzioni', 'Opzioni', `${ic('opzioni')}<span>Opzioni</span>`, 'a-opz')}
    <nav class="a-voci">
      ${T('gioca', 'Gioca', `<span class="tab">${icp('gioca')}</span><span class="txt">GIOCA</span><span class="sub">Contro il computer</span>`, 'a-bar a-gioca', 'data-primo')}
      ${barra('modo:indue', 'In due qui', 'IN DUE QUI', ic('indue'))}
      ${barra('modo:sfida', 'Sfida un amico', 'SFIDA UN AMICO', ic('sfida'))}
      <div class="a-griglia">
        ${barra('vai:allenamento', 'Allenamento', 'ALLENAMENTO', ic('allenamento'), 'a-pic')}
        ${barra('vai:minigiochi', 'Minigiochi', 'MINIGIOCHI', ic('minigiochi'), 'a-pic')}
        ${barra('vai:spogliatoio', 'Spogliatoio', 'SPOGLIATOIO', ic('spogliatoio'), 'a-pic')}
        ${barra('vai:classifiche', 'Classifiche', 'CLASSIFICHE', ic('classifiche'), 'a-pic')}
      </div>
    </nav>
    ${bug}
    <div class="a-terzo"><span class="ruolo">Il tuo personaggio</span><b>${esc(nomeP(c, S.io))}</b></div>
    <div class="a-piede"><span>${ic('telefono')}Punta e tocca per scegliere</span><span>Tieni premuto per ricentrare</span></div>
  </div>`;
}

// ---------- scelta del personaggio: le schede dei giocatori ----------
function personaggio(S, c){
  const schede = c.DATI.PERSONAGGI.map((p, i) => T(`scegli:${p.id}`, p.nome,
    `<span class="band" style="background:${p.colore}"></span><span class="num">${String(i + 1).padStart(2, '0')}${p.id === S.io ? pt() : ''}</span><b>${esc(p.nome)}</b>`,
    'a-scheda', `data-anteprima="${p.id}" ${p.id === S.anteprima ? 'data-primo' : ''}`)).join('');
  return pagina('personaggio', `
    <div class="a-schede">${schede}</div>
    <div class="a-terzo a-terzo-p" style="--pc:${coloreP(c, S.anteprima)}"><span class="ruolo">${S.modo === 'indue' ? 'Giocatore 1' : 'Il tuo personaggio'}</span><b data-nome-anteprima>${esc(nomeP(c, S.anteprima))}</b></div>`,
  { tit: titolo('Scegli il personaggio', icp('gioca'), 'gioca') });
}

// ---------- pronti: la grafica pre-partita ----------
function pronti(S, c){
  const ruolo = S.modo === 'indue' ? 'Giocatore 2' : S.modo === 'sfida' ? 'Amico' : 'Computer';
  const cel = (act, testo, on) => T(act, testo, `${on ? '<span class="a-pt lime"></span>' : ''}${testo}`, `a-cel${on ? ' on' : ''}`);
  return pagina('pronti', `
    <div class="a-tab a-tab-pronti">
      <div class="a-riga"><span class="a-lab">Avversario</span><div class="a-celle">${T('avversario:prec', 'Avversario precedente', SEGNI.sx, 'a-frec')}
        <span class="a-avv" style="--pc:${coloreP(c, S.avversario)}"><b>${esc(nomeP(c, S.avversario))}</b><small>${ruolo}</small></span>${T('avversario:succ', 'Avversario successivo', SEGNI.dx, 'a-frec')}</div></div>
      <div class="a-riga"><span class="a-lab">Velocità</span><div class="a-celle">${c.DATI.VELOCITA.map(v => cel(`velocita:${v}`, v, S.velocita === v)).join('')}</div></div>
      <div class="a-riga"><span class="a-lab">Durata</span><div class="a-celle">${c.DATI.DURATE.map(d => cel(`durata:${d.id}`, d.nome, S.durata === d.id)).join('')}</div></div>
      <div class="a-riga a-riga-tel"><span class="a-ok">${ic('telefono')}${pt('lime')}Telefono pronto</span></div>
    </div>
    ${via('inizia', 'SI GIOCA', 'SI GIOCA', 'data-primo')}
    <div class="a-sovra a-sovra-0"><span class="ruolo">${S.modo === 'indue' ? 'Giocatore 1' : 'Il tuo personaggio'}</span><b>${esc(nomeP(c, S.io))}</b></div>
    <div class="a-sovra a-sovra-1"><span class="ruolo">${ruolo}</span><b>${esc(nomeP(c, S.avversario))}</b></div>`,
  { tit: titolo('Pronti a giocare', icp('gioca'), 'gioca') });
}

// ---------- in due qui ----------
function indue(S){
  const p2 = S.p2 === 'pronto';
  const posto = (n, corpo, on) => `<div class="a-posto${on ? ' on' : ''}"><div class="h"><span class="n">${n}</span><b>Giocatore ${n}</b></div><div class="c">${corpo}</div></div>`;
  const collegato = `<div class="a-tel-ok"><span class="k">${icp('telefono')}<i>${SEGNI.fatto}</i></span><span class="t">${pt('lime')}Telefono collegato</span></div>`;
  return pagina('indue', `
    <div class="a-posti">
      ${posto(1, collegato, true)}
      ${posto(2, p2 ? collegato : `<div class="a-qr a-qr-p2">${QR()}</div><span class="t">Inquadra il secondo QR</span>`, p2)}
    </div>
    ${p2 ? via('vai:personaggio', 'Avanti', 'Avanti', 'data-primo', SEGNI.dx) : barra('p2', 'Simula: secondo telefono', 'Simula: secondo telefono', ic('telefono'), 'a-largo', 'data-primo')}`,
  { tit: titolo('In due qui', ic('indue')) });
}

// ---------- sfida un amico ----------
function sfida(S){
  const amico = S.amico === 'collegato';
  return pagina('sfida', `
    <div class="a-tab a-tab-sfida">
      <div class="h">Mandagli il link</div>
      <div class="a-link">${esc(S.link)}</div>
      <div class="a-riga a-riga-cod"><span class="a-lab">codice</span><div class="a-cifre">${[...S.codice].map(x => `<b>${esc(x)}</b>`).join('')}</div></div>
    </div>
    <div class="a-azioni">
      ${barra('copia', 'Copia link', 'Copia link', SEGNI.copia, 'a-media', 'data-primo')}
      ${barra('condividi', 'Condividi', 'Condividi', ic('sfida'), 'a-media')}
    </div>
    <div class="a-amico${amico ? ' on' : ''}"><span class="k">Amico</span><span class="v">${pt(amico ? 'lime' : 'attesa')}${amico ? 'collegato' : 'in attesa…'}</span></div>
    ${amico ? via('vai:personaggio', 'Avanti', 'Avanti', '', SEGNI.dx) : barra('vai:personaggio', 'Avanti', 'Avanti', SEGNI.dx, 'a-media a-avanti')}`,
  { tit: titolo('Sfida un amico', ic('sfida')) });
}

// ---------- allenamento: le undici lezioni, una alla volta ----------
function allenamento(S, c){
  const L = c.DATI.LEZIONI;
  const celle = L.map((l, i) => {
    const fatta = i < S.lezioniFatte, on = i === S.lezione;
    return T(`lezione:${i}`, l.nome, `<span class="n">${fatta ? SEGNI.fatto : i + 1}</span><b>${esc(l.nome)}</b>${on ? pt('lime') : ''}`,
      `a-lez${fatta ? ' fatta' : ''}${on ? ' on' : ''}`);
  }).join('');
  const seg = L.map((_, i) => `<i class="${i < S.lezioniFatte ? 'f' : ''}${i === S.lezione ? ' o' : ''}"></i>`).join('');
  return pagina('allenamento', `
    <div class="a-lezioni">${celle}</div>
    ${via('inizia-lezione', `Inizia: ${L[S.lezione].nome}`, `Inizia: ${esc(L[S.lezione].nome)}`, 'data-primo')}`,
  { tit: titolo('Allenamento', ic('allenamento')), sotto: `<span>Una lezione alla volta · ${S.lezioniFatte} di ${L.length} fatte</span><span class="a-seg">${seg}</span>` });
}

// ---------- minigiochi ----------
function minigiochi(S, c){
  const M = c.DATI.MINIGIOCHI, m = M.find(x => x.id === S.minigioco) || M[0];
  const voci = M.map(x => barra(`mini:${x.id}`, x.nome, `${esc(x.nome)}${x.id === m.id ? pt('lime') : ''}`, ic(x.icona), `a-mini${x.id === m.id ? ' on' : ''}`, x.id === m.id ? 'data-primo' : '')).join('');
  return pagina('minigiochi', `
    <nav class="a-minis">${voci}</nav>
    <div class="a-scheda-mini">
      <div class="dato">${esc(m.dato)}</div>
      <h2>${esc(m.nome)}</h2>
      <p>${esc(m.breve)}</p>
      ${via('gioca-mini', 'Gioca', 'Gioca')}
    </div>`,
  { tit: titolo('Minigiochi', ic('minigiochi')) });
}

// ---------- spogliatoio ----------
function spogliatoio(S, c){
  const cat = S.categoria, scelto = S.cosmetici[cat];
  const tabs = c.DATI.CATEGORIE.map(k => T(`cat:${k.id}`, k.nome, k.nome, `a-scheda-tab${k.id === cat ? ' on' : ''}`)).join('');
  const ogg = c.DATI.COSMETICI[cat].map(x => T(`cosm:${cat}:${x.id}`, x.nome,
    `<span class="sw${x.colore ? '' : ' base'}" style="${x.colore ? `background:${x.colore}` : `--pc:${coloreP(c, S.anteprima)}`}"></span><b>${esc(x.nome)}</b>${x.id === scelto ? pt('lime') : ''}`,
    `a-ogg${x.id === scelto ? ' on' : ''}`, x.id === scelto ? 'data-primo' : '')).join('');
  return pagina('spogliatoio', `
    <div class="a-tabs">${tabs}</div>
    <div class="a-oggetti">${ogg}</div>
    <div class="a-terzo a-terzo-s" style="--pc:${coloreP(c, S.anteprima)}"><span class="ruolo">Il tuo personaggio</span>
      <div class="nome">${T('pers:prec', 'Personaggio precedente', SEGNI.sx, 'a-frec')}<b>${esc(nomeP(c, S.anteprima))}</b>${T('pers:succ', 'Personaggio successivo', SEGNI.dx, 'a-frec')}</div></div>`,
  { tit: titolo('Spogliatoio', ic('spogliatoio')) });
}

// ---------- classifiche ----------
function classifiche(S, c){
  const tab = S.tabClassifica;
  const tabs = [['oggi', 'Oggi'], ['settimana', 'Settimana']].map(([id, n]) => T(`tab:${id}`, n, n, `a-scheda-tab${tab === id ? ' on' : ''}`, tab === id ? 'data-primo' : '')).join('');
  const righe = c.DATI.CLASSIFICA[tab].map((r, i) => {
    const col = coloreP(c, r.pers || S.io);
    return `<div class="a-cl${r.tu ? ' tu' : ''}${i === 0 ? ' primo' : ''}"><i class="pos">${i + 1}</i><span class="sw" style="background:${col}"></span><b>${esc(r.nome)}</b><i class="num">${r.kmh}</i><i class="num">${r.scambio}</i></div>`;
  }).join('');
  return pagina('classifiche', `
    <div class="a-tabs a-tabs-cl">${tabs}</div>
    <div class="a-tab a-tab-cl"><div class="a-cl h"><i class="pos"></i><span class="sw"></span><b></b><i class="num">km/h</i><i class="num">scambio</i></div>${righe}</div>
    <div class="a-nota">Dati di esempio</div>`,
  { tit: titolo('Classifiche', ic('classifiche')) });
}

// ---------- opzioni ----------
function opzioni(S){
  const o = S.opzioni;
  const vol = k => `<div class="a-celle">${T(`opz:${k}:-10`, `${k === 'musica' ? 'Musica' : 'Effetti'} –`, SEGNI.meno, 'a-frec')}
    <span class="a-metro">${Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.round(o[k]/10) ? 'f' : ''}"></i>`).join('')}</span><b class="a-val">${o[k]}</b>
    ${T(`opz:${k}:10`, `${k === 'musica' ? 'Musica' : 'Effetti'} +`, SEGNI.piu, 'a-frec')}</div>`;
  const sw = (k, voce, on, primo = '') => T(`opz:${k}`, `${voce}: ${on ? 'sì' : 'no'}`, `<span class="${on ? '' : 'on'}">No</span><span class="${on ? 'on' : ''}">Sì</span>`, 'a-sw', primo);
  return pagina('opzioni', `
    <div class="a-tab a-tab-opz">
      <div class="a-riga"><span class="a-lab">Musica</span>${vol('musica')}</div>
      <div class="a-riga"><span class="a-lab">Effetti</span>${vol('effetti')}</div>
      <div class="a-riga"><span class="a-lab">Sottotitoli della voce</span><div class="a-celle">${sw('sottotitoli', 'Sottotitoli della voce', o.sottotitoli, 'data-primo')}</div></div>
      <div class="a-riga"><span class="a-lab">Riduci movimento</span><div class="a-celle">${sw('movimento', 'Riduci movimento', o.movimento)}</div></div>
      <div class="a-riga"><span class="a-lab">Grafica</span><div class="a-celle">${['Alta', 'Media', 'Bassa'].map(g => T(`opz:grafica:${g}`, g, `${o.grafica === g ? '<span class="a-pt lime"></span>' : ''}${g}`, `a-cel${o.grafica === g ? ' on' : ''}`)).join('')}</div></div>
    </div>
    ${barra('opz:ricalibra', 'Ricentra il telefono', 'Ricentra il telefono', ic('telefono'), 'a-media a-ricentra')}`,
  { tit: titolo('Opzioni', ic('opzioni')) });
}

export const pagine = { avvio, collega, menu, personaggio, pronti, indue, sfida, allenamento, minigiochi, spogliatoio, classifiche, opzioni };
export { C };
