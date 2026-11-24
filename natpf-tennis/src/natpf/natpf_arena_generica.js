// B79.8 · Arena del gioco generico con il NOME DEL GIOCO (decisione dell'utente del 23/11/2026: «cartelloni e schermi
// con Tennis Simulator fatti nel codice, nessun logo di terzi, nessun file pesante»).
// L'arena è una sola (site/js/tennis/arena.js) e porta le grafiche dell'evento come immagini con il nome del file sulla
// texture. Senza il pacchetto di un evento (natpf_edition.js, graficheArena() falso) ogni superficie che porta una di
// quelle immagini viene RIVESTITA con una grafica disegnata qui su una tela (CanvasTexture): stesse proporzioni del file
// che sostituisce (nessuna deformazione), stesso materiale (trasparenza, doppia faccia), stesso scorrimento (le fasce
// LED girano: la tela nuova usa lo stesso offset e la stessa ripetizione dell'originale). Solo testo e forme: il nome
// del gioco (edizione().nome), una palla da tennis, righe di campo. Nessun marchio, nessun file.
// L'oggetto tiene in userData.eventMaterial il materiale dell'evento (per rimetterlo: svestiArena).
// Disegni: funzioni pure su un contesto 2D (le provano i test con un contesto finto).
import * as THREE from 'three';

const FONT = '"Arial Black", "Segoe UI Black", "Helvetica Neue", Arial, system-ui, sans-serif';
const BLU = '#16329c', BLU_SCURO = '#081440', BLU_CHIARO = '#2f6dff', BIANCO = '#f4f7ff', PALLA = '#d9f23c';
// B80 · colori di una grafica: fondo in tre toni (alto, mezzo, basso), testo, palla, filetti. Di base il blu del
// palazzetto; il campo all'aperto (natpf_campo_aperto.js) passa i suoi a disegnaGrafica
export const COLORI_GRAFICA = Object.freeze({ alto: BLU_CHIARO, mezzo: BLU, basso: BLU_SCURO, testo: BIANCO, palla: PALLA, filo: BLU_CHIARO });
export const GENERICA_PREFISSO = 'generico:';   // nome delle texture disegnate qui: «generico:<file sostituito>»

// file dell'evento → tela che lo sostituisce (lato in pixel con le proporzioni del file; tipo di disegno)
export const GRAFICHE_GENERICHE = Object.freeze({
  'torino.png':           Object.freeze({ w: 1024, h: 290, tipo: 'riga' }),        // scritta sul fuori campo (1360 × 385)
  'rete-logo.png':        Object.freeze({ w: 512, h: 410, tipo: 'pila' }),         // sulla rete, vicino ai pali (1024 × 820)
  'nitto-atp-finals.png': Object.freeze({ w: 1024, h: 105, tipo: 'riga', palla: true }), // muro di fondo (2048 × 210)
  'logo-impilato.png':    Object.freeze({ w: 512, h: 410, tipo: 'pila' }),         // muro dei lati lunghi (1024 × 820)
  'esports.png':          Object.freeze({ w: 512, h: 265, tipo: 'palla' }),        // muro: la sola palla (1024 × 530)
  'esports-piccolo.png':  Object.freeze({ w: 512, h: 133, tipo: 'riga' }),         // sopra i maxischermi (1024 × 266)
  'pannello-led.png':     Object.freeze({ w: 512, h: 268, tipo: 'pannello' }),     // pannelli LED degli angoli, cubo (1024 × 536)
  'fascia-led.png':       Object.freeze({ w: 1024, h: 101, tipo: 'fascia' }),      // anello LED e anello del cubo (2048 × 202)
  'maxischermo.png':      Object.freeze({ w: 800, h: 468, tipo: 'schermo' }),      // maxischermi di fondo (1600 × 935)
  'stendardo.png':        Object.freeze({ w: 300, h: 512, tipo: 'stendardo' }),    // stendardi appesi (600 × 1024)
});
// le due metà del nome («Tennis Simulator» → TENNIS / SIMULATOR; un nome di una parola sola resta su una riga)
export function righeDelNome(nome = ''){
  const p = String(nome).trim().toUpperCase().split(/\s+/).filter(Boolean);
  if (p.length < 2) return [p[0] || ''];
  const meta = Math.ceil(p.length/2);
  return [p.slice(0, meta).join(' '), p.slice(meta).join(' ')];
}

