# PROJECT_MEMORY · NATPF Simulator

Memoria tecnica durevole: architettura, decisioni, storico delle modifiche significative. Aggiornare quando si
prende una decisione che un agente futuro deve conoscere. Stato, ripresa e punti aperti in `docs/PIANO_LAVORI.md`;
registro dei passi in `docs/WORK_PROGRESS.md`; diari fino al 04/11/2026 in `docs/archivio/` (i rimandi
«WORK_PROGRESS, «…»» di questo file e del codice scritti prima del 04/11 sono lì). Storico fino al 28/10/2026:
`docs/archivio/MEMORY.md`, `docs/archivio/WORKLOG.md` (prima alla radice) e `docs/NATPF_*.md`.

## Architettura in breve

- `natpf-tennis/` — gioco desktop (Vite + three.js 0.160, niente framework UI: DOM e CSS a mano).
  - `src/game_engine.js` — motore base (fisica, fasi `SERVE_STANCE`/`SERVE_TOSS`/`RALLY`/`POINT_OVER`, CPU, camere).
    Espone `window.__natpfTennis` (motore) e `window.__natpfTennis.natpfUi` (interfaccia NATPF).
  - `src/natpf/` — tutto ciò che è NATPF: `natpf_ui.js` (collega i moduli), `natpf_lobby.js` (menu e percorso),
    `natpf_training.js` (riscaldamento/tutorial in campo con lanciapalle), `natpf_events.js` (sfide/minigiochi e
    classifica), `natpf_phone_racket.js` (telefono come racchetta), `natpf_gestures.js` (gesto → colpo),
    `natpf_music.js` (musica generativa Web Audio), `natpf_voice.js` (voce del gioco in inglese: clip registrate,
    ripiego sulla sintesi del browser), `natpf_media.js` (foto reali del tutorial), `natpf_split.js` +
    `natpf_split_ui.js` (split screen: 1v1 sullo stesso schermo con due telefoni), `natpf_screen.js` (schermo intero o
    area di un ledwall).
  - `src/audio_engine.js` — effetti sintetizzati (colpo, rimbalzo, rete, pubblico, UI).
  - CSS: `styles.css` (motore base), `natpf*.css` (strati NATPF). Vedi «Decisioni UI».
  - `test/*.test.mjs` — node:test con DOM simulato (`test/ui-world.mjs`), `npm test`.
  - `scripts/ui-shots.mjs` — screenshot del percorso UI con il Chromium di Playwright (funziona in questo ambiente
    dal 28/10/2026: le sessioni precedenti avevano Chromium in SIGSEGV).
- `site/` — sito statico; `site/tennis/racchetta.html` + `site/js/tennis/*.js` è la **pagina del telefono**
  (sensori, rilevatore dei colpi `swing-detect.js`, calibrazione `calibration.js`, figura della presa `grip-art.js`).
  Il desktop importa questi moduli con l'alias `@natpf` → `site/js`.
- LAN: `natpf-tennis/lan/` (server HTTPS + relay), pacchetto Windows con `lan/pacchetto.mjs`.

## Gesti reali (fonte per il tutorial — non disegnare gesti diversi da questi)

