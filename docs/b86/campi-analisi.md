# Campi e ambienti: perché sembrano poveri e sgranati, e come alzare la qualità

Fase 1 della richiesta grafica (26/11/2026). Analisi in sola lettura: nessun file del repository è stato toccato. Codice
letto alla versione del checkout `natpf-simulator` (ultimo commit visto `9be94ae`, versione 2026-11-26.1). Tutto quello che
è stato prodotto (foto, misure, script, prototipo) sta in questa cartella.

Nota sul checkout: durante l'analisi un altro agente aveva modifiche non ancora salvate nel checkout principale (tra
l'altro il nome del generico passa da «Tennis Simulator» a «Super Shot», per questo i cartelloni nelle foto dicono SUPER
SHOT). I file che costruiscono i campi (`natpf_campo_aperto.js`, `natpf_campi_aperti.js`, `natpf_arena.js`,
`natpf_arena_generica.js`, `site/js/tennis/arena.js`, `game_engine.js`, `natpf_camera.js`) non avevano differenze rispetto
al commit: le foto mostrano i campi come sono nel commit.

Come ho lavorato: letto il codice dei campi e del motore; avviato Vite in locale (porta 3741, `?intro=0&menu=vecchio`, e
`&edizione=torino-2026` per la fiera); con Chromium e Playwright ho cambiato campo con `natpfArena.cambiaAmbiente`, messo la
camera in sei pose fisse, disegnato e letto il canvas (`toDataURL`, quindi senza interfaccia sopra). Per ogni campo ho
misurato chiamate di disegno, triangoli, texture e quanti pixel a schermo occupa un metro di campo. Il rendering è
**SwiftShader (WebGL in software)**: le immagini sono fedeli (stessa pipeline, MSAA 4x attivo), i tempi **no**. Nessuna
misura di prestazioni vere (GPU, telefono Android, PC della fiera, ledwall) è stata fatta.

---

## 0. In breve

**Le cause principali, in ordine di peso**

1. **Texture disegnate troppo piccole per la distanza da cui si guardano.** Erba e terra rossa sono una tela di 512 × 896 px
   stesa su 24,6 × 42,2 m: **21 px per metro**. Dalla camera della partita la riga di fondo vicina occupa 76 px/m a
   1440 × 900 e 101 px/m a 1920 × 1080; in prima persona, 4 m davanti, 138 px/m. La texture viene quindi **ingrandita da 3,6
   a 12 volte**: grana, segni e usura diventano macchie sfocate. Stesso problema per cielo (7 volte), spalti del cemento (3
   volte), prato esterno (tela di 64 px ripetuta ogni 11 m), edera (15 px/m). Il limite viene da una regola del progetto:
   i test chiedono tele di al massimo 1024 × 512 px (vedi §2.8).
2. **Campi a tinta unita e materiali piatti.** Turchese, cemento e palazzetto sono un colore pieno senza alcun dettaglio;
   tutto l'ambiente usa `MeshLambertMaterial` o `MeshBasicMaterial`, senza mappa d'ambiente, riflessi, rugosità né
   occlusione ambientale. Ne esce l'aspetto "plastica piatta" e le grafiche sui muri sembrano adesivi.
3. **Righe più sottili di un pixel.** Le righe sono strisce di geometria larghe 5 o 6 cm. La riga di fondo lontana a
   schermo è alta **0,37 px** (1440 × 900), **0,49 px** (1920 × 1080), **0,09 px** in prima persona: compare a tratti,
   sparisce, e in movimento sfarfalla. È la "scalettatura" più visibile, proprio dove si giudica dentro o fuori.
4. **Rete disegnata con una griglia di 8 px** (maglie da 20 × 13 cm invece di 4,5 cm): da vicino quadrettoni sfocati, da
   lontano una trama che vibra.
5. **Poca profondità.** Fanno ombra solo giocatori, muretti, sedia, panchine e ombrelloni: tribune, tettoie e spalti no;
   nessuna AO di contatto alla base di muri e gradoni; di sera (cemento) nessuna pozza di luce dei fari.
6. **Geometria d'ambiente molto semplice:** alberi e siepi sono icosaedri a facce piatte, il prato è a due toni, la città e
   gli spalti alti sono tele ingrandite.

**Cosa non è la causa** (verificato): il renderer ha già antialias MSAA (4 campioni), mipmap, anisotropia al massimo della
scheda (16) sulle tele del campo aperto, uscita sRGB, tone mapping ACES, ombre PCF morbide a 2048 px, densità dei pixel
fino a 2. Non c'è post-processing che tolga l'MSAA. La "pixelatura" non viene dalle impostazioni del renderer ma da
**quanta informazione c'è nelle superfici** e da **come sono fatte righe e rete**.

**Piano consigliato (dettagli nel §5)**

