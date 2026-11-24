// B83 · personaggi di Tennis Simulator (docs/b83/personaggi.md, richiesta dell'utente del 24/11/2026: «nuovi personaggi,
// non Lob e Drop ma inventati, quasi una ventina, dove puoi personalizzare l'abbigliamento (in futuro) insieme a manici,
// racchetta, etc»):
//   • l'elenco: venti personaggi inventati con nomi unici e brevi, vari (carnagioni, capelli, forme, vestiti, accessori);
//   • il modello dei dati per l'editor futuro (corpo, abbigliamento, racchetta, manico) e la validazione: un valore
//     sconosciuto prende quello di base, mai un'eccezione;
//   • memoria della scelta (chiave tennis-simulator.personaggio): solo il generico la legge e la scrive; la fiera mai;
//   • l'avversario (CPU, Player 2, schermo diviso) è sempre un altro personaggio; nel doppio quattro diversi;
//   • nel modello 3D: pezzi, forma entro i limiti, mano sulla racchetta, viso libero, ritorno ai Classici, niente oggetti
//     nuovi a ogni fotogramma; la fiera resta com'era (nessun pezzo nuovo);
//   • ritratti e tabellone seguono;
//   • SOLO L'ASPETTO: lo stesso scambio con personaggi diversi ha la stessa traiettoria e lo stesso esito.
// Le altre prove girano «in fiera» (test/register.mjs): qui l'edizione si mette a mano e si rimette alla fine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { impostaEdizione, EDIZIONI } from '../src/natpf/natpf_edition.js';
import {
  PERSONAGGI_GENERICI, ID_PERSONAGGI, PERSONAGGIO_BASE, PERSONAGGIO_KEY, ASPETTO_BASE, CARNAGIONI, FORME, LIMITI_FORMA, SCELTE,
  validaAspetto, coloreValido, leggiPersonaggio, salvaPersonaggio, getPersonaggio, setPersonaggio, resetPersonaggio, rivaleDi, compagnoDi,
  looksGenerici, personaggiAccesi, personaggioGenerico, coloreLinguetta,
} from '../src/natpf/natpf_personaggi_generici.js';
import { castLooks } from '../src/natpf/natpf_personaggi.js';
import { fuoriNastro } from '../src/natpf/natpf_lobby.js';
import { createNatpfCharacter, createNatpfRacket, finishNatpfActor, updateNatpfActorLimbs, updateNatpfCharacters, applyNatpfLook, CHARACTER_LOOKS } from '../src/natpf/natpf_character.js';
import { geometriaCapelli, geometrieGeneriche, lookGenerico } from '../src/natpf/natpf_personaggi_modello.js';
import { natpfPortraitSVG, setPortraitLooks, portraitLookFor, getPlayerPortraitLook, getOpponentPortraitLook } from '../src/natpf/natpf_portrait.js';
import { scoreboardView, scoreboardHtml } from '../src/natpf/natpf_scoreboard.js';
import { setupArticulatedPlayerRig, updatePlayerBodyAnimation } from '../src/player_body_animation.js';
import { PlayerFacialFXController } from '../src/player_facial_fx.js';
import { RacketKinematicsController } from '../src/racket_kinematics.js';
import { upgradePlayerCharacterMaterials, upgradeRacketMaterials } from '../src/player_materials.js';
import { setFirstPersonBody } from '../src/natpf/natpf_camera.js';
const CARTELLA = fileURLToPath(new URL('..', import.meta.url));

const con = (id, fn) => { impostaEdizione(id); resetPersonaggio(); try { return fn(); } finally { impostaEdizione(null); resetPersonaggio(); } };
function archivio(valori = {}){
  const m = new Map(Object.entries(valori)), letti = [], scritti = [];
  return { letti, scritti, getItem: k => { letti.push(k); return m.has(k) ? m.get(k) : null; }, setItem: (k, v) => { scritti.push([k, String(v)]); m.set(k, String(v)); }, removeItem: k => m.delete(k) };
}
// come game_engine._preparePlayerActor (lo stesso aiuto di natpf-character.test.mjs)
const PART_RE = { head: /^head(\.?0*\d+)?$/i, torso: /^torso(\.?0*\d+)?$/i, handL: /^hand_l(\.?0*\d+)?$/i, handR: /^hand_r(\.?0*\d+)?$/i, footL: /^foot_l(\.?0*\d+)?$/i, footR: /^foot_r(\.?0*\d+)?$/i };
function mountActor(look = 'p1', { role = 'player', sideSign = 1 } = {}){
  const scene = new THREE.Scene();
  const actor = { role, sideSign, root: new THREE.Group(), model: null, parts: {}, racketPivot: new THREE.Group(), pos: new THREE.Vector3(0, 0, sideSign*11.89),
    vel: new THREE.Vector3(), targetPos: new THREE.Vector3(), stridePhase: 0, swingTimer: 0, swingDuration: .34, swingType: 'forehand', maxSpeed: 9 };
  const model = createNatpfCharacter(look);
  actor.model = model;
  model.traverse(s => {
    s.userData.basePos = s.position.clone(); s.userData.baseRot = s.rotation.clone();
    const n = (s.name || '').trim();
    for (const [k, re] of Object.entries(PART_RE)) if (re.test(n) && (!actor.parts[k] || !s.isMesh)){ actor.parts[k] = s; break; }
  });
  model.scale.setScalar(1.16);
  actor.root.add(model);
  upgradePlayerCharacterMaterials(actor, sideSign > 0 ? 'p1' : 'p2');
  new PlayerFacialFXController(scene).attachFacialRig(actor);
  setupArticulatedPlayerRig(actor);
  const racket = createNatpfRacket(); upgradeRacketMaterials(racket); racket.scale.setScalar(1.22);
  actor.racketMesh = racket.clone(true);
  actor.racketPivot.position.set(-.36, .9, .16); actor.racketPivot.add(actor.racketMesh);
  actor.root.add(actor.racketPivot);
  actor.root.rotation.y = sideSign > 0 ? Math.PI : 0;
  actor.root.position.copy(actor.pos);
  scene.add(actor.root);
  const rk = new RacketKinematicsController(); rk.initActor(actor);
  finishNatpfActor(actor);
  return { actor, scene, rk };
}
const world = o => o.getWorldPosition(new THREE.Vector3());
const step = ({ actor, rk }, dt = 1/60) => { const ctx = { phase: 'RALLY', score: { server: 'player' }, ball: null, elapsedTime: 0 }; rk.update(actor, dt, ctx); updatePlayerBodyAnimation(actor, dt, ctx); updateNatpfActorLimbs(actor); };
const conta = root => { let n = 0; root.traverse(o => { if (o.isMesh || o.isLineSegments) n++; }); return n; };

