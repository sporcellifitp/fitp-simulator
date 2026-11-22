# B77 · I sensori dell'app che tornano (22/11/2026)

Prodotto **FIERA** (telefoni dello stand con l'app «NATPF Racchetta»). Ramo locale `b77-sensori`, base `natpf-simulator`
`2600953`; niente push, file di versione e documenti vivi non toccati (li aggiorna l'unione). Decisione dell'utente del
22/11, dopo i registri dello stand del 21/11 (analisi B75): **«sensori dell'app che tornano»**.

## In breve (per l'utente)

- **Cosa succedeva.** Con l'app, i colpi li guidano i sensori presi dall'app (B71: più regolari di quelli del browser).
  Se l'app non dava campioni per mezzo secondo (telefono passato di mano, schermo, app in secondo piano per un attimo) la
  pagina tornava ai sensori del browser **e ci restava fino a che qualcuno ricaricava la pagina**, cioè per ore: il 21/11
  sono state **118 partite**.
- **Cosa cambia.** Il passaggio al browser non è più definitivo. La pagina continua ad ascoltare l'app e, appena i
  campioni tornano regolari, **rimette i colpi sui sensori dell'app da sola, di solito in circa un secondo**. Se non
  tornano da soli, riaccende i sensori dell'app a intervalli che crescono (1 s, 2 s, 5 s, … fino a una volta ogni
  5 minuti), per sempre; riprova subito quando la pagina torna in primo piano e a ogni partita nuova.
- **Serve reinstallare l'app? No.** La correzione è tutta nella pagina del telefono, che i telefoni prendono dal PC dello
  stand: **basta l'installer del PC** della versione nuova. L'app resta la 1.0.6 (va bene anche la 1.0.5).
- **Cosa vede lo staff.** Niente di nuovo sul telefono né sul computer: nessun pulsante, nessun avviso, niente da fare.
  Non serve più ricaricare la pagina del telefono per «riavere» i sensori dell'app.
- **Come si misura.** Il telefono ora conta cadute e ritorni e li manda al computer nello stato (`cr`): il registro li
  scrive nel campo **`cs`** della riga «partita» (§7) e il riassunto dice quante partite con cadute, quante cadute, quanti
  ritorni e quanti secondi sul browser.
- **Chi non ha l'app** (Chrome, per esempio l'Android 10 che si è collegato dopo il riavvio del PC del 21/11): non cambia
  niente, i sensori sono quelli del browser come sempre (§6).
- **Non provato su un telefono vero** (§9): tutto con un ponte finto dell'app, in Node e in Chromium.

## 1. Il difetto, riprodotto

`site/js/tennis/sensori-nativi.js`, com'era: in `createNativeMotion`, senza campioni dell'app per `fermiMs` (500 ms) a
pagina visibile, `fail('f')` fermava il timer, spegneva i sensori dell'app (`sensoriFerma`) e metteva lo stato `'browser'`;
`start()` con lo stato `'browser'` non faceva più niente. Nessuna strada per tornare.

Prova di unità scritta **prima** della correzione (`tools/test/sensori-nativi.test.mjs`, «B77: un buco di 0,7 s…»): sorgente
finta che smette di dare campioni per 0,7 s e poi riprende. Con il codice di prima, **rossa**:

```
not ok 12 - B77: un buco di 0,7 s nei campioni dell’app non lascia più il telefono sui sensori del browser: l’app torna da sola
  error: 'dopo 5 s ancora browser (f): [["prova",null],["nativi",null],["browser","f"]]'
```

