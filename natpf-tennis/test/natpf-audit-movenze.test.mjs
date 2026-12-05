// Audit per il lancio (05/12/2026) · movenze di Super Shot, rilievi che restavano (docs/audit-lancio/rilievi/movenze.md).
// Ogni prova gioca una partita vera senza browser (test/movenze-contatto.mjs) o prova una funzione da sola. È tutto disegno:
// la partita (impronta della traiettoria) resta quella di prima e la Fiera non passa da qui.
import test from 'node:test';
import assert from 'node:assert/strict';
import { misuraGinocchia } from './movenze-contatto.mjs';
import { cattura, misuraColpi, misuraServizi, mediana, massimo } from './movenze-contatto.mjs';
import { impostaContattoVisivo, pallaDisegnata, PALLA_VISTA, quotaVista, SERVIZIO_VISTO, servizioVisto, quotaLancioVista, saltoVoluto, portata } from '../src/natpf/natpf_contatto_visivo.js';
import { impostaEdizione, pallaServizio } from '../src/natpf/natpf_edition.js';

const PUNTI = 8;
// impronta della traiettoria del generico (8 punti, seme 86, casual/medio) presa prima di questi lavori: solo disegno, non cambia
// (05/12, unione con le correzioni del movimento: la partita del generico cambia di proposito con gioco.cpuPianta e
// compagni; prima 5ca72060edc7e56c. 6d06750a235bcb79 è l'impronta con il solo movimento, senza queste movenze: le movenze
// restano solo disegno)
const TRAIETTORIA = '6d06750a235bcb79';
let tre = null, codice = null;
const partita3d = () => tre || (tre = (() => { const C = cattura({ personaggi: '3d', punti: PUNTI }); return { C, M: misuraColpi(C), S: misuraServizi(C) }; })());
const partitaCodice = () => codice || (codice = (() => { const C = cattura({ personaggi: 'codice', punti: PUNTI }); return { C, M: misuraColpi(C), S: misuraServizi(C) }; })());
const med = (g, k) => mediana(g.map(m => m[k])), mx = (g, k) => massimo(g.map(m => m[k]));

// ---------------------------------------------------------------------------------------------------------------
// §3 · la palla non salta in su quando la colpisce la CPU (fisica com'era: quota del colpo 0,82 m; si cambia il disegno)
test('§3 palla disegnata: parte dalle corde e raggiunge la palla del motore in PALLA_VISTA.rientro s di fisica', () => {
  impostaContattoVisivo(true);
  try {
    const p = { x: 1, y: 0.9, z: -10 }, L = { at: 5, p: { x: 1, y: 0.82, z: -10 }, pv: { x: 1, y: 0.4, z: -10 }, tf: 2 };
    const e = (tf, phase = 'RALLY') => ({ phase, natpfLancio: L, natpfPrePasso: { tf } });
    // nell'istante del colpo: 0,42 m più in basso (dove le corde la incontrano), poi sempre meno, poi la palla del motore
    assert.ok(Math.abs(pallaDisegnata(e(2), p).y - (0.9 - 0.42)) < 1e-9);
    const a = pallaDisegnata(e(2 + PALLA_VISTA.rientro/2), p).y;
    assert.ok(a > 0.9 - 0.42 && a < 0.9, `a metà: ${a}`);
    assert.equal(pallaDisegnata(e(2 + PALLA_VISTA.rientro), p), p);
    // fuori dallo scambio (punto finito, moviola) la palla del motore
    assert.equal(pallaDisegnata(e(2, 'POINT_OVER'), p), p);
  } finally { impostaContattoVisivo(null); }
  // fiera (contatto visivo spento): sempre la palla del motore, lo stesso oggetto
  impostaContattoVisivo(false);
  try { const p = { x: 0, y: 1, z: 0 }; assert.equal(pallaDisegnata({ phase: 'RALLY', natpfLancio: { at: 1, p: { y: 0.82 }, pv: { y: 0.3 }, tf: 0 }, natpfPrePasso: { tf: 0 } }, p), p); }
  finally { impostaContattoVisivo(null); }
});