| Priorità | Intervento | Guadagno | Costo in gioco |
|---|---|---|---|
| P1 | Righe calcolate nello shader, antialias, mai sotto 1 px | alto (righe nitide e stabili) | trascurabile |
| P1 | Superfici "grande scala + dettaglio": tela attuale per le forme grandi, grana e segni nello shader o in una piccola texture ripetuta, in coordinate del mondo | molto alto | basso o medio (regolabile per livello) |
| P1 | Rete in shader con la maglia vera, pali e nastro rifatti | alto (è al centro di ogni inquadratura) | trascurabile |
| P1 | Cielo con gradiente nello shader e nuvole come sprite con tela propria | medio (prima persona: alto) | trascurabile |
| P2 | AO cotta nei colori dei vertici + strisce d'ombra di contatto; ombre finte di tribune e tettoie; ombra dinamica stretta sul campo | alto (profondità) | nullo o in calo |
| P2 | Mappa d'ambiente generata nel codice + materiali con rugosità per campo, pali, sedili; grafiche stampate illuminate | medio | medio (solo livelli alto e medio) |
| P2 | Luce della sera sul cemento (pozze dei fari, bagliori) | medio | basso |
| P3 | Alberi, siepi, prato, recinzioni, spalti e città rifatti nel codice; pubblico del palazzetto con livelli di dettaglio | medio | in calo sul palazzetto |
| P0, trasversale | Livelli di qualità automatici (alto, medio, basso) e una prova di prestazioni su macchine vere | permette tutto il resto | nessuno |

Il prototipo del §4 (righe, grana e rete nello shader, nessuna immagine nuova) mostra il guadagno su tutti e cinque i campi.

---

## 1. Come sono costruiti i campi

### 1.1 Edizioni e ambienti

| Ambiente | Edizione | Chi lo costruisce | Note |
|---|---|---|---|
| `palazzetto` | fiera `torino-2026` (unico campo) | `site/js/tennis/arena.js`, `buildArena` (riga 230) | grafiche dell'evento in `site/assets/arena/*.png` (dieci PNG da 0,6 a 2 Mpx, 850 KB in tutto) |
| `aperto` (Turchese) | generico «Super Shot», campo di base | `natpf-tennis/src/natpf/natpf_campo_aperto.js`, `costruisciAllAperto` (riga 253) con `TEMA_TURCHESE` | tutto nel codice, tele su canvas |
| `erba`, `terra`, `cemento` | generico | stesso costruttore con i temi di `natpf_campi_aperti.js` | tema = colori, cielo, orizzonte, superficie, decoro |

Scelta e memoria del campo: `natpf_campi.js` (`leggiCampo`, `salvaCampo`); luci per ambiente e cambio campo:
`natpf_arena.js` (`AMBIENTI`, `AMBIENTI_CAMPI`, `cambiaAmbiente`, `liberaAmbiente`). Nel generico il palazzetto non è
selezionabile (`edizioni/generico.js:24`); in fiera c'è solo il palazzetto (`edizioni/torino-2026.js:21`).

### 1.2 Renderer (`natpf-tennis/src/game_engine.js`)

- `WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })` (309-313): MSAA sul framebuffer, 4 campioni
  misurati (`gl.SAMPLES`).
- `setPixelRatio(renderPixelRatio(devicePixelRatio))` (314) con `renderPixelRatio = min(dpr, 2)`
  (`natpf_camera.js:131`): a 1 sugli schermi a 100 %, fino a 2 sugli schermi ad alta densità.
- Ombre `PCFSoftShadowMap` (316-317), mappa 2048 × 2048 (500-501), riquadro per ambiente (`natpf_arena.js`, `ombre`).
- `outputColorSpace = SRGBColorSpace` (318), `ACESFilmicToneMapping` con esposizione 1,12 (319-320).
- Camera 45° verticali, `near 0,1`, `far 260` (324); la camera della partita si adatta alla forma dello schermo
  (`frameMatchCamera`: 49,4° a 16:10). Prima persona 78°.
- Luci: emisfera + sole direzionale con ombre + luce di riempimento (494-512), ricolorate per ambiente.
- Nessun `EffectComposer` o render target: si disegna direttamente sul canvas (`render()`, 4524-4530). Nessuna
  `scene.environment`.
- I vecchi modelli GLB dello stadio del motore base non si scaricano più (856-885): l'ambiente è tutto procedurale.

### 1.3 Campo aperto e temi (`natpf_campo_aperto.js`, `natpf_campi_aperti.js`)

- **Tele** (`tex`, riga 257): `CanvasTexture` sRGB, mipmap automatiche, anisotropia = massimo della scheda (fino a 16).
- **Cielo**: sfera di raggio 185 (32 × 16 segmenti) con una tela 1024 × 512, `toneMapped: false` (273). Sole: sprite 128 px.
- **Orizzonte**: cilindro con una tela 1024 × 128 ripetuta 4 volte (cemento: 2048 × 256 ripetuta 2 volte, città).
- **Prato esterno**: cerchio di 200 m con una tela **64 × 64** a due verdi ripetuta 36 volte (282).
- **Superficie**: turchese e cemento a tinta unita nei colori dei vertici (294-295); erba e terra con una tela
  **512 × 896** su tutto il fuori campo (291, `natpf_campi_aperti.js:183` e `:325`), grana fatta di rettangoli di 1-3 px
  (87, 218).
- **Righe**: piani di geometria larghi 6 cm, fusi nella mesh dei pezzi fermi a 1,2 cm da terra (298-300).
- **Rete**: piano con il profilo vero e una tela 512 × 64 con una griglia ogni 8 px (103-108, 316); nastro a tubo, pali
  quadrati.
