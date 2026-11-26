// B86 movenze · Dallo scheletro di MediaPipe Pose (estratto da un video di riferimento) a una sequenza «canonica»:
// metri, y in su, il giocatore guarda la rete lungo +z, la sua sinistra è +x (come la radice dell'attore del gioco e il
// modello 3D: natpf_mascot_rig.js), destro (la racchetta sta dal lato x < 0). Solo conti: niente gioco, niente three.
//
// Passi: 1) fotogrammi doppi tolti (video a 24 fps estratto a 30); 2) assi della camera → y in su; 3) inclinazione della
// camera tolta (asse del corpo verticale nella posizione d'attesa); 4) giro intorno alla verticale perché la rete sia a
// +z; 5) filtro (passa basso a fase zero; più leggero per il braccio della racchetta, che nello swing è veloce); 6) ossa
// di lunghezza costante (la mediana, ricostruite dal bacino verso le estremità); 7) terra: il piede più basso a quota 0
// quando appoggia, contatti dei piedi; 8) radice: punto a terra a metà tra i piedi (lisciato), tutto è riferito a lei.
export const G = Object.freeze({ pelvis: 0, chest: 1, head: 2, lsh: 3, lel: 4, lwr: 5, rsh: 6, rel: 7, rwr: 8, lhip: 9, lkn: 10, lank: 11, ltoe: 12, rhip: 13, rkn: 14, rank: 15, rtoe: 16, nose: 17 });
export const NG = 18;
// catena: [giunto, padre] dal bacino verso le estremità
export const CATENA = Object.freeze([[G.lhip, G.pelvis], [G.rhip, G.pelvis], [G.chest, G.pelvis], [G.lsh, G.chest], [G.rsh, G.chest], [G.head, G.chest], [G.nose, G.head],
  [G.lel, G.lsh], [G.lwr, G.lel], [G.rel, G.rsh], [G.rwr, G.rel], [G.lkn, G.lhip], [G.lank, G.lkn], [G.ltoe, G.lank], [G.rkn, G.rhip], [G.rank, G.rkn], [G.rtoe, G.rank]]);
const MP = { nose: 0, lear: 7, rear: 8, lsh: 11, rsh: 12, lel: 13, rel: 14, lwr: 15, rwr: 16, lhip: 23, rhip: 24, lkn: 25, rkn: 26, lank: 27, rank: 28, lheel: 29, rheel: 30, ltoe: 31, rtoe: 32 };
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0]*k, a[1]*k, a[2]*k];
export const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2], len = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };
export const cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
const mid = (a, b) => [(a[0] + b[0])/2, (a[1] + b[1])/2, (a[2] + b[2])/2];
export const mediana = v => { const s = [...v].filter(Number.isFinite).sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1)/2] : (s[s.length/2 - 1] + s[s.length/2])/2) : NaN; };
export const gradi = r => r*180/Math.PI;
// giro intorno a x (inclinazione della camera) e intorno a y
const rotX = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1]*c - p[2]*s, p[1]*s + p[2]*c]; };
const rotY = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0]*c + p[2]*s, p[1], -p[0]*s + p[2]*c]; };

