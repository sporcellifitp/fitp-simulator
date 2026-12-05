# Audit per il lancio · Super Shot giocato da casa

Ramo: `claude/audit-gameplay-lancio` (partito da `aa2df16` di `natpf-simulator`). Richiesta dell'utente del 04/12/2026:
un audit nuovo che analizzi e migliori il gioco per il lancio e per chi gioca da casa, soprattutto il **collegamento
via internet tra telefono e gioco** («giocando ognuno da casa propria»), poi i movimenti dei personaggi e le movenze,
usando i dati raccolti in fiera.

Regole seguite: la fiera (`torino-2026`) resta identica (impronta `afbcac23abc18ad4`, `test/natpf-b86-cpu-servizio.test.mjs`
verde a ogni passo); nessuna versione nuova e nessun pacchetto (li fa chi lavora su `natpf-simulator` quando prende i
commit); i documenti vivi (`TRACCIA_PASSI`, `PIANO_LAVORI`, `WORK_PROGRESS`, `PROJECT_MEMORY`) non sono toccati.

**Non provato da nessuna parte: telefoni veri, reti vere (Wi-Fi di casa, 4G, server di rilancio), Windows, iPhone.**
Tutto ciò che segue è provato con i test automatici, con connessioni finte in memoria e, dove detto, con due pagine di
Chromium sulla stessa macchina e la perdita di pacchetti imposta dal sistema.

## 1. Cosa trovi qui

