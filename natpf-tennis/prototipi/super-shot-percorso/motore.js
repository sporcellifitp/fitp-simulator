// Super Shot · percorso completo delle direzioni scelte (A · Diretta, J · Stadio, I · Studio).
// Motore comune: TV virtuale 1920 × 1080, puntatore con calamita (mouse, frecce, telefono simulato), navigazione con
// Indietro, azioni, scena 3D per schermata, partita giocabile, telefono con la struttura del prototipo C.
// Contratto di una direzione (d/<id>.js, export default) in LEGGIMI.md.
import { creaScena, PERSONAGGI as IDS } from './scena.js';
import { icona } from './icone.js';
import * as DATI from './dati.js';
import { creaPartita } from './partita.js';
import { base } from './base.js';

const DIREZIONI = ['s', 'a', 'j', 'i'];   // s = versione unica (base J, con I e A dentro), scelta dell'utente del 02/12
const SCHERMATE = ['avvio', 'collega', 'menu', 'personaggio', 'pronti', 'indue', 'sfida', 'allenamento', 'minigiochi', 'spogliatoio', 'classifiche', 'opzioni', 'partita', 'pausa', 'fine'];
const NOMI_SCHERMATE = { avvio: 'Avvio', collega: 'Collega il telefono', menu: 'Menu principale', personaggio: 'Scelta del personaggio', pronti: 'Pronti a giocare', indue: 'In due qui', sfida: 'Sfida un amico', allenamento: 'Allenamento', minigiochi: 'Minigiochi', spogliatoio: 'Spogliatoio', classifiche: 'Classifiche', opzioni: 'Opzioni', partita: 'Partita', pausa: 'Pausa', fine: 'Fine partita' };
const $ = s => document.querySelector(s);
const tv = $('#tv'), wrap = $('#tv-wrap'), ui = $('#ui'), fondo = $('#fondo'), hudEl = $('#hud'), msgEl = $('#msg'), cursore = $('#cursore'), avviso = $('#avviso');
const sc = creaScena($('#scena')); sc.dimensiona(1920, 1080);
const moduli = new Map();
const carica = id => { if (!moduli.has(id)) moduli.set(id, import(`./d/${id}.js`).then(m => m.default).catch(e => { console.error('direzione', id, e); return null; })); return moduli.get(id); };
const stileDir = document.createElement('style'); document.head.appendChild(stileDir);
const fontFatti = new Set();
const VAR = {};   // varianti scelte nella barra (solo per le direzioni che le hanno: D.varianti)
let D = null, S = DATI.statoIniziale(), ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches, scala = 1, cfgCorrente = null;
const ctx = () => ({ icona, logo: v => D.logo(v), DATI, S, personaggio: DATI.personaggio });

// ---------- TV: entra intera (larghezza e altezza), anche a schermo intero ----------
function adatta(){
  const r = wrap.getBoundingClientRect(); if (!r.width || !r.height) return;
  scala = Math.min(r.width/1920, r.height/1080);
  tv.style.transform = `translate(${(r.width - 1920*scala)/2}px, ${(r.height - 1080*scala)/2}px) scale(${scala})`;
}
addEventListener('resize', adatta); document.addEventListener('fullscreenchange', () => requestAnimationFrame(adatta));
try { new ResizeObserver(adatta).observe(wrap); } catch {}
$('#intero').addEventListener('click', () => { try { if (document.fullscreenElement) document.exitFullscreen?.(); else wrap.requestFullscreen?.().catch(() => avvisa('Lo schermo intero non è disponibile qui')); } catch {} });

// ---------- barra ----------
$('#dirs').addEventListener('click', e => { const b = e.target.closest('[data-dir]'); if (b) location.hash = `${b.dataset.dir}-${S.schermata === 'pausa' ? 'partita' : S.schermata}`; });
const vaiSel = $('#vai'); vaiSel.innerHTML = SCHERMATE.map(s => `<option value="${s}">${NOMI_SCHERMATE[s]}</option>`).join('');
vaiSel.addEventListener('change', () => { location.hash = `${D.id}-${vaiSel.value}`; });
$('#movimento').addEventListener('click', () => { ridotto = !ridotto; S.opzioni.movimento = ridotto; applicaRidotto(); });
function applicaRidotto(){ $('#movimento').setAttribute('aria-pressed', ridotto); tv.classList.toggle('ridotto', ridotto); sc.ridotto(ridotto); }
$('#mostra-tel').addEventListener('click', () => { const v = document.body.classList.toggle('senza-tel'); $('#mostra-tel').setAttribute('aria-pressed', !v); requestAnimationFrame(adatta); });
$('#ricomincia').addEventListener('click', () => { const id = D?.id || 'a'; S = DATI.statoIniziale(); D?.statoIniziale?.(S); partita.ferma(); location.hash = `${id}-avvio`; vai('avvio', { sostituisci: true }); });

