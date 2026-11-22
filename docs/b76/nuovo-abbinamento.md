# B76 · «Nuovo abbinamento» nell'app NATPF Racchetta (app 1.0.6)

Richiesta dell'utente del 22/11/2026 (prodotto FIERA, app Android dello stand): «il telefono si riconnette spesso da
solo, però a volte devo rinquadrare nuovamente il QR code e per farlo devo necessariamente pulire i dati dell'app, quindi
vorrei semplicemente una shortcut che posso attivare».

Perché serviva cancellare i dati: all'avvio l'app riapre sempre l'ultimo collegamento salvato (B52). Se il PC è cambiato
(indirizzo nuovo, abbinamento nuovo) l'app riprova all'infinito o apre la pagina e si fissa, e l'unica strada per tornare
alla schermata «Inquadra il QR del PC» erano tre «volume giù» di fila, poco conosciuti e (vedi §3) non sempre affidabili.

## 1. Cosa c'è di nuovo

- **Scorciatoia dell'icona.** Tenendo premuta l'icona di «NATPF Racchetta» compare **«Nuovo abbinamento»** (scorciatoia
  statica di Android, `res/xml/shortcuts.xml`). L'app si apre direttamente sulla schermata «Inquadra il QR del PC» e
  **dimentica solo l'indirizzo dell'abbinamento vecchio**: all'avvio non lo riapre più. Non si cancella nient'altro (posto
  dello stand e lingua salvati dalla pagina, permesso della fotocamera, impostazioni). Vale ad app chiusa e ad app aperta.
  **Non mettere la scorciatoia sulla schermata Home** dei telefoni dello stand (alcuni launcher lo permettono): se l'app
  non è fissata, chi gioca potrebbe toccarla e il telefono perderebbe l'abbinamento (l'indirizzo viene dimenticato,
  senza «Riapri l'ultimo collegamento»). La scorciatoia si usa solo tenendo premuta l'icona.
- **Pulsante nell'avviso d'errore.** Negli avvisi del collegamento («Non raggiungo il PC dello stand… Riprovo da solo…»,
  «Il PC dello stand risponde con un errore (HTTP …)», «Il certificato del PC non è valido…») c'è un pulsante giallo
  **«Nuovo abbinamento»** che porta alla schermata del QR. Qui l'indirizzo vecchio **resta**: se il pulsante viene toccato
  per sbaglio, «Riapri l'ultimo collegamento» rimette tutto com'era.
- **Una riga per lo staff** in fondo alla schermata d'avvio: «Staff · Nuovo abbinamento: tieni premuta l'icona dell'app →
  «Nuovo abbinamento» (se l'app è fissata, prima togli «Fissa app»), oppure premi tre volte «volume giù».»
- **I tre «volume giù» restano** e sono più affidabili (§3).
- **Niente di nuovo che chi gioca possa toccare per sbaglio**: il pulsante c'è solo con l'avviso d'errore (quando la pagina
  della racchetta non si apre, quindi nessuno sta giocando); la scorciatoia solo dall'icona, che con l'app fissata non si
  raggiunge. La pagina del telefono (tocchi bloccati in partita, B51) non cambia.
- **Con l'app fissata** («Fissa app»): l'icona non si raggiunge (Home è bloccata). Si usa il pulsante dell'avviso o i tre
  «volume giù»; oppure si toglie «Fissa app» con il gesto di Android (di solito Indietro e Panoramica tenuti insieme; con
  la navigazione a gesti, scorrere in su e tenere premuto) e poi si tiene premuta l'icona. Se la schermata del QR si apre
  con l'app fissata, la nota arancione lo dice e spiega come uscire; dopo il QR nuovo l'app si fissa di nuovo da sola.
- **L'app si fissa solo con la pagina della racchetta arrivata** (revisione, §7): non più all'avvio prima che il PC
  risponda, durante le riprove o con l'avviso d'errore. Così, se il PC non risponde, l'icona e la scorciatoia restano
  raggiungibili.

## 2. Testo breve per lo staff

> **Abbinare di nuovo un telefono (QR nuovo), senza cancellare i dati dell'app**
> 1. Tieni premuta l'icona **NATPF Racchetta** → tocca **«Nuovo abbinamento»**.
>    (Se l'app è aperta e fissata: tre volte «volume giù», con lo schermo acceso; oppure togli prima «Fissa app»: di
>    solito Indietro e Panoramica tenuti insieme.)
> 2. Sul PC: pannello dello stand → «Telefoni dello stand» → «Abbina».
> 3. Sul telefono: **«Inquadra il QR del PC»** e inquadra il QR. La pagina si apre e l'app si fissa da sola.
>
> Se l'app scrive in alto «Non raggiungo il PC dello stand…», basta il pulsante giallo **«Nuovo abbinamento»** lì sotto.
> Funzionano ancora anche **tre «volume giù» di fila** (schermo acceso).
> Non mettere «Nuovo abbinamento» sulla schermata Home: chi gioca potrebbe toccarlo.