// palla presa nel rimbalzo (dal 05/12 la CPU del generico lo fa: a 0,12 m, appena rimbalzata): la palla disegnata sale verso
// le corde al più di PALLA_VISTA.alza, non fino a min (saliva di 0,18–0,27 m in un fotogramma); sopra min e sopra il motore come prima
test('§3 palla disegnata: quota nell\'istante del colpo (quotaVista)', () => {
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  assert.ok(near(quotaVista(0.5, 0.82), 0.5), 'palla tra min e il motore: dov\'è');
  assert.ok(near(quotaVista(0.26, 0.82), PALLA_VISTA.min), 'appena sotto min: a min (meno di alza)');
  assert.ok(near(quotaVista(0.116, 0.82), 0.116 + PALLA_VISTA.alza), 'nel rimbalzo: al più alza più su');
  assert.ok(near(quotaVista(0.03, 0.82), 0.03 + PALLA_VISTA.alza));
  assert.ok(PALLA_VISTA.alza < 0.067, 'meno del diametro della palla');
  assert.ok(near(quotaVista(2.6, 1.68), PALLA_VISTA.max) && near(quotaVista(1.9, 1.68), 1.9), 'sopra il motore: al più max');
  assert.equal(quotaVista(NaN, 0.82), 0.82);
});

test('§3 partita vera, personaggi 3D e del codice: nel colpo la palla disegnata non salta e poi non scatta; la partita è la stessa', () => {
  for (const [nome, P] of [['3D', partita3d()], ['codice', partitaCodice()]]){
    assert.equal(P.C.traiettoria, TRAIETTORIA, `${nome}: è solo disegno, la partita non cambia`);
    for (const chi of ['cpu', 'giocatore']){
      const g = P.M.filter(m => m.chi === chi);
      assert.ok(g.length >= 10, `${nome} ${chi}: abbastanza colpi (${g.length})`);
      // salto della palla nell'istante del colpo (prima: CPU mediana 0,17–0,29 m, al più 0,47 m; chi gioca al più 0,28 m. Con
      // il movimento, 05/12: la CPU che prende la palla nel rimbalzo, 0,18 m prima di quotaVista e oggi 0,06 m)
      assert.ok(med(g, 'saltoPalla') <= 0.03 && mx(g, 'saltoPalla') <= 0.1, `${nome} ${chi}: salto della palla ${med(g, 'saltoPalla').toFixed(2)} m (mediana), ${mx(g, 'saltoPalla').toFixed(2)} m al più`);
      // dopo il colpo la palla disegnata raggiunge quella del motore poco per volta (oggi al più 0,08 m in un fotogramma oltre il motore)
      assert.ok(mx(g, 'scattoPalla') <= 0.12, `${nome} ${chi}: al più ${mx(g, 'scattoPalla').toFixed(2)} m in un fotogramma oltre la palla del motore`);
    }
    // e le corde sono sulla palla disegnata (colpi della CPU, senza cambio di lato: mediana oggi 0,01–0,14 m)
    for (const tipo of ['forehand', 'backhand']){
      const g = P.M.filter(m => m.chi === 'cpu' && m.tipo === tipo && !m.cambioLato);
      assert.ok(med(g, 'errore') < 0.18, `${nome} CPU ${tipo}: corde a ${med(g, 'errore').toFixed(2)} m dalla palla disegnata (mediana)`);
    }
  }
});

