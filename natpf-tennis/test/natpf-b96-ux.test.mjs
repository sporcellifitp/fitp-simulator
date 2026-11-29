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
