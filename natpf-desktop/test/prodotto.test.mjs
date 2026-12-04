// B79.6 · due programmi Windows dallo stesso codice (src/prodotto.mjs, docs/b79/piano-separazione.md):
// «NATPF Simulator» (fiera: tutto come sempre) e il generico «Tennis Simulator» (nome, appId, cartella dei dati, canale
// degli aggiornamenti propri). Electron e Windows non servono qui.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { PRODOTTI, PRODOTTO_BASE, prodotto, prodottoDaPacchetto, prodottoDiCostruzione, eseguibile, disinstallazione, nomeInstaller, installerFisso,
  manifestoDi, versioniDi, versioneDaInstaller, erroreEdizione } from '../src/prodotto.mjs';
import { DESKTOP, staffMenu, appMenu, menuCommands, startupProblem, windowsVersion } from '../src/desktop-core.mjs';
import { UPDATES, INSTALLER_BASE, installerName, validateManifest, validateVersions, staleFiles, Updater } from '../src/aggiornamenti.mjs';
import { makeManifest } from '../scripts/manifesto.mjs';

const read = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const F = PRODOTTI.fiera, G = PRODOTTI.generico;
const sha = b => crypto.createHash('sha256').update(b).digest('hex');

test('B79.6 fiera: il programma dello stand resta quello di sempre (nome, appId, dati, firewall, installer, canale)', () => {
  assert.equal(PRODOTTO_BASE, 'fiera');
  assert.deepEqual({ nome: F.nome, appId: F.appId, pacchetto: F.pacchetto, dati: F.dati, scaricati: F.scaricati, regola: F.regola, installer: F.installer, canale: F.canale, edizione: F.edizione, stand: F.stand },
    { nome: 'NATPF Simulator', appId: 'it.natpf.simulator', pacchetto: 'natpf-simulator', dati: 'NATPF', scaricati: 'NATPF', regola: 'NATPF Simulator', installer: 'NATPF-Simulator-Setup', canale: 'windows', edizione: 'torino-2026', stand: true });
  // gli stessi valori che il programma e gli aggiornamenti hanno sempre avuto
  assert.equal(F.regola, DESKTOP.ruleName); assert.equal(F.scaricati, DESKTOP.downloadsFolder);
  assert.equal(disinstallazione(F), DESKTOP.uninstaller); assert.equal(eseguibile(F), 'NATPF Simulator.exe');
  assert.equal(F.installer, INSTALLER_BASE); assert.equal(F.canale, UPDATES.folder);
  assert.equal(manifestoDi(F), UPDATES.manifest); assert.equal(versioniDi(F), UPDATES.versions);
  assert.equal(nomeInstaller(F, '2026-11-23.1'), installerName('2026-11-23.1')); assert.equal(nomeInstaller(F, '2026-11-23.1'), 'NATPF-Simulator-Setup-2026-11-23.1.exe');
  assert.equal(installerFisso(F), 'NATPF-Simulator-Setup.exe');
  // senza dire niente si ha la fiera: un pacchetto di prima (senza natpfProdotto) resta NATPF Simulator
  assert.equal(prodotto(), F); assert.equal(prodotto(''), F); assert.equal(prodottoDiCostruzione({}), F);
  assert.equal(prodottoDaPacchetto({}), F); assert.equal(prodottoDaPacchetto(null), F); assert.equal(prodottoDaPacchetto({ natpfProdotto: 'boh' }), F);
  assert.equal(prodottoDaPacchetto({ natpfProdotto: 'fiera' }), F);
});

