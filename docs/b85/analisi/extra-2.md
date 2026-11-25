# Extra 2 · Le partite vere, i collaudi dell'utente e l'inventario TasteSkill

B85 · 25/11/2026 · sola lettura sul repository (ramo `natpf-simulator`, `d483f8b`). Compito aggiuntivo chiesto dal
critico: nessuna analisi del B85 usava dati di persone vere. **Niente browser** (come chiesto): nessuna schermata nuova,
quindi la cartella `img/extra-2/` non c'è. Ho aperto quattro schermate delle altre analisi (le cito come «guardata»).

## File

| File | Che cosa c'è |
|---|---|
| `b85/aggiunte/dati-veri.md` | I numeri delle fiere che toccano l'esperienza (N1-N19), i 24 punti dei collaudi dell'utente (U1-U24), il verdetto dei dati su ogni D della diagnosi, che cosa manca |
| `b85/aggiunte/inventario.md` | Passo 1 del metodo TasteSkill per le schermate d'uso (`app-screens.md` §2.1) per menu, Pronto, partita, punto, fine partita e pagina del telefono |
| `b85/aggiunte/dati-tipici.mjs` | Gli stessi numeri come dati, con 19 controlli che i totali tornino, e una partita tipica costruita con le quote vere (`node dati-tipici.mjs`: «Tutti i controlli tornano») |

## Come ho lavorato

- Letti per intero: `docs/b36/misure-torino.md`, `docs/b73/misure-fiera-18-19.md`, `docs/b71/registro-tempo.md`,
  `docs/b71/sensori.md`, `docs/b71/gesti.md`, `docs/b77/riconoscimento.md`, `docs/b40/fine-partita-v2.md` (§1, §3.1,
  §4-§9), `docs/b35/collaudo-13-11.md`, `docs/b37/collaudo-13-11-bis.md` (§1-§3 e le note finali),
  `docs/b61/collaudo-17-11.md`, `docs/NATPF_PROVA_GUIDATA_2026-10-23.md`, `docs/NATPF_SEGNALAZIONI_2026-10-23_SERA.md`;
  di `docs/b45/telefono-che-si-scollega.md` l'inizio, il §0 e i numeri (non ha conteggi di cadute vere). In più
  `docs/PROJECT_MEMORY.md:1814-1826` (registri del 20-21/11) e `docs/PRODOTTI_FIERA_E_ONLINE.md` §1.
- Verificate nel codice le righe che legano i dati all'esperienza: `natpf_fiera.js:33-35`, `natpf_phone_racket.js:284-285`,
  `natpf_skill.js:466-468`, `game_engine.js:2447-2448`, `natpf_timing_cue.js:68-73`, `natpf_match_stats.js:181-229`,
  `edizioni/generico.js:27`, `index.html:804`, `:857`, `:873`.
- Presi solo i numeri che toccano l'esperienza. Tutti sono **FIERA**: per ognuno ho scritto se vale per l'online.

## In breve

1. **L'online non ha dati.** Il registro è spento nel generico. Ogni numero su persone vere viene dallo stand: telefoni
   già abbinati, operatore, partite da un game, visitatori nuovi.
2. **La partita è dove le persone vere sbagliano.** L'anticipo è l'errore di gran lunga più frequente: 84-91 % dei colpi
   a Torino, ancora il doppio dei ritardi dopo la correzione (50,3 % contro 24 %). Un colpo a vuoto ogni 5 colpi. Un
   colpo su tre dal lato opposto alla palla.
3. **L'aiuto per quell'errore quasi non si vede.** Il segnale del momento giusto era acceso al più in 17 partite su 325:
   è spento nello stesso schermo e con «Ragazzo». Il consiglio di fine partita, calcolato e nascosto, sarebbe proprio
   «aspetta un attimo la palla».
4. **Online le correzioni del tempo della fiera non ci sono.** Sono legate alla modalità fiera, che il generico non può
   accendere. L'anticipo misurato a Torino sembrava un errore di sistema: probabilmente c'è anche online.
5. **Un colpo su quattro è di prova** (1.924 su 7.542), e la prova si rifà a ogni partita.
6. **In due è il modo più giocato quando costa poco**: 37 % a Torino, 90 % il 18-19/11.
7. **Il telefono in mano si tocca e si spegne senza volerlo**: 53 schermi spenti con il tasto, pause di 5-8 s. La pausa
   del telefono è quella che si incontra davvero.
8. **I collaudi dell'utente**: 11 punti su 24 riguardano che cosa si legge in partita, nessuno il menu. Il proprietario
   non ha capito quattro segnali della partita. Tre sue richieste hanno dato forma alla struttura di oggi (scelte dopo
   gli scambi, card solo positiva, chi vince il punto in grande).
