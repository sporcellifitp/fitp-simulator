# B98.9 · Super Shot sulla TV · studio e roadmap (03/12/2026)

Richiesta dell'utente (punto 4 della revisione): giocare sulla TV, con Chromecast / Google Cast / mirroring. Qui: che cosa
si può fare, con quale ritardo, in che ordine. **Niente di questo è stato sviluppato o provato su una TV**: i numeri del
ritardo vengono da fonti pubbliche e vanno misurati sui nostri dispositivi prima di promettere qualcosa.

## 1. Che cosa conta per questo gioco

- Il telefono è la racchetta: il colpo parte dal gesto, il gioco risponde sullo schermo. Il ritardo che si sente è la somma
  di telefono → gioco (rete, oggi 10–30 ms sulla stessa Wi-Fi) e gioco → schermo.
- Un ritardo dello schermo fino a 50–60 ms non si nota; tra 80 e 150 ms il tempo del colpo va anticipato «a sentimento»;
  oltre 200 ms il gioco di tempo (Perfetto, Anticipo, Ritardo) non è più giusto.
- Quindi: **il gioco deve girare dove sta lo schermo**, oppure arrivarci con un cavo. Trasmettere l'immagine via Wi-Fi è
  una soluzione di ripiego.

## 2. Strade possibili

| Strada | Come funziona | Ritardo dello schermo | Che cosa serve a chi gioca | Lavoro nostro |
|---|---|---|---|---|
| **A. Cavo HDMI dal computer** | il computer usa la TV come schermo | quello della TV (10–40 ms in modalità gioco) | un cavo | nessuno: funziona già |
| **B. Browser della TV** | la TV apre il sito del gioco, il telefono si collega come oggi | nessuno in più | TV recente (Samsung Tizen, LG webOS, Google TV con browser) | prova sulle TV, comandi col telecomando, misura della grafica |
| **C. App per Google TV / Android TV / Fire TV** | il gioco web dentro un'app (WebView o TWA), dagli store | nessuno in più | TV o chiavetta Android | app, pubblicazione sugli store, prestazioni |
| **D. Google Cast «vero» (app ricevente)** | il telefono «lancia» il gioco: la Chromecast apre una pagina nostra e ci gioca sopra | nessuno in più | Chromecast o TV con Cast | pagina ricevente registrata da Google, prestazioni delle Chromecast |
| **E. Mirroring** (scheda di Chrome → Cast, Miracast da Windows, AirPlay) | il computer manda il video alla TV | **80–250 ms e oltre**, variabile | computer + TV sulla stessa Wi-Fi | nessuno, ma l'esperienza è scadente |

Note sulle strade:

- **A** è il consiglio di oggi: va scritto nella guida («Collega il computer alla TV con il cavo HDMI e metti la TV in
  modalità gioco»).
- **B** è la più vicina: la versione web esiste già e il telefono si collega via internet senza installare nulla. Da
  verificare: prestazioni della grafica 3D sulle TV (processori deboli: probabile che servano i personaggi disegnati e una
  qualità ridotta), navigazione con il telecomando (frecce e OK: oggi i menu sono pensati per mouse e tocco), schermo
  intero, audio.
- **C** è la strada già indicata dall'utente («per le smart tv in futuro bisognerà prevedere di sviluppare app
  dedicate»). Su Google TV e Fire TV il gioco web gira in una WebView di Chromium: stesso codice, con il telecomando da
  gestire. Samsung e LG hanno store propri con app web impacchettate.
- **D** sembra la più comoda (un tocco sul telefono) ma è la più incerta. La pagina ricevente gira sulla Chromecast, che
  Google descrive come un dispositivo a bassa potenza pensato per il video; il 3D lì è da provare modello per modello
  (le Chromecast vecchie quasi certamente no, Google TV Streamer forse). In più il programma Windows (Electron) non ha il
  pulsante Cast di Chrome: il lancio partirebbe dal sito aperto in Chrome o dal telefono. Da considerare solo dopo B o C.
- **E** si può già fare e non costa nulla, ma va presentata per quello che è. Fonti pubbliche: scheda di Chrome verso
  Cast 80–150 ms (misure di utenti fino a 260 ms), Miracast 20–100 ms dichiarati dai produttori e più stabile perché
  diretto, casi peggiori oltre il secondo. Per un gioco di tempo è un ripiego: al massimo una riga nella guida, senza
  prometterlo.

## 3. Priorità proposte

1. **Subito, senza sviluppo**: nella guida, il cavo HDMI come modo consigliato; il mirroring come possibilità «se non hai
   un cavo», dicendo che il tempo dei colpi può risultare in ritardo.
