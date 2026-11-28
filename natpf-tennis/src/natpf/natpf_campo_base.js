// B85.11 · PROTOTIPO del «Campo base» (menu nuovo, progetto docs/b85/progetto.md §3.1), richiesta dell'utente del 25/11:
// «Ma non ti avevo chiesto redesign del menu del gioco?» → «Prototipo nel gioco». Due stili da scegliere:
//   a = «Arena neon» (scuro, contorni luminosi, aura sul personaggio scelto)
//   b = «Sticker pop» (chiaro, adesivi con bordo nero e ombra piena, scritte inclinate)
// Una pagina sola al posto di menu, «Con chi giochi», «Collega» e «Pronto» (§1.1): in alto marchio e comandi; a sinistra
// la RACCHETTA (telefono e QR, oppure in fiera chi gioca e i telefoni dello stand); a destra la SCENA con i personaggi 3D
// veri nell'arena (natpf_personaggi3d.js), uno contro l'altro, il nastro per scegliere e le scelte della partita; in basso
// «Altro» e l'azione principale. B85.13 (26/11, «Completa e accendi»): acceso di base, ?menu=vecchio per il menu di prima
// (vedi campoBaseDaIndirizzo). B85.12 (26/11): l'utente ha scelto lo stile B; la pagina è collegata davvero (modalità, velocità e durata
// sono quelle della lobby; QR e stato del telefono veri; «Gioca» avvia la partita; Altro, Come si gioca, Opzioni e schermo
// intero aprono le pagine di oggi, e tornando al menu principale il Campo base ricompare).
import { PERSONAGGI_3D, ID_PERSONAGGI_3D, ritratto3d, getPersonaggio3d, setPersonaggio3d, listaPersonaggi3d, persone3dDisponibili, setPersonaggi3d } from './natpf_personaggi3d.js';
import { standAcceso } from './natpf_edition.js';
import { OPPONENT_NAME } from './natpf_who.js';
import { rimettiVersoDiGioco } from './natpf_verso_di_gioco.js';

