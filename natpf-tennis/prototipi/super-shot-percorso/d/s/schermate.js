// Versione unica · schermate nuove o cambiate rispetto a J (scelte dell'utente del 02/12/2026,
// docs/super-shot-ui/scelte-percorso.md). Stile e pezzi di J; impaginazioni di I dove l'utente le ha scelte.
//  - menu: «In due qui» esce; «Sfida un amico» contiene Stesso schermo e Online; le Palline (monete) in alto
//  - personaggio: 6 liberi, 5 con il lucchetto e il traguardo (si possono guardare, non scegliere)
//  - sfida: due modi; Stesso schermo con i due posti come «In due qui» di I, Online come la sfida di J
//  - allenamento: livelli Base, Medio, Avanzato
//  - spogliatoio: impaginazione di I (personaggio grande a sinistra, lista a destra), prezzi e lucchetti, Salva
//  - fine: premio della partita (Palline, sblocchi, prossimo traguardo) sotto l'esito
import { C, logo, ic, icp, esc, T, testa, indietro, stato, SPUNTA, FRECCIA } from '../j/comuni.js';
import { QR } from '../../base.js';
import { PERSONAGGI, COSMETICI, CATEGORIE, LEZIONI, personaggio as pers } from '../../dati.js';
import { MONETA, libero, traguardo, oggetto, LIVELLI, livelloDi } from './progressi.js';

const MAIUSC = s => String(s).toUpperCase();
const LUCCHETTO = '<svg class="s-lucch" viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="21" width="30" height="21" rx="3" fill="currentColor"/><path d="M15 21 v-6 a9 9 0 0 1 18 0 v6" fill="none" stroke="currentColor" stroke-width="6"/></svg>';
const PALLINA = '<i class="s-pallina" aria-hidden="true"></i>';
export const monete = S => `<span class="s-monete">${PALLINA}<b>${S.monete ?? 0}</b><span>${MONETA}</span></span>`;

// ---------- menu: quello di J senza «In due qui», con le Palline ----------
const tile = (act, voce, testo, cls, icon) => T(act, voce, `<span class="ic">${ic(icon)}</span><span class="txt">${testo}</span>`, `j-tile ${cls}`);
export function menu(S){
  return `<div class="j-ui j-menu s-menu">
    <div class="j-logo">${logo('menu')}</div>
    <div class="j-alto">${monete(S)}${stato(S)}${T('vai:opzioni', 'Opzioni', `${ic('opzioni')}<span>OPZIONI</span>`, 'j-opz')}</div>
    <div class="j-info via" aria-live="polite"><span class="v"></span><span class="d"></span></div>
    <div class="j-striscia"><nav class="j-fila">
      ${T('gioca', 'Gioca', `<span class="ic">${icp('gioca')}</span><span class="txt">GIOCA</span><span class="sub">Contro il computer</span>`, 'j-tile j-gioca', 'data-primo')}
      ${T('modo:sfida', 'Sfida un amico', `<span class="ic">${ic('sfida')}</span><span class="txt">SFIDA UN<br>AMICO</span><span class="sub">Qui o online</span>`, 'j-tile grande s-sfida-tile')}
      <div class="j-quattro">
        ${tile('vai:allenamento', 'Allenamento', 'ALLENAMENTO', 'pic', 'allenamento')}
        ${tile('vai:minigiochi', 'Minigiochi', 'MINIGIOCHI', 'pic', 'minigiochi')}
        ${tile('vai:spogliatoio', 'Spogliatoio', 'SPOGLIATOIO', 'pic', 'spogliatoio')}
        ${tile('vai:classifiche', 'Classifiche', 'CLASSIFICHE', 'pic', 'classifiche')}
      </div>
    </nav></div>
  </div>`;
}

// ---------- scelta del personaggio: i bloccati si vedono (anteprima 3D) ma non si scelgono ----------
const richiesta = (S, id) => { const t = libero(S, id) ? null : traguardo(S, id);
  return t ? `<span class="s-req">${LUCCHETTO}<span>${esc(t.testo)}</span><b>${t.n}/${t.ob}</b></span>` : ''; };
