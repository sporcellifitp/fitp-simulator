// B80 · campo all'aperto del gioco generico (docs/b80/campo-aperto.md, richiesta dell'utente del 23/11/2026):
//   • l'ambiente lo sceglie il pacchetto dell'edizione: generico «aperto», fiera «palazzetto»;
//   • la fiera non costruisce mai l'ambiente nuovo e tiene luci, nebbia e ombre di sempre;
//   • la palla gialla stacca dal campo turchese, dal fuori campo, dal telo di fondo e dal cielo (conti sui colori);
//   • l'ambiente è leggero (poche mesh, pochi triangoli), fatto nel codice, senza marchi né file dell'evento, e non mette
//     niente tra il campo e la camera della partita.
// Le altre prove girano «in fiera» (test/register.mjs): qui l'edizione si mette a mano e si rimette alla fine.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { impostaEdizione, ambienteArena, EDIZIONI } from '../src/natpf/natpf_edition.js';
import { installNatpfArena, AMBIENTI, sceltaAmbiente } from '../src/natpf/natpf_arena.js';
import { buildCampoAperto, COLORI_APERTO as C, CIELO_APERTO, NUVOLE_APERTO, SOLE_APERTO, MISURE_APERTO, CAMERA_LIBERA, PALLA_GIALLA, TELE_APERTO,
  contrasto, luminanza, distanzaColore, disegnaTabellone, TABELLONE } from '../src/natpf/natpf_campo_aperto.js';
import { disegnaGrafica, GRAFICHE_GENERICHE } from '../src/natpf/natpf_arena_generica.js';
import { MATCH_CAM, THIRD_PERSON } from '../src/natpf/natpf_camera.js';

const con = (id, fn) => { impostaEdizione(id); try { return fn(); } finally { impostaEdizione(null); } };
// contesto 2D finto: registra testi e colori, tutto il resto non fa niente
function finto(){
  const testi = [], colori = new Set();
  const base = { testi, colori, font: '', measureText: t => ({ width: String(t).length*10 }), fillText: t => { testi.push(String(t)); },
    createLinearGradient: () => ({ addColorStop: (_, c) => colori.add(c) }), createRadialGradient: () => ({ addColorStop: (_, c) => colori.add(c) }) };
  return new Proxy(base, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { if (k === 'fillStyle' && typeof v === 'string') colori.add(v); o[k] = v; return true; } });
}
const tele = () => { const fatte = []; return { fatte, tela: (w, h) => { const x = finto(), c = { width: w, height: h, x, getContext: () => x }; fatte.push(c); return c; } }; };
const casoFisso = (s = 20261123) => () => ((s = (s*16807) % 2147483647) / 2147483647);
// motore finto: la scena con le luci del motore base (emisfero, sole, luce di riempimento) e il cielo da togliere
function motore(){
  const scene = new THREE.Scene(), hemi = new THREE.HemisphereLight(0xa6dcff, 0x55a224, 1.22), sunLight = new THREE.DirectionalLight(0xfffaec, 2.55), fill = new THREE.DirectionalLight(0xcbe6ff, .72);
  const skyDome = new THREE.Mesh(); scene.add(hemi, sunLight, fill, skyDome);
  return { scene, sunLight, skyDome, hemi, fill, playerRole: 'p1', renderer: null };
}
const finta = nome => { const chiamate = []; const f = (scene, o) => { chiamate.push(o); const group = new THREE.Group(); scene.add(group); return { group, nome, setScore(){}, setSpeed(){}, setViewer(){}, setCrowd(){}, update(){} }; }; f.chiamate = chiamate; return f; };

