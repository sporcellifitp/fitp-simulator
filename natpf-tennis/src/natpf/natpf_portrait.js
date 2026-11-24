// Ritratti del personaggio NATPF per l'HUD (tabellone, lobby, vittoria): SVG semplici, coerenti con il modello 3D
// (testa tonda, capelli castani voluminosi, fascia, sopracciglia decise, occhi piccoli scuri, polo con colletto).
// I colori arrivano dalle stesse varianti del personaggio; qui solo numeri, niente three.js, così l'HUD resta leggero.
// B83: anche i personaggi inventati di Tennis Simulator (natpf_personaggi_generici.js), disegnati dal loro aspetto:
// carnagione, taglio e colore dei capelli, sopracciglia, maglia (polo, maglietta, canotta, vestito) con il motivo,
// fascia, visiera o cappellino, occhiali sportivi.
import { personaggioGenerico, CARNAGIONI } from './natpf_personaggi_generici.js';
const LOOKS = {
  p1: { skin: '#f0c19a', skinShade: '#d99f78', hair: '#7b4a2b', hairLight: '#9a6440', brow: '#24150d', polo: '#f5f6f2', poloShade: '#d9dce3',
    collar: '#f5f6f2', placket: '#e3e6ea', button: '#aeb5c2', band: '#ffffff', bandShade: '#d7dbe3', badge: '#16378f' },
  cpu: { skin: '#d59d77', skinShade: '#b97f5b', hair: '#2a1c14', hairLight: '#463126', brow: '#160e09', polo: '#16378f', poloShade: '#0e2665',
    collar: '#ffffff', placket: '#1c45ad', button: '#ffffff', band: '#ffffff', bandShade: '#d7dbe3', badge: '#0b1a45' },
  p2: { skin: '#e6b38c', skinShade: '#c8916a', hair: '#7a3f22', hairLight: '#99583a', brow: '#2c160b', polo: '#f5f6f2', poloShade: '#d9dce3',
    collar: '#ff3d8b', placket: '#ff3d8b', button: '#ffffff', band: '#ff3d8b', bandShade: '#d42c70', badge: '#7a1d48' },
};
// B24 · Lob & Drop (natpf_lob_drop.js): ritratti delle due mascotte, con i colori della foto di riferimento
const MASCOTS = {
  drop: { body: '#1f6fd6', shade: '#1556ad', badge: '#0b2f6b', iris: '#1a9a62' },
  lob: { body: '#ffdd1f', shade: '#e0b400', badge: '#1556ad', iris: '#2f95ea', visor: '#1f6fd6', visorShade: '#1556ad' },
};
export const PORTRAIT_LOOKS = Object.freeze([...Object.keys(LOOKS), ...Object.keys(MASCOTS)]);

