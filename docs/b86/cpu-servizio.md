# B86 · CPU che colpisce vicino e lancio del servizio più basso (26/11/2026)

Prodotto: **ONLINE / generico** («Super Shot»). La **fiera resta identica** (pacchetto `torino-2026`): stessa partita
simulata bit per bit e stesse uscite degli otto banchi. Due regole di gioco, prima vietate, approvate dall'utente il 26/11
perché i personaggi (scala 0,91, racchetta incontro alla palla: `docs/b86/personaggi.md`) sembrino naturali, con la
richiesta di misure prima e dopo:

1. **Impatto della CPU**: la CPU colpiva la palla quando era a 1,32 m davanti a lei (lungo il campo): nel fotogramma del
   colpo la racchetta era lontana dalla palla. Nel generico la colpisce a **0,7 m** (mediana misurata 0,63 m).
2. **Lancio del servizio**: la palla partiva da 1,18 m a 6,32 m/s e arrivava a 3,39 m (nel motore), molto sopra personaggi
   alti 1,6-1,8 m. Nel generico parte a **5,4 m/s** e arriva a **2,80 m** (0,59 s dopo il lancio invece di 0,69).

Regola chiesta: la CPU deve restare forte come oggi e il servizio deve dare gli stessi esiti (velocità, palle dentro, ace)
con le stesse finestre di tempo rispetto al punto più alto del lancio. Le misure sono del **gioco simulato** (motore vero
senza disegno, profili di giocatore simulati: `scripts/audit/`), non di persone vere.

## Le regole nel pacchetto

| Dove | Cosa |
|---|---|
| `src/natpf/edizioni/generico.js` | voce nuova `gioco: { cpuImpatto: 0.7, lancioVy: 5.4 }` |
| `src/natpf/edizioni/torino-2026.js` | `gioco: { cpuImpatto: 1.32, lancioVy: 6.32 }` (come sempre) |
| `src/natpf/natpf_edition.js` | `GIOCO_FIERA`, `cpuImpatto()`, `lancioVy()`, `lancioScarto()` (quanto il colmo del lancio è più basso di quello della fiera: 0,589 m nel generico, **0 esatto** nella fiera), `impostaGioco()` (valori forzati per prove e banchi). Un pacchetto senza la voce gioca come la fiera |

## Che cosa fa il codice

### 1 · La CPU colpisce a 0,7 m, ma prende le stesse palle della fiera

