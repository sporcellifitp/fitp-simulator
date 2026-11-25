// B85.11 · PROTOTIPO del «Campo base» (menu nuovo, progetto docs/b85/progetto.md §3.1), richiesta dell'utente del 25/11:
// «Ma non ti avevo chiesto redesign del menu del gioco?» → «Prototipo nel gioco». Due stili da scegliere:
//   a = «Arena neon» (scuro, contorni luminosi, aura sul personaggio scelto)
//   b = «Sticker pop» (chiaro, adesivi con bordo nero e ombra piena, scritte inclinate)
// Una pagina sola al posto di menu, «Con chi giochi», «Collega» e «Pronto» (§1.1): in alto marchio e comandi; a sinistra
// la RACCHETTA (telefono e QR, oppure in fiera chi gioca e i telefoni dello stand); a destra la SCENA con i personaggi 3D
// veri nell'arena (natpf_personaggi3d.js), uno contro l'altro, il nastro per scegliere e le scelte della partita; in basso
// «Altro» e l'azione principale. Si accende SOLO con ?menu=nuovo (oppure nuovo-a, nuovo-b): senza il parametro non
// cambia niente. È un prototipo da guardare: «Gioca» porta alla pagina «Pronto per la partita» di oggi.
import { PERSONAGGI_3D, ID_PERSONAGGI_3D, ritratto3d, getPersonaggio3d, setPersonaggio3d, listaPersonaggi3d, persone3dDisponibili, setPersonaggi3d } from './natpf_personaggi3d.js';
import { standAcceso } from './natpf_edition.js';
import '../../natpf-campo-base.css';

