# B77 · Riconoscimento: «Corretti» di base, pallonetto da gesto forte, registro formato 6 (22/11/2026)

Prodotto: **FIERA** (codice comune). Decisioni dell'utente del 22/11 dopo i registri veri del 20 e 21/11
(`docs/PROJECT_MEMORY.md`, «B75 · Registri del 20–21/11 e decisioni dell'utente del 22/11»). Ramo `b77-riconoscimento`,
base `natpf-simulator` `2600953`, niente push, file di versione e documenti vivi non toccati.

## In breve

1. **«Assi del giroscopio: Corretti» è la scelta di base.** Nel pannello dello stand la voce è «Assi del giroscopio ·
   Corretti»; l'altra scelta si chiama **«Come prima»** e quando è scelta si vede evidenziata (gialla). Una scelta già
   salvata su un PC resta quella salvata. iPhone resta com'è.
2. **Con «Corretti» un gesto forte che sale non è più un pallonetto ma un top spin.** Il pallonetto resta un gesto morbido
   o medio verso l'alto. Vale solo per i telefoni Android che riordinano gli assi; con «Come prima», con gli iPhone, la
   webcam e il mouse il riconoscimento è identico a prima.
3. **Il registro dello stand scrive anche la forma di ogni colpo** (formato delle righe 6), per poter ritarare le soglie con
   i dati veri la prossima volta. **Il Worker del registro va ricaricato**: dopo il Deploy la pagina deve dire «Formato
   delle righe: 6». Senza, il gioco funziona lo stesso e il Worker toglie solo i campi nuovi.

**Come si attiva e come si torna indietro.** Non c'è niente da attivare: con la versione nuova «Corretti» vale da sola
(sui PC dove lo staff aveva già scelto «Corretti» o «Come oggi» resta quella scelta: per cambiarla un clic). Per tornare
indietro: pannello dello stand (3 secondi sul marchio NATPF del menu, Ctrl+Maiusc+K, F9 nel programma Windows, ❚❚ tenuto
3 s in campo) → clic su **«Assi del giroscopio · Corretti»** → diventa **«Come prima»**, gialla. Un altro clic e torna
«Corretti». Al cambio i telefoni Android collegati rifanno la calibrazione (con «Giocando» è subito): meglio tra un
giocatore e l'altro. La regola del pallonetto non ha un interruttore suo: segue questa voce.

---

## 1. «Corretti» di base

| Dove | «Corretti» (di base) | «Come prima» |
| --- | --- | --- |
| Valore salvato (`natpf-tennis.assiGiroscopio`) e nel registro | `corretti` (anche senza niente di salvato) | `oggi` (il nome del B74 resta, per i registri già scritti) |
| Pannello dello stand | «Assi del giroscopio · Corretti», non evidenziata | «… · Come prima», evidenziata |
| Computer → telefono (`cfg`) | `ax: 1` | `ax: 0` |
| Telefono Android | rotazione riordinata all'ingresso | rotazione com'è |
| iPhone, iPad | rotazione com'è | rotazione com'è |
| Telefono → computer (`dev`) | `ax: 1` Android (dopo il primo `cfg`), `ax: 0` iPhone | `ax: 0` |
| Regola «pallonetto da gesto forte» | accesa per i telefoni con `ax: 1` | spenta |
| Registro, riga «partita» | `stand.assi: 'corretti'`; `tel.assi` `'corretti'` o `'oggi'` | `stand.assi: 'oggi'`; `tel.assi: 'oggi'` |

- **Sempre esplicito.** Prima il computer mandava `ax` solo con «Corretti» e il registro scriveva `assi` solo con
  «Corretti». Ora `ax` c'è in ogni `cfg` e `stand.assi` in ogni partita: un telefono che aveva ricevuto 1 torna indietro
  con lo 0, e nel registro una partita senza il campo vuol dire solo «Worker non ricaricato».
- **Pagine del telefono in cache.** Quelle del B74 leggono `ax === 1`: con 1 riordinano, con 0 no (come con il campo
  assente). Quelle di prima del B74 ignorano il campo, non riordinano e non dicono l'ordine: il computer le tratta come
  «non riordina» (regola del pallonetto spenta, `tel.assi` assente nel registro).
- **Pagina nuova** (corretto dopo la revisione). Una scheda che non ha mai ricevuto la scelta parte con **l'ordine di
  prima** e riordina solo quando riceve un `cfg` con `ax: 1` (`motion-sign.createAxes`): «Corretti» è la scelta di base del
  gioco NATPF, non della pagina. Il gioco del sito (`site/tennis/index.html`) non manda mai `cfg`: con quello un telefono
  Android resta com'era. Con il gioco NATPF il `cfg` arriva appena collegati, prima che si tocchi «Attiva i sensori»:
  l'ordine cambia a sensori spenti, senza calibrazione da rifare. Fino a quel `cfg` il `dev` del telefono porta `axp: 1`
  (ordine provvisorio, `device.axesWait`) e il computer non lo conta (`_onDevice`): niente riferimenti buttati per lo 0
  provvisorio, nemmeno quando prima c'era un telefono riordinato (app riavviata: 1 → 0 provvisorio → 1). Al primo `cfg`
  il telefono rimanda sempre il `dev` definitivo. L'ultima scelta ricevuta resta nella scheda (pagina ricaricata: riparte
  da quella). Con un computer di prima che non manda `ax` resta l'ordine di prima (`axesFromCfg`).
