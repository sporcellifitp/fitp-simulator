# Tennis tavolo · documento di game design tecnico

## 0. Stato del documento

- **Stato:** proposta, non implementata. Data: 29/11/2026. Ramo `claude/vibrant-cerf-nvguw5` (base `natpf-simulator` @7714fbff).
- **Cosa esiste già:** solo la base comune `site/js/platform/` (contratti, primitive, strati di tuning, sessione del
  controller, replay) con le prove `tools/test/platform-*.test.mjs`, non collegata a nessun gioco. Non esistono ancora
  `natpf-sport/`, una pagina del telefono per gli sport nuovi, né codice del tennis tavolo.
- **Cosa NON fa:** non fissa numeri obiettivo (si fissano dopo la baseline, §9) e non tara soglie: ogni soglia è un
  valore di partenza da misurare.
- **Fonti:** i sei audit del 29/11/2026 (`docs/multisport/audit/`): A1 telefono, A2 gioco (host), A4 motore e test,
  A5 evidenze e lezioni, A6 regole, fisica, API e letteratura. Citati come «A6 §A1», «A5 §1 p. 2» (punto 2). Documenti
  comuni da cui dipende: `MULTISPORT_ARCHITECTURE.md` (cartelle, protocollo, strati), `PLAYTEST_PROTOCOL.md`,
  `SPORTS_COMPARISON.md`, `MULTISPORT_BACKLOG.md` (attività MS-TT-01…07).

| Etichetta | Significato |
|---|---|
| **[U]** | Fonte ufficiale (ITTF, W3C, Android, codice dei browser), con articolo o URL |
| **[S]** | Fonte secondaria o articolo scientifico citato tramite A6 |
| **[C]** | Calcolo nostro a partire da un dato citato (non è una fonte) |
| **[M]** | Misurato nel tennis NATPF su dati veri, con la fonte dell'audit |
| **[IPOTESI]** | Scelta di progetto o stima, non verificata |
| **[DA MISURARE]** | Da misurare sul tennis tavolo prima di usarlo per decidere |

## 1. Obiettivo di prodotto e identità

**Obiettivo.** Scambi di tennis tavolo 1 contro 1 con lo smartphone come racchetta: chi gioca fa solo il gesto
(dritto o rovescio, più o meno forte, faccia più o meno aperta, nel momento giusto); il personaggio si sposta da solo.
Stesso codice in fiera (partite del tennis: 74 s di media [M] A5 §3.6; staff con il solo mouse) e online.

**Riconoscibile in 10 secondi.** Chi guarda 10 secondi di gioco dice «ping pong» senza aiuto. Lo garantiscono: tavolo blu
e rete bassa sempre in vista, palla arancione (ammessa dalla Law 2.3.1–2.3.3 [U]) che curva per l'effetto, ritmo sonoro
«tic-toc» rapido, colpi corti di polso, punteggio a 11. Prova di accettazione in §9.

**Cosa NON deve essere: un tennis rimpicciolito.**

| Tennis NATPF | Tennis tavolo |
|---|---|
| Swing ampi di braccio e spalla | Gesti corti di polso e avambraccio, gomito vicino al corpo |
| Corsa sul campo | Piccoli passi automatici; nessun vantaggio a muoversi |
| Sei tipi di colpo da una cascata di soglie (A2 §1.4) | Due gesti (dritto, rovescio) e due grandezze continue (intensità, apertura) |
| Spin dal tipo di colpo, niente Magnus vero (A4 §3.1) | Spin protagonista: Magnus vettoriale forte, rimbalzo che «scappa» |
| 15-30-40, stadio, camera larga | 11 punti, servizio ogni 2, sala da club, camera vicina al tavolo |

## 2. Postura, impugnatura, spazio e sicurezza

