// B81 · I tre campi nuovi di Tennis Simulator (docs/b81/campi.md, richiesta dell'utente del 24/11/2026): erba in un club
// all'inglese, terra rossa in un circolo mediterraneo, cemento in uno stadio in città di sera. Sono TEMI del costruttore
// comune dei campi all'aperto (natpf_campo_aperto.js, costruisciAllAperto): campo, righe, rete, muro, telo di fondo,
// tabellone, arbitro, panchine, raccattapalle, tribune e pubblico sono gli stessi pezzi del turchese, con i colori del
// campo; qui ci sono i colori, il cielo, l'orizzonte, la superficie e quello che sta intorno (il decoro).
// REGOLA: SOLO L'ASPETTO. Misure, fisica, rimbalzi, velocità, CPU e telecamere sono le stesse su ogni campo: questo file
// costruisce solo oggetti della scena e non legge né scrive niente del gioco (prova: natpf-campi-b81.test.mjs, stesso
// scambio con lo stesso esito su ogni campo). Nessun luogo, torneo o marchio vero: posti qualunque, il nome del gioco sui
// cartelloni (natpf_arena_generica.js). Tutto nel codice: geometrie semplici fuse, istanze, tele piccole; nessun file.
// Dietro le righe di fondo lo sfondo resta scuro e senza scritte chiare (palla in prima persona), come nel B80.
import * as THREE from 'three';
import { COLORI_APERTO, MISURE_APERTO, TELE_APERTO, alberoGeometria, mucchio, ombrellone, ombreFinte } from './natpf_campo_aperto.js';
import { PALETTE_CAMPI } from './natpf_campi.js';

const hex = s => parseInt(String(s).replace('#', ''), 16);
// tetto a due falde: prisma con la sezione a triangolo (largo, alto) lungo z, base a y 0
function prisma(largo, alto, lungo){
  const f = new THREE.Shape(); f.moveTo(-largo/2, 0); f.lineTo(largo/2, 0); f.lineTo(0, alto); f.closePath();
  return new THREE.ExtrudeGeometry(f, { depth: lungo, bevelEnabled: false }).translate(0, 0, -lungo/2);
}
// caso fisso per i disegni delle tele (grana dell'erba, della terra, finestre): la stessa tela a ogni avvio, senza toccare
// il caso del pubblico e delle piante
const semeTela = (s = 81) => () => ((s = (s*16807) % 2147483647) / 2147483647);

/* ---------- tele comuni ---------- */
// cielo dallo zenit all'orizzonte (metà alta della tela), nuvole [u, gradi, k] con i loro due colori (pancia, corpo)
function cielo(stops, nuvole = [], colori = ['#cfe6fa', '#ffffff'], extra = null){
  return (x, W, H) => {
    const g = x.createLinearGradient(0, 0, 0, H/2);
    for (const [gradi, colore] of stops) g.addColorStop(1 - gradi/90, colore);
    x.fillStyle = g; x.fillRect(0, 0, W, H/2);
    x.fillStyle = stops[stops.length - 1][1]; x.fillRect(0, H/2, W, H/2);
    extra?.(x, W, H);
    for (const [u, gradi, k] of nuvole) batuffolo(x, u*W, (1 - gradi/90)*H/2, k*H*.026, 1/Math.cos(gradi*Math.PI/180), colori);
  };
}
function batuffolo(x, cx, cy, r, larga, [sotto, sopra]){
  const pezzi = [[-1.5, .12, .8], [-.7, -.35, 1.05], [.25, -.6, 1.25], [1.1, -.25, 1], [1.75, .15, .7], [0, .1, 1.3]];
  for (const [colore, giu] of [[sotto, .22], [sopra, 0]]){
    x.fillStyle = colore;
    for (const [dx, dy, k] of pezzi){ x.beginPath(); x.ellipse(cx + dx*r*larga, cy + (dy + giu)*r, k*r*larga, k*r*.82, 0, 0, Math.PI*2); x.fill(); }
  }
}
// disco del sole (o della luna) con l'alone
const astro = (centro, alone) => (x, W) => {
  const g = x.createRadialGradient(W/2, W/2, 0, W/2, W/2, W/2);
  g.addColorStop(0, centro); g.addColorStop(.18, centro); g.addColorStop(.26, alone); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, W);
};
// fasce a due colori (prato lontano, asfalto)
const fasce = (a, b) => (x, W, H) => { x.fillStyle = a; x.fillRect(0, 0, W, H); x.fillStyle = b; x.fillRect(0, 0, W/2, H); };
// filare di piante lontane in due file (chiome tonde o piatte), la tela si ripete senza salti
function filare(file, { piatte = false } = {}){
  return (x, W, H) => {
    x.clearRect(0, 0, W, H);
    for (const [colore, base, alt, n, fase] of file){
      x.fillStyle = colore; x.fillRect(0, H*base, W, H*(1 - base));
      for (let i = 0; i <= n; i++){
        const cx = (i + fase)/n*W, r = H*alt*(.75 + .25*Math.sin(i*2.4 + fase*9));
        for (const dx of [0, -W, W]){
          if (piatte && i % 2){ x.fillRect(cx + dx - 1.5, H*base - r*1.4, 3, r*1.4); x.beginPath(); x.ellipse(cx + dx, H*base - r*1.5, W/n*.9, r*.45, 0, 0, Math.PI*2); x.fill(); }
          else { x.beginPath(); x.ellipse(cx + dx, H*base, W/n*.62, r, 0, 0, Math.PI*2); x.fill(); }
        }
      }
    }
  };
}
// coordinate della superficie (tela su campo e fuori campo: 24,6 × 42,2 m, in alto il fondo a z −21,1)
const SUP = Object.freeze({ w: 2*MISURE_APERTO.muro.x + .2, d: 2*MISURE_APERTO.muro.z + .2 });
const suTela = (W, H) => ({ u: x => (x + SUP.w/2)/SUP.w*W, v: z => (z + SUP.d/2)/SUP.d*H, m: H/SUP.d });