- **Ricalibrazione solo quando l'ordine cambia davvero**: sul telefono `setAxes` non fa niente se l'ordine resta quello;
  sul computer `_axesSeen` butta centro della mira, salita, piatto e scambi di prova solo al passaggio 1 ↔ 0.
- **Scelta salvata.** `readAxesMode` tiene il valore salvato. Un PC dove lo staff il 20–21/11 aveva acceso e poi rimesso
  «Come oggi» ha salvato `oggi` e resta su «Come prima» finché qualcuno non clicca (vedi «Da confermare»).

File: `natpf_gyro_axes.js`, `natpf_kiosk.js`, `index.html`, `natpf_phone_racket.js` (`_cfg`, `axesFixed`),
`site/js/tennis/motion-sign.js` (`createAxes`, `axesStart`, `axesFromCfg`), `racchetta.js` (solo le parti `ax`), `link.js`
(`axp` → `axesWait`).

## 2. Regola «pallonetto da gesto forte»

**Il difetto.** `classifyStroke` (`natpf_stroke_intent.js`) legge pallonetto quando la testa sale decisa e lo swing è
verticale (`r >= lobAt && P <= lobPlane`), senza guardare la forza. Con l'ordine corretto salita e piano sono quelli veri:
un gesto forte che sale davvero (asse dello swing inclinato da 50° in su) è un pallonetto a 1400 °/s come a 450.

**La regola.** Con il telefono che riordina gli assi (`dev ax 1` → `NatpfPhoneRacket.axesFixed` → `natpfSwingToEngine`
→ `strokeIntent` → `classifyStroke`, opzione `axesFixed`), se la forza per il tipo (`typePower`) è **sopra
`INTENT.lobStrong` = 0,70** quella regola non vale e il gesto diventa il colpo che sarebbe senza: sempre un top spin (la
testa sale ben oltre `topRise`). Nel «perché» del colpo compare «gesto forte (0.84): non pallonetto». Il pallonetto
difensivo morbido (seconda regola, forza fino a 0,30) e il proprio pallonetto degli esercizi non c'entrano. Nessun'altra
soglia è cambiata; la confidenza del verso non è usata.

**La soglia, con le misure** (`node --import ./test/register.mjs scripts/audit/pallonetto-forte.mjs`):

| Misura | Numero |
| --- | --- |
| Pallonetto del tutorial imitato a 0,8× · 1× · 1,25× (presa insegnata, palmo, martello; due mani; due calibrazioni): forza per il tipo più alta | 0,34 · 0,45 · **0,59** |
| … a 1,3× · 1,4× · 1,5× · 1,6× | 0,62 · 0,67 · 0,71 · 0,74 |
| Letture che restano pallonetto con la regola, su 12 per velocità | 12 fino a 1,4×; 10 a 1,5×; 8 a 1,6× |
| Dritto del tutorial a 1× · 1,25× (presa insegnata) | 0,53–0,56 · 0,69–0,71 |
| Pallonetti veri nelle 4 registrazioni rigiocate nell'ordine corretto (sotto): forza per il tipo più alta | 0,61 |

