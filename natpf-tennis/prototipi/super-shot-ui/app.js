// Prototipi della nuova interfaccia di Super Shot · guscio comune.
// Una TV 1920 × 1080 (scalata alla finestra) con la scena 3D dietro e le viste HTML davanti, un telefono simulato a lato,
// il puntatore con la calamita, la tastiera, il flusso delle schermate e una partita simulata. Le tre direzioni (dir-a.js,
// dir-b.js, dir-c.js) danno solo l'aspetto: CSS, scena, viste della TV e del telefono, con lo stesso contratto.
//
// Contratto delle viste: ogni vista restituisce HTML. Un elemento con `data-t="id"` è un bersaglio del puntatore; con
// `data-act="azione"` fa qualcosa alla conferma; con `data-hover="azione"` fa qualcosa quando il puntatore ci arriva.
// Nel telefono: `data-pact="azione"`; un elemento con `data-pad` è il tappetino (tocco = conferma, trascinamento = polso,
// tocco lungo = ricentra).
import { creaScena } from './scena.js';
import A from './dir-a.js';
import B from './dir-b.js';
import C from './dir-c.js';

const DIREZIONI = { a: A, b: B, c: C };
export const PERSONAGGI = [
  { id: 'fulmine', nome: 'Fulmine', motto: 'Servizio a tutta', colore: '#2fd0ff' },
  { id: 'aura', nome: 'Aura', motto: 'Aura infinita', colore: '#b26bff' },
  { id: 'skater', nome: 'Skater', motto: 'Colpi di traverso', colore: '#ff5a4a' },
  { id: 'lavanda', nome: 'Lavanda', motto: 'Calma e precisione', colore: '#c7a6ff' },
  { id: 'gamer', nome: 'Gamer', motto: 'Legge il gioco', colore: '#4bff9a' },
  { id: 'ricciolo', nome: 'Ricciolo', motto: 'Corre su ogni palla', colore: '#ff9f3a' },
  { id: 'treccine', nome: 'Treccine', motto: 'Smash da paura', colore: '#20c9a6' },
  { id: 'perline', nome: 'Perline', motto: 'Effetti a sorpresa', colore: '#ff6fb5' },
  { id: 'codini', nome: 'Codini', motto: 'Mai una palla persa', colore: '#ffd23a' },
  { id: 'blu', nome: 'Blu', motto: 'Freddo nei punti chiave', colore: '#4a7dff' },
  { id: 'bicolore', nome: 'Bicolore', motto: 'Due stili, un colpo', colore: '#f2f2f2' },
];
export const LIVELLI = [
  { id: 'lenta', nome: 'Lenta', sotto: 'Palla lenta, tanto tempo' },
  { id: 'media', nome: 'Media', sotto: 'Per prendere confidenza' },
  { id: 'misura', nome: 'Su misura', sotto: 'Si regola su come giochi' },
  { id: 'esperto', nome: 'Esperto', sotto: 'Forte e veloce' },
  { id: 'leggenda', nome: 'Leggenda', sotto: 'Il più forte che c’è' },
];
export const DURATE = [
  { id: '1', nome: '1 game', corto: '1 game', obiettivo: 1 },
  { id: '3', nome: 'Al meglio di 3', corto: '3 game', obiettivo: 2 },
  { id: '5', nome: 'Al meglio di 5', corto: '5 game', obiettivo: 3 },
];
const MENU = {
  gioca: { id: 'gioca', nome: 'Gioca', sotto: 'Contro il computer', act: 'modo:cpu', icona: 'gioca' },
  modi: [
    { id: 'split', nome: 'In due qui', sotto: 'Due telefoni, una TV', act: 'modo:split', icona: 'due' },
    { id: 'friend', nome: 'Sfida un amico', sotto: 'Ognuno a casa sua', act: 'modo:friend', icona: 'amico' },
  ],
  altre: [
    { id: 'allenamento', nome: 'Allenamento', sotto: 'Impara i colpi', act: 'altro:allenamento', icona: 'allenamento' },
    { id: 'minigiochi', nome: 'Minigiochi', sotto: 'Bersagli e combo', act: 'altro:minigiochi', icona: 'minigiochi' },
    { id: 'spogliatoio', nome: 'Spogliatoio', sotto: 'Vestiti e racchetta', act: 'altro:spogliatoio', icona: 'spogliatoio' },
  ],
  sistema: [
    { id: 'classifiche', nome: 'Classifiche', sotto: 'I migliori di oggi', act: 'altro:classifiche', icona: 'classifiche' },
    { id: 'opzioni', nome: 'Opzioni', sotto: 'Audio, schermo, telefono', act: 'altro:opzioni', icona: 'opzioni' },
  ],
};
const ALTRO = {
  allenamento: { titolo: 'Allenamento', testo: 'Una lezione alla volta: presa, dritto, rovescio, servizio, Super Shot. Si disegna nella direzione scelta.' },
  minigiochi: { titolo: 'Minigiochi', testo: 'Bersagli, combo e la sfida del giorno. Si disegna nella direzione scelta.' },
  spogliatoio: { titolo: 'Spogliatoio', testo: 'Personaggio, vestiti e racchetta, con il personaggio da vicino. Si disegna nella direzione scelta.' },
  classifiche: { titolo: 'Classifiche', testo: 'I migliori di oggi e della settimana. Si disegna nella direzione scelta.' },
  opzioni: { titolo: 'Opzioni', testo: 'Audio, schermo, telefono e «riduci movimento». Si disegna nella direzione scelta.' },
};
export const SCHERMATE = [
  ['intro', 'Avvio'], ['collega', 'Collega il telefono'], ['menu', 'Menu'], ['personaggio', 'Personaggio'],
  ['pronti', 'Pronti'], ['pronti-amico', 'Pronti · sfida un amico'], ['partita', 'Partita'], ['pausa', 'Pausa'],
  ['fine', 'Fine partita'], ['altro', 'Altre voci'],
];
const CLASSIFICA = [['Giuli_10', 2480], ['Tommy.B', 2310], ['Noemi', 2105], ['Pietro77', 1990], ['Asia', 1870], ['Samu', 1720], ['Leo_tennis', 1655]];
const PUNTI = ['0', '15', '30', '40'];

