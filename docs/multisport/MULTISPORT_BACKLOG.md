# Backlog tecnico multisport

Data: 29/11/2026. Task atomici e ordinati. **Priorità**: P0 blocca la fase successiva, P1 serve alla fase, P2 migliora.
**Taglia relativa** (niente durate inventate): S piccola, M media, L grande, XL da spezzare prima di iniziare.
**Assegnatario possibile**: Orch (orchestratore), A (piattaforma e controller), B (tennis tavolo), C (pickleball),
D (golf), E (bowling), Utente (decisione o prova con telefono vero). Incertezze dichiarate nel task.

## 1. Riepilogo ordinato

| ID | Titolo | Fase | Pri. | Taglia | Dipende da | Assegnatario |
|---|---|---|---|---|---|---|
| MS-D-01 | Decisioni dell'utente per partire | 2 | P0 | S | — | Utente |
| MS-P2-01 | Protocollo v1: `hello`/`welcome` con versione e capacità | 2 | P0 | M | — | Orch |
| MS-P2-02 | Frame binario v2 (qualità, ordine x,y,z) | 2 | P0 | S | P2-01 | A |
| MS-P2-03 | Primitiva `orientation-hold` | 2 | P1 | S | — | A |
| MS-P2-04 | Primitiva `wrist-roll` | 2 | P1 | M | — | A |
| MS-P2-05 | Primitiva `pendulum` | 2 | P1 | M | — | A |
| MS-P2-06 | Primitiva `swing-sequence` | 2 | P1 | L | P2-03 | A, D |
| MS-P2-07 | Primitiva `release` | 2 | P1 | M | P2-05 | A, E |
| MS-P2-08 | Primitive `short-linear` / `long-linear` (valutazione) | 2 | P2 | M | — | A |
| MS-P2-09 | Registro statico degli sport e schema del manifest | 2 | P0 | S | — | Orch |
| MS-P2-10 | Orientamento al picco nei dati di `angular-peak` | 2 | P1 | S | — | A |
| MS-P3-01 | Scheletro dell'app `natpf-sport` con loop a passo fisso e rng | 3 | P0 | M | P2-09 | Orch |
| MS-P3-02 | Pagina del controller generica | 3 | P0 | L | P2-01, P2-02 | A |
| MS-P3-03 | Sessione unica con N posti e ripresa alla ricarica | 3 | P0 | L | P3-02 | A |
| MS-P3-04 | Motion debugger | 3 | P0 | M | P3-02 | A |
| MS-P3-05 | Registrazione durevole in JSON Lines | 3 | P0 | M | P3-02 | A |
| MS-P3-06 | Replay lab | 3 | P1 | M | P3-05 | A |
| MS-P3-07 | Calibration lab | 3 | P2 | S | P3-04 | A |
| MS-P3-08 | Prova guidata etichettata per i 4 sport | 3 | P0 | M | P3-05 | A + B–E |
| MS-P3-09 | Verifica dei sensori su iPhone | 3 | P0 | M | P3-02 | A + Utente |
| MS-P3-10 | Baseline di latenza fine a fine | 3 | P0 | M | P3-04 | A + Utente |
| MS-P3-11 | Dataset etichettato 3 × 30 per gesto chiave | 3 | P0 | L | P3-08, P3-09 | A + Utente |
| MS-P3-12 | Decisione 60/200 Hz con l'app Android | 3 | P1 | M | P3-11 | A, D |
| MS-P3-13 | Scelta del primo vertical slice sui dati | 3 | P0 | S | P3-11 | Orch + Utente |
| MS-T-01 | Prova instabile `natpf-rimbalzo-b82` nella suite completa | — | P1 | S | — | agente di `natpf-simulator` |
| MS-T-02 | CI per `natpf-sport` e per la piattaforma | 3 | P1 | S | P3-01 | Orch |
| MS-T-03 | Telefono finto validato sui dati veri | 3 | P1 | S | P3-05 | A |
| MS-TT-01 … 07 | Tennis tavolo (vertical slice) | 4 | P1 | L tot. | P3-13 | B |
| MS-PB-01 … 07 | Pickleball (vertical slice) | 4 | P1 | L tot. | P3-13 | C |
| MS-GO-01 … 07 | Golf (vertical slice) | 4 | P1 | XL tot. | P3-12, P3-13 | D |
| MS-BO-01 … 07 | Bowling (vertical slice) | 4 | P1 | L tot. | P3-13 | E |
| MS-PT-01 | Playtest comparativi | 5 | P0 | L | slice | Orch + Utente |
| MS-I-01 … 03 | Consolidamento e integrazione | 6 | P1 | XL | MS-PT-01 | Orch |