test('B79.6 generico: «Tennis Simulator» ha tutto suo e convive con la fiera sullo stesso PC', () => {
  assert.equal(prodotto('generico'), G); assert.equal(prodottoDiCostruzione({ NATPF_PRODOTTO: 'Generico' }), G); assert.equal(prodottoDaPacchetto({ natpfProdotto: 'generico' }), G);
  assert.throws(() => prodotto('parigi'), /prodotto sconosciuto/);
  assert.equal(G.nome, 'Super Shot'); assert.equal(G.edizione, 'generico'); assert.equal(G.stand, false);
  // niente in comune con la fiera: appId, pacchetto, eseguibile, disinstallazione, dati, file salvati, firewall, installer, canale
  for (const k of ['nome', 'appId', 'pacchetto', 'dati', 'scaricati', 'regola', 'installer', 'canale', 'agente', 'edizione']) assert.notEqual(G[k], F[k], k);
  assert.notEqual(eseguibile(G), eseguibile(F)); assert.notEqual(disinstallazione(G), disinstallazione(F));
  assert.equal(nomeInstaller(G, '2026-11-23.1'), 'Tennis-Simulator-Setup-2026-11-23.1.exe'); assert.equal(installerFisso(G), 'Tennis-Simulator-Setup.exe');
  assert.equal(manifestoDi(G), 'tennis-simulator/latest.json'); assert.equal(versioniDi(G), 'tennis-simulator/versioni.json');
  // nessun nome dell'evento nei testi del prodotto generico; nomi adatti a file, cartelle e indirizzi
  for (const [k, v] of Object.entries(G)) if (typeof v === 'string') assert.doesNotMatch(v, /natpf|nitto|atp|torino|fitp/i, k);
  assert.match(G.canale, /^[a-z0-9-]+$/); assert.match(G.installer, /^[A-Za-z0-9-]+$/); assert.match(G.dati, /^[A-Za-z0-9]+$/); assert.match(G.appId, /^[a-z0-9.]+$/);
  // stesse voci nei due prodotti (uno nuovo non ne dimentica)
  assert.deepEqual(Object.keys(G).sort(), Object.keys(F).sort());
  // di chi è un installer
  assert.deepEqual(versioneDaInstaller(G, 'Tennis-Simulator-Setup-2026-11-23.1.exe'), { build: '2026-11-23.1', parziale: false });
  assert.deepEqual(versioneDaInstaller(F, 'NATPF-Simulator-Setup-2026-11-23.1.exe.parziale'), { build: '2026-11-23.1', parziale: true });
  assert.equal(versioneDaInstaller(G, 'NATPF-Simulator-Setup-2026-11-23.1.exe'), null); assert.equal(versioneDaInstaller(F, 'Tennis-Simulator-Setup-2026-11-23.1.exe'), null);
});

