// B79.8 e B79.9 · gioco generico (decisioni dell'utente del 23/11/2026, docs/b79/piano-separazione.md):
//   • regolazioni dello staff = valori fissi: nel generico le tarature salvate dalla fiera non si leggono (memoriaStand);
//   • arena con il nome del gioco: cartelloni e schermi disegnati nel codice al posto delle grafiche dell'evento.
// Le altre prove girano «in fiera» (test/register.mjs): qui l'edizione si mette a mano e si rimette alla fine.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { impostaEdizione, memoriaStand, MEMORIA_VUOTA } from '../src/natpf/natpf_edition.js';
import { readFairMode, FAIR_KEY, FAIR_DEFAULT, writeFairMode } from '../src/natpf/natpf_fair_format.js';
import { readServeRule, SERVE_RULE_KEY, SERVE_RULE_DEFAULT } from '../src/natpf/natpf_battuta.js';
import { readHotRally, HOT_KEY } from '../src/natpf/natpf_hot_rally.js';
import { readAutoToss, readOpenCourt, AUTO_TOSS_KEY, OPEN_COURT_KEY } from '../src/natpf/natpf_duo_rules.js';
import { readPartnerMode, PARTNER_KEY, PARTNER_DEFAULT } from '../src/natpf/natpf_doubles.js';
import { readOskMode, OSK } from '../src/natpf/natpf_tastiera.js';
import { readDirModel, DIR_KEY, DIR_DEFAULT, DIR_MODELS } from '../src/natpf/natpf_direction.js';
import { readAxesMode, AXES_KEY, AXES_DEFAULT } from '../src/natpf/natpf_gyro_axes.js';
import { CAL_MODE_KEY, CAL_MODE_DEFAULT } from '../src/natpf/natpf_trial_learn.js';
import { AIM_LEVEL_KEY } from '../src/natpf/natpf_aim_level.js';
import { aimLevelOf, AIM_LEVELS } from '../src/natpf/natpf_stroke_intent.js';
import { GRAFICHE_GENERICHE, GENERICA_PREFISSO, righeDelNome, disegnaGrafica, vestiArenaGenerica, svestiArena } from '../src/natpf/natpf_arena_generica.js';
import { ARENA_EVENT_LOGOS, ARENA_EVENT_SCREENS } from '../src/natpf/natpf_arena.js';

const con = (id, fn) => { impostaEdizione(id); try { return fn(); } finally { impostaEdizione(null); } };
const mem = (o = {}) => ({ o, getItem: k => (k in o ? o[k] : null), setItem: (k, v) => { o[k] = String(v); }, removeItem: k => { delete o[k]; } });
// tarature diverse da quelle di base, come le lascia lo staff della fiera sul PC
const dirAltro = DIR_MODELS.find(m => m !== DIR_DEFAULT);
const FIERA = () => mem({ [FAIR_KEY]: '1', [SERVE_RULE_KEY]: 'alternata', [HOT_KEY]: '0', [AUTO_TOSS_KEY]: '1', [OPEN_COURT_KEY]: '1',
  [PARTNER_KEY]: 'gesto', [OSK.key]: 'mai', [DIR_KEY]: dirAltro, [AXES_KEY]: 'oggi' });
const leggi = s => ({ formato: readFairMode({ search: '', storage: s }), battuta: readServeRule({ search: '', storage: s }), caldo: readHotRally({ storage: s }),
  lancio: readAutoToss({ storage: s }), aperto: readOpenCourt({ storage: s }), compagno: readPartnerMode({ search: '', storage: s }),
  tastiera: readOskMode(s), direzione: readDirModel({ storage: s }), assi: readAxesMode({ storage: s }) });

test('B79.9: memoriaStand dà la memoria vera con lo stand acceso e una memoria vuota senza', () => {
  const s = mem({ a: '1' });
  assert.equal(memoriaStand(s, true), s);
  assert.equal(memoriaStand(s, false), MEMORIA_VUOTA);
  assert.equal(MEMORIA_VUOTA.getItem('a'), null);
  MEMORIA_VUOTA.setItem('a', '2'); MEMORIA_VUOTA.removeItem('a');
  con('generico', () => assert.equal(memoriaStand(s), MEMORIA_VUOTA));
  con('torino-2026', () => assert.equal(memoriaStand(s), s));
});

