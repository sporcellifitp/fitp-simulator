# Super Shot · app Android (B98 TV.2)

Il gioco Super Shot dentro un'app Android. Con la TV collegata come **secondo schermo** (Smart View, «Trasmetti schermo»
verso una TV Miracast) il gioco va sulla TV e il telefono diventa racchetta e telecomando, abbinato da solo, senza QR e
senza rete. Senza TV l'app spiega come collegarla; con Chromecast e Pixel (solo copia dello schermo) dice che lì non si
gioca e rimanda al computer (il sito di Super Shot, `long-limit-7a12.s-porcelli.workers.dev`), scelta dell'utente del 04/12. Progetto e decisioni: `docs/b98/tv.md` §6.

- `MainActivity.java`: pagina del telefono, ricerca della TV (`DisplayManager`), ponte tra le due pagine.
- `SchermoTv.java`: il gioco sulla TV (`Presentation`).
- `Risorse.java`: il gioco servito da `assets/` all'indirizzo `https://appassets.androidplatform.net/` (contesto sicuro:
  i sensori del telefono funzionano).
- `Ponte.java`: testo della chiamata all'altra pagina (contratto in `site/js/tennis/app-transport.js`).
- `prepara-gioco.mjs`: copia la build generica del gioco (`natpf-tennis/dist`, `VITE_SS_MENU=stadio npm run build`) in
  `app/src/main/assets/` (non si tiene nel repository).

Costruzione: workflow «Super Shot app Android» (`.github/workflows/supershot-android.yml`), APK negli Artifacts, firmato
con la chiave di debug (prova). A mano (Android SDK 34, Gradle ≥ 8.9, Java ≥ 17):

```sh
(cd natpf-tennis && VITE_SS_MENU=stadio npm run build)
node supershot-android/prepara-gioco.mjs
cd supershot-android && echo "sdk.dir=$ANDROID_HOME" > local.properties && gradle testReleaseUnitTest lintRelease assembleRelease
```

Da decidere con l'utente prima di Google Play: identificativo dell'app (oggi provvisorio `it.supershot.tennis`), chiave
di firma, scheda dello store. Non provato su un telefono vero né su una TV.
