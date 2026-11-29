# Golf · documento di game design tecnico

## 0. Stato del documento

- **Stato: PROPOSTA.** Del golf non esiste codice. Data 29/11/2026, branch `claude/vibrant-cerf-nvguw5` (base
  `natpf-simulator` @`7714fbff`).
- **Cosa c'è già (FATTO ORA)**: la sola base comune `site/js/platform/` (commit `f378272d`, prove in
  `tools/test/platform-*.test.mjs`), che non è collegata a nessun gioco. Non esistono `natpf-sport/`, la pagina del
  controller generica, le primitive `orientation-hold`, `wrist-roll`, `pendulum` e `swing-sequence`.
- **Documenti comuni**: `MULTISPORT_ARCHITECTURE.md`, `MOTION_CONTROLLER_SPEC.md`, `SPORTS_COMPARISON.md`,
  `PLAYTEST_PROTOCOL.md`, `MULTISPORT_ROADMAP.md`, `MULTISPORT_BACKLOG.md` (task MS-GO-01…07). Se divergono da questo
  documento, valgono loro. Le divergenze volute sono dichiarate nel punto in cui compaiono.
- **Fonti**: audit del 29/11/2026 in `docs/multisport/audit/`, citati come «A1 §…» (telefono), «A2» (host e gesti),
  «A5» (evidenze del tennis), «A6» (regole, numeri fisici, API, letteratura). Dove si può cito il file del repository.

| Etichetta | Significato |
|---|---|
| **[U]** | Fonte ufficiale (R&A/USGA, W3C, Android, codice dei browser), tramite A6 |
| **[S]** | Fonte secondaria (TrackMan, stampa, note tecniche), tramite A6 |
| **[P]** | Articolo peer-reviewed, tramite A6 |
| **[C]** | Calcolo nostro da un dato citato (non è una fonte) |
| **[M]** | Misurato nel tennis NATPF su dati veri, con la fonte |
| **[D]** | Dichiarato in un documento o in un commento, non verificato |
| **[NV]** | Non verificato (A6 lo segnala come tale) |
| **[IPOTESI]** | Scelta o stima di progetto |
| **[DA MISURARE]** | Valore da misurare sul golf prima di usarlo per decidere |

## 1. Obiettivo di prodotto e identità

**In una frase.** Lo smartphone diventa l'impugnatura della mazza. Uno swing corto e sicuro manda la palla in volo
nel campo 3D, e il gioco spiega sempre, in parole semplici, perché è andata lì.

| Pilastro | In pratica |
|---|---|
| Sicurezza prima dello spettacolo | modalità compatta di base, laccio al polso, spazio in metri, nessun premio allo swing esagerato |
| Ritmo proprio | non arriva nessuna palla (A2 §7.2): chi gioca decide quando partire. La latenza conta poco, la qualità della misura molto |
| Leggibilità | una frase per tiro («faccia aperta: palla a destra»). I numeri tecnici restano in modalità avanzata e nel debug |
| Onestà della misura | si misurano rotazioni e tempi del telefono. Velocità della testa e faccia sono **stime arcade**, mai biomeccanica |

**Pubblico.** In fiera un visitatore casual per 2–3 minuti, con lo staff che usa solo il mouse. Online sessioni da
5–15 minuti a casa.

**Non è**: uno strumento di allenamento per il golf vero, un launch monitor, un'analisi dello swing. Niente clip video
generate e niente dipendenze pesanti.

## 2. Postura, impugnatura, spazio e sicurezza

### 2.1 Impugnatura: il telefono è il grip della mazza

**Come si tiene.** Il telefono sta **in verticale tra le due mani**, come l'impugnatura di una mazza. La **base** (il
lato del connettore) punta verso la palla, come se fosse il prolungamento del bastone. All'address lo **schermo guarda
il bersaglio**.

**Cosa diventano gli assi.** Gli assi sono quelli del dispositivo di `motion-frames.js`: x a destra dello schermo, y
verso la cima, z fuori dallo schermo.

| Asse | Nel golf |
|---|---|
| −y | il bastone virtuale, dalle mani alla testa |
| +z | la normale della faccia: lo schermo guarda dove guarda la faccia |
| rotazione attorno a y (`wrist-roll`) | apre e chiude la faccia |
| rotazione attorno a x | lo swing: x è perpendicolare sia al bastone sia alla faccia [C] |

**Perché questa presa.**
1. **Metafora immediata**: lo schermo è la faccia.
2. **Saturazione separata**: il giroscopio satura un asse per volta. Lo swing (ωx) e la faccia (ωy) stanno su assi
   diversi, quindi il rollio può restare misurabile anche quando ωx satura [C, DA MISURARE].
3. **Golf vero**: due mani tengono meglio di una, ed è il gesto del golf.

Il riconoscimento non dipende dalla presa insegnata (`MOTION_CONTROLLER_SPEC.md` §4.2). La faccia è relativa
all'address e l'asse dello swing si impara dal movimento. Una presa diversa diventa quindi un riferimento personale
valido.

Nota: il commento di `motion-frames.js:68` dice «golf: la cima del telefono verso la palla». Con questa presa verso la
palla c'è la **base**. Il commento va allineato quando il golf userà `playerBasis`.

| Rischio della presa | Evidenza | Mitigazione |
|---|---|---|
| Il telefono scivola e vola | il codice del tennis non affronta lacci e custodie (A1 §7.2) | laccio, custodia antiscivolo, compatta di base (§2.3) |
| Il palmo della mano guida copre lo schermo e lo tocca | i tocchi sul blocco del tennis davano buchi da 100–300 ms in 137 partite su 437, con correlazione 0,87 [M, `docs/b71/sensori.md:12`] | velo anti-tocco dopo l'address; app dello stand con buffer (nessun campione perso, A1 §2.2); swing annullato con un buco oltre 140 ms |
| Le dita premono il tasto laterale | 36 buchi ≥ 1 s su 36 erano schermi spenti dal tasto premuto impugnando [M, `docs/b71/sensori.md:13`] | l'app dello stand riaccende lo schermo, al massimo 2 volte in 20 s (A1 §0). Sul web: pausa e «Schermo spento: sposta le dita dal tasto laterale» |
| Accelerometro saturo | fondo scala ±8 g [D]; a 1500 °/s con le mani a 0,6 m dal centro di rotazione l'accelerazione centripeta vale ~42 g, a 700 °/s già ~9 g [C] | durante lo swing **non si usa** l'accelerazione: solo da fermi (gravità) e per la caduta libera |
| Polsi e schiena | — | compatta, partite brevi, nessun vantaggio oltre l'ampiezza compatta |

**Laccio da polso.** Allo stand è **obbligatorio**: custodia con attacco, controllo dello staff. Così propone
`AGENT_HANDOFF.md` §6, in attesa della decisione dell'utente. Online è fortemente consigliato. Decisione aggiunta: se
chi gioca non dichiara il laccio, online resta disponibile solo la compatta.

**Alternative per chi non riesce a usare la presa a due mani:**
1. **Presa a una mano.** Telefono nella mano posteriore (la destra per il destrorso) come un martello, laccio a quel
   polso, stessi assi. Solo compatta; la faccia pesa la metà.
2. **Swing al tocco** (`source: 'touch'`). Si trascina indietro sullo schermo e si rilascia. Serve a chi gioca seduto,
   a chi non ha spazio e per l'accessibilità.
3. **Tiro assistito dello staff** (`source: 'assist'`, con il mouse), per sbloccare la coda.

La sorgente del tiro resta nella telemetria, così le misure dello swing non si sporcano.

### 2.2 Posizione e convenzione dello schermo

