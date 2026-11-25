# Progetto della nuova struttura · Tennis Simulator, casa ed eventi

B85.2 · 25/11/2026 · ramo locale `b85-prototipo` (worktree `.claude/worktrees/b85-prototipo`, base `4958123`) ·
**solo progetto: nessuna riga di codice in questo passo.**

Questo progetto riguarda la **struttura e il comportamento**: quali schermate ci sono, in che ordine arrivano, chi le
comanda, da dove si leggono, che cosa c'è dentro e con che priorità. Vale per qualunque direzione grafica, che si sceglie
a parte (§0.3).

**Come leggere.**

- «Oggi» = numeri **visti** nella diagnosi (`diagnosi.md` §3.2, gioco vivo con il telefono simulato).
- «Stima» = calcolo mio: tempi che il gioco impone (conto 3 s, scritta «Start» 1,3 s, prova 16-22 s, tetto di 14 s
  dalla prima palla in `natpf_trial_learn.js`, `TRIAL.maxS`) più i tocchi. **Non l'ho provato**: in questo passo non ho
  aperto il gioco né un browser. Tutto ciò che dico del codice è **dedotto** dalla lettura (file e righe nel §7).
- P0 = la risposta alla domanda della schermata · P1 = serve quasi sempre · P2 = serve a volte · P3 = raro, dietro un
  gesto in più.
- «casa», «evento», «oggi» = i tre modelli d'esperienza del §4. Il generico è «casa». La fiera (`torino-2026`) resta
  «oggi», identica, finché l'utente non sceglie.
- «Spostamento» = chi gioca passa dal computer (60 cm, mouse) al campo (1,5-3 m, telefono in mano) o viceversa.

---

## 0. In breve

1. **Una pagina sola prima del campo: il campo base.** Risponde a «Con che partita gioco, e il telefono è pronto?». Le
   cose più grandi sono il blocco della racchetta (QR, telefono, webcam, mouse) e la scena (campo scelto, il proprio
   personaggio contro il rivale). Le ultime scelte sono già segnate.
2. **In campo una volta sola**: lezione corta (solo la prima volta della persona), prova (solo la prima volta della
   persona con quel telefono), un conto, partita. Niente ritorno a «Pronto per la partita».
3. **A casa conduce il telefono.** «Sono pronto» avvia, e nello stesso tocco accende i sensori. Pausa, ripresa,
   rivincita e «Cambia» anche dal telefono. Il mouse fa le stesse cose. In partita il telefono non è bloccato: la pausa
   si chiede guardando il telefono, oppure spegnendo lo schermo.
4. **Chi torna è ricordato**: la persona (nome, mano, lingua, velocità, campo, personaggio, colpo imparato) e il
   telefono (abbinamento di casa con una chiave, come i telefoni dello stand). Chi torna gioca con **1 tocco** (oggi
   10-11 azioni e 41 s). La rivincita è **1 tocco** (oggi 2 clic, 2 spostamenti, 24 s).
5. **In partita un messaggio solo** per colpo e uno per punto, vicino al proprio personaggio: chi ha fatto il punto
   (richiesta del 23/10) e perché, grandi uguali. Nel doppio niente scritte dei colpi sopra il campo (06/11).
6. **Aiuto sul tempo per chi colpisce presto**, non per livello. Consiglio di fine partita in una frase positiva (da
   confermare, §0.2).
7. **Un solo stato del telefono**, con il rimedio vero sul dispositivo che si ha in mano. Nessun pannello a 5 tappe che
   si apre da solo.
8. **Livello per velocità** (Lenta · Media · Su misura · Veloce), una sola casa delle impostazioni, un glossario per i
   due schermi, una scala in cqh per ciò che si legge dal campo.
9. **Tutto dietro voci nuove del pacchetto dell'edizione** (`esperienza`). Il generico è «casa», un pacchetto evento
   futuro sarà «evento», la fiera di Torino «oggi», identica e controllata a ogni blocco con una prova a pixel.
10. **Otto blocchi** (§6), ognuno giocabile: fondamenta, campo base, memoria, comandi dal telefono e fine partita,
    messaggi in partita, telefono che cade, livello-impostazioni-parole, telefono come primo schermo e guida senza marchi.

### 0.1 Su che cosa si basa

- **Decisioni dell'utente del 25/11** (`docs/PRODOTTI_FIERA_E_ONLINE.md` §4.2, `docs/PROJECT_MEMORY.md` §B85): campo
  base; generico per casa ed eventi, ogni pacchetto decide; a casa niente regole dello stand (prova una volta, rivincita
  subito, battuta sorteggiata, persona e telefono ricordati); a casa conduce il telefono («Sono pronto», pausa, ripresa,
  rivincita), mouse come alternativa, telefono non bloccato in partita; all'evento conduce l'operatore e ogni partita è
  una persona nuova; la fiera resta com'è.
- **Vincoli di prima che restano**: dire chi ha fatto il punto (23/10); niente scritte dei colpi sopra il campo nel
  doppio (06/11); presa a racchetta con lo schermo verso lo schermo di gioco (09/11); niente clip video generate per i
  gesti (28/10); calibrazione «Giocando» «importantissima» (19/11); «Avversario» e non «CPU» (19/11); lingua scelta sul
  telefono, computer in italiano (19/11); campi e personaggi scelti prima della partita e ricordati (24/11); «Nessuno
  abbia un vantaggio di punti» nello stesso schermo (12/11); sfida in rete «resta com'è ma non si sviluppa oltre» (04/11).
- **Metodo**: TasteSkill tradotto in `taste/regole-gioco.md` (inventario, una domanda per schermata, compito più
  frequente a un gesto, prove «copri il marchio» e «volto») e cancello di `taste/controlli.md` §4.

### 0.2 Da confermare con l'utente

Proposte di questo progetto che toccano decisioni di prima. Ognuna è una voce del pacchetto: si spegne senza toccare il
resto.

| Proposta | Decisione di prima | Perché la propongo | Voce (§4) |
|---|---|---|---|
| Consiglio di fine partita, una frase positiva sul tempo | 13/11, per lo stand: «mai numeri negativi… niente cosa migliorare» | L'errore più frequente (colpire presto, 84-91 % a Torino) non ha aiuto; a casa la stessa persona rigioca e il consiglio le serve. Detto in positivo, senza numeri di errori | `consiglio` |
| Un solo conto prima della prima palla, a casa | 14/11 conto grande (B47); 16/11 «Allenati un po'!» (B59), «vale anche online» scritto dall'agente | Due conti di fila sono 6,3 s fermi (D3). Resta un conto; tra prova e partita una scritta di 1,5 s | `conti` |
| Mouse e tastiera in vista | Oggi solo scrivendo «natpf» (strumento di prova) | Chi non ha telefono né webcam oggi non ha strada (D15) | `mouse` |
| Livello per velocità invece di «Chi gioca» per età | 12/11 «il gioco non può riconoscere un bambino, quindi lo chiede» (stand); 17/11 parole diverse non scelte | Online ci si dichiara da soli; «Ragazzo» spegne l'aiuto senza dirlo; tre vocabolari per una cosa (D7). Il motore non cambia | `livello` |
| Intro solo la prima volta su quel computer | Oggi intera una volta per scheda, poi breve e sempre con un tasto | Chi torna non deve passare dall'intro. Nel browser il primo clic resta necessario per il suono (§5.2) | `intro` |
| Ripresa con conto e punto rigiocato anche dopo Esc | Oggi solo per la pausa del telefono (23/10) | Una regola per tutte le pause (D14) | `messaggi`, comportamento della pausa |
| «Pausa» che compare guardando il telefono | Nessuna decisione contraria | Il telefono non bloccato riceve i tocchi del palmo: la pausa non può essere un tocco semplice | `comandiTelefono` |

### 0.3 Che cosa lascia alla direzione grafica

Il progetto decide **zone, ordine, grandezze minime, componenti e stati**. Non decide colori, caratteri, forme, stile dei
personaggi. Lascia tre ganci per una grafica che ripensi davvero le interfacce, per l'evento e per casa:

1. il campo base è **una scena**, non una pila di pannelli: campo scelto e due personaggi al centro, scelte intorno;
2. in partita i messaggi stanno **nel mondo**, vicino al personaggio, non negli angoli dello schermo;
3. il telefono ha **una pagina per ogni momento**, con un solo pulsante grande: la grafica può trattarla come
   un oggetto (la racchetta), non come un modulo.

I personaggi nuovi (che non devono assomigliare in nessun modo a quelli del gioco di riferimento) entrano nei posti del
ritratto e della scena senza cambiare la struttura.

---

## 1. Inventario TasteSkill delle schermate nuove o cambiate

Per ogni schermata: chi la apre, da dove, con che cosa in mano, la domanda, il compito più frequente e il gesto, gli
elementi con priorità, che cosa non c'è più rispetto a oggi. I valori veri di partenza sono in
`aggiunte/inventario.md` (dati delle fiere: partita da 74 s, 64 % scrive il nome, 7,4 % di colpi da mancini, un
colpo a vuoto ogni 5, palmo sullo schermo in 137 telefoni-partita su 437).

### 1.1 Campo base · casa (nuova: prende il posto di menu, «Con chi giochi?», «Con cosa giochi?», «Collega», «Pronto»)

| | |
|---|---|
| Chi la apre | Chi gioca a casa, da solo o in due; la prima volta, chi torna, chi ha toccato «Cambia» o «Esci dalla partita» |
| Da dove | Al computer a 60 cm (prima volta, cambiare qualcosa) oppure in campo a 1,5-3 m (chi torna e vuole solo ripartire) |
| In mano | Il telefono, collegato o da collegare. Il mouse solo se è al computer |
| Domanda | «Con che partita gioco, e il telefono è pronto?» |
| Compito più frequente | Ripartire con le ultime scelte. Gesto: «Sono pronto» sul telefono; con il mouse «Continua come Ada ›» o «Gioca ›» |
| P0 | Blocco della racchetta (QR su bianco, oppure «Telefono di Ada pronto · sul telefono «Sono pronto»»); azione principale in basso a destra; scena: campo scelto, personaggio contro rivale |
| P1 | Persona («Ada» · «Cambia persona»); modalità (Da solo · In due qui · In due a distanza); velocità; durata |
| P2 | Campo (4 anteprime); personaggio (‹ › sul ritratto, «Tutti» apre la griglia); «Altre impostazioni» (singolo o doppio, visuale) |
| P3 | Riga «Altro»: Allenamento · Minigiochi · Classifica; ⚙ Impostazioni; «Come si gioca»; schermo intero; marchio piccolo in alto a sinistra |
| Non c'è più | Menu a 5 voci; «Con chi giochi?», «Con cosa giochi?», «Collega» come pagine; barra delle tappe «1 2 3 4»; «Pronto per la partita» dopo il campo; «Riscaldati prima» (va nell'Allenamento); «Chi gioca: Bambino · Ragazzo · Adulto»; il secondo avvio con un'istruzione diversa; il chip rosso del telefono e la nota che dice la stessa cosa |

### 1.2 Campo base · evento (nuova per i pacchetti evento; in fiera resta la pagina della fiera del B41.5)

| | |
|---|---|
| Chi la apre | L'operatore; il visitatore guarda e prende il telefono |
| Da dove | Operatore al mouse a 60 cm; visitatore a 2-4 m |
| In mano | Operatore: mouse o telecomando dello staff. Visitatore: telefono dello stand o con il QR |
| Domanda | «Chi gioca adesso, e si può partire?» |
| Compito più frequente | Far partire la partita del visitatore nuovo. Gesto: «Gioca ›» (operatore) o «Sono pronto» (visitatore) |
| P0 | Stato dei telefoni con il perché (`fairGate`, `natpf_fiera_page.js`); «Gioca ›» |
| P1 | Modalità (contro l'avversario · stesso schermo); livello; mano; visitatore («Visitatore 12 · Nome») |
| P2 | Campo e personaggio, se il pacchetto li ha; «Altre impostazioni» |
| P3 | Allenamento e minigiochi (con lo stand spento); pannello dello stand |
| Non c'è più | In un pacchetto evento nuovo: il percorso a tappe del menu. **In fiera non cambia niente** |

### 1.3 Lezione in campo (cambiata: solo la prima volta della persona)

| | |
|---|---|
| Chi la apre | Il gioco, per una persona nuova (casa: la prima volta; evento: a ogni persona con un telefono non dello stand) |
| Da dove | Si sta allontanando dal computer verso il campo, 1-2 m |
| In mano | Il telefono con i sensori attivi |
| Domanda | «Come tengo il telefono e come colpisco?» |
| Compito più frequente | Capire presa e colpi e chiudere. Gesto: «Tutto chiaro» sul telefono (‹ › per sfogliare) |
| P0 | La presa: foto più animazione 3D verificata, una frase per scheda |
| P1 | Dritto, rovescio, servizio (5 schede in tutto, come oggi); «Tutto chiaro» |
| P2 | Puntini delle schede |
| P3 | X sul computer |
| Non c'è più | La frase contraria sulla presa («schermo verso l'interno» contro «verso lo schermo di gioco», `grip-art.js:99` e `natpf_gesture_motion.js:65`, D19); lo sfondo video con l'arena di Torino nel generico (D8); «Telefono di nuovo pronto · Si riprende tra 2…» dopo «Tutto chiaro» senza partita in corso (D4) |