La **causa vera** dei buchi allo stand non si conosce (i registri del 21/11 sono andati persi con la sessione interrotta;
resta il numero dell'analisi). La correzione non dipende dalla causa: qualunque cosa fermi i campioni, la pagina riprova.

## 2. La regola del ritorno

Stati di prima, invariati: `off` · `prova` (browser e app insieme, i colpi li guida il browser) · `nativi` (li guida l'app) ·
`browser` (li guida il browser, con il motivo). Cambia cosa succede **nello stato `browser`**.

| Motivo | Cos'è | Dopo |
|---|---|---|
| `f` | l'app non dà campioni da 0,5 s a pagina visibile | **si riprova** (sotto); sensori dell'app lasciati accesi, la pagina ascolta |
| `p` | il ponte dell'app dà errore (o non accende i sensori) | **si riprova** con le stesse attese; il ponte non si tocca fino alla scadenza |
| `g`, `r` | la prova all'avvio ha visto gravità o rotazione diverse dal browser | **definitivo** fino alla pagina nuova, come prima (§2.4) |

### 2.1 Ascolto, verifica breve, riaccensione

- **Ascolto** (dopo `f`): un lotto di campioni dell'app ogni 0,1 s (`ascoltoMs`), **non** dato al rilevatore: i colpi li
  guida il browser.
- **Verifica breve** prima di tornare all'app, tutte insieme: campioni senza buchi oltre 100 ms (`bucoMs`) per 0,4 s
  (`verificaMs`), almeno il 60 % del ritmo dichiarato di 60 Hz (`verificaRitmo`), l'ultimo non più vecchio di 150 ms
  (`frescoMs`), nessuno «nel futuro» (§4). Conta solo l'ultimo tratto: un'app che è stata irregolare e torna regolare
  rientra dopo 0,4 s.
- **Attesa**: prima della scadenza non si torna, anche se i campioni sono già regolari (è la difesa dall'altalena, §2.2).
- **Riaccensione**: se alla scadenza non arriva niente, `sensoriFerma()` + `sensoriAvvia()` (l'app registra i sensori da
  capo, con il buffer vuoto: `SensoriNativi.accendi`) e orologio riallineato; poi di nuovo ascolto fino alla scadenza dopo.

Tempi tipici (prove di unità, mondo finto a 60 Hz):

| Caso | Sul browser |
|---|---|
| buco breve, i campioni tornano da soli entro 0,6 s | **1,0–1,1 s** (la prima attesa), nessuna riaccensione |
| sensori dell'app bloccati finché non si riaccendono | **1,4–1,7 s** (1 s di attesa, riaccensione, 0,4 s di verifica) |
| i campioni tornano dopo più tempo (app muta 2 s, 1 minuto, 2 ore) | fino a che tornano, poi **≤ 0,6 s** |
| sensori non ripartiti dopo lo schermo spento e riacceso | caduta 1,5 s dopo il ritorno in primo piano, riaccensione subito, ritorno **≤ 0,8 s** dopo |

### 2.2 Niente altalena, mai «per sempre»

Attese (`NATIVI.attese`): **1 s · 2 s · 5 s · 15 s · 30 s · 60 s · 120 s · 300 s**, poi sempre 300 s. Due scale sulle
stesse attese:

- **scala delle cadute**: un gradino a ogni caduta dai sensori dell'app; il telefono resta sul browser almeno per
  quell'attesa, anche se i campioni sono già tornati. **Riparte dalla più breve solo quando i sensori dell'app hanno retto
  60 s** senza cadute (`stabileMs`);
- **scala delle riaccensioni**: dentro una permanenza sul browser, a ogni riaccensione senza esito l'attesa prima della
  prossima cresce (parte dal gradino della caduta).

Un'app che perde i campioni di continuo fa quindi al più otto cadute nei primi quattro minuti e poi **una ogni cinque
minuti** (ogni caduta costa un buco di mezzo secondo nei colpi; il ritorno non costa niente, §3). Un'app che non dà più
niente viene riaccesa 18 volte nella prima ora e 12 in ogni ora dopo (a 1, 3, 8, 23, 53, 113, 233, 533 s dalla caduta, poi
ogni 5 min): una riaccensione sono poche chiamate al ponte (spegni, accendi, cinque letture dell'orologio); tra una e
l'altra, dopo `f`, la pagina chiede il lotto dieci volte al secondo; dopo `p` non chiede niente.

**Si riprova subito** (senza aspettare la scadenza in corso; riaccensione dopo 0,3 s, `ripresaMs`, se i campioni non
arrivano da soli):

- al **ritorno in primo piano** della pagina (`visible()`);
- a ogni **partita nuova**: `racchetta.js` chiama `again()` quando la fase esce da `menu` o da `over` (il giocatore nuovo
  allo stand passa di lì);
- a **«Riattiva i sensori»** (`revive()`) e ad «Attiva i sensori» dopo uno «Scollega» (`start()`).

In questi casi la scala delle cadute **resta dov'è**: se ripartisse, un'app che perde i campioni di continuo
ricomincerebbe a ogni partita (sei o sette buchi in una partita di tre minuti); così ne fa una a partita. Un telefono
sano, con una caduta ogni tanto, torna sempre dopo 1 s perché tra una caduta e l'altra regge ben più di 60 s.

A pagina nascosta non si tenta niente (l'app spegne i suoi sensori in `onPause`: non è un guasto, come prima). Con
`stop()` («Scollega», sensori negati) si ferma tutto.

**Schermo spento e riacceso** (il caso più frequente allo stand: tasto di accensione premuto impugnando): se nell'1,5 s
dopo il ritorno in primo piano (il tempo che i sensori hanno per ripartire, `graziaMs`) non arriva nessun campione
dell'app, non è un'app che perde i campioni ma sensori non ripartiti: la caduta c'è (i colpi passano al browser), ma i
sensori dell'app si riaccendono **subito** e la scala delle cadute **non** sale (sei volte di fila nella prova: ogni
volta ritorno entro 0,8 s) **e non si azzera** (revisione: prima si azzerava, e un'app che perde i campioni di continuo
ripartiva dall'attesa di 1 s a ogni schermo spento; prova: quattro cadute, schermo spento e riacceso, la caduta dopo
aspetta i 30 s che le toccavano).

**Campioni radi e irregolari** (revisione): se dopo una caduta l'app dà campioni ma radi (uno ogni 100–500 ms), il flusso
non è mai assente e mai regolare. Prima la riaccensione partiva solo con il flusso assente e non partiva mai; ora alla
scadenza i sensori dell'app si riaccendono anche così (prova: riaccensioni dopo 1, 2, 5, 15, 30 s dalla precedente), a
meno che stia arrivando un tratto regolare e fresco non ancora lungo 0,4 s, che si lascia finire.

### 2.3 Al ritorno la prova incrociata non si rifà (se è già passata): perché

Deciso sui fatti del codice.

1. **Cosa controlla la prova** (`createCrossCheck`): segno e unità dell'accelerazione, segno, ordine e unità della
   rotazione, e misura lo sfasamento `lag` tra browser e app. Sono proprietà del telefono, dell'app e del browser.
   `SensoriNativi.accendi()` registra ogni volta gli stessi tre sensori (`TYPE_ACCELEROMETER`, `TYPE_LINEAR_ACCELERATION`,
   `TYPE_GYROSCOPE`) allo stesso periodo, e `CampioniNativi` fa sempre le stesse conversioni: un buco nei campioni o una
   riaccensione non possono cambiare segno, assi o unità. L'app aggiornata riparte con una pagina nuova, quindi con una
   prova nuova.
2. **Lo sfasamento deve restare quello.** Con l'app gli istanti dei campioni prendono `shift` (il `lag` misurato dalla
   prova, B71 revisione) perché i colpi restino con l'istante del browser. Rifare la prova lo rimisurerebbe (mediana di
   altri blocchi: qualche ms di differenza) e gli istanti dei colpi cambierebbero a metà partita. Al ritorno `shift` e
   `lag` sono **gli stessi** (prova: 8 ms prima e dopo; `lg` nello stato resta uguale).
3. **La prova vuole un blocco a telefono fermo e uno con la rotazione**: a telefono fermo non finisce mai (aspetta), e
   allo stand il ritorno tarderebbe senza motivo.
4. **Cosa può davvero cambiare con un buco**: il ritmo dei campioni e l'allineamento degli orologi (quello dell'app,
   `elapsedRealtime`, corre anche nel sonno profondo; `performance.now()` no). La verifica breve guarda questi due, e alla
   riaccensione l'orologio si riallinea.

**Senza la prova passata in questa pagina** (motivo `p` all'avvio, o durante la prova) non c'è niente di verificato: alla
scadenza si riparte dalla **prova intera** (stato `prova`), mai dai sensori dell'app direttamente.

**App muta durante la prova.** Com'era, se l'app smetteva di dare campioni mentre la prova era in corso, la prova
aspettava per sempre: il telefono restava sul browser senza un motivo nel registro (`sr` = `b`, niente `rp`), anche qui
fino alla pagina nuova. Ora, senza campioni dell'app per 3 s a pagina visibile (`provaFermiMs`), motivo `f`: sensori
dell'app spenti, e alla scadenza riaccesi con la prova da capo. Non è una caduta dai sensori dell'app (i conti non
salgono). Un telefono fermo con i campioni che arrivano resta in prova come prima.

### 2.4 `g`, `r` e `p`: quando si riprova

- **`g` e `r`: mai, fino alla pagina nuova** (com'era). La prova è l'unica cosa che sappiamo dei sensori dell'app di quel
  telefono e ha detto che sono diversi da quelli del browser. Riprovare sarebbe sicuro solo se la prova non potesse
  sbagliare a favore: ma passa al primo blocco di rotazione giusto dopo uno di gravità giusto, e un telefono con **un asse
  solo** sbagliato dà blocchi giusti quando ruota attorno agli altri: a ogni nuova prova avrebbe un'altra occasione di
  passare. Il difetto misurato (118 partite) è `f`, non `g`/`r`. Con `g`/`r` il timer si ferma e i sensori dell'app si
  spengono: nessuna chiamata al ponte, nemmeno al ritorno in primo piano o con `again()`. Se il registro mostrerà molti
  `rp` = `g` o `r` si rivede (§9).
- **`p`**: può essere passeggero (l'app non era in primo piano quando la pagina ha chiesto i sensori: `sensoriAvvia()`
  risponde `false`) o durare (ponte rotto). Si riprova con le stesse attese, senza toccare il ponte tra un tentativo e
  l'altro (un ponte rotto riceve 18 tentativi nella prima ora). Con la prova già passata basta la verifica breve; senza, si
  rifà la prova intera. Un `p` all'avvio non è una caduta dai sensori dell'app e non entra nei conti.

## 3. Cambio di sorgente a metà di un colpo

Il rilevatore (`swing-detect.js`) lavora sull'istante dei campioni: scarta un campione che non viene dopo l'ultimo
(`k.t <= lastT`) e azzera il gesto in corso dopo un buco di oltre 140 ms.

- **Ritorno all'app (browser → app): niente perso, niente doppio.** La sorgente tiene l'istante dell'ultimo campione dato
  al rilevatore, anche quando è del browser (`lastFed`; `racchetta.js` passava già i campioni del browser alla sorgente in
  ogni stato). Al cambio: prima lo stato `nativi` (`racchetta.js` toglie `devicemotion`: da lì il browser non dà più
  niente), poi i campioni dell'app **del lotto stesso del cambio** che vengono dopo `lastFed`, con lo stesso `shift` di
  prima. I campioni dell'app vecchi (fino a 10 s nel buffer) non passano mai.
- **La stessa lettura mai due volte.** L'app e il browser leggono lo stesso sensore: la lettura già data dal browser,
  con lo `shift`, cade entro pochi ms dal suo evento, prima **o dopo** secondo il ritardo di quell'evento. Per questo il
  primo campione dell'app dopo uno del browser passa solo se viene **almeno mezzo intervallo dopo** (8,35 ms). Visto nella
  prova nel browser prima della regola: due campioni a 0,1 ms, e la frequenza che il telefono dice al computer saliva a
  71 Hz per un paio di secondi. Vale anche per il passaggio dalla prova all'app (B71).
- **Caduta (app → browser): il buco resta quello dei campioni che l'app non ha dato** (almeno 0,5 s). Un colpo con il
  picco dentro il buco si perde, come prima del B77; non si raddoppia mai (gli istanti del browser vengono dopo). Non è
  peggiorato e non è migliorato (§9, punto 3).

Prove con il **rilevatore vero** e i gesti veri del 28/10 (rovescio, dritto, preparazione e rovescio) messi sulla linea del
tempo: il ritorno all'app spostato su 37 allineamenti attorno al dritto (da 300 ms prima a 300 ms dopo il picco) dà
**gli stessi colpi del solo browser, stesso verso, stesso tipo, stesso istante del picco** (entro 1 ms); con il ritardo del
browser che cambia a ogni evento (2–14 ms) gli stessi colpi entro 20 ms; con la caduta spostata su 17 allineamenti attorno al
dritto, ogni colpo visto è uno dei colpi veri, al più una volta, e manca al più il colpo dentro il buco.

## 4. Orologi: i campioni «nel futuro»

L'istante di un campione dell'app si porta sull'orologio della pagina con uno scarto misurato ogni 5 s e al ritorno in
primo piano. Se il telefono si addormenta, l'orologio dell'app va avanti e quello della pagina no: fino al riallineamento
i campioni risultano **nel futuro**. Prima, un campione così passava al rilevatore e lo fermava fino a quell'istante
(tutti i campioni dopo erano «indietro»), e i campioni dopo il riallineamento erano scartati dalla sorgente: nessun
campione utile → caduta `f`. Ora un istante oltre 100 ms nel futuro (`futuroMs`) fa riallineare l'orologio **subito** (una
volta per lotto) e, se non basta, il campione si butta: al rilevatore non arriva mai un istante nel futuro. Prova: orologio
dell'app avanti di 5 s senza che la pagina lo sappia → nessuna caduta, nessun buco, istanti giusti.

Non so se questa fosse la causa dei buchi del 21/11 (non è misurabile senza i registri): è una strada verificata nel
codice per cui poteva succedere, ora chiusa.

## 5. Cosa manda il telefono e cosa arriva al registro

Lo stato dei sensori **non** è nel messaggio `dev` ma nel messaggio di stato **`st`** (uno al secondo e a ogni cambio:
`b66State()` in `racchetta.js`), che il computer passa così com'è al registro: evento `state` di `site/js/tennis/link.js` →
`NatpfPhoneRacket.onState` → `registro_registratore._telStato` → `MisureTelefono.stato(d)` (`registro_misure.js`).

| Campo di `st` | Da | Significato | Nel registro oggi |
|---|---|---|---|
| `sr` | B71 | sorgente adesso: `n` app, `b` browser | `tq.sr`: `n`, `b` o `nb` (tutte e due viste nella partita) |
| `rp` | B71 | motivo, solo mentre i colpi li guida il browser dopo l'app: `f`, `p`, `g`, `r` | `tq.rp`: l'ultimo visto nella partita |
| `lg` | B71 | ritardo del browser sull'app misurato dalla prova (ms) | `tq.lg` |
| **`cr`** | **B77** | **`[cadute, ritorni, secondi]`** dall'apertura della pagina (sotto) | **`tq.cs`** (§7): nel registro si chiama `cs`, perché `cr` è già la credibilità della cima della riga «colpo» |

`cr` (solo con il ponte dell'app; sempre, anche `[0,0,0]`, come `lc`: il computer prende il primo valore della partita
come partenza):

1. **cadute**: quante volte i colpi sono passati dai sensori dell'app al browser (`f`, o `p` con l'app in uso);
2. **ritorni**: quante volte sono tornati all'app dopo una caduta;
3. **secondi** passati sul browser dopo una caduta, a pagina visibile e con i sensori accesi (continua a salire finché
   non si torna: una partita tutta sul browser dopo una caduta vecchia dà `[0, 0, durata]`).

Dopo il ritorno `rp` non si manda più (i colpi li guida l'app): nella partita della caduta il registro lo ha già visto.
Non ho toccato `link.js`: il registro legge il messaggio `st`, non una proprietà dell'oggetto `L` del telefono.

## 6. Senza l'app non cambia niente

`nativeBridge(window)` vale solo con il ponte dell'app dalla 1.0.5 (`sensoriVersione() === 1`). Senza (Chrome, l'Android 10
senza app del 21/11, iPhone, app 1.0.4) `createNativeMotion` resta `off`: `start()`, `visible()`, `revive()`, `again()` non
fanno niente, **nessun timer** viene creato, `counts` è `null` e lo stato `st` non ha `cr` (prove: unità «senza il ponte
dell'app…», browser «senza il ponte dei sensori lo stato non ha i conti cr»). `onMotion` e `feedSample` non sono toccati.

## 7. Campo del registro: `cs` (aggiunto dall'unione, registro formato 6)

Il campo c'è (unione e revisione del B77): `registro_misure.js`, `registro_formato.js` (`CAMPI`, `CAMPI_B77`), il Worker
(`natpf-tennis/cloudflare/registro-worker.js`, stessa lista), `scripts/registro/riassunto.mjs` e `finto.mjs`.

- **Nome**: **`cs`** (cadute dei sensori), dentro `tq` della riga «partita» alla fine (`partita.fine`), per telefono
  (`tel`, `tel2`), accanto a `sr`, `rp`, `lg`. La proposta diceva `cr`, come nel messaggio `st`: nel registro però `cr` è
  la credibilità della cima della riga «colpo» (`docs/b77/riconoscimento.md` §3, scritta con l'esito vero del colpo), e
  un nome solo per due cose non si poteva leggere. Il messaggio `st` del telefono continua a chiamarlo `d.cr`.
- **Valore**: `[cadute, ritorni, secondi]` **della partita**: tre interi ≥ 0.
- **Da dove si legge**: da `d.cr` del messaggio di stato `st` del telefono, lo stesso oggetto `d` che
  `MisureTelefono.stato(d, now)` riceve già (da lì legge `d.sr`, `d.rp`, `d.lg`). `d.cr` sono tre conti che salgono
  dall'apertura della pagina: nella partita si prende la **somma dei passi in avanti**, con `contatore()` come per `lc`
  (se un conto torna indietro la pagina è ripartita).
- **Come** (in `registro_misure.js`, tre righe):
  - costruttore: `this.cs = [contatore(), contatore(), contatore()];`
  - `stato(d)`: `const cs = numeri(d.cr, 3); if (cs) cs.forEach((v, i) => this.cs[i].metti(v));`
  - `fine()`: `if (this.cs.some(c => c.tot)) out.tq.cs = this.cs.map(c => r0(c.tot));` (niente campo se tutto a zero:
    le righe delle partite senza cadute restano uguali)
  - più `'cs'` tra i campi permessi in `registro_formato.js` e nella copia del Worker. Un Worker fermo al formato 5 lo
    toglie (la riga resta) e il riassunto lo dice: «cadute e ritorni dei sensori dell'app non noti: Worker fermo al
    formato 5».
- **Riassunto** («Sensori del telefono»), fatto: partite con almeno una caduta (una volta sola anche con due telefoni
  caduti), telefoni, cadute, ritorni, secondi sul browser. Ancora da fare, proposta: cadute per partita; ritorni su cadute;
  partite finite sul browser dopo una caduta (`sr` con `b`, `rp` presente, cadute > ritorni o secondi ≈ durata); secondi
  sul browser per caduta (mediana); `rp` per motivo. Atteso con il B77: `sr` = `nb` nelle partite con una caduta,
  **non più `b` per partite intere**, secondi sul browser per caduta ≈ 1–3.

## 8. File toccati e prove

| File | Cosa |
|---|---|
| `site/js/tennis/sensori-nativi.js` | ritorno all'app (ascolto, verifica breve, attese, riaccensione), `again()`, `counts`, campioni nel futuro, la stessa lettura mai due volte; costanti nuove in `NATIVI` |
| `site/js/tennis/racchetta.js` | tre punti piccoli: `cr` nello stato (`b66State`), `native.again()` a ogni partita nuova (in `onData`, prima dello `switch`), `conti` in `__racchetta.state` per le prove. Niente nelle parti degli assi del giroscopio |
| `tools/test/sensori-nativi.test.mjs` | mondo finto più fedele (sensori accesi/spenti, ritmo del poll, orologio che salta); 17 prove nuove; la prova B71 «ritorno al browser» aggiornata (non più definitivo) |
| `tools/e2e/natpf-sensori-nativi.mjs` | l'app perde i campioni per 2 s e poi torna → la sorgente torna `n`; senza ponte niente `cr`; con `g` nessun tentativo |
| `docs/GUIDA_STAND.md` | una riga in 8.9 |
| `natpf-android/` | **non toccato** |

Prove (22/11, in questo contenitore, macchina condivisa con altri due agenti):

| Prova | Esito |
|---|---|
| `tools/test/sensori-nativi.test.mjs` | **28/28** (11 di prima + 17 nuove); impronta dei gesti veri del 28/10 dal percorso dell'app invariata (`933e330650269e1e`) |
| Sito completo `node --test tools/test/*.test.mjs` | **345/345** (erano 328) |
| Gioco `npm test` (`natpf-tennis`) | **1977/1978**, 0 rossi, 1 saltato (come prima). In un primo giro con la macchina carica un rosso, il limite di tempo di `natpf-registro.test.mjs` «testi enormi» (69 ms): da solo 35/35 tre volte, non toccato da questo blocco |
| `npm run build` | ok |
| Browser `natpf-sensori-nativi.mjs` (pagina vera, ponte finto) | **30/30** (erano 16) |
| Browser `natpf-app-android.mjs`, `natpf-telefono-bloccato.mjs`, `phone-only.mjs`, `gesture-calibration.mjs` | **5/5**, **12/12**, **10/10**, **21/21** (invariati) |
| App Android (JUnit, lint, controlla-classi) | non serve: l'app non è toccata |

Le prove nel browser sono state fatte con porte proprie (3350–3352) e un avviatore fuori dal repository, uguale a
`tools/e2e/run-local.mjs` salvo le porte.

## 9. Cosa NON è verificato, dubbi e scelte da confermare

Non verificato:

- **Nessun telefono vero con l'app**: che `sensoriFerma()` + `sensoriAvvia()` faccia ripartire davvero i campioni dopo un
  buco vero (letto nel codice dell'app, non provato), quanto ci mettono i sensori a ripartire dopo lo schermo spento,
  quante cadute ci sono in una giornata e perché. **Android 10** (con e senza app) e **iPhone**: non provati (senza app
  il codice nuovo non entra in gioco, §6). **Ore di uso allo stand**: non provate; le attese e i conti sono provati su
  ore di tempo finto.
- **La causa dei buchi del 21/11**: non nota (§1, §4).
- **Sfida tra due computer con versioni diverse e «Nuova»**: non provata. La previsione del colpo sul computer del P2 e
  il calcolo dell'host possono usare regole diverse per i colpi con la cima non credibile (un PC con la B36.3, l'altro
  senza) finché i due PC non hanno lo stesso installer: la palla prevista dal P2 può non essere quella dell'host.
- **Campioni radi e irregolari dell'app** (revisione, §2.2): il caso è costruito a mano nel mondo finto; non si sa se un
  telefono vero lo fa, né se la riaccensione lo rimette a posto.
- **APK**: non costruito e non serve (app non toccata). Windows, ledwall: non toccati.
- **Prova nel browser sotto carico**: su sette giri uno ha dato 25/27, tutti e due per la frequenza «~60 Hz» letta dalla
  media mobile `hz` (76 e 72 con la macchina carica: i timer della prova si ammucchiano); uno dei due è il controllo
  del B71, non toccato. Il mio l'ho rifatto sul conto vero dei campioni (`sq`); quello del B71 è rimasto com'è.

Scelte da confermare:

1. **Attese e tetto**: 1 s … 5 min, poi una ogni 5 min; partita nuova e primo piano riprovano subito ma non azzerano la scala delle cadute (§2.2). Con un tetto più basso (1 min) un'app guasta darebbe un buco di
   mezzo secondo al minuto; con 5 min uno a partita circa.
2. **`g` e `r` definitivi** fino alla pagina nuova (§2.4). L'alternativa è una sola prova nuova a ogni partita nuova: più
   telefoni recuperati dopo un rifiuto sfortunato, ma un telefono con un asse sbagliato prima o poi passerebbe.
3. **Il buco alla caduta resta 0,5 s** (`fermiMs`): un colpo lì dentro si perde. Si potrebbe accorciare tenendo
   `devicemotion` sempre in ascolto di riserva anche con l'app, o passando al browser dopo 0,15 s ora che il ritorno è
   immediato: tocca il percorso che funziona e va misurato su un telefono vero, quindi non l'ho fatto.
4. **Partita nuova = la fase esce da `menu` o `over`**: è il segnale che il telefono ha già. Se allo stand tra un
   giocatore e l'altro la fase non passa di lì, vale comunque il ritorno da solo con le attese.
