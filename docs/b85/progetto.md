# Progetto della nuova struttura · Tennis Simulator, casa ed eventi

B85.2 passo 2 · 25/11/2026 · progetto **rivisto** dopo due critiche indipendenti (esperienza e TasteSkill; fattibilità e
vincoli). Prende il posto di `progetto-bozza.md`, che resta come storia. Ramo di lavoro dei documenti: `natpf-simulator`.
Il ramo della costruzione è una domanda all'utente (§0.2, domanda 1). **Solo progetto: nessuna riga di codice.**

Il progetto decide **struttura e comportamento**: quali schermate, in che ordine, chi le comanda, da dove si leggono,
che cosa c'è dentro e con che priorità. Vale per qualunque direzione grafica, scelta a parte (§0.3).

**Come leggere.**

- «Oggi» = numeri **visti** nella diagnosi (`diagnosi.md` §3.2, gioco vivo con il telefono simulato).
- «Stima» = somma dei tempi che il gioco impone più i tocchi. **Non provata**: in questo passo nessuno ha aperto il gioco.
  I riferimenti al codice sono **controllati sui file** (file e riga), non fatti girare.
- P0 = la risposta alla domanda della schermata · P1 = serve quasi sempre · P2 = serve a volte · P3 = raro, dietro un
  gesto in più.
- «casa», «evento», «oggi» = i tre modelli d'esperienza del §4. Il generico è «casa». La fiera (`torino-2026`) resta
  «oggi», identica, finché l'utente non sceglie.
- «Spostamento» = chi gioca passa dal computer (60 cm, mouse) al campo (1,5-3 m, telefono in mano) o viceversa.
- I rilievi delle critiche sono citati come E1… (esperienza) e F1… (fattibilità); l'elenco completo è nel §8.

---

## 0. In breve

1. **Una pagina sola prima del campo: il campo base.** Domanda: «Con che partita gioco, e il telefono è pronto?». Le
   cose più grandi sono il blocco della racchetta (QR, telefono, webcam, mouse) e la scena (campo scelto, il proprio
   personaggio contro il rivale). Le ultime scelte sono già segnate. Al massimo 12 comandi in vista (E15).
2. **In campo una volta sola**: lezione corta (prima volta della persona), prova (prima volta della persona con quel
   telefono), un conto, partita. Niente ritorno a «Pronto per la partita». **Prova saltata = non salvata**: si
   ripropone una volta alla partita dopo (E5).
3. **A casa conduce il telefono.** Con il telefono c'è **un solo avvio**: «Sono pronto», che accende anche i sensori
   (E4). «Gioca ›» sul computer avvia solo con webcam o mouse. Pausa, ripresa, rivincita, «Cambia» e «Gioca un altro»
   anche dal telefono. Il mouse fa le stesse cose.
4. **Pausa sicura.** La pausa dal telefono non è mai un tocco semplice: schermo spento con il tasto di accensione (sempre),
   Esc sul computer (sempre), e «guarda il telefono» solo dietro una voce spenta finché non ci sono registrazioni vere
   (E3, F19). Mai al servizio, mai subito dopo un colpo, solo con un tocco vero.
5. **Chi torna è ricordato**: la persona (nome, mano, lingua, velocità, campo, personaggio, profilo imparato per
   telefono) e il telefono (abbinamento di casa). Il telefono propone **la sua** ultima persona (E36). Una famiglia che si
   passa un telefono cambia persona dal telefono in 3 tocchi (E8).
6. **In partita un messaggio solo** per colpo e uno per punto: chi ha fatto il punto e perché, **grandi uguali** (6 cqh).
   Nel doppio e nello stesso schermo niente scritte sopra il campo (06/11). Il posto in singolo è una domanda (§0.2).
   Il codice c'è già: si estende `natpf_shot_feedback.js` (F12).
7. **Aiuto sul tempo per chi colpisce presto**, non per livello. Consiglio di fine partita in una frase positiva (domanda).
8. **Un solo stato del telefono**, con il rimedio vero sul dispositivo che si ha in mano. Niente pannello a 5 tappe che si
   apre da solo. Niente frasi false.
9. **Tutto dietro voci nuove del pacchetto dell'edizione** (`esperienza`). La fiera resta «oggi», identica, controllata a
   ogni blocco a pixel **e** nei messaggi mandati al telefono (F27, F29).
10. **Undici blocchi piccoli** (§6), nell'ordine delle priorità: fondamenta, guida senza marchi, **partita**, campo base,
    pagina del telefono, comandi e fine partita, memoria, telefono che cade, livello-impostazioni-parole, telefono come
    primo schermo, chiusura. Ogni blocco ha lo stesso cancello di prove (§6.0).

### 0.1 Su che cosa si basa

- **Risposte dell'utente del 25/11** (`docs/PRODOTTI_FIERA_E_ONLINE.md` §4.2): generico per casa ed eventi, ogni
  pacchetto decide; a casa niente regole dello stand (prova una volta, rivincita subito, battuta sorteggiata, persona e
  telefono ricordati); a casa conduce il telefono («Sono pronto», pausa, ripresa, rivincita), mouse come alternativa,
  telefono non bloccato in partita; scelte prima del campo in una pagina, poi in campo una volta; all'evento conduce
  l'operatore e ogni partita è una persona nuova; la fiera resta com'è. **Q2 e Q5 della diagnosi non hanno risposta.**
- **Vincoli che restano** (`diagnosi.md` §5.1): dire chi ha fatto il punto (23/10); niente scritte dei colpi sopra il
  campo nel doppio (06/11); presa a racchetta con lo schermo verso lo schermo di gioco (09/11); niente clip video
  generate per i gesti (28/10); calibrazione «Giocando» «importantissima» (19/11); «Avversario» e non «CPU» (19/11);
  lingua scelta sul telefono, computer in italiano (19/11); campi e personaggi scelti prima della partita e ricordati
  (24/11); rimbalzo realistico spento (24/11); «nessuno abbia un vantaggio di punti» nello stesso schermo (12/11); sfida in
  rete «resta com'è ma non si sviluppa oltre» (04/11).
- **Regole tecniche** (`CLAUDE.md`, `diagnosi.md` §5.2): chi aggiunge un modo di cominciare chiama `demoteStale()`,
  `freshForActivity()` e `activityStarted()` (`PROJECT_MEMORY.md` §calibrazione, righe 167-180; `natpf_ui.js:580`, `:587`,
  `:619`, `:923-933`); CSS in `cqw/cqh` dentro `@container natpf`; niente `backdrop-filter` sopra la scena; zip sotto
  25 MB; protocollo del telefono compatibile con le pagine vecchie e con l'app Android dello stand.
- **Metodo**: TasteSkill tradotto in `taste/regole-gioco.md` e cancello di `taste/controlli.md` §4.

### 0.2 Da confermare con l'utente

> **Risposte dell'utente (25/11/2026, sera, domande a scelta): tutte e otto la risposta consigliata (la prima).**
> 1 ramo `natpf-simulator` con le voci nuove spente anche nel generico (anteprima `?esperienza=casa`) · 2 campo base al posto
> del menu, marchio più piccolo nel generico, fiera invariata · 3 fine partita a casa con «Rivincita» unico pulsante pieno,
> «Gioca un altro», record personali e una frase di consiglio, niente MVP né classifica · 4 pausa e impostazioni del B64
> com'è, la mano resta dov'è · 5 livello a casa per velocità (Lenta · Media · Veloce, di base Media), per età all'evento e
> in fiera · 6 webcam come oggi (niente lezione, stessa icona del servizio) · 7 in singolo il messaggio del punto vicino
> al proprio personaggio, nel doppio e nello stesso schermo fuori dal campo, battuta sorteggiata al primo game poi
> alternata · 8 in fiera si corregge D9 (frasi false quando il telefono cade), non D8 (immagini della guida).

Il progetto cambia alcune decisioni passate. Ognuna è una voce del pacchetto: si spegne senza toccare il resto. **Finché
l'utente non risponde, il progetto si costruisce con la risposta consigliata** (la prima), e dove la consigliata è «come
oggi» non cambia niente. Otto domande a scelta, da fare come scelte cliccabili.

**Domanda 1 · Su quale ramo si costruisce?** (CLAUDE.md: «solo `natpf-simulator`», push dopo ogni commit;
`RIPRESA.md` §5 passo 6 proponeva un ramo locale separato, che oggi non esiste)
- a) Su `natpf-simulator`, con le voci nuove **spente** anche nel generico (`contesto: 'oggi'` fino al sì sul
  prototipo); il prototipo si guarda con `?esperienza=casa`; push e pacchetti come da CLAUDE.md. *(consigliata: rispetta
  le regole e il lavoro non si perde se la sessione si interrompe)*
- b) Su un ramo locale separato (`b85-prototipo`), unito a `natpf-simulator` solo dopo il sì. Serve il permesso esplicito:
  il ramo vive nel contenitore e si può perdere.
- c) Su un ramo separato spinto su GitHub. Serve il permesso esplicito: oggi CLAUDE.md vieta il push su altri rami.

**Domanda 2 · Il campo base prende il posto del menu, e il marchio diventa più piccolo?** (17/10 menu «lobby in stile
console» scelto tra tre; 28/10 «il solo titolo grande è il nome del gioco»; Q5 senza risposta; mouse e tastiera oggi
nascosti dietro «natpf», `natpf_ui.js:528-537`)
- a) Sì, nel generico: campo base al posto del menu; il volto è il telefono-racchetta con il campo scelto, il marchio
  sta in un posto fisso più piccolo; «Mouse e tastiera» in vista come terza racchetta. In fiera niente cambia.
  *(consigliata: segue la risposta del 25/11 «scelte in una pagina»)*
- b) Campo base sì, ma con il nome del gioco grande come oggi; mouse sempre nascosto.
- c) No: menu di oggi.

**Domanda 3 · Fine partita a casa: che cosa c'è?** (10/11 «Nuovo giocatore»: sì; 13/11 card «va bene così» con MVP e
classifica di oggi; 13/11 «mai numeri negativi… niente cosa migliorare»)
- a) «Rivincita» unico pulsante pieno; «Gioca un altro» a testo al posto di «Nuovo giocatore»; niente MVP, classifica di
  oggi, «Livello Evento»; record personali al posto della classifica; **una frase di consiglio in positivo**, senza
  numeri di errori. All'evento e in fiera la card di oggi. *(consigliata)*
- b) Come a), ma senza la frase di consiglio (resta il 13/11 alla lettera).
- c) La card di oggi anche a casa.

**Domanda 4 · Pausa, impostazioni e mano: si tiene il B64 del 17/11?** (sì a togliere le impostazioni doppie; audio e voce
in pausa; visuale in «Altre impostazioni» e in pausa; **no** alla mano in due posti, «la mano resta com'è»)
- a) Sì: la pausa tiene musica, voce e visuale; durata, singolo o doppio e visuale stanno solo nel campo base (la visuale
  anche in pausa), non nelle Impostazioni; la mano resta dove è oggi. *(consigliata: rispetta il B64)*
- b) Come la bozza: pausa ridotta a «Riprendi» ed «Esci», tutto il resto in Impostazioni; la mano anche nella scheda «Io».
- c) Pausa e impostazioni di oggi.

**Domanda 5 · Livello per velocità invece che per età, a casa?** (12/11 «Chi gioca: Bambino · Ragazzo · Adulto», «il
gioco non può riconoscere un bambino, quindi lo chiede»; 17/11 B64 Esperta e Leggenda solo in «Altre impostazioni»;
17/11 parole diverse non scelte; «Chi gioca» salvato: decisione aperta, `PROJECT_MEMORY.md:1188`)
- a) A casa «Lenta · Media · Veloce», di base «Media»; Esperta e Leggenda restano in «Livelli per esperti»; la velocità si
  ricorda con la persona; nello stesso schermo l'aiuto di ciascuno si chiama «Aiuto: Tanto · Un po' · Niente». All'evento
  e in fiera Bambino · Ragazzo · Adulto. *(consigliata)*
- b) Come a), ma le parole per età anche nello stesso schermo.
- c) Per età come oggi, anche a casa.

**Domanda 6 · Con la webcam?** (08/11 «con la webcam subito la partita», senza lezione; 13/11 B44 icona del telefono che
sale per tutti i modi, anche la webcam)
- a) Come oggi: con la webcam subito la partita, senza lezione né prova; al servizio la stessa icona per tutti.
  *(consigliata: non c'è un disegno pronto per un'icona della webcam)*
- b) Lezione corta anche con la webcam (la prima volta della persona) e un'icona del servizio propria della webcam.
- c) Lezione sì, icona di oggi.

**Domanda 7 · In partita a casa.** (06/11 esito fuori dal campo, nato nel doppio; 16/11 conto «Allenati un po'!» prima
degli scambi; 23/10 ripresa con conto solo dopo la pausa del telefono; 14/11 battuta «a un solo giocatore» allo stand, 25/11
a casa «sorteggiata»)
- a) In singolo il messaggio del punto **vicino al proprio personaggio**, mai sopra la palla, la rete o la metà
  dell'avversario (il posto lo sceglie la regola di oggi, `_place`, con un posto nuovo in più); nel doppio e nello stesso
  schermo resta fuori dal campo. Un conto solo prima della prima palla. Ripresa con conto e punto rigiocato anche dopo Esc.
  Battuta: si sorteggia chi batte il primo game, poi si alterna come nel tennis. *(consigliata)*
- b) Messaggio nel posto di oggi (angolo del proprio lato), solo più grande e con il perché; il resto come a).
- c) Tutto come oggi, tranne la battuta sorteggiata.

**Domanda 8 · Due correzioni anche in fiera?** (`RIPRESA.md` §4.9: «da correggere in ogni caso»; il «scollegato» falso sulla
ledwall è nato in fiera, U20 del 14/11)
- a) Sì per le frasi false quando il telefono cade (D9); no per le immagini della guida (D8), che in fiera mostrano
  l'evento. *(consigliata: D9 è un difetto, non una scelta grafica)*
- b) Sì per tutte e due.
- c) No: la fiera resta identica in tutto.

Domande aperte che **non** cambiano decisioni passate, da fare con la scelta della direzione (passo 5 di `RIPRESA.md`):
registro anonimo del generico (D10, principio 12) e misura del tempo con un telefono vero (D2); vedi §5.1.

### 0.3 Che cosa lascia alla direzione grafica

Il progetto decide **zone, ordine, grandezze minime, componenti e stati**. Non decide colori, caratteri, forme, stile dei
personaggi. Tre ganci per una grafica che ripensi davvero le interfacce, per l'evento e per casa:

1. il campo base è **una scena**, non una pila di pannelli: campo scelto e due personaggi al centro, scelte intorno;
2. in partita i messaggi stanno **nel mondo**, vicino al personaggio (in singolo, se la domanda 7 dice sì), non negli
   angoli;
3. il telefono ha **una pagina per ogni momento**, con un solo pulsante grande: la grafica può trattarla come un oggetto
   (la racchetta), non come un modulo.

Più un segno grafico per «presto» e «tardi» accanto alla parola, per chi non legge ancora (E35). I personaggi nuovi (che
non devono assomigliare in nessun modo a quelli del gioco di riferimento) entrano nei posti del ritratto e della scena.

---

## 1. Inventario TasteSkill delle schermate nuove o cambiate

Per ogni schermata, nel formato di `regole-gioco.md` §1: chi la apre, da dove, con che cosa in mano, **la domanda (una)**,
**il ritrovato** (il fatto che conta adesso, accanto all'azione), il compito più frequente e il gesto, **che cosa si fa
subito dopo**, P0-P3, **volto o elemento solo nostro** (dove appare), **stati** (vuoto, zero, caricamento, errore), che
cosa non c'è più (E13). Valori veri di partenza: `aggiunte/inventario.md` (partita da 74 s, 64 % scrive il nome, 7,4 % di
colpi da mancini, un colpo a vuoto ogni 5, palmo sullo schermo in 137 telefoni-partita su 437).

### 1.1 Campo base · casa (nuova: prende il posto di menu, «Con chi giochi?», «Con cosa giochi?», «Collega», «Pronto»)

| | |
|---|---|
| Chi la apre | Chi gioca a casa, da solo o in due: la prima volta, chi torna, chi ha toccato «Cambia» o «Esci dalla partita» |
| Da dove | Al computer a 60 cm (prima volta, cambiare qualcosa) **oppure** in campo a 1,5-3 m (chi torna e vuole solo ripartire). Da lontano si leggono solo: stato del telefono e istruzione dell'avvio (4,6 cqh), la scena. Il resto è da vicino (E16) |
| In mano | Il telefono, collegato o da collegare. Il mouse solo al computer |
| Domanda | «Con che partita gioco, e il telefono è pronto?» (una domanda: la partita è già segnata, il dubbio è il telefono) |
| Ritrovato | Lo stato del telefono con l'istruzione dell'avvio, nel posto dell'azione principale: «Telefono di Ada pronto · sul telefono «Sono pronto»» |
| Compito più frequente | Ripartire con le ultime scelte. Gesto: «Sono pronto» sul telefono; senza telefono «Gioca ›» |
| Subito dopo | Va in campo (o resta al computer con il mouse) |
| P0 | Blocco della racchetta; istruzione o azione principale in basso a destra; scena: campo scelto, personaggio contro rivale |
| P1 | Persona («Ada» · «Cambia persona»); modalità (Da solo · In due qui · In due a distanza); velocità; durata |
| P2 | Campo (in «Altre scelte», con le 4 anteprime); personaggio (‹ › sul ritratto, «Tutti» apre la griglia); singolo o doppio; visuale |
| P3 | Riga «Altro»: Allenamento · Minigiochi · Record; ⚙ Impostazioni; «Come si gioca»; schermo intero; marchio in un posto fisso |
| Volto | Il telefono-racchetta disegnato nel blocco della racchetta (anche a telefono collegato) e il campo scelto nella scena |
| Stati | Nessuna persona salvata («Cambia persona» mostra solo «Nuova persona»); QR in rinnovo o scaduto (anche dopo la sospensione del computer: si rinnova al ritorno); memoria non leggibile (percorso della prima volta, nessun errore); webcam negata; nessuna racchetta (§3.1) |
| Non c'è più | Menu a 5 voci; «Con chi giochi?», «Con cosa giochi?», «Collega» come pagine; barra delle tappe; «Pronto per la partita» dopo il campo; «Riscaldati prima» (va nell'Allenamento); «Chi gioca» per età (a casa, se la domanda 5 dice sì); il secondo avvio sul computer quando c'è il telefono; il chip rosso del telefono e la nota che dice la stessa cosa |

Comandi in vista contati (E15): modalità 3, velocità 3, durata 3, persona 1, personaggio 1, «Altre scelte» 1, racchetta
alternativa 1 («Senza telefono»), azione 1 → **14 valori in 8 comandi** (le righe di scelta contano come un comando).
Tetto: **≤ 12 comandi in vista** a 1024×600, il resto in «Altre scelte».

### 1.2 Campo base · evento (nuova per i pacchetti evento; in fiera resta la pagina della fiera del B41.5)