// 1 · Fotogrammi veri: il video è a 24 fps ed è stato estratto a 30, quindi un fotogramma su cinque ripete quello prima
// (stessa immagine; MediaPipe dà due letture quasi uguali: si tiene la media). Quale dei cinque è il doppione si vede dai
// dati (il passo più piccolo): `doppi` dice quale e quanto è più piccolo degli altri (deve essere molto minore di 1).
const passoImg = (a, b) => { let s = 0; for (const i of [11, 12, 15, 16, 23, 24, 27, 28]) s += Math.hypot(a.l[i][0] - b.l[i][0], a.l[i][1] - b.l[i][1]); return s; };
export function controlloDoppi(S){
  const F = S.frames, r = [0, 0, 0, 0, 0], n = [0, 0, 0, 0, 0];
  for (let i = 1; i < F.length; i++){ if (!F[i].l || !F[i - 1].l) continue; r[i % 5] += passoImg(F[i], F[i - 1]); n[i % 5]++; }
  const m = r.map((x, i) => x/Math.max(1, n[i])), resto = m.indexOf(Math.min(...m)), altri = m.filter((_, i) => i !== resto).reduce((a, b) => a + b, 0)/4;
  return { resto, rapporto: m[resto]/altri };
}
export function fotogrammiVeri(S, fpsVideo = 24){
  const F = S.frames;
  if (S.fps === fpsVideo) return { fps: fpsVideo, frames: F.map(f => ({ w: f.w, l: f.l, W: f.W, H: f.H })) };
  if (S.fps !== 30 || fpsVideo !== 24) throw new Error('caso non previsto: ' + S.fps + ' → ' + fpsVideo);
  const { resto } = controlloDoppi(S), out = [];
  for (let n = 0; n < F.length; n++){
    if (n % 5 === resto && n > 0) continue;
    const a = F[n], b = (n + 1) % 5 === resto && F[n + 1] ? F[n + 1] : null;
    if (b && a.w && b.w) out.push({ w: a.w.map((p, i) => p.map((v, k) => (v + b.w[i][k])/2)), l: a.l.map((p, i) => p.map((v, k) => (v + b.l[i][k])/2)), W: a.W, H: a.H });
    else out.push({ w: a.w || b?.w || null, l: a.l || b?.l || null, W: a.W, H: a.H });
  }
  return { fps: fpsVideo, frames: out };
}

// 2 · Giunti canonici grezzi di un fotogramma (assi della camera con y in su e z verso la camera)
function giunti(w){
  const P = i => [w[i][0], -w[i][1], -w[i][2]];
  const J = new Array(NG);
  J[G.lhip] = P(MP.lhip); J[G.rhip] = P(MP.rhip); J[G.pelvis] = mid(J[G.lhip], J[G.rhip]);
  J[G.lsh] = P(MP.lsh); J[G.rsh] = P(MP.rsh); J[G.chest] = mid(J[G.lsh], J[G.rsh]);
  J[G.head] = mid(P(MP.lear), P(MP.rear)); J[G.nose] = P(MP.nose);
  J[G.lel] = P(MP.lel); J[G.lwr] = P(MP.lwr); J[G.rel] = P(MP.rel); J[G.rwr] = P(MP.rwr);
  J[G.lkn] = P(MP.lkn); J[G.lank] = P(MP.lank); J[G.ltoe] = P(MP.ltoe); J[G.rkn] = P(MP.rkn); J[G.rank] = P(MP.rank); J[G.rtoe] = P(MP.rtoe);
  return J;
}
// filtro passa basso a fase zero (gaussiano troncato; sigma in fotogrammi) su una serie di vettori
function liscia(serie, sigma){
  if (!(sigma > 0)) return serie.map(p => p.slice());
  const R = Math.ceil(sigma*3), K = []; for (let k = -R; k <= R; k++) K.push(Math.exp(-0.5*(k/sigma)**2));
  return serie.map((_, i) => { const o = [0, 0, 0]; let s = 0; for (let k = -R; k <= R; k++){ const j = Math.min(serie.length - 1, Math.max(0, i + k)), w = K[k + R]; o[0] += serie[j][0]*w; o[1] += serie[j][1]*w; o[2] += serie[j][2]*w; s += w; } return [o[0]/s, o[1]/s, o[2]/s]; });
}
// mediana a 3 (toglie il punto isolato sbagliato)
function mediana3(serie){ return serie.map((p, i) => { const a = serie[Math.max(0, i - 1)], b = serie[Math.min(serie.length - 1, i + 1)]; return [0, 1, 2].map(k => mediana([a[k], p[k], b[k]])); }); }

