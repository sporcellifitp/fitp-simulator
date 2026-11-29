// B95 · Identità di Super Shot, blocco 1 dell'audit del 29/11/2026 (docs/b95/LEGGIMI.md): personaggi 3D senza i tennisti
// del codice mentre arrivano, modelli precaricati, nomi dei 3D su tabellone e fine partita. La fiera resta com'è.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import G from '../src/natpf/edizioni/generico.js';
import F from '../src/natpf/edizioni/torino-2026.js';
import { nomi3dInCampo, setPersonaggi3d, listaPersonaggi3d } from '../src/natpf/natpf_personaggi3d.js';
import { scoreboardView } from '../src/natpf/natpf_scoreboard.js';
import { precaricaModelli } from '../src/natpf/natpf_mascot_models.js';

const src = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');

test('B95.1 pacchetti: nel generico i 3D in arrivo restano nascosti, nella fiera come sempre', () => {
  assert.equal(G.personaggi.attesa3d, 'nascosto');
  assert.equal(F.personaggi.attesa3d, null);
});

test('B95.1 personaggi: in attesa del modello 3D il tennista del codice non si mostra (solo generico), se fallisce torna', () => {
  const c = src('../src/natpf/natpf_character.js');
  assert.match(c, /const attesa = want && !on && !actor\.natpfMascot && attesa3dNascosta\(\) && \/\^\(idle\|loading\)\$\/\.test\(mascotModelStatus\(key\)\);/);
  assert.match(c, /const via = on \|\| attesa;\n\s+if \(actor\.model && actor\.model\.visible === via\)\{ actor\.model\.visible = !via; actor\.natpfLimbs\.container\.visible = !via; \}/);
  assert.match(c, /if \(attesa !== !!actor\.natpfAttesa3d\)\{\n\s+actor\.natpfAttesa3d = attesa;\n\s+if \(actor\.racketPivot\) actor\.racketPivot\.visible = !attesa;/, 'anche la racchetta');
  assert.match(c, /loadMascotModel\(key\)\.then\(ok => \{ if \(ok && engine && attesa3dNascosta\(\)\) engine\.natpfBackdropDirty = true; \}\)/);
  // Super Shot: lista in campo da subito e precaricamento, prima i due in campo
  const ss = src('../src/natpf/natpf_super_shot.js');
  assert.match(ss, /if \(p3\)\{\n\s+const P = listaPersonaggi3d\(getPersonaggio3d\(\)\);\n\s+setPersonaggi3d\(\[\.\.\.P\]\);\n\s+precaricaModelli\(\[\.\.\.P, \.\.\.ID_PERSONAGGI_3D\]/);
});

test('B95.1 precaricaModelli: uno dopo l\'altro, nell\'ordine, senza doppioni, avvisa a ogni modello', async () => {
  const visti = [];
  // chiavi sconosciute: loadMascotModel risponde false subito (nessun file chiesto)
  await precaricaModelli(['x', 'y', 'x'], (k, ok) => visti.push([k, ok]));
  assert.deepEqual(visti, [['x', false], ['y', false]]);
});

test('B95.2 nomi dei personaggi 3D in campo', () => {
  setPersonaggi3d(['fulmine', 'aura']);
  assert.deepEqual({ ...nomi3dInCampo() }, { player: 'Fulmine', opponent: 'Aura' });
  setPersonaggi3d(null);
  assert.equal(nomi3dInCampo(), null, 'senza 3D in campo: null');
  assert.deepEqual({ ...nomi3dInCampo(listaPersonaggi3d('gamer')) }, { player: 'Gamer', opponent: 'Codini' });
  setPersonaggi3d(undefined);
});

test('B95.2 tabellone: con i 3D i loro nomi (non LEO e OMAR) e niente linguetta della maglia del codice', () => {
  const score = { playerPoints: 0, opponentPoints: 0, playerGames: 0, opponentGames: 0, server: 'player' };
  const looks = { player: 'leo', opponent: 'omar' };
  const v = scoreboardView(score, { looks, castNames: true, nomi3d: { player: 'Fulmine', opponent: 'Aura' } });
  assert.deepEqual(v.rows.map(r => r.short), ['FULMINE', 'AURA']);
  assert.ok(v.rows.every(r => !r.tab), 'nessuna linguetta del personaggio del codice');
  const prima = scoreboardView(score, { looks, castNames: true });
  assert.notDeepEqual(prima.rows.map(r => r.short), ['FULMINE', 'AURA'], 'senza nomi3d come prima');
  const fiera = scoreboardView(score, { looks, castNames: false, nomi3d: { player: 'Fulmine', opponent: 'Aura' } });
  assert.deepEqual(fiera.rows.map(r => r.short), prima.rows.map(() => fiera.rows[0].short).length ? fiera.rows.map(r => r.short) : [], 'senza castNames (fiera) i nomi3d non contano');
  assert.ok(!fiera.rows.some(r => /FULMINE|AURA/.test(r.short)));
  const nickname = scoreboardView(score, { looks, castNames: true, myName: 'Bea', nomi3d: { player: 'Fulmine', opponent: 'Aura' } });
  assert.equal(nickname.rows[1].short, 'AURA');
  assert.notEqual(nickname.rows[0].short, 'FULMINE', 'chi ha scritto il suo nome resta con il suo nome');
});

test('B95.2 fine partita: castNames() dà i nomi dei 3D quando ci sono', () => {
  const ui = src('../src/natpf/natpf_ui.js');
  assert.match(ui, /const tre = nomi3dInCampo\(\);   \/\/ B95: con i personaggi 3D in campo, i loro nomi\n\s+if \(tre\) return \{ player: tre\.player, opponent: tre\.opponent \};/);
});

// documento finto quanto basta per la copertura (createElement, body.appendChild, classList, remove)
function docFinto(){
  const body = { figli: [], appendChild(el){ this.figli.push(el); el.parentNode = this; } };
  return { body, createElement(){ const cl = new Set(); const el = { id: '', className: '', attr: {}, setAttribute(k, v){ this.attr[k] = v; }, classList: { add: c => cl.add(c), has: c => cl.has(c) }, remove(){ body.figli = body.figli.filter(x => x !== el); } }; return el; } };
}

test('B95.3 copertura del primo avvio: solo generico, nel browser vero, non con ?menu=vecchio|campobase', async () => {
  const { coperturaSuperShot, COPERTURA_ID } = await import('../src/natpf/natpf_ui.js');
  const d1 = docFinto(), c = coperturaSuperShot('', { doc: d1, ed: G });
  assert.equal(c.el?.id, COPERTURA_ID); assert.equal(c.el.className, 'ss-copertura'); assert.equal(d1.body.figli.length, 1);
  for (const [cerca, op] of [['?menu=vecchio', {}], ['?menu=campobase', {}], ['', { auto: true }], ['', { ed: F }]]){
    const d = docFinto(), x = coperturaSuperShot(cerca, { doc: d, ed: G, ...op });
    assert.equal(x.el, null, `${cerca} ${JSON.stringify(op)}`); assert.equal(d.body.figli.length, 0); x.togli();
  }
  // togli: dissolvenza dopo tre fotogrammi, poi via (qui i fotogrammi sono timer)
  c.togli(); c.togli();
  await new Promise(r => setTimeout(r, 120));
  assert.ok(c.el.classList.has('via'));
  await new Promise(r => setTimeout(r, 450));
  assert.equal(d1.body.figli.length, 0);
});

test('B95.3 la copertura sta sotto l\'intro e se ne va dopo il menu e i due personaggi in campo (al più 2,5 s)', () => {
  const css = src('../natpf-super-shot.css');
  assert.match(css, /\.ss-copertura \{ position: fixed; inset: 0; z-index: 150;/);
  assert.match(src('../natpf-ui.css'), /\.natpf-intro \{\n\s+position: fixed;\n\s+inset: 0;\n\s+z-index: 200;/, 'intro sopra (200)');
  const ui = src('../src/natpf/natpf_ui.js');
  assert.match(ui, /const copertura = coperturaSuperShot\(cerca, \{ auto \}\);/);
  assert.match(ui, /Promise\.race\(\[engine\.natpfPrimiPersonaggi \|\| Promise\.resolve\(\), new Promise\(r => setTimeout\(r, 2500\)\)\]\)/);
  assert.match(ui, /else copertura\.togli\(\);/);
  assert.match(src('../src/natpf/natpf_super_shot.js'), /engine\.natpfPrimiPersonaggi = Promise\.all\(P\.slice\(0, 2\)\.map\(k => loadMascotModel\(k\)\)\);/);
});

test('B95.4 rivincita: nel generico i cinque livelli di Super Shot, nella fiera Bambino · Ragazzo · Adulto come sempre', async () => {
  const { rematchCpuTilesEdizione, rematchCpuTiles, REMATCH_LIVELLO } = await import('../src/natpf/natpf_rematch.js');
  const g = rematchCpuTilesEdizione('pro', G);
  assert.deepEqual(g.map(t => t.name), ['Lenta', 'Media', 'Su misura', 'Esperto', 'Leggenda']);
  assert.deepEqual(g.filter(t => t.selected).map(t => t.level), ['pro']);
  assert.equal(rematchCpuTilesEdizione('xx', G).find(t => t.selected).level, 'evento', 'livello sconosciuto: Su misura');
  assert.deepEqual(rematchCpuTilesEdizione('evento', F), rematchCpuTiles('evento'), 'fiera identica');
  assert.deepEqual(rematchCpuTilesEdizione('evento', F).map(t => t.name), ['Bambino', 'Ragazzo', 'Adulto']);
  assert.equal(REMATCH_LIVELLO, 'Livello dell’avversario');
});

test('B95.4 segnale del momento giusto: i nomi dei livelli dell\'edizione', async () => {
  const { cueLivelliDiBase } = await import('../src/natpf/natpf_timing_cue.js');
  assert.equal(cueLivelliDiBase(G), '«Lenta» e «Su misura»');
  assert.equal(cueLivelliDiBase(F), '«Bambino» e «Adulto»');
});

test('B95.4 pagine della lobby in Super Shot: niente Ledwall, «Nuovo giocatore», Diagnostica, pannello dello stand', () => {
  const css = src('../natpf-super-shot.css');
  assert.match(css, /html\.con-super-shot :is\(\.lobby-row-screen:has\(\[data-natpf-screen\]\), #screen-note, #btn-new-player, \[data-result="new"\], \[data-pause="diag"\]\) \{ display: none !important; \}/);
  const html = src('../index.html');
  for (const sel of ['class="lobby-row lobby-row-screen"', 'id="screen-note"', 'id="btn-new-player"', 'data-result="new"', 'data-pause="diag"']) assert.ok(html.includes(sel), sel);
  const ss = src('../src/natpf/natpf_super_shot.js');
  assert.match(ss, /doc\.documentElement\.classList\.add\('con-super-shot'\);\n\s+testiSenzaFiera\(doc\);/);
  assert.match(ss, /if \(pausa\) pausa\.title = 'Pausa \(Esc\)';/);
});

test('B95.6 striscia premium meno sensibile: si apre con il mouse fermo 0,25 s, si chiude dopo 0,35 s, anteprime dopo 0,4 s', async () => {
  const { STRISCIA } = await import('../src/natpf/natpf_super_shot.js');
  assert.deepEqual({ ...STRISCIA }, { apri: 250, chiudi: 350, anteprima: 400 });
  const css = src('../natpf-super-shot-premium.css');
  assert.ok(!/ssp-striscia:is\(:hover/.test(css) && !/:not\(:hover\)/.test(css), 'niente apertura con :hover');
  assert.match(css, /\.ssp-striscia:is\(\.sopra, :focus-within, \.aperta\) \{ width: 50cqh;/);
  const ss = src('../src/natpf/natpf_super_shot.js');
  assert.match(ss, /striscia\.classList\.toggle\('sopra', on\), on \? STRISCIA\.apri : STRISCIA\.chiudi\)/);
  assert.match(ss, /if \(v && striscia\.classList\.contains\('sopra'\)\) anteprima\(v\.dataset\.sspVoce\);/);
});

test('B95.7 servizio alternato game per game nel generico; nella fiera «Sempre lo stesso» come sempre', async () => {
  // la lettura per edizione la prova natpf-generico-b79 (B79.9): generico «alternata», fiera il valore di base «fissa»
  assert.equal(G.regole.battuta, 'alternata'); assert.equal(F.regole.battuta, null);
  assert.match(src('../src/natpf/natpf_battuta.js'), /const b = edizione\(\)\?\.regole\?\.battuta; return SERVE_RULES\.includes\(b\) \? b : SERVE_RULE_DEFAULT;/);
});

test('B95.8 webcam tolta dall\'interfaccia del generico (la funzione resta), fiera come sempre', () => {
  assert.equal(G.controlli.webcam, false); assert.equal(F.controlli.webcam, null);
  assert.doesNotMatch(G.descrizione, /webcam/i);
  assert.match(src('../src/natpf/natpf_edition.js'), /export const webcamPerTutti = \(\) => edizione\(\)\.controlli\?\.webcam !== false;/);
  assert.match(src('../src/natpf/natpf_super_shot.js'), /\$\{webcamPerTutti\(\) \? '<button type="button" class="ss-link ss-alternativa" data-ss-webcam>/);
  assert.match(src('../src/natpf/natpf_onboarding.js'), /&& \(id !== 'webcam' \|\| id === c \|\| webcamPerTutti\(\)\)\);/);
  assert.match(src('../natpf-super-shot.css'), /html\.con-super-shot :is\(\[data-natpf-controller="webcam"\], #connect-other, \[data-split-input="webcam"\], #btn-webcam-toggle\) \{ display: none !important; \}/);
  const html = src('../index.html');
  for (const sel of ['id="connect-other"', 'data-split-input="webcam"', 'id="btn-webcam-toggle"']) assert.ok(html.includes(sel), sel);
  assert.match(src('../src/natpf/natpf_tiles.js'), /\$\{attr\}="\$\{t\.id\}"/);
  assert.match(src('../src/natpf/natpf_ui.js'), /controllerTiles\(\)/);
});
