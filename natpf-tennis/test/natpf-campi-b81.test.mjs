// B81 · campi di Tennis Simulator (docs/b81/campi.md, richiesta dell'utente del 24/11/2026):
//   • quali campi ci sono lo dice il pacchetto dell'edizione: il generico ne ha quattro (turchese di base, erba, terra
//     rossa, cemento), la fiera solo il palazzetto e nessuna scelta;
//   • memoria della scelta (chiave tennis-simulator.campo): solo il generico la legge e la scrive; un valore sconosciuto
//     vale il turchese; la fiera non la legge mai;
//   • cambio di campo: l'ambiente di prima esce dalla scena con la sua memoria (geometrie, materiali, texture);
//   • SOLO L'ASPETTO: lo stesso scambio, con lo stesso caso, ha la stessa traiettoria e lo stesso esito su ogni campo;
//   • la palla gialla stacca da ogni superficie almeno come sul turchese (conti sui colori; quelli sui pixel veri sono
//     nella prova nel browser tools/e2e/natpf-b81-campi.mjs);
//   • ogni campo è leggero, fatto nel codice, senza marchi, e non mette niente tra il campo e la camera della partita.
// Le altre prove girano «in fiera» (test/register.mjs): qui l'edizione si mette a mano e si rimette alla fine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { impostaEdizione, ambientiArena, ambienteArena, sceltaCampo, EDIZIONI } from '../src/natpf/natpf_edition.js';
import { CAMPO_KEY, CAMPI, PALETTE_CAMPI, leggiCampo, salvaCampo, campiDaScegliere, disegnaAnteprima, ANTEPRIMA } from '../src/natpf/natpf_campi.js';
import { installNatpfArena, AMBIENTI as AMBIENTI_B80, AMBIENTI_CAMPI, sceltaAmbiente, liberaAmbiente, textureDelMateriale } from '../src/natpf/natpf_arena.js';
const AMBIENTI = { ...AMBIENTI_B80, ...AMBIENTI_CAMPI };
import { buildCampoAperto, costruisciAllAperto, COLORI_APERTO, CIELO_APERTO, MISURE_APERTO, CAMERA_LIBERA, PALLA_GIALLA, contrasto, luminanza } from '../src/natpf/natpf_campo_aperto.js';
import { TEMI_CAMPI, TEMA_ERBA, TEMA_TERRA, TEMA_CEMENTO, TEMA_STADIO } from '../src/natpf/natpf_campi_aperti.js';
import { GRAFICHE_GENERICHE } from '../src/natpf/natpf_arena_generica.js';
const CARTELLA = fileURLToPath(new URL('..', import.meta.url));

const con = (id, fn) => { impostaEdizione(id); try { return fn(); } finally { impostaEdizione(null); } };
function finto(){
  const testi = [], colori = new Set();
  const base = { testi, colori, font: '', measureText: t => ({ width: String(t).length*10 }), fillText: t => { testi.push(String(t)); },
    createLinearGradient: () => ({ addColorStop: (_, c) => colori.add(c) }), createRadialGradient: () => ({ addColorStop: (_, c) => colori.add(c) }) };
  return new Proxy(base, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { if ((k === 'fillStyle' || k === 'strokeStyle') && typeof v === 'string') colori.add(v); o[k] = v; return true; } });
}
const tele = () => { const fatte = []; return { fatte, tela: (w, h) => { const x = finto(), c = { width: w, height: h, x, getContext: () => x }; fatte.push(c); return c; } }; };
const casoFisso = (s = 20261124) => () => ((s = (s*16807) % 2147483647) / 2147483647);
// archivio finto che conta letture e scritture
function archivio(valori = {}){
  const m = new Map(Object.entries(valori)), letti = [], scritti = [];
  return { letti, scritti, getItem: k => { letti.push(k); return m.has(k) ? m.get(k) : null; }, setItem: (k, v) => { scritti.push([k, String(v)]); m.set(k, String(v)); }, removeItem: k => m.delete(k) };
}
function motore(){
  const scene = new THREE.Scene(), hemi = new THREE.HemisphereLight(0xa6dcff, 0x55a224, 1.22), sunLight = new THREE.DirectionalLight(0xfffaec, 2.55), fill = new THREE.DirectionalLight(0xcbe6ff, .72);
  scene.add(hemi, sunLight, fill);
  return { scene, sunLight, hemi, fill, playerRole: 'p1', renderer: null };
}
// costruttori veri con le tele finte (in Node non c'è il canvas) e un caso tutto loro
const veri = (caso = casoFisso()) => {
  const { tela } = tele();
  return { aperto: (sc, o) => buildCampoAperto(sc, { ...o, tela, caso }), ...Object.fromEntries(Object.entries(TEMI_CAMPI).map(([id, T]) => [id, (sc, o) => costruisciAllAperto(sc, T, { ...o, tela, caso })])) };
};

