# NATPF Simulator

Gioco di tennis 3D in cui **il telefono è la racchetta**: si inquadra un QR, si attivano i sensori e si gioca muovendo
il telefono. Si può giocare anche con la webcam. Progetto di FITP eSports, uso interno.

Due prodotti (dettagli in [docs/PRODOTTI_FIERA_E_ONLINE.md](docs/PRODOTTI_FIERA_E_ONLINE.md)):

- **Fiera**: programma Windows per lo stand, con l'app Android per i telefoni dello stand.
- **Online**: lo stesso gioco come sito statico (zip da caricare su Cloudflare).

## Cartelle

| Cartella | Contenuto |
|---|---|
| `natpf-tennis/` | il gioco (Vite, Three.js): `src/`, prove in `test/`, script in `scripts/` |
| `site/tennis/`, `site/js/tennis/` | pagina del telefono-racchetta (`racchetta.html`), telecomando dello staff (`telecomando.html`), moduli condivisi con il gioco (gesti, collegamento, arena) |
| `site/js/match/` | fisica, regole e punteggio usati dal gioco e dalle prove |
| `site/assets/` | grafiche dell'arena (`arena/`) e loghi (`brand/`), con fonti nei README |
| `natpf-desktop/` | programma Windows (Electron) e installer |
| `natpf-android/` | app Android dello stand |
| `tools/lan/` | server per la rete locale (HTTPS e collegamento diretto) |
| `tools/test/`, `tools/e2e/` | prove dei moduli di `site/` e prove nel browser |
| `docs/` | documenti: si parte da [docs/LEGGIMI.md](docs/LEGGIMI.md) |

Il gioco importa i moduli di `site/js/` con l'alias `@natpf`; la build copia in `dist/natpf/` solo la pagina del
telefono con le sue dipendenze.

## Comandi essenziali

```sh
cd natpf-tennis
npm ci
npm run dev         # gioco su http://localhost:3000
npm test            # prove del gioco
npm run build       # build in natpf-tennis/dist
cd ..
node --test tools/test/*.test.mjs                        # prove dei moduli di site/ e della pagina del telefono
(cd tools/lan && npm ci && node --test test/*.test.mjs)  # server LAN
(cd natpf-desktop && ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci && npm test)   # programma Windows
```

Elenco completo (prove nel browser, app Android, pacchetti) in [CLAUDE.md](CLAUDE.md) e in
[docs/PIANO_LAVORI.md](docs/PIANO_LAVORI.md) §6.

## Per chi lavora al progetto

Si lavora solo sul ramo `natpf-simulator`. Le regole sono in [CLAUDE.md](CLAUDE.md) (valgono per ogni agente, vedi
[AGENTS.md](AGENTS.md)); lo stato del lavoro è in [docs/TRACCIA_PASSI.md](docs/TRACCIA_PASSI.md).

Il sensore di movimento del telefono funziona solo su pagine in https (o in rete locale con il certificato del server
LAN). Le prove automatiche con sensori simulati non sostituiscono la prova con un telefono vero.

## Storia

Il repository è nato a settembre 2026 come «Foro Italico World», un sito 3D esplorabile; il gioco di tennis ne ha preso
il posto. Il vecchio sito è stato tolto il 23/11/2026 (blocco B78, [docs/b78/pulizia.md](docs/b78/pulizia.md)): resta
nella storia di git e i suoi documenti sono in `docs/archivio/vecchio-sito/`.

## Licenze

Three.js e PeerJS (MIT) e il generatore di QR (MIT) sono in `site/js/vendor/` con le loro licenze. I loghi in
`site/assets/brand/` sono marchi dei rispettivi titolari: vedi il README della cartella.