/* ---------- ERBA · club all'inglese ---------- */
const PE = PALETTE_CAMPI.erba;
export const COLORI_ERBA = Object.freeze({
  ...COLORI_APERTO,
  campo: hex(PE.campo), fuori: hex(PE.fuori), righe: hex(PE.righe), telo: hex(PE.telo),
  muro: 0x1d4a2c, cima: 0xf3efe2, piazza: 0x4f9443, gradino: 0xf1ede2, passatoia: 0x2a6a3a, bianco: 0xf6f3e8, pomello: 0x2a6a3a, fioriera: 0xe9e3d2,
  verde: 0x24603a, verdeScuro: 0x173d27, tetto: 0x7c3a2c, legno: 0xf1ede2, crema: 0xf3efe2,
});
// erba a strisce di taglio (traverse, come le bande del campo), grana, usura chiara dietro le righe di fondo
export function disegnaErba(x, W, H){
  const { u, v, m } = suTela(W, H), r = semeTela(24), banda = 23.77/8;
  x.fillStyle = PE.campo; x.fillRect(0, 0, W, H);
  x.fillStyle = PE.strisce;
  for (let k = -8; k < 8; k++) if (k % 2 === 0){ const z0 = -11.885 + k*banda; x.fillRect(0, v(z0), W, banda*m + .5); }
  // grana: trattini chiari e scuri
  for (let i = 0; i < 2600; i++){ x.fillStyle = r() < .5 ? 'rgba(20,60,20,.16)' : 'rgba(120,170,90,.12)'; x.fillRect(r()*W, r()*H, 1, 2 + r()*2); }
  // usura: chiazze chiare sulla riga di fondo e appena dietro, al centro (dove si batte e si scambia)
  // (una macchia morbida larga quanto il centro del campo, appena dietro la riga, più qualche spelacchiatura piccola)
  for (const s of [-1, 1]){
    x.save(); x.translate(u(0), v(s*12.45)); x.scale(2.6*m, 1.25*m);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(141,138,78,.6)'); g.addColorStop(.55, 'rgba(141,138,78,.38)'); g.addColorStop(1, 'rgba(141,138,78,0)');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, Math.PI*2); x.fill(); x.restore();
    // (segni dei piedi: trattini corti di traverso, chiari e radi)
    for (let i = 0; i < 70; i++){
      const zx = (r() - .5)*5.6, zz = s*(11.9 + (r() - .3)*2.2), L = (.1 + r()*.2)*m;
      x.fillStyle = `rgba(150,146,88,${.16 + r()*.2})`; x.fillRect(u(zx) - L/2, v(zz), L, Math.max(1, .05*m));
    }
  }
}
// edera: foglie a ciuffi che salgono dal basso e scendono dall'alto, il resto trasparente
export function disegnaEdera(x, W, H){
  x.clearRect(0, 0, W, H);
  const r = semeTela(7), verdi = ['#1f5a2a', '#2a6e30', '#357d36', '#1a4d25', '#3f8a3c'];
  for (let i = 0; i < 900; i++){
    const px = r()*W, dalBasso = r() < .62, t = r()**1.6, py = dalBasso ? H - t*H*.95 : t*H*.35;
    const k = 2.5 + r()*3.5; x.fillStyle = verdi[Math.floor(r()*verdi.length)];
    x.beginPath(); x.ellipse(px, py, k*1.2, k*.8, r()*3, 0, Math.PI*2); x.fill();
  }
}
function decoroErba(o){
  const { C, G, T, W, caso, scegli, mesh, tex, fermi, ombra, teli, cartelli, istanze, tinta, fondoTrib } = o;
  const SU = new THREE.Vector3(0, 1, 0), alta = G.y0 + (G.file - 1)*G.alzata;
  /* tettoie verdi sulle due tribune, con la fascia del nome davanti */
  const pan = { w: 512, h: 268 };
  for (const s of [-1, 1]){
    const x0 = G.x - .3, x1 = fondoTrib + .4, y0 = alta + 2.9, y1 = alta + 3.7, L = 2*G.mezzoZ + .6;
    ombra.metti(new THREE.BoxGeometry(Math.hypot(x1 - x0, y1 - y0), .12, L), C.verde, s*(x0 + x1)/2, (y0 + y1)/2, 0, { rz: s*Math.atan2(y1 - y0, x1 - x0) });
    for (const z of [-G.mezzoZ, -G.mezzoZ/2, 0, G.mezzoZ/2, G.mezzoZ]){ fermi.palo(.09, y1, C.legno, s*(x1 - .1), 0, z); if (Math.abs(z) === G.mezzoZ) fermi.palo(.07, y0, C.legno, s*(x0 + .3), 0, z); }
    fermi.scatola(.1, .5, L, C.crema, s*(x0 - .02), y0 - .2, 0);
    // cartelloni con il nome sul bordo della tettoia, verso il campo
    for (const zz of [-12.5, 0, 12.5]){ const w = 3.2, h = w*pan.h/pan.w; cartelli.pannello(w, h, s*(x0 - .09), y0 - .2 - h/2 + .25, zz, s > 0 ? -Math.PI/2 : Math.PI/2); }
  }
  /* padiglione del club (dietro la tribuna dal lato opposto all'arbitro): due piani, colonne, balcone, tetto a falde */
  const P0 = -(fondoTrib + 8.5), Pz = 0, lung = 24, prof = 8, hp = 7.2;
  {
    fermi.scatola(prof, hp, lung, C.crema, P0, hp/2, Pz);
    fermi.scatola(prof + .4, .3, lung + .4, C.legno, P0, 3.4, Pz);                                // cornice tra i piani
    // tetto a due falde (prisma) con il timpano al centro
    fermi.metti(prisma(prof + 1, 2.8, lung + 1), C.tetto, P0, hp, Pz);
    fermi.metti(prisma(5, 2.4, prof*.6), C.tetto, P0 + prof*.3, hp, Pz, { ry: Math.PI/2 });          // timpano sulla facciata
    fermi.metti(prisma(4.6, 2.1, .2), C.crema, P0 + prof*.6 + .1, hp, Pz, { ry: Math.PI/2 });
    // finestre scure e colonne bianche sulla facciata verso il campo
    const fx = P0 + prof/2 + .02;
    for (let i = -5; i <= 5; i++){ const z = Pz + i*2.1; fermi.scatola(.06, 1.5, 1.1, 0x23364a, fx, 1.6, z); fermi.scatola(.06, 1.5, 1.1, 0x23364a, fx, 5.1, z); fermi.scatola(.3, 3.3, .3, C.bianco, fx + .3, 1.65, z + 1.05); }
    fermi.scatola(1.6, .12, lung, C.legno, fx + .8, 3.55, Pz);                                       // balcone
    fermi.scatola(.06, .8, lung, C.verde, fx + 1.58, 4, Pz);
    // tavolini da tè davanti al padiglione, ombrelloni verdi e crema
    for (const z of [-9, -3, 3, 9]){
      const tx = fx + 3.4; ombrellone(teli, tx, z, { raggio: 1.35, alto: 2.45, a: C.verde, b: C.crema });
      fermi.metti(new THREE.CylinderGeometry(.42, .42, .05, 10), C.bianco, tx, .74, z); fermi.palo(.05, .72, C.bianco, tx, 0, z);
      for (const g of [.6, 2.7, 4.8]) fermi.scatola(.32, .45, .32, C.verde, tx + Math.cos(g)*.8, .225, z + Math.sin(g)*.8);
    }
  }
  /* edera: sul telo di fondo (sotto i nomi) e sulla facciata del padiglione */
  {
    const edera = mucchio();
    for (const s of [-1, 1]) edera.pannello(2*T.mezzo, T.h*.62, 0, T.h*.31, s*(T.z - .065), s > 0 ? Math.PI : 0);
    edera.pannello(lung*.98, hp*.5, P0 + prof/2 + .1, hp*.25, Pz, Math.PI/2);
    const t = tex(512, 128, disegnaEdera, { nome: 'aperto:edera', ripeti: true });
    mesh(edera.fondi({ uv: true, colori: false }), new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: .4, side: THREE.DoubleSide }), { ordine: 1 }).name = 'NatpfEdera';
  }
  /* siepi, aiuole fiorite, alberi scuri dietro i teli, alberi tondi attorno */
  const batuffoli = [], alberi = [];
  const verdi = [0x2f7a3a, 0x2a6e33, 0x367f3c, 0x25632f], fiori = [0xf2a7c3, 0xffffff, 0xe85d7a, 0x9cc1ee, 0xf7d96b];
  for (const s of [-1, 1]){
    for (let z = -25; z <= 25; z += 1.5) batuffoli.push({ x: s*(fondoTrib + 2.4 + caso()*.3), y: .7, z, sx: 1.1, sy: .9 + caso()*.2, c: scegli(verdi) });
    for (const e of [-1, 1]) for (let x = T.mezzo + .9; x <= fondoTrib + 2; x += 1.5) batuffoli.push({ x: e*x, y: .7, z: s*(T.z + .2), sx: 1.1, sy: .9 + caso()*.2, c: scegli(verdi) });
    // alberi scuri e fitti dietro il telo (sfondo della palla alta)
    for (let x = -T.mezzo - 5; x <= T.mezzo + 5; x += 2.6){ const h = 5 + caso()*1.4; batuffoli.push({ x: x + (caso() - .5)*.6, y: h*.98, z: s*(T.z + 3.4 + caso()*1.2), sx: 2.1 + caso()*.4, sy: h, c: scegli([0x1d4d2a, 0x173f22, 0x22562f]) }); }
    // fiori nelle fioriere e nelle aiuole davanti alle siepi
    for (const x of [-13, -7.8, -2.6, 2.6, 7.8, 13]) for (let i = 0; i < 5; i++) batuffoli.push({ x: x - .9 + i*.45, y: .62 + caso()*.08, z: s*(T.z - .75) + (caso() - .5)*.2, sx: .27, sy: .24, c: scegli(fiori) });
    for (let z = -22; z <= 22; z += 1.1) batuffoli.push({ x: s*(fondoTrib + 1.2), y: .35, z: z + (caso() - .5)*.3, sx: .45, sy: .35, c: scegli(fiori) });
  }
  const occupato = (x, z) => Math.abs(x) < fondoTrib + 14 && Math.abs(z) < T.z + 3;
  for (const s of [-1, 1]) for (let z = -32; z <= 32; z += 8) alberi.push({ x: s > 0 ? fondoTrib + 8 + caso()*2 : -(fondoTrib + 18 + caso()*3), z: z + (caso() - .5)*2.5 });
  for (let i = 0; i < 52; i++){ const a = caso()*Math.PI*2, r = 42 + caso()*62, x = Math.cos(a)*r, z = Math.sin(a)*r; if (!occupato(x, z)) alberi.push({ x, z }); }
  const macchie = ombreFinte(LUCE_ERBA);
  for (const p of alberi){ p.k = 1 + caso()*.8; macchie.metti(p, 3.4*p.k, 1.9*p.k); }
  mesh(macchie.fondi(), new THREE.MeshBasicMaterial({ color: 0x123524, transparent: true, opacity: .24, depthWrite: false }), { ordine: 1 }).name = 'NatpfOmbreAlberi';
  istanze(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial(), batuffoli, 'NatpfSiepi', (p, V, Q, S) => { V.set(p.x, p.y, p.z); Q.identity(); S.set(p.sx, p.sy, p.sx); tinta.set(p.c); });
  istanze(alberoGeometria(), new THREE.MeshLambertMaterial({ vertexColors: true }), alberi, 'NatpfAlberi', (p, V, Q, S) => { const k = p.k; V.set(p.x, 0, p.z); Q.setFromAxisAngle(SU, caso()*6.28); S.set(k, k*(.95 + caso()*.25), k); tinta.setScalar(.72 + caso()*.14); });
}
export const LUCE_ERBA = Object.freeze([16, 28, 12]);
export const TEMA_ERBA = Object.freeze({
  id: 'erba',
  colori: COLORI_ERBA,
  cielo: Object.freeze({ disegna: cielo(PE.cielo, [[.03, 22, 1.4], [.1, 36, 1.1], [.16, 16, .9], [.38, 30, 1.2], [.44, 18, .8], [.56, 24, 1.3], [.62, 40, 1], [.9, 30, 1.2], [.96, 16, .9], [.33, 52, .9], [.84, 48, 1.1], [.66, 18, .85], [.2, 64, 1], [.72, 70, .9], [.5, 58, .8], [.05, 58, .85], [.36, 40, .7], [.86, 30, .9],
    [.12, 50, 1], [.42, 46, .9], [.58, 12, .9], [.92, 52, .9], [.08, 44, .8], [.68, 58, .9], [.18, 26, .9], [.34, 22, .9], [.47, 32, 1.1], [.97, 40, 1], [.25, 78, 1.2], [.75, 82, 1.1], [.6, 72, .9], [.1, 74, .9]], ['#d9e6f2', '#ffffff']), w: 1024, h: 512 }),
  sole: Object.freeze({ disegna: astro('rgba(255,255,248,1)', 'rgba(255,250,228,.4)'), w: 128, posizione: LUCE_ERBA, distanza: 170, scala: 44 }),
  orizzonte: Object.freeze({ disegna: filare([['#6fae7c', .48, .36, 14, .3], ['#3f8a52', .7, .32, 20, 0]]), w: 1024, h: 128, ripeti: 4, raggio: 140, alto: 15, y: 6.2 }),
  prato: Object.freeze({ disegna: fasce('#59a04b', '#529746'), w: 64, ripeti: 36 }),
  superficie: Object.freeze({ disegna: disegnaErba, w: 512, h: 896 }),
  scritteCampo: 0,                                    // sull'erba non si dipinge niente
  tele: Object.freeze({
    chiaro: TELE_APERTO.chiaro,
    cartelli: Object.freeze({ alto: '#2f7a42', mezzo: '#1f5a33', basso: '#143d23', testo: '#f6f3e8', palla: '#ffe45c', filo: '#f3efe2' }),
    stendardi: Object.freeze({ alto: '#2f7a42', mezzo: '#1f5a33', basso: '#143d23', testo: '#f6f3e8', palla: '#ffe45c', filo: '#f3efe2' }),
  }),
  ombrelloni: Object.freeze({ arbitro: Object.freeze([0x24603a, 0xf3efe2]), panchine: Object.freeze([Object.freeze([0x24603a, 0xf3efe2]), Object.freeze([0x24603a, 0xf3efe2])]) }),
  borse: Object.freeze([0x24603a, 0xf3efe2]),
  raccattapalle: Object.freeze({ shirt: 0x24603a, pants: 0xf3efe2 }),
  tribuna: Object.freeze({
    misure: MISURE_APERTO.tribuna, cartelliDietro: false,
    tinte: Object.freeze([0x2a6a3a, 0x2a6a3a, 0x3c8a4c, 0x2a6a3a]),
    gradino: 0xf1ede2, passatoia: 0x2a6a3a, parapetto: 0xf1ede2, ringhiera: 0x24603a,
    maglie: Object.freeze([0xf6f3e8, 0xf6f3e8, 0xf6f3e8, 0x9cc1ee, 0x9cc1ee, 0xf2a7c3, 0x2c4a6e, 0x2c4a6e, 0xe9dcc3, 0xe9dcc3, 0x3c8a4c, 0xf7d96b, 0xe85d7a, 0x7fb3d5, 0xffffff, 0x1f5a33]),
    cappellini: Object.freeze([0xe8d9a8, 0xf6f3e8, 0x2c4a6e]),                       // paglia, bianco, blu
    bandierine: Object.freeze([0x24603a, 0xf6f3e8, 0x2c4a6e]),
  }),
  decoro: decoroErba,
});

