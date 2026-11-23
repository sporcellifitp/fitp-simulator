# B79 · Separazione «modalità fiera» / gioco generico «Tennis Simulator» · piano

Richiesta dell'utente (23/11/2026): «Partiamo con la separazione modalità fiera e gioco generico Tennis Simulator».
Decisioni (domande a scelta, 23/11): **un codice, due modalità** (di base il generico «Tennis Simulator», Classici,
nessun marchio di evento; la fiera è un pacchetto che si accende); funzioni dello stand nel generico **nascoste,
riattivabili** con il pacchetto fiera. Parole del 18/11 ancora valide: mascotte solo nel programma Windows della fiera,
«Lob e Drop a fine fiera non ci saranno più… si tornerà ai Classici», prodotto «white label, brandizzabile a seconda
degli eventi».

Ramo: `b79-separazione` (da `natpf-simulator` @ `23e7660`). Niente push, niente file di versione, niente documenti vivi
(le righe da aggiungere sono al §8).

## 1. Inventario verificato nel codice (che cosa oggi è «della fiera»)

Percorsi relativi a `natpf-tennis/` salvo indicazione. Numeri di riga al commit `23e7660`.

### 1.1 Nomi e marchi dell'evento

| Dove | Cosa | File:riga |
|---|---|---|
| Titolo della pagina, descrizione | «NATPF Simulator», «il tennis 3D delle Nitto ATP Finals di Torino» | `index.html:11`, `:13`; `metadata.json:2-3`; `package.json` (description) |
| Intro | titolo `<b>NATPF</b><i>Simulator</i>`, aria-label, riga dei partner (logo Esports FITP «per le» logo Nitto ATP Finals) | `index.html:186`, `:191`, `:195` |
| Menu | marchio piccolo in alto (`.lobby-mark`), titolo grande (`.menu-brand`), riga dei partner | `index.html:394`, `:415`, `:420` |
| Cambio di pagina | fascia «NATPF Simulator» (`.wipe-mark`) | `index.html:382` |
| Altri testi | «Arena NATPF in 3D», «Smartphone come racchetta (NATPF)», «Racchetta · smartphone NATPF», «certificato NATPF» | `index.html:37`, `:134`, `:1003`, `:312`, `:643` |
| Testi nel codice | etichetta `NATPF` della tessera «Smartphone»; titolo della condivisione «NATPF Simulator · Sfida un amico» | `src/natpf/natpf_tiles.js:12`; `src/natpf/natpf_ui.js:660` |
| Loghi dell'interfaccia | `site/assets/brand/esports-fitp-neg.png`, `nitto-atp-finals-white.png` (copiati nella build perché nominati) | `scripts/natpf-site-plugin.mjs` (BRAND_REF) |
| Arena 3D | scritta TORINO dietro le linee di fondo (`torino.png`); logo sulla rete (`rete-logo.png`); muro: `nitto-atp-finals.png`, `logo-impilato.png`, `esports.png`, pannelli LED (`pannello-led.png`); maxischermi (`maxischermo.png` «It all adds up to THIS» + `esports-piccolo.png`); cubo (`pannello-led.png`, `fascia-led.png`); stendardi (`stendardo.png`) | `site/js/tennis/arena.js:246-250`, `:268-269`, `:288-299`, `:497-505`, `:526-536`; file in `site/assets/arena/` |
| Musica | titoli dei brani «Notte a Torino», «Combo Torino» (si leggono nel pulsante della musica) | `src/natpf/natpf_music.js:45`, `:531` |
| Intro video | `public/media/intro.mp4` è senza scritte né marchi; il **trailer** (10 s, fotogrammi del gioco con l'arena dell'evento e Lob e Drop) è dell'evento | `src/natpf/natpf_intro.js:41-60`, `:83-91`; `natpf-desktop/media/trailer-aad6b9311db4.mp4` |
| Voce | 47 file in `public/voce/`: punteggio e annunci in inglese, **nessun nome di evento** (comune) | `public/voce/LEGGIMI.txt` |
| Programma Windows | `productName` «NATPF Simulator», `appId` `it.natpf.simulator`, installer `NATPF-Simulator-Setup-<versione>.exe`, regola del firewall, cartella «Download › NATPF», dati in `%LOCALAPPDATA%\NATPF`, icona e immagini dell'installer | `natpf-desktop/scripts/costruisci.mjs:37-68`, `scripts/prepara.mjs:68-69`, `src/aggiornamenti.mjs:79`, `:269`, `src/desktop-core.mjs:13`, `:47`, `:291`, `src/main.mjs:28`, `build/installatore.nsi`, `build/icon.*` |
| Aggiornamenti | bucket R2 `windows/latest.json`, `windows/NATPF-Simulator-Setup.exe` | `.github/workflows/natpf-windows.yml`, `natpf-desktop/aggiornamenti.json` |
| App Android | «NATPF Racchetta», `it.natpf.racchetta`, chiave dello stand | `natpf-android/app/build.gradle:8-11`, `res/values/strings.xml:3` |
| Pagina del telefono | titolo «NATPF Simulator · controller smartphone», scritta `NATPF` nell'anello, 13 testi in `racchetta.js`; telecomando «NATPF Telecomando» | `site/tennis/racchetta.html:8`, `:168`; `site/tennis/telecomando.html:13-16`, `telecomando.webmanifest` |
| Zip Cloudflare e LAN | nomi dei file e dei comandi («AVVIA NATPF LAN.cmd», certificato «NATPF Simulator LAN») | `lan/pacchetto.mjs:53-117`, `scripts/pacchetto-cloudflare.mjs` |
| Worker | `natpf-registro`, `natpf-turn` | `cloudflare/*.js` |

