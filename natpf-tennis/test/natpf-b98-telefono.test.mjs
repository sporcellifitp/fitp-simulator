// B98.2 · Il telefono di Super Shot non chiede niente che il gioco sa già (revisione del 03/12/2026): lingua del gioco
// principale nel QR e in cfg, nessuna richiesta del nome. Fiera identica.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { impostaEdizione, linguaGioco, telefonoChiedeNome, EDIZIONI } from '../src/natpf/natpf_edition.js';
import { phoneSearch } from '../src/natpf/natpf_phone_racket.js';

const con = (id, fn) => { impostaEdizione(id); try { return fn(); } finally { impostaEdizione(null); } };
const src = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');

test('B98.2 · lingua del gioco: Super Shot italiano (o ?lingua=en per le prove), fiera nessuna', () => {
  assert.equal(EDIZIONI.generico.lingua, 'it'); assert.equal(EDIZIONI['torino-2026'].lingua, null);
  assert.equal(con('generico', () => linguaGioco('')), 'it');
  assert.equal(con('generico', () => linguaGioco('?lingua=en')), 'en');
  assert.equal(con('generico', () => linguaGioco('?lingua=fr')), 'it');
  assert.equal(con('torino-2026', () => linguaGioco('?lingua=en')), null);
});

test('B98.2 · il nome sul telefono si chiede solo in fiera', () => {
  assert.equal(con('generico', () => telefonoChiedeNome()), false);
  assert.equal(con('torino-2026', () => telefonoChiedeNome()), true);
  assert.match(src('../src/natpf/natpf_phone_racket.js'), /get asksName\(\)\{ return !!this\.device\?\.names && telefonoChiedeNome\(\); \}/);
});

test('B98.2 · QR: Super Shot con la lingua del gioco, fiera come sempre', () => {
  assert.equal(con('generico', () => phoneSearch('?lan=1')), '?lan=1&ed=generico&lg=it');
  assert.equal(con('torino-2026', () => phoneSearch('?lan=1')), '?lan=1');
  assert.equal(con('torino-2026', () => phoneSearch('')), '');
});

test('B98.2 · il gioco tiene la sua lingua: parte da quella, ci torna a ogni giocatore nuovo, non la cambia un telefono', () => {
  const pr = src('../src/natpf/natpf_phone_racket.js'), lg = src('../src/natpf/natpf_lang.js');
  assert.match(pr, /this\.lang = linguaGioco\(\); this\.langListeners = new Set\(\);/);
  assert.match(pr, /if \(linguaGioco\(\)\)\{ if \(l !== this\.lang && this\.connected\) this\.link\.send\(this\._cfg\(\)\); return; \}/);
  assert.match(lg, /p\.setLang\(linguaGioco\(\) \|\| 'it', causa\)/);
});
