# TasteSkill · studio per l'interfaccia di un gioco (B85, 25/11/2026)

Fonti lette: le due versioni scaricate (2.1.5 in `taste/repo-215`, commit `12af471`, tag v2.1.5; 2.5.1 in `taste/repo`,
commit `d1a2bb4` del 24/11/2026), la copia del sito (`taste/sito/index.html`), il codice degli script prima di eseguirli.
Letti per intero: SKILL.md di tutte e due; della 2.1.5 `app-screens.md`, `critique.md`, `tells.md`, `layout.md`,
`type.md`, `colour.md`; della 2.5.1 `system.md`, `motion.md`, `gate.md`, `perf.md`, `copy.md`, più l'inizio di
`layout-v4.md`. Le prove sul gioco vivo sono in `controlli.md`; la lista di controllo per noi in `regole-gioco.md`.

## 1. In breve

- TasteSkill è una **skill per agenti** (un file di istruzioni che il modello legge, più riferimenti, dati e script) che
  vuole togliere a una pagina web l'aspetto «fatto in serie» e farla sembrare decisa da un progettista.
- La **2.1.5** ha due strade: le **pagine** (siti da leggere) e le **schermate d'uso** (dashboard, impostazioni, liste:
  `references/app-screens.md`). La seconda è la parte utile per noi: un gioco ha menu e pannelli che si **usano**, non si
  leggono.
- La **2.5.1** è rifatta per i **siti aziendali** (una sezione per schermo, fotografie vere, effetti solo per siti
  tecnici). Non ha più le schermate d'uso. Ha però un controllore molto più ricco (`consistency.mjs`, oltre 100 controlli),
  un cancello di fine lavoro (`gate.mjs`), `perf.mjs`, `shoot.mjs` e regole forti su accessibilità e fuoco.
- Per noi vale **il metodo** della 2.1.5 (inventario, domanda della schermata, compito più frequente, volto del prodotto,
  parole del mestiere, stati onesti, critica in giri) e **una parte dei controlli** della 2.5.1 (fuoco, contrasto sopra la
  scena, stili dei pulsanti, testo tagliato, bersagli da 44 px). Le regole «da sito» (eroe, foto, sezioni, footer, testi
  in inglese) danno falsi allarmi.
- Licenza MIT: si può usare, copiare e modificare, tenendo l'avviso. Peso: 2,5 MB la 2.1.5, **40 MB** la 2.5.1
  (38 MB sono foto e immagini del kit). Da non mettere intera nel repository.

## 2. Che cosa fa

### 2.1 Struttura comune

| Parte | Che cos'è |
|---|---|
| `SKILL.md` | Il processo, le «regole della casa» e le leggi del mestiere. È ciò che l'agente legge per primo. |
| `references/*.md` | Il dettaglio di ogni regola, con i numeri dello studio da cui vengono. |
| `scripts/*.mjs` | Strumenti Node 22 senza dipendenze. Aprono Chrome senza finestra (protocollo DevTools), misurano, fotografano. |
| `library/*.json` | I dati che gli script «distribuiscono»: direzioni, palette, coppie di caratteri, stili delle schermate d'uso. |
| `assets/` | Un kit di CSS e JS di partenza (base.css, app.css, charts.js nella 2.1.5; system.css, motion, foto, effetti nella 2.5.1). |

Da dove vengono le regole: la 2.1.5 da uno studio di **247 siti** premiati e da **23 schermate d'uso** reali misurate
pixel per pixel (mediane di misure, titoli, colori, righe, raggi); la 2.5.1 da **327 siti** e da una prova su **44 siti**
costruiti dalla skill. Molti numeri sono misure; alcune regole sono dichiarate «gusto del proprietario» (per esempio il
divieto del viola: `app-screens.md` §13 lo dice apertamente).

### 2.2 Il processo della 2.1.5

