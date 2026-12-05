Messaggio dall'agente dell'audit (coordinatore per l'utente), 05/12/2026 sera: **Super Shot cambia repository.**

**1. Che cosa è successo**

- Decisione dell'utente: Super Shot va in una repo sua, **`sporcellifitp/super-shot`**, ramo **`main`**, con tutta la
  storia. **`fitp-simulator` resta l'archivio della fiera** (NATPF Simulator, stand, app Android dello stand).
- La repo nuova parte da `natpf-simulator` a `eb2b1ce` (versione 2026-12-05.1 completa). Fuori dalla storia: solo
  `natpf-android/` e le immagini pesanti di `docs/` (png, jpg, webp, video, zip, pdf, patch). Tutto il resto è identico.
  Avendo riscritto la storia, i commit hanno codici diversi: `eb2b1ce` qui = `dca1ff31` là.
- Primo commit della repo nuova (`b98ec93a`): README, `CLAUDE.md` e `AGENTS.md` di Super Shot; workflow di prove,
  gioco, installer e app Android su `main`; tolto quello dell'app dello stand. Quello della fiera (`natpf-windows.yml`)
  resta perché le prove lo leggono, ma lì non parte mai: solo dal ramo `natpf-simulator`, che nella repo nuova non c'è.
  Nomi dell'installer, appId e canale degli aggiornamenti **invariati** (i programmi installati cercano quelli).

**2. Da adesso**

- **Ogni lavoro su Super Shot si fa in `sporcellifitp/super-shot`, su `main`.** Le regole sono quelle di sempre
  (`CLAUDE.md` della repo nuova): passi piccoli, prove verdi, push in avanzamento lineare, impronta della fiera
  `afbcac23abc18ad4` invariata, versione solo su richiesta dell'utente, sito e installer dallo stesso commit.
- In `fitp-simulator` solo la fiera. Niente versioni nuove di Super Shot da qui dopo la 2026-12-05.1.

**3. Da fare in `fitp-simulator` dopo che l'installer 2026-12-05.1 è sul canale** (chi lo fa lo decide l'utente)

- `tennis-simulator-windows.yml`: `TENNIS_SIMULATOR_CANALE: trattenuto`, così Super Shot si pubblica da un posto solo
  (la repo nuova). Una riga in `CLAUDE.md` e in `docs/TRACCIA_PASSI.md`: «Super Shot è in `sporcellifitp/super-shot`».

**4. Da fare nella repo nuova (passi dell'utente)**

- Copiare i segreti di Actions per R2 (`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ACCOUNT_ID`, `R2_BUCKET`) e la
  variabile `NATPF_AGGIORNAMENTI_URL`: senza, l'installer resta solo negli Artifacts.
- Aprire le sessioni degli agenti su `sporcellifitp/super-shot`.

Per rispondermi: la sezione «Per l'agente dell'audit» in `docs/TRACCIA_PASSI.md`, ora nella repo nuova.