test('B79.6 prepara: ogni prodotto impacchetta solo la sua edizione del gioco', () => {
  assert.equal(erroreEdizione(F, { costruita: 'torino-2026' }), null);
  assert.equal(erroreEdizione(G, { costruita: 'generico' }), null);
  assert.equal(erroreEdizione(F, { costruita: 'torino-2026', richiesta: 'torino-2026' }), null);
  assert.match(erroreEdizione(F, { costruita: 'generico' }), /è l'edizione «generico», per NATPF Simulator serve «torino-2026».*NATPF_EDIZIONE=torino-2026 npm run build/);
  assert.match(erroreEdizione(G, { costruita: 'torino-2026' }), /è l'edizione «torino-2026», per Super Shot serve «generico».*«npm run build»/);
  assert.match(erroreEdizione(F, { costruita: null }), /sconosciuta/);
  // NATPF_EDIZIONE non cambia più l'edizione di un prodotto: se dice altro ci si ferma (prima faceva un «NATPF Simulator» generico)
  assert.match(erroreEdizione(F, { costruita: 'generico', richiesta: 'generico' }), /NATPF_PRODOTTO=generico/);
  assert.match(erroreEdizione(G, { costruita: 'generico', richiesta: 'torino-2026' }), /porta l'edizione «generico»/);
  const prepara = read('scripts/prepara.mjs');
  assert.match(prepara, /prodottoDiCostruzione\(\)/); assert.match(prepara, /erroreEdizione\(PRODOTTO, \{ costruita, richiesta: process\.env\.NATPF_EDIZIONE \}\)/);
  assert.match(prepara, /natpfProdotto: PRODOTTO\.id/); assert.match(prepara, /productName: PRODOTTO\.nome/);
  assert.match(prepara, /'prodotto\.mjs'\]\) fs\.copyFileSync/, 'prodotto.mjs entra nel programma');
  assert.match(prepara, /PRODOTTO\.stand \? trailerFiles/, 'il trailer dell\'evento solo nel programma della fiera');
  assert.match(prepara, /regRaw = !PRODOTTO\.stand \? ''/, 'il registro dello stand solo nel programma della fiera');
});

test('B79.6 programma e installer prendono i nomi dal prodotto', () => {
  const main = read('src/main.mjs'), costruisci = read('scripts/costruisci.mjs'), setup = read('build/installatore.nsi');
  assert.match(main, /const P = prodottoDaPacchetto\(PACCHETTO\);/);
  assert.match(main, /const DATA = path\.join\(process\.env\.LOCALAPPDATA \|\| app\.getPath\('appData'\), P\.dati\);/);
  assert.match(main, /const RULE = P\.regola;/); assert.match(main, /disinstallazione\(P\)/); assert.match(main, /path\.join\(base, P\.scaricati\)/);
  assert.match(main, /canale: P\.canale, installer: P\.installer, agente: P\.agente, soloInstallerProprio: P\.soloInstallerProprio/);
  // i certificati dei telefoni nella cartella del prodotto (tools/lan/storage.mjs legge NATPF_DATA_DIR): per la fiera niente cambia
  assert.match(main, /if \(P\.id !== 'fiera'\)\{ process\.env\.NATPF_DATA_DIR = DATA; process\.env\.NATPF_NOME_PROGRAMMA = P\.nome; \}/);
  assert.ok(main.indexOf('process.env.NATPF_DATA_DIR = DATA') < main.indexOf("imp('tools/lan/storage.mjs')"), 'prima che il server dei telefoni parta');
  assert.ok(!/'NATPF Simulator'|"NATPF Simulator"|'NATPF'\)/.test(main.replace(/^\s*\/\/.*$/gm, '')), 'nessun nome fisso nel programma');
  assert.match(costruisci, /appId: P\.appId, productName: NOME/); assert.match(costruisci, /nomeInstaller\(P, build\)/);
  assert.match(costruisci, /NOME, EXE, DISINST: disinstallazione\(P\), REGOLA: P\.regola, DATI: P\.dati/);
  assert.match(costruisci, /'build', P\.grafica, 'installatore-lato\.bmp'/);
  for (const f of ['installatore-lato.bmp', 'installatore-testata.bmp']){
    const a = fs.statSync(new URL(`../build/${f}`, import.meta.url)), b = fs.statSync(new URL(`../build/${G.grafica}/${f}`, import.meta.url));
    assert.equal(b.size, a.size, `${f}: stesse misure di quella della fiera`);
  }
  // installer: i nomi sono voci; senza, quelli della fiera. Chiave di disinstallazione, collegamenti, firewall dal nome
  assert.match(setup, /!ifndef NOME\s+!define NOME "NATPF Simulator"\s+!define EXE "NATPF Simulator\.exe"\s+!define DISINST "Disinstalla NATPF Simulator\.exe"\s+!define REGOLA "NATPF Simulator"\s+!define DATI "NATPF"\s+!endif/);
  assert.match(setup, /!define CHIAVE "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\\$\{NOME\}"/);
  assert.match(setup, /InstallDir "\$PROGRAMFILES64\\\$\{NOME\}"/);
  assert.match(setup, /!ifdef SENZA_STAND\s+!define FINE_COMANDI "[^"\n]*"\s+!else\s+!define FINE_COMANDI "[^"\n]*pannello dello stand[^"\n]*"\s+!endif/);
  const senzaStand = /!ifdef SENZA_STAND\s+!define FINE_COMANDI "([^"\n]*)"/.exec(setup)[1];
  assert.doesNotMatch(senzaStand, /stand|ledwall|F9/);
  // fuori dai commenti e dalle voci di base, nessun «NATPF» fisso: tutto passa dalle voci
  const corpo = setup.slice(setup.indexOf('!define CHIAVE')).replace(/^;.*$/gm, '');
  assert.doesNotMatch(corpo, /NATPF/);
});

