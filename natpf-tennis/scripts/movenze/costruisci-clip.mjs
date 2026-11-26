// B86 movenze · Costruisce src/natpf/natpf_movenze_dati.js dagli scheletri dei video di riferimento.
//   node scripts/movenze/costruisci-clip.mjs <cartella con scheletri/ e scheletri24/> [--prova]
// Per ogni clip (riferimenti.mjs, CLIP): sequenza canonica, mondo dai piedi, piedi piantati, i fotogrammi della mappa,
// millimetri interi. I video non entrano nel gioco: solo questi numeri (qualche decina di KB).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { canonica, mondo, G, NG, len, sub, norm } from './scheletro.mjs';
import { RIFERIMENTI, CLIP } from './riferimenti.mjs';
const DIR = process.argv[2], PROVA = process.argv.includes('--prova');
const QUI = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(QUI, '../../src/natpf/natpf_movenze_dati.js');
export function costruisci(nome, dir = DIR){
  const c = CLIP[nome], rif = RIFERIMENTI[c.da];
  const S = JSON.parse(fs.readFileSync(path.join(dir, c.cartella, c.da + '.json')));
  const W = mondo(canonica(S, { ...rif, ...(c.canonica || {}) }), { appoggi: c.appoggi, centro: c.centro, ...(c.mondo || {}) });
  // correzione di lato del braccio (vedi riferimenti.mjs), poi le ossa del braccio tornano della loro lunghezza
  if (c.lato){
    const L = c.lato, wr = G[L.polso], el = G[L.gomito], sh = G[L.spalla], K = L.x;
    const dx = f => { let i = 0; while (i < K.length - 2 && f > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = Math.min(1, Math.max(0, (f - a[0])/(b[0] - a[0]))); return a[1] + (b[1] - a[1])*u*u*(3 - 2*u); };
    W.seq.forEach((J, f) => { const d = dx(f); if (!d) return;
      const E = [J[el][0] + 0.6*d, J[el][1], J[el][2]], P = [J[wr][0] + d, J[wr][1], J[wr][2]];
      const e = norm(sub(E, J[sh])), ne = [J[sh][0] + e[0]*W.lung[el], J[sh][1] + e[1]*W.lung[el], J[sh][2] + e[2]*W.lung[el]];
      const w = norm(sub(P, ne)); J[el] = ne; J[wr] = [ne[0] + w[0]*W.lung[wr], ne[1] + w[1]*W.lung[wr], ne[2] + w[2]*W.lung[wr]]; });
  }
  const M = c.mappa, q = [], idx = f => { // indice (anche frazionario) nella clip di un fotogramma del video
    for (let i = 0; i < M.length - 1; i++) if (f >= M[i] && f <= M[i + 1]) return i + (f - M[i])/(M[i + 1] - M[i]);
    return f <= M[0] ? 0 : M.length - 1; };
  for (const f of M) for (let g = 0; g < NG; g++) for (let k = 0; k < 3; k++) q.push(Math.round(W.seq[f][g][k]*1000));
  const fps = W.fps, fasi = {}; for (const [k, f] of Object.entries(c.fasi)) fasi[k] = +(idx(f)/fps).toFixed(4);
  const racchetta = c.racchetta.map(([f, d, n]) => { const D = norm(d), N = norm(n); return [+(idx(f)/fps).toFixed(4), ...D.map(v => +v.toFixed(3)), ...N.map(v => +v.toFixed(3))]; });
  const appoggi = M.map(f => (W.contatti.l[f] ? 1 : 0) + (W.contatti.r[f] ? 2 : 0)).join('');
  const gamba = W.lung[G.lkn] + W.lung[G.lank], braccio = W.lung[G.lel] + W.lung[G.lwr];
  return { dati: { fonte: c.da, fps, n: M.length, gamba: +gamba.toFixed(4), braccio: +braccio.toFixed(4), fasi, racchetta, appoggi, q }, W };
}
if (process.argv[1] === fileURLToPath(import.meta.url)){
  const tutte = {}; let testo = `// B86 · Movenze: clip ricavate dallo scheletro (MediaPipe Pose) di video di riferimento di un giocatore vero.\n// FILE GENERATO da scripts/movenze/costruisci-clip.mjs (non modificare a mano). Formato: natpf_movenze.js (decodifica).\n// I video restano fuori dal gioco. Giunti (18): bacino, petto, testa, spalla/gomito/polso sinistri e destri, anca/ginocchio/\n// caviglia/punta sinistri e destri, naso. Millimetri, +z verso la rete, +x la sinistra del giocatore, destro.\nexport const CLIP_DATI = Object.freeze({\n`;
  for (const nome of Object.keys(CLIP)){
    const { dati } = costruisci(nome); tutte[nome] = dati;
    const riga = JSON.stringify(dati);
    testo += `  ${nome}: Object.freeze(${riga}),\n`;
    console.log(nome, 'da', dati.fonte, 'fotogrammi', dati.n, 'gamba', dati.gamba, 'braccio', dati.braccio, 'fasi', JSON.stringify(dati.fasi), 'byte', riga.length);
  }
  testo += '});\n';
  if (!PROVA){ fs.writeFileSync(OUT, testo); console.log('scritto', OUT, testo.length, 'byte'); }
}
