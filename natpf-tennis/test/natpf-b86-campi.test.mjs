// B86 · qualità grafica dei campi di «Super Shot» (docs/b86/campi.md; analisi in docs/b86/campi-analisi.md):
//   • livelli Alto, Medio, Basso: scelta automatica dalla macchina, scelta a mano salvata, ?grafica= nell'indirizzo, controllo
//     dei fotogrammi che scende di un livello; SOLO nel generico (la fiera non li accende e non cambia niente);
//   • texture di rumore fatta nel codice: deterministica, piccola, a media zero, periodica;
//   • superficie, rete, cielo, prato, chiome e spalti calcolati negli shader: i punti dove si innestano in three esistono;
//   • ogni campo a ogni livello resta leggero (mesh, triangoli; il Basso non pesa più di prima), le tele restano piccole, le
//     righe non sono più geometria;
//   • la memoria del campo (anche le texture nelle uniform e la mappa d'ambiente) si libera cambiando campo;
//   • ombre finte a terra e prova delle prestazioni (funzioni pure).
// Le altre prove girano «in fiera» (test/register.mjs): qui l'edizione si mette a mano e si rimette alla fine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { impostaEdizione, livelliGrafica, EDIZIONI } from '../src/natpf/natpf_edition.js';
import { LIVELLI, ORDINE_LIVELLI, livelloAuto, leggiSceltaGrafica, salvaSceltaGrafica, risolviLivello, livelloSotto, sorveglianzaFps, infoDispositivo, GRAFICA_KEY, SCELTE_GRAFICA } from '../src/natpf/natpf_qualita.js';
import { generaRumore, texturaRumore, RUMORE_LATO, materialeSuperficie, materialeRete, materialeCielo, materialePrato, conFogliame, conDettaglioFermi, materialeSpalti,
  ombreAterra, inviluppo, geometriaNuvole, geometriaCiuffo, datiAmbiente, AMBIENTE_LATO, creaMappaAmbiente } from '../src/natpf/natpf_superfici.js';
import { installNatpfArena, liberaAmbiente, textureDelMateriale, AMBIENTI } from '../src/natpf/natpf_arena.js';
import { buildCampoAperto, costruisciAllAperto, PALLA_GIALLA, COLORI_APERTO, contrasto, luminanza, MISURE_APERTO, NUVOLE_APERTO } from '../src/natpf/natpf_campo_aperto.js';
import { TEMI_CAMPI } from '../src/natpf/natpf_campi_aperti.js';
import { PALETTE_CAMPI } from '../src/natpf/natpf_campi.js';
import { renderPixelRatio, impostaTettoPixel } from '../src/natpf/natpf_camera.js';
import { parametriProva, pianoProva, riassunto, provaRichiesta } from '../src/natpf/natpf_prova_grafica.js';

const con = (id, fn) => { impostaEdizione(id); try { return fn(); } finally { impostaEdizione(null); } };
function finto(){
  return new Proxy({ measureText: t => ({ width: String(t).length*10 }), createLinearGradient: () => ({ addColorStop(){} }), createRadialGradient: () => ({ addColorStop(){} }) },
    { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
}
const tele = () => { const fatte = []; return { fatte, tela: (w, h) => { const x = finto(), c = { width: w, height: h, x, getContext: () => x }; fatte.push(c); return c; } }; };
const casoFisso = (s = 20261126) => () => ((s = (s*16807) % 2147483647) / 2147483647);
const archivio = (v = {}) => { const m = new Map(Object.entries(v)), scritti = []; return { scritti, getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, x) => { scritti.push([k, String(x)]); m.set(k, String(x)); } }; };
function motore(renderer = null){
  const scene = new THREE.Scene(), hemi = new THREE.HemisphereLight(), sunLight = new THREE.DirectionalLight(), fill = new THREE.DirectionalLight();
  sunLight.shadow.mapSize.set(2048, 2048);
  scene.add(hemi, sunLight, fill);
  return { scene, sunLight, hemi, fill, playerRole: 'p1', renderer };
}
const rendererFinto = (gpu = 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)') => ({
  pr: 1, setPixelRatio(v){ this.pr = v; }, getPixelRatio(){ return this.pr; }, capabilities: { getMaxAnisotropy: () => 16 },
  getContext: () => ({ RENDERER: 7937, getExtension: () => null, getParameter: () => gpu }),
});
const costruttoriVeri = () => { const { tela } = tele(), caso = casoFisso(); return { aperto: (sc, o) => buildCampoAperto(sc, { ...o, tela, caso }), ...Object.fromEntries(Object.entries(TEMI_CAMPI).map(([id, T]) => [id, (sc, o) => costruisciAllAperto(sc, T, { ...o, tela, caso })])) }; };

