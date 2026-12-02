# Strumenti di lavoro (01/12/2026)

Script usati per controllare e pubblicare le dieci direzioni e la pagina dei riferimenti. Usano Playwright e il Chromium
dell'ambiente (`/opt/node-tools/node_modules/playwright`) e un server locale sulla porta 8770 aperto su
`natpf-tennis/prototipi/` (`python3 -I strumenti/server.py natpf-tennis/prototipi 8770`).

- `id-galleria.mjs <lettere> <cartella> [attesa]`: scatti della TV a scala 1 (`?foto`) e della scheda di stile; errori della console.
- `id-punto.mjs <lettera> <x> <y>`: quali elementi stanno in un punto della TV (per i difetti di disegno).
- `pub-vista.mjs`, `pub-gal.mjs`: controllo della pagina pronta da pubblicare (TV intera, galleria a 1400 e 400 px).
- `prepara-pubblicazione.sh <uscita>`: cartella da pubblicare con le copie dei modelli in base64.
- `build_rif.py <ricerca> <uscita>` e `dati_rif.py <rif.json> <metodo.json> <dati.js>`: pagina dei riferimenti dai file
  `selezione.json` della ricerca (copie dei dati in `docs/super-shot-ui/identita/ricerca/dati/`; le immagini di terzi
  non sono nel repository: restano nella pagina pubblicata). `rif-look.mjs`: controllo della pagina dei riferimenti.