test('B79.9 generico: le regolazioni dello staff valgono i valori di base anche con le tarature della fiera salvate', () => {
  const base = con('torino-2026', () => leggi(mem()));
  assert.deepEqual(base, { formato: FAIR_DEFAULT, battuta: SERVE_RULE_DEFAULT, caldo: true, lancio: false, aperto: false,
    compagno: PARTNER_DEFAULT, tastiera: 'auto', direzione: DIR_DEFAULT, assi: AXES_DEFAULT });
  const fiera = con('torino-2026', () => leggi(FIERA()));
  for (const k of Object.keys(base)) assert.notDeepEqual(fiera[k], base[k], `in fiera la taratura salvata «${k}» si legge`);
  // B95.7: nel generico la battuta di base è alternata (un battitore per game), il resto come i valori di base
  assert.deepEqual(con('generico', () => leggi(FIERA())), { ...base, battuta: 'alternata' });
  assert.equal(con('generico', () => leggi(mem())).battuta, 'alternata');
});

test('B79.9 generico: niente si scrive sopra le tarature della fiera (restano per quando si riaccende il pacchetto)', () => {
  const s = FIERA();
  con('generico', () => { writeFairMode('no', { storage: s }); });
  assert.equal(s.o[FAIR_KEY], '1');
  con('torino-2026', () => { writeFairMode('no', { storage: s }); });
  assert.equal(s.o[FAIR_KEY], 'no');
});

test('B79.9 generico: calibrazione e mira (lette una volta dal browser) ai valori di base', async () => {
  const prima = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  // valori diversi da quelli di base, qualunque siano
  const miraBase = aimLevelOf(null), miraAltra = AIM_LEVELS.find(l => l !== miraBase);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: mem({ [CAL_MODE_KEY]: 'none', [AIM_LEVEL_KEY]: miraAltra }) });
  try {
    // moduli freschi (la scelta letta resta in una variabile del modulo): uno per edizione
    impostaEdizione('generico');
    const G = await (async () => {
      const a = await import('../src/natpf/natpf_trial_learn.js?b79=generico'), b = await import('../src/natpf/natpf_aim_level.js?b79=generico');
      return { cal: a.readSavedCalMode(), mira: b.readAimLevel() };
    })();
    assert.deepEqual(G, { cal: CAL_MODE_DEFAULT, mira: miraBase });
    impostaEdizione('torino-2026');
    const F = await (async () => {
      const a = await import('../src/natpf/natpf_trial_learn.js?b79=fiera'), b = await import('../src/natpf/natpf_aim_level.js?b79=fiera');
      return { cal: a.readSavedCalMode(), mira: b.readAimLevel() };
    })();
    assert.deepEqual(F, { cal: 'none', mira: miraAltra });
  } finally { impostaEdizione(null); if (prima) Object.defineProperty(globalThis, 'localStorage', prima); else delete globalThis.localStorage; }
});

/* ---------- arena ---------- */
// contesto 2D finto: registra quello che si disegna (larghezza del testo: 0,62 del corpo per carattere)
function finto(){
  const testi = [], forme = [];
  const corpo = () => parseFloat(/(\d+)px/.exec(x.font)?.[1]) || 10;
  const x = { testi, forme, font: '', fillStyle: '', strokeStyle: '', lineWidth: 1,
    measureText: t => ({ width: String(t).length*corpo()*.62 }),
    fillText: (t, cx, cy) => testi.push({ t, cx, cy, px: corpo(), larga: String(t).length*corpo()*.62 }),
    createLinearGradient: () => ({ addColorStop(){} }) };
  for (const f of ['clearRect', 'fillRect', 'strokeRect', 'beginPath', 'arc', 'fill', 'stroke', 'save', 'restore', 'clip', 'moveTo', 'lineTo']) x[f] = (...a) => forme.push([f, ...a]);
  return x;
}

test('B79.8: ogni grafica dell\'evento ha la sua sostituta, con le proporzioni del file (nessuna deformazione)', () => {
  assert.deepEqual(Object.keys(GRAFICHE_GENERICHE).sort(), [...ARENA_EVENT_LOGOS, ...ARENA_EVENT_SCREENS].sort());
  // misure dei file in site/assets/arena/
  const FILE = { 'torino.png': [1360, 385], 'rete-logo.png': [1024, 820], 'nitto-atp-finals.png': [2048, 210], 'logo-impilato.png': [1024, 820], 'esports.png': [1024, 530],
    'esports-piccolo.png': [1024, 266], 'pannello-led.png': [1024, 536], 'fascia-led.png': [2048, 202], 'maxischermo.png': [1600, 935], 'stendardo.png': [600, 1024] };
  for (const [f, v] of Object.entries(GRAFICHE_GENERICHE)){
    const [w, h] = FILE[f];
    assert.ok(Math.abs(v.w/v.h - w/h)/(w/h) < .02, `${f}: ${v.w}×${v.h} contro ${w}×${h}`);
    assert.ok(v.w*v.h <= 1024*512, `${f}: tela piccola`);
  }
});