/* ---------- disegni (funzioni pure sul contesto 2D) ---------- */
let K = COLORI_GRAFICA;   // colori del disegno in corso (disegnaGrafica li mette e li toglie)
// testo centrato in (cx, cy) che sta in maxW × maxH: il corpo scende finché la riga entra
function scritta(x, testo, cx, cy, maxW, maxH, { colore = K.testo, corsivo = true } = {}){
  let px = Math.max(8, Math.floor(maxH));
  const font = () => `${corsivo ? 'italic ' : ''}900 ${px}px ${FONT}`;
  x.font = font();
  const larga = x.measureText(testo).width || 1;
  if (larga > maxW){ px = Math.max(8, Math.floor(px*maxW/larga)); x.font = font(); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = colore;
  x.fillText(testo, cx, cy);
  return px;
}
function palla(x, cx, cy, r){
  x.fillStyle = K.palla; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI*2); x.fill();
  x.strokeStyle = K.testo; x.lineWidth = Math.max(2, r*.13); x.lineCap = 'round';
  x.save(); x.beginPath(); x.arc(cx, cy, r, 0, Math.PI*2); x.clip();
  x.beginPath(); x.arc(cx - r*1.15, cy, r*.95, -Math.PI/2.4, Math.PI/2.4); x.stroke();
  x.beginPath(); x.arc(cx + r*1.15, cy, r*.95, Math.PI - Math.PI/2.4, Math.PI + Math.PI/2.4); x.stroke();
  x.restore();
}
function fondo(x, W, H, { verticale = true } = {}){
  const g = x.createLinearGradient(0, 0, verticale ? 0 : W, verticale ? H : 0);
  g.addColorStop(0, K.alto); g.addColorStop(.55, K.mezzo); g.addColorStop(1, K.basso);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
}
const DISEGNI = {
  // una riga, fondo trasparente (campo, muro, sopra i maxischermi)
  riga(x, W, H, nome, v){
    const testo = righeDelNome(nome).join(' ');
    if (!v.palla) return void scritta(x, testo, W/2, H/2, W*.96, H*.78);
    const r = H*.36; palla(x, r + H*.1, H/2, r);
    scritta(x, testo, (W + 2*r + H*.2)/2, H/2, W - 2*r - H*.5, H*.8);
  },
  // due righe, fondo trasparente (rete, muro dei lati lunghi)
  pila(x, W, H, nome){
    const r = righeDelNome(nome);
    if (r.length < 2) return void scritta(x, r[0], W/2, H/2, W*.94, H*.5);
    scritta(x, r[0], W/2, H*.33, W*.94, H*.4); scritta(x, r[1], W/2, H*.7, W*.94, H*.4);
  },
  // la sola palla (muro, tra una scritta e l'altra)
  palla(x, W, H){ palla(x, W/2, H/2, H*.4); },
  // pannello LED pieno: fondo blu, due righe, palla
  pannello(x, W, H, nome){
    fondo(x, W, H);
    const r = righeDelNome(nome);
    palla(x, W*.14, H*.5, H*.2);
    scritta(x, r[0], W*.61, r[1] ? H*.36 : H*.5, W*.66, H*.34);
    if (r[1]) scritta(x, r[1], W*.61, H*.68, W*.66, H*.34);
  },
  // fascia LED che scorre: il nome ripetuto a passo costante (la tela si ripete senza salti)
  fascia(x, W, H, nome){
    x.fillStyle = K.basso; x.fillRect(0, 0, W, H);
    x.fillStyle = K.filo; x.fillRect(0, 0, W, H*.06); x.fillRect(0, H*.94, W, H*.06);
    const testo = righeDelNome(nome).join(' '), n = 2, passo = W/n;
    for (let i = 0; i < n; i++){ palla(x, i*passo + H*.5, H/2, H*.26); scritta(x, testo, i*passo + passo/2 + H*.25, H/2, passo - H*1.4, H*.6); }
  },
  // maxischermo: campo stilizzato e il nome grande
  schermo(x, W, H, nome){
    fondo(x, W, H);
    x.strokeStyle = 'rgba(244,247,255,.28)'; x.lineWidth = Math.max(2, H*.012);
    x.strokeRect(W*.08, H*.1, W*.84, H*.8);
    x.beginPath(); x.moveTo(W*.5, H*.1); x.lineTo(W*.5, H*.9); x.moveTo(W*.08, H*.5); x.lineTo(W*.92, H*.5); x.stroke();
    const r = righeDelNome(nome);
    scritta(x, r[0], W/2, r[1] ? H*.36 : H*.5, W*.76, H*.3);
    if (r[1]) scritta(x, r[1], W/2, H*.66, W*.76, H*.3);
    palla(x, W*.86, H*.2, H*.07);
  },
  // stendardo verticale: palla in alto, le due righe sotto
  stendardo(x, W, H, nome){
    fondo(x, W, H);
    x.fillStyle = K.filo; x.fillRect(0, 0, W, H*.02); x.fillRect(0, H*.98, W, H*.02);
    palla(x, W/2, H*.27, W*.26);
    const r = righeDelNome(nome);
    scritta(x, r[0], W/2, H*.58, W*.86, H*.14);
    if (r[1]) scritta(x, r[1], W/2, H*.72, W*.86, H*.14);
  },
};
// disegna sul contesto la grafica che sostituisce «file»; false se il file non è tra quelli dell'evento
// (colori: di base quelli blu del palazzetto, COLORI_GRAFICA; B80: il campo all'aperto passa i suoi)
export function disegnaGrafica(x, file, nome, colori = COLORI_GRAFICA){
  const v = GRAFICHE_GENERICHE[file]; if (!v || !x) return false;
  x.clearRect(0, 0, v.w, v.h);
  K = { ...COLORI_GRAFICA, ...colori };
  try { DISEGNI[v.tipo](x, v.w, v.h, nome, v); } finally { K = COLORI_GRAFICA; }
  return true;
}