const $ = (sel, el = document) => el.querySelector(sel);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p = id => PERSONAGGI.find(x => x.id === id) || PERSONAGGI[0];
const caso = arr => arr[Math.floor(Math.random()*arr.length)];
const attesa = ms => new Promise(r => setTimeout(r, ms));
const leggi = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
const scrivi = (k, v) => { try { localStorage.setItem(k, v); } catch { /* niente memoria: va bene lo stesso */ } };

// ---------- icone comuni (tratto, colore del testo) ----------
const ICONE = {
  gioca: '<path d="M8 5l12 7-12 7z"/>',
  due: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 20c0-3 2.5-5 5-5s5 2 5 5M11 20c0-3 2.5-5 5-5s5 2 5 5"/>',
  amico: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M17 8h5M19.5 5.5v5"/>',
  allenamento: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.8"/>',
  minigiochi: '<rect x="3" y="7" width="18" height="11" rx="3"/><path d="M8 10v5M5.5 12.5h5"/><circle cx="16" cy="11" r="1"/><circle cx="18" cy="14" r="1"/>',
  spogliatoio: '<path d="M8 4l4 2 4-2 5 4-3 3-2-1v10H8V10l-2 1-3-3z"/>',
  classifiche: '<path d="M4 20V12h4v8M10 20V6h4v14M16 20v-6h4v6"/>',
  opzioni: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  telefono: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  indietro: '<path d="M14 6l-6 6 6 6"/>',
  pausa: '<path d="M9 5v14M15 5v14"/>',
  copia: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  condividi: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  stella: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  lampo: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  racchetta: '<ellipse cx="14" cy="9" rx="6" ry="7" transform="rotate(35 14 9)"/><path d="M10 14l-6 6"/>',
  palla: '<circle cx="12" cy="12" r="9"/><path d="M5.5 5.8c3 2.6 3 9.8 0 12.4M18.5 5.8c-3 2.6-3 9.8 0 12.4"/>',
  esci: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
  schermo: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
};
const icona = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONE[n] || ''}</svg>`;

// QR di prova: disegno deterministico con i tre riquadri d'angolo, non si legge con la fotocamera
function qr(dim = 240, colore = '#000', fondo = '#fff'){
  const N = 29; let semi = 7; const rnd = () => (semi = (semi*16807) % 2147483647)/2147483647;
  const m = Array.from({ length: N }, () => Array.from({ length: N }, () => rnd() > 0.52));
  const finder = (r, c) => { for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) m[r + i][c + j] = i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4); for (let i = -1; i <= 7; i++) for (const [a, b] of [[r - 1, c + i], [r + 7, c + i], [r + i, c - 1], [r + i, c + 7]]) if (m[a] && b >= 0 && b < N) m[a][b] = false; };
  finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
  let rects = '';
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (m[r][c]) rects += `<rect x="${c}" y="${r}" width="1.02" height="1.02"/>`;
  return `<svg class="qr" width="${dim}" height="${dim}" viewBox="-2 -2 ${N + 4} ${N + 4}" role="img" aria-label="Codice QR di prova"><rect x="-2" y="-2" width="${N + 4}" height="${N + 4}" fill="${fondo}" rx="1.5"/><g fill="${colore}">${rects}</g></svg>`;
}

// ---------- stato ----------
const s = {
  dir: leggi('ssui.dir', 'a'), screen: 'intro', modo: 'cpu', me: 'fulmine', cpu: 'aura', anteprima: null,
  livello: 'misura', durata: '1', tel: 'spento', amico: 'attesa', altro: 'allenamento', pausa: false, lascia: false,
  m: null, fine: null, ridotto: matchMedia('(prefers-reduced-motion: reduce)').matches, telVisibile: true, eccoti: false,
  vibra: 0,
};
if (!DIREZIONI[s.dir]) s.dir = 'a';

const tv = $('#tv'), viewEl = $('#tv .view'), overlayEl = $('#tv .overlay'), toastEl = $('#tv .toast');
const curEl = $('#tv .cursore.p1'), cur2El = $('#tv .cursore.p2'), phoneEl = $('#phone');
const scena = creaScena($('#scena'));
let D = DIREZIONI[s.dir];
let k = 1;                                   // scala della TV
const raw = { x: 960, y: 640 }, pos = { x: 960, y: 640 };
let bersagli = [], hot = null, hotId = null, usaMouse = false, ultimoMovimento = 0, entrataTimer = 0, primoPendente = false, primoT = 0, ultimaMisura = 0;

function stileDirezione(){
  let st = $('#stile-dir'); if (!st){ st = document.createElement('style'); st.id = 'stile-dir'; document.head.appendChild(st); }
  st.textContent = D.css || '';
  for (const el of [tv, phoneEl]){ el.classList.remove('dir-a', 'dir-b', 'dir-c'); el.classList.add('dir-' + s.dir); }
  document.documentElement.dataset.dir = s.dir;
  document.querySelectorAll('[data-scegli-dir]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.scegliDir === s.dir)));
  scena.imposta(D.scena);
}

// ---------- dati per le viste ----------
function punteggio(m){
  const [a, b] = m.punti;
  if (a >= 3 && b >= 3){
    if (a === b) return ['40', '40', 'Parità'];
    return a > b ? ['V', '40', 'Vantaggio'] : ['40', 'V', 'Vantaggio'];
  }
  return [PUNTI[Math.min(a, 3)], PUNTI[Math.min(b, 3)], ''];
}
function motivo(){
  if (s.tel !== 'pronto') return 'Collega il telefono per giocare';
  if (s.modo === 'friend' && s.amico === 'attesa') return 'Aspettiamo il tuo amico';
  if (s.modo === 'friend' && s.amico === 'entrato') return 'Il tuo amico sta preparando la racchetta';
  if (s.modo === 'split') return '';
  return '';
}
function vista(){
  const m = s.m;
  return {
    s, P: PERSONAGGI, p, me: p(s.me), cpu: p(s.cpu), vis: p(s.anteprima || s.me),
    LIVELLI, DURATE, livello: LIVELLI.find(l => l.id === s.livello), durata: DURATE.find(d => d.id === s.durata),
    menu: MENU, altro: ALTRO[s.altro], esc, icona, qr,
    pronto: !motivo(), motivo: motivo(),
    invito: { link: 'supershot.gg/s/AT-7Q2K', codice: 'AT-7Q2K' },
    avversario: s.modo === 'friend' ? 'Il tuo amico' : s.modo === 'split' ? 'Giocatore 2' : 'Computer',
    punteggio: m ? punteggio(m) : ['0', '0', ''], m,
    fine: s.fine, classifica: classificaConTe(),
  };
}
function classificaConTe(){
  const tu = s.fine?.punti ?? 1800;
  const righe = CLASSIFICA.map(([nome, punti]) => ({ nome, punti, tu: false }));
  righe.push({ nome: 'Tu', punti: tu, tu: true });
  righe.sort((a, b) => b.punti - a.punti);
  return righe.map((r, i) => ({ ...r, pos: i + 1 }));
}

// ---------- disegno ----------
function render({ entrata = false } = {}){
  const v = vista();
  const nome = s.screen;
  const fn = D.views[nome] || D.views.altro;
  viewEl.innerHTML = fn(v);
  viewEl.dataset.schermata = nome;
  tv.dataset.schermata = nome; tv.dataset.modo = s.modo; tv.dataset.tel = s.tel;
  tv.classList.toggle('ridotto', s.ridotto);
  overlayEl.innerHTML = s.pausa && nome === 'partita' ? D.views.pausa(v) : '';
  overlayEl.classList.toggle('attiva', !!overlayEl.innerHTML);
  if (entrata){
    viewEl.classList.remove('entering'); void viewEl.offsetWidth; viewEl.classList.add('entering');
    clearTimeout(entrataTimer); entrataTimer = setTimeout(() => {
      viewEl.classList.remove('entering');
      // a entrata finita i bersagli sono al loro posto: si rimisurano e, se il puntatore non si è mosso, si torna
      // sull'azione principale
      misuraBersagli();
      if (primoPendente && ultimoMovimento <= primoT) fuocoPrimo();
      primoPendente = false;
    }, D.tempi?.entrata ?? 900);
  }
  renderTelefono();
  misuraBersagli();
  if (hotId){ const el = bersagli.find(b => b.id === hotId); setHot(el || null, { silenzioso: true }); }
  aggiornaCursore();
}
function vistaTelefono(){
  if (s.tel === 'spento') return 'spento';
  if (s.tel === 'scan') return 'scan';
  if (s.tel === 'attiva') return 'attiva';
  if (s.tel === 'punta') return 'punta';
  if (s.screen === 'partita' && !s.pausa) return 'racchetta';
  return 'puntatore';
}
function renderTelefono(){
  const nome = vistaTelefono();
  const v = vista(); v.telefono = nome;
  const fn = D.phone[nome] || (nome === 'spento' ? () => '<div class="tel-vuoto">Il telefono è in tasca</div>' : D.phone.puntatore);
  const html = fn(v);
  // si ridisegna solo se cambia: così un trascinamento sul tappetino non si interrompe
  if (phoneEl._html !== html && !pad){ phoneEl.innerHTML = html; phoneEl._html = html; }
  phoneEl.dataset.vista = nome;
}

function misuraBersagli(){
  const strato = overlayEl.classList.contains('attiva') ? overlayEl : viewEl;
  const r0 = tv.getBoundingClientRect();
  bersagli = [...strato.querySelectorAll('[data-t]')].filter(el => !el.disabled && el.getAttribute('aria-disabled') !== 'true').map(el => {
    const r = el.getBoundingClientRect();
    return { el, id: el.dataset.t, x: (r.left - r0.left)/k, y: (r.top - r0.top)/k, w: r.width/k, h: r.height/k };
  }).filter(b => b.w > 0 && b.h > 0);
}

// il puntatore parte sull'azione principale della schermata (elemento con data-primo)
function fuocoPrimo(){
  const strato = overlayEl.classList.contains('attiva') ? overlayEl : viewEl;
  const el = strato.querySelector('[data-primo]'); if (!el) return;
  const b = bersagli.find(x => x.el === el); if (!b) return;
  muovi(b.x + b.w/2, b.y + b.h/2); pos.x = raw.x; pos.y = raw.y; setHot(b, { silenzioso: true });
}
function setHot(b, { silenzioso = false } = {}){
  const el = b?.el || null;
  if (hot === el) return;
  hot?.classList.remove('is-hot');
  hot = el; hotId = b?.id || null;
  if (el){
    el.classList.add('is-hot');
    if (!silenzioso){ vibra(); const h = el.dataset.hover; if (h) azione(h, el, true); }
  }
  if (!silenzioso && D.scena.anteprime){
    clearTimeout(setHot.t);
    const voce = el?.dataset.anteprima || null;
    setHot.t = setTimeout(() => scena.anteprima(voce), voce ? 380 : 120);
  }
}
function vibra(){
  phoneEl.classList.remove('bzz'); void phoneEl.offsetWidth; phoneEl.classList.add('bzz');
}

// calamita: il bersaglio più vicino entro un raggio; il cursore viene tirato verso il suo centro
const RAGGIO = 70;
function trovaBersaglio(x, y){
  let meglio = null, dmin = Infinity;
  for (const b of bersagli){
    const dx = Math.max(b.x - x, 0, x - (b.x + b.w)), dy = Math.max(b.y - y, 0, y - (b.y + b.h));
    const d = Math.hypot(dx, dy);
    if (d < dmin && d <= RAGGIO){ dmin = d; meglio = b; }
  }
  return meglio;
}
function cursoreVisibile(){
  if (s.screen === 'intro') return false;
  if (s.screen === 'partita' && !s.pausa) return false;
  if (s.screen === 'collega') return s.eccoti || usaMouse;
  return s.tel === 'pronto' || usaMouse;
}
function aggiornaCursore(){
  curEl.hidden = !cursoreVisibile();
  curEl.classList.toggle('su-bersaglio', !!hot);
  curEl.classList.toggle('dormi', performance.now() - ultimoMovimento > 7000);
}
function tick(){
  // i bersagli si muovono (entrate, rimbalzi): si rimisurano spesso, costa poco
  if (performance.now() - ultimaMisura > 200){ misuraBersagli(); ultimaMisura = performance.now(); }
  const b = cursoreVisibile() ? trovaBersaglio(raw.x, raw.y) : null;
  if ((b?.el || null) !== hot) setHot(b);
  let tx = raw.x, ty = raw.y;
  if (b){ const cx = b.x + b.w/2, cy = b.y + b.h/2; tx += (cx - raw.x)*0.28; ty += (cy - raw.y)*0.28; }
  const f = s.ridotto ? 1 : 0.38;
  pos.x += (tx - pos.x)*f; pos.y += (ty - pos.y)*f;
  curEl.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
  aggiornaCursore();
  // secondo cursore (In due qui): si muove da solo per mostrare l'idea
  const due = s.modo === 'split' && ['personaggio', 'pronti'].includes(s.screen);
  cur2El.hidden = !due;
  if (due){ const t = performance.now()/1000; cur2El.style.transform = `translate(${1300 + Math.sin(t*0.7)*260}px, ${560 + Math.sin(t*1.1)*160}px)`; }
  requestAnimationFrame(tick);
}

function muovi(x, y, { mouse = false } = {}){
  raw.x = Math.max(0, Math.min(1920, x)); raw.y = Math.max(0, Math.min(1080, y));
  ultimoMovimento = performance.now();
  if (mouse) usaMouse = true;
  scena.mouse((raw.x - 960)/960, -(raw.y - 540)/540);
}
function navTastiera(dx, dy){
  misuraBersagli();
  if (!bersagli.length) return;
  usaMouse = true;
  const da = hot ? bersagli.find(b => b.el === hot) : null;
  const ox = da ? da.x + da.w/2 : raw.x, oy = da ? da.y + da.h/2 : raw.y;
  let meglio = null, best = Infinity;
  for (const b of bersagli){
    if (da && b.el === da.el) continue;
    const cx = b.x + b.w/2, cy = b.y + b.h/2, vx = cx - ox, vy = cy - oy;
    const avanti = vx*dx + vy*dy; if (da && avanti <= 4) continue;
    const lato = Math.abs(vx*dy - vy*dx);
    const sc = (da ? avanti : Math.hypot(vx, vy)) + lato*2.2;
    if (sc < best){ best = sc; meglio = b; }
  }
  if (!meglio && !da) meglio = bersagli[0];
  if (meglio){ muovi(meglio.x + meglio.w/2, meglio.y + meglio.h/2); pos.x = raw.x; pos.y = raw.y; }
}

function conferma(){
  if (s.screen === 'intro') return azione('salta');
  if (s.screen === 'collega' && s.tel !== 'pronto' && !hot) return azione('tel:avanti');
  if (s.screen === 'partita' && !s.pausa) return azione('colpo');
  if (!hot) return;
  hot.classList.add('is-press'); curEl.classList.add('premuto');
  const el = hot; setTimeout(() => { el.classList.remove('is-press'); curEl.classList.remove('premuto'); }, 200);
  const a = el.dataset.act; if (a) azione(a, el);
}
function indietro(){
  if (s.screen === 'partita'){ s.pausa ? azione('riprendi') : azione('pausa'); return; }
  const dove = { personaggio: 'menu', pronti: 'personaggio', altro: 'menu', fine: 'menu', collega: null, menu: null }[s.screen];
  if (dove) vai(dove);
}

// ---------- flusso ----------
function vai(nome){
  const prima = s.screen;
  if (nome === 'pronti-amico'){ s.modo = 'friend'; nome = 'pronti'; }
  if (nome === 'pausa'){ nome = 'partita'; }
  s.screen = nome; s.lascia = false;
  if (nome !== 'partita') s.pausa = false;
  if (nome === 'collega' && s.tel === 'spento') s.tel = 'scan';
  if (nome === 'personaggio'){ s.anteprima = null; scena.mostra('cpu', s.modo === 'split'); }
  else scena.mostra('cpu', true);
  if (nome === 'pronti' && s.modo === 'friend' && s.amico === 'attesa') simulaAmico();
  if (nome === 'fine'){ scena.stato('me', s.fine?.vinto ? 'esulta' : 'triste'); scena.stato('cpu', s.fine?.vinto ? 'triste' : 'esulta'); }
  hot = null; hotId = null;
  scena.vai(nome);
  if (nome === 'fine') setTimeout(() => { scena.stato('me', s.fine?.vinto ? 'esulta' : 'triste'); scena.stato('cpu', s.fine?.vinto ? 'triste' : 'esulta'); }, 30);
  render({ entrata: prima !== nome });
  if (prima !== nome){ fuocoPrimo(); primoPendente = true; primoT = performance.now(); }
  try { history.replaceState(null, '', `#${s.dir}-${nome}`); } catch { /* indirizzo fermo: va bene */ }
  $('#vai-a').value = nome;
}
let amicoTimer = [];
function simulaAmico(){
  amicoTimer.forEach(clearTimeout);
  amicoTimer = [
    setTimeout(() => { s.amico = 'entrato'; if (s.screen === 'pronti') { render(); toast('Giuli_10 è entrata nella partita'); } }, 3500),
    setTimeout(() => { s.amico = 'pronto'; if (s.screen === 'pronti') { render(); if (!hot) fuocoPrimo(); toast('Il tuo amico è pronto'); } }, 7000),
  ];
}
let toastT = 0;
function toast(msg){
  toastEl.textContent = msg; toastEl.classList.remove('vista'); void toastEl.offsetWidth; toastEl.classList.add('vista');
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('vista'), 2400);
}

