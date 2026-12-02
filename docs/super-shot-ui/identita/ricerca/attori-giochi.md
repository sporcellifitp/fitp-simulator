# Fonti, Actor e spesa (scouting giochi sportivi, 01/12/2026)

Spesa stimata totale: **circa 0,14 $** (tetto 2,5 $). Calcolo dai prezzi pubblicati dagli Actor (fascia SILVER); gli
strumenti Apify non restituiscono il costo effettivo delle esecuzioni, quindi il numero è una stima.

## Esecuzioni Apify (con ID)

| Actor | ID esecuzione | Input in breve | Risultato | Costo stimato |
|---|---|---|---|---|
| shahidirfan/Steam-Store-Scraper | `Nel3pdn4d4M67cgbc` (dataset `zsHipNecS4qaNeI5Q`) | keyword «TopSpin 2K25», maxResults 3, italiano/IT; tetto 0,05 $ | 3 voci (gioco + 2 DLC) con header, capsule, 9 screenshot | ~0,003 $ |
| apify/cheerio-scraper | nessuna | pageFunction per estrarre le immagini di Interface In Game | **rifiutato**: l'Actor chiede di approvare l'accesso completo all'account; non approvato, non usato | 0 |
| cybermax/bulk-image-downloader | `gaNc1ObNK2VaQhSRF` (dataset `IcmcyrvvPJ9tcGrr5`) | 5 pagine di Interface In Game, output «list», filtro sulla cartella del gioco, max 30 per pagina; tetto 0,15 $ | 97 URL di immagini con alt, larghezza, altezza (Tennis Clash escluso dal mio filtro: la cartella si chiama `tennis-clash`) | ~0,078 $ |
| delicious_zebu/youtube-video-scraper-by-keyword | `MC3zaj4tpVKHplcil` (dataset `7qPOQQMATPQegWsCS`) | 18 ricerche «<gioco> main menu», 3 risultati ciascuna, paese IT, senza dettagli; tetto 0,10 $ | 54 video con titolo, canale, URL canale, id, durata, miniatura | ~0,043 $ |
| apify/web-fetch (strumento) | richieste singole, senza run | 10 letture: Steam storesearch e appdetails, Interface In Game (ricerche, genere sport, pagina Rocket League in markdown), 2k.com, Game UI Database | vedi sotto | ~0,013 $ |
| apify/web-search (strumento) | richieste singole, senza run | 1 ricerca Google andata in timeout (esito ignoto), 1 DuckDuckGo «Virtua Tennis 4 main menu» su youtube.com | 5 risultati | ≤0,003 $ |

`callOptions.maxTotalChargeUsd` è stato messo in tutte le chiamate `call-actor`. Gli strumenti web-fetch/web-search
sono richieste server (non run) e non accettano `callOptions`: costo per richiesta 0,00125 $.

## Confronti

### Steam: Actor contro API pubblica letta direttamente
- **API `appdetails`** (letta con apify/web-fetch per TopSpin 2K25 con `filters=screenshots`, e con curl per gli altri 14
  giochi): restituisce per ogni screenshot sia la miniatura 600×338 sia l'originale 1920×1080, `header_image`, video,
  sviluppatori, editori, sito. Gratis. Le risorse `library_hero.jpg` e `logo.png` si ottengono con lo stesso schema di
  URL (`logo.png` manca per FC 26 e NBA 2K26).
- **shahidirfan/Steam-Store-Scraper** (56 utenti, 5★ su 3 voti, 0,0009 $ a voce): parte da una parola chiave, restituisce
  30 campi; gli screenshot sono gli **stessi 9** dell'API ma con un solo URL (senza dimensioni), e la ricerca mescola i
  DLC (2 su 3 voci erano pass stagionali). Non dà `logo.png` né `library_hero`.
- automation-lab/steam-scraper (30 utenti) considerato dalla scheda: estrae dati dalla pagina di ricerca (prezzi,
  recensioni), non le immagini; non provato.
- **Scelta:** API diretta. L'Actor non aggiunge nulla per le immagini e costa. Giochi non più in vendita su Steam ma con
  `appdetails` ancora attivo: FC 24 (2195250), PES 2021 (1259970), Rocket League (252950), NBA 2K25 (2878980). Non
  trovati su Steam: Top Spin 4, Virtua Tennis 4 / Challenge, PES 2019-2020, Brawl Stars (solo telefono).
- Limite: gli screenshot Steam sono quasi tutti di gioco, quasi mai di menu.

