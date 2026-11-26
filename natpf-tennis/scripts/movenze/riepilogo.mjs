// B86 movenze · Tabelle «riferimento | gioco» con le stesse misure (docs/b86/movenze.md).
//   node scripts/movenze/riepilogo.mjs <cartella di lavoro con scheletri/, scheletri24/, misure/> <cattura.json> [altra cattura.json ...]
// Lunghezze in metri per una gamba (anca–caviglia) di 0,85 m, cioè una persona di circa 1,80 m; angoli in gradi.
import fs from 'node:fs'; import path from 'node:path';
import { canonica, mondo, serie, velocita, G, len, sub, mediana, gradi } from './scheletro.mjs';
import { RIFERIMENTI, CLIP } from './riferimenti.mjs';
import { attore, colpi } from './gioco.mjs';
// --rovescio: i riferimenti e la sintesi del rovescio (video 8 e 9), letti come un dritto specchiato
const ARG = process.argv.slice(2), ROVESCIO = ARG.includes('--rovescio'), TIPO = ROVESCIO ? 'rovescio' : 'dritto', SPR = ROVESCIO ? -1 : 1;
const [DIR, ...CATTURE] = ARG.filter(a => !a.startsWith('--'));
const GAMBA = 0.85, TEMPI = [-1.2, -0.8, -0.5, -0.25, -0.1, 0, 0.1, 0.25, 0.5, 0.9];
const media = v => { const w = v.filter(Number.isFinite); return w.length ? w.reduce((a, b) => a + b, 0)/w.length : NaN; };
const gamba = C => mediana(C.seq.map(J => len(sub(J[G.lkn], J[G.lhip])) + len(sub(J[G.lank], J[G.lkn]))));
// misure di una sequenza agli istanti TEMPI intorno al fotogramma i0 (specchio: rovescio letto come un dritto)
function intorno(C, M, i0, k, sp = 1){
  const vd = velocita(C, sp < 0 ? G.lwr : G.rwr);
  return TEMPI.map(t => { const i = Math.round(i0 + t*C.fps), m = M[i]; if (!m) return null;
    const polso = sp < 0 ? [-m.polsoS[0], m.polsoSy, m.polsoS[2]] : [m.polsoD[0], m.polsoDy, m.polsoD[2]];
    return { bacino: sp*m.bacino, spalle: sp*m.spalle, sep: sp*m.separazione, rete: m.bustoRete, piediAng: sp*m.piediAng, piedi: m.piediDist*k,
      ginDietro: sp > 0 ? m.ginD : m.ginS, ginAvanti: sp > 0 ? m.ginS : m.ginD, bacinoY: m.bacinoY*k, pesoZ: m.pesoZ*k, px: polso[0]*k, py: polso[1]*k, pz: polso[2]*k, gomito: sp > 0 ? m.gomitoD : m.gomitoS, v: len(vd[i])*k }; });
}
const VOCI = [['bacino', 'bacino (°)', 0], ['spalle', 'spalle (°)', 0], ['sep', 'spalle − anche (°)', 0], ['rete', 'busto verso la rete (°)', 0], ['piediAng', 'piedi: angolo (°)', 0], ['piedi', 'piedi: distanza (m)', 2],
  ['ginDietro', 'ginocchio dietro (°)', 0], ['ginAvanti', 'ginocchio avanti (°)', 0], ['bacinoY', 'bacino: quota (m)', 2], ['pesoZ', 'bacino avanti rispetto ai piedi (m)', 2], ['px', 'polso: di lato (m, − = lato racchetta)', 2], ['py', 'polso: quota (m)', 2], ['pz', 'polso: avanti (m)', 2], ['gomito', 'gomito (°)', 0], ['v', 'polso: velocità (m/s)', 1]];