Prima prova (solo la soglia a 0,7 m): la CPU misurava la portata 0,03-0,08 s più tardi, quando la palla si era già
spostata di lato. I servizi larghi, messi apposta al limite della sua portata, passavano: nel banco del servizio a Casual
gli **ace del servizio esterno perfetto da 6,4% a 69,5%** (con il lancio nuovo 89%), a Pro da 7,8% a 23,8%; negli scambi
più vincenti di chi gioca ma meno errori della CPU (più vicina e più ferma all'impatto) e la palla della CPU **fino al
7% più veloce** (parte 0,6 m più lontano dal bersaglio con lo stesso tempo di volo). Per questo:

- **Lettura della palla** (`game_engine._natpfCpuImpatto`, solo quando `cpuImpatto()` è sotto 1,32): la CPU decide dove
  decideva nella fiera, con le stesse condizioni e nello stesso passo (palla a 1,32 m, altezza, portata, Leggenda che
  lascia passare le palle fuori, swing a vuoto con la palla fuori portata, sorteggio del compagno a rete nel doppio a
  0,88 m), e colpisce quando la palla arriva a 0,7 m davanti a lei (il compagno a rete a 0,7 m), o subito se la palla le è
  già passata accanto (succede anche nella fiera: fino al 5% dei colpi). La lettura (`natpfCpuPresa`: distanza di lato, corsa,
  altezza e rimbalzi della palla) la usano gli errori (`natpf_skill.cpuReturnPlan`, `cpuLettura`), la scelta difensiva
  (`_executeOpponentReturn`), la Leggenda (`natpf_legend.legendDecide`) e volée e schiacciata (`natpf_net_play.cpuNetShot`).
- **Volo del colpo della CPU** (`natpf_skill.cpuFlightStretch`): la palla parte 0,6 m più lontano dal bersaglio; il volo
  si allunga di metà del tratto in più (radice del rapporto delle distanze). Con lo stesso volo la CPU era più forte, con
  la stessa velocità più debole (misure sotto).
- **Affondo della Leggenda** (`legendStep`): serve alla decisione, resta riferito a 1,32 m. **Allungo visivo**
  (`legendReachPose`): guarda dove sarà la palla all'impatto vero (`cpuImpatto()`).
- **Swing a vuoto** della CPU: stesso codice, spostato in `_natpfCpuSwingVuoto` (usato da fiera e generico).
- Nella fiera il ramo di sempre, con le stesse istruzioni (1,32 e 0,88).

### 2 · Lancio più basso, stesse finestre rispetto al colmo

- `_startServeToss`: `lancioVy()`.
- Tutte le soglie del lancio sono **altezze della fiera meno `lancioScarto()`**: sotto il colmo la palla sta g·τ²/2 più in
  basso qualunque sia il lancio, quindi la soglia resta allo stesso istante τ dal colmo. Sono: indicatore «SERVE APEX
  TIMING» (colmo 3,35 m e «SWEET SPOT» da 2,05 m), swing in attesa della webcam «argon», del Player 2 senza telefono e della
  dimostrazione (`_natpfTossRising`, 1,45-2,25 m, e scatto a 2,68 m), battuta della CPU e servizio automatico del B25 (2,75
  m), voto del servizio senza telefono (2,05-3,55 m «POWER», sotto 1,72 m «EARLY»), palla troppo bassa per battere (1,25 m),
  lancio a vuoto (0,95 m: nel generico la palla scende fino a 0,36 m prima di tornare in mano, così anche la battuta molto
  in ritardo vale come nella fiera).
- Le regole già scritte sul tempo dal colmo restano quelle: `NO.SERVE.ignoreBefore` 0,42 s, `perfect` 0,18, `span` 0,4,
  `choiceTau` 0,15 (direzione del servizio dal telefono), `NI.WEAK.serveWait` 0,3, `natpf_serve_coach` («Colpisci!» da
  0,24 s prima a 0,32 s dopo), salto del servizio di `natpf_contatto_visivo`. Il blocco dei primi 0,16 s dopo il lancio
  (`phaseTimer`) resta in secondi dal lancio: con il lancio di 0,59 s finisce 0,43 s prima del colmo, subito prima di
  `ignoreBefore` (0,42 s).
- **Primo rimbalzo del servizio** (`natpf_skill.serveBounceK`): battuta 0,59 m più in basso con lo stesso volo e lo stesso
  bersaglio vuol dire palla meno ripida e rimbalzo più basso (servizio della CPU a Casual: colmo dopo il rimbalzo 1,58 m
  invece di 1,71; a Pro 1,37 invece di 1,65). Chi risponde come il profilo «umano» (gesto 0,25 s dopo il rimbalzo, dato dal
  video del 23/10) lo mancava il doppio delle volte (colpi a vuoto «troppo presto» 17 → 39 su circa 425 servizi a Casual;
  ace della CPU 6,0% → 10,1%). Il primo rimbalzo di ogni servizio moltiplica la velocità verticale per il rapporto tra quella
  che la palla avrebbe avuto dalla battuta della fiera e quella che ha (misurato: 1,08-1,10 per il servizio dal
  telefono, 1,08-1,14 per quello della CPU): dopo il rimbalzo la palla sale e corre
  come nella fiera (colmo 1,71 m a Casual, 1,68 a Pro; 15 colpi a vuoto su 414). Lo stesso fattore è nella previsione dei
  piani (`natpf_impact.predictBall`). Solo il generico (`lancioScarto() > 0`).
- La dimostrazione 3D del servizio nel tutorial non cambia: il suo intervallo lancio → battuta viene dal video (0,835 s;
  la serie «classica» 0,69 s) e non dal lancio del motore; le scritte («Colpisci quando la palla è in alto») valgono.

### Banchi

- `scripts/audit/rally-balance.mjs`: il servizio dei profili senza telefono si batteva 0,55 s dopo il lancio (0,14 s prima
  del colmo con il lancio della fiera); ora allo stesso istante rispetto al colmo che chi gioca vede (`tossLead`: 0 esatto
  nella fiera). Il servizio dal telefono dei banchi (`servizio.mjs`) era già riferito al colmo.
- `scripts/audit/b86-cpu-servizio.mjs` (nuovo): dove colpisce la CPU, lancio, servizio di chi gioca e della CPU, doppio
  (`--doppio`), valori forzati (`--gioco=`), impronta della partita fissa (`--impronta`).

## Misure

Uscite e strumenti di misura: cartella di lavoro `b86/cpu/` dello scratchpad della sessione (`base/` prima, `finale/`
dopo: gli otto banchi per fiera e generico, ognuno da una copia ferma del codice; `confronto-finale.md`; prove intermedie
in `var/` e `var2/`). Prima del lavoro fiera e generico davano uscite identiche in tutti gli otto banchi (il gioco era lo
stesso). Errore tra parentesi: errore standard tra i semi.

### Fiera: identica

| Prova | Prima | Dopo |
|---|---|---|
| impronta della partita fissa (`b86-cpu-servizio.mjs --impronta`: Pro, «medio», seme 86, 40 punti, ogni colpo della CPU e ogni servizio) | `afbcac23abc18ad4` | `afbcac23abc18ad4` |
| generico con i valori della fiera (`--gioco=cpuImpatto=1.32,lancioVy=6.32`) | | `afbcac23abc18ad4` |
| `audit:serve`, `audit:serve --naturale`, `audit:cpu`, `audit:rally`, `audit:legend`, `audit:rete`, `audit:movimento`, `audit:rhythm` | | uscite identiche, riga per riga |

### Generico: dove colpisce la CPU, lancio e servizio

`b86-cpu-servizio.mjs`, 4 semi × 200 punti per riga (prima: copia del codice di prima; dopo: codice finale).

| Misura | Prima | Dopo |
|---|---|---|
| distanza palla-CPU lungo il campo all'impatto, p10 / p50 / p90 | 1,16-1,20 / 1,25-1,26 / 1,30-1,31 m | 0,56-0,59 / 0,62-0,65 / 0,68-0,69 m |
| colpi con la palla già passata accanto alla CPU (presi subito, dietro di lei) | 0-4,7% | 0-4,0% |
| altezza della palla all'impatto della CPU, p50 | 0,36-0,43 m | 0,51-0,60 m |
| colpi della CPU con la palla sotto 0,82 m (il motore la alza a 0,82 per farla partire) | 87-100% | 75-94% |
| colmo del lancio (senz'aria; nel motore 3,39 → 2,80 m) / istante del colmo | 3,36 m / 0,69 s | 2,77 m / 0,59 s |
| battuta di chi gioca (servizio dei profili), altezza / τ dal colmo / km/h | 3,28-3,29 m / 0,13-0,14 s / 70,0-70,4 | 2,69-2,70 m / 0,13-0,14 s / 70,9-71,3 |
| battuta della CPU, altezza / τ dal colmo | 3,39 m / 0,024 s | 2,79 m / 0,023 s |
| servizio della CPU, km/h (Casual / Pro / Leggenda) | 65,7-66,0 / 120,2-120,4 / 114,3-114,7 | 66,2-67,0 / 119,6-120,0 / 114,1-114,4 |
| rimbalzo del servizio della CPU (m dalla rete), Casual / Pro | 5,84-5,85 / 5,19-5,21 | 5,84-5,85 / 5,17-5,21 |
| servizio della CPU contro «umano» a Casual: ace / risposta sbagliata (circa 415 servizi) | 6,0% / 5,3% | 5,3% / 5,7% |
| servizio della CPU a Pro e Leggenda, ace / risposta sbagliata (6 righe, circa 390 servizi l'una) | 0-11,5% / 2,9-12,4% | 0-14,1% / 2,0-11,3% |
| colpo della CPU, km/h medi (Casual / Pro / Leggenda) | 74,2-76,8 / 83,8-85,8 / 82,7-84,0 | 76,3-78,3 / 85,6-87,7 / 83,5-87,4 |
| errori pianificati della CPU per colpo (Casual / Pro) | 11,1-14,8% / 2,9-3,3% | 11,5-15,4% / 2,6-3,4% |

`audit:rhythm` (mediane): velocità del colpo della CPU da +1,4% (Pro, «tennista») a +5,5% (Leggenda, «tennista»); dal
colpo della CPU all'impatto di chi gioca da -0,02 a +0,03 s; dal rimbalzo all'impatto uguale (±0,02 s).

### Generico: forza della CPU

`audit:cpu` (8 semi × 300 punti), punti vinti da chi gioca e come finiscono:

| livello/profilo | punti vinti % | game % | vincenti % | CPU fuori % | palla non presa % | errori CPU per colpo % |
|---|---|---|---|---|---|---|
| casual/umano | 85,6 → 85,5 (±0,87) | 99,6 → 99,0 | 47,6 → 46,6 | 31,7 → 30,9 | 4,2 → 5,0 | 10,6 → 11,0 |
| casual/medio | 94,8 → 94,6 (±0,51) | 100 → 100 | 51,3 → 51,9 | 35,7 → 34,6 | 3,3 → 3,7 | 13,9 → 14,3 |
| casual/amatore | 86,5 → 86,5 (±0,59) | 99,6 → 99,0 | 43,8 → 43,9 | 34,9 → 35,2 | 4,3 → 4,2 | 10,6 → 10,9 |
| casual/tennista | 99,1 → 99,1 (±0,3) | 100 → 100 | 69,4 → 68,9 | 25,5 → 26,0 | 0,0 → 0,1 | 18,2 → 18,5 |
| casual/bambino | 52,2 → 51,1 (±1,0) | 54,8 → 52,7 | 14,9 → 14,4 | 31,4 → 30,2 | 31,9 → 33,9 | 10,8 → 10,9 |
| pro/umano | 60,8 → 59,6 (±0,92) | 76,1 → 73,9 | 41,1 → 40,9 | 13,8 → 13,6 | 9,4 → 11,7 | 3,0 → 3,0 |
| pro/medio | 60,6 → 59,8 (±0,84) | 74,3 → 75,0 | 43,4 → 41,4 | 12,7 → 13,3 | 21,6 → 21,9 | 3,7 → 3,9 |
| pro/amatore | 50,8 → 54,0 (±1,45) | 50,7 → 58,8 | 34,6 → 36,7 | 11,6 → 12,2 | 20,7 → 18,7 | 2,8 → 3,0 |
| pro/tennista | 92,5 → 93,1 (±0,52) | 99,8 → 100 | 82,5 → 83,3 | 7,8 → 8,0 | 1,3 → 1,0 | 3,0 → 3,1 |
| pro/bambino | 16,4 → 17,3 (±0,9) | 1,0 → 0,8 | 6,4 → 6,8 | 7,6 → 7,0 | 58,3 → 58,9 | 3,0 → 3,3 |

Controllo su più semi delle righe più lontane (`cpu-pressione`, 32 semi 2001 + 41·i, fiera → generico): pro/amatore 53,1
(±0,61) → 52,6 (±0,57); pro/umano 62,5 (±0,75) → 60,7 (±0,70), palla non presa 10,3 → 12,4; leggenda/umano 20,8 (±0,44) →
20,6 (±0,52); leggenda/amatore 14,4 (±0,37) → 14,7 (±0,47). Con 16 semi (1001 + 37·i): pro/medio 61,5 → 61,5, pro/umano
62,0 → 63,2, pro/amatore 52,7 → 53,3.

`audit:legend` (Leggenda, 8 semi × 300 punti): tutti i criteri rispettati prima e dopo (anche «pro contro medio: 70-85%
dei game», 73,1% → 75,0%; «casual contro medio ≥ 95%», 100% → 100%).

| profilo | punti di chi gioca % | game vinti dalla CPU % | errori della CPU per colpo | affondi |
|---|---|---|---|---|
| medio | 13,9 → 14,2 (±1,21) | 99,1 → 99,5 | 2,4 → 2,4% | 1572 → 1622 |
| amatore | 14,1 → 14,9 (±0,77) | 98,8 → 99,8 | 2,2 → 2,4% | 1198 → 1202 |
| tennista | 28,6 → 29,9 (±0,89) | 92,3 → 90,0 | 2,7 → 2,8% | 5409 → 5391 |
| preciso | 31,4 → 36,3 (±1,26) | 89,2 → 81,9 | 2,8 → 3,2% | 3599 → 3679 |
| bambino | 7,5 → 8,3 (±0,44) | 100 → 100 | 2,3 → 2,8% | 345 → 310 |
| impreciso | 6,0 → 5,1 (±0,58) | 100 → 100 | 2,3 → 2,2% | 814 → 806 |

«preciso» con 40 semi (la stessa prova raccomandata dall'audit per decidere sulla Leggenda): 33,8 (±0,61) → 34,0 (±0,67);
«tennista» 29,1 (±0,45) → 29,9 (±0,41). Lo scarto con 8 semi era il caso.

`audit:rally` (3 semi × 200 punti, 20 righe): punti vinti con scarti tra -2,0 e +4,4 punti (casual/impreciso 62,3 → 66,7;
pro/medio 59,3 → 61,0; pro/umano 61,2 → 59,2), colpi per punto tra -1,0 e +0,6. `audit:rete` e `audit:movimento` (3 semi
× 300 punti): punti vinti tra -3,2 e +5,8 (pro/amatore 50,0 → 55,8; leggenda/umano 19,1 → 23,5; con 32 semi le stesse
celle restano uguali, vedi sopra).

Doppio contro la CPU (`b86-cpu-servizio.mjs --doppio`, 4 semi × 200 punti): punti vinti casual/medio 91,1 → 90,5,
casual/umano 83,3 → 83,5, pro/medio 57,0 → 56,0, pro/umano 54,6 → 53,3; volée del compagno della CPU 1224 → 1224, 1299 →
1197, 2605 → 2485, 3219 → 3255, a 0,72-0,80 m → 0,59-0,62 m (mediana).

### Generico: servizio di chi gioca

`audit:serve`, banco (chi gioca batte ogni punto, 1200 servizi per riga): ace, risposte sbagliate della CPU, punti vinti.

| livello/tipo | ace % | risposta sbagliata % | punti vinti % | km/h |
|---|---|---|---|---|
| casual/tutorial | 0 → 0 | 15,0 → 14,3 | 88,3 → 87,7 | 83 → 83 |
| casual/piattoForte | 0 → 0 | 15,8 → 17,8 | 87,7 → 88,3 | 102 → 103 |
| casual/perfettoStretto | 3,7 → 3,7 | 19,9 → 19,7 | 89,6 → 89,3 | 102 → 103 |
| casual/ritardo | 0 → 0 | 13,7 → 13,4 | 86,9 → 87,3 | 80 → 81 |
| casual/forteRitardo | 0 → 0 | 15,5 → 14,0 | 87,3 → 86,1 | 94 → 95 |
| pro/tutorial | 0 → 0 | 5,0 → 6,3 | 54,3 → 54,3 | 83 → 83 |
| pro/piattoForte | 0 → 0 | 8,5 → 7,4 | 56,7 → 55,0 | 102 → 103 |
| pro/perfettoStretto | 4,8 → 4,5 | 10,2 → 9,6 | 62,3 → 60,3 | 102 → 103 |
| pro/ritardo | 0 → 0 | 2,9 → 3,3 | 54,8 → 54,3 | 80 → 81 |
| pro/forteRitardo | 0 → 0 | 3,2 → 2,8 | 56,0 → 55,3 | 94 → 95 |
| leggenda (5 tipi) | 0 → 0 | 1,7-4,2 → 1,8-4,6 | 14,8-17,2 → 13,5-18,6 | come sopra |
| casual/perfettoEsterno (`--tipi`) | 6,4 → 7,9 | 21,3 → 25,8 | 89,9 → 91,3 | 104 → 105 |
| casual/perfettoT | 0 → 0 | 14,8 → 14,7 | 87,6 → 88,1 | 101 → 102 |
| pro/perfettoEsterno | 7,8 → 9,6 | 11,9 → 11,3 | 62,9 → 66,4 | 104 → 105 |
| pro/perfettoT | 0 → 0 | 7,2 → 7,3 | 57,1 → 58,3 | 101 → 102 |

Falli: 0 prima e dopo in ogni riga. Il servizio parte 0,59 m più in basso e va 1 km/h più veloce (circa l'1%). Sul
servizio esterno perfetto a Casual (1100 risposte) la probabilità d'errore pianificata della CPU è la stessa (0,2612 →
0,2626; allungo medio 0,947 → 0,954): lo scarto delle risposte sbagliate è il caso delle partite (con la stessa probabilità
il conto prima era 2,6 deviazioni sotto l'atteso, dopo 1,4 sopra).

`audit:serve --naturale` (servizio del telefono «insegnato, tardi, piano», 3 semi × 300 punti, 36 righe), tutti i
servizi di un livello insieme: punto diretto Casual 15,6 → 15,9%, Pro 5,4 → 5,2%, Leggenda 2,3 → 2,0%; punti al servizio
74,2 → 73,5%, 39,5 → 38,8%, 12,3 → 12,4%; ace 0 → 0; km/h +1. Le singole righe oscillano (game ±16 punti su 130-200
game, nei due versi).

### Perché le correzioni: la prima prova (solo le due regole)

| Misura (generico) | Fiera | Solo le regole | Con le correzioni |
|---|---|---|---|
| ace del servizio esterno perfetto, Casual / Pro (banco, 1200) | 6,4% / 7,8% | 89,4% / 27,6% | 7,9% / 9,6% |
| `audit:cpu` casual/umano: punti vinti, CPU fuori, palla non presa | 85,6 / 31,7 / 4,2 | 80,7 / 24,0 / 8,0 | 85,5 / 30,9 / 5,0 |
| `audit:cpu` pro/umano: punti vinti, vincenti | 60,8 / 41,1 | 63,9 / 46,7 | 59,6 / 40,9 |
| velocità del colpo della CPU, Pro «medio» (p50) | 23,7 m/s | 25,4 m/s (lettura senza volo allungato) | 24,5 m/s |
| `audit:legend` «pro contro medio» (70-85% dei game) | 73,1% | 68,7% (lettura senza volo allungato: KO) | 75,0% |
| servizio della CPU a Casual: colmo dopo il rimbalzo, colpi a vuoto di «umano» | 1,71 m, 17 | 1,58 m, 39 | 1,71 m, 15 |

Volo del colpo della CPU dopo la lettura (`cpu-pressione`, Pro, 16 semi × 300 punti, punti di chi gioca; fiera: medio
61,5, umano 62,0, amatore 52,7): con lo stesso volo 59,4 / 59,8 / 51,9; con metà del tratto in più (scelto) 61,5 / 63,2 /
53,3; con tutto il tratto (stessa velocità) 63,3 / 62,7 / 53,3.

### Cosa resta diverso (misurato)

- La palla della CPU va un poco più veloce (da +1% a +5% di mediana) e arriva quasi nello stesso tempo; con chi gioca
  come «umano» a Pro finiscono con la palla non presa 2 punti su 100 in più (10,3 → 12,4 con 32 semi), con i punti vinti
  entro l'errore (-1,8 ±1,0 con 32 semi, +1,2 con 16 semi, -1,2 con 8).
- Il servizio di chi gioca va 1 km/h più veloce; il rimbalzo di ogni servizio è alto come nella fiera per una regola
  apposta (`serveBounceK`), non per la fisica della battuta più bassa.
- La CPU colpisce la palla un poco più alta (mediana 0,5-0,6 m invece di 0,4) e la palla «saltata» a 0,82 m alla partenza
  succede meno spesso (75-94% invece di 87-100%): è il motore di sempre, non toccato qui.

## File toccati

- `natpf-tennis/src/natpf/edizioni/generico.js`, `natpf-tennis/src/natpf/edizioni/torino-2026.js`: voce `gioco`.
- `natpf-tennis/src/natpf/natpf_edition.js`: `GIOCO_FIERA`, `cpuImpatto`, `lancioVy`, `lancioScarto`, `impostaGioco`.
- `natpf-tennis/src/game_engine.js`: lancio (`_startServeToss`, `_natpfTossRising`, soglie del lancio e di
  `_executeServeHit`), fattore del primo rimbalzo del servizio, ramo della CPU diviso tra fiera (codice di sempre) e
  `_natpfCpuImpatto`, `_natpfCpuSwingVuoto`, allungo della lettura e volo in `_executeOpponentReturn`.
- `natpf-tennis/src/natpf/natpf_skill.js`: `cpuLettura`, `cpuFlightStretch`, `serveBounceK`, lettura in `cpuReturnPlan`.
- `natpf-tennis/src/natpf/natpf_legend.js`: affondo a `GIOCO_FIERA.cpuImpatto`, allungo visivo a `cpuImpatto()`, lettura
  in `legendDecide`.
- `natpf-tennis/src/natpf/natpf_net_play.js`: altezza e rimbalzi della lettura in `cpuNetShot`.
- `natpf-tennis/src/natpf/natpf_impact.js`: fattore del primo rimbalzo del servizio in `predictBall`.
- `natpf-tennis/scripts/audit/rally-balance.mjs` (`tossLead`), `natpf-tennis/scripts/audit/b86-cpu-servizio.mjs` (nuovo),
  `natpf-tennis/test/natpf-b86-cpu-servizio.test.mjs` (nuovo), questo documento.

## Prove

- `test/natpf-b86-cpu-servizio.test.mjs` (nuovo, 6 prove): valori dei pacchetti; **fiera identica** (impronta della
  partita fissa uguale a quella misurata sul gioco di prima, `afbcac23abc18ad4`; il generico con i valori della fiera dà la
  stessa partita); nel generico la CPU colpisce con la palla al più a 0,7 m davanti (mediana 0,6-0,7 m); colmo del lancio
  2,80 m (fiera 3,39 m), lancio a vuoto e battuta della CPU allo stesso istante dal colmo; servizio dal telefono allo stesso
  istante dal colmo (da 0,4 s prima a 0,5 s dopo): stesso voto, stessa scelta, stesso rimbalzo, km/h entro il 3%;
  affondo della Leggenda uguale nelle due edizioni.
- Gioco (`cd natpf-tennis && npm test`): **2167/2167**. Sito e pagina del telefono (`node --test tools/test/*.test.mjs`):
  **347/347**. Con gli otto banchi in corso sulla stessa macchina «B82.2, sfida tra due computer» (`natpf-rimbalzo-b82`) è
  caduta una volta per i tempi e passa da sola e nel giro completo.
- Banchi: gli otto di sopra per fiera e generico (`exit 0` tutti, criteri della Leggenda rispettati), più `b86-cpu-servizio.mjs`.

## Cosa non è verificato

- Nessuna prova con **telefono vero**, **persone vere** o nel **browser**: i numeri sono del motore senza disegno con i
  profili simulati. In particolare non ho visto il nuovo lancio a schermo né la CPU che colpisce a 0,7 m con i personaggi
  (il disegno del colpo è del lavoro sui personaggi, `natpf_contatto_visivo.js`).
- Il **doppio** e la **sfida tra due persone** (stesso schermo, due computer): il doppio contro la CPU solo nel banco
  B86 (righe sopra); tra due persone il lancio e il rimbalzo del servizio cambiano allo stesso modo per tutti e due, senza
  misure di persone.
- Il **rimbalzo realistico** (opzione del generico): il fattore del primo rimbalzo del servizio è calcolato con il rimbalzo
  classico e applicato anche con l'opzione accesa; non misurato con l'opzione accesa.
- Con il lancio più basso il tempo tra il lancio e la prima battuta accettata (0,42 s prima del colmo) scende da 0,27 s a
  0,17 s: un gesto del telefono subito dopo il lancio (coda del gesto del lancio) che prima veniva ignorato ora può
  diventare un servizio in anticipo. Non provato con un telefono vero.

## Per chi lavora al disegno dei personaggi (file non toccati qui)

Valori di disegno pensati per il colmo di 3,36 m: `player_body_animation.js` (righe con `(h.pos.y - 1.1) / 2.1` e
`(h.pos.y - 1.12) / 1.95`), `racket_kinematics.js` (`(c.pos.y - 1.15) / 1.65`), il commento del salto del servizio in
`natpf_contatto_visivo.js` («porta la palla a 3,36 m»), lo sguardo in prima persona al servizio (`game_engine`,
`smoothstep(ball.pos.y, 1.3, 2.6)`). Con il colmo a 2,80 m le pose del lancio arrivano a circa l'80-100% invece del 100%.