// ---------------------------------------------------------------------------------------------------------------
// §2 · servizio: la palla si colpisce dove le corde ci arrivano, e il braccio non scatta (fisica e tempi com'erano)
test('§2 lancio disegnato: stessa curva più bassa, colmo a portata + SERVIZIO_VISTO.colmo; salto che arriva alla palla; fiera com\'era', () => {
  impostaEdizione('generico'); impostaContattoVisivo(true);
  try {
    // la CPU batte: lancio dal rilascio (1,6 m) a 5,4 m/s più lancioSopra, come nel generico; 0,1 s dopo la partenza
    const cpu = { pos: { x: 0, y: 0, z: -11.7 }, root: { scale: { x: 0.91, y: 0.91, z: 0.91 } }, natpfMascot3dOn: true };
    const t = 0.1, v0 = 6.2, ball = { pos: { x: 0.3, y: 1.6 + v0*t - 0.5*9.15*t*t, z: -11.4 }, vel: { x: 0, y: v0 - 9.15*t, z: 0 } };
    const e = { phase: 'SERVE_TOSS', phaseTimer: t, ball, score: { server: 'opponent' }, opponent: cpu, player: { pos: { x: 0, y: 0, z: 11.7 } } };
    const S = servizioVisto(e), colmo = 1.6 + v0*v0/(2*9.15);
    assert.ok(S.ok && S.chi === cpu && Math.abs(S.y0 - 1.6) < 1e-6, JSON.stringify(S));
    assert.ok(S.s > SERVIZIO_VISTO.sMin && S.s < 1, `scala del lancio ${S.s}`);
    assert.ok(Math.abs(quotaLancioVista(S, colmo) - (portata(cpu) + SERVIZIO_VISTO.colmo)) < 1e-6, 'colmo disegnato a portata + colmo');
    assert.equal(quotaLancioVista(S, 1.5), 1.5, 'sotto il rilascio la palla è quella del motore');
    // la palla disegnata nel lancio: x e z del motore, quota del lancio disegnato; lo stato è uno per lancio
    const d = pallaDisegnata(e, ball.pos);
    assert.ok(d !== ball.pos && d.x === ball.pos.x && d.z === ball.pos.z && Math.abs(d.y - quotaLancioVista(S, ball.pos.y)) < 1e-9);
    assert.equal(servizioVisto(e), S);
    // salto: tra saltoMin e saltoMax, quanto manca alla palla disegnata nell'istante del colpo della CPU
    const v = saltoVoluto(e, cpu, S);
    assert.ok(v.A >= SERVIZIO_VISTO.saltoMin && v.A <= SERVIZIO_VISTO.saltoMax && v.h === v.A && v.tr > 0, JSON.stringify(v));
    assert.ok(Math.abs(v.A - Math.max(SERVIZIO_VISTO.saltoMin, Math.min(SERVIZIO_VISTO.saltoMax, v.y - portata(cpu)))) < 1e-9);
    // chi batte in ritardo non resta in aria: passato l'istante atteso ricade
    const tardi = 1.1, b2 = { pos: { x: 0.3, y: 1.6 + v0*tardi - 0.5*9.15*tardi*tardi, z: -11.4 }, vel: { x: 0, y: v0 - 9.15*tardi, z: 0 } };
    const e2 = { ...e, ball: b2, phaseTimer: tardi };
    assert.ok(pallaServizio(b2).vy < 0);
    const v2 = saltoVoluto(e2, cpu, S);
    assert.ok(v2.tr < 0 && v2.h < v2.A, `in ritardo: ${v2.h.toFixed(2)} m su ${v2.A.toFixed(2)}`);
    // fuori dal lancio lo stato si chiude; nello scambio la palla non cambia se non c'è un colpo
    e.phase = 'RALLY'; assert.equal(servizioVisto(e).dentro, false);
  } finally { impostaContattoVisivo(null); impostaEdizione(null); }
  // fiera (contatto visivo spento): la palla del motore, lo stesso oggetto
  impostaContattoVisivo(false);
  try { const p = { x: 0, y: 2.5, z: -11 }; assert.equal(pallaDisegnata({ phase: 'SERVE_TOSS', phaseTimer: 0.3, ball: { pos: p, vel: { x: 0, y: 1, z: 0 } }, score: { server: 'opponent' }, opponent: {} }, p), p); }
  finally { impostaContattoVisivo(null); }
});

test('§2 partita vera, personaggi 3D e del codice: le corde arrivano alla palla del servizio, la racchetta e il gomito non scattano', () => {
  for (const [nome, P] of [['3D', partita3d()], ['codice', partitaCodice()]]){
    const cpu = P.S.filter(m => m.chi === 'cpu'), gio = P.S.filter(m => m.chi === 'giocatore');
    assert.ok(cpu.length >= 2 && gio.length >= 3, `${nome}: servizi ${cpu.length} + ${gio.length}`);
    // CPU (batte a un istante noto): corde sulla palla disegnata (prima 0,15 m 3D e 0,56 m codice; oggi 0,00–0,06 m)
    assert.ok(mx(cpu, 'errore') <= 0.12, `${nome} CPU: corde a ${mx(cpu, 'errore').toFixed(2)} m dalla palla`);
    // la palla disegnata è dove le corde ci arrivano, in altezza (prima 0,16–0,52 m sotto per la CPU, 0,79–1,0 m per chi gioca)
    for (const m of P.S) m.sotto = m.quotaV - m.centro;
    assert.ok(mx(cpu, 'sotto') <= 0.1, `${nome} CPU: corde ${mx(cpu, 'sotto').toFixed(2)} m sotto la palla`);
    assert.ok(med(gio, 'sotto') <= 0.35, `${nome} chi gioca: corde ${med(gio, 'sotto').toFixed(2)} m sotto la palla (mediana)`);
    // chi batte è in aria nel colpo, con un salto tra saltoMin e saltoMax (prima chi gioca batteva spesso a terra: 0,14 m)
    for (const m of P.S) assert.ok(m.salto >= SERVIZIO_VISTO.saltoMin - 0.03 && m.salto <= SERVIZIO_VISTO.saltoMax + 1e-6, `${nome} ${m.chi}: salto ${m.salto.toFixed(2)} m`);
  }
  // scatti della racchetta attorno al colpo (differenza seconda; prima 3D: CPU 0,92, chi gioca fino a 2,15; codice: chi gioca 1,35)
  const P3 = partita3d(), Pc = partitaCodice();
  assert.ok(mx(P3.S, 'acc') <= 0.75, `3D: accelerazione della racchetta ${mx(P3.S, 'acc').toFixed(2)}`);
  assert.ok(mx(Pc.S, 'acc') <= 1.0, `codice: accelerazione della racchetta ${mx(Pc.S, 'acc').toFixed(2)}`);
  // gomito (3D): prima da 123° a 180° e indietro in tre fotogrammi, 84° in un fotogramma; oggi al più 47°
  assert.ok(mx(P3.S, 'gomito') <= 55, `3D: il gomito cambia al più di ${mx(P3.S, 'gomito').toFixed(0)}° in un fotogramma`);
  // chi gioca, personaggi del codice: corde più vicine alla palla (prima 1,04 m in mediana; oggi 0,46). Chi gioca con i 3D
  // resta a 0,7 m: il gesto arriva senza preavviso e la racchetta raggiunge la palla 2–3 fotogrammi dopo (non verificato oltre)
  assert.ok(med(Pc.S.filter(m => m.chi === 'giocatore'), 'errore') <= 0.6);
});

