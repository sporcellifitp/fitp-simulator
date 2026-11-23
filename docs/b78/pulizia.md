# B78 · Tolto il vecchio sito «Foro Italico World»

23/11/2026. Ramo `b78-pulizia`, partito da `natpf-simulator` al commit `23e7660`. Niente push, nessun ramo cancellato.
Decisione dell'utente del 23/11: «Ripulisci la repository di cose vecchie inerenti Foro Italico»; sul vecchio sito 3D:
«Toglilo» (resta nella storia di git).

**Il gioco, la pagina del telefono e i pacchetti non cambiano**: lo zip Cloudflare fatto prima e dopo ha gli stessi 147
file con lo stesso contenuto (cambia solo l'ora di costruzione scritta in `assets/manifest.json`).

## Cosa è stato tolto

70 file, circa 5,5 MB su disco. File tracciati: 1779 → 1711 (70 tolti, 2 documenti nuovi in `docs/b78/`).

| Cartella o file | File | Peso | Cos'era |
|---|---|---|---|
| `site/js/main.js`, `site/js/content/`, `core/`, `entities/`, `games/`, `net/`, `systems/`, `ugc/`, `ui/`, `world/` | 44 | circa 450 KB | il mondo 3D: motore, planimetria, museo, percorso, negozi, minigiochi, personaggi, stanze tra amici |
| `site/js/match/exhibitions.js`, `online.js`, `view.js` | 3 | 48 KB | partite del vecchio sito (esibizioni tra personaggi, partita online, resa grafica) |
| `site/data/layout.json` | 1 | 128 KB | planimetria importata |
| `site/assets/photos/` | 13 | 2,0 MB | foto del museo e del percorso (12 immagini e il README con le licenze) |
| `data/osm/` | 3 | 2,8 MB | dati di OpenStreetMap e correzioni |
| `tools/osm-import.mjs`, `tools/foro-italico.overpassql` | 2 | 32 KB | importatore della mappa e la sua interrogazione |
| `tools/test/osm-import.test.mjs`, `tools/test/fixture.mjs` | 2 | 8 KB | prove dell'importatore |
| `vercel.json`, `wrangler.jsonc` | 2 | 1 KB | pubblicavano la cartella `site/` come sito (Vercel e Worker «foro-italico-world») |

`site/index.html` (37 KB, la pagina del mondo 3D) non è stato tolto ma **sostituito** con una pagina di 10 righe che
rimanda a `tennis/` tenendo i parametri dell'indirizzo (provata in Chromium: `/?q=low#x` → `/tennis/?q=low#x`). Serve
perché `tools/e2e/run-local.mjs` serve la cartella `site/` e il workflow delle prove controlla che il file ci sia; il
server LAN (`tools/lan/server.mjs`) fa già lo stesso rimando da solo. Né lo zip Cloudflare né il programma Windows
contengono questo file.

Tolte anche due righe di `.gitignore` che riguardavano `site/data/` e `data/osm/`.

### Come è stato verificato che niente del gioco li usasse

Per ogni file di `site/` sono stati seguiti gli `import` e i riferimenti partendo da: `natpf-tennis/` (alias `@natpf`,
script, prove), le pagine `site/tennis/*.html`, `natpf-desktop/`, `natpf-android/`, `tools/` e i workflow. I file tolti
non erano raggiunti da nessuno di questi. Dopo la pulizia lo stesso controllo non trova riferimenti a file mancanti.

## Cosa è rimasto e perché

- **`site/tennis/` e `site/js/tennis/` interi** (50 file): pagina del telefono, telecomando e moduli che il gioco importa.
  Resta anche `site/tennis/index.html` con `site/js/tennis/main.js`: è la pagina di gioco «arcade» da cui è nato NATPF
  Simulator, non fa parte del mondo 3D, e la usano le prove nel browser del telefono (`phone-only.mjs`,
  `gesture-calibration.mjs` e altre sette), il server LAN e il workflow delle prove.
- **`site/js/match/`** (7 file su 10): `ai`, `arcade`, `contact`, `core`, `physics`, `rules`, `shot-quality`. Li importano
  il gioco, la pagina del telefono e le prove.
- **`site/js/vendor/`** intero: PeerJS e il generatore di QR vanno nei pacchetti; `three.module.js` serve alla pagina
  `site/tennis/index.html`.
- **`site/assets/arena/` e `site/assets/brand/`** interi. I loghi li cerca per nome la build del gioco. Sei loghi
  (`fit-logo-storico.png`, `fit-logo-storico-negativo.png`, `fitp-logo-2023-negativo.png`, `esports-fitp-pos.png`,
  `nitto-atp-finals-colour.png`, `nitto-atp-finals-stacked-white.png`) oggi non sono nominati dal gioco, ma sono marchi del prodotto e li genera
  `natpf-tennis/scripts/brand/brand-assets.py`: lasciati, anche perché sul marchio lavora il blocco B79.
- **`site/_headers`, `site/robots.txt`, `site/tennis/build.json`, `site/js/tennis/version.js`**: non toccati.
- **`tools/package-natpf.py`**: confeziona la pagina arcade per le prove del workflow; funziona ancora (provato).
- **`tools/audit/`**: misure sugli scambi, usano `site/js/match/`.
- **`AGENTS.md`**: parla del gioco di oggi (rimanda a `CLAUDE.md`).
- **`CLAUDE.md`**: nessuna riga della sezione Comandi è diventata falsa, quindi non è stato toccato.
- **Workflow di GitHub**: nessuno pubblicava il vecchio sito; non toccati.
- **`docs/v0.7-tennis-racchetta.md`, `docs/v0.8-racchetta.md`**: sono la storia della pagina del telefono, non del mondo 3D.

## Cosa è stato spostato in archivio

In `docs/archivio/vecchio-sito/` (spostati con `git mv`, testo non modificato; i collegamenti interni sono quelli di
allora):

- `ROADMAP.md` (era alla radice)
- `v0.2-planimetria.md`, `v0.5-village.md`, `v0.6-multiplayer.md`, `mondo-analisi-e-piano.md` (erano in `docs/`)

`docs/LEGGIMI.md` aggiornato. `README.md` riscritto per il prodotto di oggi.

## Il nome «Foro Italico»

Nel codice vivo e nei testi dell'interfaccia non compare più. Restano:

- `CLAUDE.md` e `README.md`, come fatto storico (vecchio nome del repository);
- i documenti in `docs/` (diari, archivio);
- un commento in `natpf-tennis/scripts/natpf-site-plugin.mjs` (riga 14: «…o dati del Foro»). **Non è stato cambiato
  apposta**: quel file viene copiato dentro il programma Windows, e cambiarlo avrebbe cambiato il contenuto
  dell'installer senza una versione nuova (i file di versione sono fuori dai confini di questo blocco). Da correggere
  alla prossima versione;
- un indirizzo finto in una prova (`natpf-tennis/test/natpf-lan.test.mjs`, riga 187: `/natpf/data/foro.json`, che deve
  dare «non trovato»).

Nell'arena del gioco non c'è nessun luogo che si chiama «Foro Italico».

## Prove, con i numeri

| Prova | Prima (350 misurate; le altre sono i numeri attesi) | Dopo |
|---|---|---|
| Gioco: `npm test` in `natpf-tennis` | 2020 attese | 2020: 2019 passate e 1 saltata nel giro completo (la prova dell'avvio LAN, perché `tools/lan` non era ancora installato); rifatta da sola dopo `npm ci` in `tools/lan`: `natpf-lan.test.mjs` 12 su 12. 0 rosse |
| Build del gioco: `npm run build` | riuscita | riuscita |
| Sito e telefono: `node --test tools/test/*.test.mjs` | 350 | **344**, 0 rosse |
| Server LAN | 13 | 13, 0 rosse |
| Programma Windows: `npm test` | 56 | 56, 0 rosse |
| `natpf-desktop/scripts/prepara.mjs` (senza Electron) | – | riuscito: «app/ pronta: NATPF 2026-11-22.1, 50,6 MB»; in `app/site/` 59 file, nessuno mancante |
| `tools/package-natpf.py` (usato dal workflow) | – | riuscito |

Le 6 prove tolte da `tools/test/`:

- `osm-import.test.mjs` (5): rettangolo di area minima; unione di spezzate; impianti riconosciuti e orientati; campi,
  fiume, ponti, edifici, alberi; correzioni da `overrides.json`.
- in `match.test.mjs` (1): «codici sfida: andata e ritorno, codici alterati rifiutati» (provava `site/js/ugc/challenge.js`,
  i codici sfida dei minigiochi del vecchio sito). Le altre prove del file restano, comprese le due con più giocatori veri.

Nel browser (Chromium di `/opt/pw-browsers/chromium`):

| Prova | Esito |
|---|---|
| `tools/e2e/natpf-menu.mjs` (porta 3411) | 75 su 75 |
| `run-local.mjs phone-only.mjs` | 10 su 10 |
| `run-local.mjs gesture-calibration.mjs` | 21 su 21 |
| `tools/e2e/natpf-training-flow.mjs` (porte 3412 e 3413) | **17 su 21**, due volte di fila |

`natpf-training-flow.mjs` dà lo stesso risultato, 17 su 21 con le stesse quattro verifiche rosse, anche sul commit di
partenza `23e7660` estratto in una cartella a parte (porte 3414 e 3415): **il difetto c'era già e non viene da questa
pulizia**. Le quattro verifiche rosse riguardano la calibrazione con i gesti (il secondo gesto, il rovescio, non viene
chiesto entro 12 secondi). Va guardato in un altro blocco.

`run-local.mjs` usa le porte fisse 8765 e 9000 scritte nello script, non quelle tra 3410 e 3429.

## Zip Cloudflare: prima e dopo

`node natpf-tennis/scripts/pacchetto-cloudflare.mjs --out=… --zip=… --turn-url=https://natpf-turn.s-porcelli.workers.dev/`
eseguito prima di ogni modifica e alla fine.

- File: 147 e 147, stessi nomi.
- Contenuto (sha256 di ogni file): identico per 146; cambia solo `assets/manifest.json`, e dentro solo la riga
  `generated` con l'ora della build.
- Peso dello zip: 24.035.571 byte tutti e due.

Pacchetti: questo blocco non cambia il contenuto dei pacchetti, quindi valgono gli ultimi consegnati (stessa versione
`2026-11-22.1`).

## Non verificato

- Installer Windows vero (Electron non scaricato): provato solo il passo che prepara `app/`.
- App Android: non costruita (non tocca niente di `site/` che sia stato tolto: usa la pagina del telefono).
- Le altre prove nel browser (`natpf-*` diverse da menu e allenamento, LAN nel browser, `arcade-visuals`,
  `intuitive-contact`): non eseguite.
- Telefono vero, Windows vero, ledwall.
- I workflow su GitHub: non eseguiti (niente push).
- Se su Cloudflare o Vercel esiste ancora un progetto collegato al repository che pubblicava `site/` con `wrangler.jsonc`
  o `vercel.json`.

## Dubbi per l'utente

1. **Cloudflare e Vercel**: se nei due servizi c'è ancora un progetto collegato a GitHub per il vecchio sito (il Worker
   si chiamava «foro-italico-world»), dopo l'unione di questo ramo la sua pubblicazione automatica fallirà o pubblicherà
   solo il rimando. Conviene scollegarlo o cancellarlo dai due pannelli. Il gioco non lo usa: lo zip si carica a mano.
2. **Pagina arcade `site/tennis/index.html`**: è rimasta perché la usano le prove del telefono e il server LAN di
   `tools/lan`. Non è il gioco che si consegna (quello è `natpf-tennis/`). Toglierla è un lavoro a parte: vanno riscritte
   una decina di prove nel browser.
3. **Loghi non usati** in `site/assets/brand/` (sei file, circa 0,5 MB): tenerli o toglierli si decide con il B79.
4. **`natpf-training-flow.mjs` rosso già prima**: da aprire un punto a parte.
5. **Rami di GitHub**: elenco e passi in [rami-da-cancellare.md](rami-da-cancellare.md). L'unico ramo con lavoro che non
   esiste altrove è `claude/higgsfield-connector-modify-gph02v` (un altro gioco, «SuperTennis Arena»).
6. **Indirizzo del remoto locale**: usa ancora `sergio4/foro-italico-world`; il comando per cambiarlo è nel documento
   dei rami.
7. **Documenti vivi** (`TRACCIA_PASSI`, `PIANO_LAVORI`, `WORK_PROGRESS`, `PROJECT_MEMORY`): non toccati, come da confini
   del blocco. Vanno aggiornati da chi unisce il ramo. `PROJECT_MEMORY.md` e `PASSAGGIO_CONSEGNE.md` possono citare
   ancora file del vecchio sito.
