# A3 · Trasporto, pairing, sessione e infrastruttura (audit in sola lettura)

Repository: `/home/user/fitp-simulator`, branch `claude/vibrant-cerf-nvguw5` = `origin/natpf-simulator` @ `7714fbff`
(29/11/2026). Versione di build dichiarata: `NATPF_BUILD = '2026-11-28.1'` (`site/js/tennis/version.js:3`).
Nessun file del repository è stato toccato (`git status` pulito prima e dopo).

**Legenda delle etichette**
- **FATTO**: letto nel codice alla riga citata.
- **DICHIARATO**: scritto in un commento, documento o messaggio di commit; non verificato qui.
- **MISURATO**: numero ottenuto con una misura. «(doc)» = misura riportata da un documento del repository con il suo
  metodo, non ripetuta qui; «(audit)» = misura fatta in questo audit.
- **IPOTESI**: deduzione mia, da verificare.

Attenzione ai nomi: nel repository «link.js» è il **lato computer** del collegamento con il telefono (anche se sta in
`site/js/tennis/`), mentre il lato telefono è `site/js/tennis/racchetta.js` (FATTO: `link.js:1-2`, `racchetta.js:345-406`).
`natpf_net_play.js` NON riguarda la rete informatica: è il «gioco a rete» del tennis (volée, salita a rete)
(FATTO: `natpf-tennis/src/natpf/natpf_net_play.js:1-12`).

---

## 0. Sintesi (per chi ha poco tempo)

1. **Un solo trasporto dati: WebRTC DataChannel**, in due varianti scelte dall'indirizzo (`?lan=1`):
   - **LAN** (programma Windows/pacchetto LAN): segnalazione via **WebSocket** sul PC (`/lan-signal`), poi
     `RTCPeerConnection` senza STUN/TURN con due canali: `control` (ordinato, affidabile) e `motion` (non ordinato,
     `maxRetransmits: 0`). FATTO `lan-transport.js:2,11,19`, `tools/lan/server.mjs:39-65`.
   - **Internet** (pacchetto Cloudflare): **PeerJS 1.5.4** con il server di segnalazione pubblico `0.peerjs.com`,
     ICE = TURN di Cloudflare (se configurato) → STUN Google/Cloudflare → TURN pubblici PeerJS UDP/TCP; connessione
     principale `reliable: true` più una seconda connessione «fast-…» `reliable: false` (in PeerJS 1.5.4 = solo non
     ordinata). FATTO `link.js:46-59`, `racchetta.js:378,570-580`; versione PeerJS FATTO nel file vendor.
   - Il WebSocket **non porta mai dati di gioco**: solo offerte/risposte/candidati. Nessun fallback automatico
     LAN↔internet: la modalità è decisa dall'URL. FATTO `lan-transport.js:2`, `link.js:160`.
2. **Protocollo applicativo JSON a messaggi brevi** (`{ t: '<2-3 lettere>', … }`) più un **pacchetto binario
   sensori di 52 byte a 40 Hz** solo in LAN. Circa 25 tipi telefono→computer e 20 computer→telefono, **molti con
   semantica tennis** (`sw` colpo con dritto/rovescio/lob/slice, `toss`, `fo` piatto della racchetta, fasi
   `serve/toss/play`). Versionamento: nessuna negoziazione; capacità con campi facoltativi («le pagine di prima
   ignorano») e **ricarica automatica della pagina del telefono se la build differisce** (`bv`).
3. **Pairing**: QR con `#s=<id sessione 130 bit>&k=<codice monouso>` nel frammento (non arriva ai server); il primo
   telefono che presenta il codice riceve una **chiave di ripresa** (sessionStorage). Varianti per fiera (posti fissi
   p1/p2 con conferma dello staff e prova HMAC-SHA-256) e telecomando dello staff (stessa logica). FATTO
   `pairing.js:17-63`, `stand-pairing.js`, `remote-pairing.js`.
4. **Non esiste una macchina a stati unica della «sessione controller»**: lo stato è distribuito tra
   `link.L.state` (computer), `linkState` (telefono), `L.phone` (stato sensori/calibrazione dichiarato dal telefono),
   la fase `ph`, la macchina di pausa `createPhoneWatch` (ok/paused/countdown) e le schede «pronto»
   (off/prep/ready/ko). Heartbeat 1 s su entrambi i lati, caduta dopo **10 s di silenzio vero** (B45.1).
5. **Disconnessione durante il punto**: pausa immediata (pagina nascosta) o dopo 300 ms, ripresa dopo 700 ms stabili
   + conto 2,4 s, **punto rigiocato** se il problema è iniziato nello scambio/lancio. FATTO `natpf_phone_watch.js:16-127`,
   `natpf_ui.js:809-845`.
6. **Bug storici**: «Connessione persa» ripetuta via TURN (fix `4b28d3ae`, 29/10), telefono «Pronto» con lo schermo
   spento (fix `3ef25ed0`, 06/11), cadute in fiera per controllo di vita a 5 s/chiosco/limite tentativi (fix B45.1
   `506ec412`→versione `bb9a4b33`, B45.2 →`4dc7a6d4`), standby/uscita da Chrome (B51 `d77f21cf`, app Android B52/B71
   `69a79525`/`5bfdd5ac`, B76 `4c6b8977`). La frase esatta «loop tra pronto e connessione persa» **non compare** in
   documenti o commit (FATTO, ricerca `git log --grep`/`grep docs`): vedi §6 per la ricostruzione.
7. **Test eseguiti in questo audit**: 11 file di test del sito sul collegamento → **106/106 verdi**; 14 file di test
   del gioco su p2p/ready/watch/cadute/edizione/aggiornamenti → **134/134 verdi** (MISURATO audit, Node 22.23.5).