/* ---------- B83 · ritratti dei personaggi del generico ---------- */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = a => `#${a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
const verso = (h, k, a = 0) => toHex(rgb(h).map(v => v + (a - v)*k));      // verso il nero (a = 0) o il bianco (a = 255)
const scuro = (h, k) => verso(h, k, 0), chiaro = (h, k) => verso(h, k, 255);
const luce = h => { const [r, g, b] = rgb(h); return (0.299*r + 0.587*g + 0.114*b)/255; };
// capelli: [dietro la testa, davanti] per taglio (coordinate del ritratto 120 × 120; testa da y 28 a 85)
const LATI_CORTI = 'M 29 50 C 27 40, 29 32, 34 28 L 37 44 Z M 91 50 C 93 40, 91 32, 86 28 L 83 44 Z';
const CALOTTA = 'M 29.5 48 C 29 33, 42 26, 60 26 C 78 26, 91 33, 90.5 48 C 84 39, 74 36, 60 36 C 46 36, 36 39, 29.5 48 Z';
const BASETTE = 'M 29.5 48 C 29 40, 30 36, 33 33 L 33.5 50 Z M 90.5 48 C 91 40, 90 36, 87 33 L 86.5 50 Z';
function capelliSVG(taglio, c){
  const h = c.hair, hl = c.hairLight, cerchi = l => l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${h}"/>`).join('');
  const riga = `<path d="M 44 29 C 52 27, 62 27, 70 29" fill="none" stroke="${hl}" stroke-width="2.2" stroke-linecap="round"/>`;
  switch (taglio){
    case 'calvo': return ['', `<path d="M 46 33 C 52 30, 60 30, 66 32" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity=".28"/>`];
    case 'rasati': return ['', `<path d="${CALOTTA}" fill="${h}" opacity=".92"/><path d="${BASETTE}" fill="${h}" opacity=".92"/>`];
    case 'ciuffo': return ['', `<path d="${LATI_CORTI}" fill="${h}"/><path d="${CALOTTA}" fill="${h}"/>${cerchi([[50, 26, 11], [62, 21, 13], [73, 25, 10]])}<path d="M 52 18 C 58 13, 68 13, 74 19" fill="none" stroke="${hl}" stroke-width="2.4" stroke-linecap="round"/>`];
    case 'ricci': return [cerchi([[30, 46, 9], [90, 46, 9], [32, 36, 10], [88, 36, 10]]),
      cerchi([[38, 31, 9], [47, 25, 9.5], [57, 22, 10], [68, 23, 10], [78, 27, 9.5], [85, 34, 8.5], [34, 39, 7.5], [52, 30, 8], [64, 29, 8], [75, 32, 7.5]])
        + `<path d="M 44 22 C 47 19, 51 19, 53 21 M 63 18 C 66 16, 70 17, 72 20" fill="none" stroke="${hl}" stroke-width="2" stroke-linecap="round"/>`];
    case 'afro': return [`<circle cx="60" cy="46" r="41" fill="${h}"/>`, `<path d="M 30 48 C 30 34, 42 29, 60 29 C 78 29, 90 34, 90 48 C 82 40, 72 37, 60 37 C 48 37, 38 40, 30 48 Z" fill="${h}"/><path d="M 32 22 C 40 13, 52 9, 62 9" fill="none" stroke="${hl}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>`];
    case 'coda': return [`<path d="M 80 34 C 99 34, 106 52, 101 76 C 99 84, 95 88, 92 90 C 94 76, 92 58, 84 46 Z" fill="${h}"/><circle cx="85" cy="38" r="4" fill="${hl}"/>`, `<path d="${CALOTTA}" fill="${h}"/><path d="M 29.5 48 C 29 40, 30 36, 33 33 L 33.5 50 Z" fill="${h}"/>${riga}`];
    case 'chignon': return [`<circle cx="60" cy="20" r="12" fill="${h}"/><path d="M 52 18 C 56 15, 64 15, 68 18" fill="none" stroke="${hl}" stroke-width="2" stroke-linecap="round"/>`, `<path d="${CALOTTA}" fill="${h}"/><path d="${BASETTE}" fill="${h}"/>${riga}`];
    case 'treccine': return [[27, 33, 87, 93].map(x => `<path d="M ${x} 46 L ${x} 100" stroke="${h}" stroke-width="5.2" stroke-linecap="round" stroke-dasharray="5 1.6"/>`).join(''),
      `<path d="${CALOTTA}" fill="${h}"/><path d="M 40 30 L 44 37 M 52 27 L 54 36 M 66 27 L 66 36 M 78 30 L 76 37" stroke="${hl}" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>`];
    case 'caschetto': return [`<path d="M 26 52 C 24 30, 40 21, 60 21 C 80 21, 96 30, 94 52 L 95 80 C 90 84, 85 84, 83 80 L 82 56 L 38 56 L 37 80 C 35 84, 30 84, 25 80 Z" fill="${h}"/>`,
      `<path d="M 30 48 C 31 31, 45 25, 60 25 C 75 25, 89 31, 90 48 C 82 43, 72 45, 66 41 C 60 45, 48 44, 30 48 Z" fill="${h}"/><path d="M 42 30 C 50 27, 58 27, 64 28" fill="none" stroke="${hl}" stroke-width="2.2" stroke-linecap="round"/>`];
    default: {   // corti: i ciuffi dei Classici
      const puffs = [[38, 34, 11], [48, 27, 12], [60, 24, 13], [72, 27, 12], [82, 34, 11], [54, 31, 10], [67, 31, 10]];
      return ['', `<path d="${LATI_CORTI}" fill="${h}"/>${cerchi(puffs)}<path d="M 44 22 C 50 18, 56 18, 60 21 M 64 20 C 70 17, 76 19, 79 24" fill="none" stroke="${hl}" stroke-width="2.4" stroke-linecap="round"/>`];
    }
  }
}
// maglia: [forma del busto (anche ritaglio del motivo), pezzi sopra]
function magliaSVG(A, c, id){
  const M = A.maglia, col = M.colore, ombra = scuro(col, .14), rif = M.rifiniture, tipo = M.tipo;
  const busto = 'M 16 122 C 18 100, 36 90, 60 90 C 84 90, 102 100, 104 122 Z';
  const senzaManiche = tipo === 'canotta' || tipo === 'vestito';
  const forma = senzaManiche ? 'M 33 122 C 35 105, 41 96, 45.5 91.5 L 51 91.5 C 53 100, 67 100, 69 91.5 L 74.5 91.5 C 79 96, 85 105, 87 122 Z' : busto;
  let out = senzaManiche ? `<path d="${busto}" fill="${c.skin}" stroke="${c.skinShade}" stroke-width="1.4"/>` : '';
  out += `<path d="${forma}" fill="${col}" stroke="${ombra}" stroke-width="1.6"/>`;
  if (!senzaManiche) out += `<path d="M 22 120 C 25 104, 34 97, 44 94" fill="none" stroke="${ombra}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
  // motivo, ritagliato nella forma della maglia
  const m = M.motivo, cm = M.coloreMotivo;
  if (m === 'fascia') out += `<g clip-path="url(#${id}-maglia)"><rect x="0" y="104" width="120" height="8" fill="${cm}"/></g>`;
  else if (m === 'righe') out += `<g clip-path="url(#${id}-maglia)"><rect x="0" y="101" width="120" height="3.2" fill="${cm}"/><rect x="0" y="108" width="120" height="3.2" fill="${cm}"/></g>`;
  const scollo = m === 'bordo' ? cm : rif, largo = m === 'bordo' ? 4.4 : 3.2;
  if (tipo === 'polo'){
    out += `<path d="M 57 94 L 63 94 L 62.5 112 L 57.5 112 Z" fill="${scuro(col, .06)}" stroke="${ombra}" stroke-width=".8"/>`
      + `<circle cx="60" cy="100" r="1.5" fill="${rif}"/><circle cx="60" cy="106" r="1.5" fill="${rif}"/>`
      + `<path d="M 45 88 L 60 95 L 52 103 Z" fill="${rif}" stroke="${ombra}" stroke-width="1" stroke-linejoin="round"/>`
      + `<path d="M 75 88 L 60 95 L 68 103 Z" fill="${rif}" stroke="${ombra}" stroke-width="1" stroke-linejoin="round"/>`;
  } else if (senzaManiche) out += `<path d="M 51 92 C 53 100, 67 100, 69 92" fill="none" stroke="${scollo}" stroke-width="${largo}" stroke-linecap="round"/>`;
  else out += `<path d="M 48 91.5 C 52 99, 68 99, 72 91.5" fill="none" stroke="${scollo}" stroke-width="${largo}" stroke-linecap="round"/>`;
  return [forma, out];
}
function copricapoSVG(tipo, col){
  const om = scuro(col, .16), lume = luce(col) > .8 ? '#d7dbe3' : om;
  const tesa = `<path d="M 31 46 C 44 41.5, 76 41.5, 89 46 C 84 53, 36 53, 31 46 Z" fill="${col}" stroke="${lume}" stroke-width="1.1" stroke-linejoin="round"/><path d="M 36 49 C 48 51.5, 72 51.5, 84 49" fill="none" stroke="${om}" stroke-width="1.2" opacity=".6"/>`;
  if (tipo === 'fascia') return `<path d="M 28.5 38.5 C 44 33, 76 33, 91.5 38.5 L 91 46.5 C 76 41.5, 44 41.5, 29 46.5 Z" fill="${col}" stroke="${lume}" stroke-width="1.1" stroke-linejoin="round"/>`
    + `<path d="M 31 41 C 46 36.5, 74 36.5, 89 41" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity=".45"/>`;
  if (tipo === 'visiera') return `<path d="M 28.5 39.5 C 44 34, 76 34, 91.5 39.5 L 91 46.5 C 76 41.5, 44 41.5, 29 46.5 Z" fill="${col}" stroke="${lume}" stroke-width="1.1" stroke-linejoin="round"/>${tesa}`;
  if (tipo === 'cappellino') return `<path d="M 27 46 C 27 25, 42 16, 60 16 C 78 16, 93 25, 93 46 C 80 41, 40 41, 27 46 Z" fill="${col}" stroke="${lume}" stroke-width="1.2" stroke-linejoin="round"/>`
    + `<path d="M 60 17 L 60 42" stroke="${om}" stroke-width="1" opacity=".5"/><circle cx="60" cy="16.5" r="2.4" fill="${col}" stroke="${lume}" stroke-width=".8"/>${tesa}`;
  return '';
}
function genericoSVG(p, id, className, dataId){
  const { corpo, abbigliamento: A } = p.aspetto, skin = CARNAGIONI[corpo.carnagione], hair = corpo.capelli.colore;
  const c = { skin, skinShade: scuro(skin, .16), hair, hairLight: luce(hair) > .55 ? scuro(hair, .2) : chiaro(hair, .28), brow: scuro(hair, .42) };
  const badge = scuro(A.maglia.colore, luce(A.maglia.colore) > .8 ? .55 : .35);
  const [dietro, davanti] = capelliSVG(corpo.capelli.taglio, c), [forma, maglia] = magliaSVG(A, c, id);
  const sopr = corpo.viso.sopracciglia === 'sottili' ? 3.2 : corpo.viso.sopracciglia === 'folte' ? 5.8 : 4.6;
  const occhi = A.occhiali.tipo === 'sportivi'
    ? `<path d="M 33.5 56 C 46 52, 74 52, 86.5 56 L 85.5 65.5 C 74 68, 46 68, 34.5 65.5 Z" fill="#18202c" stroke="${A.occhiali.colore}" stroke-width="2.2" stroke-linejoin="round"/><path d="M 40 58 C 46 56.5, 52 56.5, 56 57" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity=".5"/>`
    : '<ellipse cx="48.5" cy="61" rx="3.3" ry="4.4" fill="#16110e"/><ellipse cx="71.5" cy="61" rx="3.3" ry="4.4" fill="#16110e"/><circle cx="47.5" cy="59.4" r="1.1" fill="#ffffff"/><circle cx="70.5" cy="59.4" r="1.1" fill="#ffffff"/>';
  const viso = 'M 29 48 C 29 34, 41 28, 60 28 C 79 28, 91 34, 91 48 C 92 66, 82 85, 60 85 C 38 85, 28 66, 29 48 Z';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" class="${className}" data-look="${p.id}"${dataId ? ` data-pl-id="${dataId}"` : ''} role="img" aria-label="Ritratto di ${p.nome}">
  <defs>
    <radialGradient id="${id}-bg" cx="50%" cy="38%" r="62%"><stop offset="0" stop-color="#ffffff" stop-opacity=".34"/><stop offset="1" stop-color="${badge}" stop-opacity=".62"/></radialGradient>
    <radialGradient id="${id}-skin" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#ffffff" stop-opacity=".2"/><stop offset=".55" stop-color="${skin}" stop-opacity="0"/><stop offset="1" stop-color="${c.skinShade}" stop-opacity=".55"/></radialGradient>
    <clipPath id="${id}-clip"><circle cx="60" cy="60" r="56"/></clipPath>
    <clipPath id="${id}-maglia"><path d="${forma}"/></clipPath>
  </defs>
  <circle cx="60" cy="60" r="56" fill="url(#${id}-bg)"/>
  <g clip-path="url(#${id}-clip)">
    ${dietro}
    ${maglia}
    <rect x="52" y="80" width="16" height="13" rx="6" fill="${skin}"/>
    <ellipse cx="29.5" cy="57" rx="5" ry="7.5" fill="${skin}" stroke="${c.skinShade}" stroke-width="1"/>
    <ellipse cx="90.5" cy="57" rx="5" ry="7.5" fill="${skin}" stroke="${c.skinShade}" stroke-width="1"/>
    <path d="${viso}" fill="${skin}"/>
    <path d="${viso}" fill="url(#${id}-skin)" stroke="${c.skinShade}" stroke-width="1.1"/>
    ${davanti}
    ${copricapoSVG(A.testa.tipo, A.testa.colore)}
    <path d="M 41 51.5 L 54 53.5" stroke="${c.brow}" stroke-width="${sopr}" stroke-linecap="round"/>
    <path d="M 79 51.5 L 66 53.5" stroke="${c.brow}" stroke-width="${sopr}" stroke-linecap="round"/>
    ${occhi}
    <ellipse cx="60" cy="69" rx="3" ry="2.2" fill="${c.skinShade}" opacity=".75"/>
    <path d="M 55 76 C 58 77.5, 62 77.5, 65 76" fill="none" stroke="${scuro(skin, .62)}" stroke-width="2.2" stroke-linecap="round"/>
  </g>
  <circle cx="60" cy="60" r="55.2" fill="none" stroke="#ffffff" stroke-opacity=".7" stroke-width="1.6"/>
</svg>`;
}
const LABEL = { p1: 'Ritratto del giocatore 1', cpu: "Ritratto dell'avversario", p2: 'Ritratto del giocatore 2', drop: 'Ritratto di Drop', lob: 'Ritratto di Lob' };

