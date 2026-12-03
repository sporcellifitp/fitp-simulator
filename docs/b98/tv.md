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
