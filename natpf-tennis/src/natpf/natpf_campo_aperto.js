// B80 · Campo all'aperto del gioco generico «Tennis Simulator» (docs/b80/campo-aperto.md).
// Richiesta dell'utente del 23/11/2026: «Tennis simulator deve avere un campo diverso, più bello, magari all'aperto e
// vivace, in spazi generici, magari turchese». È l'ambiente «aperto» (natpf_arena.js, AMBIENTI): lo sceglie il pacchetto
// dell'edizione (edizioni/generico.js, arena.ambiente); la fiera resta nel palazzetto (site/js/tennis/arena.js) e questo
// file non lo costruisce mai.
// Che cosa c'è: campo turchese dentro un fuori campo blu, righe bianche, rete; muro basso con il nome del gioco; telo
// scuro dietro le due righe di fondo (è lo sfondo della palla in prima persona: niente pubblico né scritte chiare lì);
// due tribune basse scoperte sui lati lunghi con il pubblico colorato; sedia dell'arbitro e panchine sotto gli ombrelloni;
// raccattapalle; tabelloni del punteggio; siepi, cipressi, alberi e palme; tavolini con gli ombrelloni; bandierine;
// stendardi; cielo di giorno con il sole e le nuvole. Un posto qualunque: nessun luogo vero, nessun marchio di altri.
// Tutto fatto nel codice: geometrie semplici FUSE in poche mesh (colori nei vertici), istanze per sedili, pubblico e
// piante, tele disegnate (CanvasTexture). Nessun file. Le misure del campo sono quelle del palazzetto (stesse costanti):
// fisica, telecamere e gioco non c'entrano con questo file.
// Stessa forma di buildArena: { group, setScore, setSpeed, setViewer, setDensity, setCrowd, update }.
import * as THREE from 'three';
import { crowdGeometry, crowdMaterial, seatGeometry, standingGeometry, UMPIRE, COURT_WORD } from '@natpf/tennis/arena.js';
import { disegnaGrafica, GRAFICHE_GENERICHE } from './natpf_arena_generica.js';
import { LIVELLI } from './natpf_qualita.js';
// B86 · superfici, cielo, rete, chiome e ombre calcolati (docs/b86/campi.md)
import { texturaRumore, materialeSuperficie, conDettaglioFermi, materialePrato, conFogliame, geometriaCiuffo, materialeRete, materialeCielo,
  disegnaNuvole, geometriaNuvole, TELA_NUVOLE, ombreAterra, creaMappaAmbiente } from './natpf_superfici.js';

/* ---------- colori e misure (dati: li leggono anche le prove) ---------- */
export const PALLA_GIALLA = 0xd8f23a;       // feltro della palla (natpf_character.js, createNatpfBall)
export const COLORI_APERTO = Object.freeze({
  // campo: turchese pieno. È più scuro di quello che si vede: la luce del sole e la resa dei toni lo schiariscono
  // (a schermo circa #0e94a8), e la palla gialla deve restare più chiara del campo (misure in docs/b80/campo-aperto.md)
  campo: 0x067d8e,
  fuori: 0x093f7a,        // fuori campo: blu pieno, stacca dal turchese e dalla palla
  righe: 0xffffff,
  muro: 0x0b4f7a, telo: 0x0d5680, cima: 0xfffdf6,
  piazza: 0xf2dfba, prato: 0x63bd4c, gradino: 0xe8edf0, passatoia: 0x12b5bd,
  corallo: 0xff6b57, giallo: 0xffd23f, bianco: 0xfffdf6, turchese: 0x19c3c9, rosa: 0xff8fb3, arancio: 0xff9f43, lime: 0xa4de4a,
  legno: 0x9b6a45, tronco: 0xb98d5e, foglia: 0x3fae4a, fogliaScura: 0x1f7a3f, siepe: 0x2f9443, cipresso: 0x17603a,
});
// cielo dallo zenit all'orizzonte: [altezza sull'orizzonte in gradi, colore]. Sopra le piante (≥ 14°) è un azzurro pieno:
// la palla gialla ci stacca; la fascia chiara sta solo sull'orizzonte, dietro gli alberi
export const CIELO_APERTO = Object.freeze([[90, '#0f50c4'], [40, '#1766d6'], [14, '#2a82e4'], [5, '#86caf5'], [0, '#bfe6fb']]);
export const SOLE_APERTO = Object.freeze([18, 26, 10]);   // da dove viene la luce: la stessa direzione per ombre e disco del sole
// misure del campo: le stesse di site/js/tennis/arena.js (mezzo singolare, mezzo doppio, metà lunghezza, riga del servizio)
const HW = 4.115, DW = 5.485, HL = 11.885, SZ = 6.4;
export const MISURE_APERTO = Object.freeze({
  muro: Object.freeze({ x: 12.2, z: 21, h: 1, spessore: .3 }),             // come il muro del palazzetto
  telo: Object.freeze({ z: 27, mezzo: 17, h: 4.4 }),                        // dietro le righe di fondo
  tribuna: Object.freeze({ x: 13.2, mezzoZ: 19, file: 6, passo: .85, alzata: .48, y0: 1.2, scale: Object.freeze([-9.5, 0, 9.5]), largaScala: 1.2, posto: .56 }),
  pali: 6.6,                                                                // altezza dei pali delle bandierine
});
// La camera della partita sta dietro la riga di fondo fino a z 25,3 e da 7,8 m in su (natpf_camera.js, THIRD_PERSON.maxZ):
// tra il campo e la camera non c'è niente di più alto di questo, e il telo sta dietro la camera
export const CAMERA_LIBERA = Object.freeze({ z: 25.3, y: 7.8 });

