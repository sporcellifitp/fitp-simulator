// B86 · Regole del pacchetto «gioco» (natpf_edition.js: cpuImpatto, lancioVy; misure in docs/b86/cpu-servizio.md), approvate
// dall'utente il 26/11 perché i personaggi del generico sembrino naturali:
//   - nel generico la CPU colpisce la palla a 0,7 m davanti a sé (fiera 1,32) e il lancio del servizio sale a 2,8 m (5,4 m/s;
//     fiera 6,32 m/s, 3,39 m nel motore), con le finestre del servizio rispetto al colmo uguali a quelle della fiera;
//   - la fiera è identica a prima: stessa partita simulata, bit per bit (impronta misurata sul gioco di prima).
// Le prove girano in fiera (test/register.mjs); quelle del generico lo forzano e lo rimettono alla fine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import GENERICO from '../src/natpf/edizioni/generico.js';
import TORINO from '../src/natpf/edizioni/torino-2026.js';
import { impostaEdizione, impostaGioco, cpuImpatto, lancioVy, lancioScarto, GIOCO_FIERA, pallaServizio } from '../src/natpf/natpf_edition.js';
import { legendStep, legendState } from '../src/natpf/natpf_legend.js';
import { createHeadlessEngine } from '../scripts/audit/headless-engine.mjs';

const CARTELLA = fileURLToPath(new URL('..', import.meta.url));
const conEdizione = (t, id) => { impostaEdizione(id); t.after(() => { impostaEdizione(null); impostaGioco(null); }); };
// impronta della partita fissa (scripts/audit/b86-cpu-servizio.mjs --impronta), in un processo a sé
const impronta = (...args) => JSON.parse(execFileSync(process.execPath, ['--import', './test/register.mjs', 'scripts/audit/b86-cpu-servizio.mjs', '--impronta', ...args],
  { cwd: CARTELLA, encoding: 'utf8', env: { ...process.env, NATPF_EDIZIONE: 'torino-2026' } }).split('\n').filter(r => r.startsWith('{')).at(-1));
// Impronta della stessa partita misurata sul gioco di prima del B86 (copia del 26/11, fiera): se cambia, la fiera non gioca
// più come prima
const IMPRONTA_FIERA = 'afbcac23abc18ad4';

test('B86 gioco: valori dei pacchetti (generico 0,7 m e 5,4 m/s; fiera 1,32 m e 6,32 m/s come sempre)', t => {
  conEdizione(t, 'torino-2026');
  // (B98: lancioSopra, il colpo in discesa, solo nel generico; la fiera 0 come se non ci fosse; salitaRete sotto)
  // (B98: salitaRete, «Sempre in fondo», solo nel generico: 0; la fiera 1, la salita a rete del B31)
  // (audit per il lancio: rientroGiusto, il rientro dopo il colpo senza lo scatto, e finePuntoMorbido, la pausa tra i punti
  // senza statue e senza salti, solo nel generico: 1; la fiera 0)
  // (audit per il lancio, 05/12: compagniInerzia e lentaInerzia, l'inerzia dei compagni del doppio e di «Lenta», e cpuPianta,
  // la CPU piantata prima del colpo, solo nel generico)
  // (audit per il lancio, 05/12: doppioSpazio, i compagni del doppio che non si attraversano, solo nel generico)
  // (campoLimiti: chi corre frena prima dei limiti del campo, solo nel generico)
  // (pausaRincorsa: nella pausa chi è lontano dal posto del servizio ci arriva, solo nel generico)
  // (corsaIndietro: chi gioca corre più piano all'indietro (R3 ridotto), solo nel generico)
  // (audit per il lancio, rilievo 6: profonditaLenta, la palla della CPU più corta a «Lenta», solo nel generico: −1,6; la fiera 0)
  assert.deepEqual({ ...GENERICO.gioco }, { cpuImpatto: 0.7, lancioVy: 5.4, lancioSopra: 0.5, salitaRete: 0, rientroGiusto: 1, finePuntoMorbido: 1, compagniInerzia: 1, lentaInerzia: 1, cpuPianta: 1, doppioSpazio: 1, campoLimiti: 1, pausaRincorsa: 1, corsaIndietro: 1, profonditaLenta: -0.8 });
  assert.deepEqual({ ...TORINO.gioco }, { cpuImpatto: 1.32, lancioVy: 6.32, lancioSopra: 0, salitaRete: 1, rientroGiusto: 0, finePuntoMorbido: 0, compagniInerzia: 0, lentaInerzia: 0, cpuPianta: 0, doppioSpazio: 0, campoLimiti: 0, pausaRincorsa: 0, corsaIndietro: 0, profonditaLenta: 0 });
  assert.deepEqual({ ...GIOCO_FIERA }, { ...TORINO.gioco });
  assert.equal(cpuImpatto(), 1.32); assert.equal(lancioVy(), 6.32);
  assert.ok(Object.is(lancioScarto(), 0), 'nella fiera le soglie del lancio restano i numeri di sempre');
  impostaEdizione('generico');
  assert.equal(cpuImpatto(), 0.7); assert.equal(lancioVy(), 5.4);
  assert.ok(Math.abs(lancioScarto() - (6.32**2 - 5.4**2)/(2*9.15)) < 1e-12 && Math.abs(lancioScarto() - 0.589) < 1e-3, String(lancioScarto()));
  // un pacchetto che non dice niente gioca come la fiera
  assert.equal(cpuImpatto({ id: 'x' }), 1.32); assert.equal(lancioVy({}), 6.32);
  // valori forzati (banchi): uno alla volta, poi di nuovo quelli del pacchetto
  impostaGioco({ cpuImpatto: 1 }); assert.equal(cpuImpatto(), 1); assert.equal(lancioVy(), 5.4);
  impostaGioco(null); assert.equal(cpuImpatto(), 0.7);
});

