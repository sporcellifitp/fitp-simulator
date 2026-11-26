// B79 · edizione del gioco (src/natpf/natpf_edition.js, docs/b79/piano-separazione.md): generico «Tennis Simulator» di
// base, la fiera di Torino come primo pacchetto evento. Le altre prove girano «in fiera» (test/register.mjs); qui si
// provano le due edizioni mettendole a mano (impostaEdizione), e si rimette quella delle prove alla fine di ogni prova.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  EDIZIONI, EDIZIONE_BASE, scegliEdizione, edizioneDaIndirizzo, edizione, impostaEdizione, standAcceso, sceltaPersonaggi,
  mascotteAccese, graficheArena, trailerEvento, testoEdizione, applicaHtml, applicaDocumento, partnerHtml, segniRadice,
} from '../src/natpf/natpf_edition.js';
import { edizioneDiCostruzione } from '../scripts/edizione-plugin.mjs';
import { readCast, setCast, resetCast, getCast } from '../src/natpf/natpf_personaggi.js';
import { readFairMode } from '../src/natpf/natpf_fiera.js';
import { readSaver } from '../src/natpf/natpf_screensaver.js';
import { dayBoardOn } from '../src/natpf/natpf_classifica_fine.js';
import { mascotsOn } from '../src/natpf/natpf_mascotte.js';
import { cardMovesOn } from '../src/natpf/natpf_card_moves.js';
import { introPlan } from '../src/natpf/natpf_intro.js';
import { CONTROLLER_TILES } from '../src/natpf/natpf_tiles.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HTML = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const con = (id, fn) => { impostaEdizione(id); resetCast(); try { return fn(); } finally { impostaEdizione(null); resetCast(); } };
const mem = (o = {}) => ({ getItem: k => (k in o ? o[k] : null), setItem: (k, v) => { o[k] = String(v); } });

test('B79: di base il generico; indirizzo, poi costruzione; un nome sconosciuto non vale', () => {
  assert.equal(EDIZIONE_BASE, 'generico');
  assert.equal(scegliEdizione(), 'generico');
  assert.equal(scegliEdizione({ costruita: 'torino-2026' }), 'torino-2026');
  assert.equal(scegliEdizione({ search: '?edizione=generico', costruita: 'torino-2026' }), 'generico');
  assert.equal(scegliEdizione({ search: '?intro=0&edizione=Torino-2026' }), 'torino-2026');
  assert.equal(scegliEdizione({ search: '?edizione=parigi', costruita: 'boh' }), 'generico');
  assert.equal(edizioneDaIndirizzo('?stand=fiera'), null);
  assert.equal(edizioneDiCostruzione({}), 'generico');
  assert.equal(edizioneDiCostruzione({ NATPF_EDIZIONE: 'torino-2026' }), 'torino-2026');
  assert.throws(() => edizioneDiCostruzione({ NATPF_EDIZIONE: 'parigi' }), /non esiste/);
});

test('B79: le prove di sempre girano con il pacchetto della fiera (test/register.mjs)', () => {
  assert.equal(process.env.NATPF_EDIZIONE, 'torino-2026');
  assert.equal(edizione().id, 'torino-2026');
  assert.ok(standAcceso() && sceltaPersonaggi() && mascotteAccese() && graficheArena() && trailerEvento());
});

test('B79: i pacchetti hanno le stesse voci del generico (un pacchetto nuovo non ne dimentica)', () => {
  const forma = o => Object.keys(o).sort().map(k => (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? `${k}{${Object.keys(o[k]).sort()}}` : k)).join(' ');
  for (const [id, ed] of Object.entries(EDIZIONI)){ assert.equal(ed.id, id); assert.equal(forma(ed), forma(EDIZIONI.generico), id); assert.ok(Object.isFrozen(ed)); }
});

