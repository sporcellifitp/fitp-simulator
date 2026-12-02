# Actor Apify per Dribbble, ArtStation e itch.io (scouting Super Shot, 01/12/2026)

Tutti gli schemi d'ingresso sono stati letti con `fetch-actor-details` prima delle chiamate; ogni chiamata aveva
`callOptions.maxTotalChargeUsd` e un limite di risultati nell'ingresso. Memoria 1024 MB (un solo evento di avvio).

## 1. Confronto

### Dribbble

| Actor | Prezzo (tier SILVER) | Utenti tot./mese | Prova fatta | Esito della prova |
|---|---|---|---|---|
| **scrapeai/dribbble-shots-scraper** | 0,00249 $/risultato + 0,00005 $/avvio | 90 / 41 | «game menu», 5 risultati, run `RZdsYbch8k1nXQuij` | 5/5 shot pertinenti (tutti menu di gioco). Campi: shotId, title, **url dello shot**, designerName, **designerUrl**, viewCount, likeCount, thumbnail (400 px, ma il CDN accetta `resize=800x0`), tags, isPro, isAnimated, searchQuery. Completo, 7 s. |
| codingfrontend/dribbble-shots-scraper | 0,00399 $/risultato + 0,001 $/avvio | 221 / 15 | «game menu», 5, run `AmtyweSgGEYnEcYgI` | **FALLITO** dopo 53 s: «no real Dribbble shot records were saved». 0 risultati. |
| hipersoft/dribbble-shots-scraper (trovato nello Store) | 0,00195 $/shot + 0,00005 $/avvio | 7 / 3 | «game menu», 5, run `i10Q78nqQL5XIbp8W` | 0 risultati: «No shots returned — check your sort/tag/query…». |
| scrapers_lat/dribbble-scraper | 0,0108 $/risultato (+0,0135 $ con i dettagli) | 72 / 14, voto 4 (1) | «game menu», 3, senza dettagli, run `WKebPHddJqA1rGo7a` | 3 risultati **fuori tema** («Young Shots | Box design», «9 Best Shots - 2025 Recap», «Best Motion Shots 2024»): la ricerca per parola non viene rispettata. imageUrl ritagliato 400x300; tag, palette, data ecc. vuoti senza i dettagli. 4 volte più caro. |
| logiover/dribbble-shots-scraper, maximedupre/behance-dribbble-scraper, scrapingmonkey/dribbble-scraper | 0,004 / 0,0033 / 0,001 $ | 10/1, 68/6, 2/1 | non provati | Visti nello Store; non necessari dopo l'esito di scrapeai (i primi due lavorano per tag/feed o profili). |

**Scelto: scrapeai/dribbble-shots-scraper.** È l'unico che nella prova ha restituito shot pertinenti alla parola cercata,
con URL originale dello shot, autore con URL del profilo, immagine e tag; è anche il più economico fra quelli che
funzionano e il più usato nell'ultimo mese.

### ArtStation

| Actor | Prezzo | Utenti tot./mese | Prova fatta | Esito della prova |
|---|---|---|---|---|
| **headlessagent/artstation-search-scraper** | 0,0025 $/risultato + 0,00005 $/avvio | 12 / 6 | «tennis court environment», 5, run `F7T39uK51ciJXPImE` | 5/5 pertinenti (campi da tennis). Campi: id, hash_id, title, **url dell'opera**, smaller_square_cover_url (400x400; la variante `large` del CDN dà l'immagine intera fino a 1920 px), user.username, user.full_name, avatar, flag (pro, studio…), icone del tipo di contenuto. Nessun URL del profilo (ricavato da `https://www.artstation.com/<username>`), niente like/visualizzazioni/tag. Più query in una sola esecuzione. |
| lulzasaur/artstation-scraper | 0,01 $/risultato | 6 / 1 | modalità search, stessa query, 5, run `JP8YisUnn8fxhVIO9` | **Nessun risultato**: una sola riga con `"error": "No projects found"`. 4 volte più caro. |
| coder_zoro/artstation-artworks-scraper | 0,00399 $/risultato | 2 / 1 | non provato | Lo schema ha solo `mode: list` (tendenze): **non cerca per parola**, inutile per il compito. |
| jungle_synthesizer/artstation-portfolio-projects-scraper | 0,0005 $/record + **0,10 $/avvio** | 2 / 0 | non provato | Ha la ricerca, ma 0,10 $ a esecuzione (0,60 $ per 6 query separate) contro il tetto di 2 $; non giustificato dopo il buon esito di headlessagent. |

