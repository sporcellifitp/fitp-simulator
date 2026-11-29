# Bowling · documento di game design tecnico (motion controller con lo smartphone)

## 0. Stato del documento

- **Stato: proposta**, 29/11/2026, branch `claude/vibrant-cerf-nvguw5` (base `natpf-simulator` @7714fbff).
- **Esiste solo la base comune** `site/js/platform/` (commit f378272d, non collegata al tennis): contratti, parametri a
  strati, sessione del controller, replay con etichette e tre primitive implementate (`still`, `angular-peak`,
  `reversal`). `pendulum`, `wrist-roll` e `release` sono **solo nomi** in `PRIMITIVES`. Del bowling non esiste nulla: né
  l'app sorella `natpf-sport/`, né fisica, né regole. Documenti fratelli seguiti qui: `MULTISPORT_ARCHITECTURE.md`
  (livelli, pagina del controller, manifest), `MOTION_CONTROLLER_SPEC.md`, `PLAYTEST_PROTOCOL.md`,
  `MULTISPORT_BACKLOG.md` (MS-P2-04/05/07, MS-BO-01…07), `MULTISPORT_RISK_REGISTER.md` (T6, P2).
- Fonti: audit A1, A2, A4, A5, A6 del 29/11/2026; *USBC Playing Rules 2026-27* (regole 2, 5, 6) e *USBC Equipment
  Specifications and Certifications Manual* (11/26), riletti oggi nei punti citati.

| Segno | Significato |
|---|---|
| **[U]** | fonte ufficiale letta (USBC, W3C, codice del browser, CDD di Android, registro npm) |
| **[S]** | fonte secondaria (siti specializzati, aggregatori) |
| **[NV]** | non verificato: una sola fonte secondaria o conoscenza pregressa |
| **[C]** | nostro calcolo da dati citati |
| **[M]** | misurato nel tennis NATPF su dati veri (registri dello stand, campioni grezzi), con la fonte |
| **[IPOTESI]** | scelta di progetto o deduzione non verificata |
| **[DA MISURARE]** | valore provvisorio: si fissa solo dopo la misura indicata |

## 1. Obiettivo di prodotto e identità

Un bowling arcade per lo stand e per il salotto con il gesto vero (il pendolo del braccio), in cui **il telefono non
esce mai dalla mano**: il gioco decide il rilascio della palla virtuale. Il tiro deve essere leggibile: *velocità =
quanto accompagni*, *direzione = dove punta il pendolo e quando arriva in fondo*, *effetto = quanto giri il polso*.
Stesso tiro, stesso risultato: niente caso nell'esito.

| Vincolo | Conseguenza |
|---|---|
| Fiera: partite brevi (tennis: media 74 s, 99% a un game [M] A5 §3.6), staff con il solo mouse | «Sfida un tiro» di base allo stand; la partita completa (11–21 tiri [C]) dura ~1,5–2,8 min a ~8 s per tiro [C/IPOTESI] |
| Online: famiglie, nessuno staff | partita completa e allenamento; schermata di sicurezza a inizio sessione |
| Testi in italiano, voce solo in inglese, niente clip video generate | foto vera della presa con laccio + animazione 3D verificata dal rilevatore (§8) |
| Niente dipendenze pesanti (CLAUDE.md) | fisica dei birilli propria (§4.5); three.js è già usato dal tennis (0.160.0) |

**Identità distinta dal tennis**: ambiente al chiuso, pista in legno chiaro sotto luci calde, suoni dei birilli
originali, camera dietro a chi gioca; nessun richiamo ai giochi commerciali. **Non obiettivi v1**: rincorsa, scelta
della palla, loft, più piste, gioco in rete.

## 2. Postura, impugnatura, spazio e sicurezza

**Regola zero: il giocatore non deve mai lanciare il telefono.** Ogni riga qui sotto serve a questo.

