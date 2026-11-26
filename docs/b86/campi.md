# Campi: il salto di qualità grafica (B86, 26/11/2026)

Prodotto: **ONLINE / generico «Super Shot»** (campi Turchese `aperto`, Erba, Terra rossa, Cemento). La fiera
(`torino-2026`, palazzetto) è in uso all'evento: il suo aspetto **non cambia**; l'unico ritocco al suo codice è una
correzione senza rischio (due immagini caricate una volta sola invece di due), provata con il confronto dei pixel (§4).

Richiesta dell'utente (26/11): campi troppo sgranati, poco definiti e poveri; un salto vero di qualità (texture nitide,
dettagli di superfici, righe, erba, terra, reti, recinzioni, tribune, scenari; materiali e luci con ombre, riflessi e
profondità; stile da videogioco moderno, immersivo, **non una foto incollata**), senza perdere fluidità né compatibilità.
Analisi e cause: `docs/b86/campi-analisi.md`. Qui: che cosa è stato fatto, i numeri prima e dopo, le foto, come misurare le
prestazioni sulle macchine vere e che cosa non è verificato. Nessun commit (lo fa chi segue il blocco).

---

## 0. In breve

- **Principio: dettaglio calcolato, non immagini più grandi.** Nessuna immagine nuova, nessuna dipendenza nuova, nessun
  file scaricato: tutto è disegnato nel codice (shader di three.js 0.160 innestati nei materiali di sempre, una texture di
  rumore 256 × 256 fatta all'avvio, tele piccole).
- **Righe** calcolate nello shader con l'antialias di un pixel, **mai sotto un pixel** (più sottili restano larghe un pixel
  e schiariscono): la riga di fondo lontana è una linea continua invece di tratti che compaiono e spariscono.
- **Superfici** «grande scala + dettaglio» in coordinate del mondo: acrilico con sabbia, macchie e segni delle suole;
  erba con le strisce di taglio nette, fili, usura con il bordo frastagliato; terra con grana, segni della scopa, polvere,
  righe sporche e scivolate nette. Il dettaglio ha **media zero**: i colori medi (e il contrasto con la palla) restano quelli
  della tavolozza.
- **Rete** con la maglia vera di 4,5 cm, nitida da vicino e scura e stabile da lontano; pali tondi con tappo, base e
  manovella; ombra morbida a terra.
- **Cielo** calcolato per pixel (stessi colori), sole e luna nello shader, stelle nette di sera, **nuvole** su quadrati con
  una tela loro (bordi morbidi e nitidi, non più ingranditi sette volte).
- **Profondità**: occlusione alla base del muro, sotto la rete e ai piedi di muri, telo, fioriere e gradoni; ombre a terra
  di tribune, palazzine e torri lungo il sole; macchie morbide sotto le piante.
- **Materiali**: nei livelli Alta e Media la superficie del campo è un materiale con rugosità e una mappa d'ambiente fatta
  nel codice (riflesso del cielo e, di sera, dei fari sul cemento); la luce diffusa resta quella di prima (colori invariati).
- **Scenario**: chiome e siepi con le bozze e la sfumatura dal basso, foglie calcolate; prato con le strisce del taglio;
  spalti del cemento con persone e sedili calcolati; edera e filare lontano più definiti.
- **Livelli di qualità** Alta, Media, Bassa, scelti da soli (scheda video, memoria, telefono o computer) o in Opzioni
  («Qualità grafica»), con un controllo che scende di livello se il gioco rallenta; **prova delle prestazioni** in pagina
  (`?prova=grafica`) per misurare le macchine vere. Il livello Bassa **non pesa più di prima** (triangoli, memoria, pixel).
- **Fiera**: identica pixel per pixel nelle quattro pose fotografate; due texture in meno in memoria video.

---

## 1. Che cosa è cambiato, per area

### 1.1 Livelli di qualità (P0) · `natpf_qualita.js`, `natpf_arena.js`, `natpf_camera.js`, `natpf_lobby.js`, `index.html`