// luminanza relativa (sRGB) e rapporto di contrasto tra due colori 0xRRGGBB o '#rrggbb' (1 = uguali, 21 = bianco/nero)
const rgb = c => { const n = typeof c === 'string' ? parseInt(c.replace('#', ''), 16) : c; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const lin = v => { v /= 255; return v <= .04045 ? v/12.92 : ((v + .055)/1.055)**2.4; };
export const luminanza = c => { const [r, g, b] = rgb(c); return .2126*lin(r) + .7152*lin(g) + .0722*lin(b); };
export function contrasto(a, b){ const la = luminanza(a), lb = luminanza(b); return (Math.max(la, lb) + .05)/(Math.min(la, lb) + .05); }
// distanza tra due colori nello spazio RGB (0…441): il giallo della palla e il turchese hanno tinte lontane
export function distanzaColore(a, b){ const A = rgb(a), B = rgb(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); }

/* ---------- tele (funzioni pure sul contesto 2D) ---------- */
const css = n => '#' + n.toString(16).padStart(6, '0');
const C = COLORI_APERTO;
// colori delle grafiche con il nome del gioco (natpf_arena_generica.js) per l'ambiente all'aperto
export const TELE_APERTO = Object.freeze({
  corallo: Object.freeze({ alto: '#ff8a6b', mezzo: '#ff6b57', basso: '#e2493f', testo: '#fffdf6', palla: '#ffe45c', filo: '#ffd23f' }),
  turchese: Object.freeze({ alto: '#2fd3d6', mezzo: '#12a9b8', basso: '#0a7f96', testo: '#fffdf6', palla: '#ffe45c', filo: '#fffdf6' }),
  chiaro: Object.freeze({ alto: '#fffdf6', mezzo: '#fffdf6', basso: '#fffdf6', testo: '#fffdf6', palla: '#ffe45c', filo: '#fffdf6' }),
});
export function disegnaCielo(x, W, H){
  // metà alta della tela = cielo dallo zenit (in alto) all'orizzonte (a metà); sotto, il colore dell'orizzonte
  const g = x.createLinearGradient(0, 0, 0, H/2);
  for (const [gradi, colore] of CIELO_APERTO) g.addColorStop(1 - gradi/90, colore);
  x.fillStyle = g; x.fillRect(0, 0, W, H/2);
  x.fillStyle = CIELO_APERTO[CIELO_APERTO.length - 1][1]; x.fillRect(0, H/2, W, H/2);
  // nuvole a batuffoli: ai lati del campo e in alto, NON dietro le due righe di fondo in basso (lì passa la palla alta
  // vista in prima persona). u: giro dell'orizzonte (0,25 = dietro il fondo del Player 1, 0,75 = dietro l'altro fondo)
  // (verso lo zenit la tela si stringe: la nuvola si allarga di altrettanto)
  for (const [u, gradi, k] of NUVOLE_APERTO) nuvola(x, u*W, (1 - gradi/90)*H/2, k*H*.026, 1/Math.cos(gradi*Math.PI/180));
}
export const NUVOLE_APERTO = Object.freeze([[.03, 19, 1.15], [.09, 33, .8], [.14, 14, .7], [.41, 25, 1], [.47, 13, .75], [.53, 17, .95], [.6, 36, .8], [.93, 28, 1.05], [.97, 12, .7], [.36, 47, .7], [.86, 44, .85],
  [.64, 15, .7], [.25, 61, .8], [.75, 66, .75], [.56, 52, .6], [.02, 55, .65]]);
export function nuvola(x, cx, cy, r, larga = 1){
  // batuffoli bianchi con la pancia piatta e un'ombra azzurra sotto
  const pezzi = [[-1.5, .12, .8], [-.7, -.35, 1.05], [.25, -.6, 1.25], [1.1, -.25, 1], [1.75, .15, .7], [0, .1, 1.3]];
  for (const [colore, giu] of [['#cfe6fa', .22], ['#ffffff', 0]]){
    x.fillStyle = colore;
    for (const [dx, dy, k] of pezzi){ x.beginPath(); x.ellipse(cx + dx*r*larga, cy + (dy + giu)*r, k*r*larga, k*r*.82, 0, 0, Math.PI*2); x.fill(); }
  }
}
// (le stesse tappe per il disco del sole calcolato nel cielo, B86: [frazione del raggio, colore])
export const SOLE_TAPPE = Object.freeze([[0, 'rgba(255,255,244,1)'], [.16, 'rgba(255,250,214,1)'], [.24, 'rgba(255,238,170,.55)'], [.6, 'rgba(255,236,170,.14)'], [1, 'rgba(255,236,170,0)']]);
export function disegnaSole(x, W){
  const g = x.createRadialGradient(W/2, W/2, 0, W/2, W/2, W/2);
  g.addColorStop(0, 'rgba(255,255,244,1)'); g.addColorStop(.16, 'rgba(255,250,214,1)'); g.addColorStop(.24, 'rgba(255,238,170,.55)'); g.addColorStop(.6, 'rgba(255,236,170,.14)'); g.addColorStop(1, 'rgba(255,236,170,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, W);
}
function disegnaPrato(x, W, H){
  // fasce del taglio dell'erba, due verdi
  x.fillStyle = '#69c24f'; x.fillRect(0, 0, W, H); x.fillStyle = '#5db546'; x.fillRect(0, 0, W/2, H);
}
function disegnaOrizzonte(x, W, H){
  // filare di alberi lontani: due file di chiome tonde, la più lontana più chiara; la tela si ripete senza salti
  x.clearRect(0, 0, W, H);
  for (const [colore, base, alt, n, fase] of [['#7fc7a0', .5, .34, 16, .3], ['#4fa86a', .72, .3, 22, 0]]){
    x.fillStyle = colore; x.fillRect(0, H*base, W, H*(1 - base));
    for (let i = 0; i <= n; i++){ const cx = (i + fase)/n*W, r = H*alt*(.75 + .25*Math.sin(i*2.4 + fase*9)); for (const dx of [0, -W, W]){ x.beginPath(); x.ellipse(cx + dx, H*base, W/n*.62, r, 0, 0, Math.PI*2); x.fill(); } }
  }
}
// (B86: la rete non è più una tela con la griglia ogni 8 px: maglia vera calcolata, natpf_superfici.js, materialeRete)
// tabellone: punti del game a sinistra, velocità dell'ultimo servizio a destra (testi in italiano)
export const TABELLONE = Object.freeze({ w: 512, h: 224 });
export function disegnaTabellone(x, W, H, punti, velocita){
  x.fillStyle = '#0b1d2c'; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#fffdf6'; x.lineWidth = H*.045; x.strokeRect(H*.022, H*.022, W - H*.045, H - H*.045);
  x.fillStyle = '#12a9b8'; x.fillRect(W*.5 - 2, H*.14, 4, H*.72);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#8fe3e8'; x.font = `800 ${Math.round(H*.15)}px "Arial Black", Arial, sans-serif`;
  x.fillText('PUNTI', W*.26, H*.23); x.fillText('KM/H', W*.75, H*.23);
  x.fillStyle = '#ffe45c'; x.font = `700 ${Math.round(H*.44)}px "Courier New", monospace`;
  x.fillText(String(punti), W*.26, H*.62, W*.44); x.fillText(String(velocita), W*.75, H*.62, W*.42);
}

/* ---------- geometrie fuse ---------- */
// Mucchio di pezzi già messi al loro posto, fusi in UNA geometria (una chiamata di disegno): posizione, normale, colore
// nei vertici e, se serve, le coordinate della tela.
export function mucchio(){
  const pezzi = [];
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
  const m = {
    // geometria qualunque, portata in (x, y, z) con le rotazioni date
    metti(g, colore, x = 0, y = 0, z = 0, { ry = 0, rx = 0, rz = 0, scala = null } = {}){
      g = g.index ? g.toNonIndexed() : g;
      M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), scala ? S.set(...scala) : S.set(1, 1, 1)); g.applyMatrix4(M);
      pezzi.push({ g, colore: colore == null ? null : new THREE.Color(colore) }); return m;
    },
    scatola(w, h, d, colore, x, y, z, o){ return m.metti(new THREE.BoxGeometry(w, h, d), colore, x, y, z, o); },
    // piano steso a terra, largo w (x) e lungo d (z)
    piano(w, d, colore, x, y, z, o){ return m.metti(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI/2), colore, x, y, z, o); },
    palo(r, h, colore, x, y, z, o){ return m.metti(new THREE.CylinderGeometry(r, r, h, 6), colore, x, y + h/2, z, o); },
    // pannello in piedi con la tela (w × h), centro in (x, y, z), faccia verso ry; doppio: una faccia per lato, la
    // scritta si legge dritta da tutte e due le parti
    pannello(w, h, x, y, z, ry = 0, { doppio = false } = {}){
      m.metti(new THREE.PlaneGeometry(w, h), null, x, y, z, { ry });
      if (doppio) m.metti(new THREE.PlaneGeometry(w, h), null, x, y, z, { ry: ry + Math.PI });
      return m;
    },
    get pezzi(){ return pezzi.length; },
    fondi({ uv = false, colori = true } = {}){
      let n = 0; for (const p of pezzi) n += p.g.attributes.position.count;
      const pos = new Float32Array(n*3), nor = new Float32Array(n*3), col = colori ? new Float32Array(n*3) : null, tex = uv ? new Float32Array(n*2) : null;
      let o = 0;
      for (const p of pezzi){
        const A = p.g.attributes, c = A.position.count;
        pos.set(A.position.array, o*3); nor.set(A.normal.array, o*3);
        if (tex && A.uv) tex.set(A.uv.array, o*2);
        if (col){ const k = p.colore; for (let i = o; i < o + c; i++){ if (A.color){ col[i*3] = A.color.array[(i - o)*3]; col[i*3 + 1] = A.color.array[(i - o)*3 + 1]; col[i*3 + 2] = A.color.array[(i - o)*3 + 2]; } else { col[i*3] = k ? k.r : 1; col[i*3 + 1] = k ? k.g : 1; col[i*3 + 2] = k ? k.b : 1; } } }
        o += c; p.g.dispose();
      }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      if (col) out.setAttribute('color', new THREE.BufferAttribute(col, 3));
      if (tex) out.setAttribute('uv', new THREE.BufferAttribute(tex, 2));
      return out;
    },
  };
  return m;
}
// ombrellone a spicchi di due colori (asta, telo a cono, pomello), piede in (x, 0, z)
export function ombrellone(m, x, z, { raggio = 1.4, alto = 2.6, a = C.corallo, b = C.bianco, y = 0 } = {}){
  m.palo(.035, alto + .1, C.bianco, x, y, z);
  const n = 10, g = new THREE.ConeGeometry(raggio, raggio*.42, n, 1, true).toNonIndexed(), cnt = g.attributes.position.count, col = new Float32Array(cnt*3), ca = new THREE.Color(a), cb = new THREE.Color(b);
  // ogni spicchio (sei vertici: due triangoli, di cui uno schiacciato sulla punta) di un colore
  for (let i = 0; i < cnt; i++){ const k = Math.floor(i/6) % 2 ? cb : ca; col[i*3] = k.r; col[i*3 + 1] = k.g; col[i*3 + 2] = k.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  m.metti(g, null, x, y + alto, z);
  m.metti(new THREE.SphereGeometry(.06, 6, 4), a, x, y + alto + raggio*.21 + .04, z);
}
// lobo di una chioma: ciuffo con le bozze, più scuro in basso, del colore dato (B86: prima un icosaedro di un colore solo)
export function lobo(r, colore, { liscio = false, seme = 0, basso = .66, alto = 1.06 } = {}){
  const g = geometriaCiuffo({ liscia: liscio, seme, basso, alto }), c = new THREE.Color(colore), A = g.attributes.color;
  for (let i = 0; i < A.count; i++) A.setXYZ(i, A.getX(i)*c.r, A.getY(i)*c.g, A.getZ(i)*c.b);
  return g.scale(r, r, r);
}
// albero a chioma tonda: tronco e batuffoli (origine a terra, alto circa 5 m). liscio (livello Alto, B86): sei lobi lisci
// con le bozze invece di quattro icosaedri
export function alberoGeometria({ liscio = false } = {}){
  const m = mucchio();
  m.metti(new THREE.CylinderGeometry(.16, .24, 2.6, 6), C.tronco, 0, 1.3, 0);
  const lobi = [[0, 3.6, 0, 1.75, C.foglia], [-.95, 3.0, .35, 1.2, C.fogliaScura], [.9, 3.15, -.4, 1.3, 0x52bf55], [.1, 4.55, .1, 1.1, 0x62c85c]];
  if (liscio) lobi.push([.45, 3.95, .95, 1.0, C.foglia], [-.55, 4.25, -.75, 1.0, 0x52bf55]);
  lobi.forEach(([x, y, z, r, c], i) => m.metti(lobo(r, c, { liscio, seme: i*1.7 }), null, x, y, z));
  return m.fondi();
}
// palma: tronco che piega appena, otto foglie ad arco, tre noci (origine a terra, alta circa 7 m)
export function palmaGeometria(){
  const m = mucchio(), H = 6.2, seg = 5;
  const asse = t => [.55*t*t, H*t, .2*t*t];
  for (let i = 0; i < seg; i++){
    const a = asse(i/seg), b = asse((i + 1)/seg), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
    const g = new THREE.CylinderGeometry(.15 - i*.012, .19 - i*.012, L + .06, 6, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    m.metti(g, i % 2 ? 0xa97f52 : C.tronco, (a[0] + b[0])/2, (a[1] + b[1])/2, (a[2] + b[2])/2);
  }
  const top = asse(1);
  for (let k = 0; k < 8; k++){
    const g = new THREE.PlaneGeometry(.75, 3.1, 1, 5), P = g.attributes.position;
    // foglia: parte dal ciuffo, sale un poco e ricade; più stretta in punta
    for (let i = 0; i < P.count; i++){ const t = (P.getY(i) + 1.55)/3.1, x = P.getX(i)*(1 - .75*t*t); P.setXYZ(i, x, .9*Math.sin(t*2.3) - 1.5*t*t + Math.abs(x)*-.35, t*3.1); }
    g.computeVertexNormals();
    m.metti(g, k % 2 ? C.foglia : 0x2f9a45, top[0], top[1], top[2], { ry: k/8*Math.PI*2 + .2, rx: -.12*(k % 3) });
  }
  for (const a of [0, 2.1, 4.2]) m.metti(new THREE.SphereGeometry(.14, 6, 4), 0x7a5230, top[0] + Math.cos(a)*.2, top[1] - .22, top[2] + Math.sin(a)*.2);
  return m.fondi();
}

/* ---------- l'ambiente ---------- */
const telaDelBrowser = (w, h) => { const c = globalThis.document.createElement('canvas'); c.width = w; c.height = h; return c; };

// (B86: le ombre finte a terra, macchie sotto le piante e ombre di tribune e palazzine, sono in natpf_superfici.js,
// ombreAterra: una mesh sola con il bordo morbido)

// B81 · TEMA di un campo all'aperto: tutto quello che cambia da un campo all'altro (colori, cielo, orizzonte, prato,
// superficie, tribune, ombrelloni, che cosa c'è intorno). Il resto (misure, campo, righe, rete, muro, telo di fondo,
// tabellone, sedia dell'arbitro, panchine, raccattapalle, tribune con il pubblico) lo costruisce costruisciAllAperto, uno
// per tutti i campi. Il turchese (B80) è il primo tema: con questo il campo è lo stesso di prima, pezzo per pezzo e nello
// stesso ordine (anche le estrazioni del caso). I temi dei campi nuovi (erba, terra rossa, cemento) stanno in
// natpf_campi_aperti.js. SOLO ASPETTO: un tema non tocca misure, fisica, telecamere né gioco.
const CA = COLORI_APERTO;
export const TEMA_TURCHESE = Object.freeze({
  id: 'aperto',
  colori: CA,
  // cielo (B86): gradiente e sole calcolati nello shader (stops, tappe), nuvole su quadrati con una tela loro
  cielo: Object.freeze({ stops: CIELO_APERTO, nuvole: NUVOLE_APERTO, coloriNuvole: Object.freeze(['#cfe6fa', '#ffffff']), disegna: disegnaCielo, w: 1024, h: 512 }),
  sole: Object.freeze({ tappe: SOLE_TAPPE, disegna: disegnaSole, w: 128, posizione: SOLE_APERTO, distanza: 170, scala: 58 }),
  luce: SOLE_APERTO,                                 // direzione della luce del sole (ombre finte a terra, ombra della rete)
  orizzonte: Object.freeze({ disegna: disegnaOrizzonte, w: 1024, h: 128, ripeti: 4, raggio: 140, alto: 15, y: 6.2 }),
  prato: Object.freeze({ colori: Object.freeze(['#5db546', '#69c24f']), disegna: disegnaPrato, w: 64, ripeti: 36 }),
  // superficie (B86): acrilico calcolato (campo e fuori campo dei colori del tema, sabbia, segni); ruvido e riflessi
  // valgono nei livelli con i materiali (Medio e Alto)
  superficie: Object.freeze({ tipo: 'acrilico', ruvido: .6, riflessi: .3, brillo: .2 }),
  scritteCampo: .92,                                 // opacità del nome sul fuori campo (0: niente scritta)
  tele: Object.freeze({ chiaro: TELE_APERTO.chiaro, cartelli: TELE_APERTO.corallo, stendardi: TELE_APERTO.turchese }),
  ombrelloni: Object.freeze({ arbitro: Object.freeze([CA.turchese, CA.bianco]), panchine: Object.freeze([Object.freeze([CA.corallo, CA.bianco]), Object.freeze([CA.giallo, CA.bianco])]) }),
  borse: Object.freeze([CA.corallo, CA.giallo]),
  raccattapalle: Object.freeze({ shirt: CA.corallo, pants: 0xfffdf6 }),
  tribuna: Object.freeze({
    misure: MISURE_APERTO.tribuna,
    tinte: Object.freeze([CA.corallo, CA.giallo, CA.turchese, CA.bianco]),
    gradino: CA.gradino, passatoia: CA.passatoia, parapetto: CA.corallo, ringhiera: CA.turchese,
    maglie: Object.freeze([CA.corallo, CA.corallo, CA.giallo, CA.giallo, CA.bianco, CA.bianco, CA.bianco, CA.turchese, CA.turchese, CA.rosa, CA.arancio, CA.lime, 0x4aa3f2, 0x7a5ad6, 0xf2f2f2, 0x2c4a6e]),
    cappellini: Object.freeze([CA.bianco, CA.corallo, CA.giallo]),
    bandierine: Object.freeze([CA.corallo, CA.bianco, CA.giallo]),
  }),
  decoro: decoroTurchese,
});

// caso: di base Math.random (pubblico e piante diversi a ogni avvio, come nel palazzetto); nelle prove un caso fissato
export function buildCampoAperto(scene, opzioni = {}){ return costruisciAllAperto(scene, TEMA_TURCHESE, opzioni); }

// qualita (B86): livello di qualità grafica (natpf_qualita.js, LIVELLI: 'alto', 'medio', 'basso' o l'oggetto del livello;
// di base l'Alto, il più pesante: le prove contano mesh e triangoli su quello); renderer: per la mappa d'ambiente dei
// riflessi (Medio e Alto; senza renderer niente riflessi)
export function costruisciAllAperto(scene, tema, { quality = 1, anisotropy = 8, nome = 'Tennis Simulator', tela = telaDelBrowser, caso = Math.random, qualita = 'alto', renderer = null } = {}){
  const C = tema.colori, TL = tema.tele;
  const LQ = typeof qualita === 'string' ? (LIVELLI[qualita] || LIVELLI.alto) : (qualita || LIVELLI.alto), liscio = LQ.livello === 'alto';
  const group = new THREE.Group(); group.name = 'NatpfCampoAperto'; group.userData.campo = tema.id; group.userData.livello = LQ.livello; scene.add(group);
  const ANISO = Math.max(1, Math.min(16, anisotropy || 8)), updaters = [];
  // dettaglio delle superfici (1, 2, 3: uniform condivisa, si cambia senza ricostruire), rumore 256 × 256 fatto nel codice;
  // daLiberare: quello che non sta nei materiali (mappa d'ambiente), liberato con il campo (natpf_arena.js, liberaAmbiente)
  const dettaglio = { value: LQ.dettaglio }, daLiberare = [];
  group.userData.daLiberare = daLiberare;
  const tex = (w, h, disegna, { ripeti = false, nome: n = '' } = {}) => {
    const c = tela(w, h); disegna(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; t.name = n;
    if (ripeti) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  };
  // grafica con il nome del gioco al posto di «file» (stesse tele del palazzetto generico), nei colori dell'aperto
  const grafica = (file, colori) => { const v = GRAFICHE_GENERICHE[file]; return tex(v.w, v.h, x => disegnaGrafica(x, file, nome, colori), { nome: 'aperto:' + file }); };
  const mesh = (geo, mat, { ombra = false, riceve = false, ordine = 0 } = {}) => { const o = new THREE.Mesh(geo, mat); o.castShadow = ombra; o.receiveShadow = riceve; o.renderOrder = ordine; group.add(o); return o; };
  const scegli = lista => lista[Math.floor(caso()*lista.length) % lista.length];
  const W = MISURE_APERTO.muro, T = MISURE_APERTO.telo, G = tema.tribuna.misure;
  const fermi = mucchio(), ombra = mucchio(), teli = mucchio();   // a terra e lontano · quello che fa ombra · facce a due lati (ombrelloni)
  const rumore = texturaRumore({ anisotropia: ANISO });
  // ombre finte a terra (B86): macchie sotto le piante, ombre proiettate di tribune e palazzine, strisce di contatto
  const ombre = ombreAterra(tema.luce || SOLE_APERTO, { tinta: C.ombra ?? 0x0f1d2a });

  /* cielo con il sole (o la luna e le stelle) calcolati, nuvole, filare lontano, prato (B86) */
  {
    const S = tema.cielo, O = tema.orizzonte;
    // (colori del cielo come sono scritti, senza la resa dei toni: come prima)
    const cielo = mesh(new THREE.SphereGeometry(185, 32, 16), materialeCielo({ stops: S.stops, sole: tema.sole, stelle: !!S.stelle }), { ordine: -10 });
    cielo.name = 'NatpfCielo';
    if (S.nuvole?.length){
      // (tela delle nuvole a metà nel livello Basso: sono morbide, e così il Basso non usa più memoria di prima)
      const k = LQ.livello === 'basso' ? .5 : 1, t = tex(TELA_NUVOLE.w*k, TELA_NUVOLE.h*k, (x, w, h) => disegnaNuvole(x, w, h, S.coloriNuvole), { nome: 'aperto:nuvole' });
      mesh(geometriaNuvole(S.nuvole), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide }), { ordine: -9 }).name = 'NatpfCieloNuvole';
    }
    // filare lontano: tela doppia nei livelli Medio e Alto (la città del cemento è già 2048 × 256)
    const doppia = LQ.livello !== 'basso' && O.w*O.h*4 <= 2048*256, ow = doppia ? O.w*2 : O.w, oh = doppia ? O.h*2 : O.h;
    const orizzonte = tex(ow, oh, O.disegna, { ripeti: true, nome: 'aperto:orizzonte' }); orizzonte.repeat.set(O.ripeti, 1); orizzonte.wrapT = THREE.ClampToEdgeWrapping;
    const oriz = mesh(new THREE.CylinderGeometry(O.raggio, O.raggio, O.alto, 48, 1, true), new THREE.MeshBasicMaterial({ map: orizzonte, side: THREE.BackSide, transparent: true, depthWrite: false, ...(O.luce ? { fog: false, toneMapped: false } : {}) }), { ordine: -8 });
    oriz.position.y = O.y; oriz.name = 'NatpfOrizzonte';
    const p = mesh(new THREE.CircleGeometry(200, 48).rotateX(-Math.PI/2), materialePrato({ colori: tema.prato.colori, rumore, dettaglio })); p.position.y = -.03; p.name = 'NatpfPrato';
  }

  /* piazza; campo e fuori campo con le righe: una superficie calcolata (B86, natpf_superfici.js) */
  fermi.piano(48, 72, C.piazza, 0, 0, 0);
  {
    const S = tema.superficie || { tipo: 'acrilico' }, SM = { DW, HW, HL, SZ, WX: W.x, WZ: W.z, XR: DW + .914, SW: 2*W.x + .2, SD: 2*W.z + .2 };
    // maschera: tela piccola con le forme grandi (usura, polvere, bordo più cupo), letta come dati (non colori)
    let maschera = null;
    if (S.maschera){ maschera = tex(S.w, S.h, S.maschera, { nome: 'aperto:superficie' }); maschera.colorSpace = THREE.NoColorSpace; }
    let pbr = null;
    if (LQ.materiali){
      const env = creaMappaAmbiente(renderer, { stops: tema.cielo.stops, suolo: C.piazza, fari: tema.riflessi?.fari || [] });
      if (env) daLiberare.push(env);
      pbr = { envMap: env?.texture || null, ruvido: S.ruvido ?? .7, riflessi: S.riflessi ?? .6, brillo: S.brillo ?? .6 };
    }
    const colori = { campo: C.campo, fuori: C.fuori, righe: C.righe, ...(S.colori || {}) };
    const sup = mesh(new THREE.PlaneGeometry(SM.SW, SM.SD).rotateX(-Math.PI/2), materialeSuperficie({ tipo: S.tipo, colori, misure: SM, rumore, dettaglio, maschera, luce: tema.luce || SOLE_APERTO, fari: !!S.fari, pbr }), { riceve: true });
    sup.position.y = .006; sup.name = 'NatpfSuperficie';
  }
  // il nome del gioco sul fuori campo, poco dietro le due righe di fondo, dritto per chi gioca: le due scritte sono una
  // mesh sola, girarla di mezzo giro attorno al centro del campo le gira tutte e due (setViewer)
  let scritteCampo = null;
  if (tema.scritteCampo > 0){
    const scritte = mucchio();
    for (const s of [-1, 1]) scritte.metti(new THREE.PlaneGeometry(COURT_WORD.width, COURT_WORD.width*GRAFICHE_GENERICHE['torino.png'].h/GRAFICHE_GENERICHE['torino.png'].w).rotateX(-Math.PI/2), null, 0, .014, s*(HL + COURT_WORD.back));
    scritteCampo = mesh(scritte.fondi({ uv: true, colori: false }), new THREE.MeshBasicMaterial({ map: grafica('torino.png', TL.chiaro), transparent: true, depthWrite: false, opacity: tema.scritteCampo }), { ordine: 1 });
  }
  const setViewer = side => { if (scritteCampo) scritteCampo.rotation.y = side < 0 ? Math.PI : 0; };

  /* rete: profilo vero (più alta ai pali), maglia vera di 4,5 cm calcolata (B86), nastro e fascia centrale bianchi, pali
     tondi con il tappo, la manovella dal lato dell'arbitro */
  {
    const X = DW + .914, seg = 24, g = new THREE.PlaneGeometry(2*X, 1, seg, 1), P = g.attributes.position, alta = x => .914 + .156*Math.min(1, Math.abs(x)/X)**1.6;
    for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) > 0 ? alta(P.getX(i)) : 0);
    mesh(g, materialeRete({ colore: C.rete ?? 0x0b1a24, bianco: C.bianco, X })).name = 'NatpfRete';
    ombra.metti(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: seg + 1 }, (_, i) => { const x = -X + i*2*X/seg; return new THREE.Vector3(x, alta(x) - .03, 0); })), 48, .035, 8), C.bianco);
    ombra.scatola(.05, .9, .02, C.bianco, 0, .45, 0);
    for (const s of [-1, 1]){
      ombra.metti(new THREE.CylinderGeometry(.045, .05, 1.07, 12), C.bianco, s*X, .535, 0);
      ombra.metti(new THREE.CylinderGeometry(.062, .062, .05, 12), C.bianco, s*X, 1.07, 0);
      ombra.metti(new THREE.SphereGeometry(.07, 10, 7), C.pomello ?? C.corallo, s*X, 1.13, 0);
      ombra.metti(new THREE.CylinderGeometry(.075, .085, .06, 12), C.bianco, s*X, .03, 0);
    }
    // manovella: scatola sul palo dal lato della sedia dell'arbitro e la maniglia
    ombra.scatola(.07, .12, .1, C.bianco, X + .075, .84, 0); ombra.metti(new THREE.CylinderGeometry(.012, .012, .16, 6), C.cima, X + .12, .84, .08, { rx: Math.PI/2 });
    const loghi = mucchio(), v = GRAFICHE_GENERICHE['rete-logo.png'];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) loghi.pannello(.8, .8*v.h/v.w, sx*(X - .85), .5, sz*.016, sz > 0 ? 0 : Math.PI);
    mesh(loghi.fondi({ uv: true, colori: false }), new THREE.MeshBasicMaterial({ map: grafica('rete-logo.png', TL.chiaro), transparent: true, depthWrite: false }), { ordine: 2 });
  }

  /* muro basso attorno al fuori campo, con il nome del gioco; cartelloni negli angoli */
  const strisce = mucchio(), cartelli = mucchio();
  {
    const x = W.x + W.spessore/2, z = W.z + W.spessore/2;
    for (const s of [-1, 1]){
      ombra.scatola(2*x + W.spessore, W.h, W.spessore, C.muro, 0, W.h/2, s*z); ombra.scatola(W.spessore, W.h, 2*W.z, C.muro, s*x, W.h/2, 0);
      ombra.scatola(2*x + W.spessore + .06, .07, W.spessore + .06, C.cima, 0, W.h + .035, s*z); ombra.scatola(W.spessore + .06, .07, 2*W.z, C.cima, s*x, W.h + .035, 0);
    }
    const riga = GRAFICHE_GENERICHE['nitto-atp-finals.png'], k = riga.h/riga.w, pan = GRAFICHE_GENERICHE['pannello-led.png'];
    for (const s of [-1, 1]){
      const ry = s > 0 ? Math.PI : 0, ry2 = s > 0 ? -Math.PI/2 : Math.PI/2;
      // fondo: le scritte stanno ai lati, il tratto dietro il singolare resta liscio (sfondo della palla)
      for (const e of [-1, 1]) strisce.pannello(4.6, 4.6*k, e*7.6, W.h/2, s*(W.z - .012), ry);
      for (const zz of [-15, -5, 5, 15]) strisce.pannello(5.6, 5.6*k, s*(W.x - .012), W.h/2, zz, ry2);
      // cartelloni in piedi negli angoli, appena davanti al muro
      for (const e of [-1, 1]){
        const cx = s*(W.x - .16), cz = e*(W.z - 1.6), w = 2.3, h = w*pan.h/pan.w;
        cartelli.pannello(w, h, cx - s*.045, h/2 + .08, cz, ry2); ombra.scatola(.08, h + .1, w + .1, C.cima, cx, h/2 + .08, cz);
      }
    }
  }

  /* telo scuro dietro le righe di fondo (sfondo della palla), con il nome in alto e il tabellone da un lato */
  const tabelloni = mucchio();
  {
    const riga = GRAFICHE_GENERICHE['nitto-atp-finals.png'], k = riga.h/riga.w;
    for (const s of [-1, 1]){
      const ry = s > 0 ? Math.PI : 0;
      ombra.scatola(2*T.mezzo, T.h, .1, C.telo, 0, T.h/2, s*T.z);
      fermi.scatola(2*T.mezzo + .2, .12, .16, C.cima, 0, T.h + .06, s*T.z);
      for (let x = -T.mezzo; x <= T.mezzo + .01; x += 2*T.mezzo/8) fermi.palo(.07, T.h + .25, C.cima, x, 0, s*(T.z + .12));
      for (const e of [-1, 0, 1]) strisce.pannello(8.6, 8.6*k, e*10.6, T.h - .62, s*(T.z - .07), ry);
      // tabellone: punti e velocità del servizio, a sinistra di chi guarda quel fondo
      const bx = s*-11.2, bw = 3, bh = bw*TABELLONE.h/TABELLONE.w;
      tabelloni.pannello(bw, bh, bx, 2.05, s*(T.z - .2), ry);
      fermi.scatola(bw + .16, bh + .16, .1, C.cima, bx, 2.05, s*(T.z - .13));
      // fioriere lungo il passaggio tra il muro e il telo
      for (const x of [-13, -7.8, -2.6, 2.6, 7.8, 13]){ fermi.scatola(2.4, .5, .7, C.fioriera ?? C.cima, x, .25, s*(T.z - .75)); ombre.scatola(x - 1.2, x + 1.2, 0, .5, s*(T.z - .75) - .35, s*(T.z - .75) + .35, .26, .3); }
      // strisce di contatto ai piedi del telo (le due facce) e del muro, dalla parte della piazza (B86)
      ombre.striscia(-T.mezzo, s*(T.z - .05), T.mezzo, s*(T.z - .05), .55, .3, -s).striscia(-T.mezzo, s*(T.z + .05), T.mezzo, s*(T.z + .05), .55, .26, s);
      const xo = W.x + W.spessore, zo = W.z + W.spessore;
      ombre.striscia(-xo, s*zo, xo, s*zo, .5, .3, s).striscia(s*xo, -zo, s*xo, zo, .5, .3, -s);
    }
  }
  // tabelloni: una tela sola per tutti e due, ridisegnata quando cambia il punteggio o la velocità
  const tavola = tela(TABELLONE.w, TABELLONE.h), tabTex = new THREE.CanvasTexture(tavola); tabTex.colorSpace = THREE.SRGBColorSpace; tabTex.anisotropy = ANISO; tabTex.name = 'aperto:tabellone';
  let punti = '0-0', velocita = '---';
  const ridisegna = () => { disegnaTabellone(tavola.getContext('2d'), TABELLONE.w, TABELLONE.h, punti, velocita); tabTex.needsUpdate = true; };
  ridisegna();
  mesh(tabelloni.fondi({ uv: true, colori: false }), new THREE.MeshBasicMaterial({ map: tabTex }));
  const setScore = txt => { txt = String(txt); if (txt !== punti){ punti = txt; ridisegna(); } };
  const setSpeed = kmh => { const t = Number.isFinite(kmh) ? String(Math.round(kmh)).padStart(3, '0') : '---'; if (t !== velocita){ velocita = t; ridisegna(); } };

  /* sedia dell'arbitro e panchine (sotto gli ombrelloni, se il tema li ha; stesso posto del palazzetto: UMPIRE), raccattapalle */
  const persone = mucchio();
  const persona = (x, z, ry, look, k = 1, y = 0) => persone.metti(standingGeometry({ hair: 0x2e2018, shoes: 0xf2f2f2, ...look }), null, x, y, z, { ry, scala: [k, k, k] });
  {
    const X = UMPIRE.x, top = 1.95, U = tema.ombrelloni;
    for (const ex of [-1, 1]) for (const ez of [-1, 1]) ombra.scatola(.07, top, .07, C.bianco, X + ex*.36, top/2, ez*.36, { rz: -ex*.09, rx: ez*.09 });
    ombra.scatola(.92, .08, .92, C.bianco, X, top, 0); ombra.scatola(.08, .62, .8, C.bianco, X + .42, top + .35, 0);
    for (let i = 1; i <= 5; i++) ombra.scatola(.06, .04, .6, C.bianco, X - .42 - (5 - i)*.03, i*top/6, 0);
    // (ombrelloni piccoli e verso il muro: la camera della moviola guarda il campo da questo lato, da sopra la tribuna)
    if (U) ombrellone(teli, X + .9, 0, { raggio: 1.05, alto: 3.6, a: U.arbitro[0], b: U.arbitro[1] });
    persona(X + .02, 0, -Math.PI/2, { shirt: 0xfffdf6, pants: 0x1b2f4a, pose: 'seduto', sleeves: true, hair: 0x3a2a20 }, .95, top + .06);
    UMPIRE.benchZ.forEach((z, i) => {
      ombra.scatola(.6, .08, 2.1, C.bianco, X + .95, .46, z); ombra.scatola(.08, .5, 2.1, C.bianco, X + 1.24, .75, z);
      for (const e of [-1, 1]) ombra.scatola(.5, .44, .08, C.bianco, X + .95, .22, z + e*.95);
      ombra.scatola(.5, .36, .5, tema.borse[i ? 1 : 0], X + .9, .18, z + (i ? 1.5 : -1.5));          // borsa frigo
      if (U) ombrellone(teli, X + 1.1, z, { raggio: 1.3, alto: 2.45, a: U.panchine[i][0], b: U.panchine[i][1] });
    });
    // raccattapalle: quattro in fondo davanti al muro, due all'altezza della rete dal lato opposto all'arbitro
    const capelli = [0x2e2018, 0xa9844f, 0x1a1412, 0x5a3a24, 0x6e4e33, 0x2e2018], R = tema.raccattapalle;
    let n = 0;
    for (const s of [-1, 1]) for (const e of [-1, 1]) persona(e*6.2, s*(W.z - .6), s > 0 ? Math.PI : 0, { shirt: R.shirt, pants: R.pants, hair: capelli[n++] }, .82);
    for (const e of [-1, 1]) persona(-(W.x - .7), e*1.3, Math.PI/2, { shirt: R.shirt, pants: R.pants, hair: capelli[n++] }, .82);
  }

  /* tribune basse scoperte sui due lati lunghi: gradoni, scale, parapetto, sedili colorati, pubblico */
  const posti = [], gente = [], TR = tema.tribuna;
  {
    const fondo = G.x + G.file*G.passo, alta = G.y0 + (G.file - 1)*G.alzata, tinte = TR.tinte;
    const settore = z => G.scale.filter(a => z > a).length;
    for (const s of [-1, 1]){
      for (let r = 0; r < G.file; r++){
        const x0 = G.x + r*G.passo, y = G.y0 + r*G.alzata;
        fermi.scatola(G.passo, y, 2*G.mezzoZ, TR.gradino, s*(x0 + G.passo/2), y/2, 0);
        // scale: passatoia e un mezzo gradino
        for (const a of G.scale){ fermi.scatola(G.passo, .02, G.largaScala, TR.passatoia, s*(x0 + G.passo/2), y + .01, a); if (r) fermi.scatola(G.passo/2, G.alzata/2, G.largaScala, TR.passatoia, s*(x0 - G.passo/4), y - G.alzata*.75, a); }
        for (let z = -G.mezzoZ + .45; z <= G.mezzoZ - .45; z += G.posto){
          if (G.scale.some(a => Math.abs(z - a) < G.largaScala/2 + .2)) continue;
          const p = { x: s*(x0 + G.passo*.5), y, z, ry: -s*Math.PI/2, tinta: tinte[(settore(z) + (s > 0 ? 0 : 2)) % tinte.length] };
          posti.push(p); if (caso() < .93) gente.push({ ...p });
        }
      }
      // ombra della tribuna a terra lungo il sole (i gradoni non stanno nella mappa delle ombre) e striscia di contatto ai
      // piedi del parapetto (B86)
      { const za = G.mezzoZ + .1, xa = s*(G.x - .12), xb = s*(fondo + .1), p = []; for (const z of [-za, za]) p.push([xa, 0, z], [xa, G.y0 + .42, z], [xb, alta + 1.1, z], [xb, 0, z]); ombre.solido(p, .34, 1.1); }
      ombre.striscia(s*(G.x - .12), -(G.mezzoZ + .1), s*(G.x - .12), G.mezzoZ + .1, .45, .3, s);
      // parapetto verso il campo con il corrimano, ringhiera in cima, fianchi chiusi
      fermi.scatola(.12, G.y0 + .35, 2*G.mezzoZ + .2, TR.parapetto, s*(G.x - .06), (G.y0 + .35)/2, 0);
      fermi.scatola(.16, .07, 2*G.mezzoZ + .24, C.cima, s*(G.x - .06), G.y0 + .385, 0);
      fermi.scatola(.1, 1.05, 2*G.mezzoZ + .2, TR.ringhiera, s*(fondo + .05), alta + .52, 0);
      fermi.scatola(.14, .07, 2*G.mezzoZ + .24, C.cima, s*(fondo + .05), alta + 1.08, 0);
      // dietro la tribuna: cartelloni con il nome (si vedono dal fondo opposto, sopra le teste; un tema con la tettoia
      // sulla tribuna li toglie: cartelliDietro false)
      const pan = GRAFICHE_GENERICHE['pannello-led.png'];
      if (TR.cartelliDietro !== false) for (const zz of [-12.5, 0, 12.5]){ const w = 5.2, h = w*pan.h/pan.w; cartelli.pannello(w, h, s*(fondo + 1.2), alta + 2.6, zz, s > 0 ? -Math.PI/2 : Math.PI/2); fermi.scatola(.1, h + .16, w + .16, C.cima, s*(fondo + 1.27), alta + 2.6, zz); for (const e of [-1, 1]) fermi.palo(.07, alta + 2.6, C.cima, s*(fondo + 1.36), 0, zz + e*2); }
    }
  }
  const dummy = new THREE.Object3D(), tinta = new THREE.Color();
  {
    const im = new THREE.InstancedMesh(seatGeometry(), new THREE.MeshLambertMaterial(), posti.length); im.name = 'NatpfSedili';
    posti.forEach((p, i) => { dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(0, p.ry, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); im.setColorAt(i, tinta.set(p.tinta)); });
    group.add(im);
  }
  // Pubblico: la figura seduta e lo shader del palazzetto (colori dei pezzi, braccia alzate e salti col tifo), con maglie
  // dai colori pieni; chi tiene alzato un telefono o una bandierina sta in una seconda mesh piccolissima
  let crowd = null;
  {
    for (let i = gente.length - 1; i > 0; i--){ const j = Math.floor(caso()*(i + 1)); [gente[i], gente[j]] = [gente[j], gente[i]]; }
    const [fG, fW, fR] = TR.bandierine;
    const U = { uTime: { value: 0 }, uCheer: { value: 0 }, uPantsA: { value: new THREE.Color(0x26415f) }, uPantsB: { value: new THREE.Color(0xe9dcc3) },
      uPhone: { value: new THREE.Color(0xf2f6ff) }, uFlagG: { value: new THREE.Color(fG) }, uFlagW: { value: new THREE.Color(fW) }, uFlagR: { value: new THREE.Color(fR) } };
    const mat = crowdMaterial(U);
    const maglie = TR.maglie;
    const capelli = [0x1a1412, 0x2e2018, 0x2e2018, 0x4a3222, 0x6e4e33, 0xa9844f, 0xd2b47a, 0x7a3a22, 0x8a8a8a, 0xc9c9c9, ...TR.cappellini];   // gli ultimi tre: cappellini
    const pelli = [0xf1c9a8, 0xf1c9a8, 0xe0ac88, 0xe0ac88, 0xc68863, 0x9a6444, 0x6b4430];
    const tenuti = [];
    const riempi = (im, lista, propri) => {
      const N = lista.length, geo = im.geometry, skinA = new Float32Array(N*3), hairA = new Float32Array(N*3), misc = new Float32Array(N*4), seed = new Float32Array(N);
      geo.setAttribute('aSkin', new THREE.InstancedBufferAttribute(skinA, 3)); geo.setAttribute('aHair', new THREE.InstancedBufferAttribute(hairA, 3));
      geo.setAttribute('aMisc', new THREE.InstancedBufferAttribute(misc, 4)); geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1));
      lista.forEach((p, i) => {
        dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(0, p.gira, 0); dummy.scale.setScalar(p.k); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
        im.setColorAt(i, tinta.set(p.maglia)); tinta.set(p.pelle).toArray(skinA, i*3); tinta.set(p.capelli).toArray(hairA, i*3);
        misc.set(p.misc, i*4); seed[i] = p.seme;
        if (propri && p.misc[3]) tenuti.push(p);
      });
      return im;
    };
    gente.forEach((p, i) => {
      const u = caso(), oggetto = u < .03 ? 1 : u < .075 ? 2 : 0;
      Object.assign(p, { rango: i, k: .93 + caso()*.12, gira: p.ry + (caso() - .5)*.3, seme: caso()*100, maglia: scegli(maglie), pelle: scegli(pelli), capelli: scegli(capelli),
        misc: [caso(), caso() < .25 ? 1 : 0, oggetto || u < .1 ? 1 : u < .45 ? .5 : 0, oggetto] });
    });
    const im = riempi(new THREE.InstancedMesh(crowdGeometry(Math.min(quality, LQ.quality) >= .75 ? 'medio' : 'leggero'), mat, gente.length), gente, true); im.name = 'NatpfPubblico'; group.add(im);
    const oggetti = riempi(new THREE.InstancedMesh(crowdGeometry('oggetti'), mat, tenuti.length), tenuti, false); oggetti.name = 'NatpfPubblicoOggetti'; group.add(oggetti);
    const loro = tenuti.map((_, i) => { const m = new THREE.Matrix4(); oggetti.getMatrixAt(i, m); return m; }), zero = new THREE.Matrix4().makeScale(0, 0, 0);
    crowd = {
      persone: gente.length,
      set visible(v){ im.visible = oggetti.visible = v; },
      density(k){ im.count = Math.round(gente.length*k); tenuti.forEach((p, i) => oggetti.setMatrixAt(i, p.rango < im.count ? loro[i] : zero)); oggetti.instanceMatrix.needsUpdate = true; },
    };
    updaters.push((t, cheer) => { U.uTime.value = t; U.uCheer.value = cheer; });
  }

  /* intorno: quello che è solo di questo campo (piante, tavolini, bandierine, palazzi…), dal tema */
  const stendardi = mucchio();
  const V = new THREE.Vector3(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3(), M4 = new THREE.Matrix4();
  // chiome e siepi (B86): ciuffi con le bozze (lisci nel livello Alto), più scuri in basso, foglie calcolate
  const fogliame = (o = {}, ampiezza) => conFogliame(new THREE.MeshLambertMaterial({ vertexColors: true, ...o }), { rumore, dettaglio, ampiezza });
  tema.decoro({
    C, G, W, T, group, tema, caso, scegli, tex, grafica, mesh, fermi, ombra, teli, persone, strisce, cartelli, stendardi, updaters, tinta,
    ombre, rumore, dettaglio, liscio, fogliame, ciuffo: () => geometriaCiuffo({ liscia: liscio }),
    fondoTrib: G.x + G.file*G.passo,
    // tante copie di una geometria (piante, siepi): posa(p) mette V (posizione), Q (rotazione), Sc (scala) e tinta
    istanze(geo, mat, lista, nome, posa){
      const im = new THREE.InstancedMesh(geo, mat, lista.length); im.name = nome;
      lista.forEach((p, i) => { posa(p, V, Q, Sc); im.setMatrixAt(i, M4.compose(V, Q, Sc)); im.setColorAt(i, tinta); });
      group.add(im); return im;
    },
  });

  /* le mesh fuse */
  const lambert = o => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
  // (B86: grana in coordinate del mondo e occlusione di contatto alla base delle facce in piedi)
  mesh(fermi.fondi(), conDettaglioFermi(lambert(), { rumore, dettaglio, ampiezza: .1 }), { riceve: true }).name = 'NatpfApertoFermi';
  mesh(ombra.fondi(), conDettaglioFermi(lambert(), { rumore, dettaglio, ampiezza: .05 }), { ombra: true, riceve: true }).name = 'NatpfApertoOmbra';
  if (ombre.pezzi) mesh(ombre.fondi(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }), { ordine: 1 }).name = 'NatpfOmbreFinte';
  if (teli.pezzi) mesh(teli.fondi(), lambert({ side: THREE.DoubleSide }), { ombra: true }).name = 'NatpfOmbrelloni';
  mesh(persone.fondi(), lambert(), { ombra: true }).name = 'NatpfPersone';
  mesh(strisce.fondi({ uv: true, colori: false }), new THREE.MeshBasicMaterial({ map: grafica('nitto-atp-finals.png', TL.chiaro), transparent: true, depthWrite: false }), { ordine: 1 }).name = 'NatpfScritteMuro';
  mesh(cartelli.fondi({ uv: true, colori: false }), new THREE.MeshBasicMaterial({ map: grafica('pannello-led.png', TL.cartelli) })).name = 'NatpfCartelloni';
  if (stendardi.pezzi) mesh(stendardi.fondi({ uv: true, colori: false }), new THREE.MeshBasicMaterial({ map: grafica('stendardo.png', TL.stendardi) })).name = 'NatpfStendardi';

  return {
    group, setScore, setSpeed, setViewer, campo: tema.id, livello: LQ.livello,
    // B86: dettaglio delle superfici (1…3) senza ricostruire il campo (il controllo dei fotogrammi scende di livello)
    impostaDettaglio(n){ dettaglio.value = Math.max(1, Math.min(3, Math.round(n) || 1)); },
    get persone(){ return crowd.persone; },
    setDensity(k){ crowd.density(Math.max(.1, Math.min(1, k))); },
    // tribune vuote (campo d'allenamento)
    setCrowd(visible){ crowd.visible = !!visible; },
    update(t, cheer = 0){ for (const f of updaters) f(t, cheer); },
  };
}