/* ---------- vestizione dell'arena ---------- */
const telaDelBrowser = (w, h) => { const c = globalThis.document.createElement('canvas'); c.width = w; c.height = h; return c; };
// Riveste ogni oggetto del gruppo che porta una grafica dell'evento. tela(w, h) sostituibile nelle prove.
// Dà { vestiti, tele }: oggetti rivestiti e tele disegnate (una per file e per impostazione di ripetizione).
export function vestiArenaGenerica(group, { nome = 'Tennis Simulator', tela = telaDelBrowser } = {}){
  const perTexture = new Map(), perMateriale = new Map();
  let vestiti = 0;
  group?.traverse?.(o => {
    const mat = o.material, map = mat?.map, file = map?.name, v = GRAFICHE_GENERICHE[file];
    if (!v) return;
    let nuova = perTexture.get(map);
    if (!nuova){
      const c = tela(v.w, v.h);
      disegnaGrafica(c.getContext('2d'), file, nome);
      nuova = new THREE.CanvasTexture(c);
      nuova.name = GENERICA_PREFISSO + file; nuova.colorSpace = map.colorSpace; nuova.anisotropy = map.anisotropy;
      nuova.wrapS = map.wrapS; nuova.wrapT = map.wrapT;
      // stesso scorrimento e stessa ripetizione dell'originale: arena.js continua a muovere l'offset dell'immagine
      // dell'evento, e la tela lo segue perché è lo stesso oggetto
      nuova.offset = map.offset; nuova.repeat = map.repeat;
      perTexture.set(map, nuova);
    }
    let m = perMateriale.get(mat);
    if (!m){ m = mat.clone(); m.map = nuova; m.needsUpdate = true; perMateriale.set(mat, m); }
    o.userData.eventMaterial = mat; o.material = m; vestiti++;
  });
  return { vestiti, tele: perTexture.size };
}
// rimette le grafiche dell'evento (per le prove e per chi cambia edizione senza ricaricare)
export function svestiArena(group){
  let n = 0;
  group?.traverse?.(o => { if (o.userData?.eventMaterial){ o.material = o.userData.eventMaterial; delete o.userData.eventMaterial; n++; } });
  return n;
}