| | Alta | Media | Bassa | prima (tutti) |
|---|---|---|---|---|
| tetto della densità dei pixel | 2 | 1,5 | 1 | 2 |
| mappa delle ombre del sole | 2048 | 2048 | 1024 | 2048 |
| scale di dettaglio delle superfici | 3 | 2 | 1 (più le forme grandi) | nessuna |
| superficie con rugosità e riflessi | sì | sì | no (Lambert) | no |
| chiome e siepi | lisce (sfera 10 × 7, sei lobi) | icosaedri | icosaedri | icosaedri |
| filare lontano, edera | tela doppia | tela doppia | come prima | |
| figura del pubblico | completa | completa | leggera | completa |
| persone sulle tribune | tutte | tutte | 80 % | tutte |

- **Scelta automatica** (`livelloAuto`): rendering in software (SwiftShader, llvmpipe) → Bassa; telefoni → Media solo con
  8 core e almeno 6 GB, altrimenti Bassa; computer con meno di 4 GB → Bassa; schede dedicate (NVIDIA, Radeon RX, Intel Arc,
  Apple M) → Alta; integrate (Intel UHD/Iris, Radeon Graphics/Vega integrate) e sconosciute → Media.
- **Scelta a mano**: Opzioni → «Qualità grafica: Auto · Alta · Media · Bassa» (chiave `tennis-simulator.grafica`; il campo
  si ricostruisce subito). `?grafica=alto|medio|basso` nell'indirizzo vale solo per quella pagina.
- **Controllo dei fotogrammi** (solo con «Auto»): finestre di 4 s; due di fila sotto i 40 fotogrammi al secondo → un livello
  in meno (densità dei pixel, ombre e dettaglio subito; materiali dal prossimo campo costruito). Mai su da solo. Le pause
  lunghe (scheda nascosta, caricamenti) non contano.
- **Solo nel generico**: il pacchetto dice `grafica: { livelli: true }` (`edizioni/generico.js`); la fiera `false`. In fiera
  `installNatpfArena` passa al palazzetto le opzioni di sempre (`{ quality: 1, anisotropy, nome }`), non tocca densità dei
  pixel né ombre, la riga in Opzioni resta nascosta (prova: `natpf-b86-campi.test.mjs`).
- Prima `installNatpfArena` dava sempre `quality = 1`: ora nel generico il livello arriva al costruttore del campo
  (`qualita`, `renderer`).

### 1.2 Prova delle prestazioni (P0.1) · `natpf_prova_grafica.js`

Indirizzo del gioco con `?prova=grafica` (meglio con `&intro=0`). Il modulo si carica solo allora. Per ogni campo
dell'edizione, ogni livello (generico: Alta, Media, Bassa; fiera: quello di sempre) e due inquadrature (camera della
partita e prima persona, in leggero movimento) disegna per 8 s (dopo 1,5 s di riscaldamento) e misura i tempi dei
fotogrammi; dove la scheda lo permette anche il tempo della scheda video (`EXT_disjoint_timer_query_webgl2`). Alla fine una
tabella (fotogrammi al secondo, mediana e 95° percentile in ms, percentuale sopra 33 ms, tempo GPU, chiamate di disegno,
triangoli) e «Copia risultati», «Scarica JSON», «Chiudi». Non salva la scelta della qualità e rimette campo e livello di
prima. Parametri: `&durata=8`, `&campi=aperto,erba`, `&livelli=alto,basso`, `&pose=partita,prima`. Provata qui nel browser
(SwiftShader: i tempi non valgono, la pagina sì): `…/b86/campi/dopo/dopo/prova-grafica-pagina-1280x720.png`.

### 1.3 Righe (P1.1) · `natpf_superfici.js` (`natRiga`)

Non più strisce di geometria da 6 cm nella mesh dei pezzi fermi (66 vertici a 1,2 cm da terra): la superficie calcola la
distanza da ogni riga; bordo antialias di un pixel (`fwidth`); se la riga sarebbe più sottile di un pixel resta larga un
pixel e schiarisce in proporzione (niente tratteggio né sfarfallio in movimento). Misure vere: righe di fondo 8 cm, le
altre 5 cm, segni centrali 10 cm. Sulla terra le righe sono sporche di polvere.