| Tema | Decisione |
|---|---|
| Presa | una mano; telefono tenuto «come la palla»: dita attorno ai bordi, dorso contro il palmo, **schermo in avanti** nel punto più basso del pendolo. Mano chiusa per tutto il tiro: il rilascio non dipende mai dalle dita |
| Laccio da polso | **obbligatorio allo stand**: lo staff lo conferma con un clic per ogni visitatore, senza conferma il tiro non si arma; **a casa il tiro si arma solo con il laccio confermato** una volta per sessione (revisione del 29/11: l'oscillazione in avanti punta verso il televisore). Cursore del laccio stretto |
| Lessico | le istruzioni non usano **mai** «lascia», «rilascia il telefono», «lancia/lanciare» rivolti al giocatore: si dice «Accompagna in avanti: la palla parte da sola». A schermo «tiro», non «lancio». La voce inglese non dice mai «throw» né «let go» |
| Gesto | da fermi col braccio giù; indietro; avanti fino alla spalla; niente rincorsa («puoi fare un passo, non correre») |
| Niente premio alla violenza | la velocità massima di gioco arriva già a ~441 °/s di picco [C, §3.5]; oltre non cambia nulla; sopra 900 °/s compare un avviso [IPOTESI] |
| Spazio | libero 2 m davanti, 1,5 m dietro, 1 m sul lato del braccio [IPOTESI, DA MISURARE sull'arco del gesto]; allo stand tappetino con le impronte e zona segnata a terra, pubblico dietro una linea a 2 m; schermo ad almeno **3 m** oppure chi gioca **sfalsato** di lato rispetto allo schermo, così un telefono che sfugge non va verso il televisore [IPOTESI] |
| Mano sinistra | tutto specchiato (lato libero, laccio, tappetino, tutorial); mano scelta per giocatore e azzerata a ogni visitatore in fiera (lezione B46, A5 §5.5) |
| Bambini | ampiezza ridotta (`amplitude` del profilo), sponde nei canali (§7), staff accanto |
| Conferma del rilascio | sempre **suono + scritta + vibrazione**, mai la sola vibrazione: Safari su iPhone non la offre [S] A6 B3. Suono e scritta principali sul gioco: durante il tiro lo schermo del telefono non si vede |

## 3. Modello di controllo

### 3.1 Calibrazione specifica

Nel tennis la calibrazione esplicita non reggeva la coda e il gesto di calibrazione era 7 volte più lento di quello vero
(143 contro 1005 °/s) [M] A5 §5.3. Quindi: **una pausa breve e un tiro di prova**.

| Passo | Cosa misura | Durata / condizione |
|---|---|---|
| 1. Posa iniziale (`still`) | deriva, rumore p90, gravità (`createStillDetector`: 600 ms, mediana ≤ 30 °/s, nessun campione > 90 °/s, valori del tennis [M] da ritarare) | ≥ 600 ms |
| 2. Presa | asse lungo del telefono quasi verticale: \|g_y\|/‖g‖ ≥ 0,8 [IPOTESI]; se no, avviso (non blocca) | istantaneo |
| 3. Verso dell'«avanti» | a priori la normale dello schermo (+z del dispositivo, **non** il `REST_FORWARD` −z del tennis); confermato dal tiro di prova, la cui prima escursione decisa va indietro. Se discordano: «Schermo verso il gioco» e prova ripetuta | tiro di prova |
| 4. Tiro di prova, senza punteggio | asse del pendolo nel riferimento della posa iniziale, picco, apice e ritmo tipici, rumore del polso | 1 tiro (2 nel percorso esteso) |
| 5. Aggiornamento | mediane mobili degli ultimi 5 tiri validi «in tempo» | ogni tiro |

Estensione isolata (`withSportCalibration(profile, 'bowling', …)`): `{ swingAxisStart, forwardSign, rollAxisSign,
armLengthM, typicalPeakDps, typicalApexDeg, typicalBackMs, typicalFwdMs, rollNoiseDeg, yawNoiseDeg }`; `grip: 'bowling'`
esiste già in `GRIPS`. Allo stand ogni visitatore riparte da capo. Senza magnetometro l'imbardata assoluta deriva
(rischio T6): ogni tiro si misura nel riferimento della **propria** posa iniziale (alto dalla gravità, avanti dallo
schermo), e `swingAxisStart` è l'asse abituale del pendolo in quel riferimento.

### 3.2 Primitive usate e come si combinano

| Primitiva | Stato oggi | Uso nel bowling |
|---|---|---|
| `still` | implementata | posa iniziale prima di **ogni** tiro e calibrazione |
| `reversal` | implementata (pendolo sintetico ±40° a 0,8 Hz: un'inversione per apice entro 10 ms) | apice del backswing; asse dal profilo, `minSwingDeg` 25° |
| `pendulum` | **proposta** `createPendulumTracker` (piattaforma, MS-P2-05) | angolo del braccio θ = ∫ ω_W·â_W dt dalla posa, nel riferimento della posa (`createOrientationFilter` esistente): fase, picco in avanti con parabola, passaggio per la verticale, scarto dal piano |
| `wrist-roll` | **proposta** `createWristRollMeter` (piattaforma, MS-P2-04) | ∫ ω_D·ŷ_braccio dt (asse lungo del telefono, verso la mano) in una finestra |
| `release` | **proposta** `createReleaseDetector` (piattaforma, MS-P2-07) con le soglie del bowling | rilascio virtuale (§3.3): `GestureCandidate` `release` con i numeri del tiro in `data` |

`angular-peak` resta per la diagnostica; `orientation-hold` non serve. Perché il mondo e non gli assi del telefono: con il
polso ruotato di 45° la proiezione su un asse fisso del dispositivo perde il 29% [C]. In fondo all'arco l'asse lungo è
verticale, quindi rollio e imbardata del telefono coincidono: la **direzione** si legge dall'asse orizzontale di ω_W
(piano del pendolo), l'**effetto** dalla componente lungo il braccio; vanno comunque validati con tiri richiesti.

### 3.3 Macchina a stati del tiro

```mermaid
stateDiagram-v2
    [*] --> NonArmato
    NonArmato --> Posizione: il gioco arma il tiro N
    Posizione --> Pronto: still per 600 ms
    Pronto --> Preparazione: rotazione oltre 3 volte il rumore
    Preparazione --> Pronto: torna fermo senza backswing
    Preparazione --> Backswing: theta sotto -10 gradi, all'indietro
    Backswing --> Avanti: apice (reversal) con almeno 25 gradi
    Backswing --> Annullato: apice sotto 25 gradi o nessun apice in 2 s
    Avanti --> Rilascio: verticale ripassata e picco avanti nella finestra
    Avanti --> Annullato: incompleto, lento, fuori piano, buco, timeout
    Rilascio --> Accompagnamento: suono, scritta e vibrazione subito
    Accompagnamento --> Risultato: 500 ms senza ascoltare il gesto
    Risultato --> NonArmato: birilli fermi e punteggio
    Annullato --> Posizione: messaggio, nessuna penalità
```

| Stato / transizione | Condizione (valori di base in §3.8) |
|---|---|
| Arma, Pronto | il gioco arma il tiro solo a birilli pronti (prima ogni gesto è ignorato); poi `still` ≥ 600 ms; θ = 0 qui |
| Preparazione | ammessa una piccola spinta in avanti (fino a +30°), come la spinta iniziale dei giocatori veri |
| Backswing → Avanti | `reversal` sull'asse del profilo, ≥ 25° percorsi, picco ≥ 60 °/s; oltre 110° avviso «Non serve alzare tanto» |
| **Rilascio virtuale** | t_rel = max(t_vert, t_picco confermato) se: θ ripassa la verticale (≥ `releaseAngleDeg`, di base 0°) **e** il picco della velocità in avanti è passato (ω < 0,9 × massimo, come `rawDrop` del tennis) **e** t_rel − t_picco ≤ 250 ms. Picco non ancora arrivato a θ = +35°: rilascio a +35° («tardivo»). **Mai** da un tocco, mai dall'apertura della mano |
| Annullato | **incompleto**: nuova inversione prima della verticale o timeout 1,2 s dall'apice; **lento**: picco < 120 °/s o verticale oltre 250 ms dopo il picco (braccio frenato); **fuori piano**: asse medio di ω oltre 35° dal piano del profilo; **segnale**: buco > 140 ms, pagina nascosta, sessione in pausa (`controller-session.js`) |
| Dopo un annullamento | si torna a Posizione: **nessun tiro consumato, nessuna penalità**; un tiro richiede sempre il backswing minimo |

Giroscopio saturo durante l'avanti (`SAT_GYRO`): θ è sottostimato, quindi t_vert si prende al centro del tratto saturo,
che nel pendolo sta attorno al fondo dell'arco [C]; il tiro porta `satGyro` nella telemetria.

### 3.4 Misurato, stimato, virtuale

| Grandezza | Natura | Come | Limiti |
|---|---|---|---|
| ω del telefono | **MISURATO** | giroscopio, 60 Hz su tutti i browser [U] A6 B1 | il CDD garantisce solo 1000 °/s [U] |
| Accelerazione | MISURATO, non decisivo | gravità nella posa, diagnostica | satura a ±8 g nel 97% delle partite di tennis [M] A5 §3.2; nel pendolo a 410 °/s e 0,65 m ~34 m/s² + g ≈ 4,4 g, sotto il fondo scala; a ~590 °/s lo supera (ω = √((78,5 − 9,8)/0,65) ≈ 10,3 rad/s, corretto dalla revisione del 29/11) [C] |
| Angolo θ, apice, verticale, picco | STIMATO | integrale di ω_W; zero di ω interpolato; parabola | deriva ≤ 1,5 °/s × ~2 s ≈ 3° [C]; passo 16,7 ms; apice entro 10 ms solo su dati sintetici |
| Velocità della mano | STIMATO | picco ω avanti (rad/s) × `armLengthM` (0,65 m per tutti in v1) | braccio non misurato (v2: raggio = a_c/ω² in laboratorio, ad accelerometro non saturo) |
| Velocità della palla | **VIRTUALE** | mappa dichiarata su 13–21 mph (§3.5) | scelta di gioco, non misura |
| Piano del pendolo (imbardata) | STIMATO | asse orizzontale medio di ω_W tra apice e rilascio, contro `swingAxisStart`, nel riferimento della posa del tiro | nel tennis la direzione del telefono era rumorosa (metà dei colpi entro ±58°) [M] A5 §3.4 → [DA MISURARE] |
| Tempo del rilascio Δt | STIMATO | t_picco − t_vert | differenza di due istanti a 60 Hz [DA MISURARE la ripetibilità] |
| Rollio del polso | STIMATO | ∫ ω·ŷ_braccio dall'apice a t_rel + 60 ms | rumore nei tiri dritti [DA MISURARE] |
| Ritmo | STIMATO | durate indietro/avanti contro le tipiche | solo feedback in v1 |
| Tavola, angolo d'entrata, pocket | SIMULATO | uscita della fisica (§4) | dipendono da modello e olio dichiarati |

### 3.5 Dal tiro alla `SportAction` `release`

Valori **«da destrorso»** (`forHand`: polari per imbardata e tavole, assiali per il rollio): il mancino è una
riflessione esplicita, mai un segno sparso. Prefisso `meas*` = misura del telefono, `ball*` = palla virtuale.

| Parametro | Formula (valori di base) | Tipo |
|---|---|---|
| `measHandSpeedMps` | ω_picco (rad/s) × 0,65 m | [C] |
| `ballSpeedMph` | 13 + 8 × clamp01((v_mano − 1,5)/(5,0 − 1,5)); 21 mph già a 5,0 m/s = 441 °/s, lontano dai 1000 °/s del CDD [C] | [IPOTESI, DA MISURARE] |
| `aimOffsetBoards` (alle frecce) | 0,2 tavole/° × imbardata − 0,02 tavole/ms × Δt, limiti ±8 (imbardata) e ±3 (tempo); positivo = verso sinistra. Anticipo = palla «tirata» dentro, ritardo = «spinta» fuori: **convenzione di gioco**, non fisica | [IPOTESI] |
| `axisRotationDeg` | 0,8 × (\|rollio\| − 15°), limiti 0…60°; sotto 15° palla dritta | [IPOTESI; zona morta DA MISURARE = p90 del rollio nei tiri dritti] |
| `revRpm` | 200 + 250 × clamp01((\|rollio\| − 15)/75) = 200–450 giri/min; 350 è il tiro «normale» del test USBC [U] | [IPOTESI] |
| `rhythm` | 1 − scarto relativo delle durate dalle tipiche, 0…1 | [IPOTESI] |

Un pendolo semplice di 0,65 m che parte fermo da 60° arriva a ~223 °/s (~15 mph); da 90° a ~315 °/s (~18 mph) [C]: il
solo peso del braccio dà un tiro lento, la spinta porta a 17–21 mph. A schermo solo la velocità **della palla** in km/h
(13 mph = 20,9; 17 = 27,4; 21 = 33,8 [C]); quella del telefono solo in diagnostica.

Esempio (destrorso, frame 7; candidati abbreviati):

```json
{ "v": 1, "sport": "bowling", "type": "release", "t": 512843.2, "source": "motion", "confidence": 0.84,
  "params": { "throwId": 14, "frame": 7, "ball": 1, "hand": "right",
    "measPeakFwdDps": 300, "measHandSpeedMps": 3.4, "armLengthM": 0.65, "measBackswingDeg": 62.4,
    "measApexToReleaseMs": 380, "measPeakMinusVerticalMs": 8, "measPlaneYawDeg": -3.5, "measWristRollDeg": 41,
    "satGyro": 0, "satAccel": 0, "ballSpeedMph": 17.35, "ballSpeedMps": 7.76, "aimOffsetBoards": -0.86,
    "axisRotationDeg": 20.8, "revRpm": 287, "rhythm": 0.91 },
  "reasons": ["still-start", "backswing>=min", "apex", "crossed-vertical", "fwd-peak-in-window", "in-plane"],
  "candidates": [ { "kind": "reversal", "phase": "peak", "t": 512463.0, "data": { "angleBeforeDeg": 62.4 } },
                  { "kind": "release", "phase": "peak", "t": 512843.2, "data": { "thetaDeg": 1.8 } } ] }
```

Dove gira (livelli di `MULTISPORT_ARCHITECTURE.md` §2): le primitive, `release` compresa, girano **sul telefono** nella
pagina del controller generica (60 Hz senza perdite di rete; A5 §9.1), con le soglie del bowling arrivate nel `welcome`;
lo stato «armato» arriva come fase del protocollo. Il candidato `release` viaggia in 1 copia affidabile + 2–3 veloci
con deduplica (`MOTION_CONTROLLER_SPEC.md` §7.3); sul PC l'adattatore del bowling lo accetta una volta per `throwId`,
costruisce la `SportAction` qui sopra e conferma (`ControllerFeedback` `confirm`). Senza conferma in 300 ms il telefono
ripete; se non arriva mai, «Tiro non arrivato: riprova», senza penalità. Il bowling è «a ritmo proprio» (A2 §7.2):
nessuna finestra d'impatto, il rilascio è l'evento.

### 3.6 Tiro voluto, movimento accidentale, doppio trigger

| Rischio | Difesa |
|---|---|
| Gesti prima che il gioco sia pronto | il tiro si arma solo dal gioco e richiede la posa ferma di 600 ms |
| Telefono guardato, passato, messo in tasca; camminare, gesticolare | scarto dal piano > 35°, backswing < 25° o picco basso → nessun tiro; sotto il 60% delle soglie nessun messaggio |
| Due oscillazioni di fila; tremolio all'apice | un solo rilascio per tiro armato, poi il telefono si disarma; il rilascio usa θ dalla posa, non il conteggio delle inversioni |
| Copie del messaggio | `throwId` unico, duplicati scartati dal PC |
| Tocchi durante il tiro | schermo bloccato in gioco (i tocchi danno buchi da ~200 ms, correlazione 0,87 [M] A5 §3.2) |

### 3.7 Set minimo v1 e rimandati

| v1 | Rimandato |
|---|---|
| posa, backswing, apice, avanti, rilascio virtuale, accompagnamento | rincorsa; loft; peso della palla |
| velocità 13–21 mph; imbardata + tempo → tavola alle frecce; rollio → asse e giri | lunghezza del braccio misurata |
| partenza automatica sulla «linea consigliata» (pocket al primo tiro, birillo chiave allo spare) | spostare la partenza coi tasti del telefono **prima** del tiro (Esperto) |
| effetto a 3 livelli in Facile (dritto, leggero, forte), continuo in Normale | effetto scelto con un tasto prima del tiro (ripiego di §12) |
| destro e mancino; Android Chrome e Safari iPhone | app Android oltre 60 Hz |

### 3.8 Parametri di tuning

Schema per `resolveTuning` (defaults < sport < device < player < player.sports < difficulty < session, ordine corretto dopo la revisione del 29/11). Tutti [IPOTESI] salvo nota; si
ritarano col replay lab, non a mano sul gioco.

| Chiavi | Base | Limiti | Unità / nota |
|---|---|---|---|
| `startStillMs` · `gapMs` · `followMs` | 600 · 140 · 500 | 300–1500 · 80–300 · 200–1000 | ms; i primi due dal tennis (`STILL_DEFAULTS`, `PEAK_DEFAULTS`) [M] |
| `minBackDeg` · `backWarnDeg` · `minRateDps` | 25 · 110 · 60 | 10–60 · 80–150 · 30–200 | °, °, °/s (`REVERSAL_DEFAULTS.minRate`) |
| `backTimeoutMs` · `fwdTimeoutMs` · `maxAfterPeakMs` | 2000 · 1200 · 250 | 1000–4000 · 600–2500 · 100–400 | ms |
| `releaseAngleDeg` · `lateAngleDeg` · `peakConfirmRatio` | 0 · 35 · 0,9 | −10…20 · 20…60 · 0,8–0,98 | ° dalla verticale della posa |
| `minFwdDps` · `offPlaneMaxDeg` · `violentDps` | 120 · 35 · 900 | 60–300 · 15–60 · 600–1500 | °/s, °, °/s (solo avviso) |
| `armLengthM` · `handSpeedMinMps` · `handSpeedMaxMps` | 0,65 · 1,5 · 5,0 | 0,45–0,85 · 0,5–3 · 3–9 | m, m/s [DA MISURARE sulla baseline] |
| `yawGain` · `timingGain` · `rollDeadZoneDeg` · `rollGain` | 0,2 · 0,02 · 15 · 0,8 | 0–1 · 0–0,1 · 5–40 · 0,2–2 | tavole/°, tavole/ms, °, — |
| `assistBoards` | 3 · 1 · 0 | 0–6 | tavole, Facile · Normale · Esperto (§7) |

## 4. Fisica e simulazione

### 4.1 Pista

Riferimento: origine al centro della linea di fallo, x a destra di chi gioca, y in alto, z **verso chi gioca** (i birilli
a z < 0, birillo 1 a z = −18,29 m): terna **destrorsa** come il riferimento del giocatore della piattaforma e come
three.js (revisione del 29/11: «x destra, y alto, z verso i birilli» è sinistrorsa e rovescerebbe il verso dell'hook nei
prodotti vettoriali qui sotto). Prova obbligatoria: l'hook di un destrorso va verso sinistra (x decrescente).

| Elemento | Valore | Fonte |
|---|---|---|
| Linea di fallo → centro del birillo 1 | 60 ft = 18,29 m | [U] ES Manual |
| Larghezza e tavole | 41½ in = 1,054 m; 39 tavole da ~2,70 cm, la 20 al centro; contate da destra per il destrorso, da sinistra per il mancino | [U]; tavole [C]; conteggio [IPOTESI] |
| Canali | 9¼ ± ¼ in = 23,5 cm per lato | [U] ES Manual |
| Frecce | fino a 7 bersagli tra 12 e 16 ft; noi a 15 ft (4,57 m) sulle tavole 5, 10, …, 35 | [U] limiti; posizione [IPOTESI] |

### 4.2 Palla: skid → hook → roll

Sfera di raggio 10,85 cm (diametro 8,500–8,595 in [U]), 6,80 kg (15 lb; massimo 16 lb [U]) [IPOTESI], I = k·m·r² con
k = (RG/r)² = 0,356 per RG 2,55 in (ammessi 2,447–2,813 in [U]) [C]. Stato: posizione e velocità nel piano, **velocità
angolare 3D**. Al rilascio v = `ballSpeedMps` sulla linea consigliata corretta di `aimOffsetBoards`; ω di modulo `revRpm`
con l'asse ruotato di `axisRotationDeg` dal rotolamento puro. Niente loft: la palla tocca la pista alla linea di fallo.

Fasi USBC **skid → hook → roll** (tracciamento C.A.T.S. [U] A6 A4). Velocità del punto di contatto u = v + ω × (−r ŷ).
Se ‖u‖ > ε, attrito F = −μ(x, z)·m·g·û su v e coppia (−r ŷ) × F su ω (skid, e hook dove μ cresce); se ‖u‖ ≤ ε,
rotolamento puro e moto rettilineo (roll). Per una sfera la direzione di u resta costante mentre scivola [C]: l'olio
decide **dove** la palla aggancia, non verso dove. v_roll = (v₀ + k·r·ω₀)/(1 + k) [C]: da 7,6 m/s e 350 giri/min si
perdono ~0,95 m/s (~2,1 mph), ordine di grandezza dei 3–3,5 mph citati [S] A6 A4. Palla nel canale: resta nel canale e
non tocca più birilli (birilli abbattuti da una palla uscita dalla pista non contano, [U] Rule 6b.1).

### 4.3 Olio

Griglia 39 tavole × 60 tratti da 1 ft; μ = μ_secco − (μ_secco − μ_olio) × clamp01(olio/olio_pieno), con raccordo di 1 m
a fine olio contro gli agganci a scatto. Coefficienti arcade dichiarati [IPOTESI]: **μ_olio 0,04, μ_secco 0,20** (la
specifica della palla ammette al massimo 0,320 nella prova USBC [U]). Olio ≥ 3 unità in ogni punto trattato [U]; in v1
l'olio non si consuma.

| Pattern | Lunghezza | Forma | Uso |
|---|---|---|---|
| Piatto | 35 ft | uniforme | prove e test (pattern del test USBC del 2018 [U]) |
| Casa | 38 ft | più olio al centro che ai lati: la palla «torna» verso il pocket | Facile, Normale [IPOTESI] |
| Sport | 41 ft | rapporto centro/lati ≤ 4:1 come la condizione «Sport» [U] Rule 200a | Esperto [IPOTESI] |

### 4.4 Angolo d'entrata e pocket

Angolo d'entrata = angolo tra velocità della palla e asse della pista al primo contatto (o a z del birillo 1). Pocket del
destrorso tra 1 e 3: tavola 17,5, x = +6,75 cm [C]. USBC: più angolo, più strike (provati 0–6°; massimi 6–6,8° nel 2018)
[U]; «ideale» 4–6° e strike ~85% alla 17,5 [S/NV] sono solo riferimenti di credibilità (§10), non obiettivi. Un tiro
dritto dalla tavola 10 alla 17,5 entra con ~0,6° [C]: l'effetto fa guadagnare angolo ed è il premio leggibile del polso.

### 4.5 Birilli: modello proprio deterministico (v1)

Triangolo equilatero di lato 12 in = 30,48 cm [U], righe a 26,4 cm [C]. Posizioni (x in cm; z in m): 1 (0; 18,29);
2, 3 (∓15,24; 18,55); 4, 5, 6 (−30,48, 0, +30,48; 18,82); 7, 8, 9, 10 (−45,72, −15,24, +15,24, +45,72; 19,08) [C].

| Dato | Valore | Fonte |
|---|---|---|
| Massa, altezza | 1,53–1,64 kg (nominale 1,59), 38,1 cm | [U] |
| Diametro massimo (a 11,4 cm dalla base) | 12,11 cm → disco di raggio 6,05 cm | [U] |
| Base piatta, baricentro | 5,16 cm di diametro; baricentro a 14,68 cm | [U] |
| Restituzione | birillo 0,670 (0,605–0,735) → birillo-birillo; palla 0,650–0,750 (sospesa dal 01/2024) → palla-birillo 0,70 | [U]; 0,70 [IPOTESI] |
| Soglia di caduta | ribaltamento oltre il bordo della base: ~10° da fermo; baricentro ≥ ~0,18 m/s (corpo rigido sul bordo, RG² 13,90 in² preso come riferito al baricentro) | [C] |

Stati: **in piedi** (disco) → **oscilla** (sotto soglia: torna dritto, conta in piedi) → **cade** (direzione
dall'impulso, inclinazione integrata attorno al bordo) → **a terra** (capsula di due dischi: pancia r 6,05 cm, testa
r 3,2 cm a 34 cm dalla base [U/C], attrito 0,3 [IPOTESI]) → **fuori** (canale o fossa). Cadendo la testa spazza fino a
38,1 cm, più dei 30,48 cm tra vicini: la catena tra birilli nasce dalla geometria, non da un dado. Kickback con
e = 0,5 [IPOTESI]; i rimbalzi contano [U] Rule 6a.2. Un birillo spostato ma in piedi resta dov'è per il secondo tiro
(macchine a caduta libera, [U] Rule 6a/1). La palla colpisce all'altezza della pancia (centro a 10,85 cm, massimo
diametro a 11,4 cm [C]): il piano basta. Urti tra dischi e capsule con **istante d'impatto risolto** (equazione di
secondo grado), restituzione sulla normale e attrito di Coulomb; ordine fisso (palla, poi birilli 1→10). Fine: palla
nella fossa e birilli sotto 0,05 m/s, o 6 s; poi la «spazzola» toglie i caduti.

### 4.6 Passo fisso, determinismo, semplificazioni

- Passo fisso **1/240 s** con accumulatore, grafica interpolata. A 21 mph la palla avanza 3,9 cm a passo, meno del raggio
  di un birillo [C]; l'istante d'impatto risolto esclude comunque gli attraversamenti.
- `rng` iniettato **solo** per il cosmetico (tono dei suoni, polvere): l'esito dipende solo da `SportAction` e pista.
  Niente `Math.random` né orologio di sistema. Nel passo solo + − × ÷ e `Math.sqrt` (esatta in IEEE 754). Stesso motore
  JavaScript → stessi bit [IPOTESI, provato in CI con impronte]; tra browser [DA MISURARE].
- Semplificazioni dichiarate: palla omogenea senza nucleo asimmetrico, μ indipendente dalla velocità, olio fermo, birilli
  nel piano con l'inclinazione come stato, niente aria, niente rimbalzi della palla, macchina dei birilli non simulata.

### 4.7 Modello proprio contro libreria (cannon-es)

| Criterio | Modello proprio | cannon-es |
|---|---|---|
| Licenza, peso | nostro codice, ~800 righe stimate [IPOTESI] | MIT, 0.20.0, ultima pubblicazione 12/08/2022 [U registro npm]; `dist/cannon-es.js` 346 KB non minificato [S jsDelivr], minificato [DA MISURARE] |
| Determinismo | passo e ordine nostri, test a impronte | a parità di motore e ordine [IPOTESI]; tra browser non garantito per nessuno dei due |
| Credibilità visiva | cadute convincenti ma «disegnate» | rotolamenti 3D veri, con forme composte e taratura dei contatti |
| Leggibilità e test | ogni caduta ha un perché (soglia, catena) | esito che emerge dai contatti, sensibile a piccoli cambi |
| Rischio | modello troppo «pulito» | contatti instabili a passo fisso, peso, libreria ferma dal 2022 |

**Decisione**: modello proprio in v1; cannon-es **non** si aggiunge. Si prova in un ramo separato solo se il playtest
boccia la credibilità (§12) e solo se passa le stesse impronte e griglie di §10.

## 5. Regole e modalità

USBC 2026-27 [U]: 10 frame, 2 tiri per frame salvo strike (Rule 2a); strike = 10 + i due tiri seguenti (2c); spare =
10 + il tiro seguente (2f); 10° frame con 3 tiri se strike o spare (2a); 300 con 12 strike (2e); open e split (2g, 2h).
Foul (5a): il tiro conta, nessun birillo accreditato; se restano tiri nel frame i birilli abbattuti si rimettono (Rule 6b).
**Foul in arcade**: la linea di fallo non si misura (niente rincorsa, niente sensore), quindi il controller non produce
mai un foul; il punteggio lo supporta comunque (`F` = 0, rastrelliera rimessa) per completezza e test.

| Modalità | v1 | Regole |
|---|---|---|
| Sfida un tiro | sì, di base allo stand | 1 tiro (configurabile 1–3) a rastrelliera piena; 0–10 e strike |
| Partita | sì | 10 frame USBC completi, bonus, tabellone frame per frame, etichetta «split» secondo Rule 2h |
| Allenamento | sì | nessun punteggio né penalità; rastrelliera piena, spare scelti (7, 10, 3-10…), pista vuota con traccia |
| Mini-partita 3 frame, due giocatori a turno, classifiche | no | dopo la vertical slice |

## 6. Camera, presentazione, feedback

- **Camera** dietro e sopra la spalla (~1,6 m) durante il tiro; al rilascio segue la palla abbassandosi; sui birilli
  inquadratura laterale per ~1,5 s; replay solo per strike e split. In allenamento: traccia, olio come riflesso, tavola
  alle frecce, angolo d'entrata.
- **Verdetto a birilli fermi**, mai prima (tennis: «è brutto che tu anticipi», A5 §5.7).
- **Rilascio**: sul telefono subito e senza rete suono + vibrazione 40 ms (dove esiste) + scritta; sul gioco scritta
  grande e rotolamento. Mai la sola vibrazione (in `makeControllerFeedback` `code` e `text` bastano da soli).
- **Voce** (inglese): «Strike!», «Spare!», «Double!», «Turkey!», «Split!», «Gutter ball». **Testi** in italiano, ≤ 80
  caratteri come il contratto; gli stessi coprono gli errori comuni del tutorial:

| Codice | Quando | Testo |
|---|---|---|
| `bowling.ready` | in attesa della posa, o partenza senza fermarsi | Braccio giù, fermo. Poi indietro e avanti. |
| `bowling.release` | rilascio | Via! La palla è partita. |
| `bowling.cancel.short-backswing` | apice < 25° | Porta il braccio un po' più indietro. Riprova. |
| `bowling.cancel.incomplete` | fermarsi in fondo | Accompagna fino in fondo, senza fermarti. |
| `bowling.cancel.too-slow` | picco < 120 °/s | Accompagna più deciso. Nessun tiro perso. |
| `bowling.cancel.off-plane` | telefono girato per guardarlo | Oscilla dritto verso lo schermo, telefono saldo. |
| `bowling.cancel.gap` | buco > 140 ms | Segnale perso a metà: rifai il tiro. |
| `bowling.hint.gentler` | picco > 900 °/s | Più morbido: la palla non va più forte. |
| `bowling.hint.screen` | avanti discorde nel tiro di prova | Schermo verso il gioco, poi riprova. |

## 7. Progressione e difficoltà

| | Facile | Normale | Esperto |
|---|---|---|---|
| Olio | Casa 38 ft, lati molto più secchi | Casa 38 ft | Sport 41 ft |
| Aiuto di traiettoria (dichiarato a schermo) | ≤ 3 tavole verso la linea consigliata | ≤ 1 tavola | nessuno |
| Sponde nei canali | sì (bambini) | no | no |
| Linea consigliata, freccia evidenziata | sì, sì | sì, sì | no, sì |
| Effetto · guadagni di imbardata e tempo | 3 livelli · dimezzati | continuo · base | continuo · base |

L'aiuto corregge in modo deterministico e visibile la tavola alle frecce: mai un esito ritoccato dopo il rilascio. Sfide:
«Abbatti il 7», «Abbatti il 10», «Split 7-10», «Fai curvare la palla», «Tre strike di fila»; record personale per
modalità; Sport sbloccato dopo una partita sopra una soglia [IPOTESI].

## 8. Tutorial e allenamento

Tutorial ≤ 60 s, nessuna schermata che blocca in attesa di un gesto (decisione B28, A5 §5.5): **0–10 s** sicurezza
(laccio confermato dallo staff allo stand, spazio) e foto vera della presa con laccio; **10–20 s** animazione 3D del
pendolo, **ottenuta facendo passare la posa disegnata dal rilevatore vero** (A5 §5.3); **20–25 s** posa ferma «Braccio
giù, schermo verso il gioco»; **25–55 s** tiro di prova senza punteggio (è la calibrazione) con il voto su velocità,
tavola ed effetto; **55–60 s** «Pronto!». Errori comuni e messaggi: tabella di §6.

**Allenamento** senza penalità: tiri liberi o **tiri richiesti** («dritto», «effetto leggero», «veloce», «lento») che
producono dati etichettati per la taratura (§10.4, §11).

## 9. Vertical slice

**Dentro**: una pista, pattern Casa, palla da 15 lb, un giocatore; Android Chrome e Safari iPhone; macchina a stati
completa; velocità, direzione, effetto; fisica di §4; punteggio completo; Sfida un tiro, Partita, Allenamento;
telemetria di §11. **Fuori**: rincorsa, loft, scelta della palla, più giocatori, pattern Sport, sfide, app nativa.

| Criterio di accettazione | Come si verifica | Obiettivo |
|---|---|---|
| Punteggio corretto · determinismo | test di §10.3 · stesso tiro → stessi birilli bit per bit in CI | 100% · 100% |
| Tiro riconosciuto quando voluto | tiri richiesti, ≥ 3 persone (A5 §9.3), meglio 5–8 | soglia fissata **dopo la baseline** [DA MISURARE] |
| Tiri senza volerlo | protocollo «movimento non di gioco», 2 min a persona | 0 come obiettivo; tetto dopo la baseline |
| Velocità ed effetto controllabili | lenti/medi/veloci e dritto/effetto richiesti → ordine e segno rispettati | soglie dopo la baseline |
| Latenza rilascio → palla in movimento | video a 240 fps | ≤ 100 ms (75–100 ms dalla letteratura, [C] A6 C3) |
| Durata per tiro e per partita; punteggio medio | registro | misurati, nessun obiettivo prima della baseline |

Procedura della baseline e metriche comuni: `PLAYTEST_PROTOCOL.md` (§4, §7, §8 riga Bowling). Lavori: MS-BO-01…07 del
backlog (punteggio, macchina a stati, palla, birilli, scena, allenamento, accettazione).

## 10. Test

### 10.1 Gesto (sintetici con `tools/test/platform-sim.mjs` e registrazioni vere)

| Caso | Ingresso | Atteso |
|---|---|---|
| Tiro dritto | posa 800 ms; indietro a −60° in 700 ms; avanti, picco 300 °/s alla verticale; rollio 0 | 1 rilascio entro 1 campione dalla verticale; asse 0°; 200 giri/min; mph dalla formula di §3.5 |
| Con effetto | come sopra + rollio di 50° a campana sull'asse lungo | asse ruotato col segno del gancio; curva verso il pocket; angolo d'entrata maggiore del dritto |
| Rilascio anticipato | picco 60 ms prima della verticale | «anticipato», Δt ≈ −60 ± 17 ms, tavola spostata dentro |
| Rilascio tardivo | picco 60 ms dopo; poi picco oltre +35° | rilascio al picco confermato; poi a +35° con «tardivo» |
| Velocità insufficiente | picco 90 °/s; poi 130 °/s | annullato «lento»; poi tiro a 13 mph |
| Direzione errata | piano ruotato di 15°; poi di 45° | tavola spostata dal guadagno (limite 8); poi annullato fuori piano |
| Movimento accidentale | registrazioni: camminare, passare il telefono, guardarlo, gesticolare, tasca | 0 rilasci |
| Doppio trigger | due oscillazioni senza pausa; tremolio all'apice; 4 copie del messaggio; gesto non armato | 1, 1, 1 e 0 tiri |
| Ripetibilità | stessi campioni due volte; rumore 15 °/s e ±2 ms con semi 1…50 | `SportAction` identiche; dispersione di istante e velocità entro limiti fissati nella prova [IPOTESI] |
| Mano destra e sinistra | mancino = riflessione del destrorso (`forHand`) | parametri «da destrorso» identici; traiettoria e birilli specchiati |
| Saturazione · buco · 30 Hz | ω tagliata a 1000 °/s · 10 campioni persi (167 ms) · stesso tiro a 30 Hz | 1 rilascio con `satGyro` e velocità massima · annullato «segnale» · errore ≤ 1 campione |
| Prese diverse | cima in alto o in basso, schermo indietro | stessi parametri dopo il tiro di prova |

### 10.2 Fisica

Rotolamento analitico (v_roll, direzione di u costante); senza effetto la palla va dritta; l'effetto aggancia solo oltre
l'olio; energia mai in aumento negli urti; quantità di moto conservata; nessun attraversamento alla velocità massima;
tiro specchiato → birilli rimasti specchiati (2↔3, 4↔6, 7↔10, 8↔9); **griglia del pocket** (tavole 15,5–19,5 a passi di
0,25 × angoli 0–6°): la quota di strike non cala con l'angolo (tendenza USBC [U]); **impronte**: tabella di tiri con i
birilli rimasti attesi, da aggiornare solo di proposito.

### 10.3 Punteggio (motore e oracolo semplice scritti in modo indipendente)

| Partita | Totale |
|---|---|
| 20 tiri a 0 · 10 × «9 0» | 0 · 90 |
| 12 strike · 11 strike e 9 | 300 (30, 60, …, 300) · 299 |
| 10 × «5 /» + 5 · 10 × «9 /» + 9 (spare consecutivi) | 150 · 190 |
| X e 5/ alternati, 10°: 5 / X | 200 |
| X · 7/ · 9 0 · X · 0 8 · 8/ · F 6 · X · X · X 8 1 | 20-39-48-66-74-84-90-120-148-167 |

10° frame (frame 1–9 a zero), **tutte le classi** più l'enumerazione esaustiva delle sequenze valide (oracolo: il 10°
vale la somma dei suoi tiri): `3 4` = 7 (terzo tiro vietato); `3 / 5` = 15; `3 / X` = 20; `0 / 0` = 10; `F / 5` = 15
(rastrelliera rimessa dopo il foul); `X 3 4` = 17; `X 3 /` = 20; `X X 7` = 27; `X X X` = 30; `X 0 0` = 10; `X X 0` = 20.
Rifiutati: `X 7 5`, `3 4 5`, `5 6`, valori fuori da 0…10. Frame in sospeso (`X`, poi `3`) = `null` fino ai bonus.
Split: 7-9, 3-10, 5-6 (esempi di Rule 2h) sì; con il birillo 1 in piedi mai.