- **Tutto il resto**: geometrie semplici fuse (`mucchio`) in poche mesh con i colori nei vertici, `MeshLambertMaterial`
  (488-495); grafiche con il nome del gioco su tele (`natpf_arena_generica.js`) con `MeshBasicMaterial` (non prendono luce
  né ombra); pubblico, sedili, alberi, palme e siepi in `InstancedMesh`.
- **Ombre**: proiettano solo `NatpfApertoOmbra` (muretti, sedia, pali, panchine), persone e ombrelloni; sotto gli alberi
  macchie scure finte (`ombreFinte`, 210).

### 1.4 Palazzetto (`site/js/tennis/arena.js`)

- Fuori campo: tela 256 × 432 con un gradiente radiale (239); campo: colore pieno (241); righe: piani di 5 cm (243-245).
- Rete: stessa griglia 512 × 64 (259-262). Tele interne con anisotropia fissa a 4 (22).
- Grafiche dell'evento da PNG con anisotropia massima (29); `pannello-led.png` e `fascia-led.png` vengono caricate due
  volte ciascuna (290 e 528; 482 e 531): due copie in memoria video della stessa immagine.
- Due anelli di tribune completamente pieni: 27.260 istanze, **1,42 milioni di triangoli** (vedi §2.10).

---

## 2. Le cause, con le prove

### 2.1 Densità delle texture: quanti pixel di texture per pixel di schermo

Densità a schermo misurata proiettando con la camera vera un metro di campo (`misure-*.json`, campi `vicino`, `lontano`,
`a4m`, `a8m`):

| Vista | Riga di fondo vicina | Riga di fondo lontana |
|---|---|---|
| Partita 1440 × 900 (49,4°) | 75,8 px/m | 27,7 px/m |
| Partita 1920 × 1080 (45°) | 101,1 px/m | 37,0 px/m |
| Prima persona 1440 × 900 (78°) | 138 px/m a 4 m, 69 px/m a 8 m | 22,9 px/m |

Con uno schermo a densità 2 (portatili ad alta risoluzione) i valori raddoppiano.

| Texture | Dimensione | Densità sulla superficie | Ingrandimento tipico in gioco |
|---|---|---|---|
| Erba e terra (`aperto:superficie`) | 512 × 896 | 20,8 px/m | 3,6 volte (partita 1440), 4,9 (partita 1920), 6,6 (prima persona a 4 m), 12 (vista ravvicinata `fondo`) |
| Prato esterno | 64 × 64, ripetuta ogni 11,1 m | 5,8 px/m | da 2 a 9 volte, ma è a due tinte: più che sfocato è vuoto |
| Cielo | 1024 × 512 sulla sfera | 2,8 px per grado | 7 volte (partita 1440: 19,8 px per grado), 4,9 volte in prima persona |
| Rete | 512 × 64 su 12,8 × 1,07 m | 40 × 60 px/m, maglia 20 × 13 cm | circa 1:1 dalla partita, 10 volte nella vista `rete` |
| Spalti del cemento | 512 × 256 su 48 m | 10,7 px/m | circa 3 volte dalla partita |
| Edera (erba) | 512 × 128 su 34 m | 15 px/m | circa 1,7 volte dalla partita |
| Orizzonte, città | 1024 × 128 (×4), 2048 × 256 (×2) | 4,4-4,7 px/m a 140-150 m | circa 1,5 volte |
| Fuori campo del palazzetto | 256 × 432 | 9,8 px/m | è un gradiente: non si nota |
| Scritte, cartelloni, tabellone | 512-1024 px | 100-280 px/m | adeguate |

Per avere 1 pixel di texture per pixel di schermo sulla riga di fondo vicina a 1920 × 1080 la tela del campo dovrebbe
essere circa 2500 × 4300 px (42 MB di memoria video senza mipmap, 56 MB con): non è la strada. In prima persona servirebbe
molto di più. Per questo il §5 propone il dettaglio in coordinate del mondo (shader o piccola texture ripetuta) e non tele
più grandi.

Prove visive: `dettagli/d2-terra-fondo-vicino-x2.png` (segni di scivolata e grana diventati macchie morbide),
`dettagli/d4-erba-nuvole-x2.png` (bordi delle nuvole sfumati), `dettagli/d3-cemento-spalti-citta-x2.5.png` (pubblico
degli spalti a puntini sfocati, finestre a quadratini molli).

### 2.2 Righe sotto il pixel

Righe di geometria da 6 cm (`natpf_campo_aperto.js:298`) e 5 cm (`arena.js:243`). Spessore a schermo della riga di fondo
lontana: **0,37 px** a 1440 × 900, **0,49 px** a 1920 × 1080, **0,09 px** in prima persona. Con 4 campioni MSAA una
striscia di 0,4 px accende un campione su quattro solo in certi punti: la riga appare a tratti, più chiara o più scura a
seconda della posizione, e con la camera che si muove durante lo scambio sfarfalla. Vedi
`dettagli/d1-aperto-rete-e-fondo-lontano-x3.png` e `dettagli/d5-palazzetto-maxischermo-tribune-x2.5.png`. Le righe vicine
(2,7-3,7 px) sono nitide.

