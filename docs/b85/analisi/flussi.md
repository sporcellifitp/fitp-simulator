# Architettura delle informazioni e flussi · Tennis Simulator (ONLINE) e NATPF Simulator (FIERA)

B85 · 25/11/2026 · sola lettura sul repository (ramo `natpf-simulator`, ultimo commit `b4566d2`). Schermate in
`img/flussi/` (tutte 1280×720, telefono 390×844). Il lavoro dei colori del B84 (`docs/b84/critica.md`) non si ripete:
qui si parla di **struttura**: che cosa c'è, dove sta, in che ordine arriva, come si entra e come si esce.

## 0. Come è stato fatto

**Fonti.**

- Codice: `natpf-tennis/index.html` (markup di tutte le pagine e i fogli), `src/natpf/natpf_lobby.js` (percorso del
  menu), `natpf_ui.js`, `natpf_pause.js`, `natpf_rematch.js`, `natpf_split_ui.js`, `natpf_versus_ui.js`,
  `natpf_training.js`, `natpf_tutorial.js`, `natpf_onboarding.js`, `natpf_trial*.js`, `natpf_phone_watch.js`,
  `natpf_fiera_page.js`, `natpf_kiosk.js`, `natpf_new_player.js`, `natpf_edition.js` con `edizioni/*.js`, la pagina del
  telefono `site/tennis/racchetta.html` e `site/js/tennis/link.js`.
- Decisioni dell'utente: `docs/PROJECT_MEMORY.md`, `docs/PRODOTTI_FIERA_E_ONLINE.md` §3, `docs/PIANO_LAVORI.md` §3,
  `docs/b64/ridondanze.md`.

**Gioco vivo.** Un browser alla volta, vite sulla porta 3720.

1. La prova `tools/e2e/natpf-flusso-tocchi.mjs` del repository, lanciata senza modificarla, con il telefono simulato.
   Conta ogni clic, tasto e tocco, dall'apertura alla prima palla. Quattro percorsi:
   - `singolo`, `stesso` e `1v1` nell'edizione generica (ONLINE);
   - `fiera`, 3 visitatori, nell'edizione `torino-2026`.
   I registri sono in `img/flussi/tocchi-*.log` e `*-tocchi.json`, le schermate in `singolo-*`, `stesso-*`, `1v1-*` e
   `fiera-*`.
2. Lo script mio `lavoro-flussi/esplora.mjs`. Porta il gioco in ogni pagina e foglio raggiungibile senza telefono vero,
   nelle due edizioni, e misura ogni pagina: controlli visibili, controlli sotto il bordo, altezza che scorre e ritorni
   con Esc. Schermate in `g-*` (generico) e `f-*` (fiera), misure in `img/flussi/misure-esplora.json`.

**Cosa non si è potuto provare.** Telefono vero, webcam vera (in questa macchina non c'è: si vede solo lo stato «Nessuna
webcam trovata»), rete vera tra due computer, ledwall, Windows. Nei percorsi distinguo sempre **visto** (misurato nel
gioco) da **dedotto** (letto nel codice).

### Come entra TasteSkill in questa analisi

TasteSkill è in `b85/taste/`. Il riferimento usato qui è `skills/taste-skill/references/app-screens.md`, il capitolo
sulle schermate di lavoro: dentro la versione in `repo-215/`, il metodo per le app. Non è scritto per i giochi; ne ho preso
il metodo, non lo stile.

- **§2.1 «Inventory the data and the jobs»**: chi apre la schermata, quanto spesso, su che cosa, e qual è il compito più
  frequente. È diventato il §3: otto persone, ognuna con il suo compito. I conteggi dei passi vengono dal gioco vero.
- **§2.2 «Name the screen's one question»**: ogni schermata risponde a una domanda prima di tutto. La domanda decide che
  cosa è più grande, che cosa viene prima e che cosa si toglie. Nell'inventario (§1.2) ogni pagina ha la colonna
  «Domanda». Dove una pagina risponde a tre domande, o a nessuna, c'è un problema.
- **«A block with no question is deleted»**: un blocco senza domanda si toglie. È il criterio con cui segno le voci da
  togliere o da rimandare.
- **«The most frequent job is one click away»**: il compito più frequente deve stare a un clic. Il compito più frequente
  di questo gioco è «giocare una partita». Il §3 misura quanti passi servono davvero.
- **§12 «The phone»**: una regione alla volta, e «indietro» riporta alla lista nel punto dove eri. È il criterio usato
  per i ritorni (§2.3).
- **«Blocks that carry an action move up»**: i blocchi con un'azione vanno in alto, non in fondo. È il criterio per
  l'ordine dei passi (§4, F1 e F6).

## 1. Inventario

### 1.1 Gli strati dello schermo

Dal basso verso l'alto, letti da `index.html` e dalle regole di Esc in `natpf_lobby.js:872-929`:

1. **Scena 3D** (`#canvas-container`). Dietro il menu gira una partita dimostrativa ferma e sfocata.
2. **HUD in campo** (`#hud-root`): tabellone, «Al servizio», etichette dei colpi, «Scambio caldo», energia, pulsante ❚❚.
3. **Menu a pagine** (`#title-modal`, 10 passi in `LOBBY_STEPS`): ha una barra in alto (marchio, tappe, «Schermo intero»,
   «Come si gioca») e un piede (Indietro, riga dei tasti, Gioca o Avanti).
4. **Sovrapposti in campo**:
   - allenatore e tutorial (`#natpf-coach`, `#natpf-tutorial`);
   - scambi di prova (`#natpf-trial`);
   - conti alla rovescia (`#natpf-prematch`, `#ready-go-count`, `#split-countdown`);
   - riquadro della pausa del telefono (`#natpf-phone-hold`, creato dal JS);
   - fine partita (`#victory-modal`) e rivincita (`#natpf-rematch`) sopra di lei.
5. **Fogli (modali)**: nome (`#natpf-nick`), guida (`#natpf-onboarding`), pausa (`#natpf-pause`), pannello del telefono
   (`#natpf-phone-modal`), Player 2 (`#natpf-guest-modal`, `#natpf-guest-cam`), certificato (`dialog` dentro «Collega»).
6. **Fogli dello staff**, solo in fiera: pannello dello stand (`#natpf-staff`), telecomando, «Telefoni dello stand».
   Stanno sopra pausa e guida (`natpf_lobby.js:878-880`).
7. **Sopra tutto**: calibrazione dello schermo (`#natpf-calibra`), tastiera a schermo, avvisi (`#natpf-toast`), fascia di
   passaggio (`#natpf-wipe`), intro, salvaschermo (fiera).
8. **Resto del motore di prima**: `#companion-modal` («📱 Telefono come racchetta») è ancora nel markup
   (`index.html:936`) ma non si usa più.

### 1.2 Pagine del menu (passi della lobby)

Legenda delle colonne:

- **Domanda**: la domanda a cui la pagina risponde oggi (metodo TasteSkill).
- **Come ci si arriva** e **come si esce**: valgono con il mouse; Esc e Backspace fanno «Indietro»
  (`natpf_lobby.js:927`).

