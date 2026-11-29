# Architettura della piattaforma multisport

Data: 29/11/2026. Stato: **proposta**, con una prima parte implementata e provata (`site/js/platform/`, non collegata al
tennis). Ogni elemento è marcato **ESISTE** (nel repository, con il file), **FATTO ORA** (aggiunto in questa sessione) o
**PROPOSTA** (da realizzare). Fondamenti: `MULTISPORT_AUDIT.md`.

## 1. Principio

Si condividono le **capacità** (collegamento, sensori, coordinate, calibrazione, primitive di movimento, telemetria,
replay, sessione), non la **dinamica di gioco**. Una stessa grandezza grezza (es. la velocità angolare) diventa cose
diverse in ogni sport: istante e forza del colpo nel tennis tavolo, velocità della testa nel golf, velocità della palla
nel bowling. Per questo il confine tra piattaforma e sport passa per le **primitive** (`GestureCandidate`): sotto, tutto
è comune; sopra, ogni sport ha il suo adattatore, la sua fisica, le sue regole.

Tre scelte che derivano dall'audit:

1. **Il tennis non si tocca** fino alla fase 6 (cioè nelle fasi 0–5). È in produzione (fiera e online), ha 2.221 test e
   venti test d'impronta, un motore monolitico e un agente che ci lavora. La piattaforma nasce accanto e si collega al
   tennis solo dopo, un modulo per volta (§8).
