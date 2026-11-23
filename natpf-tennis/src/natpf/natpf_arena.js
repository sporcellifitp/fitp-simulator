// Arena delle Nitto ATP Finals di NATPF Simulator dentro la scena del motore base.
// (B80: è l'ambiente «palazzetto», quello della fiera; il gioco generico gioca nell'ambiente «aperto», vedi AMBIENTI)
// L'arena è quella di site/js/tennis/arena.js, usata così com'è: stesse coordinate del motore base (campo centrato
// nell'origine, lunghezza lungo z, misure ITF), quindi tabelloni, sponsor, tribune, cubo e stendardi restano
// nella disposizione originale. È simmetrica: ognuno dei due giocatori la vede dal proprio lato, con lo
// stesso orientamento di gioco (la camera di P2 è già specchiata dal motore base).
import * as THREE from 'three';
import { buildArena } from '@natpf/tennis/arena.js';
import { scoreText } from './natpf_i18n.js';
import { graficheArena, ambienteArena, edizione } from './natpf_edition.js';
import { vestiArenaGenerica } from './natpf_arena_generica.js';
import { buildCampoAperto, SOLE_APERTO } from './natpf_campo_aperto.js';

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
// ambiente per nome; un nome sconosciuto o mancante vale il palazzetto
export const sceltaAmbiente = nome => (typeof nome === 'string' && Object.prototype.hasOwnProperty.call(AMBIENTI, nome) ? AMBIENTI[nome] : AMBIENTI.palazzetto);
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
});

export function installNatpfArena(engine, { quality = 1, ambiente = ambienteArena(), costruttori = COSTRUTTORI } = {}){
  const scene = engine.scene, A = sceltaAmbiente(ambiente), LUCI = A.luci.partita, RINFORZO = A.rinforzo;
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

  const arena = costruttori[A.nome](scene, { quality, anisotropy: engine.renderer?.capabilities?.getMaxAnisotropy?.() || 8, nome: edizione().nome });
  let lastScore = '', lastSpeed = null, practice = false, viewer = 1;
  arena.setSpeed?.(null);
  const look = L => {
    scene.background = new THREE.Color(L.background); scene.fog = new THREE.Fog(...L.fog);
    if (hemi){ hemi.color.setHex(L.hemi.sky); hemi.groundColor.setHex(L.hemi.ground); hemi.intensity = L.hemi.intensity*RINFORZO.hemi; }
    if (engine.sunLight){ engine.sunLight.color.setHex(L.key.color); engine.sunLight.intensity = L.key.intensity*RINFORZO.key; }
    if (fill){ fill.color.setHex(L.fill.color); fill.intensity = L.fill.intensity; }
  };
  return {
    arena,
    ambiente: A.nome,   // B80: 'palazzetto' | 'aperto'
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
      arena.update(time, practice ? 0 : Math.max(0, Math.min(1, (cheerEnergy - .22)/.78)));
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
