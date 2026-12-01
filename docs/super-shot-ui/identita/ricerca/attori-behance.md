# Behance · Actor di Apify (scouting Super Shot, 01/12/2026)

## Actor considerati (schema d'ingresso letto con fetch-actor-details per tutti)

| Actor | Prezzo (tier SILVER) | Utenti tot./mese | Prova fatta (query «tennis game») | Cosa restituisce |
|---|---|---|---|---|
| scrapesage/behance-scraper | 0,004 $/progetto + 0,002 $ avvio | 48 / 24 | run `e7XyMdUgJhWGjWp4n`, 5 risultati; run `qmLbBKkJDPgf7ssud` (1 URL diretto) | URL con slug, titolo, copertina 808 px, descrizione, tag, strumenti, campi creativi, visualizzazioni/apprezzamenti/commenti, proprietari con link al profilo, `modulesCount`, `imagesCount`, licenza. **Nessuna immagine interna**, nemmeno con URL diretto. Filtri utili: `minAppreciations`, sort, timeframe. |
| solidcode/behance-scraper | 0,00425 $/risultato + 0,005 $ avvio | 189 / 63 | run `wR0liG09kslsFUslZ`, 5 risultati (24 s) | URL, nome, copertina, apprezzamenti, visualizzazioni, campi, colore dominante, autore con URL. Niente descrizione né tag in ricerca, niente immagini interne. |
| headlessagent/behance-search-scraper | 0,004 $/risultato | 148 / 23 | run `nsKIk2Lh7jCZYpFTd`, 5 risultati | Copertine originali e 808 (jpg/webp), colore RGB, proprietari con località e disponibilità. Niente descrizione, tag, campi; niente immagini interne. |
| scrapers_lat/behance-scraper | 0,0072 $/progetto, **0,0108 $ con dettagli** | 27 / 13 | run `ZcgjDE3vWVrNiiiCM`, 3 risultati | Tutto il precedente + descrizione, campi, tag, strumenti, statistiche del portfolio e sito dell'autore e **`galleryImages`: gli URL delle immagini interne (project_modules/source)**. L'unico che dà i moduli. |
| maximedupre/behance-dribbble-scraper | 0,0033 $/elemento | 68 / 6 | run `kyG3PECvEAMxU3tkU` (discover, platform behance) | **0 risultati** con quella configurazione (`behanceField` vuoto): non indagato oltre. |
| delectable_incubator/behance-images-scraper-low-cost | 0,00979 $/risultato | 6 / 2 | non provato | scartato: caro e pochissimi utenti. |
| apify/web-fetch (pagina pubblica) | 0,00125 $/pagina | — | 3 chiamate su gallery 252650093 | Con `wait` (rendering) la pagina pubblica si legge: in markdown dà gli URL `project_modules` delle immagini interne. Una chiamata (gallery 122360081) è andata in timeout a 60 s. curl diretto dal container: **403 con sfida JavaScript** di Behance, non aggirata. |

URL originali: tutti gli Actor danno l'URL `behance.net/gallery/<id>/<slug>`; i file di consegna usano la forma breve `https://www.behance.net/gallery/<id>` (Behance la reindirizza allo slug: non verificato pagina per pagina).

## Scelta

- **Ricerca: scrapesage/behance-scraper.** Stesso prezzo degli altri (0,004 $), ma l'unico che in ricerca dà descrizione, campi creativi, tag e soprattutto `imagesCount`/`modulesCount`, cioè permette di riconoscere i progetti completi (molte tavole) senza aprirli; ha `minAppreciations` per scartare i lavori deboli senza pagarli.
- **Immagini interne: scrapers_lat/behance-scraper** con `projectUrls` e `withDetails` sulla shortlist: è l'unico che restituisce `galleryImages`. Troppo caro (0,0108 $) per la ricerca larga.

## Esecuzioni

| Run | Actor | Input | Esito |
|---|---|---|---|
| `e7XyMdUgJhWGjWp4n` | scrapesage | test «tennis game», 5 | 5 progetti |
| `qmLbBKkJDPgf7ssud` | scrapesage | test URL diretto | 1 progetto, nessuna immagine interna |
| `wR0liG09kslsFUslZ` | solidcode | test «tennis game», 5 | 5 progetti |
| `nsKIk2Lh7jCZYpFTd` | headlessagent | test «tennis game», 5 | 5 progetti |
| `ZcgjDE3vWVrNiiiCM` | scrapers_lat | test «tennis game», 3, dettagli | 3 progetti con galleryImages |
| `kyG3PECvEAMxU3tkU` | maximedupre | test discover | 0 risultati |
| **`XxZkB7zcWMKfxQ9eI`** | scrapesage | 13 query × 28, `minAppreciations` 40, sort recommended (dataset `XhyvQeJxEjV7bRCVE`) | **364 progetti** |
| **`n7w98CyuXbxHSgy95`** | scrapers_lat | 42 URL della shortlist, dettagli (dataset `keTjOIgRbYnsY4mZs`) | messaggio «Done: 42 projects», ma nel dataset **28 elementi** |

Query della run principale: game UI UX · video game branding · sports game UI · tennis game UI · esports branding · game logo design ·
game main menu · 3D game interface · arcade game UI · sports broadcast graphics package · FIFA UI concept · sports brand identity
colorful · character brand identity. Le ultime tre e «sports broadcast graphics package» scivolano presto su branding generico
(cibo, packaging, siti); «arcade game UI» e «game main menu» danno molto materiale vecchio o dilettantesco.

## Risultati

- 364 progetti raccolti → 131 candidati filtrati per titolo e campo (esclusi casinò/scommesse, siti e app non di gioco, fantasy
  scuro, sci-fi, picchiaduro; esclusi i prodotti della casa giapponese vietata dalle regole) → copertine scaricate (`img/cover/`,
  jpg 640 px q80) → 7 fogli di provini guardati (`provini/candidati-1..7.jpg`) → shortlist di 42 (`dati/shortlist.tsv`) →
  **25 selezionati** (`selezione.json`, `provini-selezione.jpg`).
- **Non fatto (chiusura anticipata richiesta dal coordinatore):** le immagini interne dei progetti non sono state scaricate né
  guardate. La run `n7w98CyuXbxHSgy95` contiene gli URL `galleryImages` per 28 progetti della shortlist, ma la scelta e le
  descrizioni si basano su copertina guardata, titolo, campi e numero di tavole (`imagesCount`). Che ogni progetto mostri
  davvero più schermate coerenti è dedotto dal numero di tavole, non verificato a vista.
- Autori: nome visualizzato preso dalla run `n7w98CyuXbxHSgy95` dove presente; per gli altri è lo username Behance.

## Spesa (stimata dai prezzi a evento; il costo effettivo non è esposto dagli strumenti)

- Prove: ~0,11 $ (scrapesage 0,028 · solidcode 0,026 · headlessagent 0,020 · scrapers_lat 0,032 · maximedupre 0 · web-fetch ~0,004)
- Ricerca principale: 0,002 + 364 × 0,004 = **1,458 $**
- Arricchimento shortlist: 28–42 × 0,0108 = **0,30–0,45 $** (dipende se sono stati addebitati 28 o 42 progetti)
- **Totale: ~1,87–2,02 $**, sotto il tetto di 3 $ (ogni chiamata aveva `maxTotalChargeUsd`).