### 1.2 Personaggi Lob e Drop

| Cosa | File |
|---|---|
| Scelta «Personaggi: Classici · Lob & Drop» (pagina «Pronto per la partita»; doppione nascosto nelle Opzioni), `?personaggi=`, chiave `natpf-tennis.personaggi` | `index.html:810-816`, `:577-583`; `src/natpf/natpf_personaggi.js`; `src/natpf/natpf_lobby.js:168-170`, `:483-491`, `:625` |
| Mascotte costruite nel codice e modelli 3D (`public/media/mascotte-drop.glb`, `mascotte-lob.glb`) | `src/natpf/natpf_lob_drop.js`, `natpf_mascot_models.js`, `natpf_mascot_rig.js`, `natpf_mascot_face.js` |
| Card di fine partita: GIF di Lob e Drop (`public/media/mascotte/*.webp`, solo programma Windows e server di sviluppo) | `src/natpf/natpf_mascotte.js:49` (`mascotsOn`), `src/hud_ui.js:369-373` |
| Mascotte 3D che ballano nella card (`?mascotte3d=`, chiave `natpf-tennis.mascotte3d`) | `src/natpf/natpf_card_moves.js:140` (`cardMovesOn`), `natpf_card_balli.js`, `natpf_card_passi.js` |

### 1.3 Funzioni dello stand

