// I · Studio · parti comuni: colori degli studi (quelli approvati in super-shot-identita/d/i.js), caratteri, logo, piccoli
// costruttori di bersagli e lo stato che la direzione ricorda tra una chiamata e l'altra (S e la scena 3D).
import { icona } from '../../icone.js';
import { PERSONAGGI } from '../../dati.js';

export const C = { nero: '#0E0E10', bianco: '#FFFFFF', lime: '#C8F031', grigio: '#F3F3F1', vuoto: '#E2E2DD', vuotoN: '#D4D4CE' };
export const DISPLAY = "'Gabarito', 'Arial Black', sans-serif", TESTO = "'Onest', 'Segoe UI', sans-serif";

// colore dello studio (c) e tono più scuro per il nome gigante (n): gli stessi del menu approvato. NB: dati.js ha `colore`
// diversi per alcuni personaggi (Codini rosa, Ricciolo rosso, Gamer, Skater, Bicolore, Blu, Perline): qui valgono questi.
export const STUDI = {
  aura: { c: '#FF7A1F', n: '#E8620B' },
  bicolore: { c: '#6E9BEA', n: '#5785D9' },
  blu: { c: '#2F66F0', n: '#2254D8' },
  codini: { c: '#7DC242', n: '#68AB2F' },
  fulmine: { c: '#14B3E6', n: '#079CCD' },
  gamer: { c: '#E8403F', n: '#CF2D2D' },
  lavanda: { c: '#8E5CF0', n: '#7B47E1' },
  perline: { c: '#13A89A', n: '#0A9184' },
  ricciolo: { c: '#FFD23A', n: '#F0BD10' },
  skater: { c: '#4BB878', n: '#36A063' },
  treccine: { c: '#F2B416', n: '#DC9C00' },
};
export const studio = id => STUDI[id] || STUDI.aura;
export const nomeDi = id => (PERSONAGGI.find(p => p.id === id) || PERSONAGGI[0]).nome.toUpperCase();
export const ORDINE = PERSONAGGI.map(p => p.id);   // l'ordine delle frecce del motore

// tono del campo: lo stesso colore scurito verso il nero dell'interfaccia (righe bianche e palla gialla leggibili)
export function profondo(hex, k = 0.45){
  const n = parseInt(hex.slice(1), 16), a = [n >> 16, (n >> 8) & 255, n & 255], b = [0x1A, 0x1A, 0x1E];
  return '#' + a.map((v, i) => Math.round(v*(1 - k) + b[i]*k).toString(16).padStart(2, '0')).join('');
}

// stato ricordato: S arriva con ogni schermata, fondo e HUD; la scena con alFuoco e alPersonaggio (riserva: __ssp del motore)
let _S = null, _sc = null;
export const ricorda = (S, sc) => { if (S) _S = S; if (sc) _sc = sc; };
export const statoS = () => _S || globalThis.__ssp?.S?.() || null;
export const scena3d = () => _sc || globalThis.__ssp?.sc || null;

// larghezza di un testo a 100 px nel carattere display (900); a caratteri non ancora caricati è una stima e non si ricorda
// misure già prese (Gabarito 900 a 100 px) dei testi fissi: valgono anche prima che il carattere sia caricato
const NOTE = {"COLLEGA IL TELEFONO": 1023, "SCEGLI IL PERSONAGGIO": 1117, "PRONTI A GIOCARE": 868, "IN DUE QUI": 492, "SFIDA UN AMICO": 761, "ALLENAMENTO": 683, "MINIGIOCHI": 537, "SPOGLIATOIO": 619, "CLASSIFICHE": 586, "OPZIONI": 382, "LEZIONE SUCCESSIVA": 981, "AURA": 249, "BICOLORE": 455, "BLU": 172, "CODINI": 327, "FULMINE": 397, "GAMER": 325, "LAVANDA": 419, "PERLINE": 364, "RICCIOLO": 440, "SKATER": 349, "TRECCINE": 453, "DRITTO": 337, "ROVESCIO": 469, "SERVIZIO": 415, "INCROCIATO": 576, "LUNGOLINEA": 586, "VOLÉE": 286, "PALLONETTO": 589, "PALLA CORTA": 613, "TAGLIATO": 441, "SCHIACCIATA": 613, "COLPO PIATTO": 674};
let tela = null; const misure = new Map();
export function largo100(testo, peso = 900){
  const k = peso + testo; if (misure.has(k)) return misure.get(k);
  if (peso === 900 && NOTE[testo]) return NOTE[testo];
  let w = testo.length*58, pronto = false;
  try {
    pronto = document.fonts?.check?.(`${peso} 100px Gabarito`) ?? false;
    if (pronto){ tela ??= document.createElement('canvas').getContext('2d'); tela.font = `${peso} 100px ${DISPLAY}`; w = tela.measureText(testo).width || w; }
  } catch {}
  if (pronto) misure.set(k, w);
  return w;
}
export const dimentica = () => misure.clear();
// corpo (px) perché il testo stia in `max` px, tra `basso` e `alto`
export const corpo = (testo, max, alto, basso = 40, peso = 900) => Math.round(Math.max(basso, Math.min(alto, 100*max/largo100(testo, peso))));

