// B93 · SUPER SHOT «Minimal premium» (prototipo, richiesta dell'utente del 29/11/2026). Stile scelto dall'utente tra le
// concept art di Higgsfield (B92: «7 · Minimal premium», campo vero di giorno, vetro bianco smerigliato, un solo accento
// verde-giallo) con quattro idee prese dalla galleria MagpUI e scelte dall'utente:
//   1 pallina che salta sulla voce scelta        (da «Navbar with a peeking mascot»)
//   2 menu che si apre, con anteprima nella scena (da «Vertical Pill Scrubber Menu»)
//   3 luce che segue l'ora: di giorno Minimal premium, di sera «Serata di gala» (da «Editorial Portfolio That Follows the Clock»)
//   4 ingresso in campo senza stacchi            (da «Portfolio cube flip into case study»)
// Solo nell'edizione generica e solo con ?menu=premium: Super Shot di oggi resta com'è, la fiera non lo vede mai.
// Qui niente DOM né three.js all'import: funzioni pure e costanti, provate in test/natpf-b93-premium.test.mjs.
import { edizione } from './natpf_edition.js';

export const STILE_PARAM = 'menu';
export const STILE_PREMIUM = 'premium';
// B97 · «Stadio»: la versione unica della nuova UI scelta dall'utente sul prototipo (02/12/2026, docs/b97/LEGGIMI.md),
// solo nel generico, con ?menu=stadio o con la build VITE_SS_MENU=stadio. Cambia solo la grafica (regola delle fondamenta)
export const STILE_STADIO = 'stadio';
const STILI = Object.freeze([STILE_PREMIUM, STILE_STADIO]);
// stile di base della build: VITE_SS_MENU=premium nella costruzione (installer di prova di Super Shot per Windows, scelta
// dell'utente del 29/11: «acceso di base»); senza la variabile '' e vale il menu di oggi. Nelle prove (node) non c'è
export const STILE_BUILD = (() => { try { return String(import.meta.env?.VITE_SS_MENU || '').toLowerCase(); } catch { return ''; } })();
// stile del menu di Super Shot, solo nel generico: ?menu=premium → 'premium', ?menu=stadio → 'stadio' (B97); un altro ?menu=
// (nuovo, vecchio…) → 'base'; senza ?menu= quello della build (di base 'base', il menu di oggi)
export function stileDaIndirizzo(search = '', { ed = edizione(), predefinito = STILE_BUILD } = {}){
  try {
    if (ed?.id !== 'generico') return 'base';
    const v = String(new URLSearchParams(search || '').get(STILE_PARAM) || '').toLowerCase();
    if (v) return STILI.includes(v) ? v : 'base';
    return STILI.includes(predefinito) ? predefinito : 'base';
  } catch { return 'base'; }
}

/* ── 3 · luce che segue l'ora ── */
// due fasce: di giorno (dalle 7 alle 18) il circolo di terra rossa e il vetro chiaro, di sera lo stadio in città sotto i fari e
// il vetro scuro con l'oro. ?ora=giorno|sera nell'indirizzo la impone (prove, dimostrazioni)
export const ORA_PARAM = 'ora';
export const FASCE = Object.freeze({
  giorno: Object.freeze({ campo: 'terra', nome: 'Giorno', dalle: 7, alle: 18 }),
  sera: Object.freeze({ campo: 'cemento', nome: 'Sera' }),
});
export function fasciaOraria(data = new Date(), search = ''){
  try {
    const v = String(new URLSearchParams(search || '').get(ORA_PARAM) || '').toLowerCase();
    if (FASCE[v]) return v;
  } catch {}
  const h = Number(data?.getHours?.());
  if (!Number.isFinite(h)) return 'giorno';
  return h >= FASCE.giorno.dalle && h < FASCE.giorno.alle ? 'giorno' : 'sera';
}
export const campoDellaFascia = f => (FASCE[f] || FASCE.giorno).campo;
// Il campo segue l'ora finché chi gioca non ne sceglie uno: la marca dice che il campo salvato l'ha messo l'ora (e quindi può
// cambiare con l'ora); una scelta dalle regole della partita la toglie e da lì vale la scelta. null: non cambiare niente
export const MARCA_CAMPO = 'supershot.campo-ora';
export function campoDaUsare({ fascia = 'giorno', salvato = null, marca = null, lista = [] } = {}){
  const c = campoDellaFascia(fascia);
  if (!lista.includes(c)) return null;
  return !salvato || marca === '1' ? c : null;
}