8. **Riuso multisport**: lo strato trasporto/pairing/heartbeat/TURN/LAN/Electron/Android è quasi indipendente dallo
   sport; il protocollo dei messaggi, `link.js` (contiene `racketMotion` e il parser del colpo), `natpf_phone_racket.js`
   (1481 righe), la pagina del telefono e i percorsi `/tennis/racchetta.html` cablati (anche nell'app Android) sono
   legati al tennis. Rischi principali in §10.

---

## 1. Mappa dei componenti

| Strato | File | Ruolo | Legato al tennis? |
|---|---|---|---|
| Trasporto LAN | `site/js/tennis/lan-transport.js` (76 righe) | `LanPeer`/`LanConnection`: API compatibile PeerJS sopra WebSocket di segnalazione + RTCPeerConnection, canali `control`/`motion` | No |
| Trasporto internet | PeerJS 1.5.4 vendor (`site/js/vendor/peerjs.min.js`), `link.js:46-59` | segnalazione cloud, ICE | No |
| ICE/TURN | `site/js/tennis/ice-route.js` (199), `natpf-tennis/cloudflare/turn-worker.js` (105) | credenziali TURN Cloudflare temporanee, strada scelta (getStats) | No |
| Server LAN | `tools/lan/server.mjs` (71), `launcher.mjs`, `certificato.mjs`, `storage.mjs`, `desktop.mjs`; `natpf-tennis/lan/server.mjs`, `game-handler.mjs` | HTTPS 8443, `/lan/status`, `/lan-signal` (WS), file statici, relay 1v1 | Parziale (redirect `/tennis/?lan=1`, `tools/lan/server.mjs:30`) |
| Sessione computer↔telefono, lato computer | `site/js/tennis/link.js` (539) | Peer del computer, gate, accettazione, heartbeat, orologio, dedup colpi, `racketMotion` | **Sì** (parser `sw`, `fo`, `pr`, `toss`, `racketMotion`) |
| Sessione, lato telefono | `site/js/tennis/racchetta.js` (1189), `racchetta.html` | connessione, ripresa, invio sensori/colpi, UI | **Sì** |
| Regole del collegamento | `link-life.js` (109) | controllo di vita, tentativi, motivi di caduta | No |
| Pairing | `pairing.js` (89), `stand-pairing.js` (166), `remote-pairing.js` (174) | QR, gate, chiave di ripresa, HMAC, orologio | No (solo prefissi «racchetta-…») |
| Telecomando staff | `remote-link.js` (240, computer), `remote-client.js` (182), `telecomando.js` (183, telefono) | comandi di navigazione | Poco (comandi `cpu`, `recal`, `gestures`) |
| Telefono acceso | `phone-keep.js` (96), `natpf_wake_lock.js` (19) | Wake Lock, sensori fermi, velo di ripresa | No |
| Integrazione gioco | `natpf-tennis/src/natpf/natpf_phone_racket.js` (1481) | traduce eventi del link in eventi del motore, manda `cfg/ph/ev/ex/nx/nm/bv/tl` | **Sì** |
| Salute/pausa | `natpf_phone_watch.js` (217), `natpf_ready.js` (118), `natpf_ready_go.js` (265), `natpf_pause.js` (85) | pausa/ripresa, «Sono pronto», schede | Poco («punto rigiocato») |
| 1v1 tra computer (gioco) | `natpf_p2p.js` (495), `scripts/match-relay.mjs` (343), `natpf_versus.js` (344), `natpf_lan.js` (39) | relay HTTP `/api/match/*` (LAN/Vite) o RPC su PeerJS (sito statico) | Sì (snapshot del motore) |
| 1v1 tra computer (vecchio sito) | `site/js/tennis/session.js` (141), `net.js` (84) | host/guest PeerJS, snapshot 30/s | Sì; **non usati da natpf-tennis** (FATTO: importati solo da `site/js/tennis/main.js:14-15`) |
| Edizioni/prodotti | `natpf_edition.js` (156), `edizioni/*.js`, `edizione-telefono.js` (41), `natpf-desktop/src/prodotto.mjs` (95) | fiera vs generico | Dati |
| Desktop | `natpf-desktop/src/main.mjs` (735), `preload.cjs`, `aggiornamenti.mjs` (538) | guscio Electron, server LAN in-process, aggiornamenti R2 | No |
| Android | `RacketLink.java` (100), `NuovoAbbinamento.java` (129), `MainActivity.java` (750), `RisveglioSchermo.java`, `SensoriNativi.java` | WebView della pagina del telefono, Fissa app, sensori nativi | Path `/tennis/racchetta.html` cablato |
| Cloud | `natpf-tennis/cloudflare/turn-worker.js`, `registro-worker.js` (524), `scripts/pacchetto-cloudflare.mjs` | TURN, registro dello stand su R2, zip < 25 MB | No |

---

## 2. Trasporti (domanda 1)

### 2.1 Canali effettivi

| Modalità | Segnalazione | Canale affidabile | Canale «veloce» | Binario sensori | Fonte |
|---|---|---|---|---|---|
| **LAN** (`?lan=1`) | WebSocket `wss://<PC>:8443/lan-signal`, messaggi `register/registered/signal/error` | DataChannel `control`, `ordered: true` (affidabile) | stesso PeerConnection, DataChannel `motion`, `ordered: false, maxRetransmits: 0` (davvero non affidabile) | sì, ArrayBuffer 52 byte sul canale `motion` | FATTO `lan-transport.js:19,30,44-46,50-76`; `tools/lan/server.mjs:39-65` |
| **Internet** | PeerJS cloud (`0.peerjs.com`, default della libreria; `?peer=host:port` per le prove) | `peer.connect(id, { reliable: true, serialization: 'json' })` | **seconda** DataConnection `label: 'fast-…'`, `reliable: false` → in PeerJS 1.5.4 solo `ordered: false`, **con ritrasmissioni** | no (giroscopio in JSON `sm` a 30 Hz, piatto `fo` a ~30 Hz) | FATTO `racchetta.js:378,570-580,797,802-803`; DICHIARATO sul comportamento di PeerJS `link.js:13-15` |
| 1v1 computer↔computer (gioco, sito statico) | PeerJS cloud, Peer `natpf-sfida-<stanza>` | DataConnection `reliable: true`, RPC `rq/rs` che replica `/api/match/*` | — | — | FATTO `natpf_p2p.js:14-17,108-167,305` |
| 1v1 computer↔computer (LAN/Vite) | — | **HTTP fetch** al relay `/api/match/*`, `/api/racket/*` (polling ogni 50 ms) | — | — | FATTO `natpf-tennis/lan/game-handler.mjs:40`, `motion_controls.js:96,1524`; DICHIARATO `match-relay.mjs:1-4` |
| Telecomando staff | come la racchetta (LAN o PeerJS) | `reliable: true` | — | — | FATTO `remote-client.js:72`, `remote-link.js:40-43` |

### 2.2 Come si sceglie e ordine di fallback
- **Modalità**: `isLanMode()` = `?lan=1` nell'indirizzo (FATTO `lan-transport.js:2`). Il server LAN reindirizza sempre il
  gioco a `?lan=1` (FATTO `natpf-tennis/lan/game-handler.mjs:24-28,49-51`), il programma Windows apre
  `https://localhost:8443/?lan=1` (FATTO `natpf-desktop/src/main.mjs:718`, `desktop-core.mjs:12-13`), e il QR porta
  `?lan=1` al telefono (FATTO `link.js:78`). Nessuna commutazione automatica LAN↔internet (FATTO: nessun ramo nel
  codice letto). In LAN `iceServers: []` (FATTO `lan-transport.js:11`): se l'access point isola i client non c'è
  nessuna strada di riserva; il telefono lo spiega (`netWhy`, FATTO `link.js:67-75`).
- **ICE via internet** (ordine della lista): TURN Cloudflare nostri (se `/natpf/turn.json` esiste e il Worker risponde
  entro `ICE_WAIT_MS` = 2,5 s; la richiesta continua fino a 15 s e le credenziali tardive valgono per i collegamenti
  successivi) → `stun:stun.l.google.com:19302`, `stun:stun.cloudflare.com:3478` → TURN pubblici PeerJS
  (`eu-0/us-0.turn.peerjs.com:3478` UDP e TCP, credenziali pubbliche). FATTO `link.js:46-49,52-54`,
  `ice-route.js:18-21,62-89,114-135,143-147`. La scelta tra le coppie la fa il browser (ICE), non il codice
  (FATTO: il codice legge solo la strada scelta, `ice-route.js:157-199`).
- **TURN non richiesto** in LAN, con `?peer=`, da http non locale o da file (FATTO `ice-route.js:27-33`).
- **Credenziali TURN**: Worker `turn-worker.js` chiama l'API Cloudflare Realtime, TTL 86 400 s, porta 53 tolta,
  CORS con `ALLOWED_ORIGINS` (FATTO `turn-worker.js:31-38,42-50,80-104`); il client le rinnova a metà durata (FATTO
  `ice-route.js:107-109`) e le toglie scadute anche dai Peer già creati (`followIce`, FATTO `ice-route.js:97-113`).

### 2.3 Affidabile vs non affidabile/ordinato (cosa va dove)

| Messaggio | Canale | Motivo dichiarato |
|---|---|---|
| `sw` (colpo) | **1 copia affidabile + 3 copie veloci** (0, 8, 24 ms); il computer tiene la prima e scarta le altre per numero `n` (ultimi 64) | FATTO `racchetta.js:898`, `link.js:107,238-255` |
| `fo` (piatto), `rs` (campioni diagnostica) | veloce se c'è, altrimenti affidabile | FATTO `racchetta.js:788,797` |
| binario sensori | solo `motion` LAN, scartato se `bufferedAmount > 2048` | FATTO `lan-transport.js:46`, `racchetta.js:777-780` |
| `hb` (battito del computer) | solo veloce | FATTO `link.js:217-220` |
| tutto il resto (hello, ping, st, cal, cfg, ph, ev…) | affidabile | FATTO `racchetta.js:557`, `link.js:511` |

Effetto misurato del doppio percorso sui colpi (MISURATO doc `docs/NATPF_APP_NATIVA_E_TRASPORTI.md:39-53`, banco
`tools/e2e/natpf-swing-loss.mjs`, perdita UDP simulata, 150 colpi): internet 8% di perdita p99 da 293 ms a 11 ms;
LAN 8% p99 da 66 a 15 ms; nessun colpo perso; prima copia dal percorso veloce nel 95–97% dei casi. Commit della
correzione: `e0b4f6a4` (21/10).

---

## 3. Schema dei messaggi (domanda 2)

Codifica: **JSON** (PeerJS `serialization: 'json'`; in LAN `JSON.stringify` su DataChannel) tranne il pacchetto binario
dei sensori. Campo discriminante `t`. Nessuno schema formale; i parser sono `switch` senza `default` (i tipi
sconosciuti si ignorano). FATTO `link.js:337-403`, `racchetta.js:419-521`.

### 3.1 Telefono → computer (racchetta)

| `t` | Campi principali | Quando / frequenza | Fonte (invio / lettura) |
|---|---|---|---|
| `hello` | `v: 2`, `k` (codice QR) **o** `r` (chiave di ripresa), `rl: 1` (Ricollega); stand: `role:'stand'`, `n` (nonce) | a ogni apertura canale | `racchetta.js:383-384`, `stand-pairing.js:131-134` / `link.js:340-351` |
| `proof` | `m` (HMAC) | solo telefono stand, dopo la prova del gioco | `stand-pairing.js:143-150` / `link.js:329-335` |
| `ping` | `c` (performance.now del telefono) | ogni 1 s (+1 al ritorno in primo piano) | `racchetta.js:722,1057` / `link.js:357` |
| `st` | `s` (stato sensori: `sensors/ready/cal/tut/denied/…`), `b` bias, `rtt`, `gp` presa, `hz`, `vis` 0/1, `wk` wake lock −1/0/1, `lk` blocco tocchi, `pm`, `in:'t'`, `sa` età ultimo campione, `bt/bc` batteria, `tu`, campi B66/B71 (`sq, lc, ap, sr, fs, rp, tk, lg, cr`) | ogni 1 s + a ogni cambio | `racchetta.js:673,680-690,722` / `link.js:364` |
| `dq` | `d` (eco), `p` (ora telefono) | risposta a ogni `dp` (1 s) | `racchetta.js:452` / `link.js:358` |
| `cal` | `e: { kind, … , shot }` passi della calibrazione | eventi | `racchetta.js:418,874` / `link.js:365` |
| `sw` | colpo: `p, l, dur, dir, a, c, pk` (picco ms telefono), `lat`, `v, vr, tw, g, fy, fp, fr, fa/fu, sp, he, fh, an, sh[6], sd, hd, hz, n, vt, sg, mg, gw, vg, vc, sv`, flag colpo `lob/drop/slice` | per colpo (4 copie) | `swing-message.js:42-64`, `racchetta.js:893-898,941` / `swing-message.js:67-92`, `link.js:240-255` |
| `toss` | `pk` | lancio di servizio (tocco o gesto) | `racchetta.js:937,1016` / `link.js:369` |
| `pr` | `dir, pk, v, a, lat` preparazione | per preparazione, in `play` | `racchetta.js:906` / `link.js:367` |
| `fo` | `k` (ora), `y, p, r` (gradi) piatto | LAN ogni campione, internet ≥ 33 ms | `racchetta.js:797` / `link.js:256-262` |
| `sm` | `q` seq, `k`, `r[3]` giroscopio | 30 Hz solo internet senza `fo` e se `cfg.mo` | `racchetta.js:802-803` / `link.js:368` |
| `rs` | `q, k, r[3], a[3], g[3], o` campioni grezzi | ogni campione se `cfg.diag` | `racchetta.js:786-789` / `link.js:263-267` |
| `gx` | `r` motivo, `v, a, d, pk` | gesto scartato, max 8/s, solo con diag | `racchetta.js:703-709` / `link.js:391` |
| `mk` | `x` | tocco «segno» | `racchetta.js:968` / `link.js:392` |
| `dev` | `ua, wl, dm, or, sc[3], vr` (build), `as`, `nm:1` (sa chiedere il nome), `cd` racconto caduta, `ax, axp`, `av` (versione app) | una volta per collegamento + a cambi | `racchetta.js:697` / `link.js:395` |
| `lang` | `l` it/en, `k` | collegamento e tocchi | `racchetta.js:698` / `link.js:375` |
| `hand` | `h` left/right | tocco | `racchetta.js:945` / `link.js:371` |
| `tut` | `w, v, ok, nav` | tutorial | `racchetta.js:463,833,1000-1001` / `link.js:388` |
| `rm` | `y:1` rivincita | tocco | `racchetta.js:971` / `link.js:377` |
| `nx` | `y:1`, `id` offerta | «Avanti»/«Sono pronto» | `link.js:381` (invio in `phone-screen.js`/`racchetta.js`) |
| `nm` | `y:1, v` (≤40), `skip`, `id` | nome giocatore (B54) | `link.js:384` |
| `sgn` | `d` ±1, `v[2]` | segno sensori cambiato | `racchetta.js:87` / `link.js:398` |
| `cl` | `w`: `silenzio/ricollega/pagina/scollega` | prima di chiudere il canale | `racchetta.js:413,553,721,1005` / `link.js:401` |

### 3.2 Computer → telefono (racchetta)

| `t` | Campi | Quando | Fonte (invio / lettura sul telefono) |
|---|---|---|---|
| `welcome` | `r` (chiave di ripresa), `f: 1` (percorso veloce disponibile); stand: `st:1, slot` (ripresa) o `s, key, slot` (abbinamento confermato) | ammissione | `link.js:334,350,485` / `racchetta.js:430-442` |
| `deny` | `why`: `busy/denied/expired/role/unpaired/insecure/closed/refused/bad` | rifiuto, poi chiusura a 200 ms | `link.js:277,345-349` / `racchetta.js:443-450` |
| `wait` | `num` (100–999) | stand: abbinamento da confermare | `link.js:315` / `racchetta.js:427` |
| `proof` | `m, n` | stand: prova del gioco | `link.js:326` / `racchetta.js:429,585-…` |
| `pong` | `c` | risposta a `ping` | `link.js:357` / `racchetta.js:451` (EWMA rtt 0,7/0,3) |
| `dp` | `d` (performance.now computer) | ogni 1 s | `link.js:216` / `racchetta.js:452` |
| `hb` | — | ogni 1 s sul percorso veloce | `link.js:219-220` / `racchetta.js:389,578` |
| `cmd` | `c`: `cal, retry, relink, unlockTouch, invert, skipGrip, free, skip, confirm` | comandi | `link.js:512,514` / `racchetta.js:844-857` |
| `cfg` | `prep:1, mo:1, hand, diag, tut, tv:2, net, sn, lg, ax` | a ogni collegamento e a cambi | `natpf_phone_racket.js:861` / `racchetta.js:456-470` |
| `grip` | `g` | a ogni collegamento | `natpf_phone_racket.js:713` / `racchetta.js:453` |
| `ph` | `ph`: `menu/serve/toss/play/pause/over`, `tr`, `txt` | a ogni cambio di fase (controllo per fotogramma) | `natpf_phone_racket.js:395-408,1448`, `natpf_ui.js:819` / `racchetta.js:494` |
| `ex` | `d` −1/0/+1 verso atteso del colpo | a cambio | `natpf_phone_racket.js:1452-1453` / `racchetta.js:474` |
| `ev` | `k: contact` (+`label, shot, vib, wait, late, out, net, long, why`), `k: miss` (`why, vib`), `k: point` (`mine, txt`), `k: count` (`n`/`stop, soft, txt`) | esiti e conto alla rovescia | `natpf_phone_racket.js:1407-1423`, `natpf_ready_go.js:165` / `racchetta.js:503-514` |
| `tp` | `i, n, s, m, all, av, nm` | avanzamento tutorial | `natpf_phone_racket.js:987` / `racchetta.js:472` |
| `rm` | `on, me, ot, nm` | rivincita | `natpf_phone_racket.js:894` / `racchetta.js:477` |
| `nx` | `on, lb, id, rd, me, tx` | offerta «Avanti›»/«Sono pronto» | `natpf_phone_racket.js:917` / `racchetta.js:479` |
| `nm` | `on, v, er, id` | richiesta del nome | `natpf_phone_racket.js:969` / `racchetta.js:482-488` |
| `pf` | soglie | dopo gli scambi di prova | `natpf_phone_racket.js:1353` / `racchetta.js:491` |
| `bv` | `v` = `NATPF_BUILD` | una volta per collegamento | `natpf_phone_racket.js:941-947` / `racchetta.js:493,125-130` |
| `tl` | `on, slot` blocco tocchi | a cambio | `natpf_phone_racket.js:1426-1440` / `racchetta.js:495-501` |
| `bye` | `why`: (vuoto)=scollegato, `other`, `replaced`, `unpaired` | Scollega / stand | `link.js:283,484,520,529` / `racchetta.js:515-519` |

### 3.3 Pacchetto binario sensori (solo LAN)
52 byte little-endian: byte 0 = `0x54`, byte 1 = **versione 1**, byte 2 = flag dei vettori presenti, `uint32` sequenza
(4), `float64` istante ms (8), 3×3 `float32` (rot °/s, acc m/s², accG). 40 Hz (`SENSOR_HZ`). Il decoder rifiuta
versione ≠ 1 o lunghezza ≠ 52. FATTO `site/js/tennis/sensor-packet.js:1-26`, `racchetta.js:777-780`.

### 3.4 Altri protocolli dello stesso stack
- **Telecomando staff**: telefono→gioco `hello{role:'remote', v:2, k|c|n}`, `proof{m}`, `ping{c}`, `cmd{c,n,y}` con 17
  comandi (`up/down/left/right/ok/back` + `play/menu/pause/newplayer/recal/gestures/cpu/screen/fullscreen/staff/skip`);
  gioco→telefono `wait, welcome, proof, deny, pong, st, ack, bye`. FATTO `remote-link.js:8-15`, `remote-pairing.js:43-45,158-161`.
- **1v1 p2p del gioco**: P2→host `hi{room,id}`, `rq{i,m,u,b}`; host→P2 `ok{room}`, `no{why}`, `rs{i,s,b[,k,n]}`
  (risposte spezzate in pezzi da 4500 caratteri perché PeerJS JSON scarta ≥ 16 300 byte). Solo 7 percorsi permessi al
  P2. FATTO `natpf_p2p.js:22,31-34,108-167`.
- **1v1 vecchio sito**: `join{v:1,k|r,name,ctrl,ready}`, `tq/tr` orologio, `info`, `in`, `bye`; snapshot `s` (DICHIARATO 30/s,
  `session.js:2`). FATTO `session.js:10,100`, `net.js:10-20`.

### 3.5 Versione del protocollo e incompatibilità
| Meccanismo | Dove | Note |
|---|---|---|
| `hello.v: 2` | `racchetta.js:384`, `stand-pairing.js:132-133`, `remote-client.js:77-78` | **Mai letto dal computer** (FATTO: `link.js:340-351` usa solo `k/r/role/rl`) |
| `welcome.f: 1` | `link.js:350` | feature flag del percorso veloce: telefono nuovo + gioco vecchio = solo affidabile (DICHIARATO `link.js:16-17`) |
| Capacità nel `dev` (`nm:1`, `ax`, `axp`), `tut.v:2` | `racchetta.js:697,463` | il gioco attiva funzioni solo se la pagina le dichiara (es. nome: `natpf_phone_racket.js:949`) |
| Lettura tollerante | parser `switch` senza default | DICHIARATO a più riprese («le pagine di prima ignorano»), FATTO per la struttura dei parser |
| **Build uguale** (`bv`) | `natpf_phone_racket.js:941-947`, `racchetta.js:125-130,493` | pagina del telefono di build diversa → `location.reload()` una volta per versione, mai in `serve/toss/play/pause` (B54.1, commit `37db3cae`) |
| Versione byte nel binario | `sensor-packet.js:9,17` | unico controllo di versione «duro» |
| Protocollo sensori nativi Android | `CampioniNativi.PROTOCOLLO = 1` (Java:38), `sensori-nativi.js:66,105` | senza corrispondenza si resta sui sensori del browser |

### 3.6 Dimensioni e limiti
| Limite | Valore | Fonte |
|---|---|---|
| Messaggio `control` LAN accettato | ≤ 32 768 caratteri | FATTO `lan-transport.js:31` |
| Messaggio JSON sul `motion` LAN | ≤ 8 192 caratteri | FATTO `lan-transport.js:30` |
| Invio `control` LAN scartato se coda | ≥ 65 536 byte | FATTO `lan-transport.js:44` |
| Invio veloce scartato se coda | > 16 384 byte | FATTO `lan-transport.js:45` |
| Invio binario scartato se coda | > 2 048 byte | FATTO `lan-transport.js:46` |
| Messaggio WS di segnalazione | ≤ 32 768 byte, ≤ 120 msg/s per socket | FATTO `tools/lan/server.mjs:39,59` |
| PeerJS JSON | messaggi ≥ 16 300 byte scartati in silenzio | DICHIARATO `natpf_p2p.js:32-34`; `chunkedMTU=16300` FATTO nel vendor |
| Dati del telefono per colpo | ~1 KB | DICHIARATO `match-relay.mjs:39-40`; dimensione del singolo `sw` **non misurata** |

### 3.7 Frequenze (riassunto)
Telefono: `ping`+`st` 1 Hz; binario 40 Hz (LAN); `fo` = frequenza dei sensori in LAN, ~30 Hz via internet; `sm` 30 Hz
(internet, condizionato); `sw` 4 copie per colpo; `gx` ≤ 8/s. Computer: `dp` 1 Hz, `hb` 1 Hz, `ph/ex/nx/nm/tl` a
cambio (controllo a ogni fotogramma, `natpf_phone_racket.js:1443-1460`). 1v1: P2 legge lo stato ogni 50 ms
(`motion_controls.js:96,1524`), host manda snapshot ogni 45 ms (`natpf_versus.js` `VERSUS.matchEvery: .045`), lobby 0,5 s.
Sensori del telefono: ~60 Hz dichiarati (DICHIARATO `docs/NATPF_APP_NATIVA_E_TRASPORTI.md:18,57`); app Android 60 Hz
(DICHIARATO `MainActivity.java` Bridge `sensoriAvvia`).

---

## 4. Flusso di pairing (domanda 3)

### 4.1 Racchetta normale (QR)
1. Il gioco crea un Peer con id `racchetta-tel-` + 26 caratteri base32 (130 bit) **nuovo a ogni caricamento della
   pagina del gioco** e un codice monouso di 26 caratteri. FATTO `link.js:100-101`, `pairing.js:17-21`.
2. QR = `<origine LAN o pubblica>/natpf/tennis/racchetta.html` + `?lan=1` | `?peer=…` (+ `ed=generico` nel generico)
   + `#s=<id>&k=<codice>`. Il frammento non arriva ai server. FATTO `natpf_phone_racket.js:96-104,719`,
   `pairing.js:31-33`, `edizione-telefono.js:28-32`. In LAN l'origine è l'IP di rete letto da `/lan/status`
   (FATTO `natpf_lan.js:10-20`).
3. Il telefono legge il frammento, lo salva in `sessionStorage` (`natpf-simulator.pair`), lo toglie dalla barra e
   cancella chiave di ripresa/profilo/tutorial della scheda. FATTO `racchetta.js:33,52-56`.
4. Il telefono apre il canale e manda `hello{v:2,k}`; il gate controlla codice e scadenza (5 min); al primo successo
   genera la **chiave di ripresa** e **ruota il codice** (il QR cambia); 5 tentativi errati → QR nuovo. FATTO
   `pairing.js:42-63`, `link.js:348-350`.
5. Un solo telefono per link: un secondo telefono senza chiave riceve `deny busy`. FATTO `link.js:347`.
6. **Nessuna conferma** sul computer per la racchetta normale (vale «chi arriva prima»). FATTO (nessun ramo di
   conferma in `link.js:337-352`).
7. Ripresa (ricarica della pagina del telefono, rete persa, «Ricollega»): `hello{r}` con la chiave della scheda; il
   computer la confronta in tempo costante. FATTO `racchetta.js:384`, `pairing.js:52`.
8. **Limite**: la ricarica della pagina del gioco genera id e gate nuovi in memoria → il telefono riceve
   `peer-unavailable` → «Partita non trovata… inquadra di nuovo il QR». FATTO `link.js:100-101`, `racchetta.js:398`;
   osservato nel percorso B85 (DICHIARATO `docs/b85/aggiunte/percorsi/tabella-3.2.md:23`).

### 4.2 Telefoni dello stand (modalità fiera, B41)
- Due posti fissi `p1` (Telefono 1 / Player 1) e `p2` (Telefono 2 / Player 2). FATTO `stand-pairing.js:29-42`.
- Abbinamento solo a «foglio aperto» (5 min, non si riallunga): QR `#sp=racchetta-stand-abbina-…&k=…`; chi lo
  presenta riceve `wait{num}` e lo staff preme «Conferma» (numero a 3 cifre uguale sui due schermi). Alla conferma
  nascono indirizzo fisso `racchetta-stand-…` e chiave, mandati una volta sola e salvati (gioco: localStorage
  `natpf-tennis.stand.p1|p2`; telefono: `natpf-racchetta-stand`). FATTO `stand-pairing.js:54-116,121-139`,
  `link.js:303-336,468-494`.
- Ripresa con prova reciproca HMAC-SHA-256 (`stand-game`/`stand-phone`), il gioco prova per primo; senza
  `crypto.subtle` (pagina non https) nessuna ripresa. FATTO `stand-pairing.js:63-64,143-150`, `remote-pairing.js:85-92`.
- Errori: 5 tentativi → codice nuovo, 3 giri → foglio chiuso; indirizzo occupato → riprova ogni 3 s. FATTO
  `stand-pairing.js:33-37,92-102`, `link.js:194-201`.

### 4.3 Telecomando dello staff (B27)
Stesso schema dello stand con tre indirizzi (`telecomando-`, `-abbina-`, `-codice-`) e codice da scrivere a mano di 8
caratteri (`XXXX-XXXX`). FATTO `remote-pairing.js:28-45,59-79`, `remote-link.js:4-15`.

### 4.4 Ruoli giocatore 1/2
- **Contro la CPU**: un solo `NatpfPhoneRacket` (FATTO `game_engine.js:708`).
- **Stesso schermo**: un secondo `NatpfPhoneRacket({ role: 'p2' })`, quindi **un secondo Peer e un secondo QR**: il
  ruolo è determinato da quale QR si inquadra. FATTO `natpf_split_ui.js:167`, `natpf_split_ui.js:388`.
- **Fiera**: ruolo = posto `p1/p2`. FATTO `natpf_fiera.js:5-10,195`.
- **1v1 tra computer**: host = p1, ospite con link `?room=…&role=p2[&net=p2p]`. FATTO `natpf_lan.js:25-38`,
  `natpf_p2p.js:400-402`.

### 4.5 Nome, lobby, nuova partita, «nuovo abbinamento»
| Azione | Effetto sul collegamento | Fonte |
|---|---|---|
| Nome dal telefono (B54) | `nm` offerto dal gioco prima di «Sono pronto», risposta `nm{v|skip,id}`; validazione su entrambi i lati (2–14 caratteri, filtro parole) | FATTO `natpf_ready_go.js:76-88,128-151`, `player-name.js:36-50`, `link.js:384` |
| «Sono pronto» (B41.6) | offerta `nx{rd:1}` sulla pagina `match`; quando tutti hanno toccato la partita parte (conto 0 s qui, conto grande in campo) | FATTO `natpf_ready_go.js:35-45,154-209` |
| Ritorno al menu / fine partita | `ph: menu/over`; il telefono resta collegato; reload per `bv` consentito qui | FATTO `natpf_phone_racket.js:395-408`, `racchetta.js:125-130` |
| «Nuovo giocatore» / chiosco | azzera giocatore e calibrazione **senza** scollegare (B45.1) | DICHIARATO `natpf_new_player.js:5`, `natpf_kiosk.js:6-12`; FATTO `natpf_kiosk.js:251-256` |
| «Scollega» dal computer | `bye`, `gate.forget()` → chiave di ripresa buttata, serve QR nuovo | FATTO `link.js:517-530` |
| «Scollega» sul telefono | `cl{w:'scollega'}`, cancella `resume/pair/profile` | FATTO `racchetta.js:1002-1014` |
| «Ricollega» | canali nuovi con la chiave, `hello{rl:1}`; computer tiene calibrazione | FATTO `racchetta.js:407-413`, `link.js:291-298,514` |
| «Nuovo abbinamento» (app Android B76) | scorciatoia dell'icona dimentica l'URL salvato; pulsante nell'avviso lo tiene | DICHIARATO `docs/b76/nuovo-abbinamento.md:11-36`; FATTO `NuovoAbbinamento.java:23-48,86-111` |

---

## 5. Stati, heartbeat, timeout, retry (domanda 4)

### 5.1 Macchine a stati esistenti (nessuna è «la» sessione)

| Dove | Stati | Fonte |
|---|---|---|
| Computer, link | `off → starting → waiting → connected → lost` (+ `error`, `retry` id occupato) | FATTO `link.js:103,156,163,166,197,225,418` |
| Computer, telefono dichiarato | `L.phone`: `null`, `sensors` (appena entrato), poi `st.s` del telefono (`ready/cal/tut/denied/insecure/nomotion`) | FATTO `link.js:298,364`, `phone-screen.js:118` |
| Telefono, link | `off / connecting / on / lost / denied` | FATTO `racchetta.js:94,351-352,438,448,533` |
| Telefono, sensori | `off / idle / cal / ready / denied / insecure / nomotion` | FATTO `racchetta.js:745-757,842-843` |
| Fase di gioco al telefono | `menu / serve / toss / play / pause / over` | FATTO `natpf_phone_racket.js:395-408` |
| Pausa per il telefono (gioco) | `ok → paused → countdown → ok` (azioni `pause/wait/countdown/resume{replay}`) | FATTO `natpf_phone_watch.js:88-127` |
| Salute del telefono | `ok` / `scollegato / non pronto / pagina nascosta / segnale debole / sensori fermi` (+`degraded:'canale'`) | FATTO `natpf_phone_watch.js:38-54` |
| Schede «pronto» | `off / prep / ready / ko` | FATTO `natpf_ready.js:18-45` |
| Telecomando (telefono) | `unpaired / connecting / waiting / on / lost / parked / insecure` | FATTO `remote-client.js:6-8` |
| 1v1 p2p | host `starting/waiting/connected/lost/error/off`; ospite `starting/connecting/connected/lost/error` | FATTO `natpf_p2p.js:186,270` |

La sequenza «associato → calibrazione → pronto → in gioco → pausa → disconnesso» **non è codificata in un solo
oggetto**: si ricava da `L.state` + `L.phone` + `ph` + `phoneWatch`. FATTO (nessun modulo la definisce). IPOTESI: è
la causa principale della difficoltà di estenderla a più giochi.

### 5.2 Heartbeat e timeout

| Parametro | Valore | Fonte |
|---|---|---|
| Battito telefono (`ping`+`st`) e computer (`dp`+`hb`) | 1 s | FATTO `link-life.js:10`, `racchetta.js:713-723`, `link.js:208-226` |
| Caduta per silenzio (entrambi i lati) | 10 s di silenzio; ogni messaggio vale come segno di vita (anche sensori/veloce) | FATTO `link-life.js:10-15`, `link.js:233,339,405,407`, `racchetta.js:389,421,578` |
| Controllo in ritardo (lato fermo) | > 2,5 s di ritardo del tick → quel giro non giudica | FATTO `link-life.js:13-14` |
| Computer: attesa `hello` | 30 s prima dell'apertura del canale, 6 s dopo | FATTO `link.js:63,275-276` |
| Telefono: tentativo di collegamento | 12 s; fino a 30 s se ICE `checking/connected` (solo internet) | FATTO `link.js:63`, `racchetta.js:360-365` |
| Tentativi del telefono | attesa 1,2,…,6 s; **senza fine** in LAN e stand; 10 via internet poi «Riprova» | FATTO `link-life.js:22-26`, `racchetta.js:541-543` |
| Ritentativo immediato | evento `online`, `pageshow`, cambio tipo rete, ritorno in primo piano a link perso | FATTO `racchetta.js:647-653,1058`, `link-life.js:35-39` |
| Riconnessione segnalazione | 1,5 s dopo `disconnected` | FATTO `link.js:165,193`, `racchetta.js:401-404` |
| Ping WS server LAN | 10 s, socket senza pong chiuso (~2 giri) | FATTO `tools/lan/server.mjs:45-53` |
| QR | 5 min, 5 errori → rotazione | FATTO `pairing.js:21,58` |
| Strada ICE letta | all'apertura e ogni 10 s | FATTO `ice-route.js:20,180-199` |
| Pausa partita | `sensorGapMs` 400, `graceMs` 300 (0 per pagina nascosta), `steadyMs` 700, `countdownMs` 2400, `beatMs` 2500, `phoneSensorMs` 700, `rttMax` 150 | FATTO `natpf_phone_watch.js:16-22,105` |
| «Ricollega» automatico | dopo 2,5 s di blocco con telefono che risponde, max ogni 12 s, tra i punti | FATTO `natpf_phone_watch.js:71-86` |
| Pannello QR dopo caduta | 20 s (subito se pagina chiusa o «Scollega» dal telefono) | FATTO `natpf_phone_watch.js:161-171,195`, `natpf_ui.js:798` |
| Colpo scartato perché vecchio | > 0,6 s dal picco; finestra istante 3 s indietro / 40 ms avanti | FATTO `natpf_phone_racket.js:130-132,1049`, `input-time.js:3,45-50` |
| Telecomando | ping 2 s, perso a 8 s, `hello` 10 s, accettazione 15 s, riprova fino a 5 s senza fine | FATTO `remote-pairing.js:39-40`, `remote-client.js:17,37-45,151-153`, `remote-link.js:130` |
| 1v1 p2p | `LIVE_MS` 5 s, `CLOSED_MS` 20 s, `OPEN_MS` 12 s (fino a 30 s con ICE checking), `HOST_OPEN_MS` 15 s, RPC 4 s, riprova 1/2/3/5 s | FATTO `natpf_p2p.js:24-31,275` |
| 1v1 vecchio sito | battito 1 s, perso 5 s, 10 tentativi | FATTO `session.js:10` e funzione `lost()` |
| Wake Lock | riprova 1/2/4/8 s; sensori fermi dopo 1,5 s; velo 1,5 s, finestra 20 s | FATTO `phone-keep.js:10,73` |
| App Android | riprova caricamento 5 s; riaccensione schermo max 2 volte in 20 s | FATTO `MainActivity.java:89`, `RisveglioSchermo.java:14-15` |

### 5.3 Politica alla disconnessione durante il punto
- Pausa appena il telefono non è utilizzabile; «pagina nascosta» subito, gli altri motivi dopo 300 ms (FATTO
  `natpf_phone_watch.js:100-107`). Il telefono riceve `ph: pause` (FATTO `natpf_ui.js:819`).
- Se il problema è iniziato in `RALLY` o `SERVE_TOSS`, alla ripresa il **punto si rigioca** (stesso punteggio) con
  `_setupPointServe` (FATTO `natpf_phone_watch.js:104-106`, `natpf_ui.js:833-838`); colpi in sospeso cancellati
  (FATTO `natpf_ui.js:833`, `E.pendingUserSwing = null`).
- Ripresa dopo 700 ms stabili + conto 3-2-1 di 2,4 s (FATTO `natpf_phone_watch.js:116-124`).
- Nello stesso schermo l'altro telefono riceve `ph:pause` con il nome di chi manca (FATTO `natpf_ui.js:775-781`).
- Il P2 del 1v1 non decide i punti: rigioca solo l'host (FATTO `natpf_ui.js:835-838`, `E.playerRole !== 'p2'`).
- Motivi di caduta registrati: `silenzio, rete cambiata, telefono: pagina nascosta, telefono: pagina chiusa, ricollega,
  pagina del gioco ricaricata, chiuso, telefono: scollegato, chiosco` (FATTO `natpf_cadute.js:25-37`,
  `link-life.js:83-105`).

---

## 6. Bug storici e stato attuale (domanda 5)

La frase «loop tra pronto e connessione persa» non compare né nei documenti né nei commit (FATTO: `git log -i --grep`
su «Connessione persa», «loop», «pronto», «schermo spento», «standby» e `grep -rn` in `docs/`). Le segnalazioni più
vicine e le correzioni:

| Data | Sintomo | Causa (dal commit/doc) | Correzione | Stato attuale |
|---|---|---|---|---|
| 21/10 | colpi in ritardo 0,1–0,9 s con Wi-Fi che perde pacchetti | colpo solo sul canale ordinato | percorso veloce + copie (`e0b4f6a4`) | FATTO nel codice `racchetta.js:894-898`; MISURATO doc (§2.3) |
| 29/10 | **il telefono «ripeteva Connessione persa»** (Pixel, versione Cloudflare) | il computer chiudeva chi non diceva `hello` entro 6 s dal primo contatto, anche con il canale TURN non ancora aperto; il telefono rinunciava a 12 s | `4b28d3ae`: 30 s prima dell'apertura, 6 s dopo; telefono fino a 30 s; STUN Cloudflare e TURN in TCP; motivo sul telefono | FATTO `link.js:60-63,275-276`, `racchetta.js:355-365`; test `phone-link-net.test.mjs` verdi (audit) |
| 29/10 | Player 2 «Pronto» sul telefono ma movimento assente per 16 s | canale veloce bloccato | `e0f9bfb3`: pausa P2 con punto rigiocato, «Ricollega» e ricollegamento automatico | FATTO `natpf_phone_watch.js:16-22,62-86` |
| 30/10 | P2 collegabile solo con VPN | rete blocca STUN e TURN 3478 | TURN Cloudflare (443/TLS) `e85c2348` | FATTO `ice-route.js`, `turn-worker.js` |
| 30/10 | 1v1: stato non arriva più al P2 dopo ~10 colpi | risposta > 16 300 byte scartata da PeerJS | `69f15631`: stato compatto + risposte a pezzi | FATTO `natpf_p2p.js:85-106` |
| 31/10 | id «occupato» dopo un buco Wi-Fi in LAN | id registrato fino alla chiusura TCP | ping WS 10 s (`d40fe7bc`) + chiusura del socket su `id-unavailable` | FATTO `tools/lan/server.mjs:45-53`, `lan-transport.js:59-62` |
| 06/11 | **telefono con schermo spento restava «Pronto»** e il conto partiva | lo stato pronto non guardava la salute | `3ef25ed0` (B9 revisione B): schede dalla salute del telefono, conto annullato | FATTO `natpf_ready_go.js:47-55,173-181` (stesso criterio anche su «Sono pronto») |
| 14/11 | in fiera «scollegato» frequente sul ledwall | controllo di vita 5 s solo sul canale affidabile; il lato fermo dichiarava caduta prima di leggere la coda; «Ricollega» automatico a ~2,9 s anche col buio; il chiosco chiamava «Scollega»; QR smetteva dopo 10 tentativi anche in LAN | **B45.1 fase A** `506ec412` (unione `beaeead8`, versione 2026-11-14.3 `bb9a4b33`): 10 s, ogni messaggio vale, tick in ritardo non giudica, resync solo se `answers`, chiosco senza forget, tentativi infiniti in LAN; **B45.1 fase B + B45.2** (`f20d647c`, `7d45ada5`, versione `4dc7a6d4`): motivi delle cadute | FATTO `link-life.js`, `link.js:206-228`; test `b45-collegamento.test.mjs` verdi (audit) |
| 15/11 | visitatori escono da Chrome toccando lo schermo | — | B51 blocco tocchi `d77f21cf`; app Android B52 con «Fissa app» | DICHIARATO `docs/b51/telefono-bloccato.md:54-65`: **non provato su telefoni veri** |
| 19/11 | schermo spento in partita (tasto di accensione): 23+30 «pagina nascosta» in due giorni, pause 5–8 s | — | app 1.0.5: schermo riacceso dall'app, wake lock parziale (`69a79525`, `5bfdd5ac`) | DICHIARATO `RisveglioSchermo.java:4-10` (numeri dai registri della fiera); **non provato su telefono vero** (`MainActivity.java:85`) |
| 22/11 | sensori dell'app non ripartono dopo lo schermo spento | — | B77 (`0751815e`, `3d92f313`) | DICHIARATO dai commit |
| 22/11 | per riabbinare serviva cancellare i dati dell'app | app riapre sempre l'ultimo URL | B76 «Nuovo abbinamento» (`4c6b8977`) | DICHIARATO doc §6: niente su telefono vero |

**Ricostruzione del «loop» (IPOTESI)**: con le regole prima del 29/10 e del 14/11 il telefono poteva entrare in un
ciclo «collegato/Pronto → Connessione persa → ricollegato → …»: (a) via TURN lento il `hello` arrivava dopo i 6 s e il
computer chiudeva a ogni tentativo; (b) in LAN un buco ≥ 5 s faceva cadere entrambi i lati e il telefono, con la
chiave di ripresa, tornava «Pronto» in 0,5–1,8 s (MISURATO doc `docs/b45/telefono-che-si-scollega.md:371-386`),
pronto a ricadere al buco successivo; (c) il «Ricollega» automatico a 2,9 s accodato durante un buio provocava una
caduta in più al ritorno (DICHIARATO stesso doc, tab. 4 `:415-428`). Tutte e tre le cause sono corrette nel codice
attuale (righe citate sopra).

**Telefono in standby / schermo spento, stato attuale (FATTO salvo dove indicato)**:
- La pagina dice subito `vis: 0` (`racchetta.js:1020-1027`) → il gioco mette in pausa senza tolleranza
  (`natpf_phone_watch.js:41,105`).
- Al ritorno: ping immediato e 2 s per la risposta prima del controllo di vita; se il link era perso, nuovo tentativo
  subito con la chiave di ripresa; Wake Lock ripreso; velo «Tocca lo schermo per riprendere» se dopo 1,5 s mancano
  blocco o sensori (`racchetta.js:1053-1062`, `phone-keep.js:68-96`).
- Silenzio di 10 s con l'ultimo segnale «pagina nascosta» → motivo «telefono: pagina nascosta» (B45.2,
  `link-life.js:99-105`, `link.js:225`).
