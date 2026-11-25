# Il telefono come racchetta e l'esperienza a due schermi · Tennis Simulator (ONLINE) e NATPF Simulator (FIERA)

B85 · 25/11/2026 · sola lettura sul repository (ramo `natpf-simulator`, ultimo commit `d483f8b`). Qui si guarda **una
cosa sola**: la persona ha in mano un telefono e davanti un computer o un televisore. Che cosa dice ciascuno dei due
schermi, quando, e dove deve guardare la persona in ogni momento. Il lavoro sui colori del B84 (`docs/b84/critica.md`)
non si ripete. Le analisi sorelle di oggi (`flussi.md`, `contenuti.md`, `gerarchia.md`) toccano già il telefono in
alcuni punti (F2, F8, F10, F11, F12, F17, F18, F24, C13, C17, C18, C22, G11): qui si rimanda a loro e si aggiunge solo
quello che manca.

Immagini in `img/telefono/` (computer 1280×720, telefono 390×844, 360×780 e 360×640). Due fogli riassuntivi:

- `img/telefono/foglio-percorso-due-schermi.jpg`: i 12 passi della prima partita online, computer e telefono affiancati;
- `img/telefono/foglio-calibrazione-ed-errori.jpg`: calibrazione con i gesti ed errori, computer e telefono affiancati.

## 0. Come è stato fatto

**Fonti.**

- Codice: `site/tennis/racchetta.html`, `site/js/tennis/racchetta.js`, `phone-screen.js` (la pagina decide una
  schermata alla volta), `link.js`, `link-life.js`, `lingua.js`, `grip-art.js`, `phone-keep.js`, `stand-pairing.js`;
  lato computer `natpf_ui.js` (pannello del telefono, pagina «Collega»), `natpf_lobby.js`, `natpf_ready_go.js`,
  `natpf_phone_racket.js`, `natpf_phone_watch.js`, `natpf_trial.js`, `natpf_prematch.js`, `natpf_tutorial.js`,
  `natpf_split_ui.js`, `natpf_versus_ui.js`, `natpf_kiosk.js`, `index.html`.
- Documenti: `docs/PRODOTTI_FIERA_E_ONLINE.md` (§1 e §3), `docs/PROJECT_MEMORY.md` (presa), `docs/b52/app-android.md`.
- TasteSkill: `b85/taste/regole-gioco.md`, usata come seconda lente (vedi §0.2).

**Prove nel browser (visto).** Tre giri dello script `lavoro-telefono/telefono.mjs` (e `telefono-blocco.mjs`), gioco
generico (senza `NATPF_EDIZIONE`), vite sulla porta 3760, server PeerJS locale sulla 9760, Chromium di Playwright. Il
computer e il telefono sono due pagine vere collegate tra loro: il telefono è la pagina vera `racchetta.html` aperta con
l'indirizzo del QR, in un contesto «mobile» (tocco, user agent Android), con eventi `devicemotion` finti che tengono il
telefono fermo o fanno un gesto. Il percorso è quello di chi gioca: Gioca → Contro l'avversario → Smartphone → QR →
«Attiva i sensori» → tutorial → «Tutto chiaro» → scambi di prova → nome → «Sono pronto» → partita → pausa → fine. Poi:
pannello del telefono, «Calibra con i gesti» fino alla verifica, «Scollega», QR già usato, secondo telefono, telefono
senza sensori, «Gioca con i tocchi», sensori negati. Misure in `lavoro-telefono/misure-run2.json` e
`lavoro-telefono/misure-blocco.json` (per ogni stato: scritte visibili con taglia, comandi con il riquadro, che cosa è
coperto da un velo).

**Che cosa c'è di finto, e come lo tratto.**

1. **Blocco dello schermo.** Chromium senza testa non dà il blocco dello schermo (`navigator.wakeLock`): nel secondo giro
   il telefono mostrava l'avviso rosso «Lo schermo può spegnersi», e quell'avviso **toglie il blocco dei tocchi** in
   partita (`racchetta.js:208`, `alertTap`). Nel terzo giro ho finto un blocco riuscito, come su Chrome per Android:
   è lo stato che vedrà quasi sempre chi gioca. Le schermate con l'avviso restano solo dove servono, con il prefisso
   `senzablocco-`.
2. **Sensori negati alla prima prova.** Il Chromium di qui ha `DeviceMotionEvent.requestPermission` come un iPhone e
   risponde «negato»: il primo giro è finito in «Sensori negati». Le schermate sono tenute come `x-sensori-negati-*`
   (è uno stato vero del telefono).
3. **Avviso «localhost» sul computer.** La pagina «Collega» e il pannello dicono «Il gioco è aperto da questo computer
   (localhost)…» perché il gioco gira in locale: online non c'è. Dove compare, va ignorato.
4. **Non provato**: telefono vero, iPhone, fotocamera che legge il QR, vibrazione, distanza dal televisore, app Android.
   Dove scrivo «dedotto» è letto dal codice o calcolato, non visto.

### 0.1 Le domande della lente TasteSkill per questo pezzo

`regole-gioco.md` §1.2 dà già la domanda della pagina del telefono: **«Il mio telefono è pronto?»**. Qui aggiungo le
domande dei singoli momenti e le uso come metro in tutto il documento:

| Momento | Domanda di chi gioca | Dove dovrebbe guardare |
|---|---|---|
| QR | «Come collego il telefono?» | computer (QR), poi telefono |
| Collegato | «Che cosa tocco adesso?» | telefono |
| Tutorial | «Come tengo il telefono e come colpisco?» | computer |
| Scambi di prova | «Devo colpire adesso? Quanto manca?» | computer, telefono in mano come racchetta |
| Pagina Pronto | «Come faccio partire la partita?» | uno solo dei due, chiaro quale |
| Partita | «Chi serve e come va?» | computer, telefono girato verso il computer |
| Pausa, fine | «Come riprendo? Come rigioco?» | il dispositivo che ho in mano |
| Errore | «Che cosa è successo e che cosa faccio?» | dove c'è il problema, con il rimedio |

### 0.2 Regole TasteSkill usate