// Intorno al campo turchese (B80): siepi, cipressi, alberi, palme, tavolini con gli ombrelloni, bandierine e stendardi
// (lo stesso codice di prima, nello stesso ordine)
function decoroTurchese({ C, G, T, caso, scegli, mesh, fermi, teli, stendardi, updaters, istanze, tinta, fondoTrib, ombre, ciuffo, fogliame, liscio }){
  /* verde: siepi e fiori (batuffoli), cipressi dietro i teli, alberi e palme attorno */
  {
    const batuffoli = [], alberi = [], palme = [];
    const verdi = [C.siepe, 0x389f4a, 0x2b8a40, 0x44ab52], fiori = [C.corallo, C.giallo, C.rosa, C.bianco, C.arancio];
    // siepe dietro le tribune e ai lati del telo
    for (const s of [-1, 1]){
      for (let z = -25; z <= 25; z += 1.5) batuffoli.push({ x: s*(fondoTrib + 2.6 + caso()*.3), y: .75, z, sx: 1.15, sy: .95 + caso()*.25, c: scegli(verdi) });
      for (const e of [-1, 1]) for (let x = T.mezzo + .9; x <= fondoTrib + 2; x += 1.5) batuffoli.push({ x: e*x, y: .75, z: s*(T.z + .2), sx: 1.15, sy: .95 + caso()*.25, c: scegli(verdi) });
      // cipressi fitti dietro il telo: una parete verde scura alta 11–14 m, dietro la palla alta (dalla prima persona
      // copre fino a 15° sopra l'orizzonte; più su c'è il cielo pieno)
      for (let x = -T.mezzo - 4; x <= T.mezzo + 4; x += 2.1){ const h = 5.8 + caso()*1.2; batuffoli.push({ x: x + (caso() - .5)*.5, y: h*.96, z: s*(T.z + 3 + caso()*1.2), sx: 1.35 + caso()*.25, sy: h, c: scegli([C.cipresso, 0x1b6b40, 0x145535]) }); }
      // fiori nelle fioriere
      for (const x of [-13, -7.8, -2.6, 2.6, 7.8, 13]) for (let i = 0; i < 5; i++) batuffoli.push({ x: x - .9 + i*.45, y: .62 + caso()*.08, z: s*(T.z - .75) + (caso() - .5)*.2, sx: .27, sy: .24, c: scegli(fiori) });
    }
    // alberi e palme: file dietro le siepi e sparsi sul prato (mai tra il campo e la camera)
    const occupato = (x, z) => Math.abs(x) < fondoTrib + 4.5 && Math.abs(z) < T.z + 2.5;
    for (const s of [-1, 1]){
      for (let z = -30; z <= 30; z += 7.5){ palme.push({ x: s*(fondoTrib + 5.2 + caso()), z: z + (caso() - .5)*2 }); alberi.push({ x: s*(fondoTrib + 9 + caso()*2), z: z + 3.6 + (caso() - .5)*2 }); }
      for (const e of [-1, 1]) palme.push({ x: e*(T.mezzo + 3.4), z: s*(T.z + 1.2) }, { x: e*(T.mezzo + 8), z: s*(T.z + 6) });
    }
    for (let i = 0; i < 46; i++){ const a = caso()*Math.PI*2, r = 44 + caso()*60, x = Math.cos(a)*r, z = Math.sin(a)*r; if (!occupato(x, z)) (caso() < .3 ? palme : alberi).push({ x, z }); }
    const SU = new THREE.Vector3(0, 1, 0);
    // ombre finte sotto alberi e palme (B86: nella mesh delle ombre a terra, con il bordo morbido)
    for (const p of alberi){ p.k = .9 + caso()*.75; ombre.macchia(p.x, p.z, 3.4*p.k, 1.9*p.k, .34, 0x123524); }
    for (const p of palme){ p.k = .85 + caso()*.45; ombre.macchia(p.x, p.z, 5.6*p.k, 1.7*p.k, .3, 0x123524); }
    istanze(ciuffo(), fogliame(), batuffoli, 'NatpfSiepi', (p, V, Q, S) => { V.set(p.x, p.y, p.z); Q.identity(); S.set(p.sx, p.sy, p.sx); tinta.set(p.c); });
    // (chiaro o scuro di poco: i colori veri stanno nei vertici)
    const sfuma = () => tinta.setScalar(.84 + caso()*.16);
    istanze(alberoGeometria({ liscio }), fogliame(), alberi, 'NatpfAlberi', (p, V, Q, S) => { const k = p.k; V.set(p.x, 0, p.z); Q.setFromAxisAngle(SU, caso()*6.28); S.set(k, k*(.9 + caso()*.25), k); sfuma(); });
    istanze(palmaGeometria(), fogliame({ side: THREE.DoubleSide }, .2), palme, 'NatpfPalme', (p, V, Q, S) => { const k = p.k; V.set(p.x, 0, p.z); Q.setFromAxisAngle(SU, caso()*6.28); S.set(k, k, k); sfuma(); });
  }

  /* tavolini con gli ombrelloni nei quattro angoli della piazza */
  {
    const coppie = [[C.corallo, C.bianco], [C.giallo, C.bianco], [C.turchese, C.bianco], [C.rosa, C.bianco], [C.arancio, C.bianco]];
    let n = 0;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const [dx, dz] of [[15.2, 22.4], [18.6, 24.6], [15.6, 25.6]]){
      const x = sx*dx, z = sz*dz, [a, b] = coppie[n++ % coppie.length];
      ombrellone(teli, x, z, { raggio: 1.5, alto: 2.55, a, b });
      fermi.metti(new THREE.CylinderGeometry(.45, .45, .05, 10), C.cima, x, .74, z); fermi.palo(.05, .72, C.cima, x, 0, z);
      for (const g of [.6, 2.7, 4.8]) fermi.scatola(.34, .45, .34, a, x + Math.cos(g)*.85, .225, z + Math.sin(g)*.85);
    }
  }

  /* bandierine a festone tra i pali, tutt'attorno; stendardi con il nome sui pali più alti */
  {
    const fondoTrib2 = G.x + G.file*G.passo + .9, H = MISURE_APERTO.pali, zt = T.z + .7;
    const giro = [[fondoTrib2, -G.mezzoZ - 1], [fondoTrib2, 0], [fondoTrib2, G.mezzoZ + 1], [T.mezzo + .6, zt], [-T.mezzo - .6, zt], [-fondoTrib2, G.mezzoZ + 1], [-fondoTrib2, 0], [-fondoTrib2, -G.mezzoZ - 1], [-T.mezzo - .6, -zt], [T.mezzo + .6, -zt]];
    bandierine({ giro, H, colori: [C.corallo, C.giallo, C.bianco, C.turchese, C.rosa, C.arancio], pomello: C.giallo, cima: C.cima, fermi, stendardi, mesh, updaters,
      stendardo: (x0, z0) => Math.abs(z0) < 1 ? 'lato' : Math.abs(z0) > 20 ? 'fondo' : null });
  }
}

