// B98.8 (diagnosi delle animazioni in partita): con la carica del lancio del B94 (palla nella mano per 0,3 s) il conto
// «fra quanti secondi parte la palla» della CPU arrivava a 0 all'inizio della carica e lì ripartiva da 0,3 s: la posa del
// servizio arrivava al rilascio, tornava indietro di colpo e risaliva. Ora il conto è continuo (solo disegno)
import test from 'node:test';
import assert from 'node:assert/strict';
import { lancioPrevisto, MOV } from '../src/natpf/natpf_movenze.js';
import '../src/natpf/natpf_lancio_mano.js';   // registra la durata della carica nelle movenze
import { impostaEdizione } from '../src/natpf/natpf_edition.js';

const motore = (pt, carica = null) => { const opponent = {}, player = {}; return { phase: 'SERVE_STANCE', phaseTimer: pt, score: { server: 'opponent' }, opponent, player, natpfCarica: carica ? { actor: opponent, ...carica } : null }; };

test('B98.8: lancio della CPU, conto continuo dall\'attesa alla carica', () => {
  impostaEdizione('generico');
  try {
    const prima = lancioPrevisto(motore(MOV.lancioCpu - 1e-3), null);
    const E = motore(MOV.lancioCpu - 1e-3); assert.ok(Math.abs(lancioPrevisto(E, E.opponent) - (0.3 + 1e-3)) < 1e-9, 'prima della carica: attesa + carica');
    assert.equal(prima, -1, 'chi non batte: nessun lancio');
    const C = motore(MOV.lancioCpu, { t: 0, dur: 0.3 }); assert.equal(lancioPrevisto(C, C.opponent), 0.3, 'inizio della carica: lo stesso valore, niente salto');
    const D = motore(MOV.lancioCpu, { t: 0.2, dur: 0.3 }); assert.ok(Math.abs(lancioPrevisto(D, D.opponent) - 0.1) < 1e-9);
  } finally { impostaEdizione(null); }
});

test('B98.8: senza carica (fiera) il conto è quello di sempre', () => {
  const E = motore(1.0); assert.ok(Math.abs(lancioPrevisto(E, E.opponent) - (MOV.lancioCpu - 1.0)) < 1e-9);
});