test('B79 generico: Super Shot (prima Tennis Simulator), niente evento, niente stand, Classici e basta', () => con('generico', () => {
  const ed = edizione();
  assert.equal(ed.nome, 'Super Shot'); assert.deepEqual({ ...ed.titolo }, { forte: 'Super', leggero: 'Shot' }); assert.equal(ed.evento, null); assert.equal(ed.partner, null);
  assert.ok(!standAcceso() && !sceltaPersonaggi() && !mascotteAccese() && !graficheArena() && !trailerEvento());
  assert.doesNotMatch(JSON.stringify(ed), /NATPF|Nitto|ATP|Torino|Lob|Drop|FITP/i, 'nessun marchio di evento nei testi del generico');
  // personaggi: né l'indirizzo né il valore salvato né la scelta portano le mascotte in campo
  assert.equal(readCast({ storage: mem({ 'natpf-tennis.personaggi': 'lobdrop' }), search: '?personaggi=lobdrop' }), 'sempre');
  assert.equal(setCast('lobdrop', { storage: mem() }), 'sempre'); assert.equal(getCast(), 'sempre');
  // stand: modalità fiera, salvaschermo, classifica di fine partita spenti anche con l'indirizzo, il programma Windows o i valori salvati
  assert.deepEqual(readFairMode(), { on: false, forced: false });
  assert.equal(readSaver({ storage: mem({ 'natpf-tennis.salvaschermo': '60' }), desktop: {} }), 0);
  assert.equal(dayBoardOn({ desktop: {}, dev: true, storage: mem() }), false);
  // mascotte della card
  assert.equal(mascotsOn({ desktop: {}, dev: true, storage: mem() }), false);
  assert.equal(cardMovesOn({ search: '?mascotte3d=1', desktop: {}, dev: true, storage: mem() }), false);
  // intro: solo il video senza marchi
  assert.deepEqual(introPlan({ desktop: true }).map(s => s.id), ['intro']);
  assert.deepEqual(introPlan({ search: '?lan=1' }).map(s => s.id), ['intro']);
  assert.equal(CONTROLLER_TILES[0].tag, 'Racchetta');
}));

test('B79 fiera: con il pacchetto di Torino i valori di sempre', () => con('torino-2026', () => {
  assert.equal(edizione().nome, 'NATPF Simulator');
  assert.equal(readCast({ storage: mem({ 'natpf-tennis.personaggi': 'lobdrop' }), search: '' }), 'lobdrop');
  assert.equal(readCast({ storage: mem(), search: '?personaggi=lobdrop' }), 'lobdrop');
  assert.equal(setCast('lobdrop', { storage: mem() }), 'lobdrop');
  assert.equal(readSaver({ storage: mem(), desktop: {} }), 60);
  assert.equal(dayBoardOn({ desktop: {}, storage: mem() }), true);
  assert.equal(mascotsOn({ desktop: {}, storage: mem() }), true);
  assert.equal(cardMovesOn({ search: '', desktop: {}, storage: mem() }), true);
  assert.deepEqual(introPlan({ desktop: true }).map(s => s.id), ['trailer', 'intro']);
  assert.equal(CONTROLLER_TILES[0].tag, 'NATPF');
}));

test('B79: index.html porta il generico; nessun marchio di evento nei testi in vista senza il pacchetto', () => {
  assert.match(HTML, /<html lang="it" data-edizione="generico" data-ed-striscia>/);   // B86: tabellone a striscia del generico
  assert.match(HTML, /<title data-ed="nome">Super Shot<\/title>/);
  assert.equal(applicaHtml(HTML, EDIZIONI.generico), HTML, 'applicare il generico al file non cambia niente');
  assert.doesNotMatch(HTML, /nitto-atp-finals-white\.png|Nitto ATP Finals di Torino|<b[^>]*>NATPF<\/b>/);
});