### 1.4 Prova e conto (cambiati: una volta, poi la partita di fila)

| | |
|---|---|
| Chi la apre | Il gioco, per la persona nuova con quel telefono (casa: una volta; evento: a ogni partita) |
| Da dove | In campo, 1,5-3 m |
| In mano | Il telefono con la presa a racchetta |
| Domanda | «Che cosa faccio adesso?» |
| Compito più frequente | Colpire 4-6 palle facili. Gesto: i colpi; «Salta ›» sul telefono (vale dopo 1 s, B41.3) |
| P0 | «Prova · colpisci la palla» (4,6 cqh); la palla; i puntini dei colpi imparati, dritto e rovescio |
| P1 | Il conto 3-2-1 (a casa uno solo, prima della prima palla) |
| P2 | «Colpo imparato ✓», poi «Si comincia da 0-0» (1,5 s) |
| P3 | — |
| Non c'è più | L'uscita a «Pronto per la partita» con «Scegli la partita e premi «Gioca»» (B35, nato al collaudo dello stand); «Allenamento tra 3» sul telefono (diventa «Prova tra 3»); a casa il secondo conto di fila |

### 1.5 Partita (cambiata: messaggi, aiuto sul tempo, tabellone)

| | |
|---|---|
| Chi la guarda | Chi gioca, uno o due, in piedi |
| Da dove | 1,5-3 m a casa, 2-4 m all'evento |
| In mano | Il telefono con lo schermo verso lo schermo di gioco (09/11); nessun mouse |
| Domanda | «Tocca a me? Quando colpisco? Com'è andato il punto?» |
| Compito più frequente | Colpire al momento giusto. Gesto: il colpo |
| P0 | Palla e personaggio; messaggio del punto (chi · perché); chi serve (riquadro a terra e «Al servizio») |
| P1 | Tabellone (cifre ≥ 4,6 cqh; oggi 3,24); messaggio del colpo (una parola vicino al personaggio); anello del tempo per chi anticipa |
| P2 | Energia; «Palla game», «Palla match» |
| P3 | Pausa (icona disegnata, non il carattere «❚❚»); «Scambio caldo» |
| Non c'è più | L'esito nell'angolo in basso a sinistra (oggi a 380-780 px dalla palla); l'etichetta del gesto in basso al centro (resta nell'Allenamento); la scritta grande di chi ha fatto il punto con il perché a 1,39 cqh; la scritta del tempo in alto, separata |

### 1.6 Pausa sul computer (cambiata: ridotta, una regola di ripresa)

| | |
|---|---|
| Chi la apre | Chi gioca: dal telefono, con Esc o con il pulsante. A casa nessun operatore |
| Da dove | In campo (pausa dal telefono) o al computer (Esc) |
| In mano | Il telefono; a volte il mouse |
| Domanda | «Come riprendo, e posso uscire?» |
| Compito più frequente | Riprendere. Gesto: «Riprendi» sul telefono, oppure Invio o Esc |
| P0 | Titolo «Pausa» (6 cqh); «Riprendi ›» (comando da lontano); riga «oppure «Riprendi» sul telefono» |
| P1 | «Esci dalla partita» (secondo clic di conferma, come oggi `natpf_confirm.js`) |
| P2 | «Impostazioni» e «Come si gioca» (alla chiusura si torna alla pausa); «Rifai la prova» (solo con il telefono) |
| P3 | «Moviola» |
| Non c'è più | Tre cursori del volume, «Musica: Sì», «Voce: Sì» (vanno nelle Impostazioni); «Diagnostica» (Impostazioni → Per l'assistenza); «Telefono» che apre il pannello a 5 tappe; la ripresa a scambio in corso senza conto (D14) |

### 1.7 Stato del telefono in campo (nuovo componente unico)

| | |
|---|---|
| Chi lo vede | Chi gioca, quando il telefono non va |
| Da dove | In campo |
| In mano | Il telefono che non va |
| Domanda | «Che cosa è successo, e che cosa faccio con il telefono in mano?» |
| Compito più frequente | Rimettere a posto il telefono. Gesto: sul telefono (riaccendere, «Riattiva», «Ricollega») |
| P0 | Una frase vera sul perché («Lo schermo del telefono è spento») e il rimedio sul telefono («Riaccendilo: si riprende da questo punto») |
| P1 | «La partita è ferma · il punto si rigioca» |
| P2 | QR, solo quando il telefono non può tornare da solo |
| P3 | Il nome del giocatore, solo in due |
| Non c'è più | «Segnale debole» con «Ricollega il telefono» pieno sul computer; «si ricollega da solo» quando non succede; il pannello a 5 tappe che si apre dopo 30 s; tre rimedi diversi insieme; «Telefono 1» giocando da soli |

### 1.8 Fine partita · casa (cambiata)

| | |
|---|---|
| Chi la guarda | Chi ha giocato; di solito la stessa persona rigioca |
| Da dove | In campo |
| In mano | Il telefono; il mouse lontano |
| Domanda | «Com'è andata, e rigioco?» |
| Compito più frequente | Rivincita. Gesto: «Rivincita» sul telefono (1 tocco), oppure Invio o clic |
| P0 | Risultato in una riga («Hai vinto 1-0», «Vince Viola 1-0»); il proprio personaggio e il rivale; «Rivincita ›», l'unico pulsante pieno |
| P1 | Una frase di consiglio in positivo (da confermare); «Cambia» |
| P2 | Fino a 3 cose belle della partita (trofei, numeri positivi) |
| P3 | Record personale della persona |
| Non c'è più | «Nuovo giocatore»; «Menu» (lo fa «Cambia»); «MVP della partita», «1° posto nella classifica di oggi», «Livello Evento», «Ospite, fuori classifica»; la scelta del livello dopo «Rivincita» (B47, resta all'evento); tre stili di pulsante |

### 1.9 Fine partita · evento (oggi in fiera; nei pacchetti evento nuovi un solo pulsante pieno)

| | |
|---|---|
| Chi la guarda | Operatore e visitatore |
| Da dove | Operatore a 60 cm; visitatore a 2-4 m |
| In mano | Mouse o telecomando; il telefono da restituire |
| Domanda | «Chi ha vinto, e chi gioca adesso?» |
| Compito più frequente | Passare al prossimo. Gesto: «Prossimo giocatore ›» (operatore) |
| P0 | Risultato; «Prossimo giocatore ›» |
| P1 | Card con «MVP» o «Bella sfida» e il nome; «Rivincita» a contorno (con la scelta del livello del B47) |
| P2 | Trofei; classifica di oggi (prime 5, B65) |
| P3 | «Menu» (solo senza modalità fiera) |
| Non c'è più | In fiera niente. Nei pacchetti evento nuovi i due pulsanti pieni diventano uno pieno e uno a contorno (D13) |

### 1.10 Pagina del telefono (cambiata: una schermata per momento, dettaglio nel §3.6)

| | |
|---|---|
| Chi la usa | Chi gioca; in due, ognuno il suo |
| Da dove | In mano, a 30 cm quando la guarda; in partita non la guarda (presa a racchetta) |
| In mano | Lo stesso telefono, una mano |
| Domanda | «Il mio telefono è pronto, e che cosa posso fare adesso?» |
| Compito più frequente | Prima «Sono pronto»; durante nessuno (si colpisce); dopo «Rivincita» |
| P0 | Un solo pulsante grande per il momento («Sono pronto», «Riprendi», «Rivincita»), nessuno in partita |
| P1 | Riga di stato («Collegato · Ada»); nome e mano solo la prima volta |
| P2 | «⋯ Telefono»: Ricollega, Rifai la prova, Lingua, Mano, Scollega (chiede conferma) |
| P3 | Versione; ritardo in ms (solo con la diagnostica) |
| Non c'è più | Ricalibra · Ricollega · Scollega 10 px sotto «Sono pronto»; la lingua due volte nella stessa vista; «Partita finita: guarda il computer» (`racchetta.js:341`); «Telefono 1 · Gioca!» in pausa; «Attiva i sensori» come tocco a parte quando il computer offre «Sono pronto» |

### 1.11 Casa delle impostazioni (nuova: prende il posto delle Opzioni nel generico)

| | |
|---|---|
| Chi la apre | Chi gioca a casa |
| Da dove | Al computer |
| In mano | Mouse o tastiera |
| Domanda | «Come sistemo il gioco per me?» |
| Compito più frequente | Cambiare mano, lingua o volume. Gesto: ⚙ → scheda → valore (3 clic) |
| P0 | Tre schede: «Io», «Partita», «Schermo e suono» |
| P1 | Io: nome, mano, lingua del telefono, movimento corto. Partita: durata, singolo o doppio, visuale, aiuto sul tempo. Schermo e suono: schermo intero, musica, voce, effetti |
| P2 | «Rifai la prova alla prossima partita», «Rivedi la lezione», puntatore grande, rimbalzo realistico (prova del B82.2) |
| P3 | «Per l'assistenza» (diagnostica, versione), «Dimentica questo telefono», «Rivedi l'intro» |
| Non c'è più (nel generico) | Area e ledwall, «Calibra lo schermo», la nota «?area=…», «Movimenti come nel video» (prova), etichette maiuscole spaziate, lo scorrimento a 1024×600 |

### 1.12 Gioco aperto sul telefono (nuova)

| | |
|---|---|
| Chi la apre | Chi ha ricevuto il link e lo apre sul telefono |
| Da dove | In mano |
| In mano | Il telefono |
| Domanda | «Dove gioco?» |
| Compito più frequente | Portare il gioco su un computer o un televisore. Gesto: «Condividi il link» o «Copia il link» |
| P0 | «Questo telefono è la racchetta. Il campo va su un computer o un televisore.» |
| P1 | «Condividi il link» · «Copia il link»; come si fa: «apri il link sul computer, poi inquadra il QR con questo telefono» |
| P2 | «Gioca qui lo stesso» (tablet, computer con lo schermo a sfioramento) |
| P3 | — |
| Non c'è più | Il menu del computer sul telefono; il tocco sull'intro che attraversa e apre l'Allenamento (`natpf_intro.js:128`); il QR che il telefono non può inquadrare |

### 1.13 Fine dell'Allenamento e Risultato del minigioco (cambiati)

| | |
|---|---|
| Chi la guarda | Chi ha giocato, in campo |
| Da dove | In campo |
| In mano | Il telefono |
| Domanda | «Com'è andata, e adesso?» |
| Compito più frequente | Dopo l'Allenamento giocare una partita; dopo il minigioco riprovare. Gesto: «Gioca una partita» o «Riprova» sul telefono |
| P0 | Esito onesto («7 esercizi fatti su 11», «180 punti»); l'azione principale |
| P1 | «Campo base» a contorno |
| P2 | Record della persona nel minigioco |
| P3 | Classifica |
| Non c'è più | «Allenamento completato ✓» con esercizi saltati (`natpf_lobby.js:1042`); il ritorno al menu del computer mentre si è in campo; «Bravo, Ada!» con 0 punti; 4 pulsanti in 4 stili; «Nuovo giocatore» a casa |

---

## 2. Mappa nuova e percorsi

### 2.1 Casa (generico)

