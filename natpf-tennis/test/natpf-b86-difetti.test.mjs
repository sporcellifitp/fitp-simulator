// B86 · tre difetti piccoli di Super Shot trovati facendo il trailer (28/11/2026, scelta dell'utente):
// 1) fine partita: «Livello Bambini» dopo una partita giocata a «Lenta» → i nomi dei livelli del menu di Super Shot;
// 2) menu: pallino rosso accanto a «Telefono collegato» → giallo (rosso solo «da collegare», verde «pronto»);
// 3) tabellone e fine partita: «TU» e «AVV» con Leo e Omar in campo → i nomi dei personaggi (senza soprannome).
// Nella fiera (pacchetto torino-2026, quello delle prove) tutto resta come prima.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EDIZIONI, impostaEdizione } from '../src/natpf/natpf_edition.js';
import { levelName, levelText, LEVEL_NAME, CPU_LEVELS } from '../src/natpf/natpf_who.js';
import { LIVELLI } from '../src/natpf/natpf_super_shot.js';
import { newMatch, addPoint, viewOf, endScreen, cpuPill } from '../src/natpf/natpf_match_stats.js';
import { matchEndView } from '../src/natpf/natpf_point_call.js';
import { cardModel } from '../src/natpf/natpf_end_card.js';
import { gameWinner } from '../src/natpf/natpf_fair_format.js';
import { scoreboardView } from '../src/natpf/natpf_scoreboard.js';
import { localizeBoard, tx } from '../src/natpf/natpf_lang.js';
const toEn = s => tx(s, 'en');

const G = EDIZIONI.generico, F = EDIZIONI['torino-2026'];
const con = (id, fn) => { impostaEdizione(id); try { return fn(); } finally { impostaEdizione(null); } };
function match(seq, { level = 'bambini' } = {}){
  const m = newMatch({ mode: 'cpu', level });
  for (const c of seq){
    const winner = c === 'p' ? 'player' : 'opponent';
    addPoint(m, { winner, why: 'Out', strokes: 4, gameWinner: gameWinner(m.cur.player + (c === 'p'), m.cur.opponent + (c === 'o')) });
  }
  return m;
}
const src = p => readFileSync(new URL(p, import.meta.url), 'utf8');

test('B86 difetto 1: i nomi dei livelli del pacchetto sono quelli del menu di Super Shot, la fiera non ne ha', () => {
  assert.deepEqual(LIVELLI.map(l => [l.id, l.nome]), LIVELLI.map(l => [l.id, G.livelli.nomi[l.id]]), 'menu e pacchetto dicono gli stessi nomi');
  assert.deepEqual(Object.keys(G.livelli.nomi).sort(), [...CPU_LEVELS].sort());
  assert.equal(F.livelli.nomi, null);
  for (const l of CPU_LEVELS){
    assert.equal(levelName(l, F), LEVEL_NAME[l]);
    assert.equal(levelText(l, { ed: F }), `livello ${LEVEL_NAME[l]}`, 'fiera: il testo di sempre');
    assert.equal(levelText(l, { cap: true, ed: F }), `Livello ${LEVEL_NAME[l]}`);
    assert.equal(levelName(l, G), G.livelli.nomi[l]);
    assert.equal(levelText(l, { cap: true, ed: G }), `Livello «${G.livelli.nomi[l]}»`);
  }
  assert.equal(levelName('boh', G), ''); assert.equal(levelText('boh', { ed: G }), '');
});

test('B86 difetto 1: fine partita di Super Shot a «Lenta»: kicker, card e suggerimenti con i suoi nomi; la fiera come prima', () => {
  const m = match('pppp');
  const v = viewOf(m, {}), base = matchEndView({ winner: 'player', games: { player: 1, opponent: 0 } });
  con('generico', () => {
    assert.equal(endScreen(base, v).kicker, 'Fine partita · livello «Lenta»');
    assert.equal(cardModel(v, base).cards[0].sub, 'Livello «Lenta»');
    assert.equal(cpuPill({ won: false, level: 'casual' }), 'Prossima volta prova il livello «Lenta»');
  });
  con('torino-2026', () => {
    assert.equal(endScreen(base, v).kicker, 'Fine partita · livello Bambini');
    assert.equal(cardModel(v, base).cards[0].sub, 'Livello Bambini');
    assert.equal(cpuPill({ won: false, level: 'casual' }), 'Prossima volta prova il livello Bambini');
  });
  // in inglese (testi della partita per telefono): senza virgolette, con i nomi tradotti
  assert.equal(toEn('Fine partita · livello «Lenta»'), 'Match over · Slow level');
  assert.equal(toEn('Livello «Su misura»'), 'Adaptive level');
  assert.equal(toEn('Prossima volta prova il livello «Media»'), 'Next time try the Medium level');
  assert.equal(toEn('Fine partita · livello Bambini'), 'Match over · Kids level', 'fiera invariata');
});