Presa insegnata dal 04/11/2026 (scelta dell'utente, sua foto `docs/riferimenti/presa-palmo-utente-2026-11-04.webp`):
**presa nel palmo**: il telefono appoggia nel palmo con lo **schermo verso chi gioca**, le dita avvolgono la parte bassa, il
pollice resta sul bordo, la **cima inclinata in avanti** (~40°, verso lo schermo) **e un poco verso l'interno** (~35°).
Foto `presa-palmo-schermo.webp`, figura e testi in `site/js/tennis/grip-art.js` (`GRIPS.palmo`), posa 3D
`natpf_gesture_motion.GRIP_POSE.palmo`. È la posizione neutra della calibrazione e del tutorial.
**Rollback** (su richiesta dell'utente): `GRIP_STYLE = 'martello'` in `site/js/tennis/grip-art.js` — cambiano insieme foto,
figura, testi di «Collega», stesso schermo, guida, lezione e calibrazione, e la posa del telefono nell'animazione 3D;
`test/natpf-presa.test.mjs` va adattato (verifica la presa attiva). Il riconoscimento non dipende dalla presa insegnata.
Fino al 04/11 la presa insegnata era l'**impugnatura a martello** (29/10 sera: `GRIPS.martello`, `GRIP_TILT` 80°, foto
`presa-martello.webp`): il pugno stringe la base del telefono come il manico di un martello e il telefono prosegue in
avanti dall'avambraccio, cima verso lo schermo, bordo stretto in alto, display di lato.
Piatto della dimostrazione dal 04/11: «il dritto, ma più veloce» (stesso asse e polso in proporzione): il gioco legge il
piatto rispetto alla salita del proprio colpo normale, e con la presa nel palmo il vecchio piatto perfettamente
orizzontale era top spin (`scripts/audit/sim-piatto-prese.mjs`: 64/80 → 80/80 prese simulate). Il riconoscimento è nel
riferimento della gravità e regge anche le prese di prima (in piedi nel pugno; base nel palmo con lo schermo in alto):
test `natpf-gesture-demo` (presa nel palmo con la cima 20–50° verso l'interno e 25–55° in avanti; martello con la cima da
20° sopra a 15° sotto l'orizzontale, display dentro o fuori, destro e mancino; prese di prima). Con il telefono orizzontale la testa della racchetta virtuale è sempre la cima
(`stroke-shape.js`, `STROKE_FLIP`: solo oltre 30° sotto l'orizzontale vale «capovolto»): prima bastava la cima appena
sotto l'orizzontale per invertire pallonetto e palla corta, tagliato e top spin. La direzione del piatto si legge dalla
rotazione di tutto il telefono attorno alla verticale (`face-tracker.js`), quindi non dipende da quale faccia guarda
dove. Il colpo normale (salita abituale) si impara giocando anche con la calibrazione (`habitualRise`, dopo 5 colpi per
verso): pallonetto, tagliato e schiacciata si leggono rispetto a quello.

Rilevatore sul telefono (`site/js/tennis/swing-detect.js`): il colpo è un picco della **velocità di rotazione**
(giroscopio): inizio > ~140 °/s (scalato sul proprio colpo), picco minimo, almeno 18° percorsi, durata 30–700 ms.
L'istante del picco è l'impatto. Dopo un colpo, il gesto opposto entro ~0,6–0,9 s è il rientro e non conta.

Classificazione (`natpf-tennis/src/natpf/natpf_gestures.js`, `classifyPhoneShot`):
- **Dritto / rovescio**: rotazione attorno all'asse **verticale**. Destro: dritto da destra verso sinistra
  (H = +1), rovescio da sinistra verso destra; mancino invertito.
- **Topspin** (colpo normale): orizzontale con la mano che **sale un poco** (dal basso verso l'alto).
- **Piatto**: orizzontale **veloce** (potenza ≥ 0,78 del proprio colpo) con piatto dritto.
- **Pallonetto**: gesto **verticale verso l'alto** (asse di rotazione orizzontale, la mano sale davvero), oppure
  orizzontale con la mano che sale molto. Con la salita abituale: la testa sale almeno 0,5 e 0,45 più del proprio colpo
  normale, piano fino a 0,7 (`INTENT.lobRel*`). Volo scalato con la distanza: colmo 5,4–6,5 m da fondo campo.
- **Tagliato (slice)**: gesto **dall'alto verso il basso** (verticale senza verso, palla bassa) oppure orizzontale con
  la mano che scende, **non lento**.
- **Palla corta**: dall'alto verso il basso, **lento e morbido** (potenza < 0,45 o velocità bassa).
- **Schiacciata**: palla alta + gesto verso il basso (verticale o orizzontale con la mano che scende). Il punto
  d'impatto alto lo sceglie il movimento automatico (`natpf_impact.js`): sui pallonetti (oltre 3,0 m) e, a rete (entro
  7 m), su ogni palla raggiungibile sopra 2,05 m; con il gesto da 1,5 m (`SMASH_FROM`), da 2,3 m sempre. Passa 10 cm
  sopra il nastro a 46 m/s.
- **Chiusura sopra la rete** (29/10): entro 6,4 m dalla rete, palla sopra 0,9 m, gesto deciso e qualità del livello
  (`OUTCOME.attack*`, `ASSIST.attackQ`): bassa sul nastro e veloce, anche angolata. La palla corta si prende al colmo del
  rimbalzo (livelli con il contatto al colmo). Il tempo si misura sulla strada della palla (`SLOW`: palle lente più larghe).
- **Servizio** (`game_engine.js` ~1392): in `SERVE_STANCE` il primo gesto (o un tocco sullo schermo del telefono)
  **lancia la palla**; in `SERVE_TOSS` il gesto successivo la colpisce: la qualità dipende da quanto è vicino al
  **punto più alto** del lancio. Un gesto debole subito dopo il lancio viene ignorato.
- **Volée**: non è un gesto diverso. Il motore (`natpf_impact.js`) prende la palla al volo quando conviene
  (giocatore avanti); il gesto è un dritto o rovescio **corto**.
- **Direzione** (incrociato / lungolinea), `natpf_stroke_outcome.strokeOutcome`: il **tempo rispetto al proprio
  ritmo** pesa di più (`createRhythm`: mediana degli ultimi colpi × 0,8, al massimo ±0,6 unità, da 4 colpi, si reimpara a
  ogni partita): prima del solito → incrociato, dopo il solito → lungolinea, pieni ai bordi della finestra (peso 1);
  il voto anticipo/perfetto/ritardo resta sul tempo vero. Poi l'**orientamento del
  piatto all'impatto** rispetto al proprio colpo abituale (piatto girato a destra → palla a destra: peso 1 dal 29/10
  pomeriggio, prima 0,6: tempo e piatto si sommano e il piatto da solo arriva alle righe; in diagonale la palla cade più
  corta; mira
  piena a 23° dal 29/10, prima 30°; scarti oltre 45° sempre meno credibili, oltre 60° non contano). Barra «Anticipo /
  Centro / Ritardo». Corretto il 28/10 sera: qui prima c'era scritto il contrario.
  **Centro della mira** (`natpf_gestures.createAimModel`, 29/10): il piatto abituale dei colpetti della calibrazione è
  solo un punto di partenza (con il telefono inclinato in avanti nel palmo era lontano dai colpi veri 25–150°): si
  verifica sui primi 4 colpi veri, segue la pendenza comune di dritti e rovesci (riferimento girato) e, dal decimo
  colpo, quella di un solo verso. Le mire volute restano (5–6 colpi mirati di fila, mire opposte tra dritto e rovescio).
- **Colpo super potente** (29/10, richiesta dell'utente): `natpf_stroke_outcome.superShot` (`SUPER`), tutte le condizioni
  insieme e senza caso: gesto fortissimo, colpo naturale dalla parte giusta del corpo, a tempo, da fermo, palla alta,
  lenta o corta (o la schiacciata). Più veloce (volo ÷1,4), profondo, carico e 16 cm sopra il nastro (`netClear` del
  lancio, solo per lui); chi riceve lo legge in ritardo (`ball.natpfSuper`). Non è casuale: è il gesto a deciderlo.
- **Stanchezza** (29/10): `natpf_skill.fatigueStep`/`moveFactor`, solo per i personaggi di chi gioca e solo in partita,
  dalla corsa laterale; al massimo −10% di velocità, recupero tra i punti. La CPU non si stanca (banchi di
  bilanciamento invariati per lei).
- **Telefono che non manda il movimento** (29/10): il segnale di ogni secondo del telefono porta l'età dei suoi sensori
  (`st.sa`); se il computer non riceve il movimento ma il telefono dice di averlo, la partita non si ferma. «Ricollega»
  (`link.relink()` → comando `relink`, hello con `rl`) rifà il collegamento senza ricaricare la pagina, a mano (riquadro
  della pausa e pagina del telefono) o da solo (`createResync`). Sullo stesso schermo il secondo telefono si registra
  nella diagnostica (`tel2.link`, `tel2.colpo`, `tel.pausa` con `chi`).
- **B71 (19/11/2026, registri della fiera del 18 e 19/11; `docs/b71/gesti.md`, `docs/b71/registro-tempo.md`)**.
  Sempre: nel profilo semplice il verso si misura **attorno al picco** (`swing-detect.simpleVerse`, `peakWindow`) con una
  confidenza; negli scambi di prova conta ogni colpo non debole con un verso, uno per palla, di ogni tipo (`TRIAL_SHOTS`
  dice chi insegna forza, salita abituale, centro della mira, verso verticale); `KEEP` (palla corta o pallonetto in attesa
  che bloccano il colpo dall'altra parte) solo entro la finestra della direzione; palla corta o pallonetto della forma
  sotto il 30% del colpo tipico fatti molto in anticipo valgono come gesto debole (`natpf_impact.earlySoftSpecial`).
  **Solo in modalità fiera**: segno del verso girato solo con almeno 6 voti contrari concordi negli scambi di prova
  (`TRIAL_SIGN.fiera`) e 8 sul telefono (`cfg sn`, `swing-detect.setSignNeed`); con il verso incerto (confidenza sotto
  0,35, gesto trattenuto ≥ 20 ms o arrivo ≥ 150 ms dopo il picco: `VERSE_FAIR`) il lato viene dalla palla (`ballSide`,
  campo `ls` del registro) e il colpo super non è bloccato per «lato sbagliato»; preparazione trattenuta e poi il colpo
  nel verso atteso: basta il 50% (fuori dalla fiera resta l'80%, prova natpf-prep). Tempo in fiera: «Perfetto» in anticipo
  fino a 0,55 unità (`natpf_skill.FAIR_PERFECT`, in ritardo 0,35), il ritardo dello schermo non si somma alla latenza
  quando c'è la correzione del B56, il limite in ritardo si allarga della correzione (`natpf.ant`,
  `natpf_impact.eventAnticipation`). Il riconoscimento della forma dei colpi non cambia: le dimostrazioni del tutorial
  restano quelle (prove `natpf-gesture-*`).
  Revisione (`docs/b71/revisione.md`): con il lato dalla palla il **verso di tutto il colpo** è quello della palla
  (lettura, modelli per verso, colpo contato negli scambi di prova con `mark(..., { dir })`, mai moltiplicato per il segno);
  il voto sul segno resta sul verso grezzo. Il colpo porta il lato del gesto in `natpf.gs` e la regola KEEP confronta
  `keepSide` (gs, altrimenti side). In modalità fiera il ritardo dello schermo salvato non ha effetto e il pannello lo dice
  (`LAG_FAIR_NOTE`); la riga «partita» del registro scrive la modalità fiera in `stand.modo`.

## Sfida tra due computer senza server (PeerJS): regole durevoli (30/10)

- **Mai messaggi da 16300 byte in su sulla DataConnection** (PeerJS 1.5, serializzazione «json»: il messaggio non parte,
  solo un evento `error` «message-too-big»). Le risposte RPC dell'host passano da `natpf_p2p.serveRpc`, che compatta lo
  stato per il P2 (`compactMatchState`: ultimi 3 colpi, niente `rackets`) e divide il resto a pezzi (`chunkText`). Chi
  aggiunge campi allo snapshot o al relay deve tenerne conto: è stata la causa del blocco tra primo e secondo game.
- Una lettura di `/api/match/state` alla volta (`motion_controls`), non un intervallo che non aspetta.
- Il P2 dice all'host perché non può giocare (`hold` nella lettura → `p2Hold`); l'host decide la pausa per tutti e due
  con `createPhoneWatch` (conto alla rovescia, scambio interrotto rigiocato). Il P2 non mette in pausa da solo: segue
  l'host. Lo snapshot di pausa porta `hold` (perché) e il punteggio.
- Identità di ripresa del P2 (`resumeIdFor`, sessionStorage per stanza) e `guest.reconnect()` («Riconnetti»).
- Punteggio dell'host salvato nella scheda (`natpf.versus.checkpoint`) solo per la ripresa dopo un ricaricamento.
- Colpi del P2 (30/10): età dal gesto con l'ora dell'host (`sentAtHost` solo con orologio preciso, viaggio ≤ 300 ms);
  oltre `P2_STALE_MS` 600 ms non si giocano. La compensazione della latenza e la finestra del tempo del P2 (0,17 s, il P2
  non riceve `natpfLateSpan`) sono invariate: si decidono con le misure della diagnostica.
- Vista del P2 (`natpf_guest_view.js`): la fisica resta allineata all'host, la correzione è solo visiva; dopo un colpo
  locale del P2 la palla non deve mai tornare verso la sua racchetta.
- Strade di rete: TURN di Cloudflare tramite un Worker separato che genera credenziali temporanee
  (`natpf-tennis/cloudflare/turn-worker.js`), indirizzo nel pacchetto in `/natpf/turn.json` (`pacchetto-cloudflare.mjs
  --turn-url`). La chiave TURN non va mai nei file del gioco né nel repository. Senza il file o con il Worker giù: le
  strade di sempre. Il canale «fast» del telefono via internet è affidabile ma non ordinato (PeerJS imposta solo
  ordered:false): lasciato così per decisione dell'utente.

## Decisioni B28 (12/11/2026, richiesta dell'utente allo stand: calibrazione giocando, niente blocchi)

Documento: `docs/b28/calibrazione-giocando.md`. Sostituiscono la regola B9/B16 «"Tutto chiaro" solo dopo tutte le schede»
e la calibrazione con i gesti come percorso di base.

- **Nessuna schermata guidata chiede un gesto per andare avanti.** Tutorial: X, Invio, Esc e «Tutto chiaro, ho capito»
  chiudono da qualunque scheda (al telefono `tp` porta `all: 1` sempre, per le pagine vecchie in cache; `av` dice se sono
  viste davvero). Esercizi dell'Allenamento e del riscaldamento: «Avanti ›» sul computer (`#coach-next`,
  `NatpfTraining.nextDrill`) e sul telefono (messaggio `nx`: il computer offre, il telefono risponde). Calibrazione con i
  gesti: «Salta la calibrazione» in campo, nel pannello del telefono e sulla pagina del telefono. Chi aggiunge una
  schermata guidata deve dare un «Avanti ›» o un «Salta» sul computer **e** sul telefono.
- **Calibrazione di base: giocando.** Opzione dello stand «Calibrazione: Giocando · Con i gesti · Nessuna»
  (`natpf_trial_learn.js`, `localStorage` `natpf-tennis.calibrazione`, `?cal=` per le prove), di base **Giocando**. Il
  telefono senza gesti riceve da solo il profilo semplice (comando `skip`); a ogni «Gioca» circa 10 s di **scambi di prova**
  (`natpf_trial.js`: palle dal lato noto, due colpi per lato, al massimo 6 palle o 14 s), poi la partita da 0-0.
- **A ogni partita si riparte da capo** (`NatpfPhoneRacket.freshPlayer`: `cal` + `skip`): chi gioca non eredita forza, mira
  e verso di chi c'era prima. Niente eccezioni a tempo; si saltano solo dove le persone sono di sicuro le stesse: rivincita
  dai telefoni nello stesso schermo, «Gioca ancora» di un minigioco, il «Gioca» subito dopo «Riscaldati prima», la
  rivincita della sfida tra due computer.
- **Il profilo ricorda come è stato fatto, e niente passa da un visitatore al successivo** (revisione del 12/11, giro 2):
  `NatpfPhoneRacket.madeBy` = `gesti` | `salta` | `auto` | `prova`. «Giocando»: ogni «Gioca» rifà gli scambi di prova da
  un profilo nuovo; una calibrazione con i gesti fatta apposta fuori da un'attività vale **per l'attività che segue e
  basta** (`gestureAt`, `keepsGesture`). **Attività = partita, minigioco, allenamento, riscaldamento** (B28.1:
  `NatpfUi.activityStarted` / `activityLive` / `demoteStale` / `freshForActivity`, `NatpfPhoneRacket.activitySeq`; le
  partite le conta il motore con `natpfMatchSeq`): chi aggiunge un modo di cominciare a giocare deve chiamare
  `demoteStale()` e `freshForActivity()` prima e `activityStarted()` all'inizio, tranne dove le persone sono le stesse.
  «Con i gesti»: conta come calibrato solo un profilo `gesti` o `salta`, con la durata di prima del B28; un telefono
  rimasto `auto` o `prova` rifà i gesti senza QR (`calStale`, `demoteIfStale`: subito al menu, altrimenti all'inizio
  dell'attività dopo). «Nessuna»: profilo semplice da capo a ogni attività, anche nella sfida tra due computer.
  Cambiare l'opzione vale dalla prossima attività e annulla il «vale per la prossima attività». Chi aggiunge un modo di
  fare o tenere un profilo deve dire come è stato fatto (`madeBy`) e passare da `keepsGesture`.
- **Il verso si controlla con il lato della palla**, uguale per destri e mancini: palla alla destra di chi gioca = gesto
  +1. Il lato è quello del piano d'intercetto al momento del colpo (`ballSideNow`), non quello deciso al lancio. Il segno
  corretto vive sul computer (`learner.sign`) e il verso atteso va al telefono girato. **Regola dei due versi**
  (revisione, giro 2): il lato della palla è una prova sul segno solo se i colpi «al contrario» ci sono da tutti e due i
  lati; chi fa sempre lo stesso gesto non fa girare niente, mai (prima un giocatore da un lato solo restava specchiato per
  tutta la partita). Vale nel gioco (`createTrialLearner`) e nel voto del telefono (`swing-detect.js` `vote`), che negli
  scambi di prova è spento (`setSignVote`, messaggio `ph` con `tr`: lì decide il computer, due correzioni insieme si
  annullano) e gira solo su un colpo al contrario. Ogni modifica a queste due regole va provata con il banco
  (`scripts/audit/scambi-di-prova.mjs`, tabella «da un lato solo») e con i test «revisione 1».
- **Profilo da capo e guardia del telefono**: il `cal` + `skip` chiesto dal gioco fa dire al telefono «calibrazione» per
  un attimo; per `RESET_GRACE_MS` (2,5 s) `phoneHealthOf` non lo prende per «non pronto» (`resetting`) e la prima palla
  degli scambi di prova aspetta. In partita la guardia non cambia.
- **Colpi pianissimi** (0,2× di un adulto): limite scritto, non si abbassano le soglie del profilo semplice durante gli
  scambi di prova (provato: colpi doppi a tutti); la via è «Calibra con i gesti».
- **I colpi di prova non contano**: `ui.trial.active` vale come `training.active` per punti, esito, moviola, stanchezza,
  sfida tra due computer e diagnostica (`allenamento: true`, `prova: true`). Chi aggiunge un controllo «siamo in partita?»
  deve escludere anche `ui.trial.active` (nello stesso schermo i colpi del Player 2 valgono: `versus.local`).
- **Stesso schermo**: palleggio assistito con una palla (ogni colpo è rimandato sul lato giusto dell'altro); chi tiene il
  profilo dei gesti conta come fatto; la pausa di un telefono non rigioca il punto negli scambi di prova. **Sfida tra
  due computer**: scambi di prova prima, in campo, una volta (chi invita dopo «Collega», il Player 2 al posto della
  calibrazione); chi li apre passa a `NatpfTrial.start` anche `cancel`, che rimette a posto il suo stato se si chiudono
  prima (il Player 2 torna Player 2). **Allenamento**: il profilo si impara dai primi due esercizi.
- **Telecomando dello staff (B27) e scambi di prova**: pagina `trial` «in campo» in `natpf_remote_map.js`; «Salta» =
  `trial.skip()`, «Avanti ›» dell'allenamento, «Salta la calibrazione»; «Ricalibra il telefono» = `ui.recalibrate()`.
- **Test**: nel mondo di prova (`test/ui-world.mjs`) l'opzione è «Con i gesti» di base, perché i test di prima provano
  quel percorso; i test del percorso nuovo passano `cal: 'play'` (`natpf-scambi-di-prova`, `natpf-giocando-revisione`:
  quest'ultimo copre i percorsi della modalità di base, aiuti in `test/trial-world.mjs`). Nelle prove nel browser lo
  stesso con `CAL` (`th.mjs`); `CAL=base` non scrive niente (l'opzione vera di base) e gli script adattati usano
  `tools/e2e/prova.mjs` (telefono pronto senza gesti, scambi di prova giocati o saltati).
- **Misure** (telefono simulato): forza dei primi colpi 0,04 come i gesti fatti bene (gesti a vuoto deboli 0,07, primi tre
  0,11); lato mai sbagliato, anche con il verso invertito («Salta»: 36–46 colpi su 120 dal lato sbagliato); telefono che
  passa di mano: errore di forza 0,29 → 0,03. Peggio dei gesti fatti bene: centro della mira (±5° contro ±2°).
- **Pannello dello stand**: 13 pulsanti nella griglia più le due voci del B27 nella riga in basso; tre colonne da 700 px,
  file più strette sotto 680 px di altezza; provato fino a 720×720 (`natpf-menu`).

## Decisioni B16 (08/11/2026 sera: risposte dell'utente alle domande (a)–(d) del B15)

- **(a) Leggenda più dura**: la forza viene dalla CPU (primo passo, pressione dal 20° colpo, chiusura, controllo dei colpi
  forti), non da regole più severe per chi gioca; criteri sempre controllati (`audit:legend` in CI, torneo ridotto in
  `npm test`). Dettaglio in §CPU Leggenda.
- **(b) Tutorial corto prima della partita** (dal B28, 12/11: nessuna scheda è obbligatoria, vedi §Decisioni B28): cambia la regola B9 «tutte le schede viste prima di "Tutto chiaro"». Prima
  della partita 5 schede: presa, posizione di partenza (pronto), dritto, rovescio, servizio; le altre 6 (piatto,
  pallonetto, palla corta, tagliato, schiacciata, volée) nell'Allenamento e in «Rivedi i gesti». Dettaglio in §Decisioni B9.
- **(c) Riscaldamento facoltativo** (dal B28 di base non c'è nemmeno la calibrazione con i gesti): dopo tutorial corto e calibrazione si va alla pagina «Partita»; il riscaldamento
  (dritto, rovescio, servizio) parte solo con «Riscaldati prima» (o dall'Allenamento). Dettaglio in §Decisioni B9.
- **(d) Mira del telefono**: sensibilità scelta dall'**addetto** nel **pannello dello stand** (alta 17° di base, media 20°,
  bassa 23°), non nelle Opzioni dei visitatori; misura per partita nella diagnostica e comando `lato-palle.mjs`. Dettaglio
  in §Mira del telefono e `docs/GUIDA_MISURA_MIRA.md`.
- **Audit del gameplay** (`docs/b16/rapporto-gameplay.md`, misurato sulla 2026-11-08.4): piano in tre tappe; decisioni
  chieste all'utente in `docs/PASSAGGIO_CONSEGNE.md` §3. Tre punti si sovrappongono al B17 di un'altra sessione
  (`docs/b17/analisi-e-piano.md`): colpo fallito a Leggenda ↔ colpi sotto rete (stessa regola `failQ` → `weak`), fine
  partita nello stesso schermo ↔ punteggio in alto a sinistra, tutorial corto ↔ X per uscire dal tutorial.

## Decisioni B11 (07/11/2026: un solo installer Windows che si aggiorna dal gioco)

- Prodotti consegnati: **installer Windows unico** (`NATPF-Simulator-Setup-<build>.exe`) e **zip Cloudflare** per il
  browser. Lo zip LAN e l'eseguibile portatile non si fanno più (stesso gioco e stesso server dei telefoni dell'installer).
- Aggiornamenti dal gioco: file pubblicati su **Cloudflare R2** (bucket pubblico; il repository è privato, quindi niente
  download da GitHub e nessun segreto nel programma). Dettagli di formato e sicurezza nella nota del blocco B11.

## Decisioni B9 (05–06/11/2026: tutorial, telefono, schermo spento, pronto)

- **Animazione dei gesti** (`natpf_gesture_demo.js`): Canvas 2D illustrata «2,5D», solo avambraccio, mano e telefono,
  senza three.js né WebGL. Il moto si legge **solo** da `natpf_gesture_pose.js` (`gesturePose(id, t, { hand })`, modulo
  puro): il test `natpf-gesture-pose`/`natpf-gesture-anim` fa passare la stessa posa dal telefono simulato al
  rilevatore vero, quindi un cambio del disegno che non passa dalla posa non è verificato. Un'istanza per metà dello
  stesso schermo; modalità compatta sotto 320 px; niente `backdrop-filter` sotto la modale aperta. Giudizio e brief:
  `docs/b9/giudizio-animazione.md`; nota del ramo: `docs/b9/animazione-c.md`; API della posa: `docs/b9/posa-gesti.md`.
- **Tutorial e telefono**: frecce ‹ › (niente scorrimento automatico), scheda vista dopo ~1 s, avanzamento `tp` al
  telefono; schermate del telefono esclusive (`site/js/tennis/phone-screen.js`); Ricalibra/Ricollega/Scollega solo sotto
  «Pronto». **Regola cambiata dall'utente il 12/11 (B28)**: «Tutto chiaro, ho capito» e la X **non** aspettano più che
  tutte le schede siano viste; il tutorial si chiude sempre, da qualunque scheda (vedi §Decisioni B28). Le schede viste
  restano solo come informazione (puntini, `tp`).
- **Tutorial corto prima della partita (decisione cambiata dall'utente l'08/11 sera, B16; prima: «tutte le 11 schede viste
  prima di "Tutto chiaro"» anche prima della partita)**: prima della partita contro la CPU, della sfida tra due computer
  (host), dei minigiochi e nello stesso schermo (ognuno il suo tutorial e il suo «Tutto chiaro») 5 schede: presa,
  posizione di partenza (pronto), dritto, rovescio, servizio. L'Allenamento dal menu e «Rivedi i gesti» mostrano tutte le 11 (piatto,
  pallonetto, palla corta, tagliato, schiacciata, volée). Le 5 sono le prime 5 di `TUTORIAL_CARDS` (`natpf_tutorial.js`:
  `tutorialCards('short'|'full')`, `tutorialSetFor(mode)`): stessi indici, quindi il protocollo `tp` non cambia (`n` =
  schede di quel tutorial, `m` maschera sugli stessi indici; un telefono con la pagina di prima mostra «Scheda x di 5» e
  accende il pulsante con `all` come prima). Il telefono ricorda quale serie ha visto per abbinamento
  (`NatpfPhoneRacket.tutorialSeenFor(set)`): visto il corto, l'Allenamento con lo stesso telefono riprende dalla sesta
  scheda (`tutorialResumeAfterShort`); visto il completo, il corto non si ripete. Il Player 2 della sfida tra due
  computer non ha il tutorial (escluso dal B4 con `guest`, invariato: la sfida tra due computer non si sviluppa).
- **Riscaldamento facoltativo (decisione dell'utente dell'08/11 sera, B16)**: dalla pagina «Collega» della partita in campo
  solo il tutorial corto e la calibrazione, poi la pagina «Partita» («Racchetta pronta ✓», «Gioca» e il pulsante
  secondario «Riscaldati prima»); con il telefono già calibrato, la webcam o mouse e tastiera subito «Partita». Il
  riscaldamento (dritto, rovescio, servizio) resta in «Riscaldati prima» e nell'Allenamento (`natpf_lobby.startWarmup`).
  Il riscaldamento insegnava il colpo tipico prima della partita: senza, `natpf_phone_racket.powerRefs` alza il
  riferimento della calibrazione (spesso un colpetto) almeno alla mediana dei colpi già fatti e a 0,75 del colpo letto
  finché il colpo tipico non c'è (`BOOT`; banco `scripts/audit/riscaldamento.mjs`, test `natpf-riscaldamento`).
  Tocchi dall'apertura alla prima palla (`tools/e2e/natpf-flusso-tocchi.mjs`): singolo 20 → 13, stesso schermo 31 → 19,
  sfida tra due computer 25 → 18. Il pulsante di «Collega» dice dove porta (`connectTarget`/`connectNextLabel`: «Alla
  partita ›» o «In campo ›»); la barra delle tappe ha «Calibrazione» solo con il telefono; «Riscaldati prima» con il
  telefono caduto porta a «Collega» e la richiesta vale solo finché si resta lì (si azzera lasciando la pagina o al menu);
  dopo un riscaldamento finito il pulsante dice «Rifai il riscaldamento» (fino al menu principale).
- **Schermo spento**: nessun browser dà i sensori a pagina nascosta. Wake Lock, pausa immediata sul computer, ripresa
  automatica e velo con testo dipendente dallo stato (`veilText`). Alternativa vera: app Android nativa
  (`docs/b9/schermo-spento.md`).
- **Pronto nello stesso schermo**: una scheda per giocatore; conto di 3 s quando tutti e due sono pronti, telefoni
  sani (pagina visibile, sensori vivi) e tutorial chiuso; `bothReady()` usa lo stesso criterio delle schede; il conto
  non riparte da solo tornando con «‹ Indietro» (solo dopo un cambio di stato che dura ≥ 1 s).

## Decisioni del 04/11/2026 (richiesta in 5 punti; stato e piano in `docs/PIANO_LAVORI.md`)

- **Uso agli eventi**: un solo PC Windows 10 noleggiato (GPU ignota, probabilmente integrata), ledwall come monitor
  esteso, rete dedicata allo stand, telefoni dello staff. Modalità che contano: stesso schermo, allenamento, minigiochi,
  al massimo 1v1 contro la CPU. **Niente 1v1 tra due PC né multiplayer** agli eventi: la sfida tra due computer resta
  com'è ma non si sviluppa oltre. Nessun certificato di firma del codice.
- **Presa**: la foto del «martello» si sostituisce con la presa della foto dell'utente del 04/11
  (`docs/riferimenti/presa-palmo-utente-2026-11-04.webp`): telefono nel palmo, schermo verso chi gioca, dita attorno alla
  parte bassa, pollice sul bordo, cima inclinata in avanti verso lo schermo. Il riconoscimento attuale per l'utente va
  già bene; foto, figura, 3D e testi cambiano, con **rollback** pronto su richiesta (dettagli in §Gesti dopo il blocco B3).
- **Tutorial**: modale prima della calibrazione con tutti i gesti (dall'08/11 sera, B16: 5 schede prima della partita, tutte
  nell'Allenamento e in «Rivedi i gesti»; vedi §Decisioni B9); «Tutto chiaro, ho capito» **sul telefono** di
  ciascun giocatore; una volta per sessione e per giocatore, «Rivedi i gesti» sempre disponibile; webcam con una
  versione breve. Riquadro «Guarda e ripeti» tolto in calibrazione, tenuto negli esercizi dell'Allenamento. Nel 1v1
  sullo stesso schermo: modale e calibrazione indipendenti nelle due metà della pagina «Collega».
- **Tutorial (fatto in B4)**: `natpf_tutorial.js` + protocollo `cfg.tut` / messaggio `tut` (telefono in attesa, pulsante in
  alto); la modale sostituisce la lezione a passi con il telefono; Esc la chiude per chi gestisce la postazione.
- **Stesso schermo (fatto in B5)**: un tutorial per metà dello schermo (`#split-tut-p1/p2`), ciascuno chiuso dal proprio
  telefono; calibrazione di ciascuno solo dopo il suo «ho capito»; una sola animazione 3D, alla metà aperta per prima.
- **Intro**: una sola pallina e il campo dell'arena del gioco; budget Higgsfield ≤ 100 crediti; se due tentativi
  falliscono si avvisa l'utente.
- **Lavoro**: push dopo ogni commit verificato; ZIP LAN e Cloudflare consegnati sempre dopo ogni commit (nuovi se il
  commit li cambia, altrimenti gli ultimi); un agente alla volta (regole complete in `CLAUDE.md`).

## Decisioni del 31/10 (diagnostiche 142317/142438 e richiesta in 5 punti)

- Servizio dal gesto alla profondità voluta (`NS.fixAirServe`, P1 e P2). In risposta al servizio la schiacciata solo se
  voluta (gesto di schiacciata o palla molto alta). Il pallonetto profondo resta schiacciabile al volo (decisione).
  Telecamera che arretra in modo morbido oltre 12,5 m dalla rete (`natpf_camera_depth.js`).
- Colpo del P2: stesse regole del P1 per attore (`natpf_impact` `pendKey`), con `P2_LATE_MARGIN` 30 ms solo tra due
  computer. Gesti morbidi in attesa: decisione rinviata di ~60–70 ms (`SOFT`) perché il colpo vero arriva dopo.
- Webcam: camera fino a 1280×720 se regge 24 fps, ritaglio attorno alla mano oltre ~2,5 m (`webcam_roi.js`),
  coordinate riportate a 4:3 prima delle soglie dello zip. Webcam per due: confine mobile tra le «case», mani perse da
  poco restano di chi le aveva, etichette delle mani libere con scadenza.
- Minigiochi nascosti con un interruttore (`HIDDEN_MODES`), codice conservato. Guida «Come si gioca» a schede.
- LAN: relay compatto (`STATE_SWINGS`), letture con `PHONE_POLL` (guardia 2,5 s, 0,5 s senza stanza), ping della
  segnalazione, ETag.

## Decisioni (28/10/2026, sessione redesign)

- **Tutorial: foto reali nella lezione, gesti con l'animazione 3D** (decisione finale del 28/10 sera, su richiesta
  dell'utente). Foto Higgsfield in `public/media/` (presa di lato con «Così no», presa vista dallo schermo, posizione
  di partenza; elenco e job in `public/media/LEGGIMI.txt`), collegate da `src/natpf/natpf_media.js`. I gesti dei colpi
  si mostrano con l'animazione 3D (`natpf_gesture_demo.js`, telefono stile S24 Ultra in three.js), verificata con il
  rilevatore vero. **Niente clip video generate dei colpi**: sono state provate (Kling 3.0 Turbo, 11 generate, 6
  passate al controllo fotogramma per fotogramma) e poi rifiutate dall'utente: il telefono sembrava un telecomando e le
  pose non erano coerenti con il tennis né con i testi. Non riproporle senza una richiesta esplicita. Per i mancini
  le foto sono specchiate in CSS.
- **Split screen «Stesso schermo»** (28/10 sera): 1v1 su un computer con due telefoni. È il 1v1 dell'host con una
  sessione locale (`engine.startSplit()`: `versus = { active, local: true }`, nessuna stanza, singolare, regole 1v1
  sempre); il secondo telefono è `NatpfPhoneRacket(engine, { role: 'p2' })` e i suoi colpi entrano da
  `_emitP2Swing/_emitP2Toss` come quelli del P2 in rete. La partita si disegna due volte con lo scissor (P1 a sinistra
  dal suo lato, P2 a destra dal lato opposto), terza persona; camera per metà adattata alle metà strette (ledwall).
  Non usare la prima persona né il doppio in split.
- **Schermo e ledwall**: tutto il gioco può stare in un'area (preset 1:1 / 3:2 centrati, o `?area=x,y,w,h` per il
  processore LED). Regola per chi scrive CSS: misure e regole che dipendono dallo schermo con **`cqw/cqh` e
  `@container natpf`**, non `vw/vh` e `@media` (il body è il contenitore «natpf»); nel JS `viewport()` di
  `natpf_screen.js`, non `window.innerWidth/innerHeight`.
- **Intro**: video `public/media/intro.mp4` (Cinema Studio 3.0, senza scritte né marchi; dal 04/11 generato tra due
  fotogrammi ripresi dal motore, quindi con la stessa arena del gioco, e **una sola pallina** che esce di scena entro
  ~1,7 s, prima della pallina del titolo a 5,6 s: verifica con `scripts/audit/conta-palline.py`) con titolo in HTML; il solo
  titolo grande è «NATPF Simulator», i partner (Esports FITP, Nitto ATP Finals) sono sempre una riga piccola in
  secondo piano (intro e menu), mai schermate di loghi a tutto schermo.
- **Voce solo in inglese, timbro cartoon** (decisione finale del 28/10 sera, su richiesta dell'utente: una sola lingua,
  coerente con il gioco, niente voce maschile cupa). `natpf-tennis/public/voce/*.mp3`: 47 clip con una sola voce,
  il preset Higgsfield «Pixie» (`voice_id 0178ef57-ada4-43d9-992b-8d9221045bb4`), per arbitro, annunci dei minigiochi
  e versi del giocatore. Il motore e l'HUD italiano passano etichette («15 - 00», «Parità»…): `callout()` in
  `natpf_voice.js` le traduce nella frase inglese, il nome del file è la frase (`clipName`). Ripiego: sintesi inglese del
  browser (`pickEnglishVoice`), mai una voce italiana. I testi a schermo restano in italiano.
  Per rigenerarle: `generate_audio_batch` con `model: elevenlabs_v4`, `prompt` = testo e
  `dialogue: [{ text, voice_type: 'preset', voice_id }]`, 0,23 crediti a frase; il limite di frequenza (429) rifiuta
  qualche richiesta (ripeterla). Poi ffmpeg: silenceremove + loudnorm −16 LUFS, MP3 mono 48 kb/s (`-nostdin` nei
  cicli); verifica con Vosk inglese (`vosk-model-small-en-us-0.15`). Non usare le voci personalizzate dell'account.
- **Audio**: il connettore Higgsfield non offre un modello musicale utilizzabile per asset autonomi
  (`sonilo_music` è riservato alla pipeline dei giochi; Suno non presente nel catalogo il 28/10/2026). La musica
  resta quindi **generativa e originale** in `natpf_music.js` (nessun file, nessuna licenza esterna).
  ElevenLabs v4 è raggiungibile tramite Higgsfield solo per il parlato.
- **Mai usare** `sonilo_music`, `mirelo_text_to_audio`, `inworld_text_to_speech` per asset del progetto (riservati
  alla pipeline di generazione giochi di Higgsfield).

- **Sistema di design**: `natpf-tennis/natpf-ui.css` è la fonte per lobby, fogli, coach, minigiochi e risultati
  (token `--ink-*`, `--ball`, `--pink`, `--r-*`; pulsanti `.btn .btn-primary .btn-ghost .btn-sm`; segmenti `.seg`).
  Font Barlow / Barlow Condensed (SIL OFL) in `natpf-tennis/fonts/`, URL relativi: Vite li include nella build.
- **Tutorial**: «Allenamento» = lezione + 11 esercizi; il riscaldamento prima della partita = dritto, rovescio,
  servizio senza lezione (`WARMUP_IDS` in `natpf_training.js`), facoltativo dal B16 («Riscaldati prima» nella pagina «Partita»). La volée si allena a rete (`VOLLEY_Z`).

## Storico modifiche significative

- 29/10/2026 notte — stesso schermo con una webcam per due (`webcam_duo.js`, `98f1f7b`): P1 a sinistra e P2 a destra
  nell'immagine specchiata; stesse regole del colpo della webcam per uno (`argonTrailEvent`, `argonFlowBlob`, non
  duplicarle); camera al formato più largo fino a 1920×1080 preferendo almeno 24 fps.
- 29/10/2026 notte — iPhone: Safari dà l'accelerazione (con e senza gravità) con il segno opposto ad Android; la pagina
  del telefono la riporta al segno di Android (`motion-sign.js`, segno dal sistema confermato dai tocchi) prima di
  tutto il riconoscimento. Non togliere: senza, su iPhone dritto e rovescio si invertono (`8e6cfcb`). Menu «Batte per
  primo», barra della potenza/super e energia (`natpf_power_hud.js`, `caf0ddf`).
- 29/10/2026 sera — webcam (Lenovo E14, diagnostica 101056 e video della 145416): continuità nei colpi veloci, mano
  uscita dal bordo, distanza, una sola mano agganciata, modello e camera che si riprendono da soli (`cd6b949`, `409bf44`).
- 29/10/2026 sera — diagnostica 145416: impugnatura a martello come presa di riferimento (testa della racchetta virtuale
  sempre la cima, tutorial, figura, 3D, foto); «Sfida il campione» tolto dai minigiochi; webcam (WORK_PROGRESS,
  «Diagnostica 20261029-145416»).
- 29/10/2026 pomeriggio — diagnostica 131307 e foto della presa: presa di riferimento nel palmo (tutorial, figura, 3D,
  foto), direzione del piatto dalla rotazione attorno alla verticale, piatto a peso pieno, colpo normale imparato giocando,
  pallonetto relativo e più alto, schiacciata dalla spalla, chiusure a rete, palla corta al colmo, tempo sulla strada
  della palla, CPU Leggenda che impara dai vincenti (WORK_PROGRESS, «Diagnostica 20261029-131307»).

- 29/10/2026 — diagnostica 104712 (stesso schermo): pausa del P2 con punto rigiocato, «Ricollega il telefono»,
  schiacciata del P2 dal gesto, palle profonde non più sul rimbalzo; mira del piatto con il centro che si corregge,
  angolazione più sensibile, presa inclinata provata; colpo super potente; stanchezza. Pacchetti 2026-10-28.10.

- 28/10/2026 (sera) — split screen «Stesso schermo» (due telefoni, due viste) e schermo per ledwall 2×2 / 3×2 / area.

- 28/10/2026 (sera) — tolte le clip video dei colpi (tutorial di nuovo con l'animazione 3D, foto reali nella lezione);
  voce rifatta solo in inglese con una voce cartoon (47 clip, 10,8 crediti Higgsfield).

- 28/10/2026 — media reali Higgsfield nel tutorial (foto della presa e della posizione, 6 clip dei colpi verificate),
  intro con video, «NATPF Simulator» unico titolo e partner in secondo piano (125,5 crediti Higgsfield).

- 28/10/2026 — minigiochi arcade (`natpf_arcade.js`, `natpf_targets.js`, `natpf_events.js` riscritto): Target Rush,
  Precision, Combo Challenge, Survival, Radar, Campione; medaglie, record personali (`natpf-tennis.records`), XP.
- 28/10/2026 — audio: 5 brani nuovi + arrangiamenti per giro, 48 clip vocali registrate, effetti per tipo di colpo,
  volumi separati (`natpf.audio`).
- 28/10/2026 — redesign UI (`natpf-ui.css`), `natpf-intro.css` eliminato.
- 28/10/2026 — lanciapalle 3D (`natpf_ball_machine.js`) e tutorial con animazioni 3D verificate (T1, T2).
- 28/10/2026 — nuova memoria persistente (`CLAUDE.md`, `docs/PROJECT_MEMORY.md`, `docs/WORK_PROGRESS.md`,
  `docs/SESSION_HANDOFF.md`, tolto il 18/11: storico in `docs/archivio/`) e `scripts/ui-shots.mjs`.

### Stesso schermo e calibrazione del telefono (29/10)

- Sullo stesso schermo la verifica della calibrazione la conferma il computer (`natpf_split_ui._onCal`) in ogni momento
  della sessione, anche a partita in corso (Ricalibra sul telefono): mai solo dalla pagina «Collega».
- Calibrazione avviata dal telefono (comando): `CAL.lead` 1,5 s di attesa, poi il passo «fermo», poi `CAL.firstSettle`
  0,6 s di quiete da quando compare il primo gesto. Il percorso rapido accetta gesti da 40 °/s (accessibilità): non
  alzare la soglia per filtrare i movimenti involontari, usare i tempi.
- Schiacciata: `OUTCOME.smashSpeed` (40 m/s) e `minFlight` di `_launchBallToTarget` (il motore base non scende sotto
  0,45 s di volo: ogni colpo più veloce va passato da lì).

### Movimento di chi gioca (piano d'intercetto)

- `natpf_impact.planPlayerIntercept` muove chi gioca in tutte le modalità in singolo (contro la CPU, 1v1, stesso
  schermo, allenamento) e il Player 2; CPU e doppio usano `_predictBallIntercept`. La traiettoria prevista
  (`predictBall`) si ferma oltre il fondo solo nel verso in cui va la palla: l'avversario può colpire da dietro la sua
  riga (fino a 2,7 m oltre il punto d'impatto con i colpi in ritardo). Il piano non porta mai fuori dalla propria metà
  (diagnostica del 29/10: corsa a rete a vuoto e punti persi). Test: `test/natpf-corsa-a-rete.test.mjs`.

### Webcam: quella dello zip argon-tennis (decisione dell'utente, 29/10)

- L'utente ha chiesto di ristabilire il gioco con la webcam **prendendolo esclusivamente dallo zip argon-tennis**
  (motore base, app di AI Studio). Predefinita la webcam dello zip (`webcamMode` «argon» in `motion_controls.js`:
  `_argonFrame`, `_argonEvaluateHandTrail`, `ARGON_HANDS_OPTIONS`; nel motore `_argonWebcamSwing`). Non sostituirla
  con altri riconoscimenti senza chiederlo: le alternative restano solo per confronto (`?webcamMano=1`,
  `?webcamMovimento=1`). Del codice NATPF attorno restano solo file locali di MediaPipe, mancino, motivi d'errore,
  diagnostica e blocchi del menu/pausa. Il nome del gioco commerciale citato nel LEGGIMI dello zip non va nei file.
- Continuità e recupero attorno allo zip (29/10 sera, `src/natpf/webcam_argon_track.js`; le regole del colpo restano
  quelle dello zip): nei colpi veloci Hands perde la mano 100–170 ms (mosso) e la ritrova dall'altra parte, quindi un
  buco breve a metà immagine **si attraversa con la mano** (`bridgeMs` 260: niente flusso ottico, lo spostamento nel
  buco è il colpo); flusso ottico solo con la mano uscita dal bordo o non tornata, **sempre da un'immagine nuova**; a
  distanza i movimenti contano **in proporzione alla grandezza della mano** (`argonScale`, riferimento 0,07 ≈ 1 m, fino a
  ×2,5); **una sola mano agganciata** (la più grande al primo aggancio, poi solo una compatibile per velocità e
  grandezza: con più persone in vista prima partivano colpi finti); modello senza risposta da 2 s sbloccato, ricaricato
  dopo 2 blocchi; camera ferma da 2,5 s o chiusa dal sistema riaperta da sola (al massimo una volta ogni 5 s).
- MediaPipe Pose (corpo) **non** gira con la webcam predefinita: misurato sul video dell'E14 e a 2–3 m (vede il polso
  +9–17% dei fotogrammi, attraversa il mosso con 1–2 fotogrammi di ritardo) ma raddoppierebbe l'inferenza su un
  computer già all'85% di carico; Hands vede la mano a 2–3 m reali nell'81% dei fotogrammi. Se servirà oltre 3 m:
  Pose al posto di Hands solo quando la mano è più piccola di ~0,03 (non insieme).
- Misure ripetibili su un video della webcam: `scripts/audit/webcam-probe.mjs` (Hands o Pose fotogramma per fotogramma,
  Chromium senza schermo, passate separate: nella stessa pagina il caricatore globale di MediaPipe rompe Hands; immagini
  JPEG, non `<video>`: il seek senza schermo non aggiorna il fotogramma) e `webcam-argon-replay.mjs` (logica vera).

### Webcam: colpi dal movimento (28–29/10, ora solo con ?webcamMovimento=1)

- Il colpo con la webcam si riconosce **dal movimento nell'immagine** (`src/natpf/webcam_motion.js`: 96×72 in grigio,
  energia della differenza tra fotogrammi), non dalla forma della mano: con 15–30 fps e la luce di casa la mano nello
  swing è mossa e il modello delle mani la perde proprio nel colpo (diagnostica 20261028-214227-grj6: nessuna fonte nel
  59% dei fotogrammi, 4 colpi in 38 s).
- Il movimento è un colpo **solo quando può esserlo**: palla in arrivo a meno di 0,7 s dall'impatto, o al proprio
  servizio (`natpf_impact.webcamGate`). Fuori è chi si sposta o si sistema. Il lato (dritto o rovescio) viene dalla
  palla: il verso del movimento è quasi a caso (22 colpi su 36 dal baricentro). Direzione dal tempo, come per tutti.
- Istante: lo swing parte quando il movimento supera metà del proprio colpo tipico; il colpo vero è 94 ms dopo
  (`MOTION.lead`, misurato sul video della diagnostica 213510 contro il picco del telefono: scarto mediano ±25 ms). Il
  picco del movimento arriva troppo tardi per la palla (+95 ms, e a 15 fps la sua fine altri 60–130 ms dopo). La latenza
  del colpo della webcam può essere negativa (fino a −0,15 s, `eventLatency`).
- In partita non girano né il modello delle mani né quello del corpo (ognuno ferma il disegno 15–40 ms a inferenza: era
  il «browser che lagga»). Le mani servono solo nel menu (pannello, posa della racchetta); il corpo solo con «Segui il
  corpo». Nessuna pausa per la mano persa, solo per la camera ferma o spenta.
- Pallonetto, palla corta e tagliato dalla webcam non si riconoscono (dichiarato nella guida); la schiacciata parte da
  sola sulle palle alte. `?webcamMano=1` riporta il riconoscimento dalla mano, per confronto.
- Il dato «36 colpi su 36» della prima prova di fattibilità era gonfiato da fotogrammi ripetuti nel video decodificato:
  nelle prove sui video usare i fotogrammi veri (pts del file) e l'istante di cattura degli eventi `video.frame`.
- Verifica di ogni modifica al rilevatore della webcam: rigiocare i video delle diagnostiche (fuori dal repository: sono
  immagini di chi gioca) e confrontare con i colpi del telefono della stessa sessione e con gli istanti d'impatto
  (`piano`: t + tc).

### Dalla sessione del 28/10 sera (diagnostica + video, docs/WORK_PROGRESS.md «Analisi della sessione del 28/10»)

- Webcam: se non si apre si dice perché (`webcamOpenError`: occupata da OBS/Teams/Zoom, negata, assente, senza https).
  OBS che usa la stessa webcam la blocca al gioco: per registrarsi usare la registrazione della diagnostica.
- Telefono, verso: con un asse di calibrazione quasi orizzontale (telefono dritto nel pugno) il verso viene dal segno
  della sua parte verticale da coseno 0,1 (`weakRefMin`), con un gesto che gira attorno alla verticale per il 30%.
- Telefono, soglia: nel verso del colpo atteso (messaggio `ex` dal gioco) la soglia è il 40% del proprio colpo
  (`gesture-intent.TOWARD_FLOOR`), senza il termine della preparazione; nel verso opposto resta (lì il gesto è la
  preparazione). Dopo un colpo debole un gesto oltre il doppio chiude il rientro (`afterWeak`).
- Limiti noti: il pallonetto fatto alzando il braccio si vede soprattutto dopo il picco di rotazione, che decide il
  colpo; la direzione con il braccio angolato dà scarti del piatto oltre 45° che non contano.

### Correzioni gameplay e connessioni · 28/10

- Ogni connessione del telefono ha una generazione: chiudere un peer vecchio non deve modificare quello nuovo né programmare retry. Sul desktop assegnare il nuovo canale prima di chiudere il precedente.
- MediaPipe Hands/Pose: **i modelli girano nella pagina**. Nel worker (`webcam_inference.js`) queste soluzioni caricano con `importScripts` anche i file del modello (`.tflite`, `.binarypb`) e l'inizializzazione fallisce sempre (verificato il 28/10 sera con una webcam finta in Chromium: «importScripts … hand_landmark_lite.tflite failed to load»; prima il gioco restava sul solo movimento e la mano non si vedeva mai). Il worker resta solo a richiesta (`?webcamWorker=1`) e, se non parte o si chiude, il modello si ricarica nella pagina.
- Palla corta da `strokeIntent`: taglio verticale (|piano| ≤ .55), discesa ≤ −.12, forza ≤ .36 e ampiezza ≥15°. Un gesto riconosciuto con confidenza ≥.15 non è preparazione anche se lento rispetto al dritto tipico.
- `shortBall` nell'esito: scambio dopo rimbalzo, bersaglio entro linea servizio e contatto entro 7 m dalla rete. Se raggiunta in tempo, la qualità bassa dà palla debole e attaccabile; non forza la rete per la corsa automatica. Le regole geometriche d'impatto restano valide.


### Desktop A+ (04/11/2026)
- Autorizzato dall'utente dopo B6. Portable, Node già incluso, Edge/Chrome installato; niente Electron.
- Dati Windows `%LOCALAPPDATA%/NATPF`: CA/certificati, profilo edge o chrome, desktop.json; localhost stabile.
  `NATPF_DATA_DIR` è un override tecnico per prove. Migrare l'intera CA precedente prima del primo avvio.
- Fullscreen usa app + start-fullscreen: il kiosk nativo Edge è InPrivate e non conserva lo stato.
- Regole firewall solo NATPF, LocalSubnet, senza eliminare blocchi o regole di altri programmi.
- Le prove Linux non attestano comportamento UAC, PowerShell, DPI, monitor e telefoni su Windows.

### Eseguibili Windows con Electron (B7, 04/11/2026 sera)
- Richiesta: portatile e installabile, «tramite eseguibili». Codice in `natpf-desktop/` (Electron 45.2.2, versioni
  esatte), dettagli in `docs/DESKTOP_WINDOWS.md` §13, collaudo per l'utente in `docs/COLLAUDO_WINDOWS.md`.
- Il programma è solo un guscio: stesso `natpf-tennis/dist`, stesso server LAN di A+ avviato nello stesso processo,
  stessi dati in `%LOCALAPPDATA%\NATPF` (certificati condivisi con lo zip A+: i telefoni preparati valgono per tutti).
  Non si apre insieme allo zip A+ (stesse porte). Nessuna API Node nella pagina; fiducia nel certificato solo per i
  propri indirizzi/porte e solo per il PEM su disco.
- Versione dell'eseguibile = versione del gioco (`AAAA-MM-GG.n` → `AAAA.MMGG.n`): un cambiamento solo del guscio alza
  comunque la versione del gioco, come per i pacchetti.
- Costruzione da Linux senza wine: electron-builder solo per `win-unpacked`; installazione e portatile sono script
  NSIS propri compilati con il makensis della cache di electron-builder (`WriteUninstaller` a tempo d'installazione).
  Non tornare ai target `nsis`/`portable` di electron-builder senza wine o Windows.
- Firewall: una regola per l'eseguibile, solo `localsubnet`. Il portatile la chiede **prima** di avviare il server
  (così Windows non mostra il suo avviso, dove «Annulla» crea blocchi). Si tolgono le regole legate al **percorso del
  nostro eseguibile** (blocchi compresi), mai quelle di altri programmi (diverso da A+, dove gli eseguibili sono
  node.exe e msedge.exe, condivisi).
- Portatile: estrazione una volta per versione in `%LOCALAPPDATA%\NATPF\portatile\<versione>` (marcatore `.pronto`),
  non a ogni avvio come il target `portable` di electron-builder; `PORTABLE_EXECUTABLE_DIR` dice al programma che è
  il portatile (regola «NATPF Simulator portatile»).

### Schermo intero, monitor e peso Cloudflare (B8, 04–05/11/2026, versione 2026-11-05.1)
- Richieste: «full screen senza cornici in tutte le versioni», «adatta il fullscreen alla finestra/monitor o prevedi la
  calibrazione come nei videogiochi», «la versione cloudflare deve sempre pesare leggermente meno di 25 MB».
  Dettagli e motivi: `docs/DESKTOP_WINDOWS.md` §14; collaudo dell'utente: `docs/COLLAUDO_WINDOWS.md` §4, §4b, §5b.
- **Schermo intero nel gioco web** (`natpf_screen.js`): «senza cornici» = `window.natpfDesktop` (Electron) oppure
  `document.fullscreenElement` oppure `display-mode: fullscreen` (F11, Edge `--start-fullscreen`). Entrata automatica
  al primo evento **vero** (`isTrusted`; keydown non Esc né solo modificatori, pointerdown del mouse, pointerup, click),
  preferenza `natpf-tennis.fullscreen` = auto (predefinita) | off, `?fs=0` la spegne, con `navigator.webdriver` solo
  `?fs=1`: le prove automatiche non entrano a schermo intero da sole. `NatpfScreen` si crea per primo in `NatpfUi`
  (il suo ascolto in cattura deve precedere quello del menu, che ferma la propagazione). Dopo l'ingresso
  `navigator.keyboard.lock(['Escape'])`: Esc breve resta del gioco. **Esc ripetuto (tasto tenuto) si ignora** in menu,
  allenamento, guida e calibrazione. F = schermo intero (dopo il controllo della parola «natpf» del menu).
- **Electron**: mai `requestFullscreen` di HTML nel programma (consumerebbe il primo Esc): il gioco usa
  `window.natpfDesktop` (preload `natpf-desktop/src/preload.cjs`, contratto `{shell:'electron', version:1,
  isFullScreen, setFullScreen, toggleFullScreen, onFullScreenChange}`). Finestra creata già a schermo intero; barra del
  menu non «a scomparsa» a schermo intero (Alt non la mostra); scorciatoie in `before-input-event` (il gioco blocca i
  tasti sulla schermata iniziale); niente `kiosk`/`frame:false`. `setOpacity` lascia la finestra «a strati» su Windows:
  usarlo solo per un cambio vero di monitor.
- **Edge/Chrome (zip LAN)**: `--app` + `--start-fullscreen` predefinito, mai `--kiosk` (Edge: InPrivate). In finestra
  l'indirizzo porta `?fs=0`.
- **Area di gioco e calibrazione**: `screenArea({preset, area, margins}, w, h)`: `?area=` vince su tutto; altrimenti
  finestra meno i bordi per lato (percentuali della finestra, fino al 90%, area minima 480 × 360 px), poi il formato al
  centro. Precedenza: `?area=` > `?schermo=` (i bordi restano) > calibrazione salvata (`natpf-tennis.screen.cal`
  {v:1, preset, margins}) > vecchia chiave `natpf-tennis.screen`. Formati: full, 16x9, 16x10, 4x3, 3x2, 2x2.
  La calibrazione è un overlay figlio di `<body>` (segue l'area), instradato da `lobby._key`; ogni `lobby.go()` (anche il
  ritorno del chiosco) la annulla. I messaggi (`#natpf-toast`) stanno direttamente in `<body>`, sopra la calibrazione.
- **Inquadratura** (`natpf_camera.js`): `thirdPersonFrame(aspect)` = esattamente {45°, dolly 1} da 16:9 in su; più
  stretto tiene la larghezza del 16:9 sulla riga di fondo vicina (58°, poi dolly fino a 1,2; in verticale fino a 70°).
  `frameMatchCamera`: mai oltre z 25,3 (maxischermo del proprio fondo a 25,6 con la cassa nera dietro: oltre la camera
  sale alla stessa distanza), C16 e dolly non si sommano, in verticale +8° di elevazione. La forma è quella di
  `viewport()`, non `camera.aspect` (lo split lo cambia). Prima persona (`viewpoint.js`, condiviso col sito) e split
  invariati. `_onResize` aggiorna subito l'inquadratura (anche in pausa e con il menu) e il pixel ratio.
- **Peso Cloudflare**: niente `.wasm`/`.js` non SIMD di MediaPipe nei pacchetti (`offline-assets.mjs`,
  `MEDIAPIPE_EXCLUDED`); senza SIMD li prende `mediapipe_locate.js` dal CDN fissato. Nel gioco solo i loghi nominati
  (`natpf-site-plugin.mjs`). Lo zip si fa **solo** con `node scripts/pacchetto-cloudflare.mjs --out=… --zip=…`:
  deterministico, si ferma a `ZIP_LIMIT` = 25.000.000 byte, avvisa sopra 24.000.000; la CI lo esegue a ogni push.

### Colpo tipico solo dai colpi normali (B12, 07/11/2026)
- Il **colpo tipico** (`createTypicalModel`, riferimento della forza e dei gesti deboli) impara solo dai colpi normali
  dello scambio: `typicalModel.learn(peak, intent)` salta pallonetti, schiacciate (`TYPICAL.skip`) e i colpi
  riconosciuti dalla forma (`intent.byShape`), come la salita abituale (`createRiseModel.learn`). Le palle corte
  «dall'alto in basso» restano (senza calibrazione possono essere colpi compatti letti male: imparandole il riferimento
  si corregge da solo); senza la forma (telefoni vecchi) si impara come prima. Prima 4 palle corte (≈ 381 °/s)
  portavano il colpo tipico a 381 e il dritto successivo diventava piatto (forza 0,69 invece di 0,51). Il telefono
  simulato dei test (`test/phone-sim.mjs`) usa la stessa regola.
- Le azioni di GitHub sono alle versioni con Node 24 (checkout, setup-node e upload-artifact v7): Node 20 viene tolto
  dai runner il 16/09/2026.

### Gesti del tutorial sulla catena fisica del braccio (B13, 08/11/2026)
- `natpf_gesture_pose.js` calcola il braccio come una catena spalla-gomito-polso con segmenti di lunghezza fissa e
  limiti delle articolazioni; il telefono è rigido nel palmo (presa approvata). `gestureRig` restituisce le
  articolazioni vere e `natpf_gesture_demo.js` disegna il braccio intero dalla spalla, con busto, testa e manica.
  I tempi d'impatto risolti (`tC`) stanno nelle coreografie (un test li ricalcola) per non risolverli a ogni apertura.
- `test/natpf-gesture-physics.test.mjs` misura la fisica con soglie fisiche: direzione della mano all'impatto (dritto al
  massimo 60° dalla rete), gomito staccato dal corpo (≥ 0,1 m), carica dietro il piano del busto, una sola frenata
  (nessuna riaccelerazione oltre 0,3 m/s o 40 °/s), nessuna compenetrazione di avambraccio, gomito, dita e telefono con
  busto e testa. La fedeltà al riconoscimento resta in `natpf-gesture-pose` e `natpf-racchetta` (non toccati).
- **Dritto in diagonale (57°): non è un vincolo del riconoscimento** (B14, 08/11, verificato in modo indipendente). Il
  B13 lo attribuiva al riconoscimento; un'indagine ha ottenuto 33° dalla rete senza toccarlo (tutti i test verdi, 40/40
  letture, 0/72 errori con le prese di chi imita), quindi il limite veniva dalle bande dell'ottimizzatore B13 (torsione
  ≥ −25°, «~70° di carica», scatole estetiche). Vincoli veri trovati: carica ≤ ~148 °/s, perché con la calibrazione
  veloce (`site/js/tennis/gesture-intent.js:34-36`, soglia `:64` = max(rumore×5, riferimento×0,28), usata in
  `swing-detect.js:350,355`) una carica più veloce si legge come palla corta; picco letto > 652 perché
  `natpf-racchetta.test.mjs:512` vuole il colpo tipico entro 20 dal riferimento della calibrazione col braccio simulato
  (672); salita della presa a martello ≤ ~0,14 per la finestra del piatto (`natpf_stroke_intent.js:38`, ±0,12); salita
  della presa nel palmo > 0 (`natpf-racchetta.test.mjs:473`); avambraccio ≥ 28° dal raggio della camera
  (`natpf-gesture-anim`). L'ampiezza 85±3° e il limite di carica 180 °/s di `natpf-gesture-pose.test.mjs:133` sono
  scelte di progetto del B9. Il problema che si vede però è l'**orientamento**: in carica la cima del telefono (la
  racchetta virtuale di `stroke-shape.js`, 0,45 m lungo la cima) punta alla rete e all'impatto palmo e schermo guardano
  indietro, verso chi gioca; in un dritto vero la racchetta è portata indietro e all'impatto il palmo guarda la rete.