| | |
|---|---|
| Chi la apre | L'operatore; il visitatore guarda e prende il telefono |
| Da dove | Operatore al mouse a 60 cm; visitatore a 2-4 m |
| In mano | Operatore: mouse o telecomando dello staff (`natpf_remote_map.js`). Visitatore: telefono dello stand o con il QR |
| Domanda | «Chi gioca adesso, e si può partire?» |
| Ritrovato | Lo stato dei telefoni con il perché (`fairGate`, `natpf_fiera_page.js`) accanto a «Gioca ›» |
| Compito più frequente | Far partire la partita del visitatore. Gesto: «Gioca ›» (operatore) o «Sono pronto» (visitatore): **vince il primo** dei due, l'altro non fa niente (E18) |
| Subito dopo | Il visitatore va in campo |
| P0 | Stato dei telefoni con il perché; «Gioca ›» |
| P1 | Modalità; livello (per età); mano; visitatore («Visitatore 12 · Nome») |
| P2 | Campo e personaggio, se il pacchetto li ha; «Altre scelte» |
| P3 | Allenamento e minigiochi (con lo stand spento); pannello dello stand |
| Grandezze | Ciò che il visitatore legge da 2-4 m (stato del suo telefono, nome, «Sul telefono: Sono pronto») a ≥ 6 cqh; il resto da vicino |
| Stati | Telefono dello stand: pronto, da accendere (lo staff tocca «Attiva i sensori»), scarico, scollegato, in uso da un altro posto |
| Non c'è più | In un pacchetto evento nuovo: il percorso a tappe del menu. **In fiera non cambia niente** |

### 1.3 Lezione in campo (cambiata: solo la prima volta della persona)

| | |
|---|---|
| Chi la apre | Il gioco, per una persona nuova (casa: la prima volta; evento: a ogni persona con un telefono non dello stand). Con la webcam no (08/11, domanda 6) |
| Da dove | Si sta allontanando dal computer verso il campo, 1-2 m: titolo della scheda ≥ 6 cqh, frase ≥ 4,6 cqh (E20) |
| In mano | Il telefono con i sensori accesi |
| Domanda | «Come tengo il telefono e come colpisco?» |
| Ritrovato | La presa: foto più animazione 3D verificata |
| Compito più frequente | Capire presa e colpi e chiudere. Gesto: «Tutto chiaro» sul telefono (‹ › per sfogliare) |
| Subito dopo | Il conto e la prova |
| P0 | La presa, una frase per scheda |
| P1 | Dritto, rovescio, servizio, **pausa** (una riga: «Per fermare la partita spegni lo schermo del telefono»: E3); «Tutto chiaro» |
| P2 | Puntini delle schede |
| P3 | X sul computer |
| Volto | La presa vera disegnata |
| Stati | Telefono che cade durante la lezione: §3.7, la lezione aspetta |
| Si rivede | Dal telefono («⋯ Telefono» → «Rivedi la lezione») e dalle Impostazioni («Io») |
| Non c'è più | La frase contraria sulla presa (`grip-art.js:99` contro `natpf_gesture_motion.js:65`, D19); lo sfondo video con l'arena di Torino nel generico (D8); «Telefono di nuovo pronto · Si riprende tra 2…» dopo «Tutto chiaro» senza partita in corso (D4) |

### 1.4 Prova e conto (cambiati: una volta, poi la partita di fila)

| | |
|---|---|
| Chi la apre | Il gioco. Casa: la prima volta della persona con quel telefono, o dopo una prova saltata (una volta). Evento: a ogni partita (come oggi) |
| Da dove | In campo, 1,5-3 m |
| In mano | Il telefono con la presa a racchetta |
| Domanda | «Il gioco sta imparando il mio colpo: colpisco?» (E21) |
| Ritrovato | «Prova · colpisci la palla» e i puntini dei colpi imparati |
| Compito più frequente | Colpire 4-6 palle facili. Gesto: i colpi; «Salta ›» sul telefono (vale dopo 1 s, `NEXT_TAP.graceMs`) |
| Subito dopo | «Si comincia da 0-0», la partita |
| P0 | «Prova · colpisci la palla» (4,6 cqh); la palla; i puntini di dritto e rovescio |
| P1 | Il conto 3-2-1 (a casa uno solo, prima della prima palla: domanda 7) |
| P2 | «Colpo imparato ✓», poi «Si comincia da 0-0» (1,5 s) |
| Stati | **Prova saltata** o senza colpi utili: «La prova serve al gioco per imparare il tuo colpo: la rifacciamo alla prossima partita» (1,5 s); il profilo **non** si salva (E5) |
| Durata | 16-22 s (visti: `diagnosi.md` §3.2; 19,3 s in fiera); tetto di 14 s dalla prima palla (`natpf_trial_learn.js:84`, `TRIAL.maxS`) |
| Non c'è più | L'uscita a «Pronto per la partita» con «Scegli la partita e premi «Gioca»» (`natpf_lobby.js:1002`, B35); «Allenamento tra 3» sul telefono (diventa «Prova tra 3»); a casa il secondo conto di fila |

### 1.5 Partita (cambiata: messaggi, aiuto sul tempo, tabellone)

| | |
|---|---|
| Chi la guarda | Chi gioca, uno o due, in piedi |
| Da dove | 1,5-3 m a casa (sul portatile 1,5-2 m: lo dice la lezione), 2-4 m all'evento |
| In mano | Il telefono con lo schermo verso lo schermo di gioco (09/11); nessun mouse |
| Domanda | «Com'è andata?» (vale per il colpo e per il punto: E22) |
| Ritrovato | Il messaggio del punto: chi e perché |
| Compito più frequente | Colpire al momento giusto. Gesto: il colpo |
| Subito dopo | Il punto seguente |
| P0 | Palla e personaggio; messaggio del punto; chi serve (riquadro a terra e «Al servizio») |
| P1 | Tabellone (cifre ≥ 4,6 cqh; oggi 3,24); messaggio del colpo (una parola e un segno); anello del tempo per chi anticipa |
| P2 | Energia (spiegata nella guida, E23); «Palla game», «Palla match» |
| P3 | Pausa (icona disegnata, non «❚❚»); «Scambio caldo» |
| Volto | Il personaggio scelto e l'anello del tempo |
| Stati | Telefono che cade (§3.7); visuale in 1ª persona (il messaggio va in basso al centro, sopra la racchetta: E9) |
| Non c'è più | L'esito nell'angolo lontano dalla palla (oggi a 380-780 px); l'etichetta del gesto in basso al centro (resta nell'Allenamento); la scritta del «chi» grande e del «perché» a 1,39 cqh; la scritta del tempo in alto, separata |

### 1.6 Pausa sul computer (cambiata: una regola di ripresa)

| | |
|---|---|
| Chi la apre | Chi gioca: telefono (schermo spento; «guarda il telefono» se acceso), Esc o il pulsante. A casa nessun operatore |
| Da dove | In campo o al computer |
| In mano | Il telefono; a volte il mouse |
| Domanda | «Come riprendo?» |
| Ritrovato | Perché si è fermata («Hai spento lo schermo del telefono») e come riprendere |
| Compito più frequente | Riprendere. Gesto: «Riprendi» sul telefono, oppure Invio |
| Subito dopo | Conto e punto rigiocato |
| P0 | «Pausa» (6 cqh); «Riprendi ›» (comando da lontano, 8 cqh); «oppure «Riprendi» sul telefono» |
| P1 | «Esci dalla partita» (secondo clic di conferma, `natpf_confirm.js`) |
| P2 | Musica, voce, visuale (B64, domanda 4); «Impostazioni» e «Come si gioca» (tornano alla pausa); «Rifai la prova» (solo con il telefono) |
| P3 | «Moviola» |
| Non c'è più | «Diagnostica» (va in Impostazioni → Per l'assistenza); «Telefono» che apre il pannello a 5 tappe; la ripresa a scambio in corso senza conto (D14). Musica, voce e visuale restano (domanda 4, risposta consigliata) |

### 1.7 Stato del telefono in campo (nuovo componente unico)

| | |
|---|---|
| Chi lo vede | Chi gioca, quando il telefono non va |
| Da dove | In campo |
| In mano | Il telefono che non va |
| Domanda | «Che cosa è successo, e che cosa faccio con il telefono in mano?» |
| Ritrovato | La causa vera e il rimedio sul telefono, nella stessa riga |
| Compito più frequente | Rimettere a posto il telefono (riaccendere, «Riattiva», «Ricollega») |
| Subito dopo | Conto e punto rigiocato |
| P0 | Una frase vera sul perché e il rimedio sul telefono |
| P1 | «La partita è ferma · il punto si rigioca» |
| P2 | QR, solo quando il telefono non può tornare da solo |
| P3 | Il nome del giocatore, solo in due |
| Stati | Pause ripetute per rete lenta: dopo 3 in un minuto una frase sola («Il Wi-Fi è debole: avvicinati al router») e niente più pause per buchi sotto 1 s (E34) |
| Non c'è più | «Segnale debole» con «Ricollega il telefono» pieno sul computer; «si ricollega da solo» quando non succede; il pannello a 5 tappe dopo 30 s; tre rimedi insieme; «Telefono 1» giocando da soli |

### 1.8 Fine partita · casa (cambiata)

| | |
|---|---|
| Chi la guarda | Chi ha giocato; di solito la stessa persona rigioca, a volte passa il telefono |
| Da dove | In campo |
| In mano | Il telefono; il mouse lontano |
| Domanda | «Com'è andata, e rigioco?» |
| Ritrovato | Il risultato accanto a «Rivincita» |
| Compito più frequente | Rivincita. Gesto: «Rivincita» sul telefono (1 tocco), oppure Invio |
| Subito dopo | Conto e partita; oppure «Gioca un altro» (cambio persona) o «Cambia» (campo base) |
| P0 | Risultato in una riga («Hai vinto 1-0», «Vince Viola 1-0»); i due personaggi; «Rivincita ›», unico pulsante pieno |
| P1 | Frase di consiglio in positivo (domanda 3); «Gioca un altro» (testo); «Cambia» (testo) |
| P2 | Fino a 3 cose belle della partita (trofei, numeri positivi) |
| P3 | Record personale della persona |
| Volto | I personaggi che esultano o applaudono |
| Stati | **Zero**: nessuna cosa bella e 0 game → niente riquadri, una frase sola («Prima partita giocata: la prossima va meglio») e mai «Bravo» con 0 punti (E29) |
| Nota | «Cambia» porta al campo base, che si legge da vicino: chi è in campo torna al computer (accettato: cambiare è raro) (E40) |
| Non c'è più | «Nuovo giocatore» (diventa «Gioca un altro»); «Menu»; «MVP della partita», «1° posto nella classifica di oggi», «Livello Evento», «Ospite, fuori classifica»; la scelta del livello dopo «Rivincita» (resta all'evento); tre stili di pulsante |

### 1.9 Fine partita · evento (in fiera come oggi; nei pacchetti evento nuovi un solo pulsante pieno)

| | |
|---|---|
| Chi la guarda | Operatore e visitatore |
| Da dove | Operatore a 60 cm; visitatore a 2-4 m (risultato ≥ 8 cqh, nome ≥ 6 cqh) |
| In mano | Mouse o telecomando; il telefono da restituire |
| Domanda | «Chi ha vinto, e chi gioca adesso?» |
| Ritrovato | Risultato e nome accanto a «Prossimo giocatore ›» |
| Compito più frequente | Passare al prossimo. Gesto: «Prossimo giocatore ›» (operatore, anche dal telecomando) |
| P0 | Risultato; «Prossimo giocatore ›» |
| P1 | Card con «MVP» o «Bella sfida» e il nome; «Rivincita» a contorno (con la scelta del livello del B47) |
| P2 | Trofei; classifica di oggi (prime 5, B65) |
| Telefono | Come oggi: stand «Partita finita · Dai il telefono al prossimo giocatore.» (`phone-screen.js:203`); normale «Partita finita: guarda il computer.» (`racchetta.js:341`) (F6) |
| Non c'è più | In fiera niente. Nei pacchetti evento nuovi i due pieni diventano uno pieno e uno a contorno (D13) |

### 1.10 Pagina del telefono (cambiata: una schermata per momento, dettaglio nel §3.6)

| | |
|---|---|
| Chi la usa | Chi gioca; in due, ognuno il suo |
| Da dove | In mano, a 30 cm quando la guarda; in partita non la guarda (presa a racchetta) |
| Domanda | «Il mio telefono è pronto, e che cosa posso fare adesso?» |
| Ritrovato | La riga di stato («Collegato · Ada») sopra il pulsante del momento |
| Compito più frequente | Prima «Sono pronto»; durante niente (si colpisce); dopo «Rivincita» |
| P0 | Un solo pulsante grande per il momento («Sono pronto», «Riprendi», «Rivincita»), nessuno in partita |
| P1 | Riga di stato; nome e mano solo la prima volta |
| P2 | «⋯ Telefono»: Ricollega, Rifai la prova, Rivedi la lezione, Lingua, Scollega (chiede conferma) |
| P3 | Versione; ritardo in ms (solo con la diagnostica) |
| Volto | La pagina come racchetta (gancio grafico) |
| Stati | Prima del `cfg` (pagina appena aperta: decide `?ed=generico` del QR, non `ux 2`: F24); prova saltata; sensori negati su iPhone; collegamento perso (§3.7) |
| Non c'è più | Ricalibra · Ricollega · Scollega 10 px sotto «Sono pronto»; la lingua due volte; «Partita finita: guarda il computer» a casa; «Telefono 1 · Gioca!» in pausa; «Attiva i sensori» come tocco a parte |

### 1.11 Casa delle impostazioni (nuova: prende il posto delle Opzioni nel generico)

| | |
|---|---|
| Chi la apre | Chi gioca a casa, al computer, con mouse o tastiera |
| Domanda | «Come sistemo il gioco per me?» |
| Ritrovato | La scheda «Io» aperta con nome e lingua di chi gioca |
| Compito più frequente | Cambiare lingua o volume. Gesto: ⚙ → scheda → valore (3 clic) |
| P0 | Tre schede: «Io», «Partita», «Schermo e suono» |
| P1 | Io: nome, lingua del telefono, movimento corto. Partita: aiuto sul tempo, rimbalzo realistico (spento, 24/11). Schermo e suono: schermo intero, musica, voce, effetti |
| P2 | «Rifai la prova alla prossima partita», «Rivedi la lezione», «Puntatore grande» (per il televisore: deroga scritta, E28) |
| P3 | «Per l'assistenza» (diagnostica, versione, «Dimentica questo telefono», «Dimentica le persone», suggerimento dell'indirizzo fisso del PC per l'installer) |
| Stati | Memoria non scrivibile (finestra privata): una riga «Le scelte valgono finché la pagina resta aperta» |
| Non c'è più (nel generico) | Area e ledwall, «Calibra lo schermo», la nota «?area=…», «Movimenti come nel video» (prova), etichette maiuscole spaziate, lo scorrimento a 1024×600; durata, singolo o doppio e visuale (stanno nel campo base: B64, domanda 4) |

### 1.12 Gioco aperto sul telefono (nuova)

| | |
|---|---|
| Chi la apre | Chi ha ricevuto il link e lo apre sul telefono |
| Domanda | «Dove gioco?» |
| Ritrovato | «Questo telefono è la racchetta. Il campo va su un computer o un televisore.» |
| Compito più frequente | Portare il gioco su un computer. Gesto: «Condividi il link» o «Copia il link» |
| P1 | Come si fa: «apri il link sul computer, poi inquadra il QR con questo telefono» |
| P2 | «Gioca qui lo stesso» (tablet, computer con lo schermo a sfioramento) |
| Non c'è più | Il menu del computer sul telefono; il tocco sull'intro che attraversa e apre l'Allenamento (`natpf_intro.js:128`) |

### 1.13 Fine dell'Allenamento e Risultato del minigioco (cambiati)

| | |
|---|---|
| Chi la guarda | Chi ha giocato, in campo, con il telefono |
| Domanda | «Com'è andata, e adesso?» |
| Ritrovato | L'esito onesto accanto all'azione |
| Compito più frequente | Dopo l'Allenamento giocare una partita; dopo il minigioco riprovare. Gesto: «Gioca una partita» o «Riprova» sul telefono |
| P0 | Esito onesto («7 esercizi fatti su 11», «180 punti»); l'azione principale |
| P1 | «Campo base» a contorno |
| P2 | Record della persona nel minigioco |
| Stati | **Zero**: «0 punti · Riprova: le palle arrivano dal lato del dritto» (una frase utile, mai «Bravo») |
| Non c'è più | «Allenamento completato ✓» con esercizi saltati (`natpf_lobby.js:1042`); il falso «Telefono scollegato» sulla scheda del primo esercizio (`natpf_training.js:684`, D22: E11); il ritorno al menu del computer; «Bravo, Ada!» con 0 punti; 4 pulsanti in 4 stili; «Nuovo giocatore» a casa |

### 1.14 Cambia persona (nuova; sul computer e sul telefono)

| | |
|---|---|
| Chi la apre | Chi gioca: «Cambia persona» nel campo base, oppure «Gioca un altro» o «Non sei Ada?» sul telefono |
| Da dove | Al computer, oppure in campo dal telefono |
| Domanda | «Chi gioca adesso?» |
| Ritrovato | Le persone salvate su questo computer, la più recente con questo telefono per prima |
| Compito più frequente | Scegliere una persona nota. Gesto: il suo nome (1 tocco) |
| Stati | Nessuna persona salvata: solo «Nuova persona»; più di 6 persone: le ultime 6 più «Altre» |
| Subito dopo | «Sono pronto»; per una persona nuova nome, mano, lezione e prova |

### 1.15 Guida «Come si gioca» (cambiata, D19)

| | |
|---|---|
| Chi la apre | Chi vuole rileggere i comandi, dal campo base o dalla pausa |
| Domanda | «Come si gioca?» |
| Contenuto | Le stesse schede della lezione (una fonte: `natpf_tutorial.js`), più **prova** ed **Energia** (E23) |
| Comandi | «‹ Scheda prima» e «Scheda dopo ›» (non «Indietro»: D24, E31); chiusura in alto a sinistra; dalla pausa torna alla pausa |
| Immagini | Senza marchi di terzi nel generico (P2) |

### 1.16 Altre schermate toccate

- **Inizio dell'Allenamento**: la lezione mostra solo le schede non viste da quella persona; poi il primo esercizio.
- **Record** (al posto della classifica a casa, E30): record personali per persona (miglior risultato, scambio più lungo,
  minigiochi). La classifica di oggi esiste solo all'evento.
- **Aiuto in due** (E39): nel blocco della racchetta, sotto ogni posto, «Aiuto: Tanto · Un po' · Niente» (di base «Un
  po'»), scelto una volta e ricordato con la persona.

---

## 2. Mappa nuova e percorsi

### 2.1 Casa (generico)

```mermaid
flowchart TD
  A["Apertura"] --> I{"Prima volta su questo computer?"}
  I -- "sì" --> IN["Intro intera · un tasto"]
  I -- "no" --> CB
  IN --> CB["CAMPO BASE · ultime scelte segnate"]
  CB -- "Sono pronto sul telefono · oppure Gioca con webcam o mouse" --> Q{"In campo"}
  Q -- "persona nuova col telefono" --> L["Lezione corta"]
  L --> K1["Conto 3 s"]
  K1 --> P["Prova · prima volta della persona con quel telefono"]
  P --> S["Si comincia da 0-0 · 1,5 s"]
  S --> M["PARTITA"]
  Q -- "chi torna · webcam · mouse" --> K2["Conto 3 s"]
  K2 --> M
  M -- "schermo spento · Esc · guarda il telefono se acceso" --> PA["Pausa"]
  PA -- "Riprendi" --> K3["Conto 2,4 s · punto rigiocato"]
  K3 --> M
  PA -- "Esci dalla partita" --> CB
  M --> F["FINE PARTITA · casa"]
  F -- "Rivincita · 1 tocco" --> K2
  F -- "Gioca un altro" --> CP["Cambia persona"]
  CP -- "persona nota" --> K2
  CP -- "persona nuova" --> L
  F -- "Cambia" --> CB
  CB -- "Altro: Allenamento" --> AL["Allenamento in campo"]
  AL --> AF["Fine allenamento · esito onesto"]
  AF -- "Gioca una partita" --> K2
  AF -- "Campo base" --> CB
  CB -- "Altro: Minigiochi" --> MG["Minigioco 60 s"]
  MG --> R["Risultato"]
  R -- "Riprova · 1 tocco" --> MG
  R -- "Cambia" --> CB
  CB -- "Impostazioni" --> IMP["Casa delle impostazioni"]
  IMP --> CB
```