/* ---------- livelli di qualità ---------- */
test('B86: tre livelli; il Basso non pesa più di prima (densità 1, ombre 1024, figura leggera del pubblico)', () => {
  assert.deepEqual(ORDINE_LIVELLI, ['alto', 'medio', 'basso']);
  assert.deepEqual(SCELTE_GRAFICA, ['auto', 'alto', 'medio', 'basso']);
  for (const id of ORDINE_LIVELLI) for (const k of ['pixel', 'ombre', 'dettaglio', 'materiali', 'quality', 'pubblico']) assert.ok(k in LIVELLI[id], `${id}.${k}`);
  assert.equal(LIVELLI.alto.pixel, 2, 'l\'Alto disegna come prima (densità fino a 2)');
  assert.equal(LIVELLI.basso.pixel, 1); assert.equal(LIVELLI.basso.ombre, 1024); assert.equal(LIVELLI.basso.materiali, false);
  assert.ok(LIVELLI.basso.quality < .75 && LIVELLI.basso.pubblico < 1);
  assert.ok(LIVELLI.alto.dettaglio > LIVELLI.medio.dettaglio && LIVELLI.medio.dettaglio > LIVELLI.basso.dettaglio);
  assert.deepEqual([livelloSotto('alto'), livelloSotto('medio'), livelloSotto('basso')], ['medio', 'basso', null]);
});