**Presa «stretta di mano» (shakehand, decisione dell'orchestratore).** Telefono in verticale, parte bassa nel pugno come
il manico, cima in alto. **Lo schermo è la faccia del dritto, dalla parte del palmo**; il dorso è il rovescio. La normale
della faccia è l'asse z del dispositivo (riferimento D di `motion-frames.js`). In attesa lo schermo del destro guarda a
sinistra, quello del mancino a destra: la regola «schermo = palmo» vale per tutte e due le mani. Nella piattaforma:
`grip: 'paddle'` (elenco chiuso `GRIPS`) e `sports['table-tennis'].presa = 'stretta-di-mano'`, senza toccare il contratto.
**Laccio da polso** consigliato online, **obbligatorio allo stand** (lo staff non avvia la partita senza).

**Postura.** In piedi di fronte allo schermo, piedi alla larghezza delle spalle, ginocchia morbide, telefono davanti
all'anca del braccio che gioca, all'altezza della vita, gomito piegato e vicino al fianco.

**Mano libera e mancini.** La mano libera resta rilassata: non tiene nulla e non serve al servizio (lancio automatico nel
v1). «Mancino» si sceglie sul telefono con un doppio tocco e in fiera ogni visitatore riparte destro (lezione B46: un tocco
solo invertiva la mano per tutti i visitatori dopo, A5 §5.5). La mano si applica in un solo punto: `forHand(ω, hand, 'axial')`.

**Spazio.** Cerchio libero di circa 1,5 m di raggio, nessuno sul lato del dritto né davanti, almeno 2 m dallo schermo o
dal ledwall, pavimento non scivoloso [IPOTESI, da verificare allo stand].

**Sicurezza per costruzione.** L'intensità arriva al massimo con il drive personale (`pDriveDps`, §3.8): **un gesto più
ampio non dà alcun vantaggio**. Niente smash, lanci o richieste di forza.

| Dire | Non dire |
|---|---|
| «Tienilo come una racchetta da ping pong: stretta di mano» | «Colpisci più forte che puoi», «Più veloce!» |
| «Schermo dalla parte del palmo: è il dritto» | «Fai un grande swing» |
| «Colpi corti, di polso e avambraccio» | «Corri verso la palla» (ti muovi da solo) |
| «Colpisci quando la palla è davanti a te» | «Gira il telefono per mirare» (la direzione viene dal tempo) |
| «Laccio sempre al polso» | «Schiaccia!» (gesto rimandato e pericoloso) |

## 3. Modello di controllo

### 3.1 Calibrazione specifica

Il gesto di calibrazione non rappresenta quello di gioco (dritto di calibrazione 143 °/s contro 1005 °/s in partita
[M] A5 §5.3) e la calibrazione esplicita non regge la coda dello stand (A5 §1 p. 7). Si calibra **solo ciò che serve, senza
chiedere colpi**: al posto di un dritto e un rovescio di calibrazione ci sono i 5 scambi di prova (scelta riportata in
`SPORTS_COMPARISON.md` §1).

| Passo | Cosa si misura | Primitiva | Durata obiettivo |
|---|---|---|---|
| 1. Mano | destro (base) o mancino | — | 0 s |
| 2. Posa ferma «Pronto» | deriva, rumore p90, gravità; controllo: cima in alto (\|ĝ·ŷ_D\| ≥ 0,7) e schermo verticale (\|ĝ·ẑ_D\| ≤ 0,5) [IPOTESI; tennis `upright` 0,72, A1 §4.2] | `still` (600 ms) | ≤ 3 s |
| 3. Calibrazione giocando | `pBlockDps`, `pDriveDps` per lato dai colpi veri dei 5 scambi di prova col robot | `angular-peak` | dentro il riscaldamento |

- **Non serve una direzione «avanti».** Il v1 decide solo con grandezze legate alla gravità o al riferimento del
  dispositivo; l'imbardata, inaffidabile nel tennis (metà dei colpi entro ±58° [M] A5 §3.4), non entra in nessuna decisione.
- **Senza posa ferma entro 8 s** si parte con le soglie di base e un avviso, senza blocco (decisione B28, A5 §5.5).
- **Ricalibrazione rapida:** `still` gira sempre; tra un punto e l'altro 600 ms di telefono fermo aggiornano deriva,
  rumore e gravità in silenzio. Lo staff ha «Ricalibra» col mouse (1 s fermo).
- **Profilo:** `makeCalibrationProfile({ hand, grip: 'paddle', gravity, gyroBias, noiseDps })`, poi
  `withSportCalibration(p, 'table-tennis', { presa, pBlockDps, pDriveDps, timingOffsetMs, faceCredible })`: l'estensione
  non tocca quella degli altri sport.

### 3.2 Primitive usate e combinazione

| Primitiva (`PRIMITIVES`) | Uso | Stato |
|---|---|---|
| `still` | calibrazione e ricalibrazione passiva | esiste (`createStillDetector`) |
| `angular-peak` | presenza del colpo, istante dell'impatto (vertice della parabola), picco, ampiezza, durata, asse | esiste (`createAngularPeakDetector`), parametri §3.8 |
| `reversal` | fine della carica: separa preparazione e colpo (uso aggiunto qui, riportato in `SPORTS_COMPARISON.md` §3) | esiste (`createReversalDetector`), asse = asse tipico (`meanAxis`), azzerato a ogni punto |
| `wrist-roll` | rimandata (sidespin, flick) | non implementata |
| `short-linear` | rimandata: rete di sicurezza per spinta e blocco se il picco angolare non basta (§12) | PROPOSTA, non implementata |

Combinazione sul telefono, sullo stesso flusso di `SensorFrame` (`runPrimitives`):
1. `createOrientationFilter` stima q; corregge con la gravità solo da quasi fermi (< 120 °/s, A1 §1.6), quindi nel colpo
   integra il solo giroscopio a partire da una posa corretta.
2. A ogni `angular-peak` di fase `peak` si allegano i valori all'istante del picco: apertura, giro attorno alla verticale,
   faccia che avanza (§3.4). L'aiuto generico «orientamento al picco» (q interpolato a `truePeakT`) **non esiste: è una
   proposta alla piattaforma**.
3. Un `reversal` entro 400 ms prima del picco [IPOTESI] aggiunge il motivo `prep-reversal`.
4. Il telefono manda **tutti** i candidati (messaggio `gc`), anche `cancel` con il motivo; «è un colpo» lo decide il PC,
   che conosce la palla (separazione che nel tennis ha funzionato, A5 §9). I parametri arrivano al telefono già risolti
   nel `cfg` del messaggio `welcome`; la pagina del controller è quella generica della piattaforma
   (`MULTISPORT_ARCHITECTURE.md` §3–4): il tennis tavolo non ha codice proprio sul telefono.

### 3.3 Macchina a stati del gesto

```mermaid
stateDiagram-v2
    [*] --> Calibrazione
    Calibrazione --> Pronto: posa ferma 600 ms, telefono dritto
    Calibrazione --> Pronto: 8 s senza posa ferma, soglie di base e avviso
    Pronto --> InCorsa: media di omega ≥ on
    InCorsa --> InCorsa: verso invertito con omega ≥ on, riparte come gesto nuovo
    InCorsa --> Annullato: buco ≥ gap oppure durata ≥ maxDur
    InCorsa --> Annullato: media sotto on per offRatio senza picco valido
    InCorsa --> Picco: picco passato, peak ≥ minPeak, angolo ≥ minAngle, durata ≥ minDur
    Picco --> Rientro: candidato inviato al PC
    Rientro --> Pronto: refractory finito, o subito con un gesto nel verso opposto
    Annullato --> Pronto: candidato cancel con il motivo
    Picco --> Valutazione: sul PC, con lo stato della palla
    Valutazione --> Trattenuto: debole e dal lato opposto a quello atteso
    Valutazione --> Colpo: dentro la finestra d'impatto
    Valutazione --> Scartato: fuori finestra, nessuna palla in arrivo, rientro
    Trattenuto --> Scartato: entro prepHoldMs arriva un gesto opposto più forte
    Trattenuto --> Colpo: prepHoldMs scaduto, ancora dentro la finestra
    Colpo --> [*]
    Scartato --> [*]
```

Sul telefono: `Pronto → InCorsa → Picco/Annullato → Rientro`. Sul PC: `Valutazione → Trattenuto → Colpo/Scartato`. Dal
`Picco` partono insieme il rientro e la valutazione.

| Stato | Ingresso | Uscita | Timeout | Annullamento (`reasons`) |
|---|---|---|---|---|
| InCorsa | media EMA ≥ `on` (`on` ≥ 4 × rumore personale) | picco valido o fine sotto `on·offRatio` | `maxDur` 400 ms | `gap`, `dur>maxDur`, `peak<minPeak`, `angle<minAngle`, `reversed` |
| Rientro | dopo ogni picco | fine del `refractory` (solo stesso verso) | `refractory` 120 ms | gesto nello stesso verso → `refractory`; il ritorno in posa nel verso opposto diventa un candidato che il PC scarta (`recovery`) |
| Valutazione | candidato `peak` al PC | colpo, trattenuto o scarto | — | `no-ball`, `too-early`, `too-late`, `recovery` |
| Trattenuto | < `prepWeakRatio` × colpo tipico e lato opposto all'atteso | gesto opposto ≥ `prepStrongRatio` × questo, o scadenza | `prepHoldMs` 120 | `prep-then-stroke` |

**Finestra d'impatto (PC).** T_c = istante in cui la palla raggiunge il punto di contatto, D = ritardo dello schermo:
finestra `[T_c + D − earlyMs, T_c + D + lateMs]`. Dentro la finestra un gesto più forte di 1,15× sostituisce quello in
attesa (regola del tennis, A2 §2.4, da rimisurare). Gesto arrivato prima di T_c: contatto a T_c. Arrivato dopo (gesto
tardo o latenza): contatto calcolato sullo stato della palla all'istante vero del picco, riavvolgendo la sola palla (al
più `lateMs` + p99 della latenza), con la correzione visiva sfumata in 2–3 fotogrammi [IPOTESI].

### 3.4 Grandezze misurate e stimate

