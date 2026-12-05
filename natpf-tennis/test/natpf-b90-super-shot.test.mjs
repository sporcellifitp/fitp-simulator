// B90 · quattro difetti di Super Shot trovati dalla verifica nel browser (B87, 28/11/2026; solo edizione generica, la fiera
// resta com'è). Prove sull'interfaccia vera (ui-world: NatpfUi, lobby, telefono finto, scambi di prova) con Super Shot avviato
// come nel browser (natpf_ui lo carica da solo nell'edizione generica).
// D1 · area del ledwall (?area=0,0,720,720 in una finestra 1920×1080): Super Shot misurava la finestra, non l'area (nomi fuori
//      dall'area, posa larga con la camera quadrata) → viewport() di natpf_screen.js.
// D2 · formato esattamente 1:1: valevano insieme due regole del foglio di stile, in disaccordo con la posa «-v» del codice →
//      regole che si escludono, soglia SOGLIA_VERTICALE uguale nel codice e nel foglio.
// D3 · «Sono pronto» sul telefono non valeva come la durata scelta: dopo gli scambi di prova si tornava a «Pronti a giocare»,
//      il telefono richiedeva il nome e serviva un secondo «Sono pronto» → con Super Shot in vista natpf_ui._bindStart fa gli
//      scambi di prova e poi la partita (come la fiera), per tutte e due le strade.
// D4 · Sfida un amico: chi invita con il telefono non poteva collegarlo (niente QR, pillola e durata senza effetto, «Aspetta
//      che il tuo amico entri» con l'amico già entrato) → QR del telefono accanto all'invito, pillola che apre il foglio del
//      telefono, riga che dice cosa manca.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { setTimeout as pausaVera } from 'node:timers/promises';
import * as THREE from 'three';
import { impostaEdizione } from '../src/natpf/natpf_edition.js';
import { makeWorld, El, $ } from './ui-world.mjs';
import { playWorld, playTrial } from './trial-world.mjs';
import { viewport, NatpfScreen } from '../src/natpf/natpf_screen.js';
import * as SS from '../src/natpf/natpf_super_shot.js';
const { POSE } = SS;
// (la soglia delle pose «-v» del codice: W/H < 1,05, anche prima che avesse un nome)
const verticale = SS.verticale || ((W, H) => W / H < 1.05);

const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
// il nodo finto della pagina di prova non ha contains (Super Shot lo usa per il fuoco) e document.querySelector dà sempre
// null: Super Shot preme «Gioca» della pagina con document.querySelector('#btn-start-match')
El.prototype.contains ||= function(){ return false; };
const qs0 = document.querySelector;
document.querySelector = sel => (sel === '#btn-start-match' ? $('btn-start-match') : qs0(sel));
test.after(() => impostaEdizione(null));

// Super Shot come nel browser: natpf_ui lo importa e lo avvia dopo 400 ms. L'import() di natpf_ui passa dal caricatore
// delle prove (register.mjs, su un altro thread): sotto carico 20 giri di setImmediate non bastavano (D4 rosso 1 volta su
// 17, rilievo dell'audit del 05/12). Si aspetta lo stesso import() e ogni giro dà al caricatore qualche ms veri
// (node:timers/promises, non il setTimeout finto del mondo di prova); l'orologio finto avanza come prima
async function conSuperShot(w){
  await import('../src/natpf/natpf_super_shot.js');
  for (let i = 0; i < 20 && !w.ui.superShot; i++){ await pausaVera(2); w.advance(100); }
  assert.ok(w.ui.superShot, 'Super Shot avviato');
  return w.ui.superShot;
}
// clic su un elemento di Super Shot (il gestore guarda e.target.closest)
const tocca = (ss, sel, dataset = {}) => { const t = { closest: s => (s === sel ? { dataset, disabled: false } : null) }; for (const l of ss.el.ls.click) l.fn({ target: t }); };
const nameAsks = link => link.sent.filter(m => m.t === 'nm' && m.on === 1).length;
const answerSkip = P => { const o = P.link.sent.filter(m => m.t === 'nm').at(-1); P._onName({ id: o?.id ?? null, v: '', skip: true }); };
const tapReady = P => { for (const fn of P.nextListeners) fn(P); };

