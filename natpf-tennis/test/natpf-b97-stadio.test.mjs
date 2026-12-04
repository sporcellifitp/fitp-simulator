// B97 · Super Shot «Stadio» (docs/b97/LEGGIMI.md): la versione unica della nuova UI scelta dall'utente sul prototipo, dentro il
// gioco. Regola delle fondamenta (CLAUDE.md): cambia solo la grafica. B97.1: interruttore, caratteri e colori di J.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as P from '../src/natpf/natpf_ss_premium.js';

const read = p => fs.readFileSync(new URL(p, import.meta.url));
const G = { id: 'generico' }, F = { id: 'torino-2026' };

test('B97.1 interruttore: ?menu=stadio o la build, solo nel generico; premium e base come prima', () => {
  assert.equal(P.STILE_STADIO, 'stadio');
  assert.equal(P.stileDaIndirizzo('?menu=stadio', { ed: G }), 'stadio');
  assert.equal(P.stileDaIndirizzo('?menu=STADIO&x=1', { ed: G }), 'stadio');
  assert.equal(P.stileDaIndirizzo('', { ed: G, predefinito: 'stadio' }), 'stadio', 'acceso dalla build');
  assert.equal(P.stileDaIndirizzo('?menu=premium', { ed: G, predefinito: 'stadio' }), 'premium', 'l\'indirizzo vince sulla build');
  assert.equal(P.stileDaIndirizzo('?menu=nuovo', { ed: G, predefinito: 'stadio' }), 'base');
  for (const s of ['', '?menu=stadiox', '?menu=vecchio']) assert.equal(P.stileDaIndirizzo(s, { ed: G }), 'base', s);
  assert.equal(P.stileDaIndirizzo('?menu=stadio', { ed: F }), 'base', 'la fiera non lo vede mai');
  assert.equal(P.stileDaIndirizzo('', { ed: F, predefinito: 'stadio' }), 'base', 'mai in fiera, neanche dalla build');
});

test('B97.1 collegato: classe ss-stadio sul menu di Super Shot, foglio di stile nella pagina', () => {
  const ss = read('../src/natpf/natpf_super_shot.js').toString(), html = read('../index.html').toString();
  assert.match(ss, /stile === 'stadio'/);
  assert.match(ss, /stadio \? 'ss ss-stadio' : 'ss'/);
  assert.match(html, /href="\.\/natpf-ss-stadio\.css"/);
});

