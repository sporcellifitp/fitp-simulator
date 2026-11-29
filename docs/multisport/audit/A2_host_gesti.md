# A2 · Audit del lato gioco (host): dal gesto del telefono al colpo

Repository `/home/user/fitp-simulator`, ramo locale `claude/vibrant-cerf-nvguw5` = `origin/natpf-simulator` @ `7714fbff`
(albero pulito prima e dopo l'audit: `git status` vuoto). Audit in sola lettura; unica scrittura questo file.

**Legenda dei segni** (ogni affermazione ne ha uno):
- **[F] FATTO**: letto nel codice (file:riga) o nella storia git (commit).
- **[D] DICHIARATO**: scritto in un documento o in un commento, non ricontrollato sui dati.
- **[M] MISURATO**: numero con la sua fonte (documento che riporta una misura su dati veri o su prove eseguite; oppure
  misurato in questo audit, detto esplicitamente).
- **[I] IPOTESI**: mia deduzione, da verificare.

Percorsi abbreviati: `NR` = `natpf-tennis/src/natpf/natpf_phone_racket.js`, `NG` = `natpf_gestures.js`,
`NSI` = `natpf_stroke_intent.js`, `NSO` = `natpf_stroke_outcome.js`, `NI` = `natpf_impact.js`, `NS` = `natpf_skill.js`
(tutti in `natpf-tennis/src/natpf/`), `GE` = `natpf-tennis/src/game_engine.js`, `MC` = `natpf-tennis/src/motion_controls.js`,
`RK` = `natpf-tennis/src/racket_kinematics.js`, `ST` = `site/js/tennis/`.

---

## 0. Sintesi

1. **[F] Il riconoscimento del colpo (trigger) avviene sul telefono**, non sul computer: il telefono manda un messaggio
   `sw` per ogni colpo già deciso, con l'istante del picco e le caratteristiche del gesto (`ST/swing-message.js:1-13`,
   `racchetta.js:84`). L'host **non vede i campioni grezzi** nel gioco (il flusso binario serve solo a inclinare la
   racchetta a schermo, `ST/link.js:405`, `NR:1464-1480`).
2. **[F] L'host decide tutto il resto**: lato (dritto/rovescio), tipo di colpo, forza, profondità voluta, mira, tempo
   dell'impatto, e l'esito deterministico. Catena: `link.js` → `NR._onSwing` (`NR:1044-1152`) → `natpfSwingToEngine`
   (`NR:303-350`) → `strokeIntent`/`classifyStroke` (`NSI:118-258`) → `MC._emitSwing` (`MC:202-286`) →
   `GE._handleUserSwingInput` (`GE:1585`) → finestra d'impatto `NI.queueUserSwing`/`resolvePending` (`NI:437-547`) →
   `GE._attemptPlayerRallyStrike` (`GE:2163`) → `GE._natpfRacketShot` (`GE:2464`) → `NSO.strokeOutcome` (`NSO:316-457`) →
   lancio fisico (`GE:2364-2368`).
3. **[F] Metodo di classificazione: cascata di soglie a regola fissa** ("vince la prima regola che vale"), con una
   confidenza = margine dalla soglia (`NSI:118-158`), più prototipi personali a distanza euclidea pesata (`NSI:171-187`)
   e **riferimenti personali che si adattano** (mediane mobili per verso: salita abituale, colpo tipico, centro della
   mira) (`NR:153-235`, `NG:83-221`). Nessun modello appreso, nessuna FSM sul computer (la FSM del gesto è sul
   telefono, fuori ambito).
4. **[F] Due percorsi di classificazione convivono**: con la "forma del colpo" (`sh`, telefoni aggiornati) →
   `strokeIntent`; senza forma (orientamento non pronto o pagina vecchia) → tabella storica `classifyPhoneShot`
   (`NR:328-329`, `NG:237-280`, `ST/racchetta.js:84`).
5. **[F] Momento d'impatto logico = istante del picco della velocità angolare sul telefono**, riportato sull'orologio del
   computer (`ST/input-time.js:45-51`, orologio min-RTT `ST/pairing.js:76-89`). Il colpo resta "in attesa" e la palla
   parte quando arriva al punto d'impatto (0,35 m davanti al corpo, `NSO:535`); voto e direzione usano il tempo vero
   del picco (`lead = ttc + latenza`, `NI:440`). L'animazione parte dal 24 % dello swing nell'istante del colpo, con
   l'impatto delle pose al 34 % (`NS:364-372`, `RK:854`).
6. **[F] Nessuna configurazione centralizzata**: decine di oggetti `Object.freeze` sparsi (es. 27 in `NSO`, 65 in `NS`,
   11 in `NR`), più interruttori dello staff in `localStorage` e oggetti mutabili per prove/banchi (`credRules`,
   `serveChoiceRules`, `cpuTuning`).
7. **[F] Telemetria su due canali**: diagnostica locale (zip con campioni grezzi del telefono e video della webcam, mai
   inviata) e **registro dello stand** sempre acceso (JSON Lines, **formato 6**, `registro_formato.js:31`) inviato a un
   **Worker Cloudflare (R2)** con anonimizzazione a tre difese. Il registro non contiene campioni grezzi.
8. **[F/M] Replay**: esistono strumenti che rigiocano campioni grezzi reali (`scripts/audit/replay-recording.mjs`,
   `zip-replay.mjs`) ma i dati veri sono fuori dal repository; nel repository ci sono **5 finestre reali del 28/10**
   (`tools/test/session-28-10.data.mjs`) e sequenze ricostruite da eventi (`test/natpf-diag-20261030.test.mjs`).
9. **[M] Latenza picco→computer (LAN, 81 colpi, 23/10)**: riconoscimento p50 31 / p90 39 / p99 49 ms; consegna p50 6 /
   p90 9,4 / p99 17,7 ms; totale p50 38 / p90 47 ms (`docs/NATPF_DIAGNOSI_2026-10-23.md:44-52`). Il problema vero
   misurato è l'**anticipo umano**: +120 ms circa (Torino, `docs/b36/misure-torino.md:59-61`), corretto solo in fiera
   (`NR:285`).
10. **[D/M] Rischio principale**: le soglie dei tipi di colpo sono state tarate con l'ordine degli assi del giroscopio
    sbagliato su Android (`docs/PROJECT_MEMORY.md:1801-1803`); dal B77 l'ordine corretto è quello di base
    (`natpf_gyro_axes.js:23`) ma è stata ritarata **una sola** soglia (`INTENT.lobStrong`, `NSI:32`); i registri del
    formato 6 per ritarare non esistono ancora (`docs/b77/riconoscimento.md:202`).

---

## 1. Percorso completo: pacchetto → colpo → palla

### 1.1 Chi fa cosa

| Lato | Responsabilità | Fonte |
|---|---|---|
| Telefono (fuori ambito, solo per contesto) | sensori, filtro d'orientamento, rilevatore del colpo (picco, verso, verticale, preparazione, rientro), forma del colpo, calibrazione | [D] `docs/NATPF_GESTI_E_LATENZA.md:8-21`; [F] `ST/racchetta.js:84` |
| Trasporto | WebRTC/PeerJS; 3 copie sul percorso veloce + 1 affidabile, prima copia vince | [F] `ST/link.js:229-255`, `:354`; [D] `docs/NATPF_GESTI_E_LATENZA.md:253-256` |
| Host · `NR` | tempo, segno/verso, lato, forza, tipo, mira, latenza; apprendimento online dei riferimenti; messaggi di ritorno al telefono | [F] `NR:303-350`, `:1044-1152`, `:1443-1463` |
| Host · motore | finestra d'impatto, piano d'intercetto, esito, fisica, animazione | [F] `NI`, `NSO`, `GE`, `RK` |

**[F] Il computer rimanda al telefono informazioni di gioco che cambiano il riconoscimento sul telefono**: fase (`ph`),
verso atteso dalla palla (`ex`, `NR:1452-1453`), "a rete" per abbassare le soglie (`cfg net`, `NR:861-868`, `:1455`),
segno di fiera (`sn`), ordine degli assi (`ax`), mano, soglie personali dopo gli scambi di prova (`pf`, `NR:1352-1353`).
È un anello chiuso gioco → rilevatore (vedi §8).

### 1.2 Stadi della pipeline (host)