| Pagina (passo) | Domanda | Come ci si arriva | Come si esce | Tasti e gesti | Edizione | Schermata |
|---|---|---|---|---|---|---|
| Intro | «Che gioco è?» | apertura (`?intro=0` la salta; si rivede a ogni sessione nuova del browser, `natpf_intro.js:123`) | un tasto, un clic o un tocco | qualunque tasto | tutte e due (video diversi) | `singolo-01-pc-intro.jpg` |
| Menu principale `menu` | «Che cosa voglio fare?» | dopo l'intro; Pausa → «Torna al menu» (2 clic); fine partita → «Menu»; fine Allenamento | Gioca, Allenamento, Minigiochi, Classifica, Opzioni; «Come si gioca» in alto | frecce, Invio, H guida, F schermo intero; «natpf» scritto accende mouse e tastiera (`natpf_lobby.js:900`) | ONLINE; in FIERA solo con la modalità fiera spenta | `g-01-menu.jpg`, `f-01-menu.jpg` |
| Con chi giochi? `mode` | «Da solo, in due qui o in due a distanza?» + «Ho un codice?» | Gioca | una tessera (va avanti da sola dopo 160 ms); codice d'invito → pagina del Player 2 (ricarica la pagina); Indietro → menu | frecce, Invio | tutte e due | `g-02-modalita.jpg` |
| Con cosa giochi? `controller` | «Telefono o webcam?» + «Che mano?» | da `mode` (avversario, amico); Allenamento; minigioco dopo il nome | una tessera (va avanti da sola); «Avanti ›»; Indietro → `mode`, menu o Minigiochi | frecce, Invio | tutte e due | `g-03-racchetta.jpg` |
| Collega `connect` (telefono) | «Il telefono è collegato?» | da `controller`; «Riscaldati prima» con il telefono caduto | **da sola** quando il telefono ha i sensori attivi (`autoAdvance`, `natpf_lobby.js:126`) → campo; «In campo ›» (spento finché il telefono non è collegato, `stepReady`, `natpf_lobby.js:117-121`); Indietro → `controller` | QR, link, «Attiva i sensori» sul telefono | tutte e due | `singolo-06-pc-collega.jpg` |
| Collega (webcam) | «La webcam mi vede?» | tessera Webcam, o «Senza telefono? Usa la webcam» | da sola quando la webcam vede la mano → Pronto; senza webcam nessuna uscita in avanti | permesso del browser | tutte e due | `g-04-collega-webcam.jpg` |
| Collega (mouse) | «Quali tasti?» | solo dopo «natpf» | «Alla partita ›» | Spazio, ↑, Q/E | tutte e due | `g-19-collega-mouse.jpg` |
| Collega i due telefoni `connect` + `split` | «Chi gioca, con che mano, che fascia, e i due telefoni sono pronti?» | Stesso schermo | **da sola**: conto di 3 s e partita quando tutti e due sono pronti; «Impostazioni partita ›»; Indietro → `mode` | A/D e ← → sfogliano il tutorial della metà | tutte e due | `stesso-05-pc-collega-due.jpg`, `stesso-13-pc-p1-pronto.jpg` |
| Pronto per la partita `match` | **cinque domande**: chi gioca (età), campo, personaggio, altre impostazioni, riscaldamento sì o no | dopo il campo (telefono), da Collega (webcam o mouse), rivincita → «Altre impostazioni», fine partita (fiera) | Gioca; «Sono pronto» sul telefono; «Riscaldati prima» → campo; Indietro → `connect` | frecce, Invio (le frecce sulle tessere scelgono subito) | ONLINE con Campo e Personaggio; FIERA con «Personaggi: Classici · Lob & Drop» | `singolo-15-pc-partita.jpg`, `g-05-pronto.jpg`, `f-02-pronto.jpg` |
| Pagina della fiera (`match` con `data-fair`) | «Chi gioca adesso? 1 o 2? Telefoni pronti?» | sostituisce il menu con la modalità fiera accesa (`natpf_lobby.js:639`) | Gioca o «Sono pronto»; niente Indietro | Invio | solo FIERA | `f-05-pagina-fiera.jpg`, `f-06-pagina-fiera-due.jpg` |
| Opzioni `options` | nessuna sola: 10 righe miste | menu → Opzioni | Indietro; «Calibra lo schermo…» → foglio; «Rivedi l'intro» → intro | frecce | tutte e due (Rimbalzo solo ONLINE) | `g-07-opzioni.jpg`, `g-08-opzioni-fondo.jpg` |
| Minigiochi `challenges` | «Quale minigioco?» | menu | tessera → foglio del nickname → `controller`; Indietro | frecce, Invio | tutte e due | `g-09-minigiochi.jpg` |
| Classifica `ranking` | «Chi è il migliore oggi?» | menu; risultato → Classifica | Indietro | frecce sulle schede | tutte e due | `g-12-classifica.jpg` |
| Risultato `result` | «Com'è andato il minigioco?» | fine minigioco | Riprova, Nuovo giocatore, Classifica, Menu (niente Indietro, `natpf_lobby.js:714`) | Invio | tutte e due | `g-13-risultato-minigioco.jpg` |
| `warmup` | (non è una pagina: è il campo) | — | — | — | — | — |

### 1.3 Fogli (modali)

| Foglio | Domanda | Come ci si arriva | Come si esce | Cosa c'è sotto | Edizione | Schermata |
|---|---|---|---|---|---|---|
| Nome «Il tuo nickname» | «Come ti chiami per la classifica?» | tessera di un minigioco (una volta per visitatore) | «Avanti ›» con il nome, «Gioca come Ospite», «Indietro» | pagina Minigiochi | tutte e due | `g-10-nickname.jpg` |
| Nome «Come ti chiami?» (Nuovo giocatore) | «Chi arriva adesso?» + mano | fine partita → «Nuovo giocatore»; risultato del minigioco | «Avanti ›», «Gioca come Ospite» | pagina Pronto | tutte e due | `g-28-nuovo-giocatore.jpg` |
| Guida «Come si gioca» | «Come si gioca?» (6 passi, schede Smartphone e Webcam) | «Come si gioca» in alto, H nel menu, Pausa → Aiuto, foglio del Player 2 | X, Esc, «Fine» | qualunque pagina o il campo | tutte e due | `g-15-guida.jpg` |
| Pausa | «Riprendo o esco?» + 6-9 regolazioni | ❚❚ o Esc in campo | Riprendi; «Torna al menu» (secondo clic: «Sicuro? Clicca ancora»); Telefono → pannello; Aiuto → guida; Diagnostica → pannello della diagnostica, che torna alla pausa | campo fermo | tutte e due | `g-21-pausa.jpg`, `g-22-pausa-conferma.jpg` |
| Pannello del telefono | «Il telefono è a posto?» (5 tappe: Collega, Impugna, Prova, Verifica, Pronto) | Pausa → Telefono; «Gioca» con il telefono non pronto; telefono perso da 20 s (`natpf_phone_watch.js:195`); Player 2 | «Torna al campo»; da solo quando è pronto | campo | tutte e due | `g-23-pannello-telefono.jpg`, `1v1-18-pc2-qr.jpg` |
| Sei il Player 2 | «Con che cosa giochi e che visuale?» | link d'invito (o codice) | «Collega il telefono ›» o «Sono pronto», «Esci», «Come si gioca», «Annulla» | campo dell'host | ONLINE (sfida a distanza) | `1v1-16-pc2-stanza.jpg`, `1v1-22-pc2-pronto.jpg` |
| Player 2 webcam | «La webcam ti vede?» | foglio del Player 2 → Webcam | «In campo ›», «Indietro» | campo | ONLINE | (codice: `index.html:1086`) |
| Rivincita | «Chi gioca?» (età), già segnata | fine partita → «Gioca ancora» o «Rivincita» | Gioca; «Altre impostazioni» → pagina Pronto; «‹ Indietro» → fine partita; da sola dopo 10 s se chiesta dai telefoni (`natpf_rematch.js:28`) | fine partita | tutte e due | `g-25-rivincita.jpg` |
| Calibra lo schermo | «Dove sono i bordi dello schermo?» | Opzioni → «Calibra lo schermo…» | Esc, conferma | Opzioni | tutte e due | (codice: `index.html:1233`) |
| Certificato | «Prima volta su questo telefono?» | link nella pagina Collega (solo LAN) | Chiudi | Collega | soprattutto FIERA | (codice: `index.html:654`) |
| Pannello dello stand | 21 regolazioni dello staff | Ctrl+Maiusc+K, F9 nel programma Windows, 3 s sul marchio | Chiudi, Esc | tutto | solo FIERA (nel generico non si apre: `natpf_kiosk.js:168`) | `f-04-pannello-stand.jpg` |
| Telefoni dello stand, Telecomando | abbinare i telefoni dello staff e dei visitatori | pagina della fiera, pannello | Esc | tutto | solo FIERA | — |

### 1.4 Stati in campo