**Scelto: headlessagent/artstation-search-scraper**: unico dei due provati che funziona, risultati pertinenti con URL
originale, autore e immagine, prezzo basso, tutte le query in un'esecuzione.

### itch.io (budget rimasto)

| Actor | Prezzo | Utenti | Prova | Esito |
|---|---|---|---|---|
| **tali-works/itch-io-scraper** | 0,001 $/elemento (+0,002 $ con i dettagli) + 0,00005 $/avvio | 2 / 2 | pagine `top-rated/tag-tennis` e `top-rated/tag-sports`, 30 elementi, run `LU0WQz6kERDrzgYWn` | 30 giochi con title, url, creator, creatorUrl, coverImage, genre, prezzo, date, piattaforme. 1 senza copertina (ZIIAOL). |
| shahidirfan/itch-io-games-scraper, newbs/gamescout-itch-scraper | 0,00087 $ / 0,0025 $ | 14/4, 5/1 | non provati | Scelto tali-works perché accetta direttamente le pagine per tag e ordinamento (`startUrls`) e dichiara i feed ufficiali; per itch.io una sola prova, dato il budget e l'uso secondario. |

## 2. Esecuzioni (ID) e risultati raccolti

| Run | Actor | Query / ingresso | Risultati | Dataset |
|---|---|---|---|---|
| `jPNbClqX1veS49kCd` | scrapeai | game ui | 12 | oha2Oqg3EkeGf3AzG |
| `YcRjRbya91vp1vIib` | scrapeai | game menu | 12 | jpQqUd1XAEruNH1bl |
| `fcmsgLJQt67XfzzL7` | scrapeai | sports game ui | 12 | rNrNnaS7ZhvqyKoaB |
| `fKIIsLKcabEaqP5uQ` | scrapeai | tennis app ui | 12 | TnxbQykpuMz4C7rCO |
| `3Iu0TBm2h4FZ9QxNw` | scrapeai | esports logo | 12 | mSTqSqIYswMBKI1YI |
| `VH4i5ehW1tKdAgtQR` | scrapeai | game logo | 12 | SJhROtGRIgaVgbtPT |
| `a2HtAgMD5ac1fKriv` | scrapeai | arcade ui | 12 | 6In9OV9l3Lv5ceAbQ |
| `VuO8Re7HdiJjSGQEh` | scrapeai | scoreboard design | 12 | XUFsrWmgkdMn4kfi0 |
| `sWN6hw9H8eZFYBLEs` | headlessagent | 6 query, max 10 ciascuna, ordinamento relevance | 59 (tennis court environment 10, sports stadium stylized 9, stylized sports character 10, game ui art 10, key art sports game 10, stylized environment daylight 10) | OYgMFnhduOSZNNRcC |
| `LU0WQz6kERDrzgYWn` | tali-works | itch.io top-rated tag-tennis + tag-sports | 30 | ZGZfHzjYlWDaV2a7X |

Prove: `RZdsYbch8k1nXQuij` (scrapeai, 5), `AmtyweSgGEYnEcYgI` (codingfrontend, fallita), `i10Q78nqQL5XIbp8W` (hipersoft, 0),
`WKebPHddJqA1rGo7a` (scrapers_lat, 3 fuori tema), `F7T39uK51ciJXPImE` (headlessagent, 5), `JP8YisUnn8fxhVIO9` (lulzasaur, errore).

