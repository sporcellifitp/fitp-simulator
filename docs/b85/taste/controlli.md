# Controlli automatici di TasteSkill sul gioco vivo (B85, 25/11/2026)

Edizione **generica** (Tennis Simulator, ONLINE), vite sulla porta **3710** senza `NATPF_EDIZIONE`, `DISABLE_HMR=true`,
Chromium di Playwright con SwiftShader. Codice del gioco al commit `d483f8b` (ultimo commit che tocca `natpf-tennis/`:
`102427d`, versione 2026-11-24.4). Nessun file del repository è stato toccato. Tutto è in
`taste/lavoro/` (schermate jpg, sonde JSON, istantanee, uscite degli script) e il riassunto completo è
`taste/lavoro/riassunto.txt`.

## 1. Come funziona l'adattatore (`taste/controlla.mjs`)

Il gioco è una pagina sola con tanti stati; gli script di TasteSkill aprono un indirizzo o un file. Tre fasi, un solo
Chromium alla volta:

1. **Sonda sul gioco vivo.** Avvia vite, apre `/?intro=0`, porta il gioco nello stato con `window.__natpfTennis` (passi
   di `b84/vetrina.mjs`: `lobby.go('menu'|'mode'|'options')`, `setMode('cpu')` + `go('match')`, il pannello del telefono,
   `training.start` + pausa per la guida, una partita simulata per HUD e fine partita). Poi fa girare **dentro la pagina**
   le sonde e le regole dell'ispettore 2.1.5 (`scripts/lib/probe.mjs`: `probe`, `frame`, `layout`, `app`;
   `scripts/lib/rules.mjs`: `judge`, `judgeLayout`, `judgeApp`) come fa `inspect.mjs --app`, ma **alla misura vera**
   (1280×720, 1024×600; `inspect.mjs` da solo userebbe 1280×800 e 1024×768). Le sonde girano due volte: sul DOM intero
   (come lo vede `inspect.mjs`) e con i rami `display:none` staccati per un istante e rimessi al loro posto. La
   differenza tra le due misure sono falsi allarmi (§3).