async function azione(a, el, daHover = false){
  const [nome, arg] = a.split(':');
  switch (nome){
    case 'vai': return vai(arg);
    case 'salta': return vai('collega');
    case 'modo':
      s.modo = arg; s.amico = 'attesa';
      if (arg === 'split') s.cpu = caso(PERSONAGGI.filter(x => x.id !== s.me)).id;
      return vai('personaggio');
    case 'char':
      if (daHover){ s.anteprima = arg; scena.personaggi({ me: arg }); render(); return; }
      s.me = arg; s.anteprima = null;
      if (s.cpu === s.me) s.cpu = caso(PERSONAGGI.filter(x => x.id !== s.me)).id;
      await scena.personaggi({ me: s.me, cpu: s.cpu });
      return vai('pronti');
    case 'livello': s.livello = arg; return render();
    case 'durata': s.durata = arg; return render();
    case 'inizia':
      if (!vista().pronto){ toast(motivo()); return; }
      return iniziaPartita();
    case 'copia': try { await navigator.clipboard?.writeText?.('https://supershot.gg/s/AT-7Q2K'); } catch { /* il prototipo non deve copiare davvero */ } return toast('Link copiato');
    case 'condividi': return toast('Sul telefono si apre «Condividi» (WhatsApp, Messaggi…)');
    case 'altro': s.altro = arg; return vai('altro');
    case 'senza-telefono': s.tel = 'pronto'; usaMouse = true; toast('Mouse e tastiera: va bene anche così'); return vai('menu');
    case 'pausa': if (s.screen === 'partita'){ s.pausa = true; s.lascia = false; render(); fuocoPrimo(); } return;
    case 'riprendi': s.pausa = false; s.lascia = false; return render();
    case 'lascia': s.lascia = true; render(); return fuocoPrimo();
    case 'lascia-no': s.lascia = false; render(); return fuocoPrimo();
    case 'lascia-si': fermaPartita(); return vai('menu');
    case 'schermo-intero': return toast('Schermo intero (nel prototipo non cambia)');
    case 'rivincita': return iniziaPartita();
    case 'menu': return vai('menu');
    case 'colpo': return colpoGiocatore();
    // telefono
    case 'tel':
      if (arg === 'avanti') return azione({ scan: 'tel:scan', attiva: 'tel:attiva', punta: 'tel:tocca' }[s.tel] || 'tel:scan');
      if (arg === 'scan'){ s.tel = 'attiva'; render(); return; }
      if (arg === 'attiva'){ s.tel = 'punta'; render(); return; }
      if (arg === 'tocca'){
        s.tel = 'pronto'; s.eccoti = true; muovi(960, 560); pos.x = 960; pos.y = 560;
        curEl.classList.add('eccoti'); setTimeout(() => curEl.classList.remove('eccoti'), 1400);
        render(); toast('Eccoti!');
        await attesa(1300); if (s.screen === 'collega') vai('menu');
        return;
      }
      return;
    case 'ricentra':
      muovi(960, 540); pos.x = 960; pos.y = 540; curEl.classList.add('eccoti'); setTimeout(() => curEl.classList.remove('eccoti'), 900); return;
    default: console.warn('azione sconosciuta', a);
  }
}

