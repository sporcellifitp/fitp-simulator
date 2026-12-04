// Audit movenze · 3) MISURE per colpo su una cattura (cattura.mjs). Tutto in metri, secondi, gradi.
// Sistema «canonico» dell'attore: +z verso la rete, +x la sinistra di un destro (per il mancino la x è specchiata: il lato
// della racchetta è sempre x < 0), y del mondo.
import * as L from './lib.mjs';
import { G } from './cattura.mjs';

// soglie di accelerazione (m/s²) di scripts/movenze/fluidita.mjs: 1,5 × il massimo delle clip del riferimento a 60 Hz
export const SOGLIA = { corpo: 150, braccia: 450, polso: 700, ginocchia: 220, piedi: 280 };
// limiti anatomici usati (gradi)
export const LIMITI = { gomitoMin: 30, gomitoMax: 178, ginocchioFlessMax: 150, giroBustoMax: 60, colloMax: 85, polsoMax: 100, allungoMax: 1.0 };

const canon = (p, A) => { const x = p[0] - A.pos[0], z = p[2] - A.pos[2], c = Math.cos(-A.rot), s = Math.sin(-A.rot); const X = x*c + z*s, Z = -x*s + z*c; return [(A.sx < 0 ? -1 : 1)*X, p[1], Z]; };
const canonDir = (d, A) => { const c = Math.cos(-A.rot), s = Math.sin(-A.rot); return [(A.sx < 0 ? -1 : 1)*(d[0]*c + d[2]*s), d[1], -d[0]*s + d[2]*c]; };

// scheletro comune (mondo) di un attore in un fotogramma: 3D dalle ossa, personaggi del codice da parti e arti
export function scheletro(A){
  if (A.B){ const a = A.latoA, b = A.latoB, B = A.B;
    return { tre: true, shA: B[a + 'Arm'], elA: B[a + 'ForeArm'], wrA: B[a + 'Hand'], shB: B[b + 'Arm'], elB: B[b + 'ForeArm'], wrB: B[b + 'Hand'],
      hipA: B[a + 'UpLeg'], knA: B[a + 'Leg'], anA: B[a + 'Foot'], toeA: B[a + 'ToeBase'], hipB: B[b + 'UpLeg'], knB: B[b + 'Leg'], anB: B[b + 'Foot'], toeB: B[b + 'ToeBase'],
      bacino: B.Hips, petto: B.Spine, collo: B.neck, testa: B.Head, cima: B.head_end, pugnoA: A.pugnoA, pugnoB: A.pugnoB };
  }
  if (A.arti && A.P){ const br = A.arti.braccia, ga = A.arti.gambe;
    const mid = (p, q) => (p && q ? [(p[0] + q[0])/2, (p[1] + q[1])/2, (p[2] + q[2])/2] : null);
    return { tre: false, shA: br[0].spalla, elA: br[0].gomito, wrA: br[0].mano, shB: br[1].spalla, elB: br[1].gomito, wrB: br[1].mano,
      hipA: ga[0].anca, knA: ga[0].ginocchio, anA: ga[0].caviglia, toeA: null, hipB: ga[1].anca, knB: ga[1].ginocchio, anB: ga[1].caviglia, toeB: null,
      bacino: mid(ga[0].anca, ga[1].anca), petto: mid(br[0].spalla, br[1].spalla), collo: null, testa: A.P.head, cima: null, pugnoA: br[0].mano, pugnoB: br[1].mano };
  }
  return null;
}
// accelerazione con passi di tempo diversi
const acc3 = (p0, p1, p2, d1, d2) => L.len(L.sub(L.mul(L.sub(p2, p1), 1/d2), L.mul(L.sub(p1, p0), 1/d1)))*2/(d1 + d2);