/* ---------- elenco ---------- */
test('B83: venti personaggi inventati, nomi unici e brevi, id che non toccano i Classici né Lob & Drop', () => {
  assert.ok(PERSONAGGI_GENERICI.length >= 18 && PERSONAGGI_GENERICI.length <= 22, `${PERSONAGGI_GENERICI.length}`);
  assert.equal(PERSONAGGI_GENERICI.length, 20);
  const nomi = PERSONAGGI_GENERICI.map(p => p.nome);
  assert.equal(new Set(nomi).size, nomi.length, 'nomi unici'); assert.equal(new Set(ID_PERSONAGGI).size, ID_PERSONAGGI.length, 'id unici');
  for (const p of PERSONAGGI_GENERICI){
    assert.match(p.id, /^[a-z]+$/); assert.ok(p.nome.length >= 2 && p.nome.length <= 8, p.nome); assert.ok(p.chi.length > 5, p.id);
    assert.ok(!CHARACTER_LOOKS[p.id], `${p.id} non è una variante dei Classici o di Lob & Drop`);
    assert.deepEqual(validaAspetto(p.aspetto), p.aspetto, `${p.id}: aspetto già valido`);
    assert.ok(Object.isFrozen(p) && Object.isFrozen(p.aspetto.abbigliamento.maglia));
  }
  assert.equal(PERSONAGGIO_BASE, 'leo'); assert.ok(ID_PERSONAGGI.includes(PERSONAGGIO_BASE));
  // niente giocatori veri, marchi o mascotte dell'evento
  assert.doesNotMatch(JSON.stringify(PERSONAGGI_GENERICI), /lob|drop|natpf|nitto|atp|fitp|nike|adidas|wilson|babolat|head\b|yonex|federer|nadal|djokovic|serena|sinner|alcaraz|swiatek|gauff/i);
});