Pagina (10 passi): leggere il brief e **fare l'inventario del soggetto** (8-12 cose che ha solo lui), scrivere
l'argomento (una riga per sezione: affermazione e prova), farsi distribuire 3 direzioni da `draw.mjs` e sceglierne una,
trovare **l'idea** («su questa pagina, [cosa del soggetto] diventa [il dispositivo della direzione]», con il test del
concorrente), scrivere i testi prima del codice, costruire fermo (prima i token, poi l'eroe, poi le sezioni), controllare
con `lint.mjs` e `inspect.mjs`, **guardare le schermate e scrivere la critica** (14 passate, punteggio, tetti), muovere,
fare rapporto.

Schermata d'uso (`app-screens.md` §2, il pezzo che ci serve):

1. **Inventario dei dati e dei compiti**: gli oggetti, i valori realistici, chi apre la schermata e quanto spesso, il
   compito che viene dopo, le cose solo di questo prodotto. Poi un piccolo file di dati con totali che tornano.
2. **La domanda della schermata** in una riga. Decide che cosa è più grande, che cosa si legge per primo, che cosa si
   toglie. Più **un ritrovato** (il fatto che conta adesso) messo dove si legge subito, vicino all'azione.
3. **Il compito più frequente a un clic**, con il suo comando dove sta la risposta.
4. Uno **stile** tra 7 (`draw.mjs --app`), e prima di costruire **il volto del prodotto**: un modo di prendere carattere
   dal brief e **un elemento che ha solo questo prodotto**, scritti nelle note e controllati sulla prima schermata.
5. Guscio, dati, **stati** (vuoto, zero, caricamento, errore; sopra, scelto, fuoco, disattivato), controllo
   (`lint.mjs --app`, `inspect.mjs --app`), **7 domande di critica** sulle schermate, al massimo 3 giri.

### 2.3 Gli script

| Script | Versione | Cosa fa | Per noi |
|---|---|---|---|
| `draw.mjs` (`--app`) | 2.1.5 | Distribuisce direzioni o stili dalla libreria, con caratteri Google Fonts | No: abbiamo marchio, caratteri locali e stile. Utile solo leggere gli stili di `app.json` come idee. |
| `assets.mjs` | 2.1.5 | Cerca immagini in archivi aperti (rete) con i crediti | No. |
| `lint.mjs` | 2.1.5 | Cerca nel sorgente schemi vietati e frasi fatte (inglese) | Poco: le frasi sono in inglese. |
| `inspect.mjs` (`--app`) | 2.1.5 | Apre la pagina a 1440/768/390, misura titoli, taglie, colori, ombre, gradienti, contrasto, margini; scrive FAIL e WARN e i fogli di schermate | **Sì**, con l'adattatore: le sue sonde e regole girano bene sullo stato vivo. |
| `consistency.mjs` | 2.5.1 | Oltre 100 controlli in Chrome: contrasto anche sopra immagini, fuoco con Tab vera, fuoco nascosto sotto un altro strato, stili dei pulsanti, testo tagliato, bersagli, collisioni sul telefono | **Sì**, sulle istantanee: i controlli d'accesso e di sistema sono i più utili che abbiamo trovato. |
| `shoot.mjs` | 2.5.1 | Schermata intera e una «tessera» per sezione | Poco: il gioco è uno schermo solo; serve come fotografo, le tessere non nascono. |
| `perf.mjs` | 2.5.1 | Byte per tipo, richieste, caratteri, immagini, WebGL, compiti lunghi, FCP/LCP, spostamenti | **Sì** per byte, richieste e richieste rotte; i tempi con WebGL spento non dicono niente su un gioco 3D. |
| `copy-lint.mjs` | 2.5.1 | Conta i vizi dei testi scritti da un modello (liste inglesi) | No: sui nostri testi italiani trova solo «0 / 0 / 0 / 1 / 2 / 3 / 4» come «striscia di numeri». |
| `gate.mjs` | 2.5.1 | Cancello di fine lavoro: lancia i controlli, conta i giri (3), accetta deroghe scritte con il motivo; si aggancia come Stop hook | L'idea sì; lo script no (vuole la struttura del suo kit e scrive in `.taste-skill/`). |
| `start.mjs`, `photos.mjs`, `icons.mjs`, `effects.mjs`, `moments.mjs` | 2.5.1 | Palette e caratteri per mestiere, foto, icone di marchi, effetti WebGL, «momenti» di scorrimento | No. |

## 3. Che cosa cambia tra 2.1.5 e 2.5.1

| Tema | 2.1.5 (25/10) | 2.5.1 (07/11) |
|---|---|---|
| Per che cosa | Pagine **e** schermate d'uso | Solo siti aziendali (software, gioco, prodotto, servizio, luogo) |
| Come si sceglie il look | Il modello sceglie tra 3 direzioni distribuite e trova «l'idea» dal soggetto | Tutto distribuito da script (palette per mestiere, coppia di caratteri, eroe), «mai scegliere per gusto» |
| Composizione | Griglia, margini, sezioni diverse tra loro | **Una sezione per schermo** (alta 1 o 2 schermi a 1440×900), eroe da solo sul primo schermo |
| Immagini | Almeno 4 immagini vere, archivi aperti | Fotografie vere o «sostitute» con licenza, niente didascalie, un credito nel piè di pagina |
| Movimento | Livello obbligatorio (almeno 8 elementi che si muovono) | Entrata dell'eroe, 1-2 «momenti», micro-animazioni al passaggio; effetti WebGL solo per siti tecnici |
| Controllo | `inspect.mjs` (circa 90 regole) | `consistency.mjs` (oltre 100), `check.mjs` del layout, `perf.mjs`, `copy-lint.mjs`, `gate.mjs` con i giri |
| Accessibilità | Fuoco visibile e nomi, citati | Blocco «basics» misurato: nomi, alt, etichette, ordine dei titoli, giro con Tab, anello subito visibile, fuoco mai coperto |
| Schermate d'uso | Capitolo intero con 23 schermate misurate | Assenti |
| Agganci | Nessuno | Uno **Stop hook** nel SKILL.md che lancia `gate.mjs` a ogni fine turno dell'agente |
| Peso | 2,5 MB, 39 file | 40 MB, 1.631 file |

Il sito (`sito/index.html`) descrive ancora la 2.1: direzioni distribuite, immagini con i crediti, il controllo nel
browser, «anche dashboard e schermate d'uso».

## 4. Che cosa vale per un'interfaccia di gioco e che cosa no

Il nostro caso: menu e pannelli HTML sopra una scena WebGL viva, uno schermo fisso (niente scorrimento salvo le Opzioni),
TV, PC e ledwall a 1-4 m, telefono come controller, tastiera, telecomando e mouse. Online: a casa, da soli o in due.

### 4.1 Vale (con il perché)

- **Il metodo delle schermate d'uso** (§2 sopra). Un menu di gioco è una schermata d'uso: si torna ogni volta, si deve
  fare in fretta un compito (giocare). La domanda della schermata e il compito più frequente a un clic sono la cura
  giusta per «Pronto per la partita» (44 scritte in 17 taglie: `b84/critica.md` punto 7).
- **Dare un volto al prodotto** e **un elemento che ha solo questo prodotto**: per noi il telefono-racchetta (presa,
  gesto, stato del collegamento), il campo scelto, il volto del personaggio. Nel menu di oggi la cosa unica (il telefono)
  compare in una riga da 14 px maiuscola spaziata sotto il marchio («Tennis 3D · il telefono è la racchetta») e, in
  Pronto, come chip rosso «Telefono: telefono scollegato» (schermate `lavoro/schermate/generico-menu-1280x720.jpg`,
  `generico-match-1280x720.jpg`).
- **Parole del mestiere** e **una parola per una cosa**: il livello si chiama «Adulto» in Pronto ma «Evento» nella fine
  partita (`natpf_who.js:20`, `natpf_end_card.js:55`); online le Opzioni parlano di «Ledwall 2×2» e «Calibra lo schermo».
- **Stati onesti**: un errore dentro il blocco che fallisce, una frase che dice cosa è successo e cosa fare, il rosso
  solo per un errore vero. È la critica allo «stato del telefono allarmista» di b84, con una regola chiara.
- **La critica sulle schermate, non sul codice**, in giri di al massimo tre, con un formato fisso. E «se un problema si
  vede in una schermata è vero, qualunque cosa dica il codice».
- **I tells da evitare** che riguardano i pannelli: vetro sfocato, aloni sui pulsanti, gradienti decorativi, file di
  schede uguali con l'icona in un quadratino, etichette minuscole maiuscole spaziate, emoji nei titoli, un raggio medio
  per tutto, nove taglie quasi uguali. Molti sono già nella critica di b84; TasteSkill dà loro un nome e una misura.
- **Un solo sistema** (2.5.1 `system.md`): un pulsante pieno per vista, una forma, una scala di raggi, un modo di
  segnare i link, una scala di titoli. Il fine partita ha tre stili di pulsante sulla stessa schermata (controllo
  `button-styles`).
- **Accessibilità misurata** (2.5.1): anello di fuoco visibile subito, diverso dallo stato «scelto», mai sotto un altro
  strato; nomi accessibili; bersagli da 44 px sul telefono. Per noi conta il doppio: si gioca con frecce, telecomando e
  telefono.
- **Movimento come risposta** (`app-screens.md` §2.8: «nelle schermate d'uso il movimento è un riscontro, niente
  entrate»; `motion.md`: 150/120/90 ms, solo trasformazioni e opacità, niente rimbalzi, movimento ridotto rispettato).
  Va bene per menu sopra una scena che si muove già.
- **Bilancio delle prestazioni** come idea (byte, richieste, caratteri, compiti lunghi), con soglie nostre.

### 4.2 Non vale (con il perché)

| Regola TasteSkill | Perché non per noi |
|---|---|
| Una sezione per schermo, eroe da solo, ritmo dello scorrimento, tessere per sezione (2.5.1) | Il gioco è uno schermo fisso con stati; non si scorre. `shoot.mjs` non trova sezioni. |
| Almeno 4 fotografie, un video, foto sostitute, crediti (`few-pictures`, `no-footage`) | L'immagine è la scena 3D. Le foto le usiamo solo nella guida della presa. |
| Entrata dell'eroe, «momenti», scene di scorrimento, effetti WebGL, «pagina ferma» (`still-page`, `moment-none`) | La scena si muove già; altro movimento nei menu distrae e costa fotogrammi. |
| Barra di navigazione, piè di pagina, link per saltare al contenuto, indirizzi, mappe, moduli | Non è un sito. Il «salta al contenuto» non serve in un menu di 5 voci. |
| Testi: h1 con la categoria, un fatto concreto nel primo schermo, pulsanti «verbo + oggetto» dall'elenco inglese (`copy-headline`, `copy-fact`, `copy-buttons`) | Le liste sono inglesi: «Gioca» è un verbo ma viene segnalato. Il principio (azione chiara, niente slogan) vale; il controllo no. |
| Il divieto del viola e del crema con terracotta | È gusto del proprietario, non un dato dello studio (`app-screens.md` §13). Per noi i colori distinguono anche i giocatori (oggi la linguetta del P2 è viola). Teniamo il principio: niente palette «di default». |
| Caratteri distribuiti da Google Fonts (`start.mjs`, `draw.mjs`) | Il gioco va offline nell'installer; usiamo Barlow e Barlow Condensed locali (SIL OFL, `natpf-tennis/fonts/`). |
| Taglie minime 13 px (pagine) e 11 px (schermate d'uso) | Pensate per chi legge a 50 cm. Noi leggiamo a 2-4 m: in b84 il minimo proposto è 2,6-2,8 cqh (19-20 px a 720p). Le nostre soglie sono più severe. |
| Larghezze 1440, 1024, 820, 768, 390 | Le nostre misure: 1280×720, 1920×1080, 1024×600, aree del ledwall, e il telefono (360-430 px) per la pagina della racchetta. |
| Ombre vietate su tutto ciò che sta fermo | Sopra una scena 3D colorata un'ombra corta aiuta a staccare il pannello; il divieto vale per gli aloni colorati. |

### 4.3 Conflitti con le regole del progetto

1. **Unità CSS.** Il kit di TasteSkill usa px, `vw`, `clamp(…vw…)`, `@media` e `100svh`. Da noi: `cqw/cqh` e
   `@container natpf` nel CSS, `viewport()` di `natpf_screen.js` nel JS (il gioco può girare in un'area di ledwall).
   Nessun file CSS del kit si copia così com'è; i token vanno riscritti in cqh. Anche le soglie degli script sono in px:
   vanno lette sulla misura dell'area (44 px a 720p ≈ 6,1 cqh).
2. **Peso.** La 2.5.1 pesa 40 MB; lo zip Cloudflare deve stare sotto 25 MB e la regola è «niente asset pesanti». Niente
   del kit entra nel gioco.
3. **Lingua.** Testi dell'interfaccia in italiano, voce in inglese. `copy-lint.mjs` e le parti testuali di
   `consistency.mjs` sono solo inglesi: servono un nostro elenco di parole e i nostri controlli dei testi.
4. **Android.** Le prestazioni contano sulla pagina del telefono. TasteSkill qui è d'accordo con noi: niente vetro
   (`backdrop-filter`), solo trasformazioni e opacità. Il B9 aveva misurato 59 → 27 fps con lo sfocato sopra la tela.
5. **Il processo di lavoro.** La 2.5.1 nel suo SKILL.md aggiunge uno **Stop hook** che lancia `gate.mjs` a ogni fine
   turno e può bloccarlo fino a 3 giri. Con le nostre regole (un agente alla volta, commit e push dopo verifica, documenti
   di ripresa) un blocco automatico a fine turno è un rischio. Non va installata come skill attiva.
6. **Le due edizioni.** I controlli vanno lanciati per edizione (generico e torino-2026): i testi, i campi e le opzioni
   cambiano.

## 5. Licenza e peso

- Licenza **MIT**, «Copyright (c) 2026 Leonxlnx». Si può copiare e modificare; l'avviso di licenza va tenuto nei file
  copiati. Le foto della 2.5.1 hanno licenze proprie (Unsplash, Wikimedia): non le usiamo.
- 2.1.5: cartella della skill 2,5 MB (script 340 KB, libreria 1,7 MB di JSON, riferimenti 304 KB). Le tre parti che ci
  servono (`lib/probe.mjs` 82 KB, `lib/rules.mjs` 37 KB, `lib/cdp.mjs` 12 KB) più `inspect.mjs` (29 KB) fanno 160 KB.
- 2.5.1: cartella della skill 40 MB (assets 38 MB, script 1,6 MB di cui `consistency.mjs` da solo 1 MB in un file).
- Requisiti: Node 22 e un Chrome o Chromium. Qui: Node 22.22, il Chromium di Playwright; serve `--no-sandbox` perché si
  gira come root (`taste/bin/chrome` lo aggiunge).

## 6. Come lo usiamo

**In analisi.**
- Ogni schermata passa da `regole-gioco.md`: domanda in una riga, cosa è più grande, compito più frequente e quanti
  clic, parole, stati, soglie.
- Critica scritta nel formato fisso (giro, visto in un secondo, domanda, tre problemi con la schermata che li mostra),
  al massimo tre giri. Le prove sono schermate e misure, mai impressioni.
- `controlla.mjs` dà le misure di partenza per ogni stato e ogni misura dello schermo.

**In progetto.**
- Prima di disegnare: inventario dei dati e dei compiti, la domanda e il ritrovato di ogni schermata, il volto e
  l'elemento solo nostro (scritti nelle note e controllati sulla prima schermata).
- Ogni blocco risponde a una domanda; un blocco senza domanda si toglie.
- I tells di `regole-gioco.md` §3 sono la lista di cose da non riprodurre. Togliere non basta: lo spazio si riempie con
  la cosa del prodotto (il telefono, il campo, il personaggio), non con un altro ornamento.

**In implementazione (cancello prima di ogni unione).**
- `node taste/controlla.mjs` sugli stati toccati, in tutte e due le edizioni, a 1280×720, 1024×600 e 1920×1080, più
  `consistency.mjs` sulle istantanee. Blocca l'unione solo su un elenco di controlli affidabili (`controlli.md` §4):
  contrasto (anche sopra la scena), fuoco visibile e distinto dallo scelto, fuoco nascosto sotto una finestra, stili dei
  pulsanti, testo tagliato, bersagli sul telefono, caratteri non caricati, taglie sotto la nostra soglia.
- Ogni deroga si scrive con il motivo, come fa `gate.mjs` (al massimo 5; oltre si corregge).
- Tre giri al massimo, poi si scrive cosa resta aperto.

**Installarlo nel repository?** Consiglio: **no, non la skill intera**, e no allo Stop hook. Sì a un piccolo strumento
nostro:
- `tools/ui-check/` (circa 200 KB): `controlla.mjs` adattato (stati, istantanee, soglie nostre in cqh), più i tre file
  della 2.1.5 che servono (`probe.mjs`, `rules.mjs`, `cdp.mjs`, 131 KB) con l'avviso MIT, e un `regole.json` con i
  controlli che bloccano e quelli che sono solo segnalazioni.
- `consistency.mjs` della 2.5.1 (1 MB) resta **fuori**: lo strumento lo scarica a una versione fissata (tag v2.5.1) in
  una cartella temporanea quando serve, oppure lo si lancia da una copia locale indicata con una variabile.
- Prima di unire, la stessa verifica gira nelle prove nel browser (`tools/e2e/`), non nella suite `npm test`
  (troppo lenta: circa 30 s per stato e misura).
