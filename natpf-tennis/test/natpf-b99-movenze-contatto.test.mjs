// Audit per il lancio · movenze: la racchetta ARRIVA sulla palla, non ci salta sopra (docs/audit-lancio/rilievi/movenze.md §1 e §5).
// Prima, in Super Shot, la racchetta arrivava vicino alla palla, si fermava ad aspettare lo swing del motore e nel fotogramma
// del colpo saltava sulla palla (0,4–0,75 m in un fotogramma), con il manico che girava nel pugno e il gomito che scattava.
// Qui si gioca una partita vera senza browser e si misura quello che si vede intorno a ogni colpo. I limiti sono larghi
// rispetto ai valori di oggi (scritti accanto) e stretti rispetto a quelli di prima: se un giorno saltano, è tornato il salto.
// La Fiera non ha le movenze: lì il disegno deve restare identico (impronta).
import test from 'node:test';
import assert from 'node:assert/strict';
import { cattura, misuraColpi, mediana, massimo } from './movenze-contatto.mjs';
import { movenzeAttive, previsione, colpoAtteso, MOV } from '../src/natpf/natpf_movenze.js';
import { contattoAttivo } from '../src/natpf/natpf_contatto_visivo.js';
import { impostaEdizione } from '../src/natpf/natpf_edition.js';

// (audit per il lancio R5, gioco.cpuPianta: con la CPU che si pianta prima del colpo gli scambi della partita fissa sono
// più corti e in 8 punti la CPU tirava 3 dritti, meno dei 5 da misurare; in 20 punti 9 dritti e 22 rovesci)
const PUNTI = 20;
// colpi di un gruppo, senza quelli in cui chi colpisce ha cambiato lato negli ultimi 12 fotogrammi (un difetto a parte:
// la preparazione era sull'altro lato e la racchetta deve attraversare il corpo comunque)
const gruppo = (M, chi, tipo) => M.filter(m => m.chi === chi && (!tipo || m.tipo === tipo) && !m.cambioLato);
const med = (g, k) => mediana(g.map(m => m[k]));

let tre = null, codice = null;
const partita3d = () => tre || (tre = (() => { const C = cattura({ personaggi: '3d', punti: PUNTI }); return { C, M: misuraColpi(C) }; })());
const partitaCodice = () => codice || (codice = (() => { const C = cattura({ personaggi: 'codice', punti: PUNTI }); return { C, M: misuraColpi(C) }; })());

test('Super Shot, personaggi 3D · colpi della CPU: la racchetta arriva sulla palla lungo lo swing, senza fermarsi e senza saltare', () => {
  const { M } = partita3d();
  let fermi = 0;
  for (const tipo of ['forehand', 'backhand']){
    const g = gruppo(M, 'cpu', tipo);
    assert.ok(g.length >= 5, `abbastanza colpi da misurare (${tipo}: ${g.length})`);
    // (oggi 0,04 e 0,03 m; prima 0,51 e 0,43 m)
    assert.ok(med(g, 'salto') < 0.15, `${tipo}: nel fotogramma del colpo il centro delle corde fa ${med(g, 'salto').toFixed(2)} m (mediana)`);
    // (oggi 0,05 e 0,02 m)
    assert.ok(med(g, 'errore') < 0.15, `${tipo}: nel fotogramma del colpo le corde sono a ${med(g, 'errore').toFixed(2)} m dal punto da cui la palla riparte (mediana)`);
    // prima del colpo la racchetta si muove almeno la metà di quanto si muove nel fotogramma del colpo
    // (oggi 12,7 contro 2,6 m/s e 5,1 contro 1,9; prima, nel rovescio, 2,6 contro 25,7)
    assert.ok(med(g, 'vPrima') >= 0.5*med(g, 'vColpo'), `${tipo}: ${med(g, 'vPrima').toFixed(1)} m/s nei 4 fotogrammi prima, ${med(g, 'vColpo').toFixed(1)} m/s nel colpo`);
    fermi += g.reduce((a, m) => a + m.fermi, 0);
  }
  // (oggi 1: un pallonetto in cui il motore fa partire il suo swing prima che la palla arrivi; prima 8)
  assert.ok(fermi <= 2, `fotogrammi con la racchetta ferma nei 4 prima del colpo: ${fermi}`);
});

