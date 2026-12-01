// Super Shot · dieci direzioni · guscio della pagina di confronto.
// Galleria, menu dal vivo su una TV virtuale 1920 × 1080, puntatore con calamita (come il telefono), descrizione e scheda di
// stile di ogni direzione. Contratto di una direzione (file d/<lettera>.js, export default):
//   id, nome, idea (una riga per la galleria), font (parametri di Google Fonts), css (regole che iniziano con .dir-<id>)
//   fondo, sopra (HTML facoltativo dietro e davanti alla scena), menu(ctx) → HTML del menu, cursore (HTML facoltativo)
//   logo(variante) → HTML del logo ('menu', 'grande', 'piccolo', 'mono')
//   scena: configurazione di scena.js · avvio(ctx) facoltativo → funzione di pulizia
//   scheda: { fondo, inchiostro, palette:[{nome, hex, ruolo}], caratteri (HTML), componenti (HTML), icone (HTML),
//             superfici, movimento, loghi (HTML), telefono:{...} }
//   descrizione: { concetto, distintivi, carattere, riusciti, limiti, riferimenti:[{titolo, url}] }
// Nel menu: [data-t] = bersaglio del puntatore, [data-primo] = fuoco iniziale, [data-voce] = nome della voce.
import { creaScena, PERSONAGGI } from './scena.js';
import { icona } from './icone.js';

const LETTERE = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
const RIF_URL = 'https://claude.ai/artifact/JJMZxYnhQzNKvqAHuQYW7i';   // pagina dei riferimenti pubblicata (si riempie alla pubblicazione)
const $ = s => document.querySelector(s);
const moduli = new Map();
const carica = id => { if (!moduli.has(id)) moduli.set(id, import(`./d/${id}.js`).then(m => m.default).catch(e => { console.error('direzione', id, e); return null; })); return moduli.get(id); };

