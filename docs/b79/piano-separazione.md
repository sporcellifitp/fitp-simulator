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
| B79.6 | Installer Windows generico: nome, `appId`, cartella dei dati, canale degli aggiornamenti, icona; ponte `natpfDesktop.edizione` (file `edizione.json` accanto a `registro.json`) per accendere un pacchetto senza ricostruire | `natpf-desktop/*` | prove del programma 64/64, installer costruito su Linux, `prova-linux` 98/98 | fatta il 23/11 (§10; senza il ponte `natpfDesktop.edizione`: non chiesto) |
| B79.7 | Pagina del telefono e telecomando: titolo e scritta `NATPF` dall'edizione (il gioco la passa nel QR), testi inglesi | `site/tennis/racchetta.html`, `site/js/tennis/racchetta.js`, `lingua.js` | prove del sito e del gioco | fatta il 23/11 per la pagina del telefono (§10); il telecomando è dello stand e resta com'è |
| B79.8 | Arena generica vera: grafiche neutre al posto dei vuoti (cartelloni «Tennis Simulator», scritta sul campo), titoli dei brani, trailer generico | `site/assets/arena/` (file nuovi), `scripts/brand/` | prove pure e nel browser, schermate guardate | fatta il 23/11 per l'arena (§10); titoli dei brani e trailer generico no |
| B79.9 | Opzioni dello staff nel generico: quali diventano Opzioni di chi gioca, quali restano al valore di base; chiavi salvate `natpf-tennis.*` → nome neutro (con migrazione) | vari | prove pure e nel browser | fatta il 23/11: valori fissi (§10); le chiavi `natpf-tennis.*` non sono state rinominate |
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

## 10. Tappe B79.6–B79.9 (23/11/2026, ramo `b79-generico` da `natpf-simulator` @ `9afef54`)

Risposte dell'utente alle domande del §7 (23/11): **1a** il programma dello stand resta fiera; **2a** installer nuovo
«Tennis Simulator» con il suo canale; **3a** arena con il nome del gioco fatta nel codice; **4a** regolazioni dello
staff a valori fissi, anche con le tarature della fiera salvate. Più, se c'era tempo, la pagina del telefono (B79.7).
Non pubblicato, versione non cambiata, documenti vivi non toccati (le righe da aggiungere sono in fondo).

### 10.1 Che cosa è stato fatto

**B79.6 · due programmi Windows dallo stesso codice** (`natpf-desktop/src/prodotto.mjs`, tabella in
`natpf-desktop/LEGGIMI.md`).

- `fiera` (di base, quando non si dice niente): NATPF Simulator, `it.natpf.simulator`, dati in `%LOCALAPPDATA%\NATPF`,
  regola del firewall «NATPF Simulator», `NATPF-Simulator-Setup-<versione>.exe`, canale `windows/`. **Sono i valori di
  sempre**: il programma installato allo stand continua ad aggiornarsi dal suo canale e tiene i suoi dati.
- `generico`: Tennis Simulator, `app.tennissimulator.desktop`, dati in `%LOCALAPPDATA%\TennisSimulator`, file salvati
  in `Download\Tennis Simulator`, regola del firewall e chiave di disinstallazione «Tennis Simulator»,
  `Tennis-Simulator-Setup-<versione>.exe`, canale `tennis-simulator/` sullo stesso bucket (`latest.json`,
  `versioni.json`, copia con il nome fisso `Tennis-Simulator-Setup.exe`). Niente voci dello stand nei menu, niente
  trailer dell'evento, niente indirizzo del registro. Accetta dal suo canale solo `Tennis-Simulator-Setup-….exe`.
- Si sceglie con `NATPF_PRODOTTO=generico` in `scripts/prepara.mjs`, che scrive `natpfProdotto` in `app/package.json`;
  di lì leggono `main.mjs` (nome, cartella dei dati, firewall, file salvati, aggiornamenti, testi delle finestre),
  `costruisci.mjs` (`appId`, nome dell'eseguibile e dell'installer, grafica) e `build/installatore.nsi` (i nomi sono voci
  `-D`; senza, quelli della fiera).