test('Super Shot, personaggi 3D · colpi della CPU: il manico non gira più di colpo nel pugno e il gomito non scatta', () => {
  const { M } = partita3d();
  const d = gruppo(M, 'cpu', 'forehand'), r = gruppo(M, 'cpu', 'backhand');
  // giro del manico nel pugno, al più in un fotogramma (mediana dei colpi). Oggi 28° e 14°; prima 103° e 108°.
  // (non «pochi gradi»: il polso del modello non arriva alla presa di un tennista e una parte del giro resta nel pugno)
  assert.ok(med(d, 'giroPugno') < 50, `dritto: ${med(d, 'giroPugno').toFixed(0)}° in un fotogramma`);
  assert.ok(med(r, 'giroPugno') < 30, `rovescio: ${med(r, 'giroPugno').toFixed(0)}° in un fotogramma`);
  // gomito, al più in un fotogramma. Oggi mediana 26° e 9°, peggiore 47° e 26°; prima mediana 66° e 81°, peggiore 111° e 131°
  assert.ok(med(d, 'gomito') < 40 && med(r, 'gomito') < 25, `gomito (mediana): dritto ${med(d, 'gomito').toFixed(0)}°, rovescio ${med(r, 'gomito').toFixed(0)}°`);
  const peggio = massimo([...d, ...r].map(m => m.gomito));
  assert.ok(peggio < 65, `gomito, il colpo peggiore: ${peggio.toFixed(0)}° in un fotogramma`);
});

test('Super Shot, personaggi 3D · colpi di chi gioca (gesto senza preavviso): la racchetta è già in moto e il recupero è breve', () => {
  const { M } = partita3d();
  const g = gruppo(M, 'giocatore');
  assert.ok(g.length >= 10, `abbastanza colpi da misurare (${g.length})`);
  // il gesto arriva quando vuole chi gioca: nel fotogramma del colpo qualcosa da recuperare resta (oggi 0,18 m; prima 0,7 m)
  assert.ok(med(g, 'salto') < 0.4, `nel fotogramma del colpo il centro delle corde fa ${med(g, 'salto').toFixed(2)} m (mediana)`);
  for (const tipo of ['forehand', 'backhand']){
    const t = gruppo(M, 'giocatore', tipo);
    // (oggi 12,0 contro 10,6 m/s e 5,9 contro 11,3; prima 18,9 contro 38,7 e 5,1 contro 43,3)
    assert.ok(med(t, 'vPrima') >= 0.4*med(t, 'vColpo'), `${tipo}: ${med(t, 'vPrima').toFixed(1)} m/s nei 4 fotogrammi prima, ${med(t, 'vColpo').toFixed(1)} m/s nel colpo`);
  }
  assert.equal(g.reduce((a, m) => a + m.fermi, 0), 0, 'nessun fotogramma con la racchetta ferma nei 4 prima del colpo');
  // (oggi mediana 34° il manico nel pugno e 24° il gomito; prima 63° e 43°)
  assert.ok(med(g, 'giroPugno') < 55, `manico nel pugno: ${med(g, 'giroPugno').toFixed(0)}° in un fotogramma (mediana)`);
  assert.ok(med(g, 'gomito') < 40, `gomito: ${med(g, 'gomito').toFixed(0)}° in un fotogramma (mediana)`);
});

test('Super Shot, personaggi costruiti nel codice: anche la loro racchetta arriva sulla palla; la partita è la stessa dei 3D', () => {
  const { C, M } = partitaCodice();
  for (const tipo of ['forehand', 'backhand']){
    const g = gruppo(M, 'cpu', tipo);
    assert.ok(g.length >= 5, `abbastanza colpi da misurare (${tipo}: ${g.length})`);
    // (oggi 0,06 e 0,04 m; prima 0,67 e 0,46 m)
    assert.ok(med(g, 'salto') < 0.15, `CPU ${tipo}: nel fotogramma del colpo il centro delle corde fa ${med(g, 'salto').toFixed(2)} m (mediana)`);
    assert.ok(med(g, 'errore') < 0.1, `CPU ${tipo}: corde a ${med(g, 'errore').toFixed(2)} m dal punto da cui la palla riparte (mediana)`);
    assert.ok(med(g, 'vPrima') >= 0.5*med(g, 'vColpo'), `CPU ${tipo}: ${med(g, 'vPrima').toFixed(1)} m/s prima, ${med(g, 'vColpo').toFixed(1)} m/s nel colpo`);
  }
  // (chi gioca: oggi 0,25 m; prima 0,6 m)
  const g = gruppo(M, 'giocatore');
  assert.ok(med(g, 'salto') < 0.4, `chi gioca: nel fotogramma del colpo il centro delle corde fa ${med(g, 'salto').toFixed(2)} m (mediana)`);
  // è solo disegno: con gli uni o con gli altri personaggi palla e giocatori fanno la stessa strada
  assert.equal(C.traiettoria, partita3d().C.traiettoria);
});