test('B86: livello automatico dalla macchina (scheda video, memoria, core, telefono)', () => {
  const casi = [
    [{ gpu: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)' }, 'basso'],
    [{ gpu: 'llvmpipe (LLVM 15.0.7, 256 bits)' }, 'basso'],
    [{ gpu: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0)', memoria: 8, core: 12 }, 'alto'],
    [{ gpu: 'ANGLE (AMD, AMD Radeon RX 6600 Direct3D11)' }, 'alto'],
    [{ gpu: 'ANGLE (Intel, Intel(R) Arc(TM) A770 Graphics Direct3D11)' }, 'alto'],
    [{ gpu: 'Apple M2' }, 'alto'],
    [{ gpu: 'ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)', memoria: 8, core: 8 }, 'medio'],
    [{ gpu: 'ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11)' }, 'medio'],
    [{ gpu: 'ANGLE (AMD, AMD Radeon(TM) Vega 8 Graphics Direct3D11)' }, 'medio'],
    [{ gpu: 'Mali-G78', mobile: true, memoria: 8, core: 8 }, 'medio'],
    [{ gpu: 'Adreno (TM) 610', mobile: true, memoria: 4, core: 8 }, 'basso'],
    [{ gpu: 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1050)', memoria: 2 }, 'basso'],
    [{ gpu: '' }, 'medio'],
    [{}, 'medio'],
  ];
  for (const [info, atteso] of casi) assert.equal(livelloAuto(info), atteso, JSON.stringify(info));
  // dal browser: nome della scheda, telefono dall'agente
  const i = infoDispositivo(rendererFinto('Adreno 740'), { userAgent: 'Mozilla/5.0 (Linux; Android 14) Mobile', deviceMemory: 8, hardwareConcurrency: 8 });
  assert.deepEqual(i, { gpu: 'Adreno 740', memoria: 8, core: 8, mobile: true });
  assert.equal(infoDispositivo(null, {}).gpu, '');
});

test('B86: scelta salvata, dall\'indirizzo o automatica; valori sconosciuti e memoria bloccata valgono «auto»', () => {
  assert.deepEqual(leggiSceltaGrafica({ search: '', storage: archivio() }), { scelta: 'auto', daIndirizzo: false });
  assert.deepEqual(leggiSceltaGrafica({ search: '', storage: archivio({ [GRAFICA_KEY]: 'basso' }) }), { scelta: 'basso', daIndirizzo: false });
  assert.deepEqual(leggiSceltaGrafica({ search: '?grafica=ALTO', storage: archivio({ [GRAFICA_KEY]: 'basso' }) }), { scelta: 'alto', daIndirizzo: true }, 'l\'indirizzo vince');
  assert.equal(leggiSceltaGrafica({ search: '?grafica=ultra', storage: archivio({ [GRAFICA_KEY]: 'boh' }) }).scelta, 'auto');
  assert.equal(leggiSceltaGrafica({ search: '', storage: { getItem(){ throw new Error('bloccata'); } } }).scelta, 'auto');
  const a = archivio(); assert.equal(salvaSceltaGrafica('medio', a), 'medio'); assert.deepEqual(a.scritti, [[GRAFICA_KEY, 'medio']]);
  assert.equal(salvaSceltaGrafica('turbo', archivio()), 'auto');
  assert.equal(salvaSceltaGrafica('alto', { setItem(){ throw new Error('piena'); } }), 'alto', 'vale anche se non si salva');
  const L = risolviLivello('auto', { gpu: 'Intel(R) UHD Graphics' });
  assert.deepEqual([L.livello, L.scelta, L.auto], ['medio', 'auto', 'medio']);
  const B = risolviLivello('basso', { gpu: 'NVIDIA GeForce RTX 4090' });
  assert.deepEqual([B.livello, B.scelta, B.auto, B.pixel], ['basso', 'basso', 'alto', 1]);
});

test('B86: controllo dei fotogrammi: a 60 al secondo niente; sotto i 40 per due finestre di 4 s si scende; le pause non contano', () => {
  const s = sorveglianzaFps();
  let giu = 0; for (let i = 0; i < 60*30; i++) if (s.campione(1/60)) giu++;
  assert.equal(giu, 0);
  const t = sorveglianzaFps(); let quando = null;
  for (let i = 0; i < 30*12 && quando == null; i++) if (t.campione(1/30)) quando = (i + 1)/30;
  assert.ok(quando >= 7.9 && quando <= 8.2, `sceso dopo ${quando} s`);
  const p = sorveglianzaFps(); let n = 0;
  for (let i = 0; i < 200; i++) if (p.campione(.5)) n++;      // scheda nascosta, caricamenti: dt lunghi ignorati
  assert.equal(n, 0);
  // finestre lente alternate a finestre veloci: mai
  const q = sorveglianzaFps(); let m = 0;
  for (let k = 0; k < 10; k++){ for (let i = 0; i < 120; i++) if (q.campione(1/30)) m++; for (let i = 0; i < 240; i++) if (q.campione(1/60)) m++; }
  assert.equal(m, 0);
});

/* ---------- solo nel generico ---------- */
test('B86: i livelli sono del pacchetto generico; la fiera costruisce il palazzetto con le opzioni di sempre e non tocca densità e ombre', () => {
  assert.equal(EDIZIONI.generico.grafica.livelli, true); assert.equal(EDIZIONI['torino-2026'].grafica.livelli, false);
  assert.equal(con('generico', () => livelliGrafica()), true); assert.equal(con('torino-2026', () => livelliGrafica()), false);
  const R = rendererFinto(), E = motore(R), chiamate = [];
  const finto = scene => { const group = new THREE.Group(); scene.add(group); return { group, setScore(){}, setSpeed(){}, setViewer(){}, setCrowd(){}, setDensity(k){ chiamate.push(['densita', k]); }, update(){} }; };
  const pal = (scene, o) => { chiamate.push(o); return finto(scene); };
  const prima = globalThis.devicePixelRatio; globalThis.devicePixelRatio = 3;
  try {
    const A = con('torino-2026', () => installNatpfArena(E, { costruttori: { palazzetto: pal } }));
    assert.deepEqual(chiamate, [{ quality: 1, anisotropy: 16, nome: 'NATPF Simulator' }], 'le opzioni di sempre, nessun livello');
    assert.equal(A.qualita, null); assert.equal(A.impostaQualita('basso'), null);
    assert.equal(R.pr, 1, 'la densità dei pixel non si tocca'); assert.equal(E.sunLight.shadow.mapSize.x, 2048, 'ombre di sempre');
    assert.equal(renderPixelRatio(3), 2, 'tetto di sempre (2)');
    for (let i = 0; i < 600; i++) A.update(i/60, .3);
    assert.equal(A.qualita, null);
  } finally { globalThis.devicePixelRatio = prima; }
  // il palazzetto non usa niente di questo lavoro
  const arena = readFileSync(new URL('../../site/js/tennis/arena.js', import.meta.url), 'utf8');
  assert.doesNotMatch(arena, /natpf_superfici|natpf_qualita/);
  assert.deepEqual({ ...AMBIENTI.palazzetto.ombre }, { left: -14, right: 14, top: 24, bottom: -24, near: 5, far: 60 });
});

test('B86 generico: il livello mette densità dei pixel e ombre, arriva al campo; la scelta in Opzioni ricostruisce il campo e resta salvata', () => {
  const R = rendererFinto('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060)'), E = motore(R), opzioni = [];
  const C = costruttoriVeri(), spia = Object.fromEntries(Object.entries(C).map(([k, f]) => [k, (sc, o) => { opzioni.push(o); return f(sc, o); }]));
  const prima = { dpr: globalThis.devicePixelRatio, ls: Object.getOwnPropertyDescriptor(globalThis, 'localStorage') };
  const mem = archivio(); globalThis.devicePixelRatio = 3; Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: mem });
  try {
    const A = con('generico', () => installNatpfArena(E, { ambiente: 'aperto', costruttori: spia }));
    assert.equal(A.qualita.livello, 'alto'); assert.equal(A.qualita.scelta, 'auto');
    assert.equal(R.pr, 2); assert.equal(E.sunLight.shadow.mapSize.x, 2048);
    assert.equal(opzioni[0].qualita.livello, 'alto'); assert.equal(opzioni[0].renderer, R);
    assert.equal(A.arena.group.userData.livello, 'alto');
    const g0 = A.arena.group;
    const L = con('generico', () => A.impostaQualita('basso'));
    assert.equal(L.livello, 'basso'); assert.equal(R.pr, 1); assert.equal(E.sunLight.shadow.mapSize.x, 1024);
    assert.notEqual(A.arena.group, g0, 'campo ricostruito'); assert.equal(g0.parent, null);
    assert.equal(A.arena.group.userData.livello, 'basso'); assert.equal(A.ambiente, 'aperto');
    assert.deepEqual(mem.scritti.at(-1), [GRAFICA_KEY, 'basso']);
    const n = mem.scritti.length; con('generico', () => A.impostaQualita('medio', { salva: false }));
    assert.equal(mem.scritti.length, n, 'la prova delle prestazioni non salva'); assert.equal(R.pr, 1.5);
    // cambio di campo: il livello resta
    con('generico', () => A.cambiaAmbiente('terra')); assert.equal(A.arena.group.userData.livello, 'medio');
  } finally {
    impostaTettoPixel(2); globalThis.devicePixelRatio = prima.dpr;
    if (prima.ls) Object.defineProperty(globalThis, 'localStorage', prima.ls); else delete globalThis.localStorage;
  }
});

test('B86 generico: in automatico, se il gioco rallenta, scende di un livello (densità e dettaglio subito); scelto a mano no', () => {
  const R = rendererFinto('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060)'), E = motore(R);
  const prima = { dpr: globalThis.devicePixelRatio, now: performance.now };
  let t = 0; performance.now = () => t; globalThis.devicePixelRatio = 2;
  try {
    const A = con('generico', () => installNatpfArena(E, { ambiente: 'erba', costruttori: costruttoriVeri() }));
    assert.equal(A.qualita.livello, 'alto');
    for (let i = 0; i < 30*9; i++){ t += 1000/30; A.update(i/30, .3); }
    assert.equal(A.qualita.livello, 'medio'); assert.equal(R.pr, 1.5);
    // la prova delle prestazioni spegne il controllo
    A.provaGrafica = true; for (let i = 0; i < 30*20; i++){ t += 1000/30; A.update(i/30, .3); } assert.equal(A.qualita.livello, 'medio');
    A.provaGrafica = false;
    // scelto a mano: niente controllo
    con('generico', () => A.impostaQualita('alto', { salva: false }));
    for (let i = 0; i < 30*20; i++){ t += 1000/30; A.update(i/30, .3); }
    assert.equal(A.qualita.livello, 'alto');
  } finally { performance.now = prima.now; globalThis.devicePixelRatio = prima.dpr; impostaTettoPixel(2); }
});

/* ---------- rumore ---------- */
test('B86: texture di rumore fatta nel codice: deterministica, 256 KB, quattro canali a media zero, periodica', () => {
  const a = generaRumore(), b = generaRumore(RUMORE_LATO, 86);
  assert.equal(a.length, 256*256*4); assert.equal(a, b, 'una volta sola in memoria');
  const fresco = generaRumore(64, 7), di_nuovo = generaRumore(64, 7);
  assert.equal(createHash('sha256').update(fresco).digest('hex'), createHash('sha256').update(di_nuovo).digest('hex'));
  assert.notDeepEqual([...generaRumore(64, 8).slice(0, 64)], [...fresco.slice(0, 64)], 'un altro seme, un altro rumore');
  const n = 256*256;
  for (let c = 0; c < 4; c++){
    let s = 0, q = 0; for (let i = 0; i < n; i++){ s += a[i*4 + c]; } const m = s/n;
    for (let i = 0; i < n; i++) q += (a[i*4 + c] - m)**2;
    assert.ok(Math.abs(m - 127.5) < .01, `canale ${c}: media ${m}`);
    assert.ok(Math.sqrt(q/n) > 30 && Math.sqrt(q/n) < 50, `canale ${c}: scarto ${Math.sqrt(q/n)}`);
  }
  // periodica: l'ultima colonna è vicina alla prima quanto due colonne vicine (canali morbidi R e G)
  for (const c of [0, 1]){
    let bordo = 0, dentro = 0;
    for (let y = 0; y < 256; y++){ bordo += Math.abs(a[(y*256 + 255)*4 + c] - a[(y*256)*4 + c]); dentro += Math.abs(a[(y*256 + 128)*4 + c] - a[(y*256 + 127)*4 + c]); }
    assert.ok(bordo < dentro*2 + 256, `canale ${c}: bordo ${bordo}, dentro ${dentro}`);
  }
  const t = texturaRumore({ anisotropia: 16 });
  assert.equal(t.name, 'aperto:rumore'); assert.equal(t.wrapS, THREE.RepeatWrapping); assert.equal(t.generateMipmaps, true);
  assert.equal(t.colorSpace, THREE.NoColorSpace, 'dati, non colori'); assert.equal(t.anisotropy, 16);
});

/* ---------- shader: i punti d'innesto esistono in three ---------- */
const compila = (mat, tipo) => {
  const lib = THREE.ShaderLib[tipo];
  const sh = { uniforms: THREE.UniformsUtils.clone(lib.uniforms), vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader };
  mat.onBeforeCompile(sh, null);
  return sh;
};
test('B86: superficie del campo: righe, bordo del campo, strisce e grana nello shader, con i colori della tavolozza; Lambert (Basso) o Standard con i riflessi', () => {
  const rumore = texturaRumore(), dettaglio = { value: 3 }, M = { DW: 5.485, HW: 4.115, HL: 11.885, SZ: 6.4, WX: 12.2, WZ: 21, XR: 6.399, SW: 24.6, SD: 42.2 };
  const lin = c => new THREE.Color(c);
  const v3 = c => `vec3(${c.r.toFixed(5)}, ${c.g.toFixed(5)}, ${c.b.toFixed(5)})`;
  const chiavi = new Set();
  for (const [tipo, colori, pbr] of [['acrilico', { campo: COLORI_APERTO.campo, fuori: COLORI_APERTO.fuori, righe: 0xffffff }, null],
    ['acrilico', { campo: PALETTE_CAMPI.cemento.campo, fuori: PALETTE_CAMPI.cemento.fuori, righe: '#ffffff' }, { envMap: null, ruvido: .45, riflessi: .6, brillo: .4 }],
    ['erba', { campo: PALETTE_CAMPI.erba.campo, strisce: PALETTE_CAMPI.erba.strisce, usura: PALETTE_CAMPI.erba.usura, righe: PALETTE_CAMPI.erba.righe }, { envMap: null, ruvido: .85 }],
    ['terra', { campo: PALETTE_CAMPI.terra.campo, polvere: PALETTE_CAMPI.terra.polvere, segni: PALETTE_CAMPI.terra.segni, righe: PALETTE_CAMPI.terra.righe }, null]]){
    const mat = materialeSuperficie({ tipo, colori, misure: M, rumore, dettaglio, maschera: tipo === 'acrilico' ? null : new THREE.Texture(), luce: [18, 26, 10], fari: !!pbr && tipo === 'acrilico', pbr });
    assert.equal(mat.type, pbr ? 'MeshStandardMaterial' : 'MeshLambertMaterial');
    const sh = compila(mat, pbr ? 'standard' : 'lambert');
    assert.match(sh.fragmentShader, /natSuperficie\(vNatW, natRuv\)/, 'innesto dopo color_fragment');
    assert.match(sh.vertexShader, /vNatW = \(modelMatrix\*natW4\)\.xyz/, 'innesto dopo project_vertex');
    for (const k of ['NAT_HL 11.885', 'NAT_DW 5.485', 'NAT_HW 4.115', 'NAT_SZ 6.4']) assert.ok(sh.fragmentShader.includes('#define ' + k), k);
    assert.match(sh.fragmentShader, /natRiga\(s\.y, q\.x, NAT_HL, NAT_DW, \.04\)/, 'righe di fondo 8 cm');
    assert.match(sh.fragmentShader, /natRiga\(s\.x, q\.y, NAT_DW, NAT_HL, \.025\)/, 'laterali 5 cm');
    assert.match(sh.fragmentShader, /max\(hw, \.5\*pa\)/, 'mai sotto un pixel');
    assert.ok(sh.fragmentShader.includes(v3(lin(colori.campo))), `${tipo}: colore del campo della tavolozza`);
    if (tipo === 'erba') assert.ok(sh.fragmentShader.includes(v3(lin(colori.strisce))), 'strisce della tavolozza');
    if (pbr){
      assert.match(sh.fragmentShader, /roughnessFactor = natRuv;/);
      assert.doesNotMatch(sh.fragmentShader, /iblIrradiance \+= getIBLIrradiance/, 'la mappa d\'ambiente non schiarisce i colori');
      assert.match(sh.fragmentShader, /material\.specularF90 = /, 'riflesso più debole del vero');
    }
    assert.equal(sh.uniforms.uRumore.value, rumore); assert.equal(sh.uniforms.uDettaglio, dettaglio, 'dettaglio condiviso (si cambia senza ricostruire)');
    chiavi.add(mat.customProgramCacheKey());
  }
  assert.equal(chiavi.size, 4, 'un programma per variante');
  // gli altri materiali: rete, cielo, prato, chiome, pezzi fermi, spalti
  assert.match(compila(materialeRete({ X: 6.399 }), 'lambert').fragmentShader, /natFilo\(vNatW\.x, \.045, \.0026\)/, 'maglia di 4,5 cm');
  assert.match(compila(materialePrato({ colori: ['#5db546', '#69c24f'], rumore, dettaglio }), 'lambert').fragmentShader, /q\.x\/11\.111/);
  assert.match(compila(conFogliame(new THREE.MeshLambertMaterial({ vertexColors: true }), { rumore, dettaglio }), 'lambert').vertexShader, /instanceMatrix\*natW4/);
  const fermi = compila(conDettaglioFermi(new THREE.MeshLambertMaterial({ vertexColors: true }), { rumore, dettaglio }), 'lambert');
  assert.match(fermi.vertexShader, /vNatN = normalize/); assert.match(fermi.fragmentShader, /smoothstep\(0\.0, \.42, vNatW\.y\)/, 'contatto a terra');
  const sp = compila(materialeSpalti({ maglie: ['#b9c0dd', '#3a5bb0'] }), 'lambert');
  assert.match(sp.vertexShader, /vNatUv = uv;/); assert.match(sp.fragmentShader, /natMaglia/);
  const cielo = materialeCielo({ stops: PALETTE_CAMPI.cemento.cielo, stelle: true, sole: { tappe: [[0, '#ffffff'], [1, 'rgba(255,255,255,0)']], posizione: [0, 1, 0], distanza: 170, scala: 20 } });
  assert.equal(cielo.toneMapped, false); assert.equal(cielo.fog, false); assert.ok('NAT_STELLE' in cielo.defines);
  assert.equal(cielo.uniforms.uAlt.value[0], 90); assert.equal(cielo.uniforms.uAlt.value[4], 0, 'le quote della tavolozza');
});

/* ---------- ogni campo a ogni livello ---------- */
// triangoli prima del B86 (docs/b86/campi.md: misure con le stesse prove)
// (B97.13: lo stadio di J è nato dopo il B86: nel Basso non deve pesare più del turchese)
const PRIMA_B86 = { aperto: 179030, erba: 179166, terra: 183344, cemento: 133286, stadio: 179030 };
const PRIMA_MB = { aperto: 8.79, erba: 9.17, terra: 8.92, cemento: 13.19, stadio: 8.79 };
for (const livello of ORDINE_LIVELLI){
  test(`B86 livello ${livello}: ogni campo leggero (mesh, triangoli), tele piccole, righe nello shader, cielo calcolato`, () => {
    for (const [id, crea] of [['aperto', o => buildCampoAperto(new THREE.Scene(), o)], ...Object.entries(TEMI_CAMPI).map(([id, T]) => [id, o => costruisciAllAperto(new THREE.Scene(), T, o)])]){
      const T = tele(), A = crea({ tela: T.tela, caso: casoFisso(), qualita: livello, quality: LIVELLI[livello].quality });
      let mesh = 0, tri = 0; const nomi = [];
      A.group.traverse(o => { if (!o.isMesh && !o.isSprite) return; mesh++; nomi.push(o.name); if (!o.isSprite) tri += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count)/3*(o.isInstancedMesh ? o.count : 1); });
      assert.ok(mesh <= 26, `${id}: ${mesh} mesh`);
      assert.ok(tri < 260000, `${id}: ${Math.round(tri)} triangoli`);
      if (livello === 'basso') assert.ok(tri <= PRIMA_B86[id], `${id} Basso: ${Math.round(tri)} triangoli, prima ${PRIMA_B86[id]}`);
      // memoria delle tele (RGBA con le mipmap): nel Basso non più di prima (docs/b86/campi.md: 8,8 · 9,2 · 8,9 · 13,2 MB)
      const mb = T.fatte.reduce((a, c) => a + c.width*c.height*4*4/3, 0)/1048576 + .35;   // (+ rumore 256 × 256)
      if (livello === 'basso') assert.ok(mb <= PRIMA_MB[id], `${id} Basso: ${mb.toFixed(2)} MB di tele, prima ${PRIMA_MB[id]}`);
      assert.ok(T.fatte.every(c => c.width*c.height <= 1024*512 || (c.width === 2048 && c.height === 256)), `${id}: tele ${T.fatte.map(c => c.width + '×' + c.height).join(' ')}`);
      assert.equal(A.group.userData.livello, livello); assert.equal(A.livello, livello);
      const sup = A.group.getObjectByName('NatpfSuperficie');
      assert.ok(sup && /NatpfSuperficie:/.test(sup.material.name), `${id}: superficie calcolata`);
      assert.equal(sup.material.type, LIVELLI[livello].materiali ? 'MeshStandardMaterial' : 'MeshLambertMaterial');
      assert.equal(A.group.getObjectByName('NatpfCielo').material.type, 'ShaderMaterial');
      assert.ok(!A.group.getObjectByName('NatpfSole'), 'il sole è nel cielo');
      assert.equal(A.group.getObjectByName('NatpfRete').material.map, null, 'rete senza tela');
      assert.equal(A.group.getObjectByName('NatpfPrato').material.map, null, 'prato senza tela');
      // niente più strisce di geometria per le righe nei pezzi fermi (erano a 1,2 cm da terra)
      const P = A.group.getObjectByName('NatpfApertoFermi').geometry.attributes.position;
      let righe = 0; for (let i = 0; i < P.count; i++) if (Math.abs(P.getY(i) - .012) < 1e-4) righe++;
      assert.equal(righe, 0, `${id}: ${righe} vertici di righe di geometria`);
      assert.ok(A.group.getObjectByName('NatpfOmbreFinte'), `${id}: ombre a terra`);
      // nastro della rete in cima alla maglia (a centro campo 0,914 m)
      const O = A.group.getObjectByName('NatpfApertoOmbra').geometry.attributes.position; let nastro = 0;
      for (let i = 0; i < O.count; i++) if (Math.abs(O.getX(i)) < .4 && Math.abs(O.getZ(i)) < .1) nastro = Math.max(nastro, O.getY(i));
      assert.ok(nastro > .9 && nastro < .95, `${id}: nastro a ${nastro.toFixed(3)} m`);
      A.impostaDettaglio(1); A.impostaDettaglio(9);
    }
  });
}