// bandierine a festone tra i pali del giro (una mesh, le punte si muovono nello shader); stendardo(x0, z0) dice se accanto
// a quel palo va uno stendardo con il nome ('lato': verso il campo dalle tribune, 'fondo': ai pali dei teli)
export function bandierine({ giro, H, colori, pomello, cima, fermi, stendardi, mesh, updaters, stendardo = () => null }){
  const cols = colori.map(c => new THREE.Color(c));
  const pos = [], col = [], punta = [];
  let k = 0;
  giro.forEach(([x0, z0], i) => {
    fermi.palo(.08, H, cima, x0, 0, z0); fermi.metti(new THREE.SphereGeometry(.14, 6, 4), pomello, x0, H + .1, z0);
    const [x1, z1] = giro[(i + 1) % giro.length], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L/.62)), cala = Math.min(1.3, L*.05);
    const filo = t => [x0 + (x1 - x0)*t, H - .1 - cala*4*t*(1 - t), z0 + (z1 - z0)*t];
    for (let j = 0; j < n; j++){
      const a = filo((j + .12)/n), b = filo((j + .88)/n), m = filo((j + .5)/n), c = cols[k++ % cols.length];
      pos.push(...a, ...b, m[0], m[1] - .52, m[2]); punta.push(0, 0, 1);
      for (let v = 0; v < 3; v++) col.push(c.r, c.g, c.b);
    }
    const dove = stendardo(x0, z0);
    if (dove === 'lato') stendardi.pannello(1.25, 1.25*512/300, x0, H - 1.4, z0 + .78, x0 > 0 ? -Math.PI/2 : Math.PI/2, { doppio: true });
    else if (dove === 'fondo') stendardi.pannello(1.25, 1.25*512/300, x0 + Math.sign(x0)*.78, H - 1.4, z0, z0 > 0 ? Math.PI : 0, { doppio: true });
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aPunta', new THREE.Float32BufferAttribute(punta, 1));
  const tempo = { value: 0 }, mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  // le punte si muovono appena, come con un filo di vento (tutto nello shader)
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTempo = tempo;
    sh.vertexShader = 'uniform float uTempo; attribute float aPunta;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 float onda = sin(uTempo*2.6 + position.x*.9 + position.z*.7);
 transformed.x += aPunta*onda*.09; transformed.z += aPunta*cos(uTempo*2.1 + position.x*.6 - position.z*.8)*.09; transformed.y += aPunta*abs(onda)*.05;`);
  };
  const b = mesh(g, mat); b.name = 'NatpfBandierine'; b.frustumCulled = false;
  updaters.push(t => { tempo.value = t; });
  return b;
}