test('Fiera: niente movenze, e il disegno della racchetta è quello di prima (impronta)', () => {
  assert.equal(movenzeAttive(), false); assert.equal(contattoAttivo(), false);
  // impronte prese prima di questo lavoro (4 punti, seme 86): posizione di fondello, centro delle corde e punta della
  // racchetta dei due giocatori a ogni fotogramma. Cambiano solo se cambia il disegno della Fiera, che deve restare com'è
  const prima = { '3d': 'a639175125057616', codice: '085d5ea527300932' };
  for (const personaggi of ['3d', 'codice']){
    const C = cattura({ personaggi, edizione: 'torino-2026', punti: 4 });
    assert.equal(C.movenzeViste, 0, `${personaggi}: nessun fotogramma con le movenze`);
    assert.equal(C.traiettoria, '1436fff6830c8635', `${personaggi}: la partita è quella di prima`);
    assert.equal(C.disegno, prima[personaggi], `${personaggi}: la racchetta si disegna come prima`);
  }
});

test('previsione: mira alla quota da cui il motore farà ripartire la palla e conta la corsa di chi colpisce', () => {
  const attore = (z, vz = 0) => ({ pos: { x: 0, y: 0, z }, vel: { x: 0, y: 0, z: vz }, sideSign: z > 0 ? 1 : -1, root: { scale: { x: 1, y: 1, z: 1 } } });
  const motore = (a, vz) => ({ phase: 'RALLY', ball: { pos: { x: 0.4, y: 0.35, z: a.pos.z - Math.sign(vz)*3 }, vel: { x: 0, y: 0, z: vz }, inPlay: true, lastHitter: a.pos.z > 0 ? 'opponent' : 'player' } });
  // palla bassa: il motore la porta alla sua quota minima nell'istante del colpo, e lì deve arrivare la racchetta
  const g = attore(11), pg = previsione(motore(g, 12), g, {});
  assert.equal(pg.ok, true); assert.ok(pg.y < 0.5); assert.equal(pg.yc, MOV.quotaColpo.giocatore[0]);
  const c = attore(-11), pc = previsione(motore(c, -12), c, {});
  assert.equal(pc.ok, true); assert.equal(pc.yc, MOV.quotaColpo.cpu[0]);
  // il motore colpisce al primo passo di fisica dentro la distanza: un poco oltre
  assert.ok(pc.zc < pc.z && pc.zc > pc.z - 0.1);
  // chi corre incontro alla palla la incontra prima; chi arretra, dopo
  const incontro = attore(-11, 3), via = attore(-11, -3);
  assert.ok(previsione(motore(incontro, -12), incontro, {}).tau < pc.tau);
  assert.ok(previsione(motore(via, -12), via, {}).tau > pc.tau);
});

test('colpoAtteso: la CPU colpisce all\'arrivo della palla; chi gioca solo se il gesto è già stato fatto', () => {
  const player = {}, opponent = {}, partner = {};
  assert.equal(colpoAtteso({ player, opponent, pendingUserSwing: null, pendingP2Swing: null }, opponent), true, 'CPU');
  assert.equal(colpoAtteso({ player, opponent, pendingUserSwing: null }, partner), true, 'compagni');
  assert.equal(colpoAtteso({ player, opponent, pendingUserSwing: null }, player), false, 'gesto non ancora fatto');
  assert.equal(colpoAtteso({ player, opponent, pendingUserSwing: { at: 1 } }, player), true, 'gesto fatto in anticipo: il motore lo tiene da parte');
  assert.equal(colpoAtteso({ player, opponent, pendingUserSwing: null, autoPlayMode: true }, player), true, 'dimostrazione');
  assert.equal(colpoAtteso({ player, opponent, isMultiplayer: true, pendingP2Swing: null }, opponent), false, 'secondo giocatore');
  assert.equal(colpoAtteso({ player, opponent }, player), true, 'un motore senza quelle voci (scene delle prove)');
  impostaEdizione(null);
});