/* ── 2 · le voci del menu che si apre (le stesse azioni del menu di oggi: gli attributi data-ss-* le collegano) ── */
const svg = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICONE = Object.freeze({
  split: svg('<circle cx="8.5" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M3.5 19c.6-3.2 2.6-5 5-5s4.4 1.8 5 5"/><path d="M14.4 14.6c.6-.4 1.3-.6 2.1-.6 2 0 3.6 1.5 4 5"/>'),
  friend: svg('<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.2" r=".6"/><circle cx="17.8" cy="13.6" r=".6"/>'),
  allenamento: svg('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.3"/>'),
  minigiochi: svg('<path d="M12 3.5l2.4 5 5.4.6-4 3.7 1.1 5.4L12 15.6l-4.9 2.6 1.1-5.4-4-3.7 5.4-.6z"/>'),
  classifiche: svg('<path d="M4 20V13M10 20V8M16 20v-9M20 20H3"/><path d="M16 11V5"/>'),
  spogliatoio: svg('<path d="M8.5 3.5L4 6.2l1.8 4 2.2-1V20.5h8V9.2l2.2 1 1.8-4-4.5-2.7c-.6 1.6-2 2.6-3.5 2.6s-2.9-1-3.5-2.6z"/>'),
  opzioni: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5a7.7 7.7 0 0 0 0-3l2-1.5-2-3.4-2.3.9a7.6 7.6 0 0 0-2.6-1.5L14 2.5h-4l-.5 2.5a7.6 7.6 0 0 0-2.6 1.5l-2.3-.9-2 3.4 2 1.5a7.7 7.7 0 0 0 0 3l-2 1.5 2 3.4 2.3-.9a7.6 7.6 0 0 0 2.6 1.5l.5 2.5h4l.5-2.5a7.6 7.6 0 0 0 2.6-1.5l2.3.9 2-3.4z"/>'),
  telefono: svg('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
  gioca: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>',
});
// attr: l'attributo del pulsante di oggi che fa l'azione (il gestore dei clic di natpf_super_shot.js è uno solo)
export const VOCI = Object.freeze([
  Object.freeze({ id: 'split', nome: 'In due qui', sotto: 'Due telefoni, una TV', attr: 'data-ss-modo="split"' }),
  Object.freeze({ id: 'friend', nome: 'Sfida un amico', sotto: 'Ognuno a casa sua', attr: 'data-ss-modo="friend"' }),
  Object.freeze({ id: 'allenamento', nome: 'Allenamento', sotto: 'Impara presa e colpi', attr: 'data-ss-allenamento' }),
  Object.freeze({ id: 'minigiochi', nome: 'Minigiochi', sotto: 'Bersagli e combo', attr: 'data-ss-minigiochi' }),
  Object.freeze({ id: 'classifiche', nome: 'Classifiche', sotto: 'I migliori di oggi', attr: 'data-ss-classifiche' }),
  Object.freeze({ id: 'spogliatoio', nome: 'Spogliatoio', sotto: 'Racchetta e vestiti', attr: 'data-ss-spogliatoio' }),
  Object.freeze({ id: 'opzioni', nome: 'Opzioni', sotto: 'Audio, grafica, comandi', attr: 'data-ss-opzioni' }),
]);

/* ── la scena: i personaggi restano fermi sul campo, cambia solo la telecamera (come in un film) ── */
// Metri, come POSE di natpf_super_shot.js. Tu a sinistra e l'avversario a destra, girati un poco l'uno verso l'altro.
// io/lui/ry uguali in tutte le schermate premium: tra una schermata e l'altra si muove solo la telecamera
const IO = Object.freeze([-1.1, 0, 6.3]), LUI = Object.freeze([1.1, 0, 6.05]);
const posa = (camera, guarda, fov, extra = {}) => Object.freeze({ io: IO, lui: LUI, ryIo: 0.3, ryLui: -0.3, camera: Object.freeze(camera), guarda: Object.freeze(guarda), fov, ...extra });
// menu: i due personaggi interi nella fascia di mezzo, le targhette sotto il logo, «Gioca» tra le loro gambe (concept 7)
export const POSE_PREMIUM = Object.freeze({
  menu: posa([0, 1.35, 14.2], [0, 1.05, 6.2], 30),
  'menu-v': posa([0, 1.7, 17.5], [0, 0.55, 6.2], 38),
  giocatore: posa([0.5, 1.3, 12.2], [-0.15, 1.15, 6.2], 31),
  'giocatore-v': posa([0, 1.5, 15.2], [0, 0.6, 6.2], 38),
  pronti: posa([0.4, 2.35, 14.6], [0.1, 0.75, 5.2], 33),
  // spogliatoio: tu da vicino, a destra del pannello delle scelte (l'avversario esce dall'inquadratura)
  spogliatoio: posa([-1.5, 1.2, 9.8], [-2.1, 1.0, 6.3], 30),
  'spogliatoio-v': posa([-1.1, 1.45, 12.4], [-1.1, 0.4, 6.3], 38),
});
// anteprima nella scena passando su una voce del menu che si apre (solo la telecamera; il menu resta dov'è)
export const ANTEPRIME = Object.freeze({
  split: posa([0, 1.5, 15.8], [0, 1.0, 6.2], 30),
  friend: posa([2.15, 1.4, 11.2], [1.1, 1.05, 6.05], 30),
  allenamento: posa([-2.05, 1.1, 10.2], [-1.1, 1.05, 6.3], 30),
  minigiochi: posa([0, 6.2, 16.5], [0, 0, -1.5], 40),
  classifiche: posa([0, 3.1, 17.5], [0, 2.1, -9], 42),
  spogliatoio: posa([-1.5, 1.2, 9.8], [-2.1, 1.0, 6.3], 30),
  opzioni: posa([0, 1.35, 15.2], [0, 1.05, 6.2], 30),
});

/* ── movimento: telecamera, pallina e ingresso in campo solo dove il disegno ce la fa ── */
// ?movimento=1|0 lo impone; «riduci movimento» del sistema lo spegne; grafica Bassa (anche il disegno in software senza
// scheda video, dove ogni fotogramma del campo costa fino a un secondo) lo spegne: lì si cambia inquadratura di colpo
export const MOV_PARAM = 'movimento';
export function movimentoConsentito({ livello = null, ridotto = false, search = '' } = {}){
  try {
    const v = String(new URLSearchParams(search || '').get(MOV_PARAM) || '');
    if (v === '1' || v === 'lento') return true;
    if (v === '0') return false;
  } catch {}
  if (ridotto) return false;
  return livello !== 'basso';
}
export const TEMPI = Object.freeze({ camera: 900, anteprima: 650, ingresso: 1300, salto: 380 });
// ?movimento=lento: tutti i movimenti 6 volte più lenti, solo per vederli e registrarli dove il disegno è lentissimo (senza
// scheda video un fotogramma del campo costa più di un secondo e un volo di 1,3 s non si vedrebbe mai)
export const LENTO = 6;
export function lentezza(search = ''){ try { return String(new URLSearchParams(search || '').get(MOV_PARAM) || '') === 'lento' ? LENTO : 1; } catch { return 1; } }

// curva lenta all'inizio e alla fine (cubica), t tra 0 e 1
export const facilita = t => { const x = Math.min(1, Math.max(0, Number(t) || 0)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const mix = (a, b, e) => a.map((v, i) => v + (b[i] - v) * e);
// posa della telecamera a metà strada tra A e B (e già facilitato); i personaggi stanno fermi (prendono B)
export function interpolaPosa(A, B, e){
  return { io: B.io, lui: B.lui, ryIo: B.ryIo, ryLui: B.ryLui, camera: mix(A.camera, B.camera, e), guarda: mix(A.guarda, B.guarda, e), fov: A.fov + (B.fov - A.fov) * e };
}
// posa attuale della telecamera di three (per partire da dove si è, anche a metà di un movimento)
export function posaDaCamera(cam, guarda){
  if (!cam?.position) return null;
  return { camera: [cam.position.x, cam.position.y, cam.position.z], guarda: [...guarda], fov: cam.fov };
}

/* ── 1 · pallina che salta ── */
// Dove si posa sulla voce: sul bordo in alto, verso destra nelle voci larghe, al centro in quelle strette (r: rettangolo della
// voce, d: diametro della pallina; coordinate del centro della pallina)
export function posaPallina(r, d){
  if (!r || !(d > 0)) return null;
  const larga = r.width > d * 4;
  return { x: larga ? r.left + r.width - d * 1.4 : r.left + r.width / 2, y: r.top - d * 0.42 };
}
// fotogrammi del salto da A a B: su in un arco (più alto per i salti lunghi), giù con un piccolo schiacciamento all'arrivo
export function arcoSalto(da, a, d = 20){
  if (!a) return [];
  if (!da) return [{ x: a.x, y: a.y, sx: 1, sy: 1, offset: 0 }, { x: a.x, y: a.y, sx: 1, sy: 1, offset: 1 }];
  const dist = Math.hypot(a.x - da.x, a.y - da.y), alto = Math.min(d * 3.2, Math.max(d * 0.9, dist * 0.32));
  const cima = Math.min(da.y, a.y) - alto;
  return [
    { x: da.x, y: da.y, sx: 1, sy: 1, offset: 0 },
    { x: da.x + (a.x - da.x) * 0.5, y: cima, sx: 0.94, sy: 1.08, offset: 0.48 },
    { x: a.x, y: a.y, sx: 1.18, sy: 0.82, offset: 0.86 },
    { x: a.x, y: a.y, sx: 1, sy: 1, offset: 1 },
  ];
}