function avvisa(testo){ avviso.textContent = testo; avviso.classList.add('su'); clearTimeout(avvisa.t); avvisa.t = setTimeout(() => avviso.classList.remove('su'), 2000); }

// ---------- scena per schermata ----------
async function scenaPer(nome){
  const sch = { ...(D.scena?.schermate?.[nome] || {}) };
  const cfg = sch.cfg || D.scena?.base || {};
  const attoriBase = [{ id: S.io, x: 0, z: 0, ry: 0, stato: 'idle' }, { id: S.avversario, x: 1.2, z: 0, ry: 0, stato: 'idle' }];
  if (cfg !== cfgCorrente){
    cfgCorrente = cfg;
    await sc.imposta({ ...cfg, attori: attoriBase.map((a, i) => ({ ...a, ...(sch[`p${i}`] || {}) })) });
  }
  const idsVoluti = [nome === 'personaggio' || nome === 'spogliatoio' ? S.anteprima : S.io, S.modo === 'indue' && nome === 'pronti' ? S.avversario : S.avversario];
  for (const i of [0, 1]){
    const a = sc.attore(i); if (!a) continue;
    if (a.id !== idsVoluti[i]) await sc.cambia(i, idsVoluti[i]);
    const p = sch[`p${i}`];
    if (p){ if (p.x !== undefined) sc.sposta(i, p.x, p.z ?? a.z, nome === 'partita' ? 0 : 650, p.ry); if (p.stato) sc.stato(i, p.stato); sc.mostra(i, p.vis !== false); }
    else sc.mostra(i, i === 0);
  }
  if (sch.camera) sc.camera(sch.camera, ridotto ? 0 : (sch.durata ?? 900));
  const rq = S.cosmetici.racchetta, col = DATI.COSMETICI.racchetta.find(c => c.id === rq)?.colore;
  if (col) sc.racchettaColore(0, col);
}

// ---------- disegno delle schermate ----------
function tmpl(nome){ return D.schermate?.[nome] || base[nome]; }
let entraTimer = 0;
function disegna(entra = false){
  S.varianti = VAR;
  const nome = S.schermata;
  const prima = fuoco ? (fuoco.dataset.act || fuoco.dataset.voce) : null;
  if (D.fondo) fondo.innerHTML = typeof D.fondo === 'function' ? D.fondo(nome, S) : D.fondo;
  ui.innerHTML = nome === 'partita' ? '' : (tmpl(nome) ? tmpl(nome)(S, ctx()) : `<div style="padding:200px;color:#fff;font:700 60px sans-serif">${NOMI_SCHERMATE[nome]}</div>`);
  hudEl.innerHTML = (nome === 'partita' || nome === 'pausa') && S.partita ? (D.hud || base.hud)(S, ctx()) : '';
  tv.dataset.schermata = nome;
  if (entra){ tv.classList.add('entra'); clearTimeout(entraTimer); entraTimer = setTimeout(() => tv.classList.remove('entra'), 1200); }
  vaiSel.value = nome === 'pausa' ? 'pausa' : nome;
  misura();
  const stesso = prima && [...ui.querySelectorAll('[data-t]'), ...hudEl.querySelectorAll('[data-t]')].find(el => (el.dataset.act || el.dataset.voce) === prima);
  if (!entra && stesso) metti(stesso, true); else fuocoIniziale();
  telefono();
  D.dopoDisegno?.(S, { sc, tv });   // aggancio facoltativo della direzione dopo ogni ridisegno
}

