// Audit per il lancio (05/12/2026) · movenze di Super Shot, rilievi che restavano (docs/audit-lancio/rilievi/movenze.md).
// Ogni prova gioca una partita vera senza browser (test/movenze-contatto.mjs) o prova una funzione da sola. È tutto disegno:
// la partita (impronta della traiettoria) resta quella di prima e la Fiera non passa da qui.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cattura, misuraColpi, mediana, massimo } from './movenze-contatto.mjs';
import { impostaContattoVisivo, pallaDisegnata, PALLA_VISTA } from '../src/natpf/natpf_contatto_visivo.js';

const PUNTI = 8;
// impronta della traiettoria del generico (8 punti, seme 86, casual/medio) presa prima di questi lavori: solo disegno, non cambia
const TRAIETTORIA = '5ca72060edc7e56c';
let tre = null, codice = null;
const partita3d = () => tre || (tre = (() => { const C = cattura({ personaggi: '3d', punti: PUNTI }); return { C, M: misuraColpi(C) }; })());
const partitaCodice = () => codice || (codice = (() => { const C = cattura({ personaggi: 'codice', punti: PUNTI }); return { C, M: misuraColpi(C) }; })());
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

test('§3 partita vera, personaggi 3D e del codice: nel colpo la palla disegnata non salta e poi non scatta; la partita è la stessa', () => {
  for (const [nome, P] of [['3D', partita3d()], ['codice', partitaCodice()]]){
    assert.equal(P.C.traiettoria, TRAIETTORIA, `${nome}: è solo disegno, la partita non cambia`);
    for (const chi of ['cpu', 'giocatore']){
      const g = P.M.filter(m => m.chi === chi);
      assert.ok(g.length >= 10, `${nome} ${chi}: abbastanza colpi (${g.length})`);
      // salto della palla nell'istante del colpo (prima: CPU mediana 0,17–0,29 m, al più 0,47 m; chi gioca al più 0,28 m)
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
