// Arena delle Nitto ATP Finals di NATPF Simulator dentro la scena del motore base.
// (B80: è l'ambiente «palazzetto», quello della fiera; il gioco generico gioca nell'ambiente «aperto», vedi AMBIENTI)
// L'arena è quella di site/js/tennis/arena.js, usata così com'è: stesse coordinate del motore base (campo centrato
// nell'origine, lunghezza lungo z, misure ITF), quindi tabelloni, sponsor, tribune, cubo e stendardi restano
// nella disposizione originale. È simmetrica: ognuno dei due giocatori la vede dal proprio lato, con lo
// stesso orientamento di gioco (la camera di P2 è già specchiata dal motore base).
import * as THREE from 'three';
import { buildArena } from '@natpf/tennis/arena.js';
import { scoreText } from './natpf_i18n.js';
import { graficheArena, ambienteArena, ambientiArena, edizione, livelliGrafica } from './natpf_edition.js';
import { risolviLivello, leggiSceltaGrafica, salvaSceltaGrafica, sceltaValida, infoDispositivo, sorveglianzaFps, livelloSotto, LIVELLI } from './natpf_qualita.js';
import { impostaTettoPixel, renderPixelRatio } from './natpf_camera.js';
import { vestiArenaGenerica } from './natpf_arena_generica.js';
import { buildCampoAperto, costruisciAllAperto, SOLE_APERTO } from './natpf_campo_aperto.js';
import { TEMA_ERBA, TEMA_TERRA, TEMA_CEMENTO, TEMA_STADIO, LUCE_ERBA, LUCE_TERRA, LUCE_CEMENTO, LUCE_STADIO, BORDO_PALLA_ERBA, creaBordoPalla } from './natpf_campi_aperti.js';
import { leggiCampo } from './natpf_campi.js';

// B79: grafiche dell'evento nell'arena (site/assets/arena/, caricate da arena.js con il nome del file sulla texture).
// Nel gioco generico non si vedono: al loro posto cartelloni e schermi con il NOME DEL GIOCO disegnati nel codice
// (B79.8, natpf_arena_generica.js: vestiArenaGenerica). hideEventArt è la via di riserva se la tela non si può fare:
// scritte e loghi con il fondo trasparente nascosti, schermi pieni accesi di un blu senza grafica (così era fino alla
// 2026-11-23.1). Gli oggetti restano nella scena: il pacchetto dell'evento li disegna così come sono.
export const ARENA_EVENT_LOGOS = Object.freeze(['torino.png', 'rete-logo.png', 'nitto-atp-finals.png', 'logo-impilato.png', 'esports.png', 'esports-piccolo.png', 'stendardo.png']);
export const ARENA_EVENT_SCREENS = Object.freeze(['pannello-led.png', 'fascia-led.png', 'maxischermo.png']);
export const ARENA_BLANK_SCREEN = 0x16329c;
export function hideEventArt(group){
  let hidden = 0, blank = 0, plain = null;
  group?.traverse?.(o => {
    const name = o.material?.map?.name; if (!name) return;
    if (ARENA_EVENT_LOGOS.includes(name)){ o.visible = false; hidden++; }
    else if (ARENA_EVENT_SCREENS.includes(name)){ o.userData.eventMaterial = o.material; o.material = plain || (plain = new THREE.MeshBasicMaterial({ color: ARENA_BLANK_SCREEN, side: THREE.DoubleSide })); blank++; }
  });
  return { hidden, blank };
}