| # | Stadio | Dove | Ingresso → uscita | Metodo | Segno |
|---|---|---|---|---|---|
| S0 | Ricezione e deduplica | `ST/link.js:240-254`, `:354` | messaggio `sw` (fino a 4 copie) → 1 evento `swing` | `Set` dei numeri di colpo visti (ultimi 64) | [F] |
| S1 | Istante del colpo | `ST/input-time.js:45-51`, `ST/pairing.js:76-89`, `ST/link.js:358` | `pk` (ms, orologio del telefono) → `at` (s, orologio del computer) | offset del campione con RTT minimo (stile NTP); senza orologio `now − lat`; scarto se più vecchio di 3 s o oltre 40 ms nel futuro (`INPUT_TIME`, `:3`) | [F] |
| S2 | Lettura e normalizzazione | `ST/swing-message.js:41-65` | JSON → oggetto `s` con campi limitati (es. `power` 0…1, `peak` 0…4000, `shape` 6 numeri) | clamp di ogni campo, valori di riserva | [F] |
| S3 | Filtri d'ingresso | `NR:1044-1061` | `s` → scartato o avanti | telefono non pronto; **stantio** oltre 0,6 s dal picco (`PHONE_STALE_S`, `NR:132`); prova del ritardo; **palla che si allontana** (`ballMovingAway`, `NR:438-441`) | [F] |
| S4 | Segno e verso | `NR:1066-1089`; `natpf_trial_learn.js:134-140` | `s.dir` → `s.dir` corretto | voto con il lato noto della palla negli scambi di prova; segno del rilevatore; in fiera con verso incerto (`VERSE_FAIR`, `NR:255-261`) il verso lo dà la palla | [F] |
| S5 | Riferimenti personali | `NR:1095-1099` | profilo + modelli → `ref`, `rawRef`, `riseRef`, `own` | colpo tipico (mediana 24 colpi), salita abituale (mediana 9), prototipi speciali | [F] |
| S6 | Traduzione in evento motore | `NR:303-350` | `s` → `ev` { side, shotType, speed, dirX, dirY, natpf{…} } | vedi §1.4–1.5 | [F] |
| S7 | Apprendimento online | `NR:1112`, `:1136-1145` | colpo letto → modelli aggiornati | solo colpi "normali" dello scambio, non deboli, non richiesti negli esercizi (`teachesNormal`, `NR:242`) | [F] |
| S8 | Emissione | `NR:1150-1151` → `MC:202-286` → `GE:670` → `GE:1585` | `ev` → `_handleUserSwingInput` | `MC` passa il tipo così com'è (`_inferShotTypeFromKinematics` lo rispetta se presente, `MC:185-200`); `natpf_hand.js:77-84` avvolge `_emitSwing` | [F] |
| S9 | Arbitraggio temporale | `GE:1650-1663` → `NI:437-485`; ogni passo `GE:3543-3544` → `NI:515-547` | gesto → `held` / `late` / `whiff` / `ignored` | finestra d'impatto, sostituzione con il gesto più forte, gesti deboli/morbidi in attesa | [F] |
| S10 | Colpo | `GE:2163-2274` | evento con `natpfTau` → swing + esito | schiacciata `NO.smashAt` (`GE:2192`), voto `NS.swingGrade` (`GE:2270-2272`), `_natpfRacketShot` (`GE:2274`, `:2464-2595`) | [F] |
| S11 | Esito e fisica | `NSO:545-555`, `:316-457`, `:497-511`; `GE:2364-2368` | intenzione + tempo + situazione → { x, depth, clear, topspin, flight } → palla | deterministico (niente `Math.random` nel ramo telefono: i valori casuali di `GE:2317-2333` sono sovrascritti da `racketShot`, `GE:2335`) | [F] |
| S12 | Ritorno | `NR:1397-1417`, `natpf_shot_feedback.js:124`, `:196-199`; `natpf_gesture_hud.js` | esito → vibrazione/scritta al telefono, etichetta sul computer, registro | — | [F] |

**Servizio (percorso a parte)** [F]: in `SERVE_STANCE` qualunque gesto lancia la palla (`GE:1601-1603`); il messaggio
`toss` del telefono genera un lancio con parametri fissi e **senza usare il suo istante** (`NR:1277-1282`, l'istante è
calcolato in `ST/link.js:369` ma non passato). In `SERVE_TOSS` il gesto vale come battuta: `tau = vy/g + latenza`
(`GE:1611`), ignorato se più di 0,42 s prima del colmo (`NSO:601`), gesti deboli o intermedi aspettano la battuta vera
fino a 0,3 s dopo il colmo (`GE:1619-1623`, `NI:343`, `NI:352-357`, `GE:3287-3290`); esito `serveOutcome` (`NSO:683-706`,
chiamata `GE:1980-1983`).

### 1.3 Il pacchetto `sw` come lo legge l'host

[F] `ST/swing-message.js:1-13` (documentazione dei campi) e `:41-65` (lettura).

| Campo | Significato | Uso sul computer |
|---|---|---|
| `pk`, `lat` | istante del picco (ms telefono), ritardo stimato | `at` (S1), `latency` (`NR:340`) |
| `p` | forza relativa calcolata dal telefono | `swingPower` (`NR:314`, `NS:491-498`) |
| `v`, `vr` | picco °/s (media mobile / campioni grezzi, parabola) | forza (`NSI:236-240`), gesto debole (`NI:405-411`), colpo tipico |
| `dir`, `vg`, `vc` | verso orizzontale (+1 da destra a sinistra), verso grezzo, confidenza | lato (`NR:310-311`), verso incerto in fiera |
| `vt` | gesto verticale up/down/v | legacy (`NG:257-259`), registro |
| `sh` [piano, salita, rotazione sul manico, inclinazione, v testa m/s, v mano m/s] | forma del colpo nel riferimento della gravità | tipo di colpo (`NSI:118-158`) |
| `fh` | direzione assoluta del piatto all'impatto (°) | mira (`NG:215-219` via `aimModel`) |
| `fy/fp/fr/fa/fu` | piatto rispetto alla posa (presa orizzontale/legacy) | mira legacy (`NG:223-229`) |
| `he` | verso verticale del piatto (T) | legacy (`NG:240-244`) |
| `l` | verso verticale della mano (L) | legacy, `dirY` (`NR:341-344`) |
| `an`, `dur` | ampiezza (°), durata (ms) | profondità voluta (`NSI:101`), palla corta (`NSI:141-152`), gesto debole ampio (`NI:527`) |
| `sd`, `hd` | ms picco→decisione, ms di attesa preparazione | diagnostica, verso incerto (`NR:259`) |
| `sg`, `sv` | segno girato dal rilevatore, voti | `_detectorSign` (`NR:1077`, `:1192-1198`) |
| `mg`, `gw`, `hz`, `n` | margine sulla soglia, buco nei campioni, Hz, numero | registro (B66), dedup |

Altri messaggi del telefono letti dall'host: `pr` preparazione (`ST/link.js:367` → `NR:1155-1162`), `toss`, `gx` gesto
scartato sul telefono (`:391`, solo diagnostica), `fo` orientamento filtrato (`:256`, racchetta a schermo).

### 1.4 Colpi riconosciuti e regole

[F] Tipi: `SHOTS = ['topspin','flat','slice','drop','lob','smash']` (`NSI:85`); mappa verso il motore
`ENGINE_SHOT` (`NG:295`: la palla corta è un `slice` con `natpf.shot='drop'`). **Volée e servizio non sono gesti
distinti** per il riconoscimento: la volée la decide il piano d'intercetto (palla presa al volo, `NI:221-224`), il
servizio la fase di gioco (§1.2).

**Percorso con la forma (quello vivo per i telefoni aggiornati)**, `classifyStroke` (`NSI:118-158`); `r` = salita
della testa, `P` = |piano| (1 orizzontale, 0 verticale), `p` = forza per il tipo (`typePower`), `ref` = salita abituale
limitata a [−0,6; +0,3] (`NSI:71`, `:120`):

| Ordine | Colpo | Condizione (valori di `INTENT`) | Riga |
|---|---|---|---|
| 1 | Schiacciata | `ballHigh` e `p ≥ 0,30` e (`r ≤ −0,08 + min(0,ref)` oppure `P < 0,55` con inclinazione ≥ 0,4 e `r ≤ 0`) | `NSI:127-128` |
| 2 | Pallonetto | `r ≥ lobAt` (0,6 senza ref; con ref `max(0,5; ref+0,45)`) e `P ≤ 0,55` (0,7 con ref), **salvo** `axesFixed` e `p > 0,70` (B77) | `NSI:122`, `:131-133` |
| 3 | Pallonetto morbido | `p ≤ 0,30` e `r ≥ max(0,6; ref+0,35)` | `NSI:134-135` |
| 4 | Palla corta (forma) | ampiezza ≥ 15° e `r ≤ −0,12` e `P ≤ 0,55` e `p ≤ 0,36` (≤ 0,28 se `r ≤ −0,4`) | `NSI:140-142` |
| 5 | Palla corta / Tagliato | `r ≤ −0,22 + min(0,ref)`: palla corta se morbida o swing ≤ 48°, altrimenti tagliato | `NSI:143-154` |
| 6 | Top spin | `r − ref ≥ 0,15` | `NSI:155` |
| 7 | Piatto | `p ≥ 0,62` e `|r − ref| ≤ 0,12` | `NSI:156` |
| 8 | Top spin (colpo normale) | il resto, `conf = 0,5` | `NSI:157` |
| post | Prototipo personale | se il gesto è più vicino al proprio pallonetto/palla corta degli esercizi che al colpo normale (distanza pesata `rise/0,3, plane/0,3, power/0,25`, margine 0,2, max 1,6, separazione minima 0,9), il tipo diventa quello; non con la schiacciata | `NSI:171-187`, `:243-244` |

Confidenza `conf`: margine 0…1 dalla soglia più vicina (`NSI:123`), registrata (`cf`) ma **non usata per decidere**
salvo `superShot` (`NSO:503`, `conf ≥ 0,5`) e la palla corta a rete (`NSO:323`, `conf ≥ 0,6`) e `deliberateSpecial`
(`NI:390`) [F].