test('B86 fiera identica: la partita fissa ha l\'impronta del gioco di prima; il generico con i valori della fiera è la stessa partita', () => {
  // (B94: la carica del lancio con la palla nella mano è la terza regola del generico: carica=0 la spegne)
  // (audit per il lancio, dati della fiera: «Perfetto» più largo in anticipo a casa e anticipo di ogni giocatore, tempo:
  // perfettoAnticipo=0 e anticipoAdattivo=0 li spengono)
  const fiera = impronta(), forzato = impronta('--edizione=generico', '--gioco=cpuImpatto=1.32,lancioVy=6.32,carica=0,lancioSopra=0,salitaRete=1,rientroGiusto=0,finePuntoMorbido=0,compagniInerzia=0,lentaInerzia=0,cpuPianta=0,doppioSpazio=0,campoLimiti=0,pausaRincorsa=0,corsaIndietro=0,perfettoAnticipo=0,anticipoAdattivo=0,profonditaLenta=0,pressioneSuPerfetto=1,spanPressCaldo=-1,caldoSulTempo=0,superRelativo=0,assi=0,ricordaSuMisura=0,suMisuraFinoALeggenda=0');
  assert.equal(fiera.edizione, 'torino-2026');
  assert.equal(fiera.hash, IMPRONTA_FIERA, JSON.stringify(fiera));
  assert.equal(forzato.edizione, 'generico');
  assert.equal(forzato.hash, IMPRONTA_FIERA, 'le regole del pacchetto (CPU, lancio, carica del lancio, salita a rete, rientro dopo il colpo, pausa tra i punti, inerzia dei compagni e di «Lenta», CPU piantata prima del colpo, compagni del doppio che non si attraversano, frenata prima dei limiti del campo, passo svelto nella pausa per chi è lontano dal posto, corsa più piano verso il fondo, «Perfetto» in anticipo, anticipo di chi gioca, palla corta a «Lenta», scambi lunghi, colpo super relativo, assi al servizio, «Su misura» a casa) sono le sole differenze di gioco tra generico e fiera');
  // la CPU della fiera colpisce sempre entro 1,32 m, quasi sempre vicino al limite
  assert.ok(fiera.dzMax < 1.32 && fiera.dzMediana > 1.15, JSON.stringify(fiera));
  assert.ok(fiera.battutaMediana > 3.3, `battuta nella fiera a ${fiera.battutaMediana} m`);
});

test('B86 generico: in uno scambio simulato la CPU colpisce la palla a 0,6–0,7 m (mediana), mai più lontana di 0,7 m davanti a sé', () => {
  const g = impronta('--edizione=generico');
  assert.equal(g.edizione, 'generico');
  assert.notEqual(g.hash, IMPRONTA_FIERA);
  assert.ok(g.davantiMax < 0.7, `massimo davanti ${g.davantiMax}`);
  // la palla già passata accanto alla CPU quando la legge (presa dietro di lei, subito, come nella fiera: 2–5% dei colpi
  // nei banchi, docs/b86/cpu-servizio.md) resta rara
  assert.ok(g.dietro <= 0.1*g.colpiCpu, `dietro ${g.dietro} su ${g.colpiCpu}`);
  assert.ok(g.dzMediana >= 0.55 && g.dzMediana <= 0.8, `mediana ${g.dzMediana}`);
  // B98 (colpo in discesa): la CPU batte appena dopo che la palla, salita a 3,3 m, ricade al punto del colpo (2,8 m);
  // chi gioca batte come prima rispetto al punto del colpo (di solito 0,1–0,2 s prima), quindi un po' più in alto
  assert.ok(g.battutaCpu > 2.8 && g.battutaCpu < 2.95, `battuta della CPU a ${g.battutaCpu} m`);
  assert.ok(g.battutaGioca > 2.8 && g.battutaGioca < 3.3, `battuta di chi gioca a ${g.battutaGioca} m`);
});