La specifica dei gesti chiede letture giuste tra 0,8× e 1,25×: lì il pallonetto del tutorial arriva a 0,59. Con 0,62 (la
soglia del colpo piatto) a 1,3× sarebbe già sul filo; con **0,70** resta pallonetto fino a 1,4× (870 °/s) e tutti i
pallonetti veri disponibili restano. 0,70 vale circa 1020 °/s per chi non ha ancora un colpo tipico, 1,25 volte il proprio
colpo per chi lo ha da 800 °/s.

**Prima e dopo.**

| Dati | Senza la regola | Con la regola |
| --- | --- | --- |
| Telefono Android simulato con la rotazione di Chrome e «Corretti»: 210 gesti del braccio che salgono (asse a 20–80°, 450–1400 °/s, tre prese, profilo calibrato e semplice) | 128 pallonetti, **54 da gesto forte** | **74** pallonetti, 0 da gesto forte; i 54 sono top spin (tutti da 1050 °/s in su, asse da 50° in su) |
| … pallonetti per forza per il tipo: fino a 0,30 · 0,30–0,50 · 0,50–0,62 · 0,62–0,70 · 0,70–0,80 · oltre | 20 · 18 · 18 · 18 · 6 · 48 | 20 · 18 · 18 · 18 · 0 · 0 |
| Tutorial, tutte le schede dei colpi a 0,8×, 1×, 1,25× (presa insegnata) | — | lettura uguale a senza la regola, tutte |
| Gesti veri del 28/10 del repository (5 finestre, due profili, tre versi attesi), ordine corretto | 46 colpi, 0 pallonetti | 46 colpi, nessuno cambia |
| … gli stessi con l'ordine di prima | 40 colpi, 6 pallonetti: il rovescio del match point (957–991 °/s, salita letta 0,97) | la regola non c'è |
| 4 registrazioni vere della diagnostica (30/10 e 08/11, Android 10 con Chrome 156; fuori dal repository), ordine corretto, profilo calibrato · semplice | 144 · 193 colpi, 21 · 29 pallonetti, 0 con forza oltre 0,62 | nessuno cambia |
| … con l'ordine di prima | 16 · 20 pallonetti, 1 · 2 con forza oltre 0,70 | la regola non c'è |

**Lettura onesta.** Il difetto si riproduce con il telefono simulato. Nei dati veri che ci sono (un solo giocatore, 190
colpi) con l'ordine corretto nessun gesto forte è letto pallonetto: lì la regola non cambia niente, quindi non toglie
nessun pallonetto vero, ma il guadagno allo stand non è misurato. I gesti forti letti pallonetto nei dati veri vengono
dall'ordine di prima (il rovescio del match point del 28/10 con «Corretti» è un tagliato). I registri del 20–21/11, da cui
viene la decisione, non ci sono più: il conto vero lo darà il primo registro del formato 6 (riassunto, sezione «Forma dei
colpi»: «gesti forti che salgono» e «pallonetti per fascia di forza»).