2. **App sorella nello stesso repository** (opzione C dell'audit A4): `natpf-sport/` con Vite, test e pagina propri,
   che importa in sola lettura i moduli condivisi con alias, come già fa `natpf-tennis` con `@natpf` → `site/js`
   (`natpf-tennis/vite.config.ts:25-44`). Alternativa scartata «dentro `natpf-tennis`»: rischio alto per la fiera
   (`index.html` unico, motore avviato a ogni caricamento, 16 `keydown` globali, test «in fiera» di base, zip < 25 MB).
   Alternativa scartata «app copiata»: copie che divergono.
3. **Base comune in `site/js/platform/`**: è il posto dove già vivono i moduli usati sia dal telefono sia dal gioco.
   Moduli puri, senza DOM né orologio di sistema, provati con Node.

## 2. Livelli

| # | Livello | Responsabilità | Oggi (tennis) | Multisport |
|---|---|---|---|---|
| 1 | Dispositivo | acquisizione sensori, permessi, frequenza, schermo acceso | ESISTE: `racchetta.js:729-765`, `sensori-nativi.js`, app Android, `phone-keep.js` | PROPOSTA: pagina del controller generica `site/sport/controller.html` che riusa questi moduli |
| 2 | Trasporto | DataChannel affidabile + veloce, segnalazione LAN/internet, TURN | ESISTE: `lan-transport.js`, PeerJS, `ice-route.js`, `tools/lan/` | riuso così com'è; busta di protocollo versionata (§4.3) |
| 3 | Movimento | normalizzazione, assi, riferimenti, calibrazione, filtri, feature | ESISTE intrecciato col tennis (`motion-sign.js`, `face-tracker.js`, `swing-detect.js`) | FATTO ORA: `motion-frames.js`, `motion-contracts.js`, `tuning.js` |
| 4 | Gesto | primitive di movimento, fasi, confidenza, motivi | ESISTE solo per il tennis (`swing-detect.js`) | FATTO ORA: `motion-primitives.js` (picco, pausa, inversione); PROPOSTA: pendolo, sequenza di swing, rilascio, rotazione del polso, orientamento mantenuto |
| 5 | Adattatore dello sport | primitive → `SportAction` | ESISTE per il tennis (`natpf_phone_racket.js`, `natpf_stroke_intent.js`) | PROPOSTA: `natpf-sport/src/sports/<id>/adapter.js` |
| 6 | Gameplay | regole, esiti, punteggio, stato della partita, avversario | ESISTE (`game_engine.js`, `natpf/*`) | PROPOSTA: per sport, su un nucleo comune (loop a passo fisso, rng iniettato, `ScoreRules`) |
| 7 | Presentazione | scena, animazioni, HUD, audio, schermo/ledwall | ESISTE | riuso dei moduli foglia (`natpf_screen.js`, `natpf_qualita.js`, `lingua.js`, `natpf_music.js`, `swing_vfx.js`, `natpf_ball_machine.js`) per alias |
| 8 | Analisi | telemetria, registro, replay, valutazione | ESISTE (`registro/`, `diag/`, `scripts/audit/`) | FATTO ORA: `replay.js`, `sanitizeTelemetry`; PROPOSTA: righe del registro per sport con intenzione etichettata |

```mermaid
flowchart TB
  classDef esiste fill:#dfe9df,stroke:#4a7a4a,color:#1a1a1a
  classDef fatto fill:#dde6f3,stroke:#3a5f95,color:#1a1a1a
  classDef proposta fill:#f6ead2,stroke:#a07a2a,color:#1a1a1a
  subgraph Telefono
    CP[Pagina controller generica<br/>site/sport/controller.html]:::proposta
    ACQ[Acquisizione: devicemotion, app nativa,<br/>phone-keep, phone-stats]:::esiste
    PLT_T[site/js/platform<br/>frames, contracts, primitives]:::fatto
  end
  subgraph Trasporto
    TR[lan-transport, PeerJS, ice-route,<br/>pairing, link-life]:::esiste
    ENV[Busta di protocollo v1<br/>hello/welcome con capacità]:::proposta
  end
  subgraph Computer["Computer: app natpf-sport"]
    SES[controller-session.js<br/>macchina a stati]:::fatto
    REG[Registro degli sport<br/>manifest statici]:::proposta
    AD[Adattatori: table-tennis, pickleball,<br/>golf, bowling]:::proposta
    CORE[Nucleo: loop a passo fisso, rng,<br/>ScoreRules, fisica per sport]:::proposta
    PRES[Presentazione: moduli foglia<br/>natpf_screen, qualita, lingua, musica, VFX]:::esiste
    TOOLS[Strumenti: motion debugger,<br/>replay lab, calibration lab]:::proposta
    RP[replay.js, tuning.js]:::fatto
  end
  subgraph Tennis["natpf-tennis (invariato)"]
    TEN[Gioco del tennis in produzione]:::esiste
  end
  ACQ --> PLT_T --> CP --> ENV --> TR --> SES --> REG --> AD --> CORE --> PRES
  AD --> RP
  TOOLS --> RP
  TR -. stesso trasporto .- TEN
```

## 3. Organizzazione del repository

```text
site/js/platform/              FATTO ORA · moduli puri condivisi (telefono e computer)
  motion-frames.js             riferimenti, assi, mano, quaternioni, filtro d'orientamento, verifica degli assi
  motion-contracts.js          SensorFrame, GestureCandidate, SportAction, ControllerFeedback, CalibrationProfile, telemetria
  motion-primitives.js         picco della velocità angolare, pausa, inversione
  controller-session.js        macchina a stati della sessione del controller
  tuning.js                    parametri a strati
  replay.js                    replay, abbinamento con etichette, confronto di configurazioni
site/js/controller/            PROPOSTA · pagina del telefono generica (stream, calibrazione comune, ritorni)
site/sport/controller.html     PROPOSTA
natpf-sport/                   PROPOSTA · app sorella (Vite, package, test propri)
  index.html, vite.config.ts   alias @natpf → ../site/js, @tennis-leaf → moduli foglia di natpf-tennis (sola lettura)
  src/app/                     ingresso, selezione dello sport, sessione, flag
  src/shared/                  loop a passo fisso, rng, ScoreRules, camera, eventi audio, HUD minimo
  src/sports/index.js          registro statico dei manifest
  src/sports/<id>/             manifest.js, adapter.js, physics.js, rules.js, scene.js, hud.js, tutorial.js, ai.js,
                               tuning.v1.js, test/ (tutto nell'area dell'agente dello sport; index.js li elenca)
  tools/motion-debugger/, tools/replay-lab/, tools/calibration-lab/
tools/test/platform-*.test.mjs FATTO ORA · 56 prove della base comune
docs/multisport/               FATTO ORA · questo pacchetto di documenti
```

Perché `natpf-sport/` e non `src/platform` + `src/sports` come nel prompt (§12.1): la struttura del prompt è indicativa;
il repository ha già due app con cartelle proprie (`natpf-tennis/`, `site/`) e lo schema alias. Il costo di migrazione è
nullo e la separazione delle responsabilità è netta.

## 4. Sessione, pairing e protocollo

### 4.1 Un solo flusso di pairing per tutti gli sport

Si riusa il flusso del tennis (QR con frammento `#s=<id>&k=<codice monouso>`, gate con chiave di ripresa,
`pairing.js:17-63`) e la variante della fiera (posti fissi, conferma dello staff con numero a tre cifre, HMAC-SHA-256,
`stand-pairing.js`). Cambiano tre cose (PROPOSTA):

1. **Un Peer del gioco con N posti** (p1…pN) invece di un Peer per telefono (`link.js:347` oggi rifiuta il secondo).
2. **Sessione che sopravvive alla ricarica del gioco**, come già fa lo stand: id e chiave nel `localStorage` del gioco.
   Oggi fuori dalla fiera la ricarica del gioco obbliga a un QR nuovo (`link.js:100-101`).
3. **Lo sport si sceglie sul grande schermo** e arriva al telefono nel `welcome`: la stessa pagina del controller serve
   tutti gli sport e mostra lo sport e il ruolo.

```mermaid
sequenceDiagram
  autonumber
  participant G as Gioco (computer)
  participant T as Telefono (pagina controller)
  participant S as controller-session.js
  Note over G,T: [ESISTE nel tennis] QR con frammento #s&k, gate, chiave di ripresa, ping/dp/hb, vis:0, pausa e ripresa<br/>[PROPOSTA] scelta dello sport, hello con caps, welcome con sport/ruolo/cfg, cal comune, gc, macchina a stati unica
  G->>G: chi gioca sceglie lo sport sul grande schermo (PROPOSTA)
  G->>T: QR (#s=id&k=codice) (ESISTE), mostra sport e presa (PROPOSTA)
  T->>G: hello {v:1, k, caps:{hz, native, gyroFS, accelFS, platform}} (PROPOSTA: oggi hello {v:2, k} senza capacità)
  G->>S: pair → paired
  G-->>T: welcome {v:1, sport, role:p1, resumeKey, cfg (tuning dello sport)}
  T->>T: mostra «Golf · Giocatore 1», presa e spazio
  G->>S: calibrate
  T->>G: frame binari v2 (LAN) + candidati gc (PROPOSTA; oggi binario v1 a ~30 Hz e messaggio sw del tennis)
  T->>G: cal {still, gravity, bias, noise} + gesto di riferimento dello sport
  G->>S: calibrated → ready
  G-->>T: ph {ready}, feedback «Pronto»
  G->>S: start → active
  Note over G,T: segnali osservati a ogni messaggio: linkUp, healthy, visible
  T--xG: schermo spento (vis:0)
  G->>S: observe → pause (subito)
  T->>G: torna visibile, sensori vivi
  G->>S: observe (salute stabile ≥ 700 ms) → resume → conto 2,4 s → active
  Note over G: azione interrotta: lo sport decide (punto rigiocato, swing annullato)
```

### 4.2 Stati della sessione del controller (FATTO ORA: `controller-session.js`)

```mermaid
stateDiagram-v2
  [*] --> unpaired
  unpaired --> pairing: pair
  pairing --> connected: paired
  pairing --> unpaired: pair-failed
  connected --> calibrating: calibrate
  connected --> ready: profile-kept
  calibrating --> ready: calibrated
  calibrating --> connected: calibration-failed
  ready --> calibrating: calibrate
  ready --> active: start
  active --> paused: pause (pagina nascosta subito, altri motivi dopo 300 ms)
  paused --> resuming: resume (solo con salute stabile ≥ 700 ms)
  resuming --> active: countdown-done (2,4 s)
  resuming --> paused: pause
  active --> ready: end
  connected --> lost: link-lost (10 s di silenzio)
  calibrating --> lost
  ready --> lost
  active --> lost
  paused --> lost
  lost --> connected: link-restored
  resuming --> lost: link-lost
  paused --> ready: end
  resuming --> ready: end
  lost --> unpaired: unpair (anche da ogni stato collegato)
  unpaired --> closed: close (da ogni stato)
```

Il diagramma riporta tutte le transizioni del codice; `unpair` e `close` valgono da ogni stato collegato o da ogni
stato e sono disegnate una volta sola per leggibilità.

Valori presi dal tennis, dove sono stati corretti in fiera: caduta dopo 10 s di silenzio vero (B45.1), grazia 300 ms,
stabilità 700 ms, conto 2,4 s (`natpf_phone_watch.js:16-22`). Le prove (`tools/test/platform-session.test.mjs`)
dimostrano che un segnale di salute che va e viene ogni 400 ms produce **una** pausa e nessuna ripresa finché non è
stabile, cioè nessun ciclo «pronto ↔ perso».

### 4.3 Protocollo v1 (PROPOSTA)

Oggi: JSON `{t:'<2-3 lettere>'}` senza schema, `hello.v: 2` mai letto, compatibilità per campi facoltativi e ricarica
della pagina se la build differisce (`bv`) [F, audit A3 §3.5]. Proposta per la pagina del controller generica (il
tennis resta sul suo protocollo):

| Messaggio | Verso | Campi | Canale |
|---|---|---|---|
| `hello` | T→G | `v` (versione del protocollo), `k` o `r` (codice o chiave), `caps` {`hz`, `native`, `gyroFS`, `accelFS`, `platform`, `app`} | affidabile |
| `welcome` | G→T | `v` accettata, `sport`, `role`, `r` (chiave di ripresa), `cfg` (valori risolti del tuning dello sport) | affidabile |
| `deny` | G→T | `why` (`version`, `busy`, `expired`…) | affidabile |
| frame binario v2 | T→G | 56 byte: magia, versione 2, flag dei vettori, **qualità** (bit di `QUALITY`), sequenza, `t`, gyro nel riferimento del dispositivo **ordine x,y,z**, acc, accG | veloce (solo LAN; via internet a 30 Hz decimato) |
| `gc` | T→G | `GestureCandidate` (tutte le primitive che decidono un'azione, calcolate sul telefono) | 1 copia affidabile + 3 veloci (0, 8, 24 ms come il tennis), deduplica per `n` |
| `cal` | T→G | passi della calibrazione comune e dello sport | affidabile |
| `fb` | G→T | `ControllerFeedback` (`kind`, `code`, `text` ≤ 80, `haptic`) | affidabile |
| `ph` | G→T | fase dello sport (`menu`, `address`, `aim`, `play`, `pause`, `over`) | affidabile |
| `st`, `ping`/`pong`, `dp`/`dq`, `hb`, `cl`, `bye` | come nel tennis | vita del collegamento, orologio, salute | come nel tennis |

Regole: il gioco risponde alla versione più alta che conosce, il telefono di versione diversa riceve `deny version` e
ricarica la pagina (stessa regola del `bv` del tennis, mai durante il gioco). Ogni campo nuovo è facoltativo; ogni tipo
nuovo alza la versione minore; un'incompatibilità alza la maggiore. Dove si calcolano le primitive: **ogni primitiva che
decide un'azione gira sul telefono**, sia quelle critiche per il tempo (picco, rilascio, inversione) sia quelle continue
(orientamento mantenuto, rotazione del polso, sequenza dello swing), come nel tennis: nessuna dipendenza dalla perdita
di pacchetti né dalla decimazione a 30 Hz via internet, tutti i campioni disponibili, istante sull'orologio del telefono
portato sul computer. Il flusso dei campioni serve **solo** a presentazione (racchetta o mazza a schermo), motion
debugger, registrazione e replay. Le due parti usano gli **stessi moduli** di `site/js/platform/`, quindi il replay sul
computer riproduce esattamente le decisioni del telefono.

## 5. Contratti

Tutti i contratti hanno `v` (`MOTION_CONTRACT_VERSION = 1`), unità nel nome o nella documentazione, comportamento
definito con dato mancante.

| Contratto | Stato | Campi principali e unità | Dato mancante |
|---|---|---|---|
| `ControllerSession` | FATTO ORA (`controller-session.js`) | stato, `since`, storia con motivi, `interrupted`, `profileKept` | eventi non ammessi rifiutati e registrati |
| `SensorFrame` | FATTO ORA (`makeSensorFrame`) | `t` ms (orologio monotono del telefono), `seq`, `gyro` [x,y,z] °/s nel riferimento del dispositivo, `accel` e `accelG` m/s² (segno di Android), `source`, `quality` (bit: saturazione, buco, istante stimato, giroscopio o lineare assenti) | vettore assente = `null` + bit di qualità; campione senza vettori rifiutato |
| `NormalizedMotion` | FATTO ORA in parte (`playerBasis`, `toPlayer`, `forHand`, `createOrientationFilter`) | riferimento del giocatore (destra, alto, indietro; avanti = −z) dalla posa neutra; orientamento q dispositivo→mondo; vettori «come destrorso» con la riflessione esplicita | senza gravità valida: nessuna base (null), lo sport chiede la posa neutra |
| `CalibrationProfile` | FATTO ORA (`makeCalibrationProfile`) | mano, presa, gravità e avanti unitari, deriva ≤ 5 °/s, rumore p90 0–60 °/s, ampiezza 0,2–3, sensibilità 0,5–2, modalità semplificata, `sports[id]` isolati | valori fuori limite rifiutati; un altro sport non si tocca (`withSportCalibration`) |
| `MotionFeatures` | FATTO ORA come `data` dei candidati | `peakDps`, `smoothPeakDps`, `angleDeg`, `durMs`, `detectMs`, `axis`, `meanAxis`, `biasDps`, `noiseDps`, `gravity`… | campi assenti, mai zeri inventati |
| `GestureCandidate` | FATTO ORA | `kind` (una delle 10 primitive), `phase` (start/peak/end/cancel), `t`, `confidence` 0–1, `reasons` (sempre almeno uno), `data` | un rifiuto è un candidato `cancel` con il motivo |
| `SportAction` | FATTO ORA (busta) | `sport`, `type`, `t`, `params` (dello sport, numeri finiti), `source` (motion/touch/assist/debug), `confidence`, `reasons`, `candidates` | parametri non finiti rifiutati |
| `ControllerFeedback` | FATTO ORA | `kind` (status/error/hint/confirm), `code`, `text` ≤ 80 caratteri, `haptic` ≤ 5 impulsi da ≤ 400 ms | la vibrazione non è mai l'unico segnale (su iPhone non c'è) |
| `SessionTelemetry` | FATTO ORA (`sanitizeTelemetry`) | righe `{k, t, sport, …}` con elenco chiuso di campi per tipo | campi vietati (nomi, indirizzi, campioni grezzi) sempre tolti |

## 6. Registro degli sport e flag

Registro **statico** (niente plugin dinamici: un elenco basta): ogni sport scrive il suo `src/sports/<id>/manifest.js`,
l'orchestratore lo elenca in `natpf-sport/src/sports/index.js` (PROPOSTA). Forma del manifest:

```js
// esempio di manifest (forma proposta)
export default {
  id: 'golf', version: '0.1.0', stage: 'prototipo',   // prototipo | beta | pronto
  name: { it: 'Golf', en: 'Golf' },
  grip: 'mazza', space: { modalita: { compatta: 1.5, immersiva: 2.5 }, unit: 'm di raggio libero' },
  session: { minutes: 3 }, difficulty: ['facile', 'normale', 'esperto'],
  tuning: () => import('./tuning.v1.js'),            // schema per tuning.resolveTuning
  adapter: () => import('./adapter.js'),             // primitive → SportAction
  physics: () => import('./physics.js'), rules: () => import('./rules.js'),
  scene: () => import('./scene.js'), hud: () => import('./hud.js'), tutorial: () => import('./tutorial.js'),
  telemetry: ['swing', 'shot'],                      // tipi di riga del registro dello sport
  acceptance: 'docs/multisport/GOLF_GAME_DESIGN.md#9-vertical-slice',
};
```

Flag: uno sport con `stage: 'prototipo'` compare solo con `?sport=<id>` o con l'interruttore dello staff; in produzione
si vedono solo gli sport `pronto`. Nessuna modifica al menu del tennis finché la fase 6 non lo decide.

## 7. Configurazione e taratura

`tuning.js` (FATTO ORA) risolve i parametri da strati con precedenza fissa:
`defaults < sport < device < player < player.sports[sport] < difficulty < session`. I valori di base dello sport stanno
**sotto** tutto ciò che è misurato o personale (una prima versione li metteva sopra e cancellavano in silenzio la
calibrazione personale: trovato dalla revisione indipendente).

| Strato | Contenuto | Dove si salva (PROPOSTA) | Vita |
|---|---|---|---|
| defaults | schema dello sport: valore, limiti, unità | `sports/<id>/tuning.v1.js` (versionato nel repository) | versione del gioco |
| sport | valori di base della disciplina (es. per evento o modalità) | file dello sport | versione |
| device | frequenza misurata, fondo scala, ritardo dello schermo, segno e ordine degli assi verificati | memoria del computer per classe di dispositivo («Android NN · Chrome NN», app sì/no) | finché non cambia |
| player | mano, presa, ampiezza, sensibilità | sessione; in fiera ogni visitatore riparte da zero (decisione B28) | sessione |
| player.sports[sport] | estensione del profilo per lo sport attivo (le altre non si leggono) | come player | sessione |
| difficulty | livello scelto: finestre di tempo, aiuti, tolleranze | file dello sport | versione |
| session | ritocchi dello staff, prove | pannello dello staff, mai salvati per il visitatore dopo | sessione |

Garanzie provate (`platform-tuning.test.mjs`): le estensioni di un altro sport non si leggono mai; chiavi sconosciute
scartate con avviso; numeri riportati nei limiti con avviso; si sa da quale strato viene ogni valore; `diffTuning`
mostra cosa cambia tra due configurazioni (per il replay lab).

## 8. Compatibilità e migrazione (estrazione progressiva)

Procedura per ogni estrazione dal tennis (fase 6, mai prima):

1. Il modulo è usato da due app (tennis e almeno uno sport) e ha una ragione verificabile per essere condiviso.
2. Esistono prove del modulo **e** un test di caratterizzazione con ingressi e uscite di riferimento (impronta).
3. Si sposta il modulo in `site/js/platform/` (o `natpf-sport/src/shared/`), nel tennis resta una **riesportazione di una
   riga** con lo stesso nome.
4. Tutte le suite del tennis verdi, impronte identiche, build della fiera e zip Cloudflare invariati per contenuto.
5. Prova con il telefono vero e una sessione completa (pairing, calibrazione, partita, riconnessione).
6. Un solo modulo per commit, mai il venerdì di una fiera.

Candidati in ordine di costo (dall'audit A4 §8.3): schermo/ledwall, qualità, traduttore, sequencer audio, lanciapalle,
VFX (costo basso); motore audio a eventi, camera, tabellone generico, edizione «sport × evento» (costo medio); HUD,
chiosco, registro (alto, dopo la stagione delle fiere).

## 9. Sviluppo parallelo e coordinamento degli agenti

### 9.1 Responsabilità (chi può scrivere dove)

| Agente | Area | Può scrivere | Non può scrivere |
|---|---|---|---|
| Orchestratore | contratti, registro, nucleo condiviso, integrazione | `site/js/platform/` **contratti e sessione** (`motion-contracts.js`, `motion-frames.js`, `controller-session.js`, `tuning.js`, `replay.js`, protocollo), `natpf-sport/src/shared/*`, `natpf-sport/src/sports/index.js`, `docs/multisport/*` comuni | gli sport (salvo integrazione), il tennis |
| A · Piattaforma e controller | primitive, pagina del controller, strumenti | `site/js/platform/motion-primitives.js` e moduli nuovi di primitive con le loro prove `tools/test/platform-primitives*`, `site/js/controller/*`, `site/sport/*`, `natpf-sport/tools/*`, `tools/test/controller-*` | contratti (propone, non cambia) |
| B · Tennis tavolo | sport | `natpf-sport/src/sports/table-tennis/**`, `docs/multisport/TABLE_TENNIS_*` | tutto il resto |
| C · Pickleball | sport | `natpf-sport/src/sports/pickleball/**` | tutto il resto |
| D · Golf | sport | `natpf-sport/src/sports/golf/**` | tutto il resto |
| E · Bowling | sport | `natpf-sport/src/sports/bowling/**` | tutto il resto |

Un contratto si cambia solo con una richiesta scritta all'orchestratore (sezione «Richieste di contratto» in
`AGENT_HANDOFF.md`), che decide, alza la versione e aggiorna le prove di contratto **prima** che gli sport lo usino.

### 9.2 Branch e worktree

- `natpf-simulator` resta il branch del prodotto in produzione: nessun agente multisport ci scrive senza il sì
  dell'utente (regola «un agente alla volta» di `CLAUDE.md`).
- PROPOSTA: branch d'integrazione `multisport` (da `natpf-simulator`), un branch per agente `ms/<area>-<tema>` da
  `multisport`, ognuno in una **worktree** separata. L'orchestratore unisce in `multisport` dopo revisione e prove;
  `multisport` si unisce in `natpf-simulator` solo quando l'utente lo chiede (è fatto solo di cartelle nuove: nessun
  conflitto atteso).
