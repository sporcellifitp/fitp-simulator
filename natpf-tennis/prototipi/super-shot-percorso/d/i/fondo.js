// I · Studio · fondo: lo studio del colore del personaggio, a zone (una sola di solito; due in Pronti e In due qui), con il
// nome gigante tono su tono. Quando il colore di una zona cambia, il nuovo scorre sopra il vecchio con un clip-path (0,42 s)
// dal lato da cui arriva il personaggio: niente salti. Le variabili --c/--n/--studio della TV seguono il colore principale.
import { studio, nomeDi, ORDINE, ricorda, corpo, dimentica } from './comune.js';
import { POS, vetrina } from './scena.js';
import { scena3d } from './comune.js';

// ---- nome gigante: corpo calcolato perché stia nella larghezza (o altezza, se verticale) data ----
function nomeHTML(testo, n){
  const alto = n.v ? 300 : 360;
  return `<div class="i-nomeg${n.v ? ' v' : ''}" data-nome="${testo}" data-max="${n.max}" data-alto="${alto}" style="left:${n.cx}px;top:${n.cy}px;font-size:${corpo(testo, n.max, alto, 140)}px">${testo}</div>`;
}
// a caratteri caricati, i nomi già a schermo prendono il corpo giusto
try { document.fonts?.ready?.then(() => { dimentica(); document.querySelectorAll('#tv.dir-i .i-nomeg[data-nome]').forEach(el => { el.style.fontSize = corpo(el.dataset.nome, +el.dataset.max, +el.dataset.alto, 140) + 'px'; }); }); } catch {}

// ---- zone di ogni schermata (coordinate della TV; il nome è relativo alla zona) ----
export function vincitore(S){ const u = S.ultima || {}; return u.modo === 'lezione' || u.vinta !== false ? (u.io || S.io) : (u.avversario || S.avversario); }
function zone(nome, S){
  const largo = { cx: 600, cy: 640, max: 960 };
  switch (nome){
    case 'personaggio': case 'spogliatoio': return [{ k: 'A', x: 0, w: 1920, id: S.anteprima, nome: largo }];
    case 'fine': return [{ k: 'A', x: 0, w: 1920, id: vincitore(S), nome: largo }];
    case 'classifiche': return [{ k: 'A', x: 0, w: 1920, id: S.io, nome: { cx: 430, cy: 640, max: 800 } }];
    case 'pronti': return [
      { k: 'A', x: 0, w: 1920, id: S.io, nome: { cx: 118, cy: 560, max: 940, v: true } },
      { k: 'B', x: 590, w: 490, id: S.avversario, nome: { cx: 400, cy: 560, max: 940, v: true } }];
    case 'indue': return [
      { k: 'A', x: 0, w: 960, id: S.io, nome: { cx: 480, cy: 600, max: 820 } },
      { k: 'B', x: 960, w: 960, id: S.p2 === 'pronto' ? S.avversario : 'vuoto', nome: { cx: 480, cy: 600, max: 820 } }];
    case 'partita': case 'pausa': return [{ k: 'A', x: 0, w: 1920, id: S.io, nome: null }];
    default: return [{ k: 'A', x: 0, w: 1920, id: S.io, nome: largo }];
  }
}

function strato(z, id, anim = ''){
  if (id === 'vuoto') return `<div class="i-strato vuoto ${anim}" data-id="vuoto"></div>`;
  const s = studio(id);
  return `<div class="i-strato ${anim}" data-id="${id}" style="--c:${s.c};--n:${s.n}">${z.nome ? nomeHTML(nomeDi(id), z.nome) : ''}</div>`;
}
// verso del cambio: +1 se il nuovo viene dopo nell'ordine delle frecce (entra da destra), -1 se prima
function verso(da, a){
  if (da === 'vuoto' || a === 'vuoto') return 1;
  const n = ORDINE.length, d = (ORDINE.indexOf(a) - ORDINE.indexOf(da) + n)%n;
  return d <= n/2 ? 1 : -1;
}
const ridotto = () => !!document.getElementById('tv')?.classList.contains('ridotto');
const vars = id => { const s = studio(id); return `#tv.dir-i{--c:${s.c};--n:${s.n};--studio:${s.c}}`; };