| Funzione | Come si apre o si accende oggi | File |
|---|---|---|
| Pannello dello stand (27 voci `data-staff`) | Ctrl+Maiusc+K; F9 e menu del programma Windows; 3 s sul marchio del menu; 3 s su ❚❚ in campo; telecomando («staff»); ritorno dai fogli | `src/natpf/natpf_kiosk.js:122-131`, `:164`, `:184`; `natpf_stand_mouse.js:93`; `natpf_remote.js:376`; `index.html:223-300` |
| Modalità fiera (telefoni fissi, pagina della fiera, «Prossimo giocatore», visitatori numerati, batte sempre il visitatore, calibrazione «Giocando (fiera)», correzione dell'anticipo B56) | voce «fiera» del pannello, `?stand=fiera`, chiave `natpf-tennis.fiera` | `src/natpf/natpf_fiera.js:23-33`, `natpf_fiera_page.js`, `natpf_fiera_sheet.js`, `natpf_new_player.js` |
| Chiosco (ritorno al menu dopo N secondi) | voce del pannello, chiave `natpf-tennis.chiosco` | `src/natpf/natpf_kiosk.js:98-103`, `:185` |
| Salvaschermo (partita dimostrativa) | di base 60 s nel programma Windows; voce del pannello | `src/natpf/natpf_screensaver.js:34-39` |
| Registro dello stand (righe di gioco verso Cloudflare) | sempre acceso; indirizzo solo nell'installer | `src/natpf/natpf_registro.js`, `natpf_ui.js:165` |
| Telecomando dello staff | foglio dal pannello; se abbinato si rimette in ascolto da solo | `src/natpf/natpf_remote.js:53`, `:86` |
| Classifica di oggi a fine partita (B65) | programma Windows e server di sviluppo | `src/natpf/natpf_classifica_fine.js:23` |
| Formato in fiera (`?formato=`), «Chi batte», scambio caldo, lancio automatico, campo aperto, compagno, calibrazione, tastiera a schermo, direzione dei colpi, assi del giroscopio, mira, cadute, blocco del tocco | voci del pannello (opzioni dello staff, ognuna con la sua chiave salvata) | `natpf_fair_format.js`, `natpf_battuta.js`, `natpf_hot_rally.js`, `natpf_duo_rules.js`, `natpf_doubles.js`, `natpf_trial_learn.js`, `natpf_tastiera.js`, `natpf_direction.js`, `natpf_gyro_axes.js`, `natpf_aim_level.js`, `natpf_cadute.js` |
| Programma Windows: aggiornamenti, firewall, certificato, monitor, menu del tasto destro | ponte `window.natpfDesktop` | `natpf-desktop/src/*`, `src/natpf/natpf_updates.js`, `natpf_stand_mouse.js:120-142` |

### 1.4 Valori di base scelti per la fiera

- «Batte sempre il visitatore», calibrazione «Giocando (fiera)», correzione dell'anticipo (B56), visitatori numerati,
  «Prossimo giocatore»: **già legati alla modalità fiera** (`ui.fiera.on`): con la modalità spenta non valgono.
- Salvaschermo 60 s, mascotte nella card, classifica di fine partita: accesi «nel programma Windows» (`natpfDesktop`),
  cioè oggi «programma Windows = fiera». Questo legame va spostato sull'edizione.
- Registro dello stand: acceso ovunque di base.
- Regole di gioco e tarature nate allo stand ma che sono del gioco (restano comuni): formato «Solo stesso schermo»,
  assi del giroscopio «Corretti», direzione «Classica», soglie dei trofei tarate sui dati di Torino, livello «Evento».

## 2. Il disegno

**Un punto solo:** `natpf-tennis/src/natpf/natpf_edition.js`. Dice quale **edizione** sta girando e dà il suo pacchetto.

- `edizioni/generico.js`: il gioco di base «Tennis Simulator» (nessun evento).
- `edizioni/torino-2026.js`: **primo pacchetto evento**, dichiarativo: nome e titolo, descrizione, partner (loghi),
  personaggi (scelta «Personaggi», mascotte nella card), arena (grafiche dell'evento sì/no), intro (trailer sì/no),
  funzioni dello stand accese, testi. Con questo pacchetto il gioco è quello di oggi, identico.
- Un pacchetto nuovo per un altro evento = un file nuovo in `edizioni/` più una riga nell'elenco di `natpf_edition.js`.

**Come si accende** (in ordine di precedenza):

1. indirizzo `?edizione=torino-2026` (o `?edizione=generico`): vale per quella pagina, non si salva. Serve per provare
   e per accendere il pacchetto su una copia generica senza ricostruirla;
2. **opzione di costruzione** `NATPF_EDIZIONE=torino-2026` (variabile d'ambiente letta da `vite.config.ts`, che la
   scrive nel gioco come costante `__NATPF_EDIZIONE__` e la applica a `index.html`: titolo e testi giusti già nel file,
   senza lampi). La build scrive anche `dist/edizione.json` con l'edizione usata;
3. niente di tutto questo: **generico**.

Nelle prove: `natpf-tennis/test/register.mjs` e `tools/e2e/th.mjs` mettono `NATPF_EDIZIONE=torino-2026` se non è già
detta, così le ~2000 prove del gioco e le prove nel browser dello stand girano «in fiera» per costruzione; le prove del
generico passano l'edizione in modo esplicito.

**Cosa resta comune:** motore, gesti, telefono-racchetta, webcam, LAN e P2P, tutorial, minigiochi, classifica, livelli
(anche «Evento»), voce, musica, trofei, Opzioni e Pausa di chi gioca (compresi «Calibra lo schermo» e la diagnostica,
che si aprono già dai menu pubblici), tarature dei colpi.

**Pacchetti pubblicati (decisione presa qui, da confermare):** il programma Windows installato allo stand si aggiorna
da `windows/latest.json`. **Non cambia niente**: i due workflow che costruiscono il gioco lo fanno con `NATPF_EDIZIONE: torino-2026`, quindi
l'installer della CI e lo zip Cloudflare della CI **restano quelli della fiera**, e `natpf-desktop/scripts/prepara.mjs`
si rifiuta di impacchettare una build che non sia l'edizione attesa (di base `torino-2026`): un installer generico non
può finire per sbaglio nel canale degli aggiornamenti della fiera. L'installer generico («Tennis Simulator», altro
nome, altra cartella dei dati, altro canale) è una costruzione **nuova accanto**, da fare dopo le risposte del §7.
Il generico si costruisce già oggi per il web: `npm run build` senza variabili, poi `pacchetto-cloudflare.mjs`.

## 3. Che cosa vede chi apre il generico

- Titolo «Tennis Simulator» (scheda del browser, intro, menu, fascia del cambio pagina, condivisione).
- Nessun marchio dell'evento né dei partner: niente riga dei partner nell'intro e nel menu; nell'arena niente TORINO,
  loghi sul muro e sulla rete, maxischermi con il motto, stendardi, pannelli LED dell'evento (muro, cubo e schermi
  restano, senza grafica); intro con il video senza marchi (niente trailer dell'evento).
- Personaggi Classici e basta: la riga «Personaggi» non c'è, `?personaggi=lobdrop` e il valore salvato non valgono,
  niente mascotte nella card di fine partita (ritratti dei tennisti).
- Niente stand: il pannello non si apre in nessun modo (tasti, F9, pressioni lunghe, telecomando); modalità fiera,
  chiosco, salvaschermo, registro, telecomando, classifica di fine partita spenti anche se sul computer erano rimasti
  salvati accesi; `?stand=fiera` non fa niente.
- Valori di base di casa: quelli di sempre con la modalità fiera spenta (calibrazione con il valore di base del gioco,
  servizio con le regole normali, nome chiesto a chi gioca, QR per collegare il telefono).

## 4. Tappe

| Tappa | Cosa | File | Prove e criterio | Stato |
|---|---|---|---|---|
| B79.1 | Modulo dell'edizione, pacchetti `generico` e `torino-2026`, opzione di costruzione, `?edizione=`, prove in fiera per costruzione | `src/natpf/natpf_edition.js`, `src/natpf/edizioni/*.js`, `scripts/edizione-plugin.mjs`, `vite.config.ts`, `test/register.mjs`, `tools/e2e/th.mjs` | prove nuove del modulo; suite intera invariata | fatta |
| B79.2 | Stand nascosto nel generico | `natpf_kiosk.js`, `natpf_fiera.js`, `natpf_screensaver.js`, `natpf_remote.js`, `natpf_fiera_sheet.js`, `natpf_stand_mouse.js`, `natpf_classifica_fine.js`, `natpf_ui.js` | prove pure + `natpf-generico.mjs` (nessuna via apre il pannello); con il pacchetto: suite e prove nel browser come prima | fatta |
| B79.3 | Personaggi: generico = Classici | `natpf_personaggi.js`, `natpf_mascotte.js`, `natpf_card_moves.js`, `natpf-ui.css` | prove pure + browser | fatta |
| B79.4 | Testi e titoli; partner; arena senza grafiche dell'evento; intro senza trailer | `index.html` (segnaposto `data-ed`), `natpf_edition.js` (applica), `natpf_arena.js`, `natpf_intro.js`, `natpf_tiles.js`, `natpf_ui.js`, `site/js/tennis/arena.js` (una riga: nome sulle grafiche) | prove pure sull'HTML delle due edizioni; schermate a 1280×720 e 1920×1080 guardate | fatta |
| B79.5 | Costruzione: workflow con `NATPF_EDIZIONE`, guardia in `prepara.mjs`, `dist/edizione.json` | `.github/workflows/natpf-*.yml`, `natpf-desktop/scripts/prepara.mjs` | prove del programma Windows 56/56; build delle due edizioni | fatta (workflow non eseguiti: si vedono solo su GitHub) |
| B79.6 | Installer Windows generico: nome, `appId`, cartella dei dati, canale degli aggiornamenti, icona; ponte `natpfDesktop.edizione` (file `edizione.json` accanto a `registro.json`) per accendere un pacchetto senza ricostruire | `natpf-desktop/*` | aspetta le domande 1 e 2 | da fare |
| B79.7 | Pagina del telefono e telecomando: titolo e scritta `NATPF` dall'edizione (il gioco la passa nel QR), testi inglesi | `site/tennis/racchetta.html`, `site/js/tennis/racchetta.js`, `lingua.js` | dopo il B78 (stessa cartella); prove del sito | da fare |
| B79.8 | Arena generica vera: grafiche neutre al posto dei vuoti (cartelloni «Tennis Simulator», scritta sul campo), titoli dei brani, trailer generico | `site/assets/arena/` (file nuovi), `scripts/brand/` | aspetta la domanda 3 | da fare |
| B79.9 | Opzioni dello staff nel generico: quali diventano Opzioni di chi gioca, quali restano al valore di base; chiavi salvate `natpf-tennis.*` → nome neutro (con migrazione) | vari | aspetta la domanda 4 | da fare |
| B79.10 | App Android generica (nome, `applicationId`, chiave) | `natpf-android/` | solo se serve fuori dalla fiera | da decidere |

## 5. Rischi

- **Aggiornamento automatico**: cambiare `productName`/`appId`/nome dell'installer rompe l'aggiornamento dal gioco
  (il programma cerca `NATPF-Simulator-Setup-*.exe`) e cambia la cartella dei dati (`%LOCALAPPDATA%\NATPF`: abbinamenti
  dei telefoni, certificato, classifica). Per questo l'installer generico è un prodotto nuovo accanto, non un
  aggiornamento di quello della fiera.
- **Chiavi salvate**: un computer che ha usato la fiera e poi apre il generico dallo stesso indirizzo conserva le
  opzioni dello staff salvate (mira, direzione, formato…): nel generico non c'è il pannello per cambiarle. Quelle che
  accendono funzioni dello stand sono ignorate (B79.2); le tarature restano (B79.9).
- **Due vie per i testi** (build e pagina): la stessa funzione applica il pacchetto all'HTML nella build e al documento
  all'avvio; una prova controlla che diano lo stesso risultato.
- **Arena**: nel generico muro, cubo e maxischermi restano senza grafica (superfici scure): corretto ma spoglio finché
  non arrivano le grafiche neutre (B79.8).
- **Fusione con il B78**: toccato `site/js/tennis/arena.js` per una riga sola; nessun altro file di `site/`.

## 6. Come si prova

```sh
# fiera (come oggi): le prove la accendono da sole
(cd natpf-tennis && npm test && NATPF_EDIZIONE=torino-2026 npm run build)
CHROMIUM_PATH=/opt/pw-browsers/chromium node tools/e2e/natpf-menu.mjs
# generico
(cd natpf-tennis && npm run dev)            # http://localhost:3000  → «Tennis Simulator»
#   http://localhost:3000/?edizione=torino-2026   → la fiera, sulla stessa copia
CHROMIUM_PATH=/opt/pw-browsers/chromium node tools/e2e/natpf-generico.mjs
```

## 7. Domande per l'utente (a scelta; la prima opzione è quella consigliata)

1. **Programma Windows già installato allo stand: che cosa riceve con il prossimo aggiornamento?**
   a) *Resta la fiera* (consigliata): il canale di oggi continua a dare «NATPF Simulator» con il pacchetto di Torino;
   il generico esce come installer nuovo, con il suo canale. Niente si rompe.
   b) Diventa generico: lo stesso programma, alla prossima versione, si apre come «Tennis Simulator» (nome della
   finestra e del gioco), ma l'installer, la cartella dei dati e l'icona restano «NATPF».
