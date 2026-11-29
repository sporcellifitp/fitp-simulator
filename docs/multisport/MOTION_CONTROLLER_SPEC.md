# Specifica del motion controller (smartphone)

Data: 29/11/2026. Stato: specifica della piattaforma. Le parti marcate **FATTO ORA** sono implementate e provate in
`site/js/platform/` (non collegate al tennis); le altre sono **PROPOSTA**. Etichette delle fonti: [U] ufficiale
(organismo, specifica, codice sorgente del browser), [S] secondaria, [M] misurato nel tennis, [F] fatto nel codice,
[I] ipotesi, [DA MISURARE].

## 1. Sensori e API disponibili

| API / sorgente | Cosa dà | Frequenza | Limiti | Uso |
|---|---|---|---|---|
| `devicemotion` (W3C DeviceOrientation, Editor's Draft 18/11/2026) | `acceleration`, `accelerationIncludingGravity` m/s², `rotationRate` °/s, `interval` ms | **60 Hz** in Chrome (`kDefaultPumpFrequencyHz = 60`), Safari (`kMotionUpdateInterval = 1/60`), Firefox 154 (sceso da ~200) [U] | contesto sicuro (HTTPS); su iOS `DeviceMotionEvent.requestPermission()` dentro un gesto dell'utente; nessun evento a pagina nascosta o schermo bloccato; valori arrotondati a 0,1 [U] | sorgente di base, già usata dal tennis |
| `deviceorientation` | angoli α β γ | 60 Hz | **attenzione**: gli stessi nomi indicano altri assi rispetto a `rotationRate` [U]; deriva senza magnetometro | non usato; non serve |
| Generic Sensor API (`Gyroscope`, `RelativeOrientationSensor`…) | vettori e quaternioni | max 60 Hz [U] | solo Chromium; niente Safari né Firefox | non adottata: non dà più frequenza né iOS |
| App Android `SensorManager` (`TYPE_GYROSCOPE`, `TYPE_ACCELEROMETER`, `TYPE_LINEAR_ACCELERATION`) | stessi dati con istante vero (`SensorEvent.timestamp`, base `elapsedRealtimeNanos`) | fino a **200 Hz** senza permessi speciali da Android 12 [U]; l'app NATPF oggi campiona a 60 Hz per imitare Chrome [F] | sensori fermi in background; CDD: giroscopio ≥ 1000 °/s di fondo scala e ≥ 100 Hz [U] | via di uscita per gli sport che vogliono più frequenza (golf) |
| Magnetometro | nord | — | disturbato in casa e in fiera | escluso |

Correzione importante emersa dall'audit: la bozza attuale della specifica W3C definisce `rotationRate.alpha` come
velocità attorno all'asse **x** del dispositivo, `beta` attorno a y, `gamma` attorno a z [U]. È lo stesso ordine di Chrome
su Android, verificato sui campioni veri del 28–29/10 (`docs/b74/verifica-assi.md`) [M]. I commenti del tennis chiamano
«ordine W3C» l'ordine della specifica precedente (α = z): il codice del tennis integra in quell'ordine e corregge Android
con la voce «Assi: Corretti». **Safari su iPhone non è mai stato verificato** con campioni grezzi.

Requisiti di piattaforma:

- R-SEN-1: ogni sorgente si porta nel riferimento canonico del dispositivo (§3) con `gyroToDevice(rot, order)` e
  `accelToDevice(acc, sign)` (FATTO ORA). L'ordine e il segno **si verificano** sui dati con `scoreGyroOrder` (FATTO ORA)
  e la prova dei tocchi (`motion-sign.js`), mai per supposizione.
- R-SEN-2: la frequenza reale si misura in sessione (`hz`, buchi, intervallo p95) e va nel registro.
- R-SEN-3: saturazione segnata per campione (`QUALITY.SAT_GYRO`, `SAT_ACCEL`); le decisioni critiche (istante, verso,
  forza) si basano sul giroscopio, l'accelerazione serve per la forma (lezione del tennis: accelerometro saturo nel 97%
  delle partite senza effetti misurabili su tipo e lato) [M].