- §1.2 «la cosa più grande risponde alla domanda»;
- §1.3 «un ritrovato per schermata, una volta sola»;
- §1.4 «il compito più frequente a un tocco» (qui: il dispositivo che si ha in mano);
- §1.6 «la prova accanto alla risposta: lo stato del telefono con motivo e rimedio»;
- §1.8 «una parola per una cosa»;
- §1.9 «stati onesti: l'errore nel blocco che fallisce, una frase e un pulsante che fa quella cosa»;
- §3 avvisi doppi, rosso per uno stato normale;
- §4 soglie del telefono: testo 16 px (minimo 13), bersagli 44 px (48 per l'azione principale), ≤ 6 taglie.

## 1. In breve

1. **In partita il telefono non è un'interfaccia.** La presa insegnata mette lo schermo del telefono verso il televisore
   («lo schermo guarda lo schermo di gioco», `grip-art.js:99`). In più, da quando parte il conto il telefono è coperto da
   un velo opaco «Telefono 1 · Gioca!» (`61-in-partita`). Esiti, istruzioni del servizio e «Salta ›» continuano ad
   arrivare, ma finiscono **sotto** il velo. Visto: dopo un punto perso la pagina scrive «Punto avversario · Fuori» sotto
   il velo (`misure-blocco.json`, `puntoSottoIlBlocco`).
2. **Le azioni di controllo stanno sul dispositivo che non si ha in mano.** Pausa, «Riprendi», «Rivincita», «Gioca» e
   «Conferma la racchetta» si fanno solo con il mouse. Il telefono, che chi gioca tiene in mano a 2-3 m, non può mettere
   in pausa né rigiocare (`63-pausa`, `65-fine-partita`). Durante la pausa il velo dice ancora «Gioca!».
3. **Sulla pagina Pronto ci sono due avvii e tre istruzioni nello stesso momento.** Il computer scrive «Scegli la
   partita e premi «Gioca»» e ha «Gioca ›» acceso. La pillola dice «Telefono: scrive il nome». Il telefono chiede il
   nome e poi «Sono pronto» (`56-nome`, `58-sono-pronto`). Nessuno dice quale dei due avvii conta.
4. **I rimandi tra i due schermi spesso puntano a vuoto.** Alcuni esempi visti:
   - «Guarda il computer: il personaggio ripete il tuo gesto», ma sul computer il campo è coperto dal pannello (`29`);
   - «Fai i gesti che chiede il telefono», ma il telefono è girato verso il televisore (`28`);
   - «Telefono di nuovo pronto» sul computer e «Aspetta» con «Salta ›» sul telefono (`53`).
5. **Lo stesso momento ha nomi diversi sui due schermi.** Gli scambi di prova sono «Prima qualche scambio di prova» sul
   computer, «Allenamento tra» e poi «Allenati un po'!» sul telefono (`54`, `55`). Il pannello si chiama «Collega il
   telefono» anche quando il telefono è collegato e si sta calibrando (`27`-`29`).
6. **La pagina del telefono mette lo stato in grande e l'azione in piccolo.** La scritta più grande è «Collegato»,
   «Pronto» o «Partita»: dice lo stato, non che cosa fare. Le taglie sono 7 per schermata. I bersagli IT/EN sono
   42×36 px. «Ricalibra · Ricollega · Scollega» stanno 10 px sotto «Sono pronto» (`58`).
7. **Gli errori danno un pulsante che non fa quello che dice il testo.** Due esempi visti:
   - «Partita non trovata… Inquadra di nuovo il codice QR» con un grande «Riprova» giallo (`03`);
   - «Sensori negati… ricarica la pagina» con «Attiva i sensori» come azione piena (`38`).
   Dopo «Scollega» i due schermi danno tre rimedi diversi (`32`).
8. **Il QR resta di 200 px a 1280×720 e a 1920×1080.** Nella prova codifica 53 moduli. Su un televisore da 55" vuol dire circa
   13 cm: dal divano non si legge (dedotto, §6 T11).
9. **Il telefono non mostra mai la presa** nel percorso normale (calibrazione «Giocando»). La presa si spiega solo sul
   computer, e in modi che si contraddicono nella stessa scheda: «schermo verso lo schermo di gioco» e «schermo verso
   l'interno» (`51-tutorial-pc`).
10. **Che cosa funziona** e va tenuto (§7). La pagina «Collega» del computer segue il telefono passo per passo. La pagina
    del telefono mostra una schermata alla volta. «Sono pronto», il nome con «Salta» e la mano con la conferma sono
    fatti bene. Il telefono si ricollega da solo.

## 2. Gli stati della pagina del telefono

`phone-screen.js:26-33` sceglie **una** schermata tra sei: `link` (collegamento), `error` (sensori), `enable` («Attiva i
sensori»), `tutorial`, `cal` (calibrazione), `ready` («Pronto»). Dentro `ready` cambiano anello e scritte secondo la fase
mandata dal computer (menu, servizio, gioco, pausa, fine) e le offerte (nome, «Sono pronto», «Salta ›», rivincita).
Sopra tutto possono stare il velo del blocco (partita), il velo «Tocca lo schermo per riprendere» (schermo riacceso) e
l'avviso dei sensori o dello schermo.

Misure a 390×844 (`misure-*.json`). «Taglie» = taglie di testo diverse in vista. «Più grande» = la scritta più grande.

| Stato | Come si arriva | Più grande | Azione piena | Taglie | Parole | Schermata |
|---|---|---|---|---|---|---|
| Senza QR | pagina aperta a mano | «Nessuna partita» 30 px | nessuna | 4 | 11 | `01-senza-qr-*` |
| Collegamento | appena inquadrato il QR | «Collegamento…» 30 px | nessuna | 4 | 10 | `02-collegamento-*` |
| QR di una partita che non c'è | computer chiuso o ricaricato | «Partita non trovata» 30 px | «Riprova» 358×57 | 5 | 23 | `03-partita-non-trovata-*` |
| QR già usato | stesso QR una seconda volta | «Non collegato» 30 px | «Riprova» | 5 | 17 | `33-qr-gia-usato-*` |
| Secondo telefono | un altro telefono è collegato | «Non collegato» 30 px | «Riprova» | 5 | 13 | `35-secondo-telefono-*` |
| Collegato | dopo il QR | «Collegato» 30 px | «Attiva i sensori» 358×57 | 7 | 32 | `06-attiva-sensori-*` |
| Opzioni aperte | tocco su «Opzioni» | «Collegato» | «Attiva i sensori» | 7 | 47 | `07-opzioni-aperte-*` |
| Mano: conferma | un tocco su «Sinistra» | «Collegato» | «Attiva i sensori» | 7 | 35 | `08-mano-conferma-*` |
| Inglese | tocco su «EN» | «Connected» | «Turn on the sensors» | 7 | 34 | `09-inglese-*` |
| Ruotato | telefono in orizzontale | «Collegato» | avviso «Il telefono si è girato» sopra i comandi | — | — | `10-ruotato-tel844x390.jpg` |
| Sensori negati | permesso rifiutato (iPhone) | «Sensori negati» 30 px, anello rosso | «Attiva i sensori» | 7 | 39 | `38-sensori-negati-*`, `x-sensori-negati-*` |
| Sensori non disponibili | nessun dato dai sensori in 1,5 s | «Sensori non disponibili» | «Attiva i sensori» | 7 | 41 | `34-sensori-non-disponibili-*` |
| Tutorial | il computer apre il tutorial | «Guarda lo schermo» 30 px | «Tutto chiaro, ho capito» 358×65 in alto | 7 | 47 | `51-tutorial-*`, `52-tutorial-scheda2-*` |
| Pausa prima degli scambi | subito dopo «Tutto chiaro» | «Aspetta» | «Salta ›» (contorno) | 6 | 21 | `53-dopo-tutorial-1s-*` |
| Conto degli scambi | 3-2-1 | «3» 64 px + «Allenamento tra» | «Salta ›» | 7 | 21 | `54-dopo-tutorial-3s-*` |
| Scambi di prova | in campo | «Telefono 1» 27 px (velo) | nessuna: «Salta ›» coperto | 3 | 5 | `55-scambi-di-prova-*` |
| Nome | pagina Pronto | «Come ti chiami?» 28 px | «Conferma» 326×81 | 7 | 28 | `56-nome-*`, `57-nome-vuoto-*` |
| Sono pronto | dopo il nome | «Partita» 30 px | «Sono pronto» 358×81 | 7 | 24 | `58-sono-pronto-*` |
| Conto della partita | dopo «Sono pronto» | «2» 64 px + «Si gioca tra» | nessuna | 7 | 20 | `59-dopo-sono-pronto-*` |
| In partita | servizio, scambio | «Telefono 1» (velo) | nessuna | 3 | 5 | `61-in-partita-*`, `62-punto-avversario-*` |
| Pausa del computer | Esc o ❚❚ sul computer | «Telefono 1 · Gioca!» (velo) | nessuna | 3 | 5 | `63-pausa-*`, `64-pausa-telefono-*` |
| Fine partita | partita finita | «Pronto» 30 px | nessuna (solo Ricalibra, Ricollega, Scollega) | 6 | 16 | `65-fine-partita-*` |
| Calibrazione con i gesti | pannello → «Calibra con i gesti» | «Dritto ←» + freccia 64 px | «Salta la calibrazione» (contorno) | 7 | 46 | `27-cal-impugna-*`, `28-cal-prova-*` |
| Verifica | gesti riconosciuti | «Prova un colpetto» | nessuna sul telefono | 6 | 40 | `29-cal-verifica-*`, `30-cal-colpetto-*` |
| Scollegato | «Scollega» sul telefono | «Scollegato» | nessuna | 4 | 15 | `32-scollegato-*` |
| Gioca con i tocchi | «Gioca con i tocchi» | «Pronto» | «Colpisci» | 7 | 40 | `36-tocchi-*` |

Stati letti dal codice e non fotografati (dedotto):

- **«Connessione persa»** con il motivo della rete e «Riprovo da solo tra poco». Via internet si arrende dopo 10
  tentativi e mostra «Tocca «Riprova»» (`racchetta.js:542`, `link-life.js:28`, `link.js:67-75`).
- **Velo «Tocca lo schermo per riprendere»** quando lo schermo si riaccende (`racchetta.html:248`, `phone-screen.js`
  `veilText`).
- **Avviso «Sensori fermi · Riattiva i sensori»** e poi «Ricarica la pagina» (`racchetta.js:1069-1077`).
- **Rivincita** (solo nello stesso schermo): «Partita finita · Tocca «Rivincita»», poi «Aspetto Giulia…»
  (`phone-screen.js` `rematchView`).
- **Pausa per il telefono dell'altro giocatore** (stesso schermo): «Partita in pausa: aspetto il telefono di…»
  (`natpf_phone_watch.js:198`).
- **Telefono dello stand** (FIERA): numero grande del posto, «staff: tieni premuto 3 s» e, tra un visitatore e l'altro,
  «Dai il telefono al prossimo giocatore» (`racchetta.html:160`, `phone-screen.js:197-206`).
- **Presa orizzontale**, con l'indicatore del piatto: nel codice ma spenta (`racchetta.js:62`, `ALLOW_FLAT = false`).

## 3. Il flusso a due schermi, passo per passo

Percorso visto: prima partita online contro l'avversario con il telefono (foglio
`img/telefono/foglio-percorso-due-schermi.jpg`). Per ogni passo: che cosa dice il computer, che cosa dice il telefono,
dove deve guardare la persona e se qualcuno glielo dice.