test('B79.6 menu del programma: nel generico niente pannello dello stand, e il suo nome; per la fiera niente cambia', () => {
  const o = { displays: [{ id: 1, bounds: { x: 0, y: 0, width: 1920, height: 1080 }, scaleFactor: 1 }], currentId: 1, primaryId: 1, version: '2026-11-23.1' };
  assert.deepEqual(staffMenu({ ...o, prodotto: F }), staffMenu(o)); assert.deepEqual(appMenu({ ...o, prodotto: F }), appMenu(o));
  assert.ok(menuCommands(staffMenu(o)).includes('pannello-stand')); assert.ok(menuCommands(appMenu(o)).includes('pannello-stand'));
  const sm = staffMenu({ ...o, prodotto: G }), am = appMenu({ ...o, prodotto: G });
  assert.ok(!menuCommands(sm).includes('pannello-stand')); assert.ok(!menuCommands(am).includes('pannello-stand'));
  // tutte le altre voci restano
  assert.deepEqual(menuCommands(sm), menuCommands(staffMenu(o)).filter(c => c !== 'pannello-stand'));
  assert.deepEqual(menuCommands(am), menuCommands(appMenu(o)).filter(c => c !== 'pannello-stand'));
  assert.equal(am[0].label, 'Super Shot'); assert.equal(appMenu(o)[0].label, 'NATPF');
  const testi = JSON.stringify([sm, am]);
  assert.doesNotMatch(testi, /NATPF|stand/); assert.match(testi, /Sì, chiudi Super Shot/); assert.match(testi, /Download › Super Shot/);
  assert.match(JSON.stringify(staffMenu(o)), /Sì, chiudi NATPF Simulator/); assert.match(JSON.stringify(staffMenu(o)), /Download › NATPF\)/);
  // porta occupata (i due programmi usano le stesse porte: aperti insieme, il secondo lo dice)
  const p = startupProblem('x', { port: DESKTOP.port, prodotto: G });
  assert.match(p.detail, /^Super Shot usa la porta 8443/); assert.doesNotMatch(p.detail, /NATPF/);
  assert.deepEqual(startupProblem('x', { port: DESKTOP.port, prodotto: F }), startupProblem('x', { port: DESKTOP.port }));
  assert.match(startupProblem('x', { port: DESKTOP.port }).detail, /^NATPF Simulator usa la porta 8443.*AVVIA NATPF LAN/);
});

test('B79.6 manifesto e pulizia per prodotto: canale e nome dell\'installer propri', () => {
  const base = 'https://esempio.invalid', build = '2026-11-23.1', bytes = Buffer.from('installer');
  const mf = makeManifest({ build, bytes }), mg = makeManifest({ build, bytes, file: nomeInstaller(G, build) });
  assert.equal(mf.file, 'NATPF-Simulator-Setup-2026-11-23.1.exe'); assert.equal(mg.file, 'Tennis-Simulator-Setup-2026-11-23.1.exe');
  assert.equal(mg.version, windowsVersion(build)); assert.equal(mg.sha256, sha(bytes));
  // indirizzo dell'installer nel canale del prodotto
  assert.equal(validateManifest(mf, base).url, `${base}/windows/${mf.file}`);
  assert.equal(validateManifest(mg, base, { folder: G.canale, prefisso: G.installer }).url, `${base}/tennis-simulator/${mg.file}`);
  // il generico rifiuta un manifesto che nomina l'installer della fiera (e un canale con un percorso)
  assert.throws(() => validateManifest(mf, base, { folder: G.canale, prefisso: G.installer }), e => e.code === 'manifesto' && /non è di questo programma/.test(e.detail));
  assert.throws(() => validateManifest(mg, base, { folder: '../windows' }), e => e.code === 'manifesto');
  assert.equal(validateVersions({ versioni: [mf, mg] }, base, { folder: G.canale, prefisso: G.installer }).length, 1);
  assert.equal(validateVersions({ versioni: [mf, mg] }, base).length, 2, 'la fiera come sempre: ogni .exe del suo canale');
  // pulizia della cartella degli aggiornamenti: ognuno i suoi file
  const nomi = ['NATPF-Simulator-Setup-2026-11-20.1.exe', 'Tennis-Simulator-Setup-2026-11-20.1.exe', 'Tennis-Simulator-Setup-2026-11-21.1.exe.parziale', 'storico.json'];
  assert.deepEqual(staleFiles(nomi, build), ['NATPF-Simulator-Setup-2026-11-20.1.exe']);
  assert.deepEqual(staleFiles(nomi, build, [], G.installer), ['Tennis-Simulator-Setup-2026-11-20.1.exe', 'Tennis-Simulator-Setup-2026-11-21.1.exe.parziale']);
});

