// B86 · Super Shot (src/natpf/natpf_super_shot.js): l'interfaccia nuova dell'edizione generica. Navigazione in tre
// schermate (menu, chi gioca, pronti), scelte ricordate solo per il menu, scelte passate ai controlli della lobby di
// sempre, tasti dal gestore della lobby, fiera esclusa.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  superShotDaIndirizzo, MODI, LIVELLI, DURATE, SCELTE_BASE, leggiScelte, salvaScelte, SS_CHIAVE, nomeLivello, nomeDurata,
  riassunto, schermataDaPasso, superShotInVista, vicinoInDirezione, POSE, personaggi3dSpenti, campione,
} from '../src/natpf/natpf_super_shot.js';

const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const memoria = (iniziale = {}) => { const m = new Map(Object.entries(iniziale)); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m }; };
const GEN = { id: 'generico' }, FIERA = { id: 'torino-2026' };

test('acceso solo nell\'edizione generica; ?menu=vecchio e il Campo base lo spengono; prove automatiche con ?menu=nuovo', () => {
  assert.equal(superShotDaIndirizzo('', { ed: GEN }), true);
  assert.equal(superShotDaIndirizzo('?intro=0', { ed: GEN }), true);
  assert.equal(superShotDaIndirizzo('?menu=nuovo', { ed: GEN }), true);
  for (const q of ['?menu=vecchio', '?menu=VECCHIO', '?menu=campobase', '?menu=campobase-a']) assert.equal(superShotDaIndirizzo(q, { ed: GEN }), false, q);
  // la fiera resta con la pagina dello stand, con qualunque parametro
  for (const q of ['', '?menu=nuovo', '?menu=vecchio']) assert.equal(superShotDaIndirizzo(q, { ed: FIERA }), false, q);
  assert.equal(superShotDaIndirizzo('', { ed: null }), false);
  // browser comandato dalle prove: senza parametro il menu di prima (le prove di oggi), con ?menu=nuovo Super Shot
  assert.equal(superShotDaIndirizzo('?intro=0', { auto: true, ed: GEN }), false);
  assert.equal(superShotDaIndirizzo('?intro=0&menu=nuovo', { auto: true, ed: GEN }), true);
});

test('un vocabolario solo: modi, livelli (dal più facile) e durate', () => {
  assert.deepEqual(Object.keys(MODI), ['cpu', 'split', 'friend']);
  assert.deepEqual(LIVELLI.map(l => l.id), ['bambini', 'casual', 'evento', 'pro', 'leggenda']);
  assert.deepEqual(LIVELLI.map(l => l.nome), ['Lenta', 'Media', 'Su misura', 'Esperto', 'Leggenda']);
  assert.deepEqual(DURATE.map(d => d[0]), ['1', '3', '5']);
  assert.equal(nomeLivello('pro'), 'Esperto'); assert.equal(nomeLivello('boh'), 'Su misura');
  assert.equal(nomeDurata(3), 'Al meglio di 3'); assert.equal(nomeDurata('7'), '1 game');
  // niente lineette lunghe nei testi
  for (const t of [...Object.values(MODI).flatMap(m => [m.nome, m.sotto]), ...LIVELLI.flatMap(l => [l.nome, l.sotto])]) assert.ok(!/[—–]/.test(t), t);
});

test('scelte ricordate: valori validi o quelle di base (memoria vuota, guasta, valori sconosciuti, scrittura che fallisce)', () => {
  assert.equal(SCELTE_BASE.durata, '3', 'a casa la partita di base è al meglio di 3 (scelta dell\'utente del 05/12)');
  assert.deepEqual(leggiScelte(memoria()), { ...SCELTE_BASE });
  assert.deepEqual(leggiScelte(memoria({ [SS_CHIAVE]: '{rotto' })), { ...SCELTE_BASE });
  assert.deepEqual(leggiScelte(memoria({ [SS_CHIAVE]: JSON.stringify({ modo: 'x', livello: 'dio', durata: 9 }) })), { ...SCELTE_BASE });
  assert.deepEqual(leggiScelte(null), { ...SCELTE_BASE });
  const m = memoria();
  assert.equal(salvaScelte({ modo: 'split', livello: 'pro', durata: '5', altro: 1 }, m), true);
  assert.deepEqual(JSON.parse(m.m.get(SS_CHIAVE)), { modo: 'split', livello: 'pro', durata: '5' });
  assert.deepEqual(leggiScelte(m), { modo: 'split', livello: 'pro', durata: '5' });
  assert.equal(salvaScelte(SCELTE_BASE, { setItem(){ throw new Error('piena'); } }), false);
});

test('riga sotto «Gioca»: cosa parte', () => {
  assert.equal(riassunto({ modo: 'cpu', livello: 'evento', durata: '1' }), 'Contro il computer · Su misura · 1 game');
  assert.equal(riassunto({ modo: 'split', livello: 'pro', durata: '3' }), 'In due qui · Al meglio di 3');
  assert.equal(riassunto({ modo: 'boh', livello: 'leggenda', durata: '5' }), 'Contro il computer · Leggenda · Al meglio di 5');
});