test('B97.1 caratteri Mona Sans, Khand e Figtree nel pacchetto (woff2, licenza OFL), niente rete; misure senza vw/vh/@media', () => {
  const css = read('../natpf-ss-stadio.css').toString();
  const file = [...css.matchAll(/url\("\.\/fonts\/([^"]+)"\)/g)].map(m => m[1]);
  assert.equal(file.length, 8);
  // Mona Sans variabile (peso e larghezza) circa 98 KB; gli altri sotto i 20 KB
  for (const f of file){ const b = read(`../fonts/${f}`); assert.equal(b.subarray(0, 4).toString(), 'wOF2', f); assert.ok(b.length < (/mona/.test(f) ? 110000 : 20000), f); }
  for (const l of ['OFL-khand.txt', 'OFL-figtree.txt', 'OFL-mona-sans.txt']) assert.match(read(`../fonts/${l}`).toString(), /SIL Open Font License/);
  assert.match(css, /--st-d: "Mona Sans", "Khand"/, 'Mona Sans per i titoli, Khand di riserva');
  // (il namespace delle icone SVG in data: della fine partita, B97.7, non è una richiesta di rete)
  assert.doesNotMatch(css.replaceAll('http://www.w3.org/2000/svg', ''), /googleapis|https?:/);
  assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /\b\d+(\.\d+)?(vw|vh)\b|@media/);
  assert.match(css, /:root\[data-ss-stile="stadio"\]/);
  assert.match(css, /\.ss\.ss-stadio \{/);
});

test('B97.2 menu J: solo grafica sui pulsanti di oggi (logo, icone, scelta del modo che preme i due modi di sempre)', async () => {
  const S = await import('../src/natpf/natpf_ss_stadio.js');
  const m = S.markupStadio();
  assert.match(m, /class="st-logo" data-ss-vista="menu"><img src="\.\/media\/marchio\/super-shot-d1-menu\.svg" alt="Super Shot"/);
  // B97.2c: il logo scelto (Divisa netta) è un SVG a tracciati, senza testo né script; licenza del carattere accanto
  const logo = read('../public/media/marchio/super-shot-d1-menu.svg').toString();
  assert.doesNotMatch(logo, /<text|<script/); assert.match(read('../public/media/marchio/OFL-archivo.txt').toString(), /SIL Open Font License/);
  assert.match(m, /data-st-modo="split"/); assert.match(m, /data-st-modo="friend"/);
  assert.match(m, /data-st-sfida hidden/);
  for (const n of ['allenamento', 'minigiochi', 'spogliatoio', 'classifiche', 'opzioni', 'indue', 'online', 'sfida']) assert.match(S.icona(n), /<path|<circle/, n);
  assert.match(S.icona('gioca', 'pieno'), /fill="currentColor"/);
  // inquadratura con la stessa forma di natpf_super_shot.POSE
  for (const k of ['menu', 'menu-v', 'giocatore']) for (const c of ['io', 'lui', 'camera', 'guarda']) assert.equal(S.POSE_STADIO[k][c].length, 3, `${k}.${c}`);
  // la scelta preme i pulsanti dei modi di oggi: nessuna logica nuova
  const src = read('../src/natpf/natpf_ss_stadio.js').toString();
  assert.match(src, /q\(`\.ss-modo\[data-ss-modo="\$\{b\.dataset\.stModo\}"\]`\)\?\.click\(\)/);
  const ss = read('../src/natpf/natpf_super_shot.js').toString();
  assert.match(ss, /\$\{stadio \? markupStadio\(\) : ''\}/);
  assert.match(ss, /if \(stadio\) vestiMenu\(el\)/);
  assert.match(ss, /\(stadio && \(POSE_STADIO\[/);
  // il foglio: il menu di J solo sotto .ss.ss-stadio
  const css = read('../natpf-ss-stadio.css').toString().replace(/\/\*[\s\S]*?\*\//g, '');
  const sel = [...css.matchAll(/([^{}@]+)\{[^{}]*\}/g)].map(x => x[1].trim()).filter(s => s && !/^(from|to|\d)/.test(s) && !/^:root/.test(s) && s !== '@font-face');
  // (B97.5: le regole della partita stanno fuori dal menu, sotto html[data-ss-stile="stadio"], che c'è solo con Stadio)
  for (const s of sel) for (const p of s.split(/,(?![^(]*\))/)) if (!/font-face/.test(p)) assert.match(p.trim(), /^(\.ss\.ss-stadio|html\[data-ss-stile="stadio"\])/, `regola fuori dallo stile Stadio: ${p.trim()}`);
});

test('B97.3 Chi gioca e Pronti in J: stessi posti dei personaggi di oggi, solo camera e grafica', async () => {
  const S = await import('../src/natpf/natpf_ss_stadio.js');
  const SS = await import('../src/natpf/natpf_super_shot.js');
  // i personaggi restano dove li mette Super Shot di oggi: cambia solo l'inquadratura (striscia bianca in basso)
  for (const c of ['io', 'lui', 'ryIo', 'ryLui']) assert.deepEqual(S.POSE_STADIO.giocatore[c], SS.POSE.giocatore[c], c);
  const css = read('../natpf-ss-stadio.css').toString();
  for (const r of ['[data-schermo="giocatore"] .ss-fondo-basso', '.ss-titolo h1', '.ss-durata.primaria', '.ss-faccia.scelta', '.ss-avanti']) assert.ok(css.includes(r), r);
});

test('B97.4 Sfida un amico: Stesso schermo e Online sono i modi di sempre (split, friend), cambiano solo nomi e grafica', async () => {
  const S = await import('../src/natpf/natpf_ss_stadio.js');
  assert.deepEqual(Object.keys(S.NOMI_MODI).sort(), ['friend', 'split']);
  assert.match(S.NOMI_MODI.split, /^Sfida un amico · Stesso schermo$/); assert.match(S.NOMI_MODI.friend, /^Sfida un amico · Online$/);
  const ss = read('../src/natpf/natpf_super_shot.js').toString();
  assert.match(ss, /const nomeModo = \(stadio && NOMI_MODI_STADIO\[m\]\) \|\| \(MODI\[m\] \|\| MODI\.cpu\)\.nome;/, 'senza Stadio i nomi di sempre');
  const css = read('../natpf-ss-stadio.css').toString();
  for (const r of ['.ss.ss-stadio .ss-uno', '.ss.ss-stadio .ss-invita-codice b', '.ss.ss-stadio .ss-invita-copia']) assert.ok(css.includes(r), r);
});

test('B97.5 partita: tabellone come A e Potenza/Energia su piastre scure, solo con Stadio; i dati restano del gioco', () => {
  const css = read('../natpf-ss-stadio.css').toString();
  const R = 'html[data-ss-stile="stadio"][data-ed-striscia]';
  for (const r of [`${R} .natpf-scoreboard .sb-box`, `${R} .natpf-scoreboard .sb-points`, 'html[data-ss-stile="stadio"] .natpf-meters .meter-power.super', 'html[data-ss-stile="stadio"] .natpf-pause-btn']) assert.ok(css.includes(r), r);
  // nessun cambio a punteggio e barre: il modulo del tabellone e quello della potenza non sanno niente dello stile
  for (const f of ['../src/natpf/natpf_scoreboard.js', '../src/natpf/natpf_power_hud.js']) assert.doesNotMatch(read(f).toString(), /stadio/i, f);
});

test('B97.6 pausa come Studio: stessi pulsanti e voci di sempre, solo impaginazione e colori, solo con Stadio', () => {
  const css = read('../natpf-ss-stadio.css').toString(), html = read('../index.html').toString();
  for (const r of ['html[data-ss-stile="stadio"] #natpf-pause .natpf-pause-sheet {', '.sheet-actions button.lobby-primary', '#natpf-pause .pause-grid button']) assert.ok(css.includes(r), r);
  // la pausa resta quella del gioco: Riprendi, Torna al menu, volumi e impostazioni
  for (const d of ['data-pause="resume"', 'data-pause="menu"', 'data-audio-sliders', 'data-pause="help"']) assert.ok(html.includes(d), d);
});


test('B97.7 → B98.4 fine partita: esito, confronto in grafica sui numeri veri del gioco, dettagli a richiesta', async () => {
  const S = await import('../src/natpf/natpf_ss_stadio.js'), M = await import('../src/natpf/natpf_match_stats.js');
  // 1 game: chi vince fa 4 punti (2 vincenti, 1 ace, 1 errore dell'altro), chi perde 1 (errore in rete del vincitore)
  const partita = (mode, vince) => {
    const perde = vince === 'player' ? 'opponent' : 'player';
    const m = M.newMatch({ mode, level: mode === 'cpu' ? 'casual' : null, gamesToWin: 1 });
    M.addShot(m, { side: 'player', grade: 'PERFECT', kmh: 131 }); M.addShot(m, { side: 'player', grade: 'TOO LATE', kmh: 90 });
    M.addShot(m, { side: 'opponent', grade: 'PERFECT', kmh: 102 });
    M.addPoint(m, { winner: vince, why: 'Nice Shot!', strokes: 3 });
    M.addPoint(m, { winner: perde, why: 'Net', strokes: 4 });
    M.addPoint(m, { winner: vince, why: 'Out', strokes: 5 });
    M.addPoint(m, { winner: vince, why: 'Nice Shot!', strokes: 3 });
    M.addPoint(m, { winner: vince, why: 'Nice Shot!', strokes: 3, gameWinner: vince });
    return m;
  };
  const base = { title: 'Hai vinto!', rows: [{ name: 'Leo' }, { name: 'Omar' }] };
  // livello 1: titolo e tabellone con i nomi del gioco
  const mv = partita('cpu', 'player');
  const v = M.viewOf(mv, { names: { player: 'Leo', opponent: 'Omar' }, record: { kmh: { value: 131, mine: true } } });
  const h = S.fineStadio(base, v, { durata: 2 });
  assert.match(h, /Partita finita · Al meglio di 3/); assert.match(h, />Hai vinto!</);
  assert.match(h, /class="n v" data-lato="a">Leo<\/span><span class="g display">1<i>–<\/i>0<\/span><span class="n dx" data-lato="b">Omar</);
  // livello 2: la colonna dell'avversario viene dagli stessi contatori (viewOf.avv) e le righe sono tre, con la barra divisa
  const a = v.cols[0].sum, b = v.avv;
  assert.equal(b.points, a.lost); assert.equal(a.points, 4); assert.equal(b.points, 1);
  const cf = [...h.matchAll(/<div class="st-cf"( data-meglio="(a|b)")?><b class="display a">(\d+)<\/b><span class="m"><em>([^<]+)(?: <small>[^<]*<\/small>)?<\/em><span class="bar" aria-hidden="true">(.*?)<\/span><\/span><b class="display b">(\d+)<\/b><\/div>/g)]
    .map(x => ({ et: x[4], a: +x[3], b: +x[6], meglio: x[2] || '', barra: x[5] }));
  assert.deepEqual(cf.map(x => x.et), ['Punti vinti', 'Colpi vincenti', 'Errori']);
  assert.deepEqual(cf[0], { et: 'Punti vinti', a: 4, b: 1, meglio: 'a', barra: '<i class="a" style="flex:4"></i><i class="b" style="flex:1"></i>' });
  assert.equal(cf[1].a, a.winners + a.aces); assert.equal(cf[1].b, b.winners + b.aces);
  const err = s => s.errors.net + s.errors.out + s.errors.whiff;
  assert.equal(cf[2].a, err(a)); assert.equal(cf[2].b, err(b));
  assert.equal(cf[2].meglio, err(a) < err(b) ? 'a' : err(a) > err(b) ? 'b' : '', 'negli errori sta meglio chi ne ha meno');
  // vanti: al massimo tre, scelti dal gioco tra le cose belle; i km/h con il record di oggi
  const vanti = [...h.matchAll(/class="st-vanto"/g)].length;
  assert.ok(vanti >= 1 && vanti <= 3, `vanti: ${vanti}`);
  assert.match(h, /data-tono="record"><span class="ic">.*?<\/span><b class="display">131<\/b><span class="t">km\/h · record di oggi</);
  assert.doesNotMatch(h, /Colpi oltre la soglia|Colpi presi al momento giusto/, 'niente frasi di spiegazione');
  // livello 3: dettagli a richiesta (pulsante), con i numeri contati
  assert.match(h, /<button type="button" class="st-f-piu" data-st-dettagli aria-pressed="false">Dettagli<\/button>/);
  assert.match(h, /data-st-pagina="confronto"/); assert.match(h, /<div data-st-pagina="dettagli"><dl class="st-det">/);
  assert.match(h, /<dt>Colpo più veloce<\/dt><dd class="display">131<small>km\/h<\/small>/);
  assert.match(h, /<dt>Colpi perfetti<\/dt><dd class="display">1<small>su 2<\/small>/);
  assert.match(h, new RegExp(`<dt>${S.nomeSuper()}</dt>`)); assert.match(h, /<dt>Ace<\/dt>/); assert.match(h, /<dt>Scambio più lungo<\/dt><dd class="display">5<small>colpi/);
  // persa: «Ha vinto Omar», il confronto premia l'altro lato
  const p = M.viewOf(partita('cpu', 'opponent'), { names: { player: 'Leo', opponent: 'Omar' }, record: { kmh: { value: 150, mine: false } } });
  const hp = S.fineStadio(base, p, { durata: 1 });
  assert.match(hp, /Partita finita · 1 game/); assert.match(hp, />Ha vinto Omar</); assert.match(hp, /class="n dx v" data-lato="b">Omar/);
  assert.match(hp, /<div class="st-cf" data-meglio="b"><b class="display a">1<\/b>/); assert.doesNotMatch(hp, /record di oggi/);
  // stesso schermo: quattro righe (anche i km/h dei due), niente vanti; nei dettagli i numeri dei due giocatori
  const sp = M.viewOf(partita('split', 'opponent'), { names: { player: 'Leo', opponent: 'Omar' } });
  const hs = S.fineStadio({ rows: [] }, sp, { durata: 1 });
  assert.equal(sp.avv, null);
  assert.match(hs, />Ha vinto Omar!</); assert.equal([...hs.matchAll(/class="st-cf"/g)].length, 4); assert.doesNotMatch(hs, /st-vanto/);
  assert.match(hs, /<b class="display a">131<\/b><span class="m"><em>Colpo più veloce <small>km\/h<\/small><\/em>.*?<b class="display b">102<\/b>/);
  assert.match(hs, /<dt>Colpo più veloce<\/dt><dd class="display">131<i class="tra">·<\/i>102<small>km\/h/);
  // computer del Player 2 della sfida online: come finiscono i punti non si sa, resta il confronto dei punti
  const g = M.newMatch({ mode: 'versus', gamesToWin: 1, guest: true });
  M.addPoint(g, { winner: 'player', strokes: 2 }); M.addPoint(g, { winner: 'opponent', strokes: 2, gameWinner: 'opponent' });
  const hg = S.fineStadio(base, M.viewOf(g, {}), { durata: 1 });
  assert.equal([...hg.matchAll(/class="st-cf"/g)].length, 1); assert.doesNotMatch(hg, /<dt>Ace<\/dt>/);
  // funzioni pure del confronto: pari senza «meglio», zero a zero con la barra vuota
  assert.doesNotMatch(S.confrontoHtml('X', 2, 2), /data-meglio/);
  assert.match(S.confrontoHtml('X', 0, 0), /<i class="v"><\/i>/);
  assert.match(S.confrontoHtml('Errori', 1, 3, { meno: true }), /data-meglio="a"/);
  // senza numeri niente pannello (resta la schermata del gioco); i nomi passano dall'escape
  assert.equal(S.fineStadio(base, null), '');
  assert.match(S.fineStadio({ rows: [{ name: '<b>' }, { name: 'X' }] }, v), /&lt;b&gt;/);
});

test('B97.7 collegata: stessi pulsanti e gestori della fine partita, nessun ritratto della card, solo con Stadio', () => {
  const ss = read('../src/natpf/natpf_super_shot.js').toString(), hud = read('../src/hud_ui.js').toString();
  const rit = read('../src/natpf/natpf_ritratti.js').toString(), css = read('../natpf-ss-stadio.css').toString();
  assert.match(ss, /if \(stadio\) globalThis\.addEventListener\?\.\('natpf:victory', fineStadio\);/);
  assert.match(ss, /removeEventListener\?\.\('natpf:victory', fineStadio\)/);
  // «Cambia personaggio» usa il pulsante Menu del gioco e poi «Chi gioca»
  assert.match(ss, /\$\('btn-return-title'\)\?\.click\(\); setTimeout\(\(\) => vai\('giocatore'\)/);
  assert.match(hud, /this\.lastVictory = w;/);
  assert.match(rit, /stadio\(\)\{ return globalThis\.document\?\.documentElement\?\.dataset\?\.ssStile === 'stadio'; \}/);
  assert.match(rit, /cardShown\(\)\{ const m = \$\('victory-modal'\); return !this\.stadio\(\) && /);
  for (const r of ['#victory-modal.st-fine .natpf-end-card {', '#victory-modal .st-ris {', '#victory-modal.st-fine .end-btns #btn-play-again {', ':has(#victory-modal.st-fine:not(.hidden)) .natpf-pause-btn']) assert.ok(css.includes(r), r);
  // i pulsanti di sempre restano nella pagina
  const html = read('../index.html').toString();
  for (const id of ['btn-return-title', 'btn-new-player', 'btn-play-again', 'victory-pill', 'victory-rematch']) assert.ok(html.includes(`id="${id}"`), id);
});

test('B97.8 coreografie di fine partita: mosse del gioco sul personaggio in campo, scena tolta fuori da MATCH_OVER', async () => {
  const THREE = await import('three');
  const F = await import('../src/natpf/natpf_ss_fine3d.js'), C = await import('../src/natpf/natpf_card_moves.js');
  assert.equal(F.scenaPer(16, 9), F.SCENE_FINE.largo); assert.equal(F.scenaPer(1, 1), F.SCENE_FINE.quadrato); assert.equal(F.scenaPer(7, 10), F.SCENE_FINE.verticale);
  const attore = () => { const root = new THREE.Object3D(); root.position.set(1, 0, 7); root.rotation.y = 0.3; return { root, pos: new THREE.Vector3(1, 0, 7) }; };
  const reazioni = [];
  const E = { phase: 'MATCH_OVER', player: attore(), opponent: attore(), camera: new THREE.PerspectiveCamera(50, 16/9, 0.1, 100),
    bodyAnimator: { triggerPointReaction: (a, t) => reazioni.push(t) } };
  const mem = new Map(), storage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  const S = F.creaFine3d(E, { vinta: true, rnd: () => 0, storage });
  assert.ok(C.CARD_MOVES.win.includes(S.mossa), 'una mossa di vittoria del gioco');
  assert.equal(reazioni.length, 0);
  assert.ok(S.applica(E, 1000));
  assert.deepEqual(reazioni, [S.mossa.base], 'la reazione del corpo della mossa (cheer, clap, sad)');
  assert.equal(E.opponent.root.visible, false, 'avversario fuori dall\'inquadratura');
  assert.ok(Math.abs(E.player.root.position.z - 9.2) < 1, 'sulla riga di fondo');
  assert.deepEqual(E.camera.position.toArray(), F.SCENE_FINE.largo.camera);
  S.applica(E, 1500);
  // fuori da MATCH_OVER si toglie da sola e rimette tutto com'era
  E.natpfFineScena = S; E.phase = 'SERVE_STANCE';
  assert.equal(S.applica(E, 2000), false);
  assert.equal(E.natpfFineScena, null); assert.equal(E.player.natpfCardPose, null);
  assert.deepEqual(E.player.root.position.toArray(), [1, 0, 7]); assert.equal(E.player.root.rotation.y, 0.3);
  assert.equal(E.opponent.root.visible, true);
  // sconfitta: una mossa di sconfitta; senza attore niente scena
  assert.ok(C.CARD_MOVES.lose.includes(F.creaFine3d({ ...E, phase: 'MATCH_OVER' }, { vinta: false, rnd: () => 0, storage }).mossa));
  assert.equal(F.creaFine3d({}), null);
  // collegata: il motore la chiama prima del disegno; Super Shot la crea solo con lo Stadio a fine partita
  assert.match(read('../src/game_engine.js').toString(), /this\.natpfFineScena\?\.applica\?\.\(this, now\);\n {4}this\.render\(\);/);
  assert.match(read('../src/natpf/natpf_super_shot.js').toString(), /engine\.natpfFineScena = creaFine3d\(engine, \{ vinta:/);
});

test('B97.9 allenamento a livelli: esercizi del gioco divisi in Base, Medio, Avanzato; gli speciali solo col telefono', async () => {
  const T = await import('../src/natpf/natpf_training.js');
  const S = await import('../src/natpf/natpf_ss_stadio.js');
  assert.deepEqual(T.LIVELLI_ALLENAMENTO.map(l => l.id), ['base', 'medio', 'avanzato']);
  const tutti = T.LIVELLI_ALLENAMENTO.flatMap(l => l.ids);
  for (const id of tutti) assert.ok(T.DRILLS.some(d => d.id === id), `esercizio del gioco: ${id}`);
  assert.equal(new Set(tutti).size, tutti.length, 'nessun esercizio ripetuto');
  for (const c of ['mouse', 'phone']){
    for (const l of T.LIVELLI_ALLENAMENTO){
      const d = T.drillsDelLivello(l.id, c), ammessi = T.drillsFor(c);
      for (const x of d) assert.ok(ammessi.includes(x), `${c} ${l.id} ${x.id}: stessi oggetti di drillsFor`);
    }
  }
  assert.equal(T.drillsDelLivello('avanzato', 'mouse').length, 0, 'col mouse niente colpi speciali');
  assert.equal(T.drillsDelLivello('avanzato', 'phone').length, 5);
  assert.deepEqual(T.drillsDelLivello('boh', 'phone'), []);
  const html = S.livelliHtml(T.LIVELLI_ALLENAMENTO.map(l => ({ ...l, voci: T.drillsDelLivello(l.id, 'mouse').map(d => d.label) })));
  assert.equal((html.match(/data-st-livello=/g) || []).length, 3);
  assert.match(html, /data-st-livello="avanzato" disabled/);
  assert.match(html, /Solo con il telefono/);
  assert.doesNotMatch(html, /data-st-livello="base" disabled/);
});

test('B97.9 collegato: Allenamento apre i livelli solo con Stadio, il livello parte con startPractice(drills) del gioco', () => {
  const ss = read('../src/natpf/natpf_super_shot.js').toString(), lobby = read('../src/natpf/natpf_lobby.js').toString();
  const css = read('../natpf-ss-stadio.css').toString();
  assert.match(ss, /startPractice\?\.\(drillsDelLivello\(/);
  assert.match(ss, /vai\('allenamento'\)/);
  assert.match(lobby, /startPractice\(drills = null\)/);
  assert.match(lobby, /drills: this\.trainingDrills \|\| null/);
  assert.match(css, /html\[data-ss-stile="stadio"\] \.coach-top \{[^}]*right: 12cqw/, 'le azioni non vanno sotto Pausa');
  assert.match(css, /html\[data-ss-stile="stadio"\] \.coach-main \{/);
  assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /\d(vw|vh)\b/);
});

test('B97.10 minigiochi in J: tessere dei minigiochi del gioco, scheda con record e medaglie, anteprima coi bersagli veri', async () => {
  const S = await import('../src/natpf/natpf_ss_stadio.js');
  const { VISIBLE_MODES, PRECISION_ZONES } = await import('../src/natpf/natpf_arcade.js');
  const html = S.minisHtml(VISIBLE_MODES, 'precision');
  assert.equal((html.match(/data-st-mini="/g) || []).length, VISIBLE_MODES.length);
  assert.match(html, /class="st-mini scelto" data-st-mini="precision"/);
  assert.match(html, /data-st-mini-gioca[\s\S]*Precision/);
  assert.equal(S.datoMini({ time: 60 }), '60 secondi'); assert.equal(S.datoMini({ balls: 10 }), '10 palle');
  const rush = VISIBLE_MODES.find(c => c.id === 'rush');
  assert.match(S.schedaMiniHtml(rush, null), /Bronzo a 250 punti/);
  assert.match(S.schedaMiniHtml(rush, { best: 700, medal: 'silver' }), /Record 700 punti · Oro a 1100/);
  // campo finto con l'interfaccia di natpf_targets.TargetField
  const scale = { v: 0, setScalar(x){ this.v = x; } };
  const F = { added: [], zones: [], cleared: 0, clear(){ this.cleared++; this.added = []; this.zones = []; }, add(t){ const T = { ...t, root: { scale: { ...scale } } }; this.added.push(T); return T; }, zone(z){ this.zones.push(z); } };
  S.anteprimaMini(F, 'rush'); assert.equal(F.added.length, 4); assert.ok(F.added.every(T => T.root.scale.v === 1 && T.move === null && T.z < 0), 'bersagli fermi e cresciuti nella metà lontana');
  const primi = F.added.map(T => [T.x, T.z]); S.anteprimaMini(F, 'rush'); assert.deepEqual(F.added.map(T => [T.x, T.z]), primi, 'sempre la stessa anteprima');
  S.anteprimaMini(F, 'precision'); assert.deepEqual(F.zones, [PRECISION_ZONES[0]]); assert.equal(F.added.length, 0);
  S.anteprimaMini(F, 'combo'); assert.equal(F.added.length + F.zones.length, 0, 'Combo: campo vuoto come in gioco');
  assert.ok(S.POSE_STADIO.minigiochi && S.POSE_STADIO['minigiochi-v']);
});

test('B97.10 collegato: Minigiochi apre la scelta solo con Stadio, Gioca usa pickChallenge del gioco senza la vecchia pagina', () => {
  const ss = read('../src/natpf/natpf_super_shot.js').toString(), lobby = read('../src/natpf/natpf_lobby.js').toString(), css = read('../natpf-ss-stadio.css').toString();
  assert.match(ss, /if \(stadio\)\{ vai\('minigiochi'\); return; \} L\?\.go\?\.\('challenges'\)/);
  assert.match(ss, /pickChallenge\?\.\(miniScelto, \{ diretto: true \}\)/);
  assert.match(ss, /VISIBLE_MODES as MINIGIOCHI/);
  assert.match(lobby, /pickChallenge\(id, \{ diretto = false \} = \{\}\)/);
  assert.match(lobby, /diretto \? this\.startWarmup\(\) : this\.go\('controller'\)/);
  for (const sel of ['#natpf-nick .nick-sheet', '.natpf-challenge-hud {', '[data-page="result"] {']) assert.ok(css.includes(sel), sel);
});

test('B97.11 progressi: 6 personaggi liberi, traguardi per gli altri 5, oggetti con le SuperCoin, mai monete per i personaggi', async () => {
  const PR = await import('../src/natpf/natpf_progressi.js');
  const { PERSONAGGI_3D } = await import('../src/natpf/natpf_personaggi3d.js');
  const { CATALOGO } = await import('../src/natpf/natpf_cosmetici.js');
  const ids = Object.keys(PERSONAGGI_3D);
  for (const id of [...PR.LIBERI, ...Object.keys(PR.TRAGUARDI_PERS)]) assert.ok(ids.includes(id), `personaggio ${id} esiste`);
  assert.equal(PR.LIBERI.length + Object.keys(PR.TRAGUARDI_PERS).length, 11);
  for (const [parte, prezzi] of Object.entries(PR.PREZZI)) for (const id of Object.keys(prezzi)) assert.ok((CATALOGO[parte] || []).some(o => o.id === id), `${parte}.${id} nel catalogo`);
  const S = PR.nuovoStato();
  assert.ok(PR.liberoPers(S, 'fulmine')); assert.ok(!PR.liberoPers(S, 'gamer'));
  assert.equal(PR.traguardoPers(S, 'gamer').riga, 'Vinci 3 partite contro il computer · 0/3');
  assert.equal(PR.statoOggetto(S, 'racchetta', 'base').stato, 'tuo');
  assert.deepEqual(PR.statoOggetto(S, 'racchetta', 'lime'), { stato: 'compra', prezzo: 100, basta: false });
  assert.equal(PR.compra(S, 'racchetta', 'lime').motivo, 'monete');
  assert.equal(PR.statoOggetto(S, 'racchetta', 'ghiaccio').stato, 'speciale');
  assert.equal(PR.compra(S, 'racchetta', 'ghiaccio').motivo, 'speciale', 'gli speciali non si comprano');
  // tre vittorie al meglio di 5 contro Leggenda, 10 perfetti e un Power shot ciascuna
  const giri = [];
  for (let i = 0; i < 3; i++) giri.push(PR.registra(S, 'partita', { modo: 'cpu', vinta: true, perfetti: 10, aure: 1, livello: 'leggenda', durata: '5' }));
  const r = giri[2];
  assert.deepEqual(giri.map(g => g.nuovi), [['perline'], [], ['gamer', 'bicolore']], 'ogni personaggio una volta sola, quando arriva il traguardo');
  assert.equal(r.monete, 40 + 20 + 10);
  assert.equal(S.monete, 210);
  assert.ok(S.sbloccati.includes('gamer') && S.sbloccati.includes('bicolore') && S.sbloccati.includes('perline'));
  assert.equal(PR.statoOggetto(S, 'abiti', 'bianco').stato, 'tuo', 'speciale del meglio di 5');
  assert.deepEqual(PR.compra(S, 'racchetta', 'lime'), { ok: true, prezzo: 100 }); assert.equal(S.monete, 110);
  assert.equal(PR.compra(S, 'racchetta', 'lime').motivo, 'gia');
  assert.equal(PR.registra(S, 'minigioco', { medal: 'gold' }).monete, 50);
  assert.equal(PR.registra(S, 'minigioco', {}).monete, 20);
  const a = PR.registra(S, 'allenamento', { completed: true, livello: 'base' });
  assert.equal(a.monete, 30); assert.deepEqual(a.nuovi, ['ricciolo']);
  assert.deepEqual(PR.registra(S, 'partita', { modo: 'split' }).nuovi, ['skater']);
  assert.equal(PR.prossimoTraguardo(S), null, 'tutto sbloccato');
  // stato da fuori: valori strani tornano quelli di partenza, oggetti e personaggi sconosciuti spariscono
  const V = PR.validaStato({ monete: -5, conti: { vittorie: 'x' }, posseduti: { racchetta: ['lime', 'nessuno', 'lime'] }, sbloccati: ['gamer', 'fulmine', 'boh'] });
  assert.equal(V.monete, 0); assert.equal(V.conti.vittorie, 0); assert.deepEqual(V.posseduti.racchetta, ['lime']); assert.deepEqual(V.sbloccati, ['gamer']);
  const mem = new Map(), storage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  assert.ok(PR.salva(S, { storage })); assert.deepEqual(PR.leggi({ storage }), PR.validaStato(S));
  assert.deepEqual(PR.leggi({ storage: { getItem: () => '{rotto' } }), PR.nuovoStato());
});

test('B97.11 collegato: lucchetti sui volti 3D, saldo nel menu, premio a fine partita, minigioco e allenamento', async () => {
  const S = await import('../src/natpf/natpf_ss_stadio.js');
  const ss = read('../src/natpf/natpf_super_shot.js').toString(), lobby = read('../src/natpf/natpf_lobby.js').toString(), css = read('../natpf-ss-stadio.css').toString();
  const h = S.premioHtml({ monete: 52, nuovi: ['gamer'], prossimo: { testo: 'Vinci 3 partite', n: 1, ob: 3, riga: 'Vinci 3 partite · 1/3' } }, { saldo: 262, nomi: { gamer: 'Gamer' }, moneta: 'SuperCoin' });
  assert.match(h, /\+52/); assert.match(h, /262/); assert.match(h, /Gamer/);
  assert.match(S.premioHtml({ monete: 20, nuovi: [], prossimo: { testo: 'Vinci 3 partite', n: 1, ob: 3, riga: 'Vinci 3 partite · 1/3' } }, { saldo: 20, nomi: {}, moneta: 'SuperCoin' }), /Vinci 3 partite/);
  assert.match(lobby, /natpf:minigioco-finito/); assert.match(lobby, /natpf:allenamento-finito/);
  assert.match(ss, /import \* as PR from '\.\/natpf_progressi\.js'/);
  assert.match(ss, /removeEventListener\?\.\('natpf:minigioco-finito', aMinigioco\)/);
  assert.match(ss, /PR\.compra\(/);
  for (const sel of ['.st-saldo', '.st-lucch', '.st-req', '.st-premio', '.rb-coin']) assert.ok(css.includes(sel), sel);
  // il pallino di chi serve segue il tabellone (nascosto nella lobby), non resta da solo sullo schermo
  assert.match(read('../natpf-round.css').toString(), /\.serving \.sb-serve \{[^}]*visibility: inherit;/);
});

test('B97.12 Classifiche e Opzioni in J: stesse pagine e controlli della lobby, solo grafica con lo Stadio', () => {
  const css = read('../natpf-ss-stadio.css').toString(), html = read('../index.html').toString();
  for (const p of ['ranking', 'options']) assert.match(html, new RegExp(`data-page="${p}"`));
  const j = 'html[data-ss-stile="stadio"].con-super-shot #title-modal';
  for (const sel of ['.lobby-row {', '.lobby-seg :is(.seg-btn, .nt-green-choice) {', '[data-page="ranking"] .ranking-list {', '.vol-row input[type="range"] {', '[data-page="options"] > * { flex-shrink: 0; }']) assert.ok(css.includes(`${j} ${sel}`), sel);
  assert.ok(css.includes('::before { content: none; }'), 'niente ✓ sulle scelte: la scelta è il segmento blu notte');
  // solo misure dello schermo (cqh/cqw), niente px, vw o vh nelle regole del B97.12
  const b12 = css.slice(css.indexOf('/* B97.12'));
  assert.doesNotMatch(b12.replace(/\/\*[\s\S]*?\*\//g, ''), /\d(px|vw|vh)\b/);
});

test('B97.13 lo stadio di J è un campo in più (solo aspetto) e si sceglie anche in Opzioni con lo Stadio', async () => {
  const { CAMPI, PALETTE_CAMPI } = await import('../src/natpf/natpf_campi.js');
  const { TEMI_CAMPI, SETTORI_STADIO } = await import('../src/natpf/natpf_campi_aperti.js');
  const { EDIZIONI } = await import('../src/natpf/natpf_edition.js');
  assert.equal(CAMPI.stadio.nome, 'Stadio'); assert.ok(PALETTE_CAMPI.stadio.campo);
  assert.equal(TEMI_CAMPI.stadio.id, 'stadio'); assert.equal(SETTORI_STADIO.lati.length, SETTORI_STADIO.fondi.length);
  assert.ok(EDIZIONI.generico.arena.ambienti.includes('stadio')); assert.ok(!EDIZIONI['torino-2026'].arena.ambienti.includes('stadio'), 'la fiera no');
  const html = read('../index.html').toString(), lobby = read('../src/natpf/natpf_lobby.js').toString();
  assert.match(html, /id="natpf-campo-row"[\s\S]*id="natpf-campo-opzioni"/);
  assert.match(lobby, /\$\('natpf-campo-opzioni'\)[\s\S]*data-campo=/, 'stessi pulsanti [data-campo] della lobby (setCampo)');
  assert.ok(read('../natpf-ui.css').toString().includes('#title-modal #natpf-campo-row { display: none; }'), 'senza Stadio la riga resta nascosta');
  assert.ok(read('../natpf-ss-stadio.css').toString().includes('html[data-ss-stile="stadio"] #title-modal #natpf-campo-row:not(.hidden) { display: flex; }'));
});

test('B97.13 guida, telefono e ospite in J; menu leggibile anche in quadrato e in verticale (solo grafica)', () => {
  const css = read('../natpf-ss-stadio.css').toString();
  const fogli = 'html[data-ss-stile="stadio"] :is(#natpf-onboarding, #natpf-phone-modal, #natpf-guest-modal, #natpf-guest-cam)';
  for (const sel of ['.natpf-sheet {', '.sheet-title {', '.sheet-kicker {']) assert.ok(css.includes(`${fogli} ${sel}`), sel);
  assert.match(css, /\.natpf-guide \.onb-ctrl \.seg-btn\[aria-pressed="true"\]/, 'la scelta Smartphone/Mouse resta visibile');
  // quadrato e verticale: saldo più basso senza la parola, tessere senza rialzo, sottotitolo di Gioca su una riga
  assert.match(css, /@container natpf \(max-aspect-ratio: 13\/9\) \{[^@]*\.st-saldo span \{ display: none; \}[^@]*:is\(\.ss-gioca, \.st-sfida\) \{ margin-top: 0; \}/);
  // (B98, richiesta dell'utente del 04/12: niente descrizioni sotto le voci del menu; prima il sottotitolo di Gioca su una
  // riga in verticale)
  assert.match(css, /\.ss\.ss-stadio :is\(\.ss-gioca, \.st-sfida\) small \{ display: none; \}/);
  assert.doesNotMatch(css, /\.ss-gioca small \{ font-size/);
  const b13 = css.slice(css.indexOf('/* B97.13'));
  assert.doesNotMatch(b13.replace(/\/\*[\s\S]*?\*\//g, ''), /\d(px|vw|vh)\b/);
});

test('B97.13d clip della guida: Super Shot dalle sue (campo di Super Shot, nessun marchio della fiera), la fiera da quelle di sempre', async () => {
  const { cartellaClip, GUIDE_CLIPS } = await import('../src/natpf/natpf_onboarding.js');
  const { EDIZIONI } = await import('../src/natpf/natpf_edition.js');
  assert.equal(cartellaClip(EDIZIONI.generico), 'guide/generico');
  assert.equal(cartellaClip(EDIZIONI['torino-2026']), 'guide');
  assert.equal(cartellaClip({ guida: { clip: '../fuori' } }), 'guide', 'solo cartelle sotto guide/');
  for (const c of ['guide', 'guide/generico']) for (const id of Object.keys(GUIDE_CLIPS)){
    const b = fs.readFileSync(new URL(`../public/${c}/${id}.jpg`, import.meta.url));
    assert.ok(b[0] === 0xff && b[1] === 0xd8 && b.length > 20000 && b.length < 400000, `${c}/${id}.jpg`);
  }
});