// ---------- navigazione ----------
async function vai(nome, { sostituisci = false, dati } = {}){
  if (!SCHERMATE.includes(nome)) nome = 'menu';
  const da = S.schermata;
  if (!sostituisci && da !== nome && da !== 'pausa' && nome !== 'pausa') S.storia.push(da);
  if (da === 'pausa' && nome === 'opzioni') S.daPausa = true;   // da Pausa → Opzioni, Indietro torna alla pausa
  else if (nome !== 'opzioni') S.daPausa = false;
  if (da === 'partita' && nome !== 'pausa') partita.ferma();
  S.schermata = nome;
  if (nome === 'partita' && !partita.attiva) avviaPartita(dati?.modo || (S.modo === 'lezione' ? 'lezione' : 'partita'));
  if (D.transizione && !ridotto && da !== nome){ tv.classList.add(D.transizione); setTimeout(() => tv.classList.remove(D.transizione), 450); }
  disegna(true);
  if (location.hash !== `#${D.id}-${nome}`) history.replaceState(null, '', `#${D.id}-${nome}`);
  await scenaPer(nome === 'pausa' ? 'partita' : nome);
  D.dopoDisegno?.(S, { sc, tv });   // anche dopo la scena (gli attori possono essere stati rifatti)
  if (nome === 'collega') simulaTelefono();
}
function indietro(){
  if (S.schermata === 'partita'){ pausa(true); return; }
  if (S.schermata === 'pausa'){ pausa(false); return; }
  if (S.conferma){ S.conferma = false; disegna(); return; }
  if (S.schermata === 'opzioni' && S.daPausa && partita.attiva){ S.daPausa = false; S.schermata = 'pausa'; disegna(true); scenaPer('partita'); return; }
  const prec = S.storia.pop();
  if (prec && prec !== 'partita' && prec !== 'pausa' && prec !== 'avvio' && prec !== 'collega') vai(prec, { sostituisci: true });
  else if (S.schermata !== 'menu') vai('menu', { sostituisci: true });
}
function pausa(v){
  if (v && S.schermata === 'partita'){ partita.pausa(true); S.schermata = 'pausa'; disegna(true); }
  else if (!v && S.schermata === 'pausa'){ S.conferma = false; partita.pausa(false); S.schermata = 'partita'; disegna(true); }
}

// ---------- partita ----------
const partita = creaPartita({ sc, S: new Proxy({}, { get: (_, k) => S[k], set: (_, k, v) => { S[k] = v; return true; } }),
  hud: () => { if (S.schermata === 'partita') { hudEl.innerHTML = (D.hud || base.hud)(S, ctx()); misura(); if (!fuoco || !hudEl.contains(fuoco)) fuocoIniziale(); } },
  messaggio: (testo, tipo) => { msgEl.innerHTML = (D.messaggio || base.messaggio)(testo, tipo, ctx()); msgEl.classList.remove('su'); void msgEl.offsetWidth; msgEl.classList.add('su'); clearTimeout(msgEl.t); msgEl.t = setTimeout(() => msgEl.classList.remove('su'), 1100); },
  fine: () => { setTimeout(() => { if (S.schermata === 'partita') { S.storia = S.storia.filter(s => s !== 'partita'); vai('fine', { sostituisci: true }); } }, 400); },
  get colori(){ return D?.colori || {}; },
  colpi: () => D?.colpi || 'aura',   // 'potenza' = energia e power shot come in NATPF Simulator (versione unica)
  auto: () => !!window.__ssp?.auto,
});
function avviaPartita(modo){
  const lez = modo === 'lezione' ? DATI.LEZIONI[S.lezione] : null;
  partita.nuova(modo, lez);
}