test('B79.8: sulle grafiche c\'è il nome del gioco, dentro la tela, e nessun marchio di terzi', () => {
  assert.deepEqual(righeDelNome('Tennis Simulator'), ['TENNIS', 'SIMULATOR']);
  assert.deepEqual(righeDelNome('Tennis'), ['TENNIS']);
  for (const [f, v] of Object.entries(GRAFICHE_GENERICHE)){
    const x = finto();
    assert.equal(disegnaGrafica(x, f, 'Tennis Simulator'), true);
    const scritto = x.testi.map(t => t.t).join(' ');
    if (v.tipo === 'palla') assert.equal(scritto, '', `${f}: solo la palla`);
    else { assert.match(scritto, /TENNIS/, f); assert.match(scritto, /SIMULATOR/, f); }
    assert.doesNotMatch(scritto, /NATPF|NITTO|ATP|TORINO|ESPORTS|FITP/i, f);
    for (const t of x.testi){
      assert.ok(t.cx - t.larga/2 >= -1 && t.cx + t.larga/2 <= v.w + 1, `${f}: «${t.t}» esce di lato (${t.cx} ± ${t.larga/2} su ${v.w})`);
      assert.ok(t.cy - t.px/2 >= -1 && t.cy + t.px/2 <= v.h + 1, `${f}: «${t.t}» esce in alto o in basso`);
    }
    assert.ok(x.forme.length > 0);
  }
  assert.equal(disegnaGrafica(finto(), 'altro.png', 'Tennis Simulator'), false);
});

test('B79.8: l\'arena generica riveste tutte le superfici dell\'evento e lascia stare il resto; si può svestire', () => {
  const g = new THREE.Group(), tex = n => { const t = new THREE.Texture(); t.name = n; return t; };
  const fascia = tex('fascia-led.png'); fascia.wrapS = THREE.RepeatWrapping; fascia.repeat.set(2.2, 1);
  const led = tex('pannello-led.png'), ledMat = new THREE.MeshBasicMaterial({ map: led });
  const oggetti = {
    campo: new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ map: tex('torino.png'), transparent: true, depthWrite: false })),
    led1: new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ledMat), led2: new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ledMat),
    anello: new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: fascia, side: THREE.DoubleSide })),
    tabellone: new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex('') })),
    muro: new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x123456 })),
  };
  for (const o of Object.values(oggetti)) g.add(o);
  const prima = Object.fromEntries(Object.entries(oggetti).map(([k, o]) => [k, o.material]));
  const tele = [];
  const r = vestiArenaGenerica(g, { nome: 'Tennis Simulator', tela: (w, h) => { const x = finto(), c = { width: w, height: h, getContext: () => x, x }; tele.push(c); return c; } });
  assert.deepEqual(r, { vestiti: 4, tele: 3 });
  assert.equal(tele.length, 3);
  for (const k of ['campo', 'led1', 'led2', 'anello']){
    const o = oggetti[k];
    assert.ok(o.visible);
    assert.ok(o.material.map.name.startsWith(GENERICA_PREFISSO), k);
    assert.equal(o.userData.eventMaterial, prima[k]);
    assert.equal(o.material.type, prima[k].type);
  }
  assert.equal(oggetti.led1.material, oggetti.led2.material, 'stesso materiale di partenza → stesso materiale nuovo');
  assert.equal(oggetti.campo.material.transparent, true);
  assert.equal(oggetti.campo.material.depthWrite, false);
  assert.equal(oggetti.anello.material.side, THREE.DoubleSide);
  // la fascia scorre: arena.js muove l'offset dell'immagine dell'evento, la tela lo segue
  fascia.offset.x = -.37;
  assert.equal(oggetti.anello.material.map.offset.x, -.37);
  assert.equal(oggetti.anello.material.map.repeat.x, 2.2);
  assert.equal(oggetti.anello.material.map.wrapS, THREE.RepeatWrapping);
  assert.equal(oggetti.tabellone.material, prima.tabellone);
  assert.equal(oggetti.muro.material, prima.muro);
  assert.equal(svestiArena(g), 4);
  for (const [k, o] of Object.entries(oggetti)) assert.equal(o.material, prima[k], k);
});
