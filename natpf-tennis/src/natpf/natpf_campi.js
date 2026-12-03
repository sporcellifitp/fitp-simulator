// B81 · Campi di gioco di Tennis Simulator (richiesta dell'utente del 24/11/2026: «Prevedi più campi di gioco per Tennis
// Simulator, più ambientazioni, come quelli del tennis reale come erba, cemento, terra rossa, e i loro ambienti
// circostanti»). Scelte dell'utente: SOLO L'ASPETTO (fisica, rimbalzi, velocità e CPU uguali su tutti i campi); scelta dal
// menu prima della partita, con le schede dei campi (anteprima e nome), e il gioco si ricorda l'ultima.
// Quali campi ci sono lo dice il pacchetto dell'edizione (arena.ambienti, natpf_edition.js): il generico ha il turchese
// all'aperto (B80, di base), l'erba, la terra rossa e il cemento; la fiera ha solo il palazzetto, niente scelta nel menu,
// e la chiave salvata qui non la legge mai.
// Qui niente three.js: nomi, memoria e anteprime (disegnate su una tela 2D, niente immagini). Gli ambienti 3D stanno in
// natpf_campo_aperto.js (turchese, e il costruttore comune dei campi all'aperto) e natpf_campi_aperti.js (gli altri tre).
import { edizione, ambienteArena, ambientiArena } from './natpf_edition.js';

export const CAMPO_KEY = 'tennis-simulator.campo';     // ultima scelta (solo il generico la legge e la scrive)
// nome in italiano e dove si gioca (scheda del menu)
export const CAMPI = Object.freeze({
  aperto: Object.freeze({ nome: 'Turchese', luogo: 'All’aperto, di giorno' }),
  erba: Object.freeze({ nome: 'Erba', luogo: 'Club all’inglese' }),
  terra: Object.freeze({ nome: 'Terra rossa', luogo: 'Circolo mediterraneo' }),
  cemento: Object.freeze({ nome: 'Cemento', luogo: 'Stadio in città, di sera' }),
  palazzetto: Object.freeze({ nome: 'Palazzetto', luogo: 'Al chiuso' }),
  // B97.13 · lo stadio di J (Super Shot «Stadio»): campo blu, fuori campo verde, tribune a settori colorati
  stadio: Object.freeze({ nome: 'Stadio', luogo: 'Tribune a settori, di giorno' }),
});
export const nomeCampo = id => CAMPI[id]?.nome || '';

// campi tra cui scegliere in questa edizione, e quello di base
export const campiDaScegliere = (ed = edizione()) => ambientiArena(ed);
export const campoBase = (ed = edizione()) => ambienteArena(ed);
// Campo all'avvio: l'ultimo scelto se è uno di quelli dell'edizione, altrimenti quello di base. Con un campo solo (la
// fiera) non si legge niente: il palazzetto e basta.
// La memoria locale si legge dentro il try: con i cookie bloccati anche solo toccare globalThis.localStorage lancia
// un errore (revisione B81), e il gioco deve partire lo stesso con il campo di base.
const memoria = storage => (storage === undefined ? globalThis.localStorage : storage);
export function leggiCampo({ storage, ed = edizione() } = {}){
  const lista = campiDaScegliere(ed), base = campoBase(ed);
  if (lista.length < 2) return base;
  try { const v = memoria(storage)?.getItem(CAMPO_KEY); return lista.includes(v) ? v : base; } catch { return base; }
}
// Scelta dal menu: vale se è uno dei campi dell'edizione (altrimenti quello di base) e resta salvata
export function salvaCampo(id, { storage, ed = edizione() } = {}){
  const lista = campiDaScegliere(ed), base = campoBase(ed);
  if (lista.length < 2) return base;
  const v = lista.includes(id) ? id : base;
  try { memoria(storage)?.setItem(CAMPO_KEY, v); } catch {}
  return v;
}