test('B86: la palla stacca dalle superfici calcolate almeno come sul turchese (anche nelle pozze dei fari e nell\'occlusione)', () => {
  const P = PALLA_GIALLA, base = contrasto(P, COLORI_APERTO.campo);
  // pozze dei fari sul cemento: mai più chiare della tavolozza (×0,8 … ×1 in luce lineare), quindi la palla stacca almeno
  // come prima (misure sui pixel veri in docs/b86/campi.md §3)
  const piu = (c, k) => { const x = new THREE.Color(c).multiplyScalar(k); return x.getHex(); };
  const sup = compila(materialeSuperficie({ tipo: 'acrilico', colori: { campo: PALETTE_CAMPI.cemento.campo }, misure: { DW: 5.485, HW: 4.115, HL: 11.885, SZ: 6.4, WX: 12.2, WZ: 21, XR: 6.4, SW: 24.6, SD: 42.2 }, rumore: null, dettaglio: { value: 1 }, fari: true }), 'lambert');
  assert.match(sup.fragmentShader, /c \*= \.8 \+ \.2\*min\(luce, 1\.0\);/);
  for (const c of [PALETTE_CAMPI.cemento.campo, PALETTE_CAMPI.cemento.fuori]) assert.ok(contrasto(P, piu(c, 1)) >= base, `cemento sotto i fari ${c}`);
  // il dettaglio ha media zero: le macchie al +10 % non scendono sotto 2,5 sul turchese, i colori medi restano quelli
  assert.ok(contrasto(P, piu(COLORI_APERTO.campo, 1.1)) >= 2.5);
  // occlusione e ombre scuriscono: il contrasto sale
  assert.ok(contrasto(P, piu(COLORI_APERTO.campo, .66)) > base);
  assert.ok(luminanza(piu(COLORI_APERTO.campo, .66)) < luminanza(COLORI_APERTO.campo));
});