test('B83: varietà vera: carnagioni, capelli, forme, vestiti, copricapi, accessori, racchette e manici', () => {
  const tutti = k => new Set(PERSONAGGI_GENERICI.map(p => k(p.aspetto)));
  assert.ok(tutti(a => a.corpo.carnagione).size >= 7, 'carnagioni');
  assert.ok(tutti(a => a.corpo.capelli.taglio).size >= 9, 'tagli');
  assert.ok(tutti(a => a.corpo.capelli.colore).size >= 10, 'colori dei capelli');
  assert.deepEqual([...tutti(a => a.corpo.forma)].sort(), Object.keys(FORME).sort(), 'tutte le forme');
  assert.deepEqual([...tutti(a => a.abbigliamento.maglia.tipo)].sort(), [...SCELTE.maglia].sort(), 'polo, maglietta, canotta, vestito');
  assert.deepEqual([...tutti(a => a.abbigliamento.maglia.motivo)].sort(), [...SCELTE.motivo].sort(), 'motivi');
  assert.deepEqual([...tutti(a => a.abbigliamento.basso.tipo)].sort(), ['gonna', 'pantaloncini']);
  assert.deepEqual([...tutti(a => a.abbigliamento.testa.tipo)].sort(), [...SCELTE.testa].sort(), 'niente, fascia, cappellino, visiera');
  assert.deepEqual([...tutti(a => a.abbigliamento.calze.tipo)].sort(), [...SCELTE.calze].sort());
  assert.deepEqual([...tutti(a => a.abbigliamento.polsini.tipo)].sort(), [...SCELTE.polsini].sort());
  assert.ok(PERSONAGGI_GENERICI.filter(p => p.aspetto.abbigliamento.occhiali.tipo === 'sportivi').length >= 2, 'occhiali sportivi');
  assert.deepEqual([...tutti(a => a.racchetta.telaio)].sort(), ['bicolore', 'classico']); assert.deepEqual([...tutti(a => a.manico.tipo)].sort(), ['liscio', 'overgrip']);
  assert.ok(tutti(a => a.racchetta.colore).size >= 8 && tutti(a => a.manico.colore).size >= 6, 'racchette e manici di colori diversi');
  // ragazzi e adulti, uomini e donne (dalla descrizione)
  const chi = PERSONAGGI_GENERICI.map(p => p.chi).join(' | ');
  for (const w of ['ragazzo', 'ragazza', 'uomo', 'donna', 'signore']) assert.match(chi, new RegExp(`\\b${w}\\b`), w);
  // le maglie non si confondono con i campi (nessuna maglia verde, turchese o arancio terra)
  for (const p of PERSONAGGI_GENERICI){
    const n = parseInt(p.aspetto.abbigliamento.maglia.colore.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    assert.ok(!(g > r + 30 && g > b + 10), `${p.id}: maglia verde`);
    assert.ok(!(b > r + 60 && g > r + 60), `${p.id}: maglia turchese`);
  }
});

/* ---------- modello dei dati e validazione ---------- */
test('B83: validaAspetto rende sempre un aspetto completo; valori sconosciuti → quelli di base, mai un\'eccezione', () => {
  const strani = [null, undefined, 42, 'x', [], [1, 2], () => 1, { corpo: 5 }, { corpo: { capelli: 'ricci' } }, { abbigliamento: { maglia: null } }, { racchetta: [] }, { manico: { tipo: 7 } }];
  for (const s of strani) assert.deepEqual(validaAspetto(s), ASPETTO_BASE, JSON.stringify(s) || String(s));
  // un oggetto che lancia leggendo qualunque campo
  const trappola = new Proxy({}, { get(){ throw new Error('no'); }, has(){ throw new Error('no'); }, ownKeys(){ throw new Error('no'); } });
  assert.deepEqual(validaAspetto(trappola), ASPETTO_BASE);
  assert.deepEqual(validaAspetto({ corpo: trappola, abbigliamento: { maglia: { colore: '#123456' } } }).abbigliamento.maglia.colore, '#123456', 'le altre parti restano');
  // nomi sconosciuti e colori scritti male
  const v = validaAspetto({ corpo: { carnagione: 'verde', forma: 'gigante', capelli: { taglio: 'mohicano', colore: 'rosso' }, viso: { sopracciglia: 'enormi' } },
    abbigliamento: { maglia: { tipo: 'smoking', colore: '#GGGGGG', rifiniture: '#ABC', motivo: 'quadri', coloreMotivo: 0xff0000 }, basso: { tipo: 'jeans' }, testa: { tipo: 'corona' }, occhiali: { tipo: 'monocolo' } },
    racchetta: { telaio: 'oro', colore: '#00ff00', corde: 12345678901 }, manico: { tipo: 'velluto', colore: '#FFFFFF' } });
  assert.equal(v.corpo.carnagione, ASPETTO_BASE.corpo.carnagione); assert.equal(v.corpo.forma, 'media'); assert.equal(v.corpo.capelli.taglio, 'corti');
  assert.equal(v.corpo.capelli.colore, ASPETTO_BASE.corpo.capelli.colore); assert.equal(v.corpo.viso.sopracciglia, 'normali');
  assert.equal(v.abbigliamento.maglia.tipo, 'polo'); assert.equal(v.abbigliamento.maglia.colore, ASPETTO_BASE.abbigliamento.maglia.colore);
  assert.equal(v.abbigliamento.maglia.rifiniture, '#aabbcc', '#rgb'); assert.equal(v.abbigliamento.maglia.coloreMotivo, '#ff0000', 'numero');
  assert.equal(v.abbigliamento.maglia.motivo, 'tinta'); assert.equal(v.abbigliamento.basso.tipo, 'pantaloncini'); assert.equal(v.abbigliamento.testa.tipo, 'fascia');
  assert.equal(v.abbigliamento.occhiali.tipo, 'nessuno'); assert.equal(v.racchetta.telaio, 'classico'); assert.equal(v.racchetta.colore, '#00ff00');
  assert.equal(v.racchetta.corde, ASPETTO_BASE.racchetta.corde); assert.equal(v.manico.tipo, 'liscio'); assert.equal(v.manico.colore, '#ffffff');
  assert.ok(Object.isFrozen(v) && Object.isFrozen(v.corpo.capelli));
  // il vestito è un pezzo solo: gonna dello stesso colore
  const d = validaAspetto({ abbigliamento: { maglia: { tipo: 'vestito', colore: '#334455' }, basso: { tipo: 'pantaloncini', colore: '#ffffff' } } });
  assert.deepEqual(d.abbigliamento.basso, { tipo: 'gonna', colore: '#334455' });
  assert.equal(coloreValido('  #ABCDEF ', '#000000'), '#abcdef'); assert.equal(coloreValido(-1, '#000000'), '#000000'); assert.equal(coloreValido(1.5, '#000000'), '#000000');
  // ogni parte si sceglie a parte: cambiare il manico non tocca la racchetta, e così via
  const m = validaAspetto({ ...personaggioGenerico('giada').aspetto, manico: { tipo: 'liscio', colore: '#123456' } });
  assert.deepEqual(m.racchetta, personaggioGenerico('giada').aspetto.racchetta); assert.deepEqual(m.manico, { tipo: 'liscio', colore: '#123456' });
  // forme entro i limiti
  for (const [k, f] of Object.entries(FORME)) for (const [q, [lo, hi]] of Object.entries(LIMITI_FORMA)) assert.ok(f[q] >= lo && f[q] <= hi, `${k}.${q}`);
});

/* ---------- memoria ---------- */
test('B83: memoria della scelta solo nel generico (dentro il try), sconosciuto → Leo; la fiera non legge e non scrive', () => {
  const G = EDIZIONI.generico, F = EDIZIONI['torino-2026'];
  assert.equal(PERSONAGGIO_KEY, 'tennis-simulator.personaggio');
  assert.equal(personaggiAccesi(G), true); assert.equal(personaggiAccesi(F), false);
  assert.equal(leggiPersonaggio({ storage: archivio(), ed: G }), 'leo');
  for (const id of ID_PERSONAGGI) assert.equal(leggiPersonaggio({ storage: archivio({ [PERSONAGGIO_KEY]: id }), ed: G }), id);
  for (const strano of ['luna', '', 'LEO', 'p1', 'lob', 'drop', '{"x":1}']) assert.equal(leggiPersonaggio({ storage: archivio({ [PERSONAGGIO_KEY]: strano }), ed: G }), 'leo', strano);
  assert.equal(leggiPersonaggio({ storage: { getItem(){ throw new Error('bloccato'); } }, ed: G }), 'leo');
  assert.equal(leggiPersonaggio({ storage: null, ed: G }), 'leo');
  const a = archivio(); assert.equal(salvaPersonaggio('zoe', { storage: a, ed: G }), 'zoe'); assert.deepEqual(a.scritti, [[PERSONAGGIO_KEY, 'zoe']]);
  assert.equal(salvaPersonaggio('p1', { storage: a, ed: G }), 'leo', 'nel generico mai un Classico');
  assert.equal(salvaPersonaggio('ada', { storage: { setItem(){ throw new Error('pieno'); } }, ed: G }), 'ada');
  // fiera: niente letto, niente scritto, nemmeno con una scelta rimasta salvata
  const f = archivio({ [PERSONAGGIO_KEY]: 'zoe' });
  assert.equal(leggiPersonaggio({ storage: f, ed: F }), null); assert.equal(salvaPersonaggio('zoe', { storage: f, ed: F }), null);
  assert.deepEqual([f.letti, f.scritti], [[], []]);
  // globalThis.localStorage che lancia appena lo si tocca (cookie bloccati)
  const prima = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get(){ throw new Error('SecurityError'); } });
  try { assert.equal(leggiPersonaggio({ ed: G }), 'leo'); assert.equal(salvaPersonaggio('mia', { ed: G }), 'mia'); }
  finally { if (prima) Object.defineProperty(globalThis, 'localStorage', prima); else delete globalThis.localStorage; }
  // la scelta in uso: nel generico si legge e si cambia; nella fiera setPersonaggio non fa niente e castLooks resta Classici
  con('generico', () => {
    const mem = archivio({ [PERSONAGGIO_KEY]: 'dalia' }), vecchio = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: mem });
    try {
      assert.equal(getPersonaggio(), 'dalia'); assert.deepEqual(mem.letti, [PERSONAGGIO_KEY]);
      getPersonaggio(); assert.equal(mem.letti.length, 1, 'letta una volta sola');
      assert.equal(setPersonaggio('remo'), 'remo'); assert.deepEqual(mem.scritti.at(-1), [PERSONAGGIO_KEY, 'remo']);
    } finally { if (vecchio) Object.defineProperty(globalThis, 'localStorage', vecchio); else delete globalThis.localStorage; }
  });
  con('torino-2026', () => {
    const mem = archivio({ [PERSONAGGIO_KEY]: 'dalia' }), vecchio = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: mem });
    try {
      assert.equal(setPersonaggio('remo'), null);
      assert.deepEqual(castLooks('sempre', false), { player: 'p1', opponent: 'cpu' }); assert.deepEqual(castLooks('lobdrop', true), { player: 'drop', opponent: 'lob' });
      assert.deepEqual([mem.letti, mem.scritti], [[], []], 'la fiera non tocca la chiave');
    } finally { if (vecchio) Object.defineProperty(globalThis, 'localStorage', vecchio); else delete globalThis.localStorage; }
  });
});

