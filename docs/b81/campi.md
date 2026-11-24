# B81 · Più campi per «Tennis Simulator»: erba, terra rossa, cemento (e il turchese)

Richiesta dell'utente (24/11/2026): «Prevedi più campi di gioco per Tennis Simulator, più ambientazioni, come quelli del
tennis reale come erba, cemento, terra rossa, e i loro ambienti circostanti». Scelte dell'utente: **solo l'aspetto**
(fisica, rimbalzi, velocità e CPU uguali su tutti i campi); scelta **dal menu prima della partita** con le schede dei campi,
il gioco si ricorda l'ultima; quattro campi (erba, terra rossa, cemento, turchese di oggi).

Ramo locale `b81-campi`, da `natpf-simulator` @ `ecce6da`. Non pubblicato, versione non cambiata, documenti vivi non
toccati (le righe da aggiungere sono in fondo). Prodotto: **solo il generico**; la fiera resta nel palazzetto, identica.

## 1. Che cosa c'è

**Dove si sceglie.** Pagina «Pronto per la partita» (quella di «Gioca», per contro l'avversario, stesso schermo e sfida
tra due computer): sotto «Chi gioca?» la riga **Campo** con quattro schede, ognuna con un'anteprima disegnata nel codice
su una tela da 320 × 180 (vista dal fondo, campo in prospettiva, ambiente in sagoma, la palla) e il nome in italiano:
**Turchese** (all'aperto, di giorno), **Erba** (club all'inglese), **Terra rossa** (circolo mediterraneo), **Cemento**
(stadio in città, di sera). Mouse: un clic. Tastiera e telecomando: le frecce passano sulle schede **senza** cambiare
campo (così scendendo verso «Gioca» non si cambia campo per sbaglio), Invio sceglie. Il campo scelto si vede subito
dietro il menu (sfocato) e compare l'avviso «Campo: Erba». Stile delle tessere del menu; misure in `cqw/cqh` dentro
`@container natpf`, su schermi bassi (≤ 640 px d'area) le anteprime si abbassano e il sottotitolo sparisce, sotto i 640
px di larghezza due schede per riga. L'allenamento usa il campo scelto.

**Memoria.** Chiave nuova `tennis-simulator.campo` (localStorage), letta e scritta **solo** quando il pacchetto ha più di un
campo (il generico). Mai scelto, valore sconosciuto o archivio bloccato: **turchese**. La fiera non la legge mai (provato
con Node e nel browser contando le letture).

**Architettura** (niente `if` sull'edizione):

- pacchetto dell'edizione: `arena.ambienti` (generico `['aperto', 'erba', 'terra', 'cemento']`, fiera `['palazzetto']`)
  più `arena.ambiente` di base (turchese / palazzetto); `natpf_edition.js`: `ambientiArena()`, `sceltaCampo()`;
- `natpf_campi.js` (senza three.js): nomi, memoria (`leggiCampo`, `salvaCampo`), colori dei campi (`PALETTE_CAMPI`, una
  fonte sola per le anteprime e gli ambienti 3D), anteprime (`disegnaAnteprima`);
- `natpf_campo_aperto.js`: **costruttore comune** `costruisciAllAperto(scene, tema)` per tutti i campi all'aperto (campo,
  righe, rete, muro, telo di fondo, tabellone, arbitro, panchine, raccattapalle, tribune e pubblico); il tema dà colori,
  cielo, orizzonte, prato, superficie, ombrelloni e il **decoro** intorno; aiuti comuni: `mucchio` (geometrie fuse),
  `ombrellone`, `ombreFinte`, `alberoGeometria`, `bandierine`, istanze. Il turchese (B80) è `TEMA_TURCHESE`: stesso
  ordine dei pezzi e delle estrazioni del caso, **immagine identica byte per byte** a prima del B81;
- `natpf_campi_aperti.js`: `TEMA_ERBA`, `TEMA_TERRA`, `TEMA_CEMENTO`;
- `natpf_arena.js`: luci e ombre dei tre campi in `AMBIENTI_CAMPI` (stessa forma delle voci di `AMBIENTI`; stanno in una
  tabella a parte solo perché la prova del B80 conta le voci di `AMBIENTI`, e le attese delle prove esistenti non si
  toccano); `sceltaAmbiente` cerca in tutte e due; `cambiaAmbiente(nome)` toglie l'ambiente di prima **liberandone la
  memoria** (`liberaAmbiente`: geometrie, materiali, texture; non la geometria comune degli sprite), costruisce il nuovo,
  mette le sue luci e tiene punteggio, velocità, verso delle scritte e allenamento. Nel generico un nome fuori elenco vale
  il turchese (mai il palazzetto); nella fiera non cambia niente.

**Regola: SOLO L'ASPETTO** (scritta in testa a `natpf_campi_aperti.js`). I temi costruiscono solo oggetti della scena:
misure del campo (le stesse costanti del palazzetto), fisica, rimbalzi, velocità, CPU, telecamere e gioco non c'entrano.
Prova: lo stesso scambio con lo stesso caso ha **la stessa traiettoria e lo stesso esito** su ogni campo, senza campo e
cambiando campo a ogni punto (§4).

### 1 bis. Bordo scuro della palla, solo sull'erba

Decisione dell'utente (24/11, dopo le prime schermate): sull'erba la palla alta in prima persona, contro il cielo chiaro
e le nuvole, si leggeva meno che sul turchese; si aggiunge **un contorno scuro sottile (verde quasi nero, `#0e2416`)
solo quando il campo è l'erba**. Solo disegno: niente cambia nel gioco.

- È una sfera rovesciata (si vedono le facce di dietro, `creaBordoPalla` in `natpf_campi_aperti.js`) **figlia della
  palla**: segue posizione, rotazione (la palla che gira del B82) e scala da sola, senza niente da fare a ogni fotogramma.
- Lo spessore è **in pixel** (1,3 px): lo shader allarga la sfera in base alla distanza e alla grandezza della vista
  (anche nello schermo diviso), con un minimo del 10 % e un massimo del 45 % del raggio: da lontano resta un filo che si
  vede, da vicino è sottile.
- Lo chiede l'ambiente (`AMBIENTI_CAMPI.erba.bordoPalla`), lo aggancia `installNatpfArena` appena la palla esiste (la palla
  nasce dopo l'arena) e lo **toglie liberandolo** (geometria e materiale) cambiando campo. Un oggetto solo per campo: nessun
  oggetto nuovo a ogni fotogramma (provato con 200 aggiornamenti e la palla che gira).
- Turchese, terra, cemento e fiera **senza bordo**: le inquadrature ferme del turchese (`46cb4b7a…`) e della fiera
  (`fb29cfd3…`) sono **di nuovo identiche** byte per byte a prima del B81.

Contrasto sull'erba in prima persona, palla in aria (12 punti, stessa partita e stesso momento, misurato con il bordo e
poi nascondendolo):