- Nessun browser garantisce sensori o rete a schermo bloccato (DICHIARATO `phone-keep.js:9`, `phone-keep.js:72`).
- App Android: schermo riacceso dall'app al massimo 2 volte in 20 s se la pagina dice «in uso» (FATTO
  `RisveglioSchermo.java:13-56`; efficacia DICHIARATA, non verificata su telefono).

---

## 7. Orologi e latenza (domanda 6)

| Aspetto | Metodo | Fonte |
|---|---|---|
| Scambio | computer manda `dp{d}` ogni 1 s; il telefono risponde `dq{d, p}`; campione = `{ rtt = recv − sent, off = p − (sent+recv)/2 }` | FATTO `link.js:216,358`, `racchetta.js:452`, `pairing.js:76-89` |
| Stima | finestra degli ultimi 12 campioni (≈12 s), vale il campione con **RTT minimo** (stile NTP); RTT ≥ 2000 ms scartati | FATTO `pairing.js:76-83` |
| Uso | istante del picco del colpo (`pk`, orologio del telefono) portato sull'orologio del computer: `toLocal(pk)`; senza orologio: `now − lat` (lat 0–400 ms, di base 60) | FATTO `input-time.js:45-50`, `link.js:249` |
| Reset | a ogni nuovo collegamento | FATTO `link.js:287` |
| Deriva | nessun modello esplicito della deriva | FATTO (assenza); IPOTESI: trascurabile su 12 s |
| RTT sul telefono | EWMA dei `pong` (0,7/0,3) | FATTO `racchetta.js:451` |
| Latenza usata per l'attesa del colpo | `(rtt/2 + 40 ms)`, rtt di base 80 ms | FATTO `link.js:510` |
| Strada e RTT ICE | `getStats` (`currentRoundTripTime`) ogni 10 s, nel registro | FATTO `ice-route.js:157-199` |
| 1v1 | stesso `createClock` sul tempo del relay (`now`) e `tq/tr` nel vecchio sito | FATTO `motion_controls.js:149-150`, `session.js` `tq/tr` |