/* ---------- edizioni e memoria ---------- */
test('B81: il generico ha quattro campi (turchese di base), la fiera solo il palazzetto e nessuna scelta', () => {
  assert.deepEqual(EDIZIONI.generico.arena.ambienti, ['aperto', 'erba', 'terra', 'cemento', 'stadio']);   // B97.13: lo stadio di J
  assert.deepEqual(EDIZIONI['torino-2026'].arena.ambienti, ['palazzetto'], 'la fiera ha il palazzetto e basta');
  for (const id of ['erba', 'terra', 'cemento']) assert.equal(sceltaAmbiente(id), AMBIENTI_CAMPI[id]);
  assert.equal(sceltaAmbiente('luna'), AMBIENTI.palazzetto);
  assert.deepEqual(con('generico', () => ambientiArena()), ['aperto', 'erba', 'terra', 'cemento', 'stadio']);
  assert.deepEqual(con('torino-2026', () => ambientiArena()), ['palazzetto']);
  assert.equal(con('generico', () => sceltaCampo()), true); assert.equal(con('torino-2026', () => sceltaCampo()), false);
  assert.deepEqual(campiDaScegliere(EDIZIONI['torino-2026']), ['palazzetto']);
  // l'ambiente di base è sempre nell'elenco, anche se un pacchetto lo dimentica
  assert.deepEqual(ambientiArena({ arena: { ambiente: 'aperto', ambienti: ['erba'] } }).sort(), ['aperto', 'erba']);
  assert.deepEqual(ambientiArena({ arena: {} }), ['palazzetto']);
  // ogni campo dell'elenco ha un ambiente (luci, ombre) e un nome in italiano
  for (const id of EDIZIONI.generico.arena.ambienti){ assert.ok(AMBIENTI[id], id); assert.ok(CAMPI[id]?.nome, id); }
  assert.deepEqual(['aperto', 'erba', 'terra', 'cemento'].map(id => CAMPI[id].nome), ['Turchese', 'Erba', 'Terra rossa', 'Cemento']);
  for (const id of ['erba', 'terra', 'cemento', 'stadio']) assert.equal(TEMI_CAMPI[id].id, id);
});

test('B81: memoria della scelta: ultimo campo nel generico, sconosciuto → turchese; la fiera non legge e non scrive la chiave', () => {
  const G = EDIZIONI.generico, F = EDIZIONI['torino-2026'];
  assert.equal(CAMPO_KEY, 'tennis-simulator.campo');
  assert.equal(leggiCampo({ storage: archivio(), ed: G }), 'aperto', 'mai scelto: turchese');
  for (const id of ['aperto', 'erba', 'terra', 'cemento']) assert.equal(leggiCampo({ storage: archivio({ [CAMPO_KEY]: id }), ed: G }), id);
  for (const strano of ['palazzetto', 'luna', '', 'ERBA', '{"x":1}']) assert.equal(leggiCampo({ storage: archivio({ [CAMPO_KEY]: strano }), ed: G }), 'aperto', `«${strano}» → turchese`);
  assert.equal(leggiCampo({ storage: { getItem(){ throw new Error('bloccato'); } }, ed: G }), 'aperto', 'archivio che non si legge');
  assert.equal(leggiCampo({ storage: null, ed: G }), 'aperto');
  const a = archivio(); assert.equal(salvaCampo('terra', { storage: a, ed: G }), 'terra'); assert.deepEqual(a.scritti, [[CAMPO_KEY, 'terra']]);
  assert.equal(salvaCampo('palazzetto', { storage: a, ed: G }), 'aperto', 'nel generico mai il palazzetto');
  // fiera: sempre il palazzetto, la chiave non si tocca (nemmeno con una scelta rimasta salvata)
  const f = archivio({ [CAMPO_KEY]: 'erba' });
  assert.equal(leggiCampo({ storage: f, ed: F }), 'palazzetto');
  assert.equal(salvaCampo('erba', { storage: f, ed: F }), 'palazzetto');
  assert.deepEqual([f.letti, f.scritti], [[], []], 'la fiera non legge e non scrive niente');
  // la stessa domanda senza dire l'edizione: quella in uso
  assert.equal(con('torino-2026', () => leggiCampo({ storage: f })), 'palazzetto'); assert.deepEqual(f.letti, []);
  assert.equal(con('generico', () => leggiCampo({ storage: archivio({ [CAMPO_KEY]: 'cemento' }) })), 'cemento');
});