| Misura | Senza bordo | Con il bordo |
|---|---|---|
| contorno (il pixel che stacca di più nei 9 × 9 pixel attorno alla palla): 10° percentile | 2,43 | **5,37** |
| contorno: minimo | 2,40 | **5,36** |
| contorno: mediana | 13,4 | 13,4 |
| centro della palla: 10° percentile (il bordo non lo tocca) | 2,09 | 2,09 |

Schermate: `erba-prima-palla-alta-1280x720.webp` (con il bordo), `erba-prima-palla-alta-senza-bordo-1280x720.webp` e
`erba-bordo-palla-ingrandito-prima-dopo.webp` (la palla ingrandita 5 volte: a sinistra senza, a destra con).

### I campi

| Campo | Superficie | Intorno | Luce |
|---|---|---|---|
| **Erba** · club all'inglese | prato a strisce di taglio (due verdi pieni), righe bianche, usura chiara e morbida dietro le righe di fondo con i segni dei piedi; niente scritte dipinte | tribune di legno bianco con i sedili verdi e la **tettoia verde** (cartelloni «TENNIS SIMULATOR» sul bordo), **padiglione** del club a due piani con il tetto a falde rosso scuro, timpano, finestre, colonne e balcone, tavolini da tè con gli ombrelloni verdi e crema, **edera** sul telo di fondo e sul padiglione, siepi, aiuole fiorite, alberi tondi, una fila di alberi scuri e fitti dietro i fondi | giorno luminoso, cielo chiaro con tante nuvole (azzurro pieno sopra le piante: §3) |
| **Terra rossa** · circolo mediterraneo | terra arancio con la grana, le righe della scopa parallele al fondo, polvere più chiara dietro le righe di fondo, scivolate; righe bianche appena sporche | teli verde scuro, **pini marittimi** a ombrello, **cipressi** dietro i fondi, **muretti in pietra** (tela ripetuta) attorno alla piazza, casa del circolo bianca con il tetto di coppi e le finestre blu, tavolini e **ombrelloni** bianchi, blu e cotto, oleandri fioriti, limoni nei vasi di coccio | tardo pomeriggio: sole basso e caldo di lato, cielo dal blu al rosa all'arancio, sole grande vicino all'orizzonte |
| **Cemento** · stadio in città | campo **blu**, fuori campo **viola**, righe bianche, nome del gioco sul fuori campo | stadio: tribune basse più un **anello alto** sui quattro lati (spalti con il pubblico a puntini, tela ripetuta), fasce LED «TENNIS SIMULATOR» che scorrono, due **maxischermi** «TENNIS SIMULATOR» negli angoli alti (mai dietro la palla), quattro **torri dei fari** con i proiettori accesi e una fila di fari sul tetto, lampioni, **grattacieli** all'orizzonte con le finestre accese e le luci rosse in cima | sera: cielo blu notte con le stelle e la luna, luce bianca dall'alto, un po' di luce in più per i personaggi |
| **Turchese** · all'aperto (B80) | invariato | invariato | invariato |