9. **Effetto sulla diagnosi**: D18 sale al primo posto; D1, D2, D7, D9 e D11 salgono; D16 e D19 cambiano lettura e
   correzione; D10 è in parte smentito (la guida sulla direzione è giusta). Per D4, D6, D8, D12-D15, D22, D23, D25, D27 i
   dati non dicono niente. Tabella completa: `dati-veri.md` §3.

---

## Problemi (sigle X2)

### X2.1 · L'ONLINE non misura niente: ogni numero sulle persone viene dalla fiera o dal telefono simulato
**Tutto l'online · ONLINE · alta**

- **Prova.** `natpf-tennis/src/natpf/edizioni/generico.js:27`: `stand: false` spegne «pannello dello stand, modalità
  fiera, chiosco, salvaschermo, registro, …». `docs/PRODOTTI_FIERA_E_ONLINE.md` §1, riga del registro: «ONLINE no (oggi il
  web non ha l'indirizzo)». `grep` nelle analisi del B85 e nella diagnosi: zero citazioni dei registri e dei collaudi.
- **Causa.** Il registro è nato come strumento dello stand (B30, B36.0) ed è legato all'interruttore dello stand: la
  separazione delle edizioni (B79) lo spegne insieme al pannello. Nessuno ha deciso che cosa misurare dell'online (anche
  solo aggregati anonimi). Senza, una riprogettazione dell'online si può verificare solo con il telefono simulato.

### X2.2 · Online il tempo del colpo gira senza le correzioni misurate in fiera: il voto più frequente sarà «anticipo»
**Partita: voto del colpo, segnale, consiglio · ONLINE · alta**

- **Prova (codice, verificato).** `natpf_phone_racket.js:284-285`: la correzione di 100 ms vale solo con
  `natpfUi.fiera.on`. `natpf_skill.js:466-468` e `game_engine.js:2447-2448`: il «Perfetto» più largo in anticipo vale
  solo in fiera. `natpf_fiera.js:33-35`: «nel gioco generico la modalità fiera non c'è».
- **Prova (dati, FIERA).** Torino, senza correzione: 84-91 % dei colpi in anticipo, «Perfetto» nel 23 % dei top spin;
  anticipo di circa +120 ms a ogni velocità, versione, latenza e postazione, che «fa pensare a un errore di sistema»
  (`docs/b36/misure-torino.md:29-32`, `:59-63`). Con le correzioni il «Perfetto» passa da 25,7 a 34,4 % (simulato sui
  colpi veri, `docs/b71/registro-tempo.md:52-57`).
- **Dedotto, non misurato.** Se l'errore è di sistema, online c'è come a Torino. Online non c'è un registro per vederlo
  (X2.1).
- **Causa.** Le correzioni sono state legate alla modalità fiera per prudenza («Fuori dalla fiera nulla cambia»,
  `misure-torino.md:65-66`), non a una misura del canale. L'online le perde senza che nessuno l'abbia deciso per lui.

### X2.3 · L'aiuto per l'errore più frequente si vede in una partita su venti
**Partita (segnale del momento giusto) e scelta del livello · ENTRAMBI (dati FIERA) · alta**

- **Prova.** 18-19/11: segnale acceso al più in 17 partite su 325 (5,2 %): Adulto 16 + Bambino 1; spento nelle 292 dello
  stesso schermo, nelle 14 con «Ragazzo» e nelle 2 a Leggenda (`docs/b73/misure-fiera-18-19.md:38-39`,
  `docs/b71/registro-tempo.md:142-144`; regola in `natpf_timing_cue.js:68-73`). Nello stesso periodo i colpi in anticipo
  sono il doppio di quelli in ritardo (50,3 % contro 24 %). Il proprietario non aveva capito l'anello finché non è
  arrivata una scritta (13/11, `docs/b37/collaudo-13-11-bis.md:205-216`).
- **Causa.** Il segnale è legato al livello (`cueDefault`: solo `bambini` ed `evento`) e spento in due. La scelta per età
  lo spegne senza dirlo («Ragazzo · Avversario facile», `index.html:800-802`). In partita non c'è un altro aiuto sul
  tempo: la spiegazione dura 3 palle.
- **Online.** Con «Adulto» di base contro l'avversario è acceso; nello stesso schermo e con «Ragazzo» no.

### X2.4 · Il consiglio nascosto a fine partita sarebbe quasi sempre quello che serve: il tempo
**Fine partita · ENTRAMBI (pesa ONLINE) · media**

