# Guida · Super Shot online su Cloudflare, in un progetto nuovo (29/11/2026)

Richiesta dell'utente (29/11): «versione cloudflare e istruzioni per metterlo online su sito web (Super Shot), su nuovo
cloudflare che non tocchi Tennis Simulator». Prodotto: **ONLINE** (Super Shot).

## Dove è pubblicato oggi (04/12)

L'utente ha pubblicato il sito su **Cloudflare Workers** (non Pages): `https://long-limit-7a12.s-porcelli.workers.dev`
(indirizzo confermato dall'utente il 04/12). Il programma Windows di Super Shot fa aprire al telefono la pagina di questo
sito (`natpf-desktop/src/prodotto.mjs`, `sitoTelefono`). Ogni versione nuova si carica lì: nel progetto Workers,
«Deployments» → nuova versione con i file dello zip (stessa versione dell'installer). L'indirizzo `super-shot.pages.dev`
dei passi qui sotto non esiste.

## Cosa si carica

- **Zip della versione 2026-12-04.4** (04/12): `super-shot-cloudflare-2026-12-04.4.zip`, 24.506.081 byte (sotto i 25 MB),
  sha256 `328ae5aa644e21cddc7ffef5717e3c6ab17e51c46a6946d6b9c4b47a50555b22`, dal commit `9de8d44` «B98 versione
  2026-12-04.4». Si carica **così com'è** sul sito Workers. Stessa versione dell'installer di Super Shot nel canale
  (regola dell'utente del 04/12: installer e sito sempre di pari passo). Dentro: Super Shot con il menu «Stadio» e la
  pagina del telefono (`/natpf/tennis/racchetta.html`) che usa il programma Windows. Provato estratto su un server
  locale (Chromium): intro, menu Stadio senza descrizioni sotto le voci, pagina del telefono, nessun errore della pagina.
- (Prima: 2026-12-04.1, `79f38a06…ab454`; 2026-12-04.3, `eb184275…0c9e`. Superati.)
- (Prima, 04/12 mattina: `super-shot-cloudflare-2026-11-28.1-b98.zip`, 24.499.457 byte, sha256 `8ed9bbbd…feeaaf`,
  commit `185d274`. Superato.)
- (Prima, 29/11: `super-shot-cloudflare-2026-11-28.1.zip`, 24.172.961 byte, sha256
  `01697a2538443a7f21496a42124ea8192bf41274cd631f12b0b79ec5a0a15112`, menu premium. Superato.)
- Personaggi: quelli disegnati nel codice (LEO, OMAR e gli altri). I personaggi 3D restano solo nel programma Windows, come
  deciso il 16/11: pesano troppo per stare sotto i 25 MB.
- **Non tocca niente di quello che c'è**: né il Worker del gioco di oggi (`weathered-heart-53ed`), né `natpf-turn`, né il
  bucket R2 degli aggiornamenti. Va bene sia sullo stesso account
  Cloudflare sia su un account nuovo.
- Collegamento del telefono: server pubblico di PeerJS e le strade di sempre (STUN di Google e di Cloudflare, TURN
  pubblici di PeerJS). Nessun `natpf/turn.json` nello zip: vedi «Limiti».

I nomi dei menu di Cloudflare cambiano spesso: quelli qui sotto vengono dalla documentazione ufficiale del 28/11/2026
(https://developers.cloudflare.com/pages/get-started/direct-upload/). Se una voce è diversa, cercate quella con il
significato più simile.

## A · Creare il sito (una volta sola)

1. Entrate in https://dash.cloudflare.com (l'account che volete usare per Super Shot).
2. Nel menu a sinistra: **Workers & Pages** → **Create application**. Se ci sono le schede «Workers» e «Pages», scegliete
   **Pages**. Poi **Get started** accanto a **Drag and drop your files** (in qualche versione: «Upload assets»).
3. **Nome del progetto**: `super-shot`. L'indirizzo del sito sarà **https://super-shot.pages.dev** (se il nome è già
   preso, Cloudflare ne chiede o ne aggiunge un altro: vale quello che mostra). Confermate (**Create project**).
4. Trascinate nel riquadro lo **zip** (non estratto). Aspettate che il caricamento finisca: nessun simbolo rosso accanto ai
   file. Poi **Deploy site** (o **Save and Deploy**).
5. Aprite l'indirizzo: deve comparire lo stadio con «Super Shot» e «Clicca o premi un tasto per iniziare», poi il menu. Con il telefono:
   «Telefono da collegare» → QR → la pagina della racchetta si apre in https sul telefono.

Nota della documentazione: un progetto creato trascinando i file **non si può collegare a GitHub dopo**. Per noi va bene:
il sito cambia solo quando caricate voi uno zip nuovo, mai da solo a ogni modifica del repository.

## B · Versioni nuove (quando vi mando uno zip nuovo)

6. **Workers & Pages** → progetto `super-shot` → **Create a new deployment** → **Production** → trascinate lo zip nuovo →
   **Save and Deploy**. Le versioni di prima restano nell'elenco «Deployments» e da lì si può tornare a una precedente
   *(voce «Rollback», nome non confermato)*.

## C · Un dominio vostro (facoltativo, es. `gioca.supershot.it`)

Prima il pannello di Cloudflare, **poi** il DNS: un record CNAME messo prima porta all'errore 522.

7. Progetto `super-shot` → **Custom domains** → **Set up a domain** → scrivete il dominio → **Continue**.
8. **Sottodominio** (`gioca.supershot.it`) con il DNS da un altro fornitore: dal fornitore del dominio aggiungete un record
   **CNAME** con nome `gioca` e valore `super-shot.pages.dev` (o l'indirizzo del passo 3).
   **Dominio principale** (`supershot.it`): il dominio deve stare su Cloudflare (aggiungerlo come sito e cambiare i
   nameserver dal fornitore); poi Cloudflare crea il record da solo.
9. Il certificato https lo fa Cloudflare (qualche minuto). Il telefono ha bisogno di https per i sensori: `pages.dev` lo
   ha già.

## Limiti da sapere

- **Reti che bloccano** (Wi-Fi aziendali o per ospiti, alcune reti dati): senza un TURN nostro il telefono può non
  collegarsi. Il `natpf-turn` di oggi non serve Super Shot (risponde solo alle pagine nella sua lista) e non va toccato.
  Se serve: un Worker nuovo `supershot-turn` con una chiave TURN sua, come in `docs/GUIDA_TURN_CLOUDFLARE.md` ma con
  `ALLOWED_ORIGINS` = l'indirizzo di Super Shot; con il suo indirizzo si rifà lo zip con `--turn-url=…`.
- **Motori di ricerca**: `_headers` dice `X-Robots-Tag: noindex, nofollow` (come il sito di oggi): Google non mostra il
  sito. Per renderlo trovabile si toglie quella riga e si rifà lo zip.
- Non provato su Cloudflare (solo lo zip estratto su un server locale, Chromium senza scheda video: menu premium, pagina del
  telefono, nessun errore della pagina). Non provato con un telefono vero via internet.

## Per chi rifà lo zip

```sh
cd natpf-tennis
VITE_SS_MENU=stadio npm run build           # edizione generica (senza NATPF_EDIZIONE) con il menu «Stadio» (B98)
node scripts/pacchetto-cloudflare.mjs --edizione=generico --out=<cartella nuova> --zip=<altra cartella>/super-shot-cloudflare-<versione>.zip
```

Lo script toglie i personaggi 3D e le mascotte (`FIERA_ONLY`) e si ferma a 25.000.000 byte. Prova: estrarre lo zip,
server statico, aprire `/` e `/natpf/tennis/racchetta.html`. Nelle prove con Playwright il menu di Super Shot parte solo
se `navigator.webdriver` è falso (o con `?menu=nuovo`): `natpf_super_shot.js`, `superShotDaIndirizzo`.
I 404 di `/api/match/state`, `/lan/status` e `/natpf/turn.json` sono le prove del gioco per la rete locale e il TURN: ci
sono anche nello zip della fiera.