2. **Istantanea.** Salva lo stato come pagina statica: HTML clonato senza script né rami nascosti, tutti gli stili in
   ordine (dal CSSOM, con gli `url()` risolti), caratteri e immagini copiati in `res/`, tele 2D come immagini di sfondo,
   **la tela 3D sostituita dalla sua schermata** (`scena.jpg`, fatta con l'interfaccia nascosta). Prova di fedeltà:
   l'istantanea servita in http e fotografata alla stessa misura, confrontata pixel per pixel con il vivo.
3. **Script veri sulle istantanee**: `inspect.mjs --app` (2.1.5), `consistency.mjs`, `shoot.mjs`, `copy-lint.mjs` (2.5.1);
   `perf.mjs` (2.5.1) sulla build di produzione già presente in `natpf-tennis/dist`, servita con gzip da un server
   statico in sola lettura con `?edizione=generico&intro=0`.

Fedeltà delle istantanee (differenza media su 255, pixel con differenza > 32):

| Stato | 1280×720 | 1024×600 |
|---|---|---|
| menu, primo avvio | 0,13 · 0,01 % | 0,12 · 0,02 % |
| modalità | 0,10 · 0 % | 0,08 · 0,01 % |
| Pronto | 0,17 · 0,04 % | 0,28 · 0,17 % |
| opzioni | 0,10 · 0 % | 0,10 · 0 % |
| telefono | 0,01 · 0 % | 0,01 · 0 % |
| guida | 12,2 · 20,3 % | 14,4 · 23,1 % |
| partita (HUD) | 4,7 · 1,6 % | — |
| fine partita | 7,6 · 6,3 % | — |

Le istantanee dei menu sono uguali al vivo. Guida, partita e fine partita hanno sotto la scena 3D o un'animazione che
continua a muoversi tra le due fotografie: lì l'istantanea è un fotogramma, non un difetto della copia.

### Come lanciarli

```sh
cd /tmp/claude-0/-home-user/ba4c6b81-3eda-5b46-9643-f32c32c7e045/scratchpad/b85/taste
# 1. sonde e istantanee (1 min 40 s per 7 stati a due misure)
node controlla.mjs --viste 1280x720,1024x600 --stati menu,mode,match,options,telefono,guida,primo \
  --istantanee menu,mode,match,options,telefono,guida,primo
node controlla.mjs --viste 1280x720 --stati partita,fine --istantanee partita,fine        # 41 s
# 2. script veri sulle istantanee (per istantanea: inspect 4 s, consistency ~30 s, shoot 21 s, copy-lint < 1 s)
node controlla.mjs --solo-cli --viste 1280x720,1024x600 --istantanee menu,match,options,mode,telefono \
  --cli inspect,consistency,shoot,copylint
# 3. peso e richieste sulla build di produzione (14 s)
node controlla.mjs --solo-cli --perf --runs 2
# 4. riassunto di tutto
node riassumi.mjs > lavoro/riassunto.txt
# fiera: le stesse righe con --edizione torino-2026
```

Requisiti: Node 22, Playwright (già in `/opt/node-tools`), `bin/chrome` (il Chromium di Playwright con `--no-sandbox`:
qui si gira come root e gli script di TasteSkill non lo passano). Variabili: `CHROME_PATH` e `TASTE_SKILL_TMP` le mette
l'adattatore (i profili di Chrome finiscono in `lavoro/tmp-taste`, da cancellare dopo).

La pagina del telefono (`site/tennis/racchetta.html`) è statica: si controlla da una **copia** di `site/` (consistency
scrive accanto alla pagina se manca `--out`):

```sh
cp -r /home/user/foro-italico-world/site/. lavoro/sito-copia/ && cd lavoro/sito-copia
CHROME_PATH=../../bin/chrome TASTE_SKILL_TMP=../tmp-taste node ../../repo/skills/taste-skill/scripts/consistency.mjs \
  tennis/racchetta.html --root . --widths 390x844 --page gaming --quick --no-slow --no-gl-fallback --no-rhythm \
  --out ../cli/consistency-pagina-telefono-390
```

### Limiti dell'adattatore

- Le istantanee non hanno gli script del gioco: la tastiera del gioco (frecce, Invio, Esc) non c'è. Il giro con Tab di
  `consistency.mjs` usa l'ordine del browser. Le frecce del gioco vanno provate a parte.
- Gli stati `:hover` e le animazioni ripartono da capo nell'istantanea; quello che si vede a riposo è uguale.
- Le istantanee tolgono i rami `display:none`. Gli elementi nascosti con `visibility:hidden` o opacità restano (il
  tabellone in lobby): `consistency.mjs` li segnala come «contenuto nascosto» (falso allarme, §3).
- `perf.mjs` gira sulla build presente in `dist/`, che è una build **fiera** (`dist/edizione.json`: torino-2026) aperta
  con `?edizione=generico`: i testi e i file legati alla costruzione sono quelli della fiera. Va rifatto su una build
  generica.
- Primo tentativo di `perf.mjs`: bloccato 10 minuti senza misure. Causa nell'adattatore (il server statico e
  `spawnSync` nello stesso processo Node: il server restava fermo). Corretto con un lancio asincrono; da allora 14 s.

## 2. Che cosa trovano oggi

### 2.1 Sonde vive (regole di `inspect.mjs --app` 2.1.5), dopo aver tolto i falsi allarmi del DOM nascosto

