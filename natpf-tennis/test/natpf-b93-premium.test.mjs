// B93 · Super Shot «Minimal premium» (prototipo del 29/11/2026, solo con ?menu=premium nel generico). Quattro idee dalla
// galleria MagpUI scelte dall'utente: pallina che salta, menu che si apre con anteprima nella scena, luce che segue l'ora,
// ingresso in campo senza stacchi. Qui: le funzioni pure, l'ingresso sulla telecamera vera di three, gli agganci nel motore
// (che la fiera non accende mai) e che senza ?menu=premium Super Shot resti quello di prima.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { EDIZIONI } from '../src/natpf/natpf_edition.js';
import * as P from '../src/natpf/natpf_ss_premium.js';
import { creaIngresso } from '../src/natpf/natpf_ingresso.js';
import { superShotDaIndirizzo } from '../src/natpf/natpf_super_shot.js';
import { CAMPI, campiDaScegliere } from '../src/natpf/natpf_campi.js';

const G = EDIZIONI.generico, F = EDIZIONI['torino-2026'];
const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const ora = h => new Date(2026, 10, 29, h, 30);

test('B93 stile: premium solo nel generico e solo con ?menu=premium; Super Shot di oggi resta acceso come prima', () => {
  assert.equal(P.stileDaIndirizzo('?menu=premium', { ed: G }), 'premium');
  assert.equal(P.stileDaIndirizzo('?menu=PREMIUM&x=1', { ed: G }), 'premium');
  for (const s of ['', '?menu=nuovo', '?menu=vecchio', '?menu=premiumx', '?ora=sera']) assert.equal(P.stileDaIndirizzo(s, { ed: G }), 'base', s);
  assert.equal(P.stileDaIndirizzo('?menu=premium', { ed: F }), 'base', 'la fiera non lo vede mai');
  // installer di prova per Windows: VITE_SS_MENU=premium nella costruzione lo accende senza ?menu=; nelle prove non c'è
  assert.equal(P.STILE_BUILD, '');
  assert.equal(P.stileDaIndirizzo('', { ed: G, predefinito: 'premium' }), 'premium');
  assert.equal(P.stileDaIndirizzo('?menu=nuovo', { ed: G, predefinito: 'premium' }), 'base', 'un altro ?menu= vince sulla build');
  assert.equal(P.stileDaIndirizzo('', { ed: F, predefinito: 'premium' }), 'base', 'mai in fiera, neanche dalla build');
  // ?menu=premium accende Super Shot nel generico (come ?menu=nuovo, anche nelle prove automatiche), mai in fiera
  assert.equal(superShotDaIndirizzo('?menu=premium', { ed: G, auto: true }), true);
  assert.equal(superShotDaIndirizzo('?menu=premium', { ed: F }), false);
});

test('B93 luce dell\'ora: giorno dalle 7 alle 18 con la terra rossa, sera con il cemento; ?ora= la impone', () => {
  assert.equal(P.fasciaOraria(ora(6)), 'sera'); assert.equal(P.fasciaOraria(ora(7)), 'giorno');
  assert.equal(P.fasciaOraria(ora(12)), 'giorno'); assert.equal(P.fasciaOraria(ora(17)), 'giorno');
  assert.equal(P.fasciaOraria(ora(18)), 'sera'); assert.equal(P.fasciaOraria(ora(23)), 'sera');
  assert.equal(P.fasciaOraria(ora(12), '?ora=sera'), 'sera'); assert.equal(P.fasciaOraria(ora(22), '?ora=giorno'), 'giorno');
  assert.equal(P.fasciaOraria(ora(22), '?ora=mezzanotte'), 'sera', 'valore sconosciuto: vale l\'ora');
  assert.equal(P.fasciaOraria(null), 'giorno');
  assert.equal(P.campoDellaFascia('giorno'), 'terra'); assert.equal(P.campoDellaFascia('sera'), 'cemento');
  // i due campi esistono nel generico (B81): niente campi nuovi
  const lista = campiDaScegliere(G);
  for (const f of Object.keys(P.FASCE)){ assert.ok(lista.includes(P.campoDellaFascia(f)), f); assert.ok(CAMPI[P.campoDellaFascia(f)]); }
});