/* ---------- colori (li usano le anteprime e gli ambienti 3D: una fonte sola) ---------- */
// campo, fuori campo, righe, telo dietro le righe di fondo, cielo (dallo zenit all'orizzonte: [gradi, colore])
// Contrasto con la palla gialla (#d8f23a) almeno come il turchese: misure nella prova natpf-campi-b81.test.mjs e nella
// nota docs/b81/campi.md (pixel veri dalle telecamere di gioco)
export const PALETTE_CAMPI = Object.freeze({
  aperto: Object.freeze({ campo: '#067d8e', fuori: '#093f7a', righe: '#ffffff', telo: '#0d5680', terra: '#63bd4c',
    cielo: Object.freeze([[90, '#0f50c4'], [40, '#1766d6'], [14, '#2a82e4'], [5, '#86caf5'], [0, '#bfe6fb']]) }),
  // erba a strisce (due verdi pieni: la palla gialla deve restare più chiara), usura chiara sulla riga di fondo
  erba: Object.freeze({ campo: '#2f7a30', strisce: '#276b29', fuori: '#2f7a30', usura: '#8d8a4e', righe: '#f6f7ef', telo: '#163a24', terra: '#4f9443',
    cielo: Object.freeze([[90, '#2a62bf'], [40, '#3a78d0'], [18, '#4a86d6'], [8, '#a9cdef'], [3, '#d9eaf8'], [0, '#e9f3fb']]) }),
  // terra rossa: arancio cotto (scuro abbastanza per la palla), righe bianche appena sporche
  terra: Object.freeze({ campo: '#b5532a', fuori: '#ae4f27', segni: '#94401d', polvere: '#c56a3f', righe: '#f3ede2', telo: '#1b4632', terra: '#8c9d55',
    cielo: Object.freeze([[90, '#283c82'], [45, '#45569c'], [24, '#7a68a4'], [12, '#cf8572'], [5, '#f0a465'], [0, '#ffcc85']]) }),
  // B97.13 · stadio di J: blu del campo e verde del fuori campo del prototipo, scuriti quanto basta perché la palla gialla
  // stacchi almeno come sul turchese; cielo di giorno pieno sopra le tribune (chiaro solo sull'orizzonte)
  stadio: Object.freeze({ campo: '#2558b8', fuori: '#1f7a46', righe: '#ffffff', telo: '#14306b', terra: '#3a9a5c',
    cielo: Object.freeze([[90, '#1c58c8'], [40, '#2a6cd6'], [18, '#3b80e0'], [6, '#a9d6f7'], [0, '#e3f3fd']]) }),
  // cemento blu con il fuori campo viola, di sera sotto i fari
  cemento: Object.freeze({ campo: '#2459ab', fuori: '#3f2c74', righe: '#ffffff', telo: '#111833', terra: '#2d3140',
    cielo: Object.freeze([[90, '#050a1d'], [40, '#0b1535'], [15, '#1b2350'], [5, '#36295e'], [0, '#58386c']]) }),
});

