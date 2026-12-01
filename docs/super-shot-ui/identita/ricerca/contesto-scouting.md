# Contesto comune per lo scouting (Super Shot · nuova identità visiva)

Super Shot è un gioco di tennis ARCADE 3D (edizione online di un progetto FITP). Si gioca su PC (sito web o .exe) e in futuro su
smart TV, dal divano, a 2-3 m dallo schermo: interfaccia «da 10 piedi», testi e pulsanti grandi. Il telefono fa da telecomando
(puntatore) e da controller. Pubblico: dai 10 anni alla Gen Z. 11 personaggi 3D stilizzati (proporzioni simili a Fortnite,
capelli e abiti colorati). Testi dell'interfaccia in italiano.

Cosa vuole il committente (sue parole, riassunte):
- colorato ma non caotico; essenziale e minimal ma non anonimo; moderno ma NON futuristico (niente neon ovunque, sci-fi,
  cyberpunk, ologrammi, superfici metalliche); deve sembrare un vero videogioco, non una dashboard né un sito web;
- è un gioco di SPORT arcade, NON un gioco di combattimento/duello (niente grammatica da picchiaduro);
- non infantile, non troppo cartoon; elementi non minuscoli; gerarchia chiara; tipografia con personalità;
- immediatezza visiva come Brawl Stars (forme, colori, icone, personaggi riconoscibili) senza copiarlo;
- giochi che ama: Top Spin (2K25), EA SPORTS FC, eFootball, Pro Evolution Soccer;
- ha scartato: menu da dashboard/template web, vetro smerigliato, troppi colori e informazioni («sembra un gioco da
  telefono»), impaginazioni piatte e statiche, estetica cartoon per bambini, neon/sci-fi.
- dalle proposte precedenti salva: lime come colore dell'azione, scritte strette e maiuscole, personaggi grandi accanto al
  menu, icone disegnate, colori pieni con un compito ciascuno, fondo chiaro.

Categorie dei riferimenti (campo «categoria», numero):
1 videogiochi di tennis · 2 videogiochi sportivi · 3 menu e game UI · 4 identità visive e loghi · 5 tipografia e palette ·
6 concept art e ambientazioni

Regole (obbligatorie):
- Solo contenuti pubblici; niente login, CAPTCHA, paywall, aggiramenti. Le immagini servono come riferimento privato.
- Non inventare nulla: ogni voce deve venire da un risultato reale di un Actor o da una pagina scaricata davvero, con la sua
  immagine scaricata e GUARDATA da te (fogli di provini). Conserva gli ID delle esecuzioni Apify.
- Escludere i giochi sportivi Nintendo (Wii Sports, Switch Sports, Mario Tennis/Strikers ecc.): regola del progetto, il loro
  nome non va nei file.
- Prima di usare un Actor leggi lo schema d'ingresso (fetch-actor-details); non inventare parametri. Metti sempre un tetto
  di spesa (callOptions.maxTotalChargeUsd) e un limite di risultati.
- Non toccare il repository git (nessun file fuori dalla tua cartella dello scratchpad, nessun commit).
- Strumenti Apify: caricali con ToolSearch, per esempio
  «select:mcp__Apify__search-actors,mcp__Apify__fetch-actor-details,mcp__Apify__call-actor,mcp__Apify__get-dataset-items,mcp__Apify__get-actor-run,mcp__Apify__apify--web-fetch,mcp__Apify__apify--web-search».
- Download delle immagini: curl passa dal proxy già configurato (HTTPS_PROXY); se un host rifiuta, leggi /root/.ccr/README.md.
  Ogni immagine in jpg, larghezza massima 640 px, qualità 80 (ImageMagick `convert` è installato). Metti i file scaricati
  in una sottocartella `img/` nuova e i tuoi script in un'altra (`tools/`).
- Fogli di provini: `convert` / `montage` (se manca montage, usa convert +append/-append) con numeri sulle miniature, da
  guardare con il tool Read per scegliere davvero.

Formato di consegna (nella tua cartella):
- `selezione.json`: array di oggetti {id, fonte, url_originale, url_immagine, file, titolo, autore, autore_url, categoria,
  caratteristiche, applicazione} (caratteristiche e applicazione: una o due frasi concrete in italiano, cosa si vede e come
  potremmo reinterpretarlo per Super Shot, senza copiarlo).
- `attori.md`: Actor considerati, confronto (campi, completezza, URL originali, prezzo, utenti, prova fatta), scelta e
  motivo, esecuzioni con ID, risultati raccolti e spesa.
- `provini-selezione.jpg`: foglio con le miniature scelte e i loro id.