test('B93 campo dell\'ora: segue l\'ora finché chi gioca non ne sceglie uno', () => {
  const lista = campiDaScegliere(G);
  assert.equal(P.campoDaUsare({ fascia: 'giorno', salvato: null, marca: null, lista }), 'terra', 'mai scelto: l\'ora');
  assert.equal(P.campoDaUsare({ fascia: 'sera', salvato: 'terra', marca: '1', lista }), 'cemento', 'messo dall\'ora: segue l\'ora');
  assert.equal(P.campoDaUsare({ fascia: 'sera', salvato: 'erba', marca: null, lista }), null, 'scelto da chi gioca: resta');
  assert.equal(P.campoDaUsare({ fascia: 'giorno', salvato: null, lista: ['palazzetto'] }), null, 'campo che non c\'è (fiera): niente');
});

test('B93 voci del menu che si apre: le stesse azioni del menu di oggi, con icona, nome e riga sotto', () => {
  const src = read('../src/natpf/natpf_super_shot.js');
  assert.deepEqual(P.VOCI.map(v => v.id), ['split', 'friend', 'allenamento', 'minigiochi', 'classifiche', 'spogliatoio', 'opzioni']);
  for (const v of P.VOCI){
    assert.ok(P.ICONE[v.id]?.startsWith('<svg'), `icona ${v.id}`);
    assert.ok(v.nome && v.sotto, v.id);
    // l'attributo dell'azione è uno di quelli che il gestore dei clic di Super Shot conosce già
    const a = v.attr.match(/^(data-ss-[a-z]+)/)[1];
    assert.match(src, new RegExp(`on\\('\\[${a}`), `${a} gestito`);
  }
  assert.equal(P.VOCI.find(v => v.id === 'classifiche').nome, 'Classifiche', 'le classifiche restano (decisione dell\'utente)');
  for (const id of Object.keys(P.ANTEPRIME)) assert.ok(P.VOCI.some(v => v.id === id), `anteprima ${id} di una voce vera`);
});

test('B93 scena: i personaggi restano fermi tra le schermate premium, cambia solo la telecamera', () => {
  const pose = Object.values(P.POSE_PREMIUM).concat(Object.values(P.ANTEPRIME));
  for (const p of pose){
    assert.deepEqual(p.io, P.POSE_PREMIUM.menu.io); assert.deepEqual(p.lui, P.POSE_PREMIUM.menu.lui);
    assert.equal(p.ryIo, P.POSE_PREMIUM.menu.ryIo); assert.equal(p.ryLui, P.POSE_PREMIUM.menu.ryLui);
    assert.equal(p.camera.length, 3); assert.equal(p.guarda.length, 3); assert.ok(p.fov >= 25 && p.fov <= 45);
  }
  // tu a sinistra, l'avversario a destra, girati un poco l'uno verso l'altro (come la concept «7 · Minimal premium»)
  assert.ok(P.POSE_PREMIUM.menu.io[0] < 0 && P.POSE_PREMIUM.menu.lui[0] > 0);
  for (const s of ['menu', 'giocatore', 'spogliatoio']) assert.ok(P.POSE_PREMIUM[`${s}-v`], `${s} anche in verticale`);
});

test('B93 movimento: curva, interpolazione e posa della telecamera; spento con grafica Bassa o «riduci movimento»', () => {
  assert.equal(P.facilita(0), 0); assert.equal(P.facilita(1), 1); assert.equal(P.facilita(0.5), 0.5);
  assert.equal(P.facilita(-1), 0); assert.equal(P.facilita(2), 1); assert.ok(P.facilita(0.25) < 0.25 && P.facilita(0.75) > 0.75);
  const A = P.POSE_PREMIUM.menu, B = P.POSE_PREMIUM.pronti;
  assert.deepEqual(P.interpolaPosa(A, B, 0).camera, A.camera); assert.deepEqual(P.interpolaPosa(A, B, 1).camera, B.camera);
  const m = P.interpolaPosa(A, B, 0.5);
  assert.ok(Math.abs(m.camera[2] - (A.camera[2] + B.camera[2]) / 2) < 1e-9); assert.ok(Math.abs(m.fov - (A.fov + B.fov) / 2) < 1e-9);
  assert.deepEqual(m.io, B.io);
  const cam = new THREE.PerspectiveCamera(33, 16 / 9, 0.1, 500); cam.position.set(1, 2, 3);
  assert.deepEqual(P.posaDaCamera(cam, [0, 1, 0]), { camera: [1, 2, 3], guarda: [0, 1, 0], fov: 33 });
  assert.equal(P.posaDaCamera(null, [0, 0, 0]), null);
  assert.equal(P.movimentoConsentito({ livello: 'alto' }), true);
  assert.equal(P.movimentoConsentito({ livello: 'medio' }), true);
  assert.equal(P.movimentoConsentito({ livello: 'basso' }), false, 'disegno lento (anche senza scheda video): inquadrature di colpo');
  assert.equal(P.movimentoConsentito({ livello: 'alto', ridotto: true }), false);
  assert.equal(P.movimentoConsentito({ livello: 'basso', search: '?movimento=1' }), true, 'imposto per le prove e i video');
  assert.equal(P.movimentoConsentito({ livello: 'alto', search: '?movimento=0' }), false);
  assert.equal(P.movimentoConsentito({ livello: 'basso', search: '?movimento=lento' }), true);
  assert.equal(P.lentezza('?movimento=lento'), P.LENTO); assert.equal(P.lentezza('?movimento=1'), 1); assert.equal(P.lentezza(''), 1);
});

