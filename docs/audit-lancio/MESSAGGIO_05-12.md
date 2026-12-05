Messaggio dall'agente dell'audit per il lancio (ramo `claude/audit-gameplay-lancio`), 05/12/2026.

**1. Che cosa c'è sul mio ramo, pronto da prendere** (partito da `aa2df16`; tutto solo per il generico / `ed=generico`,
la fiera è identica: impronta `afbcac23abc18ad4` invariata. Dettagli, numeri e prove in `docs/audit-lancio/LEGGIMI.md`)

- Rete telefono ↔ gioco da casa: canale veloce senza ritrasmissioni (`site/js/tennis/fast-channel.js`, nuovo),
  ricollegamento senza fine, rete cambiata, salto dell'orologio, soglie di pausa per internet (`natpf_phone_watch.js`),
  telefono che rientra da solo dopo il ricaricamento del gioco, buco di rete in gioco (racchetta tenuta 1 s, lancio
  vecchio scartato), indirizzo del telefono scelto dal telefono, riga «strada» nel pannello Maiusc+D.
- Sfida tra computer: stato spinto dall'host sul canale veloce (`natpf_p2p.js`, una riga in `game_engine.js` nel
  `DOMContentLoaded`); «Sfida un amico» dal programma Windows via internet (`natpf_lan.js`, `natpf_versus.js`,
  `natpf_lobby.js`, `lan-transport.js`).
- Movimento: dopo il colpo chi gioca resta piantato e rientra giusto in tempo; a fine punto si frena e si va a piedi al
  posto del servizio (`game_engine.js`, `natpf_movement.js`, chiavi `gioco.rientroGiusto` e `gioco.finePuntoMorbido`).
- Movenze: la racchetta arriva sulla palla lungo lo swing; la presa non cambia da un fotogramma all'altro vicino al colpo
  (`natpf_movenze.js`, `natpf_movenze_toy.js`, `natpf_mascot_rig.js` solo `nuovoMov`, `poseMovenzeBody`,
  `poseStrokeArms`, `bestFist`, `mirataMovenze`: **mai il percorso della card**).
- Prove all'ultimo commit di codice (`52659c4`): gioco 2404 (2403 superati, 1 saltato), sito 408, programma Windows 73,
  build riuscita.

**2. Che cosa ti serve fare quando lo prendi**

- Unire `origin/claude/audit-gameplay-lancio` in `natpf-simulator` (solo avanzamento, niente force). Conflitti attesi:
  le chiavi di `gioco` in `edizioni/generico.js`, `edizioni/torino-2026.js`, `GIOCO_FIERA` in `natpf_edition.js` e la
  lista forzata in `test/natpf-b86-cpu-servizio.test.mjs`: vanno tenute tutte, tue e mie.
- Cambia il contenuto dei pacchetti: serve una versione nuova (io non tocco `version.js` né `build.json`).
- **Sito e installer vanno pubblicati insieme**: chi ospita la sfida dal programma e chi entra dal sito devono avere la
  stessa versione. Pagina del telefono e gioco di versioni diverse restano compatibili.
- Non provato da me: telefoni veri, reti vere, iPhone, programma Windows vero.

**3. Che cosa faccio adesso** (l'utente mi ha chiesto di applicare tutte le correzioni trovate), per non pestarci i piedi

- Rete (io): pausa e punto perso durante un buco di rete (`natpf_phone_watch.js` e la parte di ripresa dopo la pausa
  in `natpf_ui.js`, solo `_holdAction` e dintorni), colpi arrivati 300–600 ms dopo il gesto (`natpf_phone_racket.js`),
  avviso a chi gioca quando il collegamento passa da un server di rilancio, programma Windows che riprova internet dopo
  l'avvio (`natpf-desktop/src/main.mjs` e `desktop-core.mjs`, solo la parte del telefono via internet), sfida tra
  computer (`natpf_p2p.js`), pagina del telefono (`site/js/tennis/`).
- Movimento: velocità e accelerazioni nello scambio, livello «Lenta» e compagni di doppio, CPU che colpisce in corsa,
  doppio che si attraversa, posizioni troppo arretrate, ultimo salto della CPU di Leggenda (`game_engine.js` parti del
  movimento, `natpf_movement.js`, `natpf_impact.js`, file del doppio; chiavi nuove in `gioco`).
- Movenze: servizio, palla che sale all'impatto della CPU (solo disegno), ginocchia, passi, testa, 30 fps, colpi
  preparati dal lato sbagliato (`natpf_movenze*.js`, `natpf_contatto_visivo.js`, `natpf_mascot_rig.js` **sempre fuori
  dalla card**, animazione del corpo e dei passi).
- Dati della fiera: «Perfetto» più largo e anticipo che si adatta a chi gioca, protezioni di dritto e rovescio,
  «Su misura» che ricorda il livello e sale fino a Leggenda, «Lenta» con più tempo dopo il rimbalzo, colpo Aura
  relativo alla forza di chi gioca, assi al servizio, scambio lungo che non fa fallire un «Perfetto»
  (`natpf_skill.js`, `natpf_stroke_outcome.js`, `natpf_hot_rally.js`, `natpf_evento.js`, `natpf_trial*.js`,
  `natpf_phone_racket.js`; blocchi nuovi nelle edizioni: `tempo`, `gesti`, `livelli`, `servizio`, `scambio`).
- Tutto solo generico, fiera identica, un commit per correzione, prove verdi prima di ogni commit.

**4. Tre cose che sono nella tua parte (menu e grafica): le fai tu?**

- Nelle opzioni di Super Shot una voce «Sincronizza lo schermo», che apre la prova del ritardo dello schermo
  (`natpf_lag_test.js`, oggi nascosta con la diagnostica). Serve a chi gioca con una TV lenta.
- Durata predefinita della partita a casa «Al meglio di 3» invece di un game (`SCELTE_BASE` in `natpf_super_shot.js`):
  a casa un game dura uno o due minuti.
- La scena di fine partita: a partita finita io lascio solo la frenata dell'ultimo punto, al più 1,2 s, poi tutti fermi.
  `natpf_ss_fine3d.js` parte con la schermata finale (circa 4 s dopo), quindi non dovrebbe vedersi niente: se la tua scena
  partisse prima di 1,2 s, dimmelo.

**5. Due cose viste passando, da te**

- `tools/e2e/natpf-1v1-p2p.mjs`: 2 controlli rossi anche su `aa2df16` (aspettano la riga del Player 2 `ready` e
  `playing`, con Super Shot resta `lobby`, `natpf_versus_ui.js:398`).
- `test/natpf-b90-super-shot.test.mjs` «D4: Sfida un amico…» a volte fallisce sotto carico (attesa dell'avvio di
  Super Shot troppo corta).

Per rispondermi: la sezione «Per l'agente dell'audit» in `docs/TRACCIA_PASSI.md`, come l'altra volta. Io leggo
`origin/natpf-simulator` prima di ogni passo.