Tutto nel codice (geometrie semplici fuse, istanze, tele piccole: la più grande è la città, 2048 × 256), nessun file nuovo
caricato, nessun marchio, luogo, torneo o evento vero: solo il nome del gioco sui cartelloni (le tele di
`natpf_arena_generica.js`, nei colori di ogni campo). Dietro le righe di fondo lo sfondo resta scuro (teli verde scuro o
blu notte, alberi scuri, spalti di sera): è lo sfondo della palla in prima persona. Tra il campo e la camera della
partita non c'è niente più alto di 5,8 m (provato per ogni campo).

## 2. Schermate (1280 × 720, Chromium con WebGL in software, guardate)

| File in `docs/b81/img/` | Che cosa mostra |
|---|---|
| `scelta-campi-1280x720.webp` | **la scelta dei campi** nella pagina «Pronto per la partita» (turchese scelto) |
| `scelta-campi-cemento-1280x720.webp` | la stessa dopo un ricaricamento: si ricorda il cemento, dietro il menu lo stadio |
| `scelta-campi-1024x600.webp` | schermo basso (anteprime più basse, niente sottotitolo) |
| `erba-gioco-palla-1280x720.webp`, `erba-gioco-prima-…`, `erba-panoramica-…`, `erba-panoramica-2-…` | erba: scambio da dietro con la palla nel cerchio, prima persona, panoramiche |
| `terra-gioco-palla-…`, `terra-gioco-prima-…`, `terra-panoramica-…` | terra rossa |
| `cemento-gioco-palla-…`, `cemento-gioco-prima-…`, `cemento-panoramica-…` | cemento |
| `turchese-gioco-palla-1280x720.webp` | il turchese nello stesso momento dello scambio (confronto) |
| `erba-prima-palla-alta-1280x720.webp`, `…-senza-bordo-…`, `erba-bordo-palla-ingrandito-prima-dopo.webp` | erba in prima persona con la palla alta contro il cielo, con e senza il bordo scuro (§1 bis) |
| `fiera-prima-1280x720.webp`, `fiera-dopo-1280x720.webp` | fiera prima (`ecce6da`) e dopo: **lo stesso file PNG byte per byte** (sha256 `fb29cfd3…`) |
| `fiera-partita-senza-scelta-1280x720.webp` | fiera, pagina della partita: nessuna riga «Campo» |

## 3. Numeri