/* ---------- avversario e compagni ---------- */
test('B83: l\'avversario è sempre un altro personaggio (deterministico); nel doppio quattro diversi; chi è invitato ha il suo', () => {
  for (const id of ID_PERSONAGGI){
    assert.notEqual(rivaleDi(id), id); assert.equal(rivaleDi(rivaleDi(id)), id, 'coppie fisse');
    for (const multi of [false, true]){
      const l = looksGenerici(id, multi);
      assert.equal(l.player, id); assert.equal(l.opponent, rivaleDi(id));
      assert.equal(new Set([l.player, l.opponent, l.playerPartner, l.opponentPartner]).size, 4, `${id}: doppio con quattro personaggi`);
      assert.equal(looksGenerici(id, multi), l, 'stesso oggetto (niente allocazioni a ogni fotogramma)');
    }
    // sfida tra due computer, chi è stato invitato: il suo personaggio dalla parte dell'avversario
    const g = looksGenerici(id, true, true); assert.equal(g.opponent, id); assert.equal(g.player, rivaleDi(id));
    assert.equal(looksGenerici(id, false, true).player, id, 'contro la CPU «guest» non conta');
  }
  assert.equal(compagnoDi('leo'), 'irene'); assert.equal(rivaleDi('leo'), 'omar'); assert.equal(rivaleDi('sconosciuto'), 'omar');
  con('generico', () => {
    setPersonaggio('bruno', { save: false });
    assert.deepEqual({ ...castLooks('sempre', false) }, { player: 'bruno', opponent: 'elia', playerPartner: compagnoDi('bruno'), opponentPartner: compagnoDi('elia') });
    assert.deepEqual({ ...castLooks('lobdrop', true) }, { ...looksGenerici('bruno', true) }, 'nel generico mai Lob & Drop');
  });
});

