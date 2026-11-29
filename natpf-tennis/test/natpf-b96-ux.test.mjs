// B96 · Revisione UX e navigazione di Super Shot (docs/b96/LEGGIMI.md). Solo il generico: la fiera resta com'è.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import G from '../src/natpf/edizioni/generico.js';
import F from '../src/natpf/edizioni/torino-2026.js';

const src = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');

test('B96.2 schermo intero: nel generico mai da solo, solo su comando; tornando al menu si esce; fiera come sempre', () => {
  assert.equal(G.schermo.interoAutomatico, false); assert.equal(F.schermo.interoAutomatico, null);
  const scr = src('../src/natpf/natpf_screen.js');
  assert.match(scr, /if \(schermoInteroAutomatico\(\)\) this\.fullscreen\.armAuto\(\);/);
  assert.match(scr, /for \(const id of \['lobby-fullscreen', 'natpf-fullscreen', 'ss-fs-campo'\]\)\{\n\s+globalThis\.document\?\.getElementById/);
  assert.match(scr, /const FS_CONTROLS = '#lobby-fullscreen, #natpf-fullscreen, #ss-fs-campo,/);
  const html = src('../index.html');
  assert.ok(html.indexOf('id="ss-fs-campo"') > 0 && html.indexOf('id="ss-fs-campo"') < html.indexOf('id="natpf-pause-btn"'), 'pulsante in campo accanto alla pausa');
  assert.match(src('../natpf-super-shot.css'), /html:not\(\.con-super-shot\) \.ss-fs-campo \{ display: none !important; \}/);
  assert.match(src('../src/natpf/natpf_ui.js'), /if \(!schermoInteroAutomatico\(\) && FS && !FS\.desktop && FS\.frameless\) \{ try \{ FS\.exit\(\); \} catch \{\} \}/);
});

test('B96.3 passi del telefono veri, con lo stato di ciascuno; «Telefono pronto» solo a racchetta pronta', async () => {
  const { passiTelefono } = await import('../src/natpf/natpf_super_shot.js');
  const s = o => passiTelefono(o).passi.map(p => p.stato).join(',');
  assert.equal(s({}), 'ora,dopo,dopo');
  assert.equal(s({ connesso: true }), 'fatto,ora,dopo');
  assert.equal(s({ connesso: true, sensori: true }), 'fatto,fatto,ora');
  assert.equal(s({ connesso: true, sensori: true, pronto: true }), 'fatto,fatto,fatto');
  assert.match(passiTelefono({}).passi[1].testo, /Attiva i sensori/);
  assert.ok(!passiTelefono({}).passi.some(p => /Collega»/.test(p.testo)), 'niente «Collega»: sul telefono non c\'è');
  assert.equal(passiTelefono({ connesso: true, sensori: true }).riga, 'Sensori attivi: la racchetta si sta preparando…');
  assert.equal(passiTelefono({ connesso: true, sensori: true, pronto: true }).riga, 'Telefono pronto');
  const ss = src('../src/natpf/natpf_super_shot.js');
  assert.match(ss, /const telefonoPronto = \(\) => !!st\(\)\.phoneReady \|\| !!ui\?\.phone\?\.soonReady;/);
  assert.match(ss, /\} else if \(pronta && telPronto\)\{/);
  assert.match(ss, /mot\.classList\.add\('avviso'\)/);
  // sul telefono il pulsante si chiama davvero così
  assert.match(fs.readFileSync(new URL('../../site/tennis/racchetta.html', import.meta.url), 'utf8'), /Attiva i sensori/);
});

test('B96.4 stato dell\'invito con le parole di chi gioca, errori con Riprova', async () => {
  const { statoInvito, TESTO_COPIATO } = await import('../src/natpf/natpf_super_shot.js');
  assert.deepEqual(statoInvito({ fallita: true }), { stato: 'errore', testo: 'La partita non è stata creata: controlla la connessione a internet e riprova.', riprova: true });
  assert.equal(statoInvito({}).testo, 'Preparo la partita…');
  assert.match(statoInvito({ url: 'x' }).testo, /^In attesa del tuo amico: mandagli il link/);
  assert.equal(statoInvito({ url: 'x', dentro: true, nome: 'Luca' }).testo, 'Luca è entrato ✓ Sta collegando il suo telefono');
  assert.equal(statoInvito({ url: 'x', dentro: true, pronto: true, nome: 'Player 2' }).testo, 'Il tuo amico è pronto ✓');
  const e = statoInvito({ url: 'x', errore: 'rete', rete: 'waiting' });
  assert.equal(e.stato, 'errore'); assert.doesNotMatch(e.testo, /Player 2|host|room/i);
  assert.equal(TESTO_COPIATO, 'Link copiato! Invialo al tuo amico per farlo entrare nella partita.');
  const ss = src('../src/natpf/natpf_super_shot.js');
  assert.match(ss, /data-ss-copia/); assert.match(ss, /data-ss-condividi/); assert.match(ss, /navigator\?\.share\?\.\(\{ title:/);
  assert.match(ss, /if \(on\('\[data-ss-riprova\]'\)\)\{ if \(L\) L\.roomAskedAt = performance\.now\(\); engine\.createMultiplayerRoom\?\.\(\);/);
});