| Grandezza | Tipo | Sensore e formula | Unità | Affidabilità | Saturazione |
|---|---|---|---|---|---|
| ω nel riferimento D | MISURATA | giroscopio a 60 Hz sul web (cap di Chrome, Safari, Firefox [U] A6 §B1) | °/s | alta; assi di Chrome Android verificati, **iPhone mai** (A1 §0 p. 4) | ≥ 1000 °/s garantiti dal CDD [U] A6 §B4; 2000 dichiarati dall'app del tennis, non verificati per modello |
| Istante del picco t_pk | MISURATA (interpolata) | vertice della parabola sui 3 campioni grezzi (±0,5 campioni) | ms | buona; un colpo di 100 ms ha 6 campioni [C] | col picco tagliato il vertice si sposta [DA MISURARE] |
| Picco \|ω\| | MISURATA | vertice ≤ 1,15 × campione | °/s | buona sotto il fondo scala | flag `SAT_GYRO`: si usano ampiezza e durata |
| Accelerazione lineare a_D | MISURATA | accelerometro senza gravità | m/s² | il segno regge, il modulo no | ±8 g, saturo nel 97% delle partite di tennis [M] A5 §3.2 |
| Alto nel riferimento D | STIMATA | filtro d'orientamento | unitario | errore mediano 2,6° al primo istante fermo dopo il colpo, assi giusti [M] `docs/b74/verifica-assi.md` | — |
| Apertura della faccia θ | STIMATA | n = s·R(q_pk)·ẑ (s = +1 dritto, −1 rovescio); θ = asin(n·ŷ_W) | ° (+ aperta) | [DA MISURARE]; legata alla gravità, non all'imbardata | ω saturo → `faceConf` ridotta |
| Giro attorno alla verticale | STIMATA | turn = Σ (R(q)·ω_D)·ŷ_W·dt sul gesto | ° | **dubbia con questa presa**: nel tennis, telefono dritto nel pugno, asse al picco con \|cos\| 0,11–0,42 rispetto alla verticale (5 gesti, 1 persona [M] `docs/b74`) | come sopra |
| Faccia che avanza | STIMATA | segno di ω_x al picco (la cima si muove lungo ±z con v_z = L·ω_x [C]) e di ∫a_z dt dall'inizio al picco | ±1 | [DA MISURARE]; non usa né gravità né imbardata | il segno di a_z regge anche saturo |
| Velocità della pala | **STIMA** | \|ω_pk\|·r_eff, r_eff 0,35 m [IPOTESI] | m/s | bassa in assoluto, utile in relativo | limite `paddleSpeedMaxMps` |
| Intensità | DERIVATA | clamp((pk − pBlock)/(pDrive − pBlock), 0, 1) per lato | 0…1 | buona se pBlock/pDrive vengono da colpi veri | saturo: da ampiezza e durata |
| Errore di tempo τ | CALCOLATA (PC) | t_pk(PC) − (T_c + D) − offset personale | ms | orologio min-RTT, residuo 0,8 ms [M] A2 §5.2; D da misurare (`natpf_lag_measure`) | — |
| Latenza | MISURATA | arrivo sul PC − t_pk | ms | p50 38, p90 47 in LAN, 1 persona [M] A2 §5.2 | — |
| Imbardata della faccia | **NON USATA** | — | — | ±58° nel tennis [M] | — |
| Percorso della pala (su/giù) | NON MISURATA (v1) | dedotto dall'apertura (§4); `lift` solo registrato | — | — | — |

