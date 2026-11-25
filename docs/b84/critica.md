# Critica visiva · Tennis Simulator (edizione generica) · 24/11/2026

Fonti: le schermate in `b84/oggi/` (1280×720 e 1024×600; la guida «Come si gioca» lì si chiama `pausa.png`, per questo
nel `foglio.jpg` la casella «guida» è nera), due schermate in più a **1920×1080** (`analisi/1080-menu.png`,
`analisi/1080-match.png`), la misura di tutte le scritte visibili di menu, modalità, Pronto, opzioni e pannello del
telefono (`analisi/misura.mjs` → `analisi/misure.json`: dimensione, peso, famiglia, colore e fondo calcolati) e
`contrasto.mjs`. Tutto in sola lettura: nessun file del repository toccato.

## I 10 punti più importanti

1. **Il menu non scala con lo schermo.** Le pagine del menu sono in px fissi. A 1920×1080 restano uguali: colonna di
   1040 px al centro, scritte a 2/3 della misura relativa che hanno a 720p. Il chip del telefono è misurato in cqh ed
   è l'unico che cresce: diventa la scritta più grande della pagina. HUD, guida e fine partita usano invece cqh o
   `--eu`, quindi convivono tre sistemi di misura.
2. **Testo troppo piccolo per 2-4 m.** Su 150 scritte visibili a 1280×720, 85 (57%) sono sotto 16 px e 118 (79%)
   sotto 20 px; la più piccola è di 7,5 px. Una scritta da 13 px ha maiuscole alte 9 px: su un 55" a 4 m fanno circa
   7′ d'arco, al limite dell'acuità (5′) e lontano dai 15-20′ di una lettura comoda.
3. **Selezionato e fuoco con lo stesso segno giallo.** Le tessere hanno bordo giallo con ✓ quando sono scelte e un
   anello giallo quando hanno il fuoco; personaggi e campi lo stesso. Sul pulsante principale giallo il fuoco è un
   anello bianco con contrasto 1,09: non si vede. Con frecce o telecomando non si sa dove si è.
4. **Disattivato fatto con l'opacità**, che sul giallo dà un oliva fangoso (freccia «‹» della guida: 1,85). Lo stesso
   oliva (giallo al 16% sul blu notte) è però usato per azioni **attive**: «Schermo intero» e «Calibra lo schermo…»
   nelle Opzioni, la pillola «1° posto» della fine partita, le tessere scelte della rivincita.
5. **Caratteri diversi secondo la piattaforma.** Tabellone e vecchi pannelli usano `--lb-font` = Bahnschrift, che non
   è nel pacchetto. Su Windows si vede Bahnschrift; su Android, Mac e Linux si cade nel carattere di sistema. Nella
   schermata «partita» il tabellone è in un sans generico, diverso da tutto il resto, e il generico va anche online.
6. **Maiuscolo, corsivo e condensato ovunque**: titoli, pulsanti, voci, campi, personaggi, VS, tappe (56 scritte in
   corsivo su 130). Quando tutto grida niente spicca, e i bambini leggono peggio le parole in maiuscolo condensato.
   In più ci sono etichette maiuscole spaziate (0,12-0,24 em) a 12-14 px: CAMPO, PERSONAGGIO, ALTRE IMPOSTAZIONI,
   la riga dei tasti, i kicker.
7. **Pronto per la partita è denso e frammentato**: 44 scritte in 17 taglie diverse, 5 fasce e 4 controlli in basso.
   Ci sono testi tagliati («TERRA ROS…» a 1280, «TURCHE…» e «TERRA …» a 1920), un carosello mozzato a metà
   («BRU»), frecce ‹ › minuscole, i tag «Tu» e «Avversario» a 10,9 px, con «Avversario» a contrasto 1,61.
8. **Stato del telefono allarmista**: un chip rosso «Telefono: telefono scollegato» per uno stato normale prima della
   partita, con una mezzaluna gialla a sinistra (box-shadow inset su una pillola: sembra un difetto grafico). La
   riga sopra ripete la stessa cosa.
