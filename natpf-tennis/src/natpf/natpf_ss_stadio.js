// B97 · SUPER SHOT «Stadio» (docs/b97/LEGGIMI.md): la versione unica della nuova UI scelta dall'utente sul prototipo
// (natpf-tennis/prototipi/super-shot-percorso/d/s.js), dentro il gioco, solo con ?menu=stadio o VITE_SS_MENU=stadio.
// Regola delle fondamenta (utente, 02/12/2026; CLAUDE.md): qui SOLO GRAFICA. I pulsanti sono quelli di natpf_super_shot.js
// con i loro gestori; questo modulo aggiunge il logo, le icone e la scelta «Stesso schermo / Online», che preme i
// pulsanti dei due modi di oggi (In due qui, Sfida un amico). Niente logica di gioco nuova.
// B97.2: il menu di J · Stadio (striscia bianca in basso con GIOCA, Sfida un amico e le quattro voci; logo in alto a
// sinistra (B97.2c: «Divisa netta»); telefono, guida e impostazioni in alto a destra; il personaggio in campo sopra la striscia).
// Le funzioni che scrivono HTML sono pure (provate in test/natpf-b97-stadio.test.mjs); vestiMenu lavora sul DOM del menu.

// icone disegnate in codice, griglia 48 × 48 (le stesse del prototipo: famiglia «linea» e «pieno»)
const LINEA = Object.freeze({
  indue: '<circle cx="17" cy="16" r="5"/><path d="M7 37 C7 27 27 27 27 37"/><circle cx="31" cy="16" r="5"/><path d="M21 37 C21 27 41 27 41 37"/>',
  sfida: '<path d="M6 22 L42 8 L32 40 L22 28 Z"/><path d="M22 28 L42 8"/>',
  allenamento: '<path d="M19 9 L29 9 L36 36 L12 36 Z"/><path d="M15.5 23 L32.5 23"/><path d="M7 39 L41 39"/>',
  minigiochi: '<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="9.5"/><circle cx="24" cy="24" r="3"/>',
  spogliatoio: '<path d="M16 8 L7 14 L11 23 L15 21 L15 40 L33 40 L33 21 L37 23 L41 14 L32 8 C30 12.5 18 12.5 16 8 Z"/>',
  classifiche: '<path d="M18 14 H30 V40 H18 Z"/><path d="M6 24 H18 V40 H6 Z"/><path d="M30 30 H42 V40 H30 Z"/>',
  opzioni: '<path d="M7 14 H41 M7 24 H41 M7 34 H41"/><circle cx="30" cy="14" r="4.5" class="k"/><circle cx="16" cy="24" r="4.5" class="k"/><circle cx="34" cy="34" r="4.5" class="k"/>',
  online: '<circle cx="24" cy="24" r="17"/><path d="M7 24 H41 M24 7 C17 14 17 34 24 41 M24 7 C31 14 31 34 24 41"/>',
});
const PIENO = Object.freeze({ gioca: '<path d="M15 9 L39 24 L15 39 Z"/>' });
export function icona(nome, famiglia = 'linea'){
  if (famiglia === 'pieno') return `<svg class="st-ico" viewBox="0 0 48 48" aria-hidden="true" fill="currentColor">${PIENO[nome] || ''}</svg>`;
  return `<svg class="st-ico" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${LINEA[nome] || ''}</svg>`;
}

// B97.2c · logo «Divisa netta» (D1), scelto dall'utente il 02/12 (docs/super-shot-ui/brand/divisa/): SUPER sottile e SHOT
// lime in corsivo largo su una piastra blu notte, al posto dello stemma rotondo. File in public/media/marchio/ (lettere in
// tracciati, carattere Archivo OFL), copia di docs/super-shot-ui/brand/divisa/menu/D1-divisa-netta-menu-neg.svg
export const LOGO_MENU = './media/marchio/super-shot-d1-menu.svg';

// parti nuove del menu (solo grafica): il logo e la scelta del modo di «Sfida un amico»
export function markupStadio(){
  return `
    <div class="st-logo" data-ss-vista="menu"><img src="${LOGO_MENU}" alt="Super Shot" draggable="false"></div>
    <div class="st-scelta-sfida" data-st-sfida hidden role="dialog" aria-label="Sfida un amico">
      <h2 class="display">Sfida un amico</h2>
      <div class="st-modi">
        <button type="button" class="st-modo" data-st-modo="split"><span class="ic">${icona('indue')}</span><b class="display">Stesso schermo</b><small>Due telefoni, una TV</small></button>
        <button type="button" class="st-modo" data-st-modo="friend"><span class="ic">${icona('online')}</span><b class="display">Online</b><small>Ognuno a casa sua: gli mandi un link</small></button>
      </div>
      <button type="button" class="st-chiudi" data-st-sfida-chiudi>‹ Indietro</button>
    </div>`;
}

