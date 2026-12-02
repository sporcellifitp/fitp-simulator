// Icone disegnate in codice (griglia 48 × 48), tre famiglie che le direzioni personalizzano con spessore, colori e fondo:
//   linea  contorno geometrico (spessore e terminazioni a scelta)
//   pieno  pittogramma pieno, come i segnali sportivi
//   duo    pieno con un dettaglio nel colore d'accento (var(--icona-acc))
// icona(nome, famiglia, { tratto, punte, classe }) → stringa SVG; il colore è currentColor.

const L = {
  gioca: '<path d="M17 11 L37 24 L17 37 Z"/>',
  indue: '<circle cx="17" cy="16" r="5"/><path d="M7 37 C7 27 27 27 27 37"/><circle cx="31" cy="16" r="5"/><path d="M21 37 C21 27 41 27 41 37"/>',
  sfida: '<path d="M6 22 L42 8 L32 40 L22 28 Z"/><path d="M22 28 L42 8"/>',
  allenamento: '<path d="M19 9 L29 9 L36 36 L12 36 Z"/><path d="M15.5 23 L32.5 23"/><path d="M7 39 L41 39"/>',
  minigiochi: '<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="9.5"/><circle cx="24" cy="24" r="3"/>',
  spogliatoio: '<path d="M16 8 L7 14 L11 23 L15 21 L15 40 L33 40 L33 21 L37 23 L41 14 L32 8 C30 12.5 18 12.5 16 8 Z"/>',
  classifiche: '<path d="M18 14 H30 V40 H18 Z"/><path d="M6 24 H18 V40 H6 Z"/><path d="M30 30 H42 V40 H30 Z"/>',
  opzioni: '<path d="M7 14 H41 M7 24 H41 M7 34 H41"/><circle cx="30" cy="14" r="4.5" class="k"/><circle cx="16" cy="24" r="4.5" class="k"/><circle cx="34" cy="34" r="4.5" class="k"/>',
  telefono: '<rect x="14" y="5" width="20" height="38" rx="4"/><path d="M21 37 H27"/>',
  trofeo: '<path d="M14 8 H34 V18 C34 26 28 30 24 30 C20 30 14 26 14 18 Z"/><path d="M14 12 H8 C8 20 11 22 14 22 M34 12 H40 C40 20 37 22 34 22"/><path d="M24 30 V36 M16 41 H32 L30 36 H18 Z"/>',
  pallina: '<circle cx="24" cy="24" r="16"/><path d="M11 14 C19 20 19 28 11 34 M37 14 C29 20 29 28 37 34"/>',
  racchetta: '<ellipse cx="19" cy="18" rx="11" ry="13.5" transform="rotate(-40 19 18)"/><path d="M27.5 27.5 L40 40"/>',
};
const P = {
  gioca: '<path d="M15 9 L39 24 L15 39 Z"/>',
  indue: '<circle cx="16" cy="15" r="6"/><path d="M5 39 C5 26 27 26 27 39 Z"/><circle cx="32" cy="15" r="6"/><path d="M21 39 C21 26 43 26 43 39 Z"/>',
  sfida: '<path d="M4 22 L44 6 L33 42 L22 29 Z"/>',
  allenamento: '<path d="M19.5 8 H28.5 L30.5 17 H17.5 Z"/><path d="M16 25 H32 L35 37 H13 Z"/><rect x="7" y="38" width="34" height="5" rx="1"/>',
  minigiochi: '<path fill-rule="evenodd" d="M24 6 A18 18 0 1 1 23.99 6 Z M24 13 A11 11 0 1 0 24.01 13 Z"/><circle cx="24" cy="24" r="5"/>',
  spogliatoio: '<path d="M16 7 L6 13 L10.5 24 L15 22 L15 42 L33 42 L33 22 L37.5 24 L42 13 L32 7 C30 12 18 12 16 7 Z"/>',
  classifiche: '<rect x="17" y="12" width="14" height="30" rx="1"/><rect x="4" y="23" width="13" height="19" rx="1"/><rect x="31" y="29" width="13" height="13" rx="1"/>',
  opzioni: '<rect x="6" y="12" width="36" height="4" rx="2"/><rect x="6" y="22" width="36" height="4" rx="2"/><rect x="6" y="32" width="36" height="4" rx="2"/><circle cx="30" cy="14" r="6"/><circle cx="16" cy="24" r="6"/><circle cx="34" cy="34" r="6"/>',
  telefono: '<path fill-rule="evenodd" d="M17 4 H31 A4 4 0 0 1 35 8 V40 A4 4 0 0 1 31 44 H17 A4 4 0 0 1 13 40 V8 A4 4 0 0 1 17 4 Z M17 9 V36 H31 V9 Z"/>',
  trofeo: '<path d="M13 7 H35 V18 C35 27 29 31 24 31 C19 31 13 27 13 18 Z"/><path d="M13 11 H7 C7 21 10 23 13 23 Z M35 11 H41 C41 21 38 23 35 23 Z" /><rect x="21.5" y="30" width="5" height="7"/><path d="M15 43 H33 L31 36 H17 Z"/>',
  pallina: '<path fill-rule="evenodd" d="M24 6 A18 18 0 1 1 23.99 6 Z M10 13 C19 19 19 29 10 35 L12.5 37 C22 30 22 18 12.5 11 Z M38 13 C29 19 29 29 38 35 L35.5 37 C26 30 26 18 35.5 11 Z"/>',
  racchetta: '<path fill-rule="evenodd" d="M19 3 A12 14.5 -40 1 1 18.99 3 Z" transform="rotate(-40 19 18)"/><path d="M26 29 L29 26 L43 40 L40 43 Z"/>',
};
// dettaglio d'accento per la famiglia duo (sopra il pittogramma pieno)
const D = {
  gioca: '<circle cx="35" cy="35" r="7" class="a"/>',
  indue: '<circle cx="32" cy="15" r="6" class="a"/><path d="M21 39 C21 26 43 26 43 39 Z" class="a"/>',
  sfida: '<path d="M22 29 L44 6 L26 34 Z" class="a"/>',
  allenamento: '<path d="M17.5 17 H30.5 L32 25 H16 Z" class="a"/>',
  minigiochi: '<circle cx="24" cy="24" r="5" class="a"/>',
  spogliatoio: '<path d="M15 26 H33 V31 H15 Z" class="a"/>',
  classifiche: '<rect x="17" y="12" width="14" height="30" rx="1" class="a"/>',
  opzioni: '<circle cx="30" cy="14" r="6" class="a"/><circle cx="16" cy="24" r="6" class="a"/><circle cx="34" cy="34" r="6" class="a"/>',
  telefono: '<rect x="17" y="9" width="14" height="27" class="a"/>',
  trofeo: '<path d="M13 7 H35 V12 H13 Z" class="a"/>',
  pallina: '<path d="M10 13 C19 19 19 29 10 35 L12.5 37 C22 30 22 18 12.5 11 Z M38 13 C29 19 29 29 38 35 L35.5 37 C26 30 26 18 35.5 11 Z" class="a"/>',
  racchetta: '<path d="M26 29 L29 26 L43 40 L40 43 Z" class="a"/>',
};
export const NOMI_ICONE = Object.keys(L);

export function icona(nome, famiglia = 'linea', { tratto = 3, punte = 'round', classe = '' } = {}){
  const cls = `icona icona-${famiglia} ${classe}`.trim();
  if (famiglia === 'linea'){
    return `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${tratto}" stroke-linecap="${punte}" stroke-linejoin="${punte === 'round' ? 'round' : 'miter'}">${L[nome] || ''}</svg>`;
  }
  const corpo = P[nome] || '';
  const acc = famiglia === 'duo' ? (D[nome] || '') : '';
  return `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true" fill="currentColor">${corpo}${acc}</svg>`;
}
