// B95.5 · Pagina del telefono con l'identità di Super Shot (ed=generico): colori, scritta nell'anello, colore della barra e
// icona. La pagina della fiera (senza ed=generico) resta uguale: i colori che erano scritti a mano ora sono variabili con
// gli stessi valori (confronto delle schermate prima e dopo: identiche; docs/b95/LEGGIMI.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { applicaEdizioneTelefono, TESTI_TELEFONO, TEMA_GENERICO } from '../../site/js/tennis/edizione-telefono.js';

const HTML = fs.readFileSync(new URL('../../site/tennis/racchetta.html', import.meta.url), 'utf8');
const STILE = HTML.slice(HTML.indexOf('<style>'), HTML.indexOf('</style>'));

test('B95.5 i valori di base delle variabili sono i colori di prima (fiera identica)', () => {
  assert.match(STILE, /:root\{--bg:#071233;--panel:#13245a;--ink:#f3f6fb;--muted:#a6b6dc;--ball:#e8ff3a;--ok:#4cff8a;--warn:#ffc04d;--bad:#ff6b5e;--pink:#ff3d8b;--bg2:#12286e;--linea:#405b9b;--anello:#2a4590;--scuro:#0b1433;--spento:#2f3a5c\}/);
  const regole = STILE.slice(STILE.indexOf('html[data-ed="generico"] .btn.big'));
  for (const c of ['#12286e', '#13245a', '#405b9b', '#2a4590', '#2f3a5c']) assert.ok(!regole.includes(c), `${c} ora è una variabile`);
});

test('B95.5 Super Shot: colori, anello, barra e icona solo con ed=generico', () => {
  // B98.13: i colori sono quelli dello «Stadio» (inchiostro e lime), come il menu sul computer
  assert.match(STILE, /html\[data-ed="generico"\]\{--bg:#10131A;--bg2:#1C2230;--panel:#1C2230;[^}]*--ball:#C8F031;/);
  assert.ok(!/FFD23F|#121212/i.test(STILE + TEMA_GENERICO.colore + TEMA_GENERICO.icona), 'niente più giallo su nero');
  const gen = STILE.split('\n').filter(r => r.includes('html[data-ed="generico"]'));
  assert.ok(gen.some(r => r.includes('#phoneTouchLock{background:#10131A}')), 'anche lo schermo durante il gioco');
  assert.equal(TESTI_TELEFONO.generico.marchio, 'SUPER SHOT');
  const attr = {}, meta = { setAttribute: (k, v) => { attr.meta = v; } }, icona = { setAttribute: (k, v) => { attr.icona = v; } };
  const big = { textContent: 'NATPF' };
  const doc = { title: '', documentElement: { setAttribute: (k, v) => { attr[k] = v; } }, getElementById: () => big,
    querySelector: sel => (sel.startsWith('meta') ? meta : sel.startsWith('link') ? icona : null) };
  assert.equal(applicaEdizioneTelefono(doc, '?ed=generico'), true);
  assert.equal(attr['data-ed'], 'generico'); assert.equal(attr.meta, TEMA_GENERICO.colore); assert.equal(attr.icona, TEMA_GENERICO.icona);
  assert.equal(big.textContent, 'SUPER SHOT');
  const fiera = { title: 'x', documentElement: { setAttribute(){ throw new Error('la fiera non si tocca'); } } };
  assert.equal(applicaEdizioneTelefono(fiera, '?lan=1'), false);
});

test('B96.8 la pagina del telefono manda un identificativo casuale solo a Super Shot (ed=generico), il gioco lo legge', () => {
  const JS = fs.readFileSync(new URL('../../site/js/tennis/racchetta.js', import.meta.url), 'utf8');
  assert.match(JS, /if \(edizioneTelefono\(location\.search\) !== 'generico'\) return null;/);
  assert.match(JS, /crypto\.getRandomValues\(b\)/, 'tirato a sorte, nessun dato del telefono');
  assert.match(JS, /send\(\{ t: 'dev', \.\.\.\(idTelefono \? \{ id: idTelefono \} : \{\}\),/);
  const LINK = fs.readFileSync(new URL('../../site/js/tennis/link.js', import.meta.url), 'utf8');
  assert.match(LINK, /typeof d\.id === 'string' && \/\^\[0-9a-f\]\{16\}\$\/\.test\(d\.id\) \? \{ id: d\.id \} : \{\}/);
});