| # | Computer | Telefono | Dove guardare | Glielo dice qualcuno? | Coordinati? |
|---|---|---|---|---|---|
| 1 | «Collega il telefono», QR 200×200, passo 1 acceso «Inquadra il QR» (`04-pc-collega-pc`) | fotocamera del telefono (fuori dal gioco) | computer, poi telefono | sì, passo 1 | sì |
| 2 | QR sostituito da una spunta verde su un riquadro bianco di circa 220×220 (la cosa più grande); passo 2 acceso «Tocca «Attiva i sensori»» (`06-attiva-sensori-pc`) | «Collegato» grande; sotto, piccolo, «Tocca «Attiva i sensori»: il telefono diventa la racchetta.»; mano, lingua, pulsante giallo | telefono | sì, su tutti e due: la stessa frase due volte | sì, ma la cosa più grande del computer è una spunta |
| 3 | tutorial a schede sopra il campo: «Presa a racchetta», foto, «quando vuoi tocca «Tutto chiaro» sul telefono (o la X)» (`51-tutorial-pc`). Dietro, nascosto: «Telefono in pausa · Telefono non pronto: finisci la calibrazione» | «Guarda lo schermo», «Tutto chiaro, ho capito» in alto, frecce ‹ › in basso, «Scheda 1 di 5 · Presa a racchetta» (`51-tutorial-tel390x844`) | computer, poi telefono per chiudere | sì | sì: le frecce del telefono sfogliano le schede del computer |
| 4 | riquadro «Telefono di nuovo pronto · Si riprende tra 3…» sopra il campo (`53-dopo-tutorial-1s-pc`) | «Aspetta · Partita ferma sul computer: il conto riprende dopo.», con «Salta ›» e Ricalibra, Ricollega, Scollega | computer | sì | **no**: il computer dice «di nuovo pronto» di un telefono che per chi gioca non è mai stato «non pronto»; il telefono dice «Aspetta» e offre «Salta ›» senza dire che cosa salta |
| 5 | «Preparati · Prima qualche scambio di prova · 3 · Palle facili dal lanciapalle: colpiscile, il gioco impara il tuo colpo» (`54-dopo-tutorial-3s-pc`) | «3 / Allenamento tra / Tieni il telefono come in partita.» (`54-…-tel`) | computer, telefono in mano | sì | in parte: stesso conto, parole diverse («scambio di prova» e «allenamento»), e sul telefono il numero viene prima della frase («3 Allenamento tra») |
| 6 | «Scambi di prova · Colpisci la palla · Il gioco impara il tuo colpo · poi scegli la partita», banner «ALLENATI UN PO'!», «Salta ›» piccolo in alto a destra (`55-scambi-di-prova-pc`) | velo «Telefono 1 · Gioca!»; «Salta ›» offerto dal computer ma coperto (`55-…-tel`; `misure-blocco.json`: `#next` «coperto») | computer | sì | in parte: il telefono non mostra né il conto delle palle né «Salta ›» |
| 7 | «Pronto per la partita», nota «Il gioco impara dai tuoi primi colpi · Scegli la partita e premi «Gioca»», «Gioca ›» giallo acceso, pillola «Telefono: scrive il nome» (`56-nome-pc`) | «Come ti chiami?», campo, «Conferma» 326×81, «Salta» in alto a destra | **non detto**: il computer dice «premi Gioca», il telefono chiede il nome | due risposte opposte | **no** |
| 8 | stessa pagina, pillola «Telefono: tocca «Sono pronto»», «Gioca ›» acceso (`58-sono-pronto-pc`) | «Partita · Quando sei pronto tocca «Sono pronto»: la partita parte da sola.», «Sono pronto» 358×81 | non detto | due avvii | **no**: due pulsanti principali su due dispositivi |
| 9 | «Preparati · La partita sta per cominciare · 2 · Batti sempre tu: lancia la palla e colpisci» (`59-dopo-sono-pronto-pc`) | «2 / Si gioca tra / Tieni il telefono come in partita.» | computer | sì | sì |
| 10 | campo, «Al servizio» con l'icona del telefono sopra il giocatore (`61-in-partita-pc`) | velo «Telefono 1 · Gioca!»; sotto, coperto, «Al servizio · Alza il telefono (o tocca lo schermo): lanci la palla…» | computer | il computer sì (icona del telefono) | il telefono è muto; la sola istruzione del servizio sul telefono è coperta |
| 11 | pausa (Esc o ❚❚), «Riprendi ›» (`63-pausa-pc`) | velo «Telefono 1 · Gioca!» (la fase resta «gioco»: `phoneGamePhase` non conosce la pausa del menu, `natpf_phone_racket.js:394-406`) | computer | — | **no**: in pausa il telefono dice «Gioca!» |
| 12 | «Bella sfida, Ada!», «Menu · Nuovo giocatore · Rivincita» (`65-fine-partita-pc`) | «Pronto · Partita finita: guarda il computer.», solo Ricalibra, Ricollega, Scollega | computer, poi il mouse | sì | sì, ma il telefono non sa fare la cosa più probabile (rivincita) |

**Conti.**

- **Azioni**: 9 prima della prima palla, più il tasto dell'intro (qui saltata con `?intro=0`).
  - Sul computer 3: Gioca, Contro l'avversario, Smartphone.
  - Sul telefono 6: inquadrare il QR, aprire il link, Attiva i sensori, Tutto chiaro, Conferma (o Salta) del nome,
    Sono pronto.
  - `flussi.md` conta anche 9 azioni, ma con il tasto dell'intro e con il «Gioca» del computer al posto di nome e
    «Sono pronto»: lo stesso traguardo si raggiunge per due strade diverse (T3).