/* ---------- modello 3D ---------- */
test('B83: ogni personaggio si monta, si anima e tiene la racchetta: braccia e gambe collegate, mano sul manico, forma nei limiti', () => {
  con('generico', () => {
    for (const id of ID_PERSONAGGI){
      const ctx = mountActor('p1'); const { actor } = ctx;
      applyNatpfLook(actor, id);
      assert.equal(actor.natpfPersonaggio, id); assert.equal(actor.natpfLook, id);
      for (let i = 0; i < 24; i++) step(ctx);
      ctx.rk.triggerSwing(actor, { shotType: 'topspin', side: 'forehand', speed: 1.3, timing: 'sweet' });
      for (let i = 0; i < 10; i++) step(ctx);
      actor.root.updateMatrixWorld(true);
      const grip = new THREE.Vector3(0, .08, 0).applyMatrix4(actor.racketMesh.matrixWorld);
      assert.ok(world(actor.parts.handR).distanceTo(grip) < .03, `${id}: mano sul manico`);
      for (const a of actor.natpfLimbs.arms){
        const end = new THREE.Vector3(0, a.fore.body.scale.y, 0).applyMatrix4(a.fore.group.matrixWorld);
        assert.ok(end.distanceTo(world(a.hand)) < .1, `${id}: mano staccata`);
      }
      for (const l of actor.natpfLimbs.legs){
        const end = new THREE.Vector3(0, l.shin.body.scale.y, 0).applyMatrix4(l.shin.group.matrixWorld);
        assert.ok(end.distanceTo(world(l.ankle)) < 1e-3, `${id}: piede staccato`);
      }
      const F = FORME[personaggioGenerico(id).aspetto.corpo.forma], s = actor.rig.baseModelScale;
      assert.ok(Math.abs(s.y/1.16 - F.altezza) < 1e-9 && Math.abs(s.x/1.16 - F.larghezza) < 1e-9, `${id}: forma`);
      // colori: le slot del personaggio
      const L = lookGenerico(id);
      assert.equal(actor.model.getObjectByName('NatpfPolo').material.color.getHex(), L.polo);
      assert.equal(actor.model.getObjectByName('NatpfTesta').material.color.getHex(), L.skin);
      assert.equal(actor.facialRig.leftEye.lidMesh.material.color.getHex(), L.skin, 'palpebre del colore della pelle');
    }
  });
});

test('B83: pezzi giusti per ogni personaggio; il viso resta libero da capelli e copricapo; i capelli hanno la nuca', () => {
  con('generico', () => {
    const ray = new THREE.Raycaster();
    for (const p of PERSONAGGI_GENERICI){
      const { actor } = mountActor('p1'); applyNatpfLook(actor, p.id);
      const A = p.aspetto.abbigliamento, S = actor.natpfGenerico, head = actor.parts.head;
      assert.equal(S.copricapo.visible, A.testa.tipo === 'cappellino' || A.testa.tipo === 'visiera', `${p.id}: copricapo`);
      assert.equal(S.fascia.visible, A.testa.tipo === 'fascia');
      assert.equal(S.lenti.visible, A.occhiali.tipo === 'sportivi'); assert.equal(S.motivo.visible, A.maglia.motivo !== 'tinta');
      assert.equal(S.abbottonatura.visible, A.maglia.tipo === 'polo');
      assert.equal(S.pantaloncini.geometry === geometrieGeneriche().gonna, A.basso.tipo === 'gonna');
      assert.equal(S.braccia[0].manica.visible, A.maglia.tipo === 'polo' || A.maglia.tipo === 'maglietta');
      const pols = S.braccia.map(b => b.polsino.visible).join();   // [destro, sinistro]
      assert.equal(pols, { nessuno: 'false,false', destro: 'true,false', sinistro: 'false,true', entrambi: 'true,true' }[A.polsini.tipo], `${p.id}: polsini`);
      assert.equal(S.capelli.visible, p.aspetto.corpo.capelli.taglio !== 'calvo');
      // occhi e sopracciglia: un raggio da davanti non incontra capelli o copricapo prima della faccia
      actor.root.updateMatrixWorld(true);
      const ostacoli = [S.capelli, S.copricapo].filter(m => m.visible && m.geometry);
      for (const [x, y] of [[-.08, .212], [.08, .212], [-.082, .272], [.082, .272], [0, .16]]){
        const da = head.localToWorld(new THREE.Vector3(x, y, 1)), verso = head.localToWorld(new THREE.Vector3(x, y, 0)).sub(da).normalize();
        ray.set(da, verso);
        for (const h of ray.intersectObjects(ostacoli, false)){
          const z = head.worldToLocal(h.point.clone()).z;
          assert.ok(z < .2, `${p.id}: ${h.object.name} davanti al viso in (${x}, ${y}) a z ${z.toFixed(3)}`);
        }
      }
      // nuca coperta (da dietro, a metà altezza della testa), tranne con la testa rasata o calva, dove la copre il guscio corto
      if (!['calvo'].includes(p.aspetto.corpo.capelli.taglio)){
        const da = head.localToWorld(new THREE.Vector3(0, .12, -1)), verso = head.localToWorld(new THREE.Vector3(0, .12, 0)).sub(da).normalize();
        ray.set(da, verso);
        assert.ok(ray.intersectObjects([S.capelli], false).length > 0, `${p.id}: nuca senza capelli`);
      }
    }
  });
});

