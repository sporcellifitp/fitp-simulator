# Pinterest · confronto degli Actor Apify e registro delle esecuzioni

Data: 01/12/2026. Lavoro limitato a questa cartella. Prezzi = listino del livello SILVER mostrato da `fetch-actor-details`
(la spesa reale dell'account non è visibile da qui: le cifre sotto sono **stime dal listino**).

## 1. Actor considerati

Ricerca nello Store con «Pinterest search» e «Pinterest pins» (20 schede lette). Quattro provati, gli altri solo letti.

| Actor | Prezzo (SILVER) | Utenti tot./mese | Provato |
|---|---|---|---|
| thescrappa/pinterest-search-scraper | 0,31 $/1000 pin + 0,00005 $ avvio | 631 / 426 | sì |
| automation-lab/pinterest-scraper | 2,07 $/1000 pin + 0,007 $ a esecuzione | 2.527 / 652 | sì |
| silentflow/pinterest-scraper-ppr | 1,80 $/1000 risultati + 0,00005 $/GB avvio | 1.979 / 427 | sì (scelto) |
| epctex/pinterest-scraper | 0,00147 $ a ricerca + 0,098 $/1000 voci (riassunto); 2,94 $/1000 con i dettagli | 4.457 / 557 | sì (solo riassunto) |
| easyapi/pinterest-search-scraper | 2,99 $/1000 + 0,09 $ avvio | 2.194 / 121 | no (avvio caro) |
| fetch_cat/pinterest-search-scraper | 1,10 $/1000 + 0,048 $ avvio | 351 / 71 | no |
| afanasenko/pinterest-scraper | 2,50 $/1000 | 481 / 119 | no |
| devcake, thirdwatch (1,50 $/1000), xtracto (1,30), lergassy (1,28), khadinakbar (0,90), dltik (2,00), cirkit (2,00), fatihtahta (2,59), scrapestorm (2,89) | vedi a sinistra | 24 – 3.206 | no |

Schema d'ingresso letto con `fetch-actor-details` per i quattro provati prima di lanciarli; in ogni chiamata
`callOptions.maxTotalChargeUsd` e un limite di risultati.

## 2. Prova comparativa (stessa query, 10 pin)

Query: `tennis video game menu UI`, 10 pin per Actor. **Tutti e quattro hanno restituito gli stessi 10 pin nello stesso
ordine** (la fonte è la ricerca interna di Pinterest): le differenze stanno solo nei campi.

| Campo | thescrappa | automation-lab | silentflow | epctex (riassunto) |
|---|---|---|---|---|
| id del pin | `e1_…` 10/10 | `e1_…` 10/10 | numerico 3/10, `e1_…` 7/10 | `e1_…` 10/10 |
| URL del pin | `pin_url` **null** 10/10 | costruito dall'id `e1_` 10/10 (non funziona, vedi sotto) | URL valido 3/10, vuoto 7/10 | costruito dall'id `e1_` 10/10 (non funziona) |
| link alla fonte (`link`/`domain`) | 3/10 (behance, fbcdn, instagram) | uguale | uguale | uguale |
| attribuzione dell'originale | no | no | **sì** (`closeupAttribution`: titolo, url, provider, autore → «UX Magicians» per il pin Behance) | no |
| chi ha salvato / bacheca | sì (nome, utente, follower, bacheca + URL) | sì | sì (+ proprietario della bacheca) | sì (URL bacheca relativo) |
| immagine ad alta risoluzione | `originals` + 736/474/236 + misure | `originals` + miniatura | `originals` + 736/474/236/170 + misure | `originals` + 4 formati + misure |
| titolo / descrizione / alt | sì + alt SEO e automatico | sì + alt | sì + alt + annotazioni visive | sì |
| costo della prova (stima) | 0,0032 $ | 0,0277 $ | 0,0181 $ | 0,0025 $ |

**Verifica dell'URL ricostruito dall'id** (curl, pagina pubblica, nessun login):
- id numerico → `https://www.pinterest.com/pin/550424385730377480/` risponde 200, titolo «TENNIS CLASH | テニス, スポーツ», la
  pagina contiene l'immagine del pin (hash trovato 5 volte). Funziona.
- id `e1_…` → `https://www.pinterest.com/pin/e1_AfqPShwQ4i…/` risponde 200 ma con `<title>` vuoto e **senza** l'immagine del
  pin (hash trovato 0 volte). Non funziona: gli id `e1_` sono opachi, lo dice anche il README di automation-lab («Pin IDs
  starting with e1_ have no pin page»). Quindi la ricostruzione suggerita vale solo quando l'id è numerico.
- silentflow con `includeDetails: true` (seconda prova, 10 pin): stessi 3 URL validi su 10, in più `seoTitle` e
  `originalPin`; non risolve altri id.

## 3. Scelta: silentflow/pinterest-scraper-ppr

Motivi: è l'unico dei quattro che (a) restituisce un URL del pin **funzionante** quando Pinterest espone l'id numerico e
lascia vuoto il campo invece di inventarne uno, (b) dà l'**attribuzione dell'opera originale** (`closeupAttribution`,
autore e URL Behance/ArtStation), utile per annotare la fonte vera. Costa 1,80 $/1000: 560 pin ≈ 1,01 $, dentro il tetto.
thescrappa sarebbe stato 6 volte più economico (≈ 0,17 $) con gli stessi link e bacheche, ma senza URL del pin né
attribuzione; automation-lab ed epctex producono URL di pin che non aprono il pin. Ingresso usato: `searchQueries`,
`searchType: "pins"`, `maxItems` (diviso in parti uguali tra le query), `includeDetails: false`.

## 4. Esecuzioni (ID Apify)

| # | Actor | Run ID | Dataset | Ingresso | Voci | Costo stimato |
|---|---|---|---|---|---|---|
| 1 | thescrappa | nPjaZkGVLyWSVPLeW | pmeYNeLONaxle2ULn | prova, 10 pin | 10 | 0,0032 $ |
| 2 | automation-lab | 6mP8oQyn1yXnbTTem | mUvJhd91h4oykNDYS | prova, 10 pin | 10 | 0,0277 $ |
| 3 | silentflow | 5FGgv2psV30wIDCOb | 1gQWKYMe76pdjmqoW | prova, 10 pin | 10 | 0,0181 $ |
| 4 | epctex | evQ2MqarasPYdxR3E | 0l4g40FdufzURbbIs | prova, 10 pin, `getDetails:false` | 10 | 0,0025 $ |
| 5 | silentflow | **sconosciuto** | – | prova `includeDetails:true` | ? | ≤ 0,04 $ (tetto) |
| 6 | silentflow | 9UMSRxdexrMG0sVZo | SIALdxkiCBdJMnefs | ripetizione della #5 | 10 | 0,0181 $ |
| 7 | silentflow | **BiFzcs2YrBCU7A87w** (serie A) | ocodSNRzNL4dc9biw | 7 query × 40 | 280 | 0,504 $ |
| 8 | silentflow | **bKrTFcbEyci826KdZ** (serie B) | sTSR1rOWwzpDEc436 | 7 query × 40 | 280 | 0,504 $ |

- #5: la chiamata ha risposto «Bad Gateway» senza ID; non avendo uno strumento per elencare le esecuzioni non ho potuto
  sapere se è partita. Nel conto la tengo al massimo del suo tetto (0,04 $).
- Una terza serie (8 query × 35: `Top Spin 2K25 menu`, `EA FC 25 menu UI`, `eFootball menu UI`, `game UI light background`,
  `tennis branding identity`, `sports poster typography lime`, `stylized 3D tennis character`, `Brawl Stars UI design`)
  è stata **negata dal sistema dei permessi** e non è stata lanciata né ritentata.

Query della serie A (id A000–A279, 40 a query nell'ordine): sports game main menu UI · tennis game UI · game UI main menu
design · 3D sports game menu · character selection screen game · football game menu UI · arcade sports game interface.
Serie B (B000–B279): esports branding sport · sports game logo design · colorful minimal game UI · game HUD scoreboard
design · game UI typography condensed · interfaccia videogioco sport · tennis video game menu.

**Spesa totale stimata: 1,08 $ (fino a 1,12 $ se la #5 è partita) sul tetto di 2,50 $.**

## 5. Risultati raccolti e filtro

- 560 righe di pin; **454 immagini uniche** (dedup per hash dell'immagine: A 224, B 230 nuove); 106 doppioni, molti tra
  query vicine (la query italiana «interfaccia videogioco sport» ha restituito quasi solo pin già visti in inglese).
- Serie A: circa 163 id numerici su 280 (≈ 58 %, conteggio a mano sugli id, ±3); serie B non contata.
- Tutte le 454 miniature (236 px) scaricate in `img/mini/` e guardate in 12 fogli numerati (`provini/foglioA_*.jpg`,
  `provini/foglioB_*.jpg`); 110 candidati riscaricati a 474 px (`img/medie/`) e riguardati in 6 fogli (`provini/cand_*.jpg`).
- Esclusi: doppioni; immagini minuscole (< 450 px di lato corto, es. B119 270 px, B184 400 px, B249 365 px, A235 375 px:
  per il gioco promozionale di tennis ho tenuto la versione grande B271); i giochi sportivi esclusi dalla regola del
  progetto (13 pin: A046, A170, A193, A199, B242, B243, B244, B246, B256, B260, B266, B269, B279); picchiaduro e schermate
  «VS» da combattimento (gran parte di «character selection screen game»); neon/rétro arcade (gran parte di «arcade sports
  game interface»); mockup di app mobili e dashboard di statistiche/scommesse; immagini da banche di asset generate
  (woopicx) e loghi-mascotte generici.
- **Selezionati 58** (`selezione.json`, immagini in `img/selezione/`, jpg ≤ 640 px q80, foglio `provini-selezione.jpg`):
  categoria 1: 8 · 2: 5 · 3: 17 · 4: 14 · 5: 12 · 6: 2.
- Dei 58: **33 con URL del pin funzionante** (id numerico); **22 con `url_originale` fuori da Pinterest** (Behance 4,
  ArtStation 3, Interface In Game, Game UI Database (solo home), further.group, braaands.co, Creative Review, The Next
  Web, arcade-museum, 4gamer, Graphic Design Junction 2, Payhip, X/Twitter, Instagram, reddit, un link accorciato);
  per gli altri `url_originale` è il pin o, se manca, la bacheca. Tre immagini tenute pur piccole e segnalate: A053
  (480 px), B094 (465 px), B127 (494 px).
- Controllo dei link alla fonte con curl (`dati/fonti_verifica.txt`): 200 per Interface In Game, 4gamer, further.group,
  braaands.co, Graphic Design Junction (2), The Next Web, arcade-museum; **403 (blocco anti-bot) per Behance, ArtStation,
  Creative Review e Payhip**: pagine non verificate nel contenuto, l'attribuzione viene dai dati del pin.

## 6. Non verificato

- Spesa reale addebitata (le cifre sono calcolate dal listino) e l'esito della chiamata #5.
- Contenuto delle pagine Behance/ArtStation/Creative Review/Payhip (403 a curl).
- Licenze delle immagini (servono solo come riferimento privato) e se alcune siano generate (es. A072).
- Gli autori segnati «probabile» sono dedotti da firma nell'immagine o da bacheche dedicate, non dichiarati dal pin.

## 7. File

`selezione.json` · `provini-selezione.jpg` · `img/selezione/` (58) · `img/mini/` (454) · `img/medie/` (110) ·
`provini/` (fogli di lavoro) · `dati/A_tutti.tsv`, `dati/B_tutti.tsv` (id → hash di tutte le 560 righe), `dati/*_unici.tsv`,
`dati/candidati_lista.txt`, `dati/selezione_ids.txt`, `dati/fonti_verifica.txt` · `tools/` (script di download, provini e
scrittura del JSON).