test('schermate dal passo della lobby; si vede solo con il menu della lobby o la pagina «Partita»', () => {
  assert.equal(schermataDaPasso('menu'), 'menu');
  assert.equal(schermataDaPasso('menu', 'spogliatoio'), 'spogliatoio');
  assert.equal(schermataDaPasso('menu', 'giocatore'), 'menu');
  assert.equal(schermataDaPasso('match', 'giocatore'), 'giocatore');
  assert.equal(schermataDaPasso('match', 'menu'), 'pronti');
  assert.equal(schermataDaPasso('match', 'pronti'), 'pronti');
  for (const s of ['options', 'challenges', 'ranking', 'connect', 'controller', 'warmup', 'result', 'mode']) assert.equal(schermataDaPasso(s), null, s);
  const ui = (step, sfondo = true) => ({ lobby: { step }, menuBackdrop: () => sfondo });
  assert.equal(superShotInVista(ui('menu')), true);
  assert.equal(superShotInVista(ui('match')), true);
  assert.equal(superShotInVista(ui('options')), false);
  assert.equal(superShotInVista(ui('menu', false)), false);   // in campo (allenamento, scambi di prova, partita)
  assert.equal(superShotInVista({}), false); assert.equal(superShotInVista(null), false);
});

test('frecce: il pulsante più vicino in quella direzione (come un telecomando)', () => {
  const r = (left, top, w = 100, h = 40) => ({ left, top, width: w, height: h });
  // menu: Gioca grande, sotto due modi affiancati, sotto quattro secondarie 2×2
  const R = [r(0, 0, 400, 120), r(0, 140, 190), r(210, 140, 190), r(0, 200, 190), r(210, 200, 190), r(0, 250, 190), r(210, 250, 190)];
  assert.equal(vicinoInDirezione(R, 0, 'ArrowDown'), 1);
  assert.equal(vicinoInDirezione(R, 1, 'ArrowRight'), 2);
  assert.equal(vicinoInDirezione(R, 2, 'ArrowDown'), 4);
  assert.equal(vicinoInDirezione(R, 4, 'ArrowUp'), 2);
  assert.equal(vicinoInDirezione(R, 1, 'ArrowUp'), 0);
  assert.equal(vicinoInDirezione(R, 0, 'ArrowUp'), -1);       // in cima si resta
  assert.equal(vicinoInDirezione(R, 6, 'ArrowRight'), -1);
});

test('pose della scena: una per schermata, con la variante verticale', () => {
  for (const k of ['menu', 'menu-v', 'giocatore', 'giocatore-v', 'pronti', 'spogliatoio', 'spogliatoio-v']){
    const P = POSE[k]; assert.ok(P, k);
    for (const v of [P.io, P.lui, P.camera, P.guarda]) assert.ok(v.length === 3 && v.every(Number.isFinite), k);
    assert.ok(P.fov > 20 && P.fov < 60, k);
  }
});

test('collegato: CSS nella pagina, avvio nel browser, tasti dalla lobby, «Gioca» dai controlli di sempre', () => {
  const html = read('../index.html'), uiSrc = read('../src/natpf/natpf_ui.js'), lob = read('../src/natpf/natpf_lobby.js'), ss = read('../src/natpf/natpf_super_shot.js'), css = read('../natpf-super-shot.css');
  assert.match(html, /href="\.\/natpf-super-shot\.css"/);
  assert.doesNotMatch(ss, /import '[^']*\.css'/);   // il modulo resta importabile nelle prove in node
  assert.match(uiSrc, /import\('\.\/natpf_super_shot\.js'\)[\s\S]{0,120}superShotDaIndirizzo\(cerca, \{ auto \}\)/);
  assert.match(lob, /ss\?\.inVista\?\.\(\)[^\n]*ss\.chiave\(e\)\)\{ e\.preventDefault\(\); e\.stopImmediatePropagation\(\); return; \}/);
  // la partita parte dal pulsante della pagina «Pronto per la partita» (controlli, telefono, scambi di prova: gli stessi)
  assert.ok(ss.includes("clicca('#btn-start-match')"));
  for (const s of ['#difficulty-mode-group [data-difficulty=', '[data-natpf-level=', '#match-length-group [data-games=', "$('join-form')", 'L?.startPractice', "L?.go?.('challenges')", "L?.go?.('ranking')", "L?.go?.('options')", 'L?.warmupFirst']) assert.ok(ss.includes(s), s);
  // misure legate all'area del gioco (niente vw/vh), pulsanti pieni
  assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /\d(vw|vh)\b/);
  assert.match(css, /@container natpf/);
  assert.ok(!/[—–]/.test(ss.replace(/\/\/[^\n]*/g, '')), 'niente lineette lunghe nei testi');
});

test('personaggi del codice anche dove ci sono i 3D (?personaggi3d=0); campioni dei cosmetici', () => {
  for (const q of ['?personaggi3d=0', '?personaggi3d=no', '?personaggi3d=CODICE']) assert.equal(personaggi3dSpenti(q), true, q);
  for (const q of ['', '?personaggi3d=fulmine', '?personaggi3d=1']) assert.equal(personaggi3dSpenti(q), false, q);
  assert.match(campione('racchetta', { id: 'x', colore: '#FFD23F', accento: '#121212', corde: '#FFFFFF' }), /radial-gradient/);
  assert.match(campione('scarpe', { id: 'base' }), /conic-gradient/);
});
