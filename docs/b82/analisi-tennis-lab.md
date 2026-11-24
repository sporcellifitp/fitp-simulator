# Tennis Lab (tennis-lab-psi.vercel.app): cosa c'è e cosa può servire a NATPF Simulator

Analisi di sola lettura del 24/11/2026. Nessun file del repository è stato toccato.

## Sintesi in 5 righe

1. **Tennis Lab non è un gioco.** È un sito per imparare la tecnica: 15 colpi in 3D, fase per fase, su un corpo anatomico. Dentro c'è anche un'analisi dei video a pagamento (39 $). Non ha avversario, CPU, punteggio o comandi di gioco.
2. **Il codice non è pubblico e non si può copiare.** Non c'è un repository, le mappe sorgente non ci sono e i termini d'uso dicono «non copiate dati, modelli o codice per un altro prodotto». Da Tennis Lab prendiamo **solo idee e numeri di fisica che si trovano anche nei libri**, mai codice.
3. **La loro palla è più «da manuale» della nostra.** Hanno gravità vera, resistenza dell'aria vera e un effetto Magnus vero (la spinta dello spin). Ma le traiettorie degli scambi normali sono **quasi uguali alle nostre** (10–20 cm di differenza). La differenza grande è **dopo il rimbalzo**: da loro la palla perde circa un terzo della velocità, da noi solo il 14%.
4. **I movimenti dei giocatori vengono da registrazioni di professionisti** (motion capture). I passi tra un colpo e l'altro, invece, sono calcolati: lo split-step è un vero saltello di 0,16 s. Da noi lo split-step c'è come pausa nel movimento, ma **non si vede**: il personaggio non salta.
5. **Proposta, in ordine:** (1) far vedere lo spin sulla palla, (2) far vedere lo split-step, (3) come prova separata e spegnibile, un rimbalzo più realistico che rallenta la palla. Il terzo punto è anche quello che un giorno potrebbe dare un senso fisico alle superfici del B81, se l'utente lo vorrà. Un Magnus «vero» non conviene adesso.

---

## 1. Cos'è il sito