/* ---------- memoria ---------- */
test('B86: cambiando campo si liberano anche le texture nelle uniform (rumore, maschere) e la mappa d\'ambiente', () => {
  const T = tele(), A = costruisciAllAperto(new THREE.Scene(), TEMI_CAMPI.terra, { tela: T.tela, caso: casoFisso() });
  const tex = new Set(); A.group.traverse(o => { for (const m of [].concat(o.material || [])) for (const t of textureDelMateriale(m)) tex.add(t); });
  const nomi = [...tex].map(t => t.name);
  for (const n of ['aperto:rumore', 'aperto:superficie', 'aperto:scivolata', 'aperto:nuvole']) assert.ok(nomi.includes(n), n);
  let liberate = 0; for (const t of tex) t.addEventListener('dispose', () => liberate++);
  let env = 0; A.group.userData.daLiberare.push({ dispose(){ env++; } });
  const r = liberaAmbiente(A.group);
  assert.equal(liberate, tex.size); assert.equal(r.texture, tex.size); assert.equal(env, 1);
});

/* ---------- ombre finte, nuvole, ciuffi ---------- */
test('B86: ombre a terra: inviluppo, proiezione lungo il sole, bordo morbido (alfa 0 fuori)', () => {
  assert.deepEqual(inviluppo([[0, 0], [1, 0], [1, 1], [0, 1], [.5, .5]]).length, 4);
  const sole = [10, 10, 0], o = ombreAterra(sole);
  o.scatola(0, 1, 0, 2, 0, 1, .3, .5);        // scatola alta 2: l'ombra va verso −x di 2 m
  const g = o.fondi(), P = g.attributes.position, C = g.attributes.color;
  assert.equal(C.itemSize, 4, 'opacità nei vertici');
  let minX = Infinity, zero = 0, piena = 0;
  for (let i = 0; i < P.count; i++){ minX = Math.min(minX, P.getX(i)); if (C.getW(i) === 0) zero++; if (Math.abs(C.getW(i) - .3) < 1e-6) piena++; }
  assert.ok(Math.abs(minX - (-2 - .5)) < .6, `ombra fino a x ${minX}`);
  assert.ok(zero >= 4 && piena >= 4);
  const s = ombreAterra([0, 1, 0]).striscia(0, 0, 4, 0, .5, .3, 1).fondi();
  assert.equal(s.index.count, 6);
});

