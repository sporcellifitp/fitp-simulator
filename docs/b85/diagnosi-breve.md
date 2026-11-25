# Tennis Simulator · i 10 problemi più importanti

25/11/2026 · versione breve della diagnosi B85 (`diagnosi.md`: 29 problemi, tutte le prove, le tue decisioni con la data).
I percorsi delle prove sono relativi alla cartella `b85/`. Prima vengono i problemi di chi gioca, poi quelli del prodotto.

1. **Dopo un punto non si capisce perché.** Il gioco scrive in grande chi ha vinto il punto, che il tabellone dice già.
   Il motivo sta in una striscia piccola. L'esito del colpo compare in un angolo, lontano dalla palla.
   *Prova:* «PUNTO DELL'AVVERSARIO» a 76 px, il motivo a 15 px; l'esito a 380-780 px dalla palla
   (`verifica/riproduci-5/shots/d18b-punto-perso-1.jpg`). Nei tuoi collaudi 11 segnalazioni su 24 erano sulla partita.

2. **Si colpisce troppo presto, e il gioco quasi non aiuta.** È l'errore più frequente. Il cerchio che aiuta è spento
   in quasi tutte le partite, il consiglio di fine partita è calcolato ma nascosto, e online manca la correzione del
   tempo usata in fiera. *Prova:* a Torino l'84-91 % dei colpi era in anticipo; il 18-19/11 il cerchio era acceso al più
   in 17 partite su 325.

3. **La prova sta fuori dalla partita.** La prima volta si fanno tutorial e scambi di prova, poi si torna al menu per
   scegliere e si rientra in campo. A ogni partita gli scambi si rifanno. *Prova:* 33-40 s dal menu alla prima palla;
   «Gioca ancora» costa 24 s, di cui circa 18 di scambi già fatti un minuto prima. Il 12/11 avevi scritto «la farò una
   volta… poi parte il match vero».

4. **Dopo il campo serve il mouse.** Le pagine che arrivano mentre sei in campo (scelte, fine partita, risultato) hanno
   scritte piccole e pulsanti solo sul computer. *Prova:* «Scegli la partita e premi Gioca» si legge fino a 0,7 m su un
   portatile; rigiocare vuol dire 2 clic e 2 spostamenti tra campo e computer (`aggiunte/percorsi/foglio-rigioca.jpg`).

5. **L'edizione cambia il nome, non il gioco.** Il generico ha gli stessi menu e la stessa fine partita della fiera, con
   le regole dello stand. Se cambiamo il generico così com'è, cambia anche il prossimo evento. *Prova:* menu con le
   stesse 18 scritte, fine partita con le stesse 34; «Livello Evento» e «MVP della partita» anche giocando da soli
   (`analisi/img/extra-3/foglio-copri-marchio.jpg`).

6. **Chi torna rifà tutto.** Il gioco non ricorda né la persona né il telefono. *Prova:* dopo una ricarica servono 11
   azioni e 42 s dal menu, con QR nuovo, tutorial e scambi; il telefono rimasto aperto non si ricollega
   (`aggiunte/percorsi/tocchi-torna-ricarica.log`).

7. **Il livello si sceglie per età.** «Ragazzo» vuol dire avversario facile e spegne il cerchio senza dirlo; la fine
   partita parla di «Evento» e «Facile», nomi che le tessere non hanno. *Prova:* dopo una sconfitta da Adulto il gioco
   consiglia «prova il livello Facile», cioè la tessera «Ragazzo».

8. **La guida mostra i marchi di un altro torneo.** Le immagini della guida e lo sfondo del tutorial sono girati
   nell'arena di Torino, con i loghi di un circuito professionistico reale, anche nel generico. *Prova:*
   `verifica/riproduci-3/d10-clip-hit-zoom-loghi.jpg`, mentre il generico promette «nessun marchio di terzi».

9. **Quando il telefono cade, il computer dice cose false.** «Si ricollega da solo» quando non succede, «Riprova» che
   cerca una partita chiusa, tre rimedi diversi insieme, il pulsante sul computer lontano dalla mano. *Prova:* dopo 30 s
   il pannello a 5 tappe si apre sopra la partita (`verifica/riproduci-3/shots-b/d9-07-pc-pannello-dopo-caduta.jpg`); in
   fiera 53 schermi spenti per sbaglio impugnando il telefono, pause di 5-8 s.

10. **L'online non si misura e non è pubblicato.** Il registro è spento nel generico e lo zip web è quello della fiera.
    *Prova:* `natpf-tennis/src/natpf/edizioni/generico.js:27`; `docs/TRACCIA_PASSI.md:399-401` («niente zip web
    generico»). Senza dati ogni modifica si prova solo con un telefono simulato.

**Tolti dopo la verifica:** «menu vetrina», «Pronto a cinque domande», «nessun telaio», «telefono coperto in partita»,
«nessuna accessibilità». I fatti veri sono passati agli altri problemi.

**Prima di scegliere come rifarlo servono le tue risposte:** per chi è il generico (casa, eventi o tutti e due); se a
casa valgono le regole dello stand (prova a ogni partita, livello dopo la rivincita, battuta sempre a chi gioca); chi
comanda dal telefono e se in partita resta bloccato; che cosa resta il volto del gioco a ogni evento; scelte prima o
dopo il campo. Le domande, con le risposte consigliate, sono nel §5.4 della diagnosi.