/* ---------- TERRA ROSSA · circolo mediterraneo ---------- */
const PT = PALETTE_CAMPI.terra;
export const COLORI_TERRA = Object.freeze({
  ...COLORI_APERTO,
  campo: hex(PT.campo), fuori: hex(PT.fuori), righe: hex(PT.righe), telo: hex(PT.telo),
  muro: 0x214f37, cima: 0xf4efe4, piazza: 0xd6c6a6, gradino: 0xe6dccb, passatoia: 0xb4532a, bianco: 0xf6f1e6, pomello: 0x2b6aa8, fioriera: 0xb4532a,
  pietra: 0xb9a383, blu: 0x2b6aa8, cotto: 0xb4532a, calce: 0xf4efe4, pino: 0x2f5a2e, pinoChiaro: 0x3d6c35, tronco: 0x6b4a32,
});
// terra battuta: grana, segni della scopa (righe chiare), polvere chiara dietro le righe di fondo, scivolate scure
export function disegnaTerra(x, W, H){
  const { u, v, m } = suTela(W, H), r = semeTela(42);
  x.fillStyle = PT.campo; x.fillRect(0, 0, W, H);
  // fuori campo appena più cupo verso il muro
  const g = x.createRadialGradient(W/2, H/2, H*.22, W/2, H/2, H*.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(90,30,10,.18)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 5200; i++){ x.fillStyle = r() < .5 ? 'rgba(120,40,12,.18)' : 'rgba(214,120,78,.16)'; const k = 1 + r()*1.6; x.fillRect(r()*W, r()*H, k, k); }
  // segni della scopa: righe sottili e chiare da un lato all'altro, parallele al fondo (la stuoia passata a fine set)
  for (let z = -20.5; z <= 20.5; z += .55){ x.fillStyle = 'rgba(206,116,74,' + (.1 + r()*.08) + ')'; x.fillRect(0, v(z), W, Math.max(1, .12*m)); }
  for (const s of [-1, 1]){
    // polvere chiara dietro la riga di fondo
    const p = x.createRadialGradient(u(0), v(s*12.4), 0, u(0), v(s*12.4), 4.2*m); p.addColorStop(0, 'rgba(198,104,62,.55)'); p.addColorStop(1, 'rgba(198,104,62,0)');
    x.fillStyle = p; x.fillRect(0, 0, W, H);
    // scivolate: segni allungati, scuri con il bordo chiaro, vicino al fondo e ai lati
    for (let i = 0; i < 22; i++){
      const cx = u((r() - .5)*9), cy = v(s*(9.5 + r()*4)), L = (.8 + r()*1.4)*m, a = (r() - .5)*1.2;
      x.strokeStyle = 'rgba(128,48,18,.42)'; x.lineWidth = (.16 + r()*.12)*m; x.beginPath(); x.moveTo(cx - Math.cos(a)*L, cy - Math.sin(a)*L*.4); x.quadraticCurveTo(cx, cy + L*.18, cx + Math.cos(a)*L, cy + Math.sin(a)*L*.4); x.stroke();
      x.strokeStyle = 'rgba(214,128,88,.3)'; x.lineWidth = (.06)*m; x.stroke();
    }
  }
}
// pietra a corsi irregolari (muretti)
export function disegnaPietra(x, W, H){
  const r = semeTela(5), toni = ['#b9a383', '#a8916f', '#c7b494', '#9c8566', '#bba684'];
  x.fillStyle = '#857056'; x.fillRect(0, 0, W, H);
  const file = 4, h = H/file;
  for (let j = 0; j < file; j++){ let px = -r()*30; while (px < W){ const w = 22 + r()*34; x.fillStyle = toni[Math.floor(r()*toni.length)]; x.beginPath(); x.roundRect?.(px + 2, j*h + 2, w - 4, h - 4, 5) ?? x.rect(px + 2, j*h + 2, w - 4, h - 4); x.fill(); px += w; } }
}
// pino marittimo: tronco alto e piegato, chioma larga e piatta a ciuffi (origine a terra, alto circa 10 m)
export function pinoGeometria(C = COLORI_TERRA){
  const m = mucchio(), H = 8.2, seg = 5;
  const asse = t => [.9*t*t, H*t, .3*t*t];
  for (let i = 0; i < seg; i++){
    const a = asse(i/seg), b = asse((i + 1)/seg), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
    const g = new THREE.CylinderGeometry(.17 - i*.015, .22 - i*.015, L + .06, 6, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    m.metti(g, C.tronco, (a[0] + b[0])/2, (a[1] + b[1])/2, (a[2] + b[2])/2);
  }
  const [tx, ty, tz] = asse(1);
  for (const [dx, dy, dz, r, c] of [[0, .4, 0, 2.6, C.pino], [-1.9, .05, .6, 1.8, C.pinoChiaro], [1.8, .1, -.5, 1.9, C.pino], [.4, .15, 1.9, 1.7, C.pinoChiaro], [-.3, .1, -1.9, 1.7, C.pino], [.6, .75, .2, 1.6, 0x4a7a3e]])
    m.metti(new THREE.IcosahedronGeometry(r, 1), c, tx + dx, ty + dy, tz + dz, { scala: [1, .42, 1] });
  return m.fondi();
}
function decoroTerra(o){
  const { C, G, T, W, caso, scegli, mesh, tex, fermi, ombra, teli, istanze, tinta, fondoTrib } = o;
  const SU = new THREE.Vector3(0, 1, 0);
  /* muretti in pietra: attorno alla piazza e lungo le terrazze, una tela ripetuta */
  {
    const muretti = mucchio(), h = .9;
    const muretto = (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0), g = new THREE.BoxGeometry(L, h, .5), uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i)*L/2.4);
      muretti.metti(g, null, (x0 + x1)/2, h/2, (z0 + z1)/2, { ry: -Math.atan2(z1 - z0, x1 - x0) });
    };
    const X = fondoTrib + 4.2, Z = T.z + 5.5;
    for (const s of [-1, 1]){ muretto(-X, s*Z, -4, s*Z); muretto(4, s*Z, X, s*Z); muretto(s*X, -Z, s*X, -6); muretto(s*X, 6, s*X, Z); }
    const t = tex(256, 64, disegnaPietra, { nome: 'aperto:pietra', ripeti: true });
    mesh(muretti.fondi({ uv: true, colori: false }), new THREE.MeshLambertMaterial({ map: t }), { riceve: true }).name = 'NatpfMuretti';
    for (const s of [-1, 1]){ fermi.scatola(2*X + .6, .08, .62, C.calce, 0, h + .04, s*Z); fermi.scatola(.62, .08, 2*Z, C.calce, s*X, h + .04, 0); }
  }
  /* circolo: casa bassa bianca con il tetto di coppi, finestre ad arco blu, pergola */
  {
    const P0 = -(fondoTrib + 13), lung = 20, prof = 7, hp = 4.2;
    fermi.scatola(prof, hp, lung, C.calce, P0, hp/2, 0);
    fermi.metti(new THREE.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI/4), C.cotto, P0, hp + 1.1, 0, { scala: [prof*.78, 2.2, lung*.74] });
    const fx = P0 + prof/2 + .03;
    for (let i = -4; i <= 4; i++){ const z = i*2.2; fermi.scatola(.06, 1.7, 1, C.blu, fx, 1.6, z); fermi.metti(new THREE.CylinderGeometry(.5, .5, .06, 10, 1, false, 0, Math.PI).rotateZ(Math.PI/2), C.blu, fx, 2.45, z); }
    // tavolini e ombrelloni davanti al circolo
    for (const z of [-7, 0, 7]) for (const dx of [1.8, 4.1]){ const tx = fx + dx; ombrellone(teli, tx, z, { raggio: 1.25, alto: 2.4, a: dx > 3 ? C.calce : C.cotto, b: dx > 3 ? C.blu : C.calce }); fermi.metti(new THREE.CylinderGeometry(.42, .42, .05, 10), C.bianco, tx, .74, z); fermi.palo(.05, .72, C.bianco, tx, 0, z); for (const g of [.6, 2.7, 4.8]) fermi.scatola(.32, .45, .32, C.blu, tx + Math.cos(g)*.8, .225, z + Math.sin(g)*.8); }
  }
  /* terrazze ai quattro angoli con gli ombrelloni */
  {
    const coppie = [[C.calce, C.blu], [C.cotto, C.calce], [C.calce, C.cotto], [C.blu, C.calce]];
    let n = 0;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const [dx, dz] of [[15.4, 22.6], [18.8, 24.8]]){
      if (sx < 0 && dx > 18) continue;
      const x = sx*dx, z = sz*dz, [a, b] = coppie[n++ % coppie.length];
      ombrellone(teli, x, z, { raggio: 1.5, alto: 2.55, a, b });
      fermi.metti(new THREE.CylinderGeometry(.45, .45, .05, 10), C.bianco, x, .74, z); fermi.palo(.05, .72, C.bianco, x, 0, z);
      for (const g of [.6, 2.7, 4.8]) fermi.scatola(.34, .45, .34, a, x + Math.cos(g)*.85, .225, z + Math.sin(g)*.85);
    }
  }
  /* vasi di coccio con i limoni ai lati del telo */
  for (const s of [-1, 1]) for (const e of [-1, 1]){ const x = e*(T.mezzo + 1.6), z = s*(T.z - .9); fermi.metti(new THREE.CylinderGeometry(.42, .3, .6, 10), C.cotto, x, .3, z); }
  /* oleandri, cipressi dietro i teli, pini marittimi attorno */
  const batuffoli = [], pini = [];
  const verdi = [0x3d6b3a, 0x46773f, 0x355f33], fiori = [0xf2a7c3, 0xffffff, 0xe85d7a, 0xf7d96b];
  for (const s of [-1, 1]){
    for (let z = -25; z <= 25; z += 1.6){ batuffoli.push({ x: s*(fondoTrib + 2.4 + caso()*.3), y: .8, z, sx: 1.2, sy: 1 + caso()*.3, c: scegli(verdi) }); if (caso() < .7) batuffoli.push({ x: s*(fondoTrib + 2 + caso()*.4), y: 1.1 + caso()*.6, z: z + (caso() - .5), sx: .3, sy: .26, c: scegli(fiori) }); }
    for (const e of [-1, 1]) for (let x = T.mezzo + .9; x <= fondoTrib + 2; x += 1.5) batuffoli.push({ x: e*x, y: .75, z: s*(T.z + .2), sx: 1.15, sy: .95 + caso()*.25, c: scegli(verdi) });
    // cipressi fitti dietro il telo (sfondo scuro della palla alta)
    for (let x = -T.mezzo - 4; x <= T.mezzo + 4; x += 2.1){ const h = 5.8 + caso()*1.2; batuffoli.push({ x: x + (caso() - .5)*.5, y: h*.96, z: s*(T.z + 3 + caso()*1.2), sx: 1.35 + caso()*.25, sy: h, c: scegli([0x1f4a2c, 0x24532f, 0x1a4026]) }); }
    for (const x of [-13, -7.8, -2.6, 2.6, 7.8, 13]) for (let i = 0; i < 5; i++) batuffoli.push({ x: x - .9 + i*.45, y: .62 + caso()*.08, z: s*(T.z - .75) + (caso() - .5)*.2, sx: .27, sy: .24, c: scegli(fiori) });
    // limoni nei vasi
    for (const e of [-1, 1]){ batuffoli.push({ x: e*(T.mezzo + 1.6), y: 1.35, z: s*(T.z - .9), sx: .7, sy: .75, c: 0x3d6b3a }); for (let i = 0; i < 4; i++) batuffoli.push({ x: e*(T.mezzo + 1.6) + (caso() - .5)*.9, y: 1.2 + caso()*.5, z: s*(T.z - .9) + (caso() - .5)*.9, sx: .1, sy: .1, c: 0xf2d43a }); }
  }
  const occupato = (x, z) => Math.abs(x) < fondoTrib + 13 && Math.abs(z) < T.z + 5;
  for (const s of [-1, 1]) for (let z = -30; z <= 30; z += 9) if (s > 0) pini.push({ x: fondoTrib + 7.5 + caso()*2, z: z + (caso() - .5)*3 });
  for (const s of [-1, 1]) for (const e of [-1, 1]) pini.push({ x: e*(T.mezzo + 6 + caso()*3), z: s*(T.z + 8 + caso()*3) });
  for (let i = 0; i < 40; i++){ const a = caso()*Math.PI*2, r = 40 + caso()*60, x = Math.cos(a)*r, z = Math.sin(a)*r; if (!occupato(x, z)) pini.push({ x, z }); }
  const macchie = ombreFinte(LUCE_TERRA);
  for (const p of pini){ p.k = .9 + caso()*.45; macchie.metti(p, 8.4*p.k, 3*p.k); }
  mesh(macchie.fondi(), new THREE.MeshBasicMaterial({ color: 0x3a2014, transparent: true, opacity: .2, depthWrite: false }), { ordine: 1 }).name = 'NatpfOmbreAlberi';
  istanze(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial(), batuffoli, 'NatpfSiepi', (p, V, Q, S) => { V.set(p.x, p.y, p.z); Q.identity(); S.set(p.sx, p.sy, p.sx); tinta.set(p.c); });
  istanze(pinoGeometria(C), new THREE.MeshLambertMaterial({ vertexColors: true }), pini, 'NatpfPini', (p, V, Q, S) => { const k = p.k; V.set(p.x, 0, p.z); Q.setFromAxisAngle(SU, caso()*6.28); S.set(k, k*(.9 + caso()*.2), k); tinta.setScalar(.85 + caso()*.15); });
}
export const LUCE_TERRA = Object.freeze([-26, 17, -9]);     // sole basso del tardo pomeriggio, di lato
export const TEMA_TERRA = Object.freeze({
  id: 'terra',
  colori: COLORI_TERRA,
  cielo: Object.freeze({ disegna: cielo(PT.cielo, [[.08, 20, .9], [.15, 32, .7], [.4, 26, 1], [.46, 14, .7], [.6, 38, .8], [.9, 24, 1], [.33, 50, .6], [.82, 46, .75], [.68, 18, .7]], ['#c77f7f', '#f8c09a']), w: 1024, h: 512 }),
  sole: Object.freeze({ disegna: astro('rgba(255,236,190,1)', 'rgba(255,170,90,.5)'), w: 128, posizione: Object.freeze([-26, 6.5, -9]), distanza: 170, scala: 70 }),
  orizzonte: Object.freeze({ disegna: filare([['#7f8f6a', .5, .3, 12, .3], ['#4f6a45', .74, .34, 16, 0]], { piatte: true }), w: 1024, h: 128, ripeti: 4, raggio: 140, alto: 15, y: 6.2 }),
  prato: Object.freeze({ disegna: fasce('#8c9d55', '#839550'), w: 64, ripeti: 36 }),
  superficie: Object.freeze({ disegna: disegnaTerra, w: 512, h: 896 }),
  scritteCampo: 0,
  tele: Object.freeze({
    chiaro: TELE_APERTO.chiaro,
    cartelli: Object.freeze({ alto: '#3b7fc0', mezzo: '#2b6aa8', basso: '#1d4f84', testo: '#f6f1e6', palla: '#ffe45c', filo: '#f6f1e6' }),
    stendardi: Object.freeze({ alto: '#c9663a', mezzo: '#b4532a', basso: '#8f3a1a', testo: '#f6f1e6', palla: '#ffe45c', filo: '#f6f1e6' }),
  }),
  ombrelloni: Object.freeze({ arbitro: Object.freeze([0x2b6aa8, 0xf4efe4]), panchine: Object.freeze([Object.freeze([0xb4532a, 0xf4efe4]), Object.freeze([0x2b6aa8, 0xf4efe4])]) }),
  borse: Object.freeze([0x2b6aa8, 0xf4efe4]),
  raccattapalle: Object.freeze({ shirt: 0x2b6aa8, pants: 0xf6f1e6 }),
  tribuna: Object.freeze({
    misure: MISURE_APERTO.tribuna,
    tinte: Object.freeze([0xf4efe4, 0x2b6aa8, 0xb4532a, 0x2b6aa8]),
    gradino: 0xe6dccb, passatoia: 0xb4532a, parapetto: 0xf4efe4, ringhiera: 0x2b6aa8,
    maglie: Object.freeze([0xf6f1e6, 0xf6f1e6, 0xf6f1e6, 0x2b6aa8, 0x2b6aa8, 0x7fb3d5, 0xe9dcc3, 0xe9dcc3, 0xb4532a, 0xf7d96b, 0xf2a7c3, 0x3d6b3a, 0xffffff, 0x1d4f84, 0xe07b39, 0x9cc1ee]),
    cappellini: Object.freeze([0xe8d29a, 0xf6f1e6, 0x2b6aa8]),
    bandierine: Object.freeze([0x2b6aa8, 0xf6f1e6, 0xb4532a]),
  }),
  decoro: decoroTerra,
});

