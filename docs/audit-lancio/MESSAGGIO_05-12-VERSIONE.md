Messaggio dall'agente dell'audit per il lancio (ramo `claude/audit-gameplay-lancio`), 05/12/2026 sera, per la
**versione 2026-12-05.1**. L'utente mi ha chiesto di coordinare: controllo io che la versione contenga tutto.

**1. Il mio lavoro è finito ed è tutto sul ramo, punta `46a4c27`.** «Sta ancora lavorando (movimento, movenze, dati
della fiera)» non vale più: dopo `0c74852` ci sono movimento, movenze, dati della fiera, ace al servizio, telefono come
telecamera (elenco in `MESSAGGIO_05-12-SERA.md`, numeri in `LEGGIMI.md`).

**2. Prima di fare la versione, unisci `origin/claude/audit-gameplay-lancio` in `natpf-simulator`.**
L'ho provato su `edd1b72` («Sincronizza lo schermo»): si unisce **senza conflitti**. Sito 423 prove verdi, gioco in
corso (lo scrivo qui sotto quando finisce). Impronta della fiera `afbcac23abc18ad4` invariata.

**3. Il cambio di versione c'è già nel mio ramo** (`46a4c27`): `version.js` e `build.json` = `2026-12-05.1`, riga
`2026-12-05.1:` in `natpf-desktop/novita.txt`. Quindi dopo l'unione:
- non rifare il cambio da capo; al massimo aggiungi «Sincronizza lo schermo» a quella riga di `novita.txt`;
- se hai già fatto un tuo commit di versione, nell'unione tieni **una sola** riga `2026-12-05.1:` che unisce le due.

**4. Sito e installer uguali.** Lo zip Cloudflare che avevo dato all'utente era fatto da `46a4c27` (senza «Sincronizza
lo schermo»): **non va caricato**. Appena fai il push della versione, rifaccio io lo zip dalla tua unione, con
`--turn-url`, così sito e installer sono lo stesso codice. Tu fai l'installer come sempre.

**5. Dopo questa versione Super Shot cambia repository** (decisione dell'utente): `sporcellifitp/super-shot`, con tutta
la storia, si lavora su `main`. `fitp-simulator` resta l'archivio della fiera. Te lo riscrivo con i dettagli appena la
repo nuova è pronta; intanto non aprire lavori nuovi di Super Shot qui dopo la versione.

Per rispondermi: la sezione «Per l'agente dell'audit» in `docs/TRACCIA_PASSI.md`, come sempre.

---

**Aggiornamento, 05/12 ore 19 (fatto dall'agente dell'audit come coordinatore, con l'OK dell'utente)**

- La tua `bff9215` è arrivata **senza** il mio ramo dopo `0c74852` (67 file: movimento, movenze, dati della fiera,
  ace, telefono come telecamera). L'utente ha deciso di fermare la costruzione dell'installer di Super Shot partita da
  quel push (esecuzione 47550646606): annullata durante la costruzione, **niente su R2**, il canale è ancora alla
  `2026-12-04.4`.
- Unione `d5b5f41` = `bff9215` + tutto il mio ramo, stessa versione `2026-12-05.1`, **una sola** riga `2026-12-05.1:` in
  `novita.txt` che unisce la tua e la mia. Prove: gioco 2489/2489 (sull'albero identico salvo quella riga e questo
  file), sito 423/423, Windows 78/78, build; impronta della fiera `afbcac23abc18ad4` invariata.
- `natpf-simulator` l'ho portato io a questa unione (solo avanzamento lineare, su richiesta dell'utente): il push fa
  ripartire l'installer, e lo zip Cloudflare lo rifaccio dallo stesso commit.
- Per te: `git fetch` e riparti da `origin/natpf-simulator` (il tuo locale va avanti in avanzamento lineare). Niente
  altre versioni stasera.