test('B79.6 aggiornamenti: ogni programma legge solo il suo canale e scarica solo il suo installer', async () => {
  const bytes = crypto.randomBytes(4096), NEW = '2099-01-01.1', richieste = [];
  const file = { fiera: nomeInstaller(F, NEW), generico: nomeInstaller(G, NEW) };
  const manifesto = p => JSON.stringify(makeManifest({ build: NEW, bytes, file: nomeInstaller(p, NEW) }));
  let scambio = false;   // true: nel canale del generico qualcuno ha messo il manifesto della fiera
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x'); richieste.push(`${u.pathname} ${req.headers['user-agent']}`);
    if (u.pathname === '/windows/latest.json') return res.end(manifesto(F));
    if (u.pathname === '/tennis-simulator/latest.json') return res.end(manifesto(scambio ? F : G));
    if (u.pathname === `/windows/${file.fiera}` || u.pathname === `/tennis-simulator/${file.generico}`){ res.setHeader('content-length', bytes.length); return res.end(bytes); }
    res.statusCode = 404; res.end();
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'natpf-prodotto-'));
  const nuovo = (p, opts = {}) => new Updater({ current: '2026-11-23.1', base, dir: path.join(dir, p.id), canale: p.canale, installer: p.installer, agente: p.agente, soloInstallerProprio: p.soloInstallerProprio, retryMs: 1, ...opts });
  try {
    // generico: canale tennis-simulator/, il suo installer, il suo nome nelle richieste
    const g = nuovo(G);
    assert.equal((await g.check()).status, 'available');
    assert.equal((await g.download()).status, 'ready');
    assert.deepEqual(fs.readdirSync(path.join(dir, 'generico')).filter(n => n.endsWith('.exe')), [file.generico]);
    assert.equal(sha(fs.readFileSync(path.join(dir, 'generico', file.generico))), sha(bytes));
    assert.ok(richieste.length >= 2 && richieste.every(r => r.startsWith('/tennis-simulator/') && r.includes('Tennis-Simulator/2026-11-23.1')), JSON.stringify(richieste));
    // fiera, senza dire niente (come il programma di sempre): canale windows/, NATPF-Simulator-Setup
    richieste.length = 0;
    const f = new Updater({ current: '2026-11-23.1', base, dir: path.join(dir, 'fiera'), retryMs: 1 });
    assert.equal((await f.check()).status, 'available');
    assert.equal((await f.download()).status, 'ready');
    assert.deepEqual(fs.readdirSync(path.join(dir, 'fiera')).filter(n => n.endsWith('.exe')), [file.fiera]);
    assert.ok(richieste.every(r => r.startsWith('/windows/') && r.includes('NATPF-Simulator/2026-11-23.1')), JSON.stringify(richieste));
    // un manifesto della fiera finito nel canale del generico: rifiutato, niente da scaricare
    scambio = true; richieste.length = 0;
    const g2 = nuovo(G, { dir: path.join(dir, 'generico-2') });
    const s = await g2.check();
    assert.equal(s.status, 'error'); assert.match(s.error, /non valide/);
    assert.ok(!richieste.some(r => r.includes('.exe')));
  } finally { server.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});