Misurati con `tools/e2e/natpf-b81-campi.mjs` (gioco vero con vite, 1280 × 720, uno scambio fermo con la camera di gioco
in terza persona, stesso momento per ogni campo, caso fissato). **WebGL qui è in software** (SwiftShader) e la macchina era
condivisa con altre prove: i millisecondi variano molto tra un giro e l'altro (il turchese da 579 a 1271 ms) e valgono
solo come ordine di grandezza; chiamate e triangoli sono esatti.

| Campo | Chiamate di disegno | Triangoli | ms/fotogramma, mediana di 15 (minimo) — giro tranquillo | ultimo giro | Geometrie / texture in memoria |
|---|---|---|---|---|---|
| Turchese (riferimento) | **242** | 225.836 | 579 (443) | 1271 (1028)* | 147 / 15 |
| Erba | **241** (−0,4 %) | 224.660 | 555 (519) | 650 (486) | 145 / 15 |
| Terra rossa | **213** (−12 %) | 226.908 | 582 (489) | 484 (440) | 129 / 16 |
| Cemento | **211** (−13 %) | 178.458 | 436 (379) | 766 (474) | 130 / 19 |

\* macchina carica in quel momento. Nessun campo supera il turchese nelle chiamate (limite chiesto: +20 %, cioè 290; è una
verifica della prova). Il «giro tranquillo» è quello prima delle ultime rifiniture (stesse geometrie, colori diversi).
(Il B80 contava 206 chiamate sul turchese in un altro momento dello scambio, con meno effetti in vista.)

Il solo ambiente (Node, `scripts/audit/b81-campi-conta.mjs`):

| Campo | Mesh | Triangoli | Mesh che fanno ombra | Tele | Pixel delle tele |
|---|---|---|---|---|---|
| Turchese | 23 | 178.544 | 3 | 11 | 1,73 M |
| Erba | 21 | 179.838 | 3 | 11 | 1,80 M |
| Terra rossa | 21 | 182.936 | 3 | 11 | 1,75 M |
| Cemento | 22 | 134.410 | 2 | 14 | 2,59 M |

**Memoria nei cambi di campo** (nel browser, `renderer.info.memory` dopo un disegno): cemento 97 geometrie / 18 texture;
poi cinque cambi (erba 96/15, turchese 98/15, terra 96/15, erba 96/15, cemento **97/18**): si torna esattamente ai
numeri di partenza, oggetti nella scena 684 → 684. Con Node: ogni geometria, materiale e texture dell'ambiente tolto
riceve il suo `dispose` e nella scena resta un ambiente solo.

**Contrasto della palla** (rapporto di luminanza, 1 = uguali, 21 = bianco su nero) sui **pixel veri**: la palla messa in
una griglia di punti a terra sul campo (24), sul fuori campo (8) e in aria (12), letta con e senza la palla dalla camera di
gioco. Sul campo:

| Campo | Terza persona: mediana (10° percentile, minimo) | Prima persona: mediana | Colore medio del campo a schermo |
|---|---|---|---|
| Turchese | 2,73 (2,67, 1,67) | 2,06 | (5, 146, 166) |
| Erba | **3,31** (3,07, 2,19) | **2,36** | (19, 131, 41) |
| Terra rossa | **3,00** (2,89, 2,82) | **2,78** | (188, 59, 21) |
| Cemento | **4,74** (4,45, 1,99) | **2,79** | (7, 88, 193) |

Tutti i campi nuovi tengono il contrasto almeno come il turchese (≥ 2,5 sul campo in terza persona). Fuori campo (terza
persona, mediana): turchese 8,1, erba 4,0, terra 3,3, cemento 9,1. I minimi bassi sono punti particolari: sull'erba la
chiazza di usura (2,2), sul cemento il riflesso chiaro vicino a una riga (2,0); in prima persona i valori più bassi (circa
1,05–1,3) sono punti dove davanti c'è la racchetta scura, su tutti i campi turchese compreso.
**In aria in prima persona** (palla alta contro lo sfondo): mediana 7–13 su tutti i campi; il 10° percentile è 2,5 sul
turchese, 2,2 sulla terra, 4,5–8 sul cemento, **1,8 sull'erba** (cielo chiaro e nuvole bianche, voluti dall'utente:
scurito l'azzurro sopra le piante fino a 2,9 sui colori, i punti peggiori restano le nuvole). Per questo, su decisione
dell'utente, **sull'erba la palla ha un bordo scuro sottile** (§1 bis).
Sui colori scritti nel codice (prova): palla contro campo erba 4,2 e 5,2 (strisce), terra 3,9, cemento 5,4 e viola 9,2;
turchese 3,85; righe bianche ≥ 3,5 su ogni campo; teli ≥ 8; cielo da 18° in su ≥ 2,5.

