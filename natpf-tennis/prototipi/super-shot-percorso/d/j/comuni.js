// J · Stadio · pezzi comuni: colori, caratteri, emblema, icone e bersagli. Ripresi dalla direzione approvata
// (../super-shot-identita/d/j.js) senza cambiarli: il menu resta quello, il resto del percorso usa gli stessi pezzi.
import { icona } from '../../icone.js';

export const C = { cielo: '#9FD3FF', cielo2: '#E8F5FF', campo: '#2B6CD4', fuori: '#2F9E5B', rosso: '#D9434A', giallo: '#E9B824', bianco: '#FFFFFF', blu: '#2350A8',
  inch: '#10131A', lime: '#C8F031', grigio: '#E9EDF2', cemento: '#C9D0D9', tab: '#1C2230', tab2: '#2A3242', muto: '#566070', aura: '#FF5A1F', verde: '#2DBE60' };
export const DISPLAY = "'Khand', 'Arial Narrow', sans-serif", TESTO = "'Figtree', 'Segoe UI', sans-serif";

const stella = (cx, cy, r, col) => {
  const p = []; for (let i = 0; i < 10; i++){ const a = -Math.PI/2 + i*Math.PI/5, k = i % 2 ? r*0.45 : r; p.push(`${(cx + Math.cos(a)*k).toFixed(1)},${(cy + Math.sin(a)*k).toFixed(1)}`); }
  return `<polygon points="${p.join(' ')}" fill="${col}"/>`;
};
const SEAM = (cx, cy, r, col, w) => `<path d="M${cx - r*0.78} ${cy - r*0.62} C${cx - r*0.2} ${cy - r*0.25} ${cx - r*0.2} ${cy + r*0.25} ${cx - r*0.78} ${cy + r*0.62} M${cx + r*0.78} ${cy - r*0.62} C${cx + r*0.2} ${cy - r*0.25} ${cx + r*0.2} ${cy + r*0.25} ${cx + r*0.78} ${cy + r*0.62}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;

// Emblema rotondo da torneo (SUPER sull'arco in alto, SHOT su quello in basso, due stelle, pallina al centro);
// 'piccolo' = versione piatta in riga; 'mono' = a un colore; 'segno' = solo anello e pallina (per le misure piccole).
let nLoghi = 0;
export function logo(v = 'menu'){
  if (v === 'piccolo') return `<svg class="j-logo-svg j-logo-piatto" viewBox="0 0 490 96" role="img" aria-label="Super Shot">
    <circle cx="48" cy="48" r="44" fill="${C.inch}"/><circle cx="48" cy="48" r="30" fill="${C.lime}"/>${SEAM(48, 48, 30, C.inch, 5)}
    <text x="112" y="74" fill="${C.inch}" font-family="${DISPLAY}" font-weight="700" font-size="76" letter-spacing="2">SUPER SHOT</text></svg>`;
  if (v === 'segno') return `<svg class="j-logo-svg j-logo-segno" viewBox="0 0 96 96" aria-hidden="true">
    <circle cx="48" cy="48" r="47" fill="${C.inch}"/><circle cx="48" cy="48" r="33" fill="#fff"/><circle cx="48" cy="48" r="25" fill="${C.lime}"/>${SEAM(48, 48, 25, C.inch, 4)}</svg>`;
  const mono = v === 'mono', id = `j-arco-${++nLoghi}`;
  const anello = C.inch, testo = C.bianco, disco = C.bianco, palla = mono ? C.inch : C.lime, cuc = mono ? C.bianco : C.inch, st = mono ? C.bianco : C.giallo;
  return `<svg class="j-logo-svg j-logo-${v}" viewBox="0 0 240 240" role="img" aria-label="Super Shot">
    <defs><path id="${id}-a" d="M33 120 A87 87 0 0 1 207 120"/><path id="${id}-b" d="M16 120 A104 104 0 0 0 224 120"/></defs>
    <circle cx="120" cy="120" r="118" fill="${anello}"/>
    <circle cx="120" cy="120" r="76" fill="${disco}"/>
    <circle cx="120" cy="120" r="80" fill="none" stroke="${disco}" stroke-width="2"/>
    <text fill="${testo}" font-family="${DISPLAY}" font-weight="700" font-size="40" letter-spacing="5"><textPath href="#${id}-a" startOffset="50%" text-anchor="middle">SUPER</textPath></text>
    <text fill="${testo}" font-family="${DISPLAY}" font-weight="700" font-size="40" letter-spacing="5"><textPath href="#${id}-b" startOffset="50%" text-anchor="middle">SHOT</textPath></text>
    ${stella(22, 120, 11, st)}${stella(218, 120, 11, st)}
    <circle cx="120" cy="120" r="54" fill="${palla}"/>${SEAM(120, 120, 54, cuc, 7)}
  </svg>`;
}

export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const ic = n => icona(n, 'linea', { tratto: 3, punte: 'round' });
export const icp = n => icona(n, 'pieno');
export const SPUNTA = '<svg class="j-spunta" viewBox="0 0 48 48" aria-hidden="true"><path d="M10 25 L20 35 L38 13" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const FRECCIA = (verso = 'sx') => `<svg class="j-freccia-svg" viewBox="0 0 48 48" aria-hidden="true"><path d="${verso === 'sx' ? 'M30 9 L15 24 L30 39' : 'M18 9 L33 24 L18 39'}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const PAUSA = '<svg class="j-pausa-svg" viewBox="0 0 48 48" aria-hidden="true"><rect x="12" y="9" width="8" height="30" rx="1.5" fill="currentColor"/><rect x="28" y="9" width="8" height="30" rx="1.5" fill="currentColor"/></svg>';

// bersaglio: ogni voce ha data-t, data-act, data-voce (contratto del motore)
export const T = (act, voce, html, cls = 'j-btn', extra = '') => `<div class="${cls}" data-t data-act="${act}" data-voce="${esc(voce)}" ${extra}>${html}</div>`;
// intestazione delle schermate: linguetta bianca con il segno dell'emblema e il titolo; Indietro in alto a destra,
// dove nel menu sta OPZIONI
export const testa = titolo => `<div class="j-testa"><span class="em">${logo('segno')}</span><h1>${titolo}</h1></div>`;
export const indietro = () => T('indietro', '‹ Indietro', `${FRECCIA('sx')}<span>INDIETRO</span>`, 'j-ind');
export const stato = (S, pronto = 'Telefono collegato') => {
  const on = S.telefono === 'pronto';
  return `<span class="j-stato${on ? '' : ' spento'}"><span class="pt"></span>${on ? pronto : 'Senza telefono'}</span>`;
};