export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Simbolo: una pallina nera la cui cucitura lime disegna una S; accanto SUPER SHOT su una riga (come nel menu approvato).
export function logo(v = 'menu'){
  const mono = v === 'mono';
  const simbolo = `<circle cx="50" cy="50" r="48" fill="${C.nero}"/>
    <path d="M80 23 C62 6 24 12 26 33 C28 52 72 46 74 66 C76 88 38 94 20 77" fill="none" stroke="${mono ? C.bianco : C.lime}" stroke-width="10" stroke-linecap="round"/>`;
  if (v === 'simbolo') return `<svg class="i-logo-svg" viewBox="0 0 100 100" role="img" aria-label="Super Shot">${simbolo}</svg>`;
  return `<svg class="i-logo-svg i-logo-${v}" viewBox="0 0 692 100" role="img" aria-label="Super Shot">${simbolo}
    <text x="120" y="85" fill="${C.nero}" font-family="${DISPLAY}" font-weight="900" font-size="100" textLength="571" lengthAdjust="spacingAndGlyphs">SUPER SHOT</text></svg>`;
}

export const ic = n => icona(n, 'linea', { tratto: 3.5, punte: 'round' });
export const pieno = n => icona(n, 'pieno');
export const chevron = d => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="square" stroke-linejoin="miter"><path d="${d < 0 ? 'M29 10 L15 24 L29 38' : 'M19 10 L33 24 L19 38'}"/></svg>`;
export const spunta = () => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="square" stroke-linejoin="miter"><path d="M9 25 L19 35 L39 13"/></svg>`;
export const segnoPausa = () => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="currentColor"><rect x="11" y="9" width="9" height="30"/><rect x="28" y="9" width="9" height="30"/></svg>`;
export const segno = s => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="square"><path d="M11 24 H37${s === '+' ? ' M24 11 V37' : ''}"/></svg>`;

// bersaglio generico: data-t, data-act, data-voce (+ attributi in più)
export const bers = (act, voce, dentro, cls, extra = '') => `<div class="${cls}" data-t data-act="${act}" data-voce="${esc(voce)}" ${extra}>${dentro}</div>`;
// pulsante principale (nero, testo lime, quadrato lime con il triangolo): GIOCA, SI GIOCA, Riprendi, Rivincita, Avanti…
export const principale = (act, voce, titolo, sotto = '', cls = '', extra = '') =>
  bers(act, voce, `<span class="testi"><span class="t">${titolo}</span>${sotto ? `<span class="s">${sotto}</span>` : ''}</span><span class="play">${pieno('gioca')}</span>`, `i-b i-p ${cls}`, extra);
// voce della pila (bianca, testo nero, icona a linea)
export const voce = (act, testo, icon, cls = '', extra = '', voceTxt) => bers(act, voceTxt || testo, `${icon ? ic(icon) : ''}<span>${testo}</span>`, `i-b ${cls}`, extra);
// chip (scelta in una riga o in una griglia): .on = scelta attuale
export const chip = (act, testo, on, cls = '', extra = '', voceTxt) => bers(act, voceTxt || testo, `<span>${testo}</span>`, `i-k${on ? ' on' : ''} ${cls}`, extra);
export const indietro = () => bers('indietro', 'Indietro', `${chevron(-1)}<span>INDIETRO</span>`, 'i-ind');
// testata: Indietro da solo in alto a sinistra; il titolo in cima alla colonna di destra: 84 px, ridotto fino a 72 px se serve
// a stare in `max` px, altrimenti su due righe
export function testa(titolo, conIndietro = true, max = 720){
  let t = titolo, cls = '', stile = '';
  const w = largo100(titolo);
  if (w*0.84 > max && w*0.72 <= max) stile = ` style="font-size:${Math.floor(100*max/w)}px"`;
  else if (w*0.84 > max && titolo.includes(' ')){
    const sp = [...titolo].map((ch, i) => ch === ' ' ? i : -1).filter(i => i > 0);
    const k = sp.reduce((a, b) => Math.abs(b - titolo.length/2) < Math.abs(a - titolo.length/2) ? b : a);
    t = `${titolo.slice(0, k)}<br>${titolo.slice(k + 1)}`; cls = ' due';
  }
  return `${conIndietro ? `<div class="i-testa">${indietro()}</div>` : ''}<h1 class="i-titolo${cls}"${stile}>${t}</h1>`;
}
export const freccia = (act, voceTxt, d, extra = '') => bers(act, voceTxt, chevron(d), 'i-freccia', `aria-label="${esc(voceTxt)}" ${extra}`);