## 4. Prove

| Prova | Esito |
|---|---|
| Gioco, `npm test` | **2060 test: 2058 passati, 1 saltato** (quello già saltato prima) e 1 fallito per tempo (`natpf-registro.test.mjs`, «pulire un testo di 1 MB costa pochi millisecondi», con la macchina carica di altre prove): rilanciato da solo **36/36**. 2045 + 15 nuove in `natpf-campi-b81.test.mjs` |
| Sito e pagina del telefono, `node --test tools/test/*.test.mjs` | **347/347** |
| Build fiera `NATPF_EDIZIONE=torino-2026 npm run build` | riuscita, `{"edizione":"torino-2026","nome":"NATPF Simulator"}`, 42.181.471 B |
| Build generica `npm run build` | riuscita, `{"edizione":"generico","nome":"Tennis Simulator"}`, 42.180.966 B |
| Browser, `natpf-b81-campi.mjs` (nuova) | con il bordo: B, i quattro campi, **16/16** (si costruisce, scambio con la palla in volo, bordo solo sull'erba, nessun errore né richiesta fallita, chiamate entro +20 %); A+B(erba)+C **19/19** (A scelta e memoria 11/11, con il bordo che c'è sull'erba e sparisce sulla terra; C fiera 2/2 con l'impronta `fb29cfd3…`) |
| Browser, `natpf-generico.mjs` | **41/41** (non toccata: il generico parte sul turchese, ambiente «aperto», ≤ 26 mesh) |
| Browser, `natpf-b80-campo.mjs` (generico) | **3/3**; inquadratura ferma **identica** a prima del B81 (sha256 `46cb4b7a…`), 206 chiamate, 222.428 triangoli come nel B80 |
| Browser, `natpf-b80-campo.mjs` (fiera) | **3/3**; inquadratura ferma identica a `ecce6da` (sha256 `fb29cfd3…`, stessa prova lanciata su una copia di `ecce6da`), 304 chiamate, 1.456.156 triangoli |
| Browser in fiera, `natpf-menu.mjs` | **75/75** |

Le prove nuove con Node (`natpf-campi-b81.test.mjs`, 15; la 15ª è il bordo della palla: c'è solo sull'erba, è figlio della
palla, resta uno solo con la palla che gira per 200 aggiornamenti, sparisce ed è liberato su terra, cemento e turchese,
torna sull'erba, mai in fiera): campi per edizione (generico quattro, fiera solo il
palazzetto); memoria (ultimo campo, sconosciuto/bloccato → turchese, la fiera non legge né scrive la chiave); la fiera
costruisce il palazzetto anche con «erba» salvata e non cambia campo; cambio di campo con tutto liberato e le luci del
campo nuovo; `liberaAmbiente` non tocca la geometria comune degli sprite; **SOLO L'ASPETTO**: `scripts/audit/b81-scambio.mjs`
gioca 6 punti con il giocatore simulato e il caso fissato, in un processo a sé per ogni caso, senza campo, su ognuno dei
quattro campi e cambiando campo a ogni punto: **stessa impronta** (traiettoria di palla e giocatori a ogni passo, scambi
`29,34,18,9,30,21`, perché dei punti, 66 rimbalzi); contrasto sui colori; per ogni campo nuovo ambiente leggero (≤ 26 mesh,
< 260.000 triangoli, ≤ 4 mesh con ombra), tele solo disegnate, nessun marchio, niente davanti alla camera, pubblico sui lati
lunghi; ombre che coprono campo e fuori campo; anteprime con i colori del campo; la lobby mostra la riga solo con più
campi.