2. **Prossimo passo (B)**: provare il sito sul browser di una TV vera (una Samsung, una LG, una Google TV), misurare i
   fotogrammi al secondo e il ritardo con la ripresa al rallentatore del telefono; rendere i menu usabili con le frecce.
   Serve il sito pubblicato.
3. **Poi (C)**: app per Google TV / Fire TV (stesso codice), quindi Samsung e LG.
4. **Da valutare dopo (D)**: Google Cast con app ricevente, solo se le misure sulla Chromecast lo permettono.

## 4. Che cosa serve dall'utente per andare avanti

- Sapere quali TV ha a disposizione per le prove (marca e anno) e se c'è una Chromecast o una Google TV.
- Il sito di Super Shot pubblicato (serve comunque per collegare i telefoni via internet).

## 5. Fonti

- Google Cast, linee guida della piattaforma (dispositivo a bassa potenza, ricevente leggera):
  https://developers.google.com/cast/docs/ux_guidelines
- Google Cast, requisiti per trasmettere da Chrome: https://support.google.com/chromecast/answer/3209990
- Misura del ritardo del mirroring con la fotocamera (circa 260 ms):
  https://www.androidpolice.com/2014/07/11/this-one-simple-trick-calculating-your-chromecast-screen-casting-latency-is-as-easy-as-pulling-out-your-camera/
- Confronto tra tecnologie di trasmissione dello schermo (Miracast tra le più rapide):
  https://www.iis.sinica.edu.tw/~swc/pub/screencast_performance_in_the_wild.html
- Cast nel programma Electron (non c'è di serie, solo librerie di terzi): https://github.com/MolotovTv/js-electron-chromecast

## 6. Proposta del 04/12: solo l'app sul telefono + lo schermo (richiesta dell'utente)

Richiesta dell'utente (04/12): «voglio che sia possibile giocare anche solo scaricando l'app dal telefono e facendo
mirroring sullo schermo: all'improvviso lo schermo diventa il menu e il cellulare il telecomando, come se avessi aperto
tutto da una versione web». Niente computer: il gioco gira **sul telefono**, la TV mostra il gioco, il telefono fa da
racchetta e telecomando.

### 6.1 Come si fa (quello che i sistemi permettono)

- **Android con «Smart View» / «Trasmetti schermo» verso TV Miracast** (Samsung, LG, molte TV e chiavette): il telefono
  vede la TV come **secondo schermo** e un'app può mostrarci un contenuto diverso (classe `Presentation`, trovata con
  `DisplayManager`/`MediaRouter`). È esattamente il «lo schermo diventa il menu, il telefono il telecomando».
- **iPhone con AirPlay** (Apple TV, TV con AirPlay): lo stesso, la TV è un secondo schermo per l'app.
- **Chromecast / Google TV con «Trasmetti schermo»** (e i Pixel, che non hanno Miracast): lo schermo viene solo
  **copiato**; l'app non riceve un secondo schermo. Lì si può solo: gioco a tutto schermo sul telefono, copiato sulla
  TV; i menu si toccano sul telefono, poi si gioca con i gesti (lo schermo del telefono durante il colpo non conta).
  Variante più avanti: ricevitore Google Cast (strada D del §2), con il gioco che gira sulla Chromecast.
- Il ritardo dello schermo è quello del mirroring (§2, 50–150 ms, da misurare): il gioco di tempo può chiedere un
  anticipo. Si misura con la ripresa al rallentatore e, se serve, si compensa (il gioco ha già il ritardo dello schermo
  da calibrare per il ledwall? da verificare).

### 6.2 Architettura proposta (riusa tutto quello che c'è)

1. **Un'app nuova «Super Shot»** (non l'app dello stand, che resta della fiera): contiene il gioco (la stessa build
   generica, personaggi 3D compresi, dentro l'app: niente limite dei 25 MB del sito) e la pagina del telefono.
2. **Due WebView**: sulla TV (secondo schermo) il gioco; sul telefono la pagina della racchetta. L'abbinamento è
   automatico: l'app passa alla pagina del telefono il collegamento che il gioco mostrerebbe nel QR (nessun QR da
   inquadrare).
3. **Collegamento interno**: i pacchetti dei sensori passano da una WebView all'altra dentro l'app (ponte nativo), senza
   rete, invece di PeerJS. È un trasporto nuovo nel gioco e nella pagina del telefono: tocca il collegamento del
   telefono, quindi con prove dedicate (stessi pacchetti, stessi tempi).
4. **Telefono telecomando** nei menu: c'è già (`natpf-telecomando`), da rendere il modo normale quando non c'è mouse.
5. **Senza secondo schermo** (mirroring puro o nessuna TV): il gioco sullo schermo del telefono, come una partita sul
   telefono copiata sulla TV.