// lancio del servizio nel motore senza disegno: colmo, istante del colmo, lancio a vuoto, battuta della CPU
function lancio(server = 'player'){
  const e = createHeadlessEngine({ difficulty: 'pro' });
  e.startNewMatch({ showStartBanner: false });
  e.score.server = server;
  e._natpfStandStill?.(true);
  e._startServeToss(server === 'player' ? e.player : e.opponent);
  const DT = 1/120, r = { colmo: 0, tColmo: 0, vy0: e.ball.vel.y, aVuoto: null, battuta: null };
  for (let t = 0; t < 3 && e.phase === 'SERVE_TOSS'; t += DT){
    const y = e.ball.pos.y, tau = pallaServizio(e.ball).vy/9.15;   // (B98: s al punto del colpo; nella fiera al colmo)
    e.step(DT);
    if (e.phase === 'SERVE_TOSS' && e.ball.pos.y > r.colmo){ r.colmo = e.ball.pos.y; r.tColmo = t + DT; }
    if (e.phase === 'SERVE_STANCE') r.aVuoto = { y, tau, t };
    if (e.phase === 'RALLY') r.battuta = { y, tau };
  }
  return r;
}

test('B86 lancio: colpo a 2,8 m nel generico (3,39 m nella fiera), finestre uguali rispetto al colpo; B98: la palla sale a 3,3 m e si colpisce in discesa', t => {
  conEdizione(t, 'torino-2026');
  const fiera = lancio(), fieraCpu = lancio('opponent');
  // (le regole del B86, senza la carica del lancio del B94: natpf-b94-lancio.test.mjs)
  impostaEdizione('generico'); impostaGioco({ carica: 0 });
  const gen = lancio(), genCpu = lancio('opponent');
  // B98: nel generico la palla parte più veloce (fino a 0,5 m sopra il punto del colpo, lancioVyVero) e il colmo è a 3,3 m
  assert.equal(fiera.vy0, 6.32); assert.ok(Math.abs(gen.vy0 - Math.sqrt(5.4**2 + 2*9.15*0.5)) < 1e-9, String(gen.vy0));
  assert.ok(Math.abs(fiera.colmo - 3.39) < 0.03, `fiera ${fiera.colmo}`);
  assert.ok(Math.abs(gen.colmo - 3.3) < 0.04, `generico ${gen.colmo}`);
  assert.ok(Math.abs(fiera.tColmo - 0.69) < 0.02 && Math.abs(gen.tColmo - 0.68) < 0.02, `${fiera.tColmo} ${gen.tColmo}`);
  // lancio senza battuta: nella fiera a 0,95 m; nel generico la palla vera arriva a 0,4 m quando quella di riferimento è
  // ancora sopra: si torna al servizio lì, circa 0,46 s dopo il punto del colpo (la finestra della battuta in ritardo, 0,3 s
  // per il gesto debole e «Colpisci!» fino a 0,32 s, ci sta)
  assert.ok(fiera.aVuoto && gen.aVuoto, 'lancio a vuoto');
  assert.ok(fiera.aVuoto.y > 0.9 && gen.aVuoto.y <= 0.45 && gen.aVuoto.y > 0.3, `${fiera.aVuoto.y} ${gen.aVuoto.y}`);
  assert.ok(gen.aVuoto.tau < -0.4 && gen.aVuoto.tau > -0.52, `τ ${gen.aVuoto.tau}`);
  // la CPU batte allo stesso istante rispetto al punto del colpo: nella fiera al colmo (3,39 m), nel generico quando la palla
  // ricade a circa 2,8 m
  assert.ok(fieraCpu.battuta && genCpu.battuta, 'battuta della CPU');
  assert.ok(Math.abs(fieraCpu.battuta.tau - genCpu.battuta.tau) < 0.01 && genCpu.battuta.tau >= 0 && genCpu.battuta.tau < 0.04, `${fieraCpu.battuta.tau} ${genCpu.battuta.tau}`);
  assert.ok(Math.abs(genCpu.battuta.y - 2.85) < 0.06 && Math.abs(fieraCpu.battuta.y - 3.39) < 0.04, `${fieraCpu.battuta.y} ${genCpu.battuta.y}`);
});