### 1.4 Superfici (P1.2) · `materialeSuperficie`, maschere in `natpf_campi_aperti.js`

Un piano solo su campo e fuori campo per **tutti** i campi (prima turchese e cemento erano due piani a tinta unita nella
mesh dei pezzi fermi). **Texture di rumore** 256 × 256 (quattro canali: macchie, medio, fine, fibre), periodica, a media
zero, fatta nel codice all'avvio in circa 20 ms e tenuta una volta sola (256 KB, mipmap e anisotropia: l'antialias lo fanno
le mipmap). Letta a più scale in coordinate del mondo (41 m, 7,3 m, 1,7 m, 0,43 m): il dettaglio non si ingrandisce mai.

- **Acrilico** (turchese, cemento): campo e fuori campo con il bordo netto; macchie larghe e medie, sabbia fine e finissima;
  segni delle suole vicino alle righe di fondo.
- **Erba**: strisce di taglio traverse (le bande di prima, 23,77/8 m) con il bordo netto e i due verdi della tavolozza;
  fili (rumore allungato nel verso del taglio), ciuffi; usura chiara dalla maschera (tela 256 × 448 con le sole forme
  grandi) con il bordo frastagliato dal rumore; lucentezza diversa tra le bande (Alta e Media).
- **Terra rossa**: grana fine e fibre corte, segni della scopa ogni 0,55 m d'intensità diversa, polvere chiara e bordo
  più cupo (maschera), zone calpestate; **scivolate** come segni netti su quadrati con una tela piccola (`NatpfScivolate`).

### 1.5 Rete (P1.3) · `materialeRete`

Maglia di 4,5 cm con fili di 5 mm calcolata per pixel: da vicino si vede attraverso, da lontano (maglia sotto i due pixel)
diventa una fascia scura uniforme (niente moiré). Orlo in basso, fasce bianche verso i pali. Pali tondi con tappo, base e
manovella dal lato dell'arbitro (prima: scatole quadrate). Ombra morbida della rete sulla superficie (sotto e dove la getta
il sole). La tela 512 × 64 non c'è più.

### 1.6 Cielo e nuvole (P1.4) · `materialeCielo`, `disegnaNuvole`, `geometriaNuvole`

Cupola con il gradiente calcolato per pixel dalle stesse quote e colori (mescolati in sRGB come la tela di prima); disco
del sole o della luna con l'alone dalle stesse tappe dello sprite di prima; stelle nette di un pixel e mezzo sul cemento.
Nuvole: le stesse posizioni e grandezze del tema (mai basse dietro le righe di fondo, prova B80), su quadrati che guardano il
centro in una mesh sola, con una tela 512 × 1024 di quattro forme morbide (256 × 512 nel livello Bassa). Tela del cielo
1024 × 512 e sprite del sole tolti.
Correzione dopo il controllo delle foto: ogni batuffolo sfuma verso il suo stesso colore trasparente (prima verso il bianco
trasparente, che lasciava un alone chiaro sulle nuvole colorate del tramonto della terra) e ogni nuvola ha una luce sola in
alto (più luci semitrasparenti sovrapposte facevano cerchi visibili).

### 1.7 Profondità e luce (P2.1, P2.2, P2.4)

- **Occlusione**: nella superficie, base del muro (fino a −34 % a filo del muro) e striscia sotto la rete; sui pezzi fusi
  (`conDettaglioFermi`) le facce in piedi si scuriscono negli ultimi 42 cm verso terra (muri, telo, sedia, fioriere,
  tavolini), più una grana leggera in coordinate del mondo su pavimenti e muri.
