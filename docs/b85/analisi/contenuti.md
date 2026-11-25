# Contenuti e priorità · Tennis Simulator (ONLINE) e NATPF Simulator (FIERA)

B85 · 25/11/2026 · analisi in sola lettura (ramo `natpf-simulator`, commit `d483f8b`). Nessun file del repository è stato
toccato.

Schermate in `img/contenuti/`, tutte a 1280×720:

- edizione generica (ONLINE) nei file `g*.jpg`;
- edizione `torino-2026` (FIERA) in `img/contenuti/fiera/`.

Il telefono e il Player 2 vengono dal lavoro sui flussi (`img/flussi/`). Ho guardato di nuovo quelle schermate per
questo documento.

Questo documento non ripete due lavori già fatti:

- i colori del B84 (`docs/b84/critica.md`);
- i percorsi di `flussi.md` (problemi F1-F25).

Qui si parla di **che cosa c'è in ogni schermata, quanto conta, per chi, e se sta al posto giusto**. Quando un problema
è già in `flussi.md`, lo cito con la sua sigla e aggiungo solo la prova nuova.

---

## 0. Metodo

### Fonti

- **Gioco vivo.** Lo script `lavoro-contenuti/inventario.mjs` usa vite sulla porta 3730, un browser solo e Chromium con
  SwiftShader. Porta il gioco in 30 stati con `window.__natpfTennis`. Per ogni stato salva la schermata e l'**inventario**:
  - ogni scritta visibile, con taglia, peso e riquadro;
  - ogni controllo, con la misura e lo stato (scelto o spento);
  - figure, QR e anteprime, con la percentuale di schermo che occupano.

  I dati sono in `img/contenuti/inventario-online.json` e `img/contenuti/fiera/inventario-fiera.json`.
- **Codice.** `natpf-tennis/index.html` per il markup, `src/natpf/*.js` per i testi generati, `site/tennis/racchetta.html`
  e `site/js/tennis/grip-art.js` per la pagina del telefono e la presa.
- **Decisioni.** `docs/PROJECT_MEMORY.md`, `docs/PRODOTTI_FIERA_E_ONLINE.md` §3-4, `docs/b64/ridondanze.md`,
  `docs/b18/t2-4-evento-bambini.md`.

### Come misuro «che cosa domina»

Dall'inventario prendo tre cose: la scritta più grande, il controllo più grande e la figura più grande. Poi guardo se la
cosa più grande risponde alla domanda della schermata. Se non risponde, la schermata non rispetta la regola di TasteSkill
«la cosa più grande risponde alla domanda» (`taste/regole-gioco.md` §1.2).

### Legenda delle tabelle

- **Frequenza**:
  - *sempre*: serve ogni volta che si apre la schermata;
  - *spesso*;
  - *raramente*;
  - *una volta*: la prima volta, o per sistemare qualcosa.
- **Per chi**:
  - **G**: chi gioca;
  - **G1**: chi gioca la prima volta;
  - **E**: chi gioca spesso, l'esperto;
  - **2**: il secondo giocatore;
  - **O**: l'operatore dello stand;
  - **S**: chi sviluppa.
- **Priorità**:
  - **P0**: senza, non si fa il compito della schermata;
  - **P1**: serve spesso, deve stare in vista;
  - **P2**: serve a volte, può stare dietro un clic;
  - **P3**: raro, da esperto, da operatore o da sviluppatore. Va fuori dal percorso di chi gioca.
- **Doppione**: l'altro posto dove c'è la stessa informazione o la stessa azione.

### Visto e dedotto

Quello che sta nelle tabelle è **visto** nel gioco (schermata più inventario). Dove ho solo letto il codice scrivo
*dedotto*.

**Non provati**: telefono vero, webcam vera (questa macchina non ne ha), rete tra due computer, ledwall, Windows.

Due note sulle prove:

- La pagina «Risultato» di un minigioco l'ho aperta con dati finti (`showResult`). La struttura è vera, i numeri e il nome
  del gioco nel titolo no.
- La scritta «Il gioco è aperto da questo computer (localhost)…» compare solo in sviluppo: non la conto.

### TasteSkill in questa analisi

Riferimenti: `taste/regole-gioco.md`, e in `taste/repo-215/skills/taste-skill/references/` i file `app-screens.md`,
`critique.md` e `tells.md`. Li ho usati come lente, in tre modi:

1. **Inventario dei dati e dei compiti** (regole §1.1). È la tabella di ogni schermata: ogni elemento con a cosa serve,
   quanto spesso, per chi.
2. **«La schermata risponde prima alla sua domanda»** e **«la cosa più grande è la risposta»** (§1.2). Insieme a queste,
   **«un ritrovato per schermata»** (§1.3) e **«il compito più frequente a un clic»** (§1.4). Sono le righe Domanda,
   Compito e Domina di ogni schermata, e il quadro del §2.
3. Tre regole per i criteri di giudizio:
   - **«un blocco senza domanda si toglie»** (§1.5);
   - **«una parola per una cosa, nessuna parola della fiera nell'online»** (§1.8);
   - il *tell* **«avvisi doppi: un fatto, un posto»**.

   Da queste vengono la colonna «Doppione», la tassonomia delle impostazioni (§3) e la terminologia (§4).

---

## 1. In breve

1. **Le schermate rispondono al prodotto, non a chi gioca.**
   - Nel menu la cosa più grande è il marchio: «Tennis» a 107,5 px, 2,7 volte il pulsante «Gioca» (40 px).
   - In «Pronto per la partita» la cosa più grande è il titolo (50 px). La risposta a «posso partire?» è un chip da
     15 px in basso, il 13° per taglia su 18.
   - Nella pausa la cosa più grande è il blocco dei volumi, e «Riprendi» (115×46) è più piccolo di «Torna al menu»
     (148×46).
2. **«Chi gioca? Bambino · Ragazzo · Adulto» chiede l'età ma decide la difficoltà.**
   - Le tre descrizioni parlano di tre cose diverse: velocità della palla, forza dell'avversario, adattamento.
   - Un adulto alle prime armi deve scegliere «Ragazzo».
   - Nello stesso schermo le stesse tre parole sono una «fascia» con un'altra regola. Il codice stesso lo scrive:
     «Non è la difficoltà».
   - Dopo, la fine partita dice «Livello Evento» e consiglia il «livello Facile», due nomi che nella scelta non ci sono.
3. **La guida «Come si gioca» mostra un altro gioco.**
   - Tutte e 5 le clip sono girate nell'arena blu della fiera, con i loghi di un circuito professionistico reale sulla
     rete e sui cartelloni. Il pacchetto generico promette «nessun marchio di terzi».
   - Il passo 1 spiega una calibrazione con due colpetti che online non si fa più.
4. **La stessa cosa ha molti nomi.**
   - Il telefono si chiama in cinque modi: telefono, smartphone, racchetta, controller, «Telefono 1».
   - «Racchetta» ha tre significati: il telefono, la racchetta in campo, il modo di controllo (anche la webcam).
   - Il pulsante che manda avanti ha 14 scritte diverse.
   - «Sfida» vuol dire cinque cose diverse.