export function analizza(C){
  const F = C.F, n = F.length, out = { opzioni: C.opzioni, traiettoria: C.traiettoria, colpi: [], attese: [], globali: {} };
  // serie per attore
  const S = [0, 1].map(k => F.map(f => scheletro(f.A[k])));
  const rel = (k, i, p) => (p ? [p[0] - F[i].A[k].pos[0], p[1], p[2] - F[i].A[k].pos[2]] : null);
  const salto = (k, i) => i > 0 && (Math.hypot(F[i].A[k].pos[0] - F[i - 1].A[k].pos[0], F[i].A[k].pos[2] - F[i - 1].A[k].pos[2]) > 0.35 || F[i].dt > 0.25);
  // statura in campo (cima della testa in attesa): mediana nei fotogrammi di base
  const statura = [0, 1].map(k => { const y = []; for (let i = 0; i < n; i += 7){ const s = S[k][i], A = F[i].A[k]; if (s && A.mv?.fase === 'base' && !A.salto) y.push(s.cima ? s.cima[1] : s.testa ? s.testa[1] + 0.2 : NaN); } return L.med(y); });
  const quotaPiede = [0, 1].map(k => ['anA', 'anB'].map(q => { const y = []; for (let i = 0; i < n; i += 3){ const s = S[k][i]; if (s?.[q]) y.push(s[q][1]); } return L.pct(y, 0.05); }));
  out.globali.statura = statura.map(x => L.r(x)); out.globali.quotaCaviglia = quotaPiede.map(a => a.map(x => L.r(x, 3)));
  const idxAt = t => { let a = 0, b = n - 1; while (a < b){ const m = (a + b) >> 1; if (F[m].t < t - 1e-9) a = m + 1; else b = m; } return a; };

  for (let ci = 0; ci < C.colpi.length; ci++){
    // f0: primo fotogramma disegnato dopo il colpo (il colpo può arrivare dal comando, prima del passo di fisica: c.fotogramma)
    const c = C.colpi[ci], k = c.chi, f0 = Math.min(n - 1, c.fotogramma ?? idxAt(c.t)), A0 = F[f0].A[k], s0 = S[k][f0];
    if (!s0 || !A0.R) continue;
    // finestra: fino al colpo precedente/successivo dello stesso attore, senza salti di posto
    let a = f0, b = f0;
    const prec = [...C.colpi.slice(0, ci)].reverse().find(x => x.chi === k), succ = C.colpi.slice(ci + 1).find(x => x.chi === k);
    const tMin = Math.max(c.t - 2.6, prec ? prec.t + 0.15 : -1), tMax = Math.min(c.t + 1.4, succ ? succ.t - 0.15 : 1e9);
    while (a > 0 && F[a - 1].t >= tMin && !salto(k, a)) a--;
    while (b < n - 1 && F[b + 1].t <= tMax && !salto(k, b + 1) && !F[b + 1].A[k].reazione) b++;
    const W = []; for (let i = a; i <= b; i++) W.push(i);
    const ms = i => Math.round((F[i].t - c.t)*1000);
    const iAt = m => { let best = a; for (const i of W) if (Math.abs(ms(i) - m) < Math.abs(ms(best) - m)) best = i; return best; };
    const ser = f => W.map(i => f(S[k][i], F[i].A[k], i));
    const dts = W.map(i => F[i].dt);
    const o = { n: ci, t: L.r(c.t, 3), chi: k ? 'CPU' : 'giocatore', kind: c.kind || (c.serve ? 'serve' : '?'), shot: c.shot, tipoPalla: c.tipoPalla, volee: c.volee, legato: c.legato, serve: c.serve || c.fase === 'SERVE_TOSS', scambio: c.scambio, velAttore: L.r(c.velAttore), finestra: [ms(a), ms(b)], dtContatto: L.r(F[f0].t - c.t, 4) };
    o.gruppo = o.serve ? 'servizio' : o.kind === 'serve' ? 'schiacciata' : (o.kind || '?').startsWith('volley') ? (o.kind === 'volleyB' ? 'volée rovescio' : 'volée dritto') : `${o.kind === 'backhand' ? 'rovescio' : 'dritto'}${c.tipoPalla === 'LOB' || c.shot === 'lob' ? ' pallonetto' : c.tipoPalla === 'DROP' ? ' palla corta' : c.shot === 'slice' ? ' tagliato' : ''}`;

    // --- A. contatto: centro delle corde ↔ punto da cui parte la palla
    const centro = ser((s, A) => A.R.centro), punta = ser((s, A) => A.R.punta);
    const dC = centro.map(p => L.dist(p, c.p)), j0 = W.indexOf(f0);
    const jm = L.argmin(dC, Math.max(0, j0 - 12), Math.min(W.length, j0 + 13));
    o.contatto = { errCentro: L.r(dC[j0], 3), errPrima: j0 > 0 ? L.r(dC[j0 - 1], 3) : null, errMin: L.r(dC[jm], 3), msErrMin: ms(W[jm]), quota: L.r(c.p[1]), quotaSuStatura: L.r(c.p[1]/statura[k]) };
    { const pc = canon(c.p, A0), bc = canon(s0.bacino, A0), sh = canon(s0.shA, A0);
      o.contatto.avantiDalBacino = L.r(pc[2] - bc[2]); o.contatto.latoDalBacino = L.r(pc[0] - bc[0]); o.contatto.avantiDallaSpalla = L.r(pc[2] - sh[2]);
      // la palla nel fotogramma del colpo è già partita: quanto è lontana dal punto del colpo
      o.contatto.pallaGiaA = L.r(L.dist(F[f0].palla, c.p), 3);
      // salto della palla al colpo: dov'era (fotogramma prima, portata all'istante del colpo) ↔ da dove riparte
      if (f0 > 0){ const fp = F[f0 - 1], h = Math.max(0, c.t - fp.t), pp = [fp.palla[0] + fp.vPalla[0]*h, fp.palla[1] + fp.vPalla[1]*h - 4.6*h*h, fp.palla[2] + fp.vPalla[2]*h]; o.contatto.saltoPalla = L.r(L.dist(pp, c.p), 3); o.contatto.saltoPallaY = L.r(c.p[1] - pp[1], 3); o.contatto.pallaPrimaY = L.r(pp[1], 2); } }
    // velocità del centro delle corde e della punta (m/s)
    const vC = W.map((i, j) => (j > 0 ? L.dist(centro[j], centro[j - 1])/dts[j] : NaN)), vP = W.map((i, j) => (j > 0 ? L.dist(punta[j], punta[j - 1])/dts[j] : NaN));
    // (rispetto all'attore: la corsa non conta)
    const centroR = W.map((i, j) => rel(k, i, centro[j])), vCr = W.map((i, j) => (j > 0 ? L.dist(centroR[j], centroR[j - 1])/dts[j] : NaN));
    const jv = L.argmax(vCr, Math.max(1, j0 - 20), Math.min(W.length, j0 + 20));
    const vPalla = L.len(c.vel);
    o.racchetta = { velContatto: L.r(vCr[j0], 1), velDopo: j0 + 1 < W.length ? L.r(vCr[j0 + 1], 1) : null, velPrima: j0 > 1 ? L.r(vCr[j0 - 1], 1) : null, velMax: L.r(vCr[jv], 1), msVelMax: ms(W[jv]), velPalla: L.r(vPalla, 1), pallaSuRacchetta: L.r(vPalla/Math.max(0.1, Math.max(vCr[j0] || 0, vCr[j0 - 1] || 0)), 1) };
    // «frustata in un fotogramma»: spostamento massimo del centro delle corde in un fotogramma (m) tra −150 e +50 ms, e
    // quanto è isolato (rapporto con la media dei due fotogrammi vicini); «stallo»: fotogrammi sotto 4 m/s tra il picco e il colpo
    { let jp = -1, mxv = 0; for (let j = Math.max(1, j0 - 9); j <= Math.min(W.length - 1, j0 + 3); j++) if (vCr[j] > mxv){ mxv = vCr[j]; jp = j; }
      const vic = jp > 1 && jp < W.length - 1 ? (vCr[jp - 1] + vCr[jp + 1])/2 : NaN;
      let stallo = 0; for (let j = jp + 1; j < j0; j++) if (vCr[j] < 4) stallo++;
      const prima = []; for (let j = Math.max(1, j0 - 4); j < j0; j++) prima.push(vCr[j]);
      o.racchetta.frustata = { m: L.r(mxv*dts[Math.max(0, jp)], 2), vel: L.r(mxv, 1), ms: jp >= 0 ? ms(W[jp]) : null, isolata: L.r(mxv/Math.max(0.5, vic), 1), stalloFot: stallo, velMedia4Prima: L.r(L.media(prima), 1), saltoAlColpo: L.r(j0 > 0 ? L.dist(centroR[j0], centroR[j0 - 1]) : NaN, 2), saltoPolsoAlColpo: L.r(j0 > 0 ? L.dist(rel(k, W[j0], S[k][W[j0]].wrA), rel(k, W[j0 - 1], S[k][W[j0 - 1]].wrA)) : NaN, 2) }; }
    // piatto: angolo tra la normale delle corde e la direzione di uscita della palla (0 = piatto verso dove va la palla)
    { const nrm = A0.Rn, u = L.norm(c.vel); o.racchetta.piattoVsUscita = L.r(Math.min(L.tra(nrm, u), 180 - L.tra(nrm, u)), 0);
      const d = L.norm(L.sub(A0.R.punta, A0.R.fondello)); o.racchetta.versoY = L.r(d[1], 2); const dc = canonDir(d, A0); o.racchetta.versoCanon = dc.map(x => L.r(x, 2)); }

    // --- B. giunti
    const gomA = ser(s => L.angolo(s.shA, s.elA, s.wrA)), gomB = ser(s => L.angolo(s.shB, s.elB, s.wrB));
    const ginA = ser(s => 180 - L.angolo(s.hipA, s.knA, s.anA)), ginB = ser(s => 180 - L.angolo(s.hipB, s.knB, s.anB));
    const yawH = L.srotola(ser((s, A) => L.imbardata(canon(s.hipB, A), canon(s.hipA, A)))), yawS = L.srotola(ser((s, A) => L.imbardata(canon(s.shB, A), canon(s.shA, A))));
    const X = yawS.map((x, j) => x - yawH[j]);
    o.giunti = { gomitoMin: L.r(L.min(gomA), 0), gomitoMax: L.r(L.max(gomA), 0), gomitoContatto: L.r(gomA[j0], 0), gomitoLiberoMin: L.r(L.min(gomB), 0), gomitoLiberoMax: L.r(L.max(gomB), 0),
      ginocchioAmax: L.r(L.max(ginA), 0), ginocchioBmax: L.r(L.max(ginB), 0), ginocchioAcontatto: L.r(ginA[j0], 0), ginocchioBcontatto: L.r(ginB[j0], 0),
      giroBustoMax: L.r(L.max(X.map(Math.abs)), 0) };
    if (s0.tre){
      const lung = (p, q, r3) => ser(s => L.dist(s[p], s[q]) + L.dist(s[q], s[r3]));
      const bA = lung('shA', 'elA', 'wrA'), bB = lung('shB', 'elB', 'wrB'), b0 = L.pct(bA, 0.2), b1 = L.pct(bB, 0.2);
      o.giunti.allungoBraccioMax = L.r(L.max(ser((s, A) => A.allungoA)), 3); o.giunti.allungoLiberoMax = L.r(L.max(ser((s, A) => A.allungoB)), 3);
      o.giunti.braccioLungMinMax = [L.r(L.min(bA), 3), L.r(L.max(bA), 3)]; void b0; void b1;
      o.giunti.polsoMax = L.r(L.max(ser((s, A) => A.polsoA)), 0); o.giunti.polsoContatto = L.r(A0.polsoA, 0); o.giunti.polsoLiberoMax = L.r(L.max(ser((s, A) => A.polsoB)), 0);
      // collo: imbardata della testa rispetto alle spalle
      const yawT = ser((s, A) => { const d = canonDir(A.testaAvanti, A); return Math.atan2(d[0], d[2])*L.R2D; });
      o.giunti.colloMax = L.r(L.max(yawT.map((x, j) => Math.abs(L.wrap(x - yawS[j])))), 0);
      // ginocchio che piega all'indietro o di lato: scarto del ginocchio dalla linea anca–caviglia rispetto al verso del piede
      const gin = (hip, kn, an, toe) => ser(s => { const ax = L.sub(s[an], s[hip]), kk = L.sub(s[kn], s[hip]), p = L.sub(kk, L.mul(ax, L.dot(kk, ax)/L.dot(ax, ax))); const t = L.sub(s[toe], s[an]); t[1] = 0; const fuori = L.len(p); return fuori > 0.035 ? L.tra([p[0], 0, p[2]], t) : 0; });
      const gA = gin('hipA', 'knA', 'anA', 'toeA'), gB = gin('hipB', 'knB', 'anB', 'toeB');
      o.giunti.ginocchioVsPiedeMax = [L.r(L.max(gA), 0), L.r(L.max(gB), 0)];
      o.giunti.ginocchioIndietroFot = [gA.filter(x => x > 110).length, gB.filter(x => x > 110).length];
      // busto: inclinazione (bacino → petto rispetto alla verticale) e verso (canonico)
      const incl = ser((s, A) => { const d = canonDir(L.norm(L.sub(s.petto, s.bacino)), A); return { ang: L.tra(d, [0, 1, 0]), z: d[2], x: d[0] }; });
      o.giunti.bustoInclMax = L.r(L.max(incl.map(x => x.ang)), 0); o.giunti.bustoInclContatto = L.r(incl[j0].ang, 0); o.giunti.bustoAvantiContatto = L.r(Math.asin(Math.max(-1, Math.min(1, incl[j0].z)))*L.R2D, 0);
    }

    // --- C. catena cinetica: istante (ms dal colpo) del picco di velocità angolare, nella finestra dello swing in avanti
    { const wj = (X2) => W.map((i, j) => (j > 0 ? Math.abs(X2[j] - X2[j - 1])/dts[j] : NaN));
      const wH = wj(yawH), wS = wj(yawS);
      const wd = f => { const D = ser(f); return W.map((i, j) => (j > 0 ? L.tra(D[j], D[j - 1])/dts[j] : NaN)); };
      const wBr = wd((s, A) => canonDir(L.norm(L.sub(s.elA, s.shA)), A)), wAv = wd((s, A) => canonDir(L.norm(L.sub(s.wrA, s.elA)), A)), wRa = wd((s, A) => canonDir(L.norm(L.sub(A.R.punta, A.R.fondello)), A));
      const ja = Math.max(1, W.indexOf(iAt(-400))), jb = Math.min(W.length, W.indexOf(iAt(150)) + 1);
      const pk = Xs => { const j = L.argmax(Xs, ja, jb); return j < 0 ? null : { v: L.r(Xs[j], 0), ms: ms(W[j]) }; };
      o.catena = { anche: pk(wH), spalle: pk(wS), braccio: pk(wBr), avambraccio: pk(wAv), racchetta: pk(wRa), centroCorde: { v: L.r(vCr[jv], 1), ms: ms(W[jv]) } };
      const ord = ['anche', 'spalle', 'braccio', 'avambraccio', 'racchetta'].map(q => o.catena[q]?.ms ?? 0);
      o.catena.inOrdine = ord.every((x, i) => i === 0 || x >= ord[i - 1] - 17);
      o.catena.tuttoNelloStessoFotogramma = Math.max(...ord) - Math.min(...ord) <= 17;
      // velocità nei 4 fotogrammi intorno al colpo (per vedere se «scatta»)
      o.catena.velCentro = [-100, -67, -33, -17, 0, 17, 33, 67, 100].map(m => { const j = W.indexOf(iAt(m)); return L.r(vCr[j], 1); });
    }

    // --- D. fasi e durate
    { const giro = yawS.map(Math.abs);
      // inizio del giro: primo fotogramma del tratto continuo oltre 20° che arriva fino a 80 ms dal colpo
      let j = W.indexOf(iAt(-80)); while (j > 0 && giro[j] > 20) j--;
      const jx = L.argmax(giro, 0, j0 + 1);
      // swing in avanti: da quando il centro delle corde va verso la rete senza fermarsi fino al colpo
      const zc = centroR.map((p, q) => canon([p[0] + F[W[q]].A[k].pos[0], p[1], p[2] + F[W[q]].A[k].pos[2]], F[W[q]].A[k])[2]);
      let js = j0; while (js > 1 && (zc[js] - zc[js - 1])/dts[js] > 0.4) js--;
      // accompagnamento: fino a quando il centro delle corde scende sotto 1,5 m/s; ritorno: la posa torna «base»
      let je = j0 + 1; while (je < W.length - 1 && vCr[je] > 1.5) je++;
      let jr = j0 + 1; while (jr < W.length - 1 && F[W[jr]].A[k].mv && F[W[jr]].A[k].mv.fase !== 'base' && F[W[jr]].A[k].mv.fase !== 'prepara') jr++;
      o.fasi = { inizioGiro: giro[j0] > 20 || j > 0 ? ms(W[j]) : null, giroMax: L.r(giro[jx], 0), msGiroMax: ms(W[jx]), spalleContatto: L.r(yawS[j0], 0), ancheContatto: L.r(yawH[j0], 0), spalleDopo250: L.r(yawS[W.indexOf(iAt(250))], 0),
        swingAvanti: -ms(W[js]), percorsoSwing: L.r(zc[j0] - zc[js], 2), accompagnamento: ms(W[je]), ritorno: ms(W[jr]), finestraTagliata: ms(a) > -1200 };
      // tempo della clip rispetto al tempo vero (secondi di clip per secondo) nella preparazione e intorno al colpo
      const rate = W.map((i, q) => { const m0 = q > 0 ? F[W[q - 1]].A[k].mv : null, m1 = F[i].A[k].mv; return m0 && m1 && m0.lato === m1.lato ? (m1.t - m0.t)/dts[q] : NaN; });
      const prima = rate.slice(Math.max(0, j0 - 60), j0), intorno = rate.slice(Math.max(0, j0 - 3), j0 + 6);
      o.fasi.tempoClip = { p95Prima: L.r(L.pct(prima, 0.95), 2), maxPrima: L.r(L.max(prima), 1), minIntorno: L.r(L.min(intorno), 2), maxIntorno: L.r(L.max(intorno), 1), saltoAlColpo: L.r((F[f0].A[k].mv?.t ?? NaN) - (F[Math.max(a, f0 - 1)].A[k].mv?.t ?? NaN), 3) };
      o.fasi.clip = F[f0].A[k].mv?.lato; o.fasi.tClipAlColpo = L.r(F[f0].A[k].mv?.t, 3); o.fasi.ampiezza = L.r(F[iAt(-150)].A[k].mv?.amp ?? NaN, 2); o.fasi.corto = F[f0].A[k].mv?.corto;
      // lato giusto: la clip a −300 ms è quella del colpo?
      o.fasi.clipA300 = F[iAt(-300)].A[k].mv?.lato; o.fasi.faseA300 = F[iAt(-300)].A[k].mv?.fase;
    }

    // --- E. scatti: accelerazione dei giunti riferiti all'attore (m/s²), residuo massimo per fotogramma (cm)
    { const gruppi = { corpo: ['bacino', 'petto', 'testa', 'shA', 'shB'], braccia: ['elA', 'elB', 'wrB'], polso: ['wrA'], ginocchia: ['knA', 'knB'] };
      o.scatti = {}; let peggio = { a: 0 };
      for (const [g, nomi] of Object.entries(gruppi)){
        let mx = 0, conta = 0, dove = 0, chi = '';
        for (const nm of nomi){
          const P = ser((s, A, i) => rel(k, i, s[nm]));
          for (let j = 1; j < W.length - 1; j++){ if (!P[j - 1] || !P[j] || !P[j + 1]) continue; const acc = acc3(P[j - 1], P[j], P[j + 1], dts[j], dts[j + 1]); if (acc > mx){ mx = acc; dove = ms(W[j]); chi = nm; } if (acc > SOGLIA[g]) conta++; }
        }
        o.scatti[g] = { max: L.r(mx, 0), ms: dove, chi, oltre: conta };
        if (mx/SOGLIA[g] > peggio.a) peggio = { a: mx/SOGLIA[g], g, ms: dove, chi };
      }
      // centro delle corde fuori dallo swing (|ms| > 120): la racchetta non deve scattare
      let mx = 0, dove = 0, conta = 0;
      for (let j = 1; j < W.length - 1; j++){ const m = ms(W[j]); if (Math.abs(m) <= 120) continue; const acc = acc3(centroR[j - 1], centroR[j], centroR[j + 1], dts[j], dts[j + 1]); if (acc > mx){ mx = acc; dove = m; } if (acc > 1400) conta++; }
      o.scatti.racchettaFuoriSwing = { max: L.r(mx, 0), ms: dove, oltre1400: conta };
      // salto di velocità del centro delle corde tra due fotogrammi vicino al colpo (m/s)
      o.scatti.saltoVelColpo = L.r(Math.max(...[j0 - 1, j0, j0 + 1].filter(j => j > 1 && j < W.length).map(j => Math.abs(vCr[j] - vCr[j - 1]))), 1);
      o.scatti.peggio = { volte: L.r(peggio.a, 1), gruppo: peggio.g, ms: peggio.ms, chi: peggio.chi };
    }

    // --- F. presa: pugno ↔ manico; seconda mano ↔ gola (rovescio a due mani); manico che gira nel pugno
    if (s0.tre){
      const dP = ser((s, A) => L.dist(s.pugnoA, A.R.pugno)), dG = ser((s, A) => L.dist(s.pugnoB, A.R.gola)), dG2 = ser((s, A) => { const d = L.norm(L.sub(A.R.punta, A.R.fondello)), w = L.sub(s.pugnoB, A.R.fondello), al = L.dot(w, d); return { lungo: al/(A.Rs || 1.22), fuori: L.len(L.sub(w, L.mul(d, al))) }; });
      const asse = ser((s, A) => L.tra(A.asseManoA, L.sub(A.R.punta, A.R.fondello)));
      const ja = W.indexOf(iAt(-500)), jb = W.indexOf(iAt(250)) + 1;
      o.presa = { pugnoManicoMax: L.r(L.max(dP), 3), manicoNelPugnoGiroMax: L.r(L.max(asse), 0), manicoNelPugnoGiroContatto: L.r(asse[j0], 0), msGiroMax: ms(W[L.argmax(asse)]) };
      if (o.kind === 'backhand' || o.kind === 'volleyB'){ const seg = dG2.slice(Math.max(0, ja), jb); o.presa.secondaManoFuoriMax = L.r(L.max(seg.map(x => x.fuori)), 3); o.presa.secondaManoFuoriContatto = L.r(dG2[j0].fuori, 3); o.presa.secondaManoLungoContatto = L.r(dG2[j0].lungo, 3); o.presa.secondaManoGolaContatto = L.r(dG[j0], 3); o.presa.freeWContatto = L.r(A0.mv?.freeW ?? NaN, 2); o.presa.freeWmin = L.r(L.min(ser((s, A) => A.mv?.freeW ?? NaN).slice(Math.max(0, ja), jb)), 2); }
    }

    // --- G. sguardo: angolo tra dove guarda la testa e la palla mentre la palla arriva (−600..0 ms)
    { const ang = []; for (const i of W){ const m = ms(i); if (m < -600 || m > 0) continue; const s = S[k][i], A = F[i].A[k]; if (!A.testaAvanti || !s.testa) continue; const d = L.sub(F[i].palla, s.testa), t = A.testaAvanti; ang.push({ or: Math.abs(L.wrap((Math.atan2(d[0], d[2]) - Math.atan2(t[0], t[2]))*L.R2D)), tot: L.tra(d, t) }); }
      o.sguardo = ang.length ? { orizzMed: L.r(L.med(ang.map(x => x.or)), 0), orizzMax: L.r(L.max(ang.map(x => x.or)), 0), totMed: L.r(L.med(ang.map(x => x.tot)), 0), contatto: L.r(ang[ang.length - 1].tot, 0) } : null; }

    // --- H. piedi: scivolamento del piede a terra, appoggio al colpo, peso
    { let sc = 0, vmax = 0, nn = 0;
      for (const [q, ix] of [['anA', 0], ['anB', 1]]){
        for (let j = 1; j < W.length; j++){ const m = ms(W[j]); if (m < -350 || m > 250) continue; const p0 = S[k][W[j - 1]][q], p1 = S[k][W[j]][q]; if (!p0 || !p1) continue; const lim = quotaPiede[k][ix] + 0.015; if (p0[1] > lim || p1[1] > lim) continue; const d = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]); sc += d; vmax = Math.max(vmax, d/dts[j]); nn++; }
      }
      const aA = canon(s0.anA, A0), aB = canon(s0.anB, A0), bc = canon(s0.bacino, A0);
      const j5 = W.indexOf(iAt(-500)), s5 = S[k][W[j5]], A5 = F[W[j5]].A[k], b5 = canon(s5.bacino, A5), a5 = canon(s5.anA, A5), c5 = canon(s5.anB, A5);
      o.piedi = { scivolamento: L.r(sc, 3), velMaxPiedeATerra: L.r(vmax, 2), fotATerra: nn, angoloAppoggio: L.r(Math.atan2(aB[2] - aA[2], aB[0] - aA[0])*L.R2D, 0), distanza: L.r(Math.hypot(aB[0] - aA[0], aB[2] - aA[2]), 2),
        pesoAvanti: L.r((bc[2] - (aA[2] + aB[2])/2) - (b5[2] - (a5[2] + c5[2])/2), 2), bacinoGiuMax: L.r(L.max(ser(s => s.bacino[1])) - L.min(ser(s => s.bacino[1])), 2), inCorsa: c.velAttore > 1.2 };
    }

    // --- I. servizio
    if (o.serve){
      // lancio: dall'inizio di SERVE_TOSS (la palla lascia la mano) al colpo
      let jt = j0 - 1; while (jt > 0 && F[W[jt]].ph === 'SERVE_TOSS') jt--;
      const tLancio = F[W[Math.min(W.length - 1, jt + 1)]].t;
      const sopra = ser((s, A) => A.R.punta[1] - s.shA[1]);
      const jd = L.argmin(sopra, Math.max(0, jt), j0 + 1);
      const sd = S[k][W[jd]], Ad = F[W[jd]].A[k];
      const dietro = canon(Ad.R.punta, Ad)[2] - canon(sd.petto, Ad)[2];
      const manoB = ser(s => s.wrB[1]);
      const pallaSu = L.max(W.slice(Math.max(0, jt), j0 + 1).map(i => F[i].palla[1]));
      o.servizio = { lancioAlColpo: L.r(c.t - tLancio, 2), colmoPalla: L.r(pallaSu, 2), quotaColpo: L.r(c.p[1], 2), quotaSuStatura: L.r(c.p[1]/statura[k], 2), salto: L.r(A0.salto, 2),
        cadutaRacchetta: { ms: ms(W[jd]), puntaSottoSpalla: L.r(-sopra[jd], 2), dietroIlPetto: L.r(-dietro, 2), versoY: L.r(L.norm(L.sub(Ad.R.punta, Ad.R.fondello))[1], 2) },
        gomitoContatto: L.r(gomA[j0], 0), spallaContatto: L.r(s0.shA[1], 2), polsoContatto: L.r(s0.wrA[1], 2), centroCordeContatto: L.r(A0.R.centro[1], 2), braccioRacchettaVsVerticale: L.r(L.tra(L.sub(A0.R.centro, s0.shA), [0, 1, 0]), 0),
        ginocchiaTrofeo: [L.r(L.max(ginA.slice(Math.max(0, jt), j0)), 0), L.r(L.max(ginB.slice(Math.max(0, jt), j0)), 0)], manoLancioMax: L.r(L.max(manoB.slice(Math.max(0, jt - 20), j0)), 2),
        spalleAttesa: L.r(yawS[Math.max(0, jt - 5)], 0), ancheAttesa: L.r(yawH[Math.max(0, jt - 5)], 0), fotogrammiLancio: j0 - jt };
      // velocità della clip nel lancio
      const rate = W.slice(Math.max(1, jt + 1), j0).map(i => { const m0 = F[i - 1].A[k].mv, m1 = F[i].A[k].mv; return m0 && m1 ? (m1.t - m0.t)/F[i].dt : NaN; });
      o.servizio.tempoClipLancio = { med: L.r(L.med(rate), 2), p95: L.r(L.pct(rate, 0.95), 2), max: L.r(L.max(rate), 1) };
    }
    out.colpi.push(o);
  }

  // --- attesa (tra un colpo e l'altro, posa «base» da fermi): seconda mano alla gola, racchetta davanti, mai fermi
  for (const k of [0, 1]){
    const gola = [], fuori = [], quotaTesta = [], fermi = []; let fot = 0;
    for (let i = 1; i < n; i++){ const A = F[i].A[k], s = S[k][i]; if (!s || !A.mv || A.mv.fase !== 'base' || A.reazione || F[i].ph !== 'RALLY') continue; fot++;
      if (s.tre && s.pugnoB && A.R){ gola.push(L.dist(s.pugnoB, A.R.gola)); const d = L.norm(L.sub(A.R.punta, A.R.fondello)), w = L.sub(s.pugnoB, A.R.fondello), al = L.dot(w, d); fuori.push(L.len(L.sub(w, L.mul(d, al)))); }
    }
    out.attese.push({ chi: k ? 'CPU' : 'giocatore', fotogrammi: fot, secondaManoGolaMed: L.r(L.med(gola), 3), secondaManoGolaP95: L.r(L.pct(gola, 0.95), 3), secondaManoFuoriAsseMed: L.r(L.med(fuori), 3), secondaManoFuoriAsseP95: L.r(L.pct(fuori, 0.95), 3) });
  }
  // --- globali: scatti al secondo su tutta la partita, piede a terra / velocità del corpo
  for (const k of [0, 1]){
    let scatti = 0, tot = 0, slide = [], fermo = 0;
    const nomi = { corpo: ['bacino', 'petto', 'testa'], braccia: ['elA', 'elB', 'wrB'], polso: ['wrA'], ginocchia: ['knA', 'knB'] };
    for (let i = 1; i < n - 1; i++){
      if (salto(k, i) || salto(k, i + 1) || !S[k][i - 1] || !S[k][i] || !S[k][i + 1] || F[i].A[k].reazione) continue; tot += F[i].dt;
      let s = false;
      for (const [g, N] of Object.entries(nomi)) for (const nm of N){ const p0 = rel(k, i - 1, S[k][i - 1][nm]), p1 = rel(k, i, S[k][i][nm]), p2 = rel(k, i + 1, S[k][i + 1][nm]); if (p0 && p1 && p2 && acc3(p0, p1, p2, F[i].dt, F[i + 1].dt) > SOGLIA[g]) s = true; }
      if (s) scatti++;
      const A = F[i].A[k], A1 = F[i - 1].A[k], vb = Math.hypot(A.pos[0] - A1.pos[0], A.pos[2] - A1.pos[2])/F[i].dt;
      if (vb > 1.5) for (const [q, ix] of [['anA', 0], ['anB', 1]]){ const p0 = S[k][i - 1][q], p1 = S[k][i][q]; if (!p0 || !p1) continue; const lim = quotaPiede[k][ix] + 0.015; if (p0[1] > lim || p1[1] > lim) continue; slide.push(Math.hypot(p1[0] - p0[0], p1[2] - p0[2])/F[i].dt/vb); }
    }
    out.globali[k ? 'CPU' : 'giocatore'] = { secondi: L.r(tot, 1), scattiAlSecondo: L.r(scatti/Math.max(1, tot), 2), piedeATerraSuVelCorpoMed: L.r(L.med(slide), 2), piedeATerraSuVelCorpoP90: L.r(L.pct(slide, 0.9), 2) };
  }
  return out;
}

