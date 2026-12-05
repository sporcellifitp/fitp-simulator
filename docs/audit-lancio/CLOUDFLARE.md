# Cloudflare · il Worker di Super Shot che c'è già, e come allinearlo (05/12/2026)

Richiesta dell'utente del 05/12: individuare e analizzare il Worker esistente
(`https://long-limit-7a12.s-porcelli.workers.dev/`), capire come è fatto e come si integra con il progetto, preparare
l'aggiornamento all'ultima versione, senza creare server nuovi se si può riusare quello che c'è.

Una precisazione onesta: il Worker era citato nel rilievo della rete (`rilievi/collegamento.md`, punto 1), ma lì
proponevo un server di rilancio (TURN) **nuovo** per Super Shot. Rileggendo meglio, non serve: basta riusare quello che
c'è già (sotto, «Come allinearlo», passo 1).

## Che cosa c'è oggi (misurato il 05/12 dall'esterno, con richieste normali alle pagine pubbliche)

| Worker | A che cosa serve | Stato |
|---|---|---|
| `long-limit-7a12` | Sito di **Super Shot**: gioco alla radice, pagina del telefono `/natpf/tennis/racchetta`, telecomando. Sono file statici (Worker con «static assets», caricato a mano dalla dashboard con lo zip di `pacchetto-cloudflare.mjs`). Il programma Windows di Super Shot fa aprire al telefono la pagina di questo sito (`natpf-desktop/src/prodotto.mjs`, `sitoTelefono`) | **Versione vecchia**: `2026-11-28.1` (da `/natpf/js/tennis/version.js`). Il repository e l'installer sono alla `2026-12-04.4`, e il mio ramo è più avanti ancora. Non ha `natpf/turn.json` né i file nuovi della rete (per esempio `/natpf/js/tennis/fast-channel.js` dà 404) |
| `natpf-turn` | Credenziali temporanee del TURN di Cloudflare (server di rilancio per le reti che bloccano il collegamento diretto), oggi solo per la fiera | Funziona (200). **Rifiuta Super Shot**: con l'origine `https://long-limit-7a12.s-porcelli.workers.dev` risponde 403, perché quell'indirizzo non è nella sua variabile `ALLOWED_ORIGINS` |
| `natpf-registro` | Registro delle partite dello stand | Non serve a Super Shot (a casa non si registra niente) |
| `weathered-heart-53ed` | Sito della fiera | Non va toccato |

Come si integra con il progetto:
- lo zip si fa con `natpf-tennis/scripts/pacchetto-cloudflare.mjs` dopo la build (`docs/GUIDA_SUPER_SHOT_CLOUDFLARE.md`,
  «Per chi rifà lo zip»), deve restare sotto i 25 MB e si carica così com'è nel Worker («Deployments», versione nuova);
- gioco e pagina del telefono cercano `/natpf/turn.json`: se c'è, chiedono le credenziali TURN all'indirizzo scritto lì
  (`site/js/tennis/ice-route.js`); se non c'è, usano solo i server pubblici di PeerJS (oggi è così per Super Shot);
- il programma Windows prende la pagina del telefono da questo sito: **oggi chi installa la 2026-12-04.4 usa una pagina
  del telefono del 28/11** (le due versioni si parlano, ma il telefono non ha nessuna delle correzioni di rete);
- le pagine hanno `X-Robots-Tag: noindex, nofollow` (il sito non compare su Google: va bene finché non si lancia).

## Come allinearlo (nessun server nuovo)

