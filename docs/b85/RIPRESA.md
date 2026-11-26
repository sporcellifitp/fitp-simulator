# B85 · Passaggio di consegne: da dove ripartire e come

25/11/2026, sera. Lavoro interrotto su richiesta dell'utente («stoppa e salva tutto in un file md da dare ad un altro
agente»). Questo file basta per ripartire: dice cosa è stato chiesto, cosa è deciso, cosa è fatto, cosa manca e in che
ordine farlo. Prima di tutto leggi `CLAUDE.md` e `docs/TRACCIA_PASSI.md` (regole permanenti del progetto).

**Ramo:** `natpf-simulator`, l'unico su cui si fa push. Nel gioco **non è cambiato niente**: B84 e B85 hanno prodotto solo
documenti, analisi e prototipi. Ultima versione pubblicata: **2026-11-24.4** (pacchetti invariati).

---

## 1. Che cosa vuole l'utente (in ordine)

1. **24/11 (B84):** «nuove versioni con un design rimodernato, ottimizzato e nuovo, anche con nuovi colori». Fatte sei
   proposte di colore (`docs/b84/`).
2. **25/11:** non soddisfatto: «hai modificato principalmente la palette, senza intervenire sulla struttura e
   sull'organizzazione dei contenuti». Chiede un'analisi profonda (architettura delle informazioni, sezioni, gerarchia,
   priorità, layout, flussi) e di **integrare TasteSkill** (tasteskill.dev) nel progetto e nell'implementazione.
   «Un'evoluzione sostanziale, non un semplice restyling». → B85.1, fatto (§3).
3. **25/11, risposte alle domande della diagnosi** (tutte le consigliate, in `docs/PRODOTTI_FIERA_E_ONLINE.md` §4.2):
   - Tennis Simulator è per **casa ed eventi**: ogni pacchetto dell'edizione decide. A casa il gioco ricorda chi gioca e
     comanda il telefono; all'evento conduce l'operatore e ogni partita è una persona nuova.
   - **A casa niente regole dello stand**: prova una volta, rivincita subito, battuta sorteggiata, persona e telefono
     ricordati.
   - **A casa conduce il telefono**: «Sono pronto» avvia; pausa, ripresa e rivincita dal telefono; il mouse resta
     un'alternativa; il telefono non si blocca in partita.
   - **Scelte prima del campo**, in una pagina con le ultime scelte già segnate; poi in campo una volta sola.
