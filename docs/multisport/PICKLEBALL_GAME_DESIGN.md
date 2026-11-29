# Pickleball · documento di game design tecnico

## 0. Stato del documento

- **Stato: proposta.** Del pickleball non esiste ancora codice: niente `natpf-sport/`, niente `src/sports/pickleball/`.
  Esiste solo la base comune `site/js/platform/` (contratti, primitive `still`, `angular-peak`, `reversal`, parametri a
  strati, sessione del controller, replay), implementata e provata ma **non collegata** a nessun gioco
  (`site/js/platform/README.md`). Data: 29/11/2026. Autore: agente C (pickleball), dentro il pacchetto `docs/multisport/`.
- Documenti collegati: `MOTION_CONTROLLER_SPEC.md` (sensori, filtri, latenza), `MULTISPORT_ARCHITECTURE.md` (cartelle,
  manifest, strati di taratura), `SPORTS_COMPARISON.md`, `PLAYTEST_PROTOCOL.md`, `MULTISPORT_BACKLOG.md` (MS-PB-01…07).
- Legenda: **[U]** fonte ufficiale letta · **[S]** fonte secondaria · **[C]** nostro calcolo · **[M]** misurato nel tennis
  (sessioni vere, con file e riga) · **[IPOTESI]** scelta di progetto da verificare · **[DA MISURARE]** valore che si fissa
  solo dopo la baseline (`PLAYTEST_PROTOCOL.md`) · **[NV]** regola o dato non verificato sul testo.
- I rimandi «audit A1 §…» … «audit A6 …» puntano ai rapporti in `docs/multisport/audit/`; le sigle tra apici inversi
  come `NI:440` o `NSO:376` sono i file del tennis abbreviati come in quei rapporti (audit A2, intestazione).

Fonti esterne usate (ricerca del 29/11/2026):

| Fonte | Uso | URL |
|---|---|---|
| *2026 USA Pickleball Official Rulebook* [U] (copia di Pickleball Canada; le pagine usapickleball.org davano 404) | regole e articoli | https://pickleballcanada.org/wp-content/uploads/2026/03/2026-Official-Rulebook-EN.pdf |
| *2026 Rulebook Change Document* [U] (17/12/2025, mod. 30/01/2026) | rally scoring 2026 | https://pickleballcanada.org/wp-content/uploads/2026/04/2026-Rulebook-Change-Document-EN.pdf |
| *Equipment Standards Manual* **2021** [U, datato] | palla | https://www.pickleball.ph/uploads/1/2/5/9/125919777/-_official_equipment_standards_manual.pdf |
| Steyn et al., arXiv:2501.00163 (dic. 2024) [S/modello] | Cd, Cl, drop, spin | https://arxiv.org/html/2501.00163v1 |
| Scientific American, 01/10/2024 [S] | velocità del servizio e a rete | https://www.scientificamerican.com/article/pickleball-physics-explained-from-balls-and-paddles-to-shots/ |
| Chromium, WebKit, Firefox (sorgenti), W3C DeviceOrientation ED 18/11/2026, Android CDD 15 [U] | 60 Hz, unità, fondo scala | elenco in `MOTION_CONTROLLER_SPEC.md` §1 |

## 1. Obiettivo di prodotto e identità

