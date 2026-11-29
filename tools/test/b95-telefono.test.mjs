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
  assert.match(STILE, /html\[data-ed="generico"\]\{--bg:#121212;--bg2:#262626;--panel:#262626;[^}]*--ball:#FFD23F;/);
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