Numeri:
- LAN reale: RTT 7–9 ms, consegna 2–13 ms; secondo giro consegna 4–15 ms, riconoscimento del gesto 17–42 ms
  (MISURATO doc `docs/NATPF_GESTI_E_LATENZA.md:115,134`; registrazioni di fine ottobre).
- Banco con perdite: tabella del §2.3 (MISURATO doc).
- Riconoscimento 33 ms a 60 Hz, 20 ms a 100 Hz (MISURATO doc `docs/NATPF_APP_NATIVA_E_TRASPORTI.md:59-68`, telefono
  simulato).
- Ritardo dello schermo/ledwall: prova di 20 s nella diagnostica (B50), errore ≤ 6 ms su dati simulati (MISURATO doc
  `docs/b50/ritardo-e-pulizie.md:36-55`); il ritardo dello schermo **non è compensato** nel giudizio del colpo
  (DICHIARATO `docs/NATPF_APP_NATIVA_E_TRASPORTI.md:27`).
- Su Wi-Fi di fiera e telefoni veri: **non misurato** nei documenti letti (DICHIARATO `docs/b45/telefono-che-si-scollega.md:436-439`, `docs/b50/ritardo-e-pulizie.md:68-75`).

---

## 8. Edizioni, prodotti e flag (domanda 7)