// Ritratto di una mascotte: testa grande, occhi grandi (contorno nero, iride colorata), bocca aperta che sorride;
// Drop con la fascia bianca e il ciuffo, Lob con la punta, la visiera blu e gli occhiali.
function mascotSVG(key, id, className, dataId){
  const c = MASCOTS[key], lob = key === 'lob';
  const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" stroke="#12141a" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="${(r*0.74).toFixed(1)}" fill="${c.iris}"/>`
    + `<circle cx="${x}" cy="${y}" r="${(r*0.46).toFixed(1)}" fill="#12141a"/><circle cx="${(x - r*0.26).toFixed(1)}" cy="${(y - r*0.3).toFixed(1)}" r="${(r*0.24).toFixed(1)}" fill="#ffffff"/>`
    + `<circle cx="${(x + r*0.24).toFixed(1)}" cy="${(y + r*0.26).toFixed(1)}" r="${(r*0.11).toFixed(1)}" fill="#ffffff"/>`;
  const head = lob
    ? `<path d="M 66 16 C 74 12, 84 6, 88 2 C 88 12, 84 22, 78 28 C 92 36, 98 48, 98 62 C 98 84, 82 98, 60 98 C 38 98, 22 84, 22 62 C 22 44, 34 30, 52 26 C 58 24, 62 20, 66 16 Z" fill="${c.body}" stroke="${c.shade}" stroke-width="1.4" stroke-linejoin="round"/>`
    : `<ellipse cx="60" cy="60" rx="42" ry="37" fill="${c.body}" stroke="${c.shade}" stroke-width="1.4"/>`;
  const hat = lob
    ? `<path d="M 21 50 C 34 36, 86 36, 99 50 L 99 58 C 86 48, 34 48, 21 58 Z" fill="${c.visor}" stroke="${c.visorShade}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M 12 62 C 24 50, 70 46, 96 54 C 78 56, 40 62, 18 72 C 12 72, 9 67, 12 62 Z" fill="${c.visor}" stroke="${c.visorShade}" stroke-width="1.1" stroke-linejoin="round"/>
    <text x="62" y="47" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="9" fill="#ffffff">LOB</text>`
    : `<path d="M 20 44 C 34 28, 86 28, 100 44 L 101 54 C 86 40, 34 40, 19 54 Z" fill="#ffffff" stroke="#cfd6e2" stroke-width="1.1" stroke-linejoin="round"/>
    <text x="60" y="42" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="9.5" fill="${c.body}">DROP</text>
    <path d="M 26 34 C 30 22, 46 18, 60 22 C 54 26, 44 30, 34 38 C 30 40, 25 39, 26 34 Z" fill="${c.body}" stroke="${c.shade}" stroke-width="1.1" stroke-linejoin="round"/>`;
  const ey = lob ? 70 : 66, er = lob ? 11.5 : 12.5, ex = lob ? 15.5 : 17;
  const glasses = lob ? `<circle cx="${60 - ex}" cy="${ey}" r="${er + 3.2}" fill="none" stroke="#12141a" stroke-width="2.4"/><circle cx="${60 + ex}" cy="${ey}" r="${er + 3.2}" fill="none" stroke="#12141a" stroke-width="2.4"/>` : '';
  const my = ey + er + 5;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" class="${className}" data-look="${key}"${dataId ? ` data-pl-id="${dataId}"` : ''} role="img" aria-label="${LABEL[key]}">
  <defs>
    <radialGradient id="${id}-bg" cx="50%" cy="38%" r="62%"><stop offset="0" stop-color="#ffffff" stop-opacity=".34"/><stop offset="1" stop-color="${c.badge}" stop-opacity=".55"/></radialGradient>
    <clipPath id="${id}-clip"><circle cx="60" cy="60" r="56"/></clipPath>
  </defs>
  <circle cx="60" cy="60" r="56" fill="url(#${id}-bg)"/>
  <g clip-path="url(#${id}-clip)">
    <path d="M 34 124 C 34 104, 44 94, 60 94 C 76 94, 86 104, 86 124 Z" fill="${c.body}" stroke="${c.shade}" stroke-width="1.4"/>
    ${head}
    ${hat}
    ${eye(60 - ex, ey, er)}${eye(60 + ex, ey, er)}${glasses}
    <path d="M ${60 - 9} ${my} L ${60 + 9} ${my} C ${60 + 8} ${my + 10}, ${60 - 8} ${my + 10}, ${60 - 9} ${my} Z" fill="#3a0d16" stroke="#12141a" stroke-width="1.2" stroke-linejoin="round"/>
    <ellipse cx="60" cy="${my + 5.6}" rx="4.2" ry="2" fill="#f2877c"/>
  </g>
  <circle cx="60" cy="60" r="55.2" fill="none" stroke="#ffffff" stroke-opacity=".7" stroke-width="1.6"/>
</svg>`;
}

let seq = 0;
export function natpfPortraitSVG(lookKey = 'p1', { uid, className = 'natpf-portrait-svg', dataId = '' } = {}){
  if (MASCOTS[lookKey]) return mascotSVG(lookKey, uid || `natpf-portrait-${++seq}`, className, dataId);
  const gen = LOOKS[lookKey] ? null : personaggioGenerico(lookKey);   // B83
  if (gen) return genericoSVG(gen, uid || `natpf-portrait-${++seq}`, className, dataId);
  const key = LOOKS[lookKey] ? lookKey : 'p1', c = LOOKS[key], id = uid || `natpf-portrait-${++seq}`;
  const puffs = [[38, 34, 11], [48, 27, 12], [60, 24, 13], [72, 27, 12], [82, 34, 11], [54, 31, 10], [67, 31, 10]];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" class="${className}" data-look="${key}"${dataId ? ` data-pl-id="${dataId}"` : ''} role="img" aria-label="${LABEL[key]}">
  <defs>
    <radialGradient id="${id}-bg" cx="50%" cy="38%" r="62%"><stop offset="0" stop-color="#ffffff" stop-opacity=".34"/><stop offset="1" stop-color="${c.badge}" stop-opacity=".55"/></radialGradient>
    <radialGradient id="${id}-skin" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#ffffff" stop-opacity=".22"/><stop offset=".55" stop-color="${c.skin}" stop-opacity="0"/><stop offset="1" stop-color="${c.skinShade}" stop-opacity=".55"/></radialGradient>
    <clipPath id="${id}-clip"><circle cx="60" cy="60" r="56"/></clipPath>
  </defs>
  <circle cx="60" cy="60" r="56" fill="url(#${id}-bg)"/>
  <g clip-path="url(#${id}-clip)">
    <path d="M 16 122 C 18 100, 36 90, 60 90 C 84 90, 102 100, 104 122 Z" fill="${c.polo}" stroke="${c.poloShade}" stroke-width="1.6"/>
    <path d="M 22 120 C 25 104, 34 97, 44 94" fill="none" stroke="${c.poloShade}" stroke-width="2" stroke-linecap="round" opacity=".7"/>
    <rect x="52" y="80" width="16" height="14" rx="6" fill="${c.skin}"/>
    <path d="M 57 94 L 63 94 L 62.5 112 L 57.5 112 Z" fill="${c.placket}" stroke="${c.poloShade}" stroke-width=".8"/>
    <circle cx="60" cy="100" r="1.5" fill="${c.button}"/><circle cx="60" cy="106" r="1.5" fill="${c.button}"/>
    <path d="M 45 88 L 60 95 L 52 103 Z" fill="${c.collar}" stroke="${c.poloShade}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M 75 88 L 60 95 L 68 103 Z" fill="${c.collar}" stroke="${c.poloShade}" stroke-width="1" stroke-linejoin="round"/>
    <ellipse cx="29.5" cy="57" rx="5" ry="7.5" fill="${c.skin}" stroke="${c.skinShade}" stroke-width="1"/>
    <ellipse cx="90.5" cy="57" rx="5" ry="7.5" fill="${c.skin}" stroke="${c.skinShade}" stroke-width="1"/>
    <path d="M 29 48 C 29 34, 41 28, 60 28 C 79 28, 91 34, 91 48 C 92 66, 82 85, 60 85 C 38 85, 28 66, 29 48 Z" fill="${c.skin}"/>
    <path d="M 29 48 C 29 34, 41 28, 60 28 C 79 28, 91 34, 91 48 C 92 66, 82 85, 60 85 C 38 85, 28 66, 29 48 Z" fill="url(#${id}-skin)" stroke="${c.skinShade}" stroke-width="1.1"/>
    <path d="M 29 50 C 27 40, 29 32, 34 28 L 37 44 Z M 91 50 C 93 40, 91 32, 86 28 L 83 44 Z" fill="${c.hair}"/>
    ${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.hair}"/>`).join('')}
    <path d="M 44 22 C 50 18, 56 18, 60 21 M 64 20 C 70 17, 76 19, 79 24" fill="none" stroke="${c.hairLight}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M 28.5 38.5 C 44 33, 76 33, 91.5 38.5 L 91 46.5 C 76 41.5, 44 41.5, 29 46.5 Z" fill="${c.band}" stroke="${c.bandShade}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M 31 41 C 46 36.5, 74 36.5, 89 41" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>
    <path d="M 41 51.5 L 54 53.5" stroke="${c.brow}" stroke-width="4.6" stroke-linecap="round"/>
    <path d="M 79 51.5 L 66 53.5" stroke="${c.brow}" stroke-width="4.6" stroke-linecap="round"/>
    <ellipse cx="48.5" cy="61" rx="3.3" ry="4.4" fill="#16110e"/><ellipse cx="71.5" cy="61" rx="3.3" ry="4.4" fill="#16110e"/>
    <circle cx="47.5" cy="59.4" r="1.1" fill="#ffffff"/><circle cx="70.5" cy="59.4" r="1.1" fill="#ffffff"/>
    <ellipse cx="60" cy="67.5" rx="3" ry="2.2" fill="${c.skinShade}" opacity=".75"/>
    <path d="M 55 75 C 58 76, 62 76, 65 75" fill="none" stroke="#5a2a1c" stroke-width="2.2" stroke-linecap="round"/>
  </g>
  <circle cx="60" cy="60" r="55.2" fill="none" stroke="#ffffff" stroke-opacity=".7" stroke-width="1.6"/>