test('B83: tornando a un Classico tutto torna com\'era; niente oggetti né materiali nuovi a ogni fotogramma', () => {
  con('generico', () => {
    const { actor } = mountActor('p1'), base = mountActor('p1').actor;
    const firma = a => { const out = []; for (const r of [a.model, a.natpfLimbs.container, a.racketMesh]) r.traverse(o => { if (o.userData.natpfGenerico){ if (o.visible) out.push(`acceso ${o.name}`); return; } if ((o.isMesh && o.userData.natpfMaterial) || o.isLineSegments) out.push(`${o.name}|${o.visible ? 1 : 0}|${o.geometry?.uuid}|${o.material?.uuid}|${o.scale.toArray().join(',')}`); }); return out.join('\n'); };
    const prima = firma(base);
    for (const id of ['tobia', 'remo', 'zoe', 'dalia']) applyNatpfLook(actor, id);
    const pezzi = conta(actor.root);
    applyNatpfLook(actor, 'p1');
    assert.equal(firma(actor), prima, 'geometrie, materiali, pezzi accesi e scale dei Classici');
    assert.equal(actor.rig.baseModelScale.x, 1.16); assert.equal(actor.natpfLimbs.container.scale.x, 1.16);
    assert.ok(!actor.natpfPersonaggio);
    // ancora un giro: nessun pezzo in più (si creano una volta per attore)
    for (const id of ['tobia', 'remo', 'zoe', 'dalia']) applyNatpfLook(actor, id);
    assert.equal(conta(actor.root), pezzi);
    // a ogni fotogramma: niente oggetti nuovi, niente materiali nuovi, niente cambi di aspetto
    const engine = { isMultiplayer: false, playerRole: 'p1', elapsedTime: 0, player: actor, opponent: mountActor('cpu', { role: 'opponent', sideSign: -1 }).actor };
    setPersonaggio('samu', { save: false });
    updateNatpfCharacters(engine);
    assert.equal(engine.player.natpfPersonaggio, 'samu'); assert.equal(engine.opponent.natpfPersonaggio, 'remo');
    assert.deepEqual([getPlayerPortraitLook(), getOpponentPortraitLook()], ['samu', 'remo']);
    const materiali = () => { const s = new Set(); for (const a of [engine.player, engine.opponent]) a.root.traverse(o => o.material && s.add(o.material.uuid)); return [...s].sort().join(); };
    const n0 = conta(engine.player.root) + conta(engine.opponent.root), m0 = materiali();
    const id0 = THREE.MathUtils.generateUUID; let nuovi = 0; THREE.MathUtils.generateUUID = () => { nuovi++; return id0(); };
    try { for (let i = 0; i < 200; i++){ engine.elapsedTime += 1/60; updateNatpfCharacters(engine); } } finally { THREE.MathUtils.generateUUID = id0; }
    assert.equal(conta(engine.player.root) + conta(engine.opponent.root), n0); assert.equal(materiali(), m0);
    assert.equal(nuovi, 0, 'nessun oggetto three.js nuovo in 200 fotogrammi');
    // prima persona: i pezzi nuovi della testa spariscono con la testa
    setFirstPersonBody(engine.player, true);
    const capo = engine.player.natpfGenerico.copricapo; let v = true; for (let o = capo; o; o = o.parent) if (o.visible === false) v = false;
    assert.equal(v, false, 'cappellino nascosto in prima persona');
    setFirstPersonBody(engine.player, false);
  });
});