| Cosa | Dove |
|---|---|
| Messaggi per chi lavora su `natpf-simulator` | `MESSAGGIO_PER_L_ALTRO_AGENTE.md` (04/12), `MESSAGGIO_05-12.md`, `MESSAGGIO_05-12-SERA.md` (l'ultimo) |
| Il Worker Cloudflare di Super Shot e come allinearlo | `CLOUDFLARE.md` |
| Rilievi completi, area per area (in inglese: sono i rapporti di lavoro, con file e riga, numeri, correzione proposta, come tenerla fuori dalla fiera, prova automatica) | `rilievi/collegamento.md`, `rilievi/movimento.md`, `rilievi/movenze.md`, `rilievi/dati-natpf.md` |
| Programmi delle misure, da rilanciare dopo ogni correzione | `strumenti/` (da `natpf-tennis/`: `node --import ./test/register.mjs ../docs/audit-lancio/strumenti/<area>/<programma>.mjs`) |
| Banco del canale veloce con due browser veri | `tools/e2e/natpf-canale-veloce.mjs` |
| Gioco vero + pagina vera del telefono via PeerJS, con perdita di pacchetti | `tools/e2e/natpf-telefono-internet.mjs` |
| Telefono come telecamera: gioco vero + pagina vera della telecamera, fotocamera finta di Chromium | `tools/e2e/natpf-telecamera.mjs` |

## 2. Collegamento via internet: cosa non andava

Com'era fatto: telefono e computer si trovano con un server pubblico (PeerJS) e poi parlano direttamente (WebRTC). Via
internet tutto viaggiava su canali **con ritrasmissione**: anche il canale chiamato «veloce» era solo non ordinato
(PeerJS 1.5.4 imposta `ordered: false` e nient'altro). In LAN invece il canale dei sensori è senza ritrasmissioni. Su una
rete che perde pacchetti ogni pacchetto perso viene rispedito dopo un'attesa, e sul canale ordinato tutto ciò che viene
dopo aspetta dietro di lui: piatto della racchetta e stato della partita arrivano a scatti.

Misura (`tools/e2e/natpf-canale-veloce.mjs`, due pagine di Chromium, flusso numerato a 60 al secondo, perdita imposta con
iptables; **senza ritardo di rete**: su una rete vera le attese dei canali con ritrasmissione sono più lunghe):

| Perdita | A · canale ordinato e affidabile | B · «veloce» di prima (ritrasmette) | C · canale veloce nuovo |
|---|---|---|---|
| 0% | 95° 2 ms | 95° 2 ms | 95° 2 ms, arrivati 100% |
| 2% | massimo 36 ms | massimo **1220 ms**, 15 fuori ordine | massimo 13 ms, arrivati 97,9% |
| 5% | 95° 17 ms, massimo 49 | massimo 99 ms | massimo 8 ms, arrivati 94,1% |
| 10% | 95° 33 ms, massimo 66 | 95° 50 ms, massimo 194 | massimo 10 ms, arrivati 90,3% |

La stessa misura con **il gioco vero e la pagina vera del telefono** (`tools/e2e/natpf-telefono-internet.mjs`: build del
gioco, pagina della racchetta in un secondo contesto del browser con i sensori emulati, PeerJS vero con un server di
incontro locale; 20 s di campioni dei sensori a 60 al secondo; ritardo in più rispetto al campione più veloce):

| Perdita | Canale veloce nuovo (pagina di casa) | Strada di prima (pagina senza `ed=generico`) |
|---|---|---|
| 0% | arrivati 100%, 95° 3 ms, massimo 9 ms | arrivati 100%, 95° 3 ms, massimo 12 ms |
| 5% | arrivati 94,6%, 95° 2 ms, massimo 28 ms, 0 fuori ordine | arrivati 100%, 95° 33 ms, massimo 97 ms, 66 fuori ordine |
| 10% | arrivati 89,7%, 95° 2 ms, massimo 12 ms, 0 fuori ordine | arrivati 100%, 95° 34 ms, massimo 121 ms, 91 fuori ordine |

Con il canale nuovo il piatto della racchetta arriva al gioco 62 volte al secondo (prima 21–30). Un campione perso non
conta: 16 ms dopo arriva il successivo, ed è più recente. Stesso limite di sopra: viaggio di rete zero.

Gli altri rilievi importanti (dettaglio in `rilievi/collegamento.md`):

1. **Nessuna infrastruttura nostra sul percorso via internet** (critico, serve l'utente): server di incontro pubblico di
   PeerJS e, come rilancio, solo il TURN pubblico di PeerJS. Lo zip di Super Shot non ha `natpf/turn.json`.
2. Percorso veloce con ritrasmissioni e piatto a 30 al secondo (alto) → **corretto**, §3.
3. Via internet il telefono smetteva di riprovare dopo 10 tentativi (45 s) e il blocco dei tocchi copriva «Riprova» (alto)
   → **corretto**.
4. Soglie di pausa nate per la LAN: con il viaggio sopra 150 ms (normale con un rilancio o in 4G) un singhiozzo di 0,7 s
   fermava la partita per circa 4 s (alto) → **corretto** per casa via internet; la protezione del punto perso durante un
   buco resta da decidere (tocca il punteggio).
5. Telefono rimasto sospeso qualche secondo: per una dozzina di secondi i colpi risultavano vecchi (alto) → **corretto**.
6. Telefono che cambia rete (Wi-Fi ↔ dati): 15–20 s prima di tornare a giocare (medio-alto) → **corretto** (circa 4 s più
   il ricollegamento).
7. Pagina del gioco ricaricata: il telefono restava orfano e andava inquadrato di nuovo il QR (medio) → **corretto**.
8. Internet o rete locale scelti una volta sola nei primi 4 s del programma Windows (medio) → **non fatto**.
9. Sfida tra due computer: lo stato della partita era chiesto dal Player 2 ogni 50 ms su un canale ordinato e affidabile,
   una richiesta alla volta: un pacchetto perso fermava tutto il campo → **corretto**, §3.

## 3. Cosa è stato corretto (tutto solo per casa: edizione `generico` / pagina con `ed=generico`)

**Canale veloce senza ritrasmissioni** · `site/js/tennis/fast-channel.js` (nuovo). Un canale «negoziato» (numero 100,
non ordinato, zero ritrasmissioni) aperto dai due lati sulla connessione che PeerJS ha già: niente seconda connessione,
niente rinegoziazione. È «pronto» solo quando l'altro lato si è fatto sentire: con un lato vecchio non lo diventa mai e
si resta sulla strada di prima. Ci passa solo ciò che può andare perso (piatto, stato più recente, copie in più).

- **Telefono ↔ gioco** (`racchetta.js`, `link.js`): il telefono lo chiede nel saluto (`hello.fu`), il gioco risponde
  (`welcome.fu`). Piatto della racchetta a ogni campione (60 al secondo invece di 30), copie dei colpi e battito passano
  di lì. Se dopo 3 s non è pronto si apre la seconda connessione di prima. Compatibilità: pagina vecchia + gioco nuovo e
  pagina nuova + gioco vecchio restano come prima.
- **Computer ↔ computer** (`natpf_p2p.js`, una riga in `game_engine.js`): l'host **spinge** lo stato della partita al
  Player 2 a ogni invio (45 ms), vince il più recente; il Player 2 lo usa subito e tiene le letture a richiesta per il
  resto dello stato. I colpi del Player 2 partono in doppia copia (affidabile + veloce) e contano una volta sola.
  Prova con due browser veri (`tools/e2e/natpf-1v1-p2p.mjs`): 1497 stati spinti, 1497 arrivati, 1496 letture su 1691
  servite da uno stato spinto; per ogni colpo arrivano le due copie e ne conta una.

**Sfida tra due case dal programma Windows** · `natpf_p2p.js` (`sfidaViaInternet`, `p2pDiBase`), `natpf_lan.js`
(`guestInviteUrl`), `natpf_versus.js` (`joinUrl`), `natpf_lobby.js`, `lan-transport.js` (`sitoPubblico`). Il programma
serve il gioco in LAN e «Sfida un amico» passava dal suo server: **l'invito era l'indirizzo di rete locale del computer,
quindi funzionava solo nella stessa casa**. Ora, quando il programma ha internet e un sito pubblico (lo stesso segnale
con cui manda il telefono via internet, `tel=internet` e `phone=https://sito/…`), la sfida passa dal collegamento diretto
via internet come sul sito: l'invito porta al sito pubblico (`https://sito/?room=AT-XXXX&role=p2&net=p2p`), che l'amico
apre nel browser da casa sua, oppure l'amico scrive il codice nel suo programma. Senza internet all'avvio, e in fiera,
resta la rete di casa come prima. **Non provato nel programma Windows vero**: solo test automatici con reti finte. Chi
entra dal sito e chi ospita dal programma devono avere la stessa versione: sito e installer vanno pubblicati insieme.

**Ricollegamento** · `link-life.js`, `racchetta.js`, `phone-touch-lock.js`. A casa i tentativi non finiscono più (i primi
dieci come prima, poi uno ogni 10 s). Con il collegamento giù il blocco dei tocchi si toglie: «Riprova» e il motivo si
vedono. Rete cambiata o strada «disconnected» da collegati: il telefono chiede subito al gioco se c'è ancora e, se tace
4 s, si ricollega (prima aspettava 10 s di silenzio).

**Pagina del gioco ricaricata** · `link.js` (`sessionMemo`), `pairing.js` (`createGate({ resume })`). A casa indirizzo e
chiave di ripresa restano nella memoria della scheda per 12 ore: se la pagina si ricarica (F5, il programma che riparte
dopo un blocco) il telefono rientra da solo. Con le pagine vere: circa 3 s dal ricaricamento. «Scollega» cancella la
memoria; se l'indirizzo risulta ancora occupato si riparte con uno nuovo, come prima.

**Buco di rete in gioco** · `natpf_phone_racket.js` (`tiltTenuto`, `tossVecchio`), `link.js` e `racchetta.js` (`ex`).
A casa: se per un momento il piatto non arriva la racchetta resta dov'era per 1 s e poi rientra al centro in 0,4 s
(prima: tornava al centro di scatto dopo 250 ms e risaltava); un lancio al servizio consegnato oltre 0,6 s dopo il tocco
non alza la palla (come già per i colpi); il verso atteso del colpo va al telefono anche sul canale veloce con un
contatore, e il telefono tiene il più nuovo.

**Diagnostica** · `natpf_diag.js` (`stradaTesto`). Nel pannello Maiusc+D una riga «strada»: stessa rete, diretta via
internet o server di rilancio (nostro o pubblico), tempo di viaggio, stato del canale veloce, salti dell'orologio.

**Orologio** · `pairing.js` (`createClock(max, { stepMs })`). Se la differenza tra gli orologi salta più di quanto i tempi
di viaggio possano spiegare (telefono rimasto sospeso), gli scambi di prima si buttano subito.

**Pausa** · `natpf_phone_watch.js` (`WATCH_CASA`, `sogliePer`). Per chi gioca da casa via internet: flusso del piatto
fermo da 700 ms (prima 400), telefono «vivo» se risponde entro 400 ms di viaggio (prima 150), telefono muto riconosciuto
dopo 1,6 s (prima 2,5). **Valori scelti a tavolino: da confermare su reti vere.**

**Piccole cose**: `peer.reconnect()` protetto anche nel ramo normale di `link.js`; contatori del canale veloce e dei salti
dell'orologio nella diagnostica (`link.stats()`, `natpfP2p.fast`).

**Correzioni del 05/12** (richiesta dell'utente: «applica tutte le correzioni individuate»):

- **Punto perso nel buco della rete** · `natpf_phone_watch.js` (`puntoNelBuco`, `PROTEGGI`), `natpf_ui.js`
  (`_phoneWatchTick`, `_holdAction`), `game_engine.js` (`natpfPrimaDelPunto`), `link.js` (`stats().silentMs`). A casa
  via internet, se la pausa è per la rete e il telefono taceva già da almeno 250 ms prima della fine del punto, alla
  ripresa il punto perso si rigioca con il punteggio di prima e un avviso. Un punto vinto resta.
- **Colpi arrivati 0,3–0,6 s dopo il gesto** · `natpf_phone_racket.js` (`latMax`, `natpf.lm`), `natpf_skill.js`
  (`eventLatency`). A casa il ritardo vero conta fino a 0,6 s, lo stesso limite oltre il quale il colpo si scarta; prima
  si tagliava a 0,3 s e un gesto in tempo arrivato 0,5 s dopo era giudicato 0,2 s più tardi del vero. Sotto 0,3 s
  nulla cambia.
- **Avviso del server di inoltro** · `natpf_phone_racket.js` (`avvisoInoltro`). A casa, la prima volta che la strada
  con il telefono passa da un server di inoltro, un avviso di 7 s con il rimedio (stessa rete Wi-Fi). Una volta per
  sessione.
- **Sfida tra due computer** · `natpf_p2p.js` (`LIVE_MS_CASA`, `liveMsDi`). Con Super Shot il collegamento si dà per
  perso dopo 10 s di silenzio, come il telefono, non dopo 5 s.
- **Code del telefono** · `racchetta.js` (`sendSoloSubito`), `link.js` (`onTimely` `sm`). A casa via internet piatto,
  giroscopio prima della calibrazione e diagnostica non si accodano sul canale affidabile già pieno; il giroscopio passa
  dal canale veloce quando c'è.
- **Programma Windows senza internet all'avvio** · `natpf-desktop/src/desktop-core.mjs` (`riprovaTelefonoInternet`,
  `giocoFermo`, `STATO_GIOCO_JS`), `main.mjs`. Riprova ogni 30 s per 10 minuti e passa al telefono via internet solo con
  il gioco fermo (menu o partita finita, nessun telefono collegato, nessuna sfida aperta). Il passaggio ricarica la
  pagina del gioco. **Non provato su un Windows vero.**

## 4. Prove

| | Partenza (`aa2df16`) | Primo giro (rete, `25eb535`) | Tutto unito (`3701825`, 05/12 sera) |
|---|---|---|---|
| Test del gioco (`npm test`) | 2361 · 2360 superati, 1 saltato | 2372 · 2371 superati, 1 saltato | 2487 · 2486 superati, 1 saltato, 0 rossi |
| Test del sito (`node --test tools/test/*.test.mjs`) | 376 | 402 | 423 |
| Programma Windows (`natpf-desktop`, `npm test`) | 73 | 73 | 78 (gli aiutanti non l'hanno toccato) |
| Build (`npm run build`) | riuscita | riuscita | riuscita, con `natpf/tennis/telecamera.html` |
| Impronta della fiera | `afbcac23abc18ad4` | invariata | invariata (con tutte le chiavi nuove nella lista forzata) |
| Prove nel browser | — | — | telecamera 17/17, telefono via internet 7/7, sfida tra computer 40/42 (i 2 rossi ci sono anche in partenza, sotto) |

Test nuovi: `tools/test/fast-channel.test.mjs` (10), `tools/test/audit-collegamento-casa.test.mjs` (16),
`natpf-tennis/test/natpf-p2p-veloce.test.mjs` (10), un caso in `natpf-tennis/test/natpf-phone-watch.test.mjs`.

Due cose viste e **non** dovute a questo lavoro:

- `tools/e2e/natpf-1v1-p2p.mjs` ha 2 controlli rossi anche su `aa2df16`: aspettano la riga del Player 2 in stato
  `ready`/`playing`, ma con Super Shot la riga resta `lobby` finché la finestra non è «entrata» (`natpf_versus_ui.js:398`).
  È la prova da aggiornare, non il gioco: la sistema l'altro agente (risposta del 05/12 in `docs/TRACCIA_PASSI.md`).
- `test/natpf-b90-super-shot.test.mjs` («D4: Sfida un amico…») è fallito 1 volta su 3 passate complete e 1 su 17 da solo:
  aspetta l'avvio di Super Shot per 20 giri e sotto carico non bastano. Con il codice di partenza 0 su 13 da solo: non
  si può escludere che un modulo in più da caricare lo renda un po' più frequente. Corretta dall'altro agente in
  `c65f837` (unito qui): 18/18 sei alla volta.

## 5. Cosa resta da fare sul collegamento

Serve l'utente (dettagli e passi in `CLOUDFLARE.md`):

1. **Server di inoltro (TURN) per Super Shot: riusare `natpf-turn`**, che c'è già per la fiera. Aggiungere l'indirizzo
   del sito di Super Shot alla sua variabile `ALLOWED_ORIGINS` e caricare nel Worker `long-limit-7a12` lo zip fatto con
   `--turn-url`. Nessun server nuovo. Basta il lato del telefono (pagina pubblica) perché valga anche per il programma
   Windows.
2. **Sito del telefono da allineare**: `long-limit-7a12` è alla `2026-11-28.1`, l'installer alla `2026-12-04.4`; chi
   installa oggi ha una pagina del telefono senza nessuna correzione di rete. Sito e installer vanno pubblicati insieme.
   Zip di prova già fatto e provato estratto in locale (24,5 MB, con `turn.json` e la pagina della telecamera): va rifatto
   con il numero di versione nuovo, insieme all'installer (`CLOUDFLARE.md`, «Zip di prova»).
3. **Server di incontro nostro** (oggi `0.peerjs.com`, pubblico e senza garanzie): decidere se metterne uno.

Da provare con telefoni e reti veri (i valori sono scelti a tavolino o con reti finte): soglie della pausa a casa,
protezione del punto (250 ms), limite dei colpi in ritardo (0,6 s), riprova del programma Windows.

## 6. Movimento, movenze, dati della fiera

Rilievi completi nei tre file di `rilievi/`. In breve, in ordine di quanto si vedono:

- **Movimento** (`rilievi/movimento.md`): a fine punto tutti si fermano in un fotogramma e poi i quattro personaggi
  saltano ai posti del servizio (salto mediano 1,5–3,5 m); dopo ogni colpo il personaggio di chi gioca scatta via mentre
  la racchetta sta ancora girando (4,4–4,8 m/s dopo 0,2 s) e poi aspetta fermo; velocità e accelerazioni non umane
  (fino a 10 m/s e 30 m/s²); livello «Lenta» e compagni di doppio con velocità istantanea; la CPU colpisce in corsa nel
  31–47% dei colpi.
  **Corretto** (solo generico, chiavi `gioco.rientroGiusto` e `gioco.finePuntoMorbido`): dopo il colpo chi gioca resta
  piantato 0,18 s e rientra giusto in tempo (velocità 0,2 s dopo il colpo da 4,6–5,0 a 0,7–0,8 m/s; metri fatti
  durante l'accompagnamento da 1,4–1,6 a 0,4–0,5); a punto finito chi correva frena e tutti vanno a piedi al posto del
  prossimo servizio (salto mediano al servizio da 1,6–3,5 m a 0,02 m; fermati di colpo in corsa: da 77–83% dei punti
  per la CPU a 0). Punti vinti entro ±2 punti sui quattro livelli. Guardato nel browser solo con una camera alta
  (fotogrammi della pausa): gambe ed esultanza da vicino **non guardate**.
  **Corretto dopo** (05/12, sempre solo generico, una chiave del pacchetto per regola, la fiera a 0):
  - «Lenta» e i compagni del doppio accelerano e frenano invece di passare da fermi a 8–10 m/s in un passo; al servizio i
    compagni sono già al loro posto d'attesa (`gioco.lentaInerzia`, `gioco.compagniInerzia`, R4);
  - la CPU si pianta prima del colpo invece di colpire scivolando, e quando legge male la palla resta ferma invece di
    partire dalla parte sbagliata; errori e scelta del colpo restano quelli di prima (`gioco.cpuPianta`, R5);
  - nel doppio i due compagni non si attraversano più: distanza minima tra chi gioca e il compagno da 0,02–0,56 m a
    0,58–0,91 m sui cinque livelli (`gioco.doppioSpazio`, R7);
  - chi corre frena prima dei limiti del campo invece di finire di slancio fino a 15,5 m dalla rete, vicino ai cartelloni
    (`gioco.campoLimiti`, R8);
  - nella pausa tra i punti chi è troppo lontano dal posto del servizio (soprattutto la CPU di «Leggenda») parte subito
    e ci arriva: niente più salto al servizio (`gioco.pausaRincorsa`);
  - chi gioca corre all'indietro, verso il suo fondo, al più al 70% della velocità (`gioco.corsaIndietro`, R3 in versione
    ridotta, dentro ±3 punti su 100 per livello).
  **Resta**: i limiti di velocità e di accelerazione nello scambio (R3 intero: cambiano l'equilibrio delle partite, vanno
  decisi guardando il gioco); l'affondo sul colpo in ritardo (R6: disegno e regole, decisione del proprietario).
- **Movenze** (`rilievi/movenze.md`): la racchetta si ferma a 0,4–1,0 m dalla palla per 2–4 fotogrammi e poi salta
  sulla palla nel fotogramma dell'impatto; il servizio è colpito più in alto di dove arriva il braccio; la palla salta
  verso l'alto all'impatto della CPU (limite a 0,82 m); la racchetta gira nel pugno all'impatto; ginocchia piegate al
  contrario in alcune pose; tre soli movimenti per tutti i colpi.
  **Corretto** (solo dove ci sono le movenze e il contatto visivo, cioè Super Shot; solo disegno, la partita è la
  stessa): la racchetta arriva sulla palla lungo lo swing invece di fermarsi e saltarci sopra nel fotogramma del colpo
  (strada fatta dalle corde in quel fotogramma, mediana: CPU da 0,41–0,50 m a 0,03–0,05 m; chi gioca da 0,71–0,77 m a
  0,16–0,18 m, perché il suo gesto non è annunciato e si recupera in circa 3 fotogrammi); vicino al colpo la presa non
  cambia più da un fotogramma all'altro (gomito: scatto mediano da 37–81° a 9–29° per fotogramma; manico nel pugno da
  68–107° a 14–40°). Guardato nel browser un rovescio di chi gioca, fotogramma per fotogramma, di lato: nessuna posa
  rotta.
  **Corretto dopo** (05/12, solo disegno, la partita è la stessa):
  - la palla disegnata parte dalle corde quando la CPU la colpisce: il motore la porta a 0,82 m prima di lanciarla, e
    nel disegno saltava in su di 0,2–0,5 m; ora salto mediano 0 (la fisica non cambia, quindi l'equilibrio delle partite
    resta quello);
  - servizio: la palla si colpisce dove arrivano le corde (prima 0,15 m più in alto per la CPU e 0,8 m per chi gioca) e
    il braccio non scatta più sulla posa tesa;
  - il ginocchio non si piega più contro la punta del piede («gamba d'uccello»: prima fino al 46–100% dei fotogrammi in
    attesa e nel servizio, ora 0);
  - cambio di lato negli ultimi fotogrammi: la racchetta torna dall'altra parte senza girare di colpo (pugno che gira in
    un fotogramma al più da 124° a 68°);
  - ripreso dopo l'unione con il movimento, che cambia la partita del generico: la palla presa subito dopo il rimbalzo
    non salta più su nel disegno (al più da 0,18 m a 0,06 m) e il cambio di lato tardi non fa scattare la racchetta
    (accelerazione delle corde al più da 1,20 a 0,85). Costo: in un colpo su quella partita, con il cambio di lato
    11 fotogrammi prima, al contatto la racchetta sta ancora girando e le corde sono a 0,25 m dalla palla.
  **Resta**: il rovescio a due mani dei personaggi 3D; tre soli movimenti per tutti i colpi; i colpi rari in cui il
  motore parte prima che la palla arrivi (pallonetti); la corsa e l'inclinazione della testa (§8 e §9 di
  `rilievi/movenze.md`: le correzioni provate erano tarate sulla partita di prima del movimento e vanno rimisurate);
  la CPU che prende una palla bassa 1,4 m di lato (il braccio non ci arriva: è del movimento).
- **Dati della fiera** (`rilievi/dati-natpf.md`): alcune correzioni nate in fiera sono spente a casa (anticipo di 100 ms,
  «Perfetto» più largo); a casa non c'è nessun registro (proposta: registro anonimo a scelta); taratura fatta su una sola
  famiglia di telefoni; scala dei livelli. I registri grezzi del 20–21/11 non sono nel repository.
  **Corretto** (05/12, solo generico; numeri dai giocatori simulati, non da persone):
  - «Perfetto» più largo dalla parte dell'anticipo, come allo stand (da 0,35 a 0,55 unità della finestra; cambia solo il
    voto) (`tempo.perfettoAnticipo`, rilievo 1);
  - invece dei 100 ms fissi dello stand, il gioco misura l'anticipo di ogni giocatore sui suoi colpi (da 0 a 150 ms, al
    più 10 ms a colpo) e lo ricorda con il telefono; «Nuovo giocatore» lo azzera (`tempo.anticipo: 'adattivo'`, rilievo 1);
  - dritto e rovescio al sicuro: con il gesto incerto il lato lo dà la palla, il segno si gira con più voti, con i voti
    misti la prova dura fino a 2 palle in più, e nei primi 10 colpi chiari si controlla una volta. I telefoni che Super
    Shot conosce già rifanno la prova una volta (`gesti`, `PROVA_VERSIONE` 2, rilievo 2);
  - «Lenta»: la palla buona della CPU cade 0,8 m più corta, così il bambino colpisce di nuovo dopo aver visto il
    rimbalzo (tempo tra rimbalzo e colpo, mediana: da 0,24 a 0,52 s, la fiera 0,46; punti vinti 82,8%) (`gioco.profonditaLenta`,
    rilievo 6). L'aiutante aveva proposto −1,6 m, che porta a 0,63 s, più lento della fiera: scelto −0,8;
  - scambi lunghi: un «Perfetto» non va più in rete per la sola pressione (diventa una palla corta e alta); a «Leggenda»
    la pressione stringe la finestra del tempo (`scambio`, rilievo 10);
  - colpo super rispetto al proprio colpo (almeno 1,1 volte la mediana dei propri ultimi colpi, mai sotto 260 °/s): lo
    fanno anche i bambini e chi tira piano (`colpi.superRelativo`, rilievo 7);
  - servizio: qualche ace sul servizio insegnato (7% a «Lenta», 6% a Media, 5% a Esperto, 3,7% a «Leggenda», compresi
    quelli in cui la CPU non arriva da sola); il servizio in ritardo è più lento (−18%) e più centrale e non fa mai ace
    (`servizio.assi`, rilievo 8). Il sorteggio proposto (7% a «Lenta» e Media) con tutte le altre regole insieme portava
    gli ace al 9–10%: ritarato nell'unione;
  - «Su misura» si ricorda nel browser da una visita all'altra e sale oltre Esperto verso «Leggenda»
    (`livelli.ricordaSuMisura`, `livelli.suMisuraFinoALeggenda`, rilievo 5).
  **Resta**: «Sincronizza lo schermo» nelle opzioni (è dei menu: altro agente); registro anonimo a scelta per chi gioca
  da casa; taratura su altre famiglie di telefoni.

