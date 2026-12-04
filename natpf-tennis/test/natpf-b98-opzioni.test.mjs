// B98.5 · Opzioni di Super Shot senza le voci ereditate dalla fiera (revisione del 03/12/2026): puntatore da ledwall e
// «Movimenti come nel video» hanno il valore fisso dell'edizione e non si mostrano; via anche «All'avvio» e «Rivedi
// l'intro». Fiera identica: le voci restano e si scelgono.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EDIZIONI, impostaEdizione, puntatoreFisso, movimentiVideoFissi } from '../src/natpf/natpf_edition.js';
import { pointerPref } from '../src/natpf/natpf_cursor.js';
import { readForehandVideo } from '../src/natpf/natpf_forehand_video.js';

const src = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const mem = v => ({ getItem: () => v });

test('B98.5 · valori fissi nell\'edizione: Super Shot sì, fiera no', () => {
  assert.equal(puntatoreFisso(EDIZIONI.generico), 'normale');
  assert.equal(movimentiVideoFissi(EDIZIONI.generico), true);
  assert.equal(puntatoreFisso(EDIZIONI['torino-2026']), null);
  assert.equal(movimentiVideoFissi(EDIZIONI['torino-2026']), null);
  assert.equal(puntatoreFisso({}), null); assert.equal(movimentiVideoFissi({}), null);
});

test('B98.5 · puntatore: in Super Shot sempre Normale, anche nel programma Windows e con «Grande» salvato; in fiera come sempre', () => {
  assert.equal(pointerPref('grande', { desktop: true, fisso: 'normale' }), 'normale');
  assert.equal(pointerPref(null, { desktop: true, fisso: 'normale' }), 'normale');
  // fiera (nessun valore fisso): Grande di base nel programma, Normale nel browser, la scelta salvata vale
  assert.equal(pointerPref(null, { desktop: true }), 'grande');
  assert.equal(pointerPref(null, { desktop: false }), 'normale');
  assert.equal(pointerPref('normale', { desktop: true }), 'normale');
  assert.equal(pointerPref('grande', { desktop: false, fisso: null }), 'grande');
});

test('B98.5 · movimenti come nel video: in Super Shot sempre accesi, anche con «No» salvato; l\'indirizzo resta per i confronti', () => {
  assert.equal(readForehandVideo({ storage: mem('0'), search: '', fisso: true }), true);
  assert.equal(readForehandVideo({ storage: mem('0'), search: '?dritto=prima', fisso: true }), false);
  // fiera: la scelta salvata vale
  assert.equal(readForehandVideo({ storage: mem('0'), search: '', fisso: null }), false);
  assert.equal(readForehandVideo({ storage: mem(null), search: '', fisso: null }), true);
  // di base il valore fisso viene dall'edizione
  impostaEdizione('generico');
  try { assert.equal(readForehandVideo({ storage: mem('0'), search: '' }), true); } finally { impostaEdizione(null); }
  assert.equal(readForehandVideo({ storage: mem('0'), search: '' }), false);
});