test('B86: nuvole su quadrati dalle posizioni del tema (mai basse dietro le righe di fondo); ciuffi lisci deterministici', () => {
  const g = geometriaNuvole(NUVOLE_APERTO), P = g.attributes.position;
  assert.equal(P.count, NUVOLE_APERTO.length*4);
  const v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++){ v.fromBufferAttribute(P, i); assert.ok(v.length() > 160 && v.y > 15, `vertice ${v.toArray().map(n => n.toFixed(0))}`); }
  const a = geometriaCiuffo({ liscia: true, seme: 2 }), b = geometriaCiuffo({ liscia: true, seme: 2 });
  assert.deepEqual([...a.attributes.position.array.slice(0, 30)], [...b.attributes.position.array.slice(0, 30)]);
  assert.ok(a.attributes.color, 'più scuro in basso');
  const C = a.attributes.color, Pc = a.attributes.position; let basso = 1, alto = 0;
  for (let i = 0; i < Pc.count; i++){ if (Pc.getY(i) < -.9) basso = Math.min(basso, C.getX(i)); if (Pc.getY(i) > .9) alto = Math.max(alto, C.getX(i)); }
  assert.ok(basso < .7 && alto > 1, `${basso} ${alto}`);
  assert.equal(geometriaCiuffo({ liscia: false }).attributes.position.count, 240, 'icosaedro di sempre nel Medio e nel Basso');
});

