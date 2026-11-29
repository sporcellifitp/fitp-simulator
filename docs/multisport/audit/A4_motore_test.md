# A4 · Audit del motore di gioco e dei test (NATPF Simulator / `natpf-tennis`) in vista della piattaforma multisport

Audit in sola lettura · repository `/home/user/fitp-simulator`, ramo `claude/vibrant-cerf-nvguw5` = `origin/natpf-simulator` @ `7714fbff` · 29/11/2026.

## 0. Metodo, legenda e limiti

- **FATTO**: verificato leggendo il codice o con comandi in sola lettura (`grep`, `wc`, `git log`, `node -e` che legge i file senza scriverli). Ogni FATTO cita `file:riga`.
- **DICHIARATO**: scritto in commenti, README o documenti di `docs/`; non verificato eseguendo.
- **IPOTESI**: deduzione o stima mia, da verificare.
- Percorsi relativi a `natpf-tennis/` se non indicato diversamente (`site/…`, `tools/…`, `docs/…` sono relativi alla radice).
- **Limiti**: non ho eseguito test, build o gioco (lo fa l'orchestratore). I conteggi dei test sono **statici**: chiamate `test(`/`it(` con titolo letterale. Un `test()` dentro un ciclo conta una volta, quindi il numero a runtime può essere diverso. La pipeline dei sensori del telefono e il trasporto (P2P/LAN) sono fuori ambito: li cito solo come dipendenze.

---

## 1. Sintesi

1. **Esistono due motori di tennis** (FATTO). (a) `src/game_engine.js` con `src/natpf/*`: è il motore del prodotto (fiera Windows e online Cloudflare). Nasce da sorgenti minificati riformattati con Prettier (DICHIARATO, `docs/NATPF_TENNIS_MVP.md:24`), importati nel commit `529ec205` del 17/10/2026 con 2951 righe; oggi ne ha 4634. (b) `site/js/match/*` (1255 righe, senza three.js, con tennis e padel, set, tie-break, let e falli). Lo usa solo il vecchio gioco del sito (`site/js/tennis/main.js:8-10`). Da `natpf-tennis` si importa solo `site/js/match/shot-quality.js` (`src/natpf/natpf_phone_racket.js:27`).
2. **`game_engine.js` è un monolite** (FATTO): una classe `NatpfTennisEngine` (`game_engine.js:281`) con circa 100 metodi (conteggio grep), 78 proprietà `this.natpf*` distinte, identificatori di una lettera ereditati dal codice minificato (`o`, `D`, `Y`, `z`, `U`… `game_engine.js:1-14`) e 152 commit che lo toccano. Tra i moduli importati in modo diretto e indiretto ne carica 204 locali.
3. **Il loop è a passo semi-fisso** (FATTO). Il dt del fotogramma, limitato a 0,08 s (`game_engine.js:908`), viene diviso in `n` passi uguali di al massimo 1/120 s (`natpf_skill.js:377-381`, `game_engine.js:3101`), senza accumulatore: `physicsAccumulator` è dichiarato ma non usato (`game_engine.js:400`). Il risultato dipende quindi dalla frequenza dello schermo.
4. **La fisica della palla è arcade** (FATTO): Eulero semi-implicito, gravità 9,15, attrito dell'aria 0,012·|v|, top spin trattato come gravità in più (0,14·spin), laterale 0,12·spin, nessun Magnus vettoriale, spin costante in volo, rimbalzo 0,77/0,86 modulato dallo spin (`game_engine.js:99`, `:3370-3409`). La stessa integrazione è **copiata in 6 punti** (motore, previsione, banchi della CPU).
5. **Le regole sono semplificate** (FATTO): si vince arrivando per primi a N game (1, 2 o 3). Non ci sono set né tie-break (`natpf_scoreboard.js:9-11`). Il servizio va sempre dentro: niente falli, doppi falli o let (`game_engine.js:2021-2026`). C'è il «formato in fiera» (punto decisivo e servizio a rotazione) in `natpf_fair_format.js`.
6. **La CPU ha 5 livelli più il 1v1** (Bambini, Casual, Evento adattivo, Pro, Leggenda), definiti come dati in `natpf_skill.js:65-191`. I livelli regolano reazione (0,15–0,24 s), velocità (4,4–8,0 m/s), portata ed errori; Leggenda sceglie i colpi per utilità (`natpf_legend.js`). La taratura è fatta con banchi deterministici (`scripts/audit/*`).
7. **L'accoppiamento è forte**: un ciclo di import tra 6 moduli di gameplay; 5 moduli che **sostituiscono metodi del motore a runtime** (`_awardPoint` ×3, `_setupPointServe`, `_startServeToss`, `_spawnBounceRing`, `hud.showTimingPopup`); 16 ascoltatori globali di `keydown`; `natpf_edition.js` importato da 48 moduli; `window.natpfDesktop` usato come interruttore di funzioni (25 riferimenti).
8. **Le edizioni sono un buon meccanismo, ma «di evento» e non «di sport»** (FATTO). I pacchetti di dati `edizioni/generico.js` («Super Shot») e `edizioni/torino-2026.js` (fiera) toccano il gameplay solo in tre punti (`cpuImpatto`, `lancioVy`, scelta del rimbalzo) più le regolazioni dello staff lette solo con lo stand acceso (`memoriaStand`). Ci sono però 3 controlli scritti a mano sull'id dell'edizione.
9. **Test** (FATTO, conteggio statico): 246 file `*.test.mjs` con circa 2191 test in `natpf-tennis/test`, 42 file con circa 346 test in `tools/test` (motore del sito), 105 script e2e in `tools/e2e` (89 `natpf-*`, Chromium con `playwright-core`) e 71 script di audit. Molti test sono **di caratterizzazione** (impronte «bit per bit» di partite simulate con seme fisso).
10. **Raccomandazione** (motivata al §9): **non** ospitare gli altri sport dentro `natpf-tennis` nella prima fase. Conviene un'app separata nello stesso repository, che riusa per alias i moduli «foglia» (schermo/ledwall, qualità, audio, traduttore, VFX, lanciapalle) e usa `site/js/match` come base per gli sport di racchetta. Lo strato condiviso si estrae poi per gradi, con uno shim di riesportazione nel tennis protetto dalle impronte. Il repository usa già questo schema con `@natpf` → `../site/js` (`vite.config.ts:25-44`, `test/alias-hooks.mjs`).

---

## 2. Mappa dell'architettura

### 2.1 Avvio e ciclo di un fotogramma (FATTO)

```
index.html:1333-1338  script inline: applicaDocumento() (edizione) + renderAllHudPlayerAvatars()
index.html:1340       <script type="module" src="./src/game_engine.js">
game_engine.js:4626   DOMContentLoaded → installNatpfP2p() → new NatpfTennisEngine() (:282)
                      → P.natpfUi = new NatpfUi(P) → window.__natpfTennis = P → loadAssetsAndStart() (:861)
game_engine.js:904-912 requestAnimationFrame: dt = min(Δts, 0.08) → _natpfFrame(dt) (:4572)
  _natpfFrame: menu → _natpfBackdropFrame (:4529, disegno solo quando serve)
               pausa → _natpfPauseFrame (:4589, PAUSE_DRAW :82)
               gioco → update(dt) (:3093) → render() (:4617)
  update: hit-stop VFX + rallentatore → physicsSteps(dt·scala, 1/120) × _stepPhysics(h) (:3101)
          → moviola.record → spin disegnato → frame del P2 → snapshot 1v1 → animazioni attori
          → _updateNatpf → pubblico → VFX → effetti → camera → HUD proiettato (:3176)
```

Build: `vite.config.ts:27-45`. Plugin: edizione, React, relay della partita, asset offline, sito (pagina del telefono); alias `@natpf` → `../site/js` e `dedupe: ['three']`. `package.json` dichiara `react` e `react-dom`, ma in `src/` non ci sono import di React (FATTO, grep vuoto) e `#root` è un div nascosto non usato (`index.html:41`). `tsconfig.json` ha `checkJs: false` e CLAUDE.md dice che `npm run lint` «non è affidabile come gate» (DICHIARATO).

### 2.2 Componenti

| Componente | File:riga | Responsabilità | Dipendenze | Rischi |
|---|---|---|---|---|
| **Entry point** | `index.html:1333-1340`; `game_engine.js:4626-4634` | Avvio, edizione nel DOM, creazione di motore e UI, prova grafica `?prova=grafica` (`:4631`) | `natpf_edition`, `player_avatars`, `natpf_p2p`, `natpf_ui` | Avvio incondizionato: importare `game_engine.js` avvia il gioco se c'è `window`. Variabile globale `window.__natpfTennis`. Dipendenza React morta |
| **Renderer e scena** | `game_engine.js:313-332` (WebGLRenderer, ombre PCF, ACES, nebbia, camera 45°), `_setupLightingAndSky :457`, `_setupEffectsPools :532`, `render :4617` | Scena three.js 0.160, luci, cielo, pool di effetti | `three`, `natpf_screen.viewport`, `natpf_camera.renderPixelRatio`, `natpf_split` | Tutto nella classe del motore; lo split screen prende il controllo del disegno (`:4620`) |
| **Campo e arena** | `natpf_arena.js` (installata a `game_engine.js:397`), `site/js/tennis/arena.js` (`natpf_arena.js:8`), `natpf_campo_aperto.js`, `natpf_campi*.js`, `natpf_superfici.js`, `natpf_arena_generica.js`, `natpf_qualita.js`; costanti `S` a `game_engine.js:90-98` | Palazzetto (fiera) o campo aperto con erba, terra e cemento (generico); rivestimento senza marchi; livelli grafici | `three`, `natpf_edition`, `natpf_camera` (chiusura: 15 moduli) | Geometria del tennis scritta a mano. `arena.js` è condiviso con il vecchio gioco del sito. Le superfici sono solo grafiche (test `natpf-rimbalzo-b82.test.mjs:231`) |
| **Giocatori (attori)** | `_createActorState :405-428` (sempre 4 attori), `_preparePlayerActor :971`, `natpf_character.js`, `player_body_animation.js`, `player_facial_fx.js`, `player_materials.js`, `racket_kinematics.js` (molle, `:362-372`), `natpf_movement.js` (B32) | Stato, corsa, animazione, racchetta, espressioni | `three`, moduli `natpf_movenze*`, `natpf_contatto_visivo` (edizione) | Ci sono sempre 4 attori (il motore base nasce in doppio, DICHIARATO `docs/NATPF_TENNIS_MVP.md:37`). Il codice P1/P2 è duplicato (§5) |
| **Avversario CPU** | `natpf_skill.js` (`LEVELS :65-191`, `cpuServeEvent :241`, `planCpuRun :714`, `tickCpuRun :747`, `cpuStep :844`, `cpuErrorChance :885`, `cpuShotChoice :1149`), `natpf_legend.js`, `natpf_net_play.js`, `natpf_hot_rally.js`, `natpf_evento.js`, `natpf_doubles.js`; nel motore `_executeOpponentReturn :2832`, `:3429`, `:3483-3518`, `_natpfCpuImpatto :3609`, `:3666-3667`, servizio `:3305` | Reazione, corsa, portata, scelta del colpo, errori, servizio | Il ciclo di import (§5.3); `natpf_edition.cpuImpatto` | La taratura è legata alle misure del campo da tennis (`COURT` in `natpf_skill.js:21`, `PLAN` in `natpf_impact.js:32-70`) |
| **Palla e fisica** | Stato `ball` a `game_engine.js:362`, costanti `L :99`, `_stepPhysics :3179` (volo `:3370-3378`, rete `:3383-3392`, rimbalzo `:3393-3409`, righe `:3410-3427`), `_launchBallToTarget :3034`, `NS.fixAir` (`natpf_skill.js:1041-1057`), `natpf_rimbalzo.js`, `natpf_impact.predictBall :81`, `natpf_ball_spin.js` (solo disegno) | Volo, rimbalzo, rete, previsione per il movimento automatico | `natpf_skill`, `natpf_rimbalzo`, `natpf_edition` | Integrazione copiata 6 volte (§3.4); passi che dipendono dalla frequenza dello schermo; nessuna interpolazione del rimbalzo |
| **Collisioni** | Nessun sistema generico. Controlli puntuali: piano della rete (`:3383`), terreno (`:3393`), righe (`:3416-3417`), secondo rimbalzo (`:3423`), racchetta-palla come finestre di distanza e tempo (`:3465-3470` P2, `:3552-3560` P1, `natpf_impact.resolvePending`) | Esito del punto | Costanti `S`, `natpf_impact` | La palla non urta i corpi. La rete non ha limiti in x (`|x| < pali` non è controllato). `NET_HEIGHT_POST`, `NET_POST_X` e `SERVICE_LINE_Z` sono dichiarati e mai usati (`:92-97`) |
| **Logica del colpo** | `_handleUserSwingInput :1585`, `_attemptPlayerRallyStrike :2163`, `_natpfRacketShot :2464`, `_p2SwingInput :1816`, `_attemptP2RallyStrike :2585`, `_executeServeHit :1966`; `natpf_stroke_outcome.js` (`SUPER :477`, `superShot :497`), `natpf_stroke_intent.js`, `natpf_impact.js`, `natpf_direction.js` | Dal gesto (telefono, webcam o mouse) all'esito: tempo, direzione, potenza, tipo di colpo, colpo super | Pipeline del telefono (fuori ambito), `natpf_skill` | Fisica, animazione, HUD, audio e vibrazione stanno negli stessi metodi. P1 e P2 sono due copie (circa 300 + 246 righe) |
| **Input tastiera e mouse** | `motion_controls.js:1575-1699` (Q/A/← e E/D/→ per il lato, Spazio/Invio, pointer down/move/up), `game_engine.js:685-697` (C camera, V visuale, R moviola, K/ShiftRight/Numpad0 colpo del P2) | Input di prova; mouse e tastiera nascosti dietro l'easter egg | — | 16 `keydown` globali in tutto il gioco |
| **Input di debug** | `?state=`/`?play` (`index.html:17-27`, `_bootInitialStateFromURL :1026`), Maiusc+D (`natpf_diag.js:2`), Ctrl+Maiusc+K (`natpf_kiosk.js:126`), easter egg «natpf» (`natpf_lobby.js:110`), `?edizione=` (`natpf_edition.js:9`), `?prova=grafica` (`game_engine.js:4631`) | Stati dimostrativi, diagnostica, pannello dello staff | — | Ogni modulo legge l'indirizzo per conto suo (oltre 30 parametri, conteggio grep) |
| **HUD** | `hud_ui.js` (`HudUI :19`, 722 righe, 86 `document.*`, importa 9 moduli natpf `:1-13`), `natpf_ui.js` (orchestratore, 1054 righe, circa 60 import `:1-65`), `natpf_scoreboard.js`, `natpf_point_call.js`, `natpf_shot_feedback.js`, `natpf_power_hud.js`, `natpf_timing_cue.js`; `index.html` (1342 righe, 328 `id`, 30 `data-staff`), 8408 righe di CSS | Menu, tabellone, banner, esiti, fine partita | DOM, `natpf_lang`, `natpf_i18n`, `natpf_match_stats` | Molto legato al DOM. La regola della durata vive nell'HUD: `gamesToWin = ceil(scelta/2)` (`hud_ui.js:136-137`) |
| **Audio** | `audio_engine.js` (`AudioEngine :28`, Web Audio sintetizzato; importa `natpf_music`, `natpf_voice`, `natpf_sfx` `:6-8`), `natpf_music.js` (sequencer, 1089 righe, nessuna dipendenza), `natpf_voice.js`, `natpf_sfx.js`, `natpf_audio_settings.js` | Musica generata, effetti, voce in inglese (clip) | — | 92 chiamate `this.audioEngine` nel motore, con metodi dal significato tennistico (`playNetCord`, `announceScore`) |
| **Camera** | `_computeTargetCameraPose :4388` (RALLY/SERVE/REPLAY/INTRO_PAN/SHOWCASE e prima persona), `_updateCameraRig :4441` (lerp esponenziale 6,5, scossa con `Math.random` `:4459-4460`), `natpf_camera.js`, `natpf_camera_depth.js`, `natpf_split.js`, camera della moviola `natpf_replay.js` | Inquadrature, campo visivo per forma dello schermo, prima persona, split screen | `three`, `site/js/tennis/viewpoint.js`, `arena.STAND_FRONT` | Inquadrature con numeri del tennis (z 22,8, y 7,8) |
| **Loop principale** | `:904-912`, `_natpfFrame :4572`, `update :3093`, `PAUSE_DRAW :82`, `physicsSteps` (`natpf_skill.js:377`) | Tempo, pausa, sfondo del menu, rallentatore, hit-stop | — | Semi-fisso senza accumulatore (§3.1) |
| **Stato della partita** | Fasi TITLE, SHOWCASE, SERVE_STANCE, SERVE_TOSS, RALLY, POINT_OVER, REPLAY, MATCH_OVER (`natpf_versus.js:20`); `score :344`, `matchConfig :339`, `startNewMatch :1235`, `_setupPointServe :1333`, `_awardPoint :3687`, `_formatCurrentScore :4125` | Macchina a stati, punteggio, servizio | `natpf_fair_format`, `natpf_point_call`, `natpf_duo_rules` | Lo stato sta nei campi del motore (più 78 `natpf*`). Nel 1v1 il P2 non assegna punti (`:3692-3696`) |
| **Moviola** | `natpf_replay.js` (147 righe), fase REPLAY | Registra l'ultimo punto e lo rigioca | Motore (14 riferimenti a `engine.ball`, `engine.player`…) | — |
| **1v1 in rete** | Snapshot dell'host ogni 0,045 s (`natpf_versus.js:18`), `_broadcastMultiplayerSnapshot :3867`, `_handleRoomStateUpdate :3942` | Host autorevole, il guest invia i colpi | `natpf_p2p` (fuori ambito) | Non serve il determinismo (host autorevole) |
| **Edizione** | `natpf_edition.js`, `edizioni/*.js`, `scripts/edizione-plugin.mjs:20` (`__NATPF_EDIZIONE__`) | Prodotto generico o pacchetto evento | Importato da 48 moduli | §6 |

### 2.3 Dimensioni (FATTO)

| Misura | Valore | Fonte |
|---|---|---|
| File JS in `src/` | 188, per 57.084 righe | `find`/`wc` |
| Moduli `src/natpf/*.js` (primo livello) | 159, per 41.332 righe | `wc` |
| File «motore base» in `src/*.js` | 11, per 11.885 righe | `wc` |
| Archi di import relativi statici in `src/` | 501 | script `node -e` in sola lettura |
| Chiusura transitiva di `game_engine.js` | 204 moduli locali | idem |
| Chiusura transitiva di `natpf_ui.js` | 167 | idem |
| Chiusura transitiva di `hud_ui.js` | 33 | idem |
| `game_engine.js`: righe, righe di commento, righe oltre 200 caratteri | 4634, 575, 37 | `wc`, `grep` |
| `game_engine.js`: commit che lo toccano | 152 (`index.html` 148, `natpf_ui.js` 129, `natpf_lobby.js` 91, `natpf_phone_racket.js` 90) | `git log` |

---

## 3. Modello fisico della palla

### 3.1 Motore del prodotto (`game_engine.js` e `natpf/*`)

| Aspetto | Valore e comportamento | Fonte | Tipo |
|---|---|---|---|
| Unità e assi | Metri, secondi, m/s. y in alto, z lungo il campo, rete a z = 0, P1 a z > 0 (`BASELINE_Z` 11,89), CPU/P2 a z < 0 | `game_engine.js:90-98`, `:375-377` | FATTO |
| Gravità | 9,15 m/s² (non 9,81). Nel volo: `9,15 + 0,14·spin.x` | `:99`, `:3375` | FATTO |
| Attrito dell'aria | `v *= max(0, 1 − 0,012·|v|·h)` sulle tre componenti: approssima un attrito quadratico | `:3372-3374` | FATTO |
| Magnus e spin | Nessun Magnus vettoriale. Il top spin (`spin.x > 0`) è gravità in più, il tagliato (`< 0`) gravità in meno; il laterale `vx += 0,12·spin.y·h`. Spin costante in volo (assegnato al lancio, `:3045`, mai attenuato). Commento: «niente effetto Magnus vero (escluso dall'utente)» | `:3375-3376`; `natpf_rimbalzo.js:6-7` | FATTO / DICHIARATO |
| Integrazione | Eulero semi-implicito: attrito, poi gravità e spin sulla velocità, poi `pos += v·h` | `:3370-3378` | FATTO |
| Passo | `n = ceil(dt/(1/120))` passi uguali `h = dt/n` (≤ 1/120); dt del fotogramma ≤ 0,08 s; niente resto accumulato | `natpf_skill.js:377-381`, `game_engine.js:908`, `:3101` | FATTO |
| Rimbalzo «di sempre» | Quando `y ≤ 0,075` e `vy < 0`: `vy = −vy·0,77·bounceSpin.up`, `vx *= 0,86`, `vz *= 0,86·bounceSpin.along`. `bounceSpin`: `up = clamp(1+(s−14)·0,012, 0,8 sul tagliato o 0,88, 1,12)`, `along = clamp(1+(s−14)·0,006, 0,95, 1,06)` | `:3393-3401`; `natpf_skill.js:1118-1119` | FATTO |
| Rimbalzo realistico (opzione, solo generico, spento di base) | `up = 0,77·clamp(1+(s−12)·0,015, 0,78, 1,15)`, `along = 0,74·clamp(1+(s−12)·0,018, 0,86, 1,16)` su x e z | `natpf_rimbalzo.js:38-42`, `:51-67`; `docs/b82/rimbalzo.md` | FATTO |
| Primo rimbalzo del servizio (generico) | `vy *= natpfRimbalzoServizio` (compensa il lancio più basso) | `:3402-3405`; `natpf_skill.js:1127` | FATTO |
| Rete | Se z cambia segno nel passo e `y < 0,914 + 0,04`: `vz *= −0,25`, `vx *= 0,45`, `vy = 1,2`, punto all'altro («Net»). Altezza costante, nessun controllo su x, niente nastro e niente let | `:3383-3391` | FATTO |
| Righe | Primo rimbalzo fuori se `|x| > 4,115 + 0,22` o `|z| > 11,89 + 0,28` (margine arcade); rimbalzo nella propria metà = Out; secondo rimbalzo = punto a chi ha colpito | `:3410-3426` | FATTO |
| Lancio | Soluzione analitica senza aria su un tempo di volo `h ≥ 0,45` s; correzione per passare la rete (+0,34 m), poi `fixAir` scala `vz` per compensare l'aria (simulazione a 1/120, al massimo 6 iterazioni, fattore 1–1,8) | `:3034-3061`; `natpf_skill.js:1041-1057`; chiamate `:2368`, `:2759`, `:2933`, `:2983`; servizio `fixAirServe` `:2047`, `:2060` | FATTO |
| Limiti (clamp) | Velocità del gesto 0,8–1,68 (`:2177`, `:2602`), del servizio 0,78–1,68 (`:1988`), dt 0,08. Nessun limite sulla velocità della palla né sullo spin | idem | FATTO |
| Determinismo e seme | Nel browser no: `Math.random` 42 volte nel motore (anche scossa della camera e stelline) e in 25 moduli natpf. L'unico aggancio è `natpfRng` per il sorteggio di chi batte (`:1252-1260`). Nei banchi e nei test `Math.random` viene sostituito con `mulberry32` e il passo è fisso a 1/120 (`scripts/audit/headless-engine.mjs:15-19`, `rally-balance.mjs:106-107`) | idem | FATTO |
| Precisione del rimbalzo | Il contatto si rileva a fine passo, senza interpolare il punto di attraversamento. Errore di posizione fino a `|v_orizz|·h` (es. 20 m/s · 1/120 s ≈ 0,17 m), in parte coperto dal margine di 0,22/0,28 m | Derivato da `:3393`, `:3416` | IPOTESI (stima) |

Conseguenza della scelta del passo (FATTO, `natpf-physics-steps.test.mjs:13-56`): a 60 Hz si fanno 2 passi da 1/120, a 144 Hz 1 passo da circa 1/144. La previsione `predictBall` usa invece sempre 1/120 (`natpf_impact.js:81-102`). Quindi nel browser motore e previsione divergono di poco quando lo schermo non va a multipli di 120 Hz (IPOTESI sull'entità).

### 3.2 Motore del sito (`site/js/match/physics.js`, `rules.js`, `core.js`)

| Aspetto | Valore | Fonte |
|---|---|---|
| Configurazione per sport | `COURTS.tennis` e `COURTS.padel` (mezze misure, rete, `bounce`, `friction`, pareti del padel, fuori campo) | `site/js/match/physics.js:15-24` |
| Gravità | 9,81 | `physics.js:4` |
| Magnus | Vettoriale: `a = 0,0006·(ω × v)`, decadimento dello spin 0,12/s, spin dal tipo di colpo (`spinForShot`) | `physics.js:6-13`, `:34-46` |
| Aria | Lineare sull'orizzontale: `v *= 1 − 0,06·h` | `physics.js:47-48` |
| Passi | Sottopassi da 4 ms dentro `stepBall(dt)` | `physics.js:55` |
| Rete | Interpolata al piano, altezza variabile fino ai pali (`netHeightAt`), **nastro** (palla che passa rallentata) ed eventi | `physics.js:27`, `:59-73` |
| Rimbalzo | Interpolato all'attraversamento; impulso tangenziale con raggio della palla (lo spin diventa velocità); rotolamento e arresto | `physics.js:87-119` |
| Eventi | `bounce`, `net`, `wall`, `exit`, `stop` restituiti a chi chiama | `physics.js:53-121` |
| Mira | Solutori coerenti con l'integratore (`aimShot`, `spinAimShot` con risposte unitarie) | `physics.js:140-197` |
| Seme | `rng` passato al costruttore (`core.js:18-21`), `mulberry32` esportato (`core.js:11`) | FATTO |

### 3.3 Chi usa quale motore

| Motore | Usato da | Fonte |
|---|---|---|
| `game_engine.js` e `natpf/*` | Gioco `natpf-tennis` (build Vite → `dist`, installer Windows `natpf-desktop`, zip Cloudflare), test `natpf-tennis/test`, banchi `scripts/audit` | `natpf-desktop/scripts/prepara.mjs:8`; `.github/workflows/natpf-tennis.yml` |
| `site/js/match/*` | Vecchio gioco del sito `site/tennis/index.html:261` → `site/js/tennis/main.js:8-10` (`ArcadeMatch`, `pointLabels`, `mulberry32`); `tools/test` (match, rules-regression, spin, tennis, timing, shot-quality, auto-run, intuitive-contact, gesture-intent, gesture-v2); e2e storici in CI (`phone-only`, `timing-browser`, `gesture-calibration`, `arcade-visuals`, `intuitive-contact`, `quick-phone-ui`, `natpf-simulator-tests.yml:62-70`) | FATTO |
| Dal motore del sito, nel prodotto | Solo `shot-quality.js` (`gestureAim`) in `natpf_phone_racket.js:27`, più l'arena `site/js/tennis/arena.js` e `viewpoint.js` | FATTO; DICHIARATO anche in `docs/NATPF_TENNIS_MVP.md:61` |
| Contraddizione nei documenti | `README.md` alla radice dice «`site/js/match/`: fisica, regole e punteggio usati dal gioco e dalle prove». Il gioco non li usa (vedi sopra) | DICHIARATO vs FATTO |
| Vita del vecchio gioco | Non entra nella build (`scripts/natpf-site-plugin.mjs:17-18` copia solo le pagine del telefono e del telecomando). `tools/lan/server.mjs` serve `site/` e reindirizza `/` a `/tennis/?lan=1` (`:8`, `:30`) | FATTO. Che sia ancora usato in produzione: IPOTESI (probabilmente no) |

### 3.4 Costanti fisiche e integratori duplicati (FATTO)

| Copia | Dove |
|---|---|
| Costanti del motore `L`, `S` | `game_engine.js:90-99` |
| `PHYS` della previsione («stessa fisica del motore») | `natpf_impact.js:30` |
| `COURT` del gameplay | `natpf_skill.js:21` |
| Valori di default `gravity = 9.15, drag = .012` nelle funzioni | `natpf_skill.js:561`, `:1013`, `:1028`, `:1041`, `:1059`, `:1077`, `:1097`, `:1127` |
| `LANCIO.g = 9.15` | `natpf_edition.js:79` |
| `gravity: 9.15` | `natpf_serve_coach.js:35` |
| `/9.15` | `natpf_contatto_visivo.js:126` |
| **Integratore del volo copiato** | motore `game_engine.js:3372-3377`; `natpf_impact.predictBall :87-90`; `natpf_skill.airScale :1046-1048`; `flyAir :1063`; `serveBounceK :1132`; `natpf_legend.predictLanding :443-444` (con 0,012 e 9,15 scritti a mano) |
| Rimbalzo classico copiato | `game_engine.js:3399-3401` (scritto a mano), `natpf_rimbalzo.applyBounce :58-67`, `natpf_impact.js:94` |

Rischio: una modifica alla fisica va fatta in 6 o 7 punti. Le copie restano allineate solo grazie ai test bit per bit (`natpf-rimbalzo-b82.test.mjs:28-70`), che però coprono la sola previsione.

---

## 4. Regole, punteggio, AI e difficoltà

### 4.1 Punteggio del motore del prodotto (FATTO)

| Regola | Comportamento | Fonte |
|---|---|---|
| Struttura | Si vince arrivando per primi a `gamesToWin` game. Niente set né tie-break | `game_engine.js:3765-3766`; `natpf_scoreboard.js:9-11` |
| Durate | Menu: «1 game», «Al meglio di 3», «Al meglio di 5» → `gamesToWin = ceil(N/2)` = 1, 2, 3 | `index.html:901-903`; `hud_ui.js:136-137` |
| Game | 0-15-30-40, parità e vantaggio (2 punti di scarto) | `natpf_fair_format.js:81-86`; `game_engine.js:4125-4151` |
| Formato in fiera (opzione dello staff) | Punto decisivo sul 40-40; servizio A, B B, A A… come nel tie-break; «Al meglio di 5» diventa «al meglio di 3» | `natpf_fair_format.js:1-10`, `:88-95`, `:130-136` |
| Battuta «Sempre lo stesso» (B47) | Il servizio resta a chi ha iniziato | `natpf_fair_format.js:131`; `natpf_battuta.js` |
| Servizio | Il bersaglio è sempre nel quadrato (profondità 4,4–5,75 m, `allowNetFault = false`): **niente falli, doppi falli o let** | `game_engine.js:2015`, `:2021-2026` |
| Lancio a vuoto | La palla torna in mano e si ripete (conta `natpfTossMisses`) | `:3318-3336` |
| Ace | «Nice Shot!» con un solo colpo nello scambio | `:3804` |
| Chiamate | Banner, voce e telefono dal lato di chi guarda, con funzioni pure | `natpf_point_call.js`; `game_engine.js:3806-3820` |
| Palle importanti | Game, Break, Match e Deciding point | `game_engine.js:4153-4172` |
| Doppio | Abilitato (`DOUBLES_ENABLED = true`, `match_format.js:4`), ma il controllo dell'out usa sempre `SINGLES_X` (`:3416`) | FATTO; che nel doppio le palle nei corridoi diano «Out»: **IPOTESI di difetto da verificare** |

### 4.2 Regole del motore del sito (FATTO), da confrontare

`site/js/match/rules.js`: set con due game di scarto e tie-break a 7 (`:5-8`, `:29-37`), punto d'oro (`:40`), servizio nel quadrato in diagonale (`:70-74`, `:111-113`), **fallo, doppio fallo e let sul nastro** (`:95-99`, `:114`), doppio colpo (`:75-83`), pareti del padel (`:126-129`). Per pickleball e ping pong è una base di regole più completa di quella del motore del prodotto.

### 4.3 AI della CPU: livelli (FATTO, `natpf_skill.js`)

| Livello (nel menu) | Riga | Velocità CPU (m/s) | Reazione (s) | Portata (m) | Errori | Note |
|---|---|---|---|---|---|---|
| `bambini` («Bambino»/«Lenta») | `:152-168` | come Casual | come Casual | come Casual | `base .012, stretch .2, run .08` | Palla della CPU più lenta (`cpuFlight 1.08`), CPU che non attacca, più margine sul tempo a chi gioca |
| `casual` («Media») | `:66-92` | 4,4 (`cpuAccel` 9, `cpuDecel` 16) | 0,24 | 1,4 | `base .017, stretch .24, run .1, speed .1, angle .5, pressure .4, max .7` | Legge in ritardo la palla larga (`cpuWide`) |
| `evento` («Adulto»/«Su misura») | `:170-191`; `natpf_evento.js:26-33` | Media pesata con k tra Casual e «hard» (5,6) | fino a 0,19 | fino a 1,55 | Miscela | k si aggiusta da solo tra un punto e l'altro, punta al 65% di punti vinti da chi gioca (DICHIARATO `natpf_evento.js:5-9`) |
| `pro` («Esperto») | `:93-120` | 5,3 | 0,2 | 1,5 | `base .005, stretch .045, run .022`, stanchezza 2,5× | Stanchezza dalle corse (`cpuFatigue`) |
| `leggenda` | `:121-131` | 8,0 | 0,15 ± 0,03 | 2,3 | `cpuErr: null`: sbaglia con le regole di chi gioca | Sceglie i colpi per utilità e impara gli schemi (`natpf_legend.js:1-21`) |
| `1v1` | `:132-137` | — | — | — | Solo regole del giocatore | Due persone |

Meccanismi (FATTO): reazione e lettura con errore gaussiano (`planCpuRun :714`, partenza dopo la reazione `tickCpuRun :747`); corsa con accelerazione e frenata (`cpuStep :844`, Leggenda `legendStep`); probabilità d'errore da allungo, corsa, velocità, angolo e pressione (`cpuErrorChance :885`); schemi di scelta del colpo per livello (`cpuShotChoice :1149`, tabelle `:1144-1145`); servizio per livello (`cpuServe` dentro `LEVELS`); «scambio caldo» acceso di base dal 20° colpo (DICHIARATO `docs/b42/scambi-lunghi.md:8-13`; `natpf_hot_rally.js`); distanza d'impatto della CPU dal pacchetto dell'edizione (`cpuImpatto`, `game_engine.js:3483`). Il flusso della difficoltà: menu o URL → `_applyDifficultyTuning` (`game_engine.js:429-456`) → `skillLevel()` (`natpf_skill.js:202`). Le velocità del giocatore sono scritte anche nel motore (`:437-452`) e poi sovrascritte da `skillLevel` (`:454-455`): la stessa regola sta in due posti.

Nel motore del sito l'AI è molto più semplice: 3 livelli (`facile`, `normale`, `esperto`) con `skill`, `speed`, `reaction` (0,38/0,26/0,16) e `humanReach` (`site/js/match/ai.js:4-8`).

---

## 5. Accoppiamento

### 5.1 `game_engine.js` è monolitico? Sì (FATTO)

- Una classe da 4634 righe che fa scena, fisica, regole, AI (in parte), input, camera, HUD proiettato, audio, rete 1v1 e moviola.
- **Duplicati P1/P2**: `_handleUserSwingInput :1585` / `_p2SwingInput :1816`; `_attemptPlayerRallyStrike :2163-2463` / `_attemptP2RallyStrike :2585-2831`; finestre di colpo del P2 `:3446-3476` e del P1 `:3527-3576`.
- **Leggibilità**: identificatori minificati (`e`, `t`, `i`, `a`, `s`, `n`, `h`, `r`, `l`…) dentro metodi lunghi, scritti come catene di espressioni con virgole (es. `:3364-3392`). Ci sono 456 righe con marcatori `NATPF` o `Bnn` che spiegano le modifiche.
- **Stato sparso**: 78 proprietà `this.natpf*` distinte nel motore e 65 `engine.natpf*` distinte nei moduli (grep), più i campi originali.

### 5.2 Globali, singleton e DOM (FATTO)

| Tipo | Dove |
|---|---|
| Variabile globale del motore | `window.__natpfTennis` (`game_engine.js:4629`) |
| Interruttore «programma Windows» | `window.natpfDesktop` / `globalThis.natpfDesktop` (25 + 5 riferimenti; es. `natpf_card_moves.js:142`, `natpf_classifica_fine.js:24`, `natpf_kiosk.js:131`) |
| Stato di modulo mutabile | 41 `let` di primo livello in `natpf/*.js` (es. `natpf_edition.js:41` `attuale`, `:70` `giocoForzato`) |
| Ascoltatori `keydown` globali | `game_engine.js:685`, `motion_controls.js:1695` e 14 registrazioni in 11 moduli natpf (`natpf_lobby.js:250`, `:361`; `natpf_training.js:171`, `:187`; `natpf_kiosk.js:126`; `natpf_diag.js:60`, `:105`; `natpf_intro.js:141`; `natpf_remote.js:77`; `natpf_tastiera.js:244`; `natpf_audio_settings.js:29`; `natpf_classifica_fine.js:61`; `natpf_lag_test.js:42`; `webcam_body_follow.js:279`) |
| DOM | `document.*` in 47 dei 159 moduli natpf; 110 `getElementById` scritti a mano nei sorgenti; `localStorage` in 45 moduli |
| Motore senza browser | Possibile solo con uno stub di `window` e `Object.create(prototype)` (`scripts/audit/headless-engine.mjs:7-8`, `:22-52`) |

### 5.3 Import circolari (FATTO)

C'è una sola componente fortemente connessa, di **6 moduli**: `natpf_skill` → `natpf_net_play` → `natpf_impact` → {`natpf_skill`, `natpf_movement`, `natpf_rimbalzo`, `natpf_stroke_outcome`} → `natpf_skill` (`natpf_skill.js:13-16`, `natpf_net_play.js:14-15`, `natpf_impact.js:18-24`, `natpf_rimbalzo.js:24`, `natpf_stroke_outcome.js:16-17`, `natpf_movement.js:27`). Funziona perché i valori si usano solo a runtime, ma non si può estrarre un pezzo senza portarsi dietro gli altri.

### 5.4 Metodi del motore sostituiti a runtime (FATTO)

| Modulo | Metodo sostituito |
|---|---|
| `natpf_events.js:166`, `natpf_training.js:204`, `natpf_trial.js:88` | `engine._awardPoint` (tre involucri a catena: l'ordine di installazione conta) |
| `natpf_hand.js:62`, `:64` | `engine._setupPointServe`, `engine._startServeToss` |
| `natpf_shot_feedback.js:224`, `:228` | `engine._spawnBounceRing`, `engine.hud.showTimingPopup` |
| `game_engine.js:702-725` | `facialFX.spawnSweatDrops`/`triggerEmoteBurst`, `motionController.triggerHapticFeedback` |

Metodi privati del motore chiamati da fuori (FATTO, grep): `natpf_training.js` (`_applyDifficultyTuning`, `_awardPoint`, `_launchBallToTarget`, `_natpfPlanPlayer`, `_predictBallIntercept`, `_setupMidRallyShowcase`, `_setupPointServe`, `_syncScoreboardHUD`), `natpf_trial.js` (simili), `natpf_events.js`, `natpf_ui.js`, `natpf_split_ui.js`. L'API pubblica del motore di fatto è tutta la classe.

### 5.5 Dove stanno configurazione e taratura

| Dove | Cosa | Giudizio |
|---|---|---|
| `natpf_skill.js:65-191` (`LEVELS`), `natpf_impact.js:32-70` (`PLAN`), `natpf_stroke_outcome.js` (`IMPACT`, `ASSIST`, `SUPER :477`), `natpf_rimbalzo.js:38` (`REAL_BOUNCE`), `natpf_movement.js`, `natpf_evento.js:26` (`EVENTO`), `natpf_camera_depth.js` (`DEEP_CAM`), `PAUSE_DRAW` | Oggetti congelati e commentati con le misure | Buono: la taratura del gameplay è **concentrata in tabelle** |
| `game_engine.js` | Numeri sparsi nei metodi: portate 4,65/3,95 m (`:3465`, `:3552`), limite 15,6 m (`:3473`, `:3574`), finestre di tempo (`:3452`, `:3531`), CPU 0,85/1,3 (`:3479`), servizio 4,4 + rnd·1,35 (`:2015`), camera 22,8/7,8 (`:4413`, `:4426`), velocità degli attori (`:406`, `:437-452`) | Debito: numeri del tennis non configurabili |
| `edizioni/*.js` | Prodotto ed evento | Buono (dati puri) |
| Regolazioni dello staff | `localStorage` letto attraverso `memoriaStand` (11 moduli) | Coerente, ma sparso |

---

## 6. Edizioni e interruttori che toccano il gameplay

### 6.1 Meccanismo (FATTO)

`natpf_edition.js` sceglie l'edizione in quest'ordine: `?edizione=` nell'indirizzo, poi la costante di build `__NATPF_EDIZIONE__` (`scripts/edizione-plugin.mjs:20`), poi `NATPF_EDIZIONE` nei test, altrimenti `generico` (`natpf_edition.js:8-13`, `:36-44`). I pacchetti sono **solo dati** (`edizioni/generico.js`, `edizioni/torino-2026.js`). La build scrive `dist/edizione.json` (`edizione-plugin.mjs:22`), che l'installer controlla. «Super Shot» è il **nome del prodotto generico** (`generico.js:7`) e il suo menu (`natpf_super_shot.js`, acceso solo con `ed.id === 'generico'`, `:30-37`). Il «colpo super», invece, è una meccanica comune a tutte e due le edizioni (`natpf_stroke_outcome.superShot :497`): nel generico cambiano solo il nome a schermo («Aura shot») e l'aura (`colpi.auraShot`, `generico.js:43`).

### 6.2 Cosa cambia nel gameplay

| Interruttore | Generico | Fiera (torino-2026) | Effetto | Fonte |
|---|---|---|---|---|
| `gioco.cpuImpatto` | 0,7 m | 1,32 m | Distanza alla quale la CPU colpisce la palla; con il valore del generico si usa un percorso di codice a parte (`_natpfCpuImpatto`) | `generico.js:38`; `torino-2026.js:24`; `game_engine.js:3483`, `:3609-3640` |
| `gioco.lancioVy` | 5,4 m/s | 6,32 m/s | Altezza del lancio del servizio; tutte le soglie del lancio si spostano di `lancioScarto` | `natpf_edition.js:68-80`; `game_engine.js:1954`, `:1962-1969`, `:3272` |
| `fisica.sceltaRimbalzo` | sì (spento di base) | no | Riga delle Opzioni per il rimbalzo realistico | `natpf_rimbalzo.js:75-83` |
| `stand` → `memoriaStand` | Valori fissi | Regolazioni dello staff salvate | Formato in fiera, battuta, scambio caldo, lancio automatico, campo aperto, compagno, calibrazione, tastiera, direzione dei colpi, assi del giroscopio, mira (11 moduli) | `natpf_edition.js:100-106`; DICHIARATO `docs/b79/piano-separazione.md` §1.3 |
| `aspetto` (scala 0,91, contatto visivo, passi, movenze) | sì | no | Dichiarato «solo il disegno». Verificato da test d'impronta: «stessa traiettoria e stesso esito» | `generico.js:26`; `test/natpf-b86-personaggi.test.mjs:168-181` |
| Superfici del campo (erba, terra, cemento) | sì | no | Solo grafica: stessa traiettoria su ogni campo | `test/natpf-rimbalzo-b82.test.mjs:231-243` |
| Variabile d'ambiente `NATPF_DIREZIONE` | — | — | Regola della direzione «Classica/Nuova» nei test e nei banchi | `test/alias-hooks.mjs:17-31` |

### 6.3 Quanto è isolato

- **Punto unico**: sì per le domande «che cosa è acceso». Però 48 moduli importano `natpf_edition.js`, e un sport nuovo non ha un concetto di «pacchetto sport».
- **Perdite** (FATTO): controlli sull'id scritti a mano (`natpf_super_shot.js:32`, `natpf_phone_racket.js:104`, `natpf_cosmetici.js:54`) e funzioni legate a `window.natpfDesktop` invece che all'edizione. Il B79 lo segnala come lavoro da fare (DICHIARATO `docs/b79/piano-separazione.md` §1.4).
- **Copertura dei test**: `test/register.mjs:3` imposta `NATPF_EDIZIONE=torino-2026`, quindi le prove girano «in fiera». Solo 10 file di test chiedono il generico in modo esplicito, eppure il generico è l'edizione di base della build (FATTO). Rischio: il prodotto online è il meno coperto.

---

## 7. Inventario dei test

### 7.1 Totali (FATTO, conteggio statico)

| Insieme | File | Test (`test(`/`it(` con titolo) | Runner | Note |
|---|---|---|---|---|
| `natpf-tennis/test/*.test.mjs` | 246 (+17 aiuti, +`e2e/lan-e2e.mjs`: 264 voci) | 2191 | `node --import ./test/register.mjs --test` (`package.json`) | CLAUDE.md dichiara «~2097 test al 24/11» |
| `tools/test/*.test.mjs` | 42 (+`session-28-10.data.mjs`) | 346 | `node --test` | Motore del sito e pagina del telefono; CLAUDE.md dichiara «~289» |
| `tools/e2e/*.mjs` | 105 (89 `natpf-*`, 83 avviano Vite/`natpf-tennis`) | — | `playwright-core` con Chromium (`th.mjs:2`; `CHROMIUM_PATH`) | In CI girano `natpf-training-flow`, `natpf-sensori-nativi`, le prove LAN e gli e2e storici del sito (`natpf-simulator-tests.yml:62-78`) |
| `scripts/audit/**/*.mjs` | 71 (51 al primo livello) | — | `node --import ./test/register.mjs` | `audit:legend` è un gate di CI (`natpf-tennis.yml:88`) |

### 7.2 Per area (`natpf-tennis/test`)

Classificazione mia per nome e import del file (IPOTESI di attribuzione: alcuni file toccano più aree). Tra parentesi il numero di test statici.

| Area | File | Test |
|---|---|---|
| Gesti e telefono (input, calibrazione) | 55 | 446 |
| UI, menu, flussi, HUD, schermo | 43 | 406 |
| Gameplay: CPU, colpi, movimento (motore senza disegno) | 41 | 361 |
| Grafica: scena, campi, personaggi, camera, animazioni | 37 | 291 |
| Telemetria, diagnostica, registro, pacchetti | 15 | 187 |
| Regole, punteggio, formato, fine partita | 18 | 170 |
| Webcam (input) | 12 | 122 |
| Rete 1v1, LAN, P2P | 12 | 116 |
| Fisica della palla | 6 | 42 |
| Edizione, integrazione, build | 5 | 38 |
| Audio | 2 | 12 |
| **Totale** | **246** | **2191** |

**Elenco per area** (nomi senza il prefisso `natpf-` né `.test.mjs`):

- **Gesti e telefono**: aim (7), b18-tagliato (4), b35-direzione (10), b36-3-banchi (5), b36-3-credibilita (8), b36-attivita (4), b36-direzione (7), b36-interruttore (7), b36-misure (5), b36-sfida (7), b41-3-tocchi (8), b46-caso-utente (5), b46-lato-sicuro (10), b50-ritardo-prova (8), b51-blocco-telefono (1), b56-anticipo (2), b59-conto-prova (5), b71-gesti (14), b73-presa-verso (1), b74-assi (13), b77-pallonetto (10), cal-view (5), calibration-aim (9), calibration-matrix (3), colpi-b15 (12), gesti-speciali (9), gesture-anim (12), gesture-camera (4), gesture-demo (5), gesture-grip (9), gesture-hud (2), gesture-physics (16), gesture-pose (22), gesture-semi-a/b/c (1+1+1), gesture-speeds (2), giocando-revisione (21), grip-skill (15), iphone-sensori (4), mancini (13), mira-sensibilita (6), niente-blocchi (4), pipeline (9), prep (10), presa-di-taglio (2), presa-palmo-29-10 (10), presa (4), racchetta (26), recording (13), riscaldamento (8), scambi-di-prova (31), swing (9), telefono-b79 (1), training-directions (6).
- **UI, menu, flussi, HUD, schermo**: arcade (10), b39-solo-mouse (17), b40-giorno (3), b41-3-fiera (8), b41-3-pagina (2), b41-3-pannello (3), b41-fine-titolo (2), b42-sfida (2), b43-pannello-partita (11), b45-2-rifiniture (14), b47-conto (6), b47-rivincita (10), b54-nome (12), b62-salvaschermo (8), b65-classifica-fine (5), b68-start-breve (2), b72-lingua (20), b72-unione (5), b86-striscia (5), b86-super-shot (9), b90-super-shot (7), calibra (6), events (5), fiera (16), flows (33), hud-scritture (2), intro-trailer (12), lobby (14), minigiochi-nascosti (3), nuovo-giocatore (12), onboarding (7), ospite (4), phone-watch (6), ready-go (9), ready (6), schermo-ui (11), screen (21), split-ricollega (15), split (31), tastiera (10), tutorial-sfondo (3), tutorial (17), wake-lock (2).
- **Gameplay (motore senza disegno)**: b18-difesa-cpu (2), b18-risposta (5), b18-ritardo (3), b18-servizio (6), b18-stanchezza (2), b18-t2-cpu-pressione (14), b18-t2-evento-bambini (25), b18-t2-leggenda-palla-corta (10), b18-t2-servizio (13), b20-specchio (5), b31-rete (13), b32-movimento (14), b37-collaudo (26), b42-scambi-lunghi (8), b48-pro-criterio (1), b48-risposta-servizio (3), b48-ritardo (4), b48-servizio-cpu (11), b48-servizio-scelta (8), b49-doppio (4), b71-registro-tempo (9), b72-servizio-alone (9), b86-cpu-servizio (6), campo-aperto-23-10 (8), campo-aperto (13), diag-20261030 (7), drop-recovery (4), legend-b16 (5), legend (11), potenza-energia (5), racchetta-motore (21), replay (3), rete-b17 (14), scambi-split (2), scritte-esito (14), servizio-istruzioni (11), servizio-profondita (4), sessione-23-10 (14), super-stanchezza (6), variety (7), voce-smash (11).
- **Grafica**: arena-court (3), b40-esultanza (4), b40-ritratti (7), b58-mascotte (15), b63-mascotte-3d (6), b67-mascotte-pose (8), b69-balletti (7), b70-mascotte-solo-windows (1), b73-passi-mascotte (6), b73-piedi (4), b85-campo-base (4), b85-personaggi3d (11), b86-aura-shot (8), b86-campi (17), b86-cosmetici (6), b86-movenze (21), b86-personaggi (9), b86-verso (4), b88-verso-fiera (8), ball-machine (3), camera-profondita (4), campi-b81 (15), campo-aperto-b80 (8), character (11), colpi-video (14), dritto-video-opzione (2), dritto-video (13), inquadratura (16), lampo-racchetta (1), lob-drop (14), mascotte-3d (13), pausa-disegno (4), personaggi-b83 (15), personaggi-opzione (2), scia-opzione (1), servizio-animazione (2), stand-17-11 (4).
- **Telemetria, diagnostica, registro, pacchetti**: aggiornamenti (16), b45-cadute (5), b71-sensori-registro (2), diag-gesto-rimbalzo (5), diag-misure (4), diag (25), fetch (4), mira-lato (9), registro-pacchetto (3), registro (36), pacchetto-cloudflare-zip (8), registro-b77 (12), registro-confronto (11), registro-riassunto (21), registro-worker (26).
- **Regole e punteggio**: b20-stesso-schermo (18), b25-stesso-schermo (26), b33-fine-partita (12), b35-battuta (6), b35-fine-partita (7), b40-card (6), b40-contatori (10), b40-trofei (10), b43-tabellone-pannello (4), b47-battuta (9), b86-difetti (5), battuta (3), fine-partita (8), formato-fiera (20), point-call (5), scoreboard-ui (4), scoreboard (14), tabellone (3).
- **Webcam**: mediapipe-simd (5), body (5), webcam-argon-continuita (9), webcam-argon (7), webcam-classifier (20), webcam-distanza (12), webcam-duo (24), webcam-load (9), webcam-motion (7), webcam-pose (8), webcam-watch (8), webcam-worker (8).
- **Rete 1v1, LAN, P2P**: guest-view (14), lan-letture (5), lan (12), mancini-mondo (5), p2p (19), versus-equita (12), versus-hold (6), versus-ready (6), versus-tempi (11), versus-webcam (9), versus (12), turn-worker (5).
- **Fisica della palla**: ball-spin (8), corsa-a-rete (4), physics-steps (3), rimbalzo-b82 (12), schiacciata-mancata (4), scia-palla (11).
- **Edizione e build**: edizione (8), generico-b79 (7), integration (9), media (2), telecomando (12).
- **Audio**: audio-redesign (4), audio (8).

### 7.3 Strumenti di prova riusabili (FATTO)

| Aiuto | Cosa fa | Fonte |
|---|---|---|
| `scripts/audit/headless-engine.mjs` | Motore vero senza disegno: stub di `window`, `Object.create(prototype)`, HUD, scia e arena finti tramite `Proxy`, `mulberry32`/`gauss`, passo `e.step(dt)`. Lo usano 77 file di test | `:1-52` |
| `test/ui-world.mjs` | UI vera (`NatpfUi`) sul motore senza disegno, DOM finto, orologio virtuale | `:1-6` |
| `test/dom-finto.mjs` | Pagina e timer finti | `:1-5` |
| `test/phone-sim.mjs`, `arm-sim.mjs`, `racket-sim.mjs`, `pose-sensors.mjs`, `gesture-semi.mjs` | Telefono e braccio simulati attraverso la catena vera della pagina del telefono (sensori a 60 Hz) | intestazioni |
| `test/webcam-sim.mjs`, `webcam-duo-scenes.mjs` | Scene sintetiche della webcam attraverso il vero `motion_controls.js` | intestazioni |
| `test/alias-hooks.mjs` | Alias `@natpf/` → `../site/js`, `three` unico, interruttore `NATPF_DIREZIONE` | `:1-31` |

### 7.4 Test di caratterizzazione (FATTO)

Venti file confrontano **impronte** (traiettorie o esiti di partite o colpi con seme fisso, «bit per bit») con una base presa prima della modifica. Esempi:

- `natpf-b36-interruttore` (10.000 colpi, base `09cdac6b`, `test/b36-casi.mjs:1-4`);
- `natpf-b86-cpu-servizio` («la fiera è identica a prima», `:5`, `:44-56`, lancia `scripts/audit/b86-cpu-servizio.mjs --impronta`);
- `natpf-rimbalzo-b82` (previsione identica su 2000 palle `:59`; stessa traiettoria su ogni campo `:231`);
- `natpf-b86-personaggi` (`:168-181`);
- inoltre `b20-stesso-schermo`, `b25-stesso-schermo`, `b32-movimento`, `b33-fine-partita`, `b35-direzione`, `b36-3-banchi`, `b36-3-credibilita`, `b36-misure`, `b40-contatori`, `b42-scambi-lunghi`, `b71-registro-tempo`, `b72-lingua`, `b77-pallonetto`, `b86-campi`, `ball-spin`, `campi-b81`.

**Conseguenza per il multisport**: ogni modifica a codice condiviso dal tennis (fisica, CPU, motore) fa saltare queste impronte. Sono la rete di sicurezza giusta per un'estrazione «a comportamento identico», ma bloccano qualsiasi cambio di numeri.

### 7.5 Dati registrati veri

- **File di dati veri**: solo `tools/test/session-28-10.data.mjs` (18,7 KB, campioni grezzi del telefono della sessione del 28/10, `:1-3`), usato da `b71-gesti`, `b74-assi`, `phone-stats`, `sensori-nativi`, `session-28-10` in `tools/test` (FATTO). Più `tools/e2e/dati/dritto-video-base-ae68759.json` (riferimento video).
- **Casi reali ricostruiti nel test** (valori trascritti dalle diagnostiche, niente file grezzi): `natpf-sessione-23-10` («valori dal registro», `:1-4`), `natpf-diag-20261030` (diagnostiche 142317/142438, `:1-8`), `natpf-versus-equita` (`:1`), `natpf-scambi-split` (diagnostica del 29/10, `:1`), `natpf-presa-palmo-29-10` (diagnostica 131307), `natpf-rete-b17` (`:24`, `:93`), `natpf-recording`, `natpf-racchetta` (`:56`), `natpf-grip-skill` (`:201`), `natpf-b71-gesti` e `natpf-b71-registro-tempo` (registri della fiera del 18 e 19/11: 325 partite, 7542 colpi, DICHIARATO a `:1-2`) (FATTO per la presenza dei commenti; i numeri sono DICHIARATI).

### 7.6 Script di audit: cosa misurano (FATTO dalle intestazioni)

| Gruppo | Script | Misura |
|---|---|---|
| Equilibrio degli scambi e della CPU | `rally-balance` (`audit:rally`), `legend` (`audit:legend`, gate di CI), `cpu-pressione` (`audit:cpu`), `evento-bambini` (`audit:evento`), `variety` (`audit:variety`), `rhythm` (`audit:rhythm`), `servizio` (`audit:serve`), `palla-corta*` (`audit:drop`), `rete*` (`audit:rete`), `movimento*` (`audit:movimento`), `b20/*`, `b25/*`, `b42/scambi-lunghi`, `b48/*` | Colpi per punto, punti e game vinti per profilo simulato (preciso, medio, impreciso, tennista, amatore, bambino, umano…) e per livello; come finiscono i punti; varietà e ritmo |
| Fisica | `b82-rimbalzo`, `b82-taratura`, `b82-rimbalzo-grafico` | Rimbalzo realistico rispetto a quello classico; taratura |
| Edizione | `b86-cpu-servizio` (`--impronta`), `b86-scala`, `b81-scambio`, `b83-scambio` | Impronte «solo l'aspetto»; regole del pacchetto `gioco` |
| Formato e fine partita | `formato-fiera`, `fine-partita`, `b40-trofei`, `scritte-esito`, `fuori-vero` | Durata delle partite, soglie dei trofei, coerenza tra computer e telefono, «Fuori» contro il giudizio vero |
| Gesti e telefono | `colpi`, `direzione-telefono`, `calibration-matrix`, `letture-gesti`, `sim-piatto-prese`, `pallonetto-forte`, `scambi-di-prova`, `visitatori`, `riscaldamento`, `precision-combo` | Precisione e sensibilità dei gesti simulati |
| Dati veri | `replay-recording`, `zip-replay`, `gesto-rimbalzo`, `lato-palle`, `rete-diag`, `webcam-probe`, `webcam-argon-replay` | Rianalisi di registrazioni della diagnostica |
| Webcam | `webcam-sweep`, `webcam-crowd`, `webcam-distanza` | Colpi fantasma e distanza |
| Grafica | `b81-campi-conta`, `intro-fotogrammi` | Mesh e triangoli; fotogrammi |

Le intestazioni dicono che i banchi «non sono una misura di persone reali» (DICHIARATO, `rally-balance.mjs:3`).

---

## 8. Debito tecnico, rischi, cosa non toccare, cosa estrarre

### 8.1 Debito tecnico e rischi di regressione

| # | Debito o rischio | Evidenza | Impatto sul multisport |
|---|---|---|---|
| D1 | Monolite con identificatori minificati | §5.1 | Non si può riusare «a pezzi»; ogni modifica rischia di regredire il tennis |
| D2 | Integratore e costanti copiati 6–7 volte | §3.4 | Una fisica parametrica (per sport) richiederebbe di toccarli tutti |
| D3 | Passo che dipende dalla frequenza dello schermo, accumulatore inutilizzato | §3.1 | Gli sport di precisione (golf, ping pong) vogliono un passo fisso deterministico |
| D4 | `Math.random` globale | §3.1 | Test e repliche richiedono di sostituire una globale; nel browser non c'è riproducibilità |
| D5 | Sostituzione dei metodi del motore a runtime | §5.4 | Comportamento che dipende dall'ordine; fragile da estrarre |
| D6 | Ciclo di 6 moduli di gameplay | §5.3 | Il blocco gameplay non è separabile |
| D7 | 16 `keydown` globali, stato in `localStorage` in 45 moduli | §5.2 | Conflitti di tasti e chiavi se più sport convivono nella stessa pagina |
| D8 | Edizione «evento» importata da 48 moduli, `window.natpfDesktop` come interruttore, id scritti a mano | §6.3 | Manca l'asse «sport» |
| D9 | Regole incomplete (niente set, tie-break, falli, let) e difetto ipotetico sulle righe del doppio | §4.1 | Non generalizzano a pickleball o ping pong |
| D10 | Due motori di tennis, uno fermo da fine ottobre (`site/js/match/physics.js`: 5 commit) ma ancora in CI | §3.3 | Confusione su quale base usare; il README dice il falso |
| D11 | Dipendenza React morta; `lint` non affidabile | §2.1 | Rumore nella build condivisa |
| D12 | Test «in fiera» per impostazione predefinita | §6.3 | Il prodotto online è meno coperto |
| D13 | `index.html` da 1342 righe / 328 `id` e 8408 righe di CSS per un solo gioco | §2.2 | La UI non si condivide così com'è |
| R1 | Molte modifiche recenti: `game_engine.js` 152 commit, `natpf_ui.js` 129, `index.html` 148 | §2.3 | Probabilità alta di conflitti con il lavoro della fiera |

### 8.2 File da **non toccare** in una prima fase multisport

| File | Perché |
|---|---|
| `src/game_engine.js` | Monolite, 152 commit, coperto da impronte bit per bit |
| `src/natpf/natpf_skill.js`, `natpf_legend.js`, `natpf_impact.js`, `natpf_stroke_outcome.js`, `natpf_stroke_intent.js`, `natpf_movement.js`, `natpf_net_play.js`, `natpf_rimbalzo.js`, `natpf_hot_rally.js`, `natpf_evento.js`, `natpf_direction.js` | Gameplay tarato con i banchi; ciclo di import; impronte |
| `src/natpf/natpf_ui.js`, `natpf_lobby.js`, `natpf_super_shot.js`, `index.html`, `src/hud_ui.js`, CSS | Flussi della fiera e dell'online, e2e Chromium |
| `src/natpf/natpf_edition.js`, `edizioni/*.js`, `scripts/edizione-plugin.mjs` | Fan-in 48; la build e l'installer controllano `edizione.json` |
| `src/natpf/natpf_fair_format.js`, `natpf_battuta.js`, `natpf_duo_rules.js`, `match_format.js` | Regole della fiera |
| `src/natpf/natpf_phone_racket.js`, `natpf_gestures.js`, `motion_controls.js`, `webcam_*` | Pipeline dei sensori (audit separato); regola di CLAUDE.md: ogni cambiamento ai gesti richiede test |
| `test/register.mjs`, `test/alias-hooks.mjs`, `scripts/audit/headless-engine.mjs`, `scripts/audit/rally-balance.mjs` | Infrastruttura di 77+ file di test e del gate `audit:legend` |
| `site/js/tennis/arena.js`, `site/js/match/shot-quality.js` | Condivisi tra i due giochi e la pagina del telefono |

### 8.3 Candidati all'estrazione in moduli condivisi

Costo (stima, **IPOTESI**): **B** = modulo foglia (chiusura di 0 o 1 moduli, nessun riferimento al motore), importabile per alias così com'è; **M** = bisogna separare il meccanismo dal contenuto del tennis o togliere qualche dipendenza; **A** = legato a DOM o motore, va riscritto prendendo l'originale come riferimento.

| Candidato | Sorgente | Chiusura e dipendenze (FATTO) | Motivazione | Costo |
|---|---|---|---|---|
| **Schermo e ledwall** (area, formati 1:1/3:2/16:9, margini, schermo intero, `viewport()`) | `natpf_screen.js` (391 righe, 7 commit, test `screen` 21 e `schermo-ui` 11) | 1 (`natpf_wake_lock`), nessun three | Requisito di tutti i prodotti da stand; codice stabile | B |
| **Qualità grafica** (livelli e sorveglianza degli fps) | `natpf_qualita.js` (91) | 0 | Generico, puro | B |
| **Traduttore** | `site/js/tennis/lingua.js` (`createTranslator`, `:53`) | 0 import | Generico; i dizionari restano per sport | B |
| **Musica (sequencer)** | `natpf_music.js` (1089) | 0 | Meccanismo generico; i brani sono contenuto | B (meccanismo) / M (separare i brani) |
| **Voce a clip, effetti sintetizzati** | `natpf_voice.js`, `natpf_sfx.js` | 0 | Meccanismo riusabile; clip e preset del tennis | B–M |
| **Motore audio** | `audio_engine.js` (513) | 3 | API con verbi del tennis (`playNetCord`, `announceScore`): serve un'interfaccia a eventi | M |
| **VFX dei colpi** (scia della racchetta, hit-stop, stelline, impatto a terra) | `swing_vfx.js` (1027) | 0 (solo three) | Buono per gli sport di racchetta; palette per tipo di colpo | B–M |
| **Lanciapalle 3D** | `natpf_ball_machine.js` (142) | 0 (solo three) | Robot del ping pong, esercizi del pickleball | B |
| **Animazione della racchetta a molle** | `racket_kinematics.js` (1010) | 7 (moduli B86 legati all'edizione) | Molla e smorzatore generici; profili di swing del tennis | M |
| **Rig del personaggio e reazioni** | `player_body_animation.js`, `player_facial_fx.js`, `player_materials.js` | 9 / 0 / 0 | Corpo, espressioni ed esultanze riusabili; pose del tennis | M |
| **Loop e politica di disegno** (rAF, limite del dt, pausa e sfondo che disegnano solo quando serve, rallentatore, hit-stop) | `game_engine.js:904-912`, `:4529-4600`; `natpf_skill.physicsSteps` | Dentro il motore | È la parte più utile per tutti, ma va **riscritta** come `createLoop({ fixedDt, update, render })` con accumulatore | M (riscrittura) |
| **Camera** (FOV per forma dello schermo, densità dei pixel, prima e terza persona, split) | `natpf_camera.js`, `natpf_split.js` | 4 / 1 (arena del tennis, `STAND_FRONT`) | `renderPixelRatio`, `watchPixelRatio`, `impostaTettoPixel` e `thirdPersonFrame` sono generici; le pose no | M |
| **Tabellone generico** | `natpf_scoreboard.js` (puro, ma 0/15/30/40), `natpf_point_call.js`; `site/js/match/rules.js` (set, tie-break, punto d'oro) | 6 / 4 / 0 | Serve un'interfaccia `ScoreRules` (`award`, `labels`, `server`, `isOver`) con implementazioni per sport | M |
| **Edizione e white label** | `natpf_edition.js` (meccanismo puro, 156 righe) | 2 | Va generalizzato a «sport × evento». Copia nel nuovo strato, il tennis resta com'è | M |
| **Fisica delle palle di racchetta** | `site/js/match/physics.js` (221, 0 dipendenze) | 0 | Configurazione per campo, eventi, Magnus, nastro, solutori. Base naturale per pickleball (pareti e superfici come parametri) e ping pong (serve un piano di gioco sopra il pavimento) | M |
| **Regole delle partite di racchetta** | `site/js/match/rules.js` (148) | 0 | Fallo, let, doppio colpo; da estendere (side-out del pickleball, 11 punti del ping pong) | M |
| **Moviola** | `natpf_replay.js` | 1, ma 14 riferimenti al motore | Utile per tutti; va resa indipendente dal motore | M |
| **Chiosco, pannello dello staff, telecomando, registro, diagnostica** | `natpf_kiosk.js`, `natpf_remote.js`, `natpf_registro.js`, `diag/*`, `registro/*` | Legati a `natpf_ui` | Valore alto per la fiera multisport, ma accoppiati | A (fase 2+) |
| **HUD** | `hud_ui.js` | 33, 86 `document.*` | Si estraggono solo primitive (toast, banner, popup del tempo) | A |
| **Strumenti di test** | `mulberry32`/`gauss` (copiati in `headless-engine.mjs:16-20` e `site/js/match/core.js:11`), `dom-finto`, orologio virtuale di `ui-world`, schema delle impronte | — | Si riusano subito e conviene unificarli | B |

---

## 9. Fattibilità e raccomandazione

### 9.1 Opzioni

| | **A · Dentro `natpf-tennis`** (stessa app Vite, nuove cartelle o pagine) | **B · App separata** che copia ciò che serve | **C · App separata nello stesso repository, con strato condiviso estratto per gradi** |
|---|---|---|---|
| Riuso dell'infrastruttura (Vite, pagina del telefono, relay, asset offline, installer, CI) | Massimo e immediato | Va rifatta o copiata | Per alias, come già fa `@natpf` (`vite.config.ts:25-44`, `test/alias-hooks.mjs:9-16`) |
| Rischio per il prodotto della fiera | **Alto**: `index.html` unico, `game_engine.js` avviato a ogni caricamento (`:4626`), `natpf_ui` con 167 moduli, 16 `keydown` globali, CSS globale, test predefiniti «in fiera», installer e zip Cloudflare con limite di 25 MB controllato in CI (`natpf-tennis.yml`) | Nullo | Nullo nella fase 1 (alias in sola lettura); poi controllato dalle impronte |
| Libertà di progettare un nucleo pulito (passo fisso, rng iniettato, eventi, configurazione per sport) | Bassa (lo stile del monolite si propaga) | Alta | Alta |
| Rischio che le copie divergano | Nessuno | **Alto** | Basso, se ogni modulo condiviso ha **una** sorgente (spostamento con shim) |
| Tempo dei test | Ogni modifica fa girare circa 2191 test del tennis | Solo i propri | Solo i propri, più quelli del tennis quando si sposta un modulo |
| Edizioni ed eventi | Da estendere (`natpf_edition`) con l'asse «sport» | Da rifare | Nuovo meccanismo «sport × evento» costruito su quello esistente |

### 9.2 Raccomandazione: opzione **C**

Motivazione:

1. Il prodotto della fiera è in produzione e molto modificato (R1), e il suo motore non è modulare (D1–D6). Ogni condivisione «dentro» espone il tennis a regressioni.
2. Il repository ha già lo schema giusto e collaudato: alias verso una cartella sorella, Vite `fs.allow`, `dedupe: ['three']`, hook di risoluzione per Node (§9.1). Costo iniziale basso.
3. I moduli davvero condivisibili oggi sono **foglie** (§8.3, costo B) e si importano senza toccare il tennis.
4. Per gli sport di racchetta, `site/js/match` è una base migliore di `game_engine.js` (FATTO, §3.2 e §4.2): configurazione per campo, eventi, rng iniettato, regole più complete, nessuna dipendenza da three.js. Il «saper fare» del tennis (finestra d'impatto, latenza, assistenza del tempo, esito dal gesto, CPU tarata con i banchi) va **ripreso come modello**, non importato, perché è legato alle misure del campo da tennis (`COURT`, `PLAN`).

Passi proposti (sequenza; le durate non le stimo):

- **Fase 0**: nuova cartella sorella (es. `natpf-sport/`) con il proprio `package.json`, Vite e test. Alias in sola lettura verso `natpf-tennis/src/natpf` (solo foglie) e `site/js`. **Nessun file del tennis cambia.** Allineare il README sul ruolo reale di `site/js/match` (D10).
- **Fase 1**: nucleo nuovo con loop a passo fisso e accumulatore, `rng` iniettato e fisica a eventi parametrizzata per sport (derivata da `site/js/match/physics.js`), interfaccia `ScoreRules`, «pacchetto sport» accanto al pacchetto evento. Primo sport: pickleball o ping pong, i più vicini.
- **Fase 2**: quando un modulo è usato da due app, si sposta in una cartella condivisa (es. `shared/`) e in `natpf-tennis` resta una riesportazione di una riga. Il PR passa solo con le impronte del tennis invariate.
- **Fase 3** (facoltativa, dopo la stagione delle fiere): portare il tennis sul nucleo condiviso, sotto le impronte esistenti.

### 9.3 Riuso per sport (IPOTESI di progetto, basata sui FATTI sopra)

| Blocco | Ping pong | Pickleball | Golf | Bowling |
|---|---|---|---|---|
| Schermo, ledwall, qualità, traduttore, audio (meccanismo), edizione | Riuso | Riuso | Riuso | Riuso |
| Loop a passo fisso (nuovo) | Nuovo condiviso | Nuovo condiviso | Nuovo condiviso | Nuovo condiviso |
| Fisica della palla | Adattare `site/js/match/physics.js`: piano del tavolo sopra il pavimento, Magnus forte | Adattare: `COURTS.pickleball`, palla forata con più aria | Nuova: volo con portanza e aria, terreno, rotolamento | Nuova: rotolamento con effetto, urti tra corpi rigidi dei birilli (serve un motore fisico o un modello dedicato; vincolo di CLAUDE.md «niente dipendenze pesanti») |
| Regole e punteggio | Nuove (11 punti, servizio a rotazione: simile a `nextServe` con `fair`, `natpf_fair_format.js:130-136`) | Adattare `rules.js` (doppio rimbalzo, zona di non-volée, punti solo al servizio) | Nuove (colpi per buca) | Nuove (10 frame, strike e spare) |
| AI avversario | Modello del tennis (reazione, portata, errori) da riscrivere | Idem | Non serve (o un «fantasma») | Non serve |
| Logica del colpo dal telefono | Concetti della finestra d'impatto e dell'esito; codice nuovo | Idem | Nuova (swing → partenza della palla) | Nuova (rilascio) |
| Racchetta e VFX | `swing_vfx`, molle di `racket_kinematics` con profili nuovi | Idem | Solo VFX | Solo VFX |
| Lanciapalle | Robot (riuso) | Esercizi (riuso) | — | — |
| Tabellone | `ScoreRules` | `ScoreRules` | `ScoreRules` | `ScoreRules` |

### 9.4 Prossime verifiche (da fare, non fatte)

- Eseguire `npm test` e `audit:legend` sul commit attuale (orchestratore) per confermare i conteggi a runtime.
- Verificare l'ipotesi D9 sulle righe del doppio (`game_engine.js:3416`) con una partita senza disegno in `format=doubles`.
- Chiarire la licenza e la provenienza del «motore base» importato in `529ec205` prima di riusarne codice in altri prodotti (IPOTESI: non verificata in questo audit).
- Decidere se il vecchio gioco del sito (`site/tennis/index.html`, `tools/lan/server.mjs:30`) va tenuto: oggi tiene in CI e2e e test di un motore che il prodotto non usa.
