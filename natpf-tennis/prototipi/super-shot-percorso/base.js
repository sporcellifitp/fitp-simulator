// Modelli di base delle schermate: neutri e funzionanti. Fissano contenuti, dati e azioni di ogni schermata; ogni
// direzione li sostituisce con i suoi (stesse azioni `data-act`, stessi dati) e il suo linguaggio grafico.
// Azioni (motore.js): vai:<schermata> · gioca · modo:<cpu|indue|sfida> · indietro · scegli · pers:<prec|succ|id> ·
// avversario:<prec|succ> · velocita:<Lenta|Media|Veloce> · durata:<1|2|3> · inizia · copia · condividi · lezione:<i> ·
// inizia-lezione · mini:<id> · gioca-mini · cat:<id> · cosm:<cat>:<id> · tab:<oggi|settimana> · opz:<chiave>[:valore] ·
// pausa · riprendi · lascia · lascia-no · lascia-si · rivincita · menu · avanti-lezione · p2 · senza-telefono · avvia.
// Ogni bersaglio: data-t, data-act, data-voce; il primo fuoco: data-primo. Nella scelta del personaggio i riquadri hanno
// data-anteprima="<id>" (il 3D cambia quando prendono il fuoco).
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const btn = (act, testo, extra = '', cls = 'b-btn') => `<div class="${cls}" data-t data-act="${act}" data-voce="${esc(testo)}" ${extra}>${testo}</div>`;
const indietro = () => btn('indietro', '‹ Indietro', '', 'b-btn b-ind');