test('B80: l\'ambiente viene dal pacchetto dell\'edizione: generico all\'aperto, fiera nel palazzetto', () => {
  assert.equal(EDIZIONI.generico.arena.ambiente, 'aperto');
  assert.equal(EDIZIONI['torino-2026'].arena.ambiente, 'palazzetto');
  assert.equal(con('generico', ambienteArena), 'aperto');
  assert.equal(con('torino-2026', ambienteArena), 'palazzetto');
  assert.deepEqual(Object.keys(AMBIENTI).sort(), ['aperto', 'palazzetto']);
  // un nome sconosciuto o mancante vale il palazzetto (mai un ambiente a metà)
  assert.equal(sceltaAmbiente('boh'), AMBIENTI.palazzetto);
  assert.equal(sceltaAmbiente(undefined), AMBIENTI.palazzetto);
  assert.equal(sceltaAmbiente('aperto'), AMBIENTI.aperto);
});

test('B80 fiera: si costruisce solo il palazzetto, con luci, nebbia e ombre di sempre', () => {
  const E = motore(), costruttori = { palazzetto: finta('palazzetto'), aperto: finta('aperto') };
  const A = con('torino-2026', () => installNatpfArena(E, { costruttori }));
  assert.equal(costruttori.palazzetto.chiamate.length, 1);
  assert.equal(costruttori.aperto.chiamate.length, 0, 'in fiera l\'ambiente all\'aperto non si costruisce');
  assert.equal(A.ambiente, 'palazzetto');
  // valori scritti qui a mano: sono quelli pubblicati fino alla 2026-11-23.2
  assert.equal(E.scene.background.getHex(), 0x040a1c);
  assert.deepEqual([E.scene.fog.color.getHex(), E.scene.fog.near, E.scene.fog.far], [0x061033, 45, 120]);
  assert.deepEqual([E.hemi.color.getHex(), E.hemi.groundColor.getHex()], [0x5770e0, 0x060a24]);
  assert.ok(Math.abs(E.hemi.intensity - .95*1.25) < 1e-9);
  assert.equal(E.sunLight.color.getHex(), 0xeef3ff); assert.ok(Math.abs(E.sunLight.intensity - 2.2*1.12) < 1e-9);
  assert.deepEqual(E.sunLight.position.toArray(), [4, 30, 8]);
  const s = E.sunLight.shadow.camera;
  assert.deepEqual([s.left, s.right, s.top, s.bottom, s.near, s.far], [-14, 14, 24, -24, 5, 60]);
  assert.equal(E.sunLight.shadow.normalBias, .02);
  assert.deepEqual([E.fill.color.getHex(), E.fill.intensity, ...E.fill.position.toArray()], [0x3355ff, .8, -20, 12, -10]);
  assert.equal(E.skyDome.parent, null, 'il cielo del motore base esce dalla scena');
  // campo d'allenamento della fiera: luci di lavoro di sempre
  A.setPractice(true);
  assert.equal(E.scene.background.getHex(), 0x0d1424); assert.deepEqual([E.scene.fog.color.getHex(), E.scene.fog.near, E.scene.fog.far], [0x101a30, 50, 140]);
  assert.ok(Math.abs(E.hemi.intensity - 1.15*1.25) < 1e-9); assert.ok(Math.abs(E.sunLight.intensity - 2.6*1.12) < 1e-9);
  assert.deepEqual(E.sunLight.position.toArray(), [4, 30, 8], 'in allenamento il faro resta dov\'è');
});