4. **25/11, sul look** (parole dell'utente, con il nome del gioco sostituito): «attualmente è ancora troppo orientato al
   gioco di riferimento. Deve essere cartoon sicuramente ma i personaggi non devono assomigliare in alcun modo a quelli del
   gioco di riferimento. Arcade pop come stile mi piace, anche Azzurro. Però dobbiamo prevedere qualcosa di disruptive,
   che ripensi completamente le interfacce grafiche da evento fiera e gioco per consumatore finale».
   → Vale per **tutti e due i prodotti** (variante evento e variante casa). Personaggi e pubblico vanno **ridisegnati**.
5. **25/11, immagini Higgsfield:** l'utente vuole che dopo la generazione le immagini siano cancellate dalla libreria e
   dagli asset. Lo strumento non cancella le singole generazioni dallo storico: si genera in un progetto Higgsfield
   apposta, si scaricano subito, si cancella il progetto alla fine e si dà all'utente l'elenco degli id da togliere a mano
   (scelta dell'utente: «Higgsfield, poi cancello a mano»). Vedi §6.
6. **25/11, progetto futuro:** carte dei personaggi da sbustare (racchette e oggetti nel gioco). Solo in roadmap:
   `docs/PIANO_LAVORI.md` §5, voce CARTE. Non iniziare.

**Regola ferrea:** il nome del gioco commerciale di riferimento, della sua console e dei suoi avatar **non si scrive mai**,
né nei file, né nei commit, né nei prompt per le immagini, né nei nomi di cartelle. Si dice sempre «il gioco di
riferimento». In chat con l'utente vale lo stesso, per prudenza.

---

## 2. Preferenze di lavoro dell'utente

- Risposte brevi, in italiano semplice. Le domande **solo come scelte cliccabili** (con la consigliata per prima).
- Un agente per blocco, **revisore indipendente prima di unire**, poi prove complete. Non fingere: scrivere sempre cosa
  non è stato provato (telefono vero, Windows, ledwall, GPU vera).
- Le proposte si mostrano **nel gioco vero** (schermate dal motore, non solo disegni). Pagina di confronto per scegliere.
- Mai dati personali né segreti nei file: il repository è pubblico.

---

## 3. Che cosa è fatto e dove sta

| Cosa | Dove | Stato |
|---|---|---|
| Analisi UI/UX completa (27 agenti, verifica avversaria) | `docs/b85/diagnosi.md` (29 problemi D1-D29, mappa, percorsi in numeri, principi, vincoli, tre direzioni strutturali), `docs/b85/diagnosi-breve.md`, `docs/b85/analisi/`, `docs/b85/aggiunte/` | **fatto**, mostrato all'utente |
| TasteSkill studiato e adattato al gioco | `docs/b85/taste/studio.md`, `regole-gioco.md` (lista di controllo), `controlli.md` + `controlla.mjs` (controlli automatici sul gioco vivo, 9 stati) | **fatto** |
| Progetto della nuova struttura («campo base», casa ed evento, 8 blocchi P1-P8) | `docs/b85/progetto-bozza.md` | **bozza**: scritta, **non ancora criticata né rivista** |
| Brief della direzione grafica (tratti da evitare, cosa tenere di Arcade pop e Azzurro, tre angoli) | `docs/b85/direzioni/brief.md`, immagini in `brief-img/` | **fatto** |
| Direzione 1 «Figurine» (carta stampata, album, figurine e adesivi) | `docs/b85/direzioni/d1/`: `tavola.jpg` (riassunto), `tavola-tecnica.jpg`, schermate HTML in `ui/`, prototipo three.js in `proto/`, immagini in `img/` | **fatta** (non giudicata) |
| Direzione 2 «In onda · telecronaca a fumetti» (diretta TV disegnata, replay in vignette) | `docs/b85/direzioni/d2/`: `tavola.jpg`, schermate HTML in `schermate/` e `tavole/`, prototipo in `proto/`, immagini in `img/` | **fatta** (non giudicata) |
| Direzione 3 «Pittogrammi» (segnali sportivi nel campo, personaggi geometrici) | `docs/b85/direzioni/d3/`: `tavola.jpg`, schermate HTML in `schermate/` (si aprono dal repository), prototipo three.js in `proto/`, immagini in `img/`, `foto.mjs`, `LEGGIMI.md` | **fatta** (non giudicata; completata il 25/11 sera, passo 1) |
| Proposte di colore B84 (superate) | `docs/b84/` | materiale; Arcade pop e Azzurro piacciono all'utente |

Le pagine HTML delle schermate e dei prototipi puntano a sfondi e caratteri che stavano nello scratchpad della sessione
(cartelle `sfondi/`, `fonts/`, percorsi assoluti `/tmp/...`): **nel repository non si aprono così come sono**. Le immagini
`.jpg` in `img/` e le tavole sono la copia fedele di quello che si vedeva. Per rifare le schermate servono sfondi nuovi dal
gioco (vedi §5, passo 1).

---

## 4. Le decisioni di progetto da rispettare

Dal progetto (`progetto-bozza.md` §0) e dalla diagnosi (§4 principi, §5 vincoli):

1. **Campo base**: una pagina sola prima del campo («Con che partita gioco, e il telefono è pronto?»): blocco della
   racchetta (QR, telefono, webcam, mouse) e scena (campo scelto, personaggio contro rivale), ultime scelte segnate.
2. **In campo una volta sola**: lezione corta solo la prima volta della persona, prova solo la prima volta con quel
   telefono (la calibrazione «Giocando» è «importantissima» per l'utente: va tenuta), conto, partita.
3. **A casa conduce il telefono** (vedi §1.3). Chi torna gioca con 1 tocco, la rivincita è 1 tocco.
4. **In partita un messaggio solo** per colpo e uno per punto, vicino al personaggio: chi ha fatto il punto (richiesta
   del 23/10) e perché, grandi uguali; nel doppio niente scritte dei colpi sopra il campo (06/11).
5. **Aiuto sul tempo per chi colpisce presto** (errore più frequente: 84-91 % dei colpi a Torino), non per livello.
6. **Un solo stato del telefono**, con il rimedio vero; niente pannello a 5 tappe che si apre da solo; testi veri.
7. **Livello per velocità**, una casa delle impostazioni, un glossario per i due schermi, scala in cqh per ciò che si
   legge dal campo, catalogo dei componenti, fuoco diverso da «scelto».
8. **Tutto dietro voci nuove del pacchetto dell'edizione** (`natpf-tennis/src/natpf/edizioni/*.js`): generico «casa», un
   pacchetto evento futuro «evento», la fiera `torino-2026` identica (prova a pixel a ogni blocco) finché l'utente non
   sceglie la nuova grafica anche lì.
9. **Da correggere in ogni caso**: le immagini della guida e lo sfondo del tutorial mostrano i loghi di un circuito
   professionistico reale anche nel generico (D8); i testi falsi quando il telefono cade (D9).

Vincoli tecnici (CLAUDE.md): CSS con `cqw/cqh` e `@container natpf` (mai `vw/vh/@media`), niente `backdrop-filter` sopra la
scena, caratteri locali (un carattere nuovo solo con licenza OFL e leggero: Bowlby One e Bangers proposti sono OFL), niente
asset pesanti (zip web sotto 25 MB), testi in italiano e voce in inglese, gesti intoccati salvo test, protocollo del
telefono compatibile con le pagine vecchie e con l'app Android dello stand.

Skill **frontend-design** (Anthropic, licenza Apache 2.0) installata nel progetto il 26/11 su richiesta dell'utente
(`npx skills add https://github.com/anthropics/skills --skill frontend-design`): sta in `.claude/skills/frontend-design/`,
versione fissata in `skills-lock.json`. Va usata nei passi di progetto grafico (direzioni, rifinitura, componenti): piano
in token (colore, tipo, layout, principi), revisione del piano contro i «difetti tipici» prima di scrivere codice, audacia in
un punto solo, autocritica con le schermate. Si combina con TasteSkill (metodo delle schermate e controlli) e con le regole
del progetto, che vincono in caso di conflitto (caratteri locali, cqh, testi in italiano).

TasteSkill (licenza MIT, repository Leonxlnx/taste-skill): non si installa la skill intera nel repository e niente Stop
hook; si usa il metodo delle schermate della 2.1.5 (chi apre la schermata, da dove, con che cosa in mano; una domanda per
schermata; il compito più frequente a un gesto), le prove «copri il marchio» e «volto», la critica in tre giri, e i
controlli automatici come cancello prima di unire. Per far girare `docs/b85/taste/controlla.mjs` servono le due versioni:
`git clone --depth 1 --branch v2.1.5 https://github.com/Leonxlnx/taste-skill` e `git clone --depth 1 https://github.com/Leonxlnx/taste-skill`
in una cartella di lavoro fuori dal repository (leggi lo script per i percorsi da adattare).

---

## 5. Da dove ripartire: i passi, in ordine

**Passo 0 · Stato reale.** `git fetch origin natpf-simulator`, `git status -sb`, `git log --oneline -5`. Leggi
`docs/b85/diagnosi-breve.md`, `docs/b85/progetto-bozza.md` §0, `docs/b85/direzioni/brief.md` e guarda
`docs/b85/direzioni/d1/tavola.jpg` e `d2/tavola.jpg`.

**Passo 1 · Finire la direzione 3 «Pittogrammi».** **FATTO** (25/11 sera, `d3/LEGGIMI.md`). Testo originale del passo: Il brief §6.C dice cosa è; le immagini e il prototipo sono in
`docs/b85/direzioni/d3/`. Mancano, come per d1 e d2: le schermate della nuova struttura in HTML/CSS sopra schermate vere
della scena (campo base prima volta e chi torna con «Continua come …», prova in campo, partita con il perché del punto e
l'HUD, fine partita casa, pagina dell'operatore all'evento, ledwall 1920×1080, telefono 390×844; più 1024×600), fotografate
con Playwright, e la tavola riassuntiva `tavola.jpg` (1920 di larghezza). Gli sfondi si rifanno avviando il gioco:
`cd natpf-tennis && node node_modules/vite/bin/vite.js --port 3953 --strictPort --host 127.0.0.1` (senza `NATPF_EDIZIONE`
per il generico) e portandolo negli stati con `window.__natpfTennis` (esempio completo di come si fa: `docs/b84/vetrina.mjs`, da
adattare nei percorsi, e le prove `tools/e2e/natpf-*.mjs`). Usa d1 e d2 come modello di cosa consegnare.

**Passo 2 · Rivedere il progetto.** **FATTO** (25/11 sera): critiche in `docs/b85/critica/`, progetto rivisto in `docs/b85/progetto.md` (82 rilievi: 77 accolti, 5 in parte; blocchi da 8 a 18; otto domande all'utente nel §0.2). Testo originale del passo: Due critiche indipendenti di `progetto-bozza.md`: (a) esperienza e TasteSkill
(tabella problema D1-D29 → soluzione → resta aperto; ogni schermata passa il metodo; numeri obiettivo credibili);
(b) fattibilità e vincoli (codice citato, gesti, webcam, LAN, sfida in rete, app Android, protocollo `tp`, decisioni
dell'utente con la data in `diagnosi.md` §5.1, ordine dei blocchi). Poi la revisione: il risultato diventa
`docs/b85/progetto.md` con in fondo «Rilievi della critica» (accolti e no, con il perché).

**Passo 3 · Giuria delle tre direzioni.** **FATTO** (25/11 sera): `docs/b85/giuria/LEGGIMI.md` (medie d1 7,2 · d2 5,7 · d3 7,0; consiglio: mescolare d1 e d3). Testo originale del passo: Tre giudici con lenti diverse, voto 1-10, forza, debolezze, correzioni:
(1) rottura e distanza dal gioco di riferimento, tratto per tratto (sii severo sui personaggi: niente testa sferica
liscia, occhi a puntino, fascia bianca), e quanto piace a famiglie, bambini, ragazzi, eventi di gaming, e quanto tiene di
Arcade pop e Azzurro; (2) uso e leggibilità (struttura nuova, metodo TasteSkill, 2-4 m, ledwall, 1024×600, telefono,
pagina dell'operatore); (3) fattibilità (CSS, codice 3D dei personaggi e del pubblico in `natpf-tennis/src/natpf/
natpf_personaggi_modello.js`, `natpf_personaggi_generici.js`, `natpf_character.js` e arena; prestazioni su Android e
ledwall; peso; regole del progetto).

**Passo 4 · Rifinitura** di ogni direzione con le note fondate della giuria (schermate e tavole rifatte).

> **25/11 sera, dopo la giuria:** l'utente ha bocciato tutte e tre le direzioni («Perché non hai lavorato con modelli
> 3D?»). Scelto lo stile «Cartoon 3D curato» con facce non troppo cartoon e personaggi tosti. Fatta la prova dei
> personaggi 3D veri: **`docs/b85/personaggi-3d/LEGGIMI.md`**. Il passo 4 riparte da lì, dalla scelta dell'utente.

**Passo 5 · Pagina di confronto per l'utente** (tavole, schermate prima/dopo nel gioco vero, personaggi, voti, pro e
contro, un consiglio) e **domanda a scelta** su quale direzione costruire (si può anche mescolare: per esempio la
struttura di una con i personaggi di un'altra). Aggiorna `TRACCIA_PASSI`, il Checkpoint di `PIANO_LAVORI` e
`PRODOTTI_FIERA_E_ONLINE` §3.

**Passo 6 · Costruzione**, solo dopo la scelta dell'utente. Ramo locale separato (per esempio `b85-prototipo` da
`natpf-simulator`; quello creato in questa sessione era vuoto e vive solo nel contenitore di allora). Blocchi P1-P8 del
progetto più i blocchi della grafica scelta (componenti e token, personaggi e pubblico in three.js, arena), un agente per
blocco, revisore indipendente, prove del gioco e del sito, prove nel browser in tutte e due le edizioni, fiera identica a
pixel, controlli TasteSkill. Si unisce a `natpf-simulator` solo dopo il sì dell'utente sul prototipo; poi versione nuova
e pacchetti come da CLAUDE.md (procedura in `docs/PIANO_LAVORI.md` §6).

---

## 6. Higgsfield: stato della pulizia

- Le 15 immagini delle direzioni sono state generate nel progetto Higgsfield «B85 direzioni grafiche (da cancellare)»,
  scaricate e copiate qui (`docs/b85/direzioni/d*/img/`). **Il progetto è stato cancellato** il 25/11.
- Prova fatta prima: dopo la cancellazione del progetto la generazione resta nello **storico** di Higgsfield e il file
  resta raggiungibile dal suo indirizzo diretto. Lo strumento non ha un comando per cancellare le singole generazioni:
  **l'utente le toglie a mano dallo storico del sito**. Elenco completo (anche in `d*/higgsfield-jobs.txt`):

| Direzione | Id della generazione | Che cosa è |
|---|---|---|
| prova | `0e952857-04ed-4d70-8bc7-f1fd8dc298fe` | immagine di prova della cancellazione (una pallina) |
| d1 | `3bb08655-ac0d-4954-8f7b-c5a5d8122739` | tavola dei 4 personaggi Figurine |
| d1 | `015b4248-32b3-4371-ba18-ae27ab7d47b2` | pubblico Figurine |
| d1 | `fd1a4987-3479-421a-bfb6-3574edf9d6f3` | giro del personaggio adulta |
| d1 | `6fb86262-a025-46d4-87cd-08035eabc9b2` | scena di gioco Figurine |
| d1 | `a76d54a2-52db-4811-a710-2216bb6bd1a8` | espressioni della bambina |
| d2 | `f21306ee-afb1-474c-9978-ce7b7a210084` | personaggi davanti (Telecronaca a fumetti) |
| d2 | `5cc99294-e8a0-4852-a302-ed505af42a95` | pubblico di sagome di cartone |
| d2 | `b10b3363-35d6-4e98-a6b5-0c15024ea23c` | giro in 3D dei quattro personaggi |
| d2 | `5ae88f9b-64c8-430d-ab68-18eccc7cc589` | espressioni ed esultanze |
| d2 | `1d4c0f61-ffc6-4dde-aaa3-1c578cdd5e67` | scena di gioco, campo turchese e terracotta |
| d3 | `b7fb3cbc-69b0-4001-adb8-55ace4c4d9c3` | tavola dei 4 personaggi Pittogrammi |
| d3 | `4c8f5333-a05c-43e1-b091-5d46e2bd1a7e` | pubblico Pittogrammi |
| d3 | `96789b8a-f457-40b7-9e61-5e2f04bc9ef4` | giro della adulta |
| d3 | `66632b1e-4c14-4ab0-b093-cb0ccd205a90` | scena di gioco con i segnali nel campo |
| d3 | `c71645c0-cf7e-4174-a0c1-62f6a7bf2ea7` | espressioni della bambina |

- Spesa: 16 immagini a 0,75 crediti (modello `gpt_image_2_6`), circa 12 crediti.
- **Per le immagini nuove** (passi 1 e 4): un progetto Higgsfield nuovo apposta (`create_project`), `folder_id` del
  progetto su ogni generazione, `use_unlim: false`, scaricare subito, segnare ogni id in un file, cancellare il progetto
  alla fine (`delete_project`, autorizzato dall'utente il 25/11) e dare all'utente l'elenco degli id. Nei prompt niente
  nomi di giochi, niente marchi; descrivere lo stile in positivo e chiedere che i personaggi non abbiano teste sferiche
  lisce, occhi a puntino, corpi senza dettagli.

---

## 7. Altri punti aperti (non del B85)

Rimbalzo realistico da decidere (`docs/b82/rimbalzo.md`); prova `natpf-b81-campi.mjs` parte B da rendere indipendente dal
momento; collaudo dell'utente su Windows; B79.10 app Android generica; carte dei personaggi (solo roadmap).