| Stato | FAIL | WARN |
|---|---|---|
| menu (1280, 1024, 1920) | `gradient` (fondo della tela e velo del menu), `heavy-shadow` (anello di fuoco bianco fatto con `box-shadow`) | `micro-label` («Tennis 3D · il telefono è la racchetta», riga dei tasti), `colour-sprawl` 13-14 % |
| menu a 390×844 | `edge-text`: «Come si gioca» a 0 px dal bordo destro (tagliato) | |
| Con chi giochi? | `micro-label` ×6 (tappe «1 Modalità 2 3 4»), `gradient`, `heavy-shadow` (anello giallo), `no-title` | `heavy-borders` ×3 |
| Pronto | `micro-label` ×6 (CAMPO, PERSONAGGIO, tappe), `gradient`, `button-fx` (alone su «Gioca»), `no-title` | `heavy-borders` ×5, `colour-sprawl` 13 %, `size-count` 13 taglie a 1280, 12 a 1024 e a 1920 |
| Opzioni | `micro-label` ×12 (tutte le etichette delle righe), `gradient`, `no-title` | `font-count` 3 (compare `ui-monospace`) |
| telefono | `micro-label` ×9, `gradient` ×3, `tiny-text` 4 (didascalie della figura a 8 e 10 px), `heavy-shadow`, `covered-text` («GIOCA» sotto la finestra) | `heavy-borders`, `size-count` 14 |
| guida | `emoji` («❚❚» della pausa), `gradient` (raggiera della scena), `button-fx`, `heavy-shadow` ×2, `tiny-text` (etichette a 0 px), `no-title` | `micro-label`, `font-count` 3, `font-fallback` Bahnschrift, `no-poster` ×2 |
| partita (HUD) | `emoji` («❚❚»), `gradient`, `heavy-shadow` (tabellone), `no-title` | `micro-label` («1 game»), `font-fallback` Bahnschrift, `colour-sprawl` 66 % |
| fine partita | `emoji`, `gradient` ×4, `text-shadow`, `button-fx`, `heavy-shadow` ×3, `icon-chips` (3 icone in cerchi di 3 colori), `no-title` | `font-count` 3 (Bahnschrift), `font-fallback`, `colour-sprawl` 54 %, `kpi-size` (cifra a 62 px) |

Misure di contorno (sonde, «regole da pagina» che `--app` scarta ma che dicono qualcosa): a **1920×1080** le taglie
in px sono le stesse di 1280×720 (titolo di Pronto 50 px, «GIOCA» 40 px, testo più piccolo 12-13 px), cioè un terzo
più piccole rispetto allo schermo; il testo corrente del menu è a 13 px (`body-size`); il carosello dei personaggi è una riga che
scorre di lato con una scheda tagliata (`side-scroll`); «Con chi giochi?» è una fila di 3 schede uguali con l'icona in
alto (`icon-cards`).

### 2.2 `inspect.mjs --app` come script (sulle istantanee)