**Percorso storico senza forma**, `classifyPhoneShot` (`NG:237-280`, tabella in commento `NG:23-35`): segnali H, V, L,
T, F, P, S; con T `V = 0,6·T + 0,4·L` (`NG:244`); soglie allargate da `k = spread/0,12` tra 1 e 1,2 (`NG:245`); stessa
tassonomia più il "chop" (verticale verso il basso con palla bassa → `slice`, `NG:259`). [F]

**Colpo scelto sul telefono** (gioco con i tocchi, senza sensori): vale la scelta (`NR:320`). [F]

**Lato (dritto/rovescio)** [F]: dal verso `dir` e dalla mano (`NR:307-311`; dritto del destro = `dir +1`); senza verso
dalla preparazione 0,08–1 s prima nel verso opposto (`NR:309`), poi dalla palla (`sideFromBall`, `NR:457-461`,
`NR:1124`); in fiera con verso incerto dalla palla (`NR:1084-1089`, `:1123`). Nel motore, se manca, da `dirX` o dalla
posizione della palla (`GE:1640-1647`).

### 1.5 Intenzione: forza, profondità, mira, spin

| Grandezza | Formula | Dove | Segno |
|---|---|---|---|
| Forza assoluta | `clamp((picco − 250)/(1350 − 250))` | `NSI:54`, `:89-94` | [F] |
| Forza con colpo tipico | `0,5·assoluta + 0,5·clamp(0,6 + gain·(picco/ref − 1))`; `gain` 0,9 per l'esito (`relGain`), 0,6 per il tipo (`classGain`) | `NSI:72`, `:93`, `:240` | [F] |
| Riferimento della forza | colpo tipico imparato (mediana ultimi 24 picchi ≥ 200 °/s, da 3) o calibrazione con pavimento 0,75×picco | `NR:171-205` | [F] |
| Profondità voluta | `forza·(0,8 + 0,2·ampiezza)`, ampiezza = `(angolo − 30)/(100 − 30)` | `NSI:55-56`, `:101`, `:251` | [F] |
| Mira del piatto | scarto `dev` dal centro personale (mediana circolare, segue i colpi vicini con α 0,12/0,03, deriva 0,03, correzioni di pendenza comune), poi zona morta 3°, piena a 17° (staff: 17/20/23°), credibilità 1 fino a 45° → 0 a 60° | `NG:159-221`, `NSI:58-68`, `:198`, `:211-221`, `natpf_aim_level.js:19` | [F] |
| Spin | non misurato come rotazione: dal tipo (top spin `15 + 8·salita + 6·morbidezza + 8·(forza−0,5)/0,5`; piatto 12; tagliato −6,5; palla corta −3; pallonetto 5) | `NSO:407` | [F] |
| Rotazione del polso sul manico (`sh[2]`) | **misurata ma non usata** | [D] `docs/NATPF_RACCHETTA_VIRTUALE.md:563`; [F] `NSI:252` (solo copiata) | |
| Velocità motore (ramo storico) | `0,8 + forza·0,85` | `NR:316`, `:342` | [F] |

### 1.6 Esito e fisica della palla

[F] `GE._natpfRacketShot` (`GE:2464-2595`):
1. intenzione `NO.eventIntent` (`GE:2475`, `NSO:545-555`): dal telefono l'intenzione così com'è; da webcam/mouse
   ricostruita (`derived: true`).
2. qualità di situazione = portata × preparazione × allungo × palla difficile (`GE:2489-2497`).
3. `NO.strokeOutcome` (`GE:2505`): tempo in unità della finestra della direzione (`NSO:334-335`); mira = −c·0,1·(1−|t|)
   − c·t·1 + piatto (regola «Classica», `NSO:376`) o miscela con «Nuova» pesata dalla credibilità della cima
   (`NSO:373-380`, `natpf_direction.js:64-74`); profondità per tipo (`OUTCOME.depth`, `NSO:57`) con curva 0,7, meno
   qualità e tempo oltre finestra (`NSO:385-400`); altezza sul nastro e top spin (`NSO:402-407`); colpo fallito/debole/
   controllato a rete (`NSO:342-348`, `:421-428`); chiusura sopra la rete (`NSO:436-441`).
4. colpo super (`NSO:497-511`, `GE:2515-2517`), scambio caldo (`GE:2521`).
5. tempo di volo (`GE:2531-2546`), poi `_launchBallToTarget` (`GE:2364`) e correzione dell'aria `NS.fixAir`
   (`GE:2368`) perché la palla cada alla profondità voluta.

### 1.7 Momento d'impatto logico e sincronizzazione con l'animazione

| Fatto | Dove | Segno |
|---|---|---|
| Sul telefono il picco di \|ω\| è l'impatto, istante dal vertice della parabola sui campioni grezzi | [D] `docs/PROJECT_MEMORY.md:56-58`; `docs/NATPF_GESTI_E_LATENZA.md:48` | [D] |
| L'host riporta il picco sul proprio orologio (`at`) | `ST/input-time.js:45-51` | [F] |
| Latenza dell'evento = `now − at + ritardo schermo − anticipo fiera`, limitata a [0; 0,3] s (in fiera [−0,15; 0,3]) | `NR:339-340`; `NS:432` | [F] |
| `lead` = tempo che mancava al punto d'impatto **all'istante del picco** = `ttc + latenza` | `NI:440` | [F] |
| Punto d'impatto logico: 0,35 m davanti a chi colpisce (`contactAhead`); `ttc` dal piano d'intercetto se valido | `NSO:535`; `NI:292-302` | [F] |
| La palla parte **quando arriva al punto d'impatto** (`arrived`), non quando arriva il messaggio; in ritardo parte subito | `NI:518`, `:531-543`; `NI:447-466` | [F] |
| Voto e direzione usano `natpfTau = lead` (tempo vero), non l'istante di partenza | `NI:463`, `:468`; `GE:2270-2272`; `GE:2505` | [F] |
| Animazione: gesto in anticipo → racchetta caricata subito dal lato (`holdSwingPrep`); al colpo `triggerSwing` + `swingFromContact` che salta al 24 % dello swing; impatto delle pose al 34 % | `NS:364-372`; `GE:2199-2213`; `RK:854` | [F] |
| Servizio: lo swing salta la carica (`startFrac` 0,18) | `RK:358-361` | [F] |
| Edizione «generico»: `natpf_contatto_visivo` porta la posa sulla palla (`skip` 0,3) senza toccare la fisica | `natpf_contatto_visivo.js:1-37` | [F] |
| Residuo dichiarato: la racchetta a schermo segue l'orientamento attraverso una molla (salita ~100 ms) | `docs/NATPF_GESTI_E_LATENZA.md:180-181` | [D] |

---

## 2. «Racchetta virtuale» e piano d'intercetto

### 2.1 Che cosa fa

[F] `NI:1-17` (descrizione), `NI:143-240` (`planPlayerIntercept`):
- **Movimento automatico**: alla battuta dell'avversario prevede la traiettoria con la stessa fisica del motore
  (`predictBall`, `NI:81-102`; costanti `PHYS` `NI:30` copiate da `GE:99`), sceglie il punto d'impatto e porta il
  personaggio lì (`actor.targetPos`, `NI:232`). Tipi di piano: `smash` (al volo su palla alta), `volley` (al volo se fa
  risparmiare ≥ 0,35 s di corsa), `ground` (dopo il rimbalzo all'altezza comoda 0,5–1,45 m, o al colmo), `stretch` (non
  raggiungibile), `letgo` (palla che rimbalzerebbe fuori di ≥ 0,15 m, lasciata andare) (`NI:169-238`).
- **Finestra d'impatto**: lo swing aspetta l'arrivo della palla; il più forte (×1,15) sostituisce quello in attesa;
  prima della finestra è un colpo a vuoto; dopo il punto d'impatto si colpisce ancora per un poco (`NI:437-485`).
- **Recupero dopo il colpo** verso il fondo o la rete (`NI:280-288`).
- **Validità del piano**: vale solo per la palla per cui è stato fatto (entro 0,6 m dalla traiettoria prevista,
  `NI:114-123`).

### 2.2 Finestre di tempo (per livello)

| Parametro | Casual | Pro/Esperto | Leggenda | 1v1 | Bambini | Dove |
|---|---|---|---|---|---|---|
| `early` (s prima del punto d'impatto: oltre = colpo a vuoto) | 0,50 | 0,42 | 0,40 | 0,45 | come Casual | `NSO:531-534` [F] |
| `lateExtra` (× ritardo pieno: oltre = palla passata) | 2,0 | 1,8 | 1,5 | 1,8 | come Casual | `NSO:531-534` [F] |
| Ritardo pieno `lateSpanOf` = 1,4 m / \|vz\|, tra 0,05 s e la finestra della direzione | — | — | — | — | — | `NSO:515` [F] |
| `timingSpan` (finestra della direzione, s) | 0,20 | 0,15 | 0,115 (`ASSIST.span`) | 0,17 | 0,28 | `NS:67`, `:25`, `NSO:218`, `NS:133`, `:154` [F] |
| «Perfetto» (unità della finestra) | ±0,35; in fiera in anticipo fino a 0,55 | | | | | `NS:423`, `:452-468` [F] |
| `lateMargin` (s in più in ritardo) | — | — | — | +0,03 P2 tra due PC | +0,06 | `NI:381-386`, `NS:157` [F] |
| Palle lente: finestra ×`15/|vz|` fino a ×1,8 | | | | | | `NSO:184-185` [F] |

### 2.3 Compensazione della latenza (catena)

1. [F] Il telefono manda `pk` (istante del picco sul suo orologio) e `lat = rtt/2 + (now − picco)` (`ST/swing-message.js:26`).
2. [F] L'host converte `pk` con l'offset dell'orologio (campione a RTT minimo tra gli ultimi 12, `ST/pairing.js:76-89`);
   senza orologio usa `now − lat` (lat limitato a 400 ms) (`ST/input-time.js:45-51`).
3. [F] `latency` nell'evento, limitata (`NR:340`); il ritardo dello schermo misurato (0–200 ms, `localStorage`
   `natpf.displayLagMs`, `NR:290-292`) si somma **solo fuori dalla fiera**; in fiera si toglie `ANTICIPATION_S` = 0,1 s
   (`NR:285-286`, `:339`).
