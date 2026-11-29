# Golf · documento di game design tecnico

## 0. Stato del documento

- **Stato: PROPOSTA.** Del golf non esiste ancora codice. Data 29/11/2026; branch `claude/vibrant-cerf-nvguw5`, base
  `natpf-simulator` @`7714fbff`.
- **Esiste già (FATTO ORA)** solo la base comune `site/js/platform/` (commit `f378272d`, prove
  `tools/test/platform-*.test.mjs`), che non è collegata a nessun gioco.
- **Non esistono ancora**: `natpf-sport/`, la pagina del controller generica e le primitive `orientation-hold`,
  `wrist-roll`, `pendulum` e `swing-sequence`.
- **Documenti comuni**: `MULTISPORT_ARCHITECTURE.md`, `MOTION_CONTROLLER_SPEC.md`, `SPORTS_COMPARISON.md`,
  `PLAYTEST_PROTOCOL.md`, `MULTISPORT_ROADMAP.md`, `MULTISPORT_BACKLOG.md` (task MS-GO-01…07). In caso di contrasto
  valgono loro. Le divergenze volute sono dichiarate nel punto in cui compaiono.
- **Fonti**: gli audit del 29/11/2026 in `docs/multisport/audit/`. A1 riguarda il telefono, A2 l'host e i gesti, A5 le
  evidenze del tennis, A6 regole, numeri fisici, API e letteratura. Quando c'è, cito il file del repository.

| Etichetta | Significato |
|---|---|
| [U] / [S] / [P] | fonte ufficiale / secondaria / articolo peer-reviewed, sempre tramite A6 |
| [C] | calcolo nostro, a partire da un dato citato |
| [M] | misurato nel tennis NATPF su dati veri |
| [D] | dichiarato in un documento o in un commento, non verificato |
| [NV] | non verificato (lo segnala A6) |
| [IPOTESI] | scelta o stima di progetto |
| [DA MISURARE] | da misurare sul golf prima di decidere |

## 1. Obiettivo di prodotto e identità

Lo smartphone diventa l'impugnatura della mazza. Con uno swing corto e sicuro la palla vola nel campo 3D, e il gioco
dice sempre, in parole semplici, perché è andata lì.

- **Pubblico**: in fiera visitatori casual per 2–3 minuti, con lo staff che usa solo il mouse; online sessioni di 5–15
  minuti a casa.
- **Non è**: un allenamento per il golf vero, un launch monitor, un'analisi dello swing.
- **Esclusi**: clip video generate e dipendenze pesanti.

| Pilastro | In pratica |
|---|---|
| Sicurezza prima dello spettacolo | modalità compatta di base, laccio al polso, spazio in metri, nessun premio allo swing esagerato |
| Ritmo proprio | non arriva nessuna palla (A2 §7.2): chi gioca parte quando vuole. La latenza conta poco, la qualità della misura molto |
| Leggibilità | una frase per tiro («faccia aperta: palla a destra»). I numeri tecnici solo in modalità avanzata e nel debug |
| Onestà della misura | si misurano rotazioni e tempi del telefono. Velocità della testa e faccia sono **stime arcade**, mai biomeccanica |

## 2. Postura, impugnatura, spazio e sicurezza

### 2.1 Impugnatura: il telefono è il grip della mazza

**La presa.** Il telefono sta **in verticale tra le due mani**, come l'impugnatura. La **base** (il lato del
connettore) punta verso la palla, come prolungamento del bastone. All'address lo **schermo guarda il bersaglio**.

**Assi** (`motion-frames.js`: x a destra dello schermo, y verso la cima, z fuori dallo schermo). −y è il bastone
virtuale e +z la normale della faccia. La rotazione attorno a y (`wrist-roll`) apre e chiude la faccia; lo swing ruota
soprattutto attorno a x, perpendicolare sia al bastone sia alla faccia [C].

**Perché questa presa.** La metafora è immediata: lo schermo è la faccia. Il giroscopio satura asse per asse, quindi
il rollio (ωy) può restare misurabile anche quando lo swing (ωx) satura [C, DA MISURARE]. Ed è il gesto vero, con la
presa più salda delle due mani.

**Non dipende dalla presa insegnata.** La faccia è relativa all'address e l'asse dello swing si impara dal movimento
(`MOTION_CONTROLLER_SPEC.md` §4.2). Verso la palla c'è la **base** del telefono (il commento di `motion-frames.js` è
stato allineato il 29/11).

| Rischio della presa | Evidenza | Mitigazione |
|---|---|---|
| Il telefono scivola e vola | il codice del tennis non affronta lacci né custodie (A1 §7.2) | laccio, custodia antiscivolo, compatta di base (§2.3) |
| Il palmo della mano guida copre lo schermo e lo tocca | tocchi sul blocco nel tennis: buchi di 100–300 ms in 137 partite su 437, correlazione 0,87 [M, `docs/b71/sensori.md:12`] | velo anti-tocco dopo l'address; app dello stand con buffer, nessun campione perso (A1 §2.2); swing annullato con un buco oltre 140 ms |
| Le dita premono il tasto laterale | 36 buchi ≥ 1 s su 36 erano schermi spenti dal tasto premuto impugnando [M, `docs/b71/sensori.md:13`] | l'app dello stand riaccende lo schermo (al massimo 2 volte in 20 s, A1 §0); sul web pausa e frase `golf.screen-off` |
| Accelerometro saturo | ±8 g di fondo scala [D]. A 1500 °/s, con le mani a 0,6 m dal centro di rotazione, l'accelerazione centripeta vale ~42 g; a 700 °/s già ~9 g [C] | l'accelerazione non si usa durante lo swing: solo da fermi (gravità) e per riconoscere la caduta libera |
| Polsi e schiena | — | compatta, partite brevi, nessun vantaggio oltre l'ampiezza compatta |