- **Prova.** `natpf_match_stats.js:194-197`: il consiglio sceglie prima «Guarda la palla fino alla racchetta» (3 colpi a
  vuoto o più), poi «Colpisci un po' prima» o «Aspetta un attimo la palla» (30 % o più dei colpi). `:215` lo calcola,
  nessun file lo legge. Con i dati veri (circa 2 colpi a vuoto per giocatore e partita, 50 % in anticipo) il consiglio
  sarebbe quasi sempre sul tempo: nella partita tipica di `dati-tipici.mjs` è «Aspetta un attimo la palla: tanti colpi
  in anticipo».
- **Causa.** **Decisione dell'utente del 13/11** (B35), scritta in `natpf_match_stats.js:224-229`: «statistiche di cui
  uno può essere fiero (cose positive)», «niente «cosa migliorare»». Era pensata per il visitatore che gioca una volta.
  Online la stessa persona rigioca subito: un consiglio sul tempo, detto in positivo, è proprio quello che le serve. Va
  chiesto all'utente per l'online.

### X2.5 · Un colpo su quattro è di prova, e la prova si rifà a ogni partita
**Scambi di prova prima di ogni partita · ENTRAMBI (pesa ONLINE) · media**

- **Prova.** 1.924 colpi di prova su 7.542 (25,5 %), 493 scambi da 3,9 colpi (`misure-fiera-18-19.md:37`, calcolato). In
  fiera la prova dura circa 19 s, il 26 % di una partita da 74 s (diagnosi §3.2 riga f, `misure-torino.md:10`). Prima del
  19/11 il 49 % degli scambi di prova non insegnava niente; dopo, la stima è 11 % (`docs/b71/gesti.md:10`, `:24-26`).
  Online la prova si rifà a ogni «Gioca» (`natpf_trial.js:48-49`, diagnosi D2).
- **Causa.** **Decisione dell'utente del 12/11** (B28: a ogni partita si riparte da capo), giusta allo stand dove il
  telefono passa di mano. La calibrazione «Giocando» è «importantissima» (19/11): online non va tolta, va tenuto quello
  che ha imparato per la stessa persona e lo stesso telefono.

### X2.6 · Il telefono in mano viene toccato e spento senza volerlo: la pausa del telefono è la più frequente e non è progettata
**Partita (velo «Telefono in pausa») e pagina del telefono · ENTRAMBI (dati FIERA) · media**

- **Prova.** Tasto di accensione premuto impugnando: P1 23 e P2 30 schermi spenti, pause di 5-8 s; i buchi di almeno 1 s
  sono tutti a schermo spento (`docs/b71/sensori.md:12-13`): uno ogni 4-6 partite (calcolato). Buchi da ~200 ms in 137
  telefoni-partita su 437, legati ai tocchi sul velo (correlazione 0,87; 15,9 al minuto con più di 50 tocchi). La
  schermata di quella pausa (guardata: `analisi/img/partita/b10-telefono-spento.jpg`) dice «riaccendi lo schermo e tocca
  la pagina del gioco, si riprende da solo» e mette sul computer, lontano dalla mano, il pulsante pieno «Ricollega il
  telefono».
