// Audit movenze · 1) LE CLIP DA SOLE (natpf_movenze_dati.js): biomeccanica della fonte, senza motore.
//   cd natpf-tennis && node --import ./test/register.mjs docs/audit-lancio/strumenti/movimentoenze/clip.mjs [--json out.json]
// Per ogni clip (dritto, rovescio, servizio) campiona a 240 Hz al tempo della clip e misura: durate delle fasi, giro di
// anche e spalle, catena cinetica (istante del picco di velocità angolare di anche, spalle, braccio, avambraccio,
// racchetta), gomito/ginocchia (angoli, ginocchio che piega all'indietro), ossa di lunghezza costante, velocità del polso
// e della testa della racchetta, quota del polso all'impatto, caduta della racchetta nel servizio, mani sul manico.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import * as L from './lib.mjs';
const REPO = process.env.NATPF_REPO || new URL('../../../../natpf-tennis', import.meta.url).pathname;
const imp = f => import(pathToFileURL(path.join(REPO, f)).href);
const MV = await imp('src/natpf/natpf_movenze.js');
const { G, NG, clips, campionaClip, racchettaClip } = MV;
const HZ = 240, DT = 1/HZ;
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const RACC = (0.545 - 0.1)*1.22;   // pugno → centro delle corde (m), racchetta del gioco a scala 1,22