- **Cambi di sguardo** tra i due schermi: 6 prima della prima palla.
  - computer (menu) → telefono (link, Attiva) → computer (tutorial) → telefono (Tutto chiaro) → computer (scambi) →
    telefono (nome, Sono pronto) → computer (partita).
  - Il compito di ogni passo è su un solo schermo; quello che manca è la frase che dice di girarsi. Dopo «Tutto chiaro»
    il telefono dice «Aspetta»; dopo «Sono pronto» dice «Si gioca tra». Nessuno dei due dice «adesso guarda il
    televisore».

### 3.1 Le 5 tappe «Collega · Impugna · Prova · Verifica · Pronto»

Esistono **solo nel pannello del telefono del computer** (`index.html:1041-1043`, `natpf_ui.js:74` e `:974-986`). Non sono
nella pagina «Collega» (3 passi diversi: Inquadra, Tocca, Tieni), non sono sul telefono, e nel percorso normale online
non si vedono mai. Con la calibrazione «Giocando», fissa nel gioco generico, le tappe 2-4 non esistono: il pannello va
da «1 · Collega» a «5 · Pronto · 1 ms» (`64-pausa-telefono-pc`). Si vedono intere solo
scegliendo «Calibra con i gesti» dal pannello (`27`-`31`):

| Tappa | Computer (pannello) | Telefono | Visto |
|---|---|---|---|
| 2 Impugna | «Tieni fermo il telefono. Disteso nel palmo come un manico, cima in avanti.», figura di lato e di fronte; la cosa più grande è il riquadro bianco con la spunta (QR già usato) | è già al gesto: «Dritto ← · Ora: un colpo naturale verso sinistra… Gesto 1 di 2» | `27-cal-impugna-*` |
| 3 Prova | «Fai i gesti che chiede il telefono: un colpetto a sinistra o a destra, poi fermati.» | «Dritto ←», freccia gialla 64 px, «Gioca con i tocchi», «Salta la calibrazione» | `28-cal-prova-*` |
| 4 Verifica | «Gesti riconosciuti! Prova un colpetto libero…», 6 pulsanti, «Conferma la racchetta» spento | «Prova un colpetto · Guarda il computer: il personaggio ripete il tuo gesto.» | `29-cal-verifica-*` |
| 5 Pronto | «Racchetta pronta ✓ · Colpisci quando la palla arriva…», tag «Pronto · 1 ms» | «Pronto · …» | `31-cal-confermata-*` |

I due schermi non sono allineati:

- il computer dice «2 · Impugna» mentre il telefono è già al gesto 1;
- il computer mostra le tappe e non il gesto chiesto;
- il telefono mostra il gesto («Gesto 1 di 2») e non le tappe.

## 4. Le alternative

### 4.1 Webcam (ONLINE e FIERA)

Visto solo lo stato senza webcam (`img/flussi/g-04-collega-webcam.jpg`); il resto è dedotto da `natpf_ui.js:447-468` e
`natpf_webcam_watch.js:31-51`.

- **Attivazione**: «Accendi la webcam» sulla pagina «Collega», con «Movimento: Automatico · Segui il corpo».
- **Inquadratura**: frase di stato accanto all'anteprima: «Mettiti tra 1 e 4 m: mano, polso e avambraccio ben
  visibili», poi «Mano vista ✓ sei pronto». La pagina va avanti da sola quando vede la mano (`natpf_lobby.js:126-128`).
- **Avvisi in campo**: «Non vedo la mano che colpisce…», «La webcam non manda più immagini…», «La webcam è spenta:
  riaccendila dal pannello della racchetta (Gioca → Racchetta → Webcam)». Il percorso citato non corrisponde ai nomi
  delle pagine: la pagina si chiama «Con cosa giochi?» e la tappa «Racchetta».
- **Dove si rompe**:
  - senza webcam o con il permesso negato non si va avanti (F4 di `flussi.md`);
  - chi gioca con la webcam non vede mai una prova prima della partita (F5);
  - il testo dell'errore «Webcam occupata» dice «Per registrarti usa la registrazione della diagnostica»: è una frase
    da sviluppatore nell'edizione online (`natpf_webcam_watch.js:35`).
- **Telefono e webcam**: il passaggio è un link in fondo alla pagina, «Senza telefono? Usa la webcam» o «Hai il
  telefono? Usalo come racchetta» (`natpf_lobby.js:734`).

### 4.2 Mouse e tastiera

Nascosti online: compaiono solo scrivendo «natpf» nel menu (F4 di `flussi.md`). Quando ci sono, il telefono non
c'entra. Nessun problema nuovo da aggiungere qui.

### 4.3 Due telefoni sullo stesso schermo (ONLINE e FIERA)

Visto da `flussi.md` (`img/flussi/stesso-*`). Dal punto di vista dei due schermi:

- La pagina «Collega i due telefoni» ha due QR da 150×150 (`contenuti.md` 2.5). Ogni telefono fa da solo lo stesso
  percorso: link, «Attiva i sensori», tutorial.
- **I due tutorial coprono la pagina dei QR.** Si aprono come due finestre sopra le due metà (`stesso-10`). Il secondo
  giocatore ha il suo QR sotto il tutorial del primo; in `stesso-13` la finestra del Player 2 copre la scheda del
  Player 2.
- Le parole si contraddicono:
  - la scheda del Player 1 dice «Pronto ✓ · Si calibra giocando»;
  - il tutorial dice «poi si calibra» (`natpf_tutorial.js:91`);
  - la riga in fondo dice «Ognuno segue i passi sul suo telefono».
- **Qui, e solo qui, il telefono fa la rivincita.** «Rivincita» compare sul telefono e la partita riparte quando l'hanno
  chiesta tutti e due (`phone-screen.js` `rematchView`). Contro l'avversario, con un telefono solo, la rivincita si fa
  solo con il mouse (§3 passo 12): lo stesso telefono si comporta in due modi.
- **Lingua**: ogni metà nella lingua del suo telefono. I testi a tutta larghezza sono in inglese solo se tutti e due
  hanno scelto EN (`natpf_lang.js:6-12`).

### 4.4 Telefono nella sfida in rete (ONLINE)

Visto da `flussi.md` (`img/flussi/1v1-16`, `1v1-18`, `1v1-22`).

- Il Player 2 non passa dalla pagina «Collega»: dal foglio «Sei il Player 2», «Collega il telefono ›» apre il
  **pannello a 5 tappe** (`1v1-18`). Stesso telefono, due modelli di collegamento secondo il ruolo (F11 e F17 di
  `flussi.md`).
- Il foglio del Player 2 dice «Collegato ✓ Collega il telefono: lo calibri in campo con il lanciapalle, poi sei
  pronto» (`1v1-16`). «Lanciapalle» compare solo qui e nel conto degli scambi di prova.
- Chi apre l'invito sul telefono riceve un avviso giusto: «Stai aprendo l'invito sul telefono: la partita si gioca dal
  computer… il telefono ti servirà dopo, come racchetta» (`natpf_versus_ui.js:221-223`). L'avviso c'è solo per l'invito,
  non per il link del gioco (F18 di `flussi.md`).

### 4.5 App Android dello stand (solo FIERA, dal codice e da `docs/b52/app-android.md`)

- L'app apre **la stessa pagina** del telefono in una WebView. Si fissa da sola («Fissa app»), tiene acceso lo schermo
  e riapre l'ultimo collegamento. Ha un lettore QR suo: da Android 12 i link della fotocamera vanno sempre al browser
  (`b52` §1).
- Per il visitatore la pagina è quella del telefono dello stand: numero grande del posto, nome, «Sono pronto», velo in
  partita. Sotto il numero c'è una riga per lo staff, «dello stand · staff: tieni premuto 3 s» (`racchetta.html:160`,
  12 px): un'istruzione dello staff nella vista del visitatore.
- **Non provata su un telefono vero** in nessuna versione (`b52` §4, §5, §6).

## 5. Gerarchia e misure della pagina del telefono

### 5.1 Tre giri TasteSkill

