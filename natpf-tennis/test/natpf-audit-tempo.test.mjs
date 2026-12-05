// Audit per il lancio · dati della fiera, rilievo 1 (docs/audit-lancio/rilievi/dati-natpf.md §3): le correzioni del tempo
// imparate allo stand valgono anche a casa, lette SOLO dal blocco «tempo» del pacchetto (il generico lo accende, la fiera lo
// ha null: in fiera le correzioni restano quelle della modalità fiera, B56 e B71, e fuori dalla modalità fiera il gioco di
// prima).
//   passo 1: «Perfetto» più largo dalla parte dell'anticipo (tempo.perfettoAnticipo 0,55, come FAIR_PERFECT).
// Le prove girano in fiera (test/register.mjs); quelle del generico lo forzano e lo rimettono alla fine.
import test from 'node:test';
import assert from 'node:assert/strict';
import GENERICO from '../src/natpf/edizioni/generico.js';
import TORINO from '../src/natpf/edizioni/torino-2026.js';
import { impostaEdizione, impostaGioco, perfettoAnticipo, tempoEdizione } from '../src/natpf/natpf_edition.js';
import { fairPerfect, FAIR_PERFECT, swingGrade, SWING_AIM, SKILL_LEVELS } from '../src/natpf/natpf_skill.js';

const conEdizione = (t, id) => { impostaEdizione(id); t.after(() => { impostaEdizione(null); impostaGioco(null); }); };

test('audit tempo · pacchetti: il generico ha «Perfetto» 0,55 in anticipo, la fiera non lo dichiara (null)', t => {
  assert.equal(GENERICO.tempo.perfettoAnticipo, FAIR_PERFECT.early);
  assert.equal(TORINO.tempo.perfettoAnticipo, null);
  conEdizione(t, 'torino-2026');
  assert.equal(perfettoAnticipo(), null);
  assert.equal(tempoEdizione().perfettoAnticipo, null);
  impostaEdizione('generico');
  assert.equal(perfettoAnticipo(), .55);
  // un pacchetto che non dice niente: come la fiera
  assert.equal(perfettoAnticipo({ id: 'x' }), null);
  // spento nei banchi (impronta della fiera, b86)
  impostaGioco({ perfettoAnticipo: 0 }); assert.equal(perfettoAnticipo(), null);
});

test('audit tempo · fairPerfect: nel generico «Perfetto» 0,55 in anticipo anche senza modalità fiera; in fiera fuori dalla modalità fiera lo stesso livello', t => {
  const L = SKILL_LEVELS.casual;
  conEdizione(t, 'torino-2026');
  assert.equal(fairPerfect(L, false), L, 'fiera, modalità fiera spenta: lo stesso oggetto di prima');
  assert.equal(fairPerfect(L, true).perfectEarly, FAIR_PERFECT.early, 'fiera, modalità fiera accesa: come il B71');
  impostaEdizione('generico');
  const G = fairPerfect(L, false);
  assert.notEqual(G, L); assert.equal(G.perfectEarly, .55); assert.equal(G.timingSpan, L.timingSpan);
  assert.equal(fairPerfect(null, false), null);
  impostaGioco({ perfettoAnticipo: 0 });
  assert.equal(fairPerfect(L, false), L, 'spento nei banchi: lo stesso oggetto');
});

test('audit tempo · voto: un colpo 0,5 unità in anticipo è «Perfetto» a casa e «In anticipo» in fiera; il ritardo non cambia', t => {
  const L = SKILL_LEVELS.casual, span = L.timingSpan;
  conEdizione(t, 'torino-2026');
  const fiera = s => swingGrade(s*span, fairPerfect(L, false)).grade;
  assert.equal(fiera(.5), 'EARLY'); assert.equal(fiera(.3), 'PERFECT'); assert.equal(fiera(-.4), 'LATE');
  impostaEdizione('generico');
  const casa = s => swingGrade(s*span, fairPerfect(L, false)).grade;
  assert.equal(casa(.5), 'PERFECT'); assert.equal(casa(.56), 'EARLY'); assert.equal(casa(.3), 'PERFECT');
  // il lato del ritardo resta SWING_AIM.centre (0,35)
  assert.equal(casa(-SWING_AIM.centre + 1e-9), 'PERFECT'); assert.equal(casa(-.4), 'LATE'); assert.equal(casa(-1.3), 'VERY LATE');
});