**Dritto o rovescio: sviluppo della decisione «verso attorno alla verticale».** Due indizi e un voto. A) Giro attorno alla
verticale (decisione dell'orchestratore, come nel tennis). B) Faccia che avanza (aggiunta di questo documento): con la
parte bassa come perno la cima si muove lungo la normale dello schermo con velocità L·ω_x, e il colpo avanza sempre con
la faccia che colpisce; pronazione dell'avambraccio e rotazione attorno alla verticale danno lo stesso segno [C]. A e B
d'accordo → `side:agree`; uno solo deciso → vale quello; in contrasto o entrambi incerti → lato della palla (`side:ball`).
Quale indizio diventa primario lo decide il replay etichettato (§10).

### 3.5 Mappatura gesto → `SportAction`

Un solo tipo nel v1: `stroke`. Blocco, drive, topspin e spinta non sono classi: emergono da intensità e apertura (§4).
Esempio (orologio del PC; destro, dritto un po' in anticipo, faccia chiusa):

```json
{
  "v": 1, "sport": "table-tennis", "type": "stroke", "t": 183402.6, "source": "motion", "confidence": 0.74,
  "params": {
    "sideSign": 1, "sideConf": 0.82, "intensity01": 0.63, "peakDps": 660, "paddleSpeedEstMps": 4.0,
    "faceOpenDeg": -14, "faceConf": 0.6, "timingErrMs": -48, "latencyMs": 41,
    "durMs": 117, "angleDeg": 52, "saturated": 0
  },
  "reasons": ["peak>=minPeak", "side:agree", "side=ball", "window:in", "face:credible", "prep-reversal"],
  "candidates": [{ "kind": "reversal", "t": 183291.0 }, { "kind": "angular-peak", "t": 183402.6 }]
}
```

`sideSign` +1 dritto, −1 rovescio, già «come un destro» (il mancino è riflesso prima); `intensity01` = (660 − 250)/(900 −
250) con i valori di base; `paddleSpeedEstMps` = 660 °/s × π/180 × 0,35 m [C, STIMA]; `timingErrMs` < 0 = in anticipo.

### 3.6 Gesto intenzionale o accidentale

- **Isteresi:** inizio con media ≥ `on`, fine sotto `on × offRatio`. **Soglie legate al rumore:** `on` ≥ 4 × e `minPeak`
  ≥ 5 × il rumore p90 della posa ferma (regola del tennis, A1 §4.1): il tremolio non parte mai.
- **Refractory solo nello stesso verso:** il colpo che segue la carica nel verso opposto non è bloccato. **Rientro:** gesto
  opposto entro `recoverWindowMs` e sotto `recoverRatio` × il colpo.
- **Contesto della palla, il filtro più forte:** fuori dalla finestra nessun gesto colpisce; resta nel registro col motivo.
- **Confidenza registrata ma non decisiva nel v1:** nel tennis saturava vicino a 1 e non separava i colpi giusti (A1 §5.2).
  Decidono soglie esplicite; la confidenza si tara sul replay etichettato prima di usarla.
- **Motivi leggibili** (≤ 40 caratteri): `peak>=minPeak`, `angle<minAngle`, `gap`, `reversed`, `refractory`, `recovery`,
  `no-ball`, `too-early`, `too-late`, `prep-held`, `prep-then-stroke`, `side:agree`, `side:turn`, `side:lead-face`,
  `side:ball`, `side:conflict`, `face:credible`, `face:sat`, `sat-gyro`, `weak<block`.

### 3.7 Gesture set v1 e rimandati

| Gesto | v1 | Lettura | Motivo |
|---|---|---|---|
| Dritto / rovescio | sì | voto A+B, ripiego sulla palla (§3.4) | base dello sport |
| Intensità continua (blocco ↔ drive) | sì | picco relativo al proprio colpo | un valore continuo regge meglio di una classe |
| Apertura (chiusa = topspin, aperta = spinta/backspin) | sì, **dietro un cancello**: usata solo se il protocollo §10 la dimostra credibile, altrimenti spin dall'intensità | θ all'impatto | cuore del tennis tavolo, ancora non misurata |
| Direzione dal tempo (anticipo = incrociato) | sì | τ (§4) | nel tennis rango tempo → rimbalzo 0,86 contro 0,35 della cima [M] A5 §3.4 |
| Direzione dalla faccia | peso 0 | imbardata | ±58° [M]; si accende solo con prova contraria |
| Sidespin, flick | rimandati | `wrist-roll` | rotazione sul manico misurata e mai usata nel tennis (A2 §1.5) |
| Smash dedicato | rimandato | — | gesto ampio, rischio di sicurezza |
| Servizio con effetto | rimandato | — | prima si validano gli scambi |

### 3.8 Parametri di tuning

Schema di `resolveTuning` in `tuning.v1.js` (strati `defaults < sport < device < player < player.sports < difficulty < session`, ordine corretto dopo la revisione del 29/11; lo strato
`defaults` è lo schema dello sport, `MULTISPORT_ARCHITECTURE.md` §7). **Nessuna soglia del tennis per omissione:**
`createAngularPeakDetector` completa le chiavi mancanti con `PEAK_DEFAULTS`, che sono i valori del tennis; una prova
verifica che il tennis tavolo passi **tutte** le chiavi di `PEAK_DEFAULTS`. Ogni valore è [IPOTESI] e [DA MISURARE].

| Parametro | Iniziale | Unità | Strato | Nota |
|---|---|---|---|---|
| `on` / `offRatio` | 90 / 0,6 | °/s / — | defaults (player alza col rumore) | tennis 140 |
| `minPeak` / `minAngle` | 160 / 8 | °/s / ° | defaults | tennis 230 / 18: i blocchi sono piccoli |
| `minDur` / `maxDur` | 33 / 400 | ms | defaults | 33 ms = 2 intervalli a 60 Hz |
| `refractory` / `plateau` | 120 / 33 | ms | defaults | tennis 170 / 40 |
| `smooth` (α dell'EMA) | 0,7 | — | defaults | ritardo 7 ms invece di 13,6 ms con 0,55 [C] |
| `gap` | 100 | ms | defaults | tennis 140: inghiottirebbe un colpo intero |
| `sameAxisDot` / `rawDrop` / `rawFall` / `topCap` / `reportWeak` | −0,3 / 0,88 / 0,97 / 1,15 / 0,5 | — | defaults | forma del picco: si parte dai valori del tennis, scritti in chiaro e da rimisurare |
| `prepHoldMs` / `prepWeakRatio` / `prepStrongRatio` | 120 / 0,6 / 1,2 | ms / — / — | defaults | tennis 250 ms |
| `recoverWindowMs` / `recoverRatio` | 400 / 0,8 | ms / — | defaults | rientro deciso sul PC |
| `sideConfMin` / `turnMinDeg` / `leadAccMin` | 0,5 / 4 / 0,15 | — / ° / m/s | defaults | tennis `netTurn` 4° |
| `earlyMs` / `lateMs` / `dirSpanMs` / `perfectMs` | 220 / 100 / 90 / ±35 | ms reali | difficulty | §7; tennis `timingSpan` 115–280 ms |
| `timingOffsetMs` | 0, impara (limiti −60…+160) | ms | player | anticipo nel tennis +116–121 ms [M]: qui da misurare |
| `displayLagMs` | misurato (0–200) | ms | device / session | mai misurato allo stand (A5 §3.1) |
| `pBlockDps` / `pDriveDps` | 250 / 900, poi p20/p80 degli ultimi 12 colpi per lato | °/s | player | — |
| `rEffM` / `paddleSpeedMaxMps` | 0,35 / 12 | m / m/s | defaults | 2000 °/s × 0,35 m = 12,2 m/s [C] |
| `faceClosedDeg` / `faceOpenDeg` | −12 / +15 | ° | defaults (+ player) | zona neutra in mezzo |
| `faceUseForSpin` / `faceYawWeight` | false / 0 | — | defaults / session | cancelli §3.7 |
| `gyroFullScaleDps` / `rateHz` / `hapticHitMs` | 2000 / 60 / 25 | °/s / Hz / ms | device | da misurare per modello |

## 4. Fisica e simulazione

**Base:** derivata da `site/js/match/physics.js` (Magnus vettoriale, eventi, rimbalzo interpolato, rng iniettato, A4 §3.2),
**non** dal motore NATPF (g 9,15, niente Magnus, integratore copiato in 6–7 punti, A4 §3.1 e §3.4).

**Stato.** Palla: p (m), v (m/s), ω (rad/s), ultimo tocco, rimbalzi per lato, stato del servizio. Pala di ciascun
giocatore, logica e non collisore: punto di contatto, normale, velocità stimata. Tempo di simulazione (s), stato del
generatore. Assi come `physics.js`: x larghezza, y alto, z lunghezza, rete a z = 0, chi gioca a z > 0.

**Forze in volo.** Gravità; resistenza F_D = ½ρAC_D|v|v; Magnus F_M = ½ρAC_L|v|²(ω̂ × v̂) con C_L funzione di S = r|ω|/|v|
(struttura standard, A6 §A3); spin che decade esponenzialmente. Velocità reali per riferimento: topspin di dritto
18,3–23,6 m/s con 110–137 giri/s, smash 21,7–27,4 m/s (Xie et al. 2002 [S] A6 §A1).

| Grandezza | Valore iniziale | Fonte e verifica |
|---|---|---|
| Palla | 2,7 g, 40 mm | [U] Law 2.3.1–2.3.3 |
| Tavolo | 2,74 × 1,525 m, piano a 0,76 m | [U] Law 2.1.1 |
| Rete | 15,25 cm, pali 15,25 cm oltre le linee laterali: lunga 1,83 m | [U] Law 2.2.2–2.2.3; lunghezza [C] |
| ρ aria, g | 1,20 kg/m³, 9,81 m/s² | [IPOTESI] aria standard a circa 20 °C |
| C_D | 0,50 | [IPOTESI]. Verifica [C]: la velocità cala del 29% in 2,45 m, compatibile con il «circa 29% prima del rimbalzo» del topspin (Xie [S]) |
| C_L | 0,3 a S ≈ 1, lineare in S fino a un tetto | [IPOTESI]: a 15 m/s e 120 giri/s dà ≈ 19 m/s² ≈ 1,9 g [C]. Plausibilità: con 110 giri/s invece di 80 la palla arriva 1 m oltre il fondo 27 ± 5 ms prima (Kidokoro et al. [S]); condizioni iniziali da ricostruire |
| Decadimento dello spin | 0,2 s⁻¹ | [C] da «spin −3–4% prima del rimbalzo» (Xie [S]) con 0,15–0,2 s di volo [IPOTESI] |
| Restituzione palla-tavolo | **0,91 con l'aria attiva** | Law 2.1.3: da 30 cm a circa 23 cm [U]. Senza aria √(23/30) ≈ 0,88; con C_D 0,50 serve 0,91 (0,88 dà 21,6 cm) [C]. La prova è sull'altezza |
| Attrito palla-tavolo μ_t | 0,25 | [IPOTESI]. Verifica: il rimbalzo cambia la velocità orizzontale di −3,1…+2,6 m/s (Kidokoro [S]) |
| Inerzia | I = ⅔ m r² (guscio sottile) | [C]. `physics.js` usa la sfera piena (2/7 e 2,5/r): qui l'impulso che annulla lo slittamento è ⅖·m·\|s\| e Δω = 1,5·J/(m r) |
| Pala-palla e_p, μ_p | 0,80 / 0,6 | [IPOTESI], tarati sui banchi e a sensazione |

**Tavolo e rete.** Attraversamento del piano y = 0,76 + r interpolato nel passo; restituzione che sale un poco col topspin
e scende col taglio entro limiti (come `physics.js`); impulso tangenziale limitato da μ_t(1+e)|v_y|: il topspin scappa,
il taglio frena. Bordo superiore buono, fianco no [IPOTESI: articolo non letto in A6, da verificare sul PDF 2026]. Rete
con attraversamento di z = 0 interpolato su |x| ≤ 0,915 m; appena sotto il nastro e veloce la palla passa rallentata
(`net`, `tape: true`), più in basso cade dal suo lato.

**Contatto pala-palla (impulso).** Pala di massa infinita. u = v − v_pala; slittamento s = u_t + ω × (−r n). J_n =
−(1+e_p)·m·(u·n)·n; J_t = −min(μ_p|J_n|, ⅖·m·|s|)·ŝ; v' = v + (J_n + J_t)/m; ω' = ω + ((−r n) × J_t)/I. n viene dal lato e
dall'apertura misurata (se credibile); v_pala = intensità × `paddleSpeedMaxMps` lungo un percorso dedotto dall'apertura
(chiusa → dal basso in alto, aperta → avanti e in basso): **STIMA dichiarata**. Lo spin in uscita nasce dal contatto.

**Strato arcade (dichiarato).**
1. **Solutore di mira assistito:** tempo → lato, intensità → profondità, apertura → altezza sul nastro; un solutore
   coerente con l'integratore (come `aimShot`/`spinAimShot`) trova la velocità che ci arriva con lo spin del contatto.
   Uscita = miscela fisica/soluzione col peso α (`aimBlend`, §7): α = 1 la palla va dove il gesto chiede, α = 0 solo fisica.
2. **Mira dal tempo:** x_bersaglio = W·clamp(τ/`dirSpanMs`, −1, 1)·sideSign nel riferimento di chi colpisce (destrorso,
   riflesso per il mancino): dritto in anticipo → a sinistra, incrociato; in ritardo → lungolinea; rovescio speculare.
3. **Spin in arrivo attenuato** di κ (`spinInEffect`, §7): 1 realistico, 0,3 per principianti.
4. **Tempo scalato:** la simulazione avanza di k × il tempo reale (`timeScale`); le traiettorie restano identiche nella
   forma; le finestre del gesto restano in ms reali e si convertono. Rischio: palla che «galleggia» (gravità apparente
   k²·g), da valutare in playtest.
5. **Movimento automatico:** piano d'intercetto con lo **stesso integratore** (mai una copia): contatto dopo il rimbalzo,
   a un'altezza comoda, sul lato atteso; il personaggio si sposta lì.

**Passo fisso e determinismo.** Loop a 1/240 s con accumulatore e disegno interpolato (`createLoop`, A4 §8.3); `rng`
iniettato (`mulberry32`), un seme per partita e sotto-semi per punto; nessun `Math.random` nel gameplay (prova sul sorgente).
Gli ingressi si registrano col loro istante di simulazione: stessa registrazione + stesso seme = stessa partita, bit per bit.

**Da evitare.** *Palla che attraversa la pala:* a 25 m/s fa 10,4 cm per passo [C], più del suo diametro; il contatto è un
evento logico all'istante calcolato con lo stato interpolato, mai un test di sovrapposizione (stesso metodo per rete e
tavolo). *Angoli casuali:* l'esito di chi gioca dipende solo da tempo, lato, intensità e faccia (stesso gesto → stesso esito,
A5 §5.4); la dispersione esiste solo negli errori della CPU, dal seme, con limiti per livello. *Integratori duplicati:*
previsione, solutore e simulazione chiamano la stessa funzione di passo.

## 5. Regole e modalità

**Ufficiali:** *ITTF Statutes 2026*, in vigore dal 1/1/2026, https://db.ittf.com/sites/default/files/public/2026-02/2026_Statutes_v1_consolidated_clean.pdf [U] (A6 §A1).

| Regola | Articolo | Nel gioco |
|---|---|---|
| Game a 11, dal 10-10 due punti di scarto | 2.11.1 | sì |
| Partita al meglio di un numero dispari di game | 2.12.1 | 1, 3 o 5 dal menu |
| Servizio ogni 2 punti, dal 10-10 uno a testa | 2.13.3 | sì |
| Nel game dopo riceve per primo chi ha servito per primo | 2.13.6 | sì |
| Cambio campo a ogni game, nell'ultimo possibile a 5 punti | 2.13.7 | solo segnalato (la camera resta dietro a chi gioca) |
| Let: servizio che tocca la rete ed è altrimenti corretto | 2.9.1 | sì |
| Servizio: lancio quasi verticale ≥ 16 cm senza spin, palla dietro la linea di fondo, prima sul proprio campo | 2.6.1–2.6.4 | il servizio automatico li rispetta per costruzione |
| Restituzione valida, doppio rimbalzo, palla al volo sopra il tavolo | capitolo 2 | [DA VERIFICARE] numeri d'articolo, non letti in A6 |
| Expedite system dopo 10 minuti | 2.15.1–2.15.4 | escluso (game molto più corti), dichiarato |

**Arcade (configurabile, sempre segnalata a schermo con «Arcade»).**

| Opzione | Base | Fiera | Differenza dall'ufficiale |
|---|---|---|---|
| Lunghezza | game unico a 11 | game unico a 7 | punti |
| Scarto | 2 punti | 2 punti, punto decisivo sul 6-6 attivabile [IPOTESI, come la fiera del tennis] | tetto |
| Servizio | automatico per tutti (v1) | automatico | nessun gesto |
| Servizio semplificato (lancio automatico, si colpisce con un gesto) | spento | spento | **solo dopo** aver validato gli scambi |
| Chi serve | alternanza ITTF | opzione «serve sempre il visitatore» | alternanza |
| Assistenza | strato arcade §4, livelli §7 | Facile | fisica guidata |

**Non mescolare:** due configurazioni separate (`ITTF_2026`, `ARCADE`) con prove proprie; l'ufficiale non ha opzioni arcade
salvo il servizio automatico, dichiarato; la modalità va nel registro di ogni partita.

## 6. Camera, presentazione, feedback audiovisivo e aptico

**Camera.** Terza persona dietro e sopra chi gioca, fissa (nessuna scossa), piccolo inseguimento laterale con zona morta;
circa 1 m sopra il piano del tavolo e 2 m dietro la propria linea di fondo, sguardo verso la rete, campo visivo adattato
alla forma dello schermo (concetto di `natpf_camera.js`) [IPOTESI]. Tavolo intero e rete sempre in vista; personaggio
semitrasparente quando copre la palla; ombra della palla sempre visibile (altezza e rimbalzo), segno del rimbalzo per
0,5 s, scia corta che mostra la curva.

**Identità distinta dal tennis.** Suoni brevi e secchi (pala più chiara con più intensità, tavolo «tic», rete «tap»,
pavimento), sala da club con riverbero corto, niente folla da stadio; palla arancione su tavolo blu, colori dell'HUD diversi
dal tennis, contatore «Scambio 12». Voce solo in inglese (score, «Let», «Game point», «Match point», «Game»); testi a schermo
in italiano, sul telefono IT/EN per ciascun giocatore (A5 §5.5). Dopo ogni colpo, per 1 s: «Presto / Giusto / Tardi», lato
(D/R) e una piccola pala con l'apertura misurata (solo se `faceUseForSpin`).

**Testi per gli errori comuni** (`ControllerFeedback`: `text` ≤ 80 caratteri, `code` stabile; al più uno ogni 3 colpi):

| Codice | Testo |
|---|---|
| `tt.early` | Troppo presto: aspetta che la palla rimbalzi dal tuo lato |
| `tt.late` | Troppo tardi: colpisci quando la palla è davanti a te |
| `tt.side` | Palla sul rovescio: fai avanzare il dorso del telefono |
| `tt.face.open` / `tt.face.closed` | Faccia troppo aperta: la palla vola lunga / Faccia troppo chiusa: la palla va in rete |
| `tt.big` / `tt.weak` | Più corto: bastano polso e avambraccio / Gesto troppo lento: un colpo secco di polso basta |
| `tt.grip` / `tt.strap` | Tieni il telefono dritto, schermo dalla parte del palmo / Metti il laccio al polso, poi tocca Pronto |
| `tt.still` | Fermo un attimo: sto misurando il telefono |

**Aptica.** Impulso corto quando il colpo è riconosciuto, schema diverso per gli errori. **Mai unico segnale**: Safari su
iPhone e Firefox Android non hanno `navigator.vibrate` [S] A6 §B3; testo e codice bastano da soli (regola del contratto).
La vibrazione parte dopo la decisione del picco; il suo rumore sui sensori va misurato [DA MISURARE].

## 7. Avversario e difficoltà

Il robot lanciapalle (riuso di `natpf_ball_machine.js`, A4 §8.3) serve ad allenamento e tutorial: frequenza, lato (dritto,
rovescio, alterno, sorteggiato col seme), velocità e spin regolabili. La CPU («Avversario» a schermo: «CPU» non era capito,
A5 §5.5) usa lo stesso integratore e lo stesso contatto di chi gioca. Il livello cambia reazione, errori, varietà e finestra,
non solo la velocità:

| Parametro | Facile | Medio | Difficile |
|---|---|---|---|
| Reazione della CPU prima di muoversi | 250 ms | 180 ms | 120 ms |
| Errore di posizione della CPU (σ) | 25 cm | 15 cm | 8 cm |
| Errore base per colpo (cresce con velocità, spin e angolo ricevuti) | 10% | 5% | 2% |
| Varietà della CPU | 2 zone, solo topspin | 3 zone, topspin e taglio | 5 zone, cambi di ritmo, blocchi |
| Finestra di chi gioca `earlyMs` / `lateMs` | 260 / 130 ms | 220 / 100 ms | 180 / 80 ms |
| Assistenza `aimBlend` α / `spinInEffect` κ | 0,7 / 0,3 | 0,5 / 0,6 | 0,3 / 0,9 |
| `timeScale` | 0,65 | 0,75 | 0,85 |

Tutti [IPOTESI]: si tarano con banchi senza grafica, criteri automatici in CI e impronte delle partite (lezione
`audit:legend`, A5 §5.4). In fiera «Su misura»: un parametro tra Facile e Difficile si aggiusta tra un punto e l'altro verso
una quota di punti vinti da fissare dopo la baseline (il tennis puntava al 65%, A4 §4.3). Errori della CPU solo dal seme.

## 8. Tutorial e allenamento

**Tutorial ≤ 60 s** prima della prima partita, saltabile dallo staff col mouse. Nessuna schermata chiede un gesto per
andare avanti: dopo 8 s senza gesto si prosegue (B28). Passi: (1) presa e laccio, foto vera + animazione 3D, destro o
mancino, 10 s; (2) posizione e «Fermo un attimo» (§3.1), 5 s; (3) dritto, 3 palle del robot senza punteggio, 12 s;
(4) rovescio, 3 palle, 12 s; (5) direzione, «Prima = incrociato, dopo = lungolinea», 2 palle con bersaglio, 10 s;
(6) 5 scambi di prova col robot (calibrazione giocando), poi la partita.

- **Niente clip video generate** (vincolo di prodotto, A5 §6): animazione 3D verificata facendo passare la posa disegnata
  dal telefono simulato (`tools/test/platform-sim.mjs`) e dal rilevatore vero (A5 §5.3), più foto vere.
- **Allenamento senza punteggio:** robot sul dritto, sul rovescio, alterno, bersagli di direzione; esercizio della faccia
  solo a cancello §3.7 aperto.
- **Errori comuni → correzione:** braccio intero → `tt.big`; colpo prima del rimbalzo → `tt.early`; lato sbagliato →
  `tt.side`; faccia → `tt.face.*`; telefono steso → `tt.grip`.

## 9. Vertical slice

**Perimetro.** Un tavolo; chi gioca contro il robot e poi contro la CPU (Facile e Medio); Android sul web e nell'app (iPhone
solo dopo la verifica degli assi); calibrazione §3.1; catena del gesto §3 (picco, orientamento al picco, voto del lato,
finestra sul PC); fisica §4 con strato arcade; servizio automatico; punteggio a 11 (ufficiale a 1 game e arcade); camera
§6; suoni base e cinque chiamate vocali; testi IT (EN dal telefono); registro §11; prove §10. Prerequisito
(`MULTISPORT_ROADMAP.md` §2): latenza fine a fine misurata con un telefono vero, ritardo dello schermo compreso.