// Sequenza canonica da uno scheletro. cfg: { rete: gradi intorno alla verticale da dare perché la rete vada a +z
// (0: la rete è verso la camera; 90: a destra nell'immagine; -90: a sinistra), attesa: [da, a] fotogrammi (a 24 fps) in
// cui il giocatore è fermo e dritto (per l'inclinazione della camera), inclinazione: gradi (se data, non si stima),
// sigma: { corpo, braccio } in fotogrammi, specchia: true per un mancino (lo si porta a destro) }
export function canonica(S, cfg = {}){
  const V = fotogrammiVeri(S, cfg.fpsVideo || 24), fps = V.fps;
  let n0 = V.frames.length;
  // buchi (nessuno scheletro): si ripete il più vicino
  const W = V.frames.map(f => f.w); for (let i = 0; i < n0; i++) if (!W[i]){ let j = 1; while (j < n0 && !(W[i - j] || W[i + j])) j++; W[i] = W[i - j] || W[i + j]; }
  let seq = W.map(giunti);
  if (cfg.specchia) seq = seq.map(J => { const M = J.map(p => [-p[0], p[1], p[2]]); const s = (a, b) => { const t = M[a]; M[a] = M[b]; M[b] = t; };
    s(G.lsh, G.rsh); s(G.lel, G.rel); s(G.lwr, G.rwr); s(G.lhip, G.rhip); s(G.lkn, G.rkn); s(G.lank, G.rank); s(G.ltoe, G.rtoe); return M; });
  // 3 · inclinazione della camera: nell'attesa l'asse caviglie → testa è verticale nel piano y–z della camera
  const [a0, a1] = cfg.attesa || [0, Math.min(11, n0 - 1)];
  let incl = cfg.inclinazione != null ? cfg.inclinazione*Math.PI/180 : null;
  if (incl == null){
    // (cfg.senzaTesta: la testa è fuori dal quadro, si usa il petto)
    const cima = cfg.senzaTesta ? G.chest : G.head;
    const t = []; for (let i = a0; i <= a1; i++){ const J = seq[i], d = sub(J[cima], mid(J[G.lank], J[G.rank])); t.push(Math.atan2(d[2], d[1])); }
    incl = mediana(t);
  }
  seq = seq.map(J => J.map(p => rotX(p, -incl)));
  // 4 · rete a +z
  let giro = (cfg.rete || 0)*Math.PI/180;
  seq = seq.map(J => J.map(p => rotY(p, -giro)));
  let fine = 0;
  if (cfg.affina){   // nell'attesa il bacino guarda la rete: si toglie lo scarto (se piccolo)
    const t = []; for (let i = a0; i <= a1; i++) t.push(imbardata(seq[i][G.lhip], seq[i][G.rhip]));
    fine = mediana(t); if (Math.abs(fine) < 0.6) seq = seq.map(J => J.map(p => rotY(p, -fine))); else fine = 0;
  }
  // 5 · filtro per giunto (tutto riferito al bacino: lo scheletro di MediaPipe ha il bacino all'origine)
  const sg = { corpo: 1.1, braccio: 0.55, ...(cfg.sigma || {}) }, veloce = new Set(cfg.specchia ? [G.rel, G.rwr, G.lel, G.lwr] : [G.rel, G.rwr, G.lel, G.lwr]);
  const perG = i => seq.map(J => sub(J[i], J[G.pelvis]));
  const L = []; for (let i = 0; i < NG; i++) L[i] = liscia(mediana3(perG(i)), veloce.has(i) ? sg.braccio : sg.corpo);
  seq = seq.map((_, f) => L.map(s => s[f]));
  // 6 · ossa di lunghezza costante (mediana), simmetriche tra destra e sinistra
  const lung = {}; for (const [j, p] of CATENA) lung[j] = mediana(seq.map(J => len(sub(J[j], J[p]))));
  for (const [a, b] of [[G.lhip, G.rhip], [G.lsh, G.rsh], [G.lel, G.rel], [G.lwr, G.rwr], [G.lkn, G.rkn], [G.lank, G.rank], [G.ltoe, G.rtoe]]) lung[a] = lung[b] = (lung[a] + lung[b])/2;
  const grezza = seq;
  // testa fuori dal quadro (cfg.senzaTesta, tutta la sequenza, o cfg.testaFinta = [[da, a], ...]): MediaPipe la inventa. Si
  // mette sul prolungamento del busto, con il naso dove guarda il petto
  const finta = i => cfg.senzaTesta || (cfg.testaFinta || []).some(([a, b]) => i >= a && i <= b);
  if (cfg.senzaTesta){ lung[G.head] = cfg.lungTesta ?? 0.16; lung[G.nose] = cfg.lungNaso ?? 0.11; }
  seq = seq.map((J, i) => { const o = new Array(NG); o[G.pelvis] = [0, 0, 0];
    for (const [j, p] of CATENA){
      let d = norm(sub(J[j], J[p]));
      if (finta(i) && j === G.head) d = norm(sub(J[G.chest], J[G.pelvis]));
      if (finta(i) && j === G.nose){ const x = norm(sub(J[G.lsh], J[G.rsh])), su = norm(sub(J[G.chest], J[G.pelvis])); d = norm(cross(x, su)); }
      o[j] = add(o[p], mul(d, lung[j])); }
    return o; });
  const variazione = {}; for (const [j, p] of CATENA){ const v = grezza.map(J => len(sub(J[j], J[p]))); variazione[j] = Math.sqrt(v.reduce((s, x) => s + (x - lung[j])**2, 0)/v.length)/lung[j]; }
  return { fps, n: seq.length, seq, lung, variazione, inclinazione: gradi(incl), affinamento: gradi(fine), img: V.frames.map(f => f.l), dim: [V.frames[0].W, V.frames[0].H] };
}
// imbardata di una linea destra→sinistra (anche, spalle): 0 = guarda la rete, > 0 girato verso la sua sinistra
export const imbardata = (sin, des) => { const h = sub(sin, des); return Math.atan2(-h[2], h[0]); };
// porta un angolo vicino a un riferimento (serie continue)
export function srotola(v){ const o = [v[0]]; for (let i = 1; i < v.length; i++){ let d = v[i] - v[i - 1]; while (d > Math.PI) d -= 2*Math.PI; while (d < -Math.PI) d += 2*Math.PI; o.push(o[i - 1] + d); } return o; }