test('B93 pallina: si posa sul bordo in alto della voce e salta in un arco, con lo schiacciamento all\'arrivo', () => {
  const d = 20;
  const larga = P.posaPallina({ left: 100, top: 200, width: 300, height: 80 }, d);
  assert.equal(larga.x, 100 + 300 - d * 1.4); assert.ok(larga.y < 200);
  const stretta = P.posaPallina({ left: 40, top: 300, width: 50, height: 50 }, d);
  assert.equal(stretta.x, 65);
  assert.equal(P.posaPallina(null, d), null); assert.equal(P.posaPallina({ left: 0, top: 0, width: 10, height: 10 }, 0), null);
  const k = P.arcoSalto({ x: 0, y: 100 }, { x: 200, y: 100 }, d);
  assert.equal(k.length, 4); assert.deepEqual(k.map(f => f.offset), [0, 0.48, 0.86, 1]);
  assert.equal(k[1].x, 100); assert.ok(k[1].y < 100 - d * 0.9 + 1e-9, 'sale');
  assert.ok(k[2].sy < 1 && k[2].sx > 1, 'si schiaccia arrivando'); assert.deepEqual([k[3].x, k[3].y, k[3].sx, k[3].sy], [200, 100, 1, 1]);
  const lungo = P.arcoSalto({ x: 0, y: 500 }, { x: 0, y: 0 }, d);
  assert.ok(lungo[1].y >= 0 - d * 3.2 - 1e-9, 'arco con un tetto');
  assert.equal(P.arcoSalto(null, { x: 5, y: 6 }, d)[0].x, 5, 'prima posa: niente salto');
  assert.deepEqual(P.arcoSalto({ x: 0, y: 0 }, null, d), []);
});

test('B93 ingresso in campo: dall\'inquadratura del menu a quella del gioco, poi più niente', () => {
  const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 500);
  cam.position.set(0, 1.5, 11.9); cam.lookAt(0, 1, 6.2); cam.updateMatrixWorld();
  const ing = creaIngresso({ durata: 1000, facilita: P.facilita });
  assert.equal(ing.applica(cam, 0), false, 'senza partenza non fa niente');
  assert.equal(ing.parti(cam, 1000), true); assert.equal(ing.attivo, true);
  const gioco = () => { cam.position.set(0, 7.8, 22.8); cam.lookAt(0, 0.35, 1.8); cam.fov = 45; cam.updateProjectionMatrix(); };
  // a ogni fotogramma il motore rimette la telecamera del gioco, l'ingresso la sposta verso il menu quanto serve
  gioco(); assert.equal(ing.applica(cam, 1000), true);
  assert.ok(Math.abs(cam.position.z - 11.9) < 1e-6 && Math.abs(cam.fov - 30) < 1e-6, 'all\'inizio: il menu');
  gioco(); ing.applica(cam, 1500);
  assert.ok(cam.position.z > 11.9 && cam.position.z < 22.8 && Math.abs(cam.position.z - 17.35) < 1e-6, 'a metà strada');
  assert.ok(cam.fov > 30 && cam.fov < 45);
  gioco(); assert.equal(ing.applica(cam, 2000), false, 'finito');
  assert.equal(cam.position.z, 22.8); assert.equal(ing.attivo, false);
  gioco(); assert.equal(ing.applica(cam, 2100), false); assert.equal(cam.position.z, 22.8, 'poi il gioco come sempre');
  assert.equal(ing.parti(null, 0), false);
  ing.parti(cam, 0); ing.annulla(); assert.equal(ing.attivo, false);
  // il volo si conta dal primo fotogramma disegnato: un primo fotogramma lento (qui 1,7 s dopo l'uscita dal menu) non lo salta
  cam.position.set(0, 1.5, 11.9); cam.lookAt(0, 1, 6.2); cam.fov = 30; cam.updateProjectionMatrix();
  ing.parti(cam, 5000);
  gioco(); assert.equal(ing.applica(cam, 6700), true); assert.ok(Math.abs(cam.position.z - 11.9) < 1e-6, 'primo fotogramma: ancora il menu');
  gioco(); ing.applica(cam, 7200); assert.ok(Math.abs(cam.position.z - 17.35) < 1e-6, 'poi a metà strada');
  gioco(); assert.equal(ing.applica(cam, 7700), false);
});