| Stato | Quando | Come si esce | Schermata |
|---|---|---|---|
| Tutorial corto (5 schede: presa, posizione, dritto, rovescio, servizio) | primo collegamento del telefono in questa pagina del browser | «Tutto chiaro, ho capito» sul telefono, X, Invio, Esc | `singolo-09-pc-tutorial.jpg`, `singolo-10-tel1-tutorial.jpg` |
| Conto «Preparati · Prima qualche scambio di prova» e «Allenati un po'!» | prima degli scambi di prova (B59) | da solo | `fiera-02-pc-fiera-scambi-di-prova.jpg` |
| Scambi di prova (circa 10-20 s) | prima di **ogni** partita con il telefono (calibrazione «Giocando», fissa nel generico) | da soli; «Salta ›» sul telefono | `singolo-12-pc-calibrazione.jpg`, `stesso-16-pc-scambi-di-prova.jpg` |
| Riscaldamento (dritto, rovescio, servizio) | «Riscaldati prima» nella pagina Pronto | «Salta tutto ›», fine → pagina Pronto | (codice: `natpf_lobby.js:941`) |
| Allenamento (lezione per webcam e mouse; tutorial completo di 11 schede per il telefono; 11 esercizi) | menu → Allenamento | fine o «Salta tutto ›» → menu con una riga di risultato | `g-14-allenamento-racchetta.jpg` (avvio) |
| Minigioco (60-90 s) | dopo nome, racchetta, collegamento, tutorial e scambi di prova | fine → pagina Risultato | — |
| Conto «Preparati · La partita sta per cominciare» (3 s) | ogni partita con il telefono | da solo | `singolo-16-pc-gioca.jpg` |
| Partita | — | fine → card; Esc → pausa | `singolo-17-pc-prima-palla.jpg` |
| Riquadro della pausa del telefono | telefono scollegato, pagina nascosta o sensori fermi; poi «Si riprende tra 2…» | da solo; dopo 20 s scollegato si apre il pannello del telefono | `singolo-12-pc-calibrazione.jpg` |
| Fine partita (card) | fine dell'ultimo game | Menu · Nuovo giocatore · Gioca ancora (ONLINE); Prossimo giocatore › · Rivincita (FIERA) | `g-24-fine-partita.jpg`, `fiera-05-pc-fiera-fine-partita.jpg` |
| Classifica di fine partita (8 s) | dopo la card, solo FIERA | da sola | — |
| Salvaschermo (partita dimostrativa) | 1 min senza nessuno, solo FIERA | un tasto o un tocco | — |
| Chiosco | dopo 45 s senza nessuno torna al menu, solo FIERA | — | — |

### 1.5 Telefono (`site/tennis/racchetta.html`)

Stati che si vedono sul telefono:

- **Collegamento**: «Mi collego al gioco sul computer…», poi «Attiva i sensori» (in alternativa «Gioca con i tocchi»).
- **Tutorial**: «Guarda lo schermo», con «Avanti ›», «‹ Indietro» e «Tutto chiaro, ho capito» (`singolo-08`, `singolo-10`).
- **Scambi di prova**: «Aspetta · Partita ferma sul computer», con «Salta ›» (`singolo-13-tel1-calibrazione.jpg`).
- **Sulla pagina Pronto**: prima il nome («Come ti chiami?», «Salta», «Conferma»), poi «Sono pronto» (B54, B41.6).
- **In partita**: «Colpisci», con la pausa e il velo «Tocca lo schermo per riprendere».
- **Fine partita**: «Rivincita».
- **Sotto «Pronto»** (`racchetta.html:236-240`): Ricalibra, Ricollega, Scollega.
- **Regolazioni**:
  - «Opzioni» chiuse (Movimento «Naturale · Corto», «Riconosci il gesto solo mentre tengo premuto»);
  - mano «Destra · Sinistra»;
  - lingua «Italiano · English», più IT|EN nella barra in alto;
  - «⚑ Segna un problema».

### 1.6 Cosa cambia tra le due edizioni

