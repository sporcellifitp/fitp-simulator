# Game Brief: Super Shot · interfaccia nuova

<!-- Brief di una pagina secondo il metodo di Claude Code Game Studios (github.com/donchitos/claude-code-game-studios,
template .claude/docs/templates/game-brief.md). Titoli e segni restano in inglese come vuole il metodo. Segni:
*(guessed)* = deciso da Claude senza chiederlo · *(inferred (strong))* = ricavato con sicurezza dalle risposte ·
*(provisional)* = valore di base, da confermare. Senza segno = detto dall'utente.
Prodotto: ONLINE (Super Shot, edizione generica). La fiera (NATPF Simulator) resta identica. -->

## In your words

> Punta al fitp simulator dove l'altro agente sta mettendo mano.  Usa https://github.com/donchitos/claude-code-game-studios
> per ripensare completamente tutta l'interfaccia grafica di Super Shot che attualmente non mi piace. Non devi legarti al
> passaot ,voglio pensare a qualcosa di completamentte nuovo. Fammi domande pre deifnire meglio l'obiettivo

1. Sensazione: «Arena eSports o street, console cinematografica e giocattolo tattile. Queste tre alternative.»
2. Pubblico: «Dai piu piccoli (ragazzi 10+) fino a gen z»
3. Schermo: TV in salotto, a 2-3 m
4. Comandi nei menu: telefono come telecomando
5. Telecomando: puntatore (si punta il telefono verso la TV, un cursore segue il polso)
6. Come giudicare le direzioni: prototipi navigabili
7. Schermate: strada fino al campo, in partita, il resto del gioco, pagina del telefono
8. Dove lavorare: branch mio, poi integro

**Pitch:** Super Shot si comanda dal divano con il telefono puntato verso la TV, e lo stesso telefono diventa la racchetta:
un'interfaccia nuova, grande e fisica, in tre direzioni da provare.

**Genre:** gioco di tennis arcade per la TV con il telefono come controller (party game sportivo da salotto)

**Controls:** nei menu il telefono è un puntatore (si punta, si tocca lo schermo del telefono per confermare, tasto
Indietro sul telefono); in campo è la racchetta, come oggi. Mouse e tastiera restano come riserva *(inferred (strong))*.

**Question:** quale delle tre direzioni fa venire voglia di giocare dal divano, e il telefono come puntatore è comodo
abbastanza da fare a meno di mouse e tastiera?

**Hooks:** il primo tocco: il cursore sulla TV segue il polso, poi lo stesso telefono passa da telecomando a racchetta con
un gesto, senza schermate di mezzo *(inferred (strong))*.

**Intent:** needs 1-2 players (you said: «In due qui» e «Sfida un amico» esistono già)

## Look and references

Tre direzioni, ognuna con il suo art bible breve in `direzioni.md`. Tutte disegnate in codice, niente emoji né cerchi vuoti
al posto delle cose; i personaggi 3D restano protagonisti.
- **A · Street Arena**: il tennis come sport di strada di notte; asfalto scuro, insegne al neon (lime, magenta, ciano),
  pannelli tagliati in diagonale, personaggi enormi inquadrati dal basso. Dettaglio firma: la voce a fuoco si accende come
  un tubo al neon, il resto resta spento.
- **B · Regia**: la scena 3D è l'interfaccia; sera, stadio vuoto con luce calda, nessun pannello, parole enormi come titoli
  di un film, ogni cambio di schermata è un movimento di camera. Dettaglio firma: il puntatore è un punto di luce ambra che
  illumina ciò che tocca.
- **C · Giocattolo**: ogni cosa è un oggetto di plastica e feltro che si schiaccia, pesa e rimbalza; pochi oggetti grandi
  su fondo chiaro. Dettaglio firma: il puntatore è una pallina da tennis vera che si schiaccia quando tocchi.
- References: in `direzioni.md`, tre per direzione, con cosa prendere e cosa evitare *(guessed)*.
- View: 3D (campo e personaggi del gioco) con interfaccia 2D sopra · Camera: inquadrature fisse per schermata, movimenti
  di camera tra una schermata e l'altra (forti in B, leggeri in A e C) *(guessed)*.

## First minute

TV accesa sul sito: una scritta SUPER SHOT di 2 secondi (si salta), poi il campo con i due personaggi e un QR enorme con
una frase sola: «Inquadra con il telefono: è il tuo telecomando». Sul telefono un pulsante grande «Attiva» (permesso dei
sensori), poi «Punta la TV e tocca». Sulla TV compare il cursore dove si punta, con un anello «Eccoti!». Il menu ha un
GIOCA enorme e poche voci; il cursore viene attirato dalle voci vicine e il telefono vibra a ogni voce. Tocco su GIOCA,
scelta del personaggio girando il polso, tocco: la camera scende in campo e il telefono dice «Ora è la tua racchetta».
Primo servizio entro il minuto. *(inferred (strong): con il telefono come unico telecomando, il collegamento viene prima
del menu)*