## 2. Dettaglio

### MS-D-01 · Decisioni dell'utente per partire
- Descrizione: risposte alle domande aperte di `AGENT_HANDOFF.md` §6 (unione futura in `natpf-simulator`, laccio allo
  stand, iPhone tra le piattaforme da supportare, regole arcade di base, segnalazione internet propria).
- Motivazione: cambiano architettura e sicurezza. Moduli: nessuno. Accettazione: risposte scritte nel registro delle
  decisioni (`AGENT_HANDOFF.md` §5). Test: —.

### MS-P2-01 · Protocollo v1 (`hello`/`welcome` con versione e capacità)
- Descrizione: `site/js/platform/protocol.js` con costruttori e validatori dei messaggi del controller generico
  (`MULTISPORT_ARCHITECTURE.md` §4.3), negoziazione della versione, `deny version`, deduplica per numero.
- Motivazione: oggi `hello.v` non è letto e non c'è schema (audit A3 §3.5). Moduli: piattaforma.
- Accettazione: messaggi sconosciuti ignorati, versioni incompatibili rifiutate con motivo, campi facoltativi tollerati.
- Test: prove di contratto con messaggi validi, vecchi, futuri e malformati.

### MS-P2-02 · Frame binario v2
- Descrizione: 56 byte (magia, versione 2, flag, qualità, sequenza, `t`, gyro x,y,z, acc, accG), decodifica che accetta
  anche il v1 del tennis (via `frameFromSensorPacket`).
- Motivazione: oggi il pacchetto esce a ~30 Hz e senza qualità (audit A1 §1.9.1). Accettazione: andata e ritorno
  identici a meno del float32; v1 ancora letto. Test: prove di andata e ritorno, limiti, lunghezze sbagliate.

### MS-P2-03 · Primitiva `orientation-hold`
- Descrizione: orientamento (dal filtro) entro una tolleranza angolare per un tempo minimo, con uscita per isteresi.
- Motivazione: profondità del pickleball, address del golf, mira. Accettazione: niente attivazioni con il tremolio
  (15 °/s), attivazione entro il tempo richiesto. Test: sintetici + replay di pose vere.

### MS-P2-04 · Primitiva `wrist-roll`
- Descrizione: angolo integrato attorno all'asse lungo del telefono (y del dispositivo) in una finestra, con verso e
  confidenza; separato dalla rotazione dell'avambraccio.
- Motivazione: faccia del golf, effetto del bowling; nel tennis è misurato e non usato (audit A2 §1.5). Incertezza: la
  separazione tra rotazione del polso e del braccio va provata su dati veri. Test: sintetici + dataset P3-11.

### MS-P2-05 · Primitiva `pendulum`
- Descrizione: oscillazione attorno all'asse destra-sinistra del giocatore: apici (da `reversal`), passaggio dal basso
  (angolo integrato rispetto alla posa iniziale), velocità in avanti.
- Motivazione: bowling, servizio dal basso, putt. Accettazione: apici entro 10 ms sul pendolo sintetico (come la prova di
  `reversal`), passaggio dal basso entro 1 campione. Test: sintetici + dataset.

