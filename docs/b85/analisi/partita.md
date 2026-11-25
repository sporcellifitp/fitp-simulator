# Esperienza in partita e intorno alla partita · Tennis Simulator (ONLINE) e NATPF Simulator (FIERA)

B85 · 25/11/2026 · sola lettura sul repository (ramo `natpf-simulator`, ultimo commit `d483f8b`). Immagini in
`img/partita/` (1280×720 salvo dove scritto), script e dati in `lavoro-partita/`.

Le altre analisi del B85 coprono menu, flussi e gerarchia delle pagine (`flussi.md`, `gerarchia.md`, `contenuti.md`).
Qui si guarda **la partita**: quello che vede chi gioca dal primo servizio all'ultima palla, e quello che succede subito
prima e subito dopo. Dove un problema è già in un'altra analisi lo cito con la sua sigla (F, G, C) e aggiungo solo la
parte della partita.

## 0. Come è stato fatto

**Gioco vivo**, edizione generica (ONLINE), vite sulla porta 3750, un browser alla volta. Quattro script miei in
`lavoro-partita/`:

| Script | Cosa fa | Schermate |
|---|---|---|
| `cpu.mjs` | Partita «Al meglio di 3» contro l'avversario, livello Adulto, mouse e tastiera della modalità prova, giocatore simulato (come `b84/vetrina.mjs`). Disegno acceso. Pausa, guida dalla pausa. | `a*.jpg` |
| `telefono.mjs` | **Telefono simulato**: pagina vera del telefono con eventi di movimento sintetici, server dei collegamenti locale (passi presi da `tools/e2e/natpf-scambi-di-prova.mjs` e `natpf-phone-keep.mjs`). Menu → Gioca → Contro l'avversario → Smartphone → tutorial in campo → scambi di prova → «Pronto per la partita» → Gioca → conto → partita da 1 game. Il servizio lo batte il motore; negli scambi colpisce il gesto del telefono. Poi schermo del telefono spento e riacceso, poi pagina del telefono chiusa. | `b*.jpg` (computer), `t*.jpg` (telefono) |
| `fine.mjs` | Partita da 1 game (la durata di base) partita da «Gioca» della pagina vera, disegno spento tranne per le schermate: **i tempi qui sono veri**. Fine partita, Rivincita, Nuovo giocatore, Classifica. | `f*.jpg` |
| `altre.mjs` | Minigiochi (Target Rush, Combo, Precision), Allenamento, Stesso schermo. | `c*.jpg`, `d*.jpg`, `e*.jpg` |

Ogni script registra una **linea del tempo**: ogni scritta che compare o sparisce, con testo e riquadro, e ogni cambio di
fase del motore (`lavoro-partita/linea-*.json`). Le misure dei riquadri e delle taglie sono in `misure-*.json`. Durante
una schermata i timer della pagina sono fermi con il motore, così le scritte che durano meno di un secondo restano in
vista (`comune.mjs`, `FREEZE_TIMERS`).

**Limiti, da sapere per leggere il resto.**

- Con il disegno acceso (Swiftshader, senza GPU) il tempo del gioco scorre circa 7 volte più lento dell'orologio: in
  `cpu.mjs` i tempi in secondi non valgono. Le durate le prendo dal codice o da `fine.mjs` (disegno spento, tempo vero).
- Giocatore simulato: colpisce con un errore di tempo casuale (0,09 s) e non sposta il personaggio (lo sposta il gioco,
  come con il telefono). Gioca meglio di una persona: scambi fino a 31 colpi.
- Telefono simulato: nessuna persona, nessun tempo di reazione. L'avviso rosso «Lo schermo può spegnersi» sul telefono e
  il velo «Lo schermo del telefono potrebbe spegnersi» sul computer (`b02`) vengono dal browser di prova senza blocco
  dello schermo: non li conto come problemi.
- Nei minigiochi il giocatore simulato non ha colpito (0 punti): le schermate mostrano l'HUD e il risultato, non i colpi.
- Stesso schermo senza telefoni: la scritta «Marco · Telefono in pausa» (`e2`) viene dalla prova.
- **Non provato**: telefono vero, webcam, rete vera, ledwall, Windows, voce e suoni.
- FIERA: non l'ho giocata (il compito è l'online). Il codice della partita è comune: per ogni problema scrivo se vale
  anche lì, e quando lo deduco dal codice lo dico.

**Visto** = misurato nel gioco o nelle schermate. **Dedotto** = letto nel codice.

### TasteSkill in questa analisi

TasteSkill (`b85/taste/regole-gioco.md`, con `app-screens.md`, `critique.md`, `tells.md`) è scritto per schermate di
app. La partita non è una schermata ferma: è una sequenza di momenti. Ho applicato il metodo **a ogni momento** come se
fosse una schermata.

- **«Name the screen's one question»** (`app-screens.md` §2.2): ogni momento ha la sua domanda («Tocca a me?»,
  «Quando colpisco?», «Com'è andato il colpo?», «Perché ho perso il punto?», «E adesso?»). La cosa più grande deve
  rispondere a quella domanda. È la colonna «Domanda» del §2 e la prova di P1 e P2.
- **«Name the screen's one finding … next to the action it drives»**: il fatto che conta adesso sta dove si guarda,
  accanto all'azione. In partita chi gioca guarda **la palla e il proprio personaggio**: è la misura delle distanze del
  §3 (annotata-colpo).
- **«A fact shown twice is one variable»** e il tell «Avvisi doppi … un fatto, un posto»: l'esito del colpo è detto in
  due posti, i numeri della schermata finale due volte, il motivo del punto in due versioni diverse (P1, P2, P12).
- **«Show the evidence beside the answer»**: «Punto dell'avversario» senza il perché vicino non insegna niente (P2, P4).
- **«The most frequent job is one click away»**: il compito più frequente dopo una partita è giocarne un'altra. Conto i
  passi e i secondi (§4, P9).
- **Stati onesti**: lo zero si scrive zero, non «Bravo!» (P13). L'errore sta nel blocco che fallisce e dice cosa fare,
  con un'azione sola e coerente (P8).
- **Soglie misurabili** della nostra lista: nulla da leggere sotto 2,6 cqh; misure in cqh/cqw (P10).
- **Critica in giri** (`critique.md`): il formato «GIRO» del §6, per tre momenti.