test('B98.5 · pagina Opzioni di Super Shot: voci nascoste, pulsante dello schermo leggibile, due colonne sugli schermi larghi', () => {
  const ss = src('../natpf-super-shot.css'), st = src('../natpf-ss-stadio.css'), html = src('../index.html');
  const regola = ss.split('\n').find(l => l.includes('#natpf-fs-start') && l.startsWith('html.con-super-shot'));
  assert.ok(regola, 'regola che nasconde');
  for (const s of ['#natpf-fs-start', '.lobby-row:has([data-natpf-pointer])', '.lobby-row:has([data-natpf-dritto])', '[data-option="intro"]', '.lobby-row:has([data-option="specials"])']) assert.ok(regola.includes(s), s);
  assert.match(regola, /display: none !important/);
  // le voci nascoste esistono davvero nella pagina (i selettori non sono rimasti indietro)
  for (const s of ['id="natpf-fs-start"', 'data-natpf-pointer="grande"', 'data-natpf-dritto="1"', 'data-option="intro"', 'id="natpf-grafica-row"', 'id="natpf-campo-row"', 'id="natpf-rimbalzo-row"', 'data-option="specials"', 'data-natpf-hand="right"', 'data-natpf-cue="auto"', 'data-natpf-trail="1"']) assert.ok(html.includes(s), s);
  // pulsante dello schermo intero: testo scuro su chiaro anche quando è «premuto» (prima bianco su bianco)
  assert.match(st, /\.seg-btn\.seg-fs\[aria-pressed="true"\] \{ background: var\(--st-bianco\); color: var\(--st-inch\);/);
  // due colonne solo sugli schermi larghi, dentro il contenitore del gioco (niente vw/vh né @media)
  const i = st.indexOf('/* B98.5 · Opzioni compatte'); assert.ok(i > 0);
  const blocco = st.slice(i, st.indexOf('\n}\n', i));
  assert.match(blocco, /@container natpf \(min-aspect-ratio: 21\/20\)/);
  assert.match(blocco, /\[data-page="options"\]\.on \{ display: grid; grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1fr\)/);
  assert.doesNotMatch(blocco, /\d(vw|vh)\b|@media/);
});

// B98 · decisione dell'utente del 04/12 sul «Rimbalzo realistico»: resta in Super Shot, spento di base, senza «prova»;
// in fiera la riga non c'è e il rimbalzo è sempre quello di sempre
test('B98 decisione 2: Rimbalzo realistico resta nel generico, spento di base; la fiera non lo ha', async () => {
  const { REAL_BOUNCE_DEFAULT, readRealBounce } = await import('../src/natpf/natpf_rimbalzo.js');
  assert.equal(REAL_BOUNCE_DEFAULT, false);
  const vuoto = { getItem: () => null, setItem(){} };
  assert.equal(readRealBounce({ storage: vuoto, ed: { fisica: { sceltaRimbalzo: true } } }), false, 'senza scelta salvata: spento');
  assert.equal(readRealBounce({ storage: { getItem: () => '1' }, ed: { fisica: { sceltaRimbalzo: false } } }), false, 'fiera: sempre spento');
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const riga = html.slice(html.indexOf('id="natpf-rimbalzo-row"'), html.indexOf('id="natpf-grafica-row"'));
  assert.match(riga, /<span class="lobby-label">Rimbalzo realistico<\/span>/);
  assert.doesNotMatch(riga, /prova/i, 'nessuna «prova» nella riga');
  const ed = fs.readFileSync(new URL('../src/natpf/edizioni/generico.js', import.meta.url), 'utf8'), fi = fs.readFileSync(new URL('../src/natpf/edizioni/torino-2026.js', import.meta.url), 'utf8');
  assert.match(ed, /fisica: Object\.freeze\(\{ sceltaRimbalzo: true \}\)/); assert.match(fi, /fisica: Object\.freeze\(\{ sceltaRimbalzo: false \}\)/);
});

// B98 · decisione dell'utente del 04/12 sui gesti imparati: via il pulsante da Super Shot; l'azzeramento resta automatico
test('B98 decisione 3: «Dimentica pallonetto e palla corta imparati» non c\'è in Super Shot, l\'azzeramento resta automatico', () => {
  const css = fs.readFileSync(new URL('../natpf-super-shot.css', import.meta.url), 'utf8');
  const riga = css.split('\n').find(l => l.startsWith('html.con-super-shot :is(#natpf-fs-start'));
  assert.ok(riga?.includes('.lobby-row:has([data-option="specials"])') && riga.endsWith('{ display: none !important; }'));
  const tel = fs.readFileSync(new URL('../src/natpf/natpf_phone_racket.js', import.meta.url), 'utf8');
  // nuova calibrazione (profilo nuovo) e «Nuovo giocatore» (resetPlayer) azzerano quello che il gioco ha imparato
  assert.match(tel, /this\.shapeModel\.seed\(profileShapePower\(this\.profile\)\); this\.resetSpecials\(\);/);
  assert.match(tel, /resetPlayer\([^)]*\)\{[\s\S]{0,600}this\.resetSpecials\(\);/);
  // in fiera il pulsante resta (stessa pagina, la regola vale solo con Super Shot)
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /data-option="specials">Dimentica pallonetto e palla corta imparati</);
});
