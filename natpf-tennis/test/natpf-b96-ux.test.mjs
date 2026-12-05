// B96 · Revisione UX e navigazione di Super Shot (docs/b96/LEGGIMI.md). Solo il generico: la fiera resta com'è.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import G from '../src/natpf/edizioni/generico.js';
import F from '../src/natpf/edizioni/torino-2026.js';

const src = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');

test('B96.2 schermo intero: nel generico mai da solo, solo su comando; tornando al menu si esce; fiera come sempre', () => {
  assert.equal(G.schermo.interoAutomatico, false); assert.equal(F.schermo.interoAutomatico, null);
  const scr = src('../src/natpf/natpf_screen.js');
  assert.match(scr, /if \(schermoInteroAutomatico\(\)\) this\.fullscreen\.armAuto\(\);/);
  assert.match(scr, /for \(const id of \['lobby-fullscreen', 'natpf-fullscreen', 'ss-fs-campo'\]\)\{\n\s+globalThis\.document\?\.getElementById/);
  assert.match(scr, /const FS_CONTROLS = '#lobby-fullscreen, #natpf-fullscreen, #ss-fs-campo,/);
  const html = src('../index.html');
  assert.ok(html.indexOf('id="ss-fs-campo"') > 0 && html.indexOf('id="ss-fs-campo"') < html.indexOf('id="natpf-pause-btn"'), 'pulsante in campo accanto alla pausa');
  assert.match(src('../natpf-super-shot.css'), /html:not\(\.con-super-shot\) \.ss-fs-campo \{ display: none !important; \}/);
  assert.match(src('../src/natpf/natpf_ui.js'), /if \(!schermoInteroAutomatico\(\) && FS && !FS\.desktop && FS\.frameless\) \{ try \{ FS\.exit\(\); \} catch \{\} \}/);
});

test('B96.3 passi del telefono veri, con lo stato di ciascuno; «Telefono pronto» solo a racchetta pronta', async () => {
  const { passiTelefono } = await import('../src/natpf/natpf_super_shot.js');
  const s = o => passiTelefono(o).passi.map(p => p.stato).join(',');
  assert.equal(s({}), 'ora,dopo,dopo');
  assert.equal(s({ connesso: true }), 'fatto,ora,dopo');
  assert.equal(s({ connesso: true, sensori: true }), 'fatto,fatto,ora');
  assert.equal(s({ connesso: true, sensori: true, pronto: true }), 'fatto,fatto,fatto');
  assert.match(passiTelefono({}).passi[1].testo, /Attiva i sensori/);
  assert.ok(!passiTelefono({}).passi.some(p => /Collega»/.test(p.testo)), 'niente «Collega»: sul telefono non c\'è');
  assert.equal(passiTelefono({ connesso: true, sensori: true }).riga, 'Sensori attivi: la racchetta si sta preparando…');
  assert.equal(passiTelefono({ connesso: true, sensori: true, pronto: true }).riga, 'Telefono pronto');
  const ss = src('../src/natpf/natpf_super_shot.js');
  assert.match(ss, /const telefonoPronto = \(\) => !!st\(\)\.phoneReady \|\| !!ui\?\.phone\?\.soonReady;/);
  assert.match(ss, /\} else if \(pronta && telPronto\)\{/);
  assert.match(ss, /mot\.classList\.add\('avviso'\)/);
  // sul telefono il pulsante si chiama davvero così
  assert.match(fs.readFileSync(new URL('../../site/tennis/racchetta.html', import.meta.url), 'utf8'), /Attiva i sensori/);
});

test('B96.4 stato dell\'invito con le parole di chi gioca, errori con Riprova', async () => {
  const { statoInvito, TESTO_COPIATO } = await import('../src/natpf/natpf_super_shot.js');
  assert.deepEqual(statoInvito({ fallita: true }), { stato: 'errore', testo: 'La partita non è stata creata: controlla la connessione a internet e riprova.', riprova: true });
  assert.equal(statoInvito({}).testo, 'Preparo la partita…');
  assert.match(statoInvito({ url: 'x' }).testo, /^In attesa del tuo amico: mandagli il link/);
  assert.equal(statoInvito({ url: 'x', dentro: true, nome: 'Luca' }).testo, 'Luca è entrato ✓ Sta collegando il suo telefono');
  assert.equal(statoInvito({ url: 'x', dentro: true, pronto: true, nome: 'Player 2' }).testo, 'Il tuo amico è pronto ✓');
  const e = statoInvito({ url: 'x', errore: 'rete', rete: 'waiting' });
  assert.equal(e.stato, 'errore'); assert.doesNotMatch(e.testo, /Player 2|host|room/i);
  assert.equal(TESTO_COPIATO, 'Link copiato! Invialo al tuo amico per farlo entrare nella partita.');
  const ss = src('../src/natpf/natpf_super_shot.js');
  assert.match(ss, /data-ss-copia/); assert.match(ss, /data-ss-condividi/); assert.match(ss, /navigator\?\.share\?\.\(\{ title:/);
  assert.match(ss, /if \(on\('\[data-ss-riprova\]'\)\)\{ if \(L\) L\.roomAskedAt = performance\.now\(\); engine\.createMultiplayerRoom\?\.\(\);/);
});

test('B96.5 invitato di Super Shot: parole di chi gioca, «Unisciti alla partita», sempre una via d\'uscita', async () => {
  const { testoOspite } = await import('../src/natpf/natpf_versus.js');
  const t = (s, o) => testoOspite(s, o).text;
  assert.equal(t('connecting', {}), 'Cerco la partita del tuo amico…');
  assert.equal(t('connecting', { host: 'Mario' }), 'Cerco la partita di Mario…');
  assert.equal(t('connecting', { host: 'Player 1' }), 'Cerco la partita del tuo amico…');
  assert.match(t('connecting', { net: { mode: 'guest', status: 'waiting', error: 'chiusa' } }), /^La partita del tuo amico non risponde: forse ha chiuso la pagina/);
  assert.equal(t('lobby', { phone: true }), 'Sei nella partita ✓ Ora collega il tuo telefono: ti servirà come racchetta.');
  assert.equal(testoOspite('lobby', { ready: true, host: 'Mario' }).state, 'ready');
  for (const st of ['connecting', 'invalid', 'closed', 'lost', 'lobby', 'playing']) for (const error of [null, 'chiusa', 'occupata', 'rete', 'x'])
    assert.doesNotMatch(t(st, { net: { mode: 'guest', status: 'waiting', error } }), /host|stanza|Player [12]/i, `${st} ${error}`);
  const v = src('../src/natpf/natpf_versus_ui.js');
  assert.match(v, /let line = superShot\(\) \? testoOspite\(st,/);
  assert.match(v, /data-ss-unisciti>Unisciti alla partita<\/button><button type="button" class="lobby-ghost" data-ss-ospite-home>Torna alla home<\/button>/);
  assert.match(src('../natpf-super-shot.css'), /#natpf-guest-modal\.ss-ospite:not\(\.ss-entrato\) :is\(\.natpf-setup, \.sheet-desc, \.sheet-actions, \[data-versus-board\]\) \{ display: none !important; \}/);
});

test('B96.6 telefono che apre Super Shot: si gioca sul computer o sulla TV; TV, computer e tablet giocano', async () => {
  const { eTelefono, linkPerComputer, SOLO_PC } = await import('../src/natpf/natpf_solo_pc.js');
  const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1';
  const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36';
  const TABLET = 'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 Chrome/120 Safari/537.36';
  const ANDROID_TV = 'Mozilla/5.0 (Linux; Android 12; BRAVIA 4K VH2 Build/STT1.211025.001.Z4) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36';
  const TIZEN = 'Mozilla/5.0 (SMART-TV; Linux; Tizen 7.0) AppleWebKit/537.36 SamsungBrowser/4.0 TV Safari/537.36';
  const PC = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36';
  assert.equal(eTelefono({ ua: IPHONE, coarse: true }), true);
  assert.equal(eTelefono({ ua: ANDROID, coarse: true }), true);
  for (const ua of [TABLET, ANDROID_TV, TIZEN, PC]) assert.equal(eTelefono({ ua, coarse: true }), false, ua);
  assert.equal(eTelefono({ ua: ANDROID, coarse: false }), false, 'con un mouse non è un telefono');
  assert.equal(linkPerComputer('https://x.dev/gioco/?intro=0#a'), 'https://x.dev/gioco/');
  assert.equal(linkPerComputer('https://x.dev/?room=AT-K3ZQ&role=p2&net=p2p'), 'https://x.dev/?room=AT-K3ZQ&role=p2&net=p2p', 'l\'invito resta intero');
  assert.match(SOLO_PC.titolo, /computer o sulla smart TV/);
  const ui = src('../src/natpf/natpf_ui.js');
  assert.match(ui, /if \(globalThis\.window && globalThis\.document\?\.body\) this\.soloPc = avviaSoloPc\(\);/);
  assert.match(src('../src/natpf/natpf_solo_pc.js'), /if \(ed\?\.id !== 'generico' \|\| desktop \|\| !doc\?\.body \|\| nav\?\.webdriver\) return null;/);
});

test('B96.7 tasto indietro del browser: in campo la pausa, nelle schermate un passo indietro, dal menu si esce', async () => {
  const { azioneIndietro, avviaNavigazione } = await import('../src/natpf/natpf_navigazione.js');
  assert.equal(azioneIndietro({ inCampo: true }), 'pausa');
  assert.equal(azioneIndietro({ inCampo: true, pausaAperta: true }), 'niente', 'un secondo indietro esce: niente trappole');
  assert.equal(azioneIndietro({ schermata: 'pronti' }), 'indietro');
  assert.equal(azioneIndietro({ schermata: 'menu' }), 'esci');
  assert.equal(azioneIndietro({}), 'esci');
  // simulazione: cronologia finta
  const stack = [null], ev = {};
  const win = { history: { get state(){ return stack[stack.length - 1]; }, pushState(s){ stack.push(s); }, back(){ stack.pop(); ev.popstate?.(); } },
    addEventListener(t, f){ ev[t] = f; }, removeEventListener(){} };
  const doc = { getElementById: () => ({ classList: { contains: () => true } }) };
  let inGame = false, aperta = false, vista = 'menu', indietro = 0;
  const ui = { pause: { get inGame(){ return inGame; }, get isOpen(){ return aperta; }, open(){ aperta = true; } },
    superShot: { inVista: () => true, schermata: () => vista, indietro(){ indietro++; vista = vista === 'pronti' ? 'giocatore' : 'menu'; } } };
  const N = avviaNavigazione(ui, { win, doc, ed: G });
  vista = 'giocatore'; N.tick(); assert.deepEqual(stack.at(-1), { ssVista: 'giocatore' }, 'una voce entrando nelle schermate');
  vista = 'pronti'; N.tick(); assert.equal(stack.length, 2, 'una sola voce per tutte le schermate');
  inGame = true; N.tick(); assert.deepEqual(stack.at(-1), { ssCampo: true }, 'una voce entrando in campo');
  stack.pop(); ev.popstate(); assert.equal(aperta, true, 'indietro in campo: pausa');
  inGame = false; aperta = false; N.tick();
  vista = 'menu'; N.tick(); assert.equal(stack.length, 1, 'tornati al menu con i pulsanti: cronologia pulita');
  ev.beforeunload?.({ preventDefault(){}, returnValue: null });
  N.stop();
  assert.equal(avviaNavigazione(ui, { win, doc, ed: F }), null, 'fiera: niente');
  assert.match(src('../src/natpf/natpf_pause.js'), /b\.textContent = 'Lascia la partita';/);
  assert.match(src('../src/natpf/natpf_pause.js'), /if \(superShot\(\) && !document\.getElementById\('victory-modal'\)\?\.classList\.contains\('hidden'\)\) return;/);
});

test('B96.8 telefoni noti: la prova si fa la prima volta, poi no; si rifà con un telefono nuovo, Ricalibra, Nuovo giocatore', async () => {
  const T = await import('../src/natpf/natpf_telefoni_noti.js');
  const mem = (() => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; })();
  const id = '0123456789abcdef';
  assert.equal(T.telefonoNoto(id, { storage: mem }), null, 'telefono nuovo: prova da fare');
  assert.equal(T.segnaTelefono('non-valido', { storage: mem }), false);
  assert.equal(T.segnaTelefono(id, { segno: -1, storage: mem }), true);
  assert.deepEqual({ ...T.telefonoNoto(id, { storage: mem }), at: 0 }, { segno: -1, at: 0 }, 'stesso telefono: prova fatta, verso ricordato');
  assert.equal(T.telefonoNoto('fedcba9876543210', { storage: mem }), null, 'un altro telefono no');
  const v = JSON.parse(mem.getItem(T.TELEFONI_KEY)); v[id].v = T.PROVA_VERSIONE + 1; mem.setItem(T.TELEFONI_KEY, JSON.stringify(v));
  assert.equal(T.telefonoNoto(id, { storage: mem }), null, 'prova di un\'altra versione: si rifà');
  T.segnaTelefono(id, { storage: mem }); assert.ok(T.telefonoNoto(id, { storage: mem }));
  assert.equal(T.dimenticaTelefono(id, { storage: mem }), true); assert.equal(T.telefonoNoto(id, { storage: mem }), null);
  for (let i = 0; i < 12; i++) T.segnaTelefono(i.toString(16).padStart(16, '0'), { storage: mem, now: i });
  assert.equal(Object.keys(JSON.parse(mem.getItem(T.TELEFONI_KEY))).length, T.TELEFONI_MAX, 'al più 8 telefoni');
  // trialDue: un telefono che ha già fatto la prova non la rifà
  const { trialDue } = await import('../src/natpf/natpf_trial.js');
  const pronto = { soonReady: true };
  assert.equal(trialDue({ mode: 'play', phones: [pronto] }), true);
  assert.equal(trialDue({ mode: 'play', phones: [{ ...pronto, provaFatta: true }] }), false);
  assert.equal(trialDue({ mode: 'play', split: true, phones: [{ ...pronto, provaFatta: true }, pronto] }), true, 'nello stesso schermo basta un telefono nuovo');
  assert.equal(trialDue({ mode: 'play', split: true, phones: [{ ...pronto, provaFatta: true }, { ...pronto, provaFatta: true }] }), false);
  // il verso imparato torna
  const { createTrialLearner } = await import('../src/natpf/natpf_trial_learn.js');
  const L = createTrialLearner(); L.ripristina(-1); assert.equal(L.sign, -1); L.reset(); assert.equal(L.sign, 1);
  // agganci: fine vera (non saltata) segna, Ricalibra e Nuovo giocatore dimenticano, fiera esclusa
  const tr = src('../src/natpf/natpf_trial.js'), pr = src('../src/natpf/natpf_phone_racket.js'), ui = src('../src/natpf/natpf_ui.js');
  assert.match(tr, /if \(!quick\) for \(const id of Object\.keys\(S\.players\)\) this\._phone\(id\)\?\.segnaProva\?\.\(\);/);
  // (audit per il lancio, rilievo 2: e con la stessa mano, natpf-audit-gesti.test.mjs)
  assert.match(pr, /get provaFatta\(\)\{ const n = edizione\(\)\?\.id === 'generico' \? telefonoNoto\(this\.device\?\.id\) : null; return !!n && \(!n\.mano \|\| n\.mano === this\.hand\); \}/);
  assert.match(pr, /this\.dimenticaProva\?\.\(\);   \/\/ B96\.8: «Nuovo giocatore» rifà la prova/);
  assert.match(ui, /this\.phone\?\.dimenticaProva\?\.\(\); E\.natpfPhone2\?\.dimenticaProva\?\.\(\);/);
});

test('B96.9 testi del collegamento tra i due computer senza host, stanza e Player 2 (Super Shot)', async () => {
  const { parolePartita, p2pStatusText } = await import('../src/natpf/natpf_versus.js');
  assert.equal(parolePartita('Collegato all’host ✓'), 'Collegato alla partita ✓');
  assert.equal(parolePartita('Player 2 collegato ✓'), 'Il tuo amico è collegato ✓');
  for (const mode of ['host', 'guest']) for (const status of ['waiting', 'connected', 'lost', 'connecting', 'error', 'off', 'x'])
    for (const error of [null, 'stanza', 'libreria', 'webrtc', 'unavailable-id', 'chiusa', 'occupata', 'rete', 'x'])
      assert.doesNotMatch(parolePartita(p2pStatusText(mode, status, error)), /\bhost\b|stanza|Player 2/i, `${mode} ${status} ${error}`);
});
