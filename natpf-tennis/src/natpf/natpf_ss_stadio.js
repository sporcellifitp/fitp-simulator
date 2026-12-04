// B97 · SUPER SHOT «Stadio» (docs/b97/LEGGIMI.md): la versione unica della nuova UI scelta dall'utente sul prototipo
// (natpf-tennis/prototipi/super-shot-percorso/d/s.js), dentro il gioco, solo con ?menu=stadio o VITE_SS_MENU=stadio.
// Regola delle fondamenta (utente, 02/12/2026; CLAUDE.md): qui SOLO GRAFICA. I pulsanti sono quelli di natpf_super_shot.js
// con i loro gestori; questo modulo aggiunge il logo, le icone e la scelta «Stesso schermo / Online», che preme i
// pulsanti dei due modi di oggi (In due qui, Sfida un amico). Niente logica di gioco nuova.
// B97.2: il menu di J · Stadio (striscia bianca in basso con GIOCA, Sfida un amico e le quattro voci; logo in alto a
// sinistra (B97.2c: «Divisa netta»); telefono, guida e impostazioni in alto a destra; il personaggio in campo sopra la striscia).
// Le funzioni che scrivono HTML sono pure (provate in test/natpf-b97-stadio.test.mjs); vestiMenu lavora sul DOM del menu.

