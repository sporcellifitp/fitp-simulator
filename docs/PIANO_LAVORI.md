# PIANO_LAVORI · stato, punti aperti e piano condiviso (leggere per primo, a ogni apertura)

Questo è **il** file di ripresa per qualunque agente (Claude, Codex, altri) e per l'utente. Contiene: il checkpoint
(ultimo stato verificato e prossima azione esatta), le regole di lavoro decise dall'utente, le sue decisioni, e per
ogni punto aperto **stato, cosa fare, come e perché**. È pensato per riprendere dopo un'interruzione (limite d'uso,
sessione chiusa) senza ricostruire il contesto.

Come si aggiorna:
- Il **Checkpoint** si riscrive (non si accoda) a ogni passo finito: commit, test, prossima azione esatta.
- Lo stato dei blocchi si aggiorna nel **Registro dei blocchi**; il dettaglio dei passi (file, misure, verifiche) va
  in `docs/WORK_PROGRESS.md`; le decisioni tecniche durature in `docs/PROJECT_MEMORY.md`.
- Se il repository e questo file divergono, vale il repository: si corregge il file.
- Storico fino al 04/11/2026: `docs/archivio/SESSION_HANDOFF_fino_al_2026-11-04.md` e
  `docs/archivio/WORK_PROGRESS_fino_al_2026-11-04.md`; dopo: `docs/archivio/PIANO_LAVORI_checkpoint_fino_al_2026-11-18.md`,
  `docs/archivio/WORK_PROGRESS_dal_2026-11-04_al_2026-11-15.md`, `docs/archivio/TRACCIA_PASSI_fino_al_2026-11-18.md`
  (solo consultazione). Indice di `docs/`: `docs/LEGGIMI.md`.

---

## 1. Checkpoint (riscritto a ogni passo)

Qui sta **solo l'ultimo checkpoint**: il precedente si sostituisce, non si accoda. I checkpoint dal 07/11 al 18/11 sono in
`docs/archivio/PIANO_LAVORI_checkpoint_fino_al_2026-11-18.md` (quelli fino al 07/11 in
`docs/archivio/PIANO_checkpoint_fino_al_2026-11-07.md`).