// 7–8 · Terra, contatti dei piedi e radice. La quota del bacino viene dal piede più basso (caviglia: la sua quota da
// fermo è `caviglia`); nei tratti in volo (cfg.volo: [[da, a, alzataMassima]] misurati sull'immagine) si aggiunge l'alzata.
export function aTerra(C, cfg = {}){
  const seq = C.seq, n = C.n;
  const basso = seq.map(J => Math.min(J[G.lank][1], J[G.rank][1]));
  // quota della caviglia sopra la terra da fermi: caviglia–punta in verticale nella posizione d'attesa (≈ 8–10 cm)
  const cav = cfg.caviglia ?? 0.09;
  let hb = basso.map(b => cav - b);
  if (cfg.volo) for (const [a, b, h] of cfg.volo) for (let i = a; i <= b && i < n; i++) hb[i] += h*Math.sin(Math.PI*(i - a + 0.5)/(b - a + 1));
  hb = liscia(hb.map(h => [h, 0, 0]), cfg.sigmaQuota ?? 1.2).map(p => p[0]);
  let P = seq.map((J, i) => J.map(p => [p[0], p[1] + hb[i], p[2]]));
  // contatti: caviglia entro 5 cm dalla sua quota da ferma e lenta
  const cont = { l: [], r: [] };
  for (let i = 0; i < n; i++) for (const [k, g] of [['l', G.lank], ['r', G.rank]]) cont[k].push(P[i][g][1] < cav + (cfg.sogliaContatto ?? 0.05));
  // radice: a terra, a metà tra le caviglie, lisciata forte (il corpo si sposta rispetto a lei: trasferimento del peso)
  const mezzo = liscia(P.map(J => { const m = mid(J[G.lank], J[G.rank]); return [m[0], 0, m[2]]; }), cfg.sigmaRadice ?? 4);
  P = P.map((J, i) => J.map(p => [p[0] - mezzo[i][0], p[1], p[2] - mezzo[i][2]]));
  return { ...C, seq: P, quota: hb, contatti: cont };
}