// servizio dal telefono «con la forma» (come scripts/audit/servizio.mjs) battuto a tau secondi dal colmo (+ prima)
function servizio(tau, power = .5){
  const e = createHeadlessEngine({ difficulty: 'pro' });
  e.startNewMatch({ showStartBanner: false });
  e.score.server = 'player';
  e._handleUserTossInput({});
  const swing = { source: 'audit', side: 'overhead', shotType: 'topspin', speed: .8 + power*.85, dirX: 0,
    natpf: { aim: 'swing', shot: 'topspin', intent: { shot: 'topspin', power, depth: power, rise: -.08, plane: .5, face: 0 }, power, latency: 0, hand: 'right' } };
  for (let t = 0; t < 3 && e.phase === 'SERVE_TOSS'; t += 1/120){
    if (e.phaseTimer >= .16 && pallaServizio(e.ball).vy/9.15 <= tau){ e._handleUserSwingInput(swing); break; }   // (B98: rispetto al punto del colpo)
    e.step(1/120);
  }
  return e.phase === 'RALLY' ? { ...e.natpfLastServe, y: e.ball.pos.y } : null;
}

test('B86 servizio dal telefono: allo stesso istante rispetto al colmo stesso voto, stessa scelta e stessa palla (km/h entro il 3%)', t => {
  conEdizione(t, 'torino-2026');
  const TAU = [.4, .15, 0, -.15, -.3, -.5];
  const fiera = TAU.map(x => servizio(x));
  impostaEdizione('generico'); impostaGioco({ carica: 0, assi: 0 });   // (B86, senza la carica del B94 e senza il servizio in ritardo più lento e centrale dell'audit per il lancio, rilievo 8)
  const gen = TAU.map(x => servizio(x));
  // (B98: 0,5 s dopo il punto del colpo la palla vera del generico è già ricaduta: lancio a vuoto, niente servizio)
  assert.equal(gen[TAU.indexOf(-.5)], null, 'generico, τ −0,5: la palla è già a terra');
  TAU.forEach((x, i) => {
    if (x === -.5) return;
    const a = fiera[i], b = gen[i];
    assert.ok(a && b, `τ ${x}: servizio battuto (${!!a}, ${!!b})`);
    assert.equal(b.grade, a.grade, `τ ${x}`);
    assert.ok(Math.abs(b.q - a.q) < 0.02, `τ ${x}: q ${a.q} ${b.q}`);
    assert.ok(Math.abs(b.x - a.x) < 0.05 && Math.abs(b.depth - a.depth) < 0.05, `τ ${x}: rimbalzo ${a.x},${a.depth} ${b.x},${b.depth}`);
    assert.ok(Math.abs(b.kmh/a.kmh - 1) < 0.03, `τ ${x}: ${a.kmh} km/h contro ${b.kmh}`);
  });
  // la battuta del generico parte 0,59 m più in basso
  assert.ok(Math.abs((fiera[2].y - gen[2].y) - 0.59) < 0.05, `${fiera[2].y} ${gen[2].y}`);
});

test('B86 Leggenda: l\'affondo (gioco) resta riferito alla distanza della fiera, dove anche il generico decide la portata', t => {
  conEdizione(t, 'torino-2026');
  // palla a dz m davanti alla CPU, 2 m di lato, a 20 m/s: affondo solo se non ha ancora passato 1,32 m (decisione della fiera)
  const affondo = dz => {
    const cpu = { pos: new THREE.Vector3(0, 0, -10), vel: new THREE.Vector3(), targetPos: new THREE.Vector3(0, 0, -10), maxSpeed: 6, stridePhase: 0 };
    const e = { matchConfig: { difficulty: 'leggenda' }, isMultiplayer: false, elapsedTime: 5, opponent: cpu, score: {},
      ball: { inPlay: true, lastHitter: 'player', pos: new THREE.Vector3(2, 1, -10 + dz), vel: new THREE.Vector3(0, 0, -20), bounceCountOnCurrentSide: 1 } };
    legendStep(e, cpu, 1/120);
    return legendState(e).lunging;
  };
  const fiera = [affondo(1.5), affondo(1.0)];
  impostaEdizione('generico');
  assert.deepEqual([affondo(1.5), affondo(1.0)], fiera);
  assert.deepEqual(fiera, [true, false]);
});