- Le coreografie si ritoccano con un ottimizzatore fuori dal repository (Nelder–Mead sulle pose chiave e sui ritardi,
  ogni candidato letto dal telefono simulato completo): descritto in `docs/b13/gesti-nuovi.md`.

### Gesti del tutorial: regole dal B14 (08/11/2026)
- **Niente fine tenuta lunga**: la specifica (`docs/b9/specifica-gesti.md:397-398`) vuole il fermo in fine colpo
  0,05–0,6 s e il ritorno entro 0,6 s dall'impatto, perché il rilevatore considera «rientro» solo un gesto opposto entro
  0,6–0,9 s (`swing-detect.js` recoverWindow 600, recoverLate 900). Con una fine ferma di 0,3–0,4 s il ritorno cadeva a
  0,7–0,9 s dall'impatto (oltre 0,9 s a 0,8×): chi imita e poi torna con decisione rischia un colpo fantasma. La fine si
  fa vedere con il disegno (fantasma «Fine», ciclo rallentato), non fermando il braccio.
- **Prove alle velocità intermedie**: `test/natpf-gesture-speeds.test.mjs` (0,85–1,2× e prese di chi imita a 1,2×). Nel
  B14 tre ritocchi verdi a 0,8×/1×/1,25× sbagliavano in mezzo. Prima di integrare un ritocco del moto si confrontano le
  letture larghe con `natpf-tennis/scripts/audit/letture-gesti.mjs` (sweep ogni 0,025×, semi, prese di chi imita;
  riferimenti della 2026-11-08.3 nell'intestazione).
- **Racchetta virtuale = cima del telefono** (`stroke-shape.js`, 0,45 m lungo la cima), faccia = schermo/palmo. Il dritto
  di oggi ha la cima verso la rete in carica e il palmo verso chi gioca all'impatto: per cambiarlo vedi
  `docs/b14/dritto-orientamento.md` (blocchi misurati).
- La prova `tools/e2e/natpf-gesti-fotogrammi.mjs` senza `OUT` riscrive `docs/b9/img/C-anim-*.webp`: è voluto (documenti
  aggiornati), ma nei passi che non toccano l'animazione si dà `OUT` in una cartella di prova.
- Disegno: palla dietro il telefono all'impatto a metà opacità con il contorno tratteggiato; busto pieno con contorno
  chiaro leggero (sul fondo la testa spariva) e velo sulle parti del braccio dietro il busto; fantasmi di sola mano e
  telefono; ombra della mano solo con la camera ferma; prototipo della racchetta fantasma spento (`GHOST_RACKET`).

### Prove nel browser: niente pausa di rete come fermo immagine (B13, 08/11/2026)
- `main.js` scarta di proposito un gesto fatto più di `INPUT_TIME.maxAge` (0,8 s) dopo l'ultimo fotogramma registrato, e
  con `A.netPause` i fotogrammi non si registrano. Una prova che ferma il gioco con la pausa di rete e poi manda un gesto
  è instabile sui runner lenti (era `gesture-calibration.mjs:73`). Il fermo immagine si fa facendo avanzare il motore con
  dt = 0 e fermando il disegno; `CPU_THROTTLE=4` simula un runner lento (`docs/b13/gesture-calibration-ci.md`).

### CPU Leggenda: criteri sempre controllati e taratura del B16 (08/11/2026, ramo `b16-legend`)
- **`audit:legend` è un controllo, non un rapporto**: gira su GitHub come ultimo passo del job del gioco (`natpf-tennis.yml`,
  ~70 s, dopo test, build e controlli del pacchetto: un passo fallito fa saltare quelli dopo, così non li nasconde) e
  `npm test` ha un torneo ridotto sui due profili forti (`natpf-legend-b16.test.mjs`, 8 semi × 75 punti, soglie sui punti:
  ≤ 33,5% a «tennista», ≤ 46% a «preciso»). Prima nessuno lo eseguiva: due criteri erano già rotti prima del B15 (da quando non
  è registrato) e il B15 li ha peggiorati senza che una prova fallisse. Chi cambia il colpo di chi gioca (forza, mira, traiettoria)
  deve guardare anche questo.
- **Rumore**: 8 semi × 300 punti contro «preciso» sono ~200 game, ± 3 punti percentuali; cambiare un parametro rimescola
  tutte le partite. Si decide con 16 semi o con semi diversi (201–208), poi si controlla con quelli dell'audit.
- **Torneo ridotto di `npm test`** (`natpf-legend-b16.test.mjs`, ultimo test): è deterministico (semi fissi, stesso risultato
  a ogni esecuzione), quindi non «balla», ma il margine è stretto: contro «preciso» chi gioca vince il 42,8% dei punti con
  la soglia al 46% (circa 3 punti), contro «tennista» il 25,7% con la soglia al 33,5%. Una modifica qualsiasi al motore
  che cambi gli errori della CPU o di chi gioca (per esempio la tappa 2 dell'audit del gameplay) rimescola le partite e
  può farlo fallire senza che la Leggenda sia davvero più debole: allora si guarda prima `npm run audit:legend` (300 punti,
  tutti i criteri) e, se lì i criteri passano, si ritarano le soglie e il commento del test con i numeri nuovi. I numeri si
  rigenerano da `natpf-tennis` con
  `npm run audit:legend -- --table --difficulty=leggenda --profiles=tennista,preciso --points=75` (stessi semi del test,
  ~10 s; colonne `puntiG`, `erroriCPU`, `incrociato`, `infinitiPct`).
- **Taratura (`LEGEND` in `natpf_legend.js`)**: accelerazione / frenata 20 / 28 m/s²; pressione degli scambi lunghi sulla
  CPU dal 20° colpo (chi gioca a Leggenda dal 10°); chiusura degli scambi lunghi misurata (forza +0,15, larghezza +0,25 m,
  chiusura 0,72–0,85); errore da forza × 0,65 nell'esecuzione (`powerErr`) con la **scelta che stima il rischio con le
  regole di Esperto** (margine: con il rischio vero la CPU gioca quasi solo colpi forti e profondi contro chi sbaglia molto,
  entropia sotto 2,3); +0,01 all'incrociato stretto (`angle`: con la temperatura 0,014 raddoppia il peso di quel colpo,
  che passa dal 7–10% al 15–17% dei colpi contro «medio» e «amatore»; non serve ai criteri, che senza passano tutti con gli
  incrociati al 31,8% contro «medio» e limite 30: dà margine a quel criterio e si può togliere se risulta ripetitivo).
  Velocità massima, portata, reazione e lettura della palla non cambiano (vincoli di credibilità e criteri: reazione
  p10 ≥ 0,12 s, velocità ≤ 8,8 m/s).
- **Criteri che si toccano tra loro**: errori della CPU ≥ 2% contro «amatore» (con l'errore ridotto anche sulla parte base
  scende a 1,4–2,1%), entropia ≥ 2,3 contro i profili deboli (colpi più profondi o rischio vero la abbassano), incrociati
  30–50% (una preferenza per tutti gli incrociati porta «bambino» oltre il 50%; senza preferenza per l'angolo stretto il
  più basso è «medio» al 31,8%, sopra il limite ma con poco margine).
- **Vincenti di chi gioca contro la Leggenda**: tutti con la CPU oltre 2,3 m dalla palla, quasi sempre già al suo posto
  (angoli veri alla riga laterale a 118–133 km/h). Non si correggono con più portata (sarebbe un trucco visibile).

### Colpi sensibili al gesto (B15, 08/11/2026, ramo «colpi»; audit in `docs/b15/audit-colpi.md`)
- **Misurare con la persona vera**: `scripts/audit/colpi.mjs --mode=reale --hand=both` manda la distribuzione dei gesti di
  chi gioca davvero (tempo +0,35 ± 0,45 unità, piatto ±12°, gesto 1 ± 0,3 del colpo tipico, dalle diagnostiche) nelle
  funzioni vere (centro della mira, `strokeIntent`, motore con il ritmo). Le sequenze di colpi uguali (mira tenuta, colpi
  forti di fila) dicono se un riferimento che impara spegne la varietà; la persona vera dice se la varietà si vede. Il
  mancino si prova allo specchio: x, profondità e tipi devono essere identici cambiati di segno.
- **Il centro della mira si giudica per partita, con il rumore** (`--mode=partite`: 24 partite da 80 colpi, |mediana x| di
  ogni partita, partite oltre 1 m da una parte, errore del centro; seme sbagliato, seme diverso nei due versi, riferimento
  girato, mira tenuta nei primi colpi). Le misure senza rumore (sequenze) o con le partite mescolate (x p50 di tutte insieme)
  nascondono il difetto: nel secondo giro B15 dicevano «meglio» e per partita era peggio.
- **Centro della mira** (`createAimModel`, `AIM`): **invariato dal 29/10** (verifyDev 35, biasDev 12 / commonDev 8, pull
  0,3, drift 0,03). Mira tenuta e riferimento sbagliato (seme della calibrazione, corpo girato) per il centro sono la stessa
  cosa: si distinguono solo da quanto durano. Nel B15 provati e tolti (terzo giro, `docs/b15/audit-colpi.md` §3): isteresi a
  due velocità, seconda verifica del seme, soglie 25°, drift 0,01 (tenevano la mira tenuta senza rumore ma per partita, con il
  rumore, lasciavano più palle da una parte: semi sbagliati 0,96 m ai colpi 21–40 e 0,90 ai 61–80, contro 0,93 e 0,66 del
  centro di prima; seme giusto con l'errore del centro fino a 8,9° contro 4,4°; riferimento girato di 26–32° ancora a 11°
  dopo 60 colpi contro 4°); e una ventina di
  intermedi: il «pull» di un verso più tardo o lento peggiora il seme diverso nei due versi, il «pull» comune o la verifica
  più decisi prendono di più la mira tenuta con dritto e rovescio. Opzione misurata e non adottata: `commonDev` 6.
- **Mira del piatto**: `INTENT.faceSpan` 14 (mira piena a 17°, 10° = 0,5): da −15° a +15° 5,6–6,0 m (prima 3,9–4,2), ma
  20° e 30° cadono nello stesso punto e un grado di errore del centro vale 0,25 m invece di 0,18.
- **Forza**: due pendenze della parte relativa al colpo tipico (`strokePower(peak, ref, gain)`): `relGain` 0,9 per l'esito
  (velocità, profondità), `classGain` 0,6 per il tipo di colpo (`typePower`: `flatPower`, `dropPower`, `lobSoft` sono tarati
  lì, e il tutorial con loro) e per tutte le soglie della forza: colpo super e barra della potenza, schiacciata dal gesto
  (`smashAt`, `SMASH_FROM.power`), colpo potente del motore (stelle e scossa, 0,7), «perché niente super» delle
  diagnostiche (`superStrength(intent, d)`: `SUPER.power` 0,86 è il 10 % più forte dei registri del 29/10). Webcam, CPU e
  registrazioni senza `typePower` (o con `null`): vale `power`. Le diagnostiche registrano `forzaTipo` accanto a `forza`
  quando c'è.
- **Colpo tipico** (`TYPICAL.keep` 24, era 9): il riferimento della forza relativa è la propria scala di gioco; dieci colpi
  forti di fila restano forti (prima la forza tornava a 0,65 dal sesto). Con il colpo tipico che impara scambia 17 colpi su
  400 tra piatto e top spin; su 1200 colpi circa il 7 % dei piatti diventa top spin (spostamento sistematico).
- **Velocità della palla**: nel motore la decide l'altezza a cui deve passare sopra il nastro, non il volo base (che vincola
  solo i colpi morbidi). Altezza con la curva morbidezza^1,5 (`OUTCOME.clearCurve`, su tutti i colpi tranne il pallonetto),
  TOPSPIN morbido fino a 2,5 m (`topClearSoft`), top spin che cresce con la forza (`topSpinPower` 8), tetto del volo base 1,5
  (era 1,2). In cima la velocità non cresce oltre ~124 km/h (altezza minima sul nastro, volo minimo 0,58 s, passi di 0,01 s
  di `flightForClear`). Schiacciata 48 m/s (era 46) perché resti ≥ 1,4 volte il piatto pieno (29/10).
- Effetto dei tagliati: l'effetto laterale va dalla parte del campo in cui sta chi colpisce (`R = p.pos.x >= 0`), non dipende
  dalla mano.
- Test `natpf-colpi-b15.test.mjs`. Il ritmo (`RHYTHM`, 28/10) e le soglie del tipo di colpo non cambiano.

### Mira del telefono: sensibilità dello staff e misura per partita (B16, 08/11/2026; guida `docs/GUIDA_MISURA_MIRA.md`)
- Decisione (d) dell'utente sulla mira più sensibile del B15: «ok ma come lo misuro?». La sensibilità è un'**opzione dello
  staff** nel **pannello dello stand** (Ctrl+Maiusc+K o 3 s sul marchio; pulsante `data-staff="aim"`, un clic passa alla
  successiva: **alta 17°** di base → media 20° → bassa 23°; chiave `natpf-tennis.mira`, `src/natpf/natpf_aim_level.js`),
  **non nelle Opzioni** dove un visitatore potrebbe cambiarla (revisione del B16); il reset del chiosco non la tocca.
  Cosa vuol dire lo dicono l'avviso dopo il clic («Mira del telefono: media (20°) · un po’ meno angolate dell’alta; resta
  salvata», `natpf_kiosk.js` `AIM_HINT`) e il `title` del pulsante, **non un paragrafo nel foglio**: a 1024 × 600 il foglio
  del pannello dello stand è alto 554 px su 555 disponibili, una riga in più porta «Chiudi» fuori vista (successo nella
  prima integrazione del B16, con una nota di tre righe). `tools/e2e/natpf-menu.mjs` controlla foglio senza scorrere e
  «Chiudi» in vista a 1366 × 657, 1024 × 600 e 1280 × 720. Niente percorsi `docs/` nei testi per l'addetto: nel
  programma installato e sul sito quei file non ci sono.
  I gradi sono quelli della mira piena (`natpf_stroke_intent.AIM_FULL`): `faceAimFromDev(dev, full)` usa
  `full − INTENT.faceDead` come scarto; senza `full` vale la base `INTENT.faceSpan` (alta = `faceDead + faceSpan`, prova
  che lo tiene). Arriva a `strokeIntent` con `aimFull` da `natpfSwingToEngine` (telefono di questo computer, P1 e P2 dello
  stesso schermo); tocca solo `intent.face` (tipo, forza, profondità identici). Nella sfida tra due computer dovrebbe
  valere l'opzione del computer a cui è collegato il telefono (il colpo si legge lì; non provato).
- **Misura** (`diag_metrics`: `SIDE`, `sideJudge`, `sideBalance`, `sideTotals`, `gainCompare`, `sideLines`): x del punto
  di caduta calcolato dei colpi del telefono (evento `racchetta`) nel riferimento di chi colpisce (P2: x del campo cambiata
  di segno), servizi, allenamento (riscaldamento compreso), minigiochi e webcam esclusi. Tre misure, due usi:
  - **verdetto** sulle metà del campo (x > 0 / x < 0): **sbilanciata** con almeno il **70 %** in una metà su almeno **20
    colpi** (numeri principali della riga: metà sinistra · metà destra; a parte oltre 1 m a sinistra · al centro · oltre
    1 m a destra), più la |mediana x| per blocchi di 20 colpi, e **|piatto mediano|** (`racchetta.piatto` dei colpi non
    `ricavato`; oltre **0,20** su almeno 20 colpi «riferimento storto: ricalibrare»): servono a **scoprire una
    calibrazione sbagliata**, non a confrontare le sensibilità;
  - **palle angolate** (oltre **2,5 m** dal centro): il guadagno, per **confrontare le sensibilità**; media per
    sensibilità senza le partite storte; `gainCompare` dice se una differenza si distingue dal caso (oltre due errori
    standard, da 5 partite per parte; errore di ogni media = max(deviazione/√partite, √(p(1−p)/colpi))).
  Sensibilità di una partita = quella dei colpi (`racchetta.miraPiena`); se nessun colpo l'ha ma la registrazione la
  conosce, «sensibilità non applicata» (pagina del telefono senza la forma del colpo), mai quella dell'evento `partita`.
  Le partite si separano con l'evento `partita` (un `startNewMatch`, ripetuto con `continua` all'inizio di una parte
  nuova); ogni `racchetta` porta `mano`, `fonte`, `miraPiena` e, se serve, `allenamento`/`minigioco`; la sessione
  `gioco.mira`/`gioco.miraPiena`.