test('B83 (revisione): da un personaggio a Lob o Drop i pezzi del tennista restano nascosti, come passando da un Classico', () => {
  con('generico', () => {
    const vista = a => { const out = []; for (const r of [a.model, a.natpfLimbs.container]) r.traverse(o => { if (o.isMesh) out.push(`${o.name}|${o.visible ? 1 : 0}|${o.scale.toArray().map(v => v.toFixed(3)).join(',')}`); }); return out.filter(x => !x.startsWith('|')).sort().join('\n'); };
    for (const m of ['drop', 'lob']){
      const diretto = mountActor('p1').actor; applyNatpfLook(diretto, 'p1'); applyNatpfLook(diretto, m);
      const dopo = mountActor('p1').actor; applyNatpfLook(dopo, 'giada'); applyNatpfLook(dopo, m);
      const attesi = vista(diretto).split('\n').filter(r => /^Natpf(Capelli|Fascia|Abbottonatura|Bottoni)\|/.test(r));
      assert.ok(attesi.length >= 2, attesi.join());
      for (const r of attesi) assert.ok(vista(dopo).includes(r), `${m}: ${r}`);
      assert.ok(!dopo.natpfPersonaggio);
    }
  });
});

test('B83 (revisione): le schede scorse fuori dal nastro non si raggiungono con le frecce', () => {
  const box = { getBoundingClientRect: () => ({ left: 500, right: 900, width: 400 }) };
  const scheda = left => ({ classList: { contains: c => c === 'char-card' }, closest: () => box, getBoundingClientRect: () => ({ left, width: 70 }) });
  assert.equal(fuoriNastro(scheda(520)), false, 'dentro');
  assert.equal(fuoriNastro(scheda(400)), true, 'scorsa a sinistra');
  assert.equal(fuoriNastro(scheda(880)), true, 'oltre il bordo destro');
  assert.equal(fuoriNastro({ classList: { contains: () => false } }), false, 'le altre voci non si toccano');
});

test('B83: la fiera non crea pezzi nuovi: stessi oggetti di sempre e Classici in campo', () => {
  con('torino-2026', () => {
    const engine = { isMultiplayer: false, playerRole: 'p1', elapsedTime: 0, player: mountActor('p1').actor, opponent: mountActor('cpu', { role: 'opponent', sideSign: -1 }).actor };
    const n0 = conta(engine.player.root);
    for (let i = 0; i < 10; i++) updateNatpfCharacters(engine);
    assert.equal(engine.player.natpfLook, 'p1'); assert.equal(engine.opponent.natpfLook, 'cpu');
    assert.ok(!engine.player.natpfGenerico && !engine.opponent.natpfGenerico, 'nessun pezzo del generico');
    assert.equal(conta(engine.player.root), n0);
    engine.isMultiplayer = true; updateNatpfCharacters(engine); assert.equal(engine.opponent.natpfLook, 'p2');
    assert.equal(portraitLookFor('player2'), 'p1', 'il compagno veste come il suo lato'); assert.equal(portraitLookFor('opponent2'), 'p2');
  });
});

test('B83: geometrie condivise e leggere (capelli: una per taglio; pochi triangoli in più)', () => {
  const tri = g => (g.index ? g.index.count : g.attributes.position.count)/3;
  const classica = createNatpfCharacter('p1').getObjectByName('NatpfCapelli').geometry;
  for (const t of SCELTE.taglio){
    const g = geometriaCapelli(t, false);
    if (t === 'calvo'){ assert.equal(g, null); continue; }
    assert.equal(geometriaCapelli(t, false), g, 'condivisa'); assert.ok(tri(g) <= tri(classica)*2.4, `${t}: ${tri(g)} triangoli (Classici ${tri(classica)})`);
    const sotto = geometriaCapelli(t, true); sotto.computeBoundingBox();
    // sotto il cappellino niente sporge dalla calotta (centro y .30, raggi .292/.21/.265)
    const P = sotto.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < P.count; i++){ v.fromBufferAttribute(P, i); if (v.y > .31){ const q = (v.x/.292)**2 + ((v.y - .3)/.21)**2 + ((v.z + .01)/.265)**2; assert.ok(q <= 1.02, `${t}: capelli fuori dal cappellino (${v.toArray().map(n => n.toFixed(3))})`); } }
  }
});