### 8.1 Edizioni del gioco
- Due pacchetti dati: `generico` (nome **«Super Shot»**, chiavi salvate ancora `tennis-simulator.*`, stand spento,
  campi multipli, aura shot, livelli grafici) e `torino-2026` (fiera NATPF). FATTO `edizioni/generico.js:1-63`,
  `natpf_edition.js:17-22`.
- Scelta: `?edizione=` → costante di build `__NATPF_EDIZIONE__` (env `NATPF_EDIZIONE`, plugin Vite) → `generico`.
  FATTO `natpf_edition.js:8-13,26-44`, `vite.config.ts:7-8,37`.
- Domande d'uso: `standAcceso`, `sceltaPersonaggi`, `ambientiArena`, `auraShot`, `tabelloneStriscia`, `memoriaStand`
  (nel generico le regolazioni dello staff non leggono/scrivono la memoria). FATTO `natpf_edition.js:48-111`.
- Pagina del telefono: una sola, testi della fiera di base; `ed=generico` nel QR cambia titolo/anello («Super Shot»,
  «TENNIS»). FATTO `edizione-telefono.js:7-41`, `natpf_phone_racket.js:104`.

### 8.2 Prodotti Windows
| Prodotto | Nome | Edizione | appId | Dati | Canale R2 |
|---|---|---|---|---|---|
| `fiera` (di base) | NATPF Simulator | torino-2026 | it.natpf.simulator | `%LOCALAPPDATA%\NATPF` | `windows/` |
| `generico` | Tennis Simulator | generico | app.tennissimulator.desktop | `TennisSimulator` | `tennis-simulator/` |
FATTO `natpf-desktop/src/prodotto.mjs:13-53`; scelta con `NATPF_PRODOTTO` (FATTO `:69`). Canale generico
**trattenuto** (`TENNIS_SIMULATOR_CANALE: trattenuto`, FATTO `.github/workflows/tennis-simulator-windows.yml:36-44`).
Nota: il nome «Super Shot» del generico (edizione) e «Tennis Simulator» (programma Windows) convivono (FATTO
`generico.js:1-7`, `prodotto.mjs:36`).