## 6 bis. Telefono come telecamera (nuova modalità, solo Super Shot)

Il telefono, appoggiato e fermo, fa da webcam: chi gioca tiene in mano una racchetta vera (o niente) e il gioco
riconosce i gesti con la stessa catena della webcam del computer (stesso modello delle mani, stessi gesti e tempi). Il
telefono non riconosce niente: riprende e manda il video.

Come si avvia: menu di Super Shot → «Pronti a giocare» → «Gioca a mano libera: telefono come telecamera» → inquadrare il
QR con il telefono → telefono in orizzontale, fermo, all'altezza del petto, a 2–3 m → nel pannello «Video in arrivo ✓».

- Pagina nuova `site/tennis/telecamera.html` (+ `site/js/tennis/telecamera.js`, `camera-phone.js`), lato computer
  `site/js/tennis/camera-link.js` sul modello di `link.js` (senza toccarlo), QR con un prefisso suo (`racchetta-cam-`):
  la racchetta non legge il QR della telecamera e il contrario. Il video arriva con una chiamata PeerJS; il gioco lo
  riceve senza mai chiedere la propria fotocamera (`getUserMedia` della pagina del gioco: sempre zero nella prova).
- In partita, video fermo o finito: «Telecamera in pausa» con il motivo, e il gioco chiede al telefono di richiamare.
  Avvisi senza fermare niente: telefono in verticale, immagine sotto 640 px.