## 1. In breve

1. **Il gioco dice bene chi ha vinto, male perché.** Dopo il punto la scritta più grande (76 px, 79 % della larghezza)
   dice chi ha vinto il punto, cosa che il tabellone e la voce dicono già. Il perché sta in una fascia di 15 px per 1,65 s.
   Nel singolo il perché può anche **contraddire** l'etichetta del gesto: «Vincente dell'avversario» sopra, «Troppo tardi»
   sotto (P2).
2. **L'esito del colpo è lontano e piccolo.** Dopo ogni colpo «Perfetto / Anticipo / Ritardo» compare nell'angolo in
   basso a sinistra, a 756 px dalla palla, a 16,8 px per 0,9 s. Con il telefono lo stesso esito compare anche in basso al
   centro (P1).
3. **Online l'avversario non serve mai.** «Batte per primo: Avversario / Sorteggio» viene ignorato: in tutti i 18 punti
   registrati ha servito sempre chi gioca. È la regola dello stand (decisione dell'utente del 14/11), senza modo di cambiarla
   nell'online (P3).
4. **Il consiglio per migliorare c'è nel codice ma non si vede.** La schermata finale calcola «Aspetta un attimo la
   palla: tanti colpi in anticipo» e non lo mostra; mostra «Prossima volta prova il livello Facile» (P4).
5. **Pausa e guida riprendono a scambio in corso.** Chiusa la pausa o la guida aperta dalla pausa, la palla riparte in
   volo, senza conto alla rovescia. Per il telefono che si ferma invece c'è il conto e il punto si rigioca. Il telefono
   non ha un pulsante di pausa (P6).
6. **La preparazione pesa quanto la partita.** Con il telefono, da «Tutto chiaro» al primo servizio servono 28,8 s anche
   senza nessuna esitazione; la partita di base (1 game) dura 1–2 minuti. La rivincita aggiunge una scelta e rifà gli
   scambi di prova (P9).
7. **Il segnale del momento giusto ha tre forme** (anello sulla palla, scritta in alto, pillola «Ora!» nell'angolo
   nell'allenamento) ed è spento proprio al livello di mezzo, «Ragazzo» (P5).
8. **Le scritte della partita sono in px fissi**: esito, etichetta del gesto, motivo del punto, avvisi. A 1080p il
   motivo del punto è 1,4 cqh, sotto la soglia di 2,6 (P10).

## 2. I momenti della partita: domanda, cosa serve, cosa si vede

Domanda scritta come chi gioca, a 2–3 m dallo schermo, con il telefono in mano.

| Momento | Domanda | Cosa serve | Cosa si vede (visto) | Giudizio |
|---|---|---|---|---|
| Prima della partita (telefono) | «Sono pronto? Quando si comincia?» | Uno stato del telefono, un conto, chi serve | Tutorial in campo (`b01`), conto «Preparati» (`b02`), scambi di prova con «Colpisci la palla» 54 px (`b03`), pagina «Pronto per la partita» (`b05`), conto di 3 s e tendina «Si gioca» (`b06`) | Troppi passaggi in fila (P9). Il conto prima degli scambi può partire come «Telefono di nuovo pronto · Si riprende tra 3…» (`b02`, P8) |
| Inizio partita | «Chi serve? Si comincia?» | Chi serve, il punteggio a zero | «Si gioca» 76 px sopra la rete (`a15-…-2`), casella «Al servizio» sopra il personaggio | Bene. Chi serve è sempre chi gioca (P3) |
| Prima del tuo servizio | «Tocca a me? Cosa faccio?» | Che tocca a te, il gesto del lancio | «Al servizio» (14 px) e l'icona del telefono che sale (`a02`); dopo 3 s un alone giallo attorno a tutto lo schermo (`a03`); durante il lancio «Aspetta che salga… / Colpisci quando la palla è in alto» e poi «Colpisci!» in alto al centro (`a04`) | Ben fatto: la risposta sta vicino a chi batte e cresce se si aspetta. L'icona mostra un telefono anche con mouse e tastiera (modalità prova, `a02`) |
| Prima del servizio dell'avversario | «Dove arriva? Mi preparo?» | Che serve l'altro | **Non succede mai online** (P3) | — |
| Durante lo scambio | «Quando colpisco?» | Il tempo giusto, sulla palla | Anello bianco che si stringe sulla palla e diventa verde (`a05`, `a06`); nelle prime 3 palle la scritta «Colpisci quando il cerchio diventa verde» in alto al centro, a 309 px dalla palla | L'anello è nel posto giusto. È spento con «Ragazzo» (P5) |
| Al colpo | «Com'è andato il colpo?» | Un voto e, se va male, cosa cambiare | Anello colorato dove atterrerà la palla, lampo sulla racchetta, scritta in basso a sinistra «Anticipo · 96 km/h» (`a07-…-2`); con il telefono anche l'etichetta «Rovescio · Tagliato · Anticipo» in basso al centro (`b08-…-1`) | Il voto c'è, ma lontano dagli occhi e in due posti (P1) |
| Colpo dell'avversario | «Che colpo arriva?» | Il tipo di palla, sulla palla | «Palla corta dell'avversario» 13 px in basso a destra (`a07-…-5`) | Lontano dalla palla, si legge quando è passata (P11) |
| Scambio lungo | — | — | «Scambio caldo · colpo 20», 21, 22… in alto al centro, cambia a ogni colpo (linea `a`: colpi 20→26) | Una cifra che cambia mentre si guarda la palla (P11) |
| Dopo il punto | «Chi ha vinto e perché?» | Il perché, vicino al punteggio | «PUNTO DELL'AVVERSARIO» 76 px; sotto «Palla non presa · 15-15» 15 px (`a09-…-1`) | La risposta grande è quella che serve meno (P2) |
| Prima del servizio dopo un punto | «Come siamo messi?» | Il punteggio | Tabellone in alto a sinistra (cifre 23 px); «Palla game», «Palla match» 76 px (`a10`) | Bene. «Palla match» sparisce al lancio (0,6 s dopo, linea `f`) |
| Fine game | «Di chi è il game?» | Chi, e il conto dei game | «GAME TUO · Game 1-0» (`a13-…-1`) | Bene |
| Fine partita | «Chi ha vinto? E adesso?» | Il risultato, un consiglio, «Rigioca» | Scritta «Partita dell'avversario · Game 0-1» (`f01`), dopo 2,4 s la schermata finale (`f02`) | Il consiglio non c'è (P4); «Rivincita» apre un'altra scelta (P9) |

## 3. Gerarchia del feedback

### 3.1 Tutte le scritte della partita

Misure a 1280×720 (cqh = 7,2 px), dal gioco (`misure-*.json`) e dal CSS. «Fissa» = taglia in px che non cresce con lo
schermo.

| Scritta | Dove | Taglia a 720p | A 1080p | Quanto dura | Fonte |
|---|---|---|---|---|---|
| Tabellone (cifre / «1 GAME») | alto a sinistra | 23,3 / 12 px | 3,2 cqh | sempre | già in G19 e B84 |
| «Al servizio» | sopra chi batte | 14 px | fissa | finché non lancia | `natpf-hud.css` |
| «Aspetta che salga…» / «Colpisci!» | alto al centro | 45 / 21 px | cresce (cqh) | il lancio | `natpf-ui.css:2001` |
| «Colpisci quando il cerchio diventa verde» | alto al centro | 18,6 px | 27,8 px | prime 3 palle | `natpf_timing_cue.js:45` |
| **Esito del colpo** «Perfetto · 96 km/h» | basso a sinistra | **16,8 + 10,1 px** | 25,3 + 15,2 px (2,3 / 1,4 cqh) | **0,9 s** (errore 0,7 s) | `natpf-ui.css:1639-1643`, `natpf_shot_feedback.js:120` |
| **Etichetta del gesto** (solo telefono) | basso al centro | 22 / 18 / 13 px | **fissa** (1,2 cqh la riga) | 1,6 s | `natpf-hud.css:1555-1578`, `natpf_gesture_hud.js:11` |
| Colpo dell'avversario «Palla corta dell'avversario» | basso a destra | 13,1 px | 1,8 cqh | 0,9 s | `natpf_shot_feedback.js` (`cpuPopupPlace`) |
| Potenza / Energia / «Stanco!» | basso a sinistra | 13 px | 1,8 cqh | sempre (Potenza 1,8 s dopo il colpo) | `natpf_power_hud.js:15` |
| «Scambio caldo · colpo N» | alto al centro | 14,4 px | 2 cqh | dal 20° colpo | `natpf-ui.css:1978` |
| **Chi vince il punto** | centro, sopra la rete | **76 px** | 76 px | 1,65 s (0,5–2,15 s) | `natpf-hud.css:299-330` |
| **Perché** (fascia sotto) | centro | **15 px** | **fissa** (1,4 cqh) | 1,65 s | `natpf-hud.css:356-363` |
| Avviso del telefono (pausa) | alto al centro | 15,8 px | 22 px al massimo | finché dura | `natpf-ui.css:894` |
| Avviso breve («il punto si rigioca») | basso al centro | 15 px | **fissa** | pochi secondi | `natpf-ui.css:922` |

**Strizzando gli occhi** (TasteSkill, critica 2) in partita restano due masse: il tabellone in alto a sinistra e, dopo il
punto, la grande scritta al centro. Tutto quello che spiega il gioco (esito, gesto, motivo) è sotto le due masse.

### 3.2 Al colpo: tre posti, nessuno dove si guarda

![dove compare il feedback di un colpo](img/partita/annotata-colpo.jpg)

`annotata-colpo.jpg` (da `b08-dopo-gesto-2.jpg`, telefono simulato). Il cerchio rosso è la palla sulla racchetta, dove
chi gioca guarda nell'istante del colpo.

- **Visto**: nello stesso istante ci sono quattro scritte in tre punti dello schermo: «Colpisci quando il cerchio
  diventa verde» (alto, 309 px dalla palla), «Perfetto · Tagliato · 60 km/h» (basso a sinistra, 756 px), «Rovescio ·
  Tagliato · Perfetto» (basso al centro, 340 px), più le barre Potenza ed Energia.
- **Visto**: l'esito è detto **due volte** con parole diverse: «Perfetto · Tagliato» e «Tagliato · Perfetto»
  (`b08-…-2`), «Anticipo · Tagliato · in allungo · 80 km/h» e «Rovescio · Tagliato · Anticipo» (`b08-…-1`).
- **Dedotto**: le due scritte vengono da due moduli che non si parlano: `natpf_shot_feedback.js` (esito, B10: spostato
  nell'angolo perché nel doppio copriva il campo) e `natpf_gesture_hud.js` (gesto letto e applicato). Nessuno dei due è
  vicino alla palla. L'unica cosa vicino alla palla è l'anello a terra, che dice il colore ma non le parole.
- Con mouse e tastiera c'è solo l'angolo in basso a sinistra (`a07-…-2`: «Anticipo 96 km/h», 112×39 px).

### 3.3 Dopo il punto: la cosa grande risponde alla domanda sbagliata

![chi vince grande, perché piccolo e in disaccordo](img/partita/annotata-punto-perso.jpg)

`annotata-punto-perso.jpg` (da `b09-punto-1.jpg`).

- **Visto**: «PUNTO DELL'AVVERSARIO» 76 px, 1010 px di larghezza (79 % dello schermo), sopra la rete e il campo
  dell'avversario. Il punteggio è già cambiato nel tabellone e la voce lo dice.
- **Visto**: il perché è nella fascia di 15 px: «Vincente dell'avversario · 0-15». Nello stesso istante l'etichetta del
  gesto dice «Rovescio · Tagliato · **Troppo tardi**». Le due spiegazioni non sono d'accordo: per il gioco ha vinto
  l'avversario con un colpo bello, per l'etichetta chi gioca è arrivato tardi.
- **Visto**: secondo caso (`b09-punto-2`): fascia «Errore dell'avversario: palla fuori» e etichetta «Rovescio · Tagliato
  · **nessuna palla da colpire**».
- **Dedotto**: il motore sa che il punto è finito con un colpo a vuoto (`game_engine.js:3723`, `whiff`), ma
  `pointCall` lo usa solo nello stesso schermo (`natpf_point_call.js:44-48`: «Colpo a vuoto di Marco»). Contro
  l'avversario il motivo resta «Vincente» o «Palla non presa» (`natpf_point_call.js:33-40`).

### 3.4 Dopo un errore: il perché sparisce prima di poterlo leggere

**Dedotto dal codice** (tempi del motore, confermati dalla linea del tempo di `fine.mjs`, che gira a tempo vero):

| t (s) | Cosa succede | Fonte |
|---|---|---|
| 0 | La palla tocca terra fuori. Compare «Fuori · troppo presto» nell'angolo in basso a sinistra (0,7 s), anello rosso, vibrazione del telefono, voce «Out» | `natpf_shot_feedback.js:258`, B37 |
| 0,5 | Scritta del punto «Punto dell'avversario · Errore tuo: palla fuori · 15-30» | `natpf_point_call.js:135` |
| 0,7 | Sparisce «Fuori · troppo presto»: **l'unico posto che diceva «troppo presto»** | `POPUP_MS.miss` |
| 2,15 | Posizione di servizio: la scritta del punto sparisce (dura 1,65 s, non 1,8) | `game_engine.js:3307`, `:1415` |

Linea `f` (tempo vero): fine punto 22,90 s → scritta 23,41 s → via 25,05 s. Il motivo del tempo («troppo presto») e il
risultato («punto dell'avversario») stanno insieme sullo schermo 0,2 s.

### 3.5 Telefono fermo o scollegato

| Caso | Visto | Commento |
|---|---|---|
| Schermo del telefono spento a metà scambio | Pausa subito. Riquadro in alto: «Telefono in pausa · Schermo del telefono spento da 2 s: riaccendi lo schermo e tocca la pagina del gioco, si riprende da solo.» e il pulsante giallo «Ricollega il telefono» (`b10`) | Il testo dice «si riprende da solo», il pulsante pieno chiede di fare qualcosa, sul computer, lontano da chi ha il telefono |
| Schermo riacceso | Per un attimo «Il telefono non manda più il movimento: sul telefono tocca «Riattiva i sensori»» (`b11`, transitorio con il telefono simulato), poi «Telefono di nuovo pronto · Si riprende tra 3…», poi l'avviso «Il telefono si era fermato: il punto si rigioca» (`b12`, 15 px) | Comportamento giusto (punto rigiocato). Avviso piccolo |
| Pagina del telefono chiusa | «Telefono 1 scollegato · si ricollega da solo · Senza segnale da 13 s…» (`b13`) | «Telefono 1» in una partita da soli. La pagina chiusa non torna da sola |
| Dopo 20 s | Si apre il pannello pieno «Collega il telefono» con 5 tappe (Collega, Impugna, Prova, Verifica, Pronto) sopra la partita; sotto resta il riquadro «si ricollega da solo» (`b14`, `misure-b`) | Due istruzioni diverse insieme; un percorso a 5 tappe per rimettere in gioco lo stesso telefono |

## 4. Ritmo

### 4.1 Dall'ingresso alla prima palla (telefono simulato, `misure-b-telefono.json`)

| Da → a | Secondi | Note |
|---|---|---|
| Menu → QR in vista | 1,1 | tre clic (Gioca, Contro l'avversario, Smartphone) |
| QR → telefono collegato | 0,4 | il telefono simulato non deve inquadrare nulla |
| Tutorial in campo → «Tutto chiaro» | 0 | tocco immediato del telefono simulato |
| «Tutto chiaro» → prima palla degli scambi di prova | **6,3** | conto «Telefono di nuovo pronto», conto «Preparati», «Allenati un po'!» (`b02`) |
| Scambi di prova | **17,3** | il telefono simulato colpisce ogni palla |
| Pagina «Pronto per la partita» → «Gioca» | 2,1 | lo script clicca subito; una persona legge 7 blocchi (G7) |
| «Gioca» → al servizio | **3,0** | conto grande di 3 s e tendina «Si gioca» (`b06`) |
| **Totale da «Tutto chiaro» al primo servizio** | **28,8** | senza nessun tempo umano di lettura o di scelta |

La partita di base è **1 game** (`index.html`, `data-games="1"` selezionato; `misure-f`: «1 game»). Con il giocatore
simulato, che tiene scambi lunghi (fino a 31 colpi), 1 game è durato 105,8 s (6 punti) e 72,8 s (4 punti) a tempo vero
(linea `f`). Con persone vere gli scambi sono più corti: **la preparazione dura un terzo o metà della partita**.

### 4.2 Tra un punto e l'altro

Linea `f` (tempo vero): fine punto → posizione di servizio **1,65 s** sempre (`game_engine.js:3307`, 2,15 s dal punto
meno 0,5 s di attesa della scritta). Poi tocca a chi gioca lanciare. È un ritmo buono: nessun tempo morto tra i punti.
Le scritte «Palla match» compaiono qui e spariscono al lancio (0,6 s con il giocatore simulato).

### 4.3 Dalla fine alla partita dopo

| Passo | Secondi o clic | Fonte |
|---|---|---|
| Ultima palla → scritta «Partita dell'avversario» | 0,5 s | `natpf_point_call.js:135` |
| Scritta → schermata finale | 1,8 s dopo la scritta nel codice (linea `f`: 1,9 s, cioè 2,4 s dall'ultima palla); per 0,7 s scritta e schermata insieme | `game_engine.js:3688-3700` |
| «Rivincita» | 1 clic → si apre «Rivincita · Chi gioca?» (`f04`) | B47 (decisione dell'utente del 14/11, per la fiera) |
| «Gioca» | 1 clic | `natpf_rematch.js:117` |
| Con il telefono: scambi di prova di nuovo, poi conto di 3 s | circa 20 s (**dedotto**: `natpf_rematch.js:137` chiama `trial.start` se dovuti; B28: «a ogni partita si riparte da capo») | F3 |
| Con mouse e tastiera | partita subito (`f05`, 0,06 s) | — |

Dalla schermata finale alla prossima prima palla: **2 clic e circa 23 s** con il telefono (dedotto), per la stessa
persona appena uscita da una partita. Il nome del pulsante cambia con il risultato: «Gioca ancora» se vinci, «Rivincita»
se perdi (`natpf_match_stats.js:316`), ma fa la stessa cosa (F16).

## 5. Pausa e uscite

**Visto** (`a16-pausa.jpg`): occhiello «Partita in pausa», titolo «Pausa», tre cursori del volume, sette tessere (Musica,
Voce, Visuale, Schermo, Moviola, Aiuto, Diagnostica), «Torna al menu» e «Riprendi ›». La gerarchia (cursori più forti di
«Riprendi») è già in G8 e C9; qui guardo che cosa si può fare e i rischi.

| Domanda di chi mette in pausa | C'è? | Prova |
|---|---|---|
| «Come siamo messi?» | **No**: il tabellone resta sotto il velo sfocato, non si legge | `a16` |
| «Riprendo» | Sì, «Riprendi ›» o Esc | `natpf_lobby.js:893` |
| «Riprendo con calma» (conto alla rovescia) | **No**: la palla riparte in volo | `natpf_ui.js:290-298`; P6 |
| «Ricomincio la partita» | **No** | `index.html:1118-1131` |
| «Cambio livello / tolgo il segnale» | No (solo dal menu) | — |
| «Come si gioca?» | Sì, ma chiude la pausa (P6) | `natpf_pause.js:56`, `a17`, `a18` |
| «Il telefono non va» | Sì, «Telefono · Ricalibra» (solo con il telefono): apre il pannello del telefono, da lì «Ricalibra» rifà gli scambi di prova e rigioca il punto | `natpf_pause.js:55` |
| «Esco» | «Torna al menu», con un secondo clic di conferma («Sicuro? Clicca ancora», 5 s) | `natpf_confirm.js:10` |
| «Registra la sessione» | Sì, «Diagnostica» anche online | F9 |
| Mettere in pausa **dal telefono** | **No**: la pagina del telefono non ha un pulsante di pausa | `racchetta.html`: pulsanti Ricalibra, Ricollega, Scollega, Rivincita… |

**Rischi di uscire per sbaglio.** «Torna al menu» della pausa vuole due clic: bene. «Menu» della schermata finale è un clic,
ma lì la partita è finita: va bene. Il rischio vero è l'opposto: **riprendere per sbaglio**. Esc apre e chiude la pausa
(`natpf_lobby.js:893`): un secondo Esc riparte a scambio in corso.

**Dedotto**: online, se si cambia scheda del browser durante la partita, il gioco si ferma (il browser sospende il
disegno) e riparte appena si torna, a scambio in corso. Non c'è un gestore `visibilitychange` per la partita (`grep`:
solo `natpf_wake_lock.js`). Non l'ho provato.

## 6. Critica in giri (formato TasteSkill)

```
GIRO 1 · Scambio, al colpo (telefono) · 1280×720 · b08-dopo-gesto-2
Visto in un secondo: il campo, il personaggio, la palla. Poi tre scritte in tre angoli diversi.
Domanda del momento: «Com'è andato il colpo?» · Risponde la cosa più grande? no (l'anello a terra dice il colore;
  le parole sono a 340 e 756 px dalla palla, 16,8 px e 22/13 px)
Compito più frequente: colpire la prossima palla · passi: 0 (giusto)
Volto / elemento solo nostro: l'etichetta del gesto letto dal telefono (basso al centro): è l'unica cosa che parla del
  telefono-racchetta, ed è fissa in px
Tre problemi:
1. L'esito è detto due volte, in due posti, con due ordini di parole → un solo esito, vicino al personaggio.
2. La scritta dell'esito è nell'angolo opposto alla palla → dove si guarda.
3. La scritta delle prime palle sta in alto, lontana dall'anello che spiega → vicino all'anello.

GIRO 1 · Dopo il punto perso · 1280×720 · b09-punto-1
Visto in un secondo: «PUNTO DELL'AVVERSARIO» rosa, larga quasi tutto lo schermo.
Domanda del momento: «Perché ho perso il punto?» · Risponde la cosa più grande? no (dice chi, che il tabellone dice già)
Compito più frequente: rifare il servizio meglio · passi: 0
Volto / elemento solo nostro: nessuno (la stessa scritta di un qualunque gioco sportivo)
Tre problemi:
1. Il perché è 15 px per 1,65 s → il perché diventa la riga grande.
2. Fascia e etichetta dicono due motivi diversi («Vincente dell'avversario» / «Troppo tardi») → un motivo solo.
3. Il motivo del tempo («troppo presto») sparisce 0,2 s dopo che arriva la scritta grande → restano insieme.

GIRO 1 · Fine partita persa · 1280×720 · f02-schermata-finale
Visto in un secondo: «Bella sfida, Ada!» 100 px, la card del personaggio, tre riquadri di numeri.
Domanda: «Chi ha vinto? E adesso?» · Risponde la cosa più grande? a metà («Bella sfida» dice che hai perso solo
  nella riga sotto, 20 px: «Ha vinto l'avversario questa volta»)
Compito più frequente: rigiocare · passi: 2 clic (Rivincita → Gioca) + scambi di prova con il telefono
Volto / elemento solo nostro: il ritratto del personaggio scelto
Tre problemi:
1. Il consiglio che il gioco ha calcolato non c'è → «Aspetta un attimo la palla» al posto del livello più facile.
2. Ogni numero è scritto due volte (trofeo e riquadro) → una volta.
3. «Rivincita» non fa giocare → un clic, la stessa partita.
```

## 7. Problemi

Sigle P. Ogni problema: dove, prova (visto / dedotto), causa strutturale. Le schermate sono in `img/partita/`.

### P1 · L'esito del colpo è lontano dalla palla, piccolo e detto due volte · ENTRAMBI · alta

- **Dove**: partita, a ogni colpo di chi gioca.
- **Prova (visto)**: `annotata-colpo.jpg`: esito nell'angolo in basso a sinistra a **756 px** dalla palla, 16,8 px
  (2,3 cqh) con la riga sotto a 10,1 px (1,4 cqh), per **0,9 s** (0,7 s se è un errore). Con il telefono, nello stesso
  istante, l'etichetta del gesto in basso al centro (340 px dalla palla) dice di nuovo l'esito: «Tagliato · Perfetto»
  (`b08-…-2`), «Tagliato · Anticipo» (`b08-…-1`). A 1080p le due scritte restano sotto la soglia (2,3 e 1,2 cqh).
- **Prova (codice)**: `natpf-ui.css:1639-1643` (`#timing-popup.anchored`, nell'angolo), `natpf_shot_feedback.js:120`
  (`POPUP_MS` 900/700 ms), `natpf-hud.css:1555-1578` (etichetta in px fissi 22/18/13), `natpf_gesture_hud.js:11`
  (1,6 s).
- **Causa**: il feedback del colpo è diviso in due moduli che nascono in tempi diversi (B10 esito, poi etichetta del
  gesto) e non hanno un posto comune. Il B10 ha tolto la scritta da sopra il personaggio perché nel doppio copriva il
  campo; è finita nell'angolo, fuori dallo sguardo. Nessuna regola dice «il feedback del colpo sta dove si guarda».
- **FIERA**: stesso codice; sul ledwall a 2–4 m 16,8 px non si leggono.

### P2 · Dopo il punto la cosa più grande dice chi ha vinto; il perché è piccolo e può contraddire l'etichetta del gesto · ENTRAMBI · alta

- **Dove**: fine di ogni punto.
- **Prova (visto)**: `annotata-punto-perso.jpg`: «Punto dell'avversario» 76 px, 1010 px di larghezza; il perché 15 px
  per 1,65 s. Il perché della fascia e quello dell'etichetta non coincidono: «Vincente dell'avversario» con «Troppo
  tardi» (`b09-punto-1`), «Errore dell'avversario: palla fuori» con «nessuna palla da colpire» (`b09-punto-2`). Nella prima
  partita di `fine.mjs` (linea `f`) i 4 punti persi dicono «Palla non presa» (tre volte), senza dire se il colpo è
  arrivato presto, tardi o non è arrivato, e niente l'ultimo («Partita dell'avversario · Game 0-1»).
- **Prova (codice)**: `natpf_point_call.js:44-56`: il colpo a vuoto (`whiff`) cambia il motivo solo nello stesso
  schermo; contro l'avversario resta `REASON` (`:33-40`). `game_engine.js:3723` lo passa comunque. La fascia è 15 px
  fissi (`natpf-hud.css:363`). Il tempo del colpo («troppo presto») vive solo nella scritta dell'esito, che sparisce a
  0,7 s, mentre la scritta del punto arriva a 0,5 s (§3.4).
- **Causa**: il risultato del punto viene dal motore (chi ha toccato per ultimo e dove), la spiegazione del gesto da un
  altro modulo, e nessuno compone una frase sola «hai perso il punto perché…». La scritta grande è nata come
  sovrimpressione televisiva (`natpf-hud.css`, «sovrimpressione televisiva»): racconta la partita a chi guarda, non
  insegna a chi gioca.
- **FIERA**: identico (codice comune).

### P3 · Online l'avversario non serve mai e la scelta «Batte per primo» non vale · ONLINE · alta

- **Dove**: tutte le partite contro l'avversario nell'edizione generica.
- **Prova (visto)**: linee `a` e `f`: 18 punti in tre partite (8 + 6 + 4), `srv:player` a ogni servizio, anche nel secondo game
  (`linea-a-tutto.json`: «0-0 g1-0 srv:player»). La regola di cattura «servizio dell'avversario» di `cpu.mjs` non è mai
  scattata.
- **Prova (codice)**: `natpf_battuta.js:19` (`SERVE_RULE_DEFAULT = 'fissa'`), `:63-67` (`matchServe`: contro l'avversario
  `fairServer` dà sempre `'player'`); la pagina «Altre impostazioni» offre «Batte per primo: Tu · Avversario · Sorteggio»
  (`index.html:878-885`). Nel generico la scelta dello staff non si legge (`memoriaStand`, B79.9): non c'è modo di
  cambiare.
- **Causa**: **decisione dell'utente del 14/11** (B47: «ha più senso lasciare la battuta ad un solo giocatore … perché
  la gente non lo capisce»), pensata per lo stand, ereditata dall'online come valore fisso. A casa chi gioca non impara
  mai a rispondere al servizio e la partita perde metà del tennis; il menu promette una scelta che il gioco ignora.
- **FIERA**: lì è voluto.

### P4 · Il gioco calcola il consiglio per migliorare e non lo mostra · ENTRAMBI · media

- **Dove**: schermata finale contro l'avversario.
- **Prova (visto)**: `f02-schermata-finale.jpg` (persa): «Ecco cosa ti è venuto meglio» e tre numeri positivi; in basso
  «Prossima volta prova il livello Facile». Nessuna frase su cosa cambiare.
- **Prova (codice)**: `natpf_match_stats.js:181-208` (`tipsOf`) calcola `fix`: «Aspetta un attimo la palla: tanti colpi in
  anticipo», «Colpisci un po' prima: tanti colpi in ritardo», «Guarda la palla fino alla racchetta: N colpi a vuoto».
  `:215` lo mette in `cols[].tips`; nessun file lo legge (`grep "\.tips"`: zero risultati). La pillola usa `cpuPill`
  (`:278-288`), che consiglia solo il livello.
- **Causa**: la schermata finale del B40 è una card «da collezione» (trofei, record, «solo positivi»: commento in
  `natpf_end_card.js:8`); il consiglio del B33 è rimasto senza posto. Il giro «sbaglio → capisco → correggo» non si
  chiude né durante (P1, P2) né dopo.
- **FIERA**: stesso codice (lì la pillola mostra la classifica).

### P5 · Il segnale del momento giusto cambia forma e posto, ed è spento al livello di mezzo · ENTRAMBI · media

- **Dove**: partita, allenamento, minigiochi.
- **Prova (visto)**: partita: anello sulla palla (`a05`, `a06`) e, nelle prime 3 palle, la scritta in alto al centro.
  Allenamento: la pillola «Aspetta» / «Ora!» nella scheda in basso a sinistra, a circa 360 px dalla palla (`d4`, `d5`),
  più l'anello. Minigiochi: anello e scritta (`c1-rush-1`).
- **Prova (codice)**: `natpf_timing_cue.js:68` (`cueDefault`: acceso con `bambini` ed `evento`, cioè Bambino e Adulto;
  spento con `casual`, cioè **Ragazzo**, «Avversario facile, per prendere confidenza»); `:70-73` mai nello stesso
  schermo; `:45` scritta solo per 3 palle a partita.
- **Causa**: il segnale è nato come aiuto per un livello (B18.2) e poi spiegato a parte (B37); l'allenamento aveva già la
  sua pillola. Non c'è una sola grammatica del «colpisci adesso». Il livello di mezzo, quello per prendere confidenza,
  è l'unico senza aiuto.

### P6 · Pausa e guida riprendono a scambio in corso; il telefono non può mettere in pausa · ENTRAMBI · alta

- **Dove**: pausa manuale (❚❚ o Esc), «Aiuto · Come si gioca» dalla pausa.
- **Prova (visto)**: `a16` (pausa a metà scambio) → `a17` (guida) → chiusa la guida, `a18` mostra la partita che corre:
  nella linea `a` la guida si chiude a 75,19 s di gioco e il punto finisce a 76,5 s, 1,3 s dopo. Non c'è un conto e non
  si torna alla pausa.
- **Prova (codice)**: `natpf_pause.js:56` (`help`: chiude la pausa e apre la guida); `natpf_ui.js:290-298`
  (`_syncPause`: finita la pausa il motore riparte, nessun conto). Per il telefono fermo invece c'è il conto di 2,4 s e
  il punto si rigioca (`natpf_phone_watch.js:16`, `natpf_ui.js:800-812`). La pagina del telefono non ha un pulsante di
  pausa (`site/tennis/racchetta.html`).
- **Causa**: due pause con regole diverse: quella del sistema (telefono, webcam) pensa al giocatore che deve tornare in
  posizione; quella manuale no. Chi gioca con il telefono a 2–3 m deve andare al computer per riprendere e tornare in
  posizione mentre la palla è già in volo.

### P7 · Nella pausa mancano le cose della partita · ONLINE · media

- **Dove**: foglio della pausa.
- **Prova (visto)**: `a16`: il tabellone resta sotto il velo sfocato e non si legge; nessun «Ricomincia», nessun livello
  o segnale; «Diagnostica · Registra la sessione» e il suggerimento «tenuto premuto 3 secondi: pannello dello stand»
  (`index.html:1112`) nell'online. Tabella del §5.
- **Causa**: la pausa raccoglie i comandi tolti dall'HUD (commento in `natpf_pause.js:1-3`: «musica, voce, visuale …
  stanno qui»): è un cassetto di impostazioni, non risponde a «come siamo messi e cosa posso fare con questa partita».
  Vedi anche G8, C9, F9 (gerarchia e voci da stand).

### P8 · Avvisi del telefono: testo e pulsante in disaccordo, numerazione da stand, un percorso di 5 tappe per ricollegare · ENTRAMBI · media

- **Dove**: partita con il telefono che si ferma o si scollega.
- **Prova (visto)**: `b10`: «si riprende da solo» con un pulsante giallo pieno «Ricollega il telefono» sul computer;
  `b13`: «Telefono 1 scollegato» in una partita da soli; `b14`: dopo 20 s il pannello pieno «Collega il telefono» con 5
  tappe si apre sopra la partita, mentre il riquadro sotto dice ancora «si ricollega da solo». `b02`: prima degli scambi
  di prova il conto «Telefono di nuovo pronto · Si riprende tra 3…» senza che nulla fosse in pausa per chi gioca
  (telefono simulato: da verificare con un telefono vero).
- **Prova (codice)**: `natpf_ui.js:886-895` (`relinkAction`, pulsante sempre presente), `natpf_phone_watch.js:195`
  (`PANEL_AFTER_MS = 20000`), `natpf_ui.js:764-767` (pannello del telefono aperto da solo), B28 «Profilo da capo e guardia
  del telefono» (`RESET_GRACE_MS` 2,5 s) in `docs/PROJECT_MEMORY.md`.
- **Causa**: l'avviso è costruito per lo stand e per lo stesso schermo (numerazione, pulsante per l'operatore), e il
  ricollegamento riusa il pannello di primo collegamento, che è una procedura guidata a tappe. Manca uno stato «stai
  tornando» unico, con un'azione sola sul telefono (TasteSkill: «l'errore sta nel blocco che fallisce, una frase, un
  Riprova»).

### P9 · La preparazione pesa quanto la partita, e la rivincita la rifà · ONLINE · alta

- **Dove**: prima della prima palla e dopo ogni partita.
- **Prova (visto)**: §4.1: da «Tutto chiaro» al primo servizio 28,8 s con un telefono simulato perfetto (6,3 s di conti,
  17,3 s di scambi di prova, 3 s di conto prima della partita). Partita di base 1 game: 72,8–105,8 s con il giocatore
  simulato. Dopo la fine: «Rivincita» → «Chi gioca?» → «Gioca» (`f04`), 2 clic.
- **Prova (codice)**: `natpf_rematch.js:117-138` (rivincita: scambi di prova se dovuti, poi conto); B28 in
  `docs/PROJECT_MEMORY.md` («A ogni partita si riparte da capo»); `natpf_prematch.js:27` (conto di 3 s);
  `natpf_prematch.js:26` («Si gioca» 1,3 s).
- **Causa**: **decisioni dell'utente** del 12/11 (B28, scambi di prova a ogni «Gioca»: allo stand cambia la persona) e
  del 14/11 (B47, livello dopo la rivincita e conto grande: per lo stand). Online la persona è la stessa: ogni partita
  costa ~23 s e 2 clic in più. Vedi F1, F3, F16 per i passi; qui la misura in secondi e il rapporto con la durata.

### P10 · Le scritte della partita sono in px fissi e sotto la soglia da 2–4 m · ENTRAMBI (FIERA peggio) · media

- **Dove**: esito, etichetta del gesto, motivo del punto, avvisi brevi, colpo dell'avversario.
- **Prova**: tabella del §3.1. Fissi: etichetta del gesto 22/18/13 px (`natpf-hud.css:1563-1578`), fascia del motivo
  15 px (`natpf-hud.css:363`), avviso breve 15 px (`natpf-ui.css:922`), «Al servizio» 14 px. A 1080p la fascia del
  motivo è 1,4 cqh e la riga dell'etichetta 1,2 cqh; la soglia della nostra lista è 2,6 cqh. Il CLAUDE.md del progetto
  chiede `cqw/cqh` per le misure legate allo schermo.
- **Causa**: le scritte nuove si sono aggiunte una alla volta, ognuna con la sua taglia; solo alcune (istruzioni del
  servizio, scritta degli scambi di prova) seguono le regole del ledwall. B84 ha già misurato tabellone ed energia; qui
  le scritte che spiegano il gioco.

### P11 · Scritte che non aiutano a giocare, nel momento sbagliato · ENTRAMBI · bassa

- **Prova (visto)**: «Palla corta dell'avversario» 13 px in basso a destra, mentre la palla è a centro campo
  (`a07-…-5`, riquadro 1024,610); «Scambio caldo · colpo 20, 21… 26» cambia a ogni colpo in alto al centro (linea `a`);
  la barra «Energia» è sempre in vista e diventa «Affaticato», «Stanco!» (`a13-…-1`, linea `a`), ma la fatica dipende
  dalla corsa del personaggio, che il gioco muove da solo (`natpf_skill.js:775-808`; `natpf_training.js:10-11`, «il
  giocatore corre da solo»): chi gioca non può farci niente.
- **Causa**: ogni regola di gioco aggiunta (B20 scambio caldo, B18 energia, B31 colpi della CPU) ha portato la sua
  scritta. TasteSkill: «un blocco senza domanda si toglie».

### P12 · Schermata finale: ogni numero due volte, il punteggio vero manca, tre nomi per il livello · ENTRAMBI · media

- **Prova (visto)**: `f02`: «20 colpi Perfetti» nel trofeo Cecchino e nel riquadro, «scambio di 24 colpi» nel trofeo
  Maratoneta e nel riquadro, «Record di oggi! 120 km/h» e il riquadro «120 km/h». `f06`: stesso schema (14, 31, 138).
  «0 game a 1» in una partita da 1 game: il punteggio dei punti (per esempio 30-40) non c'è. Livello «Evento»
  nell'occhiello e sotto il nome, «Facile» nella pillola, mentre chi gioca ha scelto «Adulto».
- **Causa**: la card del B40 e i tre riquadri del B35 convivono (commento in `natpf_end_card.js:6-7`: «I tre riquadri del
  B35 … non cambiano»). Vedi G9 (buchi e doppioni), C4 (nomi del livello), C10 («e adesso?»).

### P13 · Minigiochi e classifica a casa premiano lo zero e ripetono la stessa persona · ONLINE · bassa

- **Prova (visto)**: `c1-rush-risultato`: «Bravo, Ada! 0 punti · Record personale 0 punti · 1° posto su 1 di oggi»;
  uguale per Combo e Precision (`foglio-varie.jpg` in `lavoro-partita/`). `f08-classifica`: «Ada» al 1° e al 2° posto,
  con la formula del punteggio da sviluppatore in fondo. In gioco l'HUD del minigioco tiene sempre in vista le regole
  («Centro 50 · anello 30 · bordo 10», `c1-rush-1`).
- **Causa**: classifica del giorno e risultato pensati per lo stand (molti visitatori). A casa giocano una o due
  persone. Vedi C19, C20.

### P14 · Il tutorial in campo dell'online ha sullo sfondo il filmato della fiera · ONLINE · bassa

- **Prova (visto)**: `b01-tutorial-in-campo.jpg`: dietro la scheda «Presa a racchetta» si leggono «TORINO» e il tabellone
  «TU / CPU» (la parola «CPU» tolta dal gioco il 19/11, B72).
- **Prova (codice)**: `natpf_tutorial_bg.js:13-15`: due clip fisse `media/tutorial-sfondo-1.mp4` e `-2.mp4`, uguali in
  tutte le edizioni.
- **Causa**: lo sfondo è un video registrato nell'arena della fiera; la separazione delle edizioni (B79) non lo copre.
  Vedi C6 per la guida.

### P15 · Stesso schermo: la scritta del punto copre i due campi · ENTRAMBI · bassa

- **Prova (visto)**: `e3-stesso-schermo-punto.jpg`: «PUNTO MARCO» attraversa la linea che divide le due metà e copre la
  rete di tutti e due per 1,65 s.
- **Causa**: la scritta del punto è una sola, a tutta larghezza (`#center-banner-layer`), anche quando lo schermo è
  diviso.

## 8. Che cosa funziona e va tenuto

- **Il servizio è guidato bene**: casella «Al servizio» e icona del telefono vicino a chi batte, alone dopo 3 s,
  «Aspetta che salga… / Colpisci!» nel momento giusto (`a02`, `a03`, `a04`). È il modello di «risposta vicino all'azione»
  da estendere al resto.
- **L'anello del momento giusto sta sulla palla** (`a05`, `a06`): è l'unico feedback nel posto dove si guarda.
- **Il verdetto «Fuori» arriva quando la palla esce davvero** (B37): niente anticipi falsi.
- **Il telefono che si ferma non regala punti**: pausa subito, conto alla ripresa, punto rigiocato, avviso che lo dice
  (`b10`–`b12`).
- **Il tempo tra un punto e l'altro è giusto**: 1,65 s, nessuna schermata da chiudere.
- **«Torna al menu» vuole la conferma** e non si esce per sbaglio.
- **La schermata finale sa già che cosa dire** (`tipsOf`): basta mostrarlo.

## 9. File di questo lavoro

- Questo documento: `b85/analisi/partita.md`.
- Immagini: `b85/analisi/img/partita/` (77 file, 8,8 MB): `a*` partita con mouse e tastiera, `b*` e `t*` partita con il
  telefono simulato (computer e telefono), `f*` fine partita, `c*` minigiochi, `d*` allenamento, `e*` stesso schermo,
  `annotata-colpo.jpg`, `annotata-punto-perso.jpg`, `t-telefono-in-partita.jpg` (cinque schermate del telefono).
- Script e dati: `b85/analisi/lavoro-partita/` (`comune.mjs`, `cpu.mjs`, `telefono.mjs`, `fine.mjs`, `altre.mjs`,
  linee del tempo `linea-*.json`, misure `misure-*.json`, registri `*.log`).