// ---------- azioni ([data-act]) ----------
function azione(el){
  const act = el.dataset.act || ''; const [k, v, w] = act.split(':');
  el.classList.add('premuto'); setTimeout(() => el.classList.remove('premuto'), 200);
  // la direzione può gestire azioni sue o cambiarne una del motore (restituisce true se l'ha gestita)
  if (D?.azione?.(k, v, w, { S, vai, disegna, avvisa, sc, indietro, el })) return;
  switch (k){
    case 'vai': if (v === 'personaggio' || v === 'spogliatoio') S.anteprima = S.io; if (v === 'pronti' && S.modo === 'lezione') S.modo = 'cpu'; return vai(v);
    case 'gioca': S.modo = 'cpu'; S.anteprima = S.io; return vai('personaggio');
    case 'modo': S.modo = v; return vai(v === 'indue' ? 'indue' : v === 'sfida' ? 'sfida' : 'personaggio');
    case 'indietro': return indietro();
    case 'scegli': S.io = v || S.anteprima; if (S.avversario === S.io) S.avversario = DATI.PERSONAGGI.find(p => p.id !== S.io).id; return vai('pronti');
    case 'pers': {   // pers:prec / pers:succ / pers:<id> (anteprima)
      const lista = DATI.PERSONAGGI.map(p => p.id); let i = lista.indexOf(S.anteprima);
      S.anteprima = v === 'prec' ? lista[(i + lista.length - 1) % lista.length] : v === 'succ' ? lista[(i + 1) % lista.length] : v;
      if (S.schermata === 'spogliatoio' || S.schermata === 'menu') S.io = S.anteprima;
      sc.cambia(0, S.anteprima); disegna(); D.alPersonaggio?.(S, { sc, tv }); return;
    }
    case 'avversario': {
      const lista = DATI.PERSONAGGI.map(p => p.id).filter(id => id !== S.io); let i = lista.indexOf(S.avversario);
      S.avversario = v === 'prec' ? lista[(i + lista.length - 1) % lista.length] : lista[(i + 1) % lista.length]; sc.cambia(1, S.avversario); return disegna();
    }
    case 'velocita': S.velocita = v; return disegna();
    case 'durata': S.durata = +v; return disegna();
    case 'inizia': S.storia = S.storia.filter(s => s !== 'pronti'); return vai('partita', { dati: { modo: 'partita' } });
    case 'copia': return avvisa('Link copiato');
    case 'condividi': return avvisa('Si apre la condivisione del telefono');
    case 'lezione': S.lezione = +v; return disegna();
    case 'inizia-lezione': S.modo = 'lezione'; return vai('partita', { dati: { modo: 'lezione' } });
    case 'mini': S.minigioco = v; return disegna();
    case 'gioca-mini': return avvisa('Nel prototipo i minigiochi non partono');
    case 'cat': S.categoria = v; return disegna();
    case 'cosm': S.cosmetici[v] = w; if (v === 'racchetta'){ const c = DATI.COSMETICI.racchetta.find(x => x.id === w)?.colore; sc.racchettaColore(0, c || '#e9e9e9'); } return disegna();
    case 'tab': S.tabClassifica = v; return disegna();
    case 'opz': {
      const o = S.opzioni;
      if (v === 'sottotitoli') o.sottotitoli = !o.sottotitoli;
      else if (v === 'movimento'){ ridotto = !ridotto; o.movimento = ridotto; applicaRidotto(); }
      else if (v === 'grafica') o.grafica = w;
      else if (v === 'musica' || v === 'effetti') o[v] = Math.max(0, Math.min(100, o[v] + (+w)));
      else if (v === 'ricalibra') avvisa('Sul telefono: punta il centro della TV e tocca');
      return disegna();
    }
    case 'pausa': return pausa(true);
    case 'riprendi': return pausa(false);
    case 'lascia': S.conferma = true; return disegna();
    case 'lascia-no': S.conferma = false; return disegna();
    case 'lascia-si': S.conferma = false; partita.ferma(); S.storia = []; return vai('menu', { sostituisci: true });
    case 'rivincita': return vai('partita', { sostituisci: true, dati: { modo: S.ultima?.modo === 'lezione' ? 'lezione' : 'partita' } });
    case 'menu': S.storia = []; S.modo = 'cpu'; return vai('menu', { sostituisci: true });
    case 'avanti-lezione': S.lezioniFatte = Math.max(S.lezioniFatte, S.lezione + 1); S.lezione = Math.min(DATI.LEZIONI.length - 1, S.lezione + 1); return vai('allenamento', { sostituisci: true });
    case 'p2': S.p2 = 'pronto'; S.avversario = S.avversario || 'fulmine'; return disegna();
    case 'senza-telefono': S.senzaTelefono = true; return vai('menu', { sostituisci: true });
    case 'avvia': return vai(S.telefono === 'pronto' || S.senzaTelefono ? 'menu' : 'collega', { sostituisci: true });
    default: avvisa(`«${el.dataset.voce || el.textContent.trim()}»`);
  }
}