### MS-P2-06 · Primitiva `swing-sequence`
- Descrizione: macchina a stati address → takeaway → backswing → inversione → downswing → impatto (ritorno all'angolo
  dell'address) → follow-through → finish, con timeout e annullamenti; generica, i numeri dal tuning del golf.
- Motivazione: golf (`GOLF_GAME_DESIGN.md` §3.3). Accettazione: swing interrotto = nessun tiro; prove di swing non
  diventano tiri. Test: sintetici, dataset, swing saturi.

### MS-P2-07 · Primitiva `release`
- Descrizione: evento di rilascio virtuale dal pendolo (passaggio dal basso entro una finestra dopo il picco in avanti).
- Motivazione: bowling. Accettazione: mai da un tocco; nessun rilascio senza backswing minimo; doppio trigger impossibile
  nello stesso lancio. Test: sintetici + dataset.

### MS-P2-08 · Primitive lineari (valutazione)
- Descrizione: spostamento breve/ampio dall'accelerazione lineare integrata su finestre corte con azzeramento.
- Motivazione: push e blocco del tennis tavolo, dink. Incertezza alta: deriva dell'integrazione e saturazione
  dell'accelerometro; si adotta solo se il replay mostra un guadagno. Test: replay etichettato.

### MS-P2-10 · Orientamento al picco nei dati di `angular-peak`
- Descrizione: campi facoltativi in `data` (alto del dispositivo al picco e all'inizio del gesto dal filtro
  d'orientamento, normale dello schermo rispetto alla verticale), calcolati sul telefono.
- Motivazione: richieste dei GDD di tennis tavolo (apertura della faccia) e pickleball (R-PB-1). Moduli: primitive.
- Accettazione: nessun cambio di versione (campi facoltativi); valori coerenti con il filtro nel replay. Test: sintetici
  con orientamento noto + campioni veri del 28/10.

### MS-P2-09 · Registro statico degli sport
- Descrizione: `natpf-sport/src/sports/index.js` e validatore del manifest (`MULTISPORT_ARCHITECTURE.md` §6); flag
  `stage` e `?sport=`.
- Accettazione: uno sport «prototipo» non compare senza flag. Test: prove del validatore.

### MS-P3-01 · Scheletro dell'app `natpf-sport`
- Descrizione: cartella nuova con `package.json`, Vite (alias in sola lettura verso `site/js` e i moduli foglia), runner
  dei test, `src/shared/loop.js` (passo fisso 1/240 s con accumulatore e interpolazione del disegno), rng con seme.
- Motivazione: il motore del tennis ha passo legato allo schermo e `Math.random` globale (audit A4 D3–D4).
- Accettazione: build e test verdi; nessun file del tennis cambiato. Test: loop deterministico a 30/60/144 Hz di schermo.

### MS-P3-02 · Pagina del controller generica
- Descrizione: `site/sport/controller.html` + `site/js/controller/`: permessi (iOS nel tocco), acquisizione (riuso in
  sola lettura di `sensori-nativi.js`, `phone-keep.js`, `phone-stats.js`, `phone-touch-lock.js`, `motion-sign.js`),
  `SensorFrame`, primitive sul telefono, calibrazione comune, ritorni `fb`, sport e ruolo mostrati.
- Motivazione: `racchetta.js` è monolitico e del tennis (audit A1 §8). Accettazione: funziona con Android (Chrome e app)
  e iPhone; nessuna modifica a `racchetta.js`. Test: prove dei moduli + prova nel browser con telefono finto validato.

### MS-P3-03 · Sessione unica con N posti
- Descrizione: un Peer del gioco con posti p1…pN, gate e chiave di ripresa di `pairing.js`, persistenza alla ricarica
  del gioco, `controller-session.js` per ogni posto.
- Accettazione: secondo telefono nel posto 2 senza secondo Peer; ricarica del gioco senza QR nuovo. Test: prove con rete
  finta (buchi 3/7/12 s come il B45).

### MS-P3-04 · Motion debugger
- Descrizione: pannello `?debug=motion` (`MOTION_CONTROLLER_SPEC.md` §9). Accettazione: si accende senza cambiare il
  gioco; mostra candidati rifiutati con motivo. Test: prova nel browser.

### MS-P3-05 · Registrazione durevole
- Descrizione: JSON Lines con `SensorFrame`, candidati, azioni, etichette; `sanitizeTelemetry`; salvataggio in uno spazio
  durevole condiviso (deciso con l'utente).
- Accettazione: nessun campo personale; file rigiocabili con `rowsToFrames`. Test: prove di privacy e di formato.

### MS-P3-06 · Replay lab
- Descrizione: interfaccia sopra `replay.compareConfigs` e `tuning.diffTuning`: velocità reale/rallentata, confronto A/B.
- Accettazione: stessa registrazione → stesse uscite (determinismo). Test: prove del modulo (già 3) + prova nel browser.

### MS-P3-07 · Calibration lab
- Descrizione: posa neutra, stabilità, gesto atteso sovrapposto; parametri avanzati solo qui. Test: prova nel browser.

### MS-P3-08 · Prova guidata etichettata per sport
- Descrizione: il gioco chiede gesti noti (come `diag/diag_protocol.js` del tennis) e registra l'intenzione.
- Accettazione: ogni gesto chiave dei 4 sport ha un piano di 30 richieste. Test: prova del piano e del formato.

### MS-P3-09 · Verifica dei sensori su iPhone
- Descrizione: registrazioni grezze su almeno un iPhone; `scoreGyroOrder`, segno, `interval`, permesso, Wake Lock.
- Motivazione: mai fatto; il riconoscimento è tarato su Android (audit A1 §8). Accettazione: ordine e segno dimostrati
  con numeri nel documento; prova automatica con i campioni. Test: nuova prova con i dati veri dell'iPhone.

### MS-P3-10 · Baseline di latenza fine a fine
- Descrizione: tempi T0–T6 e prova del ritardo dello schermo; se possibile video a 240 fps.
- Accettazione: mediana, p90, p95, peggiore per LAN e internet. Test: script di analisi nel repository.

### MS-P3-11 · Dataset etichettato
- Descrizione: 3 persone × 30 gesti per gesto chiave, Android (Chrome e app) e iPhone (`PLAYTEST_PROTOCOL.md`).
- Accettazione: dati durevoli, anonimi, rigiocabili; baseline di richiamo e falsi positivi per primitiva. Test: le
  registrazioni diventano prove di regressione.

### MS-P3-12 · Decisione 60/200 Hz
- Descrizione: misurare con l'app Android a 200 Hz contro 60 Hz il guadagno su swing (golf) e colpi corti (tennis
  tavolo): istante, saturazione, ripetibilità. Incertezza: costo del ponte e batteria non misurati (B71).
- Accettazione: decisione scritta con i numeri. Test: replay degli stessi gesti a 200 Hz e decimati a 60 Hz.

### MS-P3-13 · Scelta del primo vertical slice
- Descrizione: applicare `SPORTS_COMPARISON.md` §4.1 ai numeri di P3-11. Accettazione: scelta dell'utente registrata.

### MS-T-01 · Prova instabile nella suite del gioco
- Descrizione: `natpf-rimbalzo-b82.test.mjs:185` fallisce nella suite completa («el.contains is not a function» in
  `natpf_super_shot.js:481`) e passa da solo: isolare il timer di 250 ms di `avviaSuperShot` nei mondi di prova.
- Motivazione: CI affidabile (la «training flow» è rimasta rossa 6 giorni). Nota: tocca il tennis, quindi lo fa
  l'agente di `natpf-simulator` con le sue regole. Test: suite completa verde due volte di fila.

### MS-T-02 · CI per `natpf-sport` e la piattaforma
- Descrizione: workflow nuovo per l'app (le prove `tools/test/platform-*` girano già nel job esistente perché usa
  `tools/test/*.test.mjs`). Accettazione: CI verde sul branch d'integrazione.

### MS-T-03 · Telefono finto validato
- Descrizione: il simulatore dei test genera campioni con gli assi e il segno verificati e lo si confronta con le
  registrazioni vere (`scoreGyroOrder`). Motivazione: lezione del B90. Test: prova di contratto del simulatore.

### Tennis tavolo · MS-TT (assegnatario B, dettagli in `TABLE_TENNIS_GAME_DESIGN.md`)
| ID | Titolo | Taglia | Accettazione | Test |
|---|---|---|---|---|
| MS-TT-01 | Fisica: palla, tavolo, rete, contatto pala-palla | M | rimbalzo da 30 cm → ~23 cm; spin che cambia il rimbalzo in modo coerente; niente attraversamenti | energia, simmetria, determinismo |
| MS-TT-02 | Regole ITTF 2026 + modalità arcade | S | 11 punti, 2 di scarto, servizio ogni 2 punti, let | tabelle di partite note |
| MS-TT-03 | Adattatore: lato, intensità, faccia, direzione dal tempo | M | metriche del replay sopra la baseline | replay etichettato, mani |
| MS-TT-04 | Scena, camera, HUD, suoni | M | tavolo e rete sempre leggibili | prova nel browser |
| MS-TT-05 | Robot lanciapalle e CPU a livelli | M | livelli che cambiano reazione ed errori | banchi deterministici |
| MS-TT-06 | Tutorial ≤ 60 s | S | prova senza punteggio | prova nel browser |
| MS-TT-07 | Accettazione del vertical slice | S | `MULTISPORT_ROADMAP.md` §4 | sessione con telefono vero |

### Pickleball · MS-PB (assegnatario C, dettagli in `PICKLEBALL_GAME_DESIGN.md`)
| ID | Titolo | Taglia | Accettazione | Test |
|---|---|---|---|---|
| MS-PB-01 | Fisica della palla forata e del campo | M | rimbalzo e ≈ 0,62–0,66; drive più veloce del dink | fisica deterministica |
| MS-PB-02 | Regole USAP 2026: kitchen, due rimbalzi, servizio, punteggio (side-out e rally) | M | falli spiegati; modalità mai mescolate | tabelle di casi |
| MS-PB-03 | Adattatore: intensità continua, faccia, profondità, servizio dal basso | M | dink e drive distinti nel replay | replay etichettato |
| MS-PB-04 | Scena, HUD, kitchen visibile | M | kitchen leggibile | prova nel browser |
| MS-PB-05 | AI che alterna dink, reset, drive, lob | M | varietà misurata | banchi |
| MS-PB-06 | Tutorial | S | prova senza punteggio | prova nel browser |
| MS-PB-07 | Accettazione | S | §4 della roadmap | telefono vero |

### Golf · MS-GO (assegnatario D, dettagli in `GOLF_GAME_DESIGN.md`)
| ID | Titolo | Taglia | Accettazione | Test |
|---|---|---|---|---|
| MS-GO-01 | Macchina a stati dello swing sopra `swing-sequence` | M | swing interrotto = nessun tiro | dataset, sintetici |
| MS-GO-02 | Stime: velocità della testa (con riserva per la saturazione), faccia, ritmo | M | ripetibilità misurata | replay con swing saturi |
| MS-GO-03 | Volo della palla, rimbalzo, rotolamento, putt | M | distanze plausibili per bastone | fisica deterministica |
| MS-GO-04 | Driving range e bersaglio | M | tiro verso il bersaglio | prova nel browser |
| MS-GO-05 | Sicurezza: modalità compatta, spazio, laccio, swing di prova | S | nessuna modalità immersiva senza conferma | prova di flusso |
| MS-GO-06 | Tutorial e feedback leggibile | S | frasi semplici, numeri solo in modalità avanzata | prova nel browser |
| MS-GO-07 | Accettazione | S | §4 della roadmap | telefono vero (60 e 200 Hz) |

### Bowling · MS-BO (assegnatario E, dettagli in `BOWLING_GAME_DESIGN.md`)
| ID | Titolo | Taglia | Accettazione | Test |
|---|---|---|---|---|
| MS-BO-01 | Punteggio USBC con 10° frame | S | 300, 0, spare consecutivi, tutte le combinazioni del 10° frame | tabelle di partite note |
| MS-BO-02 | Macchina a stati del lancio (`pendulum`, `reversal`, `release`) | M | mai un rilascio da un tocco; nessun doppio lancio | dataset, sintetici |
| MS-BO-03 | Palla su pista con olio (skid → hook → roll) | M | effetto leggibile dal gesto | fisica deterministica |
| MS-BO-04 | Birilli deterministici leggeri | M | stesso lancio → stessi birilli | impronte con seme |
| MS-BO-05 | Scena, HUD, feedback (mai «lancia») | M | testi revisionati | prova nel browser |
| MS-BO-06 | Allenamento senza penalità | S | modalità prova | prova di flusso |
| MS-BO-07 | Accettazione | S | §4 della roadmap | telefono vero |

### MS-PT-01 · Playtest comparativi
- Descrizione: `PLAYTEST_PROTOCOL.md` su ogni slice. Accettazione: rapporto con numeri e osservazioni separati, backlog
  per sport. Test: —.

### MS-I-01 … 03 · Consolidamento
- MS-I-01: menu multisport e scelta dello sport sul grande schermo (decisione dell'utente su dove vive il tennis).
- MS-I-02: prima estrazione dal tennis (schermo/ledwall `natpf_screen.js`) con riesportazione e impronte identiche.
- MS-I-03: sessione unica con posti anche per il tennis (rischio alto, dopo la stagione delle fiere).