### 2.3 Rete

`disegnaRete` (`natpf_campo_aperto.js:103-108`) e la copia in `arena.js:259-262` disegnano una griglia ogni 8 px con linee
di 2 px su 512 × 64: maglie di 20 × 13 cm (vere: 4,5 cm), rettangolari. Da vicino (`gen-*-rete-1440x900.png`) sono
quadrettoni sfocati e scuri; a distanza media le mipmap mediano la griglia in modo irregolare (trama che vibra). Pali a
sezione quadrata, nessun dettaglio (fascia, cavo, tappi).

### 2.4 Cielo, orizzonte, spalti, città

Tutti fatti da tele piccole stese su superfici enormi (§2.1). Il cielo è la tela più ingrandita del gioco e in prima
persona occupa metà dello schermo. Le nuvole sono ellissi disegnate sulla tela: ingrandite 5-7 volte perdono il bordo.

### 2.5 Superfici a tinta unita, materiali piatti

- Turchese, cemento e palazzetto: il campo è un colore solo (`natpf_campo_aperto.js:294-295`, `arena.js:241`). Nessuna
  grana, nessuna usura, nessuna variazione: sembra un pavimento di plastica.
- Tutti i 23 materiali dell'ambiente turchese sono Lambert (12), Basic (10) o sprite (1) (`texture.mats` in `misure-*.json`): niente
  riflesso, niente rugosità, niente mappa d'ambiente. Le superfici non reagiscono alla luce in modo diverso tra loro
  (acrilico, terra, erba, metallo, plastica dei sedili sono tutti uguali).
- Le grafiche stampate (scritte sui muri, cartelloni, stendardi) sono `MeshBasicMaterial`: non prendono luce né ombra e
  sembrano incollate sopra la scena. Va bene per i LED, non per i teli stampati.

### 2.6 Luce e profondità

- Ombre vere solo di pochi oggetti (§1.3); tribune, tettoie dell'erba, spalti del cemento e torri non proiettano niente. Con
  il sole basso della terra rossa (`LUCE_TERRA = [-26, 17, -9]`) mancano proprio le ombre lunghe che danno profondità.
- Nessuna occlusione ambientale: base dei muri, gradoni, sotto le panchine e i sedili hanno la stessa luce del resto.
- Mappa delle ombre 2048 px su un riquadro di 52 × 48 m (aperto) o 60 × 56 m (terra): 34-39 punti per metro, cioè 2-3 px
  a schermo per punto in partita e circa 3,5 in prima persona. Accettabile, ma metà della mappa copre zone dove nessuno
  proietta ombre.
- Cemento "di sera": i fari sono piani bianchi e un bagliore additivo, ma sul campo non arriva nessuna pozza di luce; il
  pavimento è uniforme (`gen-cemento-*.png`).
- Il cielo non passa per il tone mapping (`toneMapped: false`, riga 273) mentre tutto il resto sì (ACES, esposizione 1,12):
  cielo e scena hanno due rese diverse del colore. È un giudizio estetico da verificare a occhio con l'utente.

### 2.7 Geometria d'ambiente

- Alberi: quattro icosaedri di dettaglio 1 con le facce piatte (`alberoGeometria`, riga 181); siepi e cipressi: icosaedri
  stirati; pini: icosaedri schiacciati. Stile "low poly" che stona con personaggi e pubblico più curati.
- Prato esterno a due bande piatte; nessuna recinzione o frangivento intorno ai campi da circolo (erba, terra).
- Spalti alti del cemento e città: superfici piatte con una tela.

### 2.8 Regole del progetto che oggi bloccano la risoluzione

I test fissano dei tetti decisi nei blocchi B79-B81 ("niente file pesanti"):

- `test/natpf-campo-aperto-b80.test.mjs:170` e `test/natpf-generico-b79.test.mjs:103`: tele di al massimo 1024 × 512 px;
  `test/natpf-campi-b81.test.mjs:219`: al massimo 2048 × 256 px. Con questo tetto la superficie del campo non può
  superare circa 21 px/m.
- Stessi file, righe 161-162 e 214-215: al massimo 26 mesh e meno di 260.000 triangoli per ambiente all'aperto.
- `natpf-campi-b81.test.mjs:164-182`: contrasto minimo tra palla gialla e superficie, righe, telo, cielo. Qualunque dettaglio
  nuovo deve avere media zero (non cambiare il colore medio) per non toccare queste misure.

Le soluzioni proposte non hanno bisogno di tele più grandi: restano dentro questi tetti, salvo dove indicato.

### 2.9 Impostazioni già corrette (non sono la causa)

MSAA attivo e non annullato da post-processing; mipmap generate su tutte le tele (`generateMipmaps: true`, filtro
`LinearMipmapLinear`); anisotropia 16 sulle tele del campo aperto e sui PNG dell'evento (4 sulle tele interne del
palazzetto: da portare al massimo, guadagno piccolo); nessun `NearestFilter` sulle superfici; uscita sRGB; il canvas non
viene ingrandito via CSS. Il registro e la diagnostica salvano già il nome della scheda video
(`registro_registratore.js`, `diag_recorder.js`): utile per sapere se il PC della fiera gira in SwiftShader, cosa che il
programma Windows permette come riserva (`natpf-desktop/src/main.mjs:48`). Non l'ho verificato sui dati del registro.

