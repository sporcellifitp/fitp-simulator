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
  // busto e braccia da un altro video dopo l'impatto (c.sopra: il video principale li perde dal quadro). I due video si
  // allineano all'impatto; del secondo si prendono petto, testa, spalle e braccia RISPETTO AL BACINO, girati intorno alla
  // verticale dello scarto fisso delle viste di fronte (c.sopra.giro; con c.sopra.assoluto il giro delle spalle resta quello
  // del secondo video rispetto alla rete, altrimenti segue il bacino del primo), e si attaccano al bacino del primo. Sfumatura tra c.sopra.sfuma[0] e [1] fotogrammi dall'impatto. Poi le ossa di
  // busto e braccia tornano della loro lunghezza
  if (c.sopra){
    const o = c.sopra, rif2 = RIFERIMENTI[o.da], S2 = JSON.parse(fs.readFileSync(path.join(dir, o.cartella || c.cartella, o.da + '.json')));
    const W2 = mondo(canonica(S2, rif2), o.mondo || {}), c1 = rif.contatto, c2 = rif2.contatto;
    const SU = [G.chest, G.head, G.nose, G.lsh, G.lel, G.lwr, G.rsh, G.rel, G.rwr], yaw = J => Math.atan2(-(J[G.lhip][2] - J[G.rhip][2]), J[G.lhip][0] - J[G.rhip][0]);
    const CAT = [[G.chest, G.pelvis], [G.lsh, G.chest], [G.rsh, G.chest], [G.head, G.chest], [G.nose, G.head], [G.lel, G.lsh], [G.lwr, G.lel], [G.rel, G.rsh], [G.rwr, G.rel]];
    W.seq.forEach((J, f) => {
      const u = Math.min(1, Math.max(0, (f - c1 - o.sfuma[0])/(o.sfuma[1] - o.sfuma[0]))); if (u <= 0) return;
      const g = Math.min(W2.n - 1, Math.max(0, c2 + (f - c1))), K = W2.seq[g], a = (o.assoluto ? 0 : yaw(J) - yaw(K)) + (o.giro || 0)*Math.PI/180, ca = Math.cos(a), sa = Math.sin(a), w = u*u*(3 - 2*u);
      const P = J.map(p => p.slice());
      for (const j of SU){ const r = sub(K[j], K[G.pelvis]), q = [r[0]*ca + r[2]*sa, r[1], -r[0]*sa + r[2]*ca], v = sub(J[j], J[G.pelvis]);
        P[j] = [J[G.pelvis][0] + v[0] + (q[0] - v[0])*w, J[G.pelvis][1] + v[1] + (q[1] - v[1])*w, J[G.pelvis][2] + v[2] + (q[2] - v[2])*w]; }
      for (const [j, pa] of CAT){ const d = norm(sub(P[j], P[pa])); J[j] = [J[pa][0] + d[0]*W.lung[j], J[pa][1] + d[1]*W.lung[j], J[pa][2] + d[2]*W.lung[j]]; }
    });
  }
  // correzione di lato del braccio (vedi riferimenti.mjs), poi le ossa del braccio tornano della loro lunghezza
  for (const L of [].concat(c.lato || [])){
    const wr = G[L.polso], el = G[L.gomito], sh = G[L.spalla], K = L.x;
    const dx = f => { let i = 0; while (i < K.length - 2 && f > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = Math.min(1, Math.max(0, (f - a[0])/(b[0] - a[0]))); return a[1] + (b[1] - a[1])*u*u*(3 - 2*u); };
    W.seq.forEach((J, f) => { const d = dx(f); if (!d) return;
      const E = [J[el][0] + 0.6*d, J[el][1], J[el][2]], P = [J[wr][0] + d, J[wr][1], J[wr][2]];
      const e = norm(sub(E, J[sh])), ne = [J[sh][0] + e[0]*W.lung[el], J[sh][1] + e[1]*W.lung[el], J[sh][2] + e[2]*W.lung[el]];
      const w = norm(sub(P, ne)); J[el] = ne; J[wr] = [ne[0] + w[0]*W.lung[wr], ne[1] + w[1]*W.lung[wr], ne[2] + w[2]*W.lung[wr]]; });
  }
  // presa a due mani: dove MediaPipe perde la mano sinistra (dietro il corpo o fuori dal quadro: polsi a più di 0,42 m) il
  // polso sinistro si mette sul manico, sopra la destra, lungo la racchetta (chiavi lette sui fotogrammi), e il gomito
  // si rimette tra spalla e polso dalla parte in cui era
  if (c.presa2){
    const K = c.racchetta, dirA = f => { let i = 0; while (i < K.length - 2 && f > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = Math.min(1, Math.max(0, (f - a[0])/(b[0] - a[0]))); return norm([0, 1, 2].map(k => a[1][k] + (b[1][k] - a[1][k])*u)); };
    const L1 = W.lung[G.lel], L2 = W.lung[G.lwr];
    W.seq.forEach((J, f) => { if (len(sub(J[G.lwr], J[G.rwr])) <= 0.42) return;
      const d = dirA(f), sh = J[G.lsh]; let T = [J[G.rwr][0] + d[0]*0.14, J[G.rwr][1] + d[1]*0.14, J[G.rwr][2] + d[2]*0.14];
      let ax = sub(T, sh), dd = len(ax); const u = norm(ax); dd = Math.min(dd, (L1 + L2)*0.999); T = [sh[0] + u[0]*dd, sh[1] + u[1]*dd, sh[2] + u[2]*dd];
      const x = (L1*L1 - L2*L2 + dd*dd)/(2*dd), h = Math.sqrt(Math.max(0, L1*L1 - x*x)); let b = sub(J[G.lel], sh); const pr = b[0]*u[0] + b[1]*u[1] + b[2]*u[2]; b = [b[0] - u[0]*pr, b[1] - u[1]*pr, b[2] - u[2]*pr]; if (len(b) < 1e-4) b = [0, -1, 0]; b = norm(b);
      J[G.lel] = [sh[0] + u[0]*x + b[0]*h, sh[1] + u[1]*x + b[1]*h, sh[2] + u[2]*x + b[2]*h]; J[G.lwr] = T; });
  }
  const M = c.mappa, q = [], idx = f => { // indice (anche frazionario) nella clip di un fotogramma del video
    for (let i = 0; i < M.length - 1; i++) if (f >= M[i] && f <= M[i + 1]) return i + (f - M[i])/(M[i + 1] - M[i]);
    return f <= M[0] ? 0 : M.length - 1; };
  for (const f of M) for (let g = 0; g < NG; g++) for (let k = 0; k < 3; k++) q.push(Math.round(W.seq[f][g][k]*1000));
  const fps = W.fps, fasi = {}; for (const [k, f] of Object.entries(c.fasi)) fasi[k] = +(idx(f)/fps).toFixed(4);
  const racchetta = c.racchetta.map(([f, d, n]) => { const D = norm(d), N = norm(n); return [+(idx(f)/fps).toFixed(4), ...D.map(v => +v.toFixed(3)), ...N.map(v => +v.toFixed(3))]; });
  const appoggi = M.map(f => (W.contatti.l[f] ? 1 : 0) + (W.contatti.r[f] ? 2 : 0)).join('');
  const gamba = W.lung[G.lkn] + W.lung[G.lank], braccio = W.lung[G.lel] + W.lung[G.lwr];
  return { dati: { fonte: c.sopra ? `${c.da} + ${c.sopra.da}` : c.da, ...(c.presa2 ? { presa2: true } : {}), fps, n: M.length, gamba: +gamba.toFixed(4), braccio: +braccio.toFixed(4), fasi, racchetta, appoggi, q }, W };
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