function tabella(titolo, righe){
  let o = `\n### ${titolo}\n\n| misura | ${TEMPI.map(t => (t > 0 ? '+' : '') + Math.round(t*1000) + ' ms').join(' | ')} |\n|---|${TEMPI.map(() => '---').join('|')}|\n`;
  for (const [k, nome, dec] of VOCI) o += `| ${nome} | ${righe.map(r => (r && Number.isFinite(r[k]) ? r[k].toFixed(dec) : '·')).join(' | ')} |\n`;
  return o;
}
const mediaRighe = L => TEMPI.map((_, j) => { const o = {}; for (const [k] of VOCI) o[k] = media(L.map(r => r[j]?.[k])); return o; });
let out = '';
// --- riferimenti
const rif = {};
for (const [nome, cfg] of Object.entries(RIFERIMENTI)){
  if (cfg.colpo !== TIPO || cfg.contatto == null) continue;
  const f = ['scheletri24', 'scheletri'].map(d => path.join(DIR, d, nome + '.json')).find(p => fs.existsSync(p)); if (!f) continue;
  const clip = Object.values(CLIP).find(c => c.da === nome);
  const C = mondo(canonica(JSON.parse(fs.readFileSync(f)), cfg), clip ? { appoggi: clip.appoggi, centro: clip.centro } : {}), M = serie(C), k = GAMBA/gamba(C);
  rif[nome] = intorno(C, M, cfg.contatto, k, SPR);
  out += tabella(`Riferimento · ${TIPO} · video ${nome} (${cfg.vista})`, rif[nome]);
}
// --- gioco
for (const file of CATTURE){
  const D = JSON.parse(fs.readFileSync(file)), nome = path.basename(file, '.json');
  for (const chi of ['A', 'B']){
    const A = attore(D, chi); if (!A) continue;
    const M = serie(A), H = colpi(D, chi), k = GAMBA/gamba(A);
    for (const [tipo, sp] of [['dritto', 1], ['rovescio', -1]]){
      const L = H.filter(h => h.tipo === tipo && h.i > 80 && h.i < A.n - 60).map(h => intorno(A, M, h.i, k, sp));
      if (L.length) out += tabella(`Gioco · ${nome} · ${chi === 'A' ? 'chi gioca' : 'CPU'} · ${tipo}${sp < 0 ? ' (letto come un dritto: segni specchiati)' : ''} · media di ${L.length} colpi`, mediaRighe(L));
    }
  }
}
// --- passi (gioco): piede a terra che scivola, cadenza, piedi che si incrociano, bacino nella corsa di lato, split-step
for (const file of CATTURE){
  const D = JSON.parse(fs.readFileSync(file)), nome = path.basename(file, '.json'), O = Object.fromEntries((D.ossa || []).map((n, i) => [n, i]));
  if (!D.frames[0].A.b) continue;
  out += `\n### Gioco · ${nome} · passi nello scambio\n\n| | chi gioca | CPU |\n|---|---|---|\n`;
  const R = {};
  for (const chi of ['A', 'B']){
    const F = D.frames, A = attore(D, chi), M = serie(A);
    const sciv = [], lat = [], incr = [], giro = [], alz = { n: 0, t: 0 }, ginMax = [], piano = [];
    let su = [false, false];
    for (let i = 1; i < F.length; i++){
      const a = F[i][chi], b = F[i - 1][chi]; if (F[i].ph !== 'RALLY' || F[i - 1].ph !== 'RALLY' || F[i].t - F[i - 1].t > 0.02) continue;
      const vb = Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2])*60;
      const vp = ['LeftFoot', 'RightFoot'].map(n => Math.hypot(a.b[O[n]][0] - b.b[O[n]][0], a.b[O[n]][2] - b.b[O[n]][2])*60), yp = ['LeftFoot', 'RightFoot'].map(n => a.b[O[n]][1]);
      if (vb > 1.5){
        const terra = yp[0] <= yp[1] ? 0 : 1; sciv.push(vp[terra]/vb); alz.t += 1/60;
        const y0 = Math.min(...yp);
        for (let k = 0; k < 2; k++){ const alto = yp[k] > y0 + 0.035*a.sc + 0.0; if (alto && !su[k] && yp[k] - y0 > 0.035) alz.n++; su[k] = yp[k] - y0 > 0.035; }
        const J = A.seq[i], vx = (a.p[0] - b.p[0]), vz = (a.p[2] - b.p[2]);
        if (Math.abs(vx) > Math.abs(vz)*1.2){ lat.push(vb); incr.push(J[G.lank][0] - J[G.rank][0] < 0 ? 1 : 0); const sg = a.p[2] > 0 ? -1 : 1, dir = Math.sign(sg*vx)*(a.sx < 0 ? -1 : 1); giro.push(M[i].bacino*dir); if (vb > 3.3) piano.push(M[i].bacino*dir); }
        ginMax.push(Math.min(M[i].ginS, M[i].ginD));
      }
    }
    R[chi] = { sciv: mediana(sciv), passi: alz.n/Math.max(1e-6, alz.t), incr: media(incr), giro: media(giro), giroForte: media(piano), tesa: media(ginMax.map(g => (g < 6 ? 1 : 0))), sec: alz.t };
  }
  const r = (k, d = 2, f = 1) => `${(R.A[k]*f).toFixed(d)} | ${(R.B[k]*f).toFixed(d)}`;
  out += `| secondi di corsa (> 1,5 m/s) | ${r('sec', 1)} |\n| piede a terra: velocità / velocità del corpo (mediana; 0 = piantato) | ${r('sciv')} |\n| passi al secondo | ${r('passi', 1)} |\n| di lato: quota del tempo con i piedi incrociati | ${r('incr', 2)} |\n| di lato: bacino girato verso la corsa (°, media) | ${r('giro', 0)} |\n| ... oltre 3,3 m/s | ${r('giroForte', 0)} |\n| quota del tempo con una gamba tesa del tutto (ginocchio < 6°) | ${r('tesa', 2)} |\n`;
}
// --- sintesi: i numeri che spiegano quello che si vede, riferimento | gioco (per ogni cattura: chi gioca e CPU)
function chiave(C, M, i0, k, sp = 1){
  const fps = C.fps, at = t => M[Math.round(i0 + t*fps)], sh = m => sp*m.spalle, R = (a, b) => { const o = []; for (let i = Math.round(i0 + a*fps); i <= Math.round(i0 + b*fps); i++) if (M[i]) o.push(M[i]); return o; };
  const prep = R(-1.4, -0.08), giroMax = Math.min(...prep.map(sh)), quando = prep.find(m => sh(m) === giroMax), sepMax = Math.min(...prep.map(m => sp*m.separazione));
  let inizio = null; for (let i = Math.round(i0 - 0.06*fps); i >= Math.max(0, Math.round(i0 - 2.4*fps)); i--){ if (!M[i]) break; if (sh(M[i]) < -20) inizio = (i - i0)/fps; else if (inizio != null) break; }
  const vd = velocita(C, sp < 0 ? G.lwr : G.rwr), vmax = Math.max(...R(-0.25, 0.15).map(m => len(vd[m.i])))*k;
  // scatto: il più grande spostamento del polso tra due fotogrammi (a 60 Hz) intorno all'impatto, in metri
  const c = at(0), p5 = at(-0.5), wz = m => (sp < 0 ? m.polsoS[2] : m.polsoD[2])*k, wx = m => (sp < 0 ? -m.polsoS[0] : m.polsoD[0])*k, wy = m => (sp < 0 ? m.polsoSy : m.polsoDy)*k;
  if (!c || !p5) return null;
  return { giroMax, quando: (quando.i - i0)/fps*1000, sepMax, inizio: inizio == null ? 0 : inizio*1000, spalleImpatto: sh(c), spalleDopo: at(0.25) ? sh(at(0.25)) : NaN, bacinoImpatto: sp*c.bacino,
    piedi: sp*c.piediAng, peso: (c.pesoZ - p5.pesoZ)*k, dietro: Math.min(...R(-0.9, -0.2).map(wz)), lato: wx(c), avanti: wz(c), quota: wy(c), vmax, gomito: sp > 0 ? c.gomitoD : c.gomitoS,
    ginocchia: Math.max(...R(-0.5, -0.1).map(m => (m.ginS + m.ginD)/2)) };
}
const RIGHE = [['giroMax', 'spalle: giro massimo nella preparazione (°)', 0], ['quando', '... a quanti ms dall\'impatto', 0], ['inizio', 'inizio del giro delle spalle (oltre 20°), ms dall\'impatto', 0], ['sepMax', 'spalle oltre le anche, massimo (°)', 0],
  ['spalleImpatto', 'spalle all\'impatto (°)', 0], ['bacinoImpatto', 'anche all\'impatto (°)', 0], ['spalleDopo', 'spalle 250 ms dopo (°)', 0], ['piedi', 'piedi all\'impatto: angolo (0 = aperti sulla riga, 90 = sinistro avanti) (°)', 0],
  ['peso', 'bacino avanti rispetto ai piedi, da −500 ms all\'impatto (m)', 2], ['ginocchia', 'ginocchia nella carica, piega massima (°)', 0], ['dietro', 'polso: punto più indietro nella carica (m dal bacino)', 2], ['lato', 'polso all\'impatto: di lato (m)', 2],
  ['avanti', 'polso all\'impatto: avanti (m)', 2], ['quota', 'polso all\'impatto: quota (m)', 2], ['gomito', 'gomito all\'impatto (°)', 0], ['vmax', 'polso: velocità massima (m/s)', 1]];