test('B81: la fiera costruisce il palazzetto anche con una scelta salvata e non cambia campo', () => {
  const E = motore(), chiamate = [], finta = nome => (scene) => { chiamate.push(nome); const group = new THREE.Group(); scene.add(group); return { group, setScore(){}, setSpeed(){}, setViewer(){}, setCrowd(){}, update(){} }; };
  const costruttori = Object.fromEntries(Object.keys(AMBIENTI).map(k => [k, finta(k)]));
  const prima = globalThis.localStorage, a = archivio({ [CAMPO_KEY]: 'erba' }); globalThis.localStorage = a;
  try {
    const A = con('torino-2026', () => { const A = installNatpfArena(E, { costruttori }); A.cambiaAmbiente('erba'); A.cambiaAmbiente('cemento'); return A; });
    assert.deepEqual(chiamate, ['palazzetto']); assert.equal(A.ambiente, 'palazzetto');
    assert.deepEqual(a.letti, [], 'la fiera non legge la chiave del generico');
  } finally { if (prima === undefined) delete globalThis.localStorage; else globalThis.localStorage = prima; }
});

/* ---------- cambio di campo e memoria ---------- */
test('B81: cambio di campo: l\'ambiente di prima esce dalla scena con geometrie, materiali e texture; luci del campo nuovo', () => {
  const E = motore(), C = veri();
  const A = con('generico', () => installNatpfArena(E, { ambiente: 'aperto', costruttori: C }));
  assert.equal(A.ambiente, 'aperto');
  A.setScore('15-30'); A.setSpeed(170);
  const vecchio = A.arena.group, liberati = { g: new Set(), m: new Set(), t: new Set() };
  vecchio.traverse(o => {
    if (o.geometry && !o.isSprite) o.geometry.addEventListener('dispose', () => liberati.g.add(o.geometry));
    // (B86: anche le texture nelle uniform degli shader, rumore e maschere delle superfici: textureDelMateriale)
    for (const m of [].concat(o.material || [])){ m.addEventListener('dispose', () => liberati.m.add(m)); for (const v of textureDelMateriale(m)) v.addEventListener('dispose', () => liberati.t.add(v)); }
  });
  const geo = new Set(), mat = new Set(), tex = new Set();
  vecchio.traverse(o => { if (o.geometry && !o.isSprite) geo.add(o.geometry); for (const m of [].concat(o.material || [])){ mat.add(m); for (const v of textureDelMateriale(m)) tex.add(v); } });
  const r = con('generico', () => A.cambiaAmbiente('erba'));
  assert.equal(A.ambiente, 'erba'); assert.equal(vecchio.parent, null, 'il turchese è fuori dalla scena');
  assert.ok(E.scene.children.includes(A.arena.group) && A.arena.group.userData.campo === 'erba');
  assert.deepEqual([liberati.g.size, liberati.m.size, liberati.t.size], [geo.size, mat.size, tex.size], 'tutto liberato');
  assert.deepEqual([r.geometrie, r.materiali, r.texture], [geo.size, mat.size, tex.size]);
  // (B86: cielo, sole, rete e prato sono calcolati negli shader, niente più tele: 9 texture invece di 13 nel turchese)
  assert.ok(tex.size >= 8 && geo.size >= 15, `${tex.size} texture, ${geo.size} geometrie`);
  // luci del campo nuovo (quelle scritte in AMBIENTI), anche il sole e il riquadro delle ombre
  const L = AMBIENTI.erba.luci.partita;
  assert.equal(E.scene.background.getHex(), L.background); assert.deepEqual(E.sunLight.position.toArray(), L.key.position);
  assert.deepEqual(Object.fromEntries(['left', 'right', 'top', 'bottom', 'near', 'far'].map(k => [k, E.sunLight.shadow.camera[k]])), { ...AMBIENTI.erba.ombre });
  // stesso campo: niente da fare; nome sconosciuto o palazzetto nel generico: il turchese
  assert.equal(con('generico', () => A.cambiaAmbiente('erba')), null);
  con('generico', () => A.cambiaAmbiente('palazzetto')); assert.equal(A.ambiente, 'aperto');
  con('generico', () => A.cambiaAmbiente('cemento')); assert.equal(A.ambiente, 'cemento');
  // allenamento: il campo nuovo resta senza pubblico e con le luci dell'allenamento
  A.setPractice(true); con('generico', () => A.cambiaAmbiente('terra'));
  assert.equal(A.arena.group.getObjectByName('NatpfPubblico').visible, false);
  A.setPractice(false); assert.equal(A.arena.group.getObjectByName('NatpfPubblico').visible, true);
  // cinque cambi: nella scena c'è un ambiente solo
  for (const c of ['erba', 'aperto', 'cemento', 'terra', 'erba']) con('generico', () => A.cambiaAmbiente(c));
  assert.equal(E.scene.children.filter(o => o.name === 'NatpfCampoAperto').length, 1);
});