- **Causa.** La presa a racchetta (**decisione dell'utente del 09/11**) mette il palmo sullo schermo e il tasto sotto le
  dita. La correzione (schermo riacceso in circa 1 s, `sensori.md:41-46`) sta nell'app dello stand e non è provata su un
  telefono vero; online, nel browser, non c'è. La schermata della pausa è nata per le cadute di rete (B9, B45), non per
  uno schermo spento per sbaglio. Per chi riprogetta (diagnosi, direzione B): un comando dal telefono in partita non può
  essere un tocco.

### X2.7 · Un giocatore su tre non scrive il nome, e il nome di riserva cambia in ogni schermata
**Tabellone, card di fine partita, telefono, minigiochi · ENTRAMBI · media**

- **Prova.** Nome inserito nel 64 % delle partite (`misure-torino.md:11`). Le riserve: «TU» nel tabellone (guardata:
  `analisi/img/partita/annotata-punto-perso.jpg`), «Tu» e «Visitatore 12» nella card (`docs/b40/fine-partita-v2.md:24`,
  `:36`), «Telefono 1» sul telefono e nel riquadro in campo anche da soli (diagnosi D9), «Player 1» (21 righe di
  `index.html`, diagnosi D24), «Ospite» nei minigiochi.
- **Causa.** Il nome si chiede in 4 modi (diagnosi D5) e ogni schermata ha scelto il suo ripiego. Online non c'è un nome
  ricordato (D2). Con una partita su tre senza nome, il ripiego non è un caso raro: è quello che si vede di più dopo il
  nome vero.

### X2.8 · Le persone vere inciampano in partita, ma la diagnosi mette in testa i menu
**Feedback in partita e ordine delle priorità · ENTRAMBI · alta**

- **Prova.** Nei collaudi dell'utente 11 punti su 24 riguardano che cosa si legge in partita; nessuno il menu, le
  Opzioni, «Collega» o la guida (`aggiunte/dati-veri.md` §2). Quattro segnali della partita non capiti dal proprietario:
  servizio che passa di mano (U10), cerchio bianco (U17), «Fuori» prima della caduta (U15), dritto e rovescio «invertiti»
  (U23). L'errore più frequente delle persone è nel tempo del colpo (X2.2, X2.3). La diagnosi mette il feedback in
  partita al D18, nel gruppo «Partita» dopo architettura, flussi e gerarchia (`diagnosi.md` §2).
- **Causa.** Le analisi usano il telefono simulato, che non sbaglia come una persona («Gioca meglio di una persona: scambi
  fino a 31 colpi», `partita.md` §0): la partita sembra reggere. E ogni richiesta dell'utente sulla partita è stata
  risolta con un segnale in più nel suo posto (riga «Formato veloce», scritta del cerchio, verdetto all'atterraggio,
  casella «Al servizio»), senza un modello unico del feedback.

### X2.9 · I trofei della card sono tarati su giocatori simulati: le persone vere li vedono di rado
**Fine partita (card) · ENTRAMBI · bassa**

- **Prova.** Con le soglie dei giocatori simulati i visitatori quasi mai: Cecchino 0,7 %, Muro 0,7 %, Asso 0,3 %,
  Maratoneta 2,7 % (`misure-torino.md:36-38`); ritarati il 16/11, ma il Cecchino di bronzo è al 2,0 → 6,8 % contro un
  obiettivo del 10-12 % (`registro-tempo.md:70-75`). Servizio: mediana 87 km/h, 9 su 10 sotto 107, bronzo di Razzo a 140
  (`misure-torino.md:49-50`). Dedotto: per la maggior parte delle persone la card mostra «Prossimo trofeo» invece di un
  trofeo.
- **Causa.** Soglie fissate sul banco con giocatori simulati (B40), ritarate solo per cinque trofei; Razzo non si può
  ritarare (il registro non ha i km/h dei colpi di scambio); online nessun dato (X2.1).

### X2.10 · In due è il modo più giocato quando costa poco; online è il percorso più lungo
**«Con chi giochi?» → stesso schermo e sfida in rete · ONLINE (dati FIERA) · media**

- **Prova.** Stesso schermo 216 su 587 a Torino (36,8 %) e 292 su 325 il 18-19/11 (89,8 %)
  (`misure-torino.md:10`, `misure-fiera-18-19.md:38`). Online lo stesso schermo vuole 11 azioni su 3 dispositivi e non
  offre mai campo, personaggio e durata; la sfida 14 azioni su 4 dispositivi (diagnosi §3.2). Il 23/10 l'utente chiedeva
  già «la lobby 1v1 online … più semplice e immediata» (`docs/NATPF_SEGNALAZIONI_2026-10-23_SERA.md:5-6`).
- **Causa.** In fiera i due telefoni sono già abbinati (B41) e non serve il QR. Online ogni telefono passa dal QR e la
  pagina dei due telefoni parte da sola, saltando le scelte (B9). **Dedotto**: non sappiamo se a casa si gioca in due
  quanto in fiera.

### X2.11 · Il registro comincia con la partita: chi lascia prima non conta
**Menu, collegamento, tutorial, scambi di prova · ENTRAMBI · media**

- **Prova.** Le «abbandonate» sono partite iniziate e non finite: 34 su 587 (`misure-torino.md:9`); le righe «partita»
  hanno inizio, fine e modo di abbandono (`docs/b30/registro-dello-stand.md:34`). Nessun documento conta chi apre il
  gioco e non arriva alla prima palla, né dove si ferma.
- **Causa.** Il registro è fatto per misurare il gioco (colpi, sensori, direzione), non il percorso. Proprio la parte che
  la diagnosi giudica peggiore (D1: 9 stati, 28,8 s simulati) non ha un numero vero, né in fiera né online.

---

## Che cosa non ho verificato

- I registri grezzi: non sono nel repository; ho solo gli aggregati dei documenti, quindi niente divisioni per persona.
- Che l'anticipo ci sia anche online (X2.2): dedotto dal codice e dalla forma dell'errore misurato in fiera.
- Quante persone avrebbero davvero il consiglio sul tempo (X2.4): calcolato su una partita tipica, non per persona.
- Telefono vero, iPhone, webcam, rete via internet, persone a casa: nessun dato.
- Niente browser: nessuna schermata nuova; le quattro guardate sono delle altre analisi (`g18-partita-hud.jpg`,
  `g20-fine-vinta.jpg`, `annotata-punto-perso.jpg`, `b10-telefono-spento.jpg`).