**Fuori.** Servizio con gesto, sidespin, smash, flick, servizi con effetto, doppio, due persone sullo stesso schermo, gioco
tra due computer, chiosco e pannello dello staff completi, moviola, musica, personalizzazione, app a 200 Hz («fase B», non
fatta nemmeno nel tennis: A1 §0 p. 3), expedite system.

**Criteri di accettazione.**
1. *Funzionali (sì/no):* scambi completi contro robot e CPU; partita a 11 corretta in tutte le prove di regola; lato,
   intensità e tempo cambiano la palla come previsto; stesso seme + stessa registrazione = stessa partita; nessuna soglia
   del rilevatore presa per omissione da `PEAK_DEFAULTS`; prove §10 verdi.
2. *Misurati* (metriche del tennis tavolo di `PLAYTEST_PROTOCOL.md` §8, più le nostre): scambi per punto, % di colpi corti
   riconosciuti, % dritto/rovescio corretti, % faccia aperta/chiusa come richiesta, gesti doppi entro 250 ms, falsi
   trigger in preparazione; falsi colpi al minuto (attesa, rientro, finte); latenza picco → PC p50/p90; quota di colpi in
   finestra; riconoscimento dello sport in 10 s; senso di controllo (questionario, `PLAYTEST_PROTOCOL.md` §5).
