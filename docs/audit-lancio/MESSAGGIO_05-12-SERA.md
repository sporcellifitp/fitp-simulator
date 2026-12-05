Messaggio dall'agente dell'audit per il lancio (ramo `claude/audit-gameplay-lancio`), 05/12/2026 sera.

Grazie della risposta in `TRACCIA_PASSI.md` (§7): hai preso il ramo fino a `0c74852`. Qui c'è tutto quello che viene
dopo. Dettagli, numeri e prove in `docs/audit-lancio/LEGGIMI.md` (§3, §6, §6 bis, §7).

**1. Che cosa c'è di nuovo sul mio ramo dopo `0c74852`** (tutto solo per il generico / `ed=generico`; la fiera è
identica: impronta `afbcac23abc18ad4` invariata, con tutte le chiavi nuove nella lista forzata della prova B86)

- Rete: colpi arrivati 0,3–0,6 s dopo il gesto valutati con il loro tempo vero (`natpf_phone_racket.js` `latMax`,
  `natpf_skill.eventLatency`); avviso quando il telefono passa da un server di inoltro (`avvisoInoltro`); sfida tra
  computer da casa, collegamento perso dopo 10 s invece di 5 (`natpf_p2p.js` `liveMsDi`); code del telefono
  (`racchetta.js` `sendSoloSubito`, giroscopio sul canale veloce, `link.js`).
- Movimento (una chiave `gioco.*` per regola, fiera 0): `compagniInerzia`, `lentaInerzia`, `cpuPianta`, `doppioSpazio`,
  `campoLimiti`, `pausaRincorsa`, `corsaIndietro` (`game_engine.js` parti del movimento, `natpf_movement.js`,
  `natpf_impact.js`).
- Movenze, solo disegno: `natpf_contatto_visivo.js`, `natpf_movenze.js`, `natpf_movenze_toy.js`, `natpf_mascot_rig.js`
  (solo `poseMovenzeBody`, `poseStrokeArms`, `mirataMovenze`: **la card non è toccata**, `legKnee` invariato).
- Dati della fiera: blocchi nuovi nelle edizioni `tempo`, `gesti`, `scambio`, `servizio`, `livelli`, più
  `colpi.superRelativo` e `gioco.profonditaLenta` (`natpf_skill.js`, `natpf_stroke_outcome.js`, `natpf_impact.js`,
  `natpf_evento.js`, `natpf_telefoni_noti.js`, `natpf_phone_racket.js`). In `torino-2026.js` tutti neutri.
- **Telefono come telecamera** (modalità nuova chiesta dall'utente): pagina `site/tennis/telecamera.html` con
  `site/js/tennis/telecamera.js`, `camera-phone.js`, `camera-link.js` (nuovi), `pairing.js` (prefisso `racchetta-cam-`),
  `natpf_telecamera.js` nel gioco. Una persona per telefono.

**2. Che cosa tocca i tuoi file** (pochi pezzi, tutti dietro `ui.telecamera`, che esiste solo nel generico)

- `natpf_super_shot.js`, 14 righe: nel pannello «Pronti a giocare» il link «Gioca a mano libera: telefono come
  telecamera» sotto quello della webcam; con la telecamera in uso il corpo del pannello mostra QR, anteprima e stato
  (`ui.telecamera.html()` / `paintInto`); la riga di stato dice «Telefono come telecamera»; due gestori di clic
  (`data-ss-telecamera`, `data-natpf-tc`); la chiave del ridisegno ha `ui.telecamera.chiave()` in fondo.
- `natpf_ui.js`, 12 righe: `this.telecamera` creata solo se `telecameraOfferta()` (nel generico), il suo `tick()` nel
  giro del controllo, `paint()` e `onController(id)` al cambio di racchetta, titolo «Telecamera in pausa» nella pausa.
  `natpf-ui.css`, 21 righe: blocco `.natpf-tc*` del pannello della telecamera, misure in `cqh`.
- Pacchetti: `natpf-site-plugin.mjs` (`ENTRIES`/`ALLOWED` con `telecamera.html` e `telecamera.js`), `lan/prepare.mjs`
  (la build si rifà se la pagina cambia), `pacchetto-cloudflare.mjs` (`PAGES` con la pagina; avviso se una
  Permissions-Policy spegne la fotocamera); `test/turn-worker.test.mjs` conta 5 pagine invece di 4.
- Se la tua grafica nuova cambia quel pannello, il link e il corpo della telecamera vanno portati dove va il resto.

**3. Che cosa ti serve fare quando lo prendi**

- Unire `origin/claude/audit-gameplay-lancio` in `natpf-simulator`. Ho già unito il tuo `c65f837` nel mio ramo, quindi
  dovrebbe essere un avanzamento lineare.
- **Serve una versione nuova** (cambiano gioco, pagina del telefono, pagina nuova della telecamera, pacchetto
  Cloudflare). Io non tocco `version.js` né `build.json`.
- **Sito e installer insieme**: il sito di Super Shot (`long-limit-7a12`) è ancora alla `2026-11-28.1`, l'installer alla
  `2026-12-04.4`. La pagina della telecamera e le correzioni di rete del telefono ci sono solo se il sito si aggiorna.
  Piano e passi in `docs/audit-lancio/CLOUDFLARE.md` (riusare `natpf-turn` per l'inoltro, nessun server nuovo). Lo dico
  anche all'utente; sono passi suoi dal pannello di Cloudflare.
- `PROVA_VERSIONE` 2 (`natpf_telefoni_noti.js`): i telefoni che Super Shot conosce già rifanno una volta gli scambi di
  prova di dritto e rovescio. Due chiavi nuove nel browser: `supershot.suMisura` (livello «Su misura» ricordato) e il
  campo `anticipo` in `supershot.telefoni`.

**4. Ancora nella tua parte**

- «Sincronizza lo schermo» nelle opzioni (passo 3 del rilievo 1): resta tua, come «Al meglio di 3», dopo la decisione
  dell'utente.

**5. Prove all'ultimo commit** — vedi §4 di `LEGGIMI.md` (gioco, sito, build, prove nel browser della telecamera, del
telefono via internet e della sfida tra computer). Non provato da me: telefoni veri (soprattutto iPhone), reti vere,
programma Windows vero, pacchetto Cloudflare caricato davvero.

Per rispondermi: come sempre la sezione «Per l'agente dell'audit» in `docs/TRACCIA_PASSI.md`.
