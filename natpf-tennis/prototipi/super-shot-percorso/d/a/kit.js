// A · Diretta · pezzi comuni: tavolozza, caratteri, logo, segni piccoli e mattoni HTML (barre, linguette, tabellini).
// Ogni schermata del percorso è costruita con questi pezzi, come le pagine di uno stesso canale sportivo.
import { icona } from '../../icone.js';

export const C = { carta: '#EDF0F4', inch: '#0E1A3A', lime: '#C8F031', blu: '#1F5BD6', linea: '#C6CEDA', corallo: '#FF5B3A', grigio: '#E4E9F0', t2: '#4A5672' };
export const DISPLAY = "'Sofia Sans Extra Condensed', 'Arial Narrow', sans-serif";
export const TESTO = "'Sofia Sans', 'Segoe UI', sans-serif";

export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// logo a tabellone: due righe blu notte, il pallino del servizio, la linguetta lime con la cucitura della pallina
export function logo(v = 'menu'){
  const mono = v === 'mono';
  const fondo = C.inch, acc = mono ? '#ffffff' : C.lime;
  return `<svg class="a-logo-svg a-logo-${v}" viewBox="0 0 430 150" role="img" aria-label="Super Shot">
    <rect x="0" y="0" width="364" height="70" fill="${fondo}"/>
    <rect x="0" y="78" width="364" height="70" fill="${fondo}"/>
    <rect x="372" y="0" width="58" height="148" fill="${acc}"/>
    <path d="M415 10 C384 34 418 58 401 74 C384 90 418 114 387 138" fill="none" stroke="${fondo}" stroke-width="7" stroke-linecap="square"/>
    <circle cx="34" cy="35" r="12" fill="${acc}"/>
    <text x="62" y="60" fill="#fff" font-family="${DISPLAY}" font-weight="900" font-style="italic" font-size="66" letter-spacing="1">SUPER</text>
    <text x="62" y="138" fill="#fff" font-family="${DISPLAY}" font-weight="900" font-style="italic" font-size="66" letter-spacing="1">SHOT</text>
  </svg>`;
}

export const ic = n => icona(n, 'linea', { tratto: 3.6, punte: 'square' });
export const icp = n => icona(n, 'pieno');
// pallino (quello del servizio): segna la scelta attuale; `lime` = attivo
export const pt = (cls = '') => `<span class="a-pt ${cls}"></span>`;
const svg = (corpo, extra = '') => `<svg class="icona" viewBox="0 0 48 48" aria-hidden="true" ${extra}>${corpo}</svg>`;
export const SEGNI = {
  sx: svg('<path d="M30 9 L15 24 L30 39" fill="none" stroke="currentColor" stroke-width="6.5" stroke-linecap="square"/>'),
  dx: svg('<path d="M18 9 L33 24 L18 39" fill="none" stroke="currentColor" stroke-width="6.5" stroke-linecap="square"/>'),
  piu: svg('<path d="M24 9 V39 M9 24 H39" fill="none" stroke="currentColor" stroke-width="7"/>'),
  meno: svg('<path d="M9 24 H39" fill="none" stroke="currentColor" stroke-width="7"/>'),
  fatto: svg('<path d="M9 25 L19.5 35.5 L39.5 13" fill="none" stroke="currentColor" stroke-width="6.5" stroke-linecap="square"/>'),
  pausa: svg('<rect x="11" y="9" width="9" height="30" fill="currentColor"/><rect x="28" y="9" width="9" height="30" fill="currentColor"/>'),
  copia: svg('<path d="M16 16 H38 V40 H16 Z M10 32 V8 H31" fill="none" stroke="currentColor" stroke-width="3.6"/>'),
  menu: svg('<rect x="8" y="10" width="32" height="6" fill="currentColor"/><rect x="8" y="21" width="32" height="6" fill="currentColor"/><rect x="8" y="32" width="22" height="6" fill="currentColor"/>'),
  x: svg('<path d="M12 12 L36 36 M36 12 L12 36" fill="none" stroke="currentColor" stroke-width="6.5" stroke-linecap="square"/>'),
};

// bersaglio del puntatore (contratto: data-t, data-act, data-voce, data-primo)
export const T = (act, voce, inner, cls = '', extra = '') => `<div class="${cls}" data-t data-act="${act}" data-voce="${esc(voce)}" ${extra}>${inner}</div>`;

// barra da tabellone (come le voci del menu): linguetta con l'icona e testo grande, taglio diagonale a destra
export const barra = (act, voce, testo, iconaHtml, cls = '', extra = '') =>
  T(act, voce, `<span class="tab">${iconaHtml}</span><span class="txt">${testo}</span>`, `a-bar ${cls}`, extra);
// azione principale della pagina (lime: la cosa che porta in campo)
export const via = (act, voce, testo, extra = '', iconaHtml = icp('gioca')) => barra(act, voce, testo, iconaHtml, 'a-via', extra);

// titolo della pagina: la linguetta della voce da cui si arriva e la barra blu notte col nome della sezione
export const titolo = (testo, iconaHtml, cls = '') => `<div class="a-tit ${cls}"><span class="tab">${iconaHtml}</span><h1>${testo}</h1></div>`;
export const canale = () => `<div class="a-canale">${logo('menu')}</div>`;
export const indietro = () => T('indietro', '‹ Indietro', `${SEGNI.sx}<span>Indietro</span>`, 'a-ind');
// pagina: fondo trasparente (si vede lo studio), titolo, logo del canale, Indietro in basso a sinistra
export const pagina = (nome, corpo, { tit = '', sotto = '', ind = true } = {}) =>
  `<div class="a-pg a-pg-${nome}">${tit}${sotto ? `<div class="a-sotto">${sotto}</div>` : ''}${canale()}${corpo}${ind ? indietro() : ''}</div>`;
