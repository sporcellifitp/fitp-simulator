# Riferimenti e buone pratiche · Tennis Simulator (ONLINE) e NATPF Simulator (FIERA)

B85 · 25/11/2026 · lavoro di ricerca, sola lettura sul repository (ramo `natpf-simulator`). Nessun file del repository
è stato toccato e il gioco non è stato avviato.

Qui si guarda **fuori**: come risolvono gli stessi problemi i giochi e le app migliori, e che cosa dicono le linee guida
riconosciute. Poi si confronta con quello che fa oggi il nostro gioco. Le analisi sorelle di oggi guardano **dentro**:
`flussi.md` (F1-F25), `contenuti.md` (C1-C24), `gerarchia.md` (G1-G19), `telefono.md` (T1-T19); i colori sono nel B84
(`docs/b84/critica.md`). Quando un problema qui coincide con uno di loro lo cito con la sua sigla e aggiungo solo la
prova esterna.

## 0. Come è stato fatto

**Ricerca.** Ricerche sul web e lettura delle pagine il 25/11/2026. Nell'elenco delle fonti (§6) ogni voce dice se la
pagina è stata **letta** per intero o se il dato viene dal **riassunto della ricerca** (pagina non aperta). I numeri
riportati vengono dalle pagine lette, salvo dove scritto.