test('B86 difetto 2: pallino giallo per «Telefono collegato», rosso solo «da collegare»', () => {
  const js = src('../src/natpf/natpf_super_shot.js'), css = src('../natpf-super-shot.css');
  assert.match(js, /classList\.toggle\('mezzo', !okR && m !== 'split' && telefono\(\) && !!st\(\)\.phoneConnected\)/);
  assert.match(js, /classList\.toggle\('ok', okR\)/);
  assert.match(css, /\.ss-stato\.mezzo i \{ background: var\(--ambra\);/);
  assert.match(css, /--ambra: #D98E00;/);
  // ambra sul fondo carta (#FFF6E0) si distingue dal verde e dal rosso anche per luminosità
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)/255).map(x => (x <= .03928 ? x/12.92 : ((x + .055)/1.055) ** 2.4)); return .2126*c[0] + .7152*c[1] + .0722*c[2]; };
  const contrasto = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05)/(y + .05); };
  assert.ok(contrasto('#D98E00', '#FFF6E0') >= 2.4, 'il pallino si vede sul fondo carta');
});

test('B86 difetto 3: tabellone di Super Shot con i nomi dei personaggi; la fiera e gli altri modi come prima', () => {
  const looks = { player: 'leo', opponent: 'omar' };
  const names = v => v.rows.map(r => `${r.name}/${r.short}`).join(' · ');
  assert.equal(names(scoreboardView({}, { looks, castNames: true })), 'Leo/LEO · Omar/OMAR');
  assert.equal(names(scoreboardView({}, { looks: { player: 'ettore', opponent: 'irene' }, castNames: true })), 'Ettore/ETTORE · Irene/IRENE', 'nome intero fino a 6 lettere');
  assert.equal(names(scoreboardView({}, { looks, castNames: true, myName: 'Sergio' })), 'Sergio/SER · Omar/OMAR', 'il soprannome vince sul personaggio');
  assert.equal(names(scoreboardView({}, { looks, castNames: true, multiplayer: true, guestName: 'Ugo' })), 'Tu/TU · Ugo/UGO', 'sfida tra due computer: come prima');
  assert.equal(names(scoreboardView({}, { looks, castNames: true, doubles: true })), 'Tu/TU · Avversari/AVV', 'doppio: solo «Tu» (B98, richiesta dell’utente del 04/12)');
  assert.equal(names(scoreboardView({}, { looks, castNames: true, split: true })), 'Player 1/P1 · Player 2/P2', 'stesso schermo: come prima');
  assert.equal(names(scoreboardView({}, { looks })), 'Tu/TU · Avversario/AVV', 'senza castNames (la fiera): come prima');
  assert.equal(names(scoreboardView({}, { looks: { player: 'p1', opponent: 'cpu' }, castNames: true })), 'Tu/TU · Avversario/AVV', 'personaggi della fiera: nessun nome');
  // in inglese i nomi dei personaggi restano quelli (TU → YOU solo senza personaggio)
  assert.equal(names(localizeBoard(scoreboardView({}, { looks, castNames: true }), 'en')), 'Leo/LEO · Omar/OMAR');
});

test('B86 difetto 3: fine partita con i nomi dei personaggi (righe e card), titoli come prima', () => {
  const castNames = { player: 'Leo', opponent: 'Omar' };
  const won = matchEndView({ winner: 'player', games: { player: 1, opponent: 0 }, castNames });
  assert.deepEqual(won.rows.map(r => r.name), ['Leo', 'Omar']); assert.equal(won.title, 'Hai vinto!');
  const lost = matchEndView({ winner: 'opponent', games: { player: 0, opponent: 1 }, castNames });
  assert.deepEqual(lost.rows.map(r => r.name), ['Leo', 'Omar']); assert.equal(lost.title, "Vince l'avversario");
  assert.deepEqual(matchEndView({ winner: 'player', games: { player: 1, opponent: 0 }, castNames, nickname: 'Bea' }).rows.map(r => r.name), ['Bea', 'Omar']);
  assert.deepEqual(matchEndView({ winner: 'player', games: { player: 1, opponent: 0 } }).rows.map(r => r.name), ['Tu', 'Avversario'], 'senza: come prima');
  assert.deepEqual(matchEndView({ winner: 'player', games: { player: 1, opponent: 0 }, castNames, doubles: true }).rows.map(r => r.name), ['Tu + compagno', 'Avversari']);
  const m = match('pppp'), v = viewOf(m, {});
  assert.equal(cardModel(v, won).cards[0].name, 'Leo', 'la card dice il nome del personaggio');
  // chi passa i nomi: l'interfaccia (solo con i personaggi del generico, in singolo contro il computer) e il motore
  const ui = src('../src/natpf/natpf_ui.js'), eng = src('../src/game_engine.js');
  assert.match(ui, /castNames: personaggiAccesi\(\), nomi3d: personaggiAccesi\(\) \? nomi3dInCampo\(\) : null \}\);/);   // B95: e i nomi dei 3D
  assert.match(ui, /castNames\(\)\{\n\s+const E = this\.engine;\n\s+if \(!personaggiAccesi\(\) \|\| E\?\.isMultiplayer \|\| E\?\.natpfSplit\?\.active \|\| E\?\.isDoubles\) return null;/);
  assert.match(eng, /castNames: this\.natpfUi\?\.castNames\?\.\(\) \|\| null,/);
  assert.equal(F.personaggi.generici, false, 'nella fiera personaggiAccesi() è falso: niente nomi');
});