const s3 = (cs, f) => { const v = cs.map(f).filter(x => x != null && Number.isFinite(x)); return v.length ? `${L.r(L.med(v), 2)} (max ${L.r(L.max(v), 2)})` : ''; };
// riassunto per gruppo (mediana, e peggiore dove serve)
export function riassumi(colpi){
  const g = {}; for (const c of colpi){ const key = `${c.chi} · ${c.gruppo}`; (g[key] ||= []).push(c); }
  const righe = [];
  for (const [key, cs] of Object.entries(g).sort()){
    const m = f => L.r(L.med(cs.map(f).filter(x => x != null && Number.isFinite(x))), 2), mx = f => L.r(L.max(cs.map(f).filter(x => x != null && Number.isFinite(x))), 2), mn = f => L.r(L.min(cs.map(f).filter(x => x != null && Number.isFinite(x))), 2);
    const q = f => cs.filter(f).length;
    righe.push({ gruppo: key, n: cs.length,
      errCentro: `${m(c => c.contatto.errCentro)} (max ${mx(c => c.contatto.errCentro)})`, quota: `${m(c => c.contatto.quota)} [${mn(c => c.contatto.quota)}–${mx(c => c.contatto.quota)}]`, quotaSuStat: m(c => c.contatto.quotaSuStatura), avantiBacino: `${m(c => c.contatto.avantiDalBacino)} [${mn(c => c.contatto.avantiDalBacino)}–${mx(c => c.contatto.avantiDalBacino)}]`, lato: m(c => c.contatto.latoDalBacino),
      vRacc: `${m(c => c.racchetta.velContatto)} (max ${m(c => c.racchetta.velMax)} a ${m(c => c.racchetta.msVelMax)} ms)`, vPalla: m(c => c.racchetta.velPalla), 'palla/racc': m(c => c.racchetta.pallaSuRacchetta), piatto: m(c => c.racchetta.piattoVsUscita),
      saltoPalla: `${m(c => c.contatto.saltoPalla)} (max ${mx(c => c.contatto.saltoPalla)})`, saltoRacc: `${m(c => c.racchetta.frustata.saltoAlColpo)} (max ${mx(c => c.racchetta.frustata.saltoAlColpo)})`, saltoPolso: m(c => c.racchetta.frustata.saltoPolsoAlColpo), v4prima: m(c => c.racchetta.frustata.velMedia4Prima), frustata: `${m(c => c.racchetta.frustata.m)} m a ${m(c => c.racchetta.frustata.ms)} ms ×${m(c => c.racchetta.frustata.isolata)}`, stallo: `${q(c => c.racchetta.frustata.stalloFot >= 2)}/${cs.length}`,
      polso: s3(cs, c => c.giunti.polsoMax), giroManico: s3(cs, c => c.presa?.manicoNelPugnoGiroContatto), allungo: s3(cs, c => c.giunti.allungoBraccioMax), ginIndietro: `${q(c => (c.giunti.ginocchioIndietroFot?.[0] || 0) + (c.giunti.ginocchioIndietroFot?.[1] || 0) > 0)}/${cs.length}`, collo: s3(cs, c => c.giunti.colloMax), busto: s3(cs, c => c.giunti.bustoInclMax), mano2: s3(cs, c => c.presa?.secondaManoFuoriMax), pugno: s3(cs, c => c.presa?.pugnoManicoMax),
      gomito: `${m(c => c.giunti.gomitoContatto)} [${mn(c => c.giunti.gomitoMin)}–${mx(c => c.giunti.gomitoMax)}]`, X: mx(c => c.giunti.giroBustoMax),
      inizioGiro: m(c => c.fasi.inizioGiro), giroMax: `${m(c => c.fasi.giroMax)} a ${m(c => c.fasi.msGiroMax)}`, spalleC: m(c => c.fasi.spalleContatto), swing: `${m(c => c.fasi.swingAvanti)} ms / ${m(c => c.fasi.percorsoSwing)} m`, accomp: m(c => c.fasi.accompagnamento), ritorno: m(c => c.fasi.ritorno),
      catenaOk: `${q(c => c.catena.inOrdine)}/${cs.length}`, stessoFot: `${q(c => c.catena.tuttoNelloStessoFotogramma)}/${cs.length}`,
      scattoPeggio: `${m(c => c.scatti.peggio.volte)}× (max ${mx(c => c.scatti.peggio.volte)}×)`, piedeScivola: `${m(c => c.piedi.scivolamento)} (max ${mx(c => c.piedi.scivolamento)})`, appoggio: m(c => c.piedi.angoloAppoggio), peso: m(c => c.piedi.pesoAvanti), inCorsa: `${q(c => c.piedi.inCorsa)}/${cs.length}`, sguardo: m(c => c.sguardo?.totMed) });
  }
  return righe;
}