test('B80 generico: si costruisce solo il campo all\'aperto, di giorno, con il sole che fa le ombre', () => {
  const E = motore(), costruttori = { palazzetto: finta('palazzetto'), aperto: finta('aperto') };
  const A = con('generico', () => installNatpfArena(E, { costruttori }));
  assert.equal(costruttori.aperto.chiamate.length, 1); assert.equal(costruttori.palazzetto.chiamate.length, 0);
  assert.equal(A.ambiente, 'aperto');
  assert.equal(costruttori.aperto.chiamate[0].nome, 'Tennis Simulator', 'il nome sui cartelloni è quello dell\'edizione');
  assert.ok(luminanza(E.scene.background.getHex()) > .4, 'sfondo chiaro, di giorno');
  assert.ok(E.scene.fog.near >= 60 && luminanza(E.scene.fog.color.getHex()) > .5, 'foschia chiara e lontana');
  assert.deepEqual(E.sunLight.position.toArray(), [...SOLE_APERTO], 'le ombre vengono dal sole disegnato nel cielo');
  assert.ok(E.sunLight.intensity > 1.5, 'sole pieno');
  // il sole è alto (ombre corte e leggibili) e non sta davanti a nessuno dei due giocatori lungo il campo
  const [sx, sy, sz] = SOLE_APERTO, alt = Math.atan2(sy, Math.hypot(sx, sz))*180/Math.PI;
  assert.ok(alt > 40 && alt < 70, `altezza del sole ${alt.toFixed(0)}°`);
  assert.ok(Math.abs(sx) > Math.abs(sz), 'il sole sta di lato');
  // le ombre coprono tutto il campo e il fuori campo (misure nel piano della luce)
  const s = E.sunLight.shadow.camera, M = MISURE_APERTO.muro, l = new THREE.Vector3(...SOLE_APERTO), cam = new THREE.OrthographicCamera(s.left, s.right, s.top, s.bottom, s.near, s.far);
  cam.position.copy(l); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
  for (const x of [-M.x, M.x]) for (const z of [-M.z, M.z]) for (const y of [0, 3]){
    const v = new THREE.Vector3(x, y, z).project(cam);
    assert.ok(Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && Math.abs(v.z) <= 1, `(${x}, ${y}, ${z}) dentro le ombre: ${v.toArray().map(n => n.toFixed(2))}`);
  }
});

test('B80: la palla gialla stacca dal turchese, dal fuori campo, dal telo e dal cielo; le righe bianche dal campo', () => {
  assert.ok(Math.abs(contrasto(0xffffff, 0x000000) - 21) < 1e-9); assert.equal(contrasto(0x123456, 0x123456), 1);
  const P = PALLA_GIALLA;
  // il campo è turchese (verde e blu forti, poco rosso), il fuori campo è un blu più scuro
  const [r, g, b] = [(C.campo >> 16) & 255, (C.campo >> 8) & 255, C.campo & 255];
  assert.ok(r < 60 && g > 120 && b > 130 && Math.abs(g - b) < 50, `campo turchese: ${r}, ${g}, ${b}`);
  assert.ok(contrasto(C.campo, C.fuori) >= 1.8, `campo e fuori campo si distinguono: ${contrasto(C.campo, C.fuori).toFixed(2)}`);
  for (const [nome, colore, minimo] of [['campo', C.campo, 2.8], ['fuori campo', C.fuori, 5], ['muro', C.muro, 6], ['telo di fondo', C.telo, 6]]){
    assert.ok(contrasto(P, colore) >= minimo, `palla su ${nome}: ${contrasto(P, colore).toFixed(2)} (minimo ${minimo})`);
    assert.ok(distanzaColore(P, colore) >= 230, `palla su ${nome}: tinte lontane (${distanzaColore(P, colore).toFixed(0)})`);
  }
  assert.ok(contrasto(C.righe, C.campo) >= 3.5 && contrasto(C.righe, C.fuori) >= 7, 'righe bianche leggibili');
  // cielo: sopra le piante (da 10° in su) è un azzurro pieno; la fascia chiara sta solo sull'orizzonte
  for (const [gradi, colore] of CIELO_APERTO) if (gradi >= 10) assert.ok(contrasto(P, colore) >= 2.3 && distanzaColore(P, colore) >= 230, `palla contro il cielo a ${gradi}°: ${contrasto(P, colore).toFixed(2)}`);
  assert.equal(CIELO_APERTO[0][0], 90); assert.equal(CIELO_APERTO.at(-1)[0], 0);
  assert.ok(luminanza(CIELO_APERTO.at(-1)[1]) > luminanza(CIELO_APERTO[0][1]), 'cielo più chiaro all\'orizzonte');
  // nuvole (bianche: la palla ci stacca poco): mai basse dietro le due righe di fondo, dove passa la palla alta
  for (const [u, gradi] of NUVOLE_APERTO){
    const dalFondo = Math.min(Math.abs(u - .25), Math.abs(u - .75))*360;
    assert.ok(dalFondo > 30 || gradi > 55, `nuvola a ${gradi}° di altezza, ${dalFondo.toFixed(0)}° dal fondo`);
  }
});