// ---------- telefono simulato (struttura del prototipo C, colori della direzione) ----------
const tel = $('#phone');
function simulaTelefono(){
  if (S.telefono === 'pronto') return;
  clearTimeout(simulaTelefono.t);
  simulaTelefono.t = setTimeout(() => { if (S.schermata === 'collega' && S.telefono === 'spento'){ S.telefono = 'scan'; telefono(); disegna(); } }, 1800);
}
function telefono(){
  const t = D?.telefono || {};
  const v = { '--tel-bg': t.bg, '--tel-ink': t.ink, '--tel-pad': t.pad, '--tel-pad-ink': t.padInk, '--tel-ind': t.ind, '--tel-ind-ink': t.indInk, '--tel-acc': t.acc, '--tel-acc-ink': t.accInk, '--tel-font': t.font, '--tel-r': t.r, '--tel-titolo': t.titolo };
  tel.setAttribute('style', Object.entries(v).filter(([, x]) => x).map(([k, x]) => `${k}:${x}`).join(';'));
  const st = S.telefono, inPartita = S.schermata === 'partita' || S.schermata === 'pausa';
  const testa = `<div class="t-top">${t.logo || '<b>SUPER SHOT</b>'}<span class="t-stato">${st === 'pronto' ? (inPartita ? 'In partita' : 'Telecomando') : st === 'spento' ? 'Non collegato' : 'Collegato'}</span></div>`;
  let corpo;
  if (st === 'spento') corpo = `<div class="t-testo"><b>Inquadra il QR</b><small>Apri la fotocamera e inquadra il codice sulla TV.</small></div><button type="button" class="t-pad" data-pact="scan">Simula: inquadra il QR</button><div class="t-ind t-vuoto"></div>`;
  else if (st === 'scan') corpo = `<div class="t-testo"><b>Un tocco e ci sei</b><small>Il gioco legge solo i movimenti del telefono. Niente fotocamera, niente dati personali.</small></div><button type="button" class="t-pad t-tondo" data-pact="attiva">Attiva</button><div class="t-ind t-vuoto"></div>`;
  else if (st === 'attiva') corpo = `<div class="t-testo"><b>Punta la TV</b><small>Tieni il telefono verso lo schermo, poi tocca.</small></div><button type="button" class="t-pad" data-pact="punta">${t.icona || ''}<b>Tocca qui</b></button><div class="t-ind t-vuoto"></div>`;
  else corpo = `<div class="t-pad" data-pad>${t.icona || ''}<b>${inPartita ? 'In partita' : 'Tocca per scegliere'}</b><small>${inPartita ? 'Nel prototipo si colpisce con Spazio o con il clic sulla TV.' : 'Punta la TV per muovere il cursore. Tieni premuto per riportarlo al centro.'}</small></div><button type="button" class="t-ind" data-pact="indietro">${inPartita ? 'Pausa' : '‹ Indietro'}</button>`;
  tel.innerHTML = testa + corpo;
}
tel.addEventListener('click', e => {
  const b = e.target.closest('[data-pact]'); if (!b) return;
  const a = b.dataset.pact;
  if (a === 'scan'){ S.telefono = 'scan'; } else if (a === 'attiva'){ S.telefono = 'attiva'; } else if (a === 'punta'){ S.telefono = 'pronto'; avvisa('Eccoti! Il cursore segue il telefono'); if (S.schermata === 'collega' || S.schermata === 'avvio') { vai('menu', { sostituisci: true }); return; } }
  else if (a === 'indietro'){ indietro(); }
  telefono(); if (S.schermata === 'collega') disegna();
});
// tappetino: tocco = conferma, trascinamento = muove il cursore (come il polso), tocco lungo = ricentra
let pad = null;
tel.addEventListener('pointerdown', e => { const p = e.target.closest('[data-pad]'); if (!p) return; pad = { x: e.clientX, y: e.clientY, mosso: 0, t0: performance.now(), lungo: setTimeout(() => { puntatore.x = 960; puntatore.y = 540; muoviCursore(960, 540); avvisa('Cursore al centro'); pad && (pad.mosso = 99); }, 650) }; p.setPointerCapture?.(e.pointerId); });
tel.addEventListener('pointermove', e => { if (!pad) return; const dx = e.clientX - pad.x, dy = e.clientY - pad.y; pad.x = e.clientX; pad.y = e.clientY; pad.mosso += Math.abs(dx) + Math.abs(dy); if (pad.mosso > 6) clearTimeout(pad.lungo); muoviCursore(puntatore.x + dx*5, puntatore.y + dy*5); });
tel.addEventListener('pointerup', () => { if (!pad) return; clearTimeout(pad.lungo); const tocco = pad.mosso < 8; pad = null; if (tocco){ if (S.schermata === 'partita') partita.premi(); else if (fuoco) azione(fuoco); } });