/* ---------- D1 ---------- */
test('D1: in un\'area di ledwall 720×720 dentro una finestra 1920×1080 posa, camera e nomi seguono l\'area, non la finestra', async () => {
  impostaEdizione('generico');
  const w = await makeWorld({ controller: 'mouse' }), ss = await conSuperShot(w), { E } = w;
  const prima = { iw: globalThis.innerWidth, ih: globalThis.innerHeight };
  try {
    globalThis.innerWidth = 1920; globalThis.innerHeight = 1080;
    Object.assign(document.documentElement, { clientWidth: 1920, clientHeight: 1080 });   // come nel browser: la finestra
    globalThis.location = { ...globalThis.location, search: '?intro=0&area=0,0,720,720' };
    new NatpfScreen(null);
    assert.deepEqual(viewport(), { x: 0, y: 0, w: 720, h: 720, full: false });
    E.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 400);            // la camera del motore ha le proporzioni dell'area
    const left = sel => parseFloat(ss.el.querySelector(sel).style.left);
    ss.vai('menu'); w.advance(300);
    assert.deepEqual(E.camera.position.toArray(), [...POSE['menu-v'].camera], 'menu: posa verticale (area quadrata)');
    assert.equal(E.player.root.position.x, POSE['menu-v'].io[0], 'personaggio al centro');
    ss.vai('giocatore'); w.advance(300);
    assert.deepEqual(E.camera.position.toArray(), [...POSE['giocatore-v'].camera]);
    for (const sel of ['[data-ss-nome-io]', '[data-ss-nome-lui]']){
      const x = left(sel); assert.ok(x >= 70 && x <= 720 - 70, `${sel} dentro l'area: ${x}`);
    }
    assert.ok(left('[data-ss-nome-io]') < left('[data-ss-nome-lui]'), 'tu a sinistra, l\'avversario a destra');
    // finestra intera (niente area): la posa larga del menu, come prima
    globalThis.location = { ...globalThis.location, search: '?intro=0' };
    new NatpfScreen(null);
    assert.deepEqual(viewport(), { x: 0, y: 0, w: 1920, h: 1080, full: true });
    ss.vai('menu'); w.advance(300);
    assert.deepEqual(E.camera.position.toArray(), [...POSE.menu.camera], 'finestra 16:9: posa del menu di sempre');
  } finally {
    globalThis.innerWidth = prima.iw; globalThis.innerHeight = prima.ih;
    globalThis.location = { ...globalThis.location, search: '?intro=0' }; new NatpfScreen(null);
  }
  // nel codice niente misure della finestra: solo l'area del gioco
  const js = read('../src/natpf/natpf_super_shot.js');
  assert.doesNotMatch(js, /clientWidth|clientHeight|innerWidth|innerHeight/);
  assert.match(js, /import \{ viewport \} from '\.\/natpf_screen\.js';/);
});

