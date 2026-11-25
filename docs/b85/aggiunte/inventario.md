# Inventario dei dati e dei compiti · passo 1 del metodo TasteSkill per le schermate d'uso

B85 · aggiunta · 25/11/2026 · sola lettura, niente browser.

Metodo: `taste/repo-215/skills/taste-skill/references/app-screens.md` §2.1 («Inventory the data and the jobs»), tradotto
in `taste/regole-gioco.md` §1 punto 1. Per ogni schermata, prima di disegnare: gli oggetti con i campi e le unità, i
valori veri (quanti, quanto, come cambiano), chi apre la schermata, quanto spesso, da dove e con che cosa in mano, che
cosa fa subito dopo, le cose che ha solo questo prodotto. Nessuna analisi del B85 l'aveva fatto: le analisi partono dalla
schermata così com'è; questo parte dai dati.

Prodotto: **ONLINE** (Tennis Simulator, edizione generica). Dove la fiera è diversa lo scrivo. I valori veri vengono dai
registri delle fiere (`b85/aggiunte/dati-veri.md`, sigle N1-N19): sono **FIERA**, i soli dati di persone vere che
esistono. Dove scrivo «dedotto» è un ragionamento mio. La domanda di ogni schermata è quella della diagnosi (§4 punto 1):
la ripeto solo per tenere insieme oggetti e compito.

I dati scritti come file, con i totali che tornano: `b85/aggiunte/dati-tipici.mjs` (§7).

---

## 1. Menu principale

Domanda: «Come comincio, o riprendo, a giocare?»

1. **Oggetti che mostra oggi**: il marchio «Tennis Simulator», 5 voci (Gioca, Allenamento, Minigiochi, Classifica,
   Opzioni), «Come si gioca», «Schermo intero», la scena 3D dietro (`analisi/contenuti.md` §2.1: 20 scritte, 7 controlli).
2. **Oggetti che esistono e non mostra**: il telefono (collegato o no: online una sessione nuova a ogni caricamento,
   `site/js/tennis/link.js:101`); la persona (nome; in fiera solo il 64 % lo scrive, N4); le ultime scelte, già ricordate
   (racchetta, mano, campo, personaggio, durata, visuale, volumi: `natpf_ui.js:118`); l'ultima partita (non ricordata);
   i record di oggi.
3. **Valori veri**: una partita dura 74 s (N2) e la preparazione simulata 28,8 s: una partita completa sta in meno di 2
   minuti. Delle 7 scelte ricordate i dati dicono qualcosa solo della durata: in fiera non cambia (99 % a un game, N2).
4. **Chi la apre**: online una persona a casa, davanti al portatile a 60 cm o al televisore a 2-3 m, con il mouse o la
   tastiera; il telefono è in tasca o in mano, non ancora collegato. In fiera il menu non si usa: c'è la pagina della
   fiera, con lo staff al mouse.
5. **Quanto spesso**: online all'apertura e ogni volta che dalla fine partita si sceglie «Menu»; chi rigioca dalla card
   non lo rivede (dedotto: nessun dato online).
6. **Compito più frequente**: avviare una partita come l'ultima volta (dedotto: è la stessa persona). Oggi «Gioca» porta
   a una scelta tra 3 modi e poi a 8 stati prima della prima palla (diagnosi D1).
7. **Secondo compito**: giocare in due. In fiera, quando costa poco, è il modo più giocato: 90 % il 18-19/11 (N1). Online
   non si sa.
8. **Compiti rari**: Opzioni, Classifica (online vuota: «Ancora nessuna partita oggi»), guida.
9. **Cose solo nostre**: il telefono che diventa racchetta (oggi solo nel sottotitolo), il campo turchese e altri 3
   campi, 20 personaggi con un rivale per ciascuno (`natpf_personaggi_generici.js:258-263`). Nessuno è nel menu.
10. **Stati**: telefono mai collegato (neutro), collegato e pronto, perso. Prima volta (nessuna partita) e chi torna.

## 2. Pronto per la partita

Domanda: «Posso partire? Che cosa manca?»

1. **Oggetti**: chi gioca (Bambino, Ragazzo, Adulto → livelli del motore `bambini`, `casual`, `evento`; Adulto di base,
   `index.html:804`); livelli per esperti (`index.html:857`); campo (4); personaggio (20) e rivale (non si sceglie);
   durata (1 game di base, `index.html:873`); formato, visuale, battuta (in «Altre impostazioni»); telefono (stato, nome
   chiesto sul telefono); «Riscaldati prima»; «Gioca».