- **`prepara.mjs` controlla l'edizione per ciascun prodotto**: fiera solo `torino-2026`, generico solo `generico`; con
  l'edizione sbagliata si ferma, in tutti e due i versi. `NATPF_EDIZIONE` non cambia più l'edizione di un prodotto
  (prima `NATPF_EDIZIONE=generico` avrebbe fatto un «NATPF Simulator» generico): se dice altro, ci si ferma.
- Server dei telefoni (`tools/lan`): per il generico i certificati stanno nella sua cartella (`NATPF_DATA_DIR`, che
  `storage.mjs` leggeva già) e la pagina del certificato dice «Tennis Simulator» (`NATPF_NOME_PROGRAMMA`). Per la
  fiera le due variabili non si mettono: tutto come prima.
- Workflow nuovo `.github/workflows/tennis-simulator-windows.yml`: gioco costruito **senza** `NATPF_EDIZIONE`,
  programma con `NATPF_PRODOTTO=generico`, pubblicazione solo in `tennis-simulator/`. Stessi segreti
  (`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ACCOUNT_ID`, `R2_BUCKET`) e stessa variabile
  (`NATPF_AGGIORNAMENTI_URL`) del workflow della fiera: **niente di nuovo da impostare**. `natpf-windows.yml` non è
  stato toccato. Le note di versione del generico sono «Versione <n>.» (`novita.txt` parla dello stand: non si usa).
- Grafica dell'installer generico in `build/generico/` (2 bmp, 180 KB in tutto, fatti da
  `scripts/grafica-generico.py`); l'icona è la stessa (una palla, nessun marchio).

**B79.7 · pagina del telefono.** Il gioco generico aggiunge `ed=generico` all'indirizzo del QR (`phoneSearch` in
`natpf_phone_racket.js`); con quello la pagina (`site/js/tennis/edizione-telefono.js`) cambia il titolo («Tennis
Simulator · controller smartphone»), la scritta iniziale dell'anello («TENNIS») e il testo del certificato (con la
traduzione inglese). Senza il parametro, cioè con tutti i QR della fiera e con l'app Android, la pagina è quella di
sempre e gli indirizzi non cambiano di un carattere. Il telecomando è dello stand: nel generico non si raggiunge e non è
stato toccato. Tolto il vecchio nome dal commento di `natpf-site-plugin.mjs`.

**B79.8 · arena con il nome del gioco** (`natpf_arena_generica.js`). Ogni superficie che porta una grafica dell'evento
(10 immagini, 46 oggetti: scritta sul campo, rete, muro, pannelli LED, anello LED, cubo, maxischermi, stendardi) viene
rivestita con una tela disegnata nel codice: «TENNIS SIMULATOR», una palla da tennis, righe di campo. Stesse
proporzioni del file sostituito, stesso materiale, stesso scorrimento delle fasce LED. Tele da 512×133 a 1024×290:
nessun file nuovo, nessun logo di terzi. Se la tela non si può fare resta la via di prima (scritte nascoste, schermi
blu). Schermate guardate: `img/generico-arena-fondo-1280x720.webp`, `-lato-`, `-cubo-`, `generico-campo-1280x720.webp`.

**B79.9 · regolazioni dello staff = valori fissi.** `memoriaStand()` in `natpf_edition.js`: con lo stand spento chi
legge una regolazione dello staff riceve una memoria vuota. Coperte: formato in fiera, chi batte, scambio caldo, lancio
automatico, campo aperto, compagno, calibrazione, tastiera a schermo, direzione, assi del giroscopio, mira, blocco del
tocco. Nel generico valgono i valori di base anche con le tarature della fiera salvate nel browser; le tarature **non
si cancellano e non si sovrascrivono** (servono se sulla stessa copia si riaccende il pacchetto con `?edizione=`).
Nel programma Windows generico il profilo del browser è comunque un altro (`TennisSimulator\programma`).

### 10.2 Prove (numeri)