export const CAMPO_BASE_PARAM = 'menu';
// stile chiesto dall'indirizzo: 'a' | 'b' | null (spento)
export function campoBaseDaIndirizzo(search = ''){
  try {
    const v = String(new URLSearchParams(search || '').get(CAMPO_BASE_PARAM) || '').toLowerCase();
    return v === 'nuovo' || v === 'nuovo-a' ? 'a' : v === 'nuovo-b' ? 'b' : null;
  } catch { return null; }
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SCELTE = Object.freeze({
  modo: Object.freeze([['solo', 'Da solo'], ['due', 'In due qui'], ['distanza', 'A distanza']]),
  velocita: Object.freeze([['lenta', 'Lenta'], ['media', 'Media'], ['veloce', 'Veloce']]),
  durata: Object.freeze([['1', '1 game'], ['3', 'Al meglio di 3'], ['5', 'Al meglio di 5']]),
});
const NOMI_SCELTE = Object.freeze({ modo: 'Modalità', velocita: 'Velocità', durata: 'Durata' });

export function avviaCampoBase(engine, { stile = 'a', evento = standAcceso(), doc = globalThis.document } = {}){
  // (prototipo: anche nel generico, dove ci sono i file: programma Windows o server di sviluppo)
  if (!doc?.body || !persone3dDisponibili({ evento: true })) return null;
  const ui = engine.natpfUi, stato = { modo: 'solo', velocita: 'media', durata: '1' };
  const el = doc.createElement('div');
  el.id = 'natpf-campo-base'; el.className = `cb cb-${stile}${evento ? ' cb-evento' : ' cb-casa'}`;
  const seg = k => `<div class="cb-riga"><span class="cb-etichetta">${NOMI_SCELTE[k]}</span><div class="cb-seg" role="radiogroup" aria-label="${NOMI_SCELTE[k]}">${SCELTE[k].map(([v, t]) => `<button type="button" data-cb-${k}="${v}" role="radio">${esc(t)}</button>`).join('')}</div></div>`;
  const racchetta = evento
    ? `<h2 class="cb-titolo">Chi gioca adesso</h2>
       <div class="cb-visitatore"><b>Visitatore 12</b><span>${esc(ui?.events?.nickname || 'Ada')}</span></div>
       <ul class="cb-telefoni"><li class="ok"><i></i>Telefono 1 · pronto <small>batteria 82%</small></li><li class="ok"><i></i>Telefono 2 · pronto <small>batteria 64%</small></li></ul>
       <p class="cb-nota">Sul telefono: «Sono pronto», oppure Gioca qui sotto</p>`
    : `<h2 class="cb-titolo">La tua racchetta</h2>
       <div class="cb-qr"><canvas width="1" height="1"></canvas></div>
       <p class="cb-testo">Inquadra con la fotocamera del telefono</p>
       <p class="cb-link">natpf.it/r/AB12</p>
       <button type="button" class="cb-secondario" data-cb-senza>Senza telefono ›</button>`;
  el.innerHTML = `
    <header class="cb-alto"><div class="cb-marchio"><b>NATPF</b><span>Simulator</span></div>
      <nav class="cb-strumenti"><button type="button">Come si gioca</button><button type="button" aria-label="Impostazioni">⚙</button><button type="button" aria-label="Schermo intero">⛶</button></nav></header>
    <section class="cb-racchetta">${racchetta}</section>
    <section class="cb-scena">
      <div class="cb-vs"><div class="cb-nome cb-io"><small>Tu</small><b data-cb-io></b></div><div class="cb-x">VS</div><div class="cb-nome cb-lui"><small>Avversario</small><b data-cb-lui></b></div></div>
      <div class="cb-spazio" aria-hidden="true"></div>
      <div class="cb-nastro" role="radiogroup" aria-label="Il tuo personaggio">${ID_PERSONAGGI_3D.map(id => `<button type="button" class="cb-scheda" data-cb-pers="${esc(id)}" role="radio" title="${esc(PERSONAGGI_3D[id].nome)}"><img src="${esc(ritratto3d(id))}" alt="" draggable="false"><span>${esc(PERSONAGGI_3D[id].nome)}</span></button>`).join('')}</div>
      <div class="cb-scelte">${seg('modo')}${seg('velocita')}${seg('durata')}<button type="button" class="cb-altre">Altre scelte ›</button></div>
    </section>
    <footer class="cb-basso"><nav class="cb-altro"><span>Altro</span><button type="button">Allenamento</button><button type="button">Minigiochi</button><button type="button">Record</button></nav>
      <div class="cb-azione">${evento ? '<button type="button" class="cb-gioca" data-cb-gioca>Gioca ›</button>' : '<p class="cb-istruzione">Sul telefono: <b>«Sono pronto»</b></p><button type="button" class="cb-gioca" data-cb-gioca>Gioca ›</button>'}</div></footer>`;
  doc.body.appendChild(el);
  // QR vero (lo stesso generatore della pagina «Collega»)
  const cv = el.querySelector('.cb-qr canvas');
  if (cv && globalThis.qrcode){
    const q = globalThis.qrcode(0, 'M'); q.addData(`${globalThis.location?.origin || ''}/natpf/tennis/racchetta.html`); q.make();
    const n = q.getModuleCount(), s = 8, x = cv.getContext('2d'); cv.width = cv.height = (n + 4)*s;
    x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#0b1030';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect((c + 2)*s, (r + 2)*s, s, s);
  }
  // il menu di oggi resta sotto, nascosto (il motore lo usa per lo sfondo fermo)
  doc.getElementById('title-modal')?.classList.add('cb-nascosto');
  const dipingi = () => {
    const io = getPersonaggio3d(), L = listaPersonaggi3d(io);
    setPersonaggi3d([...L]);   // i personaggi 3D in campo, come con ?personaggi3d=
    el.querySelector('[data-cb-io]').textContent = PERSONAGGI_3D[L[0]]?.nome || '';
    el.querySelector('[data-cb-lui]').textContent = PERSONAGGI_3D[L[1]]?.nome || '';
    for (const b of el.querySelectorAll('[data-cb-pers]')){ const on = b.dataset.cbPers === io; b.classList.toggle('scelta', on); b.setAttribute('aria-checked', String(on)); }
    for (const k of Object.keys(SCELTE)) for (const b of el.querySelectorAll(`[data-cb-${k}]`)){ const on = b.getAttribute(`data-cb-${k}`) === stato[k]; b.classList.toggle('scelta', on); b.setAttribute('aria-checked', String(on)); }
    posa(engine, stile);
  };
  el.addEventListener('click', e => {
    const p = e.target.closest('[data-cb-pers]'); if (p){ setPersonaggio3d(p.dataset.cbPers); dipingi(); return; }
    for (const k of Object.keys(SCELTE)){ const b = e.target.closest(`[data-cb-${k}]`); if (b){ stato[k] = b.getAttribute(`data-cb-${k}`); dipingi(); return; } }
    if (e.target.closest('[data-cb-gioca]')){ chiudi(); ui?.lobby?.go?.('match'); }
  });
  el.querySelector('.cb-nastro')?.addEventListener('wheel', e => { const n = e.currentTarget; if (Math.abs(e.deltaY) > Math.abs(e.deltaX)){ n.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  const resize = () => posa(engine, stile);
  globalThis.addEventListener?.('resize', () => setTimeout(resize, 50));
  const chiudi = () => { if (engine.natpfAura) engine.natpfAura.ferma = null; setPersonaggi3d(undefined); el.remove(); doc.getElementById('title-modal')?.classList.remove('cb-nascosto'); engine.natpfCampoBase = null; engine.natpfBackdropDirty = true; };
  engine.natpfCampoBase = { el, stile, dipingi, chiudi };
  dipingi();
  return engine.natpfCampoBase;
}

// I due personaggi nell'arena, uno accanto all'altro verso chi guarda, nella parte destra dello schermo (la SCENA);
// camera ferma. Con lo stile «neon» l'aura accesa sul personaggio di chi gioca. Solo lo sfondo fermo del menu: al
// prossimo disegno del motore (natpfBackdropDirty) si vede.
export const POSA = Object.freeze({ io: [1.05, 0, 6.2], lui: [2.35, 0, 6.0], camera: [0.6, 1.55, 11.6], guarda: [0.85, 1.12, 6.1], fov: 31 });
function posa(engine, stile){
  const E = engine, metti = (a, p, ry) => { if (!a?.root) return; a.pos?.set(p[0], p[1], p[2]); a.root.position.set(p[0], p[1], p[2]); a.root.rotation.y = ry; a.swingTimer = 0; if (a.racketKinematics) a.racketKinematics.swingActive = false; };
  metti(E.player, POSA.io, 0.18); metti(E.opponent, POSA.lui, -0.22);
  if (E.ball){ E.ball.inPlay = false; E.ball.pos?.set(0, -5, 0); }
  const c = E.camera;
  if (c){ c.position.set(...POSA.camera); c.lookAt(...POSA.guarda); c.fov = POSA.fov; c.updateProjectionMatrix(); }
  const A = E.natpfAura || (E.natpfAura = { vz: 0, sup: null, fx: {}, t: {} });
  A.ferma = stile === 'a' ? { player: 0.5 } : null;
  if (stile !== 'a'){ delete A.t.player; if (A.fx.player) A.fx.player.group.visible = false; }
  E.natpfBackdropDirty = true;
}