/* ---------- D2 ---------- */
// condizioni @container natpf sulle proporzioni del foglio di Super Shot, valutate per un rapporto r = larghezza/altezza:
// «not Q», «Q and Q …», con Q = (min|max-aspect-ratio: a/b) o (condizione)
const frazione = t => { const [a, b] = t.split('/').map(Number); return a / (b || 1); };
function vale(cond, r){
  let i = 0; const src = cond.trim();
  const spazi = () => { while (src[i] === ' ') i++; };
  const query = () => {
    spazi(); assert.equal(src[i], '(', `condizione non capita: ${src}`); i++; spazi();
    const m = /^(min|max)-aspect-ratio:\s*([\d/ ]+?)\s*\)/.exec(src.slice(i));
    if (m){ i += m[0].length; const v = frazione(m[2].replace(/\s/g, '')); return m[1] === 'min' ? r >= v - 1e-12 : r <= v + 1e-12; }
    const v = condizione(); spazi(); assert.equal(src[i], ')', `condizione non capita: ${src}`); i++; return v;
  };
  const condizione = () => {
    spazi();
    if (src.startsWith('not ', i)){ i += 4; return !query(); }
    let v = query(); spazi();
    while (src.startsWith('and ', i)){ i += 4; v = query() && v; spazi(); }
    return v;
  };
  const v = condizione(); spazi(); assert.equal(i, src.length, `condizione non capita: ${src}`);
  return v;
}
test('D2: colonna (verticali e quadrati), 4:3 e striscia si escludono; la colonna vale esattamente dove il codice usa le pose «-v»', () => {
  const css = read('../natpf-super-shot.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const regole = [...css.matchAll(/@container natpf ([^{]*aspect-ratio[^{]*)\{/g)].map(m => m[1].trim());
  const corpo = c => css.slice(css.indexOf(`@container natpf ${c}`)).split(/\n\}/)[0];
  const colonna = regole.find(c => /\.ss-fascia \{ inset: auto 0 0 0;/.test(corpo(c)));
  const quattroTerzi = regole.find(c => /\.ss-fascia \{ width: 60cqw; \}/.test(corpo(c)));
  const striscia = regole.find(c => /\.ss-fascia \{ width: 40cqw; \}/.test(corpo(c)));
  assert.ok(colonna && quattroTerzi && striscia, regole.join(' | '));
  // le regole che dispongono le schermate con i personaggi in posa (menu, Chi gioca, Spogliatoio)
  const disposizione = [colonna, quattroTerzi, striscia];
  // le altre: solo ritocchi di «Pronti a giocare» (nessuna posa «-v»), e solo dentro la colonna
  const ritocchi = regole.filter(c => !disposizione.includes(c));
  assert.equal(ritocchi.length, 1, ritocchi.join(' | '));
  const selettori = c => [...corpo(c).matchAll(/^\s*([^{}@\n][^{}\n]*?)\s*\{/gm)].map(m => m[1].trim());
  assert.deepEqual(selettori(ritocchi[0]), ['.ss-pronto', '.ss-racc-corpo'], 'il ritocco del quadrato tocca solo «Pronti a giocare»');
  for (const r of [9/16, 3/4, 0.99, 1, 1.01, 1.04, 1.0499, 1.05, 1.06, 1.2, 4/3, 1.5, 1.51, 16/10, 16/9, 2, 2.4, 32/9]){
    const n = disposizione.filter(c => vale(c, r)).length;
    assert.ok(n <= 1, `rapporto ${r.toFixed(3)}: ${n} regole di disposizione insieme`);
    assert.equal(vale(colonna, r), verticale(r * 1000, 1000), `rapporto ${r.toFixed(3)}: colonna nel foglio = posa «-v» nel codice`);
    for (const c of ritocchi) if (vale(c, r)) assert.ok(vale(colonna, r), `rapporto ${r.toFixed(3)}: il ritocco vale solo dentro la colonna`);
  }
  assert.equal(vale(colonna, 1), true, 'Ledwall 2×2 (1:1): colonna, personaggio sopra il menu');
  assert.equal(vale(ritocchi[0], 1), true, '1:1: «Pronti a giocare» su due colonne'); assert.equal(vale(ritocchi[0], 0.9), false);
  assert.equal(vale(quattroTerzi, 4/3), true); assert.equal(vale(quattroTerzi, 1), false);
  assert.equal(SS.SOGLIA_VERTICALE, 1.05);
  assert.equal(verticale(720, 720), true); assert.equal(verticale(1050, 1000), false); assert.equal(verticale(1920, 1080), false);
  // niente @media né vw/vh nel foglio (misure dell'area del gioco)
  assert.doesNotMatch(css.replace(/@media \(prefers-reduced-motion: reduce\)/, ''), /@media|\d(vw|vh)\b/);
});

/* ---------- D3 ---------- */
// Super Shot in vista sulla pagina «Pronti a giocare» contro il computer, telefono pronto e pagina del telefono con il nome
async function prontiConTelefono(){
  impostaEdizione('generico');
  const w = await playWorld({ cal: 'play', mode: null }), ss = await conSuperShot(w), { ui, link, P } = w;
  P.device = { ...(P.device || {}), names: true };
  ss.vai('giocatore'); ss.vai('pronti'); w.advance(300);
  link.cmd('skip'); w.advance(400);
  assert.equal(ss.schermata(), 'pronti'); assert.equal(ui.lobby.mode, 'cpu'); assert.ok(ui.trial.due({ split: false }), 'scambi di prova da fare');
  assert.equal(nameAsks(link), 0, 'B98.2: in Super Shot il telefono non chiede il nome (lo dà il gioco)');
  answerSkip(P); w.advance(300);
  assert.ok(link.sent.filter(m => m.t === 'nx').at(-1)?.rd === 1, 'poi «Sono pronto»');
  return { ...w, ss };
}
test('D3: «Sono pronto» sul telefono → scambi di prova → la partita parte da sola; il telefono non chiede il nome', async () => {
  const w = await prontiConTelefono(), { E, ui, link, P, ss } = w;
  tapReady(P); w.advance(300);
  assert.ok(ui.trial.active, 'scambi di prova');
  const r = playTrial(w, undefined, { gioca: false });
  w.advance(1500);
  assert.equal(r.page, false, 'non si torna a «Pronti a giocare»');
  assert.equal(E.natpfMatchSeq, 1, 'la partita è partita senza un secondo «Sono pronto»');
  assert.equal(ss.inVista(), false);
  assert.equal(nameAsks(link), 0, 'il nome non si chiede');
  assert.equal(E.player.root.rotation.y, Math.PI, 'in partita verso la rete');
});

test('D3: la durata scelta sul computer fa lo stesso: scambi di prova e partita, senza chiedere il nome', async () => {
  const w = await prontiConTelefono(), { E, ui, link, ss } = w;
  assert.equal(ss.avvia('1'), true);
  w.advance(300);
  assert.ok(ui.trial.active, 'scambi di prova');
  const r = playTrial(w, undefined, { gioca: false });
  w.advance(1500);
  assert.equal(r.page, false, 'non si torna a «Pronti a giocare»');
  assert.equal(E.natpfMatchSeq, 1);
  assert.equal(nameAsks(link), 0, 'il nome non si chiede');
});

test('D3: la fiera resta come prima (B35): «Sono pronto» → scambi di prova → pagina «Pronto per la partita»', async () => {
  impostaEdizione('torino-2026');
  const w = await playWorld({ cal: 'play', mode: null }), { E, ui, link, P, lobby } = w;
  for (let i = 0; i < 6; i++){ await new Promise(r => setImmediate(r)); w.advance(100); }
  assert.equal(ui.superShot, undefined, 'niente Super Shot in fiera');
  P.device = { ...(P.device || {}), names: true };
  lobby.go('mode'); lobby.setMode('cpu'); lobby.go('match'); w.advance(300);
  link.cmd('skip'); w.advance(400);
  answerSkip(P); w.advance(300);
  tapReady(P); w.advance(300);
  assert.ok(ui.trial.active);
  const r = playTrial(w, undefined, { gioca: false });
  assert.equal(r.page, true, 'si torna alla pagina e la partita parte solo con «Gioca» (collaudo del 13/11)');
  assert.equal(E.natpfMatchSeq || 0, 0);
});

/* ---------- D4 ---------- */
test('D4: riga sotto le durate (funzione pura): dice cosa manca, amico e telefono', () => {
  const { motivoPronti } = SS;
  const amico = (o = {}) => motivoPronti({ modo: 'friend', durata: '3', ...o });
  assert.equal(amico({ amico: false, telefonoPronto: false }), "Manda l'invito al tuo amico e collega il tuo telefono: poi si parte con Al meglio di 3.");
  assert.equal(amico({ amico: false, telefonoPronto: true }), 'Aspetta che il tuo amico entri: poi si parte con Al meglio di 3.');
  assert.equal(amico({ amico: true, telefonoPronto: false }), 'Il tuo amico è entrato: collega il tuo telefono e si parte con Al meglio di 3.');
  assert.equal(amico({ amico: true, telefonoPronto: true, amicoPronto: false }), 'Il tuo amico sta preparando la racchetta: poi si parte con Al meglio di 3.');
  assert.equal(amico({ amico: true, telefono: false, amicoPronto: false }), 'Il tuo amico sta preparando la racchetta: poi si parte con Al meglio di 3.', 'mouse o webcam: il telefono non manca');
  assert.equal(amico({ pronta: true }), 'Scegli quanto dura e si parte.');
  // contro il computer e in due qui: i testi di prima
  assert.equal(motivoPronti({ modo: 'cpu', durata: '1' }), 'Collega la racchetta: dopo «Sono pronto» sul telefono si parte con 1 game.');
  assert.equal(motivoPronti({ modo: 'cpu', telefono: false }), 'Si parte con la durata scelta.');
  assert.equal(motivoPronti({ modo: 'split' }), 'Collega i due telefoni: quando sono pronti si parte con la durata scelta.');
});

test('D4: Sfida un amico con il telefono da collegare: invito e QR del telefono, la pillola apre il foglio del telefono', async () => {
  impostaEdizione('generico');
  const w = await makeWorld({ controller: 'phone' }), ss = await conSuperShot(w), { E, ui, link, flush } = w;
  link.forget(); w.advance(200);                                   // telefono di chi invita non ancora collegato
  tocca(ss, '[data-ss-modo]', { ssModo: 'friend' }); w.advance(200);
  tocca(ss, '[data-ss-avanti]'); await flush(); w.advance(600); await flush(); w.advance(300);
  assert.equal(ss.schermata(), 'pronti'); assert.equal(ui.lobby.mode, 'friend');
  const corpo = () => ss.el.querySelector('[data-ss-racc-corpo]').innerHTML, t = sel => ss.el.querySelector(sel).textContent;
  E.roomStatus.p2Online = true; w.advance(400);                    // l'amico entra
  // B96.4: l'invito è un blocco con il link, «Copia link» e il codice (niente più QR dell'invito accanto a quello del telefono)
  assert.match(corpo(), /data-ss-link/, 'l\'invito resta');
  assert.match(corpo(), /data-ss-copia/);
  assert.doesNotMatch(corpo(), /data-ss-qr-invito/, 'niente QR dell\'invito');
  assert.match(corpo(), /data-ss-qr>/, 'e c\'è il QR del telefono di chi invita');
  assert.equal(t('[data-ss-motivo]'), 'Il tuo amico è entrato: collega il tuo telefono e si parte con Al meglio di 3.');
  assert.equal(t('[data-ss-invito-stato]'), 'Il tuo amico è entrato ✓ Sta collegando il suo telefono');
  assert.equal(t('[data-ss-racchetta-testo]'), 'Telefono da collegare');
  // la pillola su «Pronti a giocare» apre il foglio del telefono (prima: «Pronti», dove si era già, e niente)
  assert.ok($('natpf-phone-modal').classList.contains('hidden'));
  tocca(ss, '[data-ss-racchetta]'); w.advance(100);
  assert.equal($('natpf-phone-modal').classList.contains('hidden'), false, 'foglio del telefono aperto');
  assert.equal(ui.lobby.step, 'match');
  ui.closePhone();
  // la durata senza telefono si sceglie e non parte
  assert.equal(ss.avvia('3'), false); w.advance(200);
  assert.equal(t('[data-ss-motivo]'), 'Il tuo amico è entrato: collega il tuo telefono e si parte con Al meglio di 3.');
  // telefono collegato con i sensori attivi: resta l'invito, la riga cambia
  Object.assign(link, { connected: true, L: { state: 'connected', phone: 'cal' } }); w.advance(400);
  assert.doesNotMatch(corpo(), /data-ss-qr>/, 'il QR del telefono va via');
  assert.match(corpo(), /data-ss-link/, 'resta l\'invito (B96.4)');
  assert.notEqual(t('[data-ss-racchetta-testo]'), 'Telefono da collegare');
});