**Obiettivo.** Un pickleball singolo (1v1 contro l'avversario del computer) in cui lo smartphone è il paddle e la
decisione che conta è **tocco o attacco**: un dink morbido che resta basso nella kitchen avversaria, oppure un drive che
punisce la palla alta. Deve funzionare in fiera (partite brevi, staff con il solo mouse) e online.

Pilastri, in ordine di importanza:

1. **Asse continuo morbido ↔ forte.** Non sei «colpi» da indovinare: un solo gesto, più corto e controllato o più ampio
   e veloce. La differenza tra dink e drive si deve vedere (velocità, arco), sentire (suono) e leggere (barra d'intensità).
2. **La kitchen conta davvero.** Dove stai decide che cosa puoi fare: la volée è vietata dentro la zona di non-volley e
   l'inerzia di una volée forte vicino alla linea può farti sbagliare anche a palla morta (11.A.2 [U]).
3. **Ritmo.** Dink lenti (volo ~1 s [C]) interrotti da accelerazioni improvvise (~0,34 s da kitchen a kitchen [C],
   0,2 s negli scambi più veloci a rete [S]). Il gioco alterna pazienza e reazione.
4. **Pazienza imposta dalle regole.** La regola dei due rimbalzi (10.A [U]) rende il «terzo colpo» (drop) il momento
   chiave: il gioco lo insegna e lo fa sentire.

| | Tennis (prodotto esistente) | Tennis tavolo (GDD gemello) | **Pickleball** |
|---|---|---|---|
| Campo e posizione | 23,8 m, corsa automatica, rete come zona d'attacco | tavolo, il corpo conta poco | 13,4 m; **la posizione rispetto alla kitchen è una regola** |
| Gesto chiave | 6 tipi di colpo + servizio | colpo corto di polso, spin | **un gesto con intensità continua** + servizio dal basso |
| Palla | veloce, spin dal tipo | leggera, spin forte | **forata, lenta, molta aria, poco spin** |
| Servizio | dall'alto, lancio | lancio ≥ 16 cm, rimbalzo sul proprio lato | **dal basso o drop serve, in diagonale oltre la kitchen** |
| Ritmo | scambi da fondo | rapidissimo | **lento/veloce alternati** |

## 2. Postura, impugnatura, spazio e sicurezza

**Impugnatura (decisione).** Telefono in verticale nel pugno, come un paddle: la parte bassa è il manico (dita attorno
ai bordi lunghi, sotto lo schermo), la cima è la testa del paddle. **Lo schermo è la faccia del dritto** e in posizione
pronta guarda il grande schermo; il dorso è la faccia del rovescio. Nel `CalibrationProfile` la presa è `paddle`
(`GRIPS`, `motion-contracts.js`) e l'«avanti» a riposo è **+z del dispositivo** (il tennis usa −z, `REST_FORWARD` in
`motion-frames.js`: `playerBasis` accetta l'asse dello sport).

Conseguenze dirette:
- **Dita fuori dallo schermo.** Nel tennis i tocchi sullo schermo producono buchi di campioni da ~200 ms (correlazione
  0,87; 15,9 buchi/min con > 50 tocchi [M] `docs/b71/sensori.md:12`); un buco > 140 ms annulla il gesto in corso
  (`PEAK_DEFAULTS.gap`). Qui la mano sta proprio sulla faccia: blocco dei tocchi sempre attivo (`site/js/tennis/phone-touch-lock.js`
  è riusabile, audit A1 §7.1) e figura dell'impugnatura che mostra le dita sotto il vetro.
- Durante il gioco lo schermo del telefono **non si vede** (guarda avanti): ogni messaggio importante sta sul PC.
- Mancino: riflessione unica con `forHand` (`motion-frames.js`); il dritto del mancino è la palla a sinistra.

**Posizione pronta.** In piedi, di fronte allo schermo, telefono davanti al petto con la cima in alto, gomito piegato.
Dink e reset: spinta corta dalla spalla, polso fermo, 20–30 cm di corsa della testa [IPOTESI]. Drive: mezzo swing dal
fianco, mai un dritto da tennis completo. Servizio dal basso: pendolo corto vicino al fianco.

**Spazio e sicurezza.**
- Raggio libero attorno a chi gioca **1,5 m**, nessuno davanti entro 2 m [IPOTESI, da confermare con lo staff].
- **Laccio da polso consigliato a casa e obbligatorio allo stand** (il richiamo di circa 2 milioni di laccetti di un
  controller da console nel 2006 è il precedente [S] `docs/hardware/ricerca-grip-controller-2026-11-18.md:35`).
- Nessun movimento pericoloso richiesto: lo spostamento in campo è **automatico** (niente passi, affondi o salti); la
  profondità si sceglie inclinando il telefono; la schiacciata nasce dal contesto (palla alta) e **non** richiede un
  gesto sopra la testa; nessuna istruzione dice «lancia» o «lascia».

## 3. Modello di controllo

### 3.1 Calibrazione specifica

Si appoggia alla calibrazione comune (≤ 10 s, `MOTION_CONTROLLER_SPEC.md` §4.1: dispositivo, mano, posa neutra con
`still`). Il pickleball aggiunge solo ciò che serve e **non blocca mai** (decisione B28 dello stand):

| Passo | Cosa si misura | Come | Dove finisce |
|---|---|---|---|
| Posa pronta (nella posa neutra comune) | «avanti» = +z; faccia verticale di riferimento λ0; inclinazione neutra per la profondità | `still` 600 ms, gravità media | `sports.pickleball.loftZeroDeg`, `tiltZeroDeg` |
| Colpi tipici | picco, ampiezza e ritmo tipici di **drive** e di **dink** | mediane mobili dei colpi veri (primi 3 dink e 3 drive del tutorial, poi in partita), con pavimenti assoluti | `typDrivePeakDps`, `typDriveAngleDeg`, `typSoftPeakDps` |
| Anticipo personale | scarto mediano tra picco e istante ideale | ultimi 12 colpi in finestra | `anticipationMs` (0–200 ms) |

Motivo dei colpi tipici imparati giocando: nel tennis il dritto di calibrazione valeva 143 °/s contro 1.005 °/s in
partita (×7) [M 23/10, audit A5 §5.3]. In fiera ogni visitatore riparte dai valori di base (destro, profilo vuoto).

### 3.2 Primitive usate e combinazione

| Primitiva (`PRIMITIVES`) | Stato | Uso nel pickleball |
|---|---|---|
| `still` | FATTO | posa pronta; inizio del servizio («pronto») |
| `angular-peak` | FATTO | **ogni colpo** e l'impatto del servizio: istante (parabola), picco, ampiezza, durata, asse |
| `reversal` | FATTO | fine del caricamento del servizio dal basso (prova che c'è un pendolo, contro i gesti casuali) |
| `orientation-hold` | PROPOSTA (piattaforma) | **profondità**: inclinazione mantenuta tra un colpo e l'altro |
| `pendulum` | PROPOSTA | v2: sostituirà il controllo «asse orizzontale + arco» del servizio quando il bowling lo costruisce |
| `short-linear`, `long-linear` | PROPOSTA | **non usate in v1**: l'accelerometro satura (96,8% delle partite di tennis [M] `docs/b73/misure-fiera-18-19.md:152-160`) e l'integrazione doppia deriva; la letteratura sui colpi usa giroscopio, picchi e zero (audit A6 C1) |
| `wrist-roll` | PROPOSTA | non usata: niente spin voluto in v1 |

Combinazione: sul telefono girano `still`, `angular-peak`, `reversal` e `orientation-hold` e producono
`GestureCandidate` (accettati e rifiutati con motivo). Sul PC l'adattatore del pickleball li combina con lo **stato
del gioco** (palla in arrivo, punti d'impatto pianificati, fase del servizio, regole) e produce una `SportAction`. Come
nel tennis: il telefono rileva, il PC decide (audit A5 §9.1).

**Lato (dritto/rovescio) dalla palla, non dal gesto.** Con la presa «dritto nel pugno» i colpi veri non girano attorno
alla verticale e il verso non distingue i lati (`docs/b74/verifica-assi.md:196-199`, audit A1 §7.2); in fiera il lato
del gesto era diverso da quello della palla nel ~36% dei colpi e, con gli assi corretti, il lato dal gesto è salito solo
dal 63% all'83% [M] (audit A5 §3.4): un colpo su sei resta sbagliato. Il lato serve solo all'animazione e alla faccia che
colpisce (+z dritto, −z rovescio): lo decide la posizione della palla rispetto all'avatar; il verso del gesto rompe
solo la parità per le palle al corpo. *(Scelta riportata in `SPORTS_COMPARISON.md` §2.)*

**Faccia e alzata.** All'impatto si calcola l'elevazione della normale della faccia che colpisce rispetto
all'orizzontale: λ = asin(n·alto) − λ0, con alto dal filtro d'orientamento (`createOrientationFilter`, trapezio: errore
sotto i 2° a 700 °/s in prova sintetica, `MOTION_CONTROLLER_SPEC.md` §5). λ > 0 faccia aperta (più alzata: drop, lob), λ ≈ 0
piatta (drive), λ < 0 chiusa (rete). L'inclinazione rispetto alla gravità è più affidabile della direzione orizzontale,
che non ha riferimento assoluto (cima ±58° nel tennis [M]); resta [DA MISURARE] sui colpi veri.

**Direzione laterale dal tempo** (regola «Classica» del tennis, `NSO:376`): in anticipo = incrociato, in ritardo =
lungolinea. La faccia orizzontale (imbardata) ha peso 0 in v1: nel tennis metà dei colpi stava entro ±58° e il tempo
spiegava il rimbalzo molto meglio della cima (rango 0,86 contro 0,35 [M] `docs/b73/misure-fiera-18-19.md:51-65`). Si
accende solo se il replay del pickleball mostra una credibilità sufficiente.

**Profondità con `orientation-hold` (decisione).** Il corpo non si misura, quindi l'avatar si muove da solo in
laterale; la **profondità** la sceglie chi gioca, tra un colpo e l'altro. Partendo dalla posa pronta, inclinare la cima
del telefono verso la rete (schermo verso il basso) di almeno 35° e tenere 300 ms = **«Avanti»**: l'avatar sale alla
linea della kitchen. Inclinarla verso di sé (schermo verso l'alto) di almeno 40° = **«Indietro»**: torna a fondo campo.
Telefono dritto = resta dove sei. A 4 m/s l'avatar copre i ~4,5 m tra fondo e linea in ~1,1 s [C]: chi sale subito dopo
un drive viene colto nella zona di transizione, come nel gioco vero. Riscontro: indicatore «Fondo · Linea» e bersaglio
fantasma sul campo del PC, impulso breve su Android. Perché non altro: i tocchi sullo schermo-faccia fanno buchi nei
campioni, i passi veri non si misurano e sarebbero un rischio; un'inclinazione tenuta è una posa ferma, lontana dai
picchi dei colpi. Rischio dichiarato: «Indietro» somiglia alla faccia aperta (§3.6, §12); variante da confrontare nel
replay: solo «Avanti» con rientro automatico sul lob avversario.

### 3.3 Macchina a stati del gesto e del servizio

Gesto durante lo scambio (sul PC, per chi gioca):

```mermaid
stateDiagram-v2
    [*] --> TraIColpi
    TraIColpi --> TraIColpi: posa tenuta 300 ms, nuova profondità
    TraIColpi --> PallaInArrivo: colpo dell'avversario, piano con punti V e B
    PallaInArrivo --> Finestra: t oltre t_contatto meno early
    PallaInArrivo --> TraIColpi: palla che va fuori, lasciata
    Finestra --> Colpo: picco valido vicino a V o a B
    Finestra --> Trattenuto: gesto debole, oppure V vietata con aiuto attivo
    Trattenuto --> Colpo: gesto più forte entro l'attesa, oppure rimbalzo avvenuto
    Trattenuto --> Mancato: attesa scaduta senza gesto valido
    Finestra --> Mancato: t oltre t_contatto più late
    Colpo --> Accompagnamento: SportAction stroke, palla lanciata all'arrivo nel punto
    Accompagnamento --> TraIColpi: rotazione sotto soglia per 70 ms, o 650 ms
    Mancato --> [*]
    TraIColpi --> Sospeso: pausa o collegamento perso
    Finestra --> Sospeso: pausa o collegamento perso
    Sospeso --> [*]: punto da rigiocare
```

Servizio (`Carica` = caricamento del servizio dal basso; `Drop` = palla lasciata cadere; `Verifica` = controlli di 7.C):

```mermaid
stateDiagram-v2
    [*] --> Chiamata
    Chiamata --> Pronto: avatar nel lato giusto, timer 10 s
    Pronto --> Carica: rotazione su asse orizzontale, inversione rilevata
    Pronto --> Drop: drop serve, posa ferma o 1,5 s
    Pronto --> Fallo: 10 s scaduti, regole complete
    Pronto --> Drop: 10 s scaduti, arcade
    Carica --> Impatto: picco con testa in salita
    Carica --> Pronto: gesto annullato, debole o buco
    Drop --> Rimbalzo: palla a terra
    Rimbalzo --> Impatto: picco valido nella finestra
    Impatto --> Verifica: SportAction serve
    Verifica --> InGioco: arco verso l'alto e testa sotto il polso, o drop serve
    Verifica --> Fallo: stima fuori dalla zona grigia, regole complete
    Verifica --> Pronto: arcade, ripeti con suggerimento, al più una volta
    InGioco --> [*]
    Fallo --> [*]
```

| Elemento | Valore di partenza | Origine |
|---|---|---|
| `early` (apertura prima del punto d'impatto) | 0,45 s | tennis 1v1 (`NSO:531-534`) [M come scelta del tennis] |
| `late` | 1,8 × ritardo pieno | tennis 1v1 |
| Attesa del gesto più forte (Trattenuto) | 0,22 s; **0,08 s** se la palla arriva a > 12 m/s e il contatto è entro 0,4 s | tennis (`NI:521-529`); riduzione [IPOTESI] per gli scambi a rete |
| Fine dell'accompagnamento | \|ω\| < 0,65 × on per 70 ms, o 650 ms | tennis (`site/js/tennis/swing-detect.js:279-286`) |
| Timeout del servizio | 10 s dalla chiamata | 6.D [U] |
| Annullamento | buco > 140 ms (`gap`), inversione (`reversed`), pausa o caduta (`controller-session.js`: l'azione interrotta torna allo sport, che rigioca il punto) | piattaforma |

V e B sono i due punti d'impatto che il piano prepara quando la palla è raggiungibile in entrambi i modi: **V** al volo
prima del rimbalzo, **B** dopo il rimbalzo. Il picco del gesto (riportato sull'orologio del PC, `lead = ttc + latenza`
come `NI:440`) sceglie il più vicino: **la volée la decide il tempo di chi gioca**, non il piano (nel tennis la decideva
il piano, `NI:221-224`). Senza questa scelta la kitchen non potrebbe contare.

### 3.4 Grandezze misurate e stimate

| Grandezza | Tipo | Da dove | Affidabilità |
|---|---|---|---|
| ω (3 assi, °/s), istante del campione | MISURATA | `devicemotion` a 60 Hz su Chrome, Safari, Firefox [U] | buona; fondo scala garantito solo ≥ 1.000 °/s (CDD [U]); nel tennis picchi fino a 1.869 °/s [M] |
| Accelerazione con e senza gravità | MISURATA | idem | satura a ±8 g nel 96,8% delle partite di tennis [M]: si usa **solo a riposo** (gravità) |
| Picco, istante del picco, ampiezza ∫‖ω‖dt, durata, asse | MISURATA (derivata) | `angular-peak` | istante buono (parabola); picco falsato se satura |
| Inclinazione a riposo (gravità) | MISURATA | `still`, filtro | buona |
| Alzata della faccia λ all'impatto | STIMATA | filtro d'orientamento integrato durante il gesto | [DA MISURARE]; peggiora con velocità e saturazione |
| Istante d'impatto sull'orologio del PC | STIMATA | sincronizzazione a RTT minimo | p50 38 ms, p90 47 ms dal picco al PC [M] `docs/NATPF_DIAGNOSI_2026-10-23.md:50` |
| Intensità 0…1 | STIMATA | picco + ampiezza + ritmo, relativi al proprio colpo tipico | [DA MISURARE] la separazione dink/drive |
| Lato | STIMATA | posizione della palla | deterministica |
| Direzione laterale | STIMATA | tempo del colpo | come il tennis |
| Testa del paddle sotto il polso | STIMATA (approssimata) | elevazione della cima (+y) all'impatto | limite in §5.2 |
| Profondità voluta | STIMATA | `orientation-hold` | [DA MISURARE] attivazioni involontarie |
| Posizione dei piedi, inerzia, contatto sotto la vita | **NON MISURATE** | simulate dall'avatar | regola spiegata a schermo |
| Spin | NON MISURATO | dal tipo d'esito (basso) | — |

### 3.5 Mappatura gesto → SportAction

Tipi: `stroke` (colpo), `serve`, `depth`. Formule [IPOTESI, pesi da adattare sul replay etichettato]:

- Picco usato: P = `peakDps`; se il campione è saturo (`QUALITY.SAT_GYRO`) P = max(picco letto, 1,6 × A/durata).
- Intensità: I = 0,5·I_abs + 0,5·I_rel (forza assoluta più relativa, come il tennis `NSI:89-94`), ciascuna
  = 0,5·n(P; 100 °/s → P_tip) + 0,3·n(A; 5° → A_tip) + 0,2·n(A/durata; 50 → 450 °/s). In I_abs P_tip = 900 °/s e
  A_tip = 80°; in I_rel i valori tipici imparati. n(·) è lineare e limitata a 0…1.
- Profondità del bersaglio oltre la rete: d = 0,6 m + 6,3 m · I^1,5 (I = 0,2 → 1,2 m, nella kitchen; 0,35 → 1,9 m;
  0,5 → 2,8 m, palla attaccabile; 0,85 → 5,5 m, profonda; 1 → 6,9 m, fuori) [C sulla formula].
- Margine sulla rete: c = 0,15 m + 0,015 m/° · λ_eff, con λ_eff = λ·w_λ, w_λ = credibilità × (1 − 0,6·I). λ_eff < −10°
  porta la palla sul nastro o in rete. Pallonetto se λ_eff ≥ 35° e I ≥ 0,45 (colmo ~3,5 m).
- Contro una palla veloce (> 12 m/s) un gesto morbido «assorbe»: velocità d'uscita ≈ 0,3 × velocità d'arrivo +
  contributo del gesto → **reset/block** nella kitchen.
- Un risolutore coerente con l'integratore (come `aimShot` di `physics.js`) trova velocità e angolo; la dispersione è
  deterministica dal seme e cresce con l'errore di tempo e con la palla bassa sotto il nastro.

Esempio (reset al volo, colpo morbido su palla veloce; `t` della `SportAction` sull'orologio del PC, quello del
candidato sull'orologio del telefono):

```json
{
  "v": 1, "sport": "pickleball", "type": "stroke", "t": 183455.9, "source": "motion", "confidence": 0.41,
  "params": { "side": "forehand", "contact": "volley", "label": "reset",
    "intensity": 0.25, "intensityAbs": 0.25, "intensityRel": 0.26, "peakDps": 310, "angleDeg": 24, "durMs": 170,
    "loftDeg": 14, "loftCred": 0.9, "timingMs": -38, "dirX": -0.45, "incomingMps": 14.2, "avatarZm": 2.41, "inKitchen": 0 },
  "reasons": ["in-window", "contact-volley", "soft-on-fast-ball"],
  "candidates": [{
    "v": 1, "kind": "angular-peak", "phase": "peak", "t": 91234.6, "confidence": 0.41,
    "reasons": ["peak>=minPeak", "angle>=minAngle", "dur>=minDur", "raw-drop"],
    "data": { "peakDps": 310, "smoothPeakDps": 262, "angleDeg": 24, "durMs": 170, "detectMs": 31,
              "axis": [0.12, 0.97, -0.2], "upAtPeak": [0.02, 0.97, 0.24] }
  }]
}
```

`dirX` va da −1 (incrociato) a +1 (lungolinea) = timingMs / (metà della finestra della direzione, 85 ms con 0,17 s);
`loftDeg` = asin(0,24) = 14° con faccia +z. Profondità: `{"type": "depth", "params": {"target": "kitchen",
"tiltDeg": -41, "holdMs": 310}}`. `confidence` si registra ma **non decide** finché non è tarata su dati etichettati
(nel tennis saturava, B77, ed era sempre 0,45 in fiera, B66).

### 3.6 Intenzionale contro accidentale

| Situazione | Difesa | Origine |
|---|---|---|
| Gesto fuori dalla finestra d'impatto | registrato come scarto con motivo, nessuna azione | tennis (`gx`), `MOTION_CONTROLLER_SPEC.md` §6.2 |
| Preparazione del drive letta come dink (errore ricorrente n. 1 del tennis, 5 episodi [M] audit A5 §1) | il gesto opposto più forte di 1,2× vince; un gesto debole aspetta 0,22 s; pausa contro i doppi picchi **solo nello stesso verso** | tennis, `angular-peak` |
| Tremolio vicino alle soglie basse del dink | picco **e** ampiezza **e** durata minimi; soglie in proporzione al rumore (`noiseDps`) | piattaforma |
| Profondità attivata dall'accompagnamento | la posa vale solo se **parte dalla posa neutra** (±20°) dopo il rientro, con \|ω\| < 60 °/s per 300 ms, e solo tra il rientro e il colpo dell'avversario | [IPOTESI] |
| «Indietro» confuso con la faccia aperta che prepara un lob | finestre diverse (profondità prima del colpo avversario, alzata all'impatto); soglia «indietro» a +40° | [IPOTESI], rischio in §12 |
| Servizio partito per sbaglio | dal basso: serve un caricamento (`reversal`) e un picco con asse orizzontale; drop: la palla cade solo da posa ferma o dopo 1,5 s | [IPOTESI] |
| Tocco sullo schermo | blocco dei tocchi; buco > 140 ms = annullato, mai un colpo inventato | tennis, piattaforma |

### 3.7 Gesture set v1

| Gesto | In v1? | Come | Motivo |
|---|---|---|---|
| Servizio dal basso (volley serve) | Sì, in «Regole USAP 2026»; opzione in arcade | `reversal` + `angular-peak` con asse orizzontale nel riferimento del giocatore, testa in salita, cima sotto l'orizzontale | identità dello sport; limiti della stima dichiarati (§5.2) |
| Drop serve | Sì, **base in fiera e nel tutorial** | qualsiasi picco valido dopo il rimbalzo | 7.D non vincola il gesto: niente falli da stima |
| Dritto / rovescio | Sì, non come gesti distinti | lato dalla palla | verso non leggibile con questa presa |
| Dink | Sì | estremo morbido dell'asse, vicino alla kitchen | cuore dello sport |
| Drop (terzo colpo) | Sì | morbido da fondo o transizione, alzata dalla faccia | regola dei due rimbalzi |
| Drive / speed-up | Sì | estremo forte; a rete anche un colpo secco (picco alto, ampiezza piccola) | contrasto tocco/attacco |
| Volley | Sì, come **tipo di contatto** | scelta V/B dal tempo | la kitchen conta |
| Block / reset | Sì, come **esito** | gesto morbido su palla veloce | stesso gesto del dink, contesto diverso |
| Lob | Sì, con soglia alta | λ_eff ≥ 35° e I ≥ 0,45; in fiera soglia 45° | nel tennis il 56–59% dei pallonetti letti nasceva da gesti forti [M] `docs/TRACCIA_PASSI.md:401-403` |
| Smash | Solo per contesto | palla sopra 1,7 m al contatto e I ≥ 0,6 [IPOTESI] | sicurezza; gesti verticali fragili nel tennis (cima della schiacciata ±87° [M]) |
| Spin voluto, Erne, ATP, servizio con spin | No (v2 o mai) | — | non misurabili con affidabilità a 60 Hz; non servono all'identità |

### 3.8 Parametri di tuning

Schema in `tuning.v1.js` (forma di `resolveTuning`: valore, limiti, unità), strati
`defaults < sport < device < player < player.sports (sports.pickleball) < difficulty < session` (ordine corretto
dopo la revisione del 29/11).

| Chiave | Valore | Limiti | Unità | Origine |
|---|---|---|---|---|
| `on` / `minPeak` / `minAngle` | 90 / 150 / 8 | 40–200 / 80–300 / 4–20 | °/s, °/s, ° | [IPOTESI]: sotto il tennis (140/230/18) perché il dink è piccolo; a rete il tennis accettava volée di 10–29° [M] `site/js/tennis/swing-detect.js:69` (diagnostiche dell'08/11) |
| `minDur` / `maxDur` / `refractory` / `gap` | 30 / 600 / 170 / 140 | — | ms | tennis; [DA MISURARE] per gesti di 5–9 campioni |
| `pTipAbsDps` / `aTipAbsDeg` | 900 / 80 | 400–1.600 / 30–150 | °/s, ° | [IPOTESI] |
| `wPeak` / `wAngle` / `wRate` | 0,5 / 0,3 / 0,2 | somma 1 | — | [IPOTESI], si adatta sul replay |
| `satRateFactor` | 1,6 | 1,2–2,2 | — | [IPOTESI] rapporto picco/media di un gesto a campana |
| `depthGamma` / `depthMinM` / `depthMaxM` | 1,5 / 0,6 / 6,9 | — | —, m, m | [C] sul campo |
| `clear0M` / `clearPerDegM` / `lobLoftDeg` | 0,15 / 0,015 / 35 | — | m, m/°, ° | [IPOTESI] |
| `loftDeadDeg` | 5 | 0–10 | ° | [IPOTESI] |
| `early` / `lateExtra` / `timingSpan` | 0,45 / 1,8 / 0,17 | — | s, ×, s | tennis 1v1 |
| `anticipationMs` (fiera) | 100 | 0–200 | ms | tennis B56; poi imparato per persona |
| `holdWaitS` / `holdWaitFastS` | 0,22 / 0,08 | — | s | tennis / [IPOTESI] |
| `depthHoldMs` / `depthMaxRateDps` / `depthFwdDeg` / `depthBackDeg` | 300 / 60 / −35 / +40 | — | ms, °/s, °, ° | [IPOTESI] relativi alla posa neutra |
| `kitchenStandoffM` | 0,25 (arcade 0,35) | 0,1–0,6 | m | [IPOTESI] distanza dell'avatar dalla linea |
| `slideBaseM` / `slidePerIntensityM` / `slidePerSpeedS` | 0,05 / 0,30 / 0,12 (arcade 0,20 su I) | — | m, m, s | [IPOTESI] inerzia |
| `momentumWindowS` | 0,6 | 0,3–1,0 | s | [IPOTESI] equilibrio ritrovato |
| `avatarAdvanceMps` | 4,0 | 2–6 | m/s | [IPOTESI] |
| `serveHeadMaxDeg` / `serveHeadGraceDeg` | 0 / 10 | — | ° | [IPOTESI] (§5.2) |
| `serveTimeoutS` | 10 | — | s | 6.D [U] |
| `scoring` / `pointsToWin` / `winBy` | `rally` / 7 / 2 (fiera) · `side-out` / 11 / 2 | 7, 11, 15, 21 | — | 4.A, 14.A, 15.C [U] |
| `assistTwoBounce` / `assistKitchen` / `assistDepth` | sì / sì / sì (arcade) · no / no / no (regole) | — | — | §5 |

## 4. Fisica e simulazione

**Integrazione.** Loop a passo fisso 1/240 s con accumulatore e `rng` iniettato (`natpf-sport/src/shared/`); la palla
si muove al massimo di ~10 cm per passo a 24 m/s [C], rete e terreno interpolati all'attraversamento come in
`site/js/match/physics.js`. Il modulo del pickleball è **derivato** da `physics.js` (stessi eventi `bounce`, `net`,
`exit`, `stop`; stessa forma di `COURTS`), non lo modifica. Una prova di caratterizzazione controlla che, con i
parametri del tennis, il derivato riproduca le traiettorie di `physics.js` entro 1 mm: così la divergenza resta visibile.
**Nessun parametro del tennis si riusa**: `physics.js` ha una resistenza lineare (0,06/s, solo orizzontale) e il Magnus
solo per il tennis; la palla forata ha resistenza quadratica circa 10 volte più forte a 20 m/s [C].

| Parametro | Valore | Fonte |
|---|---|---|
| Campo | 20 × 44 ft = 6,096 × 13,411 m (`halfW` 3,048, `halfL` 6,706) | 3.A.1 [U] |
| Kitchen (NVZ) | 7 ft = 2,134 m per lato, linee comprese; bidimensionale | 3.A.4.c [U] |
| Quadrato di servizio | dalla linea della kitchen al fondo: 4,572 m × 3,048 m | [C] da 3.A |
| Rete | 34 in = 0,8636 m al centro, 36 in = 0,9144 m ai lati (`netHeightAt`) | 3.B.6–3.B.7 [U] |
| Palla | Ø 72,9–75,4 mm, 22,1–26,5 g → modello Ø 74,2 mm, 24,3 g, A = 4,32·10⁻³ m² | ESM 2021 §2.D [U, datato]; valori medi [C] |
| Resistenza | Cd = 0,30 ± 0,02 → **a** = −k·‖**v**‖·**v**, k = ½ρCdA/m = 0,032 m⁻¹ (ρ = 1,2 kg/m³); velocità limite 17,5 m/s | Steyn [S]; [C] |
| Magnus | Cl = 0,195·S, S = ωr/v → a = 7,7·10⁻⁴ (**ω** × **v**) con ω in rad/s; a 10 giri/s e 12 m/s ≈ 0,58 m/s² (6% di g) | Steyn [S]; [C] |
| Spin | 0–15 giri/s (modello a 10, misura singola 5,9); drive con poco top spin, dink e drop senza | Steyn [S] |
| Decadimento dello spin | 0 in v1 (voli ≤ 2 s, effetto piccolo) | [IPOTESI] |
| Restituzione al rimbalzo | e = 0,64 (0,62–0,66 da 78 in → 30–34 in su granito) | ESM 2021 [U]; [C]; sul campo vero [DA MISURARE] |
| Attrito al rimbalzo, rotolamento, nastro | da tarare (`friction`, soglia di arresto, parametri del nastro per campo) | [IPOTESI]: i valori del tennis non valgono |
| Linee | servizio sulla linea della kitchen = corto (fallo); palla sulle altre linee = dentro | linea della kitchen: 7.E + 3.A.4.c [U]; altre linee [NV]; tolleranza di contatto `lineToleranceM` [DA TARARE] |

Traiettorie di riferimento con questo modello [C] (senza vento, colpo verso il centro; diventano prove di fisica):

| Colpo | Partenza | Velocità e angolo | Esito |
|---|---|---|---|
| Dink | 0,25 m dietro la linea, 0,35 m d'altezza | 5,8 m/s, 49° | margine 0,17 m, rimbalzo 1,0 m oltre la rete, volo 0,95 s |
| Drop del terzo colpo | fondo, 0,5 m | 11,6 m/s, 22,5° | margine 0,11 m, rimbalzo 2,0 m (nella kitchen), volo 0,97 s; dentro gli intervalli di Steyn (10,9–16 m/s, 12,5–22,5°) |
| Reset dalla transizione | 4,5 m dalla rete, 0,4 m | 7,8 m/s, 38° | rimbalzo 1,2 m, volo 1,03 s |
| Drive profondo | fondo, 0,8 m, 8 giri/s | 18 m/s, 12° · 21 m/s, 8° | rimbalzo 5,6 m oltre la rete; volo 0,88 · 0,74 s; arrivo 12,7 · 14,6 m/s |
| Speed-up a rete | kitchen, palla alta a 1,2 m | 15 m/s, −2° | margine 0,12 m; arriva alla linea della kitchen avversaria in 0,34 s (0,48 m d'altezza); da 0,9 m non si può tirare verso il basso |
| Lob | kitchen, 0,8 m | 10 m/s, 45–55° | rimbalzo 5,7–6,4 m (dentro); colmo 3,1–3,8 m; volo 1,5–1,7 s; a 11 m/s e 45° esce di 1 m |
| Servizio | fondo, 0,6 m | 14,4 m/s, 20,5° · 20,1 m/s, 10° | rimbalzo a 5,0 · 6,2 m; volo 1,08 · 0,82 s |

Conseguenza di progetto: il drive parte a circa 3 volte la velocità del dink e copre una distanza 3–4 volte maggiore in
meno tempo (0,74–0,88 s contro 0,95 s); l'aria frena molto i colpi forti (21 → 14,6 m/s) e rende il lob
sensibile: 1 m/s in più lo manda fuori. Il risolutore lavora su bersagli (§3.5), non su velocità grezze: la fisica dà il carattere,
il bersaglio dà il controllo.

## 5. Regole e modalità

### 5.1 Regole USAP 2026 e loro applicazione

| Regola | Rif. [U] | «Regole USAP 2026» | «Arcade» |
|---|---|---|---|
| Servizio in diagonale, oltre la kitchen; può toccare la rete, **nessun let** | 7.E | sì (il `let` di `rules.js` si disattiva) | sì |
| Volley serve: arco verso l'alto, testa non sopra il polso, contatto non sopra la vita | 7.C.1–7.C.4 | arco e testa stimati (§5.2); vita assunta dall'animazione | avviso e ripetizione (una volta), poi drop serve |
| Drop serve: nessun limite di rimbalzi | 7.D | sì | **base** |
| Rilascio senza spin, visibile | 7.B.2–7.B.3 | automatico (lo fa l'avatar) | idem |
| 10 s per servire | 6.D | fallo | drop automatico |
| Un solo servizio, niente seconda palla | [NV: articolo non letto] | `rules.js` del tennis dà la seconda palla (`site/js/match/rules.js:94-98`, `attempt = 2`): `PickleballRally` ridefinisce `fault()` per chiudere subito lo scambio, con una prova | idem |
| Due rimbalzi (servizio e risposta) | 10.A | volée = fallo | **aiuto**: il colpo aspetta il rimbalzo, con spiegazione |
| Risposta prima del secondo rimbalzo | 10.B | sì | sì |
| Doppio tocco | 10.D | non modellato (un gesto = un contatto) | idem |
| Volée iniziata fuori dalla kitchen | 11.A, 11.A.1 | fallo | aiuto: dentro la zona la volée non è offerta, il colpo aspetta il rimbalzo (spiegato) |
| Inerzia della volée, anche a palla morta | 11.A.2 + def. «Momentum» | fallo | fallo, coefficiente più basso |
| Uscire dalla kitchen con entrambi i piedi prima di una volée | 11.A.3 | fallo | aiuto: aspetta il rimbalzo |
| Colpo dopo il rimbalzo stando nella kitchen | lecito (11.A vieta solo la volée) [C] | lecito | lecito |
| Lato di servizio nel singolo dal punteggio del battitore (pari destra, dispari sinistra) | [NV, art. 4 da rileggere] | sì | sì |
| Palla che tocca il giocatore | [NV] | non modellata: l'avatar la evita sempre (semplificazione) | idem |

Punteggio (mai mescolato in una partita; la modalità è sempre scritta sul tabellone):

- **«Regole USAP 2026 · side-out»**: segna solo chi serve; game a 11 con 2 di scarto (4.A, sommario p. 1 [U]). Chiamata
  «punti del battitore – punti del ricevitore».
- **«Arcade · rally scoring»**: regola **provvisoria** USAP 2026 (14.A [U]): il punto va a chi vince lo scambio; dal 2026
  niente «freeze», quindi **il punto decisivo si fa anche in ricezione** (14.A.2, 14.A.5, Change Document §20 [U]). Chi
  vince lo scambio serve [NV]. **Proposta per la fiera: game a 7 con 2 di scarto**, il formato che 15.C.2 [U] prevede
  con il maltempo: resta un formato ufficiale e dura circa quanto la partita di tennis allo stand (74 s in media [M]
  `docs/b36/misure-torino.md:9-11`; stima: 9–13 punti × 6–9 s [IPOTESI, DA MISURARE]). A 11 per l'online.

Configurazione: `ruleset: 'usap-2026'` versionato. USAP deciderà nel 2027 se rendere definitivo il rally scoring
(15.C.2 [U]): un regolamento 2027 diventa un nuovo `ruleset`, non una modifica silenziosa.

**UPA-A (PPA Tour, MLP).** Regolamento proprio pubblicato il 4/5/2026 e in vigore dal 22/5/2026, con cartellini, video
challenge e divieto di soffiare sulla palla [S]. Il PDF non è stato trovato: **non sappiamo** se cambi punteggio,
servizio o kitchen [NV]. Il gioco segue solo USAP 2026 e non dichiara compatibilità con UPA-A.

### 5.2 Servizio dal basso: che cosa si stima davvero

- **Arco verso l'alto** (7.C.1): misurabile. Velocità della testa ≈ ω × (cima): la sua componente verticale nel
  riferimento del mondo all'impatto deve essere > 0 (`serveArcMinUp`).
- **Testa non sopra il polso** (7.C.3): approssimata con l'elevazione della cima del telefono (+y) all'impatto, che deve
  essere sotto l'orizzontale. **Limiti dichiarati**: (1) il polso non è la mano: la regola confronta la testa con
  l'articolazione del polso, noi con il pugno, e l'angolo dell'avambraccio non si misura; (2) l'orientamento all'impatto
  viene dall'integrazione del giroscopio durante un gesto rapido (correzione con la gravità spenta sopra 120 °/s);
  (3) il fondo scala può saturare. Per questo c'è una **zona grigia** di ±10° [IPOTESI, DA MISURARE]: dentro la zona il
  giudizio va a favore di chi serve; fuori, fallo in «Regole USAP», avviso e ripetizione in «Arcade».
- **Contatto non sopra la vita**: non misurabile; l'animazione colpisce sempre sotto la vita.

### 5.3 Kitchen e inerzia

1. La profondità dell'avatar ha tre stati: **fondo**, **transizione** (mentre si muove), **linea** (a
   `kitchenStandoffM` dalla linea). Chi gioca sceglie fondo o linea (§3.2, «Profondità»); il laterale resta automatico.
2. L'avatar entra nella kitchen **solo** per raggiungere dopo il rimbalzo una palla corta (B dentro la zona). Dopo il
   colpo esce da solo; finché non è fuori con entrambi i piedi (impronta di 0,3 m [IPOTESI]) il punto V non è valido
   (11.A.3).
3. Inerzia: per ogni volée si calcola lo scivolamento s = `slideBaseM` + `slidePerIntensityM`·I +
   `slidePerSpeedS`·v_avanti. Se s supera la distanza dalla linea → **fallo, anche se la palla è già morta** (11.A.2):
   lo scambio resta «in sospeso» per `momentumWindowS` (stato `settling` tra `live` e `over`) e un vincente può essere
   annullato. Esempio [C]: dalla linea a 0,25 m, una volée morbida (I = 0,2) scivola 0,11 m (valida), una volée forte
   (I = 0,9) appena arrivati a 2 m/s scivola 0,56 m (fallo).
4. Spiegazione sempre leggibile: impronte rosse sulla linea, moviola laterale di 1,5 s, testo breve (§6).

### 5.4 Due rimbalzi

Il motore conta i colpi: servizio (colpo 1) e risposta (colpo 2) devono rimbalzare prima di essere colpiti. In
«Arcade» il punto V non viene offerto: un gesto in anticipo resta trattenuto fino al rimbalzo con «Aspetta il
rimbalzo: regola dei due rimbalzi». In «Regole USAP 2026» V resta disponibile e la volée è fallo.

### 5.5 Semplificazioni arcade (configurabili, sempre spiegate)

Drop serve di base; servizio automatico dopo 10 s; aiuto dei due rimbalzi; aiuto della kitchen (11.A.1 e 11.A.3: la
volée dentro la zona non viene offerta) ma **mai** disattivazione dell'inerzia (11.A.2); margini e inerzia più morbidi; profondità assistita (`assistDepth`: dopo un tuo colpo
morbido che rimbalza nella kitchen avversaria l'avatar sale alla linea, dopo un lob avversario torna indietro; la posa
del telefono vale sempre di più) [decisione aggiunta, §14]; lato di servizio automatico.

## 6. Camera, presentazione, feedback

- **Identità distinta dal tennis.** Campo piccolo con la kitchen di un colore pieno diverso dal resto; palla gialla con
  i fori visibili; paddle pieno (senza corde); suono «pock» sintetizzato, più secco nel drive e più sordo nel dink.
- **Camera** in terza persona dietro chi gioca, più bassa e più vicina del tennis, con la linea della kitchen sempre nel
  terzo inferiore; segue l'avatar quando sale alla linea. Moviola laterale di 1,5 s per i falli di kitchen.
- **HUD**: barra «Morbido ↔ Forte» che mostra l'intensità di ogni colpo per 0,8 s (sempre nel tutorial, piccola in
  partita); indicatore della profondità («Fondo · Linea») vicino all'avatar; anello ai piedi verde fuori dalla kitchen,
  rosso dentro, pulsante finché l'uscita (11.A.3) non è completa; contatore dei dink dello scambio.
- **Testi** (italiano a schermo, inglese se scelto dal telefono; ≤ 80 caratteri, `ControllerFeedback`):

| Codice | Testo | Quando |
|---|---|---|
| `pb.fault.nvz-volley` | Fallo: volée in kitchen | volée iniziata dentro la zona |
| `pb.fault.momentum` | Fallo: l'inerzia della volée ti ha portato in kitchen | 11.A.2 |
| `pb.fault.nvz-exit` | Fallo: volée prima di uscire dalla kitchen | 11.A.3 |
| `pb.fault.two-bounce` | Fallo: volée prima dei due rimbalzi | 10.A, regole complete |
| `pb.fault.serve-short` | Fallo: servizio corto, in kitchen | 7.E |
| `pb.fault.serve-out` / `serve-net` | Fallo: servizio fuori / Fallo: servizio in rete | 7.E |
| `pb.fault.serve-head` | Fallo: testa del paddle sopra il polso | 7.C, fuori dalla zona grigia |
| `pb.fault.serve-arc` | Fallo: il servizio va colpito dal basso verso l'alto | 7.C |
| `pb.fault.serve-time` | Fallo: 10 secondi per servire | 6.D |
| `pb.hint.wait-bounce` | Aspetta il rimbalzo: regola dei due rimbalzi | aiuto attivo |
| `pb.hint.in-kitchen` | Sei in kitchen: niente volée, aspetta il rimbalzo | aiuto attivo |
| `pb.hint.too-hard` | Troppo forte per un dink: gesto più corto | dink oltre la kitchen |
| `pb.hint.early` | Troppo presto: aspetta la palla | anticipo ripetuto |

- **Voce** solo in inglese (clip brevi: «Fault», «Kitchen», «Side out», «Game point»), da generare solo con budget e
  modello approvati (audit A5 §6).
- **Vibrazione** mai unico segnale: impulso breve al contatto (più lungo nel drive), doppio al fallo, solo Android; su
  iPhone il browser non la offre [U] (audit A6 B3). Ogni evento ha anche testo, suono e immagine sul PC.

## 7. Avversario e difficoltà

L'avversario usa la stessa fisica e le stesse regole, sceglie **bersagli** con il risolutore di §3.5 e rispetta sempre
due rimbalzi e kitchen (non commette falli di regola, così ogni fallo a schermo è di chi gioca; nel tutorial ne commette
uno apposta per mostrarlo). Politica di scelta, deterministica con `rng` iniettato:

| Situazione dell'avversario | Scelte (pesi per livello) |
|---|---|
| Terzo colpo da fondo | drop (più probabile ai livelli alti), drive, raramente lob |
| Alla linea, palla bassa | dink incrociato o centrale; speed-up «a sorpresa» con probabilità bassa |
| Palla alta (colmo > rete + 0,3 m al suo contatto) | drive o smash verso i piedi di chi gioca |
| Palla veloce in arrivo | reset nella kitchen (riuscita per livello) o block |
| Chi gioca è alla linea e attaccato alla kitchen | lob (frequenza per livello) |

Varietà: mai più di 3 colpi uguali di fila; bersaglio con scarto ±0,4 m [IPOTESI]; «scambio che si scalda» (dopo 6
dink la probabilità di attacco sale, come il B42 del tennis) per tenere gli scambi brevi in fiera.

| Parametro | Facile | Normale | Esperto |
|---|---|---|---|
| Ritardo di reazione | 0,30 s | 0,22 s | 0,15 s |
| Tempo minimo garantito a chi gioca (contatto avversario → contatto) | 0,60 s | 0,45 s | 0,35 s |
| Velocità massima dello speed-up | 12 m/s | 15 m/s | 18 m/s |
| Errori del dink (rete o fuori kitchen) | 20% | 10% | 5% |
| Riuscita del drop | 50% | 65% | 80% |
| Frequenza del lob con chi gioca alla linea | 5% | 10% | 15% |

Valori [IPOTESI], tarati con banchi senza grafica e criteri automatici in CI (come `audit:legend` del tennis, audit A5 §5.4):
varietà dei colpi, lunghezza mediana degli scambi, quota di punti chiusi da falli di kitchen, tempo minimo rispettato.
Il «tempo minimo garantito» esiste perché a rete restano ~0,2 s [S] e l'anticipo umano nel tennis è di +116–121 ms [M].

## 8. Tutorial e allenamento

Tutorial ≤ 60 s, nessun passo bloccante (ogni passo avanza da solo dopo il tempo o al successo), lanciapalle
(`natpf-tennis/src/natpf/natpf_ball_machine.js` come riferimento,
audit A4 §8.3):

| Passo | Durata | Contenuto |
|---|---|---|
| 1 Presa e laccio | 8 s | foto vera + figura (niente clip generate): pugno sotto lo schermo, schermo verso la TV, laccio |
| 2 Posa pronta | 4 s | telefono fermo: calibrazione della posa (`still`) |
| 3 Dink | 14 s | 3 palle lente: «colpo corto e morbido»; barra Morbido ↔ Forte |
| 4 Drive | 10 s | 3 palle alte: «ampio e veloce»; la barra mostra la differenza |
| 5 Kitchen e profondità | 14 s | «inclina in avanti per salire alla linea»; l'avversario fa un fallo di kitchen e la moviola lo spiega |
| 6 Servizio | 8 s | drop serve: la palla cade, colpisci dopo il rimbalzo |

**Prova senza punteggio** (Allenamento): esercizi «solo dink», «drop dal fondo», «difesa a rete» (reset), «servizio dal
basso»; contatori di riuscita, nessun punteggio.

| Errore comune | Come lo riconosce il gioco | Aiuto |
|---|---|---|
| Dink troppo forte | I > 0,4 con bersaglio nella kitchen | `pb.hint.too-hard` + barra |
| Colpo in anticipo | timingMs mediano < −120 ms su 5 colpi | `pb.hint.early`; anticipo imparato |
| Preparazione presa per colpo | candidati `reversed` seguiti da colpo mancato | figura «un solo gesto in avanti» |
| Volée in kitchen | fallo 11.A | moviola + anello rosso |
| Salire subito dopo il servizio | profondità «linea» prima del terzo colpo | messaggio sui due rimbalzi |
| Servizio dal basso con la cima in alto | testa nella zona grigia o sopra | figura del pendolo; proposta del drop serve |
| Dita sullo schermo | buchi di campioni con tocchi | «Dita sotto lo schermo» sul PC |

## 9. Vertical slice

**Dentro.** Un campo, una camera, singolo contro l'avversario a livello Normale; drop serve (servizio dal basso dietro
interruttore); asse continuo dink ↔ drive con barra; scelta V/B dal tempo; profondità con `orientation-hold`; kitchen
(11.A, 11.A.2 con moviola, 11.A.3); due rimbalzi (aiuto e fallo); rally scoring a 7 e side-out a 11 per le prove delle
regole; testi IT/EN dei falli; telemetria di §11; Android Chrome, app Android, prova minima su iPhone Safari.

**Fuori.** Doppio; spin voluto; gesto di smash; livelli Facile ed Esperto; voce; pannello dello staff e registro dello
stand; online; tutorial definitivo; profondità assistita come valore di base (resta interruttore).

**Criteri di accettazione** (oltre ai 12 comuni di `MULTISPORT_ROADMAP.md` §4):

1. Il replay etichettato (prova guidata, ≥ 3 persone, dink e drive richiesti) separa dink e drive; soglia fissata
   **dopo la baseline** [DA MISURARE].
2. Differenza percepibile: domanda «capivo se avevo fatto un tocco o un colpo forte» ≥ soglia dopo la baseline;
   velocità media dei drive ≥ 2,5 volte quella dei dink nel registro [C dal modello].
3. Falsi trigger tra un colpo e l'altro e attivazioni involontarie della profondità per minuto: soglie dopo la baseline.
4. Ogni fallo di kitchen e dei due rimbalzi ha testo, moviola e codice nel registro (prova automatica: 100%).
5. Latenza picco → PC non peggiore del tennis (p50 38 ms, p90 47 ms [M]).
6. Determinismo: stessa sequenza di azioni e stesso seme → stessa impronta della partita.

## 10. Test

| ID | Caso | Tipo | Atteso |
|---|---|---|---|
| T-SRV-1 | drop serve nel quadrato giusto, con tocco del nastro | regole | valido, nessun let |
| T-SRV-2 | servizio sulla linea della kitchen | regole | `serve-short` |
| T-SRV-3 | servizio dal basso: cima a −25° e arco in salita (frame sintetici) | adattatore + regole | valido |
| T-SRV-4 | cima a +20° (fuori dalla zona grigia) / +5° (dentro) | adattatore | fallo in «Regole» / valido; in arcade ripetizione |
| T-SRV-5 | 10 s senza servizio | regole | fallo («Regole»), drop automatico («Arcade») |
| T-DNK-1 | dink: picco 220 °/s, 18°, 200 ms, λ +20°, dalla linea | adattatore + fisica | I < 0,35, rimbalzo nella kitchen avversaria, margine 0,1–0,4 m |
| T-DRP-1 | drop dal fondo con λ +15° | fisica | passa la rete, rimbalzo entro 2,13 m |
| T-DRV-1 | drive: 1.100 °/s, 95°, 260 ms, λ 0° | adattatore + fisica | I > 0,8, rimbalzo oltre 5 m, dentro |
| T-DRV-2 | stesso drive con giroscopio saturo a 1.000 °/s | adattatore | I entro ±0,1 dal caso non saturo (riserva A/durata) |
| T-VOL-1 | picco vicino a V, avatar fuori dalla kitchen, dopo i due rimbalzi | piano + regole | volée valida |
| T-KIT-1 | picco vicino a V con avatar dentro la kitchen | regole | «Regole»: `nvz-volley`; «Arcade»: trattenuto fino a B |
| T-KIT-2 | volée vincente forte a 0,2 m dalla linea | regole | `momentum` dopo la palla morta; punto annullato |
| T-KIT-3 | colpo dopo il rimbalzo dentro la kitchen | regole | lecito |
| T-2B-1 | risposta al volo / terzo colpo al volo | regole | «Regole»: `two-bounce`; «Arcade»: attesa + `wait-bounce` |
| T-2B-2 | palla che rimbalza due volte | regole | punto a chi ha colpito |
| T-DIR-1 | stesso colpo con timingMs −85, 0, +85 | adattatore | dirX −1, 0, +1; bersaglio incrociato, centro, lungolinea |
| T-INT-1 | serie di gesti da 150 a 1.400 °/s | adattatore | I monotona; profondità e velocità monotone |
| T-INT-2 | tocco contro colpo potente: dink di T-DNK-1 e drive di T-DRV-1 dalla stessa posizione | adattatore + fisica | velocità d'uscita ≥ 2,5×; suono e barra diversi; etichette `dink` e `drive` |
| T-DEP-1 | posa −40° tenuta 320 ms dalla neutra, tra i colpi | primitiva + adattatore | `depth` kitchen |
| T-DEP-2 | stessa posa durante l'accompagnamento, o tenuta 200 ms, o con 90 °/s | primitiva | nessuna azione |
| T-SCO-1 | side-out: tabella di partite note (side-out, 10-10, 12-10) | regole | punteggi e lati di servizio corretti |
| T-SCO-2 | rally a 7: punto decisivo in ricezione | regole | game a chi riceve |
| T-AI-1 | 200 scambi senza grafica per livello | banco | varietà, tempo minimo, nessun fallo dell'avversario |
| T-DET-1 | partita con seme fisso | integrazione | impronta identica |

**Replay con etichette**: le registrazioni della prova guidata (`{t, gesto atteso, lato, intensità attesa}`) si
rigiocano con `replay.js` (`rowsToFrames`, `matchEvents` con tolleranza 50 ms, confronto di due configurazioni); dink
richiesti, drive richiesti, posa di profondità richiesta e **movimenti accidentali registrati** (gesti tra i colpi,
accompagnamenti fermi) diventano prove di regressione, come `tools/test/session-28-10.data.mjs` nel tennis.

**Sul dispositivo**: Android Chrome, app Android, iPhone Safari. Su iPhone l'ordine degli assi non è mai stato
verificato (audit A1 §0.4): prima di tarare si registrano campioni grezzi e si controlla con `scoreGyroOrder`.

## 11. Telemetria specifica

Righe del registro dello sport, filtrate da `sanitizeTelemetry` con elenco chiuso (mai nomi, campioni grezzi, rete):

| Riga | Campi |
|---|---|
| `pb.shot` | side, contact (volley/bounce), label, intensity, peakDps, angleDeg, durMs, sat, loftDeg, loftCred, timingMs, dirX, incomingMps, avatarZm, inKitchen, outcome (in/net/out/fault), landZm, assist |
| `pb.reject` | motivo del candidato rifiutato, fase di gioco, peakDps, angleDeg |
| `pb.depth` | from, to, tiltDeg, holdMs, fase (tra i colpi o fuori finestra), assisted |
| `pb.serve` | kind (drop/volley), headDeg, arcUp, verdict, faultCode |
| `pb.fault` | code, slideM, distLineM, ballDead |
| `pb.point` | mode, ruleset, server, rallyShots, dinkCount, durationMs, endReason |
| `pb.game` | mode, pointsToWin, score, durationMs, abandoned |
| `pb.label` | solo nella prova guidata: gesto atteso, intensità attesa (l'etichetta d'intenzione che al tennis mancava, audit A5 §1) |

## 12. Rischi specifici

| Rischio | Impatto | Mitigazione | Misura |
|---|---|---|---|
| Dink e preparazione del drive si somigliano | colpi sbagliati, frustrazione | arbitraggio del tennis, attesa breve, replay | falsi positivi per minuto |
| Anticipo forte sulle palle lente (tennis: +179 ms a 15 km/h, +246 ms sulle smorzate [M] `docs/b36/misure-torino.md:59-62`) | dink giudicati «presto» | finestra allargata per palle lente (×15/\|vz\| fino a ×1,8, `NSO:184-185`), anticipo imparato | scarto di tempo per velocità della palla |
| Alzata λ letta male nei colpi rapidi o saturi | drive in rete o lunghi | peso λ decrescente con I; credibilità | errore λ su colpi richiesti |
| Profondità mai usata o attivata per sbaglio (anche «Indietro» scambiato per una faccia aperta) | kitchen che non conta / avatar che corre | tutorial, `assistDepth`, riarmo dalla neutra, variante «solo Avanti» nel replay | attivazioni involontarie, uso per partita |
| Falli di kitchen sentiti come ingiusti (i piedi non si muovono davvero) | abbandono | moviola, anello ai piedi, margini arcade | quota di punti chiusi da falli; domanda 2 del questionario |
| Scambi a rete troppo rapidi per latenza e anticipo | punti persi senza capire | tempo minimo garantito dall'avversario | punti persi senza gesto |
| Tocchi sulla faccia (= schermo) | buchi e gesti annullati | blocco dei tocchi, figura della presa | buchi per minuto |
| iPhone: assi non verificati, niente vibrazione | lato e alzata sbagliati | verifica degli assi prima della taratura; feedback mai solo tattile | prova sul dispositivo |
| Regole fraintese (side-out) | confusione in fiera | rally a 7 in fiera, chiamata chiara | domanda 2 |
| Scambi infiniti di dink | partite lunghe allo stand | scambio che si scalda | durata delle partite |
| Regole che cambiano (2027) o UPA-A diverso | gioco «sbagliato» per i praticanti | `ruleset` versionato, modalità dichiarata | — |
| Palla del 2021 (ESM datato) | rimbalzo diverso dal reale | parametri nello schema, prova con praticanti | domanda 1 ai praticanti |
| Telefono che sfugge nel drive | sicurezza | laccio obbligatorio allo stand, nessun gesto sopra la testa | segnalazioni dello staff |

## 13. Lezioni del tennis applicate

| Lezione (fonte) | Applicazione |
|---|---|
| La latenza di rete in LAN non è il problema: 38/47 ms [M] | si lavora su quale movimento è il colpo e quando si applica |
| Preparazione letta come colpo, 5 volte (audit A5 §1) | arbitraggio nella finestra, prove con movimenti accidentali |
| Anticipo sistematico +116–121 ms (audit A5 §3.3) | anticipo imparato, finestra per palle lente |
| Direzione dalla cima ±58°, dal tempo affidabile (audit A5 §3.4) | direzione dal tempo; imbardata a peso 0 |
| Gesto di calibrazione ≠ gesto di gioco (×7) | riferimenti imparati giocando, con pavimenti |
| Assi letti nell'ordine sbagliato, soglie tarate sul falso (audit A5 §1) | verifica degli assi per piattaforma prima di tarare |
| Confidenza che non separa (B66, B77) | registrata, non usata per decidere |
| Verso dritto/rovescio non leggibile con la presa nel pugno | lato dalla palla |
| Gesti verticali fragili (pallonetti da gesti forti, smash ±87°) | lob con soglia alta, smash solo per contesto |
| Schermate che chiedono un gesto bloccano la coda (B28) | nessun passo bloccante |
| Una sola presa insegnata, riconoscimento indipendente dalla presa | presa «paddle» unica, figura + foto |
| Tra due umani i punti finiscono solo per errore di tempo (banco simulato, `docs/b19/audit-1v1-utenti.md:21-33`) | il pickleball dà un'altra via al punto: kitchen e palla alta attaccabile |
| Determinismo per misurare e tarare (P8) | dispersione dal seme, impronte |

## 14. Domande aperte (solo bloccanti)

1. **Profondità in fiera**: `orientation-hold` puro (decisione) o con `assistDepth` acceso di base? Cambia il tutorial e
   il criterio 3 della slice. Proposta: acceso in fiera, spento online.
2. **Persone e dispositivi per la baseline**: servono ≥ 3 persone (meglio una che pratica il pickleball) e almeno un
   iPhone e un Android per fissare le soglie di §9; senza, i criteri restano senza numeri.
3. **Lettura del PDF USAP 2026** sugli articoli segnati [NV] (lato di servizio nel singolo, chi serve nel rally scoring,
   seconda palla, palla sul giocatore): serve prima di dichiarare «Regole USAP 2026» al pubblico.
4. **Contratto della piattaforma**: le richieste R-PB-1 e R-PB-2 di §15 vanno accolte dall'orchestratore prima
   dell'adattatore (MS-PB-03).

## 15. Moduli e file previsti e confine con la piattaforma

```text
natpf-sport/src/sports/pickleball/   (PROPOSTA, area dell'agente C)
  manifest.js, tuning.v1.js     manifest (MULTISPORT_ARCHITECTURE.md §6: 'pickleball', grip 'paddle', 1,5 m, righe pb.*); schema di §3.8
  court.js, physics.js          misure, kitchen, linee; palla forata derivata da site/js/match/physics.js
  rules.js, kitchen.js          PickleballRally (estende Rally di site/js/match/rules.js), ScoreRules side-out e rally;
                                legalità della volée, uscita 11.A.3, inerzia e stato settling
  intercept.js, outcome.js      piano con punti V e B e scelta dal tempo; bersaglio → risolutore → lancio, dispersione dal seme
  adapter.js, serve.js          GestureCandidate → SportAction (intensità, alzata, lato, direzione, profondità); servizio e 7.C
  ai.js, tutorial.js            avversario e livelli; passi di §8 e allenamento
  scene.js, hud.js, texts.*.js  campo, kitchen, barra d'intensità, profondità, moviola; testi IT/EN di §6
  test/                         casi di §10, banchi dell'avversario, replay etichettati
```

| Pezzo | Dove vive | Note |
|---|---|---|
| Sensori, assi, segni, mano, filtro, `still`, `angular-peak`, `reversal`, tuning, sessione, replay | `site/js/platform/` (FATTO) | il pickleball li usa, non li modifica |
| `orientation-hold` generico | piattaforma (MS-P2-03, agente A) | **R-PB-2**: rilevatore con asse del dispositivo, soglie d'elevazione relative alla posa neutra, tempo, rotazione massima, riarmo dalla neutra; serve anche a golf e mira |
| Alto del mondo al picco e all'inizio del gesto | piattaforma | **R-PB-1**: campi facoltativi `upAtPeak`, `upAtStart` (alto del mondo nel riferimento del dispositivo, unitari, dal filtro d'orientamento) nei `data` di `angular-peak`; da scrivere in `AGENT_HANDOFF.md` §9 «Richieste di contratto» |
| `pendulum` | piattaforma (MS-P2-05, con il bowling) | v2 del servizio dal basso |
| Loop a passo fisso, rng, `ScoreRules`, camera, eventi audio | `natpf-sport/src/shared/` | dell'orchestratore |
| Kitchen, due rimbalzi, servizio, intensità, avversario | solo nel pickleball | la piattaforma non conosce la parola «kitchen» |
| `site/js/match/physics.js`, `rules.js` | sola lettura per alias | nessuna modifica; prove di caratterizzazione segnalano le divergenze |
| Tennis (`natpf-tennis/`, `site/js/tennis/`) | non si tocca | si riprendono modelli (finestra, arbitraggio, esito), non codice legato al campo da tennis (audit A4 §9.2) |