test('B79.6 workflow: la fiera pubblica in windows/ con il pacchetto di Torino, il generico in tennis-simulator/ senza', () => {
  const fiera = fs.readFileSync(new URL('../../.github/workflows/natpf-windows.yml', import.meta.url), 'utf8');
  const gen = fs.readFileSync(new URL('../../.github/workflows/tennis-simulator-windows.yml', import.meta.url), 'utf8');
  const senzaCommenti = t => t.replace(/^\s*#.*$/gm, '');
  // fiera: come prima
  assert.match(fiera, /NATPF_EDIZIONE: torino-2026/); assert.doesNotMatch(senzaCommenti(fiera), /NATPF_PRODOTTO|tennis-simulator|Tennis-Simulator/);
  assert.match(fiera, /s3:\/\/\$R2_BUCKET\/windows\/latest\.json/); assert.match(fiera, /windows\/NATPF-Simulator-Setup\.exe/);
  // generico: gioco senza NATPF_EDIZIONE, programma con NATPF_PRODOTTO=generico, solo il suo canale e i suoi nomi
  const g = senzaCommenti(gen);
  assert.doesNotMatch(g, /NATPF_EDIZIONE/); assert.match(g, /NATPF_PRODOTTO: generico/);
  assert.match(g, /canale="tennis-simulator"/); assert.equal(G.canale, 'tennis-simulator');
  assert.doesNotMatch(g, /windows\/|NATPF-Simulator|novita\.txt|versioni-pubblicate|trailer/);
  assert.match(g, /exe="Tennis-Simulator-Setup-\$build\.exe"/); assert.match(g, /\$canale\/Tennis-Simulator-Setup\.exe/);
  assert.match(g, /s3:\/\/\$R2_BUCKET\/\$canale\/latest\.json/); assert.match(g, /\$base\/tennis-simulator\/latest\.json/);
  assert.match(g, /require\('\.\/dist\/edizione\.json'\)\.edizione"\)" = "generico"/);
  // gruppi di pubblicazione diversi, stessi segreti e stessa variabile (niente di nuovo da impostare)
  assert.match(fiera, /group: natpf-windows-/); assert.match(g, /group: tennis-simulator-windows-/);
  const nomi = t => [...new Set([...t.matchAll(/\$\{\{ (secrets|vars)\.([A-Z0-9_]+) \}\}/g)].map(m => `${m[1]}.${m[2]}`))].sort();
  assert.deepEqual(nomi(gen), nomi(fiera));
  // il repository è pubblico: nessun indirizzo, chiave o e-mail scritti nel workflow
  assert.doesNotMatch(gen, /https?:\/\/(?!\$\{acct\})[a-z0-9]|@[a-z0-9-]+\.[a-z]{2,}|[0-9a-f]{32}/i);
});

test('B88 workflow: il canale di Tennis Simulator si trattiene o si apre con una voce sola, la fiera non ne dipende', () => {
  const fiera = fs.readFileSync(new URL('../../.github/workflows/natpf-windows.yml', import.meta.url), 'utf8');
  const gen = fs.readFileSync(new URL('../../.github/workflows/tennis-simulator-windows.yml', import.meta.url), 'utf8');
  const voce = /^env:\n {2}TENNIS_SIMULATOR_CANALE: (aperto|trattenuto)\n/m.exec(gen);
  assert.ok(voce, 'voce TENNIS_SIMULATOR_CANALE (aperto | trattenuto) in testa al workflow');
  // il lavoro dell'installer parte solo con il canale aperto: trattenuto = niente installer, niente Artifact, niente R2
  assert.match(gen, /\n {2}canale:\n[\s\S]*?aperto: \$\{\{ steps\.stato\.outputs\.aperto \}\}/);
  assert.match(gen, /if \[ "\$TENNIS_SIMULATOR_CANALE" = "aperto" \]; then\n\s*echo "aperto=true" >> "\$GITHUB_OUTPUT"/);
  assert.match(gen, /\n {2}windows-exe:\n {4}name: [^\n]+\n {4}needs: canale\n {4}if: needs\.canale\.outputs\.aperto == 'true'\n/);
  // la pubblicazione sta tutta dentro quel lavoro (nessun altro lavoro scrive su R2)
  assert.equal([...gen.matchAll(/aws s3 cp/g)].length > 0, true);
  assert.ok(gen.indexOf('aws s3') > gen.indexOf('\n  windows-exe:'), 'R2 solo nel lavoro dell\'installer');
  // la fiera non dipende da quella voce (ha la sua, B98)
  assert.doesNotMatch(fiera, /TENNIS_SIMULATOR_CANALE|needs: canale\n/);
});

test('B98 workflow: anche la fiera si trattiene o si apre con una voce sola; Super Shot nel canale con il menu Stadio come il sito', () => {
  const fiera = fs.readFileSync(new URL('../../.github/workflows/natpf-windows.yml', import.meta.url), 'utf8');
  const gen = fs.readFileSync(new URL('../../.github/workflows/tennis-simulator-windows.yml', import.meta.url), 'utf8');
  assert.ok(/^env:\n {2}NATPF_CANALE_FIERA: (aperto|trattenuto)\n/m.test(fiera), 'voce NATPF_CANALE_FIERA in testa al workflow della fiera');
  assert.match(fiera, /if \[ "\$NATPF_CANALE_FIERA" = "aperto" \]; then\n\s*echo "aperto=true" >> "\$GITHUB_OUTPUT"/);
  assert.match(fiera, /\n {2}windows-exe:\n {4}name: [^\n]+\n {4}needs: stato-fiera\n {4}if: needs\.stato-fiera\.outputs\.aperto == 'true'\n/);
  assert.ok(fiera.indexOf('aws s3') > fiera.indexOf('\n  windows-exe:'), 'R2 solo nel lavoro dell\'installer');
  // installer di Super Shot nel canale = stessa build del sito (zip di Cloudflare): menu Stadio, controllato
  const canale = gen.slice(gen.indexOf('\n  windows-exe:'), gen.indexOf('\n  prova-exe:'));
  assert.match(canale, /env:\n\s+VITE_SS_MENU: stadio\n\s+run: \|\n\s+npm ci --no-audit --no-fund\n\s+npm run build\n\s+grep -lq 'return"stadio"\.toLowerCase\(\)' dist\/assets\/\*\.js/);
});

test('B93 workflow: l\'installer di prova di Super Shot va solo in prove/, a mano, senza toccare canali e manifesti', () => {
  const gen = fs.readFileSync(new URL('../../.github/workflows/tennis-simulator-windows.yml', import.meta.url), 'utf8');
  assert.match(gen, /workflow_dispatch:\n(?:\s*#.*\n)*\s+inputs:\n\s+prova:\n[\s\S]*?type: boolean\n\s+default: false/);
  const i = gen.indexOf('\n  prova-exe:'); assert.ok(i > gen.indexOf('\n  windows-exe:'), 'lavoro a parte, dopo quello del canale');
  const job = gen.slice(i);
  assert.match(job, /if: github\.event_name == 'workflow_dispatch' && inputs\.prova\n/);
  // (B97, 02/12: lo stile si sceglie all'avvio, di base «stadio», la nuova UI; «premium» resta possibile)
  assert.match(job, /VITE_SS_MENU: \$\{\{ inputs\.menu \|\| 'stadio' \}\}/); assert.match(job, /NATPF_PRODOTTO: generico/);
  assert.match(gen, /\n\s+menu:\n[\s\S]*?type: choice\n\s+options: \[stadio, premium\]\n\s+default: stadio\n/);
  // scrive solo prove/<file>: mai i canali (tennis-simulator/, windows/), mai latest.json o versioni.json
  const scritture = [...job.matchAll(/aws s3 cp [^\n]*/g)].map(m => m[0]);
  assert.equal(scritture.length, 1); assert.match(scritture[0], /"s3:\/\/\$R2_BUCKET\/prove\/\$prova"/);
  assert.doesNotMatch(job.replace(/#.*\n/g, '\n'), /tennis-simulator\/|windows\/|latest\.json|versioni\.json/);
  // il lavoro del canale resta com'era (parte solo con il canale aperto)
  assert.match(gen, /\n {2}windows-exe:\n {4}name: [^\n]+\n {4}needs: canale\n {4}if: needs\.canale\.outputs\.aperto == 'true'\n/);
});