- R-SEN-4: permesso iOS chiesto dentro il primo tocco, prima di ogni `await` (come `racchetta.js:729-735`).
- R-SEN-5: nessun dato dei sensori a pagina nascosta: la sessione va in pausa subito (§8).

## 2. Contratti (riassunto)

Dettaglio in `MULTISPORT_ARCHITECTURE.md` §5 e nel codice `site/js/platform/motion-contracts.js`. Catena:
`SensorFrame` → (riferimenti, orientamento) → primitive → `GestureCandidate` → adattatore dello sport → `SportAction`
→ gameplay → `ControllerFeedback` al telefono. Ogni oggetto ha la versione `v = 1`.

```mermaid
flowchart LR
  classDef esiste fill:#dfe9df,stroke:#4a7a4a,color:#1a1a1a
  classDef fatto fill:#dde6f3,stroke:#3a5f95,color:#1a1a1a
  classDef proposta fill:#f6ead2,stroke:#a07a2a,color:#1a1a1a
  A[SensorFrame<br/>t, seq, gyro, accel, accelG,<br/>source, quality]:::fatto --> B[Riferimenti<br/>assi, segno, mano,<br/>base del giocatore]:::fatto
  B --> C[Orientamento<br/>filtro complementare]:::fatto
  B --> D1[Primitive fatte<br/>picco, pausa, inversione]:::fatto
  B --> D2[Primitive proposte<br/>pendolo, sequenza, rilascio,<br/>rotazione del polso, orientamento]:::proposta
  C --> D1
  C --> D2
  D1 --> E[GestureCandidate<br/>kind, phase, t,<br/>confidence, reasons, data]:::fatto
  D2 --> E
  E --> F[Adattatore dello sport<br/>regole del gesto]:::proposta
  F --> G[SportAction<br/>busta fatta, params dello sport]:::fatto
  G --> H[Gameplay<br/>fisica, regole, esito]:::proposta
  H --> I[ControllerFeedback<br/>status, error, hint, confirm]:::fatto
  I --> J[Telefono: testo, suono,<br/>vibrazione se c'è]:::proposta
  E -.-> K[(Telemetria e<br/>registrazione)]:::proposta
  G -.-> K
  T0[Sensori e acquisizione del tennis<br/>devicemotion, app Android, motion-sign]:::esiste --> A
```

Legenda: verde **esiste** (tennis), blu **fatto ora** (`site/js/platform/`, provato), ocra **proposta**.

## 3. Sistemi di coordinate

