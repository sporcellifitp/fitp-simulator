# B77 · Direzione dei colpi: tappa B36.3 «Cima non credibile → tempo pieno come Classica»

**Stato.** Fatto sul ramo locale `b77-direzione` (base `natpf-simulator` `2600953`, versione pubblicata 2026-11-20.2), **non**
pubblicato: niente push, file di versione e documenti vivi non toccati (li aggiorna l'agente principale). Prodotto: **FIERA**.
Decisione dell'utente del 22/11: «**Nuova» resta accesa allo stand**, con la tappa B36.3 ridefinita: quando la cima del
telefono non è credibile, il colpo usa il tempo pieno come «Classica».

## In breve (per te)

- **Cosa cambia per chi gioca con «Nuova».** Quando il telefono legge bene la cima (entro 45° dal proprio colpo abituale)
  non cambia niente: la cima decide la direzione, il momento del colpo la ritocca. Quando **non la legge bene** (oltre 60°,
  oppure il colpo abituale non è ancora imparato, o il gesto è verticale) la palla **non finisce più al centro**: la manda il
  momento del colpo, come nella Classica (in anticipo incrociata, in ritardo lungolinea). Tra 45° e 60° una via di mezzo,
  senza gradini.
- **Come si attiva.** Pannello dello stand (Ctrl+Maiusc+K; F9 nel programma Windows; 3 s sul marchio NATPF del menu; ❚❚
  tenuto 3 s in campo) → **«Direzione dei colpi»** → un clic: «Nuova» (gialla). Vale dalla prossima partita, minigioco,
  riscaldamento o scambi di prova; resta salvata su quel PC. Sul PC dello stand è già salvata «Nuova» dal 21/11: con la
  versione nuova non c'è niente da fare.
- **Di base resta «Classica»** (hai detto «accesa allo stand», non «di base»): su un PC nuovo, o dopo aver cancellato i dati
  del programma, «Nuova» va accesa a mano. Con «Classica» il gioco è identico a prima (provato su 10 000 colpi).
- La voce non dice più «in lavorazione, non da provare». Avviso dopo il clic: «Direzione dei colpi: Nuova. La cima del
  telefono decide la direzione; quando la cima non si legge bene decide il momento del colpo, come nella Classica. Vale
  dalla prossima partita o minigioco; resta salvata».
- **Il compromesso.** I colpi con la cima non credibile sono colpi di «Classica» in tutto: se sono molto fuori tempo escono
  di lato come nella Classica (allo stand i punti finiti fuori erano 31% con Classica e 19% con Nuova). Ci si aspetta un
  numero in mezzo; lo dirà il prossimo registro (§8).
- Tutti i numeri del §4 sono **SIMULATI** (giocatori simulati, non persone).

## 1. Come la tappa è ridefinita rispetto al piano

Nel piano (`docs/b36/piano-direzionalita.md` §8) la B36.3 era «Riferimento della mira»: scegliere il centro della mira per
partita. Quella parte **non è fatta**. La B36.3 di questo blocco è la decisione del 22/11, nata dai registri del 20–21/11
(276 partite con «Nuova»): la cima non è credibile in circa metà dei colpi (metà dei colpi entro ±48°, 52,7% oltre 45°); con
la B36.1 quei colpi avevano piatto 0 e tempo che pesava 0,3, cioè palla al centro: palle oltre 2,5 m dal centro 54% → 27%
(«campo chiuso»). Il cancello del B36.0 (al più 5% dei colpi oltre 45°) resta lontano: prima della B36.5 si torna da te.

## 2. La regola

```
cred    = credibilità della cima, 0…1: la fiducia che il piatto dà da sempre allo scarto della cima
          1 fino a 45° di scarto · scende in linea fino a 0 a 60° · 0 se lo scarto manca
          (centro della mira non ancora imparato, gesto verticale, telefono senza direzione)
xN      = punto d'atterraggio della regola nuova (B36.1):  landing(piatto − c·0,3·tempo ; punto neutro al centro)
xC      = punto d'atterraggio di «Classica» per lo stesso colpo:
          landing(−c·0,1·(1−|tempoC|) − c·1·tempoC + piatto ; punto neutro = 0,4 · posizione della palla), tempoC = tempo − ritmo
x       = cred · xN + (1 − cred) · xC
poi     come sempre, uguale per le due regole: spinta oltre la finestra, bordo morbido, fuori, profondità in diagonale
```

- cred 1: la B36.1, identica. cred 0: l'esito di «Classica», identico (cambia solo che il colpo porta `rule: 'nuova'` e
  `cred: 0`). In mezzo la palla cade sempre **tra** le due, più vicina alla B36.1 al crescere di cred.