**Checkpoint del 05/12/2026 · Super Shot traslocato in `sporcellifitp/super-shot`; qui solo la fiera.**
- Versione 2026-12-05.1 di Super Shot pubblicata da `d5b5f41` (lavoro dell'audit unito sopra `bff9215`); ultima da qui.
- Canale di Tennis Simulator trattenuto (`tennis-simulator-windows.yml`); riga in `CLAUDE.md`.
- **Prossima azione esatta:** in questa repo solo lavori della fiera, su richiesta dell'utente. I lavori aperti di Super
  Shot (sotto, dal checkpoint del 03/12) continuano in `sporcellifitp/super-shot`, ramo `main`.

**Checkpoint del 03/12/2026 · B98 Super Shot verso il rilascio consumer (in corso).**
- Richiesta dell'utente del 03/12 dopo la prova della `prova-23`: revisione in dieci punti. Audit, piano a passi, decisioni
  da chiedere e stato in **`docs/b98/LEGGIMI.md`**; studio TV in `docs/b98/tv.md`.
- Fatto e pubblicato: B98.1 (Chi gioca a due posti, `03f61f7`), B98.2 (telefono senza nome né lingua, `1513c46`),
  B98.3 (avvio senza domande sulla rete) e B98.9 (studio TV) in `4dc91e9`, B98.4 (fine partita in tre livelli e «Gioca
  ancora» diretto, `34927b2`), B98.5 (opzioni senza le voci della fiera, `0bfa789`), poi in un commit solo B98.6
  (layout su tutti i formati, angoli tondi), B98.10 (presa e gesti in 3D vero, `natpf_presa3d.js`) e B98.11 (tutorial
  asciutti, niente «cima»).
- Verifiche dell'ultimo passo: gioco 2321/2321, sito 355/355, programma Windows 67/67, build fiera e generica,
  impronte `afbcac23abc18ad4` (fiera) e `62f5d8e1fff28dfb` (generico); schermate viste in Chromium a 1280×720,
  1024×768, 800×800 e 600×860.
- Poi (stesso giorno): «punta» al posto di «cima» in tutti i testi che si leggono, fiera e pagina del telefono comprese
  (risposta dell'utente: «sì, cima la odio, parla di punta del telefono oppure indica»). Gioco 2322/2322, sito
  355/355, programma Windows 67/67, impronte invariate. La fiera riceve i testi con la prossima versione.
- Poi B98.12: la presa in 3D anche sulla pagina del telefono (striscia di fotogrammi del modello del gioco, solo
  `ed=generico`). Gioco 2322/2322, sito 359/359, programma Windows 67/67, impronte invariate.
- Poi B98.13: identità fuori dal menu, primo pezzo (telefono con i colori dello Stadio, intro nativa senza video,
  avvisi e rivincita, variabili di `natpf-ui.css` rivestite sotto lo Stadio, testi della fiera tolti). Gioco 2330/2330, sito
  359/359, programma Windows 67/67, impronte invariate.
- Poi B98.14: conto alla rovescia, avviso della mano, tastiera e foglio «Collega il telefono» con l'aspetto dello Stadio
  (nel foglio la presa in 3D). Gioco 2332/2332, sito 359/359, programma Windows 67/67, impronte invariate.
- Poi B98.8a (04/12): personaggi del menu vivi (l'attesa del gioco, al più 30 disegni al secondo) e che guardano la
  telecamera, solo Stadio (`natpf_ss_vita.js`, `sguardoVerso` in `natpf_mascot_rig.js`). Gioco 2341/2341, sito 359/359,
  programma Windows 67/67, impronte invariate.
- Poi B98.8b (04/12): racchetta a riposo lungo il fianco nel menu dello Stadio (prima copriva faccia e maglia). Gioco
  2343/2343, sito 359/359, programma Windows 67/67, impronte invariate.
- Poi B98.8c (04/12): la racchetta a riposo gira nel pugno verso terra (Aura, Blu e Treccine la tenevano di traverso).
  Sei personaggi sbloccati visti nel browser. Impronte invariate, gioco 2343/2343 + 1 prova nuova.
- Poi B98.15 (04/12, decisione dell'utente: telefono via internet di base nel programma Windows di Super Shot, rete di
  casa come riserva, sito `super-shot.pages.dev`): controllo all'avvio, `tel=internet` solo per il telefono. Gioco
  2344/2344, sito 363/363, LAN 15/15, programma Windows 72/72, impronte invariate; collegamento vero via internet
  provato nel browser. Non provato su Windows; il sito da qui non risponde (502 del proxy).
- Poi B98.16 (04/12, decisioni dell'utente): «Rimbalzo realistico» resta spento di base; via «Dimentica pallonetto e palla
  corta imparati» da Super Shot. Gioco 2346/2346, sito 363/363, programma Windows 72/72, impronte invariate.
- Poi B98.17 (04/12, decisione dell'utente: opzioni dei gesti sul telefono con nomi semplici): «Gesti: Normali / Piccoli»,
  «Colpisci solo con il dito sullo schermo» (in inglese Swings / Normal / Small, Hit only with a finger on the screen), solo
  `ed=generico`. Gioco (prove dei testi del telefono) 8/8, sito 366/366, build generica, testi visti su telefono emulato.
- Decisione 5 (04/12): il doppio contro il computer resta com'è. Provato nella build generica (Chromium 1280×720): quattro
  personaggi 3D, servizio, scambio e punto. Le cinque decisioni del §3 sono chiuse.
- Poi B98.18 (04/12, richiesta dell'utente: «Tu + comm in alto a sinistra non va bene. Deve essere semplicemente "Tu"»):
  in Super Shot il doppio scrive «Tu» («TU») sul tabellone e nella fine partita, anche la sfida online senza «+ compagno»;
  fiera come prima. Gioco 2348/2348, sito 366/366, programma Windows 72/72, impronte invariate, build fiera e generica.
- Poi B98.8d (04/12): diagnosi delle animazioni in partita con le misure (`docs/b98/animazioni.md`): il peggioramento
  del servizio viene dal B94; corretto il conto del lancio della CPU (continuo nella carica: attesa → lancio nel 3D 4,6 →
  3,0 scatti al secondo). Il lancio di chi batte corre a 2–2,7 volte per i tempi del gioco (non toccati). Gioco 2350/2350,
  impronte invariate, build fiera e generica.
- Poi (04/12, risposte dell'utente): B98.19 saltello in attesa tolto (`impostaSplitStep`, spento di base). Gioco 2350/2350,
  impronte invariate.
- Poi B98.20 (04/12, «cambia l'altezza del lancio e fixalo», scelta «Più alta, colpo in discesa»): palla di riferimento
  del servizio (`pallaServizio`, `lancioSopra` 0,5 m solo generico). Gioco 2351/2351, sito 366/366, programma Windows
  72/72, build fiera e generica; impronta della fiera `afbcac23abc18ad4` identica, generico `76edd043d524558f`. Lancio
  nel 3D 20,6 → 3,1 scatti al secondo (`docs/b98/animazioni.md` §6). Le prove vere le fa l'utente alla fine.
- Poi B98.21 (04/12): «retro» al posto di «dorso» nei testi lunghi (fiera e pagina del telefono). Gioco 2351/2351,
  sito 366/366, build fiera e generica.
- Poi (04/12) zip del sito per `super-shot.pages.dev` (Stadio, `185d274`, 24.499.457 B, sha256 `8ed9bbbd…feeaaf`) e
  guida aggiornata (`docs/GUIDA_SUPER_SHOT_CLOUDFLARE.md`); provato estratto in Chromium. Lo pubblica l'utente. Il
  programma di prova `prova-23` è di prima del B98.15: per la prova finale serve un installer di prova nuovo.
- Poi B98 TV.1 (04/12, scelta dell'utente: Android prima): gioco e pagina del telefono nella stessa app, ponte
  `site/js/tennis/app-transport.js`, abbinamento senza QR (`_abbinaApp`). Sito 372/372, gioco 2351/2351, Windows 72/72,
  impronta della fiera identica; provato in Chromium con un ponte finto (`tools/e2e/b98-app-tv.mjs`).
- Poi TV.2 (`bba5224`): app Android `supershot-android/`, workflow verde (run 47342518215, APK negli Artifacts); TV.2b:
  personaggi 3D nell'app e «TV» al posto di «computer» sul telefono nell'app (gioco 2351/2351, sito 374/374, fiera
  identica).
- Poi TV.3: il telefono è il telecomando dei menu nell'app (`#tvPad` nelle fasi menu/fine/pausa, `nav` → stessi passi
  del telecomando dello staff, `NatpfRemote.comandoGiocatore`); provato con il ponte finto in Chromium.
- Poi TV.3b (scelta dell'utente: pulsante «Pausa»): «Pausa» sul telefono in partita nell'app, in pausa il telefono è il
  telecomando (`tickInPausa`); provato con il ponte finto.
- Poi senza secondo schermo (scelta dell'utente: solo un messaggio): la schermata «Collega la TV» rimanda al computer.
- Workflow Android verde su `37b6d43` (APK con TV.3, TV.3b e il messaggio senza secondo schermo). B98.8 fogli da vicino
  rifatti: a occhio nessun difetto evidente (`docs/b98/animazioni.md` §4).
- Versione 2026-12-04.1 **solo Super Shot** (richiesta e scelta dell'utente del 04/12): fiera trattenuta
  (`NATPF_CANALE_FIERA: trattenuto`), canale di Super Shot aperto, build del canale con il menu Stadio; zip del sito della
  stessa versione (24.505.758 B, sha256 `79f38a06…`). Regola: installer e sito sempre di pari passo.
- 2026-12-04.1 pubblicata (`ce2df58`): run «Tennis Simulator eseguibili Windows» 47353378694 verde, `tennis-simulator/latest.json`
  = 2026-12-04.1 (installer 133.342.948 B, sha256 `2de4ae4b…cd3e`); run della fiera 47353378825 con l'installer saltato.
- Versione 2026-12-04.2 solo Super Shot (segnalazioni dell'utente del 04/12): scheda bianca di fine minigioco tagliata a
  sinistra sugli schermi larghi (`max-width: 100%` in `natpf-ss-stadio.css`: la colonna `.lobby-stage` è al più 1040 px)
  e motto «Tennis 3D · il telefono è la racchetta» tolto dall'intro Stadio (scelta dell'utente: «Nessun motto»).
- 2026-12-04.2 pubblicata (`1097802`): run 47356380020 verde, `latest.json` = 2026-12-04.2 (133.365.352 B, sha256
  `e6fc5cdd…c7ef8d`); fiera: run 47356379971 con l'installer saltato. Zip 2026-12-04.2 fatto e provato, superato dalla .3.
- Gioco a rete (scelta dell'utente: «Sempre in fondo», solo Super Shot): `gioco.salitaRete` 0 nel generico, 1 nella
  fiera; banco: Super Shot rete% 0,8 contro 6,3 della fiera (prima 14,7). Test `natpf-b98-rete.test.mjs`. Versione
  2026-12-04.3 (installer e zip insieme).
- 2026-12-04.3 pubblicata (`2c38a6b`): run 47360134756 verde, `latest.json` = 2026-12-04.3 (133.375.543 B, sha256
  `8b666c58…ef910`); fiera run 47360134686 con l'installer saltato. Zip `super-shot-cloudflare-2026-12-04.3.zip`
  (24.505.677 B, sha256 `eb184275…a0c9e`) provato estratto e consegnato all'utente.
- Segnalazioni dell'utente del 04/12 (schermata di Lavanda, «Sono pronto», avviso del certificato, menu) → versione
  2026-12-04.4 solo Super Shot: sito del telefono `long-limit-7a12.s-porcelli.workers.dev` (quello che ha pubblicato;
  `super-shot.pages.dev` non esiste); niente descrizioni sotto le voci del menu; faccia triste solo su Drop e Lob (chiazze
  sul viso dei personaggi nuovi); conto 3-2-1 che non salta i numeri (anche fiera: solo il riquadro) e telecamera che
  scivola al servizio (solo Super Shot). Gioco 2356/2356, sito 376/376, Windows 73/73, impronta della fiera invariata.
- Animazioni: l'utente vuole migliorare card di fine partita, colpi, corsa e spostamenti, menu e spogliatoio (tutte e
  quattro). Blocco nuovo, prima la card (la sua schermata: racchetta che penzola dalle dita, mano aperta), con fogli
  prima/dopo per lui; solo grafica, coreografie e moduli del gioco (`natpf_card_moves.js`), fiera identica.
- 2026-12-04.4 pubblicata (04/12): commit `9de8d44`, run 47370914480, `tennis-simulator/latest.json` = 2026-12-04.4,
  133.364.071 byte, sha256 `180a62bc…4f921`; fiera saltata (canale trattenuto). Zip `super-shot-cloudflare-2026-12-04.4.zip`
  24.506.081 byte, sha256 `328ae5aa…5b22`, provato estratto e consegnato: l'utente lo carica sul sito Workers (che serviva
  ancora la 2026-11-28.1).
- Animazioni · card di fine partita sui personaggi 3D (04/12, in corso): causa della schermata dell'utente trovata e corretta
  solo per il profilo «persona» (`natpf_mascot_rig.js`: pugno della persona, mani riportate dalle proporzioni della
  mascotte; `natpf_card_moves.js`: `suolo` sulla racchetta dell'«Aura»). Fogli prima/dopo consegnati all'utente
  (`foglio-card.mjs`, `confronto.py` nel blocco appunti, server di sviluppo :3000 e copia del commit prima su :3001).
  Gioco 2359/2359, sito 376/376, impronta della fiera `afbcac23abc18ad4`, build Stadio; commit senza versione nuova.
- Segnalazioni del 04/12 sera: «Esci» fatto (commit con test, senza versione nuova); scatti e ritardo del telefono in
  analisi (TRACCIA_PASSI).
- Misure fatte (TRACCIA_PASSI; script `scatti.mjs` e `carico.mjs` nel blocco appunti).
- 05/12: commit dell'audit per il lancio (ramo `claude/audit-gameplay-lancio` fino a `0c74852`: telefono e sfida via
  internet, movimento, movenze, punto rigiocato nel buco di rete, programma che riprova internet) presi in avanzamento
  lineare, senza conflitti. Gioco 2407/2407, sito 408/408, Windows 78/78, build, impronta della fiera `afbcac23abc18ad4`.
  Prova D4 di `natpf-b90-super-shot.test.mjs` resa stabile sotto carico (18/18, sei alla volta).
- 05/12: durata di base di Super Shot «Al meglio di 3» (scelta dell'utente; `SCELTE_BASE.durata` '3'). Gioco 2407/2407,
  sito 408/408, build, impronta della fiera invariata.
- 05/12: «Sincronizza lo schermo» nelle opzioni di Super Shot (scelta dell'utente): apre la prova del ritardo in versione
  per casa. Gioco 2410/2410, sito 408/408, build, impronta della fiera invariata; provato in Chromium.
- **Prossima azione esatta:** chiedere all'utente la
  versione nuova con sito e installer pubblicati insieme (i commit dell'audit cambiano i pacchetti). Poi la prova nel
  browser `tools/e2e/natpf-1v1-p2p.mjs` (2 controlli che aspettano «ready/playing» del Player 2: con Super Shot la riga
  resta «lobby» finché la finestra non è «entrata», `natpf_versus_ui.js:398`). L'agente dell'audit continua sul suo ramo
  (rete, movimento, movenze, dati della fiera): rileggere `docs/audit-lancio/` e prendere i suoi commit a ogni giro.
- Regole del blocco: niente versione nuova né canale senza richiesta (2026-12-04.1 chiesta dall'utente); installer e sito
  di Super Shot sempre di pari passo; fiera identica (impronte a ogni passo); push solo su
  `natpf-simulator`.

**Checkpoint precedente (02/12/2026, nuova UI di Super Shot), tenuto per contesto.**
- L'altro agente (01/12, branch `claude/exciting-hawking-dvrad4`) ha fatto dieci direzioni del menu, poi A · Diretta,
  J · Stadio e I · Studio su 15 schermate fino al match.
- Il suo lavoro è portato su `natpf-simulator` con un merge di sole cartelle nuove: `docs/super-shot-ui/` e
  `natpf-tennis/prototipi/super-shot-*`.
- Le scelte dell'utente per schermata sono in `docs/super-shot-ui/scelte-percorso.md`: «J base + I e A dentro».
- La ricerca sugli sblocchi è in `docs/super-shot-ui/sblocchi.md`.
- Percorso ripubblicato: https://claude.ai/artifact/DFmx58WpayqzdDYBkhLeX9
- Prima di questo: B96 (UX e navigazione), fatto il 29/11. Lo zip e l'installer di prova con il B96 non sono ancora stati
  consegnati.

**Prossima azione esatta (02/12, notte) · B97, fase 6 nel gioco vero (scelta dell'utente):**
- Piano a passi in `docs/b97/LEGGIMI.md`. Fatto B97.1: interruttore `?menu=stadio`, caratteri e colori.
- Fatto B97.2: menu J (`natpf_ss_stadio.js` + `natpf-ss-stadio.css`, solo grafica sui pulsanti di oggi).
- Fatto B97.2c: logo D1 nel menu. Ordine scelto dall'utente: B97.3 → B97.7, poi l'installer di prova di Super Shot.
  Moneta «SuperCoin». Stadio di J: «Tutti e due», cioè un ambiente in più da scegliere nelle Opzioni (B97.13).
- Fatto B97.3: Chi gioca e Pronti in J.
- Fatto B97.4: Sfida un amico (Stesso schermo, Online) in J.
- Fatto B97.5: partita (tabellone come A, Potenza ed Energia su piastre scure).
- Fatto B97.6: pausa come Studio.
- Fatto B97.7: fine partita di J sul `#victory-modal` del gioco (pannello, striscia, tessere; numeri del gioco).
  Percorso 1→7 completo.
- Installer di prova con lo Stadio: esecuzione 20 fatta (`Super-Shot-Setup-2026-11-28.1-prova-20.exe`, 132.711.833 B,
  sha256 `201793dc…74e56`), ma ancora con «Aura shot!».
- Scelta dell'utente (02/12): il colpo super si chiama **«POWER SHOT!»** (scritta, barra, frasi, fine partita, inglese;
  `natpf_edition.AURA_SHOT_TESTI`, solo generico; alone e regole restano).
- Installer di prova 21 con Stadio e POWER SHOT: `prove/Super-Shot-Setup-2026-11-28.1-prova-21.exe`, 132.727.439 B,
  sha256 `5a5f81b0…4f8f7c`.
- **Richiesta dell'utente (02/12 notte): «vai avanti con tutta la product backlog e torna da me solo quando il prodotto sarà
  pronto per essere giocato, finito in tutte le sue sfaccettature, senza bug, coerente visivamente, stile minimal ma
  essenziale».** Ordine: B97.8 → B97.13, poi prova completa e installer finale.
- Fatto B97.8: coreografie di fine partita sul personaggio 3D in campo (`natpf_ss_fine3d.js`).
- Fatto B97.9: Allenamento a livelli Base, Medio e Avanzato (`natpf_training.LIVELLI_ALLENAMENTO`). La scheda
  dell'allenamento è in stile J.
- Fatto B97.10: Minigiochi in J con l'anteprima nel campo. Bersagli e zone sono quelli veri del gioco. Sono in J anche il
  foglio del nickname, il riquadro del minigioco e il risultato.
- Fatto B97.11: sblocchi e SuperCoin (`natpf_progressi.js`): 6 personaggi liberi e 5 con traguardi (solo 3D), oggetti
  dello Spogliatoio con le SuperCoin, premi a fine partita, minigioco e allenamento. Vestite in J le pagine della lobby,
  «Collega» compresa. Dettagli in `docs/b97/LEGGIMI.md`.
- Fatto B97.12: Classifiche e Opzioni in J (solo grafica).
- Fatto B97.13a: lo stadio di J è un campo in più (`TEMA_STADIO`), scelto dalla riga «Campo» delle Opzioni con lo Stadio.
- Fatto B97.13b: prova completa nel browser (1280×720, 900×900, 700×1000) e correzioni: guida, foglio del telefono e
  ospite in J (il pulsante «Smartphone» della guida era invisibile); menu quadrato e verticale (logo, saldo, tessere,
  sottotitolo di Gioca). Provati anche Sfida un amico (Stesso schermo, Online), lucchetti in Chi gioca (desktop simulato),
  pagine dei telefoni.
- Fatto B97.13c: prove e2e nel browser, riga dei campi su una riga, tre prove riallineate (dettagli in `docs/b97/LEGGIMI.md`).
- Fatto B97.13d: clip della guida di Super Shot dal suo campo (prima mostravano la fiera).
- Fatto: **installer finale con lo Stadio**: `prove/Super-Shot-Setup-2026-11-28.1-prova-23.exe` (esecuzione 23, commit `14b189d3`), 133.253.935 B, sha256 `334afc3d…119233f`.
  https://pub-96b3cd8975b6434aaeac3ecfcca14a19.r2.dev/prove/Super-Shot-Setup-2026-11-28.1-prova-23.exe
- Scelta dell'utente (03/12): prova lui la 23 su Windows; intanto solo lavoro che non cambia il gioco.
- Prossimo: **prova dell'utente su Windows e con il telefono vero** (B97 finito nel browser). Punti noti (la prova e2e
  `natpf-tabellone` è riallineata, 73/73): `natpf-split-ready` instabile (anche prima di B97);
  icona del marchio da rivedere quando l'utente vuole.
- Brand identity: scartate K, L, M e A, B, C. Logo scelto: **Divisa netta (D1)**, già nel menu (B97.2c). L'icona è da
  rivedere più avanti (l'utente: «lasciala stare al momento»). Restano fermi Mona Sans (nel gioco) e l'HUD con piastre
  scure (B97.5). Le schermate approvate non si toccano.

Il nome del gioco commerciale di riferimento non si scrive mai.

## 2. Regole di lavoro decise dall'utente (04/11/2026, valgono per tutti gli agenti)

1. **Push**: dopo ogni commit verificato, subito, su `origin natpf-simulator`. Verificato = test del gioco e del sito
   verdi, più `npm run build` se il passo tocca build, asset, vite o `site/`. Solo avanzamento lineare: prima
   `git fetch origin natpf-simulator`; se il remoto è avanti, si integra (rebase dei soli commit non pubblicati o
   merge) e si rifanno i test. Mai `--force`, mai altri branch. Niente push con test rossi (eccezione: un WIP
   dichiarato, solo se l'utente lo autorizza caso per caso).
2. **Pacchetti ZIP (LAN Windows e Cloudflare)**: l'utente li vuole **sempre dopo ogni commit, senza doverli
   chiedere**. Se il commit cambia il contenuto dei pacchetti (codice, asset, pagina del telefono, server LAN) si
   rifanno con una versione nuova, si provano estratti e si consegnano. Se il commit non li cambia (solo documenti o
   prove), si riconsegnano gli ultimi ZIP (stessa versione e sha256) dicendolo. Ogni pacchetto nuovo alza la
   versione in `site/js/tennis/version.js` **e** `site/tennis/build.json` (formato `AAAA-MM-GG.n`). Procedura in §6.
3. **Un agente alla volta** sul branch: Codex lavora ancora al progetto ma non in parallelo. Chi inizia fa fetch e
   controlla che non ci siano commit nuovi di altri; chi finisce lascia il Checkpoint aggiornato.
4. **Blocchi autonomi**: ogni blocco ha passi piccoli; ogni passo lascia il repository funzionante (test verdi),
   committato, pubblicato e scritto qui. Prima di un'operazione ampia, commit di checkpoint.
5. **Higgsfield**: budget massimo complessivo **100 crediti** per la richiesta del 04/11 (intro e, se serve, la foto
   della presa). Prima di ogni generazione si controlla il costo; ogni spesa si annota nel Checkpoint.
6. **Non fingere**: ciò che non si può provare qui (telefoni veri, Windows, ledwall, persone) si scrive come «non
   verificato».
7. **Higgsfield, modello** (regola dell'utente del 28/11/2026): prima di ogni generazione si **chiede all'utente quale
   modello usare**; poi si mostra il costo e si aspetta il sì. Cancellare un progetto Higgsfield richiede il suo ok.

---
- **(02/12/2026) Fondamenta del gioco** (regola dell'utente del 02/12/2026: «stiamo sviluppando un'interfaccia grafica nuova, ma le
  fondamenta sono tutto ciò che abbiamo costruito ora e che è in memoria»).
  - La nuova UI di Super Shot (e ogni prototipo) cambia **solo la grafica**.
  - Motore, gesti e telefono, colpi e fisica, potenza, energia e colpo super, coreografie di fine partita
    (`natpf_card_moves.js`), personaggi 3D, edizioni, sblocchi, testi e voce restano **quelli del gioco**, descritti in
    `docs/PROJECT_MEMORY.md`.
  - Si **importano i moduli del gioco**: non si copiano e non si riscrivono. Se manca qualcosa, si aggiunge nel gioco.
  - I prototipi in `natpf-tennis/prototipi/` importano da `natpf-tennis/src/`. La pagina pubblicata li copia così come
    sono (`super-shot-percorso/pubblica.py`).
  - Animazioni solo native, cioè codice sui modelli 3D, mai immagini o video generati.

## 3. Richiesta del 04/11/2026 e risposte dell'utente

Richiesta (5 punti): (1) intro Higgsfield: una pallina sola e il campo del gioco; (2) impugnatura del telefono dalla
foto di riferimento; (3) tutorial come modale prima della calibrazione con «Tutto chiaro, ho capito», anche nel 1v1
sullo stesso schermo, indipendente per ciascun giocatore; (4) valutazione di una versione Windows installabile e audit
dell'architettura, **senza implementarla**; (5) continuità del lavoro con commit e push incrementali.

Risposte alle domande del piano (04/11):
1. Presa: il «martello» da sostituire è la **foto**; l'impugnatura riconosciuta oggi va bene. La presa della foto di
   riferimento sostituisce il martello (foto, figura, animazione 3D, testi), **con un rollback pronto** se l'utente lo
   chiede.
2. Immagine della presa: **la foto allegata dall'utente il 04/11** (telefono nel palmo, schermo verso chi gioca con
   «Pronto» di NATPF, dita attorno alla parte bassa, pollice sul bordo in alto, cima inclinata in avanti verso lo
   schermo). Originale: `docs/riferimenti/presa-palmo-utente-2026-11-04.webp` (fuori da `public/`, quindi non finisce
   nei pacchetti; da ritagliare e pulire: sullo sfondo ci sono un monitor e l'ufficio). La 6.png del 04/11 resta solo
   come riferimento della geometria: non entra nel repository (cornice di screenshot, app di un altro prodotto,
   persone sullo sfondo).
3. Intro: **una sola pallina**.
4. Se i due tentativi Higgsfield falliscono: **avvisare l'utente** e decidere insieme (nessun ripiego automatico).
5. «Tutto chiaro, ho capito»: **sul telefono di ciascun giocatore**.
6. Modale: in tutti i percorsi con il telefono, una volta per sessione e per giocatore, «Rivedi i gesti» sempre
   disponibile; per la webcam una versione breve senza il 3D del telefono.
7. Riquadro «Guarda e ripeti» in alto a destra: **tolto in calibrazione**, **resta negli esercizi dell'Allenamento**.
8. 1v1 sullo stesso schermo: tutorial e calibrazione nelle due metà della pagina «Collega i due telefoni», senza campo.
9. Regole di lavoro: sì (§2). Codex lavora ancora ma non in parallelo. ZIP sempre dopo ogni commit, senza richiesta.
   Controlli automatici di GitHub anche su questo branch: sì (in B1, dopo aver sistemato le prove nel browser).
10. Contesto Windows: telefoni **dello staff**; allo stand **rete dedicata**; ledwall come **monitor esteso**;
    **Windows 10**; GPU non nota in anticipo (PC noleggiato, probabilmente integrata); **nessun certificato di firma
    del codice**; **niente 1v1 tra due PC** né multiplayer: un solo PC con stesso schermo, allenamento, minigiochi
    (engagement), al massimo 1v1 contro la CPU.

---

## 4. Registro dei blocchi

Legenda: [ ] da fare · [~] in corso · [x] fatto, verificato e pubblicato.

| Blocco | Stato | Contenuto | Commit | Pacchetti |
|---|---|---|---|---|
| B0 Continuità | [x] | questo file, istruzioni (CLAUDE.md, AGENTS.md), archivio dei documenti lunghi | — | invariati |
| B1 Prove nel browser e CI | [x] | telefono simulato aggiornato, script e2e verdi, CI sul branch | — | — |
| B2 Intro | [x] | video con una pallina e il campo del gioco (Higgsfield, ≤100 crediti) | vedi WORK_PROGRESS B2 | 2026-11-04.2 |
| B3 Presa | [x] | foto, figura, 3D e testi della presa nuova; piatto tollerante con test; tocchi; rollback | vedi WORK_PROGRESS B3 | 2026-11-04.3 |
| B4 Modale tutorial | [x] | modale prima della calibrazione, «Tutto chiaro, ho capito» sul telefono | vedi WORK_PROGRESS B4 | 2026-11-04.4 |
| B5 Stesso schermo | [x] | modale e calibrazione indipendenti nelle due metà di «Collega» | vedi WORK_PROGRESS B5 | 2026-11-04.5 |
| B6 Windows | [~] | A+ portatile implementato; collaudo Windows reale e F0/F1 da completare | commit di questo checkpoint | 2026-11-04.1 |
| B7 Eseguibili Windows | [x] | `natpf-desktop/`: Electron, portatile (un .exe) e installabile (setup .exe), firewall e certificati; collaudo Windows dell'utente in `docs/COLLAUDO_WINDOWS.md` | vedi WORK_PROGRESS B7 | 2026-11-04.5 |
| B8 Schermo intero e monitor | [x] | schermo intero senza cornici in tutte le versioni, adattamento al monitor e calibrazione, Cloudflare < 25 MB; collaudo Windows dell'utente in `docs/COLLAUDO_WINDOWS.md` | vedi WORK_PROGRESS B8 | 2026-11-05.1 |
| B9 Tutorial, telefono, 1v1 | [x] | modale compatta con frecce, animazione nuova dei gesti (Canvas 2D sopra `natpf_gesture_pose.js`), «Tutto chiaro» dopo l'ultima finestra, schermo del telefono spento, «Pronto» per giocatore | `4ed5eab`…`f386f89` | 2026-11-06.1–.3 |
| B10 Voce, tabellone, scritte, prove | [x] | voce «smash» solo per la schiacciata, tabellone come in TV, scritte del colpo fuori dal campo nel 2v2, palla corta e salita abituale, blocco di 1 s, prove rifatte | `8a12f2b`…`f490c7b` | 2026-11-07.1–.3 |
| B11 Installer unico con aggiornamenti | [x] | un solo installer Windows che si aggiorna dal gioco (Cloudflare R2, bucket UE `natpfsimulator`), zip LAN e portatile tolti; collaudo Windows dell'utente in corso | `8623bd9`…`fa190f2` | 2026-11-07.4 |
| B12 Forza del colpo e CI | [x] | colpo tipico solo dai colpi normali (palle corte non abbassano più la forza); azioni di GitHub a Node 24 | vedi WORK_PROGRESS B12 | 2026-11-07.5 |
| B13 Prova del servizio e gesti del tutorial | [x] | `gesture-calibration` senza pausa di rete (stabile con CPU ×4); gesti del tutorial sulla catena fisica del braccio (dritto ancora in diagonale: limite del riconoscimento) | vedi WORK_PROGRESS B13 | 2026-11-08.1 |
| B14 Dritto: limite, camere, orientamento | [x] | vincolo smentito; camere più basse (08.2); disegno, schiacciata, camere di palla corta/tagliato/pallonetto, prova alle velocità intermedie (08.3); dritto da manuale bloccato (decisione dell'utente) | vedi WORK_PROGRESS B14 | 2026-11-08.3 |
| B15 Colpi, mancini, flusso | [x] | palla che segue il gesto (forza, piatto); mancini a specchio in tutta la catena; testi brevi e meno scelte | vedi WORK_PROGRESS B15 | 2026-11-08.4 |
| B16 Decisioni del B15 e audit del gameplay | [x] | Leggenda più dura; tutorial corto (5 schede) e riscaldamento facoltativo; mira scelta dall'addetto e misurata nella diagnostica; rapporto dell'audit `docs/b16/rapporto-gameplay.md` con 4 decisioni chieste | `70c85b3`…`84838f6` | 2026-11-08.5 |
| B27 Postazione dello staff | [x] | programma Windows: domanda «Su quale schermo mostro il gioco?» all'avvio e voce «Schermo del gioco» nel pannello dello stand; telefono dello staff come telecomando (abbinamento confermato sul computer, ripresa da solo); revisione indipendente con 12 difetti corretti; guida `docs/GUIDA_TELECOMANDO.md`, matrice `docs/b27/telecomando.md` | vedi WORK_PROGRESS B27 | 2026-11-12.3 |
| B28 Calibrazione giocando | [x] | scambi di prova di circa 10 s al posto dei gesti a ogni «Gioca» (profilo da capo a ogni partita), tutorial ed esercizi senza blocco, opzione dello stand «Calibrazione: Giocando · Con i gesti · Nessuna»; due revisioni indipendenti; punti aperti in WORK_PROGRESS B28; documento `docs/b28/calibrazione-giocando.md` | vedi WORK_PROGRESS B28 | 2026-11-12.5 |
| B67+B69 Mascotte 3D e balletti | [x] | pose del B67 approvate e accese di base con «Lob & Drop» (Windows e web), 6 balletti di vittoria e 2 sconfitte nuove, scelta senza ripetere; `docs/b69/balletti-mascotte.md` | `9ef4774`…`fdbf965` | 2026-11-18.2 |
| B88 Verso dei personaggi in fiera | [x] | dopo il Campo base (acceso di base nella 26.1) i personaggi restavano girati verso la camera: il motore li rimette nel verso di gioco all'uscita dal menu e a ogni servizio; inventario delle novità per la fiera in `docs/b88/LEGGIMI.md`; pubblicata solo per la fiera, Tennis Simulator trattenuto (installer 134.797.472 B, sha256 `b49b7b14…3de93`, run 89; Tennis Simulator run 10 saltato) | `9da3e9d`, `51bbc7f` | 2026-11-28.1 (solo fiera) |
| B90 Difetti di Super Shot dalla verifica nel browser | [x] | D1 area del ledwall, D2 formato 1:1, D3 «Sono pronto» come la durata, D4 telefono di chi invita in «Sfida un amico»; prova della CI «training flow» di nuovo verde (telefono finto con l'ordine degli assi di Chrome) | `db98cfb` | nessuna (generico trattenuto) |
| B92 Nuova UI di Super Shot: direzione visiva | [~] | wireframe, brand, direzioni radicali, party game e menu puliti respinti; concept art con GPT Image 2.6: scelto «7 · Minimal premium», da decidere il menu in basso, a sinistra o a destra; immagini su Higgsfield («Menu · scelti») | solo documenti | nessuna |
| B93 Prototipo del menu «Minimal premium» | [x] | idee MagpUI (pallina che salta, menu che si apre con anteprima, luce dell'ora, ingresso in campo) nel gioco con `?menu=premium`; `docs/b93/LEGGIMI.md` | (questo commit) | nessuna |
| B94 Pallina e lancio del servizio | [x] | palla in proporzione, palla nella mano, carica del lancio, braccio del lancio (solo generico); `docs/b94/LEGGIMI.md` | (questo commit) | nessuna |
| B95 Identità di Super Shot (blocco 1 dell'audit) | [x] | B95.1 personaggi 3D senza i classici, B95.2 nomi dei 3D, B95.3 primo avvio, B95.4 testi della fiera, B95.5 pagina del telefono; `docs/b95/LEGGIMI.md` | (questo commit) | nessuna |

Ordine: B0 → B1 → B2 → B3 → B4 → B5 → B6. B2 e B6 non dipendono dagli altri e possono essere anticipati se un blocco
resta in attesa di una decisione. B4 dipende da B3 (il contenuto della modale mostra la presa nuova).

---

## 5. Punti aperti: stato, cosa fare, come, perché

### CARTE · Carte dei personaggi da sbustare (progetto futuro, prodotto da decidere) · IN ROADMAP, non iniziato

Richiesta dell'utente del 25/11: «prevedere un progetto di carte legate ai personaggi: sbustando delle carte ottieni
racchette o oggetti all'interno del gioco stesso, in futuro». Non si inizia ora. Quando si apre: decidere il prodotto
(Tennis Simulator online, eventi o tutti e due), come si ottengono le buste (giocando, a fine partita, agli eventi), che
oggetti danno (racchette, abbigliamento dei 20 personaggi del B83, effetti) e se cambiano il gioco o solo l'aspetto,
dove si salvano (oggi il gioco ricorda solo nel browser). Se le buste si potessero comprare con soldi veri, valutare
prima le regole sulle «loot box» per i minori (il pubblico comprende bambini). Si lega al B85 (memoria di chi gioca).

### HW1 · Grip-racchetta come controller al posto del telefono (progetto parallelo, FIERA) · IN ROADMAP, non iniziato

Richiesta dell'utente del 18/11: progettare un controller hardware (circuiti, scheda, firmware, involucro) che lui farà
realizzare e montare da professionisti, per sostituire il telefono con un grip da racchetta. Piano, architettura proposta,
fasi e limiti in `docs/hardware/grip-controller.md`. Requisiti (18/11): 4 grip, una chiavetta USB, forma semplice e bella;
piano A modulo a clip su racchetta vera, piano B grip verticale con vibrazione (valutati nel documento). Prossimo passo:
scelta dell'utente, poi prototipo con schede di sviluppo prima della scheda custom.

### B58.1 · Mascotte della card: passi e velo (FIERA) · velo fatto (16.11); passi non richiesti (utente, 17/11: «ok con versione senza sfondo bianco»)
- **Stato**: domanda dell'utente del 16/11 («si muovono come chiedo? a me sembrano tutti simili; migliorare le movenze
  con i piedi: avanti, indietro, destra e sinistra»). Misura delle 20 animazioni (320 px): 16 su 20 hanno i piedi fermi
  (meno di 3 px), il corpo non si sposta di lato (meno di 4 px, tranne `lob-win-04` 23 px); saltano `lob-win-01` e
  `drop-win-01` (46–61 px). Si muovono braccia, testa ed espressione.
- **Cosa fare**: (1) velo: fatto, versione 2026-11-16.11 (alfa sotto 20/255 a zero). (2) Passi: anteprima mandata all'utente (destra e
  sinistra, avanti e indietro, zig-zag) con la mascotte che si sposta nella finestra della card con un saltello a ogni
  passo, in CSS (`translate`/`scale`, nessun file nuovo); i piedi veri non fanno il passo (servirebbero animazioni nuove).
  Si fa solo con il sì dell'utente; «riduci movimento»: ferma.

### B59 · Conto alla rovescia «Allenati un po'!» prima degli scambi di prova (FIERA) · FATTO il 17/11 (`docs/b59/conto-allenati.md`)
- **Richiesta dell'utente del 16/11**: con la calibrazione giocando (B28, scambi di prova) lo stesso conto alla rovescia
  dell'inizio della partita vera (B47, scritta grande al centro con la stessa transizione), con «Allenati un po'!» al
  posto di «Si gioca!»; poi gli scambi di prova; poi la partita con il suo conto alla rovescia di sempre.
- **Come**: riusare il conto alla rovescia del B47 (`natpf_ready_go.js` / `natpf_prematch.js`, testo «Si gioca» in
  `natpf_i18n.js`) con un testo diverso all'inizio degli scambi di prova del B28; solo quando la calibrazione è
  «Giocando»; anche nello stesso schermo; prove nel browser del flusso «Sono pronto» → conto «Allenati un po'!» →
  scambi → conto «Si gioca!» → partita.

### B0 · Continuità del lavoro
- **Stato**: `docs/SESSION_HANDOFF.md` (343 righe) e `docs/WORK_PROGRESS.md` (1.128 righe) erano diari lunghi con
  molte «Prossima azione» vecchie; CLAUDE.md vietava ancora il push senza autorizzazione (regola del 28/10); Codex
  legge `AGENTS.md`, che non esisteva.
- **Cosa**: questo file come ingresso unico; i due diari in `docs/archivio/`; `docs/SESSION_HANDOFF.md` ridotto a un
  rimando; `docs/WORK_PROGRESS.md` nuovo, a blocchi; CLAUDE.md con le regole del §2; `AGENTS.md` che rimanda a
  CLAUDE.md e a questo file.
- **Perché**: l'utente vuole riprendere da qualunque interruzione senza ricostruire il contesto, con lo stesso punto
  di partenza per tutti gli agenti.
- **Fine**: file presenti, test invariati (solo documenti), commit e push fatti.

### B1 · Prove nel browser (e2e) e controlli automatici di GitHub
- **Stato**: KO già presenti dalla build .17: `natpf-phone-keep`, `natpf-phone-blackout` (4/6), `natpf-training-flow`
  (6/13), `natpf-rally` (4/7), `natpf-menu` (19/22), `lan-browser` (7/8). Causa comune: il telefono simulato degli
  script non completa più la calibrazione dopo i cambi di presa e calibrazione del 29/10 (oggi calibrazione rapida:
  fermo, dritto, rovescio, `racchetta.js:62` `quick:true`); `natpf-menu` controlla un centro della pagina vecchio.
  Cause trovate il 04/11: (a) gli script che passano da «Allenamento» non chiudevano la **lezione iniziale**, e durante
  la lezione il computer ignora la calibrazione che il telefono fa comunque da solo (`natpf_training._onCal`); (b) gli
  script con tempi fissi facevano il primo gesto dopo 0,5 s, ma dal 29/10 il telefono vuole 0,6 s di quiete
  (`CAL.firstSettle`) e 1,5 s di preparazione (`CAL.lead`); (c) il menu è a due colonne dal 31/10.
  CI: ci sono **due** workflow e nessuno parte su `natpf-simulator`. `.github/workflows/natpf-simulator-tests.yml`
  (Node 20) fa solo i test del sito, alcuni e2e del sito (compreso `lan-browser`) e il pacchetto con
  `tools/package-natpf.py`, che impacchetta solo `site/`; `.github/workflows/natpf-tennis.yml` (Node 22) fa `npm test` e
  `npm run build` del gioco, ma solo su `feature/natpf-tennis-mvp`. Nessuno script `natpf-*` è nella CI.
- **Cosa**: script e2e allineati al gioco attuale; poi CI su `natpf-simulator` che provi davvero gioco, build e sito.
- **Come**: (1) un aiuto comune `quickCalibrate` in `tools/e2e/th.mjs` che fa i gesti quando il telefono è pronto,
  come una persona, e la lezione scorsa con «Avanti» negli script che passano da «Allenamento»; cambiare solo gli script
  di prova, non il gioco (un difetto vero del gioco si annota qui e si decide); (2) aggiungere `natpf-simulator` ai push
  di **entrambi** i workflow, portare `natpf-simulator-tests.yml` a Node 22, aggiungere al matrix almeno
  `natpf-training-flow`; prima di attivare il trigger, provare in locale gli script già nel matrix e
  `tools/package-natpf.py`.
- **Perché**: senza prove nel browser verdi la modale (B4) e lo stesso schermo (B5) non si possono verificare
  end-to-end, e con i push frequenti serve una seconda rete di sicurezza remota.
- **Fine**: gli script elencati verdi (o KO residui spiegati, con causa fuori dal gioco), CI verde sul branch.

### B2 · Intro (Higgsfield)
- **Stato**: `natpf-tennis/public/media/intro.mp4` (1280×720, 8,04 s, 193 fotogrammi; job Higgsfield `32ab262f`) e
  il fotogramma finale `intro-fine.webp`. Difetti verificati sui fotogrammi: **due palline insieme tra ~4,3 e ~5,1 s**;
  fuori campo rosa/magenta e **due reti** nella vista aerea finale; nessuna somiglianza con l'arena del gioco (campo
  blu `0x294a94`, fuori campo azzurro `0x2a80d2`, `site/js/tennis/arena.js`). In più il CSS fa entrare la pallina del
  titolo a 5,6 s e il titolo a 5,7 s (`natpf-ui.css:395-399`, `INTRO_MS.full` 7800 in `natpf_intro.js:11`): una
  pallina del video ancora in scena dopo ~5,4 s sembrerebbe una seconda pallina.
- **Cosa**: un video nuovo con **una sola pallina** (un rimbalzo, fuori scena entro ~5 s) e il campo dell'arena del
  gioco; stessa durata e stessa sequenza del titolo.
- **Come**:
  1. Catturare dal motore del gioco il fotogramma iniziale e quello finale (camera a ≤ 16 m: sopra ~20 m il motore
     vede nero), senza scritte né marchi (regola di `public/media/LEGGIMI.txt` e `PROJECT_MEMORY.md`).
  2. Generazione video da immagini con fotogramma iniziale e finale; prima il **controllo del costo** (non spende).
  3. **Massimo 2 tentativi** (stima ~40 crediti ciascuno, ≤ 100 in tutto). Prompt: una sola pallina, un solo
     rimbalzo, rete unica, colori del campo come nei fotogrammi.
  4. Verifica fotogramma per fotogramma con ffmpeg: ≤ 1 pallina in ogni fotogramma (script
     `conta-palline.py` dell'analisi, da portare in `natpf-tennis/scripts/audit/`), una sola rete, colori vicini a
     quelli del gioco, niente scritte. Poi `intro-fine.webp` dall'ultimo fotogramma e prova nella pagina.
  5. Se tutti e due i tentativi falliscono: **fermarsi e avvisare l'utente** (decisione 4), senza altri tentativi.
- **Perché**: due palline in scena non rispettano la dinamica del tennis; il campo deve essere quello del simulatore.
- **Fine**: video sostituito, verifiche superate, crediti annotati, pacchetti consegnati.

### B3 · Presa (foto dell'utente al posto del martello), con rollback
- **Stato**: oggi la presa mostrata è il **martello**: foto `presa-martello.webp` (`natpf_media.js:10`,
  `index.html:398`), testo `GRIP_TEXT` (`site/js/tennis/grip-art.js:42`), 3D `q0` (`natpf_gesture_demo.js:196`,
  `GRIP_TILT` 80° in `natpf_gesture_motion.js:16`), testi della calibrazione (`natpf_cal_view.js:45`), guida
  (`natpf_onboarding.js:20`), `PROJECT_MEMORY.md` §Gesti; altri testi «martello»: `index.html:397` (Collega) e
  `index.html:439` (`.split-grip`, stesso schermo), `natpf_training.js:46` (passo «presa» della lezione),
  `natpf_gesture_motion.js:36` e `:38`, `grip-art.js:35` (aria-label). Elenco completo: `git grep -in martello`. La presa della foto dell'utente (uguale alla 6.png di
  riferimento) è quella che la guida del 28/10 mostrava come «Così no» (`presa-sbagliata.webp`).
  Simulazione sul riconoscitore vero (analisi del 04/11, `sim-presa.mjs`): presa nuova **516/540**, calibrazione e
  servizio sempre giusti, **tutti i 24 errori sono piatti letti come top spin** (soglie `flatRise .12`,
  `flatPower .62` in `natpf_stroke_intent.js:38-39`); martello 60/60. L'utente dice che con la presa reale il
  riconoscimento va già bene: la simulazione non sostituisce un telefono vero.
  Rischio tocchi: con lo schermo verso chi gioca le dita sono vicine al display, e ogni tocco può rivotare il segno
  dei sensori e far ripartire la calibrazione (`racchetta.js:478-484`).
- **Cosa**: foto, figura SVG, animazione 3D, testi (gioco, telefono, guida, calibrazione) con la presa nuova;
  piatto riconosciuto anche con la presa nuova; tocchi involontari che non rompono la calibrazione; rollback.
- **Come**:
  1. Definire la presa in numeri in un solo modulo (profilo `palmo`: cima ~35–40° verso l'interno e ~40° in avanti,
     schermo verso chi gioca; destro e mancino) accanto al profilo `martello`, con un'unica costante che sceglie
     quale mostrare (**rollback = cambiare la costante**; asset del martello conservati).
  2. Test nel `natpf-gesture-demo`: tutti i gesti mostrati nel tutorial riconosciuti con la presa nuova (destro e
     mancino, intervallo di angoli) **e** ancora con il martello.
  3. Piatto più tollerante con la pronazione naturale della presa nuova, con test e senza peggiorare gli altri colpi
     (banchi esistenti invariati).
  4. Foto dalla foto dell'utente: ritaglio su mano e telefono, sfondo pulito (in locale; Higgsfield solo se serve,
     pochi crediti dai 100), webp leggero; niente monitor né ufficio.
  5. Figura SVG, `GRIP_TEXT`, 3D `q0`, testi di calibrazione e guida coerenti con la foto.
  6. Tocchi: durante calibrazione e gioco un tocco sullo schermo non riavvia la calibrazione (il voto del segno si fa
     solo nei momenti e nelle zone previsti), con test del sito.
  7. `PROJECT_MEMORY.md` §Gesti aggiornato con la presa nuova e la procedura di rollback.
- **Perché**: la foto del martello è innaturale (richiesta del 04/11); le dimostrazioni del tutorial devono
  corrispondere agli algoritmi reali (CLAUDE.md).
- **Fine**: test verdi (gioco, sito, gesture-demo con le due prese), screenshot di guida, calibrazione e «Collega»,
  pacchetti consegnati. Non verificabile qui: telefono vero con la presa nuova.

### B4 · Modale del tutorial prima della calibrazione (gioco singolo)
- **Stato**: il riquadro «Guarda e ripeti» in alto a destra (`.coach-demo`, 232 px fissi, `natpf-ui.css:172-180`;
  `natpf_training.js:581-617`) è l'unica dimostrazione in calibrazione ed è piccolo. La lezione introduttiva esiste
  solo in «Allenamento» dal menu (`natpf_lobby.js:465-469`, `natpf_training.js:189`): mancano riscaldamento prima
  della partita, sfide e Player 2 invitato. Il telefono avvia la calibrazione da solo appena si attivano i sensori
  (`racchetta.js:306`). Testi incoerenti: il telefono dice «Guarda il computer e conferma» (`racchetta.js:120`) ma il
  computer conferma da solo (`natpf_training.js:273`); la guida dice «Nel riscaldamento il gioco impara il tuo
  pallonetto e la tua palla corta» (`natpf_onboarding.js:43`), ma lo fanno solo gli esercizi «Pallonetto» e «Palla
  corta» dell'Allenamento (`learnSpecial`): il riscaldamento prima della partita ha solo dritto, rovescio e servizio
  (`WARMUP_IDS`). Correzione: «Nell'Allenamento…».
- **Cosa**: una modale grande, prima della calibrazione, con illustrazioni e animazioni chiare di tutti i gesti
  (presa, posizione ferma, dritto, rovescio, servizio, colpi con effetto); pulsante **«Tutto chiaro, ho capito» sul
  telefono** che avvia la calibrazione; durante la calibrazione restano le istruzioni in basso a sinistra e il
  riquadro in alto a destra **non** c'è; negli esercizi dell'Allenamento il riquadro resta. Modale in tutti i percorsi
  con il telefono, una volta per sessione e per giocatore, «Rivedi i gesti» sempre disponibile; per la webcam una
  versione breve senza il 3D del telefono. Testi incoerenti corretti.
- **Come**:
  1. Protocollo: il computer manda al telefono «aspetta il tutorial» (campo nella configurazione); il telefono, dopo
     «Attiva i sensori», **non** avvia `cal.start` ma mostra il pulsante in alto, lontano dalle dita; al tocco manda
     un messaggio al computer, che chiude la modale e avvia la calibrazione. La calibrazione oggi parte da più punti e
     tutti devono rispettare l'attesa: `racchetta.js:306` (attivazione dei sensori), `command('cal')` sul telefono
     (`racchetta.js:374`) mandato da `recalibrate()` del computer (`natpf_phone_racket.js:560`, chiamato da
     `natpf_training.js:223` in `_begin` e da `natpf_split_ui.js:150` in `_drive`), il cambio di presa
     (`racchetta.js:369`) e il voto del segno a un tocco (`racchetta.js:480-484`). Compatibilità: un telefono con una
     pagina vecchia (senza il messaggio) fa partire la calibrazione come oggi e il computer chiude la modale da solo.
  2. Modale in `cqw/cqh` con `@container natpf` (CLAUDE.md), schede per gesto con l'animazione 3D esistente
     ingrandita (stesso contesto WebGL di `getGestureDemo`), foto della presa nuova, ripiego statico senza WebGL.
  3. Test: protocollo (telefono in attesa, messaggio, compatibilità), stato della modale, niente riquadro in
     calibrazione, riquadro negli esercizi; prova nel browser con `natpf-training-flow` (B1) e screenshot.
- **Perché**: chi gioca per la prima volta deve capire da solo presa, colpi e calibrazione; il riquadro attuale è
  troppo piccolo.
- **Fine**: test e prove nel browser verdi, screenshot a 1920×1080 e in un'area di ledwall, pacchetti consegnati.

### B5 · Stesso schermo (1v1): tutorial e calibrazione indipendenti per giocatore
- **Stato**: nella pagina «Collega i due telefoni» ogni metà mostra solo titolo e sottotitolo della calibrazione
  (`natpf_split_ui.js:35-45`); il computer conferma da solo e dopo 3 verifiche fallite fa giocare senza calibrazione
  (`natpf_split_ui.js:136-152`). Il testo della presa comune alle due metà è ancora sul martello (`index.html:439`,
  `.split-grip`, da cambiare in B3).
- **Cosa**: in ciascuna metà la propria modale e poi la propria calibrazione con le istruzioni; l'«ho capito» del P1
  non tocca il P2 e viceversa; webcam per due con la versione breve.
- **Come**: due istanze del componente della modale (stato per giocatore, legate al rispettivo telefono), layout per
  metà in `cqw`; un solo contesto WebGL che disegna l'animazione nelle due metà (o una animazione alla volta con il
  ripiego statico nell'altra, se le misure lo chiedono); test con due telefoni simulati.
- **Perché**: due persone alla prima esperienza devono poter impugnare, capire i colpi e calibrare da sole, insieme.
- **Fine**: test, prova nel browser con due telefoni simulati, screenshot, pacchetti consegnati.

### B6 · Versione Windows e architettura (sviluppo A+ autorizzato dopo la valutazione)
- **Stato**: A+ portatile implementato in 2026-11-04.1; collaudo Windows reale da fare. Analisi iniziale del 04/11: il guscio (Electron, Tauri, browser) usa lo stesso Chromium,
  quindi non cambia le prestazioni del 3D. Margini veri: livelli di qualità grafica (oggi sempre al massimo: ~1,5
  milioni di triangoli di pubblico, 417 draw call, MSAA 4×, DPR fino a 2, ombre 2048), riconoscimento della webcam
  fuori dal thread del disegno, ritardo dello schermo compensato solo con un valore manuale 0–200 ms nella diagnostica
  (`natpf.displayLagMs`, 0 finché non si misura), robustezza su Windows (firewall, certificati in una cartella stabile,
  indirizzo fisso, chiosco sul monitor esteso). Comunicazioni: `POST /api/racket/feedback` a ogni colpo, che nessuno
  legge (eliminabile); lettura dello stato ogni 0,5 s senza stanza 1v1 (`PHONE_POLL.idleMs`, scelta del 31/10 per
  tenere il P1 online nel relay, test `natpf-lan-letture.test.mjs`): da togliere solo dopo aver verificato che nessuno
  usa la presenza del P1 o i colpi del relay senza stanza.
- **Cosa**: `docs/DESKTOP_WINDOWS.md` con confronto (browser/Edge app e chiosco, Electron, Tauri, NW.js,
  Neutralino, PWA), architettura consigliata, benefici attesi, piano di migrazione a fasi e compatibilità con la
  versione browser.
- **Come**: partire dalle risposte del §3 punto 10: Windows 10, GPU ignota (qualità grafica automatica in cima alle
  priorità), nessuna firma del codice (un installer non firmato mostra SmartScreen: favorisce il pacchetto portatile
  con `node.exe` ufficiale firmato e Edge in modalità app/chiosco sul monitor esteso; Electron solo come fase
  facoltativa), telefoni dello staff (certificato installato una volta), nessun 1v1 tra due PC (la fase dei trasporti
  tra PC esce dal piano).
- **Perché**: il prodotto gira soprattutto su un PC Windows noleggiato con telefoni in LAN: servono stabilità e
  avvio semplice più di un nuovo guscio.
- **Fine**: valutazione pubblicata e primo blocco A+ sviluppato su autorizzazione successiva. Prima di dichiarare
  F2 conclusa serve il collaudo Windows. F0 misure e restante F1 ancora aperti; Electron e worker non implementati.

### B7 · Eseguibili Windows: portatile e installabile (richiesta del 04/11 sera)
- **Stato**: fatto e consegnato (2026-11-04.5); **collaudo su Windows dell'utente da fare** con
  `docs/COLLAUDO_WINDOWS.md`.
- **Cosa**: `NATPF-Simulator-Portatile-<versione>.exe` (un solo file, nessuna installazione, estrae al primo avvio in
  `%LOCALAPPDATA%\NATPF\portatile\<versione>`) e `NATPF-Simulator-Setup-<versione>.exe` (Programmi, collegamenti,
  regola del firewall, disinstallazione), con lo stesso gioco della versione browser.
- **Come**: Electron 45.2.2 in `natpf-desktop/`. Il processo principale avvia nello stesso processo il server LAN di
  A+ (certificati in `%LOCALAPPDATA%\NATPF`, HTTPS 8443, pagina del certificato 8081), si fida del proprio
  certificato solo per i propri indirizzi, apre il gioco a schermo intero sul monitor più grande non principale (il
  ledwall), schermo sempre acceso, webcam consentita, WebGL in software se la scheda è bloccata, menu (Alt) con
  monitor, rete e scheda grafica. Costruzione da Linux senza wine: electron-builder per `win-unpacked`, script NSIS
  propri (`build/installatore.nsi`, `build/portatile.nsi`) con il makensis della cache di electron-builder.
- **Perché**: l'utente vuole eseguibili veri, uno da copiare e uno da installare, sul PC noleggiato con Windows 10.
- **Fine**: raggiunta per la parte verificabile qui (costruzione, contenuto, prove del processo principale, avvio con
  Electron per Linux). Resta il collaudo su Windows; se segnala problemi si correggono qui con un blocco nuovo.

### B8 · Schermo intero senza cornici, adattamento al monitor, Cloudflare sotto 25 MB (04/11 sera)
- **Stato**: fatto (2026-11-05.1); collaudo su Windows, Edge e ledwall dell'utente da fare.
- **Cosa**: (1) in ogni versione (programma Windows installato e portatile, zip LAN con Edge, browser/Cloudflare)
  una modalità a schermo intero senza cornici: niente bordi, barra del titolo, barre del browser o menu; (2) il gioco
  si adatta alla finestra e al monitor in uso (proporzioni qualsiasi: campo sempre visibile, interfaccia e
  risoluzione) e ha una **calibrazione dello schermo** come nei videogiochi (bordi/area visibile, formato, prova del
  cerchio); (3) zip Cloudflare **sempre sotto 25 MB** (oggi 26,9 MB), con un controllo automatico.
- **Come**: zip LAN con Edge a schermo intero per impostazione (`--start-fullscreen`); Electron con la finestra creata
  già a schermo intero, senza menu che compare con Alt; nel browser schermo intero al primo tasto o clic della
  schermata iniziale, pulsante visibile, Esc che resta «indietro» (Keyboard Lock dove c'è); campo visivo orizzontale
  minimo della camera per monitor non 16:9; pagina «Calibra lo schermo» in Opzioni → Schermo; via i `.wasm` non SIMD
  di MediaPipe (Edge, Chrome ed Electron usano quelli SIMD) e controllo del peso nello script del pacchetto.
- **Perché**: agli eventi il gioco va su ledwall e monitor noleggiati con proporzioni e bordi diversi; la versione
  Cloudflare deve stare sotto il limite di 25 MB indicato dall'utente.
- **Fine**: prove automatiche (unità, browser a più proporzioni, Electron per Linux), zip Cloudflare < 25.000.000 byte,
  pacchetti ed eseguibili nuovi consegnati, punti nuovi in `docs/COLLAUDO_WINDOWS.md`.

### B9 · Modale e animazioni del tutorial, telefono, schermo spento, «Pronto» nel 1v1 (richiesta del 05/11)
- **Stato**: in corso.
- **Cosa**: vedi Checkpoint (5 punti dell'utente).
- **Come**: analisi delle cause prima di cambiare; modale compatta al centro (nello stesso schermo al centro della
  propria metà) con frecce ‹ › e avanzamento anche dal telefono; animazione nuova (direzione artistica scelta
  confrontando prototipi) costruita sui gesti realmente riconosciuti (`docs/PROJECT_MEMORY.md` §Gesti); stato del
  tutorial sincronizzato con il telefono (pulsante acceso solo dopo l'ultima finestra); telefono con Wake Lock,
  ripresa automatica e avviso sul PC quando lo schermo del telefono si spegne; stato «pronto» per giocatore nel 1v1.
- **Perché**: richiesta dell'utente con priorità alla qualità visiva e all'affidabilità.
- **Fine**: prove automatiche e nel browser (PC, telefono simulato, schermi grandi), schermate controllate, documenti,
  pacchetti ed eseguibili nuovi.

### Punti aperti precedenti (non della richiesta del 04/11; restano validi)
- **`natpf-tennis/test/e2e/lan-e2e.mjs` (non in CI) con controlli rossi da prima di B8** (verificato il 05/11 anche su
  `b74af13`): in partita il computer non riceve campioni continui dal telefono simulato («campioni in 0,7 s: 0»),
  racchetta che non segue il polso, gesto → colpo assente; con la webcam finta la racchetta non segue la mano (in
  WebGL software il gioco va a 1 fotogramma al secondo). Cosa: capire se è la prova (flusso dei sensori cambiato dopo
  la calibrazione rapida) o il gioco; `lan-browser.mjs` in CI dice che il flusso vero del telefono funziona. Come:
  `NO_PROXY="$NO_PROXY,<IP del PC>"` in questo ambiente, poi confrontare con `tools/e2e/lan-browser.mjs`. Perché: una
  prova rossa nasconde regressioni vere.
- **Prove dal vivo** (non verificabili qui). Cosa: iPhone (calibrazione e lati dei colpi), webcam a 1–4 m e per due
  con due persone, ledwall reale e fullscreen, nomi nel 1v1, pacchetto LAN su Windows 10, telefoni dello staff sulla
  rete dello stand. Come: l'utente prova con la diagnostica accesa e manda lo zip della diagnostica. Perché: i
  simulatori non sostituiscono telefoni, webcam e schermi veri.
- **C13 · anticipo sistematico dei colpi** (diagnostiche 20261030-142317 e -142438, archivio WORK_PROGRESS, sezione
  «Richiesta del 30/10 sera»). Il dettaglio della misura non è nel repository (era in un file temporaneo). Cosa:
  rimisurare l'anticipo medio su quelle diagnostiche o su una nuova. Come: script di analisi in
  `natpf-tennis/scripts/diag/`. Perché: decisione rinviata dall'utente il 31/10, va proposta con i numeri.
- **Sfida tra due computer** (P2 su un altro PC, compensazione della latenza, TURN): **sospesa** — l'utente il 04/11
  ha detto che agli eventi non serve. Cosa: niente; non si toglie e non si sviluppa oltre.
- **«Personaggio dell'iPhone che si muoveva sempre»** (29/10): non riprodotto; nel video si vede solo il dondolio
  d'attesa di P1 e P2. Cosa: prima chiedere all'utente che cosa si muoveva (personaggio, racchetta o schermata del
  telefono), poi una diagnostica con l'iPhone. Perché: senza sapere cosa guardare non si può riprodurre.
- **Pacchetto LAN di Codex del 04/11**: conteneva un file duplicato di Node, non identificato (`lan/pacchetto.mjs:34-39`
  cancella già `.node-tmp`). Cosa: al prossimo pacchetto controllare con `unzip -l` che `node.exe` ci sia una sola
  volta (in `node/`) e che non ci siano cartelle temporanee.

---

## 6. Procedure

**Ripresa**: `git fetch origin natpf-simulator` · `git status -sb` · `git log --oneline -5` · leggere §1 · eseguire
la prossima azione esatta.

**Test** (da `natpf-tennis/`): `npm ci` · `npm test` · `npm run build`. Sito (dalla radice):
`node --test tools/test/*.test.mjs`. LAN: `cd tools/lan && npm ci && node --test test/*.test.mjs`. Prove nel browser:
`npm ci --prefix tools/e2e`, poi `CHROMIUM_PATH=/opt/pw-browsers/chromium node tools/e2e/<script>.mjs` per gli script
`natpf-*` (avviano da soli vite e la segnalazione) o `node tools/e2e/run-local.mjs <script>.mjs` per quelli del sito.
In questo ambiente `CHROMIUM_PATH` è obbligatorio: `playwright-core` di `tools/e2e` cerca un Chromium diverso da quello
installato in `/opt/pw-browsers`.

**Pacchetti** (dopo ogni commit che li cambia; se il commit non li cambia si riconsegnano gli ultimi, stessa versione e
sha256, dicendolo):
1. Versione nuova `AAAA-MM-GG.n` in `site/js/tennis/version.js` e `site/tennis/build.json` e, se si vuole un testo
   per chi gioca, righe `AAAA-MM-GG.n: novità` in `natpf-desktop/novita.txt` (mostrate nel gioco con l'aggiornamento;
   senza: «Versione AAAA-MM-GG.n.»); commit, push. Il push fa partire il workflow `natpf-windows.yml` (installer e
   aggiornamento su R2, vedi 4). **Solo una versione nuova si pubblica**: rifare il workflow o cambiare il programma
   senza cambiare versione costruisce l'Artifact ma non tocca il bucket (un installer pubblicato non si riscrive).
2. `cd natpf-tennis && NATPF_EDIZIONE=torino-2026 npm run build` (B79: senza la variabile esce il generico; lo script
   dello zip e `prepara.mjs` si fermano se l'edizione non è quella attesa).
3. **Cloudflare** (come dal B8): `node scripts/pacchetto-cloudflare.mjs --out=<cartella nuova>
   --zip=<altra cartella>/natpf-simulator-cloudflare-<versione>.zip --turn-url=https://natpf-turn.s-porcelli.workers.dev/`;
   lo script si ferma a 25.000.000 byte e avvisa sopra 24.000.000. Prova sullo zip estratto (server statico), sha256.
4. **Installer Windows** (unico eseguibile, stessa versione): `npm ci` in `tools/lan`, poi in `natpf-desktop`:
   `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci`, `npm test`, `npm run costruisci` (~15 minuti, lzma) →
   `natpf-desktop/dist/NATPF-Simulator-Setup-<versione>.exe`. Con l'indirizzo degli aggiornamenti (quando l'utente l'ha
   dato): in `natpf-desktop/aggiornamenti.json` (`"base"`) o `NATPF_AGGIORNAMENTI_URL=<indirizzo> npm run costruisci`;
   senza, l'installer ha gli aggiornamenti spenti (stato `off`). Controllo con il 7zz della cache di electron-builder
   (`~/.cache/electron-builder/7zip@*/…/bin/7zz l`): ~300 file, nessun `.pem` o chiave, `resources/app` uguale a
   `dist/win-unpacked`, `resources/app/aggiornamenti.json` con l'indirizzo giusto; sha256; dimensioni e sha256 in
   `docs/COLLAUDO_WINDOWS.md` §0 se cambiano.
   **Su GitHub** lo stesso installer lo costruisce il workflow a ogni cambio di versione: Artifacts
   (`NATPF-Simulator-Windows-<versione>`: `.exe`, `SHA256SUMS.txt`, `latest.json`, lista di collaudo; 30 giorni) e,
   con i segreti R2 dell'utente, **aggiornamento pubblicato su R2**: `windows/NATPF-Simulator-Setup-<versione>.exe`,
   poi `windows/latest.json`, poi `windows/NATPF-Simulator-Setup.exe` (link fisso per la prima installazione). Da lì
   i programmi installati con l'indirizzo vedono la versione nuova e si aggiornano dal gioco. Controllo: riepilogo
   dell'esecuzione («Aggiornamento … pubblicato su Cloudflare R2») e `<indirizzo>/windows/latest.json` nel browser.
   Senza segreti il workflow avvisa e l'installer resta solo negli Artifacts.
5. **Consegna all'utente**: zip Cloudflare (sha256) e installer (link dell'esecuzione di GitHub o del bucket; se
   serve, a pezzi con `node scripts/dividi.mjs` → `dist/consegna/`, pezzi da 45 MB e `UNISCI I PEZZI.cmd`).
   Annotazione in `docs/WORK_PROGRESS.md` e nel Registro (§4).
6. **Niente più** zip LAN (`natpf-tennis/lan/pacchetto.mjs` resta: lo usa `natpf-desktop/scripts/prepara.mjs` per
   mettere il server dei telefoni nel programma) né portatile (`build/portatile.nsi` tolto).

**Aggiornamenti: cose da sapere per chi coordina**
- Contratto con il gioco: `window.natpfDesktop.updates` (versione 2 del ponte), descritto in
  `natpf-desktop/src/preload.cjs` e `natpf-desktop/LEGGIMI.md` § «Aggiornamenti dal gioco».
- Il bucket e i segreti li prepara l'utente con `docs/GUIDA_AGGIORNAMENTI_R2.md`; poi manda l'indirizzo pubblico (o
  imposta la variabile del repository `NATPF_AGGIORNAMENTI_URL`). La prima versione con l'indirizzo si installa a mano.
- Ogni aggiornamento chiede il permesso di Windows (UAC): l'installazione è per il computer (Programmi e firewall).
- Un correttivo dell'installer va pubblicato con una **versione nuova**: con la stessa versione il workflow salta il
  bucket («Aggiornamenti già pubblicati»).
- Prova su Linux: `cd natpf-desktop && node scripts/prepara.mjs && node scripts/prova-linux.mjs` (scenario
  `aggiornamenti` con un server finto; porte 8443, 8081, 8080 libere).

**Rollback della presa** (dopo B3): cambiare la costante del profilo di presa da `palmo` a `martello` (modulo
indicato in `PROJECT_MEMORY.md` §Gesti), `npm test`, pacchetti. In alternativa `git revert` dei commit di B3 elencati
nel Registro.