// Luci e atmosfera di site/js/tennis/scene.js (palazzetto al chiuso in luce blu).
const NATPF_LIGHTS = {
  background: 0x040a1c, fog: [0x061033, 45, 120],
  hemi: { sky: 0x5770e0, ground: 0x060a24, intensity: .95 },
  key: { color: 0xeef3ff, intensity: 2.2, position: [4, 30, 8] },
  fill: { color: 0x3355ff, intensity: .8, position: [-20, 12, -10] },
};
// Campo d'allenamento: la stessa arena a porte chiuse, tribune vuote e luci di lavoro (più chiare, senza la luce blu
// dello spettacolo), così la palla si legge meglio e si capisce subito che non è una partita.
const PRACTICE_LIGHTS = {
  background: 0x0d1424, fog: [0x101a30, 50, 140],
  hemi: { sky: 0xc8d4ff, ground: 0x1a2038, intensity: 1.15 },
  key: { color: 0xffffff, intensity: 2.6 },
  fill: { color: 0x8fa4ff, intensity: .6 },
};
// I personaggi del motore base sono pensati per il sole: un po' di luce in più sul campo li tiene leggibili.
const CHARACTER_LIFT = { hemi: 1.25, key: 1.12 };
// B80 · Campo all'aperto di giorno (natpf_campo_aperto.js): la luce del sole del motore base, per cui sono pensati i
// personaggi (nessun rinforzo), dalla direzione del sole disegnato nel cielo; foschia chiara e lontana. Lo sfondo è il
// colore dell'orizzonte (il cielo vero è la cupola dell'ambiente). L'allenamento è lo stesso campo senza pubblico.
const APERTO_LIGHTS = {
  background: 0xbfe6fb, fog: [0xbfe6fb, 70, 230],
  hemi: { sky: 0xa6dcff, ground: 0x6fb08a, intensity: 1.22 },
  key: { color: 0xfffaec, intensity: 2.55, position: [...SOLE_APERTO] },
  fill: { color: 0xcbe6ff, intensity: .72, position: [-15, 16, -12] },
};

// B81 · I tre campi nuovi del generico (natpf_campi_aperti.js), scelti dal menu (natpf_campi.js). Erba: giorno luminoso con
// il cielo velato; terra rossa: sole basso e caldo del tardo pomeriggio, di lato; cemento: sera, luce bianca dei fari
// dall'alto (con un rinforzo per i personaggi, come nel palazzetto). L'allenamento è lo stesso campo senza pubblico.
const ERBA_LIGHTS = {
  background: 0xe9f3fb, fog: [0xe9f3fb, 70, 230],
  hemi: { sky: 0xcfe3ff, ground: 0x5a8a4a, intensity: 1.25 },
  key: { color: 0xfff8ee, intensity: 2.35, position: [...LUCE_ERBA] },
  fill: { color: 0xdde9ff, intensity: .75, position: [-15, 16, -12] },
};
const TERRA_LIGHTS = {
  background: 0xffcc85, fog: [0xf0b88a, 70, 230],
  hemi: { sky: 0xffd8b0, ground: 0x7a5238, intensity: 1.12 },
  key: { color: 0xffcf98, intensity: 2.5, position: [...LUCE_TERRA] },
  fill: { color: 0xa8b4ff, intensity: .6, position: [18, 14, 10] },
};
const CEMENTO_LIGHTS = {
  background: 0x0b1430, fog: [0x0b1230, 80, 260],
  hemi: { sky: 0x6f82d0, ground: 0x141a36, intensity: .72 },
  key: { color: 0xf4f6ff, intensity: 2.75, position: [...LUCE_CEMENTO] },
  fill: { color: 0x8fa4ff, intensity: .7, position: [-15, 18, -12] },
};
// B97.13 · lo stadio di J: giorno pieno come il turchese, un po' più di luce dal cielo (tribune chiare intorno)
const STADIO_LIGHTS = {
  background: 0xe3f3fd, fog: [0xdeeefb, 75, 240],
  hemi: { sky: 0xb4dcff, ground: 0x5f9a78, intensity: 1.25 },
  key: { color: 0xfff6e6, intensity: 2.5, position: [...LUCE_STADIO] },
  fill: { color: 0xd2e6ff, intensity: .72, position: [-15, 16, -12] },
};