// ---------- puntatore con calamita ----------
let bersagli = [], fuoco = null; const puntatore = { x: 960, y: 540 };
function tutti(){ return [...ui.querySelectorAll('[data-t]'), ...hudEl.querySelectorAll('[data-t]')]; }
function misura(){
  const r = tv.getBoundingClientRect();
  bersagli = tutti().filter(el => el.offsetParent !== null).map(el => { const b = el.getBoundingClientRect(); return { el, x: (b.left - r.left)/scala, y: (b.top - r.top)/scala, w: b.width/scala, h: b.height/scala }; });
}
function metti(el, silenzioso){
  if (fuoco === el) return; fuoco?.classList.remove('fuoco'); fuoco = el; el?.classList.add('fuoco');
  if (!silenzioso) D?.alFuoco?.(el, { sc, tv, S });
  if (el?.dataset.anteprima && S.schermata === 'personaggio'){ S.anteprima = el.dataset.anteprima; sc.cambia(0, S.anteprima); const n = ui.querySelector('[data-nome-anteprima]'); if (n) n.textContent = DATI.personaggio(S.anteprima).nome; D?.alPersonaggio?.(S, { sc, tv }); }
}
function fuocoIniziale(){ metti(ui.querySelector('[data-primo]') || hudEl.querySelector('[data-primo]') || tutti()[0] || null, true); }
const dist = (b, x, y) => Math.hypot(Math.max(b.x - x, 0, x - (b.x + b.w)), Math.max(b.y - y, 0, y - (b.y + b.h)));
function muoviCursore(x, y){
  x = Math.max(0, Math.min(1920, x)); y = Math.max(0, Math.min(1080, y)); puntatore.x = x; puntatore.y = y;
  let m = null, dm = 1e9; for (const b of bersagli){ const d = dist(b, x, y); if (d < dm){ dm = d; m = b; } }
  let cx = x, cy = y;
  if (m && dm < 70){ metti(m.el); const tx = Math.min(Math.max(x, m.x + 24), m.x + m.w - 24), ty = m.y + m.h/2, k = dm === 0 ? 0.18 : 0.4; cx = x + (tx - x)*k; cy = y + (ty - y)*k; }
  cursore.style.transform = `translate(${cx}px, ${cy}px)`; tv.classList.add('puntatore'); sc.mouse((x/1920 - 0.5)*2, -(y/1080 - 0.5)*2);
}
wrap.addEventListener('pointermove', e => { const r = tv.getBoundingClientRect(); muoviCursore((e.clientX - r.left)/scala, (e.clientY - r.top)/scala); });
wrap.addEventListener('pointerleave', () => { tv.classList.remove('puntatore'); sc.mouse(0, 0); });
wrap.addEventListener('click', () => { if (S.schermata === 'partita' && !(fuoco && hudEl.contains(fuoco) && fuoco.matches(':hover'))){ partita.premi(); return; } if (S.schermata === 'avvio'){ azione({ dataset: { act: 'avvia' }, classList: { add(){}, remove(){} } }); return; } if (fuoco) azione(fuoco); });
addEventListener('keydown', e => {
  if (e.target.closest('select, input')) return;
  if (S.schermata === 'partita' && (e.key === ' ' || e.key === 'Enter')){ e.preventDefault(); partita.premi(); return; }
  if (e.key === 'Escape' || e.key === 'Backspace'){ e.preventDefault(); indietro(); return; }
  if (S.schermata === 'avvio' && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); vai(S.telefono === 'pronto' || S.senzaTelefono ? 'menu' : 'collega', { sostituisci: true }); return; }
  const dirs = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  if (dirs[e.key]){
    e.preventDefault(); tv.classList.remove('puntatore'); misura();
    const da = bersagli.find(b => b.el === fuoco); if (!da){ fuocoIniziale(); return; }
    const [vx, vy] = dirs[e.key], cx = da.x + da.w/2, cy = da.y + da.h/2; let best = null, bs = 1e9;
    for (const b of bersagli){ if (b === da) continue; const dx = b.x + b.w/2 - cx, dy = b.y + b.h/2 - cy, av = dx*vx + dy*vy; if (av <= 4) continue; const s = av + (Math.abs(dx*vy) + Math.abs(dy*vx))*2.2; if (s < bs){ bs = s; best = b; } }
    if (best) metti(best.el);
  } else if ((e.key === 'Enter' || e.key === ' ') && fuoco){ e.preventDefault(); azione(fuoco); }
});
setInterval(misura, 500);