| Cosa | Risultato |
|---|---|
| Che cos'è | «Stroke mechanics reference»: un laboratorio per imparare i colpi, più l'analisi a pagamento dei video girati col telefono |
| Autore | Una persona in India (lo dicono i termini d'uso). Sito ospitato su Vercel |
| Repository pubblico | **Nessuno.** Il sito non ha link a GitHub. Le ricerche su GitHub («tennis-lab», «3DTennisDS», il titolo del sito) non danno risultati che corrispondano |
| Mappe sorgente (`.map`) | **Nessuna** (404 su tutti i file JS) |
| Licenza del codice | **Nessuna licenza aperta.** I termini (`/terms/`, aggiornati il 19/11/2026) dicono: «Do not copy the site's data, models or code out of it for another product» |
| Librerie | three.js con react-three-fiber (MIT), React, zustand, MediaPipe Pose (per l'analisi video), decoder Draco. **Nessun motore fisico** (niente cannon, rapier o ammo): la fisica della palla è scritta a mano, in circa 40 righe |
| Dati dei movimenti | **3DTennisDS** (Università di Lublino, Vicon, 100 fotogrammi al secondo, 10 giocatori professionisti). La pagina del dataset chiede di citarlo, ma **non dà una licenza formale** |
| | **Servizio piatto**: dataset dell'Università di Bath (Durlind, Martinez-Hernandez, Assaf, Qualisys a 180 Hz). **Licenza CC BY 4.0, verificata** sulla pagina del dataset (researchdata.bath.ac.uk/1454, DOI 10.15125/BATH-01454) |
| Corpo 3D | `models/ecorche.glb` (corpo anatomico). Licenza sconosciuta: da non usare |

Ho scaricato la pagina e i file JS e CSS in `scaricati/` (il file principale è `scaricati/assets/app-DYXkfzVA.js`, 2,5 MB, minimizzato su una sola riga). Le posizioni nel codice sono **byte** dall'inizio del file, perché il file non ha righe.
Le schermate sono state fatte con Chromium headless:

- `tennislab-1-dritto.png`: dritto in top spin. La linea bianca è la strada della racchetta, quella gialla la palla.
- `tennislab-2-servizio-kick.png`: servizio in kick, con la parabola del lancio e il volo.
- `tennislab-3-split-step.png`: la scheda dello split-step (saltello di 3 cm, 0,16 s in aria).

## 2. Come funziona la loro palla

Funzione `UC` (volo e rimbalzo) e `WC` (ricerca dell'angolo di lancio), byte 1.270.889–1.272.600 circa del bundle.

**Costanti trovate:**

| Nome nel bundle | Valore | Significato |
|---|---|---|
| `NC` | 0,0335 m | raggio della palla |
| `PC`, `FC`, `IC` | 0,914 / 1,07 / 6,4 m | rete: 0,914 al centro, che sale in linea retta fino a 1,07 m a 6,4 m dal centro (ai pali) |
| `RC` | 1/240 s | passo fisso, al massimo 1440 passi (6 s di volo) |
| `BC` | 0,0203 | resistenza dell'aria (m⁻¹): accelerazione = −0,0203 · \|v\| · v |
| `VC` | 0,037 | spinta dello spin: ρ·A/(2m) per una palla di 57,7 g |
| gravità | 9,81 m/s² | |
| rimbalzo | 0,74 / 0,68 | velocità verticale × −0,74; velocità orizzontale × 0,68 |
| conversioni | mph × 0,44704, giri/min × 2π/60 | i colpi sono descritti come «72 mph, 2300 giri al minuto» |

**Le formule** (sono quelle classiche dei libri di fisica del tennis, non un'invenzione del sito):

- Resistenza dell'aria: `a = −k·|v|·v` con `k = 0,0203`. Corrisponde a un coefficiente di resistenza di circa 0,55.
- Effetto Magnus: spinta di modulo `0,037 · v² / (2 + v/(r·ω))`, perpendicolare alla velocità, attorno a un asse orizzontale. Con lo spin in avanti (top) spinge in basso, con lo spin all'indietro (tagliato) spinge in alto. Il coefficiente `1/(2 + v/(rω))` è la formula sperimentale nota per le palle da tennis. **Lo spin laterale non c'è** (il sito lo dice).
- Lo spin **non cala** durante il volo e **non cambia il rimbalzo**: top e tagliato rimbalzano con gli stessi 0,74 e 0,68.
- Rete: quando la palla passa sopra la rete, si calcola di quanto la supera rispetto all'altezza a quella x (più alta verso i pali). Se la palla è sotto, si ferma e cade.
- Mira: dato il colpo (velocità, spin, bersaglio), `WC` prova gli angoli da −44° a 78°, poi affina con 14 bisezioni e prende il primo angolo con cui la palla passa la rete di almeno 2 cm e cade sul bersaglio. Per il pallonetto e la palla corta è dato l'angolo e si cerca la velocità (24 bisezioni). È lo stesso principio del nostro gioco: **prima si decide dove cade la palla, poi si calcola il volo.**
- Lancio del servizio (`KC`): una parabola semplice disegnata (g/2 = 4,905), non simulata.

**Colpi di esempio** (presi dal bundle): dritto 72 mph e 2300 giri/min, rovescio a due mani 64 mph e 1800, tagliato 46 mph e −1700, volée 40 mph e −600, servizio piatto 96 mph e 700, servizio slice 82 mph e 1500, kick 76 mph e 3400, pallonetto in top 40 mph a 40° e 1900, palla corta 20 mph a 22° e −2000.

## 3. Come muovono i giocatori

- **I colpi sono registrazioni.** Sei colpi (dritto, rovescio a due mani, volée, approccio, pallonetto) sono motion capture di professionisti a 100 fotogrammi al secondo. Il servizio viene dal dataset di Bath. Gli altri colpi sono «modellati»: la registrazione con delle modifiche, come «colpita 21 cm più a sinistra».
- **Tra un colpo e l'altro il movimento è calcolato** (il sito lo dichiara «Simulated»). Il bacino segue la curva più morbida possibile: tra un punto chiave e l'altro c'è un polinomio di quinto grado che rispetta posizione, velocità e accelerazione (funzioni `bT`, `ST` e `CT`, byte ~1.364.500). I piedi vanno dove il suolo deve spingere. Le costanti sono in `iT` (byte ~1.363.124):
  - split-step: stacco 0,01 s, **in aria 0,16 s** (solo gravità), primo passo **0,114 s** dopo l'atterraggio;
  - accelerazione del primo passo **6 m/s²**, accelerazione del recupero 3,6 m/s², velocità del recupero **1,6 m/s**;
  - postura: bacino a 0,875 della gamba in piedi e 0,8 abbassato, piedi larghi 0,46–0,6 m.
- Ci sono dei controlli: la velocità del ginocchio e i tempi della catena cinetica (bacino → spalle → mano → racchetta) sono confrontati con gli intervalli misurati sui professionisti.
- **Telecamera:** viste preimpostate (campo, lato, dietro, davanti, alto, impatto), rallentatore fino a 0,1×, scorrimento fotogramma per fotogramma, linea della racchetta bianca e linea della palla colorata.
- **CPU:** non c'è. Non c'è nulla da confrontare con la nostra Leggenda.

## 4. Il nostro gioco oggi (stessi temi)

| Tema | Noi (file:riga) |
|---|---|
| Costanti | `natpf-tennis/src/game_engine.js:93`: passo 1/120 s, **gravità 9,15**, **aria 0,012**, rimbalzo verticale **0,77**, orizzontale **0,86** |
| Volo | `game_engine.js:3328–3335`: aria con un fattore (1 − 0,012·\|v\|·dt), **top spin come gravità in più** (spin × 0,14 m/s²: top 15–23 → +2,1…3,2 m/s²), spin laterale come spinta di lato costante (× 0,12) |
| Lancio | `game_engine.js:3001`: parabola calcolata a mano verso il bersaglio, con un tempo di volo dato. Poi `fixAir` / `fixAirServe` (`natpf_skill.js:1022–1076`) simulano il volo con l'aria e correggono la velocità perché la palla cada dove ha deciso l'esito |
| Altezza sulla rete | `natpf_skill.js:986` `ARC` (top 1,30–2,05 m, piatto 1,27–1,42, tagliato 1,27–1,55, parabola 2,5–3,1) e `netCrossY` / `flightForClear` / `minClearFlight`: **formule che valgono solo con un'accelerazione costante** |
| Rimbalzo | `game_engine.js:3354–3358` e `natpf_skill.js:1099–1100` `bounceSpin`: **il top salta più alto e scorre di più, il tagliato resta basso** (verticale × 0,88…1,12, tagliato forte × 0,8; orizzontale × 0,95…1,06) |
| Rete | `game_engine.js:3345`: rete alta 0,914 + 0,04 m su tutta la larghezza. Le costanti `NET_HEIGHT_POST` e `NET_POST_X` ci sono, ma il controllo non le usa |
| Previsione della palla | `natpf_impact.js:29` `PHYS` e `:78` `predictBall`: **una copia della fisica del motore**, usata dal piano di chi gioca e dalla CPU. Ogni cambio di fisica va fatto **in tre posti insieme** (motore, `PHYS`, aiuti di `natpf_skill`) |
| Esito del colpo | `natpf_stroke_outcome.js`: il punto di rimbalzo lo decidono il gesto e l'assistenza. La fisica disegna solo il volo |
| Movimento (B32) | `natpf_movement.js` e `docs/b32/movimento.md`: split-step **0,05 s** (+0,04 s con la palla veloce), accelerazione **22–24 m/s²**, frenata 30–32, velocità massima **8,8–10,2 m/s**, arrivo «giusto in tempo», colpo in corsa. **Lo split-step è solo una pausa: nessuna animazione lo mostra** (`natpfRunHold` si usa solo in `natpf_movement.js`) |
| Rotazione della palla | `game_engine.js:3337`: la palla ruota come se rotolasse nella direzione del volo, **non secondo lo spin** |
| Scia | la scia ha già colori diversi per il tipo di colpo (`setStyle` TOPSPIN/SLICE/LOB/SMASH); la scia luminosa del B22 (`natpf_ball_glow.js`) è gialla per tutti |

## 5. Confronto con i numeri

Ho rifatto le due fisiche in un piccolo script nostro, `script/confronto.mjs`, scritto da zero a partire dalle formule (il codice del sito non è stato eseguito). Colpo da fondo campo, a 1 m d'altezza, che rimbalza a 9,4 m oltre la rete:

| Colpo | Modello | Volo (s) | Sopra la rete (m) | Picco (m) | Angolo d'arrivo | Velocità d'arrivo (m/s) | Altezza dopo il rimbalzo (m) | **Velocità dopo il rimbalzo (m/s)** |
|---|---|---|---|---|---|---|---|---|
| Dritto in top | noi (spin 18) | 0,87 | 1,55 | 1,65 | 15° | 22,2 | 0,94 | **18,8** |
| | Tennis Lab (72 mph, 2300) | 0,83 | 1,70 | 1,77 | 17° | 21,4 | 0,92 | **13,9** |
| Top lento e carico | noi (spin 23) | 0,98 | 1,96 | 2,04 | 20° | 20,0 | 1,28 | **17,1** |
| | Tennis Lab (55 mph, 2800) | 1,11 | 2,50 | 2,55 | 26° | 16,7 | 1,29 | **10,2** |
| Tagliato | noi (spin −7) | 0,92 | 1,34 | 1,44 | 12° | 20,7 | 0,51 | **16,5** |
| | Tennis Lab (stessa velocità, −1700) | 1,01 | 1,34 | 1,42 | 14° | 17,6 | 0,55 | **11,6** |

Cosa dicono i numeri:

- **In volo siamo già vicini.** La nostra «gravità in più» per il top e la nostra aria più leggera danno curve molto simili a quelle vere. Il top lento e carico, da loro, sale di più e scende più ripido (26° invece di 20°): è la «palla che cade di colpo» del top vero.
- **Dopo il rimbalzo siamo lontani.** Da noi la palla conserva l'86% della velocità orizzontale, da loro il 68%. Nel tennis vero la percentuale va da circa il 55% (terra) a circa il 75% (erba), a seconda della superficie e dello spin. Quindi da noi, dopo il rimbalzo, la palla corre verso chi gioca il 30–60% più veloce del vero.
- Da noi il tagliato rallenta poco in volo (è un «top negativo» che toglie gravità). Da loro il tagliato galleggia e frena.

## 6. Le idee una per una

| Idea | Da loro | Da noi oggi | Beneficio per chi gioca da noi | Rischio | Costo | Codice o idea |
|---|---|---|---|---|---|---|
| **Spin visibile sulla palla** | linea colorata della palla; spin nei numeri | la palla rotola, lo spin non si vede | si «legge» il colpo: il top gira in avanti, il tagliato all'indietro; aiuta a capire le scritte «top» e «tagliato» | quasi nullo (solo disegno). Con una rotazione troppo veloce si vede uno sfarfallio a 60 fotogrammi al secondo: serve una velocità stilizzata | piccolo | solo idea (nulla da prendere) |
| **Split-step visibile** | saltello vero, 0,16 s in aria, 2–6 cm | pausa di 0,05 s, invisibile | il personaggio sembra «vivo» e reattivo; al pubblico della fiera insegna il gesto giusto | basso: solo disegno, se non tocca i tempi del B32. Va provato su tutti i personaggi (umani e mascotte) | piccolo–medio | idea (i numeri 0,16 s e 2–6 cm sono misure pubblicate, citate dal sito) |
| **Rimbalzo più realistico** (la palla frena dopo il rimbalzo; il top frena meno, il tagliato di più) | 0,74 / 0,68 fissi, senza spin | 0,77 / 0,86, con lo spin | più tempo per colpire dopo il rimbalzo (**più facile** per i principianti), differenza più chiara tra top e tagliato | **medio–alto**: cambia il ritmo dello scambio, i tempi del gesto «dal rimbalzo», il piano d'intercetto, la taratura della CPU (Leggenda, servizio, Bambini) e molte prove | medio | idea; le formule sono di fisica classica |
| **Magnus vero** (spinta ∝ v², perpendicolare) al posto della «gravità in più» | sì | gravità in più costante | piccolo: si vede solo sui top lenti e carichi e sui tagliati lenti | **alto**: le formule della rete (`netCrossY`, `minClearFlight`, `flightForClear`, il lancio del motore) valgono solo con un'accelerazione costante. Andrebbero rifatte con la ricerca a tentativi, come `WC` | medio–grande | idea |
| Aria e gravità vere (0,0203 e 9,81) | sì | 0,012 e 9,15 | nessuno per chi gioca: palle più veloci e pesanti, quindi più difficili | alto (taratura di tutto) | medio | **sconsigliato** |
| Rete più alta ai lati | sì (lineare fino a 1,07 m) | uguale al centro su tutta la larghezza | realismo minimo | più palle in rete sui colpi angolati, cioè più difficile | piccolo | sconsigliato per la fiera |
| Velocità vere dei giocatori (6 m/s² e 1,6 m/s nel recupero) | sì | 22–24 m/s² e 8,8–10,2 m/s | nessuno: il nostro personaggio si muove da solo e il campo va coperto in fretta | alto: punti persi senza colpa di chi gioca | — | **sconsigliato** |
| Movimenti da motion capture | sì (Lublino; servizio di Bath CC BY 4.0) | animazioni procedurali e «movimenti come nel video» (B23, B53) | animazioni più vere | grande: ritargeting sui nostri personaggi e sulle mascotte, dati pesanti. Le dimostrazioni del tutorial devono restare quelle dei gesti riconosciuti | grande | dati di Bath **utilizzabili con citazione** (CC BY 4.0); 3DTennisDS **da chiedere agli autori** (non c'è una licenza formale); i dati come li usa il sito **mai** |
| Curva morbida tra le pose (polinomio di quinto grado) | sì | `smoothstep` in `player_body_animation.js` | movimenti più fluidi nei cambi di direzione | basso | piccolo–medio | idea (è matematica nota) |
| Rallentatore 0,1× e «vista impatto» | sì | moviola (`natpf_replay.js`) | carino per lo stand | basso | piccolo | idea; fuori tema rispetto alla fisica |
| Analisi del video con MediaPipe | sì (a pagamento) | webcam (argon, MediaPipe) | — | — | — | non serve: abbiamo già il nostro percorso webcam |

## 7. Proposta in ordine (blocchi piccoli e verificabili)

Tutti i blocchi sotto sono di base **FIERA e ONLINE insieme**. Nessuno tocca il riconoscimento dei gesti.

### Blocco 1 · Spin visibile sulla palla (solo disegno)

- **Cosa:** in `game_engine.js:3337`, la rotazione della palla viene dallo spin (`ball.spin.x`: in avanti per il top, all'indietro per il tagliato, più veloce col top carico), con una velocità stilizzata (circa 3–6 giri al secondo) per evitare lo sfarfallio. Per il piatto resta la rotazione di oggi. Va bene anche per il P2 e per la moviola, che registrano già lo spin.
- **Beneficio:** si vede la differenza tra top e tagliato, coerente con le scritte dell'esito.
- **Rischio:** nullo sulla fisica.
- **Misure prima/dopo:** suite `npm test` invariata (~2045 + nuovi test sul verso di rotazione); `audit:rally` e `audit:variety` con lo stesso seme devono dare **gli stessi numeri** (prova che la fisica non cambia); schermate `scripts/ui-shots.mjs`; fotogrammi al secondo su Android (da provare su un telefono vero).
- **Costo:** piccolo.

### Blocco 2 · Split-step visibile (solo disegno)

- **Cosa:** quando parte `natpfRunHold` (colpo dell'avversario), il personaggio di chi gioca fa un saltello di 3–5 cm. Il saltello può partire un attimo prima del colpo della CPU, che è noto in anticipo, e atterrare alla fine della pausa. Va fatto anche per la CPU Leggenda, che ha già lo split-step nel piano (`natpf_skill.js:718`). Si può riusare il «saltello» di `natpf_card_passi.js` e delle mascotte.
- **Vincolo:** i tempi del B32 (0,05 s, partenza, accelerazione) **non cambiano**. Si cambia solo l'altezza disegnata del corpo.
- **Misure prima/dopo:** `npm run audit:movimento` con **gli stessi numeri** di prima; `tools/e2e/natpf-movimento.mjs` 13/13; una prova nuova che il saltello c'è e che i piedi non entrano nel campo; schermate di tutti i personaggi e delle mascotte (`natpf_mascot_rig.js`).
- **Costo:** piccolo–medio.

### Blocco 3 · Rimbalzo più realistico, come prova spegnibile (solo se l'utente lo approva)

- **Cosa:** la velocità orizzontale dopo il rimbalzo scende da 0,86 verso 0,72–0,75, e lo spin conta di più: il top conserva più velocità, il tagliato meno. È una regola sola (`SURFACE_FRICTION` e `bounceSpin`), da cambiare insieme in `game_engine.js`, in `natpf_impact.PHYS` e nei banchi. Dietro un'opzione, come `movementRules.off` del B32, per poter confrontare.
- **Beneficio atteso:** la palla arriva un poco più lenta dopo il rimbalzo, quindi c'è più tempo per colpire. Il top «spinge», il tagliato «muore».
- **Rischio:** cambiano il ritmo, il gesto «dal rimbalzo» e la taratura della CPU. Prima di decidere bisogna misurare.
- **Misure prima/dopo (con l'opzione spenta e accesa):** `audit:rally` (lunghezza degli scambi), `audit:rhythm` (tempi tra i colpi), `audit:legend` (tutti i criteri di Leggenda), `audit:serve` (risposta al servizio), `audit:cpu`, `audit:movimento` (palle prese «in corsa» e «in allungo»), `audit:evento` (Bambini), `scripts/audit/scambi-di-prova.mjs`. Il criterio di sempre: Pro contro «medio» dal 70 all'85% dei game. Con l'opzione spenta, gli stessi numeri di oggi.
- **Costo:** medio. Se i numeri peggiorano, l'opzione resta spenta e il blocco si chiude con il solo documento.

### Blocco 4 (in futuro, non ora) · Magnus vero

Solo se, dopo il blocco 3, l'utente vuole il top che «cade di colpo» e il tagliato che galleggia. Bisogna sostituire le formule della rete (`netCrossY`, `minClearFlight`, `flightForClear`, il lancio) con una ricerca a tentativi come la loro (un volo simulato, qualche decina di prove per colpo: va bene anche su Android, perché si fa una volta per colpo). Il beneficio è piccolo, perché il confronto della §5 mostra che in volo siamo già vicini. Costo medio–grande.

## 8. Superfici del B81: un'opzione per il futuro (da non decidere ora)

Il B81 cambia **solo l'aspetto**, per scelta dell'utente. Se un giorno si volesse un comportamento diverso, la leva giusta è proprio quella del blocco 3: due numeri per superficie, il rimbalzo verticale e quanto frena il rimbalzo. La federazione internazionale classifica i campi con una formula di questo tipo (Court Pace Rating ≈ 100·(1 − attrito) + 150·(0,81 − rimbalzo verticale), dalla memoria, da ricontrollare). Indicazioni di massima:

- **terra:** rimbalzo più alto, palla più frenata (la più lenta);
- **cemento:** in mezzo (vicino a quello di oggi dopo il blocco 3);
- **erba:** rimbalzo più basso, palla meno frenata (la più veloce).

Prima servirebbe il blocco 3 con l'opzione, e poi un giro completo di banchi **per ogni superficie**. Per la fiera il campo resterebbe uno solo. Per i principianti la terra sarebbe la più facile e l'erba la più difficile: in un gioco per la fiera è un motivo in più per tenere la fisica uguale.

## 9. Cosa non ho potuto verificare

- **Il codice è minimizzato** e non ci sono mappe sorgente: i nomi (`UC`, `WC`, `iT`) sono quelli del bundle, e le posizioni sono byte di un file su una riga sola. Ho letto le formule della palla per intero. Del movimento ho letto le costanti e il metodo (curve di quinto grado), non tutto il codice dei piedi.
- **Nessun repository pubblico trovato**: niente link nel sito, nessun risultato su GitHub.
- **Licenze:** il codice e il corpo 3D sono proprietari (copia vietata dai termini). 3DTennisDS chiede la citazione ma non ha una licenza formale. Il dataset di Bath è CC BY 4.0 (verificato sulla pagina del dataset). I valori della §8 sulle superfici sono a memoria, non verificati in questa sessione.
- **Non ho giocato** con il nostro gioco né provato le proposte: il confronto della §5 viene da uno script che rifà le due fisiche in modo semplificato (2D, senza le correzioni `fixAir` di lato). Non ho lanciato i test né i banchi del repository (analisi di sola lettura).
- **Prestazioni su Android** delle proposte: non misurate.
- Il sito evolve (i termini sono del 19/11): i numeri sono quelli della versione scaricata il 24/11/2026.

## File di questa analisi

- `analisi-tennis-lab.md` (questo file)
- `tennislab-1-dritto.png`, `tennislab-2-servizio-kick.png`, `tennislab-3-split-step.png` (schermate)
- `script/confronto.mjs` (confronto numerico, codice nostro), `script/shots.cjs` (schermate)
- `scaricati/` (pagine e bundle del sito, pagina del dataset di Lublino, pagina e readme del dataset di Bath: dati non fidati, non eseguiti)

Fonti: [Tennis Lab](https://tennis-lab-psi.vercel.app/), [termini d'uso](https://tennis-lab-psi.vercel.app/terms/), [3DTennisDS](https://tennisdb.cs.pollub.pl), [dataset del servizio di Bath (CC BY 4.0)](https://researchdata.bath.ac.uk/1454/), [readme del dataset di Bath](https://researchdata.bath.ac.uk/1454/3/Readme.txt).
