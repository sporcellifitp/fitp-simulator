# A1 · Audit del lato TELEFONO (motion controller) · NATPF Simulator

- Repository: `/home/user/fitp-simulator`, branch locale `claude/vibrant-cerf-nvguw5` = `origin/natpf-simulator` @ `7714fbff`.
- Data dell'audit: 29/11/2026. Audit **in sola lettura**: nessun file del repository è stato modificato (verificato
  con `git status --short` vuoto dopo ogni prova).
- Ambito: pagina del telefono `site/tennis/racchetta.html` + `site/js/tennis/*` (moduli del telefono), app Android
  `natpf-android/app/src/main/java/it/natpf/racchetta/*`, documenti `docs/b66`, `b71`, `b74`, `b77`, `b35`,
  `NATPF_RACCHETTA_VIRTUALE.md`, `NATPF_DIAGNOSI_2026-10-23.md`, `NATPF_GESTI_E_LATENZA.md`, `PROJECT_MEMORY.md`.

**Legenda (usata in tutto il documento)**

| Etichetta | Significato |
| --- | --- |
| **[F]** FATTO | letto nel codice, con `file:riga` |
| **[D]** DICHIARATO | scritto in un documento o in un commento, non verificato nel codice o su un dispositivo |
| **[M]** MISURATO | numero con la sua fonte (registro citato in un documento, oppure misura fatta da me in questo contenitore) |
| **[I]** IPOTESI | mia deduzione o calcolo, non verificato |

**Cosa ho eseguito (sola lettura)**
- `node --test` su 14 file di prova del telefono (`b71-gesti`, `b74-assi`, `calibration-quick`, `calibration-replay`,
  `gesture-intent`, `gesture-training`, `gesture-v2`, `phone-keep`, `phone-stats`, `phone-touch-lock`, `sensori-nativi`,
  `session-28-10`, `swing-discard`, `swing-net`): **105/105 verdi** [M] (Node 22.23.5, questo contenitore).
- Uno script mio (durante l'audit fuori dal repository, ora in `docs/multisport/audit/strumenti/misura.mjs`), che rigioca i **campioni veri del 28/10**
  contenuti nel repository (`tools/test/session-28-10.data.mjs`, 5 finestre, 330 campioni) attraverso la catena del
  telefono (normalizzazione → filtro d'orientamento → rilevatore → messaggio) per misurare intervalli, dimensioni dei
  messaggi e ritmo del pacchetto binario. I risultati sono marcati [M-replay].

---

## 0. Sintesi (i punti che contano)

1. **Una sola API di movimento sul web**: `devicemotion` (`rotationRate`, `acceleration`, `accelerationIncludingGravity`).
   Nessun uso di `DeviceOrientationEvent`, né della Generic Sensor API (`Gyroscope`, `Accelerometer`…) [F: grep su `site/`
   e `natpf-tennis/src`, zero risultati]. L'orientamento lo calcola il codice con un filtro complementare suo
   (`face-tracker.js`). Nell'app Android i campioni vengono da `SensorManager` (accelerometro, accelerazione lineare,
   giroscopio) e imitano esattamente `devicemotion` di Chrome [F: `SensoriNativi.java:32-34`, `CampioniNativi.java:72-88`].
2. **Il riconoscimento del colpo è tutto sul telefono** (`swing-detect.js`): picco della velocità angolare |ω| con media
   mobile esponenziale (α 0,55), istante del picco interpolato a parabola sui campioni grezzi, soglie adattate al profilo
   personale. Al computer va un messaggio JSON `sw` (~380 byte, 4 copie) con l'istante del picco sull'orologio del
   telefono; il computer lo porta sul suo orologio con una sincronizzazione a RTT minimo [F, M-replay].
3. **60 Hz ovunque, per scelta**: browser (timer di Chrome) e app (griglia di 16 667 µs con 4 ms di tolleranza). Misurato:
   59,9 Hz di mediana, p95 16,9 ms (sessione del 23/10, n = 81 colpi) [M: `NATPF_DIAGNOSI_2026-10-23.md:46`]. Tutte le
   soglie sono tarate a 60 Hz; la «fase B» a 200 Hz non è stata fatta [D: `docs/b71/sensori.md:114`].
4. **Assi del giroscopio**: Chrome su Android manda `rotationRate` con α=x, β=y, γ=z, mentre il codice integra con l'ordine
   W3C (α=z, β=x, γ=y). Verificato sui dati veri (errore sulla gravità 5,2° contro 20,7°) [M: `docs/b74/verifica-assi.md:9-13`].
   Dal B77 il telefono Android riordina **solo dopo** un `cfg` con `ax: 1` dal gioco NATPF [F: `motion-sign.js:60-83`,
   `racchetta.js:865-873`]. Le soglie dei tipi di colpo e del verso **sono state tarate sui numeri sbagliati** e non sono
   state ritarate (tranne una regola del pallonetto) [D: `verifica-assi.md:24-29`, `b77/riconoscimento.md:9-12`].
   iPhone: ordine **mai verificato** (nessun campione grezzo) [D: `verifica-assi.md:15-17`].
5. **Segni**: l'accelerazione di Safari su iPhone ha il segno opposto ad Android; il telefono la porta al segno di Android
   con un valore iniziale dalla piattaforma + voti dei tocchi [F: `motion-sign.js:13-38`]. In tutto esistono **almeno sei
   meccanismi indipendenti** di inversione di segno/verso (piattaforma, voti dei tocchi, voti del rilevatore, primo gesto
   della calibrazione, comando `invert`, flag `sg` del messaggio) più quello del computer (`phoneSign`) (§3.6).
6. **Mano destra/sinistra**: mappatura **deterministica e in un punto solo** sul computer (`strokeSide(dir, hand)`,
   `natpf_phone_racket.js:443`). Il telefono manda il verso assoluto del gesto (+1 da destra a sinistra), la mano cambia
   solo l'ordine dei gesti di calibrazione e le scritte [F: `calibration.js:16-23`, `racchetta.js:135-136`, `331`].
7. **Calibrazione rapida (di base)**: attesa 1,5 s → telefono fermo ≥ 600 ms (deriva, rumore p90, gravità) → 1 dritto + 1
   rovescio → profilo (colpo tipico, asse, soglie, riferimenti del piatto). Saltabile: «profilo semplice» con soglie fisse
   (on 70 °/s, picco 120 °/s) [F: `calibration.js:38-74`, `212-260`, `325-330`].
8. **Pacchetto binario da 52 byte** (rot, acc, accG float32 + t float64 + seq) solo in LAN, dichiarato a 40 Hz ma che con
   campioni a 60 Hz esce a **~30 Hz** (un campione su due) [F: `sensor-packet.js:2`, `racchetta.js:777-780`; M-replay: 33
   pacchetti su 66 campioni in 1,08 s]. Serve **solo alla presentazione** sul computer (`racket-motion.js:1`).
9. **Schermo spento / pagina nascosta**: nessun browser dà i sensori a pagina nascosta [D: `PROJECT_MEMORY.md:279`]. La
   pagina usa Wake Lock con riprova, velo «tocca per riprendere», avvisi; l'app tiene lo schermo acceso, si fissa
   («Fissa app») e lo riaccende da sola se viene spento giocando (max 2 volte in 20 s) [F: `phone-keep.js`,
   `MainActivity.java:155`, `RisveglioSchermo.java:14-15`].
10. **Riusabile per altri sport**: acquisizione (web+app), normalizzazione di segni/assi/unità/tempi, sincronizzazione degli
    orologi, trasporto, passo «fermo» (deriva/rumore/gravità), filtro d'orientamento, nucleo del rilevatore di picco.
    **Specifico del tennis**: semantica del verso (dritto/rovescio), piano di calibrazione L/R, preparazione e rientro,
    gesti verticali (pallonetto/tagliato/palla corta), classificatore `gesture-intent`, campi del messaggio `sw` (§7).
11. **Fragilità principali**: ~150 costanti euristiche tarate su poche sessioni di un solo modello Android più la fiera
    (nessuna verità di riferimento sulle intenzioni); taratura fatta con assi sbagliati; 60 Hz e fondo scala vicini ai picchi
    del tennis (1800 °/s registrati, saturazione dell'accelerometro nel 97% delle partite); `racchetta.js` monolitico (1189
    righe, stato globale, DOM) (§8).

---

## 1. Percorso completo del dato

### 1.1 Schema della catena

```
                         WEB (Chrome Android / Safari iOS)                       APP ANDROID (NATPF Racchetta ≥ 1.0.5)
 sensore ─► Chromium/WebKit ─► evento devicemotion (~60 Hz)            SensorManager: ACC + LINEAR_ACC + GYRO @16 667 µs
            e.timeStamp = istante dell'evento                           thread "natpf-sensori" (priorità DISPLAY)
                    │                                                   evento GYRO → campione (acc "ultimo valore")
                    │                                                   griglia 60 Hz (±4 ms) → buffer 600 campioni
                    │                                                   istante = SensorEvent.timestamp (elapsedRealtime)
                    │                                                   valori arrotondati a 0,1 (come Chromium)
                    │                                                          │ Bridge.campioni() ogni 16 ms (testo)
                    ▼                                                          ▼
   sampleFromMotion(e, e.timeStamp)                          parseBatch → clock.toPage (+ shift = ritardo del browser)
   {t ms, rot [α,β,γ] °/s, acc m/s², accG m/s²}               (usato SOLO dopo la prova incrociata con devicemotion)
                    └───────────────────────┬──────────────────────────────────────┘
                                            ▼
            feedSample(raw)  ── racchetta.js:770
              ├─ normalizeSample: segno acc (iPhone −1), ordine rot (Android + cfg ax:1)   motion-sign.js:91
              ├─ misure (buchi, saturazione) ─ phone-stats.js
              ├─ [LAN] pacchetto binario 52 B (≥25 ms tra due → ~30 Hz) ─ sensor-packet.js
              ├─ [diag] flusso grezzo «rs» per campione
              ├─ face-tracker.feed: quaternione telefono→posa di riposo (Mahony kp 2,2) → «fo» (yaw/pitch/roll)
              ├─ [internet, senza piatto] «sm» giroscopio JSON 30 Hz
              ├─ swing-detect.feed: |ω−deriva| → EMA α 0,55 → soglie on/minPeak → picco (parabola) → fire
              │      └─ evento 'swing' → + piatto all'impatto, verso verticale, forma del colpo (stroke-shape)
              │             └─ swingMessage → «sw» JSON ~380 B: 3 copie sulla strada veloce + 1 sull'affidabile
              └─ calibration.tick (solo durante la calibrazione)
```

### 1.2 Sorgente e API

| Percorso | API | Dove | Etichetta |
| --- | --- | --- | --- |
| Browser | `window.addEventListener('devicemotion', onMotion)` | `racchetta.js:738`, `759-765` | [F] |
| Browser | `DeviceOrientationEvent`, Generic Sensor API | **non usate** (grep vuoto) | [F] |
| App Android | `SensorManager.registerListener` su `TYPE_ACCELEROMETER`, `TYPE_LINEAR_ACCELERATION`, `TYPE_GYROSCOPE` con periodo `PERIODO_US` = 16 667 µs, `HandlerThread` a `THREAD_PRIORITY_DISPLAY` | `SensoriNativi.java:32-34`, `66-82`; `CampioniNativi.java:40` | [F] |
| App → pagina | ponte `window.NATPFApp` (`@JavascriptInterface`): `sensoriVersione`, `sensoriAvvia`, `sensoriFerma`, `campioni`, `orologio`, `infoSensori`, `inUso` | `MainActivity.java:466-488` | [F] |
| Pagina ← app | il ponte vale solo se ha tutti i metodi e `sensoriVersione() === 1` | `sensori-nativi.js:101-106` | [F] |

Estrazione del campione dal browser [F: `swing-detect.js:549-558`]: `rot = [r.alpha, r.beta, r.gamma]`,
`acc = [a.x, a.y, a.z]`, `accG = [g.x, g.y, g.z]`; ogni vettore è `null` se un componente non è un numero finito.

Nell'app un campione nasce a ogni evento del **giroscopio** con gli **ultimi valori** ricevuti di accelerometro e
accelerazione lineare (sample-and-hold); senza accelerometro ancora arrivato il campione non nasce; senza accelerazione
lineare i campi restano vuoti [F: `CampioniNativi.java:72-88`, `91-105`; `SensoriNativi.java:91-100`].

### 1.3 Timestamp e orologi

| Punto | Orologio | Dettaglio | Etichetta |
| --- | --- | --- | --- |
| Campione dal browser | `e.timeStamp` (istante dell'evento, stesso origine di `performance.now()`), con ripiego `performance.now()` se 0 | `racchetta.js:760` («istante dell'evento, non della lettura») | [F] |
| Età della lettura nel browser | l'evento arriva dopo la lettura del sensore: «stimati 8–15 ms» | `sensori-nativi.js:18-19`; `docs/b71/sensori.md:109-111` | [D] (stima non misurata) |
| Chrome legge i sensori | «con un timer a 60 Hz sul thread della pagina» | `sensori-nativi.js:4-5` | [D] |
| Campione dall'app | `SensorEvent.timestamp` (ns) → µs; se dista > 2 s da `elapsedRealtimeNanos()` si usa l'ora d'arrivo | `CampioniNativi.java:46`, `111-114`; `SensoriNativi.java:97` | [F] |
| App → pagina | offset = (a+z)/2 − `orologio()`, scelto sulla lettura con andata/ritorno più breve fra 5 (poi 3), rifatto ogni 5 s e al ritorno in primo piano | `sensori-nativi.js:128-147`, `NATIVI.orologioMs` `:83`, `visible()` `:480` | [F] |
| Allineamento app ↔ browser | ai campioni dell'app si **somma** `shift` = ritardo del browser misurato dalla prova (mediana dei blocchi, cercato 0–40 ms), così i colpi restano sull'istante «del browser», su cui sono tarate le finestre del tempo | `sensori-nativi.js:275-277`, `308-314`, `421`; `stimaRitardo` `:167-196` | [F] |
| Campioni nel futuro | oltre 100 ms nel futuro: si riallinea l'orologio, se non basta il campione si butta | `sensori-nativi.js:298-302`, `NATIVI.futuroMs` `:92` | [F] |
| Rilevatore | lavora **sul tempo dei campioni**; scarta campioni non crescenti; `dt` limitato a 1–60 ms; buco > 140 ms azzera il gesto | `swing-detect.js:252-254` | [F] |
| Telefono → computer | il computer manda `dp {d}` ogni 1 s, il telefono risponde `dq {d, p: performance.now()}` | `link.js:216`; `racchetta.js:452` | [F] |
| Stima sul computer | ultimi 12 scambi, si usa quello con l'RTT minimo (RTT < 2000 ms); `toLocal(t) = t − off` | `pairing.js:76-88` | [F] |
| Istante del colpo sul computer | `phoneInputTime`: con orologio valido `clock.toLocal(pk)`; senza, `now − lat` (lat limitato a 0–400 ms); accettato se tra `now − 3 s` e `now + 40 ms` | `input-time.js:45-51`, `INPUT_TIME` `:3`; `link.js:248-253` | [F] |
| Pacchetto binario | `t` è sull'orologio del telefono e **non** viene convertito: il computer usa l'ora d'arrivo (`racketMotion.push(sample, performance.now())`) | `link.js:405`; `racket-motion.js:9-23` | [F] |

Coerenza [I]: nessun modello della deriva relativa degli orologi (solo offset, rinnovato da una finestra mobile di 12 s);
per le derive tipiche dei quarzi l'errore in 12 s è trascurabile rispetto alle finestre del colpo (decine di ms). Il
punto debole non è la deriva ma la natura dell'istante del browser (istante dell'evento, non della lettura).