### 6.3 Passi (ognuno verificabile; quelli sul telefono vero li prova l'utente alla fine)

- TV.1 nel gioco web: abbinamento senza QR quando gioco e telefono stanno nella stessa app (ponte `SuperShotApp`), e
  trasporto interno dei pacchetti con le prove (simulato in Node e in Chromium con due pagine).
- TV.2 app Android (Java, come `natpf-android`): `Presentation` sul secondo schermo, due WebView, ponte, ripiego senza
  secondo schermo. Costruita dal workflow di GitHub (qui non c'è l'Android SDK); firma con una chiave nuova di Super Shot
  (dall'utente, come per lo stand).
- TV.3 app iPhone (AirPlay): serve un Mac con Xcode e un account Apple Developer; non si costruisce da qui.
- TV.4 misure con la TV vera (ritardo, fotogrammi al secondo sul telefono che disegna il 3D e legge i sensori insieme).

### 6.4 Rischi da dire subito

- Il telefono disegna il 3D, legge i sensori e codifica il video per la TV insieme: sui telefoni medi può servire la
  grafica «Bassa» e i personaggi del codice. Da misurare.
- Pixel e Chromecast: niente secondo schermo (solo il ripiego del 6.2 punto 5).
- Store: Google Play chiede un account sviluppatore, schede, privacy (sensori, nessun dato personale).

### 6.5 Fatto: TV.1 (04/12), lato web

- Scelta dell'utente (04/12): **Android prima**.
- `site/js/tennis/app-transport.js`: `AppPeer` / `AppConnection` con la forma di LanPeer (open, connection, data, close,
  `sendFast`, `sendMotion` con i pacchetti binari in base64). Contratto con l'app: `window.SuperShotApp.invia(testo)`
  consegna all'altra pagina, che riceve con `window.__superShotApp(testo)`; `SuperShotApp.abbina(indirizzo)` chiede
  all'app di aprire la pagina del telefono. Si accende solo con `app=1` nell'indirizzo **e** il ponte presente.
- Pagina del telefono (`racchetta.js`) e collegamento del gioco (`link.js`): nell'app il ponte prende il posto della LAN
  (alias di `LanPeer` e `isLanMode`/`isPhoneLanMode`: stessi rami, stesse prove di sempre); nel QR `?app=1`.
- Gioco (`natpf_phone_racket.js`): nell'app il collegamento parte subito e l'indirizzo del QR va all'app (`_abbinaApp`).
- Prove: `tools/test/b98-app-tv.test.mjs` (6: apertura, ordine, percorso veloce, sensori binari identici, chiusura,
  ponte assente); `tools/e2e/b98-app-tv.mjs` (Chromium, ponte finto con BroadcastChannel, build generica): il gioco chiede
  l'abbinamento, la pagina del telefono si collega in 15 ms senza QR né rete, nessun errore.
- Non fatto ancora: TV.2 (l'app Android), i menu dal telefono come telecomando nell'app, i personaggi 3D nell'app
  (`persone3dDisponibili` oggi solo con il programma Windows), testi «Collegato al computer» → TV. Non provato su un
  telefono vero.

### 6.6 TV.2 (04/12): l'app Android, prima versione

- `supershot-android/` (vedi il suo `LEGGIMI.md`): app Java senza librerie, Android 8+. All'avvio cerca la TV come
  secondo schermo (`DisplayManager.DISPLAY_CATEGORY_PRESENTATION`, anche quando arriva dopo: `DisplayListener`); trovata,
  il gioco parte sulla TV (`SchermoTv`, `index.html?app=1`), chiede l'abbinamento e il telefono apre la pagina della
  racchetta da solo. Se la TV si scollega, si torna alla schermata «Collega la TV» (pulsante verso le impostazioni di
  trasmissione). Le pagine restano nell'app (nessun altro sito).
- Il gioco nell'app è la build generica (Stadio), copiata da `prepara-gioco.mjs` (212 file, 49 MB il 04/12).
- Prove: `RisorseTest`, `PonteTest` (8, eseguite qui con javac e JUnit), stringhe passate all'altra pagina identiche
  anche con caratteri speciali (provato con node); contratto con `app-transport.js` in `tools/test/b98-app-tv.test.mjs`.
  APK, lint e prove con l'SDK di Android: dal workflow.
- Limiti noti: senza secondo schermo (Chromecast, Pixel) l'app non gioca ancora (TV.2b: gioco sul telefono copiato sulla
  TV); i video del gioco (intro della fiera) non hanno le richieste a pezzi; personaggi 3D nell'app ancora spenti
  (accesi in TV.2b, §6.7).
- Workflow «Super Shot app Android» sul commit `bba5224` (run 47342518215): prove di unità, lint e APK verdi; artifact
  `super-shot-apk` (31,9 MB compresso, APK di prova firmato con la chiave di debug). Non installato su un telefono.

### 6.7 TV.2b (04/12): personaggi 3D nell'app e «TV» sul telefono

- Personaggi 3D: `persone3dDisponibili()` (`natpf_personaggi3d.js`) li accendeva solo nel programma Windows e in
  sviluppo; ora anche nell'app (ponte `SuperShotApp` presente). Il gioco nell'app è locale come nel programma Windows:
  i modelli sono negli assets, non scaricati. Fuori dall'app (sito, browser) come prima. Interruttore dell'evento
  (`persone3dAccese`) rispettato.
- Testi del telefono nell'app: il gioco è sulla TV, quindi «Collegato al computer» → «Collegato alla TV», «Guarda il
  computer» → «Guarda la TV» (anche in inglese), con `perLaTv` di `app-transport.js` applicato a `L(...)` di
  `racchetta.js` solo quando `isAppMode()`. Nel browser i testi restano quelli di sempre.
- Prove: `tools/test/b98-app-tv.test.mjs` (8), `natpf-b85-personaggi3d` (app accesa, evento spento); e2e
  `tools/e2e/b98-app-tv.mjs` con il ponte finto: «Collegato alla TV», nessun errore.

### 6.8 TV.3 (04/12): il telefono è il telecomando dei menu

- Nell'app (gioco sulla TV, nessuna tastiera) la pagina del telefono mostra una croce di tasti (▲ ◀ OK ▶ ▼ e
  «Indietro») nelle fasi senza gioco: menu, fine partita, pausa (`#tvPad`, `paintTvPad` in `racchetta.js`), sotto
  «Attiva i sensori» o «Pronto». In partita non c'è: il telefono è la racchetta. Fuori dall'app non compare mai.