Profondità: tutto ciò che serve per giocare è a profondità 0. Allenamento, minigiochi, record e impostazioni a
profondità 1. Oggi la partita è a profondità 7 (`diagnosi.md` §3.1). La profondità non si sposta nella densità: tetto di
12 comandi in vista (§1.1).

Quando un'attività comincia (F15): ogni ingresso nuovo dice che cosa chiama.

| Ingresso | `demoteStale` | `freshForActivity` | profilo ricordato | `activityStarted` | Perché |
|---|---|---|---|---|---|
| «Sono pronto» o «Gioca» dal campo base | sì | sì | rimesso dopo, se persona e telefono sono noti e la voce `persona` è `'ricorda'` | sì | come `_bindStart` oggi; il ricordo è un'eccezione scritta |
| «Rivincita» a casa | no | no | — (resta quello in uso) | sì | stessa persona, come la rivincita dello stesso schermo oggi |
| «Gioca un altro» | sì | sì | rimesso se la persona scelta ha un profilo con questo telefono | sì | persona diversa |
| «Gioca una partita» dopo l'Allenamento | no | no | — | sì | stessa persona, come «Gioca» dopo «Riscaldati prima» |
| «Riprova» del minigioco | no | no | — | sì | come «Gioca ancora» di un minigioco oggi |
| In fiera e all'evento | come oggi | come oggi | mai | come oggi | ogni partita una persona nuova |

### 2.2 Evento (pacchetto evento futuro; la fiera di Torino resta «oggi»)

```mermaid
flowchart TD
  CBE["CAMPO BASE EVENTO · operatore · con lo stand acceso: pagina della fiera B41.5"]
  CBE -- "Gioca dell'operatore · oppure Sono pronto del visitatore · vince il primo" --> LE{"Telefono dello stand?"}
  LE -- "no: persona nuova" --> LZ["Lezione corta"]
  LE -- "sì" --> KA
  LZ --> KA["Conto Allenati un po'! 3 s"]
  KA --> PE["Prova · a ogni partita"]
  PE --> KE["Conto Preparati 3 s"]
  KE --> ME["PARTITA"]
  ME -- "Esc · telecomando · telefono che cade" --> PAE["Pausa"]
  PAE -- "Riprendi" --> ME
  ME --> FE["FINE PARTITA · evento"]
  FE -- "Prossimo giocatore" --> CBE
  FE -- "Rivincita · scelta del livello B47 · come oggi" --> KE
```

All'evento non cambia chi conduce. Cambiano rispetto alla fiera solo le cose che valgono ovunque (messaggi, stato del
telefono onesto, aiuto sul tempo, un pulsante pieno a fine partita). Il modello «evento» non è mai stato provato con
persone vere, mentre «oggi» ha 912 partite: **il prossimo evento parte da «oggi» con singole voci accese una per una**, e
il passaggio a «evento» è una scelta dell'utente (E37).

### 2.3 Chi torna: che cosa si dicono i due schermi

```mermaid
sequenceDiagram
  participant T as Telefono (pagina rimasta aperta)
  participant C as Computer
  C->>C: apertura · telefono ricordato (abbinamento di casa)
  T->>C: saluto con ruolo casa e prova della chiave
  C->>T: benvenuto · cfg ux 2 · ultima persona di QUESTO telefono · offerta Sono pronto che accende i sensori
  Note over T: un tocco: permesso dei sensori (iPhone, dentro il gestore del tocco), sensori accesi
  T->>C: stato pronto · nx y 1
  C->>C: demoteStale · freshForActivity · profilo di Ada con questo telefono rimesso · activityStarted
  C->>T: pf (soglie) · ev count 3-2-1
  C->>C: partita
```

Ordine degli abbinamenti sul telefono (F24), da scrivere nel codice e provare: QR nell'indirizzo (`#s=…&k=…`) → posto
dello stand (app Android, `racchetta-stand-`) → abbinamento della scheda (sessionStorage) → abbinamento di casa
(`racchetta-casa-`). Oggi le prime tre stanno in `racchetta.js:52-56`; l'app riapre l'indirizzo salvato
(`MainActivity.java:190-191`).

### 2.4 Percorsi per persona

Le azioni si contano **dal campo base**. Tempi «stima»: somme dei tempi fissi (passaggio 1,4 s, conto 3 s, «0-0» 1,5 s,
«Start» 1,3 s) più i tocchi, **escluse** prova e lettura della lezione, che si dicono a parte (E6). Sono limiti inferiori.

