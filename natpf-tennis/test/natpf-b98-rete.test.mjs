// B98 · Super Shot «Sempre in fondo» (scelta dell'utente del 04/12: il personaggio andava spesso a rete e ci restava):
// nel generico chi gioca non sale più a rete da solo dopo l'attacco e non ci resta dopo la volée (salitaRete 0,
// natpf_edition.js); va avanti solo se non fa in tempo a tornare. La fiera resta com'era (salitaRete 1, regola del B31).
// node --import ./test/register.mjs --test test/natpf-b98-rete.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { salitaRete, impostaEdizione, GIOCO_FIERA } from '../src/natpf/natpf_edition.js';
import GENERICO from '../src/natpf/edizioni/generico.js';
import TORINO from '../src/natpf/edizioni/torino-2026.js';
import { cell } from '../scripts/audit/rete.mjs';

test('salitaRete: fiera sì (B31 com\'era), Super Shot no', () => {
  assert.equal(GIOCO_FIERA.salitaRete, 1);
  assert.equal(salitaRete(TORINO), true);
  assert.equal(salitaRete(GENERICO), false);
  assert.equal(salitaRete({}), true);   // un pacchetto che non lo dice: come la fiera
});

test('nel motore: in Super Shot chi gioca sta a rete meno spesso e gioca meno volée', () => {
  const misura = id => { impostaEdizione(id); try { return cell({ difficulty: 'casual', profile: 'tennista', points: 80, seeds: [2001] }); } finally { impostaEdizione(null); } };
  const fiera = misura('torino-2026'), ss = misura('generico');
  assert.ok(fiera.punti > 0 && ss.punti > 0);
  // reteG: quota dei colpi della CPU con chi gioca entro 7 m dalla rete (misurato il 04/12: fiera 6,3, Super Shot 0,8;
  // prima di salitaRete il generico era 14,7 su 200 punti × 2 semi)
  assert.ok(ss.reteG < fiera.reteG / 2, `rete%: Super Shot ${ss.reteG}, fiera ${fiera.reteG}`);
  assert.ok(ss.reteG <= 3, `rete% di Super Shot ${ss.reteG}`);
  assert.ok(ss.voleePerGame < fiera.voleePerGame, `volée per game: Super Shot ${ss.voleePerGame}, fiera ${fiera.voleePerGame}`);
});
