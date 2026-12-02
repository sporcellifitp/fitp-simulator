// B97 · Super Shot «Stadio» (docs/b97/LEGGIMI.md): la versione unica della nuova UI scelta dall'utente sul prototipo, dentro il
// gioco. Regola delle fondamenta (CLAUDE.md): cambia solo la grafica. B97.1: interruttore, caratteri e colori di J.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as P from '../src/natpf/natpf_ss_premium.js';

const read = p => fs.readFileSync(new URL(p, import.meta.url));
const G = { id: 'generico' }, F = { id: 'torino-2026' };

test('B97.1 interruttore: ?menu=stadio o la build, solo nel generico; premium e base come prima', () => {
  assert.equal(P.STILE_STADIO, 'stadio');
  assert.equal(P.stileDaIndirizzo('?menu=stadio', { ed: G }), 'stadio');
  assert.equal(P.stileDaIndirizzo('?menu=STADIO&x=1', { ed: G }), 'stadio');
  assert.equal(P.stileDaIndirizzo('', { ed: G, predefinito: 'stadio' }), 'stadio', 'acceso dalla build');
  assert.equal(P.stileDaIndirizzo('?menu=premium', { ed: G, predefinito: 'stadio' }), 'premium', 'l\'indirizzo vince sulla build');
  assert.equal(P.stileDaIndirizzo('?menu=nuovo', { ed: G, predefinito: 'stadio' }), 'base');
  for (const s of ['', '?menu=stadiox', '?menu=vecchio']) assert.equal(P.stileDaIndirizzo(s, { ed: G }), 'base', s);
  assert.equal(P.stileDaIndirizzo('?menu=stadio', { ed: F }), 'base', 'la fiera non lo vede mai');
  assert.equal(P.stileDaIndirizzo('', { ed: F, predefinito: 'stadio' }), 'base', 'mai in fiera, neanche dalla build');
});

test('B97.1 collegato: classe ss-stadio sul menu di Super Shot, foglio di stile nella pagina', () => {
  const ss = read('../src/natpf/natpf_super_shot.js').toString(), html = read('../index.html').toString();
  assert.match(ss, /stile === 'stadio'/);
  assert.match(ss, /stadio \? 'ss ss-stadio' : 'ss'/);
  assert.match(html, /href="\.\/natpf-ss-stadio\.css"/);
});

test('B97.1 caratteri Khand e Figtree nel pacchetto (woff2, licenza OFL), niente rete; misure senza vw/vh/@media', () => {
  const css = read('../natpf-ss-stadio.css').toString();
  const file = [...css.matchAll(/url\("\.\/fonts\/([^"]+)"\)/g)].map(m => m[1]);
  assert.equal(file.length, 7);
  for (const f of file){ const b = read(`../fonts/${f}`); assert.equal(b.subarray(0, 4).toString(), 'wOF2', f); assert.ok(b.length < 20000, f); }
  for (const l of ['OFL-khand.txt', 'OFL-figtree.txt']) assert.match(read(`../fonts/${l}`).toString(), /SIL Open Font License/);
  assert.doesNotMatch(css, /googleapis|https?:/);
  assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /\b\d+(\.\d+)?(vw|vh)\b|@media/);
  assert.match(css, /:root\[data-ss-stile="stadio"\]/);
  assert.match(css, /\.ss\.ss-stadio \{/);
});