### Interface In Game: web-fetch contro Actor di immagini
- robots.txt: tutto consentito. Il sito ha solo 5 giochi sportivi utili: Rocket League, Roller Champions, Brawl Stars,
  Steep, Tennis Clash (più un gioco escluso dalla regola del progetto). Nessun EA FC, eFootball, PES, NBA, TopSpin.
- **apify/web-fetch**: in formato `links` dà i nomi delle catture; in `markdown` dà titoli, etichette (Menu, HUD…) e
  conteggi, ma **nessun URL di immagine** perché le immagini sono caricate in modo pigro (`data-src`).
- **cybermax/bulk-image-downloader** (69 utenti, 0,0008 $ a immagine): legge anche le immagini pigre e restituisce URL,
  alt, dimensioni; 97 immagini in 9 s. Corretto e completo per le 4 cartelle filtrate.
- **apify/cheerio-scraper** (27.849 utenti, gratuito a parte il calcolo): sarebbe stato il più adatto, ma richiede
  l'approvazione dell'accesso completo all'account; non usato.
- Per scaricare le immagini ho poi letto le stesse 5 pagine con curl e preso i `data-src` (stessi URL dell'Actor, più
  Tennis Clash) e scaricato gli originali togliendo il suffisso `-500x281`.

### Game UI Database (gameuidatabase.com)
- **Bloccato, non aggirato.** curl riceve 403 con la pagina di verifica Cloudflare «Just a moment…»; apify/web-fetch è
  andato in timeout dopo 60 s. Il robots.txt vieta esplicitamente ClaudeBot, anthropic-ai e Claude-Web e dichiara
  `Content-Signal: ai-train=no, use=reference`. Nessun altro tentativo.

### YouTube: Actor contro web-search
- **delicious_zebu/youtube-video-scraper-by-keyword** (2.562 utenti, 5★ su 25 voti, 0,0008 $ a video): più ricerche in
  una sola esecuzione, restituisce canale e URL del canale; 54 video in 29 s. Scelto.
- api-ninja/youtube-search-scraper (4.459 utenti, 0,0005 $ a video ma 0,01 $ a partenza) considerato, non provato.
- **apify/web-search**: con Google è andato in timeout; con DuckDuckGo e `allowedDomains: youtube.com` ha dato 5 link
  utili (ha trovato il menu di Virtua Tennis 4 che l'Actor YouTube non aveva trovato) ma **senza canale**: l'ho preso
  dall'oEmbed pubblico di YouTube.
- Immagini: per ogni video scelto ho scaricato la miniatura e i **tre fotogrammi automatici** che YouTube pubblica
  (`maxres1/2/3.jpg`, circa al 25/50/75% del video; `sd`/`hq` se manca la versione grande). Nei video «full menu
  walkthrough» questi fotogrammi mostrano i menu veri. 27 video, 109 immagini (compreso il ritaglio di Virtua Tennis 4).

### Siti ufficiali (logo e key art)
- 2k.com (TopSpin, letto con apify/web-fetch), ea.com (FC 26), konami.com/efootball, supercell.com (Brawl Stars) letti
  con curl: presa l'immagine `og:image`.
- rocketleague.com: 403 (non aggirato; logo preso da Steam). tiebreakthegame.com: nessuna risposta. Big Ant, Nacon,
  Psyonix: non cercati oltre, i loghi ufficiali sono già nelle risorse Steam.

## Risultati raccolti
- Steam: 15 giochi, 172 immagini (header, hero, logo, screenshot) in `img/steam/<appid>/`.
- Interface In Game: 112 immagini in `img/iig/<gioco>/` (5 giochi; 6 voci video .mp4 saltate).
- YouTube: 109 immagini da 27 video in `img/youtube/` (indice con video, titolo, canale in `img/youtube/index.tsv`).
- Siti ufficiali: 4 immagini in `img/ufficiali/`.
- **Selezione: 44 immagini** in `img/sel/` e `selezione.json` (categoria 1: 10, 2: 18, 3: 3, 4: 13), foglio
  `provini-selezione.jpg`; fogli di lavoro in `provini/`.

## Non verificato / limiti
- I fotogrammi YouTube sono di video di terzi: versione del gioco, lingua e risoluzione non sono controllabili; la
  miniatura PES 2021 (g28) è la copertina scelta dal canale, non un fotogramma garantito; il menu di Virtua Tennis 4
  (g14) è un ritaglio sgranato da uno short.
- Il costo è stimato dai listini, non letto dal conto Apify.
