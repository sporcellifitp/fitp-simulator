// B86 · tabellone a striscia di «Super Shot» (il gioco generico): una striscia orizzontale in alto al centro al posto del
// riquadro a due righe in alto a sinistra (B17.3), SOLO dove il pacchetto dell'edizione lo chiede (tabellone: 'striscia',
// radice <html> con data-ed-striscia). La fiera (torino-2026) resta identica: stesso HTML, stesse regole CSS di prima
// (le provano natpf-scoreboard.test.mjs e tools/e2e/natpf-tabellone.mjs), nessuna regola nuova che la tocchi.
// Qui: pacchetti e segno sulla radice, regole CSS della striscia e delle scritte che le stanno sotto, una striscia sola
// nello stesso schermo (natpf_ui.onScore: copia del P2 vuota, lingua dei testi a tutta larghezza). Nel browser:
// tools/e2e/natpf-tabellone.mjs (parte «generico», con le misure in pixel).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EDIZIONI, impostaEdizione, tabelloneStriscia, segniRadice, applicaHtml, applicaDocumento } from '../src/natpf/natpf_edition.js';
import { makeWorld, $ } from './ui-world.mjs';
import { secondPhone } from './trial-world.mjs';
const { NatpfPhoneRacket } = await import('../src/natpf/natpf_phone_racket.js');

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const HTML = read('index.html');
const ROUND = read('natpf-round.css');
const nocomm = s => s.replace(/\/\*[\s\S]*?\*\//g, '');
// blocco del B86 in natpf-round.css (dal commento d'intestazione alla prima regola di dopo)
const BLOCK = (() => { const a = ROUND.indexOf('B86 · TABELLONE A STRISCIA'), b = ROUND.indexOf('.nt-timing-popup,', a); assert.ok(a > 0 && b > a, 'blocco B86 in natpf-round.css'); return ROUND.slice(ROUND.lastIndexOf('/*', a), b); })();
// regole (selettore → dichiarazioni) del blocco, anche dentro @container; sel: un selettore della lista
const RULES = (() => {
  const out = [], css = nocomm(BLOCK);
  const walk = (s, at = '') => {
    let i = 0;
    while (i < s.length){
      const open = s.indexOf('{', i); if (open < 0) break;
      const head = s.slice(i, open).trim();
      let depth = 1, j = open + 1; for (; j < s.length && depth; j++){ if (s[j] === '{') depth++; else if (s[j] === '}') depth--; }
      const body = s.slice(open + 1, j - 1);
      // virgole della lista dei selettori (non quelle dentro :is(…))
      if (head.startsWith('@')) walk(body, head); else out.push({ at, sels: head.split(/,(?![^(]*\))/).map(x => x.trim().replace(/\s+/g, ' ')), body });
      i = j;
    }
  };
  walk(css);
  return out;
})();
const rule = (sel, at = '') => RULES.filter(r => r.at === at && r.sels.includes(sel)).map(r => r.body).join(';');
const S = 'html[data-ed-striscia]';
const AT_V = '@container natpf (max-aspect-ratio: 9/10)';

test('B86 pacchetti: la striscia è del generico, la fiera tiene il riquadro; segno data-ed-striscia sulla radice solo nel generico', () => {
  assert.equal(EDIZIONI.generico.tabellone, 'striscia');
  assert.equal(EDIZIONI['torino-2026'].tabellone, 'riquadro');
  assert.equal(tabelloneStriscia(EDIZIONI.generico), true);
  assert.equal(tabelloneStriscia(EDIZIONI['torino-2026']), false);
  assert.equal(tabelloneStriscia({ id: 'altro' }), false, 'un pacchetto che non lo dice ha il riquadro');
  assert.equal(segniRadice(EDIZIONI.generico)['data-ed-striscia'], true);
  assert.equal(segniRadice(EDIZIONI['torino-2026'])['data-ed-striscia'], false);
  // le prove girano «in fiera» (test/register.mjs): lì niente striscia
  assert.equal(tabelloneStriscia(), false);
  // index.html è il generico; con la fiera la radice è quella di sempre (nessun segno nuovo)
  assert.match(HTML, /<html lang="it" data-edizione="generico" data-ed-striscia>/);
  assert.match(applicaHtml(HTML, EDIZIONI['torino-2026']), /<html lang="it" data-edizione="torino-2026" data-ed-stand data-ed-personaggi data-ed-partner>/);
  // all'avvio con ?edizione=… il segno si mette e si toglie con l'edizione
  const root = { attrs: { 'data-edizione': 'generico', 'data-ed-striscia': '' }, getAttribute(k){ return k in this.attrs ? this.attrs[k] : null; }, setAttribute(k, v){ this.attrs[k] = String(v); }, removeAttribute(k){ delete this.attrs[k]; } };
  const doc = { documentElement: root, querySelectorAll: () => [] };
  applicaDocumento(doc, EDIZIONI['torino-2026']); assert.ok(!('data-ed-striscia' in root.attrs), 'fiera: niente striscia');
  applicaDocumento(doc, EDIZIONI.generico); assert.ok('data-ed-striscia' in root.attrs, 'generico: striscia');
});

test('B86 CSS: ogni regola nuova vale solo con data-ed-striscia (la fiera non cambia); misure legate allo schermo, niente vw/vh/@media, niente sfocature', () => {
  assert.ok(RULES.length > 20, `regole lette: ${RULES.length}`);
  for (const r of RULES) for (const sel of r.sels) assert.ok(sel.startsWith(`${S} `), `selettore fuori dal generico: ${sel}`);
  for (const at of new Set(RULES.map(r => r.at))) assert.ok(at === '' || at === AT_V, `solo @container natpf: ${at}`);
  const css = nocomm(BLOCK);
  assert.doesNotMatch(css, /\d(vw|vh)\b|@media|backdrop-filter|blur\(/);
  // data-ed-striscia non compare in nessun altro foglio né fuori dal blocco
  for (const f of ['natpf-ui.css', 'natpf-hud.css', 'natpf.css', 'styles.css', 'natpf-flow.css', 'natpf-servizio.css', 'natpf-tastiera.css', 'natpf-campo-base.css']) assert.doesNotMatch(read(f), /data-ed-striscia/, f);
  assert.equal(ROUND.split('data-ed-striscia').length - 1, BLOCK.split('data-ed-striscia').length - 1, 'in natpf-round.css solo nel blocco B86');
});

test('B86 CSS: striscia in alto al centro (3 cqh, unità 1 cqh, cifre 4,6, alta 6,6), metà uguali con l\'etichetta nel mezzo, colori dello «Sticker pop»', () => {
  const vars = rule(`${S} :is(#hud-root, .natpf-cue-hint, .natpf-phone-hold)`);
  assert.match(vars, /--ss-top:\s*3cqh/);
  assert.match(vars, /--ss-u:\s*min\(1cqh, calc\(\(100cqw - 2 \* var\(--ss-pausa\)\) \/ 84\)\)/, 'unità 1 cqh, più piccola solo se la striscia più larga non sta tra la pausa e il suo specchio');
  assert.match(vars, /--ss-pausa:\s*calc\(18px \+ clamp\(52px, 7cqh, 96px\) \+ 1\.2cqh\)/, 'stessa misura del pulsante della pausa (natpf-round.css, natpf-ui.css)');
  assert.match(vars, /--ss-fine:\s*calc\(var\(--ss-top\) \+ 7\.2 \* var\(--ss-u\) \+ var\(--ss-coda\)\)/);
  assert.match(rule(`${S} #top-hud-bar`), /top:\s*var\(--ss-top\);\s*left:\s*0;\s*right:\s*0;\s*justify-content:\s*center/);
  const sb = rule(`${S} .natpf-scoreboard`);
  assert.match(sb, /max-width:\s*none/); assert.match(sb, /font:\s*italic 800 calc\(3\.6 \* var\(--ss-u\)\) \/ 1 "Barlow Condensed"/);
  assert.equal(rule(`${S} body.natpf-split .natpf-scoreboard`), sb, 'stesso schermo: la stessa striscia');
  assert.match(rule(`${S} #natpf-scoreboard-p2`), /display:\s*none/, 'stesso schermo: una striscia sola');
  const box = rule(`${S} .natpf-scoreboard .sb-box`);
  assert.match(box, /grid-template-columns:\s*1fr auto 1fr/, 'le due metà larghe uguali, l\'etichetta nel mezzo');
  assert.match(box, /grid-template-rows:\s*calc\(6\.6 \* var\(--ss-u\)\)/);
  assert.match(box, /filter:\s*drop-shadow\(calc\(0\.6 \* var\(--ss-u\)\) calc\(0\.6 \* var\(--ss-u\)\) 0 rgba\(18, 18, 18, 0\.9\)\)/, 'ombra piena, senza sfocatura');
  assert.match(rule(`${S} .natpf-scoreboard .sb-row`), /display:\s*flex[\s\S]*background:\s*#121212/);
  assert.match(rule(`${S} .natpf-scoreboard .sb-them`), /grid-column:\s*3;\s*flex-direction:\s*row-reverse/, 'l\'altra riga a destra, a specchio');
  assert.match(rule(`${S} .sb-me .sb-tab`), /background:\s*#ffd23f/); assert.match(rule(`${S} .sb-them .sb-tab`), /background:\s*#ff5da2/);
  const pts = rule(`${S} .natpf-scoreboard .sb-points`);
  assert.match(pts, /width:\s*calc\(7 \* var\(--ss-u\)\)/); assert.match(pts, /border-block:\s*calc\(0\.42 \* var\(--ss-u\)\) solid #121212/);
  assert.match(pts, /background:\s*#fff6e0/); assert.match(pts, /color:\s*#121212/); assert.match(pts, /font-size:\s*calc\(4\.6 \* var\(--ss-u\)\)/);
  assert.match(rule(`${S} .natpf-scoreboard .adv .sb-points`), /background:\s*#ffd23f/, 'vantaggio: la casella «AD» gialla');
  assert.match(rule(`${S} .natpf-scoreboard .sb-games`), /width:\s*calc\(5\.4 \* var\(--ss-u\)\)[\s\S]*background:\s*#2a2a2a[\s\S]*font-size:\s*calc\(3\.8 \* var\(--ss-u\)\)/);
  const tag = rule(`${S} .natpf-scoreboard .sb-tag`);
  assert.match(tag, /grid-row:\s*1;\s*grid-column:\s*2/); assert.match(tag, /border:\s*calc\(0\.42 \* var\(--ss-u\)\) solid #121212/);
  assert.match(tag, /background:\s*#ffd23f/); assert.match(tag, /color:\s*#121212/); assert.match(tag, /font-size:\s*max\(12px, 2\.6 \* var\(--ss-u\)\)/, 'etichetta di almeno 12 px');
  assert.match(rule(`${S} .natpf-scoreboard .sb-tag[data-sb-tag="decisive"]`), /background:\s*#ff5da2/, 'punto decisivo: rosa');
  const serve = rule(`${S} .natpf-scoreboard .sb-serve`);
  assert.match(serve, /width:\s*calc\(1\.8 \* var\(--ss-u\)\)/); assert.doesNotMatch(serve, /visibility/, 'chi serve lo dice la regola di sempre (.serving .sb-serve)');
  // in verticale: sotto la pausa, tutta la larghezza, etichetta che pende sotto
  const v = rule(`${S} :is(#hud-root, .natpf-cue-hint, .natpf-phone-hold)`, AT_V);
  assert.match(v, /--ss-top:\s*calc\(18px \+ clamp\(52px, 7cqh, 96px\) \+ 1\.2cqh\)/); assert.match(v, /--ss-u:\s*min\(1cqh, calc\(\(100cqw - 32px\) \/ 64\)\)/);
  assert.match(rule(`${S} .natpf-scoreboard .sb-tag`, AT_V), /grid-row:\s*2;\s*grid-column:\s*1 \/ -1;\s*justify-self:\s*center/);
});

test('B86 CSS: «Scambio caldo», istruzioni del servizio, «In attesa di Player 2», segnale del momento giusto e «Telefono in pausa» sotto la striscia', () => {
  const under = /calc\(var\(--ss-fine\) \+ 1\.2cqh\)/;
  for (const sel of ['.natpf-hot-rally', '.natpf-serve-coach[data-side="left"]', '.natpf-serve-coach[data-side="right"]', '.natpf-serve-coach[data-call]', '#hud-root .opponent-presence-pill', '.natpf-phone-hold.with-qr']) assert.match(rule(`${S} ${sel}`), new RegExp(`top:\\s*${under.source}`), sel);
  assert.match(rule(`${S} .natpf-serve-coach`), /top:\s*max\(64px, 15cqh, calc\(var\(--ss-fine\) \+ 1\.2cqh\)\)/, 'al centro come prima, mai sopra la striscia');
  assert.match(rule(`${S} .natpf-cue-hint`), /top:\s*max\(clamp\(48px, 14cqh, 170px\), calc\(var\(--ss-fine\) \+ 1\.2cqh\)\)/);
  assert.match(rule(`${S} .natpf-phone-hold`), /top:\s*max\(22cqh, calc\(var\(--ss-fine\) \+ 1\.2cqh\)\)/);
  assert.match(rule(`${S} #hud-root .opponent-presence-pill`), /left:\s*0;\s*right:\s*0;\s*width:\s*fit-content;\s*margin-inline:\s*auto;\s*transform-origin:\s*center top/, 'centrato sotto la striscia');
  // la fiera tiene le altezze di prima (sotto il riquadro in alto a sinistra)
  const ui = nocomm(read('natpf-ui.css')), hud = nocomm(read('natpf-hud.css'));
  assert.match(ui, /\.natpf-hot-rally \{[^}]*top: calc\(var\(--sb-top, clamp\(12px, 6cqh, 64px\)\) \+ 4\.8 \* var\(--sb, clamp\(17px, 3cqh, 40px\)\)/);
  assert.match(hud, /@container natpf \(max-width: 800px\) \{\s*\.natpf-cue-hint \{\s*top: calc\(clamp\(12px, 6cqh, 64px\) \+ 5\.4 \* clamp\(17px, 3cqh, 40px\)\);/);
  assert.match(nocomm(ROUND), /#top-hud-bar \{\s*position: absolute;\s*top: var\(--sb-top\);\s*left: var\(--sb-left\);/);
  assert.match(nocomm(ROUND), /#natpf-scoreboard-p2 \{\s*position: absolute;\s*top: var\(--sb-top\);\s*left: calc\(50cqw \+ 0\.2cqw \+ var\(--sb-left\)\);/);
});

test('B86 stesso schermo: con la striscia UNA sola (copia del P2 vuota), nella lingua dei testi a tutta larghezza; in fiera una copia per metà come prima', async () => {
  const w = await makeWorld({ controller: 'phone' }), { ui, E } = w;
  const { P2 } = secondPhone(E, NatpfPhoneRacket);
  ui.split.prepare?.();
  E.natpfSplitNames = { p1: 'Giulia', p2: 'Marco' };
  assert.ok(E.startSplit(), 'stesso schermo');
  P2._onPhoneLang('en');
  Object.assign(E.score, { playerPoints: 3, opponentPoints: 3, server: 'opponent' });
  // fiera (le prove di sempre): due copie, ognuna nella lingua della sua metà
  ui.onScore(E.score, 2);
  assert.match($('natpf-scoreboard').innerHTML, /data-sb-tag="deuce"[^>]*>Parità</);
  assert.match($('natpf-scoreboard-p2').innerHTML, /data-sb-tag="deuce"[^>]*>Deuce</);
  impostaEdizione('generico');
  try {
    ui.onScore(E.score, 2);
    const sb = $('natpf-scoreboard').innerHTML;
    assert.equal($('natpf-scoreboard-p2').innerHTML, '', 'copia del P2 vuota: la striscia è una sola');
    // P1 a sinistra (riga sb-me), P2 a destra (sb-them), con chi serve
    assert.match(sb, /data-sb-row="me"[^>]*title="Giulia"[\s\S]*data-sb-row="them"[^>]*title="Marco"/);
    assert.match(sb, /class="sb-row sb-them serving"/);
    // P1 IT, P2 EN: testo a tutta larghezza in italiano (EN solo se tutti e due EN)
    assert.match(sb, /data-sb-tag="deuce"[^>]*>Parità</);
    // B98.2: in Super Shot la lingua è quella del gioco, il telefono non la cambia più
    ui.phone._onPhoneLang('en');
    ui.onScore(E.score, 2);
    assert.match($('natpf-scoreboard').innerHTML, /data-sb-tag="deuce"[^>]*>Parità</, 'il telefono non cambia la lingua');
    ui.phone.lang = 'en';                    // come con il gioco in inglese (?lingua=en)
    ui.onScore(E.score, 2);
    assert.match($('natpf-scoreboard').innerHTML, /data-sb-tag="deuce"[^>]*>Deuce</);
    assert.equal($('natpf-scoreboard-p2').innerHTML, '');
    // fuori dallo stesso schermo: come sempre, nessuna copia
    E.endSplit(); ui.onScore(E.score, 2);
    assert.equal($('natpf-scoreboard-p2').innerHTML, '');
    assert.match($('natpf-scoreboard').innerHTML, /data-sb-row="me"/);
  } finally { impostaEdizione(null); }
});