const tv = $('#tv'), wrap = $('#tv-wrap'), ui = $('#ui'), fondo = $('#fondo'), sopra = $('#sopra'), cursore = $('#cursore'), avviso = $('#avviso');
const sc = creaScena($('#scena'));
sc.dimensiona(1920, 1080);
let ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches;
let attuale = null, pulizia = null, scala = 1;
const stileDir = document.createElement('style'); stileDir.id = 'stile-dir'; document.head.appendChild(stileDir);
const fontCaricati = new Set();
function caricaFont(q){
  if (!q || fontCaricati.has(q)) return;
  fontCaricati.add(q);
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?${q}&display=swap`; document.head.appendChild(l);
}

// ---------- barra ----------
$('#lettere').innerHTML = LETTERE.map(l => `<button type="button" data-vai="${l}">${l.toUpperCase()}</button>`).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-vai]'); if (b){ location.hash = b.dataset.vai; } });
$('#movimento').addEventListener('click', () => { ridotto = !ridotto; applicaRidotto(); });
function applicaRidotto(){ $('#movimento').setAttribute('aria-pressed', ridotto); tv.classList.toggle('ridotto', ridotto); sc.ridotto(ridotto); }
applicaRidotto();
if (RIF_URL) $('#link-rif').href = RIF_URL; else $('#link-rif').hidden = true;

// ---------- scala della TV ----------
const FOTO = new URLSearchParams(location.search).has('foto');   // scatti per la galleria: TV a scala 1
if (FOTO){ Object.assign(wrap.style, { width: '1920px', height: '1080px', maxHeight: 'none', aspectRatio: 'auto', borderRadius: '0' }); document.querySelector('main').style.maxWidth = 'none'; }
function adatta(){
  if (FOTO){ scala = 1; tv.style.transform = 'none'; return; }
  // la TV entra intera nel riquadro (larghezza e altezza) ed è centrata: anche a schermo intero
  const r = wrap.getBoundingClientRect();
  if (!r.width || !r.height) return;
  scala = Math.min(r.width/1920, r.height/1080);
  const ox = (r.width - 1920*scala)/2, oy = (r.height - 1080*scala)/2;
  tv.style.transform = `translate(${ox}px, ${oy}px) scale(${scala})`;
}
addEventListener('resize', adatta);
document.addEventListener('fullscreenchange', () => requestAnimationFrame(adatta));
try { new ResizeObserver(adatta).observe(wrap); } catch {}
$('#intero').addEventListener('click', () => {
  try {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else wrap.requestFullscreen?.().catch(() => { avviso.textContent = 'Lo schermo intero non è disponibile qui: allarga la finestra del browser'; avviso.classList.add('su'); setTimeout(() => avviso.classList.remove('su'), 2200); });
  } catch {}
});

// ---------- galleria ----------
async function mostraGalleria(){
  const dirs = await Promise.all(LETTERE.map(carica));
  $('#galleria').innerHTML = dirs.map((d, i) => {
    const l = LETTERE[i];
    if (!d) return `<button type="button" class="carta" data-vai="${l}"><span class="t"><span class="l">${l.toUpperCase()}</span><span class="n">in costruzione</span></span></button>`;
    return `<button type="button" class="carta" data-vai="${l}"><img src="galleria/${l}.jpg" alt="Menu principale della direzione ${l.toUpperCase()} · ${d.nome}" loading="lazy" onerror="this.style.visibility='hidden'"><span class="t"><span class="l">${l.toUpperCase()}</span><span class="n">${d.nome}</span></span><p>${d.idea}</p></button>`;
  }).join('');
}

// ---------- vista dal vivo ----------
async function mostraDirezione(id){
  const d = await carica(id);
  if (!d){ ui.innerHTML = ''; return; }
  pulizia?.(); pulizia = null;
  attuale = d;
  $('#carica').classList.remove('via');
  caricaFont(d.font);
  stileDir.textContent = d.css || '';
  tv.className = `dir-${d.id}${ridotto ? ' ridotto' : ''}`;
  fondo.innerHTML = d.fondo || '';
  sopra.innerHTML = d.sopra || '';
  cursore.innerHTML = d.cursore || '<div class="cur-base"></div>';
  ui.innerHTML = d.menu({ icona, logo: v => d.logo(v) });
  descrizione(d); scheda(d);
  adatta();
  sc.avvia();
  const fatto = sc.imposta(d.scena || {});
  try { await document.fonts.ready; } catch {}
  fuocoIniziale();
  await fatto;
  if (attuale !== d) return;
  $('#carica').classList.add('via');
  pulizia = d.avvio?.({ tv, ui, sc, ridotto: () => ridotto }) || null;
  misura();
}

function descrizione(d){
  const x = d.descrizione || {};
  const rif = (x.riferimenti || []).map(r => `<a href="${r.url}" target="_blank" rel="noopener">${r.titolo}</a>`).join(' · ');
  $('#descr').innerHTML = `<h2><span>${d.id.toUpperCase()}</span> · ${d.nome}</h2>
    <dl>
      <div><dt>Concetto</dt><dd>${x.concetto || ''}</dd></div>
      <div><dt>Elementi distintivi</dt><dd>${x.distintivi || ''}</dd></div>
      <div><dt>Carattere</dt><dd>${x.carattere || ''}</dd></div>
      <div><dt>Più riuscito</dt><dd>${x.riusciti || ''}</dd></div>
      <div><dt>Limiti</dt><dd>${x.limiti || ''}</dd></div>
    </dl>
    ${rif ? `<p class="rif">Riferimenti: ${rif}</p>` : ''}`;
}

function telefono(t = {}){
  const v = { '--tel-bg': t.bg, '--tel-ink': t.ink, '--tel-pad': t.pad, '--tel-pad-ink': t.padInk, '--tel-ind': t.ind, '--tel-ind-ink': t.indInk,
    '--tel-acc': t.acc, '--tel-acc-ink': t.accInk, '--tel-font': t.font, '--tel-r': t.r, '--tel-r-piccolo': t.rPiccolo, '--tel-titolo': t.titolo, '--tel-ombra': t.ombra };
  const stile = Object.entries(v).filter(([, x]) => x).map(([k, x]) => `${k}:${x}`).join(';');
  return `<div class="tel" style="${stile}"><div class="sch">
    <div class="top">${t.logo || ''}<span class="stato">Telecomando</span></div>
    <div class="pad">${t.icona || ''}<b>Tocca per scegliere</b><small>Punta la TV per muovere il cursore. Tieni premuto per riportarlo al centro.</small></div>
    <div class="ind">‹ Indietro</div></div></div>`;
}
function scheda(d){
  const s = d.scheda || {};
  const pal = (s.palette || []).map(p => `<div class="sw"><i style="background:${p.hex}"></i><div><b>${p.nome}</b>${p.hex.toUpperCase()}<br>${p.ruolo || ''}</div></div>`).join('');
  $('#scheda').innerHTML = `<div class="dir-${d.id} scheda" style="background:${s.fondo || '#fff'}; color:${s.inchiostro || '#111'}">
    <div><h3>Logo</h3><div class="logo-grande" style="background:${s.fondoLogo || 'transparent'}">${d.logo('grande')}</div>${s.loghi ? `<div class="comp" style="margin-top:14px">${s.loghi}</div>` : ''}</div>
    <div><h3>Palette</h3><div class="pal">${pal}</div></div>
    <div><h3>Tipografia</h3><div class="caratteri">${s.caratteri || ''}</div></div>
    <div class="due"><div><h3>Pulsanti e componenti</h3><div class="comp">${s.componenti || ''}</div><h3 style="margin-top:24px">Icone</h3><div class="ico">${s.icone || ''}</div></div>
      <div><h3>Telecomando</h3>${telefono(s.telefono)}<p class="nota" style="max-width:230px; margin-top:8px">Stessa struttura del prototipo C, con i colori di questa direzione.</p></div></div>
    <div><h3>Superfici e decorazioni</h3><p class="nota">${s.superfici || ''}</p></div>
    <div><h3>Movimento</h3><p class="nota">${s.movimento || ''}</p></div>
  </div>`;
}

// ---------- puntatore con calamita ----------
let bersagli = [], fuoco = null, puntatore = { x: 960, y: 540, vis: false };
function misura(){
  const r = tv.getBoundingClientRect();
  bersagli = [...ui.querySelectorAll('[data-t]')].filter(el => el.offsetParent !== null).map(el => {
    const b = el.getBoundingClientRect();
    return { el, x: (b.left - r.left)/scala, y: (b.top - r.top)/scala, w: b.width/scala, h: b.height/scala };
  });
}
function metti(el){
  if (fuoco === el) return;
  fuoco?.classList.remove('fuoco'); fuoco = el; el?.classList.add('fuoco');
  tv.dataset.fuoco = el?.dataset.voce || '';
  attuale?.alFuoco?.(el, { sc, tv });
}
function fuocoIniziale(){ const p = ui.querySelector('[data-primo]') || ui.querySelector('[data-t]'); metti(p); }
function distanza(b, x, y){ const dx = Math.max(b.x - x, 0, x - (b.x + b.w)), dy = Math.max(b.y - y, 0, y - (b.y + b.h)); return Math.hypot(dx, dy); }
wrap.addEventListener('pointermove', e => {
  const r = tv.getBoundingClientRect();
  const x = (e.clientX - r.left)/scala, y = (e.clientY - r.top)/scala;
  let migliore = null, dm = 1e9;
  for (const b of bersagli){ const dd = distanza(b, x, y); if (dd < dm){ dm = dd; migliore = b; } }
  let cx = x, cy = y;
  if (migliore && dm < 70){
    metti(migliore.el);
    const tx = Math.min(Math.max(x, migliore.x + 24), migliore.x + migliore.w - 24), ty = migliore.y + migliore.h/2;
    const k = dm === 0 ? 0.18 : 0.4; cx = x + (tx - x)*k; cy = y + (ty - y)*k;
  }
  puntatore = { x: cx, y: cy, vis: true };
  cursore.style.transform = `translate(${cx}px, ${cy}px)`;
  tv.classList.add('puntatore');
  sc.mouse((x/1920 - 0.5)*2, -(y/1080 - 0.5)*2);
});
wrap.addEventListener('pointerleave', () => { tv.classList.remove('puntatore'); sc.mouse(0, 0); });
wrap.addEventListener('click', () => { if (fuoco) attiva(fuoco); });
addEventListener('keydown', e => {
  if ($('#vista-vivo').hidden) return;
  const dirs = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  if (dirs[e.key]){
    e.preventDefault(); tv.classList.remove('puntatore');
    if (!bersagli.length) misura();
    const da = bersagli.find(b => b.el === fuoco); if (!da){ fuocoIniziale(); return; }
    const [vx, vy] = dirs[e.key], cx = da.x + da.w/2, cy = da.y + da.h/2;
    let best = null, bs = 1e9;
    for (const b of bersagli){
      if (b === da) continue;
      const dx = b.x + b.w/2 - cx, dy = b.y + b.h/2 - cy, av = dx*vx + dy*vy;
      if (av <= 4) continue;
      const lat = Math.abs(dx*vy) + Math.abs(dy*vx), s = av + lat*2.2;
      if (s < bs){ bs = s; best = b; }
    }
    if (best) metti(best.el);
  } else if ((e.key === 'Enter' || e.key === ' ') && fuoco){ e.preventDefault(); attiva(fuoco); }
});
let timerAvviso = null;
function attiva(el){
  el.classList.add('premuto'); setTimeout(() => el.classList.remove('premuto'), 220);
  const voce = el.dataset.voce || el.textContent.trim().split('\n')[0];
  avviso.textContent = `«${voce}»: il prototipo si ferma al menu principale`;
  avviso.classList.add('su'); clearTimeout(timerAvviso); timerAvviso = setTimeout(() => avviso.classList.remove('su'), 1800);
  attuale?.alClic?.(el, { sc, tv });
}
setInterval(() => { if (!$('#vista-vivo').hidden) misura(); }, 400);

// ---------- viste ----------
async function instrada(){
  const h = location.hash.replace('#', '');
  const id = LETTERE.includes(h) ? h : null;
  document.querySelectorAll('[data-vai]').forEach(b => b.setAttribute('aria-current', (b.dataset.vai === (id || 'galleria')) ? 'page' : 'false'));
  $('#vista-galleria').hidden = !!id; $('#vista-vivo').hidden = !id;
  if (id){ await mostraDirezione(id); window.scrollTo(0, 0); }
  else { sc.ferma(); pulizia?.(); pulizia = null; attuale = null; mostraGalleria(); }
}
addEventListener('hashchange', instrada);
instrada();
sc.precarica(PERSONAGGI.slice(0, 4));
window.__ssid = { sc, mostraDirezione, misura, metti, get attuale(){ return attuale; } };
