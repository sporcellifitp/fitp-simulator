// B98.13 · Identità di Super Shot fuori dal menu (docs/b98/LEGGIMI.md §1.7): intro nativa senza il video dello stadio blu
// della fiera, riquadri di prima (rivincita, avvisi, conto alla rovescia…) con colori e caratteri dello Stadio. Solo
// grafica, solo nel generico con lo Stadio: la fiera resta com'era (stesso video, stessi colori).
// File a sé: sostituisce document, window, location e i timer (test/dom-finto.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { Node, Video, advance, resetClock } from './dom-finto.mjs';

const store = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), clear: () => m.clear() }; };
const winLs = {};
globalThis.window = globalThis; globalThis.addEventListener = (t, fn) => { (winLs[t] ||= []).push(fn); }; globalThis.removeEventListener = (t, fn) => { winLs[t] = (winLs[t] || []).filter(f => f !== fn); };
globalThis.sessionStorage = store(); globalThis.location = { search: '' };
function makePage({ search = '', seen = false } = {}){
  resetClock(); for (const k of Object.keys(winLs)) delete winLs[k];
  sessionStorage.clear(); if (seen) sessionStorage.setItem('natpf-tennis.intro', '1');
  location.search = search; delete globalThis.natpfDesktop;
  const el = new Node(), still = new Node('img'), v = new Video('ok'), palco = new Node(), start = new Node('button'), skip = new Node('button');
  still.cls.add('intro-still'); still.setAttribute('src', './media/intro-fine.webp'); v.setAttribute('src', './media/intro.mp4'); v.src = './media/intro.mp4';
  palco.cls.add('intro-stage'); palco.html = []; palco.insertAdjacentHTML = (dove, h) => palco.html.push([dove, h]);
  el.appendChild(still); el.appendChild(v); el.appendChild(palco);
  const ids = { 'natpf-intro': el, 'intro-video': v, 'intro-start': start, 'intro-skip': skip }, root = { dataset: {} };
  globalThis.document = { documentElement: root, getElementById: id => ids[id] || null, createElement: tag => (tag === 'video' ? new Video('ok') : new Node(tag)) };
  return { el, still, v, palco, root };
}
const key = (k = 'Enter') => { for (const fn of [...(winLs.keydown || [])]) fn({ type: 'keydown', key: k, preventDefault(){}, stopImmediatePropagation(){} }); };
const cls = P => [...P.el.cls].sort().join(' ');

const { NatpfIntro, introNativa, INTRO_NATIVA_MS, INTRO_MS, LOGO_INTRO } = await import('../src/natpf/natpf_intro.js');
const { impostaEdizione } = await import('../src/natpf/natpf_edition.js');
const { LOGO_MENU } = await import('../src/natpf/natpf_ss_stadio.js');
const { introSenzaVideo, edizionePlugin } = await import('../scripts/edizione-plugin.mjs');
const leggi = rel => fs.readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
const nelGenerico = t => { impostaEdizione('generico'); t.after(() => impostaEdizione(null)); };

test('B98.13 intro nativa solo in Super Shot con lo Stadio; la fiera non la vede mai', t => {
  assert.equal(introNativa('?menu=stadio'), false, 'fiera: mai, nemmeno con ?menu=stadio');
  assert.equal(introNativa(''), false);
  nelGenerico(t);
  assert.equal(introNativa('?menu=stadio'), true);
  assert.equal(introNativa('?menu=premium'), false);
  assert.equal(introNativa(''), false, 'senza la build dello Stadio (VITE_SS_MENU) resta l’intro di prima');
  assert.equal(LOGO_INTRO, LOGO_MENU, 'lo stesso marchio del menu');
  assert.ok(INTRO_NATIVA_MS <= 3000 && INTRO_NATIVA_MS < INTRO_MS.full, 'breve: non c’è un video da aspettare');
});

