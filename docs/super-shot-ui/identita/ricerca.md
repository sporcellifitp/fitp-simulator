# Fase 2 · ricerca con Apify (01/12/2026)

Pagina pubblicata (privata): https://claude.ai/artifact/JJMZxYnhQzNKvqAHuQYW7i — metodo, pattern collegati alle immagini,
matrice delle direzioni, 159 riferimenti filtrabili per categoria e fonte, con autore e link all'originale.

| Fonte | Actor scelto | Confrontati | Raccolti | Scelti | Spesa stimata |
|---|---|---|---|---|---|
| Giochi veri (Steam, Interface In Game, YouTube, siti ufficiali) | API pubblica di Steam; cybermax/bulk-image-downloader; delicious_zebu/youtube-video-scraper-by-keyword | shahidirfan/Steam-Store-Scraper; apify/cheerio-scraper non usato (chiedeva l'accesso completo); Game UI Database bloccato, non aggirato | 15 giochi, 97 schermate, 54 video | 44 | ≈ 0,14 $ |
| Behance | scrapesage/behance-scraper | 5 Actor sulla stessa query | 364 progetti | 25 | ≈ 1,9–2,0 $ |
| Pinterest | silentflow/pinterest-scraper-ppr | 4 Actor sulla stessa query | 560 pin (454 immagini diverse) | 58 | ≈ 1,1 $ |
| Dribbble, ArtStation, itch.io | scrapeai/dribbble-shots-scraper; headlessagent/artstation-search-scraper; tali-works/itch-io-scraper | Dribbble 4, ArtStation 3, itch.io 1 | 185 | 32 | ≈ 0,5 $ |

Totale circa 3,7 $ sul tetto di 10 $ (stime dai listini: gli strumenti non mostrano il costo reale). Dettaglio di ogni
fonte, con gli ID delle esecuzioni: `ricerca/attori-*.md`; analisi dei menu dei giochi sportivi: `ricerca/giochi.md`;
regole date agli agenti dello scouting: `ricerca/contesto-scouting.md`.

Limiti: su Behance le pagine dei progetti rispondono 403 (controllo JavaScript non aggirato): i 25 progetti sono stati
scelti da copertina, descrizione, campi creativi e numero di immagini, senza guardare le immagini interne. Game UI Database
blocca i programmi automatici. Le schermate dei giochi vengono in buona parte da fotogrammi di video YouTube (risoluzione
bassa in qualche caso). Una serie di 8 ricerche su Pinterest è stata negata dai permessi e non è stata lanciata.

Le immagini restano fuori dal repository (riferimenti di terzi, consultazione privata); `riferimenti/dati.js` contiene
testi, autori e link.