// ---------- partita simulata ----------
let partitaId = 0;
function nuovaPartita(){
  const obiettivo = DURATE.find(d => d.id === s.durata)?.obiettivo || 1;
  return { punti: [0, 0], game: [0, 0], serve: 0, obiettivo, super: 0, superPronto: false, colpi: 0, superFatti: 0, kmhMax: 0, scambio: 0, scambioMax: 0, messaggio: null, auraAttiva: false, ultimoColpo: 0 };
}
async function iniziaPartita(){
  fermaPartita();
  s.m = nuovaPartita(); s.fine = null; s.pausa = false;
  if (s.cpu === s.me) s.cpu = caso(PERSONAGGI.filter(x => x.id !== s.me)).id;
  await scena.personaggi({ me: s.me, cpu: s.cpu });
  const id = ++partitaId;
  if (D.transizione){ tv.classList.add('in-transizione'); await D.transizione({ tv, vista: vista(), attesa, ridotto: s.ridotto }); tv.classList.remove('in-transizione'); }
  if (id !== partitaId) return;
  vai('partita');
  await attesa(s.ridotto ? 300 : 1100);
  giocaPunti(id);
}
function fermaPartita(){ partitaId++; scena.nascondiPalla?.(); }
async function aspettaPausa(id){ while (s.pausa && id === partitaId) await attesa(120); }
let premuto = 0;
function colpoGiocatore(){
  premuto = performance.now();
  phoneEl.classList.remove('swing'); void phoneEl.offsetWidth; phoneEl.classList.add('swing');
}
function messaggio(testo, tipo = '', ms = 1200){
  if (!s.m) return;
  s.m.messaggio = { testo, tipo }; render();
  setTimeout(() => { if (s.m && s.m.messaggio?.testo === testo){ s.m.messaggio = null; if (s.screen === 'partita') render(); } }, ms);
}
async function giocaPunti(id){
  const m = s.m;
  while (id === partitaId && s.screen === 'partita'){
    await aspettaPausa(id);
    const chiServe = m.serve === 0 ? 'me' : 'cpu';
    scena.riposiziona();
    m.scambio = 0; render();
    await attesa(500);
    await scena.servizio(chiServe);
    let da = chiServe, lunghezza = 2 + Math.floor(Math.random()*5), vincitore = null;
    for (let i = 0; i < 12 && id === partitaId; i++){
      await aspettaPausa(id);
      const io = da === 'me';
      const recente = performance.now() - premuto < 1300;
      let superColpo = false, perfetto = false;
      if (io && m.superPronto && recente){ superColpo = true; }
      else if (io && recente) perfetto = true;
      const ultimo = i >= lunghezza || superColpo;
      const fuori = ultimo && !superColpo && Math.random() < 0.5;
      m.colpi += io ? 1 : 0; m.scambio++;
      const kmh = Math.round((superColpo ? 168 : perfetto ? 128 : 96) + Math.random()*22); if (io) m.kmhMax = Math.max(m.kmhMax, kmh);
      if (io){
        m.super = Math.min(1, m.super + (perfetto ? 0.26 : 0.12));
        if (m.super >= 1 && !m.superPronto){ m.superPronto = true; render(); toast('SUPER SHOT pronto: colpisci forte!'); }
      }
      if (superColpo){ m.superPronto = false; m.super = 0; m.superFatti++; tv.classList.add('aura-on'); setTimeout(() => tv.classList.remove('aura-on'), 1600); messaggio('SUPER SHOT', 'super', 1500); }
      else if (perfetto){ messaggio(`Perfetto · ${kmh} km/h`, 'perfetto', 900); }
      render();
      await scena.colpo({ da, fuori, superColpo, perfetto, durata: s.ridotto ? 900 : 1050 });
      if (id !== partitaId) return;
      if (ultimo){ vincitore = superColpo ? da : (fuori ? (io ? 'cpu' : 'me') : da); break; }
      da = io ? 'cpu' : 'me';
    }
    if (id !== partitaId || !vincitore) return;
    m.scambioMax = Math.max(m.scambioMax, m.scambio);
    scena.nascondiPalla();
    const w = vincitore === 'me' ? 0 : 1;
    m.punti[w]++;
    const [a, b] = m.punti;
    const game = (a >= 4 || b >= 4) && Math.abs(a - b) >= 2;
    if (game){
      m.game[w]++; m.punti = [0, 0]; m.serve = 1 - m.serve;
      if (m.game[w] >= m.obiettivo){ return finePartita(id, w === 0); }
      messaggio(w === 0 ? 'Game tuo!' : 'Game dell’avversario', w === 0 ? 'game' : 'game-loro', 1600);
      await attesa(1700);
    } else {
      messaggio(w === 0 ? 'Punto!' : (Math.random() < 0.5 ? 'Fuori' : 'Punto per l’avversario'), w === 0 ? 'punto' : 'punto-loro', 1000);
      await attesa(1100);
    }
  }
}
async function finePartita(id, vinto){
  const m = s.m;
  s.fine = {
    vinto, game: [...m.game], colpi: m.colpi, superFatti: m.superFatti, kmhMax: m.kmhMax || 118, scambioMax: m.scambioMax || 6,
    xp: { livello: 7, prima: 0.42, dopo: vinto ? 0.81 : 0.6, guadagno: vinto ? 120 : 60 },
    punti: vinto ? 2140 : 1760,
  };
  messaggio(vinto ? 'Vittoria!' : 'Partita finita', vinto ? 'vittoria' : 'sconfitta', 1800);
  await attesa(1900);
  if (id !== partitaId) return;
  vai('fine');
}
function fineDiProva(){
  s.m = nuovaPartita();
  s.fine = { vinto: true, game: [2, 1], colpi: 34, superFatti: 2, kmhMax: 172, scambioMax: 11, xp: { livello: 7, prima: 0.42, dopo: 0.81, guadagno: 120 }, punti: 2140 };
}

