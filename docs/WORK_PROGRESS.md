# WORK_PROGRESS · registro dei passi (dal 04/11/2026)

Registro dettagliato dei blocchi di `docs/PIANO_LAVORI.md` (§4): per ogni passo file toccati, intervento, verifiche
con i numeri, ciò che non è verificato, commit e pacchetti. Lo stato sintetico e la prossima azione sono in
`docs/PIANO_LAVORI.md`. Qui restano i blocchi **dal 16/11/2026** (da B53.1). Archivio (solo consultazione): blocchi
B0–B52 dal 04/11 al 15/11 in `docs/archivio/WORK_PROGRESS_dal_2026-11-04_al_2026-11-15.md`; registro fino al 04/11 in
`docs/archivio/WORK_PROGRESS_fino_al_2026-11-04.md`. Le sezioni citate nei commenti del codice come «WORK_PROGRESS, «…»»
sono in uno di questi due file.

Legenda: [x] fatto, verificato e pubblicato · [~] in corso · [ ] da fare.

Modello di una voce:

```
## Bn · titolo · stato · date
Obiettivo · criterio di fine
- [x] Bn.k · cosa (commit abc1234, push sì, pacchetti <versione> | invariati)
  File: … · Verifiche: comando → numeri · Non verificato: …
```

---

## B53.1 · Rovescio «come nel video», versione 2026-11-15.1 (15/11 23:15 – 16/11 07:15 UTC)

- [x] File: `natpf-tennis/src/natpf/natpf_strokes_video.js` (nuovo), `natpf-tennis/src/player_body_animation.js`
  (svPre/svPost), `natpf-tennis/test/natpf-colpi-video.test.mjs` (nuovo, 6 test), `natpf-tennis/test/natpf-dritto-video.test.mjs`
  (due test aggiornati: il rovescio con la prova accesa ora cambia), `tools/e2e/natpf-dritto-video.mjs` (`COLPO=rovescio`,
  stato del B53 rimesso da capo, misura degli scatti con il segno dei quaternioni continuo), `docs/b53/` (documento e
  immagini), guida dello stand (riga delle Opzioni, «Vale per»), `PROJECT_MEMORY`, versione 2026-11-15.1.
- Trailer guardato: rovescio (4,5–6 s) e schiacciata (7–8 s) ci sono; servizio e volée no.
- Verifiche: test dei colpi 6/6, del B23 15/15, mascotte 3D tutti verdi; gioco 1746/1746 (al primo giro 1744: mano libera
  delle mascotte davanti agli occhi nel finale a due mani e salto di 33 cm, corretti); controllo rapido sito 275/275,
  desktop 51/51, LAN 13/13, build; `natpf-dritto-video` 50/58 al primo giro (scatto della racchetta 740 mm, scatti della CPU
  fuori dallo swing, falso scatto di 4 rad della misura), poi **54/58 con gli stessi 4 rossi della 14.9** (verificato
  facendo girare la prova su una copia della 14.9: 54/58). Fogli del rovescio guardati (camera di gioco e ravvicinata).
- Non verificato: telefono vero, ledwall, scheda video vera; il giudizio sul rovescio spetta all'utente.

## B53.2 · Schiacciata «come nel video», versione 2026-11-15.2 (16/11, 07:15–07:40 UTC)

- [x] File: `natpf_strokes_video.js` (voce `smash`; mano per posa `hands`, salto per colpo `hop`, `racket.fin` facoltativo),
  `test/natpf-colpi-video.test.mjs` (+3), `test/natpf-dritto-video.test.mjs` (la schiacciata non è più «immutata»),
  `tools/e2e/natpf-dritto-video.mjs` (`COLPO=schiacciata`: pallonetto con `flight`/`landZ`, secondo colpo dello scambio),
  `docs/b53/` (§3 e immagini), guida, versione 2026-11-15.2.
- Trailer (7–8 s) guardato fotogramma per fotogramma: salto con il braccio libero verso la palla, racchetta dietro la
  testa, colpo in aria, atterraggio a braccia aperte. Picco delle corde della schiacciata a 0,36 dello swing (sonda).
- Verifiche: test dei colpi 9/9 e del B23 13/13, mascotte 3D verdi; controllo rapido gioco 1749/1749, sito 275/275,
  desktop 51/51, LAN 13/13, build; `natpf-dritto-video` 54/58 (i 4 rossi della 14.9); fogli della schiacciata 4/4,
  guardati (camera di gioco e ravvicinata). Salto alzato da 10 a 14 cm dopo aver guardato i fogli.
- Installer e zip della 2026-11-15.1 verificati (vedi traccia).
- Non verificato: telefono vero, ledwall; il salto parte dopo l'impatto (nel trailer il colpo è in aria): scelta dovuta
  al vincolo della racchetta del motore all'impatto.

## B52.1 · App Android 1.0.1: si chiudeva su «Inquadra il QR del PC» (16/11/2026, 08:10–08:25 UTC, urgente)

- [x] Segnalazione dell'utente: toccando «Inquadra il QR del PC» l'app 1.0.0 si chiudeva da sola. Lavoro del B53.3
  sospeso (resta nel working tree, non committato).
- Causa trovata nell'APK: `CaptureManager` di `zxing-android-embedded` 4.3.0 richiama `androidx.core.content.ContextCompat`
  e `androidx.core.app.ActivityCompat` (permesso della fotocamera), il POM della libreria porta solo `zxing:core`, l'app
  non usava AndroidX: `dexdump` della 1.0.0 = 0 classi `androidx` → `NoClassDefFoundError` all'apertura del lettore.