Gira (4 s per istantanea) e ripete le sonde vive, con due differenze: l'altezza la decide lo script (1280×800,
1024×768) e sul menu non trova `heavy-shadow` (il fuoco non è nell'istantanea). Rapporti in
`lavoro/cli/inspect-*/report.json` con i fogli di schermate.

### 2.3 `consistency.mjs --quick` (13 esecuzioni: 5 stati × 2 misure, HUD, fine partita, pagina del telefono)

Quelli veri, con la prova:

| Controllo | Dove | Cosa dice | Prova |
|---|---|---|---|
| `focus-visible` FAIL | Pronto, 1280 e 1024 | Con Tab su «Adulto», «Turchese», «Giada» **non cambia niente**: il fuoco è uguale allo stato «scelto» | `cli/consistency-generico-match-1280x720/1280-06-focus-visible.jpg`, `-07`, `-08` |
| `focus-hidden` FAIL | pannello del telefono (×3 per misura), fine partita | Tab porta il fuoco sui pulsanti del menu **sotto** la finestra del telefono e su «Pausa (Esc)» sotto la card di fine partita | `cli/consistency-generico-telefono-1280x720/1280-09-focus-hidden.jpg`, `-11`, `-12`; `openPhone()` fa solo `show(this.modal)` (`natpf_ui.js:684-688`) |
| `focus-visible` WARN | menu | L'anello di fuoco entra in dissolvenza invece di comparire subito | `cli/consistency-generico-menu-1280x720/1280-08-focus-visible.jpg` |
| `contrast` FAIL | tutte le pagine del menu | «? COME SI GIOCA» a 4,1:1 (1280) e 3,9:1 (1024) nel decimo peggiore sopra la scena; «AVVERSARIO» in Pronto; «ALL'AVVIO» nelle Opzioni | `…/1280-02-contrast.jpg` |
| `button-styles` FAIL | fine partita | 3 stili di pulsante sulla stessa schermata: contorno bianco «MENU», pieno rosa «NUOVO GIOCATORE», pieno giallo «GIOCA ANCORA» | `cli/consistency-generico-fine-1280x720/1280-01-button-styles.jpg` |
| `cut-text` WARN | Pronto 1280 | «TERRA ROSSA» accorciato con «…» | `…/1280-03-cut-text.jpg` |
| `font-load` WARN | 12 esecuzioni su 12 del gioco | Il corpo chiede «Bahnschrift», che nessun file carica | stack `--lb-font` in `natpf.css` (mappa b84 §1.2) |
| `nav-family` WARN | Pronto, Opzioni | La barra in alto ha link in due taglie (20 e 13 px) e due famiglie | `…/1280-05-nav-family.jpg` |
| `label-centre` WARN | menu | Le etichette di «Allenamento» e «Minigiochi» sono 20 px fuori centro nel pulsante | `cli/consistency-generico-menu-1280x720/` |
| `busy-ground` WARN | menu | «Tennis» sopra una parte movimentata della scena (luminanza che varia di 0,18) | `…/1280-06-busy-ground.jpg` |
| `tap-size` WARN | pagina del telefono, 390 e 320 | «IT» e «EN» sono bersagli da 42×36 px (sotto 44) | `cli/consistency-pagina-telefono-390/390-02-tap-size.jpg` |
| `share-meta`, `page-meta` WARN | gioco e pagina del telefono | Niente `og:*`, icona, `theme-color`; la pagina del telefono non ha descrizione e il suo titolo è «NATPF Simulator · controller smartphone» anche online (`site/tennis/racchetta.html:8`) | `index.html` del gioco: nessun `og:` |
| `form-fields` WARN | Con chi giochi? | Il modulo del codice d'invito non ha una riga di stato (`role="status"`) | `…/1280-05-form-fields.jpg` |
| `copy-length` WARN | Con chi giochi? | 81 parole in uno schermo (soglia del gioco: 80) | `…/1280-04-copy-length.jpg` |

Il passaggio alle larghezze 1152, 1024, 896 e 768 (primo schermo) non trova testo tagliato né sbordi: 0 FAIL in tutte
le esecuzioni. La pagina del telefono a 320×640 non ha sbordi né sovrapposizioni (`off-viewport`, `collide` PASS).

### 2.4 `shoot.mjs`

Gira (21 s) e fa la schermata intera (`cli/shoot-*/pagina.jpg`, convertite da png). Non fa le «tessere» per sezione:
il gioco non ha `main > section`. Per noi è solo un fotografo, e le schermate dell'adattatore bastano.

### 2.5 `copy-lint.mjs`

0 FAIL, 1 WARN su ogni stato: `copy-stat-strip` («0 / 0 / 0 / 0 / 1 / 2 / 3 / 4»: punteggio e numeri delle tappe). Le
liste di parole sono inglesi; sui testi italiani non trova niente di utile.

### 2.6 `perf.mjs` (build di produzione, 1280 px, 2 giri)

| Riga | Valore | Esito | Senso per noi |
|---|---|---|---|
| JS letto | 2.432 KiB (766 KiB gzip) | FAIL (> 900) | Atteso per un gioco con three.js; la soglia è da sito. Da seguire come differenza tra versioni. |
| trasferimento totale | 2.683 KiB | WARN (> 1.500) | **1.238 KiB sono media**: `intro.mp4` ha `preload="auto"` (`index.html:191`) e si scarica anche con `?intro=0`. |
| richieste rotte | 8 | FAIL | `/api/match/state?room=default&role=p1…` e `/lan/status`: il gioco interroga il relay ogni 500 ms anche nel menu (`PHONE_POLL.idleMs`, `src/motion_controls.js:47` e `:1352-1377`). Su un server statico rispondono 404. Sul pacchetto Cloudflare: da verificare. |
| file di caratteri | 5 | WARN (> 4) | Barlow in 4 pesi più Condensed. |
| immagini senza misure | 2 | WARN | `intro-fine.webp`, `presa-racchetta-davanti.webp`. |
| immagine più grande | 277 KiB | PASS | `brand/esports-fitp-neg.png`, logo della fiera (build fiera: da rifare sulla generica). |
| compiti lunghi, blocco, FCP, LCP con WebGL spento | 0 · 0 ms · 128 ms · 128 ms | PASS | **Non significativi**: senza WebGL il gioco non gira. L'LCP è `span.lobby-keys` (la riga dei tasti in basso). |
| WebGL | 1 contesto | PASS | |

## 3. Quali controlli sono affidabili per un gioco

**Affidabili (da usare come cancello):** `contrast` e `busy-ground` di consistency (misurano il testo **sopra la
scena**, cosa che le nostre prove non fanno), `focus-visible`, `focus-hidden`, `button-styles`, `button-shape`,
`cut-text`, `edge-text`, `off-viewport`, `collide` e `tap-size` (pagina del telefono), `font-load`/`font-fallback`,
`tiny-text` **sulla sonda «visibile»**, `size-count` sulla sonda visibile, `heavy-borders`, `radius-mix`, `tabular`,
`glass`, `button-fx`, `text-shadow`, `emoji`, `icon-chips`, `micro-label`; in `perf.mjs` le righe di byte, richieste,
richieste rotte, caratteri e immagini.

**Falsi allarmi per un gioco (da spegnere o ignorare):**

| Controllo | Perché è falso da noi |
|---|---|
| `tiny-text`, `size-count`, `no-title` sul DOM intero | `app()` conta i testi dentro rami nascosti (salta solo se il genitore diretto è nascosto) e `querySelector('h1')` prende l'h1 nascosto dell'intro. Staccando i rami nascosti spariscono 47 segnalazioni (20 `tiny-text`, 20 `size-count`, 7 `no-title`). |
| `covered-text` sul pannello del telefono, `contrast` 1,8:1 e `busy-ground` FAIL sotto la finestra | Misura il testo del menu **sotto** il velo della finestra: è coperto apposta. |
| `hidden-content` (21) | Tabellone e misuratori sono nascosti in lobby per scelta, non per un'animazione che non parte. |
| `colour-sprawl` in partita (66 %) e fine partita (54 %) | Conta i pixel della scena 3D o della card colorata: per l'HUD la scena è il contenuto. Vale solo nei menu. |
| `focus-ring` su `.natpf-calibra .cal-mark:focus-visible` | La regola dopo (`natpf-ui.css:1548`) mette l'anello sul `b` interno; lo script non la vede. |
| `run-on` su «Tennis \| Simulator» | È il marchio in due pezzi, non una frase che continua. |
| `tiny-text` «0px» nella guida | Etichette nascoste con `font-size: 0`. |
| `emoji` su «❚❚» | È un carattere usato come icona di pausa: il problema vero è l'icona di testo, non l'emoji. |
| `heavy-shadow` sul menu | È l'anello di fuoco disegnato con `box-shadow`, non un'ombra. |
| `cta`, `copy-headline`, `copy-fact`, `copy-buttons`, `moment-none`, `skip-link`, `no-visual`, `few-pictures`, `no-footage`, `still-page`, `name-only-title`, `body-size` da pagina | Regole da sito: eroe con pulsante, h1 con la categoria, fatti, verbi inglesi, momenti, foto. |
| `copy-stat-strip` di copy-lint | Punteggio e tappe sono numeri veri dell'interfaccia. |
| tempi di `perf.mjs` con WebGL spento, soglia JS da 900 KiB | Il gioco senza WebGL non parte; un motore 3D supera sempre la soglia di un sito. |

**Da adattare:** `gradient` (vero sui pannelli e sui pulsanti, falso sul fondo della tela che di solito è coperto dalla
scena), `no-title` (vero come semantica: nessuna pagina del menu tranne la prima ha un h1; ma non è un problema visivo),
`kpi-size` (le cifre grandi della fine partita sono volute: per noi conta che siano la risposta alla domanda),
le soglie in px (`tiny-text` sotto 11 px, `small-text` sotto 13 px): per noi la soglia è in cqh (2,6 cqh) e va misurata
con una nostra regola.

## 4. Cancello proposto prima di ogni unione

- Stati: menu, modalità, Pronto, opzioni, telefono, guida, HUD, fine partita; edizione generica e fiera; 1280×720,
  1024×600, 1920×1080; pagina del telefono a 360×780 e 390×844.
- Bloccano: `contrast`, `focus-visible`, `focus-hidden`, `button-styles`, `cut-text`, `edge-text`, `off-viewport`,
  `collide`, `tap-size` (telefono), `font-load`, e due regole nostre da scrivere: testo sotto 2,6 cqh e due pulsanti
  pieni nella stessa vista.
- Segnalano soltanto: `micro-label`, `size-count`, `heavy-borders`, `radius-mix`, `gradient`, `button-fx`, `glass`,
  `emoji`, `icon-chips`, `colour-sprawl` (solo menu), righe di `perf.mjs`.
- Deroghe scritte con il motivo (come `gate.mjs`, al massimo 5), tre giri al massimo.

## 5. Critica TasteSkill, giro 1 (sulle schermate di `lavoro/schermate/`)

```
GIRO 1 · menu · 1280×720
Visto in un secondo: il pulsante giallo «GIOCA» e il marchio «Tennis Simulator».
Domanda: «Come comincio a giocare?» · Risponde la cosa più grande? quasi: il marchio (107 px) è più grande dell'azione
(40 px), e «GIOCA» è scritto due volte (titolo h2 a 38 px a sinistra e pulsante a 40 px).
Volto / elemento solo nostro: il telefono-racchetta è una riga maiuscola spaziata sotto il marchio.
Tre problemi: 1. «GIOCA» due volte con lo stesso peso. 2. Il telefono, cioè la cosa unica, non ha un posto suo.
3. A 390 px (link aperto sul telefono) il menu del computer compare tale e quale, «Come si gioca» tagliato.

GIRO 1 · Pronto per la partita · 1280×720
Visto in un secondo: il titolo «PRONTO PER LA PARTITA» e il pulsante giallo.
Domanda: «Posso partire? Cosa manca?» · Risponde la cosa più grande? no: la risposta (il telefono non è collegato)
è una nota da 15 px e un chip rosso in basso che dicono la stessa cosa.
Compito più frequente: Gioca · è un clic, ma porta al QR del telefono (la nota lo dice in piccolo).
Tre problemi: 1. Il fatto che blocca la partita è piccolo e doppio. 2. Fuoco uguale a «scelto» (consistency,
focus-visible). 3. «Chi gioca?» sceglie in realtà il livello (Bambino, Ragazzo, Adulto); lo stesso livello si chiama
«Evento» nella fine partita e «facile, esperto o Leggenda» in «Con chi giochi?».

GIRO 1 · Opzioni · 1280×720
Domanda: «Come sistemo il gioco a casa mia?» · 10 righe visibili nell'edizione generica, tra cui «Area: Intero,
Ledwall 2×2, Ledwall 3×2, Calibra lo schermo…», «Puntatore» e «Movimenti come nel video»: parole dello stand e del
cantiere, non di chi gioca a casa. 12 etichette maiuscole spaziate a 14 px; l'ultima riga tagliata dal bordo in basso.

GIRO 1 · fine partita · 1280×720
Domanda: «Chi ha vinto e cosa faccio adesso?» · «Vince Ada!» risponde bene (100 px). Ma tre pulsanti in tre stili e due
pieni in concorrenza («Nuovo giocatore» rosa, «Gioca ancora» giallo); «Livello Evento» è un nome interno; icone in
cerchi di tre colori (icon-chips).

GIRO 1 · HUD · 1280×720
Domanda: «Chi serve e come va?» · Il tabellone in alto a sinistra risponde; è compatto. Bahnschrift non c'è e il
tabellone cade nel carattere di sistema (font-fallback); la pausa è il carattere «❚❚».
```