- Il telefono manda `{ t: 'nav', c }` (sei tasti, filtrati in `link.js`); il gioco li usa solo nell'app
  (`NatpfPhoneRacket._onNav`) con gli stessi passi del telecomando dello staff (`NatpfRemote.comandoGiocatore`:
  `remoteScreen` + `navPlan` + `_nav`; in campo frecce e OK non fanno niente, Indietro mette in pausa). Risposta
  `{ t: 'navr', ok, m }`: il telefono scrive la voce a fuoco sulla TV.
- Sulla TV l'intro si salta con OK (come con la tastiera).
- Prove: `tools/test/b98-app-tv.test.mjs` (TV.3); `tools/e2e/b98-app-tv.mjs` con il ponte finto: OK (dopo l'intro)
  porta da «menu» a «giocatore», Indietro torna al menu, ↓ e ↑ spostano il fuoco e il telefono ne scrive il nome.
- Il workflow «Super Shot app Android» ora parte anche quando cambiano gioco e pagina del telefono (sono dentro l'app).
- Da fare: prova vera su telefono e TV (la fa l'utente alla fine).

### 6.9 TV.3b (04/12): «Pausa» in partita dal telefono

- Scelta dell'utente (04/12): pulsante «Pausa» (non la pressione lunga, non «si esce dall'app»).
- Nell'app, in partita (fasi serve, toss, play), il velo del blocco del tocco ha «Pausa» in alto a destra (`#tvPause`): un
  tocco manda Indietro del telecomando, che in campo apre la pausa del gioco (`navPlan`: `{ kind: 'pause' }`).
- Con la pausa aperta il gioco manda al telefono la fase `pause` (solo nell'app) e non chiede il blocco del tocco: sul
  telefono ricompare il telecomando (Riprendi a fuoco, frecce sulle voci, Indietro riprende). A partita ferma il motore
  non chiama `update()` del telefono: la fase va lo stesso con `tickInPausa()` dal giro di `natpf_ui` (10 volte al
  secondo, solo nell'app). Alla ripresa il telefono torna racchetta con «Pausa».
- Prove: `tools/test/b98-app-tv.test.mjs` (TV.3b); `tools/e2e/b98-app-tv-pausa.mjs`: dal telefono (con i tocchi) menu →
  partita con OK, «Pausa» → pausa sulla TV e telecomando sul telefono, ↓ → «Volume musica», Indietro → si riprende.

### 6.10 Senza secondo schermo (04/12): solo un messaggio

- Scelta dell'utente (04/12): per Chromecast e Pixel (copia dello schermo, nessun secondo schermo) **solo un messaggio
  chiaro**, niente gioco sullo schermo del telefono. La schermata «Collega la TV» dell'app lo dice e rimanda al computer
  (`super-shot.pages.dev`, telefono come racchetta). Contratto nel test `TV.2` di `tools/test/b98-app-tv.test.mjs`.