### 10.4 Replay con etichette e dispositivi

- Tiri richiesti e protocollo «movimento non di gioco» registrati → `matchEvents` (tolleranza 50 ms) e `compareConfigs`
  tra due tarature; i campioni veri entrano nei test (il telefono finto del tennis aveva gli assi sbagliati, A5 §1.11).
- Android Chrome; **Safari iPhone**: permesso dentro il tocco, segno dell'accelerazione, **ordine degli assi mai
  verificato** (`scoreGyroOrder` su campioni grezzi prima di tarare, A1 §0.4); fondo scala osservato del giroscopio,
  suono sbloccato, Wake Lock, schermo bloccato, batteria.

## 11. Telemetria specifica

Una riga per tiro (`k: 'bowling.throw'`) e una per annullamento (`k: 'bowling.cancel'`) attraverso `sanitizeTelemetry`
con elenco chiuso; mai campioni grezzi né dati personali (`TELEMETRY_FORBIDDEN`).

| Campi | Note |
|---|---|
| `mode`, `difficulty`, `pattern`, `hand`, `frame`, `ball`, `requested` | `requested` = tiro richiesto in allenamento: l'intenzione che mancava nel tennis (A5 §1.10) |
| `measBackDeg`, `measPeakFwdDps`, `measPeakMinusVerticalMs`, `measPlaneYawDeg`, `measWristRollDeg`, `rhythm` | gesto |
| `satGyro`, `satAccel`, `gapMax`, `hz` · `cancelReason`, `releaseToHostMs` | qualità del segnale · annullamenti e latenza |
| `ballSpeedMph`, `revRpm`, `axisRotationDeg`, `aimOffsetBoards`, `assistBoards` | palla virtuale e aiuto applicato |
| `boardArrows`, `boardPins`, `entryAngleDeg`, `pocket`, `leave` (10 bit), `pins`, `strike`, `spare`, `split` | esito |
| `os`, `browser` (solo «Android NN · Chrome NN») | come il registro del tennis; il modello del telefono no |