2. **Nomi dell'installer generico.**
   a) *«Tennis Simulator»* (consigliata): `Tennis-Simulator-Setup-<versione>.exe`, `appId` nuovo, dati in
   `%LOCALAPPDATA%\TennisSimulator`, canale `windows-generico/` sul bucket: convive con quello della fiera sullo stesso PC.
   b) «FITP Simulator» (il nome del 18/11): stesso schema con quel nome, e il marchio FITP nel generico.
   c) Nessun installer generico per ora: solo il web.
3. **Arena del generico.**
   a) *Neutra con il nome del gioco* (consigliata): cartelloni e maxischermi con «Tennis Simulator» fatti nel codice,
   nessun logo di terzi; il logo Esports FITP solo nei pacchetti evento che lo chiedono.
   b) Spoglia come ora (superfici senza grafica).
   c) Con il marchio Esports FITP di base (cartelloni e riga «Un progetto Esports FITP»).
4. **Opzioni dello staff nel generico** (formato, chi batte, direzione, assi, mira, compagno, cadute…).
   a) *Valori di base fissi, niente da scegliere* (consigliata): chi gioca a casa non le vede; restano nel pacchetto fiera.
   b) Le più utili nelle Opzioni di chi gioca (formato della partita, compagno, scambio caldo).
   c) Tutte in una pagina «Avanzate» delle Opzioni.