import { auraShot, AURA_SHOT_TESTI } from './natpf_edition.js';
import { rushTarget, PRECISION_ZONES, nextMedal, MEDAL_LABEL } from './natpf_arcade.js';
import { bestOf } from './natpf_match_stats.js';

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
  // B97.7 fine partita
  tachimetro: '<path d="M7 34 A17 17 0 1 1 41 34"/><path d="M24 31 L33 19"/>',
  spunta: '<path d="M9 25 L19 35 L39 13"/>',
  menu: '<path d="M30 9 L15 24 L30 39"/>',
  // B98.4 fine partita: vanti (ace, scambio più lungo)
  stella: '<path d="M24 6 L29.4 18.2 L42 19.6 L32.6 28.4 L35.4 41 L24 34.6 L12.6 41 L15.4 28.4 L6 19.6 L18.6 18.2 Z"/>',
  scambio: '<path d="M8 17 H38"/><path d="M31 10 L38 17 L31 24"/><path d="M40 32 H10"/><path d="M17 25 L10 32 L17 39"/>',
  // B97.10 minigiochi: zona a terra (Precision) e catena (Combo)
  zona: '<ellipse cx="24" cy="30" rx="18" ry="8"/><ellipse cx="24" cy="30" rx="8" ry="3.4"/><path d="M24 8 V26"/><path d="M24 8 L34 12 L24 16"/>',
  catena: '<rect x="5" y="17" width="22" height="14" rx="7"/><rect x="21" y="17" width="22" height="14" rx="7"/>',
  // B98: «Esci» (programma Windows)
  esci: '<path d="M24 6 V23"/><path d="M14.5 11.5 A15 15 0 1 0 33.5 11.5"/>',
});
const PIENO = Object.freeze({ gioca: '<path d="M15 9 L39 24 L15 39 Z"/>', fulmine: '<path d="M27 4 L10 27 H22 L19 44 L38 19 H26 Z"/>' });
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
    </div>
    <div class="st-scelta-sfida st-esci" data-st-esci hidden role="dialog" aria-label="Chiudi Super Shot">
      <h2 class="display">Chiudere Super Shot?</h2>
      <div class="st-modi">
        <button type="button" class="st-modo" data-st-esci-no><span class="ic">${icona('menu')}</span><b class="display">Resta</b><small>Torna al menu</small></button>
        <button type="button" class="st-modo" data-st-esci-si><span class="ic">${icona('esci')}</span><b class="display">Esci</b><small>Il gioco si chiude</small></button>
      </div>
    </div>
    <section class="st-allena" data-ss-vista="allenamento" aria-label="Livelli dell'allenamento"><div class="st-livelli" data-st-livelli></div></section>
    <div class="st-mini-scheda" data-ss-vista="minigiochi" data-st-mini-scheda aria-live="polite"></div>
    <section class="st-allena st-minis" data-ss-vista="minigiochi" aria-label="Minigiochi"><div class="st-fila-mini" data-st-minis></div></section>`;
}

// B97.9 · Allenamento a livelli (Base, Medio, Avanzato: natpf_training.LIVELLI_ALLENAMENTO, gli esercizi di sempre). livelli:
// [{ id, nome, breve, voci: [etichette degli esercizi per questa racchetta] }]; un livello senza esercizi (i colpi speciali
// con mouse o webcam) resta visibile ma spento, con il motivo
const ICONE_LIVELLO = Object.freeze({ base: 1, medio: 2, avanzato: 3 });
export function livelliHtml(livelli = []){
  return livelli.map((l, i) => {
    const n = l.voci?.length || 0, tacche = Array.from({ length: 3 }, (_, k) => `<i class="${k < (ICONE_LIVELLO[l.id] || i + 1) ? 'on' : ''}"></i>`).join('');
    return `<button type="button" class="st-livello" data-st-livello="${escS(l.id)}"${n ? '' : ' disabled'}>`
      + `<span class="st-tacche" aria-hidden="true">${tacche}</span><b class="display">${escS(l.nome)}</b><small>${escS(l.breve)}</small>`
      + `<span class="st-voci">${n ? l.voci.map(escS).join(' · ') : 'Solo con il telefono: sono i colpi speciali'}</span>`
      + `<span class="st-n">${n ? `${n} ${n === 1 ? 'esercizio' : 'esercizi'}` : 'Con il telefono'}</span></button>`;
  }).join('');
}

// B97.10 · Minigiochi in J: i minigiochi che si scelgono (natpf_events.CHALLENGES, stessi id, nomi, regole e medaglie), una
// tessera per gioco e «Gioca» nella striscia, la scheda del gioco scelto sopra; nel campo l'anteprima con i bersagli e le
// zone veri del gioco (natpf_targets.TargetField, natpf_arcade.rushTarget e PRECISION_ZONES)
export const ICONE_MINI = Object.freeze({ rush: 'minigiochi', precision: 'zona', combo: 'catena', survival: 'minigiochi', radar: 'tachimetro' });
export const datoMini = c => c?.time ? `${c.time} secondi` : c?.balls ? `${c.balls} palle` : '';
export function minisHtml(lista = [], scelto = null){
  const sc = lista.find(c => c.id === scelto) || lista[0];
  return lista.map(c => `<button type="button" class="st-mini${c === sc ? ' scelto' : ''}" data-st-mini="${escS(c.id)}" role="radio" aria-checked="${c === sc}">`
      + `<span class="ic">${icona(ICONE_MINI[c.id] || 'minigiochi')}</span><b class="display">${escS(c.label)}</b><small>${escS(datoMini(c))}</small></button>`).join('')
    + (sc ? `<button type="button" class="st-mini-gioca" data-st-mini-gioca><span class="ic">${icona('gioca', 'pieno')}</span><b class="display">Gioca</b><small>${escS(sc.label)}</small></button>` : '');
}
// rec: natpf_events.record(id) ({ best, medal } o null): record personale e prossima medaglia, come la lobby
export function schedaMiniHtml(c, rec = null){
  if (!c) return '';
  const nx = nextMedal(c.id, rec?.best ?? 0);
  const riga = rec?.best != null ? `Record ${rec.best} ${c.unit}${nx ? ` · ${MEDAL_LABEL[nx.medal]} a ${nx.need}` : ' · tutte le medaglie'}` : `${MEDAL_LABEL.bronze} a ${c.medals[0]} ${c.unit}`;
  return `<b class="display">${escS(c.label)}</b><p>${escS(c.short)}</p><ul>${(c.facts || []).map(f => `<li>${escS(f)}</li>`).join('')}</ul>`
    + `<span class="st-mini-rec${rec?.medal ? ` m-${escS(rec.medal)}` : ''}">${escS(riga)}</span>`;
}
// anteprima nel campo: field è il TargetField del gioco (ui.events.field). Bersagli sempre uguali (estrazione fissa), già
// cresciuti (il menu non fa avanzare il gioco); Combo non mette niente nel campo, come durante il gioco
export function anteprimaMini(field, id){
  if (!field) return;
  field.clear();
  if (id === 'rush'){
    let x = 7; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647;
    const presi = [];
    for (let i = 0; i < 4; i++){ const t = rushTarget(i ? 0.3 : 0, rnd, presi); presi.push(t); const T = field.add({ ...t, move: null }); T.root.scale.setScalar(1); T.age = 1; }
  } else if (id === 'precision') field.zone(PRECISION_ZONES[0]);
}

// B97.11 · SuperCoin e sblocchi (regole e numeri in natpf_progressi): la moneta è un tondo lime col bordo blu notte, il
// lucchetto un'icona piena. Solo disegno: stati e conti arrivano dal modulo del gioco
export const MONETA_HTML = '<i class="st-coin" aria-hidden="true"></i>';
export const LUCCHETTO = '<svg class="st-lucch" viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="21" width="30" height="21" rx="3" fill="currentColor"/><path d="M15 21 v-6 a9 9 0 0 1 18 0 v6" fill="none" stroke="currentColor" stroke-width="6"/></svg>';
export const saldoHtml = (n = 0, moneta = 'SuperCoin') => `${MONETA_HTML}<b>${Number(n) | 0}</b><span>${escS(moneta)}</span>`;
// requisito di un personaggio chiuso: t = natpf_progressi.traguardoPers, nome del personaggio
export const reqHtml = (t, nome = '') => (t ? `${LUCCHETTO}<span><small>${escS(nome)} si sblocca</small>${escS(t.testo)}</span><b>${t.n}/${t.ob}</b>` : '');
// etichetta di un oggetto dello Spogliatoio: o = natpf_progressi.statoOggetto
export function etichettaOggetto(o){
  if (!o || o.stato === 'tuo') return '';
  if (o.stato === 'speciale') return `<em class="st-ogg spec" title="${escS(o.riga)}">${LUCCHETTO}</em>`;
  return `<em class="st-ogg${o.basta ? '' : ' poco'}">${MONETA_HTML}${o.prezzo}</em>`;
}
// premio di un'attività (fine partita, risultato del minigioco): p = natpf_progressi.registra + saldo; nomi: id → nome
export function premioHtml(p, { saldo = 0, nomi = {}, moneta = 'SuperCoin' } = {}){
  if (!p) return '';
  // (B98.4: meno testo: il saldo si legge nel menu, qui resta nel titolo del riquadro)
  const guad = `<div class="st-guad" title="Ora ne hai ${saldo | 0}">${MONETA_HTML}<b>+${p.monete | 0}</b><span>${escS(moneta)}</span></div>`;
  const nuovi = (p.nuovi || []).map(id => `<div class="st-nuovo"><small>Hai sbloccato</small><b class="display">${escS(nomi[id] || id)}</b></div>`).join('');
  const pr = !nuovi && p.prossimo ? `<div class="st-pross"><small>Prossimo personaggio · ${escS(nomi[p.prossimo.id] || p.prossimo.id)}</small><span>${escS(p.prossimo.testo)}</span>`
    + `<i class="barra"><i style="width:${Math.round(100 * p.prossimo.n / p.prossimo.ob)}%"></i></i><b>${p.prossimo.n}/${p.prossimo.ob}</b></div>` : '';
  return `<div class="st-premio">${guad}${nuovi}${pr}</div>`;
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
  // B97.9: la scelta del livello dell'Allenamento con l'inquadratura del menu (la striscia bianca è un po' più alta)
  allenamento: Object.freeze({ io: [-0.55, 0, 9.4], lui: [1.6, 0, -9.4], ryIo: 0.22, ryLui: 0, camera: [0.3, 1.9, 16.8], guarda: [0.3, -0.35, 3.0], fov: 36 }),
  // B97.10: minigiochi, il campo dall'alto da dietro al tuo personaggio, con la metà lontana (bersagli e zone) sopra la striscia
  minigiochi: Object.freeze({ io: [-0.55, 0, 10.6], lui: [16, 0, -20], ryIo: 0.1, ryLui: 0, camera: [-2.6, 11.5, 6.5], guarda: [-4.6, -2.2, -8.2], fov: 46 }),
  'minigiochi-v': Object.freeze({ io: [-0.4, 0, 10.6], lui: [16, 0, -20], ryIo: 0.1, ryLui: 0, camera: [0, 14, 19], guarda: [0, -2.4, -3.5], fov: 50 }),
  'allenamento-v': Object.freeze({ io: [0, 0, 9.2], lui: [1.4, 0, -9.4], ryIo: 0.1, ryLui: 0, camera: [0, 2.4, 18.5], guarda: [0, -0.4, 3.0], fov: 44 }),
  giocatore: Object.freeze({ io: [0.15, 0, 6.3], lui: [1.55, 0, 6.05], ryIo: 0.12, ryLui: -0.22, camera: [0.2, 1.3, 13.4], guarda: [0.65, 0.45, 6.2], fov: 30 }),
  // B98.6: «Pronti a giocare» con i due personaggi in vista al centro, tra «La tua racchetta» e la durata (prima stavano
  // dietro i riquadri e se ne vedevano solo le gambe). In verticale e nel quadrato restano dietro il velo e i riquadri
  pronti: Object.freeze({ io: [-0.5, 0, 6.3], lui: [0.62, 0, 6.1], ryIo: 0.2, ryLui: -0.25, camera: [-0.2, 1.25, 13.1], guarda: [-0.2, 0.82, 6.2], fov: 30 }),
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
  vestiEsci(el, opz);
  // B97.11: saldo delle SuperCoin in alto (menu e Spogliatoio; in «Chi gioca» la barra è già piena); il numero lo scrive natpf_super_shot
  const str = q('.ss-strumenti'); if (str && !q('[data-st-saldo]')) str.insertAdjacentHTML('afterbegin', '<span class="st-saldo" data-st-saldo data-ss-vista="menu spogliatoio" role="status"></span>');
  // e il requisito del personaggio chiuso che hai guardato in «Chi gioca» (vuoto: non si vede)
  const facce = q('.ss-nastro'); if (facce && !q('[data-st-req]')) facce.insertAdjacentHTML('afterend', '<div class="st-req" data-st-req data-ss-vista="giocatore" aria-live="polite"></div>');
  // B97.9: titolo, Indietro e striscia bianca anche nella scelta del livello dell'Allenamento
  for (const n of el.querySelectorAll('.ss-titolo, [data-ss-indietro]')) if (n.dataset.ssVista && !n.dataset.ssVista.split(' ').includes('allenamento')) n.dataset.ssVista += ' allenamento minigiochi';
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

// B98 · «Esci» (richiesta dell'utente del 04/12: «manca ancora il tasto di uscita dal gioco»): solo nel programma Windows
// (window.natpfDesktop.esci, che nella fiera il programma rifiuta), accanto a «Opzioni» nel menu; chiede conferma (Resta
// già scelto: Invio per sbaglio non chiude il gioco). Solo l'icona, come «?»: con la scritta la barra in alto copriva il
// saldo sotto il logo a 1280×720. Nel browser non c'è: una pagina web non si chiude da sola
export const esciDisponibile = (d = globalThis.natpfDesktop) => typeof d?.esci === 'function';
function vestiEsci(el, opz, d = globalThis.natpfDesktop){
  const q = s => el.querySelector(s), dlg = q('[data-st-esci]');
  if (!opz || !dlg || !esciDisponibile(d) || q('[data-st-esci-apri]')) return;
  opz.insertAdjacentHTML('afterend', `<button type="button" class="ss-tondo" data-st-esci-apri data-ss-vista="menu" aria-label="Esci dal gioco" title="Esci dal gioco">${icona('esci')}</button>`);
  const apri = q('[data-st-esci-apri]');
  const chiudi = () => { dlg.hidden = true; el.classList.remove('st-sfida-aperta'); apri?.focus(); };
  apri.addEventListener('click', () => { dlg.hidden = false; el.classList.add('st-sfida-aperta'); q('[data-st-esci-no]')?.focus(); });
  q('[data-st-esci-no]')?.addEventListener('click', chiudi);
  q('[data-st-esci-si]')?.addEventListener('click', () => { Promise.resolve().then(() => d.esci()).then(r => { if (r?.ok === false) chiudi(); }, chiudi); });
}

// ── B97.7 · fine partita di J (approvata dall'utente sul prototipo il 02/12: «tante info sparse e poco comprensibili» →
// una lettura sola dall'alto in basso): esito, risultato in una riga, tre numeri spiegati (colpo più veloce con il record
// di oggi, colpi perfetti «x su y» con la barra, colpi super), pulsanti nella striscia. Numeri e nomi sono quelli del gioco
// (natpf_match_stats.viewOf e natpf_point_call.matchEndView, gli stessi della schermata di sempre): qui solo il disegno.
// SuperCoin e prossimo traguardo arriveranno con gli sblocchi (B97.11); fino ad allora nella striscia resta la pillola del
// gioco (punti e classifica).
export const DURATE = Object.freeze({ 1: '1 game', 2: 'Al meglio di 3', 3: 'Al meglio di 5' });
const escS = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// nome dei colpi super come lo dice il gioco (generico: «Power shot», scelta dell'utente del 02/12; fiera: colpi super)
export const nomeSuper = () => auraShot() ? AURA_SHOT_TESTI.nome : 'Colpi super';

// B98.4 · Fine partita in tre livelli (richiesta dell'utente del 03/12: meno testo, più grafica, confronto diretto, tre
// livelli di lettura). Sostituisce le tre righe spiegate del B97.7:
//   1. esito e risultato: titolo e tabellone con i nomi e i game;
//   2. confronto: i due numeri di ogni voce ai lati di una barra divisa (punti vinti, colpi vincenti, errori; nello stesso
//      schermo anche il colpo più veloce), e sotto al massimo tre vanti di chi gioca, scelti dal gioco (bestOf);
//   3. dettagli a richiesta (pulsante «Dettagli»): gli altri numeri contati, senza frasi.
// I numeri sono quelli di natpf_match_stats (sideSummary). Contro il computer la colonna dell'avversario è v.avv: punti,
// ace, vincenti ed errori (i suoi colpi non si contano, quindi niente km/h né tempi). Sul computer del Player 2 della
// sfida online (v.guest) come finiscono i punti non si sa: resta il confronto dei punti.
const erroriDi = s => (s?.errors?.net | 0) + (s?.errors?.out | 0) + (s?.errors?.whiff | 0);
const vincentiDi = s => (s?.winners | 0) + (s?.aces | 0);
// riga del confronto (funzione pura): chi sta meglio ha il numero pieno; meno: vince il numero più basso (errori)
export function confrontoHtml(et, a, b, { meno = false, unita = '' } = {}){
  a = Math.max(0, a | 0); b = Math.max(0, b | 0);
  const meglio = a === b ? '' : (a > b) !== meno ? 'a' : 'b';
  const barra = a + b ? `<i class="a" style="flex:${a}"></i><i class="b" style="flex:${b}"></i>` : '<i class="v"></i>';
  return `<div class="st-cf"${meglio ? ` data-meglio="${meglio}"` : ''}><b class="display a">${a}</b>`
    + `<span class="m"><em>${escS(et)}${unita ? ` <small>${escS(unita)}</small>` : ''}</em><span class="bar" aria-hidden="true">${barra}</span></span><b class="display b">${b}</b></div>`;
}
// vanti: le cose belle della partita di chi gioca, scelte dal gioco (natpf_match_stats.bestOf), con parole corte
const VANTI = Object.freeze({
  kmh: { ic: ['tachimetro'], testo: () => 'km/h' },
  perfetti: { ic: ['spunta'], testo: n => (n === 1 ? 'colpo perfetto' : 'colpi perfetti') },
  super: { ic: ['fulmine', 'pieno'], tono: 'super', testo: () => nomeSuper() },
  ace: { ic: ['stella'], testo: () => 'ace' },
  scambio: { ic: ['scambio'], testo: () => 'colpi nello scambio più lungo' },
});
export function vantiHtml(v, s){
  if (!s) return '';
  const k = v?.record?.kmh || {}, record = !!k.mine && k.value > 0;
  const scelti = bestOf(s, { limit: 3, guest: !!v?.guest, skip: ['punti', 'vincenti'] }).filter(x => VANTI[x.id]);
  const out = scelti.map(x => {
    const V = VANTI[x.id], rec = x.id === 'kmh' && record, tono = rec ? 'record' : V.tono || '';
    return `<span class="st-vanto"${tono ? ` data-tono="${tono}"` : ''}><span class="ic">${icona(...V.ic)}</span><b class="display">${x.value}</b><span class="t">${escS(V.testo(x.value))}${rec ? ' · record di oggi' : ''}</span></span>`;
  });
  // posto nella classifica di oggi (solo se c'è davvero: niente «fuori classifica»)
  if (s.won && v?.rank?.rank > 0 && !v.rank.guest) out.push(`<span class="st-vanto" data-tono="posto"><span class="ic">${icona('classifiche')}</span><b class="display">${v.rank.rank | 0}°</b><span class="t">nella classifica di oggi</span></span>`);
  return out.length ? `<div class="st-vanti">${out.slice(0, 3).join('')}</div>` : '';
}
// dettagli: i numeri contati, una voce per riga. b: l'altro giocatore dello stesso schermo (due numeri), altrimenti null
export function dettagliHtml(v, a, b = null){
  const due = f => (b ? `${f(a)}<i class="tra">·</i>${f(b)}` : `${f(a)}`);
  const voce = (et, valore, unita = '') => `<div><dt>${escS(et)}</dt><dd class="display">${valore}${unita ? `<small>${escS(unita)}</small>` : ''}</dd></div>`;
  const perfetti = s => { const p = s.timing?.perfetto | 0; return `${p}<small>su ${Math.max(p, s.shots | 0)}</small>`; };
  const righe = [voce('Colpo più veloce', due(s => s.fastest | 0), 'km/h'), voce('Colpi perfetti', due(perfetti)), voce(nomeSuper(), due(s => s.superOk | 0))];
  if (!v?.guest) righe.push(voce('Ace', due(s => s.aces | 0)));
  righe.push(voce('Scambio più lungo', a.longest | 0, 'colpi'), voce('Punti di fila', due(s => s.streak | 0)));
  const game = (v?.games || []).map(g => `${g.mine | 0}–${g.theirs | 0}`);
  if (game.length > 1) righe.push(`<div class="largo"><dt>Punti nei game</dt><dd class="display">${game.join('<i class="tra">·</i>')}</dd></div>`);
  return `<dl class="st-det">${righe.join('')}</dl>`;
}

// base: matchEndView (title, rows con i nomi); v: viewOf; durata: game per vincere (1, 2, 3). Funzione pura: '' senza numeri
export function fineStadio(base = {}, v = null, { durata = 0 } = {}){
  if (!v || !v.cols?.length) return '';
  const split = v.mode === 'split', rows = base.rows || [];
  const nWon = (v.games || []).filter(g => g.win).length, nLost = (v.games || []).length - nWon;
  const a = v.cols[0].sum, b = split ? v.cols[1]?.sum : v.avv || null;
  const nomeA = (split ? v.cols[0].name : rows[0]?.name) || 'Tu', nomeB = (split ? v.cols[1]?.name : rows[1]?.name) || 'Avversario';
  const vinta = split ? true : !!a.won;
  const vincitore = split ? (b?.won ? nomeB : nomeA) : '';
  const titolo = split ? `Ha vinto ${vincitore}!` : vinta ? 'Hai vinto!' : `Ha vinto ${nomeB}`;
  const kicker = ['Partita finita', DURATE[durata] || ''].filter(Boolean).join(' · ');
  const vA = split ? !!a.won : vinta, vB = split ? !!b?.won : !vinta;
  const ris = `<div class="st-ris"><span class="n${vA ? ' v' : ''}" data-lato="a">${escS(nomeA)}</span>`
    + `<span class="g display">${nWon}<i>–</i>${nLost}</span><span class="n dx${vB ? ' v' : ''}" data-lato="b">${escS(nomeB)}</span></div>`;
  // livello 2: confronto. Punti sempre (quelli dell'altro sono i punti persi); vincenti ed errori quando si sa come sono
  // finiti i punti; nello stesso schermo anche i km/h dei due
  let cfr = confrontoHtml('Punti vinti', a.points, b ? b.points : a.lost);
  if (b && !v.guest) cfr += confrontoHtml('Colpi vincenti', vincentiDi(a), vincentiDi(b)) + confrontoHtml('Errori', erroriDi(a), erroriDi(b), { meno: true });
  if (split) cfr += confrontoHtml('Colpo più veloce', a.fastest, b.fastest, { unita: 'km/h' });
  const vanti = split ? '' : vantiHtml(v, a);
  return `<div class="st-f-testa"><p class="st-f-kicker">${escS(kicker)}</p><button type="button" class="st-f-piu" data-st-dettagli aria-pressed="false">Dettagli</button></div>`
    + `<h2 class="display st-f-titolo">${escS(titolo)}</h2>${ris}`
    + `<div class="st-f-corpo"><div class="st-cfr" data-st-pagina="confronto">${cfr}${vanti}</div><div data-st-pagina="dettagli">${dettagliHtml(v, a, split ? b : null)}</div></div>`;
}

// sulla schermata di fine partita del gioco (#victory-modal): il pannello di J al posto di testa, card e riquadri (che
// restano nella pagina, nascosti dal foglio di stile), icone nei pulsanti di sempre e «Cambia personaggio», che torna al
// menu con il pulsante Menu del gioco e apre «Chi gioca» (cambia: funzione di natpf_super_shot)
export function vestiFine(modale, base, v, { durata = 0, cambia = null, premio = '' } = {}){
  if (!modale) return false;
  const html = fineStadio(base, v, { durata });
  const card = modale.querySelector('.natpf-end-card');
  let pann = modale.querySelector('[data-st-fine]');
  if (!html || !card){ pann?.remove(); modale.classList.remove('st-fine'); return false; }
  if (!pann){ pann = document.createElement('div'); pann.className = 'st-fine'; pann.dataset.stFine = ''; card.insertBefore(pann, card.firstChild); }
  pann.innerHTML = html + (premio || '');
  // B98.4: «Dettagli» scambia il confronto con i numeri di dettaglio nella stessa area (i pulsanti non si spostano)
  const pagine = [...pann.querySelectorAll('[data-st-pagina]')], piu = pann.querySelector('[data-st-dettagli]');
  const mostra = vista => {
    pann.dataset.stVista = vista;
    for (const pg of pagine) pg.inert = pg.dataset.stPagina !== vista;
    if (piu){ piu.setAttribute('aria-pressed', String(vista === 'dettagli')); piu.textContent = vista === 'dettagli' ? 'Riepilogo' : 'Dettagli'; }
  };
  mostra('confronto');
  piu?.addEventListener('click', () => mostra(pann.dataset.stVista === 'dettagli' ? 'confronto' : 'dettagli'));
  modale.classList.add('st-fine');
  modale.classList.toggle('st-fine-split', v.mode === 'split');
  const btns = modale.querySelector('.end-btns');
  if (btns && cambia && !btns.querySelector('[data-st-cambia]')){
    btns.insertAdjacentHTML('beforeend', `<button type="button" class="nt-footer-btn st-cambia" data-st-cambia><span class="st-ic">${icona('spogliatoio')}</span><span>Cambia<br>personaggio</span></button>`);
    btns.querySelector('[data-st-cambia]').addEventListener('click', () => cambia());
  }
  return true;
}