## 12. Rischi specifici

| Rischio | Impatto | Mitigazione | Verifica |
|---|---|---|---|
| Telefono lanciato o scivolato | alto | laccio obbligatorio allo stand; lessico di §2; mano sempre chiusa; niente premio sopra 441 °/s; avviso sopra 900 °/s | prova di stand con staff; conteggio degli avvisi |
| Urti (persone, schermo, mobili, la propria gamba) | alto | zona libera segnata, distanza dallo schermo, pubblico dietro la linea, schermata di sicurezza online | arco del gesto [DA MISURARE] |
| Saturazione dei sensori | medio | decisioni su giroscopio e tempo; velocità massima molto sotto 1000 °/s; centro del tratto saturo come verticale | test di saturazione; `satGyro` nel registro |
| Fisica dei birilli poco credibile | medio | misure e restituzioni USBC; catena geometrica; griglie e impronte; parere di un giocatore esperto | playtest; solo dopo, ramo con cannon-es |
| Effetto non controllabile | medio | zona morta dal rumore misurato; 3 livelli in Facile; ripiego: effetto scelto con un tasto prima del tiro | tiri richiesti dritto/effetto |
| Direzione rumorosa (tennis ±58°) | medio | guadagno piccolo, linea consigliata, aiuto dichiarato, piano personale dalle mediane | dispersione di 10 dritti richiesti |
| Segni o assi sbagliati su iPhone | alto per iPhone | verifica su campioni grezzi prima di tarare | `scoreGyroOrder` |
| Rilascio percepito «fuori tempo» · fatica della spalla | medio · basso | `releaseAngleDeg` tarabile, conferma sonora immediata · partite brevi allo stand | domanda nel playtest · osservazione |

