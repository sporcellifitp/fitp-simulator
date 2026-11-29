# B93 · Prototipo del menu «Minimal premium» di Super Shot (29/11/2026)

Prodotto: **ONLINE** (Super Shot, edizione generica). La fiera non cambia: il prototipo si accende solo nel generico e solo
con `?menu=premium` nell'indirizzo. Senza quella chiave Super Shot è quello di prima.

## Da dove viene

- **Stile**: concept art «7 · Minimal premium» scelta dall'utente il 29/11 (B92, GPT Image 2.6, progetto Higgsfield «Super
  Shot · brand identity», cartella «Menu · scelti»). Campo vero di giorno, vetro bianco smerigliato, un solo accento
  verde-giallo, personaggi 3D. La posizione del menu (in basso, a sinistra, a destra) non era ancora decisa.
- **Idee prese dalla galleria MagpUI** (connettore collegato dall'utente il 29/11), tutte e quattro scelte dall'utente. Si
  rifanno in JavaScript e CSS senza librerie nuove, perché il gioco non usa React; dei pezzi si prende solo l'idea del
  movimento:

| Idea | Pezzo di MagpUI | Nel gioco |
|---|---|---|
| 1 · Pallina che salta | «Navbar with a peeking mascot» (21st.dev, Jatin Yadav) | Una pallina da tennis sta sul bordo della voce a fuoco o sotto il mouse; cambiando voce ci salta sopra in un arco (380 ms, schiacciamento all'arrivo); ferma, respira piano |
| 2 · Menu che si apre | «Vertical Pill Scrubber Menu» (@seanaiux) | Di base solo campo, personaggi, «GIOCA» e il telefono. Le altre voci (In due qui, Sfida un amico, Allenamento, Minigiochi, Classifiche, Spogliatoio, Opzioni) stanno in una striscia di vetro a sinistra con le sole icone; passandoci sopra o con il fuoco diventa una scheda con voci numerate, nome e riga sotto, e in fondo «Hai ricevuto un codice?». Passando su una voce la telecamera mostra un'anteprima nella scena (per esempio Classifiche: il pubblico; Spogliatoio: il tuo giocatore da vicino) |
| 3 · Luce che segue l'ora | «Editorial Portfolio That Follows the Clock» (Codrops) | Dalle 7 alle 18 «giorno»: vetro chiaro, verde-giallo, campo in terra rossa (circolo mediterraneo). Dalle 18 alle 7 «sera»: vetro scuro, oro (come la concept «4 · Serata di gala»), campo in cemento sotto i fari. Il campo segue l'ora finché chi gioca non ne sceglie uno dalle regole della partita |
| 4 · Ingresso in campo | «Portfolio cube flip into case study» | I personaggi restano fermi sul campo e tra le schermate (menu, Chi gioca, Pronti, Spogliatoio) si muove solo la telecamera (900 ms). Scegliendo la durata la telecamera scivola dall'inquadratura del menu a quella del gioco (1,3 s), senza la fascia «Si gioca» che copriva il cambio |

## Come si prova

- `npm run dev` in `natpf-tennis`, poi `http://localhost:3000/?menu=premium`.
- `&ora=giorno` o `&ora=sera` impone la fascia; `&movimento=1` o `0` impone il movimento; `&movimento=lento` rallenta tutti i
  movimenti di 6 volte (solo per vederli o registrarli dove il disegno è lentissimo); `&intro=0` salta l'intro.
- Tastiera: frecce per spostarsi (dal «Gioca» la freccia a sinistra entra nel menu), Invio, Esc chiude il menu.

## File

- `natpf-tennis/src/natpf/natpf_ss_premium.js`: funzioni pure (stile, fascia oraria, campo dell'ora, voci e icone, pose
  della telecamera e anteprime, movimento consentito, curva, salto della pallina).
- `natpf-tennis/src/natpf/natpf_ingresso.js`: ingresso in campo sulla telecamera.
- `natpf-tennis/src/game_engine.js`: due chiamate facoltative (`this.natpfIngresso?.parti?.(…)` all'uscita dal menu,
  `this.natpfIngresso?.applica?.(…)` prima del disegno). Solo Super Shot premium mette `engine.natpfIngresso`.
- `natpf-tennis/src/natpf/natpf_super_shot.js`: struttura e comportamento del premium (tutto sotto `if (premium)`).
- `natpf-tennis/src/natpf/natpf_ui.js`: `wipe()` salta la fascia solo con il premium e il movimento.
- `natpf-tennis/natpf-super-shot-premium.css` (collegato da `index.html`): ogni regola è sotto `.ss-premium` o riguarda
  gli elementi nuovi `ssp-*`, che esistono solo nel premium (la prova lo controlla).
- Prova: `natpf-tennis/test/natpf-b93-premium.test.mjs` (10 test).

## Scelte e limiti

- **Movimento** (telecamera, anteprime, salto della pallina, ingresso in campo, vetro sfocato) solo con grafica Alta o Media
  e senza «riduci movimento». Con grafica Bassa (anche il disegno in software senza scheda video, dove un fotogramma del
  campo costa fino a un secondo) le inquadrature cambiano di colpo, le anteprime non ci sono, la fascia «Si gioca» resta e
  il vetro è pieno, senza sfocatura.
- Entrando nel menu premium (e quando ricompaiono a menu aperto) si spengono gli effetti rimasti fermi nella scena: stelline
  dei colpi, aura, stelline e gocce delle emozioni dei personaggi; la palla va sotto il campo. Con l'inquadratura larga si
  vedevano a mezz'aria. Al primo colpo il gioco li riaccende come sempre. Con il menu premium in vista si spegne anche il
  pallino «chi serve» del tabellone, che si vedeva accanto al logo anche con il tabellone nascosto (c'era già prima).
- Ingresso in campo: il volo si conta dal primo fotogramma del gioco disegnato e le schermate si tolgono nell'istante in cui
  il menu esce di vista (prima restavano fino al controllo successivo, ogni 250 ms, e coprivano il volo). Senza scheda video
  il primo fotogramma della partita costa circa 1,7 s e ognuno dopo quasi 2 s: lì il volo vero non si vede (nel video
  dimostrativo è rallentato 6 volte con `&movimento=lento`).
- Le pagine della lobby (Classifiche, Minigiochi, Opzioni, Collega) e la fine partita **non** sono ancora nello stile
  premium: restano quelle scure di Super Shot.
- Schermi verticali e quadrati: la striscia diventa una fila di icone in basso. Provato solo nel codice, non nel browser.
- Prove nel browser solo con Chromium senza scheda video (SwiftShader): la fluidità vera va vista su un PC con scheda video.
- Visto nelle prove e **non toccato** (c'era già prima): in sviluppo (`npm run dev`) il menu mostra i personaggi 3D (Fulmine,
  Aura) ma in partita il tabellone dice LEO · OMAR. Da controllare nel programma Windows, dove i personaggi 3D sono accesi.

## Installer Windows di prova di «Super Shot» (29/11/2026)

Richiesta dell'utente: «un installer windows per super shot da installare in parallelo a natpf simulator». Scelte
dell'utente: nome **Super Shot**, menu premium **acceso di base** in questo installer, consegna **solo del file** (niente
canale aperto, niente su Cloudflare, nessuna versione nuova: la fiera non riceve niente).

- **Nome** (`natpf-desktop/src/prodotto.mjs`, prodotto `generico`): cambia quello che si vede: programma ed eseguibile
  «Super Shot.exe», cartella `Programmi\Super Shot`, voce di disinstallazione, collegamenti, `Download\Super Shot`, regola del
  firewall «Super Shot», menu; grafica dell'installer rifatta (`scripts/grafica-generico.py`: SUPER / SHOT). Restano quelli di
  «Tennis Simulator» identificativo (`app.tennissimulator.desktop`), cartella dei dati (`%LOCALAPPDATA%\TennisSimulator`),
  prefisso dell'installer (`Tennis-Simulator-Setup-…`), agente e canale (`tennis-simulator/`): i programmi già installati con
  il nome di prima continuano ad accettare gli aggiornamenti del canale quando si riaprirà. Con NATPF Simulator non ha niente
  in comune (nome, cartella, dati, regola, canale): si installano uno accanto all'altro.
- **Menu premium acceso di base**: variabile della costruzione `VITE_SS_MENU=premium` (`natpf_ss_premium.STILE_BUILD`).
  Senza la variabile (web, controlli automatici, fiera) tutto come prima; `?menu=` nell'indirizzo vince sempre.
- **Come si rifà** (da Linux, come il workflow):

```sh
cd natpf-tennis && VITE_SS_MENU=premium npm run build && cd ..
npm ci --prefix tools/lan
cd natpf-desktop && ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci && NATPF_PRODOTTO=generico npm run costruisci
```

- **Costruito il 29/11**: `Tennis-Simulator-Setup-2026-11-28.1.exe`, 132.490.409 B, sha256
  `302b2f15cd1fae80d189b59c079645112251914f266954a9aae00df1767f0523`, consegnato all'utente con il nome
  `Super-Shot-Setup-2026-11-28.1.exe` (stesso file: il nome del file non conta per l'installazione). Dentro: «Super Shot.exe»
  (PE32+ x86-64), `app/package.json` productName «Super Shot», natpfProdotto «generico», gioco con edizione «generico» e
  `VITE_SS_MENU` = premium; i testi dell'installer dicono «Super Shot», nessuna «NATPF». La build con la variabile, servita con
  `vite preview` e senza prove automatiche, apre il menu premium senza `?menu=`, nessun errore della pagina.
- Versione del gioco dentro: **2026-11-28.1** (quella di oggi: nessun numero nuovo, per non pubblicare l'aggiornamento della
  fiera). Il contenuto è quello del ramo dopo il B93, non quello pubblicato il 28/11 per la fiera.
- Il workflow `tennis-simulator-windows.yml` non è cambiato e il canale resta `trattenuto`: se si riapre, costruisce senza
  `VITE_SS_MENU` (menu di oggi) con il nome nuovo.
- Non verificato: installazione ed esecuzione su Windows, accanto a NATPF Simulator; firma del codice (non c'è, come per la
  fiera: SmartScreen avvisa alla prima apertura).

### Link per scaricarlo (29/11)

Dall'app l'installer non si scaricava. Scelta dell'utente: «link diretto su Cloudflare». Nel workflow
`tennis-simulator-windows.yml` c'è il lavoro **`prova-exe`**: parte solo a mano (Actions → «Tennis Simulator eseguibili
Windows» → Run workflow con la voce **prova**). Costruisce lo stesso programma «Super Shot» con `VITE_SS_MENU=premium` e
carica **solo** `prove/Super-Shot-Setup-<versione>-prova-<esecuzione>.exe` sul bucket pubblico; il link è nel riepilogo
dell'esecuzione. Non legge e non scrive `tennis-simulator/` né `windows/`: nessun programma installato si aggiorna da lì e il
canale resta trattenuto. Prova: `natpf-desktop/test/prodotto.test.mjs` («B93 workflow»).