**Laccio da polso.** Allo stand è **obbligatorio**: custodia con attacco e controllo dello staff (proposta in
`AGENT_HANDOFF.md` §6, in attesa della decisione dell'utente). Online è fortemente consigliato. Decisione aggiunta:
senza laccio dichiarato, online si gioca solo in compatta.

**Alternative per chi non riesce a usare due mani.** (1) **Presa a una mano**: telefono nella mano dietro, come un
martello, laccio a quel polso; solo compatta, e la faccia pesa la metà. (2) **Swing al tocco** (`source: 'touch'`): si
trascina indietro sullo schermo e si rilascia, per chi gioca seduto, chi non ha spazio, l'accessibilità. (3) **Tiro
assistito dello staff** (`source: 'assist'`, col mouse) per sbloccare la coda. La sorgente resta nella telemetria, così
questi tiri non sporcano le misure dello swing.

### 2.2 Posizione e convenzione dello schermo

**Convenzione.** Chi gioca **sta di fronte allo schermo come all'address**, con la palla virtuale ai piedi, tra sé e
lo schermo. Il bersaglio è a **sinistra** per il destrorso, a destra per il mancino. La **camera** guarda la scena **da
dietro il golfista, lungo la linea di tiro** («down the line»).

**Come si legge.** Il bersaglio, fisicamente a sinistra, diventa la profondità dello schermo. Una palla che va a destra
del bersaglio va a destra anche sullo schermo: è una rotazione di 90°, non uno specchio.

**Perché.** (1) Un telefono che scappa all'impatto parte all'incirca lungo la linea di tiro, parallelo allo schermo e
non verso il televisore [IPOTESI: tangente all'arco vicino al punto basso]. (2) Per seguire il volo basta alzare lo
sguardo. (3) Destra e sinistra del tiro sono quelle dello schermo, come nei giochi di golf classici. (4) Lo schermo,
davanti a ≥ 2 m, resta fuori dall'arco. **Alternativa scartata**: lo schermo nella direzione del bersaglio, come nei
simulatori veri; il telefono volerebbe verso lo schermo e la testa dovrebbe girarsi di 90°.

### 2.3 Modalità compatta e immersiva

| | **COMPATTA** (di base) | **IMMERSIVA** |
|---|---|---|
| Gesto | mezzo swing, mani al massimo all'altezza delle spalle (backswing ≤ 150° nel piano [IPOTESI]) | swing pieno |
| Sensibilità | alta: distanze piene con swing corti (§3.1) | fisica, S ≈ 1 (§4.4) |
| Spazio libero | **1,5 m di raggio** attorno ai piedi (3 × 3 m), soffitto ≥ **2,3 m** | **2,5 m di raggio** (5 × 5 m), soffitto ≥ **2,6 m**, nessuno entro 3 m ai lati lungo la linea di tiro |
| Dove | ovunque; in fiera è l'unica | solo online, dopo la conferma |
| Premio oltre il limite | nessuno: velocità limitata a 1,05 × il riferimento | limite fisico del bastone (`v_max`, §4.3) |

**Spazio.** I raggi sono quelli del manifest di `MULTISPORT_ARCHITECTURE.md` §6; quello della compatta è [C/IPOTESI],
da verificare col metro: braccio 0,75 m + telefono 0,15 m + spalla 0,2 m = 1,1 m, più 0,4 m di margine. Nel punto
basso dell'arco il telefono passa circa 0,5 m davanti alle punte dei piedi: lì niente tavolini, bambini o animali.
Allo stand: adesivo a terra con i piedi e la palla, zona libera segnata.

**Conferma dell'immersiva.** Due schermate («Modalità immersiva: servono 5 × 5 m liberi e un soffitto alto almeno
2,6 m», poi «Laccio al polso e nessuno ai lati») e un tasto «Confermo» mai preselezionato.

**Controllo di sicurezza.** Prima del primo tiro vero serve uno swing di prova a bassa ampiezza (§3.1), riconosciuto
dall'address all'impatto. Se supera l'ampiezza compatta o 600 °/s [IPOTESI], si rifà: «Più piano: è solo una prova».

### 2.4 Mano sinistra

«Mancino» si attiva con un doppio tocco, come nel tennis (B46); in fiera ogni visitatore riparte destrorso. La
macchina a stati non dipende dal verso (θ si integra attorno all'asse del primo movimento). La mano entra in **un solo
punto**: il segno di `faceDeg` e `pathDeg`, riportati al destrorso da `forHand` (riflessione sul piano sagittale di chi
gioca, che nel golf è il piano verticale perpendicolare alla linea di tiro). Bersaglio, avatar e frasi si specchiano
(«faccia aperta: palla a sinistra»); lo spazio è simmetrico. Con due swing di fila nel verso del mancino il gioco chiede
«Sembri mancino: vuoi cambiare?», ma non cambia mai da solo: nel tennis i meccanismi di segno erano 9 (A1 §3.6).

## 3. Modello di controllo

### 3.1 Calibrazione specifica

| Passo | Cosa chiede | Condizione | Cosa salva in `sports.golf` |
|---|---|---|---|
| 1. Address | «Telefono verso la palla, fermo un attimo» | `still` ≥ 500 ms (mediana di ‖ω‖ ≤ 30 °/s, nessun campione > 90 °/s, come `STILL_DEFAULTS`) **e** `orientation-hold`: +y entro 50° dall'alto (base in basso) e \|z·alto\| ≤ 0,6 (schermo né verso il cielo né verso terra) [IPOTESI] | deriva, rumore, gravità, `q_addr` e il riferimento del tiro (riferimento «sport» di `MOTION_CONTROLLER_SPEC.md` §3) = `playerBasis(gravità, [0, 0, 1])`: l'avanti è la normale dello schermo, cioè il bersaglio |
| 2. Swing di prova | «Mezzo swing lento, senza palla» | percorso completo della macchina a stati fino all'impatto | asse e verso del piano, `ω_test`, ampiezza, ritmo; S = clamp(0,6 × v_ref(driver) / (ω_test × L_eff(driver)), 1,0, 3,0) [IPOTESI] |
| 3. Riscaldamento | i primi 3 tiri veri al range | — | `ω_ref` = mediana dei 3 picchi, che vale il 90% di v_ref; da qui S **resta fissa** per la sessione |

**Perché così.** Il riferimento viene dai colpi veri perché nel tennis il gesto di calibrazione era 7 volte più lento
del gioco (143 contro 1005 °/s) [M 23/10, A5 §5.3]. Dopo il riscaldamento resta **fisso**: è una divergenza voluta
dalle mediane mobili di `MOTION_CONTROLLER_SPEC.md` §4.1, perché con un adattamento continuo uno swing più deciso
smetterebbe di valere di più. Tempo obiettivo: address e swing di prova in ≤ 10 s, il tempo comune
(`MULTISPORT_ROADMAP.md` §5) [DA MISURARE].

**Ricalibrazione.** La posa neutra si rinnova **a ogni tiro**, perché ogni tiro comincia con un address; la
sensibilità si ricalibra con address più swing di prova (≤ 8 s), su richiesta dello staff (mouse) o di chi gioca. Allo
stand non c'è una schermata di calibrazione: lo swing di prova è il rito del golf e sta nel tutorial (§8), e ogni
visitatore riparte da un profilo nuovo (B28).

### 3.2 Primitive usate e combinazione

| Primitiva | Stato | Uso nel golf | Valori di base del golf |
|---|---|---|---|
| `still` | FATTO ORA (`createStillDetector`) | address; finish | `holdMs` 500 (address), 300 (finish) |
| `orientation-hold` | PROPOSTA (MS-P2-03) | base in basso all'address | cono di 50°; uscita dopo 300 ms fuori dal cono |
| `reversal` | FATTO ORA (`createReversalDetector`) | cima del backswing | `minSwingDeg` 30, `minRate` 60 °/s, `maxSegmentMs` 3000 |
| `angular-peak` | FATTO ORA | picco del downswing: controllo, e impatto di riserva quando satura | soglie proprie del golf; `PEAK_DEFAULTS` è solo il punto di partenza |
| `wrist-roll` | PROPOSTA (MS-P2-04) | faccia: twist di `q_addr⁻¹·q` attorno a y | — |
| `swing-sequence` | PROPOSTA (MS-P2-06): generica, con i numeri dal tuning del golf | macchina a stati del §3.3 | §3.8 |
| `pendulum` | PROPOSTA (MS-P2-05) | putt (`SPORTS_COMPARISON.md` §3): il passaggio dal basso è l'impatto | asse avanti-indietro di chi gioca (nel bowling è destra-sinistra) |

**Come si combinano.** `still` e `orientation-hold` armano lo swing. L'angolo nel piano θ(t) = ∫ ω·â dt (trapezio;
â è l'asse del primo movimento deciso, come in `createReversalDetector`) scandisce le fasi: `reversal` segna la cima,
il ritorno di θ a 0 l'impatto, dove `wrist-roll` dà la faccia. `angular-peak` fa da controllo e da riserva; `still`
chiude con il finish. L'orientamento viene da `createOrientationFilter`, allineato alla gravità dell'address; durante
lo swing è pura integrazione, perché la correzione con la gravità vale solo sotto 120 °/s.

**Scelta riportata in `SPORTS_COMPARISON.md` §3.** Il follow-through non usa `long-linear`: l'accelerometro satura, e il
follow-through si misura con θ.

**Dove gira.** Sul **telefono**, con i moduli di `site/js/platform` e il tuning ricevuto nel `welcome` (decisione 4 di
`AGENT_HANDOFF.md`). L'adattatore sul computer riceve i candidati `gc`. Le grandezze dell'impatto vanno calcolate sul
telefono, perché via internet i campioni arrivano decimati a 30 Hz e con perdite (richiesta di contratto, §15).

### 3.3 Macchina a stati dello swing

```mermaid
stateDiagram-v2
    [*] --> Attesa
    Attesa --> Address: fermo 500 ms con la base in basso
    Address --> Attesa: telefono alzato o girato per 300 ms
    Address --> Takeaway: theta oltre 8 gradi a oltre 40 gradi al secondo
    Takeaway --> Attesa: waggle o 1,5 s senza arrivare a 30 gradi
    Takeaway --> Backswing: theta almeno 30 gradi
    Backswing --> Transizione: reversal, cambio di verso
    Transizione --> Downswing: verso opposto oltre 60 gradi al secondo
    Downswing --> Impatto: theta torna a 0, angolo dell'address
    Impatto --> FollowThrough: SportAction swing, oppure prova se lento
    FollowThrough --> Finish: fermo 300 ms oppure 2,5 s
    Finish --> Volo
    Volo --> Attesa: palla ferma, tocca di nuovo a chi gioca
    Backswing --> Annullato: timeout o buco nei campioni
    Transizione --> Annullato: fermo in cima troppo a lungo
    Downswing --> Annullato: si ferma prima dell'impatto, timeout o buco
    Annullato --> Attesa: Riprova, nessun colpo contato
```

| Transizione | Condizione | Timeout e annullamento [IPOTESI, da tarare nel replay lab] |
|---|---|---|
| Attesa → Address | fase `ph: address` dal gioco, `still` ≥ 500 ms e `orientation-hold` | nessun timeout; dopo 10 s senza address: «Tieni il telefono come una mazza, verso la palla» |
| Address → Takeaway | θ > 8°, con ω·â > 40 °/s nello stesso verso | — |
| Takeaway → Backswing | θ ≥ 30° | oltre 1,5 s senza arrivare a 30°: torna ad Attesa senza messaggi (waggle) |
| Backswing → Transizione | `reversal` dopo ≥ 30°, istante interpolato allo zero | backswing oltre 3 s o buco oltre 140 ms: Annullato |
| Transizione → Downswing | ω·â < −60 °/s | pausa in cima oltre 1,5 s: Annullato («Swing fermo in cima: riprova») |
| Downswing → Impatto | θ passa per 0: istante interpolato tra due campioni, posa interpolata con slerp. Il picco da solo **non** basta | oltre 800 ms dall'inversione; θ fermo prima dello 0 (\|ω·â\| < 40 °/s per 250 ms); buco oltre 140 ms: Annullato |
| Impatto (istantaneo) | con ‖ω‖ sotto `minImpactDps` è uno **swing di prova**: nessun colpo | — |
| FollowThrough → Finish | `still` 300 ms, in qualsiasi posa | dopo 2,5 s il finish scatta comunque |

**Annullato.** Vuol dire nessun tiro, nessuna penalità e la frase `golf.cancel`. Lo swing in corso si annulla anche
per una pausa di `controller-session` (pagina nascosta o schermo spento) e per una caduta libera (‖accelG‖ < 3 m/s² per
più di 100 ms [IPOTESI]). In tutti i casi lo sport riceve l'azione interrotta e decide «swing annullato»
(`MOTION_CONTROLLER_SPEC.md` §8).

**Dopo ogni esito** si torna ad Attesa con un nuovo address, che rinnova anche i riferimenti. **Cosa capisce chi
gioca**: address riconosciuto = anello verde, «Pronto», un tic e una vibrazione; colpo eseguito = suono d'impatto e
palla che parte. Il follow-through **non cambia** il tiro (la palla è già partita): serve solo al consiglio.

### 3.4 Misurato e stimato

| Grandezza | Tipo | Come | Affidabilità attesa | Uso |
|---|---|---|---|---|
| Velocità angolare (3 assi) | **MISURATO** | giroscopio, °/s, 60 Hz sul web [U, A6 §B1] | buona sotto il fondo scala (2000 °/s dichiarati dall'app [D], solo 1000 garantiti dal CDD [U]); oltre satura | tutto |
| Angolo nel piano θ | **MISURATO** (integrato) | trapezio su ω·â | deriva ≤ 1,5 °/s × durata (≈ 2° in 1,5 s) [C]; sottostimato se satura | fasi, ampiezza, impatto |
| Tempi (backswing, cima, downswing) | **MISURATO** | istanti interpolati | 16,7 ms tra due campioni a 60 Hz. Kim & Park: 5–16 ms con 200 Hz e ML; 10–80 ms con l'euristica al polso [P, A6 §C1] | `tempoRatio`, transizione |
| Rollio attorno all'asse lungo | **MISURATO** (integrato) | twist di `q_addr⁻¹·q_imp` attorno a y | [DA MISURARE]; nel tennis la cima era a ±58° nell'uso vero [M, `docs/b73/misure-fiera-18-19.md:51-65`] | faccia |
| Velocità della testa | **STIMATO** | S × ‖ω_imp‖ (rad/s) × L_eff(bastone), con limite; se satura, ‖ω_imp‖ = max(fondo scala, θ_top/T_ds × κ) | arcade, relativa alla persona | distanza |
| Faccia all'impatto | **STIMATO** | rollio all'impatto virtuale, rispetto all'address | errore ≈ ω_rollio × errore di tempo: 500 °/s × 4 ms = 2° [C] | direzione, curva |
| Percorso (in-out) | **STIMATO, debole** | direzione orizzontale di ω × (−ŷ) all'impatto rispetto alla linea di tiro | bassa: dipende dall'orientamento integrato | peso 0 nel gioco di base |
| Angolo d'attacco | **FISSO** per bastone | tabella del §4.3 | — | lancio |
| Punto d'impatto sulla faccia, lie reale | **NON MISURABILI** | — | — | smash fisso |

**Saturazione.** Con il giroscopio saturo l'impatto «per angolo» arriva tardi: 2400 °/s veri tagliati a 2000 per 5
campioni a 60 Hz fanno perdere 33°, circa 14 ms [C]. Se `QUALITY.SAT_GYRO` cade nel downswing, l'impatto si prende al
centro del plateau saturo (all'impatto il polso è all'estremo di ω, Kim & Park [P]), `impactBy` diventa `'peak'` e la
confidenza della faccia si dimezza. Lo scarto tra i due istanti (`dtPeakCrossMs`) va sempre in telemetria.

### 3.5 Dallo swing alla `SportAction`

L'adattatore emette `address`, `swing` all'impatto (`putt` nel putt), `swing-cancel` e, dopo il finish, `swing-end`
(`followDeg`, `finish`), nella busta di `makeSportAction`. Segni, già riportati al destrorso: `faceDeg` > 0 = faccia
**aperta**; `pathDeg` > 0 = percorso **dall'interno all'esterno**.

```json
{
  "v": 1, "sport": "golf", "type": "swing", "t": 52341.7, "source": "motion", "confidence": 0.81,
  "params": {
    "club": "iron7", "mode": "compact", "hand": "right",
    "clubSpeedMps": 31.7, "speedPct": 0.91, "faceDeg": 3.4, "faceConf": 0.6,
    "pathDeg": -1.5, "pathConf": 0.2, "attackDeg": -4, "tempoRatio": 2.7,
    "backswingDeg": 132, "backswingMs": 840, "downswingMs": 311, "rampMs": 95,
    "peakDps": 1012, "impactBy": "angle", "saturated": false, "transition": "smooth",
    "quality": 0.78, "practice": false
  },
  "reasons": ["address-ok", "reversal", "angle-cross", "no-sat"],
  "candidates": [
    { "kind": "still", "phase": "end", "t": 50822.0 },
    { "kind": "reversal", "phase": "peak", "t": 52030.4 },
    { "kind": "swing-sequence", "phase": "peak", "t": 52341.7 }
  ]
}
```

| Campo | Definizione |
|---|---|
| `speedPct` | ‖ω_imp‖ / ω_ref |
| `clubSpeedMps` | min(S × ‖ω_imp‖ × L_eff, limite della modalità), con S la sensibilità e ω in rad/s |
| `tempoRatio` | durata del backswing / durata del downswing |
| `rampMs` | tempo dall'inversione al 50% del picco del downswing; sotto i 60 ms la transizione è `abrupt` [IPOTESI] |
| `quality` | clamp01(1 − 0,5·min(1, \|ln(tempoRatio/tempoRef)\|/ln 2) − 0,5·abrupt) [IPOTESI arcade]: un numero per il gioco, non un giudizio tecnico |

### 3.6 Swing voluto o movimento accidentale

| Situazione | Cosa la distingue | Risposta |
|---|---|---|
| Camminare con il telefono | niente address: il telefono non resta mai fermo 500 ms con la base in basso | ignorato |
| Telefono sul tavolo o in tasca | fermo ma fuori dal cono (schermo in alto: z·alto ≈ 1) | nessun address; consiglio dopo 10 s |
| «Waggle» prima dello swing | meno di 30°, poi ritorno | torna ad Attesa senza messaggi; address da rifare |
| Swing di prova lento | ‖ω‖ all'impatto sotto `minImpactDps` | non è un colpo; etichetta «Swing di prova» |
| Swing di prova veloce | non si distingue da uno vero | interruttore «Prova» sul telefono prima dell'address; senza, conta, come nel golf vero |
| Gesti durante il volo o nei menu | la fase `ph` non è `address`: macchina non armata | registrati, ma non diventano azioni |
| Secondo swing nel follow-through | stato FollowThrough, Finish o Volo | ignorato |
| Telefono caduto | caduta libera | Annullato e pausa; «Telefono caduto? Riprendilo con calma» |
| Schermo spento, pagina nascosta | pausa di `controller-session` | swing annullato |

### 3.7 Set minimo v1 e rimandati

**v1**: swing con driver, ferro 7 e wedge, in compatta e in immersiva; putt sul green. La **mira** si sceglie
**prima** dell'address (fase `ph: aim`), di base verso la bandiera, con le frecce del telefono o col mouse dello staff;
mai con l'imbardata del telefono, che senza magnetometro deriva (A6 §B4). **Rimandati**: chip e approcci dedicati (il
wedge con swing parziale li copre già), uscita dal bunker, draw e fade voluti, controllo dello spin, punch e flop, legni
e ibridi, green in pendenza, mira con il corpo, analisi dello swing, più telefoni in tempo reale.

### 3.8 Parametri di tuning (`natpf-sport/src/sports/golf/tuning.v1.js`, schema di `resolveTuning`)

| Chiave | Base | Limiti | Unità | Strato | Fonte |
|---|---|---|---|---|---|
| `addressHoldMs` · `addressConeDeg` | 500 · 50 | 300–1500 · 30–70 | ms · ° | sport | decisione · [IPOTESI] |
| `stillMaxDps` · `stillPeakDps` | 30 · 90 | 10–60 · 40–150 | °/s | sport | `STILL_DEFAULTS` (tennis) |
| `takeawayDeg` · `backswingMinDeg` | 8 · 30 (putt 2 · 4) | 2–20 · 3–60 | ° | sport | [IPOTESI] |
| `compactMaxDeg` | 150 | 100–200 | ° | difficulty | [IPOTESI, DA MISURARE] |
| `reversalMinRateDps` | 60 (putt 15) | 10–150 | °/s | sport | `REVERSAL_DEFAULTS` |
| `topPauseMaxMs` · `downswingMaxMs` · `stallMs` | 1500 · 800 · 250 | 500–3000 · 400–1500 · 100–600 | ms | sport | [IPOTESI] |
| `minImpactDps` | 250 (putt 20) | 100–600 (putt 10–60) | °/s | sport | [IPOTESI] |
| `gapCancelMs` | 140 | 60–300 | ms | device | `PEAK_DEFAULTS.gap` |
| `sensitivity` (S) | 1,0 in immersiva; dal §3.1 in compatta | 1,0–3,0 | — | player (`sports.golf`) | [IPOTESI] |
| `compactSpeedCap` | 1,05 | 1,0–1,2 | × v_ref | difficulty | decisione |
| `faceGain` · `faceDeadzoneDeg` | 0,8 · 3 | 0–1,5 · 0–10 | — · ° | difficulty | [DA MISURARE] §10.3 |
| `pathWeight` | 0 | 0–0,3 | — | difficulty | decisione (stima debole) |
| `satKappa` | 1,8 | 1,2–2,5 | picco/media | device | [DA MISURARE] su swing non saturi |
| `gyroFullScaleDps` · `sampleHz` | 2000 · 60 | 1000–4000 · 30–200 | °/s · Hz | device | `FULL_SCALE`; `caps.gyroFS` dell'`hello` |
| `stimpFt` · `windMaxKmh` | 10 · 0 | 7–13 · 0–30 | ft · km/h | sport · difficulty | A6 §A3 |

## 4. Fisica e simulazione

### 4.1 Stato, unità e forze

**Riferimento del campo** (in metri): x a destra della linea di tiro, y in alto, z **indietro** lungo la linea di tiro
(il bersaglio a z < 0): terna **destrorsa** come il riferimento del giocatore della piattaforma e come three.js
(revisione del 29/11: «x destra, y alto, z verso il bersaglio» è sinistrorsa e rovescerebbe il verso della curva di
Magnus ω̂ × v̂). Prova obbligatoria: lo slice di un destrorso curva verso destra (x crescente).

**Stato della palla**: posizione (m), velocità (m/s), vettore di spin (rad/s) e fase, una tra `volo`, `rimbalzo`,
`rotolamento`, `ferma`, `in buca`, `fuori`. Dentro il modello si usano unità SI; l'interfaccia mostra metri e km/h, i
parametri sono in rpm e gradi.

**Forze** (struttura standard, Penner 2001 [S via A6]): gravità; resistenza F_D = −½ρA·C_D·|v_rel|·v_rel; portanza
di Magnus F_L = ½ρA·C_L·|v_rel|²·(ω̂ × v̂_rel); vento con v_rel = v − w (w costante in quota); smorzamento dello spin
ω(t) = ω₀·e^(−t/τ).

### 4.2 Coefficienti

| Grandezza | Valore | Fonte |
|---|---|---|
| g | 9,80665 m/s² | costante (`G` di `motion-frames.js`) |
| ρ, μ dell'aria | 1,204 kg/m³, 1,81·10⁻⁵ Pa·s (20 °C, livello del mare) | costanti standard; in v1 niente quota né temperatura |
| Massa, diametro | 0,04593 kg, 0,04267 m (A = 1,430·10⁻³ m²) | limiti delle Equipment Rules [S via A6]; A [C] |
| Re | ≈ 2840·v: 4,3·10⁴ a 15 m/s, 8,5·10⁴ a 30 m/s, 1,7·10⁵ a 60 m/s | [C] |
| C_D(Re) | lineare a tratti: 0,51 fino a 4,3·10⁴; 0,32 a 7,5·10⁴; 0,24 da 1,1·10⁵ in su | Li et al. 2017, LES a G = 0,1 [P]; 0,24 = CD1 di Smits & Smith [NV] |
| C_L(s), parametro di spin s = ωr/v (minuscolo: S è la sensibilità) | 0,30·(1 − e^(−s/0,15)): 0,146 a s = 0,1; ~0,12 col driver (s ≈ 0,08) [C] | [IPOTESI arcade] ancorata a Li et al. (Cl 0,14–0,15 a G = 0,1 [P]). Il Cl negativo (−0,14 a Re 7,5·10⁴) non si modella; alternativa da provare nel replay lab: 0,54·s^0,4 di Smits & Smith [NV] |
| τ dello spin | 25 s | Nathan, fit di Smits & Smith [S]. Dopo 6 s resta il 79%, coerente con il ~75% all'atterraggio di Penner [S/NV] [C] |
| Ordine di grandezza | a 60 m/s, con C_D 0,24, la resistenza decelera di ~16 m/s² | [C] |

### 4.3 Bastoni v1

| Bastone | Loft | Lancio verticale | Spin (rpm) | Smash | v_ref testa | v_max | L_eff | Attacco |
|---|---|---|---|---|---|---|---|---|
| Driver | 10,5° [IPOTESI] | 12° (PGA 10,9°, LPGA 13,2° [S]) | 2686 [S, PGA] | 1,45 [S: uomo medio 1,41, scratch 1,46] | 42,0 m/s (94 mph, uomo medio [S]) | 51,4 m/s (115 mph, PGA [S]) | 1,80 m [IPOTESI] | 0° [IPOTESI] (PGA −1,3°, LPGA +3,0° [S]) |
| Ferro 7 | 32° [IPOTESI] | 17° [IPOTESI; tabelle TrackMan solo come immagini, NV] | 7097 [S] | 1,36 [C: tra ferro 6 (1,39–1,41) e PW (1,25)] | 34,9 m/s (78 mph [C], interpolato dall'Optimizer: ferro 6 80, PW 72 mph) | 42 m/s [IPOTESI] | 1,49 m [C] = 1,80 × 34,9/42,0 | −4° [IPOTESI] |
| Wedge (PW) | 46° [IPOTESI] | 24° [IPOTESI] | 9304 [S] | 1,25 [S] | 32,2 m/s (72 mph [S]) | 38 m/s [IPOTESI] | 1,38 m [C] | −5° [IPOTESI] |
| Putter | 3° | 2° | 0 (rotola) | 1,0 [IPOTESI] | — | 5 m/s | 1,20 m [IPOTESI] | 0° |

**Spin.** I valori sono medie del PGA Tour (TrackMan 2022, via Golf Monthly [S]), scalate per chi gioca (§4.4).

**Controllo [C].** Con S = 1, il driver dell'«uomo medio» chiede 42,0/1,80 = 23,3 rad/s, cioè ≈ **1340 °/s**. È oltre
i 1000 °/s garantiti dal CDD e sotto i 2000 dichiarati: in immersiva la saturazione è probabile su molti telefoni.

### 4.4 Dallo swing al lancio (arcade, dichiarato)

| Grandezza | Formula |
|---|---|
| Velocità della palla | v_palla = smash × (0,92 + 0,08·quality) × v_testa × lie_v |
| Direzione di partenza | ψ₀ = faceGain·dz(faceDeg)·0,85 + pathWeight·pathDeg + N(0, σ_dir) |
| Curva (inclinazione dell'asse di spin) | φ = clamp(k_curva(bastone)·(faceGain·dz(faceDeg) − pathWeight·pathDeg), ±φ_max) |
| Spin | spin_PGA × clamp(speedPct, 0,6, 1,0) × lie_s |

Lancio verticale e attacco vengono dalla tabella del §4.3. Zona morta: dz(f) = sign(f)·max(0, |f| − faceDeadzoneDeg).
σ_dir dipende dalla difficoltà ed è moltiplicato per (1,5 − 0,5·quality). Con `pathWeight` 0 una faccia aperta parte a
destra e curva a destra. Lie [IPOTESI arcade]: rough 0,85 sulla velocità e 0,7 sullo spin; bunker 0,7 e 0,5. Ordine di
grandezza [C]: a 150 m, 3° di direzione valgono 7,9 m di scarto laterale.

### 4.5 Terreno, rimbalzo e rotolamento

I coefficienti sono **arcade** e dichiarati come tali: A6 non ha trovato valori ufficiali.

| Superficie | e_n (rimbalzo) | Ritenzione tangenziale | Decelerazione di rotolamento | Note |
|---|---|---|---|---|
| Fairway | 0,30 | 0,75 | 1,2 m/s² | — |
| Rough | 0,15 | 0,55 | 3,5 m/s² | lie «rough» per il tiro dopo |
| Green | 0,25 | 0,80 meno la frenata del backspin | 0,55 m/s² a 10 ft di stimp = 1,83²/(2·3,048) [C da A6] | putt |
| Bunker | 0,05 | 0,30 | 8 m/s² | niente modello d'esplosione |
| Acqua, fuori limite | — | — | — | la palla si ferma e si applicano le regole (§5) |

**Contatto.** Il contatto si interpola dentro il passo. Sotto 0,5 m/s di velocità normale la palla rotola, sotto 0,05
m/s si ferma.

### 4.6 Putt

**Modello.** Rotolamento separato in 2D con decelerazione costante dallo stimp: 0,46–0,69 m/s² tra 12 e 8 ft [C]; in
v1 i green sono **piani**. Velocità iniziale v₀ = k_putt·S_putt·ω̄·L_putter, dove ω̄ = θ_top/T_avanti è la **velocità
media** della corsa in avanti, non il picco: così il tremolio si media.

**Ordini di grandezza [C].** Un putt da 3 m che si ferma 0,3 m oltre chiede v₀ ≈ 1,9 m/s, uno da 10 m ≈ 3,4 m/s: con
L = 1,2 m sono circa 90–160 °/s. Il tremolio da fermi ha mediana 15 °/s [D, A1 §3.3], quindi servono soglie dedicate:
il `minPeak` del tennis (230 °/s) scarterebbe ogni putt.

**Buca e direzione.** Raggio 54 mm (diametro 108 mm [NV]): la palla entra se passa entro il raggio a ≤ 1,2 m/s; tra
1,2 e 1,6 m/s gira sul bordo ed esce [IPOTESI]. Direzione = mira scelta + faceGain_putt·dz(face). Da 3 m la buca
sottende ±1,0° [C], precisione che il telefono quasi certamente non dà: nel putt la faccia pesa poco (§7).

### 4.7 Passo fisso, determinismo e semplificazioni

**Integrazione e caso.** Passo fisso di 1/240 s con accumulatore, come il nucleo comune (`natpf-sport/src/shared/`),
con Eulero semi-implicito; con un passo di 1/960 s il punto d'arrivo deve cambiare meno di 0,5 m. `rng` è iniettato
(mulberry32, come `platform-sim.mjs`) con seme = f(seme della partita, numero del tiro) ed è l'unica fonte di caso
(σ_dir; in v2 le raffiche di vento).

**Riproducibilità.** La fisica legge **solo** i `params` della `SportAction`, arrotondati a 0,1° e 0,01 m/s, quindi la
riga di telemetria ricostruisce il tiro. Nello stesso motore JS la traiettoria è identica al bit; tra motori diversi la
tolleranza è 1 cm, perché `Math.exp` e simili sono approssimati dall'implementazione [NV]. Online decide l'host.

**Semplificazioni dichiarate.** Niente urto bastone-palla (smash fisso), effetto ingranaggio o colpi fuori centro, che
non si misurano. Niente Magnus negativo; τ costante; aria standard e vento uniforme; green piani e cattura arcade. La
palla non si perde mai: esistono solo fuori limite e acqua. Rimbalzi tarati sulla leggibilità, non sul realismo. **Da
fare, non bloccante**: una fonte testuale del carry per livello e bastone (A6 ha trovato solo immagini) per tarare il
replay lab.

## 5. Regole e modalità

| Situazione | Regola (Rules of Golf 2023; prossima edizione 1/1/2028 [U]) | Nel gioco v1 | Semplificazione dichiarata |
|---|---|---|---|
| Conteggio | colpi più penalità; vince il totale più basso; in ogni buca si imbuca (R. 3.1, 3.3c) [U] | stroke play | massimo di colpi per buca (§7): arcade, non nelle Regole |
| Swing di prova o interrotto | lo swing di prova non è un colpo (definizione di «stroke» [NV]) | swing lento, «Prova» acceso o swing annullato: nessun colpo | la soglia di velocità è nostra |
| Fuori limite | colpo e distanza: +1 e si rigioca dal punto precedente (R. 18.1–18.2) [U] | automatico, con il messaggio | niente palla persa (3 minuti) |
| Area di penalità | si gioca dove si trova, oppure +1 con le opzioni gialla o rossa (R. 17.1) [U] | opzionale (acqua nelle par 3): +1 e drop automatico, laterale (rossa) o sulla linea all'indietro (gialla) | il drop non si sceglie; dall'acqua non si gioca |
| Palla ingiocabile | R. 19 [U] | non in v1 | — |
| Putt concesso | concessione del match play [NV] | «gimme» secondo la difficoltà | non è stroke play puro: lo dice la schermata Regole |
| Par | WHS, Appendix F: par 3 fino a 260 yd per gli uomini [U/S] | par 3 di 80–150 m | buche corte per il ritmo arcade |

| Modalità | Contenuto | Durata | Fiera / online | Sblocco |
|---|---|---|---|---|
| Driving range | tiri liberi, distanze, dispersione | libera | entrambi | subito |
| Bersaglio | 5 palle verso green a 60, 100 e 140 m, punti per anello | ~2 min | entrambi; **base della fiera** | subito |
| Buca breve | una par 3, putt compreso | 2–3 min | entrambi | dopo il range |
| Percorso di 3 buche | tre par 3 | 8–10 min | online | dopo la buca breve |
| Sfida di precisione | «più vicino alla bandiera», 3 tiri | 1–2 min | entrambi; in fiera vale il miglior tiro del giorno, senza nomi | dopo il bersaglio |
| Punteggio | stroke play sul percorso, totale rispetto al par | — | online | dopo le 3 buche |

Niente par 4, par 5 o campo grande prima che lo swing sia validato (§9).

## 6. Camera, presentazione, feedback audiovisivo e aptico

| Momento | Camera |
|---|---|
| Address e swing | dietro il golfista lungo la linea di tiro, all'altezza dei fianchi, bersaglio in alto al centro (specchiata per il mancino). L'avatar segue θ e il rollio dal flusso dei campioni; il ritardo non conta |
| Volo | inseguimento morbido da dietro e dall'alto; niente rollio della camera; rotazione ≤ 90 °/s [IPOTESI] contro il mal di movimento |
| Atterraggio e putt | il punto d'arrivo nell'ultimo secondo; nel putt camera bassa dietro la palla, con la linea di mira |
| Dopo il tiro (range) | mini-mappa dall'alto con i tiri precedenti |

**HUD.** Bastone, distanza dalla bandiera in metri, vento (freccia e km/h) e l'**anello di stato** attorno alla palla:
grigio = non pronto, verde = «Pronto», giallo = backswing (con l'arco dell'ampiezza e la tacca del limite compatto),
lampo bianco = colpo. Le mani coprono il telefono: i canali principali sono la TV e il suono.

| Codice (`fb`) | Frase (≤ 80 caratteri) | Quando |
|---|---|---|
| `golf.ready` | Pronto: fai lo swing quando vuoi | address riconosciuto |
| `golf.cancel` | Swing interrotto prima dell'impatto: riprova, il colpo non conta | Annullato |
| `golf.practice` | Swing di prova: per tirare, scendi più deciso | sotto `minImpactDps` |
| `golf.short` | Tiro corto: accelera di più nella discesa | speedPct < 0,6 |
| `golf.face-open` | Faccia aperta: palla a destra. Chiudi un po' i polsi | faccia oltre la zona morta (+2°) |
| `golf.face-closed` | Faccia chiusa: palla a sinistra | come sopra, con segno opposto |
| `golf.abrupt` | Transizione troppo brusca: scendi con più calma | `transition` = abrupt |
| `golf.too-big` | Swing troppo ampio: in modalità compatta bastano le spalle | oltre `compactMaxDeg` |
| `golf.follow` | Accompagna fino in fondo e resta in posa | follow-through corto |
| `golf.screen-off` | Schermo spento: sposta le dita dal tasto laterale | pagina nascosta |
| `golf.ob` | Fuori limite: +1 colpo, si rigioca dallo stesso punto | R. 18 |
| `golf.good` | Ottimo ritmo! | quality ≥ 0,8 e faccia nella zona morta |

**Una frase per tiro**, con questa priorità: sicurezza, annullamento, errore principale (faccia, poi velocità,
transizione, ritmo, follow-through), frase positiva. A fine partita al massimo tre numeri, solo positivi (A5 §5.7);
`faceDeg`, `tempoRatio` e °/s solo nel pannello avanzato e nel motion debugger.

**Audio.** Tic all'address, fruscio dello swing con il tono che segue la velocità, impatto diverso per bastone,
atterraggio, caduta in buca. Voce **solo in inglese** («Nice shot!», «In the hole!», «Out of bounds!»).

**Vibrazione** (entro i limiti `HAPTIC`): `[30]` all'address, `[40]` all'impatto, `[20, 60, 20]` all'annullamento. Non
è **mai l'unico segnale**: Safari su iPhone non vibra [S, A6 §B3] e il telefono è nel pugno.

## 7. Progressione e difficoltà

| Aiuto | Facile (fiera) | Normale | Esperto |
|---|---|---|---|
| Linea di mira e punto d'arrivo previsto per uno swing «perfetto», calcolato con la stessa fisica | sì | solo la linea | no |
| Zona morta e guadagno della faccia | ±6°, 0,5 | ±3°, 0,8 | ±1°, 1,0 (da misurare, §10.3) |
| Guadagno della faccia nel putt | 0,2 | 0,4 | 0,7 |
| Curva massima | 10 m | 25 m | senza limite |
| Vento | spento | ≤ 10 km/h | ≤ 25 km/h |
| Scelta del bastone | la fa il gioco | suggerita | libera |
| Putt concesso | entro 1,0 m | entro 0,5 m | no |
| Colpi massimi per buca | par + 3 | par + 4 | nessun limite |

**Aiuti visibili.** Ogni aiuto attivo compare con icona e nome nella schermata della buca: la difficoltà si legge, non
si indovina.

**Progressione.** Segue l'ordine del §5: range, bersaglio, buca breve, 3 buche, sfida, punteggio. Ogni passo si
sblocca con un obiettivo semplice, per esempio 3 palle entro 20 m dal bersaglio.

## 8. Tutorial e allenamento

| # | Scheda | Durata | Verifica |
|---|---|---|---|
| 1 | Presa e laccio: foto vera e figura; si insegna una sola presa | 10 s | allo stand lo staff conferma il laccio con un clic |
| 2 | Posizione e spazio: figura dall'alto con il cerchio libero e il bersaglio a sinistra | 8 s | — |
| 3 | Address: «Telefono verso la palla, fermo» | ~5 s | il rilevatore vero accende l'anello verde |
| 4 | Swing di prova lento, senza palla e senza punteggio | ~10 s | controllo di sicurezza e sensibilità (§3.1) |
| 5 | Primo tiro vero, senza punteggio | ~15 s | la palla vola e compare la frase |

Il tutorial dura al massimo 60 s e lo staff lo salta con il mouse; nessuna scheda blocca se il gesto non riesce
(B28); usa **gli stessi algoritmi** del gioco (A5 §5.3).

**Allenamento.** Range senza punteggio, numeri visibili a richiesta, e la modalità **colpo richiesto** («fai uno swing
con la faccia aperta»), che registra le etichette per il §10.

## 9. Vertical slice

**Prerequisiti.** Il dataset etichettato (MS-P3-11) e la decisione tra 60 e 200 Hz (MS-P3-12), prerequisito del golf
nella roadmap.

**Cosa c'è.** Driving range con ferro 7 e driver e un green bersaglio a 100 m; Android con Chrome a 60 Hz (e l'app
dello stand se è pronta); modalità compatta, destro e mancino; macchina a stati completa con annullamenti, impatto
virtuale e `SportAction` `swing`; volo, rimbalzo e rotolamento su fairway e rough; frasi del §6, telemetria, replay;
comandi dello staff col mouse (prossimo giocatore, ricalibra, bastone).

**Cosa resta fuori.** Putt, buche, penalità, vento, immersiva, iPhone (finché gli assi non sono verificati), più
giocatori, avatar curato.

**Criteri d'accettazione.** I 12 criteri comuni di `MULTISPORT_ROADMAP.md` §4, più questi:
1. ogni caso del §10.1 dà l'esito atteso, con i dati sintetici e con almeno una registrazione vera etichettata;
2. nessun tiro senza un address riconosciuto, e un annullamento non conta colpi;
3. gli stessi campioni danno la stessa `SportAction`; la stessa azione con lo stesso seme dà la stessa traiettoria;
4. nella prova cronometrata, tutorial e primo tiro restano entro 60 s e la calibrazione entro 10 s;
5. nel registro non c'è nessun campo di `TELEMETRY_FORBIDDEN`;
6. prova su telefono vero a 60 e a 200 Hz (MS-GO-07).

**Obiettivi numerici solo dopo la baseline** (3 persone × 30 swing richiesti): richiamo degli swing veri, falsi tiri
all'ora con il telefono in mano, dispersione della faccia negli swing «dritti», quota di swing saturi. Si cambia una
sola variabile per giornata (A5 §9).

## 10. Test

### 10.1 Casi

I dati vengono dal generatore sintetico `golf-swing-sim.mjs` (basato su `simulate` di `platform-sim.mjs`) e dai replay
veri.

| Caso | Come si genera | Atteso |
|---|---|---|
| Swing troppo corto | backswing di 20° | waggle: nessun colpo, nessuna frase |
| Swing troppo lungo (compatta) | backswing di 220° | colpo con velocità limitata e frase `golf.too-big` |
| Velocità bassa | downswing con picco di 150 °/s | swing di prova, nessun colpo |
| Velocità alta | picco di 2400 °/s con fondo scala di 2000 | `saturated`, `impactBy: 'peak'`, velocità ≥ quella del fondo scala, `faceConf` dimezzata |
| Transizione brusca | rampa di 30 ms dall'inversione | `abrupt`, quality bassa, frase `golf.abrupt` |
| Orientamento della faccia | rollio noto all'impatto (±5°, ±10°, ±20° attorno a y) | `faceDeg` con il segno giusto; errore ≤ 2° a 60 Hz con ω_rollio ≤ 600 °/s [IPOTESI] |
| Destra e sinistra | lo stesso swing riflesso con `mirrorAxial` | stessi `params` dopo `forHand`; frasi specchiate |
| Movimento accidentale | 10 minuti tra camminata, telefono sul tavolo, scosse e waggle | nessuna azione `swing` |
| Interruzione prima dell'impatto | downswing che si ferma a θ = 40° | Annullato, frase `golf.cancel`, colpi invariati |
| Follow-through incompleto | stop subito dopo l'impatto | tiro identico a quello con follow-through completo; frase `golf.follow` |
| Ripetibilità dello stesso gesto | 100 volte con rumore di 15 °/s e semi diversi | deviazione standard di `speedPct` e `faceDeg` registrata come riferimento per le tolleranze |
| Determinismo | gli stessi campioni due volte | `SportAction` identiche al bit |
| Buco e pagina nascosta | buco di 200 ms nel downswing; `visibilitychange` | Annullato |
| Caduta | ‖accelG‖ ≈ 0 per 150 ms | Annullato e pausa |
| Putt | putt sintetici da 3 m e da 10 m con tremolio di 15 °/s | distanza entro ±10% del modello [IPOTESI]; nessun falso putt da fermi |

### 10.2 Replay con etichette

Le sessioni registrate in modalità **colpo richiesto** (§8) hanno quattro etichette per tiro: `intentFace` (dritta,
aperta, chiusa), `intentLen` (corto, compatto, pieno), `practice` e `cancel`. `matchEvents` (tolleranza di 30 ms
sull'impatto) e `compareConfigs` confrontano due configurazioni sulla stessa registrazione. Le registrazioni vere
entrano nelle prove accanto ai sintetici: nel tennis il telefono finto aveva gli assi sbagliati (A5 §1).

### 10.3 Misura della faccia prima di progettare la precisione (A5 §9)

| Parte | Cosa si fa |
|---|---|
| Prova statica | telefono all'address, ruotato su un tappetino goniometrico a 0°, ±10° e ±20° |
| Prova dinamica | 3 persone × 30 swing richiesti, 10 per faccia |
| Metriche | deviazione standard di `faceDeg` negli swing «dritti»; separazione tra le tre classi |

**Decisione.** **Piano A**: con dispersione stretta (soglia da fissare dopo la prova statica) la faccia comanda la
direzione con i valori del §7. **Piano B**: altrimenti la direzione viene dalla mira e la faccia dà solo una curva
ridotta.

### 10.4 Dispositivo

| Prova | Metodo |
|---|---|
| Saturazione | sintetici tagliati a 1000 e a 2000 °/s; registrazioni vere con `QUALITY.SAT_GYRO`, per modalità |
| 60 contro 200 Hz | lo stesso swing sintetico ai due ritmi (errore sull'istante e sulla faccia); campioni dell'app a 200 Hz decimati a 60 Hz (MS-P3-12) |
| Ordine degli assi | `scoreGyroOrder` su address e swing: Android verificato `xyz`, iPhone da misurare (MS-P3-09) |
| Frequenza reale e buchi | `phone-stats` durante 10 minuti di gioco |

## 11. Telemetria specifica

**Regole.** Le righe passano da `sanitizeTelemetry`, che accetta solo un elenco chiuso di campi. **Mai** campioni
grezzi né dati personali (`TELEMETRY_FORBIDDEN`). Il manifest prevede `swing` e `shot`; le altre righe sono una
proposta di estensione.

| Riga | Campi consentiti |
|---|---|
| `golf.swing` | `mode`, `club`, `hand`, `src` (motion/touch/assist), `hz`, `fs`, `path` (sequenza degli stati, es. `A-T-B-X-D-I-F`), `addressMs`, `backswingDeg`, `backswingMs`, `topPauseMs`, `downswingMs`, `tempoRatio`, `rampMs`, `peakDps`, `impactDps`, `satN`, `impactBy`, `dtPeakCrossMs`, `faceDeg`, `faceConf`, `pathDeg`, `speedPct`, `clubSpeedMps`, `practice`, `gapN`, `gapMaxMs` |
| `golf.shot` | `carryM`, `totalM`, `offlineM`, `lie`, `result` (fairway/rough/green/bunker/water/ob/hole), `strokes`, `penalty`, `aids` |
| `golf.cancel` | `reason` (stop/timeout/gap/hidden/fall/top-pause), `state`, `elapsedMs` |
| `golf.end` | `followDeg`, `finish` (held/short/timeout) |
| `golf.calib` | `kind` (address/test/warmup), `ms`, `sensitivity`, `refDps`, `noiseDps`, `biasDps` |
| `golf.label` (solo con il colpo richiesto) | `intentFace`, `intentLen`, `intentPractice` |

## 12. Rischi specifici

| Rischio | Probabilità | Impatto | Mitigazione | Segnale nella telemetria |
|---|---|---|---|---|
| Il telefono vola contro persone o la TV | media | alto | laccio (obbligatorio allo stand); compatta di base e unica in fiera; convenzione del §2.2; zona segnata | cadute, `too-big` |
| Saturazione del giroscopio | alta in immersiva, media in compatta | medio | modalità compatta; riserva θ/T × κ; impatto sul picco. La fase B alza la frequenza, **non** il fondo scala | `satN` |
| Deriva | bassa per singolo tiro | media nel putt | address a ogni tiro; deriva accettata solo fino a 1,5 °/s; nessuna mira con l'imbardata | `biasDps` |
| Poco spazio a casa | media | alto | conferma esplicita, compatta, nessun premio oltre il limite. Lo spazio non si può verificare e lo diciamo | swing oltre `compactMaxDeg` |
| Swing non ripetibile, quindi frustrazione | alta | medio | zona morta, guadagno della faccia, aiuti visibili, tolleranze dalla ripetibilità misurata | dispersione per giocatore |
| Faccia illeggibile, come la cima nel tennis | media-alta | alto | misura del §10.3, con piano B | distribuzione di `faceDeg` |
| Palmo sullo schermo, tasto laterale | alta | medio | velo; app dello stand con buffer e riaccensione; annullamento | `gapN`, `hidden` |
| iPhone non verificato | — | alto online | `scoreGyroOrder`; iPhone fuori dalla slice | punteggio dell'ordine degli assi |
| Putt sotto il rumore | alta | medio | velocità media della corsa, soglie dedicate, faccia con guadagno basso | putt annullati |

## 13. Lezioni del tennis applicate

| Lezione (fonte) | Nel golf |
|---|---|
| La rete non è il problema; il problema è quale movimento è il colpo [M, A5 §1] | macchina a stati esplicita, armata dall'address; impatto dall'angolo, non dal picco |
| Preparazione letta come colpo, 5 volte [M, A5 §1] | il backswing è una fase riconosciuta: si tira solo dopo l'inversione |
| Cima del telefono a ±58° nell'uso vero [M] | faccia relativa all'address, misurata prima del progetto (§10.3), con piano B |
| Ordine degli assi sbagliato su Chrome Android [M] | ordine `xyz` di `motion-frames.js`, verifica con `scoreGyroOrder`, campioni veri nelle prove |
| Nove meccanismi di segno sparsi (A1 §3.6) | la mano in un solo punto (`forHand`); un solo segno per la faccia, verificato con un gesto noto |
| Gesto di calibrazione 7 volte più lento del gioco [M] | sensibilità dai primi 3 colpi veri, poi fissata |
| La calibrazione esplicita non regge la coda [M] | lo swing di prova è il rito del golf, dentro il tutorial |
| Guasti di sistema: schermo spento, tocchi, Wi-Fi [M] | app dello stand, velo, annullamento sui buchi, pausa di `controller-session` |
| Accelerometro saturo nel 97% delle partite [M] | nessun uso dell'accelerazione durante lo swing |
| Una sola presa insegnata; foto vere, niente clip generate | una presa sola (la mazza), con foto e figura |
| Al massimo tre numeri a fine partita, parole semplici | frasi ≤ 80 caratteri; numeri tecnici solo in modalità avanzata |
| Nei registri manca l'intenzione [A5 §1] | modalità colpo richiesto con etichette, già nella slice |
| Ogni visitatore è nuovo e riparte destrorso (B28, B46) | stesso comportamento |

## 14. Domande aperte (solo bloccanti)

| # | Domanda | Cosa blocca |
|---|---|---|
| 1 | **Precisione della faccia** a 60 Hz sul web, con il protocollo del §10.3 | scelta tra piano A e piano B; valori della faccia del §7 |
| 2 | **Saturazione reale**, in compatta e in immersiva, sui telefoni dello stand e su 3 telefoni comuni (MS-P3-11) | offerta della modalità immersiva; peso della riserva sulla velocità |
| 3 | **Presa con lo schermo verso il bersaglio**: quanti buchi da tocco e quanti schermi spenti con due mani (10 minuti per telefono) | conferma della presa, oppure variante con lo schermo verso chi gioca |
| 4 | **Laccio allo stand** (`AGENT_HANDOFF.md` §6.2): custodie con attacco compatibili con i telefoni dello stand | golf in fiera |
| 5 | **Richiesta di contratto** del §15: le grandezze dell'impatto nel candidato `swing-sequence` | MS-GO-01 e MS-GO-02 |

## 15. Moduli, file previsti e confine con la piattaforma

| Percorso (PROPOSTA) | Responsabilità | Task |
|---|---|---|
| `site/js/platform/motion-primitives.js` (a cura di chi gestisce la piattaforma) | `orientation-hold`, `wrist-roll`, `pendulum`, `swing-sequence`, che girano sul telefono | MS-P2-03…06 |
| `natpf-sport/src/sports/golf/tuning.v1.js` | schema del §3.8; i valori risolti arrivano al telefono nel `welcome` | MS-GO-01 |
| `.../golf/adapter.js` | dai candidati alla `SportAction` (`address`, `swing`, `putt`, `swing-cancel`, `swing-end`); stime del §3.4; riserva per la saturazione | MS-GO-01, 02 |
| `.../golf/physics.js` (con `clubs.js` e `ground.js`) | volo a passo fisso con `rng` iniettato; bastoni con le fonti; superfici; putt e buca | MS-GO-03 |
| `.../golf/rules.js`, `modes.js`, `courses/*.json` | conteggio, fuori limite, aree di penalità, massimo di colpi; le sei modalità; range e par 3 come dati | MS-GO-04 |
| `.../golf/scene.js`, `hud.js`, `feedback.js`, `tutorial.js` | camera, anello di stato, frasi, suoni, tutorial, conferma dell'immersiva | MS-GO-05, 06 |
| `.../golf/test/` e `golf-swing-sim.mjs` | casi del §10; generatore con saturazione e con frequenze di 60 e 200 Hz | MS-GO-01…07 |

**Richiesta di contratto** (da scrivere in `AGENT_HANDOFF.md` §9 quando parte l'agente del golf). Il candidato
`swing-sequence` dell'impatto (fase `peak`) porta in `data`: `topDeg`, `backswingMs`, `topPauseMs`, `downswingMs`,
`rampMs`, `peakDps`, `impactDps`, `impactBy`, `dtPeakCrossMs`, `satN`, `rollDeg` (da `wrist-roll`, relativo
all'address), `pathDeg`, `gapMaxMs`. Motivo: via internet i campioni arrivano decimati a 30 Hz e con perdite, e il
computer non può ricalcolarli. Prova: un sintetico a 60 Hz contro lo stesso decimato a 30 Hz. I nuovi tipi di
`SportAction` non cambiano la busta, quindi la versione del contratto non sale.

**Confine.** La **piattaforma** fa acquisizione, normalizzazione di assi e segni, contratti, primitive (anche quelle
usate dal golf, perché girano sul telefono), sessione del controller, tuning a strati, replay e telemetria generica. Il
**golf** fa semantica e soglie dello swing (attraverso il tuning), stime, fisica, regole, modalità e presentazione. Il
golf non importa moduli del tennis e non li modifica.