| Percorso | Oggi (visto) | Nuovo: azioni (computer · telefono) | Spostamenti | Tempo, esclusi prova e lettura (stima) | Come |
|---|---|---|---|---|---|
| (a) prima volta, telefono, valori di base | 9 (5 · 4) · 3 spostamenti · 33-40 s | **4 (0 · 4)**: inquadra il QR, nome o «Salta», «Sono pronto», «Tutto chiaro». +1 «Consenti» su iPhone | **1** | **≤ 9 s**; più prova 16-22 s; più lettura della lezione | QR nel campo base; «Sono pronto» accende i sensori; lezione, prova e partita di fila |
| (a) prima volta, scegliendo il personaggio | — | **6-8 (2-4 · 4)** | 1 | come sopra | ‹ › sul ritratto, o «Tutti» e un clic |
| (a') prima volta, mancino | 10 (4 · 6) · 42,6 s | **5 (0 · 5)**: «Sinistra» con il nome | 1 | come (a) | mano chiesta una volta, poi ricordata |
| (b1) webcam | 5 (5 · 0) · 5,2 s da «Gioca» | **3 (3 · 0)** la prima volta; **1** chi torna | 1 | circa 5 s da «Gioca» | Webcam nel blocco della racchetta; senza lezione (domanda 6) |
| (b1') webcam negata | 4, poi fermo | 2, poi due uscite in vista | 0 | — | Motivo e rimedio; QR e mouse già lì |
| (b2) mouse e tastiera | solo scrivendo «natpf» | **2 (2 · 0)** | **0** | circa 4 s | Terza racchetta (domanda 2) |
| (c) chi torna, installer, pagina del telefono aperta, stesso indirizzo del PC | 10-11 (5-6 · 4-6) · 41-42 s | **1 (0 · 1)**: «Sono pronto» | **0** | **≤ 7 s** dal tocco (5,7 s fissi) | Telefono e persona ricordati; niente QR, lezione, prova |
| (c) chi torna, browser Android | come sopra | **1 (0 · 1)** e la partita parte senza suono, con la riga «Un clic sul computer accende il suono»; **oppure 2 (1 · 1)** con il suono | 0 oppure 1 | ≤ 7 s | Il browser vuole un gesto sulla pagina per il suono (`natpf-desktop/src/main.mjs:42` lo toglie solo nell'installer) |
| (c) chi torna, browser iPhone | come sopra | come Android; il permesso dei sensori sta nello stesso tocco di «Sono pronto» | 0 oppure 1 | ≤ 7 s | Da provare su un iPhone vero |
| (c) chi torna, pagina del telefono chiusa | come sopra | **3-4 (0 · 3-4)**: sblocco, browser, pagina dalla cronologia, «Sono pronto» | 0 | 15-25 s (stima, non misurabile con il telefono simulato) | Nessuna icona della racchetta oggi (`racchetta.html` senza manifest: E38, F9). Si progetta solo se serve |
| (c) l'indirizzo del PC è cambiato (installer) | — | come (a) senza lezione né prova: QR una volta | 1 | ≤ 9 s | La memoria del telefono è per indirizzo (`tools/lan/server.mjs:17-21`, porta 8443): F22 |
| (c') rivincita | 2 (2 · 0) · **2 spostamenti** · 24 s | **1 (0 · 1)**: «Rivincita» sul telefono (o Invio) | **0** | **≤ 6 s** dal tocco | Stessa persona: niente livello né prova |
| (c'') famiglia, persona nota sullo stesso telefono | 4+ e 2 spostamenti (fine → menu → nome → Pronto) | **3 (0 · 3)**: «Gioca un altro», nome, «Sono pronto» | **0** | ≤ 7 s (+ prova se quella persona non l'ha mai fatta con questo telefono) | §1.14 (E8) |
| (c''') famiglia, persona nuova | come sopra | **6 (0 · 6)**: «Gioca un altro», «Nuova persona», nome o «Salta», mano, «Sono pronto», «Tutto chiaro» | 0 | ≤ 9 s + prova + lettura | |
| (c4) persona nota con un telefono nuovo | — | come (a) senza lezione: 3 (0 · 3) | 1 | ≤ 9 s + prova | Profilo per persona **e** telefono |
| (d) due persone, stesso schermo | 11 (3 · 8) · scelte nei 3 s del conto · 16,6 s di prova | prima volta **9-11 (1-3 · 8)** (aiuto di ciascuno, se si cambia); chi torna **3 (1 · 2)**; rivincita 2 (0 · 2) | 1 | prima volta ≤ 9 s + prova; chi torna ≤ 7 s | Due posti nel blocco della racchetta (E39) |
| (e) sfida in rete (sospesa) | 13 + intro, 4 dispositivi | chi invita **3 (2 · 1)**; chi è invitato come oggi | 1 | — | Cambia solo l'ingresso (04/11); prova prima, come oggi (F23) |
| (f) fiera | 1-2 clic dello staff + 2 tocchi · 19 s di prova | **uguale** | 0 | uguale | Pacchetto «oggi» |
| (f') evento nuovo, visitatore con il suo telefono | — | 4 (0 · 4) come (a) | 1 | ≤ 9 s + prova + lettura | Lezione a ogni persona con un telefono non dello stand |
| (g1) Allenamento | 6 (2 · 4) al primo esercizio; 153,7 s; «completato» falso | **2 (1 · 1)** con il telefono già collegato; alla fine **1 (0 · 1)** | **0** dopo il primo | primo esercizio dopo la lezione delle schede non viste | Esito vero in campo |
| (g2) minigioco | 9 (5 · 4) · 37,4 s | chi torna **3 (2 · 1)**; «Riprova» **1 (0 · 1)** | 1, poi 0 | circa 5 s; «Riprova» circa 4 s | |
| (h) cambiare la durata | 2 clic + scorrimento, dopo il campo | **1 (1 · 0)** nel campo base | 0 | — | Riga «Durata» in vista |
| (i) cambiare lingua o volume | Opzioni a 10 righe con scorrimento | **3 (3 · 0)**: ⚙, scheda, valore; lingua anche da «⋯» sul telefono | 0 | — | |
| (l) gioco aperto sul telefono | 7 tocchi, nessuna palla | **0** per l'avviso; **1** per «Condividi il link» | — | poi come (a) | |
| (m) riprendere dopo il telefono caduto | — | 1 sul telefono (riaccendere, «Riattiva», «Ricollega») | 0 | 2,4 s di conto dal ritorno (`WATCH.countdownMs`) + 0,7 s di telefono regolare (`steadyMs`) | §3.7 |

**Obiettivi del compito.**

- Chi torna a 1 gesto dal telefono: **sì nell'installer** con la pagina aperta e lo stesso indirizzo del PC. Nel browser
  1 gesto senza suono o 2 con il suono. Con la pagina chiusa 3-4 gesti.
- Rivincita a 1 gesto dal telefono: **sì** (c').
- Prima volta senza tornare al computer: **sì** (a): uno spostamento, dal computer al campo.
- Cambio persona in famiglia senza tornare al computer: **sì** (c''), 3 tocchi.

Dove il progetto **non** accorcia: la prova (16-22 s) resta, perché la calibrazione «Giocando» è «importantissima»
(19/11). Il guadagno realistico della prima volta è di **circa 6-10 s e 2 spostamenti**; quello di chi torna e della
rivincita è di circa 17-35 s a ogni partita. Senza un registro dell'online (§5.1) questi numeri restano misurati solo con
il telefono simulato.

---

## 3. Le schermate

### 3.1 Campo base

**Zone** (a 16:9; a 1024×600 le stesse proporzioni, niente scorrimento):

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ marchio (posto fisso)                          Come si gioca · ⚙ · schermo   │  8 cqh
├─────────────────────────────┬────────────────────────────────────────────────┤
│ RACCHETTA  (P0, 38 %)       │ SCENA  (P0, 62 %): il campo scelto dietro      │
│  telefono-racchetta e QR    │   personaggio   contro   rivale     ‹ ›        │
│  oppure persona e stato     │ Modalità  Da solo · In due qui · A distanza    │
│  Senza telefono ›           │ Velocità  Lenta · Media · Veloce               │
│                             │ Durata    1 game · Al meglio di 3 · di 5       │
│                             │                         Altre scelte ›        │
├─────────────────────────────┴────────────────────────────────────────────────┤
│ Altro: Allenamento · Minigiochi · Record     Sul telefono: «Sono pronto»     │ 12 cqh
└──────────────────────────────────────────────────────────────────────────────┘
```

Perché così: il fatto che decide se si parte (il telefono) sta dove si legge per primo e la sua istruzione sta nel posto
dell'azione. Il volto del prodotto (telefono-racchetta, campo, personaggi) occupa più spazio del marchio. Le scelte sono
già segnate: chi non tocca niente parte con le ultime. Il campo si cambia in «Altre scelte» (P2, coerente con il §1.1).

**Azione principale, una sola, sempre nello stesso posto (E4).**

| Racchetta | Nel posto dell'azione | Avvia |
|---|---|---|
| Telefono collegato (sensori accesi o spenti) | Istruzione, non pulsante: «Sul telefono: «Sono pronto»» (4,6 cqh) | il tocco sul telefono |
| Webcam che vede la mano, oppure mouse e tastiera | «Gioca ›» (pulsante pieno, 8 cqh) | il clic o Invio |
| Nessuna racchetta | «Gioca ›» spento, con il perché accanto: «Prima collega il telefono (QR qui a sinistra), oppure scegli Senza telefono» | — |
| Evento | «Gioca ›» dell'operatore **e** «Sono pronto» del visitatore: vince il primo | l'uno o l'altro |

Nel browser il suono vuole un gesto sulla pagina. Se nessuno ha ancora toccato il computer, la partita parte senza
suono e una riga dice «Un clic sul computer accende il suono». Nessun pulsante in più (§5.2).

**Stati del blocco della racchetta.**

| Stato | Il blocco mostra | Nel posto dell'azione | Il telefono mostra |
|---|---|---|---|
| Nessun telefono (prima volta) | Telefono-racchetta disegnato; QR di 34 cqh su bianco con il margine; «Inquadra con la fotocamera del telefono»; il link corto; «Senza telefono ›» (Webcam · Mouse e tastiera). Il QR si rinnova da solo prima dei 5 minuti (`pairing.js:21`, `link.js:212`) e al ritorno dalla sospensione | «Gioca ›» spento con il perché | — |
| Telefono collegato, sensori spenti, pagina nuova (`ux 2`) | «Telefono collegato» | «Sul telefono: «Sono pronto»» | Prima volta: «Come ti chiami?» con Destra/Sinistra e «Salta», poi «Sono pronto» che accende i sensori |
| Telefono collegato, pagina di prima (senza `ux 2`) | «Telefono collegato» | «Sul telefono: «Attiva i sensori», poi «Sono pronto»» | Come oggi: 2 tocchi |
| Persona nota, telefono pronto | «Telefono di Ada pronto» | «Sul telefono: «Sono pronto»» | «Ciao Ada · Sono pronto · Non sei Ada?» |
| Persona nota, telefono che si ricollega | «Il telefono di Ada si ricollega…» con i secondi. Dopo 15 s: «Apri la pagina della racchetta sul telefono, oppure inquadra il QR» e il QR | stessa istruzione | «Mi ricollego…» |
| Due telefoni (In due qui) | Due posti: QR, oppure nome, stato e «Aiuto: Tanto · Un po' · Niente» | «Sui due telefoni: «Sono pronto»» | Ognuno il suo, con «Aspetto Marco» dopo il tocco |
| Webcam | Anteprima piccola; «Ti vedo ✓», oppure «Non ti vedo: stai a 2 m e alza la mano» (solo se il costo lo permette, §6 P4b) | «Gioca ›» | — |
| Webcam negata | Motivo e rimedio (testi di oggi); «Usa il telefono (QR)» · «Mouse e tastiera» | «Gioca ›» spento con il perché | — |
| Mouse e tastiera | «Spazio colpisce · Q/E mirano · ↑ lancia la palla» (testi della guida, `natpf_onboarding.js`) | «Gioca ›» | — |
| In due a distanza (sospesa) | Codice e link d'invito, stato dell'amico (barra di oggi) | «Gioca ›» quando l'amico è pronto | come oggi |

**Persona.** La scheda persona dice nome, mano e l'ultima partita («Turchese · Giada contro Viola · 1 game · Media»).
Quale persona è segnata (E36): con un telefono ricordato, **l'ultima persona di quel telefono**; senza, l'ultima del
computer. «Cambia persona» apre il §1.14. Una persona nuova rifà lezione e prova; una persona nota con un telefono nuovo
rifà solo la prova.

**Altre scelte** (P2, chiuse di base): campo (4 anteprime), singolo o doppio (con il compagno), visuale (1ª o 3ª persona),
«Livelli per esperti» (Esperta · Leggenda, B64). Battuta: a casa sorteggio del primo game, poi alternata (domanda 7);
la riga «Chi serve» si nasconde solo in quel caso (oggi si mostra quando la regola non è «fissa»,
`natpf_lobby.js:464`) (F34).

**Evento.** La stessa pagina in versione operatore: «Chi gioca adesso: Visitatore 12 · Nome»; i telefoni dello stand con
il perché (`fairGate`) o i QR; nessuna persona ricordata. Con lo stand acceso e la modalità fiera resta la pagina della
fiera di oggi. Il telecomando dello staff conosce la pagina `base` (`natpf_remote_map.js:133-145`: oggi mappa i passi
`menu`, `mode`, `controller`, `connect`, `match`) (F14).

### 3.2 Sequenza in campo

| Passo | Casa | Evento | Fiera (oggi) | Durata | Computer | Telefono |
|---|---|---|---|---|---|---|
| Passaggio | sempre | sempre | sempre | 1,4 s | fascia «Si gioca» (`natpf_ui.wipe`) | — |
| Lezione corta | prima volta della persona, con il telefono | a ogni persona con un telefono non dello stand | come oggi | finché «Tutto chiaro» | scheda grande (titolo 6 cqh, frase 4,6 cqh) | ‹ › · «Tutto chiaro» |
| Conto | uno solo, prima della prima palla (domanda 7) | «Allenati un po'!» e «Preparati», come oggi | come oggi | 3 s | cifra 32 cqh e chi batte | «Prova tra 3» o «Si gioca tra 3», vibrazione a zero |
| Prova | prima volta della persona con quel telefono; dopo una prova saltata, una volta; con «Rifai la prova» | a ogni partita | a ogni partita | 16-22 s (tetto 14 s dalla prima palla) | «Prova · colpisci la palla», puntini | «Prova», «Salta ›» (dopo 1 s) |
| Uscita dalla prova | «Colpo imparato ✓» · «Si comincia da 0-0»; oppure la riga della prova saltata | conto «Preparati» | conto «Preparati» | 1,5 s | scritta al centro | vibrazione |

Nella sfida in rete la prova resta **prima**, come oggi: l'altro computer aspetta (`natpf_ui.js:567-568`,
`natpf_lobby.js:990-1006`). Le voci `prova` e `dopoProva` valgono solo con `mode === 'cpu'` e `'split'`, mai con
`'friend'` (F23).

**Che cosa non cambia nella prova**: palle, lati, numeri, apprendimento (`TRIAL`, `createTrialLearner`, `beginTrial`,
`endTrial`). Cambia solo **quando** si fa.

**Che cosa si salva, e quando (F2, F17).** `endTrial` (`natpf_phone_racket.js:1335-1361`) restituisce solo un riassunto
(`{ level, n, sign, ref, votes }`). Lo stato imparato è sparso, e si salva tutto:

| Dove | Che cosa | Oggi |
|---|---|---|
| Computer | il profilo imparato (`learned`, da cui si rifanno i semi di `aimModel`, `riseModel`, `faceModel`, `liftModel`, `headModel`, `shapeModel`: righe 1341-1348), la mano, `learner.sign` | solo in memoria; `freshForActivity` lo cancella a ogni attività |
| Computer | `madeBy` nuovo valore `'ricordato'`, che passa da `keepsGesture` | `gesti` · `salta` · `auto` · `prova` |
| Telefono | segno dell'accelerazione (`accSign`) | salvato solo per i telefoni dello stand (`racchetta.js:70`) |
| Telefono | profilo del rilevatore e soglie `pf` | profilo nel **sessionStorage** (`racchetta.js:33`, `:856`), perso alla chiusura della scheda; soglie applicate solo con un profilo semplice (`racchetta.js:491`) |

Regole: `endTrial` si divide in `_applyLearned(learned)` (usato anche da `restoreLearned`); il profilo si salva **solo se
`learned` non è nullo e la prova non è stata saltata** (E5); si rimette solo con voce `persona: 'ricorda'`, persona e
telefono noti; in fiera e all'evento mai. Il gioco continua a imparare dai colpi veri, come oggi.

### 3.3 Partita

**Un messaggio per colpo, uno per punto.** Si estende `natpf_shot_feedback.js`, che ha già la proiezione dalla scena e la
regola dei posti (`_place` 279, `_blocked` 334, `E._projectToScreen` e `_halfView` 341-361: «si tiene il primo posto che
non copre il campo, i giocatori, la palla»): **niente modulo nuovo per la posizione** (F12). Una funzione pura compone le
frasi (`fraseColpo`, `frasePunto`) dai fatti che il motore sa già: voto del colpo (`shotQuality`, righe 61-74, e
`timingWhy`), motivo del punto (`Out`, `Net`, `Nice Shot!`, `Ace!`, `Point`, `natpf_point_call.js:8`), lato della palla.

Le parole del colpo sono **quelle di oggi** (`natpf_shot_feedback.js:5`, `:61-74`): non se ne inventano (D18).

| Fatto (voto del motore) | Messaggio del colpo (0,9 s, con un segno) | Messaggio del punto (riga 1 · riga 2) |
|---|---|---|
| `PERFECT` o `POWER`, palla dentro | «Perfetto» | — |
| Super colpo | «Super!» (`:240-243`) | — |
| Colpo buono senza tempo da dire | «Buono» | — |
| `EARLY`, palla dentro | «Anticipo» | — |
| `LATE`, palla dentro | «Ritardo» | — |
| Palla corta troppo lunga | «Troppo lunga» | — |
| Tuo colpo, palla fuori, con il voto `EARLY` (si dice al rimbalzo, B37) | niente al colpo | «Punto dell'avversario» · «Fuori: hai colpito in anticipo» |
| Tuo colpo, palla in rete, con il voto `LATE` | niente al colpo | «Punto dell'avversario» · «In rete: hai colpito in ritardo» |
| Tuo colpo, palla fuori o in rete, **voto senza tempo** (per esempio «Perfetto» troppo forte) | niente al colpo | «Punto dell'avversario» · «Palla fuori» o «Palla in rete»: **solo il fatto**, nessuna causa inventata (E24) |
| Colpo a vuoto, `WHIFF` + `EARLY` | «Troppo presto» | «Punto dell'avversario» · «Colpo a vuoto: troppo presto» |
| Colpo a vuoto, `WHIFF` + `LATE` o `TOO LATE` | «Troppo tardi» | «Punto dell'avversario» · «Colpo a vuoto: troppo tardi» |
| Colpo a vuoto, `WHIFF` + `REACH` | «Troppo lontana» | «Punto dell'avversario» · «Palla troppo lontana: muoviti prima» |
| Colpo a vuoto senza altro | «Mancata» | «Punto dell'avversario» · «Colpo a vuoto» |
| Palla lontana, nessun colpo (`Point` dell'avversario) | — | «Punto dell'avversario» · «Vincente: non ci sei arrivato» |
| Tuo servizio in rete o fuori, poi doppio fallo | — | «Punto dell'avversario» · «Doppio fallo» (se il motore lo distingue: da verificare in `_awardPoint`; altrimenti «Servizio fuori» o «Servizio in rete») |
| Errore dell'avversario | — | «Punto tuo» · «L'avversario ha messo la palla fuori» (o «in rete») |
| Tuo vincente | — | «Punto tuo» · «Vincente!» |
| Tuo ace | — | «Punto tuo» · «Ace!» |
| Ace dell'avversario | — | «Punto dell'avversario» · «Ace dell'avversario» |

Tolta la riga «colpo dal lato sbagliato» della bozza: il motore oggi non dà un voto così nell'esito del colpo.

Regole:

- **Chi e perché, grandi uguali**: tutte e due le righe a **6 cqh** (si leggono a 2 m su un portatile da 15,6" e a 6,9 m
  su un televisore da 55"). Oggi 76 px contro 15 px (1,39 cqh). La lezione dice «sul portatile gioca a 1,5-2 m» (E9).
- **Dove** (domanda 7): in singolo, se sì, accanto al proprio personaggio, nel primo posto libero della regola di oggi più
  un posto nuovo «sopra il personaggio, nella propria metà»; mai sopra la palla, la rete, il tabellone o la metà
  dell'avversario. In 1ª persona (il personaggio non si vede) in basso al centro, sopra la racchetta. Nello stesso
  schermo e nel doppio **come oggi**, fuori dal campo (06/11).
- **Quanto dura**: fino al servizio dopo (oggi 1-2 s), uno alla volta: un punto toglie il messaggio del colpo.
- **Area del gioco**: le posizioni si calcolano nell'area del gioco (`viewport()`, `natpf_screen.js:144`), non nella
  finestra: il gioco può stare in un'area del ledwall.
- **Il telefono** riceve la stessa frase (`ev point txt`): stessa parola sui due schermi.
- **Lingua**: la frase nella lingua di chi gioca, scelta sul telefono (`natpf_lang.js`, B72); la voce resta inglese.
- **Non cambia**: voti, esiti, fisica, sorteggi. Il messaggio è solo disegno.

**Aiuto sul tempo.** Oggi l'anello è acceso di base solo con `bambini` ed `evento`, mai nello stesso schermo
(`natpf_timing_cue.js:68-73`); in fiera acceso al più in 17 partite su 325. Nuovo:

- si accende quando **2 degli ultimi 3 colpi** sono in anticipo o a vuoto per anticipo; resta acceso fino alla fine della
  partita;
- la prima volta una riga vicino al personaggio, 4,6 cqh, per 3 palle, con le parole di oggi: «Colpisci quando il cerchio
  diventa verde» (`CUE_HINT`, `natpf_timing_cue.js:45`) (F4);
- Impostazioni → Partita → «Aiuto sul tempo: Automatico · Sempre · Mai» (oggi `auto` · `on` · `off`, `writeCue`);
- non dipende dal livello; nello stesso schermo resta spento (12/11: nessun vantaggio);
- resta disegno: non cambia voto né esito.
- **Detto onestamente** (E25): con l'84-91 % di colpi in anticipo si accenderà per quasi tutti. Se una parte
  dell'anticipo è un ritardo del sistema (diagnosi: +120 ms), l'anello insegna a compensarlo. Per questo la correzione
  del tempo nel generico (oggi solo in fiera, `natpf_phone_racket.js:284-285`) aspetta una misura con un telefono vero
  (§5.1), e l'accensione si misura su persone vere appena c'è un registro.

**Consiglio di fine partita** (domanda 3): una frase in positivo dal consiglio già calcolato (`tipsOf`,
`natpf_match_stats.js:181`). Esempio: «La prossima: aspetta un attimo la palla, il verde arriva dopo». Mai numeri di
errori, mai «sbagliato». Solo a casa.

### 3.4 Pausa

Il telefono a casa non ha il velo, ma in partita il palmo tocca lo schermo (137 telefoni-partita su 437): **la pausa non
è mai un tocco semplice** (principio 5). Tre strade:

1. **Spegnere lo schermo** con il tasto di accensione: il gioco lo sa già (pagina nascosta, `natpf_phone_watch.js`). A
   casa diventa una pausa con una frase neutra (§3.7). È la strada che la lezione insegna (§1.3).
2. **Esc o il pulsante** sul computer, come oggi.
3. **Guardare il telefono** (voce `pausaGuardando`, **spenta** finché non ci sono registrazioni vere: F19). Quando si
   accende, il pulsante «Pausa» compare per 3 s solo se **tutte** queste condizioni valgono (E3):
   - il telefono è inclinato con lo schermo verso il viso (più di 35° dalla verticale della presa) e fermo per 0,6 s
     (postura letta dalla gravità, separata dal riconoscimento dei colpi);
   - la fase **non** è `serve` né `toss` per chi tiene il telefono (al servizio il tocco lancia la palla:
     `racchetta.js:1016` e `:937`);
   - sono passati almeno 1,5 s dall'ultimo colpo di chi tiene il telefono;
   - il tocco è **vero**: breve (su e giù entro 0,6 s), fermo (sotto 20 px), non nei primi 0,5 s del pulsante;
   - il gestore del pulsante ferma l'evento prima di `#stage` (`stopPropagation` su `pointerdown`), così non lancia la palla
     (F18).

**Una regola di ripresa per tutte le pause** (oggi due, D14): «Riprendi» (telefono, Invio, clic) → conto di **2,4 s** sui
due schermi (lo stesso `WATCH.countdownMs` di oggi, `natpf_phone_watch.js:16`: F3) → se la pausa era arrivata durante lo
scambio o il lancio, il punto si rigioca con lo stesso punteggio.

| | Computer | Telefono |
|---|---|---|
| In pausa | «Pausa» · perché · «Riprendi ›» · «Esci dalla partita» · musica, voce, visuale · «Impostazioni» · «Come si gioca» | «Pausa» · «Riprendi» grande · «Esci dalla partita» piccolo (due tocchi) |
| Ripresa | «Si riprende tra 3» | «Si riprende tra 3» e vibrazione a zero |

«Come si gioca» e «Impostazioni» aperti dalla pausa tornano alla pausa (oggi la guida fa ripartire la partita da sola).

**Sul telefono la pausa della partita è un messaggio nuovo, non `ph: 'pause'`** (F8). Oggi `ph: 'pause'` si manda solo
per la moviola (`natpf_phone_racket.js:404`, `:1447`) e cambia l'etichetta del velo da «Gioca!» a «In pausa»
(`racchetta.js:213`) e il contesto del rilevatore dei colpi (`det.setContext`, `racchetta.js:494`). Mandarlo anche per la
pausa della partita cambierebbe la fiera: si manda **solo** con la voce accesa e il telefono `ux 2`, oppure si usa il
messaggio nuovo `pz` (§4.4).

### 3.5 Fine partita

**Casa.**

```
┌────────────────────────────────────────────────────────────┐
│              Hai vinto 1-0                     (P0, 8 cqh) │
│      [ personaggio che esulta ]   [ rivale che applaude ]  │
│   «La prossima: aspetta un attimo la palla…»   (P1, 4,6)   │
│   ▢ ▢ ▢  fino a 3 cose belle                   (P2)        │
│   Gioca un altro · Cambia          [ Rivincita › ]  (P0)   │
│                        oppure «Rivincita» sul telefono     │
└────────────────────────────────────────────────────────────┘
```

- Il telefono vibra a lungo alla fine e mostra «Rivincita» grande, «Gioca un altro» e «Cambia» piccoli.
- «Rivincita» riparte con la stessa partita: niente scelta del livello, niente prova, un conto di 3 s. Si chiama
  «Rivincita» anche dopo una vittoria: è la parola dell'utente (25/11, «rivincita subito»).
- «Gioca un altro» apre «Chi gioca adesso?» (§1.14) sul telefono e sul computer.
- «Cambia» porta al campo base con tutto segnato.
- Fuoco su «Rivincita» all'apertura: Invio la fa partire (oggi il fuoco resta sul body, D13).
- Stato zero: §1.8.

**Evento.** La card di oggi (B40, B47, B65), con un solo pulsante pieno: «Prossimo giocatore ›»; «Rivincita» a contorno
apre la scelta del livello. Telefono come oggi (§1.9). In fiera identica a oggi.

### 3.6 Pagina del telefono in ogni momento

Regola: **una schermata per momento, un pulsante grande** (≥ 48 px di altezza, almeno un terzo della larghezza utile), la
riga di stato in alto, i comandi rari in «⋯ Telefono» in alto a destra, lontano dal pollice. Tutto il nuovo solo con
`ux 2` arrivato dal computer; **prima del `cfg`** la pagina decide con `?ed=generico` del QR
(`edizione-telefono.js:34-41`), mai con `ux` (F24).

| Momento | Il telefono mostra | Comanda | Vota il segno? (`tapVotesSign`) | Oggi |
|---|---|---|---|---|
| Pagina aperta senza QR e senza abbinamento | «Apri il gioco sul computer e inquadra il QR» | — | no | uguale |
| Pagina aperta con l'abbinamento di casa | «Mi ricollego…», poi lo stato | «Ricollega» dopo 10 s; «Usa un altro computer (QR)» | no | QR nuovo a ogni caricamento (`link.js:101`) |
| Campo base, prima volta | «Come ti chiami?» con Destra · Sinistra e «Salta»; poi «Sono pronto» | nome, mano, avvio (il tocco accende anche i sensori) | sì, come `enable` di oggi | «Attiva i sensori», poi nome, poi «Sono pronto» |
| Campo base, chi torna | «Ciao Ada» · «Sono pronto» · «Non sei Ada?» | avvio, cambio persona | sì, è la schermata `ready` al menu di oggi | — |
| Chi gioca adesso | elenco delle persone · «Nuova persona» | scelta | no | — |
| Campo base, in due | come sopra; dopo il tocco «Aspetto Marco» | avvio | come oggi | uguale (B41.6) |
| Lezione | titolo della scheda · ‹ › · «Tutto chiaro» | sfogliare, chiudere | sì (`tutorial`, come oggi) | uguale |
| Conto | «Prova tra 3» o «Si gioca tra 3» | — | no | «Allenamento tra 3» |
| Prova | «Prova · colpisci la palla» con i puntini · «Salta ›» | saltare (dopo 1 s) | no (prova) | uguale |
| Partita | schermo scuro, punteggio piccolo; nessun pulsante | i colpi; al servizio alzare il telefono o toccare (come oggi) | no | velo bloccato del B51 |
| Telefono guardato (solo con `pausaGuardando`) | «Pausa» grande per 3 s, con le condizioni del §3.4 | pausa | no | — |
| Pausa | «Pausa» · perché · «Riprendi» grande · «Esci dalla partita» (due tocchi) | riprendere, uscire | no | «Telefono 1 · Gioca!» (D4) |
| Ripresa | «Si riprende tra 3» | — | no | solo dopo la pausa del telefono |
| Fine partita, casa | «Hai vinto 1-0» · «Rivincita» grande · «Gioca un altro» · «Cambia» | rivincita, cambio persona, cambia | no (il telefono può essere ancora nella presa) | «Partita finita: guarda il computer» |
| Fine partita, evento | come oggi (§1.9) | — | come oggi | uguale |
| Allenamento | nome dell'esercizio · «Avanti ›»; alla fine «Gioca una partita» · «Campo base» | saltare, scegliere | no | «Guarda il computer per iniziare» |
| Risultato del minigioco | «180 punti» · «Riprova» · «Cambia» | riprovare, cambiare | no | «Guarda il computer per iniziare» |
| Problema | §3.7 | il rimedio | no | rimedi spesso sbagliati (D9) |
| Prova saltata | «La rifacciamo alla prossima partita» (1,5 s) | — | no | — |
| «⋯ Telefono» (mai in partita) | Ricollega · Rifai la prova · Rivedi la lezione · Lingua IT/EN · Scollega (chiede conferma) | — | no | 3 pulsanti 10 px sotto «Sono pronto»; lingua due volte |

Regola sul segno (F16): `tapVotesSign` (`phone-screen.js:237-242`) vota oggi solo su `enable`, `tutorial`, `cal` e
`ready` al menu, e mai in gioco o in prova. Le schermate nuove **non votano**, tranne le due che prendono il posto di
`enable` e `ready`. Se il segno cambia, oggi il profilo si cancella e la calibrazione riparte (`racchetta.js:1036-1046`):
dimenticarlo inverte dritto e rovescio (U23). Prova con `b46-lato-sicuro`.

**Tocchi veri e tocchi del palmo** (fine partita, «Rivincita», «Gioca un altro», «Riprova»): vale solo un tocco breve (su e
giù entro 0,6 s, spostamento sotto 20 px) e non nel primo secondo dell'offerta (`NEXT_TAP.graceMs: 1000`,
`natpf_phone_racket.js:57`: F5). Il palmo che resta appoggiato non vale.

**Blocco del telefono** (F20). Oggi il blocco (`touchLocked`) fa tre cose: il velo che mangia i tocchi; la protezione del
tasto «indietro» e della chiusura della pagina (`createTouchLockHistory(..., () => touchLocked)`, `racchetta.js:176`);
l'«in uso» detto all'app Android (`tellAppInUse`, `racchetta.js:1108-1115`, chiamato ogni 500 ms). A casa si toglie
**solo il velo**: la protezione della cronologia resta accesa in partita con un segno a parte, e l'«in uso» segue la
fase come oggi. Si fa nel blocco della pagina nuova (P5b), mai prima.

### 3.7 Telefono che cade

Un componente solo (`statoTelefono`, funzione pura), sempre nello stesso posto (centro-basso del campo, 4,6 cqh), con la
frase vera e il rimedio sul dispositivo che si ha in mano. Il rosso solo quando non succederà niente da solo. Lo schermo
spento si tratta **qui, una volta sola**, e la pausa del §3.4 lo riusa (F39).

| Causa | Come lo sa il gioco | Computer | Telefono | Rimedio | Partita |
|---|---|---|---|---|---|
| Schermo spento o altra app | il telefono dice «pagina nascosta» | «Pausa · lo schermo del telefono è spento» / «Riaccendilo: si riprende da questo punto» | al ritorno «Tocca per riprendere» (`VEIL_LEAD`) | riaccendere e toccare | ferma subito; conto 2,4 s; punto rigiocato |
| Sensori fermi | collegato, nessun dato da 0,4 s (`WATCH.sensorGapMs`) | «Pausa · il telefono non manda i movimenti» / «Sul telefono tocca «Riattiva»» | «Sensori fermi · Riattiva» (avviso di oggi) | toccare | come sopra |
| Rete lenta | buchi e ritardo alto, meno di 10 s | niente nei primi 2 s; poi «Pausa · il collegamento del telefono è lento» / «Riprende da solo quando torna». Dopo 3 pause in un minuto: «Il Wi-Fi è debole: avvicinati al router» e niente pause per buchi sotto 1 s (E34) | «Collegamento lento: avvicinati al Wi-Fi» | spostarsi, aspettare | come sopra |
| Collegamento perso, con l'abbinamento di casa | collegamento chiuso; il telefono riprova con la chiave | «Pausa · telefono scollegato» / «Si ricollega da solo: tieni aperta la pagina». Dopo 20 s: «Sul telefono tocca «Ricollega»; se la pagina è chiusa, inquadra questo QR» e il QR | «Connessione persa · Ricollega» (riprova davvero) | toccare «Ricollega», o inquadrare | come sopra |
| Collegamento perso, senza abbinamento | collegamento chiuso | «Pausa · telefono scollegato» / «Inquadra di nuovo il QR» e il QR subito | «Connessione persa · inquadra di nuovo il QR» | inquadrare | come sopra |
| «Scollega» toccato sul telefono (dopo la conferma) | parola di chiusura (`cl`) | «Telefono scollegato da te» / «Per ricollegarlo inquadra il QR» e il QR, tono neutro | «Scollegato. Per tornare, inquadra il QR» | inquadrare | pausa |
| Telefono dell'altro giocatore (in due) | come sopra, per il suo posto | la stessa frase con il nome: «Pausa · Marco: schermo spento» | sull'altro telefono «Pausa per il telefono di Marco» (di oggi, `pauseNote`, `phone-screen.js:138-140`) | — | come sopra |

Regole: mai «si ricollega da solo» se il telefono non riprova davvero (lo fa solo con la chiave di casa o dello stand);
il pannello a 5 tappe non si apre mai da solo (resta per «Calibra con i gesti»); «Telefono 1» solo in due; nessun
pulsante sul computer per un rimedio che si fa sul telefono. In fiera: secondo la domanda 8 (consigliata: le frasi vere
anche lì, con la prova a pixel aggiornata solo per quegli stati).

### 3.8 Livello per velocità

Il motore non cambia: cambiano le parole e il fatto che l'aiuto sul tempo non dipende più dal livello. Domanda 5.

| Tessera (casa) | Riga sotto | Livello del motore (invariato) | Oggi |
|---|---|---|---|
| Lenta | Palla più lenta, più tempo per colpire | `bambini` | «Bambino» |
| **Media** (di base alla prima partita) | Avversario tranquillo | `casual` | «Ragazzo» (spegneva l'anello) |
| Veloce | Avversario più rapido; nelle partite lunghe si adatta a te | `evento` | «Adulto» |
| Esperta, Leggenda (in «Livelli per esperti», «Altre scelte») | Il più forte | `pro`, `leggenda` | uguale (B64) |

Perché così (E10, E35, F37): la bozza aveva «Su misura · parte media e accelera se vinci» come base, ma `evento` è più
difficile di `casual` e in 1 game quasi non si regola (`diagnosi.md` §2, D7); un bambino alla prima partita avrebbe avuto il
livello più duro dei tre. «Veloce» = `pro` nella riga principale andava contro il B64. Lo stesso nome dappertutto:
campo base, card, consiglio, record. La velocità si ricorda con la persona. Nello stesso schermo l'aiuto di ciascuno si
chiama «Aiuto: Tanto · Un po' · Niente» (regole del B25 invariate). All'evento e in fiera restano Bambino · Ragazzo ·
Adulto (12/11).

### 3.9 Casa delle impostazioni

Con la risposta consigliata alla domanda 4 (B64: un fatto, un posto).

| Scheda | Righe (al massimo 6, niente scorrimento a 1024×600) | Dove si salva |
|---|---|---|
| Io | Nome · Lingua del telefono (IT · EN) · Movimento (Naturale · Corto, anche da seduti) · Rifai la prova alla prossima partita · Rivedi la lezione | con la persona, sul computer; lingua anche sul telefono |
| Partita | Aiuto sul tempo (Automatico · Sempre · Mai) · Rimbalzo realistico (spento, 24/11) | sul computer |
| Schermo e suono | Schermo intero all'avvio · Puntatore grande (televisore) · Musica · Voce · Effetti · Rivedi l'intro | sul computer |
| Per l'assistenza (chiusa, in fondo) | Diagnostica · Registra la sessione · Versione · Dimentica questo telefono · Dimentica le persone · «Per non rifare il QR, dai al computer un indirizzo fisso» (installer) | — |

La mano resta dove è oggi (riga del nome al computer, Opzioni, telefono: `index.html:211-215`, `:538-539`), per il no
del 17/11. Durata, singolo o doppio e visuale stanno nel campo base (la visuale anche in pausa). Musica e voce stanno qui
**e** in pausa: è la scelta del B64 («Audio e Voci restano in pausa»), non un doppione nuovo. Area, ledwall, «Calibra lo
schermo» e la nota `?area=` restano solo con lo stand acceso o con `?area=` nell'indirizzo.

### 3.10 Glossario unico dei due schermi

Regola: il computer scrive sempre la parola esatta del pulsante del telefono, e il telefono quella del computer. Il
**nucleo** del glossario (le parole dei messaggi in partita e del telefono) si fa insieme alla partita, nel P3a; il resto
nel P9 (F39).

| Cosa | Parola unica | Non più | Note |
|---|---|---|---|
| Il dispositivo in mano | telefono | smartphone, controller, SMARTPHONE | «racchetta» solo nel volto: «il telefono è la racchetta» |
| Avviare | «Sono pronto» (telefono) · «Gioca» (computer, **solo senza telefono** o all'evento per l'operatore) | «Pronto ✓» come pulsante, «In campo ›», «Alla partita ›», «Continua come …» | un solo avvio per racchetta (E4) |
| Scambi di prova | prova («Prova: il gioco impara il tuo colpo») · «Rifai la prova» | «Allenamento tra 3», «calibrazione», «Ricalibra», «Riscaldati prima» | «Allenamento» è solo la voce con gli esercizi |
| Tutorial corto | lezione | «Come si gioca» per il tutorial | «Come si gioca» resta solo la guida (D19) |
| Fermare | Pausa · Riprendi · Esci dalla partita | «Torna al menu», «Gioca!» in pausa | |
| Rigiocare | Rivincita (vinta o persa) | «Gioca ancora» | all'evento anche «Prossimo giocatore» |
| Cambiare persona | Gioca un altro · Cambia persona · Non sei Ada? | «Nuovo giocatore» (a casa) | |
| Tornare alle scelte | Cambia | «Menu», «Altre impostazioni» dalla fine partita | |
| Chi gioca contro | Avversario · Avversari · compagno | CPU | come B72 |
| Nome di riserva | «Tu» da soli; «Giocatore 1» e «Giocatore 2» in due, uguali sui due schermi | TU, Ospite, Player 1, Player 2, «Telefono 1» per la persona | «Visitatore N» solo all'evento; «Telefono 1/2» solo per i telefoni dello stand |
| Esito del colpo | Perfetto · Buono · Super! · Anticipo · Ritardo · Troppo presto · Troppo tardi · Troppo lontana · Mancata · Troppo lunga | «Presto», «Tardi» come parole nuove | le parole di oggi (§3.3) |
| Livello | Lenta · Media · Veloce · Esperta · Leggenda | Bambino, Ragazzo, Adulto (a casa), Evento, Facile | §3.8 |
| Aiuto in due | Aiuto: Tanto · Un po' · Niente | fascia per età (a casa) | regole del B25 |
| Minigiochi | Bersagli · Precisione · Combo; punti; nome | Target Rush, Precision, Combo Challenge, XP, nickname | testi in italiano |
| Durata | 1 game · Al meglio di 3 · Al meglio di 5 | «formato fiera» (a casa) | |
| Luogo | campo (Turchese, Erba, Terra rossa, Cemento) | arena (a casa) | |
| Risultati a casa | Record | classifica (a casa) | E30 |
| Solo all'evento | Prossimo giocatore, Visitatore N, classifica di oggi, MVP, ledwall, staff | — | mai nel modello «casa» |

### 3.11 Scala in cqh

Formula della diagnosi (§3.3): distanza massima = cqh × 0,33 m su un portatile da 15,6", × 1,15 m su un televisore da 55".
Calcolo, non prova con persone.

| Che cosa | Da dove | cqh | 1280×720 | 1920×1080 | 1024×600 | Portatile | TV 55" |
|---|---|---|---|---|---|---|---|
| Cifra del conto | campo | 32 (come oggi) | 230 px | 346 px | 192 px | 10,6 m | 36,8 m |
| Risultato di fine partita, titolo di pagina | entrambi | 8 | 58 | 86 | 48 | 2,6 m | 9,2 m |
| Messaggio del punto (chi **e** perché), «Pausa», titolo della scheda della lezione, ciò che il visitatore legge all'evento | campo | 6 | 43 | 65 | 36 | 2,0 m | 6,9 m |
| Messaggio del colpo, stato del telefono in campo, istruzione del momento, frase della lezione, cifre del tabellone, testo dei comandi da lontano | campo | 4,6 | 33 | 50 | 28 | 1,5 m | 5,3 m |
| Altezza dei comandi da lontano (Rivincita, Riprendi, Gioca) | campo | 8 | 58 | 86 | 48 | — | — |
| Altezza dei comandi da vicino | computer | 6 | 43 | 65 | 36 | — | — |
| Testo corrente da vicino (campo base, impostazioni, fogli) | computer | 3,4 | 24 | 37 | 20 | 1,1 m | 3,9 m |
| Minimo assoluto (note) | computer | 2,6 | 19 | 28 | 16 | 0,86 m | 3,0 m |
| Lato del QR, su bianco con margine di 4 moduli | computer, telefono a 30-60 cm | 34 | 245 | 367 | 204 | — | — |
| Larghezza dei fogli (pausa, impostazioni, guida) | computer | ≤ 90 cqw, altezza ≤ 86 cqh | — | — | — | — | — |

I fogli di oggi a 560 e 780 px fissi (D20) passano a questa misura (E33). Sul telefono restano i px: testo 16 px (minimo
13), azione principale 48 px, gli altri bersagli 44 px. Le misure sono gettoni (`--t-lontano: 4.6cqh` …) dentro
`@container natpf`, mai `vw/vh` né `@media`. Al massimo 6 taglie per schermata.

### 3.12 Catalogo dei componenti

| Componente | Varianti e stati | Regola |
|---|---|---|
| Pulsante | pieno (uno per vista) · contorno · testo; da vicino (6 cqh) e da lontano (8 cqh); riposo, fuoco, premuto, spento con il perché accanto | Mai due pieni nella stessa vista (`button-styles`) |
| Istruzione d'avvio | «Sul telefono: «Sono pronto»» nel posto dell'azione | Non è un pulsante: niente fuoco, niente clic |
| Riga di scelta | 2-5 valori, uno scelto | Frecce ← → per muoversi, Invio per scegliere |
| Tessera con descrizione | titolo + una riga | Stessa altezza nella riga |
| Blocco della racchetta | gli stati del §3.1 | Uno per pagina; in due, due posti |
| Scheda persona | nome, mano, ultima partita, stato del telefono | «Cambia persona» sempre accanto |
| Anteprima del campo · ritratto | scelto, fuoco; ‹ › sul ritratto | Il ritratto è il posto dei personaggi della direzione grafica |
| Messaggio di gioco | del colpo (parola e segno) · del punto (due righe, 6 cqh) | Posto dalla regola di `natpf_shot_feedback.js`; uno alla volta |
| Stato del telefono in campo | le cause del §3.7 | Uno solo, stesso posto |
| Foglio | pausa, impostazioni, guida, cambia persona | **Opaco ≥ 0,94, niente `backdrop-filter`**; un titolo; uscita in alto a sinistra, azione in basso a destra; fuoco intrappolato (`inert`, `aria-modal`) |
| Conto alla rovescia | prova, partita, ripresa | Uno per volta |
| Card di fine partita | casa, evento, stato zero | Un solo pieno |
| Riquadro del QR | valido, in rinnovo, scaduto | Fondo bianco e margine sempre; si rinnova da solo |
| Avviso breve | solo conferme | Mai per un errore che chiede un'azione |
| Pagina del telefono | stato, pulsante grande, «⋯» | Un pulsante grande per momento |

**Vetro sfocato di oggi** (F30): `natpf-ui.css` ha `backdrop-filter` in almeno dieci regole (righe 142, 170, 183, 259
`.natpf-rematch`, 329, 418, 559-560, 934 `.natpf-sheet-backdrop`, 1147). Ogni componente riusato sotto
`[data-ed-esperienza]` riceve un fondo opaco e `backdrop-filter: none`; una prova lo controlla (§6.0). Una sola serie di
icone a tratto (niente «❚❚» né emoji), al massimo 3 raggi di pannello.

### 3.13 Fuoco diverso da «scelto»

Oggi con le frecce il fuoco sparisce sul campo e sul personaggio già scelti: `.selected` viene dopo `:focus-visible` con
lo stesso peso (`natpf-ui.css:690-691`, `:2485-2486`, `:2525-2526`; D25).

- **Scelto**: fondo pieno o tinta, segno ✓, testo in grassetto; `aria-checked` o `aria-pressed`. Solo fondo, bordo e
  colore del testo.
- **Fuoco**: anello esterno (`outline`) di almeno 0,4 cqh, staccato, in un colore riservato al fuoco, contrasto ≥ 3:1 sul
  fondo e sul pulsante, senza dissolvenza. Nessuna regola di «scelto» tocca `outline`.
- **Frecce**: l'azione principale si raggiunge sempre; Invio attiva, Esc chiude o torna indietro; il fuoco resta dentro il
  foglio aperto.
- **Contrasto**: l'etichetta «Avversario» oggi a 1,6:1 entra per nome nel controllo `contrast` (E33).

---

## 4. Voci nuove del pacchetto dell'edizione

### 4.1 Forma

Un solo campo nuovo in ogni pacchetto, con un modello e, se serve, le voci da cambiare. Solo dati, come oggi.

```js
// edizioni/generico.js (in più). Con la domanda 1 a): 'oggi' fino al sì sul prototipo, poi 'casa'
esperienza: Object.freeze({ contesto: 'oggi' }),
// edizioni/torino-2026.js (in più)
esperienza: Object.freeze({ contesto: 'oggi' }),
// un pacchetto evento futuro (esempio): parte da «oggi» con voci accese una per una (§2.2)
esperienza: Object.freeze({ contesto: 'oggi', messaggi: 'frase', statoTelefono: 'uno' }),
```

In `natpf_edition.js`: `ESPERIENZE` (i tre modelli con tutte le voci), `esperienza(ed)`, `voce(k)`, l'attributo
`data-ed-esperienza` sulla radice, e `?esperienza=casa|evento|oggi` nell'indirizzo **solo per le prove e l'anteprima**
(mai salvato). Un pacchetto senza il campo vale «oggi».

**Attenzione** (F10): `applicaDocumento` esce subito se la pagina è già dell'edizione costruita
(`natpf_edition.js:111-113`): con il solo `?esperienza=casa` l'attributo non si scriverebbe e il CSS nuovo non si
accenderebbe. L'attributo `data-ed-esperienza` si scrive in un **ramo a parte**, prima di quell'uscita, con una prova.

### 4.2 Le voci

| Voce | oggi (`torino-2026`) | casa | evento (pacchetti futuri) | Chi la legge |
|---|---|---|---|---|
| `ingresso` | `'menu'` (con la modalità fiera la pagina della fiera) | `'campo-base'` | `'campo-base'` in versione operatore (con stand e modalità fiera: la pagina della fiera) | `natpf_lobby.js` (`initialStep` 131, `go` 631), nuovo `natpf_campo_base.js`, `natpf_remote_map.js`, `natpf_ready_go.js` (`readyGoIds` 40: oggi solo `step === 'match'`) |
| `intro` | `'sessione'` | `'prima-volta'` (e `intro.mp4` senza `preload="auto"`, `index.html:191`: E12) | `'sessione'` | `natpf_intro.js`, `index.html` |
| `conduce` | `'operatore'` | `'telefono'` | `'operatore'` | `natpf_ready_go.js` (`readyGoWhy` 47-55: offrire «Sono pronto» anche a sensori spenti con `ux 2`, F13), `natpf_ui._bindStart` |
| `persona` | `'nuova'` | `'ricorda'` | `'nuova'` | nuovo `natpf_persona.js`, `natpf_new_player.js`, eccezione in `freshForActivity` (§2.1) |
| `telefono` | `'sessione'` | `'ricorda'` (abbinamento di casa) | `'sessione'` (o i posti dello stand) | `link.js`, `racchetta.js`, nuovo `casa-pairing.js` |
| `lezione` | `'sessione'` | `'prima-volta'` (per persona; con la webcam secondo la domanda 6) | `'sessione'` | `natpf_lobby.js`, `natpf_training.js` |
| `prova` | `'ogni-partita'` | `'una-volta'` (per persona e telefono; saltata = da rifare) | `'ogni-partita'` | `natpf_trial.js` (`trialDue` 48), `_bindStart`; **solo** con `mode` `cpu` o `split` |
| `dopoProva` | `'pagina'` (B35) | `'partita'` | `'partita'` | `natpf_lobby._pageTrial` (990); **mai** con `mode === 'friend'` (F23) |
| `conti` | `'due'` | `'uno'` (domanda 7) | `'due'` | `natpf_prematch.js` |
| `rivincita` | `'scelta'` (B47) | `'subito'` | `'scelta'` | `natpf_rematch.js` |
| `battuta` | `'pannello'` | `'sorteggio-alternata'` (domanda 7) | `'pannello'` | `natpf_battuta.js` (`readServeRule` 30, `matchServe` 63), riga «Chi serve» (`natpf_lobby.js:464`) |
| `bloccoTelefono` | `true` (B51) | `'senza-velo'`: niente velo, cronologia protetta, «in uso» come oggi | `true` | `natpf_kiosk.js:106`, `racchetta.js:176`, `:1108-1115` |
| `comandiTelefono` | `false` | `true` | `false` | `natpf_phone_racket.js`, `phone-screen.js`, `racchetta.js` |
| `pausaGuardando` | `false` | `false` finché non ci sono registrazioni vere, poi `true` | `false` | nuovo `site/js/tennis/guarda-telefono.js` |
| `messaggi` | `'oggi'` | `'frase'` | `'frase'` | `natpf_shot_feedback.js`, `natpf_point_call.js`, `natpf_gesture_hud.js` |
| `postoMessaggio` | `'oggi'` | `'personaggio'` in singolo (domanda 7) | `'oggi'` | `natpf_shot_feedback._place` |
| `ripresa` | `'oggi'` | `'conto'` (una regola) | `'conto'` | `natpf_pause.js`, `natpf_phone_watch.js`, `natpf_ui._syncPause` |
| `statoTelefono` | `'oggi'` (o `'uno'` per le sole frasi, domanda 8) | `'uno'` | `'uno'` | `natpf_ui.js:694-1016`, nuovo `natpf_stato_telefono.js`, `link-life.js` |
| `aiutoTempo` | `'livello'` | `'chi-anticipa'` | `'chi-anticipa'` | `natpf_timing_cue.js` |
| `consiglio` | `false` | `true` (domanda 3) | `false` | `natpf_end_card.js`, `natpf_match_stats.js` |
| `livello` | `'eta'` | `'velocita'` (domanda 5) | `'eta'` | `natpf_who.js`, `natpf_lobby.js`, `natpf_rematch.js`, `natpf_duo_rules.js` |
| `fine` | `'stand'` | `'casa'` | `'evento'` | `natpf_end_card.js`, `natpf_ui._paintVictory` (387) |
| `parole` | `'oggi'` | `'casa'` | `'evento'` | nuovo `natpf_parole.js` |
| `impostazioni` | `'opzioni'` | `'casa'` | `'opzioni'` | `index.html`, `natpf_lobby._paintOptions`, nuovo `natpf_impostazioni.js` |
| `mouse` | `'nascosto'` | `'in-vista'` (domanda 2) | `'nascosto'` | `natpf_ui.js:528-537` |
| `guida` | `'oggi'` | `'generico'` (immagini senza marchi) | `'generico'` | `natpf_onboarding.js:62`, `natpf_tutorial_bg.js` |
| `registro` | `false` (lo stand ha il suo) | `false`; `'anonimo'` dopo il sì dell'utente | `false` | `natpf_registro.js` |

Nota: `stand` resta com'è. Le voci nuove non si accendono mai con `stand` vero e la modalità fiera accesa: lì conduce la
pagina della fiera.

### 4.3 Come la fiera resta identica

1. **Dati**: `torino-2026` ha `contesto: 'oggi'`; ogni lettore restituisce il ramo di oggi. Una prova di unità controlla
   che `esperienza()` della fiera sia uguale a `ESPERIENZE.oggi` e che ogni file della tabella §4.2 legga le voci solo con
   `voce()` (nessun `if (generico)` sparso).
2. **CSS**: le regole nuove stanno sotto `html[data-ed-esperienza="casa"]` o `="evento"`; sotto «oggi» niente di nuovo.
3. **Telefono**: la pagina mostra le cose nuove solo con `cfg ux 2` dal computer, e prima del `cfg` solo con
   `?ed=generico`. Il computer della fiera non manda `ux 2`: telefono e app Android dello stand restano come oggi.
4. **Prova a pixel** (`tools/e2e/natpf-fiera-identica.mjs`, nuova; F29): stati della fiera (pagina della fiera, menu con la
   modalità fiera spenta, Pronto, partita, pausa, fine partita, foglio dei telefoni, telefono) alle **7 misure** della
   diagnosi §5.2 (1280×720, 1024×600, 1920×1080, 2×2, 3×2, 1920×540, 720×720) e al telefono a 360 e 430 px, **prima e
   dopo** il `cfg`. La scena 3D trema (la parte B di `natpf-b81-campi.mjs` dipende già dal momento): si confronta lo
   strato dell'interfaccia con la tela nascosta, più la tela in uno stato fermo (`?intro=0`, dimostrazione ferma). Soglie:
   differenza media ≤ 0,5 su 255 e pixel con differenza > 32 ≤ 0,1 %. La base si fotografa da un worktree temporaneo del
   commit di partenza: niente immagini nel repository.
5. **Stessi messaggi** (`tools/test/protocollo-fiera.test.mjs`, nuova; F27): negli stessi stati, l'elenco dei messaggi che
   il computer della fiera manda al telefono (`link.send`) è identico a quello del commit di partenza.
6. **Registro** (F28): il registratore si aggancia ai metodi per nome (`registro_registratore.js:211`: se il metodo non
   c'è, `wrap` esce **senza errore**). Nomi congelati: `ui.trial.start`, `skip`, `_close`, `ui._holdAction`,
   `ui.training.stop`, `ui.events.finish`, `abort`, `ui.kiosk.reset`, `E._awardPoint`, `E._natpfRacketShot`,
   `E._executeServeHit`, `E._natpfEarlyWhiff`, `E._natpfWeakDropped`. Prova nuova `registro-agganci.test.mjs`: ogni nome
   trova una funzione.
7. **Prove di sempre**: le prove con Node girano già «in fiera» (`test/register.mjs`); le prove nel browser anche
   (`tools/e2e/th.mjs:9`). Devono restare verdi senza modifiche; le prove nuove del generico chiamano
   `impostaEdizione('generico')` o usano `?esperienza=casa`.
8. **Pacchetti**: zip Cloudflare e installer della fiera come oggi (`EDIZIONE_ATTESA = 'torino-2026'`,
   `pacchetto-cloudflare.mjs:117`). I file nuovi solo del generico (immagini della guida) si escludono dallo zip della
   fiera come oggi trailer e mascotte (`FIERA_ONLY`, `:67`).
9. **Quando l'utente sceglie la nuova grafica anche in fiera**: si cambia `contesto` o si accendono voci singole. È un
   cambio di dati, non di codice.

### 4.4 Protocollo del telefono: messaggi nuovi e compatibilità

| Messaggio | Verso | Nuovo o esistente | Pagina del telefono di prima | Computer di prima |
|---|---|---|---|---|
| `dev … ux: 2` | telefono → computer | campo nuovo nel messaggio `dev` | non lo manda: il computer non offre niente di nuovo | ignora il campo |
| `cfg … ux: 2` | computer → telefono | campo nuovo | lo ignora | — |
| `nx { rd: 1, se: 1 }` («Sono pronto» che accende i sensori) | computer → telefono | campo nuovo su un messaggio esistente. **Non `sa`**: è già un campo di `st` (telefono → computer, ms dall'ultimo campione, `racchetta.js:665`). Il nome definitivo si controlla con i messaggi di `link.js:357-401` (F25) | «Attiva i sensori», poi «Sono pronto»: 2 tocchi, come oggi | — |
| `pz { on, st }` offerta · `pz { y: 1 / 0 }` pausa e ripresa | nei due versi | nuovo | lo ignora: pausa e ripresa dal computer | lo ignora |
| `ph: 'pause'` per la pausa della partita | computer → telefono | valore esistente, oggi **solo per la moviola** | cambia etichetta del velo e contesto del rilevatore (`racchetta.js:213`, `:494`): **solo** con la voce accesa e `ux 2` (F8) | — |
| `rm { on, so: 1 }` rivincita contro l'avversario | computer → telefono | esistente (stesso schermo, B20) più `so` | mostra «Rivincita» con la frase dei due giocatori | — |
| `cb { on }` · `cb { y: 1 }` «Cambia»; `gu { on }` · `gu { y: 1, p }` «Gioca un altro» e persona scelta | nei due versi | nuovi | li ignora | li ignora |
| saluto con ruolo `casa` e prova della chiave | telefono → computer | nuovo ruolo, come `stand` (B41.2) | — | lo rifiuta: il telefono torna al QR |
| `ev point txt` | computer → telefono | esistente, con la frase del computer | uguale | — |

Il link vecchio (`#s=…&k=…`) resta valido sempre. I prefissi di casa (`racchetta-casa-`) sono diversi da quelli dello
stand (`racchetta-stand-`) e della racchetta normale (`racchetta-tel-`).

**Id fisso dell'abbinamento di casa** (F26): se l'id è occupato, il computer riprova finché il server non lo libera
(`ID_TAKEN`, `link.js:88`, `:194-198`). Con due schede aperte sullo stesso computer **vince la prima**; la seconda dice
«Il telefono è collegato a un'altra scheda». Il tempo in cui il server pubblico di PeerJS libera un id dopo una ricarica
non è noto: il criterio «senza QR entro 10 s» si misura con il server di prova locale; sul server pubblico resta «non
provato» finché non lo si prova (F41).

---

## 5. Che cosa resta fuori o dopo, e i rischi

### 5.1 Fuori o dopo

- **Grafica**: colori, caratteri, personaggi nuovi. Si scelgono a parte (passi 3-5 di `RIPRESA.md`).
- **Registro anonimo del generico** (D10, principio 12) e **misura del tempo con un telefono vero** (D2): domanda
  aperta, da fare con la scelta della direzione. Senza registro tutti i numeri del §2.4 restano misurati solo con il
  telefono simulato, e la correzione di 100 ms del tempo resta solo in fiera (`natpf_phone_racket.js:284-285`): spostarla
  senza misura rischia di spostare il «Perfetto» nel verso sbagliato (E10).
- **Aiuto sul tempo nello stesso schermo**: dopo, perché l'anello di uno si vedrebbe anche nella metà dell'altro (12/11).
- **Sfida in rete**: cambia solo l'ingresso dal campo base (04/11).
- **Zip web generico**: decisione dell'utente.
- **Cambiare campo e personaggio dal telefono**: dopo; oggi «Cambia» porta al campo base.
- **Icona della racchetta sulla schermata Home** (manifest della pagina del telefono): solo se le misure dicono che chi
  torna con la pagina chiusa è frequente (E38, F9).
- **Codice corto per collegare senza QR**, **pausa automatica con il telefono appoggiato**: idee, dopo.
- **Carte dei personaggi** (idea futura dell'utente): la persona ricordata è la base.
- Restano come sono: tastiera a schermo (D28), pannello dello stand (D29).

### 5.2 Rischi

| Rischio | Dove | Che cosa si fa |
|---|---|---|
| **Riconoscimento dei gesti** | Nessun blocco tocca `swing-detect.js`, `natpf_gestures.js`, `natpf_stroke_outcome.js`, soglie e voti. Vicini: profilo rimesso (P7b), segno votato dai tocchi (P5), postura (P6c), anello (P3b, solo disegno) | P7b da solo, con le prove dei gesti; `tapVotesSign` con prova (§3.6); postura dietro una voce spenta |
| **«Da capo a ogni attività»** | Ogni ingresso nuovo (§2.1) | Tabella del §2.1; prova che in fiera nessun profilo passa da un visitatore al successivo |
| **Protocollo** | Pagine vecchie, computer vecchi, app Android | Tutto il nuovo con `ux 2` dalle due parti; prima del `cfg` solo `ed=generico`; prova degli stessi messaggi in fiera (§4.3) |
| **Suono nel browser** | Un messaggio dal telefono non è un gesto sulla pagina. Nell'installer `autoplay-policy` è spento (`natpf-desktop/src/main.mjs:42`) | Nel browser la partita parte senza suono e una riga lo dice; un clic lo accende. Da provare |
| **iPhone** | Permesso dei sensori a ogni caricamento | Nello stesso gestore del tocco di «Sono pronto». Da provare su un iPhone vero |
| **Memoria persa** | Finestra privata, dati cancellati, accesso che lancia | Percorso della prima volta, mai un errore (ogni lettura in try/catch) |
| **Indirizzo del PC che cambia** (installer) | Il telefono apre `https://<indirizzo del PC>:8443` (`tools/lan/server.mjs:21`, `desktop-core.mjs:12`); la memoria è per indirizzo | QR una volta; suggerimento dell'indirizzo fisso in «Per l'assistenza»; criterio di chi torna scritto «con lo stesso indirizzo» |
| **Persona sbagliata** | A casa il telefono passa di mano | Il telefono propone la **sua** ultima persona; «Non sei Ada?» e «Gioca un altro»; profilo per persona **e** telefono |
| **Sicurezza dell'abbinamento di casa** | Telefono che si ricollega da solo | Schema dello stand: chiave mai nel QR dopo il primo abbinamento, prova HMAC, prefissi diversi; «Dimentica questo telefono» |
| **Spazio a 1024×600** | Campo base | Tetto di 12 comandi; zone fisse; campo in «Altre scelte» |
| **Prestazioni del campo base** | Scena viva dietro la pagina; vetro sfocato dei componenti di oggi; webcam accesa (budget 16 ms, `webcam_load.js:21`) | Niente `backdrop-filter` (prova); misura dei fotogrammi del campo base con e senza webcam |
| **Postura «guarda il telefono»** | Falsi positivi tra un punto e l'altro e al servizio; i dati registrati non bastano (`session-23-10.test.mjs` costruisce gesti sintetici, `session-28-10.data.mjs` ha solo finestre attorno ai gesti: F11) | Voce spenta finché non ci sono registrazioni con un telefono vero tra i punti, al servizio e con il palmo |
| **Peso dello zip** | Zip della fiera a 23,95 MB (`WORK_PROGRESS`), limite 25.000.000 B, avviso a 24.000.000 (`pacchetto-cloudflare.mjs:33-34`) | Le immagini nuove del generico escluse dallo zip della fiera; peso misurato a ogni blocco che aggiunge file |
| **Immagini della guida** | 5 strisce da 12 fotogrammi, circa 113 KB l'una (`public/guide/*.jpg`, `natpf_onboarding.js:14`, `:62`), fatte con `scripts/guide-clips.mjs`; sfondo del tutorial (`natpf_tutorial_bg.js`) | Strisce nuove dal gioco generico (campo turchese), per edizione: circa 565 KB più lo sfondo fermo ≤ 150 KB nel generico; 0 B in più nella fiera. Niente clip generate (28/10) |
| **Registro della fiera** | Metodi rinominati o spostati spengono una riga del registro senza errori | Nomi congelati e prova degli agganci (§4.3) |
| **Modello «evento» mai provato** | Messaggi, pausa, stato del telefono e fine partita nuovi davanti al pubblico | Il prossimo evento parte da «oggi» con voci accese una per una (§2.2) |
| **Decisioni da confermare** | §0.2 | Ognuna è una voce: si spegne senza toccare il resto |

---

## 6. Piano di implementazione

Undici blocchi, divisi dove la bozza ne aveva di troppo grandi (F39), nell'ordine delle priorità della diagnosi
(principio 1: la partita prima di tutto; D8 «in ogni caso» subito: E1). **Ogni blocco lascia il gioco giocabile** nelle due
edizioni. Un agente per blocco, revisore indipendente prima di unire, una sola istanza di browser alla volta.

| # | Blocco | Dipende da | Tocca i gesti? |
|---|---|---|---|
| P1 | Fondamenta: voci, fiera identica, cancello | — | no |
| P2 | Guida e tutorial senza marchi | P1 | no |
| P3a | Partita: messaggi del colpo e del punto, nucleo del glossario | P1 | no (solo disegno) |
| P3b | Partita: aiuto sul tempo e consiglio | P3a | no (solo disegno) |
| P4a | Campo base: pagina, un solo avvio, mouse, battuta | P1 | no |
| P4b | Campo base: in due, webcam, sfida | P4a | no |
| P5a | Pagina del telefono: «Sono pronto» che accende i sensori | P4a | sì (segno votato) |
| P5b | Pagina del telefono: un momento per schermata, senza velo | P5a | sì (segno votato) |
| P6a | Fine partita, rivincita, «Gioca un altro», Allenamento e minigioco | P5b | no |
| P6b | Pausa e ripresa con una regola | P5b | no |
| P6c | Postura «guarda il telefono» (voce spenta) | P6b | sì (sensori) |
| P7a | Memoria della persona, lezione e intro una volta | P4a | no |
| P7b | Profilo imparato ricordato, prova una volta | P7a, P5a | **sì** |
| P7c | Abbinamento di casa | P7b | no |
| P8 | Telefono che cade | P6b | no |
| P9 | Livello, impostazioni, resto del glossario | P4a | no |
| P10 | Gioco aperto sul telefono | P4a | no |
| P11 | Chiusura: critica TasteSkill e percorsi visti | tutti | no |

### 6.0 Cancello di ogni blocco (uguale per tutti)

Un blocco si unisce solo con tutto verde. Niente si salta perché «il blocco non lo tocca» (F40).

1. **Gioco e sito**: `npm test` in `natpf-tennis`; `node --test tools/test/*.test.mjs`; server LAN
   (`tools/lan`); programma Windows (`natpf-desktop`, `npm test`); `npm run build`.
2. **Prove nel browser in tutte e due le edizioni**: tutte le `tools/e2e/natpf-*.mjs` di oggi (88, di base in fiera,
   `th.mjs:9`); quelle del generico (`natpf-generico.mjs`, `natpf-b80-campo.mjs`, `natpf-b81-campi.mjs`,
   `natpf-b82-*.mjs`, `natpf-b83-personaggi.mjs`); le prove nuove del blocco **con `?esperienza=casa` e in fiera**.
3. **Fiera identica**: `natpf-fiera-identica.mjs` (7 misure, telefono prima e dopo il `cfg`) e
   `protocollo-fiera.test.mjs` (stessi messaggi).
4. **Sfida in rete**: `natpf-1v1-p2p.mjs`, `natpf-formato-fiera-p2p.mjs`.
5. **App Android**: `tools/e2e/natpf-app-android.mjs`; se il blocco tocca l'app, anche la costruzione e
   `controlla-classi.mjs` (CLAUDE.md).
6. **Registro**: `natpf-registro*.test.mjs`, `registro-agganci.test.mjs`, `tools/e2e/natpf-registro.mjs`.
7. **Telecomando**: `natpf-tennis/test/natpf-telecomando.test.mjs`, `tools/e2e/natpf-telecomando.mjs`.
8. **Gesti**, se il blocco tocca la pagina del telefono, il profilo o i sensori: `tools/test/b46-lato-sicuro`,
   `b71-gesti`, `b74-assi`, `gesture-*`, `calibration-*`, `session-*`, `phone-screen`, `phone-touch-lock`;
   `tools/e2e/natpf-scambi-di-prova.mjs`, `natpf-mano-sicura.mjs`.
9. **Peso**: zip della fiera costruito e sotto 25.000.000 B (sopra 24.000.000 si scrive perché); peso dell'installer
   generico annotato; nessun file nuovo del generico nello zip della fiera.
10. **TasteSkill**: `tools/ui-check` (dal P1) e `docs/b85/taste/controlla.mjs` sugli stati toccati, a 1280×720, 1024×600 e
    1920×1080 più il telefono a 390×844, nelle due edizioni; controlli di `taste/controlli.md` §4 senza FAIL (`contrast`,
    `focus-visible`, `focus-hidden`, `button-styles`, `cut-text`, `edge-text`, `tiny-text`, `glass`); deroghe scritte con il
    motivo. Più la prova nuova «niente `backdrop-filter` sotto `[data-ed-esperienza]`».
11. **Documenti e consegna**: Checkpoint e `WORK_PROGRESS`; push e pacchetti come da CLAUDE.md (con la domanda 1 a).
    Scritto sempre che cosa non è stato provato (telefono vero, iPhone, Windows, ledwall).

### P1 · Fondamenta: voci, fiera identica, cancello

- **Cosa**: `esperienza` nei due pacchetti (tutti e due `'oggi'` con la domanda 1 a); `ESPERIENZE`, `esperienza()`,
  `voce()`, `data-ed-esperienza` con il ramo a parte in `applicaDocumento` (§4.1), `?esperienza=`; attributo anche nel
  file costruito (`scripts/edizione-plugin.mjs`). Strumenti: `tools/ui-check/` (sonde e regole di TasteSkill 2.1.5,
  licenza MIT, circa 200 KB) con le regole nostre (niente sotto 2,6 cqh, un solo pieno, niente vetro);
  `natpf-fiera-identica.mjs`; `protocollo-fiera.test.mjs`; `registro-agganci.test.mjs`. **Nessun cambio di prodotto**:
  sblocco del telefono, battuta e mouse non stanno qui (F39).
- **Criteri**: con `torino-2026` `esperienza()` = `ESPERIENZE.oggi`; prove di sempre verdi senza modifiche; fiera
  identica a pixel e nei messaggi; ogni aggancio del registro trova il suo metodo; con `?esperienza=casa` l'attributo c'è
  anche nella pagina costruita.
- **Prove**: `natpf-tennis/test/natpf-esperienza.test.mjs` (modelli, voci cambiate, indirizzo, nome sconosciuto, fiera =
  oggi, pacchetto senza campo = oggi, ogni file della tabella usa `voce()`, ramo dell'attributo); aggiornare
  `natpf-edizione.test.mjs`.
- **Rischi**: la prova a pixel trema (strato dell'interfaccia e tela ferma); un lettore dimenticato (la prova che enumera
  le voci).

### P2 · Guida e tutorial senza marchi (D8)

- **Cosa**: strisce nuove della guida prese dal gioco generico con `scripts/guide-clips.mjs` (`public/guide/generico/`);
  sfondo del tutorial fermo dal gioco (`natpf_tutorial_bg.js`); `natpf_onboarding.js:62` sceglie per voce `guida`;
  esclusione dallo zip della fiera; la guida nomina prova ed Energia (E23) e usa «Scheda prima / Scheda dopo» (E31).
  In fiera: secondo la domanda 8 (consigliata: invariata).
- **Criteri**: il generico non chiede nessuna immagine della fiera (prova sulle richieste); immagini nuove senza loghi
  (guardate e scritte); peso in più ≤ 750 KB nel generico, **0 B nello zip della fiera**; zip < 25 MB.
- **Prove**: `natpf-tennis/test/natpf-guida-edizione.test.mjs`; nel browser la guida nelle due edizioni.
- **Rischi**: qualità delle strisce; il margine dello zip (circa 1 MB).

### P3a · Partita: messaggi del colpo e del punto, nucleo del glossario

- **Cosa**: `natpf_frase.js` (`fraseColpo`, `frasePunto`, pure, in italiano e inglese con `natpf_lang.js`) con la tabella
  del §3.3; nucleo di `natpf_parole.js` (parole del colpo, del punto e del telefono); in `natpf_shot_feedback.js`, con
  `messaggi: 'frase'`, la frase al posto della scritta d'angolo e il posto nuovo «sopra il personaggio» solo con
  `postoMessaggio: 'personaggio'` e solo in singolo; messaggio in 1ª persona in basso al centro; etichetta del gesto di
  `natpf_gesture_hud.js` spenta in partita; `natpf_point_call.js` usa la frase; tabellone a 4,6 cqh
  (`natpf_scoreboard.js`); `ev point txt` dalla stessa frase.
- **Criteri**: su 30 punti simulati **un solo messaggio** per volta; chi e perché **≥ 6 cqh** (oggi 1,39); in singolo con
  il posto nuovo distanza dal personaggio ≤ 15 cqh; **0 fotogrammi** con il messaggio sopra la palla nell'ultimo 0,5 s
  prima del colpo; nel doppio e nello stesso schermo **0** messaggi del colpo sopra il campo; il colpo a vuoto è nel
  perché anche contro l'avversario; nessuna causa senza un voto di tempo (E24); posizioni giuste anche in un'area del
  ledwall (1920×540, 3×2). Voti e risultati del banco dei colpi **identici**.
- **Prove**: `natpf-frase.test.mjs` (tutte le righe della tabella, due lingue); aggiornare `natpf-point-call.test.mjs`; il
  banco dei voti (`scripts/audit`, stesse impronte); nel browser `tools/e2e/natpf-partita-messaggi.mjs` (posto e taglia
  alle misure, singolo, doppio, stesso schermo, 1ª persona).
- **Rischi**: la palla in arrivo (criterio dei fotogrammi); lunghezza delle frasi inglesi nei posti fissi.

### P3b · Partita: aiuto sul tempo e consiglio

- **Cosa**: `natpf_timing_cue.js` con `aiutoTempo: 'chi-anticipa'` (2 degli ultimi 3 colpi); «Aiuto sul tempo:
  Automatico · Sempre · Mai» (stesso `writeCue`); consiglio positivo da `tipsOf` in `natpf_end_card.js` (se la domanda 3
  dice sì); segno grafico accanto ad «Anticipo» e «Ritardo» (E35).
- **Criteri**: con un giocatore simulato in anticipo di 120 ms l'anello si accende **entro il 3° colpo in 10 partite su
  10**; con uno puntuale resta spento in almeno 9 su 10; nello stesso schermo sempre spento; consiglio: una frase, nessuna
  cifra seguita da «errori», mai «sbagliato».
- **Prove**: `natpf-aiuto-tempo.test.mjs`, `natpf-consiglio.test.mjs`.
- **Rischi**: acceso per quasi tutti (detto nel §3.3; si misura con persone vere).

### P4a · Campo base: pagina, un solo avvio, mouse, battuta

- **Cosa**: `natpf_campo_base.js` (funzione pura `campoBaseView(stato)` → zone, stato del blocco, azione o istruzione e
  perché; più il controllore); pagina `data-page="base"` in `index.html`; CSS sotto `[data-ed-esperienza]` con gettoni,
  componenti e fuoco (§3.11-3.13), fogli opachi. `natpf_lobby.js`: `'base'` in `LOBBY_STEPS`, `initialStep()` per voce;
  `dopoProva: 'partita'` solo con `cpu` e `split`. Avvio: `readyGoIds` accetta `'base'`; il computer non avvia con il
  telefono collegato (istruzione al posto del pulsante); in campo la strada della pagina della fiera di oggi
  (`_bindStart`: prova → conto → partita) con `demoteStale`, `freshForActivity`, `activityStarted` (§2.1). Telecomando:
  pagina `base` in `natpf_remote_map.js`. «Mouse e tastiera» in vista (voce `mouse`). Battuta sorteggiata (voce
  `battuta`, riga «Chi serve»). Un conto solo (voce `conti`). Con la pagina del telefono di prima: «Attiva i sensori», poi
  «Sono pronto».
- **Criteri**: nel browser, generico (`?esperienza=casa`), telefono simulato con la pagina di oggi: prima volta **≤ 5
  azioni (0 sul computer)**, 0 pagine tra il QR e il campo, **≤ 9 s esclusi prova e lettura**, **0 ritorni al computer**;
  mouse 2 azioni. A 1280×720, 1024×600, 1920×1080: niente testo sotto 2,6 cqh, stato del telefono ≥ 4,6 cqh, comandi ≥ 6
  cqh, **≤ 12 comandi in vista**, niente scorrimento a 1024×600, QR ≥ 34 cqh su bianco. Nel generico su 40 partite da 1
  game l'avversario batte tra 12 e 28 volte (oggi 0). «Copri il marchio» fatta da un critico sulle schermate nel formato di
  `regole-gioco.md` §2 (coperto il marchio, si capisce che il telefono è la racchetta?) e telefono-racchetta disegnato
  visibile in P0 anche a telefono collegato (E7). Fotogrammi del campo base con la scena dietro non sotto quelli del menu
  di oggi.
- **Prove**: `natpf-campo-base.test.mjs` (stati del §3.1, azione o istruzione e perché, ordine dei passi in campo per casa
  ed evento); aggiornare `natpf-lobby.test.mjs`, `natpf-ready-go.test.mjs`, `natpf-b47-battuta.test.mjs`,
  `natpf-telecomando.test.mjs`; nel browser `tools/e2e/natpf-campo-base.mjs` e `natpf-flusso-tocchi.mjs` aggiornato.
- **Rischi**: regressioni di `autoAdvance` e `stepReady`; QR accanto ai personaggi che confonde; prestazioni con la scena.

### P4b · Campo base: in due, webcam, sfida

- **Cosa**: due telefoni nel blocco (`natpf_split_ui.js`, schede di `natpf_ready.js`) con «Aiuto: Tanto · Un po' ·
  Niente» per ciascuno; webcam nel blocco: «Ti vedo ✓» solo se il modello delle mani nel campo base sta nel budget,
  altrimenti il controllo si fa al clic su «Gioca» (F21); webcam senza lezione (domanda 6); «In due a distanza» apre
  l'invito di oggi.
- **Criteri**: stesso schermo prima volta ≤ 11 azioni, chi torna ≤ 3; webcam 3 azioni la prima volta; fotogrammi del
  campo base con la webcam accesa misurati e scritti; sfida verde (§6.0 punto 4) con la prova prima, come oggi.
- **Prove**: aggiornare le prove dello stesso schermo e della webcam; nel browser `natpf-campo-base-due.mjs`.
- **Rischi**: costo del modello delle mani con la scena viva.

### P5a · Pagina del telefono: «Sono pronto» che accende i sensori

- **Cosa**: `dev ux 2` e `cfg ux 2`; prima del `cfg` le schermate dietro `?ed=generico`; `nx { rd: 1, se: 1 }`;
  `phone-screen.js` (`phoneView` con `ux 2`), `racchetta.js` (permesso di iPhone dentro il gestore del tocco, sensori, poi
  `nx`); computer: `readyGoWhy` offre «Sono pronto» anche a sensori spenti con `ux 2` (F13); nome e mano nella stessa
  schermata; `tapVotesSign` con la tabella del §3.6. Ordine degli abbinamenti scritto (§2.3).
- **Criteri**: prima volta **4 azioni (0 · 4)**; con la pagina di prima come oggi; con `stand` come oggi; un tocco su
  «Sono pronto» vota il segno come oggi `enable`, nessun'altra schermata nuova vota.
- **Prove**: `tools/test/phone-screen.test.mjs` («Sono pronto» con e senza `ux 2`, con `stand`, prima del `cfg`),
  `tools/test/protocollo-compat.test.mjs`, prove dei gesti (§6.0 punto 8); app Android.
- **Rischi**: permesso di iPhone fuori dal gestore del tocco (si prova su un iPhone vero, scritto come non provato).

### P5b · Pagina del telefono: un momento per schermata, senza velo

- **Cosa**: le pagine del §3.6 (tranne pausa guardando); «⋯ Telefono»; tocco vero e grazia di 1 s; voce `bloccoTelefono:
  'senza-velo'` (velo spento, cronologia protetta con un segno a parte, «in uso» come oggi, F20).
- **Criteri**: con `ux 2` e `casa`, in partita `touchLockActive` è falso ma il tasto «indietro» non chiude la pagina; l'app
  riceve «in uso» nelle stesse fasi di oggi; il palmo appoggiato non attiva nessun pulsante; la lingua in **un** posto sul
  telefono; in fiera la pagina identica.
- **Prove**: `tools/test/phone-screen-comandi.test.mjs` (vista per momento, tocco vero contro palmo, grazia),
  `tools/test/phone-touch-lock.test.mjs` (senza velo con cronologia protetta), app Android, gesti.
- **Rischi**: palmo sui pulsanti di fine partita (tocco vero e grazia).

### P6a · Fine partita, rivincita, «Gioca un altro», Allenamento e minigioco

- **Cosa**: fine partita casa (`natpf_end_card.js` con `fine`, `_paintVictory`, stato zero); `natpf_rematch.js` con
  `rivincita: 'subito'`; offerte `rm` con `so`, `cb`, `gu`; «Chi gioca adesso?» sul telefono e sul computer (persone salvate
  in memoria del computer, per ora solo quelle della sessione finché non c'è P7a); fine partita evento con un solo pieno;
  Risultato del minigioco con «Riprova» dal telefono; fine Allenamento in campo con l'esito vero
  (`natpf_lobby.onTrainingEnd` 1031); falso «Telefono scollegato» del primo esercizio tolto (`natpf_training.js:684`,
  E11). Telecomando: fine partita casa.
- **Criteri**: rivincita dalla fine partita alla prima palla **1 tocco**, **0 clic**, **≤ 6 s**, 0 palle di prova; cambio
  a persona nota **3 tocchi, 0 spostamenti**; fine partita casa con 1 pieno e fuoco su «Rivincita»; nel generico 0
  occorrenze di «MVP», «classifica di oggi», «Nuovo giocatore», «Livello Evento»; stato zero senza «Bravo»; Allenamento
  con 9 esercizi saltati scrive «2 esercizi fatti su 11»; nessun «scollegato» con il telefono pronto.
- **Prove**: `natpf-fine-casa.test.mjs`, `natpf-comandi-telefono.test.mjs`; aggiornare `natpf-b47-rivincita.test.mjs`;
  nel browser `natpf-rivincita-telefono.mjs`, `natpf-gioca-un-altro.mjs`.
- **Rischi**: tabella degli ingressi del §2.1 (rivincita senza `freshForActivity`, «Gioca un altro» con).

### P6b · Pausa e ripresa con una regola

- **Cosa**: una regola di ripresa per Esc, telefono e schermo spento (`natpf_pause.js`, `natpf_phone_watch.js`,
  `_syncPause`), conto di 2,4 s e punto rigiocato; foglio della pausa con musica, voce e visuale (domanda 4); offerte `pz`;
  «Riprendi» dal telefono; la lezione insegna la pausa con lo schermo spento.
- **Criteri**: pausa dal telefono (schermo spento) ferma entro 300 ms; «Riprendi» → conto 2,4 s → punto rigiocato con lo
  stesso punteggio; Esc a scambio in corso: lo stesso; pagina senza `ux 2`: tutto con il mouse come oggi; in fiera
  identica.
- **Prove**: `natpf-pausa-ripresa.test.mjs`; aggiornare `natpf-pausa-disegno.test.mjs`, `natpf-phone-watch.test.mjs`; nel
  browser `natpf-pausa-telefono.mjs`; registro (`ui._holdAction` congelato).
- **Rischi**: la ripresa con il punto rigiocato dopo Esc cambia la sensazione (solo casa ed evento).

### P6c · Postura «guarda il telefono» (voce spenta)

- **Cosa**: `site/js/tennis/guarda-telefono.js` (postura dalla gravità), pulsante «Pausa» con le cinque condizioni del
  §3.4; voce `pausaGuardando: false` ovunque. **Prima**: registrazioni con un telefono vero tra i punti, al servizio e
  con il palmo (oggi non ci sono: F11).
- **Criteri** (sulle registrazioni nuove): accensioni per sbaglio ≤ 1 ogni 10 partite; **0** pause senza tocco vero;
  **0** lanci di palla dal pulsante; 0 accensioni al servizio e nei 1,5 s dopo un colpo. Solo dopo si propone all'utente
  di accendere la voce.
- **Prove**: `tools/test/guarda-telefono.test.mjs` (con le registrazioni nuove), prove dei gesti.
- **Rischi**: bambini che abbassano il telefono tra i punti (le condizioni e la misura).

### P7a · Memoria della persona, lezione e intro una volta

- **Cosa**: `natpf_persona.js` (persone salvate: nome, mano, lingua, velocità, campo, personaggio, ultima partita, lezione
  vista; «Cambia persona», «Dimentica»); scheda persona nel campo base; persona proposta dal telefono (§3.1); lezione per
  persona; intro solo la prima volta e `intro.mp4` senza `preload="auto"` (`index.html:191`, D27: E12).
- **Criteri**: «Cambia persona» → «Nuova persona»: lezione di nuovo; memoria che lancia: percorso della prima volta, 0
  errori in console; chi ha già visto l'intro non scarica `intro.mp4`.
- **Prove**: `natpf-persona.test.mjs` (salva, carica, cambia, dimentica, memoria rotta, persona proposta per telefono).
- **Rischi**: persone su un computer condiviso (solo nome e scelte, niente di personale).

### P7b · Profilo imparato ricordato, prova una volta

- **Cosa**: `_applyLearned` da `endTrial` e `restoreLearned` (§3.2, stato completo sui due lati); `madeBy: 'ricordato'`
  con `keepsGesture`; eccezione in `freshForActivity` solo con `persona: 'ricorda'`, persona e telefono noti; telefono:
  `accSign` e profilo del rilevatore salvati per la casa (non più solo sessionStorage); `trialDue` legge la voce `prova`;
  prova saltata o senza colpi utili = non salvata e riproposta una volta (E5).
- **Criteri**: profilo imparato → salvato → rimesso: **stesse letture** sul telefono simulato, anche con il segno invertito
  (iPhone); le soglie `pf` mandate al telefono uguali a prima della ricarica; prova saltata → `trialDue` vero la volta dopo,
  e falso la volta dopo ancora; in fiera nessun profilo passa da un visitatore al successivo.
- **Prove**: `natpf-profilo-ripristino.test.mjs` (con `phone-sim.mjs` e `trial-world.mjs`), `natpf-prova-una-volta.test.mjs`;
  tutte le prove dei gesti (§6.0 punto 8), `natpf-scambi-di-prova.mjs`, `natpf-mano-sicura.mjs`.
- **Rischi**: profilo di un'altra persona (persona per telefono, «Non sei Ada?»); il segno del telefono che cambia dopo
  la ricarica.

### P7c · Abbinamento di casa

- **Cosa**: `site/js/tennis/casa-pairing.js` sullo schema di `stand-pairing.js` (prefisso `racchetta-casa-`, conferma = il
  QR inquadrato, chiave salvata sui due lati, prova HMAC); `createPhoneLink({ casa })` in `link.js`; la pagina senza «#»
  usa l'abbinamento di casa nell'ordine del §2.3; due schede: vince la prima e l'altra lo dice.
- **Criteri**: con il server di prova locale, dopo una ricarica del computer con la pagina del telefono aperta, il telefono
  si ricollega **senza QR entro 10 s**; dal campo base alla prima palla **1 azione** e **≤ 7 s**; niente lezione né prova;
  sul server pubblico: «non provato» finché non lo si prova; con l'indirizzo del PC cambiato: QR una volta, nessun errore.
- **Prove**: `tools/test/casa-pairing.test.mjs` (QR una volta, chiave mai nel QR, prova, prefissi diversi, id occupato);
  `stand-pairing.test.mjs` e `phone-reconnect.test.mjs` verdi; app Android (ordine con il posto dello stand); nel browser
  `tools/e2e/natpf-chi-torna.mjs`.
- **Rischi**: sicurezza dell'abbinamento; tempo di liberazione dell'id sul server pubblico.

### P8 · Telefono che cade

- **Cosa**: `natpf_stato_telefono.js` (`statoTelefono`, la tabella del §3.7, con lo schermo spento come pausa una volta
  sola); un componente in campo al posto del riquadro e del pannello automatico (`natpf_ui.js:694-1016`:
  `_watchPhoneDrop`, `_paintHold`, `_paintHoldQr`, `paintPhone`); frasi del telefono (`link-life.js`, `lostText`);
  «Ricollega» che riprova con la chiave; «Scollega» in «⋯» con conferma; tetto delle pause per rete lenta. In fiera le sole
  frasi vere, se la domanda 8 dice sì (voce `statoTelefono` a parte).
- **Criteri**: 6 cause provate nel browser: per ogni causa **1 frase sul computer e 1 sul telefono**, uguali alla tabella;
  **0 frasi false**; **0 pannelli** aperti da soli; nessun pulsante sul computer per un rimedio del telefono; ripresa con
  conto e punto rigiocato; con la chiave di casa una caduta di 10 s si ricollega da sola; 3 pause per rete lenta in un
  minuto → una frase sola.
- **Prove**: `natpf-stato-telefono.test.mjs`; aggiornare `natpf-phone-watch.test.mjs`; `tools/test/b45-collegamento.test.mjs`,
  `phone-screen.test.mjs`; nel browser `natpf-telefono-cade.mjs`; registro (`_holdAction`).
- **Rischi**: tempi di grazia (le soglie di `WATCH` non cambiano); in due, il nome giusto.

### P9 · Livello, impostazioni, resto del glossario

- **Cosa**: tessere della velocità (§3.8, domanda 5: `natpf_who.js`, `natpf_lobby.js`, `natpf_rematch.js`, `BAND_LABEL` di
  `natpf_duo_rules.js`); lo stesso nome in card, consiglio e record; casa delle impostazioni (§3.9, domanda 4); resto del
  glossario (`natpf_parole.js`, nomi italiani dei minigiochi in `natpf_arcade.js`, un solo nome di riserva); durata nel
  campo base; Record al posto della classifica a casa.
- **Criteri**: nel generico **0 occorrenze** delle parole dell'evento e di quelle tolte (§3.10), cercate nelle schermate di
  tutti gli stati; Impostazioni a 1024×600 senza scorrimento; durata con **1 clic**; lo stesso nome di livello in **4**
  posti; livello di base «Media» per una persona nuova; nessun doppione tra campo base, pausa e Impostazioni oltre a quelli
  del B64.
- **Prove**: `natpf-parole.test.mjs`, `natpf-livello-velocita.test.mjs`, `natpf-impostazioni.test.mjs`; aggiornare
  `tools/test/b72-lingua.test.mjs`; nel browser `natpf-impostazioni.mjs`.
- **Rischi**: parole dell'evento sparse in molti file (la prova le cerca nelle schermate).

### P10 · Gioco aperto sul telefono

- **Cosa**: `natpf_telefono_primo.js` (riconoscere il gioco aperto sul telefono) e la pagina del §1.12; il tocco sull'intro
  che non attraversa più (`natpf_intro.js:128`).
- **Criteri**: link aperto sul telefono: **0 tocchi** per l'avviso, 0 schermate del menu; tablet e portatile a
  sfioramento: «Gioca qui lo stesso» sempre raggiungibile.
- **Prove**: `natpf-telefono-primo.test.mjs`; nel browser `natpf-link-sul-telefono.mjs`.
- **Rischi**: un tablet scambiato per un telefono.

### P11 · Chiusura: critica TasteSkill e percorsi visti

- **Cosa**: critica in al più 3 giri (formato di `regole-gioco.md` §2) su tutte le schermate nuove nelle due edizioni,
  con «copri il marchio» e «volto» fatte da un critico; tabella del §2.4 rifatta con i numeri **visti** (telefono
  simulato) e con le colonne installer, browser Android e browser iPhone; storyboard per l'utente.
- **Criteri**: cancello senza FAIL bloccanti a 3 misure × 2 edizioni più il telefono; chi torna (installer) e rivincita a 1
  tocco **visti**; ogni numero non visto scritto come stima.
- **Dopo il P11**: sì dell'utente sul prototipo; con la domanda 1 a) si cambia `contesto` del generico da `'oggi'` a
  `'casa'`, versione nuova e pacchetti (CLAUDE.md). **Non si prova senza un telefono vero**: QR da lontano, iPhone con il
  permesso, vibrazione, schermo che si spegne, postura «guarda il telefono», suono nel browser, Windows con indirizzo che
  cambia, ledwall.

---

## 7. Fonti

Documenti: `CLAUDE.md`, `docs/b85/RIPRESA.md`, `diagnosi.md` (§2, §3, §4, §5), `diagnosi-breve.md`,
`taste/regole-gioco.md`, `taste/controlli.md`, `aggiunte/inventario.md`, `aggiunte/percorsi/tabella-3.2.md`,
`docs/PRODOTTI_FIERA_E_ONLINE.md` §4.2, `docs/PROJECT_MEMORY.md` (righe 160-180, 1186-1190), `docs/b64/ridondanze.md`, la
bozza `progetto-bozza.md` e le due critiche (`docs/b85/critica/critica-esperienza.md`, `critica-fattibilita.md`).

Codice **controllato in questa revisione** (ramo `natpf-simulator` a `619826bb`; il codice è identico alla base della
bozza), solo lettura:

- `natpf-tennis/src/natpf/`: `natpf_phone_watch.js:16` (`WATCH`), `natpf_phone_racket.js` (`NEXT_TAP` 57, `phoneGamePhase`
  394-410, `endTrial` 1335-1361, `ph` 1447), `natpf_timing_cue.js` (`CUE_HINT` 45, `cueDefault` 68, `cueOn` 70),
  `natpf_shot_feedback.js` (testi 5, `shotQuality` 61-74, «Super!» 240-243, `_place` 279, `_blocked` 334, `_halfView`
  361), `natpf_point_call.js:8`, `:37-47`, `natpf_edition.js:111-113` (`applicaDocumento`), `natpf_ready_go.js:40-55`,
  `natpf_remote_map.js:130-145`, `natpf_lobby.js` (464, 990-1006), `natpf_ui.js` (563-587, 619, 919-933), `natpf_battuta.js`
  (1-30, 60-70), `natpf_kiosk.js:104-106`, `natpf_training.js:682-686`, `natpf_onboarding.js` (14, 62), `webcam_load.js:21`,
  `registro/registro_registratore.js` (211-276).
- `site/js/tennis/`: `racchetta.js` (33, 70, 176, 213, 341, 491, 494, 856, 937, 1016, 1036-1046, 1104-1115),
  `phone-screen.js` (136-140, 201-205, 235-242), `link.js` (85-89, 99-103, 194-198), `edizione-telefono.js:30-42`.
- `natpf-tennis/natpf-ui.css` (`backdrop-filter` 142, 170, 183, 259, 329, 418, 559-560, 934, 1147),
  `natpf-tennis/index.html` (191, 211-215, 538-539), `natpf-tennis/scripts/pacchetto-cloudflare.mjs` (33-34, 58-67, 117),
  `natpf-tennis/public/guide/` (5 file da circa 113 KB), `natpf-desktop/src/desktop-core.mjs:12`, `tools/lan/server.mjs:17-21`,
  `natpf-android/.../MainActivity.java:190-191`, `tools/test/session-*`, `tools/e2e/` (88 `natpf-*.mjs`, `th.mjs:9`).

Non controllati qui (presi dalla bozza o dalle critiche): `natpf-ui.css:690-691`, `:2485-2486`, `:2525-2526` (fuoco);
`grip-art.js:99` e `natpf_gesture_motion.js:65` (frase della presa); `racchetta.js:52-56` e `:665`; `link.js:212` e
`:357-401`; `natpf_screen.js:144`; il «doppio fallo» nel motore.

---

## 8. Rilievi della critica

**Esperienza e TasteSkill** (critica a): 41 rilievi. **Fattibilità e vincoli** (critica b): 41 rilievi. Prima di accogliere
un rilievo sul codice l'ho controllato sul file (§7).

### 8.1 Esperienza e TasteSkill

| Id | Rilievo in breve | Esito | Dove o perché no |
|---|---|---|---|
| E1 | Partita (P5) troppo tardi; marchi della guida (D8) all'ultimo blocco | accolto | §6: P2 guida, P3a-b partita subito dopo le fondamenta |
| E2 | Decisioni datate cambiate senza dirlo (B64 pausa e doppioni, mano, marchio e Q5, lobby, icona del servizio per la webcam, card) | accolto | §0.2 domande 2, 3, 4, 6 |
| E3 | Pausa «guardando il telefono» senza protezione dal palmo, contro il servizio, non insegnata | accolto | §3.4 (cinque condizioni, voce spenta), §1.3 (la lezione insegna lo schermo spento), P6c |
| E4 | Due avvii con il telefono collegato e i sensori spenti; tre parole per avviare | accolto | §3.1 tabella dell'azione principale, §3.10, §3.12 «Istruzione d'avvio» |
| E5 | Prova saltata che diventa «fatta per sempre» | accolto | §1.4, §3.2, P7b |
| E6 | Numeri ottimisti: prova 16-22 s, tempo escluso la prova, guadagno 6-10 s, colonne installer/browser, percorsi mancanti | accolto | §2.4 rifatta |
| E7 | Criteri del volto che non chiedono un cambiamento; giro 1 sulle schermate d1-d3 | accolto in parte | Criteri nuovi in P4a e P11. Il giro 1 sulle schermate delle direzioni si fa nella giuria del passo 3 (lente «uso»), non in questo passo di solo testo |
| E8 | Manca il percorso della famiglia che si passa un telefono | accolto | §1.8, §1.14, §2.1, §2.4 (c'')-(c'''), P6a |
| E9 | Tabella dei messaggi incompleta; posto in 1ª persona; palla coperta; portatile oltre 1,5 m | accolto | §3.3 (tabella con le parole di oggi, 6 cqh, 1ª persona, area del gioco), P3a criterio dei fotogrammi |
| E10 | Livello «Su misura» falso e base troppo dura; registro e misura dell'online come domanda | accolto in parte | Livello: §3.8, domanda 5. Registro: §5.1 come domanda aperta, non nel §0.2, perché non cambia una decisione passata |
| E11 | D22: falso «Telefono scollegato» nel primo esercizio dimenticato | accolto | §1.13, P6a (`natpf_training.js:684` controllato) |
| E12 | D27: `intro.mp4` con `preload="auto"` diventa spreco con l'intro una volta | accolto | §4.2 voce `intro`, P7a (`index.html:191` controllato) |
| E13 | Mancano ritrovato, volto, «subito dopo», stati in ogni schermata | accolto | §1 (righe nuove in ogni tabella) |
| E14 | Schermate mancanti: Cambia persona, guida, inizio Allenamento, classifica a casa, aiuto in due | accolto | §1.14, §1.15, §1.16 |
| E15 | Campo base con circa 30 comandi; campo P2 o in vista | accolto | §1.1 (conteggio e tetto di 12), §3.1 (campo in «Altre scelte») |
| E16 | Campo base: che cosa si legge da 1,5-3 m | accolto | §1.1 «Da dove» |
| E17 | Stati mancanti: nessuna persona salvata, QR scaduto dopo la sospensione | accolto | §1.1, §3.1 |
| E18 | Evento: grandezze per il visitatore a 2-4 m, chi vince tra i due avvii, stati dei telefoni dello stand | accolto | §1.2, §1.9, §3.1 |
| E19 | Incoerenze sull'evento: prova, lezione, conti, rivincita | accolto | §2.2 rifatto, §3.2 |
| E20 | Lezione: misura da 1-2 m e come si rivede dal telefono | accolto | §1.3, §3.6 «⋯ Telefono», §3.11 |
| E21 | Prova: domanda generica, durata incoerente | accolto | §1.4 |
| E22 | Partita con tre domande | accolto | §1.5 («Com'è andata?») |
| E23 | Energia e prova non spiegate | accolto | §1.15, P2 |
| E24 | Frasi causali che il motore non sa | accolto | §3.3: causa solo con un voto di tempo, come oggi `withWhy` (`natpf_shot_feedback.js:55`) |
| E25 | Aiuto acceso per quasi tutti; 100 ms; stesso schermo spento | accolto in parte | Detto nel §3.3 e misurato con persone; nello stesso schermo resta spento per la decisione del 12/11 |
| E26 | La pausa toglie musica, voce e visuale contro il B64 | accolto | §1.6, §3.4, domanda 4 |
| E27 | Doppioni tra campo base, Impostazioni e pausa | accolto | §3.9 |
| E28 | «Puntatore grande» parola della fiera; «Rimbalzo realistico (prova)» parola del cantiere | accolto in parte | «(prova)» tolto. «Puntatore grande» resta per il televisore (diagnosi lo difende), scritto come deroga: **non accolto** il toglierlo |
| E29 | Stato zero della fine partita; «Rivincita» strana dopo una vittoria | accolto in parte | Stato zero: §1.8, §1.13. «Rivincita» resta: **non accolto**, è la parola dell'utente (25/11) |
| E30 | Classifica a casa non definita | accolto | §1.16 «Record», §3.10 |
| E31 | «Indietro» della guida che vuol dire «scheda prima» (D24) | accolto | §1.15, P2 |
| E32 | La guida senza riga d'inventario | accolto | §1.15 |
| E33 | Fogli senza misura in cqh (D20); «Avversario» a 1,6:1 nel controllo `contrast` | accolto | §3.11, §3.13 |
| E34 | Rete lenta: pause ripetute a casa | accolto | §1.7, §3.7, P8 |
| E35 | Bambini: livello di base duro; chi non legge | accolto | §3.8 (base «Media»), §0.3 e P3b (segno grafico) |
| E36 | Il telefono che si collega propone l'ultima persona del computer, non la sua | accolto | §3.1, §2.3 |
| E37 | Il modello «evento» non è mai stato provato con il pubblico | accolto | §2.2, §4.1 (esempio), §5.2 |
| E38 | «Pagina chiusa, 2 azioni» conta un'icona che non esiste | accolto | §2.4 (3-4 azioni, 15-25 s, stima), §5.1 |
| E39 | In due: manca l'aiuto di ciascuno e i nomi | accolto | §1.16, §2.4 (d), P4b |
| E40 | «Cambia» porta a una pagina da vicino mentre si è in campo | accolto | §1.8 (scritto e accettato) |
| E41 | Bambini che non leggono: tutti gli aiuti sono scritte | accolto | come E35 (segno grafico accanto alla parola) |

### 8.2 Fattibilità e vincoli

| Id | Rilievo in breve | Esito | Dove o perché no |
|---|---|---|---|
| F1 | Ramo `b85-prototipo` e worktree inesistenti (R1) | accolto | Intestazione, domanda 1 (controllato: nessun ramo `b85-*`) |
| F2 | `endTrial` non dà tutto lo stato imparato (R2) | accolto | §3.2 tabella, P7b (`natpf_phone_racket.js:1335-1361` controllato) |
| F3 | `WATCH.countdownMs` è 2400 ms, non 3 s (R3) | accolto | §3.4, §3.7, §2.1 (`natpf_phone_watch.js:16`) |
| F4 | `CUE_HINT` dice «Colpisci quando il cerchio diventa verde», senza «Aspetta la palla» (R4) | accolto | §3.3 (`natpf_timing_cue.js:45`) |
| F5 | `NEXT_TAP.graceMs` è 1000 ms, non 1,5 s (R5) | accolto | §3.6 (`natpf_phone_racket.js:57`) |
| F6 | Telefono a fine partita all'evento: i testi veri sono altri (R6) | accolto | §1.9 (`phone-screen.js:203`, `racchetta.js:341`) |
| F7 | Il lancio della palla è `racchetta.js:1016` e `:937`, non 341 (R7) | accolto | §3.4 |
| F8 | `ph: 'pause'` oggi è solo della moviola e cambia la fiera (R8) | accolto | §3.4, §4.4 (`racchetta.js:213`, `:494`; `natpf_phone_racket.js:404`, `:1447`) |
| F9 | `racchetta.html` senza manifest né icona (R9) | accolto | §2.4, §5.1 |
| F10 | `applicaDocumento` esce se la pagina è già dell'edizione (R10) | accolto | §4.1, P1 (`natpf_edition.js:111-113`) |
| F11 | Le sessioni registrate non servono per la postura (R11) | accolto | §3.4, §5.2, P6c (file controllati) |
| F12 | `natpf_messaggio.js` duplica `_place` / `_blocked` (R12) | accolto | §3.3, P3a (`natpf_shot_feedback.js:272-361`) |
| F13 | «Sono pronto» a sensori spenti va cambiato anche in `readyGoWhy` (R13) | accolto | §4.2, P5a (`natpf_ready_go.js:47-55`) |
| F14 | `natpf_remote_map.js` non conosce la pagina `base` né la fine partita nuova (R14) | accolto | §3.1, P4a, P6a (`natpf_remote_map.js:130-145`) |
| F15 | `freshForActivity`, `demoteStale`, `activityStarted` mai nominati | accolto | §0.1, §2.1 tabella, P4a, P7b (`natpf_ui.js:580-619`, `:919-933`) |
| F16 | I tocchi votano il segno dei sensori (`tapVotesSign`) | accolto | §3.6 (colonna e regola), P5a (`phone-screen.js:237-242`, `racchetta.js:1036-1046`) |
| F17 | Segno e profilo del telefono salvati solo per lo stand o nella sessione | accolto | §3.2 (`racchetta.js:33`, `:70`, `:491`, `:856`) |
| F18 | Il pulsante «Pausa» al servizio lancerebbe la palla | accolto | §3.4 (fermare l'evento prima di `#stage`) |
| F19 | Postura: voce sua, spenta finché non ci sono dati | accolto | §0, §3.4, §4.2 `pausaGuardando`, P6c |
| F20 | Il blocco del telefono fa anche cronologia e «in uso» per l'app | accolto | §3.6, §4.2, P5b (`racchetta.js:176`, `:1108-1115`) |
| F21 | Webcam «Ti vedo» costa il modello delle mani nel campo base | accolto | §3.1, P4b (`webcam_load.js:21`) |
| F22 | Nell'installer la memoria del telefono dipende dall'indirizzo del PC | accolto | §2.4, §3.9, §5.2, P7c (`tools/lan/server.mjs:17-21`, `desktop-core.mjs:12`) |
| F23 | La sfida usa `_pageTrial` e fa la prova prima | accolto | §3.2, §4.2, P4b (`natpf_lobby.js:990-1006`) |
| F24 | App Android: schermate prima del `cfg` dietro `ed`, ordine degli abbinamenti | accolto | §1.10, §2.3, §3.6, P5a |
| F25 | `sa` ha già un significato in `st` | accolto | §4.4 (nome nuovo `se`, da controllare) |
| F26 | Con l'id fisso vince la prima scheda, non l'ultima | accolto | §4.4, P7c (`link.js:88`, `:194-198`) |
| F27 | Manca la prova «stessi messaggi in fiera» | accolto | §4.3 punto 5, §6.0 |
| F28 | Il registro si aggancia per nome e si spegne senza errori | accolto | §4.3 punto 6, §6.0 (`registro_registratore.js:211`) |
| F29 | Prova a pixel: scena che trema, 7 misure, telefono prima del `cfg` | accolto | §4.3 punto 4 |
| F30 | `backdrop-filter` nei componenti di oggi | accolto | §3.12, §6.0 (`natpf-ui.css`, dieci regole) |
| F31 | Peso dello zip e delle immagini della guida | accolto | §5.2, P2 (`pacchetto-cloudflare.mjs:33-34`, `:67`, `:117`; `public/guide/`) |
| F32 | Dieci decisioni cambiate senza dirlo | accolto | §0.2 (otto domande, raggruppate) |
| F33 | «Chi gioca» salvato è una decisione aperta | accolto | Domanda 5 a) |
| F34 | Battuta: alternanza dopo il sorteggio e riga «Chi serve» | accolto | Domanda 7, §3.1 (`natpf_lobby.js:464`, `natpf_battuta.js`) |
| F35 | In singolo il messaggio sopra il personaggio va contro la regola del codice (06/11) | accolto | Domanda 7, §3.3 |
| F36 | Webcam senza lezione (08/11) | accolto | Domanda 6; la risposta consigliata la tiene |
| F37 | Esperta e Leggenda in «Altre impostazioni» (B64) | accolto | §3.8 («Veloce» = `evento`, non `pro`) |
| F38 | Otto blocchi su un ramo mai spinto contro CLAUDE.md | accolto | Domanda 1 (consigliata: `natpf-simulator` con voci spente) |
| F39 | Blocchi troppo grandi, sovrapposti, nell'ordine sbagliato | accolto | §6 (P1 senza prodotto, P4a-b, P5a-b, P6a-c, P7a-c, P8 con lo schermo spento una volta, nucleo del glossario in P3a, guida in P2) |
| F40 | Prove mancanti nel cancello | accolto | §6.0 |
| F41 | Tempo di liberazione dell'id sul server pubblico non noto | accolto | §4.4, P7c («non provato») |

**Totale**: 82 rilievi. **Accolti per intero 77**; **accolti in parte 5** (E7, E10, E25, E28, E29 e, dentro questi, due parti
**non accolte**: togliere «Puntatore grande» ed evitare «Rivincita» dopo una vittoria). Nessun rilievo sul codice è stato
respinto: tutti quelli controllati sono risultati giusti; uno solo era impreciso nel dettaglio (F8: `pauseNote` serve anche
al testo della pausa per il telefono dell'altro giocatore, non solo alla moviola), senza cambiare la conclusione.