### 8.3 Flag via indirizzo (query string) rilevanti

| Parametro | Effetto | Fonte |
|---|---|---|
| `lan=1` | trasporto LAN e segnalazione sul PC | `lan-transport.js:2` |
| `peer=host:porta` | server di segnalazione di prova | `link.js:55-58` |
| `net=p2p`, `room`, `role=p2` | sfida tra computer senza server | `natpf_p2p.js:18,400-403` |
| `phone=<url>` | pagina del telefono alternativa (anche env `VITE_NATPF_PHONE_PAGE`) | `natpf_phone_racket.js:96-100` |
| `ed=generico` (pagina telefono) | testi del generico | `edizione-telefono.js:7-8,22-24` |
| `edizione=torino-2026|generico` | edizione per la pagina | `natpf_edition.js:21,26-28` |
| `stand=fiera|normale|no` | modalità fiera (solo con edizione con stand) | `natpf_fiera.js:26-38` |
| `formato` | formato veloce di fiera | `natpf_fair_format.js:46` |
| `diag=1` | diagnostica (e niente intro) | `natpf_diag.js:50`, `natpf_intro.js:68` |
| `cal` | modo di calibrazione | `natpf_trial_learn.js:53` |
| `battuta`, `compagno`, `ritmo`, `guardia` | regole/test | `natpf_battuta.js:25`, `natpf_doubles.js:29`, `natpf_impact.js:136`, `natpf_click_guard.js:27` |
| `fs=0`, `schermo`, `area` | schermo intero, preset, area ledwall | `natpf_screen.js:132-133,181` |
| `intro=0`, `trailer=0` | intro | `natpf_intro.js:68,88` |
| `personaggi`, `personaggi3d`, `mascotte`, `mascotte3d`, `ritratti` | personaggi | `natpf_personaggi.js:22`, `natpf_personaggi3d.js:12`, `natpf_mascot_models.js:13`, `natpf_card_moves.js:144,153` |
| `menu` (nuovo/vecchio), `grafica`, `prova=grafica`, `durata`, `dritto` | UI/grafica/prove | `natpf_super_shot.js:25`, `natpf_campo_base.js:17`, `natpf_qualita.js:16`, `natpf_prova_grafica.js:13`, `natpf_forehand_video.js:33` |
| `webcamWorker`, `webcam640`, `webcamLivello`, `webcamMano`, `webcamMovimento`, `move` | webcam | `webcam_inference.js`, `motion_controls.js`, `webcam_body_follow.js` |
| `difficulty`, `mode`, `format`, `view`, `state` | motore base | `game_engine.js`, `hud_ui.js` |