### 2.10 Numeri di carico (SwiftShader: conteggi validi, tempi no)

| Ambiente | Chiamate di disegno (partita) | Triangoli disegnati (partita) | Istanze | Memoria texture (RGBA + mipmap, stima) |
|---|---|---|---|---|
| Turchese | 209 | 219.000 | 1.658 | 8,8 MB |
| Erba | 209 | 220.000 | 1.709 | 9,2 MB |
| Terra rossa | 207 | 224.000 | 1.671 | 8,9 MB |
| Cemento | 208 | 176.000 | 1.401 | 13,2 MB |
| Palazzetto (fiera) | 306 | **1.452.000** | 27.260 | 39,4 MB |

Nel campo aperto il pubblico pesa 99.000 triangoli su 178.000 dell'ambiente. Nel palazzetto: anello basso 2.605 persone ×
202 triangoli (526.000), anello alto 4.939 × 108 (533.000), sedili 8.351 × 24 (200.000), gradini 100.000. Su un PC con
scheda video è sopportabile; su Android di fascia bassa è il primo costo da tagliare (livelli di dettaglio, §5 P3).

---

## 3. Le foto dello stato attuale

Pose della camera (uguali per tutti i campi):

- `partita`: camera della partita del motore (z 22,8, alta 7,8 m, `frameMatchCamera`);
- `prima`: prima persona del giocatore (corpo nascosto come in gioco, 78°);
- `rete`: vicino alla rete dal lato del P1; `fondo`: sopra la riga di fondo, guardando in basso;
- `panoramica`: dall'alto, in diagonale; `tribuna`: dal campo verso la tribuna lunga.

File: `gen-<campo>-<posa>-1440x900.png` (generico: aperto, erba, terra, cemento), `fiera-palazzetto-<posa>-1440x900.png`,
e a 1920 × 1080 `gen-{aperto,erba,terra}-{partita,prima}-1920x1080.png`, `fiera-palazzetto-partita-1920x1080.png`.

- Foglio d'insieme: `foglio-contatti-1440x900.jpg` (5 campi × 6 pose).
- 1920 × 1080 e ingrandimenti dei difetti (pixel ingranditi senza filtro): `foglio-contatti-1920-e-dettagli.jpg`, singoli in
  `dettagli/`.
- Misure: `misure-gen-1440x900-aperto_erba_terra_cemento.json` (tutte le pose tranne la prima persona),
  `misure-gen-1440x900-prima.json`, `misure-gen-1920x1080-partita.json`, `misure-gen-1920x1080-prima.json`,
  `misure-fiera-1440x900-palazzetto-tutte.json`, `misure-fiera-1440x900-palazzetto-prima.json`,
  `misure-fiera-1920x1080-palazzetto.json`.

Note sulle foto: SwiftShader rende come una GPU (stessi shader, MSAA 4x); i colori possono differire di poco da un browser
con GPU. L'unico errore in pagina è un 404 su `/natpf/turn.json` (configurazione della sfida tra due computer), estraneo ai
campi.

---

## 4. Prototipo "prima e dopo" (solo dimostrativo)

`prototipo-pagina.js`, iniettato nella pagina dopo il cambio di campo (`PROTO=1 node scatta.cjs ...`). Nessun file del
progetto toccato, nessuna immagine nuova. Tre cose:

1. **Grana nello shader**: rumore a quattro ottave in coordinate del mondo sulla superficie del campo (e, nel campo aperto,
   su tutta la mesh dei pezzi fermi), con ogni ottava che si spegne quando diventa più fine di circa due pixel (`fwidth`):
   dettaglio a qualunque distanza, senza sfarfallio.
2. **Righe analitiche**: le righe di geometria tolte (66 vertici nel campo aperto, 11 mesh nel palazzetto) e sostituite da
   un piano unico che calcola la distanza dalla riga; bordo antialias di un pixel e, quando la riga sarebbe più sottile di un
   pixel, resta larga un pixel e diventa più chiara in proporzione. Righe di fondo a 8 cm, le altre a 5 cm (misure vere).
3. **Rete in shader**: maglia di 4,5 cm con fili di 4-5 mm, antialias da vicino; quando la maglia scende sotto i 2-3 px
   diventa un velo con la trasparenza media.

Risultati (`foglio-confronto-prima-dopo.jpg`, coppie in `confronto/`, ingrandimenti
`confronto/zoom-gen-aperto-righe-lontane-prima-sopra-dopo-sotto.png`,
`confronto/zoom-fiera-palazzetto-righe-lontane-prima-sopra-dopo-sotto.png`,
`confronto/zoom-gen-erba-prima-terreno-prima-sopra-dopo-sotto.png`):

- la riga di fondo lontana diventa una linea continua e regolare (prima: quasi invisibile e spezzata);
- la rete da vicino ha la maglia vera e nitida (`confronto/fiera-palazzetto-rete.jpg`, `confronto/gen-terra-rete.jpg`);
- il terreno in prima persona e da vicino prende una grana fine e stabile invece del colore pieno;
- chiamate di disegno: +1 nel campo aperto (il piano delle righe), **-10 nel palazzetto** (11 righe diventano 1).