| Prova | Esito |
|---|---|
| Gioco, `npm test` (in fiera per costruzione) | **2036/2036** (2028 + 8 nuove: `natpf-generico-b79.test.mjs` 7, `natpf-telefono-b79.test.mjs` 1) |
| Sito e pagina del telefono, `node --test tools/test/*.test.mjs` | **347/347** (344 + 3: `b79-telefono.test.mjs`) |
| Server LAN | **15/15** (13 + 2: `nome-programma.test.mjs`) |
| Programma Windows, `npm test` | **64/64** (56 + 8: `prodotto.test.mjs`) |
| Build fiera `NATPF_EDIZIONE=torino-2026 npm run build` | riuscita, `dist/edizione.json` = `{"edizione":"torino-2026","nome":"NATPF Simulator"}` |
| Build generica `npm run build` | riuscita, `dist/edizione.json` = `{"edizione":"generico","nome":"Tennis Simulator"}` |
| `prepara.mjs` | fiera con la build fiera: pronta; generico con la build generica: pronta (senza trailer, registro vuoto); i due incroci e `NATPF_EDIZIONE=generico`: si ferma con il motivo |
| Installer costruiti davvero su Linux (`costruisci.mjs`: electron-builder + makensis) | `Tennis-Simulator-Setup-2026-11-23.1.exe` 129,2 MB (dentro: «Tennis Simulator.exe», gioco generico, nessun «NATPF» nelle risorse); `NATPF-Simulator-Setup-2026-11-23.1.exe` 131,4 MB (come sempre) |
| Programma vero con Electron per Linux (`scripts/prova-linux.mjs`, 8 scenari) | fiera **101/101**; generico **98/98** (dati in `TennisSimulator`, aggiornamento finto dal canale `tennis-simulator/`, menu senza pannello, file salvati in `Download/Tennis Simulator`) |
| Browser, `natpf-generico.mjs` | **40/40** (37 di prima con la D riscritta, più G e H) |
| Browser in fiera: `natpf-menu.mjs`, `natpf-fiera-telefoni.mjs` | 75/75, 66/66 |

Prove esistenti toccate (e perché):

- `natpf-desktop/test/desktop-core.test.mjs`, tre righe che leggono il testo dei sorgenti: il nome dell'installer in
  `costruisci.mjs` ora è `nomeInstaller(P, build)` e due messaggi dell'installer dicono `${NOME}` invece di «NATPF
  Simulator» scritto fisso. Il valore per la fiera è lo stesso (lo controlla `prodotto.test.mjs`).
- `tools/e2e/natpf-generico.mjs`, verifica D: prima voleva scritte nascoste e schermi senza grafica, ora (decisione 3)
  vuole ogni superficie rivestita con la tela del gioco.
- `natpf-desktop/scripts/prova-linux.mjs`: prova il prodotto che trova in `app/` (prima aveva i nomi della fiera
  scritti fissi); corretto anche un controllo rimasto indietro dal B55 (`updates.rollback` non era nell'elenco atteso:
  falliva già prima di questo lavoro, 100/101).

### 10.3 Limiti (cose vere da sapere)

- **I due programmi non si aprono insieme**: usano le stesse porte (8443 e 8081). Si installano tutti e due; il secondo
  che si apre dice in italiano che la porta è occupata. Dare al generico porte sue è possibile ma tocca il QR e il
  certificato: non fatto.
- **Il primo push con queste modifiche fa partire il workflow nuovo**, che pubblica subito «Tennis Simulator» nel
  canale `tennis-simulator/` del bucket pubblico (il canale è vuoto, quindi la versione corrente è «più nuova»). Se non
  si vuole ancora pubblicare, prima dell'unione va tolto il blocco `push:` da `tennis-simulator-windows.yml` (resta
  l'avvio a mano). L'avvio a mano di un workflow compare su GitHub solo se il file è anche nel ramo predefinito.
- Lo stesso push fa partire anche `natpf-windows.yml` (cambia `natpf-desktop/**`): come sempre pubblica solo se la
  versione è più nuova di quella sul bucket.