```
GIRO 1 · telefono «Collegato» · 390×844 (06-attiva-sensori-tel390x844)
Visto in un secondo: un cerchio con «Collegato», poi un pulsante giallo in basso.
Domanda della schermata: «Che cosa tocco adesso?» · Risponde la cosa più grande? no: la più grande è lo stato
  («Collegato», 30 px, nel cerchio da 250 px); l'azione è un pulsante da 19 px, 689 px più in basso.
Compito più frequente: «Attiva i sensori» · passi: 1 (bene, e nella zona del pollice).
Volto / elemento solo nostro: nessuno; il cerchio è generico, la presa non c'è.
Tre problemi:
1. Il cerchio occupa 250×250 px (30 % dell'altezza) per una parola di stato; la frase che dice che cosa fare è 17 px
   grigia. Correzione: l'istruzione nel posto del cerchio, il cerchio come prova dello stato.
2. Due selettori della lingua nella stessa vista (IT|EN in alto, «Italiano · English» sotto la mano) e la mano già
   chiesta sul computer (g-03). Correzione: una lingua, la mano solo dove si sceglie la prima volta.
3. «Gioca con i tocchi» e «Opzioni» alti 39 px, IT/EN 42×36: sotto i 44 px. A 360×640 la barra diventa «Collegato al
   comput…».
```

```
GIRO 2 · telefono «Sono pronto» · 390×844 (58-sono-pronto-tel390x844)
Visto in un secondo: «Partita» nel cerchio, «Sono pronto» giallo e grande.
Domanda: «Come faccio partire la partita?» · Risponde la cosa più grande? quasi: «Sono pronto» (27 px, 358×81) è
  l'azione; ma «Partita» (30 px) è più grande e non vuol dire niente.
Compito più frequente: «Sono pronto» · passi: 1.
Tre problemi:
1. Ricalibra, Ricollega e Scollega a 10 px sotto «Sono pronto» (691+81=772, poi 782), nella zona del pollice. «Scollega»
   non chiede conferma (`racchetta.js:1002-1014`).
2. Il computer, nello stesso momento, dice «premi «Gioca»» (58-sono-pronto-pc): il telefono non sa che c'è un altro
   avvio, il computer lo sa solo dalla pillola.
3. «Partita» al posto di una risposta: chi gioca vorrebbe leggere contro chi, dove (campo) e con che livello, cioè le
   scelte della pagina del computer che il telefono non mostra.
```

```
GIRO 3 · telefono in partita · 390×844 (61-in-partita-tel390x844)
Visto in un secondo: fondo nero, «Telefono 1», «Gioca!».
Domanda: «Chi serve e come va?» · Risponde? no, e non può: lo schermo guarda il televisore (presa).
Compito più frequente: colpire (gesto) e, ogni tanto, mettere in pausa · passi per la pausa dal telefono: impossibile.
Tre problemi:
1. «Telefono 1» per una persona sola online: è il nome del posto dello stand, non di chi gioca (che si chiama Ada).
2. Sotto il velo la pagina continua a scrivere esiti e istruzioni («Punto avversario · Fuori», «Alza il telefono…»):
   lavoro che nessuno vede.
3. Nessun comando: né pausa, né «Riprendi»; durante la pausa il velo dice ancora «Gioca!».
```

### 5.2 Misure trasversali

| Misura | Valore | Soglia TasteSkill (§4) | Prova |
|---|---|---|---|
| Taglie di testo per schermata | 7 in quasi tutti gli stati (30, 19, 17, 16, 15, 14, 12,5) | ≤ 6 | `misure-run2.json`, `misure-blocco.json` |
| Testo più piccolo | 12,5 px (ritardo «66 ms» nella barra, «Bastano due colpetti…» nelle opzioni) | minimo 13 | idem |
| Testo sotto 16 px | barra «Collegato al computer» 15, IT/EN 14, «Gioca con i tocchi» 15, «Opzioni» 15, «Mancino? Tocca di nuovo» 14, colpi della modalità tocchi 14 | testo 16 | idem |
| Bersagli sotto 44 px | IT 42×36, EN 42×36, «Gioca con i tocchi» 358×39, «Opzioni» 358×39, casella «solo mentre tengo premuto» 13×13, cursore dell'intensità 36 px | 44 (48 per l'azione) | idem |
| Azione principale | «Attiva i sensori» 358×57, «Sono pronto» 358×81, «Conferma» 326×81, «Tutto chiaro» 358×65 | ≥ 48 | bene |
| Distanza tra azione e azioni rare | 10 px tra «Sono pronto» e Ricalibra/Ricollega/Scollega; 10 px tra «Salta ›» e la stessa fila | — | `58`, `53`, `54` |
| A 360×640 | cerchio 170 px, «Collegato» 19 px (più piccolo del pulsante), barra tagliata «Collegato al comput…» | niente «…» | `06-attiva-sensori-tel360x640.jpg` |
| Parole in vista | da 5 (velo) a 47 (tutorial, opzioni aperte) | — | idem |

Il primo principio della pagina regge: **una schermata alla volta**, `phone-screen.js:1-4`, nato dal difetto di
«Tutto chiaro» sopra «Pronto». Le misure dicono che dentro ogni schermata la gerarchia si è persa: il cerchio di stato
è sempre la cosa più grande, anche quando la domanda è «che cosa tocco?».

## 6. Problemi (sigle T)

Ogni problema dice per quale prodotto vale (FIERA, ONLINE, ENTRAMBI), la gravità, dove, la prova e la causa
strutturale. «Visto» = schermata o misura; «dedotto» = codice o calcolo.

### T1 · In partita il telefono è cieco e muto, ma la pagina continua a parlare sotto il velo · ENTRAMBI · alta

- **Dove**: dal conto della partita alla fine; anche durante gli scambi di prova.
- **Prova**:
  - visto `61-in-partita-tel390x844`, `62-punto-avversario-tel390x844`, `55-scambi-di-prova-tel390x844`: velo opaco
    `#081022` a tutto schermo con «Telefono 1 · Gioca!»;
  - visto `misure-blocco.json` → `puntoSottoIlBlocco`: sotto il velo la pagina ha scritto `big` «Punto avversario»,
    `sub` «Fuori», con il cerchio rosso; `61`: sotto il velo «Al servizio · Alza il telefono (o tocca lo schermo):
    lanci la palla. Poi colpisci quando è in alto.»;
  - codice: la presa insegnata vuole lo schermo verso il televisore (`grip-art.js:99`, «lo schermo guarda lo schermo
    di gioco»); il velo (`racchetta.html:97-102`, `racchetta.js:204-232`) è chiesto dal computer in campo
    (`natpf_phone_racket.js:409-411`, `:1425-1439`); esiti e conto continuano ad arrivare (`phone-screen.js`
    `eventFlash`, `countFlash`).
  - Online il velo è acceso di base: `natpf_kiosk.js:106`, `touchLockEnabled = !this.stand || …`. Nel registro dei
    prodotti la riga «telefono bloccato in partita (B51)» dice per l'online «da decidere»
    (`docs/PRODOTTI_FIERA_E_ONLINE.md` §1).