export const QR = (n = 25) => {   // QR di prova (disegno, non si legge)
  let r = ''; let seed = 7; const rnd = () => (seed = (seed*9301 + 49297) % 233280)/233280;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){
    const finder = (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    const on = finder ? ((x % (n - 7 === x ? 1 : 1)) >= 0 && (Math.max(Math.abs((x < 7 ? x : x - (n - 7)) - 3), Math.abs((y < 7 ? y : y - (n - 7)) - 3)) !== 2)) : rnd() > 0.52;
    if (on) r += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`;
  }
  return `<svg viewBox="0 0 ${n} ${n}" class="qr" shape-rendering="crispEdges" fill="currentColor" aria-label="Codice QR di prova">${r}</svg>`;
};

export const base = {
  css: `
  #tv .b{position:absolute;inset:0;padding:64px 96px;color:#fff;font:500 30px/1.3 system-ui,sans-serif;display:flex;flex-direction:column;gap:24px}
  #tv .b h1{font:800 76px/1 system-ui,sans-serif;margin:0}
  #tv .b .b-riga{display:flex;gap:16px;flex-wrap:wrap;align-items:center}
  #tv .b-btn{display:inline-flex;align-items:center;gap:12px;min-height:84px;padding:0 30px;background:rgba(0,0,0,.55);color:#fff;font:700 36px/1 system-ui,sans-serif;border:3px solid transparent}
  #tv .b-btn.fuoco{border-color:#C8F031;background:#000}
  #tv .b-btn.on{background:#C8F031;color:#111}
  #tv .b-hud{position:absolute;left:96px;top:54px;display:flex;gap:16px;align-items:center;background:rgba(0,0,0,.6);color:#fff;font:700 40px/1 system-ui,sans-serif;padding:14px 20px}
  #tv .b-msg{font:800 90px/1 system-ui,sans-serif;color:#fff;text-shadow:0 4px 0 #000}
  #tv .qr{width:360px;height:360px;background:#fff;color:#111;padding:18px}
  `,
  avvio: (S, c) => `<div class="b" style="align-items:center;justify-content:center"><div style="width:560px">${c.logo('grande')}</div>${btn('avvia', 'Tocca o premi Invio per iniziare', 'data-primo')}</div>`,
  collega: (S) => `<div class="b"><h1>Collega il telefono</h1><div class="b-riga">${QR()}<ol><li${S.telefono === 'spento' ? ' class="on"' : ''}>Inquadra il QR con il telefono</li><li${S.telefono === 'scan' ? ' class="on"' : ''}>Tocca «Attiva»</li><li${S.telefono === 'attiva' ? ' class="on"' : ''}>Punta la TV e tocca</li></ol></div><p>supershot.gg/tv · codice ${S.codice}</p>${btn('senza-telefono', 'Senza telefono', 'data-primo')}</div>`,
  menu: (S, c) => `<div class="b"><div style="width:300px">${c.logo('menu')}</div>
    ${btn('gioca', 'GIOCA · Contro il computer', 'data-primo')}${btn('modo:indue', 'IN DUE QUI')}${btn('modo:sfida', 'SFIDA UN AMICO')}
    <div class="b-riga">${btn('vai:allenamento', 'ALLENAMENTO')}${btn('vai:minigiochi', 'MINIGIOCHI')}${btn('vai:spogliatoio', 'SPOGLIATOIO')}${btn('vai:classifiche', 'CLASSIFICHE')}${btn('vai:opzioni', 'OPZIONI')}</div></div>`,
  personaggio: (S, c) => `<div class="b"><h1>Scegli il personaggio</h1><p data-nome-anteprima>${c.personaggio(S.anteprima).nome}</p><div class="b-riga">${c.DATI.PERSONAGGI.map(p => btn(`scegli:${p.id}`, p.nome, `data-anteprima="${p.id}" ${p.id === S.anteprima ? 'data-primo' : ''}`)).join('')}</div>${indietro()}</div>`,
  pronti: (S, c) => `<div class="b"><h1>Pronti a giocare</h1>
    <p>${c.personaggio(S.io).nome} contro ${c.personaggio(S.avversario).nome} ${S.modo === 'indue' ? '(Giocatore 2)' : S.modo === 'sfida' ? '(amico)' : '(computer)'}</p>
    <div class="b-riga">Avversario ${btn('avversario:prec', '‹')}${btn('avversario:succ', '›')}</div>
    <div class="b-riga">Velocità ${c.DATI.VELOCITA.map(v => btn(`velocita:${v}`, v, '', `b-btn${S.velocita === v ? ' on' : ''}`)).join('')}</div>
    <div class="b-riga">Durata ${c.DATI.DURATE.map(d => btn(`durata:${d.id}`, d.nome, '', `b-btn${S.durata === d.id ? ' on' : ''}`)).join('')}</div>
    <p>Telefono pronto</p><div class="b-riga">${btn('inizia', 'SI GIOCA', 'data-primo')}${indietro()}</div></div>`,
  indue: (S) => `<div class="b"><h1>In due qui</h1><div class="b-riga"><div>Giocatore 1 · telefono collegato</div><div>Giocatore 2 · ${S.p2 === 'pronto' ? 'telefono collegato' : 'inquadra il secondo QR'}</div></div>${S.p2 === 'pronto' ? btn('vai:personaggio', 'Avanti', 'data-primo') : btn('p2', 'Simula: secondo telefono', 'data-primo')}${indietro()}</div>`,
  sfida: (S) => `<div class="b"><h1>Sfida un amico</h1><p>Mandagli il link: ${S.link} · codice ${S.codice}</p><div class="b-riga">${btn('copia', 'Copia link', 'data-primo')}${btn('condividi', 'Condividi')}</div><p>Amico: ${S.amico === 'collegato' ? 'collegato' : 'in attesa…'}</p>${btn('vai:personaggio', 'Avanti')}${indietro()}</div>`,
  allenamento: (S, c) => { const L = c.DATI.LEZIONI; return `<div class="b"><h1>Allenamento</h1><p>Una lezione alla volta · ${S.lezioniFatte} di ${L.length} fatte</p><div class="b-riga">${L.map((l, i) => btn(`lezione:${i}`, `${i + 1}. ${l.nome}${i < S.lezioniFatte ? ' ✓' : ''}`, i === S.lezione ? '' : '', `b-btn${i === S.lezione ? ' on' : ''}`)).join('')}</div>${btn('inizia-lezione', `Inizia: ${L[S.lezione].nome}`, 'data-primo')}${indietro()}</div>`; },
  minigiochi: (S, c) => `<div class="b"><h1>Minigiochi</h1><div class="b-riga">${c.DATI.MINIGIOCHI.map(m => btn(`mini:${m.id}`, m.nome, m.id === S.minigioco ? 'data-primo' : '', `b-btn${m.id === S.minigioco ? ' on' : ''}`)).join('')}</div><p>${c.DATI.MINIGIOCHI.find(m => m.id === S.minigioco).breve}</p>${btn('gioca-mini', 'Gioca')}${indietro()}</div>`,
  spogliatoio: (S, c) => `<div class="b"><h1>Spogliatoio</h1><div class="b-riga">${btn('pers:prec', '‹')}<b>${c.personaggio(S.io).nome}</b>${btn('pers:succ', '›')}</div><div class="b-riga">${c.DATI.CATEGORIE.map(k => btn(`cat:${k.id}`, k.nome, '', `b-btn${S.categoria === k.id ? ' on' : ''}`)).join('')}</div><div class="b-riga">${c.DATI.COSMETICI[S.categoria].map(x => btn(`cosm:${S.categoria}:${x.id}`, x.nome, S.cosmetici[S.categoria] === x.id ? 'data-primo' : '', `b-btn${S.cosmetici[S.categoria] === x.id ? ' on' : ''}`)).join('')}</div>${indietro()}</div>`,
  classifiche: (S, c) => `<div class="b"><h1>Classifiche</h1><div class="b-riga">${btn('tab:oggi', 'Oggi', S.tabClassifica === 'oggi' ? 'data-primo' : '', `b-btn${S.tabClassifica === 'oggi' ? ' on' : ''}`)}${btn('tab:settimana', 'Settimana', '', `b-btn${S.tabClassifica === 'settimana' ? ' on' : ''}`)}</div><ol>${c.DATI.CLASSIFICA[S.tabClassifica].map(r => `<li>${r.nome} · ${r.kmh} km/h · scambio ${r.scambio}</li>`).join('')}</ol><p>Dati di esempio</p>${indietro()}</div>`,
  opzioni: (S, c) => { const o = S.opzioni; return `<div class="b"><h1>Opzioni</h1>
    <div class="b-riga">Musica ${o.musica} ${btn('opz:musica:-10', '–')}${btn('opz:musica:10', '+')}</div>
    <div class="b-riga">Effetti ${o.effetti} ${btn('opz:effetti:-10', '–')}${btn('opz:effetti:10', '+')}</div>
    <div class="b-riga">${btn('opz:sottotitoli', `Sottotitoli della voce: ${o.sottotitoli ? 'sì' : 'no'}`, 'data-primo')}${btn('opz:movimento', `Riduci movimento: ${o.movimento ? 'sì' : 'no'}`)}</div>
    <div class="b-riga">Grafica ${['Alta', 'Media', 'Bassa'].map(g => btn(`opz:grafica:${g}`, g, '', `b-btn${o.grafica === g ? ' on' : ''}`)).join('')}</div>
    <div class="b-riga">${btn('opz:ricalibra', 'Ricentra il telefono')}${indietro()}</div></div>`; },
  hud: (S) => { const P = S.partita; if (!P) return ''; return `<div class="b-hud"><span>${P.servizio === 0 ? '●' : ''} ${P.nomi[0]} ${P.game[0]} ${P.testoPunti[0]}</span><span>${P.servizio === 1 ? '●' : ''} ${P.nomi[1]} ${P.game[1]} ${P.testoPunti[1]}</span><span>Aura ${P.aura}%</span>${P.suggerimento ? `<span>${P.suggerimento}</span>` : ''}</div><div class="b-btn" style="position:absolute;right:96px;top:54px" data-t data-act="pausa" data-voce="Pausa">II Pausa</div>`; },
  messaggio: (testo, tipo) => `<div class="b-msg ${tipo}">${testo}</div>`,
  pausa: (S) => `<div class="b" style="background:rgba(0,0,0,.6);align-items:center;justify-content:center"><h1>Pausa</h1>${S.conferma ? `<p>Lasci la partita? Il risultato non conta.</p><div class="b-riga">${btn('lascia-no', 'No, resto', 'data-primo')}${btn('lascia-si', 'Sì, esci')}</div>` : `${btn('riprendi', 'Riprendi', 'data-primo')}${btn('vai:opzioni', 'Opzioni')}${btn('lascia', 'Lascia la partita')}`}</div>`,
  fine: (S, c) => { const u = S.ultima || {}; const st = u.stats || {}; if (u.modo === 'lezione') return `<div class="b"><h1>${u.vinta ? 'Lezione completata' : 'Riprova la lezione'}</h1><p>${u.lezione?.nome}: ${u.fatti} di ${u.lezione?.obiettivo}</p>${btn('avanti-lezione', 'Lezione successiva', 'data-primo')}${btn('rivincita', 'Ripeti')}${btn('menu', 'Menu')}</div>`;
    return `<div class="b"><h1>${u.vinta ? 'Hai vinto' : 'Ha vinto ' + c.personaggio(u.avversario).nome}</h1><p>${(u.game || []).join(' – ')} · colpi perfetti ${st.perfetti ?? 0} · colpo più veloce ${st.kmh ?? 0} km/h · scambio più lungo ${st.scambioMax ?? 0}</p><div class="b-riga">${btn('rivincita', 'Rivincita', 'data-primo')}${btn('vai:personaggio', 'Cambia personaggio')}${btn('menu', 'Menu')}</div></div>`; },
};