## Challenge

Il punto difficile non è il tennis ma il puntatore: il giroscopio trema e col tempo deriva. Il cursore va filtrato, attirato
dai bersagli grandi e ricentrato in modo naturale (tocco lungo, oppure «punta il centro e tocca»). La prima volta è la
più dura: su iPhone serve un tocco per i sensori, e chi non ha mai usato un puntatore deve capirlo in 5 secondi. In due
sulla stessa TV ci sono due cursori da distinguere per forma, non solo per colore *(guessed)*.

## Core loop

- Telefono collegato → menu → modo e personaggio → partita → fine partita (risultato, progressi, classifica)
- → Rivincita o Menu, sempre con il telefono in mano, mai con la tastiera.

## Goal & fail state

- Riuscito: dal divano, con il solo telefono, un ragazzo di 10 anni arriva al primo punto in meno di 90 secondi, senza
  mouse né tastiera e senza leggere più di una frase per schermata; ogni testo si legge a 3 m *(guessed)*.
- Fallito: serve la tastiera, il cursore trema o si perde, oppure una scritta non si legge dal divano.

## Features

- [x] Guscio comune dei prototipi: schermate collegate, puntatore (col mouse e con un telefono simulato a lato), cambio
      di direzione A/B/C al volo
- [x] Primo avvio e collegamento del telefono (QR, Attiva, Punta e tocca)
- [x] Menu principale e scelta del modo (contro il computer, In due qui, Sfida un amico)
- [x] Scelta del personaggio e lobby «Pronti» (invito, stato del telefono, durata)
- [x] In partita: tabellone, chi serve, colpo speciale, pausa
- [x] Fine partita e rivincita
- [x] Pagina del telefono: telecomando e racchetta (simulata)

## Your systems

- Telefono come puntatore · in the slice
- Telefono come racchetta · thin stand-in
- Sfida un amico (invito) · thin stand-in
- In due qui (due cursori sulla stessa TV) · thin stand-in *(guessed)*
- Classifiche, Spogliatoio, Minigiochi, Allenamento, Opzioni · later

## Keep

- Gameplay, fisica, colpi e riconoscimento dei gesti, come oggi *(inferred (strong): regola del progetto in CLAUDE.md e
  decisione dell'utente del B96)*
- I personaggi 3D e il nome «Super Shot» *(guessed: non sono interfaccia)*

## Avoid

- L'interfaccia di oggi: menu Sticker pop, Minimal premium con vetro smerigliato, fondo #121212 e giallo #FFD23F («attualmente
  non mi piace»)
- «Troppe informazioni e colori, sembra un gioco da telefono» (giudizio dell'utente sul «Party game sportivo», 28/11)
- Schermate «piatte e statiche» (giudizio dell'utente sulle 5 impaginazioni pulite, 28/11)
- Qualunque somiglianza con il gioco commerciale di riferimento, che non si nomina (regola del progetto)
- Tennisti realistici «troppo seri», personaggi anziani (B85.4)
- La webcam per chi gioca a casa (B95.8); clip video generate per mostrare i gesti (28/10)

## Out of scope

- Gameplay, fisica, colpi, riconoscimento dei gesti: non si toccano
- NATPF Simulator per la fiera: resta identico
- Rete vera nei prototipi: telefono e amico simulati; il puntatore vero si prova a parte (passo 5)
- Logo definitivo: ogni direzione ha la sua scritta SUPER SHOT disegnata in codice; il marchio vero dopo la scelta
- Integrazione nel gioco: dopo la scelta, quando l'altro agente lascia libero il branch `natpf-simulator`

## Build order

1. Guscio comune, puntatore, primo avvio con collegamento e menu nelle tre direzioni (è la parte che decide)
2. Personaggio, lobby, in partita, fine partita e pagina del telefono nelle tre direzioni
3. Giudizio dell'utente: una direzione o un misto; Keep e Avoid aggiornati
4. Resto del gioco nella direzione scelta, con le specifiche UX per schermata (`ux-design`, `hud-design`) e la revisione
   (`ux-review`)
5. Prova vera del puntatore con un telefono (pagina di prova pubblicata in HTTPS)
6. Integrazione in Super Shot su `natpf-simulator`, dietro un interruttore, fiera identica

---
**Kill condition:** se dopo due giri di ritocchi sul telefono vero il cursore trema o si perde, si passa a touchpad e
frecce sul telefono senza rifare le schermate (bersagli grandi e fuoco evidente servono a tutti e due) *(guessed)*.

**Who it's for / what they feel:** ragazzi dai 10 anni alla Gen Z, sul divano davanti alla TV, da soli, in due o contro un
amico lontano; devono sentirsi dentro una partita vera dal primo tocco.

**Games you love / don't:** non indicati; i riferimenti per direzione sono in `direzioni.md` *(guessed)*.

**Accessibility tier:** Standard *(guessed)*: testo leggibile a 3 m, colore mai da solo, «riduci movimento», animazioni che
si saltano.