Limiti del prototipo, da sistemare nel lavoro vero: i segni grandi della terra rossa e l'usura dell'erba sono ancora quelli
della tela (sfocati); la rete vista dalla partita diventa un velo troppo leggero (opacità da tarare, o maglia un po' più
grande per lo stile); il rumore è in ALU (la versione finale per Android userebbe una piccola texture di rumore, §5);
nessuna misura di costo su GPU vera.

---

## 5. Soluzione consigliata, per priorità

Principio: **dettaglio calcolato, non immagini più grandi.** Tutto nel codice, come il resto del progetto; nessuna
dipendenza nuova; tutto con quello che three.js 0.160 ha già (onBeforeCompile sui materiali esistenti, `PMREMGenerator`,
`AgXToneMapping`, istanze). Nessun cambiamento a fisica, gioco, controlli o camere: le righe e la rete della fisica sono
costanti nel motore (`NET_HEIGHT_CENTER`, `game_engine.js:91`), nessun raycast sulle mesh dell'arena.

Le stime di costo sono **ragionate, non misurate**: vanno confermate con la prova di P0.

### P0 · Prerequisiti (prima di tutto)

**P0.1 Prova di prestazioni su macchine vere.** Una pagina di prova (o un parametro `?prova=grafica`) che fa girare la
camera della partita e della prima persona per 20 s per ogni campo e registra i tempi del fotogramma (con
`EXT_disjoint_timer_query_webgl2` dove c'è). Da far girare su: PC della fiera, un portatile con grafica integrata, un
Android di fascia media e uno di fascia bassa, ledwall. Senza questi numeri ogni scelta di costo è alla cieca.
Impegno: 0,5-1 giorno.

**P0.2 Livelli di qualità automatici** (Alto, Medio, Basso, più la scelta manuale in Opzioni). Si decide all'avvio da nome
della scheda video, `deviceMemory`, numero di core, Android o no; poi un controllo sul tempo dei fotogrammi scende di un
livello se il gioco rallenta. Cosa cambia tra i livelli: densità dei pixel (Basso 1; Medio fino a 1,5; Alto fino a 2, e sul
PC della fiera eventualmente 1,25-1,5 anche su schermi a densità 1, solo se la prova lo permette), ottave del dettaglio,
materiali con rugosità sì o no, dimensione della mappa delle ombre, pubblico (`setDensity` esiste già, livelli di
dettaglio). Oggi `installNatpfArena` riceve sempre `quality = 1` (`game_engine.js:392`, `natpf_arena.js:156`).
Guadagno: rende possibile tutto il resto senza penalizzare Android. Rischio basso. Impegno: 1-2 giorni.

### P1 · Il salto di nitidezza (guadagno più alto, rischio basso)

**P1.1 Righe nello shader** (come nel prototipo, in versione pulita). Un materiale per le righe con distanza analitica,
antialias con `fwidth`, larghezza minima 1 px con attenuazione; misure vere (fondo 8-10 cm, altre 5 cm). Si può anche
calcolare dentro il materiale della superficie, senza piano in più.
Guadagno: alto, soprattutto righe lontane e prima persona; finisce lo sfarfallio. Costo: trascurabile (poche decine di
istruzioni sui pixel del campo), una chiamata di disegno in meno o in più. Download: zero. Rischio: basso (test sui pezzi
e sui contrasti da aggiornare; da verificare che dentro e fuori si leggano bene). Impegno: 0,5-1 giorno per tutti i campi.

**P1.2 Superfici "grande scala + dettaglio".** La tela attuale resta per le forme grandi (strisce dell'erba, zone d'usura,
sfumature verso il muro) ma senza il dettaglio fine; il dettaglio va in coordinate del mondo:

- **una piccola texture di rumore ripetibile** generata nel codice all'avvio (256 × 256, quattro canali con quattro rumori
  diversi, 256 KB in memoria video), letta a due o tre scale (per esempio ogni 0,5 m, 2 m, 8 m): le mipmap e l'anisotropia
  fanno da sole l'antialias, costa due o tre letture di texture per pixel, va bene anche sui telefoni;
- sopra, nello shader, le cose che devono essere nitide: bordi delle strisce dell'erba, segni della scopa sulla terra,
  scivolate e impronte come forme analitiche o come piccoli decal di geometria, usura con bordo frastagliato dal rumore.

Per campo: **erba** strisce di taglio nette, fili con un rumore allungato, usura chiara a fondo campo, leggera
differenza di lucentezza tra le bande (è quella che fa vedere le strisce nel tennis vero); **terra rossa** grana fine,
linee della stuoia, polvere chiara sulle righe, scivolate nitide; **cemento, turchese, palazzetto** sabbia dell'acrilico
fine, leggerissima macchiatura, segni delle suole vicino alle righe di fondo, lucentezza bassa.
Il rumore deve avere media zero: il colore medio, e quindi i contrasti con la palla misurati dai test, restano quelli.
Guadagno: molto alto (è il difetto più visibile). Costo: basso con la texture di rumore (Basso: una scala; Alto: tre più
le forme). Download: zero. Rischio: medio-basso (taratura estetica, contrasto con la palla). Impegno: 2-4 giorni.