// B97.4: nomi dei modi nei titoli. «In due qui» non c'è più nel menu: è «Sfida un amico» sullo stesso schermo (scelta
// dell'utente del 02/12); il modo del gioco resta lo stesso (split, friend)
export const NOMI_MODI = Object.freeze({ split: 'Sfida un amico · Stesso schermo', friend: 'Sfida un amico · Online' });

// inquadratura del menu di J: il tuo personaggio sulla riga di fondo, l'avversario che si scalda dall'altra parte della rete,
// la camera dietro e un po' alta, con il campo sopra la striscia (stessa forma di natpf_super_shot.POSE)
export const POSE_STADIO = Object.freeze({
  menu: Object.freeze({ io: [-0.55, 0, 9.4], lui: [1.6, 0, -9.4], ryIo: 0.22, ryLui: 0, camera: [0.3, 1.6, 16.8], guarda: [0.3, 0.15, 3.0], fov: 36 }),
  'menu-v': Object.freeze({ io: [0, 0, 9.2], lui: [1.4, 0, -9.4], ryIo: 0.1, ryLui: 0, camera: [0, 2.1, 18.5], guarda: [0, 0.2, 3.0], fov: 44 }),
  // B97.3: Chi gioca con la striscia bianca in basso (un terzo dello schermo): stessi posti di POSE.giocatore, camera un po'
  // più indietro e più bassa, così i personaggi e i loro nomi stanno sopra la striscia
  giocatore: Object.freeze({ io: [0.15, 0, 6.3], lui: [1.55, 0, 6.05], ryIo: 0.12, ryLui: -0.22, camera: [0.2, 1.3, 13.4], guarda: [0.65, 0.45, 6.2], fov: 30 }),
});

// sul DOM del menu di Super Shot: icone nei pulsanti di oggi, la tessera «Sfida un amico» che apre la scelta del modo e la
// scelta che preme i pulsanti dei due modi (stessi gestori di sempre)
export function vestiMenu(el){
  if (!el || el.dataset.stVestito) return;
  el.dataset.stVestito = '1';
  const q = s => el.querySelector(s);
  const gioca = q('[data-ss-gioca]');
  if (gioca && !gioca.querySelector('.st-ic')) gioca.insertAdjacentHTML('afterbegin', `<span class="st-ic">${icona('gioca', 'pieno')}</span>`);
  const voci = { '[data-ss-allenamento]': 'allenamento', '[data-ss-minigiochi]': 'minigiochi', '[data-ss-classifiche]': 'classifiche', '[data-ss-spogliatoio]': 'spogliatoio' };
  for (const [s, n] of Object.entries(voci)){ const b = q(s); if (b && !b.querySelector('.st-ic')) b.insertAdjacentHTML('afterbegin', `<span class="st-ic">${icona(n)}</span>`); }
  const opz = q('[data-ss-opzioni]'); if (opz) opz.innerHTML = `${icona('opzioni')}<span class="st-opz-testo">Opzioni</span>`;
  // «In due qui» e «Sfida un amico» di oggi restano (nascosti dal foglio di stile) e li preme la scelta
  const modi = q('.ss-modi'), scelta = q('[data-st-sfida]');
  if (!modi || !scelta) return;
  modi.insertAdjacentHTML('beforeend', `<button type="button" class="st-sfida" data-st-sfida-apri><span class="st-ic">${icona('sfida')}</span><b class="display">Sfida un<br>amico</b><small>Qui o online</small></button>`);
  const apri = q('[data-st-sfida-apri]');
  const chiudi = () => { scelta.hidden = true; el.classList.remove('st-sfida-aperta'); apri?.focus(); };
  apri?.addEventListener('click', () => { scelta.hidden = false; el.classList.add('st-sfida-aperta'); q('[data-st-modo="split"]')?.focus(); });
  q('[data-st-sfida-chiudi]')?.addEventListener('click', chiudi);
  for (const b of scelta.querySelectorAll('[data-st-modo]')) b.addEventListener('click', () => {
    scelta.hidden = true; el.classList.remove('st-sfida-aperta');
    q(`.ss-modo[data-ss-modo="${b.dataset.stModo}"]`)?.click();
  });
  // (frecce ed Esc dentro la scelta: natpf_super_shot.chiave, che la lobby interroga prima dei suoi tasti)
}
