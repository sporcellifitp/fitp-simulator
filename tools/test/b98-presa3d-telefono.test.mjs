// B98.12 · La presa in 3D sulla pagina del telefono (Super Shot): striscia di fotogrammi del modello del gioco.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PRESA_3D, fotogrammaPresa, lettorePresa } from '../../site/js/tennis/presa-3d.js';

const HTML = fs.readFileSync(new URL('../../site/tennis/racchetta.html', import.meta.url), 'utf8');
const JS = fs.readFileSync(new URL('../../site/js/tennis/racchetta.js', import.meta.url), 'utf8');

test('B98.12 · tempi: istanti crescenti dentro il ciclo, più fitti dove la mano si chiude, durate che fanno il ciclo', () => {
  const { istanti, durate, ciclo } = PRESA_3D;
  assert.equal(istanti.length, durate.length);
  for (let i = 1; i < istanti.length; i++) assert.ok(istanti[i] > istanti[i - 1]);
  assert.ok(istanti[0] >= 0 && istanti.at(-1) < ciclo);
  assert.equal(durate.reduce((a, b) => a + b, 0), ciclo*1000);
  // tra 0,7 e 2 s la mano si chiude: almeno sei fotogrammi lì
  assert.ok(istanti.filter(t => t >= .7 && t <= 2).length >= 6);
  assert.equal(fotogrammaPresa(0), 0);
  assert.equal(fotogrammaPresa(durate[0]), 1);
  assert.equal(fotogrammaPresa(ciclo*1000 - 1), istanti.length - 1);
  assert.equal(fotogrammaPresa(ciclo*1000), 0, 'il ciclo si ripete');
});

test('B98.12 · la striscia c’è, è un WebP leggero con un fotogramma quadrato per istante', () => {
  const f = fs.readFileSync(new URL('../../site/tennis/presa-3d.webp', import.meta.url));
  assert.equal(f.subarray(0, 4).toString('latin1'), 'RIFF'); assert.equal(f.subarray(8, 12).toString('latin1'), 'WEBP');
  assert.ok(f.length < 150000, `striscia di ${f.length} byte`);
  // misure dal blocco VP8X o VP8 (larghezza = lato × fotogrammi)
  const tipo = f.subarray(12, 16).toString('latin1');
  let w = 0, h = 0;
  if (tipo === 'VP8X'){ w = 1 + f.readUIntLE(24, 3); h = 1 + f.readUIntLE(27, 3); }
  else if (tipo === 'VP8 '){ w = f.readUInt16LE(26) & 0x3fff; h = f.readUInt16LE(28) & 0x3fff; }
  else if (tipo === 'VP8L'){ const b = f.readUInt32LE(21); w = (b & 0x3fff) + 1; h = ((b >> 14) & 0x3fff) + 1; }
  assert.equal(h, PRESA_3D.lato); assert.equal(w, PRESA_3D.lato*PRESA_3D.istanti.length);
});

test('B98.12 · lettore: scorre i fotogrammi con il tempo, si ferma, e per i mancini mostra la figura allo specchio', () => {
  const el = { style: {} }; let ora = 0;
  const veri = { setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval }; let passo = null;
  globalThis.setInterval = f => { passo = f; return 7; }; globalThis.clearInterval = () => { passo = null; };
  try {
    const L = lettorePresa(el, { orologio: () => ora });
    assert.equal(L.attivo, false);
    L.start(); assert.equal(L.attivo, true);
    assert.match(el.style.backgroundImage, /presa-3d\.webp/);
    assert.equal(el.style.backgroundSize, `${PRESA_3D.istanti.length*100}% 100%`);
    assert.equal(el.style.backgroundPosition, '0.000% 0');
    ora = PRESA_3D.durate[0] + 1; passo(); assert.equal(el.style.backgroundPosition, `${(1/(PRESA_3D.istanti.length - 1)*100).toFixed(3)}% 0`);
    ora = PRESA_3D.ciclo*1000 - 1; passo(); assert.equal(el.style.backgroundPosition, '100.000% 0');
    L.mano('left'); assert.equal(el.style.transform, 'scaleX(-1)'); L.mano('right'); assert.equal(el.style.transform, '');
    L.stop(); assert.equal(L.attivo, false); assert.equal(passo, null);
  } finally { Object.assign(globalThis, veri); }
});

test('B98.12 · pagina: il riquadro c’è, si usa solo nel generico e la fiera tiene il disegno di sempre', () => {
  assert.match(HTML, /<div id="grip3d" class="hidden" aria-hidden="true"><\/div>/);
  assert.match(HTML, /#grip3d\{width:min\(72vw,270px\);aspect-ratio:1/);
  assert.match(JS, /const presa3d = edizioneTelefono\(location\.search\) === 'generico' && \$\('#grip3d'\) \? lettorePresa\(\$\('#grip3d'\)\) : null;/);
  assert.match(JS, /show\('#grip', holding && grip !== 'flat' && !presa3d\);/);
  assert.match(JS, /if \(presa3d\)\{ show\('#grip3d', tre\); if \(tre\)\{ presa3d\.mano\(\$\('#hand'\)\.value\); presa3d\.start\(\); \} else presa3d\.stop\(\); \}/);
});