**Raccolti: 185 risultati** (96 Dribbble, 59 ArtStation, 30 itch.io); **immagini scaricate e guardate: 184** (manca
ZIIAOL, senza copertina). Fogli di provini numerati in `provini/` (D-1…D-6, A-1…A-4, I-1, I-2) e ingrandimenti dei
candidati in `provini/verifica/`. **Selezionati: 32** (17 Dribbble, 12 ArtStation, 3 itch.io) in `selezione.json` e
`provini-selezione.jpg`. Per categoria: 1 → 2, 2 → 3, 3 → 8, 4 → 3, 5 → 7, 6 → 9.

Provenienza delle voci scelte: D01 da `jPNbClqX1veS49kCd`; D16 da `YcRjRbya91vp1vIib` (e già nella prova
`RZdsYbch8k1nXQuij`); D27, D28, D29, D35, D36 da `fcmsgLJQt67XfzzL7`; D37, D40 da `fKIIsLKcabEaqP5uQ`; D60 da
`3Iu0TBm2h4FZ9QxNw`; D62, D64 da `VH4i5ehW1tKdAgtQR`; D79 da `a2HtAgMD5ac1fKriv`; D87, D93, D95, D96 da
`VuO8Re7HdiJjSGQEh`; tutte le A da `sWN6hw9H8eZFYBLEs`; tutte le I da `LU0WQz6kERDrzgYWn`.

## 3. Spesa

Gli strumenti non riportano l'addebito reale: **stima dal listino**, contando anche l'eventuale addebito delle righe d'errore.

| Voce | Stima |
|---|---|
| Prove (6 esecuzioni) | 0,0125 + 0,001 + 0,00005 + 0,0324 + 0,01255 + 0,01005 = **0,069 $** |
| Dribbble, 8 × (12 × 0,00249 + 0,00005) | **0,239 $** |
| ArtStation, 59 × 0,0025 + 0,00005 | **0,148 $** |
| itch.io, 30 × 0,001 + 0,00005 | **0,030 $** |
| **Totale stimato** | **≈ 0,49 $** (tetto di 2 $; somma dei `maxTotalChargeUsd` impostati: 0,89 $) |

## 4. Cosa non ha funzionato o va saputo

- codingfrontend fallito, hipersoft vuoto, lulzasaur «No projects found», scrapers_lat fuori tema (vedi sopra).
- Le ricerche Dribbble restituiscono in gran parte app mobili, cruscotti, slot e casinò, fantasy scuro e cyberpunk: scartati.
  «game logo» ha dato 9 loghi su 12 dello stesso designer (studi di sviluppo, non giochi sportivi); «arcade ui» quasi
  solo App Store e giochi d'azzardo.
- ArtStation: «key art sports game» ha restituito quasi solo opere non sportive (The Last of Us, Deep Rock, auto);
  «game ui art» poca UI sportiva. Scartata A33 (schermata «VS» a squadre): grammatica da picchiaduro.
- Gli URL dei profili ArtStation sono **ricavati** dallo username restituito dall'Actor (l'Actor non li fornisce).
- Immagini: Dribbble scaricate con `resize=800x0` al posto di `400x0`; ArtStation con la variante `large` (per le
  copertine `covers/` è un ritaglio quadrato); itch.io copertina 315x250 o primo fotogramma della GIF. Tutte ridotte a
  max 640 px, JPEG qualità 80 (`tools/scarica.sh`, log in `dati/download.log`).
- Nei nomi degli autori ho tolto le emoji (es. «Panda Design 🐼» → «Panda Design»); titoli e URL sono quelli dell'Actor.
- Non ho aperto le pagine degli shot/opere: le descrizioni vengono dalle immagini e dai titoli. Nessun login.
- Nessun gioco sportivo Nintendo nella selezione.

## 5. File

`selezione.json`, `provini-selezione.jpg`, `attori.md`; `img/` (184 immagini, nome = id); `provini/` e `provini/verifica/`;
`dati/*.tsv` (tutti i risultati raccolti con run e query), `dati/download.log`; `tools/` (scarica.sh, provini.sh,
provini_selezione.sh, componi.py, note.json).