3. **I numeri obiettivo si fissano dopo la baseline:** prima misura con i valori di §3.8 su almeno 3 persone (una mancina)
   e 2 telefoni; gli obiettivi si scrivono dopo, come miglioramento sulla baseline.

## 10. Test

**Unitari (Node, deterministici).** Fisica: caduta da 30 cm → 23 cm ± 0,5 cm con l'aria; calo del topspin coerente con il
29%; Magnus nel verso giusto; variazione al rimbalzo entro −3,1…+2,6 m/s; nessun attraversamento di pala, rete e tavolo
fino a 30 m/s; passo 1/240 contro riferimento a 1/2400 (punto di rimbalzo entro 1 cm [IPOTESI]); impronta bit per bit di
una partita con seme. Regole: 11-9, 10-10 → 12-10, alternanza ogni 2 poi ogni 1, let, cambio a 5, game successivo.
Contratti: `checkSportAction` e `makeControllerFeedback` su tutte le uscite dell'adattatore.

**Replay con etichette** (`replay.js`: `rowsToFrames`, `matchEvents` con tolleranza 50 ms, `compareConfigs`). Registrazioni
dalla prova guidata «colpo richiesto» (il robot lancia, lo schermo chiede il colpo: l'etichetta è l'intenzione), salvate
nella diagnostica locale con consenso e copiate nei dati di prova senza dati personali. I sintetici (`platform-sim.mjs`)
provano la logica ma **non tarano** (il telefono finto del tennis aveva gli assi sbagliati, A5 §1 p. 11).