export function personaggio(S){
  const p = pers(S.anteprima), n = PERSONAGGI.filter(x => libero(S, x.id)).length;
  return `<div class="j-ui j-scelta" style="--j-pers:${p.colore}">${testa('Scegli il personaggio')}${indietro()}
    <div class="j-cartellino"><i class="col"></i><b data-nome-anteprima>${esc(p.nome)}</b><div class="s-req-box" data-req>${richiesta(S, S.anteprima)}</div></div>
    <div class="s-conta">${n} di ${PERSONAGGI.length} sbloccati</div>
    <div class="j-striscia j-str-pers"><div class="j-griglia-pers">
      ${PERSONAGGI.map(x => { const ok = libero(S, x.id);
        return T(`scegli:${x.id}`, ok ? x.nome : `${x.nome} · bloccato`, `<i class="col" style="background:${x.colore}"></i><span>${esc(x.nome)}</span>${ok ? '' : LUCCHETTO}`, `j-btn j-pers${ok ? '' : ' s-chiuso'}`, `data-anteprima="${x.id}" ${x.id === S.anteprima ? 'data-primo' : ''}`); }).join('')}
    </div></div>
  </div>`;
}
export function aggiornaRichiesta(S, tv){ const box = tv.querySelector('[data-req]'); if (box) box.innerHTML = richiesta(S, S.anteprima); }

// ---------- sfida un amico: due modi ----------
export function sfida(S){
  const qui = S.sfidaModo !== 'online';
  const scheda = (id, nome, icn) => T(`sfida-modo:${id}`, nome, `${ic(icn)}<span>${nome}</span>`, `j-scheda s-modo${(id === 'stesso') === qui ? ' on' : ''}`);
  const schede = `<div class="s-modi">${scheda('stesso', 'Stesso schermo', 'indue')}${scheda('online', 'Online', 'sfida')}</div>`;
  if (!qui){
    const ok = S.amico === 'collegato';
    return `<div class="j-ui">${testa('Sfida un amico')}${indietro()}${schede}
      <div class="j-pann j-sfida s-sfida-online">
        <span class="j-et">Mandagli il link</span>
        <div class="j-link">${esc(S.link)}</div>
        <div class="j-codice-riga"><span class="j-et">codice</span><span class="j-codice grande">${esc(S.codice)}</span></div>
        <div class="riga">${T('copia', 'Copia link', `<span>Copia link</span>`, 'j-btn', 'data-primo')}${T('condividi', 'Condividi', `${ic('sfida')}<span>Condividi</span>`, 'j-btn')}</div>
        <div class="j-amico${ok ? ' ok' : ''}"><span class="pt"></span><span>Amico: ${ok ? 'collegato' : 'in attesa…'}</span></div>
        ${T('vai:personaggio', 'Avanti', `<span class="ic">${icp('gioca')}</span><span class="txt">Avanti</span>`, 'j-prim j-avanti-sfida')}
      </div>
    </div>`;
  }
  // stesso schermo: i due posti come «In due qui» di I (metà sinistra il Giocatore 1, metà destra il Giocatore 2)
  const ok = S.p2 === 'pronto', p1 = pers(S.io), p2 = pers(S.avversario);
  return `<div class="j-ui">${testa('Sfida un amico')}${indietro()}${schede}
    <div class="s-posti">
      <div class="s-posto" style="--c:${p1.colore}"><span class="num">1</span><div class="tx"><h2>Giocatore 1</h2><b>${esc(MAIUSC(p1.nome))}</b>
        <span class="st"><span class="pt"></span>Telefono collegato</span></div></div>
      <div class="s-posto${ok ? '' : ' attesa'}" style="--c:${ok ? p2.colore : C.cemento}"><span class="num">2</span>
        ${ok ? '' : `<div class="j-qr">${QR()}</div>`}
        <div class="tx"><h2>Giocatore 2</h2>${ok ? `<b>${esc(MAIUSC(p2.nome))}</b>` : ''}
        <span class="st${ok ? '' : ' attesa'}"><span class="pt"></span>${ok ? 'Telefono collegato' : 'Inquadra il QR con il secondo telefono'}</span></div></div>
    </div>
    <div class="s-azione-due">${ok
      ? T('vai:personaggio', 'Avanti', `<span class="ic">${icp('gioca')}</span><span class="txt">AVANTI</span>`, 'j-prim', 'data-primo')
      : T('p2', 'Simula: secondo telefono', `${ic('telefono')}<span>Simula: secondo telefono</span>`, 'j-btn', 'data-primo')}</div>
  </div>`;
}