### 1.4 Unità

| Grandezza | Unità nel codice | Fonte | Etichetta |
| --- | --- | --- | --- |
| `rot` | °/s (W3C `rotationRate`); nell'app rad/s × 180/π, arrotondato a 0,1 | `CampioniNativi.java:85`, `117-121`; `sensori-nativi.js:119-120` (decimi ÷ 10) | [F] |
| `acc`, `accG` | m/s²; nell'app decimi di m/s² | `CampioniNativi.java:82-84`; `parseBatch` | [F] |
| `t` | ms (app: µs ÷ 1000) | `sensori-nativi.js:117` | [F] |
| Pacchetto binario | float32 per i vettori, float64 per `t` | `sensor-packet.js:1`, `8-12` | [F] |
| Verifica delle unità del giroscopio su dati veri | fattore di scala 0,94–1,10 con l'ordine di Chrome (°/s giusti) | `docs/b74/verifica-assi.md:92-94` | [M] |
| `DeviceMotionEvent.interval` | ms; «Safari vecchio in secondi» gestito solo nelle misure | `phone-stats.js:20`, `37` | [F] |

### 1.5 Assi, segni e orientamento dello schermo

**Lo schermo non entra.** `devicemotion` è nel riferimento del dispositivo «qualunque sia l'orientamento dello schermo»
[D: `face-tracker.js:13`]; il codice **non** legge `screen.orientation.angle` né `window.orientation` per riordinare gli
assi [F: grep, l'unico uso di `screen.orientation` è il blocco in verticale `racchetta.js:917` e il campo diagnostico
`or` `racchetta.js:697`]. Il rilevatore non si ferma in orizzontale [F: `racchetta.js:913-916`]; se la pagina gira compare
un avviso per 3 s [F: `racchetta.js:923-930`].

**Riferimento del gesto = posa di riposo + gravità**, non gli assi del telefono: la gravità del passo «fermo» dà l'alto,
il dorso proiettato in orizzontale dà l'avanti [F: `face-tracker.js:93-104`]; verso, piano e salita si misurano rispetto
alla verticale, «così la forma non dipende da come si tiene il telefono» [D: `stroke-shape.js:3-4`].

**Catena di normalizzazione** [F: `motion-sign.js:85-96`, `racchetta.js:770-773`]:

| Passo | Android Chrome / app | iPhone / iPad (Safari) | Dove |
| --- | --- | --- | --- |
| `rot` grezza | `[α, β, γ] = [ω_x, ω_y, ω_z]` | W3C `[ω_z, ω_x, ω_y]` (presunto) | [M] Android: `verifica-assi.md:9-13`; [D] iPhone non verificato `:14-16` |
| Ordine del codice | W3C `[ω_z, ω_x, ω_y]` | idem | `face-tracker.js:111-112` |
| Riordino | `[r2, r0, r1]` **solo** se Android **e** il gioco ha mandato `cfg ax:1` | mai | `motion-sign.js:66`, `85`; `racchetta.js:79-81`, `469` |
| Segno di `acc`/`accG` | Android: +9,8 sull'asse in alto da fermo | opposto: si nega (prior −1 dalla UA, confermato da ≥ 4 tocchi concordi all'80%) | `motion-sign.js:13-38`; `racchetta.js:70`, `1036-1046` |
| Riconoscimento del sistema | `/Android/` nella UA o `userAgentData.platform` | `/iPhone|iPad|iPod/` o `Macintosh` con `maxTouchPoints > 1` | `motion-sign.js:16-20`, `64` |

Note [F]: il riordino non tocca i campioni grezzi usati per misure, prova app/browser e flusso `rs`
(`racchetta.js:768-769`, `787`); il gioco del sito (`site/tennis/index.html`) non manda `cfg`, quindi con lui un Android
resta nell'ordine sbagliato [D: `motion-sign.js:55-59`]. Il profilo salvato si riusa solo con lo stesso segno e lo stesso
ordine [F: `racchetta.js:745`].

Peso dell'errore di ordine [M, dati veri 28–29/10, `verifica-assi.md:24-29`]: errore dell'alto del filtro dopo un colpo
31,1° → 2,6° (mediana) correggendo; ma cambia il tipo di colpo nel 50–58% dei colpi e il verso nel 10% (calibrato) / 42%
(profilo semplice). Gli usi «di fisica» (9 sul telefono) sono elencati in `verifica-assi.md:107-126`; modulo |ω|, soglie e
prodotti tra rotazioni sono invarianti all'ordine [D: stesso documento, «(c)»].

### 1.6 Filtri, smoothing e ritardo introdotto