| Caso | Come si genera | Cosa si controlla |
|---|---|---|
| Colpi corti (≤ 100 ms, 6 campioni) | sintetico `bell` con σ 20–30 ms; registrato «blocco» | trovato, istante entro ±8 ms, intensità bassa |
| Colpi rapidi | registrato «drive» e flick; saturazione simulata | `sat-gyro` quando serve; intensità da ampiezza e durata |
| Dritto e rovescio | registrato, tutte e due le mani | lato giusto per indizio A, B e voto; ripiego sulla palla |
| Blocchi | registrato «blocco» su palla veloce | sopra `minPeak`, non preso per rumore |
| Direzione laterale | «incrociato» e «lungolinea» richiesti | rango τ → lato del rimbalzo; imbardata mai usata |
| Falso gesto | sistemare la presa, grattarsi, indicare, passare il telefono | nessun colpo fuori finestra; motivo `no-ball` |
| Preparazione senza impatto | «solo carica, poi fermo» | `prep-held` → scartato |
| Due gesti ravvicinati | robot con 2 palle a 0,6 s; sintetico carica + colpo + rientro | un colpo per palla; carica e rientro scartati |
| Mani e giocatori diversi | ≥ 3 persone, ≥ 1 mancina, 2 telefoni | metriche per gruppo; nessun segno sparso |
| Stabilità negli scambi veloci | robot a frequenza crescente per 60 s | nessun colpo perso o doppio; latenza stabile |

**Dispositivo.** Ordine degli assi e segni con `scoreGyroOrder` su Android web, app Android e iPhone (mai verificato);
frequenza vera e buchi; fondo scala osservato per modello; buchi con il palmo sullo schermo (nel tennis tocchi e buchi
correlavano 0,87 [M] A5 §3.2); rumore della vibrazione; Wake Lock.

**Playtest.** Intenzione etichettata, identificativo anonimo di sessione, modello del telefono da un elenco chiuso dello
stand, **una sola variabile cambiata per giornata** (A5 §9 p. 6). Domande: che sport è (dopo 10 s); il colpo è partito
quando volevo; la palla è andata dove volevo.

## 11. Telemetria specifica

Righe filtrate da `sanitizeTelemetry` con elenco chiuso di campi; i campi vietati (`TELEMETRY_FORBIDDEN`: nome, email, ip,
user agent, campioni grezzi…) si tolgono sempre. I campioni grezzi restano nella diagnostica locale.

| Riga (`k`) | Campi |
|---|---|
| `tt.stroke` | `sideSign`, `sideSrc` (agree/turn/lead/ball), `sideConf`, `expectedSide`, `peakDps` (a 10), `durMs`, `angleDeg`, `faceDeg` (a 5°), `faceConf`, `timingErrMs`, `latencyMs`, `inWindow`, `sat`, `outcome` (in/net/long/wide/miss), `rallyIdx` |
| `tt.reject` | `reason`, `peakDps`, `dtFromWindowMs` (falsi colpi e cariche) |
| `tt.point` | `winner` (player/cpu), `cause` (net/out/miss/double-bounce/let), `rallyLen`, `server` |
| `tt.game` | punteggio, `durationS`, `mode` (ittf/arcade), `level`, `timeScale`, `seed` |
| `tt.session` | `platform` (android-web/android-app/ios-web), `rateHz`, `gapCount`, `satRate`, `displayLagMs`, `calibMs`, `hand` |

## 12. Rischi specifici