## 13. Lezioni del tennis applicate

| Lezione (fonte) | Applicazione |
|---|---|
| Accelerometro saturo nel 97% delle partite [M] A5 §3.2 | rilascio da giroscopio e tempo; accelerazione solo per gravità e diagnostica |
| Direzione dalla cima rumorosa, ±58° [M] A5 §3.4 | piano del pendolo da ω, guadagno piccolo, tiri richiesti, aiuti dichiarati |
| Assi sbagliati scoperti dopo un mese [M] A5 §1.5 | ordine e segni verificati per piattaforma prima di tarare; campioni veri nei test |
| Preparazione letta come colpo [M] A5 §1.2 | il backswing è parte del gesto; si rilascia solo all'avanti dopo l'apice |
| Calibrazione lenta e diversa dal gioco (×7) [M] A5 §1.7, §5.3 | posa di 600 ms + tiro di prova; si impara dai tiri veri; nessun blocco |
| Determinismo e tutorial con gli stessi algoritmi, A5 §5.3–5.4 | niente caso negli esiti, impronte in CI; animazione verificata dal rilevatore |
| Buchi da tocchi e schermo spento [M] A5 §1.8 | schermo bloccato, Wake Lock, tiro annullato oltre 140 ms di buco |
| Vibrazione assente su iPhone [S] A6 B3; clip video rifiutate | conferma sempre con suono e scritta; foto vera + animazione |
| Mano cambiata per tutti con un tocco (B46); staff col solo mouse (A5 §5.6) | mano per giocatore e azzerata; laccio, prossimo giocatore, mano e modalità col mouse |
| Registro senza intenzione, A5 §9.6 | tiri richiesti etichettati; una variabile cambiata per giornata |

