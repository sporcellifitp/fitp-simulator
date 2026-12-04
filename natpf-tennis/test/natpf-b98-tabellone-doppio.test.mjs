// B98 (richiesta dell'utente del 04/12: «Tu + comm in alto a sinistra non va bene. Deve essere semplicemente "Tu"»):
// in Super Shot, nel doppio, la riga di chi gioca dice «Tu» (sigla «TU») e non «Tu + compagno» («TU+COM»), sul tabellone e
// nella fine partita; la fiera resta com'era
import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreboardView, rowNames } from '../src/natpf/natpf_scoreboard.js';
import { matchEndView } from '../src/natpf/natpf_point_call.js';
import { impostaEdizione } from '../src/natpf/natpf_edition.js';

const righe = v => v.rows.map(r => `${r.name}/${r.short}`).join(' · ');

test('B98: tabellone del doppio in Super Shot con «Tu», in fiera con «Tu + compagno»', () => {
  assert.equal(righe(scoreboardView({}, { doubles: true, castNames: true })), 'Tu/TU · Avversari/AVV', 'Super Shot');
  assert.equal(righe(scoreboardView({}, { doubles: true })), 'Tu + compagno/TU+COM · Avversari/AVV', 'fiera come prima');
  assert.deepEqual(rowNames({ doubles: true, multiplayer: true, guestName: 'Marco', soloNome: true }), { me: 'Tu', them: 'Marco' }, 'sfida online in doppio: senza «+ compagno»');
  assert.deepEqual(rowNames({ doubles: true, multiplayer: true, guestName: 'Marco' }), { me: 'Tu + compagno', them: 'Marco + compagno' });
  assert.equal(righe(scoreboardView({}, { castNames: true })), 'Tu/TU · Avversario/AVV', 'singolo invariato');
});

test('B98: fine partita del doppio in Super Shot con «Tu»; la fiera come prima', () => {
  const nomi = v => v.rows.map(r => r.name).join(' · ');
  assert.equal(nomi(matchEndView({ doubles: true })), 'Tu + compagno · Avversari', 'senza edizione (fiera): come prima');
  impostaEdizione('generico');
  try {
    assert.equal(nomi(matchEndView({ doubles: true })), 'Tu · Avversari');
    assert.equal(matchEndView({ doubles: true }).title, 'Avete vinto!', 'il titolo resta al plurale: si gioca in coppia');
  } finally { impostaEdizione(null); }
  impostaEdizione('torino-2026');
  try { assert.equal(nomi(matchEndView({ doubles: true })), 'Tu + compagno · Avversari', 'fiera'); } finally { impostaEdizione(null); }
});