- **Causa**: la pagina è nata come pannello da leggere: anello, esiti «come sul grande schermo» (B18), istruzioni del
  servizio. Poi due decisioni l'hanno resa invisibile in partita, senza che si decidesse che cosa deve fare il telefono
  quando non si guarda:
  - la presa a racchetta (B17.1, 09/11, decisione dell'utente);
  - il blocco dei tocchi (B51, per la fiera).
  Resta un canale di testo che nessuno vede. Il solo canale vero, la vibrazione (`buzz`), non è progettato come tale: per
  esempio non dice «al servizio».
- **Per chi riprogetta**: in partita il telefono va pensato come un oggetto in tasca (vibrazione, suono, al massimo un
  colore), e ogni istruzione deve stare sul computer.

### T2 · Pausa, ripresa, rivincita e avvio stanno sul dispositivo che non si ha in mano · ONLINE · alta

- **Dove**: partita, pausa, fine partita, pagina Pronto, verifica della calibrazione.
- **Prova**:
  - visto `63-pausa-pc` + `63-pausa-tel390x844`: la pausa si apre solo con Esc o ❚❚ sul computer. Il telefono resta su
    «Telefono 1 · Gioca!»: la fase mandata al telefono resta «gioco», perché `phoneGamePhase`
    (`natpf_phone_racket.js:394-406`) non conosce la pausa del menu. «Riprendi ›» è solo sul computer;
  - visto `65-fine-partita-*`: «Rivincita», «Nuovo giocatore» e «Menu» solo sul computer. Il telefono dice «Partita
    finita: guarda il computer». Nello stesso schermo invece il telefono offre «Rivincita» (§4.3);
  - visto `29-cal-verifica-pc`: «Conferma la racchetta» solo sul computer, mentre il telefono è la racchetta;
  - codice: dentro il velo ci sono solo la lingua e, per lo stand, «Sblocca» (`racchetta.html:243-247`).
- **Causa**: il modello della fiera (B41, B51): uno staff al mouse e un visitatore con il telefono bloccato perché non
  esca dalla pagina. Online la stessa persona fa le due parti. Deve tornare al mouse per ogni pausa e ogni rivincita,
  o la pausa non c'è. TasteSkill §1.4 («il compito più frequente a un tocco»): il tocco deve essere sul dispositivo in
  mano.

### T3 · Pagina Pronto: due avvii su due dispositivi e tre istruzioni nello stesso momento · ONLINE · alta

- **Dove**: «Pronto per la partita» con il telefono.
- **Prova**:
  - visto `56-nome-pc`: nota «Scegli la partita e premi «Gioca»», «Gioca ›» giallo acceso, pillola «Telefono: scrive il
    nome»;
  - visto `56-nome-tel390x844`: «Come ti chiami?»;
  - visto `58-sono-pronto-pc` e `-tel`: «Gioca ›» acceso sul computer, «Sono pronto» 358×81 sul telefono;
  - «Gioca» sul computer salta il nome senza dirlo: il percorso di `flussi.md` (a) è passato così;
  - codice: `natpf_ready_go.js:7-10`, «Gioca» sul computer resta per lo staff.
- **Causa**: «Sono pronto» viene dalla fiera (B41.6, richiesta del 13/11: lo staff al computer, il visitatore al
  telefono) ed è acceso anche online, dove lo staff non c'è. Non si è deciso quale dispositivo conduce in questa pagina.
  TasteSkill §1.3: un fatto, un posto.

### T4 · I rimandi tra i due schermi puntano a cose che non si vedono · ENTRAMBI · alta

- **Dove**: tutorial, dopo il tutorial, calibrazione con i gesti, pannello del telefono.
- **Prova** (tutto visto):
  - `29-cal-verifica`: il telefono dice «Guarda il computer: il personaggio ripete il tuo gesto», ma il computer ha il
    pannello sopra il campo e il personaggio è sfocato dietro;
  - `28-cal-prova`: il computer dice «Fai i gesti che chiede il telefono», ma la presa vuole lo schermo del telefono
    verso il televisore, quindi per leggere «Dritto ←» bisogna girare il telefono e lasciare la presa;
  - `53-dopo-tutorial-1s`: il computer dice «Telefono di nuovo pronto · Si riprende tra 3…» a chi non ha mai visto un
    telefono «non pronto» (l'avviso era nascosto dietro il tutorial, `51-tutorial-pc`, «Telefono in pausa · Telefono non
    pronto: finisci la calibrazione»). Il telefono dice «Aspetta · Partita ferma sul computer: il conto riprende dopo.»
    e offre «Salta ›» senza dire che cosa salta (gli scambi di prova che non sono ancora cominciati);
  - `51-tutorial-pc`: «poi si gioca» sul computer; in `stesso-10`, «poi si calibra».
- **Causa**: ogni schermo è stato scritto per conto suo, e ogni frase rimanda all'altro per non ripetere. Nessuno ha
  scritto la regola «in questo momento si guarda qui». TasteSkill §1.6: la prova accanto alla risposta. Un rimando vale
  solo se la cosa rimandata si vede.

### T5 · Lo stesso momento ha nomi diversi sui due schermi · ENTRAMBI · media

- **Prova** (visto):
  - scambi di prova: computer «Preparati · Prima qualche scambio di prova» e «Scambi di prova · Colpisci la palla»;
    telefono «3 · Allenamento tra», poi «Allenati un po'!»; banner del computer «ALLENATI UN PO'!» (`54`, `55`,
    `senzablocco-15-scambi-di-prova-*`). «Allenamento» è anche una voce del menu principale, un'altra cosa;
  - pannello del computer: titolo «Collega il telefono» con il telefono collegato, durante Impugna, Prova, Verifica e
    Pronto (`27`, `28`, `29`, `64-pausa-telefono-pc`);
  - sensori: titolo «Sensori non disponibili» e testo «Sensori negati sul telefono…» nello stesso pannello
    (`38-sensori-negati-pc`); sul telefono «Sensori negati» (`38-…-tel`);
  - «Telefono 1» sul velo per una persona sola online (`61`), mentre il computer la chiama «Ada» (`61-in-partita-pc`);
  - «controller» nel titolo della pagina («Tennis Simulator · controller smartphone», `edizione-telefono.js:16`) e in
    «Apri il link del controller ↗».
- **Causa**: ogni blocco ha dato il nome dal suo punto di vista: B59 «Allenamento tra» per il conto degli scambi di prova sul telefono (`phone-screen.js` `countFlash`),
  B9 il pannello, B41 i posti dello stand. Manca un glossario comune ai due schermi (C13 di `contenuti.md` lo dice per
  la parola «telefono»).

### T6 · Le tappe del collegamento esistono solo nel pannello e il telefono non le conosce · ENTRAMBI · media

- **Prova**:
  - visto: la pagina «Collega» ha 3 passi (`04`, `06`), il pannello ne ha 5 (`27`-`29`), il telefono nessuno (`06`,
    `51`, `58`);
  - visto: in Impugna il computer dice «Tieni fermo il telefono» mentre il telefono è già al gesto 1 (`27`);
  - visto: con «Giocando» il pannello passa da «1 · Collega» a «5 · Pronto · 1 ms» (`64-pausa-telefono-pc`);
  - codice: `natpf_ui.js:74` e `:974-986` (tappe), `site/js/tennis/phone-screen.js` (nessuna tappa sul telefono).
- **Causa**: il pannello è della calibrazione a tappe di prima (B9). La pagina «Collega» è del menu a tappe (B15). La
  pagina del telefono ha la sua sequenza. Completa F11 di `flussi.md` e C17 di `contenuti.md` con il punto di vista dei
  due schermi.

### T7 · Errori: il pulsante non fa quello che dice il testo · ENTRAMBI · media

- **Prova** (visto, salvo dove è scritto):
  - `03-partita-non-trovata`: «Il gioco sul computer è stato chiuso o ricaricato. Inquadra di nuovo il codice QR.»,
    poi un «Riprova» giallo 358×57 che riprova la stessa partita che non c'è più (`racchetta.js:398`, `:965`);
  - `35-secondo-telefono`: «C'è già un altro telefono collegato.» con «Riprova». Nessuna via per prendere il posto:
    serve «Scollega» sull'altro telefono o sul computer;
  - `38-sensori-negati-tel` e `x-sensori-negati-chromium-tel`: «Su iPhone ricarica la pagina e tocca «Consenti»…», con
    «Attiva i sensori» come azione piena e «Gioca con i tocchi» come seconda. Dedotto da `racchetta.js:727-736`: su
    iPhone, dopo un rifiuto, `requestPermission` non richiede più senza ricaricare, quindi il pulsante giallo ripete un
    tentativo destinato a fallire;
  - `38-sensori-negati-pc`: il pannello offre «Ricalibra» come rimedio a un permesso negato; la cosa più grande è il
    riquadro bianco con la spunta verde, accanto all'«Errore»;
  - `34-sensori-non-disponibili`: «Usa Chrome (Android) o Safari (iPhone) e inquadra di nuovo il QR», con «Attiva i
    sensori» come azione piena;
  - dedotto, `link.js:72`: online, quando la rete blocca il collegamento, il telefono consiglia anche «oppure la
    versione LAN», che online non esiste (e dal 07/11 non si distribuisce più, CLAUDE.md, «Pacchetti»).
- **Causa**: un solo pulsante per tutti gli errori di collegamento (`#retry`) e uno per tutti quelli dei sensori
  (`#enable`); il testo cambia, il pulsante no. TasteSkill §1.9: «una frase su cosa è successo e cosa fare, un pulsante
  che fa quella cosa».

### T8 · Dopo «Scollega» o la pagina chiusa: tre rimedi diversi nello stesso momento · ENTRAMBI · media

- **Prova** (visto, `32-scollegato-*` e `37-pc-dopo-pagina-chiusa-pc`):
  - telefono: «Scollegato · Per giocare di nuovo inquadra il codice QR sul computer.»;
  - pannello del computer: «Telefono scollegato: riapri la pagina sul telefono, si ricollega da solo». Non è vero dopo
    «Scollega»: la pagina ha cancellato il collegamento (`racchetta.js:1007`);
  - riquadro del computer sopra il campo: «Telefono 1 scollegato dal telefono · inquadra il QR».
  - Codice: `natpf_ui.js:992` usa la stessa frase per ogni caduta (`L.state === 'lost'`), senza distinguere tra rete
    persa, pagina chiusa e «Scollega».
- **Causa**: le cadute sono state distinte bene nel riquadro (B45.2, `natpf_phone_watch.js:184-217`) ma non nel
  pannello, che ha una sola frase per tutte. «Scollega» sul telefono non chiede conferma ed è a 10 px da «Sono pronto»
  (T9).

### T9 · Pagina del telefono: lo stato è la cosa più grande, l'azione no; azioni rare nella zona del pollice · ENTRAMBI · media

- **Prova** (misure, §5):
  - la scritta più grande è sempre una parola di stato: «Collegato», «Pronto», «Aspetta», «Partita». «Partita» (30 px)
    è più grande di «Sono pronto» (27 px) proprio dove la domanda è «come parto?» (`58`);
  - 7 taglie di testo per schermata; testi da 12,5 px;
  - bersagli IT/EN 42×36, «Gioca con i tocchi» e «Opzioni» 39 px, casella 13×13;
  - Ricalibra, Ricollega e Scollega a 10 px sotto l'azione principale in `53`, `54` e `58`, in vista anche a fine
    partita (`65`);
  - a 360×640 la barra è tagliata e il cerchio si riduce a 170 px (`06-attiva-sensori-tel360x640.jpg`).
- **Causa**: la struttura «cerchio al centro + frase sotto + pulsanti in fondo» è la stessa per tutte e sei le schermate
  (`racchetta.html:167-185`). È stata pensata per lo stato del collegamento (B9) e poi riempita di compiti diversi:
  nome, «Sono pronto», errori, gesti. Completa C22 di `contenuti.md` con le misure.

### T10 · «Salta ›» degli scambi di prova: offerto sul telefono ma coperto; sul computer è un link piccolo · ENTRAMBI · media

- **Prova**:
  - visto `55-scambi-di-prova-tel390x844`: il velo copre tutto; `misure-blocco.json`, stato 55: `Salta ›` «coperto»
    (358×48 a y 724);
  - codice: `natpf_trial.js:127` offre «Salta ›» al telefono; `racchetta.js:206` toglie il velo solo per
    «Sono pronto» e per il nome;
  - visto `55-scambi-di-prova-pc`: «SALTA ›» in alto a destra, piccolo e grigio;
  - prima del velo, durante «Aspetta» e il conto, «Salta ›» c'è (`53`, `54`): si può saltare solo prima che la cosa
    cominci.
- **Causa**: il blocco dei tocchi (B51) e «niente blocchi: si salta anche dal telefono» (B28) sono stati fatti in due
  momenti diversi e non si parlano.

### T11 · Il QR non cresce con lo schermo: 200 px a 1280×720 e a 1920×1080 · ONLINE · media

- **Prova**:
  - visto `misure-run2.json` → `qr`: 200×200 px a tutte e due le misure (`04-pc-collega-pc`, `05-pc-collega-1920-pc`);
  - `viewBox` 216 con celle da 4 e margine 2 vuol dire **53 moduli** (versione 9) per un indirizzo di 153 caratteri
    (`natpf_ui.js:478`, `qrcode(0, 'M')`). L'indirizzo pubblicato è di lunghezza simile: dominio, `/natpf/tennis/
    racchetta.html?ed=generico`, `#s=racchetta-tel-` + 26 caratteri, `&k=` + 26;
  - dedotto: su un televisore da 55" (circa 122 cm di larghezza) a 1920 punti, 200 px sono circa 12,7 cm, con moduli
    di circa 2,4 mm. Con la regola pratica «distanza di lettura ≈ 10 volte il lato», si legge fino a circa 1,3 m. Il
    divano di `regole-gioco.md` §1.1 è a 2-3 m: bisogna alzarsi e avvicinarsi;
  - il codice cambia a ogni caricamento e scade dopo 5 minuti (`pairing.js`, `TOKEN_TTL`; F2 di `flussi.md`);
  - non c'è un codice corto da scrivere (`contenuti.md` 2.4).
- **Causa**: le misure del menu sono in pixel fissi (G1 di `gerarchia.md`), e nell'indirizzo del QR stanno la sessione
  e la chiave intere (130 bit ciascuna).

### T12 · La presa: il telefono non la mostra mai, il computer la descrive in modi che si contraddicono · ENTRAMBI · media

- **Prova**:
  - visto: nessuno stato della pagina del telefono nel percorso normale mostra la figura della presa. `#grip` compare
    solo nei passi «fermo» e «presa» della calibrazione con i gesti (`racchetta.js:273`), che online non si fa;
  - visto `51-tutorial-pc`: nella stessa scheda il paragrafo dice «schermo verso lo schermo di gioco» e il terzo
    punto «Pollice in alto lungo il bordo, schermo verso l'interno». Fonti diverse: `grip-art.js:99` e
    `natpf_gesture_motion.js:65`;
  - la presa si spiega in sei posti sul computer (F10 di `flussi.md`): la pagina «Collega» la chiama «Tieni il telefono
    come un manico» (`06-attiva-sensori-pc`), il tutorial «Presa a racchetta», la scelta della racchetta «lo tieni nel
    palmo» (`img/flussi/g-03-racchetta.jpg`);
  - visto `28-cal-prova`: il telefono chiede un gesto scritto su uno schermo che con la presa giusta non si vede.
- **Causa**: la presa è cambiata tre volte (martello, palmo, racchetta: `grip-art.js:1-14`) e i testi sono stati
  aggiornati per file, non per momento.

### T13 · Mano e lingua chieste due volte; la lingua vale solo per la partita · ONLINE · media

- **Prova**:
  - visto `06-attiva-sensori-tel390x844`: «Mano Destra · Sinistra» e «Lingua Italiano · English», più IT|EN nella barra
    in alto: due controlli della lingua nella stessa vista (`racchetta.html:158` e `:201-203`);
  - visto `img/flussi/g-03-racchetta.jpg`: la mano si sceglie già sul computer, «Giochi con la mano»;
  - visto `09-inglese-pc`: con il telefono in inglese il computer resta in italiano. Così è deciso: menu e pagine in
    italiano, in inglese solo i testi della partita (B72, `natpf_lang.js:1-5`, decisione dell'utente del 19/11 per la
    fiera).
- **Causa**: la lingua è stata messa sul telefono per i visitatori della fiera, che non toccano il computer. Online chi
  non parla italiano ha i menu in italiano e una lingua che si sceglie solo sul telefono, dopo il QR. Completa F8 di
  `flussi.md` (la mano in 7 posti).

### T14 · Avviso dello schermo: rosso e doppio, e toglie il blocco · ENTRAMBI · bassa

- **Prova**: visto `senzablocco-13-dopo-tutorial-1s-*`. Il telefono mostra un riquadro rosso «Lo schermo può
  spegnersi · Tieni acceso lo schermo», e il computer, insieme, il messaggio «Lo schermo del telefono potrebbe
  spegnersi: disattiva il risparmio energetico o il blocco automatico». In `senzablocco-15-scambi-di-prova-tel390x844`
  l'avviso con il pulsante tiene il telefono sbloccato durante gli scambi (`racchetta.js:208`).
- Quando succede (dedotto): solo dove il browser non dà o perde il blocco dello schermo.
- **Causa**: avviso nato per la fiera (B9), con il rosso degli errori per uno stato che non è un errore. TasteSkill §3:
  «avvisi doppi», «rosso per uno stato normale».

### T15 · «Gioca con i tocchi» è un pannello da prova · ENTRAMBI · bassa

- **Prova**:
  - visto `36-tocchi-tel390x844`: «Piatto · Slice · Lob · Palla corta» (14 px), «Direzione ← Sinistra» (menu a
    tendina), «Intensità 65%» (cursore alto 36 px), «Colpisci», più Ricalibra, Ricollega e Scollega. 12 comandi;
  - inglese nell'interfaccia: «Slice», «Lob»;
  - con «Riconosci il gesto solo mentre tengo premuto» acceso, il pulsante si chiama «Arma dopo l'apertura»
    (`racchetta.js:267`).
- **Causa**: è la via d'uscita del B9 quando i sensori non vanno, rimasta con i comandi di prova.

### T16 · Opzioni del telefono senza spiegazione · ENTRAMBI · bassa

- **Prova**: visto `07-opzioni-aperte-tel390x844`: «Movimento: Naturale · Corto / compatto», «Riconosci il gesto solo
  mentre tengo premuto» con una casella 13×13, «Bastano due colpetti. Puoi giocare anche da seduto.» a 12,5 px. Nessuna
  frase dice quando servono.
- **Causa**: regolazioni tecniche del riconoscimento, messe dove c'era posto.

### T17 · Webcam: testi da sviluppatore e percorsi che non esistono · ONLINE · bassa

- **Prova**: `natpf_webcam_watch.js:35` («Per registrarti usa la registrazione della diagnostica») e `:49`
  («Gioca → Racchetta → Webcam»; la pagina si chiama «Con cosa giochi?»). Dedotto: qui non c'è una webcam.
- **Causa**: testi scritti per lo stand e per le prove, mai rivisti per l'online. Il resto della webcam è in F4 e F5 di
  `flussi.md`.

### T18 · Stesso schermo: i tutorial coprono la pagina dei QR, e la rivincita c'è solo qui · ONLINE · media

- **Prova**:
  - visto `img/flussi/stesso-10-pc-tutorial-due.jpg` e `stesso-13-pc-p1-pronto.jpg`: due finestre del tutorial sopra
    le schede dei due giocatori; «poi si calibra» contro «Si calibra giocando»;
  - codice: `phone-screen.js` `rematchView` (rivincita dai telefoni solo nello stesso schermo) contro T2.
- **Causa**: il tutorial del B9 per due persone usa due finestre sopra la pagina invece di una parte della pagina.
  Completa F6 di `flussi.md`.

### T19 · Telefono dello stand: istruzione dello staff nella vista del visitatore · FIERA · bassa

- **Prova**: `racchetta.html:160`, sotto il numero «Telefono 1» c'è «dello stand · staff: tieni premuto 3 s» (12 px).
  Dedotto: non fotografato, perché serve l'edizione della fiera con il telefono abbinato.
- **Causa**: la pressione lunga dello staff (B41.3) è nascosta per scelta, ma la riga che la spiega è in vista di tutti.

## 7. Che cosa funziona e va tenuto

- **Una schermata alla volta** sul telefono (`phone-screen.js`). Lo si vede in tutti gli stati: niente pulsanti di due
  stati insieme.
- **La pagina «Collega» del computer segue il telefono in tempo reale**: passo acceso, passo fatto, passo con il
  problema in rosso (`06-attiva-sensori-pc`, `x-sensori-negati-chromium-pc`). È il punto in cui i due schermi parlano
  meglio.
- **«Sono pronto»** grande e pieno, spento con la spunta dopo il tocco. Il nome con «Salta» in alto a destra e il campo
  sopra la tastiera (`56`, `58`). A 360×640 «Conferma» resta a 64 px.
- **La mano con la conferma** («Mancino? Tocca di nuovo», `08`): nessun cambio per sbaglio.
- **«Tutto chiaro, ho capito»** in alto e le frecce che sfogliano le schede del computer dal telefono (`51`, `52`): il
  telefono come telecomando del tutorial funziona.
- **Il conto ripetuto sul telefono** con la vibrazione (`54`, `59`).
- **Il ricollegamento da solo** con la chiave di ripresa e il motivo della caduta (`link-life.js`). Il riquadro del
  computer che dice da quanto il telefono tace (`natpf_phone_watch.js`).
- **L'avviso sull'invito aperto dal telefono** (`natpf_versus_ui.js:221-223`), da estendere al link del gioco (F18).

## 8. Note per chi riprogetta (vincoli trovati, non soluzioni)

1. **In partita lo schermo del telefono non si vede.** Lo decide la presa, scelta dall'utente il 09/11. Tutto ciò che
   chi gioca deve sapere in partita va sul computer. Il telefono ha la vibrazione e, se si decide, un solo comando
   (pausa) che si trovi senza guardare.
2. **Online la stessa persona ha in mano il telefono e lontano il mouse.** Ogni azione frequente (avvio, pausa,
   ripresa, rivincita, salta) deve esistere sul telefono, o il gioco deve dire di andare al computer.
3. **Un solo dispositivo conduce per ogni momento**, e l'altro lo dice in una riga: «Guarda il televisore», «Prendi il
   telefono». Oggi questa riga manca nei passaggi 3→4, 6→7 e 9→10 del §3.
4. **Un nome per ogni momento, uguale sui due schermi**: scambi di prova, presa, collegamento, Player 1.
5. **Il blocco in partita online è «da decidere»** (`PRODOTTI_FIERA_E_ONLINE.md` §1, domanda 2 del §4), ma nel codice
   è acceso di base (`natpf_kiosk.js:106`). Va chiesto all'utente prima di riprogettare la pagina in partita.
6. **Le prove nel browser non bastano** per il telefono: lettura del QR da lontano, iPhone con il permesso negato,
   vibrazione, schermo che si spegne. Il primo telefono vero deve guardare T1, T7, T11 e T14.

## 9. File di questo lavoro

- `analisi/telefono.md` (questo file).
- `analisi/img/telefono/`: 89 schermate (`NN-stato-pc.jpg`, `NN-stato-tel390x844.jpg`, `-tel360x780.jpg`,
  `-tel360x640.jpg`) e i due fogli `foglio-percorso-due-schermi.jpg` e `foglio-calibrazione-ed-errori.jpg`.
- `lavoro-telefono/telefono.mjs` (giro completo), `telefono-blocco.mjs` (giro con il blocco dello schermo riuscito),
  `fogli.py` (fogli), `misure-run2.json`, `misure-blocco.json`, `run2.log`, `run3.log`.