// ---------- avvio ----------
async function instrada(){
  const [id, sch] = (location.hash.replace('#', '') || 's-avvio').split('-');
  const dir = DIREZIONI.includes(id) ? id : 's';
  if (!D || D.id !== dir){
    D = await carica(dir); if (!D) return;
    if (D.font && !fontFatti.has(D.font)){ fontFatti.add(D.font); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?${D.font}&display=swap`; document.head.appendChild(l); }
    stileDir.textContent = (base.css || '') + (D.css || '');
    tv.className = D.classe || `dir-${D.id}`;
    if (!D.statoFatto){ D.statoFatto = true; D.statoIniziale?.(S); }
    barraVarianti(); applicaRidotto(); cursore.innerHTML = D.cursore || '<div class="cur-base"></div>';
    document.querySelectorAll('[data-dir]').forEach(b => b.setAttribute('aria-current', b.dataset.dir === dir ? 'page' : 'false'));
    cfgCorrente = null; partita.ferma(); if (S.schermata === 'partita' || S.schermata === 'pausa') S.schermata = 'menu';
    $('#carica').classList.remove('via');
  }
  const nome = SCHERMATE.includes(sch) ? sch : 'avvio';
  // salti diretti: lo stato minimo perché la schermata abbia senso
  if (!['avvio', 'collega'].includes(nome)) { if (S.telefono !== 'pronto') S.telefono = 'pronto'; }
  if (nome === 'pausa'){ await vai('partita', { sostituisci: true }); pausa(true); }
  else await vai(nome, { sostituisci: true });
  sc.avvia(); adatta();
  try { await document.fonts.ready; } catch {}
  $('#carica').classList.add('via'); misura();
}
addEventListener('hashchange', () => { const [id, sch] = location.hash.replace('#', '').split('-'); if (D && id === D.id && sch === S.schermata) return; instrada(); });
// varianti da confrontare (D.varianti = [{ chiave, nome, opzioni: [[id, nome], …] }]): una tendina per ognuna nella barra
function barraVarianti(){
  const box = $('#varianti'); if (!box) return;
  const V = D?.varianti || [];
  box.hidden = !V.length;
  box.innerHTML = V.map(v => { if (!VAR[v.chiave]) VAR[v.chiave] = v.opzioni[0][0];
    return `<label style="display:flex;gap:6px;align-items:center">${v.nome} <select data-var="${v.chiave}">${v.opzioni.map(([id, n]) => `<option value="${id}"${VAR[v.chiave] === id ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`; }).join('');
}
$('#varianti')?.addEventListener('change', e => { const k = e.target.dataset.var; if (!k) return; VAR[k] = e.target.value; D?.alVariante?.(k, VAR[k], { S, sc }); disegna(); if (S.schermata === 'fine' || S.schermata === 'partita' || S.schermata === 'pausa') scenaPer(S.schermata === 'pausa' ? 'partita' : S.schermata); });
sc.precarica(['aura', 'blu', 'fulmine', 'treccine']);
instrada();
window.__ssp = { VAR, S: () => S, vai, azione: act => azione({ dataset: { act }, classList: { add(){}, remove(){} } }), premi: () => partita.premi(), sc, misura, get D(){ return D; } };
