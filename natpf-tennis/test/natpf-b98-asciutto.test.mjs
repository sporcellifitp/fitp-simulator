// B98.11 · tutorial asciutti di Super Shot (richieste dell'utente del 03/12/2026: «i tutorial devono essere molto più
// asciutti, testi grandi e sintetici»; «non usare parole come "cima", non si capiscono»). Nella fiera i testi di sempre.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { impostaEdizione, guidaAsciutta, PRESA_SEMPLICE } from '../src/natpf/natpf_edition.js';
import { GESTURES, CUES_CORTE, gestureCues } from '../src/natpf/natpf_gesture_motion.js';
import { GUIDE, GUIDA_CORTA, guidaCorta, GUIDE_CONTROLLERS } from '../src/natpf/natpf_onboarding.js';
import { TUTORIAL_CARDS, tutorialWait } from '../src/natpf/natpf_tutorial.js';
import { DRILLS, LESSON, SUGGERIMENTI_CORTI, drillHint } from '../src/natpf/natpf_training.js';
import { ETICHETTE_PRESA } from '../src/natpf/natpf_presa3d.js';
import { calPrompt } from '../src/natpf/natpf_cal_view.js';

const nudo = t => String(t).replace(/<[^>]+>/g, '');
const GERGO = /\bcim[ae]\b|\bdorso\b/i;

test('B98.11 · l’interruttore è dell’edizione: generico asciutto, fiera no', () => {
  assert.equal(guidaAsciutta(), false);
  impostaEdizione('generico');
  try { assert.equal(guidaAsciutta(), true); } finally { impostaEdizione(null); }
});

test('B98.11 · guida: per ogni passo un titolo corto e una riga sola, per ogni racchetta', () => {
  for (const g of GUIDE){
    const c = GUIDA_CORTA[g.id]; assert.ok(c, g.id);
    assert.ok(c.titolo.length <= 18, `${g.id}: titolo «${c.titolo}»`);
    for (const [ctrl] of GUIDE_CONTROLLERS){
      const r = guidaCorta(g, ctrl); assert.ok(r?.riga, `${g.id}/${ctrl}`);
      assert.ok(nudo(r.riga).length <= 52, `${g.id}/${ctrl}: «${nudo(r.riga)}» (${nudo(r.riga).length})`);
      assert.ok(!GERGO.test(r.riga), `${g.id}/${ctrl}: gergo`);
    }
  }
  assert.equal(Object.keys(GUIDA_CORTA).length, GUIDE.length);
});

test('B98.11 · gesti: al massimo due indicazioni corte per gesto, senza gergo; la fiera ha le sue di sempre', () => {
  for (const id of Object.keys(GESTURES)){
    const c = CUES_CORTE[id]; assert.ok(c, id);
    assert.ok(c.length <= 2, id);
    for (const x of c){ assert.ok(x.length <= 34, `${id}: «${x}»`); assert.ok(!GERGO.test(x), `${id}: «${x}»`); }
    assert.deepEqual(gestureCues(id, true), c);
    assert.equal(gestureCues(id, false), GESTURES[id].cues);
  }
  // dritto e pallonetto non si dicono con le stesse parole (uno gira, l'altro sale)
  assert.notEqual(CUES_CORTE.forehand[0], CUES_CORTE.lob[0]);
  for (const c of TUTORIAL_CARDS) assert.ok(CUES_CORTE[c.id], c.id);
});

test('B98.11 · esercizi e lezione: suggerimento corto con il telefono, intero con il resto e nella fiera', () => {
  for (const d of DRILLS){
    const s = SUGGERIMENTI_CORTI[d.id]; assert.ok(s, d.id);
    assert.ok(s.length <= 40 && !GERGO.test(s), `${d.id}: «${s}»`);
    assert.equal(drillHint(d, 'phone', true), s);
    assert.equal(drillHint(d, 'phone', false), d.hint.phone);
    if (d.hint.mouse) assert.equal(drillHint(d, 'mouse', true), d.hint.mouse);
  }
  for (const l of LESSON){ assert.ok(l.corto && l.corto.length <= 46 && !GERGO.test(l.corto), l.id); assert.ok(l.corto.length < l.text.length); }
  for (const e of ETICHETTE_PRESA) assert.ok(!GERGO.test(e.testo), e.testo);
  for (const t of Object.values(PRESA_SEMPLICE)) assert.ok(!GERGO.test(t), t);
});