4. [F] `lead = ttc + latency` (`NI:440`); «palla passata» si giudica con la palla dov'era al momento del gesto
   (`ballAtGesture`, `NI:416-419`, `:458`); in fiera la scadenza in ritardo si allarga dell'anticipo tolto
   (`NI:426`, `:461`, `:467`).
5. [F] Ramo storico (sweet spot senza `natpfTau`): `latencyShift = |vz|·latency` sposta la distanza della palla
   (`NS:433`, `GE:2173`).
6. [F] Colpo stantio (> 0,6 s dal picco all'arrivo) scartato (`NR:132`, `:1049-1053`).

### 2.4 Regole di arbitraggio tra gesti (contro falsi e doppi trigger)

| Regola | Valore | Dove | Segno |
|---|---|---|---|
| Sostituzione in attesa | il nuovo vince se ≥ 1,15× più forte, o più vicino al tempo giusto con ≥ 0,6× forza | `NI:470` | [F] |
| Gesto debole | picco < 0,3× colpo tipico (a rete 0,15×) | `NI:343`, `:405-411` | [F] |
| Debole in anticipo all'arrivo della palla | aspetta il colpo vero fino a `min(0,22 s, lateWin)`; poi giocato solo se ampiezza ≥ 25° (a rete 10°) | `NI:521-529` | [F] |
| Gesto morbido / colpo a vuoto in anticipo | decisione rinviata 65 ms dopo l'arrivo; sostituito solo da uno ≥ 1,15× | `NI:399`, `:452-454`, `:537-538` | [F] |
| KEEP (palla corta/pallonetto voluti contro il braccio che torna) | confidenza ≥ 0,5, entro 0,45 s, entro la finestra della direzione, lato opposto | `NI:346`, `:482`, `:489-498` | [F] |
| Palla corta/pallonetto morbidi molto in anticipo = preparazione | < 0,3× tipico, oltre la finestra della direzione | `NI:507-511`, `:446` | [F] |
| Servizio: gesto intermedio prima del colmo | < 0,75× tipico aspetta la battuta vera | `NI:352-357` | [F] |
| Cooldown dello swing | 0,16 s dopo un colpo a vuoto tardi | `GE:2176`, `:2227` | [F] |

---

## 3. Dove vivono soglie e parametri

**[F] Non c'è una configurazione centralizzata.** Le soglie sono oggetti `Object.freeze` esportati, uno o più per modulo,
con il commento che racconta la storia di ogni valore. Conteggio delle chiamate `Object.freeze(` (questo audit, `grep -c`):
`NSO` 27, `NS` 65, `NR` 11, `NI` 7, `natpf_trial_learn.js` 6, `NSI` 5, `NG` 4. In più:
- [F] **interruttori dello staff in `localStorage`** (letti a caldo): `natpf-tennis.assiGiroscopio` (`natpf_gyro_axes.js:24`),
  `natpf-tennis.mira` (`natpf_aim_level.js:11`), `natpf-tennis.direzione` (`natpf_direction.js:77`),
  `natpf-tennis.calibrazione` (`natpf_trial_learn.js:45`), `natpf.displayLagMs` (`NR:290`), `natpf-tennis.specials`
  (`NR:129`), `natpf-tennis.hand` (`natpf_hand.js:8`), `natpf-tennis.segnaleTempo` (`natpf_timing_cue.js:33`); nel
  generico le regolazioni dello staff salvate non si leggono (`memoriaStand`, `natpf_edition.js:106`);
- [F] **oggetti mutabili per prove e banchi**: `credRules` (`natpf_direction.js:73`), `serveChoiceRules` (`NSO:652`),
  `cpuTuning`, `eventoHardTuning` (`NS:188-195`), `engine.natpfDirRule`;
- [F] **parametri per livello** in `SKILL_LEVELS` (`NS:66-192`) e `ASSIST`/`IMPACT` (`NSO:196-219`, `:530-540`);
- [F] **numeri sparsi nel motore** (es. `0,8 + power·0,85` ripetuto in `NR:316` e `NR:342`; `dirY` per tipo in `NR:344`;
  soglie `dirX ±0,12` in `GE:1641`, `MC:176-183`).

### 3.1 Ingresso, tempo, latenza

| Costante | Valore | File:riga | Ruolo |
|---|---|---|---|
| `INPUT_TIME` | maxAge 0,8 · presentationAge 3 · futureTolerance 0,04 | `ST/input-time.js:3` | finestra di validità dell'istante |
| `PHONE_STALE_S` | 0,6 s | `NR:132` | colpo stantio scartato |
| latenza | [0; 0,3] s (fiera [−0,15; 0,3]); default 0,06 | `NR:340`, `NS:432` | limite |
| `ANTICIPATION_S` | 0,1 s (solo fiera) | `NR:285` | anticipo medio dei visitatori |
| ritardo schermo | 0–200 ms | `NR:291-292` | |
| `VERSE_FAIR` | conf 0,35 · hold 20 ms · late 0,15 s | `NR:255` | verso incerto in fiera |
| `BODY_ZONE` | 0,6 m | `NR:448` | palla "al corpo": nessun verso atteso |
| `NET_Z` | in 5 · out 5,6 m | `NR:467` | "a rete" (isteresi) |
| `LAG_TEST` | 18 cicli · 3 di riscaldamento · −0,25/+0,45 s · min 8 colpi · max dispersione 70 ms | `natpf_lag_measure.js:1` | prova del ritardo dello schermo |

### 3.2 Riconoscimento del tipo (percorso con la forma) · `INTENT` (`NSI:17-84`)

| Chiave | Valore | Riga |
|---|---|---|
| `lobRise` / `lobPlane` | 0,6 / 0,55 | 18-19 |
| `lobRelMin` / `lobRel` / `lobRelPlane` | 0,5 / 0,45 / 0,7 | 26 |
| `lobSoft` / `lobSoftOver` | 0,30 / 0,35 | 27, 29 |
| `lobStrong` (B77, solo `axesFixed`) | 0,70 | 32 |
| `topRise` | 0,15 | 37 |
| `sliceRise` | −0,22 | 38 |
| `dropPower` / `dropSoft` / `dropAngle` / `dropMinAngle` | 0,36 / 0,28 / 48° / 15° | 39-42 |
| `dropSoftRise` / `dropVerticalPlane` / `dropDeepRise` | −0,12 / 0,55 / −0,4 | 43-44 |
| `flatRise` / `flatPower` | 0,12 / 0,62 | 47-48 |
| `smashRise` / `smashPlane` / `smashTilt` / `smashMaxRise` / `smashPower` | −0,08 / 0,55 / 0,4 / 0 / 0,3 | 49-53 |
| `peakLow` / `peakHigh` | 250 / 1350 °/s | 54 |
| `compact` / `wide` / `reachDepth` | 30° / 100° / 0,8 | 55-56 |
| `faceDead` / `faceSpan` | 3° / 14° (mira piena 17°) | 58 |
| `faceTrust` / `faceTrustSpan` | 45° / 15° | 68 |
| `riseRefMin` / `riseRefMax` | −0,6 / 0,3 | 71 |
| `relPower` / `relGain` / `classGain` | 0,6 / 0,9 / 0,6 | 72 |
| `PERSONAL` | scale rise 0,3 · plane 0,3 · power 0,25; maxDist 1,6; margin 0,2; minSep 0,9; riseGuard 0,12 | `NSI:171` |
| `AIM_FULL` | alta 17 · media 20 · bassa 23 ° | `NSI:198` |

### 3.3 Percorso storico e modelli adattivi

| Costante | Valore | File:riga |
|---|---|---|
| `GESTURE` (tabella storica) | lobLift .5, lobLiftOpen .35, lobOpen 10, cutLift −.35, dropOpen 8, dropPower .45, smashLift −.25, topLift .2, flatPower .78, flatFace 10, slow .45, spreadRef .12, spreadMax 1.2, headWeight .6, dropSpeed .7, lobV .38, cutV −.28, topV .12, lobMove .25, cutMove .25, aimYaw 40, maxAimYaw 80 | `NG:39-53` |
| `AIM` (centro della mira) | gain 22, settle 10°, alpha .12, alphaTrusted .03, drift .03, min 3, maxDev 80, seedAlpha .35, verify 4, verifyDev 35, keep 12, biasFrom 10, biasDev 12, biasDevTrusted 22, biasPull .3, commonFrom 3, commonDev 8, commonPull .3 | `NG:159-160` |
| `SPECIAL` (soglie personali storiche) | min .15, share .55, lobMin .18, lobMax .5, cutMax −.15, cutMin −.4 | `NG:284` |
| `RISE_LEARN` | min 3, verified 5, keep 9 | `NR:153` |
| `TYPICAL` | keep 24, min 3, from 200 °/s | `NR:171` |
| `BOOT` | self .75 | `NR:192` |
| `NORMAL_SHAPE` | keep 9, min 3, plane .8, power .4, rise −.05 | `NR:223` |
| `TRIAL` / `TRIAL_SIGN` | perSide 2, balls 4, maxBalls 6, maxS 14 … / fiera 6, detector 8 | `natpf_trial_learn.js:84-90` |

### 3.4 Finestra d'impatto e arbitraggio

| Costante | Valore | File:riga |
|---|---|---|
| `IMPACT` | per livello early/lateExtra (§2.2); contactAhead .35 m; lateBehind 1,4 m; reach 2,4 m | `NSO:530-539` |
| `WEAK` | rel .3, early .08, wait .22, serveWait .3, ample 25°, netRel .15, netAmple 10°, netZ 5 | `NI:343` |
| `SOFT` | rel .5, wait .065 s, replace 1.15 | `NI:399` |
| `KEEP` | conf .5, within .45 s | `NI:346` |
| `SERVE_MID` | rel .75 | `NI:352` |
| `GATE` (webcam) | ahead .7, behind .3 | `NI:311` |
| `P2_LATE_MARGIN` | .03 s | `NI:381` |
| `SWING_VISUAL` | contactSkip .24, prepMargin .2 s | `NS:364` |
| `SWING_AIM` | timingSpan .16, timingX 2.5, wristX 2.2, naturalX .6, maxX 5.2, centre .35 | `NS:423` |
| `FAIR_PERFECT` | early .55 | `NS:466` |

### 3.5 Esito e piano

| Costante | Valori principali | File:riga |
|---|---|---|
| `OUTCOME` | natural .1, timingAim 1, faceAim 1, xMax 3.65, follow .4, pushOut 1.4, depth per tipo (TOPSPIN 6,2–11,5; FLAT 6,4–11,7; SLICE 5,4–10,8; DROP 1,8–4,6; LOB 8,6–11,4; SMASH 5,6–10,8), depthCurve .7, attackZ 6.4, smashSpeed 48, lobFlight [2.6, 1.95], drop.{clean .78, fail .42} … | `NSO:26-142` |
| `ASSIST` | casual/1v1/pro/leggenda: xMax, assistQ, failQ, pushOut, attackQ (+ span .115, spanPress 3 per Leggenda) | `NSO:196-219` |
| `RHYTHM` | keep 8, min 4, gain .8, max .6, lagFrom .045, lagMax .1 … | `NSO:247` |
| `SLOW` | vRef 15 m/s, max 1.8 | `NSO:184` |
| `SUPER` | power .86, conf .5, timing .6, quality .8, highY 1.25 m, slowVz 12.5 … | `NSO:477-478` |
| `SMASH_FROM` | gesture 1.5 m, always 2.3 m, rise −.15, power .3 | `NSO:563` |
| `SERVE` | ignoreBefore .42, perfect .18, span .4, drop .55, choiceTau .15, kickRel .3, sliceRel .25 … | `NSO:600-646` |
| `DIRECTION` («Nuova») | timeWeight .3, natural 0, follow 0 | `natpf_direction.js:64` |
| `PLAN` | side .72, comfort [.5, 1.45], returnTop 1.72, volley [.5, 1.95], volleySave .35, smash [1.9, 2.95], lobApex 3.0, netSmashY 2.05, react .12, maxBack 13.4, apexBack 13.8, deepBack 14.3, letGo .15 … | `NI:32-70` |
| `PHYS` (copia di `L` del motore) | g 9,15, drag .012, rimbalzo .77, attrito .86, dt 1/120 | `NI:30`; `GE:99` |

---

## 4. Telemetria, registro e replay

### 4.1 Diagnostica locale (Maiusc+D, `?diag=1`)

- [F] Sessioni registrate su disco a pezzi (worker), **eventi JSONL + campioni grezzi del telefono
  (`telefono-sensori.jsonl`) + video della webcam e del gioco**; scaricate come zip con rapporto (`natpf_diag.js:2-11`,
  `diag/diag_recorder.js:6-7`, `:205`). Non partono verso la rete (nessuna `fetch`/`sendBeacon` in `diag_recorder`,
  `diag_export`, `diag_store`: verificato con `grep` in questo audit) [F].
- [F] Vista in diretta dei tempi per colpo: rilevamento, preparazione, consegna, attesa palla, a schermo
  (`swingTimeline`, `natpf_diag.js:36-43`).
- [F] **Prova guidata con etichette** (verità di riferimento): il lanciapalle chiede 10 dritti, 10 rovesci, 6
  pallonetti, 6 tagliati, 6 palle corte, incrociati/lungolinea… e ogni palla è scritta come «atteso»
  (`diag/diag_protocol.js:1-25`). È l'unico meccanismo di raccolta dati etichettati nel repository.
- [F] Prova del ritardo dello schermo: palla che rimbalza, gesto a ogni rimbalzo, stima = mediana degli errori dopo
  scarto a 3·MAD (`natpf_lag_measure.js:39-66`, `natpf_lag_test.js:65-68`, `:120-125`); proposta arrotondata a 5 ms
  tolto il riferimento del monitor (`natpf_lag_measure.js:68-71`).

### 4.2 Registro dello stand (sempre acceso)

| Aspetto | Fatto | Fonte |
|---|---|---|
| Stato di base | acceso in tutte le versioni; lo staff lo spegne | [F] `natpf_registro.js:3-4` |
| Formato | JSON Lines, una riga per fatto: `{ k, t, n, …campi }`; **versione 6** | [F] `registro/registro_formato.js:11`, `:31` |
| Tipi di riga | avvio, chiusura, partita, partita.fine, punto, colpo, servizio, vuoto, tutorial, calibrazione, allenamento, minigioco, visita, tel, errore, crash, nota | [F] `registro_formato.js:52-53` |
| Campi ammessi | lista chiusa `CAMPI` (tutto il resto scartato) | [F] `registro_formato.js:55-113` |
| Riga «colpo» (telefono) | `gesto`, `voluto`, `ms` (errore di tempo), `voto`, `f` forza, `d` mira, `e` esito, `x`/`z`, `pf` piatto, `dv` scarto cima, `tu` tempo in finestre, `rx`/`rz`/`fu` rimbalzo vero, `cf` confidenza del tipo (del gioco dal B71), `mg`, `gb`, `rit` [picco→arrivo, picco→risposta], `vg`/`vc`/`dur`/`hold`/`ls` (verso), `sh`/`rr`/`tp`/`pk`/`an`/`vt`/`pp` (forma, B77), `cr` credibilità | [F] `registro/registro_registratore.js:463-532` |
| Riga «partita.fine» | per telefono: `tq` sensori (hz, buchi, saturazione, sorgente app/browser), `lat` { arr, ris: [p50, p90, p99] ms, jitter, persi, fuori ordine }, `wifi`, `blocco`, `cal` | [F] `registro/registro_misure.js:169-195` |
| Trasporto | blocchi ogni 45 s e a fine partita, max 256 KB, gzip, coda su disco fino a 200 MB, invio a **Worker Cloudflare → R2**, riprova 30 s → 10 min | [F] `registro_formato.js:32-45`; `registro/registro_invio.js:1-16`; `natpf_registro.js:5-9` |
| Indirizzo | `/natpf/registro.json` (web) o ponte del programma Windows | [F] `natpf_registro.js:76-84` |
| Anonimizzazione | (1) campi scelti a mano; (2) `pulisci()` tiene solo `CAMPI`, toglie `CAMPI_VIETATI` (nome, ip, ua, token, sessione, id, video, campioni, sensori, rot, acc, email, url…), accorcia, copre IP/e-mail/URL e i nomi scritti dai giocatori; (3) il Worker rifà il controllo. Postazione = identificativo **casuale della giornata** (8 caratteri) | [F] `registro_formato.js:14-24`, `:145-151`, `:239-241`, `:299` |
| Copia nel Worker | `natpf-tennis/cloudflare/registro-worker.js` deve restare uguale (test) e va **ricaricato a mano** a ogni formato | [D] `docs/b77/riconoscimento.md:147-149`; [F] test `test/registro-worker.test.mjs` |

### 4.3 Replay di sequenze di sensori

| Strumento / prova | Dati | Reali? | Fonte |
|---|---|---|---|
| `scripts/audit/replay-recording.mjs` | registrazione JSON o zip della diagnostica: campioni grezzi ripassati in rilevatore + filtro + mappatura di adesso | sì, ma **fuori dal repository** | [F] `natpf-tennis/scripts/audit/replay-recording.mjs:1-12`, `:18-31` |
| `scripts/audit/zip-replay.mjs` | campioni grezzi di uno zip estratto, anche contro un rilevatore di una versione precedente (`--prima`) | sì, fuori dal repository (lo zip contiene il video della webcam) | [F] `zip-replay.mjs:1-12` |
| `tools/test/session-28-10.data.mjs` + `.test.mjs` | **5 finestre di campioni grezzi veri** (rovescio del match point, preparazione alta, dritto, rovescio, pallonetto di dritto) e il profilo, Android, 28/10 | **sì, nel repository** (solo numeri) | [F] `session-28-10.data.mjs:1-12`; `session-28-10.test.mjs:1-60` |
| `tools/test/session-23-10.test.mjs` | gesti sintetici a campana con **picchi e ampiezze reali** del registro e il profilo vero | semi-reali | [F] `session-23-10.test.mjs:1-45` |
| `test/natpf-diag-20261030.test.mjs` | sequenze ricostruite dagli **eventi** (picco, ampiezza, latenza, tempo, forma) delle diagnostiche 142317/142438 nel motore senza grafica | semi-reali (eventi, non campioni) | [F] intestazione `:1-8` |
| `tools/test/calibration-replay.test.mjs` | **non è un replay di sensori**: rimando degli eventi di calibrazione alla riconnessione | — | [F] `:1-4` |
| `scripts/registro/riassunto.mjs` | riclassifica fuori dal gioco con `classifyStroke` dalla forma `sh` (formato 6) | nessun registro vero del formato 6 ancora | [F] `riassunto.mjs:29`, `:405-419`; [D] `docs/b77/riconoscimento.md:202` |
| `test/phone-sim.mjs`, `arm-sim.mjs`, `pose-sensors.mjs` | telefono e braccio simulati (60 Hz, gravità coerente) che passano per il codice vero del telefono | sintetici | [F] intestazioni |
| Registri veri della fiera (18–19/11, 20–21/11, Torino 13–16/11) | nello spazio Cloudflare dell'utente; **i registri del 20–21/11 «non ci sono più»** | fuori dal repository | [D] `docs/b36/misure-torino.md:3-5`; `docs/b77/riconoscimento.md:108-109` |

---

## 5. Misura della latenza

### 5.1 Metodo e punti di timestamp

| Punto | Come | Dove | Segno |
|---|---|---|---|
| T0 picco del gesto | vertice della parabola sui campioni grezzi, orologio del telefono (`pk`) | [D] `docs/NATPF_GESTI_E_LATENZA.md:48`; [F] campo `pk` `ST/swing-message.js:26` | |
| T1 decisione del rilevatore | `sd` = ms dal picco al riconoscimento | [F] `ST/swing-message.js:6`, `:34` | |
| T1b fine attesa preparazione | `hd` | [F] idem | |
| T2 arrivo sul computer | `receivedAt = performance.now()` | [F] `ST/swing-message.js:65`; `ST/link.js:248` | |
| Allineamento orologi | ping `dq`, offset del campione a RTT minimo | [F] `ST/link.js:358`; `ST/pairing.js:76-89` | |
| T3 risposta del gioco | registro: `ris` = adesso − picco quando il motore gioca il colpo | [F] `registro/registro_misure.js:153-158` | |
| T4 impatto e primo fotogramma | diagnostica: `ball`, `screen` | [F] `natpf_diag.js:36-43` | |
| Ritardo dello schermo | prova con la palla che rimbalza (§4.1) | [F] `natpf_lag_measure.js` | |

### 5.2 Numeri

| Misura | Valore | Fonte | Segno |
|---|---|---|---|
| Sensori del telefono (23/10, 81 colpi) | 59,9 Hz mediana; intervallo p95 16,9 ms | `docs/NATPF_DIAGNOSI_2026-10-23.md:46` | [M] |
| Riconoscimento picco → invio (23/10) | **p50 31, p90 39, p99 49 ms** | `NATPF_DIAGNOSI_2026-10-23.md:47` | [M] |
| Consegna in LAN (23/10) | **p50 6, p90 9,4, p99 17,7 ms** | `:49` | [M] |
| Totale picco → computer (23/10) | **p50 38, p90 47, p99 298 ms** (il p99 = 4 gesti trattenuti come preparazione) | `:50` | [M] |
| Orologio telefono/computer (23/10) | viaggio p50 9 ms, p99 42, max 104; deriva 11,9 ppm; residuo 0,8 ms | `:51` | [M] |
| Sessione 22/10 (LAN) | riconoscimento 31,8 ms; consegna 6,7 ms | `docs/NATPF_RACCHETTA_VIRTUALE.md:246-248` | [M] |
| Prime registrazioni LAN | RTT 7–9 ms, consegna 2–13 ms (poi 4–15), riconoscimento 17–42 ms | `docs/NATPF_GESTI_E_LATENZA.md:115`, `:134` | [M] |
| Browser con telefono simulato (e2e) | rilevamento ~24 ms; consegna 1–10 ms; arrivo→motore < 2 ms; totale 26–35 ms + 1–2 fotogrammi | `docs/NATPF_GESTI_E_LATENZA.md:207-214` (`tools/e2e/natpf-latency.mjs`) | [M] (simulato) |
| Internet con perdita simulata | p99 153–293 ms prima; 6–15 ms dopo le copie multiple | `docs/NATPF_GESTI_E_LATENZA.md:253-256` | [M] (simulato) |
| Arrivo tipico dichiarato nel codice | 30–60 ms dopo il picco; 30–45 ms | `NR:130-131`; `NI:12-13` | [D] |
| Errore di tempo umano (Torino, 587 partite) | 84–91 % in anticipo; ~+120 ms (mediana 116–121 ms) a 30–75 km/h | `docs/b36/misure-torino.md:29-31`, `:59-61` | [M] |
| Errore di tempo (18–19/11, con correzione B56) | mediana +65 ms; Perfetto 24,5 %, anticipo 51,5 %, ritardo 24,0 % | `docs/b75/confronto-registro.md:383` | [M] |
| Colpi forti in fiera | mediana +26 ms; dispersione per persona 127 ms; «Perfetto» ~95 ms | `NS:458-462` (commento sui registri) | [D] |
| Colpi arrivati ≥ 150 ms dopo il picco dalla parte sbagliata | 73 % (120 su 164) | `NR:253-254` (commento) | [D] |
| Esempio `lat` nel documento B66 (56 · 111 · 139 ms) | **numeri inventati** (registri finti): non usare | `docs/b66/registro-sensori.md:123-126` | — |

[I] Nessun documento del repository riporta i percentili `lat.arr`/`lat.ris` di un registro vero: le distribuzioni dei
registri veri vanno chieste all'utente o ricalcolate dallo spazio Cloudflare.

---

## 6. Problemi noti: stato nel codice, prove, commit

| Problema | Stato nel codice | Prove | Commit / documenti | Residuo |
|---|---|---|---|---|
| **Rovescio letto come dritto** (e viceversa) | tre segni (accelerazione, rilevatore, scambi di prova) registrati e coerenti (`NR:1163-1221`); tocchi votano solo in pagine "da leggere"; destro a ogni visitatore (`natpf_hand.js:36-47`); in fiera lato dalla palla con verso incerto (`NR:1084-1129`); ordine assi corretto di base (`natpf_gyro_axes.js:23`) | `test/natpf-b71-gesti.test.mjs`, `tools/test/b46-*`, `natpf-b73-presa-verso` | B46 `b98530d5`, B71 `a4e00b41` + `0bfc1861`, B74/B77 `429c4760` | [M] 18–19/11 (prima di «Corretti»): colpi dalla parte opposta alla palla **37,7 %** (`docs/b75/confronto-registro.md:381`); [D] con «Corretti» lato dal gesto 63 → 83 %, verso incerto 34 → 12 % (`docs/PROJECT_MEMORY.md:1816-1818`); [D] caso SEGNO «reso visibile, non chiuso» (`docs/b46/lato-sicuro.md:26-28`); [D] dritto vero del 28/10 letto rovescio con il profilo semplice (`docs/b71/gesti.md:61-64`) |
| **Colpi corti** (a) palle corte non volute | palla corta solo con gesto vero ≥ 15°, morbida *e* verticale (`NSI:39-46`, `:140-152`); palle corte della forma non insegnano colpo tipico e salita (`NR:142-165`); molto in anticipo = preparazione (`NI:507-511`) | `natpf-gesti-speciali`, `natpf-b18-*` | B18 D13 `937ed58c`, `ce72a724`; B12; B71 `a4e00b41` | [D] 23/10: 12 palle corte su 14 da micro-movimenti (`NSI:42`); 18–19/11: 43 % delle palle corte «very early» (`NI:478-479`); [M] distribuzione 18–19/11: palla corta 6,1 %, **tagliato 26,8 %**, pallonetto 12,6 % (`docs/b75/confronto-registro.md:382`) [I] quote di tagliati/pallonetti alte per visitatori: probabile lettura sbagliata, legata alle soglie tarate sull'ordine assi vecchio |
| **Colpi corti** (b) profondità | curva della profondità 0,7, swing compatto non punito (`reachDepth` 0,8), qualità che accorcia meno (1,8 m) | `natpf-colpi-b15` | B15 `5bda8363`; campo aperto `4623ea1f` | [D] prima p50 8,0 m, fondo quasi mai raggiunto (`NSO:54-56`) |
| **Tracking durante il servizio** | colpo dal gesto in `SERVE_TOSS`, gesti deboli/intermedi in attesa (`GE:1604-1636`, `:3287-3296`); swing del servizio senza carica (`RK:358-361`); lancio del telefono **con parametri fissi e senza istante** (`NR:1277-1282`) | `natpf-diag-20261030` (C9, C15) | `af5b9e36` (C9), `bce996fc` | [D] 23/10: 3 servizi su 13 battuti da gesti deboli (`GE:1616-1618`); [D] prova CI `gesture-calibration.mjs` instabile sotto carico sul servizio (`docs/b13/gesture-calibration-ci.md:1-30`); [D] sul telefono il contesto servizio abbassa le soglie a ~65/92 °/s senza controllo del verso (`docs/b13/analisi-gesti.md:229`) → [I] rischio di falsi gesti al servizio; [D] racchetta a schermo con molla ~100 ms (`docs/NATPF_GESTI_E_LATENZA.md:180`) |
| **Falsi trigger** | gesto debole < 0,3× tipico non colpisce da solo; stantio > 0,6 s; palla che si allontana; preparazione (P11) | `tools/test/session-23-10.test.mjs` (micro-movimenti 55–184 °/s non partono), `natpf-recording` | `099242dc`, `ec380d4f`, `684021ac` | [D] il gesto debole dipende dal colpo tipico: senza (profilo semplice, webcam) **nessun gesto è debole** (`NI:333-335`) |
| **Doppi trigger** | dedup per numero di colpo sui percorsi multipli (`ST/link.js:241-245`); sostituzione nella finestra (`NI:470-484`); rientro scartato sul telefono; cooldown 0,16 s (`GE:2227`) | `natpf-racchetta-motore`, `natpf-b71-gesti` | `796e2b82`, B71 | [D] «gesto doppio» (preparazione + colpo) ancora oggetto di misura (`docs/b71/registro-tempo.md:87-90`) |
| **Soglie tarate sull'ordine assi sbagliato** | «Corretti» di base, solo `lobStrong` ritarata | `natpf-b77-pallonetto` (impronte 123.480 forme) | `429c4760` | [D] con l'ordine giusto cambia il tipo nel 50–58 % dei colpi veri (`docs/PROJECT_MEMORY.md:1801-1803`); [D] guadagno allo stand non misurato, nessun registro formato 6 (`docs/b77/riconoscimento.md:198-203`) |
| **Mira dalla cima imprecisa** | credibilità che sfuma 45–60° e miscela con «Classica» (`NSO:373-380`) | `natpf-b36-3-*` | B36.3 in `429c4760` | [M] scarto: metà dei colpi entro ±58°, 59,6 % oltre 45° (`docs/b75/confronto-registro.md:378-379`) |
| **Anticipo sistematico** | correzione 0,1 s solo in fiera (`NR:285`), Perfetto asimmetrico in fiera (`NS:466-468`) | `natpf-b56-anticipo`, `natpf-b71-registro-tempo` | `bceb2d3c` (B56), `5bfdd5ac` | [D] da rimisurare; segnale del momento giusto non tiene conto della correzione (`docs/b71/registro-tempo.md:142-144`) |

Commit utili (`git log origin/natpf-simulator --oneline | grep -i …`, 1647 commit in tutto): `b64f74f8` (centro della
mira tornato a prima del B15: il messaggio del commit B15 `5bda8363` descrive un'isteresi poi tolta), `ec380d4f`
(rovescio del match point non più scartato), `796e2b82` (palla corta non sostituita dal rientro), `35da979e` (soglie del
telefono sul colpo vero) [F].

---

## 7. Primitive di movimento già presenti

### 7.1 Primitive potenzialmente comuni (multisport)

| Primitiva | Dove nasce / dove si usa sull'host | Ping pong | Pickleball | Golf | Bowling | Segno |
|---|---|---|---|---|---|---|
| Picco della velocità angolare (`v`, `vr`) e istante del picco = impatto | `pk/v/vr` → `at`, forza (`NSI:89-94`) | sì | sì | sì (impatto della mazza) | sì (rilascio ≈ fine pendolo, [I] da validare) | [F]/[I] |
| Verso della rotazione attorno alla verticale (`dir`, `vc`) | lato (`NR:307-311`) | dritto/rovescio | dritto/rovescio | direzione dello swing / rotazione | poco utile | [F]/[I] |
| Gesto verticale (`vt`) | legacy + registro | servizio/smash | dink/lob | — | pendolo | [F]/[I] |
| Forma nel riferimento della gravità: piano, salita della testa, inclinazione del manico, velocità testa/mano | `classifyStroke` (`NSI:118-158`) | spin (top/back) | drive/drop | piano dello swing (in/out), angolo d'attacco | traiettoria del braccio | [F]/[I] |
| Rotazione sul manico (`sh[2]`, `tw`) | misurata, **non usata** | spin laterale | — | apertura/chiusura della faccia | **hook/rotazione del polso** | [F]/[I] |
| Direzione assoluta del piatto all'impatto (`fh`) + centro personale (mediana circolare con deriva) | `createAimModel` (`NG:164-221`) | mira | mira | **faccia della mazza** (slice/hook) | linea di rilascio | [F]/[I] |
| Ampiezza (`an`) e durata (`dur`) | profondità voluta, palla corta | ampiezza colpo | dink vs drive | lunghezza del backswing, tempo | ampiezza pendolo | [F]/[I] |
| Preparazione (gesto opposto prima del colpo, `pr`) | `NR:1155-1162`, bonus di forza `NR:314` | sì | sì | **backswing** | **backswing** | [F]/[I] |
| Lancio (gesto verticale in contesto servizio) | `toss` | servizio | servizio | — | — | [F] |
| Normalizzazione della forza assoluta + relativa al proprio colpo tipico | `strokePower`, `createTypicalModel` | sì | sì | sì | sì | [F] |
| Riferimenti personali adattivi (mediane mobili per lato, esclusione dei colpi speciali) | `NR:153-235`, `NG:83-112` | sì | sì | sì | sì | [F] |
| Prototipi personali (nearest-prototype con margine) | `NSI:171-187` | sì | sì | sì | sì | [F] |
| Apprendimento del segno da stimoli noti (palla mandata da un lato) | `natpf_trial_learn.js:134-260` | sì | sì | [I] con bersagli noti | [I] | [F]/[I] |
| Orologio telefono/computer, istante del picco, colpo stantio, dedup multipercorso | `ST/pairing.js`, `ST/input-time.js`, `ST/link.js` | sì | sì | sì | sì | [F] |
| Arbitraggio di intenzioni in una finestra (più forte vince, deboli rinviati) | `NI:437-547` | sì | sì | parziale (self-paced) | parziale | [F]/[I] |
| Ritmo personale e ritardo abituale | `NSO:247-272` | sì | sì | tempo dello swing | tempo di rilascio | [F]/[I] |
| Prova del ritardo dello schermo | `natpf_lag_measure.js` | sì | sì | sì | sì | [F] |
| Esito deterministico con dispersione da seme | `strokeSeed`/`seedUnit` (`NSO:158-167`) | sì | sì | sì | sì | [F] |
| Raccolta dati etichettati (prova guidata) e registro con forma | `diag_protocol.js`, `registro_registratore.js:463-532` | sì | sì | sì | sì | [F] |

### 7.2 Inscindibilmente tennis (oggi)

[F] Tassonomia e soglie dei sei colpi (`NSI:17-85`, `NG:23-53`); «palla alta» e schiacciata (`NR:429-437`,
`NSO:563-573`); servizio con lancio, colmo e scelta T/largo (`NSO:600-706`, `GE:1601-1636`); piano d'intercetto con
rimbalzo, altezza comoda, volée, letgo e geometria del campo (`NI:32-240`, `NS:21`); esito con profondità per tipo,
altezza sul nastro, attacco a rete, palla corta che può sbagliare, super (`NSO:26-511`); direzione «in anticipo =
incrociato, in ritardo = lungolinea» (`NSO:376`); mano dritto/rovescio legata al verso; CPU. Per golf e bowling la
«finestra d'impatto con palla in arrivo» non si applica [I]: serve un'impostazione «a ritmo proprio» (l'istante
d'impatto/rilascio è il picco stesso, senza palla che arriva).

---

## 8. Accoppiamenti, debito tecnico, rischi, file da non toccare

### 8.1 Il riconoscimento legge lo stato di gioco

| Accoppiamento | Dove | Effetto | Segno |
|---|---|---|---|
| «Palla alta» decide la schiacciata nel tipo di colpo | `NR:1100` (`ballIsHigh`), `NSI:127` | il tipo dipende dal piano d'intercetto e dal conteggio dei colpi (`isServeReturn`) | [F] |
| Verso atteso mandato al telefono | `NR:1452-1453`, `:497-506` | il rilevatore sul telefono cambia comportamento (preparazione) con la palla | [F] |
| «A rete» abbassa le soglie del telefono | `NR:1455`, `:861-868` | soglie dipendenti dalla posizione del personaggio | [F] |
| Lato dalla palla in fiera | `NR:1084-1129` | il lato non viene dal gesto | [F] |
| Esercizi e scambi di prova | `NR:1066-1072`, `:1111`, `natpf_training.js:208-219` | cosa si impara dipende dall'attività | [F] |
| Palla che si allontana → gesto ignorato | `NR:1057-1061` | | [F] |
| Edizione (fiera/generico) | `NR:286`, `:851`, `natpf_edition.js:106` | anticipo, segno, Perfetto, regolazioni salvate | [F] |

### 8.2 Stato globale e accessi privati

- [F] `NR` chiama i metodi privati del controller `mc._emitSwing`, `mc._emitP2Swing`, `mc._emitToss` (`NR:1150-1151`,
  `:1280-1281`) e scrive `mc.phoneState`, `mc.externalRacket` (`NR:1471-1477`).
- [F] `natpf_hand.js` sostituisce a caldo `engine._setupPointServe`, `engine._startServeToss` e `mc._emitSwing`
  (`natpf_hand.js:61-64`, `:77-84`).
- [F] Lo stato del colpo in attesa vive sul motore (`engine.pendingUserSwing`, `natpfWeakServe`, `natpfPlan`,
  `natpfLastRacket`, `natpfRhythm`), scritto da moduli diversi (`NI:387-388`, `:483`, `GE:2506`, `:2555`).
- [F] Cache a livello di modulo: `now` in `natpf_aim_level.js:12`, `saved` in `natpf_trial_learn.js:56`, `attuale` in
  `natpf_edition.js:42-46`.
- [F] Lettura di `localStorage` a ogni fotogramma: `update()` → `axesWanted` → `axesOn()` → `getItem`
  (`NR:1460`, `:856`, `natpf_gyro_axes.js:26-36`). [I] costo piccolo, ma è I/O nel ciclo di gioco.
- [F] `game_engine.js` (4634 righe, nomi di una lettera da codice compattato) ha 911 righe con `natpf`/`NATPF`
  (conteggio di questo audit); `motion_controls.js` 40, `racket_kinematics.js` 18.

### 8.3 Duplicazioni

- [F] Fisica della palla copiata: `PHYS` (`NI:30`) = `L` (`GE:99`), «il test confronta le due traiettorie» (`NI:29`).
- [F] Due percorsi di classificazione (forma / tabella storica) e due modelli della mira (`faceModel`+`centeredFace`,
  `aimModel`) (`NR:318-331`, `NG:105-229`).
- [F] Due percorsi del tempo nel motore: `natpfTau` (finestra d'impatto) e `latencyShift`/sweet spot storico con
  `Math.random` (`GE:2173`, `:2271`, `:2317-2333`).
- [F] Liste dei campi del registro copiate nel Worker (`registro_formato.js:1-10`) e regola del fuori copiata dal motore
  (`docs/PROJECT_MEMORY.md:1065`).
- [F] `site/js/match/contact.js` e `shot-quality.js` appartengono al vecchio gioco del sito (`site/js/match/arcade.js:8-12`):
  l'host importa solo `gestureAim` (`NR:27`, `:306`, `:357`); `contact.js` non è usato da `natpf-tennis`.

### 8.4 Debito tecnico

- [F] Commenti-diario lunghissimi dentro il codice (es. `NG:113-158`, `NR:137-171`, `NSO:26-142`): sono la memoria delle
  tarature, ma rendono difficile vedere la regola.
- [F] File centrale troppo largo: `NR` 1481 righe mescola trasporto, UI del telefono (offerte, nome, tutorial),
  cadute, apprendimento, traduzione in evento.
- [D] Soglie tarate sull'ordine assi sbagliato, ritaratura rimandata (§6).
- [F] Moduli fuori tema nell'elenco: `natpf_calibra.js` è la calibrazione **dello schermo** (`:1-10`), `natpf_hold.js` la
  pressione lunga del mouse (`:1-8`); `natpf_gesture_pose.js`/`natpf_gesture_motion.js` sono l'**animazione del
  tutorial** e il generatore di sensori per i test (catena cinematica del braccio), **non la webcam**
  (`natpf_gesture_pose.js:1-30`, `natpf_gesture_motion.js:1-3`).

### 8.5 Rischi di regressione

- [F] Molte prove legano i numeri: 63 file di test importano `NR`, 39 `NSO`, 35 `NI`, 28 `NG`, 23 `NSI`; 77 usano il
  motore senza grafica (`grep -l`, questo audit); impronte numeriche (es. `classifyStroke` `001a0d465ddbefc6`,
  `docs/b77/riconoscimento.md:112-114`; elenco file con «impronta» in §Appendice B).
- [F] Compatibilità con pagine del telefono e app in cache: ogni campo nuovo del protocollo è facoltativo e le pagine
  vecchie lo ignorano (`ST/swing-message.js:41-65`; commenti in `NR:851-861`).
- [D] Ogni campo nuovo del registro richiede il ricaricamento manuale del Worker (`docs/b77/riconoscimento.md:16-17`).
- [D] Nessuna prova con telefono vero in questo ambiente (`docs/b77/riconoscimento.md:198-200`,
  `docs/b71/gesti.md:106`).

### 8.6 File da non toccare nella prima fase (proposta)

| File | Perché | Segno |
|---|---|---|
| `natpf-tennis/src/game_engine.js` | codice compattato con 911 innesti NATPF; percorsi del P1/P2/doppio intrecciati | [F] |
| `natpf_stroke_outcome.js`, `natpf_impact.js`, `natpf_skill.js` | numeri tarati con banchi e registri, impronte nei test | [F]/[D] |
| `natpf_stroke_intent.js`, `natpf_gestures.js` (soglie) | taratura in sospeso (assi), impronte | [F]/[D] |
| `ST/swing-message.js`, `ST/link.js`, `ST/input-time.js` | protocollo condiviso con pagine e app già installate | [F] |
| `registro/registro_formato.js` + `cloudflare/registro-worker.js` | devono restare uguali; formato versionato; Worker da ricaricare | [F]/[D] |
| `racket_kinematics.js`, `motion_controls.js` | motore base, usati anche da webcam/mouse | [F] |

[I] Punto d'innesto sicuro per la prima fase: **l'uscita di `parseSwingMessage`** (oggetto `s`, `ST/swing-message.js:41-65`)
come contratto d'ingresso comune, e **l'evento `ev` di `natpfSwingToEngine`** (`NR:343-349`) come contratto d'uscita del
«modulo tennis»; le primitive pure di §7.1 (`strokePower`, modelli adattivi, `createAimModel`, `learnShapeSpecials`,
`personalSpecial`, `createTrialLearner`, `createRhythm`, `estimateLag`) si possono estrarre per riferimento (re-export)
senza cambiare numeri, con le impronte e `session-28-10` come prove di caratterizzazione.

---

## Appendice A · Documenti che non corrispondono più al codice

| Documento | Dice | Codice di oggi | Segno |
|---|---|---|---|
| `docs/NATPF_RACCHETTA_VIRTUALE.md:296`, `:304-306` | pallonetto salita ≥ 0,55 e piano ≤ 0,8; zona morta 8°, mira piena 36°; profondità 0,55 + 0,45·ampiezza | `lobRise` 0,6, `lobPlane` 0,55 (`NSI:18-19`); 3° e 17° (`NSI:58`); `reachDepth` 0,8 (`NSI:56`) | [F] |
| `docs/NATPF_RACCHETTA_VIRTUALE.md:343` | Leggenda failQ 0,63, mira piena 3,1 m | `ASSIST.leggenda` failQ 0,3, xMax 3,65 (`NSO:218`) | [F] |
| `docs/NATPF_GESTI_E_LATENZA.md:71`, `:75` | k tra 1 e 1,8; pallonetto L ≥ 0,55 / 0,4 | `spreadMax` 1,2 (`NG:44`); `lobLift` 0,5 / `lobLiftOpen` 0,35 (`NG:40`) | [F] |
| `docs/PROJECT_MEMORY.md:60`, `:90` | classificazione in `classifyPhoneShot`; mira piena a 23° | percorso vivo `strokeIntent` (`NR:328`); 17° (`NSI:58`, aggiornato più avanti nello stesso documento, `:677`) | [F] |
| commit `5bda8363` | isteresi del centro della mira | tolta da `b64f74f8`; commento `NG:134-146` | [F] |
| `docs/b66/registro-sensori.md:123-126` | latenze 56 · 111 · 139 ms | esempio con **numeri inventati** | [D] |

## Appendice B · Verifiche eseguite in questo audit (sola lettura)

- [M] `node --import ./test/register.mjs --test` su `natpf-recording`, `natpf-b77-pallonetto`, `natpf-b71-gesti`,
  `natpf-b71-registro-tempo`, `natpf-diag-20261030`, `natpf-gesti-speciali`: **64/64 superate** (10,9 s).
- [M] `node --test tools/test/session-28-10.test.mjs session-23-10.test.mjs calibration-replay.test.mjs`: **10/10**.
- [F] `git status` vuoto dopo le prove.
- [F] File di test con impronte numeriche: `natpf-b36-3-banchi`, `natpf-b36-3-credibilita`, `natpf-b36-interruttore`,
  `natpf-b36-misure`, `natpf-b71-registro-tempo`, `natpf-b77-pallonetto`, `natpf-b18-t2-leggenda-palla-corta`,
  `natpf-b25-stesso-schermo`, `natpf-b32-movimento`, `natpf-colpi-video`, `natpf-dritto-video` e altri
  (`grep -l "impronta|impronte"` in `natpf-tennis/test`).