// ---------- ingressi ----------
function scala(){
  const wrap = $('.tv-wrap'); const r = wrap.getBoundingClientRect();
  k = r.width/1920; tv.style.transform = `scale(${k})`; wrap.style.height = `${1080*k}px`;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  scena.dimensiona(Math.round(1920*Math.min(1, k*dpr)), Math.round(1080*Math.min(1, k*dpr)));
  misuraBersagli();
}
new ResizeObserver(scala).observe($('.tv-wrap'));

tv.addEventListener('pointermove', e => {
  const r = tv.getBoundingClientRect();
  muovi((e.clientX - r.left)/k, (e.clientY - r.top)/k, { mouse: true });
});
tv.addEventListener('pointerdown', e => {
  const r = tv.getBoundingClientRect();
  if (e.pointerType !== 'mouse'){ muovi((e.clientX - r.left)/k, (e.clientY - r.top)/k, { mouse: true }); pos.x = raw.x; pos.y = raw.y; setHot(trovaBersaglio(raw.x, raw.y), { silenzioso: true }); }
});
tv.addEventListener('click', e => {
  e.preventDefault();
  // in campo il cursore non c'è: un clic diretto su un comando (Pausa) vale lo stesso
  const el = e.target.closest('[data-act]');
  if (el && s.screen === 'partita' && !s.pausa){ azione(el.dataset.act, el); return; }
  conferma();
});
window.addEventListener('keydown', e => {
  if (e.target.closest('select, input')) return;
  const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (dir){ e.preventDefault(); navTastiera(...dir); return; }
  if (e.key === 'Enter'){ e.preventDefault(); conferma(); return; }
  if (e.key === ' '){ e.preventDefault(); s.screen === 'partita' && !s.pausa ? colpoGiocatore() : conferma(); return; }
  if (e.key === 'Escape' || e.key === 'Backspace'){ e.preventDefault(); indietro(); return; }
  if (e.key === 'p' || e.key === 'P'){ azione(s.pausa ? 'riprendi' : 'pausa'); }
});