| Filtro | Tipo e costanti | Dove | Ritardo |
| --- | --- | --- | --- |
| Deriva del giroscopio | media della finestra «fermo», accettata solo se ‖media‖ ≤ 1,5 °/s, altrimenti 0 | `swing-detect.js:42-44`, `359-362` | nessuno |
| Modulo |ω| | `len(rot − bias)`; senza giroscopio `len(acc) × 30` | `swing-detect.js:261-262` | nessuno |
| Media mobile esponenziale | `sm += (mag − sm) × 0,55` | `swing-detect.js:26`, `263` | [I] ritardo di gruppo (1−α)/α ≈ 0,82 campioni ≈ 13,6 ms a 60 Hz; il commento dice «circa 1 campione» [D: `swing-detect.js:4`] |
| Istante del picco | parabola sui 3 campioni grezzi attorno al massimo (offset ±0,5 campioni; valore al vertice ≤ +15%), usata se entro 60 ms dal picco della media | `swing-detect.js:203-205`, `309-317`, `402` | **toglie** il ritardo dell'EMA dall'istante |
| Decisione «colpo partito» | velocità grezza < 88% del picco, o 2 campioni in calo sotto il 97%, o media < 90% del picco, o 40 ms senza nuovo massimo | `swing-detect.js:38-39`, `25`, `330-331` | [M] picco → decisione: p50 31 ms, p90 39, p99 49 (n = 81, 23/10) `NATPF_DIAGNOSI_2026-10-23.md:47`; ~24 ms in prova, 17–42 ms su registrazioni vere `NATPF_GESTI_E_LATENZA.md:211`; [M-replay] 18–56 ms su 6 colpi del 28/10 |
| Orientamento | integrazione del quaternione + correzione con la gravità (stile Mahony, `kp` 2,2 /s) solo se \|‖a‖−9,81\| < 1,8, ‖acc lineare‖ < 1,5 e rate < 120 °/s | `face-tracker.js:29-30`, `107-123` | [I] costante di tempo dell'inclinazione ~1/kp ≈ 0,45 s, attiva solo da quasi fermi |
| Posa «pronto» (imbardata) | segue il telefono fermo (< 25 °/s) dopo `quietHold`, con costante `relax`; sul telefono override 400 ms / 2,5 s | `face-tracker.js:31-33`, `126`; `racchetta.js:66` | voluto lento |
| Frequenza stimata | EMA 0,05 sull'intervallo (limitato a 200 ms) | `racchetta.js:782` | solo diagnostica |
| Prova app/browser | ricampionamento a 5 ms, correlazione su spostamenti 0–40 ms | `sensori-nativi.js:149-196` | solo all'avvio |

Latenza della consegna [M]: LAN p50 6 ms, p90 9,4, p99 17,7; totale picco → computer p50 38 ms, p90 47
(`NATPF_DIAGNOSI_2026-10-23.md:49-50`); RTT 19 ms (`NATPF_GESTI_E_LATENZA.md:27`).

### 1.7 Feature calcolate sul telefono

[F: `swing-detect.js:298-322`, `373-447`; `face-tracker.js`; `stroke-shape.js`; `gesture-intent.js`]

