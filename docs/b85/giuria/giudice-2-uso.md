# B85 passo 3 · Giudice 2 · Uso e leggibilità

25/11/2026. Lente: struttura nuova (`progetto.md` §0 e §3, risposte dell'utente §0.2), metodo TasteSkill e lista di
controllo (`taste/regole-gioco.md`), lettura a 2-4 m, ledwall 1920×1080, 1024×600, telefono 390×844, contrasto sopra la
scena, pagina dell'operatore. Nome del gioco commerciale: mai scritto, «il gioco di riferimento».

## Come ho giudicato

- **Guardate** tutte le schermate (`d1/img/schermate-*`, `d2/img/schermate-png-*` e `tavole-*`, `d3/img/schermate-*`) e
  le tre tavole, tagliate a pezzi.
- **Prova dei 4 m:** ogni schermata ridotta a un quarto (320×180), messe in griglia e guardate
  (`scratchpad/b85p3/d1-quarto.png`, `d2-quarto.png`, `d3-quarto.png`).
- **Misure:** ho aperto le pagine HTML con Playwright alla loro misura (`scratchpad/b85p3/mis/misura.mjs`): taglia di ogni
  testo in cqh, numero di taglie, altezza dei comandi, contrasto testo/fondo dove il fondo è un pannello. d1 e d2 caricano
  senza i loro caratteri (puntano a `/tmp`), ma le taglie in cqh restano vere. Contrasto del tasto «Pronto» di d3 misurato
  sui pixel.
- Le foto di d1 e d2 sono ridotte a 1000 px di larghezza: le misure in px vengono dall'HTML, non dalle foto.
- **Non provato:** lettura dal vivo a 4 m, ledwall vero, telefono vero, frecce e fuoco con la tastiera (nessuna schermata
  mostra il fuoco su una tessera già scelta), movimento.

## Voti

| Direzione | Voto (uso e leggibilità) | In una riga |
|---|---|---|
| d3 Pittogrammi | **7** | La più leggibile da lontano: pochi blocchi opachi, numeri giganti, ledwall che dice al visitatore cosa fare. Ha però errori di parole, un tasto quasi illeggibile e un fuoco invisibile |
| d1 Figurine | **6,5** | La più vicina al progetto nei dettagli (tabellone, prova a tappe, segno «tu/giusto», pagina dell'operatore). Però il messaggio del punto sta sulla metà dell'avversario, «chi» è minuscolo e sul computer c'è un tasto «Sono pronto» |
| d2 In onda | **5** | Il ledwall da diretta TV è il migliore per il pubblico, e il primo campo base è chiaro. La partita però non dice chi ha fatto il punto, il replay copre il 40 % dello schermo per 2 s e le parole si allontanano dal glossario |

Difetti di tutte e tre (vanno corretti in ogni direzione, passo 4):

1. **Avvio di chi torna:** «Continua come Ada/Luca/Sofia» come tasto pieno sul computer. Il glossario rivisto (§3.10) lo
   toglie: con il telefono collegato, al posto dell'azione va l'istruzione «Sul telefono: «Sono pronto»» (non un tasto).
   «Gioca ›» si usa solo con webcam o mouse (E4, un solo avvio).
2. **Telefono in partita:** il §3.4 e il §3.6 chiedono uno schermo scuro, un punteggio piccolo e **nessun pulsante**. La
   pausa si fa con il tasto di accensione o con Esc. d1 e d2 hanno «Pausa» con un tocco semplice. d3 ha «Pausa (tieni
   premuto)», che è peggio: il palmo appoggiato (137 telefoni su 437) è proprio un tocco lungo.
3. **Fine partita a casa** (domanda 3 = a): servono «Rivincita» pieno, «Gioca un altro» come testo, «Cambia» e una
   frase di consiglio **in positivo, senza numeri di errori**. Nessuna ha «Gioca un altro». d1 e d2 mettono il numero
   degli errori nel consiglio («12 colpi sono partiti presto», «6 colpi su 31 erano in anticipo»). d3 non ha il consiglio.
   Nessuna mostra il rivale che applaude.
4. **Pagina dell'operatore:** all'evento il livello va per età (Bambino · Ragazzo · Adulto, domanda 5). d1 scrive
   Lenta/Media/Veloce, d2 e d3 scrivono Facile/Medio/Sfida (d3 aggiunge «Livello per velocità»).
5. **Campo base come scena** (§0.3, gancio 1): nessuna mette davvero «personaggio contro rivale» al centro. Il rivale è
   sempre piccolo o manca.

---

## d1 · Figurine · voto 6,5

| Schermata | Struttura | TasteSkill e lista | Prova dei 4 m |
|---|---|---|---|
| Campo base prima (1280) | QR, 3 passi, scelte già segnate, figurine. **Tasto pieno «Sono pronto» sul computer** («qui funziona anche con il mouse»): unisce l'istruzione del telefono e «Gioca», contro E4. Mancano durata e webcam. QR ≈ 25 cqh (il progetto chiede 34) | Domanda «Chi gioca?»: risponde in grande. Un tasto pieno. Fuoco «ritaglia qui» tratteggiato, diverso da «scelto» (tinta ciano con ✓): **l'unica che mostra il fuoco** | Si leggono «Chi gioca?» e il tasto rosa. La nota sotto il tasto si perde |
| Chi torna (1280 e 1024) | «Bentornata, Ada!», ultima partita, record, «Non sei Ada?» con le figurine: bene. «Continua come Ada» (vedi sopra) | **9 taglie** a 1024 (massimo 6). Nomi delle figurine a 2,2 cqh (sotto 2,6). «Cambia» 6,5 cqh | Restano titolo, 6-4, 92 km/h e il tasto |
| Prova (1280) | Tappe in alto «Impugna ✓ · Prova tre colpi · Partita»: è la migliore delle tre per sapere dove si è. Fumetto vicino al personaggio con le parole di oggi («cerchio verde») | Bene. «1 di 3» piccolo | Si legge il consiglio |
| Partita (1280 e 1024) | Tabellone con le facce, game, punti e chi serve: risponde a «Chi serve e come va?». **Il fumetto del punto copre la rete, la palla e la metà dell'avversario** (il §3.3 lo vieta). «Punto di Bruno» a 2,8 cqh, «PRESTO!» a 10 cqh: chi e perché **non** sono grandi uguali (6 + 6 cqh). «Presto» è una parola nuova, vietata dal glossario. La barra «tu / giusto» è un buon segno per chi non legge (E35) | Pannello opaco sopra la scena | **«Punto di Bruno» sparisce**: resta solo «PRESTO!», cioè il contrario della richiesta del 23/10 |
| Fine casa (1280) | «Rivincita» pieno, «Campo base» a contorno; manca «Gioca un altro»; consiglio con il numero degli errori; «Figurina nuova!» è un bel premio | 9 taglie. «VINCE ADA!» lime sopra il cielo: contrasto tenuto solo dal contorno scuro | Si leggono titolo, 6-4 e Rivincita |
| Operatore (1280) | La più completa: fila con ↑ ↓ ×, un tasto pieno «Chiama Sofia», anteprima del ledwall, telefono dello stand con la batteria, QR per ricollegarlo | Comandi 6,4 cqh. Livello per velocità (vedi sopra) | Va guardata da vicino: va bene |
| Ledwall (1920) | «MARTA entra in campo!», «Dopo tocca a», record del giorno | Buona. Non dice al visitatore quale telefono prendere | Ottima a un quarto |
| Telefono pronto e partita | «Sono pronto» grande e **nella zona del pollice**, figurina, «Non sei Ada?»: la migliore delle tre. In partita «Presto!» e un «Pausa» con un tocco solo: non si legge con la presa verso lo schermo, e il palmo mette in pausa | Testi da 14,7 px in su (≥ 13) | — |

**Forze**
1. Il tabellone e la prova a tappe rispondono subito alla domanda della schermata.
2. La barra del tempo «tu / giusto» accanto alla parola e il fuoco «ritaglia qui», diverso da «scelto».
3. La pagina dell'operatore (fila, anteprima del ledwall, batteria, QR di ricollegamento) e il telefono con il tasto in
   basso.

**Debolezze**
1. Il messaggio del punto sta sulla metà dell'avversario e «chi» è a 2,8 cqh: da 4 m resta solo «PRESTO!».
2. «Sono pronto» è un tasto pieno sul computer, e «Continua come Ada» fa un secondo avvio.
3. Troppe taglie (9 su chi torna e sulla fine partita), il QR piccolo, la nota sotto i tasti sotto 2,6 cqh.

**Correzioni per il passo 4**
- *Partita 1280 e 1024:* il fumetto va accanto ad Ada, nella sua metà (posto nuovo «sopra il personaggio»), con la punta
  verso di lei. Riga 1 «Punto di Bruno» e riga 2 «Fuori: hai colpito in anticipo», tutte e due a 6 cqh. La barra
  «tu / giusto» resta sotto, a 4,6 cqh.
- *Campo base prima:* al posto del tasto rosa, l'istruzione «Sul telefono: «Sono pronto»» (non cliccabile). Poi
  «Senza telefono ›» con Webcam e Mouse, e «Gioca ›» solo lì. QR a 34 cqh. Aggiungere la durata.
- *Chi torna:* togliere «Continua come Ada» e mettere l'istruzione d'avvio nel posto dell'azione. Al massimo 6 taglie;
  nomi delle figurine ≥ 2,6 cqh.
- *Fine casa:* «Gioca un altro» come testo e «Cambia» al posto di «Campo base». Un consiglio senza numeri («La prossima:
  aspetta un attimo la palla, il verde arriva dopo»). Bruno che applaude.
- *Telefono partita:* schermo scuro con il punteggio piccolo, senza «Pausa» e senza «Presto!».
- *Operatore:* livello Bambino · Ragazzo · Adulto.

---

## d2 · In onda, telecronaca a fumetti · voto 5

| Schermata | Struttura | TasteSkill e lista | Prova dei 4 m |
|---|---|---|---|
| Campo base primo (1280) | Il migliore dei tre primi: «Il tuo telefono è la racchetta», QR di ≈ 37 cqh con «Stessa rete Wi-Fi», 3 passi con la parola giusta «Sono pronto», marchio piccolo. Manca la webcam (solo «Gioca con il mouse», in alto a destra). Parole fuori dal glossario: «Ada · Facile», «3 GAME», «Giardino» | **8 taglie**. «le scelte si cambiano dal telefono» a 2,3 cqh, grigio. Etichette «Contro/Dove/Quanto» al limite | Si leggono titolo e QR; le tre tessere no |
| Chi torna (1280 e 1024) | «Bentornato, Luca!» e «ieri hai perso 4-6 contro Ada»: frase chiara. «Continua come Luca» pieno (vedi sopra). Il rivale c'è (ritratto nella tessera) | Fuoco a doppio contorno visibile sul tasto | Bene titolo e tasto |
| Prova (1280) | «RISCALDAMENTO»: il glossario dice «prova». **Tre riquadri da leggere** (alto a sinistra, basso a sinistra, vignetta del dritto a destra) proprio quando bisogna guardare la palla. «In tempo · 64 km/h» vicino al personaggio: bene | 4 taglie | La vignetta si legge, il resto no |
| Partita punto (1280) | **Non dice chi ha fatto il punto** (nessun «Punto di…»: solo il tabellone che cambia). «FUORI!» a 17 cqh sopra la metà dell'avversario. Il replay in tre vignette copre il 40 % in basso, personaggio compreso, con «Si riparte tra 2 secondi»: troppo da leggere in 2 s. «Lunga di 40 cm» è una misura che il progetto non prevede (E24: solo il fatto). Manca la partita a 1024 | **10 taglie** | Restano «FUORI!» e il titolo della didascalia; il perché no |
| Fine casa (1280) | «Rivincita» pieno, «Campo base», e «o dal telefono» che sembra un tasto ma non lo è. Consiglio con i numeri degli errori. Il punto del 5-4 in vignetta è bello | 8 taglie | «VINCE LUCA!» ottimo |
| Regia (1280) | Chiara: «In onda», «Chi gioca dopo», «Manda in campo Tommaso» unico pieno, batteria. Livello Facile/Medio/Sfida al posto dell'età. «Prova Sì/No»: all'evento la prova c'è sempre | Comandi 7,4 cqh | — |
| Ledwall (1920) | **Il migliore per chi guarda**: «IN CAMPO Nina · la prima partita», «A SEGUIRE» in basso, record del giorno. Però sono cinque riquadri negli angoli più «VINCENTE!» sopra il campo | 9 taglie | Si leggono tutti i blocchi grandi; età e orari no |
| Telefono pronto e partita | Il telefono comanda davvero (scelte modificabili, «Chi gioca adesso? Passa il telefono»): il più coerente con «a casa conduce il telefono». «Sono pronto» in alto, lontano dal pollice. In partita **un grande riquadro crema acceso** (batteria, luce verso lo schermo) e «Pausa» con un tocco | Testi ≥ 16 px | — |

**Forze**
1. Il primo campo base: QR grande, tre passi, parola esatta del telefono, marchio piccolo.
2. Il ledwall come diretta TV (in campo, a seguire, record): il pubblico capisce senza giocare.
3. Il telefono come telecomando di casa (scelte, cambio persona): segue meglio di tutte la risposta del 25/11.

**Debolezze**
1. La partita non dice chi ha fatto il punto, cioè la richiesta del 23/10.
2. Troppo da leggere nei momenti di gioco (replay di tre vignette in 2 s, prova con tre riquadri) e troppe taglie (8-10).
3. Parole fuori dal glossario (Riscaldamento, Facile/Sfida, 3 GAME / 1 SET, Giardino, «Lunga di 40 cm») e un telefono
   acceso in partita.

**Correzioni per il passo 4**
- *Partita punto:* aggiungere «Punto di Ada» a 6 cqh accanto al perché, sempre a 6 cqh, vicino a Leo nella sua metà.
  «FUORI!» resta come onomatopea ma più piccolo del messaggio, non sopra la metà dell'avversario. Il replay diventa
  **una** vignetta (la palla), si apre solo con il punto fermo (pausa) o a fine partita, non tra due punti. Togliere i
  «40 cm». Rifarla anche a 1024×600.
- *Prova:* «Prova · 1 di 3» al posto di «Riscaldamento». Un solo riquadro vicino al personaggio; la vignetta del dritto
  va nella lezione, non nella prova.
- *Campo base:* livello Lenta · Media · Veloce, durata «1 game · Al meglio di 3», campo con il nome del glossario
  (Turchese…). Aggiungere «Senza telefono ›» con la webcam. Al massimo 6 taglie; note ≥ 2,6 cqh e in inchiostro pieno.
- *Fine casa:* togliere il finto tasto «o dal telefono» (diventa una riga «oppure «Rivincita» sul telefono»), aggiungere
  «Gioca un altro» e un consiglio senza numeri.
- *Telefono partita:* schermo scuro, punteggio piccolo, niente «Pausa». *Telefono pronto:* «Sono pronto» in basso.
- *Ledwall:* al massimo tre blocchi (in campo, a seguire, punteggio). Record e lungolinea a turno, non tutti insieme.
- *Regia:* livello per età.

---

## d3 · Pittogrammi · voto 7

| Schermata | Struttura | TasteSkill e lista | Prova dei 4 m |
|---|---|---|---|
| Campo base prima (1280) | Due masse nette: pannello delle scelte a sinistra, personaggio grande a destra. QR, «Aspetto il telefono…» come stato neutro, Webcam e Mouse come alternative, «Chi sei in campo» con i segni. Nel posto dell'azione c'è un'istruzione, come vuole il progetto, **ma**: parola sbagliata («Premi «Pronto»», il telefono dice «SONO PRONTO»), e sembra un tasto spento: bianco su azzurro chiaro con opacità 0,55, **contrasto 2,7:1** (minimo 4,5). QR ≈ 25 cqh. Il rivale si vede appena | Testo minimo 19 px = 2,64 cqh: passa. 7 taglie. Buco vuoto tra le figurine e la barra (spazio avanzato) | Si legge solo il titolo. La barra d'avvio quasi sparisce |
| Chi torna (1280 e 1024) | «CIAO SOFIA», «Il tuo telefono è collegato», tre righe con icona (contro, durata e campo, «racchetta pronta: niente prova»): domanda e risposta chiare. «Continua come Sofia» pieno (vedi sopra). Grande vuoto sopra i tasti. «Oppure premi «Pronto»…» grigio, piccolo | Comandi 8-10 cqh: i migliori. Un pieno solo | Si leggono il tasto e «CIAO SOFIA» |
| Prova (1280) | «Prova 2/3» grande in alto a destra, «PROVA · 2 DI 3» sul muro, una scheda «DRITTO» in basso a sinistra. Pulita. La freccia blu sul campo non dice cosa vuole (direzione? dove colpire?). Parole nuove al posto del «cerchio verde» di oggi | 4 taglie | Si leggono «2/3» e «DRITTO» |
| Partita punto (1280 e 1024) | **Il messaggio sta vicino al proprio personaggio, nella sua metà**: l'unica che rispetta la domanda 7. «Punto a Leo» con il segno ●. Però «chi» è a 3,6 cqh e il titolo a 5,4 cqh: non sono grandi uguali (6 + 6). «LUNGA DI 40 CM» è una misura inventata. **Il mirino dove è caduta la palla è vicino alla riga di fondo di Sofia**: una palla lunga colpita da lei cade oltre la riga di Leo, quindi i conti non tornano. Il ✗ rosso è usato per un punto perso, che è un fatto normale. Il punteggio sul muro (40 15) è enorme, ma **manca chi serve e mancano i game** | 3 taglie, cartello opaco | Restano il punteggio e «LUNGA DI 40 CM»; «Punto a Leo» e il perché si perdono |
| Fine casa (1280) | «VINCE SOFIA» lime su nero (ottimo contrasto), 6 4, tre numeri positivi (112 km/h, 9 colpi in tempo, 14 scambi). «Rivincita» pieno. **«Dal telefono» sembra un tasto ma è solo un'indicazione.** Mancano «Gioca un altro» e il consiglio (domanda 3) | 7 taglie | La migliore a un quarto |
| Operatore (1280) | Pulito: in campo con l'anteprima, «Chi gioca dopo», «Manda in campo Tommaso» unico pieno, «2 telefoni pronti». «Livello per velocità» Facile/Medio/Sfida (all'evento va l'età). Non dice quale telefono va a chi, mentre il ledwall lo dice | Comandi 7-10 cqh. «Scelto» = bordo spesso con ✓ | — |
| Ledwall (1920) | **La migliore delle nove**: «TOCCA A TE · TOMMASO» e «PRENDI IL TELEFONO VERDE con il quadrato ■ sullo schermo». Collega il visitatore al telefono con segno e colore: è un'istruzione, non solo un annuncio. «DOPO» con i segni. Lo sfondo è un primo piano sgranato | 6 taglie, minimo 32 px (3 cqh) | Si legge tutto |
| Telefono pronto e partita | «CIAO SOFIA», «SONO PRONTO» grande, le scelte di ieri modificabili, «Chi gioca» e «Due giocatori». Ma il tasto principale sta a metà altezza e in basso, nella zona del pollice, ci sono i comandi secondari. In partita: il pittogramma del colpo (il volto del prodotto, ma non si vede con la presa) e «DRITTO · TOP SPIN», parola nuova. «Pausa (tieni premuto)»: vedi difetti comuni | Testi ≥ 15 px | — |

Fuoco: in `d3.css` il fuoco è un contorno giallo festa `#E3FF33`, ma i cartelli e le tessere sono crema `#F4F1EA`:
**contrasto circa 1:1, il fuoco non si vede** (serve 3:1). Nessuna schermata lo mostra.

**Forze**
1. La lettura da lontano: pochi blocchi opachi, numeri giganti, testi tutti sopra 2,6 cqh, al massimo 7 taglie. Supera la
   prova dei 4 m meglio delle altre.
2. Il ledwall «Tocca a te · Prendi il telefono verde»: segno e colore uniscono persona, telefono, tabellone e fila.
3. Il messaggio del punto nel posto giusto (vicino al proprio personaggio) e comandi alti 8-10 cqh.

**Debolezze**
1. L'avvio del campo base: parola sbagliata («Pronto») e contrasto 2,7:1, che lo fa sembrare un tasto spento.
2. La partita: «chi» più piccolo del perché, «40 cm» inventati, mirino dal lato sbagliato, tabellone senza game né chi
   serve.
3. Il fuoco giallo su crema non si vede. In più: il finto tasto «Dal telefono», la fine partita senza consiglio e
   «Gioca un altro», e i vuoti nel pannello del campo base.

**Correzioni per il passo 4**
- *Campo base prima:* «Sul telefono: «Sono pronto»» in inchiostro pieno, a 4,6 cqh, su un fondo con contrasto ≥ 4,5:1,
  con l'icona del telefono e senza l'aspetto di un tasto. QR a 34 cqh (riempie il vuoto). Rivale visibile nella scena
  (Sofia contro Leo).
- *Chi torna 1280 e 1024:* al posto di «Continua come Sofia», l'istruzione d'avvio. «Altra persona» → «Cambia persona»,
  «Cambia partita» → «Cambia». Chiudere il vuoto: tasti subito sotto le tre righe, oppure righe più grandi.
- *Partita punto 1280 e 1024:* «Punto a Leo ●» e «Fuori: hai colpito in anticipo» tutti e due a 6 cqh. Niente «40 cm».
  Mirino oltre la riga di fondo di Leo. Cartello neutro, segno di Leo al posto del ✗ rosso. Sul muro o in un angolo:
  game e un segno di chi serve.
- *Fine casa:* togliere «Dal telefono» come tasto (diventa una riga «oppure «Rivincita» sul telefono»), aggiungere «Gioca
  un altro» (testo) e la frase di consiglio.
- *Fuoco:* anello inchiostro `#14161B` staccato sui fondi chiari (giallo con bordo inchiostro solo sui fondi scuri).
  Fotografare una schermata con il fuoco su una tessera già scelta.
- *Telefono:* «SONO PRONTO» in basso; partita scura senza tasti; «Dritto» senza «top spin» (salvo che il motore lo
  riconosca e il glossario lo accolga).
- *Prova:* usare le parole di oggi («Colpisci quando il cerchio diventa verde») o spiegare la freccia; se la freccia non
  dice niente, toglierla.
- *Operatore:* livello per età; accanto a ogni persona in fila, il telefono (segno e colore) che prenderà.

---

## Per il passo 5 (confronto e scelta)

Sotto la mia lente la combinazione migliore è **lo scheletro di d3** (masse, cartelli opachi, numeri, ledwall con il
telefono del colore) **con tre pezzi di d1** (tabellone con facce, game e chi serve; prova a tappe; barra «tu / giusto»
accanto alla parola) **e il primo campo base di d2** (QR grande e tre passi con la parola esatta). Prima del confronto
servono, in tutte e tre, le correzioni comuni 1-4: senza, nessuna rispetta la struttura decisa il 25/11.