## 3. I tre «volume giù»: cosa non andava (dal codice, non da un telefono)

| Stato | Prima (1.0.5) | Ora (1.0.6) |
|---|---|---|
| **Avviso d'errore** (PC non raggiungibile) | **Difetto vero.** La schermata dello staff nascondeva la pagina ma non la fermava: il caricamento in corso (l'app riprova ogni 5 s e un PC irraggiungibile risponde dopo secondi) finiva in errore *dopo* i tre tasti, l'avviso «Riprovo da solo…» tornava sopra la schermata dello staff e la pagina nascosta ricominciava a riprovare. Sembrava che i tre tasti non funzionassero. Se il PC tornava, la pagina si apriva nascosta, si collegava al PC con l'abbinamento vecchio e l'app si fissava sulla schermata dello staff. | Corretto: la schermata d'avvio chiude davvero la pagina (WebView distrutta, `openPage` ne fa una nuova) e gli avvisi, le riprove, la riapertura dopo un crash della pagina e «Fissa app» partono solo con una pagina aperta (`current`) e dalla WebView di adesso. |
| **WebView con il fuoco** (o il campo del nome con la tastiera, B54) | Il tasto arrivava a `onKeyDown` dell'attività solo se nessuna vista lo teneva per sé. La WebView di Chromium di regola lascia passare i tasti del volume, ma dipende dalla versione della WebView. | Si contano in `dispatchKeyEvent` dell'attività, che vede il tasto **prima** di ogni vista. Lo stesso tasto rimandato come «non gestito» conta una volta sola. Con la tastiera aperta i tasti passano prima dalla tastiera (lo fa Android): se una tastiera usa il volume per muovere il cursore, chiuderla prima. |
| **App fissata** («Fissa app») | «Fissa app» blocca Home, Panoramica e le notifiche, non i tasti del volume: dovrebbe funzionare (non provato su un telefono). La schermata dello staff però restava fissata senza dirlo. | Uguale; la nota arancione dice che l'app resta fissata e come toglierla. |
| **Schermo spento o bloccato** | Con lo schermo spento Android non dà i tasti del volume alle app (non si può cambiare). Con lo schermo acceso sopra il blocco l'app è in primo piano (B71) e li riceve. | Uguale: va acceso lo schermo. Scritto nella guida. |
| Ritmo | Tre pressioni entro 1,5 s. | Uguale (`NuovoAbbinamento.TreTasti`, con i test). Le prime due abbassano il volume come prima; la terza (e il suo rilascio) resta all'app. |

## 4. Come è fatto

- `natpf-android/app/src/main/java/it/natpf/racchetta/NuovoAbbinamento.java` (classe senza Android, provata con JUnit):
  azione della scorciatoia `it.natpf.racchetta.NUOVO_ABBINAMENTO`; `daEseguire(azione, flags, ricreata)` decide se l'intent
  è una scorciatoia da eseguire adesso; `dimenticaIndirizzo(origine)` (solo la scorciatoia); `nota(origine, fissata)` per
  la riga arancione; `RIGA_STAFF`; `TreTasti` per i tre «volume giù». Dalla revisione (§7) anche `Avviso` (RETE, HTTP,
  CERTIFICATO con il pulsante, FISSA_APP senza) con `pulsanteVisibile(avviso, paginaFallita)`, e
  `fissaAlRitorno(paginaAperta, paginaArrivata)` per «Fissa app» quando l'app torna in primo piano.