/* ---------- anteprime (funzioni pure sul contesto 2D) ---------- */
// Vista dal fondo, un po' in alto, come la camera della partita: campo in prospettiva, intorno l'ambiente in sagoma, una
// palla in volo. Una tela piccola (di base 320 × 180) per scheda.
export const ANTEPRIMA = Object.freeze({ w: 320, h: 180 });
export function disegnaAnteprima(x, W, H, id){
  const P = PALETTE_CAMPI[id] || PALETTE_CAMPI.aperto;
  const hy = H*.36, F = W*.92, zc = 26, camH = 5;
  const pt = (px, py, pz) => { const d = Math.max(.5, zc - pz); return [W/2 + px*F/d, hy + (camH - py)*F/d]; };
  const poly = (pts, colore) => { x.fillStyle = colore; x.beginPath(); pts.forEach(([a, b, c], i) => { const [u, v] = pt(a, b, c); i ? x.lineTo(u, v) : x.moveTo(u, v); }); x.closePath(); x.fill(); };
  const quadTerra = (x0, z0, x1, z1, colore, y = 0) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], colore);
  const muro = (x0, x1, z, h, colore, y0 = 0) => poly([[x0, y0, z], [x1, y0, z], [x1, y0 + h, z], [x0, y0 + h, z]], colore);
  // cielo
  const g = x.createLinearGradient(0, 0, 0, hy);
  for (const [gradi, c] of P.cielo) g.addColorStop(Math.min(1, Math.max(0, 1 - gradi/40)), c);
  x.fillStyle = g; x.fillRect(0, 0, W, hy + 1);
  AMBIENTE_ANTEPRIMA[id]?.cielo?.(x, W, H, hy);
  // terra fino all'orizzonte
  x.fillStyle = P.terra; x.fillRect(0, hy, W, H - hy);
  AMBIENTE_ANTEPRIMA[id]?.fondo?.(x, W, H, hy, { pt, poly, muro, quadTerra, P });
  // fuori campo, campo, usura o segni, righe, rete
  quadTerra(-12.2, -21, 12.2, 21, P.fuori);
  if (id === 'erba') for (let i = 0; i < 14; i++){ const z0 = -21 + i*3; if (i % 2) quadTerra(-12.2, z0, 12.2, Math.min(21, z0 + 3), P.strisce); }
  quadTerra(-5.485, -11.885, 5.485, 11.885, P.campo);
  if (id === 'erba') for (let i = 0; i < 8; i++){ const z0 = -11.885 + i*2.971; if (i % 2) quadTerra(-5.485, z0, 5.485, z0 + 2.971, P.strisce); }
  if (id === 'erba') for (const s of [-1, 1]) quadTerra(-2.2, s*11.2, 2.2, s*13.2, P.usura);
  if (id === 'terra') for (const s of [-1, 1]) quadTerra(-3, s*10.6, 3, s*12.8, P.polvere);
  const L = .14, riga = (x0, z0, x1, z1) => quadTerra(Math.min(x0, x1) - L/2, Math.min(z0, z1) - L/2, Math.max(x0, x1) + L/2, Math.max(z0, z1) + L/2, P.righe, .01);
  for (const s of [-1, 1]){ riga(-5.485, s*11.885, 5.485, s*11.885); riga(s*5.485, -11.885, s*5.485, 11.885); riga(s*4.115, -11.885, s*4.115, 11.885); riga(-4.115, s*6.4, 4.115, s*6.4); }
  riga(0, -6.4, 0, 6.4);
  // telo dietro il fondo lontano, rete
  muro(-17, 17, -27, 4.4, P.telo);
  x.globalAlpha = .55; muro(-6.4, 6.4, 0, .95, '#0b1a26'); x.globalAlpha = 1;
  muro(-6.4, 6.4, 0, .06, '#ffffff', .92);
  AMBIENTE_ANTEPRIMA[id]?.davanti?.(x, W, H, hy, { pt, poly, muro, quadTerra, P });
  // palla in volo con l'ombra
  const [bx, by] = pt(1.6, 1.8, -2), [sx, sy] = pt(1.6, 0, -2), r = Math.max(3, W*.016);
  x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(sx, sy, r*1.1, r*.4, 0, 0, Math.PI*2); x.fill();
  x.fillStyle = '#d8f23a'; x.beginPath(); x.arc(bx, by, r, 0, Math.PI*2); x.fill();
  x.strokeStyle = 'rgba(20,30,10,.55)'; x.lineWidth = Math.max(1, r*.25); x.stroke();
}
// sagome intorno al campo, per campo (in coordinate della scena: metri, campo al centro)
const nuvoletta = (x, cx, cy, r, colore = '#ffffff') => { x.fillStyle = colore; for (const [dx, dy, k] of [[-1.2, .2, .7], [-.4, -.3, 1], [.6, -.15, .9], [1.3, .2, .65]]){ x.beginPath(); x.ellipse(cx + dx*r, cy + dy*r, k*r*1.1, k*r*.8, 0, 0, Math.PI*2); x.fill(); } };
const AMBIENTE_ANTEPRIMA = {
  aperto: {
    cielo(x, W, H, hy){ nuvoletta(x, W*.18, hy*.42, W*.03); nuvoletta(x, W*.8, hy*.3, W*.035); x.fillStyle = 'rgba(255,250,214,.9)'; x.beginPath(); x.arc(W*.9, hy*.18, W*.03, 0, Math.PI*2); x.fill(); },
    fondo(x, W, H, hy, { poly, muro }){
      x.fillStyle = '#4fa86a'; for (let i = 0; i < 12; i++){ x.beginPath(); x.ellipse(i*W/11, hy, W*.06, H*.05, 0, 0, Math.PI*2); x.fill(); }
      for (let i = -9; i <= 9; i++) muro(i*2.1 - .8, i*2.1 + .8, -30, 12, i % 2 ? '#17603a' : '#1b6b40');
      for (const s of [-1, 1]) poly([[s*13.2, 1.2, -19], [s*18.3, 3.6, -19], [s*18.3, 3.6, 19], [s*13.2, 1.2, 19]], '#e8edf0');
      for (const s of [-1, 1]) poly([[s*13.2, 1.3, -19], [s*16, 2.6, -19], [s*16, 2.6, 19], [s*13.2, 1.3, 19]], '#ff6b57');
    },
  },
  erba: {
    cielo(x, W, H, hy){ for (const [u, v, k] of [[.12, .35, .05], [.34, .2, .04], [.6, .4, .055], [.86, .25, .05], [.48, .12, .035]]) nuvoletta(x, W*u, hy*v, W*k, '#f6f9fd'); },
    fondo(x, W, H, hy, { poly, muro }){
      // alberi scuri dietro, padiglione con il tetto sul lato, tribune bianche e verdi con la tettoia
      x.fillStyle = '#2c6a35'; for (let i = 0; i < 9; i++){ x.beginPath(); x.ellipse(i*W/8, hy + H*.01, W*.08, H*.09, 0, 0, Math.PI*2); x.fill(); }
      for (let i = -9; i <= 9; i++) muro(i*2.1 - 1.1, i*2.1 + 1.1, -30, 10.5, i % 2 ? '#1d4d2a' : '#235a31');
      muro(-24, -14, -26, 6, '#f1ead6'); poly([[-25, 6, -26], [-13, 6, -26], [-15, 9, -26], [-23, 9, -26]], '#8a3b2b');
      for (const s of [-1, 1]){ poly([[s*13.2, 1.2, -19], [s*18.3, 3.6, -19], [s*18.3, 3.6, 19], [s*13.2, 1.2, 19]], '#f1ede2'); poly([[s*13.2, 5.6, -19], [s*18.6, 6.6, -19], [s*18.6, 6.6, 19], [s*13.2, 5.6, 19]], '#2a6a3a'); }
      x.fillStyle = '#e3a0b8'; for (let i = 0; i < 7; i++){ const [u, v] = [W*(.1 + i*.13), hy + H*.12]; x.beginPath(); x.arc(u, v, W*.008, 0, Math.PI*2); x.fill(); }
    },
  },
  terra: {
    cielo(x, W, H, hy){ const g = x.createRadialGradient(W*.12, hy*.92, 0, W*.12, hy*.92, W*.2); g.addColorStop(0, 'rgba(255,236,170,1)'); g.addColorStop(.25, 'rgba(255,200,120,.7)'); g.addColorStop(1, 'rgba(255,190,120,0)'); x.fillStyle = g; x.fillRect(0, 0, W, hy); nuvoletta(x, W*.7, hy*.4, W*.03, '#f6b48f'); },
    fondo(x, W, H, hy, { poly, muro }){
      // pini marittimi (tronco e chioma piatta), cipressi, muretti in pietra, ombrelloni
      for (const u of [.05, .22, .7, .9]){ x.fillStyle = '#6b4a32'; x.fillRect(W*u - 1.5, hy - H*.12, 3, H*.14); x.fillStyle = '#2f5a2e'; x.beginPath(); x.ellipse(W*u, hy - H*.13, W*.075, H*.04, 0, 0, Math.PI*2); x.fill(); }
      for (let i = -9; i <= 9; i++) muro(i*2.1 - .8, i*2.1 + .8, -30, 11, i % 2 ? '#1f4a2c' : '#2a5a34');
      for (const s of [-1, 1]){ poly([[s*13.2, 1.2, -19], [s*18.3, 3.6, -19], [s*18.3, 3.6, 19], [s*13.2, 1.2, 19]], '#e6dccb'); muro(s*13, s*18, -22, 1.1, '#b9a383'); }
      for (const [u, c] of [[.08, '#f4efe4'], [.92, '#2b6aa8']]){ x.fillStyle = c; x.beginPath(); x.ellipse(W*u, hy + H*.05, W*.05, H*.02, 0, Math.PI, 0); x.fill(); }
    },
  },
  cemento: {
    cielo(x, W, H, hy){ x.fillStyle = '#e8ecff'; for (let i = 0; i < 26; i++){ const u = (i*.618) % 1, v = (i*.377) % 1; x.fillRect(W*u, hy*v*.7, 1.2, 1.2); } },
    fondo(x, W, H, hy, { poly, muro }){
      // grattacieli con le finestre accese, stadio scuro intorno, fari
      for (let i = 0; i < 16; i++){ const u = i/15, bw = W*.05, bh = H*(.12 + ((i*7) % 5)*.04); x.fillStyle = '#141a36'; x.fillRect(W*u - bw/2, hy - bh, bw, bh + 2); x.fillStyle = '#ffd36b'; for (let k = 0; k < 6; k++) if ((i + k) % 3) x.fillRect(W*u - bw/2 + 2 + (k % 2)*bw*.5, hy - bh + 3 + Math.floor(k/2)*bh*.25, 2, 2); }
      muro(-30, 30, -32, 13, '#1a2148');
      for (const s of [-1, 1]){ poly([[s*13.2, 1.2, -24], [s*24, 12, -24], [s*24, 12, 24], [s*13.2, 1.2, 24]], '#263066'); }
      for (const s of [-1, 1]){ muro(s*14 - 3.5, s*14 + 3.5, -29, 4, '#2b3fd0', 8); }
      x.fillStyle = 'rgba(255,255,230,.95)'; for (const u of [.04, .96]){ x.beginPath(); x.arc(W*u, hy*.32, W*.02, 0, Math.PI*2); x.fill(); }
    },
  },
};