test('B79: con il pacchetto di Torino index.html ha i testi e la riga dei partner pubblicati fino alla 2026-11-22.1', () => {
  const out = applicaHtml(HTML, EDIZIONI['torino-2026']);
  assert.match(out, /<html lang="it" data-edizione="torino-2026" data-ed-stand data-ed-personaggi data-ed-partner>/);
  assert.match(out, /<title data-ed="nome">NATPF Simulator<\/title>/);
  assert.match(out, /content="NATPF Simulator: il tennis 3D delle Nitto ATP Finals di Torino\. Smartphone o webcam come racchetta, sfida 1v1, prima e terza persona\."/);
  assert.match(out, /aria-label="Arena NATPF in 3D"/);
  assert.match(out, /title="Smartphone come racchetta \(NATPF\)"/);
  assert.match(out, /class="natpf-intro"[^>]*aria-label="NATPF Simulator"/);
  assert.match(out, /<b data-ed="titolo\.forte">NATPF<\/b><i data-ed="titolo\.leggero">Simulator<\/i><\/h1>/);
  assert.match(out, /<span class="lobby-mark" data-ed="titolo\.forte">NATPF<\/span><span class="lobby-word" data-ed="titolo\.leggero">Simulator<\/span>/);
  assert.match(out, /Installa il <span data-ed="testi\.certificato">certificato NATPF<\/span> una volta/);
  assert.match(out, />Racchetta · smartphone NATPF<\/p>/);
  const riga = '<span>Un progetto</span><img src="./natpf/assets/brand/esports-fitp-neg.png" alt="Esports FITP" /><span>per le</span><img src="./natpf/assets/brand/nitto-atp-finals-white.png" alt="Nitto ATP Finals" />';
  assert.equal(partnerHtml(EDIZIONI['torino-2026']), riga);
  assert.ok(out.includes(`<footer class="intro-partners" data-ed-html="partner">${riga}</footer>`));
  assert.ok(out.includes(`<footer class="menu-partners" aria-label="Partner" data-ed-html="partner">${riga}</footer>`));
  // andata e ritorno: dal file della fiera di nuovo al generico
  assert.equal(applicaHtml(out, EDIZIONI.generico), HTML);
  assert.equal(testoEdizione('titolo.forte', EDIZIONI['torino-2026']), 'NATPF'); assert.equal(testoEdizione('non.esiste'), '');
});

test('B79: applicaDocumento fa sulla pagina quello che applicaHtml fa sul file, e non tocca una pagina già giusta', () => {
  const el = (attrs = {}) => ({ attrs: { ...attrs }, textContent: '', innerHTML: '', getAttribute(k){ return k in this.attrs ? this.attrs[k] : null; }, setAttribute(k, v){ this.attrs[k] = String(v); }, removeAttribute(k){ delete this.attrs[k]; } });
  const root = el({ 'data-edizione': 'generico' }), t = el({ 'data-ed': 'titolo.forte' }), a = el({ 'data-ed-attr': 'aria-label:testi.arena' }), p = el({ 'data-ed-html': 'partner' });
  const doc = { documentElement: root, querySelectorAll: sel => (sel === '[data-ed]' ? [t] : sel === '[data-ed-attr]' ? [a] : sel === '[data-ed-html="partner"]' ? [p] : []) };
  assert.equal(applicaDocumento(doc, EDIZIONI.generico), false); assert.equal(t.textContent, '');
  assert.equal(applicaDocumento(doc, EDIZIONI['torino-2026']), true);
  assert.equal(t.textContent, 'NATPF'); assert.equal(a.attrs['aria-label'], 'Arena NATPF in 3D'); assert.match(p.innerHTML, /nitto-atp-finals-white\.png/);
  assert.deepEqual([root.attrs['data-edizione'], 'data-ed-stand' in root.attrs, 'data-ed-personaggi' in root.attrs, 'data-ed-partner' in root.attrs], ['torino-2026', true, true, true]);
  assert.equal(applicaDocumento(doc, EDIZIONI.generico), true);
  assert.deepEqual([t.textContent, p.innerHTML, 'data-ed-stand' in root.attrs], ['Super', '', false]);
  assert.deepEqual(segniRadice(EDIZIONI.generico), { 'data-edizione': 'generico', 'data-ed-stand': false, 'data-ed-personaggi': false, 'data-ed-partner': false, 'data-ed-striscia': true });
});