2. **Valori veri** (FIERA, contro l'avversario, 33 partite): Adulto 16, Ragazzo 14, Leggenda 2, Bambino 1 (N5). I
   livelli per esperti servono 2 volte su 33. La durata in fiera è a un game nel 99 % (N2).
3. **Valori veri della mano**: 7,4 % dei colpi sono di mancini (N11): «destra» va bene per circa 12 colpi su 13.
4. **Valori veri del nome**: 64 % lo scrive (N4); online lo chiede il telefono prima di «Sono pronto» (B54).
5. **Chi la apre**: la stessa persona appena tornata dal campo (tutorial e scambi di prova), in piedi a 1,5-3 m, con il
   telefono già collegato in mano e il mouse lontano. Deve guardare il computer per scegliere e il telefono per il nome.
6. **Quanto spesso**: una volta per partita (dopo gli scambi di prova); dopo «Gioca ancora» torna una scelta simile
   («Chi gioca?» della rivincita). In fiera non c'è: la sostituisce la pagina della fiera.
7. **Compito più frequente**: partire senza cambiare niente (dedotto: le scelte sono ricordate e nei dati non cambiano).
8. **Compiti meno frequenti**: cambiare personaggio o campo (raro, ricordato); cambiare la durata (2 clic più lo
   scorrimento, diagnosi §3.2 riga h).
9. **Il fatto che decide**: il telefono è pronto o no. Oggi è un chip da 15 px (diagnosi D4).
10. **Cose solo nostre**: l'anteprima del campo, il proprio personaggio contro il rivale, «Colpo imparato ✓» (il gioco ha
    imparato il tuo gesto negli scambi), il telefono-racchetta.
11. **Conseguenza nascosta**: con «Ragazzo» il segnale del momento giusto è spento (`natpf_timing_cue.js:68-73`); in
    fiera 14 partite su 33 (N19). La scelta non lo dice.

## 3. Partita (durante lo scambio)

Domanda: «Tocca a me? Quando colpisco?»

1. **Oggetti**: tabellone (nomi, game, punti, «1 GAME», chi serve), energia, «Al servizio» e il riquadro a terra,
   segnale del momento giusto (anello bianco che diventa verde), esito del colpo (in basso a sinistra), etichetta del
   gesto (in basso al centro, per esempio «Rovescio · Tagliato · Troppo tardi»), ❚❚, «Scambio caldo · colpo N»
   (guardate: `analisi/img/contenuti/g18-partita-hud.jpg`, `analisi/img/partita/annotata-punto-perso.jpg`).
2. **Valori veri del ritmo**: 74 s per partita, circa 11 colpi di chi gioca (`misure-fiera-18-19.md:67`): un colpo
   ogni 6-7 s (calcolato). 17,3 colpi del telefono per partita, contando tutti e due i giocatori nello stesso schermo.
3. **Valori veri dei voti** (18-19/11, con la correzione della fiera): Perfetto 25,7 %, anticipo 29,8 %, molto in
   anticipo 20,5 %, ritardo 18,6 %, molto in ritardo 5,4 % (N7). Senza correzione (Torino) 84-91 % in anticipo (N6).
   Online la correzione non c'è (X2.2).
4. **Valori veri degli errori**: un colpo a vuoto ogni 5 colpi (N8); un colpo su tre giocato dal lato opposto alla
   palla (N12); servizio a 87 km/h di mediana, 9 su 10 sotto 107 (N18).