9. **Troppi colori scritti a mano e tre gruppi di token quasi uguali** (`--ink/--text/--ball`, `--lb-*`, `--hud-*`,
   più `--q-*`). Gli 8 CSS contano 223 hex distinti e 232 rgba distinti. Ci sono tre gialli palla (#e3ff36, #e8ff3a,
   #efff7a), tre verdi, due rosa, due rossi, due grigi-blu per il testo secondario (#b6c1e0 e #a6b6dc) e tre blu
   notte.
10. **Effetti costosi e «di ieri»**: 15 regole con `backdrop-filter` (blur da 3 a 14 px), alcune sopra il canvas 3D
    vivo (pannelli dell'allenatore, HUD dei minigiochi); 221 `box-shadow` con aloni gialli sui primari; 82 gradienti
    (raggiera blu, sfumatura giallo-verde, medaglie metalliche); 32 `text-shadow`; gli angoli tagliati sono annullati
    con `clip-path: none !important` ma restano nel codice.

## Numeri

| Pagina (1280×720) | scritte | < 16 px | < 20 px | taglie distinte | minima |
|---|---|---|---|---|---|
| Menu | 20 | 5 | 10 | 10 | 13 (riga dei tasti) |
| Con chi giochi? | 27 | 13 | 22 | 9 | 13 (chip delle modalità, numeri delle tappe) |
| Pronto per la partita | 44 | 22 | 34 | 17 | 10,9 (Tu / Avversario), 12,8 (nomi dei personaggi) |
| Opzioni | 36 | 30 | 34 | 8 | 12 (All'avvio), 14 (tutte le etichette) |
| Collega il telefono | 23 | 15 | 18 | 12 | 7,5 e 10 (didascalie della figura), 12,5 (passi) |
| HUD partita (dal CSS) | | | | | 12 («1 GAME»), 13 (ENERGIA), 21,6 il tabellone |

Contrasti principali (WCAG):

| Coppia | Rapporto | Esito |
|---|---|---|
| testo #f4f6fc su notte #071233 | 17,0 | AAA |
| testo-2 #b6c1e0 su tessera #0c1737 | 9,8 | AAA |
| testo-3 #7e8bb3 su notte (riga dei tasti, 13 px) | 5,45 | AA, ma minuscolo |
| testo-3 su gruppo #1a2443 («All'avvio», 12 px) | 4,52 | al limite |
| rosa #ff3d8b su notte (SIMULATOR, VS) | 5,5 | AA |
| giallo #e3ff36 su notte / inchiostro su giallo | 16,3 / 16,2 | AAA |
| «Avversario» #071233 su pillola #223c55 | **1,61** | NO |
| freccia disattivata #0d1838 su oliva #3c4a37 | **1,85** | NO |
| anello di fuoco bianco sul primario #efff7a | **1,09** | invisibile |
| bianco su rosa «Nuovo giocatore» #ff4d94 | 3,12 | solo testo grande |
| segnaposto del codice #757575 su #041629 | 3,96 | solo testo grande |

I colori principali contrastano bene. I problemi stanno nella **dimensione**, negli **stati** e nelle **superfici
traslucide**.

## Problemi (schermata · elemento · perché · peso)

1. **ALTO · tutte le pagine del menu · misure in px.** A 1080p e sul ledwall il menu resta piccolo al centro e gran
   parte dello schermo resta vuota (vedi `1080-*.png`). Il contrario a 1024×600: le stesse misure in px rendono tutto
   più grande del necessario e le barre si toccano. Il chip del telefono (cqh) e il resto (px) crescono in modo
   diverso nella stessa barra.
2. **ALTO · ovunque · taglie minime.** Chip delle modalità a 13 px, descrizioni delle tessere a 14-15 px, etichette
   delle opzioni a 14 px, nomi dei personaggi a 12,8 px, «1 GAME» a 12 px e «ENERGIA» a 13 px in partita, passi del
   pannello del telefono a 12,5 px. Tutto questo si legge solo da vicino. Le informazioni secondarie dell'HUD sono le
   scritte più piccole dello schermo di gioco.
3. **ALTO · Con chi giochi?, Pronto, Opzioni · stati.** Selezionato (bordo giallo 1 px più inset e ✓) e fuoco (anello
   giallo 3 px) si distinguono solo per lo spessore. Su «Con chi giochi?» la prima tessera ha il fuoco ma sembra già
   scelta. Sul primario giallo il fuoco è bianco (1,09). Nelle Opzioni il fuoco è un anello giallo attorno alla
   pillola bianca scelta: corretto, ma diverso dal resto.
4. **ALTO · Opzioni, guida, fine partita · oliva.** `rgba(giallo, .16)` e l'opacità producono la stessa tinta oliva
   sia per «azione» sia per «spento». La freccia disattivata della guida sembra un pulsante sporco, non un pulsante
   spento.
5. **ALTO · HUD partita, pannelli vecchi · carattere.** Lo stack Bahnschrift → «Barlow Semi Condensed» (non incluso)
   → Arial Narrow → system-ui rende il tabellone diverso su ogni piattaforma e lo stacca dal menu. Quando non c'è
   Bahnschrift le cifre non sono condensate e il tabellone si allarga.
6. **MEDIO-ALTO · ovunque · stile delle scritte.** Si usano corsivo 700-800 maiuscolo anche a 13-17 px («‹ INDIETRO»,
   «RISCALDATI PRIMA», nomi dei campi) e maiuscolo spaziato nelle etichette. Il corsivo condensato piccolo si impasta
   da lontano. Il CSS chiede anche Barlow Condensed 700 e 800 dritti (numeri delle tappe, «Gioca ›», ✓), che non sono
   nel pacchetto: il pacchetto ha solo 600 dritto, 700 corsivo e 800 corsivo, quindi il browser ingrassa il 600 da sé.
7. **MEDIO · Pronto · densità.** Taglie vicine tra loro (13, 14, 15, 16, 17) non creano gerarchia. Il pannello
   «Campo» ha miniature da circa 80 px con nomi troncati; il pannello «Personaggio» mette il riassunto «Tu vs
   Avversario» e un carosello tagliato nello stesso riquadro. «Altre impostazioni» è una riga tratteggiata. In basso
   ci sono «Indietro», il chip, «Riscaldati prima» e «Gioca»: quattro pesi diversi.
8. **MEDIO · Pronto · stato del telefono.** Il chip è rosso perché c'è un errore e ha un bordo rosso, una mezzaluna
   gialla (`inset 5px` su una pillola), un pallino rosso e testo grigio: tre colori per un'informazione neutra,
   ripetuta dalla nota «Telefono da ricollegare…» subito sopra.
9. **MEDIO · Menu · gerarchia.** «GIOCA» compare due volte con peso simile (titolo a sinistra a 38 px, pulsante a
   40 px) e la descrizione della voce è detta due volte. Il marchio usa tre colori (bianco, rosa, sottolineatura
   gialla) più un kicker spaziato da 14 px. Il giallo vince, ma la colonna di sinistra gli fa concorrenza.
10. **MEDIO · Fine partita · colori e annidamento.** Ci sono due pulsanti pieni in concorrenza (rosa «Nuovo
    giocatore», giallo «Gioca ancora» con alone), quattro contenitori uno dentro l'altro (scheda > cornice
    giallo-verde > pannello verde «erba» > cerchio dell'avatar) e circa 10 tinte nella stessa schermata. Le
    descrizioni delle medaglie vanno su tre righe strette da 15 px («33 colpi di / fila in / campo»). «Vince Ada!» è in
    maiuscole e minuscole mentre tutti gli altri titoli sono in maiuscolo.
11. **MEDIO · Collega il telefono.** Le didascalie della figura (7,5 e 10 px dentro l'SVG) sono tagliate a destra
    («…schermo di gioc»). I cinque passi sono pillole grigie uguali, senza un passo corrente evidenziato. «SCANSIONA IL
    QR» sembra un pulsante ma è un'etichetta. Il QR è da circa 210 px con molto vuoto a destra e in basso. Ci sono due
    grigi-blu quasi uguali (`--lb-muted` e `--text-2`).
12. **MEDIO · Guida «Come si gioca».** Il paragrafo grigio da 15 px ripete i tre punti bianchi da 19 px e sta sopra di
    loro: gerarchia rovesciata. La X di chiusura è un cerchio giallo pieno come «›» (avanti), quindi ci sono due azioni
    gialle e la chiusura sembra quella principale. La scheda «TELEFONO SCOLLEGATO», lasciata in vista apposta, sta sotto
    il velo e sporge a metà dalla modale: si legge solo «TELEFONO SC…».
13. **MEDIO · menu e pannelli · superfici traslucide.** Ci sono fondi con opacità 0,45, 0,7, 0,78, 0,82, 0,85, 0,88 e
    0,95 e bianchi da 0,04 a 0,14 per chip e hover, tutti scritti a mano. Sopra la scena sfocata il contrasto cambia
    con ciò che c'è dietro (tribune colorate o cielo), e i bordi a 0,16 quasi spariscono: tessere del menu e righe
    delle opzioni si staccano poco dal fondo.
14. **MEDIO · prestazioni.** I pannelli dell'allenatore (`.coach-kicker`, `-demo`, `-main`, `-lesson`, pulsanti:
    blur 10-14 px) e l'HUD dei minigiochi (12 px) sfocano il canvas 3D vivo a ogni fotogramma. Il B9 ha misurato 59 → 27 fps senza GPU
    per un caso uguale (commento in `natpf-ui.css` §tutorial). Il menu sfoca tutto lo schermo (4 px) e aggiunge due
    gradienti a tutto schermo. Sui primari ci sono aloni con raggio 22-44 px.
15. **MEDIO · codice · strati sovrapposti.** `styles.css` (motore base, 237 hex), poi `natpf.css` («angoli tagliati,
    Bahnschrift»), `natpf-hud.css` (corsivi, angoli tagliati), poi `natpf-round.css` che li annulla con `!important`,
    poi `natpf-ui.css` che ridefinisce di nuovo. Ogni ritocco di colore va fatto in 3-5 posti. È da qui che nascono gli
    scarti tra menu (#e3ff36) e tabellone (#e8ff3a).
16. **BASSO-MEDIO · Opzioni.** A 720p l'ultima riga è tagliata dalla barra in basso, senza sfumatura né segno che la
    pagina scorre. Tra etichetta e controllo ci sono 500-700 px. «Schermo intero» compare due volte nella stessa riga
    con due significati: azione oliva e preferenza «All'avvio», con la didascalia «All'avvio» a 12 px dentro il gruppo.
17. **BASSO-MEDIO · Con chi giochi? · fuori sistema.** Bordi tratteggiati (codice d'invito, «Altre impostazioni») con
    l'aria da zona di trascinamento. «ENTRA ›» è verde acqua e non compare altrove. Il segnaposto del codice ha il
    grigio del browser (#757575, 3,96).
18. **BASSO · 1024×600.** Tutto entra senza scorrere ma al limite: margini di 28 px, nota del telefono a circa 25 px
    dalla barra in basso, tappe e due pulsanti in alto quasi a contatto, carosello con sei volti tagliati.

## Di oggi o di ieri

- **Di ieri** (grafica sportiva e e-sport 2016-2020): corsivo condensato maiuscolo ovunque; giallo neon e rosa acceso
  su blu notte con aloni colorati; sfumature decorative (raggiera, giallo-verde, oro, argento e bronzo metallici);
  etichette spaziate da grafica TV; vetro sfocato su ogni pannello; bordi tratteggiati; angoli tagliati, tolti a
  vista ma ancora nel codice.
- **Già di oggi**, da tenere: forme arrotondate e pillole; icone a tratto; avatar nei cerchi; pagine a tappe con
  indicatore; un solo grande pulsante d'azione giallo per pagina (menu, Pronto); fondo scuro e velato dietro il
  testo; numeri grandi nella fine partita.

## Opportunità per un design più moderno, pulito e leggero

1. **Una sola unità legata all'area** per tutte le pagine, sul modello di `--eu` della fine partita (per esempio
   `min(1cqh, 0,56cqw)`). Il menu crescerebbe con il 1080p e con il ledwall e calerebbe a 1024×600. Basta una scala
   tipografica di 5-6 taglie, con un minimo per qualsiasi testo da leggere di circa 2,6-2,8 cqh (19-20 px a 720p) e il
   testo corrente sui 3,4-3,8 cqh.
2. **Token semantici unici, scritti una volta** sotto `:root[data-edizione="generico"]`: tre superfici (fondo,
   pannello, rialzato), tre testi, accento primario, accento secondario, stati (ok, attesa, errore) e un colore del
   fuoco. Poi alias da `--ink-*`, `--lb-*`, `--hud-*` e `--q-*` verso questi, così le regole esistenti li ereditano
   senza riscrivere i selettori. Hover e premuto con `color-mix()` invece di nuovi rgba scritti a mano. Si passa da
   circa 450 valori a 15-20.
3. **Superfici piene invece del vetro**: pannelli opachi o quasi (≥ 0,94) e nessun `backdrop-filter` sopra il canvas
   vivo. Nel menu basta il fotogramma fermo già scurito con un velo uniforme, al posto di due gradienti incrociati e
   del blur a tutto schermo. Al massimo un'elevazione con un'ombra corta, e nessun alone colorato.
4. **Tipografia a due ruoli**: Barlow per tutto ciò che si legge; Barlow Condensed (cifre tabellari) per titoli,
   numeri e tabellone. Corsivo e maiuscolo solo per 1-2 ruoli (titolo della pagina, numeri grandi, forse la CTA).
   Etichette in semibold normale, oppure in maiuscolo solo sopra i 18 px. Niente più Bahnschrift: stesso aspetto su
   Windows, Android e web.
5. **Un solo modello di stato** per tessere, pillole, campi e personaggi: *scelto* = riempimento con la tinta
   dell'accento e ✓; *fuoco* = anello spesso 3-4 px, staccato, di un colore riservato al fuoco, più un leggero
   ingrandimento; *disattivato* = superficie neutra e testo smorzato ma ≥ 3:1, mai l'opacità sopra il giallo.
6. **Gerarchia del colore**: un solo pulsante pieno per schermata (l'azione), il secondo a contorno, il terzo come
   testo. Il rosso solo per gli errori veri; lo stato del telefono prima della partita neutro, con icona e testo.
7. **Pronto per la partita più arioso**: meno fasce e più grandi, miniature dei campi e volti dei personaggi più grandi
   con nomi interi, riassunto «Tu vs Avversario» separato dal carosello, nota e chip del telefono in un'unica riga di
   stato. Usare lo spazio libero dei 1080p invece della colonna fissa da 1040 px.
8. **Menu principale con una gerarchia sola**: il marchio come titolo, le voci grandi a destra, la descrizione della
   voce in una riga sotto o accanto al pulsante (non un secondo «GIOCA» grande). Marchio in due colori, non tre.
9. **Pannello del telefono e guida**: didascalie in HTML (non dentro l'SVG), QR più grande (è ciò che il telefono
   inquadra: 30-40 cqh), passo corrente evidenziato, chiusura come pulsante neutro e «›» come unico primario. Niente
   pannelli che spuntano a metà da sotto il velo.
10. **Fine partita piatta**: un primario, medaglie piatte con un bordo invece del metallico, nessuna cornice sfumata
    né pannello «erba», al massimo due livelli di contenitore, descrizioni delle medaglie in una o due righe più
    grandi.
11. **Pulizia degli strati per il generico**: un blocco che sovrascrive i token più pochi componenti; nel generico via
    `clip-path`, `skew`, `text-shadow`, gradienti decorativi e bordi tratteggiati. La fiera resta com'è.
12. **Controlli misurabili per ogni proposta**: rifare `misura.mjs` e `contrasto.mjs` con soglie chiare: nessuna
    scritta sotto 2,6 cqh, testo ≥ 4,5:1 (grande ≥ 3:1), fuoco ≥ 3:1 sul suo fondo, 0 `backdrop-filter` sopra il
    canvas. Controllo a 1024×600, 1280×720 e 1920×1080.