- La scorciatoia statica arriva con `FLAG_ACTIVITY_NEW_TASK | FLAG_ACTIVITY_CLEAR_TASK` (lo fa Android per le scorciatoie
  statiche): con l'app aperta l'attività viene rifatta e la scorciatoia passa da `onCreate`; con i launcher che la
  consegnano all'app aperta passa da `onNewIntent`. Un'attività **ricreata** (Android aveva chiuso l'app) o **riaperta
  dalle app recenti** riporta l'intent di partenza: lì la scorciatoia si ignora, se no cancellerebbe l'abbinamento fatto
  dopo.
- Manifest: `<meta-data android:name="android.app.shortcuts" android:resource="@xml/shortcuts" />` nell'attività
  dell'icona; etichetta `@string/scorciatoia_nuovo_abbinamento` («Nuovo abbinamento»); icona `@mipmap/ic_scorciatoia_qr`
  (QR giallo sul blu dell'app, icona adattiva con la versione monocromatica).
- `MainActivity`: avviso in alto con testo e pulsante (`showBanner(testo, avviso)`), `nuovoAbbinamento(origine)`,
  `chiudiPagina()`, `dispatchKeyEvent` al posto di `onKeyDown`; la schermata d'avvio sta in uno `ScrollView` (con la
  riga dello staff in più non si taglia sui telefoni piccoli, né in orizzontale se la pagina aveva chiesto di girare lo
  schermo).
- Cosa si perde chiudendo la pagina: quello che la pagina tiene solo per la scheda (`sessionStorage`: per esempio la
  calibrazione già fatta), come dopo un riavvio dell'app; il prossimo giocatore calibra come al mattino. Posto dello stand
  e lingua (`localStorage`) restano.
- Un'altra app installata sul telefono potrebbe mandare la stessa azione all'app (l'attività è aperta ai link dal B52):
  al più l'app torna alla schermata del QR e dimentica l'indirizzo. Con l'app fissata nessun'altra app si apre.
- Versione dell'app **1.0.6** (`appCode` 7, `natpf-android/app/build.gradle`). Il gioco e la pagina del telefono non
  cambiano.

## 5. Prove (22/11/2026, nel contenitore)

Android SDK 34 e Gradle 8.14.3 offline (`gradle --offline testReleaseUnitTest lintRelease assembleRelease`):

- test di unità **34/34** (29 della 1.0.5 e del primo giro della B76 + 5 della revisione, §7):
  - `NuovoAbbinamentoTest` (9): scorciatoia da eseguire solo se appena toccata, non con `ricreata = true` né dalle
    recenti; solo la scorciatoia dimentica l'indirizzo; nota con l'app fissata; tre «volume giù» entro 1,5 s, lenti no,
    limite esatto, stesso tasto rimandato contato una volta; scorciatoia dichiarata nel manifest con l'azione, il
    pacchetto e la classe giusti, nell'attività dell'icona; (revisione) pulsante solo negli avvisi del collegamento e mai
    con la pagina aperta; «Fissa app» al ritorno solo con la pagina aperta e arrivata;
  - `MainActivitySorgenteTest` (3, revisione): leggono il sorgente di `MainActivity`, come la prova del manifest.
    «Non da attività ricreata» è provato in due pezzi: in `daEseguire(…, true)` (sopra) e nel collegamento, cioè
    `onCreate` chiama `gestisciIntent(getIntent(), state != null)` e `onNewIntent` `gestisciIntent(intent, false)`.
    Poi: ogni avviso ha il suo tipo (`FISSA_APP` solo in `pin()`), il pulsante si vede solo con `pulsanteVisibile`,
    `onResume` fissa solo con `fissaAlRitorno(paginaAperta(), paginaArrivata)`, «arrivata» diventa vera solo in
    `onPageFinished` (dopo il controllo dell'errore, prima di `pin()`) e torna falsa a ogni caricamento, errore,
    schermata d'avvio o pagina chiusa. Prima della correzione 2 di questi 3 erano rossi; quattro modifiche sbagliate
    fatte apposta (`state != null` → `false`; `FISSA_APP` → `RETE` in `pin()`; `onResume` come prima; pulsante sempre
    visibile) fanno diventare rossa una prova ciascuna;
- lint: **0 errori, 12 avvisi**, gli stessi della 1.0.5 (nessuno nuovo);
- APK costruito (firmato con la chiave di prova: quello dello stand lo firma il workflow), `versionCode` 7, `versionName`
  1.0.6; nell'APK la scorciatoia c'è con azione, pacchetto e classe giusti (`aapt2 dump xmltree`);
- `node controlla-classi.mjs`: **verde** (1140 classi nell'APK, 1677 richiamate, Android 34);
- prova nel browser `natpf-app-android.mjs` (legge lo script dell'app da `MainActivity.java`): **5/5**; test del sito
  `node --test tools/test/*.test.mjs`: **328/328** (il ramo non tocca `site/`).

Dopo la revisione le prove sono state rifatte da capo (stessi comandi, con `gradle --offline clean …`): i numeri sopra
sono quelli finali.

## 6. Cosa non è verificato

**Niente su un telefono vero** (nel contenitore non c'è un emulatore). Da guardare sul primo telefono dello stand:

1. tenendo premuta l'icona compare «Nuovo abbinamento» (launcher di Samsung, Xiaomi e altri: le scorciatoie statiche ci
   sono da Android 7.1, ma alcuni launcher le mostrano solo dopo un aggiornamento dell'app o un riavvio del launcher);
2. la scorciatoia ad app chiusa e ad app aperta (non fissata): si apre la schermata del QR con la nota arancione e senza
   «Riapri l'ultimo collegamento»; chiudendo e riaprendo l'app non torna il collegamento vecchio;
3. con il PC spento: compare l'avviso con il pulsante giallo; il pulsante porta alla schermata del QR, con «Riapri
   l'ultimo collegamento»; l'avviso non torna sopra la schermata;
4. tre «volume giù» con la pagina aperta, durante una partita di prova, con l'avviso d'errore e con l'app fissata;
5. dopo il QR nuovo la pagina si apre, si collega al PC e l'app si fissa di nuovo;
6. (revisione) PC spento, aprire l'app: nessuna richiesta «Fissare l'app?», solo l'avviso con il pulsante giallo; durante
   le riprove, schermo spento e riacceso oppure Panoramica e ritorno: nessuna richiesta, e la scorciatoia dell'icona si
   raggiunge; PC acceso: la pagina arriva e l'app si fissa; tolta «Fissa app» con la pagina aperta e app riaperta: si
   fissa di nuovo;
7. (revisione) l'ordine dei richiami della WebView dopo un errore. L'app conta su questo: per un caricamento fallito
   `onPageStarted` arriva prima di `onReceivedError` (o non arriva). Se una WebView lo chiamasse dopo, `onPageStarted`
   rimetterebbe `pageFailed` a false e `onPageFinished` fisserebbe l'app sulla pagina d'errore (vale già dalla 1.0.2).
   In quel caso l'errore va azzerato dove l'app avvia il caricamento (`openPage` e la riprova), non in `onPageStarted`.

## 7. Correzioni dopo la revisione (22/11/2026)

| Rilievo | Cosa non andava | Correzione |
|---|---|---|
| **L'app si fissava anche sulla pagina che non si era aperta** (preesistente, dal 15/11; peggiorava la scorciatoia) | In `onResume` l'app si fissava con la sola pagina visibile. `pageFailed` vale false anche prima della risposta del PC: all'avvio con l'indirizzo salvato, dopo il QR (`onActivityResult` arriva prima di `onResume`), a ogni riprova (ogni 5 s), e dopo l'errore bastava spegnere e riaccendere lo schermo. Android chiedeva «Fissare l'app?»: con un Sì l'app restava fissata su una pagina d'errore e l'icona con la scorciatoia non si raggiungeva più. | Campo `paginaArrivata`: vero solo in `onPageFinished` sulla strada buona, falso in `openPage`, `onPageStarted`, nei tre errori, in `showStart` e in `onRenderProcessGone`. `onResume` fissa solo con `NuovoAbbinamento.fissaAlRitorno(paginaAperta(), paginaArrivata)`, cioè quando lo staff aveva tolto «Fissa app» a pagina aperta. La prima volta l'app si fissa in `onPageFinished`, come prima. `paginaAperta()` non cambia (la usa il risveglio dello schermo della B71). |
| **Guida dello stand 8.4** | Per abbinare di nuovo diceva di usare la fotocamera (con l'app, da Android 12 il link va in Chrome e l'app resta sul collegamento vecchio) e non nominava «Nuovo abbinamento». | `docs/GUIDA_STAND.md`: passo 4 con l'app; «Telefono rotto o perso» e «Il PC ha cambiato rete o indirizzo» con «Nuovo abbinamento» e il pulsante giallo; 7.4 e «Dal giorno dopo niente QR» con l'app; 8.9: con l'app fissata, i tre «volume giù». |
| **Garanzie dello stand senza prove** | I test provavano solo le funzioni di `NuovoAbbinamento`. Il pulsante giallo nell'avviso «Non riesco a fissare l'app» (che può stare sopra la partita) o la scorciatoia rifatta da un'attività ricreata sarebbero passati inosservati. | `NuovoAbbinamento.Avviso` e `pulsanteVisibile`: il pulsante si vede solo negli avvisi del collegamento **e** con la pagina fallita (oggi gli errori mettono `pageFailed = true` prima dell'avviso: nessun cambio di comportamento). `MainActivitySorgenteTest` controlla i collegamenti in `MainActivity` (§5). |
| **«Trascinare la scorciatoia sulla Home»** | Il §1 lo suggeriva. Con l'app non fissata, chi gioca poteva toccarla e il telefono perdeva l'abbinamento: andava contro il punto 5 della richiesta. | Il §1 e la guida (8.9) dicono di non farlo. Il codice non lo può impedire: un launcher può sempre mettere una scorciatoia statica sulla Home. |