// ---------- allenamento: tre livelli, le lezioni del livello scelto ----------
export function allenamento(S){
  const L = LIVELLI.find(l => l.id === S.livello) || LIVELLI[0];
  const fatti = l => l.lezioni.filter(i => i < S.lezioniFatte).length;
  const sel = LEZIONI[S.lezione] || LEZIONI[L.lezioni[0]];
  const liv = l => { const f = fatti(l), tutto = f === l.lezioni.length;
    return T(`livello:${l.id}`, `Livello ${l.nome}`, `<span class="nm">${l.nome}</span><span class="br">${esc(l.breve)}</span>
      <span class="pr"><span class="barra">${l.lezioni.map((_, k) => `<i class="${k < f ? 'f' : ''}"></i>`).join('')}</span><b>${tutto ? SPUNTA : `${f} di ${l.lezioni.length}`}</b></span>`,
      `j-btn s-liv${l.id === L.id ? ' on' : ''}${tutto ? ' fatto' : ''}`); };
  return `<div class="j-ui">${testa('Allenamento')}${indietro()}
    <div class="j-pann s-allena">
      <div class="s-livelli">${LIVELLI.map(liv).join('')}</div>
      <div class="s-lez-lista">${L.lezioni.map(i => { const l = LEZIONI[i], f = i < S.lezioniFatte;
        return T(`lezione:${i}`, l.nome, `<span class="n">${L.lezioni.indexOf(i) + 1}</span><span class="tx">${l.nome}</span>${f ? SPUNTA : ''}`, `j-btn j-lez${i === S.lezione ? ' on' : ''}${f ? ' fatta' : ''}`); }).join('')}</div>
      ${T('inizia-lezione', `Inizia: ${sel.nome}`, `<span class="ic">${icp('gioca')}</span><span class="txt">Inizia: ${sel.nome}</span>`, 'j-prim j-inizia-lez', 'data-primo')}
    </div>
  </div>`;
}