## 14. Domande aperte (solo bloccanti)

1. **Laccio**: quale laccio e quale attacco per i telefoni dello stand (custodia con occhiello o piastrina sotto la
   cover)? Blocca ogni prova con persone allo stand.
2. **iPhone**: serve una registrazione grezza su Safari (ordine degli assi, segno) prima di tarare: blocca il supporto iPhone.
3. **Anticipo/ritardo → direzione**: convenzione non fisica; se il primo playtest la trova illeggibile, `timingGain` = 0.
   Va decisa prima di fissare le soglie della slice.

## 15. Moduli e file previsti; confine con la piattaforma

| File (proposta) | Responsabilità |
|---|---|
| `site/js/platform/motion-primitives.js` (+ `tools/test/platform-primitives.test.mjs`) | `createPendulumTracker`, `createWristRollMeter`, `createReleaseDetector` (MS-P2-04/05/07): girano sul telefono nella pagina del controller generica |
| `natpf-sport/src/sports/bowling/manifest.js` (elencato in `src/sports/index.js` dall'orchestratore) | manifest: `grip: 'bowling'`, spazio di §2, difficoltà facile/normale/esperto, `acceptance` → §9 di questo file |
| `…/bowling/adapter.js` | candidati → `SportAction` `release` (§3.5): armamento, `throwId`, riflessione della mano, mappe verso la palla |
| `…/bowling/tuning.v1.js`, `calibration.js` | schema di §3.8 per `resolveTuning` (inviato al telefono nel `welcome`); estensione `sports.bowling` |
| `…/bowling/physics.js` con `sim/` (`lane.js`, `oil-patterns.js`, `ball.js`, `pins.js`) | pista e pattern come dati; skid-hook-roll; birilli; passo fisso 1/240 s con accumulatore |
| `…/bowling/rules.js` (+ `split.js`), `modes.js` | punteggio USBC, foul, frame in sospeso, split; Sfida un tiro, Partita, Allenamento |
| `…/bowling/scene.js`, `hud.js`, `tutorial.js`, `telemetry.js` | scena three.js e camera; tabellone e messaggi di §6; tutorial di §8; righe di §11 |
| `natpf-sport/src/sports/bowling/test/*.test.mjs` | test di §10 (gesto, fisica, punteggio, impronte), dentro l'area dell'agente E |

**Confine**: la piattaforma possiede acquisizione, assi e segni, `SensorFrame`, primitive (`still`, `reversal`,
`pendulum`, `wrist-roll` e anche `release`, che riceve le soglie del bowling come parametri), sessione del controller,
parametri a strati, replay e pulizia della telemetria. Il bowling possiede il significato del tiro (armamento, mappa
verso la palla), fisica, regole, modalità e presentazione. Ogni nuovo campo di contratto alza `MOTION_CONTRACT_VERSION`
con una prova di compatibilità. **Nessun file del tennis cambia.**