- Lezioni del progetto da rispettare: al più **due** agenti di sviluppo insieme sulla macchina da 4 processori
  (`PROJECT_MEMORY.md:845-851`); **push di ogni branch dopo ogni passo verificato** (il lavoro del B77 si è perso perché
  i rami erano solo in locale); niente messaggi a un agente di un workflow mentre gira; revisore indipendente alla fine
  della serie.

### 9.3 Sequenza d'integrazione

```mermaid
flowchart LR
  F2[Fase 2<br/>contratti v1 + prove<br/>FATTO ORA in parte] --> F3[Fase 3<br/>pagina controller, motion debugger,<br/>replay lab, registrazioni etichettate]
  F3 --> S1[Slice 1<br/>primo sport scelto dai dati<br/>§ROADMAP]
  F3 --> S2[Slice 2..4<br/>altri sport in parallelo,<br/>max 2 agenti]
  S1 --> P5[Fase 5<br/>playtest comparativi]
  S2 --> P5
  P5 --> F6[Fase 6<br/>estrazioni dal tennis una per volta,<br/>sotto le impronte]
  F6 --> M[Menu unico multisport<br/>quando lo decide l'utente]
```

## 10. Risposte alle domande di architettura

| # | Domanda | Risposta |
|---|---|---|
| 19 | Moduli condivisi davvero giustificati | trasporto, pairing, vita del collegamento, schermo acceso, acquisizione e normalizzazione, orologio, contratti, primitive, sessione, tuning, replay, telemetria; presentazione «foglia». Non: fisica, regole, AI, esiti |
| 20 | File del tennis da non toccare | elenco in `MULTISPORT_AUDIT.md` §8 (motore, gameplay, protocollo del telefono, registro, infrastruttura dei test) |
| 21 | Branch, worktree, agenti | §9 |
| 22 | Regressioni tra sport | ogni sport ha prove proprie; i contratti hanno prove di contratto; il tennis non dipende dalla piattaforma finché non si estrae con impronte; CI con le suite separate |
| 23 | Ordine d'implementazione | `MULTISPORT_ROADMAP.md` §3 e `SPORTS_COMPARISON.md` §4 |
| 24 | Strumenti di debug prima dei giochi | motion debugger, replay lab, calibration lab, registrazione etichettata (`MOTION_CONTROLLER_SPEC.md` §9) |
| 25 | Registrazione e replay | `SensorFrame` dalla pagina del controller (binario v2 in LAN), file JSON Lines con etichette della prova guidata, `replay.js` per rigiocare e confrontare configurazioni |