Impostazioni persistenti dello staff (localStorage, pannello dello stand): modalità fiera `natpf-tennis.fiera`,
chiosco `natpf-tennis.chiosco` (con `touchLockEnabled`), telecomando `natpf-tennis.telecomando`, posti
`natpf-tennis.stand.p1|p2`, assi del giroscopio, calibrazione, battuta, direzione, ecc. FATTO `natpf_fiera.js:24`,
`natpf_kiosk.js:31-53,74,102-106`, `remote-pairing.js:36`, `stand-pairing.js:39`.

Variabili di build/esecuzione: `NATPF_EDIZIONE`, `NATPF_PRODOTTO`, `NATPF_HTTPS`, `NATPF_DATA_DIR`,
`NATPF_NOME_PROGRAMMA`, `NATPF_AGGIORNAMENTI_BASE`, `NATPF_AGGIORNAMENTI_PROVA`, `NATPF_REGISTRO_URL`. FATTO
`vite.config.ts:29`, `prodotto.mjs:69`, `main.mjs:36`, `aggiornamenti.mjs:44-45`, `storage.mjs:8`.

---

## 9. Build, deploy, versioni, aggiornamenti (domanda 8)

| Elemento | Cosa fa | Fonte |
|---|---|---|
| Vite (natpf-tennis) | build di produzione; plugin edizione, relay 1v1 nel server dev, asset offline, copia della pagina del telefono sotto `/natpf/` (alias `@natpf` → `site/js`) | FATTO `vite.config.ts:1-48`, `natpf-site-plugin.mjs:19` |
| Pacchetto Cloudflare | `dist` + `_headers` + `natpf/turn.json` + `natpf/registro.json`, zip deterministico **< 25 MB** | FATTO `scripts/pacchetto-cloudflare.mjs:1-50` |
| Pubblicazione web | **manuale** (nessun wrangler/Pages nei workflow) | FATTO (grep vuoto in `.github/workflows/`) |
| Pacchetto LAN | gioco costruito + server + Node portatile facoltativo | FATTO `natpf-tennis/lan/pacchetto.mjs:1-30` |
| Electron | server LAN nello stesso processo (8443 gioco/telefoni, 8081 certificato), carica `https://localhost:8443/?lan=1`, si fida solo del proprio certificato, `contextIsolation+sandbox`, preload `window.natpfDesktop` (schermo, aggiornamenti, monitor, registro, comandi) | FATTO `main.mjs:1-12,132-135,147-166,601,718`, `preload.cjs:1-30`; Chromium con IP LAN reali nel WebRTC (mDNS spento) `main.mjs:41-43` |
| Aggiornamento Windows | manifesto `<base>/windows/latest.json` su R2 pubblico (base in `natpf-desktop/aggiornamenti.json:2`), mai senza clic, sha256 + dimensione, ripresa con Range, installer `/S /AGGIORNA`, controllo 8 s dopo l'avvio, «versione di prima» (B55) | FATTO `aggiornamenti.mjs:1-45`, `main.mjs:725`; UI `natpf_updates.js:1-30` |
| Aggiornamento pagina telefono | `bv` → ricarica fuori dal gioco | FATTO §3.5 |
| Aggiornamento app Android | **nessun** meccanismo nell'app (APK su R2, installazione manuale); la pagina dentro la WebView arriva dal PC | FATTO (grep vuoto in `MainActivity.java`), workflow `natpf-android.yml:8-9` |
| Versioni | build `NATPF_BUILD` unica per gioco e telefono (`version.js:3`), letta dal workflow Windows; app Android 1.0.6 / code 7 | FATTO `natpf-windows.yml:51-56`, `natpf-android/app/build.gradle:4-5` |

Workflow CI:
| Workflow | Trigger | Cosa fa | Fonte |
|---|---|---|---|
| `natpf-tennis.yml` | push su `natpf-simulator` (percorsi gioco/sito), PR su main | `npm test`, build con `NATPF_EDIZIONE=torino-2026`, controlli dei file, zip Cloudflare < 25 MB con TURN URL, criteri della CPU Leggenda | FATTO `:1-88` |
| `natpf-simulator-tests.yml` | push (no docs), PR | `node --test tools/test/*.test.mjs`, sintassi moduli, 6 suite browser Chromium (telefono/timing, gesti, arcade, controlli, training flow, **LAN diretta**), zip NATPF | FATTO `:1-135` |
| `natpf-windows.yml` | push su `natpf-simulator` se cambiano `version.js`/`natpf-desktop`, manuale | build fiera, installer NSIS, sha256, `latest.json`, Artifact, **R2** (`windows/`, prima installer poi manifesto, mai riscrivere una versione) | FATTO `:1-60,109-232` |
| `tennis-simulator-windows.yml` | come sopra | stesso per il generico su `tennis-simulator/`; oggi **trattenuto** | FATTO `:1-60` |
| `natpf-android.yml` | push su `natpf-android/**` | test JUnit, lint, APK firmato se c'è la chiave, R2 `android/` | FATTO `:1-130` |

---

## 10. Riuso per la piattaforma multisport e rischi (domanda 9)