</svg>`;
}

// L'avversario nei ritratti segue quello in campo: CPU oppure P2 nelle partite 1v1 tra persone.
// B24: con «Personaggi in campo: Lob & Drop» chi gioca è Drop e l'avversario è Lob, anche nei ritratti.
const listeners = new Set();
let opponentLook = 'cpu', playerLook = 'p1', playerPartnerLook = 'p1', opponentPartnerLook = 'cpu';
const known = look => !!(LOOKS[look] || MASCOTS[look] || personaggioGenerico(look));
export const getOpponentPortraitLook = () => opponentLook;
export const getPlayerPortraitLook = () => playerLook;
// Aspetto dei due lati nei ritratti; chi ascolta (player_avatars.js) li ridisegna, una volta sola per cambio
// (B83: e i compagni del doppio, che nel generico hanno un personaggio loro; senza, vestono come il loro lato)
export function setPortraitLooks(player, opponent, playerPartner, opponentPartner){
  const p = known(player) ? player : 'p1', o = known(opponent) ? opponent : 'cpu';
  const pp = known(playerPartner) ? playerPartner : p, op = known(opponentPartner) ? opponentPartner : o;
  if (p === playerLook && o === opponentLook && pp === playerPartnerLook && op === opponentPartnerLook) return false;
  playerLook = p; opponentLook = o; playerPartnerLook = pp; opponentPartnerLook = op;
  for (const fn of listeners) try { fn(o, p); } catch (err) { console.warn('[natpf-portrait]', err); }
  return true;
}
export const setOpponentPortraitLook = look => setPortraitLooks(playerLook, look);
export function onOpponentPortraitLook(fn){ listeners.add(fn); return () => listeners.delete(fn); }
// Dal profilo HUD («player1», «opponent2», …) alla variante del personaggio
// (B83: «player2», «opponent2», «pl-icon-opponent-2»: i compagni del doppio)
export const portraitLookFor = profileId => {
  const id = String(profileId || '');
  if (/opponent/i.test(id)) return /opponent-?2/i.test(id) ? opponentPartnerLook : opponentLook;
  return /player-?2/i.test(id) ? playerPartnerLook : playerLook;
};
