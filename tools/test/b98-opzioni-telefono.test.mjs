// B98.17 · decisione dell'utente del 04/12 sulle opzioni del telefono che toccano i gesti («tienile, nomi semplici»):
// in Super Shot (ed=generico) restano «Gesti: Normali / Piccoli», «Colpisci solo con il dito sullo schermo» e «Gioca con i
// tocchi», con gli stessi valori di prima (standard / compact, intentGate); la fiera tiene i testi di sempre.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TESTI_TELEFONO, OPZIONI_FIERA, rinominaOpzioni } from '../../site/js/tennis/edizione-telefono.js';
import { phoneEn } from '../../site/js/tennis/lingua.js';

// pagina finta con le stesse righe di racchetta.html
function pagina(){
  const nodo = (props = {}) => ({ nodeType: 1, ...props });
  const testoMov = { nodeType: 3, textContent: 'Movimento ' };
  const opt = [{ value: 'standard', textContent: 'Naturale' }, { value: 'compact', textContent: 'Corto / compatto' }];
  const labMov = nodo({ childNodes: [testoMov] });
  const sel = nodo({ options: opt, closest: () => labMov });
  const span = { textContent: 'Riconosci il gesto solo mentre tengo premuto' };
  const labGate = nodo({ querySelector: () => span });
  const gate = nodo({ closest: () => labGate });
  return { doc: { getElementById: id => ({ motionRange: sel, intentGate: gate })[id] || null }, testoMov, opt, span };
}

test('B98.17 i testi della pagina sono quelli che la funzione cerca (fiera)', () => {
  const html = readFileSync(new URL('../../site/tennis/racchetta.html', import.meta.url), 'utf8');
  assert.match(html, /<label>Movimento <select id="motionRange"><option value="standard">Naturale<\/option><option value="compact">Corto \/ compatto<\/option><\/select><\/label>/);
  assert.match(html, /<label><span>Riconosci il gesto solo mentre tengo premuto<\/span><input id="intentGate" type="checkbox"><\/label>/);
  assert.match(html, /id="enableTouch">Gioca con i tocchi</);
  assert.deepEqual(OPZIONI_FIERA, { movimento: 'Movimento', naturale: 'Naturale', corto: 'Corto / compatto', tengoPremuto: 'Riconosci il gesto solo mentre tengo premuto' });
});

test('B98.17 Super Shot: nomi semplici, stessi valori', () => {
  const P = pagina();
  rinominaOpzioni(P.doc);
  assert.equal(P.testoMov.textContent, 'Gesti ');
  assert.deepEqual(P.opt.map(o => [o.value, o.textContent]), [['standard', 'Normali'], ['compact', 'Piccoli']]);
  assert.equal(P.span.textContent, 'Colpisci solo con il dito sullo schermo');
  assert.deepEqual(Object.keys(TESTI_TELEFONO.fiera), Object.keys(TESTI_TELEFONO.generico), 'i testi delle due edizioni hanno le stesse voci');
  rinominaOpzioni(P.doc); assert.equal(P.span.textContent, 'Colpisci solo con il dito sullo schermo', 'due volte: uguale');
});

test('B98.17 in inglese i nomi nuovi hanno la loro traduzione', () => {
  for (const [it, en] of [['Gesti', 'Swings'], ['Normali', 'Normal'], ['Piccoli', 'Small'], ['Colpisci solo con il dito sullo schermo', 'Hit only with a finger on the screen']]) assert.equal(phoneEn(it), en, it);
});