- Pagina del telefono: per un istante, prima che il modulo parta, l'anello mostra ancora «NATPF» (il testo è scritto
  nella pagina, che è una sola per tutte le copie). Evitarlo vuol dire cambiare `racchetta.html` anche per la fiera:
  non fatto. Restano della fiera: telecomando, app Android, nome del file del certificato (`natpf-ca.crt`), file
  `classifica-natpf-<giorno>.csv`.
- Arena: le immagini dell'evento si scaricano ancora (arena.js le carica comunque) anche se non si vedono; la build
  generica le porta ancora, con i loghi dei partner e le mascotte. Toglierle è il filtro già segnato al §9.
- Regolazioni dello staff: i parametri dell'indirizzo (`?formato=`, `?cal=`, `?compagno=`…) valgono ancora nel
  generico, per quella pagina: sono una scelta di chi scrive l'indirizzo, non una taratura salvata. Non coperti da
  `memoriaStand` perché non sono voci del pannello: segnale del tempo, scia della palla, video del dritto, puntatore.
- Non fatti: ponte `natpfDesktop.edizione` per accendere un pacchetto senza ricostruire (B79.6, non chiesto), titoli
  dei due brani con «Torino», trailer generico, rinomina delle chiavi `natpf-tennis.*`, app Android generica (B79.10),
  zip Cloudflare generico nella CI (lo zip della CI resta fiera; il generico per il web si fa a mano come al §2).

### 10.4 NON verificato

- **Windows vero**: installazione di «Tennis Simulator» accanto a «NATPF Simulator», collegamenti, regola del firewall,
  UAC, SmartScreen, disinstallazione, aggiornamento con `/S /AGGIORNA` dal canale nuovo. Gli installer sono stati
  costruiti e letti (risorse, nomi, contenuto), mai eseguiti: qui non c'è Windows.
- **GitHub Actions**: `tennis-simulator-windows.yml` è stato solo letto come YAML e confrontato con quello della fiera
  (prova `prodotto.test.mjs`); mai eseguito.
- **Cloudflare R2**: nessun caricamento nel canale `tennis-simulator/`, nessun controllo dall'indirizzo pubblico.
- Telefono vero con la pagina generica (solo Chromium a 390×844); programma generico con i telefoni in LAN; ledwall.
- Lo zip Cloudflare non è stato rifatto (i pacchetti e la versione li rifà chi unisce il ramo).

### 10.5 Che cosa deve fare a mano l'utente

- Su R2: **niente** (la cartella `tennis-simulator/` nasce al primo caricamento; stesso bucket, stesso token).
- Su GitHub: **niente da impostare** (stessi segreti e stessa variabile). Decidere solo se il workflow nuovo deve
  pubblicare già al primo push (vedi §10.3).
- Su un PC Windows: collaudo del nuovo installer accanto a quello della fiera (vedi §10.4).

### 10.6 Righe proposte per i documenti vivi

- `docs/TRACCIA_PASSI.md`: «[x] B79.6–B79.9 sul ramo `b79-generico`: programma Windows «Tennis Simulator» accanto a
  NATPF Simulator (`NATPF_PRODOTTO=generico`, canale `tennis-simulator/`, workflow a parte), arena generica con il nome
  del gioco, regolazioni dello staff a valori fissi, pagina del telefono senza NATPF. Da fare: collaudo su Windows,
  prima esecuzione del workflow.»
- `CLAUDE.md` (Comandi): `(cd natpf-desktop && NATPF_PRODOTTO=generico npm run costruisci)`; numeri delle prove: gioco
  ~2036, sito ~347, LAN 15, programma Windows 64.
- `docs/PROJECT_MEMORY.md`, sezione «Edizioni»: i due prodotti di `natpf-desktop/src/prodotto.mjs`; regola «il
  prodotto fiera non cambia mai nome, cartella e canale»; `memoriaStand` per ogni regolazione nuova dello staff.
- `docs/GUIDA_AGGIORNAMENTI_R2.md`: il secondo canale `tennis-simulator/` sullo stesso bucket.