**Identico senza gli assi corretti.** Impronte calcolate con il codice di prima (`2600953`) e ritrovate dopo: 123.480
forme di `classifyStroke` `001a0d465ddbefc6`; 7.560 intenzioni di `strokeIntent` `fc6d5dbe786c3418`. Tutte le prove di
sempre (telefono simulato nell'ordine W3C, impronte B66 e B36) passano senza ritocchi.

## 3. Registro formato 6

Campi nuovi nella riga «colpo», solo per i colpi dei telefoni che mandano la forma (`CAMPI_B77`, stessa lista nel gioco e
nel Worker):

| Campo | Che cosa è | Esempio |
| --- | --- | --- |
| `sh` | forma del colpo del telefono: piano dello swing (con il segno), salita della testa, rotazione sul manico, inclinazione del manico (2 decimali), velocità della testa e della mano in m/s (1 decimale) | `[0.43,-0.68,-0.01,0.38,13.4,5]` |
| `rr` | salita abituale usata per leggere il colpo (solo se c'è) | `-0.23` |
| `tp` | forza per il tipo (`typePower`, 0…1): quella delle soglie di piatto, palla corta, pallonetto | `0.73` |
| `pk` | picco del gesto in °/s (quello vero se il telefono lo manda, se no la media mobile) | `1153` |
| `an` | ampiezza dello swing in gradi | `156` |
| `vt` | gesto verticale del telefono: `u` su, `d` giù, `v` verticale (solo se c'è) | `"u"` |
| `pp` | 1 = tipo letto dal proprio gesto degli esercizi (solo allora) | `1` |
| `cr` | credibilità della cima 0…1 (`esito.cred`), solo nei colpi giocati con la direzione «Nuova» | `0.85` |

Campo nuovo nella riga «partita.fine», in `tq` per telefono (anche lui in `CAMPI_B77`; `docs/b77/sensori-app.md` §7):

| Campo | Che cosa è | Esempio |
| --- | --- | --- |
| `cs` | cadute dei sensori dell'app NATPF Racchetta nella partita: cadute al browser, ritorni all'app, secondi sul browser. Solo se c'è stata almeno una caduta. Nel messaggio `st` del telefono i conti si chiamano `cr`; nel registro `cs`, perché `cr` è la credibilità della cima | `[2,1,7]` |

- Con questi campi e quelli di prima (`gesto`, `voluto`, `f`, `cf`) la classificazione si rifà fuori dal gioco: il
  riassunto lo fa con `classifyStroke` e dice in quanti colpi torna. La palla alta non è scritta: la schiacciata c'è solo
  con la palla alta e negli altri colpi non cambia la lettura. I prototipi dei propri gesti non sono scritti (`pp` dice
  quando hanno deciso).
- `sh`, `pk`, `an`, `vt` vengono dal colpo come arriva dal telefono (`registro_misure.formaColpo`), `rr`, `tp`, `pp`
  dall'intenzione, `cr` dall'esito. Dopo l'unione `cr` è scritto con l'esito vero di `strokeOutcome` (prova con il
  registratore vero in `natpf-b36-sfida.test.mjs`: scarto 10° → 1; 52,5° → 0,5; assente → 0; con «Classica» né `cr` né
  `nr`). Dal B77 `nr: 1` comprende anche i colpi con `cr` 0, che sono palle di «Classica».
- **Riga «partita»**: `stand.assi` sempre scritto (§1). Niente dati personali: solo numeri del gesto.
- **Worker** (`natpf-tennis/cloudflare/registro-worker.js`, `FORMATO = 6`): da ricaricare una volta
  (`docs/GUIDA_REGISTRO_CLOUDFLARE.md` §I). Un Worker fermo al formato 5 accetta le righe, tiene gli assi e toglie solo gli
  otto campi nuovi (provato con il Worker del 21/11 ricostruito).
- **Riassunto** (`scripts/registro/riassunto.mjs`): `assiDellaPartita` legge le righe fino al formato 5 (campo assente =
  `oggi`) e quelle del formato 6; il confronto a quattro gruppi del B75 dà le stesse tabelle con le une e con le altre.
  Sezione nuova «Forma dei colpi e pallonetti per forza (B77)»: forma per tipo di colpo letto, pallonetti per fascia di
  forza e telefono, gesti forti che salgono con la regola accesa e spenta, tipo rifatto fuori dal gioco, credibilità della
  cima. Avviso «Worker non ricaricato» per il formato 6 (colpi con `pf` ma senza `sh`), con il numero preso da
  `REGISTRO.versione`. `finto.mjs --confronto=1` scrive il formato 6 (`--formato=5` per le righe del B74).

**Peso.** Registri finti, 1.000 partite, circa 18 colpi del telefono a partita (allo stand il 18–19/11 erano 17):

| | Formato 5 | Formato 6 | Differenza |
| --- | --- | --- | --- |
| Compresso, a partita | 2,51 kB | 2,96 kB | +0,45 kB (+18%) |
| In chiaro, a partita | 9,14 kB | 10,36 kB | +1,22 kB (+13%) |
| A colpo del telefono | — | — | circa +68 caratteri, +25 byte compressi |

Un colpo vero con tutti i campi: meno di 100 caratteri in più (prova). Stima prudente nella guida: 3 kB a partita
(1.000 partite al giorno = 3 MB, circa 680 giorni nei 2 GB del tetto).

## 4. File toccati

- Gioco: `natpf_gyro_axes.js`, `natpf_kiosk.js`, `natpf_phone_racket.js`, `natpf_stroke_intent.js` (solo `INTENT.lobStrong`,
  `classifyStroke`, e in `strokeIntent` l'opzione `axesFixed` nella firma e nella chiamata), `registro/registro_formato.js`,
  `registro_registratore.js`, `registro_misure.js`, `index.html`, `cloudflare/registro-worker.js`.
- Telefono: `site/js/tennis/motion-sign.js`, `racchetta.js` (parti `ax`), `link.js` (commento).
- Strumenti: `scripts/registro/riassunto.mjs`, `finto.mjs`, `scripts/audit/pallonetto-forte.mjs` (nuovo).
- Prove: `natpf-b74-assi`, `natpf-b77-pallonetto` (nuova), `registro-b77` (nuova), `natpf-registro`, `registro-worker`,
  `registro-riassunto`, `registro-confronto`, `natpf-grip-skill`, aiuti `phone-sim.mjs` e `pose-sensors.mjs`;
  `tools/test/b74-assi.test.mjs`; nel browser `natpf-menu.mjs`, `natpf-registro-sensori.mjs`.
- Documenti: questo, `docs/GUIDA_STAND.md`, `docs/GUIDA_REGISTRO_CLOUDFLARE.md`, nota in cima a `docs/b74/assi-giroscopio.md`.
- Non toccati: `natpf_stroke_outcome.js`, `natpf_direction.js`, `sensori-nativi.js`, `natpf-android/`, file di versione,
  documenti vivi.

## 5. Prove

Vedi il rapporto dell'agente per i numeri dell'ultimo giro. Prove nuove:

- `natpf-b77-pallonetto.test.mjs` (10): regola e soglia; griglia di 123.480 forme (cambiano solo i pallonetti forti);
  impronte del codice di prima; nel gioco con `dev ax` 1, 0 e assente; pallonetto del tutorial con il telefono Android
  simulato e «Corretti» a 0,8–1,4×; tutte le schede con e senza la regola; pallonetto difensivo morbido; iPhone; famiglia
  di 210 gesti; gesti veri del 28/10.
- `natpf-b74-assi.test.mjs` riscritta sul valore di base nuovo (13), con le controprove su «Come prima»; `natpf-grip-skill`
  con il cfg di «Come prima».
- `registro-b77.test.mjs` (7): righe dei formati 5 e 6 mescolate, registri finti nei due formati con le stesse tabelle,
  Worker fermo al formato 4 e al formato 5, sezione «Forma dei colpi» con i numeri del generatore.
- `natpf-registro` (riga «colpo» con i campi nuovi), `registro-worker` (Worker del 21/11 che toglie solo i campi nuovi).

## 6. Non verificato

- **Telefono vero**: niente su un telefono Android o iPhone vero; la regola del pallonetto è provata con il telefono
  simulato e con campioni registrati.
- **iPhone**: l'ordine di Safari non è verificato; il codice lo lascia com'era.
- **Guadagno della regola allo stand**: non misurato (§2). Soglia 0,70 da rivedere con il primo registro del formato 6.
- **Registri veri del formato 6**: nessuno; peso e sezione nuova provati solo con registri finti e righe scritte a mano.
- **`cr`** e **`cs`**: provati con il registratore vero, registri finti e righe scritte a mano; nessun registro vero.
- **Sfida tra due computer con versioni diverse e «Nuova»**: non provata. La previsione del colpo sul computer del P2 e
  il calcolo dell'host possono usare regole diverse per i colpi con la cima non credibile (un PC con la B36.3, l'altro
  senza) finché i due PC non hanno lo stesso installer: la palla prevista dal P2 può non essere quella dell'host.
- **Scheda nuova del telefono con il gioco NATPF** (revisione, §1): il cambio d'ordine all'arrivo del primo `cfg`
  è provato eseguendo `createAxes` e con il computer finto; non su un telefono vero né nel browser con un telefono
  Android finto (le prove nel browser usano Chromium da tavolo, che non riordina).
- Programma Windows installato, ledwall, Worker su Cloudflare (lo ricarica l'utente).

## 7. Da confermare con l'utente

- Il nome **«Come prima»** per l'altra scelta e la scelta evidenziata (quella diversa da quella di base).
- **PC con `oggi` già salvato**: resta su «Come prima» finché lo staff non clicca. Se l'utente vuole «Corretti» ovunque,
  serve un clic su quei PC (o una regola che ignori il valore salvato dal B74: non fatta, la consegna dice che la scelta
  salvata resta).
- **Soglia 0,70**: un pallonetto fatto a più di 1,4 volte la velocità del tutorial diventa top spin.