// ---------- spogliatoio: impaginazione di I in stile J ----------
// conto della prova: oggetti provati che non sono tuoi (da comprare o speciali) e personaggio bloccato
export function contoProva(S){
  const daComprare = [], speciali = [];
  for (const k of CATEGORIE){ const id = S.cosmetici[k.id], o = oggetto(S, k.id, id); if (o.stato === 'compra') daComprare.push({ cat: k.id, id, prezzo: o.prezzo }); else if (o.stato === 'speciale') speciali.push(o.testo); }
  const totale = daComprare.reduce((a, x) => a + x.prezzo, 0);
  const bloccato = !libero(S, S.anteprima) ? traguardo(S, S.anteprima) : null;
  const uguale = S.anteprima === S.salvato?.io && CATEGORIE.every(k => S.cosmetici[k.id] === S.salvato?.cosmetici?.[k.id]);
  return { daComprare, speciali, totale, bloccato, uguale };
}
export function spogliatoio(S){
  const p = pers(S.anteprima), cat = S.categoria, L = COSMETICI[cat] || [];
  const conto = contoProva(S);
  let salva;
  if (conto.bloccato) salva = T('salva', 'Salva · personaggio bloccato', `${LUCCHETTO}<span class="txt">Si sblocca giocando</span>`, 'j-prim s-salva no');
  else if (conto.speciali.length) salva = T('salva', 'Salva · oggetto speciale', `${LUCCHETTO}<span class="txt">Oggetto da traguardo</span>`, 'j-prim s-salva no');
  else if (conto.totale > (S.monete || 0)) salva = T('salva', 'Salva · Palline insufficienti', `${PALLINA}<span class="txt">Ti mancano ${conto.totale - S.monete}</span>`, 'j-prim s-salva no');
  else if (conto.totale) salva = T('salva', `Compra e salva · ${conto.totale}`, `<span class="txt">Compra e salva</span><span class="s-prezzo">${PALLINA}${conto.totale}</span>`, 'j-prim s-salva');
  else salva = T('salva', 'Salva', `<span class="ic">${SPUNTA}</span><span class="txt">${conto.uguale ? 'Salvato' : 'Salva'}</span>`, `j-prim s-salva${conto.uguale ? ' fatto' : ''}`);
  const riga = x => {
    const o = oggetto(S, cat, x.id), on = S.cosmetici[cat] === x.id, col = x.colore || (cat === 'racchetta' ? C.inch : p.colore);
    const dx = o.stato === 'tuo' ? (on ? SPUNTA : '<span class="s-tuo">Tuo</span>') : o.stato === 'compra' ? `<span class="s-prezzo">${PALLINA}${o.prezzo}</span>` : `<span class="s-spec">${LUCCHETTO}</span>`;
    return T(`cosm:${cat}:${x.id}`, o.stato === 'speciale' ? `${x.nome} · ${o.testo}` : x.nome, `<i class="cp${x.colore ? '' : ' suo'}" style="--cp:${col}"></i><span class="tx">${x.nome}${o.stato === 'speciale' && on ? `<small>${esc(o.testo)}</small>` : ''}</span>${dx}`,
      `j-btn s-ogg${on ? ' on' : ''}${o.stato !== 'tuo' ? ' prova' : ''}`, on ? 'data-primo' : '');
  };
  return `<div class="j-ui s-spoglia">${testa('Spogliatoio')}
    <div class="j-alto j-alto-ind">${monete(S)}${indietro()}</div>
    <div class="s-sotto-sx">
      ${conto.bloccato ? `<div class="s-req-sp">${LUCCHETTO}<span>${esc(conto.bloccato.testo)}</span><b>${conto.bloccato.n}/${conto.bloccato.ob}</b></div>` : `<div class="s-tag${conto.uguale ? '' : ' prova'}">${conto.uguale ? 'Giochi con questo' : 'In prova: non ancora salvato'}</div>`}
      <div class="s-nome-pers" style="--c:${p.colore}">${T('pers:prec', '‹', FRECCIA('sx'), 'j-btn j-quadro')}<b>${esc(MAIUSC(p.nome))}</b>${T('pers:succ', '›', FRECCIA('dx'), 'j-btn j-quadro')}</div>
    </div>
    <div class="j-pann s-lista">
      <div class="j-schede">${CATEGORIE.map(k => T(`cat:${k.id}`, k.nome, `<span>${k.nome}</span>`, `j-scheda${cat === k.id ? ' on' : ''}`)).join('')}</div>
      <div class="s-oggetti">${L.map(riga).join('')}</div>
      ${salva}
    </div>
  </div>`;
}

// ---------- premio della partita (sotto l'esito, nelle due varianti della fine) ----------
export function premio(S){
  const u = S.ultima || {}; if (u.monete === undefined) return '';
  const nuovi = (u.nuovi || []).map(id => `<div class="s-nuovo" style="--c:${pers(id).colore}"><span class="j-et">Hai sbloccato</span><b>${esc(MAIUSC(pers(id).nome))}</b></div>`).join('');
  const pr = u.prossimo;
  return `<div class="s-premio">
    <div class="s-guad">${PALLINA}<b>+${u.monete}</b><span>${MONETA} · ora ne hai ${S.monete}</span></div>
    ${nuovi}
    ${pr && !nuovi ? `<div class="s-pross"><span class="j-et">Prossimo personaggio</span><div class="r"><i class="col" style="background:${pers(pr.id).colore}"></i><b>${esc(pers(pr.id).nome)}</b><span>${esc(pr.testo)}</span></div>
      <span class="barra"><i style="width:${Math.round(100*pr.n/pr.ob)}%"></i></span><span class="n">${pr.n} di ${pr.ob}</span></div>` : ''}
  </div>`;
}
export { livelloDi };
