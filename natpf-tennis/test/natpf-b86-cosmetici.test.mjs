// B86 · Cosmetici di Super Shot (src/natpf/natpf_cosmetici.js e natpf_cosmetici_modello.js): racchetta, scarpe e
// abbigliamento del giocatore di questo computer. Memoria a parte (chiave e versione loro), validazione senza eccezioni,
// anteprima che si annulla, solo grafica (mai fisica, colpi, punteggio), mai nella fiera.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CATALOGO, PARTI, COSMETICI_KEY, COSMETICI_VERSIONE, COSMETICI_BASE, validaCosmetici, leggiCosmetici, salvaCosmetici, voce,
  cosmeticiSalvati, cosmeticiInUso, mostraAnteprima, confermaCosmetici, annullaAnteprima, versione, azzeraCosmetici, uguali, accesi,
} from '../src/natpf/natpf_cosmetici.js';

const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const memoria = (iniziale = {}) => { const m = new Map(Object.entries(iniziale)); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m }; };

test('catalogo: tre parti, «base» per prima, id unici, colori #rrggbb, nomi senza lineette lunghe', () => {
  assert.deepEqual(PARTI, ['racchetta', 'scarpe', 'abiti']);
  for (const p of PARTI){
    const L = CATALOGO[p];
    assert.equal(L[0].id, 'base', p);
    assert.equal(new Set(L.map(v => v.id)).size, L.length, p);
    for (const v of L.slice(1)) for (const [k, c] of Object.entries(v)) if (!['id', 'nome'].includes(k)) assert.match(c, /^#[0-9A-F]{6}$/i, `${p}.${v.id}.${k}`);
    for (const v of L) assert.ok(!/[—–]/.test(v.nome), v.nome);
  }
  assert.equal(voce('racchetta', 'lampo').colore, '#FFD23F');
  assert.equal(voce('scarpe', 'boh').id, 'base');
});

test('validazione: valori sconosciuti, tipi sbagliati, oggetti strani tornano «base», mai un\'eccezione', () => {
  assert.deepEqual({ ...validaCosmetici(null) }, { ...COSMETICI_BASE });
  assert.deepEqual({ ...validaCosmetici([1, 2]) }, { ...COSMETICI_BASE });
  assert.deepEqual({ ...validaCosmetici({ racchetta: 'lampo', scarpe: 7, abiti: 'pigiama', altro: 'x' }) }, { racchetta: 'lampo', scarpe: 'base', abiti: 'base' });
  const cattivo = { get racchetta(){ throw new Error('no'); }, scarpe: 'rosa' };
  assert.deepEqual({ ...validaCosmetici(cattivo) }, { racchetta: 'base', scarpe: 'rosa', abiti: 'base' });
});

test('memoria: chiave e versione loro, separata dai dati del gioco; vuota, guasta o di un\'altra versione', () => {
  assert.equal(COSMETICI_KEY, 'tennis-simulator.cosmetici');
  const m = memoria();
  assert.deepEqual({ ...leggiCosmetici({ storage: m }) }, { ...COSMETICI_BASE });
  assert.equal(salvaCosmetici({ racchetta: 'notte', scarpe: 'gialle', abiti: 'super' }, { storage: m }), true);
  assert.deepEqual(JSON.parse(m.m.get(COSMETICI_KEY)), { v: COSMETICI_VERSIONE, scelte: { racchetta: 'notte', scarpe: 'gialle', abiti: 'super' } });
  assert.deepEqual([...m.m.keys()], [COSMETICI_KEY]);   // nient'altro scritto
  assert.deepEqual({ ...leggiCosmetici({ storage: m }) }, { racchetta: 'notte', scarpe: 'gialle', abiti: 'super' });
  assert.deepEqual({ ...leggiCosmetici({ storage: memoria({ [COSMETICI_KEY]: '{rotto' }) }) }, { ...COSMETICI_BASE });
  assert.deepEqual({ ...leggiCosmetici({ storage: memoria({ [COSMETICI_KEY]: JSON.stringify({ v: 9, scelte: { racchetta: 'lime', scarpe: 'nuove' } }) }) }) }, { racchetta: 'lime', scarpe: 'base', abiti: 'base' });
  assert.equal(salvaCosmetici(COSMETICI_BASE, { storage: { setItem(){ throw new Error('piena'); } } }), false);
  assert.deepEqual({ ...leggiCosmetici({ storage: null }) }, { ...COSMETICI_BASE });
});

test('anteprima: si vede subito, si annulla o si salva; la versione cambia a ogni modifica', () => {
  const vecchio = globalThis.localStorage, m = memoria(); globalThis.localStorage = m;
  try {
    azzeraCosmetici();
    assert.deepEqual({ ...cosmeticiInUso() }, { ...COSMETICI_BASE });
    const v0 = versione();
    mostraAnteprima({ racchetta: 'corallo' });
    assert.equal(cosmeticiInUso().racchetta, 'corallo'); assert.equal(cosmeticiSalvati().racchetta, 'base'); assert.ok(versione() > v0);
    annullaAnteprima();
    assert.equal(cosmeticiInUso().racchetta, 'base'); assert.equal(m.m.size, 0);   // annullare non scrive niente
    mostraAnteprima({ racchetta: 'corallo', scarpe: 'blu' });
    assert.equal(confermaCosmetici(), true);
    assert.deepEqual({ ...cosmeticiSalvati() }, { racchetta: 'corallo', scarpe: 'blu', abiti: 'base' });
    assert.ok(uguali(cosmeticiInUso(), cosmeticiSalvati()));
    azzeraCosmetici(); assert.equal(cosmeticiSalvati().scarpe, 'blu');   // riletto dalla memoria (ricarica della pagina)
  } finally { globalThis.localStorage = vecchio; azzeraCosmetici(); }
});

test('solo nel generico; solo grafica: nessun modulo del gioco li legge', () => {
  assert.equal(accesi({ id: 'generico' }), true);
  assert.equal(accesi({ id: 'torino-2026' }), false);
  assert.equal(accesi(null), false);
  // chi li usa: il disegno dei personaggi e lo Spogliatoio. Fisica, colpi, CPU, punteggio e salvataggi del gioco no
  const dir = new URL('../src/', import.meta.url), usano = [];
  const giro = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })){ const u = new URL(f.name + (f.isDirectory() ? '/' : ''), d); if (f.isDirectory()) giro(u); else if (/\.js$/.test(f.name) && /natpf_cosmetici/.test(fs.readFileSync(u, 'utf8')) && !/natpf_cosmetici/.test(f.name)) usano.push(f.name); } };
  giro(dir);
  // (B97.11: natpf_progressi dà i prezzi degli oggetti dello Spogliatoio, solo con lo Stadio; non tocca il gioco)
  assert.deepEqual(usano.sort(), ['natpf_character.js', 'natpf_progressi.js', 'natpf_super_shot.js']);
  const mod = read('../src/natpf/natpf_cosmetici_modello.js');
  // si cambiano solo i materiali: niente geometrie, posizioni, scale
  assert.doesNotMatch(mod.replace(/\/\/[^\n]*/g, ''), /\.(position|scale|rotation)\.(set|copy)|geometry\s*=|new THREE\.(Mesh|.*Geometry)\(/);
  assert.match(read('../src/natpf/natpf_character.js'), /k === mio && cosmeticiDaRifare\(actor\)\) applicaCosmetici\(actor, \{ toyMaterial, rifaiLook: applyNatpfLook \}\)/);
});