Due cose scoperte facendo la prova della fisica (non c'entrano con i campi, ma servono a chi la rifà): il motore di prova
legge anche l'orologio vero e tiene qualche memoria tra una partita e l'altra nello stesso processo, per cui due partite
di fila con lo stesso caso non sono uguali nemmeno senza campo; e three.js usa `Math.random` per gli identificativi degli
oggetti. La prova fissa l'orologio sul tempo della partita, costruisce la scena con un caso suo e lancia ogni partita in un
processo nuovo.

**Prove esistenti**: nessuna attesa cambiata; `natpf-generico.mjs` e `natpf-b80-campo.mjs` **non toccati**. Il pacchetto
della fiera ha la voce nuova `arena.ambienti: ['palazzetto']` perché la prova del B79 vuole le stesse voci nei due
pacchetti.

## 5. Limiti

- Sull'**erba** la palla alta contro il cielo chiaro e le nuvole stacca meno che sul turchese al centro; il bordo scuro
  (§1 bis) la fa leggere dal contorno. Il bordo non è stato guardato su un telefono o una GPU vera (lo spessore in pixel
  dipende dalla risoluzione della vista).
- Sul **cemento** in prima persona le torri dei fari stanno in alto ai lati del fondo: una palla molto alta può passare
  davanti ai proiettori bianchi (zona piccola).
- In **sfida tra due computer** ognuno vede il campo scelto sul suo computer (niente passa in rete, come i personaggi).
- La scelta sta nella pagina «Pronto per la partita»: nelle sfide e nei minigiochi si gioca sull'ultimo campo scelto.
- Cambiare campo ricostruisce l'ambiente (in software qui circa un decimo di secondo o poco più; su un telefono lento può
  vedersi un attimo di fermo dietro il menu).
- Su schermi bassi (1024 × 600) la riga dei campi spinge la riga «Tu VS Avversario» sotto la barra in basso (la pagina
  scorre); la riga dei campi e «Gioca» restano in vista.
- Pubblico e piante cambiano a ogni avvio (come prima); le nuvole sono dipinte e ferme.

## 6. NON verificato

- **GPU vera**, **Android**, telefono, **Windows** (programma «Tennis Simulator»), ledwall: qui solo Chromium con WebGL in
  software a 1280 × 720 (e 1024 × 600 per il menu). Millisecondi su una scheda video vera non misurati.
- **Schermo diviso** (due giocatori sullo stesso schermo) e **sfida 1v1 in rete** sui campi nuovi: non guardati (usano
  le stesse chiamate dell'arena: `viewFrom`, `setViewer`, punteggio).
- Allenamento e minigiochi sui campi nuovi, formati diversi dal 16:9.
- Il bordo della palla insieme alla palla che gira del ramo `b82-spin` (non unito qui): il bordo è figlio della palla e
  una sfera, quindi la rotazione non lo cambia, ma i due rami insieme non sono stati provati.
- Il telecomando dello stand (che nel generico non c'è) e la navigazione con il telefono: provate solo frecce e Invio
  della tastiera, che sono gli stessi tasti che mandano.

## 7. Righe proposte per i documenti vivi

- `docs/TRACCIA_PASSI.md`: «[x] B81 sul ramo `b81-campi`: nel generico quattro campi scelti dalla pagina «Pronto per la
  partita» (turchese di base, erba, terra rossa, cemento di sera), si ricorda l'ultimo (`tennis-simulator.campo`); solo
  l'aspetto, stessa partita su ogni campo; la fiera resta nel palazzetto, identica. Numeri e limiti in `docs/b81/campi.md`.»
- `docs/PROJECT_MEMORY.md`, sezione «Edizioni»: i campi del generico sono temi di `costruisciAllAperto`
  (`natpf_campo_aperto.js`, `natpf_campi_aperti.js`); un campo nuovo è un tema + una voce in `AMBIENTI_CAMPI` + il nome in
  `CAMPI` e i colori in `PALETTE_CAMPI` (`natpf_campi.js`) + il nome in `arena.ambienti`; regola: solo l'aspetto.
- `CLAUDE.md` (Comandi): numeri delle prove del gioco ~2059.