/* ---------- CEMENTO · stadio in città, di sera ---------- */
const PC = PALETTE_CAMPI.cemento;
export const COLORI_CEMENTO = Object.freeze({
  ...COLORI_APERTO,
  campo: hex(PC.campo), fuori: hex(PC.fuori), righe: hex(PC.righe), telo: hex(PC.telo),
  muro: 0x1a1f3d, cima: 0xe8ecff, piazza: 0x4a4f5e, gradino: 0x2a3152, passatoia: 0x3d4a80, bianco: 0xeef1ff, pomello: 0x19d3ff, fioriera: 0x2a3152,
  acciaio: 0x2b3256, scuro: 0x141a36, neon: 0x19d3ff, magenta: 0xe23d6e,
});
// cielo di sera con le stelle
const stelle = (x, W, H) => { const r = semeTela(3); for (let i = 0; i < 260; i++){ const y = r()**1.5*H*.42; x.fillStyle = `rgba(235,240,255,${.35 + r()*.6})`; const k = r() < .1 ? 2 : 1; x.fillRect(r()*W, y, k, k); } };
// città all'orizzonte: grattacieli scuri con le finestre accese (gialle, bianche, azzurre), luci rosse in cima
export function disegnaCitta(x, W, H){
  x.clearRect(0, 0, W, H);
  const r = semeTela(11);
  // bagliore della città sull'orizzonte
  const g = x.createLinearGradient(0, H*.35, 0, H); g.addColorStop(0, 'rgba(120,70,140,0)'); g.addColorStop(1, 'rgba(120,70,140,.55)'); x.fillStyle = g; x.fillRect(0, H*.35, W, H*.65);
  for (const [fila, scuro, hMin, hMax] of [[0, '#1a2148', .25, .55], [1, '#0e1330', .35, .9]]){
    let px = fila*17;
    while (px < W){
      const bw = 26 + r()*46, bh = H*(hMin + r()*(hMax - hMin)), top = H - bh;
      x.fillStyle = scuro; x.fillRect(px, top, bw, bh);
      if (r() < .3){ x.fillRect(px + bw*.4, top - bh*.12, bw*.2, bh*.12); x.fillStyle = '#ff4a5a'; x.fillRect(px + bw*.48, top - bh*.12 - 3, 3, 3); }
      const accese = ['#ffd36b', '#ffe9a8', '#bfe6ff', '#ffd36b'];
      for (let yy = top + 5; yy < H - 4; yy += 7) for (let xx = px + 4; xx < px + bw - 4; xx += 6) if (r() < (fila ? .42 : .3)){ x.fillStyle = accese[Math.floor(r()*accese.length)]; x.fillRect(xx, yy, 3, 3); }
      px += bw + 2 + r()*10;
    }
  }
}
// spalti alti dello stadio: file di sedili scuri con il pubblico a puntini colorati
export function disegnaSpalti(x, W, H){
  // (di sera e da lontano: maglie dai colori smorzati, una persona ogni 9 pixel, larga 6: circa mezzo metro)
  const r = semeTela(19), maglie = ['#b9c0dd', '#3a5bb0', '#a8395f', '#2f9fb8', '#b7a45a', '#b8743a', '#5e4a9e', '#d7dbe8', '#2b335e'];
  x.fillStyle = '#12173a'; x.fillRect(0, 0, W, H);
  const file = 16, h = H/file;
  for (let j = 0; j < file; j++){
    x.fillStyle = j % 2 ? '#1a2148' : '#1e2652'; x.fillRect(0, j*h + h*.55, W, h*.45);
    for (let i = 0; i < W; i += 9) if (r() < .8){ const dx = i + r()*2; x.fillStyle = maglie[Math.floor(r()*maglie.length)]; x.fillRect(dx, j*h + h*.3, 6, h*.42); x.fillStyle = '#c9967a'; x.fillRect(dx + 1.5, j*h + h*.06, 3, h*.22); }
  }
}
const TELE_NEON = Object.freeze({ alto: '#3047d8', mezzo: '#1f2b9a', basso: '#0f1450', testo: '#ffffff', palla: '#ffe45c', filo: '#19d3ff' });
const TELE_MAGENTA = Object.freeze({ alto: '#ff5d8f', mezzo: '#e23d6e', basso: '#9a1f49', testo: '#ffffff', palla: '#ffe45c', filo: '#ffd23f' });
function decoroCemento(o){
  const { C, G, T, mesh, tex, grafica, fermi, updaters, fondoTrib } = o;
  const alta = G.y0 + (G.file - 1)*G.alzata;
  /* anello alto dello stadio: spalti inclinati sui quattro lati, una tela ripetuta; davanti la fascia LED con il nome */
  {
    const spalti = mucchio(), fasce = mucchio();
    // piano inclinato da (a, y0) a (b, y1) lungo il lato; lato: 'x' (tribune lunghe) o 'z' (dietro i fondi)
    const tiro = (s, asse, a, b, y0, y1, mezzo, rip) => {
      const L = Math.hypot(b - a, y1 - y0), g = new THREE.PlaneGeometry(2*mezzo, L), uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++){ uv.setX(i, uv.getX(i)*rip); uv.setY(i, uv.getY(i)*L/12); }
      const ang = Math.atan2(y1 - y0, b - a), c = (a + b)/2, y = (y0 + y1)/2;
      if (asse === 'x') spalti.metti(g, null, s*c, y, 0, { ry: s > 0 ? -Math.PI/2 : Math.PI/2, rx: -(Math.PI/2 - ang) });
      else spalti.metti(g, null, 0, y, s*c, { ry: s > 0 ? Math.PI : 0, rx: -(Math.PI/2 - ang) });
    };
    const xa = fondoTrib + .6, xb = fondoTrib + 9, za = T.z + 2.2, zb = T.z + 10.5;
    for (const s of [-1, 1]){
      tiro(s, 'x', xa, xb, alta + 1.6, alta + 10.5, 24, 1);
      tiro(s, 'z', za, zb, 5, 8.6, 24, 1);   // (bassi: dalla camera della partita sopra si vedono il cielo di sera e la città)
      // parapetto con la fascia LED davanti a ogni anello
      fermi.scatola(.3, 1.6, 48, C.scuro, s*(xa - .1), alta + .8, 0);
      fermi.scatola(48, 5.2, .3, C.scuro, 0, 2.6, s*(za - .1));
      fasce.pannello(46, 1.15, s*(xa - .27), alta + .8, 0, s > 0 ? -Math.PI/2 : Math.PI/2);
      fasce.pannello(46, 1.15, 0, 4.4, s*(za - .27), s > 0 ? Math.PI : 0);
      // tetto: una trave scura con la striscia luminosa
      fermi.scatola(2, .6, 50, C.acciaio, s*(xb + .4), alta + 11, 0); fermi.scatola(50, .6, 2, C.acciaio, 0, 9.1, s*(zb + .4));
    }
    // angoli chiusi da torri scure
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) fermi.scatola(10, 15, 10, C.scuro, sx*(xb - 1), 7.5, sz*(zb - 1));
    const tSp = tex(512, 256, disegnaSpalti, { nome: 'aperto:spalti', ripeti: true });
    mesh(spalti.fondi({ uv: true, colori: false }), new THREE.MeshLambertMaterial({ map: tSp, color: 0x9aa0b8, side: THREE.DoubleSide })).name = 'NatpfSpalti';   // (un po' in ombra: di sera i fari guardano il campo)
    const tF = grafica('fascia-led.png', TELE_NEON); tF.wrapS = THREE.RepeatWrapping;
    const fm = mesh(fasce.fondi({ uv: true, colori: false }), new THREE.MeshBasicMaterial({ map: tF, toneMapped: false })); fm.name = 'NatpfFasceLed';
    tF.repeat.set(4, 1);
    updaters.push(t => { tF.offset.x = (t*.04) % 1; });
  }
  /* fari: quattro torri agli angoli con i proiettori accesi e il bagliore */
  {
    const luci = mucchio(), H = 30;
    const torri = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) torri.push([sx*(fondoTrib + 11), sz*(T.z + 12)]);
    for (const [x, z] of torri){
      fermi.palo(.35, H, C.acciaio, x, 0, z);
      const ry = Math.atan2(-x, -z);
      fermi.scatola(6.4, 3.6, .4, C.acciaio, x, H + 1.6, z, { ry, rx: .35 });
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) luci.metti(new THREE.PlaneGeometry(1.2, .8), null, x + Math.sin(ry)*.25 + Math.cos(ry)*(-2.25 + i*1.5), H + .6 + j*1.05, z + Math.cos(ry)*.25 - Math.sin(ry)*(-2.25 + i*1.5), { ry, rx: .35 });
    }
    // fila di fari sul bordo del tetto delle due tribune lunghe (si vedono in alto anche dalla camera della partita)
    for (const s of [-1, 1]) for (let z = -22; z <= 22.1; z += 2.75) luci.metti(new THREE.PlaneGeometry(.9, .45), null, s*(fondoTrib + 8.9), alta + 10.62, z, { rx: Math.PI/2, rz: s*.5 });
    mesh(luci.fondi({ colori: false }), new THREE.MeshBasicMaterial({ color: 0xfffbe6, toneMapped: false, side: THREE.DoubleSide, fog: false })).name = 'NatpfFari';
    // bagliore: una tela radiale su quattro quadrati che guardano il campo (una mesh)
    const bagliori = mucchio();
    for (const [x, z] of torri) bagliori.metti(new THREE.PlaneGeometry(16, 16), null, x, H + 1.6, z, { ry: Math.atan2(-x, -z) });
    const tB = tex(128, 128, astro('rgba(255,252,235,.95)', 'rgba(255,240,200,.28)'), { nome: 'aperto:bagliore' });
    mesh(bagliori.fondi({ uv: true, colori: false }), new THREE.MeshBasicMaterial({ map: tB, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }), { ordine: 3 }).name = 'NatpfBagliori';
  }
  /* maxischermi con il nome del gioco: due, negli angoli opposti in alto (mai dietro la palla), che guardano il campo */
  {
    const schermi = mucchio(), w = 9, h = w*468/800;
    for (const [x, z] of [[15.5, -(T.z + 6)], [-15.5, T.z + 6]]){
      const ry = Math.atan2(-x, -z);
      schermi.pannello(w, h, x, 11, z, ry);
      fermi.scatola(w + .6, h + .6, .5, C.scuro, x - Math.sin(ry)*.3, 11, z - Math.cos(ry)*.3, { ry });
      fermi.palo(.3, 11 - h/2, C.acciaio, x - Math.sin(ry)*.5, 0, z - Math.cos(ry)*.5);
    }
    mesh(schermi.fondi({ uv: true, colori: false }), new THREE.MeshBasicMaterial({ map: grafica('maxischermo.png', TELE_MAGENTA), toneMapped: false })).name = 'NatpfMaxischermi';
  }
  /* lampioni lungo la piazza (pali con la testa chiara: niente luci vere in più) */
  {
    const teste = mucchio();
    for (const s of [-1, 1]) for (const x of [-10, 0, 10]){ fermi.palo(.06, 4.6, C.acciaio, x, 0, s*(T.z + 1.3)); teste.metti(new THREE.SphereGeometry(.22, 8, 6), null, x, 4.7, s*(T.z + 1.3)); }
    mesh(teste.fondi({ colori: false }), new THREE.MeshBasicMaterial({ color: 0xfff3c4, toneMapped: false })).name = 'NatpfLampioni';
  }
}
export const LUCE_CEMENTO = Object.freeze([6, 32, 14]);   // i fari: luce dall'alto, ombre corte
export const TEMA_CEMENTO = Object.freeze({
  id: 'cemento',
  colori: COLORI_CEMENTO,
  cielo: Object.freeze({ disegna: cielo(PC.cielo, [], undefined, stelle), w: 1024, h: 512 }),
  sole: Object.freeze({ disegna: astro('rgba(246,246,255,1)', 'rgba(200,210,255,.25)'), w: 128, posizione: Object.freeze([-60, 70, -90]), distanza: 175, scala: 16 }),   // la luna
  orizzonte: Object.freeze({ disegna: disegnaCitta, w: 2048, h: 256, ripeti: 2, raggio: 150, alto: 46, y: 21, luce: true }),
  prato: Object.freeze({ disegna: fasce('#2d3140', '#2a2e3c'), w: 64, ripeti: 36 }),
  superficie: null,
  scritteCampo: .85,
  tele: Object.freeze({ chiaro: TELE_APERTO.chiaro, cartelli: TELE_MAGENTA, stendardi: TELE_NEON }),
  ombrelloni: null,                                    // di sera niente ombrelloni
  borse: Object.freeze([0x2f5fd0, 0xe23d6e]),
  raccattapalle: Object.freeze({ shirt: 0x2f5fd0, pants: 0x141a36 }),
  tribuna: Object.freeze({
    misure: MISURE_APERTO.tribuna, cartelliDietro: false,       // dietro c'è l'anello alto dello stadio
    tinte: Object.freeze([0x2f5fd0, 0xe23d6e, 0x19c3c9, 0xeef1ff]),
    gradino: 0x2a3152, passatoia: 0x3d4a80, parapetto: 0x2f5fd0, ringhiera: 0xe23d6e,
    maglie: Object.freeze([0xeef1ff, 0xeef1ff, 0x2f5fd0, 0x2f5fd0, 0xe23d6e, 0x19d3ff, 0xf7d96b, 0xff9f43, 0x7a5ad6, 0xffffff, 0x1a1f3d, 0xe23d6e, 0x4aa3f2, 0xa4de4a, 0xf2f2f2, 0x2c4a6e]),
    cappellini: Object.freeze([0xeef1ff, 0xe23d6e, 0x19d3ff]),
    bandierine: Object.freeze([0x19d3ff, 0xeef1ff, 0xe23d6e]),
  }),
  decoro: decoroCemento,
});