// ---------------------------------------------------------------------------------------------------------------
// §6 · ginocchia: il ginocchio non si piega contro il piede (solo il ginocchio delle movenze, poseMovenzeBody; la posa della
// scheda e la fiera non passano da lì)
test('§6 partita vera, personaggi 3D: nessun fotogramma con il ginocchio piegato contro la punta del piede', () => {
  const G = misuraGinocchia(partita3d().C);
  for (const [k, nome] of [[0, 'chi gioca'], [1, 'CPU']]){
    assert.ok(G[k].n > 1000, `${nome}: fotogrammi con le movenze ${G[k].n}`);
    // prima: preparazione del rovescio 27–31%, attesa del servizio 46–61%, accompagnamento del servizio di chi gioca 100%
    const peggio = Object.entries(G[k].fasi).map(([f, [n, i]]) => `${f} ${i}/${n}`).filter(x => !x.includes(' 0/')).join(', ');
    assert.ok(G[k].indietro <= 0.002*G[k].n, `${nome}: ginocchio contro il piede in ${G[k].indietro} fotogrammi su ${G[k].n} (${peggio})`);
  }
});

// ---------------------------------------------------------------------------------------------------------------
// §5 (quello che restava) · cambio di lato negli ultimi fotogrammi: la racchetta torna dall'altra parte senza girare di colpo
// (natpf_movenze, molla della racchetta: la differenza resta come rotazione e si chiude a MOV.giroVel rad/s)
test('§5 partita vera, cambio di lato negli ultimi 12 fotogrammi: la racchetta non scatta e arriva alla palla come prima', () => {
  for (const [nome, P, accMax] of [['3D', partita3d(), 1.1], ['codice', partitaCodice(), 1.25]]){
    assert.equal(P.C.traiettoria, TRAIETTORIA, `${nome}: è solo disegno, la partita non cambia`);
    const g = P.M.filter(m => m.cambioLato);
    assert.ok(g.length >= 5, `${nome}: colpi con il cambio di lato tardi ${g.length}`);
    // scatto delle corde da 14 fotogrammi prima del colpo a 2 dopo (prima: 3D al più 1,47, codice 1,85; poi 0,87 e 1,04. Sulla
    // partita del movimento, 05/12: con giroSalto 1,3 erano 1,20 e 1,28, con 1,0 sono 0,85 e 1,22)
    assert.ok(mx(g, 'acc') <= accMax, `${nome}: accelerazione delle corde ${mx(g, 'acc').toFixed(2)} al più`);
    // e le corde arrivano alla palla come prima (mediana prima 0,10 m 3D e 0,04 m codice, poi 0,09 e 0,04; dal 05/12 0,08 e 0,01)
    assert.ok(med(g, 'errore') <= 0.15, `${nome}: corde a ${med(g, 'errore').toFixed(2)} m dalla palla (mediana)`);
  }
  // 3D: il pugno girava fino a 124° in un fotogramma; poi al più 68°; sulla partita del movimento 98° con giroSalto 1,3, 86° con 1,0
  const g = partita3d().M.filter(m => m.cambioLato);
  assert.ok(mx(g, 'giroPugno') <= 90, `3D: il pugno gira al più di ${mx(g, 'giroPugno').toFixed(0)}° in un fotogramma`);
});