**Niente nomi di giochi commerciali.** Gli schemi sono descritti in modo generico («un gioco sportivo per console con
controller di movimento», «un'azienda di giochi di gruppo con il telefono»). Quattro fonti hanno il nome di un gioco
commerciale nell'indirizzo: qui le descrivo e basta; i loro indirizzi sono nella risposta di questo passo, non nel file.

**Confronto con oggi.** Ho guardato le schermate del B84 (`b84/oggi/foglio.jpg`, `partita.png`, `options.png`,
`telefono.png`), la schermata del salvaschermo (`docs/b62/salvaschermo-1280.webp`) e il codice dove serviva (file:riga).
I conteggi di passi vengono da `flussi.md` (prova `natpf-flusso-tocchi.mjs` nel gioco vivo). Le misure delle scritte
vengono dal B84.

**Visto, letto, calcolato.** Scrivo sempre da dove viene un fatto:

- **visto** = in una schermata;
- **codice** = letto in un file del repository;
- **calcolato** = conto mio da misure note (per esempio la grandezza apparente di una scritta a 2 m);
- **dedotto** = ragionamento sul codice, non provato nel gioco.

### 0.1 Come entra TasteSkill

TasteSkill (`b85/taste/regole-gioco.md`, con il dettaglio di `app-screens.md`) è usata in tre modi.

1. **Come griglia di lettura delle fonti.** Ogni schema trovato fuori è stato legato alla regola di TasteSkill che
   conferma o corregge. Per esempio la regola «il compito più frequente a un clic» (`regole-gioco.md` §1.4,
   `app-screens.md` §2.2) trova il suo corrispettivo nei giochi: «partire senza passare da più livelli di menu» delle
   linee guida di accessibilità. Ogni tema del §3 ha la riga **Lente TasteSkill**.
2. **Come taratura delle soglie.** TasteSkill è scritta per app viste da vicino: 11-13 px. Le nostre regole l'hanno già
   alzata a 2,6 cqh per gli schermi a 1-4 m. Qui controllo quella soglia con le linee guida delle piattaforme TV (§2).
   **Risultato**: 2,6 cqh è proprio il minimo di una piattaforma TV (19 px a 720p, 28 px a 1080p). Basta per un
   televisore a 3 m. **Non basta** per un portatile guardato da 1,5-2 m con il telefono in mano (R8).
3. **Come formato dei problemi**: per ognuno la domanda della schermata, il compito più frequente e i passi contati
   (`regole-gioco.md` §1.2-§1.4).

## 1. In breve

1. **Tempo al divertimento.** I migliori portano subito al gioco e rimandano le scelte. Le linee guida chiedono una
   partenza rapida senza più livelli di menu. Da noi, online, la prima palla arriva dopo 9 azioni e 9 stati, con due
   lezioni prima (R1). Chi torna rifà tutto (R2).
2. **Il telefono come controller** funziona quando il telefono fa **una cosa alla volta**. Deve anche **comandare tutto
   il giro** (menu → partita → fine → menu) e dire lo stato senza mandare a guardare l'altro schermo. Da noi il telefono
   in mano non avvia, non mette in pausa e non chiede la rivincita (R5). In partita non avvisa il turno (R6). Il
   collegamento ha solo il QR (R4).
3. **Interfaccia a 10 piedi.** Le piattaforme TV chiedono, a 1080p, scritte di almeno 26-30 px, comandi di almeno 64 px,
   un margine del 5 % per lato e un fuoco sempre visibile. Chiedono anche poche informazioni, «come su un telefono, non
   come su un desktop». Il nostro gioco si usa a 1,5-2 m anche sul portatile, ma il menu è dimensionato per 60 cm (R8,
   R9).
4. **HUD sportivo.** Punteggio e tempo sono «sacri» e si leggono in un colpo d'occhio. Il resto compare solo quando
   serve. Da noi il tabellone è piccolo e l'energia è sempre in vista (R10). La fine partita non offre «la stessa
   partita, un tocco» (R11).
5. **Eventi.** La pagina della fiera segue già lo schema del chiosco (1-2 clic dello staff e 2 tocchi per visitatore):
   è il modello che l'online non ha. Al salvaschermo manca la cosa unica del prodotto, il gesto con il telefono (R12).
   Il chiosco chiude senza preavviso (R13).
6. **Accessibilità.** Le linee guida di base chiedono:
   - la velocità del gioco regolabile senza etichette d'età (R14);
   - un'alternativa semplice al gesto (R15);
   - le impostazioni d'accessibilità dentro il gioco (R16).

## 2. Le soglie: piattaforme TV, linee guida e TasteSkill

`cqh` = centesimi dell'altezza dell'area di gioco. Un px a 1080p vale 1/10,8 cqh; a 720p 1/7,2 cqh.

| Che cosa | Fonte (letta) | Valore della fonte | In cqh | Regola TasteSkill (`regole-gioco.md` §4) | Oggi da noi |
|---|---|---|---|---|---|
| Testo minimo a distanza | piattaforma TV di un negozio online | 14 sp ≈ **19 px a 720p, 28 px a 1080p** | **2,6** | «nulla da leggere sotto 2,6 cqh» | B84: il 79 % delle scritte è sotto 20 px a 1280×720, il 57 % sotto 16 px; la più piccola è 7,5 px |
| Testo minimo su console (all'avvio) | linee guida di accessibilità di una console (XAG 101) | **26 px di corpo a 1080p**, 52 px a 4K; su PC 18 px | 2,4 di corpo (dalla discendente all'ascendente) | come sopra | come sopra |
| Testo a 10 piedi | guida TV di un sistema operativo | testo principale **15 epx**, secondario 12 epx, a scala 200 % = 30 e 24 px a 1080p | 2,8 e 2,2 | testo corrente 3,4-3,8 cqh | etichette delle Opzioni 14 px a 720p (1,9 cqh), «1 GAME» 12 px (1,7 cqh) |
| Comandi | stessa guida TV | altezza minima **32 epx** = 64 px a 1080p | **5,9** | «ogni comando ≥ 6 cqh» | «Gioca» della pagina Pronto a 1920: 170×52 px = 4,8 cqh (`gerarchia.md` G13) |
| Area sicura | guida TV; piattaforma TV del negozio; guida di un sistema per TV | niente di essenziale nel **5 % esterno** per lato (48×27 su 960×540) | 5 cqh / 5 cqw | (non c'è) | barre Potenza/Energia a 2 cqw e 3 cqh dal bordo (`natpf-ui.css:1602`); tabellone a 30 px dal bordo a 1280 (2,3 %, visto in `partita.png`) |
| Passi | guida TV | da un bordo all'altro dello schermo **al massimo 6 clic** | — | «compito più frequente a un clic» | non misurato qui |
| Quantità | guida TV | «quante informazioni su un **telefono**, non su un desktop» | — | ≤ 6 taglie per schermata | Pronto: 44 scritte in 17 taglie (B84) |
| Fuoco | WCAG 2.4.13 (AAA); guida TV; guida di un sistema per TV | anello di almeno 2 px, **3:1**; un fuoco **sempre** visibile; **fuoco ≠ scelto** (matrice di stati) | — | «anello 3:1, diverso da scelto» | B84 #3: scelto e fuoco con lo stesso giallo; sul primario giallo il fuoco ha contrasto 1,09 |
| Righe di testo | XAG 101 | maiuscole e minuscole normali per le righe; allineato a sinistra; ≤ 80 caratteri; interlinea 1,5 | — | «frase normale», niente etichette maiuscole spaziate | B84 #6: maiuscolo e corsivo ovunque; 56 scritte in corsivo su 130 |
| Scala del testo | XAG 101 | il testo si può ingrandire **fino al 200 %** senza perdere niente | — | (non c'è) | nessuna impostazione di grandezza del testo (R16) |
| QR | articolo di usabilità sui QR | minimo 2×2 cm; **+1 cm ogni 10 cm di distanza**; servono almeno **15 s** per scansionare | — | (non c'è) | 220 px fissi nella pagina «Collega» (`natpf-ui.css:788`) (R4) |
| Bersagli per bambini (tocco) | guida di design per bambini | testo 18-19 px; bersagli **75×75 px** | — | telefono: 44 px, 48 per l'azione principale | pagina del telefono: vedi `telefono.md` T9 |

**Che cosa vuol dire.** Le soglie di TasteSkill adattate al nostro gioco coincidono con quelle delle piattaforme TV:
2,6 cqh per il testo, 6 cqh per i comandi, fuoco 3:1 e diverso da «scelto». Le nostre regole sono quindi giuste. Oggi
il gioco non le rispetta: lo misura il B84. Manca una regola sull'area sicura.

### 2.1 La distanza vera: il portatile a 2 m è più piccolo di un televisore a 3 m

**Calcolato.** Le soglie TV pensano a un televisore a circa 3 m. Il nostro gioco chiede di stare «a 1,5-2 m dallo
schermo» (`natpf_tutorial.js:38`) anche quando lo schermo è un portatile o un monitor. Conta l'altezza apparente dello
schermo, cioè l'altezza divisa per la distanza (formato 16:9).

| Schermo | Altezza | A 1,5 m | A 2 m | Rispetto a un 55" a 3 m |
|---|---|---|---|---|
| Televisore 55" | 68,5 cm | — | — | a 3 m: 0,228 (riferimento) |
| Monitor 24" | 29,9 cm | 0,199 | 0,150 | da 1,15 a 1,5 volte più piccolo |
| Portatile 15,6" | 19,4 cm | 0,129 | 0,097 | **da 1,8 a 2,4 volte più piccolo** |

Una scritta da 2,6 cqh, il minimo TV, su un portatile a 2 m si legge come una da 1,1 cqh sul televisore a 3 m. Per
leggerla come il minimo TV, le scritte che servono **mentre si ha il telefono in mano** devono essere grandi:

- sul portatile: **4,6-6,1 cqh**;
- sul monitor: **3,0-4,0 cqh**.

Sono il tabellone, chi serve, l'esito del colpo, il conto, la pausa e la fine partita. Il tabellone oggi è 21,6 px a
720p, cioè 3,0 cqh (B84). Le scelte fatte da vicino con il mouse (Opzioni) possono restare più piccole.

## 3. I sei temi

Ogni tema dice:

- **schema**: che cosa fanno i migliori;
- **perché** funziona;
- **fonti** (§6);
- **oggi**: che cosa fa il nostro gioco;
- **cosa ne ricaviamo**;
- **lente TasteSkill**: la regola collegata.

### 3.1 Primo avvio e «tempo al divertimento»

**Schema.**

- **Si gioca appena si apre.** Una guida per i giochi di un produttore di telefoni: «comincia l'introduzione al gioco
  all'avvio». Quando si può, niente schermate iniziali, menu, accordi o avvisi prima di giocare.
- **Le cose non essenziali dopo.** La stessa guida: classifiche, sfide e richieste vanno «dopo l'introduzione,
  spiegate nel loro contesto».
- **Partenza rapida.** Linee guida di accessibilità per i giochi, livello **base**: «permettere di cominciare a
  giocare senza passare da più livelli di menu». Configurare prima della partita aiuta molti; «una partenza rapida lo
  apre a molti di più».
- **Un metro: quanto presto si ride.** Un'azienda di giochi di gruppo con il telefono giudica ogni prototipo da «quanto
  presto si arriva alla risata». Del suo gioco più riuscito dice: «il tempo alla risata è quasi zero». Ha tolto l'app da
  scaricare perché «un'app era attrito».
- **Valori di base intelligenti.** Ricerca di usabilità: le persone tengono i valori proposti. Quindi il valore
  proposto è l'esperienza di quasi tutti, e conviene metterci il valore più comune. Una piattaforma TV: «evita di far
  scrivere molto e dai valori di base ragionevoli».
- **Mostrare poco, il resto a richiesta.** All'inizio poche scelte importanti, le altre su richiesta. I passi in fila
  funzionano solo quando i passi sono indipendenti. Sono un problema «quando i passi dipendono l'uno dall'altro e si
  deve andare avanti e indietro».
- **Si impara giocando.** In un gioco sportivo per console con controller di movimento, il designer UI/UX ha pensato
  «a una persona che non ha mai toccato un gioco». Le tecniche avanzate si imparano giocando, «come negli sport veri».
  Le istruzioni compaiono solo quando servono. «Troppe spiegazioni» fanno sentire che il gioco non lascia giocare.
- **Chi torna.** Una guida dedicata a «quello che si è dimenticato» e niente di nuovo da rifare. Linee guida di
  accessibilità, base: «tutte le impostazioni salvate e ricordate».

**Perché funziona.** Chi prova un gioco decide in pochi minuti. Ogni scelta prima della prima palla è un punto in cui
si può smettere. Con un controller di movimento conta di più: prima di fidarsi bisogna sentire che il gesto funziona.
Una guida sul movimento: «mostra, non dire».

**Oggi da noi** (visto in `flussi.md`, prova `tocchi-singolo.log`).

- **9 azioni** (5 sul computer, 4 sul telefono) e **9 stati** prima della prima palla della partita: intro, menu,
  modalità, racchetta, collega, tutorial in campo, scambi di prova, Pronto, conto.
- Prima della partita si impara due volte:
  - il tutorial corto, 5 schede (`natpf_tutorial.js:43`);
  - gli scambi di prova, circa 10-14 s (`docs/PROJECT_MEMORY.md:165-166`).
- Le scelte della partita (età, campo, personaggio, durata) arrivano **dopo** essere già stati in campo (F1).
- Chi torna rifà gli stessi 9 passi (F2).

**Cosa ne ricaviamo.**

- Un tetto scritto al tempo fino alla prima palla, con un responsabile.
- Una strada «Gioca subito» con i valori di base, già oggi ricordati (`natpf_ui.js:118`). Tutto il resto si cambia dopo.
- La lezione dentro le prime palle (il servizio quando si serve), non prima.
- Chi torna non rifà le lezioni.

**Lente TasteSkill.** §1.4 «il compito più frequente a un clic» e `app-screens.md` §2.2 «The most frequent job is one
click away». Il compito più frequente qui è «giocare una partita». La regola §1.5 «un blocco senza domanda si toglie o
va in Altre impostazioni» corrisponde allo schema «mostrare poco, il resto a richiesta».

### 3.2 Il telefono come controller e il collegamento con il QR

**Schema.**

- **Entrare in 10 secondi, senza app.** Nei giochi di gruppo con il telefono si apre una pagina web e si scrive un
  **codice di 4 lettere** che sta sul televisore. Oppure si inquadra un QR che apre la pagina **con il codice già
  scritto**. Niente da scaricare, niente account.
- **Il QR dice che cosa fa, e ha un'alternativa.** Ricerca di usabilità sui QR:
  - accanto al codice va scritto che cosa fa e dove porta, «chiaro e visibile quanto il codice»;
  - va mostrato l'indirizzo;
  - «i QR non si ricordano»;
  - servono almeno 15 s per scansionarlo; con meno tempo, meglio un indirizzo corto;
  - grandezza: almeno 2×2 cm e 1 cm in più ogni 10 cm di distanza.
- **Una cosa alla volta.** I principi di quell'azienda, in sintesi:
  - tenere il ritmo: poche scelte, **un compito alla volta**, inserimenti rapidi;
  - dare «l'illusione che il gioco sappia» che cosa fa ognuno, e rispondere di conseguenza.
- **Il telefono mostra lo stato giusto, non sempre i comandi.** Una piattaforma che fa giocare sul televisore con i
  telefoni come controller. Le sue regole:
  - «mostra stati diversi sul telefono invece di mostrare sempre il controller»;
  - «assicurati che il giro funzioni: menu → gioco → fine → menu»;
  - niente pulsanti inutili;
  - il nome vero al posto di «Player 1»;
  - il controller dello **stesso colore** del personaggio.
- **Nei giochi d'azione non si guarda il telefono.** Dalla stessa piattaforma: «è cruciale che chi gioca non debba
  distogliere lo sguardo dal grande schermo». I comandi si danno «alla cieca». Le istruzioni stanno sullo schermo grande.
- **La vibrazione dice il turno, il colore dice chi sei.** Il gioco sportivo per console con controller di movimento
  usa il colore e il lato del controller per far corrispondere il personaggio a quello che si ha in mano. Una
  vibrazione dice quando tocca a te. Il team ha tolto «P1» e «P2» perché chi non gioca non li riconosce: al loro posto
  i nomi.
- **Stati onesti sui due schermi.** La guida per le app che si proiettano sul televisore:
  - in caricamento dire **che cosa** si sta caricando;
  - a riposo dire «pronto»;
  - dopo 5 minuti fermi chiudere e scollegare.

**Perché funziona.** La persona ha due schermi e un solo sguardo. Se un dispositivo la manda sull'altro («guarda il
computer»), lei deve capire dove sta l'informazione. Se il telefono comanda tutto il giro, non deve mai posarlo né
andare al computer.

**Oggi da noi.**

- **Collegamento.** La pagina «Collega» ha il QR (220 px fissi, `natpf-ui.css:788`) e «Apri il link del controller ↗»,
  che apre il controller **sullo stesso computer** (`index.html:650-652`). Non c'è un codice né un indirizzo corto da
  scrivere sul telefono. La sfida a distanza invece ha un codice (`index.html:456-458`).
  **Calcolato** con la regola 1 cm ogni 10 cm:
  - su un 55" a 1080p il QR misura circa 14 cm: si scansiona fino a circa 1,4 m;
  - su un portatile 15,6" misura 4-6 cm: 0,4-0,6 m.
  Il QR del riquadro di pausa per un telefono scollegato nello stesso schermo invece cresce con lo schermo:
  `clamp(150px, 34cqh, 340px)` (`natpf-ui.css:912`, `natpf_ui.js:822-835`).
- **Il telefono manda all'altro schermo.** Nel menu dice «Guarda il computer per iniziare.», in pausa «guarda il
  computer», a fine partita «Partita finita: guarda il computer.» (`racchetta.js:341`).
- **La rivincita dal telefono** c'è solo nello stesso schermo (`racchetta.html:230-231`).
- **Il telefono come telecomando** esiste già, ma solo per lo staff della fiera (`natpf_remote.js:1-11`, `:55`).
- **In partita la vibrazione** suona per colpo, errore e conto (`racchetta.js:509-512`), non per il punto
  (`phone-screen.js:318`: `buzz: null`) e non per il servizio.
- **Etichette.** Sul computer «Player 1 / Player 2»: 21 righe di `index.html` contengono «Player 2», per esempio `:453`,
  `:674`, `:705`. Sul telefono «Telefono 1» (`telefono.md` T5).

**Cosa ne ricaviamo.**

- In partita il telefono è un oggetto in tasca: vibrazione per «tocca a te servire», «punto», «fine».
- Tra un punto e l'altro e nei menu il telefono è il **telecomando**: Avvia, Pausa, Riprendi, Rivincita.
- Una persona ha un nome e un colore, uguali sui due schermi.
- Il collegamento ha tre vie: il QR, grande quanto la distanza; un codice corto; un indirizzo corto.
- Lo stato si dice sul dispositivo che si sta guardando, con il motivo. Non si rimanda all'altro schermo.

**Lente TasteSkill.**

- §1.3 «un ritrovato per schermata, accanto all'azione che provoca», ed è il «compito alla volta» dei giochi di gruppo.
- §1.6 «la prova accanto alla risposta: lo stato del telefono con il motivo e il rimedio».
- §1.8 «una parola per una cosa»: «Player 1» e «Telefono 1» sono due nomi per la stessa persona.
- `app-screens.md` §12 (il telefono): «una regione alla volta».

### 3.3 Menu per TV e ledwall (interfaccia a «10 piedi»)

**Schema** (guide TV lette per intero).

- **Semplice.** «La quantità di informazioni su un televisore dovrebbe essere paragonabile a quella di un telefono, non
  di un desktop.» Da un bordo all'altro al massimo **6 clic**.
- **Misure.**
  - Comandi alti almeno 32 epx: a 1080p 64 px, 5,9 cqh.
  - Testo principale 15 epx (30 px), secondario 12 epx (24 px).
  - Una piattaforma TV: 14 sp, circa 19 px a 720p e 28 px a 1080p.
  - Una console: 26 px di corpo a 1080p, con la scala del testo fino al 200 %.
- **Area sicura.** Niente di essenziale nel 5 % esterno: 48 px ai lati e 27 sopra e sotto su 960×540. Una piattaforma
  TV: «tutto nel 90 % interno».
- **Fuoco.**
  - «Un fuoco deve essere **sempre** visibile, così chi gioca riprende da dove era senza cercarlo.»
  - «Nessuna finestra di solo testo senza un elemento con il fuoco.»
  - Il primo fuoco va sull'azione più probabile.
  - «Il percorso con meno clic»: niente elementi inutili tra le azioni più usate.
  - Fuoco, scelto, premuto e spento formano una **matrice di stati distinti**: per esempio un elemento può essere scelto
    e avere il fuoco, oppure scelto senza il fuoco.
  - Ogni comando si raggiunge con le frecce.
- **Niente suggerimenti a comparsa** sul televisore.
- **Liste lunghe.** Una lista lunga in mezzo a una pagina obbliga a passare tutti i suoi elementi per arrivare al
  pulsante dopo. Rimedi: mettere le azioni sopra la lista, oppure fare della lista un solo blocco in cui si entra.
- **Accessibilità web.** WCAG 2.4.11 (AA): l'elemento con il fuoco non deve essere nascosto del tutto da un altro
  strato. WCAG 2.4.13 (AAA): l'anello deve essere almeno di 2 px, con contrasto 3:1.

**Perché funziona.** Da lontano l'occhio non legge tutto: cerca il punto acceso. Con frecce o telecomando ogni elemento
in più è un clic in più. Se il fuoco si perde, la persona si ferma.

**Oggi da noi.**

- Le pagine del menu sono in px fissi e non crescono a 1080p (B84 #1).
- Il 79 % delle scritte è sotto 20 px a 720p (B84 #2).
- Selezionato e fuoco hanno lo stesso segno giallo (B84 #3).
- La pagina Pronto ha 44 scritte (B84) e una fila di 20 personaggi. Su quella pagina ci sono circa 32 elementi da
  scegliere: età 3, campo 4, personaggio 20, «Altre impostazioni» 1, barra in basso 4 (conto dedotto da `flussi.md`).
- Dove il primo fuoco c'è, va bene:
  - la Pausa lo mette su «Riprendi» (`natpf_pause.js:31`);
  - il menu sull'azione principale (`natpf_lobby.js:683`).
- Alla fine partita non l'ho trovato (R11).
- L'HUD sta dentro la fascia del 5 % (R9).

**Cosa ne ricaviamo.**

- Due densità.
  - **«Da vicino»**: Opzioni e impostazioni rare, con il mouse a 60 cm.
  - **«Da lontano»**: tutto quello che si guarda con il telefono in mano, cioè Pronto, pausa, HUD, conti e fine
    partita. Qui valgono le misure TV moltiplicate per la distanza (§2.1) e poche cose per schermata.
- La lista dei personaggi diventa un blocco in cui si entra, non 20 fermate.
- Un'area sicura del 5 % per tutto quello che si legge.

**Lente TasteSkill.** §2 domanda 10 «Stati e fuoco: il fuoco è diverso da scelto?», §4 «Fuoco» e «Bersagli», §1.10
«Densità: passo, margini e taglia si muovono insieme». La ricerca conferma le soglie di TasteSkill e aggiunge l'area
sicura e il limite dei 6 clic.

### 3.4 HUD dei giochi di sport, fine partita e rivincita

**Schema.**

- **Il tabellone di una trasmissione sportiva** (grafici di tre reti televisive, 2026):
  - «punteggio e tempo restano sacri»;
  - prima si decide «qual è la cosa più importante da leggere? E la seconda?»;
  - la prova è «se sono in un bar e guardo il tabellone, riesco a leggerlo?»;
  - il punteggio non si deve cercare;
  - le informazioni secondarie compaiono solo quando servono: il tabellone «si allarga per qualche secondo» e poi torna
    com'era;
  - meno decorazione: «l'assenza di decorazione lo faceva sembrare utile».
- **Il colpo si sente.** Vibrazione e suono al colpo. Nei giochi con controller di movimento, le istruzioni a schermo
  compaiono solo quando servono e tornano quando bisogna cambiare presa (stessa intervista del §3.1).
- **Fine partita.**
  - Nei giochi a sfida e di carte online la **rivincita** è una proposta standard subito dopo il risultato (riassunto
    della ricerca).
  - Uno studio preliminare su un gioco a squadre per console propone un'ipotesi: chi esce presto dalla schermata dopo la
    partita lo fa perché **vuole rigiocare prima** e non trova come saltare l'attesa. Gli autori la presentano come
    ipotesi da provare, non come risultato.
  - Le guide TV dicono di mettere il primo fuoco sull'azione più probabile.

**Perché funziona.** In campo l'occhio è sulla palla. Il tabellone si guarda tra un punto e l'altro, per un attimo e da
lontano. Ogni elemento fisso in più ruba quello sguardo. A fine partita la domanda è «chi ha vinto e che cosa faccio
adesso?». La risposta più frequente è «un'altra».

**Oggi da noi.**

- **Tabellone** in alto a sinistra con il pallino di chi serve (visto, `partita.png`): 21,6 px a 720p, cioè 3,0 cqh.
  «1 GAME» è 12 px, «ENERGIA» 13 px (B84). L'energia è «sempre in vista in partita» (`natpf_power_hud.js:9`).
- **Fine partita** (visto, `foglio.jpg` casella «fine»).
  - Tre pulsanti: «Menu», «Nuovo giocatore» (pieno rosa) e «Gioca ancora» (pieno giallo) (`index.html:1011-1013`).
  - «Gioca ancora» non rigioca. Apre la scelta del livello e poi rifà gli scambi di prova (`natpf_ui.js:195-205`).
    Questo segue la decisione dell'utente del 14/11 (B47: «prima la scelta del livello, grande e con il mouse»).
  - All'apertura della card non ho trovato un fuoco esplicito: nessun `focus()` in `hud_ui.js:380-400` né in
    `natpf_ui.js:387-393`. Solo `natpf_rematch.js:95` lo rimette su «Gioca ancora» dopo un annullo. Dedotto, non
    provato con le frecce.

**Cosa ne ricaviamo.**

- Il tabellone come quello delle trasmissioni:
  - prima il punteggio e chi serve, grandi per la distanza (§2.1);
  - energia, durata e record solo quando servono, con un'espansione breve.
- La fine partita risponde in grande a «chi ha vinto».
- Poi propone **«Rivincita»**: stessa partita, stesso livello, con il fuoco già sopra e il pulsante anche sul telefono.
- Cambiare livello o giocatore è un'azione secondaria.

**Lente TasteSkill.**

- §1.2 «la cosa più grande risponde alla domanda». La domanda dell'HUD è «chi serve e come va?», quella della fine
  partita «chi ha vinto e cosa faccio adesso?».
- §3 tell «due pulsanti pieni in concorrenza».
- §1.5: l'energia sempre in vista è un blocco senza domanda per gran parte della partita.

### 3.5 Modalità per eventi e chioschi

**Schema.**

- **La demo che attira.** Nei giochi da sala la demo in ciclo fa vedere il gioco e i comandi, alterna la classifica e
  porta un invito chiaro a giocare (riassunto della ricerca).
- **La schermata d'attesa di una mostra interattiva** (guida di un museo nazionale):
  - deve essere «abbastanza forte da far scegliere di toccare»;
  - deve rappresentare il contenuto in modo onesto;
  - deve rendere «ovvio prima di toccare» che cosa si fa;
  - deve avere un invito all'azione chiaro;
  - deve «sembrare temporanea» e «sembrare toccabile».
- **Ripartenza.**
  - Dopo un tempo senza nessuno si torna alla schermata d'attesa (guida di un'azienda di software per chioschi).
  - Prima di chiudere una sessione si avvisa con un conto breve, circa 10 s, e un «Continua» (guide per chioschi,
    riassunto della ricerca).
  - Una guida per le mostre di giochi: «il gioco della mostra è più un'installazione in ciclo che una sessione
    normale». Va previsto un comando visibile per tornare all'inizio in pochi secondi.
- **Accessibilità web**, WCAG 2.2.6 (AAA): chi usa il servizio va avvisato della durata dell'inattività che fa perdere
  i dati (riassunto della ricerca).

**Perché funziona.** Chi passa davanti a uno stand decide in 2-3 secondi. Deve capire **che cosa è diverso** (qui: si
gioca con il telefono come racchetta) e **che cosa deve fare** (chiedere, mettersi in fila).

**Oggi da noi (FIERA).** Lo schema c'è quasi tutto.

- Pagina unica della fiera, 1-2 clic dello staff e 2 tocchi per visitatore, nessun QR (`flussi.md`, `tocchi-fiera.log`).
- «Prossimo giocatore», chiosco che azzera dopo 30-90 s (`natpf_kiosk.js:75`, `:93-97`) e classifica per chi è in fila.
- Salvaschermo con una partita dimostrativa dopo 1 minuto (`natpf_screensaver.js:1-20`).
- Manca qualcosa:
  - **il salvaschermo mostra due personaggi del computer** e una striscia in basso, non il gesto con il telefono (visto,
    `salvaschermo-1280.webp`);
  - **il chiosco chiude senza avviso** (`natpf_kiosk.js:212-215`).

**Oggi da noi (ONLINE).** Il salvaschermo e il chiosco sono spenti fuori dallo stand (`natpf_screensaver.js:37`,
`natpf_kiosk.js:106`), ed è giusto. Ma l'online non ha la **ripartenza rapida** che la fiera ha già (F22). Inoltre
FITP Simulator è destinato a eventi brandizzati e al campo esports (`docs/PRODOTTI_FIERA_E_ONLINE.md` §4.1): lì la
modalità evento servirà anche a lui.

**Cosa ne ricaviamo.**

- Per l'online: la pagina unica della fiera è il modello di «Gioca subito» e «Rivincita».
- Per la fiera, quando l'utente vorrà, un ciclo d'attesa in tre momenti:
  1. la partita;
  2. il gesto vero con il telefono (la foto della presa c'è già);
  3. la classifica di oggi.
  Più un avviso breve prima di chiudere una partita ferma.

**Lente TasteSkill.** §1.7 «dare un volto al prodotto: un elemento che ha solo questo prodotto». Nel salvaschermo
l'elemento unico, il telefono-racchetta, non si vede. §2 domanda 3 «copri il marchio: potrebbe essere di un altro gioco
sportivo?». Sì: con il marchio coperto il salvaschermo è un qualunque tennis.

### 3.6 Accessibilità (bambini, vista e mobilità ridotte)

**Schema.**

- **Linee guida di accessibilità per i giochi.** Tre livelli per fatica (base, intermedio, avanzato), non per
  importanza. Le **base** raggiungono più persone con meno lavoro. Quelle che ci riguardano, livello base:
  - «permettere di cominciare senza più livelli di menu»;
  - «comandi il più semplici possibile, **o un'alternativa più semplice**»;
  - «tutte le parti dell'interfaccia raggiungibili con **lo stesso modo di comando del gioco**». Se il gioco si comanda
    solo con il movimento, anche i menu. «Non costringermi a prendere la tastiera per il restante 10 %»;
  - «un'opzione per regolare la **velocità del gioco**»;
  - «un'ampia scelta di livelli di difficoltà»;
  - «testo di grandezza facile da leggere»;
  - «linguaggio semplice e chiaro»;
  - «tutte le impostazioni salvate»;
  - «dare nel gioco i dettagli sulle funzioni di accessibilità».
- **Livello intermedio**:
  - «cambiare la difficoltà durante il gioco»;
  - «un modo per esercitarsi senza fallire»;
  - «ricordare durante il gioco i comandi e l'obiettivo»;
  - «non dipendere dal tracciamento del movimento di corpi di un tipo preciso»;
  - le azioni chiave devono funzionare con comandi digitali, mentre gesto, voce e analogico sono solo un'aggiunta.
- **Console (XAG 101).** Testo alle grandezze minime già all'avvio, scala fino al 200 %, almeno un carattere senza
  grazie, frasi in maiuscole e minuscole normali, allineate a sinistra.
- **Bambini** (guida di design per bambini; la ricerca citata è su bambini dai 3 ai 12 anni):
  - tradurre il testo in immagini, icone, suoni e personaggi;
  - dare un riscontro a ogni azione;
  - bersagli grandi;
  - pensare per fasce di età di due anni al massimo.
- **Pensato per tutti, senza età.** Il gioco sportivo per console con controller di movimento è dichiarato giocabile
  «da 5 a 95 anni» (riassunto della ricerca). Le scelte di difficoltà non chiedono l'età.

**Perché funziona.** Chi ha la vista ridotta, chi non può fare un gesto ampio e chi non sa ancora leggere bene si perde
subito se l'unica strada passa da testo piccolo e gesto obbligato. Le linee guida base costano poco e allargano molto il
pubblico. Per un gioco di famiglia è il pubblico vero.

**Oggi da noi.**

- **Il livello si sceglie con l'età** (visto, `foglio.jpg` casella «match»):
  - «BAMBINO · Palla più lenta e più tempo per colpire»;
  - «RAGAZZO · Avversario facile»;
  - «ADULTO · La partita si regola su come giochi».
  Un adulto che vuole una palla più lenta deve scegliere «Bambino» (C3).
- **Le alternative al gesto non sono di prima classe.**
  - Mouse e tastiera compaiono solo scrivendo la parola «natpf» nel menu (`flussi.md` F4, `natpf_ui.js:528-537`).
  - «Gioca con i tocchi» è un pannello con una tendina «Direzione», un cursore «Intensità» e «Colpisci»
    (`racchetta.html:204-212`).
  - La webcam chiede il corpo inquadrato a 1-4 m (`natpf_onboarding.js:22`).
- **Le Opzioni non hanno impostazioni d'accessibilità** (visto, `options.png`, e C11).
  - La seconda e la terza riga sono dello stand: Area «Ledwall 2×2 / 3×2», «Calibra lo schermo», Puntatore «Grande».
  - Non c'è una voce per la grandezza del testo, il contrasto o la velocità del gioco. La ricerca nel codice di
    `index.html` e `src/natpf/` non trova nessuna di queste voci.
  - Il movimento ridotto del sistema invece è rispettato: 19 blocchi `prefers-reduced-motion` nei CSS.

**Cosa ne ricaviamo.**

- Livelli per **velocità e aiuto** («Palla lenta», «Normale», «Veloce»), senza etichetta d'età, e cambiabili anche in
  pausa.
- I tocchi e la tastiera come **modi di gioco veri**, con un nome e un posto nel menu.
- Un gruppo «Accessibilità» nelle Opzioni online, con la grandezza del testo.

**Lente TasteSkill.**

- §1.8 «parole del mestiere» e «nessuna parola della fiera nell'online»: Area, Ledwall e Puntatore grande nelle Opzioni
  online.
- §4 soglie di taglia e bersagli.
- §1.9 «stati onesti»: anche «non si può giocare senza sensori» è uno stato che deve avere un rimedio scritto.

## 4. Problemi emersi dal confronto (R1-R16)

Gravità: **alta** = blocca o allunga molto il compito più frequente, o esclude persone; **media** = lo rallenta o
confonde; **bassa** = rifinitura o caso raro.

### R1 · Il tempo alla prima palla non ha un tetto: 9 stati e due lezioni prima della partita · ONLINE · alta

- **Dove**: primo avvio online con il telefono.
- **Prova**:
  - `flussi.md`, `tocchi-singolo.log`: **9 azioni** (5 sul computer, 4 sul telefono) e **9 stati**. Gli stati sono
    intro, menu, modalità, racchetta, collega, tutorial, scambi di prova, Pronto e conto;
  - all'avvio un video d'introduzione che chiede un tasto. Nel generico è il video senza marchi, non il trailer della
    fiera (`natpf_intro.js:85-88`, `edizioni/generico.js:26`);
  - tutorial corto di 5 schede (`natpf_tutorial.js:43`).
- **Riferimento**:
  - linee guida di accessibilità, base: «cominciare senza più livelli di menu»;
  - guida per i giochi di un produttore di telefoni: «comincia all'avvio, niente schermate iniziali né menu»;
  - un'azienda di giochi di gruppo: «il tempo alla risata è quasi zero».
- **Causa**. Ogni passo è stato aggiunto da un blocco diverso: B16 (riscaldamento), B28 (attività), B35 (scambi a ogni
  «Gioca»), B59 (conto «Allenati»). Molti sono pensati per lo stand. Nessuno ha un tetto al tempo totale.
- **Collegati**: F1, F23, C2.

### R2 · Chi torna o rigioca non è riconosciuto: lezioni e scambi di prova ogni volta · ONLINE · alta

- **Dove**: seconda visita e seconda partita online.
- **Prova**:
  - `docs/PROJECT_MEMORY.md:168-176`: «A ogni partita si riparte da capo». È la decisione dell'utente del 12/11
    (revisione, giro 2: «niente passa da un visitatore al successivo»), pensata per lo stand;
  - intro a ogni sessione (`natpf_intro.js:123`) e tutorial «visto» solo in memoria (`natpf_phone_racket.js:999`), da
    `flussi.md`;
  - confronto interno: in fiera il visitatore fa 1-2 clic e 2 tocchi; online la stessa persona rifà 9 passi (F2, F22).
- **Riferimento**:
  - linee guida di accessibilità, base: «tutte le impostazioni salvate e ricordate»;
  - guida per i giochi di un produttore di telefoni: per chi ha dimenticato, una sezione da consultare, non la lezione
    da rifare;
  - nei giochi di gruppo rientrare costa un codice, non una lezione.
- **Causa**. Una regola giusta per lo stand, dove le persone sono sempre nuove, è stata applicata al prodotto di casa,
  dove la persona è quasi sempre la stessa. È la decisione dell'utente del 12/11.
- **Collegati**: F2, F3, F22.

### R3 · Si spiega prima di far giocare, e la stessa cosa in più posti · ENTRAMBI · media

- **Dove**: tutorial prima della partita, guida «Come si gioca», pannello del telefono.
- **Prova**:
  - 5 schede ferme prima della prima palla (`natpf_tutorial.js:36-43`), poi gli scambi di prova (10-14 s,
    `docs/PROJECT_MEMORY.md:165-166`);
  - in più la guida «Come si gioca» (6 passi) e la presa spiegata in 6 posti con 3 disegni (F10).
- **Riferimento**:
  - il designer UI/UX del gioco sportivo per console: istruzioni solo quando servono e «troppe spiegazioni»;
  - guida per i giochi di un produttore di telefoni: «un passo alla volta», tutorial brevi «al momento giusto»;
  - guida sul movimento: «mostra, non dire».
- **Causa**. Il tutorial è nato come finestra a sé (B9), gli scambi di prova come calibrazione (B28, B35). Sono due
  strumenti per lo stesso scopo, mai fusi in «imparare giocando».
- **Collegati**: F10, C7, C8, T12.

### R4 · Il QR non ha un'alternativa da scrivere e non cresce con la distanza · ONLINE · media

- **Dove**: pagina «Collega il telefono».
- **Prova**:
  - QR di 220 px fissi (`natpf-ui.css:788`);
  - «Apri il link del controller ↗» apre il controller sullo stesso computer (`index.html:650-652`);
  - nessun codice corto. La sfida a distanza invece ha il codice d'invito (`index.html:456-458`);
  - calcolato: 14 cm su un 55" a 1080p, quindi scansione fino a circa 1,4 m; 4-6 cm su un portatile 15,6", quindi
    0,4-0,6 m.
- **Riferimento**:
  - ricerca sui QR: indirizzo accanto al codice; «i QR non si ricordano»; almeno 15 s per scansionare; 1 cm ogni 10 cm;
  - giochi di gruppo: codice di 4 lettere e indirizzo corto, con il QR che lo precompila.
- **Causa**. Il telefono entra con un indirizzo di sessione lungo (`site/js/tennis/link.js:101`), pensato solo per il
  QR. Il codice corto è nato per la sfida a distanza e non è stato portato alla racchetta.
- **Collegati**: T11, F11.

### R5 · Il telefono in mano non comanda: avvio, pausa, ripresa e rivincita stanno sul computer · ONLINE · alta

- **Dove**: menu, pausa e fine partita, con il telefono in mano a 1,5-2 m.
- **Prova**:
  - `racchetta.js:341`: nel menu «Guarda il computer per iniziare.», in pausa «guarda il computer», a fine partita
    «Partita finita: guarda il computer.»;
  - «Rivincita» sul telefono solo nello stesso schermo (`racchetta.html:230-231`);
  - il telefono-telecomando c'è ma è dello staff e della fiera (`natpf_remote.js:1-11`, `:55` `standAcceso`).
- **Riferimento**:
  - linee guida di accessibilità, base: «tutta l'interfaccia con lo stesso modo di comando del gioco»; se il gioco si
    comanda con il movimento, anche i menu;
  - piattaforma di giochi con i telefoni: «menu → gioco → fine → menu» deve funzionare dal controller;
  - guida TV: il percorso con meno clic.
- **Causa**. Il telefono è stato pensato come sensore e pannello di stato. I comandi sono rimasti al mouse, che allo
  stand usa lo staff. Il telecomando è nato come strumento dello staff (B27).
- **Collegati**: T2, T3.

### R6 · Il telefono non avvisa il turno: la vibrazione c'è solo per colpo, errore e conto · ENTRAMBI · media

- **Dove**: in partita, soprattutto nello stesso schermo, dove ogni persona deve sapere quando serve.
- **Prova**:
  - `racchetta.js:509-512`: vibra solo per `contact`, `miss` e `count`;
  - `phone-screen.js:318`: il punto ha `buzz: null`;
  - il telefono non riceve un messaggio «al servizio» che vibri. Lo segnala solo lo schermo grande, con la casella
    lampeggiante del B72.
- **Riferimento**:
  - il gioco sportivo per console con controller di movimento usa la vibrazione per «è il tuo turno»;
  - piattaforma di giochi con i telefoni: il telefono mostra lo stato del momento, non sempre lo stesso pannello.
- **Causa**. La vibrazione è nata come eco dell'esito del colpo (B18), non come canale per chi non guarda il telefono
  (T1).
- **Collegati**: T1.

### R7 · «Player 1 / Player 2» al posto di nomi e colori · ENTRAMBI · media

- **Dove**: «Con chi giochi?», pagina dei QR dello stesso schermo, fasce dei giocatori, sfida a distanza.
- **Prova**:
  - 21 righe di `index.html` contengono «Player 2», per esempio `:453` «Player 1 a sinistra, Player 2 a destra», `:674`
    (segnaposto «Player 1»), `:680`, `:705`;
  - sul telefono la stessa persona è «Telefono 1» (`telefono.md` T5).
- **Riferimento**:
  - il team UI/UX del gioco sportivo per console ha tolto «P1/P2» perché chi non gioca non li riconosce, e usa i nomi;
  - il colore del controller è quello del personaggio;
  - piattaforma di giochi con i telefoni: «invece di "Player 1", mostra il nome vero».
- **Causa**. I ruoli tecnici del motore (`p1`, `p2`) sono finiti nell'interfaccia. Il nome arriva tardi, dal telefono e
  dopo il QR (F24). Inoltre è inglese nell'interfaccia italiana (C15).
- **Collegati**: C13, C15, T5, F24.

### R8 · Si gioca a 1,5-2 m, ma scritte e menu sono dimensionati per 60 cm · ENTRAMBI (pesa online sul portatile) · alta

- **Dove**: tutto quello che si legge con il telefono in mano: Pronto, pausa, conti, HUD, fine partita.
- **Prova**:
  - il gioco chiede di stare «a 1,5-2 m dallo schermo» (`natpf_tutorial.js:38`);
  - B84: il 79 % delle scritte è sotto 20 px a 720p e il menu non cresce a 1080p;
  - minimi TV: 2,6 cqh (19/28 px) per una piattaforma, 26 px di corpo a 1080p per una console;
  - calcolato (§2.1): su un portatile 15,6" a 1,5-2 m quelle scritte servono **4,6-6,1 cqh**;
  - Pronto ha 44 scritte, mentre la guida TV chiede «informazioni come su un telefono».
- **Riferimento**: guide TV e XAG 101 (§2, §3.3).
- **Causa**. C'è un'interfaccia sola per due distanze: le scelte si fanno vicino con il mouse, il gioco si fa lontano
  con il telefono. Il menu è nato per il PC dello stand con l'operatore accanto.
- **Collegati**: B84 #1-#2, G1, G7, G17.

### R9 · HUD e strisce nella fascia del 5 % che un televisore può tagliare · ENTRAMBI · bassa

- **Dove**: partita (tabellone, Potenza ed Energia), salvaschermo.
- **Prova**:
  - `.natpf-meters` a `clamp(10px, 2cqw, 28px)` dai lati e `clamp(10px, 3cqh, 36px)` dal fondo (`natpf-ui.css:1602`);
  - tabellone a 30 px dal bordo sinistro a 1280 (2,3 %, visto in `partita.png`);
  - striscia del salvaschermo a circa 35 px dal fondo a 720p (visto in `salvaschermo-1280.webp`).
- **Riferimento**: guide TV: niente di essenziale nel 5 % esterno (48×27 su 960×540); piattaforma TV: tutto nel 90 %
  interno.
- **Causa**. Le misure sono state decise su monitor e ledwall, dove lo schermo non taglia i bordi. Manca una regola
  d'area sicura, anche in TasteSkill (§2). Non provato su un televisore vero.
- **Collegati**: G15.

### R10 · Il tabellone non passa la «prova del bar»: punteggio piccolo, energia sempre in vista · ENTRAMBI · media

- **Dove**: HUD in partita.
- **Prova**:
  - tabellone 21,6 px a 720p (3,0 cqh), «1 GAME» 12 px, «ENERGIA» 13 px (B84);
  - l'energia è «sempre in vista in partita» (`natpf_power_hud.js:9`);
  - calcolato: 3,0 cqh su un portatile a 2 m si legge come 1,3 cqh sul televisore a 3 m, metà del minimo TV.
- **Riferimento**: tabelloni delle trasmissioni:
  - «punteggio e tempo sacri»;
  - prima la cosa più importante, poi la seconda;
  - le informazioni secondarie compaiono per qualche secondo solo quando servono.
- **Causa**. Il tabellone è ereditato in px dal motore base (B84 #5). Gli indicatori sono stati aggiunti uno alla volta
  (Potenza ed Energia il 29/10) senza una gerarchia dell'HUD.
- **Collegati**: G19.

### R11 · Fine partita: rigiocare non è «la stessa partita, un tocco» · ONLINE · media

- **Dove**: card di fine partita contro l'avversario.
- **Prova**:
  - «Gioca ancora» apre la scelta del livello e poi rifà gli scambi di prova (`natpf_ui.js:195-205`). È la decisione
    dell'utente del 14/11 (B47), pensata per lo stand;
  - tre azioni con due pulsanti pieni, e «Nuovo giocatore» (azione dello stand) tra «Menu» e «Gioca ancora»
    (`index.html:1011-1013`, visto in `foglio.jpg`);
  - nessun fuoco esplicito all'apertura della card (`hud_ui.js:380-400`, `natpf_ui.js:387-393`; dedotto);
  - il telefono non offre la rivincita fuori dallo stesso schermo (`racchetta.html:230-231`).
- **Riferimento**:
  - la rivincita come proposta standard nei giochi a sfida;
  - l'ipotesi «chi esce vuole rigiocare prima»;
  - guide TV: il primo fuoco sull'azione più probabile.
- **Causa**. La card è nata per la fiera, dove arriva un visitatore nuovo e c'è un operatore. La rivincita dai telefoni
  è nata solo per lo stesso schermo.
- **Collegati**: C10, F15, F16.

### R12 · Il salvaschermo della fiera mostra un tennis qualunque, non il telefono-racchetta · FIERA · bassa

- **Dove**: stand, dopo 1 minuto senza nessuno.
- **Prova**:
  - visto in `docs/b62/salvaschermo-1280.webp`: partita tra due personaggi del computer e una striscia in basso;
  - testi dal CSS (`natpf-ui.css:2428-2430`): titolo 2,3 cqw; riga «Chiedi allo staff» 1,25 cqw, cioè 16 px a 1280
    (2,2 cqh, sotto la soglia di 2,6); etichetta 0,95 cqw, cioè 12 px;
  - niente gesto con il telefono, niente classifica di oggi.
- **Riferimento**:
  - la demo dei giochi da sala: come si gioca, punteggi e invito;
  - guida museale: «ovvio prima di toccare», invito all'azione chiaro.
- **Causa**. Il B62 ha ripreso la partita dimostrativa del motore. Segue la richiesta dell'utente del 17/11, «un finto
  gameplay in loop» (`natpf_screensaver.js:1-3`). La fiera resta com'è finché l'utente non decide.

### R13 · Il chiosco della fiera chiude senza preavviso · FIERA · bassa

- **Dove**: stand con il chiosco acceso.
- **Prova**:
  - `natpf_kiosk.js:93-97`: «reset» dopo il limite (45 s di base, `:106`) e fine della partita dopo il doppio;
  - `:212-215` lo esegue subito: nel codice non c'è un avviso a schermo prima (dedotto);
  - il telefono che si muove conta come presenza (`:203`), quindi capita solo con il telefono fermo.
- **Riferimento**: guide per chioschi: avvisare con un conto di circa 10 s e «Continua»; WCAG 2.2.6 (AAA).
- **Causa**. È pensato con lo staff presente, che vede e interviene.

### R14 · Il livello si sceglie con l'età: per una palla più lenta bisogna dichiararsi «Bambino» · ENTRAMBI · media

- **Dove**: pagina «Pronto per la partita» e scelta della rivincita.
- **Prova**:
  - visto in `foglio.jpg`: «BAMBINO · Palla più lenta e più tempo per colpire», «RAGAZZO · Avversario facile»,
    «ADULTO · La partita si regola su come giochi»;
  - le stesse tessere nella rivincita (`docs/PROJECT_MEMORY.md:1254`).
- **Riferimento**:
  - linee guida di accessibilità, base: velocità del gioco regolabile e ampia scelta di difficoltà;
  - livello intermedio: difficoltà cambiabile durante il gioco;
  - il gioco sportivo per console «da 5 a 95 anni» non chiede l'età.
- **Causa**. Le fasce sono nate per lo stand, dove l'operatore vede chi gioca. Il nome dice chi sei, non che cosa
  cambia.
- **Collegati**: C3, C4, F7.

### R15 · Senza un gesto ampio non si gioca: le alternative sono nascoste o da prova · ENTRAMBI (pesa online) · alta

- **Dove**: scelta della racchetta, pagina del telefono, menu.
- **Prova**:
  - mouse e tastiera solo con la parola «natpf» (`natpf_ui.js:528-537`, F4);
  - «Gioca con i tocchi» è una tendina, un cursore «Intensità» e «Colpisci» (`racchetta.html:204-212`, T15);
  - la webcam chiede il corpo inquadrato (`natpf_onboarding.js:22`).
- **Riferimento**: linee guida di accessibilità:
  - base: «comandi semplici o un'alternativa più semplice»;
  - intermedio: azioni chiave con comandi digitali, il gesto come aggiunta; non dipendere dal tracciamento del corpo.
- **Causa**. Il gesto è l'identità del prodotto. Le alternative sono rimaste strumenti di prova e di sviluppo.
- **Collegati**: F4, T15, T17.

### R16 · Nessuna impostazione d'accessibilità; in cima alle Opzioni online ci sono le voci dello stand · ONLINE · media

- **Dove**: Opzioni.
- **Prova**:
  - visto in `options.png`: Schermo, Area («Ledwall 2×2 / 3×2», «Calibra lo schermo…»), Puntatore («Grande»), Mano,
    Segnale del momento giusto, Scia, su 10 righe (C11);
  - nessuna voce per grandezza del testo, contrasto o velocità (ricerca in `index.html` e `src/natpf/`).
- **Riferimento**:
  - XAG 101: scala del testo fino al 200 %;
  - linee guida di accessibilità, base: «dettagli sulle funzioni di accessibilità nel gioco»;
  - piattaforma TV: valori di base ragionevoli.
- **Causa**. Le Opzioni sono nate come pannello d'installazione dello stand: «la prima cosa da sistemare su un monitor
  o un ledwall» (`index.html:496-497`, citato in C11).
- **Collegati**: C5, C11, C12, F9.

## 5. Direzioni per la riprogettazione (dalle fonti, non ancora disegni)

1. **Un tetto e una strada «Gioca subito».**
   - Primo avvio: QR, poi la prima palla. La lezione sta dentro le prime palle.
   - Chi torna: «Continua» con le ultime scelte.
   - Le scelte (campo, personaggio, durata) si cambiano dopo, con valori di base intelligenti (R1, R2, R3).
2. **Il telefono è racchetta in campo e telecomando fuori.**
   - Vibrazione per turno, punto e fine.
   - Avvia, Pausa, Riprendi e Rivincita dal telefono.
   - Nome e colore uguali sui due schermi.
   - QR più codice corto (R4-R7).
3. **Due densità: «da vicino» e «da lontano».**
   - Da lontano: misure TV moltiplicate per la distanza, poche cose, un fuoco sempre visibile e diverso da «scelto».
   - Area sicura del 5 % (R8, R9).
4. **HUD come il tabellone di una trasmissione.** Punteggio e servizio prima. Il resto per qualche secondo quando
   serve (R10).
5. **Fine partita: «chi ha vinto» e «Rivincita».** Stessa partita, con il fuoco e dal telefono. Il resto è secondario
   (R11).
6. **Livelli per velocità, non per età. Tocchi e tastiera come modi veri. Un gruppo «Accessibilità».** (R14-R16)
7. **La fiera è già il modello del chiosco.** Le mancano il gesto nel salvaschermo e l'avviso prima di chiudere
   (R12, R13). Si toccano solo se l'utente lo decide.

## 6. Fonti

Le fonti con il nome di un gioco commerciale nell'indirizzo sono descritte qui e non riportate (regola del progetto).

**Primo avvio e onboarding**

- Guida per l'introduzione ai giochi di un produttore di telefoni: <https://developer.apple.com/app-store/onboarding-for-games/> (letta).
- Linee guida di accessibilità per i giochi, elenco completo: <https://gameaccessibilityguidelines.com/full-list/> (letta).
  Voci lette: <https://gameaccessibilityguidelines.com/allow-the-game-to-be-started-without-the-need-to-navigate-through-multiple-levels-of-menus/>,
  <https://gameaccessibilityguidelines.com/ensure-that-all-areas-of-the-user-interface-can-be-accessed-using-the-same-input-method-as-the-gameplay/>.
  Livelli base, intermedio e avanzato: <https://gameaccessibilityguidelines.com/why-and-how/> (riassunto della ricerca).
- Ricerca di usabilità sui valori di base: <https://www.nngroup.com/articles/the-power-of-defaults/> (letta).
- Ricerca di usabilità sul mostrare poco e il resto a richiesta: <https://www.nngroup.com/articles/progressive-disclosure/> (letta).
- Intervista del produttore di una console ai creatori di un suo gioco sportivo con controller di movimento:
  intervista agli sviluppatori di un gioco sportivo per console (indirizzo nello scratchpad del B85) (letta).
- Intervista al designer UI/UX dello stesso gioco (nomi al posto di P1/P2, vibrazione per il turno, istruzioni solo
  quando servono): indirizzo con il nome del gioco, non riportato (letta).
- Dichiarazione «da 5 a 95 anni» dello stesso produttore: indirizzo con il nome del gioco, non riportato (riassunto
  della ricerca; la pagina rifiuta l'accesso automatico).
- Guida sull'introduzione ai comandi di movimento («mostra, non dire»):
  <https://www.leapmotiontechnology.com/blog/onboarding-design-4-first-time-experience-design-tips-motion-control>
  (riassunto della ricerca).

**Telefono come controller e QR**

- Articolo sui principi di design di un'azienda di giochi di gruppo con il telefono (un compito alla volta, poco
  attrito, codice della stanza): indirizzo con il nome dell'azienda e del gioco, non riportato (letto).
- Intervista al capo della stessa azienda («il tempo alla risata è quasi zero», «un'app era attrito»): indirizzo con il
  nome del gioco, non riportato (letta).
- Piattaforma di giochi con i telefoni come controller, buone pratiche: <https://developers.airconsole.com/best-practices> (letta);
  telefoni come controller: <https://developers2.airconsole.com/smartphones-as-controllers> (letta);
  articolo: <https://www.gamedeveloper.com/design/airconsole-using-smartphones-as-controllers> (letto).
- Ricerca di usabilità sui QR: <https://www.nngroup.com/articles/qr-code-guidelines/> (letta).
- Lista di controllo per le app proiettate sul televisore (ricevitore):
  <https://developers.google.com/cast/docs/design_checklist/receiver> (riassunto della ricerca).

**Interfaccia a 10 piedi**

- Guida TV di un sistema operativo: <https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv> (letta; pagina d'archivio).
- Interazioni con controller e telecomando, fuoco: <https://learn.microsoft.com/en-us/windows/apps/design/input/gamepad-and-remote-interactions> (letta).
- Linee guida di accessibilità di una console, testo (XAG 101): <https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101> (letta).
- Guida di un sistema per TV, fuoco: <https://developer.android.com/design/ui/tv/guides/styles/focus-system> (letta);
  impaginazione e margini 48×27: <https://developer.android.com/design/ui/tv/guides/styles/layouts> (riassunto della ricerca).
- Piattaforma TV di un negozio online: <https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines.html> (letta).
- WCAG 2.2, aspetto del fuoco: <https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html> (letta);
  fuoco non coperto: <https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html> (letta).

**HUD e fine partita**

- Tabellone delle trasmissioni sportive: <https://www.sportsvideo.org/2026/06/09/designing-the-modern-scorebug-how-broadcast-graphics-teams-are-rethinking-the-most-important-element-on-screen/> (letta).
- Schermate dopo la partita, ipotesi e osservazioni preliminari: <https://gamedeveloper.com/design/how-post-game-screens-keep-us-playing-or-don-t-> (letta).
- Rivincita come proposta standard nei giochi a sfida: pagina d'aiuto di un gioco di carte online, indirizzo con il
  nome del gioco, non riportato (riassunto della ricerca, fonte debole).

**Eventi e chioschi**

- Guida museale sulle schermate d'attesa: <https://dls.tepapa.govt.nz/_pages/principles/screensaver/> (letta).
- Software per chioschi, ritorno alla schermata d'attesa: <https://www.intuiface.com/blog/5-keys-to-creating-successful-self-service-multi-touch-kiosk-applications> (letta).
- Avviso prima della chiusura per inattività: <https://www.hexnode.com/blogs/?p=53514> e <https://support.kioskgroup.com/article/992-idle-time-reset-alert> (riassunto della ricerca).
- Gioco preparato per le mostre: <https://www.slideshare.net/slideshow/exhibition-mode-how-to-prepare-your-game-for-exhibitions-shalev-moran/69604092>
  e <https://www.positioniseverything.net/how-to-prepare-a-game-demo-for-a-developer-conference/> (riassunto della ricerca).
- Demo in ciclo dei giochi da sala: <https://www.giantbomb.com/wiki/Concepts/Attract_Mode> (riassunto della ricerca).
- WCAG 2.2.6, durata dell'inattività: <https://www.w3.org/WAI/WCAG21/Understanding/timeouts> (riassunto della ricerca).

**Accessibilità e bambini**

- Linee guida di accessibilità per i giochi (sopra) e XAG 101 (sopra).
- Guida pratica al design per bambini: <https://www.smashingmagazine.com/2024/02/practical-guide-design-children/> (letta).
- Ricerca di usabilità con bambini dai 3 ai 12 anni: <https://www.nngroup.com/videos/designing-children/> (riassunto della ricerca).

## 7. Limiti

- **Nessuna prova nel gioco vivo**, per scelta del compito: le schermate sono quelle del B84 e del B62, e i conteggi
  vengono da `flussi.md`.
- **Calcoli di distanza** (§2.1, R4, R8, R10): sono geometria su misure note, non prove con persone.
  - Grandezze dei televisori e dei portatili tipiche: 55", 24" e 15,6".
  - Scala del browser presa al 100 %. Con una scala diversa i px CSS cambiano grandezza fisica, ma le proporzioni in
    cqh restano.
- **Fonti deboli**, usate solo come contorno:
  - la rivincita «standard» viene da una pagina d'aiuto;
  - lo studio sul dopo-partita è un'ipotesi dichiarata;
  - le guide per chioschi sono di aziende che vendono software.
- **XAG 101 misura il «corpo» del testo** (dalla discendente all'ascendente), non la grandezza CSS. Con i caratteri del
  gioco la grandezza CSS che dà 26 px di corpo non è stata misurata.
- **Non provati**:
  - un televisore vero (area sicura, R9);
  - la lettura del QR da lontano con un telefono vero (R4);
  - la vibrazione su un telefono vero (R6);
  - il fuoco della card di fine partita con le frecce (R11, dedotto dal codice).