export function serieClip(c){
  const n = Math.floor(c.dur*HZ) + 1, buf = new Float32Array(NG*3), S = { t: [], J: [], dir: [], face: [] };
  for (let i = 0; i < n; i++){
    const t = i*DT; campionaClip(c, t, buf);
    const J = []; for (let g = 0; g < NG; g++) J.push([buf[g*3], buf[g*3 + 1], buf[g*3 + 2]]);
    const d = [0, 0, 0], f = [0, 0, 0]; racchettaClip(c, t, d, f);
    S.t.push(t); S.J.push(J); S.dir.push([...d]); S.face.push(L.norm(f));
  }
  return S;
}
export function misuraClip(nome, c){
  const S = serieClip(c), n = S.t.length, F = c.fasi, ic = Math.round(F.contatto*HZ), at = t => Math.max(0, Math.min(n - 1, Math.round(t*HZ)));
  const due = c.presa2 || c.dueMani, serv = nome === 'servizio';
  // braccio che guida: destro (dritto, servizio), nel rovescio a due mani la clip guida la destra (in fondo al manico)
  const sh = G.rsh, el = G.rel, wr = G.rwr;
  const col = f => S.J.map(f);
  const anche = L.srotola(col(J => L.imbardata(J[G.lhip], J[G.rhip]))), spalle = L.srotola(col(J => L.imbardata(J[G.lsh], J[G.rsh])));
  const xf = anche.map((a, i) => spalle[i] - a);
  const vAnche = L.der(anche, DT).map(Math.abs), vSpalle = L.der(spalle, DT).map(Math.abs);
  const vBraccio = L.velAng(col(J => L.norm(L.sub(J[el], J[sh]))), DT), vAvamb = L.velAng(col(J => L.norm(L.sub(J[wr], J[el]))), DT), vRacc = L.velAng(S.dir, DT);
  const polso = col(J => J[wr]), vPolso = L.velocita(polso, DT);
  const testa = S.J.map((J, i) => L.add(J[wr], L.mul(S.dir[i], RACC))), vTesta = L.velocita(testa, DT);
  const gomito = col(J => L.angolo(J[sh], J[el], J[wr])), gomitoS = col(J => L.angolo(J[G.lsh], J[G.lel], J[G.lwr]));
  const ginD = col(J => 180 - L.angolo(J[G.rhip], J[G.rkn], J[G.rank])), ginS = col(J => 180 - L.angolo(J[G.lhip], J[G.lkn], J[G.lank]));
  // ginocchio che piega all'indietro: scarto del ginocchio dalla linea anca–caviglia, proiettato sull'avanti del bacino
  const dietro = (hip, kn, ank) => col(J => { const a = L.sub(J[ank], J[hip]), k = L.sub(J[kn], J[hip]), p = L.sub(k, L.mul(a, L.dot(k, a)/L.dot(a, a))); const lr = L.norm(L.sub(J[G.lhip], J[G.rhip])), fw = L.norm(L.cross(lr, [0, 1, 0])); return { fuori: L.len(p), avanti: -L.dot(p, fw) }; });
  // (lr × su: con +x la sinistra e +z la rete, sinistra × su = (1,0,0)×(0,1,0) = (0,0,1)... avanti = +z)
  const kD = dietro(G.rhip, G.rkn, G.rank), kS = dietro(G.lhip, G.lkn, G.lank);
  const fw0 = L.cross(L.norm(L.sub(S.J[0][G.lhip], S.J[0][G.rhip])), [0, 1, 0]);
  const segno = fw0[2] > 0 ? 1 : -1;   // l'«avanti» calcolato deve puntare a +z nell'attesa
  const kDietro = [kD, kS].map(K => K.filter(x => x.fuori > 0.04 && segno*(-x.avanti) < -0.03).length/n);
  // lunghezze delle ossa
  const ossa = { braccioD: [G.rsh, G.rel], avambD: [G.rel, G.rwr], braccioS: [G.lsh, G.lel], avambS: [G.lel, G.lwr], cosciaD: [G.rhip, G.rkn], stincoD: [G.rkn, G.rank], cosciaS: [G.lhip, G.lkn], stincoS: [G.lkn, G.lank], spalle: [G.lsh, G.rsh], anche: [G.lhip, G.rhip], busto: [G.pelvis, G.chest] };
  const lung = {};
  for (const [k, [a, b]] of Object.entries(ossa)){ const d = col(J => L.dist(J[a], J[b])); lung[k] = { med: L.r(L.med(d), 3), min: L.r(L.min(d), 3), max: L.r(L.max(d), 3), varPct: L.r(100*(L.max(d) - L.min(d))/L.med(d), 1) }; }
  // statura del riferimento (caviglia → testa nell'attesa + 0,09 di caviglia + 0,10 di calotta)
  const J0 = S.J[at(F.pronto)], statura = J0[G.head][1] + 0.10;
  // finestre
  const w0 = at(serv ? F.trofeo : F.carica), w1 = at(F.contatto + 0.15);
  const pk = X => { const i = L.argmax(X, w0, w1); return { v: L.r(X[i], 0), ms: Math.round((S.t[i] - F.contatto)*1000) }; };
  const catena = { anche: pk(vAnche), spalle: pk(vSpalle), braccio: pk(vBraccio), avambraccio: pk(vAvamb), racchetta: pk(vRacc), polsoLin: (() => { const i = L.argmax(vPolso, w0, w1); return { v: L.r(vPolso[i], 1), ms: Math.round((S.t[i] - F.contatto)*1000) }; })(), testaLin: (() => { const i = L.argmax(vTesta, w0, w1); return { v: L.r(vTesta[i], 1), ms: Math.round((S.t[i] - F.contatto)*1000) }; })() };
  const ordine = ['anche', 'spalle', 'braccio', 'avambraccio', 'racchetta'].map(k => catena[k].ms);
  const inOrdine = ordine.every((x, i) => i === 0 || x >= ordine[i - 1] - 8);
  const Jc = S.J[ic], bac = Jc[G.pelvis];
  const out = {
    clip: nome, fonte: c.fonte, fps: c.fps, fotogrammi: c.n, durata: L.r(c.dur), statura: L.r(statura), gamba: c.gamba, braccio: c.braccio,
    fasi: F,
    durate: serv ? { 'attesa→lancio': L.r(F.lancio - F.pronto), 'lancio→trofeo': L.r(F.trofeo - F.lancio), 'trofeo→spinta': L.r(F.spinta - F.trofeo), 'spinta→impatto': L.r(F.contatto - F.spinta), 'lancio→impatto': L.r(F.contatto - F.lancio), 'impatto→chiusura': L.r(F.chiusura - F.contatto), 'chiusura→fine': L.r(F.fine - F.chiusura) }
      : { 'giro→carica (preparazione)': L.r(F.carica - F.giro), 'carica→avanti (ricciolo)': L.r(F.avanti - F.carica), 'avanti→impatto (swing)': L.r(F.contatto - F.avanti), 'giro→impatto': L.r(F.contatto - F.giro), 'impatto→chiusura': L.r(F.chiusura - F.contatto), 'chiusura→fine': L.r(F.fine - F.chiusura) },
    giro: { ancheMin: L.r(L.min(anche), 0), ancheMax: L.r(L.max(anche), 0), spalleMin: L.r(L.min(spalle), 0), spalleMax: L.r(L.max(spalle), 0), xMin: L.r(L.min(xf), 0), xMax: L.r(L.max(xf), 0), ancheImpatto: L.r(anche[ic], 0), spalleImpatto: L.r(spalle[ic], 0) },
    catena, catenaInOrdine: inOrdine,
    gomito: { min: L.r(L.min(gomito), 0), max: L.r(L.max(gomito), 0), impatto: L.r(gomito[ic], 0), sinMin: L.r(L.min(gomitoS), 0), sinMax: L.r(L.max(gomitoS), 0) },
    ginocchia: { dMax: L.r(L.max(ginD), 0), sMax: L.r(L.max(ginS), 0), dImpatto: L.r(ginD[ic], 0), sImpatto: L.r(ginS[ic], 0), quotaTempoGinocchioIndietro: kDietro.map(x => L.r(x, 3)) },
    polsoImpatto: { quota: L.r(Jc[wr][1]), avanti: L.r(Jc[wr][2] - bac[2]), lato: L.r(Jc[wr][0] - bac[0]), quotaSuStatura: L.r(Jc[wr][1]/statura) },
    testaRacchettaImpatto: { quota: L.r(testa[ic][1]), avanti: L.r(testa[ic][2] - bac[2]), quotaSuStatura: L.r(testa[ic][1]/statura), vel: L.r(vTesta[ic], 1) },
    polsoVelMax: L.r(L.max(vPolso), 1), testaVelMax: L.r(L.max(vTesta), 1),
    polsoDietroMax: L.r(L.min(col(J => J[wr][2] - J[G.pelvis][2])), 2),
    bacino: { quotaMin: L.r(L.min(col(J => J[G.pelvis][1]))), quotaMax: L.r(L.max(col(J => J[G.pelvis][1]))), avantiTraCaricaEImpatto: L.r(Jc[G.pelvis][2] - S.J[at(serv ? F.trofeo : F.carica)][G.pelvis][2]) },
    ossa: lung,
  };
  if (serv){
    // caduta della racchetta: punto più basso della testa della racchetta tra trofeo e impatto, rispetto alla spalla destra
    const a = at(F.trofeo), b = ic, i = L.argmin(testa.map((p, k) => p[1] - S.J[k][G.rsh][1]), a, b);
    out.caduta = { ms: Math.round((S.t[i] - F.contatto)*1000), testaSottoSpalla: L.r(S.J[i][G.rsh][1] - testa[i][1]), versoY: L.r(S.dir[i][1]), dietroLaSchiena: L.r(S.J[i][G.chest][2] - testa[i][2]) };
    out.trofeo = { ginocchioDmax: L.r(L.max(ginD.slice(at(F.lancio), ic)), 0), ginocchioSmax: L.r(L.max(ginS.slice(at(F.lancio), ic)), 0), polsoLancioMax: L.r(L.max(col(J => J[G.lwr][1]))), gomitoImpatto: L.r(gomito[ic], 0) };
    out.estensione = { polso: L.r(Jc[wr][1]), spalla: L.r(Jc[G.rsh][1]), testaRacchetta: L.r(testa[ic][1]), suStatura: L.r(testa[ic][1]/statura), nota: 'senza il salto (lo aggiunge natpf_contatto_visivo.saltoServizio: 0,32 m)' };
  }
  if (due){ const d = col(J => L.dist(J[G.lwr], J[G.rwr])); out.dueMani = { distPolsiMed: L.r(L.med(d), 3), distPolsiMax: L.r(L.max(d), 3), distPolsiImpatto: L.r(d[ic], 3) }; }
  // piedi in appoggio: scivolamento nei tratti segnati
  if (c.appoggi){
    let sc = 0, nn = 0;
    for (const [bit, a] of [[1, G.lank], [2, G.rank]]) for (let f = 1; f < c.n; f++) if ((+c.appoggi[f] & bit) && (+c.appoggi[f - 1] & bit)){ const p0 = [c.J[(f - 1)*NG*3 + a*3], c.J[(f - 1)*NG*3 + a*3 + 2]], p1 = [c.J[f*NG*3 + a*3], c.J[f*NG*3 + a*3 + 2]]; sc = Math.max(sc, Math.hypot(p1[0] - p0[0], p1[1] - p0[1])); nn++; }
    out.piedi = { scivolamentoMaxPerFotogramma: L.r(sc, 4), fotogrammiInAppoggio: nn };
  }
  // serie a 9 istanti per la tabella
  const ms = serv ? [-1000, -700, -500, -330, -200, -100, 0, 100, 250, 400] : [-1200, -800, -500, -250, -100, -50, 0, 50, 100, 250, 500];
  out.tabella = ms.map(m => { const i = at(F.contatto + m/1000); return { ms: m, anche: L.r(anche[i], 0), spalle: L.r(spalle[i], 0), X: L.r(xf[i], 0), gomito: L.r(gomito[i], 0), ginD: L.r(ginD[i], 0), ginS: L.r(ginS[i], 0), bacinoY: L.r(S.J[i][G.pelvis][1]), polsoY: L.r(polso[i][1]), polsoZ: L.r(polso[i][2] - S.J[i][G.pelvis][2]), vPolso: L.r(vPolso[i], 1), vTesta: L.r(vTesta[i], 1), wRacc: L.r(vRacc[i], 0) }; });
  return out;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href){
  const C = clips(), out = {};
  for (const k of ['dritto', 'rovescio', 'servizio']) out[k] = misuraClip(k, C[k]);
  for (const k of Object.keys(out)){
    const o = out[k];
    console.log(`\n=== ${k} (fonte ${o.fonte}, ${o.fotogrammi} fotogrammi a ${o.fps} fps, ${o.durata} s, statura ≈ ${o.statura} m)`);
    console.log('durate (s di clip):', JSON.stringify(o.durate));
    console.log('giro (°):', JSON.stringify(o.giro));
    console.log('catena (picco °/s o m/s, ms dall\'impatto):', JSON.stringify(o.catena), 'in ordine:', o.catenaInOrdine);
    console.log('gomito (°, 180 = teso):', JSON.stringify(o.gomito), ' ginocchia (° di piega):', JSON.stringify(o.ginocchia));
    console.log('polso all\'impatto:', JSON.stringify(o.polsoImpatto), ' testa racchetta:', JSON.stringify(o.testaRacchettaImpatto));
    console.log('polso vel max', o.polsoVelMax, 'm/s · testa racchetta vel max', o.testaVelMax, 'm/s · polso più indietro', o.polsoDietroMax, 'm · bacino', JSON.stringify(o.bacino));
    if (o.caduta) console.log('servizio:', JSON.stringify({ caduta: o.caduta, trofeo: o.trofeo, estensione: o.estensione }));
    if (o.dueMani) console.log('due mani:', JSON.stringify(o.dueMani));
    console.log('piedi:', JSON.stringify(o.piedi));
    console.log('ossa (variazione %):', Object.entries(o.ossa).map(([n, v]) => `${n} ${v.med} (${v.varPct}%)`).join(', '));
    console.log(L.tabella(o.tabella, Object.keys(o.tabella[0])));
  }
  const f = arg('--json'); if (f) fs.writeFileSync(f, JSON.stringify(out, null, 1));
}