5. **Le impostazioni sono 69, in 22 schermate, fogli o barre (18 nell'online), più i tasti e l'indirizzo.**
   - Non c'è un posto «io» con nome, mano, lingua e livello. Per questo la stessa scelta si ripete:
     - la mano in 7 posti;
     - lo schermo intero in 5;
     - la visuale in 4;
     - la lingua 2 volte nella stessa vista del telefono.
   - Nelle Opzioni online metà delle righe sono dello stand: Area e ledwall, puntatore, calibrazione dello schermo, un
     parametro dell'indirizzo.
6. **Ci sono parole della fiera nell'online**: «formato fiera» nel riassunto delle impostazioni, «Livello Evento»,
   «Ledwall 2×2», «Nuovo giocatore», «MVP della partita» in una partita da soli, «1° posto nella classifica di oggi» su
   un computer di casa.
7. **I testi spiegano invece di far fare.** Il passo 1 della guida ha 59 parole. La rivincita spiega che «il livello di
   prima è già segnato». In tre schermate c'è una nota che ripete lo stato già scritto nel chip accanto. Il tutorial in
   campo dice la presa due volte nella stessa scheda (paragrafo e tre punti uguali).
8. **Mancano le informazioni che servono a chi torna e a chi sceglie.**
   - Nel menu: lo stato del telefono e una voce «Riprendi».
   - Prima di «Gioca»: chi è l'avversario (non si sceglie: lo decide il personaggio scelto) e che cosa succede dopo
     (10-20 s di scambi di prova).
   - Un record personale: online esistono solo i record «di oggi».
   - In partita: che cos'è l'«Energia», sempre in vista e mai spiegata.
9. **La fine partita risponde bene a «chi ha vinto»** («Vince Ada!» a 100 px, «1 game a 0» a 66 px). Risponde male a
   «e adesso?».
   - Il pulsante più largo è «Nuovo giocatore» (263 px, contro i 226 px di «Gioca ancora»).
   - Lo stesso pulsante si chiama «Gioca ancora» o «Rivincita» secondo il risultato, ma apre la stessa domanda.
   - L'avversario non compare.
   - In sconfitta «Ecco cosa ti è venuto meglio:» è seguito da «1 partita giocata».
10. **La FIERA ha già la struttura più chiara** (pagina della fiera: «Chi gioca?» a 40 px, 15 controlli, Gioca). Il
    **pannello dello stand** invece è il contrario: 21 tessere identiche che mescolano azioni, regole di gioco, tarature
    tecniche del telefono e stati.

---

## 2. Schermata per schermata

### 2.0 Quadro: domanda, compito, che cosa domina

| Schermata | Domanda (una riga) | Compito più frequente · passi | Che cosa domina oggi (misura) | Rispetta? |
|---|---|---|---|---|
| Menu | Come comincio a giocare? (chi torna: riprendo?) | Avviare una partita: 1 clic qui, 9 azioni fino alla prima palla (F1, F2) | Marchio «Tennis» 107,5 px; pulsante «Gioca» 40 px (440×96, il controllo più grande) | In parte |
| Con chi giochi? | Da solo, in due qui o in due a distanza? | Una tessera, 1 clic | Titolo 50 px; 3 tessere uguali 335×266; campo del codice largo 1032 px | Sì |
| Con cosa giochi? | Telefono o webcam? | Una tessera, 1 clic (va avanti da sola) | Titolo 50 px; «Avanti ›» pieno 170×52 anche se la tessera va avanti da sola | In parte |
| Collega il telefono | Il telefono è collegato? Cosa faccio adesso? | Inquadrare il QR (poi va da sola) | Titolo 50 px; QR 220×220 = 5,3 % dello schermo | In parte |
| Collega i due telefoni | I due telefoni sono pronti? (oggi 5 domande: chi, mano, fascia, come, telefoni) | Inquadrare 2 QR, partenza da sola | Titolo 50 px; nomi 26 px; QR 150×150 = 2,4 % ciascuno (più piccoli del QR singolo) | No |
| Pronto per la partita | Posso partire? Cosa manca? Contro chi e dove? | «Gioca» o «Sono pronto» sul telefono: 1 azione | Titolo 50 px; la risposta (chip del telefono) è a 15,1 px, 13ª taglia su 18 | No |
| Altre impostazioni | Che partita, esattamente? | Cambiare la durata: 2 clic più lo scorrimento | Quattro righe uguali; aprendole, «Chi gioca?» e il titolo escono dalla vista | In parte |
| Opzioni | Dove cambio come si vede, si sente e si gioca? | Volume, mano, schermo intero (dedotto) | Nulla: titolo 50 px, poi 10 righe uguali | No |
| Guida «Come si gioca» | Come si colpisce? | Leggere 6 passi | Titolo del passo 35 px; testo fino a 59 parole; clip 10 % (di un'altra arena) | In parte |
| Pannello del telefono | Il telefono è a posto? Cosa faccio? | Inquadrare il QR, o ricollegare | Figura della presa 250×227 (6,2 %) più grande del QR 210×210 (4,8 %) | No |
| Pausa | Riprendo o esco? | «Riprendi»: 1 clic o Esc | Blocco dei 3 volumi in cima; «Riprendi» 115×46, più piccolo di «Torna al menu» 148×46 | No |
| Fine partita | Chi ha vinto e cosa faccio adesso? | Rigiocare: 2 clic (più gli scambi di prova) | «Vince Ada!» 100 px; «Nuovo giocatore» il pulsante più largo (263 px) | Metà sì |
| Rivincita | Stessa partita? | «Gioca»: 1 clic | «Chi gioca?» 46 px; tessere 371×187 | In parte |
| Classifica | Come sto andando? (fiera: chi è il migliore oggi?) | Guardare | Titolo 50 px; contenuto «Ancora nessuna partita oggi» a 16 px | No (online) |
| Minigiochi | Quale gioco provo e cosa devo fare? | Una tessera, poi nome, racchetta, collega | Titolo 50 px; tre tessere uguali; 158 parole | In parte |
| Risultato del minigioco | Quanto ho fatto? E adesso? | «Riprova» | Punteggio 64 px | Sì |
| Allenamento (in campo) | Che colpo faccio adesso e come va? | Fare il gesto | Scheda in basso «Dritto» 33,9 px; campo libero | Sì |
| Invito (host) | Il mio amico è entrato? | «Copia link» | Titolo della pagina 50 px; codice 30 px; «Copia link» 118×46 | In parte |
| Sei il Player 2 | Che cosa devo fare per giocare con lui? | «Collega il telefono ›» | Titolo «Sei il Player 2»; la scelta della visuale è sotto il bordo | In parte |
| Nome (4 varianti) | Come ti chiami? | Scrivere o «Ospite» | «Gioca come Ospite» 20 px, più grande di «Avanti ›» 17 px | In parte |
| Pannello dello stand (FIERA) | Lo stand è a posto? Cosa cambio? | Nuovo giocatore, telefoni, chiudi | 21 tessere identiche; 55 scritte, 28 controlli | No |
| Pagina della fiera (FIERA) | Chi gioca adesso? | Gioca, o «Sono pronto» sul telefono | «Chi gioca?» 40,3 px; tessere 31,7 px; «Gioca ›» | Sì |
| Telefono (pagina della racchetta) | Il mio telefono è pronto? Cosa faccio con lui? | Attiva i sensori, Sono pronto | Cerchio con una parola, pulsante giallo | Sì, con doppioni |

### 2.1 Menu principale

Schermate: `img/contenuti/g01-menu.jpg`, `g01b-menu-fuoco-opzioni.jpg`; fiera `fiera/f01-menu.jpg`.

- **Domanda**: «Come comincio a giocare?». Per chi torna: «Riprendo da dove ero?».
- **Compito**: avviare una partita. «Gioca» apre la scelta della modalità. Fino alla prima palla servono 9 azioni (F1,
  F2).
- **Domina oggi**: il marchio. «Tennis» a 107,5 px, «Simulator» a 38 px. La colonna di sinistra ripete la voce in fuoco
  a 38 px. Il pulsante «Gioca» ha 40 px e 440×96: è il controllo più grande.
- **Numeri**: 20 scritte, 58 parole, 10 taglie, 7 controlli.
- **Giudizio**: in parte. Il controllo giusto è il più grande, ma la scritta più grande non risponde a niente. Mancano
  due informazioni: lo stato del telefono e «riprendi».

| # | Elemento visibile | A cosa serve | Frequenza | Per chi | P | Doppione |
|---|---|---|---|---|---|---|
| 1 | Marchio «Tennis Simulator» (107,5 + 38 px) | Dire che gioco è | una volta | G1 | P2 | Marchio in alto in tutte le altre pagine; intro |
| 2 | Kicker «Tennis 3D · il telefono è la racchetta» (14 px, maiuscolo spaziato) | Promessa del prodotto | una volta | G1 | P2 | Tessera «Smartphone · Racchetta». Dice «telefono», ma si gioca anche con la webcam |
| 3 | Titolo della voce in fuoco: «Gioca», «Opzioni»… (38 px) | Eco della voce scelta | — | — | P3 | È il pulsante a destra (40 px) |
| 4 | Descrizione della voce, per esempio «Una partita contro l'avversario, o contro un amico.» (20 px) | Spiega la voce | una volta | G1 | P2 | Sottotitolo del pulsante («Avversario · Sfida un amico»). Per «Opzioni» dice «Schermo, mano, **visuale** e audio» (`index.html:431`), ma la visuale nelle Opzioni non c'è dal B64 (`index.html:555`) |
| 5 | «Gioca» + «Avversario · Sfida un amico» (440×96) | Entrare nella scelta della partita | sempre | G | P0 | Non nomina «Stesso schermo» (F20) |
| 6 | «Allenamento · Tutorial e colpi» | Imparare i colpi | raramente | G1 | P2 | Tutorial corto in campo; guida |
| 7 | «Minigiochi · Bersagli, precisione, combo» | Giochi brevi a punti | raramente | G, E | P2 | Nella pagina dopo gli stessi giochi hanno nomi inglesi (C15) |
| 8 | «Classifica» (215×52) | I migliori di oggi | raramente online | G | P3 online, P1 fiera | «1° posto nella classifica di oggi» a fine partita |
| 9 | «Opzioni» (215×52) | Regolazioni | raramente | G, E | P2 | Pausa |
| 10 | «Schermo intero» in alto | Ingrandire | una volta per sessione | G | P2 | Opzioni (2 volte), Pausa, tasto F, riga dei tasti |
| 11 | «? Come si gioca» in alto | Guida | una volta | G1 | P1 | Pausa → Aiuto, tasto H, tutorial in campo, Allenamento |
| 12 | Riga dei tasti «↑ ↓ ← → scegli · Invio conferma · H come si gioca · F schermo intero» (13 px) | Scorciatoie | raramente | E | P3 | Pulsanti in alto |
| — | **Non c'è**: stato del telefono; nome di chi gioca; ultima partita o «Gioca come l'ultima volta»; livello di partenza | | | | | |

FIERA: in più c'è la riga dei partner («Un progetto per le…», 12 px). Con la modalità fiera accesa il menu è sostituito
dalla pagina della fiera (§2.21).

### 2.2 Con chi giochi? (modalità)

Schermata: `img/contenuti/g02-modalita.jpg`.

- **Domanda**: «Da solo, in due qui o in due a distanza?».
- **Compito**: una tessera, 1 clic. La tessera va avanti da sola.
- **Domina oggi**: la domanda come titolo (50 px) e tre tessere uguali da 335×266. Bene. Sotto, il codice d'invito sta
  in un riquadro tratteggiato largo 1032 px: largo quanto tutta la fila di tessere.
- **Numeri**: 27 scritte, 106 parole, 9 taglie, 8 controlli.
- **Giudizio**: sì per la domanda. Il codice d'invito però serve raramente, e solo all'ospite, eppure ha la stessa
  larghezza della scelta principale.

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione |
|---|---|---|---|---|---|---|
| 1 | Titolo «Con chi giochi?» | La domanda | sempre | G | P0 | — |
| 2 | Tappe «1 Modalità — 2 — 3 — 4» | Dove sono nel percorso | sempre | G1 | P2 | Le tappe dopo la prima non hanno nome. Il percorso cambia lunghezza secondo la tessera (F14) |
| 3 | «Contro l'avversario» + «Da solo, contro un avversario guidato dal gioco: facile, esperto o Leggenda.» + chip «1 giocatore», «Telefono o webcam» | Partita da soli | spesso | G | P0 | Nomina tre livelli. Nella pagina dopo si chiamano «Bambino, Ragazzo, Adulto» ed «Esperto, Leggenda» (C4) |
| 4 | «Sfida un amico» + «Uno contro uno, ognuno sul suo computer.» + chip «2 giocatori · 2 computer in rete», «Ognuno con il suo telefono o la sua webcam» | Partita a distanza | raramente | G | P0 | I chip ripetono la descrizione |
| 5 | «Stesso schermo» + «Uno contro uno sullo stesso computer, lo schermo diviso in due.» + chip «2 giocatori · 2 telefoni», «Player 1 a sinistra, Player 2 a destra» | Due giocatori, un computer | raramente | G | P0 | Come sopra |
| 6 | «Hai un codice d'invito? Scrivilo qui» + campo «AT-K3ZQ» + «Entra ›» | Entrare nella partita di un amico senza il link | raramente | 2 | P2 | Il link d'invito, che è la via normale |
| 7 | «‹ Indietro», riga dei tasti, «Schermo intero», «Come si gioca» | Navigazione | — | — | P2 | In ogni pagina |

### 2.3 Con cosa giochi? (racchetta)

Schermata: `img/contenuti/g03-racchetta.jpg`.

- **Domanda**: «Telefono o webcam?».
- **Compito**: una tessera, 1 clic. Va avanti da sola (`natpf_lobby.js:221`).
- **Domina oggi**: titolo 50 px, due tessere da 509×227, «Avanti ›» giallo pieno da 170×52.
- **Giudizio**: in parte. Il pulsante principale è «Avanti», ma con la tessera non serve (F20). Ogni tessera ha quattro
  descrittori. La mano sta qui, a metà percorso.

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione |
|---|---|---|---|---|---|---|
| 1 | Tessera «Smartphone», tag «Racchetta», «Il telefono è la racchetta: lo tieni nel palmo», «Si collega con un QR» | Scelta del telefono | sempre | G | P0 | Quattro descrittori per una scelta |
| 2 | Tessera «Webcam», tag «Mano libera», «Colpisci a mano libera davanti alla webcam», «Senza telefono» | Scelta della webcam | raramente | G | P0 | Come sopra |
| 3 | Mouse e tastiera | Giocare senza nulla | — | G | **manca** | Compare solo dopo la parola «natpf» (F4) |
| 4 | «Giochi con la mano: Destra · Sinistra» (etichetta 14 px maiuscola) | Mancini | una volta | G (mancini) | P1 per i mancini, P2 per gli altri | Altri 6 posti (§3). Decisione dell'utente del 17/11: la mano resta com'è |
| 5 | «Avanti ›» | Andare avanti | quasi mai | — | P3 | La tessera |
| 6 | «‹ Indietro», tappe, tasti | Navigazione | — | — | P2 | — |

### 2.4 Collega il telefono

Schermate: `img/contenuti/g04-collega-telefono.jpg`; `img/flussi/singolo-06-pc-collega.jpg`.

- **Domanda**: «Il mio telefono è collegato? Cosa faccio adesso?».
- **Compito**: inquadrare il QR. Poi la pagina va avanti da sola.
- **Domina oggi**: il titolo (50 px, circa 400 px di larghezza). Il QR è 220×220, cioè il 5,3 % dello schermo. I tre
  passi hanno titoli da 20 px. Il passo corrente è evidenziato: bene.
- **Giudizio**: in parte. Il QR è l'oggetto dell'azione e il telefono deve leggerlo anche da lontano, ma resta più
  piccolo del blocco del titolo.

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione |
|---|---|---|---|---|---|---|
| 1 | QR (220×220) | Aprire la pagina della racchetta sul telefono | sempre (online: a ogni caricamento, F2) | G | P0 | Pannello del telefono (QR 210×210) |
| 2 | «Apri il link del controller ↗» (14 px) | Aprire la pagina su questo dispositivo | raramente | S | P3 | Dice «controller» (C13) |
| 3 | Passo 1 «Inquadra il QR · Con la fotocamera del telefono, poi tocca il link.» | Istruzione | sempre | G1 | P0 | — |
| 4 | Passo 2 «Tocca «Attiva i sensori» · Sul telefono; su iPhone poi «Consenti».» | Istruzione | sempre | G1 | P0 | Il telefono dice la stessa cosa |
| 5 | Passo 3 «Tieni il telefono come un manico» + 25 parole + foto della presa | La presa | una volta | G1 | P1 | Guida passo 1, tutorial in campo, pannello del telefono, pagina dei due telefoni, lezione dell'Allenamento (F10) |
| 6 | «Senza telefono? Usa la webcam» (link) | Cambiare racchetta | raramente | G | P2 | «Con cosa giochi?» |
| 7 | «In campo ›» (spento finché il telefono non è collegato) | Andare avanti | quasi mai: va da sola | — | P3 | — |
| 8 | «Prima volta su questo telefono» (certificato, solo in rete locale) | Preparare il telefono | una volta | O | P3 | Online è nascosto |
| — | **Non c'è**: un codice corto da scrivere sul telefono se la fotocamera non legge il QR | | | | | |

### 2.5 Collega i due telefoni (stesso schermo)

Schermate: `img/contenuti/g05-collega-due-telefoni.jpg`; `img/flussi/stesso-13-pc-p1-pronto.jpg`.

- **Domanda**: «I due telefoni sono pronti?». Oggi la pagina risponde a cinque domande insieme: chi gioca, che mano, che
  fascia, telefoni o webcam, telefoni pronti (F6).
- **Compito**: inquadrare due QR. Poi la partita parte da sola.
- **Domina oggi**: titolo 50 px, nomi dei giocatori 26 px. I due QR sono 150×150, il 2,4 % ciascuno: più piccoli del QR
  della pagina con un telefono solo (220×220).
- **Numeri**: 44 scritte, 163 parole, 15 taglie, 20 controlli.
- **Giudizio**: no. Le cose P0 (i QR) sono le più piccole della pagina.

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione |
|---|---|---|---|---|---|---|
| 1 | Campi «Player 1 · sinistra [Player 1]» e «Player 2 · destra [Player 2]» | Nomi | una volta | G, 2 | P2 | Il telefono chiede «Come ti chiami?» (F24) |
| 2 | «Due telefoni · Una webcam per due» | Come si gioca | una volta | G | P1 | «Con cosa giochi?» (qui non passa) |
| 3 | Scheda di ciascuno: nome 26 px, «gioca a sinistra», distintivo «In attesa», QR, «Apri il link ↗», «Inquadra il QR · Con la fotocamera del telefono, poi tocca il link» | Collegare ogni telefono | sempre | G, 2 | P0 | — |
| 4 | Mano «Destra · Sinistra» (×2) | Mancini | una volta | G, 2 | P2 | Altri 6 posti |
| 5 | Fascia «Bambino · Ragazzo · Adulto» (×2) | Aiuto al più giovane | una volta | G, 2 | P2 | Stesse parole di «Chi gioca?» con un'altra regola (C3) |
| 6 | Barra «Si parte da soli quando siete pronti tutti e due · Aspetto Player 1 (inquadra il QR) e Player 2 (inquadra il QR).» | Che cosa manca | sempre | G | P1 | Ripete «Inquadra il QR» delle schede: in vista la stessa istruzione compare 4 volte |
| 7 | «Presa a racchetta: telefono disteso nel palmo, cima in avanti, schermo verso lo schermo di gioco. Ognuno segue i passi sul suo telefono.» | Presa | una volta | G1 | P3 | Tutorial nella metà dello schermo: nella vista `stesso-13` la presa è scritta 3 volte (paragrafo, tre punti, questa riga) |
| 8 | «Impostazioni partita ›» (spento) | Portare alla pagina Pronto | quasi mai | — | P3 | La pagina Pronto, che quasi nessuno vede (F6) |
| 9 | «Gioca senza calibrare» (link, nascosto nella vista misurata) | Saltare la prova | raramente | G | P3 | «Salta ›» sul telefono |
| — | **Non c'è**: campo, personaggi, durata. Stanno nella pagina che si salta | | | | | |

### 2.6 Pronto per la partita

Schermate: `img/contenuti/g06-pronto.jpg` (telefono non collegato), `g06c-pronto-stesso-schermo.jpg`,
`img/flussi/singolo-15-pc-partita.jpg` (telefono collegato, dopo gli scambi di prova).

- **Domanda**: «Posso partire? Cosa manca?». Poi: «Contro chi e dove?».
- **Compito**: «Gioca», oppure «Sono pronto» sul telefono. Una sola azione.
- **Domina oggi**:
  - il titolo «Pronto per la partita» (50 px), poi «Tennis» del marchio (34 px);
  - le tre tessere «Bambino · Ragazzo · Adulto» (24 px);
  - «VS» (23 px).

  Lo stato del telefono, cioè la risposta alla domanda, è il chip «Telefono: telefono scollegato» a 15,1 px: 13ª taglia
  su 18. Le anteprime dei campi sono 80×45 px (0,4 % ciascuna). I ritratti sono 69×87 px, con nomi da 12,8 px.
- **Numeri**: 47 scritte in vista e 13 fuori, 90 parole, **18 taglie**, 22 controlli in vista e 13 personaggi fuori.
- **Giudizio**: no. La cosa più grande è un titolo che afferma «pronto» anche quando non lo è.

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione |
|---|---|---|---|---|---|---|
| 1 | Titolo «Pronto per la partita» | Nome della pagina | — | — | P2 | Dice «pronto» anche con il telefono scollegato. Con la sfida a distanza diventa «Sfida un amico», nello stesso schermo «Stesso schermo» |
| 2 | Riquadro «Il gioco impara dai tuoi primi colpi · Scegli la partita e premi «Gioca»» (solo dopo gli scambi di prova) | Spiegazione | una volta | G1 | P3 | Spiega il pulsante accanto |
| 3 | «Chi gioca?» (20 px) + «Bambino · Ragazzo · Adulto» con descrizioni (14 px) | Livello | spesso | G | P1 | Rivincita (stessa scelta, tessere 371×187 invece di 335×78); pagina della fiera; «Livelli per esperti» |
| 4 | «Campo»: 4 anteprime con nome («Terra ros…» tagliato) | Dove si gioca | raramente (preferenza ricordata) | G | P2 | — |
| 5 | «Tu · Leo VS Avversario · Omar» (tag 10,9 px, nomi 12,8 px) | Chi contro chi | sempre | G | P1 | L'avversario non si sceglie: è il personaggio a metà elenco da quello scelto (`natpf_personaggi_generici.js:258-263`) |
| 6 | Carosello di 20 ritratti (7 in vista) con frecce ‹ › | Il proprio personaggio | raramente (ricordato) | G | P2 | — |
| 7 | «Altre impostazioni · 1 game · singolare · 3ª persona ›» | Riassunto e porta alle regole | spesso | G, E | P2 | Riassunto utile. Nello stesso schermo dice «formato fiera» (C5) |
| 8 | Nota «Telefono da ricollegare: con «Gioca» compare il QR.» | Stato e rimedio | sempre | G | P1 | Il chip in basso (#10): due posti per un fatto |
| 9 | «‹ Indietro» | Torna al QR | raramente | G | P2 | Porta a «Collega», anche con il telefono già collegato (F13) |
| 10 | Chip «Telefono: telefono scollegato» / «Telefono: scrive il nome» | Stato del telefono | sempre | G | **P0** | La nota (#8). Nello stesso schermo due chip «Player 1: …», «Player 2: …» |
| 11 | «Riscaldati prima» | Riscaldamento | raramente | G1 | P3 | Allenamento. Compare subito dopo gli scambi di prova |
| 12 | «Gioca ›» | Partire | sempre | G | P0 | «Sono pronto» sul telefono |
| 13 | Tappe con tre spunte, marchio, «Schermo intero», «Come si gioca» | Navigazione | — | — | P2-P3 | — |
| — | **Non c'è**: che cosa succede dopo «Gioca» (conto di 3 s e 10-20 s di scambi di prova, F3); il nome di chi gioca (lo chiede il telefono, F24); quanto è forte l'avversario; quanto dura la partita in minuti | | | | | |

### 2.7 Altre impostazioni

Schermate: `img/contenuti/g07-pronto-altre.jpg`, `g07b-pronto-altre-fondo.jpg`.

- **Domanda**: «Che partita, esattamente?».
- **Compito**: cambiare la durata (dedotto: è l'unica regola che chi rigioca a casa vuole cambiare spesso). Servono 2 clic
  e uno scorrimento.
- **Domina oggi**: quattro righe uguali, etichetta 14 px maiuscola e controlli 15 px. Aprendo il blocco, la pagina
  scorre: «Chi gioca?» e il titolo escono dalla vista, e il riassunto sparisce.
- **Giudizio**: in parte. Le regole stanno insieme, ma livello per esperti e visuale non sono regole della partita.

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione |
|---|---|---|---|---|---|---|
| 1 | «Livelli per esperti: Esperto · Leggenda» | Avversario più forte | raramente | E | P2 | Concetto di «Chi gioca?» (#3 di §2.6), separato in due posti |
| 2 | «Formato: Singolare 1v1 · Doppio 2v2» | Doppio | raramente | E | P2 | — |
| 3 | «Durata: 1 game · Al meglio di 3 · Al meglio di 5» | Lunghezza | spesso a casa | G | P1 | «Al meglio di 3» qui vuol dire 3 game: chi conosce il tennis legge «3 set» |
| 4 | «Batte per primo: Tu · Avversario · Sorteggio» (solo quando conta, B64) | Chi serve | raramente | E | P3 | Regola «Battuta» dello stand, fissa nel generico |
| 5 | «Visuale: 3ª persona · 1ª persona» | Telecamera | raramente | G | P2 | Pausa, tasto V, foglio del Player 2. Il menu dice che sta nelle Opzioni |

### 2.8 Opzioni

Schermate: `img/contenuti/g08-opzioni.jpg`, `g08b-opzioni-fondo.jpg`; fiera `fiera/f02-opzioni.jpg`.

- **Domanda**: «Dove cambio come si vede, si sente e si gioca?».
- **Compito** (dedotto): volume, mano, schermo intero.
- **Domina oggi**: niente. Titolo 50 px, poi 10 righe uguali. La pagina è alta 948 px in un riquadro di 564 px. 5
  controlli stanno sotto il bordo (F9).
- **Giudizio**: no. L'ordine è quello dello stand (schermo, area e puntatore in cima) e non ci sono gruppi.

| # | Riga | A cosa serve | Frequenza | Per chi | P | Doppione o nota |
|---|---|---|---|---|---|---|
| 1 | «Schermo: Schermo intero» (azione) + «All'avvio: Schermo intero · Finestra» | Schermo intero subito e all'avvio | una volta | G | P2 | Barra in alto, Pausa, F. «Schermo intero» due volte nella stessa riga con due significati (B84 §16) |
| 2 | «Area: Intero · Ledwall 2×2 · Ledwall 3×2» + «Calibra lo schermo…» | Ledwall | una volta | O | P3 | Online non serve. Parola della fiera (C5) |
| 3 | «Puntatore: Normale · Grande» | Mouse sul ledwall | una volta | O | P3 | Online non serve |
| 4 | «Giochi con la mano: Destra · Sinistra» | Mancini | una volta | G | P2 | Altri 6 posti |
| 5 | «Segnale del momento giusto: Di base · Sì · No» | Aiuto sul tempo | raramente | G1 | P2 | «Di base» vuol dire «acceso con Bambino e Adulto»: lo dice solo il `title` del pulsante (`index.html:548`) |
| 6 | «Scia della palla: Sì · No» | Effetto | raramente | E | P3 | — |
| 7 | «Movimenti come nel video: Sì · No» | Prova del B23 sul trailer | quasi mai | S | P3 | Il nome non dice che cosa cambia (F20) |
| 8 | «Rimbalzo realistico: Sì · No» (solo online) | Fisica | raramente | E | P2 | — |
| 9 | «Volumi: Musica 65 · Effetti 85 · Voci 90» | Audio | raramente | G | P1 | Pausa: stessi cursori, più «Musica Sì» e «Voce Sì» |
| 10 | «Telefono: Dimentica pallonetto e palla corta imparati · Rivedi l'intro» | Due azioni senza rapporto | quasi mai | E, S | P3 | «Rivedi l'intro» non riguarda il telefono |
| 11 | Nota «Monitor, proiettore o ledwall: «Calibra lo schermo…» regola formato e bordi visibili. Area in pixel esatti: ?area=x,y,larghezza,altezza nell'indirizzo.» | Istruzioni tecniche | quasi mai | O, S | P3 | Parametro dell'indirizzo mostrato a chi gioca |
| 12 | «Aggiornamenti» (solo nel programma Windows) | Versione | raramente | O | P3 | — |
| — | **Non c'è**: lingua del computer (solo sul telefono, B72); comandi da tastiera; nome; livello di partenza; visuale (promessa dal menu); versione, crediti, privacy | | | | | |

### 2.9 Guida «Come si gioca»

Schermate: `img/contenuti/g13-guida-1.jpg`, `g13b-guida-3.jpg`. Le clip della guida sono in `g13c-guida-clip-colpisci.jpg`
e `g13d-guida-clip-altre.jpg`, ritagliate da `natpf-tennis/public/guide/*.jpg`.

- **Domanda**: «Come si colpisce?».
- **Compito**: capire presa e colpo in un minuto, in 6 passi.
- **Domina oggi**: il titolo del passo (35 px) e il testo «Cosa fai tu» (21,6 px), lungo fino a 59 parole al passo 1.
  La figura o la clip occupa il 10 % dello schermo.
- **Giudizio**: in parte. Un passo per scheda va bene. Ma il testo è lungo, e la clip mostra un'altra arena con altri
  marchi.

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione o nota |
|---|---|---|---|---|---|---|
| 1 | «Guida · Passo 1 di 6» (12,9 px, maiuscolo spaziato) + «Come si gioca» | Dove sono | sempre | G1 | P2 | Il tutorial in campo si chiama anche lui «Come si gioca», con 5 schede (F10) |
| 2 | Schede «Smartphone · Webcam» (e «Mouse e tastiera») | Testi per la racchetta | una volta | G1 | P1 | — |
| 3 | «×» chiudi | Uscire | sempre | G | P1 | «Fine» sull'ultima scheda |
| 4 | Figura della presa (passo 1) o clip (passi 2-6) | Mostrare | sempre | G1 | P0 | **Tutte e 5 le clip sono girate nell'arena blu della fiera** (file del 18/10, commit `46943a8`), con i loghi di un circuito professionistico reale sulla rete e sui cartelloni. Non sono i campi di Tennis Simulator (C6) |
| 5 | Numero e titolo del passo: «Impugna la racchetta», «Il giocatore corre da solo», «Colpisci quando la palla arriva», «Scegli dove va la palla», «Il servizio», «Colpi speciali» | Il punto | sempre | G1 | P0 | — |
| 6 | «Cosa fai tu» (21,6 px; passo 1: 59 parole) | Istruzione | sempre | G1 | P0 | Passo 1: «Poi due colpetti, un dritto e un rovescio: il telefono impara il tuo gesto» (`natpf_onboarding.js:21`). Online non succede: la calibrazione è «Giocando», con gli scambi di prova (C7) |
| 7 | «Cosa succede in campo» (passo 3: 31 parole) | Che cosa vedrò | sempre | G1 | P1 | Passo 2: «Visuale: nel menu o con V», ma nel menu non c'è (F19) |
| 8 | Puntini, «‹ Indietro», «Avanti ›» o «Fine» | Navigazione | sempre | G1 | P1 | — |
| — | **Non c'è**: gli scambi di prova prima di ogni partita; l'«Energia» (barra sempre in vista in partita, `natpf_power_hud.js:9`, `:50`); il punteggio del tennis (15-30-40, game) per chi non lo conosce; che cosa fare se il telefono si scollega | | | | | |

### 2.10 Pannello del telefono

Schermate: `img/contenuti/g16-pannello-telefono.jpg`; `img/flussi/1v1-18-pc2-qr.jpg`.

Si apre in quattro casi: per il Player 2; da Pausa → Telefono; con «Gioca» quando il telefono non è pronto; dopo 20 s di
telefono perso.

- **Domanda**: «Il telefono è a posto? Che cosa faccio?».
- **Compito**: inquadrare il QR, oppure ricollegare.
- **Domina oggi**: la figura della presa (250×227, 6,2 %) è più grande del QR (210×210, 4,8 %). Le cinque tappe sono
  scritte a 12,5 px.
- **Giudizio**: no. Al passo 1 la cosa più grande è il passo 2.

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione o nota |
|---|---|---|---|---|---|---|
| 1 | Kicker «Racchetta · smartphone» | Contesto | — | — | P3 | — |
| 2 | «Collega il telefono» | Titolo | sempre | G | P1 | Stesso titolo della pagina «Collega», che però è fatta in un altro modo (F11) |
| 3 | Tag «Scansiona il QR» | Che cosa fare | sempre | G | P3 | Ripete lo stato sotto («Inquadra il QR…»): «scansiona» e «inquadra» per la stessa azione |
| 4 | Tappe «1 Collega · 2 Impugna · 3 Prova · 4 Verifica · 5 Pronto» | Avanzamento | sempre | G | P2 | Calibrazione a tappe che online non si fa (F11) |
| 5 | QR | Collegare | sempre | G, 2 | P0 | Pagina «Collega» |
| 6 | «Apri il link del controller ↗» | Aprire qui | raramente | S | P3 | «controller» |
| 7 | Figura della presa | Presa | una volta | G1 | P1 dopo il collegamento | 5 altri posti (F10) |
| 8 | Stato «Inquadra il QR con la fotocamera del telefono» | Che cosa fare | sempre | G | P0 | Tag (#3) |
| 9 | Fino a 8 pulsanti secondo la tappa: Conferma la racchetta, Rifai i gesti, Inverti direzioni, Salta l'impugnatura, Ricalibra, Calibra con i gesti, Salta la calibrazione, Scollega | Riparare | quasi mai | E, S | P3 | Telefono (Ricalibra, Ricollega, Scollega) |
| 10 | «Torna alla lobby» / «Torna al campo» / «Continua ›» | Uscire | sempre | G | P1 | «lobby» compare solo qui (`natpf_ui.js:1019`) |

### 2.11 Pausa

Schermata: `img/contenuti/g19-pausa.jpg`, con il mouse. Con il telefono si aggiungono «Telefono» e «Moviola», con la
webcam «Movimento» (`natpf_pause.js:73-80`).

- **Domanda**: «Riprendo o esco?».
- **Compito**: «Riprendi» (1 clic o Esc).
- **Domina oggi**: in cima i tre cursori del volume. Sotto, 6 tessere da 247×64. «Riprendi ›» misura 115×46: dopo i
  cursori è il controllo più piccolo della pausa, più piccolo di «Torna al menu» (148×46).
- **Numeri**: 22 scritte, 11 controlli.
- **Giudizio**: no. Il compito più frequente ha il bersaglio più piccolo.

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione o nota |
|---|---|---|---|---|---|---|
| 1 | «Partita in pausa» + «Pausa» (36 px) | Titolo | sempre | G | P2 | Due titoli che dicono la stessa cosa |
| 2 | Cursori «Musica · Effetti · Voci» | Audio | raramente | G | P2 | Opzioni |
| 3 | «Musica: Sì» | Musica on/off | raramente | G | P3 | Cursore della musica |
| 4 | «Voce: Sì» | Voce on/off | raramente | G | P3 | Cursore «Voci»: «voce» e «voci» per la stessa cosa |
| 5 | «Visuale: 3ª persona» | Telecamera | raramente | G | P2 | Altre impostazioni, tasto V |
| 6 | «Schermo: Schermo intero» | Schermo | raramente | G | P3 | Tasto F, barra del menu, Opzioni |
| 7 | «Movimento: Automatico» (webcam) | Webcam | raramente | G | P3 | Pagina «Collega» con la webcam |
| 8 | «Moviola: Rivedi il punto» (telefono, dopo un punto) | Rivedere | raramente | G | P2 | Tasto R, mai scritto (F19) |
| 9 | «Telefono: Ricalibra» | Sistemare il telefono | raramente | G | P1 quando il telefono non va | Pagina del telefono |
| 10 | «Aiuto: Come si gioca» | Guida | raramente | G1 | P2 | Chiusa la guida non si torna alla pausa (F13) |
| 11 | «Diagnostica: Registra la sessione» | Registro per chi sviluppa | quasi mai | S | P3 | Pannello dello stand. Online è visibile a chi gioca |
| 12 | «Torna al menu» (conferma con il secondo clic) | Uscire | raramente | G | P1 | — |
| 13 | «Riprendi ›» | Tornare a giocare | sempre | G | **P0** | Esc |
| — | **Non c'è**: punteggio e chi serve (il tabellone resta sotto il velo); stato del telefono; «Ricomincia la partita» | | | | | |

### 2.12 Fine partita e Rivincita

Schermate: `img/contenuti/g20-fine-vinta.jpg`, `g22-fine-persa.jpg`, `g21-rivincita.jpg`; fiera
`img/flussi/fiera-05-pc-fiera-fine-partita.jpg`.

- **Domanda**: «Chi ha vinto e che cosa faccio adesso?».
- **Compito** online: rigiocare con le stesse scelte, oppure cambiare qualcosa.
- **Domina oggi**:
  - «Vince Ada!» a 100 px, ed è giusto;
  - il punteggio «1 game a 0» a 66 px, giusto anche questo;
  - la card (274×343, 10,2 %);
  - tra i pulsanti il più largo è «Nuovo giocatore» (263 px, rosa). «Gioca ancora» è largo 226 px, «Menu» 128 px.
- **Giudizio**: metà sì. Risponde bene a «chi ha vinto», male a «che cosa faccio adesso».

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione o nota |
|---|---|---|---|---|---|---|
| 1 | «Fine partita · livello Evento» (16 px) | Contesto | — | — | P3 | «Livello Evento» anche nella card: due volte. Nome interno del livello (C4) |
| 2 | «Vince Ada!» / «Bella sfida, Ada!» (100 px) | Chi ha vinto | sempre | G | P0 | — |
| 3 | In sconfitta: «Ha vinto l'avversario questa volta. Ecco cosa ti è venuto meglio:» (23,8 px) | Consolare | sempre | G | P2 | Dopo questa frase si legge «1 partita giocata», che non è una cosa venuta bene |
| 4 | «1 game a 0» (66 px) | Risultato | sempre | G | P0 | — |
| 5 | Card: ritratto, nastro «MVP della partita» o «Bella sfida», nome, «Livello Evento» | Ricordo della partita | sempre | G | P1 | «MVP» in una partita da soli; «Livello Evento» ripetuto |
| 6 | Medaglie «Game a zero · un game a zero», «Prima volta · prima partita» | Trofei | spesso | G | P2 | Ogni didascalia ripete il suo titolo |
| 7 | In sconfitta: «Prossimo trofeo: Cecchino di bronzo · colpisci quando l'anello diventa verde» | Obiettivo | spesso | G | P1 | Bene: è un'azione |
| 8 | Statistica «+ 4 punti vinti» o «1 partita giocata» | Numero | sempre | G | P1 | Una sola statistica |
| 9 | Pillola «1° posto nella classifica di oggi» o «Prossima volta prova il livello Facile» | Posizione o consiglio | sempre | G | P2 | Classifica di un solo computer per un giorno. «Facile» non esiste dove si sceglie (lì è «Ragazzo») |
| 10 | «Menu» | Uscire | raramente | G | P1 | — |
| 11 | «Nuovo giocatore» (rosa, il più largo) | Persona nuova (stand) | quasi mai online | O | P3 online | Pannello dello stand |
| 12 | «Gioca ancora» (vinta) / «Rivincita» (persa) | Rigiocare | sempre | G | P0 | Stesso pulsante, due nomi (`natpf_match_stats.js:316`), stessa domanda dopo (F16) |
| — | **Non c'è**: l'avversario (nome e ritratto); una statistica sui colpi; «cambia livello» o «più lunga» in un clic | | | | | |

**Rivincita** (`g21-rivincita.jpg`):

- kicker «Rivincita» (23 px);
- «Chi gioca?» (46 px);
- frase «Il livello di prima è già segnato: cambialo se serve e premi «Gioca»» (13 parole);
- tre tessere da 371×187;
- «‹ Indietro», «Altre impostazioni», «Gioca».

**Domanda vera**: «Stessa partita?». La pagina invece richiede il livello. Le tessere sono **più grandi** di quelle di
«Pronto» (371×187 contro 335×78): la stessa scelta ha più peso dopo la partita che prima.

### 2.13 Classifica

Schermate: `img/contenuti/g11-classifica-vuota.jpg`, `g24-classifica-dopo-due-partite.jpg`.

- **Domanda**: online «Come sto andando?». In fiera «Chi è il migliore oggi?».
- **Compito**: guardare.
- **Domina oggi**: il titolo (50 px). Il contenuto è «Ancora nessuna partita oggi» a 16 px.
- **Giudizio**: no online. A casa la pagina è quasi sempre vuota, o ha una riga sola.

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione o nota |
|---|---|---|---|---|---|---|
| 1 | «Classifica del giorno» + «Si azzera ogni giorno. Compare solo il nickname.» | Titolo e regola | sempre | G | P2 | La regola spiega il dato invece di mostrarlo |
| 2 | Schede «Partite · Target Rush · Precision · Combo Challenge» | Scegliere la classifica | sempre | G | P1 | Nomi inglesi (C15). Resta sull'ultima scheda di un minigioco (`natpf_lobby.js:407`, dedotto): in `g24` dopo due partite si vede «Ancora nessun risultato oggi» |
| 3 | Elenco (vuoto) | I risultati | sempre | G | P0 | Fine partita «1° posto…» |
| 4 | Nota a 13 px: «Partite contro l'avversario. Prima le partite vinte, poi le perse, ognuna per punteggio. Punteggio = % di punti vinti × livello (Bambini ×1 · Facile ×1,1 · Evento ×1,4 · …)» (`natpf_lobby.js:397`, `natpf_match_stats.js:33`) | Regola del punteggio | quasi mai | E | P3 | Livelli con i nomi interni (C4) |
| 5 | Tappe «1 2 3 4» senza nomi | — | — | — | — | Non c'è un percorso (F14) |
| — | **Non c'è** (online): record personale di sempre; ultime partite; progressi | | | | | |

### 2.14 Minigiochi e Risultato

Schermate: `img/contenuti/g09-minigiochi.jpg`, `g10-nome-minigioco.jpg`, `g12-risultato-minigioco.jpg` (dati finti).

- **Domanda**: «Quale gioco provo e che cosa devo fare?».
- **Compito**: una tessera. Poi vengono nome, racchetta e collegamento (F25).
- **Domina oggi**: il titolo (50 px) e tre tessere uguali da 335×318. Ci sono 158 parole, la pagina più parlata del menu
  dopo quella dei due telefoni.
- **Giudizio**: in parte.

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione o nota |
|---|---|---|---|---|---|---|
| 1 | «Minigiochi · Record, medaglie e classifica del giorno.» | Titolo e promessa | sempre | G | P2 | — |
| 2 | «Livello 1 · 0/500 XP» + tre medaglie «0 0 0» (in alto a destra) | Progressi | raramente | E | P3 | «Livello» con un altro significato (C4). Niente dice come si sale |
| 3 | Nome della tessera: «Target Rush», «Precision», «Combo Challenge» (26 px) | Quale gioco | sempre | G | P0 | Il menu dice «Bersagli, precisione, combo» (C15) |
| 4 | Frase: «Un minuto per abbattere più bersagli possibile.» ecc. (15 px) | Che cosa si fa | sempre | G | P0 | — |
| 5 | Tre chip di regole a 12 px: «Bersagli 3D, anche mobili», «Centro 50 · anello 30 · bordo 10», «Combo fino a ×4 · bersaglio d'oro +5"» | Regole del punteggio | raramente | E | P3 | Si capiscono solo dopo aver giocato |
| 6 | «Bronzo a 250 punti» (14 px) | Obiettivo | spesso | G | P2 | — |
| 7 | «Nessun record oggi: il primo è tuo» (13 px) | Record | spesso | G | P2 | Solo il record di oggi, mai il proprio record |
| 8 | «Serve solo un nickname per la classifica (o «Gioca come Ospite»).» | Avviso | una volta | G1 | P3 | Lo ripete il foglio del nome subito dopo |

**Risultato** (`g12`):

- kicker con il nome del gioco;
- «Bravo, Ospite!» (50 px) e il punteggio (64 px: bene, la cifra più grande è la risposta);
- «+40 XP · livello 1», «3 bersagli d'oro»;
- «Fuori classifica: hai giocato come Ospite»;
- quattro pulsanti: «Riprova ›» (giallo), «Nuovo giocatore» (rosa), «Classifica», «Menu».

«Nuovo giocatore» online è P3. Quattro pulsanti con tre stili per un compito, «Riprova».

### 2.15 Allenamento (in campo)

Schermata: `img/contenuti/g17-allenamento-esercizio.jpg`, con mouse e tastiera. La lezione (presa, mano, posizione) e il
tutorial completo di 11 schede per il telefono non li ho visti: sono *dedotti* da `natpf_training.js:48-49`, `:245`.

- **Domanda**: «Che colpo faccio adesso e come va?».
- **Compito**: fare il gesto chiesto.
- **Domina oggi**: la scheda in basso a sinistra, «Dritto» a 33,9 px. Il campo resta libero: bene.
- **Giudizio**: sì.

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione o nota |
|---|---|---|---|---|---|---|
| 1 | «Allenamento · 1 di 6» + tappe (si legge solo la prima, «Dritto»; le altre 5 hanno l'etichetta nascosta) | Dove sono | sempre | G | P1 | — |
| 2 | «Avanti ›» e «Salta tutto ›» (stesso peso, in alto a destra) | Saltare | raramente | G | P2, P3 | Due modi di saltare, uguali alla vista |
| 3 | «Al servizio» sopra il giocatore durante l'esercizio di dritto | — | — | — | — | Visto in `g17`: è la casella della partita, in un esercizio che non è un servizio |
| 4 | Scheda «Dritto · Spazio quando la palla arriva · Aspetta · 0 di 2 · ●●» | Compito e stato | sempre | G | P0 | — |
| 5 | Barra «Energia» in basso a sinistra | — | — | — | P3 in allenamento | Mai spiegata |
| 6 | ❚❚ | Pausa | raramente | G | P1 | — |

### 2.16 Sfida a distanza: invito (host) e «Sei il Player 2» (ospite)

Schermate: `img/contenuti/g14-sfida-racchetta-invito.jpg`, `g15-sfida-pronto.jpg`; `img/flussi/1v1-16-pc2-stanza.jpg`,
`1v1-22-pc2-pronto.jpg`.

**Host.**

- **Domanda**: «Il mio amico è entrato?».
- **Compito**: mandargli il link («Copia link»).
- **Domina oggi**: il titolo della pagina sotto (50 px, «Con cosa giochi?» o «Sfida un amico»). Poi il codice «AT-CCZ4»
  (30 px). «Copia link» è un pulsante secondario da 118×46.
- **Giudizio**: in parte. La barra dell'invito sta **sopra** il titolo e mette due domande nella stessa pagina: «hai
  mandato il link?» e «con cosa giochi?». Nella pagina della racchetta spinge «Giochi con la mano» sotto il bordo
  (`g14`).

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione o nota |
|---|---|---|---|---|---|---|
| 1 | Kicker «Sfida un amico · codice» (11,5 px) | Contesto | — | — | P3 | — |
| 2 | Codice «AT-CCZ4» (30 px) | Dettarlo a voce | raramente | G | P1 | — |
| 3 | Indirizzo intero in chiaro (303 px, 15 px) | Leggerlo | quasi mai | — | P3 | «Copia link» |
| 4 | «Copia link» | Mandarlo | sempre | G | **P0** | — |
| 5 | «In attesa di Player 2: mandagli il link (lo apre sul suo computer) o dettagli il codice» | Che cosa manca | sempre | G | P1 | La scheda del Player 2 ripete «mandagli il link» |
| 6 | Scheda «Player 1 · tu · Si prepara · collega il telefono» | Stato mio | sempre | G | P1 | Pagina «Collega» |
| 7 | Scheda «Player 2 · In attesa · mandagli il link» | Stato dell'amico | sempre | G | P1 | #5 |
| 8 | Nella pagina «Sfida un amico»: «Tu · Leo VS Player 2 · Omar» | Chi contro chi | sempre | G | P1 | Il personaggio dell'amico lo decide il personaggio dell'host (`natpf_personaggi_generici.js:301-309`) |
| 9 | Nota «Telefono da ricollegare: con «Gioca» compare il QR.» accanto al pulsante «In attesa del Player 2…» | — | — | — | — | La nota parla di un «Gioca» che non c'è |

**Ospite** (`1v1-16`):

- kicker «Sfida un amico · 1v1»;
- titolo «Sei il Player 2»;
- stato «Collegato ✓ Collega il telefono: lo calibri in campo con il lanciapalle, poi sei pronto.»;
- schede Player 1 e Player 2;
- «Scegli la racchetta e la visuale.»;
- Racchetta: tessere Smartphone e Webcam, disegnate in un altro modo da quelle dell'host;
- Visuale: «Terza persona · Prima persona», scritte in un altro modo da «3ª persona», e sotto il bordo;
- pulsanti «Esci», «Come si gioca», «Collega il telefono ›».

**Non c'è**: il nome dell'ospite, il suo personaggio, il nome dell'host. Questi problemi sono già in F17. Qui aggiungo
solo la differenza dei testi («Terza persona» contro «3ª persona», due disegni di tessere per la stessa scelta).

### 2.17 Nome del giocatore (quattro varianti)

Schermate: `img/contenuti/g10-nome-minigioco.jpg`, `g23-nuovo-giocatore.jpg`; `img/flussi/singolo-07…14`;
`g05-collega-due-telefoni.jpg`.

- **Domanda**: «Come ti chiami?», per la classifica o per il tabellone.
- **Compito**: scrivere il nome, oppure «Ospite» o «Salta».
- **Domina oggi**: nel foglio dei minigiochi «Gioca come Ospite» ha il testo più grande dei pulsanti (20 px, con il
  contorno) contro i 17 px di «Avanti ›»: la via di fuga pesa più della via principale.

| Variante | Dove | Testi | Pulsanti | Nota |
|---|---|---|---|---|
| «Il tuo nickname» | Tessera di un minigioco | Kicker «Classifica del giorno»; «Solo per la classifica: niente email, niente dati personali.»; segnaposto «Es. Ace99» | Gioca come Ospite · Indietro · Avanti › | «nickname» |
| «Come ti chiami?» | Fine partita → «Nuovo giocatore» | Kicker «Nuovo giocatore»; «Il nome va sulla schermata finale e nella classifica del giorno. Niente email, niente dati personali.»; mano Destra/Sinistra | Gioca come Ospite · Avanti › | Online quasi mai utile (F15) |
| «Come ti chiami?» sul telefono | Pagina Pronto, prima di «Sono pronto» | «Il tuo nome va sul tabellone e sulla schermata finale. Se non vuoi metterlo, tocca «Salta».» | Salta · Conferma | «Salta» al posto di «Ospite» |
| Campi «Player 1 / Player 2» | Collega i due telefoni | Etichette «Player 1 · sinistra», «Player 2 · destra» | — | Il telefono lo chiede di nuovo (F24) |

Tre parole per la stessa cosa: nome, nickname, Player N. Due per «senza nome»: Ospite, Salta. In partita il tabellone dice
«TU» e «AVV» se nessuno ha scritto un nome.

### 2.18 In partita (HUD), per completezza

Schermata: `img/contenuti/g18-partita-hud.jpg`.

| Elemento | Taglia | P | Nota |
|---|---|---|---|
| Tabellone «ADA 0 0 / AVV 0 0» | 21,6-23,3 px | P0 | «AVV» per avversario |
| «1 game» sotto il tabellone | 12 px | P2 | Formato |
| «Al servizio» sopra chi batte | 14 px | P0 | Bene: è nel posto dell'azione |
| Icona del telefono accanto a chi batte | — | P1 | Si vede anche giocando con il mouse (`g18`) |
| «Energia» con la barra | 13 px | ? | Sempre in vista e mai spiegata: non c'è nella guida né nel tutorial |
| ❚❚ | 52×52 | P1 | — |

### 2.19 Pagina del telefono (racchetta)

Schermate: `img/flussi/singolo-07-tel1-attiva-i-sensori.jpg`, `singolo-14-tel1-pronto.jpg`,
`singolo-18-tel1-prima-palla.jpg`.

- **Domanda**: «Il mio telefono è pronto? Che cosa faccio con lui adesso?».
- **Domina oggi**: un cerchio con una parola («Collegato», «Aspetta») e un pulsante giallo. È la schermata che risponde
  meglio alla sua domanda.
- **Giudizio**: sì, ma con doppioni e pulsanti tecnici sempre in vista.

| # | Elemento | A cosa serve | Frequenza | Per chi | P | Doppione o nota |
|---|---|---|---|---|---|---|
| 1 | Barra «● Collegato al computer» | Stato | sempre | G | P1 | Il cerchio dice «Collegato» sotto: due volte |
| 2 | «87 ms» | Ritardo di rete | quasi mai | S | P3 | Un numero tecnico per chi gioca |
| 3 | «IT · EN» in alto | Lingua | una volta | G | P2 | Riga «Lingua: Italiano · English» nella stessa vista (`racchetta.html:158`, `:202`) |
| 4 | Cerchio con la parola di stato | Stato | sempre | G | P0 | — |
| 5 | Frase «Tocca «Attiva i sensori»: il telefono diventa la racchetta.» | Che cosa fare | sempre | G | P0 | — |
| 6 | «Mano: Destra · Sinistra» | Mancini | una volta | G | P2 | Altri 6 posti |
| 7 | «Lingua: Italiano · English» | Lingua | una volta | G | P2 | #3 |
| 8 | «Attiva i sensori» | Azione | sempre | G | P0 | — |
| 9 | «Gioca con i tocchi», «Opzioni» | Alternative | raramente | G, E | P3 | — |
| 10 | Durante la prova: «Aspetta · Partita ferma sul computer: il conto riprende dopo.», «Salta ›» | Stato e salto | spesso | G | P1 | — |
| 11 | «Ricalibra · Ricollega · Scollega» sempre in vista, in basso nella zona del pollice | Riparare | raramente | G | P3 | Pausa → Telefono; pannello del telefono |
| 12 | In partita: «Telefono 1 · Gioca!» | Stato | sempre | G | P1 | «Telefono 1» è il nome del posto, non il nome di chi gioca |
| 13 | «⚑ Segna un problema» (quando serve) | Registro | quasi mai | S | P3 | — |

### 2.20 Pannello dello stand (FIERA)

Schermata: `img/contenuti/fiera/f03-pannello-stand.jpg`.

- **Domanda**: «Lo stand è a posto? Che cosa cambio per il prossimo visitatore?».
- **Compito** (dedotto): «Nuovo giocatore», telefoni, «Chiudi».
- **Domina oggi**: niente. Ci sono 21 tessere identiche (etichetta 13 px maiuscola, valore 19 px), 55 scritte, 28
  controlli, 9 taglie. Il valore cambiato rispetto a quello di base è giallo: è l'unico segnale.
- **Giudizio**: no. Azioni, stati e regolazioni hanno la stessa forma.

| Tipo | Tessere (etichetta · valore) | Frequenza | P | Nota |
|---|---|---|---|---|
| Stato | Telefono · Nessuno collegato | sempre | P1 | È uno stato, ma ha la forma di una regolazione. «Telefoni dello stand» ha un foglio suo |
| Azioni della giornata | Classifica · A schermo intero; Classifica · Scarica CSV; Classifica · Azzera oggi | raramente | P2 | Tre tessere con la stessa etichetta; «Azzera oggi» distrugge i dati ed è uguale alle altre |
| Gestione dello stand | Modalità fiera; Modalità chiosco; Ritorno al menu dopo · 45 s; Salvaschermo; Tastiera a schermo | una volta al giorno | P2 | — |
| Regole di gioco | Formato in fiera; Battuta; Scambio che si scalda; Lancio automatico; Stesso schermo: campo aperto; Doppio: compagno | raramente | P2 | «Scambio che si scalda» qui, «Scambio caldo» in campo. «Battuta» qui, «Batte per primo» nella pagina Pronto |
| Telefono e tarature | Blocco del telefono in partita; Calibrazione · Giocando; Direzione dei colpi · Classica; Assi del giroscopio · Corretti; Mira del telefono · Alta · 17° | quasi mai | P3 | Valori in gradi per l'operatore |
| Audio | Musica · Sì | raramente | P2 | Anche nella pausa |
| Sotto la griglia | Registro di gioco (Sì, stato, «Invia adesso», «Scarica la coda»); «Telecomando dello staff · Abbina»; «Nuovo giocatore» (rosa); «Chiudi» (giallo); «Diagnostica» in alto | — | — | Due pulsanti pieni in fondo; «Nuovo giocatore» anche a fine partita |

### 2.21 Pagina della fiera (FIERA)

Schermata: `img/contenuti/fiera/f04-pagina-fiera.jpg`.

- **Domanda**: «Chi gioca adesso?».
- **Compito**: «Gioca» oppure «Sono pronto» sul telefono.
- **Domina oggi**: la domanda «Chi gioca?» (40,3 px), le tessere (31,7 px) e «Gioca ›» (25,9 px). 31 scritte, 15
  controlli.
- **Giudizio**: sì. È la schermata del gioco più vicina alla regola. Restano due cose:
  - lo stato del telefono è detto due volte: «Telefono 1 da abbinare: «Telefoni dello stand ›»» più il pulsante
    accanto, e il chip «Telefono: telefono scollegato» in basso;
  - il visitatore si chiama «Visitatore 1» con un link «Nome».

---

## 3. Tassonomia delle impostazioni

Ho contato ogni regolazione che chi gioca, l'operatore o chi sviluppa può cambiare, guardando:

- le schermate del §2;
- `index.html`;
- `racchetta.html`;
- i tasti di `game_engine.js:682-688` e `natpf_lobby.js:900`;
- `natpf_edition.js:67-69`.

**Risultato**: 69 regolazioni. 46 sono fuori dai fogli dello staff. Stanno in 22 posti, più i tasti e l'indirizzo:

- barra in alto del menu, «Con chi giochi?», «Con cosa giochi?», «Collega» con il telefono, «Collega» con la webcam,
  «Collega i due telefoni», «Pronto per la partita», «Altre impostazioni», «Rivincita», Opzioni, Pausa;
- il campo durante gli scambi di prova («Salta ›»), il pannello del telefono, la pagina del telefono con le sue Opzioni,
  il foglio del Player 2 (con quello della sua webcam), il foglio «Il tuo nickname», il foglio «Nuovo giocatore», la
  lezione dell'Allenamento;
- solo FIERA: la pagina della fiera, il pannello dello stand, «Telefoni dello stand», «Telecomando dello staff».

Nell'online i posti sono 18.

**Famiglie** (proposta di lettura, non ancora di progetto):

- **A** = questa partita;
- **B** = io (vale sempre);
- **T** = il mio telefono o la mia webcam;
- **D** = aiuti e realismo;
- **E** = schermo e audio;
- **F** = stand;
- **G** = sviluppo.

**Livello**: **P** principiante, **E** esperto, **O** operatore, **S** sviluppatore.

| # | Impostazione | Dove sta oggi | Dove la cercherebbe chi gioca | Livello | Frequenza | Prodotto | Doppioni e incoerenze |
|---|---|---|---|---|---|---|---|
| A1 | Modalità (avversario, amico, stesso schermo) | «Con chi giochi?»; pagina della fiera («1 o 2 giocatori») | Prima scelta dopo «Gioca» | P | sempre | ENTRAMBI | — |
| A2 | Livello come «Chi gioca? Bambino · Ragazzo · Adulto» | Pronto; Rivincita; pagina della fiera | Accanto all'avversario, con la parola «livello» o «difficoltà» | P | spesso | ENTRAMBI | Torna «Adulto» a ogni caricamento (`index.html:804`; «Chi gioca salvato» da decidere, `PROJECT_MEMORY.md:1188`) |
| A3 | Livelli per esperti (Esperto, Leggenda) | Pronto → Altre impostazioni | Insieme ad A2 | E | raramente | ENTRAMBI | Stesso concetto di A2 in un altro posto |
| A4 | Fascia per giocatore (stesso schermo) | Collega i due telefoni; pagina della fiera; Rivincita → «Cambia fascia» | Accanto al nome | P | una volta | ENTRAMBI | Stesse parole di A2, regola diversa (`index.html:698`, title «Non è la difficoltà») |
| A5 | Formato (singolare, doppio) | Altre impostazioni | Altre impostazioni | E | raramente | ENTRAMBI | — |
| A6 | Durata (1 game, al meglio di 3 o 5) | Altre impostazioni | In vista prima di «Gioca» | P | spesso a casa | ENTRAMBI | 2 clic e uno scorrimento; «al meglio di 3» = game |
| A7 | Batte per primo | Altre impostazioni (solo quando conta) | Altre impostazioni | E | raramente | ENTRAMBI | «Battuta» nel pannello dello stand, fissa nel generico |
| A8 | Campo (4) | Pronto | Prima di «Gioca» | P | raramente (ricordato) | ONLINE | Non si vede nello stesso schermo (F6) |
| A9 | Personaggio (20) | Pronto | Prima di «Gioca» | P | raramente (ricordato) | ONLINE | L'avversario non si sceglie; il Player 2 a distanza non sceglie |
| A10 | Riscaldamento sì/no | «Riscaldati prima» (Pronto) | Allenamento | P | raramente | ENTRAMBI | Arriva dopo gli scambi di prova |
| A11 | Formato della fiera (punto decisivo sul 40-40) | Pannello dello stand; fisso nel generico | — | O | — | FIERA | Nell'online compare come «formato fiera» nel riassunto dello stesso schermo (`natpf_lobby.js:162`, `g06c`) |
| B1 | Nome | Telefono; foglio «Il tuo nickname»; foglio «Nuovo giocatore»; campi dello stesso schermo | Una volta, all'inizio | P | una volta | ENTRAMBI | 4 posti, 3 parole (nome, nickname, Player) |
| B2 | Mano | Con cosa giochi?; Opzioni; telefono; due telefoni (×2); foglio «Nuovo giocatore»; lezione dell'Allenamento; pagina della fiera | Opzioni o profilo | P | una volta | ENTRAMBI | 7 posti (F8). Decisione dell'utente del 17/11: la mano resta com'è |
| B3 | Lingua | Solo telefono: «IT · EN» in alto e «Lingua» nella stessa vista | Opzioni del computer | P | una volta | ENTRAMBI | Il computer resta in italiano (B72); due controlli nella stessa vista del telefono |
| B4 | Visuale (3ª, 1ª) | Altre impostazioni; Pausa; foglio del Player 2; tasto V | Opzioni (lo dice il menu) | P | raramente | ENTRAMBI | Il menu la promette nelle Opzioni (`index.html:431`); la guida la mette «nel menu» (`natpf_onboarding.js:27`) |
| B5 | Racchetta (telefono, webcam, mouse) | Con cosa giochi?; foglio del Player 2; link «Senza telefono? Usa la webcam»; parola «natpf» | Prima della partita | P | sempre | ENTRAMBI | Ricordata (`natpf_ui.js:118`) ma chiesta ogni volta; mouse nascosto (F4) |
| T1 | Collegamento (QR) | Collega; pannello del telefono; due telefoni; telefoni dello stand (fiera) | — | P | sempre online | ENTRAMBI | Due disegni diversi dello stesso passo (F11) |
| T2 | Ricalibra | Telefono (sempre in vista); Pausa → Telefono; pannello del telefono | Pausa | P | raramente | ENTRAMBI | 3 posti |
| T3 | Ricollega, Scollega | Telefono; pannello del telefono; pannello dello stand («Telefono · Scollega») | Pausa | P, O | raramente | ENTRAMBI | — |
| T4 | Movimento del telefono (Naturale, Corto) | Telefono → Opzioni | Telefono | E | raramente | ENTRAMBI | «Movimento» ha 3 significati (F20) |
| T5 | Riconosci il gesto solo mentre tengo premuto | Telefono → Opzioni | Telefono | E | raramente | ENTRAMBI | — |
| T6 | Gioca con i tocchi (direzione, intensità) | Telefono | Telefono | P | raramente | ENTRAMBI | — |
| T7 | Dimentica pallonetto e palla corta imparati | Opzioni → riga «Telefono» | Telefono, o Allenamento | E, S | quasi mai | ENTRAMBI | Accanto a «Rivedi l'intro» |
| T8 | Calibrazione a tappe (Conferma la racchetta, Rifai i gesti, Inverti direzioni, Salta l'impugnatura, Calibra con i gesti, Salta la calibrazione) | Pannello del telefono | — | S | quasi mai | ENTRAMBI | Online la calibrazione è «Giocando»: la maggior parte non serve |
| T9 | Gioca senza calibrare | Due telefoni (link) | — | P | raramente | ENTRAMBI | «Salta ›» sul telefono fa la stessa cosa |
| T10 | Salta gli scambi di prova | Telefono «Salta ›»; campo «Salta ›» | — | P | spesso | ENTRAMBI | — |
| T11 | Movimento della webcam (Automatico, Segui il corpo) | Collega (webcam); foglio webcam del Player 2; Pausa | Pagina della webcam | P | raramente | ENTRAMBI | — |
| T12 | Segna un problema ⚑ | Telefono | — | S | quasi mai | FIERA soprattutto | — |
| D1 | Segnale del momento giusto | Opzioni | Opzioni, o insieme al livello | P | raramente | ENTRAMBI | «Di base» dipende da A2, e lo dice solo un `title` |
| D2 | Scia della palla | Opzioni | Opzioni | E | raramente | ENTRAMBI | — |
| D3 | Movimenti come nel video | Opzioni | — | S | quasi mai | ENTRAMBI | Prova del B23; il nome non dice niente a chi gioca |
| D4 | Rimbalzo realistico | Opzioni | Opzioni | E | raramente | ONLINE | — |
| E1 | Schermo intero (azione) | Barra in alto; Opzioni; Pausa; tasto F; riga dei tasti | Barra in alto | P | una volta per sessione | ENTRAMBI | 5 posti |
| E2 | All'avvio (Schermo intero, Finestra) | Opzioni | Opzioni | P | una volta | ENTRAMBI | Due pulsanti «Schermo intero» nella stessa riga |
| E3 | Volumi (musica, effetti, voci) | Opzioni; Pausa | Opzioni e Pausa | P | raramente | ENTRAMBI | Accettabile in due posti |
| E4 | Musica sì/no, Voce sì/no | Pausa; pannello dello stand («Musica») | Insieme ai volumi | P | raramente | ENTRAMBI | Doppione del cursore a 0 |
| E5 | Rivedi l'intro | Opzioni → riga «Telefono» | Opzioni, in fondo | P | una volta | ENTRAMBI | Riga sbagliata |
| E6 | Camera (C), moviola (R o Pausa) | Tasti; Pausa | Pausa | E | raramente | ENTRAMBI | Tasti non scritti (F19) |
| F1 | Area (Intero, Ledwall 2×2, Ledwall 3×2) | Opzioni | — | O | una volta | FIERA (visibile online) | — |
| F2 | Calibra lo schermo | Opzioni | — | O | una volta | FIERA (visibile online) | — |
| F3 | Puntatore (Normale, Grande) | Opzioni | — | O | una volta | FIERA (visibile online) | — |
| F4 | Area in pixel (`?area=`) | Indirizzo, scritto nella nota delle Opzioni | — | O, S | quasi mai | FIERA (visibile online) | — |
| F5-F25 | 21 voci del pannello dello stand (§2.20) | Pannello dello stand | — | O | da una volta al giorno a quasi mai | FIERA | Nel generico sono valori fissi (`natpf_edition.js:67-69`): calibrazione «Giocando», battuta, scambio caldo e direzione non si vedono ma decidono l'esperienza online (F3) |
| F26 | Telefoni dello stand (abbina, sblocca, scollega) | Foglio «Telefoni dello stand» | — | O | una volta al giorno | FIERA | — |
| F27 | Telecomando dello staff | Foglio | — | O | una volta | FIERA | — |
| G1 | Diagnostica «Registra la sessione» | Pausa; pannello dello stand | — | S | quasi mai | ENTRAMBI | Visibile a chi gioca online, in Pausa |
| G2 | Parametri dell'indirizzo (`?intro=0`, `?edizione=`, `?diag=1`, `?mascotte3d=1`, `?trailer=0`) | Indirizzo | — | S | quasi mai | ENTRAMBI | — |
| G3 | Parola «natpf» (mouse e tastiera) | Tastiera nel menu | — | S | quasi mai | ENTRAMBI | Per chi non ha webcam né telefono è l'unica via (F4) |
| G4 | Aggiornamenti | Opzioni (solo programma Windows) | Opzioni | O | raramente | FIERA | — |

**Che cosa dice la tassonomia.**

1. **Manca la famiglia B, «io».** Nome, mano, lingua, visuale e livello di partenza riguardano la persona, non la
   partita. Oggi sono sparsi in 4-7 posti ciascuno: per questo si ripetono.
2. **Le Opzioni non hanno un criterio.** Contengono:
   - una regola della persona (la mano), ma non le altre (lingua, visuale);
   - quattro voci dello stand (F1-F4);
   - una prova di sviluppo (D3);
   - una voce del telefono (T7) accanto a una dello schermo (E5).
3. **La Pausa mescola tre famiglie**: E (audio, schermo), B (visuale) e G (diagnostica).
4. **Online le scelte che pesano di più sono invisibili.** La calibrazione «Giocando» (scambi di prova a ogni partita,
   F3), la battuta e lo scambio caldo sono fisse e non si vedono. Decisione dell'utente del 23/11 (B79): «valori fissi».
   Chi gioca non sa che ci sono e non può cambiarle.
5. **Principiante ed esperto stanno sullo stesso piano.** Nella pagina Pronto la scelta da principiante (Chi gioca) è in
   vista. Quella da esperto (Livelli per esperti) è sotto, insieme a durata e visuale, che invece servono a tutti.

---

## 4. Terminologia

### 4.1 Una cosa, molte parole

| Concetto | Parole usate | Dove (prove) | Problema |
|---|---|---|---|
| Il telefono che fa da racchetta | telefono, smartphone, racchetta, controller, Telefono 1 | «Collega il telefono» (`index.html:648`); tessera «Smartphone» (`g03`); tappa «Racchetta» (`natpf_lobby.js:73`); «Apri il link del controller ↗» (`index.html:652`, `:1048`); kicker «Racchetta · smartphone» (`index.html:1038`); «Telefono 1 · Gioca!» sul telefono (`singolo-18`) | Cinque nomi per un oggetto. «Controller» non compare altrove |
| La racchetta | (1) il telefono; (2) la racchetta in campo; (3) il modo di controllo | (1) «Il telefono è la racchetta»; (2) «La racchetta in campo segue il tuo telefono (o la tua mano)» (guida passo 1); (3) tappa «Racchetta» anche per la webcam, foglio del Player 2 «Racchetta: Smartphone · Webcam», gruppo della guida «Istruzioni per la racchetta» (`index.html:1142`) | Tre significati. «Con cosa giochi?» e «Racchetta» indicano la stessa scelta |
| L'altro giocatore | Avversario, avversario guidato dal gioco, AVV, Player 2, lanciapalle; CPU nel codice e in qualche testo di ripiego | Tessera «Contro l'avversario»; tabellone «AVV»; «Player 2 · Omar»; «lo calibri in campo con il lanciapalle» (ospite) | Accettabile. «CPU» è sparito dalle schermate (B72) |
| Il livello | Bambino, Ragazzo, Adulto; facile, esperto, Leggenda; Livelli per esperti: Esperto, Leggenda; Livello Evento; livello Facile; Bambini ×1 · Facile ×1,1 · Evento ×1,4; Livello 1 · 0/500 XP; fascia | Pronto (`g06`); «Con chi giochi?» (`index.html:442`); Altre impostazioni (`g07`); fine partita (`g20`, `g22`); classifica (`natpf_match_stats.js:33`); minigiochi (`natpf_lobby.js:387`); stesso schermo (`index.html:698`) | Tre vocabolari (F7). In più «livello» indica anche i punti esperienza dei minigiochi. Le stesse tre parole sono una «fascia» con un'altra regola |
| Il gioco | partita, game, match (solo nel codice), sfida, 1v1, singolare | «1 game · Al meglio di 3»; «Singolare 1v1 · Doppio 2v2»; «Partita a 1 game» in campo | «Al meglio di 3» qui vuol dire 3 game, non 3 set |
| Sfida | (1) la modalità «Sfida un amico»; (2) la tappa «Sfida» dei minigiochi (`natpf_lobby.js:72`); (3) «Bella sfida» a fine partita; (4) «Sfida a due» nella card (`natpf_end_card.js:55`); (5) il kicker di base del risultato «Sfida» (`index.html:479`); più «Combo Challenge» | — | Cinque significati |
| Andare avanti, partire | Gioca, Gioca ›, Avanti ›, In campo ›, Alla partita ›, Al campo d'allenamento ›, Impostazioni partita ›, Entra in campo ›, Sono pronto, Collega il telefono ›, Gioca ancora, Rivincita, Riprova ›, Continua › | `natpf_lobby.js:96-98`; `index.html:913-914`, `:1080`; `natpf_versus_ui.js:227`; `natpf_match_stats.js:316`; `natpf_ui.js:1019` | 14 scritte per «andare avanti». «Gioca» nel menu non fa giocare: apre una scelta |
| Pronto | Pronto per la partita (titolo); Pronto (distintivo); 5 · Pronto (tappa del pannello); Sono pronto (telefono, ospite); Racchetta pronta ✓; Player 2 pronto ✓; Telefono di nuovo pronto | — | Sette usi. Il titolo «Pronto» compare anche quando non lo si è |
| Tornare, uscire | ‹ Indietro, Menu, Torna al menu, Torna alla lobby, Esci, Annulla, Chiudi, ×, Fine, ‹ Pannello | — | «Lobby» solo nel pannello del telefono |
| Il nome | nome, nickname, Player 1, Player 2, Visitatore 1, Ospite, Salta, TU | §2.17 | Tre parole per il nome, due per «senza nome» |
| Calibrare | Calibrazione, scambi di prova, Allenati un po'!, Il gioco impara dai tuoi primi colpi, Si calibra giocando, Ricalibra, Salta la calibrazione, Gioca senza calibrare, Riscaldati prima, riscaldamento; e «Calibra lo schermo…» | — | Lo stesso verbo per il telefono e per lo schermo. Prova, riscaldamento e calibrazione si confondono |
| Lo schermo | Schermo intero (5 posti), Stesso schermo (modalità), schermo di gioco (presa), Calibra lo schermo, riga «Schermo» | — | «Schermo» per quattro cose |
| Movimento | webcam «Automatico · Segui il corpo»; telefono «Naturale · Corto»; Opzioni «Movimenti come nel video» | F20 | Tre significati |
| Scambio lungo | «Scambio caldo» (campo); «Scambio che si scalda» (pannello) | `index.html:103`; `f03` | Due nomi |
| Inquadrare | «Inquadra il QR» (Collega); «Scansiona il QR» (tag del pannello) | `g04`; `g16` | Due verbi nella stessa finestra |
| Visuale | «3ª persona · 1ª persona» (Pronto, Pausa); «Terza persona · Prima persona» (ospite) | `g07`; `1v1-16` | Due grafie |

### 4.2 Inglese nell'interfaccia italiana

CLAUDE.md: «Testi dell'interfaccia in italiano». Parole inglesi in vista:

- Target Rush, Precision, Combo Challenge. Nel menu gli stessi giochi sono «Bersagli, precisione, combo» (`index.html:428`
  contro `natpf_arcade.js:17-19`);
- Player 1, Player 2;
- MVP;
- XP;
- lobby;
- nickname;
- link;
- 1v1, 2v2;
- il segnaposto «Es. Ace99».

«Game» è parola del tennis italiano: va bene.

### 4.3 Parole della fiera nell'online

Regola 8 di TasteSkill: nessuna parola dell'evento nell'edizione generica. Nell'online si vedono:

- «formato fiera» (`g06c`);
- «Livello Evento» (`g20`);
- «Ledwall 2×2 · Ledwall 3×2», «Puntatore», «Calibra lo schermo…», «?area=» (`g08`);
- «Nuovo giocatore» (`g20`, `g12`);
- «Classifica del giorno», «1° posto nella classifica di oggi»;
- «Diagnostica · Registra la sessione» (`g19`).

Più tutte e cinque le clip della guida, girate nell'arena dell'evento (§2.9).

### 4.4 Testi troppo lunghi

Parole contate sul testo che si vede:

| Testo | Parole | Dove |
|---|---|---|
| Guida, passo 1 «Cosa fai tu» (telefono) | 59 | `g13`, `natpf_onboarding.js:21` più `grip-art.js:99` |
| Guida, passo 3 «Cosa succede in campo» | 31 | `g13b` |
| Collega, passo 3 (la presa) | 25 | `g04`, `grip-art.js:106` |
| Pronto dello stesso schermo, nota «Aspetto Player 1 (inquadra il QR) e Player 2 (inquadra il QR): servono i due telefoni pronti, torna a «Racchette».» | 20 | `g06c` |
| Tutorial in campo, piede «Sfoglia con ‹ › · quando vuoi tocca «Tutto chiaro» sul telefono (o la X): poi si gioca.» | 18 | `singolo-09` |
| Opzioni, nota sullo schermo e `?area=` | 18 | `g08b` |
| Invito, stato «In attesa di Player 2: mandagli il link (lo apre sul suo computer) o dettagli il codice» | 17 | `g14` |
| Classifica, nota con la formula del punteggio | 14 + la formula | `g11` |
| Rivincita, «Il livello di prima è già segnato: cambialo se serve e premi «Gioca»» | 13 | `g21` |

### 4.5 Testi che spiegano invece di far fare

- «Il livello di prima è già segnato: cambialo se serve e premi «Gioca»». Lo dice già la tessera scelta.
- «Telefono da ricollegare: con «Gioca» compare il QR.». Accanto c'è il chip «Telefono: telefono scollegato»: un fatto
  in due posti. Meglio un rimedio diretto, «Collega il telefono», dove serve.
- «Il gioco impara dai tuoi primi colpi · Scegli la partita e premi «Gioca»» (`singolo-15`).
- «Sfoglia con ‹ › · quando vuoi tocca «Tutto chiaro»…»: spiega i comandi del carosello.
- «Si azzera ogni giorno. Compare solo il nickname.» e «Solo per la classifica: niente email, niente dati personali.»:
  sono regole sui dati in cima alla pagina.
- Il tutorial in campo scrive la presa due volte nella stessa scheda: un paragrafo e poi tre punti che dicono le stesse
  tre cose (`singolo-09`, `stesso-13`).
- Nella pagina «Con chi giochi?» due chip per tessera ripetono la descrizione («Uno contro uno, ognuno sul suo
  computer» e poi «2 giocatori · 2 computer in rete»).

### 4.6 Tono

Si mescolano quattro voci:

- il «tu» («Colpisci», «Scegli la racchetta»);
- l'impersonale («Si parte da soli», «si va in campo da soli»);
- il «voi» («quando siete pronti tutti e due»);
- il gioco in prima persona («Aspetto Player 1», «Preparo il QR…»).

Le esclamazioni stanno nei titoli: «Vince Ada!», «Bravo, Ospite!», «Allenati un po'!», «Gioca!». Il tono è amichevole e
va bene per famiglie. Manca una regola: chi parla, e a chi.

---

## 5. Che cosa manca e che cosa è di troppo

### 5.1 Manca (informazioni che servirebbero)

| Informazione | Dove servirebbe | Perché | Prova che manca |
|---|---|---|---|
| Stato del telefono | Menu | Online il QR si rifà a ogni caricamento (F2): chi apre il menu deve sapere se il telefono è collegato prima di scegliere | `g01`: nessun elemento sul telefono |
| «Riprendi» o «Gioca come l'ultima volta» | Menu | Chi torna rifà 9 azioni (F2) | `g01`; `natpf_lobby.js:131` |
| Chi è l'avversario, e poterlo scegliere | Pronto, fine partita | L'avversario è deciso dal personaggio scelto (a metà elenco); a fine partita non compare | `natpf_personaggi_generici.js:258-263`; `g20` senza avversario |
| Che cosa succede dopo «Gioca» | Pronto | Dopo «Gioca» vengono il conto e 10-20 s di scambi di prova: nessun testo lo dice prima | `g06`; F3 |
| Durata in minuti | Pronto, Altre impostazioni | «Al meglio di 3» non dice quanto dura | `g07` |
| Record personale di sempre | Minigiochi, classifica, fine partita | Online gioca quasi sempre la stessa persona: il record «di oggi» si azzera ogni giorno | `g09` «Nessun record oggi»; `g11` «Si azzera ogni giorno» |
| Che cos'è l'«Energia» | Guida, tutorial | Barra sempre in vista in partita (`natpf_power_hud.js:9`); la guida non la nomina | `g18`; `natpf_onboarding.js` GUIDE |
| Punteggio e stato nella pausa | Pausa | Il tabellone resta sotto il velo | `g19` |
| Lingua del computer | Opzioni | Solo il telefono cambia lingua (B72) | `g08` |
| Comandi da tastiera completi | Opzioni o guida | V, C, R e Backspace non sono scritti (F19) | `natpf_lobby.js:722` |
| Codice corto se il QR non si legge | Collega | Il QR è l'unica via insieme al link per questo dispositivo | `g04` |
| Il nome di chi gioca prima della partita | Pronto (computer) | Lo chiede il telefono; il computer mostra «TU» in partita | F24; `g18` «ADA» solo perché il nome è stato messo a mano |

### 5.2 Di troppo (online)

| Elemento | Dove | Perché è di troppo | Prova |
|---|---|---|---|
| Marchio a 107,5 px e titolo della voce ripetuto | Menu | Non risponde alla domanda; ripete il pulsante | `g01` |
| Riga dei tasti | Tutte le pagine del menu | Scorciatoie per chi usa la tastiera, sempre in vista a 13 px | `g01`, `g02` |
| Barra delle tappe dove non c'è un percorso | Minigiochi, Classifica, Risultato | «1 2 3 4» senza nomi | `g09`, `g11`, `g12`; F14 |
| «Avanti ›» quando la tessera va avanti da sola | Con cosa giochi? | Doppia via | `g03` |
| Chip che ripetono la descrizione | Con chi giochi? | Due righe in più per tessera | `g02` |
| Nota e chip del telefono insieme | Pronto, stesso schermo, pagina della fiera | Un fatto in due posti | `g06`, `g06c`, `f04` |
| «Riscaldati prima» dopo gli scambi di prova | Pronto | Doppio riscaldamento | `singolo-15` |
| Area e ledwall, Puntatore, Calibra lo schermo, nota `?area=`, Movimenti come nel video, Rivedi l'intro sotto «Telefono» | Opzioni | Stand, sviluppo o riga sbagliata | `g08`, `g08b` |
| Musica Sì e Voce Sì accanto ai cursori; Diagnostica | Pausa | Doppioni; voce da sviluppatore | `g19` |
| «MVP della partita», «Livello Evento» ×2, «Nuovo giocatore», «1° posto nella classifica di oggi» | Fine partita | Parole e azioni dello stand | `g20` |
| Didascalie delle medaglie che ripetono il titolo | Fine partita | «Game a zero · un game a zero» | `g20` |
| Chip delle regole di punteggio | Minigiochi | Si capiscono solo dopo aver giocato | `g09` |
| Indirizzo intero in chiaro | Invito | Basta «Copia link» | `g14` |
| Tag «Scansiona il QR» | Pannello del telefono | Ripete lo stato | `g16` |
| Cinque tappe di calibrazione e fino a 8 pulsanti di riparazione | Pannello del telefono | La calibrazione online è «Giocando» | `g16`; F11 |
| Doppia lingua, ritardo in ms, «Ricalibra · Ricollega · Scollega» sempre in vista | Telefono | Doppione, dato tecnico, azioni rare nella zona del pollice | `singolo-07`, `singolo-14` |

---

## 6. Problemi (sigle C)

Gravità: **alta** = rende difficile il compito principale o espone qualcosa che non deve esserci; **media** = confonde o
fa perdere tempo; **bassa** = rifinitura.

### C1 · Il menu mette il marchio sopra il compito e non dice niente del telefono · ONLINE · media

- **Prova**: `g01-menu.jpg`; inventario: «Tennis» 107,5 px, colonna sinistra «Gioca» 38 px, pulsante «Gioca» 40 px. Nessun
  elemento sullo stato del telefono o sull'ultima partita.
- **Causa**: il menu è una vetrina per lo stand. Il commento di `index.html:411-414` dice «un pannello al centro come nei
  giochi da console dei primi anni 2000», con la descrizione della voce a sinistra. Non c'è un modello di «chi torna».

### C2 · «Pronto per la partita» non risponde alla sua domanda: lo stato è un chip da 15 px · ONLINE · alta

- **Prova**: `g06-pronto.jpg`.
  - Titolo 50 px; chip «Telefono: telefono scollegato» 15,1 px, 13ª taglia su 18.
  - 47 scritte in vista, 22 controlli e 13 personaggi fuori.
  - Nota e chip dicono la stessa cosa.
  - Anteprime dei campi 80×45 px.
  - L'avversario è un tag da 10,9 px che non si sceglie (`natpf_personaggi_generici.js:258-263`).
- **Causa**: la pagina somma le richieste di sette blocchi (F23). Lo stato del telefono non ha un posto suo; il titolo è
  fisso e non dipende dallo stato.

### C3 · «Chi gioca? Bambino · Ragazzo · Adulto» chiede l'età e decide la difficoltà · ENTRAMBI (pesa online) · alta

- **Prova**:
  - le descrizioni parlano di tre cose diverse: palla più lenta, avversario facile, «si regola su come giochi»
    (`index.html:796-806`);
  - un adulto alle prime armi deve scegliere «Ragazzo» per un avversario facile;
  - nello stesso schermo le stesse parole sono una fascia, «Non è la difficoltà» (`index.html:698`);
  - la scelta torna «Adulto» a ogni caricamento (`index.html:804`; «Chi gioca salvato» da decidere,
    `PROJECT_MEMORY.md:1188`).
- **Causa**: scelta del B18.2 (12/11, `docs/b18/t2-4-evento-bambini.md`) per lo stand, con bambini e famiglie e un
  operatore che sceglie per loro. Online chi sceglie è un adulto, quasi sempre lo stesso.

### C4 · Il livello ha nomi diversi in ogni schermata, e «livello» vuol dire anche altro · ENTRAMBI · media

Completa F7.

- **Prova**:
  - scelgo «Adulto»: la fine partita dice «Livello Evento» due volte (`g20`) e consiglia il «livello Facile» (`g22`,
    `natpf_match_stats.js:287`), che nella pagina di scelta si chiama «Ragazzo»;
  - la classifica scrive «Bambini ×1 · Facile ×1,1 · Evento ×1,4» (`natpf_match_stats.js:33`);
  - nei minigiochi «Livello 1 · 0/500 XP» (`natpf_lobby.js:387`) è l'esperienza accumulata, non la difficoltà;
  - «Con chi giochi?» promette «facile, esperto o Leggenda» (`index.html:442`).
- **Causa**: «Chi gioca» è uno strato sopra i livelli interni (`natpf_who.js:20`, `LEVEL_NAME`). I nomi interni escono
  nelle pagine fatte prima o dopo.

### C5 · Parole e scelte della fiera nell'edizione online · ONLINE · media

Completa F9 e F15.

- **Prova**:
  - «1 game · **formato fiera** · 3ª persona» nel riassunto dello stesso schermo (`g06c`, `natpf_lobby.js:162`);
  - «Livello Evento» (`g20`);
  - «Ledwall 2×2/3×2», «Puntatore», «Calibra lo schermo…», nota `?area=` (`g08`);
  - «Nuovo giocatore», «MVP della partita», «1° posto nella classifica di oggi» (`g20`);
  - «Diagnostica · Registra la sessione» in pausa (`g19`).
- **Causa**: il pacchetto generico spegne il pannello dello stand (`stand: false`) e fissa i valori dello staff
  (`natpf_edition.js:67-69`), ma non tocca testi e righe delle pagine comuni. Il riassunto legge la regola fissa della
  fiera e la nomina.

### C6 · La guida «Come si gioca» mostra l'arena della fiera con marchi di terzi · ONLINE · alta

- **Prova**:
  - tutte e 5 le clip (`natpf-tennis/public/guide/run.jpg`, `hit.jpg`, `aim.jpg`, `serve.jpg`, `shots.jpg`, commit
    `46943a8` del 18/10) mostrano l'arena blu al chiuso con i loghi di un circuito professionistico reale sulla rete e sui
    cartelloni. Si leggono a bassa risoluzione: `img/contenuti/g13c-guida-clip-colpisci.jpg`, `g13d-guida-clip-altre.jpg`,
    `g13b-guida-3.jpg`;
  - il pacchetto generico dichiara «Nessun evento, nessun marchio di terzi» (`edizioni/generico.js:1-2`);
  - Tennis Simulator gioca su campi all'aperto (turchese, erba, terra, cemento, B80-B81).
- **Causa**: le clip sono state generate prima della separazione (B79, 23/11) e dei campi nuovi (B80-B81, 24/11), e la
  guida non le prende dall'edizione. Decisione dell'utente del 18/11: «FITP Simulator = white label».

### C7 · La guida descrive un gioco che online non c'è più · ENTRAMBI (online peggio) · media

- **Prova**:
  - passo 1: «Poi due colpetti, un dritto e un rovescio: il telefono impara il tuo gesto» (`natpf_onboarding.js:21`),
    mentre il generico calibra «Giocando», a valore fisso (`natpf_edition.js:67-69`, F3);
  - passo 2: «Visuale: nel menu» (F19);
  - nessun passo nomina gli scambi di prova o l'«Energia» (`natpf_power_hud.js:9`, `:50`).
- **Causa**: guida rifatta il 30/10 (commento in `natpf_onboarding.js:1`), prima di B28, B35 e B79. I testi non seguono
  le regole fisse dell'edizione.

### C8 · La presa è spiegata due o tre volte nella stessa vista, con testi lunghi · ENTRAMBI · bassa

Completa F10.

- **Prova**:
  - il tutorial in campo mette un paragrafo e tre punti con le stesse frasi (`singolo-09`);
  - nello stesso schermo si aggiunge la riga in fondo alla pagina (`stesso-13`): 3 volte;
  - la guida, passo 1, usa 59 parole;
  - il passo 3 di «Collega» ne usa 25.
- **Causa**: ogni blocco ha aggiunto la sua versione del testo (`grip-art.js:99-110`: `text`, `connectHint`, `split`,
  `lessonGrip`) e nessuno ha tolto la precedente.

### C9 · Pausa: «Riprendi» è il bersaglio più piccolo, i volumi il blocco più grande · ENTRAMBI · media

- **Prova**: `g19-pausa.jpg`.
  - «Riprendi ›» 115×46, «Torna al menu» 148×46, tessere 247×64, i tre cursori in cima.
  - «Musica: Sì» e «Voce: Sì» sono doppioni dei cursori.
  - «Diagnostica» è visibile a chi gioca.
  - Il punteggio non si vede.
- **Causa**: la pausa raccoglie tutto ciò che l'HUD non mostra (commento in `natpf_pause.js:1-3`). B43 ha aggiunto la
  diagnostica, B64 ha lasciato qui musica e voce. Nessuno ha ordinato le voci per frequenza.

### C10 · Fine partita: risponde a «chi ha vinto», non a «e adesso?» · ONLINE · media

Completa F15 e F16.

- **Prova**: `g20`, `g22`.
  - «Nuovo giocatore» è il pulsante più largo (263 px contro 226 px di «Gioca ancora»).
  - Lo stesso pulsante si chiama «Gioca ancora» o «Rivincita» secondo il risultato (`natpf_match_stats.js:316`) e apre
    la stessa domanda «Chi gioca?».
  - «MVP della partita» in una partita da soli.
  - L'avversario non compare.
  - Una sola statistica; in sconfitta «Ecco cosa ti è venuto meglio:» è seguito da «1 partita giocata».
- **Causa**: è la card della fiera (B35, B40, B47), dove a ogni partita arriva una persona nuova. Il generico non la
  cambia.

### C11 · Opzioni senza ordine né gruppi, e con promesse sbagliate · ONLINE · media

- **Prova**: `g08`, `g08b`.
  - 10 righe uguali, con le voci dello stand in cima.
  - Il menu descrive le Opzioni come «Schermo, mano, **visuale** e audio» (`index.html:431`), ma la riga della visuale
    è nascosta dal B64 (`index.html:555`).
  - La riga «Telefono» contiene «Rivedi l'intro».
  - «Segnale del momento giusto: Di base» si capisce solo dal `title` (`index.html:548`).
- **Causa**: righe aggiunte una per blocco nell'ordine dello stand (commento in `index.html:496-497`: «la prima cosa da
  sistemare su un monitor o un ledwall»). B64 ha tolto righe senza aggiornare la descrizione del menu.

### C12 · Impostazioni: 69 in 22 posti (18 online), senza una famiglia «io» · ENTRAMBI · alta

Completa F8.

- **Prova**: tassonomia del §3.
  - Mano in 7 posti, schermo intero in 5, visuale in 4, nome in 4.
  - La lingua solo sul telefono, due volte nella stessa vista.
  - Online le regole che pesano di più (calibrazione a ogni partita, battuta) sono fisse e invisibili.
- **Causa**: ogni blocco ha messo la sua scelta dove serviva in quel momento. Il modello è «ogni partita è un visitatore
  nuovo» (stand): non c'è una persona da ricordare. Per la mano: decisione dell'utente del 17/11 (B64, «la mano resta
  com'è»). Per i valori fissi: decisione dell'utente del 23/11 (B79).

### C13 · «Telefono» ha cinque nomi, «racchetta» tre significati · ENTRAMBI · media

- **Prova**:
  - telefono, smartphone, racchetta, controller, «Telefono 1» (`index.html:648`, `:652`, `:1038`;
    `natpf_lobby.js:73`; `singolo-18`);
  - «racchetta» è il telefono, la racchetta in campo («La racchetta in campo segue il tuo telefono») e il modo di
    controllo, anche quando è la webcam (foglio del Player 2: «Racchetta: Smartphone · Webcam»).
- **Causa**: nomi presi dal punto di vista di chi ha fatto la funzione: «controller» dal sito, «Racchetta · smartphone»
  dai testi dell'edizione (`edizioni/generico.js`, `testi.racchetta`). Non c'è un glossario.

### C14 · Avanti, Pronto, Sfida: le parole dei passi cambiano a ogni pagina · ENTRAMBI · media

- **Prova** (§4.1):
  - 14 scritte per «andare avanti»;
  - 7 usi di «Pronto»;
  - 5 significati di «Sfida»;
  - «Calibra» per telefono e schermo;
  - «Inquadra» e «Scansiona» il QR nella stessa finestra;
  - «Torna alla lobby» (`natpf_ui.js:1019`) accanto a «Torna al menu».
- **Causa**: ogni pulsante descrive dove porta in quel momento del codice (revisioni del B16 su `connectNextLabel`), non
  che cosa ottiene chi gioca.

### C15 · Inglese nell'interfaccia italiana · ENTRAMBI · bassa

- **Prova**:
  - «Target Rush», «Precision», «Combo Challenge» (`natpf_arcade.js:17-19`), mentre il menu dice «Bersagli,
    precisione, combo» (`index.html:428`);
  - Player 1/2, MVP, XP, lobby, nickname, 1v1/2v2 (`g09`, `g20`, `g16`, `g10`).
- **Causa**: nomi del 28/10 per i minigiochi (`PROJECT_MEMORY.md:403`) e parole del gergo dei videogiochi. È contro la
  regola «Testi dell'interfaccia in italiano» (CLAUDE.md).

### C16 · Testi che spiegano invece di far fare, e un fatto in due posti · ENTRAMBI · bassa

- **Prova** (§4.5):
  - Rivincita «Il livello di prima è già segnato…»;
  - nota più chip del telefono in Pronto, nello stesso schermo e nella pagina della fiera (`g06`, `g06c`, `f04`);
  - «Sfoglia con ‹ ›…»;
  - chip che ripetono le descrizioni (`g02`);
  - regole sui dati in cima alla classifica e al foglio del nome.
- **Causa**: ogni segnalazione è stata risolta aggiungendo una frase. Nessuna regola dice «un fatto, un posto».

### C17 · Pannello del telefono: la figura della presa è più grande del QR · ENTRAMBI · media

Completa F11.

- **Prova**: `g16`.
  - Figura 250×227 (6,2 %), QR 210×210 (4,8 %).
  - Cinque tappe da 12,5 px di una calibrazione che online non si fa.
  - Fino a 8 pulsanti di riparazione.
  - Tag «Scansiona il QR» e stato «Inquadra il QR…».
  - «Torna alla lobby».
- **Causa**: è il pannello della calibrazione a tappe di prima (B9). Con «Giocando» le tappe 2-4 non servono, ma il
  pannello resta uguale.

### C18 · Sfida a distanza: l'invito si sovrappone alla scelta della racchetta, e i testi si contraddicono · ONLINE · media

Completa F17.

- **Prova**: `g14`, `g15`, `1v1-16`.
  - La barra dell'invito sta sopra il titolo e spinge «Giochi con la mano» sotto il bordo.
  - L'indirizzo intero è in chiaro (303 px).
  - La nota «con «Gioca» compare il QR» sta accanto al pulsante «In attesa del Player 2…».
  - L'ospite legge «Terza persona» dove l'host legge «3ª persona», e vede tessere disegnate in un altro modo.
  - Il personaggio dell'ospite lo decide l'host.
- **Causa**: la sfida tra due computer «non si sviluppa» (decisione dell'utente del 04/11 per lo stand,
  `PROJECT_MEMORY.md:266`). Online invece è una funzione principale (`PRODOTTI_FIERA_E_ONLINE.md` §1).

### C19 · Minigiochi: regole prima del gioco, record solo di oggi, «livello» senza spiegazione · ONLINE · bassa

- **Prova**: `g09`.
  - Chip a 12 px «Centro 50 · anello 30 · bordo 10», «Combo fino a ×4 · bersaglio d'oro +5"».
  - «Nessun record oggi: il primo è tuo».
  - «Livello 1 · 0/500 XP» con tre medaglie a 0, senza spiegazione.
  - 158 parole.
- **Causa**: pensati per la classifica del giorno dello stand (B18). Online il record del giorno si azzera e la persona
  è la stessa.

### C20 · Classifica online quasi sempre vuota, e resta sull'ultima scheda · ONLINE · bassa

- **Prova**:
  - `g11`: «Ancora nessuna partita oggi», con il titolo a 50 px e il contenuto a 16 px;
  - `g24`: dopo due partite la pagina mostra la scheda di un minigioco, «Ancora nessun risultato oggi"
    (`natpf_lobby.js:407`, dedotto con dati finti);
  - nota a 13 px con la formula del punteggio e i nomi interni dei livelli.
- **Causa**: classifica dello stand, su un computer e per un giorno (F21). La scheda scelta si ricorda per la sessione.

### C21 · Pannello dello stand: 21 tessere uguali per cose di natura diversa · FIERA · media

- **Prova**: `fiera/f03-pannello-stand.jpg`.
  - 55 scritte, 28 controlli.
  - Azioni («Scarica CSV», «Azzera oggi»), stati («Telefono · Nessuno collegato»), regole di gioco e tarature in gradi
    («Mira del telefono · Alta · 17°») hanno la stessa forma.
  - Tre tessere con l'etichetta «Classifica».
  - «Scambio che si scalda» contro «Scambio caldo» in campo.
  - Due pulsanti pieni in fondo.
- **Causa**: ogni blocco (B18, B27, B36, B39, B41, B42, B51, B62, B74, B77) ha aggiunto una tessera nella stessa griglia.
  Il commento in `index.html` spiega che il foglio «non ha posto per un'altra riga» a 1024×600.

### C22 · Pagina del telefono: doppioni e azioni rare nella zona del pollice · ENTRAMBI · bassa

- **Prova**: `singolo-07`, `singolo-14`, `singolo-18`; `racchetta.html:158`, `:202`, `:236-240`.
  - Lingua due volte nella stessa vista.
  - «Collegato al computer» e il cerchio «Collegato».
  - «87 ms».
  - «Ricalibra · Ricollega · Scollega» sempre in vista in basso.
  - In partita «Telefono 1» invece del nome.
- **Causa**: B72 ha aggiunto IT/EN in alto senza togliere la riga. I pulsanti di servizio sono rimasti dal B9.

### C23 · Mancano le informazioni per chi torna e per chi sceglie · ONLINE · media

- **Prova** (§5.1): nel menu nessuno stato del telefono né «riprendi» (`g01`). L'avversario non si sceglie e non compare a
  fine partita. Nessun testo dice che dopo «Gioca» vengono 10-20 s di scambi di prova. Non c'è un record personale.
  Nessuno spiega l'«Energia». Il computer non ha una lingua da scegliere.
- **Causa**: le schermate sono nate per un visitatore nuovo con un operatore accanto, che spiega a voce (stand). Online
  nessuno spiega e la persona torna.

### C24 · Allenamento: «Al servizio» durante l'esercizio di dritto · ENTRAMBI · bassa

- **Prova**: `g17-allenamento-esercizio.jpg`. Sopra il giocatore c'è la casella «Al servizio», mentre la scheda chiede
  «Dritto · Spazio quando la palla arriva».
- **Causa** (dedotta): la casella del servizio dell'HUD della partita (B72) resta accesa nell'allenamento con il
  lanciapalle.

---

## 7. Che cosa funziona e va tenuto

- **Fine partita**: «Vince Ada!» a 100 px e «1 game a 0» a 66 px. La cifra più grande è la risposta.
- **Risultato del minigioco**: il punteggio a 64 px è la cosa più grande.
- **Pagina della fiera**: una domanda («Chi gioca?» a 40 px), 15 controlli, «Gioca». È il modello più vicino alla regola
  «la schermata risponde prima alla sua domanda».
- **Pagina del telefono**: una parola in un cerchio e un pulsante. Lo stato si legge in un secondo.
- **«Collega il telefono»**: il passo corrente è evidenziato e la pagina va avanti da sola.
- **Riassunto «Altre impostazioni · 1 game · singolare · 3ª persona»**: mostra le scelte chiuse senza aprirle.
- **Prossimo trofeo in sconfitta** («Cecchino di bronzo · colpisci quando l'anello diventa verde»): un obiettivo con
  l'azione accanto.
- **Allenamento in campo**: campo libero, una scheda in basso con il compito e il conteggio.

---

## 8. File di questo lavoro

- `analisi/contenuti.md`: questo documento.
- `analisi/img/contenuti/g*.jpg` (ONLINE) e `analisi/img/contenuti/fiera/f*.jpg` (FIERA): le schermate.
- `analisi/img/contenuti/inventario-online.json` e `fiera/inventario-fiera.json`: l'inventario di ogni stato (scritte,
  taglie, controlli, figure).
- `analisi/lavoro-contenuti/inventario.mjs`: lo script, da rilanciare con
  `node inventario.mjs --out <cartella> [--only g|f]`.