- **Banco** (`scripts/audit/colpi.mjs --mode=lato --runs=400`, persona vera, partite da 40 colpi; mancino identico):
  calibrazione giusta → sbilanciate 1,3 / 1,0 / 1,5 % (alta / media / bassa), riferimento storto 0 su 400 con tutte e tre
  (|piatto mediano| massimo 0,18 / 0,15 / 0,13; con partite da 30 colpi 0–1 %, da 20 colpi 1,5–3 %), palle angolate
  37,3 / 34,0 / 30,9 % ±7,4 punti per partita (±8,3 a 30 colpi); seme sbagliato di ±15° → sbilanciate 40,5 / 37,8 /
  32,3 %, storto 76 / 69 / 57 %, |mediana x| 1,27 / 1,13 / 1,00 m. Lettura: la sensibilità attenua un riferimento
  sbagliato di circa il 10 % di metri per passo e cambia di pochi punti le partite sbilanciate (per vederlo servirebbero
  migliaia di partite); la calibrazione lo cura. Il guadagno alta − media (3,3 punti) richiede circa 80 partite per
  sensibilità (100 a 30 colpi), alta − bassa (6,4) circa 21: con 9–15 partite non si può dire (con 15 la media risulta
  più angolata dell'alta una volta su cinque per caso).
- **Regola della guida**: calibrazione a posto → resta «alta»; partite sbilanciate o storte → ricalibrare; se dopo la
  ricalibrazione restano più di una su cinque, «media» ne toglie solo un poco; il confronto alta/media si fa con circa 80
  partite per sensibilità e la riga «confronto del guadagno».
- Comando per lo staff: `node scripts/audit/lato-palle.mjs <zip o cartelle…>` (parti dello stesso `gruppo` insieme, totale
  di tutti i pacchetti per sensibilità con `sideTotals`, confronto del guadagno). Prove: `natpf-mira-sensibilita.test.mjs`
  (anche il pulsante del pannello dello stand), `natpf-mira-lato.test.mjs`, nel browser `tools/e2e/natpf-mira-lato.mjs`
  (il percorso della guida).

### Decisioni dell'utente sull'audit B16 e tappa 1 (B18.1, 10/11/2026; documenti in `docs/b18/`)
- **Ogni opzione o livello nuovo va detto all'utente con il percorso per accenderlo** («dimmi sempre come attivarli»).
- **Formato in fiera** (punto decisivo sul 40-40, servizio che passa come nel tie-break: A, B B, A A…): opzione dello staff
  **spenta di base**, nel pannello dello stand (Ctrl+Maiusc+K o 3 s sul marchio NATPF → «Formato in fiera»), salvata in
  `localStorage` `natpf-tennis.formatoFiera`; sul web/LAN anche `?formato=fiera` / `?formato=classico` (solo per quella
  pagina). Con l'opzione accesa «al meglio di 5» diventa al meglio di 3; nella sfida tra due computer decide l'host
  (regola negli snapshot). La scelta del menu resta separata dal valore in partita (`gamesToWinChosen`). Voce: nessuna clip
  «deciding point», si usano «Match Point»/«Game Point». `docs/b18/r4-formato-fiera.md`.
- **«Nuovo giocatore»** (fine partita, risultato dei minigiochi, pannello dello stand): azzera nome, tutorial visto (anche
  il corto), calibrazione, colpo tipico, prototipi, riferimenti di forza, mano, colpi speciali imparati e record di oggi di
  «Ospite», **senza scollegare il telefono** (niente `link.forget`). Livello e formato restano. Record, medaglie ed
  esperienza per nome e per giorno. Il reset del chiosco toglie le stesse cose (in più scollega il telefono, come prima).
  `natpf_new_player.js`, `docs/b18/r1-fine-partita-e-visitatori.md`.
- **Motore (R2)**: stanchezza che si ricarica tra i punti e riparte da zero a ogni partita; in risposta al servizio palla
  «alta» solo da 2,3 m e mai schiacciata con un gesto che sale (le palle del lanciapalle non sono risposte); servizio
  giudicato sul proprio servizio abituale (primi 3 imparati), più forte mai più lento, «Gran servizio» sulla propria forza
  (a freddo 0,75, al massimo 0,9); palla corta solo con gesto nettamente morbido (`dropSoft` 0,28, `dropDeepRise` −0,4 per
  la presa a racchetta); «palla passata» giudicata dove era la palla al gesto (latenza ≥ 0); risposta difensiva della CPU a
  Pro. `audit:legend` 69/69. `docs/b18/r2-motore-piccolo.md`.
- **Scritte e istruzioni (R3)**: «Fuori/In rete · troppo presto/tardi» dal primo rimbalzo previsto con la fisica (non dal
  bersaglio), telefono = computer (anche il P2 nello stesso schermo), «Punto avversario» solo a punto finito; istruzioni del
  servizio sul grande schermo con conto per chi serve; Precision e Combo per principianti; due misure nuove in diagnostica
  (variazione del gesto, tempo dal rimbalzo) con `docs/b18/misure-con-persone.md`.

### Tappa 2 gruppo 1 e stesso schermo (B18.2, B20; 11/11/2026, versione 2026-11-11.1)
- **Lavoro e costi**: l'utente vuole risposte sintetiche e bada ai costi, ma non vuole lavoro superficiale: un agente per
  blocco, **revisore indipendente** prima dell'unione, correzioni fatte dallo stesso agente (riprende il suo contesto).
  I limiti d'uso (5 ore e settimanale) fermano gli agenti: le modifiche restano nelle worktree, si riprende con un messaggio
  all'agente. Un workflow ripreso con `resumeFromRunId` riusa i risultati solo fino alla prima chiamata nuova: per
  riprendere due tracce parallele conviene uno script nuovo che legge i risultati dal `journal.jsonl`.
- **Servizio contro la CPU (D11)**: personaggi fermi a ogni servizio e a fine punto (`_natpfStandStill`); la risposta della
  CPU dipende dal servizio ricevuto (velocità vera, strettezza, tempo), `natpf_skill.SERVE_WEIGHT` per livello (**ogni
  livello nuovo contro la CPU deve avere la sua riga**); lettura in ritardo del servizio forte e angolato. Banco
  `npm run audit:serve`. A Casual la base dell'errore in risposta è stata alzata (0,135 → 0,15, `lateBase` 1) per
  compensare gli ace «regalati» spariti: scelta dell'agente, da confermare con l'utente.
- **CPU che sbaglia per la pressione (D1, D9)**: l'errore dipende da allungo, corsa e (a Casual) palla veloce, non dalla
  lunghezza dello scambio (dal B42, con lo scambio caldo acceso di base, dal 20° colpo sì: §Scambi lunghi); a Pro la palla oltre 2,5 m è letta fino a 0,19 s in ritardo e le corse lunghe stancano la CPU
  (`cpuErr`, `cpuWide`, `cpuFatigue` in `SKILL_LEVELS`); spente nel 1v1 tra persone. Banco
  `scripts/audit/cpu-pressione.mjs`. **Decisione dell'utente (11/11): Pro resta com'è** anche se «amatore» scende dal 76 al
  62–64% dei game e gli scambi si allungano (la partita tirata per tutti la darà il livello Evento); scartata l'opzione
  della CPU che si stanca prima (medio all'87%, fuori dalla fascia 70–85).
- **Stesso schermo (B20, decisioni dell'utente sull'audit B19)**: chi batte per primo = **Sorteggio** di base (pagina
  «Partita» dello stesso schermo → «Altre impostazioni» → «Batte per primo»); **Formato in fiera** a tre valori nel
  pannello dello stand (No · Solo stesso schermo · Sì), di base **Solo stesso schermo** (il vecchio `0` salvato diventa
  «Solo stesso schermo»: chi vuole il classico sceglie «No» una volta); **Scambio che si scalda** = opzione dello stand,
  spenta di base (dal 10° colpo la palla accelera per tutti e due; il tagliato resta tagliato; **dal B42 acceso di base in
  tutti i modi, dal 20° colpo**: §Scambi lunghi); **Rivincita** dai telefoni
  (parte quando l'hanno toccata tutti e due). Non voluti dall'utente: tempo massimo, aiuto per il più debole, «chi vince
  resta». Il Player 2 ha risposta al servizio, schiacciata ed effetto laterale del tagliato come il Player 1 (vale anche per
  il P2 della sfida tra due computer). `docs/b20/tappa-a.md`.
- **Video generati (B21)**: l'utente ha accettato un trailer generato e clip di gameplay **sfocate** come sfondo del
  tutorial; resta valida la regola del 28/10 per le dimostrazioni dei gesti (animazione 3D e foto). I video si generano da
  fotogrammi veri del gioco (SHOTS=1 di `tools/e2e/natpf-rally.mjs`), senza audio. Tetto di spesa deciso dall'utente caso
  per caso (120 crediti Higgsfield l'11/11, spesi 86).
- **Repository pubblico dall'11/11/2026** (scelta dell'utente per avere le GitHub Actions gratuite: con il budget a 0 $ i
  minuti inclusi erano finiti e le corse restavano in coda senza partire). Conseguenze: **mai** mettere chiavi, token,
  indirizzi e-mail o dati personali nei file o nei messaggi di commit; i segreti di R2 restano solo nei Secrets di GitHub.
  Una corsa rimasta in coda non riparte da sola dopo lo sblocco: rilanciare con workflow_dispatch.


## Aiuto al più giovane nello stesso schermo (decisione dell'utente del 12/11/2026)
- «Non voglio che nessuno abbia un vantaggio di punti, anzi voglio solo che il vantaggio si traduca nel gameplay»: mai
  punti regalati (niente 15-0 o 30-0); l'aiuto è solo di gioco e va dichiarato a schermo. Variante in gioco: `HELP.G` in
  `natpf-tennis/src/natpf/natpf_duo_rules.js` (margine sul tempo, palla un po' più lenta verso il più giovane, colpo più
  in fondo). Obiettivo di taratura: bambino contro adulto medio circa 40%, mai oltre il 50%.

## Telecomando dello staff e schermo del gioco (B27, 12/11/2026)

Richiesta dell'utente allo stand: gioco sul ledwall 2×2 (1024×1024, «Estendi») senza OBS; un telefono dello staff
come telecomando, «installato una volta per tutte», che copra tutti i casi. Dettagli e matrice: `docs/b27/telecomando.md`.
- **Il foglio del telecomando è sul ledwall, lo vede il pubblico**: QR e codice non bastano e valgono solo a foglio
  aperto (indirizzi temporanei `telecomando-abbina-…` e `telecomando-codice-…`, 5 minuti dall'apertura, un tentativo
  per collegamento). Chi li presenta aspetta **«Conferma» sul computer** con lo stesso numero di tre cifre: solo con un
  clic o un tasto veri (`event.isTrusted`), mai dal telecomando. Dopo l'abbinamento il foglio non mostra QR. Ogni cosa
  nuova messa in quel foglio va pensata come pubblica.
- **Ruolo separato dalla racchetta**: indirizzi `telecomando-…` (la racchetta `racchetta-tel-…`), chiave del QR `tc`
  (la racchetta `s`), hello con `role:'remote'` preteso dal gioco e rifiutato dalla racchetta (`link.js`). Il
  telecomando non manda mai sensori né colpi (`REMOTE_COMMANDS` non ha comandi di gioco).
- **Abbinamento persistente, chiave che non viaggia**: indirizzo fisso e chiave nascono alla conferma, restano in
  `localStorage` del gioco (`natpf-tennis.telecomando`) e del telefono (`natpf-telecomando`), cambiano a ogni
  abbinamento confermato e con «Scollega». Alla ripresa prova reciproca HMAC-SHA-256 (`crypto.subtle`), prima il gioco
  poi il telefono; senza https niente ripresa (nessuna strada in chiaro). Il gioco ascolta sull'indirizzo fisso solo se
  abbinato (senza abbinamento nessun collegamento: nessun effetto sul web). Un solo telecomando.
- **Il telecomando non apre finestre di Windows né link**: `NO_REMOTE` in `natpf_remote.js` (confirm, salvataggi,
  `target=_blank`, «Conferma»). Chi aggiunge un `confirm()` nel gioco lo aggiunge lì (lo controlla un test).
- **In campo frecce e OK spenti** (la tastiera muove il giocatore e ↑ lancia la palla); Indietro = pausa. Nel tutorial
  dei gesti e nella lezione ↑ ↓ spente (arriverebbero al motore). Fuori dal campo
  i comandi sono gli stessi tasti della tastiera (menu, guida, tutorial, calibrazione dello schermo, lezione) o il fuoco
  tra i pulsanti dello strato aperto (pausa, pannelli, fine partita, nome). Strati e regole: `natpf_remote_map.js`
  (puro, provato); ogni schermata nuova del gioco va aggiunta lì e nella matrice.
- **Monitor del gioco**: domanda all'avvio con ≥2 monitor e nessuno scelto (o salvato assente e nessun monitor con la sua
  misura); proposta il monitor quadrato, poi il più grande non principale; 30 s (o «Decidi tu») e vale la proposta: si
  salva solo se non c'era nessuna scelta; con un monitor salvato che manca vale per quell'avvio e la scelta resta
  (`displayAnswer`); un clic salva sempre. La misura del monitor si salva con la scelta (`desktop-app.json`: `display`). Dalla pagina:
  `window.natpfDesktop.displays` (preload v3). Il pannello dello stand mostra «Schermo del gioco» solo con il ponte.
- **Pannello dello stand senza posto**: le voci nuove vanno nella riga in basso (`staff-actions`), non nella griglia
  (tre file: «Chiudi» in vista a 1024 × 600, 1366 × 657 e 1024 × 1024).

## Processo di lavoro con gli agenti (decisione dell'utente del 12/11/2026, 23:20 UTC)
- «Il revisore indipendente magari serve alla fine, ottimizza i processi»: per una serie di blocchi un agente per blocco
  senza revisore, consegna dopo ogni blocco, e **un revisore indipendente solo alla fine della serie** sul codice unito.
- Al più due agenti insieme sulla macchina da 4 processori; non mandare messaggi a un agente di un workflow mentre gira
  (ne nasce una seconda copia che lavora sugli stessi file): per cambiare il compito fermare e rilanciare.
- Dopo un limite d'uso: rilanciare lo script del workflow facendolo continuare nella worktree esistente (senza
  `isolation: 'worktree'`), e far unire prima il ramo principale aggiornato se nel frattempo è andato avanti.

## Decisioni dell'utente del 13/11/2026 (revisione finale della serie B23–B33)
- Classifica delle partite: prima le partite vinte, poi le perse (dentro ciascun gruppo per punteggio).
- Velocità dei colpi: km/h veri della palla (× 3,6), stessa scala per servizio e scambio; il «colpo più veloce» di fine
  partita conta solo colpi finiti in campo.
- Leggenda e salita a rete: la proposta «a Leggenda chi gioca non sale a rete da solo dopo un attacco» (B34) è stata
  **tenuta da parte** (revert `e5fa4bd`) e al collaudo del 13/11 l'utente ha detto «resta com'è»: oggi la salita
  automatica del B31 vale a **tutti** i livelli, Leggenda compresa (`natpf_net_play.js` `approachOf`, nessuna eccezione).
- Scritte «in corsa / in allungo»: solo con la corsa forte.


## Decisioni B37 (13/11/2026, collaudo dell'utente, seconda parte; documento `docs/b37/collaudo-13-11-bis.md`)
- **Il verdetto «Fuori» / «In rete» non si dice mai prima che la palla tocchi terra o la rete** («è brutto che tu anticipi
  la palla che va fuori»). Il gioco sa già al colpo dove cadrà la palla (`natpf_stroke_outcome.strokeOutcome`,
  `ball.targetLanding`), ma in partita (`defersVerdict`: fase `RALLY`, non dimostrazione, allenamento, minigiochi né
  scambi di prova) `natpf_shot_feedback.js` tiene il verdetto in `verdict` e al colpo mostra solo cose neutre (lampo
  bianco, etichetta «Colpita», telefono `wait`: nome del colpo e vibrazione breve). Il verdetto arriva con
  `natpfUi.shot.settle(winner, why)`, chiamato all'inizio di `game_engine._awardPoint` (motivo `Out` / `Net`): scritta,
  anello rosso dove la palla è caduta, etichetta del gesto e telefono (`late`) insieme al punto. Sul computer del Player 2
  della sfida tra due computer anche con la scritta del punto che arriva dall'host (`settle(null, why, { remote: true })`).
  Palla ripresa al volo, punto interrotto, menu o moviola: il verdetto si butta (`update`, `VERDICT.maxWait` 6 s); palla
  prevista fuori che cade dentro: al primo rimbalzo l'esito in campo (`_settleIn`). Chi aggiunge un segno dell'esito al
  colpo lo fa passare da `shot.shown(q)` / `shot.phoneQuality(e, q)`. Allenamento, minigiochi e scambi di prova restano
  con l'esito subito (fa parte della lezione).
- **Chi serve** (B37.1, dopo il riscontro dell'utente del 13/11 sera: «il triangolino in alto è orribile, meglio la
  casella tonda che usavi prima "al servizio"»): **niente gemma né altri segni 3D sopra la testa**. Sopra chi batte c'è
  la casella gialla tonda «Al servizio» del B35b (fondo `--hud-ball`, scritta `--hud-navy` in corsivo maiuscolo, bordo
  scuro di 2 px, angoli tondi di `natpf-round.css`): 14 px fino a 1280×720 e nelle aree strette, più grande sugli schermi
  grandi (`clamp(14px, min(1.09cqw, 1.94cqh), 24px)` in `natpf-hud.css`, margini e bordo in em: 21 px a 1920×1080). Il
  suo fondo è un punto del mondo (`natpf_serve_marker.tagPoint(actor)`, lo stesso per tutte le camere: motore, due metà
  dello stesso schermo, computer del Player 2): al centro di chi batte di lato, `SERVE_MARK.tagGap` (0,12 m) sopra la sua
  parte più alta e **alla sua profondità** (`ahead`: con Lob & Drop la racchetta alzata sta 0,3–0,8 m davanti, verso la
  rete, e dalla camera alta dietro chi batte una cosa più avanti sale sullo schermo: con il punto sopra il centro la
  racchetta toccava la casella). La cima conta **solo le mesh visibili** (`measureTop`: con Lob & Drop in 3D il tennista e
  la mascotte costruita nel codice restano nascosti nella radice e sono più alti: contandoli la casella stava mezzo metro
  sopra la testa); per le mesh rigide vicine alla cima il vertice più alto vero (il riquadro di un telaio inclinato ha il
  centro più indietro del bordo in alto), per quelle con la pelle il loro riquadro nella posa di adesso (~3 ms, solo la
  prima volta). Si misura quando cambiano modello, aspetto o modello 3D, poi per `SERVE_MARK.settle` (1,2 s di gioco: un
  giro della racchetta che oscilla e della testa che dondola, fino a 14 cm) si tengono al massimo, ognuna per conto suo,
  cima e profondità delle mesh rigide con le matrici dell'ultimo disegno; poi resta ferma (la casella non sobbalza).
  In prima persona niente casella sopra di sé (come nel B35b). A terra resta il riquadro di servizio colorato
  (`natpf_serve_marker.js`, 5 mesh senza luci né ombre, nella scena: si vede nelle due metà e sui due computer):
  `serviceBox(server, deuceSide)` deve restare il riquadro dove il motore manda davvero il servizio (`_executeServeHit`,
  provato con 24 servizi veri).
- **Segnale del momento giusto spiegato**: le prime `CUE_HINT.balls` (3) palle di ogni partita in cui l'anello compare,
  scritta in alto al centro «Colpisci quando il cerchio diventa verde» (stesse parole nella guida e nelle Opzioni); si
  rivede con una partita nuova e con «Nuovo giocatore» (`resetHint`). Quando è acceso non cambia.
- **Pannello dello stand dal programma Windows**: F9 da solo (processo principale, `before-input-event`, anche a schermo
  intero) e la voce del menu NATPF «Pannello dello stand (F9)»; canale `natpf:staff-panel` solo verso la finestra del
  gioco con una pagina del proprio server, ponte del preload `window.natpfDesktop.staffPanel.onToggle` (versione 5).
  Ctrl+Maiusc+K e 3 s sul marchio restano; nel browser F9 resta del browser.
- **Prove nel browser a sorteggi fissi** (per esempio `natpf-lob-drop`: `Math.random` con seme da quando si apre la
  pagina): ogni oggetto three.js creato prima dei personaggi consuma sorteggi per il proprio nome (UUID) e cambia il
  primo battito delle palpebre dei personaggi (`player_facial_fx`: `blinkTimer = 2.6 + Math.random()*1.6` quando nasce il
  personaggio), che sorteggia ancora durante la partita: la sequenza si sposta e le partite a seme fisso cambiano anche
  se il gioco non cambia (scoperto chiudendo il B37: la gemma e il riquadro di chi serve erano 9 oggetti nuovi; dal B37.1
  la gemma non c'è più e gli oggetti nuovi sono meno: la prova regge lo stesso). Nelle
  prove si mettono le palpebre uguali prima del seme (`play()` di `natpf-lob-drop`), come il disegno «a vuoto» dello
  stesso schermo.

## Decisioni dell'utente del 13/11/2026 (pomeriggio): stand, modalità fiera, gioco

- Precisione dei colpi dal telefono dopo B35a: «direi bene» (collaudo con la 2026-11-13.9).
- Scambi troppo lunghi: dal 20° colpo colpi forti e speciali sempre più probabili per tutti e due i lati, perché lo
  scambio porti a un risultato (B42).
- Durante la partita meno testi vicino al tabellone: niente righe «Formato veloce» o «al meglio di tre», al più
  un'etichetta nel tabellone (B43).
- Fine partita: card della partita con trofei (proposta v2 sulla tavola di design) e personaggi 3D animati per il
  giocatore 1 e 2 (B40). «Ricalibra» a partita in corsa resta com'è; i tre riquadri di fine partita vanno bene.
- Modalità fiera (B41): telefoni dello staff abbinati una volta e sempre collegati; per ogni visitatore scambi di prova
  (calibrazione «Giocando»); contro la CPU batte sempre il visitatore; visitatori numerati da soli («Visitatore 12»);
  «Sono pronto» sul telefono e partenza automatica quando sono pronti tutti.
- Stand: solo il ledwall e il solo mouse dello staff (B38 tastiera a schermo, B39 stand con il solo mouse).


## Decisioni dell'utente del 13/11/2026 (sera, ripresa)

- **Domande all'utente solo con lo strumento delle domande a scelta** («se devi farmi domande usa AskUserQuestion»): mai
  domande aperte nel testo della risposta.
- **B36 · direzionalità** (piano in `docs/b36/piano-direzionalita.md` §0): con «Direzione dei colpi: Nuova» decide la
  **cima del telefono** (il momento del colpo sposta di circa 1 m); **palle corte e volée accese come oggi** (cambia la
  richiesta del mattino «all'inizio niente palle corte e volée»); **fuori come nel tennis vero** girando troppo, anche con
  un colpo pulito; si insegna con **una riga nella pagina «Pronto per la partita»**; si prova con **giornate intere** con
  «Nuova» allo stand e il confronto nel registro; si parte con **B36.0 (solo misure) dopo B43**. «Classica» resta di base.
- **B40 · fine partita v2**: la card della tavola (riga «v2», https://claude.ai/artifact/PMb2Gg3ZiakcHuqynZ2pJL) **va bene
  così**, con i personaggi animati. Animazione in loop dei personaggi scelti (Classici o Lob & Drop): **solo nella fine
  partita**, movimento **esultanza** (chi vince salta e alza la racchetta, l'altro applaude), **dentro il B40** (compito in
  `docs/coda/B40-fine-partita-v2.md`).
- **Scritta grande del punto mezzo secondo dopo l'atterraggio** (domanda a scelta dopo B37): prima si vede la palla che
  cade (anello rosso del fuori), poi «Punto della CPU / Punto per …»; il verdetto (punteggio, «Fuori», telefono) resta
  all'atterraggio. Compito nel B43 (`docs/coda/B43-tabellone-e-pannello.md` punto 3).

## Scambi lunghi: scambio caldo acceso di base (B42, 13/11/2026; `docs/b42/scambi-lunghi.md`)
- Richiesta dell'utente (13/11, dopo la 2026-11-13.9): dopo 20 colpi di fila colpi forti e speciali via via più probabili,
  perché lo scambio porti a un risultato e la partita sia più veloce. Fatto con lo «Scambio che si scalda» del B20
  (`natpf-tennis/src/natpf/natpf_hot_rally.js`), ora **acceso di base in tutti i modi** (CPU a ogni livello, stesso
  schermo, sfida tra due computer decisa dall'host e mandata al P2 nello snapshot, webcam di chi gioca da solo), **non**
  con la webcam per due (lì il P2 ha le regole vecchie). Si spegne dal pannello dello stand («Scambio che si scalda»: Sì ·
  dal 20° colpo / No; chiave `natpf-tennis.scambioCaldo`, `0` spento; senza valore acceso; vale dalla partita dopo).
- **Dal 20° colpo** (il servizio è il 1°), uguale per i due lati: colpi normali più bassi, carichi e veloci (anche la
  CPU), colpo super più facile (fino alla «palla calda» dal 23°), CPU che attacca e sbaglia di più, Leggenda che chiude
  prima, pressione in più su chi gioca. Valori in `HOT_RALLY` (from 20, lead 1, full 10, maxHeat 2, step 0,035, min 0,58,
  netGap 0,16, spin 10, super 0,14/0,3/0,1/0,5/0,5, cpuAttack 0,25, cpuErr 0,02, press 0,35, pressMin 0,4, legendFrom 20,
  legendHard 24, legendQ 0,1). Prova di valori senza toccare il gioco: `scambi-lunghi.mjs --hot='{…}'`.
- **Prima del 20° colpo, e spento, il gioco è identico alla base** colpo per colpo (impronte di 13 partite:
  `scambi-lunghi.mjs --tracce`; test `natpf-b42-scambi-lunghi.test.mjs`). Le impronte di altri banchi cambiano dopo il
  primo scambio caldo (cambia il sorteggio): per confrontare con la base usare `--caldo=no` o `natpfHotRally = false`.
- Lo scambio caldo si decide in `startNewMatch`: una prova che mette in campo uno scambio senza avviare una partita lo
  trova `undefined` (spento).
- Effetti misurati con i giocatori simulati (persone vere non provate): punti oltre 30 colpi contro la CPU quasi spariti,
  partite più corte, punti vinti per livello quasi uguali; contro la Leggenda i profili forti vincono circa 5 punti su 100
  in meno (tennista 33,6 → 28,1%, preciso 38 → 32,4%; criteri di `audit:legend` tutti rispettati). Bambino contro adulto
  medio nello stesso schermo 39–44% delle partite (sotto il 50% deciso il 12/11). Banco: `scambi-lunghi.mjs` (due serie
  di semi; `--b25`, `--semi`); risultati in `natpf-tennis/scripts/audit/b42/risultati/`.
- Due scritte in alto al centro contro la CPU: il segnale del momento giusto del B37 (`#natpf-cue-hint`, prime 3 palle
  con l'anello di ogni partita, a `clamp(48px, 14cqh, 170px)` dall'alto) e lo scambio caldo (`#natpf-hot-rally`, dal 20°
  colpo, sotto i tabelloni). Nel gioco non compaiono insieme (il segnale si cambia solo dalle Opzioni del menu) e, forzate
  insieme, restano 36 px tra le due a 1280 × 720 e 53 px a 1920 × 1080 (sonda dell'unione B42 + B37, 13/11). Chi sposta
  il tabellone o una delle due scritte (B43) le ricontrolli insieme.
- Prova `natpf-leggenda`, verifica dell'allungo: il «posto normale» del centro del piatto è una mediana unica degli
  impatti normali che mescola dritto (circa 0,53 m dal corpo) e rovescio (circa 0,78 m), quindi va da 0,56 a 0,77 m
  secondo il miscuglio e la verifica degli allunghi in corsa fallisce a caso, con e senza il B42 (documento B42, §7).
  Prima di cercare la causa nel gioco, confrontare con il riferimento per lato.

## Decisioni B43 (13/11/2026; documento `docs/b43/tabellone-e-pannello.md`)
- **Tabellone senza righe sotto** (richiesta dell'utente: «Formato veloce toglilo, al meglio di tre toglilo, magari metti
  etichetta sullo scoreboard»): niente sottotitolo (formato in parole, «Parità», «Vantaggio …») né riga «Formato veloce»
  del B35. **Una sola etichetta tonda dentro il riquadro** (`natpf_scoreboard.scoreTag`, `.sb-tag` in `natpf-round.css`):
  il formato corto («1 GAME», «AL MEGLIO DI 3/5», azzurro `#4DD7FF`); al 40-40 del formato in fiera «PUNTO DECISIVO» rosa
  `#FF4D94`. Parità e vantaggio li dicono le caselle (40 · 40, AD) e la scritta grande del punto. Formato intero e scritta
  del momento restano nel testo per lo screen reader (`.sb-sr`, `data-sb-format`, `data-sb-label`: le prove li leggono
  lì). Il servizio che passa ogni due punti lo dice il banner d'inizio (una volta), poi la pallina e «Al servizio». Chi
  aggiunge un testo vicino al tabellone lo mette nell'etichetta o lo toglie: niente righe nuove sotto il riquadro. Il
  riquadro con l'etichetta è alto circa 5 em di `--sb` (a 720p 43–154 px): «In attesa di Player 2», «Scambio caldo» e le
  istruzioni del servizio nello stesso schermo usano ancora la formula di prima (4,8 em + 1,5 × il sottotitolo), che
  ora lascia qualche px in più.
- **Scritte in alto contro il tabellone** (misurate insieme, forzate, a 1920×1080, 1280×720, 1024×600, 720×720,
  1920×540): nessuna tocca il riquadro o l'etichetta. Il segnale del momento giusto (B37) nelle aree fino a 800 px di
  larghezza sta sotto il tabellone (`@container natpf (max-width: 800px)` in `natpf-hud.css`): a 720×720 ne copriva il
  bordo destro. Lì, forzato insieme a «Scambio caldo», lo toccherebbe: nel gioco non compaiono mai insieme (B42). Le
  istruzioni del servizio contro la CPU a 720×720 sfiorano l'angolo in basso a destra del riquadro (circa 12 px, come
  prima del B43): non spostate, scendendo coprirebbero il campo lontano e il riquadro di servizio.
- **Fogli dello staff = pausa**: pannello dello stand, foglio del telecomando dello staff (anche mentre si apre:
  `remote.opening`) e diagnostica fermano la partita come la pausa (`natpf_ui.staffOpen()` in `_syncPause`; anche scambi di
  prova, allenamento, minigiochi) e alla chiusura riprende. Chi aggiunge un foglio per lo staff lo conta in `staffOpen` e
  chiama `_syncPause` all'apertura e alla chiusura. Z-index: pannello e telecomando 250, sopra pausa e fogli (60),
  tutorial (70), diagnostica e intro (200); sopra di loro solo la calibrazione dello schermo (300) e gli avvisi (320).
  Esc chiude prima i fogli dello staff (`natpf_lobby._key`). Diagnostica aperta dalla pausa (anche Maiusc+D a pausa
  aperta): alla chiusura si torna alla pausa (`diag._back`, dimenticato da `backToMenu`); si registra giocando con il
  pannello chiuso.
- **Conferma in due clic** (`natpf_confirm.js`, `TwoStep`, niente `confirm()` di Windows): primo clic arma («Sicuro? Clicca
  ancora», rosa), il secondo vale solo da 0,45 s a 5 s dopo (il doppio clic non basta). In partita: «Nuovo giocatore»,
  «Classifica a schermo intero», «Telefono: Scollega» (con un telefono collegato); sempre: «Torna al menu» della pausa.
  Solo i clic: le chiamate dal codice (`run()`, chiosco, telecomando con la sua conferma sul telefono) restano dirette.
- **Scritta grande del punto 0,5 s dopo** l'atterraggio (`POINT_BANNER_DELAY`, tempo del gioco, `_natpfPointBanner`):
  punto, game e partita, anche sul computer del Player 2; verdetto, punteggio, voce, telefono e messaggio al P2
  all'atterraggio; pausa tra i punti invariata; schermata finale 1,8 s dopo la scritta della partita. Chi aggiunge una
  scritta del punto la fa passare da `_natpfPointBanner` (le prove che misurano i tempi: `natpf-fuori-vero`).
- **Mondo di prova** (`test/ui-world.mjs`): anche `#natpf-remote` parte nascosto, come nella pagina vera (aperto ferma la
  partita).
- **Servizio senza riquadro di testo** (13/11 notte, domande a scelta): via «Premi ↑ o W: lanci la palla» / «Alza il
  telefono…»; al suo posto una piccola icona di telefono che sale con la palla, in loop, accanto a chi batte, senza
  scritte, solo ai primi 2 servizi di ogni giocatore nuovo (torna se non lancia per qualche secondo). Compito
  `docs/coda/B44-servizio-animato.md`.
- **Nomi con la tastiera a schermo** (richiesta ripetuta il 13/11 notte): è il B38, il prossimo blocco libero.

## Telefoni dello stand e «Sono pronto» (B41 prima parte, 13/11/2026; `docs/b41/modalita-fiera-1.md`)
- **Posti fissi**: Telefono 1 = `ui.phone` (Player 1, contro la CPU e a sinistra), Telefono 2 = `engine.natpfPhone2`
  (Player 2, a destra). Con la modalità fiera (`natpf-tennis.fiera` = `1`, oppure `?stand=fiera` per le prove;
  `?stand=normale` la spegne per la pagina; `?formato=fiera` è il formato veloce, un'altra cosa) un posto abbinato è un
  **telefono dello stand** (`NatpfPhoneRacket.standSlot`, `useStand`): `link.js` con `stand`, niente QR pubblico
  (`pairingUrl` null), in ascolto all'avvio. Un posto non abbinato resta la racchetta normale con il QR.
- **Abbinamento e ripresa come il telecomando** (`stand-pairing.js`): QR `#sp=racchetta-stand-abbina-…&k=…` solo a foglio
  aperto (5 minuti, un uso), numero da confermare con un clic vero (`NatpfFiera.confirm(slot, ev)` vuole
  `ev.isTrusted === true`), indirizzo fisso `racchetta-stand-…` e chiave salvati (`natpf-tennis.stand.p1|p2` sul computer,
  `natpf-racchetta-stand` sul telefono), ripresa con la prova reciproca HMAC (`standProof`: nomi «stand-game» e
  «stand-phone», mai scambiabili con quelli del telecomando). La chiave non viaggia mai dopo la conferma. Riabbinare
  cambia indirizzo e chiave (`bye replaced` al telefono di prima), «Scollega» li butta (`bye unpaired`), la stessa
  chiave in due schede ferma la prima (`bye other`). Un `deny` o un `bye` arrivato **prima** della prova del gioco non
  fa dimenticare niente al telefono. Hello separati: `role: 'stand'` rifiutato dalla racchetta normale e dal
  telecomando; la racchetta normale rifiutata dal posto dello stand.
- **Indirizzo ancora occupato** dopo un riavvio (`unavailable-id`/`id-unavailable`): si riprova ogni `STAND.idRetryMs`
  (3 s) finché il server lo libera, come `remote-link.js`.
- **Pagina del telefono dello stand**: riprova senza fine (1–6 s) e subito su `online`, `pageshow` e ritorno in primo
  piano; la racchetta normale resta a 10 tentativi (dal B45.1 solo via internet: in LAN anche lei senza fine). Il pezzo di `racchetta.js` tra `async function connect(){` e
  `// messaggi che valgono solo se arrivano subito` gira nella sandbox dei test (`phone-reconnect`, `stand-phone`):
  lì dentro solo variabili che la sandbox ha, gli aiuti dello stand vanno **dopo** quel commento.
- **Telefono dello stand = tutorial visto** (`tutorialSeen` vero); il chiosco non lo scollega e non lo conta come
  visitatore presente. Il segno dei sensori confermato si salva sul telefono (`as`) e non si vota più (`standSignStep`).
- **«Sono pronto»** (`natpf_ready_go.js`, anche fuori dalla fiera): solo sulla pagina «Pronto per la partita» (passo
  `match`) contro la CPU e nello stesso schermo con i telefoni. Offerta con `offerNext('Sono pronto', { rd: 1, me, tx })`
  (pagine del telefono di prima: «Avanti ›» con la stessa scritta, funziona); un tocco conta solo con la nostra offerta
  (`nextExtra.rd`). Conto di 3 s (`createCountdown`), annunci con `ev count` come lo stesso schermo; a zero lo stesso
  «Gioca». Il tocco si perde se il telefono è scollegato, ha lo schermo spento, non è pronto, o ha i sensori fermi da
  almeno 0,7 s **per almeno 0,3 s di fila** (il computer fermo un attimo fa sembrare fermi tutti i telefoni). Esc con il
  conto in corso lo ferma (`NatpfLobby.back`). Chi offre un pulsante al telefono con `offerNext` non deve togliere
  quello di «Sono pronto» (si toglie solo se `nextExtra.rd`).
- **In fiera contro la CPU batte sempre il visitatore** (decisione del 13/11): regola pura `fairServer` in
  `natpf_fiera.js`, da collegare alla pagina della fiera (B41.5).
- **Prove nel browser**: un fotogramma intero ridisegnato (`__render`) a 1920 × 1080 nel Chromium senza scheda video ferma
  la pagina per secondi; oltre 10 s (dal B45.1; prima 5) i telefoni cadono (controllo di vita di `link.js`), come deve. Nelle prove dei tocchi
  e dei conti alla rovescia niente `__render` (`tools/e2e/natpf-fiera-telefoni.mjs`).

## B36.0 · Misure della direzione dei colpi (13–14/11/2026; documento `docs/b36/misure-b36-0.md`)
- **Registro, formato delle righe 2**: campi `pf` (piatto della cima, solo telefoni con la forma), `dv` (scarto della cima
  in gradi), `tu` (tempo in finestre, tempo vero), `rx`/`rz` (primo rimbalzo vero), `fu` (fuori al rimbalzo vero per
  l'arbitro del motore), `nr` (regola nuova, dalla B36.1), `zp` (zona di Precision 0–9) nella riga «colpo»; `dir` (modello
  della direzione) nelle righe «partita» e «minigioco». Le due copie (`registro_formato.js`, `cloudflare/registro-worker.js`)
  restano uguali (test). Chi aggiunge campi li mette tutti insieme in fondo a CAMPI, alza il formato e scrive i passi per
  ricaricare il Worker: un Worker di prima **accetta** le righe nuove togliendo solo i campi che non conosce (il gioco non
  le tiene in coda); il riassunto avvisa se il formato è nuovo e i campi mancano.
- **La riga «colpo» della racchetta aspetta il primo rimbalzo** (aggancio `_spawnBounceRing`, che il motore chiama prima di
  contare il rimbalzo) e si scrive allora o appena la palla non può più rimbalzare; `t` e `n` restano quelli del colpo.
  La regola del fuori è copiata da `game_engine.js` (`registro_registratore.LINEE`, test sul testo del motore): se
  l'arbitro del motore cambia, cambia anche lì.
- **Modello della direzione**: `natpf_direction.js` (`dirModelOf(engine)` legge `engine.natpfDirModel`, oggi mai scritto:
  «classica»; colpo con la regola nuova = esito con `rule: 'nuova'`). La B36.1 riempie questi nomi senza cambiare il
  registro. Niente campi nuovi in `out.racket` dei banchi: entra nelle impronte (b37, fine partita).
- **Giocatori simulati**: `scripts/audit/b36/simulati.mjs` (`cimaSimulata`: scarto della cima dallo stesso sorteggio del
  piatto, senza tetto; `contaColpo`: riga `[B36] … su N` alla fine di ogni banco, sull'uscita degli errori). Profili nuovi
  solo in fondo agli elenchi (i banchi delle impronte prendono i primi tre profili del telefono). Impronte leggere della
  base nel test `natpf-b36-misure.test.mjs`.
- **Banco della direzione**: di base sul bersaglio (B35a); `--b36` misura sul rimbalzo vero, con tre posizioni, serie,
  partite, seme e posa «pronto». Con il telefono simulato la posa «pronto» toglie 0,66 m a 1 s di attesa: la B36.9 serve
  (soglia del piano 0,5 m), da confermare con la prova vera.
- **Prova allo stand**: Precision con il registro (zona chiesta nota). Il registro non sa chi gioca né cosa gli è stato
  detto: la prova si fa in ordine (due «come ti viene», poi due «gira la cima» per persona) e il riassunto elenca le partite
  a Precision in ordine di tempo.
- **B39 (domande a scelta del 14/11)**: il tasto destro nel programma apre il **menu di Windows** al puntatore con le voci
  dello staff (pannello, schermo intero, ricarica, esci…); nella pagina del nome c'è **«Gioca come Ospite»** (un clic, senza
  nome; il punteggio dell'ospite resta fuori classifica). Allo stand solo il ledwall: niente icona nell'area di notifica.
- **Telefoni dello stand e calibrazione (confermata dall'utente il 14/11 con le domande a scelta)**: lo staff prepara i
  telefoni una volta (abbinamento al posto, verso del telefono salvato, nessun QR, nessun tutorial per i visitatori) e
  **ogni visitatore fa i suoi scambi di prova** (circa 10 s) prima della partita; né la calibrazione dello staff riusata per
  tutti né «Nessuna». Interruttore e foglio con il mouse: B41 seconda parte, subito dopo il B39.

## Richieste e decisioni dell'utente del 14/11/2026 (pomeriggio)

- **Dritto e rovescio scambiati** (segnalazione sulla 2026-11-14.1: Android, stesso schermo, Player 1 a sinistra,
  «Giocando», dal primo colpo). Indagine con prove ripetibili (`scratchpad/swap/split-ruoli-mano/`): il percorso dello
  stesso schermo è giusto (uguale dalla 12.5 alla 14.1); la segnalazione esatta viene fuori con la **mano del Player 1
  salvata «sinistra»** (basta un tocco su «Sinistra» nella pagina «Attiva i sensori» del telefono; resta dopo un riavvio;
  negli scambi di prova non si nota) oppure con il **segno del telefono cambiato dopo gli scambi di prova** (correzione
  della revisione: con la pagina vera il danno era un'inversione singola dei tocchi fatti con il telefono storto, la
  «doppia inversione» non si produceva). L'utente non ha potuto dire quale: la B46 chiude la mano e i tocchi, rende
  visibile il voto del rilevatore (non lo chiude) e li scrive nel registro.
- **Fiera (in coda con la B41 seconda parte, `docs/coda/B41-parte-2-richieste-14-11.md`)**: livelli scelti dopo
  «Rivincita»; battuta a un solo giocatore per tutta la partita (contro la CPU il visitatore; nello stesso schermo chi
  batte il primo game, decisione del coordinatore); conto alla rovescia grande «Preparati, la partita sta per
  cominciare» tra scambi di prova e partita.
- **Telefono che si scollega in fiera a schermo acceso**: prima capire perché (misure su telefono e computer, motivo nel
  pannello e nel registro), poi correggere: blocco B45 (analisi in corso).

## B38 · Tastiera a schermo e «Gioca come Ospite» (14/11/2026; documento `docs/b38/tastiera-a-schermo.md`)
- **Tastiera del gioco** (`natpf_tastiera.js`, `natpf-tastiera.css`): la crea `NatpfUi` subito dopo lo schermo (il suo
  ascoltatore dei tasti in cattura sta prima del menu e dei fogli: Esc chiude la tastiera e non il foglio). Copre ogni
  `input`/`textarea` di testo del gioco: le regole vengono da `OSK_FIELDS` (nome, codice, nota, ritardo) o dal campo
  (`maxlength`, `type=number`); `data-osk="no"` esclude un campo, `data-osk="name|text|code|digits"` sceglie le regole.
  Chi aggiunge un campo di testo non deve fare altro.
- **Eventi come una tastiera vera**: `beforeinput` (annullabile) e `input` a ogni tasto, `change` alla chiusura se il testo
  è cambiato; mai `keydown` finti (Maiusc+D aprirebbe la diagnostica). I tasti scattano al `pointerdown`, con
  `preventDefault` anche su `mousedown`: il fuoco resta nel campo (lo stesso schermo conta su `document.activeElement`).
  «Fatto» chiude e basta: niente invio automatico del modulo.
- **Quando si apre** (`oskOpens`): Automatica = clic o tocco sul campo, non nei 30 s dopo un tasto vero (`OSK.quietMs`);
  Sempre = anche con il fuoco dato in altro modo; Mai = mai. Un tasto vero la chiude (Automatica). Opzione dello stand
  `natpf-tennis.tastiera` (`auto` | `sempre` | `mai`), di base `auto`.
- **Dove sta** (`oskLayout`, pura): px dall'area di `viewport()`, tasti alti il 7,5% dell'area (30–92 px), in basso; se
  coprirebbe il campo il contenitore del campo (`.natpf-sheet`, `.lobby-page`, `.natpf-diag`…) sale con la proprietà CSS
  `translate` (si somma alle animazioni dei fogli, che usano `transform`); nomi dello stesso schermo nella metà di chi
  scrive se la metà è larga almeno 560 px. Il foglio di stile ha i valori di riserva in `cqw`/`cqh`.
- **Doppio clic su «Fatto»**: per 450 ms si scartano (in cattura sulla finestra) i clic veri nel rettangolo del tasto più
  24 px: solo lì, così un clic subito dopo su «Avanti ›» passa. Chi aggiunge la guardia del doppio clic del B39 non deve
  contare i tasti della tastiera (scattano al `pointerdown`, i doppi tasti come «nn» sono voluti).
- **Senza nome = «Ospite» = fuori classifica** (`natpf_events.ranked`; decisione dell'utente del 14/11 su «Gioca come
  Ospite», resa regola): niente righe senza nome nelle classifiche del giorno (minigiochi, partite contro la CPU) e nel
  CSV; record, medaglie ed esperienza dell'ospite restano nel contenitore «Ospite» di oggi. `events.guest` (sessione della
  pagina, `natpf-tennis.ospite`) = ha scelto «Gioca come Ospite»: il nome non si chiede più ai minigiochi; lo azzerano un
  nome, «Nuovo giocatore» e il chiosco (il setter del nickname). Nel passo di «Nuovo giocatore» «Salta» è nascosto ma fa
  la stessa cosa (il telecomando lo usa per «Salta il nome»). «Ospite» non passa `validNickname` (in classifica non c'è
  mai una riga «Ospite» nuova; quelle di prima dell'aggiornamento restano fino al giorno dopo).
- **Pannello dello stand**: «Tastiera a schermo» è la penultima voce della griglia, prima di «Mira del telefono» (che il
  test `natpf-mira-sensibilita` vuole ultima); più in alto spostava le voci alte di due righe in righe diverse. A 720 × 720 con chiosco, lancio automatico e campo aperto accesi il foglio scorre di 38 px già
  sulla base 2026-11-14.1 (misurato con e senza la voce nuova: prova `natpf-stesso-schermo-b25`, da sistemare con il B39).

## B44 · Servizio: icona al posto del riquadro di testo (14/11/2026; documento `docs/b44/servizio-animato.md`)
- **Icona del lancio** (`natpf_serve_hint.js`, `natpf-servizio.css`): SVG nella pagina (telefono che sale con la palla
  sopra, loop di 1,6 s), senza scritte, **dentro la casella «Al servizio»** di chi batte (`#server-tag`, e
  `#server-tag-p1/p2` dello stesso schermo, solo quella della metà di chi batte), di lato verso il centro della sua vista
  (`hintSide`); in prima persona, senza casella, in basso al centro (`#natpf-serve-hint`). Niente posizioni calcolate a
  parte: segue la casella che il motore e lo stesso schermo già proiettano.
- **Quando** (`serveCoachView` → `icon`): ai primi `SERVE_COACH.firstServes` (2) servizi di **ogni giocatore nuovo** (conto
  per lato; `NatpfServeCoach.newPlayer()` da «Nuovo giocatore» e dal chiosco; la partita nuova non lo azzera più), poi
  dopo `idleS` (6 s) fermi o un lancio a vuoto; mai per la CPU (non è «mine»). Nell'esercizio «Servizio»
  dell'allenamento a ogni servizio (quei servizi non contano per la partita).
- **Testi rimasti**: «Colpisci!» e «Aspetta che salga…» durante il lancio dei primi servizi, «Colpisci quando la palla è in
  alto · Lancio a vuoto: riprova», il richiamo per nome dello stesso schermo (B20) e l'avviso del lancio automatico (B25)
  senza il testo del lancio. Il riquadro `#natpf-serve-coach` compare solo con una scritta (`big`).
- **Stessa cosa ovunque**: la stessa icona (classe `in-card`) nella scheda «Servizio» del tutorial, nel «Guarda e
  ripeti» dell'esercizio «Servizio» e nella guida «Come si gioca» (che ora dice «sopra di te compare «Al servizio»»).

## Stand con il solo mouse (B39, 14/11/2026; documento `docs/b39/stand-solo-mouse.md`)

- **Comandi del programma in un solo elenco**: `COMMANDS` in `natpf-desktop/src/desktop-core.mjs` (id → nome, scorciatoia
  scritta, comando della pagina). La barra del menu (`appMenu`), il menu del tasto destro (`staffMenu`) e le scorciatoie
  (`shortcutFor`) usano gli stessi id; `main.mjs` li esegue con `ACTIONS[id](arg)` (`runCommand`). Un comando nuovo si
  aggiunge a `COMMANDS` e ad `ACTIONS` (la prova `test/solo-mouse.test.mjs` controlla che ogni id abbia la sua azione).
- **Menu del tasto destro** (decisione dell'utente): `Menu.popup({ window })` senza coordinate (si apre dove c'è il
  puntatore, quindi nella parte visibile del ledwall anche con un'area calibrata male); solo sulle pagine del proprio
  server, sulla pagina di avvio i soli comandi del programma. Azioni distruttive del programma (Esci, Riavvia) con un
  sottomenu di conferma, non con una finestra di Windows al centro (può cadere fuori dalla parte visibile).
- **Canali programma → pagina**: `natpf:command` solo con i nomi di `PAGE_COMMANDS` (ricontrollati dal preload, che ha lo
  stesso elenco congelato) e `natpf:notice` con i soli campi previsti, mai percorsi. Regola di sempre: solo
  `win.webContents` e solo con `isOwnUrl(win.webContents.getURL())`. Le cartelle le apre il programma per chiave dal menu.
- **Download nel programma**: `will-download` → `Download\NATPF` (`downloadTarget`, nome solo da `safeFileName`, mai
  sovrascrivere); la pagina riceve `{ kind: 'download', ok, name, folder }` e lo dice con un avviso. Niente più
  `confirm()` nel gioco: le voci distruttive usano `TwoStep` (`natpf_confirm.js`, secondo clic dopo 450 ms).
- **Navigazione nel programma**: `setWindowOpenHandler` nega tutto; `will-navigate` solo `https` del proprio server sulla
  porta del gioco; `did-navigate` svuota la cronologia sulle pagine del gioco (tasto «indietro» del mouse).
- **Porta occupata**: l'errore di `listen` arriva solo come promessa rifiutata (`wss.on('error')` in `tools/lan`); il
  programma chiude i server del tentativo fallito e chiede «Riprova» · «Chiudi il programma». Il programma non usa più la
  8080 (`DESKTOP.setupPort = 0`). `process.on('uncaughtException')` scrive nel registro e mostra una finestra italiana.
- **Guardia del doppio clic** (`natpf_click_guard.js`): in cattura sulla finestra, solo clic veri (`isTrusted`) con
  `detail ≥ 1` sui pulsanti (`GUARDED`), mai calibrazione, campi e cursori (`EXEMPT`). La lobby segna i cambi di pagina
  (`lobby.go` avvolta da `natpf_stand_mouse.js`), i fogli li vede un `MutationObserver` (classe `hidden` dei
  `.natpf-sheet-backdrop`/`.nt-modal-backdrop`). Nelle prove automatiche (`navigator.webdriver`) la regola del clic in
  ritardo vale solo con `?guardia=1`: le prove che cliccano subito dopo un `lobby.go()` fatto dal codice restano come sono.
  Nelle prove nel browser il doppio clic si simula con `mouse.click()` e poi `mouse.down/up({ clickCount: 2 })`
  (`mouse.click({ clickCount: 2 })` di Playwright fa da solo due clic).
- **Pressione lunga** (`natpf_hold.js`): 3 s, tolleranza 24 px, anello unico figlio del body, il clic che segue non arriva
  al bersaglio. È la strada del mouse al pannello dello stand nel browser (nel programma c'è anche il tasto destro).
- **Puntatore** (`natpf_cursor.js`): cursore CSS da un SVG generato (misura dall'altezza dell'area, 48–128 px: oltre
  Chromium lo ignora), classe `cursor-big` / `cursor-hidden` su `<html>`; la freccia sul bordo usa `viewport()`; gli
  elementi fuori dall'area (scritta dei due angoli della calibrazione) sono figli di `<html>`, non del body (che con
  un'area è ritagliato).
- **Chiosco**: il movimento del mouse conta (al più una volta al secondo); fermo con pannello, telecomando o diagnostica
  aperti; la calibrazione dello schermo lasciata aperta la annulla ancora (B8, prova `natpf-calibra.test.mjs`).
- **Da decidere con l'utente** (non fatto): audio spento salvato, «Chi gioca» salvato, «Schermo intero» premuto per
  sbaglio che resta salvato nel programma, tasto «indietro» del mouse come «‹ Indietro» nel menu.

## B46 · Dritto e rovescio al sicuro (14/11/2026; documento `docs/b46/lato-sicuro.md`)
Segnalazione sulla 2026-11-14.1 (stesso schermo, Player 1, Android, «Giocando»): dritto e rovescio scambiati in partita.
Tre casi danno quelle scritte esatte (indagine `scratchpad/swap/split-ruoli-mano/`): **mano** del Player 1 salvata sinistra,
**segno dell'accelerazione** del telefono cambiato dopo gli scambi di prova, **segno del rilevatore** cambiato dopo.
- **Mano dal telefono con due tocchi** (`phone-screen.handTap`): il primo chiede «Mancino? Tocca di nuovo» (o «Destro? …»)
  per 4 s e non cambia niente. Chi aggiunge un altro modo di cambiare la mano dal telefono deve passare da lì.
- **La mano sinistra si vede dove guarda chi gioca**: «Mancino» (`.hand-tag`) nella riga dei puntini degli scambi di
  prova, nella targhetta della propria metà dello stesso schermo, accanto al titolo «Pronto per la partita»; avviso grande
  di 3 s sul computer (`natpf_hand_notice.js`) **solo** per un cambio arrivato dal telefono.
- **Causa del cambio di mano**: `NatpfHand.set(h, causa)`, `NatpfPhoneRacket.setHand(h, causa)`, `NatpfSplitUi.setHand(id,
  h, causa)`: 'gioco' (di base), 'telefono', 'nuovo giocatore', 'chiosco', 'fiera'. Ogni cambio vero passa da
  `_diag('mano', { mano, causa, ruolo })` (registro, diagnostica, avviso): chi aggiunge un modo di cambiare la mano dice
  la causa.
- **Ogni visitatore nuovo parte destro**, Player 1 e Player 2: `natpf_hand.resetHands(ui, causa)` da «Nuovo giocatore»
  (ogni strada), dal chiosco e, quando ci sarà, dal «Prossimo giocatore» della fiera (`'fiera'`). **Non** al riavvio del
  programma (la mano salvata resta).
- **Segni coerenti**: i tocchi votano il segno dell'accelerazione (`motion-sign.js`) solo con il telefono da leggere
  (`phone-screen.tapVotesSign`: «Attiva i sensori», tutorial, calibrazione, «Pronto» al menu; mai serve/toss/play né
  scambi di prova, né pausa o partita finita). Chi aggiunge un tocco sul telefono in gioco non deve farlo votare. Se il
  segno dell'accelerazione cambia (messaggio «dev» con `as` diverso: `NatpfPhoneRacket._accSignSeen`) il segno imparato
  dagli scambi di prova torna +1 e mira, salita e piatto ripartono (causa 'tocchi' nello stesso collegamento, 'pagina'
  con uno nuovo). Il voto del rilevatore (`absSign`) resta com'è: arriva subito con il messaggio `sgn` (o con il colpo,
  `sg`), azzera i riferimenti per verso e si registra; **non** tocca il segno imparato (lo corregge, non lo raddoppia).
  Punto aperto: +1 o girato quando il telefono passa da giusto a sbagliato tra scambi di prova e partita (documento).
- **Registro dello stand**: riga `tel` con `motivo: 'mano'` (mano, causa, ruolo) o `motivo: 'segno'` (stato = segno
  nuovo, causa 'tocchi' | 'pagina' | 'telefono nuovo' | 'rilevatore' | 'prova' | 'calibrazione' | 'nuovo giocatore' |
  'chiosco', ruolo; dal B45.1 `inPartita` solo con la partita davvero in corso), solo campi già in CAMPI (il Worker
  non va ricaricato); nel riassunto le tabelle «Mano cambiata» e «Segno del verso del telefono cambiato». Diagnostica:
  `tel.mano`, `tel.verso` (e `tel2.*`), righe nel riassunto in parole.
- **Prove**: `natpf-b46-lato-sicuro`, `natpf-b46-caso-utente` (il caso dell'utente con la pagina del telefono simulata dalle
  sue funzioni pure), `tools/test/b46-lato-sicuro`, nel browser `natpf-mano-sicura` (anche `AREA=720`).

## B47 · Fiera subito: battuta a un solo giocatore, conto alla rovescia grande, livello dopo «Rivincita» (14/11/2026; documento `docs/b47/fiera-subito.md`)

Richieste dell'utente del 14/11 (`docs/coda/B41-parte-2-richieste-14-11.md`) con le decisioni del coordinatore; ramo
`b47-fiera-subito` da `int-b38-b39`.
- **Battuta** (`natpf_battuta.js`): opzione del pannello dello stand «Battuta: **Sempre lo stesso** · Alternata», salvata in
  `natpf-tennis.battuta` ('fissa' | 'alternata'), di base 'fissa'; `?battuta=fissa|alternata` la forza per la pagina. Il
  motore la legge a inizio partita (`startNewMatch` → `NB.matchServe`; `natpfServeRule` a mano per test e simulazioni) e
  mette `score.fixed`; `_awardPoint` passa `fixed` a `natpf_fair_format.nextServe`, che con fixed lascia il servizio a
  `gameServer` per tutta la partita (niente cambio a fine game, niente A·BB·AA del formato veloce o del campo aperto; il
  punto decisivo resta). Contro la CPU batte sempre chi gioca anche con «Batte per primo: CPU» (`fairServer` della B41, ora
  in `natpf_battuta.js` e riesportata da `natpf_fiera.js`); nello stesso schermo chi batte il primo game («Sorteggio: batte
  sempre Giulia»); nella sfida tra due computer resta alternata (mode 'versus': `isMultiplayer`, P2, lobby 'friend'; lo
  stesso schermo si riconosce prima, perché anche lì `isMultiplayer` è vero). `backToMenu` azzera `score.fixed`
  (allenamento e minigiochi cambiano il servizio a mano). «Palla break» anche con fixed + formato veloce.
  **Il banco delle simulazioni** (`scripts/audit/headless-engine.mjs`) usa `natpfServeRule: 'alternata'`: `audit:legend`
  e i test che contano sul servizio della CPU restano confrontabili con prima. Il mondo di prova dei test dell'interfaccia
  (`test/ui-world.mjs`) usa lo stesso motore: per provare la regola del gioco un test mette `E.natpfServeRule = undefined`.
- **Conto alla rovescia grande** (`natpf_prematch.js`, `#natpf-prematch`): «Preparati · La partita sta per cominciare ·
  3 · 2 · 1» (3 s) e chi batte, al centro dello schermo intero (uno solo nello stesso schermo), a ogni partita con il
  telefono (CPU con `controller === 'phone'`; stesso schermo con i due telefoni); non con webcam/mouse, non nella sfida tra
  due computer, non con `autoPlayMode`. Lo chiede `startNewMatch` solo con la scritta d'inizio (`showStartBanner`), così
  test e simulazioni che chiamano `startNewMatch({ showStartBanner: false })` non cambiano. Intanto la partita è ferma
  (`natpf_ui._syncPause` conta `prematch.active`); la scritta e la voce «Start» arrivano a fine conto
  (`engine.natpfStartCall`, `natpfStartSub`). Telefoni: messaggio `{ t:'ev', k:'count', n }` dello stesso schermo (nessun
  cambio alla pagina del telefono). Pausa, fogli dello staff, telefono caduto, guida o pannello del telefono: il conto
  aspetta (riquadro nascosto, `stop soft` ai telefoni) e riprende da dove era; `backToMenu` lo chiude senza «Start».
  Il conto di 3 s di «Sono pronto» (B41.6, `natpf_ready_go.js`) non c'è più (`READY_GO.ms = 0`): al tocco di tutti parte
  la partita e il conto è quello grande. Il conto della pagina dei telefoni dello stesso schermo (B9) resta: prima degli
  scambi di prova; senza scambi di prova (calibrazione non «Giocando») i due conti vengono di fila.
- **Livello dopo «Rivincita»** (`natpf_rematch.js`, `#natpf-rematch`): `btn-play-again` («Rivincita» / «Gioca ancora»)
  contro la CPU e nello stesso schermo apre la scelta (la schermata finale si nasconde, il menu no). CPU: tessere
  Bambino · Ragazzo · Adulto (+ «CPU Esperta/Leggenda» solo se è il livello di adesso) che chiamano `lobby.setLevel`;
  stesso schermo: fasce per giocatore con i nomi (`split.setBand`) e la frase dell'aiuto. «Gioca» = `ui._startMatchNow`
  (CPU) o `startNewMatch` come `_rematchGo` (stesso schermo). Scambi di prova come prima: dal computer sì se dovuti
  (CPU: `trial.due` e non `trialPlayed`/riscaldato; stesso schermo: `trial.due({ split: true })`), poi la partita
  direttamente (non la pagina); dalla rivincita dei due telefoni no. La rivincita dei telefoni apre la stessa scelta
  (`origin: 'phones'`) che parte da sola dopo `REMATCH.autoMs` (10 s) se nessuno la tocca; `rematchOffer` è falso con la
  scelta aperta. «Altre impostazioni» = percorso di prima (`backToMenu('match')` + `_pageTrial`). Telefono non pronto o
  stesso schermo con un telefono non pronto: si va per «Altre impostazioni». Sfida tra due computer: rivincita immediata.
  Tastiera in `natpf_lobby._key` (prima della pausa: Esc è «‹ Indietro»), telecomando con lo strato `rematch` di
  `natpf_remote_map.js` (focus, OK, Indietro = `cancel`, «Gioca!» = `play`, «Chi gioca» = livello).

## B41 seconda parte · Modalità fiera con il solo mouse (14/11/2026; documento `docs/b41/modalita-fiera-2.md`)
- **Interruttore**: pannello dello stand, prima voce «Modalità fiera: No · Sì» (`data-staff="fiera"`, `natpf-tennis.fiera`;
  `?stand=fiera|normale` vince per la pagina). Accendendola dal pannello la calibrazione va su «Giocando» se non lo era
  (decisione dell'utente del 14/11: ogni visitatore fa i suoi scambi di prova) e si apre il foglio. Con la modalità accesa
  la voce «Telefono» è «Telefoni dello stand ›» (non scollega niente). Le voci del pannello sono 16: chi ne aggiunge una
  riprova `natpf-menu` (1024×600, 1366×657, 720×720), `natpf-stesso-schermo-b25` e `-b20` (contano le voci: 16) e la sonda
  dell'impaginazione. A 720×720 (tre colonne, sei file) i pulsanti sono più bassi (`min-height` 48 px, regola in fondo a
  `natpf-ui.css`): con 16 voci e le opzioni del B25 accese il foglio scorreva di 28 px.
- **Foglio «Telefoni dello stand»** (`natpf_fiera_sheet.js`, `#natpf-fiera`): foglio dello staff come pannello e
  telecomando (conta in `staffOpen`, z-index 250, Esc e Indietro del telecomando tornano al pannello, strato `fiera` del
  telecomando, il chiosco aspetta). QR di un posto alla volta, solo a foglio aperto; «Conferma» vale solo con
  `ev.isTrusted` e ha `data-no-remote`; «Scollega» in due clic. Chi aggiunge un'azione che abbina o scollega la mette qui,
  mai sulla pagina della fiera (che il pubblico vede).
- **Pagina della fiera** = passo `match` della lobby con `#title-modal[data-fair="1"]` (`natpf_fiera_page.js`):
  `lobby.go('menu')` con la modalità accesa porta lì (chiosco, pausa → menu, «Prossimo giocatore», fine della classifica a
  schermo intero). Chi aggiunge una strada verso il menu non deve fare altro; chi aggiunge una pagina raggiungibile dal menu
  sappia che in fiera il menu non c'è. «Gioca» è spento finché i telefoni dello stand che servono non sono pronti
  (`fairGate`); con un telefono non pronto mai `openPhone` (che mostrerebbe un QR): il foglio dello staff. In fiera gli
  scambi di prova portano dritti alla partita (fuori dalla fiera, B35, alla pagina).
- **«Sono pronto» e scambi di prova**: il tocco del telefono è un «next» che arriva a tutti gli ascoltatori di
  `NatpfPhoneRacket.onNext`, anche agli scambi di prova (il loro «Salta ›»). Chi fa partire qualcosa da un «next» lo fa
  **dopo** il tocco (`setTimeout`, come `natpf_ready_go._fire`), altrimenti l'attività appena partita riceve lo stesso tocco.
  «Sono pronto» non si offre con un foglio dello staff aperto (`natpf_ready_go._ids`).
- **«Prossimo giocatore»** = `natpf_new_player.resetFairVisitor` (fine partita, pannello, telecomando, chiosco in fiera):
  come «Nuovo giocatore» ma senza QR, tutorial, foglio del nome; i telefoni dello stand restano collegati
  (`resetPlayer({ gate: false, causa: 'fiera' | 'chiosco' })`, la causa del B45.1), mani con `resetHands(ui, 'fiera')` (o
  `'chiosco'`). `NatpfUi.newPlayer` sceglie da sé.
- **Visitatori numerati**: `NatpfFiera.claimVisitor` al primo «Gioca» contro la CPU senza nome né «Ospite»
  (`natpf-tennis.fiera.visitatori` = `{ day, n }`, `dayKey` di `natpf_events.js`); il nome «Visitatore N» va nella partita
  e nella classifica del giorno. Nello stesso schermo niente numeri (non c'è classifica).
- **Battuta in fiera**: contro la CPU `natpf_battuta.matchServe({ fair: true })` → batte sempre il visitatore, anche con
  «Alternata». Il banco delle simulazioni non ha `natpfUi.fiera`: `audit:legend` non cambia.
- **Mano**: le scelte della mano si chiamano «Destra · Sinistra» ovunque (test `natpf-mancini`), anche nella pagina della
  fiera; «Mancino» è solo l'etichetta in campo (B46).
- **Prove nel browser**: accendere la modalità fiera dal pannello porta la calibrazione su «Giocando» anche se la prova
  parte con `CAL=none`, quindi dopo «Gioca» o «Sono pronto» vengono gli scambi di prova (in `natpf-fiera-telefoni` si
  chiudono con «Salta ›» dal telefono; interi in `natpf-flusso-tocchi` `FLOW=fiera` e `FLOW=fiera-due`). Chi aspetta la
  partita dopo «Sono pronto» in fiera aspetta prima la fine degli scambi di prova.
- **Avviso della batteria** (`#natpf-fiera-alert`, `NatpfFiera.tick`): solo sulla pagina della fiera (`fieraPage.here`),
  nascosto al giro dopo (100 ms) appena si lascia la pagina. È `position: fixed` con z-index 240, sopra quasi tutto (anche
  l'intro, 200): visibile ovunque copriva il consiglio del livello sulla fine partita e il gioco. Nelle aree strette
  (`max-width: 820px`, classe `on-page`) va in basso a destra accanto a «Gioca ›». Chi aggiunge un avviso fisso sul ledwall
  lo limiti alle schermate dove serve e lo provi sopra la fine partita.
- **Titolo della fine partita** (B35, `#victory-result-banner`): `HudUI._fitEndTitle` lo rimpicciolisce con `--fit`
  (`natpf_match_stats.titleFit`) quando su una riga non ci sta («Bella sfida, Visitatore 12!», nomi lunghi). La scheda è
  centrata e senza scorrere: un titolo su due righe la fa traboccare e taglia la pillola in alto e i pulsanti in basso.
  Chi cambia i titoli o la scheda riprova la sonda a 7 misure (test `natpf-b41-fine-titolo`, controllo `endFit` in
  `natpf-fiera-telefoni`).
- **Sulla pagina della fiera restano** «Personaggi» e «Altre impostazioni» (durata, singolare o doppio, visuale, Esperta e
  Leggenda): il progetto §4.2 li voleva nel pannello, che non li ha.
- **Pannello dello stand che trema** (difetto del B39.3, già nella 14.3): la riga sotto le voci spiega la voce sotto il
  puntatore e, se cambiava numero di righe, il foglio centrato si spostava sotto il puntatore fermo. **Corretto nella
  B41.3** (sotto). Le prove che cliccano nel pannello tolgano comunque prima il puntatore (Playwright aspetta un elemento
  fermo).
- **Non fatto**: la «prova dritto e rovescio» nel foglio del progetto §3.1 (il telefono manda i colpi solo in gioco: servirebbe
  cambiare `racchetta.js`).
- **B41.3 (revisione, 15/11) · pulsante del telefono**: ogni offerta (`offerNext(label, extra, { graceMs })`) ha un numero
  `id` nel messaggio `nx`; il telefono lo rimanda con il tocco e spegne il pulsante finché non arriva l'offerta dopo
  (`phone-screen.nextTap`, riacceso dopo 2,5 s se il computer è di prima). Il gioco scarta i tocchi con il numero di
  un'offerta vecchia e, per `graceMs` da quando l'offerta è nata, tutti i tocchi (`nextTapVerdict`; «Salta ›» degli scambi
  di prova 1000 ms). Chi aggiunge un'offerta che segue subito un'altra sullo stesso pulsante le dia `graceMs`; la stessa
  offerta ripetuta non cambia numero (natpf_ready_go la rinnova ogni 100 ms). Tocchi scartati: `tel.tocco` nella diagnostica.
- **B41.3 · tornare al menu in fiera = «Prossimo giocatore»**: `NatpfUi.backToMenu('menu')` con la modalità fiera chiude
  tutto e poi chiama `resetFairVisitor` (causa `menu`), che torna con `backToMenu('menu', { fair: false })`. Chi deve solo
  riportare la pagina della fiera senza azzerare chi gioca passa `{ fair: false }` (il chiosco a partita in corso lo fa e
  poi azzera con la causa `chiosco`). Anche «Torna al menu» del telecomando e «Classifica a schermo intero» del pannello
  durante una partita in fiera azzerano il visitatore.
- **B41.3 · scelte di prima della fiera**: accendendo la modalità dal pannello si salvano «Con cosa giochi» e «Calibrazione»
  (`natpf-tennis.fiera.prima`, `natpf_fiera.FAIR_BEFORE_KEY`), spegnendola si rimettono (`natpf_kiosk._fairRestore`). Con la
  modalità accesa la calibrazione resta «Giocando» (`FAIR_CAL_BUTTON`, un clic spiega soltanto); accesa già all'avvio con
  un'altra calibrazione salvata, `NatpfFiera.ensurePlay` la porta su «Giocando» e ricorda quella di prima (non con `?cal=`).
- **B41.3 · pagina della fiera in due**: con un telefono non pronto il perché sta nella scheda di quel giocatore
  (`splitCardState`, gli stessi testi di `fairGate`) e «Telefoni dello stand ›» nella riga di «2 giocatori»
  (`#fiera-bar [data-fiera-sheet]`): niente righe in più sotto le schede, che a 1920×540 facevano scorrere la pagina. Chi
  aggiunge qualcosa alla pagina della fiera la riprova alle sette misure in tutti gli stati (sonda `b413/probe/fierapage.mjs`
  nello scratchpad: telefoni simulati, nove stati).
- **B41.3 · riga sotto le voci del pannello ad altezza fissa** (`natpf_kiosk._fitNote`): `min-height` = la più alta tra le
  spiegazioni di tutte le voci e lo stato del chiosco (acceso e spento), misurata con le scritte vere alla larghezza di
  adesso, rimisurata quando cambiano larghezza o scritte (a ogni ridisegno, prima di ogni spiegazione, al
  ridimensionamento); la riga ha `flex: none`. Chi allunga una spiegazione (`natpf_stand_mouse.STAFF_HINTS`) o aggiunge una
  voce allunga il foglio sempre, non solo con il puntatore sopra: riprovi `natpf-pannello-cadute`, `natpf-menu`,
  `natpf-stesso-schermo-b25` e `-b20` e la sonda del pannello con il puntatore su ogni voce (`b413/probe/panel.mjs`). Aree
  basse più compatte in fondo a `natpf-ui.css` (720×720 su quattro colonne; 1024×600, 1366×657, 1920×540; 1280×720 e
  1366×768). La sonda del pannello misura dopo la fine dell'animazione d'apertura del foglio (scala 0,98): sotto carico
  dura più di 700 ms e una misura presa a metà sembra uno spostamento.

## B45.1 · Telefono che non si scollega (14/11/2026 sera; documento `docs/b45/b45-1-collegamento.md`)
Urgenza della fiera («la ledwall si disconnette e dice "scollegato"»). Analisi in `docs/b45/telefono-che-si-scollega.md`.
- **Il chiosco non scollega mai i telefoni** (col QR o dello stand): azzera chi gioca come «Nuovo giocatore»
  (`resetPlayer({ gate: false, causa: 'chiosco' })`). Attività per il chiosco anche dal telefono: gesti, tocchi, sensori
  attivati, telefono preso in mano (`NatpfPhoneRacket.onActivity`, `link.L.movedAt` oltre `link-life.MOVE.dps`). Chi
  aggiunge un'interazione dal telefono la passa da `_activity()`.
- **Regole del collegamento in `site/js/tennis/link-life.js`** (funzioni pure, una sola fonte per computer e telefono):
  `LIFE` (controllo di vita **10 s** di silenzio vero, controllo in ritardo oltre 2,5 s che non giudica), `retryPlan`
  (attese 1–6 s, **senza fine in LAN** e per lo stand, 10 via internet), `kickNow` (subito su `online` e cambio del **tipo**
  di rete, solo in `lost`: mai a tentativo in corso), racconto della caduta (`createDropStory`/`readStory`, campo `cd` del
  `dev`), parola breve prima di chiudere (`cl`), motivo di una chiusura (`closeMotivo`). Non tornare ai 5 s.
- **Sandbox dei test della pagina del telefono** (`phone-reconnect`, `stand-phone`, `phone-link-net`, `b45-collegamento`):
  il pezzo di `racchetta.js` da `async function connect(){` a `// messaggi che valgono solo se arrivano subito` usa anche
  `retryPlan`, `lostText` e `story` (racconto della caduta): chi lo cambia aggiunge alla sandbox quello che usa.
- **Ogni messaggio vale come segno di vita** sui due lati: sul computer anche sensori e percorso veloce, dove il computer
  manda il battito `hb` (il telefono lo conta). Le pagine di prima ignorano `hb`, `cl` e `cd`.
- **«Ricollega» automatico solo se il telefono risponde** (`phoneHealth.answers`: segnale recente e sensori che vanno).
  Motivo di pausa **«segnale debole»** quando i dati non arrivano ma il telefono non dice sensori fermi (tace, o risponde
  lento): testi calmi («Telefono 1: segnale debole, aspetto che torni…», poi «Telefono 1 scollegato · si ricollega da
  solo» con il tempo: `holdHead`, `phoneHoldView`); «sensori fermi» solo per i sensori fermi sul telefono. Il pannello del
  telefono con il QR si apre da solo solo dopo `PANEL_AFTER_MS` (20 s) da scollegato.
- **Motivo di ogni caduta** (`natpf_cadute.js`): evento `drop` di `link.js`, motivo finale con il racconto del telefono,
  righe `tel` del registro con `motivo`, `causa`, `ms`, `dove` (e al ritorno `prove`, `fallite`, `tipo`), riassunto, riga del
  pannello dello stand (dalla B45.2 una riga sua sotto la nota del chiosco, vedi sotto). Solo campi già in `CAMPI`: il
  Worker non va ricaricato.
- **Stesso schermo**: `NatpfSplitUi._drive` non fa niente al menu e nella classifica (con i telefoni collegati la
  calibrazione nuova ridisegnava la pagina «Collega» e riapriva il tutorial al menu).
- **Prove Electron su Linux (`prova-linux`), Alt in finestra**: sotto Xvfb, con i tasti mandati da `sendInputEvent`, dopo
  una barra del menu chiusa con Alt il fuoco resta alla barra nascosta e gli Alt dopo non la riaprono; ridare il fuoco
  alla pagina dal programma (`webContents.focus()`) con la barra aperta la chiude. La prova aspetta la fine dell'intro (che
  alla fine del trailer sposta il fuoco su «Premi un tasto»), dà il fuoco alla pagina solo per aprire la barra e non lo
  tocca per chiuderla; con la macchina molto carica un Alt mandato così a volte si perde (la barra resta aperta e nella
  pagina non cambia niente): per chiuderla la prova riprova una volta e lo scrive nel dettaglio («riprovato»). Il gioco non
  blocca Alt (niente `preventDefault`) e un `focus()` di un elemento dentro la pagina (come quello dell'intro) con la barra
  aperta non la chiude.
- **Prova nel browser**: `tools/e2e/natpf-phone-blackout.mjs` parte D (partita contro la CPU, rete che trattiene e consegna
  i messaggi: bui di 3, 7 e 12 s) e la verifica dei motivi nel registro e nel pannello.

## B45.2 · Rifiniture del collegamento dopo la revisione (14/11/2026 sera; `docs/b45/b45-1-collegamento.md`, sezione «B45.2»)
- **Chiudere di proposito non è una caduta**: in `link.js` chi chiude il collegamento dal computer (`forget`, `stop`, il
  ramo dello stand, il controllo di vita) toglie `conn` **prima** di `close()`: PeerJS e `LanConnection` emettono «close»
  subito, e il gestore della chiusura conterebbe una caduta. La racchetta ascolta i «drop» solo del suo collegamento
  (`this.link === link`: `useStand` ne cambia uno con un altro).
- **Racconto del telefono e caduta del computer si abbinano per collegamento, non per tempo**: il racconto arriva nel primo
  «dev» dell'ingresso nuovo e parla del collegamento di prima (`drop.link === this.link && drop.joins === joins − 1`); una
  caduta nuova solo se il computer non ne ha già una di quel telefono dall'ultimo collegamento. Niente più finestre di 20 s
  (`STORY_MATCH_MS` tolto). Il controllo di vita del computer con l'ultimo «st» a pagina nascosta dà «telefono: pagina
  nascosta» (`link-life.silenceMotivo`), non «silenzio».
- **Pagina del telefono che si chiude** (`pagehide`): `racchetta.pageGoing()` manda «cl pagina» e chiama `lost('pagina')`
  prima di chiudere; chiudere prima faceva passare la chiusura da `lost()` senza motivo e il racconto diventava «chiuso».
  `relinkAt` si azzera a ogni collegamento nuovo (`enter()`).
- **Motivi da cui il telefono non torna da solo** (`natpf_phone_watch.GONE_HOLDS`: «telefono: pagina chiusa», «telefono:
  scollegato»): titolo e testo da `goneHold` (mai «si ricollega da solo»), QR subito (`NatpfPhoneRacket.dropMotivo`, che vale
  solo finché il telefono non rientra e solo per la caduta vista da questo computer). Anche l'avviso di «Ricollega il
  telefono» (`relinkAction`) lo dice.
- **Pannello dello stand**: la riga delle cadute ha un posto suo sotto la nota del chiosco, una riga intera per telefono
  (due colonne nelle aree larghe e basse), carattere con un massimo; quando c'è, le file dei pulsanti si stringono un poco
  dove l'altezza è poca (regole `:has(.staff-cadute:not(.hidden))` in `natpf-ui.css`): senza cadute il foglio è quello di
  prima. La nota del chiosco deve stare su una riga a 1024 × 600 (≤ ~129 caratteri: con due righe il foglio scorre con le
  opzioni accese). Prova: `tools/e2e/natpf-pannello-cadute.mjs` (web e programma, uno e due telefoni, sei misure).
- **Il body non scorre mai** (`overflow: clip`, anche `html.natpf-area body`): con `hidden` il body era un riquadro che
  scorre e un campo che prende il fuoco in fondo all'area lo faceva scorrere; nell'area del ledwall il body è il riferimento
  degli elementi `fixed` (transform), che salivano con lui. Le pagine lunghe scorrono nei loro riquadri.
- **`prova-linux`**: i controlli che hanno dovuto riprovare (dettaglio `riprovato`) si contano e vanno nel riepilogo
  («controlli riprovati: N»).
- **Prove sotto carico**: aspettare la condizione, mai un tempo fisso; dove si misura un costo, misure appaiate nello stesso
  giro e mediana delle differenze (`natpf-chi-serve`); `remote-pairing` aspetta le risposte del gioco (la prova della chiave
  è asincrona).


## B48 · Servizio con delle scelte, servizio della CPU vario, Leggenda più da campione (15/11/2026; documento `docs/b48/servizio-e-leggenda.md`)
- **Regola del servizio dal telefono** (`natpf_stroke_outcome.SERVE.choiceTau/choiceReach/choiceQ0`, `serveOutcome({ choice })`,
  `serveChoiceOf`): il momento del colpo rispetto al punto più alto del lancio sceglie la direzione, prima → verso la «T»,
  dopo → largo, piena a 0,15 s (dentro la finestra «perfetto»: niente qualità persa) e fino a 1,625 m dal centro del
  quadrato (gli estremi del servizio «sulla riga» del banco B18). Fuori tempo la scelta cala con la pulizia (nulla da q
  0,55). Profondità, velocità, effetto e voto invariati; il piano dello swing decide l'effetto, non più la direzione. La
  **minaccia per la CPU** (`serveInfo`) ha la formula di prima ma legge il rimbalzo x, che ora sceglie il tempo: lo stesso
  gesto (forza 0,9, 150 km/h) a ±0,15 s dal punto più alto va alla «T» o largo e passa da minaccia 0,7 a 1,0 e da «sharp»
  0 a 1 (la CPU legge in ritardo, come sul servizio «sulla riga» del B18); nel punto più alto 0,7 (correzione B48.1). Player 1 e Player 2, destri e mancini. **Webcam (anche «movimento»), mouse e tastiera come prima**. Prove di
  confronto: `serveChoiceRules.off` (come `netPlayRules.off`). Banco: `tightTau` batte «sulla riga» con il tempo.
- **Testo della regola** in un posto solo: `SERVE_CHOICE` (`natpf_gesture_motion.js`), quarta riga della scheda
  «Servizio» (tutorial e allenamento) e sottotitolo di «Colpisci!» ai primi servizi solo con il telefono
  (`natpf_serve_coach.js`); la guida «Come si gioca» lo dice a parole. La dimostrazione 3D batte nel colmo: al centro.
- **Servizio della CPU** (`natpf_skill.cpuServePlan`, `CPU_SERVE`, `cpuServe.dir/kind/spin/cap` per livello;
  `game_engine._executeServeHit` con `natpfCpuServe`): direzione «T»/corpo/largo ed effetto piatto/kick/tagliato, mai tre
  uguali di fila (`pickVaried`). **B48.1**: `x` del piano è il rimbalzo vero a ogni livello (con il limite o il servizio
  profondo `fixAirServe`, altrimenti `aimServeX`, solo il lato) e ogni direzione sta nel suo terzo (`serveThird`), con
  almeno 7 cm di margine: prima a Bambini il 68–72% dei rimbalzi veri cadeva al corpo (fino a 20 di fila), a Pro ed
  Evento circa il 50% (fino a 10). Pro e Leggenda con i punti dei rimbalzi veri di prima. A Pro e Leggenda il 15% dei
  servizi (`cpuServe.long`, Evento la media) rimbalza vicino alla riga del servizio (`CPU_SERVE.depth`), alla velocità che
  il servizio normale avrebbe avuto. Top spin per livello: Pro 18/26/14, Leggenda
  22/28/18, Casual e Bambini 14/24/9 (niente kick), Evento la media; volo di prima. **Non usare gli stessi valori a tutti i
  livelli**: con 14/24/9 Pro contro «medio» scendeva a 69,9% dei game (criterio 70–85%; misura del B48: con i rimbalzi
  nei terzi del B48.1 14/24/9 dà 74,8% e il criterio non li distingue più, li protegge il test dei valori), con 18/26/14 a Casual chi
  risponde correva a rete (37% delle mosse invece di 19%), con 18/26/14 la Leggenda era più facile per «preciso» (35,0
  contro 32,9% dei punti).
- **Limite a Casual e Bambini** (`cap 1`, `cpuServeLimit`, `noteServeKmh`): mai più della media dei km/h veri dei servizi di
  chi gioca nella partita (`engine.natpfServeKmh`, azzerato da `startNewMatch`), 88–100% di quella, arrotondato in giù.
  Prima del suo primo servizio (`firstServeKmh`, B48.1) il servizio più lento possibile di chi gioca con la sua racchetta:
  telefono 64 km/h (`firstKmhPhone`; misurato 64,9 a forza 0), altrimenti 59 (`firstKmh`; mouse e tastiera a forza 0 con la
  mira verso la «T» 59,4; vale anche senza interfaccia e con la modalità prova). Prima 70: con «Batte per primo: CPU» la
  CPU poteva battere più forte di un bambino. Su una palla così lenta chi risponde la prende in salita fino a 2–3 m più
  avanti; **non farla rimbalzare a metà del quadrato**: chi risponde arretra e «umano» vince il 12–15% dei punti invece
  dell'80%. La palla rimbalza a 5,6–6,1 m dalla rete (`plan.deep`) con `fixAirServe` e il
  volo si allunga finché non scende sotto il limite. Evento: limite media/(1 − k), applicato solo se taglia.
- **Leggenda**: `LEGEND.dropEvery` 8, `dropAllowed`: la smorzata è candidata solo se nessuno degli ultimi 7 colpi della
  CPU (`m.last`) lo era. Contro l'adulto medio da 1 ogni 7,3 colpi a 1 ogni 13; `audit:legend` sempre verde.
- **Difetto 16**: `natpf_diag.saveLag` mette il ritardo dello schermo in tutti e due i telefoni (anche il Player 2).
- **Risposta al servizio dopo il rimbalzo** (B48.1, `natpf_impact.planPlayerIntercept`): sul servizio (non le palle del
  lanciapalle, `natpfFeed`) niente schiacciata né volée al volo. Prima a Bambini il servizio lento della CPU (apice 3,8 m,
  oltre `PLAN.lobApex`) si schiacciava al volo: 1,0% dei servizi contro «medio», 31% contro «impreciso». La schiacciata
  voluta in risposta resta sulla palla davvero alta (sopra 2,3 m, regola del 31/10).
- **Misure** ripetibili: `natpf-tennis/scripts/audit/b48/` (`servizio-cpu.mjs` con terzi, file di fila, profondi e colpiti al
  volo, `smorzate.mjs`, `pro.mjs`, `difficolta.mjs`, `primo-servizio.mjs`; `ROOT=` per un altro albero). La prova nel browser `tools/e2e/natpf-servizio-scelta.mjs` (porte di base 3197/9197).

## B40 · Fine partita v2: card, trofei, esultanza (15/11/2026; documento `docs/b40/fine-partita-v2.md`)
- **Trofei**: catalogo e soglie in una sola tabella, `natpf_trofei.js` (`TROPHY_TIERS`, `LOVE_BASE`, `RE_MIN`); funzioni pure
  `trophyTier`, `trophiesOf` (doppioni: «In serie» dentro «Game a zero» e «Rimonta»), `cardTrophies` («Prima volta» sempre in
  vista, al posto del terzo), `nextTrophy` (testo e `short`). Banco delle soglie: `scripts/audit/b40-trofei.mjs` (8000 partite,
  contatori e trofei veri; `--veloce` è deterministico e lo prova un test). Le soglie sono **provvisorie** (giocatori
  simulati): rimisurare **Asso e Razzo dopo il B48** e tutte con il registro dello stand. «Asso» = servizi vincenti (ace o
  risposta non rimandata in campo), perché l'ace con i servizi del telefono simulati non esce mai.
- **Contatori** in `natpf_match_stats.js`, sempre in sola lettura (impronte delle partite uguali: test b33 e b40): chi
  aggiunge un contatore lo mette in `countPoint`/`addShot` e in `sideSummary`, mai nel motore. Il colpo del compagno del
  doppio non conta se arriva con `partner: true` (il B49 lo passerà da `natpfTeamHit`, deciso prima della chiamata).
- **Prima partita e record di oggi**: `natpf_ui._noteDay` per tutte le partite di questo computer (prima della classifica);
  `natpf_events.visitorMatches` (sessione) si azzera con nome diverso, `forgetGuest` (Nuovo/Prossimo giocatore, chiosco);
  record nel tabellone del giorno (`best`, solo valori, fuori dal CSV); stesso schermo `natpf_split_ui.notePlayed`.
- **Card** (`natpf_end_card.js`, modello e HTML puri) in `#victory-cards` dentro `.end-body` (con `display: contents` senza
  card: schermata del B35 identica). Nello stesso schermo la card **è** la `.end-player` del B35 (`.end-pname`, `.end-chip`
  sul nastro, i due riquadri): le prove la leggono così. Misure in `--eu` come il B35; `.end-cards` ridefinisce `--eu`
  nelle aree quasi quadrate. La finestra del ritratto ha il colore pieno `ART_BG` della cornice, che è anche il fondo dei
  fotogrammi 3D (il canvas del gioco non ha trasparenza).
- **Esultanza e applauso** (`player_body_animation.js`): in `MATCH_OVER` la reazione del punto (la fa partire il motore in
  `_awardPoint`: `lastPointWinner` nel motore non esiste) diventa `cheer`/`clap` in loop con periodo `CHEER_PERIOD`; tutto
  quello che si muove nel loop deve essere multiplo di 9,2 rad/s (niente oscillazioni d'attesa: `loopStill`), altrimenti i
  fotogrammi non si chiudono (test: posa dopo un periodo entro 1 mm). La racchetta della reazione vale anche con
  `racket_kinematics`. Mascotte 3D: racchetta orizzontale e mano libera vera nell'applauso (`natpf_mascot_rig.poseArm`).
- **Ritratti 3D** (`natpf_ritratti.js`): cattura prima di `render()` in `_natpfFrame`, finestra al centro del canvas (sotto la
  card), layer 5 sul personaggio e sulle luci, `scene.background = null`, `shadowMap.autoUpdate = false`, scissor/viewport
  rimessi; il personaggio fotografato non segue il motore (`natpfPortraitHold`) e avanza con
  `_updatePlayerAnimation(a, dt, true)` (senza telefono né webcam). Chi cambia le luci dell'arena o il materiale dei
  personaggi riguarda `programmi` nella riga `fine.ritratti` (deve restare 0).
- **Arena ferma sotto la card**: `_natpfFrame` chiede a `ritratti.frozen()` (schermata finale con i numeri in vista) a ogni
  fotogramma: niente strade da agganciare una per una. Ridisegno con `natpfBackdropDirty` (ridimensionamento). Una prova che
  conta i disegni dell'arena a fine partita deve saperlo (`natpf-fine-partita-ritratti`).
- (Ripresa del 15/11) Asso e Razzo **rimisurati con il B48 dentro**: differenze sotto 1,5 punti nella miscela delle
  prime partite, soglie invariate (`docs/b40/b40-trofei-risultati-dopo-b48.txt`).

## B49 · Doppio contro la CPU: compagno che gioca da solo (15/11/2026, versione 2026-11-14.7; documento `docs/b49/doppio-compagno.md`)
- **Solo nel doppio contro la CPU** (`newDoubles`: non sfida tra due computer, non stesso schermo). Di base «Gioca da
  solo» (`natpf-tennis.compagno`, `?compagno=gesto|solo`): il compagno prende le volée entro 0,5 m dalla sua posizione
  d'attesa (1,4 m · 5,1 m), mai la risposta al servizio; «Con il tuo gesto» rimette il comportamento di prima.
- Pressione degli scambi lunghi sullo scambio di chi gioca (`exchangeStrokes`), non sullo scambio della squadra.
- **Il colpo del compagno non conta nei numeri della partita né nei trofei** (`hitCountsForStats`, anche con il gesto).
- Misure (15/11): i sei obiettivi del piano rispettati; il più stretto casual · amatore −7,8 punti sul singolo (limite ±8).

## B50 · Prova del ritardo dello schermo (15/11/2026, versione 2026-11-14.7; documento `docs/b50/ritardo-e-pulizie.md`)
- Valore salvato = **ledwall − riferimento del monitor** (riferimento valido 12 ore); senza riferimento il misurato (con il
  tempo di chi gioca). Proposta = mediana con le ultime due prove salvate, a 5 ms, tra 0 e 200; vale per i due telefoni.
- I colpi della prova passano dalla sonda (`probeSwings`) e **non arrivano al motore**.
- Limite noto: con colpi irregolari (σ ≥ 60 ms) la stima accettata può sbagliare di 40–100 ms; la soglia non si stringe
  (la persona normale scenderebbe sotto il 95% di prove valide). Allo stand: 2–3 prove con la stessa persona.
- Blocco dell'orientamento del telefono acceso davvero dalla 14.6 (correzione `let screen` → `viewScreen`, B51).

## B51 · Telefono bloccato in partita (15/11/2026, versione 2026-11-14.6; documento `docs/b51/telefono-bloccato.md`)
- Il PC chiede il blocco (`tl`) durante scambi di prova, conto alla rovescia e partita, se «Blocco del telefono in
  partita» è Sì (di base); il telefono conferma (`lk`). Sblocco da solo quando il gioco offre un tocco; dello staff con due
  dita ferme 3 s e «Sblocca», o dal PC. Lo sblocco manuale vale per l'attività in corso.
- La pagina non può impedire di uscire da Chrome con i comandi di Android: per quello «Fissa app» (guida §8.6). APK solo
  se dopo il B51 serve ancora (decisione dell'utente).

## Racchetta delle mascotte al colpo e riga del pannello (ripresa del 15/11/2026, sera)
- **Racchetta fuori dalla testa grande (`natpf_racket_clear.js`, B24) e punto d'impatto**: il «difetto noto dal B32» (3
  controlli di `natpf-lob-drop` «al colpo le corde sono dove erano», rossi anche sulla 14.5 e prima del B32) **non si
  corregge**: il colpo lo decide il motore con la palla ancora a 0,4–2,3 m dalle corde disegnate, e nella posa d'attesa la
  racchetta del motore sta dentro la testa grande. Provato a spegnere lo scostamento con la palla in arrivo entro 0,45 s e
  0,25 s: i colpi con la racchetta spostata scendono da 11 a 1, ma la racchetta nella testa durante l'attesa sale da 18 a
  172–284 passi (molto più visibile). Si tiene lo scostamento; il controllo ora chiede corde al più 10 cm da dove le
  mette il motore (misurato: al più 5,7 cm, scostamento al più 16 cm, palla a metri).
- **Riga sotto le voci del pannello dello stand**: ad altezza fissa (51 px a 720×720, 32–36 px a 1024×600 e 1366×657, 16 px
  a 1920×540) per non far tremare il pannello (B41.3 difetto 8). Lo «spazio vuoto di 45–50 px» del resto n. 5 della
  revisione B41.3 è questa riga: resta così.

## B52 · App Android dello stand «NATPF Racchetta» (15/11/2026 sera; documento `docs/b52/app-android.md`)
- Decisione dell'utente: **«Fissa app» automatico** (`startLockTask` senza Device Owner), non il chiosco completo. App
  sottile in `natpf-android/` (Java, nessuna libreria oltre al lettore di QR `zxing-android-embedded`): WebView con la
  pagina vera del telefono, niente copia della pagina nell'app. La pagina non sa niente dell'app, salvo lo script
  iniettato (`ORIENTATION_SHIM`: schermo intero già concesso, orientamento al ponte `NATPFApp.lock`) e lo user agent con
  `NATPFApp/<versione>`. Il patto è provato da `tools/e2e/natpf-app-android.mjs`, che legge lo script da `MainActivity.java`.
- QR letto **dentro l'app** (da Android 12 i link della fotocamera vanno sempre al browser); in più «Condividi» e i link.
- Chiave di firma **mai nel repository**: segreti `NATPF_ANDROID_KEYSTORE_B64` e `NATPF_ANDROID_KEYSTORE_PASSWORD` per il
  workflow `natpf-android.yml`; senza, APK di prova solo negli Artifacts. Versione dell'app (`appVersion`, `appCode` in
  `natpf-android/app/build.gradle`) indipendente da quella del gioco.
- Non provata su un telefono vero (niente emulatore nel contenitore).
- **1.0.1 (16/11)**: le librerie Android possono richiamare classi che non dichiarano (il lettore di QR usava AndroidX senza
  portarlo: l'app si chiudeva al tocco). Build, test e lint non lo vedono: **`natpf-android/controlla-classi.mjs`** (anche
  nel workflow) controlla le classi richiamate dall'APK. Dipendenza `androidx.core:core:1.6.0` (leggera, senza Kotlin).
- **1.0.2 (16/11)**: il certificato del PC dello stand si accetta nella WebView solo per l'indirizzo di rete locale del QR
  (`RacketLink.trustStandCertificate`, `SslErrorHandler.proceed`); dopo un errore della pagina l'app non si fissa e lo
  dice. **1.0.3** (altro agente, 16/11): `adjustResize` e margine della tastiera (per il nome del B54).

## B54 · Nome del giocatore scritto sul telefono (16/11/2026, versione 2026-11-16.1; documento `docs/b54/nome-dal-telefono.md`)
- Decisioni dell'utente: facoltativo con «Salta» in alto a destra, **prima** di «Sono pronto» (passo a sé), campo vuoto per
  un giocatore nuovo e il nome di prima nella rivincita, filtro delle parole più correzione dello staff dal PC.
- Il computer decide (`natpf_ready_go.js`): chiede il nome ai telefoni pronti sulla pagina «Pronto per la partita»
  (`offerName`, messaggio `nm` con `id`), poi offre «Sono pronto». Solo alle pagine che lo dicono (`dev` con `nm 1` →
  `device.names`): le pagine di prima non ricevono messaggi nuovi. I nomi si richiedono a ogni arrivo sulla pagina, non
  dopo un foglio dello staff. Il nome va dove va quello scritto sul PC (nickname contro la CPU, `natpfSplitNames` nello
  stesso schermo); tabellone contro la CPU con il nome al posto di «Tu» (`rowNames({ myName })`).
- Regole del nome in **un solo posto**, `site/js/tennis/player-name.js`, usato dal telefono e dal computer
  (`natpf_events.validNickname` lo riesporta). Il computer ricontrolla sempre. Nel registro mai il nome.

## B55 · Ritorno alla versione di prima (16/11/2026, versione 2026-11-16.6; documento `docs/b55/versione-di-prima.md`)
- Solo nel programma Windows: storia `storico.json`, installer della versione di prima e di quella in uso tenuti, riscaricati
  da `windows/versioni.json` (scritto dal workflow) con lo sha256; `natpfDesktop.updates.rollback()`; pulsante in Opzioni →
  Aggiornamenti con due clic. La versione lasciata non si ripropone finché non ne esce una più nuova.

## B53 · «Movimenti come nel video» sugli altri colpi (15/11/2026 sera; documento `docs/b53/colpi-dal-video.md`)
- Decisione dell'utente: estendere la prova del B23 agli altri colpi. Modulo a parte `natpf_strokes_video.js` (il dritto
  del B23 resta identico), stesso interruttore e stessi vincoli: racchetta del motore nell'intorno dell'impatto, solo
  disegno, ossa identiche su «No». Ordine in `player_body_animation.js`: `svPre` prima di `fvPre`, `svPost` dopo `fvPost`.
- Nel trailer ci sono anche il **rovescio** (4,5–6 s) e la **schiacciata** (7–8 s); **servizio e volée no** (si fanno
  nello stile del video, dichiarato).
- Rovescio (B53.1, versione 2026-11-15.1): due mani nella preparazione e verso l'impatto, **mano libera aperta nel
  finale** (con le due mani sopra la spalla copriva gli occhi delle mascotte: `natpf-mascotte-3d.test.mjs`). Rotazione
  della preparazione 0,78 rad (0,85 superava di poco la soglia di scatto del B23, 0,26 rad tra due fotogrammi).
- Rovescio, racchetta: **niente scostamento nella preparazione** (chi gioca parte a 0,24 dello swing: lo scostamento
  spariva in un fotogramma, scatto 740 mm contro 624); fuori dallo swing la posa si scioglie in ~0,4 s e la mano torna a
  1,6 unità/s **meno quanto la sposta il dritto del B23 nello stesso fotogramma** (alla palla che passa dal rovescio al
  dritto i due moduli muovevano bacino e mano nello stesso verso: soglie del B23 fuori dallo swing superate). La misura degli scatti della prova del B23 tiene il segno dei
  quaternioni continuo.
- Schiacciata (B53.2, versione 2026-11-15.2): il salto (14 cm) **parte 0,06 s dopo l'impatto**, dopo la zona libera
  della racchetta (0,2–0,46): all'impatto il personaggio è a terra come prima. Nella prova del B23 il pallonetto per la
  schiacciata è il secondo colpo dello scambio (sulla risposta al servizio niente schiacciata, B48.1).
- Volée (B53.3, versione 2026-11-15.3): riconosciuta dall'animazione **dalla posizione** (a meno di 7 m dalla rete,
  `atNet`), non dallo swing (il motore non ha uno swing di volée). A rete il dritto del B23 e il rovescio da fondo non si
  applicano; pose corte, niente saltello. Campo `where` delle voci di `SV_STROKES`: 'base', 'net', 'any'.
- Rilascio: **la versione si cambia prima del controllo rapido** (la build che finisce nello zip la fa il controllo
  rapido: lo zip della 15.2 era uscito con la 15.1 dentro ed è stato rifatto dal commit salvato).

## B58 · Lob e Drop a fine partita, solo fiera (16/11/2026; documento `docs/b58/mascotte-fine-partita.md`)

- Le 20 animazioni stanno in `natpf-tennis/public/media/mascotte/` come **WebP animati con il fondo trasparente**
  (le GIF consegnate avevano il fondo bianco pieno: sulla schermata blu un quadrato bianco). Per rifarle da GIF nuove:
  `docs/b58/fondo-trasparente.py`, poi controllo a occhio di tutti i fotogrammi su fondo blu (le parti bianche del
  peluche, fascia e polsini di Drop, toccano il fondo: il riempimento passa solo dal colore esatto del fondo).
- Posto (decisione dell'utente del 16/11, 16.10): **nella finestra del personaggio della card**, a sinistra, al posto del
  ritratto (`img.card-mascot` in `.card-art`, `data-mascot="1"` sulla card: ritratto SVG e canvas 3D nascosti, i ritratti
  3D non si montano). Non accanto al titolo (16.9, rifiutato: «non sopra la schermata della vittoria»).
- Regola: una per card con l'esito della card (nello stesso schermo vittoria per chi vince e sconfitta per chi perde, a pari
  nessuna), mai una della partita prima (chiave `natpf-tennis.mascotte`, `last` è l'elenco della partita prima); due
  prenotate e caricate in anticipo. Se il file manca, `mountMascots` toglie l'immagine e torna il ritratto disegnato.
- CSS: un'`img` in posizione assoluta prende la larghezza propria (320 px) anche con `left` e `right`: serve `width`.
- **Solo FIERA**: `mascotsOn()` vuole `window.natpfDesktop` (o il server di sviluppo). Lo zip Cloudflare toglie le
  cartelle di `FIERA_ONLY` (`scripts/pacchetto-cloudflare.mjs`): con le mascotte passava i 25 MB. Una cartella nuova
  di `public/` pesante e solo per lo stand va aggiunta lì.

## B59 · Conto «Allenati un po'!» prima degli scambi di prova (17/11/2026; documento `docs/b59/conto-allenati.md`)

- Lo stesso riquadro e lo stesso controllore del conto della partita (B47, `natpf_prematch.js`) in versione
  `kind: 'trial'` (`beginTrial`): testi da `prematchTexts`, a zero la scritta grande «Allenati un po'!» con lo stile
  `style-start` (la transizione di «Si gioca») e la voce `cue('go')`, poi `onDone` fa partire le palle
  (`natpf_trial.js`, fase `count` → `intro` con `TRIAL.afterCount`). I messaggi ai telefoni portano `trial: 1`
  (`countFlash` del telefono: «Allenamento tra», «Allenati un po'!»); le pagine vecchie dicono «Si gioca tra» finché non
  si ricaricano (B54.1).
- Niente conto con `resume` («Ricalibra»). «Salta ›» e chiusura degli scambi chiamano `prematch.cancelTrial()`.
- Nei test gli scambi di prova durano `COUNT_EXTRA_S` (3,2 s) in più e la prima palla arriva dopo `COUNT_MS`
  (`test/trial-world.mjs`): usarli invece dei numeri scritti a mano.

## B60 · km/h dei colpi nel registro (17/11/2026; documento `docs/b60/kmh-dei-colpi.md`)

- Riga «colpo»: `kmh` copiato da `natpf_match_stats.shot` (agganciato in `registro_registratore._installa`:
  `E.natpfStats` esiste già, `natpf_ui` lo crea prima del registro) nella riga aperta di chi ha colpito.
  Campo già nella lista del Worker: aggiungere campi nuovi al registro vuole il Worker ricaricato dall'utente, questo no.
- Riassunto: «Velocità dei colpi (B60, trofeo Razzo)», con il massimo per partita (colpi e servizi) solo per le partite
  che hanno i km/h dei colpi.

## B61 · Collaudo dello stand del 17/11 sulla 17.1 (documento `docs/b61/collaudo-17-11.md`, versione 2026-11-17.2)
- **Mascotte, personaggio**: segue la card (`natpf_mascotte.mascotCharacter`): look `drop`/`lob` della card; senza (personaggi
  classici) con due card Drop sul `player` e Lob sull'`opponent`, con una card sola a caso. `takeFor` accetta `{ outcome, who }`.
- **Mascotte sempre animate**: decisione dell'utente («ti ho chiesto esplicitamente gif e quindi immagini animate»): niente
  fermo con `prefers-reduced-motion` (chi rimette un fermo di accessibilità lo chiede prima all'utente). La figura intera si
  muove con `transform` (`.card-mascot[data-outcome][data-move]`, giri a/b/c da `mascotMove`); le prove misurano il posto
  con il giro fermo a 0 (`natpf-fine-partita`, `mascotMove`).
- **Stesso schermo, una sola scena per due camere**: quello che dipende da chi guarda (oggi le scritte TORINO del campo) si
  gira solo per il disegno della metà del Player 2 (`natpf_arena.viewFrom(-1)` … `viewFrom(null)` in `natpf_split.render`).
  Chi aggiunge scritte o oggetti «verso chi gioca» nell'arena li mette in `setViewer` di `site/js/tennis/arena.js`.
- **Anello a terra del colpo**: nello stesso schermo anche per il Player 2 (`NatpfShotFeedback.onSplitFeedback`; `V.local.other`
  tiene il verdetto del Player 2 fuori dall'etichetta del gesto del Player 1). Negli scambi di prova nessuno (B28).
- **Registro**: campo `pl` della riga «colpo» (lato della palla rispetto a chi colpisce, + a destra, 0 entro 0,3 m), con
  `lato` dice i colpi dalla parte opposta alla palla; riassunto «Dritto e rovescio dalla parte della palla (17/11)». Campo
  nuovo nella lista dei campi (non in fondo: le prove del Worker «di prima» tolgono quelli del B36.0 dalla coda).

## B62 · Salvaschermo (17/11/2026; documento `docs/b62/salvaschermo.md`, versione 2026-11-17.3)
- `natpf_screensaver.js`: dopo `secs` (60 · 120 · 300 · 0 = spento; di base 60 nel programma Windows e in sviluppo, 0 nel
  browser) senza attività del chiosco (`natpf_kiosk.last`: PC e telefoni) e con il menu aperto (qualunque pagina), la partita
  dimostrativa del motore (`autoPlayMode`, `_setupMidRallyShowcase`) gira a schermo intero sotto una fascia; il menu resta
  aperto e nascosto (classe `natpf-salvaschermo` sulla radice), `menuBackdrop()` è falso mentre è acceso.
- Il risveglio sta in cattura sulla finestra ed è creato prima del menu (`NatpfUi`, subito dopo la tastiera a schermo): il
  gesto che sveglia e il resto dello stesso gesto per 0,5 s non arrivano alla pagina. Chi aggiunge un ascoltatore in
  cattura sulla finestra prima di lui deve sapere che lo vede anche durante il salvaschermo.
- Chi aggiunge un foglio o uno stato che non va coperto lo mette in `saverBusy`.

## B63 · Mascotte 3D con animazioni nuove (17/11/2026; `docs/b63/mascotte-3d.md`) · ANTEPRIMA, interruttore spento di base
- `natpf_card_moves.js`: 3 movimenti di vittoria e 3 di sconfitta (tutto il personaggio: passi, giravolta, saltelli,
  inclinazione) sopra le reazioni del corpo «cheer», «clap» e la nuova «sad» (`player_body_animation.js`, `SAD_W`); giro di
  `CARD_LOOP` = 3 periodi del salto, 24 fotogrammi. Interruttore `?mascotte3d=1` / `natpf-tennis.mascotte3d` = '1' finché
  l'utente non approva l'anteprima; acceso, niente GIF del B58 nella card.
- `natpf_ritratti.js`: il personaggio torna al suo posto (posizione e rotazione) al rilascio e tra le fette della
  fotografia, così l'arena sotto la card non lo mostra saltare. `playFrame(t, K, period)`.
- Le GIF del B58 si spengono a mano con `natpf-tennis.mascotteGif` = '0' (le usa la prova dei ritratti 3D nel server di
  sviluppo, dove altrimenti la card mostrerebbe le GIF).

## B67 + B69 · Mascotte 3D accese di base e balletti (18/11/2026; `docs/b67/pose-mascotte.md`, `docs/b69/balletti-mascotte.md`)
- Approvate dall'utente il 18/11. **Accese di base** (`cardMovesOn`: spente solo con `?mascotte3d=0` o
  `natpf-tennis.mascotte3d` = '0') **solo dove in campo ci sono Lob e Drop** (`cardUses3d`: look della card 'drop'/'lob',
  non con `?ritratti=svg`; `cardsUse3d`: tutte le card, il giro della cattura è uno). Programma Windows e web. Con i
  Classici niente cambia: GIF del B58 dove ci sono (`hud_ui`: `rot = cv0 && !cardsUse3d(cv0) ? mascotRotation() : null`),
  altrimenti il ritratto del tennista.
- Movimenti: 10 di vittoria e 5 di sconfitta in `CARD_MOVES` (i balletti in `natpf_card_balli.js`, `dance: true`). Un
  balletto è `at(u)` (tutto il personaggio, metri) + `mascot(u, rig)` (posa nel sistema del modello). Pose sulle 8 battute
  del giro con `beats(u, keys, { hold, ease })` (sosta, poi arrivo con rimbalzo); `mixPose` fonde pose con le stesse chiavi
  (le stringhe e i booleani cambiano a metà: non mescolare `racket` in mano e `rest` nello stesso balletto).
- Rig della card: `legs: { a, b }` mette i piedi (spostamento dalla pianta, alzata ≥ 0; senza, i piedi seguono il
  tennista come prima); `rest.frame: 'ground'` = racchetta ferma a terra nel posto di partenza (`natpfCardPose.base`,
  messo da `applyCardMove`); `fist: true` chiude a pugno anche la mano libera. Le braccia del peluche sono corte (0,18
  del modello) e la testa è metà del pupazzo: niente mani sopra la testa né dietro la schiena; tenere l'allungamento
  sotto 1,9 (prova).
- `applyCardMove`: il giro (`yaw`) cambia segno con la radice specchiata (mancino), così «verso il lato libero» vale per
  tutti. `pickCardMoves(esiti)`: un movimento per card, mai uno della partita prima per lo stesso esito né due uguali
  nella stessa partita; memoria `natpf-tennis.mosse3d` (id o lista per esito).

## B64 · Ridondanze tolte (17/11/2026; `docs/b64/ridondanze.md`)
- Decisione dell'utente: fascia una volta sola, livello CPU senza doppioni, impostazioni doppie; la mano resta com'è.
- La fascia dello stesso schermo resta in «Collega» (la partita parte da sola da lì); alla rivincita «Stessi giocatori,
  stesse fasce» con «Cambia fascia». Contro la CPU la rivincita continua a chiedere «Chi gioca» (B47).
- Le righe tolte dalle Opzioni sono nascoste (`data-b64="doppione"`), non cancellate: il codice che le dipinge serve alla
  pagina «Pronto per la partita» e alla pausa. Chi le rimette toglie la classe `hidden`.

## B65 · Classifica di oggi a fine partita (17/11/2026; `docs/b65/classifica-fine.md`)
- `natpf_classifica_fine.js`: 5 s dopo la schermata finale (evento `natpf:victory`) la finestra con le prime 5 e la riga di
  chi ha giocato, per 8 s; timer suo (setInterval), non il ciclo del motore, che a schermata finale aperta può non avanzare.
- Classifica del giorno: `MATCH_KEEP` = 3000 (posizione vera fino a lì); nello stesso schermo solo chi vince
  (`recordSplitWin`, livello Evento per il punteggio, `split: true`), senza nome vero fuori classifica. I trofei e la
  pillola della schermata finale usano la posizione solo contro la CPU (lo stesso schermo non li cambia).
- Prove nel browser: `tools/e2e/th.mjs` la spegne (`natpf-tennis.classificaFine` = '0') come il salvaschermo.


## B66 · Registro dello stand: sensori, calibrazione, prestazioni, precisione dei gesti (18/11/2026; `docs/b66/registro-sensori.md`)
- Formato delle righe **3**. Campi nuovi in `CAMPI_B66` (una riga sola, prima di quella del B36.0, identica nel Worker):
  i test fanno un «Worker del 17/11» togliendo quella riga e provano che accetta le righe nuove senza le misure.
  Attenzione ai nomi: `rete` c'era già (colpo a rete, B31), per questo la rete del telefono è `wifi`.
- Telefono (`site/js/tennis/phone-stats.js`): campioni (`sq` nello stato `st`, uno per stato: si azzera a ogni rapporto),
  blocco dei tocchi (`lc`, conti dall'apertura della pagina: il PC fa le differenze e riparte se tornano indietro), app
  (`ap`, solo numeri, letto al più ogni 5 s); colpo con `gw` (buco nel gesto) e `mg` (picco/soglia, da `swing-detect.js`:
  un campo in più dopo ogni decisione, impronta dei gesti del 28/10 invariata); `dev` con `av` (versione dell'app).
- PC: `registro_misure.js` (`MisureTelefono` per telefono e partita, `Pause`); `natpf_phone_racket.onState` (ogni «st»);
  `ui._holdAction` avvolto per le pause del Player 1, il Player 2 dello stesso schermo letto al secondo. I colpi fuori
  dalla partita (scambi di prova, allenamento) usano una `MisureTelefono` a parte solo per la riga «colpo».
- App 1.0.4: `Bridge.stato()` → `PhoneStatus.json` (numeri; rssi −127 = Wi-Fi assente). Mai SSID/BSSID/indirizzi.
- Mediana vera (media dei due di mezzo) nelle misure del gioco; il riassunto usa i suoi percentili (`Misura.p`).

## Sensori presi dall'app NATPF Racchetta (B71, 19/11/2026; `docs/b71/sensori.md`)

- Con l'app 1.0.5 i campioni li dà `SensorManager` (`natpf-android/.../SensoriNativi.java`, `CampioniNativi.java`) a lotti,
  con l'istante vero; la pagina (`site/js/tennis/sensori-nativi.js`) li usa **solo** dopo una prova con devicemotion
  (gravità e rotazione uguali per segno, assi e unità) e torna da sola al browser se l'app si ferma. Senza l'app (Chrome) il
  percorso dei sensori è quello di prima: l'impronta `933e330650269e1e` dei gesti del 28/10 vale per tutti e due i percorsi
  (`tools/test/sensori-nativi.test.mjs`).
- Unità e assi di devicemotion di **Chrome su Android** (codice di Chromium, 19/11): accelerazione con e senza gravità
  = `TYPE_ACCELEROMETER` / `TYPE_LINEAR_ACCELERATION` x, y, z in m/s² con il segno grezzo di Android; `rotationRate` =
  `TYPE_GYROSCOPE` in °/s con **alpha = x, beta = y, gamma = z** (non z/x/y della specifica); tutto arrotondato a 0,1.
  Chi cambia i sensori dell'app tiene questa corrispondenza: il riconoscimento è tarato su questi numeri.
- Ritmo di 60 Hz anche con i sensori dell'app (griglia di 16,7 ms con 4 ms di tolleranza): soglie e filtri dei gesti sono
  tarati a 60 Hz. Il passaggio a 200 Hz (fase B) chiede gesti a tempo e ritaratura: decisione dell'utente.
- Schermo spento giocando: l'app lo riaccende solo se la pagina dice `inUso` (o, con pagine di prima, se è fissata), al più
  due volte in 20 s. Con `targetSdk` ≥ 35 servirà il permesso `TURN_SCREEN_ON`. Revisione: un wake lock **parziale** a tempo
  tiene sveglia la CPU tra lo spegnimento e la riaccensione (`postDelayed` si ferma nel sonno profondo); con la pagina
  nascosta (schermata dello staff) o cambiata «in uso» non vale (`RisveglioSchermo.azzera`).
- Ritardo tra browser e app (revisione): la prova all'avvio lo misura sugli stessi movimenti (`stimaRitardo`, 0–40 ms) e,
  con l'app, lo somma all'istante dei campioni: i colpi restano con **l'istante del browser**, su cui sono tarate le
  finestre del tempo. Va nel registro (`tq.lg`). Formato delle righe del registro: **4** dal B71.

## B72 · Servizio che lampeggia, «Avversario», lingua IT/EN dal telefono (19/11/2026, versione 2026-11-19.1; `docs/b72/*.md`)

Richiesta dell'utente del 19/11 (prodotto FIERA, codice comune: vale anche nel web).
- **Servizio** (`natpf_serve_alert.js`, `natpf-servizio.css`, `docs/b72/servizio.md`): solo in partita e solo quando batte un
  giocatore umano di questo computer, la casella «Al servizio» lampeggia (1 Hz, solo luce e anello: niente scala, la
  posizione in pixel del B37.1 resta) dalla posizione di servizio al lancio; dopo **3 s** fermi senza lanciare
  (`SERVE_HALO.afterS`, conto `idle` del coach) un alone giallo pulsa sui bordi interni dell'area del gioco: tutta l'area
  a una vista, solo la metà di chi batte nello stesso schermo (`data-half`). Spariscono al lancio, in pausa, a fine punto,
  nel menu e nel replay; la pausa azzera l'attesa (`serveCoach.hold()` da `_syncPause`). Niente negli allenamenti, nei
  minigiochi e negli scambi di prova; in prima persona niente casella, l'alone sì. Riduzione del movimento: 2,4 s.
- **«Avversario» al posto di «CPU»** in tutti i testi visibili (`docs/b72/avversario.md`): «Avversario», due avversari
  «Avversari», CPU compagna «Compagno». Le chiavi interne del motore restano inglesi e con CPU (es. 'CPU DROP SHOT').
- **Lingua IT/EN dal telefono, per giocatore** (`site/js/tennis/lingua.js`, `natpf-tennis/src/natpf/natpf_lang.js`,
  `docs/b72/lingua.md`):
  - protocollo: telefono → gioco `{ t: 'lang', l }` al tocco e `{ t: 'lang', l, k: 1 }` come annuncio a ogni collegamento
    (vale solo se il gioco non conosce ancora quella lingua); gioco → telefono `cfg` con `lg: 'it'|'en'`, come la mano;
  - «Nuovo giocatore», chiosco e «Prossimo giocatore» della fiera rimettono **IT** ai telefoni (`resetHands` →
    `natpf_lang.resetLangs`; nello stesso schermo anche dalla strada 'split' di `resetVisitor`); al riavvio del programma no;
  - regola dello schermo: a una vista la lingua del giocatore di questo computer; nello stesso schermo ogni metà nella
    lingua del suo giocatore; i testi a tutta larghezza in inglese solo se tutti e due hanno scelto EN;
  - restano **in italiano**, di proposito: menu, lobby, impostazioni, pagine e pannelli dello staff, diagnostica e
    `LAG_FAIR_NOTE`, riassunto del registro, toast, pulsanti della schermata finale. I nomi scritti dai giocatori non si
    traducono (`nameTx` traduce solo i nomi dati dal gioco);
  - la pagina del telefono non usa lookbehind nelle espressioni regolari (iOS < 16.4 non carica il modulo: prova
    «nessun `(?<`» in `tools/test/b72-lingua.test.mjs`);
  - la lingua **non** va nel registro.
- **Due significati di `lg`** (attenzione): nel **cfg** (gioco → telefono) `lg` è la **lingua** (B72); nello **stato del
  telefono** (telefono → gioco, `registro_misure`, riga `tq`) `lg` è il **ritardo** in ms dei campioni del browser su quelli
  dell'app (B71). Direzioni diverse, nessuno scambio; non riusare il nome per altro.

## B73 · Direzione «Nuova» (B36.1, interna), passi veri delle mascotte, richieste di rete lette sempre (20/11/2026; `docs/b73/*.md`)

Richiesta dell'utente del 20/11 (FIERA): «Vai avanti su 4, 6 (falli), tecnico».
- **Direzione dei colpi** (`natpf_direction.js`, `docs/b73/direzione-b36-1.md`): voce del pannello dello stand «Direzione
  dei colpi», subito prima di «Mira del telefono». **Classica di base = gioco identico** (impronta di 10 000 colpi,
  `audit:legend` riga per riga). «Nuova · in lavorazione» è **interna**: non si fa provare ai visitatori fino al traguardo A
  del piano. Salvata in `natpf-tennis.direzione`; chiosco e «Nuovo giocatore» non la cambiano; il motore la legge con
  `natpfReadDir()` a inizio partita, minigioco, allenamento e scambi di prova (non con «Ricalibra» a partita in corso);
  nella sfida tra due PC l'host la manda nello snapshot (`dir`) e il P2 la scrive nel suo registro dopo il primo snapshot.
  Registro: i campi `dir` (partita) e `nr` (colpo) del B36.0, nessun Worker nuovo. Regola «Nuova» solo per i telefoni con
  la forma, non per la schiacciata; il colpo super prende la direzione del colpo da cui nasce (piano §5.2 chiarito).
- **La cima resta troppo imprecisa** (registri del 18–19/11, `docs/b73/misure-fiera-18-19.md`): metà dei colpi entro ±58°,
  60% oltre 45° (il cancello del piano ne accetta il 5%); girando di 20° la palla andrebbe dalla parte giusta il 61% delle
  volte. **Indizio da verificare prima di ogni passo della B36**: Chrome su Android manda `rotationRate` con alpha = x, beta
  = y, gamma = z (`docs/b71/sensori.md`), ma `face-tracker.js` e `swing-detect.js` integrano l'orientamento nell'ordine W3C
  (alpha attorno a z). Sui campioni veri del 28/10 l'errore sulla gravità è 5–10° con l'ordine di Chrome e 31–98° con
  quello del codice. iPhone (Safari) segue invece il W3C: una correzione deve distinguere le piattaforme e ha bisogno delle
  prove dei gesti.
- **Saturazione dell'accelerazione**: pesa poco. Tempo, forza, km/h, colpo super, verso e cima vengono dal giroscopio;
  l'accelerazione entra solo nella «salita della testa» (tipo di colpo). Nessuna correzione adesso.
- **Richieste di rete: la risposta si legge sempre** (`natpf_fetch.js`: `drain`, `sendAndForget`). Un
  `fetch(...).catch(()=>{})` che non legge la risposta tiene aperta la richiesta in Chromium: dopo ~180 colpi tutte le
  richieste della pagina falliscono con `ERR_INSUFFICIENT_RESOURCES` (registro, sfida tra due PC, `/lan/status`).
- **Mascotte**: nella card i piedi stanno nel riferimento del suolo (`cardLeg`, `legs.frame 'ground'`): il piede d'appoggio
  resta fermo, l'altro fa il passo (`natpf_card_passi.js`); movimenti nuovi «Quattro passi di festa» e «Passi indietro, a
  testa bassa». In campo `soleSupport`/`footRaise`: punta e tallone non entrano nel campo.
- **Prove nel browser**: una misura del costo del disegno aspetta che la scheda grafica abbia finito (prima lasciava 25
  minuti di disegni in coda a SwiftShader); il server PeerJS di prova gira in un processo a parte (i suoi timer non si
  fermano); `lan-e2e` usa il telefono simulato nella presa insegnata.

## B74 · Ordine degli assi del giroscopio su Android (20/11/2026; `docs/b74/verifica-assi.md`, `docs/b74/assi-giroscopio.md`)

- **Fatto verificato**: Chrome su Android (e l'app NATPF Racchetta 1.0.5, che copia Chrome) manda `rotationRate` con
  **alpha = x, beta = y, gamma = z** (°/s, segni positivi); il codice del telefono la legge come W3C (x = beta, y = gamma,
  z = alpha). Sui dati veri del 28–29/10 la gravità prevista dal giroscopio sbaglia di 5,2° con l'ordine di Chrome e di
  20,7° con quello del codice. iPhone: non verificato (nessun campione grezzo), resta W3C.
- **Il riconoscimento di oggi è tarato sull'ordine sbagliato** (soglie di INTENT, VERTICAL, VERSE, profilo semplice,
  impronta B66 dei gesti veri): con la correzione cambia il tipo nel 50–58% dei colpi veri e il verso nel 42% con il
  profilo semplice. Per questo la correzione è dietro la voce dello stand **«Assi del giroscopio»**, **«Come oggi» di
  base**; «Corretti · prova» solo dopo la prova dello staff sul telefono vero e una giornata di registro, poi ritaratura.
- **Dove**: un solo riordino all'ingresso (`racchetta.js` feedSample con `motion-sign.js`: `rotOrderFor`, `codeRotation`,
  `rawRotation`), solo Android; `raw` resta in ordine Chrome (statistiche, prova app/browser, flusso `rs` con `o:'c'`).
  Nessuna modifica a face-tracker, swing-detect, gesture-intent, stroke-shape, calibration e alle soglie. Il gioco manda
  `ax:1` nel cfg solo con la voce accesa; il telefono rifà la calibrazione al cambio; il profilo salvato si riusa solo con
  lo stesso ordine (`ro`); il computer butta aimModel, riseModel, faceModel e learner (`_axesSeen`).
- **Registro formato 5**: campo `assi` nella riga «partita» (stand e telefoni). Il Worker va ricaricato.
- Il telefono simulato dei test emette l'ordine W3C: con l'ordine di Chrome e il codice di oggi perderebbe tutti i pallonetti
  e metà dei tagliati; con la correzione è identico ai test di sempre.

## B75 · Registri del 20–21/11 e decisioni dell'utente del 22/11

- «Assi del giroscopio: Corretti» **di base** (decisione del 22/11): sui registri veri la lettura del verso migliora in modo
  certo (verso incerto 34% → 12%, squilibrio verso il rovescio sparito, lato dal gesto 63% → 83%); con «Corretti» la
  confidenza del verso (vc) satura vicino a 1 e non separa più i colpi giusti da quelli sbagliati: non usarla da sola.
- Attenzione al ragionamento circolare: alzare la soglia della confidenza del verso fa prendere più spesso il lato dalla
  palla, e la «parte opposta alla palla» si abbassa per costruzione.
- Con «Corretti» resta un difetto: un gesto forte che sale può essere letto pallonetto; regola «pallonetto da gesto forte»
  (B77) solo con «Corretti». Le altre soglie dei tipi si ritarano solo con la forma dei colpi nel registro (formato 6).
- Direzione «Nuova»: meno fuori e scambi più lunghi ma campo chiuso quando la cima non è credibile (48% dei colpi): tappa
  B36.3 = in quei colpi il tempo pieno come «Classica». Il cancello B36.0 (al più 5% dei colpi oltre 45°) è lontano (52,7%):
  prima della B36.5 si torna dall'utente.
- `sensori-nativi.js`: il passaggio al browser non deve essere definitivo (21/11: 118 partite sui sensori del browser).

## B76 · «Nuovo abbinamento» nell'app (22/11/2026; `docs/b76/nuovo-abbinamento.md`)

- Per abbinare di nuovo un telefono non si cancellano i dati dell'app: scorciatoia dell'icona «Nuovo abbinamento» (solo
  l'indirizzo dell'abbinamento vecchio si dimentica; ignorata se l'attività è ricreata o riaperta dalle app recenti),
  pulsante giallo negli avvisi del collegamento (lì «Riapri l'ultimo collegamento» resta), tre «volume giù» (contati in
  dispatchKeyEvent). La scorciatoia NON va messa sulla schermata Home del telefono dello stand: un visitatore la
  toccherebbe. L'app si fissa solo quando la pagina è arrivata senza errori (`paginaArrivata`).

## B77 · cosa è stato deciso nel codice (22/11/2026; `docs/b77/`)
- La pagina del telefono riordina gli assi solo dopo un `cfg` con `ax` 1 (mai da sola: il vecchio gioco del sito non manda
  `cfg`); il `dev` mandato prima del primo cfg porta `axp: 1` e il computer lo salta.
- Regola del pallonetto: soglia sulla forza per il tipo (`INTENT.lobStrong` 0,70), solo con `axesFixed`; tarata sul telefono
  simulato, da rivedere con il primo registro del formato 6.
- B36.3: miscela sul punto d'atterraggio (cred · B36.1 + (1 − cred) · Classica); `rule: 'nuova'` e `nr: 1` anche con cred 0.
- Registro: `cr` (colpo) = credibilità della cima; `cs` (partita, dentro `tq`) = cadute dei sensori dell'app. Liste dei campi
  piatte e uguali tra gioco e Worker.
- Sensori dell'app: i motivi `g`/`r` restano definitivi fino alla pagina nuova; `f` e `p` si riprovano con la scala.

## B79 · Edizioni: generico «Tennis Simulator» e pacchetti evento (23/11/2026; `docs/b79/piano-separazione.md`)
- Un codice, due modalità: `natpf_edition.js` decide l'edizione (indirizzo `?edizione=`, poi costruzione `NATPF_EDIZIONE`,
  poi «generico»). La fiera di Torino è il pacchetto `edizioni/torino-2026.js` (solo dati).
- Le prove esistenti girano in fiera per costruzione; il generico ha le sue (`natpf-edizione.test.mjs`, `natpf-generico.mjs`).
- I pacchetti pubblicati dalla CI sono fiera; il generico sarà un installer a parte («Tennis Simulator», decisione dell'utente).
- Prima di fare uno zip a mano: costruire con `NATPF_EDIZIONE=torino-2026` (una build senza variabile è il generico).

- Due prodotti Windows dallo stesso `natpf-desktop` (`src/prodotto.mjs`, `NATPF_PRODOTTO`): `fiera` di base (NATPF Simulator, canale `windows/`) e `generico` (Tennis Simulator, canale `tennis-simulator/`). Ogni versione nuova pubblica tutti e due. Stesse porte: non si aprono insieme.
- B80: l'ambiente dell'arena viene dal pacchetto dell'edizione (`arena.ambiente`, tabella `AMBIENTI` in `natpf_arena.js`): `palazzetto` (fiera) o `aperto` (generico, `natpf_campo_aperto.js`). Il turchese del campo è scuro apposta (`#067d8e`): quello chiaro dava contrasto 1,9 con la palla.
- B81: i campi del generico sono in `arena.ambienti` del pacchetto (`aperto`, `erba`, `terra`, `cemento`; fiera solo `palazzetto`); i tre nuovi stanno in `AMBIENTI_CAMPI` e si costruiscono con `costruisciAllAperto(scene, tema)`. Scelta in «Pronto per la partita», memoria `tennis-simulator.campo` (la fiera non la legge mai). Solo aspetto: la fisica è identica su ogni campo (prova). Il cambio costruisce prima il nuovo e poi libera il vecchio. Bordo scuro della palla solo sull'erba (`bordoPalla`).
- B83: personaggi solo nel generico (`personaggi.generici` del pacchetto). Dati in `natpf_personaggi_generici.js` (corpo, abbigliamento, racchetta, manico separati, `validaAspetto` non lancia mai); pezzi 3D in `natpf_personaggi_modello.js`, geometrie condivise, al massimo 4 mesh in più per attore, applicati solo quando cambia l'aspetto. Avversario deterministico (`rivaleDi`, metà elenco): niente in rete. Con un Classico o una mascotte si chiama `togliPersonaggio` PRIMA di `applyMascot`. Solo aspetto: prova dello stesso scambio.
- B82.2: il rimbalzo vive in `natpf_rimbalzo.js`; motore (`_stepPhysics`) e `predictBall` leggono la stessa regola (`ball.realBounce`, da `realBounceOf`) e gli stessi fattori. Spento = operazioni di prima, identiche bit per bit. Scelta solo dove il pacchetto ha `fisica.sceltaRimbalzo` (il generico); nella sfida tra due computer vale l'host (`rb` negli snapshot). Ogni cambio al rimbalzo si fa lì, con `natpf-rimbalzo-b82.test.mjs`.
- B82.1: la rotazione disegnata della palla viene da `ball.spin` e `ball.shotType` (`natpf_ball_spin.js`), una volta per fotogramma in `update()`, solo in RALLY con palla in gioco; massimo 7,5 giri/s e 50° per fotogramma. Il passo della fisica non la tocca (banchi identici).

## B85 · Decisioni dell'utente sulla nuova esperienza di Tennis Simulator (25/11/2026; `docs/b85/`)

- Struttura scelta: «campo base» (direzione A della diagnosi) con i comandi dal telefono (parti di B) e la memoria di chi
  torna (parte di C). Risposte dell'utente: generico per casa ed eventi, ogni pacchetto decide; a casa niente regole
  dello stand (prova una volta, rivincita subito, battuta sorteggiata, persona e telefono ricordati); a casa conduce il
  telefono («Sono pronto», pausa, ripresa, rivincita), il mouse resta un'alternativa, telefono non bloccato in partita;
  scelte prima del campo in una pagina con le ultime scelte segnate, poi in campo una volta sola.
- Regola di costruzione: ogni comportamento nuovo è una voce del pacchetto dell'edizione (`edizioni/*.js`), accesa nel
  generico e spenta in `torino-2026`; la fiera resta identica finché l'utente non decide.
- TasteSkill (Leonxlnx/taste-skill, MIT) entra nel processo: metodo delle schermate della 2.1.5 (inventario di chi apre la
  schermata, da dove, con che cosa in mano; una domanda per schermata; il compito più frequente a un gesto), prove «copri
  il marchio» e «volto», critica in tre giri, controlli nel browser come cancello prima di ogni unione
  (`docs/b85/taste/`). Non si installa la skill intera nel repository.

## B85 · Decisioni dell'utente sulla nuova struttura (25/11/2026, sera; `docs/b85/progetto.md` §0.2)

Tutte le risposte consigliate: costruzione su `natpf-simulator` con le voci nuove dell'esperienza spente anche nel generico
(anteprima `?esperienza=casa`); campo base al posto del menu con il marchio più piccolo nel generico (fiera invariata);
fine partita a casa con «Rivincita» unico pulsante pieno, «Gioca un altro», record personali e una frase di consiglio,
niente MVP né classifica; pausa e impostazioni del B64 com'è e la mano dov'è; livello a casa per velocità (Lenta · Media ·
Veloce, di base Media; per età all'evento e in fiera); webcam come oggi; in singolo il messaggio del punto vicino al
proprio personaggio, nel doppio e nello stesso schermo fuori dal campo; battuta sorteggiata al primo game, poi alternata;
in fiera si corregge D9 (frasi false quando il telefono cade), non D8 (immagini della guida).

## B85.3 · Personaggi 3D veri (25/11/2026; `docs/b85/personaggi-3d/`)
- Il convertitore immagine→3D di Higgsfield (`meshy_v7_image_to_3d` con `enable_rigging`) dà lo **stesso scheletro di 24
  ossa** delle mascotte (nomi di `MASCOT_BONES`): un personaggio nuovo entra nel rig del gioco (`natpf_mascot_rig.js`)
  senza animazioni nuove. Il modello esce in metri (alto 1,7–1,8), le mascotte sono alte 1: per una persona servono
  scala in campo ~1,06, `ARM_MAX_STRETCH` ~1 (niente braccio che si allunga), riposo della mano libera all'altezza della
  coscia, forma della testa piccola, ginocchia che si piegano (lo strumento delle mascotte fa gamba e piede rigidi).
- Costo misurato: stesse chiamate di disegno delle mascotte; 20.000 triangoli ≈ 0,8 MB a personaggio.
- B85.4: profilo «persona» del rig (`RIG_PROFILES.persona`): ginocchia a due ossa (`legKnee`), altezza in campo 1,86 m per
  tutti, braccio max 1,04, mano libera a riposo [0,24; 0,84; 0,06] per una persona di 1,8 (si scala con il modello).
  Personaggi 3D solo con `?personaggi3d=` e solo nel programma Windows (`FIERA_ONLY`). Pubblico dei personaggi: Gen Z e
  ragazzini (decisione dell'utente del 25/11), niente anziani, niente realistici seri. Con due personaggi 3D la scena fa
  ~180 chiamate di disegno contro le 314 dei tennisti di oggi.

## B85.13 · Menu «Campo base» acceso di base (26/11/2026; `docs/b85/menu-nuovo/LEGGIMI.md`)
- Il menu principale è il Campo base (`natpf_campo_base.js`, stile B scelto dall'utente), sopra la lobby di oggi che resta
  sotto: le scelte sono quelle della lobby (niente doppioni), le altre pagine sono quelle di prima. `?menu=vecchio` lo spegne.
- Nelle prove automatiche (`navigator.webdriver`) senza parametro resta il menu di prima; il Campo base si prova con
  `?menu=nuovo`. Una prova nuova che passa dal menu deve scegliere quale dei due.
- Tastiera e telecomando: `natpf_lobby._tiles` restituisce i pulsanti del Campo base quando è in vista; «Gioca» del
  telecomando chiama `engine.natpfCampoBase.gioca()`.

## B88 · Verso di gioco dei personaggi (28/11/2026; `docs/b88/LEGGIMI.md`)

- Il motore gira la radice dei personaggi una volta sola (`_createActor`: π dal lato `sideSign > 0`, 0 dall'altro); i
  menu che li mettono in posa nella scena (Campo base, Super Shot) e la moviola di riserva la cambiano. Regola: il verso di
  gioco lo rimette il **motore** (`natpf_verso_di_gioco.rimettiVersoDiGioco`, quattro attori) quando il menu esce di vista
  (`_natpfBackdropFrame`) e a ogni servizio (`_setupPointServe`). Un menu nuovo che mette in posa i personaggi non deve
  fare altro; i personaggi (Classici, Lob & Drop, personaggi 3D) sono figli della radice e la seguono.
- Solo disegno: fisica e colpi non leggono `root.rotation.y` (le impronte non cambiano).
- Stato dei menu: il Campo base (B85.13) era acceso di base nella 2026-11-26.1, anche in fiera; dal B86 è spento di base in
  tutte e due le edizioni (solo `?menu=campobase`). Il programma Windows apre sempre `/?lan=1`: un parametro d'indirizzo lì
  non si può dare, una scelta per la sola fiera va nel pacchetto `edizioni/torino-2026.js`.
- Canale di Tennis Simulator (28/11, decisione dell'utente): **trattenuto** con `TENNIS_SIMULATOR_CANALE: trattenuto` in
  `.github/workflows/tennis-simulator-windows.yml`; con «trattenuto» il lavoro dell'installer generico è saltato a ogni
  versione. Si riapre con `aperto` (commit e push: quel push pubblica la versione di quel momento nel canale
  `tennis-simulator/`). La fiera (`natpf-windows.yml`) non ne dipende.


## B90 · Super Shot: misure, soglia della colonna, partenza, sfida un amico; telefono finto delle prove (28/11/2026)

- Super Shot misura solo l'area del gioco: `viewport()` di `natpf_screen.js` (finestra o area del ledwall), mai
  `document.documentElement.clientWidth/Height` né `innerWidth/innerHeight` (le etichette sono nelle coordinate del corpo,
  che è l'area: un riquadro letto con `getBoundingClientRect` va spostato dell'angolo dell'area).
- Una sola soglia per la colonna: `SOGLIA_VERTICALE` = 21/20 in `natpf_super_shot.js` (pose «-v» sotto la soglia) e nel
  foglio `natpf-super-shot.css` (`not (min-aspect-ratio: 21/20)`). Le regole del foglio che dispongono le schermate con i
  personaggi (colonna, 4:3, striscia) si escludono; un ritocco può stare dentro una di esse solo se tocca una schermata senza
  posa (oggi: «Pronti a giocare» su due colonne nei quadrati). Prova: `test/natpf-b90-super-shot.test.mjs`.
- Con Super Shot in vista la partita chiesta (durata, Invio, «Sono pronto» sul telefono) passa da `natpf_ui._bindStart` e,
  se servono, fa gli scambi di prova e poi parte (come la fiera), senza tornare a «Pronti a giocare». La fiera e il menu di
  prima tengono il B35 (dopo gli scambi di prova si torna alla pagina e si parte con «Gioca»).
- Prove nel browser con il telefono finto: la pagina del telefono con il nome di un Android e «Assi del giroscopio:
  Corretti» (di base dal B77) riordina la rotazione dall'ordine di Chrome (α attorno a x, β a y, γ a z) a quello del W3C. Un
  telefono finto Android deve quindi mandare `rotationRate` nell'ordine di Chrome (`natpf-training-flow.mjs` dal B90); quelli
  che mandano l'ordine del W3C leggono il gesto attorno all'asse sbagliato.

## B92 · Higgsfield e direzione visiva di Super Shot (28–29/11/2026)

- **Regola dell'utente**: su Higgsfield si chiede **prima** all'utente quale modello usare per ogni generazione; poi il
  costo e il sì. Cancellare un progetto Higgsfield richiede il suo ok.
- Per la UI le impaginazioni a mano (HTML, canvas) sono state giudicate piatte e statiche: la direzione si cerca con
  concept art del menu (GPT Image 2.6 con riferimenti veri: Campo base ritagliato, personaggi Zoe e Leo), poi si realizza
  fedelmente nel gioco. Stile scelto: **7 · Minimal premium** (campo vero in terra rossa di giorno, vetro bianco
  smerigliato, un solo accento verde-giallo, personaggi 3D); posizione del menu da decidere. Progetto Higgsfield «Super
  Shot · brand identity», cartella «Menu · scelti». Il campo dell'arena di NATPF non si usa più nel generico; del Campo base
  piace il progetto grafico del menu e dei passaggi. Gioco per PC e browser, non da telefono: poche informazioni, menu
  chiari, impostazioni della partita in un menu a parte.
- Lo scratchpad non è un posto sicuro: il riavvio del contenitore lo cancella (29/11). Ciò che serve dopo va su Higgsfield,
  nel repository o consegnato all'utente.

## B93 · Menu «Minimal premium» (prototipo, 29/11/2026; `docs/b93/LEGGIMI.md`)

- Solo nel generico e solo con `?menu=premium` (`natpf_ss_premium.stileDaIndirizzo`). Tutto il comportamento nuovo di
  `natpf_super_shot.js` sta sotto `if (premium)`; il foglio `natpf-super-shot-premium.css` vale solo sotto `.ss-premium` o per
  gli elementi `ssp-*` (la prova `natpf-b93-premium` controlla ogni selettore).
- Nel premium i personaggi stanno fermi sul campo (tu a −1,1 m, l'avversario a +1,1 m) e cambia solo la telecamera
  (`POSE_PREMIUM`, `ANTEPRIME`). Movimento solo con grafica Alta o Media e senza «riduci movimento» (`movimentoConsentito`).
- Ingresso in campo: `engine.natpfIngresso` (lo mette solo Super Shot premium) e due chiamate con `?.` nel motore. Cambia
  solo il disegno dei primi fotogrammi: la telecamera del gioco la ricalcola il motore a ogni fotogramma.
- Luce dell'ora: giorno (7–18) terra rossa, sera cemento; il campo segue l'ora finché chi gioca non ne sceglie uno dalle
  regole (marca `supershot.campo-ora` nella memoria locale).
- MagpUI: galleria di riferimenti di UI. Si usa per scegliere l'idea e il movimento, poi si rifà nel codice del gioco senza
  librerie nuove (i pezzi sono per React). Dire sempre all'utente quale pezzo è servito da riferimento.
- Programma Windows generico (29/11): si chiama **«Super Shot»** (`natpf-desktop/src/prodotto.mjs`). Identificativo, cartella
  dei dati (`TennisSimulator`), prefisso dell'installer (`Tennis-Simulator-Setup`), agente e canale (`tennis-simulator/`) restano
  quelli di «Tennis Simulator» per gli aggiornamenti dei programmi già installati. `VITE_SS_MENU=premium` nella build del gioco
  accende il menu premium di base (installer di prova); senza, il menu di oggi.

## B94 · Lancio del servizio con la palla nella mano (29/11/2026; `docs/b94/LEGGIMI.md`)

- Solo dove il pacchetto ha `lancio` (generico). `lancioMano()` null nella fiera, con `impostaGioco({ carica: 0 })` (prove e
  banchi) e con `?lancio=prima` (confronto nel browser).
- La carica del lancio sta in SERVE_STANCE (`engine.natpfCarica`); `_natpfLancioParte(e, auto, pos, vy)` è il lancio di
  sempre (senza pos e vy: la partenza della fiera). Il rilascio arriva al colmo di sempre: le soglie del servizio, scritte
  rispetto al colmo, non cambiano.
- La mano libera segue `actor.natpfManoLancio` ({ w, p } nel mondo): i personaggi 3D nel sistema del modello
  (`rig.group.worldToLocal`), quelli del codice nel sistema del genitore del perno della mano. Con il peso la presa a due
  mani sulla racchetta molla.
- `_natpfBallDrawPos()` può restituire la palla del gioco stessa: per disegnare la palla altrove si usa un vettore a parte.
- Prove a velocità vera nel browser senza scheda video: orologio finto (requestAnimationFrame comandato dalla prova).

## B95 · Personaggi 3D nel generico (29/11/2026; `docs/b95/LEGGIMI.md`)

- `personaggi.attesa3d: 'nascosto'` (generico): mentre il modello di un personaggio 3D arriva in campo non c'è nessuno (né il
  tennista del codice né la racchetta, `actor.natpfAttesa3d`); se il modello fallisce torna il tennista. Fiera: `null`.
- Super Shot accende la lista 3D da subito e precarica tutti i modelli (`precaricaModelli`, uno alla volta).
- Nomi in campo con i 3D: `nomi3dInCampo()`; il tabellone (`scoreboardView`, `nomi3d`) e la fine partita (`castNames`) li
  preferiscono ai nomi dei tennisti del codice.

## B96 · UX e navigazione di Super Shot (29/11/2026; `docs/b96/LEGGIMI.md`)

- Piattaforme (utente, 29/11): il gioco nasce per **smart TV e PC**; smart TV con **app dedicate in futuro** (oggi il
  browser della TV), PC con **web e installer .exe**; il telefono è solo la racchetta (dal telefono il sito mostra «si
  gioca sul computer o sulla smart TV», `natpf_solo_pc.js`).
- Solo nel generico: schermo intero mai automatico (`schermo.interoAutomatico`), cronologia del browser con
  `natpf_navigazione.js` (nessuna trappola: un secondo indietro esce), telefoni noti in `supershot.telefoni` (identificativo
  casuale della pagina del telefono `supershot.dispositivo`, mandato solo con `ed=generico`).
- Testi per chi gioca: mai host, stanza, room, Player 1/2 nel generico (`testoOspite`, `statoInvito`, `parolePartita`).

## Super Shot · UI nuova e sblocchi (02/12/2026; `docs/super-shot-ui/`)
- I prototipi stanno in `natpf-tennis/prototipi/` (fuori dal gioco):
  - `super-shot-identita/`: dieci direzioni del menu;
  - `super-shot-percorso/`: 15 schermate fino al match, una direzione per file in `d/`.
- Scelta dell'utente: base J · Stadio, con impaginazioni di I (Stesso schermo, Spogliatoio) e il tabellone di A in partita.
- Sblocchi: niente premi giornalieri, offerte a tempo, premi a caso o denaro vero (regole PEGI dal 06/2026). La proposta
  è in `sblocchi.md`.

## Regola delle fondamenta (02/12/2026, utente)
«Stiamo sviluppando un'interfaccia grafica nuova, ma le fondamenta sono tutto ciò che abbiamo costruito ora e che è in
memoria.»
- La UI nuova cambia solo la grafica; logica, dinamiche, animazioni e dati restano quelli del gioco e si importano.
- Nel prototipo del percorso (`natpf-tennis/prototipi/super-shot-percorso/`) sono già importati dal gioco:
  - coreografie di fine partita (`natpf_card_moves.js`: 11 di vittoria e 6 di sconfitta, scelta a caso senza ripetere
    l'ultima, giro di 2,05 s, passi veri);
  - Potenza ed Energia (`natpf_power_hud.js`: `powerView`, `energyView`, `POWER_HUD`; `SUPER.power` da
    `natpf_stroke_outcome.js`).
- Nel prototipo restano fatti a mano, perché non c'è il telefono:
  - la partita a tempismo;
  - la stanchezza dalla corsa simulata;
  - l'adattatore della posa delle mascotte per lo scheletro dei personaggi 3D (`d/s/mosse.js`);
  - sblocchi e Palline (nel gioco non ci sono ancora: vanno aggiunti nel gioco).
- Server per provarlo: dalla cartella `natpf-tennis/`, perché il prototipo importa `../../src/`.
- Pagina pubblicata: `super-shot-percorso/pubblica.py` copia i moduli che servono in `gioco/src/`.
- Animazioni solo native.

## Brand identity di Super Shot: regole dell'utente (02/12/2026)
- Due proposte scartate: K, L, M (`docs/super-shot-ui/brand/`) e Arco, Riga, Punto (`brand/semplice/`).
- Niente telefono nel marchio: «non voglio legarmi al concetto di telefono».
- Semplice e pulito, niente stemmi complicati.
- La brand identity è **solo logo e icona** (più la schermata d'avvio con il logo). **Le schermate già fatte e approvate
  non si cambiano**: né impaginazione né colori.
- Toni da confrontare: sportivo premium, giocoso e pop, classico tennis. Lavoro in `docs/super-shot-ui/brand/logo/`,
  scartato anche questo: il nome non deve essere sempre per esteso.
- Ora (02/12) si fanno dieci versioni in stili diversi, anche con monogramma e logotipo insieme. L'utente è «aperto a
  tutto». Lavoro in `docs/super-shot-ui/brand/dieci/`.
- Logo scelto (02/12): **Divisa**, nelle forme D1 (SUPERSHOT corsivo largo, SUPER sottile e SHOT pieno) e D2 (su due righe
  con la banda inclinata). L'icona va rifatta più forte. Lavoro in `docs/super-shot-ui/brand/divisa/`.

## B98 · Super Shot verso il rilascio consumer (03/12/2026; `docs/b98/LEGGIMI.md`)

Tutto dietro chiavi dell'edizione: nel generico cambiano, in fiera valgono i comportamenti di sempre (impronte identiche).
- **Chi gioca a due posti** (B98.1): l'avversario si sceglie a parte e si salva (`supershot.avversario3d`,
  `supershot.avversario`); senza scelta vale la regola di prima. Nessun personaggio due volte in campo: scegliere quello
  dell'altro posto li scambia.
- **Il telefono non chiede niente che il gioco sa già** (B98.2): lingua da `linguaGioco()` (edizione `lingua`), nel QR
  come `lg`; nome mai chiesto (`telefonoChiedeNome()`, edizione `telefono.chiedeNome`).
- **Rete nel programma Windows** (B98.3): `prodotto.domandaRete` falso per Super Shot, cioè nessun dialogo all'avvio; la
  riparazione è una voce di menu. `ruleCoversExe` legge anche il «Sì» di netsh arrivato con la codifica sbagliata.
  Testi del telefono per casa in `link.js` (`NET_CASA`), scelti dall'indirizzo (`ed=generico`).
- **Fine partita** (B98.4): `natpf_match_stats.viewOf` dà anche `avv` (lato dell'avversario). Del computer si contano
  punti, vincenti, ace ed errori; km/h e tempi no, quindi non si mostrano né si inventano.
- **«Gioca ancora» diretto** (B98.4): edizione `finePartita.rivincitaDiretta`. Contro il computer la partita riparte
  subito (`NatpfRematch.direct`), anche dal telefono: messaggio `rm` con `so: 1`, risposta `rm y` come per la rivincita
  dello stesso schermo. L'offerta al telefono vale solo con la schermata finale in vista.
- **Opzioni con il valore fisso** (B98.5): edizione `opzioni.puntatore` e `opzioni.movimentiVideo`. Un valore fisso vale
  più di quello salvato e la voce si nasconde con il CSS di Super Shot (`html.con-super-shot`); in fiera sono `null` e
  le voci si scelgono. Una voce nuova da togliere solo a casa segue la stessa strada: chiave nell'edizione più regola CSS.
- **Angoli e «Pronti»** (B98.6): il raggio degli angoli di tutto lo stile Stadio è `--st-r` (`natpf-ss-stadio.css`,
  `1.6cqh`): si cambia lì e basta. Nel foglio Stadio niente `px`, `vw`, `vh` (lo controllano le prove B97). Quando un
  personaggio passa dal campo a un menu `pulisciEffetti()` deve togliere anche le scie del colpo
  (`swingVfx.clearAllTrails()`), altrimenti resta un nastro tra le due posizioni.
- **Presa e gesti in 3D vero** (B98.10): `natpf_presa3d.js` disegna una figura a solidi sopra `gesturePose`/`gestureRig`
  (`natpf_gesture_pose.js`), cioè sulla posa che il telefono simulato riconosce: una sola verità per il gesto. Edizione
  `dimostrazioni.treD` → `gesti3D()`. Chi mostra un gesto chiede `demoGesti(chiave)` (3D nel generico con WebGL,
  altrimenti `getGestureDemo`, il disegno di sempre). Mancini: figura sempre destra, tela specchiata. Le etichette
  della presa sono in `ETICHETTE_PRESA`.
- **Tutorial asciutti e parole semplici** (B98.11): edizione `guida.asciutta` → `guidaAsciutta()`. I testi corti stanno
  accanto a quelli interi e dicono le stesse cose: `GUIDA_CORTA` (guida), `CUES_CORTE` e `gestureCues(id, corte)`
  (gesti), `SUGGERIMENTI_CORTI` e `drillHint()` (esercizi), `corto` nella lezione, `PRESA_SEMPLICE` (calibrazione). Regole
  dell'utente (03/12): testi grandi e sintetici, una riga per scheda; **la parola «cima» non si usa mai** («la odio, non
  si capisce»): la parte alta del telefono è la **punta** («punta in avanti», «punta verso il centro»), in tutti i
  prodotti (gioco, fiera, pagina del telefono), e dove si può si indica con una riga o una freccia; della palla si dice
  «in alto». Nei testi corti niente «dorso»: «retro del telefono». Un testo nuovo segue queste regole; la prova
  `natpf-b98-asciutto` controlla lunghezze e parole. Nel codice restano i nomi (`punti.cima`).
  `natpf_cal_view.js` si importa anche dalle prove del sito senza l'alias `@natpf/tennis`: non deve importare moduli che
  lo usano (per questo `PRESA_SEMPLICE` sta in `natpf_edition.js`).
- **Identità dello Stadio fuori dal menu** (B98.13): i riquadri del gioco prendono colori e caratteri dalle variabili
  di `natpf-ui.css` (`--ink-*`, `--panel*`, `--text*`, `--ball`, `--font-*`). In fondo a `natpf-ss-stadio.css` le stesse
  variabili sono ridefinite sotto `:root[data-ss-stile="stadio"]`: un riquadro nuovo che usa le variabili ha l'aspetto
  giusto in tutte e due le edizioni senza altro. Mona Sans non ha corsivo ed è largo: i riquadri di prima sono in un
  elenco che li mette dritti e stretti (`font-stretch`), un riquadro nuovo va aggiunto lì.
- **Intro di Super Shot** (B98.13): nativa, senza video (`introNativa`, classe `intro-stadio`); la build con
  `VITE_SS_MENU=stadio` toglie dalla pagina l'indirizzo del video (`data-src`), `natpf_intro.js` lo rimette se si apre
  un altro stile. La fiera ha il trailer e il video di sempre.
- **Presa in 3D sul telefono** (B98.12): la pagina del telefono non carica three.js. Mostra la figura del gioco come
  striscia di fotogrammi (`site/tennis/presa-3d.webp`, tempi in `site/js/tennis/presa-3d.js`). Se cambia la posa della
  presa si rifà con `node scripts/presa3d-fotogrammi.mjs` (da `natpf-tennis`). Un file nuovo della pagina del telefono
  che non è un modulo JS va aggiunto a mano in `natpf-site-plugin.mjs` (`ENTRIES`, `ALLOWED`) e in
  `tools/package-natpf.py`, altrimenti non arriva nei pacchetti.


- **Menu vivo dello Stadio** (B98.8a): il motore con il menu aperto non anima (inquadratura ferma, `_natpfBackdropFrame`).
  Solo con lo Stadio `natpf_ss_vita.js` fa girare l'attesa del gioco (`_updatePlayerAnimation` + movenze nel disegno) a
  ≤ 30 fps tenendo la posa della schermata, e si spegne con «riduci movimento», grafica Bassa o disegno > 28 ms. Lo
  sguardo verso un punto (`actor.natpfGuarda`, `sguardoVerso` in `natpf_mascot_rig.js`) lo scrive solo questo ciclo:
  in partita e in fiera non c'è.
  Allo stesso modo `actor.natpfRiposo` (B98.8b): racchetta a riposo lungo il fianco nel menu (`riposoMenu` in
  `natpf_mascot_rig.js`), perché la posa d'attesa delle movenze tiene la racchetta davanti alla faccia. Una racchetta
  inclinata verso l'esterno non è raggiungibile dal polso di tutti i personaggi (finisce di traverso): resta quasi verticale.

- **Telefono via internet nel programma Windows di Super Shot** (B98.15, decisione dell'utente del 04/12): il gioco è
  sempre servito in LAN (`/?lan=1`); con `tel=internet` e `phone=<pagina pubblica>` solo il telefono passa da internet
  (`isPhoneLanMode`, `phoneTestSearch`; `isLanMode` e `testSearch` restano per sfida e telecomando). La scelta si fa
  all'avvio (`telefonoInternetPronto`, 4 s: pagina 2xx e server PeerJS sotto 500), altrimenti rete locale. Il sito
  (`sitoTelefono` del prodotto, percorso fisso `/natpf/tennis/racchetta.html`) va pubblicato alla stessa versione del
  programma. La fiera non ha `sitoTelefono`. Indirizzo (dato e confermato dall'utente il 04/12, anche se contiene il nome
  del suo account Cloudflare): `https://long-limit-7a12.s-porcelli.workers.dev` (Cloudflare Workers con file statici;
  `super-shot.pages.dev` non è mai esistito e il programma ricadeva sulla rete locale con l'avviso «connessione non
  sicura»). Workers rimanda `racchetta.html` a `racchetta` con 307 tenendo la query: va bene per il controllo e per il QR.
- **Faccia triste della card della sconfitta** (B67) solo su Drop e Lob (`natpf_mascot_face.faceDrawn`): le misure della
  maschera sono solo delle due mascotte; sui personaggi 3D di Super Shot cadeva con quelle di Drop (chiazze blu e rosse sul
  viso, schermata dell'utente del 04/12). Lì la tristezza resta nella posa della card.
- **«Esci» nel menu di Super Shot** (B98, richiesta dell'utente del 04/12): pulsante con l'icona accanto a «Opzioni», solo
  nel programma Windows (`window.natpfDesktop.esci`, preload versione 7, canale `natpf:esci`; il processo principale lo
  rifiuta nella fiera, `P.stand`), con conferma «Chiudere Super Shot?» (Resta già scelto, Esc = Resta). Solo icona: con
  la scritta la barra copriva il saldo. Nel browser non c'è. File: `natpf_ss_stadio.js` (`vestiEsci`), `natpf_super_shot.js`
  (tasti), `natpf-desktop/src/{preload.cjs,main.mjs,desktop-core.mjs}`.
- **Pose della card sui personaggi 3D** (`natpf_mascot_rig.poseMascotCard`, profilo «persona»; Super Shot, scena di
  `natpf_ss_fine3d.js`): le pose di `natpf_card_moves.js` sono misurate sulle mascotte. Sulla persona (B98, 04/12):
  - la racchetta sta nel **pugno della persona** (`side.fist`, manico lungo l'asse z della mano con `side.handleZ`, piatto
    sull'asse x: come in partita, `poseGripArm`; `handFramePersona`, `holdRacket`), senza `FIST_SCALE` (prima il manico
    stava 7,2 cm fuori, sulle dita, e la mano era schiacciata del 30%);
  - le mani si riportano dalla mascotte di riferimento `CARD_MASCOTTE` (spalla a [0,15, 0,023, 0,006] dall'osso Spine,
    braccio 0,24, testa 0,275) alla persona: stesso verso dalla sua spalla in lunghezze del suo braccio, vicino al viso
    (`frame: 'head'`) in misure della sua testa (`cardTargetPersona`); il polso si ferma dove il braccio arriva e la mano
    voluta viene con lui. Mano libera che pende a ~0,9 m invece che sul fianco (1,14 m), mano della lacrima al viso;
  - `suolo: true` in una posa (racchetta dell'«Aura»): l'altezza della mano è già misurata da terra e si tiene.
  - Le mascotte (fiera) non cambiano: test B67 invariato. Prova: `test/natpf-b98-card-persona.test.mjs`.
- **Conto alla rovescia prima della partita** (`natpf_prematch.js`, fiera e Super Shot): un giro conta al più
  `PREMATCH.step` = 250 ms, così il fermo del computer quando prepara il campo non mangia i numeri. In Super Shot
  (`aspetto.cameraConto` 1100 ms; fiera 0) la telecamera scivola dall'inquadratura di prima a quella del servizio durante
  il conto (`_scivola`, rispetta «riduci movimento»).

- **Palla di riferimento del servizio** (B98.20, solo Super Shot): `gioco.lancioSopra` dell'edizione (generico 0,5 m,
  fiera 0). La palla vera sale `lancioSopra` sopra l'altezza di colpo (`altezzaColpo()`, quella del lancio basso del B86)
  con `lancioVyVero()`; **ogni regola del servizio** (finestra del colpo, battuta della CPU e dell'automatico, servizio
  debole, lancio mancato, direzione, indicatore, posa e contatto visivo) legge `pallaServizio(ball)`, cioè la palla vera
  spostata in avanti di `ritardoContatto()` = √(2·sopra/g). Il colpo arriva in discesa con i tempi di prima. Con
  `lancioSopra` 0 `pallaServizio` restituisce la palla vera: fiera identica. Codice nuovo sul servizio: usare
  `pallaServizio`, non `ball.pos.y`/`ball.vel.y` (tranne il disegno della palla e lo sguardo in prima persona).

- **Niente salita automatica a rete in Super Shot** (B98, scelta dell'utente del 04/12 «Sempre in fondo»: il personaggio
  andava spesso a rete e ci restava, colpi statici): `gioco.salitaRete` dell'edizione (generico 0, fiera 1). Con 0
  `game_engine` passa `approach: false` a `recoverAfterShot` per chi gioca e per il Player 2: dopo ogni colpo si torna
  verso il fondo; si chiude a rete solo quando non c'è il tempo di tornare (regola di sempre di `recoverAfterShot`). La
  CPU a rete (B31) non cambia. Banco `audit:rete` casual/tennista: rete% 0,8 contro 6,3 della fiera (prima 14,7).

- **Gioco e telefono nella stessa app** (B98 TV.1, `docs/b98/tv.md` §6): `site/js/tennis/app-transport.js` è un terzo
  trasporto con la forma di LanPeer, acceso solo con `app=1` e il ponte `window.SuperShotApp` (`invia`, `abbina`;
  ricezione `window.__superShotApp`). In `link.js` e `racchetta.js` entra come alias di `LanPeer`/`isLanMode`
  (`isPhoneLanMode`): ogni ramo della LAN vale anche per l'app. Codice nuovo sul collegamento del telefono: pensare
  anche a questo caso.
- **App Android di Super Shot** (B98 TV.2/TV.2b, `supershot-android/LEGGIMI.md`): il gioco generico (Stadio) sta negli
  assets dell'app e si apre da `https://appassets.androidplatform.net/` (contesto sicuro: sensori e WebGL come sul sito).
  Nell'app il gioco è locale come nel programma Windows: `persone3dDisponibili()` accende i personaggi 3D anche con il
  ponte `SuperShotApp`. Sul telefono nell'app «computer» diventa «TV» (`perLaTv`, solo testi mostrati). Testo nuovo della
  pagina del telefono che nomina il computer: passa da `L(...)` e si adatta da solo.
- **Super Shot: installer e sito sempre di pari passo** (regola dell'utente del 04/12: «La versione exe (installer) e
  cloudflare devono andare sempre di pari passo»). Ogni versione nuova di Super Shot = installer nel canale
  `tennis-simulator/` **e** zip di Cloudflare (`super-shot.pages.dev`) dalla stessa versione, dallo stesso commit e dalla
  stessa build (`VITE_SS_MENU=stadio`, controllata anche nel workflow). Non si consegna uno senza l'altro.
- **Canale della fiera trattenibile** (B98, 04/12): `NATPF_CANALE_FIERA: trattenuto | aperto` in testa a
  `.github/workflows/natpf-windows.yml`, come `TENNIS_SIMULATOR_CANALE` per Super Shot. Con «trattenuto» una versione nuova
  non arriva ai PC dello stand. Dalla 2026-12-04.1 (solo Super Shot) la fiera è trattenuta alla 2026-11-28.1.

- **Durata di base di Super Shot (05/12/2026, scelta dell'utente):** «Al meglio di 3» (`SCELTE_BASE` in
  `natpf_super_shot.js`); la durata salvata da chi ha già giocato ha la precedenza.
- **«Sincronizza lo schermo» (05/12/2026, scelta dell'utente):** solo in Super Shot, nelle Opzioni; apre la prova del
  ritardo della diagnostica con `start({ casa: true })` (senza riferimento del monitor né ledwall) e salva con
  `diag.saveLag`. Con la prova aperta la lobby non prende i tasti.