```mermaid
flowchart TD
  A["Apertura"] --> I{"Prima volta su questo computer?"}
  I -- "sì" --> IN["Intro intera · un tasto"]
  I -- "no" --> CB
  IN --> CB["CAMPO BASE · ultime scelte segnate"]
  CB -- "Sono pronto sul telefono · oppure Gioca" --> Q{"In campo"}
  Q -- "persona nuova" --> L["Lezione corta"]
  L --> K1["Conto 3 s"]
  K1 --> P["Prova · solo la prima volta della persona con quel telefono"]
  P --> S["Si comincia da 0-0 · 1,5 s"]
  S --> M["PARTITA"]
  Q -- "chi torna" --> K2["Conto 3 s"]
  K2 --> M
  M -- "guarda il telefono e tocca Pausa · schermo spento · Esc" --> PA["Pausa"]
  PA -- "Riprendi" --> K3["Conto 3 s · punto rigiocato"]
  K3 --> M
  PA -- "Esci dalla partita" --> CB
  M --> F["FINE PARTITA · casa"]
  F -- "Rivincita · 1 tocco" --> K2
  F -- "Cambia" --> CB
  CB -- "Altro: Allenamento" --> AL["Allenamento in campo"]
  AL --> AF["Fine allenamento in campo · esito onesto"]
  AF -- "Gioca una partita" --> K2
  AF -- "Campo base" --> CB
  CB -- "Altro: Minigiochi" --> MG["Minigioco 60 s"]
  MG --> R["Risultato"]
  R -- "Riprova · 1 tocco" --> MG
  R -- "Cambia" --> CB
  CB -- "Impostazioni" --> IMP["Casa delle impostazioni"]
  IMP --> CB
```

Profondità: tutto ciò che serve per giocare è a profondità 0 (campo base). Allenamento, minigiochi, classifica e
impostazioni a profondità 1. Oggi la partita è a profondità 7 (`diagnosi.md` §3.1).

### 2.2 Evento (pacchetto evento futuro; la fiera di Torino resta «oggi»)

```mermaid
flowchart TD
  CBE["CAMPO BASE EVENTO · operatore al mouse · con lo stand acceso: pagina della fiera B41.5"]
  CBE -- "Gioca dell'operatore · oppure Sono pronto del visitatore" --> PE["Prova · a ogni persona"]
  PE --> KE["Conto Preparati 3 s"]
  KE --> ME["PARTITA"]
  ME -- "Esc · telecomando · telefono che cade" --> PAE["Pausa"]
  PAE -- "Riprendi" --> ME
  ME --> FE["FINE PARTITA · evento"]
  FE -- "Prossimo giocatore" --> CBE
  FE -- "Rivincita · scelta del livello B47" --> KE
```

All'evento non cambia chi conduce: l'operatore. Cambiano, rispetto alla fiera di oggi, solo le cose che valgono ovunque:
messaggi in partita, stato del telefono onesto, aiuto sul tempo per chi anticipa, un solo pulsante pieno a fine
partita.

### 2.3 Chi torna: che cosa si dicono i due schermi

```mermaid
sequenceDiagram
  participant T as Telefono (pagina rimasta aperta)
  participant C as Computer
  C->>C: apertura · persona Ada e telefono ricordati
  T->>C: saluto di casa con la prova della chiave
  C->>T: benvenuto · cfg ux 2 · offerta Sono pronto che accende i sensori
  Note over T: un tocco: permesso dei sensori (iPhone), sensori accesi
  T->>C: stato pronto · nx y 1
  C->>C: profilo di Ada ripristinato · niente lezione né prova
  C->>T: ev count 3-2-1
  C->>C: partita
```

### 2.4 Percorsi per persona

Le azioni si contano **dal campo base** (oggi dal menu, che il campo base sostituisce). Tempi «stima» nello stesso
modo dello script della diagnosi (senza lettura): sono un limite inferiore.