| Riferimento | Definizione | Dove |
|---|---|---|
| D · dispositivo | x verso la destra dello schermo, y verso la cima, z fuori dallo schermo. ω in °/s, positiva antioraria guardando dall'estremo positivo (regola della mano destra). Accelerazione col segno di Android: a riposo `accelG` punta in **alto** | `motion-frames.js` (FATTO ORA) |
| H · mano/attrezzo | come si tiene il telefono nello sport: asse lungo del telefono = manico (racchette, mazza), normale dello schermo = faccia | per sport (GDD §2) |
| P · giocatore | x = destra di chi gioca, y = alto (opposto alla gravità), z = **indietro** (verso chi gioca; l'avanti, verso il grande schermo, è −z). Terna destrorsa come D e come three.js: nella posa neutra con lo schermo verso chi gioca e la cima in alto P coincide con D | `playerBasis(gravità, avanti)` → `{ right, up, back, forward }` (FATTO ORA) |
| W · mondo del gioco | metri, y in alto, assi della scena dello sport; **sempre destrorso** (x destra di chi gioca, y alto, z verso chi gioca: l'obiettivo è a −z, come in `site/js/match/physics.js` dove chi gioca sta a z > 0) | per sport |
| S · sport | piano dello swing, linea di tiro, pista | per sport |

Proprietà verificate dalle prove (`tools/test/platform-frames.test.mjs`):

- la base del giocatore è ortonormale e destrorsa (`right × up = back`), con la gravità sull'asse y, e nella posa neutra
  la destra di chi gioca è +x del telefono; se «avanti» è quasi parallelo alla verticale (telefono steso) la base non
  esiste e si chiede un'altra posa. Nota: la terna «destra, alto, avanti» è sinistrorsa; la prima versione la imponeva
  destrorsa e rovesciava la destra: l'ha trovato la revisione indipendente del 29/11 ed è coperto da una prova;
- l'orientamento dello schermo non entra: `devicemotion` è sempre nel riferimento del dispositivo [U];
- **mano**: il mancino è una riflessione del piano sagittale (x → −x nel riferimento P). Vettori polari: `M·v`;
  velocità angolare (vettore assiale): `det(M)·M·ω = (ωx, −ωy, −ωz)`. Applicata due volte è l'identità; rispetta
  `M(ω × r) = (M_ass ω) × (M r)`. Il dritto del destrorso (+ωy) diventa −ωy per il mancino, il top spin (ωx) resta
  uguale. Una sola funzione (`forHand`), nessuna inversione sparsa (nel tennis ne esistono 9: audit A1 §3.6);
- l'ordine degli assi giusto è quello con l'errore più basso tra gravità prevista integrando il giroscopio e gravità
  misurata: sui campioni veri del 28/10 vince x,y,z su tutte e 5 le finestre (conferma del B74 con un altro metodo).

Strumento di visualizzazione (PROPOSTA, motion debugger §9): assi del telefono, gravità, avanti, base del giocatore,
orientamento neutro e direzione interpretata, in tempo reale e nel replay.

## 4. Calibrazione

### 4.1 Comune (tutti gli sport, obiettivo ≤ 10 s compresa la lettura)

| Passo | Cosa si misura | Primitiva | Criterio | Durata |
|---|---|---|---|---|
| Dispositivo | piattaforma, app sì/no, frequenza, segno dell'accelerazione, ordine degli assi | — (dai primi 2 s di campioni) | ordine con `scoreGyroOrder` quando c'è movimento; segno con i tocchi (`motion-sign.js`) | in sottofondo |
| Mano | destra o sinistra | tocco (doppio, come B46) | — | 1 tocco |
| Posa neutra | gravità (unitaria), avanti, deriva, rumore p90 | `still` (FATTO ORA): mediana ≤ 30 °/s, nessun campione > 90 °/s per 600 ms; deriva accettata solo ≤ 1,5 °/s | gravità con ‖g‖ entro 1,5 m/s² da 9,81 | ~1–2 s |
| Ampiezza naturale | 1–2 gesti di riferimento **dello sport** | quella dello sport | il profilo impara dai gesti veri durante il gioco | ≤ 6 s |

Regole dalla lezione del tennis: (1) nessuna schermata che blocca finché non si fa un gesto (decisione B28 allo stand);
(2) il gesto di calibrazione **non rappresenta** il gioco (143 °/s contro 1.005 °/s il 23/10) [M]: i riferimenti si
aggiornano con i gesti veri (mediane mobili) con pavimenti assoluti; (3) un profilo per sport (`CalibrationProfile.sports`),
la calibrazione di uno non tocca gli altri (provato); (4) ricalibrazione rapida in partita = solo la posa neutra (2 s),
dal telefono o dallo staff, senza riavviare la partita; (5) in fiera ogni visitatore riparte da zero.

### 4.2 Configurabile dal giocatore (o dallo staff)

Mano; orientamento del telefono (dato dalla posa neutra); posizione iniziale (posa neutra); inclinazione neutra
(gravità); impugnatura (solo testo e figura: il riconoscimento non deve dipendere dalla presa insegnata, come nel tennis);
ampiezza del movimento (`amplitude` 0,2–3); sensibilità (`sensitivity` 0,5–2); modalità semplificata per principianti
(soglie più larghe, aiuti di traiettoria, gesti ridotti). Valori risolti con `tuning.js`.

## 5. Filtri e qualità del segnale

| Filtro | Uso | Ritardo | Scelta |
|---|---|---|---|
| Media mobile esponenziale su ‖ω‖ (α 0,55) | decidere che il picco è passato | ~0,8 campioni (~13,6 ms a 60 Hz) [I] | si tiene; l'istante si prende dalla parabola sui campioni grezzi, quindi il ritardo non entra nell'istante [F] |
| Parabola sui 3 campioni attorno al massimo | istante sotto il campione | nessuno | si tiene (picco ±0,5 campioni, valore al vertice ≤ +15%) |
| Isteresi on/off (off = 0,6 × on) | inizio e fine del gesto | — | si tiene |
| Filtro complementare (Mahony, `kp` 2,2, correzione solo con ‖accG‖ ≈ g, ‖acc‖ < 1,5 m/s², ‖ω‖ < 120 °/s), integrazione col trapezio | orientamento | costante di tempo dell'inclinazione ~0,45 s, solo da fermi | FATTO ORA (`createOrientationFilter`): con il trapezio l'errore durante un gesto a 700 °/s resta < 2° (con il solo campione nuovo era 11,7°: errore trovato e corretto nelle prove) |
| Kalman / Madgwick | orientamento | — | non adottati: errori simili al Mahony (1,56° Kalman, 1,66° Madgwick, 1,59° Mahony) e Kalman ~3,4 volte più lento [U/P] |
| Soglie adattive al profilo | soglie in proporzione al proprio gesto tipico con minimi assoluti | — | si tiene (lezione del 23/10) |

Requisito R-FIL-1: ogni filtro nuovo arriva con una misura del ritardo e con un replay che mostri il guadagno; niente
complessità matematica senza misura.

## 6. Primitive e riconoscimento con confidenza

### 6.1 Primitive (ingressi, non colpi)

| Primitiva | Stato | Definizione | Sport |
|---|---|---|---|
| `still` | FATTO ORA | pausa/posa neutra con deriva, rumore, gravità | tutti (address del golf, posizione del bowling) |
| `angular-peak` | FATTO ORA | picco di ‖ω‖ con isteresi, ampiezza, durata, pausa contro i doppi picchi solo nello stesso verso, istante dalla parabola; rifiuti con motivo | tennis tavolo, pickleball, impatto del golf, rilascio del bowling |
| `reversal` | FATTO ORA | inversione del verso di ω·asse dopo un mezzo giro minimo; istante allo zero interpolato | fine del backswing (golf), apice del pendolo (bowling) |
| `orientation-hold` | PROPOSTA | orientamento entro una tolleranza per un tempo | mira, profondità del pickleball, address |
| `wrist-roll` | PROPOSTA | rotazione attorno all'asse lungo del telefono (y del dispositivo) | faccia della mazza, hook, spin laterale |
| `pendulum` | PROPOSTA | oscillazione attorno all'asse destra-sinistra con apici e passaggio dal basso | bowling, servizio dal basso |
| `swing-sequence` | PROPOSTA | address → backswing → inversione → downswing → impatto (ritorno all'angolo dell'address) → finish | golf |
| `release` | PROPOSTA | evento di rilascio virtuale (mai un lancio vero) | bowling |
| `short-linear`, `long-linear` | PROPOSTA | spostamento lineare breve/ampio dall'accelerazione lineare integrata a finestra | push, accompagnamento |

### 6.2 Regole contro i falsi positivi (comuni)

- Un'azione non nasce da una soglia superata una volta: servono picco **e** ampiezza **e** durata minima, isteresi per
  la fine, pausa contro i doppi picchi solo nello stesso verso (il gesto opposto subito dopo può essere il colpo vero
  dopo la preparazione: lezione ricorrente del tennis).
- Contesto dello sport (fase `ph`): fuori dalle fasi di gioco i candidati si registrano ma non diventano azioni.
- Buco nei campioni oltre 140 ms a metà gesto → `cancel` con motivo `gap`, mai un colpo inventato (provato).
- Ogni candidato ha `reasons` leggibili (es. `peak>=minPeak`, `angle<minAngle`, `gap`, `reversed`) e una `confidence`
  grezza che **va tarata su dati etichettati** prima di decidere con essa (nel tennis la confidenza saturava e non
  separava i colpi giusti: B77; la confidenza del classificatore del telefono era sempre 0,45 in fiera: B66).
- La telemetria registra accettati **e** rifiutati con il motivo: si deve poter spiegare perché un gesto è passato.

### 6.3 Caratterizzazione sui dati veri (FATTO ORA)

Sui campioni veri del 28/10 (`tools/test/session-28-10.data.mjs`, Android, 5 finestre, 330 campioni) il picco generico
con le soglie del profilo vero (on 180 °/s, picco minimo 283 °/s, ampiezza 38°) ritrova **tutti i 6 colpi** del
rilevatore del tennis con **lo stesso istante** (scarto < 1 ms) e **lo stesso picco** (scarto < 1%); non ritrova la
preparazione da 258 °/s (sotto soglia), che nel tennis è una regola specifica. Il picco generico non dipende dall'ordine
degli assi né dalla mano (usa ‖ω‖): stessa uscita con gli assi permutati (l'errore del B74) e con la riflessione.

## 7. Latenza

### 7.1 Punti di misura (timestamp)

| Punto | Orologio | Oggi nel tennis |
|---|---|---|
| T0 picco/evento del gesto | telefono (istante del campione) | `pk` [F] |
| T1 decisione della primitiva | telefono | `sd` = T1 − T0 [F] |
| T2 invio | telefono | implicito |
| T3 ricezione | computer | `receivedAt` [F] |
| T4 azione dello sport | computer | registro `rit` [F] |
| T5 aggiornamento del gameplay | computer | diagnostica |
| T6 fotogramma disegnato | computer | diagnostica `screen` |
| T7 fotone sullo schermo | — | **mai misurato** (serve video ad alta frequenza o la prova del ritardo dello schermo B50) |

Orologio telefono→computer: campione a RTT minimo tra gli ultimi 12 (stile NTP), come `pairing.js:76-89` [F]; deriva
misurata 11,9 ppm, residuo 0,8 ms [M].

### 7.2 Numeri di partenza e obiettivi

| Tratto | Misura del tennis | Obiettivo di progetto (da confermare con la baseline) |
|---|---|---|
| Quantizzazione del campionamento | ≤ 16,7 ms a 60 Hz [C] | 200 Hz con l'app per il golf, se la misura lo giustifica |
| Picco → decisione | p50 31, p90 39, p99 49 ms [M] | non peggiorare per gli sport rapidi; misurare per gesto corto |
| Consegna in LAN | p50 6, p90 9,4, p99 17,7 ms [M] | idem |
| Totale picco → computer | p50 38, p90 47 ms [M] | idem |
| Fine a fine (gesto → fotone) | non misurato | ≤ 75–100 ms per gli sport a palla in arrivo; oltre 75 ms peggiora la prestazione motoria [P: Waltemate 2016]; gli exergame tollerano fino a ~400 ms [P: Durnez 2022] |

Si riportano sempre mediana, p90, p95 e picchi peggiori, mai solo la media. Golf e bowling sono «a ritmo proprio»: la
latenza conta meno, la qualità della misura di più.

### 7.3 Frequenza dei pacchetti e banda

- Colpo/candidato critico: 1 copia affidabile + 3 copie veloci (0, 8, 24 ms, come il tennis) con deduplica per numero (misurato: con l'8% di
  perdite il p99 scende da 293 a 11 ms) [M simulato].
- Flusso dei campioni (binario v2, 56 byte) a frequenza piena solo in LAN; via internet decimato a 30 Hz. Banda stimata in
  LAN ~4–7 kB/s per telefono [I].
- Non aumentare la frequenza di trasmissione se non migliora la precisione misurata nel replay lab.

## 8. Robustezza, sessione e sicurezza d'uso

- Macchina a stati unica (`controller-session.js`, FATTO ORA) con: caduta dopo 10 s di silenzio vero; pausa immediata a
  pagina nascosta, dopo 300 ms per sensori fermi; ripresa solo con salute stabile 700 ms e conto di 2,4 s; azione
  interrotta consegnata allo sport che decide (punto rigiocato, swing annullato, lancio ripetuto).
- Schermo acceso: Wake Lock (iOS dalla 16.4; nelle web app installate dalla 18.4 [U]) ripreso a ogni ritorno visibile;
  app Android con «Fissa app» e schermo riacceso (non provato su telefono vero: da verificare).
- Rotazione dello schermo: indifferente per i sensori; blocco dell'orientamento dove esiste (non su iPhone [U]).
- Vibrazione: mai unico segnale (non esiste in Safari iOS [U]).
- **Sicurezza**: nessun gesto chiede di lanciare o lasciare il telefono; il rilascio del bowling è virtuale e le parole
  «lancia», «lascia» non compaiono nelle istruzioni; laccio da polso obbligatorio allo stand per golf e bowling (proposto
  anche per tennis tavolo e pickleball: decisione dell'utente, `AGENT_HANDOFF.md` §6); a casa il tiro del bowling si arma
  solo con il laccio confermato e il golf immersivo solo con conferma; modalità compatta di base per il golf; spazio libero indicato in metri per ogni sport; interruzione
  immediata se il collegamento cade a metà gesto (nessuna azione a metà).

## 9. Strumenti interni (PROPOSTA, prima dei vertical slice)

| Strumento | Cosa mostra / fa | Base |
|---|---|---|
| Motion debugger (si accende con `?debug=motion`, non cambia il gioco) | accelerazione e velocità angolare sui tre assi, orientamento, riferimento attivo, stato di calibrazione e di collegamento, frequenza dei campioni, latenza stimata, feature, candidati con confidenza e motivi, adattatore attivo, azione finale | `SensorFrame`, `GestureCandidate`, `controller-session` |
| Registrazione | sessioni in JSON Lines (`SensorFrame` + candidati + azioni + etichette della prova guidata), mai dati personali; salvate in uno spazio **durevole** (non lo scratchpad: lezione dei registri persi del 20–21/11) | `rowsToFrames`, `sanitizeTelemetry` |
| Replay lab | scegli una registrazione, rigioca a velocità reale o rallentata, cambia i parametri, confronta due configurazioni (veri/falsi positivi, falsi negativi, scarto di tempo), vedi dove una modifica migliora una metrica e ne peggiora un'altra | `replay.compareConfigs`, `tuning.diffTuning` (FATTO ORA) |
| Calibration lab | posa neutra, stabilità del telefono, gesto atteso sovrapposto a quello fatto, parametri avanzati nascosti all'utente finale | `still`, `playerBasis` |
| Prova guidata etichettata (per sport) | il gioco chiede gesti noti e registra l'intenzione (già esiste nel tennis: `diag/diag_protocol.js`) | registrazione |

## 10. Matrice dei dispositivi da provare

| Dispositivo / condizione | Perché | Stato |
|---|---|---|
| Android di riferimento con Chrome e con l'app NATPF | tutti i dati grezzi veri vengono da lì | da ripetere per ogni sport |
| Samsung Galaxy S24 Ultra | riferimento storico citato dall'utente | prova fisica mai documentata come completata [D] |
| Almeno un altro Android (fascia media) | fondo scala, buchi, risparmio energetico | da fare |
| Almeno un iPhone (Safari) | ordine degli assi, segno, `interval`, permesso, Wake Lock | **mai fatto**: prima di ogni taratura |
| Rete locale stabile; rete con latenza e jitter introdotti; Wi-Fi affollato | trasporto | banco esistente `tools/e2e/natpf-swing-loss.mjs` |
| Schermo bloccato, pagina in background, permessi negati o revocati, rotazione | robustezza | prove nel browser + telefono vero |
| Mano destra e sinistra | riflessione | prove automatiche + persone |

Non si dichiara compatibilità senza la riga corrispondente provata.