- File: `natpf-android/app/build.gradle` (`androidx.core:core:1.6.0`, 1.0.1 / codice 2), `MainActivity.java` (`ScanOptions`
  e `ScanIntentResult` al posto di `IntentIntegrator`, avviso se il lettore non si apre), `natpf-android/controlla-classi.mjs`
  (nuovo), `.github/workflows/natpf-android.yml` (controllo dopo la build), `docs/b52/app-android.md` §5, guida 8.9
  (aggiornare l'app, usare la 1.0.1), CLAUDE.md (comando).
- Verifiche: `controlla-classi.mjs` sulla 1.0.0 → rosso con esattamente le due classi; sulla 1.0.1 → verde (1128 classi
  nell'APK, 1659 richiamate, 3 tollerate da `IntentIntegrator`/`ScanContract` non usate); test di unità 4/4; lint 0 errori;
  `apksigner`: certificato `a1c16e0b…2e1d` (chiave dello stand), `versionCode` 2; `natpf-app-android` 5/5; sito 275/275.
  APK 679.677 B, sha256 `fe332244e4609538fd1083072f69e43ad6f2f9b1f2a308b26ea3aa6c56cc96a7`, consegnato all'utente.
- Non verificato: telefono vero (fotocamera, permesso, lettura del QR). Gioco e pacchetti del gioco invariati (2026-11-15.2).

## B52.2 · App Android 1.0.2: schermo vuoto senza il certificato NATPF (16/11/2026, 08:30–08:45 UTC, urgente)

- [x] Segnalazione dell'utente con la 1.0.1: QR del PC dello stand (rete locale `192.168…`), sul telefono solo l'app →
  «App fissata» in alto e poi niente. Prima di questo: workflow Android con le chiavi R2 ripulite (`53333aa`), 1.0.1
  pubblicata su R2.
- Causa (dal codice, verificata in Chromium): certificato del PC (`tools/lan/certificato.mjs`) non attendibile senza il
  certificato NATPF sul telefono → la WebView annullava in silenzio; `onPageFinished` della pagina d'errore fissava
  l'app e nascondeva l'avviso (anche quello di rete, dalla 1.0.0).
- File: `RacketLink.java` (`trustStandCertificate`, `isLocalIpv4`), `RacketLinkTest.java` (+1), `MainActivity.java`
  (`onReceivedSslError`, `onReceivedHttpError`, `onPageStarted`/`pageFailed`, `onConsoleMessage`, versioni e ultimo errore
  nella schermata dello staff, avviso azzerato a ogni QR), `app/build.gradle` (1.0.2 / 3),
  `tools/e2e/natpf-app-certificato.mjs` (nuovo), `docs/b52/app-android.md` §6, guida 8.9.
- Verifiche: `natpf-app-certificato` 7/7 (senza «Procedi» `ERR_CERT_AUTHORITY_INVALID`; con «Procedi» pagina vera,
  `isSecureContext`, `wss` + WebRTC, sensori, colpo al PC, nessun errore); unità 5/5; lint 0 errori; `controlla-classi`
  verde; `apksigner` certificato `a1c16e0b…2e1d`, `versionCode` 3; `natpf-app-android` 5/5. APK 680.905 B, sha256
  `99902fa99644735e91221255138cdb1c65543e0c86e72beedcd936f1c291439f`, consegnato.
- Non verificato: telefono vero; che la WebView ricordi la scelta anche per la `wss` è dalla documentazione e dal
  meccanismo comune di Chromium, provato solo in Chrome.

## B54 · Nome del giocatore scritto sul telefono, versione 2026-11-16.1 (16/11/2026, 11:00–13:30 UTC)

- [x] Richiesta dell'utente (16/11): il visitatore scrive il suo nome sul telefono prima di «Sono pronto», per ogni telefono
  abbinato e a ogni partita (era stato chiesto anche all'altro agente con l'app 1.0.3: non fatto). Decisioni (domande a
  scelta): facoltativo con «Salta» in alto a destra, prima di «Sono pronto», campo vuoto per un giocatore nuovo e nome di
  prima nella rivincita, filtro delle parolacce + correzione dello staff dal PC. Documento `docs/b54/nome-dal-telefono.md`.
- File: `site/js/tennis/player-name.js` (nuovo: regole del nome e filtro, usate da telefono e computer), `phone-screen.js`
  (`nameOnMsg`, `nameSubmit`, `#nameBox` in `phoneView`), `phone-touch-lock.js` (`nameTap`), `racchetta.js` e
  `racchetta.html` (schermata «Come ti chiami?», `dev` con `nm 1`), `link.js` (messaggio `nm` → `name`, `device.names`);
  gioco: `natpf_ready_go.js` (richiesta, risposta, dove va il nome, chip «scrive il nome», registro senza il nome),
  `natpf_phone_racket.js` (`offerName`, `_sendName`, `_onName`, `asksName`), `natpf_events.js` (regole da
  `player-name.js`), `natpf_scoreboard.js` e `natpf_ui.js` (nome al posto di «Tu»); prove `natpf-b54-nome.test.mjs` (9),
  `tools/test/b54-nome-telefono.test.mjs` (5), `phone-link-fast.test.mjs`, `tools/e2e/natpf-nome-telefono.mjs` (nuovo),
  `natpf-fiera-telefoni.mjs` e `natpf-flusso-tocchi.mjs` aggiornati; guida (3, 8.4), memoria, versione 2026-11-16.1.
- Correzioni durante il passo: nomi azzerati rientrando sulla pagina dopo un foglio dello staff (ora solo uscendo);
  «tolta» mandata anche alle pagine di prima (ora solo a chi aveva la richiesta); pulsanti dello staff nascosti sul
  telefono dello stand durante il nome (trovato da `natpf-fiera-telefoni`, 65/66 → 66/66); nella prova del telefono la
  gravità finta al contrario faceva rifare la calibrazione al terzo tocco (voto del segno, motion-sign.js: prova, non gioco).
- Verifiche: gioco 1761/1761, sito 280/280, LAN 13/13, desktop 51/51, build; `natpf-nome-telefono` 20/20 (misure a
  390 × 844: «Salta» in alto a destra, «Conferma» fino a 404 px; con la tastiera, 390 × 470: tutto in vista);
  `natpf-fiera-telefoni` 66/66 (nome scritto in fiera, tabellone «Giulia», «Bella sfida, Giulia!» su una riga a 1920×1080,
  1280×720 e 720×720, stesso schermo con «Anna» e un «Salta»); `natpf-flusso-tocchi` FLOW=fiera 20/20 (al massimo 2 clic e
  2 tocchi per visitatore, prima 1 tocco) e FLOW=fiera-due 13/13 (al massimo 4 tocchi a coppia, prima 2).
- Filtro: 70 nomi veri passano, 42 parole da bloccare no; limite noto: cognomi rari come «Merdani» (li scrive lo staff).
- Non verificato: telefono vero (tastiere di Android e iPhone, app 1.0.3 con la tastiera aperta), ledwall.
- Pacchetti (commit `3135a0d`): installer 2026-11-16.1 dal link fisso = `latest.json` (128.155.172 B, sha256 `d9ee30a7…4eab50`);
  zip Cloudflare 23.951.030 B, sha256 `6be7b8d3…7e98d04b6`, provato estratto, consegnato. GitHub verde (tre workflow).

## B54.1 · Telefoni dello stand con la pagina di prima, versione 2026-11-16.2 (16/11/2026, 13:10–14:30 UTC)

- [x] Foto dell'utente: telefono dello stand senza la richiesta del nome. Causa: il telefono si ricollega dopo
  l'aggiornamento del PC senza ricaricare la pagina (pagina di prima, niente `dev nm 1`). File: `natpf_phone_racket.js`
  (`_sendBuild`, messaggio `bv`), `racchetta.js` (`buildReload`: fuori dalla partita, una volta per versione, con
  `pageGoing`), prove `natpf-b54-nome.test.mjs` (+1) e `natpf-nome-telefono.mjs` (+3), guida 3, documento B54 §4, versione.
- Verifiche: gioco 1762/1762, sito 280/280 (dopo aver rimesso la riga di `case 'ph'` come la vuole il test del B46),
  LAN 13/13, desktop 51/51, build; `natpf-nome-telefono` 23/23.
- Non verificato: telefono vero; la ricarica nell'app (WebView) e il ricollegamento dello stand dopo la ricarica sono
  quelli già provati per la pagina ricaricata (`natpf-fiera-telefoni`), non questo caso preciso.
- Pacchetti 16.2: installer = `latest.json` (sha256 `f0e95275…137a`), zip `768829c0…1bba` provato estratto, consegnato.

## B53.5 · Voce «Movimenti come nel video», versione 2026-11-16.3 (16/11/2026)

- [x] File: `natpf-tennis/index.html` (etichetta e `aria-label`), `natpf_forehand_video.js` (avvisi), prove
  `natpf-dritto-video-opzione.test.mjs` e `natpf-dritto-video.test.mjs`, `tools/e2e/natpf-dritto-video.mjs` (riga delle
  Opzioni), guida, `docs/b53/colpi-dal-video.md` §5, versione. Stessa chiave salvata (`natpf-tennis.drittoVideo`).
- Verifiche: gioco 1762/1762, sito 280/280, LAN 13/13, desktop 51/51, build. Non rifatta `natpf-dritto-video` nel browser
  (cambia solo la scritta; la riga delle Opzioni si controlla lì).
- Pacchetti 16.3: installer = `latest.json` (sha256 `61f14209…13e3`), zip `6b728776…8a37` provato estratto, consegnato.

## B53.4 · Servizio «come nel video», versione 2026-11-16.4 (16/11/2026)

- [x] File: `natpf_strokes_video.js` (voce `serve`; durante una reazione la posa si chiude sotto l'1 %), prove
  `natpf-colpi-video.test.mjs` (+2, tipi e sequenza aggiornati) e `natpf-dritto-video.test.mjs` (sequenza), documento B53 §6,
  guida, versione.
- Sonda: swing del servizio 0,352 s, parte da 0,063 s (l 0,18) anche per la CPU; la posa della preparazione resta quasi a
  zero, quindi niente gambe piegate dentro lo swing (scelta: il lancio resta quello di sempre).
- Verifiche: gioco 1764/1764, sito 280/280, LAN 13/13, desktop 51/51, build. Non fatti: fogli nel browser del servizio,
  `natpf-dritto-video` nel browser.
- Pacchetti 16.4: installer = `latest.json` (128.161.534 B, sha256 `95bce704…f31b`), zip 23.951.506 B (sha256 `0122f717…85f8`)
  provato estratto, consegnato. GitHub verde sui tre workflow.

## B54.2 · Niente tastiera del PC con «Nuovo giocatore», versione 2026-11-16.5 (16/11/2026)

- [x] `natpf_new_player.js` (`phoneAsksName`: partita, telefono collegato che sa chiedere il nome → niente
  `askNickname`), prova in `natpf-b54-nome.test.mjs`, guida, documento B54 §5. Gioco 1765/1765.
- Worker del registro: stato pubblico `{"registro":"pronto","spazio":true,"chiave":true,"formato":2}`: già alla versione
  del B36.0, non va ricaricato.

## B55 · Torna alla versione di prima, versione 2026-11-16.6 (16/11/2026)

- [x] File: `natpf-desktop/src/aggiornamenti.mjs` (storia, versione di prima, `prefetchPrevious`, `rollback`), `main.mjs`,
  `preload.cjs`, `desktop-core.mjs` (azione `rollback`), `scripts/versioni.mjs` e `versioni-pubblicate.json` (nuovi),
  `.github/workflows/natpf-windows.yml` (passo 5: `windows/versioni.json`), `natpf-tennis/src/natpf/natpf_updates.js`
  (pulsante con conferma), prove (desktop +5, gioco +2), guida 8.10, documento B55, memoria, versione.
- Verifiche: gioco 1767/1767, sito 280/280, LAN 13/13, desktop 56/56, build; bash del passo del workflow controllato
  (`bash -n`), `versioni.mjs` provato con l'elenco del bucket finto. Non provati: Windows vero, `prova-linux.mjs`.

## Registro di Torino: partite, trofei ritarati (versione 2026-11-16.7), direzione ferma (16/11/2026)

- [x] Letto lo scarico del Worker dell'utente con `scripts/registro/riassunto.mjs` (587 partite) e uno script dei trofei
  (nella cartella di lavoro della sessione; calcolo descritto in `docs/b36/misure-torino.md` §4).
- File: `natpf_trofei.js` (soglie di 5 trofei), `test/natpf-b40-trofei.test.mjs` e `natpf-b40-card.test.mjs` (esempi alle
  soglie nuove), `docs/b36/misure-torino.md` (nuovo), `docs/b40/fine-partita-v2.md` §3.1, registro dei prodotti, versione.
- Verifiche: gioco 1768/1768, sito 280/280, LAN 13/13, desktop 56/56, build.
- Non verificato: i contatori ricostruiti dal registro sono un'approssimazione di quelli del gioco.

## B65 · Classifica di oggi a fine partita, versione 2026-11-17.4 (17/11/2026)

- [x] Richiesta dell'utente e decisioni (solo chi vince nello stesso schermo; dopo la card per 8 s): `docs/b65/classifica-fine.md`.
- File: `natpf_classifica_fine.js` (nuovo), `natpf_events.js` (`MATCH_KEEP` 3000, `recordSplitWin`, CSV), `natpf_ui.js`,
  `natpf-ui.css`, `tools/e2e/th.mjs` (spenta nelle prove), prove `natpf-b65-classifica-fine` (5) e
  `tools/e2e/natpf-classifica-fine.mjs` (11).
- Verifiche: gioco 1820/1820, sito 282/282, build; nel browser classifica-fine 11/11; lob-drop 136/137: il controllo dei
  piedi in corsa (3,08 % contro 3 %) fallisce uguale sulla 17.3 (`1633240`, provata in una copia a parte): non è di oggi.
- Non verificato: ledwall, programma Windows vero.

## B63 + B64 · Mascotte 3D (anteprima) e ridondanze tolte, versione 2026-11-17.4 (17/11/2026)

- [x] B63 (`docs/b63/mascotte-3d.md`): `natpf_card_moves.js` (nuovo), `natpf_ritratti.js`, `player_body_animation.js`
  (reazione `sad`), `hud_ui.js`; interruttore spento di base; anteprima `tools/e2e/natpf-mascotte-3d-anteprima.mjs`
  (sei fogli, `docs/analisi/mascotte-3d-anteprima.webp`); prova `natpf-b63-mascotte-3d` (6). Interruttore per spegnere le
  GIF (`natpf-tennis.mascotteGif`), usato dalla prova dei ritratti 3D (prima 22/24 nel server di sviluppo per le GIF, ora 24/24).
- [x] B64 (`docs/b64/ridondanze.md`): `index.html`, `natpf_rematch.js`, `natpf_lobby.js`, `natpf_kiosk.js`, `natpf-ui.css`;
  prove `natpf-b47-rivincita` (aggiornata), e2e chi-gioca, lob-drop, b47-fiera aggiornate.
- [x] Salvaschermo spento di base nel server di sviluppo e in `tools/e2e/th.mjs` (copriva le prove ferme nel menu).
- Verifiche: gioco 1815/1815, sito 282/282; nel browser l'elenco nella voce della traccia.
- Non verificato: mascotte 3D sul PC dello stand (GPU vera), ledwall.

## B62 · Salvaschermo e analisi delle ridondanze, versione 2026-11-17.3 (17/11/2026)

- [x] Richiesta dell'utente: «dopo un periodo di inattività sul ledwall vorrei mettere un finto gameplay in loop.
  Inattività di almeno 1 minuto che si sblocca come screensaver». Documento `docs/b62/salvaschermo.md`.
- File: `natpf_screensaver.js` (nuovo), `natpf_ui.js`, `natpf_kiosk.js`, `index.html` (voce «Salvaschermo» del pannello),
  `natpf-ui.css`; prove `test/natpf-b62-salvaschermo.test.mjs` (8), `tools/e2e/natpf-salvaschermo.mjs` (21); prove dello
  stesso schermo b20 e b25 con il pannello a diciannove voci; versione 2026-11-17.3.
- [x] Analisi delle ridondanze (richiesta dell'utente: fascia ripetuta): `docs/analisi/ridondanze-2026-11-17.md`; nessun
  cambiamento, proposte da approvare.
- Verifiche: gioco 1808/1808, sito 282/282; nel browser salvaschermo 21/21, stand-layout 8/8 (1024×600 e 1920×540, rapide),
  solo-mouse 42/42, pannello-partita 25/25, stesso-schermo-b25 57/57, stesso-schermo-b20 52/52; LAN 13/13, desktop 56/56, build.
- Non verificato: ledwall e programma Windows vero (qui il disegno è senza GPU), telefoni veri appoggiati sul tavolo.

## B61 · Collaudo dello stand del 17/11, versione 2026-11-17.2 (17/11/2026)

- [x] Segnalazioni dell'utente (foto del ledwall, stesso schermo, Lob & Drop): due Lob a fine partita, mascotte ferme,
  dritto e rovescio invertiti a volte, anello a terra non per tutti e due, TORINO capovolto. Documento `docs/b61/collaudo-17-11.md`.
- File: `natpf_mascotte.js` (personaggio dalla card, sempre animate, `mascotMove`), `natpf_end_card.js` (`data-move`),
  `hud_ui.js`, `natpf-hud.css` (giri della figura), `natpf_split.js` + `natpf_arena.js` (`viewFrom`), `natpf_shot_feedback.js`
  (`onSplitFeedback`, `_ring`, `_flash` con l'attore) + `natpf_ui.js`, registro `pl` (`registro_registratore.js`,
  `registro_formato.js`, `cloudflare/registro-worker.js`, `scripts/registro/riassunto.mjs`); versione 2026-11-17.2.
- Misura delle 20 animazioni (cambio dei pixel tra fotogrammi): metà sotto il 2%, spostamento 1–4 px su 320; salti 56–61 px.
- Verifiche: gioco 1800/1800 (nuovi: `natpf-stand-17-11` 4, `natpf-b58-mascotte` +2, registro +1, riassunto +1), sito
  282/282, LAN 13/13, desktop 56/56, build (22 file in `dist/media/mascotte`); nel browser `natpf-fine-partita` 68/68,
  `natpf-stesso-schermo-b25` 57/57 (schermata con TORINO dritto nelle due metà e l'anello del Player 2).
- Pacchetti (`d8183f1`): installer 131.379.955 B, sha256 `f3788fa9…ca2d` (= `latest.json`); zip 23.955.734 B, sha256
  `a0fc630f…f89a`, provato estratto. Prova `natpf-fine-partita` con `FRAMES=cartella` per i fotogrammi dell'anteprima.
- Non verificato: ledwall, Windows vero con «riduci movimento», telefoni veri; dritto e rovescio non riprodotto.

## Versione 2026-11-17.1 (17/11/2026): B59, B60 e correzioni

- B59 conto «Allenati un po'!» (`docs/b59/conto-allenati.md`); B60 km/h dei colpi nel registro (`docs/b60/kmh-dei-colpi.md`).
- Correzioni: `natpf_rematch.rematchAutoLine` («tra 11 s»); `phone-touch-lock` + `racchetta.js` (blocco sopra
  «Riattiva i sensori» e il velo); `natpf_new_player.afterPhoneReset` («Nuovo giocatore» con i gesti).
- Prove nel browser: scambi-di-prova 32/32, flusso-tocchi 5/5, fiera-telefoni 66/66, nuovo-giocatore 32/32 (Giocando) e
  29/29 (gesti), rally 10/10, phone-keep 13/13, mano-sicura 17/17, servizio-lancio 17/17, servizio-scelta 18/18,
  solo-mouse 42/42, stesso-schermo-b25 55/55, pannello-partita 25/25, telefono-bloccato 12/12, nome-telefono 23/23,
  fine-partita 66/66, fogli del servizio 4/4.

## B60 · km/h dei colpi nel registro e correzione della rivincita (17/11/2026)

- [x] `registro_registratore.js` (`_kmhColpo`, aggancio a `natpf_match_stats.shot`), `scripts/registro/riassunto.mjs`
  (sezione «Velocità dei colpi», `_kmhMax`), `docs/b60/kmh-dei-colpi.md`.
- [x] `natpf_rematch.rematchAutoLine`: margine di 1e-6 s nell'arrotondamento (10000,000000002 ms diceva «tra 11 s»).
- [x] Prove: gioco 1791/1791 (registro +1, riassunto +1, rivincita +3 controlli), sito 280/280.

## B59 · conto alla rovescia «Allenati un po'!» prima degli scambi di prova (17/11/2026)

- [x] `natpf_prematch.js` (`TRIAL_COUNT`, `prematchTexts`, `beginTrial`, `cancelTrial`; a zero «Allenati un po'!»
  `style-start` e `cue('go')`), `natpf_trial.js` (fase `count`, scritta nascosta durante il conto), `natpf_trial_learn.js`
  (`TRIAL.afterCount` 1,2 s), `site/js/tennis/phone-screen.js` (`countFlash` con `trial`).
- [x] Prove: `natpf-b59-conto-prova` 5/5; aggiornati i tempi di `natpf-b43-pannello-partita`, `natpf-b47-conto`,
  `natpf-giocando-revisione` (4), `natpf-scambi-di-prova` (3) con `COUNT_MS`/`COUNT_EXTRA_S`; `phone-screen` +3 controlli.
  Gioco 1789/1789, sito 280/280, build.
- Non provato: telefoni veri, ledwall. Prove nel browser in corso.

## B58 · mascotte senza velo, versione 2026-11-16.11 (17/11/2026)

- [x] `docs/b58/fondo-trasparente.py`: alfa sotto 20/255 a zero sul fondo e sul bordo (4 GIF di Lob con il fondo a
  248–249 lasciavano un velo sul 60 % dell'immagine, visibile come riquadro sulla card). Rifatte le 20 dalle GIF del commit
  `9d48127`: velo 0 % in tutti i fotogrammi, figura identica (0,00 % di pixel cambiati con alfa sopra 128), 136–181 KB.
- [x] Prove: gioco 1784/1784, sito 280/280, LAN 13/13, desktop 56/56, build, `natpf-fine-partita` 66/66.

## B58 · mascotte nella card, versione 2026-11-16.10 (16/11/2026)

- Richiesta dell'utente dopo la 16.9: «devono essere l'immagine del personaggio a sinistra, non sopra la schermata della
  vittoria; dentro la card». La 16.9 era già su R2 quando è arrivata (workflow finito alle 23:10, annullo rifiutato).
- [x] `natpf_mascotte.js` (`mascotPlan`, `withMascots`, `takeFor`, `mountMascots`), `natpf_end_card.js` (`cardHtml`:
  `img.card-mascot` nella finestra del personaggio), `hud_ui.js`, `natpf_ritratti.js` (niente 3D sulle card con la
  mascotte), `natpf-hud.css`; tolto `#victory-mascot` da `index.html`.
- [x] Prove: `natpf-b58-mascotte` 13/13, `natpf-fine-partita` 66/66 (mascotte nella finestra a sette misure, due nello
  stesso schermo).

## B58 · Lob e Drop a fine partita (solo fiera), versione 2026-11-16.9 (16/11/2026)

- [x] Materiale: 20 GIF dell'utente (320×320, 10 fotogrammi, fondo bianco) → WebP animati con il fondo trasparente,
  150–210 KB, 3,6 MB in tutto (`docs/b58/fondo-trasparente.py`); controllo a occhio dei 200 fotogrammi su fondo blu
  (`lob-win-01` 6–8: due o tre punti chiari vicino alla visiera).
- [x] Codice: `src/natpf/natpf_mascotte.js` (nuovo), `src/hud_ui.js`, `src/natpf/natpf_ui.js`, `index.html`
  (`#victory-mascot`), `natpf-hud.css`, `scripts/pacchetto-cloudflare.mjs` (`FIERA_ONLY`).
- [x] Prove: `natpf-b58-mascotte` 11/11, `pacchetto-cloudflare-zip` +1, gioco 1783/1783, sito 280/280, build,
  `tools/e2e/natpf-fine-partita.mjs` 66/66 (+10). Zip Cloudflare con le mascotte 28,32 MB (rifiutato), senza 23,95 MB.
- Non provato: programma Windows vero, ledwall, «riduci movimento» in un browser vero.

## B56 + B57 · anticipo dei colpi (fiera) e chi vince sopra a fine partita, versione 2026-11-16.8 (16/11/2026)

- [x] B56: `natpf_phone_racket.js` (`ANTICIPATION_S` 0,1 s, `anticipationFor`: solo in modalità fiera), prova
  `natpf-b56-anticipo` 2/2, analisi in `docs/b36/misure-torino.md` §5.
- [x] B57: `natpf_end_card.js` (`splitOrder`), `natpf-hud.css`, prove `natpf-b40-card` (+1) e `tools/e2e/natpf-fine-partita.mjs`
  56/56, documento `docs/b57/`.
- Verifiche: vedi la voce della traccia (suite complete prima del commit della versione).


## B66 · Registro dello stand: sensori, calibrazione, prestazioni, precisione dei gesti, rete e blocco del telefono · [x] · 18/11/2026

- [x] Telefono: `site/js/tennis/phone-stats.js` (nuovo), `racchetta.js` (stato `st` con `sq`, `lc`, `ap`; `dev` con `av`;
  colpo con `gw`), `swing-message.js` (`mg`, `gw`), `swing-detect.js` (`margin`, solo misura), `link.js` (`app`).
- [x] App NATPF Racchetta **1.0.4** (codice 5): `PhoneStatus.java` (nuovo, solo numeri), `MainActivity.java`
  (`Bridge.stato()`, schermi spenti), test `PhoneStatusTest` (4).
- [x] Gioco: `registro/registro_misure.js` (nuovo), `registro_registratore.js`, `registro_formato.js` (formato 3,
  `CAMPI_B66`, `pause` fra le MAPPE), `natpf_phone_racket.js` (`onState`), Worker `cloudflare/registro-worker.js` (stessi
  campi, formato 3: **da ricaricare**), riassunto `scripts/registro/riassunto.mjs` (sei sezioni), `finto.mjs`.
- [x] Prove: gioco 1826/1826 (+6), sito 289/289 (+7), desktop 56/56, LAN 13/13, build (2026-11-18.1 nel bundle); app con
  l'SDK 34 nel contenitore: test 9/9, lint come la 1.0.3, `controlla-classi.mjs` verde; nel browser `natpf-registro-sensori`
  (nuova) 23/23, `natpf-registro` 39/39, `natpf-phone-blackout` 11/11, `natpf-training-flow` 21/21, `natpf-fiera-telefoni`
  66/66, `natpf-fine-partita` 68/68, `natpf-telefono-bloccato` 12/12 e `natpf-nome-telefono` 23/23 (con `run-local.mjs`,
  porte fisse 8765/9000, e `NATPF_SITE_ROOT`). Gesti veri del 28/10: impronta del rilevatore identica a prima.
- [x] Peso: partita vera nel browser 4,79 → 5,72 kB in chiaro (25 righe, 15 colpi del telefono); registri finti 7,37 →
  8,53 kB a partita in chiaro, 1,23 → 1,52 kB compressi.
- Non provato: telefono vero, app 1.0.4 su un telefono vero, Wi-Fi vera, Worker vero (da ricaricare dall'utente).
- [x] Pacchetti 18.1: installer = `latest.json` (131.385.673 B, sha256 `2a79bc0f…8abbe`), zip `f24a6212…58d4b`
  (23.969.237 B) provato estratto, APK 1.0.4 `cdcacbd0…68a5` (682.229 B) pubblicato e firmato con la chiave dello stand.

## B67 + B69 · Mascotte 3D approvate e accese di base, balletti di vittoria, versione 2026-11-18.2 (18/11/2026)

- [x] B67 (ramo `b67-mascotte-pose`, commit `9ef4774`, `8b069ec`, `4cd6375`): racchetta nel pugno, «Sei-sette», «Aura»,
  sconfitta triste con la faccia disegnata (`docs/b67/pose-mascotte.md`). Approvato dall'utente il 18/11.
- [x] B69 (ramo `b69-mascotte-balletti`, `docs/b69/balletti-mascotte.md`): `natpf_card_balli.js` (nuovo: robot a scatti,
  disco con il dab, corsa all'indietro, passi incrociati, braccia a pendolo, su il soffitto; sconfitte «Calcia un
  sassolino» e «Capriccio»; `beats`, `mixPose`), `natpf_card_moves.js` (15 movimenti, acceso di base, `cardUses3d`,
  `cardsUse3d`, `pickCardMoves`, posto di partenza in `natpfCardPose.base`, giro verso il lato libero per i mancini),
  `natpf_mascot_rig.js` (`legs`, racchetta `rest` con `frame: 'ground'`, `fist`), `natpf_ritratti.js`, `hud_ui.js`
  (mascotte 3D solo con Lob e Drop in campo; GIF del B58 per i Classici). B68 «Batte per primo» più breve nella stessa
  versione.
- [x] Prove: gioco 1843/1843 (+15), sito 289/289, LAN 13/13, desktop 56/56, build; test nuovo
  `natpf-b69-balletti` (7): manico-pugno 0,00 mm su 576 fotogrammi dei balletti (1.152 con quelli del B67), braccia al più
  1,88 volte, racchetta mai in testa, busto o gambe, piedi mai sotto il campo, giro chiuso, 15 movimenti su 400 partite
  senza ripetere. Nel browser: `natpf-fine-partita-ritratti` 28/28 (+3: mascotte accese con le GIF accese, Classici con le
  GIF), `natpf-mascotte-3d-anteprima` 27/27, `natpf-fine-partita` 68/68, `natpf-classifica-fine` 11/11,
  `natpf-stesso-schermo-b20` 52/52, `natpf-fiera-telefoni` 66/66, `natpf-lob-drop` 136/137 (il controllo dei piedi in corsa 3,08 % contro 3 %, uguale a prima: non del B69).
- [x] Misure (SwiftShader): cattura di due personaggi da 24 fotogrammi 2,6–3,1 s (20 giri), card a 1920×1080 4,1–4,6 s,
  area 640×360 2,5–2,8 s (fotogrammi 256×320 anche lì); 0 programmi shader nuovi; fogli 15,0 MB (2 × 24 × 256 × 320 × 4)
  come il B63; Android e meno di 4 GB: 12 fotogrammi (7,9 MB).
- Non provato: PC dello stand, Windows vero, ledwall vero, GPU vera.
- [x] Pacchetti 18.2: installer = `latest.json` (131.398.459 B, sha256 `93251e5c…26c3`, dal link fisso e dal file della
  versione, contenuto controllato con 7zz: gioco 18.2, `index-DM15r9DB.js` come la build locale), zip `2b876777…3475`
  (23.979.096 B) provato estratto (5 verifiche, l'unico KO il CORS del Worker TURN vero da 127.0.0.1). Workflow verdi.

## Pulizia sicura del repository (18/11/2026) · [x] · nessuna versione nuova

Richiesta dell'utente («Pulizia sicura», 18/11) sull'analisi in sola lettura del coordinatore (§2.2 S1–S6, §2.3 C3, §3.4).
Prodotto: entrambi (solo repository). Vecchio sito, immagini dei blocchi, rami, `main` e storia **non toccati**.
- [x] Tolti con `git rm` (restano nella storia): `undefined/` (2 file, 0,71 MiB), `docs/b9/wip/` (5 patch, 3,74 MiB),
  `docs/b17/wip/` (2 file, 1,07 MiB), `docs/consegna/2026-11-15/` (96 file su 103: bundle `rami-b40-b48`, sonde, appunti,
  revisioni; ~1,0 MiB), `docs/SESSION_HANDOFF.md` (rimando). Prima di ognuno `git grep` del percorso: nessun uso da codice,
  test, workflow o script dei pacchetti.
- [x] `git mv` in `docs/archivio/`: `GAMEPLAY_PROPOSAL.md`, `PRIORITY_AUDIT.md`, `NATPF_REFACTOR_AUDIT_2026-10-15.md`,
  `NATPF_GESTURE_CONTACT_2026-10-16.md`, `NATPF_ARCADE_LAN_2026-10-16.md`; `MEMORY.md`, `SESSION_HANDOFF.md`, `WORKLOG.md`
  dalla radice; `PASSAGGIO_2026-11-15.md` e `strumenti/rilascio/` del passaggio del 15/11 in
  `docs/archivio/consegna-2026-11-15/` (la traccia diceva che §4.6–§4.8, §5 e §7 valevano ancora: conservati).
- [x] Accorciati senza perdere niente: `docs/TRACCIA_PASSI.md` 1.743 → 92 righe (copia integrale in
  `docs/archivio/TRACCIA_PASSI_fino_al_2026-11-18.md`); `docs/WORK_PROGRESS.md` 2.691 → 358 righe (B0–B52, righe 21–2380,
  in `docs/archivio/WORK_PROGRESS_dal_2026-11-04_al_2026-11-15.md`); `docs/PIANO_LAVORI.md` 807 → 445 righe (§1 con il solo
  ultimo checkpoint; gli altri in `docs/archivio/PIANO_LAVORI_checkpoint_fino_al_2026-11-18.md`). Indice nuovo `docs/LEGGIMI.md`.
- [x] Rimandi: `CLAUDE.md` (archivio, indice, numeri dei test), `AGENTS.md` (TRACCIA, archivio, niente più zip LAN),
  `docs/PROJECT_MEMORY.md`, `docs/PASSAGGIO_CONSEGNE.md`, `docs/b51/telefono-bloccato.md`, link di `docs/NATPF_ROADMAP.md`.
  I due commenti di codice indicati come «MEMORY.md» (`natpf-tennis/src/natpf/webcam_motion.js`,
  `natpf-tennis/public/media/LEGGIMI.txt`) citano `docs/PROJECT_MEMORY.md`, che non si sposta: lasciati.
- Albero: 1.793 → 1.691 file, 83,90 → 77,36 MiB.
- Verifiche: gioco `npm test` 1844/1844 (~270 s), sito `node --test tools/test/*.test.mjs` 289/289, LAN 13/13, desktop
  56/56, `npm run build` ok; `git grep` dei percorsi tolti o spostati: nessun uso in codice, test, workflow o script.
  Nessun file di versione, pacchetti invariati (quelli della 2026-11-18.3). Nessun test leggeva i documenti spostati.

## 18/11/2026 · HW1: piano A e piano B del grip controller (solo documenti)
- File: `docs/hardware/grip-controller.md` (requisiti, valutazione piano A modulo a clip / piano B grip con vibrazione,
  componenti, costi indicativi, consiglio), `docs/TRACCIA_PASSI.md`, `docs/PIANO_LAVORI.md` §5.
- Mockup generati con Higgsfield (immagini consegnate all'utente, non nel repository).
- Non verificato: prezzi e specifiche dei componenti (da controllare sui datasheet e con i fornitori); nessun pezzo fisico.
  Nessun file di versione, pacchetti invariati (2026-11-18.3).

## 18/11/2026 · HW1: ricerca approfondita su fornitori e piano da zero alla produzione (solo documenti)
- File: `docs/hardware/ricerca-grip-controller-2026-11-18.md` (rapporto), `docs/hardware/grip-controller.md`, `docs/TRACCIA_PASSI.md`.
- Cinque filoni (componenti, produzione e involucri, norme UE, firmware e chiavetta, processo e costi), poi sintesi.
- Non verificato: prezzi (istantanee del 18/11), costi di laboratorio e montaggio (stime), procedura italiana per i
  trasmettitori in fiera, range del giroscopio dell'ICM-45686 e disponibilità dell'LSM6DSV32X (fonti in conflitto).

## B71 · Unione dei rami gesti, sensori e registro nel ramo locale `b71-int` (19/11/2026) · [~] (niente push, niente versione)
- [x] Ramo `b71-int` da `natpf-simulator` 9546b9a1; `git merge --no-ff` di `b71-gesti` (9d56b36c), `b71-sensori`
  (12bc280e), `b71-registro` (65a263bf, con i conflitti risolti). Documento `docs/b71/unione.md`.
  File dei conflitti: `natpf-tennis/src/natpf/registro/registro_formato.js`, `natpf-tennis/cloudflare/registro-worker.js`
  (campi sommati; `CAMPI_B71` = verso, `CAMPI_B71T` = `displayLagMs`, `CAMPI_B71S` = sensori),
  `natpf-tennis/src/natpf/registro/registro_registratore.js` (riga «colpo»: `cf` del gioco + `mg gb rit` + `versoColpo`).
  Test adattati: `natpf-registro.test.mjs`, `registro-worker.test.mjs` («Worker del 18/11» senza nessuna delle tre righe
  del B71). Documenti: `docs/b71/registro-tempo.md` (nome del campo), `docs/PROJECT_MEMORY.md` §Gesti (voce B71),
  `docs/TRACCIA_PASSI.md`, questo registro, checkpoint di `docs/PIANO_LAVORI.md`.
- Verifiche: gioco `npm test` **1872/1872** (0 saltate), sito **308/308**, LAN **13/13**, desktop **56/56**, build ok.
  Nel browser: training-flow 21/21, scambi-di-prova 32/32, registro 39/39, registro-sensori 23/23, b47-fiera 20/20,
  formato-fiera 29/29, stesso-schermo-b20 52/52, fiera-telefoni 66/66, tutorial-phone 46/46, gesti-speciali 9/9,
  gesti-sequenze 47/47, sensori-nativi 15/15, app-android 5/5, telefono-bloccato 12/12, gesture-calibration 21/21,
  phone-only 10/10, timing-browser 8/8, lob-drop 136/137 (il rosso già noto dei piedi in corsa). Modale dei gesti 28/29 e
  27/29 (soglie di fotogrammi al secondo; su `natpf-simulator` senza il B71, stesso carico, 25/29): carico della macchina,
  non l'unione. `natpf-registro-sensori.mjs` non esce da solo dopo il sommario anche senza il B71 (`docs/b71/unione.md` §2).
- Non verificato: telefono vero, app 1.0.5 vera (APK non costruito: niente Android SDK qui), Windows, ledwall; Worker del
  registro non ricaricato (dodici campi nuovi).

## B71 · Revisione: undici rilievi confermati applicati sul ramo `b71-int` (19/11/2026) · [x] (commit locali, niente push)
- Documento `docs/b71/revisione.md` (cosa, perché con i numeri, prove, cosa non è verificato); note «Revisione» in
  `docs/b71/gesti.md`, `sensori.md`, `registro-tempo.md`, `unione.md` §5.
- Gesti (commit 0bfc1861): `natpf_phone_racket._onSwing` (in fiera con il verso incerto il verso della palla vale per tutto il
  colpo; `natpf.gs`), `natpf_trial_learn` (`mark(..., { dir })`, `split()` con `x.dir`), `natpf_impact` (`keepSide` in KEEP e
  keepsSpecial); prove in `natpf-b71-gesti.test.mjs` (2 nuove, 2 asserzioni sistemate) e `natpf-racchetta-motore.test.mjs` (1).
- App, sensori, registro (commit 5bfdd5ac): `MainActivity.java` (wake lock parziale `ponte`, `paginaAperta`, `azzera`),
  `RisveglioSchermo.java` (+ prova JUnit), `site/js/tennis/sensori-nativi.js` (`stimaRitardo`, `lag`, `shift`),
  `racchetta.js` (`lg` nello stato), `registro_formato.js` e Worker (formato 4, `lg`), `registro_misure.js`,
  `registro_registratore.js` (`stand.modo: 'fiera'`), `riassunto.mjs` (modalità fiera, `cf` per versione, avviso formato 4,
  righe B71), `finto.mjs` (versione 2026-11-19.1), `natpf_diag.js` e `natpf_lag_test.js` (`LAG_FAIR_NOTE`); guide
  `GUIDA_REGISTRO_CLOUDFLARE.md` §I, `docs/b66/registro-sensori.md` §8, `docs/b30/registro-dello-stand.md`, PROJECT_MEMORY.
- Verifiche: gioco **1877/1877**, sito **310/310**, LAN **13/13**, desktop **56/56**, build ok, app Android (gradle offline,
  chiave di debug) JUnit **22/22**, lint 0 errori, `controlla-classi` verde. Nel browser: scambi-di-prova 32/32,
  training-flow 21/21, registro 39/39, registro-sensori 23/23, b47-fiera 20/20, formato-fiera 29/29, stesso-schermo-b20
  52/52, fiera-telefoni 66/66, tutorial-phone 46/46, gesti-speciali 9/9, gesti-sequenze 47/47, sensori-nativi 16/16,
  app-android 5/5, telefono-bloccato 12/12, gesture-calibration 21/21, phone-only 10/10, timing-browser 8/8 (scambi di prova,
  stesso schermo e timing-browser rossi con la macchina carica dagli altri agenti, verdi rifatti a carico basso; confronto sul
  ramo di prima nello stesso momento).
- Non verificato: telefono vero, app 1.0.5 vera (riaccensione, ritardo `lg` vero), Windows, ledwall; Worker del registro non
  ricaricato (deve dire «Formato delle righe: 4»).

## B72 · Casella «Al servizio» che lampeggia + alone, «Avversario», lingua IT/EN dal telefono (19/11/2026) · [x]
- Richiesta dell'utente del 19/11 (FIERA). Workflow `wf_0254ca96-a86`: rami `b72-servizio` (d9f4c1df), `b72-avversario`
  (563df0f5), `b72-lingua` (0a4b9d39) uniti in `b72-int` (8c343591, 7b98a7b7, 43230546, correzioni dell'unione 2fb11679,
  documento 4e67b3ea), revisione e sistemazione fbf97642 (sette rilievi: lookbehind su iOS < 16.4, «Nuovo giocatore» nello
  stesso schermo rimette IT, segnale del momento giusto ed etichetta del gesto in inglese, nomi dei giocatori non tradotti,
  schede del tutorial sul telefono, tre frasi inglesi).
- File nuovi: `natpf-tennis/src/natpf/natpf_serve_alert.js`, `natpf-tennis/src/natpf/natpf_lang.js`,
  `site/js/tennis/lingua.js`; prove `natpf-b72-servizio-alone`, `natpf-b72-lingua`, `natpf-b72-unione` (gioco),
  `tools/test/b72-lingua.test.mjs` (sito), `tools/e2e/natpf-servizio-alone.mjs`, `natpf-lingua.mjs`, `natpf-avversario.mjs`.
  Documenti `docs/b72/servizio.md`, `avversario.md`, `lingua.md`, `unione.md`.
- Verifiche su fbf97642: gioco 1905/1905, sito 320/320, LAN 13/13, desktop 56/56, build ok; nel browser lingua 46/46,
  servizio-alone 27/27, segnale-spiegato 14/14, menu 45/45, nuovo-giocatore 29/29, fine-partita 68/68, avversario 9/9,
  nome-telefono 23/23, telefono-bloccato 12/12, chi-serve 36/36 + 29/29 (blocco noto dopo la misura del costo, di prima).
- Non verificato: iPhone vero con iOS 15–16.3, telefono vero, Windows, ledwall.

## B71 + B72 · Unione, revisione degli incroci e versione 2026-11-19.1 (19/11/2026) · [x] (push e pacchetti: vedi TRACCIA)
- a2937f1f: `b71-int` 473b9e9d unito in `b72-int` senza conflitti (file toccati da tutti e due: `natpf_phone_racket.js`,
  `racchetta.js`); `natpf-simulator` portato in avanti. Workflow `wf_d699edcb-840`: revisori «incroci» (solo U1, documenti)
  e «stand» (F1–F4), due scettici per rilievo, tutti confermati. Correzioni: e061d1df (F1 «Sniper», F2 fascia
  Adult/Child/Teen; prova nuova `tools/e2e/natpf-fine-partita-en.mjs` 79/101 → 101/101), 6e0445da (F3 «Colpo letto» negli
  scambi di prova al posto di «nessuna palla da colpire»), 2e1ef319 (F4 scritta del segnale nascosta e non contata negli
  scambi di prova), afa69e53 (`docs/b72/unione.md` §6). U1: documenti vivi aggiornati qui. `tools/e2e/natpf-fiera-telefoni.mjs`:
  il controllo B51 «niente comandi sul telefono bloccato» ammette solo il selettore della lingua del B72 (65/66 → 66/66).
- Verifiche su afa69e53: gioco **1915/1915**, sito **322/322**, LAN 13/13, desktop 56/56, build ok (30 moduli `node --check`,
  niente `(?<` in dist), zip Cloudflare di prova 24.022.693 B. Nel browser: training-flow 21/21, scambi-di-prova 32/32,
  registro 39/39, registro-sensori 23/23, b47-fiera 20/20, formato-fiera 29/29, stesso-schermo-b20 52/52, fiera-telefoni
  66/66 (dopo il controllo aggiornato), tutorial-phone 46/46, gesti-speciali 9/9, gesti-sequenze 47/47, gesture-calibration
  21/21, phone-only 10/10, timing-browser 8/8, avversario 9/9, servizio-alone 27/27, lingua 46/46, menu 45/45,
  nuovo-giocatore 29/29, fine-partita 68/68, chi-gioca 55/55, rete 11/11, tabellone 41/41, telecomando 91/91,
  segnale-spiegato 14/14, sensori-nativi 16/16, nome-telefono 23/23, telefono-bloccato 12/12, app-android 5/5,
  fine-partita-en 101/101. Non rifatte: lob-drop, modale-gesti, chi-serve (problemi noti, documenti B71/B72).
- Versione 2026-11-19.1 nei quattro file (`version.js`, `build.json`, `lan/LEGGIMI.txt`, `novita.txt`).
- Non verificato: telefono vero, app 1.0.5 vera, iPhone vecchi, Windows installato, ledwall; Worker del registro da ricaricare.

## B73 · Direzione «Nuova» (B36.1), passi delle mascotte, prove rotte, misure del 18–19/11 (20/11/2026) · [x] (versione: vedi TRACCIA)
- Richiesta dell'utente del 20/11: «Vai avanti su 4, 6 (falli), tecnico». Workflow `wf_d697e29c-598`: rami `b73-registri`
  (ccb5820c), `b73-direzione` (4f9e70ad, 74968bfb), `b73-mascotte` (0a38be02, 3c48d136, dbceb379), `b73-prove-a` (e89857ca),
  `b73-prove-b` (70e9c711, d29c67d1, 94720eeb) uniti in `b73-int` senza conflitti (dd19c7b0, `docs/b73/unione.md`); revisione
  con tre lenti e due scettici per rilievo: sei rilievi confermati e corretti (b9a6644d direzione letta anche in minigiochi,
  allenamenti e scambi di prova; 2760d24e direzione nel registro del P2; 44e532b0 super nel piano; a8731590 prova dei bordi;
  3cb6bb7c piedi tra le fette della cattura; 890fd2ad lan-e2e con la presa insegnata), `docs/b73/unione.md` §7. Le prove
  `natpf-stesso-schermo-b20` e `-b25` contano 20 pulsanti nel pannello dello stand (voce nuova «Direzione dei colpi»).
- Documenti: `docs/b73/misure-fiera-18-19.md`, `direzione-b36-1.md`, `passi-mascotte.md`, `prove-rotte.md`,
  `prove-rotte-2.md`, `unione.md`.
- Verifiche su e2faf25d: gioco **1954/1954**, sito **322/322**, LAN 13/13, desktop 56/56, build ok (30 moduli `node --check`).
  Nel browser: training-flow 21/21, scambi-di-prova 32/32, registro 39/39, registro-sensori 23/23 (esce da sola), b47-fiera
  20/20, formato-fiera 29/29, fiera-telefoni 66/66, tutorial-phone 46/46, gesti-speciali 9/9, gesti-sequenze 47/47,
  avversario 9/9, servizio-alone 27/27, lingua 46/46, menu 58/58, nuovo-giocatore 29/29, fine-partita 68/68, fine-partita-en
  101/101, chi-gioca 55/55, rete 11/11, tabellone 41/41, telecomando 91/91, segnale-spiegato 14/14, **lob-drop 137/137**,
  **chi-serve 64/64** (finisce da sola), mascotte-passi 91/91, fine-partita-ritratti 28/28, pannello-cadute 33/33,
  modale-gesti 29/29 (rifatta da sola: soglia di fps), gesture-calibration 21/21, phone-only 10/10, timing-browser 8/8,
  sensori-nativi 16/16, nome-telefono 23/23, telefono-bloccato 12/12, app-android 5/5; `lan-e2e` telefono, 1v1 e webcam
  32/32 (parte «corpo» 13/16: webcam in software troppo lenta, non verificabile qui).
- Non verificato: telefono vero, scheda grafica vera, programma Windows, ledwall; la perdita di richieste nel programma
  Windows; l'ordine degli assi del giroscopio sul telefono dello stand.

## B74 · Ordine degli assi del giroscopio: verifica e correzione spenta (20/11/2026) · [x] (versione: vedi TRACCIA)
- Scelta dell'utente del 20/11: «Verifica e correzione spenta». Workflow `wf_8ead6cf7-ac3`: verifica (98d8baa5,
  `docs/b74/verifica-assi.md`), correzione (44be5a01 sul ramo `b74-assi`), revisione con tre lenti e due scettici: due
  rilievi corretti (1feda124 pannello dello stand a 6 colonne fino a 800 px di altezza; 37d37597 avviso del riassunto con il
  formato del registro), documento 6b14a5b7. Unione in `natpf-simulator` (merge --no-ff); `natpf-registro-sensori.mjs`
  attende il formato 5.
- File: `site/js/tennis/motion-sign.js`, `racchetta.js`, `link.js`; `natpf-tennis/src/natpf/natpf_gyro_axes.js` (nuovo),
  `natpf_kiosk.js`, `index.html`, `natpf_phone_racket.js`, `natpf-ui.css`, registro (`registro_formato.js` formato 5,
  Worker, riassunto), diagnostica e rigiocatori; prove `tools/test/b74-assi.test.mjs` (6), `natpf-b74-assi.test.mjs` (10),
  `registro-riassunto` e Worker; `tools/e2e/natpf-pannello-cadute.mjs`, `natpf-stand-layout.mjs`, `natpf-stesso-schermo-b20`
  e `-b25` (21 pulsanti), `natpf-menu.mjs`. Guide `GUIDA_STAND.md`, `GUIDA_REGISTRO_CLOUDFLARE.md`.
- Verifiche: gioco **1967/1967**, sito **328/328**, LAN 13/13, desktop 56/56, build ok; nel browser menu 71/71,
  stesso-schermo-b20 52/52, -b25 57/57, training-flow 21/21, scambi-di-prova 32/32, fiera-telefoni 66/66, tutorial-phone
  46/46, gesti-speciali 9/9, gesti-sequenze 47/47, registro 39/39, registro-sensori 23/23, lingua 46/46, pannello-cadute
  45/45, stand-layout 72/72; run-local gesture-calibration 21/21, phone-only 10/10, timing-browser 8/8, sensori-nativi
  16/16, telefono-bloccato 12/12.
- Non verificato: telefono vero (Android e iPhone), altri browser Android, Windows, ledwall; pannello sotto i 1000 px di
  larghezza (scorreva anche prima).

## B75 preparazione · Confronto assi × direzione nel riassunto del registro (21/11/2026) · [x] (niente pacchetti nuovi)
- Workflow `wf_d5aa1c6d-f2d`: 904e0cd0 (riassunto, finto, prova), 93aeafb2 (documento), babddc58 (sistemazione: P2 della sfida
  tra due computer contato a parte, avvisi a due livelli e nelle tabelle di dettaglio, giorni, regole del §4). File:
  `natpf-tennis/scripts/registro/riassunto.mjs`, `finto.mjs`, `natpf-tennis/test/registro-confronto.test.mjs`,
  `docs/b75/confronto-registro.md`.
- Verifiche: gioco **1978/1978**, sito **328/328**; riassunto sui registri veri del 18–19/11: un solo gruppo «oggi · classica»
  (325 partite, 5.618 colpi), nessun errore; due revisori indipendenti hanno rifatto i numeri con script propri.
- Non verificato: nessun registro vero con «Corretti» o «Nuova» ancora.

## B75 · Analisi dei registri del 20–21/11 (22/11/2026) · [x] (solo lettura)
- Workflow `wf_2a70e136-b85`: quattro analisi (riconoscimento con bootstrap per partita e sottoinsiemi; tipi di colpo con i
  gesti veri del 28–29/10 rigiocati nei due ordini; direzione «Nuova»; salute dello stand), sintesi, sei verifiche
  avversarie (tutte confermate). Rapporti e script nello scratchpad (`b75an/`), dati dei visitatori mai nel repository.
- Numeri principali in `docs/TRACCIA_PASSI.md` (sezione 21/11) e decisioni in PROJECT_MEMORY (B75).

## B76 · «Nuovo abbinamento» nell'app NATPF Racchetta 1.0.6 (22/11/2026) · [x]
- Richiesta dell'utente del 22/11. Workflow `wf_2a870b0c-4ad`: a9966be1 (app 1.0.6), 4c6b8977 (revisione: l'app si fissa
  solo con la pagina arrivata, pulsante solo negli avvisi del collegamento, guida 8.4). File: `natpf-android/app/build.gradle`
  (1.0.6, codice 7), `AndroidManifest.xml`, `res/xml/shortcuts.xml` (nuovo), `MainActivity.java`, `NuovoAbbinamento.java`
  (nuovo), prove `NuovoAbbinamentoTest`, `MainActivitySorgenteTest`; `docs/b76/nuovo-abbinamento.md`, `docs/b52/app-android.md`,
  `docs/GUIDA_STAND.md`.
- Verifiche: JUnit 34/34, lint 0 errori, assembleRelease ok (scorciatoia controllata con aapt2), controlla-classi verde,
  natpf-app-android 5/5, sito 328/328, gioco invariato.
- Non verificato: telefono vero (scorciatoia nei launcher Samsung/Xiaomi, pulsante, volume giù con l'app fissata).

## B77 · «Corretti» di base, pallonetto da gesto forte, registro formato 6, «Nuova» B36.3, sensori dell'app che tornano (22/11/2026) · [x] versione 2026-11-22.1
- Il primo run (`wf_1973b23a-953`) è perso con la sessione interrotta; rifatto da capo: rami `b77-riconoscimento`,
  `b77-direzione`, `b77-sensori` → `b77-int` → revisione indipendente → `natpf-simulator` `429c476`.
- File principali: `natpf_gyro_axes.js`, `natpf_stroke_intent.js` (`lobStrong`, `axesFixed`, `faceCredFromDev`),
  `natpf_direction.js`, `natpf_stroke_outcome.js` (`cred`), `natpf_phone_racket.js`, registro (`registro_formato.js`,
  `registro_registratore.js`, `registro_misure.js`, `cloudflare/registro-worker.js`, `scripts/registro/riassunto.mjs`,
  `finto.mjs`), pagina del telefono (`motion-sign.js` `createAxes`, `racchetta.js`, `sensori-nativi.js`, `link.js`),
  banchi `scripts/audit/b36/*` e `pallonetto-forte.mjs`, documenti `docs/b77/*.md`, guide.
- Verifiche: gioco 2020/2020, sito 350/350, LAN 13/13, desktop 56/56, build ok; prove nel browser nella traccia.
- Non verificato: telefono vero, app vera, Windows, ledwall, registri veri del formato 6.


## 23/11/2026 · Dopo la revisione del B79: guardie dell'edizione (pacchetti invariati, 2026-11-23.1)
- File: `natpf-tennis/scripts/pacchetto-cloudflare.mjs` (+ prova), `natpf-tennis/lan/prepare.mjs`, `.github/workflows/natpf-tennis.yml`, `docs/PIANO_LAVORI.md` §6, `docs/b79/piano-separazione.md`.
- Intervento: lo zip non può più uscire generico per sbaglio; LAN dai sorgenti in fiera; la CI dello zip controlla `edizione.json`.
- Verifiche: gioco 2029/2029, sito 344/344, LAN 13/13. Non verificato: workflow su GitHub, `avvia-lan.cmd` su Windows.

## 23/11/2026 · B79.6–B79.9: «Tennis Simulator» (versione 2026-11-23.2)
- File: `natpf-desktop/` (prodotto.mjs, prepara, installer), `.github/workflows/tennis-simulator-windows.yml`, `natpf_arena_generica.js`, `natpf_edition.js`, `site/js/tennis/edizione-telefono.js`, prove nuove.
- Verifiche: gioco 2037/2037, sito 347/347, LAN 15/15, desktop 64/64, build fiera; agente: natpf-generico 40/40, natpf-menu 75/75, fiera-telefoni 66/66, Electron su Linux fiera 101/101 e generico 98/98.
- Non verificato: Windows vero, telefono vero, canale R2 nuovo prima del primo caricamento.

## 24/11/2026 · B80: campo all'aperto turchese nel generico (versione 2026-11-24.1)
- File: `natpf-tennis/src/natpf/natpf_campo_aperto.js` (nuovo), `natpf_arena.js` (tabella AMBIENTI), `edizioni/*.js` (`arena.ambiente`), `natpf_arena_generica.js` (colori), `site/js/tennis/arena.js` (export), prove `natpf-campo-aperto-b80.test.mjs`, `tools/e2e/natpf-b80-campo.mjs`, `natpf-generico.mjs` (verifica D cambiata: ora vuole l'aperto).
- Verifiche: gioco 2045/2045, sito 347/347, LAN 15/15, desktop 64/64, build fiera; agente: natpf-generico 41/41, natpf-menu 75/75; fiera identica byte per byte nell'inquadratura ferma.
- Non verificato: GPU vera, Android, Windows, schermo diviso, 1v1 in rete, formati non 16:9.

## 24/11/2026 · B81 campi erba, terra rossa, cemento + B82.1 spin visibile (versione 2026-11-24.2)
- File B81: `natpf_campi.js` (scelta e memoria, chiave `tennis-simulator.campo`), `natpf_campi_aperti.js` (costruttore comune, tre temi, `creaBordoPalla`), `natpf_arena.js` (`AMBIENTI_CAMPI`, `cambiaAmbiente`), `natpf_lobby.js` (riga «Campo»), `edizioni/*.js` (`arena.ambienti`), prove `natpf-campi-b81.test.mjs`, `tools/e2e/natpf-b81-campi.mjs`, `docs/b81/`.
- File B82.1: `natpf_ball_spin.js` (nuovo), `game_engine.js` (rotazione per fotogramma al posto di quella «a rotolare»), moviola con lo spin, prove `natpf-ball-spin.test.mjs`, `tools/e2e/natpf-b82-spin.mjs`, `docs/b82/spin-visibile.md`.
- Revisione indipendente: niente di bloccante; corretti due punti (memoria locale bloccata letta fuori dal try in `leggiCampo`/`salvaCampo`; `cambiaAmbiente` ora costruisce il campo nuovo prima di liberare il vecchio), con due prove nuove.
- Verifiche: gioco 2070/2070, sito 347/347, LAN 15/15, desktop 64/64, build fiera; agenti: 10 banchi identici con e senza spin, natpf-b81-campi 16/16 + 19/19, natpf-b82-spin 16/16, natpf-generico 41/41, natpf-menu 75/75, fiera e turchese identici byte per byte nell'inquadratura ferma; contrasto palla sull'erba (contorno, 10% peggiore) 2,43 → 5,37 col bordo.
- Instabile: la prova a tempo «pulire un testo di 1 MB» del registro fallisce con la macchina carica (load ~9) e passa 3/3 da sola; non legata a questo blocco.
- Non verificato: GPU vera, Android e telefono, Windows, schermo diviso e 1v1 in rete sui campi nuovi, allenamento e minigiochi sui campi nuovi, formati non 16:9, bordo su schermi ad alta densità, leggibilità dello spin a distanza di gioco.

## 24/11/2026 · B83 personaggi di Tennis Simulator + B82.2 rimbalzo realistico spegnibile (versione 2026-11-24.3)
- File B83: `natpf_personaggi_generici.js` (20 personaggi, `validaAspetto`, `rivaleDi`, `compagnoDi`, `looksGenerici`, memoria `tennis-simulator.personaggio`), `natpf_personaggi_modello.js` (pezzi condivisi, `applicaPersonaggio`/`togliPersonaggio`), modificati `natpf_character.js`, `natpf_portrait.js`, `natpf_personaggi.js`, `natpf_lobby.js` (nastro nella pagina Pronto, `fuoriNastro`), `natpf_scoreboard.js`, `natpf_ui.js`, `natpf_ritratti.js`, `hud_ui.js`, `edizioni/*.js`, `index.html`, CSS; prove `natpf-personaggi-b83.test.mjs`, `tools/e2e/natpf-b83-personaggi.mjs`; `docs/b83/`.
- File B82.2: `natpf_rimbalzo.js` (nuovo), `game_engine._stepPhysics`, `natpf_impact.predictBall`, riga nelle Opzioni (solo generico: `fisica.sceltaRimbalzo` del pacchetto), campo `rb` negli snapshot della sfida; prove `natpf-rimbalzo-b82.test.mjs`, `tools/e2e/natpf-b82-rimbalzo.mjs`; `docs/b82/rimbalzo.md` e grafico.
- Revisione indipendente del B83: corretti frecce su schede scorse fuori dal nastro (provato nel browser 1024×600), pezzi del tennista con Lob/Drop dopo un personaggio (prova che fallisce col codice di prima), rotella a nastro finito, stringa per fotogramma. Restano minori: sopracciglia disegnate sempre castane, 20 fermate di Tab.
- Scelta dell'utente sul rimbalzo: «Spento, solo Tennis Sim.» → riga nascosta e chiave mai letta nella fiera (prova nel browser 25/25: fiera con «1» salvato gioca 23590 passi col rimbalzo di sempre).
- Verifiche degli agenti: B83 natpf-b83-personaggi 19/19 + 21/21, fiera identica byte per byte nell'inquadratura ferma, natpf-generico 41/41, natpf-menu 75/75, chiamate di disegno sempre in calo e triangoli entro ±2%; B82.2 10 banchi identici da spento, Pro/medio 82,4% (8 semi) e 81,4% (40 semi) da acceso, Leggenda ok.
- Scostamento noto: `natpf-b81-campi.mjs` parte B 28/31 sul ramo B83 (confronta fotogrammi di momenti diversi dello scambio: la prova va resa indipendente dal momento).
- Non verificato: telefono, Android, Windows, GPU vera; sfida tra due computer veri (personaggi diversi per la stessa persona sui due schermi; rimbalzo dell'host); schermo diviso e doppio nel browser; nessuna persona ha giocato col rimbalzo acceso.
- 2026-11-24.3 pubblicata (installer fiera `a2ca9603…24b9`, generico `ec01622c…7c76`, zip `3d596c52…1607`). Nel browser sul codice unito natpf-b83-personaggi dava 37/39: la correzione `fuoriNastro` escludeva anche le schede accanto quando il fuoco era già nel nastro (non si arrivava a Lina). Versione **2026-11-24.4**: le schede fuori vista si saltano solo arrivando da fuori il nastro; natpf-b83-personaggi 39/39, natpf-generico 41/41, frecce dalla riga Campo giuste; gioco 2097/2097, sito 347/347, LAN 15/15, desktop 64/64, build.

## 25/11/2026 · B84 proposte di nuovo design per Tennis Simulator (solo proposte, pacchetti invariati)
- File: `docs/b84/LEGGIMI.md` (esito, voti, piano), `docs/b84/proposte/{broadcast,notturna,arcade,azzurro,terra,club}.css`, `docs/b84/ponte.css`, `docs/b84/mappa.md`, `docs/b84/critica.md`, `docs/b84/vetrina.mjs`. Nessun file del gioco toccato.
- Intervento: lavoro a più agenti (analisi → sei proposte → giuria di tre → rifinitura → verifica avversaria → correzione), schermate nel gioco vero (edizione generica, 9 pagine, 1280×720 e 1024×600), pagina di confronto prima/dopo mostrata all'utente.
- Verifiche: 29 agenti, 0 errori; errori nella pagina del gioco 0 per tutte le proposte; `ponte.css` con i valori di oggi: 579 elementi in 8 stati senza differenze oltre 2/255. Medie: Broadcast 7,3, Notturna 2.0 7,2, Arcade pop 7,0, Azzurro 6,7, Terra rossa 6,5, Club 4,7.
- Non verificato: le correzioni dell'ultimo giro non hanno avuto un secondo revisore; Windows, telefono, ledwall, GPU vera; schermo diviso e sfida in rete con i nuovi stili.
- Pulizia: tolti 78 worktree di rami già uniti (disco pieno, 234 MB liberi → 8,4 GB); i rami restano.

## 25/11/2026 · B85.1 analisi della UI/UX con TasteSkill (solo analisi, pacchetti invariati)
- File: `docs/b85/` (LEGGIMI, diagnosi, diagnosi breve, sei analisi, tre analisi aggiuntive, contesti e dati veri, studio di TasteSkill, regole per il gioco, controlli e adattatore `controlla.mjs`, sei immagini di prova). Nessun file del gioco toccato.
- Intervento: 27 agenti (studio di TasteSkill 2.1.5 e 2.5.1; analisi di flussi, contenuti, gerarchia e layout, partita, telefono, riferimenti; diagnosi; verifica avversaria con due lenti; critico della completezza; tre analisi aggiuntive; diagnosi finale). Pagina della diagnosi mostrata all'utente.
- Verifiche: 0 agenti in errore; 27 problemi di gravità alta e media verificati (2 confermati, 25 contesi e corretti nella diagnosi finale), 5 problemi tolti; percorsi misurati nel gioco vero (prima volta 9 azioni e 33-40 s; chi torna 11 azioni e 42 s; «Gioca ancora» 2 clic e 24 s).
- Trovato da correggere in ogni caso: immagini della guida e sfondo del tutorial con i loghi di un circuito professionistico reale anche nel generico (D8).
- Non verificato: telefono vero, Windows, ledwall, persone vere online (il registro è spento nel generico).

## 25/11/2026 · B85.2 progetto e direzioni grafiche (interrotto dall'utente, pacchetti invariati)
- File: `docs/b85/RIPRESA.md` (passaggio di consegne), `docs/b85/progetto-bozza.md`, `docs/b85/direzioni/` (brief, d1 «Figurine», d2 «Telecronaca a fumetti», d3 «Pittogrammi» a metà: tavole, schermate HTML, prototipi three.js dei personaggi, immagini ridotte). Nessun file del gioco toccato.
- Intervento: risposte dell'utente alla diagnosi registrate; lavoro a più agenti avviato (progetto, brief, tre direzioni, giuria, rifinitura) e fermato su richiesta dopo brief, progetto in bozza, d1 e d2; immagini Higgsfield (16, circa 12 crediti) generate in un progetto apposta, scaricate, progetto cancellato.
- Verifiche: test del sito verdi prima del commit; le schermate HTML delle direzioni puntano a sfondi dello scratchpad e nel repository non si aprono così come sono (si rifanno dal gioco, vedi `RIPRESA.md` §3).
- Non verificato: nessuna giuria sulle direzioni; progetto non criticato; prestazioni dei prototipi dei personaggi solo stimate.

## B85.2 passo 1 · Direzione 3 «Pittogrammi» completata (25/11/2026, sera) · [x] (solo documenti, pacchetti invariati)
- File: `docs/b85/direzioni/d3/schermate/` (d3.css, pagina.js, qrcode.js, 9 pagine), `d3/tavola.html` → `tavola.jpg`,
  `d3/fonts/` (Barlow 500/700 e Barlow Condensed 600, OFL, copie di `natpf-tennis/fonts`), `d3/img/schermate-*.jpg`,
  `proto-p-sagoma.jpg`, `prova-quarto-*.jpg`, `d3/foto.mjs`, `d3/LEGGIMI.md`; `docs/b85/RIPRESA.md` (passo 1 fatto).
- Verifiche: 11 foto senza errori di pagina; schermate guardate (sistemati: personaggio coperto nel campo base, titolo
  a capo nella partita, contenitore del telefono); prototipo 246 chiamate, 23.292 triangoli, 4 personaggi [misurato].
- Non verificato: telefono vero, ledwall, GPU vera, Android, animazioni, lettura dal vivo a 4 m; nessuna giuria ancora.

## B85.2 passo 2 · Critiche e progetto rivisto (25/11/2026, sera) · [x] (solo documenti, pacchetti invariati)
- File: `docs/b85/critica/critica-esperienza.md` (41 rilievi, tabella D1-D29, metodo per schermata, numeri, decisioni),
  `docs/b85/critica/critica-fattibilita.md` (41 rilievi verificati sul codice con file e riga), `docs/b85/progetto.md`
  (1581 righe: bozza rivista, §0.2 con otto domande, blocchi P1-P11 divisi in 18, §8 «Rilievi della critica»),
  `docs/b85/RIPRESA.md` (passo 2 fatto).
- Verifiche: tre agenti indipendenti (due critici e un revisore); i rilievi sul codice ricontrollati dal revisore sui file.
- Non verificato: nessun gioco, prova o browser aperto in questo passo; tempi stimati; doppio fallo nel motore da
  verificare; tempo di rilascio di un id sul server pubblico di PeerJS.

## B85.2 passo 3 · Giuria delle tre direzioni (25/11/2026, sera) · [x] (solo documenti)
- File: `docs/b85/giuria/` (LEGGIMI con la tabella dei voti, tre verdetti, immagini della scena vera e della prova dei 4 m,
  script di misura), `docs/b85/RIPRESA.md` (passo 3 fatto).
- Verifiche: misure nella scena vera del gioco (SwiftShader) con il prototipo di ogni direzione al posto degli attori;
  schermate ridotte a un quarto; pagine HTML misurate con Playwright.
- Non verificato: Android, GPU vera, ledwall, animazioni, persone vere.

## B85.3 · Personaggi 3D veri, prova nella scena del gioco (25/11/2026, sera) · [x] (solo documenti, pacchetti invariati)
- Richiesta: l'utente boccia le tre direzioni e chiede modelli 3D («Cartoon 3D curato», facce non troppo cartoon, tosti).
- File: `docs/b85/personaggi-3d/` (LEGGIMI con tavola e misure, `img/` sei disegni e schermate della scena, `modelli/`
  sei GLB alleggeriti 0,73–0,89 MB, `strumenti/scena3d.mjs`, `higgsfield-jobs.txt`).
- Intervento: 6 disegni (`gpt_image_2_6`) → 6 modelli (`meshy_v7_image_to_3d`, posa A, 20.000 triangoli, scheletro):
  stesso scheletro di 24 ossa di Lob e Drop; alleggeriti con `scripts/mascotte-modelli.py --solo lob`; provati al posto
  delle mascotte (instradamento di Playwright) con tre misure da persona nel rig solo dentro la prova.
- Verifiche: scena fiera 1280×720 SwiftShader: 153 chiamate (come oggi con Lob e Drop), 1.468.032–1.469.400 triangoli
  (oggi 1.444.362); nessun errore di pagina; gioco automatico in tempo reale con servizio e scambi; schermate guardate
  (corretto il braccio libero che si allungava fino a terra). Higgsfield: 268,5 crediti, progetto cancellato.
- Non verificato: GPU vera, Android, ledwall, card di fine partita, doppio con quattro modelli, ginocchia (gambe rigide
  dello strumento delle mascotte), viso dinamico, tempi di caricamento.

## B85.4 · Personaggi Gen Z in 3D nel gioco, voce spenta (25/11/2026, sera) · [x] (pacchetti non rifatti)
- Richieste: «Vanno, rifiniscili» + serie cartoon tondeggiante diversa dal gioco di riferimento; poi «ragazzini, Gen Z,
  pop culture, aura battle; niente anziani; gli altri troppo seri».
- File: `natpf-tennis/src/natpf/natpf_personaggi3d.js` (nuovo), `natpf_mascot_rig.js` (RIG_PROFILES, legKnee),
  `natpf_mascot_models.js` (personaggi, PERSONA_LOOK), `natpf_character.js` (natpfPersona3d), `public/media/personaggi/`
  (11 GLB, 5,5 MB), `scripts/mascotte-modelli.py` (--persona), `scripts/pacchetto-cloudflare.mjs` (FIERA_ONLY),
  `test/natpf-b85-personaggi3d.test.mjs` (nuovo), `test/natpf-b58-mascotte.test.mjs`; documenti in `docs/b85/personaggi-3d/`.
- Verifiche: test delle mascotte invariati (66/66), test nuovi 6/6; prove nel browser (scena fiera, SwiftShader): 11
  personaggi in singolo e 4 in doppio, nessun errore di pagina, 178–182 chiamate (tennisti di oggi 314), doppio 292.
- Non verificato: GPU vera, Android, ledwall, programma Windows, card di fine partita, viso dinamico, effetti «aura».
- Higgsfield serie 2 e 3: id in `docs/b85/personaggi-3d/higgsfield-jobs.txt`.

## B85.5 · Impugnatura, busto e mano libera dei personaggi 3D (25/11/2026, sera) · [x] (pacchetti non rifatti)
- Richiesta: «migliorare il modo in cui impugnano la racchetta, così come la direzione e i movimenti».
- File: `natpf-tennis/scripts/mascotte-modelli.py` (chiudi_pugno, extras natpfPugno), `src/natpf/natpf_mascot_rig.js`
  (poseGripArm, freeGrip, torsoTwist), 11 GLB rifatti, `test/natpf-b85-personaggi3d.test.mjs` (+1), `test/mascotte-glb.mjs`
  (extras come GLTFLoader), `docs/b85/personaggi-3d/` (LEGGIMI §B85.5, genz/colpi-dopo.jpg, strumenti/colpi.mjs).
- Verifiche: gioco 2104/2104, sito 347/347, build ok; fotogrammi di servizio, dritto e rovescio guardati da vicino.
- Non verificato: GPU vera, Windows, telefono vero in partita (pose del motore con i gesti veri).

## B85.6 · Pose da tennista per i personaggi 3D (25/11/2026, sera) · [x] (pacchetti non rifatti)
- Richiesta: movimento delle mani e impugnatura durante il colpo non realistici.
- File: `natpf-tennis/src/natpf/natpf_persona_colpi.js` (nuovo: pose chiave), `natpf_mascot_rig.js` (personaStroke,
  poseStrokeArms, solveArmTo, armToPalm; spalle che girano; racchetta che segue il pugno), documenti e foglio
  `docs/b85/personaggi-3d/genz/colpi-pose.jpg`.
- Verifiche: gioco 2104/2104, sito 347/347, build ok; fotogrammi di dritto, rovescio e servizio guardati.

## B85.7 · Polso con i limiti di una persona (25/11/2026, sera) · [x] (pacchetti non rifatti)
- Richiesta: «la rotazione del polso mi sembra ancora innaturale».
- File: `natpf-tennis/src/natpf/natpf_mascot_rig.js` (WRIST, limitWrist, solveFist, bestFist), test nuovo in
  `test/natpf-b85-personaggi3d.test.mjs`, documenti e foglio `docs/b85/personaggi-3d/genz/colpi-polso.jpg`.
- Verifiche: gioco 2105/2105, sito 347/347, build ok; fotogrammi guardati.
- Da tenere d'occhio: ampiezza del dritto un po' ridotta dai limiti del polso.

## B85.8–B85.9 · Scelta del personaggio 3D in fiera e aura (25/11/2026, sera) · [x] (versione nel B85.10)
- File: `natpf-tennis/src/natpf/natpf_personaggi3d.js`, `natpf_personaggi.js` (cast persone3d), `natpf_lobby.js`
  (_buildChars3d, _paintChars3d), `natpf_character.js`, `natpf_aura_campo.js` (nuovo), `natpf_edition.js`, edizioni,
  `index.html`, `natpf-ui.css`, `public/media/personaggi/ritratti/` (11 webp), test b85 (+3) e lob-drop.
- Verifiche: gioco 2108 (2107 + il test dei personaggi aggiornato, ripassato), sito 347/347, build ok; prova nel browser
  `docs/b85/personaggi-3d/strumenti/scelta3d.mjs` tutta OK.

## B85.10 · Versione 2026-11-25.1 con i personaggi 3D (25/11/2026, sera) · [x] pubblicata
- File: `site/js/tennis/version.js`, `site/tennis/build.json`, `natpf-tennis/lan/LEGGIMI.txt`, `natpf-desktop/novita.txt`.
- Verifiche: gioco 2108/2108, sito 347/347, desktop 64/64, LAN 15/15, build fiera ok. Zip Cloudflare
  `natpf-simulator-cloudflare-2026-11-25.1.zip` 24.082.625 B, sha256
  `0977bc2978b44362ebbc59d372f6c263deb2ab0a128fcbe9ecb5e5ae02a8da2f`, senza `media/personaggi` (FIERA_ONLY), provato
  estratto: versione giusta, edizione fiera, nessun errore di pagina, voce «Personaggi 3D» assente (solo Windows).
- Installer: workflow `natpf-windows.yml` run 87 riuscito (4 min 23 s); su R2 `windows/latest.json` = 2026-11-25.1,
  link fisso 134.712.173 B, sha256 `688d10c5c27b68f5a34967a5ffb5ec8de0f9b987f667d0110e9bbe29fa902c98` (scaricato e
  ricontrollato: 11 GLB e 11 ritratti in `media/personaggi`, nessuna chiave).
- Non verificato: installazione e partita su un PC Windows vero, GPU vera, telefono vero con i personaggi 3D.

## B85.11 · Menu nuovo «Campo base», prototipo nel gioco (25/11/2026, sera) · [x] (dietro ?menu=nuovo, nessuna versione)
- File: `natpf-tennis/src/natpf/natpf_campo_base.js`, `natpf-tennis/natpf-campo-base.css` (nuovi), `natpf_ui.js` (import
  solo con il parametro), `natpf_aura_campo.js` (aura ferma per il menu), `docs/b85/menu-nuovo/`.
- Verifiche: gioco 2108/2108, build ok; 8 foto (A/B × fiera/casa × 1280×720 e 1024×600) senza errori né scorrimento.
- Non collegati nel prototipo: telefono, Altre scelte, Altro, comandi in alto; «Gioca» porta alla pagina di oggi.

## B85.12 · Campo base «Sticker pop» collegato (26/11/2026) · [x] (dietro ?menu=nuovo, nessuna versione)
- Scelta dell'utente: stile B. File: `natpf-tennis/src/natpf/natpf_campo_base.js` (collegato alla lobby: modalità, velocità,
  durata, personaggi, QR e stato del telefono, Gioca, Altro, comandi; vista al posto del menu principale), `natpf-campo-base.css`.
- Verifiche: prova nel browser `docs/b85/menu-nuovo/campo-base-flusso.mjs` 11/11 OK (casa e fiera), gioco 2108/2108, sito
  347/347, build ok.
- Da fare: due telefoni (In due qui), A distanza, telecomando dello staff, accensione di base.

## B85.13 · Campo base completato e acceso di base (26/11/2026) · [x]
- Scelta dell'utente: «Completa e accendi». File: `natpf_campo_base.js` (acceso di base, `?menu=vecchio`; senza personaggi
  3D; In due qui con due QR; A distanza con invito e codice; `gioca`, `inVista`), `natpf_ui.js` (sempre nel browser),
  `natpf_lobby.js` (frecce e Invio sui pulsanti del Campo base), `natpf_remote.js` (Gioca dal telecomando),
  `natpf-campo-base.css`, `index.html` (foglio collegato), `test/natpf-b85-campo-base.test.mjs` (nuovo),
  `docs/b85/menu-nuovo/campo-base-flusso.mjs`.
- Verifiche: gioco 2112/2112, sito 347/347, build ok; browser casa 17/17, fiera 1024×600 14/14, `natpf-menu.mjs` 75/75.
- `natpf-telecomando.mjs` 2/3 uguale senza le modifiche (rotta da prima). Prove automatiche: menu vecchio senza parametro.
- Non verificato: telefoni veri, partita a distanza vera, Windows vero, ledwall.

## Versione 2026-11-26.1 · menu nuovo acceso di base (26/11/2026) · [x] pubblicata
- File: `site/js/tennis/version.js`, `site/tennis/build.json`, `natpf-tennis/lan/LEGGIMI.txt`, `natpf-desktop/novita.txt`;
  `natpf_campo_base.js` (senza personaggi 3D: «Tu» / «Avversario», etichette piccole tolte).
- Verifiche: gioco 2112/2112, sito 347/347, desktop 64/64, LAN 15/15, build fiera ok. Zip
  `natpf-simulator-cloudflare-2026-11-26.1.zip` 24.089.767 B, sha256 `adc93fe475528bcd2a2e8318b4c61f18a04bb8d1b1bf8a56e18dc7e82dfb56fc`,
  senza `media/personaggi`, provato estratto: Campo base con `?menu=nuovo` senza nastro, nessun errore di pagina.
- Installer: run 88 riuscito; `windows/latest.json` = 2026-11-26.1; link fisso 134.742.216 B, sha256
  `69b4e78930b48a8559d4e4d22259e619f9e762942451b7284a98f27a0013d8b4` = manifesto.
- Non verificato: contenuto dell'installer aperto (strumento di estrazione non permesso), installazione su un PC Windows
  vero, telefoni veri, partita a distanza vera.

## B86 · Super Shot: interfaccia, tabellone, Aura shot, cosmetici, movenze, CPU e servizio (26/11/2026)
- File e scelte: `docs/b86/LEGGIMI.md` (tabella per area), `docs/b86/personaggi.md`, `docs/b86/movenze.md`,
  `docs/b86/cpu-servizio.md`, `docs/b86/piano-movenze.md`.
- Verifiche sul codice unito: gioco 2167/2167, sito 347/347, `npm run build` ok; prove nel browser (screenshot a 1440,
  1024, 768, 375, 320 e 1920 px; percorsi d'errore; Spogliatoio; avvio da tastiera) con Chromium software.
- Non verificato: telefono vero, Windows, GPU vera, ledwall, mancini e doppio con le movenze nuove.
- `9b55ea3`: rovescio a due mani vero dai video 8 e 9 (`docs/b86/movenze.md` §2.1; il dritto specchiato resta come
  riserva), `quotaLancio(y)` per il servizio sul lancio più basso. Gioco 2169/2169, sito 347/347, build ok; impronta dello
  scambio uguale con movenze accese e spente. Pubblicato su GitHub con push (richiesta dell'utente).

## B86 · Campi del generico: salto di qualità grafica (26/11/2026) · [x] senza versione
- File nuovi: `natpf-tennis/src/natpf/natpf_superfici.js` (superfici, righe, rete, cielo, nuvole, ombre a terra, mappa
  d'ambiente), `natpf_qualita.js` (livelli Alta/Media/Bassa, scelta automatica, controllo fps), `natpf_prova_grafica.js`
  (`?prova=grafica`), `test/natpf-b86-campi.test.mjs` (19), `docs/b86/campi.md`. Toccati: `natpf_campo_aperto.js`,
  `natpf_campi_aperti.js`, `natpf_arena.js`, `natpf_camera.js`, `natpf_edition.js` (`grafica.livelli`: vero nel generico,
  falso in fiera), `natpf_lobby.js` e `index.html` (riga «Qualità grafica» nelle Opzioni, solo generico), `game_engine.js`
  (solo il caricamento di `?prova=grafica`), `edizioni/*.js`, `site/js/tennis/arena.js` (immagini del pannello caricate una
  volta), `test/natpf-campi-b81.test.mjs`.
- Correzione mia dopo il controllo delle foto: le nuvole sfumavano verso il bianco trasparente (alone chiaro sulle nuvole
  colorate del tramonto della terra) e avevano più luci sovrapposte che facevano cerchi visibili: ora sfumano verso lo
  stesso colore e hanno una luce sola (`disegnaNuvole`). Riguardato nel browser su terra e aperto.
- Verifiche: fiera 0 pixel diversi su 1.296.000 in 4 inquadrature; gioco 2188/2188, sito 347/347 (campi rifatti dopo la correzione delle nuvole: 76/76), build generica e
  della fiera ok. Numeri prima/dopo (chiamate, triangoli, memoria, contrasto della palla) in `docs/b86/campi.md`.
- Non verificato: GPU vera (SwiftShader dà immagini fedeli ma tempi senza senso), Electron, telefoni, ledwall, tremolio in
  movimento, WebGL1. Le soglie automatiche dei livelli sono ragionate, non misurate.

## B86 · Fluidità dei movimenti: servizio e risposte (27/11/2026) · [x] senza versione

Richiesta dell'utente: «Fai nuovo giro sui movimenti per far sì che siano fluidi e naturali, soprattutto durante il
servizio e le varie risposte». Solo generico (Super Shot), solo l'aspetto, niente video nuovi.
- File: `natpf-tennis/src/natpf/natpf_movenze.js` (tempo della clip a tratti e gesto compatto, clip che entra mentre
  l'altra esce, molla per i salti di posa e per il verso della racchetta, servizio con attesa viva e lancio noto della CPU,
  chi risponde largo e basso con passo avanti e split-step 0,1 s prima del colpo, attesa viva, bacino con una molla,
  racchetta per rotazione e chiavi con Hermite), `natpf_mascot_rig.js` (solo con le movenze: ginocchio, presa con
  isteresi e passaggio, polso continuo, gomito, presa vicino all'impatto, mira, esultanza sfumata), `natpf_movenze_toy.js`
  (esultanza sfumata), `natpf_character.js` (radice senza il saltello della corsa con le movenze), `natpf_contatto_visivo.js`
  (split-step della posa, `nellaRadice`, `pesoContatto(…, lento)`), `scripts/movenze/fluidita.mjs` (nuovo),
  `test/natpf-b86-movenze.test.mjs` (7 prove nuove), `docs/b86/movenze.md` §8.
- Verifiche: misura senza browser su 24 punti «casual» e 16 «pro», personaggi 3D e del codice, prima (copia di `327d3f9`)
  e dopo: scatti al secondo posa 6,0 → 1,4, 3D 14,9 → 6,4, codice 6,4 → 2,8; posa ferma 18% → 0% (chi risponde 100% →
  0%); split-step al servizio 0/24 → 24/24, nello scambio 27/141 → 141/141; tempo della preparazione p95 2,6 → 1,8–2,2.
  Impronta `b86-scala` identica accese e spente (con e senza viso) e uguale a prima. Gioco 2195/2195, sito 347/347, build
  generica e della fiera ok. Ricontrollo prima del commit, insieme a `9752fdc`: gioco 2199/2199, sito 347/347, build
  generica e della fiera ok, impronta `b86 6` con traiettoria `8bee32e7a0888ded` (uguale). Video prima/dopo e fogli nello scratchpad (`b86/fluidita/consegna/`).
- Non verificato: telefono vero, GPU vera, ledwall, mancini nel browser, doppio, prima persona, moviola. Restano (§8.6):
  un piccolo scatto del braccio sinistro dei personaggi 3D a metà dell'attesa del servizio, la mano libera all'inizio
  dell'esultanza, schiacciata non misurata (nessuna nelle partite).

## B86 · Verso dei personaggi uscendo dal menu Super Shot (27/11/2026) · [x] `9752fdc`, senza versione

Difetto trovato facendo le foto per il trailer: partita avviata dal menu Super Shot (Gioca → Avanti → durata) con il
giocatore vicino girato verso la camera per tutta la partita (radice a 0,18 rad, la posa di «Pronti a giocare», invece di
π): servizio e colpi «al contrario», ritratto di fine partita di spalle. Solo personaggi disegnati nel codice (web).
- File: `natpf-tennis/src/natpf/natpf_verso_di_gioco.js` (nuovo: verso del motore alla creazione, π dal lato sideSign > 0),
  `natpf_super_shot.js` e `natpf_campo_base.js` (uscendo di vista rimettono il verso), `test/natpf-b86-verso.test.mjs` (4).
- Verifiche (copia pulita di `327d3f9` + correzione): gioco 2191/2192 (1 saltato: LAN senza npm ci), sito 347/347, build
  generica e della fiera ok. Nel browser dal percorso vero (Gioca → Avanti → 1 game): radice a π in partita (prima 0,18),
  avversario 0 (prima −0,22); Allenamento e Minigiochi dal menu: π. Foto prima/dopo nello scratchpad (`b86/verso/`).
- Non verificato: telefono vero, GPU vera, programma Windows con i personaggi 3D (là il difetto non si vedeva).

## Trailer di Super Shot: pacchetto per Claude (27/11/2026) · [x] fuori dal repository

Richiesta dell'utente: trailer di 30 s di Super Shot come gioco nuovo, con tutte le reference da dare a Claude e una
guida passo passo. Pacchetto nello scratchpad (`b86/trailer/`, niente nel repository): brief con storyboard di 15 battute
a 120 BPM, regole (immagini del gioco e gesti solo veri, niente fiera né marchi), riprese dal vero, 17 schermate vere
1920×1080, guida e messaggio per Claude; risposte di prova ai passi 1–4 del brief (`b86/trailer/risposte-claude/`: 28
tagli, 22 clip di gioco G01–G22). Prossimo: registrare le clip di gioco dopo il giro sulle movenze.

## Trailer di Super Shot: kit per Higgsfield con le clip di gioco (27/11/2026) · [x] fuori dal repository

Richieste dell'utente: il trailer lo monta lui su Higgsfield («dammi tutto il materiale necessario»), riga «Disponibile su
PC Windows da dicembre 2026», tutto in un'unica consegna. Scelte dell'utente: slogan «PHONE UP. GAME ON.» / «TELEFONO IN
MANO. SI GIOCA.», musica e voce «Aura shot!» generate con l'IA (9,41 crediti, con il suo sì).
- Consegnato `trailer-super-shot-TUTTO.zip` (387 MB, scratchpad `b86/trailer/`): `01-clip-di-gioco/` 27 MP4 1920×1080
  30 fps CRF 13 senza audio (G01–G22, `-it`/`-en` per G03, G14, G15, G16, G19; `ELENCO-CLIP.md`, `fogli/`),
  `02-titoli-png/` 57 PNG trasparenti 16:9 e 9:16 (caratteri Barlow OFL), `03-audio/` musica A/B, 3 voci «Aura shot!» e 7
  voci del gioco, `04-riferimenti/`, `05-testi/` (lista di montaggio, stile dei titoli, riprese, prompt), `06-pacchetto-per-claude/`,
  guida `00-LEGGIMI-PRIMA.md` con i fotogrammi da usare per ogni taglio.
- Clip registrate fotogramma per fotogramma da una copia privata di `d1e847b` (edizione generica, grafica Alta, nessun
  file del gioco cambiato). Messo in scena: match point 40-30 (G14–G21, stesso punto da 8 camere, colpi controllati
  negli stessi passi), nomi LEO · OMAR scritti nel tabellone (contro il computer il gioco scrive TU/AVV), segnale del
  momento giusto spento. Riepiloghi delle clip guardati: G01, G02, G08, G10, G14-en, G15-it, G18.
- Limiti: niente audio nelle clip (si registra a parte); «MOVIOLA» e «SCAMBIO CALDO» restano in italiano nelle `-en`;
  G15 torna alla camera di gioco dal fotogramma 264; G02 (moviola) larga, con LEO piccolo; copia `G02-2x` lasciata fuori
  per il limite di 400 MB dell'invio. Musica generata senza lo stop a 21,5 s chiesto: si fa nel montaggio.
- Non verificato: musica e voci non ascoltate da me; clip disegnate senza scheda video (SwiftShader).

## B86 · Super Shot: tre difetti piccoli (28/11/2026) · [x] su GitHub, senza versione

Scelta dell'utente («3 difetti piccoli»), trovati facendo il trailer. Solo il generico: la fiera resta identica.
- File: `edizioni/generico.js` e `torino-2026.js` (voce `livelli.nomi`: Super Shot Lenta/Media/Su misura/Esperto/Leggenda, la
  fiera null), `natpf_who.js` (`levelName`, `levelText`), `natpf_match_stats.js` e `natpf_end_card.js` (kicker, card,
  suggerimenti), `natpf_lang.js` (in inglese Slow/Medium/Adaptive), `natpf_super_shot.js` e `natpf-super-shot.css` (classe
  `mezzo`, `--ambra`), `natpf_scoreboard.js`, `natpf_point_call.js`, `natpf_ui.js`, `game_engine.js` (castNames: nomi dei
  personaggi in singolo contro il computer, il soprannome vince), test `natpf-b86-difetti.test.mjs` (5).
- Verifiche: gioco 2204/2204, sito 347/347, build generica e della fiera ok, impronta `b86 6` uguale (traiettoria
  `8bee32e7a0888ded`). Nel browser (Chromium senza scheda video): partita intera a «Lenta» → «FINE PARTITA · LIVELLO «LENTA»»,
  card «LEO · Livello «Lenta»»; tabellone in partita «GIADA … VIOLA»; pallino rosso/ambra/verde nei tre stati (stato del
  telefono simulato in pagina). Schermate nello scratchpad `b87/verifica/`.
- Non verificato: telefono vero, GPU vera.


## B88 · Verso dei personaggi in fiera (28/11/2026) · [x] `9da3e9d` su GitHub, senza versione

Segnalazione dell'utente sulla 2026-11-26.1 (foto: Drop al servizio girato verso la camera). Documento `docs/b88/LEGGIMI.md`
(come si è aggiornato il programma, causa, correzione, inventario delle novità per la fiera, cosa serve per pubblicare).
- Versione dell'utente: **2026-11-26.1** (`e493ce4`, fiera): manifesto pubblico `windows/latest.json` letto il 28/11
  (134.742.216 B, sha256 `69b4e789…d8b4`); nessun commit dopo tocca `version.js` o `natpf-desktop/`.
- Causa: Campo base acceso di base nella 26.1 anche in fiera; `posa()` gira le radici a 0,18 / -0,22 rad e il motore le
  gira solo in `_createActor`. A HEAD `9752fdc` le rimetteva solo quando il Campo base esce di vista (ogni 250 ms).
- File: `natpf-tennis/src/game_engine.js` (`rimettiVersoDiGioco` all'uscita dal menu in `_natpfBackdropFrame` e a ogni
  servizio in `_setupPointServe`), `src/natpf/natpf_verso_di_gioco.js` (anche i compagni del doppio),
  `src/natpf/natpf_campo_base.js` (`posa` esportata, stesso codice), test `test/natpf-b88-verso-fiera.test.mjs` (10).
- Verifiche: test nuovo 10/10, senza la correzione 5/10 (Campo base → partita e rivincita, pose di Super Shot, uscita dal
  menu, moviola di riserva, controllo del codice); gioco **2214/2214**, sito **347/347**, build generica e della fiera ok.
  Impronte identiche prima/dopo: `b86-scala b86 6` traiettoria `8bee32e7a0888ded…`; `b86-cpu-servizio --impronta` fiera
  `afbcac23abc18ad4`, generico `9d17975be709ea66`; `fine-partita --impronte` (fiera) `9bf8cfa8d4da57f7`,
  `6c34ceb3678b6896`, `ed05dbe833424db2`, uguali anche sulla 26.1 (`e493ce4`).
- Nel browser (Chromium con SwiftShader, 1280×720, edizione fiera, server di sviluppo come il programma Windows: modelli 3D
  delle mascotte e personaggi 3D presenti), radice di chi gioca / avversario al servizio:
  26.1 Campo base → partita: Classici 0,18 / -0,22 (e in campo i personaggi 3D, non i Classici), Lob & Drop 0,18 / -0,22
  (come nella foto), Personaggi 3D 0,18 / -0,22; modalità fiera dello stand (`?stand=fiera`, Campo base al posto della
  pagina della fiera) 0,18 / -0,22; fine partita → «Rivincita» 0,18; «Menu» → di nuovo «Gioca» 0,18. Menu di prima
  (`?menu=vecchio`): π / 0. Correzione: π / 0 in tutti questi percorsi (Campo base con i tre personaggi, rivincita, partita
  dopo il ritorno al Campo base, menu di base, modalità fiera dello stand). Schermate e registri nello scratchpad `b88/foto/`, `b88/log/`; foglio `b88/foto/foglio-prima-dopo.jpg`.
- Non verificato: programma Windows vero, GPU vera, telefoni veri e telefoni dello stand abbinati (nella prova dello stand
  il «Gioca» è partito con mouse e tastiera di prova), ledwall. Nella prova della rivincita i punti li dà la sonda
  (`_awardPoint`), la fine partita e la rivincita sono quelle del gioco.

## B88 · Versione 2026-11-28.1 solo per la fiera, Tennis Simulator trattenuto (28/11/2026) · [x] pubblicata

Decisione dell'utente: pubblicare la correzione del verso solo per NATPF Simulator; il programma generico «Super Shot» non
pubblica niente con questa versione; personaggi 3D in fiera come oggi.
- File: `.github/workflows/tennis-simulator-windows.yml` (voce `TENNIS_SIMULATOR_CANALE: trattenuto`, lavoro «canale»,
  `windows-exe` con `needs: canale` e `if` sul canale aperto), `natpf-desktop/test/prodotto.test.mjs` (test «B88
  workflow»), versione in `site/js/tennis/version.js`, `site/tennis/build.json`, `natpf-tennis/lan/LEGGIMI.txt`, riga in
  `natpf-desktop/novita.txt`; documenti (`docs/b88/LEGGIMI.md` §8 con come riaprire il canale generico).
- Verifiche prima del push: gioco 2214/2214, sito 347/347, LAN 15/15, desktop 65/65, build generica («Super Shot») e della
  fiera ok. Build della fiera con `vite preview` nel browser, senza il segnale delle prove automatiche: menu di prima, niente
  Campo base (anche con `?stand=fiera`), versione 2026-11-28.1, radici π / 0; partita dal menu di prima con Lob & Drop e
  Classici π / 0; nessun errore della pagina. Zip Cloudflare `natpf-simulator-cloudflare-2026-11-28.1.zip` 24.164.183 B,
  sha256 `18acdc6c9e0d38adc349a81b664401fa37046db862771e1eec27e4fae3376c4f` (scratchpad `b88/pacchetti/zip/`), estratto e
  servito da un server statico: fiera, 2026-11-28.1, niente Campo base, partita con Lob & Drop π / 0, 404 attesi
  (`/api/match/state`, `/natpf/registro.json`, `/lan/status`).
- Stato del canale generico prima del push (pubblico): `tennis-simulator/latest.json` = 2026-11-26.1, sha256 `dad13bdc…5648`.
- Pubblicata (`51bbc7f`): `windows/latest.json` = 2026-11-28.1, `NATPF-Simulator-Setup-2026-11-28.1.exe` 134.797.472 B,
  sha256 `b49b7b1445344fd8579bee577a35fec5985b44e42bb3f02aa7c87eb7f143de93`, 2026-11-28T12:01:09Z; «NATPF eseguibili
  Windows» run 89 (actions/runs/46142281820) riuscito; «Tennis Simulator eseguibili Windows» run 10 (actions/runs/46142281836)
  in 6 s con l'installer saltato, `tennis-simulator/latest.json` fermo alla 2026-11-26.1 (sha256 `dad13bdc…5648`). Zip
  Cloudflare consegnato all'utente. Verifiche dell'agente che ha pubblicato (dati passati in questo registro dal B90).

## B90 · Quattro difetti di Super Shot dalla verifica nel browser e prova «training flow» della CI (28/11/2026) · [x]

Commit `db98cfb` (su GitHub, senza versione nuova né pacchetti).

Dalla verifica finale nel browser del B87 (scratchpad `b87/verifica-finale/RIEPILOGO.md`, D1–D4). Solo edizione generica.
- File: `natpf-tennis/src/natpf/natpf_super_shot.js` (D1: `viewport()` in `posizionaNomi` e `posa`, angolo dell'area per le
  targhette sopra il nastro; D2: `SOGLIA_VERTICALE` = 21/20 e `verticale()`; D3: tolti `auto`/`ui.superShotAuto` e il clic di
  ripartenza in `sincronizza`; D4: `motivoPronti()`, scheda con due QR «Il tuo amico» / «Il tuo telefono» finché il telefono
  di chi invita non è collegato, spunta al posto del QR d'invito con l'amico entrato, chiave della scheda con `phoneLinked`,
  pillola: «Pronti» se il telefono manca e non si è lì, altrimenti foglio del telefono), `natpf-tennis/natpf-super-shot.css`
  (D2: colonna `not (min-aspect-ratio: 21/20)`, 4:3 `(min-aspect-ratio: 21/20) and (max-aspect-ratio: 3/2)`, ritocco dei
  quadrati solo per «Pronti a giocare» `(min-aspect-ratio: 1/1) and (not (min-aspect-ratio: 21/20))`; D4: `.ss-invito-riga`,
  `.ss-due.amico`), `natpf-tennis/src/natpf/natpf_ui.js` (D3: in `_bindStart` niente `_pageTrial({ force: true })` con
  Super Shot in vista: scambi di prova e `_startMatchNow`, come la fiera; `this.superShot` c'è solo nel generico),
  `natpf-tennis/src/natpf/edizioni/torino-2026.js` (solo il commento della riga `colpi`), test nuovo
  `natpf-tennis/test/natpf-b90-super-shot.test.mjs` (7), `tools/e2e/natpf-training-flow.mjs` (telefono finto).
- Nel browser, prima (server di sviluppo, Chromium con SwiftShader, sensori del telefono finti via CDP): D1 menu con la posa
  larga, personaggio proiettato a x 742–753 in un'area di 720, Chi gioca «Tu LEO» a x 681 e «Avversario OMAR» a x 1527;
  D2 720×720 menu a sinistra sopra il personaggio al centro (posa «menu-v»), nome nascosto; D3 «Sono pronto» → scambi di
  prova → «Pronti a giocare», «Come ti chiami?» di nuovo, secondo «Sono pronto»; con la durata sul computer partita da sola
  ma nome richiesto; D4 amico entrato, pillola «Telefono da collegare», nessun QR del telefono, pillola e «1 game» senza
  effetto, «Aspetta che il tuo amico entri». Dopo: D1/D2 a 720×720 (finestra e area) e Ledwall 2×2 (1080×1080 dentro
  1920×1080): menu in colonna con il personaggio sopra, Chi gioca con i nomi a 265 e 399, «Pronti a giocare» su due colonne
  senza niente fuori, Spogliatoio come prima; 1280×720, 1024×768 e 720×1280 come prima. D3 «Sono pronto» e durata: scambi di
  prova saltati dal telefono e poi la partita (SERVE_STANCE, tabellone LEO · OMAR, radici π / 0), mai di nuovo «Pronti» né
  il nome. D4: prima dell'amico due QR e «Manda l'invito al tuo amico e collega il tuo telefono…»; amico entrato: spunta,
  «Il tuo amico è entrato: collega il tuo telefono e si parte con 1 game.»; pillola → foglio «Collega il telefono»; «Al
  meglio di 3» scelta senza partire; telefono di chi invita collegato dal QR della scheda: «Telefono pronto», «Il tuo amico
  sta preparando la racchetta…» (il Player 2 di prova non ha il telefono). Nessun errore della pagina. Foto nello
  scratchpad `b90/` (`prima-*`, `dopo-*`, `dopo2-*`, `build-*`), copioni in `b90/strumenti/`, misure in `b90/log/risultati.jsonl`.
- Verifiche: test nuovi 7/7; senza le correzioni (sorgenti di prima) 6 su 7 falliscono, verde solo la prova della fiera
  (D1 posa larga, D2 «rapporto 1.000: 2 regole insieme», D3 «si torna a Pronti», D4 niente QR del telefono). Gioco
  **2221/2221**, sito **347/347**, `npm run build` e `NATPF_EDIZIONE=torino-2026 npm run build` ok, nel CSS minificato le
  condizioni `@container` intatte; build generica servita con `vite preview` a 720×720 come il server di sviluppo. Impronte
  identiche: `b86-scala b86 6` traiettoria `8bee32e7a0888ded…`, `b86-cpu-servizio --impronta` fiera `afbcac23abc18ad4`,
  generico `9d17975be709ea66`.
- Prova della CI «Browser NATPF training flow tests»: rossa a ogni push dal 22/11 (`90bffd0`, run 45075464789; ultima verde
  `72de128`, run 45011718673), sempre le stesse 4 verifiche su 21. Causa: B77 `5d70cde` «Assi del giroscopio: Corretti» di
  base (il gioco manda ax 1, la pagina del telefono Android riordina la rotazione da Chrome a W3C, `motion-sign.js`); il
  telefono finto della prova ha il nome di un Android ma mandava la rotazione già nell'ordine del W3C. Prova: con l'evento
  nell'ordine di Chrome (α = x, β = y, γ = z) la stessa prova fa 21/21 (destro) e 21/21 (`HAND=left`); in locale prima 17/21
  con gli stessi KO della CI. Correzione nel solo telefono finto. Lo stesso telefono finto (ordine del W3C su un Android) è
  anche in prove nel browser fuori dalla CI: natpf-diag-session, -fiera-layout, -fiera-telefoni, -flusso-tocchi,
  -fuori-vero, -gameplay-23-10, -latency, -mano-sicura, -mira-lato, -nuovo-giocatore, -phone-blackout, -phone-keep,
  -phone-upright-19-10, -rally, -registro-sensori, -scambi-di-prova, -servizio-lancio, -servizio-scelta, -split-ready,
  -stesso-schermo-b20, -stesso-schermo-b25, -swing-loss, -training-reconnect, -tutorial-phone, -tutorial-relink: non
  riprovate; quelle che leggono il verso del gesto vanno corrette allo stesso modo se fallissero.
- Non verificato: telefoni veri, due computer veri e la partita «Sfida un amico» fino in fondo, ledwall vero, GPU vera,
  Windows. Il risultato della CI su GitHub dopo il push va guardato.

## 28–29/11/2026 · B92 nuova UI di Super Shot: ricerca della direzione visiva (solo immagini)

- File toccati: solo documenti (`docs/TRACCIA_PASSI.md`, `docs/PIANO_LAVORI.md`, `docs/WORK_PROGRESS.md`,
  `docs/PROJECT_MEMORY.md`). Nessun codice, nessuna versione, nessun pacchetto.
- Intervento: dopo il wireframe «team-ui» (B87), due direzioni radicali, il passaggio «Party game sportivo» e 5 menu puliti
  per PC × 3 tavolozze, tutti respinti, la direzione si cerca con concept art del menu principale generate con GPT Image 2.6
  (`gpt_image_2_6`, qualità alta, 2k, 16:9, 2 crediti l'una) dal Campo base ritagliato e dai personaggi Zoe e Leo come
  riferimenti. Contenuto uguale in tutte: GIOCA, In due qui, Sfida un amico, Allenamento, Classifiche, Spogliatoio,
  Opzioni, «Telefono pronto», logo SUPER SHOT, TU LEO contro AVVERSARIO ZOE, nessun marchio.
- Prima serie (8 crediti): Adesivo 2.0, Stadio giocattolo, Fumetto, Serata di gala; scelte 1 e 4. Seconda serie (6
  crediti, modello indicato dall'utente): Plastilina, Retrò arcade, Minimal premium; scelta **7 · Minimal premium**. Terza
  (4 crediti, GPT Image 2.6 scelto dall'utente): la scena del 7 con il menu a sinistra e a destra al posto della barra in
  basso; guardate: testi tutti giusti, LEO e ZOE ai lati giusti. Tutte le scelte nella cartella Higgsfield «Menu · scelti».
- Regola nuova dell'utente: su Higgsfield chiedere prima quale modello usare (PIANO_LAVORI §2 punto 7, PROJECT_MEMORY).
- GitHub: account dell'utente sospeso il 28/11 (403 su lettura e push; copia completa in bundle consegnata), ripristinato
  il 29/11 (`check_repo_access`: push ok; fetch di `natpf-simulator` ok, remoto fermo a `db4dd8e`). Il riavvio del
  contenitore ha cancellato i due commit di documenti non pubblicati (`d347882`, `b58053a`) e lo scratchpad: questo commit
  li riscrive.
- Verifiche: nessun test da rifare (solo documenti).
- Non verificato: come le direzioni rendono nel gioco vero (sono immagini, non schermate del gioco).

## 29/11/2026 · B93 prototipo del menu «Minimal premium» di Super Shot con le idee di MagpUI

- File toccati: `natpf-tennis/src/natpf/natpf_ss_premium.js` (nuovo), `natpf-tennis/src/natpf/natpf_ingresso.js` (nuovo),
  `natpf-tennis/src/natpf/natpf_super_shot.js`, `natpf-tennis/src/natpf/natpf_ui.js` (`wipe`), `natpf-tennis/src/game_engine.js`
  (due chiamate facoltative), `natpf-tennis/natpf-super-shot-premium.css` (nuovo), `natpf-tennis/index.html`,
  `natpf-tennis/test/natpf-b93-premium.test.mjs` (nuovo), `natpf-tennis/test/natpf-b86-verso.test.mjs` (riga attesa),
  documenti (`docs/b93/LEGGIMI.md` nuovo).
- Intervento: con il connettore MagpUI (`recommend` per navigazione, eroe, pulsante, transizioni; `get_item` dei quattro
  pezzi, immagini di riferimento guardate) quattro idee proposte all'utente e scelte tutte; prototipo vero con `?menu=premium`
  nel generico. Dettagli in `docs/b93/LEGGIMI.md`.
- Verifiche: test nuovi 10/10; gioco 2231 test, 2230 passati, 1 saltato (come prima), 0 falliti; sito 347/347; `npm run build`
  e `NATPF_EDIZIONE=torino-2026 npm run build` ok (il foglio premium nel CSS generico); impronte `b86-scala b86 6` traiettoria
  `8bee32e7a0888ded…`, `b86-cpu-servizio --impronta` fiera `afbcac23abc18ad4`, generico `9d17975be709ea66` (identiche).
  Nel browser (Playwright, Chromium con SwiftShader, 1920×1080 e 1280×720, `?grafica=medio`): menu giorno e sera, menu aperto
  con anteprima (Classifiche), fuoco da tastiera sulle voci, Chi gioca, Pronti, video del percorso fino all'ingresso in campo.
  Difetti trovati e corretti nel browser: targhette sopra il logo (inquadratura del menu più larga, personaggi a ±1,1 m),
  targhette e VS in mezzo durante l'anteprima (nascosti), palla ferma a mezz'aria accanto al logo (disegno della palla sotto
  il campo), stelline e scintille dell'aura ferme nella scena (spente entrando nel menu), fascia «Si gioca» che copriva
  l'ingresso in campo (saltata nel premium con il movimento).
- Non verificato: PC con scheda video (fluidità vera; con SwiftShader i movimenti vanno a scatti), Windows, schermi verticali
  e quadrati nel browser, telefono vero. Visto e non toccato (c'era già): in sviluppo menu con Fulmine e Aura (personaggi 3D),
  tabellone della partita con LEO · OMAR.
- Seguito (29/11, dopo il video di controllo): l'ingresso in campo non si vedeva. Misura della telecamera a ogni fotogramma
  dopo la scelta della durata: a 192 ms ingresso acceso e menu uscito, fotogramma dopo a 1931 ms già con l'inquadratura del
  gioco (senza scheda video il primo fotogramma della partita costa circa 1,7 s, più del volo). Correzioni: le schermate di
  Super Shot si tolgono quando il motore chiama `natpfIngresso.parti` (prima restavano fino al controllo ogni 250 ms), il
  tempo del volo parte dal primo `applica`, `&movimento=lento` (×6) per registrarlo. Con il volo rallentato il video mostra
  la telecamera che dal pannello «Pronti» sale fino all'inquadratura del gioco. Trovati e spenti nel menu premium: stelline
  delle emozioni dei personaggi (`facialFX.emoteParticles`, ferme sopra il punto di servizio) e pallino «chi serve» del
  tabellone (`.sb-serve` con `visibility: visible` anche a tabellone nascosto: regola solo con il premium in vista).
  Prove: `natpf-b93-premium` 10/10 (volo con il primo fotogramma lento), gioco 2231 test, 2230 passati, 1 saltato; build
  generica e della fiera ok.

## 29/11/2026 · B93 installer Windows di prova di «Super Shot»

- Richiesta dell'utente: installer Windows di Super Shot da installare accanto a NATPF Simulator. Scelte: nome «Super Shot»,
  menu premium acceso di base, solo il file (niente canale né versione nuova).
- File toccati: `natpf-desktop/src/prodotto.mjs` (generico: nome, descrizione, file salvati, regola del firewall, menu →
  «Super Shot»; identificativo, dati, installer, agente e canale invariati), `natpf-desktop/test/prodotto.test.mjs` (nomi
  attesi), `natpf-desktop/scripts/grafica-generico.py` e `natpf-desktop/build/generico/*.bmp` (SUPER / SHOT, carattere Inter
  grassetto corsivo), `natpf-tennis/src/natpf/natpf_ss_premium.js` (`STILE_BUILD` da `VITE_SS_MENU`), test B93, documenti.
- Costruzione da Linux: `VITE_SS_MENU=premium npm run build` (edizione generico), `npm ci --prefix tools/lan`,
  `NATPF_PRODOTTO=generico npm run costruisci` (Electron 45.2.2 per Windows x64 e NSIS scaricati da electron-builder):
  `Tennis-Simulator-Setup-2026-11-28.1.exe` 132.490.409 B, sha256 `302b2f15cd1fae80d189b59c079645112251914f266954a9aae00df1767f0523`.
  Controlli: «Super Shot.exe» PE32+ x86-64, productName «Super Shot», natpfProdotto «generico», gioco generico con il premium
  acceso nel bundle, testi dell'installer «Super Shot» e nessuna «NATPF». La stessa build con `vite preview` (Chromium senza
  segno di prova automatica) apre il menu premium senza `?menu=`, nessun errore della pagina.
- Prove: gioco 2231/2231, sito 347/347, LAN 15/15, desktop 65/65, `natpf-b93-premium` 10/10.
- Non verificato: installazione ed esecuzione su Windows, convivenza reale con NATPF Simulator installato, fluidità su una
  scheda video vera.

## 29/11/2026 · B94 pallina e lancio del servizio di Super Shot

- File toccati: `natpf-tennis/src/natpf/natpf_lancio_mano.js` (nuovo), `natpf-tennis/src/game_engine.js` (carica del lancio,
  `_natpfLancioParte`, mano del lancio a ogni passo, palla disegnata in mano e in proporzione), `natpf_movenze.js`
  (`lancioPrevisto` nella carica), `natpf_mascot_rig.js` e `natpf_movenze_toy.js` (mano libera verso il bersaglio del lancio),
  `natpf_edition.js` (`giocoForzatoVal`), `edizioni/generico.js` e `edizioni/torino-2026.js` (`lancio`), test nuovo
  `natpf-b94-lancio.test.mjs` (8), `natpf-b86-cpu-servizio.test.mjs` (carica spenta per le regole del B86), documenti.
- Intervento e misure: `docs/b94/LEGGIMI.md`. Misure nel browser (Chromium con SwiftShader, `?grafica=medio`, il motore a
  passi di 0,08 s): mano 3D a 0,04–0,06 m dalla palla nell'attesa (prima 0,52), 0,06–0,17 m nella carica, rilascio a 1,67 m
  con la mano a 0,13 m, braccio teso a 1,75 m nel trofeo (prima 1,11), colmo 2,79 m come prima; personaggi del codice
  (`?personaggi3d=0`) uguali (0,06–0,08 m nella carica, braccio a 1,855 m). Video a velocità vera con un orologio finto
  (requestAnimationFrame comandato dalla prova, 1/30 s a fotogramma), prima (`?lancio=prima`) e dopo.
- Verifiche: `natpf-b94-lancio` 8/8, gioco 2239/2239, sito 347/347, build generica e della fiera ok. Impronte: fiera
  `afbcac23abc18ad4` (identica), generico con `--gioco=carica=0` `9d17975be709ea66` (identica al B86), generico
  `62f5d8e1fff28dfb` (nuova, battuta della CPU a 2,75 m di mediana), `b86-scala b86 6` `cf11b7daa8717c15` (generico).
- Non verificato: PC con scheda video, telefono vero (lancio 0,3 s dopo il gesto), mancini nel browser, schermo condiviso e
  sfida tra due computer nel browser.

## 29/11/2026 · Super Shot online: zip Cloudflare e guida per un progetto nuovo

- File: `docs/GUIDA_SUPER_SHOT_CLOUDFLARE.md` (nuovo), documenti. Nessun cambiamento al codice.
- Zip: `VITE_SS_MENU=premium npm run build` (generico) e `pacchetto-cloudflare.mjs --edizione=generico`: 24.172.961 byte,
  151 file, sha256 `01697a2538443a7f21496a42124ea8192bf41274cd631f12b0b79ec5a0a15112`, senza `natpf/turn.json`.
- Prova: zip estratto, server statico, Chromium (SwiftShader) con `navigator.webdriver` falso: `#natpf-ss` con `ss-premium`,
  titolo «Super Shot», nessun errore della pagina, pagina del telefono senza errori; 404 solo delle prove di rete locale e
  TURN (`/api/match/state`, `/lan/status`, `/natpf/turn.json`), come nello zip della fiera.
- Non verificato: caricamento su Cloudflare, telefono vero via internet.

## 29/11/2026 · B95.1 e B95.2 personaggi 3D senza i «classici» e con i loro nomi (Super Shot)

- File: `natpf_character.js` (attesa del modello 3D senza tennista né racchetta, ridisegno all'arrivo), `natpf_mascot_models.js`
  (`precaricaModelli`), `natpf_super_shot.js` (lista e precaricamento da subito), `natpf_personaggi3d.js` (`nomi3dInCampo`),
  `natpf_scoreboard.js` (`nomi3d`), `natpf_ui.js` (`castNames`, tabellone), `natpf_edition.js` (`attesa3dNascosta`),
  `edizioni/generico.js` (`attesa3d: 'nascosto'`), `edizioni/torino-2026.js` (`attesa3d: null`), test `natpf-b95-identita`
  (6) e `natpf-b86-difetti`, `docs/b95/LEGGIMI.md`.
- Verifiche: gioco 2245/2245 (una volta un test B90 «D4» è fallito nella suite intera ed è passato da solo e nella suite
  rifatta: instabile sotto carico, non toccato), sito 347/347, build generica e della fiera ok, impronte identiche
  (fiera `afbcac23abc18ad4`, generico `62f5d8e1fff28dfb`); browser come in `docs/b95/LEGGIMI.md`.
- Non verificato: programma Windows vero, PC con scheda video.

## 29/11/2026 · B95.3 primo fotogramma di Super Shot senza la lobby di prima

- File: `natpf_ui.js` (`coperturaSuperShot`, attesa del menu e dei due personaggi in campo), `natpf_super_shot.js`
  (`engine.natpfPrimiPersonaggi`), `natpf-super-shot.css` (`.ss-copertura`), test `natpf-b95-identita` (8), `docs/b95`.
- Verifiche: gioco 2247/2247, sito 347/347, build generica e della fiera ok, impronte identiche; browser a passi di 0,3 s
  (programma Windows simulato e web): nessun fotogramma della lobby vecchia. Un primo tentativo con `@media` nel CSS è stato
  tolto (test B90: niente `@media` nel CSS di Super Shot).
- Non verificato: programma Windows vero.

## 29/11/2026 · B95.4 testi e comandi della fiera tolti dalle pagine della lobby di Super Shot

- File: `natpf-super-shot.css` (Area, nota del ledwall, «Nuovo giocatore», Diagnostica nascosti con `html.con-super-shot`),
  `natpf_super_shot.js` (`testiSenzaFiera`), `natpf_rematch.js` (`rematchCpuTilesEdizione`, titolo), `natpf_timing_cue.js`
  (`cueLivelliDiBase`), test `natpf-b95-identita` (11), `docs/b95`.
- Verifiche: gioco 2250/2250, sito 347/347, build generica e della fiera ok, impronte identiche; browser: Opzioni, fine
  partita, rivincita, titolo della pausa. Il primo tentativo nascondeva anche la riga «Schermo» (stessa classe): corretto con
  `:has([data-natpf-screen])` prima del commit.

## 29/11/2026 · B95.5 pagina del telefono con l'identità di Super Shot

- File: `site/tennis/racchetta.html` (colori scritti a mano → variabili con gli stessi valori; regole `html[data-ed="generico"]`),
  `site/js/tennis/edizione-telefono.js` (scritta «SUPER SHOT», `data-ed`, colore della barra e icona: `TEMA_GENERICO`),
  `tools/test/b79-telefono.test.mjs` (scritta), `tools/test/b95-telefono.test.mjs` (nuovo, 2), `docs/b95`.
- Verifiche: sito 349/349, gioco 2250/2250, build generica e della fiera ok; schermate della pagina della fiera prima e dopo
  (390×844) identiche pixel per pixel; pagina di Super Shot vista. Non provato su un telefono vero.

## 29/11/2026 · B95.6 striscia premium meno sensibile, B95.7 servizio alternato nel generico

- File: `natpf_super_shot.js` (`STRISCIA`, apertura con il mouse fermo), `natpf-super-shot-premium.css` (`.sopra` al posto di
  `:hover`), `natpf_battuta.js` (valore di base dal pacchetto), `edizioni/generico.js` e `torino-2026.js` (`regole.battuta`),
  test `natpf-b95-identita` (13) e `natpf-generico-b79` (battuta del generico), `docs/b95`.
- Verifiche: gioco 2252/2252, sito 349/349, build ok, impronte identiche (fiera `afbcac23abc18ad4`, generico `62f5d8e1fff28dfb`).
- Installer di prova con B95.1-5: esecuzione 17, `prove/Super-Shot-Setup-2026-11-28.1-prova-17.exe`; zip Cloudflare
  `super-shot-cloudflare-2026-11-28.1-b95.zip` (24.174.885 byte, sha256 `1bd65b04…a3d9`) consegnato.

## 29/11/2026 · B95.8 webcam tolta dall'interfaccia di Super Shot

- File: `edizioni/generico.js` e `torino-2026.js` (`controlli.webcam`, descrizione), `index.html` (descrizione), `natpf_edition.js`
  (`webcamPerTutti`), `natpf_super_shot.js`, `natpf_onboarding.js`, `natpf-super-shot.css`, test `natpf-b95-identita` (14).
- Verifiche: gioco 2253/2253, sito 349/349, build ok, impronte identiche. Non visto nel browser pagina per pagina.

## 29/11/2026 · B96.0-2 audit UX, piano e schermo intero solo su richiesta

- Audit con tre analisi del codice (invito e partita con un amico, telefono e calibrazione, schermo intero e navigazione):
  `docs/b96/LEGGIMI.md` (19 problemi, user story map, architettura, piano a 8 passi).
- B96.2: `edizioni/*.js` (`schermo.interoAutomatico`), `natpf_edition.js` (`schermoInteroAutomatico`), `natpf_screen.js` (niente
  `armAuto` nel generico, pulsante `#ss-fs-campo`), `index.html` (pulsante in campo), `natpf-super-shot.css`, `natpf_ui.js`
  (`backToMenu` esce dallo schermo intero), test `natpf-b96-ux`. Gioco 2254/2254, sito 349/349, build ok, impronta della
  fiera identica; browser: dopo Invio nessuno schermo intero, apertura automatica non armata, pulsante nascosto nel menu.
- Non verificato: Firefox e Safari, programma Windows.

## 29/11/2026 · B96.3 passi veri del telefono in «Pronti a giocare»

- File: `natpf_super_shot.js` (`passiTelefono`, `telefonoPronto`, motivo che lampeggia), `natpf-super-shot.css`, test
  `natpf-b96-ux` (2). Passi: Inquadra il codice · Sul telefono tocca «Attiva i sensori» · Tieni il telefono come una
  racchetta; riga di stato; «Telefono pronto» solo con `phoneReady` o `soonReady` (prima bastavano i sensori accesi).
- Verifiche: gioco 2255/2255, sito 349/349, build ok, impronta della fiera identica; schermata vista nel browser (stato
  «in attesa»). Gli altri stati del telefono provati solo con la funzione pura (niente telefono vero qui).

## 29/11/2026 · B96.4 invito nella lobby della sfida

- File: `natpf_super_shot.js` (`statoInvito`, `TESTO_COPIATO`, blocco con link leggibile, «Copia link» con conferma e
  ripiego a mano, «Condividi» con `navigator.share` dove c'è, codice, stato dell'amico con il nome, errori con «Riprova»;
  via il QR dell'invito), `natpf-super-shot.css`, test `natpf-b96-ux` e `natpf-b90-super-shot` (D4 al nuovo invito).
- Verifiche: gioco 2256/2256, sito 349/349, build ok, impronta della fiera identica; browser: stanza creata via internet
  (codice AT-XXXX, link), schermata vista di giorno e di sera. Non provato: copia negli appunti in un browser vero (qui
  Chromium senza permessi), «Condividi» (non c'è su Chromium per Linux), un secondo computer che entra.

## 29/11/2026 · B96.5 invitato: «Unisciti alla partita»

- File: `natpf_versus.js` (`testoOspite`: parole di chi gioca, mai host/stanza/Player), `natpf_versus_ui.js` (Super Shot:
  titolo, kicker e descrizione, prima schermata con stato e «Unisciti alla partita» + «Torna alla home», poi i passi;
  titolo «Sei nella partita» solo a partita trovata; nomi «Il tuo amico» e «Tu»), `natpf-super-shot.css` (sfondo scuro,
  niente scelta della racchetta: c'è solo il telefono), test `natpf-b96-ux`.
- Verifiche: gioco 2257/2257, sito 349/349, build ok, impronta della fiera identica; browser con un link a una partita che
  non c'è: «Cerco la partita del tuo amico…», poi dopo 20 s «La partita del tuo amico non risponde…», «Unisciti alla
  partita» e «Torna alla home». Non provato: due computer veri nella stessa partita (in programma nel B96.9).

## 29/11/2026 · B96.6 Super Shot aperto dal telefono

- File: `natpf_solo_pc.js` (nuovo: `eTelefono`, `linkPerComputer`, `avviaSoloPc`), `natpf_ui.js` (avvio), `natpf-super-shot.css`,
  test `natpf-b96-ux`. Telefono = iPhone/iPod/Windows Phone o Android con «Mobile» e tocco; le smart TV (Android TV, Tizen,
  webOS…), i tablet e i computer giocano. Schermata sopra tutto (anche l'intro): «Si gioca sul computer o sulla smart TV»,
  link da aprire sul computer (con l'invito: lo stesso link), Copia il link, Condividi dove c'è.
- Verifiche: gioco 2258/2258, sito 349/349, build ok, impronta della fiera identica; iPhone 13 emulato in Chromium: sito e
  invito. Non provato: telefoni e TV veri; il gioco dietro la schermata si carica comunque (peso e batteria non misurati).

## 29/11/2026 · B96.7 navigazione del browser e uscite

- File: `natpf_navigazione.js` (nuovo: `azioneIndietro`, `avviaNavigazione`), `natpf_ui.js` (avvio), `natpf_pause.js` («Lascia la
  partita», niente pausa sopra la fine partita), `natpf_lobby.js` (Esc chiude il foglio del telefono nel menu), test.
  Tutto solo nel generico.
- Comportamento: una voce di cronologia entrando nelle schermate di Super Shot e in campo; indietro del browser = un passo
  indietro nelle schermate, pausa in campo (un secondo indietro esce: nessuna trappola); tornando al menu con i pulsanti la
  voce si toglie; `beforeunload` solo in campo.
- Verifiche: gioco 2259/2259, sito 349/349, build ok, impronta della fiera identica; browser: Chi gioca → Pronti →
  indietro → Chi gioca → indietro → menu (cronologia pulita), allenamento → indietro → pausa aperta con «Lascia la partita».
- Non verificato: la finestra di conferma del browser alla chiusura (le prove automatiche non la mostrano), Firefox e Safari.

## 29/11/2026 · B96.8 scambi di prova solo la prima volta con lo stesso telefono

- File: `natpf_telefoni_noti.js` (nuovo: telefoni che hanno fatto la prova, versione, verso imparato, al più 8),
  `site/js/tennis/racchetta.js` (identificativo casuale del telefono in `localStorage`, mandato nel «dev» solo con
  `ed=generico`), `site/js/tennis/link.js` (lo legge), `natpf_phone_racket.js` (`provaFatta`, `segnaProva`, `dimenticaProva`,
  verso ripristinato), `natpf_trial_learn.js` (`ripristina`), `natpf_trial.js` (`trialDue` con `provaFatta`; si segna solo a
  fine vera, non con «Salta»), `natpf_ui.js` («Ricalibra» dimentica), test `natpf-b96-ux` e `tools/test/b95-telefono`.
- Verifiche: gioco 2260/2260, sito 350/350, build ok, impronte identiche (fiera `afbcac23abc18ad4`, generico `62f5d8e1fff28dfb`).
- Non verificato con un telefono vero (qui niente sensori): salto degli scambi di prova alla seconda partita e verso
  ripristinato. La calibrazione automatica del telefono (modo «Giocando», circa 1 s) resta a ogni collegamento: non pesa.

## 29/11/2026 · B96.9 riprova dei percorsi e testi del collegamento

- File: `natpf_versus.js` (`parolePartita`), `natpf_ui.js` (avvisi del collegamento con quelle parole), `natpf_super_shot.js`,
  `natpf_versus_ui.js` («Partita trovata ✓ Premi «Unisciti alla partita»», nomi veri o «Il tuo amico»/«Tu»),
  `natpf-super-shot.css`, test `natpf-b96-ux` (13), `docs/b96/LEGGIMI.md` §5-6.
- Verifiche: gioco 2261/2261 (un test B82.2 è fallito una volta nella suite intera e passa da solo e nella suite rifatta:
  instabile sotto carico), sito 350/350, LAN 15/15, desktop 66/66, build generica e della fiera ok, impronta della fiera
  identica; prova reale con due finestre nella stessa partita via internet.

## 02/12/2026 · Nuova UI di Super Shot: merge dei prototipi, scelte dell'utente, ricerca sugli sblocchi
- File:
  - merge di `claude/exciting-hawking-dvrad4`: 113 file nuovi in `docs/super-shot-ui/` e
    `natpf-tennis/prototipi/super-shot-*`, nessun file esistente toccato;
  - nuovi `docs/super-shot-ui/scelte-percorso.md` e `docs/super-shot-ui/sblocchi.md`.
- Pubblicato di nuovo il percorso (https://claude.ai/artifact/DFmx58WpayqzdDYBkhLeX9): copia della cartella con i
  modelli in base64. In Chromium: menu A, J e I, modelli caricati, nessun errore della pagina.
- Verifiche: gioco 2260 passate su 2261 (1 saltata, 0 fallite), sito 350/350.
- Non verificato: la pagina pubblicata aperta nel visualizzatore di claude.ai, PC con scheda video, TV, telefono vero.

## 02/12/2026 (sera) · Super Shot: versione unica del prototipo (base J, con I e A dentro) e sblocchi
- File:
  - nuovi `natpf-tennis/prototipi/super-shot-percorso/d/s.js` e `d/s/{progressi,schermate,campo-mini,stile}.js`;
  - aggiunte generiche a `motore.js` (classe della TV, azioni della direzione, varianti nella barra, stato iniziale) e a
    `index.html` (voce «Versione unica», tendine delle varianti);
  - `d/j/stadio.js`: flag `ST.miniPropri`;
  - documenti `LEGGIMI.md` del percorso, `docs/super-shot-ui/scelte-percorso.md` e `sblocchi.md`.
- Pagina ripubblicata sullo stesso link (versione 2).
- Prove: gioco 2260 passate su 2261 (1 saltata, 0 fallite), sito 350/350.
- Verifiche in Chromium con il disegno software:
  - tutte le schermate della versione unica e le varianti fotografate e guardate, nessun errore della pagina;
  - partita automatica di un game fino alla fine (137 s);
  - A, J e I invariate.
- Non verificato: visualizzatore di claude.ai, scheda video, TV, telefono vero.

## 02/12/2026 (notte) · Super Shot: partita, pausa e fine della versione unica come scelte dall'utente
- File:
  - nuovo `natpf-tennis/prototipi/super-shot-percorso/d/s/partita.js`;
  - cambiati `d/s.js` (niente più varianti né A/I importati), `d/s/stile.js`;
  - `partita.js`: modo «potenza» facoltativo, con potenza, power shot, energia e statistiche in più; le altre direzioni
    restano con l'Aura shot;
  - `motore.js`: opzione `colpi`.
- Verifiche:
  - partita automatica di un game fino alla fine (165 s, 2 power shot);
  - schermate di potenza, «Stanco», pausa, conferma e fine guardate;
  - nessun errore della pagina; gioco 2260 passate su 2261 (1 saltata, 0 fallite), sito 350/350.
- Non verificato: visualizzatore di claude.ai, scheda video, TV, telefono vero.

## 02/12/2026 (notte) · Super Shot: fine partita della versione unica rifatta (richiesta dell'utente)
- File: `natpf-tennis/prototipi/super-shot-percorso/d/s/partita.js` (fine), `d/s/stile.js`.
- Fatto: esito, risultato in una riga, tre righe di statistiche con la loro spiegazione, una frase sul premio, pulsanti.
  Dettagli in `docs/super-shot-ui/scelte-percorso.md`.
- Verifiche: tre casi fotografati e guardati (vinta, persa, sblocco), nessun errore della pagina; gioco 2260 passate su 2261 (1 saltata, 0 fallite), sito 350/350.

## 02/12/2026 (notte) · Super Shot: coreografie di fine partita dal gioco, regola delle fondamenta
- File:
  - nuovi `natpf-tennis/prototipi/super-shot-percorso/d/s/mosse.js` e `pubblica.py`;
  - cambiati `scena.js` (`mossa(i, m)`), `partita.js` (importa `natpf_power_hud.js` e `natpf_stroke_outcome.js`),
    `motore.js` (`dopoDisegno` anche dopo la scena), `d/s.js`;
  - documenti: `CLAUDE.md`, `PIANO_LAVORI.md` §2, `PROJECT_MEMORY.md`, LEGGIMI del percorso, `perc-prova.mjs` (indirizzo
    dalla cartella del gioco).
- Verifiche (Chromium, disegno software):
  - 12 fine partita fotografate (6 vittorie, 6 sconfitte, mosse diverse);
  - la pagina costruita da `pubblica.py`, servita da sola con 24 moduli del gioco copiati: partita, potenza, «Stanco»,
    pausa, fine e mosse senza errori;
  - A, J e I in partita senza errori.
- Prove: gioco 2260 passate su 2261 (1 saltata, 0 fallite); sito 350/350. Un primo giro del gioco aveva 1 prova fallita, con il
  browser e i server di prova accesi; il secondo giro è verde. Non so quale fosse (probabilmente quella instabile sotto
  carico già segnata).
- Non verificato: visualizzatore di claude.ai, scheda video, TV, telefono vero.

## 02/12/2026 (notte) · B97.1 Super Shot «Stadio»: interruttore, caratteri, colori
- File:
  - `src/natpf/natpf_ss_premium.js` (`STILE_STADIO`, `stileDaIndirizzo`);
  - `src/natpf/natpf_super_shot.js` (classe `ss-stadio`, `data-ss-stile`);
  - nuovo `natpf-ss-stadio.css`, collegato in `index.html`;
  - `fonts/` con Khand 500-700 e Figtree 500-800 in woff2, più le licenze OFL;
  - test nuovo `natpf-b97-stadio` e test B93 aggiornato; `docs/b97/LEGGIMI.md`.
- Verifiche:
  - gioco 2263/2264 (1 saltata, 0 fallite; il primo giro aveva fallito il test B93, che legge la riga cambiata: aggiornato);
  - sito 350/350;
  - build generica e della fiera ok, caratteri nel pacchetto;
  - Chromium sulla build: con `?menu=stadio` classe e caratteri caricati, senza come prima, nessun errore.
- Non verificato: Windows, TV, telefono vero.

## 02/12/2026 (notte) · B97.2 Super Shot «Stadio»: menu di J
- File:
  - nuovo `src/natpf/natpf_ss_stadio.js` (icone, stemma, markup della scelta del modo, `POSE_STADIO`, `vestiMenu`);
  - `src/natpf/natpf_super_shot.js` (markup, vestiMenu, posa, pulizia di palla ed effetti, frecce ed Esc nella scelta);
  - `natpf-ss-stadio.css` (menu J, area stretta);
  - test `natpf-b97-stadio` (+1) e `natpf-b93-premium` (riga della posa).
- Verifiche:
  - gioco 2264/2265 (1 saltata, 0 fallite; il primo giro aveva fallito il B93 sulla riga cambiata: aggiornato);
  - sito 350/350; build generica e della fiera ok;
  - prove nel browser sulla build (vedi `docs/b97/LEGGIMI.md`).
- Non verificato: personaggi 3D (solo Windows), Windows, TV, telefono vero; pallina gialla sopra gli alberi da capire.

## 02/12/2026 (sera) · B97.2b Mona Sans nello stile «Stadio» (scelta dell'utente dalla brand identity)
- File:
  - `natpf-tennis/fonts/mona-sans-latin-variabile-normal.woff2` (fontsource-variable 5.3.0, 98 KB) e `OFL-mona-sans.txt`;
  - `natpf-ss-stadio.css` (`--st-d` con Mona Sans, larghezza 82 %, GIOCA 75 %);
  - test `natpf-b97-stadio`;
  - nella brand identity: licenza OFL accanto agli stemmi e le scelte dell'utente.
- Verifiche: gioco 2264/2265 (1 saltata, 0 fallite), sito 350/350, build generica e della fiera ok; nel browser, sulla build, menu a
  1280×720 e 900×900 senza testi che escono.

## 02/12/2026 (sera) · B97.2c logo «Divisa netta» nel menu di Super Shot «Stadio»
- File:
  - `natpf-tennis/public/media/marchio/super-shot-d1-menu.svg` e `OFL-archivo.txt`;
  - `src/natpf/natpf_ss_stadio.js` (`LOGO_MENU` al posto dello stemma);
  - `natpf-ss-stadio.css` (`.st-logo`);
  - test `natpf-b97-stadio`;
  - prototipo: moneta «SuperCoin».
- Verifiche:
  - gioco 2264/2265 (1 saltata, 0 fallite), sito 350/350;
  - build generica e della fiera ok, il logo è nel pacchetto (`dist/media/marchio/`);
  - Chromium: menu a 1280×720 e 900×900 con il logo, nessun errore.
- Non verificato: Windows, TV.

## 02/12/2026 (sera) · B97.3 Super Shot «Stadio»: Chi gioca e Pronti in J
- File:
  - `natpf-ss-stadio.css` (titolo, passi, pulsanti, striscia con i personaggi e il livello, targhe dei nomi, pannello
    della racchetta, durate, area quadrata);
  - `src/natpf/natpf_ss_stadio.js` (`POSE_STADIO.giocatore`);
  - test `natpf-b97-stadio` (+1).
- Verifiche:
  - gioco 2265/2266 (1 saltata, 0 fallite), sito 350/350, build generica e della fiera ok;
  - Chromium sulla build: Chi gioca e Pronti a 1280×720 e 900×900, nomi leggibili, nessun errore.
- Non verificato: personaggi 3D (solo Windows), TV.

## 02/12/2026 (sera) · B97.4 Super Shot «Stadio»: Sfida un amico in J
- File:
  - `src/natpf/natpf_ss_stadio.js` (`NOMI_MODI`);
  - `src/natpf/natpf_super_shot.js` (nome del modo nei titoli, solo con Stadio);
  - `natpf-ss-stadio.css` (due posti, invito, codice, pannello più compatto);
  - test `natpf-b97-stadio` (+1).
- Verifiche:
  - gioco 2266/2267 (1 saltata, 0 fallite), sito 350/350, build generica e della fiera ok;
  - Chromium: Stesso schermo e Online, da Chi gioca a Pronti, a 1280×720 e 900×900, nessun errore.
- Non verificato: due telefoni veri, partita online vera con un altro computer.

## 02/12/2026 (sera) · B97.5 Super Shot «Stadio»: partita (tabellone come A, Potenza ed Energia su piastre scure)
- File: `natpf-ss-stadio.css` (tabellone, pulsanti in alto a destra, piastre); test `natpf-b97-stadio` (+1, anche il
  controllo dei selettori ora ammette `html[data-ss-stile="stadio"]`).
- Verifiche:
  - gioco 2267/2268 (1 saltata, 0 fallite), sito 350/350, build generica e della fiera ok;
  - Chromium: partita contro il computer con il mouse, a 1280×720 e 900×900; Potenza nei suoi stati forzati a mano solo
    per la foto; nessun errore.
- Non verificato: una partita vera con il telefono, TV, Windows.

## 02/12/2026 (sera) · B97.6 Super Shot «Stadio»: pausa come Studio
- File: `natpf-ss-stadio.css` (pannello a destra, PAUSA, pulsanti, volumi, voci, area quadrata); test `natpf-b97-stadio`
  (+1).
- Verifiche:
  - gioco 2268/2269 (1 saltata, 0 fallite), sito 350/350, build generica e della fiera ok;
  - Chromium: pausa aperta in partita a 1280×720 e 900×900, nessun errore.
- Non verificato: pausa dal telefono o dal telecomando, TV.


## 02/12/2026 (notte) · B97.7 Super Shot «Stadio»: fine partita di J
- File:
  - `src/natpf/natpf_ss_stadio.js` (`fineStadio`, funzione pura sui numeri del gioco; `vestiFine` sul `#victory-modal`;
    icone tachimetro, spunta, fulmine);
  - `src/natpf/natpf_super_shot.js` (con Stadio, su `natpf:victory`: pannello e «Cambia personaggio»);
  - `src/hud_ui.js` (`this.lastVictory = w`, la vista dell'ultima fine partita);
  - `src/natpf/natpf_ritratti.js` (con Stadio niente ritratto 3D della card e arena viva sotto);
  - `natpf-ss-stadio.css` (pannello, striscia, tessere, fuoco di J, area quadrata, Pausa nascosta a fine partita);
  - test `natpf-b97-stadio` (+2; il controllo «niente rete» ignora il namespace delle icone SVG).
- Verifiche:
  - gioco 2270/2271 (1 saltata, 0 fallite), sito 350/350, build generica e della fiera ok;
  - Chromium sulla build: partita vera fino alla fine (giocatore simulato), vittoria e sconfitta a 1280×720, vittoria a
    900×900; «Cambia personaggio» → «Chi gioca»; fuoco su «Gioca ancora»; nessun errore.
- Non verificato: stesso schermo nel browser (solo test), telefono, TV, Windows.

## 02/12/2026 (notte) · Installer di prova con lo Stadio e «POWER SHOT!»
- Workflow `tennis-simulator-windows.yml` (lavoro `prova-exe`): voce «menu» (stadio di base, premium), `VITE_SS_MENU`
  dalla voce (`28f29d69`). Esecuzione 20: `prove/Super-Shot-Setup-2026-11-28.1-prova-20.exe`, 132.711.833 B, sha256
  `201793dc303c82c0ddeba9c7139571afdbddd071d56798271dbe371b39c74e56`, link raggiungibile (200). Canale e manifesti non
  toccati (canale trattenuto, lavoro del canale saltato).
- Colpo super: «POWER SHOT!» / «Power shot» al posto di «AURA SHOT!» / «Aura shot» (scelta dell'utente): `natpf_edition.js`,
  `natpf_lang.js` (frasi inglesi dal nome, «a Power shot»), test B86 aggiornato. Fiera invariata («SUPER!»).
- Verifiche: gioco 2270/2271 (1 saltata), sito 350/350, programma Windows 66/66, build generica e della fiera ok.
- Non verificato: installer su Windows vero (solo la costruzione nella CI).

## 02/12/2026 (notte) · B97.8 coreografie di fine partita sui personaggi 3D (Stadio)
- File: `src/natpf/natpf_ss_fine3d.js` (nuovo), `src/game_engine.js` (chiamata `natpfFineScena` prima del disegno),
  `src/natpf/natpf_super_shot.js` (crea la scena a fine partita), `natpf-ss-stadio.css` (quadrato e verticale), test B97 (+1)
  e B93 (regex della chiamata del motore).
- Installer di prova 21: `prove/Super-Shot-Setup-2026-11-28.1-prova-21.exe`, 132.727.439 B, sha256
  `5a5f81b04d7c732276680075c8eea3d872535ff68e0053256e2d92e9cb4f8f7c`.
- Verifiche: gioco 2271/2272 (1 saltata), sito 350/350, build generica e della fiera ok; Chromium a 1280×720, 900×900,
  700×1000 con partita vera fino alla fine.
- Non verificato: Windows, TV.

## 03/12/2026 · B97.9 Allenamento a livelli (Stadio)
- File toccati:
  - `src/natpf/natpf_training.js`: `LIVELLI_ALLENAMENTO` e `drillsDelLivello`;
  - `src/natpf/natpf_lobby.js`: `startPractice(drills)`;
  - `src/natpf/natpf_ss_stadio.js`: vista `allenamento`, `livelliHtml`, posa della camera;
  - `src/natpf/natpf_super_shot.js`: navigazione e avvio del livello;
  - `natpf-ss-stadio.css`: tessere e scheda dell'esercizio in J;
  - test B97: +2.
- Verifiche:
  - gioco 2273/2274 (1 saltata);
  - sito 350/350;
  - build generico e fiera ok;
  - Chromium a 1280×720 e 900×900.
- Test che a volte fallisce: «stesso schermo: scambi di prova» (17,0 s contro il limite di 17) ha fallito una volta nella
  suite completa, poi è passato da solo e al secondo giro.
- Non verificato: Windows, telefono vero sul livello Avanzato.

## 03/12/2026 · B97.10 Minigiochi in J (Stadio)
- File toccati:
  - `src/natpf/natpf_ss_stadio.js`: vista, `minisHtml`, `schedaMiniHtml`, `anteprimaMini`, posa della camera, icone;
  - `src/natpf/natpf_super_shot.js`: navigazione, scelta col fuoco, anteprima e pulizia del campo, avvio;
  - `src/natpf/natpf_lobby.js`: `pickChallenge(id, { diretto })`;
  - `natpf-ss-stadio.css`: tessere, scheda, nickname, riquadro del minigioco, pagine della lobby e risultato;
  - test B97: +2.
- Verifiche:
  - gioco 2275/2276 (1 saltata); sito 350/350; build generico e fiera ok;
  - Chromium a 1280×720, 900×900 e 700×1000.
- Il processo di lavoro è ripartito a metà passo: nessuna perdita, le modifiche erano sul disco.
- Non verificato: telefono vero, Windows.

## 03/12/2026 · B97.11 Sblocchi e SuperCoin (Stadio)
- File toccati:
  - `src/natpf/natpf_progressi.js` (nuovo): stato, traguardi, prezzi, guadagni, acquisti, salvataggio;
  - `src/natpf/natpf_lobby.js`: eventi `natpf:allenamento-finito` e `natpf:minigioco-finito`;
  - `src/natpf/natpf_ss_stadio.js`: saldo, lucchetto, requisito, etichette degli oggetti, premio di fine partita;
  - `src/natpf/natpf_super_shot.js`: collegamenti (lucchetti, Spogliatoio con acquisto, premi);
  - `natpf-ss-stadio.css`: veste J di saldo, lucchetti, Spogliatoio, premio e pagine della lobby («Collega»);
  - `natpf-round.css`: pallino di chi serve con `visibility: inherit`;
  - test B97 +2, test B86 aggiornato.
- Verifiche: gioco 2277/2278 (1 saltata); sito 350/350; build generico e fiera ok; Chromium 1280×720 e 900×900.
- Non verificato: telefono vero, Windows, premio dell'allenamento con esercizi veri.

## 03/12/2026 · B97.12 Classifiche e Opzioni in J (Stadio)
- File toccati: `natpf-ss-stadio.css` (righe, segmenti, volumi, classifica; righe non comprimibili), test B97 +1.
- Verifiche: gioco 2278/2279 (1 saltata); sito 350/350; build generico e fiera ok; Chromium 1280×720, 900×900, 700×1000.
- Non verificato: Windows.

## 03/12/2026 · B97.13a Stadio di J come campo
- File toccati: `src/natpf/natpf_campi.js` (nome e tavolozza), `src/natpf/natpf_campi_aperti.js` (`TEMA_STADIO`,
  `decoroStadio`), `src/natpf/natpf_arena.js` (luci e costruttore), `src/natpf/edizioni/generico.js`, `index.html` e
  `src/natpf/natpf_lobby.js` (riga «Campo» in Opzioni), `natpf-ui.css`, `natpf-ss-stadio.css`; test B81, B86, B97.
- Verifiche: gioco 2280/2281 (1 saltata); sito 350/350; build generico e fiera ok; Chromium (Opzioni, menu, minigiochi,
  partita).
- Non verificato: Windows, telefono vero.

## 03/12/2026 · B97.13b prova completa e correzioni (Stadio)
- File toccati: `natpf-ss-stadio.css` (guida, telefono, ospite in J; menu quadrato e verticale), test B97 +1.
- Verifiche: gioco 2281/2282 (1 saltata); sito 350/350; build ok; Chromium 1280×720, 900×900, 700×1000 (menu, Sfida un
  amico, pagine dei telefoni, Chi gioca con i lucchetti 3D a desktop simulato).
- Non verificato: Windows, telefono vero; clip della guida ancora con l'arena della fiera.

## 03/12/2026 · B97.13c prove nel browser (tools/e2e) e riga dei campi
- File toccati: `natpf-ui.css` (riga «Campo» su una riga sola), `tools/e2e/natpf-b81-campi.mjs`,
  `tools/e2e/natpf-b86-aura-shot.mjs`, `tools/e2e/natpf-generico.mjs` (attese di oggi).
- Verifiche: gioco 2281/2282 (1 saltata); sito 350/350; build ok; 12 prove e2e verdi (numeri in `docs/b97/LEGGIMI.md`).
- Non verificato: `natpf-tabellone` (61/73, come prima di B97) e `natpf-split-ready` (instabile anche prima di B97).

## 03/12/2026 · B97.13d clip della guida di Super Shot
- File toccati: `public/guide/generico/*.jpg` (5 clip nuove), `scripts/guide-clips.mjs` (GUIDE_DIR, ingresso in campo nel
  generico), `src/natpf/natpf_onboarding.js` (`cartellaClip`), `src/natpf/edizioni/generico.js` e `torino-2026.js`
  (`guida.clip`), test B97 +1.
- Verifiche: gioco 2282/2283 (1 saltata); sito 350/350; build ok; guida nel browser con le clip nuove.
- Non verificato: Windows.

## 03/12/2026 · Installer finale di Super Shot con lo Stadio
- `prove/Super-Shot-Setup-2026-11-28.1-prova-23.exe` (esecuzione 23, commit `14b189d3`), 133.253.935 B, sha256 `334afc3d…119233f`; scaricato dal bucket: 200, peso giusto.
- Non verificato: installazione e partita su Windows, telefono vero.

## 03/12/2026 · prova e2e del tabellone riallineata
- File toccati: `tools/e2e/natpf-tabellone.mjs` (pausa per id; sigle dei personaggi nel generico).
- Verifiche: `natpf-tabellone` 73/73 (prima 61/73). Nessun cambio al gioco: pacchetti uguali (prova 23).

## 03/12/2026 · B98.1 «Chi gioca» a due posti (Super Shot)
- File toccati: `natpf_personaggi3d.js`, `natpf_personaggi_generici.js`, `natpf_super_shot.js`, `natpf_lobby.js`,
  `natpf-super-shot.css`, `natpf-ss-stadio.css`, test `natpf-b98-posti` (7), `docs/b98/LEGGIMI.md` (audit e piano).
- Intervento: l'avversario è una scelta salvata a parte (`supershot.avversario3d`, `supershot.avversario`); prima era
  calcolato dal personaggio di chi gioca e cambiava a ogni clic. Due targhe = due posti; solo generico.
- Verifiche: gioco 2290/2290; sito verde; build fiera e generica; impronte `afbcac23abc18ad4` e `62f5d8e1fff28dfb`;
  Chromium 1280×720 con i personaggi 3D. Commit `03f61f7`.
- Non verificato: Windows, «Stesso schermo» e sfida online a occhio.

## 03/12/2026 · B98.2 il telefono non chiede più nome e lingua (Super Shot)
- File toccati: `natpf_edition.js` (`linguaGioco`, `telefonoChiedeNome`), `edizioni/generico.js` e `torino-2026.js`
  (`lingua`, `telefono.chiedeNome`), `natpf_phone_racket.js`, `natpf_lang.js`, `site/js/tennis/edizione-telefono.js`
  (`lg` nel QR, `linguaDalGioco`), `site/js/tennis/racchetta.js`, `site/tennis/racchetta.html`, `natpf-super-shot.css`
  (pannello «La tua racchetta» a telefono collegato); test nuovi `natpf-b98-telefono` (4) e `tools/test/b98-telefono`
  (3); aggiornati `b72-lingua`, `natpf-telefono-b79`, `natpf-b90-super-shot`, `natpf-b86-striscia`.
- Verifiche: gioco 2294/2294; sito 353/353; build fiera e generica; impronte identiche; Chromium con gioco e pagina vera
  del telefono collegati (telefono emulato): QR `?ed=generico&lg=it`, niente lingua né nome sul telefono.
- Non verificato: telefono vero, percorso fino a «Pronto» (l'emulazione non dà i sensori), Windows.
- Pacchetti: non rifatti in questo passo (nessuna versione nuova senza richiesta dell'utente); l'ultimo installer di
  prova resta `prova-23`, senza B98.

## 03/12/2026 · B98.3 avvio senza domande sulla rete (Super Shot) e B98.9 studio TV
- File toccati: `natpf-desktop/src/desktop-core.mjs` (`ruleCoversExe`, `vociRete`, `testiRete`), `src/main.mjs`,
  `src/prodotto.mjs` (`domandaRete`), `build/installatore.nsi`, test del programma (+1);
  `natpf-tennis/src/natpf/natpf_super_shot.js` (`problemaTelefono`), `natpf-super-shot.css`; `site/js/tennis/link.js`
  (`NET_CASA`), `site/js/tennis/lingua.js`; test `natpf-b98-telefono` (+1), `tools/test/b98-telefono` (+1);
  `docs/b98/tv.md` (nuovo).
- Verifiche: gioco 2295/2295; sito 354/354; programma Windows 67/67; impronte `afbcac23abc18ad4` e `62f5d8e1fff28dfb`;
  build fiera e generica; installer compilato con makensis per i due prodotti; Chromium: consiglio in «Pronti» dopo 27 s.
- Non verificato: Windows (il difetto di netsh è ricostruito, non visto), telefono vero, TV.
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta); l'ultimo installer di prova resta `prova-23`.

## 03/12/2026 · B98.4 fine partita in tre livelli e «Gioca ancora» diretto (Super Shot)
- File toccati: `natpf-tennis/src/natpf/natpf_ss_stadio.js` (`confrontoHtml`, `vantiHtml`, `dettagliHtml`,
  `fineStadio`, `vestiFine`), `natpf_match_stats.js` (`viewOf` con `avv`), `natpf-ss-stadio.css` (blocco B98.4),
  `natpf_rematch.js` (`soloOffer`, `direct`, `_tickSolo`), `natpf_ui.js` (clic su «Gioca ancora»),
  `natpf_phone_racket.js` (`offerRematch` con `solo`), `natpf_edition.js` (`rivincitaDiretta`), le due edizioni
  (`finePartita`); `site/js/tennis/phone-screen.js` (`rematchOnMsg`, `rematchView`), `lingua.js`; test
  `natpf-b98-gioca-ancora` (nuovo, 6), `natpf-b97-stadio` (fine riscritta), `tools/test/b98-telefono` (+1).
- Verifiche: gioco 2301/2301; sito 355/355; programma Windows 67/67; impronte `afbcac23abc18ad4` e `62f5d8e1fff28dfb`;
  build fiera e generica. Chromium, partita simulata fino alla fine: 1280×720 scheda 589×555 px, 1920×1080 883×838,
  900×900 558×688, 700×1000 a tutta larghezza, nessun testo fuori dai pulsanti; «Dettagli» e ritorno; «Gioca ancora»
  porta la partita da 1 a 2 senza finestre in mezzo.
- Non verificato: Windows, telefono vero, fine partita dello stesso schermo e della sfida online a occhio.
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta); l'ultimo installer di prova resta `prova-23`.

## 03/12/2026 · B98.5 opzioni senza le voci della fiera (Super Shot)
- File toccati: le due edizioni (`opzioni`), `natpf_edition.js` (`puntatoreFisso`, `movimentiVideoFissi`),
  `natpf_cursor.js` (`pointerPref` con `fisso`, `set` fermo), `natpf_forehand_video.js` (`readForehandVideo` con
  `fisso`), `natpf-super-shot.css` (voci nascoste), `natpf-ss-stadio.css` (pulsante dello schermo, due colonne); test
  `natpf-b98-opzioni` (nuovo, 4).
- Verifiche: gioco 2305/2305; sito 355/355; impronte `afbcac23abc18ad4` e `62f5d8e1fff28dfb`; build fiera e generica.
  Chromium: Opzioni a 1280×720 (428 px in 428, prima 825 in 526) e 1024×768 senza scorrere; 900×900 e 700×1000 una
  colonna che scorre; nessuna riga che esce.
- Non verificato: Windows (puntatore normale nel programma, riga «Aggiornamenti»).
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta); l'ultimo installer di prova resta `prova-23`.

## 03/12/2026 · B98.6 layout e angoli tondi, B98.10 presa e gesti in 3D, B98.11 tutorial asciutti (Super Shot)
- Richieste dell'utente del 03/12: schermate dell'impugnatura in 3D («2d e poco comprensibili»), angoli tondi, tutorial
  «molto più asciutti, testi grandi e sintetici», «non usare parole come "cima"».
- File toccati (gioco): `natpf-ss-stadio.css` (`--st-r`, «Pronti» a tre colonne, formati stretti, guida asciutta, schede
  dei gesti nello stile Stadio), `natpf-ui.css` (regole neutre della guida e delle schede asciutte), `natpf-presa3d.css`
  (nuovo), `index.html` (foglio nuovo), `natpf_presa3d.js` (nuovo), `natpf_gesture_pose.js` (`fingerChain` esportata),
  `natpf_gesture_motion.js` (`CUES_CORTE`, `gestureCues`), `natpf_onboarding.js` (`gesto` nei passi, `GUIDA_CORTA`,
  `_paint3D`), `natpf_tutorial.js` (scheda asciutta, niente foto né clip dietro nel generico), `natpf_training.js`
  (3D nella lezione, `SUGGERIMENTI_CORTI`, `drillHint`, `corto`), `natpf_cal_view.js`, `natpf_ui.js`, `natpf_events.js`,
  `natpf_split_ui.js` (`demoGesti`), `natpf_super_shot.js` (3D nel pannello della racchetta, passi corti, scia tolta,
  vista dei personaggi in «Pronti»), `natpf_ss_stadio.js` (`POSE_STADIO.pronti`), `natpf_edition.js` e le due edizioni
  (`dimostrazioni.treD`, `guida.asciutta`); `prototipi/presa-3d/` (banco di prova).
- Test nuovi: `natpf-b98-layout` (3), `natpf-b98-presa3d` (7), `natpf-b98-asciutto` (6); aggiornato `natpf-b93-premium`
  (riga del sorgente cambiata, comportamento uguale).
- Verifiche: gioco 2321/2321; sito 355/355; programma Windows 67/67; impronte `afbcac23abc18ad4` (fiera) e
  `62f5d8e1fff28dfb` (generico); build fiera e generica. Chromium sulla build generica: giri di tutte le schermate a
  1280×720 e 1024×768 senza testi tagliati o fuori schermo; «Pronti», Allenamento e Minigiochi a 1024×768 e 600×860
  puliti; guida (telefono e tastiera), schede dei gesti 1, 3, 5, «Pronti» collegato e pronto a 1280×720, 1024×768 e
  800×800 con il 3D in vista.
- Errori trovati per strada: i limiti in `px` nel foglio Stadio fanno fallire le prove B97 (tolti); `natpf_cal_view.js`
  importato dalle prove del sito non può dipendere dall'alias `@natpf/tennis` (testo spostato in `natpf_edition.js`).
- Non verificato: Windows, telefono vero, TV; mancini a occhio; il 3D nell'allenatore, negli eventi, nello stesso
  schermo e durante una calibrazione vera (collegato, non visto).
- Non fatto: pagina del telefono (figura della presa ancora piatta, testi con «cima»); testi della fiera invariati.
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta); l'ultimo installer di prova resta `prova-23`.

## 03/12/2026 · «Punta» al posto di «cima» in tutti i testi (FIERA e Super Shot)
- Richiesta dell'utente: «sì, cima la odio, parla di punta del telefono oppure indica proprio che è meglio. Trova una
  terminologia in italiano che sia di uso comune».
- Intervento: sostituzione guidata delle frasi (non dei nomi nel codice): testi del gioco
  (`natpf_gesture_motion.js`, `natpf_training.js`, `natpf_direction.js`, `natpf_gesture_demo.js`, `natpf_gesture_pose.js`,
  `index.html`, diagnosi), pagina del telefono (`site/js/tennis/grip-art.js`, `lingua.js`, `main.js`,
  `racchetta.js`), script dei rapporti, e le prove che fissano quelle frasi. «cima in avanti» → «punta in avanti»; «la
  cima del telefono» → «la punta del telefono»; «la palla è in cima» → «in alto» / «nel punto più alto». Etichetta della
  presa in 3D: «Punta in avanti», con la riga che parte dalla punta.
- Prova nuova in `natpf-b98-asciutto` (7 in tutto): in 14 file con i testi che si leggono, fuori dai commenti, «cima»
  non c'è.
- Errore per strada: cambiati anche i commenti del registro delle partite, tre prove del Worker rosse (confrontano il
  sorgente con quello pubblicato): registro riportato com'era, non è un testo per chi gioca.
- Verifiche: gioco 2322/2322; sito 355/355; programma Windows 67/67; impronte `afbcac23abc18ad4` e
  `62f5d8e1fff28dfb`; build fiera e generica (nei due pacchetti costruiti la frase «cima in avanti» non c'è più).
- Non verificato: Windows, telefono vero. La pagina del telefono non è stata riguardata nel browser dopo il cambio (solo
  le prove del sito).
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta): la fiera riceve i testi con la prossima versione.

## 03/12/2026 · B98.12 presa in 3D sulla pagina del telefono (Super Shot)
- File: `site/js/tennis/presa-3d.js` (nuovo), `site/tennis/presa-3d.webp` (nuovo, 69.306 byte, 6000×300),
  `site/tennis/racchetta.html` (`#grip3d`), `site/js/tennis/racchetta.js`, `lingua.js` (una frase);
  `natpf-tennis/scripts/presa3d-fotogrammi.mjs` (nuovo), `natpf-site-plugin.mjs` (`ENTRIES`, `ALLOWED`, `.webp`),
  `tools/package-natpf.py`; prova `tools/test/b98-presa3d-telefono.test.mjs` (4).
- Verifiche: gioco 2322/2322; sito 359/359; programma Windows 67/67; impronte `afbcac23abc18ad4` e `62f5d8e1fff28dfb`;
  build fiera e generica (la striscia è in `dist/natpf/tennis/`). Chromium 390×844 sulla pagina vera con `ed=generico`:
  tre istanti della figura (aperta, chiusa, da dietro).
- Non verificato: il riquadro dentro una calibrazione vera (mostrato a mano nella prova), telefono vero, Windows.
- Nota: alla prima passata la suite ha dato 2321/2322: la prova B82.2 «l'host manda il suo rimbalzo» è caduta con
  `el.contains is not a function` mentre giravano insieme build e impronte (da sola passava, 3 su 3). Il menu di Super
  Shot era partito dentro la prova e l'elemento finto di `test/ui-world.mjs` non aveva `contains()`: aggiunto. Seconda
  passata a macchina scarica: 2322/2322.
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta).

## 03/12/2026 · B98.13 identità fuori dal menu, primo pezzo (Super Shot)
- File: `site/tennis/racchetta.html`, `site/js/tennis/edizione-telefono.js` (colori dello Stadio con `ed=generico`);
  `natpf-tennis/src/natpf/natpf_intro.js` (intro nativa), `scripts/edizione-plugin.mjs` (`introSenzaVideo`),
  `natpf-ss-stadio.css` (variabili rivestite, avviso, rivincita, intro), `natpf_match_stats.js` (`scoreRule`),
  `natpf_lobby.js`, `index.html` e le due edizioni (`testi.pausa`, `testi.certificatoLan`); prove
  `test/natpf-b98-identita.test.mjs` (8, nuova), `tools/test/b95-telefono.test.mjs`.
- Verifiche: gioco 2330/2330; sito 359/359; programma Windows 67/67; impronte `afbcac23abc18ad4` e `62f5d8e1fff28dfb`; build
  fiera (video e testi di prima nella pagina) e generica (nessun `src` del video). Chromium: intro, avviso, rivincita,
  undici schermate del menu prima e dopo, telefono a 390×844.
- Non verificato: conto alla rovescia, prova, mano, sfida in due e tastiera con i colori nuovi; telefono vero; Windows.
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta).

## 03/12/2026 · B98.14 identità fuori dal menu, secondo pezzo (Super Shot)
- File: `natpf-tennis/natpf-ss-stadio.css` (conto alla rovescia, mano, tastiera, foglio del telefono),
  `src/natpf/natpf_ui.js` (`_foglio3D`, `foglio3DKey`, `testoChiudiFoglio`), `test/natpf-b98-identita.test.mjs` (10).
- Verifiche: gioco 2332/2332; sito 359/359; programma Windows 67/67; impronte `afbcac23abc18ad4` e `62f5d8e1fff28dfb`; build
  fiera e generica. Chromium: conto alla rovescia, mano, tastiera, nickname, foglio del telefono (collega, prova).
- Non verificato: scambi di prova, sfida in due, telefono che cade in partita; telefono vero; Windows.
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta).


## 04/12/2026 · B98.8a personaggi del menu vivi e che guardano la telecamera (Super Shot)
- File: `natpf-tennis/src/natpf/natpf_ss_vita.js` (nuovo: ciclo dell'attesa nel menu, `passoVita`, `creaVitaMenu`),
  `src/natpf/natpf_mascot_rig.js` (`sguardoVerso`, `GUARDA`, nel ramo delle movenze), `src/natpf/natpf_super_shot.js`
  (avvio e arresto con lo Stadio); prove `test/natpf-b98-vita.test.mjs` (9, nuova).
- Verifiche: gioco 2341/2341; sito 359/359; programma Windows 67/67; impronte `afbcac23abc18ad4` e `62f5d8e1fff28dfb`;
  build fiera e generica. Chromium (build generica, `?movimento=1`): quattro schermate con i personaggi che si muovono
  (0,4–2,4 % di pixel cambiati ogni 0,5 s, prima 0,00 %), posizione e verso fermi, testa verso il punto chiesto.
- Non verificato: fluidità su un PC con scheda video vera; Windows.
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta).

## 04/12/2026 · B98.8b racchetta a riposo nel menu (Super Shot)
- File: `natpf-tennis/src/natpf/natpf_mascot_rig.js` (`RIPOSO`, `pesoRiposo`, `riposoMenu`, `mescolaRiposo`, nel ramo delle
  movenze), `src/natpf/natpf_ss_vita.js` (`natpfRiposo` insieme allo sguardo), `test/natpf-b98-vita.test.mjs` (11).
- Verifiche: gioco 2343/2343; sito 359/359; programma Windows 67/67; impronte `afbcac23abc18ad4` e `62f5d8e1fff28dfb`;
  build fiera e generica. Chromium: menu, «Pronti», Spogliatoio con faccia e maglia libere; ingresso in partita con la
  racchetta di nuovo nella posa del servizio.
- Non verificato: gli altri personaggi uno per uno; PC con scheda video vera; Windows.
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta).

## 04/12/2026 · B98.8c racchetta a riposo per tutti i personaggi (Super Shot)
- File: `natpf-tennis/src/natpf/natpf_mascot_rig.js` (`poseStrokeArms`: a riposo la racchetta gira nel pugno verso
  terra), `test/natpf-b98-vita.test.mjs` (12).
- Verifiche: gioco 2343/2343 (più la prova nuova, verde da sola); sito 359/359; programma Windows 67/67; impronte
  `afbcac23abc18ad4` e `62f5d8e1fff28dfb`; build fiera e generica. Chromium: Fulmine, Lavanda, Aura, Codini, Blu, Treccine
  in «Chi gioca» con la racchetta lungo il fianco.
- Non verificato: i cinque personaggi bloccati; PC con scheda video vera; Windows.
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta).

## 04/12/2026 · B98.15 telefono via internet nel programma Windows di Super Shot
- Decisione dell'utente (04/12): internet di base, rete di casa come riserva; sito `super-shot.pages.dev`.
- File: `natpf-desktop/src/prodotto.mjs`, `src/desktop-core.mjs`, `src/main.mjs`, `test/telefono-internet.test.mjs` (5);
  `site/js/tennis/lan-transport.js`, `site/js/tennis/link.js`, `tools/test/b98-telefono-internet.test.mjs` (4);
  `natpf-tennis/src/natpf/natpf_phone_racket.js`, `natpf_ui.js`, `natpf_super_shot.js`.
- Verifiche: gioco 2344/2344; sito 363/363; LAN 15/15; programma Windows 72/72; impronte `afbcac23abc18ad4` e
  `62f5d8e1fff28dfb`; build fiera e generica. Chromium: QR verso la pagina pubblica, telefono emulato collegato via
  PeerJS al gioco con `?lan=1&tel=internet` (105 ms).
- Non verificato: Electron su Windows; `super-shot.pages.dev` (502 dal proxy di questa sessione); telefono vero.
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta).

## 04/12/2026 · B98.16 decisioni 2 e 3 sulle Opzioni di Super Shot
- Decisioni dell'utente (04/12): «Rimbalzo realistico» resta, spento di base; via il pulsante dei gesti imparati.
- File: `natpf-tennis/natpf-super-shot.css` (riga «Telefono» nascosta in Super Shot), `index.html` e `src/natpf/natpf_lobby.js`
  (solo commenti), `test/natpf-b98-opzioni.test.mjs` (6).
- Verifiche: gioco 2346/2346; sito 363/363; programma Windows 72/72; impronte invariate; build fiera (pulsante presente) e
  generica. Chromium: Opzioni di Super Shot senza la riga «Telefono».
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta).

## 04/12/2026 · B98.17 opzioni dei gesti sul telefono con nomi semplici
- Decisione dell'utente (04/12): «tienile, nomi semplici».
- File: `site/js/tennis/edizione-telefono.js` (`OPZIONI_GENERICO`, `OPZIONI_FIERA`, `rinominaOpzioni`, chiamata da
  `applicaEdizioneTelefono` solo con `ed=generico`), `site/js/tennis/lingua.js` (traduzioni inglesi),
  `tools/test/b98-opzioni-telefono.test.mjs` (3).
- Verifiche: sito 366/366; prove del gioco sui testi del telefono 8/8 (la suite intera era 2346/2346 con lo stesso codice
  prima di spostare i testi in una costante a parte); programma Windows 72/72; impronte invariate; build fiera e generica.
  Chromium (Pixel 7 emulato): it «Gesti Normali/Piccoli», en «Swings Normal/Small», fiera «Movimento Naturale/Corto / compatto».
- Non verificato: telefono vero.
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta).

## 04/12/2026 · B98 decisione 5: doppio contro il computer
- Decisione dell'utente (04/12): «tienilo così». Nessun cambio al codice.
- Verifica: build generica in Chromium 1280×720 con il formato doppio: quattro personaggi 3D in campo, tabellone «TU+COM /
  AVV», con il gioco automatico servizio, scambio e punto (0-1), nessun errore nella pagina.
- Non verificato: doppio giocato con il telefono vero.

## 04/12/2026 · B98.18 doppio di Super Shot: «Tu» sul tabellone
- Richiesta dell'utente (04/12): «Tu + comm in alto a sinistra non va bene. Deve essere semplicemente "Tu"».
- File: `natpf-tennis/src/natpf/natpf_scoreboard.js` (`rowNames(…, soloNome)`, passato da `scoreboardView` con
  `castNames`, che è acceso solo in Super Shot), `natpf_point_call.js` (`matchEndView(…, soloNome = personaggiAccesi())`),
  `test/natpf-b98-tabellone-doppio.test.mjs` (2), `test/natpf-b86-difetti.test.mjs` (attesa del doppio aggiornata).
- Verifiche: gioco 2348/2348; sito 366/366; programma Windows 72/72; impronte `afbcac23abc18ad4` e `62f5d8e1fff28dfb`;
  build fiera e generica. Chromium (build generica, doppio): tabellone «TU / AVV».
- Non verificato: fine partita del doppio a occhio (solo con le prove); sfida online in doppio.
- Pacchetti: non rifatti (nessuna versione nuova senza richiesta).

## 04/12/2026 · B98.8d diagnosi delle animazioni in partita, lancio della CPU continuo
- Misure con `scripts/movenze/fluidita.mjs` (24 punti, personaggi 3D) confrontate con il B86 §8.4 e con i commit prima e
  dopo il B94: `docs/b98/animazioni.md`.
- File: `natpf-tennis/src/natpf/natpf_movenze.js` (`impostaCaricaPrevista`, `lancioPrevisto` con la carica, preLancio di
  sempre per chi lancia a un istante noto), `natpf_lancio_mano.js` (registra la carica), `test/natpf-b98-lancio-continuo.test.mjs` (2).
- Verifiche: gioco 2350/2350; impronte `afbcac23abc18ad4` e `62f5d8e1fff28dfb`; traiettoria della misura identica;
  build fiera e generica. Attesa → lancio nel 3D 4,6 → 3,0 scatti al secondo; attesa del servizio 5,7 → 4,9.
- Provata e tolta: arrivo al rilascio in velocità (peggiorava). Non verificato: a occhio da vicino (strumento da sistemare).

## 04/12/2026 · B98.19 saltello in attesa tolto (Super Shot)
- Richiesta dell'utente (04/12): «Togli il saltello perché non mi piace» → il saltello in attesa (split-step).
- File: `natpf-tennis/src/natpf/natpf_movenze.js` (`impostaSplitStep`, `splitStepAttivo`), `test/natpf-b86-movenze.test.mjs`
  (le prove del meccanismo lo accendono; la partita vera ora chiede zero split-step).
- Verifiche: gioco 2350/2350; impronte invariate; build generica; misura in `docs/b98/animazioni.md` §5.

## 04/12/2026 · B98.20 lancio più alto, colpo in discesa (Super Shot)
- Richiesta dell'utente (04/12): «lancio del servizio cambia l'altezza del lancio e fixalo» → scelta «Più alta, colpo in
  discesa». Dettaglio e misure: `docs/b98/animazioni.md` §6.
- File: `natpf-tennis/src/natpf/natpf_edition.js` (`lancioSopra`, `altezzaColpo`, `ritardoContatto`, `lancioVyVero`,
  `pallaServizio`), `edizioni/generico.js` (`lancioSopra: 0.5`), `edizioni/torino-2026.js` (`lancioSopra: 0`),
  `game_engine.js` (regole del servizio sulla palla di riferimento, lancio con `lancioVyVero`, lancio mancato anche a
  0,4 m), `natpf_movenze.js`, `natpf_lancio_mano.js` (colmo), `natpf_serve_coach.js`, `natpf_contatto_visivo.js`
  (`quotaServizio`), `racket_kinematics.js`, `player_body_animation.js`, `scripts/audit/rally-balance.mjs` e
  `b86-cpu-servizio.mjs` (battuta della CPU e di chi gioca separate); prove `natpf-b86-cpu-servizio`, `natpf-b86-movenze`,
  `natpf-b94-lancio`, `natpf-b86-aura-shot` (seme 11: col seme 9 un solo colpo super, la prova non diceva niente).
- Verifiche: gioco 2351/2351, sito 366/366, programma Windows 72/72, build fiera e generica; impronta della fiera
  `afbcac23abc18ad4` identica, generico `76edd043d524558f` (nuova: cambia il lancio). Battuta CPU 2,89 m, chi gioca 3,05–3,29 m.
  Lancio nella posa 8,0 → 0,7 scatti al secondo, nel 3D 20,6 → 3,1; clip del lancio p95 2,66× → 1,27×.
- Non verificato: con il telefono vero (tempo del colpo da sentire in mano), a occhio da vicino.

## 04/12/2026 · B98.21 «retro» al posto di «dorso» nei testi lunghi
- Richiesta dell'utente (04/12): «Dorso nei testi lunghi: sì, usare retro o parte retrostante».
- Testi: indicazione del rovescio della fiera «Retro del telefono verso la palla» (`natpf_gesture_motion.js`), primo
  piano dell'impatto «Palla sul RETRO» e presa nel palmo «Retro del telefono nel palmo» (`natpf_gesture_demo.js`),
  presa orizzontale sulla pagina del telefono (`site/js/tennis/lingua.js`, `racchetta.js`, `racchetta.html`). Prove:
  `test/natpf-gesture-anim.test.mjs`, `tools/e2e/natpf-gesti-*.mjs`. I commenti nel codice restano (non si leggono).
- Verifiche: gioco 2351/2351, sito 366/366, build fiera e generica. La fiera riceve i testi con la prossima versione.

## 04/12/2026 · B98 TV.1 gioco e telefono nella stessa app (lato web)
- Richiesta dell'utente (04/12): giocare solo con l'app sul telefono e il mirroring sulla TV (TV = gioco e menu, telefono =
  racchetta e telecomando); scelta: Android prima. Proposta e passi in `docs/b98/tv.md` §6.
- File: `site/js/tennis/app-transport.js` (nuovo), `site/js/tennis/link.js`, `site/js/tennis/racchetta.js` (alias della
  LAN), `natpf-tennis/src/natpf/natpf_phone_racket.js` (`_abbinaApp`), `tools/test/b98-app-tv.test.mjs` (6),
  `tools/e2e/b98-app-tv.mjs`.
- Verifiche: sito 372/372, gioco 2351/2351, programma Windows 72/72, build fiera e generica, impronta della fiera
  `afbcac23abc18ad4`; prova in Chromium con il ponte finto: collegato in 15 ms, 23 messaggi, nessun errore.
- Non verificato: app Android (non c'è ancora), telefono e TV veri.

## 04/12/2026 · B98 TV.2 app Android di Super Shot (prima versione)
- `supershot-android/` (MainActivity, SchermoTv, Ponte, Risorse, `prepara-gioco.mjs`, `LEGGIMI.md`), workflow
  `.github/workflows/supershot-android.yml`; contratto Java↔JS in `tools/test/b98-app-tv.test.mjs`. Commit `bba5224`.
- Verifiche: RisorseTest e PonteTest 8/8 (javac + JUnit qui); workflow run 47342518215 verde (prove di unità, lint, APK;
  artifact `super-shot-apk` 31,9 MB). La prova «Browser direct LAN» del commit `9e388b7` era rossa per un controllo
  delle statistiche ICE di Chromium letto `null` (8/9); sul commit dopo, stesso codice di rete, verde: instabile, non
  legato al ponte.
- Non verificato: installazione su un telefono, TV via Smart View/Miracast.

## 04/12/2026 · B98 TV.2b personaggi 3D nell'app e «TV» sul telefono
- File: `natpf-tennis/src/natpf/natpf_personaggi3d.js` (`persone3dDisponibili` con `app`), `test/natpf-b85-personaggi3d`,
  `site/js/tennis/app-transport.js` (`perLaTv`), `site/js/tennis/racchetta.js` (`L` per la TV nell'app),
  `tools/test/b98-app-tv.test.mjs` (8), `docs/b98/tv.md` §6.7.
- Verifiche: gioco 2351/2351, sito 374/374, impronta della fiera `afbcac23abc18ad4` identica, build generica; e2e
  `tools/e2e/b98-app-tv.mjs` con il ponte finto: «Collegato alla TV», nessun errore.
- Non verificato: personaggi 3D nella WebView di un telefono vero (memoria, tempi di caricamento).

## 04/12/2026 · B98 TV.3 il telefono è il telecomando dei menu nell'app
- Richiesta dell'utente (04/12): «lo schermo diventa il menu e il cellulare il telecomando».
- File: `site/tennis/racchetta.html` (`#tvPad`), `site/js/tennis/racchetta.js` (`paintTvPad`, `navr`, tasti),
  `site/js/tennis/lingua.js` (Indietro, Su, Giù, testi in inglese), `site/js/tennis/link.js` (`nav`),
  `natpf-tennis/src/natpf/natpf_phone_racket.js` (`_onNav`), `natpf_ui.js` (`onNav`), `natpf_remote.js`
  (`comandoGiocatore`), `tools/test/b98-app-tv.test.mjs` (TV.3), `tools/test/b72-lingua.test.mjs` («OK» uguale in
  inglese), `tools/e2e/b98-app-tv.mjs`, workflow Android (parte anche per gioco e pagina del telefono).
- Verifiche: gioco 2351/2351, sito 375/375, programma Windows 72/72, impronta della fiera `afbcac23abc18ad4`, build fiera
  e generica; e2e con il ponte finto: OK (dopo l'intro) da «menu» a «giocatore», Indietro al menu, frecce
  che spostano il fuoco con il nome sul telefono, nessun errore.
- Non verificato: telefono e TV veri; pausa in partita dal telefono (non c'è ancora).

## 04/12/2026 · B98 TV.3b «Pausa» in partita dal telefono nell'app
- Scelta dell'utente (04/12): pulsante «Pausa».
- File: `site/tennis/racchetta.html` (`#tvPause` nel velo del blocco del tocco), `site/js/tennis/racchetta.js`
  (`TV_GAME_PHASES`, pulsante = Indietro del telecomando), `natpf-tennis/src/natpf/natpf_phone_racket.js` (`_syncPhase`
  tolto da `update()` senza cambiarlo, fase `pause` e niente blocco del tocco in pausa solo nell'app, `tickInPausa`),
  `natpf_ui.js` (giro dei 100 ms: `tickInPausa` a partita ferma), `tools/test/b98-app-tv.test.mjs` (TV.3b),
  `tools/e2e/b98-app-tv-pausa.mjs` (nuovo), `docs/b98/tv.md` §6.9.
- Verifiche: gioco 2351/2351, sito 376/376, programma Windows 72/72, impronta della fiera `afbcac23abc18ad4`, build fiera
  e generica; e2e pausa OK (menu → partita dal telefono, «Pausa», telecomando nella pausa, ripresa), e2e del
  telecomando OK.

## 04/12/2026 · B98 TV senza secondo schermo: solo un messaggio
- Scelta dell'utente (04/12): per Chromecast e Pixel solo un messaggio chiaro.
- File: `supershot-android/.../MainActivity.java` (nota sotto «Collega la TV»: lì non si gioca, si gioca dal computer su
  `super-shot.pages.dev`), `supershot-android/LEGGIMI.md`, `tools/test/b98-app-tv.test.mjs`, `docs/b98/tv.md` §6.10.
- Verifiche: sito (b98-app-tv 10/10); compilazione dell'app dal workflow Android (qui non c'è l'SDK di Android).

## 04/12/2026 · B98.8 fogli da vicino (diagnosi)
- `scripts/movenze/fogli-gioco.mjs --nome scambio --passo 700 --prima 6 --dopo 6 --ogni 4` (181 fotogrammi, nessun
  errore): vista «lato» giusta. Rovescio, attesa senza saltello e servizio con il lancio più alto: a occhio nessun difetto
  evidente. Esito e punti da guardare in prova vera in `docs/b98/animazioni.md` §4. Nessun file del gioco cambiato.

## 04/12/2026 · B98 versione 2026-12-04.1 solo Super Shot (installer nel canale + sito)
- Richieste dell'utente (04/12): aggiornare il Super Shot già installato con «Cerca aggiornamenti»; scelta «Solo Super
  Shot» (fiera trattenuta); regola «La versione exe (installer) e cloudflare devono andare sempre di pari passo».
- File: `site/js/tennis/version.js`, `site/tennis/build.json` (2026-12-04.1), `natpf-desktop/novita.txt` (riga della
  versione), `.github/workflows/natpf-windows.yml` (`NATPF_CANALE_FIERA: trattenuto`, lavoro `stato-fiera`),
  `.github/workflows/tennis-simulator-windows.yml` (`TENNIS_SIMULATOR_CANALE: aperto`, build del canale con
  `VITE_SS_MENU=stadio` e controllo), `natpf-desktop/test/prodotto.test.mjs` (B98), `docs/GUIDA_SUPER_SHOT_CLOUDFLARE.md`,
  `docs/PROJECT_MEMORY.md`.
- Zip del sito: `super-shot-cloudflare-2026-12-04.1.zip`, 24.505.758 B, sha256 `79f38a06…513ab454`; provato estratto in
  Chromium (intro, menu Stadio, pagina del telefono, versione 2026-12-04.1, nessun errore).
- Verifiche: gioco 2351/2351, sito 376/376, programma Windows 73/73. Installer: lo costruisce e pubblica il
  workflow «Tennis Simulator eseguibili Windows» al push (esito in una voce dopo).
- Non verificato: «Cerca aggiornamenti» su un PC Windows vero.

## 04/12/2026 · B98 2026-12-04.1 pubblicata; versione 2026-12-04.2 (fine minigioco, motto)
- 2026-12-04.1: run «Tennis Simulator eseguibili Windows» 47353378694 verde, `tennis-simulator/latest.json` = 2026-12-04.1
  (133.342.948 B, sha256 `2de4ae4ba61d2082950fa1d811f5048357aff32352688b1f42b62fd572d9cd3e`); fiera: run 47353378825 con
  `stato-fiera` verde e installer saltato.
- Fine minigioco (segnalazione con schermata): scheda bianca Stadio larga `min(62cqw, 120cqh)` dentro `.lobby-stage`
  larga al più 1040 px: su 1920×1080 era 1190 px, centrata, usciva a sinistra tagliata. Riprodotta con il flusso vero
  (`events.start('precision')` → `finish()`); corretta con `max-width: 100%` (`natpf-tennis/natpf-ss-stadio.css`).
  Provata a 1000×683, 1366×768, 1920×1080, 2560×1440: scheda dentro la colonna.
- Motto: `.intro-tag` nascosto nell'intro Stadio (scelta dell'utente «Nessun motto»); la fiera non cambia.
- Versione: `site/js/tennis/version.js`, `site/tennis/build.json` → 2026-12-04.2; riga in `natpf-desktop/novita.txt`.
- Verifiche: gioco 2351/2351, sito 376/376, Windows 73/73, impronta della fiera `afbcac23abc18ad4`.
- Gioco a rete (segnalazione «va molto spesso a rete e ci rimane»): banco `audit:rete`, 200 punti × 2 semi, casual/pro ×
  tennista/amatore. Rete% (colpi della CPU con chi gioca entro 7 m): Super Shot 14,7 / 6 / 9 / 7 contro fiera 7,5 / 5,1 /
  6,9 / 5,3; volée per game 0,58 / 0,85 / 0,96 / 1,55 contro 0,34 / 0,64 / 0,92 / 1,37. Giocatori simulati, non persone.
  Nessun cambio: domanda all'utente.
- Non verificato: l'aggiornamento su un PC Windows vero; il gioco a rete con il telefono vero.

## 04/12/2026 · B98 2026-12-04.2 pubblicata; 2026-12-04.3 Super Shot «Sempre in fondo»
- 2026-12-04.2 (`1097802`): run «Tennis Simulator eseguibili Windows» 47356380020 verde, `tennis-simulator/latest.json` =
  2026-12-04.2 (133.365.352 B, sha256 `e6fc5cdd647c5097a7bcaf8b3eec0ac84f9ca78d956eb6bf0e47c81179c7ef8d`); fiera run
  47356379971, installer saltato. Zip 2026-12-04.2 (24.505.638 B, sha256 `babcfa1c…5db1`) provato estratto, non consegnato:
  lo sostituisce la .3.
- Scelta dell'utente sul gioco a rete: «Sempre in fondo», solo Super Shot. File: `src/natpf/natpf_edition.js`
  (`GIOCO_FIERA.salitaRete` 1, `salitaRete()`), `src/natpf/edizioni/generico.js` (0), `src/natpf/edizioni/torino-2026.js`
  (1, esplicito), `src/game_engine.js` (`approach: salitaRete() && NP.approachOf(…)` per chi gioca e per il Player 2),
  test `test/natpf-b98-rete.test.mjs` (nuovo), `test/natpf-b86-cpu-servizio.test.mjs` (valori dei pacchetti, impronta del
  generico con i valori della fiera anche con `salitaRete=1`).
- Banco (casual/tennista, 80 punti, seme 2001): rete% fiera 6,3, Super Shot 0,8; volée per game 0,35 contro 0,1.
- Verifiche: gioco 2353/2353, sito 376/376, Windows 73/73, impronta della fiera `afbcac23abc18ad4`; build Stadio e build
  della fiera riuscite; nel browser nessun errore (minigioco fino al risultato).
- Versione 2026-12-04.3 (`version.js`, `build.json`, riga in `novita.txt`).
- Non verificato: la partita con il telefono vero (sensazione dei colpi da fondo campo).
- Pubblicata: run «Tennis Simulator eseguibili Windows» 47360134756 verde, `latest.json` = 2026-12-04.3 (133.375.543 B,
  sha256 `8b666c5816a13d277a135ab94641186a0d6720d3ffcd7db008c53ecd738ef910`); fiera run 47360134686, installer saltato.
- Zip `super-shot-cloudflare-2026-12-04.3.zip`: 24.505.677 B, sha256
  `eb1842758c0c10c53544ba9311ec7372fa8b3e4bf5e7138e8cc6e397c18a0c9e`; provato estratto in Chromium (versione, intro senza
  motto, scheda di fine minigioco a 1920 px, pagina del telefono, nessun errore); consegnato all'utente.

## 04/12/2026 · B98 versione 2026-12-04.4 (segnalazioni: certificato, menu, viso, «Sono pronto»)
- Avviso «connessione non sicura» con il programma Windows: `super-shot.pages.dev` non ha DNS (il progetto non esiste), il
  controllo all'avvio falliva e il telefono andava sulla rete locale con il certificato del programma. L'utente ha
  pubblicato su Workers: `https://long-limit-7a12.s-porcelli.workers.dev` (provato: `/` 200, `racchetta.html` 307 →
  `racchetta` 200 con la query, versione servita 2026-11-28.1: va caricata la nuova). File: `natpf-desktop/src/prodotto.mjs`,
  `natpf-desktop/test/telefono-internet.test.mjs`, `supershot-android/.../MainActivity.java`, `supershot-android/LEGGIMI.md`,
  `tools/test/b98-app-tv.test.mjs`, `docs/GUIDA_SUPER_SHOT_CLOUDFLARE.md`.
- Menu Stadio: niente descrizioni sotto le voci («Contro il computer · …» sotto Gioca, «Qui o online»):
  `natpf-tennis/natpf-ss-stadio.css`, `test/natpf-b97-stadio.test.mjs`. Provato a 1280×720 e 720×1280.
- Viso di Lavanda (chiazze blu e rosse nella card della sconfitta): la maschera della faccia triste (B67) ha le misure solo
  di Drop e Lob; ora `faceDrawn` la limita a loro (`natpf_mascot_face.js`, `test/natpf-b98-volto.test.mjs`). Provato nel
  browser: partita persa con Lavanda, viso pulito.
- «Sono pronto» (l'utente: salto della camera e conto troppo rapido): misurato un giro del conto di 1,4 s mentre il campo si
  prepara; `PREMATCH.step` 250 ms; in Super Shot `aspetto.cameraConto` 1100 ms, la telecamera scivola al servizio
  (`natpf_prematch.js`, edizioni, `test/natpf-b98-conto.test.mjs`). Provato con il telefono finto: posizioni intermedie
  della telecamera, numeri tutti in vista.
- Verifiche: gioco 2356/2356, sito 376/376, Windows 73/73, impronta della fiera `afbcac23abc18ad4`, build Stadio e fiera.
- Non verificato: fluidità vera (qui 2-3 fotogrammi al secondo), telefono vero, Windows vero.
- Pubblicazione: commit `9de8d44`, run 47370914480 «Tennis Simulator eseguibili Windows» verde, `tennis-simulator/latest.json`
  = 2026-12-04.4 (133.364.071 byte, sha256 `180a62bc3acf23704eed603898502403183ccf870c8173b31310ccfc329f4921`); fiera:
  installer saltato. Zip `super-shot-cloudflare-2026-12-04.4.zip` 24.506.081 byte, sha256
  `328ae5aa644e21cddc7ffef5717e3c6ab17e51c46a6946d6b9c4b47a50555b22`, estratto e provato (menu senza descrizioni, pagina
  del telefono, nessun errore), consegnato.

## 04/12/2026 · B98 animazioni: card di fine partita sui personaggi 3D
- Diagnosi (schermata dell'utente: racchetta che penzola dalle dita, mano aperta sul fianco): le pose di
  `natpf_card_moves.js` sono misurate sulle mascotte e la presa usava il guanto della mascotte (`HAND_CENTER`,
  `FIST_SCALE`). Sonda senza browser su Lavanda: manico a 7,2 cm dal pugno in 15 pose su 17, mano schiacciata del 30%,
  mano libera a 1,14 m (sul fianco) in un personaggio di 1,86 m.
- Intervento, solo profilo «persona» (`natpf_mascot_rig.js`: `CARD_MASCOTTE`, `cardTargetPersona`, `handFramePersona`,
  `holdRacket`, `mascotGripProbe`; `natpf_card_moves.js`: `suolo: true` sulla racchetta dell'«Aura»). Dopo: manico nel
  pugno 0 mm in tutte le pose (destri e mancini, 672 fotogrammi), mano non schiacciata, mano libera a ~0,9 m, mano della
  lacrima al viso. Test nuovo `test/natpf-b98-card-persona.test.mjs`; B67, B73, B85, B86 verdi (37/37).
- Fogli prima/dopo nel browser (Chromium, server di sviluppo) di 6 pose di sconfitta e 11 di vittoria, inviati all'utente.
- Non verificato: a fotogrammi veri; nell'«Aura» la racchetta piantata resta 25 cm sopra il campo (la persona non ci
  arriva con il braccio teso: servirebbe piegarsi).
- Verifiche: gioco 2359/2359, sito 376/376, impronta della fiera `afbcac23abc18ad4`, build Stadio. Versione non cambiata:
  i pacchetti si rifanno quando l'utente approva i fogli o chiede di pubblicare.

## 04/12/2026 · B98 «Esci» nel menu di Super Shot
- Richiesta dell'utente: «manca ancora il tasto di uscita dal gioco». Prima si usciva solo dal menu del tasto destro o con
  Ctrl+Q. Pulsante con l'icona accanto a «Opzioni» (solo con `natpfDesktop.esci`), conferma con Resta/Esci, Esc = Resta.
- File: `natpf-desktop/src/{desktop-core.mjs,preload.cjs,main.mjs}`, `natpf-desktop/test/desktop-core.test.mjs`,
  `natpf-tennis/src/natpf/{natpf_ss_stadio.js,natpf_super_shot.js}`, `natpf-tennis/test/natpf-b98-esci.test.mjs`.
- Provato nel browser con il ponte finto: pulsante, conferma, Esc, una chiamata a `esci`; nessun pulsante senza il ponte;
  nessuna sovrapposizione nella barra a 720×1280, 1024×768, 1280×720, 1920×1080. Gioco 2361/2361, sito 376/376, Windows 73/73.
- Non verificato: in Windows vero (serve una versione nuova del programma: il ponte è nel preload).

## B98 · Commit dell'audit per il lancio presi su natpf-simulator (05/12/2026)

- File: tutti quelli del ramo `claude/audit-gameplay-lancio` fino a `0c74852` (elenco e numeri in
  `docs/audit-lancio/LEGGIMI.md` §7); di mio solo `natpf-tennis/test/natpf-b90-super-shot.test.mjs`.
- Intervento: avanzamento lineare (il ramo dell'audit conteneva già `cdcedcd`), nessun conflitto. Prova D4: `conSuperShot`
  aspetta lo stesso `import()` di `natpf_ui` e a ogni giro lascia 2 ms veri al caricatore delle prove
  (`node:timers/promises`), invece di 20 giri di `setImmediate` che sotto carico non bastavano.
- Verifiche: gioco 2407/2407, sito 408/408, programma Windows 78/78, build, impronta della fiera `afbcac23abc18ad4`;
  `natpf-b90-super-shot.test.mjs` 18/18 passate, sei in parallelo su 4 processori. Scena di fine partita: parte con la
  schermata finale (scritta della partita fino a 2,6 s, poi 1,8 s), quindi dopo la frenata dell'audit (al più 1,2 s).
- Non verificato: telefono vero, reti vere, Windows vero (come scritto dall'audit); nessuna versione nuova.

## B98 · Durata di base «Al meglio di 3» in Super Shot (05/12/2026)

- File: `natpf-tennis/src/natpf/natpf_super_shot.js` (`SCELTE_BASE.durata` da '1' a '3'), `test/natpf-b86-super-shot.test.mjs`,
  `test/natpf-b90-super-shot.test.mjs` (la frase di D4 ora dice «Al meglio di 3», come già per chi lo sceglieva).
- Scelta dell'utente del 05/12 sulla proposta dell'audit per il lancio (a casa un game dura uno o due minuti). Chi ha già
  giocato ritrova la durata salvata nel browser. Solo Super Shot: la fiera non usa queste scelte.
- Verifiche: gioco 2407/2407, sito 408/408, build, impronta della fiera `afbcac23abc18ad4`. Non visto nel browser.

## B98 · «Sincronizza lo schermo» nelle opzioni di Super Shot (05/12/2026)

- File: `natpf-tennis/index.html` (riga `natpf-sincro-row` e riassunto `natpf-sincro-sum`, nascoste di base),
  `src/natpf/natpf_lobby.js` (riga accesa solo con Super Shot, ritardo salvato sotto; voce `sincro` apre
  `diag.lagTest.start({ casa: true })`, senza telefono un avviso; con la prova aperta i tasti non vanno al menu),
  `src/natpf/natpf_lag_test.js` (opzione `casa`: niente riferimento del monitor né nota del ledwall; «Rifai la prova»
  resta per casa; alla chiusura il fuoco torna alla voce delle opzioni), `test/natpf-b98-sincro.test.mjs` (3 prove).
- Scelta dell'utente del 05/12 sulla proposta dell'audit (chi gioca con una TV lenta). La misura e il salvataggio sono
  quelli della diagnostica (`proposeLag`, `writeDisplayLagMs`); il valore comprende anche il tempo di chi gioca, come
  nella diagnostica. A casa vale (l'anticipo di 100 ms che lo esclude è solo della fiera, `anticipationFor`).
- Verifiche: gioco 2410/2410, sito 408/408, build, impronta della fiera `afbcac23abc18ad4`. In Chromium a 1280×720 (telefono
  finto): riga visibile con «non ancora misurato», avviso senza telefono, prova a tutto schermo sopra Super Shot, Esc la
  chiude e torna alla voce, risultato «Salva 85 ms» senza il pulsante del monitor, dopo «Salva» riga e telefono a 85 ms.
- Non verificato: con un telefono vero e una TV vera.

## 05/12/2026 · Canale di Tennis Simulator trattenuto (Super Shot traslocato)
- File: `.github/workflows/tennis-simulator-windows.yml` (`TENNIS_SIMULATOR_CANALE: trattenuto`, commento), `CLAUDE.md`.
- Motivo: decisione dell'utente, Super Shot si pubblica da `sporcellifitp/super-shot`; ultima versione da qui 2026-12-05.1
  (costruzione di `d5b5f41` riuscita; quella di `bff9215` annullata prima di R2).
- Verifiche: vedi commit (programma Windows, gioco, sito). Con «trattenuto» il lavoro dell'installer risulta saltato: da
  controllare nell'esecuzione partita da questo push.