| Percorso | Oggi (diagnosi §3.2, visto) | Nuovo: azioni (computer · telefono) | Spostamenti | Tempo alla prima palla della partita (stima) | Come |
|---|---|---|---|---|---|
| (a) prima volta, telefono | 9 (5 · 4) · 3 spostamenti · 33-40 s | **4 (0 · 4)**: inquadra il QR, nome o «Salta», «Sono pronto», «Tutto chiaro». +1 «Consenti» su iPhone | **1** (dal computer al campo, una volta) | **24-31 s**, di cui prova 16-18 s e conto 3 s; una persona ci mette in più il tempo di leggere la lezione | QR già nel campo base; «Sono pronto» accende i sensori; lezione, prova e partita di fila; nessun «Pronto» dopo il campo |
| (a') prima volta, mancino | 10 (4 · 6) · 42,6 s | **5 (0 · 5)**: «Sinistra» nella stessa schermata del nome | 1 | come (a) | Mano chiesta una volta con il nome, poi ricordata |
| (b1) webcam | 5 (5 · 0) · 1 · 5,2 s da «Gioca» | **3 (3 · 0)** la prima volta (Webcam, «Consenti» del browser, «Gioca»); **1** chi torna | 1 | circa 5 s da «Gioca» (uguale) | Webcam nel blocco della racchetta; indicazione del servizio giusta per la webcam (non l'icona del telefono) |
| (b1') webcam negata | 4, poi fermo | 2, poi due uscite in vista | 0 | — | Motivo e rimedio; QR e mouse sono già lì |
| (b2) mouse e tastiera | solo scrivendo «natpf» | **2 (2 · 0)** | **0** | circa 4 s | Terza strada del blocco della racchetta (da confermare, §0.2) |
| (c) chi torna, pagina del telefono aperta | 10-11 (5-6 · 4-6) · 1-3 · 41-42 s | **1 (0 · 1)**: «Sono pronto». Nel browser il suono vuole un clic: quel clic può essere «Continua come Ada» (1 · 0) | **0** | **circa 5 s** (conto 3 s + «Start») | Telefono e persona ricordati; niente QR, lezione, prova |
| (c) chi torna, pagina del telefono chiusa | come sopra | **2 (0 · 2)**: apre l'icona della racchetta (o la cronologia), «Sono pronto» | 0 | circa 7 s | La pagina senza «#» usa l'abbinamento di casa |
| (c') rivincita | 2 (2 · 0) · **2 spostamenti** · 24 s | **1 (0 · 1)**: «Rivincita» sul telefono (o 1 clic) | **0** | **circa 5 s** | Stessa partita, stessa persona: niente scelta del livello, niente prova |
| (d) due persone, stesso schermo | 11 (3 · 8) · scelte solo nei 3 s del conto · 16,6 s di prova | prima volta **9 (1 · 8)**; chi torna **3 (1 · 2)**; rivincita 2 (0 · 2), uno per telefono | 1 | prima volta circa 28 s; chi torna circa 5 s | Due posti nel blocco della racchetta; campo e durata in vista prima del campo |
| (e) sfida in rete (sospesa) | 13 + intro, 4 dispositivi | chi invita **3 (2 · 1)**: «In due a distanza», manda il link, «Sono pronto»; chi è invitato come oggi | 1 | — | Cambia solo l'ingresso (04/11: non si sviluppa oltre) |
| (f) fiera | 1-2 clic dello staff + 2 tocchi · 19 s di prova | **uguale** | 0 | uguale | Pacchetto «oggi» |
| (g1) Allenamento | 6 (2 · 4) al primo esercizio; 13 al menu; 153,7 s; «completato» falso | **2 (1 · 1)** al primo esercizio con il telefono già collegato; alla fine **1 (0 · 1)** | **0** dopo il primo | primo esercizio subito dopo la lezione | Lezione solo con le schede non viste; fine in campo con l'esito vero |
| (g2) minigioco | 9 (5 · 4) · 37,4 s; «Riprova» 1 clic, 2 spostamenti | chi torna **3 (2 · 1)**; «Riprova» **1 (0 · 1)** | 1, poi **0** per ogni «Riprova» | circa 5 s; «Riprova» circa 4 s | Nome già noto; prova solo se mai fatta |
| (h) cambiare la durata | 2 clic + scorrimento, 6 pagine dopo il menu, dopo il campo | **1 (1 · 0)** nel campo base | 0 | — | Riga «Durata» in vista |
| (i) cambiare un'impostazione (mano, lingua, volume) | Opzioni a 10 righe con scorrimento; lingua due volte sul telefono | **3 (3 · 0)**: ⚙, scheda, valore; mano e lingua anche da «⋯» sul telefono | 0 | — | Casa delle impostazioni, niente scorrimento a 1024×600 |
| (l) gioco aperto sul telefono | 7 tocchi, nessuna palla, nessun avviso | **0** tocchi per l'avviso; **1** per «Condividi il link» | — | poi come (a) sul computer | Il gioco riconosce il telefono come primo schermo |

**Obiettivi del compito, uno per uno.**

- Chi torna a 1 gesto dal telefono: **sì** (c), nell'installer. Nel browser il gesto può essere sul computer, per il
  suono (§5.2, da provare).
- Rivincita a 1 gesto dal telefono: **sì** (c').
- Prima volta senza uscire dal campo: **sì** (a): un solo spostamento, dal computer al campo, e nessun ritorno.

Dove il progetto **non** accorcia: la prova della prima volta (16-18 s) resta, perché la calibrazione «Giocando» è
«importantissima» (19/11). Il guadagno della prima volta è di circa 9-16 s e di 2 spostamenti; quello di chi torna e
della rivincita è di circa 19-37 s a ogni partita.

---

## 3. Le schermate

### 3.1 Campo base

**Zone** (a 16:9; a 1024×600 le stesse proporzioni, niente scorrimento):

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ marchio (piccolo)                              Come si gioca · ⚙ · schermo   │  8 cqh
├─────────────────────────────┬────────────────────────────────────────────────┤
│ RACCHETTA  (P0, 38 %)       │ SCENA  (P0, 62 %): il campo scelto dietro      │
│  persona o QR su bianco     │   personaggio   contro   rivale     ‹ ›        │
│  stato del telefono         │ Modalità  Da solo · In due qui · A distanza    │
│  «Sono pronto» sul telefono │ Velocità  Lenta · Media · Su misura · Veloce   │
│  altre racchette:           │ Durata    1 game · Al meglio di 3 · di 5       │
│  webcam · mouse e tastiera  │ Campo     ▢ ▢ ▢ ▢        Altre impostazioni ›  │
├─────────────────────────────┴────────────────────────────────────────────────┤
│ Altro: Allenamento · Minigiochi · Classifica      [ Continua come Ada › ]    │ 12 cqh
└──────────────────────────────────────────────────────────────────────────────┘
```

Perché così: il fatto che decide se si parte (il telefono) sta dove si legge per primo, accanto all'azione che provoca
(TasteSkill, «un ritrovato per schermata»). Il volto del prodotto (telefono-racchetta, campo, personaggi) occupa più
spazio del marchio: è la prova «copri il marchio» (D17). Le scelte sono già segnate: chi non tocca niente parte con
le ultime.

**Azione principale.** Una sola, in basso a destra, sempre nello stesso posto:

- persona nota e input pronto: «Continua come Ada ›»;
- persona nuova e input pronto: «Gioca ›»;
- nessun input: «Gioca ›» spento, con il perché accanto: «Prima collega il telefono (QR qui a sinistra), oppure scegli
  webcam o mouse». Il perché è nel blocco della racchetta, non in una nota in fondo.

Sul computer la riga sopra il pulsante dice sempre la parola esatta del telefono: «oppure «Sono pronto» sul telefono».

**Stati del blocco della racchetta.**

| Stato | Il blocco mostra | Azione principale | Il telefono mostra |
|---|---|---|---|
| Nessun telefono (prima volta) | QR di 34 cqh su bianco con il margine; «Inquadra con la fotocamera del telefono»; il link corto sotto; «Senza telefono: Webcam · Mouse e tastiera». Il QR si rinnova da solo prima dei 5 minuti (`pairing.js:21`) | «Gioca ›» spento con il perché | — |
| Telefono collegato, sensori spenti | «Telefono collegato» · «Sul telefono tocca «Sono pronto»» (4,6 cqh) | «Gioca ›» acceso: il telefono parte appena pronto | Prima volta: «Come ti chiami?» con Destra/Sinistra e «Salta», poi «Sono pronto» che accende i sensori |
| Persona nota, telefono pronto | «Telefono di Ada pronto» | «Continua come Ada ›» | «Ciao Ada · Sono pronto · Non sei Ada?» |
| Persona nota, telefono che si ricollega | «Il telefono di Ada si ricollega…» con i secondi. Dopo 15 s: «Apri la pagina della racchetta sul telefono, oppure inquadra il QR» e il QR | «Continua come Ada ›» (parte quando il telefono è pronto) | «Mi ricollego…» |
| Due telefoni (In due qui) | Due posti, sinistra e destra: QR, oppure nome, stato e aiuto (Tanto · Un po' · Niente, le regole del B25) | «Gioca ›» acceso quando sono pronti tutti e due; oppure «Sono pronto» sui due telefoni | Ognuno il suo, con «Aspetto Marco» dopo il tocco |
| Webcam | Anteprima piccola della webcam; «Ti vedo ✓», oppure «Non ti vedo: stai a 2 m e alza la mano» | «Gioca ›» | — |
| Webcam negata | Motivo e rimedio (testi di oggi); «Usa il telefono (QR)» · «Mouse e tastiera» | «Gioca ›» spento con il perché | — |
| Mouse e tastiera | «Spazio colpisce · Q/E mirano · ↑ lancia la palla» (testi della guida, `natpf_onboarding.js`) | «Gioca ›» | — |
| In due a distanza (sospesa) | Codice e link d'invito, stato dell'amico (barra di oggi) | «Gioca ›» quando l'amico è pronto | come oggi |

**«Continua come …».** Il gioco ricorda l'ultima persona e la mette già scelta. La scheda persona dice nome, mano e
l'ultima partita («Turchese · Giada contro Viola · 1 game · Su misura»). «Cambia persona» apre un piccolo elenco
(persone salvate su questo computer più «Nuova persona»). Una persona nuova rifà lezione e prova; una persona nota con un
telefono nuovo rifà solo la prova.

**Altre impostazioni** (P2, chiuse di base): singolo o doppio (con il compagno), visuale (1ª o 3ª persona), Leggenda.
Battuta: a casa sorteggio, nessuna riga (D21).

**Evento.** La stessa pagina in versione operatore: la scheda persona diventa «Chi gioca adesso: Visitatore 12 ·
Nome»; il blocco della racchetta mostra i telefoni dello stand con il perché (`fairGate`) o i QR; nessun «Continua come».
Con lo stand acceso e la modalità fiera resta la pagina della fiera di oggi.

### 3.2 Sequenza in campo

| Passo | Casa | Evento | Fiera (oggi) | Durata | Computer | Telefono |
|---|---|---|---|---|---|---|
| Passaggio | sempre | sempre | sempre | 1,4 s | fascia «Si gioca» (`natpf_ui.wipe`) | — |
| Lezione corta | prima volta della persona | a ogni persona con un telefono non dello stand | come oggi | finché «Tutto chiaro» | scheda grande | ‹ › · «Tutto chiaro» |
| Conto | uno solo, prima della prima palla | «Allenati un po'!» e «Preparati», come oggi | come oggi | 3 s | cifra 32 cqh, «Prima qualche palla di prova» oppure «La partita sta per cominciare» e chi batte | «Prova tra 3» oppure «Si gioca tra 3», vibrazione a zero |
| Prova | prima volta della persona con quel telefono, oppure «Rifai la prova» | a ogni partita | a ogni partita | 10-18 s (tetto 14 s dalla prima palla) | «Prova · colpisci la palla», puntini | «Prova», «Salta ›» |
| Uscita dalla prova | «Colpo imparato ✓» · «Si comincia da 0-0» | conto «Preparati» | conto «Preparati» | 1,5 s | scritta al centro | vibrazione |
| Partita | — | — | — | — | — | — |

Che cosa **non** cambia nella prova: palle, lati, numeri, apprendimento (`TRIAL`, `createTrialLearner`, `beginTrial`,
`endTrial`). Cambia solo **quando** si fa. A casa il profilo imparato si salva con la persona e con il telefono
(`endTrial` dà già tutto: `natpf_phone_racket.js:1335-1361`) e si rimette alla partita dopo; il gioco continua a imparare
dai colpi veri, come oggi.

### 3.3 Partita

**Un messaggio per colpo, uno per punto.** Una funzione pura compone la frase (`fraseColpo`, `frasePunto`) dai fatti
che il motore sa già: chi vince, motivo del motore (`Out`, `Net`, `Nice Shot!`, `Ace!`, `Point`), voto dell'ultimo colpo
di chi ha perso il punto (anticipo, ritardo, a vuoto), lato della palla (`pl`). Oggi il colpo a vuoto entra nel motivo
solo nello stesso schermo (`natpf_point_call.js:44`, `whiff`): la frase lo usa sempre.

| Fatto | Messaggio del colpo (vicino al personaggio, 0,9 s) | Messaggio del punto (riga 1 · riga 2) |
|---|---|---|
| Perfetto | «Perfetto» | — |
| In anticipo, palla dentro | «Presto» | — |
| In ritardo, palla dentro | «Tardi» | — |
| Colpo dal lato sbagliato della palla | «Dall'altro lato» | — |
| Tuo colpo presto, palla fuori (si dice al rimbalzo, B37) | niente al colpo | «Punto dell'avversario» · «Hai colpito presto: palla fuori» |
| Tuo colpo tardi, palla in rete | niente al colpo | «Punto dell'avversario» · «Hai colpito tardi: palla in rete» |
| Colpo a vuoto | «A vuoto» | «Punto dell'avversario» · «Colpo a vuoto: troppo presto» (o «troppo tardi») |
| Palla lontana, nessun colpo | — | «Punto dell'avversario» · «Palla troppo lontana: muoviti prima» |
| Vincente dell'avversario | — | «Punto dell'avversario» · «Vincente: non ci sei arrivato» |
| Errore dell'avversario | — | «Punto tuo» · «L'avversario ha messo la palla fuori» |
| Tuo vincente, tuo ace | — | «Punto tuo» · «Vincente!» · «Ace!» |

Regole:

- **Chi** ha fatto il punto resta (23/10), ma non è più l'unica cosa grande: riga 1 a 6 cqh, riga 2 (perché) a 4,6 cqh.
  Oggi 76 px contro 15 px (1,39 cqh).
- **Dove**: sopra il proprio personaggio, con la posizione proiettata dalla scena e tenuta dentro l'area sicura (mai
  sopra il tabellone o la palla in arrivo). Nello stesso schermo ognuno nella sua metà.
- **Nel doppio** niente messaggi del colpo sopra il campo (06/11); il messaggio del punto in una fascia in basso.
- **Quanto dura**: fino al servizio dopo (oggi 1-2 s), un messaggio alla volta: un punto toglie il messaggio del colpo.
- **Il telefono** riceve la stessa frase (`ev point txt`, oggi `pointReason`): stessa parola sui due schermi.
- **Lingua**: la frase nella lingua di chi gioca, scelta sul telefono (`natpf_lang.js`, B72); la voce resta inglese.
- **Non cambia**: voti, esiti, fisica, sorteggi. Il messaggio è solo disegno.

**Aiuto sul tempo.** Oggi l'anello è acceso solo con «Bambino» e «Adulto», mai nello stesso schermo
(`natpf_timing_cue.js:68-73`); in fiera acceso al più in 17 partite su 325. Nuovo:

- si accende quando **2 degli ultimi 3 colpi** sono in anticipo o a vuoto per anticipo; resta acceso fino alla fine
  della partita (niente acceso-spento che confonde);
- la prima volta una riga vicino al personaggio, 4,6 cqh, per 3 palle: «Aspetta la palla: colpisci quando il cerchio
  diventa verde» (le parole di oggi, `CUE_HINT`);
- Impostazioni → Partita → «Aiuto sul tempo: Automatico · Sempre · Mai» (oggi «Di base · Sì · No» nelle Opzioni);
- non dipende dal livello; nello stesso schermo resta spento per ora (§5.1);
- resta solo disegno: non cambia voto né esito.

**Consiglio di fine partita** (da confermare, §0.2): una frase, in positivo, dal consiglio già calcolato
(`tipsOf`, `natpf_match_stats.js:181`). Esempio per la partita tipica: «La prossima: aspetta un attimo la palla, il
verde arriva dopo». Mai numeri di errori. Solo a casa.

### 3.4 Pausa dal telefono

Il telefono non è bloccato, ma in partita il palmo tocca lo schermo (dati di fiera): la pausa non può essere un tocco
semplice. Tre strade:

1. **Guardare il telefono.** Quando il telefono è inclinato con lo schermo verso il viso (più di 35° dalla verticale
   della presa a racchetta) e fermo per 0,6 s, la pagina accende per 3 s un pulsante grande «Pausa». Un tocco su quel
   pulsante mette in pausa. Fuori da quella posa nessun pulsante: i tocchi del palmo non fanno niente (al servizio il
   tocco lancia la palla, come oggi: `racchetta.js:341`). È una postura letta dalla gravità sul telefono, **separata dal
   riconoscimento dei colpi**; accendere il pulsante non fa niente da solo.
2. **Spegnere lo schermo** con il tasto di accensione: il gioco lo sa già (pagina nascosta, `natpf_phone_watch.js`) e
   oggi lo tratta come un guasto. A casa diventa una pausa con una frase neutra (§3.7).
3. **Esc o il pulsante** sul computer, come oggi.

**Una regola di ripresa per tutte e tre** (oggi due regole, D14): «Riprendi» (telefono, Invio, clic) → conto di 3 s
sui due schermi → se la pausa era arrivata durante lo scambio o il lancio, il punto si rigioca con lo stesso punteggio
(come la pausa del telefono di oggi, `WATCH.countdownMs`).

| | Computer | Telefono |
|---|---|---|
| In pausa | «Pausa» · «Riprendi ›» · «Esci dalla partita» · «Impostazioni» · «Come si gioca» | «Pausa» · «Riprendi» grande · «Esci dalla partita» piccolo (due tocchi) |
| Ripresa | «Si riprende tra 3» | «Si riprende tra 3» e vibrazione a zero |

«Come si gioca» e «Impostazioni» aperti dalla pausa tornano alla pausa (oggi la guida fa ripartire la partita da sola).

### 3.5 Fine partita

**Casa.**

```
┌────────────────────────────────────────────────────────────┐
│              Hai vinto 1-0                     (P0, 8 cqh) │
│      [ personaggio che esulta ]   [ rivale che applaude ]  │
│   «La prossima: aspetta un attimo la palla…»   (P1, 3,4)   │
│   ▢ ▢ ▢  fino a 3 cose belle                   (P2)        │
│   Cambia                        [ Rivincita › ]  (P0)      │
│                        oppure «Rivincita» sul telefono     │
└────────────────────────────────────────────────────────────┘
```

- Il telefono vibra a lungo alla fine e mostra «Rivincita» grande e «Cambia» piccolo.
- «Rivincita» riparte con la stessa partita: niente scelta del livello, niente prova, un conto di 3 s.
- «Cambia» porta al campo base con tutto segnato.
- Fuoco su «Rivincita» all'apertura: Invio la fa partire (oggi il fuoco resta sul body, D13).

**Evento.** La card di oggi (B40, B47, B65), con un solo pulsante pieno: «Prossimo giocatore ›» (operatore);
«Rivincita» a contorno apre la scelta del livello. Il telefono: «Grazie! Restituisci il telefono» (stand) o
«Partita finita». In fiera identica a oggi.

### 3.6 Pagina del telefono in ogni momento

Regola: **una schermata per momento, un pulsante grande** (≥ 48 px di altezza, almeno un terzo della larghezza utile),
la riga di stato in alto, i comandi rari in «⋯ Telefono» in alto a destra, lontano dal pollice. Il telefono riceve dal
computer il momento (`ph`) e le offerte; le pagine vecchie restano come oggi (§4.4).

| Momento | Il telefono mostra | Comanda | Si usa alla cieca? | Oggi |
|---|---|---|---|---|
| Pagina aperta senza QR e senza abbinamento | «Apri il gioco sul computer e inquadra il QR» | — | no | uguale |
| Pagina aperta con l'abbinamento di casa | «Mi ricollego…», poi lo stato | «Ricollega» dopo 10 s senza risposta; «Usa un altro computer (QR)» | no | QR nuovo a ogni caricamento (`link.js:101`) |
| Campo base, prima volta | «Come ti chiami?» con Destra · Sinistra e «Salta»; poi «Sono pronto» | nome, mano, avvio (il tocco accende anche i sensori) | no | «Attiva i sensori», poi nome, poi «Sono pronto» |
| Campo base, chi torna | «Ciao Ada» · «Sono pronto» · «Non sei Ada?» | avvio, cambio persona | no | — |
| Campo base, in due | come sopra; dopo il tocco «Aspetto Marco» | avvio | no | uguale (B41.6) |
| Lezione | titolo della scheda · ‹ › · «Tutto chiaro» | sfogliare, chiudere | no | uguale |
| Conto | «Prova tra 3» o «Si gioca tra 3» | — | sì: vibrazione a zero | «Allenamento tra 3» |
| Prova | «Prova · colpisci la palla» con i puntini · «Salta ›» | saltare (vale dopo 1 s) | sì per i colpi | uguale |
| Partita | Schermo scuro, punteggio piccolo; nessun pulsante | i colpi; al servizio alzare il telefono o toccare (come oggi) | **sì**: solo vibrazioni (esito del colpo, punto) | velo bloccato del B51 |
| Telefono guardato (inclinato verso il viso, fermo) | «Pausa» grande per 3 s | pausa | no: lo si sta guardando | — |
| Pausa | «Pausa» · «Riprendi» grande · «Esci dalla partita» (due tocchi) | riprendere, uscire | no | «Telefono 1 · Gioca!» (D4) |
| Ripresa | «Si riprende tra 3» | — | sì: vibrazione | solo dopo la pausa del telefono |
| Fine partita, casa | «Hai vinto 1-0» · «Rivincita» grande · «Cambia» | rivincita, cambia | no: vibrazione lunga per guardarlo | «Partita finita: guarda il computer» |
| Fine partita, evento | «Grazie! Restituisci il telefono» (stand) o «Partita finita» | — (conduce l'operatore) | — | uguale |
| Allenamento | nome dell'esercizio · «Avanti ›»; alla fine «Gioca una partita» · «Campo base» | saltare, scegliere | no | «Guarda il computer per iniziare» |
| Risultato del minigioco | «180 punti» · «Riprova» · «Cambia» | riprovare, cambiare | no | «Guarda il computer per iniziare» |
| Problema | §3.7 | il rimedio | no | rimedi spesso sbagliati (D9) |
| «⋯ Telefono» (mai in partita) | Ricollega · Rifai la prova · Lingua IT/EN · Mano · Scollega (chiede conferma) | — | no | 3 pulsanti 10 px sotto «Sono pronto»; lingua due volte |

**Tocchi veri e tocchi del palmo** (fine partita, «Rivincita», «Riprova»): vale solo un tocco breve (su e giù entro
0,6 s, spostamento sotto 20 px) e non nei primi 1,5 s del momento (come `NEXT_TAP.graceMs` del B41.3). Il palmo che
resta appoggiato non vale.

### 3.7 Telefono che cade

Un componente solo (`statoTelefono`, funzione pura), sempre nello stesso posto (centro-basso del campo, 4,6 cqh), con
la frase vera e il rimedio sul dispositivo che si ha in mano. Il rosso solo quando non succederà niente da solo.

| Causa | Come lo sa il gioco | Computer | Telefono | Rimedio | Partita |
|---|---|---|---|---|---|
| Schermo spento o altra app | il telefono dice «pagina nascosta» | «Pausa · lo schermo del telefono è spento» / «Riaccendilo: si riprende da questo punto» | al ritorno «Tocca per riprendere» (velo di oggi, `VEIL_LEAD`) | riaccendere e toccare | ferma subito; conto 3 s; punto rigiocato |
| Sensori fermi | collegato, nessun dato da 0,4 s (`WATCH.sensorGapMs`) | «Pausa · il telefono non manda i movimenti» / «Sul telefono tocca «Riattiva»» | «Sensori fermi · Riattiva» (avviso di oggi) | toccare | come sopra |
| Rete lenta | buchi e ritardo alto, meno di 10 s | niente nei primi 2 s; poi «Pausa · il collegamento del telefono è lento» / «Riprende da solo quando torna» | «Collegamento lento: avvicinati al Wi-Fi» | spostarsi, aspettare | come sopra |
| Collegamento perso, con l'abbinamento di casa | collegamento chiuso; il telefono riprova con la chiave | «Pausa · telefono scollegato» / «Si ricollega da solo: tieni aperta la pagina». Dopo 20 s: «Sul telefono tocca «Ricollega»; se la pagina è chiusa, inquadra questo QR» e il QR | «Connessione persa · Ricollega» (riprova davvero) | toccare «Ricollega», o inquadrare | come sopra |
| Collegamento perso, senza abbinamento | collegamento chiuso | «Pausa · telefono scollegato» / «Inquadra di nuovo il QR» e il QR subito | «Connessione persa · inquadra di nuovo il QR» | inquadrare | come sopra |
| «Scollega» toccato sul telefono (dopo la conferma) | parola di chiusura (`cl`) | «Telefono scollegato da te» / «Per ricollegarlo inquadra il QR» e il QR, tono neutro | «Scollegato. Per tornare, inquadra il QR» | inquadrare | pausa |
| Telefono dell'altro giocatore (in due) | come sopra, per il suo posto | la stessa frase con il nome: «Pausa · Marco: schermo spento» | sull'altro telefono «Pausa per il telefono di Marco» (di oggi, `pauseNote`) | — | come sopra |

Regole: mai «si ricollega da solo» se il telefono non riprova davvero (lo fa solo con la chiave di casa o dello stand);
il pannello a 5 tappe non si apre mai da solo (resta per «Calibra con i gesti»); «Telefono 1» solo in due; nessun
pulsante sul computer per un rimedio che si fa sul telefono.

### 3.8 Livello per velocità

Il motore non cambia: cambiano le parole e il fatto che l'aiuto sul tempo non dipende più dal livello.

| Tessera (casa) | Riga sotto | Livello del motore (invariato) | Oggi |
|---|---|---|---|
| Lenta | Palla più lenta, più tempo per colpire | `bambini` | «Bambino» |
| Media | Avversario tranquillo | `casual` | «Ragazzo» (spegneva l'anello) |
| **Su misura** (di base) | Parte media e accelera se vinci | `evento` | «Adulto» |
| Veloce | Avversario esperto | `pro` | in «Altre impostazioni» |
| Leggenda (in «Altre impostazioni») | Il più forte | `leggenda` | uguale |

Lo stesso nome dappertutto: campo base, card di fine partita, consiglio, classifica (oggi «Evento», «Facile»,
«Bambini» compaiono in posti diversi, D7). Nello stesso schermo l'aiuto per ciascuno (regole del B25) si chiama
«Aiuto: Tanto · Un po' · Niente», non più per età. All'evento e in fiera restano Bambino · Ragazzo · Adulto (12/11).

### 3.9 Casa delle impostazioni

| Scheda | Righe (al massimo 6, niente scorrimento a 1024×600) | Dove si salva |
|---|---|---|
| Io | Nome · Mano · Lingua del telefono (IT · EN) · Movimento (Naturale · Corto, anche da seduti) · Rifai la prova alla prossima partita · Rivedi la lezione | con la persona, sul computer; lingua e mano anche sul telefono |
| Partita | Durata · Singolo o doppio · Visuale (1ª · 3ª persona) · Aiuto sul tempo (Automatico · Sempre · Mai) · Rimbalzo realistico (prova) | sul computer |
| Schermo e suono | Schermo intero all'avvio · Puntatore grande · Musica · Voce · Effetti · Rivedi l'intro | sul computer |
| Per l'assistenza (chiusa, in fondo) | Diagnostica · Registra la sessione · Versione · Dimentica questo telefono · Dimentica tutte le persone | — |

Dalla pausa «Impostazioni» apre «Schermo e suono». La durata è anche nel campo base. «⋯ Telefono» porta a Lingua e Mano
della scheda «Io». Area, ledwall, «Calibra lo schermo» e la nota `?area=` restano solo con lo stand acceso o con `?area=`
nell'indirizzo.

### 3.10 Glossario unico dei due schermi

Regola: il computer scrive sempre la parola esatta del pulsante del telefono, e il telefono quella del computer.

| Cosa | Parola unica | Non più | Note |
|---|---|---|---|
| Il dispositivo in mano | telefono | smartphone, controller, SMARTPHONE, «Racchetta · smartphone» | «racchetta» solo nel volto: «il telefono è la racchetta» |
| Avviare | «Sono pronto» (telefono) · «Gioca» (computer) · «Continua come Ada» (computer, chi torna) | «Pronto ✓» come pulsante, «In campo ›», «Alla partita ›», «Impostazioni partita ›» | |
| Scambi di prova | prova («Prova: il gioco impara il tuo colpo») · «Rifai la prova» | «Allenamento tra 3», «calibrazione», «Ricalibra», «Riscaldati prima» | «Allenamento» è solo la voce con gli esercizi |
| Tutorial corto | lezione («Prima lezione») | «Come si gioca» per il tutorial | «Come si gioca» resta solo la guida (D19) |
| Fermare | Pausa · Riprendi · Esci dalla partita | «Torna al menu», «Gioca!» in pausa | |
| Rigiocare | Rivincita (vinta o persa) | «Gioca ancora» | all'evento anche «Prossimo giocatore» |
| Tornare alle scelte | Cambia | «Menu», «Altre impostazioni» dalla fine partita | |
| Chi gioca contro | Avversario · Avversari · compagno | CPU | come B72 |
| Nome di riserva | «Tu» da soli; «Giocatore 1» e «Giocatore 2» in due, uguali sui due schermi | TU, Ospite, Player 1, Player 2, «Telefono 1» per la persona | «Visitatore N» solo all'evento; «Telefono 1/2» solo per i telefoni dello stand |
| Livello | Lenta · Media · Su misura · Veloce · Leggenda | Bambino, Ragazzo, Adulto (a casa), Evento, Facile, Esperta | §3.8 |
| Aiuto in due | Aiuto: Tanto · Un po' · Niente | fascia Bambino · Ragazzo · Adulto (a casa) | stesse regole del B25 |
| Minigiochi | Bersagli · Precisione · Combo; punti; nome | Target Rush, Precision, Combo Challenge, XP, nickname | regola dei testi in italiano |
| Durata | 1 game · Al meglio di 3 · Al meglio di 5 | «formato fiera» (a casa) | |
| Luogo | campo (Turchese, Erba, Terra rossa, Cemento) | arena (a casa) | |
| Solo all'evento | Prossimo giocatore, Visitatore N, classifica di oggi, MVP, ledwall, staff | — | mai nel modello «casa» |

### 3.11 Scala in cqh

Formula della diagnosi (§3.3): distanza massima = cqh × 0,33 m su un portatile da 15,6", × 1,15 m su un televisore
da 55". Calcolo, non prova con persone.

| Che cosa | Da dove | cqh | 1280×720 | 1920×1080 | 1024×600 | Portatile | TV 55" |
|---|---|---|---|---|---|---|---|
| Cifra del conto | campo | 32 (come oggi) | 230 px | 346 px | 192 px | 10,6 m | 36,8 m |
| Risultato di fine partita, titolo di pagina | entrambi | 8 | 58 | 86 | 48 | 2,6 m | 9,2 m |
| Riga «chi» del punto, «Pausa» | campo | 6 | 43 | 65 | 36 | 2,0 m | 6,9 m |
| Perché del punto, messaggio del colpo, stato del telefono in campo, istruzione del momento («Sul telefono: Rivincita»), cifre del tabellone, testo dei comandi da lontano | campo | 4,6 | 33 | 50 | 28 | 1,5 m | 5,3 m |
| Altezza dei comandi da lontano (Rivincita, Riprendi, Continua come …) | campo | 8 | 58 | 86 | 48 | — | — |
| Altezza dei comandi da vicino | computer | 6 | 43 | 65 | 36 | — | — |
| Testo corrente da vicino (campo base, impostazioni) | computer | 3,4 | 24 | 37 | 20 | 1,1 m | 3,9 m |
| Minimo assoluto (note) | computer | 2,6 | 19 | 28 | 16 | 0,86 m | 3,0 m |
| Lato del QR, su bianco con margine di 4 moduli | computer, telefono a 30-60 cm | 34 | 245 | 367 | 204 | — | — |

Sul telefono restano i px: testo 16 px (minimo 13), azione principale 48 px, gli altri bersagli 44 px. Le misure si
scrivono come gettoni (`--t-lontano: 4.6cqh` …) dentro `@container natpf`, mai `vw/vh` né `@media`. Al massimo 6 taglie
per schermata.

### 3.12 Catalogo dei componenti

| Componente | Varianti e stati | Regola |
|---|---|---|
| Pulsante | pieno (uno per vista) · contorno · testo; da vicino (6 cqh) e da lontano (8 cqh); riposo, fuoco, premuto, spento con il perché accanto | Mai due pieni nella stessa vista (cancello `button-styles`) |
| Riga di scelta | 2-5 valori, uno scelto | Frecce ← → per muoversi, Invio per scegliere |
| Tessera con descrizione | titolo + una riga (modalità, velocità) | Stessa altezza nella riga |
| Blocco della racchetta | gli stati del §3.1 | Uno solo per pagina; in due, due posti |
| Scheda persona | nome, mano, ultima partita, stato del telefono | «Cambia persona» sempre accanto |
| Anteprima del campo · ritratto del personaggio | scelto, fuoco; ‹ › sul ritratto | Il ritratto è il posto dei personaggi della direzione grafica |
| Messaggio di gioco | del colpo (una parola) · del punto (due righe) | Ancorato al personaggio; uno alla volta |
| Stato del telefono in campo | le cause del §3.7 | Uno solo, stesso posto |
| Foglio | pausa, impostazioni, guida | Opaco ≥ 0,94 (niente `backdrop-filter` sopra la scena); un titolo; uscita in alto a sinistra, azione in basso a destra; fuoco intrappolato (`inert`, `aria-modal`) |
| Conto alla rovescia | prova, partita, ripresa | Uno per volta (a casa uno solo prima della prima palla) |
| Card di fine partita | casa, evento | Un solo pieno |
| Riquadro del QR | valido, in rinnovo, scaduto | Fondo bianco e margine sempre; si rinnova da solo |
| Avviso breve | solo conferme | Mai per un errore che chiede un'azione: quello va nel blocco che fallisce |
| Pagina del telefono | stato, pulsante grande, «⋯» | Un pulsante grande per momento |

Una sola serie di icone a tratto (niente «❚❚» né emoji), al massimo 3 raggi di pannello.

### 3.13 Fuoco diverso da «scelto»

Oggi con le frecce il fuoco sparisce sul campo e sul personaggio già scelti: la regola `.selected` viene dopo
`:focus-visible` con lo stesso peso (`natpf-ui.css:690-691`, `:2485-2486`, `:2525-2526`; D25).

- **Scelto**: fondo pieno o tinta, segno ✓, testo in grassetto; `aria-checked` o `aria-pressed`. Usa solo fondo, bordo
  e colore del testo.
- **Fuoco**: anello esterno (`outline`, non `box-shadow`) di almeno 0,4 cqh, staccato, in un colore riservato al fuoco e
  usato solo lì, contrasto ≥ 3:1 sul fondo e sul pulsante, senza dissolvenza. Nessuna regola di «scelto» tocca
  `outline`: i due stati si sommano.
- **Frecce**: l'azione principale si raggiunge sempre (oggi in Pronto le frecce non arrivano a «Gioca», D25); Invio
  attiva, Esc chiude o torna indietro; il fuoco resta dentro il foglio aperto.

---

## 4. Voci nuove del pacchetto dell'edizione

### 4.1 Forma

Un solo campo nuovo in ogni pacchetto, con un modello e, se serve, le voci da cambiare. Solo dati, come oggi.

```js
// edizioni/generico.js (in più)
esperienza: Object.freeze({ contesto: 'casa' }),
// edizioni/torino-2026.js (in più)
esperienza: Object.freeze({ contesto: 'oggi' }),
// un pacchetto evento futuro (esempio)
esperienza: Object.freeze({ contesto: 'evento', livello: 'velocita' }),
```

In `natpf_edition.js`: `ESPERIENZE` (i tre modelli con tutte le voci), `esperienza(ed)` (modello più le voci cambiate),
`voce(k)`, l'attributo `data-ed-esperienza` sulla radice (come `data-ed-stand`), e `?esperienza=casa|evento|oggi`
nell'indirizzo **solo per le prove** (come `?edizione=`, mai salvato). Un pacchetto senza il campo vale «oggi»: un
pacchetto vecchio si comporta come adesso.

### 4.2 Le voci

| Voce | oggi (`torino-2026`) | casa (`generico`) | evento (pacchetti futuri) | Chi la legge |
|---|---|---|---|---|
| `ingresso` | `'menu'` (menu a tappe; con la modalità fiera la pagina della fiera) | `'campo-base'` | `'campo-base'` in versione operatore (con lo stand e la modalità fiera: la pagina della fiera) | `natpf_lobby.js` (`initialStep`, `go`), nuovo `natpf_campo_base.js` |
| `intro` | `'sessione'` (intera una volta per scheda, poi breve con un tasto) | `'prima-volta'` | `'sessione'` | `natpf_intro.js` |
| `conduce` | `'operatore'` | `'telefono'` | `'operatore'` | `natpf_ready_go.js`, `natpf_ui._bindStart` |
| `persona` | `'nuova'` | `'ricorda'` | `'nuova'` | nuovo `natpf_persona.js`, `natpf_new_player.js` |
| `telefono` | `'sessione'` (QR a ogni caricamento) | `'ricorda'` (abbinamento di casa) | `'sessione'` (o i posti dello stand) | `site/js/tennis/link.js`, `racchetta.js`, nuovo `casa-pairing.js` |
| `lezione` | `'sessione'` | `'prima-volta'` (per persona) | `'sessione'` | `natpf_lobby.js`, `natpf_training.js` |
| `prova` | `'ogni-partita'` | `'una-volta'` (per persona e telefono) | `'ogni-partita'` | `natpf_trial.js` (`trialDue`), `natpf_ui._bindStart` |
| `dopoProva` | `'pagina'` (B35: si torna a «Pronto») | `'partita'` | `'partita'` | `natpf_lobby._pageTrial` |
| `conti` | `'due'` | `'uno'` (da confermare) | `'due'` | `natpf_prematch.js` |
| `rivincita` | `'scelta'` (B47) | `'subito'` | `'scelta'` | `natpf_rematch.js` |
| `battuta` | `'pannello'` (valore dello staff) | `'sorteggio'` | `'pannello'` | `natpf_battuta.js` (`readServeRule`, `matchServe`) |
| `bloccoTelefono` | `true` (B51) | `false` | `true` | `natpf_kiosk.js:106` |
| `comandiTelefono` | `false` (solo «Sono pronto» e rivincita nello stesso schermo) | `true` | `false` | `natpf_phone_racket.js`, `phone-screen.js`, `racchetta.js` |
| `messaggi` | `'oggi'` | `'frase'` | `'frase'` | `natpf_point_call.js`, `natpf_shot_feedback.js`, `natpf_gesture_hud.js`, `natpf_pause.js` (ripresa unica) |
| `statoTelefono` | `'oggi'` | `'uno'` | `'uno'` | `natpf_ui.js:694-1016`, nuovo `natpf_stato_telefono.js` |
| `aiutoTempo` | `'livello'` | `'chi-anticipa'` | `'chi-anticipa'` | `natpf_timing_cue.js` |
| `consiglio` | `false` | `true` (da confermare) | `false` | `natpf_end_card.js`, `natpf_match_stats.js` |
| `livello` | `'eta'` | `'velocita'` | `'eta'` | `natpf_who.js`, `natpf_lobby.js`, `natpf_rematch.js`, `natpf_duo_rules.js` |
| `fine` | `'stand'` (card con MVP, «Nuovo giocatore», classifica di oggi) | `'casa'` | `'evento'` (la card di oggi con un solo pieno) | `natpf_end_card.js`, `natpf_ui._paintVictory` |
| `parole` | `'oggi'` | `'casa'` | `'evento'` | nuovo `natpf_parole.js` |
| `impostazioni` | `'opzioni'` | `'casa'` | `'opzioni'` | `index.html`, `natpf_lobby._paintOptions`, nuovo `natpf_impostazioni.js` |
| `mouse` | `'nascosto'` | `'in-vista'` (da confermare) | `'nascosto'` | `natpf_ui.js:528-537` (uovo «natpf», come la cita la diagnosi) |
| `registro` | `false` (lo stand ha il suo) | `false` per ora; `'anonimo'` dopo il sì dell'utente | `false` | `natpf_registro.js` |

Nota: `stand` resta com'è. Le voci nuove non si accendono mai con `stand` vero e la modalità fiera accesa: lì conduce la
pagina della fiera.

### 4.3 Come la fiera resta identica

1. **Dati**: `torino-2026` ha `contesto: 'oggi'`; ogni lettore restituisce il ramo di oggi. Una prova di unità controlla
   che `esperienza()` della fiera sia uguale a `ESPERIENZE.oggi` e che ogni file della tabella legga le voci solo con
   `voce()` (nessun `if (generico)` sparso).
2. **CSS**: le regole nuove stanno sotto `html[data-ed-esperienza="casa"]` o `="evento"`; sotto «oggi» niente di nuovo.
   Le correzioni comuni (fuoco) anche loro sotto la voce, finché l'utente non le vuole in fiera.
3. **Telefono**: la pagina mostra le cose nuove solo se il computer manda `cfg ux 2`. Il computer della fiera non lo
   manda: telefono e app Android dello stand restano come oggi.
4. **Prova a pixel** (`tools/e2e/natpf-fiera-identica.mjs`, nuova): stati della fiera (pagina della fiera, menu con la
   modalità fiera spenta, Pronto, partita, pausa, fine partita, foglio dei telefoni, pagina del telefono a 390×844) a
   1280×720, 1024×600, 1920×1080; differenza media ≤ 0,5 su 255 e pixel con differenza > 32 ≤ 0,1 % rispetto al commit
   di partenza. La base si fotografa da un worktree temporaneo del commit di partenza: niente immagini nel repository.
5. **Prove di sempre**: le prove con Node girano già «in fiera» (`test/register.mjs` mette `NATPF_EDIZIONE=torino-2026`)
   e devono restare verdi senza modifiche; le prove nuove del generico chiamano `impostaEdizione('generico')`.
6. **Pacchetti**: lo zip Cloudflare e l'installer della fiera si costruiscono come oggi (`NATPF_EDIZIONE=torino-2026`).
7. **Quando l'utente sceglie la nuova grafica anche in fiera**: si cambia `contesto` in `'evento'` (o si accendono voci
   singole) e si aggiunge il CSS della direzione scelta. È un cambio di dati, non di codice.

### 4.4 Protocollo del telefono: messaggi nuovi e compatibilità

| Messaggio | Verso | Nuovo o esistente | Pagina del telefono di prima | Computer di prima |
|---|---|---|---|---|
| `dev … ux: 2` | telefono → computer | campo nuovo nel messaggio `dev` | non lo manda: il computer non offre niente di nuovo | ignora il campo |
| `cfg … ux: 2` | computer → telefono | campo nuovo | lo ignora | — |
| `nx { rd: 1, sa: 1 }` («Sono pronto» che accende i sensori) | computer → telefono | campo nuovo su un messaggio esistente | «Attiva i sensori», poi «Sono pronto»: 2 tocchi, come oggi | — |
| `ph: 'pause'` anche per la pausa della partita | computer → telefono | valore esistente (oggi solo per la moviola) | «Partita in pausa: guarda il computer» (`pauseNote`) | — |
| `pz { on, st }` offerta · `pz { y: 1 / 0 }` pausa e ripresa | nei due versi | nuovo | lo ignora: pausa e ripresa dal computer | lo ignora: la pagina mostra «Pausa» solo con `cfg ux 2` |
| `rm { on, so: 1 }` rivincita contro l'avversario | computer → telefono | esistente (stesso schermo, B20) più `so` | mostra «Rivincita» con la frase dei due giocatori (funziona, testo meno preciso) | — |
| `cb { on }` · `cb { y: 1 }` «Cambia» | nei due versi | nuovo | lo ignora | lo ignora |
| saluto con ruolo `casa` e prova della chiave | telefono → computer | nuovo ruolo, come `stand` (B41.2) | — | lo rifiuta: il telefono torna al QR |
| `ev point txt` | computer → telefono | esistente, con la frase del computer | uguale | — |

Il link vecchio (`#s=…&k=…`) resta valido sempre. I prefissi di casa (`racchetta-casa-`) sono diversi da quelli dello
stand (`racchetta-stand-`) e della racchetta normale (`racchetta-tel-`): un QR vale solo per la sua pagina.

---

## 5. Che cosa resta fuori o dopo, e i rischi

### 5.1 Fuori o dopo

- **Grafica**: colori, caratteri, personaggi nuovi. Si scelgono a parte; questo progetto dà zone, misure e componenti.
- **Sfida in rete**: cambia solo l'ingresso dal campo base (04/11: «non si sviluppa oltre»).
- **Correzione del tempo di 100 ms nel generico** (oggi solo in fiera, `natpf_phone_racket.js:284-285`): dopo una misura
  con un telefono vero nel browser (i 100 ms vengono dalla fiera, in parte con l'app Android). Senza misura si rischia
  di spostare il «Perfetto» nel verso sbagliato.
- **Aiuto sul tempo nello stesso schermo**: dopo, perché l'anello di uno si vedrebbe anche nella metà dell'altro (12/11:
  nessun vantaggio).
- **Registro anonimo dell'online** (D10) e **zip web generico**: voce pronta (`registro`), decisione dell'utente.
- **Cambiare campo e personaggio dal telefono**: dopo; oggi «Cambia» porta al campo base.
- **Codice corto per collegare senza QR**, **pausa automatica con il telefono appoggiato**: idee, dopo.
- **Carte dei personaggi** (idea futura dell'utente): la persona ricordata del §3.1 è la base.
- Restano come sono: risorse avviate prima (D27), tastiera a schermo (D28), pannello dello stand (D29).

### 5.2 Rischi

| Rischio | Dove | Che cosa faccio |
|---|---|---|
| **Riconoscimento dei gesti** | Nessun blocco tocca `swing-detect.js`, `natpf_gestures.js`, `natpf_stroke_outcome.js`, soglie e voti. Tre punti vicini: il profilo rimesso a chi torna (P3), la postura «guarda il telefono» (P4), l'anello del tempo (P5, solo disegno) | Profilo: `endTrial` diviso in `_applyLearned` usato anche da `restoreLearned`, con prova che un profilo salvato e rimesso dà le stesse letture sul telefono simulato. Postura: rilevatore a parte nella pagina del telefono, provato sulle sessioni registrate (`tools/test/session-23-10`, `session-28-10`): mai acceso durante i colpi |
| **Protocollo** | Pagine vecchie, computer vecchi, app Android dello stand | Tutto il nuovo solo con `ux 2` dalle due parti (§4.4); prova `protocollo-compat`; app dello stand: con `stand` la pagina resta uguale (prova sulla vista di `phoneView` con `stand` vero) |
| **Suono nel browser** | Il browser vuole un gesto sulla pagina per il suono; un messaggio dal telefono non lo è. L'intro oggi serve anche a questo (`natpf_intro.js`). Nell'installer no: `autoplay-policy` è già spento (`natpf-desktop/src/main.mjs:42`) | Nel browser «Continua come Ada» è quel clic; se si parte dal telefono senza clic, la partita parte muta e una riga dice «Il browser ha spento il suono: un clic sul computer lo accende». Da provare |
| **iPhone** | Il permesso dei sensori va chiesto con un tocco a ogni caricamento | È lo stesso tocco di «Sono pronto»: la richiesta deve stare direttamente nel gestore del tocco. Da provare su un iPhone vero |
| **Memoria persa** | Finestra privata, dati cancellati, accesso alla memoria che lancia | Si torna al percorso della prima volta, mai un errore (ogni lettura in try/catch, come oggi) |
| **Persona sbagliata** | A casa il telefono passa di mano: il profilo di Ada su un'altra persona | «Non sei Ada?» sul telefono e «Cambia persona» sul computer; profilo per persona, segno dei sensori per telefono |
| **Sicurezza dell'abbinamento di casa** | Un telefono ricordato che si ricollega da solo | Lo schema dello stand: chiave mai nel QR dopo il primo abbinamento, prova HMAC, prefissi diversi; «Dimentica questo telefono» nelle Impostazioni |
| **Spazio a 1024×600** | Campo base con QR e scelte | Zone fisse, niente nastro dei 20 personaggi (‹ › sul ritratto), «Altre impostazioni» chiuse; criterio misurato nel P2 |
| **Postura «guarda il telefono»** | Falsi positivi tra un punto e l'altro | Mostra solo un pulsante per 3 s: senza tocco non succede niente. Misura sulle sessioni registrate e su un telefono vero |
| **Immagini della guida senza loghi** | Le 5 immagini (`public/guide/*.jpg`) e lo sfondo del tutorial mostrano un circuito professionistico reale e l'arena di Torino (D8) | Immagini nuove prese dal gioco generico (campo turchese, senza grafiche), per edizione; sfondo del tutorial: un'immagine ferma dal gioco. Niente clip generate (28/10). Peso in più ≤ 400 KB |
| **La fiera cambia senza volerlo** | CSS comune, moduli comuni | §4.3: voci, CSS sotto attributo, prova a pixel a ogni blocco |
| **Decisioni da confermare** | §0.2 | Ognuna è una voce: si spegne senza toccare il resto |

---

## 6. Piano di implementazione

Otto blocchi, in quest'ordine. **Ogni blocco lascia il gioco giocabile** nelle due edizioni, con le prove di sempre
verdi (`npm test` in `natpf-tennis`, `node --test tools/test/*.test.mjs`, server LAN, programma Windows, build) e la
prova `natpf-fiera-identica.mjs` verde dal P1 in poi. Ogni blocco ha il revisore, i controlli di `taste/controlli.md`
§4 sulle schermate che tocca, e le schermate guardate a 1280×720, 1024×600 e 1920×1080 più il telefono a 390×844.
Una sola istanza di browser alla volta.

### P1 · Fondamenta: voci dell'esperienza, fiera identica, cancello

- **Cosa**: `esperienza` nei due pacchetti; `ESPERIENZE`, `esperienza()`, `voce()`, `data-ed-esperienza`, `?esperienza=`
  in `natpf_edition.js` (e `scripts/edizione-plugin.mjs` per l'attributo nel file costruito). Tre voci semplici già
  collegate: `bloccoTelefono` (`natpf_kiosk.js:106`), `battuta` sorteggio (`natpf_battuta.js`), `mouse` in vista (una
  tessera nella pagina «Con cosa giochi?» finché non c'è il campo base). Il cancello: `tools/ui-check/` (sonde e regole di
  TasteSkill 2.1.5, licenza MIT, circa 200 KB) più la regola nostra «niente sotto 2,6 cqh» e «un solo pulsante pieno»;
  la prova `tools/e2e/natpf-fiera-identica.mjs`.
- **Criteri**: con `torino-2026` `esperienza()` è uguale a `ESPERIENZE.oggi`; tutte le prove di sempre verdi senza
  modifiche; `natpf-fiera-identica`: 8 stati × 3 misure con differenza media ≤ 0,5/255 e pixel > 32 ≤ 0,1 %. Nel
  generico: su 40 partite simulate da 1 game l'avversario batte tra 12 e 28 volte (sorteggio; oggi 0); con il telefono
  in partita `touchLockActive` è falso; «Mouse e tastiera» visibile senza scrivere «natpf».
- **Prove**: `natpf-tennis/test/natpf-esperienza.test.mjs` (modelli, voci cambiate, indirizzo, nome sconosciuto, fiera =
  oggi, generico = casa, pacchetto senza campo = oggi; ogni file della tabella §4.2 usa `voce()`); aggiornare
  `natpf-edizione.test.mjs`, `natpf-b47-battuta.test.mjs`; `tools/test/phone-touch-lock.test.mjs` (generico senza
  blocco); prova nel browser `natpf-fiera-identica.mjs`.
- **Rischi**: un lettore dimenticato cambia la fiera (lo prende la prova che enumera le voci); la prova a pixel trema
  sulla scena 3D animata (stati fermi con `?intro=0` e la dimostrazione ferma; soglia sulla media).

### P2 · Campo base

- **Cosa**: nuovo `natpf_campo_base.js` (funzione pura `campoBaseView(stato)` → zone, stato del blocco della racchetta,
  azione principale e perché; più il controllore); pagina `data-page="base"` in `index.html`; CSS a parte sotto
  `[data-ed-esperienza]` con i gettoni della scala (§3.11), i componenti di base (§3.12) e la regola del fuoco (§3.13).
  `natpf_lobby.js`: `'base'` in `LOBBY_STEPS`, `initialStep()` per voce, i passi di oggi restano per «oggi»;
  `dopoProva: 'partita'` (niente `_pageTrial` con `toPage`). Avvio: `readyGoIds` accetta `'base'`; in campo la strada
  della pagina della fiera di oggi (`_bindStart`: prova → conto → partita). «Sono pronto» che accende i sensori:
  `phone-screen.js` (`phoneView` con `ux 2` e offerta `sa`), `racchetta.js` (permesso, sensori, poi `nx`),
  `natpf_phone_racket.js` (`cfg ux`). Due telefoni nel blocco (`natpf_split_ui.js`, schede di `natpf_ready.js`); webcam e
  mouse nel blocco; «In due a distanza» apre l'invito di oggi.
- **Criteri**: prova nel browser, generico, telefono simulato: prima volta **≤ 4 azioni (0 sul computer)**, **0 pagine**
  tra il QR e il campo, **≤ 31 s** dal campo base alla prima palla della partita, **0 ritorni al computer**; webcam 3
  azioni, mouse 2. A 1280×720, 1024×600, 1920×1080: niente testo sotto 2,6 cqh, stato del telefono ≥ 4,6 cqh, comandi ≥ 6
  cqh, niente scorrimento a 1024×600, QR ≥ 34 cqh su bianco. Cancello: `focus-visible`, `focus-hidden`, `button-styles`,
  `cut-text`, `edge-text`, `contrast` senza FAIL. «Copri il marchio»: marchio ≤ 3,5 % dello schermo, blocco della
  racchetta più scena ≥ 60 %. Fiera identica.
- **Prove**: `natpf-tennis/test/natpf-campo-base.test.mjs` (gli 8 stati del §3.1, azione principale e perché, ordine dei
  passi in campo per casa ed evento); aggiornare `natpf-lobby.test.mjs` (`initialStep` per voce), `natpf-ready-go.test.mjs`
  (passo `'base'`); `tools/test/phone-screen.test.mjs` («Sono pronto» che accende i sensori con `ux 2`; senza `ux 2` come
  oggi; con `stand` come oggi); nel browser `tools/e2e/natpf-campo-base.mjs` e `natpf-flusso-tocchi.mjs` aggiornato per
  contare il percorso nuovo.
- **Rischi**: pagina troppo carica a 1024×600; QR accanto ai personaggi che confonde la prima volta; regressioni di
  `autoAdvance` e `stepReady`; il permesso di iPhone fuori dal gestore del tocco; prestazioni con la scena dietro
  (niente `backdrop-filter`).

### P3 · In campo una volta e memoria di chi torna

- **Cosa**: nuovo `natpf_persona.js` (persone salvate: nome, mano, lingua, velocità, campo, personaggio, ultima partita,
  lezione vista, profilo imparato per telefono; «Cambia persona», «Dimentica»); «Continua come …» nel campo base.
  Abbinamento di casa: nuovo `site/js/tennis/casa-pairing.js` sullo schema di `stand-pairing.js` (prefisso
  `racchetta-casa-`, conferma = il QR inquadrato, chiave salvata sui due lati, prova HMAC); `createPhoneLink({ casa })` in
  `link.js`; la pagina del telefono senza «#» usa l'abbinamento di casa (`racchetta.js`). `natpf_phone_racket.js`:
  `_applyLearned` (da `endTrial`) e `restoreLearned`. Lezione per persona; prova per persona e telefono (`trialDue` legge
  la voce); un conto solo (`natpf_prematch.js`, voce `conti`); intro solo la prima volta (`natpf_intro.js`).
- **Criteri**: prova nel browser: dopo una partita, ricarica del computer con la pagina del telefono aperta: il telefono
  si ricollega **senza QR entro 10 s**; dal campo base alla prima palla **1 azione** e **≤ 6 s**; niente lezione né prova;
  le soglie mandate al telefono (`pf`) uguali a quelle di prima della ricarica. «Cambia persona» → «Nuova persona»: lezione
  e prova di nuovo. Memoria che lancia: percorso della prima volta, 0 errori in console. Fiera identica.
- **Prove**: `natpf-tennis/test/natpf-persona.test.mjs` (salva, carica, cambia, dimentica, memoria rotta),
  `natpf-prova-una-volta.test.mjs`, `natpf-profilo-ripristino.test.mjs` (profilo imparato → salvato → rimesso: stesse
  letture con `phone-sim.mjs` e `trial-world.mjs`); `tools/test/casa-pairing.test.mjs` (QR una volta, chiave mai nel QR,
  prova, prefissi diversi), `stand-pairing.test.mjs` e `phone-reconnect.test.mjs` verdi; nel browser
  `tools/e2e/natpf-chi-torna.mjs`.
- **Rischi**: sicurezza dell'abbinamento; profilo di un'altra persona; due schede aperte sullo stesso computer (vince
  l'ultima, l'altra lo dice); suono nel browser.

### P4 · Comandi dal telefono e fine partita

- **Cosa**: `phoneGamePhase` che conosce la pausa (`natpf_phone_racket.js:394`); offerte `pz`, `rm` con `so`, `cb`
  (`natpf_phone_racket.js`, `link.js`); pagina del telefono per momento (§3.6: `phone-screen.js`, `racchetta.js`, tocco
  vero e tempo di grazia, «⋯ Telefono»); nuovo `site/js/tennis/guarda-telefono.js` (postura, solo gravità); una regola
  di ripresa per Esc, telefono e schermo spento (`natpf_pause.js`, `natpf_phone_watch.js`, `natpf_ui._syncPause`); foglio
  della pausa ridotto; fine partita casa (`natpf_end_card.js` con `fine`, `natpf_ui._paintVictory`, `natpf_rematch.js`
  con `rivincita: 'subito'`); fine partita evento con un solo pieno; Risultato del minigioco con «Riprova» dal telefono;
  fine Allenamento in campo con l'esito vero (`natpf_training.js`, `natpf_lobby.onTrainingEnd`).
- **Criteri**: rivincita: dalla fine partita alla prima palla **1 tocco**, **0 clic**, **≤ 6 s**, 0 palle di prova.
  Pausa dal telefono (posa + tocco): partita ferma entro 300 ms; «Riprendi» → conto 3 s → punto rigiocato con lo stesso
  punteggio; Esc a scambio in corso: stesso comportamento. Pagina simulata senza `ux 2`: tutto si fa con il mouse come
  oggi. Fine partita casa: 2 pulsanti, 1 pieno, fuoco su «Rivincita»; nel generico 0 occorrenze di «MVP», «classifica di
  oggi», «Nuovo giocatore», «Livello Evento»; «Rivincita» ≥ 8 cqh di altezza a 1024×600. Allenamento con 9 esercizi
  saltati: scrive «2 esercizi fatti su 11». Fiera identica.
- **Prove**: `natpf-tennis/test/natpf-comandi-telefono.test.mjs` (fasi con la pausa, offerte, rivincita da soli,
  «Cambia»), `natpf-pausa-ripresa.test.mjs` (una regola per le tre pause), `natpf-fine-casa.test.mjs`; aggiornare
  `natpf-b47-rivincita.test.mjs` (subito o scelta), `natpf-pausa-disegno.test.mjs`; `tools/test/phone-screen-comandi.test.mjs`
  (vista per momento, tocco vero contro palmo, grazia), `tools/test/guarda-telefono.test.mjs` (si accende da fermo e
  inclinato; **0 accensioni** durante i colpi delle sessioni registrate), `tools/test/protocollo-compat.test.mjs`; nel
  browser `tools/e2e/natpf-rivincita-telefono.mjs`, `natpf-pausa-telefono.mjs`.
- **Rischi**: postura che si accende per sbaglio (solo un pulsante, senza effetto); palmo su «Rivincita» alla fine
  (grazia e tocco vero); la ripresa con il punto rigiocato dopo Esc cambia la sensazione (solo a casa ed evento).

### P5 · Partita: un messaggio per colpo e per punto, aiuto sul tempo, consiglio

- **Cosa**: nuovo `natpf_frase.js` (`fraseColpo`, `frasePunto`, pure, in italiano e inglese con `natpf_lang.js`); nuovo
  `natpf_messaggio.js` (posizione dal personaggio, area sicura, metà dello schermo, fascia nel doppio); con
  `messaggi: 'frase'` spente la scritta d'angolo di `natpf_shot_feedback.js` (voti invariati) e l'etichetta del gesto di
  `natpf_gesture_hud.js` in partita; `natpf_point_call.js` usa la frase; tabellone a 4,6 cqh (`natpf_scoreboard.js`);
  `ev point txt` dalla stessa frase (`natpf_phone_racket.js`); aiuto per chi anticipa in `natpf_timing_cue.js`;
  consiglio positivo da `tipsOf` in `natpf_end_card.js`.
- **Criteri**: su 30 punti simulati **un solo messaggio** a schermo per volta (0 sovrapposizioni); distanza del messaggio
  dal proprio personaggio **≤ 15 cqh** (oggi l'esito è a 380-780 px dalla palla); perché del punto **≥ 4,6 cqh** (oggi
  1,39); il colpo a vuoto è nel perché anche contro l'avversario; nel doppio **0** messaggi del colpo sopra il campo.
  Aiuto: con un giocatore simulato in anticipo di 120 ms l'anello si accende **entro il 3° colpo in 10 partite su 10**;
  con un giocatore puntuale resta spento in almeno 9 su 10. Consiglio: una frase, nessuna cifra seguita da «errori», mai
  «sbagliato». Voti e risultati del banco dei colpi **identici** a prima. Fiera identica.
- **Prove**: `natpf-tennis/test/natpf-frase.test.mjs` (la tabella del §3.3, italiano e inglese), `natpf-aiuto-tempo.test.mjs`,
  `natpf-consiglio.test.mjs`; aggiornare `natpf-point-call.test.mjs`; il banco dei voti (`scripts/audit`, stesse impronte);
  nel browser `tools/e2e/natpf-partita-messaggi.mjs` (posizione e taglia a 3 misure, doppio, stesso schermo).
- **Rischi**: il messaggio copre la palla in arrivo (area sicura e posizione sopra il personaggio, che la palla raggiunge
  dal davanti); due metà dello schermo; lunghezza delle frasi in inglese.

### P6 · Telefono che cade

- **Cosa**: nuovo `natpf_stato_telefono.js` (`statoTelefono`, puro, la tabella del §3.7); un componente in campo al posto
  del riquadro e del pannello automatico (`natpf_ui.js:694-1016`: `_watchPhoneDrop`, `_paintHold`, `_paintHoldQr`,
  `paintPhone`); frasi del telefono (`site/js/tennis/link-life.js`, `lostText`); «Ricollega» che riprova con la chiave
  di casa; «Scollega» in «⋯» con conferma (`phone-screen.js`, `racchetta.js`).
- **Criteri**: prova nel browser con 6 cause (schermo spento, sensori fermi, rete lenta, collegamento perso con e senza
  abbinamento, «Scollega»): per ogni causa **1 frase sul computer e 1 sul telefono**, uguali alla tabella attesa; **0
  frasi false** («si ricollega da solo» solo con la chiave); **0 pannelli** aperti da soli; nessun pulsante sul computer
  per un rimedio del telefono; ripresa con conto e punto rigiocato; con l'abbinamento di casa una caduta di 10 s si
  ricollega da sola. Fiera identica.
- **Prove**: `natpf-tennis/test/natpf-stato-telefono.test.mjs`; aggiornare `natpf-phone-watch.test.mjs`;
  `tools/test/b45-collegamento.test.mjs`, `phone-screen.test.mjs` («Scollega» con conferma); nel browser
  `tools/e2e/natpf-telefono-cade.mjs`.
- **Rischi**: tempi di grazia diversi da oggi (le soglie di `WATCH` non cambiano); in due, la frase con il nome giusto.

### P7 · Livello per velocità, casa delle impostazioni, parole

- **Cosa**: tessere della velocità (`natpf_who.js` con `livello`, `natpf_lobby.js`, `natpf_rematch.js`, `BAND_LABEL` di
  `natpf_duo_rules.js`); lo stesso nome nella card, nel consiglio e nella classifica (`natpf_end_card.js`,
  `natpf_events.js`); casa delle impostazioni (nuovo `natpf_impostazioni.js`, foglio in `index.html`, la lingua in un posto
  solo anche sul telefono con `lingua.js`, movimento corto in vista); glossario (nuovo `natpf_parole.js`, nomi italiani
  dei minigiochi in `natpf_arcade.js`, un solo nome di riserva); durata nel campo base.
- **Criteri**: nel generico **0 occorrenze** delle parole dell'evento e di quelle tolte (§3.10: «Ledwall», «MVP»,
  «classifica di oggi», «Visitatore», «Player 1», «nickname», «XP», «Target Rush», «Telefono 1» giocando da soli…),
  cercate nelle schermate di tutti gli stati; Impostazioni a 1024×600 **senza scorrimento** (≤ 6 righe per scheda);
  lingua in **un** posto sul telefono; durata con **1 clic** dal campo base; lo stesso nome di livello in **4** posti.
  Fiera identica.
- **Prove**: `natpf-tennis/test/natpf-parole.test.mjs`, `natpf-livello-velocita.test.mjs`, `natpf-impostazioni.test.mjs`;
  aggiornare `tools/test/b72-lingua.test.mjs`; nel browser `tools/e2e/natpf-impostazioni.mjs`.
- **Rischi**: le parole dell'evento sono sparse in molti file (la prova le cerca nelle schermate, non solo nel codice);
  la lingua del telefono e del computer (il computer resta in italiano, 19/11).

### P8 · Telefono come primo schermo, guida senza marchi, chiusura

- **Cosa**: nuovo `natpf_telefono_primo.js` (riconoscere il gioco aperto sul telefono) e la pagina del §1.12 con
  «Condividi il link»; il tocco sull'intro che non attraversa più (`natpf_intro.js:128`: si mangia il clic che segue);
  immagini della guida e sfondo del tutorial per edizione (`natpf_onboarding.js:62`, `natpf_tutorial_bg.js:13-15`, nuove
  `public/guide/generico/*.jpg` prese dal gioco generico); una sola fonte per lezione e guida (le schede di
  `natpf_tutorial.js`) e la frase della presa corretta; critica TasteSkill in al più 3 giri su tutte le schermate nuove,
  nelle due edizioni; tabella dei percorsi del §2.4 rifatta con i numeri **visti**.
- **Criteri**: link aperto sul telefono: **0 tocchi** per l'avviso, 0 schermate del menu; il generico non chiede nessuna
  immagine della fiera (prova sulle richieste) e le immagini nuove non hanno loghi (guardate); peso in più **≤ 400 KB**,
  zip web **< 25 MB**; cancello di `taste/controlli.md` §4 senza FAIL bloccanti a 3 misure × 2 edizioni; tabella dei
  percorsi con chi torna e rivincita a 1 tocco **visti**.
- **Prove**: `natpf-tennis/test/natpf-telefono-primo.test.mjs`, `natpf-guida-edizione.test.mjs`; nel browser
  `tools/e2e/natpf-link-sul-telefono.mjs`; `tools/ui-check` sulle schermate nuove.
- **Rischi**: un tablet o un portatile con lo schermo a sfioramento scambiato per un telefono (c'è sempre «Gioca qui lo
  stesso»); qualità delle immagini nuove; la critica trova problemi della grafica, che si sceglie a parte.

**Dopo il P8**: storyboard per l'utente, sì dell'utente, unione su `natpf-simulator`, versione nuova e pacchetti (regole
del CLAUDE.md). Non si prova senza un telefono vero: QR da lontano, iPhone con il permesso, vibrazione, schermo che si
spegne, postura «guarda il telefono», suono nel browser.

---

## 7. Fonti lette per questo progetto

Documenti: `docs/b85/diagnosi.md`, `diagnosi-breve.md`, `taste/regole-gioco.md`, `taste/controlli.md`,
`aggiunte/inventario.md`, `aggiunte/percorsi/tabella-3.2.md`; `docs/PRODOTTI_FIERA_E_ONLINE.md` §3-§4.2;
`docs/PROJECT_MEMORY.md` §B85. Schermate guardate: pagina della fiera (`analisi/img/flussi/f-05-pagina-fiera.jpg`) e
«Pronto per la partita» del generico (`b84/oggi/match.png`), nello scratchpad del lavoro B85.

Codice (ramo `b85-prototipo`, base `4958123`), solo lettura:

- `natpf-tennis/src/natpf/`: `natpf_lobby.js` (`LOBBY_STEPS` 66, `connectTarget` 86, `initialStep` 131, `go` 631,
  `paint` 703, `startWarmup` 941, `_pageTrial` 990, `onTrainingEnd` 1031), `natpf_ui.js` (`_paintVictory` 387,
  `backToMenu` 404, `_bindStart` 569, `_watchPhoneDrop` 694, `paintPhone` 982), `natpf_ready.js`, `natpf_ready_go.js`
  (`readyGoIds` 40), `natpf_trial.js` (`trialDue` 48, `start` 110), `natpf_trial_learn.js` (`TRIAL`), `natpf_tutorial.js`,
  `natpf_end_card.js`, `natpf_rematch.js` (`open` 76), `natpf_pause.js`, `natpf_point_call.js` (`pointCall` 44),
  `natpf_shot_feedback.js`, `natpf_timing_cue.js` (`cueDefault` 68, `cueOn` 70), `natpf_edition.js`,
  `edizioni/generico.js`, `edizioni/torino-2026.js`, `natpf_fiera_page.js` (`fairGate`), `natpf_who.js`,
  `natpf_prematch.js`, `natpf_phone_watch.js` (`WATCH`), `natpf_battuta.js` (`readServeRule` 30, `matchServe` 63),
  `natpf_kiosk.js` (106), `natpf_new_player.js`, `natpf_match_stats.js` (`tipsOf` 181), `natpf_skill.js`,
  `natpf_phone_racket.js` (`ANTICIPATION_S` 284, `phoneGamePhase` 394, messaggi `rm` 893, `nx` 916, `nm` 968,
  `beginTrial` 1310, `endTrial` 1335, `resetPlayer` 1375).
- `site/js/tennis/`: `racchetta.js` (341), `phone-screen.js` (`phoneView` 45, `rematchOnMsg` 125, `nextOnMsg`,
  `readyView`), `link.js` (`newSessionId` 101, messaggi 357-401), `pairing.js` (`TOKEN_TTL`, `createGate`),
  `stand-pairing.js`, `phone-touch-lock.js`.
- `natpf-desktop/src/main.mjs:42` (`autoplay-policy`).