test('B80: le grafiche con il nome del gioco si disegnano anche nei colori dell\'aperto; senza colori restano quelle blu', () => {
  for (const [file, v] of Object.entries(GRAFICHE_GENERICHE)){
    const blu = finto(), aperto = finto();
    assert.equal(disegnaGrafica(blu, file, 'Tennis Simulator'), true); assert.equal(disegnaGrafica(aperto, file, 'Tennis Simulator', TELE_APERTO.corallo), true);
    assert.deepEqual(aperto.testi, blu.testi, `${file}: stesse scritte`);
    if (['pannello', 'schermo', 'stendardo'].includes(v.tipo)){
      assert.ok(blu.colori.has('#16329c') && !aperto.colori.has('#16329c'), `${file}: fondo blu di base, corallo all'aperto`);
      assert.ok(aperto.colori.has(TELE_APERTO.corallo.mezzo));
    }
  }
});

test('B80: tabellone con punti e velocità, testi in italiano', () => {
  const x = finto(); disegnaTabellone(x, TABELLONE.w, TABELLONE.h, '15-30', '172');
  assert.deepEqual(x.testi, ['PUNTI', 'KM/H', '15-30', '172']);
});

test('B80: l\'ambiente è leggero, fatto nel codice, senza marchi; niente tra il campo e la camera', () => {
  const scene = new THREE.Scene(), T = tele();
  const A = buildCampoAperto(scene, { nome: 'Tennis Simulator', tela: T.tela, caso: casoFisso() });
  scene.updateMatrixWorld(true);
  let mesh = 0, triangoli = 0, ombre = 0; const nomi = [], texture = new Set();
  const lib = new THREE.Vector3(), M = new THREE.Matrix4();
  A.group.traverse(o => {
    if (!o.isMesh && !o.isSprite) return;
    mesh++; nomi.push(o.name);
    if (o.material?.map) texture.add(o.material.map.name);
    if (o.isSprite) return;
    const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count)/3;
    triangoli += n*(o.isInstancedMesh ? o.count : 1);
    if (o.castShadow) ombre++;
    // niente sopra la camera della partita nel corridoio tra il campo e la camera (cielo, prato e filare lontano a parte)
    if (/Cielo/.test(o.name) || o.geometry.type === 'CircleGeometry' || o.geometry.type === 'CylinderGeometry') return;
    const P = o.geometry.attributes.position, volte = o.isInstancedMesh ? o.count : 1;
    for (let k = 0; k < volte; k++){
      if (o.isInstancedMesh) o.getMatrixAt(k, M); else M.identity();
      for (let i = 0; i < P.count; i += o.isInstancedMesh ? 7 : 1){
        lib.fromBufferAttribute(P, i).applyMatrix4(M);
        if (Math.abs(lib.x) < 12 && Math.abs(lib.z) <= CAMERA_LIBERA.z + .6) assert.ok(lib.y < CAMERA_LIBERA.y - 2, `${o.name}: ${lib.toArray().map(v => v.toFixed(1))} davanti alla camera`);
      }
    }
  });
  assert.ok(mesh <= 26, `${mesh} mesh (chiamate di disegno): ${nomi.join(', ')}`);
  assert.ok(triangoli < 260000, `${Math.round(triangoli)} triangoli`);
  assert.ok(ombre <= 4, `${ombre} mesh che fanno ombra`);
  // la camera della partita (natpf_camera.js) sta davanti al telo e più in alto
  assert.ok(THIRD_PERSON.maxZ <= CAMERA_LIBERA.z && MATCH_CAM.height >= CAMERA_LIBERA.y);
  assert.ok(MISURE_APERTO.telo.z > CAMERA_LIBERA.z + 1 && MISURE_APERTO.telo.h < CAMERA_LIBERA.y - 2);
  // tutte le tele sono disegnate qui: nessun file dell'evento, nessuna immagine caricata
  for (const n of texture) assert.match(n, /^aperto:/, `texture «${n}»`);
  for (const f of Object.keys(GRAFICHE_GENERICHE)) assert.ok(!texture.has(f), f);
  assert.ok(T.fatte.every(c => c.width*c.height <= 1024*512), 'tele piccole');
  const scritto = T.fatte.flatMap(c => c.x.testi).join(' ');
  assert.match(scritto, /TENNIS/); assert.match(scritto, /SIMULATOR/);
  assert.doesNotMatch(scritto, /NATPF|NITTO|ATP|TORINO|ESPORTS|FITP/i);
  // pubblico sulle due tribune dei lati lunghi, nessuno dietro le righe di fondo (lì c'è il telo scuro)
  assert.ok(A.persone > 400 && A.persone < 900, `${A.persone} persone`);
  const pubblico = A.group.getObjectByName('NatpfPubblico');
  for (let k = 0; k < pubblico.count; k++){ pubblico.getMatrixAt(k, M); lib.setFromMatrixPosition(M); assert.ok(Math.abs(lib.x) > MISURE_APERTO.tribuna.x && Math.abs(lib.z) < MISURE_APERTO.tribuna.mezzoZ, 'pubblico sui lati lunghi'); }
});

