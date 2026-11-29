# Audit del repository e lezioni del tennis · piattaforma multisport

Data: 29/11/2026. Autore: sessione Claude Code sul branch `claude/vibrant-cerf-nvguw5`. Audit in sola lettura del
prodotto esistente. L'unica modifica al codice è la base comune nuova in `site/js/platform/`, non collegata al tennis.

Il documento distingue sempre le etichette: **[F] fatto** (letto nel codice, con `file:riga`), **[M] misurato** (numero
con fonte), **[D] dichiarato** (scritto in un documento o commento, non verificato qui), **[I] ipotesi**. I rapporti
completi delle sei analisi parallele (circa 3.300 righe con citazioni `file:riga`) sono in `docs/multisport/audit/`
(A1 telefono, A2 gesti sul computer, A3 trasporto e sessione, A4 motore e test, A5 evidenze e lezioni, A6 regole e API
con le fonti): questo documento ne consolida le conclusioni e li cita come «audit A1 §…». I percorsi senza prefisso sono
relativi alla radice del repository.

---

## 1. Stato del repository

### 1.1 Repository, branch e lavoro presente

| Voce | Stato verificato |
|---|---|
| Directory di lavoro | `/home/user/fitp-simulator`, remoto `origin` = `github.com/sporcellifitp/fitp-simulator` |
| Repository citato nel prompt | `sergio4/foro-italico-world`. Secondo `CLAUDE.md:3` è stato **trasferito e rinominato** il 10/11/2026 nell'attuale `sporcellifitp/fitp-simulator`. La copia pubblica `sergio4/foro-italico-world` ha gli stessi rami [F: `git ls-remote` dei due remoti] |
| Branch `main` | `174dc1e`, 24/09/2026, «Prototipo v0.1 di Foro Italico World»: mondo a blocchi nel browser con la sfida al servizio. **Non contiene il simulatore di tennis con il telefono.** |
| Branch di sviluppo vero | `natpf-simulator`, `7714fbff` del 29/11/2026, **1.647 commit** dal 24/09 al 29/11 (44 giorni attivi). È l'unico branch su cui lavorano gli agenti del progetto (`CLAUDE.md` §Branch) |
| Branch di questa sessione | `claude/vibrant-cerf-nvguw5`, ripartito da `natpf-simulator@7714fbff` (avanzamento lineare, `main` è antenato) e pubblicato solo lì. Contiene: commit `f378272d` (base comune `site/js/platform/` e prove) e questi documenti |
| Modifiche non committate, worktree | Nessuna all'inizio (`git status` pulito, una sola worktree) |
| Branch citato nel prompt `claude/friendly-fermat-dwv2w2` | Esiste, `32e5293e` (11/11). Ha **un solo** commit fuori da `natpf-simulator` («Ignora le cartelle di contesto PromptOps», modifica a `.gitignore`) |
| Commit citato `2c7ede1` | Esiste ed è nella storia di `natpf-simulator`: `2c7ede13`, «Consegna della sera del 23/10: pacchetti 2026-10-23.3 provati estratti». Non è più lo stato attuale |
| Altri rami remoti | 27 in tutto: `feature/natpf-*`, `backup/2026101*-*` (copie del 17–18/10), `analysis/*`, `claude/*`, `refactor/natpf-audit-20261015`. Il B78 li elenca come da cancellare (`docs/b78/rami-da-cancellare.md`) [D] |
| File storici citati nel prompt | `natpf_gestures.js` (304 righe), `natpf_stroke_intent.js` (258), `natpf_stroke_outcome.js` (706) esistono in `natpf-tennis/src/natpf/` [F] |
| Altro lavoro in corso | Un altro agente sta lavorando sul blocco B92 (nuova interfaccia di Super Shot, in attesa di una scelta dell'utente: `docs/PIANO_LAVORI.md` §1). **Per questo motivo questa sessione non ha scritto su `natpf-simulator` né sui file vivi** (`TRACCIA_PASSI.md`, `PIANO_LAVORI.md`, `WORK_PROGRESS.md`): vedi `AGENT_HANDOFF.md` §2 |

### 1.2 Struttura

| Cartella | Contenuto | Dimensione |
|---|---|---|
| `natpf-tennis/` | Il gioco: Vite + three.js 0.160, DOM e CSS a mano, `index.html` (1.342 righe), `src/game_engine.js` (4.634), `src/natpf/` (159 moduli, 41.332 righe), test, script di audit | 188 file JS in `src/`, 57.084 righe |
| `site/` | Pagina del telefono (`site/tennis/racchetta.html` + `site/js/tennis/`, 44 moduli), vecchio gioco del sito (`site/js/match/`), asset dell'arena | — |
| `natpf-desktop/` | Programma Windows (Electron): server LAN nello stesso processo, aggiornamenti da R2, due prodotti (fiera, generico) | — |
| `natpf-android/` | App «NATPF Racchetta» (WebView della pagina del telefono, sensori nativi, «Fissa app») | 7 classi Java |
| `tools/` | Server LAN, prove del sito e del telefono (`tools/test/`), prove nel browser (`tools/e2e/`) | — |
| `docs/` | Documenti vivi (`TRACCIA_PASSI.md`, `PIANO_LAVORI.md`, `WORK_PROGRESS.md`, `PROJECT_MEMORY.md` da 1.952 righe), un documento per blocco (`docs/bNN/`, da B9 a B92), archivio | 72 cartelle di blocco |

### 1.3 Test, CI, build e deploy

Comandi da `CLAUDE.md` eseguiti in questa sessione sul commit `7714fbff` (Node 22.23.5):

| Suite | Comando | Risultato in questa sessione |
|---|---|---|
| Gioco | `cd natpf-tennis && npm ci && npm test` | **2.219 superati su 2.221, 1 fallito, 1 saltato** (5 min 23 s). Il fallito è `natpf-rimbalzo-b82.test.mjs:185` («el.contains is not a function» in `natpf_super_shot.js:481`): eseguito da solo il file passa 12/12, quindi dipende dall'ordine dei test o da un timer (`setInterval` di 250 ms in `natpf_super_shot.js:484`) che arriva su un mondo di prova diverso. È **preesistente**: il Checkpoint del 29/11 dichiara 2221/2221. Il saltato richiede `npm ci` in `tools/lan` |
| Sito e telefono | `node --test tools/test/*.test.mjs` | **347/347** prima; **403/403** con le 56 prove nuove di `tools/test/platform-*.test.mjs` |
| Server LAN | `cd tools/lan && npm ci && node --test test/*.test.mjs` | **15/15** |
| Programma Windows, app Android, prove nel browser | non eseguiti in questa sessione | da eseguire nella CI (`natpf-simulator-tests.yml`, `natpf-android.yml`) |

Inventario statico dei test (conteggio delle chiamate `test(`): 246 file e circa 2.191 test in `natpf-tennis/test`; 42 file
e circa 346 test in `tools/test`; 105 script nel browser in `tools/e2e` (89 del gioco); 71 script di audit. Per area
(gioco): gesti e telefono 446 test, UI e flussi 406, gameplay senza grafica 361, grafica 291, telemetria e registro 187,
regole e punteggio 170, webcam 122, rete 116, fisica della palla 42, edizione e build 38, audio 12. Venti file sono
**test di caratterizzazione** (impronte «bit per bit» di partite simulate con seme fisso) [F].

CI (5 workflow): `natpf-tennis.yml` (test, build fiera, zip Cloudflare < 25 MB, criteri della CPU Leggenda come gate);
`natpf-simulator-tests.yml` (test del sito, controllo di sintassi, 6 suite Chromium); `natpf-windows.yml` e
`tennis-simulator-windows.yml` (installer NSIS su R2; il canale del generico è «trattenuto»); `natpf-android.yml` (APK
firmato su R2). La pubblicazione web su Cloudflare è manuale [F]. `npm run lint` non è un gate affidabile
(`CLAUDE.md` §Comandi) [D].

---

## 2. Architettura attuale

```mermaid
flowchart LR
  subgraph Telefono["Telefono (ESISTE)"]
    S[Sensori: devicemotion 60 Hz<br/>o app Android SensorManager] --> N[motion-sign.js<br/>segno e ordine degli assi]
    N --> FT[face-tracker.js<br/>filtro complementare]
    N --> SD[swing-detect.js<br/>picco di |ω|, soglie, fasi]
    FT --> SD
    SD --> SM[swing-message.js<br/>messaggio sw ~380 B]
    CAL[calibration.js] --> SD
    R[racchetta.js 1.189 righe<br/>UI, collegamento, stato]
  end
  subgraph Rete["Trasporto (ESISTE)"]
    LAN[LAN: WebSocket di segnalazione<br/>+ DataChannel control/motion]
    WEB[Internet: PeerJS 1.5.4<br/>0.peerjs.com + TURN]
  end
  subgraph PC["Computer (ESISTE)"]
    L[link.js: sessione, orologio,<br/>dedup, racketMotion] --> NR[natpf_phone_racket.js 1.481 righe]
    NR --> SI[natpf_stroke_intent.js<br/>tipo, forza, profondità]
    SI --> GE[game_engine.js 4.634 righe]
    GE --> NI[natpf_impact.js<br/>finestra d'impatto]
    NI --> SO[natpf_stroke_outcome.js<br/>esito deterministico]
    SO --> GE
    GE --> UI[natpf_ui.js, hud_ui.js,<br/>index.html, audio]
    REG[registro/ formato 6] --> W[Worker Cloudflare → R2]
  end
  SM --> LAN & WEB --> L
  NR -- cfg, ph, ex, ev, pf --> R
  GE --> REG
```

| Componente | File principali | Responsabilità | Rischi principali |
|---|---|---|---|
| Entry point | `natpf-tennis/index.html:1340`, `game_engine.js:4626` | Avvio, edizione, motore e UI; `window.__natpfTennis` | Importare il motore avvia il gioco [F] |
| Scena 3D, campo, arena | `game_engine.js:313-532`, `natpf_arena*.js`, `site/js/tennis/arena.js`, `natpf_campo_aperto.js`, `natpf_superfici.js` | Palazzetto (fiera) o campi all'aperto (generico) | Geometria del tennis scritta a mano |
| Giocatori | `game_engine.js:405-428` (sempre 4 attori), `natpf_character.js`, `player_*.js`, `racket_kinematics.js`, `natpf_movement.js` | Stato, corsa, animazione, racchetta | Codice P1/P2 duplicato (`:1585`/`:1816`, `:2163`/`:2585`) [F] |
| CPU | `natpf_skill.js:65-191` (5 livelli + 1v1), `natpf_legend.js`, `natpf_evento.js` | Reazione 0,15–0,24 s, velocità 4,4–8,0 m/s, errori, scelta del colpo | Tarata sulle misure del campo da tennis (`COURT`, `PLAN`) |
| Palla e fisica | `game_engine.js:99`, `:3179-3427`, `natpf_rimbalzo.js`, `natpf_impact.predictBall` | Eulero semi-implicito, g 9,15, aria 0,012·|v|, spin come gravità in più (niente Magnus vettoriale, scelta dell'utente), rimbalzo 0,77/0,86 | Integrazione copiata in **6 punti**; passo legato alla frequenza dello schermo (accumulatore dichiarato e non usato, `:400`); `Math.random` globale (42 volte nel motore) [F] |
| Collisioni | Controlli puntuali: rete `:3383`, terreno `:3393`, righe `:3416`; racchetta-palla come finestre di distanza e tempo | Esito del punto | Nessun sistema generico; rete senza limiti in x; nel doppio l'out usa le righe del singolo (`:3416`, difetto **da verificare**) |
| Logica del colpo | `_handleUserSwingInput :1585` → `natpf_impact.js:437-547` → `_natpfRacketShot :2464` → `strokeOutcome` | Dal gesto all'esito | Fisica, animazione, HUD, audio negli stessi metodi |
| Input tastiera, mouse, debug | `motion_controls.js:1575-1699`, `game_engine.js:685-697`, `?diag=1`, Maiusc+D, F9, easter egg | Prove e staff; separati dall'esperienza finale | 16 ascoltatori `keydown` globali; oltre 30 parametri d'indirizzo |
| Codice sul telefono | `site/tennis/racchetta.html`, `site/js/tennis/racchetta.js` e 25 moduli | Sensori, calibrazione, rilevatore del colpo, UI della racchetta | `racchetta.js` monolitico (74 dichiarazioni di stato a livello di modulo) [F] |
| Codice sul computer | `site/js/tennis/link.js` (nome fuorviante: è il **lato computer**), `natpf_phone_racket.js` | Sessione, orologio, traduzione dei colpi in eventi del motore | `link.js` mescola trasporto e dominio (`racketMotion`, parser del colpo) [F] |
| Protocollo | JSON `{t:'<2-3 lettere>'}`: ~25 tipi telefono→computer, ~20 computer→telefono; pacchetto binario da 52 byte solo in LAN | §3 di questo documento | Nessuno schema, `hello.v: 2` mai letto; molti messaggi solo tennis (`sw`, `toss`, `fo`, `ph: serve/toss/play`) [F] |
| Trasporto | `lan-transport.js` (WebSocket di segnalazione + `RTCPeerConnection`, canali `control` affidabile e `motion` `maxRetransmits: 0`), PeerJS 1.5.4 via internet, `ice-route.js` + Worker TURN | Due strade scelte dall'indirizzo (`?lan=1`) | Server PeerJS pubblico; LAN senza STUN/TURN di riserva; nessun passaggio automatico LAN↔internet |
| Pairing e QR | `pairing.js`, `stand-pairing.js` (fiera: posti fissi, conferma dello staff, HMAC-SHA-256), `remote-pairing.js` (telecomando) | QR `#s=<id 130 bit>&k=<codice monouso>`, chiave di ripresa | Un Peer e un QR per telefono; ricaricare la pagina del gioco obbliga a un QR nuovo (fuori dalla fiera) |
| Sessione | `link.L.state`, `L.phone`, fase `ph`, `natpf_phone_watch.js`, `natpf_ready.js`, stato del telefono | Pausa, ripresa, punto rigiocato | **Nessuna macchina a stati unica**: lo stato è in sei posti [F] |
| Calibrazione | `site/js/tennis/calibration.js` (rapida: fermo ≥ 600 ms + 1 dritto + 1 rovescio), «calibrazione giocando» (B28) | Deriva, rumore, gravità, colpo tipico, soglie | Il gesto di calibrazione non rappresenta il gioco (143 °/s contro 1.005 °/s il 23/10) [M] |
| Telemetria | `natpf_registro.js` + `registro/` (JSON Lines formato 6 → Worker → R2), diagnostica locale `natpf_diag.js` + `diag/` | Registro dello stand sempre acceso, anonimo; zip con campioni grezzi solo in locale | Campi nuovi persi finché il Worker non è ricaricato a mano; nessuna intenzione registrata in partita |
| Configurazione | Decine di `Object.freeze` sparsi (27 in `natpf_stroke_outcome.js`, 65 in `natpf_skill.js`), interruttori dello staff in `localStorage` (45 moduli), edizioni `edizioni/*.js` | Taratura | Le tabelle del gameplay sono buone; le soglie dei gesti sparse; manca l'asse «sport» |
| LAN, build, hosting | `tools/lan/`, `natpf-tennis/lan/`, `natpf-desktop/`, `vite.config.ts` (alias `@natpf` → `site/js`), `natpf-tennis/cloudflare/` | Programma Windows, zip Cloudflare, app Android | Pubblicazione web manuale; app Android senza aggiornamento automatico |

Esistono **due motori di tennis**: quello del prodotto (`game_engine.js` + `src/natpf/`, nato da sorgenti minificati
importati il 17/10, commit `529ec205`) e quello del vecchio sito (`site/js/match/*`, 1.255 righe, Magnus vettoriale,
set, tie-break, let, falli, seme iniettabile). Il prodotto importa dal secondo solo `shot-quality.js`; il `README.md`
alla radice dice il contrario [F, A4 §3.3].

---

## 3. Il percorso di un movimento: dal sensore al risultato percepito

| # | Passo | Dove | Ingresso → uscita | Unità e frequenza | Note verificate |
|---|---|---|---|---|---|
| 1 | Sensore | Chrome/Safari `devicemotion`; app Android `SensorManager` (`SensoriNativi.java:32-34`) | accelerometro, accelerazione lineare, giroscopio | 60 Hz: tetto di Chrome (`kDefaultPumpFrequencyHz = 60`), Safari (`1/60`), Firefox 154 [U, ricerca]; app: griglia di 16.667 µs per imitare Chrome [F] | Misurati 59,9 Hz, p95 16,9 ms (23/10, 81 colpi) [M]. **Non** usati `DeviceOrientationEvent` né Generic Sensor API [F] |
| 2 | Evento e istante | `racchetta.js:760` (`e.timeStamp`); app: `SensorEvent.timestamp` + `shift` del browser (`sensori-nativi.js:275`) | `{t, rot, acc, accG}` | ms | L'istante del browser è quello dell'evento, 8–15 ms dopo la lettura [D stima]; con l'app si **rimette apposta** il ritardo del browser per non toccare le finestre tarate [F] |
| 3 | Normalizzazione | `motion-sign.js:85-96` | segno dell'accelerazione (iPhone −1), ordine della rotazione (`cfg ax:1` → `[z,x,y]`) | °/s, m/s² | 9 meccanismi indipendenti d'inversione di segno o verso (`A1` §3.6) [F] |
| 4 | Assi e schermo | — | — | — | Gli assi sono sempre del dispositivo, non dipendono dalla rotazione dello schermo [F]. Chrome Android dà α=x, β=y, γ=z; il codice integra con l'ordine della vecchia specifica (α=z): **soglie dei tipi tarate sull'ordine sbagliato**, ritarata una sola regola (B74/B77) [M/D]. iPhone mai verificato |
| 5 | Filtri | `swing-detect.js:263` (media mobile α 0,55, ritardo ≈ 13,6 ms [I]); `face-tracker.js` (Mahony `kp` 2,2, correzione solo da quasi fermi) | |ω| filtrato, orientamento | — | L'istante del picco si ricava da una parabola sui grezzi, quindi il ritardo del filtro non entra nell'istante [F] |
| 6 | Feature | `swing-detect.js:298-447`, `stroke-shape.js`, `gesture-intent.js` | picco, ampiezza, asse, salita, piatto, forma (6 numeri), forza relativa | °/s, gradi, m/s | Circa 150 costanti euristiche [F] |
| 7 | Gesto | `swing-detect.js` (fasi `ready → preparation → contact → follow`, rientro, preparazione trattenuta) | evento `swing` con l'istante del picco = **impatto** | — | Picco → decisione p50 31 ms, p90 39, p99 49 [M] |
| 8 | Messaggio e trasporto | `swing-message.js`, `racchetta.js:898` | JSON `sw` 377–386 byte, 1 copia affidabile + 3 veloci (0, 8, 24 ms) | — | Consegna LAN p50 6 ms, p90 9,4, p99 17,7 [M]; con l'8% di perdite il p99 scende da 293 a 11 ms grazie alle copie [M simulato] |
| 9 | Orologio | `pairing.js:76-89` (campione a RTT minimo tra gli ultimi 12), `input-time.js:45-51` | `pk` del telefono → istante del computer | s | Deriva 11,9 ppm, residuo 0,8 ms [M] |
| 10 | Intenzione | `natpf_phone_racket.js:303-350`, `natpf_stroke_intent.js:118-258` | lato (dalla mano: `strokeSide(dir, hand)`, un solo punto), tipo (cascata di soglie), forza, profondità, mira | — | Mano destra/sinistra deterministica [F]; il riconoscimento legge lo stato di gioco (palla alta, verso atteso, «a rete») [F] |
| 11 | Azione di gioco | `natpf_impact.js:437-547` | colpo in attesa finché la palla arriva 0,35 m davanti | — | Voto e direzione usano `lead = ttc + latenza` (tempo vero del picco) [F] |
| 12 | Fisica | `natpf_stroke_outcome.js:316-457`, `game_engine.js:2364` | esito deterministico (niente `Math.random` nel ramo del telefono) | m, m/s | — |
| 13 | Animazione e schermo | `natpf_skill.js:364-372`, `racket_kinematics.js:854` | swing dal 24%, impatto delle pose al 34% | — | Il ritardo dello schermo/ledwall **non è compensato** e non è mai stato misurato in fiera [D/M] |
| 14 | Risultato percepito | HUD, voce, vibrazione del telefono | verdetto all'atterraggio (B37: 515–968 ms dopo il colpo, voluto) | — | Latenza percepita «gesto → schermo» mai misurata con video ad alta frequenza [D] |

Totale misurato picco → computer in LAN: **p50 38 ms, p90 47 ms** (una persona, 22–23/10) [M]. Il problema misurato vero
non è la rete: è **quale movimento è il colpo** e **quando** il gioco lo applica [M, `docs/NATPF_DIAGNOSI_2026-10-23.md:54-55`].
Perdita di pacchetti: copie del colpo e scarto dei duplicati per numero (`link.js:241-245`); colpo scartato se arriva
più di 0,6 s dopo il picco (`natpf_phone_racket.js:132`). Sensori assenti: senza giroscopio il modulo diventa
‖acc‖ × 30 (`swing-detect.js:262`); senza campioni per 1,5 s compare «Sensori non disponibili» (`racchetta.js:741`) [F].

---

## 4. Lezioni del tennis

### 4.1 Cronologia sintetica

| Data | Problema (evidenza) | Cambio | Effetto | Tipo |
|---|---|---|---|---|
| 14–15/10 | Apertura mandata come colpo; soglia fissa 380 °/s | colpo giudicato sulla palla, potenza dal colpo tipico, direzione dal tempo (`e4a798e2`) | — | [D] simulato |
| 20/10 | Calibrazione impossibile con il polso che prona; colpi consegnati in blocco al ritorno della rete | verso dalla rotazione attorno alla verticale; colpi oltre 0,6 s ignorati | prova nel browser 5/9 → 13/13 | [M] simulato |
| 21/10 | Colpi in ritardo con Wi-Fi che perde pacchetti | 3 copie sul canale senza ritrasmissione + 1 affidabile | p99 da 153–293 ms a 6–15 ms | [M] simulato |
| 22/10 | `dir = 0` in 61/61 colpi; 13 colpi forti persi dopo una preparazione | mano decisa dal PC, verso dalla gravità, finestra d'impatto, esito deterministico | rigiocando i campioni: 39/40 colpi uguali | [M] reale |
| 23/10 | Soglie al livello del rumore (dritto di calibrazione 143 °/s contro 1.005 in partita); 12/14 palle corte da micro-movimenti | soglie in proporzione al colpo più forte, colpo tipico imparato giocando, palla corta ≥ 15° | prova fisica «da fare», mai riportata | [M] reale |
| 28/10 | Rovescio del match point (957 °/s) scartato | verso dalla verticale da coseno 0,1 | rigiocato con i campioni veri (`tools/test/session-28-10.test.mjs`) | [M] reale |
| 29/10 | iPhone con dritto e rovescio invertiti (concorde 1 su 12 contro 7/8, 14/16 su Android) | `motion-sign.js`: segno −1 per iPhone | iPhone vero mai riprovato | [M] reale |
| 04–09/11 | Presa «a martello» innaturale | tre prese insegnate in un mese (martello → palmo → racchetta); riconoscimento nel riferimento della gravità | 516/540 gesti giusti simulati | [M] simulato |
| 12/11 | Calibrazione esplicita troppo lenta per la coda dello stand | «calibrazione giocando», nessun blocco | «Gioca» → primo punto 11,4 s | [M] simulato |
| 13–16/11 Torino | 84–91% dei colpi in anticipo, mediana +116–121 ms; cima del telefono ±52–60° | B56: +100 ms solo in fiera; direzione «Classica» dal tempo | «Perfetto» resta ~25% | [M] reale (587 partite) |
| 18–19/11 | Calibrazione nulla nel 49% dei casi; lato ≠ palla ~37%; buchi da 200 ms legati ai tocchi (correlazione 0,87); 36/36 buchi ≥ 1 s con lo schermo spento | B71: scambi di prova che imparano da ogni colpo; app 1.0.5 con sensori nativi e schermo riacceso | «none» 50% → ~11% (ricalcolo) | [M] reale (325 partite) |
| 20/11 | Ordine degli assi sbagliato su Chrome Android | voce «Assi: Corretti» | errore 5,2° contro 20,7° sui campioni veri | [M] reale |
| 21/11 | — | «Corretti» + direzione «Nuova» allo stand | verso incerto 34,4% → 12,5%; lato ≠ palla 32,1% → 28,8% (calo non dimostrato; due cambi insieme) | [M] reale |
| 28/11 | CI «training flow» rossa per 6 giorni | il telefono finto aveva gli assi sbagliati | 17/21 → 21/21 | [M] simulato |

### 4.2 Lezioni per categoria (sintesi)

- **Dispositivo**: segni e ordine degli assi vanno verificati per piattaforma con **campioni grezzi veri** prima di
  tarare. Il simulatore del telefono aveva la stessa assunzione sbagliata del codice: i dati sintetici da soli non
  bastano [M]. L'accelerometro satura nel 97% delle partite, ma pesa poco se tempo, forza e verso vengono dal giroscopio
  [M]. Il modello del telefono non è registrato: nessuna lezione per modello è possibile.
- **Connessione**: in LAN la rete pesa poco; i guasti in fiera sono di sistema operativo e di rete affollata (schermo
  spento, tocchi, uscita da Chrome). Le correzioni efficaci: vita del collegamento a 10 s, ogni messaggio vale come segno
  di vita, ritentativi senza fine in LAN, «Ricollega» solo se il telefono risponde, motivo di ogni caduta [F].
- **Gesto**: errore n. 1 ricorrente (5 episodi): la **preparazione letta come colpo**. La calibrazione non rappresenta il
  gioco: imparare dai colpi veri con pavimenti assoluti. La direzione fine dalla cima non è leggibile in fiera: il
  **tempo** del colpo è il canale affidabile. I gesti verticali (pallonetto, palla corta, schiacciata) sono i più fragili.
- **Gameplay**: giudicare il colpo sulla palla e non sullo swing; esito deterministico per poter misurare; finestra
  larga e premio stretto; partite brevi (a Torino 99% a un game, durata media 74 s) [M].
- **UX**: meno passi e nessun blocco (tocchi fino alla prima palla 20 → 9); tutorial corto; le dimostrazioni devono
  passare dagli stessi algoritmi del riconoscimento; foto vera + animazione 3D (le clip generate sono state rifiutate).
- **Stand**: staff con il solo mouse e un telecomando; telefoni dello stand abbinati una volta; app con «Fissa app»;
  ogni visitatore riparte da zero; rischio di aggiornare durante l'evento (fino a 12 versioni il 13/11 → «Torna alla
  versione di prima», B55).
- **Processo**: i file di ripresa hanno retto ≥ 10 interruzioni; il lavoro solo in locale si è perso (B77, registri del
  20–21/11); le revisioni indipendenti hanno trovato difetti veri; due cambi nello stesso giorno rendono gli effetti non
  attribuibili.

### 4.3 Dati quantitativi disponibili e lacune

| Misura | Valore | Copertura |
|---|---|---|
| Latenza picco → PC (LAN) | p50 38 ms, p90 47 ms, p99 298 ms (gesti trattenuti di proposito) | 2 sessioni di una persona [M] |
| Frequenza | 59,9 Hz; in fiera 60 Hz con buchi 100–300 ms nel 31% delle partite-telefono | fiera 18–19/11 [M] |
| Anticipo umano | mediana +116–121 ms (Torino), +80–90 ms medio dopo la correzione | 587 + 325 partite [M] |
| Calibrazione | esiti none 49% · partial 24% · ok 23% · full 2% (18–19/11) | 493 scambi di prova [M] |
| Partite registrate | 1.589 (Torino 587, 18–19/11 325, 20/11 171, 21–22/11 504; 17/11 mancante) | registro [M] |
| Precisione per tipo di colpo | **non calcolabile**: nessuna intenzione registrata in partita | lacuna |
| Visitatori unici, modello del telefono, misure soggettive | **assenti** | lacuna |
| Latenza in fiera (`lat.arr/ris`) | i campi esistono dal formato 3, i valori non sono riportati in nessun documento | lacuna |
| Ritardo dello schermo/ledwall | mai misurato (valore salvato 0) | lacuna |

Le lacune diventano requisiti del protocollo comune (`PLAYTEST_PROTOCOL.md`): intenzione etichettata, identificativo
anonimo di sessione, modello del telefono in forma aggregata, misure soggettive, una sola variabile cambiata per giornata,
dati e script di analisi nel repository o in uno spazio durevole.

---

## 5. Bug storici: stato verificato

| Bug | Stato | Evidenza | Cosa manca |
|---|---|---|---|
| (a) Ciclo «pronto ↔ connessione persa» | **Risolto nel codice, non verificato sul campo.** L'espressione non compare nei documenti né nei commit; tre cause ricostruite e corrette: `hello` via TURN chiuso dopo 6 s (`4b28d3ae`, 29/10), caduta a 5 s con ritorno «Pronto» in 0,5–1,8 s, «Ricollega» automatico accodato nel buio (B45.1 `506ec412`, B45.2) | `link-life.js`, `link.js:206-228`, `natpf_phone_watch.js`; prove `b45-collegamento`, `phone-link-net` verdi | Rete vera della fiera; quante cadute al giorno (campi presenti, numeri non riportati) |
| (b) Telefono dopo lo schermo spento | **Mitigato, non verificato su telefono vero** | Web: pausa immediata con `vis:0`, Wake Lock ripreso, velo «tocca per riprendere». App 1.0.5: schermo riacceso (max 2 volte in 20 s), wake lock parziale (`69a79525`, `5bfdd5ac`); B77 sensori dell'app che tornano | Tempo di riaccensione sul telefono vero; iPhone |
| (c) Colpi corti | **Risolto in parte; efficacia sulle persone non misurata** | palla corta solo con gesto ≥ 15°, morbido e verticale; «palla corta che può sbagliare»; gesti morbidi molto in anticipo = preparazione (B71) | Una prova con colpi richiesti (prova guidata) |
| (d) CPU in situazioni specifiche | **Risolto nei banchi** (`audit:legend` in CI, 69 criteri) | `186d8988`, B16, B18.2, B48 | Giudizio delle persone; difetti aperti dichiarati (piatto della racchetta della CPU in corsa) |
| (e) Tracking durante il servizio | **Risolto nel codice; non rimisurato** | lancio + battuta, qualità dal punto più alto, gesti deboli dopo il lancio ignorati | Il messaggio `toss` del telefono genera un lancio con parametri fissi **senza usare il suo istante** (`natpf_phone_racket.js:1277-1282`) [F]; lanci a vuoto non riportati |
| (f) Rovescio letto come dritto | **Migliorato, non chiuso** | segno iPhone; B46; B71; «Assi: Corretti» di base (B77) | Con «Corretti» la parte opposta resta 28,8%; la versione con «Corretti» di base non è mai andata allo stand; caso del segno «reso visibile, non chiuso» |
| (g) Mancini | **Risolto nei test; dati veri scarsi** | B15 (13 prove), B46 | Misure vere di lato e tipo per i mancini |
| Prova del gioco in ordine (questa sessione) | **Nuovo, preesistente** | `natpf-rimbalzo-b82.test.mjs:185` fallisce nella suite completa e passa da solo | Isolare il timer di `natpf_super_shot.js` nei test (backlog MS-T-01) |

---

## 6. Componenti riutilizzabili e componenti del tennis

### 6.1 Riutilizzabili quasi così come sono

| Pezzo | Perché è indipendente dallo sport | Ritocco necessario |
|---|---|---|
| `lan-transport.js`, `tools/lan/*`, `ice-route.js`, Worker TURN | trasporto e segnalazione generici, API compatibile PeerJS | togliere il reindirizzamento a `/tennis/?lan=1` e i nomi NATPF |
| `pairing.js` (QR, gate, chiave di ripresa, `createClock`), `stand-pairing.js`, `remote-pairing.js` | abbinamento, conferma dello staff, HMAC | prefissi `racchetta-*` parametrici; da 2 posti a N |
| `link-life.js`, `phone-keep.js`, `natpf_wake_lock.js`, `phone-stats.js`, `phone-touch-lock.js` | vita del collegamento, schermo acceso, buchi, saturazione, blocco tocchi | nessuno |
| `sensor-packet.js`, `input-time.js`, `sensori-nativi.js` + `SensoriNativi.java`/`CampioniNativi.java` | campioni con istante vero, orologio, app nativa | ritmo dell'app parametrico (oggi 60 Hz fissi) |
| `natpf_phone_watch.js`, `natpf_ready.js` | politica di pausa e schede «pronto» | «punto rigiocato» → richiamo dello sport |
| `natpf_screen.js`, `natpf_qualita.js`, `site/js/tennis/lingua.js`, `natpf_music.js`, `natpf_voice.js`, `natpf_sfx.js`, `swing_vfx.js`, `natpf_ball_machine.js` | moduli «foglia» (0–1 dipendenze) | contenuti per sport |
| `natpf_lag_measure.js` | prova del ritardo dello schermo | nessuno |
| Electron, aggiornamenti R2, workflow, app Android | contenitori | `RacketLink.PAGE = "/tennis/racchetta.html"` cablato |
| `site/js/match/physics.js`, `rules.js` | fisica a eventi con Magnus, regole con falli e let, seme iniettato | base per gli sport di racchetta (da estendere) |

### 6.2 Specifici del tennis (restano nel modulo tennis)

Tassonomia e soglie dei sei colpi (`natpf_stroke_intent.js:17-85`, `natpf_gestures.js:23-53`); schiacciata legata alla
palla alta; servizio con lancio e colmo; piano d'intercetto con rimbalzo e altezza comoda (`natpf_impact.js:32-240`);
esito con profondità per tipo, altezza sul nastro, attacco a rete, colpo super (`natpf_stroke_outcome.js`); direzione
«anticipo = incrociato»; preparazione e rientro sul telefono; schema del messaggio `sw`; CPU; regole e tabellone a
15-30-40; arena e campi.

### 6.3 Primitive già presenti nel tennis (base della tassonomia comune)

Picco della velocità angolare con istante dalla parabola; verso della rotazione attorno alla verticale; forma nel
riferimento della gravità (piano, salita, inclinazione); rotazione sul manico (**misurata ma non usata** nel tennis:
utile per faccia del golf e hook del bowling); direzione assoluta del piatto con centro personale; ampiezza e durata;
preparazione; forza assoluta e relativa al colpo tipico; riferimenti personali adattivi (mediane mobili); prototipi
personali; apprendimento del segno da stimoli noti; orologio, colpo stantio, deduplica; arbitraggio di gesti in una
finestra; ritmo personale; esito deterministico con seme. Vedi `SPORTS_COMPARISON.md` §3.

---

## 7. Debito tecnico rilevante per il multisport

| # | Debito | Impatto |
|---|---|---|
| D1 | `game_engine.js` monolitico con identificatori minificati, ~100 metodi, 78 proprietà `natpf*`, 152 commit | non si riusa a pezzi |
| D2 | Integratore e costanti fisiche copiati 6–7 volte | una fisica per sport richiederebbe di toccarli tutti |
| D3 | Passo legato alla frequenza dello schermo, accumulatore inutilizzato | gli sport di precisione vogliono passo fisso |
| D4 | `Math.random` globale | niente riproducibilità nel browser |
| D5 | Metodi del motore sostituiti a runtime (`_awardPoint` ×3 a catena) | comportamento che dipende dall'ordine |
| D6 | Ciclo di import tra 6 moduli di gameplay | il gameplay non è separabile |
| D7 | Stato della sessione in sei posti; protocollo senza schema né negoziazione | estendere a più giochi è rischioso |
| D8 | Soglie dei gesti tarate sull'ordine degli assi sbagliato; ~150 costanti euristiche sul telefono | ritaratura necessaria e senza dati etichettati |
| D9 | Edizione «evento» importata da 48 moduli, `window.natpfDesktop` come interruttore; test «in fiera» di base | manca l'asse «sport»; il prodotto online è il meno coperto |
| D10 | Due motori di tennis; README che descrive male `site/js/match` | confusione sulla base da usare |
| D11 | Documenti lunghissimi e in parte non allineati al codice (esempi in A2, Appendice A) | onboarding lento |

---

## 8. Rischi di regressione e file da non toccare nella prima fase

Regola: **nessun file del tennis cambia** finché non esiste una prova di caratterizzazione che ne fissi il comportamento
(`MULTISPORT_ARCHITECTURE.md` §8). Elenco congelato fino alla fase 6 (fasi 0–5):

| File | Perché |
|---|---|
| `natpf-tennis/src/game_engine.js`, `motion_controls.js`, `racket_kinematics.js`, `hud_ui.js`, `index.html`, CSS | monolite e flussi della fiera coperti da impronte e prove nel browser |
| `natpf-tennis/src/natpf/natpf_skill.js`, `natpf_legend.js`, `natpf_impact.js`, `natpf_stroke_outcome.js`, `natpf_stroke_intent.js`, `natpf_gestures.js`, `natpf_movement.js`, `natpf_net_play.js`, `natpf_rimbalzo.js`, `natpf_hot_rally.js`, `natpf_evento.js`, `natpf_direction.js` | gameplay tarato, ciclo di import, impronte |
| `natpf_phone_racket.js`, `natpf_ui.js`, `natpf_lobby.js`, `natpf_super_shot.js`, `natpf_edition.js`, `edizioni/*.js`, `natpf_fair_format.js` | flussi, edizioni, fan-in 48 |
| `site/js/tennis/swing-detect.js`, `calibration.js`, `racchetta.js`, `swing-message.js`, `link.js`, `input-time.js`, `motion-sign.js`, `sensor-packet.js` | protocollo condiviso con pagine e app già installate; regola di `CLAUDE.md`: ogni cambiamento ai gesti richiede test |
| `natpf-tennis/src/natpf/registro/registro_formato.js` + `cloudflare/registro-worker.js` | formato versionato, Worker da ricaricare a mano |
| `natpf-tennis/test/register.mjs`, `alias-hooks.mjs`, `scripts/audit/headless-engine.mjs` | infrastruttura di 77+ file di test e del gate della CPU |
| `site/js/tennis/arena.js`, `site/js/match/*` | condivisi tra il gioco, il vecchio sito e le prove; si **leggono** come base, non si modificano |

Rischi principali: conflitti con il lavoro della fiera (152 commit sul motore, versioni fino a 12 al giorno); impronte
che bloccano qualsiasi cambio di numeri; un solo agente alla volta su `natpf-simulator`.

---

## 9. Opportunità di estrazione (ordine consigliato)

1. **Già fatto in questa sessione** (`site/js/platform/`, nuovi file, nessuna modifica al tennis): contratti versionati,
   riferimenti e assi con verifica matematica, parametri a strati, primitive (picco, pausa, inversione), macchina a stati
   della sessione, replay con etichette. Caratterizzati sui campioni veri del 28/10: il picco generico ritrova i 6 colpi
   del rilevatore del tennis con lo stesso istante e lo stesso picco; la verifica degli assi conferma l'ordine x,y,z di
   Chrome su tutte le 5 finestre.
2. **Per riferimento in sola lettura** (alias, nessuno spostamento): trasporto, pairing, vita del collegamento, schermo
   acceso, orologio, moduli foglia di presentazione.
3. **Con spostamento e riesportazione** (fase 6, sotto le impronte del tennis): un modulo per volta quando due app lo usano.
4. **Non estrarre**: motore, CPU, esito del tennis; si riprendono come modello di progetto.

---

## 10. Risposte alle domande del progetto (controller e sensori)

| # | Domanda | Risposta |
|---|---|---|
| 1 | Dati del telefono disponibili | accelerazione con e senza gravità, velocità angolare (`devicemotion`); app Android: gli stessi da `SensorManager` con istante vero. Nessun orientamento assoluto, nessun magnetometro |
| 2 | Frequenza | sensori 60 Hz (tetto di tutti i browser); messaggi: `st`/`ping` 1 Hz, `fo` ~60/s in LAN e ~30/s via internet, binario ~30 Hz effettivi (dichiarato 40), colpo in 4 copie |
| 3 | Latenza reale e misura | picco → PC p50 38 ms, p90 47 ms in LAN (riconoscimento 31 + consegna 6), misurata con `pk`, `sd`, arrivo e orologio a RTT minimo; ritardo dello schermo mai misurato |
| 4 | Assi corretti per tutte le orientazioni | indipendenti dalla rotazione dello schermo; ordine giusto su Android solo con «Corretti» (di base dal B77) e soglie non ritarate; iPhone non verificato |
| 5 | Mano destra e sinistra | deterministica in un punto (`strokeSide`); sul telefono cambia solo l'ordine dei gesti di calibrazione |
| 6 | Filtri e ritardo | media mobile α 0,55 (~13,6 ms, tolto dall'istante con la parabola); Mahony `kp` 2,2 solo da fermi |
| 7 | Gesture affidabili e problematiche | affidabili: istante del picco, forza relativa, verso con «Corretti» (verso incerto 12,5%); problematiche: lato in fiera (28,8% contro la palla), gesti verticali, direzione dalla cima (±58°), preparazione contro colpo |
| 8 | Riuso delle lezioni | §4 e `MOTION_CONTROLLER_SPEC.md`; tradotte in regole della piattaforma |
| 9 | Limiti dei browser mobili | 60 Hz; niente sensori a pagina nascosta; iPhone senza vibrazione, blocco dell'orientamento e schermo intero; permesso del movimento su iOS dentro un tocco |
| 10 | Dispositivi di riferimento | Android con Chrome e l'app NATPF (tutti i dati grezzi veri); Samsung Galaxy S24 Ultra citato solo come telefono di prova dell'utente e modello dell'animazione [D]; iPhone da aggiungere con registrazioni grezze |