**P1.3 Rete rifatta.** Maglia vera in shader (come nel prototipo) con opacità media tarata per lo stile; nastro bianco
largo con un filo di ombra, fascia centrale, cavo, pali cilindrici con il tappo e la manovella, sottile ombra a terra.
Guadagno: alto (sta al centro di ogni inquadratura). Costo: trascurabile. Rischio: basso (leggibilità della palla dietro la
rete). Impegno: 0,5-1 giorno.

**P1.4 Cielo.** Gradiente del cielo calcolato nello shader della sfera (nitido a qualunque ingrandimento, stessi colori di
`CIELO_APERTO` e `PALETTE_CAMPI`), sole o luna analitici con l'alone; nuvole come 6-12 sprite con una tela di nuvola
512 × 256 ciascuna (o due o tre tele condivise), posizionate come oggi (mai dietro le righe di fondo). Le stelle del
cemento come punti. Guadagno: medio, alto in prima persona. Costo: trascurabile; memoria uguale o minore di oggi.
Rischio: basso (test sul contrasto del cielo da riscrivere sui colori). Impegno: 1 giorno.

**P1.5 Piccole cose.** Anisotropia al massimo anche sulle tele interne del palazzetto (`arena.js:22`); caricare una volta
sola `pannello-led.png` e `fascia-led.png` (circa 4 MB di memoria video in meno). Impegno: un'ora.

### P2 · Luce, materiali, profondità

**P2.1 Occlusione ambientale cotta.** Quando `mucchio().fondi()` fonde i pezzi, scurire i vertici vicino a terra e negli
angoli interni (base dei muri, fondo dei gradoni, sotto sedili e panchine); più strisce d'ombra di contatto (piani con un
gradiente, una mesh sola) alla base di muri, tribune, telo, pali, sedia. Per il pubblico in istanza: un'ombra di contatto
sotto il sedile. Guadagno: alto sulla profondità ("gli oggetti poggiano a terra"). Costo in gioco: zero. Rischio: basso.
Impegno: 1-2 giorni.

**P2.2 Ombre.** Ombre finte di tribune, tettoie, spalti e torri proiettate lungo la direzione del sole, calcolate una volta
(come `ombreFinte` fa già per gli alberi): sulla terra rossa danno le ombre lunghe del tardo pomeriggio. La mappa d'ombra
vera resta per giocatori, palla, rete, sedia e persone, con un riquadro stretto sul campo (circa ±9 × ±17 m invece di
±26 × ±24): circa 2,5 volte più definizione a parità di 2048 px, oppure 1024 px sul livello Basso con la definizione di
oggi. Guadagno: medio-alto. Costo: uguale o minore di oggi. Rischio: basso (il test controlla il riquadro delle ombre:
`natpf-campi-b81.test.mjs:123`, da aggiornare). Impegno: 1-2 giorni.

**P2.3 Materiali con rugosità e mappa d'ambiente.** Una mappa d'ambiente generata nel codice dal cielo del campo
(`PMREMGenerator` su una piccola scena: cielo, terreno, sole), calcolata una volta al cambio campo. `MeshStandardMaterial`
solo dove serve: superficie del campo (lucentezza dell'acrilico, la terra opaca, l'erba con le bande), pali e torri
metallici, sedili di plastica, tettoie. Pubblico, alberi e pezzi lontani restano Lambert. Grafiche stampate (scritte sui
muri, stendardi, cartelloni non LED) in Lambert, così prendono luce e ombra; i LED restano Basic. Valutare con l'utente
AgX contro ACES (AgX è già in three 0.160) e il cielo dentro o fuori dal tone mapping.
Guadagno: medio (materiali "veri", meno plastica). Costo: medio sui pixel del campo (Standard costa circa due o tre volte
Lambert): solo nei livelli Alto e Medio. Rischio: medio (cambia la resa dei colori: i contrasti con la palla vanno
rimisurati sui pixel, non solo sui colori). Impegno: 2 giorni.

**P2.4 Sera sul cemento.** Pozze di luce dei fari sul campo e sul fuori campo (un decal additivo o un gradiente nel
materiale della superficie), riflesso lucido dei fari sul cemento (con P2.3), aloni più morbidi. Nessuna luce vera in più.
Guadagno: medio. Costo: basso. Impegno: 0,5-1 giorno.

### P3 · Geometria e dettagli d'ambiente