test('B98.13 Stadio: niente video, marchio nel palco, colori dello Stadio da subito, «premi un tasto» dopo poco', t => {
  nelGenerico(t);
  const P = makePage({ search: '?menu=stadio' }); let fine = 0;
  const intro = new NatpfIntro({ onDone: () => fine++ });
  assert.equal(intro.nativa, true);
  assert.equal(cls(P), 'intro-stadio mode-full no-video');
  assert.equal(P.root.dataset.ssStile, 'stadio', 'le variabili dello Stadio servono prima che parta il menu');
  assert.equal(P.v.plays, 0, 'il video di prima non parte'); assert.equal(P.v.getAttribute('src'), null, 'e non si scarica');
  assert.equal(P.palco.html.length, 1); assert.equal(P.palco.html[0][0], 'afterbegin'); assert.ok(P.palco.html[0][1].includes(`class="intro-logo" src="${LOGO_INTRO}"`));
  advance(INTRO_NATIVA_MS - 50); assert.ok(!P.el.cls.has('is-ready'));
  advance(60); assert.ok(P.el.cls.has('is-ready'), 'pronta dopo INTRO_NATIVA_MS, non dopo i 7,8 s del video');
  key(); assert.equal(fine, 1); assert.ok(P.el.cls.has('leaving'));
  advance(700); assert.ok(P.el.cls.has('hidden'));
  // «rivedi»: ancora senza video
  intro.play('full'); assert.equal(cls(P), 'intro-stadio mode-full no-video'); assert.equal(P.v.plays, 0);
  // un tasto durante l'animazione la salta, il secondo avvia
  key(); assert.ok(P.el.cls.has('is-ready')); key(); assert.equal(fine, 2);
});

test('B98.13 Stadio, seconda volta nella sessione: intro breve, sempre nativa (niente inquadratura del video)', t => {
  nelGenerico(t);
  const P = makePage({ search: '?menu=stadio', seen: true });
  new NatpfIntro({});
  assert.equal(cls(P), 'intro-stadio mode-short no-video');
  assert.equal(P.still.getAttribute('src'), './media/intro-fine.webp', 'l’immagine non si tocca (il CSS la nasconde)');
  advance(INTRO_MS.short + 10); assert.ok(P.el.cls.has('is-ready'));
});

test('B98.13 fiera: l’intro è quella di prima anche con ?menu=stadio (video che parte, nessun segno dello Stadio)', () => {
  const P = makePage({ search: '?menu=stadio&trailer=0' });
  const intro = new NatpfIntro({});
  assert.equal(intro.nativa, false); assert.ok(!P.el.cls.has('intro-stadio')); assert.equal(P.root.dataset.ssStile, undefined);
  assert.equal(P.v.plays, 1); assert.equal(P.v.getAttribute('src'), './media/intro.mp4'); assert.equal(P.palco.html.length, 0);
});

test('B98.13 build dello Stadio: la pagina non scarica il video di prima; fiera e build senza lo Stadio identiche a prima', () => {
  const html = leggi('index.html');
  const fuori = introSenzaVideo(html);
  assert.ok(!/src="\.\/media\/intro\.mp4"/.test(fuori.replace(/data-src=/g, 'x=')), 'niente src del video');
  assert.match(fuori, /<video class="intro-video" id="intro-video" data-src="\.\/media\/intro\.mp4" muted playsinline preload="none"/);
  assert.match(fuori, /<img class="intro-still" data-src="\.\/media\/intro-fine\.webp"/);
  assert.equal(fuori.length - html.length, 2*'data-'.length, 'cambiano solo i due attributi (auto e none hanno la stessa lunghezza)');
  const mano = (id, stile) => edizionePlugin({ id, stile }).transformIndexHtml.handler(html);
  assert.ok(mano('generico', 'stadio').includes('data-src="./media/intro.mp4"'));
  for (const [id, stile] of [['generico', ''], ['generico', 'premium'], ['torino-2026', ''], ['torino-2026', 'stadio']]){
    const h = mano(id, stile);
    assert.ok(h.includes('<video class="intro-video" id="intro-video" src="./media/intro.mp4" muted playsinline preload="auto"'), `${id} ${stile}: video di prima`);
    assert.ok(!h.includes('data-src='), `${id} ${stile}`);
  }
  // una build dello Stadio aperta con un altro stile rimette gli indirizzi
  assert.match(leggi('src/natpf/natpf_intro.js'), /querySelectorAll\?\.\('\[data-src\]'\)[^\n]*setAttribute\('src', e\.dataset\.src\)/);
});