### 10.1 Riusabile quasi così com'è (indipendente dallo sport)
| Pezzo | Perché | Ritocchi necessari (IPOTESI) |
|---|---|---|
| `lan-transport.js` + `tools/lan/server.mjs`/`launcher.mjs`/`certificato.mjs` | trasporto e segnalazione generici, API PeerJS-compatibile | togliere redirect `/tennis/?lan=1` (`server.mjs:30`) e i nomi «NATPF» |
| `ice-route.js` + `turn-worker.js` | TURN e diagnosi strada generici | nessuno |
| `pairing.js` (gate, QR, chiave di ripresa, `createClock`) | logica di abbinamento generica | prefissi `racchetta-*` parametrici |
| `stand-pairing.js`, `remote-pairing.js` (HMAC, conferma staff) | modello «dispositivo fisso abbinato una volta» | generalizzare da 2 posti a N |
| `link-life.js` | controllo di vita, retry, motivi di caduta: funzioni pure testate | nessuno |
| `phone-keep.js`, `natpf_wake_lock.js` | wake lock e sensori vivi | nessuno |
| `sensor-packet.js`, `input-time.js` | IMU binario versionato e istante del picco sull'orologio del computer | nessuno |
| `natpf_phone_watch.js` (salute + pausa/ripresa), `natpf_ready.js` | politica di pausa e schede pronto | «punto rigiocato» → callback dello sport |
| `player-name.js`, `version.js` + `bv` | nome e aggiornamento coerente | nessuno |
| Electron (`main.mjs`, `preload.cjs`, `aggiornamenti.mjs`, `prodotto.mjs`), workflow R2 | guscio, aggiornamenti, prodotti | prodotti per sport/marchio |
| App Android (WebView + Fissa app + sensori nativi) | contenitore del controller | `RacketLink.PAGE = "/tennis/racchetta.html"` cablato (`RacketLink.java:15`) |
| `registro-worker.js` | registro su R2 | schema righe per sport |

### 10.2 Legato al tennis
- **Protocollo**: `sw` (dritto/rovescio `dir`, `lob/drop/slice`, piatto `fy/fp/fr`, `sh` forma del colpo), `toss`,
  `pr` preparazione, `fo` piatto, `ex` verso atteso, `grip`, fasi `serve/toss/play`, `ev` con etichette di esito
  tennistiche, `cfg.net` (a rete), `cfg.sn/ax` (segno/assi tarati per il gesto), `rm` rivincita (FATTO §3.1–3.2).
- **`link.js` mescola trasporto e dominio**: dentro c'è `racketMotion`, il parser del colpo, la deduplicazione dei
  colpi e il `face` del piatto (FATTO `link.js:29-35,104-107,134,238-269,405`). Per riusarlo va separato in «sessione
  controller» + «plugin di input dello sport» (IPOTESI).
- **`natpf_phone_racket.js` (1481 righe)**: punto unico che traduce eventi e manda la fase; contiene calibrazione,
  modelli di mira, tutorial, nome, «Sono pronto», blocco tocchi (FATTO `natpf_phone_racket.js:20-45,740-797,1443-1460`).
- **Pagina del telefono** `racchetta.js` (1189 righe): calibrazione dritto/rovescio, rilevatore dei colpi, UI della
  racchetta (FATTO `racchetta.js:58-92,325-338,884-907`).
- Percorsi e prefissi cablati: `/natpf/tennis/racchetta.html` (`natpf_phone_racket.js:99`), `ALLOWED`
  (`natpf-site-plugin.mjs:19`), `RacketLink.PAGE`, chiavi `natpf-tennis.*`.
- 1v1 tra computer: relay `/api/match/*` + `/api/racket/*` legato al motore tennis (FATTO `natpf_p2p.js:20-23`).

### 10.3 Rischi
| # | Rischio | Evidenza | Gravità (IPOTESI) |
|---|---|---|---|
| R1 | **Segnalazione internet su server pubblico PeerJS** (`0.peerjs.com`) e TURN pubblici PeerJS con credenziali note: disponibilità e limiti non controllati | FATTO `link.js:46-58`, vendor PeerJS | alta per l'online |
| R2 | **LAN senza ICE di riserva** (`iceServers: []`): AP con isolamento dei client = nessun collegamento | FATTO `lan-transport.js:11`; DICHIARATO `docs/b45/…:189` | media |
| R3 | **Sessione non persistente** per la racchetta col QR: ricarica del gioco = nuovo QR | FATTO `link.js:100-101`, `racchetta.js:398` | alta per «un solo flusso di pairing» |
| R4 | **Nessuna macchina a stati unica** della sessione controller; stato in 5–6 posti | §5.1 | alta per l'estensione multisport |
| R5 | **Protocollo senza schema né negoziazione**; `hello.v` mai controllato; compatibilità solo per campi facoltativi e per reload a build uguale | §3.5 | media |
| R6 | **Un telefono per link**: N giocatori = N Peer, N QR, N heartbeat | FATTO `link.js:347`, `natpf_split_ui.js:167` | media |
| R7 | Percorso «veloce» via internet in realtà **affidabile non ordinato** (ritrasmissioni) | DICHIARATO `link.js:13-15` | bassa (le copie mitigano) |
| R8 | **Due stack 1v1** paralleli (vecchio sito `session.js/net.js` vs `natpf_p2p` + relay HTTP polling 50 ms) | FATTO §2.1, §1 | media (debito) |
| R9 | Limite JSON 16 300 byte di PeerJS: messaggi grandi persi in silenzio | DICHIARATO `natpf_p2p.js:32-34` | media |
| R10 | Sicurezza LAN: segnalazione senza autenticazione (solo stessa origine, id casuali, rate limit); app Android accetta certificati non validi su IP privati | FATTO `tools/lan/server.mjs:55-62`, `RacketLink.java:62-80` | bassa-media |
| R11 | TURN Worker con `ALLOWED_ORIGINS` vuoto = chiunque consuma il traffico | DICHIARATO `turn-worker.js:20-23` | media (costi) |
| R12 | **Non provato su telefoni veri / Wi-Fi di fiera** per blocco tocchi, app Android, schermo riacceso, nuovo abbinamento | DICHIARATO `docs/b51/…:58-65`, `docs/b76/…:118-137`, `MainActivity.java:85` | alta |
| R13 | Documenti non allineati: `docs/NATPF_APP_NATIVA_E_TRASPORTI.md:113` dice controllo di vita a 5 s (il codice: 10 s) | FATTO | bassa |
| R14 | Orologio azzerato a ogni (ri)collegamento, primo secondo con latenza stimata; nessun modello di deriva | FATTO `link.js:287`, `input-time.js:45-50` | bassa |
| R15 | Pubblicazione web manuale, nessun deploy automatico né versione dello zip online verificata dalla CI | FATTO §9 | media |

### 10.4 Suggerimenti per «un solo flusso di pairing» (IPOTESI, non verificate)
1. Estrarre da `link.js` un modulo «sessione controller» con: gate/QR/ripresa, heartbeat (`link-life`), orologio,
   percorso veloce con dedup generica per `n`, macchina a stati esplicita (`unpaired → pairing → connected →
   calibrating → ready → playing → paused → lost`), eventi tipizzati. Il parser `sw/fo/pr/toss` diventa un plugin
   dello sport.
2. Busta di protocollo versionata: `{ v, sport, t, … }` con `hello` che dichiara versione e capacità e un `welcome`
   che risponde con quelle accettate (oggi c'è solo `f: 1`).
3. Sessione persistente anche fuori dalla fiera (come lo stand: id e chiave in localStorage del gioco) per sopravvivere
   alla ricarica del gioco.
4. Un Peer del gioco con più «posti» (p1…pN) invece di un Peer per telefono.
5. Segnalazione internet propria (o PeerJS server proprio) al posto di `0.peerjs.com`.

---

## 11. Verifiche fatte in questo audit
- Lettura dei file elencati nell'ambito (righe citate) e di quelli necessari a seguirne i messaggi
  (`racchetta.js`, `natpf_phone_racket.js`, `natpf_ui.js`, `swing-message.js`, `sensor-packet.js`, `input-time.js`,
  `match-relay.mjs`, `natpf_cadute.js`, `natpf_split_ui.js`).
- `git log`/`git show` in sola lettura per i commit citati.
- Test eseguiti (nessuna scrittura nel repository; `git status` pulito):
  - `node --test tools/test/{b45-collegamento,b79-telefono,ice-route,network-lan,phone-keep,phone-link-fast,phone-link-net,phone-reconnect,remote-pairing,stand-pairing,stand-phone}.test.mjs` → **106/106** (MISURATO audit, ~10,5 s).
  - `node --import ./test/register.mjs --test` su `natpf-p2p, natpf-lan-letture, natpf-ready, natpf-ready-go, natpf-phone-watch, natpf-b45-cadute, natpf-b45-2-rifiniture, natpf-wake-lock, natpf-edizione, natpf-versus, natpf-versus-hold, natpf-telecomando, natpf-fiera, natpf-aggiornamenti` → **134/134** (MISURATO audit, ~11,2 s).
  - Non eseguiti: `natpf-tennis/test/natpf-lan.test.mjs` (scrive file temporanei in `/tmp`), le prove nel browser
    `tools/e2e/*` (richiedono Chromium/iptables), i test JUnit Android e i test di `tools/lan/test/` e `natpf-desktop/test/`.
- Non verificati: comportamento reale di PeerJS 1.5.4 con `reliable: false`; numeri su telefoni e Wi-Fi veri; il
  dominio e i segreti dei Worker (intenzionalmente non riportati).