test('B86: mappa d\'ambiente piccola fatta nel codice: cielo del campo in alto, terreno scuro in basso, fari luminosi; senza renderer niente', () => {
  const W = AMBIENTE_LATO.w, H = AMBIENTE_LATO.h;
  assert.ok(W*H <= 128*64, 'immagine piccola (PMREM di 336 × 256)');
  const stops = PALETTE_CAMPI.aperto.cielo, d = datiAmbiente({ stops, suolo: '#f2dfba' });
  assert.equal(d.length, W*H*4);
  const px = (i, j) => [...d.slice((j*W + i)*4, (j*W + i)*4 + 3)];
  const zenit = new THREE.Color(stops[0][1]);   // (lineare)
  const alto = px(5, H - 1); assert.ok(Math.abs(alto[2] - zenit.b) < .06, `zenit ${alto} contro ${zenit.b}`);
  assert.ok(px(5, 0)[0] < px(5, H - 1)[2] + 1, 'sotto: terreno');
  assert.deepEqual([...datiAmbiente({ stops })], [...datiAmbiente({ stops })], 'deterministica');
  const notte = datiAmbiente({ stops: PALETTE_CAMPI.cemento.cielo, fari: [[21, 23, 28, 9, 9]] });
  let mx = 0; for (let i = 0; i < notte.length; i += 4) mx = Math.max(mx, notte[i]);
  assert.ok(mx > 4, `fari accesi (${mx.toFixed(1)})`);
  assert.equal(creaMappaAmbiente(null, { stops }), null);
});