// ----------------------------------------------------------------------------------------------------------------
// MISURE (le stesse per il riferimento e per il gioco). J: giunti canonici di un fotogramma, a terra.
export const angolo = (a, b, c) => { const u = norm(sub(a, b)), v = norm(sub(c, b)); return Math.acos(Math.max(-1, Math.min(1, dot(u, v)))); };
export function statura(lung){   // stima: caviglia + stinco + coscia + bacino→spalle + spalle→testa + mezza testa
  return 0.09 + lung[G.lank] + lung[G.lkn] + lung[G.chest] + lung[G.head] + 0.13;
}
export function misure(J){
  const yb = imbardata(J[G.lhip], J[G.rhip]), ys = imbardata(J[G.lsh], J[G.rsh]);
  const su = sub(J[G.chest], J[G.pelvis]), av = [Math.sin(yb), 0, Math.cos(yb)], lato = [Math.cos(yb), 0, -Math.sin(yb)];
  const piedi = sub(J[G.lank], J[G.rank]), mezzo = mid(J[G.lank], J[G.rank]);
  const peso = sub(J[G.pelvis], mezzo), lp = Math.hypot(piedi[0], piedi[2]) || 1e-6;
  return {
    bacino: gradi(yb), spalle: gradi(ys),
    avanti: gradi(Math.atan2(dot(su, av), su[1])), fianco: gradi(Math.atan2(dot(su, lato), su[1])),   // busto: in avanti (dove guarda il bacino), verso la sua sinistra
    bustoRete: gradi(Math.atan2(su[2], su[1])),                                                        // busto verso la rete
    piediDist: len([piedi[0], 0, piedi[2]]), piediAng: gradi(Math.atan2(piedi[2], piedi[0])),           // 0 = aperta (piedi sulla riga), 90 = sinistro avanti verso la rete
    ginS: 180 - gradi(angolo(J[G.lhip], J[G.lkn], J[G.lank])), ginD: 180 - gradi(angolo(J[G.rhip], J[G.rkn], J[G.rank])),
    bacinoY: J[G.pelvis][1], pesoZ: peso[2], pesoX: peso[0], pesoPiede: (peso[0]*piedi[0] + peso[2]*piedi[2])/(lp*lp) + 0.5,   // 0 = sul piede destro, 1 = sul sinistro
    polsoD: sub(J[G.rwr], J[G.pelvis]), polsoS: sub(J[G.lwr], J[G.pelvis]), polsoDy: J[G.rwr][1], polsoSy: J[G.lwr][1],
    gomitoD: gradi(angolo(J[G.rsh], J[G.rel], J[G.rwr])), gomitoS: gradi(angolo(J[G.lsh], J[G.lel], J[G.lwr])),
    piedeSy: J[G.lank][1], piedeDy: J[G.rank][1],
  };
}
export function serie(C){ const M = C.seq.map(misure); M.forEach((m, i) => { m.i = i; }); const b = srotola(M.map(m => m.bacino*Math.PI/180)), s = srotola(M.map(m => m.spalle*Math.PI/180)); M.forEach((m, i) => { m.bacino = gradi(b[i]); m.spalle = gradi(s[i]); m.separazione = m.spalle - m.bacino; }); return M; }
// velocità di un giunto (m/s) fotogramma per fotogramma (differenza centrale)
export function velocita(C, g){ const s = C.seq, n = s.length; return s.map((_, i) => { const a = s[Math.max(0, i - 1)][g], b = s[Math.min(n - 1, i + 1)][g], dt = (Math.min(n - 1, i + 1) - Math.max(0, i - 1))/C.fps; return mul(sub(b, a), 1/dt); }); }