// B80 · AMBIENTI: dove si gioca. Lo sceglie il pacchetto dell'edizione (edizioni/*.js, arena.ambiente; natpf_edition.js,
// ambienteArena()): la fiera gioca nel «palazzetto» (l'arena al chiuso di sempre, identica), il generico nell'«aperto».
// Ogni ambiente dice le sue luci (partita e allenamento), il rinforzo per i personaggi, il riquadro delle ombre del
// sole e chi lo costruisce: una funzione (scene, { quality, anisotropy, nome }) che dà la forma di buildArena
// ({ group, setScore, setSpeed, setViewer, setCrowd, update }). Un ambiente nuovo è una voce in più qui, non un «if».
export const AMBIENTI = Object.freeze({
  palazzetto: Object.freeze({
    nome: 'palazzetto', luci: Object.freeze({ partita: NATPF_LIGHTS, prova: PRACTICE_LIGHTS }), rinforzo: CHARACTER_LIFT,
    ombre: Object.freeze({ left: -14, right: 14, top: 24, bottom: -24, near: 5, far: 60 }),
  }),
  aperto: Object.freeze({
    nome: 'aperto', luci: Object.freeze({ partita: APERTO_LIGHTS, prova: APERTO_LIGHTS }), rinforzo: Object.freeze({ hemi: 1, key: 1 }),
    ombre: Object.freeze({ left: -26, right: 26, top: 24, bottom: -24, near: 4, far: 80 }),
  }),
});
// B81 · i tre campi nuovi del generico, con la stessa forma delle voci di AMBIENTI (luci, rinforzo, ombre). Stanno in una
// tabella a parte solo perché le prove del B80 contano le voci di AMBIENTI: per tutto il resto sono ambienti come gli
// altri (sceltaAmbiente li cerca in tutte e due, installNatpfArena e cambiaAmbiente li costruiscono allo stesso modo).
export const AMBIENTI_CAMPI = Object.freeze({
  erba: Object.freeze({
    nome: 'erba', luci: Object.freeze({ partita: ERBA_LIGHTS, prova: ERBA_LIGHTS }), rinforzo: Object.freeze({ hemi: 1, key: 1 }),
    ombre: Object.freeze({ left: -26, right: 26, top: 24, bottom: -24, near: 4, far: 80 }),
    bordoPalla: BORDO_PALLA_ERBA,   // contorno scuro sottile della palla (solo qui: cielo chiaro e nuvole)
  }),
  terra: Object.freeze({
    nome: 'terra', luci: Object.freeze({ partita: TERRA_LIGHTS, prova: TERRA_LIGHTS }), rinforzo: Object.freeze({ hemi: 1, key: 1 }),
    ombre: Object.freeze({ left: -30, right: 30, top: 28, bottom: -28, near: 2, far: 90 }),
  }),
  cemento: Object.freeze({
    nome: 'cemento', luci: Object.freeze({ partita: CEMENTO_LIGHTS, prova: CEMENTO_LIGHTS }), rinforzo: Object.freeze({ hemi: 1.2, key: 1.08 }),
    ombre: Object.freeze({ left: -26, right: 26, top: 24, bottom: -24, near: 4, far: 80 }),
  }),
  stadio: Object.freeze({
    nome: 'stadio', luci: Object.freeze({ partita: STADIO_LIGHTS, prova: STADIO_LIGHTS }), rinforzo: Object.freeze({ hemi: 1, key: 1 }),
    ombre: Object.freeze({ left: -26, right: 26, top: 24, bottom: -24, near: 4, far: 80 }),
  }),
});
const TUTTI_GLI_AMBIENTI = Object.freeze({ ...AMBIENTI, ...AMBIENTI_CAMPI });
// ambiente per nome; un nome sconosciuto o mancante vale il palazzetto
export const sceltaAmbiente = nome => (typeof nome === 'string' && Object.prototype.hasOwnProperty.call(TUTTI_GLI_AMBIENTI, nome) ? TUTTI_GLI_AMBIENTI[nome] : AMBIENTI.palazzetto);
// chi costruisce ciascun ambiente (sostituibile nelle prove)
const COSTRUTTORI = Object.freeze({
  // l'arena di sempre; senza il pacchetto di un evento le sue grafiche sono rivestite con il nome del gioco (B79.8)
  palazzetto(scene, { quality, anisotropy, nome }){
    const arena = buildArena(scene, { quality, anisotropy });
    if (!graficheArena()){
      try { vestiArenaGenerica(arena.group, { nome }); }
      catch (e){ console.warn('[natpf-arena] grafiche generiche non disegnate', e?.message || e); hideEventArt(arena.group); }
    }
    return arena;
  },
  aperto: (scene, o) => buildCampoAperto(scene, o),
  erba: (scene, o) => costruisciAllAperto(scene, TEMA_ERBA, o),
  terra: (scene, o) => costruisciAllAperto(scene, TEMA_TERRA, o),
  cemento: (scene, o) => costruisciAllAperto(scene, TEMA_CEMENTO, o),
  stadio: (scene, o) => costruisciAllAperto(scene, TEMA_STADIO, o),
});
// texture di un materiale: quelle nelle sue proprietà (map, envMap, …), nelle uniform di un ShaderMaterial e nelle uniform
// aggiunte agli shader di three (B86: rumore e maschere delle superfici, natpf_superfici.js, userData.natUniformi)
export function textureDelMateriale(m){
  const out = new Set();
  for (const v of [...Object.values(m), ...Object.values(m.uniforms || {}).map(u => u?.value), ...Object.values(m.userData?.natUniformi || {}).map(u => u?.value)])
    if (v?.isTexture) out.add(v);
  return out;
}
// B81 · Libera la memoria di un ambiente tolto dalla scena (cambio di campo tra una partita e l'altra): geometrie,
// materiali e texture di ogni oggetto del gruppo (le texture le fa ogni ambiente per sé: nessuna è condivisa). La
// geometria degli sprite è una sola per tutto three.js: quella non si tocca.
export function liberaAmbiente(group){
  let geometrie = 0, materiali = 0, texture = 0;
  const viste = new Set();
  // B86: quello che l'ambiente tiene fuori dai materiali (la mappa d'ambiente dei riflessi: un render target)
  for (const x of group?.userData?.daLiberare || []) try { x.dispose?.(); } catch {}
  group?.traverse?.(o => {
    if (o.geometry && !o.isSprite && !viste.has(o.geometry)){ viste.add(o.geometry); o.geometry.dispose(); geometrie++; }
    for (const m of [].concat(o.material || [])){
      if (viste.has(m)) continue; viste.add(m);
      for (const v of textureDelMateriale(m)) if (!viste.has(v)){ viste.add(v); v.dispose(); texture++; }
      m.dispose(); materiali++;
    }
    if (o.isInstancedMesh) o.dispose?.();
  });
  group?.parent?.remove(group);
  return { geometrie, materiali, texture };
}