**Dove sta chi gioca.** Di fronte allo schermo, come all'address. La palla virtuale è ai suoi piedi, tra lui e lo
schermo. Il bersaglio è alla sua **sinistra** se è destrorso (alla destra se è mancino).

**Cosa mostra la camera.** La scena **da dietro il golfista lungo la linea di tiro** (vista «down the line»). La
sinistra fisica, cioè il bersaglio, diventa la profondità dello schermo. Una palla a destra del bersaglio va a destra
sullo schermo: è una rotazione di 90°, non uno specchio.

**Perché questa convenzione.**
1. **Il telefono non va verso lo schermo.** Se scappa all'impatto, parte circa lungo la linea di tiro, cioè parallelo
   allo schermo [IPOTESI: tangente all'arco vicino al punto basso].
2. **Niente torsione della testa.** Per seguire il volo basta alzare lo sguardo, senza girarsi di 90°.
3. **Destra e sinistra coincidono.** Destra e sinistra del tiro sono destra e sinistra dello schermo, come nei
   giochi di golf classici.
4. **Lo schermo è fuori dall'arco.** Davanti a chi gioca, ad almeno 2 m, resta fuori dallo swing.

**Alternativa scartata**: lo schermo nella direzione del bersaglio, come nei simulatori veri. Il telefono volerebbe
verso lo schermo e la testa dovrebbe girarsi di 90°.

### 2.3 Modalità compatta e immersiva

| | **COMPATTA** (di base) | **IMMERSIVA** |
|---|---|---|
| Gesto | mezzo swing, mani al massimo all'altezza delle spalle (backswing ≤ 150° nel piano [IPOTESI]) | swing pieno |
| Sensibilità | alta: distanze piene con swing corti (§3.1) | fisica, S ≈ 1 (§4.5) |
| Spazio libero | **1,5 m di raggio** attorno ai piedi (3 × 3 m), soffitto ≥ **2,3 m** | **2,5 m di raggio** (5 × 5 m), soffitto ≥ **2,6 m**, nessuno entro 3 m ai due lati lungo la linea di tiro |
| Dove | ovunque; in fiera è l'unica | solo online, dopo la conferma |
| Premio oltre il limite | nessuno: velocità limitata a 1,05 × riferimento | limite fisico del bastone (`v_max`, §4.4) |

- **Raggi.** Sono quelli del manifest di `MULTISPORT_ARCHITECTURE.md` §6. Il calcolo della compatta [C/IPOTESI], da
  verificare con il metro: braccio teso 0,75 m + telefono 0,15 m + spalla 0,2 m = 1,1 m, più 0,4 m di margine.
- **Pavimento.** Nel punto basso dell'arco il telefono passa circa 0,5 m davanti alle punte dei piedi: davanti non ci
  devono essere tavolini, bambini o animali. Allo stand servono un adesivo a terra con i piedi e la palla e la zona
  libera segnata.
- **Conferma dell'immersiva.** Due schermate brevi e un tasto «Confermo» mai preselezionato: «Modalità immersiva:
  servono 5 × 5 m liberi e un soffitto alto almeno 2,6 m» e «Laccio al polso e nessuno ai lati».
- **Controllo di sicurezza.** Uno swing di prova a bassa ampiezza (§3.1) è obbligatorio prima del primo tiro vero e
  deve essere riconosciuto dall'address all'impatto. Se supera l'ampiezza compatta o 600 °/s [IPOTESI] si rifà: «Più
  piano: è solo una prova».

### 2.4 Mano sinistra

- **Scelta.** «Mancino» si sceglie con un doppio tocco, come nel tennis (B46). In fiera ogni visitatore riparte
  destrorso.
- **Un solo punto.** La mano entra solo in `forHand`, che riflette ω come vettore assiale prima della macchina a stati.
- **Cosa si specchia.** Bersaglio, avatar e frasi («faccia aperta: palla a sinistra»). La regola dello spazio è
  simmetrica.
- **Suggerimento, mai cambio automatico.** Con due swing di fila nel verso del mancino compare «Sembri mancino: vuoi
  cambiare?». Nel tennis i meccanismi di segno indipendenti erano 9 (A1 §3.6).

## 3. Modello di controllo

### 3.1 Calibrazione specifica

| Passo | Cosa chiede | Condizione | Cosa salva (`sports.golf` del profilo) |
|---|---|---|---|
| 1. Address | «Telefono verso la palla, fermo un attimo» | `still` per ≥ 500 ms (mediana di ‖ω‖ ≤ 30 °/s, nessun campione > 90 °/s, come `STILL_DEFAULTS`) **e** `orientation-hold`: +y entro 50° dall'alto, cioè base in basso, e \|z·alto\| ≤ 0,6, cioè schermo né al cielo né a terra [IPOTESI] | deriva, rumore, gravità, `q_addr`, linea di tiro = `playerBasis(gravità, [0, 0, 1])`: l'avanti è la normale dello schermo, non il dorso come nel tennis |
| 2. Swing di prova | «Mezzo swing lento, senza palla» | percorso completo della macchina a stati fino all'impatto | asse e verso del piano, `ω_test`, ampiezza, ritmo; sensibilità S = clamp(0,6 × v_ref(driver) / (ω_test × L_eff(driver)), 1,0, 3,0) [IPOTESI] |
| 3. Riscaldamento | i primi 3 tiri veri del range | — | `ω_ref` = mediana dei 3 picchi, che corrisponde al 90% di v_ref; poi S si **congela** per la sessione |

- **Perché il riferimento viene dai colpi veri.** Nel tennis il gesto di calibrazione era 7 volte più lento del gioco:
  143 contro 1005 °/s [M 23/10, A5 §5.3].
- **Perché poi si congela.** È una divergenza voluta dalle «mediane mobili» di `MOTION_CONTROLLER_SPEC.md` §4.1: con un
  adattamento continuo uno swing più deciso smetterebbe di valere di più.
- **Tempo obiettivo.** ≤ 10 s per address più swing di prova, cioè il tempo comune della calibrazione
  (`MULTISPORT_ROADMAP.md` §5) [DA MISURARE].
- **Ricalibrazione.** La posa neutra si rinnova **a ogni tiro**, perché ogni tiro comincia con un address. La
  ricalibrazione della sensibilità (address più swing di prova, ≤ 8 s) la lanciano lo staff con il mouse o chi gioca
  dal telefono.
- **Allo stand.** Niente schermata di calibrazione: lo swing di prova è il rito del golf e sta nel tutorial (§8). Ogni
  visitatore riparte da un profilo nuovo (B28).

### 3.2 Primitive usate e combinazione

| Primitiva | Stato (backlog) | Uso nel golf | Valori di base del golf |
|---|---|---|---|
| `still` | FATTO ORA (`createStillDetector`) | address; finish | `holdMs` 500 (address), 300 (finish) |
| `orientation-hold` | PROPOSTA (MS-P2-03) | base in basso all'address | cono di 50°; esce dopo 300 ms fuori dal cono |
| `reversal` | FATTO ORA (`createReversalDetector`) | cima del backswing | `minSwingDeg` 30, `minRate` 60 °/s, `maxSegmentMs` 3000 |
| `angular-peak` | FATTO ORA | picco del downswing: controllo e riserva dell'impatto se satura | soglie del golf (`PEAK_DEFAULTS` è solo un punto di partenza) |
| `wrist-roll` | PROPOSTA (MS-P2-04) | faccia: twist del quaternione relativo all'address attorno a y | — |
| `swing-sequence` | PROPOSTA (MS-P2-06), generica, numeri dal tuning del golf | la macchina a stati del §3.3 | §3.8 |
| `pendulum` | PROPOSTA (MS-P2-05) | putt (`SPORTS_COMPARISON.md` §3) | asse avanti-indietro di chi gioca (nel bowling è destra-sinistra); il passaggio dal basso è l'impatto |

**Come si combinano.**
- `still` più `orientation-hold` armano lo swing.
- L'angolo nel piano θ(t) = ∫ ω·â dt scandisce le fasi. Si integra col trapezio; â è l'asse del primo movimento deciso,
  come in `createReversalDetector`.
- `reversal` dà la cima; il ritorno di θ a 0 dà l'impatto.
- `wrist-roll` all'istante dell'impatto dà la faccia.
- `angular-peak` controlla e fa da riserva; `still` chiude con il finish.
- L'orientamento viene da `createOrientationFilter`, allineato alla gravità dell'address. Durante lo swing è pura
  integrazione, perché la correzione con la gravità vale solo sotto 120 °/s.

**Divergenza dichiarata.** La tabella comune indica `long-linear` per il follow-through. Nel golf non serve:
l'accelerometro satura (§2.1) e il follow-through si misura con θ.

**Dove gira.** Sul **telefono**, con i moduli di `site/js/platform` e i valori del tuning arrivati con `welcome`
(decisione 4 di `AGENT_HANDOFF.md`). L'adattatore sul computer riceve i candidati (`gc`) e costruisce l'azione. Via
internet il flusso dei campioni arriva decimato a 30 Hz e con perdite: le grandezze dell'impatto vanno quindi calcolate
sul telefono (richiesta di contratto, §15).

### 3.3 Macchina a stati dello swing

```mermaid
stateDiagram-v2
    [*] --> Attesa
    Attesa --> Address: fermo 500 ms con la base in basso
    Address --> Attesa: telefono alzato o girato per 300 ms
    Address --> Takeaway: theta oltre 8 gradi a oltre 40 gradi al secondo
    Takeaway --> Attesa: waggle, torna indietro prima di 30 gradi
    Takeaway --> Backswing: theta almeno 30 gradi
    Backswing --> Transizione: reversal, cambio di verso
    Transizione --> Downswing: verso opposto oltre 60 gradi al secondo
    Downswing --> Impatto: theta torna a 0, angolo dell'address
    Impatto --> FollowThrough: SportAction swing, oppure prova se lento
    FollowThrough --> Finish: fermo 300 ms oppure 2,5 s
    Finish --> Volo
    Volo --> Attesa: palla ferma, tocca di nuovo a chi gioca
    Takeaway --> Annullato: timeout
    Backswing --> Annullato: timeout o buco nei campioni
    Transizione --> Annullato: fermo in cima troppo a lungo
    Downswing --> Annullato: si ferma prima dell'impatto, timeout o buco
    Annullato --> Attesa: Riprova, nessun colpo contato
```

| Transizione | Condizione | Timeout e annullamento [IPOTESI, da tarare nel replay lab] |
|---|---|---|
| Attesa → Address | fase `ph: address` dal gioco **e** `still` ≥ 500 ms **e** `orientation-hold` | nessun timeout. Dopo 10 s senza address: «Tieni il telefono come una mazza, verso la palla» |
| Address → Takeaway | θ > 8° con ω·â > 40 °/s nello stesso verso | — |
| Takeaway → Backswing | θ ≥ 30° | oltre 1,5 s senza arrivare a 30°: Attesa, in silenzio (waggle) |
| Backswing → Transizione | `reversal` dopo ≥ 30°, istante interpolato allo zero | backswing oltre 3 s o buco oltre 140 ms: Annullato |
| Transizione → Downswing | ω·â < −60 °/s | pausa in cima oltre 1,5 s: Annullato («Swing fermo in cima: riprova») |
| Downswing → Impatto | θ attraversa 0. Istante interpolato tra due campioni, posa con slerp. **Non** basta il picco | oltre 800 ms dall'inversione, θ fermo prima dello 0 (\|ω·â\| < 40 °/s per 250 ms) o buco oltre 140 ms: Annullato |
| Impatto (istantaneo) | se ‖ω‖ all'impatto è sotto `minImpactDps` è uno **swing di prova**: nessun colpo | — |
| FollowThrough → Finish | `still` 300 ms in qualunque posa | dopo 2,5 s: Finish d'ufficio |

- **Annullato**: nessun tiro, nessuna penalità, la frase «Swing interrotto prima dell'impatto: riprova». Annullano lo
  swing in corso anche la pausa di `controller-session` (pagina nascosta o schermo spento) e la caduta libera
  (‖accelG‖ < 3 m/s² per oltre 100 ms [IPOTESI]). La sessione consegna l'azione interrotta allo sport, che decide:
  «swing annullato» (`MOTION_CONTROLLER_SPEC.md` §8).
- **Ripetizione**: dopo ogni esito si torna in Attesa e serve un address nuovo, che rinnova anche i riferimenti.
- **Cosa capisce chi gioca.** Quando l'address è riconosciuto: anello verde attorno alla palla, «Pronto», un tic e
  una vibrazione. Quando il colpo è eseguito: suono d'impatto e la palla che parte.
- **Follow-through.** **Non cambia** il tiro, perché la palla è già partita: serve solo per il consiglio.

### 3.4 Misurato e stimato

| Grandezza | Tipo | Come | Affidabilità attesa | Uso |
|---|---|---|---|---|
| Velocità angolare (3 assi) | **MISURATO** | giroscopio, °/s, 60 Hz sul web [U, A6 §B1] | buona sotto il fondo scala: 2000 °/s dichiarati dall'app [D], 1000 garantiti dal CDD [U]. Oltre satura | tutto |
| Angolo nel piano θ | **MISURATO** (integrato) | trapezio su ω·â | deriva ≤ 1,5 °/s × durata, ≈ 2° in 1,5 s [C]; sottostimato se satura | fasi, ampiezza, impatto |
| Tempi: backswing, pausa in cima, downswing | **MISURATO** | istanti interpolati | 16,7 ms tra due campioni a 60 Hz. Kim & Park: 5–16 ms con IMU a 200 Hz e ML; euristica al polso 10–80 ms [P, A6 §C1] | `tempoRatio`, «transizione brusca» |
| Rollio attorno all'asse lungo | **MISURATO** (integrato) | twist di `q_addr⁻¹·q_imp` attorno a y | [DA MISURARE]: nel tennis la cima del telefono era a ±58° nell'uso vero [M, `docs/b73/misure-fiera-18-19.md:51-65`] | faccia |
| Velocità della testa | **STIMATO** | S × ‖ω_imp‖ × L_eff(bastone), con limite. Se satura: max(fondo scala, θ_top/T_ds × κ) | arcade, relativa alla persona | distanza |
| Faccia all'impatto | **STIMATO** | rollio all'impatto virtuale, relativo all'address | errore ≈ ω_rollio × errore di tempo: 500 °/s × 4 ms = 2° [C] | direzione, curva |
| Percorso (in-out) | **STIMATO, debole** | direzione orizzontale di ω × (−ŷ) all'impatto rispetto alla linea di tiro | bassa: dipende dall'orientamento integrato dopo uno swing veloce | peso 0 nel gioco di base |
| Angolo d'attacco | **FISSO** per bastone | tabella del §4.4 | — | lancio |
| Punto d'impatto sulla faccia, lie reale | **NON MISURABILI** | — | — | smash fisso |

**Saturazione.** Con il giroscopio saturo l'impatto «per angolo» arriva in ritardo. Esempio [C]: 2400 °/s veri,
tagliati a 2000 per 5 campioni a 60 Hz, fanno perdere 33° e ritardano l'impatto di circa 14 ms. Per questo, se
`QUALITY.SAT_GYRO` cade nel downswing:
- l'impatto diventa il centro del plateau saturo, perché all'impatto il polso è all'estremo di ω (Kim & Park [P]);
- `impactBy` vale `'peak'`;
- la confidenza della faccia si dimezza.

La differenza tra i due istanti (`dtPeakCrossMs`) va sempre nella telemetria.

### 3.5 Dallo swing alla `SportAction`

**Tipi.** All'impatto l'adattatore emette `swing`; il putt emette `putt`. Gli altri tipi sono `address`,
`swing-cancel` e `swing-end` (dopo il finish, con `followDeg` e `finish`). Busta e controlli sono quelli di
`makeSportAction`.

**Segni.** `faceDeg` > 0 vuol dire **aperta**; `pathDeg` > 0 vuol dire **dall'interno all'esterno**. Entrambi sono già
riportati al destrorso da `forHand`.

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
| `clubSpeedMps` | min(S × ‖ω_imp‖ × L_eff, limite della modalità) |
| `tempoRatio` | durata del backswing / durata del downswing |
| `rampMs` | tempo dall'inversione al 50% del picco del downswing; sotto 60 ms la transizione è `abrupt` [IPOTESI] |
| `quality` | clamp01(1 − 0,5·min(1, \|ln(tempoRatio/tempoRef)\|/ln 2) − 0,5·abrupt) [IPOTESI arcade]: un numero per il gioco, non un giudizio tecnico |

### 3.6 Swing voluto o movimento accidentale

| Situazione | Cosa la distingue | Risposta |
|---|---|---|
| Camminare con il telefono in mano | niente address: mai fermo 500 ms con la base in basso | ignorato |
| Telefono sul tavolo o in tasca | fermo ma fuori dal cono (schermo verso l'alto: z·alto ≈ 1) | nessun address; consiglio dopo 10 s |
| «Waggle» prima dello swing | movimento sotto i 30° che torna indietro | Attesa in silenzio, address da rifare |
| Swing di prova lento | ‖ω‖ all'impatto sotto `minImpactDps` | non è un colpo: etichetta «Swing di prova» |
| Swing di prova veloce | non si distingue da uno vero | interruttore «Prova» sul telefono prima dell'address; altrimenti conta, come nel golf vero |
| Gesti durante il volo o nei menu | macchina a stati non armata (fase `ph` diversa da `address`) | registrati, non diventano azioni |
| Secondo swing nel follow-through | stato FollowThrough, Finish o Volo | ignorato |
| Telefono caduto | caduta libera | Annullato, pausa, «Telefono caduto? Riprendilo con calma» |
| Schermo spento, pagina nascosta | pausa di `controller-session` | swing annullato, nessun colpo |

### 3.7 Set minimo v1 e rimandati

**v1**:
- swing con driver, ferro 7 e wedge, in compatta e in immersiva;
- putt sul green.

La mira si sceglie **prima** dell'address (fase `ph: aim`), di base verso la bandiera: con le frecce sul telefono o con
il mouse dello staff. Niente mira con l'imbardata del telefono, perché senza magnetometro deriva (A6 §B4).

**Rimandati**: chip e approcci dedicati (il wedge con swing parziale li copre già), uscita dal bunker, draw e fade
voluti, controllo dello spin, punch e flop, legni e ibridi, green in pendenza, mira con il corpo, analisi dello swing,
gioco tra più telefoni in tempo reale.

### 3.8 Parametri di tuning (`natpf-sport/src/sports/golf/tuning.v1.js`, schema per `resolveTuning`)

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
| `pathWeight` | 0 | 0–0,3 | — | difficulty | decisione (percorso debole) |
| `satKappa` | 1,8 | 1,2–2,5 | picco/media | device | [DA MISURARE] su swing non saturi |
| `gyroFullScaleDps` · `sampleHz` | 2000 · 60 | 1000–4000 · 30–200 | °/s · Hz | device | `FULL_SCALE`; `caps.gyroFS` dell'`hello` |
| `stimpFt` · `windMaxKmh` | 10 · 0 | 7–13 · 0–30 | ft · km/h | sport · difficulty | A6 §A3 |

## 4. Fisica e simulazione

### 4.1 Stato, unità e forze

**Riferimento del campo** (m): x a destra della linea di tiro, y in alto, z lungo la linea di tiro.

**Stato della palla**: posizione (m), velocità (m/s), vettore di spin (rad/s) e fase: `volo`, `rimbalzo`,
`rotolamento`, `ferma`, `in buca`, `fuori`. All'interno si usano unità SI; l'interfaccia mostra metri e km/h, i
parametri usano rpm e gradi.

**Forze** (struttura standard, Penner 2001 [S via A6]):
- gravità;
- resistenza F_D = −½ρA·C_D·|v_rel|·v_rel;
- portanza di Magnus F_L = ½ρA·C_L·|v_rel|²·(ω̂ × v̂_rel);
- vento con v_rel = v − w, dove w è costante in quota;
- smorzamento dello spin ω(t) = ω₀·e^(−t/τ).

### 4.2 Coefficienti

| Grandezza | Valore | Fonte |
|---|---|---|
| g | 9,80665 m/s² | costante (`G` di `motion-frames.js`) |
| ρ e μ dell'aria | 1,204 kg/m³ e 1,81·10⁻⁵ Pa·s (20 °C, livello del mare) | costanti standard; niente quota né temperatura in v1 |
| Massa, diametro | 0,04593 kg e 0,04267 m, quindi A = 1,430·10⁻³ m² | limiti delle Equipment Rules [S via A6]; area [C] |
| Numero di Reynolds | ≈ 2840·v: 4,3·10⁴ a 15 m/s, 8,5·10⁴ a 30 m/s, 1,7·10⁵ a 60 m/s | [C] |
| C_D(Re) | lineare a tratti: 0,51 fino a 4,3·10⁴, 0,32 a 7,5·10⁴, 0,24 da 1,1·10⁵ in su | Li et al. 2017, LES a G = 0,1 [P]; 0,24 = CD1 di Smits & Smith [NV] |
| C_L(S), con S = ωr/v | 0,30·(1 − e^(−S/0,15)). Vale 0,146 a S = 0,1 e circa 0,12 per il driver (S ≈ 0,08) [C] | [IPOTESI arcade] ancorata a Li et al. (Cl 0,14–0,15 a G = 0,1 [P]). Il Cl negativo (−0,14 a Re 7,5·10⁴) non si modella, per leggibilità. Alternativa da provare nel replay lab: 0,54·S^0,4 di Smits & Smith [NV] |
| τ dello spin | 25 s | Nathan, fit di Smits & Smith [S]. Dopo 6 s resta il 79%, coerente con il ~75% all'atterraggio di Penner [S/NV] [C] |
| Ordine di grandezza | a 60 m/s, con C_D 0,24, la resistenza decelera di circa 16 m/s² | [C] |

### 4.3 Bastoni v1

| Bastone | Loft | Lancio verticale | Spin (rpm) | Smash | v_ref testa | v_max | L_eff | Attacco |
|---|---|---|---|---|---|---|---|---|
| Driver | 10,5° [IPOTESI] | 12° (PGA 10,9°, LPGA 13,2° [S]) | 2686 [S, PGA] | 1,45 [S: uomo medio 1,41, scratch 1,46] | 42,0 m/s (94 mph, uomo medio [S]) | 51,4 m/s (115 mph, PGA [S]) | 1,80 m [IPOTESI] | 0° [IPOTESI] (PGA −1,3°, LPGA +3,0° [S]) |
| Ferro 7 | 32° [IPOTESI] | 17° [IPOTESI: le tabelle TrackMan sono solo immagini, NV] | 7097 [S] | 1,36 [C, tra ferro 6 (1,39–1,41) e PW (1,25)] | 34,9 m/s (78 mph [C], interpolato dall'Optimizer: ferro 6 80 mph, PW 72 mph) | 42 m/s [IPOTESI] | 1,49 m [C] = 1,80 × 34,9/42,0 | −4° [IPOTESI] |
| Wedge (PW) | 46° [IPOTESI] | 24° [IPOTESI] | 9304 [S] | 1,25 [S] | 32,2 m/s (72 mph [S]) | 38 m/s [IPOTESI] | 1,38 m [C] | −5° [IPOTESI] |
| Putter | 3° | 2° | 0 (rotola) | 1,0 [IPOTESI] | — | 5 m/s | 1,20 m [IPOTESI] | 0° |

- **Spin.** Sono le medie del PGA Tour (TrackMan 2022 via Golf Monthly [S]), scalate per chi gioca (§4.4).
- **Controllo [C].** Con S = 1 lo swing «uomo medio» con il driver chiede 42,0/1,80 = 23,3 rad/s, cioè circa
  **1340 °/s**. È oltre i 1000 °/s garantiti dal CDD e sotto i 2000 dichiarati: in immersiva la saturazione è
  probabile su molti telefoni.

### 4.4 Dallo swing al lancio (arcade, dichiarato)

| Grandezza | Formula |
|---|---|
| Velocità della palla | v_palla = smash × (0,92 + 0,08·quality) × v_testa × lie_v |
| Direzione di partenza | ψ₀ = faceGain·dz(faceDeg)·0,85 + pathWeight·pathDeg + N(0, σ_dir) |
| Inclinazione dell'asse di spin (la curva) | φ = clamp(k_curva(bastone)·(faceGain·dz(faceDeg) − pathWeight·pathDeg), ±φ_max) |
| Spin | spin_PGA × clamp(speedPct, 0,6, 1,0) × lie_s |
| Lancio verticale e attacco | dalla tabella del §4.3 |

- **Zona morta**: dz(f) = sign(f)·max(0, |f| − faceDeadzoneDeg). σ_dir dipende dalla difficoltà ed è moltiplicato per
  (1,5 − 0,5·quality).
- **Curva leggibile**: con `pathWeight` 0 una faccia aperta parte a destra e curva a destra («faccia aperta: palla a
  destra»).
- **Lie** [IPOTESI arcade], moltiplicatori di velocità e di spin: rough 0,85 e 0,7; bunker 0,7 e 0,5.
- **Ordine di grandezza** [C]: a 150 m, 3° di direzione valgono 7,9 m di scarto laterale.

### 4.5 Terreno, rimbalzo e rotolamento

Sono coefficienti **arcade** e dichiarati: A6 non ha trovato valori ufficiali per fairway e green.

| Superficie | Rimbalzo normale e_n | Ritenzione tangenziale | Decelerazione di rotolamento | Note |
|---|---|---|---|---|
| Fairway | 0,30 | 0,75 | 1,2 m/s² | — |
| Rough | 0,15 | 0,55 | 3,5 m/s² | lie «rough» per il tiro dopo |
| Green | 0,25 | 0,80, meno la frenata del backspin | 0,55 m/s² a 10 ft di stimp, a = 1,83²/(2·3,048) [C da A6] | putt |
| Bunker | 0,05 | 0,30 | 8 m/s² | niente modello d'esplosione |
| Acqua, fuori limite | — | — | — | la palla si ferma ed entrano le regole (§5) |

Il contatto si interpola dentro il passo. Sotto 0,5 m/s di velocità normale la palla rotola; sotto 0,05 m/s è ferma.

### 4.6 Putt

**Movimento.** Modello separato, in 2D sul green, con decelerazione costante dallo stimp: da 0,46 m/s² (12 ft) a
0,69 m/s² (8 ft) [C]. In v1 i green sono **piani**.

**Velocità iniziale.** v₀ = k_putt·S_putt·ω̄·L_putter, dove ω̄ = θ_top/T_avanti è la **velocità media** della corsa in
avanti, non il picco: la media assorbe il tremolio.

**Ordini di grandezza [C].**
- Un putt da 3 m che si ferma 0,3 m oltre la buca chiede v₀ ≈ 1,9 m/s; uno da 10 m ≈ 3,4 m/s.
- Con L = 1,2 m sono circa 90–160 °/s.
- Il tremolio da fermi ha mediana 15 °/s [D, A1 §3.3]. Servono soglie dedicate: il `minPeak` di 230 °/s del tennis
  scarterebbe ogni putt.

**Buca.** Raggio di 54 mm (diametro 108 mm [NV]).
- La palla entra se passa entro il raggio a ≤ 1,2 m/s.
- Tra 1,2 e 1,6 m/s gira sul bordo ed esce [IPOTESI].

**Direzione.** È la mira scelta più faceGain_putt·dz(face). Da 3 m la buca sottende ±1,0° [C]: una precisione che il
telefono quasi certamente non dà. Per questo nel putt la faccia pesa poco (§7).

### 4.7 Passo fisso, determinismo e semplificazioni

**Integrazione.** Passo fisso di 1/240 s con accumulatore, come il nucleo comune (`natpf-sport/src/shared/`), ed
Eulero semi-implicito. Criterio: con un passo di 1/960 s il punto d'arrivo cambia meno di 0,5 m.

**Caso.** `rng` iniettato (mulberry32, come `platform-sim.mjs`), con seme = f(seme della partita, numero del tiro). È
l'unica fonte di caso: σ_dir e, in v2, le raffiche di vento.

**Riproducibilità.**
- La fisica legge **solo** i `params` della `SportAction`, arrotondati a 0,1° e 0,01 m/s: la riga di telemetria basta
  a ricostruire il tiro.
- Nello stesso motore JS lo stesso ingresso dà la stessa traiettoria al bit. Tra motori diversi la tolleranza è 1 cm,
  perché `Math.exp` e simili sono approssimati dall'implementazione [NV].
- Online l'host è autorevole.

**Semplificazioni dichiarate.**
- Niente urto bastone-palla (smash fisso), niente effetto ingranaggio né colpi fuori centro: non sono misurabili.
- C_L senza Magnus negativo; τ costante.
- Aria standard e vento uniforme.
- Green piani e cattura arcade.
- La palla non si perde mai: esistono solo fuori limite e acqua.
- Rimbalzi e rotolamenti tarati sulla leggibilità, non sul realismo.

**Da fare, non bloccante.** Trovare una fonte testuale del carry per livello e bastone (A6 non l'ha trovata: le
tabelle sono immagini) e tararci sopra il replay lab.

## 5. Regole e modalità

| Situazione | Regola (Rules of Golf 2023; prossima edizione il 1/1/2028 [U]) | Nel gioco v1 | Semplificazione dichiarata |
|---|---|---|---|
| Conteggio | colpi più penalità, vince il totale più basso; in ogni buca si imbuca (R. 3.1, 3.3c) [U] | stroke play | massimo colpi per buca (§7): arcade, non nelle Regole |
| Swing di prova o interrotto | lo swing di prova non è un colpo (definizione di «stroke» [NV]) | swing lento, «Prova» acceso o annullato: niente colpo | la soglia di velocità è nostra |
| Fuori limite | colpo e distanza: +1 e si rigioca dal punto precedente (R. 18.1–18.2) [U] | automatico, con il messaggio | palla persa (3 minuti) non prevista |
| Area di penalità | si gioca dove si trova, oppure +1 con le opzioni gialla o rossa (R. 17.1) [U] | opzionale (acqua nelle par 3): +1 e drop automatico, laterale (rossa) o sulla linea all'indietro (gialla) | nessuna scelta del drop; non si gioca dall'acqua |
| Palla ingiocabile | R. 19 [U] | non in v1 | — |
| Putt concesso | concessione del match play [NV] | «gimme» secondo la difficoltà | non è stroke play puro: lo dice la schermata Regole |
| Par | WHS, Appendix F: par 3 fino a 260 yd per gli uomini [U/S] | par 3 da 80–150 m | buche corte per il ritmo arcade |

| Modalità | Contenuto | Durata | Fiera / online | Sblocco |
|---|---|---|---|---|
| Driving range | tiri liberi, distanze, dispersione | libera | entrambi | subito |
| Bersaglio | 5 palle verso green a 60, 100 e 140 m, punti per anello | ~2 min | entrambi; **base della fiera** | subito |
| Buca breve | una par 3, putt compreso | 2–3 min | entrambi | dopo il range |
| Percorso di 3 buche | tre par 3 | 8–10 min | online | dopo la buca breve |
| Sfida di precisione | «più vicino alla bandiera», 3 tiri | 1–2 min | entrambi; in fiera il miglior tiro del giorno, senza nomi | dopo il bersaglio |
| Punteggio | stroke play sul percorso, totale rispetto al par | — | online | dopo le 3 buche |

Niente par 4, par 5 o campo grande prima di aver validato lo swing (§9).

## 6. Camera, presentazione, feedback audiovisivo e aptico

| Momento | Camera |
|---|---|
| Address e swing | dietro il golfista lungo la linea di tiro, all'altezza dei fianchi, bersaglio in alto al centro (specchiata per il mancino). L'avatar segue θ e il rollio dal flusso dei campioni; il ritardo non conta |
| Volo | inseguimento morbido da dietro e dall'alto. Niente rollio della camera, rotazione ≤ 90 °/s [IPOTESI] contro il mal di movimento |
| Atterraggio e putt | il punto d'arrivo nell'ultimo secondo; nel putt camera bassa dietro la palla con la linea di mira |
| Dopo il tiro (range) | mini-mappa dall'alto con i tiri precedenti |

**HUD.** Bastone, distanza dalla bandiera in metri, vento (freccia e km/h) e l'**anello di stato** attorno alla palla:

| Colore dell'anello | Significato |
|---|---|
| grigio | non pronto |
| verde | «Pronto»: address riconosciuto |
| giallo | backswing, con l'arco dell'ampiezza e la tacca del limite compatto |
| lampo bianco | colpo eseguito |

**Il telefono è coperto dalle mani**, quindi i canali principali sono TV e suono.

| Codice (`fb`) | Frase (≤ 80 caratteri) | Quando |
|---|---|---|
| `golf.ready` | Pronto: fai lo swing quando vuoi | address riconosciuto |
| `golf.cancel` | Swing interrotto prima dell'impatto: riprova, il colpo non conta | Annullato |
| `golf.practice` | Swing di prova: per tirare, scendi più deciso | sotto `minImpactDps` |
| `golf.short` | Tiro corto: accelera di più nella discesa | speedPct < 0,6 |
| `golf.face-open` | Faccia aperta: palla a destra. Chiudi un po' i polsi | faccia oltre la zona morta di almeno 2° |
| `golf.face-closed` | Faccia chiusa: palla a sinistra | idem, con il segno opposto |
| `golf.abrupt` | Transizione troppo brusca: scendi con più calma | `transition` = abrupt |
| `golf.too-big` | Swing troppo ampio: in modalità compatta bastano le spalle | oltre `compactMaxDeg` |
| `golf.follow` | Accompagna fino in fondo e resta in posa | follow-through corto |
| `golf.screen-off` | Schermo spento: sposta le dita dal tasto laterale | pagina nascosta |
| `golf.ob` | Fuori limite: +1 colpo, si rigioca dallo stesso punto | R. 18 |
| `golf.good` | Ottimo ritmo! | quality ≥ 0,8 e faccia nella zona morta |

**Una frase per tiro**, in quest'ordine di priorità:
1. sicurezza;
2. annullamento;
3. errore principale: faccia, poi velocità, transizione, ritmo, follow-through;
4. frase positiva.

A fine partita al massimo tre numeri, solo positivi (A5 §5.7). I numeri tecnici (`faceDeg`, `tempoRatio`, °/s) stanno
nel pannello avanzato e nel motion debugger.

**Audio.** Tic all'address, fruscio dello swing con il tono legato alla velocità, impatto diverso per bastone,
atterraggio, caduta in buca. La voce è **solo in inglese**: «Nice shot!», «In the hole!», «Out of bounds!».

**Aptico** (limiti di `HAPTIC`: al massimo 5 impulsi da 400 ms).

| Evento | Vibrazione |
|---|---|
| address riconosciuto | `[30]` |
| impatto | `[40]` |
| annullamento | `[20, 60, 20]` |

La vibrazione non è **mai l'unico segnale**: Safari su iPhone non vibra [S, A6 §B3] e il telefono è nel pugno.

## 7. Progressione e difficoltà

| Aiuto | Facile (fiera) | Normale | Esperto |
|---|---|---|---|
| Linea di mira e punto d'arrivo previsto per uno swing «perfetto», calcolato con la stessa fisica | sì | solo la linea | no |
| Zona morta e guadagno della faccia | ±6° e 0,5 | ±3° e 0,8 | ±1° e 1,0 (valori [DA MISURARE] nel §10.3) |
| Guadagno della faccia nel putt | 0,2 | 0,4 | 0,7 |
| Curva massima | 10 m | 25 m | senza limite |
| Vento | spento | ≤ 10 km/h | ≤ 25 km/h |
| Bastone | lo sceglie il gioco | suggerito | libero |
| Putt concesso | entro 1,0 m | entro 0,5 m | no |
| Colpi massimi per buca | par + 3 | par + 4 | nessuno |

**Aiuti visibili.** Ogni aiuto attivo compare con icona e nome nella schermata della buca: la difficoltà si legge, non
si indovina.

**Progressione.** Segue il §5: range → bersaglio → buca breve → 3 buche → sfida → punteggio. Ogni passo si sblocca con
un obiettivo semplice, per esempio 3 palle entro 20 m dal bersaglio.

## 8. Tutorial e allenamento

| # | Scheda | Durata | Verifica |
|---|---|---|---|
| 1 | Presa e laccio: foto vera e figura, una sola presa insegnata | 10 s | allo stand lo staff conferma il laccio con un clic |
| 2 | Posizione e spazio: figura dall'alto con il cerchio libero e il bersaglio a sinistra | 8 s | — |
| 3 | Address: «Telefono verso la palla, fermo» | ~5 s | il rilevatore vero accende l'anello verde |
| 4 | Swing di prova lento, senza palla e senza punteggio | ~10 s | controllo di sicurezza e sensibilità (§3.1) |
| 5 | Primo tiro vero, senza punteggio | ~15 s | la palla vola e arriva la frase |

**Regole del tutorial.**
- Dura al massimo 60 s e lo staff può saltarlo con il mouse.
- Nessuna scheda blocca se il gesto non riesce (decisione B28).
- Passa per gli **stessi algoritmi** del gioco (A5 §5.3).

**Allenamento.** Range senza punteggio, numeri visibili a richiesta, e la modalità **colpo richiesto** («fai uno swing
con la faccia aperta»), che registra le etichette usate nel §10.

## 9. Vertical slice

**Prerequisiti.** Dataset etichettato (MS-P3-11) e decisione tra 60 e 200 Hz (MS-P3-12, prerequisito del golf in
`MULTISPORT_ROADMAP.md`).

**Dentro la slice.**
- Driving range con ferro 7 e driver, un green bersaglio a 100 m.
- Telefono Android con Chrome a 60 Hz; l'app dello stand se è pronta.
- Modalità compatta; destrorso e mancino.
- Macchina a stati completa, con annullamenti e impatto virtuale; `SportAction` `swing`.
- Volo, rimbalzo e rotolamento su fairway e rough.
- Frasi del §6, telemetria, replay.
- Comandi dello staff con il mouse: prossimo giocatore, ricalibra, bastone.

**Fuori dalla slice.** Putt, buche, regole di penalità, vento, immersiva, iPhone (finché gli assi non sono verificati),
multigiocatore, avatar curato.

**Criteri d'accettazione.** Valgono i 12 criteri comuni di `MULTISPORT_ROADMAP.md` §4, più questi del golf:
1. ogni caso del §10.1 dà l'esito atteso, con i dati sintetici e con almeno una registrazione vera etichettata;
2. nessun tiro parte senza un address riconosciuto, e un annullamento non conta colpi;
3. gli stessi campioni danno la stessa `SportAction`, e la stessa azione con lo stesso seme dà la stessa traiettoria;
4. tutorial e primo tiro restano entro 60 s, e la calibrazione entro 10 s, nella prova cronometrata;
5. nessun campo vietato da `TELEMETRY_FORBIDDEN` finisce nel registro;
6. prova con il telefono vero a 60 e a 200 Hz (MS-GO-07).

**Obiettivi numerici solo dopo la baseline.** Si fissano dopo aver misurato, con 3 persone × 30 swing richiesti:
- richiamo degli swing veri;
- falsi tiri all'ora con il telefono in mano;
- dispersione della faccia negli swing «dritti»;
- quota di swing saturi.

Si cambia una sola variabile per giornata (A5 §9).

## 10. Test

### 10.1 Casi

I dati vengono dal generatore sintetico `golf-swing-sim.mjs`, basato su `simulate` di `platform-sim.mjs`, e dai replay
veri.

| Caso | Come si genera | Atteso |
|---|---|---|
| Swing troppo corto | backswing di 20° | Attesa (waggle), nessun colpo, nessuna frase |
| Swing troppo lungo (compatta) | backswing di 220° | colpo con velocità limitata e `golf.too-big` |
| Velocità bassa | downswing con picco di 150 °/s | swing di prova, nessun colpo |
| Velocità alta | picco di 2400 °/s con fondo scala a 2000 | `saturated`, `impactBy: 'peak'`, velocità ≥ quella del fondo scala, `faceConf` dimezzata |
| Transizione brusca | rampa di 30 ms dall'inversione | `transition: 'abrupt'`, quality bassa, `golf.abrupt` |
| Orientamento della faccia | rollio noto di ±5°, ±10° e ±20° attorno a y all'impatto | `faceDeg` con il segno giusto; errore ≤ 2° a 60 Hz con ω_rollio ≤ 600 °/s [IPOTESI] |
| Destra e sinistra | lo stesso swing riflesso con `mirrorAxial` | stessi `params` dopo `forHand`; frasi specchiate |
| Movimento accidentale | 10 minuti di camminata, telefono sul tavolo, scosse, waggle | zero azioni `swing` |
| Interruzione prima dell'impatto | il downswing si ferma a θ = 40° | Annullato, `golf.cancel`, colpi invariati |
| Follow-through incompleto | stop subito dopo l'impatto | tiro identico a quello con il follow-through completo, più `golf.follow` |
| Ripetibilità dello stesso gesto | lo stesso swing 100 volte con rumore di 15 °/s e semi diversi | deviazione standard di `speedPct` e `faceDeg` registrata: è il riferimento per le tolleranze |
| Determinismo | gli stessi campioni due volte | `SportAction` identiche al bit |
| Buco e pagina nascosta | buco di 200 ms nel downswing; `visibilitychange` | Annullato |
| Caduta | ‖accelG‖ ≈ 0 per 150 ms | Annullato e pausa |
| Putt | putt sintetici da 3 m e da 10 m con tremolio di 15 °/s | distanza entro ±10% del modello [IPOTESI]; nessun falso putt da fermi |

### 10.2 Replay con etichette

**Etichette.** Le sessioni registrate in modalità **colpo richiesto** (§8) hanno, per ogni tiro:

| Etichetta | Valori |
|---|---|
| `intentFace` | dritta, aperta, chiusa |
| `intentLen` | corto, compatto, pieno |
| `practice` | sì / no |
| `cancel` | sì / no |

**Confronto.** `matchEvents` abbina gli eventi con una tolleranza di 30 ms sull'impatto; `compareConfigs` confronta due
configurazioni sulla stessa registrazione.

**Dati veri nelle prove.** Le registrazioni vere entrano nelle prove accanto ai sintetici: nel tennis il telefono finto
aveva gli assi sbagliati (A5 §1).

### 10.3 Misura della faccia prima di progettare la precisione (lezione A5 §9)

| Parte | Cosa si fa |
|---|---|
| Statica | telefono all'address, ruotato su un tappetino goniometrico a 0°, ±10° e ±20° |
| Dinamica | 3 persone × 30 swing richiesti, 10 per ogni faccia |
| Metriche | deviazione standard di `faceDeg` negli swing «dritti»; separazione tra le tre classi |

**Decisione.**
- **Piano A**: se la dispersione è stretta (soglia da fissare dopo la statica), la faccia comanda la direzione con i
  valori del §7.
- **Piano B**: altrimenti la direzione viene dalla mira, e la faccia dà solo una curva ridotta.

### 10.4 Dispositivo

| Prova | Metodo |
|---|---|
| Saturazione | sintetici tagliati a 1000 e a 2000 °/s; registrazioni vere con `QUALITY.SAT_GYRO` per modalità |
| 60 contro 200 Hz | lo stesso swing sintetico ai due ritmi (errore sull'istante d'impatto e sulla faccia); campioni dell'app a 200 Hz decimati a 60 (MS-P3-12) |
| Ordine degli assi | `scoreGyroOrder` sugli address e sugli swing: Android verificato `xyz`, iPhone da misurare (MS-P3-09) |
| Frequenza reale e buchi | `phone-stats` durante 10 minuti di gioco |

## 11. Telemetria specifica

**Regole.** Le righe passano da `sanitizeTelemetry` con un elenco chiuso di campi. **Mai** campioni grezzi né dati
personali (`TELEMETRY_FORBIDDEN`). Il manifest elenca `swing` e `shot`; le altre righe sono una proposta di estensione.

| Riga | Campi consentiti |
|---|---|
| `golf.swing` | `mode`, `club`, `hand`, `src` (motion, touch, assist), `hz`, `fs`, `path` (sequenza degli stati, es. `A-T-B-X-D-I-F`), `addressMs`, `backswingDeg`, `backswingMs`, `topPauseMs`, `downswingMs`, `tempoRatio`, `rampMs`, `peakDps`, `impactDps`, `satN`, `impactBy`, `dtPeakCrossMs`, `faceDeg`, `faceConf`, `pathDeg`, `speedPct`, `clubSpeedMps`, `practice`, `gapN`, `gapMaxMs` |
| `golf.shot` | `carryM`, `totalM`, `offlineM`, `lie`, `result` (fairway, rough, green, bunker, water, ob, hole), `strokes`, `penalty`, `aids` |
| `golf.cancel` | `reason` (stop, timeout, gap, hidden, fall, top-pause), `state`, `elapsedMs` |
| `golf.end` | `followDeg`, `finish` (held, short, timeout) |
| `golf.calib` | `kind` (address, test, warmup), `ms`, `sensitivity`, `refDps`, `noiseDps`, `biasDps` |
| `golf.label` (solo nella modalità colpo richiesto) | `intentFace`, `intentLen`, `intentPractice` |

## 12. Rischi specifici

| Rischio | Probabilità | Impatto | Mitigazione | Segnale nella telemetria |
|---|---|---|---|---|
| Telefono che vola contro persone o TV | media | alto | laccio (obbligatorio allo stand), compatta di base, fiera solo compatta, convenzione del §2.2, zona segnata | cadute, `too-big` |
| Saturazione del giroscopio | alta in immersiva, media in compatta | medio | compatta; riserva θ/T × κ; impatto sul picco. La fase B alza la frequenza, **non** il fondo scala | `satN` |
| Deriva | bassa per tiro | media nel putt | address a ogni tiro; deriva accettata solo fino a 1,5 °/s; nessuna mira con l'imbardata | `biasDps` |
| Spazio insufficiente a casa | media | alto | conferma esplicita, compatta, nessun premio oltre il limite. Lo spazio non si può verificare, e lo diciamo | swing oltre `compactMaxDeg` |
| Swing non ripetibile, quindi frustrazione | alta | medio | zona morta, guadagno della faccia, aiuti visibili, tolleranze dalla ripetibilità misurata | dispersione per giocatore |
| Faccia illeggibile, come la cima nel tennis | media-alta | alto | misura del §10.3 con piano B | distribuzione di `faceDeg` |
| Palmo sullo schermo e tasto laterale | alta | medio | velo anti-tocco; app dello stand con buffer e riaccensione; annullamento | `gapN`, `hidden` |
| iPhone non verificato | — | alto online | `scoreGyroOrder`; iPhone fuori dalla slice | punteggio dell'ordine degli assi |
| Putt sotto il rumore | alta | medio | velocità media della corsa, soglie dedicate, guadagno basso della faccia | putt annullati |

## 13. Lezioni del tennis applicate

| Lezione (fonte) | Nel golf |
|---|---|
| La rete non è il problema; il problema è capire quale movimento è il colpo [M, A5 §1] | macchina a stati esplicita, armata dall'address; impatto dall'angolo, non dal picco |
| La preparazione è stata letta come colpo, 5 volte [M, A5 §1] | il backswing è una fase riconosciuta: il tiro parte solo dopo l'inversione |
| Cima del telefono a ±58° nell'uso vero [M] | faccia relativa all'address, misurata prima di progettare (§10.3), con piano B |
| Assi letti nell'ordine sbagliato su Chrome Android [M] | ordine `xyz` di `motion-frames.js`, verifica con `scoreGyroOrder`, campioni veri nelle prove |
| Nove meccanismi di segno sparsi (A1 §3.6) | mano in un solo punto (`forHand`); un solo segno della faccia, verificato con un gesto noto |
| Gesto di calibrazione 7 volte più lento del gioco [M] | sensibilità dai primi 3 colpi veri, poi congelata |
| La calibrazione esplicita non regge la coda [M] | lo swing di prova è il rito del golf, dentro il tutorial |
| Guasti di sistema: schermo spento, tocchi, Wi-Fi [M] | app dello stand, velo, annullamento sui buchi, pausa di `controller-session` |
| Accelerometro saturo nel 97% delle partite [M] | nessun uso dell'accelerazione durante lo swing |
| Una sola presa insegnata; foto vere, niente clip generate | una presa (la mazza), con foto e figura |
| A fine partita al massimo tre numeri; parole semplici | frasi ≤ 80 caratteri, numeri tecnici solo in modalità avanzata |
| Nei registri manca l'intenzione [A5 §1] | modalità colpo richiesto con etichette fin dalla slice |
| Ogni visitatore è nuovo e riparte destrorso (B28, B46) | stesso comportamento |

## 14. Domande aperte (solo bloccanti)

| # | Domanda | Cosa blocca |
|---|---|---|
| 1 | **Precisione della faccia** a 60 Hz sul web, con il protocollo del §10.3 | la scelta tra piano A e piano B e i valori della faccia del §7 |
| 2 | **Saturazione reale** in compatta e in immersiva, sui telefoni dello stand e su 3 telefoni comuni (MS-P3-11) | l'offerta dell'immersiva e il peso della riserva sulla velocità |
| 3 | **Presa con lo schermo verso il bersaglio**: quanti buchi da tocco e quanti schermi spenti con le due mani (10 minuti per telefono) | la conferma della presa, oppure una variante con lo schermo verso chi gioca |
| 4 | **Laccio allo stand** (`AGENT_HANDOFF.md` §6.2): custodie con attacco compatibili con i telefoni dello stand | il golf in fiera |
| 5 | **Richiesta di contratto** del §15: le grandezze dell'impatto nel candidato `swing-sequence` | MS-GO-01 e MS-GO-02 |

## 15. Moduli, file previsti e confine con la piattaforma

| Percorso (PROPOSTA) | Responsabilità | Task |
|---|---|---|
| `site/js/platform/motion-primitives.js` (di chi tiene la piattaforma) | `orientation-hold`, `wrist-roll`, `pendulum`, `swing-sequence`: girano sul telefono | MS-P2-03…06 |
| `natpf-sport/src/sports/golf/tuning.v1.js` | schema del §3.8; i valori risolti arrivano al telefono nel `welcome` | MS-GO-01 |
| `.../golf/adapter.js` | dai candidati a `SportAction` (`address`, `swing`, `putt`, `swing-cancel`, `swing-end`); stime del §3.4; riserva per la saturazione | MS-GO-01, 02 |
| `.../golf/physics.js` (più `clubs.js` e `ground.js`) | volo a passo fisso con rng iniettato, bastoni con le fonti, superfici, rimbalzo, rotolamento, putt e buca | MS-GO-03 |
| `.../golf/rules.js`, `modes.js`, `courses/*.json` | conteggio, fuori limite, aree di penalità, massimo colpi; le sei modalità; range e par 3 come dati | MS-GO-04 |
| `.../golf/scene.js`, `hud.js`, `feedback.js`, `tutorial.js` | camera, anello di stato, frasi, suoni, tutorial, conferma dell'immersiva | MS-GO-05, 06 |
| `.../golf/test/` e `golf-swing-sim.mjs` | casi del §10, generatore con saturazione e con 60/200 Hz | MS-GO-01…07 |

**Richiesta di contratto** (da scrivere in `AGENT_HANDOFF.md` §9 quando l'agente del golf parte).
- **Cosa.** Il candidato `swing-sequence` con fase `peak`, cioè l'impatto, porta in `data`: `topDeg`, `backswingMs`,
  `topPauseMs`, `downswingMs`, `rampMs`, `peakDps`, `impactDps`, `impactBy`, `dtPeakCrossMs`, `satN`, `rollDeg` (da
  `wrist-roll`, relativo all'address), `pathDeg` e `gapMaxMs`.
- **Perché.** Via internet i campioni arrivano a 30 Hz decimati e con perdite: computer non può ricalcolare queste
  grandezze.
- **Prova.** Il replay di un sintetico a 60 Hz confrontato con lo stesso decimato a 30 Hz.
- **Versione.** I nuovi tipi di `SportAction` non cambiano la busta, quindi non serve alzare la versione.

**Confine.**
- **Piattaforma**: acquisizione, normalizzazione di assi e segni, contratti, primitive (anche quelle del golf, perché
  girano sul telefono), sessione del controller, tuning a strati, replay, telemetria generica.
- **Golf**: semantica e soglie dello swing (attraverso il tuning), stime, fisica, regole, modalità, presentazione.
- Il golf non importa moduli del tennis e non li cambia.