test('B80: punteggio, velocità, verso delle scritte, pubblico: la stessa forma dell\'arena di sempre', () => {
  const scene = new THREE.Scene(), T = tele();
  const A = buildCampoAperto(scene, { tela: T.tela, caso: casoFisso() });
  for (const f of ['setScore', 'setSpeed', 'setViewer', 'setDensity', 'setCrowd', 'update']) assert.equal(typeof A[f], 'function', f);
  const tab = T.fatte.find(c => c.width === TABELLONE.w && c.height === TABELLONE.h);
  assert.deepEqual(tab.x.testi.slice(-2), ['0-0', '---'], 'all\'inizio 0-0 e nessuna velocità');
  A.setScore('15-0'); A.setSpeed(171.6); assert.deepEqual(tab.x.testi.slice(-2), ['15-0', '172']);
  const n = tab.x.testi.length; A.setScore('15-0'); A.setSpeed(171.6); assert.equal(tab.x.testi.length, n, 'niente ridisegno se non cambia');
  A.setSpeed(null); assert.equal(tab.x.testi.at(-1), '---');
  // scritte sul campo dritte per chi gioca: mezzo giro per il Player 2
  const scritte = A.group.children.find(o => o.material?.map?.name === 'aperto:torino.png');
  A.setViewer(-1); assert.equal(scritte.rotation.y, Math.PI); A.setViewer(1); assert.equal(scritte.rotation.y, 0);
  const pubblico = A.group.getObjectByName('NatpfPubblico'), tutti = pubblico.count;
  A.setCrowd(false); assert.equal(pubblico.visible, false); A.setCrowd(true); assert.equal(pubblico.visible, true);
  A.setDensity(.5); assert.equal(pubblico.count, Math.round(tutti*.5)); A.setDensity(1); assert.equal(pubblico.count, tutti);
  A.update(1.5, .8);
  // stesso caso, stesso ambiente (le prove nel browser fissano il caso per confrontare le immagini)
  const B = buildCampoAperto(new THREE.Scene(), { tela: tele().tela, caso: casoFisso() });
  assert.equal(B.persone, A.persone);
});