Non chiesto ma da sapere: la voce resta la stessa (inglese, nessun nome di evento); l'app Android «NATPF Racchetta»
resta della fiera (il generico usa il browser del telefono).

## 8. Righe proposte per i documenti vivi (da aggiungere a mano: qui non sono stati toccati)

- `docs/TRACCIA_PASSI.md`, sezione del 23/11: «[x] B79 tappe 1–5 sul ramo `b79-separazione` (non unito, non pubblicato):
  edizione in `natpf_edition.js`, di base generico «Tennis Simulator», fiera = pacchetto `torino-2026`
  (`NATPF_EDIZIONE` nella build, `?edizione=` nell'indirizzo); CI e installer restano fiera. Aspetta 4 risposte
  (`docs/b79/piano-separazione.md` §7).»
- `docs/PIANO_LAVORI.md` §4 (registro dei blocchi): riga B79 con le tappe del §4 di questo documento.
- `docs/PROJECT_MEMORY.md`: sezione «Edizioni»: un punto solo (`natpf_edition.js`), pacchetti in `edizioni/`, come si
  accende, regola «un pacchetto non cambia il gioco, solo marchio, personaggi e stand», prove in fiera per costruzione.
- `docs/PRODOTTI_FIERA_E_ONLINE.md`: §1 colonna ONLINE → «generico (Tennis Simulator)»; §3 riga «23/11 · Separazione
  fiera / generico (B79) · ENTRAMBE · tappe 1–5 fatte»; §4.1 rimando a questo piano.
- `CLAUDE.md` (Comandi): `NATPF_EDIZIONE=torino-2026 npm run build` per la fiera; `node tools/e2e/natpf-generico.mjs`.

## 9. Che cosa è stato fatto e come è stato provato (23/11/2026)

Tappe B79.1–B79.5 fatte sul ramo `b79-separazione` (5 commit dopo `23e7660`). Non fatte: B79.6–B79.10 (aspettano il §7).

**Fiera identica: come è stato dimostrato**

- `index.html` con il pacchetto di Torino confrontato con quello di `23e7660` (tolti gli attributi `data-ed*`): le sole
  differenze sono il commento del B79, due `<span>` attorno a «NATPF» (fascia del cambio pagina) e a «certificato
  NATPF», e le tre righe che applicano l'edizione all'avvio. Titolo, descrizione, etichette e riga dei partner uguali
  carattere per carattere (c'è anche una prova: `test/natpf-edizione.test.mjs`).
- Suite del gioco con il pacchetto acceso: **2028/2028** (le 2020 di prima più 8 nuove; una sola prova ritoccata,
  `mediapipe-simd.test.mjs`: i loghi dei partner ora sono nominati nel pacchetto e non in `index.html`). Sito 350/350,
  LAN 13/13, programma Windows 56/56. Build delle due edizioni riuscita; `prepara.mjs` passa con la build della fiera
  («app/ pronta: NATPF 2026-11-22.1») e si ferma con quella generica.
- Prove nel browser con il pacchetto (Chromium, porte 3440–3457): natpf-menu 75/75, natpf-fiera-telefoni 66/66,
  natpf-stesso-schermo-b20 52/52, natpf-fine-partita 68/68, natpf-lob-drop 137/137, natpf-training-flow **17/21**: le
  4 verifiche fallite (secondo gesto della calibrazione mai chiesto) falliscono uguali sulla copia di `23e7660`
  (stessa prova, stesso 17/21): difetto di prima, non del B79.
- Generico: `tools/e2e/natpf-generico.mjs` 34/34 (titolo, nessun testo né file dell'evento, stand irraggiungibile da
  tasti, F9, pressioni lunghe e comandi anche con i valori della fiera salvati, solo Classici, arena e intro senza
  marchi, partita giocata fino alla fine, e la stessa copia con `?edizione=torino-2026` di nuovo fiera). Schermate
  guardate a 1280×720 e 1920×1080: `docs/b79/img/generico-*.webp` (intro, menu, «Con cosa giochi», «Pronto per la
  partita», campo, fine partita) e `fiera-da-indirizzo-*.webp`.
- Zip Cloudflare dalla build generica: riuscito (147 file); non pubblicato.

**Limiti di questa tappa (cose vere da sapere)**

- Nel generico restano, perché comuni o non ancora decise: il livello che si chiama «Evento», i titoli di due brani
  («Notte a Torino», «Combo Torino», si leggono solo nel pulsante della musica dell'HUD del motore), la tastiera a
  schermo, «Calibra lo schermo», la diagnostica (Maiusc+D e Pausa: nei suoi testi nomina il pannello dello stand), il
  blocco del tocco del telefono in partita, il formato «Solo stesso schermo» e le altre tarature dello staff ai valori
  di base o salvati (B79.9). La pagina del telefono dice ancora «NATPF» (B79.7).
- La build generica porta ancora i due loghi dei partner (352 KB, `dist/natpf/assets/brand/`, nominati nel pacchetto) e
  le cartelle delle mascotte e delle grafiche dell'arena: non si vedono e non si scaricano (provato), ma i file ci
  sono. Toglierli dal pacchetto generico è un filtro in `natpf-site-plugin.mjs` / `pacchetto-cloudflare.mjs` (B79.8).
- `?edizione=torino-2026` accende la fiera su qualunque copia: è voluto («riattivabili»), ma chi conosce l'indirizzo
  la accende. Se non deve essere possibile su una copia pubblica, la build generica può ignorare il parametro (una riga
  in `natpf_edition.js`): da decidere con la domanda 1.
- I documenti e i nomi interni (`natpf-*`, chiavi `natpf-tennis.*`, variabili `NATPF_*`) non sono stati rinominati.

**Non verificato**: programma Windows vero e installer (solo `prepara.mjs` e le 56 prove su Linux); i workflow su
GitHub (modificati, mai eseguiti); telefono vero; pubblicazione su Cloudflare; app Android (non toccata); ledwall.