| | ONLINE (generico, `edizioni/generico.js`) | FIERA (`torino-2026`) |
|---|---|---|
| Prima pagina | menu principale | menu, oppure la **pagina della fiera** se la modalità fiera è accesa (una pagina sola: modalità, mano, chi gioca, telefoni, personaggi, Gioca) |
| Telefono | QR a ogni caricamento della pagina | telefoni dello stand abbinati una volta, mai QR per il visitatore |
| Scelte della partita | Campo (4) e Personaggio (20) nella pagina Pronto | «Personaggi: Classici · Lob & Drop» |
| Opzioni | 10 righe (con «Rimbalzo realistico») | 9 righe |
| Regolazioni dello staff | valori fissi, nessun pannello (decisione dell'utente del 23/11, B79) | pannello dello stand con 21 voci, telecomando, chiosco, salvaschermo, registro |
| Fine partita | Menu · Nuovo giocatore · Gioca ancora | Prossimo giocatore › · Rivincita, poi la classifica di 8 s |

## 2. Mappa dei flussi

### 2.1 Diagramma (ONLINE e FIERA)

```mermaid
flowchart TD
  START(["Apertura della pagina"]) --> INTRO["Intro · «Clicca o premi un tasto»"]
  INTRO --> MENU{{"Menu principale"}}
  INTRO -.->|"FIERA, modalità fiera accesa"| FP["Pagina della fiera · Chi gioca? · 1 o 2 · mano · telefoni · personaggi"]

  MENU -->|Gioca| MODE["Con chi giochi?"]
  MENU -->|Allenamento| RACT["Con cosa giochi? + mano"]
  MENU -->|Minigiochi| MG["Minigiochi"]
  MENU -->|Classifica| CL["Classifica del giorno"]
  MENU -->|Opzioni| OP["Opzioni · 10 righe"]
  MENU -.->|"H / Come si gioca"| GUIDA[["Guida · 6 passi"]]

  MODE -->|"Contro l'avversario"| RAC["Con cosa giochi? + mano"]
  MODE -->|"Sfida un amico · nasce la stanza"| RAC
  MODE -->|"Stesso schermo"| C2["Collega i due telefoni · nomi, mani, fasce, 2 QR"]
  MODE -->|"Codice d'invito"| P2[["Sei il Player 2 · racchetta + visuale"]]

  RAC -->|Smartphone| CT["Collega il telefono · QR"]
  RAC -->|Webcam| CW["Accendi la webcam"]
  RAC -.->|"Mouse: solo dopo «natpf»"| CM["Mouse e tastiera"]
  CW -.->|"nessuna webcam: vicolo cieco"| CW

  CT -->|"sensori attivi, da solo"| TUT(["Campo · tutorial corto 5 schede"])
  TUT --> TRIAL(["Campo · «Allenati un po'!» + scambi di prova 10-20 s"])
  TRIAL --> PR["Pronto per la partita · età, campo, personaggio, altre impostazioni"]
  CW -->|"mano vista, da solo"| PR
  CM -->|"Alla partita ›"| PR
  PR -->|"Riscaldati prima"| WARM(["Campo · riscaldamento"]) --> PR
  PR -->|"Indietro"| CT
  PR -->|"Gioca o «Sono pronto» sul telefono"| CD(["Conto «Preparati» 3 s"])
  CD --> MATCH(["Partita"])

  C2 -->|"due telefoni pronti, conto da solo"| TRIAL2(["Campo diviso · scambi di prova"])
  C2 -.->|"Impostazioni partita ›: quasi mai"| PR
  TRIAL2 --> MATCH

  P2 -->|"Collega il telefono"| PHM[["Pannello del telefono · 5 tappe"]]
  PHM --> P2R["Player 2 pronto · aspetta l'host"]
  P2R --> MATCH

  MATCH -->|"Esc / ❚❚"| PAUSA[["Pausa"]]
  PAUSA -->|Riprendi| MATCH
  PAUSA -->|"Torna al menu (2 clic)"| MENU
  PAUSA -->|"Telefono"| PHM2[["Pannello del telefono"]] -->|"Torna al campo"| MATCH
  PAUSA -->|"Aiuto"| GUIDA
  MATCH -.->|"telefono perso"| HOLD(["Riquadro di pausa del telefono"]) -.->|"dopo 20 s"| PHM2

  MATCH --> FINE["Fine partita · card"]
  FINE -->|Menu| MENU
  FINE -->|"Nuovo giocatore"| NICK[["Come ti chiami? + mano"]] --> TUT
  FINE -->|"Gioca ancora"| REM[["Rivincita · Chi gioca?"]]
  REM -->|Gioca| TRIAL
  REM -->|"Altre impostazioni"| PR
  REM -->|Indietro| FINE

  RACT --> CTT["Collega"] --> TRAIN(["Campo · lezione o tutorial completo + 11 esercizi"]) --> MENU
  MG -->|tessera| NICK2[["Il tuo nickname / Ospite"]] --> RACM["Con cosa giochi?"] --> CTM["Collega"] --> TUTM(["Tutorial corto + scambi di prova"]) --> GAME(["Minigioco"]) --> RES["Risultato · Riprova, Nuovo giocatore, Classifica, Menu"]
  RES -->|Riprova| GAME
  RES -->|Classifica| CL
  RES -->|Menu| MENU

  FP -->|"Gioca o «Sono pronto»"| TRIAL
  FINE -.->|"FIERA: Prossimo giocatore"| FP
```

### 2.2 Albero della navigazione

Profondità contata in pagine da attraversare dopo il menu principale. «(campo)» vuol dire che si esce dal menu, si
gioca qualcosa e si rientra nel menu.

```
Menu principale (0)
├─ Gioca → Con chi giochi? (1)
│  ├─ Contro l'avversario → Con cosa giochi? (2) → Collega (3)
│  │     ├─ telefono → (campo) tutorial (4) → (campo) scambi di prova (5) → Pronto (6) → Partita (7)
│  │     │                                   «Riscaldati prima» → (campo) riscaldamento → Pronto (6)
│  │     │                                   «Altre impostazioni» (6, si apre sotto, la pagina scorre)
│  │     ├─ webcam  → Pronto (4) → Partita (5)
│  │     └─ mouse   → (solo con «natpf») Pronto (4) → Partita (5)
│  ├─ Sfida un amico → come sopra, con la barra dell'invito; Pronto si chiama «Sfida un amico» (6)
│  ├─ Stesso schermo → Collega i due telefoni (2) → partita da sola (3)   [Pronto (3) esiste ma si salta]
│  └─ «Hai un codice d'invito?» → pagina del Player 2 (la pagina si ricarica)
├─ Allenamento → Con cosa giochi? (1) → Collega (2) → (campo) lezione o tutorial + 11 esercizi (3) → Menu
├─ Minigiochi (1) → foglio nickname (1) → Con cosa giochi? (2) → Collega (3) → (campo) tutorial e scambi (4)
│                → minigioco (5) → Risultato (6) → Riprova · Nuovo giocatore · Classifica · Menu
├─ Classifica (1)
├─ Opzioni (1) → foglio «Calibra lo schermo» · intro
└─ «Come si gioca» (foglio, da ogni pagina; H)

Fine partita (fuori dal menu) → Menu (0) · Nuovo giocatore → foglio nome → (campo) tutorial → … ·
                                 Gioca ancora → Rivincita → Gioca → (campo) scambi → Partita
                                                          → Altre impostazioni → Pronto (6)
```

### 2.3 Vicoli ciechi, ritorni, scorciatoie e fogli sopra fogli

**Vicoli ciechi.**

- **«Accendi la webcam» senza webcam** (`g-04-collega-webcam.jpg`). «Alla partita ›» resta spento finché la webcam non
  è attiva (`stepReady`, `natpf_lobby.js:117-121`). Le sole uscite sono «Hai il telefono? Usalo come racchetta» e
  «Indietro». Mouse e tastiera non sono tra le scelte (F4).
- **Pagina Pronto con un telefono dello stesso schermo caduto.** «Gioca» è spento e Invio rimanda alla pagina dei QR
  (`natpf_lobby.js:852`).

**Ritorni incoerenti.**

- **Da «Pronto per la partita»** Esc porta, nell'ordine, a `connect`, `controller`, `mode`, `menu`: quattro Esc
  (misura `g-esc-da-pronto` in `misure-esplora.json`). Il primo ritorno è la pagina del QR anche con il telefono già
  collegato. Qui l'uscita in avanti automatica non scatta, perché vale solo «non tornando indietro»
  (`natpf_lobby.js:669-670`).
- **Da Pausa → Aiuto** la pausa si chiude e si apre la guida (`natpf_pause.js:56`). Chiusa la guida, il gioco riparte
  senza tornare alla pausa: la guida chiama solo `_syncPause` (`natpf_ui.js:155`). **Da Pausa → Diagnostica** invece si
  torna alla pausa (`natpf_pause.js:58`, `back: 'pause'`). Due voci della stessa pausa si comportano in due modi.
- **Da Pausa → Telefono** si apre il pannello del telefono. «Torna al campo» riporta alla partita, non alla pausa
  (`natpf_pause.js:55`).
- **Rivincita → «Altre impostazioni»** porta nel menu a tappe: la barra «1 2 3 4» mostra tre tappe fatte
  (`g-26-rivincita-altre-impostazioni.jpg`). Da lì «Indietro» non torna alla rivincita ma a «Collega».
- **Fine di Allenamento, minigioco e partita.** Tre finali diversi:
  - Allenamento: si torna al menu con una riga di risultato (`natpf_lobby.js:1045`);
  - minigioco: pagina Risultato con 4 pulsanti (`g-13`);
  - partita: card sopra il campo (`g-24`).

**Scorciatoie.**

- **Scritte nella riga dei tasti**: H (guida), F (schermo intero), Esc (indietro o pausa), Invio, frecce
  (`natpf_lobby.js:722`).
- **Non scritte da nessuna parte**: Backspace (indietro), V (visuale), C (camera), R (moviola) (`game_engine.js:682-688`),
  e la parola «natpf» (mouse e tastiera).
- **Sul telefono**: «Sono pronto» fa partire la partita senza toccare il computer. In fiera è la strada principale.
- **Nell'indirizzo**: `?intro=0`, `?edizione=`, `?area=x,y,…` (citato nelle Opzioni online, `index.html:617`),
  `?trailer=0`.

**Fogli sopra fogli.**

- In partita: scena → HUD → card di fine partita → Rivincita (4 strati).
- In pausa: campo → pausa → foglio dello staff (fiera).
- La guida può stare sopra la pagina Pronto o sopra il campo.
- Nello stesso schermo il tutorial del Player 2 copre la scheda del Player 2 nella pagina dei QR
  (`stesso-13-pc-p1-pronto.jpg`).

## 3. Percorsi per persona

**Come si contano.** Un'**azione** è un clic, un tasto o un tocco, ognuno vale 1. Inquadrare il QR e aprire il link
contano uno ciascuno. I gesti fatti con il telefono non si contano. Una **decisione** è una scelta tra due o più opzioni
che la pagina chiede o mette in vista.

**«Visto»** vuol dire misurato nel gioco vivo con la prova `natpf-flusso-tocchi.mjs` (telefoni simulati, gesti
sintetici) o con `esplora.mjs`.

### Tabella riassuntiva

| Persona | Visto o dedotto | Azioni fino al primo punto | Decisioni | Schermate e stati attraversati | Fino alla fine partita |
|---|---|---|---|---|---|
| (a) online, prima volta, con il telefono | **visto** (`tocchi-singolo.log`) | **9**: 5 sul computer, 4 sul telefono | 2 obbligatorie (modalità tra 3, racchetta tra 2); 4 gruppi in vista sulla pagina Pronto (età 3, campo 4, personaggio 20, «Altre impostazioni» con 4-5 righe), più «Riscaldati prima» o «Gioca», più il nome sul telefono | **9**: intro, menu, modalità, racchetta, collega, campo-tutorial, campo-scambi, Pronto, conto | +0 azioni (1 game di base, poi la card) |
| (b1) senza telefono, con la webcam | **dedotto** (nessuna webcam qui; visto solo lo stato senza webcam) | **6**: intro, Gioca, Contro l'avversario, Webcam, «Consenti» del browser, Gioca | come (a) sulla pagina Pronto | 6: intro, menu, modalità, racchetta, webcam, Pronto, poi il campo **senza tutorial** | +0 |
| (b2) senza telefono né webcam | **visto** (`g-03`, `g-18`…`g-20`) | **impossibile** senza sapere «natpf»; con la parola: 7 azioni più 5 tasti | — | — | — |
| (c) torna e vuole subito una partita | **dedotto** dal codice | **9**, come (a): nessun passo si risparmia | come (a) | 9 come (a): intro di nuovo, QR nuovo, tutorial di nuovo, scambi di prova di nuovo | — |
| (c') stessa persona, seconda partita di fila | **visto** con il mouse (`g-24`, `g-25`); scambi di prova **dedotti** | 2: «Gioca ancora», «Gioca» | 1 (età, già segnata) | card, Rivincita, campo-scambi 10-20 s (solo con il telefono), conto | — |
| (d) due persone, stesso schermo | **visto** (`tocchi-stesso.log`) | **11**: 3 sul computer, 8 sui due telefoni | nomi, «Due telefoni / Una webcam», mano ×2, fascia ×2, tutte nella pagina dei QR; **campo, personaggio e durata non offerti** | 6: intro, menu, modalità, due telefoni con i tutorial nelle due metà, conto, scambi (16,6 s) | +0 |
| (e) sfida in rete con un amico | **visto** (`tocchi-1v1.log`) | **14** su 4 dispositivi: host 5, Player 2 2, telefoni 7; più copiare e mandare il link, fuori dal gioco | host come (a); Player 2: racchetta e visuale; il Player 2 **non sceglie** campo né personaggio | host 8, Player 2 3 (foglio, pannello del telefono, attesa) | +0 |
| (f) bambino alla fiera con l'operatore | **visto** (`tocchi-fiera.log`) | per visitatore **1-2 clic** dello staff più **2 tocchi** (nome o «Salta», «Sono pronto»); 0 QR | 1 (Bambino, Ragazzo o Adulto) | 4: pagina della fiera, conto «Allenati», scambi (19 s), conto, partita | card, classifica 8 s, «Prossimo giocatore» |
| (g1) solo allenarsi | **dedotto**; visto l'avvio (`g-14`) | 3 sul computer, 3-4 sul telefono, poi 11 esercizi in campo | 1 (racchetta) | menu, racchetta, collega, campo (tutorial completo o lezione, 11 esercizi), menu | — |
| (g2) un minigioco | **dedotto**; visto fino alla racchetta (`g-09`…`g-11`) | **9-10** (Minigiochi, tessera, Ospite o nome con «Avanti», Smartphone, 4 tocchi sul telefono) | 3 (gioco, nome o Ospite, racchetta) | 8: menu, Minigiochi, nome, racchetta, collega, tutorial, scambi, minigioco, poi Risultato | Risultato con 4 azioni |
| (h) cambiare un'impostazione | **visto** (`g-07`, `g-08`, `g-06`, `g-21`) | vedi sotto | — | — | — |

### (a) Chi apre il gioco online per la prima volta, con il telefono

Visto in `tocchi-singolo.log` e nelle schermate `singolo-*`. Sequenza:

1. tasto dell'intro;
2. «Gioca»;
3. «Contro l'avversario»;
4. «Smartphone»;
5. QR sul telefono;
6. link;
7. «Attiva i sensori»;
8. si entra in campo da soli: tutorial di 5 schede, chiuso con «Tutto chiaro, ho capito» sul telefono;
9. conto e scambi di prova;
10. di nuovo nel menu, pagina «Pronto per la partita» («Il gioco impara dai tuoi primi colpi · Scegli la partita e
    premi «Gioca»», `singolo-15`);
11. «Gioca»;
12. conto «Preparati» e primo punto.

Il primo punto arriva **0,1 s** dopo «Gioca» (registro).

Che cosa si nota:

- Le scelte che danno forma alla partita (età, campo, personaggio, durata) arrivano **dopo** aver già giocato in campo.
- Mentre il computer mostra «Gioca», il telefono chiede il nome: c'è la pillola «Telefono: scrive il nome» in basso. Le
  azioni principali sono due, su due dispositivi.

### (b) Stessa persona senza telefono

- **Webcam** (dedotto da `natpf_lobby.js:86-93` e `:126`). La webcam passa direttamente alla pagina Pronto: niente
  tutorial, niente scambi. Chi gioca con la webcam per la prima volta non vede mai come si colpisce, salvo aprire «Come
  si gioca» da solo.
- **Nessuna webcam o permesso negato** (visto, `g-04`): vicolo cieco.
- **Mouse e tastiera**: nascosti. Compaiono solo scrivendo «natpf» nel menu (`natpf_ui.js:528-537`), e nessun testo lo
  dice. Visto: dopo la parola compare la tessera (`g-18`) e la partita parte (`g-20`).

### (c) Chi torna e vuole subito una partita

Dedotto dal codice:

- il telefono ha un indirizzo nuovo a ogni caricamento (`site/js/tennis/link.js:101`, `newSessionId`): **QR da rifare**;
- il tutorial «visto» vive solo in memoria (`natpf_phone_racket.js:999`): **tutorial di nuovo**;
- gli scambi di prova valgono per ogni partita (`natpf_trial.js:48-49`, con «Giocando» fisso nel generico:
  `natpf_trial_learn.js:47` e `:59`): **scambi di nuovo**;
- l'intro si rivede a ogni sessione del browser (`natpf_intro.js:123`);
- il menu riparte sempre da «menu» (`natpf_lobby.js:131`) e non ha «Continua» né «Gioca di nuovo come l'ultima volta».

Si ricordano invece la racchetta scelta (`natpf_ui.js:118`), la mano, il campo, il personaggio, la durata, la visuale e
i volumi. **Risultato: gli stessi 9 passi della prima volta.**

### (d) Due persone sullo stesso schermo

Visto (`tocchi-stesso.log`, `stesso-*`):

- sul computer: tasto, «Gioca», «Stesso schermo»;
- ogni telefono: QR, link, «Attiva i sensori», «Tutto chiaro»;
- poi il conto parte da solo e, dopo 16,6 s di scambi di prova, il primo punto.

La pagina «Pronto per la partita» (campo, personaggio, durata) non si vede: la tappa «3» della barra non si raggiunge.
Lo conferma `docs/b64/ridondanze.md`: «"Pronto per la partita" è facoltativa e quasi nessuno la vede». Nomi, mani e fasce
stanno invece accanto ai QR (`stesso-05`).

### (e) Sfida in rete con un amico

Visto (`tocchi-1v1.log`, `1v1-*`).

- **Host**: come (a), con la barra dell'invito (codice, link, «Copia link») dalla pagina della racchetta in poi
  (`1v1-05`). La pagina Pronto si chiama «Sfida un amico» (`1v1-23`).
- **Player 2**: apre il link e trova il foglio «Sei il Player 2» con Racchetta e **Visuale** (`1v1-16`). «Collega il
  telefono ›» apre il **pannello del telefono** a 5 tappe (`1v1-18`), che è un altro componente rispetto alla pagina
  «Collega» dell'host. Il Player 2 non ha tutorial: lo dice `PROJECT_MEMORY.md:265`, «la sfida tra due computer non si
  sviluppa». Non sceglie il personaggio: il suo ritratto è «dalla parte dell'avversario» (`natpf_lobby.js:596`).
- La partita parte solo con il «Gioca» dell'host.
- Totale **14 azioni su 4 dispositivi**, più mandare il link fuori dal gioco.

### (f) Un bambino alla fiera con l'operatore

Visto (`tocchi-fiera.log`). Il telefono dello stand è già pronto: lo staff lo prepara una volta, e questo non si conta.
Per ogni visitatore:

- «Prossimo giocatore» (dal secondo in poi);
- «Chi gioca: Bambino» (solo se non è Adulto);
- sul telefono, nome o «Salta», poi «Sono pronto»;
- 19,3-19,4 s di scambi di prova, poi la partita.

Al massimo **2 clic e 2 tocchi**, nessun QR, nessun tutorial, sempre la stessa pagina (16/16 verifiche della prova). È il
percorso più corto e più chiaro del gioco (vedi F22).

### (g) Chi vuole solo allenarsi o fare un minigioco

**Allenamento** (dedotto; visto l'avvio):

- la barra mostra «Racchetta · Collega · Allenamento» (misura `g-allenamento`);
- in campo: con il telefono il tutorial completo di 11 schede, con webcam o mouse la lezione (presa, orientamento,
  mano, posizione: `natpf_training.js:245`); poi 11 esercizi (`natpf_training.js`, `DRILLS`);
- alla fine si torna al menu con una riga di risultato.

**Minigioco** (visto fino alla racchetta, poi dedotto):

- Minigiochi → tessera → foglio «Il tuo nickname» (per la classifica del giorno) o «Gioca come Ospite» → «Con cosa
  giochi?» → Collega → tutorial e scambi di prova → minigioco → Risultato con 4 pulsanti (`g-13`).
- La barra delle tappe dice «Sfida · Racchetta · Collega · In campo» (misura `g-dopo-ospite`).

### (h) Chi vuole cambiare un'impostazione

Visto. Dove si trova ogni cosa (tabella completa in §4, F8):

- **Prima persona.** Non è più nelle Opzioni (B64). Sta nella pagina Pronto → «Altre impostazioni», che si raggiunge
  solo dopo aver collegato il telefono e fatto il campo (`stepReady`, `natpf_lobby.js:117-121`). In alternativa: Pausa
  → Visuale, oppure il tasto V, che nessuno dice. La guida dice «Visuale: nel menu o con V» (`natpf_onboarding.js:27`):
  nel menu non c'è.
- **Partita al meglio di 3.** Solo in Pronto → «Altre impostazioni», cioè 6 pagine dopo il menu e dopo il campo. Non è
  nelle Opzioni né nella pausa.
- **Volume**: nelle Opzioni e nella Pausa. **Musica sì o no**: solo nella Pausa.
- **Mancino**: in 7 posti (vedi F8).
- **Lingua inglese**: solo sul telefono. Menu e pagine restano in italiano (B72, 19/11).

## 4. Problemi

Gravità: **alta** = blocca o allunga molto il compito principale; **media** = confonde o fa perdere tempo;
**bassa** = rifinitura. Prodotto: per chi vale. Il lavoro di riprogettazione è per l'ONLINE; i problemi della FIERA si
segnalano e basta.

### F1 · Le scelte della partita arrivano dopo il campo: menu → campo → menu → campo · ONLINE · alta

- **Dove**: percorso (a), pagina «Pronto per la partita».
- **Prova**: `tocchi-singolo.log` (9 azioni, prima della scelta della partita si è già in campo due volte: tutorial e
  scambi); schermate `singolo-12` (campo) → `singolo-15` (di nuovo nel menu) → `singolo-16` (di nuovo in campo).
  `natpf_lobby.js:990-1014` (`_pageTrial` con `toPage: true`). La barra delle tappe dice «Modalità · Racchetta ·
  Collega · Partita» ma tra la 3 e la 4 ci sono due stati in campo che la barra non nomina.
- **Causa**: tutorial e scambi di prova sono infilati come tappe del menu, invece di essere l'inizio della partita.
  Decisione dell'utente del 13/11 (B35: «appena fatti gli scambi di calibrazione è partita subito la partita», senza poter
  scegliere): presa per lo stand, vale anche online. Secondo TasteSkill i blocchi con l'azione vanno in alto: qui la
  scelta della partita, che decide che cosa si gioca, arriva per ultima.

### F2 · Chi torna rifà tutto: intro, QR, tutorial, scambi di prova · ONLINE · alta

- **Dove**: percorso (c).
- **Prova**: `site/js/tennis/link.js:101` (id di sessione nuovo a ogni caricamento: QR nuovo);
  `natpf_phone_racket.js:999` (tutorial visto solo in memoria); `natpf_trial.js:48-49` e `natpf_trial_learn.js:47`, `:59`
  (scambi a ogni partita, valore fisso nel generico); `natpf_intro.js:123` (intro a ogni sessione);
  `natpf_lobby.js:131` (si parte sempre da «menu»). Conteggio: 9 azioni sia la prima volta sia le volte dopo.
- **Causa**: il modello è «ogni partita è un visitatore nuovo con un telefono dello stand». Online non c'è un'identità
  del giocatore né un telefono ricordato. Manca una voce «Continua» o «Gioca subito» con le ultime scelte: TasteSkill
  chiede il compito più frequente a un clic, qui è a 9 azioni.

### F3 · Scambi di prova prima di ogni partita, anche per la stessa persona · ONLINE · alta

- **Dove**: rivincita, «Gioca ancora», seconda partita; stesso schermo.
- **Prova**: `natpf_ui.js:196-205` (commento «molte persone, un telefono: come dal B28 a ogni partita»);
  `natpf_rematch.js:9`; durate misurate: 16,6 s nello stesso schermo (`tocchi-stesso.log`), 19,3-19,4 s in fiera
  (`tocchi-fiera.log`).
- **Causa**: «Calibrazione: Giocando» è una regola dello stand. Nel generico le regolazioni dello staff sono valori fissi:
  decisione dell'utente del 23/11 (B79). In fiera è giusto (persona nuova a ogni partita). Online ripete 10-20 s alla
  stessa persona.

### F4 · Senza telefono e senza webcam non si gioca; mouse e tastiera solo con una parola segreta · ONLINE · alta

- **Dove**: «Con cosa giochi?», «Accendi la webcam».
- **Prova**: `g-03-racchetta.jpg` (2 tessere: Smartphone e Webcam); `g-04-collega-webcam.jpg` («Nessuna webcam trovata»,
  «Alla partita ›» spento); `natpf_ui.js:534-537` (tessera del mouse nascosta senza `testInput`); `natpf_lobby.js:900`
  (parola «natpf»); `g-18-racchetta-con-mouse.jpg` (la terza tessera compare solo dopo la parola).
- **Causa**: scelta della fiera, dove il mouse era nascosto per i visitatori (`docs/NATPF_TENNIS_MVP.md:324`), portata
  online senza cambiarla. Chi prova il gioco dal browser di un portatile senza webcam, o nega il permesso, non ha un modo
  visibile di giocare.

### F5 · Chi gioca con la webcam non vede mai come si colpisce prima della partita · ENTRAMBI · media

- **Dove**: percorso (b1).
- **Prova**: `natpf_lobby.js:86-93` (`connectTarget`: con una racchetta diversa dal telefono la destinazione è
  `'match'`); `natpf_lobby.js:941-975` (`startWarmup`: tutorial in campo solo per il telefono); `natpf_training.js:245`
  (la lezione per la webcam c'è solo nell'Allenamento).
- **Causa**: decisione dell'utente dell'08/11 (B16: «con la webcam … subito "Partita"»). Supera la risposta del 04/11
  (punto 6: «per la webcam una versione breve senza il 3D del telefono», `PIANO_LAVORI.md` §3).

### F6 · Stesso schermo: la pagina delle scelte si salta; fasce, mani e nomi stanno accanto ai QR · ONLINE · alta

- **Dove**: percorso (d), «Collega i due telefoni».
- **Prova**: `tocchi-stesso.log` (3 azioni sul computer, nessuna visita alla pagina «Partita»);
  `stesso-05-pc-collega-due.jpg`; `docs/b64/ridondanze.md` («quasi nessuno la vede»); `natpf_lobby.js:71-78` (la tappa
  «Partita» c'è nella barra ma non si raggiunge).
- **Causa**: partenza automatica con il conto di 3 s nella pagina «Collega» (B9, 05/11), pensata per lo stand senza
  operatore al computer. La pagina dei QR risponde a 5 domande insieme (chi, che mano, che età, come, telefoni pronti?).
  In due a casa non si scelgono campo, personaggio né durata.

### F7 · Livelli: tre vocabolari per la stessa cosa · ENTRAMBI · media

- **Dove**: «Con chi giochi?», «Pronto per la partita», «Altre impostazioni», fine partita, classifica.
- **Prova**: la tessera «Contro l'avversario» promette «facile, esperto o Leggenda» (`index.html:442`). La pagina chiede
  l'età «Bambino · Ragazzo · Adulto» (`g-05`). «Esperto · Leggenda» sono nascosti in «Livelli per esperti» (`g-06`). La
  fine partita dice «Fine partita · Livello Evento» (`g-24`) e «Prossima volta prova il livello Facile»
  (`fiera-05-pc-fiera-fine-partita.jpg`). La classifica dice «Bambini ×1 · Facile ×1,1 · Evento ×1,4» (`g-12`).
- **Causa**: «Chi gioca» (B18.2) è uno strato sopra i livelli del motore (bambini, casual, evento, pro, leggenda), e i
  nomi interni («Evento», «Facile») escono nelle pagine dopo. Chi sceglie «Ragazzo» si sente dire «livello Facile»;
  «Evento» non vuol dire niente online.

### F8 · Impostazioni sparse: 9 posti, la mano in 7 · ENTRAMBI (pesa sull'ONLINE) · alta

- **Dove**: tutto il gioco.
- **Prova**, posti dove si regola qualcosa:

  | Posto | Che cosa | Prova |
  |---|---|---|
  | Opzioni | schermo, area, puntatore, mano, segnale, scia, «movimenti come nel video», rimbalzo, volumi, «telefono» | `g-07`, `g-08`, `index.html:494-632` |
  | Con cosa giochi? | racchetta, **mano** | `g-03`, `index.html:636-643` |
  | Collega (webcam) | movimento «Automatico · Segui il corpo» | `g-04`, `index.html:734` |
  | Collega i due telefoni | nomi, telefoni o webcam, **mano ×2**, fascia ×2 | `stesso-05`, `index.html:674-716` |
  | Pronto + Altre impostazioni | età, campo, personaggio, livelli per esperti, formato, durata, chi batte, visuale | `g-06`, `index.html:795-893` |
  | Pausa | musica, voce, visuale, schermo, movimento, telefono, aiuto, diagnostica, 3 volumi | `g-21`, `index.html:1113-1135` |
  | Pannello del telefono | conferma, rifai i gesti, inverti direzioni, salta impugnatura, ricalibra, calibra con i gesti, salta la calibrazione, scollega | `index.html:1058-1066` |
  | Telefono | **mano**, lingua, movimento «Naturale · Corto», «solo mentre tengo premuto», ricalibra, ricollega, scollega | `racchetta.html:195-240` |
  | Foglio del Player 2 | racchetta, visuale | `1v1-16` |

  La mano è anche nel foglio «Come ti chiami?» (`g-28`, `index.html:211`), nella lezione dell'Allenamento
  (`index.html:1207`) e nella pagina della fiera (`f-05`).
- **Causa**: ogni blocco ha messo la sua scelta dove serviva in quel momento. Le Opzioni non contengono le scelte di
  partita e contengono quelle dello stand. Il B64 ha tolto alcuni doppioni. Per la mano: decisione dell'utente del 17/11
  (B64: «la mano resta com'è»).

### F9 · Opzioni e Pausa online con voci da stand e da sviluppatore · ONLINE · media

- **Dove**: Opzioni, Pausa.
- **Prova**:
  - «Area: Intero · Ledwall 2×2 · Ledwall 3×2», «Calibra lo schermo…» (`index.html:512-523`);
  - «Puntatore: Normale · Grande» (`:532`);
  - nota «Area in pixel esatti: ?area=x,y,larghezza,altezza nell'indirizzo» (`:617`);
  - «Movimenti come nel video», un rimando al trailer della fiera (`:574`);
  - «Telefono: Rivedi l'intro» (`:614`);
  - in Pausa «Diagnostica · Registra la sessione» (`:1127`, `g-21`).

  A 1280×720 le Opzioni sono alte 948 px in un riquadro di 564 px: 384 px e 5 controlli sotto il bordo, senza un segno
  che la pagina scorre (`misure-esplora.json`, `g-options`).
- **Causa**: le Opzioni e la Pausa sono quelle della fiera. Il pacchetto generico spegne il pannello dello stand
  (`stand: false`) ma non tocca queste righe.

### F10 · Due «Come si gioca» diversi e la presa spiegata in 6 posti con 3 disegni · ENTRAMBI · media

- **Dove**: guida, tutorial in campo, pagina Collega, pannello del telefono, pagina dei due telefoni, lezione
  dell'Allenamento.
- **Prova**:
  - `g-15` «Guida · Passo 1 di 6 · Come si gioca», figura «di lato / di fronte»;
  - `singolo-09` «Come si gioca · 1/5 · Presa a racchetta», foto più figura 3D;
  - `singolo-06`, terzo passo «Tieni il telefono come un manico» con la foto;
  - `g-23`, `1v1-18`: pannello con la figura disegnata;
  - `stesso-05`: una riga di testo sulla presa;
  - `natpf_training.js:48-49`: lezione «Presa · Orientamento e mano».
- **Causa**: ogni blocco ha aggiunto la sua spiegazione (B4, B9, B15, B16, B17) e nessuno ha tolto la vecchia. Lo stesso
  titolo «Come si gioca» copre due contenuti diversi: 6 passi nella guida, 5 o 11 schede nel tutorial.

### F11 · Due modi diversi di collegare il telefono · ENTRAMBI · media

- **Dove**: pagina «Collega il telefono» e pannello del telefono.
- **Prova**: la pagina ha 3 passi e una foto (`singolo-06`, `index.html:647-668`). Il pannello ha 5 tappe («1 Collega ·
  2 Impugna · 3 Prova · 4 Verifica · 5 Pronto») e una figura (`g-23`, `1v1-18`, `index.html:1035-1069`). Il pannello
  compare:
  - per il Player 2;
  - da Pausa → Telefono;
  - quando si preme «Gioca» con il telefono non pronto (`natpf_ui.js:595`);
  - dopo 20 s di telefono perso (`natpf_phone_watch.js:195`).

  Le 5 tappe del pannello parlano di una calibrazione con i gesti che nel generico non si fa più: lì vale «Giocando».
- **Causa**: il pannello è del flusso di prima (calibrazione a tappe). La pagina Collega è del menu a tappe (B15-B16).

### F12 · Lo stato del telefono si dice in quattro forme diverse · ENTRAMBI · media

- **Dove**: pagina Pronto, campo.
- **Prova**:
  - pillola «Telefono: telefono scollegato» nel piede (`g-06`, `f-02`);
  - riga «Telefono da ricollegare: con «Gioca» compare il QR» (`f-02`);
  - riquadro in campo «Telefono di nuovo pronto · Si riprende tra 2…» (`singolo-12`);
  - pannello con il QR dopo 20 s (`natpf_ui.js:755-770`);
  - in più gli avvisi brevi sullo schermo del telefono (`natpf_ui.js:700-704`).

  Nella pagina della fiera ci sono anche «Telefono 1 da abbinare» e «Telefoni dello stand ›» (`f-05`).
- **Causa**: ogni caso è stato sistemato da un blocco diverso (B9, B41.5, B45.1). Manca un solo posto, sempre uguale,
  per «il tuo telefono». Il pallino della pagina Pronto è di stato (rosso), ma prima del collegamento non è un errore
  (già in `docs/b84/critica.md` §8 per i colori; qui conta che la stessa informazione è in quattro posti).

### F13 · «Indietro» non torna dove ci si aspetta · ENTRAMBI · media

- **Dove**: Pronto, Pausa, Rivincita.
- **Prova**: da Pronto, Esc porta a «Collega» (con il QR) → «Con cosa giochi?» → «Con chi giochi?» → menu: 4 passi
  (misura `g-esc-da-pronto`, `natpf_lobby.js:101-107`). Pausa → Aiuto non torna alla pausa, Pausa → Diagnostica sì
  (`natpf_pause.js:55-58`, `natpf_ui.js:155`). Rivincita → «Altre impostazioni» porta nel menu a tappe e da lì
  «Indietro» va a «Collega» (`g-26`).
- **Causa**: il menu è una fila di tappe (un wizard) e «Indietro» va sempre alla tappa prima, anche quando si è entrati a
  metà (dalla rivincita, dopo il campo). TasteSkill chiede che «indietro» riporti dove si era.

### F14 · La barra delle tappe compare dove non c'è un percorso · ONLINE · bassa

- **Dove**: Minigiochi, Classifica, Risultato.
- **Prova**: `g-09`, `g-12`, `g-13` mostrano «1 — 2 — 3 — 4» senza nomi e senza una tappa accesa. La barra ha 3, 4 o 5
  tappe secondo la racchetta e la calibrazione (`natpf_lobby.js:71-78`). Nello stesso schermo la tappa 3 non si
  raggiunge (F6). Con il telefono tra le tappe 3 e 4 ci sono due stati in campo che la barra non nomina (F1).
- **Causa**: la barra si disegna in ogni pagina del menu con la modalità del momento (`paint`, `natpf_lobby.js:703-709`).

### F15 · Fine partita online con le azioni dello stand · ONLINE · media

- **Dove**: card di fine partita.
- **Prova**: «Nuovo giocatore» (`g-24`) apre «Come ti chiami?» e azzera nome, mano, calibrazione e tutorial
  (`g-28`, `natpf_new_player.js:5-27`). «1° posto nella classifica di oggi» viene da una classifica che vive su un solo
  computer e si azzera ogni giorno (`g-12`, `natpf_ui.js:350-372`). «MVP della partita» compare in una partita da soli
  (`g-24`).
- **Causa**: la fine partita è quella della fiera (B18, B33, B40). Il generico non la cambia. A casa la persona che ha
  giocato è sempre la stessa: «Nuovo giocatore» e la classifica del giorno non rispondono a una domanda sua.

### F16 · «Gioca ancora» non rigioca: apre un'altra scelta · ENTRAMBI · bassa

- **Dove**: fine partita → Rivincita.
- **Prova**: `g-25` («Rivincita · Chi gioca?», tre tessere, Indietro · Altre impostazioni · Gioca); `natpf_ui.js:200-205`.
  Servono 2 clic più gli scambi di prova (F3) per la stessa partita.
- **Causa**: richiesta dell'utente del 14/11 (B47: scegliere il livello dopo la rivincita, in modalità fiera). Online lo
  stesso giocatore rigioca quasi sempre allo stesso livello.

### F17 · Sfida in rete: il Player 2 è un ospite di seconda classe · ONLINE · media

- **Dove**: percorso (e).
- **Prova**: `tocchi-1v1.log` (14 azioni su 4 dispositivi). Il foglio del Player 2 ha la Visuale (`1v1-16`), l'host no:
  per lui è in «Altre impostazioni». Il Player 2 non ha tutorial (`PROJECT_MEMORY.md:265`) e non sceglie il
  personaggio (`natpf_lobby.js:596`, `1v1-23` «Player 2 pronto ✓» sotto il personaggio deciso dall'host). Usa il
  pannello del telefono a 5 tappe e non la pagina Collega (F11). Il codice d'invito si scrive in «Gioca → Con chi
  giochi?» (`g-02`).
- **Causa**: decisione dell'utente del 04/11 (`PIANO_LAVORI.md` §3, punto 10: «niente 1v1 tra due PC» allo stand), da
  cui «la sfida tra due computer non si sviluppa». Per l'online invece è una funzione principale
  (`PRODOTTI_FIERA_E_ONLINE.md` §1: «Online · sfida un amico tra due computer · sì»).

### F18 · Il gioco aperto dal telefono non dice di aprirlo sul computer · ONLINE · media

- **Dove**: link del gioco aperto da uno smartphone.
- **Prova**: `g-29-gioco-aperto-sul-telefono.jpg` (390×844): menu tagliato («COME SI G…»), nessun avviso (misura
  `g-mobile`: `avviso: null`). L'avviso c'è solo per il link d'invito (`natpf_versus_ui.js:23`, `onPhone`).
- **Causa**: online il link si condivide di solito in una chat sul telefono, e chi lo apre lì non sa che il telefono
  serve come racchetta e che il gioco va aperto sul computer.

### F19 · Scorciatoie nascoste e rimandi sbagliati · ENTRAMBI · bassa

- **Prova**: V, C, R e Backspace non sono scritti da nessuna parte (`game_engine.js:682-688`, riga dei tasti
  `natpf_lobby.js:722`). La guida dice «Visuale: nel menu o con V» (`natpf_onboarding.js:27`), ma nel menu la visuale non
  c'è dal B64. «natpf» non è scritto da nessuna parte (F4).
- **Causa**: scorciatoie del motore di prima, testi non aggiornati dopo il B64.

### F20 · Nomi delle voci che non dicono dove portano · ENTRAMBI · media

- **Prova**:
  - «Gioca» nel menu porta a una scelta, non a una partita, e il suo sottotitolo «Avversario · Sfida un amico» non dice
    «Stesso schermo» (`g-01`);
  - «Avanti ›» nella pagina della racchetta, dove la tessera va già avanti da sola (`g-03`, `natpf_lobby.js:221`);
  - «In campo ›» porta al tutorial e agli scambi di prova, non alla partita (`singolo-06`);
  - «Riscaldati prima» compare subito dopo gli scambi di prova, che sono già un riscaldamento (`singolo-15`);
  - «Movimenti come nel video» (`g-08`);
  - «Telefono: Dimentica pallonetto e palla corta imparati · Rivedi l'intro», due azioni che non c'entrano tra loro
    (`g-08`);
  - «Segnale del momento giusto: Di base» (`g-07`);
  - tre «Movimento» con tre significati: webcam «Automatico · Segui il corpo» (`g-04`), telefono «Naturale · Corto»
    (`racchetta.html:217`), Opzioni «Movimenti come nel video» (`g-08`).
- **Causa**: etichette scritte dal punto di vista di chi ha fatto la funzione (nomi dei blocchi, della fiera, del
  trailer), non della domanda di chi gioca.

### F21 · Il menu principale mette sullo stesso piano cose di peso diverso · ONLINE · media

- **Dove**: menu, «Con chi giochi?».
- **Prova**: `g-01`.
  - «Gioca» apre 3 modalità.
  - Allenamento e Minigiochi stanno allo stesso livello, ma passano dalle stesse pagine di racchetta e collegamento.
  - «Classifica» è una voce del menu principale: online mostra solo le partite di questo computer di oggi
    («Ancora nessuna partita oggi», `g-12`).
  - Il codice d'invito sta in fondo a «Con chi giochi?» (`g-02`).
  - Il titolo a sinistra ripete la voce scelta («GIOCA» due volte, `g-01`; già in `docs/b84/critica.md` §9).
- **Causa**: menu disegnato per lo stand (classifica per i visitatori, voci uguali per tutti), con il modello «un menu da
  console dei primi anni 2000» (commento in `index.html:411`).

### F22 · La fiera ha già una pagina unica, l'online ha 4-5 tappe · ENTRAMBI · media (è un'opportunità)

- **Prova**: la pagina della fiera (`f-05`, `f-06`) mette in una sola schermata modalità (1 o 2), mano, chi gioca, stato
  dei telefoni, personaggi, «Altre impostazioni» e Gioca: 15 controlli, nessuna scroll (misura `f-fiera`).
  Per visitatore servono 1-2 clic e 2 tocchi (`tocchi-fiera.log`). L'online per la stessa partita passa da 4 pagine più
  due stati in campo (F1) e 9 azioni.
- **Causa**: la pagina della fiera (B41.5, 13/11) è nata dopo il menu a tappe e solo per lo stand. La struttura migliore
  del gioco oggi non è nel prodotto che si sta riprogettando.

### F23 · «Pronto per la partita» è la pagina più carica · ONLINE · media

- **Dove**: pagina Pronto.
- **Prova**: 35 controlli (22 in vista) e 51 scritte; con «Altre impostazioni» aperte 44 controlli e 798 px in un
  riquadro di 558 px (misure `g-match`, `g-match-altre`). In basso quattro cose: «Indietro», la pillola del telefono,
  «Riscaldati prima», «Gioca». In parallelo il telefono chiede il nome e poi «Sono pronto» (`singolo-15`,
  `natpf_ready_go.js:1-30`).
  Per confronto: menu 7 controlli, «Con chi giochi?» 8, pagina della fiera 15.
- **Causa**: la pagina ha raccolto le richieste di sette blocchi (B15 altre impostazioni, B18.2 chi gioca, B35 scambi
  prima, B41.6 «Sono pronto», B54 nome sul telefono, B81 campi, B83 personaggi). Secondo TasteSkill la domanda della
  pagina dovrebbe essere una («si parte?»); oggi sono cinque, con lo stesso peso.

### F24 · Il nome si chiede in quattro modi, e per la partita online lo chiede il telefono · ENTRAMBI · bassa

- **Prova**:
  - foglio «Il tuo nickname · Classifica del giorno» (minigiochi, `g-10`);
  - foglio «Come ti chiami? · Nuovo giocatore» con la mano (`g-28`);
  - campi di testo «Player 1 / Player 2» nella pagina dei due telefoni (`stesso-05`);
  - telefono «Come ti chiami?» prima di «Sono pronto» (`racchetta.html:223-228`, `singolo-15` «Telefono: scrive il
    nome»).

  Nella partita normale online il computer non chiede il nome (tabellone «TU», `singolo-17`), ma il telefono sì.
- **Causa**: B38 (14/11), B54 (16/11) e B18 (10/11) fatti per la fiera, in posti diversi.

### F25 · Allenamento e minigiochi ripetono tutto il collegamento e finiscono in tre modi diversi · ENTRAMBI · bassa

- **Prova**:
  - Allenamento: «Racchetta · Collega · Allenamento», poi fine con una riga nel menu (`natpf_lobby.js:1031-1047`).
  - Minigioco: «Sfida · Racchetta · Collega · In campo», poi la pagina Risultato con 4 pulsanti, tra cui «Nuovo
    giocatore» (`g-13`).
  - Partita: card sopra il campo (`g-24`).

  Allenamento e minigiochi non portano alla partita: chi si è appena allenato torna al menu e rifà «Gioca → Contro
  l'avversario → …».
- **Causa**: ogni modalità ha la sua fine, fatta in tempi diversi (Allenamento dal B9, minigiochi dal B18, card dal B40).

## 5. Cosa funziona e va tenuto

- **La pagina della fiera** (F22): una schermata, scelte già segnate, partenza dal telefono. È il modello più vicino a
  una buona architettura.
- **Partenza automatica quando il telefono è pronto** (`autoAdvance`): non serve un clic in più dopo il QR.
- **«Sono pronto» sul telefono**: chi tiene la racchetta in mano fa partire la partita senza tornare al computer.
- **Pausa con il campo fermo e il punto rigiocato** quando il telefono cade (`natpf_phone_watch.js`): la logica è buona.
  Va solo detta in un posto solo (F12).
- **«Torna al menu» con il secondo clic** (`g-22`): protegge la partita da un clic sbagliato.
- **Scelte ricordate**: racchetta, mano, campo, personaggio, durata, visuale, volumi.

## 6. Note per chi riprogetta (non sono soluzioni, sono vincoli trovati)

1. Online la persona è quasi sempre la stessa. Le regole «visitatore nuovo» (scambi di prova a ogni partita, «Nuovo
   giocatore», classifica del giorno, tutorial a ogni caricamento) vanno decise di nuovo per l'online, non ereditate.
   Sono decisioni dell'utente prese per la fiera (B28, B35, B47, B54, B79).
2. Il collegamento del telefono online non si ricorda tra un caricamento e l'altro (`link.js:101`). Ogni proposta di
   «Gioca subito» deve fare i conti con il QR. Si può solo accorciare la strada fino al QR, oppure ricordare
   l'abbinamento come fa già il telefono dello stand.
3. Le scelte di partita oggi si vedono solo dopo il collegamento (`stepReady`). Spostarle prima del QR cambia l'ordine e
   non tocca il riconoscimento dei gesti.
4. La fiera ha regole sue (operatore, ledwall, bambini a 2-4 m). La struttura nuova dell'online non deve rompere la
   pagina della fiera, che oggi funziona (16/16 verifiche).