test('disegno: racchetta per tutti, scarpe e vestiti solo sul modello del codice; «base» rimette tutto com\'era', async () => {
  const THREE = await import('three');
  const { applicaCosmetici, daRifare } = await import('../src/natpf/natpf_cosmetici_modello.js');
  const { impostaEdizione } = await import('../src/natpf/natpf_edition.js');
  const vecchio = globalThis.localStorage; globalThis.localStorage = memoria();
  const mat = new Map(), toyMaterial = (hex, kind) => { const k = `${hex}|${kind}`; if (!mat.has(k)) mat.set(k, { hex, kind }); return mat.get(k); };
  const orig = { racchetta: { tag: 'telaio-di-prima' }, shoe: { tag: 'scarpa' }, polo: { tag: 'polo' }, skin: { tag: 'pelle' } };
  const racket = new THREE.Group();
  for (const n of ['NatpfTelaio', 'NatpfGola', 'NatpfManico', 'NatpfFondello', 'NatpfPiatto']){ const m = new THREE.Mesh(); m.name = n; m.material = orig.racchetta; racket.add(m); }
  const model = new THREE.Group(), limbs = new THREE.Group();
  const pezzo = (parent, slot) => { const m = new THREE.Mesh(); m.userData.natpfSlot = slot; m.material = orig[slot]; parent.add(m); return m; };
  const scarpa = pezzo(limbs, 'shoe'), maglia = pezzo(model, 'polo'), pelle = pezzo(model, 'skin');
  let rifatti = 0;
  const rifaiLook = () => { rifatti++; scarpa.material = orig.shoe; maglia.material = orig.polo; };
  const actor = { natpfLook: 'leo', racketMesh: racket, model, natpfLimbs: { container: limbs } };
  const telaio = racket.getObjectByName('NatpfTelaio'), piatto = racket.getObjectByName('NatpfPiatto');
  try {
    impostaEdizione('generico'); azzeraCosmetici();
    // tutto «base» e mai toccato: niente cambia (come nella fiera)
    assert.equal(daRifare(actor), true);
    assert.equal(applicaCosmetici(actor, { toyMaterial, rifaiLook }), false);
    assert.equal(rifatti, 0); assert.equal(telaio.material, orig.racchetta); assert.equal(daRifare(actor), false);
    // anteprima: racchetta Lampo, scarpe Rosa, abbigliamento Super
    mostraAnteprima({ racchetta: 'lampo', scarpe: 'rosa', abiti: 'super' });
    assert.equal(daRifare(actor), true);
    applicaCosmetici(actor, { toyMaterial, rifaiLook });
    assert.equal(telaio.material.hex, 0xFFD23F); assert.equal(racket.getObjectByName('NatpfManico').material.hex, 0x121212);
    assert.equal(piatto.material, orig.racchetta);                       // il velo del piatto non si tocca
    assert.equal(scarpa.material.hex, 0xFF5DA2); assert.equal(maglia.material.hex, 0xFFD23F); assert.equal(pelle.material, orig.skin);
    // personaggio 3D: solo la racchetta
    actor.natpfPersona3d = 'fulmine'; assert.equal(daRifare(actor), true);
    applicaCosmetici(actor, { toyMaterial, rifaiLook });
    assert.equal(telaio.material.hex, 0xFFD23F); assert.equal(scarpa.material, orig.shoe); assert.equal(maglia.material, orig.polo);
    actor.natpfPersona3d = null;
    // annullata l'anteprima: di nuovo tutto com'era
    annullaAnteprima(); applicaCosmetici(actor, { toyMaterial, rifaiLook });
    assert.equal(telaio.material, orig.racchetta); assert.equal(scarpa.material, orig.shoe); assert.equal(maglia.material, orig.polo);
    // nella fiera con un'anteprima qualunque: niente cambia
    impostaEdizione('torino-2026'); mostraAnteprima({ racchetta: 'notte', scarpe: 'nere' }); applicaCosmetici(actor, { toyMaterial, rifaiLook });
    assert.equal(telaio.material, orig.racchetta); assert.equal(scarpa.material, orig.shoe);
  } finally { impostaEdizione(null); globalThis.localStorage = vecchio; azzeraCosmetici(); }
});