test('B98.11 · riga in fondo alle schede e telefono fermo: corte nel generico, di sempre nella fiera', () => {
  const lunga = tutorialWait({ mode: 'phone', after: 'cal' }), corta = tutorialWait({ mode: 'phone', after: 'cal', corto: true });
  assert.match(lunga, /Sfoglia con/); assert.ok(corta.length < lunga.length / 2); assert.match(corta, /Tutto chiaro/);
  assert.equal(tutorialWait({ mode: 'review', corto: true }), '');
  const fiera = calPrompt({ stage: 'still' }).sub;
  impostaEdizione('generico');
  try { const g = calPrompt({ stage: 'still' }).sub; assert.equal(g, PRESA_SEMPLICE.still); assert.notEqual(g, fiera); } finally { impostaEdizione(null); }
});

test('B98.11 · il codice mostra i testi corti solo con l’interruttore e il CSS li fa grandi', () => {
  const leggi = f => readFileSync(new URL(f, import.meta.url), 'utf8');
  const onb = leggi('../src/natpf/natpf_onboarding.js'), tut = leggi('../src/natpf/natpf_tutorial.js'), tr = leggi('../src/natpf/natpf_training.js');
  assert.match(onb, /const asc = guidaAsciutta\(\), corta = g => \(asc \? guidaCorta\(g, c\) : null\);/);
  assert.match(onb, /class="guide-riga"/);
  assert.match(tut, /const asc = guidaAsciutta\(\); this\.root\.classList\.toggle\('asciutto', asc\);/);
  assert.match(tut, /if \(!guidaAsciutta\(\)\) this\.bg\?\.start\(\);/);
  assert.match(tr, /drillHint\(d, ctrl, guidaAsciutta\(\)\)/);
  assert.match(tr, /gestureCues\(id, guidaAsciutta\(\)\)/);
  const ui = leggi('../natpf-ui.css'), st = leggi('../natpf-ss-stadio.css');
  assert.match(ui, /\.natpf-guide \.guide-riga \{[^}]*font:/);
  assert.match(ui, /\.natpf-tutorial\.asciutto \.tut-cues li \{/);
  assert.match(st, /\.asciutta \.natpf-guide \.guide-card-title \{ font-size: min\(9cqh, 5\.2cqw\); \}/);
  assert.match(st, /\.natpf-tutorial\.asciutto \.tut-cues li \{[^}]*font: 800 min\(5cqh, 2\.9cqw\)/);
});

test('B98.11 · «cima» non si legge più da nessuna parte: gioco, fiera e pagina del telefono dicono «punta»', () => {
  // (richiesta dell'utente del 03/12: «cima la odio, parla di punta del telefono oppure indica»). Si guardano i testi,
  // non i commenti: in questi file, fuori dai commenti, la parola non c'è più.
  const leggi = f => readFileSync(new URL(f, import.meta.url), 'utf8');
  const senzaCommenti = t => t.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(r => r.replace(/(^|\s)\/\/\s.*$/, '')).join('\n');
  for (const f of ['../index.html', '../src/natpf/natpf_gesture_motion.js', '../src/natpf/natpf_training.js', '../src/natpf/natpf_direction.js',
    '../src/natpf/natpf_onboarding.js', '../src/natpf/natpf_gesture_demo.js', '../src/natpf/natpf_gesture_pose.js', '../src/natpf/natpf_super_shot.js',
    '../src/natpf/diag/diag_protocol.js', '../../site/js/tennis/grip-art.js', '../../site/js/tennis/lingua.js', '../../site/js/tennis/main.js',
    '../../site/js/tennis/racchetta.js', '../../site/tennis/racchetta.html']){
    const brutte = senzaCommenti(leggi(f)).split('\n').filter(r => /\bcima\b/i.test(r));
    assert.deepEqual(brutte.map(x => x.trim().slice(0, 90)), [], f);
  }
  assert.match(GESTURES.grip.cues.join(' '), /punta in avanti/);
  assert.equal(ETICHETTE_PRESA[0].testo, 'Punta in avanti');
});