// telefono simulato: tasti e tappetino
phoneEl.addEventListener('click', e => {
  const b = e.target.closest('[data-pact]'); if (!b || b.hasAttribute('data-pad')) return;
  const a = b.dataset.pact;
  if (a === 'indietro') return indietro();
  if (a === 'pausa') return azione('pausa');
  if (a === 'colpo') return colpoGiocatore();
  azione(a);
});
let pad = null;
phoneEl.addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-pad]'); if (!el) return;
  e.preventDefault(); el.setPointerCapture?.(e.pointerId);
  pad = { x: e.clientX, y: e.clientY, t: performance.now(), mosso: 0, el, lungo: setTimeout(() => { if (pad && pad.mosso < 8){ pad.lungoFatto = true; azione('ricentra'); vibra(); } }, 650) };
  el.classList.add('premuto');
});
phoneEl.addEventListener('pointermove', e => {
  if (!pad) return;
  const dx = e.clientX - pad.x, dy = e.clientY - pad.y; pad.x = e.clientX; pad.y = e.clientY;
  pad.mosso += Math.abs(dx) + Math.abs(dy);
  if (pad.mosso > 6 && s.tel === 'pronto'){ usaMouse = false; muovi(raw.x + dx*3.2, raw.y + dy*3.2); }
});
const finePad = () => {
  if (!pad) return;
  clearTimeout(pad.lungo); pad.el.classList.remove('premuto');
  const tocco = pad.mosso < 8 && !pad.lungoFatto && performance.now() - pad.t < 600;
  const azioneEl = pad.el.dataset.pact; pad = null;
  renderTelefono();
  if (!tocco) return;
  if (s.tel === 'punta') return azione('tel:tocca');
  if (azioneEl === 'colpo') return colpoGiocatore();
  conferma();
};
phoneEl.addEventListener('pointerup', finePad); phoneEl.addEventListener('pointercancel', finePad);