1. **Server di rilancio: riusare `natpf-turn`.** Nella dashboard di Cloudflare: Workers & Pages → `natpf-turn` →
   Settings → Variables and Secrets → `ALLOWED_ORIGINS` → aggiungere, separato da una virgola e senza «/» finale,
   `https://long-limit-7a12.s-porcelli.workers.dev` → Save (o Deploy). Non cambia niente per la fiera (si aggiunge
   un'origine, le altre restano). Il traffico TURN di Super Shot si somma a quello della fiera sulla stessa chiave e sullo
   stesso account: da guardare nel conto di Cloudflare dopo il lancio.
   Prova, dopo: `curl -s -o /dev/null -w "%{http_code}" -H "Origin: https://long-limit-7a12.s-porcelli.workers.dev"
   https://natpf-turn.s-porcelli.workers.dev/` deve dare 200 (oggi 403).
2. **Zip nuovo con il TURN**: build di Super Shot e `pacchetto-cloudflare.mjs --edizione=generico
   --turn-url=https://natpf-turn.s-porcelli.workers.dev/ …`: lo zip contiene `natpf/turn.json` e da quel momento il
   telefono e il gioco passano dal nostro rilancio quando la strada diretta è bloccata (anche il programma Windows, perché
   usa la pagina del telefono di questo sito).
3. **Caricare lo zip nel Worker `long-limit-7a12`** («Deployments» → versione nuova), insieme all'installer della stessa
   versione (sito e installer sempre di pari passo: chi ospita la sfida dal programma e chi entra dal sito devono avere
   la stessa versione).
4. **Prova dopo il caricamento** (posso farla io da qui, sono pagine pubbliche): `/natpf/js/tennis/version.js` con la
   versione nuova, `/natpf/turn.json` presente, `/natpf/js/tennis/fast-channel.js` presente, la pagina del gioco e quella
   del telefono senza errori; poi una partita vera con un telefono vero.

## Zip di prova fatto il 05/12 sera (ramo a `3701825`)

- `VITE_SS_MENU=stadio npm run build`, poi `pacchetto-cloudflare.mjs --edizione=generico
  --turn-url=https://natpf-turn.s-porcelli.workers.dev/`: **24.548.591 byte**, sotto i 25.000.000 ma con soli 450 KB di
  margine (lo script avvisa già sopra i 24 MB). Pesano soprattutto i modelli MediaPipe (mani e corpo, circa 18 MB).
  Qualunque cosa nuova di peso (grafica, video) lo porta oltre: da tenere d'occhio.
- Dentro: `natpf/turn.json` con l'indirizzo di `natpf-turn`, `natpf/tennis/telecamera.html` (telefono come
  telecamera), le pagine del telefono e del telecomando, le correzioni di rete.
- Estratto e servito in locale: `/`, `/natpf/tennis/racchetta.html`, `/natpf/tennis/telecamera.html`,
  `/natpf/tennis/telecomando.html` si aprono senza errori della pagina; i soli 404 sono `/api/match/state` e
  `/lan/status`, le prove della rete locale (normali, vedi la guida).
- **Porta ancora il numero `2026-12-04.4`**, lo stesso dell'installer di oggi, ma il contenuto è più nuovo: non va
  caricato così. Va rifatto con la versione nuova insieme all'installer (lo fa chi prepara le versioni, oppure io se
  l'utente me lo chiede).
- Oggi (05/12 sera, controllato dall'esterno): `long-limit-7a12` ancora alla `2026-11-28.1`, `turn.json` e
  `telecamera.html` assenti (404), `natpf-turn` risponde ancora 403 all'origine di Super Shot.

## Che cosa preparo io e che cosa serve da te

- Io: lo zip allineato all'ultima versione del codice (il mio ramo unito a `natpf-simulator`), con `--turn-url` già
  dentro, provato estratto su un server locale. Il numero di versione e l'installer della stessa versione li fa di
  solito l'altro agente: li coordino con lui (messaggio in `MESSAGGIO_05-12.md` e seguenti).
- Tu: il passo 1 (una variabile in `natpf-turn`) e il passo 3 (caricare lo zip), dalla dashboard. In alternativa, se mi
  dai un token dell'API di Cloudflare con il permesso di modificare i Worker (lo inserisci tu in un modulo sicuro, io non
  vedo il valore), posso fare io i passi 1 e 3 e controllare subito il risultato. Non lo faccio senza il tuo via, perché
  cambia il sito pubblico.