test('B81: liberaAmbiente non tocca la geometria comune degli sprite', () => {
  const g = new THREE.Group(), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.Texture() })), m = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
  g.add(s, m); let toccata = false; s.geometry.addEventListener('dispose', () => { toccata = true; });
  const r = liberaAmbiente(g);
  assert.equal(toccata, false); assert.deepEqual(r, { geometrie: 1, materiali: 2, texture: 1 });
});

/* ---------- solo l'aspetto ---------- */
test('B81: SOLO L\'ASPETTO: lo stesso scambio ha la stessa traiettoria e lo stesso esito su ogni campo (e cambiando campo)', () => {
  // ogni partita in un processo a sé (scripts/audit/b81-scambio.mjs): il motore tiene qualche memoria tra una partita e
  // l'altra nello stesso processo, e due partite di fila non sono uguali nemmeno senza campo
  const gioca = campo => {
    const testo = execFileSync(process.execPath, ['--import', './test/register.mjs', 'scripts/audit/b81-scambio.mjs', campo, '6'], { cwd: CARTELLA, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const { campo: _, cambi, ...impronta } = JSON.parse(testo.split('\n').filter(r => r.startsWith('{')).at(-1));
    return { impronta, cambi };
  };
  const senza = gioca('senza').impronta;
  assert.ok(senza.punti === 6 && senza.scambi.split(',').length === 6 && senza.rimbalzi.length > 20, JSON.stringify(senza).slice(0, 300));
  for (const c of ['aperto', 'erba', 'terra', 'cemento', 'stadio']) assert.deepEqual(gioca(c).impronta, senza, `${c}: stessa traiettoria e stesso esito`);
  // cambiando campo a ogni punto (terra, poi erba, cemento, turchese…)
  const cambi = gioca('cambi');
  assert.ok(cambi.cambi >= 4, `${cambi.cambi} cambi di campo`);
  assert.deepEqual(cambi.impronta, senza, 'cambiando campo: stessa traiettoria e stesso esito');
});

/* ---------- leggibilità della palla ---------- */
test('B81: la palla gialla stacca da ogni superficie almeno come sul turchese; righe bianche leggibili; fondo scuro dietro le righe', () => {
  const P = PALLA_GIALLA, base = contrasto(P, COLORI_APERTO.campo);   // turchese: 3,85 sui colori (2,5–2,8 sui pixel)
  const hex = s => parseInt(s.replace('#', ''), 16);
  // il turchese delle anteprime è quello del campo vero
  const A = PALETTE_CAMPI.aperto;
  assert.deepEqual([hex(A.campo), hex(A.fuori), hex(A.telo)], [COLORI_APERTO.campo, COLORI_APERTO.fuori, COLORI_APERTO.telo]);
  assert.deepEqual(A.cielo, CIELO_APERTO.map(([g, c]) => [g, c]));
  const sup = { erba: [PALETTE_CAMPI.erba.campo, PALETTE_CAMPI.erba.strisce], terra: [PALETTE_CAMPI.terra.campo, PALETTE_CAMPI.terra.fuori, PALETTE_CAMPI.terra.segni], cemento: [PALETTE_CAMPI.cemento.campo, PALETTE_CAMPI.cemento.fuori], stadio: [PALETTE_CAMPI.stadio.campo, PALETTE_CAMPI.stadio.fuori] };
  for (const [campo, colori] of Object.entries(sup)) for (const c of colori){
    const k = contrasto(P, c); assert.ok(k >= base, `${campo}: palla su ${c} ${k.toFixed(2)} (turchese ${base.toFixed(2)})`);
  }
  // le parti chiare della terra (polvere) e l'usura dell'erba sono piccole e restano sopra 2,5
  assert.ok(contrasto(P, PALETTE_CAMPI.terra.polvere) >= 2.5, `polvere ${contrasto(P, PALETTE_CAMPI.terra.polvere).toFixed(2)}`);
  assert.ok(contrasto(P, PALETTE_CAMPI.erba.usura) >= 2.5, `usura ${contrasto(P, PALETTE_CAMPI.erba.usura).toFixed(2)}`);
  for (const [campo, T] of Object.entries(TEMI_CAMPI)){
    const C = T.colori;
    assert.ok(contrasto(C.righe, C.campo) >= 3.5, `${campo}: righe ${contrasto(C.righe, C.campo).toFixed(2)}`);
    assert.ok(contrasto(P, C.telo) >= 8 && contrasto(P, C.muro) >= 7, `${campo}: telo ${contrasto(P, C.telo).toFixed(1)}, muro ${contrasto(P, C.muro).toFixed(1)}`);
    // cielo sopra le piante (dove passa la palla alta vista in prima persona): da 18° in su almeno 2,5 (come il turchese)
    for (const [gradi, colore] of PALETTE_CAMPI[campo].cielo) if (gradi >= 18) assert.ok(contrasto(P, colore) >= 2.5, `${campo}: cielo a ${gradi}° ${contrasto(P, colore).toFixed(2)}`);
  }
  // giorno, tardo pomeriggio, sera
  assert.ok(luminanza(PALETTE_CAMPI.erba.cielo.at(-1)[1]) > .7, 'erba: cielo chiaro sull\'orizzonte');
  assert.ok(luminanza(PALETTE_CAMPI.cemento.cielo[0][1]) < .01, 'cemento: cielo di sera');
});

/* ---------- ambienti leggeri, nel codice, niente davanti alla camera ---------- */
for (const [campo, tema] of Object.entries({ erba: TEMA_ERBA, terra: TEMA_TERRA, cemento: TEMA_CEMENTO, stadio: TEMA_STADIO })){
  test(`B81 ${campo}: ambiente leggero, fatto nel codice, senza marchi; niente tra il campo e la camera; pubblico sui lati lunghi`, () => {
    const scene = new THREE.Scene(), T = tele();
    const A = costruisciAllAperto(scene, tema, { nome: 'Tennis Simulator', tela: T.tela, caso: casoFisso() });
    scene.updateMatrixWorld(true);
    let mesh = 0, triangoli = 0, ombre = 0; const nomi = [], texture = new Set();
    const lib = new THREE.Vector3(), M = new THREE.Matrix4();
    A.group.traverse(o => {
      if (!o.isMesh && !o.isSprite) return;
      mesh++; nomi.push(o.name);
      if (o.material?.map) texture.add(o.material.map.name);
      if (o.isSprite) return;
      triangoli += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count)/3*(o.isInstancedMesh ? o.count : 1);
      if (o.castShadow) ombre++;
      if (/Cielo|Orizzonte|Bagliori|Fari/.test(o.name) || o.geometry.type === 'CircleGeometry') return;
      const P = o.geometry.attributes.position, volte = o.isInstancedMesh ? o.count : 1;
      for (let k = 0; k < volte; k++){
        if (o.isInstancedMesh) o.getMatrixAt(k, M); else M.copy(o.matrixWorld);
        for (let i = 0; i < P.count; i += o.isInstancedMesh ? 7 : 1){
          lib.fromBufferAttribute(P, i).applyMatrix4(M);
          if (Math.abs(lib.x) < 12 && Math.abs(lib.z) <= CAMERA_LIBERA.z + .6) assert.ok(lib.y < CAMERA_LIBERA.y - 2, `${o.name}: ${lib.toArray().map(v => v.toFixed(1))} davanti alla camera`);
        }
      }
    });
    assert.ok(mesh <= 26, `${mesh} mesh: ${nomi.join(', ')}`);
    assert.ok(triangoli < 260000, `${Math.round(triangoli)} triangoli`);
    assert.ok(ombre <= 4, `${ombre} mesh che fanno ombra`);
    for (const n of texture) assert.match(n, /^aperto:/, `texture «${n}»`);
    for (const f of Object.keys(GRAFICHE_GENERICHE)) assert.ok(!texture.has(f), f);
    assert.ok(T.fatte.every(c => c.width*c.height <= 2048*256), 'tele piccole');
    const scritto = T.fatte.flatMap(c => c.x.testi).join(' ');
    assert.match(scritto, /TENNIS/); assert.match(scritto, /SIMULATOR/);
    assert.doesNotMatch(scritto, /NATPF|NITTO|ATP|TORINO|ESPORTS|FITP|WIMBLEDON|ROLAND|OPEN/i);
    assert.ok(A.persone > 400 && A.persone < 900, `${A.persone} persone`);
    const pubblico = A.group.getObjectByName('NatpfPubblico');
    for (let k = 0; k < pubblico.count; k++){ pubblico.getMatrixAt(k, M); lib.setFromMatrixPosition(M); assert.ok(Math.abs(lib.x) > MISURE_APERTO.tribuna.x && Math.abs(lib.z) < MISURE_APERTO.tribuna.mezzoZ); }
    // stessa forma dell'arena di sempre
    for (const f of ['setScore', 'setSpeed', 'setViewer', 'setDensity', 'setCrowd', 'update']) assert.equal(typeof A[f], 'function', f);
    A.setScore('15-0'); A.setSpeed(171.6); A.setViewer(-1); A.setCrowd(false); A.setCrowd(true); A.setDensity(.5); A.update(1.5, .8);
    // stesso caso, stesso ambiente
    assert.equal(costruisciAllAperto(new THREE.Scene(), tema, { tela: tele().tela, caso: casoFisso() }).persone, A.persone);
  });
}

test('B81: le ombre del sole (o dei fari) coprono campo e fuori campo in ogni campo; luci della sera più forti per i personaggi', () => {
  const M = MISURE_APERTO.muro;
  for (const id of ['aperto', 'erba', 'terra', 'cemento', 'stadio']){
    const A = AMBIENTI[id], s = A.ombre, l = new THREE.Vector3(...A.luci.partita.key.position), cam = new THREE.OrthographicCamera(s.left, s.right, s.top, s.bottom, s.near, s.far);
    cam.position.copy(l); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
    for (const x of [-M.x, M.x]) for (const z of [-M.z, M.z]) for (const y of [0, 3]){
      const v = new THREE.Vector3(x, y, z).project(cam);
      assert.ok(Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && Math.abs(v.z) <= 1, `${id}: (${x}, ${y}, ${z}) dentro le ombre`);
    }
    assert.ok(A.luci.partita.key.intensity*A.rinforzo.key > 2, `${id}: luce principale piena`);
  }
  assert.ok(luminanza(AMBIENTI.cemento.luci.partita.background) < .02, 'cemento: sera');
  assert.ok(AMBIENTI.cemento.rinforzo.hemi > 1, 'di sera i personaggi hanno un po\' di luce in più');
  const [x, y, z] = AMBIENTI.terra.luci.partita.key.position, alt = Math.atan2(y, Math.hypot(x, z))*180/Math.PI;
  assert.ok(alt > 20 && alt < 40, `terra: sole basso del tardo pomeriggio (${alt.toFixed(0)}°)`);
  assert.ok(Math.abs(x) > Math.abs(z), 'terra: il sole sta di lato, non davanti a chi gioca');
});

/* ---------- anteprime e menu ---------- */
test('B81: anteprime disegnate nel codice per ogni campo, con i colori del campo', () => {
  for (const id of ['aperto', 'erba', 'terra', 'cemento', 'stadio']){
    const x = finto(); disegnaAnteprima(x, ANTEPRIMA.w, ANTEPRIMA.h, id);
    const P = PALETTE_CAMPI[id];
    assert.ok(x.colori.has(P.campo) && x.colori.has(P.fuori) && x.colori.has(P.righe) && x.colori.has(P.telo), `${id}: ${[...x.colori].join(' ')}`);
    assert.ok(x.colori.has('#d8f23a'), `${id}: la palla`);
  }
  assert.ok(ANTEPRIMA.w*ANTEPRIMA.h <= 320*180, 'tele piccole');
});

test('B81: la lobby mostra la riga dei campi solo con più campi (fiera: nascosta e senza schede)', async () => {
  const { NatpfLobby } = await import('../src/natpf/natpf_lobby.js');
  const prima = globalThis.document;
  const riga = { classes: new Set(['hidden']), classList: { toggle(c, on){ on ? riga.classes.add(c) : riga.classes.delete(c); } }, box: { innerHTML: '', querySelectorAll: () => [] }, querySelector: () => riga.box };
  globalThis.document = { getElementById: id => (id === 'match-court-row' ? riga : null) };
  try {
    const finta = { el: { querySelectorAll: () => [] }, engine: {}, ui: {} };
    con('torino-2026', () => NatpfLobby.prototype._buildCourts.call(finta));
    assert.equal(finta.courts, false); assert.ok(riga.classes.has('hidden')); assert.equal(riga.box.innerHTML, '');
    con('generico', () => NatpfLobby.prototype._buildCourts.call(finta));
    assert.equal(finta.courts, true); assert.ok(!riga.classes.has('hidden'));
    assert.deepEqual([...riga.box.innerHTML.matchAll(/data-campo="(\w+)"/g)].map(m => m[1]), ['aperto', 'erba', 'terra', 'cemento', 'stadio']);
    assert.match(riga.box.innerHTML, /Terra rossa/);
    // setCampo nella fiera non fa niente
    const f2 = { courts: false, engine: { natpfArena: { cambiaAmbiente(){ throw new Error('no'); } } }, paint(){} };
    NatpfLobby.prototype.setCampo.call(f2, 'erba');
  } finally { globalThis.document = prima; }
});

test('B81: ambiente di base del pacchetto invariato (turchese nel generico, palazzetto in fiera)', () => {
  assert.equal(ambienteArena(EDIZIONI.generico), 'aperto'); assert.equal(ambienteArena(EDIZIONI['torino-2026']), 'palazzetto');
});

/* ---------- bordo scuro della palla, solo sull'erba ---------- */
test('B81: bordo scuro della palla solo sull\'erba: si aggancia alla palla, gira con lei, sparisce (liberato) cambiando campo; mai in fiera', async () => {
  const { createNatpfBall } = await import('../src/natpf/natpf_character.js');
  const { BORDO_PALLA_ERBA, creaBordoPalla } = await import('../src/natpf/natpf_campi_aperti.js');
  const conPalla = () => { const E = motore(); E.ball = { mesh: null }; return E; };
  const bordi = palla => palla.children.filter(o => o.name === 'NatpfBordoPalla');
  // generico: si parte dall'erba prima che la palla esista (come nel gioco: la palla nasce dopo l'arena)
  const E = conPalla(), A = con('generico', () => installNatpfArena(E, { ambiente: 'erba', costruttori: veri() }));
  assert.equal(A.bordoPalla, null, 'senza palla niente bordo');
  E.ball.mesh = createNatpfBall(); E.ball.mesh.scale.setScalar(1.65);
  con('generico', () => A.update(0, 0));
  const b = A.bordoPalla;
  assert.ok(b && b.parent === E.ball.mesh, 'agganciato alla palla (figlio: segue posizione, rotazione e scala)');
  assert.equal(b.material.side, THREE.BackSide); assert.equal(b.castShadow, false);
  assert.ok(new THREE.Color(BORDO_PALLA_ERBA.colore).getHSL({}).l < .12, 'scuro');
  assert.equal(b.geometry.parameters.radius, E.ball.mesh.getObjectByName('NatpfFeltro').geometry.parameters.radius);
  // la palla gira (B82): il bordo resta suo figlio; nessun oggetto nuovo a ogni fotogramma
  for (let i = 0; i < 200; i++){ E.ball.mesh.rotation.x += .3; con('generico', () => A.update(i/60, 0)); }
  assert.equal(A.bordoPalla, b); assert.equal(bordi(E.ball.mesh).length, 1);
  // cambio di campo: via e liberato; di nuovo sull'erba: un bordo nuovo, uno solo
  let liberati = 0; b.geometry.addEventListener('dispose', () => liberati++); b.material.addEventListener('dispose', () => liberati++);
  for (const c of ['terra', 'cemento', 'aperto']){ con('generico', () => { A.cambiaAmbiente(c); A.update(1, 0); }); assert.equal(bordi(E.ball.mesh).length, 0, c); assert.equal(A.bordoPalla, null); }
  assert.equal(liberati, 2, 'geometria e materiale del bordo liberati');
  con('generico', () => { A.cambiaAmbiente('erba'); A.update(2, 0); });
  assert.equal(bordi(E.ball.mesh).length, 1); assert.notEqual(A.bordoPalla, b);
  // gli altri campi e la fiera non hanno il bordo
  for (const id of ['aperto', 'terra', 'cemento', 'palazzetto']) assert.equal(AMBIENTI[id].bordoPalla, undefined, id);
  const F = conPalla(); F.ball.mesh = createNatpfBall();
  const finto = scene => { const group = new THREE.Group(); scene.add(group); return { group, setScore(){}, setSpeed(){}, setViewer(){}, setCrowd(){}, update(){} }; };
  const AF = con('torino-2026', () => installNatpfArena(F, { costruttori: { palazzetto: finto } }));
  for (let i = 0; i < 5; i++) con('torino-2026', () => { AF.cambiaAmbiente('erba'); AF.update(i, 0); });
  assert.equal(bordi(F.ball.mesh).length, 0, 'fiera: niente bordo'); assert.equal(F.ball.mesh.children.length, 2);
  // spessore in pixel (lo shader allarga la sfera in base alla distanza), con un minimo e un massimo
  const m = creaBordoPalla(BORDO_PALLA_ERBA, .065).material;
  assert.ok(m.uniforms.uPixel.value >= 1 && m.uniforms.uPixel.value <= 2, 'un filo sottile');
  assert.ok(m.uniforms.uMin.value > 0 && m.uniforms.uMax.value <= .5);
  assert.match(m.vertexShader, /projectionMatrix\[1\]\[1\]\*uAltezza/);
});

/* ---------- revisione B81: memoria bloccata e costruzione che fallisce ---------- */
test('B81 revisione: con la memoria locale bloccata (toccarla lancia) campo di base e arena costruita, fiera e generico', () => {
  const d = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get(){ throw new Error('SecurityError'); } });
  try {
    assert.equal(con('generico', () => leggiCampo()), 'aperto');
    assert.equal(con('generico', () => salvaCampo('erba')), 'erba', 'la scelta vale anche se non si salva');
    assert.equal(con('torino-2026', () => leggiCampo()), 'palazzetto');
    const C = veri(), costruttori = { ...C, palazzetto: C.aperto };
    for (const ed of ['generico', 'torino-2026']) assert.ok(con(ed, () => installNatpfArena(motore(), { costruttori })).arena, ed);
  } finally {
    if (d) Object.defineProperty(globalThis, 'localStorage', d); else delete globalThis.localStorage;
  }
});

test('B81 revisione: se il campo nuovo non si costruisce resta quello di prima, intero e con le sue luci', () => {
  const E = motore(), C = veri(), avvisi = [], warn = console.warn;
  const A = con('generico', () => installNatpfArena(E, { ambiente: 'aperto', costruttori: { ...C, erba: () => { throw new Error('tela 2D'); } } }));
  const prima = A.arena.group, fondo = E.scene.background.getHex(), sole = E.sunLight.position.toArray();
  console.warn = (...a) => avvisi.push(a.join(' '));
  try { assert.equal(con('generico', () => A.cambiaAmbiente('erba')), null); } finally { console.warn = warn; }
  assert.equal(A.ambiente, 'aperto'); assert.equal(A.arena.group, prima); assert.equal(prima.parent, E.scene);
  assert.equal(E.scene.background.getHex(), fondo); assert.deepEqual(E.sunLight.position.toArray(), sole);
  assert.equal(avvisi.length, 1);
  assert.equal(con('generico', () => A.cambiaAmbiente('cemento')) !== null, true, 'il cambio dopo funziona');
  assert.equal(A.ambiente, 'cemento'); assert.equal(prima.parent, null);
});