// selettori di una regola: le virgole dentro :is(…) non separano
function fuoriParentesi(sel){ const out = []; let liv = 0, cur = ''; for (const c of sel){ if (c === '(') liv++; if (c === ')') liv--; if (c === ',' && !liv){ out.push(cur.trim()); cur = ''; } else cur += c; } if (cur.trim()) out.push(cur.trim()); return out; }

test('B98.13 CSS: variabili del gioco di prima rivestite solo con lo Stadio; intro, avviso e rivincita; misure legate allo schermo', () => {
  const css = leggi('natpf-ss-stadio.css');
  const b = css.slice(css.indexOf('/* ── B98.13 · identità fuori dal menu'));
  assert.ok(b.length > 2000 && css.indexOf('/* ── B98.13 · identità fuori dal menu') > 0);
  const nudo = b.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(nudo, /\d(px|vw|vh)\b|@media/);
  assert.match(nudo, /:root\[data-ss-stile="stadio"\] \{\s*--font-display: var\(--st-d\); --font-text: var\(--st-t\);[\s\S]*?--ball: var\(--st-lime\); --ball-ink: var\(--st-inch\);/);
  // ogni regola del pezzo vale solo con lo Stadio (radice segnata) o sull'intro nativa
  for (const r of nudo.split('}').map(x => x.trim()).filter(Boolean)){
    const sel = r.split('{')[0].trim();
    if (!sel || sel.startsWith('@keyframes') || /^(\d+%|from|to|0%, 100%)/.test(sel) || /^\d+%.*$/.test(sel)) continue;
    for (const s of fuoriParentesi(sel))
      assert.ok(/^:root\[data-ss-stile="stadio"\]/.test(s) || /^(\d+%|from|to)/.test(s), `selettore fuori dallo Stadio: ${s.slice(0, 80)}`);
  }
  assert.match(nudo, /:root\[data-ss-stile="stadio"\] \.natpf-intro\.intro-stadio :is\(\.intro-video, \.intro-still, \.intro-title\) \{ display: none; \}/);
  assert.match(nudo, /:root\[data-ss-stile="stadio"\] \.natpf-toast \{ top: 14cqh; bottom: auto;/);
  assert.match(nudo, /:root\[data-ss-stile="stadio"\] \.rematch-card \{[^}]*background: var\(--st-bianco\)/);
  // i colori di prima restano i valori di base (fiera)
  assert.match(leggi('natpf-ui.css'), /--ink-950: #050a1c;[\s\S]*?--ball: #e3ff36;[\s\S]*?--pink: #ff3d8b;/);
  assert.ok(fs.existsSync(new URL('../public' + LOGO_INTRO.slice(1), import.meta.url)), 'il marchio è nel gioco');
});

test('B98.13 Classifiche: la regola del punteggio usa i nomi dei livelli dell’edizione (fiera: la frase di sempre)', async t => {
  const { SCORE_RULE, scoreRule } = await import('../src/natpf/natpf_match_stats.js');
  assert.equal(scoreRule(), SCORE_RULE, 'fiera identica');
  assert.match(SCORE_RULE, /Bambini ×1 · Facile ×1,1 · Evento ×1,4/);
  nelGenerico(t);
  const r = scoreRule();
  assert.match(r, /^Punteggio = % di punti vinti × livello \(Lenta ×1 · Media ×1,1 · Su misura ×1,4 · Esperto ×1,6 · Leggenda ×/);
  assert.doesNotMatch(r, /Bambini|Facile|Evento/);
  assert.match(leggi('src/natpf/natpf_lobby.js'), /\$\{MATCH_ORDER_RULE\}\. \$\{scoreRule\(\)\}\./);
});

test('B98.13 testi della fiera non più leggibili in Super Shot: suggerimento della pausa e riga del certificato in LAN', async () => {
  const { applicaHtml, EDIZIONI } = await import('../src/natpf/natpf_edition.js');
  const html = leggi('index.html');
  const gen = applicaHtml(html, EDIZIONI.generico), fiera = applicaHtml(html, EDIZIONI['torino-2026']);
  assert.match(gen, /id="natpf-pause-btn"[^>]* title="Pausa \(Esc\)" /);
  assert.doesNotMatch(gen, /pannello dello stand"|PREPARA I TELEFONI|versione LAN classica/);
  assert.match(fiera, /id="natpf-pause-btn"[^>]* title="Pausa \(Esc\) · tenuto premuto 3 secondi: pannello dello stand"/);
  assert.match(fiera, /torna al QR del controller\.<span data-ed="testi\.certificatoLan"> Nella versione LAN classica apri anche «PREPARA I TELEFONI» sul PC\.<\/span><\/p>/);
});

test('B98.14 conto alla rovescia, avviso della mano e tastiera: colori scritti a mano nel gioco di prima, rivestiti solo con lo Stadio', () => {
  const css = leggi('natpf-ss-stadio.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const R = ':root[data-ss-stile="stadio"]';
  for (const sel of ['.prematch-box', '.prematch-num', '.natpf-hand-notice', '.natpf-tastiera', '.natpf-tastiera .osk-k', '.natpf-tastiera .osk-done', '.natpf-tastiera.shift .osk-shift'])
    assert.ok(css.includes(`${R} ${sel} {`), `manca ${sel}`);
  assert.match(css, /\.prematch-box \{[^}]*background: var\(--st-bianco\); color: var\(--st-inch\);/);
  assert.match(css, /\.natpf-tastiera \.osk-done \{[^}]*background: var\(--st-lime\)/);
  // i fogli di prima non cambiano: la fiera tiene blu notte, azzurro e rosa
  assert.match(leggi('natpf-tastiera.css'), /\.natpf-tastiera\.shift \.osk-shift \{ background: #4dd7ff;/);
  assert.match(leggi('natpf-ui.css'), /\.prematch-box \{[^}]*border: 3px solid var\(--ball\); background: linear-gradient\(180deg, rgba\(19, 33, 79, 0\.96\)/);
});

test('B98.14 foglio «Collega il telefono» in Super Shot: presa e gesto in 3D, «Torna al menu», niente collegamento di prova', () => {
  const ui = leggi('src/natpf/natpf_ui.js');
  assert.match(ui, /export const foglio3DKey = step => \(step === 'prova' \|\| step === 'verifica' \? 'forehand' : 'grip'\);/);
  assert.match(ui, /export const testoChiudiFoglio = \(ed = edizione\(\)\) => \(ed\?\.id === 'generico' \? 'Torna al menu' : 'Torna alla lobby'\);/);
  // solo dove l'edizione chiede il 3D (fiera: gesti3D() falso, il disegno resta) e solo se WebGL c'è
  assert.match(ui, /_foglio3D\(step\)\{\n    if \(!gesti3D\(\) \|\| typeof document === 'undefined'\) return;/);
  assert.match(ui, /const d = getPresa3D\('foglio'\); if \(!d\.available\) return;/);
  assert.match(ui, /closePhone\(\)\{ show\(this\.modal, false\); this\._foglio3d\?\.stop\?\.\(\);/, 'chiuso il foglio la figura si ferma');
  assert.match(ui, /this\.engine\.autoPlayMode \? testoChiudiFoglio\(\) : 'Torna al campo';\n    this\._foglio3D\(step\);/);
  const css = leggi('natpf-ss-stadio.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const R = ':root[data-ss-stile="stadio"] #natpf-phone-modal';
  assert.ok(css.includes(`${R} .sheet-link { display: none; }`));
  assert.ok(css.includes(`${R} .natpf-steps li.on { background: var(--st-inch); color: var(--st-bianco);`));
  assert.ok(css.includes(`${R} .natpf-phone-info .ss-presa3d {`));
});