5. **Chi la guarda**: in piedi a 1,5-3 m (online, salotto o scrivania) o 2-4 m (fiera), il telefono in mano con lo
   schermo verso il televisore (presa a racchetta, decisione dell'utente del 09/11), nessun mouse. Guarda la palla e il
   proprio personaggio, non gli angoli.
6. **Quanto spesso**: per tutta la partita; ogni dato cambia a ogni colpo (esito, etichetta) o a ogni punto (tabellone).
7. **Compito**: colpire al momento giusto. L'errore più frequente è colpire troppo presto (N6, N7).
8. **Aiuto che esiste**: il segnale del momento giusto. In fiera acceso al più in 17 partite su 325 (N19).
9. **Stati**: telefono in pausa (schermo spento con il tasto, uno ogni 4-6 partite, 5-8 s, N14); sensori fermi;
   collegamento perso; pausa con Esc.
10. **Cose solo nostre**: il gesto vero letto dal telefono e ripetuto dal personaggio; l'anello che diventa verde; la
    direzione che segue il momento del colpo (prima = incrociato, dopo = lungolinea: il tempo decide il 72-78 %, N13).

## 4. Punto (subito dopo la fine di un punto)

Domanda: «Perché ho perso (o vinto) il punto?»

1. **Oggetti**: scritta grande di chi ha vinto («Punto tuo», «Punto dell'avversario», 76 px), fascia del perché
   («Vincente dell'avversario · 0-15», 15 px), etichetta del gesto con l'esito (13 px), anello a terra dove è caduta, voce
   («Out!»), tabellone aggiornato, telefono («Punto avversario · Fuori», sotto il velo) (guardata:
   `analisi/img/partita/annotata-punto-perso.jpg`).
2. **Valori veri**: una partita da un game ha 4-7 punti (dedotto dal formato); con 74 s di partita, un punto ogni
   10-15 s (calcolato). La scritta dura 1-2 s (diagnosi D18).
3. **Perché più frequenti** (dai voti, FIERA): colpo in anticipo (il doppio dei ritardi, N7), colpo a vuoto (uno ogni 5
   colpi, N8), palla fuori o in rete (4,1-4,7 % dei colpi, `misure-fiera-18-19.md:195`).
4. **Che cosa il gioco sa e non dice**: l'errore di tempo in millisecondi di ogni colpo (campo `ms` del registro,
   `registro-tempo.md:15`), se il colpo era dal lato giusto della palla (campo `pl`, `collaudo-17-11.md:64-65`).
5. **Chi la guarda**: come in partita, in piedi con il telefono in mano; ha 1-2 s prima di tornare in posizione.
6. **Quanto spesso**: 4-7 volte per partita.
7. **Compito successivo**: servire di nuovo (online serve sempre chi gioca, diagnosi D19) e correggere il colpo dopo.
8. **Richiesta dell'utente che la forma**: «chi ha sbagliato, chi vince» (23/10, U5 in `dati-veri.md` §2).
9. **Stato particolare**: punto rigiocato dopo una pausa del telefono (conto di 2,4 s, `natpf_phone_watch.js:16`).
10. **Cose solo nostre**: il proprio gesto confrontato con la palla (troppo presto di quanto, dal lato sbagliato), che
    nessun altro gioco di tennis senza sensori può dire.

## 5. Fine partita

Domanda: «Chi ha vinto, e adesso che cosa faccio?»

1. **Oggetti**: titolo («Vince Ada!» 100 px o «Bella sfida, Ada!»), pillola «1 game a 0», card (personaggio che esulta o
   applaude, cornice del livello, nastro «MVP della partita» o «Bella sfida», nome, livello, fino a 3 trofei, record di
   oggi, prossimo trofeo), fino a 3 riquadri delle cose migliori, pillola in basso (classifica o consiglio sul livello),
   3 pulsanti: Menu, Nuovo giocatore, Gioca ancora o Rivincita (guardata: `analisi/img/contenuti/g20-fine-vinta.jpg`).
2. **Oggetti calcolati e non mostrati**: il punteggio dei punti; il consiglio per migliorare (`tipsOf`,
   `natpf_match_stats.js:181-208`, nascosto per la decisione dell'utente del 13/11).
3. **Valori veri**: 1 game a 0 o 0 a 1 (99 % a un game, N2); con 11 colpi e il 25 % di Perfetto, 2-3 Perfetti
   (calcolato); trofei rari (Cecchino di bronzo 2-7 %, N18); servizio a 87 km/h contro i 140 del bronzo di Razzo.
4. **Valore vero che manca**: nella schermata guardata la colonna di destra ha un solo riquadro («+4 punti vinti»).
5. **Chi la guarda**: online la stessa persona, in piedi con il telefono in mano, mouse lontano; in fiera il visitatore
   che restituisce il telefono e lo staff al mouse.
6. **Quanto spesso**: una volta per partita; si arriva in fondo nel 94 % delle partite (N3). Ogni 75 s circa se si
   rigioca.
7. **Compito più frequente**: online rigiocare (dedotto: stessa persona, partite da 74 s); in fiera passare al prossimo
   visitatore. Oggi «Gioca ancora» chiede di nuovo il livello e rifà gli scambi (diagnosi D11).
8. **Compito secondo**: cambiare qualcosa (livello, campo, personaggio) e rigiocare.
9. **Consiglio che il gioco calcolerebbe** nella partita tipica: «Aspetta un attimo la palla: tanti colpi in anticipo»
   (`dati-tipici.mjs`, stessa regola di `tipsOf`).
10. **Cose solo nostre**: il proprio personaggio che esulta o applaude, la card da collezione, il consiglio sul tempo
    del proprio gesto.

## 6. Pagina del telefono

Domanda: «Il mio telefono è pronto? Che cosa faccio con lui adesso?»

1. **Oggetti**: anello con una parola di stato («Collegato», «Pronto», «Partita»), «Attiva i sensori», nome, «Sono
   pronto», mano, lingua IT/EN, Opzioni, «Ricalibra · Ricollega · Scollega», conti 3-2-1, velo «Telefono 1 · Gioca!» in
   partita. Sei schermate di base (`phone-screen.js:26-33`, `analisi/telefono.md` §2).
2. **Valori veri del dispositivo** (FIERA): Android 17 con Chrome 157 dentro l'app dello stand; batteria 4,5-5,4 punti
   percentuali all'ora (`registro-tempo.md:30`). Online: il telefono di casa in Chrome o Safari, niente app
   (`PRODOTTI_FIERA_E_ONLINE.md` §1).
3. **Valori veri della presa**: in partita il palmo tocca lo schermo (buchi dei sensori legati ai tocchi in 137
   telefoni-partita su 437, correlazione 0,87, N15); il tasto di accensione si preme impugnando (53 volte, pause di 5-8 s,
   N14).
4. **Chi la usa**: chi gioca, in piedi, una mano sola; nello stesso schermo due persone con due telefoni (90 % delle
   partite il 18-19/11, N1).
5. **Quando la guarda**: prima (collegamento, sensori, nome, «Sono pronto») e dopo; in partita mai, perché lo schermo
   guarda il televisore.
6. **Quanto spesso**: online a ogni caricamento si ricollega (QR nuovo, `link.js:101`); il velo sta su per tutta la
   partita, 74 s.
7. **Compito prima della partita**: collegarsi, attivare i sensori, scrivere il nome (o saltarlo: 36 %, N4), «Sono
   pronto».
8. **Compito durante**: nessuno sullo schermo; colpire. Quello che serve sapere arriva solo con la vibrazione (contatto,
   errore, conto: `racchetta.js:509-512`).
9. **Compito dopo**: guardare il computer; online rigiocare o mettere in pausa si fa solo dal computer (diagnosi D3).
10. **Stati**: senza QR, collegamento, partita non trovata, sensori negati (iPhone), schermo spento, pausa del
    telefono, collegamento perso, telefono dell'altro giocatore in pausa.
11. **Cose solo nostre**: la presa vera del telefono come racchetta, il gesto sentito in mano.

---

## 7. I dati, scritti una volta

`b85/aggiunte/dati-tipici.mjs` contiene i numeri delle fiere (solo aggregati) e una partita tipica costruita con quelle
quote, con 19 controlli che i totali tornino (modi = partite, livelli = partite contro l'avversario, voti = 1, colpi in
partita + di prova = colpi, voti della partita tipica = colpi). Uscita: «Tutti i controlli tornano». La partita tipica
(11 colpi: 3 Perfetti, 3 in anticipo, 2 molto in anticipo, 2 in ritardo, 1 molto in ritardo, 2 colpi a vuoto, 74 s,
servizio a 87 km/h; il punteggio 4-2 e lo scambio più lungo di 5 colpi sono ipotesi segnate) è il materiale per
disegnare fine partita e punto con valori credibili, invece dei 70 Perfetti e dei 67 colpi di scambio delle partite del
banco (`docs/b35/collaudo-13-11.md:153-157`).

**Fatti che compaiono in più posti e devono essere una variabile sola** (regola «A fact shown twice is one variable»):

| Fatto | Dove compare oggi | Prova |
|---|---|---|
| Esito del colpo | angolo in basso a sinistra, etichetta del gesto, telefono | `annotata-punto-perso.jpg`: «Vincente dell'avversario» contro «Troppo tardi» per lo stesso punto |
| Stato del telefono | chip, nota, riquadro in campo, pannello con il QR | diagnosi D9 |
| Nome di chi gioca | tabellone («TU»), card («Tu», «Visitatore 12»), telefono («Telefono 1»), «Player 1», «Ospite» | X2.7 |
| Livello | «Adulto», «Livello Evento», «Bambini ×1 · Facile ×1,1 · Evento ×1,4», «facile, esperto o Leggenda» | diagnosi D16 |
| Chi serve | casella «Al servizio», riquadro a terra, pallina del tabellone | `g18-partita-hud.jpg` |
| Numeri della partita | riquadri della card e card (ogni numero due volte) | diagnosi D11 |
