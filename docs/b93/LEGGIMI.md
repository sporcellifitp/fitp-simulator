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
- `&ora=giorno` o `&ora=sera` impone la fascia; `&movimento=1` o `0` impone il movimento; `&intro=0` salta l'intro.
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
- Entrando nel menu premium si spengono gli effetti dei colpi rimasti fermi nella scena (stelline, aura) e la palla va sotto
  il campo. Con l'inquadratura larga si vedevano a mezz'aria. Al primo colpo il gioco li riaccende come sempre.
- Le pagine della lobby (Classifiche, Minigiochi, Opzioni, Collega) e la fine partita **non** sono ancora nello stile
  premium: restano quelle scure di Super Shot.
- Schermi verticali e quadrati: la striscia diventa una fila di icone in basso. Provato solo nel codice, non nel browser.
- Prove nel browser solo con Chromium senza scheda video (SwiftShader): la fluidità vera va vista su un PC con scheda video.
- Visto nelle prove e **non toccato** (c'era già prima): in sviluppo (`npm run dev`) il menu mostra i personaggi 3D (Fulmine,
  Aura) ma in partita il tabellone dice LEO · OMAR. Da controllare nel programma Windows, dove i personaggi 3D sono accesi.