| Rischio | Prob. | Impatto | Rilevamento | Mitigazione |
|---|---|---|---|---|
| Carica letta come colpo del lato opposto: errore n. 1 del tennis, 5 episodi [M] A5 §1 p. 2 | alta | alto | replay «preparazione senza impatto», `tt.reject` | finestra della palla, `reversal`, trattenuta 120 ms, lato atteso |
| Verso attorno alla verticale debole con questa presa (\|cos\| 0,11–0,42 nel tennis [M]) | media | alto | replay dritto/rovescio per indizio | indizio B, voto, ripiego sulla palla |
| Gesti troppo corti per 60 Hz | media | alto | colpi corti nel replay | parabola, `minDur` 33 ms, EMA leggera; 200 Hz nell'app come fase dopo |
| Giroscopio saturo nei colpi secchi (CDD: solo 1000 °/s) | media | medio | `SAT_GYRO`, `satRate` | intensità da ampiezza e durata; `faceConf` ridotta |
| Apertura della faccia poco credibile | media | medio | protocollo faccia chiusa/aperta | cancello `faceUseForSpin`, spin dall'intensità |
| Palmo sullo schermo → buchi nei campioni sul web | alta | alto | `gapCount` con la presa nuova | app Android allo stand (campioni in buffer, A1 §2.2), velo sui tocchi, prova prima delle foto |
| Anticipo sistematico più forte (palla più rapida) | alta | medio | `timingErrMs` | misura dello schermo, offset personale, finestre larghe, `timeScale` |
| Ritmo troppo veloce per i visitatori | alta | alto | scambi brevi, abbandoni | `timeScale`, riscaldamento col robot, Facile in fiera |
| Telefono che scivola o colpisce qualcuno | bassa | alto | segnalazioni dello staff | laccio obbligatorio, gesti corti senza vantaggio dai gesti ampi, spazio segnato |
| iPhone con assi o segni diversi | media | alto | `scoreGyroOrder` | iPhone fuori dalla slice fino alla verifica |
| Spinta quasi lineare non vista dal picco angolare | media | medio | spinte etichettate mancate | `minPeak` più basso col contesto della palla; `short-linear` dopo |
| Copie divergenti dell'integratore | bassa | alto | prova bit per bit previsione = simulazione | una sola funzione di passo |
| Sembra un tennis piccolo | media | medio | prova dei 10 s | spin, suoni, camera e gesti corti (§1) |

## 13. Lezioni del tennis applicate

| Si riusa | Perché |
|---|---|
| Nucleo del rilevatore di picco con istante dalla parabola | stessi picchi e istanti del tennis sui dati veri del 28/10 (README della piattaforma) |
| Rilevamento sul telefono, decisione sul PC con la palla | la latenza LAN non è il problema (p50 38 ms [M]) |
| Direzione dal tempo | rango 0,86 contro 0,35 della cima [M] |
| Esito deterministico, seme iniettato | serve per misurare e tarare (A5 §5.4) |
| Calibrazione giocando, una sola presa insegnata, foto + animazione verificata | coda dello stand; tre prese in un mese nel tennis (A5 §5.3) |
| Wake Lock, velo sui tocchi, «Fissa app», orologio min-RTT, copie dei messaggi | i guasti in fiera erano di sistema (A5 §1 p. 8) |
| Prova guidata con intenzione, una variabile al giorno | i registri del tennis non avevano l'intenzione (A5 §1 p. 10) |

| NON si ricicla | Perché |
|---|---|
| Soglie del tennis (`on` 140, `minPeak` 230, `refractory` 170, `gap` 140…) | tarate su swing ampi e in parte sull'ordine sbagliato degli assi (A5 §1 p. 5) |
| Classificatore a cascata dei sei colpi, `VERTICAL`, `gesture-intent` | fragile: correggendo gli assi il tipo cambiava nel 50–58% dei colpi [M] |
| Direzione dalla cima (imbardata) | ±58° [M] |
| Finestre del tennis (0,115–0,28 s) e correzione fissa di 100 ms in fiera | altra distanza; effetto della correzione non dimostrato (A5 §1 p. 3) |
| Fisica del motore NATPF (g 9,15, niente Magnus, rimbalzo 0,77) | non è tennis tavolo e ha 6–7 copie (A4 §3.4) |
| Messaggio `sw` e confidenza usata per decidere | schema del tennis; la confidenza non separava i colpi |

## 14. Domande aperte (solo quelle che bloccano)

1. **Presa e tocchi:** con lo schermo dalla parte del palmo, i buchi nei campioni sul web sono accettabili? Serve una prova
   di 10 minuti su un Android prima di foto e animazioni. Se no: dorso = dritto, oppure solo app.
2. **Telefoni dello stand:** quali modelli, con quale fondo scala del giroscopio? Blocca intensità e gestione della saturazione.
3. **Allo stand si usa l'app Android?** Se sì i buchi da tocchi spariscono (buffer) e i 200 Hz diventano possibili.
4. **Formato fiera:** game a 7 con punto decisivo sul 6-6, o a 7 con 2 punti di scarto senza tetto?

## 15. Moduli, file previsti e confine con la piattaforma

```
natpf-sport/                          app sorella (MULTISPORT_ARCHITECTURE.md §3; proposta, non esiste)
  src/shared/                         dell'orchestratore: loop a passo fisso 1/240 con accumulatore, rng, ScoreRules, camera
  src/sports/table-tennis/            unica cartella dell'assegnatario B (tennis tavolo)
    manifest.js                       id 'table-tennis', grip 'paddle', spazio 1,5 m di raggio, livelli, telemetria §11
                                      (elencato in src/sports/index.js dall'orchestratore)
    tuning.v1.js                      schema dei parametri §3.8 (valori, limiti, unità); il cfg per il telefono
    adapter.js                        gc + stato della palla → SportAction 'stroke' (finestra, trattenuta, voto del lato)   MS-TT-03
    physics.js, contact.js            palla, passo ed eventi (da site/js/match/physics.js); impulso pala-palla            MS-TT-01
    aim.js, intercept.js              solutore assistito e mira dal tempo; piano d'intercetto e movimento automatico     MS-TT-01
    rules.js                          ITTF_2026 e ARCADE sull'interfaccia ScoreRules (award, labels, server, isOver)     MS-TT-02
    scene.js, hud.js, audio.js        scena three.js e camera §6, HUD, eventi → suoni, testi IT/EN dei feedback          MS-TT-04
    ai.js                             CPU a livelli e robot lanciapalle                                                  MS-TT-05
    tutorial.js                       tutorial §8                                                                        MS-TT-06
    test/                             prove §10; registrazioni etichettate senza dati personali                          MS-TT-07
```

Sul telefono nessun file del tennis tavolo: la pagina generica del controller (`site/js/controller/`, assegnatario A)
esegue le primitive con il `cfg` ricevuto. L'aiuto «orientamento al picco» si chiede alla piattaforma (orchestratore o A).

**Interfacce della piattaforma usate (esistono):** `makeSensorFrame`, `makeGestureCandidate`, `makeSportAction`,
`makeControllerFeedback`, `makeCalibrationProfile`, `withSportCalibration`, `sanitizeTelemetry` (`motion-contracts.js`);
`createAngularPeakDetector`, `createStillDetector`, `createReversalDetector`, `runPrimitives` (`motion-primitives.js`);
`createOrientationFilter`, `forHand`, `quatRotate` (`motion-frames.js`); `resolveTuning`, `diffTuning` (`tuning.js`);
`createControllerSession` (`controller-session.js`); `rowsToFrames`, `matchEvents`, `compareConfigs` (`replay.js`).

**Confine.** Il tennis tavolo non scrive in `site/js/platform/` e la piattaforma non importa nulla dello sport. Ciò che serve
a più sport si propone alla piattaforma come primitiva o aiuto generico, con prova e, se cambia un contratto, con
`MOTION_CONTRACT_VERSION` più alto (oggi: l'«orientamento al picco», §3.2). Nessun file del tennis (`natpf-tennis/`,
`site/js/tennis/`) cambia; i suoi moduli si leggono come riferimento o si importano per alias in sola lettura solo se sono
foglie (A4 §9.2).