| Feature | Definizione | Uso |
| --- | --- | --- |
| `peak` | massimo della media mobile (°/s) | soglie, forza |
| `rawPeak` (`vr`) | vertice della parabola sui grezzi | forza sul computer |
| `peakT` | istante interpolato del picco (ms, orologio del telefono) | **istante dell'impatto** |
| `angle` (`an`) | ∫‖ω‖dt (gradi) | ampiezza minima |
| `turn` | ∫ ω·alto dt (gradi, + = antiorario visto dall'alto) | verso senza calibrazione |
| `axis`, `gravity` | asse di rotazione e gravità al picco (unitari) | verso, gesto verticale |
| `along` | asse · asse del profilo | verso con calibrazione |
| `lift` (`l`) | ∫ acc·ĝ dt / ∫‖acc‖dt × 1,6, in [−1, 1] | salita della mano |
| `features` | lift, tilt, twist, speed (picco/colpo tipico), duration, travel | classificatore del tipo |
| `power` (`p`) | 0,3 + 0,35 × picco/colpo tipico, in [0,3; 1] | forza |
| `dir`, `dirConf` (`vc`), `rawDir` (`vg`) | verso +1/−1/0, confidenza, verso prima del segno del rilevatore | lato del colpo |
| `face` (`fy/fp/fr`, `fh`) | piatto all'impatto rispetto alla posa più ferma 900–60 ms prima; direzione assoluta | mira |
| `head` (`he`) | (ω × normale del dorso)·alto | verso verticale del piatto |
| `shape` (`sh`) | piano, salita della testa, rollio sul manico, inclinazione, velocità testa (m/s), velocità mano (m/s) con racchetta virtuale di 0,45 m | tipo di colpo sul computer |
| `margin` (`mg`) | picco ÷ soglia superata | diagnostica |

### 1.8 Rilevamento del gesto sul telefono

Sì: **la decisione «c'è un colpo», l'istante, il verso, la forza e un tipo di colpo** si calcolano sul telefono
[F: `racchetta.js:884-901`]. Il computer riclassifica il tipo dalla forma (`natpf_stroke_intent.js`) e decide
dritto/rovescio con la mano [D: `verifica-assi.md:126`; F: `natpf_phone_racket.js:443`]. Macchina a stati in §5.

Filtri di contesto sul telefono prima dell'invio [F: `racchetta.js:886-889`]: si manda solo con sensori `ready`, senza
tutorial aperto, collegati, modalità movimento e fase `play`/`serve`/`toss`; altrimenti il gesto diventa uno «scarto»
diagnostico (`gx`, al più 8 al secondo, `racchetta.js:703-711`).

### 1.9 Impacchettamento dei messaggi

**Trasporto** [F]: WebRTC DataChannel. In LAN (`?lan=1`) due canali: `control` ordinato e affidabile (JSON, scarta in
silenzio oltre 64 KB in coda) e `motion` non ordinato con `maxRetransmits: 0` (binario + JSON «veloce», scarta oltre 2 KB
/ 16 KB in coda) [`lan-transport.js:19`, `44-46`]. Via internet PeerJS 1.5.4: connessione principale `reliable` +
seconda connessione `fast-…` con `reliable: false`, che «imposta solo ordered false» (quindi con ritrasmissioni)
[F: `racchetta.js:570-580`; D: commento `racchetta.js:558-561`, `link.js:12-15`].

#### 1.9.1 Pacchetto binario dei sensori (solo LAN) [F: `sensor-packet.js:1-13`]

| Byte | Tipo | Campo |
| --- | --- | --- |
| 0 | uint8 | magia `0x54` |
| 1 | uint8 | versione `1` |
| 2 | uint8 | bit presenti: 1 = rot, 2 = acc, 4 = accG |
| 3 | — | libero (0) |
| 4–7 | uint32 LE | numero di sequenza |
| 8–15 | float64 LE | `t` ms (orologio del telefono) |
| 16–27 | 3 × float32 LE | `rot` °/s (dopo la normalizzazione) |
| 28–39 | 3 × float32 LE | `acc` m/s² |
| 40–51 | 3 × float32 LE | `accG` m/s² |

Totale **52 byte**. Rifiutato se |rot| > 10 000 o |acc| > 2000 [F: `sensor-packet.js:7`]. Ritmo: «almeno 1000/40 = 25 ms
dopo l'ultimo inviato» [F: `racchetta.js:777`]; con campioni ogni 16,7 ms questo dà **un campione su due ≈ 30 Hz**, non
40 [I dal codice; M-replay: 33/66, 36/72, 30/60, 30/60, 36/72 pacchetti/campioni]. Uso sul computer: solo la racchetta a
schermo, «Presentation only: never generates contacts» [F: `racket-motion.js:1`].

#### 1.9.2 Messaggio del colpo `sw` [F: `swing-message.js:16-38`]

| Campo | Contenuto | Unità / intervallo |
| --- | --- | --- |
| `t` | `'sw'` | — |
| `p` | forza | 0,3–1 |
| `l` | salita della mano | −1…1 |
| `lob`, `slice`, `drop` | flag del tipo (dal telefono o dalla scelta con i tocchi) | bool |
| `dur` | durata del gesto | ms |
| `dir` | verso: +1 da destra a sinistra, −1 da sinistra a destra, 0 ignoto | — |
| `a`, `c` | mira e confidenza del classificatore del telefono | −1…1, 0…1 |
| `pk` | istante del picco | ms, orologio del telefono |
| `lat` | RTT/2 + (adesso − picco): ritardo stimato (ripiego) | ms |
| `v`, `vr` | picco (media mobile) e picco grezzo interpolato | °/s |
| `tw` | twist | — |
| `g`, `fy`, `fp`, `fr`, `fa` / `fu` | presa, piatto all'impatto (yaw, pitch, roll), mira dal piatto o «non credibile» | gradi, −1…1 |
| `sp` | velocità ÷ colpo tipico | — |
| `he` | verso verticale del piatto | −1…1 |
| `fh` | direzione assoluta del piatto | gradi |
| `an` | ampiezza | gradi |
| `sh` | [piano, salita, rollio, inclinazione, v testa, v mano] | −1…1 ×4, m/s ×2 |
| `sd`, `hd` | ms dal picco alla decisione; ms di attesa come preparazione | ms |
| `hz` | frequenza stimata | Hz |
| `n` | numero del colpo (per scartare le copie) | intero |
| `vt` | gesto verticale `up`/`down`/`v` | — |
| `sg` | −1 se verso e piatto sono stati girati dal voto del rilevatore | — |
| `mg`, `gw` | margine sulla soglia; buco più lungo nei campioni durante il gesto | —, ms |
| `vg`, `vc`, `sv` | verso grezzo, confidenza del verso, voti che hanno girato il segno | — |

Dimensione [M-replay]: **377–386 byte** in JSON (6 colpi veri del 28/10). Invio [F: `racchetta.js:898`]: una copia sul
percorso veloce subito, una sull'affidabile, altre due sul veloce a +8 ms e +24 ms; il computer tiene la prima e scarta le
altre con `n` (ultimi 64 numeri) [F: `link.js:239-253`]. Lettura e limiti sul computer: `parseSwingMessage`
(`swing-message.js:41-66`).

#### 1.9.3 Altri messaggi telefono → computer

| Tipo | Campi | Ritmo | Dove |
| --- | --- | --- | --- |
| `fo` | `k` istante, `y` yaw, `p` pitch, `r` roll (gradi) | LAN: a ogni campione (~60/s); internet: ≥ 33 ms (≈ 30/s) [I]; ~53 B [M] | `racchetta.js:797` |
| `sm` | `q` seq, `k`, `r` rotazione (°/s, 1 decimale) | 30 Hz, solo internet, solo senza piatto pronto e con `cfg mo` | `racchetta.js:802-804` |
| `rs` | `q`, `k`, `r` grezza, `a`, `g`, `o:'c'` se riordinata | a ogni campione, solo con `cfg diag`; ~100 B [M] | `racchetta.js:786-789` |
| `st` | `s` stato sensori, `b` deriva, `rtt`, `gp` presa, `hz`, `vis`, `wk` wake lock, `lk` blocco tocchi, `pm`, `in`, `sa` ms dall'ultimo campione, `bt/bc` batteria, B66/B71: `sq` [campioni, ms, buchi, buco max, intervallo, saturi acc, saturi rot, max acc, max rot], `lc`, `ap`, `sr` sorgente, `fs` fondo scala, `rp`, `tk`, `lg`, `cr` | ogni 1 s + a ogni cambio | `racchetta.js:673`, `680-690`, `713-723` |
| `dev` | `ua`, `wl`, `dm`, `or`, `sc`, `vr`, `as` segno, `nm`, `cd`, `ax`, `axp`, `av` | a ogni collegamento e cambio di segno/assi | `racchetta.js:697` |
| `pr` | preparazione: `dir`, `pk`, `v`, `a`, `lat` | a evento | `racchetta.js:904-907` |
| `toss` | `pk` | tocco al servizio | `racchetta.js:937`, `1016` |
| `gx` | gesto scartato: `r` motivo, `v`, `a`, `d`, `pk` | ≤ 8/s, solo diagnostica | `racchetta.js:704-711` |
| `sgn` | `d` segno del rilevatore, `v` voti | a evento | `racchetta.js:87` |
| `cal` | eventi della calibrazione | a evento | `racchetta.js:418`, `874` |
| `ping` / `dq` | `c` / `d, p` | 1 s / su richiesta | `racchetta.js:722`, `452` |

Computer → telefono, rilevanti per i sensori [F: `racchetta.js:451-502`]: `cfg {prep, net, sn, mo, diag, hand, lg, tut,
tv, ax}`, `ex {d}` verso atteso, `ph {ph, tr, txt}` fase, `pf {ref, refs, on, minPeak}` soglie dagli scambi di prova
(applicate solo al profilo semplice, `:491`), `cmd {c}` (`cal`, `retry`, `invert`, `skipGrip`, `free`, `skip`, `confirm`,
`relink`, `unlockTouch`), `dp` orologio, `hb` battito.

### 1.10 Banda [I, stima dal codice e dalle dimensioni misurate]

In LAN in partita: `fo` ~60 × 53 B + binario ~30 × 52 B ≈ 4,7 kB/s di carico utile, più `st`/`ping` al secondo e ~1,5 kB
per colpo (4 copie). Via internet `fo` scende a ~30/s e il binario non c'è.

---

## 2. Frequenze reali; web contro app; Android contro iOS

### 2.1 Numeri

| Misura | Valore | Fonte | Etichetta |
| --- | --- | --- | --- |
| Sensori, sessione 23/10 (Android, Chrome, LAN, n = 81 colpi) | 59,9 Hz mediana, p95 16,9 ms, nessun buco > 50 ms | `NATPF_DIAGNOSI_2026-10-23.md:46` | [M] |
| Sessione 22/10 | 59,9 Hz, p99 17,3 ms | `NATPF_RACCHETTA_VIRTUALE.md:247` | [M] |
| Finestre del 28/10 nel repository (330 campioni) | intervallo p50 16,7 ms, p95 16,9, min 13,0, max 20,3 | `tools/test/session-28-10.data.mjs`, mio replay | [M-replay] |
| Registrazioni del 28–29/10 | «60 Hz (16,7 ms), rotazione in multipli di 0,1 °/s» | `verifica-assi.md:58` | [M] |
| Fiera 18–19/11 (437 partite-telefono, Android 17 + Chrome 157 nell'app 1.0.4, LAN) | buco più lungo 100–300 ms in 137; 85 partite sotto 50 Hz; correlazione con i tocchi 0,87 (0,14 buchi/min senza tocchi, 15,9/min con > 50 tocchi) | `docs/b71/sensori.md:5-6`, `12` | [M] (dal registro, citato) |
| Fiera: schermi spenti | 36 buchi ≥ 1 s, tutti con lo schermo spento (23 + 30 spegnimenti, pause 5–8 s) | `docs/b71/sensori.md:13` | [M] |
| Saturazione dell'accelerometro | nel 97% delle partite, ~2,3 campioni per colpo; fondo scala «di solito ±8 g = 78,5 m/s²» | `docs/b71/sensori.md:14` | [M] / [D] il fondo scala |
| Fondo scala atteso dall'app | `fs ≈ [78.5, 2000]` (m/s², °/s) | `docs/b71/sensori.md:144` | [D] |
| Picchi del giroscopio registrati | «swing da 1800 °/s» (28/10) | `tools/test/session-28-10.test.mjs` (prova «preparazione alta»: `peak > 1500`) | [M] |
| App: ritmo | griglia 60 Hz anche con hardware a 104/200 Hz | `CampioniNativi.java:40`, `44`, `72-78`; `b71/sensori.md:23-27` | [F] progetto; **non misurato su un telefono vero** al B71 (`b71/sensori.md:103-105`) |
| Telefoni «a 30 Hz» | «alcuni iPhone e Android in risparmio energetico» | `NATPF_GESTI_E_LATENZA.md:186` | [D] senza fonte |
| iPhone | nessuna registrazione grezza | `verifica-assi.md:15-17`, `99` | — (sconosciuto) |

La frequenza è stimata e mandata al computer (`hz`, `racchetta.js:782`, `673`); le misure di buchi e saturazione sono in
`phone-stats.js:21-79` (buco = intervallo > 2 × periodo tipico e > 25 ms; saturazione = stesso valore ≥ 15 m/s² o ≥ 300 °/s
ripetuto in due campioni) [F].

### 2.2 Web contro app nativa

| Aspetto | Web (`devicemotion`) | App (`SensorManager`) |
| --- | --- | --- |
| Ritmo | timer di Chrome ~60 Hz [D] | 60 Hz per costruzione [F] |
| Istante | evento (dispatch), 8–15 ms dopo la lettura [D stima] | `SensorEvent.timestamp` + `shift` = ritardo del browser [F] |
| Thread della pagina fermo | **campioni persi** (buchi da ~200 ms con i tocchi) [M fiera] | **buffer** di 600 campioni (10 s), consegnati a lotti, nessuno perso [F `CampioniNativi.java:42`, `79`] |
| Sincronia acc/giro | come la dà Chromium [I] | acc «ultimo valore» al momento del giroscopio (sample-and-hold) [F] |
| Sottocampionamento | — | griglia senza filtro anti-alias se l'hardware va più veloce [F/I] |
| Attivazione | dopo la prova incrociata (gravità entro 0,5 m/s², rotazione correlazione ≥ 0,8, rapporto 0,8–1,25) | [F `sensori-nativi.js:13-17`, `74-80`, `202-267`] |
| Ripiego | — | `g`/`r` definitivi; `f` (0,5 s senza campioni) e `p` (ponte in errore) con ritorno all'app (attese 1 s → 5 min) [F `:85`, `:327-349`] |
| A pagina nascosta | nessun campione [D] | sensori spenti in `onPause` [F `MainActivity.java:643`] |
| Costo | — | ~60 chiamate al ponte al secondo, testo da analizzare; costo e batteria **non misurati** [D `b71/sensori.md:103-105`] |
| Verifica su telefono vero | sì (sessioni 22–29/10, fiera) | «Niente di tutto questo è provato su un telefono vero» nel codice [D `MainActivity.java:85`]; i registri del 21/11 mostrano però l'app in uso (118 partite cadute sul browser) [D `b77/sensori-app.md:10-12`] |

### 2.3 Android contro iOS

| Aspetto | Android (Chrome / WebView dell'app) | iOS (Safari) |
| --- | --- | --- |
| Permesso | nessuno | `DeviceMotionEvent.requestPermission()` chiamata **dentro il tocco** prima di ogni `await` [F `racchetta.js:729-735`]; di nuovo al «Riattiva i sensori» [F `:1133`, `1138`] |
| Contesto sicuro | richiesto: senza `isSecureContext` → «Serve https» [F `racchetta.js:733`, `753-757`] | idem |
| Nessun campione entro 1,5 s | «Sensori non disponibili» [F `racchetta.js:741`] | idem (copre anche permesso concesso ma eventi assenti) [I] |
| Segno dell'accelerazione | +9,8 verso l'alto | opposto → negato [F `motion-sign.js:16-20`; D causa: diagnostica 29/10, `motion-sign.js:6-7`] |
| Ordine della rotazione | x/y/z (riordinato con `ax:1`) | W3C presunto, **non verificato** [D] |
| Wake Lock | se offerto; stato −1 se no [F `phone-keep.js:14`, `40`] | dopo lo schermo spento serve un tocco per riprenderlo [D `phone-keep.js:68-69`] |
| Batteria | `navigator.getBattery` (Chrome) | non disponibile [D `racchetta.js:669`] |
| Blocco della rotazione | `screen.orientation.lock` dopo lo schermo intero; nell'app → `setRequestedOrientation` [F `MainActivity.java:95-99`, `466-469`] | [I] non disponibile in Safari: resta l'avviso |
| App nativa | sì | **no** |

---

## 3. Calibrazione

### 3.1 Passi e durate [F: `calibration.js`, `racchetta.js:133`, `842`]

Di base `preferences()` chiede `quick: true, gestural: true` [F `racchetta.js:133`] → **percorso rapido**:

| Passo | Cosa succede | Durata / condizione | Dove |
| --- | --- | --- | --- |
| Attesa iniziale (`lead`) | dopo «Ricalibra» o la richiesta del computer: chi ha toccato sta ancora prendendo il telefono | 1500 ms | `CAL.lead` `:57`; `racchetta.js:842-845` |
| «Fermo» | finestra scorrevole: mediana di ‖rot‖ ≤ 30 °/s e nessun campione > 90 °/s | ≥ 600 ms (`stillTime`) | `swing-detect.js:27-31`, `344-354` |
| → `settle` | deriva = media se ≤ 1,5 °/s; rumore = p90 di ‖rot − deriva‖, limitato a [1, 30] °/s (5 se mancano campioni); gravità = media unitaria dei campioni con \|‖g‖ − 9,81\| < 1,5 | — | `swing-detect.js:359-372` |
| Posa di riposo | il piatto parte dalla gravità e dalla deriva di questo passo | — | `racchetta.js:87`; `face-tracker.js:93-104` |
| Gesti | 1 dritto + 1 rovescio (`QUICK_PLAN` `['L','R']`, specchiato per il mancino); ogni gesto parte da fermo (quiete 600 ms il primo, 220 ms i successivi); gruppi entro 380 ms = un tentativo; fino a 3 tentativi | `CAL` `:38-74` | `:14-25`, `141-193`, `348-380` |
| Verifica (`review`) | almeno 1 riuscito per verso; i due versi non devono differire più di 3,5× | — | `:212-219` |
| Prova libera / conferma | il computer manda `free` / `confirm`; il profilo va in `sessionStorage` con segno e ordine degli assi | — | `:320`, `331`; `racchetta.js:856` |
| «Salta» | profilo semplice: deriva, rumore, gravità del passo fermo; `ref` 420, `on` 70, `minPeak` 120, `minAngle` 6, `refAngle` 30, nessun asse | subito | `:325-330` |

Percorso esteso (`quick: false`): passo «presa» (gravità lungo y per 400 ms, |g_y|/‖g‖ ≥ 0,72), 3+3 gesti (2 su 3 per
verso), poi 8 gesti speciali (slice, lob, drop ×2, lancio, battuta) [F `calibration.js:14`, `25-32`, `78`, `357-362`]. Non
è il percorso di base.

Durata complessiva: non misurata nei documenti per il percorso rapido. Il criterio scritto è «la calibrazione finisce
entro 10 s con il tremolio naturale della mano (simulato 15–25 °/s)» [D: `NATPF_RACCHETTA_VIRTUALE.md:210`]; con quattro
gesti «durava più di 8 s anche con gesti perfetti» [D: `calibration.js:4-5`]. [I] minimo teorico del rapido: 1,5 s + 0,6 s
+ 2 × (≥ 0,2–0,6 s quiete + gesto + 0,38 s di gruppo) ≈ 4 s.

### 3.2 Profilo prodotto [F: `calibration.js:220-256`]

`version` 4, `bias`, `noise`, `gravity`, `axis` (somma unitaria degli assi riusciti col loro segno), `ref` = mediana dei
picchi (≥ 60), `refs` per verso, `refAngle`, `rawRef`, `preparation` per verso, `minAngles` = mediana × 0,25 (≥ 2),
`on` = clamp(0,22 × base, 22, 180) poi (rapido) max(noise × 4, min(on, base × 0,18)), `minPeak` = clamp(0,36 × base, 35,
300) poi max(noise × 5, min(minPeak, base × 0,28)), `minAngle` 5 (2,5 «compatto»), `lobLift`, `templates`, `faceRef`,
`heads`, `rises`; `intentGate` acceso se la preparazione è quasi forte come il colpo (solo esteso). `base` = il più debole
dei due versi.

### 3.3 Rumore e deriva a riposo: numeri

| Dato | Valore | Fonte | Etichetta |
| --- | --- | --- | --- |
| Tremolio con il telefono fermo in mano | mediana 15 °/s; telefono che si muove 30–110 °/s (22/10) | `swing-detect.js:27-29` | [D] (da sessione) |
| Deriva nei tratti fermi | < 1,5 °/s; passo «fermo» in mano 8,7 °/s (22/10) | `swing-detect.js:42-44` | [D] |
| Deriva misurata nel passo «fermo» (sbagliata) vs tratti veramente fermi | [3,4; 6,8; 4,4] vs [−0,4; 0,5; 0,1] e [1,5; −0,1; −0,9] °/s; rumore 26 °/s | `NATPF_RACCHETTA_VIRTUALE.md:97-100` | [M] (citato) |
| Profilo vero del 28/10 nel repository | `noise: 30` (al limite superiore), `bias: [0,0,0]`, `ref: 1093`, `refs` 1011/1175 °/s, `on` 180, `minPeak` 283 | `tools/test/session-28-10.data.mjs:4` | [F] (dato) |

Il commento del codice dice che il giroscopio del browser «è già compensato» [D: `swing-detect.js:42-44`, `357`]; per
questo la deriva si toglie solo se piccola.

### 3.4 Impugnatura

- In gioco si usa **solo la presa verticale** («upright»); quella orizzontale «resta nel codice ma non si offre più»
  (`ALLOW_FLAT = false`) [F: `racchetta.js:58-62`, `816-818`].
- La presa **insegnata** (figura e testi) è «a racchetta» dal 09/11, con «palmo» e «martello» come rollback
  (`GRIP_STYLE`) [F: `grip-art.js:1-16`]. Il riconoscimento «non dipende dalla presa insegnata» [D: `grip-art.js:8`;
  `PROJECT_MEMORY.md:40`]: il riferimento è la posa del passo «fermo», «Any comfortable grip is a valid personal frame»
  [F: `calibration.js:117`].
- Telefono capovolto: se a riposo la cima è più di 30° sotto l'orizzontale la testa virtuale diventa l'altra estremità
  (`STROKE_FLIP` 0,5) [F: `stroke-shape.js:32-33`, `52`]; motivato con la presa a martello del 29/10 [D: `:48-51`].
- Il passo «presa» con il controllo del telefono in verticale esiste solo nel percorso esteso [F: `calibration.js:118`, `357-362`].
- Dati di prese diverse: con «telefono dritto nel pugno» l'asse del colpo è quasi orizzontale (coseno 0,29 con l'alto) e il
  verso dalla verticale non distingue i colpi [D: `swing-detect.js:74-77`; `verifica-assi.md:180-182`, `196-199`].

### 3.5 Mano destra / sinistra: mappatura

**Deterministica**, senza inversioni sparse legate alla mano:
- Il telefono misura il verso assoluto: `dir` +1 = da destra a sinistra, −1 = da sinistra a destra [F: `swing-detect.js:377`].
- La calibrazione chiede prima il dritto: per il mancino si specchia **solo l'ordine** del piano; l'asse imparato è sempre
  quello del gesto «L» [F: `calibration.js:16-23`, `160-167`, `83-87`]; la mano cambia «solo la scritta Dritto/Rovescio»
  [F: `racchetta.js:135-136`, `331`].
- Il computer traduce: `strokeSide(dir, hand)` = dritto se `dir === (hand === 'left' ? −1 : 1)` [F: `natpf_phone_racket.js:443`].
- Il cambio di mano sul telefono vuole due tocchi entro 4 s [F: `phone-screen.js:246-258`; `racchetta.js:947-954`].

### 3.6 Inversioni di segno: dove sono (qui sì, sparse)

| # | Meccanismo | Cosa inverte | Dove |
| --- | --- | --- | --- |
| 1 | Segno della piattaforma (iPhone −1) | `acc`, `accG` | `motion-sign.js:16-20`, `91-96` |
| 2 | Voti dei tocchi (≥ 4, ≥ 80%, ‖g‖ 7,5–12, \|g_y\| ≥ 5) | idem; se cambia si ricalibra | `motion-sign.js:28-36`; `racchetta.js:1036-1046`; `phone-screen.js:237-241` |
| 3 | Permutazione degli assi (B74/B77) | ordine di `rot` | `motion-sign.js:85` |
| 4 | Voti del rilevatore (solo profilo semplice, verso atteso dalla palla, colpi contrari da tutti e due i lati) | `absSign` del verso | `swing-detect.js:468-483` |
| 5 | Primo gesto di calibrazione al contrario per 3 volte di fila | `S.vsign` | `calibration.js:165-167`, `175` |
| 6 | Comando `invert` dal computer | asse, refs, faceRef, templates… | `calibration.js:345` |
| 7 | Flag `sg` nel messaggio | yaw e direzione del piatto | `swing-message.js:20-22` |
| 8 | Telefono capovolto (`STROKE_FLIP`) | estremità «testa» | `stroke-shape.js:52` |
| 9 | Computer: `phoneSign` | modelli di mira, salita, piatto | `natpf_phone_racket.js:1194-1195` |

Il codice stesso avverte che «due correzioni insieme si annullerebbero» (per questo il voto è spento negli scambi di
prova) [D: `swing-detect.js:465-467`].

---

## 4. Soglie e costanti rilevanti per il riconoscimento

Colonna «Giustificazione»: fonte citata nel commento o nel documento; «—» = nessuna misura citata (scelta di progetto o
taratura a mano).

### 4.1 Rilevatore `swing-detect.js` (`DEFAULTS`, righe 18-81)

| Costante | Riga | Valore | Unità | Uso | Giustificazione |
| --- | --- | --- | --- | --- | --- |
| `on` | 19 | 140 | °/s | inizio del gesto (prima del profilo) | — |
| `minPeak` | 20 | 230 | °/s | picco minimo | — |
| `minAngle` | 21 | 18 | ° | ampiezza minima | — |
| `minDur` / `maxDur` | 22-23 | 30 / 700 | ms | durata | — |
| `refractory` | 24 | 170 | ms | pausa contro i doppi picchi, **solo nello stesso verso** (`:295-296`) | — |
| `plateau` | 25 | 40 | ms | picco passato | — |
| `smooth` | 26 | 0,55 | — | peso EMA | — |
| `stillMax` / `stillPeak` / `stillTime` | 27-31 | 30 / 90 / 600 | °/s, °/s, ms | passo «fermo» | sessione 22/10 (mediana 15 vs 30–110) |
| `recover` / `quiet` / `gap` | 32 | 300 / 70 / 140 | ms | rientro; buco che azzera il gesto | — |
| `prepHold` / `prepMax` | 33-34 | 250 / 700 | ms | gesto trattenuto come preparazione | — |
| `recoverWindow` / `recoverStrong` | 35-36 | 600 ms / 1,2 | — | rientro nel verso opposto | — |
| `rawDrop` / `rawFall` | 38-39 | 0,88 / 0,97 | — | fine del picco sui grezzi | «nei colpi veri 30–50 ms prima» |
| `prepWeak` / `prepSlow` | 40-41 | 0,85 / 0,45 | — | preparazione | — |
| `biasMax` | 42 | 1,5 | °/s | deriva accettata | sessione 22/10 |
| `signVotes` / `signAgree` | 45-46 | 4 / 0,25 | — | segno invertito (profilo semplice) | — |
| `prepFollow` / `prepFollowExpected` | 47, 55 | 0,8 / 0,5 | — | colpo dopo la preparazione | fiera 18-19/11: 120 su 164 (73%) |
| `signNeed` | 58, 522 | 0 (≤ 50 da `cfg sn`) | voti | segno di fiera | fiera: segno girato in 74 partite su ~600 (`:473-474`) |
| `scaleOn` / `scaleMinPeak` / `scaleAngle` | 64 | 0,12 / 0,18 / 0,25 | × scala | soglie in gioco | 23/10 (143 vs 1105 °/s; 28/81 gesti < 200) |
| `playOn` / `playMinPeak` / `playMinAngle` | 65 | 25 / 45 / 4 | °/s, °/s, ° | minimi assoluti | — |
| `netOn` / `netMinPeak` / `netMinAngle` | 69 | 0,08 / 0,10 / 10 | ×, ×, ° | a rete | 08/11 (30 gesti 160–470 scartati; volée 10–29°) |
| `recoverMax` / `recoverLate` / `recoverLateWeak` | 70-72 | 650 / 900 ms / 0,7 | — | fine del rientro | — |
| `typicalKeep` / `typicalMin` | 73 | 8 / 3 | colpi | colpo tipico giocando (p75) | — |
| `weakRefMin` / `weakRefTurn` | 77 | 0,1 / 0,3 | coseno / rapporto | asse di calibrazione orizzontale | 28/10 (coseno 0,29) |
| `weakRef` / `afterWeak` | 80 | 0,6 / 2 | — | colpo vero dopo uno debole | — |
| `ref` di base | 83 | 600 | °/s | colpo tipico senza profilo | — |
| `classifySwingType` | 89-90 | slice: lift ≤ −0,65; lob: lift ≥ 0,7 (o `lobLift`) | — | tipo sul telefono | — |
| `VERTICAL` | 110 | maxAlong 0,45, maxAxisUp 0,6, minLift 0,25, minRef 0,25, nearRef 0,4, slowAxisUp 0,45, slowAlong 0,65, slowRef 0,15, slowPeak 100 °/s, slowAngle 15° | — | gesti verticali | 23/10 sera (palle corte/pallonetti mai riusciti) |
| `aroundVertical` | 133 | \|cos\| ≥ 0,5 | — | verso dalla verticale | — |
| `verticalTurn` | 141 | 0,6 (0,35 nel profilo semplice `:399`) | coseno | verso assoluto | — |
| `netTurn` | 152-155 | ≥ 4°, rapporto 0,2 | — | verso dal giro netto | — |
| `VERSE` | 165 | frac 0,35, ratio 0,6, disagree 0,6, axisConf 0,3, wholeConf 0,2 | — | verso attorno al picco + confidenza | fiera 18-19/11: 7542 colpi, 1 su 3 dalla parte opposta |
| Soglie dinamiche `thr()` | 237-240 | on = max(noise×4, min(on, ref×0,2)); minPeak = max(noise×5, min(minPeak, ref×0,28)); servizio ref×0,5 | °/s | — | — |
| Lift | 321, 375 | ‖g‖ > 5; fattore 1,6 | — | salita | — |
| Verso con asse | 377-379 | \|along\| > 0,25; conf = \|along\|/0,7 | — | — | — |
| Picco interpolato | 312-315, 402 | ±0,5 campioni, ≤ 115%, entro 60 ms | — | istante | — |
| Fine gesto | 332 | media < on × 0,6 (isteresi) o > maxDur | — | — | — |
| Quiete del rientro | 279 | media < on × 0,65 | — | — | — |
| Inversione / gesto nuovo | 288, 291, 295 | coseno < −0,3; > 1,3 × picco | — | — | — |
| Forza | 435 | 0,3 + 0,35 × picco/ref, in [0,3; 1] | — | `p` | «il proprio colpo tipico vale circa 0,65» |
| Voto del segno | 469 | speed ≥ 0,6 | — | — | — |
| Scarto diagnostico | 334 | picco ≥ max(minPeak × 0,6, 120) | °/s | `gx` | — |

### 4.2 Calibrazione `calibration.js` (`CAL`, righe 38-74, e formule)

| Costante | Riga | Valore | Unità | Giustificazione |
| --- | --- | --- | --- | --- |
| `low` (on, minPeak, minAngle) | 39 | 25 / 40 / 2,5 | °/s, °/s, ° | — |
| `small` | 40 | 90 (40 nel rapido e «compatto», `:153`) | °/s | — |
| `burst` | 41 | 380 | ms | — |
| `prepWait` / `prepPause` | 42-45 | 900 / 400 | ms | «il colpo arriva 0,5–0,6 s dopo», «~200 ms» |
| `maxTries` | 46 | 3 | — | — |
| `idleHint` / `settleHint` | 47, 59 | 7000 / 1500 | ms | — |
| `gripHold` / `flatStill` | 48-49 | 400 / 2000 | ms | — |
| `recovery` | 50 | 0,4 | × mediana | — |
| `settle` / `firstSettle` / `lead` | 53, 56-57 | 220 / 600 / 1500 | ms | sessione 29/10 |
| `quiet` | 58 | 50 (o noise × 3, o 0,3 × mediana) | °/s | — |
| `tremor` | 60 | 4 | ° | — |
| `homeFar` / `homeWeak` / `homeKeep` / `homeRest` | 61-64 | 0,35 / 0,75 / 2500 ms / 600 ms | — | — |
| `prefer` | 65 | 0,5 | — | — |
| `flipTrust` | 67 | 2 | volte | «telefoni con il segno opposto» |
| `vertical` / `netTurn` | 69-71 | 0,35 / 0,2 | — | audit 168/432 |
| `balance` | 72 | 3,5 | × | 23/10 (143 vs 1105 °/s) |
| `upright` | 78 | 0,72 | \|g_y\|/‖g‖ | — |
| `FEATURE_SCALE` | 34 | lift 0,35, tilt 0,25, twist 0,3, speed 0,5, duration 180, travel 0,6 | — | — |
| Profilo: `on`, `minPeak` | 227, 254-255 | 0,22/0,36 × base (22–180 / 35–300); rapido 0,18/0,28 × base | °/s | — |
| Profilo semplice | 328 | ref 420, on 70, minPeak 120, minAngle 6, refAngle 30 | °/s, ° | — |
| Avviso «movimento» | 115 | ≥ 500 ms tra due | ms | 22/10 (100 avvisi in 2,5 s) |

### 4.3 Orientamento e forma

| Costante | Dove | Valore | Giustificazione |
| --- | --- | --- | --- |
| `FACE.kp` | `face-tracker.js:30` | 2,2 /s | — |
| `quietRate` / `relax` / `quietHold` | `:31-33` | 25 °/s / 0,9 s / 150 ms (telefono: 2,5 s / 400 ms, `racchetta.js:66`) | — |
| `history` | `:34` | 1500 ms | — |
| `aimYaw` / `maxAimYaw` | `:35-36` | 40° / 80° | — |
| `baseFrom` / `baseTo` | `:37` | 900 / 60 ms | rigioco di 4 sessioni: dispersione dimezzata, direzioni > 60° da 36 a 11 (`:76-81`) [D] |
| `biasMax` | `:38` | 1,5 °/s | come il rilevatore |
| Porta della gravità | `:117` | \|‖a‖−9,81\| < 1,8; ‖lin‖ < 1,5; rate < 120 °/s | — |
| `STROKE_FLIP` | `stroke-shape.js:33` | 0,5 (30°) | 23/10 e 29/10 |
| `SHAPE` | `stroke-shape.js:34-40` | racket 0,45 m, planeMs 110, startFrom/To 420/50, impactMs 34, rollMs 60 | — |

### 4.4 Classificatore `gesture-intent.js`

| Costante | Riga | Valore |
| --- | --- | --- |
| pesi della distanza | 12 | [2,5; 2,7; 1,5; 0,55; 0,35; 0,25] |
| geometria minima dei modelli speciali | 22 | 0,18 |
| regole intuitive | 34-36 | lob lift > 0,58; slice lift < −0,58 o (tilt < −0,22 e \|twist\| > 0,45); drop tilt > 0,32, speed < 0,72, travel < 0,82 |
| accettazione del modello | 41 | distanza < 0,55 e (drive o margine > 0,065) |
| confidenza | 39, 41, 47 | 0,45 di base; 0,6 + margine − 0,5 × distanza in [0,3; 1]; 0,8 intuitiva |
| senza modelli | 43-45 | lift > 0,6 / < −0,5; tilt > 0,35, speed < 0,75, travel < 0,85 |
| mira | 50 | −dir × (0,4 + 0,15 × (travel − 1)) + twist × 1,6 |
| `TOWARD_FLOOR` | 56 | 0,4 |
| soglie dell'intenzione | 63-66 | servizio ref × 0,28; speciale ref × 0,28/0,4; normale max(prep × 1,2, ref × 0,5); rumore × 5 |

Nessuna di queste è giustificata da una misura nel codice; il B74 le elenca tra quelle «tarate sui risultati» con l'ordine
sbagliato degli assi [D: `verifica-assi.md:139-147`].

### 4.5 Segno, sorgente, misure, collegamento

| Costante | Dove | Valore | Giustificazione |
| --- | --- | --- | --- |
| `SIGN` | `motion-sign.js:13` | votes 4, agree 0,8, minY 5 m/s², g 7,5–12 m/s² | diagnostica 29/10 (iPhone 1/12 vs Android 7/8, 14/16) |
| `NATIVI` | `sensori-nativi.js:65-95` | ogniMs 16, intervallo 16,7, bloccoMs 1000, trattoMs 50, ritardoPasso 5, ritardoMax 40, ritardoCorr 0,8, tolG 0,5, fermoStd 1,5, g 7–12,5, minRot 15, minCorr 0,8, rapporto 0,8–1,25, maxNo 2, fermiMs 500, graziaMs 1500, orologioMs 5000, attese 1 s…5 min, stabileMs 60 s, ascoltoMs 100, verificaMs 400, verificaRitmo 0,6, bucoMs 100, frescoMs 150, futuroMs 100, ripresaMs 300, provaFermiMs 3000 | fiera 18-19/11 e 21/11 (118 partite) |
| `CampioniNativi` | `.java:38-46` | PERIODO_US 16 667, CAPIENZA 600, TOLLERANZA 4 ms, SCARTO_MAX 2 s | «come il timer di Chrome» |
| `SENSOR_HZ` / `SENSOR_BYTES` | `sensor-packet.js:2` | 40 Hz (effettivi ~30) / 52 B | — |
| `fo` | `racchetta.js:797` | ogni campione (LAN) / 33 ms (internet) | «toglie fino a 33 ms» |
| `sm` | `racchetta.js:802` | 30 Hz | — |
| copie del colpo | `racchetta.js:898` | +0, +8, +24 ms + affidabile | «0,1–0,9 s» di ritardo prima |
| nessun sensore | `racchetta.js:741` | 1500 ms | — |
| `KEEP` | `phone-keep.js:10` | riprove wake lock 1/2/4/8 s; sensori fermi dopo 1,5 s (+2 s di grazia) | diagnosi 23/10 §6 |
| `VEIL` | `phone-keep.js:73` | 1500 ms / 20 s | — |
| `BUCO`, `SAT`, `TOCCO` | `phone-stats.js:11-17` | 2× periodo e ≥ 25 ms; 15 m/s², 300 °/s; 16 | — |
| `LIFE` | `link-life.js:10` | tick 1 s, silenzio 10 s, ritardo 2,5 s | buchi della Wi-Fi di 5 s (B45.1) |
| `INPUT_TIME` | `input-time.js:3` | maxAge 0,8 s, presentationAge 3 s, futuro 40 ms, coda 8 | — |
| Orologio | `pairing.js:76-79` | 12 scambi, RTT < 2000 ms | — |
| `RisveglioSchermo` | `.java:14-15`; `MainActivity.java:147` | 2 riaccensioni in 20 s; 300 ms / 3000 ms / 1000 ms | fiera: 23 + 30 spegnimenti |

---

## 5. Isteresi, refractory, confidenza, stati, dati mancanti

### 5.1 Isteresi e pause [F]

- **Isteresi dell'inizio/fine**: il gesto inizia con la media ≥ `on` (`swing-detect.js:296`) e finisce con la media < 0,6 ×
  `on` o oltre `maxDur` (`:332`). Il rientro finisce con media < 0,65 × `on` per `quiet` 70 ms e almeno `recover` 300 ms dal
  colpo, o comunque dopo `recoverMax` 650 ms (`:279-286`).
- **Refractory**: 170 ms dopo un colpo, **solo nello stesso verso** (coseno > −0,3): il colpo che segue subito la
  preparazione nel verso opposto non è bloccato (`:293-296`).
- **Rientro** (non è un colpo): verso opposto entro 600 ms e più debole di 1,2 × il colpo, o entro 900 ms e sotto il 70%
  (`:420`). Un gesto molto più forte (≥ 2× dopo un colpo debole, o ≥ 1,2× nel verso opposto) interrompe il rientro
  (`:271-273`).
- **Preparazione trattenuta** (solo con `cfg prep`): un gesto debole (< 85% del colpo tipico) nel verso opposto a quello
  atteso aspetta 250 ms; se segue il gesto opposto era la preparazione, altrimenti vale come colpo (o come preparazione se
  < 45%) (`:448-457`, `256-259`, `486-489`).
- **Intent gate** (opzione «solo mentre tengo premuto»): fuori dal servizio, senza dito sul pulsante nessun gesto
  (`:287`; `racchetta.js:933-934`).

### 5.2 Confidenza

| Grandezza | Calcolo | Valore informativo |
| --- | --- | --- |
| `dirConf` → `vc` | \|along\|/0,7; 0,5 se dalla verticale; rapporto giro/percorso con `VERSE` (`swing-detect.js:379-399`, `176-187`) | con «Corretti» «satura vicino a 1 e non separa più i colpi giusti da quelli sbagliati» [D: `PROJECT_MEMORY.md:1817-1818`] |
| `confidence` → `c` | classificatore `gesture-intent.js:39-47` | in fiera «sempre 0,45, e non diceva niente» [D: `docs/b66/registro-sensori.md:45-46`] |
| `margin` → `mg` | picco/soglia | solo misura |
| Racchetta a schermo (computer) | 1 − età/180 ms, 0 oltre 150 ms | solo presentazione (`racket-motion.js:31`) |

### 5.3 Stati

| Macchina | Stati | Dove |
| --- | --- | --- |
| Rilevatore, fase | `ready` → `preparation` → `contact` → `follow` → `ready`; più `held` (preparazione trattenuta) e `recovering` | `swing-detect.js:194`, `247`, `297`, `275`, `502` |
| Rilevatore, modo | `run` / `still` / `off`; `training` (calibrazione) | `:207`, `513`, `532`, `543` |
| Calibrazione | `idle` → `still` → (`grip`) → `swings` → (`shots`) → `review` → `free` → `done`; `skip` | `calibration.js:82`, `118`, `236`, `263`, `320`, `327`, `331` |
| Sorgente dei sensori | `off` / `prova` / `nativi` / `browser` (+ motivo `g`/`r`/`f`/`p`) | `sensori-nativi.js:269-271` |
| Pagina, sensori | `off` / `cal` / `idle` / `ready` / `denied` / `insecure` / `nomotion` | `racchetta.js:94`, `749-758`; `phone-screen.js:118` |
| Collegamento | `off` / `connecting` / `on` / `lost` / `denied` | `racchetta.js:94`, `168` |

### 5.4 Dati mancanti e sensore assente [F]

- Componente non finito → vettore `null` (`swing-detect.js:551-557`); campione senza `rot` e senza `acc` ignorato
  (`racchetta.js:773`).
- **Senza giroscopio**: il modulo diventa ‖acc‖ × 30 «in scala simile» (`swing-detect.js:262`; `calibration.js:110`); il
  filtro d'orientamento integra zero e corregge solo con la gravità (`face-tracker.js:112`). L'app invece richiede i tre
  sensori, altrimenti protocollo 0 → browser (`SensoriNativi.java:38`; `MainActivity.java:475`).
- Campioni duplicati o all'indietro: scartati (`swing-detect.js:252`; `face-tracker.js:109`; app: `sensori-nativi.js:310-312`).
- Buco > 140 ms: gesto in corso azzerato (`swing-detect.js:253`); buco durante un gesto misurato e mandato (`gw`,
  `racchetta.js:892`).
- Nessun campione 1,5 s dopo «Attiva i sensori» → «Sensori non disponibili»; permesso negato → «Sensori negati»; senza
  https → «Serve https»; resta «Gioca con i tocchi» (`racchetta.js:741`, `749-758`, `935-942`).
- Sensori fermi a pagina visibile > 1,5 s (dopo 2 s di grazia) → avviso «Sensori fermi · Riattiva», poi «Ricarica la
  pagina» (`phone-keep.js:55-66`; `racchetta.js:1069-1078`).

---

## 6. Schermo bloccato, background, wake lock, rotazione

| Situazione | Web | App Android |
| --- | --- | --- |
| Schermo acceso | Wake Lock `screen`, ripreso al ritorno in primo piano, dopo un rilascio/rifiuto (1, 2, 4, 8 s) e a ogni tocco; stato mandato al computer (`wk` 1/0/−1) [F `phone-keep.js:13-49`; `racchetta.js:1030-1033`] | `FLAG_KEEP_SCREEN_ON` [F `MainActivity.java:155`] + Wi-Fi lock a bassa latenza in primo piano [F `:617-631`] |
| Pagina nascosta / schermo spento | nessun sensore [D `PROJECT_MEMORY.md:279`]; `visibilitychange` → `st` con `vis:0` subito (il computer mette in pausa) [F `racchetta.js:1020-1027`] | sensori spenti in `onPause`, riaccesi in `onResume` [F `MainActivity.java:634`, `643`] |
| Ritorno in primo piano | ping subito e 2 s per la risposta prima del controllo di vita; wake lock ripreso; velo «Tocca lo schermo per riprendere» se dopo 1,5 s mancano blocco o campioni (entro 20 s) [F `racchetta.js:1053-1062`; `phone-keep.js:73-96`] | riallineamento dell'orologio e ritorno ai sensori dell'app [F `sensori-nativi.js:480`] |
| Tasto di accensione premuto giocando | — | riaccensione automatica dopo 300 ms con wake lock `SCREEN_BRIGHT \| ACQUIRE_CAUSES_WAKEUP` per 3 s, wake lock parziale nel frattempo, solo se la pagina dice `inUso`, max 2 volte in 20 s; attività mostrata sopra il blocco [F `MainActivity.java:493-575`; `RisveglioSchermo.java`] |
| Uscita dall'app | `beforeunload` e voce di cronologia di guardia durante il blocco dei tocchi [F `phone-touch-lock.js:13-38`] | «Fissa app» (`startLockTask`) [F `MainActivity.java:608`] |
| Tocchi accidentali (B51) | velo che blocca i tocchi in partita; sblocco staff con due dita 3 s [F `phone-touch-lock.js:6-10`, `41-86`] | idem (pagina) |
| Rotazione | blocco in verticale dopo lo schermo intero; se gira, avviso 3 s e **il riconoscimento continua** (assi nel riferimento del dispositivo) [F `racchetta.js:913-930`] | `screenOrientation="portrait"` + `configChanges` (nessun riavvio dell'attività) + `lock()` dal ponte [F `AndroidManifest.xml`; `MainActivity.java:95-99`, `466-469`] |

Misure: «Pausa attesa: ~1 s invece di 5–8 s» con la riaccensione automatica [D: `docs/b71/sensori.md:46`]; tempo di
riaccensione da misurare sul telefono vero [D: `:135-138`].

---

## 7. Riuso per altri sport (ping pong, pickleball, golf, bowling)

### 7.1 Classificazione dei moduli

| Modulo | Riusabile | Note |
| --- | --- | --- |
| `sensori-nativi.js` + `SensoriNativi.java` / `CampioniNativi.java` | **sì** | acquisizione con istante vero, buffer, prova incrociata, ripiego. Va reso parametrico il ritmo (oggi 60 Hz fisso) |
| `sampleFromMotion` (`swing-detect.js:549-558`) | **sì** | da spostare in un modulo di acquisizione |
| `motion-sign.js` (segno, assi, piattaforma) | **sì** | è la normalizzazione multipiattaforma; serve chiudere la verifica iPhone |
| `phone-keep.js`, `phone-stats.js`, `phone-touch-lock.js` | **sì** | generici (schermo, sensori vivi, buchi, saturazione) |
| `sensor-packet.js` | **sì** | formato generico (rot/acc/accG + t + seq); oggi ~30 Hz e solo presentazione |
| `pairing.createClock` + `dp/dq`, `input-time.js`, `lan-transport.js`, `link-life.js` | **sì** | orologi, trasporto a due strade, controllo di vita |
| Passo «fermo» (`feedStill`/`settle`) | **sì** | deriva, rumore, gravità: base di ogni calibrazione |
| `face-tracker.js` (filtro + posa di riposo) | **sì, con cautela** | il concetto di «piatto» (−z del telefono) e la mira sono del tennis; il filtro è generico |
| Nucleo del rilevatore (|ω|, EMA, parabola, isteresi, refractory) | **sì, da estrarre** | oggi intrecciato con regole del tennis nella stessa funzione `feed`/`fire` |
| `stroke-shape.js` | parziale | piano, salita, inclinazione sono generici per gli sport con attrezzo; lunghezza 0,45 m e «testa» sono parametri |
| `calibration.js` | parziale | struttura a passi riusabile; piano L/R, gesti speciali, `balance` sono del tennis |
| `gesture-intent.js`, `classifySwingType`, `VERTICAL`, `shot-options.js` | **no** | tipi di colpo del tennis |
| Preparazione/rientro, `expectDir`, voto del segno dalla palla, `atNet` | **no** | dinamica del palleggio da fondo/rete |
| `swing-message.js` (campi `lob/slice/drop`, `fh`, `he`…) | **no** (schema) | serve un messaggio generico «evento di movimento» + estensioni per sport |
| `phone-screen.js`, `grip-art.js`, `racchetta.js` (UI) | **no** | interfaccia del tennis/della fiera |
| `controls.js`, `viewpoint.js`, `calibration-preview.js`, `sweet-spot.js`, `racket-motion.js` | — | moduli del **computer** (importati da `main.js`, `scene.js`, `link.js`), non del telefono |

### 7.2 Considerazioni per sport [I]

- **Ping pong / pickleball**: gesti più corti e di polso; a 60 Hz un colpo di 100–150 ms ha 6–9 campioni; la parabola
  aiuta l'istante, ma soglie in ms (`minDur` 30, `plateau` 40, `refractory` 170) e la logica di rientro vanno ritarate. Il
  verso dalla verticale funziona solo se il gesto gira attorno alla verticale (con presa «dritto nel pugno» non succedeva:
  `verifica-assi.md:196-199`).
- **Golf**: velocità angolari dell'avambraccio/polso probabilmente vicine o oltre il fondo scala dichiarato di 2000 °/s
  (già 1800 °/s nel tennis); serve la fase B ad alta frequenza, la rilevazione dell'apice del backswing e dell'impatto, e
  probabilmente il percorso nativo (niente buchi). Il putt è all'opposto: velocità bassissime, dove `noise × 5` e i minimi
  assoluti (`playMinPeak` 45 °/s) scarterebbero il gesto.
- **Bowling**: gesto a pendolo con rilascio; l'evento utile è il rilascio (accelerazione e cambio di presa), mentre il
  rilevatore attuale usa l'accelerazione solo per `lift` o in mancanza del giroscopio. La saturazione dell'accelerometro
  (97% delle partite di tennis) qui peserebbe di più.
- In tutti i casi la sicurezza del telefono in mano (lacci, custodia) non è affrontata dal codice.

---

## 8. Debito tecnico, rischi, punti fragili

| # | Gravità | Punto | Evidenza |
| --- | --- | --- | --- |
| 1 | Alta | **Taratura sugli assi sbagliati**: le soglie (b) di tipo e verso sono state tarate con l'ordine W3C applicato a dati Chrome; con «Corretti» (di base dal B77) cambiano 50–58% dei tipi e 42% dei versi (profilo semplice); ritarata solo la regola «pallonetto forte» | [D] `verifica-assi.md:24-29`, `258-262`; `b77/riconoscimento.md:9-12`, `PROJECT_MEMORY.md:1821-1822` |
| 2 | Alta | **iPhone non verificato** (ordine assi, ritmo, istante): nessun campione grezzo; il riconoscimento è tarato su Android | [D] `verifica-assi.md:15-17`, `287-289` |
| 3 | Alta | **Dati di taratura stretti e senza verità**: tutte le registrazioni grezze del 28–29/10 sono lo stesso telefono Android con Chrome 156; le intenzioni vere non sono nei registri | [D] `verifica-assi.md:56-58`, `291-292`; `NATPF_GESTI_E_LATENZA.md:177-179` |
| 4 | Alta (per altri sport) | **60 Hz fisso** e fondo scala: 16–30° di rotazione tra due campioni a 1000–1800 °/s; accelerometro saturo nel 97% delle partite; la fase B a 200 Hz «chiede gesti a tempo e ritaratura» | [D] `face-tracker.js:173-174`; [M] `b71/sensori.md:14`; [D] `PROJECT_MEMORY.md:1725-1726` |
| 5 | Media | **Troppi livelli di segno** (§3.6): difficile ragionare sulla polarità, rischio di doppie correzioni (ammesso nel codice) | [F] `swing-detect.js:465-467` |
| 6 | Media | **`racchetta.js` monolitico** (1189 righe): UI, collegamento, sensori, stand, lingua, tutorial; 74 dichiarazioni `let`/`const` a livello di modulo (grep), con decine di variabili di stato; integrazione non provabile in Node (solo e2e in browser) | [F] `racchetta.js:89-133`; `tools/e2e/*` |
| 7 | Media | **Istante del browser = istante dell'evento**, non della lettura; con l'app si **aggiunge di proposito** il ritardo del browser (`shift`) per non toccare le finestre del tempo: la precisione guadagnata non si usa | [F] `racchetta.js:760`; `sensori-nativi.js:275-277`; [D] `b71/sensori.md:109-111` |
| 8 | Media | **Euristiche numerose** (~150 costanti in §4), poche giustificate da una misura; regole aggiunte a strati (B17, B28, B71, B77) nella stessa funzione `fire` | [F] §4 |
| 9 | Media | **Configurazione condivisa mutata a runtime**: `setSignNeed` scrive `C.signNeed`; la calibrazione cambia `det.config.stillTime` | [F] `swing-detect.js:522`; `calibration.js:311` |
| 10 | Bassa | `SENSOR_HZ = 40` ma ~30 Hz effettivi (soglia ≥ 25 ms su campioni ogni 16,7 ms) | [F] `racchetta.js:777`; [M-replay] |
| 11 | Bassa | App: accelerazione «ultimo valore» (non allineata al giroscopio), sottocampionamento senza anti-alias, ~60 chiamate/s al ponte con analisi di testo: costo e batteria non misurati | [F] `CampioniNativi.java:72-88`; [D] `b71/sensori.md:103-105` |
| 12 | Bassa | Code piene: canale `control` scarta in silenzio oltre 64 KB; binario oltre 2 KB; JSON veloce oltre 16 KB | [F] `lan-transport.js:44-46` |
| 13 | Bassa | Profilo in `sessionStorage` (per scheda): una scheda nuova ricalibra | [F] `racchetta.js:33`, `742-746` |
| 14 | Bassa | Commenti con riferimenti di riga scaduti (es. `MainActivity.java:94` cita `racchetta.js:766-767`, oggi `917-921`); documenti B74 citano `racchetta.js:719` | [F] |
| 15 | Bassa | Il gioco del sito non manda `cfg`: con lui un Android resta con gli assi non corretti | [D] `motion-sign.js:55-59` |
| 16 | Info | Classificatore del telefono quasi non informativo in fiera (confidenza fissa 0,45); il tipo lo decide il computer | [D] `b66/registro-sensori.md:45-46` |
| 17 | Info | Funzioni dell'app dichiarate «non provate su un telefono vero» nel codice e nei documenti del B71/B77 (prova all'avvio, wake lock, costo del ponte) | [D] `MainActivity.java:85`; `b71/sensori.md:101-114`; `b77/sensori-app.md:26` |

---

## 9. Cosa verificare su dispositivi veri prima di generalizzare [I]

1. iPhone (Safari): registrazione grezza con la diagnostica (`cfg diag` → `rs`) per ordine degli assi, segno, ritmo e
   intervallo tra campioni.
2. Android con l'app: ritmo vero (`sq`, `lg`, `sr`, `fs`, `vs` nel registro), costo del ponte, saturazione del giroscopio
   con gesti veloci.
3. Una sessione con **sequenza nota** (colpo voluto) per ritarare con «Corretti» le soglie (b) indicate dal B74.
4. Prima di un secondo sport: separare acquisizione/normalizzazione/calibrazione di base/filtro/rilevatore generico dal
   classificatore del tennis, e decidere ritmo e fondo scala per sport.

---

## Appendice · Riproducibilità delle misure [M-replay]

Script `docs/multisport/audit/strumenti/misura.mjs` (copiato nel repository dopo l'audit; importa i moduli del
repository in sola lettura: `node docs/multisport/audit/strumenti/misura.mjs`). Uscita:

```
finestre 5 campioni 330
intervallo campioni ms: p50 16.7 p95 16.9 max 20.3 min 13
colpi 6 JSON sw byte: min 377 p50 383 max 386
detectMs (picco→fire) ms: 34,29.8,55.8,27.4,24.4,18.3
binari [finestra, campioni, pacchetti, s]: rovescioMatchPoint 66/33/1.08, preparazioneAlta 72/36/1.18,
  dritto 60/30/0.98, rovescio 60/30/0.98, pallonettoDritto 72/36/1.18
fo byte ~53 · rs byte ~100
```

Limiti: 5 finestre brevi di una sola sessione (Android, 28/10, profilo del 28/10, ordine degli assi «di prima», verso
atteso 0); i tempi sono quelli dei campioni, non del telefono.