/* ---------- ritratti e tabellone ---------- */
test('B83: ritratti dei personaggi (SVG nel codice) e tabellone con la linguetta del colore del personaggio', () => {
  const visti = new Set();
  for (const p of PERSONAGGI_GENERICI){
    const s = natpfPortraitSVG(p.id, { uid: `t-${p.id}` });
    assert.match(s, new RegExp(`data-look="${p.id}"`)); assert.match(s, new RegExp(`aria-label="Ritratto di ${p.nome}"`));
    assert.ok(s.includes(CARNAGIONI[p.aspetto.corpo.carnagione]) && s.includes(p.aspetto.abbigliamento.maglia.colore), p.id);
    assert.match(s, /id="t-\w+-bg"/); assert.doesNotMatch(s, /undefined|NaN/);
    visti.add(s.replace(/t-\w+/g, ''));
  }
  assert.equal(visti.size, PERSONAGGI_GENERICI.length, 'venti ritratti diversi');
  // i Classici e le mascotte restano quelli di prima
  assert.match(natpfPortraitSVG('p1'), /data-look="p1"/); assert.match(natpfPortraitSVG('lob'), />LOB</);
  setPortraitLooks('giada', 'viola', 'irene', 'noemi');
  assert.deepEqual(['player1', 'setup-pl-opponent', 'player2', 'opponent2', 'pl-icon-opponent-2'].map(portraitLookFor), ['giada', 'viola', 'irene', 'noemi', 'noemi']);
  setPortraitLooks('p1', 'cpu');
  assert.deepEqual(['player1', 'player2', 'opponent1', 'opponent2'].map(portraitLookFor), ['p1', 'p1', 'cpu', 'cpu']);
  // tabellone
  const score = { playerPoints: 1, opponentPoints: 0, playerGames: 0, opponentGames: 0, server: 'player' };
  const v = scoreboardView(score, { gamesToWin: 1, looks: looksGenerici('ettore', false) });
  assert.equal(v.rows[0].look, 'ettore'); assert.equal(v.rows[0].tab, '#1e1f24'); assert.equal(v.rows[1].look, 'dario'); assert.equal(v.rows[1].tab, coloreLinguetta('dario'));
  assert.equal(coloreLinguetta('dario'), '#1d2b5c', 'maglia bianca: il colore della fascia');
  assert.match(scoreboardHtml(v), /data-sb-tab style="--sb-tab:#1e1f24"/);
  const classici = scoreboardHtml(scoreboardView(score, { gamesToWin: 1, looks: { player: 'p1', opponent: 'cpu' } }));
  assert.doesNotMatch(classici, /data-sb-tab|--sb-tab/);
});

test('B83: la lobby mostra la riga dei personaggi solo nel generico (fiera: nascosta, niente schede, niente letture)', async () => {
  const { NatpfLobby } = await import('../src/natpf/natpf_lobby.js');
  const prima = globalThis.document;
  const riga = { classes: new Set(['hidden']), classList: { toggle(c, on){ on ? riga.classes.add(c) : riga.classes.delete(c); } }, box: { innerHTML: '', querySelectorAll: () => [] }, querySelector: s => (s === '.char-cards' ? riga.box : null) };
  const picks = { classes: new Set(), classList: { add(c){ picks.classes.add(c); } } };
  globalThis.document = { getElementById: id => (id === 'match-char-row' ? riga : id === 'match-picks' ? picks : null), createElement: () => ({}) };
  try {
    const finta = { el: { querySelectorAll: () => [], querySelector: () => null }, engine: {}, ui: {} };
    con('torino-2026', () => NatpfLobby.prototype._buildCharacters.call(finta));
    assert.equal(finta.chars, false); assert.ok(riga.classes.has('hidden')); assert.equal(riga.box.innerHTML, ''); assert.ok(!picks.classes.has('con-personaggi'));
    con('generico', () => NatpfLobby.prototype._buildCharacters.call(finta));
    assert.equal(finta.chars, true); assert.ok(!riga.classes.has('hidden')); assert.ok(picks.classes.has('con-personaggi'));
    assert.deepEqual([...riga.box.innerHTML.matchAll(/data-personaggio="(\w+)"/g)].map(m => m[1]), [...ID_PERSONAGGI]);
    assert.match(riga.box.innerHTML, /role="radio"/); assert.match(riga.box.innerHTML, /aria-label="Giada: donna/);
    // nella fiera setPersonaggio della lobby non fa niente
    const f2 = { chars: false, engine: { get isMultiplayer(){ throw new Error('no'); } }, paint(){} };
    NatpfLobby.prototype.setPersonaggio.call(f2, 'zoe');
  } finally { globalThis.document = prima; }
});

/* ---------- SOLO L'ASPETTO ---------- */
test('B83: SOLO L\'ASPETTO: lo stesso scambio ha la stessa traiettoria e lo stesso esito con personaggi diversi (e cambiandoli)', () => {
  // ogni partita in un processo a sé (scripts/audit/b83-scambio.mjs), come la prova del B81
  const gioca = quale => {
    const testo = execFileSync(process.execPath, ['--import', './test/register.mjs', 'scripts/audit/b83-scambio.mjs', quale, '6'], { cwd: CARTELLA, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const { quale: _, cambi, montati, coppie, rivale, ...impronta } = JSON.parse(testo.split('\n').filter(r => r.startsWith('{')).at(-1));
    return { impronta, cambi, montati, coppie, rivale };
  };
  const senza = gioca('senza').impronta;
  assert.ok(senza.punti === 6 && senza.scambi.split(',').length === 6 && senza.rimbalzi.length > 20, JSON.stringify(senza).slice(0, 300));
  for (const id of ['leo', 'zoe', 'bruno', 'remo']){
    const r = gioca(id);
    assert.equal(r.montati, 2, `${id}: personaggi montati sui due attori`); assert.equal(r.rivale, rivaleDi(id));
    assert.deepEqual(r.impronta, senza, `${id}: stessa traiettoria e stesso esito`);
  }
  const cambi = gioca('cambi');
  assert.ok(cambi.cambi >= 5 && cambi.coppie >= 5, `${cambi.cambi} cambi, ${cambi.coppie} coppie`);
  assert.deepEqual(cambi.impronta, senza, 'cambiando personaggio: stessa traiettoria e stesso esito');
});