/* ---------- prova delle prestazioni ---------- */
test('B86: prova delle prestazioni: parametri dall\'indirizzo, piano delle misure, riassunto dei tempi', () => {
  assert.equal(provaRichiesta('?intro=0&prova=grafica'), true); assert.equal(provaRichiesta('?prova=altro'), false);
  const P = parametriProva('?durata=5&campi=erba,boh&livelli=basso', { campi: ['aperto', 'erba'], livelli: ['alto', 'medio', 'basso'] });
  assert.deepEqual(P, { durata: 5, campi: ['erba'], livelli: ['basso'], pose: ['partita', 'prima'] });
  assert.deepEqual(parametriProva('?durata=999', { campi: ['palazzetto'], livelli: [] }), { durata: 8, campi: ['palazzetto'], livelli: [], pose: ['partita', 'prima'] });
  assert.equal(pianoProva({ campi: ['a', 'b'], livelli: ['alto', 'basso'], pose: ['partita', 'prima'] }).length, 8);
  assert.deepEqual(pianoProva({ campi: ['palazzetto'], livelli: [], pose: ['partita'] }), [{ campo: 'palazzetto', livello: null, posa: 'partita' }]);
  const r = riassunto([...Array(94).fill(16.7), ...Array(6).fill(50)]);
  assert.equal(r.n, 100); assert.equal(r.mediana, 16.7); assert.equal(r.p95, 50); assert.equal(r.lenti, 6); assert.ok(r.fps > 50 && r.fps < 56, String(r.fps));
  assert.deepEqual(riassunto([]), { n: 0, fps: 0, mediana: 0, p95: 0, lenti: 0 });
});

test('B86: niente marchi né nomi di altri nei file nuovi', () => {
  for (const f of ['natpf_qualita.js', 'natpf_superfici.js', 'natpf_prova_grafica.js']){
    const s = readFileSync(new URL('../src/natpf/' + f, import.meta.url), 'utf8');
    assert.doesNotMatch(s, /NITTO|ATP FINALS|WIMBLEDON|ROLAND|FITP/i, f);
  }
  assert.ok(MISURE_APERTO.muro.x > 0);
});
