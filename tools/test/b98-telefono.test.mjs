// B98.2 · Pagina del telefono di Super Shot senza domande (revisione del 03/12/2026): la lingua e il nome arrivano dal
// gioco principale. La fiera resta com'è (selettore IT/EN e «Come ti chiami?» sul telefono).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { searchConEdizione, linguaDalGioco, LINGUA_PARAM } from '../../site/js/tennis/edizione-telefono.js';

const HTML = fs.readFileSync(new URL('../../site/tennis/racchetta.html', import.meta.url), 'utf8');
const JS = fs.readFileSync(new URL('../../site/js/tennis/racchetta.js', import.meta.url), 'utf8');

test('B98.2 · il QR di Super Shot porta la lingua del gioco; quello della fiera non cambia di un carattere', () => {
  assert.equal(LINGUA_PARAM, 'lg');
  assert.equal(searchConEdizione('?lan=1', true, 'it'), '?lan=1&ed=generico&lg=it');
  assert.equal(searchConEdizione('', true, 'en'), '?ed=generico&lg=en');
  assert.equal(searchConEdizione('?peer=x', true), '?peer=x&ed=generico');
  assert.equal(searchConEdizione('?lan=1', false, 'en'), '?lan=1');
  assert.equal(searchConEdizione('', false, 'it'), '');
});

test('B98.2 · la pagina prende la lingua dal QR solo in Super Shot', () => {
  assert.equal(linguaDalGioco('?ed=generico&lg=en'), 'en');
  assert.equal(linguaDalGioco('?ed=generico&lg=it'), 'it');
  assert.equal(linguaDalGioco('?ed=generico'), 'it', 'QR di un gioco di prima: italiano');
  assert.equal(linguaDalGioco('?ed=generico&lg=xx'), 'it');
  assert.equal(linguaDalGioco('?lg=en'), null, 'fiera: la sceglie chi gioca');
  assert.equal(linguaDalGioco(''), null);
});

test('B98.2 · in Super Shot niente selettori della lingua né richiesta del nome; in fiera restano', () => {
  assert.match(HTML, /html\[data-ed="generico"\] :is\(#langBar,#langOptions,#langLock,#nameBox\)\{display:none!important\}/);
  for (const id of ['langBar', 'langOptions', 'langLock', 'nameBox']) assert.match(HTML, new RegExp(`id="${id}"`), `${id} resta nella pagina (fiera)`);
  assert.match(JS, /const linguaGioco = linguaDalGioco\(location\.search\);/);
  assert.match(JS, /if \(!linguaGioco\) writeLang\(lang\);/, 'la lingua del gioco non si salva sul telefono');
});
