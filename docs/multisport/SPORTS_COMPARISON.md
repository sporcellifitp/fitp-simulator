# Confronto tra gli sport: stesso telefono, linguaggi di movimento diversi

Data: 29/11/2026. Stato: analisi di progetto. Il tennis è la colonna di riferimento (dati veri); le colonne degli altri
sport sono **proposte** dai documenti di game design (`TABLE_TENNIS_GAME_DESIGN.md`, `PICKLEBALL_GAME_DESIGN.md`,
`GOLF_GAME_DESIGN.md`, `BOWLING_GAME_DESIGN.md`). Etichette: [M] misurato nel tennis, [U]/[S] fonte esterna (ricerca in
`MOTION_CONTROLLER_SPEC.md` e nei GDD), [I] ipotesi di progetto da verificare, [DA MISURARE].

## 1. Matrice del movimento

| Dimensione | Tennis (riferimento) | Tennis tavolo | Pickleball | Golf | Bowling |
|---|---|---|---|---|---|
| Postura iniziale | in piedi, di fronte allo schermo, telefono davanti | in piedi vicino allo schermo, telefono all'altezza del busto | in piedi, posizione di prontezza | address: busto inclinato, telefono verso il basso tra le mani | in piedi, telefono all'altezza del busto o braccio rilassato |
| Impugnatura | «racchetta» (telefono in verticale nel pugno) [F] | stretta di mano: schermo = faccia del dritto, dalla parte del palmo (rischio di tocchi sullo schermo: domanda aperta) | paddle nel pugno, schermo = faccia del dritto (verso la TV in posa pronta) | due mani come la mazza, base verso la palla, schermo verso il bersaglio | una mano come la palla, schermo in avanti nel punto basso |
| Ampiezza del movimento | ampia (braccio intero) | piccola (polso e avambraccio) | da piccola (dink) a media (drive) | ampia (mezzo swing di base, pieno in modalità immersiva) | ampia ma lenta (pendolo del braccio) |
| Velocità tipica del gesto | picchi 383–1.869 °/s nei 6 colpi veri del 28/10 (media mobile; un solo giocatore) [M] | rapida e breve (durata 80–150 ms) [I, DA MISURARE] | lenta nel dink, rapida nel drive [I] | molto alta nel downswing, possibile saturazione del giroscopio (CDD garantisce 1.000 °/s) [U/I] | bassa-media, picco nell'oscillazione in avanti [I] |
| Importanza dell'orientamento | bassa (direzione dalla cima ±58°, inaffidabile) [M] | alta: apertura della faccia = top spin / push | media: faccia aperta = drop/lob | **molto alta**: faccia all'impatto | media: rotazione del polso = effetto |
| Importanza della direzione | media (dal tempo) | alta | media | alta | alta |
| Importanza del timing | alta (finestra d'impatto) | **molto alta** | alta (volée), media (dink) | media (ritmo dello swing) | media (istante del rilascio) |
| Rotazione | spin dal tipo di colpo | spin centrale nel gioco | poco spin | spin dalla mazza e dalla faccia | effetto (hook) centrale |
| Numero di gesti principali (v1) | 6 tipi + servizio [F] | 2 lati × intensità × faccia | 2 lati × intensità + servizio dal basso | 1 swing (+ putt) | 1 lancio |
| Fasi del gesto | preparazione, colpo, rientro | preparazione, colpo | preparazione, colpo; servizio ad arco | address, takeaway, backswing, transizione, downswing, impatto, follow-through, finish | posizione, preparazione, backswing, apice, avanti, rilascio, follow-through |
| Tempo di reazione richiesto | 0,6–1,2 s tra i colpi [I] | il più breve: palla che attraversa il tavolo in pochi decimi di secondo [I] | ~0,2 s negli scambi veloci a rete (45 mph a 14 ft) [S], lungo nei dink | nessuno (a ritmo proprio) | nessuno (a ritmo proprio) |
| Tolleranza al rumore | media | bassa (gesti piccoli vicini al tremolio) | media | media (gesto grande) ma bassa sulla faccia | alta sul pendolo, bassa sull'effetto |
| Complessità della calibrazione | rapida + giocando [F] | bassa (posa ≤ 3 s, poi calibrazione giocando con 5 scambi col robot, nessun colpo di calibrazione) | bassa (posa pronta, colpi tipici di dink e drive imparati giocando) | **alta** (address, swing di prova, spazio, sicurezza) | media (posa, oscillazione di prova) |
| Rischio di falsi positivi | alto (preparazione letta come colpo, 5 episodi) [M] | **molto alto** (gesti corti e ravvicinati) | alto (tocco contro preparazione) | medio (prove di swing, «waggle») | medio (oscillazioni di prova, doppio trigger) |
| Complessità della fisica | media (arcade, senza Magnus) [F] | alta (spin forte, rimbalzo con attrito) | media | media (volo con portanza, rotolamento) | **alta** (birilli: urti tra corpi rigidi) |
| Sensibilità alla latenza | alta | **la più alta** | alta (volée) | bassa | bassa |
| Rischio ergonomico e di sicurezza | basso | basso | basso | **alto** (telefono che sfugge, spazio) | alto (tentazione di lanciare il telefono) |

Perché serve condividere l'infrastruttura **senza** appiattire gli sport: tutte le colonne usano gli stessi sensori, lo
stesso trasporto, gli stessi riferimenti e la stessa calibrazione comune; ma la grandezza che conta, il momento che
decide e il rischio cambiano da sport a sport. Una «gesture unica» per tutti produrrebbe un tennis tavolo impreciso, un
golf pericoloso e un bowling casuale.

## 2. Una stessa grandezza, significati diversi

| Grandezza grezza | Tennis | Tennis tavolo | Pickleball | Golf | Bowling |
|---|---|---|---|---|---|
| Picco di ‖ω‖ | istante dell'impatto e forza [F] | istante e intensità (blocco ↔ drive) | intensità (dink ↔ drive) insieme all'ampiezza | velocità della testa stimata (× leva) | velocità della palla stimata (× braccio) |
| Verso di ω attorno alla verticale | dritto o rovescio [F] | uno di due indizi del lato (l'altro: la faccia che avanza); in disaccordo decide la palla | **non usato per il lato**: con la presa nel pugno non è leggibile (`docs/b74/verifica-assi.md:196-199`), il lato viene dalla palla | direzione dello swing (percorso, debole) | deviazione del piano del pendolo |
| Normale dello schermo | piatto (poco affidabile) [M] | apertura della faccia → spin | apertura → alzata | faccia della mazza (con la rotazione sul manico) | — |
| Rotazione sull'asse lungo | misurata e non usata [F] | spin laterale (rimandato) | — | apertura/chiusura della faccia | effetto (rev rate e asse) |
| Inversione del verso | rientro della mano | — | — | fine del backswing | apice del pendolo |
| Pausa | posa neutra della calibrazione | posa neutra | profondità (orientamento mantenuto) | address | posizione iniziale |

## 3. Tassonomia delle primitive (ingressi, non colpi)

Tabella allineata ai GDD (revisione dei documenti del 29/11): «—» = non usata; «v2» = rimandata.

| Primitiva | Stato | Tennis tavolo | Pickleball | Golf | Bowling |
|---|---|---|---|---|---|
| `still` (pausa intenzionale, posa neutra) | FATTO | calibrazione, ricalibrazione passiva | posa pronta, inizio del servizio | address, finish | posa iniziale di ogni tiro |
| `angular-peak` (accelerazione rapida e decelerazione) | FATTO | colpo e istante dell'impatto | ogni colpo e impatto del servizio | controllo del downswing, impatto di riserva se satura | solo diagnostica |
| `reversal` (inversione di direzione) | FATTO | fine della carica (separa preparazione e colpo) | fine del caricamento del servizio dal basso | cima del backswing | apice del backswing |
| `orientation-hold` (orientamento mantenuto) | PROPOSTA (MS-P2-03) | — | profondità (kitchen) | base in basso all'address (la mira si sceglie con le frecce) | — |
| `wrist-roll` (rotazione del polso) | PROPOSTA (MS-P2-04) | v2 (sidespin, flick) | — | faccia all'impatto | effetto (rev rate e asse) |
| `pendulum` (movimento pendolare) | PROPOSTA (MS-P2-05, asse come parametro) | — | v2 (servizio dal basso) | putt (asse avanti-indietro) | angolo del braccio, passaggio dalla verticale (asse destra-sinistra) |
| `swing-sequence` (backswing/downswing) | PROPOSTA (MS-P2-06) | — | — | macchina a stati dello swing | — |
| `release` (rilascio virtuale) | PROPOSTA (MS-P2-07) | — | — | — | rilascio |
| `short-linear` (movimento lineare breve) | PROPOSTA (MS-P2-08) | v2 (rete di sicurezza per spinta e blocco) | — (accelerometro saturo, integrazione che deriva) | — | — |
| `long-linear` (movimento lineare ampio) | PROPOSTA (MS-P2-08) | — | — | — (follow-through misurato con l'angolo) | — |

Aiuto trasversale chiesto da tennis tavolo e pickleball: orientamento al picco nei dati di `angular-peak` (MS-P2-10).

Ogni sport combina le primitive nel suo adattatore; nessuna primitiva conosce il nome di un colpo.

## 4. Matrice di priorità

Punteggi da 1 a 5 (**5 = più favorevole**). Motivazione sintetica nella colonna; i valori sono [I] di progetto basati
sull'audit e sulla ricerca, da rivedere dopo la fase 3 con le registrazioni etichettate.

| Criterio | Tennis tavolo | Pickleball | Golf | Bowling | Motivazione |
|---|---|---|---|---|---|
| Compatibilità del gesto con i sensori | 3 | 4 | 3 | 4 | TT: 6–9 campioni per colpo a 60 Hz; golf: saturazione e quantizzazione (25° tra due campioni a 1.500 °/s); pendolo e colpi compatti del pickleball ben dentro i limiti |
| Semplicità della calibrazione | 4 | 4 | 2 | 3 | golf: address, swing di prova, scelta della modalità e dello spazio |
| Ampiezza e velocità adatte a casa | 4 | 4 | 2 | 3 | golf pieno richiede spazio; bowling braccio intero ma lento |
| Insensibilità alla latenza | 1 | 2 | 5 | 5 | golf e bowling sono a ritmo proprio |
| Semplicità della fisica | 2 | 3 | 3 | 2 | spin del TT; urti dei birilli |
| Facilità di un'esperienza divertente | 3 | 3 | 4 | 5 | generi di movimento collaudati per golf e bowling; il pickleball vive di sottigliezze (kitchen) |
| Riutilizzo del codice esistente | 4 | 5 | 2 | 2 | finestra d'impatto, CPU, `site/js/match/physics.js` e `rules.js` per gli sport di racchetta |
| Basso rischio ergonomico | 4 | 4 | 1 | 2 | telefono che sfugge nello swing; tentazione di lanciare |
| Rapidità del vertical slice | 3 | 4 | 3 | 3 | birilli e swing sono sistemi nuovi; il pickleball eredita molto |
| Facilità di playtest | 3 | 3 | 4 | 5 | colpo singolo ripetibile ed etichettabile (golf, bowling) contro scambi |
| Potenziale per eventi e postazioni | 4 | 3 | 4 | 5 | partite brevi e comprensibili; il golf pieno chiede spazio |
| **Totale (su 55)** | **35** | **39** | **33** | **39** | |

Letture che i totali nascondono:

- **Tennis tavolo: facile da prototipare, difficile da rendere preciso.** Riusa molto del tennis, ma è lo sport più
  sensibile alla latenza e ai falsi positivi, con gesti di 6–9 campioni. Va fatto dopo aver misurato la latenza fine a
  fine e il riconoscimento dei gesti corti.
- **Golf: richiede una nuova modalità di calibrazione, una macchina a stati nuova e una decisione sulla frequenza**
  (60 Hz contro 200 Hz dell'app) e ha il rischio di sicurezza più alto. Ottimo per il playtest (swing singoli
  etichettabili).
- **Pickleball: il più vicino al tennis** (riuso massimo; `site/js/match/rules.js` è una base da adattare: punteggio a
  15-30-40 con let e seconda palla, mentre il pickleball ha un solo servizio e il punteggio a 11), ma la sua
  identità dipende dalla kitchen, che va resa giocabile senza misurare il corpo (proposta del GDD: profondità scelta
  inclinando il telefono, inerzia simulata dopo la volée).
- **Lato del colpo (dritto o rovescio)**: i GDD degli sport di racchetta non si fidano del solo verso del gesto. Nel
  tennis, con il telefono dritto nel pugno, l'asse del colpo è quasi orizzontale e il lato dal gesto era giusto nell'83%
  dei colpi anche con gli assi corretti [M]. Il tennis tavolo vota tra due indizi, il pickleball prende il lato dalla
  palla. Va misurato nella fase 3 (MS-P3-11) prima di scegliere.
- **Bowling: il più adatto a validare la piattaforma** (primitive nuove `still`, `reversal`, `pendulum`, `release`,
  insensibile alla latenza, etichette facili), con due rischi: la fisica dei birilli e la sicurezza del gesto di rilascio.

### 4.1 Raccomandazione sull'ordine (da confermare con i dati)

Il prompt chiede di non dichiarare in anticipo il primo sport. Proposta: la **fase 3** registra, con 3 persone, 30 gesti
etichettati per ognuno dei gesti chiave dei quattro sport (dritto e rovescio corti del tennis tavolo; dink e drive del
pickleball; mezzo swing del golf; pendolo e rilascio del bowling) e li rigioca nel replay lab. Il primo vertical slice è
lo sport che, a parità di sicurezza accettabile, ottiene il miglior compromesso tra richiamo, falsi positivi e
ripetibilità. **Ipotesi di partenza** [I]: bowling come banco di prova della piattaforma e pickleball in parallelo come
banco di prova del riuso dal tennis; tennis tavolo e golf dopo, ciascuno con il suo prerequisito (latenza fine a fine;
frequenza e sicurezza). La decisione finale spetta all'utente con i numeri della fase 3 (`MULTISPORT_ROADMAP.md` §3).

## 5. Sintesi delle risposte di game design (domande 11–18)

| # | Domanda | Tennis tavolo | Pickleball | Golf | Bowling |
|---|---|---|---|---|---|
| 11 | Gesto principale | colpo corto di polso (dritto/rovescio) | colpo compatto con intensità variabile | swing con impatto virtuale | pendolo con rilascio virtuale |
| 12 | Feature per gesto, direzione, intensità | picco, durata, ampiezza; verso attorno alla verticale; normale della faccia; tempo | picco + ampiezza + durata; verso; faccia; orientamento mantenuto (profondità) | angolo del backswing, ritmo, velocità angolare (con riserva per la saturazione), rotazione sul manico, istante del ritorno all'address | velocità angolare in avanti, istante del passaggio dal basso, deviazione del piano, rotazione del polso |
| 13 | Primitive condivise | §3 | §3 | §3 | §3 |
| 14 | Azioni specifiche | top spin, push, blocco, drive | dink, drop, drive, volley, reset, servizio dal basso | swing per bastone, putt | lancio con velocità, linea ed effetto |
| 15 | Regole essenziali | 11 punti, 2 di scarto, servizio ogni 2 punti, let (ITTF 2026) | kitchen, due rimbalzi, servizio dal basso in diagonale, side-out o rally scoring (USAP 2026) | conteggio dei colpi, colpo e distanza (Rules of Golf 2023, prossima edizione 2028) | 10 frame, strike, spare, 10° frame, foul (USBC 2026-27) |
| 16 | Semplificazioni arcade | servizio semplificato, movimento automatico, game unico | movimento automatico con scelta della profondità, rally scoring per la fiera | modalità compatta, aiuti di traiettoria, vento opzionale | niente foul fisico, olio semplificato |
| 17 | Vertical slice minimo | scambio con il robot e la CPU, dritto/rovescio, direzione, punteggio a 11 | scambio, dink contro drive, kitchen e due rimbalzi | driving range con bersaglio | lancio con direzione, velocità, effetto, birilli e punteggio |
| 18 | Misura del divertimento e del controllo | `PLAYTEST_PROTOCOL.md` §5 (scala del senso di controllo, curva di apprendimento, rigiocate volontarie) | idem | idem | idem |