if (process.argv.includes('--sintesi') || true){
  const col = [];
  for (const [nome, cfg] of Object.entries(RIFERIMENTI)){
    if (cfg.colpo !== TIPO || cfg.contatto == null) continue;
    const f = ['scheletri24', 'scheletri'].map(d => path.join(DIR, d, nome + '.json')).find(p => fs.existsSync(p)); if (!f) continue;
    const clip = Object.values(CLIP).find(c => c.da === nome);
    const C = mondo(canonica(JSON.parse(fs.readFileSync(f)), cfg), clip ? { appoggi: clip.appoggi, centro: clip.centro } : {}), M = serie(C), k = GAMBA/gamba(C);
    col.push([`rif. ${nome.slice(0, 1)} (${/lato/.test(cfg.vista) ? 'lato' : 'fronte'})`, [chiave(C, M, cfg.contatto, k, SPR)]]);
  }
  for (const file of CATTURE){
    const D = JSON.parse(fs.readFileSync(file)), nome = path.basename(file, '.json');
    for (const chi of ['A', 'B']){ const A = attore(D, chi); if (!A) continue; const M = serie(A), H = colpi(D, chi), k = GAMBA/gamba(A);
      for (const [tipo, sp] of (ROVESCIO ? [['rovescio', -1]] : [['dritto', 1], ['rovescio', -1]])){ const L = H.filter(h => h.tipo === tipo && !h.volee && h.i > 90 && h.i < A.n - 40).map(h => chiave(A, M, h.i, k, sp)).filter(Boolean); if (L.length) col.push([`${nome} ${chi === 'A' ? 'chi gioca' : 'CPU'} ${tipo} (${L.length})`, L]); } }
  }
  out += `\n### Sintesi (${ROVESCIO ? 'rovescio, letto come un dritto specchiato: negativo = girato dalla parte del colpo, polso = il sinistro' : 'dritto; il rovescio del gioco letto come un dritto specchiato'}; media dei colpi)\n\n| misura | ${col.map(c => c[0]).join(' | ')} |\n|---|${col.map(() => '---').join('|')}|\n`;
  for (const [k, nome, dec] of RIGHE) out += `| ${nome} | ${col.map(c => media(c[1].map(r => r[k])).toFixed(dec)).join(' | ')} |\n`;
}
console.log(out);