export const CAMPO_BASE_PARAM = 'menu';
// stile chiesto dall'indirizzo: 'a' | 'b' | null (spento)
// B86 (26/11): spento di base. Nell'edizione generica il menu è Super Shot (natpf_super_shot.js), la fiera torna alla
// pagina dello stand (scelta dell'utente: la nuova interfaccia «solo per tennis simulator»). Resta per confronto con
// ?menu=campobase (stile B) o ?menu=campobase-a (stile A); valgono ancora nuovo-a e nuovo-b del B85
export function campoBaseDaIndirizzo(search = ''){
  try {
    const v = String(new URLSearchParams(search || '').get(CAMPO_BASE_PARAM) || '').toLowerCase();
    return v === 'campobase-a' || v === 'nuovo-a' ? 'a' : v === 'campobase' || v === 'campobase-b' || v === 'nuovo-b' ? 'b' : null;
  } catch { return null; }
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SCELTE = Object.freeze({
  modo: Object.freeze([['solo', 'Da solo'], ['due', 'In due qui'], ['distanza', 'A distanza']]),
  velocita: Object.freeze([['lenta', 'Lenta'], ['media', 'Media'], ['veloce', 'Veloce']]),
  durata: Object.freeze([['1', '1 game'], ['3', 'Al meglio di 3'], ['5', 'Al meglio di 5']]),
});
const NOMI_SCELTE = Object.freeze({ modo: 'Modalità', velocita: 'Velocità', durata: 'Durata' });

// stato del gioco di oggi → scelte del Campo base (le scelte sono quelle della lobby: niente doppioni)
const MODO_DA = Object.freeze({ cpu: 'solo', split: 'due', friend: 'distanza' }), MODO_A = Object.freeze({ solo: 'cpu', due: 'split', distanza: 'friend' });
const VEL_DA = Object.freeze({ bambini: 'lenta', casual: 'media', evento: 'veloce' }), VEL_A = Object.freeze({ lenta: 'bambini', media: 'casual', veloce: 'evento' });
export const sceltaModo = mode => MODO_DA[mode] || 'solo';
export const sceltaVelocita = diff => VEL_DA[diff] || null;
// si vede al posto del menu principale (e, con la modalità fiera dello stand, al posto della sua pagina)
export function campoBaseInVista(ui){
  const L = ui?.lobby;
  return !!L && !!ui.menuBackdrop?.() && (L.step === 'menu' || (!!ui.fieraPage?.on && L.step === 'match'));
}

export function avviaCampoBase(engine, { stile = 'b', evento = standAcceso(), doc = globalThis.document } = {}){
  if (!doc?.body) return null;
  // personaggi 3D dove ci sono i file (programma Windows, server di sviluppo); altrove i tennisti di sempre, senza nastro
  const p3 = persone3dDisponibili({ evento: true });
  const ui = engine.natpfUi, L = ui?.lobby, $ = id => doc.getElementById(id);
  const el = doc.createElement('div');
  el.id = 'natpf-campo-base'; el.className = `cb cb-${stile}${evento ? ' cb-evento' : ' cb-casa'}`;
  const seg = k => `<div class="cb-riga" data-cb-riga="${k}"><span class="cb-etichetta">${NOMI_SCELTE[k]}</span><div class="cb-seg" role="radiogroup" aria-label="${NOMI_SCELTE[k]}">${SCELTE[k].map(([v, t]) => `<button type="button" data-cb-${k}="${v}" role="radio">${esc(t)}</button>`).join('')}</div></div>`;
  const racchetta = evento
    ? `<h2 class="cb-titolo">Chi gioca adesso</h2>
       <div class="cb-visitatore"><b data-cb-visitatore></b><span data-cb-nome></span></div>
       <ul class="cb-telefoni" data-cb-telefoni></ul>
       <p class="cb-nota" data-cb-nota></p>`
    : `<div class="cb-racc" data-cb-racc="solo"><h2 class="cb-titolo">La tua racchetta</h2>
       <div class="cb-qr" data-cb-qr></div>
       <p class="cb-testo" data-cb-tel></p>
       <a class="cb-link" data-cb-link target="_blank" rel="noopener">Apri sul telefono</a>
       <button type="button" class="cb-secondario" data-cb-senza>Cambia racchetta ›</button></div>
       <div class="cb-racc" data-cb-racc="due"><h2 class="cb-titolo">Due racchette</h2>
       <div class="cb-due">${['p1', 'p2'].map(id => `<div class="cb-uno"><b>${id === 'p1' ? 'Player 1' : 'Player 2'}</b><div class="cb-qr cb-qr-piccolo" data-cb-qr-${id}></div><span data-cb-stato-${id}></span></div>`).join('')}</div>
       <button type="button" class="cb-secondario" data-cb-due-dettagli>Nomi, mani e aiuto ›</button></div>
       <div class="cb-racc" data-cb-racc="distanza"><h2 class="cb-titolo">Sfida un amico</h2>
       <div class="cb-qr" data-cb-qr-invito></div>
       <p class="cb-codice">Codice <b data-cb-codice>…</b></p>
       <p class="cb-testo" data-cb-invito></p>
       <a class="cb-link" data-cb-link-invito target="_blank" rel="noopener">Link da mandare</a></div>`;
  el.innerHTML = `
    <header class="cb-alto"><div class="cb-marchio"><b>NATPF</b><span>Simulator</span></div>
      <nav class="cb-strumenti"><button type="button" data-cb-guida>Come si gioca</button><button type="button" data-cb-opzioni aria-label="Opzioni" title="Opzioni">⚙</button><button type="button" data-cb-schermo aria-label="Schermo intero" title="Schermo intero">⛶</button></nav></header>
    <section class="cb-racchetta">${racchetta}</section>
    <section class="cb-scena">
      <div class="cb-vs"><div class="cb-nome cb-io"><small data-cb-chi-io>Tu</small><b data-cb-io></b></div><div class="cb-x">VS</div><div class="cb-nome cb-lui"><small data-cb-chi-lui>Avversario</small><b data-cb-lui></b></div></div>
      <div class="cb-spazio" aria-hidden="true"></div>
      <div class="cb-nastro${p3 ? '' : ' cb-nascosto'}" role="radiogroup" aria-label="Il tuo personaggio">${ID_PERSONAGGI_3D.map(id => `<button type="button" class="cb-scheda" data-cb-pers="${esc(id)}" role="radio" title="${esc(PERSONAGGI_3D[id].nome)}"><img src="${esc(ritratto3d(id))}" alt="" draggable="false"><span>${esc(PERSONAGGI_3D[id].nome)}</span></button>`).join('')}</div>
      <div class="cb-scelte">${seg('modo')}${seg('velocita')}${seg('durata')}<button type="button" class="cb-altre" data-cb-altre>Altre scelte ›</button></div>
    </section>
    <footer class="cb-basso"><nav class="cb-altro"><span>Altro</span><button type="button" data-cb-allenamento>Allenamento</button><button type="button" data-cb-minigiochi>Minigiochi</button><button type="button" data-cb-record>Record</button></nav>
      <div class="cb-azione"><p class="cb-istruzione" data-cb-istruzione></p><button type="button" class="cb-gioca" data-cb-gioca>Gioca ›</button></div></footer>`;
  doc.body.appendChild(el);
  const q = sel => el.querySelector(sel), testo = (sel, t) => { const n = q(sel); if (n && n.textContent !== t) n.textContent = t; };
  let posato = false;
  const dipingi = () => {
    const io = getPersonaggio3d(), P = listaPersonaggi3d(io);
    if (p3) setPersonaggi3d([...P]);   // i personaggi 3D in campo, come con ?personaggi3d=
    const modo = sceltaModo(L?.mode), versus = modo !== 'solo';
    testo('[data-cb-io]', p3 ? PERSONAGGI_3D[P[0]]?.nome || '' : ui?.events?.nickname || (versus ? 'Player 1' : 'Tu'));
    testo('[data-cb-lui]', p3 ? PERSONAGGI_3D[P[1]]?.nome || '' : versus ? 'Player 2' : OPPONENT_NAME);
    testo('[data-cb-chi-io]', versus ? 'Player 1' : 'Tu'); testo('[data-cb-chi-lui]', versus ? 'Player 2' : OPPONENT_NAME);
    // senza personaggi 3D il nome grande dice già chi è: le etichette piccole sopra sarebbero doppie
    for (const n of el.querySelectorAll('[data-cb-chi-io], [data-cb-chi-lui]')) n.classList.toggle('cb-nascosto', !p3);
    for (const b of el.querySelectorAll('[data-cb-pers]')){ const on = b.dataset.cbPers === io; b.classList.toggle('scelta', on); b.setAttribute('aria-checked', String(on)); }
    const giochi = doc.querySelector('#match-length-group .selected')?.dataset?.games || '1';
    const cur = { modo, velocita: sceltaVelocita(engine.hud?.selectedDifficulty) || (versus ? null : 'veloce'), durata: giochi };
    for (const k of Object.keys(SCELTE)) for (const b of el.querySelectorAll(`[data-cb-${k}]`)){ const on = b.getAttribute(`data-cb-${k}`) === cur[k]; b.classList.toggle('scelta', on); b.setAttribute('aria-checked', String(on)); }
    // la velocità è dell'avversario CPU: con due persone non c'è
    q('[data-cb-riga="velocita"]')?.classList.toggle('cb-spenta', versus);
    // racchetta e azione
    const st = L?.state?.() || {}, tel = ui?.controller === 'phone' || !ui?.controller;
    let azione = '', pronto = true;
    if (evento){
      const F = ui?.fieraPage, fone = slot => F?._phone?.(slot) || null, slots = modo === 'due' ? ['p1', 'p2'] : ['p1'];
      testo('[data-cb-visitatore]', ui?.fiera?.visitorLabel?.() || 'Visitatore');
      testo('[data-cb-nome]', ui?.events?.nickname || '');
      const lista = q('[data-cb-telefoni]'), html = slots.map(sl => { const f = fone(sl); return `<li class="${f?.ready ? 'ok' : 'ko'}"><i></i>${sl === 'p2' ? 'Telefono 2' : 'Telefono 1'} · ${esc(f?.word || 'non collegato')} <small>${esc(f?.batt || '')}</small></li>`; }).join('');
      if (lista && lista.innerHTML !== html) lista.innerHTML = html;
      testo('[data-cb-nota]', $('fiera-phones-how')?.textContent || 'Sul telefono: «Sono pronto», oppure Gioca qui sotto');
    } else if (modo === 'due'){
      ui?.split?.paint?.();   // fa partire i collegamenti dei due telefoni (come la pagina «Collega» dello stesso schermo)
      for (const id of ['p1', 'p2']){
        const ph = ui?.split?.phone?.(id); if (ph && !ui.split.webcam) ui.renderQr(q(`[data-cb-qr-${id}]`), null, null, ph);
        testo(`[data-cb-stato-${id}]`, ui?.split?.status?.(id)?.title || '');
      }
      if (!ui?.split?.bothReady?.()){ pronto = false; azione = 'Sui due telefoni: «Sono pronto»'; }
    } else if (modo === 'distanza'){
      const url = ui?.inviteUrl || '', box = q('[data-cb-qr-invito]');
      if (box && box.dataset.url !== url){ box.dataset.url = url; box.innerHTML = ''; if (url && globalThis.qrcode){ const g = globalThis.qrcode(0, 'M'); g.addData(url); g.make(); box.innerHTML = g.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } }
      const a = q('[data-cb-link-invito]'); if (a){ a.href = url || '#'; a.classList.toggle('cb-nascosto', !url); }
      testo('[data-cb-codice]', engine.roomId && engine.roomId !== 'default' ? engine.roomId : '…');
      if (!engine.roomStatus?.p2Online){ pronto = false; azione = 'Aspetta che entri il Player 2'; }
      testo('[data-cb-invito]', $('natpf-invite')?.querySelector?.('[data-versus-state]')?.textContent || (url ? 'Manda il link o detta il codice' : 'Creo la stanza…'));
    } else {
      if (tel){ ui?.renderQr?.(q('[data-cb-qr]'), q('[data-cb-link]')); }
      q('[data-cb-qr]')?.classList.toggle('cb-nascosto', !tel);
      q('[data-cb-link]')?.classList.toggle('cb-nascosto', !tel || !!st.phoneConnected);
      testo('[data-cb-senza]', tel ? 'Senza telefono ›' : 'Usa il telefono ›');
      const linked = !!st.phoneLinked, conn = !!st.phoneConnected;
      testo('[data-cb-tel]', !tel ? (ui?.controller === 'webcam' ? 'Webcam: mettiti tra 1 e 4 m, mano e avambraccio ben visibili' : 'Mouse e tastiera: Spazio colpisce · Q/E mirano · ↑ lancia la palla')
        : linked ? 'Telefono pronto ✓' : conn ? 'Telefono collegato: sul telefono «Sono pronto»' : 'Inquadra con la fotocamera del telefono');
      if (tel && !linked){ pronto = false; azione = conn ? 'Sul telefono: «Sono pronto»' : 'Prima collega il telefono (QR qui a sinistra), oppure scegli Senza telefono'; }
    }
    for (const b of el.querySelectorAll('[data-cb-racc]')) b.classList.toggle('cb-nascosto', b.dataset.cbRacc !== modo);
    testo('[data-cb-istruzione]', azione);
    q('[data-cb-gioca]')?.classList.toggle('cb-attesa', !pronto);
    if (!posato){ posa(engine, stile); posato = true; }
  };
  // vista: al posto del menu principale; il menu di oggi resta sotto (per le altre pagine e per lo sfondo fermo)
  let visto = false;
  const sincronizza = () => {
    const v = campoBaseInVista(ui);
    if (v !== visto){ visto = v; el.classList.toggle('cb-via', !v); $('title-modal')?.classList.toggle('cb-nascosto', v); if (v){ posato = false; } else rimettiVersoDiGioco(engine); }
    if (v) dipingi();
  };
  const timer = setInterval(sincronizza, 250);
  const clicca = id => { const b = $(id); if (b) b.click(); };
  // «Gioca»: la pagina «Pronto per la partita» di oggi fa i suoi controlli (telefoni, prova, riscaldamento) e parte
  const gioca = () => { if (L?.step !== 'match') L?.go?.('match'); setTimeout(() => clicca('btn-start-match'), 60); };
  el.addEventListener('click', e => {
    const t = e.target, on = s => t.closest(s);
    const p = on('[data-cb-pers]'); if (p){ setPersonaggio3d(p.dataset.cbPers); posato = false; dipingi(); return; }
    const m = on('[data-cb-modo]'); if (m){ L?.setMode?.(MODO_A[m.dataset.cbModo]); posato = false; dipingi(); return; }
    const v = on('[data-cb-velocita]'); if (v){ doc.querySelector(`#difficulty-mode-group [data-difficulty="${VEL_A[v.dataset.cbVelocita]}"]`)?.click(); dipingi(); return; }
    const d = on('[data-cb-durata]'); if (d){ doc.querySelector(`#match-length-group [data-games="${d.dataset.cbDurata}"]`)?.click(); dipingi(); return; }
    if (on('[data-cb-gioca]')){ gioca(); return; }
    if (on('[data-cb-due-dettagli]')){ L?.go?.('connect'); return; }
    if (on('[data-cb-altre]')){ L?.go?.('match'); if (!L?.matchMore) doc.querySelector('[data-match-more]')?.click(); return; }
    if (on('[data-cb-senza]')){ L?.go?.('controller'); return; }
    if (on('[data-cb-allenamento]')){ L?.startPractice?.(); return; }
    if (on('[data-cb-minigiochi]')){ L?.go?.('challenges'); return; }
    if (on('[data-cb-record]')){ L?.go?.('ranking'); return; }
    if (on('[data-cb-guida]')){ clicca('lobby-help'); return; }
    if (on('[data-cb-opzioni]')){ L?.go?.('options'); return; }
    if (on('[data-cb-schermo]')){ ui?.screen?.fullscreen?.toggle?.(); return; }
  });
  q('.cb-nastro')?.addEventListener('wheel', e => { const n = e.currentTarget; if (Math.abs(e.deltaY) > Math.abs(e.deltaX)){ n.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  globalThis.addEventListener?.('resize', () => setTimeout(() => { if (visto) posa(engine, stile); }, 60));
  const chiudi = () => { clearInterval(timer); if (engine.natpfAura) engine.natpfAura.ferma = null; setPersonaggi3d(undefined); el.remove(); $('title-modal')?.classList.remove('cb-nascosto'); engine.natpfCampoBase = null; engine.natpfBackdropDirty = true; };
  engine.natpfCampoBase = { el, stile, dipingi, chiudi, sincronizza, gioca, inVista: () => visto };
  sincronizza();
  return engine.natpfCampoBase;
}

// I due personaggi nell'arena, uno accanto all'altro verso chi guarda, nella parte destra dello schermo (la SCENA);
// camera ferma. Con lo stile «neon» l'aura accesa sul personaggio di chi gioca. Solo lo sfondo fermo del menu: al
// prossimo disegno del motore (natpfBackdropDirty) si vede.
export const POSA = Object.freeze({ io: [1.05, 0, 6.2], lui: [2.35, 0, 6.0], camera: [0.6, 1.55, 11.6], guarda: [0.85, 1.12, 6.1], fov: 31 });
export function posa(engine, stile){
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