- **Ombre a terra** (`ombreAterra`, una mesh sola `NatpfOmbreFinte` con l'opacità nei vertici e il bordo morbido): tribune
  proiettate lungo il sole (i gradoni non stanno nella mappa delle ombre), padiglione dell'erba, circolo della terra, torri
  del cemento; strisce di contatto ai piedi di muro, telo e parapetto; macchie morbide sotto alberi, palme e pini (prima:
  ottagoni a opacità piena). Calcolate una volta: costo nel gioco zero, una chiamata di disegno come prima.
- **Riquadro delle ombre vere: invariato.** Tribune, tettoie e ombrelloni attorno al campo proiettano ombre vere che un
  riquadro stretto taglierebbe; il riquadro stretto calcolato per la terra rossa sarebbe più largo su un asse (67 m contro 60)
  e più stretto sull'altro (35 contro 56): guadagno incerto, rischio di ombre tagliate. Il livello Bassa usa 1024 px.
- **Sera sul cemento**: pozze di luce dei quattro fari sulla superficie (fuori dalle pozze fino a −20 %, dentro il colore
  della tavolozza: mai più chiaro, così la palla stacca almeno come prima), riflesso lucido dei fari (Alta e Media).

### 1.8 Materiali e riflessi (P2.3) · `creaMappaAmbiente`, `datiAmbiente`

Nei livelli Alta e Media la superficie del campo è `MeshStandardMaterial` con la rugosità per campo (acrilico 0,6, cemento
0,45, erba da 0,74 a 0,9 per banda, terra 0,95). Mappa d'ambiente fatta nel codice: un'immagine equirettangolare 128 × 64 in
mezzi float (il cielo del campo con le sue quote, il terreno, di sera i fari come macchie molto luminose) passata al
`PMREMGenerator`: 336 × 256 in memoria video (0,66 MB; con una scena e la cupola sarebbero stati 6,3 MB), una volta per
campo, liberata con il campo. Due scelte per non cambiare i colori: la mappa serve **solo ai riflessi** (la luce diffusa resta
quella delle luci del motore: tolta `getIBLIrradiance`), e il riflesso è più debole di un dielettrico vero (`brillo`: 0,2
acrilico e terra, 0,15 cemento ed erba; `riflessi` da 0,2 a 0,45: tarati sui pixel perché la palla stacchi come prima, §3; in più la superficie è scurita del 2,5 % nei livelli con i materiali,
per compensare quel poco di riflesso). Niente `scene.environment`: personaggi e palla non cambiano. Grafiche,
pubblico e pezzi lontani restano Lambert o Basic. ACES e cielo fuori dal tone mapping: come prima (da decidere con l'utente).

### 1.9 Scenario (P3)

- **Chiome, siepi, cipressi, pini** (`geometriaCiuffo`, `lobo`, `conFogliame`): ciuffi con le bozze (sempre gli stessi per
  lo stesso seme), più scuri in basso (colori nei vertici), foglie calcolate in coordinate del mondo; nel livello Alta sfere
  lisce 10 × 7 e sei lobi per albero.
- **Prato** (`materialePrato`): strisce del taglio con il bordo netto (le stesse bande di 5,55 m), ciuffi e macchie, al
  posto della tela 64 × 64.
- **Spalti del cemento** (`materialeSpalti`): sedili e persone (corpo, testa, colore della maglia dal caso della cella)
  calcolati, netti a ogni distanza, colore medio quando la cella scende sotto due pixel; al posto della tela 512 × 256.
- **Edera** e **filare lontano**: tela doppia in Alta (edera) e in Alta e Media (filare).
- Non fatti (restano per un passo dopo): recinzioni e frangivento attorno ai campi da circolo; città del cemento in shader;
  livelli di dettaglio del pubblico del palazzetto (è della fiera: non toccato); dettagli piccoli (asciugamani, borracce,
  cesti delle palle).

### 1.10 Fiera (P1.5) · `site/js/tennis/arena.js`

`pannello-led.png` e `fascia-led.png` servivano due volte ed erano caricate due volte: ora la seconda richiesta riceve una
copia che condivide l'immagine (stessi parametri: three la tiene una volta sola in memoria video; ripetizione e scorrimento
restano di ciascuna copia). Texture in memoria video (`renderer.info.memory`) a caricamento finito: 23 → **21** (circa 4 MB in
meno: due PNG da 1 e 2 Mpx). Nient'altro è cambiato nel palazzetto (l'anisotropia 4 delle sue tele interne resta: alzarla cambierebbe l'aspetto).

---

## 2. Numeri prima e dopo

Due misure. **Nel browser** (SwiftShader, 1440 × 900, densità 1, `renderer.info` di un fotogramma della camera della
partita e della prima persona, con giocatori, palla, effetti e passata delle ombre): chiamate di disegno e triangoli
disegnati. **In Node** (stesse costruzioni, tele finte delle stesse misure): mesh e triangoli dell'intero ambiente e memoria
delle texture del campo (RGBA con le mipmap, più la mappa d'ambiente in mezzi float), con la stessa formula dell'analisi.
«prima» = commit `9b55ea3` misurato nello stesso modo (copia del commit servita da una seconda Vite).

### 2.1 Camera della partita e prima persona (browser)

| campo | livello | chiamate (partita) | triangoli (partita) | chiamate (prima persona) | triangoli (prima persona) |
|---|---|---|---|---|---|
| Turchese | prima | 299 | 267.268 | 208 | 237.624 |
| | Alta | 303 | 301.596 | 212 | 271.952 |
| | Media | 303 | 274.556 | 212 | 244.912 |
| | Bassa | 303 | 231.736 | 212 | 202.092 |
| Erba | prima | 299 | 269.484 | 208 | 239.840 |
| | Alta | 302 | 313.840 | 211 | 284.196 |
| | Media | 302 | 273.862 | 211 | 244.218 |
| | Bassa | 302 | 231.598 | 211 | 201.954 |
| Terra rossa | prima | 297 | 272.460 | 207 | 242.818 |
| | Alta | 301 | 298.648 | 210 | 269.004 |
| | Media | 301 | 276.140 | 210 | 246.496 |
| | Bassa | 301 | 236.182 | 210 | 206.538 |
| Cemento | prima | 297 | 221.912 | 207 | 192.270 |
| | Alta | 300 | 224.424 | 209 | 194.780 |
| | Media | 300 | 224.064 | 209 | 194.420 |
| | Bassa | 300 | 182.774 | 209 | 153.130 |
| Palazzetto (fiera) | prima e dopo | 417 | 1.508.524 | 328 | 1.480.210 |

Chiamate di disegno: da +3 a +4 su circa 300 (+1 %) in tutti i livelli: superficie in un piano suo, nuvole in una mesh, rete
e pali rifatti; meno lo sprite del sole. Nel livello Bassa sono le stesse dell'Alta; tutto il resto scende (sotto).

### 2.2 Ambiente intero e memoria delle texture (Node)

| campo | prima: mesh · triangoli · MB | Alta | Media | Bassa |
|---|---|---|---|---|
| Turchese | 23 · 179.030 · 8,79 | 24 · 212.470 · 11,51 | 24 · 182.230 · 11,51 | 24 · 153.806 · **6,85** |
| Erba | 21 · 179.076 · 9,17 | 21 · 219.808 · 11,14 | 21 · 181.808 · 10,14 | 21 · 153.384 · **5,48** |
| Terra rossa | 21 · 182.884 · 8,92 | 22 · 206.772 · 9,97 | 22 · 185.132 · 9,97 | 22 · 156.708 · **5,31** |
| Cemento | 22 · 133.648 · 13,19 | 23 · 134.548 · 10,58 | 23 · 134.548 · 10,58 | 23 · 106.124 · **9,92** |

(MB: RGBA con le mipmap; Alta e Media comprendono 0,66 MB della mappa d'ambiente. Tetti delle prove: 26 mesh, 260.000
triangoli; prove nuove: nel livello Bassa triangoli e memoria delle tele non più di prima.)

- **Bassa**: triangoli −14 % … −20 %, memoria delle texture −22 % … −42 %, densità dei pixel 1 (sugli schermi ad alta densità
  un quarto dei pixel di prima), ombre 1024 (un quarto della memoria), 80 % del pubblico; chiamate +1 %. È più leggero di
  prima.
- **Media**: triangoli come prima (±2 %), memoria +1 … +2,7 MB (filare lontano doppio e mappa d'ambiente), densità fino a 1,5.
- **Alta**: +10 … +23 % di triangoli (chiome e siepi lisce), memoria +1 … +2,7 MB (il cemento −2,6 MB: spalti e cielo calcolati);
  pensato per i computer con una scheda video.
- Costo per pixel (non misurabile qui): la superficie legge la texture di rumore da 3 (Bassa) a 6 (Alta) volte più la
  maschera; righe e strisce sono poche decine di istruzioni. Il cielo non legge più texture. Va misurato con il §5.
- **Fiera**: stesse chiamate e triangoli; texture in memoria video a caricamento finito 23 → 21.


---

## 3. Leggibilità della palla

Misura sui pixel veri (come la parte B di `tools/e2e/natpf-b81-campi.mjs`, script `contrasto.cjs`): palla messa in una griglia
di punti a terra (campo e fuori campo) e in aria, pixel al centro della palla con e senza la palla, rapporto di contrasto
WCAG; 1440 × 900, camera della partita e prima persona, stesso caso; «prima» = commit `9b55ea3`. Il campo è diviso in metà
vicina e metà oltre la rete (lo stesso numero di punti prima e dopo: la mediana su tutto il campo cambia se un punto in più
entra nell'inquadratura). Mediana (minimo).

| campo | vista | prima | Alta | Bassa |
|---|---|---|---|---|
| Turchese | partita, metà vicina | 2,70 (2,39) | 2,73 (2,34) | 2,70 (2,37) |
| | prima persona, metà vicina | 2,70 | 2,74 | 2,73 |
| | partita, fuori campo | 8,14 | 7,75 | 7,93 |
| Erba | partita, metà vicina | 3,24 (2,71) | 3,30 (2,70) | 3,27 (2,71) |
| | prima persona, metà vicina | 3,38 | 3,49 | 3,51 |
| Terra rossa | partita, metà vicina | 3,01 (2,67) | 3,14 (2,85) | 3,12 (2,90) |
| | prima persona, metà vicina | 3,01 | 3,04 | 3,03 |
| Cemento | partita, metà vicina | 4,68 (3,46) | 4,69 (3,38) | 4,69 (3,43) |
| | prima persona, metà vicina | 4,45 | 4,53 | 4,53 |
| | partita, fuori campo | 9,15 | 9,11 | 9,28 |

- Le mediane sono uguali o più alte in tutti i campi e in tutte e due le viste; i minimi restano entro il 2 % (sono un punto
  solo, sopra una macchia chiara del rumore). La metà oltre la rete vista in prima persona (palla piccola dietro la rete):
  uguale a prima (Turchese 1,61 contro 1,56, Cemento 1,85 contro 1,78).
- Per arrivarci: dettaglio a media zero; pozze dei fari mai più chiare della tavolozza; riflesso dei materiali debole
  (`brillo`) e compensato (superficie −2,5 % nei livelli con i materiali); terra scurita del 3,5 % per i segni della scopa
  e la polvere che schiariscono.
- Fuori campo del turchese nel livello Alta 7,75 contro 8,14 (riflesso del cielo ai bordi): resta il triplo della soglia.
- Palla in aria: sull'erba la mediana scende (9,75 → 7,74 in Alta, 9,63 in Bassa: le nuvole nitide sono più bianche delle
  macchie sfocate di prima) ma il minimo sale (3,15 → 3,62); sul cemento il minimo in aria scende da 4,39 a 3,33 in tutti i
  livelli (sfondo dietro la palla alta: spalti e fasce più netti), sopra la soglia di 2,5 delle prove B81.
- Prove sui colori (B80, B81): invariate e verdi (la tavolozza non è cambiata).
- Livello Media: non rimisurato dopo l'ultima taratura (stesso materiale dell'Alta con meno dettaglio; prima della taratura
  era uguale all'Alta entro lo 0,5 %).

---

## 4. Foto

Cartella delle prove (fuori dal repository, cartella temporanea della sessione): `/tmp/claude-0/-home-user/ba4c6b81-3eda-5b46-9643-f32c32c7e045/scratchpad/b86/campi/dopo/`.
Chromium con SwiftShader (MSAA 4×), canvas letto con `toDataURL` (niente interfaccia sopra), caso fissato (`Math.random` con
un seme: pubblico e piante uguali in ogni giro), animazioni del motore ferme durante le foto, tempo dell'arena fisso; «prima»
= copia del commit `9b55ea3` servita da una seconda Vite, «dopo» = il checkout con questo lavoro. Script: `scatta2.cjs`
(foto e misure), `contrasto.cjs` (palla sui pixel), `fogli.py` (fogli e ingrandimenti), `conta.mjs` (numeri in Node),
`prova-banco.cjs` (pagina della prova delle prestazioni).

- **Fogli di confronto, prima a sinistra e dopo a destra** (otto pose a 1440 × 900 e due a 1920 × 1080 per campo):
  `confronto-aperto.jpg`, `confronto-erba.jpg`, `confronto-terra.jpg`, `confronto-cemento.jpg` (il cemento è la sera).
  Pose: `partita` (camera della partita), `prima` (prima persona), `rete` (rete da vicino), `fondo` (sopra la riga di fondo),
  `lontano` (riga di fondo lontana vista dalla camera della partita con un teleobiettivo), `panoramica`, `tribuna`, `alberi`.
- **Livelli**: `livelli.jpg` (prima, Alta, Media, Bassa; partita e prima persona per ogni campo).
- **Ingrandimenti a pixel interi** (prima sopra, dopo sotto): `zoom-<campo>-righe-lontane-e-rete-…png`,
  `zoom-<campo>-rete-…png`, `zoom-<campo>-terreno-…png`.
- **Fiera invariata**: `fiera-invariata.jpg` (prima, dopo, differenza ×20) e `dopo/differenza-fiera-<posa>.png`: **0 pixel
  diversi** su 1.296.000 in ciascuna delle quattro pose (partita, prima persona, rete, lontano). Due giri «prima» di fila
  danno anch'essi 0 pixel diversi (il metodo è deterministico).
- Singole: `prima/`, `dopo/`, `dopo-medio/`, `dopo-basso/` (`gen-<campo>-<posa>-<misura>.png`, `fiera-palazzetto-…`);
  misure in `*/misure-*.json`, contrasto in `contrasto-*.json`; pagina della prova delle prestazioni:
  `dopo/prova-grafica-pagina-1280x720.png`.

---

## 5. Come misurare le prestazioni sulle macchine vere

1. Aprire il gioco con `?intro=0&prova=grafica` (versione web; nel browser del PC, del portatile o del telefono). Lasciare
   la scheda in primo piano e non toccare niente per tutta la prova (circa 4 campi × 3 livelli × 2 inquadrature × 9,5 s,
   quasi 4 minuti; più corta con `&durata=5` o `&campi=aperto&livelli=alto,basso`).
2. Alla fine «Copia risultati» (o «Scarica JSON») e mandare il testo a chi segue il progetto, con il nome della macchina.
   Nel file ci sono la scheda video, la densità dei pixel, la misura del disegno e il livello automatico scelto.
3. Da leggere: «fps» (media), «ms (95%)» (i fotogrammi peggiori: sopra 33 ms si vede lo scatto), «GPU ms» (quanto lavora
   la scheda; vuoto se il browser non lo dà). Sullo schermo a 60 Hz il massimo è 60.
4. Macchine da provare: PC della fiera (solo per sapere: la fiera non usa i livelli), portatile con grafica integrata,
   Android di fascia media e bassa, ledwall (area intera). Se il livello automatico sbaglia su una macchina, si corregge la
   tabella in `natpf_qualita.js` (`livelloAuto`).
5. Nel programma Windows l'indirizzo non si scrive a mano: la prova si fa dalla versione web nello stesso browser della
   macchina (non verificato da dentro il programma).

---

## 6. Prove fatte

- Gioco: `cd natpf-tennis && npm test` **2188/2188** (19 sono della prova nuova `test/natpf-b86-campi.test.mjs`). Prova nuova: livelli e scelta automatica,
  scelta salvata e dall'indirizzo, controllo dei fotogrammi, solo nel generico (la fiera riceve le opzioni di sempre e non
  cambia densità né ombre), livello che arriva al campo e Opzioni che ricostruiscono il campo, rumore deterministico e a
  media zero, innesti degli shader nei sorgenti veri di three (Lambert e Standard), ogni campo a ogni livello (26 mesh,
  260.000 triangoli, tele piccole, righe non più geometria; Bassa non più pesante di prima in triangoli e memoria),
  contrasto sui colori, memoria liberata cambiando campo, ombre a terra, nuvole, ciuffi, mappa d'ambiente, prova delle
  prestazioni.
- `test/natpf-campi-b81.test.mjs`: il conto delle texture liberate legge anche le uniform degli shader (`textureDelMateriale`);
  minimo da 10 a 8 (cielo, sole, rete e prato non sono più tele). Le altre prove B80/B81 (contrasto sui colori, niente
  davanti alla camera, ombre che coprono il campo, stesso scambio su ogni campo) restano com'erano e passano.
- Sito e pagina del telefono: `node --test tools/test/*.test.mjs` **347/347**.
- Costruzione: `npm run build` ok e `NATPF_EDIZIONE=torino-2026 npm run build` ok (il modulo della prova è un pezzo a parte,
  caricato solo con `?prova=grafica`); `dist` cancellata dopo.
- Browser: foto e misure del §4 senza errori nella pagina (solo il 404 noto di `/natpf/turn.json`); la prova delle
  prestazioni fatta girare con `&durata=2` (tabella, livello e campo rimessi, scelta non salvata).

---

## 7. Che cosa non è verificato

- **Prestazioni vere**: nessuna GPU, nessun telefono, nessun PC della fiera, nessun ledwall. SwiftShader (rendering in
  software) dà immagini fedeli ma tempi senza significato: la scelta dei livelli e del controllo dei fotogrammi è ragionata,
  da confermare con la prova del §5.
- Colori in un browser con GPU e in Windows/Electron (SwiftShader è fedele, non identico); riflessi della mappa d'ambiente su
  una GPU vera.
- Movimento: sfarfallio e moiré di righe, rete, strisce e spalti sono ragionati (antialias analitico, mipmap) e visti in
  foto ferme, non in un video.
- WebGL1: i materiali chiedono le derivate (`extensions.derivatives`); non provato su un dispositivo solo WebGL1.
- Il controllo dei fotogrammi che scende di livello è provato nelle prove in Node (tempi finti), non su una macchina lenta.
- La riga «Qualità grafica» nella pagina Impostazioni del menu nuovo di Super Shot non è stata guardata a schermo (è la riga
  della lobby di sempre, come «Rimbalzo realistico»).

---

## 8. File

Nuovi: `natpf-tennis/src/natpf/natpf_superfici.js`, `natpf-tennis/src/natpf/natpf_qualita.js`,
`natpf-tennis/src/natpf/natpf_prova_grafica.js`, `natpf-tennis/test/natpf-b86-campi.test.mjs`, questo documento.
Cambiati: `natpf_campo_aperto.js`, `natpf_campi_aperti.js`, `natpf_arena.js` (livelli, `impostaQualita`, controllo dei
fotogrammi, `liberaAmbiente` con le texture delle uniform e la mappa d'ambiente, `textureDelMateriale`), `natpf_camera.js`
(`impostaTettoPixel`), `natpf_edition.js` (`livelliGrafica`), `edizioni/generico.js` e `edizioni/torino-2026.js`
(`grafica`), `natpf_lobby.js` e `index.html` (riga «Qualità grafica»), `game_engine.js` (solo l'avvio di `?prova=grafica`),
`site/js/tennis/arena.js` (immagini caricate una volta), `test/natpf-campi-b81.test.mjs` (il conto delle texture del campo
legge anche le uniform degli shader; il minimo scende da 10 a 8 perché cielo, sole, rete e prato non sono più tele: motivo
scritto nella prova), `docs/b86/LEGGIMI.md`.