- **Alberi e siepi**: chiome a lobi con normali morbide e gradiente nei vertici (scuro in basso, chiaro in alto, un filo
  di luce sul bordo), più varietà di forme; in alternativa ciuffi di foglie su piani con alpha test (tela di foglie
  256-512 px generata nel codice, `alphaToCoverage` con l'MSAA). Restano in istanza: costo piccolo.
- **Prato esterno**: stesso materiale procedurale dell'erba (strisce e rumore in coordinate del mondo) al posto della tela
  64 × 64.
- **Recinzioni**: frangivento e rete metallica intorno ai campi da circolo (erba, terra), con la stessa maglia in shader
  della rete.
- **Spalti alti e città del cemento**: shader con una griglia e un valore casuale per cella (persona o finestra accesa),
  nitido a qualunque distanza, al posto delle tele 512 × 256 e 2048 × 256.
- **Pubblico del palazzetto**: livelli di dettaglio per l'anello alto (figura più semplice o impostor su un piano) e
  densità per livello: da 1,45 a circa 0,6 milioni di triangoli senza differenze visibili dalla camera della partita
  (stima da verificare a occhio). Importante per la fiera se il PC non è potente e per la versione online su Android.
- Dettagli piccoli dove l'occhio va: sedia dell'arbitro, panchine con asciugamani e borracce, cesti delle palle, bordo
  del campo, tabellone con cornice e retroilluminazione.

Ogni punto di P3 è indipendente; si fa nell'ordine in cui l'utente vede la differenza (consiglio: pubblico del palazzetto
se la fiera ne ha bisogno, poi alberi e prato, poi spalti e città).

### Stile artistico

Proposta: **"stilizzato moderno"** coerente con i personaggi (cartoon pulito): forme semplici ma curate, superfici con
dettaglio fine calcolato (grana, strisce, segni), luce morbida con ombre di contatto e occlusione, colori pieni ma
armonizzati per campo, righe e rete nitidissime perché sono il gioco. Niente foto applicate, niente texture fotografiche.
È lo stesso linguaggio di molti giochi di tennis e sport arcade recenti. Da far scegliere all'utente su due o tre prove
del campo turchese prima di estenderlo agli altri.

---

## 6. Cosa sconsiglio, e perché

- **Ingrandire le tele** (2048-4096 px): da 4 a 16 volte la memoria video (la superficie a 2048 × 3584 sarebbe circa 39 MB
  con le mipmap), disegno più lento all'avvio e a ogni cambio campo, e in prima persona non basterebbe comunque. Va anche
  contro i test "tele piccole".
- **Texture fotografiche** di erba, terra, cemento: è proprio l'effetto "foto incollata" che l'utente non vuole; peso di
  download, licenze da verificare.
- **KTX2/Basis**: utile solo per immagini fatte fuori dal codice (per esempio un cielo dipinto). Il transcoder pesa circa
  560 KB (`basis_transcoder.wasm` 500 KB + js 62 KB) e non serve per tele disegnate nel browser. Da tenere solo se in futuro
  si decide di usare immagini dipinte.
- **Post-processing pesante** (SSAO/GTAO, riflessi in screen space, bloom a più passate): costoso sui telefoni; con
  `EffectComposer` si perde l'MSAA del canvas (serve un render target multisample) e si complica lo schermo diviso
  (`natpf_split.js`) e l'area del ledwall. Eventualmente più avanti, solo sul livello Alto e dopo la prova di P0.
- **Modelli 3D esterni (GLB) per l'ambiente**: non servono; tutto è già procedurale e si può rifare nel codice con più
  cura, senza download.

---

## 7. Vincoli e rischi da tenere presenti nel lavoro vero

- Regole del CLAUDE.md: niente asset pesanti, buone prestazioni su desktop e Android, misure CSS legate allo schermo (questo
  lavoro non tocca CSS), area del ledwall (la densità dei pixel va calcolata sull'area vera, come oggi).
- Test da aggiornare in modo consapevole (con decisione dell'utente dove cambia una regola): tetti su mesh, triangoli e
  tele (§2.8), contrasto della palla (media del dettaglio a zero), riquadro delle ombre, nomi delle mesh contati nei test
  B80 e B81, "niente davanti alla camera".
- Due prodotti: il palazzetto è della FIERA, gli altri quattro campi della versione ONLINE. Le parti comuni (righe, rete,
  dettaglio delle superfici, livelli di qualità) vanno in moduli condivisi, poi ogni ambiente le usa.
- Schermo diviso: due viste nella stessa area, il costo per pixel resta lo stesso; le chiamate di disegno raddoppiano.
- Leggibilità della palla prima di tutto: dietro le righe di fondo lo sfondo resta scuro e senza dettagli chiari (regola
  già nel codice).

---

## 8. Cosa non ho verificato

- Prestazioni vere: nessuna GPU, nessun telefono, nessun PC della fiera, nessun ledwall. I tempi in SwiftShader non
  significano niente; i costi del §5 sono stime.
- Colori in un browser con GPU (SwiftShader è fedele ma non identico) e su Windows o Electron.
- Il prototipo è stato visto solo in foto ferme: sfarfallio e moiré in movimento sono ragionati (antialias analitico),
  non osservati in un video.
- Contrasto della palla sulle superfici del prototipo: non misurato.
- Quale scheda video ha il PC della fiera (si può leggere dal registro, non l'ho fatto).

---

## 9. File in questa cartella

- `analisi.md`: questo documento.
- `foglio-contatti-1440x900.jpg`, `foglio-contatti-1920-e-dettagli.jpg`, `foglio-confronto-prima-dopo.jpg`.
- Foto: `gen-*.png`, `fiera-*.png` (stato attuale), `proto-*.png` (prototipo), `dettagli/`, `confronto/`.
- Misure: `misure-*.json`, `proto-misure-*.json`.
- Script: `scatta.cjs` (foto e misure; `PROTO=1` per il prototipo), `prototipo-pagina.js`, `ripartizione.cjs` (triangoli
  per mesh), `trova404.cjs`.