export const TEMI_CAMPI = Object.freeze({ erba: TEMA_ERBA, terra: TEMA_TERRA, cemento: TEMA_CEMENTO });

/* ---------- bordo scuro della palla (solo sull'erba) ---------- */
// Sull'erba la palla alta vista in prima persona passa davanti al cielo chiaro e alle nuvole e stacca meno che sul turchese
// (docs/b81/campi.md, §3): un contorno scuro sottile la fa leggere. Decisione dell'utente del 24/11: SOLO sull'erba, solo
// disegno. È una sfera rovesciata (si vedono le facce di dietro) figlia della palla: segue posizione, rotazione (la palla
// che gira, B82) e scala senza fare niente a ogni fotogramma. Lo spessore è in pixel (lo shader allarga la sfera in base
// alla distanza): da lontano resta un filo visibile, da vicino non supera una frazione del raggio.
//   raggio: raggio della palla (m) · pixel: spessore a schermo · minimo: spessore minimo in frazione del raggio
export const BORDO_PALLA_ERBA = Object.freeze({ colore: 0x0e2416, pixel: 1.3, minimo: .1, massimo: .45 });
export function creaBordoPalla({ colore, pixel, minimo, massimo } = BORDO_PALLA_ERBA, raggio = .065){
  const altezza = { value: 720 }, vista = new THREE.Vector4();
  const mat = new THREE.ShaderMaterial({
    uniforms: { uColore: { value: new THREE.Color(colore) }, uPixel: { value: pixel }, uAltezza: altezza, uRaggio: { value: raggio }, uMin: { value: minimo }, uMax: { value: massimo } },
    vertexShader: `uniform float uPixel, uAltezza, uRaggio, uMin, uMax;
      void main(){
        // distanza del centro della palla dalla camera e grandezza di un pixel a quella distanza
        vec4 centro = modelViewMatrix*vec4(0.0, 0.0, 0.0, 1.0);
        float px = 2.0*max(0.01, -centro.z)/(projectionMatrix[1][1]*uAltezza);
        float giro = clamp(uPixel*px/(uRaggio*length(modelViewMatrix[0].xyz)), uMin, uMax);   // (la palla è scalata dal motore)
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position*(1.0 + giro), 1.0);
      }`,
    fragmentShader: 'uniform vec3 uColore; void main(){ gl_FragColor = vec4(uColore, 1.0); }',
    side: THREE.BackSide,
  });
  const bordo = new THREE.Mesh(new THREE.SphereGeometry(raggio, 20, 14), mat);
  bordo.name = 'NatpfBordoPalla'; bordo.castShadow = false; bordo.receiveShadow = false;
  // altezza della vista in uso (anche nello schermo diviso): letta prima di ogni disegno, nessun oggetto nuovo
  bordo.onBeforeRender = renderer => { renderer.getCurrentViewport(vista); if (vista.w > 0) altezza.value = vista.w; };
  return bordo;
}