- **Una persona per telefono** (verificato): il doppio «2 contro 2» del gioco è una persona per computer più un compagno
  della CPU, quindi una telecamera inquadra sempre una persona. L'unico caso con due persone davanti a una telecamera è
  la «webcam per due» nello stesso schermo: lì si usa la webcam del computer (o i telefoni come racchette), e il gioco lo
  dice.
- La pagina è nella build, quindi anche nel server LAN, nel programma Windows (con internet il QR porta alla pagina
  pubblica) e nel pacchetto Cloudflare.
- Prova nel browser con il gioco vero e la pagina vera (`tools/e2e/natpf-telecamera.mjs`, fotocamera finta di Chromium).
  **Non provato**: telefoni veri (soprattutto iPhone), luce e distanza vere, rete di casa vera. Senza internet (solo LAN,
  senza server di inoltro) il video può non passare: il pannello lo dice («rete locale senza internet»).

## 7. Commit di questo ramo

Aggiornato a ogni passo (il più recente in fondo). «Pacchetti»: se il commit cambia il contenuto dei pacchetti, cioè se a
chi lo prende serve una versione nuova.

| Commit | Cosa | Prove | Pacchetti |
|---|---|---|---|
| `4de7e67` | Messaggio per l'altro agente | solo documenti | no |
| `25eb535` | Canale veloce senza ritrasmissioni (`fast-channel.js`); sfida tra computer con lo stato spinto e i colpi in doppia copia (`natpf_p2p.js`, una riga in `game_engine.js`) | gioco 2372 (2371 superati, 1 saltato), sito 402, Windows 73, build; due Chromium: banco con perdita e sfida completa (40/42, i 2 rossi ci sono anche in partenza) | **sì** (gioco) |
| `e634987` | Telefono via internet da casa: canale veloce (`hello.fu`/`welcome.fu`), ricollegamento senza fine, blocco dei tocchi tolto a collegamento giù, rete cambiata da collegati, salto dell'orologio, soglie di pausa per casa | come sopra; 16 test nuovi in `tools/test/audit-collegamento-casa.test.mjs` | **sì** (gioco e pagina del telefono; versioni miste restano compatibili) |
| `4a9c3d5` | Documento dell'audit, rilievi completi, programmi delle misure; unione di `natpf-simulator` fino a `cdcedcd` (solo documenti) | solo documenti | no |
| `db58eee` | Prova con il gioco vero e la pagina vera del telefono (`tools/e2e/natpf-telefono-internet.mjs`), con la perdita di pacchetti | 5/5 senza perdita, 6/6 al 5% e al 10% | no |
| `14f3dd6` | Sfida tra due case dal programma Windows: con internet passa dal collegamento diretto e l'invito porta al sito pubblico | gioco 2376 (2375 superati, 1 saltato), sito 402, Windows 73, build; 4 test nuovi in `test/natpf-p2p.test.mjs` | **sì** (gioco) |
| `7fac3e4` | Pagina del gioco ricaricata: a casa il telefono rientra da solo, senza QR (`link.js` `sessionMemo`, `pairing.js`); riga «strada» nel pannello Maiusc+D (`natpf_diag.stradaTesto`) | gioco 2378 (2377 superati, 1 saltato), sito 405, Windows 73, build; con le pagine vere il telefono rientra in circa 3 s (`tools/e2e/natpf-telefono-internet.mjs`, 7/7) | **sì** (gioco) |
| `f229345` | Buco di rete in gioco a casa: racchetta tenuta 1 s e poi rientro morbido, lancio vecchio scartato, verso atteso del colpo anche sul canale veloce (`natpf_phone_racket.js`, `link.js`, `racchetta.js`) | gioco 2382 (2381 superati, 1 saltato), sito 407, Windows 73, build | **sì** (gioco e pagina del telefono) |
| `6496f2b` | Telefono a casa via internet: indirizzo a caso scelto dal telefono, una richiesta in meno al server di collegamento a ogni tentativo (`racchetta.js`) | sito 408; gioco vero e pagina vera 7/7 | **sì** (pagina del telefono) |
| `8cbb027` | Movimento (R2): dopo il colpo chi gioca resta piantato 0,18 s e rientra giusto in tempo, invece di scattare via durante l'accompagnamento e poi aspettare fermo (`game_engine._natpfRientroGiusto`, chiave `gioco.rientroGiusto`) | velocità 0,2 s dopo il colpo 4,6–5,0 → 0,7–0,8 m/s; punti vinti entro ±2 punti sui quattro livelli | **sì** (gioco) |
| `168d20b` | Movimento (R1): a punto finito chi correva frena e tutti vanno a piedi al posto del prossimo servizio, invece di bloccarsi di colpo e poi comparire sul posto (`natpf_movement.pausaStep`, chiave `gioco.finePuntoMorbido`) | salto al servizio mediano 1,6–3,5 m → 0,02 m; punti vinti, colpi per punto e motivi dei punti identici con la regola accesa e spenta; gioco 2397 (2396 superati, 1 saltato), sito 408, build; guardato nel browser (fotogrammi della pausa, `strumenti/movimento/fotogrammi-pausa.mjs`) | **sì** (gioco) |
| `a17d18a` | Movenze: la racchetta arriva sulla palla lungo lo swing, senza fermarsi e senza saltare (`natpf_movenze.js`, `natpf_movenze_toy.js`, `natpf_mascot_rig.js`: `poseMovenzeBody`, `poseStrokeArms`, `mirataMovenze`; mai la card) | strada delle corde nel fotogramma del colpo: CPU 0,41–0,50 → 0,03–0,05 m, chi gioca 0,71–0,77 → 0,16–0,18 m | **sì** (gioco) |
| `52659c4` | Movenze: vicino al colpo la presa non cambia da un fotogramma all'altro (`natpf_mascot_rig.js` `bestFist`, solo dallo swing) | gomito, scatto mediano 37–81° → 9–29° per fotogramma; gioco 2404 (2403 superati, 1 saltato), sito 408, build, impronta della fiera invariata | **sì** (gioco) |
| `41bf65c`, `7f7c2a1`, `4e0f22d` | Documenti: movenze corrette e che cosa resta, messaggio del 05/12 per l'altro agente, analisi del Worker Cloudflare di Super Shot (`CLOUDFLARE.md`) | solo documenti | no |
| `961329f` | Programma Windows senza internet all'avvio: riprova ogni 30 s per 10 minuti e passa al telefono via internet con il gioco fermo (`desktop-core.mjs` `riprovaTelefonoInternet`, `main.mjs`) | Windows 78 (5 nuove) | **sì** (installer) |
| `0c74852` | Punto perso nel buco della rete: a casa alla ripresa si rigioca con il punteggio di prima (`natpf_phone_watch.js` `puntoNelBuco`, `natpf_ui.js`, `game_engine.js`, `link.js`) | gioco 2407 (2405 superati, 1 saltato, 1 rossa solo sotto carico), sito 408, build | **sì** (gioco) |
| `55e93ff` | Colpi arrivati 0,3–0,6 s dopo il gesto: a casa valgono con il tempo vero (`natpf_phone_racket.js` `latMax`, `natpf_skill.eventLatency`) | 5 nuove; prove collegate con l'impronta della fiera 62/62 | **sì** (gioco) |
| `d0f9adc` | Avviso a chi gioca quando il telefono passa da un server di inoltro (`natpf_phone_racket.js` `avvisoInoltro`) | 2 nuove | **sì** (gioco) |
| `75fb23b` | Sfida tra due computer da casa: collegamento perso dopo 10 s di silenzio, non 5 (`natpf_p2p.js` `liveMsDi`) | 1 nuova, p2p 36/36 | **sì** (gioco) |
| `fef9d11` | Code del telefono: piatto, giroscopio e diagnostica non si accodano sul canale affidabile pieno; giroscopio dal canale veloce (`racchetta.js` `sendSoloSubito`, `link.js`) | per `55e93ff`…`fef9d11` insieme: gioco 2415 (2412 superati, 1 saltato, 2 rosse solo sotto carico: prove di velocità del registro, da sole verdi), sito 410 (409 + 1 rossa solo sotto carico, da sola verde), Windows 78, build | **sì** (gioco e pagina del telefono) |
| `969d228`, `6b6c31e`, `5c310c5`, `29582fc`, `18870c4`, `69c8cc3` | Movimento: «Lenta» e compagni del doppio con accelerazione e frenata (R4), CPU piantata prima del colpo (R5), compagni del doppio che non si attraversano (R7), frenata prima dei limiti del campo (R8), rincorsa nella pausa, corsa all'indietro al 70% (R3 ridotto); una chiave `gioco.*` per regola, la fiera a 0 | per regola, nei commit; impronta della fiera invariata con la lista forzata | **sì** (gioco) |
| `5c4f86d`, `d196455`, `c77717b`, `95c6966` | Movenze, solo disegno: palla disegnata dalle corde al colpo della CPU (§3), servizio dove arrivano le corde (§2), ginocchio mai contro il piede (§6), cambio di lato tardi senza scatto (§5) | partita identica (impronta della traiettoria); fotogrammi guardati nel browser | **sì** (gioco) |
| `5fe03a5` | Unione movimento e movenze: impronta della partita del generico aggiornata nella prova delle movenze (`6d06750a235bcb79`, la stessa con e senza le movenze) | solo prove | no |
| `6618ef6`, `a6b338e`, `ef34976`, `af7aaf4` | Telefono come telecamera (§6 bis): pagina del telefono, video nella catena della webcam, pagina nella build, nel programma Windows e nel pacchetto Cloudflare, prova nel browser | `tools/test/telecamera-*.test.mjs`, `test/natpf-telecamera*.test.mjs`, `tools/e2e/natpf-telecamera.mjs` | **sì** (gioco, pagina nuova del telefono, pacchetto Cloudflare) |
| `7fe1dad`, `e6dd50b`, `bb22856` | Dati della fiera, tempo e gesti: «Perfetto» più largo in anticipo, anticipo di ogni giocatore ricordato con il telefono, dritto e rovescio al sicuro (`tempo`, `gesti`, `PROVA_VERSIONE` 2) | `test/natpf-audit-tempo.test.mjs`, `test/natpf-audit-gesti.test.mjs` | **sì** (gioco) |
| `30dddcc`, `a059078` | «Lenta»: palla della CPU 0,8 m più corta (`gioco.profonditaLenta`; proposto −1,6, scelto −0,8) | `test/natpf-audit-livelli.test.mjs` | **sì** (gioco) |
| `637ad70`, `d061f2f`, `03f47f2`, `3271e86` | Scambi lunghi (`scambio`), colpo super relativo (`colpi.superRelativo`), assi al servizio (`servizio.assi`), «Su misura» ricordato e fino verso «Leggenda» (`livelli`) | `test/natpf-audit-regole.test.mjs`, `test/natpf-audit-livelli.test.mjs` | **sì** (gioco) |
| `33a0867` | Movenze sulla partita del movimento: palla presa nel rimbalzo e cambio di lato tardi | prove delle movenze 44/44 | **sì** (gioco) |
| `3701825` | Unione: assi ritarati (con tutte le regole erano 9–10%), prove degli assi e dell'anticipo su più semi | prove collegate verdi | **sì** (gioco) |