- Oltre 60° e con lo scarto che manca il piatto è già 0: lì decide solo il tempo.
- Non cambia: voto, finestra, qualità, colpo fallito, effetto, colpo super (scatta uguale; la direzione è quella del colpo),
  schiacciata e intenzioni ricostruite (webcam, mouse, telefoni senza la forma: regola di sempre, senza `cred`).
- Un'intenzione senza il campo della credibilità (computer del P2 con una versione di prima, prove fatte a mano) vale
  cred 0: nel dubbio la palla di «Classica».
- Sfida tra due computer: come nella B36.1 vale la regola dell'host; la credibilità viaggia con il colpo del P2.

**Campi (servono all'unione con il ramo del registro).**
- Intenzione (`natpf_stroke_intent.strokeIntent`, cioè `natpf.intent` del colpo): **`faceCred`**, numero 0…1 con 3 decimali.
- Esito (`strokeOutcome`): **`cred`**, numero 0…1 con 3 decimali, **solo** accanto a `rule: 'nuova'` (anche quando vale 0).
  Con «Classica» non c'è né `rule` né `cred`. Il registro lo scriverà in `cr` (ramo `b77-riconoscimento`).
- Diagnostica: `racchetta.credibilita` nei colpi con la regola nuova.

**Esempi** (Esperta, dritto del destro, palla a 0,6 m dal centro, mira piena 17°; + = lungolinea, − = incrociato; metri):

| Colpo | cred | Classica | Nuova B36.1 | Nuova B36.3 |
|---|---|---|---|---|
| cima dritta, a tempo | 1 | −0,15 | 0 | 0 |
| cima dritta, ritardo pieno / un attimo prima | 1 | +3,59 / −2,02 | +1,10 / −0,58 | +1,10 / −0,58 |
| cima girata di 10°, a tempo | 1 | +1,60 | +1,83 | +1,83 |
| cima girata di 17°, a tempo / un attimo prima | 1 | +3,31 / +1,67 | +3,59 / +3,07 | +3,59 / +3,07 |
| cima a 52,5° (poco credibile), a tempo | 0,5 | +1,60 | +1,83 | +1,72 |
| cima a 52,5°, ritardo pieno / un attimo prima | 0,5 | +3,99 / −0,07 | +2,92 / +1,24 | +3,84 / +0,59 |
| cima a 70° (non credibile), a tempo | 0 | −0,15 | 0 | −0,15 |
| cima a 70°, ritardo pieno / un attimo prima | 0 | +3,59 / −2,02 | +1,10 / −0,58 | +3,59 / −2,02 |
| scarto che manca, a tempo / ritardo pieno / un attimo prima | 0 | −0,15 / +3,59 / −2,02 | 0 / +1,10 / −0,58 | −0,15 / +3,59 / −2,02 |

## 3. Continuità (0°–90°)

Nessun gradino: su 9,8 milioni di colpi (quattro livelli, palla fino a 5 m dal centro, qualità 0,92 e 0,55, tempi da −0,2 a
+0,3 s, ritmo e ritardo abituale) il salto più grande del punto d'atterraggio è

| | per 1° di scarto | per 0,1° |
|---|---|---|
| Classica | 0,37 m | 0,036 m |
| Nuova B36.1 | 0,26 m | 0,026 m |
| Nuova B36.3 | **0,55 m** | 0,058 m |

Nella fascia 45–60° la pendenza è circa doppia di oggi: lì cala il piatto e insieme cresce il peso del tempo, e quando
vanno in versi opposti la palla attraversa più campo negli stessi 15°. È il prezzo di usare la stessa curva di fiducia del
piatto (richiesta: non inventarne un'altra). Una fascia più larga la dimezzerebbe, ma cambierebbe i colpi credibili.

## 4. Misure prima e dopo (SIMULATE)

**«Cima come allo stand», dichiarata.** Lo scarto letto dal telefono è quello voluto dal giocatore simulato più un errore
normale di media 0 e deviazione **71,2°** (riportato in ±180°): dà i due numeri dello stand (metà entro ±48,0°, 52,7% oltre
45°). Misurato nel banco su 42 453 colpi: metà entro ±48,3°, 52,7% oltre 45°, 40,7% da 60° in su. Non modellato: lo scarto
che manca del tutto (quota non nota). I giocatori simulati fanno **lo stesso gesto con le tre regole** (chi gioca allo stand
non sa quale è accesa). «Nuova B36.1» = «Nuova» con la B36.3 spenta (`credRules.off`, solo nei banchi).

**Partite come allo stand** (`confronto-regole.mjs stand`: 5 profili del telefono × 5 livelli, 60 visitatori da 8 punti per
riga, «Evento» che riparte a ogni visitatore; palle oltre 2,5 m sul bersaglio del motore). Media dei profili:

| Livello | Regola | punti vinti | colpi a punto | palle oltre 2,5 m | punti persi fuori o in rete |
|---|---|---|---|---|---|
| tutti | Classica | 62,2% | 9,34 | 46,5% | 19,0% |
| tutti | Nuova B36.1 | 62,9% | 11,56 | **35,6%** | 12,2% |
| tutti | Nuova B36.3 | 67,4% | 10,35 | **49,9%** | 11,0% |
| Bambini | Classica · B36.1 · B36.3 | 92,3 · 94,3 · 94,4% | 7,18 · 8,10 · 7,53 | 39,1 · 35,5 · 43,5% | 2,2 · 0,5 · 0,7% |
| Facile (casual) | Classica · B36.1 · B36.3 | 83,3 · 83,6 · 86,5% | 6,91 · 8,71 · 7,24 | 45,2 · 36,7 · 49,5% | 8,5 · 3,9 · 4,3% |
| Evento | Classica · B36.1 · B36.3 | 62,5 · 62,9 · **70,8%** | 10,69 · 14,07 · 12,18 | 49,0 · 34,9 · 51,6% | 20,5 · 10,1 · 8,0% |
| Esperta | Classica · B36.1 · B36.3 | 54,9 · 50,9 · **63,5%** | 10,44 · 13,22 · 11,80 | 48,4 · 34,9 · 51,1% | 22,3 · 17,5 · 11,3% |
| Leggenda | Classica · B36.1 · B36.3 | 18,1 · 22,9 · 21,7% | 11,48 · 13,73 · 13,02 | 51,0 · 35,7 · 53,7% | 41,9 · 28,9 · 30,6% |

Colpi con la regola nuova e la B36.3: **cred < 1 nel 52,9%**, **cred = 0 nel 40,8%**. Tabella intera in
`natpf-tennis/scripts/audit/b36/risultati/b36-3-stand.txt`.

Cosa dice:
- il banco ritrova lo stand con la B36.1: campo chiuso (46,5 → 35,6%; allo stand 54 → 27%) e scambi +24% (allo stand +24%);
- con la B36.3 **il campo si riapre** (49,9%, come «Classica» o poco più) e gli scambi restano più lunghi di «Classica» (+11%);
- **da guardare**: con la B36.3 i visitatori simulati vincono più punti a Evento (+8) ed Esperta (+9) che con «Classica»:
  palle larghe senza i fuori di «Classica». L'equilibrio dei livelli con «Nuova» non è un cancello di questa tappa (B36.7);
- nel banco i punti persi fuori **non** risalgono (11,0% contro 12,2%): i giocatori simulati sbagliano poco il tempo.
  Le persone vere lo sbagliano molto di più; per questo la misura qui sotto.

**Colpi fuori tempo** (`confronto-regole.mjs fuori stand`, telefono simulato con il braccio, «cima come allo stand», persona
vera, errore di tempo con deviazione 1,2 finestre; 288 colpi per riga, rimbalzo vero):

| Livello | fuori o in rete: Classica · B36.1 · B36.3 | palle oltre 2,5 m |
|---|---|---|
| Esperta | 10% · 2–4% · **6–7%** | 52–54% · 26–27% · 51–54% |
| Leggenda | 16–17% · 5–6% · **14–15%** | 53–56% · 28–31% · 52–54% |

Qui il compromesso si vede: i fuori tornano a metà strada (Esperta) o quasi a «Classica» (Leggenda). Con il tempo dentro la
finestra (da fermo e in corsa) fuori 0% con B36.1 e B36.3, 0–6% con «Classica» (`b36-3-fuori-stand.txt`).
Stima per lo stand: punti finiti fuori **tra il 19% e circa il 25%** (19% + la quota dei colpi non credibili × la differenza
31 − 19; i colpi non credibili hanno piatto 0, quindi escono meno della media di «Classica»). È una stima, non una misura.

**Cima credibile** (profili di sempre, `b36-3-fuori.txt` e `b36-3-partite.txt`): la B36.3 è uguale alla B36.1 (stesse
partite punto per punto: prova `natpf-b36-3-banchi`); cambia solo «gira tanto 40°», che passa i 45°. Numeri del §9.

**`npm run audit:legend`**: con «Classica» uscita identica riga per riga alla base (§9); con «Nuova» i numeri nel §9.

## 5. File toccati

| File | Cosa |
|---|---|
| `natpf-tennis/src/natpf/natpf_stroke_intent.js` | `faceCredFromDev`; `faceAimFromDev` la usa (numeri identici); `strokeIntent` restituisce `faceCred`. `classifyStroke` non toccata |
| `natpf-tennis/src/natpf/natpf_stroke_outcome.js` | `strokeOutcome`: miscela dei due punti d'atterraggio, `cred` nell'esito |
| `natpf-tennis/src/natpf/natpf_direction.js` | `credOf`, `credRules` (solo banchi), scritte del pannello (`dirButton`, `dirToast`; tolta `DIR_WIP`), commenti |
| `natpf-tennis/index.html`, `natpf_kiosk.js`, `game_engine.js` | title del pulsante; solo commenti negli altri due |
| `natpf-tennis/src/natpf/diag/diag_recorder.js` | `racchetta.credibilita` |
| `scripts/audit/b36/simulati.mjs`, `confronto-regole.mjs`, `rally-balance.mjs`, `direzione-telefono.mjs`, `b19/due-umani*.mjs` | tre regole, «cima come allo stand», `faceCred` nei giocatori simulati, «tempo largo»; `NATPF_B36_1=1` e `NATPF_CIMA=stand` per i banchi senza scelta |
| `scripts/audit/b36/risultati/b36-3-*.txt` | uscite del 22/11 |
| prove | nuove `natpf-b36-3-credibilita` (8) e `natpf-b36-3-banchi` (5); aggiornate `natpf-b36-interruttore`, `natpf-b36-direzione`, `natpf-b36-sfida`; `tools/e2e/natpf-menu.mjs` |
| `docs/GUIDA_STAND.md` | riga «Direzione dei colpi» e rimando |

Non toccati: registro e Worker, `natpf_gyro_axes.js`, `site/js/tennis/`, `natpf-android/`, file di versione, documenti vivi,
piano B36.

## 6. Prove nuove, cosa controllano

- `natpf-b36-3-credibilita`: curva della credibilità e piatto invariato (3 601 scarti × 4 mire); `faceCred` da `strokeIntent`
  e da `natpfSwingToEngine`; cred 1 = tabella del §2 del B36.1 e impronta dei 10 000 colpi «Nuova» presa sulla base `2600953`
  (`e4c6cc82…87eb`); «Classica» = impronta di sempre (`c71d83aa…94df`), senza `rule` né `cred`; cred 0 (e campo mancante o non
  valido) = esito di «Classica» su 10 000 colpi; in mezzo palla tra le due e monotona in cred; continuità 0–90° (soglie
  0,56 m per grado, 0,06 m per 0,1°); nel motore: ritmo, specchio P1/P2 e mancino, determinismo, mouse senza `cred`.
- `natpf-b36-3-banchi`: distribuzione dichiarata (teoria e 40 000 sorteggi); giocatori simulati di sempre invariati; tre
  regole; cima credibile → partite identiche alla B36.1; «cima come allo stand» → cred < 1 in metà dei colpi e campo riaperto.
- `natpf-b36-sfida`: il P2 usa la regola dell'host, con `cred` 1, e con lo scarto che manca la palla di «Classica».

## 7. Non verificato

- **Persone vere, telefono vero, programma Windows, ledwall**: niente. Tutti i numeri sono simulati.
- La «cima come allo stand» è un modello con due numeri; i file dei registri del 20–21/11 non ci sono più.
- Sfida tra due computer nel browser con «Nuova»; doppio 2v2 con «Nuova»; equilibrio dei livelli con «Nuova».
- **Sfida tra due computer con versioni diverse e «Nuova»**: non provata. La previsione del colpo sul computer del P2 e
  il calcolo dell'host possono usare regole diverse per i colpi con la cima non credibile (un PC con la B36.3, l'altro
  senza) finché i due PC non hanno lo stesso installer: la palla prevista dal P2 può non essere quella dell'host.
- `audit:legend` con la «cima come allo stand» non lanciato (tempo); `matrice` con le tre regole non rilanciata (con la cima
  credibile la B36.3 è la B36.1).
- I banchi con intenzioni fatte a mano senza `faceCred` (`colpi.mjs`, `palla-corta`, `precision-combo`, `rete-diag`,
  `scritte-esito`) con «Nuova» giocano la palla di «Classica». `NATPF_DIREZIONE=nuova npm test` non rilanciato.

## 8. Cosa guardare nel prossimo registro

- campo **`cr`** dei colpi con `nr: 1`: quota con cr < 1 e con cr = 0 (attese circa 53% e 41% più i colpi senza scarto);
- **palle oltre 2,5 m** con «Nuova»: deve risalire da 27% verso 54%;
- **punti finiti fuori**: attesi tra 19% e 25%; se tornano al 31% il compromesso costa troppo;
- lunghezza degli scambi, punti vinti per livello (a Evento ed Esperta il banco dice più punti a chi gioca), durata;
- cima → rimbalzo (E1) separato per cr = 1 e cr < 1: dice se i colpi «credibili» lo sono davvero.

## 9. Prove e numeri del 22/11

- **`npm run audit:legend` con «Classica»**: uscita **identica riga per riga** a quella della base `2600953` presa prima delle
  modifiche (tolti i secondi), «Tutti i criteri rispettati», `[B36] … 0 su 75490`.
- **`NATPF_DIREZIONE=nuova npm run audit:legend`** (B36.3): identica a quella della B36.1 sulla base (i profili di sempre
  hanno la cima credibile: 0 colpi con cred < 1 su 32 377): un criterio rosso come prima, «Leggenda contro tennista: game
  vinti dalla CPU ≥ 85%» → 67,7%. Uscita in `scripts/audit/b36/risultati/b36-3-legend-nuova.txt`.
- **Partite con la cima credibile** (`b36-3-partite.txt`: tennista, amatore, bambino, gira tanto 40° × Facile, Evento,
  Esperta, Leggenda; 150 punti × 3 semi; «Evento» ora riparte a ogni simulazione, quindi le righe di Evento non sono quelle
  del documento del B73). Media: punti vinti 54,8 · 57,0 · 56,6% (Classica · B36.1 · B36.3), colpi a punto 8,51 · 11,45 ·
  11,31, oltre 2,5 m 54,8 · 49,0 · 48,2%, persi fuori o in rete 25,0 · 12,9 · 13,1%. La differenza tra B36.1 e B36.3 viene
  tutta da «gira tanto 40°» (cred < 1 nel 27% dei suoi colpi); gli altri profili sono identici.
- **Prove**: vedi la risposta finale dell'agente e i messaggi dei commit del ramo.