// ----------------------------------------------------------------------------------------------------------------
// MONDO DELLA CLIP. Lo scheletro di MediaPipe è riferito al bacino: lo spostamento del corpo sul campo si ricostruisce
// dai piedi (il piede che appoggia è fermo sul campo, quindi il bacino si sposta di quanto il piede si sposta rispetto a
// lui, al contrario). Poi i piedi si «piantano»: in ogni tratto d'appoggio la caviglia resta nel punto mediano del tratto
// (con un raccordo di `raccordo` fotogrammi ai bordi). Origine: il punto a terra a metà tra i piedi nel tratto
// cfg.centro = [da, a] (di solito dalla carica all'impatto), così nel gioco il corpo sta sulla posizione dell'attore
// proprio quando colpisce. cfg.appoggi = { l: [[da, a], ...], r: [...] } sostituisce i contatti trovati dalla quota.
export function mondo(C, cfg = {}){
  const T = aTerra(C, { ...cfg, sigmaRadice: 0 }), n = T.n, cav = cfg.caviglia ?? 0.09;
  // aTerra con sigmaRadice 0 toglie il punto a metà tra i piedi a ogni fotogramma: qui si riparte dal bacino
  const rel = T.seq.map(J => J.map(p => [p[0] - J[G.pelvis][0], p[1], p[2] - J[G.pelvis][2]]));
  const cont = { l: T.contatti.l.slice(), r: T.contatti.r.slice() };
  if (cfg.appoggi) for (const k of ['l', 'r']) if (cfg.appoggi[k]){ cont[k].fill(false); for (const [a, b] of cfg.appoggi[k]) for (let i = a; i <= b && i < n; i++) cont[k][i] = true; }
  // bacino nel mondo
  const P = [[0, 0, 0]]; let vel = [0, 0, 0];
  for (let i = 1; i < n; i++){
    const d = [0, 0, 0]; let k = 0;
    for (const [c, g] of [['l', G.lank], ['r', G.rank]]) if (cont[c][i] && cont[c][i - 1]){ d[0] += rel[i - 1][g][0] - rel[i][g][0]; d[2] += rel[i - 1][g][2] - rel[i][g][2]; k++; }
    if (k){ vel = [d[0]/k, 0, d[2]/k]; } else vel = [vel[0]*0.9, 0, vel[2]*0.9];
    P.push([P[i - 1][0] + vel[0], 0, P[i - 1][2] + vel[2]]);
  }
  let W = rel.map((J, i) => J.map(p => [p[0] + P[i][0], p[1], p[2] + P[i][2]]));
  // piedi piantati
  const R = cfg.raccordo ?? 2, peso = new Array(n);
  for (const [c, ank, toe] of [['l', G.lank, G.ltoe], ['r', G.rank, G.rtoe]]){
    const tratti = []; let a = -1;
    for (let i = 0; i <= n; i++){ if (i < n && cont[c][i]){ if (a < 0) a = i; } else if (a >= 0){ if (i - a >= 3) tratti.push([a, i - 1]); a = -1; } }
    const fermo = new Array(n).fill(null), w = new Array(n).fill(0);
    for (const [a0, b0] of tratti){
      const m = k => mediana(W.slice(a0, b0 + 1).map(J => J[ank][k])), mt = k => mediana(W.slice(a0, b0 + 1).map(J => J[toe][k] - J[ank][k]));
      const p = [m(0), cav, m(2)], t = [mt(0), mt(1), mt(2)];
      for (let i = Math.max(0, a0 - R); i <= Math.min(n - 1, b0 + R); i++){
        const u = i < a0 ? 1 - (a0 - i)/(R + 1) : i > b0 ? 1 - (i - b0)/(R + 1) : 1, ww = u*u*(3 - 2*u);
        if (ww > w[i]){ w[i] = ww; fermo[i] = { p, t }; }
      }
    }
    W = W.map((J, i) => { if (!fermo[i]) return J; const o = J.map(p => p.slice()), f = fermo[i], ww = w[i];
      const d = sub(J[toe], J[ank]);
      for (let k = 0; k < 3; k++){ o[ank][k] = J[ank][k] + (f.p[k] - J[ank][k])*ww; o[toe][k] = o[ank][k] + d[k] + (f.t[k] - d[k])*ww; }
      return o; });
    peso[c] = w;
  }
  // gambe: con la caviglia piantata il ginocchio si rimette tra anca e caviglia (coscia e stinco della loro lunghezza,
  // piegato dalla parte in cui lo era); se la caviglia è oltre la gamba tesa il bacino scende di quanto serve (lisciato)
  const Lc = T.lung[G.lkn], Ls = T.lung[G.lank], tot = (Lc + Ls)*0.995;
  const giu = W.map(J => { let d = 0; for (const [h, a] of [[G.lhip, G.lank], [G.rhip, G.rank]]){ const dx = Math.hypot(J[a][0] - J[h][0], J[a][2] - J[h][2]), dy = J[h][1] - J[a][1]; if (Math.hypot(dx, dy) > tot) d = Math.max(d, dy - Math.sqrt(Math.max(0, tot*tot - dx*dx))); } return d; });
  const giuMax = giu.map((_, i) => Math.max(...giu.slice(Math.max(0, i - 2), i + 3))), giuL = liscia(giuMax.map(d => [d, 0, 0]), 1.2).map(p => Math.max(p[0], 0));
  const SU = [G.pelvis, G.chest, G.head, G.nose, G.lsh, G.lel, G.lwr, G.rsh, G.rel, G.rwr, G.lhip, G.rhip];
  W = W.map((J, i) => { const o = J.map(p => p.slice()), d = Math.max(giuL[i], giu[i]); if (d > 0) for (const g of SU) o[g][1] -= d;
    for (const [h, kn, a] of [[G.lhip, G.lkn, G.lank], [G.rhip, G.rkn, G.rank]]){
      const ax = sub(o[a], o[h]), dd = Math.min(len(ax), Lc + Ls - 1e-4), u = norm(ax), x = (Lc*Lc - Ls*Ls + dd*dd)/(2*dd), hh = Math.sqrt(Math.max(0, Lc*Lc - x*x));
      let b = sub(J[kn], J[h]); b = sub(b, mul(u, dot(b, u))); if (len(b) < 1e-4) b = [0, 0, 1]; b = norm(b);
      o[kn] = add(add(o[h], mul(u, x)), mul(b, hh));
      // (caviglia troppo vicina o un filo oltre: resta sulla retta, alla distanza giusta dal ginocchio; mai oltre il millimetro)
      const s = sub(o[a], o[kn]), ls = len(s); if (Math.abs(ls - Ls) > 1e-4) o[a] = add(o[kn], mul(s, Ls/ls));
    }
    return o; });
  // origine
  const [c0, c1] = cfg.centro || [0, n - 1]; let ox = 0, oz = 0, k = 0;
  for (let i = c0; i <= c1 && i < n; i++){ ox += (W[i][G.lank][0] + W[i][G.rank][0])/2; oz += (W[i][G.lank][2] + W[i][G.rank][2])/2; k++; }
  ox /= k; oz /= k;
  W = W.map(J => J.map(p => [p[0] - ox, p[1], p[2] - oz]));
  return { ...T, seq: W, contatti: cont, bacinoMondo: P.map(p => [p[0] - ox, 0, p[2] - oz]) };
}