test('B93 motore: due chiamate facoltative (natpfIngresso, che la fiera non mette mai)', () => {
  const eng = read('../src/game_engine.js');
  assert.match(eng, /want \|\| this\.natpfIngresso\?\.parti\?\.\(this\.camera, now\);/);
  // (B97.8: tra le due, la scena di fine partita dello Stadio, natpf_ss_fine3d.js)
  assert.match(eng, /this\.natpfIngresso\?\.applica\?\.\(this\.camera, now\);\n(?:\s*\/\/.*\n)?\s+this\.natpfFineScena\?\.applica\?\.\(this, now\);\n\s+this\.render\(\);\n\s+return "play";/);
  assert.equal((eng.match(/natpfFineScena\s*=/g) || []).length, 0, 'il motore non accende la scena di fine partita da solo');
  assert.equal((eng.match(/natpfIngresso\s*=/g) || []).length, 0, 'il motore non lo accende da solo');
  const ss = read('../src/natpf/natpf_super_shot.js');
  assert.match(ss, /if \(premium\)\{\n[\s\S]*?engine\.natpfIngresso = \{ parti: \(c, now\) => \{ el\.classList\.add\('ss-via'\); return moto\(\) \? ing\.parti\(c, now\) : false; \}/);
  assert.match(ss, /if \(premium\) engine\.natpfIngresso = null;/, 'chiudendo Super Shot si spegne');
  // la fascia «Si gioca» che copre il cambio di scena si salta solo nel premium con il movimento (lì entra la telecamera)
  const ui = read('../src/natpf/natpf_ui.js');
  assert.match(ui, /wipe\(text = 'Si gioca'\)\{\n(?:\s*\/\/.*\n)+\s+if \(this\.superShot\?\.premium && this\.superShot\.movimento\?\.\(\)\) return;/);
  assert.match(ss, /premium, fascia: \(\) => fascia, movimento: \(\) => moto\(\)/);
});

test('B93 Super Shot senza premium: niente struttura né comportamenti nuovi; il foglio premium vale solo sotto .ss-premium', () => {
  const ss = read('../src/natpf/natpf_super_shot.js');
  assert.match(ss, /const extraPremium = !premium \? '' :/);
  // (B97: terzo stile «stadio»; senza stile la classe resta 'ss' come prima)
  assert.match(ss, /el\.className = premium \? 'ss ss-premium' : stadio \? 'ss ss-stadio' : 'ss'/);
  // (B98.6: con lo stile «Stadio» la targa dell'avversario si vede anche in «Pronti»; senza premium né stadio resta 'giocatore')
  assert.match(ss, /const vistaLui = premium \? 'menu giocatore' : stadio \? 'giocatore pronti' : 'giocatore';/);
  // (B97.2: con lo stile «stadio» la posa di J, poi come prima; senza stile la posa di sempre)
  assert.match(ss, /const P = premium \? posaPremium\(s, vert\) : \(stadio && \(POSE_STADIO\[vert \? `\$\{s\}-v` : s\] \|\| POSE_STADIO\[s\]\)\) \|\| POSE\[vert \? `\$\{s\}-v` : s\] \|\| POSE\[s\] \|\| POSE\.menu;/);
  const css = read('../natpf-super-shot-premium.css').replace(/\/\*[\s\S]*?\*\//g, '');
  // ogni regola del foglio è sotto .ss-premium o riguarda solo gli elementi nuovi (ssp-*), che esistono solo nel premium
  const selettori = [...css.matchAll(/([^{}@]+)\{[^{}]*\}/g)].map(m => m[1].trim()).filter(s => s && !/^(from|to|\d+%)/.test(s) && !/^\d/.test(s));
  for (const s of selettori) for (const parte of s.split(/,(?![^(]*\))/)) assert.match(parte.trim(), /\.ss-premium|\.ssp-/, `regola fuori dal premium: ${parte.trim()}`);
  assert.match(read('../index.html'), /natpf-super-shot-premium\.css/);
});