// ambiente: di base il campo scelto (natpf_campi.js, leggiCampo: nella fiera sempre il palazzetto, nel generico l'ultimo
// scelto dal menu o il turchese)
export function installNatpfArena(engine, { quality = 1, ambiente = leggiCampo(), costruttori = COSTRUTTORI } = {}){
  const scene = engine.scene;
  let A = sceltaAmbiente(ambiente), LUCI = A.luci.partita, RINFORZO = A.rinforzo;
  // cielo, nuvole e orizzonte del motore base fuori dalla scena: il palazzetto è al chiuso, l'aperto ha il suo cielo
  for (const key of ['skyDome', 'cloudRing1', 'cloudRing2', 'horizonRing']) if (engine[key]) scene.remove(engine[key]);
  scene.background = new THREE.Color(LUCI.background);
  scene.fog = new THREE.Fog(...LUCI.fog);

  const lights = scene.children.filter(o => o.isLight);
  const hemi = lights.find(l => l.isHemisphereLight);
  if (hemi){ hemi.color.setHex(LUCI.hemi.sky); hemi.groundColor.setHex(LUCI.hemi.ground); hemi.intensity = LUCI.hemi.intensity*RINFORZO.hemi; }
  if (engine.sunLight){
    const s = engine.sunLight; s.color.setHex(LUCI.key.color); s.intensity = LUCI.key.intensity*RINFORZO.key;
    s.position.set(...LUCI.key.position);
    Object.assign(s.shadow.camera, A.ombre); s.shadow.normalBias = .02; s.shadow.camera.updateProjectionMatrix();
  }
  const fill = lights.find(l => l.isDirectionalLight && l !== engine.sunLight);
  if (fill){ fill.color.setHex(LUCI.fill.color); fill.intensity = LUCI.fill.intensity; fill.position.set(...LUCI.fill.position); }

  // B86 · livelli di qualità grafica (natpf_qualita.js), solo dove il pacchetto li accende (il generico): densità dei pixel e
  // ombre del livello subito, dettaglio delle superfici e materiali nei campi costruiti. In fiera L è null: tutto come sempre
  const conLivelli = livelliGrafica(), info = conLivelli ? infoDispositivo(engine.renderer) : null;
  let scelta = conLivelli ? leggiSceltaGrafica().scelta : null, L = conLivelli ? risolviLivello(scelta, info) : null;
  const applicaLivello = () => {
    if (!L) return;
    const r = engine.renderer;
    if (r?.setPixelRatio){ impostaTettoPixel(L.pixel); const pr = renderPixelRatio(globalThis.devicePixelRatio); if (r.getPixelRatio?.() !== pr) r.setPixelRatio(pr); }
    const sh = engine.sunLight?.shadow;
    if (sh?.mapSize && sh.mapSize.x !== L.ombre){ sh.mapSize.set(L.ombre, L.ombre); sh.map?.dispose?.(); sh.map = null; }
  };
  applicaLivello();
  const anisotropy = engine.renderer?.capabilities?.getMaxAnisotropy?.() || 8;
  const opzioni = () => (L ? { quality: L.quality, anisotropy, nome: edizione().nome, qualita: L, renderer: engine.renderer || null } : { quality, anisotropy, nome: edizione().nome });
  let arena = costruttori[A.nome](scene, opzioni());
  if (L) arena.setDensity?.(L.pubblico);
  let lastScore = '', lastSpeed = null, practice = false, viewer = 1;
  arena.setSpeed?.(null);
  // controllo dei fotogrammi (solo con la scelta «auto»): se il gioco va sotto i 40 al secondo per 8 s si scende di un livello
  // (densità dei pixel, ombre e dettaglio subito; i materiali del campo dal prossimo campo costruito). Mai su da solo.
  const sorveglianza = sorveglianzaFps();
  let tPrima = 0, provaInCorso = false;
  const scendi = () => {
    const giu = livelloSotto(L.livello); if (!giu) return;
    L = Object.freeze({ ...LIVELLI[giu], scelta: L.scelta, auto: L.auto, sceso: true });
    applicaLivello(); arena.impostaDettaglio?.(L.dettaglio); arena.setDensity?.(L.pubblico);
    console.info('[grafica] il gioco rallenta: livello', giu);
  };
  // B81 · bordo scuro della palla, solo negli ambienti che lo chiedono (bordoPalla: l'erba). La palla del motore nasce
  // dopo l'arena: si aggancia appena c'è (update); cambiando campo si stacca e si libera. Mai un oggetto per fotogramma.
  let bordo = null;
  const aggiornaBordo = () => {
    const palla = engine.ball?.mesh;
    if (A.bordoPalla && palla){
      if (!bordo) bordo = creaBordoPalla(A.bordoPalla, palla.getObjectByName?.('NatpfFeltro')?.geometry?.parameters?.radius || .065);
      if (bordo.parent !== palla) palla.add(bordo);
    } else if (!A.bordoPalla && bordo){
      bordo.parent?.remove(bordo); bordo.geometry.dispose(); bordo.material.dispose(); bordo = null;
    }
  };
  const look = L => {
    scene.background = new THREE.Color(L.background); scene.fog = new THREE.Fog(...L.fog);
    if (hemi){ hemi.color.setHex(L.hemi.sky); hemi.groundColor.setHex(L.hemi.ground); hemi.intensity = L.hemi.intensity*RINFORZO.hemi; }
    if (engine.sunLight){ engine.sunLight.color.setHex(L.key.color); engine.sunLight.intensity = L.key.intensity*RINFORZO.key; }
    if (fill){ fill.color.setHex(L.fill.color); fill.intensity = L.fill.intensity; }
  };
  return {
    get arena(){ return arena; },
    get bordoPalla(){ return bordo; },   // B81: il contorno scuro della palla (solo sull'erba), null altrove
    get ambiente(){ return A.nome; },   // B80: 'palazzetto' | 'aperto'; B81: anche 'erba', 'terra', 'cemento'
    // B81 · cambio di campo (dal menu, tra una partita e l'altra): toglie l'ambiente di prima liberandone la memoria,
    // costruisce quello nuovo e mette le sue luci; punteggio, velocità, verso delle scritte e allenamento restano. Solo i
    // campi dell'edizione (un nome che non c'è vale quello di base: mai il palazzetto nel generico). Niente del gioco cambia.
    cambiaAmbiente(nome, { ancheUguale = false } = {}){
      const lista = ambientiArena(), B = sceltaAmbiente(lista.includes(nome) ? nome : ambienteArena());
      if (B === A && !ancheUguale) return null;
      // prima si costruisce il campo nuovo, poi si libera il vecchio: se la costruzione fallisce (tela 2D, memoria) resta
      // il campo di prima, intero e con le sue luci (revisione B81)
      let nuova;
      try { nuova = costruttori[B.nome](scene, opzioni()); } catch (err){ console.warn('[arena] campo non costruito:', B.nome, err); return null; }
      const liberato = liberaAmbiente(arena.group);
      A = B; LUCI = A.luci.partita; RINFORZO = A.rinforzo;
      if (engine.sunLight){
        const s = engine.sunLight; s.position.set(...LUCI.key.position);
        Object.assign(s.shadow.camera, A.ombre); s.shadow.camera.updateProjectionMatrix();
      }
      if (fill) fill.position.set(...LUCI.fill.position);
      look(practice ? A.luci.prova : LUCI);
      arena = nuova;
      arena.setSpeed?.(lastSpeed); arena.setScore?.(practice ? 'PROVA' : lastScore || '0-0'); arena.setViewer?.(viewer); arena.setCrowd?.(!practice);
      if (L) arena.setDensity?.(L.pubblico);
      aggiornaBordo();
      return liberato;
    },
    // B86 · qualità grafica (null in fiera): livello in uso { livello, scelta, auto, pixel, ombre, dettaglio, materiali, … }
    get qualita(){ return L; },
    // scelta dalle Opzioni ('auto', 'alto', 'medio', 'basso'): resta salvata, vale subito (il campo si ricostruisce)
    // (salva false: la prova delle prestazioni, che non deve cambiare la scelta di chi gioca)
    impostaQualita(v, { salva = true } = {}){
      if (!conLivelli) return null;
      scelta = salva ? salvaSceltaGrafica(v) : (sceltaValida(v) || 'auto'); L = risolviLivello(scelta, info); sorveglianza.azzera();
      applicaLivello();
      this.cambiaAmbiente(A.nome, { ancheUguale: true });
      return L;
    },
    // la prova delle prestazioni (natpf_prova_grafica.js) sceglie lei il livello: niente controllo dei fotogrammi intanto
    set provaGrafica(on){ provaInCorso = !!on; sorveglianza.azzera(); tPrima = 0; },
    get practice(){ return practice; },
    // campo d'allenamento (riscaldamento) ↔ arena della partita
    setPractice(on){
      on = !!on; if (on === practice) return; practice = on;
      look(on ? A.luci.prova : A.luci.partita); arena.setCrowd?.(!on);
      lastScore = ''; arena.setScore(on ? 'PROVA' : '0-0');
    },
    // Lo stadio, la rete e il pubblico GLB del motore base restano caricati ma non visibili: l'arena NATPF ha i suoi.
    adoptLegacyStadium({ stadium, net, crowd } = {}){ for (const o of [stadium, net, crowd]) if (o) o.visible = false; },
    // tifo del motore base (0,22…1) → salto del pubblico NATPF (0…1)
    update(time, cheerEnergy = 0){
      // scritte sul campo dritte per chi gioca su questo computer (P2: dall'altra metà)
      const side = engine.playerRole === 'p2' ? -1 : 1;
      if (side !== viewer){ viewer = side; arena.setViewer?.(side); }
      if (A.bordoPalla ? bordo?.parent !== engine.ball?.mesh : bordo) aggiornaBordo();
      arena.update(time, practice ? 0 : Math.max(0, Math.min(1, (cheerEnergy - .22)/.78)));
      if (L && scelta === 'auto' && !provaInCorso){
        const ora = globalThis.performance?.now?.() ?? 0;
        if (tPrima && sorveglianza.campione((ora - tPrima)/1000)) scendi();
        tPrima = ora;
      }
    },
    // Stesso schermo (collaudo dell'utente del 17/11 sulla 17.1: «su stesso schermo dovrei vedere sempre TORINO dritto»):
    // le scritte sono una sola coppia per tutte e due le metà; la metà del Player 2 guarda dall'altra parte, quindi le
    // gira solo mentre si disegna (natpf_split.render: viewFrom(-1), disegno, viewFrom(null) = di nuovo come sopra)
    viewFrom(side){ arena.setViewer?.(side == null ? viewer : side); },
    get viewer(){ return viewer; },
    // punteggio sui tabelloni in italiano: «0-15», «PARITÀ», «VANT.»
    setScore(text){ if (practice) return; const t = scoreText(text, { short: true }).slice(0, 7); if (t !== lastScore){ lastScore = t; arena.setScore(t); } },
    // velocità dell'ultimo servizio; null: nessun servizio ancora (inizio partita), «---» (diagnostica del 30/10, C21)
    setSpeed(kmh){ kmh = Number.isFinite(kmh) ? kmh : null; if (kmh !== lastSpeed){ lastSpeed = kmh; arena.setSpeed(kmh); } },
    get lastScore(){ return lastScore; },
    get lastSpeed(){ return lastSpeed; },
  };
}