// barra di revisione
document.querySelectorAll('[data-scegli-dir]').forEach(b => b.addEventListener('click', () => cambiaDirezione(b.dataset.scegliDir)));
function cambiaDirezione(d){
  if (!DIREZIONI[d] || d === s.dir) return;
  s.dir = d; D = DIREZIONI[d]; scrivi('ssui.dir', d);
  stileDirezione(); scena.personaggi({ me: s.me, cpu: s.cpu }).then(() => scena.vai(s.screen, { subito: true }));
  render({ entrata: true });
  try { history.replaceState(null, '', `#${s.dir}-${s.screen}`); } catch { /* */ }
}
const sel = $('#vai-a');
sel.innerHTML = SCHERMATE.map(([id, nome]) => `<option value="${id}">${nome}</option>`).join('');
sel.addEventListener('change', () => salta(sel.value));
function salta(nome){
  fermaPartita();
  if (!['intro', 'collega'].includes(nome)) s.tel = 'pronto';
  if (nome === 'collega'){ s.tel = 'scan'; s.eccoti = false; }
  if (nome === 'intro'){ s.tel = 'spento'; s.eccoti = false; }
  if (nome === 'pronti') s.modo = s.modo === 'friend' ? 'cpu' : s.modo;
  if (nome === 'partita' || nome === 'pausa'){
    s.m = nuovaPartita(); s.m.punti = [2, 1]; s.m.game = [0, 0]; s.m.super = 0.7;
    vai('partita');
    if (nome === 'pausa'){ s.pausa = true; render(); fuocoPrimo(); scena.servizio('me'); }
    else { const id = ++partitaId; setTimeout(() => giocaPunti(id), 600); }
    return;
  }
  if (nome === 'fine') fineDiProva();
  vai(nome);
}
$('#mostra-tel').addEventListener('click', e => {
  s.telVisibile = !s.telVisibile; document.body.classList.toggle('senza-tel', !s.telVisibile);
  e.currentTarget.setAttribute('aria-pressed', String(s.telVisibile)); requestAnimationFrame(scala);
});
$('#movimento').addEventListener('click', e => {
  s.ridotto = !s.ridotto; scena.ridotto(s.ridotto); e.currentTarget.setAttribute('aria-pressed', String(s.ridotto)); render();
});
$('#movimento').setAttribute('aria-pressed', String(s.ridotto));
$('#ricomincia').addEventListener('click', () => { fermaPartita(); s.tel = 'spento'; s.eccoti = false; s.modo = 'cpu'; vai('intro'); avviaIntro(); });

// ---------- avvio ----------
function daIndirizzo(){
  const h = location.hash.replace('#', '');
  const [d, ...resto] = h.split('-'); const nome = resto.join('-');
  return { d: DIREZIONI[d] ? d : null, nome: SCHERMATE.some(x => x[0] === nome) ? nome : null };
}
let introT = 0;
function avviaIntro(){ clearTimeout(introT); introT = setTimeout(() => { if (s.screen === 'intro') vai('collega'); }, s.ridotto ? 1200 : 2600); }

(async function avvio(){
  const { d, nome } = daIndirizzo();
  if (d){ s.dir = d; D = DIREZIONI[d]; }
  scena.ridotto(s.ridotto);
  stileDirezione(); scala(); scena.avvia();
  scena.precarica([s.me, s.cpu]);
  await scena.personaggi({ me: s.me, cpu: s.cpu });
  render({ entrata: true });
  requestAnimationFrame(tick);
  if (nome && nome !== 'intro') salta(nome); else { vai('intro'); avviaIntro(); }
  document.body.classList.add('pronto');
  setTimeout(() => scena.precarica(PERSONAGGI.map(x => x.id)), 2500);
})();
window.__ssui = { s, vai, salta, azione, cambiaDirezione };