let prima = new Map(), geometria = new Map(), ultimaSch = '', ultimaCat = '';   // zona → colore mostrato, zona → schermata
export let ultimoVerso = 1;

export function fondo(nome, S){
  ricorda(S);
  const zs = zone(nome, S), ora = new Map(), html = [];
  for (const z of zs){
    const prec = prima.get(z.k), stessa = geometria.get(z.k) === nome || z.k === 'A';
    let strati = strato(z, z.id);
    if (prec && prec !== z.id && stessa && !ridotto()){
      const d = verso(prec, z.id); ultimoVerso = d;
      strati = strato(z, prec) + strato(z, z.id, d > 0 ? 'da-destra' : 'da-sinistra');
    }
    html.push(`<div class="i-zona" data-zona="${z.k}" style="left:${z.x}px;width:${z.w}px">${strati}</div>`);
    ora.set(z.k, z.id); geometria.set(z.k, nome);
  }
  prima = ora;
  // Spogliatoio: al cambio di categoria il personaggio si gira (la scena non si ridisegna)
  if (nome === 'spogliatoio' && ultimaSch === 'spogliatoio' && ultimaCat !== S.categoria){
    const v = vetrina(S.categoria), sc = scena3d();
    if (sc){ sc.stato(0, v.stato); sc.sposta(0, POS.x, POS.z, 600, v.ry); }
  }
  // In due qui: quando il secondo telefono si collega entra il Giocatore 2 (la scena non si ridisegna da sola)
  if (nome === 'indue'){
    const sc = scena3d(), vis = S.p2 === 'pronto';
    if (sc && ultimaSch === 'indue') queueMicrotask(() => { sc.mostra(1, vis); if (vis) sc.stato(1, 'pronto'); });
  }
  ultimaSch = nome; ultimaCat = S.categoria;
  const principale = zs[0].id === 'vuoto' ? S.io : zs[0].id;
  return `<style data-i-vars>${vars(principale)}</style><div class="i-fondo" data-sch="${nome}">${html.join('')}</div>`;
}

// cambio di colore senza ridisegno (scelta del personaggio: il fuoco sui riquadri cambia l'anteprima)
function tingi(tv, k, id, S){
  const zona = tv.querySelector(`.i-fondo [data-zona="${k}"]`); if (!zona) return;
  const ultimo = zona.lastElementChild; const prec = ultimo?.dataset.id;
  if (prec === id) return;
  const nome = tv.querySelector('.i-fondo')?.dataset.sch || 'menu';
  const z = zone(nome, { ...S, anteprima: id }).find(q => q.k === k) || { nome: null };
  const d = prec ? verso(prec, id) : 1; ultimoVerso = d;
  const r = ridotto();
  zona.insertAdjacentHTML('beforeend', strato(z, id, r ? '' : (d > 0 ? 'da-destra' : 'da-sinistra')));
  const nuovo = zona.lastElementChild;
  const pulisci = () => { while (nuovo.previousElementSibling) nuovo.previousElementSibling.remove(); };
  if (r) pulisci(); else { nuovo.addEventListener('animationend', pulisci, { once: true }); setTimeout(pulisci, 800); }
  prima.set(k, id);
  if (k === 'A'){ const st = tv.querySelector('style[data-i-vars]'); if (st) st.textContent = vars(id); }
}

// il personaggio nuovo entra con un passo dal lato da cui arriva il colore (quando il modello è pronto)
let passoN = 0;
function passo(sc, id, d){
  if (ridotto() || !sc) return;
  const n = ++passoN; let giri = 0;
  const prova = () => {
    if (n !== passoN) return;
    const a = sc.attore(0);
    if (!a || a.id !== id){ if (++giri < 90) requestAnimationFrame(prova); return; }
    sc.sposta(0, POS.x + d*0.5, POS.z, 0);
    requestAnimationFrame(() => { if (n === passoN) sc.sposta(0, POS.x, POS.z, 420); });
  };
  requestAnimationFrame(prova);
}

export function alPersonaggio(S, { sc, tv }){
  ricorda(S, sc);
  if (S.schermata === 'personaggio') tingi(tv, 'A', S.anteprima, S);
  if (['personaggio', 'menu', 'spogliatoio'].includes(S.schermata)) passo(sc, S.anteprima, ultimoVerso);
}
