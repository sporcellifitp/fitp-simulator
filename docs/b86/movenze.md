# B86 · Movenze da tennista vero (26/11/2026)

Richiesta dell'utente dopo il secondo video: «Le movenze non sono corrette e non seguono i movimenti di un vero tennista:
direzione, movimentazione del corpo. Devi analizzarle meglio, non ci siamo proprio». Piano approvato:
`docs/b86/piano-movenze.md`. Prodotto: **ONLINE** (edizione generica, «Super Shot»). La **fiera resta identica** (pacchetto
`torino-2026`: `aspetto.movenze: false`). **Solo l'aspetto**: palla, fisica, punti, CPU, comandi e tempi del colpo non
cambiano (prove al §4).

Cartella di lavoro (video di riferimento, scheletri, misure, fogli, video finale): `b86/movenze/` nello scratchpad della
sessione; i nomi dei file sono al §7. I video di riferimento non entrano nel gioco: nel gioco ci sono solo numeri
(`natpf_movenze_dati.js`, 46 KB con il rovescio vero).

## 0. In breve

- **Prima** il personaggio guardava la rete fino all'istante del colpo. Le spalle cominciavano a girare 150–300 ms prima
  dell'impatto e arrivavano a 40–55° (un giocatore vero: 95–115°, a partire da più di un secondo prima), anche e spalle
  giravano insieme (nessun giro del busto), i piedi restavano aperti sulla riga, il polso stava davanti al petto, quasi
  fermo (1–2 m/s) fino a 100 ms dall'impatto, ed era a 8–16 m/s nel fotogramma del colpo. Nella corsa i piedi facevano 9 passetti al
  secondo scivolando a metà della velocità del corpo, sempre di fronte alla rete, senza mai incrociarsi.
- **Adesso** il corpo intero segue clip ricavate dallo scheletro di un giocatore vero: giro delle spalle di 99° con le
  anche a 62° (37° di giro del busto), carica con la racchetta dietro mentre la palla arriva (il giro parte 1,2 s prima
  dell'impatto), impatto davanti con le spalle quasi parallele alla rete (−10°), accompagnamento fino a +50° e ritorno.
  Passi piantati nel mondo (5 al secondo, il piede a terra si sposta a 0,08–0,16 della velocità del corpo), passi
  accostati e, oltre 3,3 m/s, passo incrociato con il bacino girato verso la corsa; split-step al colpo dell'avversario.
- Vale per i **personaggi 3D** (ossa) e per i **personaggi costruiti nel codice** (per quanto permettono le loro sei
  parti, §2.5).
- **Rovescio a due mani vero** (aggiunta del 26/11 sera, §1.8 e §3.1): i due video nuovi (8 e 9) hanno dato la clip che
  sostituisce il dritto specchiato. Le due mani stanno sul manico dalla preparazione alla chiusura sopra la spalla destra;
  all'impatto spalle e anche restano chiuse come nel riferimento (30° e 48° contro 29° e 48°) e dopo l'impatto le spalle
  non «girano via» come in un dritto (+9° a 250 ms, riferimento +8°; il dritto specchiato andava a −51°).
- **Lancio più basso del generico**: le sfumature dell'animazione del lancio (braccio, busto, racchetta, sguardo in prima
  persona) ora seguono la salita in proporzione (§2.6); nella fiera sono identiche.

## 1. Analisi

### 1.1 I video di riferimento, guardati fotogramma per fotogramma

Dieci video generati apposta (5 s, 24 fps, 1280×720, camera ferma; gli ultimi due, 8 e 9, sono arrivati la sera del 26/11). Quello che mostrano davvero (fogli
`fogli/rif-*.jpg`), che in parte non è quello che era stato chiesto:

| video | chiesto | mostra | uso |
|---|---|---|---|
| 0 | dritto di lato, rete a sinistra | dritto di un destro, visto da dietro a sinistra; giocatore alto 130 px; alla fine guarda la camera invece della rete | solo confronto |
| 1 | dritto a tre quarti | dritto visto **di fronte** (dalla rete), appoggio semiaperto | misure di lato (asse x) |
| 2 | rovescio di lato | **dritto** a una mano di un destro, visto dalla sua destra, rete a destra, appoggio neutro con passo verso la palla | **clip del dritto** |
| 3 | rovescio a tre quarti | **dritto** visto di fronte, appoggio semiaperto con saltello | misure di lato (asse x) |
| 4 | servizio di lato | servizio da lontano: giocatore alto 45 px | non usato (troppo piccolo) |
| 5 | servizio a tre quarti dall'alto | servizio di un destro visto dall'alto e di lato, rete a destra | **clip del servizio** |
| 6 | passi verso destra | split-step, spostamento verso la sinistra del giocatore, un colpo dal lato del rovescio (la racchetta sparisce in alcuni fotogrammi), ritorno | passi (solo immagine) |
| 7 | passi verso sinistra | spostamento verso la destra del giocatore con due lunghi passi incrociati, dritto, ritorno con passi accostati | passi (solo immagine) |
| 8 | rovescio a due mani di lato | **rovescio a due mani** di un destro visto dalla sua sinistra, rete a sinistra. Quadro stretto: dal fotogramma 64 al 97 (dopo l'impatto) testa, spalle e braccia escono dal quadro, restano bacino e gambe | **clip del rovescio**: tutto fino all'impatto, bacino e gambe anche dopo |
| 9 | rovescio a due mani a tre quarti | **rovescio a due mani** visto di fronte; la testa non è mai nel quadro (dal collo in giù), le mani escono in alto a tratti nella chiusura | **clip del rovescio**: busto e braccia dopo l'impatto; misure di lato |

Tutti i giocatori sono destri. Nei primi otto video non c'è un rovescio a due mani (il 2 e il 3 sono dritti): il rovescio
vero viene dai video 8 e 9, nessuno dei due completo da solo (§1.8).

### 1.2 Come si misura

1. Scheletro 3D con MediaPipe Pose «heavy», fotogramma per fotogramma, sul video ritagliato e ingrandito due volte
   (strumento `strumenti/estrai-ritaglio.mjs`; video di controllo con lo scheletro sopra i fotogrammi in `controllo/`).
2. `natpf-tennis/scripts/movenze/scheletro.mjs`: assi con la y in su; inclinazione della camera tolta (asse caviglie–testa
   verticale nella posizione d'attesa: 10° nel video 2, 24° nel 5); giro intorno alla verticale perché la rete sia a +z
   (il bacino nell'attesa guarda la rete); filtro a fase zero (più leggero sulle braccia); ossa di lunghezza costante
   (la mediana); mondo ricostruito dai piedi in appoggio (lo scheletro di MediaPipe è riferito al bacino); piedi piantati
   nei tratti d'appoggio; ginocchia rimesse tra anca e caviglia.
3. Le stesse misure sul gioco: `strumenti/misura-gioco.mjs` fa giocare uno scambio vero nel browser (giocatore simulato
   contro la CPU, gioco a 60 Hz, caso con seme fisso) e legge a ogni passo le ossa nel mondo; `scripts/movenze/gioco.mjs`
   le porta nello stesso sistema dello scheletro di riferimento; `scripts/movenze/riepilogo.mjs` fa le tabelle.

Misure: imbardata di anche e spalle rispetto alla rete (0° = di fronte, negativo = girato verso destra), differenza
spalle − anche (giro del busto), busto verso la rete, piedi (distanza; angolo: 0° aperti sulla riga di fondo, 90° sinistro
avanti verso la rete), ginocchia (0° = tesa), quota del bacino, bacino rispetto al punto a metà tra i piedi, polso della
racchetta rispetto al bacino, gomito, velocità del polso. Le lunghezze sono in metri per una gamba di 0,85 m (persona di
circa 1,80 m).

Limiti delle misure, da tenere presenti leggendo i numeri:

- video a 24 fps: lo swing in avanti dura 3–4 fotogrammi e la mano è mossa; la velocità del polso del riferimento
  (3,6–9 m/s) è **sottostimata** (non è un dato da imitare);
- una camera sola: l'asse di profondità è il meno affidabile. Nel video di lato la distanza di lato del braccio è
  schiacciata (polso a 0,13 m dal bacino nella carica, a 0,24 m all'impatto) mentre le due viste di fronte danno
  0,45–0,50 m nella carica e 0,40–0,54 m all'impatto; nelle viste di fronte è inaffidabile l'avanti e indietro (busto «all'indietro» di 15–25°,
  spalle a −23° nell'attesa);
- le ossa stimate da MediaPipe cambiano lunghezza del 3–12% (busto e gambe) e del 16–27% (braccia) da un fotogramma
  all'altro, prima della correzione;
- i quattro dritti sono quattro esecuzioni diverse (appoggio neutro, semiaperto, con saltello): danno un intervallo.

### 1.3 Il dritto di un giocatore vero (video 2, e l'intervallo degli altri tre)

Durate (video 2): inizio del giro delle spalle 1,46 s prima dell'impatto; racchetta dietro e giro massimo a −0,54 s;
swing in avanti 0,15 s; accompagnamento fino alla racchetta sopra la spalla sinistra +0,5 s; ritorno alla posizione
d'attesa circa 2 s dopo (nessuna palla successiva: è lento). Negli altri video il giro parte 1,9–2,5 s prima.

| | −1200 ms | −800 | −500 | −250 | −100 | impatto | +100 | +250 | +500 |
|---|---|---|---|---|---|---|---|---|---|
| anche (°) | −30 | −61 | −62 | −55 | −42 | −18 | −5 | 17 | 29 |
| spalle (°) | −46 | −95 | −96 | −82 | −60 | −11 | 16 | 55 | 52 |
| spalle − anche (°) | −17 | −34 | −34 | −26 | −18 | 7 | 22 | 38 | 23 |
| piedi: angolo (°) / distanza (m) | −11 / 0,32 | 73 / 0,37 | 80 / 0,60 | 74 / 0,70 | 74 / 0,70 | 71 / 0,70 | 57 / 0,67 | 58 / 0,49 | 10 / 0,22 |
| ginocchio dietro / avanti (°) | 51 / 69 | 42 / 53 | 44 / 44 | 56 / 54 | 42 / 67 | 11 / 57 | 54 / 44 | 43 / 23 | 63 / 12 |
| bacino: quota (m) | 0,78 | 0,86 | 0,87 | 0,79 | 0,80 | 0,85 | 0,90 | 0,96 | 0,97 |
| bacino avanti rispetto ai piedi (m) | 0,07 | 0,04 | −0,09 | −0,03 | 0,11 | 0,14 | 0,14 | 0,14 | 0,02 |
| polso: quota (m) | 0,98 | 1,22 | 1,30 | 1,12 | 0,96 | 1,16 | 1,54 | 1,56 | 1,50 |
| polso: avanti (m) | 0,20 | −0,28 | −0,59 | −0,51 | −0,35 | 0,33 | 0,44 | 0,31 | −0,11 |
| gomito (°) | 110 | 123 | 150 | 142 | 141 | 131 | 116 | 72 | 67 |

In parole: dall'attesa (di fronte, busto in avanti di 23°, ginocchia piegate di 50–70°) il giocatore gira **prima le
spalle e poi le anche** fino a mettersi di fianco (spalle a −96°, anche a −62°: 34° di giro del busto), porta la
racchetta dietro all'altezza della spalla con il braccio quasi disteso (150°) e il braccio sinistro teso verso il lato
(polso sinistro a 1,2 m, davanti al petto), scende sulle gambe (bacino da 0,87 a 0,79 m), fa un passo verso la rete con
il piede sinistro (i piedi passano da 0,37 a 0,70 m, sinistro avanti: appoggio neutro), poi le anche partono prima delle
spalle, il peso passa avanti (bacino 0,23 m più avanti rispetto ai piedi tra −500 ms e l'impatto), la gamba dietro si
distende (11° all'impatto) e il polso incontra la palla **0,33 m davanti al bacino**, a 1,0–1,2 m da terra e a
0,42–0,54 m di lato (negli altri tre video), con le spalle quasi parallele alla rete (−11°; −24…−40° negli altri video, meno
affidabili su questo asse). Dopo l'impatto le spalle continuano fino a +55°, il polso sale a 1,55 m e la racchetta chiude
sopra la spalla sinistra; il piede destro viene avanti (i piedi tornano vicini) e si torna di fronte.

### 1.4 Il servizio di un giocatore vero (video 5)

Di fianco alla rete nell'attesa (anche a −57°, spalle a −83°). Dal primo movimento all'impatto 1,63 s: il braccio del
lancio sale in 0,38 s (polso a 1,8 m), la racchetta scende dietro e risale; posizione del trofeo tenuta 0,9 s mentre la
palla sale e scende, con le ginocchia che si piegano fino a 88° e il busto all'indietro di 19–24°; spinta delle gambe e
swing 0,38 s (le spalle passano da −94° all'inizio della spinta a −77° 0,12 s prima dell'impatto e a +42° 0,12 s dopo); impatto con il polso a 1,85 m
(sottostimato: braccio mosso) e il busto 9° verso la rete; si stacca da terra tra i fotogrammi 57 e 65 e atterra sul
piede sinistro piegandosi in avanti (26° dopo 0,12 s, 51° dopo 0,37 s). L'altezza del salto non è misurata (camera
dall'alto e inclinata).

### 1.5 I passi di un giocatore vero (video 6 e 7, misure sull'immagine)

Il giocatore è alto 80 pixel: lo scheletro 3D non è affidabile, le posizioni nell'immagine sì
(`scripts/movenze/analisi-passi.mjs`; scala stimata dalla distanza spalle–caviglie, ±10%).

| | video 6 | video 7 |
|---|---|---|
| split-step: piedi staccati insieme | 0,17 m, 333 ms prima che il bacino parta | 0,09 m, 583 ms prima |
| bacino dopo lo split | scende di 0,11 m | scende di 0,27 m |
| andata | 2,1 m/s (massimo 2,8), 3,2 passi al secondo, piedi incrociati nel 37% dei fotogrammi, spalle girate di 35° | 1,4 m/s (massimo 1,8), due lunghi passi incrociati (1,6 al secondo), incrociati nel 40%, spalle girate di 72° verso la corsa |
| ritorno | 2,5 m/s (massimo 4,0), 3,4 passi al secondo, incrociati nell'11%, spalle girate di 10° | 1,5 m/s, 2,3 passi al secondo, incrociati nel 25%, spalle girate di 18° |

In parole: split-step prima di partire; per andare lontano il giocatore **gira il busto verso la corsa e incrocia i
passi**; per tornare al centro fa **passi accostati di fronte alla rete**. Sono dimostrazioni lente (1,5–2,5 m/s): nel
gioco gli attori corrono a 3–4,5 m/s (la CPU) e fino a 10 m/s (chi gioca, spostato dal gioco).

### 1.6 Il gioco prima, con le stesse misure

Scambio di 120 s (48 colpi), personaggi 3D, media dei colpi non al volo (tabelle complete in `misure/riepilogo.md`).
Dritto della CPU, 11 colpi:

| | −1200 ms | −800 | −500 | −250 | −100 | impatto | +100 | +250 | +500 |
|---|---|---|---|---|---|---|---|---|---|
| anche (°) | 3 | 0 | 0 | −4 | −22 | −20 | 25 | 48 | 7 |
| spalle (°) | 0 | −3 | −3 | −7 | −26 | −28 | 51 | 51 | 3 |
| spalle − anche (°) | −3 | −3 | −3 | −3 | −4 | −7 | 26 | 2 | −4 |
| piedi: angolo (°) | −5 | 5 | −1 | −9 | 8 | 4 | 6 | −4 | −1 |
| polso: avanti (m) | 0,18 | 0,18 | 0,18 | 0,19 | 0,21 | 0,05 | 0,26 | 0,23 | 0,14 |
| polso: velocità (m/s) | 0,8 | 0,7 | 1,0 | 1,1 | 1,4 | 9,5 | 8,4 | 3,3 | 0,8 |

(questa tabella è della cattura fatta all'inizio del lavoro; i numeri «prima» della sintesi al §3 sono della cattura
finale, fatta insieme a quella «dopo» sullo stesso scambio: stessi valori entro pochi gradi)

Passi nello scambio, prima: piede a terra a 0,47 della velocità del corpo (mediana), 9 passi al secondo, piedi mai
incrociati, bacino girato di 4–10° nella corsa di lato. Servizio, prima: anche a −4…−18° (di fronte alla rete), ginocchia
tese (3–4°) nel lancio, nessuna piega e nessuna spinta.

### 1.7 Le differenze che spiegano quello che si vede

1. **Direzione del corpo.** Il giocatore vero colpisce di fianco: spalle girate di 95–115° nella carica. Nel gioco al
   più 40–55°, e solo negli ultimi 150–300 ms: per tutto il volo della palla il personaggio la guarda arrivare di
   fronte, con la racchetta davanti al petto.
2. **Tempo.** Il giro del giocatore vero comincia più di 1,3 s prima dell'impatto; nel gioco 0,15–0,3 s prima. Il polso
   è quasi fermo (1–2 m/s) fino a 100 ms dall'impatto e nel fotogramma del colpo è a 8–16 m/s: il colpo «scatta».
3. **Giro del busto.** Nel giocatore vero le spalle girano 34–36° più delle anche e nello swing le anche partono prima.
   Nel gioco anche e spalle girano insieme (0–8°): il corpo ruota come un blocco.
4. **Gambe e peso.** Piedi sempre aperti sulla riga (0–21°) invece dell'appoggio neutro o semiaperto (19–100°), nessun
   passo verso la palla, il bacino non si sposta sui piedi (0,05 m contro 0,15–0,23 m).
5. **Racchetta dietro.** Il polso non va mai dietro al corpo (resta 0,2–0,4 m davanti al bacino); nel giocatore vero
   arriva 0,6 m dietro.
6. **Passi.** 9 passetti al secondo con il piede a terra che scivola a metà della velocità del corpo; mai un passo
   incrociato, mai il busto girato verso la corsa.
7. **Servizio.** Di fronte alla rete, gambe tese, niente trofeo.

Quello che il gioco aveva già di giusto (lavoro del B86 personaggi): le corde sulla palla nel fotogramma del colpo
(0,02 m), l'accompagnamento delle spalle (+50…+59° a 250 ms), lo split-step come saltello.

### 1.8 Il rovescio a due mani di un giocatore vero (video 8 e 9, aggiunta del 26/11 sera)

Controllo dello scheletro fotogramma per fotogramma (`controllo/8-rovescio2-lato.mp4`, `9-rovescio2-34.mp4`, fogli
`fogli/ctrl-8.jpg` e `ctrl-9.jpg`): nel video 8 lo scheletro è buono dal fotogramma 0 al 62 (impatto al 62: palla sulla
racchetta tra il 61 e il 64), poi busto e braccia sono fuori dal quadro e MediaPipe li inventa (gambe e bacino restano
buoni); nel video 9 il corpo è seguito bene dal 44 al 101 (impatto al 77), la testa è inventata sempre, la mano sinistra
si perde in alto dall'86 al 96. Angoli: positivo = girato verso sinistra (dalla parte del rovescio).

| | −1200 ms | −800 | −500 | −250 | −100 | impatto | +100 | +250 | +500 |
|---|---|---|---|---|---|---|---|---|---|
| video 8 · anche (°) | 104 | 99 | 108 | 88 | 62 | 48 | 38 | 38 | 30 |
| video 8 · spalle (°) | 82 | 81 | 90 | 71 | 45 | 29 | (16) | (8) | (6) |
| video 9 · anche (°) | 66 | 84 | 81 | 58 | 42 | 37 | 30 | 18 | 19 |
| video 9 · spalle (°) | 63 | 102 | 104 | 59 | 27 | 14 | 2 | −18 | −14 |
| video 8 · piedi: angolo (°) / distanza (m) | 61 / 0,38 | 100 / 0,54 | 100 / 0,54 | 100 / 0,54 | 88 / 0,64 | 81 / 0,66 | 79 / 0,68 | 86 / 0,70 | 84 / 0,69 |
| video 8 · ginocchio dietro / avanti (°) | 48 / 70 | 55 / 41 | 55 / 46 | 50 / 47 | 66 / 25 | 63 / 16 | 58 / 11 | 50 / 19 | 44 / 16 |
| video 8 · bacino: quota (m) | 0,85 | 0,83 | 0,83 | 0,85 | 0,91 | 0,92 | 0,92 | 0,93 | 0,93 |
| video 8 · polso sinistro: quota / avanti (m) | 1,21 / −0,17 | 1,37 / −0,49 | 1,19 / −0,64 | 0,89 / −0,35 | 0,97 / 0,09 | 1,12 / 0,30 | (fuori quadro) | | |

(tra parentesi: spalle del video 8 dopo l'impatto, fuori dal quadro, non affidabili. Le spalle del video 9 hanno lo
scarto delle viste di fronte: −25° già nell'attesa, come nei video 1 e 3; tolto lo scarto sono a +39° all'impatto e a +7°
dopo 250 ms)

In parole: il giro comincia 1,9–2,0 s prima dell'impatto (palla lenta) e arriva a 90–104° di spalle con le anche a
84–108°, cioè **il corpo gira tutto insieme** (nel dritto le spalle andavano 34° oltre le anche); le due mani portano la
racchetta dietro e in alto (polso sinistro a 1,37 m, poi 0,64 m dietro al bacino), il piede **destro** fa il passo verso
la rete (piedi da 0,38 a 0,66 m, destro avanti: 81–100°), la racchetta scende sotto la palla (polso a 0,89 m a −250 ms) e
sale all'impatto, **0,30 m davanti al bacino** a 1,12 m, con la gamba davanti che si distende (da 47° a 16°) e il bacino
che sale da 0,85 a 0,92 m. All'impatto il corpo è **ancora chiuso**: anche a 37–48°, spalle a 29–39°. Dopo l'impatto le
spalle continuano piano (+7/+8° a 250 ms, circa −16° dopo 0,9 s): il rovescio a due mani non «gira via» come il dritto
(+55° a 250 ms). Le mani salgono insieme sopra la spalla destra (polso destro a 1,3–1,4 m) e il piede dietro resta
indietro sulla punta.

## 2. Cosa è stato costruito

| File | Cosa fa |
|---|---|
| `scripts/movenze/scheletro.mjs`, `riferimenti.mjs`, `costruisci-clip.mjs` | dallo scheletro alla clip (§1.2); quali video, fasi, appoggi e chiavi della racchetta; scrive i dati |
| `scripts/movenze/gioco.mjs`, `riepilogo.mjs`, `analisi.mjs`, `analisi-gioco.mjs`, `analisi-passi.mjs` | le misure di questo documento |
| `scripts/movenze/misura-gioco.mjs`, `fogli-gioco.mjs` | cattura delle ossa in uno scambio vero nel browser e fotogrammi intorno a un passo (copie degli strumenti della cartella di lavoro) |
| `src/natpf/natpf_movenze_dati.js` (generato) | tre clip in millimetri interi: dritto (67 fotogrammi, 16 KB), rovescio a due mani (80 fotogrammi, 18 KB) e servizio (48 fotogrammi, 11 KB); 18 giunti |
| `src/natpf/natpf_movenze.js` (nuovo) | clip, rovescio specchiato, previsione dell'arrivo della palla, stato di ogni attore (attesa, preparazione, colpo, accompagnamento, servizio), tempo della clip, passi piantati nel mondo, split-step, posa del fotogramma |
| `src/natpf/natpf_mascot_rig.js` | personaggi 3D: `poseMovenzeBody` scrive bacino, schiena, testa, gambe e bersagli delle braccia dalla posa; ginocchio, verso del piede, tallone e gomito dai dati; polso come bersaglio (`side.movW`) |
| `src/natpf/natpf_movenze_toy.js` (nuovo) | personaggi del codice: la posa sui perni del tennista del motore, rimessi a posto prima del passo successivo del motore |
| `src/natpf/natpf_character.js` | chiama le movenze nel disegno (cosmetici e aura non toccati) |
| `src/player_body_animation.js`, `src/racket_kinematics.js` | una riga ciascuno: rimettono i perni prima del passo del motore |
| `src/natpf/edizioni/*.js` | `aspetto.movenze` (generico sì, fiera no) |
| `scripts/audit/b86-scala.mjs` | impronta con le movenze accese e spente (`B86_MOVENZE`, `B86_CONTA`) |
| `test/natpf-b86-movenze.test.mjs` | 14 prove (§4) |

### 2.1 Dallo scheletro alla clip

- **Dritto**: video 2, fotogrammi 0–66 (2,75 s). Fasi (secondi nella clip): attesa 0,21, inizio del giro 0,25, carica
  1,17, swing in avanti 1,56, **impatto 1,71**, chiusura 2,21, fine 2,58. Appoggi dei piedi letti sui fotogrammi.
  Origine: il punto a metà tra i piedi tra il passo verso la palla e l'impatto, così all'impatto il corpo sta sulla
  posizione dell'attore. **Correzione di lato del braccio**: al polso della racchetta si aggiunge lo scarto tra il video
  di lato e le due viste di fronte (fino a 0,32 m nella carica, 0,25 m all'impatto; al gomito 0,6 dello scarto).
- **Servizio**: video 5. L'attesa nel trofeo (0,9 s, perché il lancio del giocatore vero è alto) è accorciata tenendo un
  fotogramma su tre o quattro: dal lancio all'impatto la clip dura 1,0 s invece di 1,63 s. Il salto non è nella clip (lo
  fa già `natpf_contatto_visivo.saltoServizio`).
- **Racchetta**: MediaPipe non la vede. Verso e piatto della racchetta sono chiavi lette a occhio sui fotogrammi (18 per
  il dritto, 12 per il servizio), nel tempo della clip. È la parte meno misurata.
- **Rovescio a due mani** (dal 26/11 sera, clip vera; prima era il dritto specchiato, che resta come ripiego nel codice:
  `impostaRovescioSpecchiato`, usato solo per i confronti e le prove). Nessuno dei due video è completo, quindi la clip è
  fatta di due parti allineate all'impatto:
  - **video 8** (di lato): tutto il corpo dall'attesa all'impatto, e **bacino e gambe** anche dopo;
  - **video 9** (di fronte): **busto e braccia dopo l'impatto** (sfumatura da un fotogramma prima a tre dopo), presi
    rispetto al bacino e girati di 25° (lo scarto delle viste di fronte); il giro delle spalle resta quello del video 9
    rispetto alla rete.
  La preparazione del video dura 2,1 s: tra l'inizio del giro e la carica si tengono due fotogrammi su tre (1,67 s dal
  giro all'impatto). Fasi (secondi nella clip): attesa 0,21, giro 0,46, carica 1,46, swing in avanti 1,92, **impatto
  2,13**, chiusura 2,63, fine 3,04. **Correzione di lato**: nel video di lato i polsi nell'apertura risultano a 0,1–0,3 m
  dal bacino, nel video di fronte a 0,3–0,5 m: scarto aggiunto (fino a 0,25 m), niente all'impatto. Dove MediaPipe perde
  la mano sinistra (polsi a più di 0,42 m) il polso sinistro è rimesso sul manico sopra la destra. La testa, fuori dal
  quadro, è messa sul prolungamento del busto. Racchetta: 16 chiavi lette a occhio sui due video.
  **Presa**: la clip guida la mano destra (in fondo al manico); la sinistra tiene la racchetta sopra la destra per tutto
  il colpo (`presa2`), come nell'attesa.

### 2.2 Tempo: la clip legata al gioco senza toccarlo

Misurato sul gioco: lo swing del motore diventa attivo nel fotogramma del colpo, già a 0,29–0,35 della sua durata, sia
per chi gioca sia per la CPU. Il motore quindi non dà nessun preavviso: tutto quello che si vede prima dell'impatto deve
venire da una **previsione**, in sola lettura, dal volo della palla.

- **Previsione** (`previsione`): palla nello scambio che viene verso l'attore, colpita dall'altra parte; tempo all'arrivo
  = (distanza lungo il campo − distanza d'impatto)/velocità (distanza d'impatto: `cpuImpatto()` per la CPU, 0,3 m per chi
  gioca, misurata 0,2–0,5); lato = quello che il motore della racchetta sta già preparando (`anticipationSide` di
  `racket_kinematics`, che lo tiene mentre la palla arriva e, col telefono, segue la preparazione vera di chi gioca: è il
  lato che userà lo swing), altrimenti dove sarà la palla rispetto all'attore; altezza con la gravità e un rimbalzo
  approssimato. Se il lato cambia a preparazione avviata (da 0,06 s), si passa all'altra clip già al suo tempo.
- **Preparazione**: parte quando l'arrivo previsto è più vicino della durata della preparazione della clip (1,46 s) e
  porta la clip al tempo `impatto − arrivo previsto` (rincorre al più a 2,6 volte il tempo vero). Si ferma a 35 ms
  dall'impatto finché il motore non colpisce; se il colpo non arriva entro 0,25 s si torna all'attesa.
- **Colpo**: con lo swing del motore attivo il tempo della clip è `impatto + (l − 0,34) × durata` (`tempoColpo`):
  l'impatto della clip cade all'impatto del motore.
- **Dopo**: la clip continua col suo tempo fino alla fine dell'accompagnamento (0,87 s dopo l'impatto), poi sfuma
  nell'attesa; se arriva un'altra palla la nuova preparazione parte prima.
- **Servizio**: nell'attesa del lancio il battitore sta nella posizione di partenza della clip (di fianco); nel lancio la
  clip va dal lancio all'impatto nel tempo che la palla impiega a salire (letto dalla palla: velocità e gravità del
  motore, niente numeri scritti qui); allo swing del motore, impatto a tempo.
- **Volée** (palla presa a meno di 5 m dalla rete, o segnata come volée dal motore): stessa clip con metà del peso lontano
  dall'impatto (colpo corto). Schiacciata: la clip del servizio dallo swing del motore (nessuna preparazione).
- **Salti di posa** (colpo fuori tempo, cambio di lato): lo scarto dalla posa precedente si spegne in 0,2 s.
- **Impatto davanti al corpo**: il motore fa colpire chi gioca con la palla a 0,2–0,5 m davanti a sé; nella clip le corde
  incontrano la palla 0,6 m davanti all'origine. Il corpo si disegna più indietro di quanto manca (al più 0,34 m).
- **La mano verso la palla**: negli ultimi 0,2 s il percorso della mano si sposta di quanto serve perché all'impatto le
  corde siano sul punto previsto; all'impatto vale la posa di `natpf_contatto_visivo.js`, come prima.

### 2.3 Passi

Ogni piede ha un punto d'appoggio nel mondo. Quando il corpo si è spostato di mezzo tratto d'appoggio (0,14 m +
0,06 × velocità, al più 0,3 m per una gamba del riferimento) il piede fa un passo (0,3–0,25 s in aria) e atterra
altrettanto avanti nel verso della corsa. Sotto 2,2 m/s un piede alla volta; a parità parte il piede dal lato verso cui
si va (passo accostato). Di lato oltre 3,3 m/s il bacino gira verso la corsa (fino a 60°, le spalle la metà, la testa
resta alla palla) e i piedi si incrociano. Se una caviglia è più lontana dall'anca della gamba, il bacino scende. Al
colpo dell'avversario i due piedi si staccano insieme (0,26 s) e atterrano 0,2 m più larghi, poi il bacino scende di
0,07 m. Quando l'attore corre mentre prepara il colpo le gambe corrono e il busto prepara; quando è fermo i piedi sono
quelli della clip (appoggi piantati).

### 2.4 Personaggi 3D

Dalla posa (18 giunti nel sistema della radice) alle ossa: bacino (posizione, linea delle anche, 0,6 dell'inclinazione
del busto), schiena (prima punta al petto della posa, poi il giro che resta va metà a `Spine01` e tutto a `Spine`), testa
verso la palla, gambe a due ossa con la caviglia sul punto della posa (ginocchio tra dove guarda il bacino e dove punta
il piede; il piede piantato non gira col bacino; il tallone si alza), braccia: polso a (polso − spalla) del riferimento
in proporzione al braccio del modello, gomito dal lato del riferimento. Racchetta nel pugno e correzione verso la palla
come prima (`poseStrokeArms`).

### 2.5 Personaggi costruiti nel codice: cosa passa e cosa no

Passa: busto (posizione dal bacino, giro = media tra anche e spalle, inclinazione), testa verso la palla, piedi
(appoggi, passi, verso), mano della racchetta e racchetta (polso della posa dalla spalla del tennista; verso e piatto
dalle chiavi; intorno all'impatto la posa del motore con le corde sulla palla), mano libera.
**Non passa**: il giro del busto tra anche e spalle (il busto è un pezzo solo), gomiti e ginocchia del riferimento (li
decide il disegno degli arti), il tallone che si alza, la piega laterale della schiena nel servizio.

### 2.6 Lancio più basso del generico: sfumature dell'animazione del lancio

Nel generico il lancio del servizio sale a 2,77 m (5,4 m/s) invece di 3,36 m. Quattro sfumature dell'animazione erano
scritte per la palla che arriva a 3,36 m e con il lancio basso si fermavano prima: busto del battitore
(`(y − 1,1)/2,1`: 80%), braccio del lancio (`(y − 1,12)/1,95`: 85%), racchetta che carica (`(y − 1,15)/1,65`: 98%),
sguardo in prima persona (`smoothstep(y, 1,3, 2,6)`: arrivava in fondo, ma solo nell'ultimo tratto della salita). Ora leggono la quota riportata al lancio della fiera
(`natpf_contatto_visivo.quotaLancio`: stessa frazione della salita = stessa quota di allora, dai valori del pacchetto
`lancioVy()`), quindi arrivano in fondo al colmo. Nella fiera il rapporto è 1 esatto e la funzione restituisce la quota
tale e quale (prova). File: `player_body_animation.js` (due punti), `racket_kinematics.js`, `game_engine.js` (solo lo
sguardo della camera in prima persona), commento del salto in `natpf_contatto_visivo.js`. Si vedono dove le movenze non
comandano il corpo (prima persona, braccio della prima persona): con le movenze accese il servizio dei personaggi è già
quello della clip. Non verificato a occhio in prima persona.

## 3. Numeri dopo (stesso scambio, stessi colpi)

Personaggi 3D, colpi non al volo:

| misura | riferimento 2 (di lato) | altri tre riferimenti | prima · CPU dritto (11) | dopo · CPU dritto (11) | prima · CPU rovescio (12) | dopo · CPU rovescio (12) | prima · chi gioca rovescio (8) | dopo · chi gioca rovescio (8) |
|---|---|---|---|---|---|---|---|---|
| spalle: giro massimo nella preparazione (°) | -98 | -114 … -73 | -44 | -99 | -43 | -71 | -55 | -80 |
| ... a quanti ms dall'impatto | -583 | -1000 … -375 | -411 | -574 | -83 | -636 | -138 | -577 |
| inizio del giro delle spalle (oltre 20°), ms dall'impatto | -1333 | -2417 … -2333 | -145 | -1202 | -179 | -1186 | -313 | -1140 |
| spalle oltre le anche, massimo (°) | -36 | -36 … 0 | -8 | -37 | 0 | -29 | -0 | -30 |
| spalle all'impatto (°) | -11 | -40 … -24 | -31 | -10 | -37 | -5 | -39 | -5 |
| anche all'impatto (°) | -18 | -33 … -11 | -25 | -17 | -35 | -11 | -38 | -12 |
| spalle 250 ms dopo (°) | 55 | -16 … -4 | 55 | 50 | 59 | 51 | 52 | 54 |
| piedi all'impatto: angolo (0 = aperti sulla riga, 90 = sinistro avanti) (°) | 71 | 19 … 100 | -0 | 21 | 17 | 64 | 21 | 71 |
| bacino avanti rispetto ai piedi, da −500 ms all'impatto (m) | 0,23 | -0,03 … 0,15 | 0,05 | 0,03 | 0,05 | 0,06 | 0,05 | 0,08 |
| ginocchia nella carica, piega massima (°) | 59 | 32 … 81 | 65 | 77 | 66 | 77 | 72 | 72 |
| polso: punto più indietro nella carica (m dal bacino) | -0,59 | -0,66 … -0,6 | 0,23 | -0,46 | 0,29 | -0,26 | 0,37 | -0,42 |
| polso all'impatto: di lato (m) | -0,24 | -0,54 … -0,42 | -0,35 | -0,36 | -0,32 | -0,25 | -0,44 | -0,43 |
| polso all'impatto: avanti (m) | 0,33 | -0,12 … 0,17 | 0,07 | 0,12 | 0,26 | 0,27 | -0,01 | 0,02 |
| polso all'impatto: quota (m) | 1,16 | 0,95 … 1,21 | 1,21 | 1,23 | 1,15 | 1,11 | 1,42 | 1,46 |
| gomito all'impatto (°) | 131 | 111 … 143 | 94 | 107 | 147 | 145 | 141 | 122 |
| polso: velocità massima (m/s) | 9,0 | 3,6 … 4,9 | 10,9 | 12,7 | 13,0 | 13,6 | 18,8 | 22,3 |

Come leggerla: nella preparazione e nell'accompagnamento il gioco ora ripete il riferimento (spalle a −99°, 37° oltre
le anche, giro che parte 1,2 s prima, polso 0,46 m dietro al bacino, spalle a −10° all'impatto). Restano diversi:
- **gambe della CPU**: la CPU colpisce spesso in corsa (2–4 m/s nel fotogramma del colpo), quindi le gambe corrono e
  l'appoggio neutro e il peso avanti della clip non si vedono (piedi a 21°, bacino avanti di 0,03 m). Chi gioca, fermo
  al colpo, li ha (rovescio: piedi a 71°);
- **rovescio della CPU**: giro medio di 71° perché in 3 colpi su 23 la preparazione è partita dal lato sbagliato (vedi
  §5);
- **polso di chi gioca**: resta di fianco al corpo (avanti 0,02 m) e alto (1,46 m): il motore fa colpire chi gioca con la
  palla a 0,2–0,5 m davanti a sé e spesso alta; lo spostamento all'indietro del corpo ne recupera una parte.

Lo swing non «scatta» più: la velocità del polso 100 ms prima dell'impatto passa da 1,1–2,1 m/s a 4,0–10,1 m/s (lo
swing è già in corso), e il massimo resta quello di prima (11–22 m/s).

### 3.1 Rovescio a due mani: riferimento, gioco prima, dritto specchiato, clip vera

Stesso scambio di 120 s (48 colpi, personaggi 3D), tre catture una dopo l'altra: senza movenze, con il rovescio
ricavato dal dritto specchiato (la versione di prima) e con la clip vera. Rovesci non al volo: 12 della CPU, 8 di chi
gioca. Angoli: positivo = girato verso sinistra. Tabelle complete in `misure/riepilogo-rovescio.md`.

| misura | riferimento 8 (di lato) | riferimento 9 (di fronte) | prima · CPU (12) | prima · chi gioca (8) | dritto specchiato · CPU (12) | dritto specchiato · chi gioca (8) | dopo · CPU (12) | dopo · chi gioca (8) |
|---|---|---|---|---|---|---|---|---|
| spalle: giro massimo verso sinistra nella preparazione (°) | 90 | 104 | 43 | 55 | 71 | 80 | 90 | 73 |
| ... a quanti ms dall'impatto | −500 | −500 | −83 | −138 | −636 | −577 | −474 | −535 |
| inizio del giro delle spalle (oltre 20°), ms dall'impatto | −2042 | −1875 | −179 | −310 | −1186 | −1140 | −1101 | −1175 |
| spalle oltre le anche nella preparazione, massimo (°) | −17 | 23 | 0 | 0 | 29 | 30 | 10 | 4 |
| spalle all'impatto (°, > 0 = ancora girate a sinistra) | 29 | 14 | 37 | 39 | 5 | 5 | 30 | 23 |
| anche all'impatto (°) | 48 | 37 | 35 | 38 | 11 | 12 | 48 | 38 |
| spalle 250 ms dopo (°) | 8 | −18 | −59 | −52 | −51 | −54 | 9 | 7 |
| piedi all'impatto: angolo (0 = aperti sulla riga, 90 = destro avanti) (°) | 81 | 88 | 17 | 20 | 64 | 71 | 67 | 81 |
| bacino avanti rispetto ai piedi, da −500 ms all'impatto (m) | 0,13 | 0,01 | 0,05 | 0,04 | 0,06 | 0,08 | 0,05 | 0,03 |
| ginocchia nella carica, piega massima (°) | 54 | 56 | 66 | 72 | 77 | 72 | 71 | 75 |
| polso sinistro: punto più indietro nella carica (m dal bacino) | −0,64 | −0,45 | 0,29 | 0,37 | −0,26 | −0,42 | −0,37 | −0,4 |
| polso sinistro all'impatto: di lato, verso sinistra (m) | 0,23 | 0,29 | 0,31 | 0,45 | 0,25 | 0,43 | 0,25 | 0,39 |
| polso sinistro all'impatto: avanti (m) | 0,3 | 0,09 | 0,26 | −0,01 | 0,27 | 0,02 | 0,27 | 0,05 |
| polso sinistro all'impatto: quota (m) | 1,12 | 0,85 | 1,14 | 1,43 | 1,11 | 1,46 | 1,13 | 1,42 |
| gomito all'impatto (°) | 131 | 163 | 146 | 152 | 145 | 122 | 178 | 128 |
| polso sinistro: velocità massima (m/s) | 3,6 | 3,3 | 12,6 | 19,4 | 13,6 | 22,2 | 9,7 | 15,3 |

Come leggerla. Con la clip vera la CPU ripete il riferimento: giro di 90° (riferimento 90–104°), all'impatto spalle a
30° e anche a 48° (riferimento 29° e 48° nel video 8), a 250 ms spalle a +9° (riferimento +8°; +7° nel video 9 tolto lo
scarto). Il dritto specchiato all'impatto era già aperto (5° e 11°) e a 250 ms era girato dall'altra parte di 51–54°,
come un dritto; il gioco senza movenze arrivava a 43–55° di giro e poi a −52…−59°. I piedi sono in appoggio con il destro
avanti (67–81°, riferimento 81–88°). Restano diversi: il polso nella carica va meno indietro (0,37–0,40 m contro
0,45–0,64 m: la presa a due mani del modello tiene le mani più vicine al corpo); il gomito sinistro della CPU all'impatto
è teso (178°, riferimento 131–163°) perché la correzione finale allunga le braccia verso la palla; il bacino avanza poco
sui piedi (0,03–0,05 m contro 0,13 m: la CPU è spesso in corsa, chi gioca è arretrato perché l'impatto sia davanti). Chi
gioca ha un giro medio di 73° perché il giocatore simulato delle prove sceglie il lato a caso (§5).

Centro delle corde ↔ palla nel fotogramma del colpo, rovesci (mediana): chi gioca meno di 0,01 m (prima 0,03; specchiato 0,06),
CPU 0,03 m (prima 0,04; specchiato 0,03).

Lato della preparazione uguale al lato del colpo, con il lato preso dal motore della racchetta (CPU, 23 colpi di dritto
e di rovescio): 20 su 23 a 500 ms dall'impatto, 21 a 250 ms, 22 a 150 ms, tutti a 50 ms. Prima di questa modifica 19 su
23 al colpo.

### 3.2 Passi e servizio

Passi nello scambio (stessi 120 s; chi gioca corre 18 s, la CPU 28 s):

| | prima: chi gioca | prima: CPU | dopo: chi gioca | dopo: CPU | riferimento |
|---|---|---|---|---|---|
| piede a terra: velocità / velocità del corpo (mediana) | 0,47 | 0,47 | 0,16 | 0,08 | 0 |
| passi al secondo | 9,0 | 8,9 | 5,1 | 5,0 | 1,6–3,4 (a 1,5–2,5 m/s) |
| di lato: tempo con i piedi incrociati | 0% | 0% | 15% | 13% | 11–40% |
| di lato: bacino girato verso la corsa | 7° | 4° | 37° | 29° | 10–72° (spalle) |
| ... oltre 3,3 m/s | 7° | 10° | 34° | 33° | |
| tempo con una gamba tesa del tutto | 6% | 3% | 14% | 1% | |

(chi gioca è spostato dal gioco fino a 10 m/s: a quelle velocità nessuna gamba arriva, il piede scivola e la gamba si
tende; da qui lo 0,16 e il 14%)

Servizio (chi gioca, 4 servizi): anche e spalle nell'attesa da −4°/−6° a −70°/−92° (riferimento −57°/−83°); ginocchia
nel trofeo da 4° a 86° (riferimento 88°); braccio del lancio a 2,06 m; spalle da −84° (120 ms prima
dell'impatto) a +26° (80 ms dopo) e +64° (250 ms dopo) (riferimento: −77° 120 ms prima, +42° 120 ms dopo, +73° 370 ms dopo); centro delle corde a 0,08 m dalla palla nel fotogramma del colpo (prima
0,20 m; mediana di 4 servizi).

Centro delle corde ↔ palla nel fotogramma del colpo (mediana): chi gioca 0,02 m (prima 0,02), CPU 0,02 m (prima 0,02).

Personaggi del codice (misura della prima consegna, con il rovescio specchiato; stessi 120 s, 44 colpi): giro massimo del busto nella preparazione da −36°/−38° a −65°/−72° (chi
gioca / CPU; il busto è la media tra anche e spalle), a 500 ms dall'impatto da −2°/−4° a −38°/−51°, all'impatto da
−24°/−31° a −3°/−11°; piede a terra da 0,46/0,47 a 0,24/0,13 della velocità del corpo.

## 4. Prove

- `test/natpf-b86-movenze.test.mjs`, 14 prove (12 alla prima consegna; dal 26/11 sera rovescio a due mani vero, ripiego
  specchiato, lato preso dal motore della racchetta, sfumature del lancio): pacchetti (generico sì, fiera no); dati delle clip (≤ 40 KB per clip,
  ossa di lunghezza costante entro il 2%, piedi in appoggio fermi entro 4 mm, impatto dentro la clip, il giocatore guarda
  la rete nell'attesa, destro, giro di 80–115° nella carica, polso davanti e di lato all'impatto, peso avanti di almeno
  0,2 m); rovescio a due mani vero (mani insieme per tutta la clip, giro a sinistra, impatto davanti con il destro avanti,
  chiusura sopra la spalla destra) e ripiego specchiato; `tempoColpo` mette l'impatto a 0,34; preparazione e colpo con un attore finto (dritto,
  rovescio, lato lontano, mancino: spalle oltre 70° mezzo secondo prima dell'arrivo, clip a meno di 0,08 s dall'impatto
  nel fotogramma del colpo, ritorno all'attesa); previsione; servizio; passi (piede a terra fermo a 2, 4 e 5 m/s, passi
  alternati, accostati sotto e incrociati sopra, gamba mai oltre la sua lunghezza, split-step); fiera (niente posa,
  perni identici); personaggi del codice (il motore non porta traccia del disegno: perni identici a quelli di un gemello
  senza movenze dopo ogni fotogramma); personaggi 3D veri (ossa che seguono la clip, gambe di lunghezza giusta, manico
  nel pugno entro 3 cm, piedi fermi entro 12 mm, pulizia quando si spengono); impronta.
- **Impronta** (`scripts/audit/b86-scala.mjs`, sei punti, traiettoria di palla e giocatori a ogni passo, punti, scambi,
  rimbalzi): identica con le movenze accese e spente, senza il viso (8.730 fotogrammi fuori dall'attesa, 1.248 nei colpi)
  e con il viso, che consuma il caso della partita (11.576 e 1.748); rifatta con la clip del rovescio vero. La prova del B86 personaggi («SOLO L'ASPETTO») passa con le movenze accese nel caso «b86».
- **Nel browser vero**: lo stesso scambio di 120 s (7.200 passi, 48 colpi) ha palla, posizioni dei giocatori, fasi e
  colpi identici passo per passo con le movenze accese e spente, con i personaggi 3D e con quelli del codice
  (`scripts/movenze/misura-gioco.mjs --movenze 0|1`); rifatto con la clip del rovescio vero e con il dritto specchiato
  (`--rovescio specchiato`): identici tutti e tre.
- Nei fogli e nel video il gioco è disegnato: il disegno crea oggetti di three.js, che prendono l'identificativo da
  `Math.random` (il caso della partita), quindi uno scambio disegnato si scosta da quello della cattura dopo qualche
  colpo, con le movenze e senza (era già così: lo nota anche `docs/b86/personaggi.md`). Le movenze non creano oggetti
  di quel tipo. Nei fogli i fotogrammi sono allineati al fotogramma del colpo di ogni sequenza.
- **Consegna del rovescio vero (26/11 sera, codice fermo):** suite del gioco (`npm test`) 2.169 prove, 2.169 passate, 0
  fallite (394 s); sito e telefono (`node --test tools/test/*.test.mjs`) 347 su 347; `npm run build` riuscito (11 s).
  Nella prima consegna: 2.167 su 2.167 (con due ritocchi fatti durante il giro e le 290 prove dei file toccati rifatte
  sul codice finale).
- Fiera: `aspetto.movenze` è spento, la posa non si calcola, i perni del tennista sono identici con il pacchetto della
  fiera e con le movenze spente a mano, `quotaLancio` restituisce la quota tale e quale (prove); le prove del B83 e del
  B85 sulla fiera passano nella suite. Non rifatta la prova e2e nel browser della fiera.
- Non fatti: pacchetti, prove e2e nel browser, programma Windows, server LAN (non toccati).

## 5. Limiti e cose non verificate

- **Rovescio**: clip vera ma fatta di **due esecuzioni diverse** cucite all'impatto (video 8 fino all'impatto e per le
  gambe, video 9 per busto e braccia dopo), perché nessuno dei due video tiene tutto il corpo nel quadro; testa inventata;
  mano sinistra rimessa sul manico dove si perde; scarto di 25° delle viste di fronte tolto a mano. **Racchetta**: chiavi
  lette a occhio. **Braccio di lato**: corretto con l'altra vista dello stesso colpo.
- **Lato sbagliato**: il lato della preparazione è quello che il motore della racchetta sta preparando. Per la CPU è
  giusto in 21 colpi su 23 a 250 ms dall'impatto e in tutti a 50 ms: negli altri la CPU arriva sulla palla con uno scarto
  di pochi centimetri, il motore cambia lato all'ultimo e la preparazione cambia clip in corsa (posa assorbita in 0,2 s).
  Per chi gioca dipende dal gesto: con il giocatore simulato delle prove (lato a caso rispetto alla palla) a 250 ms è
  giusto in 14 colpi su 21; con un giocatore vero e il telefono (dove il motore segue la preparazione vera) non è stato
  provato.
- **Chi gioca colpisce presto o tardi**: se il gesto arriva più di 0,25 s dopo l'arrivo previsto la preparazione si
  lascia e il colpo riparte dall'attesa; se arriva molto prima la clip salta all'impatto (assorbito in 0,2 s).
- **CPU in corsa al colpo**: gambe della corsa, busto del colpo (§3).
- **Servizio**: il lancio del gioco dura 0,59 s, quello vero 1,6 s: la clip è accorciata e gira 1,7 volte più in fretta.
- **Schiacciata, tagliato, palla corta, pallonetto, volée, risposta**: usano le clip di dritto, rovescio e servizio
  (il piatto aperto del tagliato e del pallonetto resta quello di `natpf_contatto_visivo.js`).
- **Esultanza e fine punto**: restano quelle del motore (il passaggio non è sfumato).
- Non verificato: GPU vera e prestazioni (qui il disegno è software; `poseMovenzeBody` crea qualche oggetto piccolo a
  ogni fotogramma), telefono Android, ledwall, prima persona (le movenze sono spente per chi guarda in prima persona),
  moviola, Player 2 su un altro computer, doppio con quattro personaggi, mancini nel browser (solo nelle prove senza
  browser), card di fine partita, dimostrazione del menu (lì la previsione è spenta: la palla non vola con la fisica).
- I fogli e il video sono stati guardati da me a bassa risoluzione: il giudizio «sembra un tennista» resta dell'utente.

## 6. Cosa serve per gli altri colpi

Video di riferimento come i primi (camera ferma, corpo intero, giocatore grande nel fotogramma: almeno un terzo
dell'altezza), **due viste dello stesso colpo** (di lato e di fronte), meglio a 50–60 fps:

1. **rovescio a due mani in un'esecuzione sola con tutto il corpo nel quadro** (oggi è cucito da due video, §2.1) e
   rovescio a una mano;
2. tagliato di dritto e di rovescio, palla corta;
3. volée di dritto e di rovescio (colpo corto, senza apertura);
4. schiacciata;
5. pallonetto;
6. risposta al servizio (preparazione breve);
7. dritto e rovescio **in corsa** e in appoggio aperto (per la CPU che colpisce muovendosi);
8. passi a velocità di gioco (3–5 m/s) visti di lato, con il giocatore grande.

Con una vista sola resta il problema dell'asse di profondità (§1.2); con il giocatore piccolo (video 0, 4, 6, 7) lo
scheletro 3D non si può usare.

## 7. File di lavoro (scratchpad della sessione, `b86/movenze/`)

- `video/` (riferimenti), `fotogrammi/`, `scheletri/` (30 fps, quadro intero) e `scheletri24/` (24 fps, ritagliato),
  `controllo/` (scheletro sopra i fotogrammi);
- `fogli/rif-*.jpg` (riferimenti), `fogli/confronto-dritto.jpg`, `confronto-rovescio.jpg` (quello del dritto
  specchiato), `confronto-servizio.jpg`, `confronto-passi.jpg` (riferimento | prima | dopo alle stesse fasi; personaggi 3D
  e del codice);
- rovescio a due mani vero: `fogli/confronto-rovescio-2mani.jpg` (video 8 e 9 | prima | dritto specchiato | dopo, 3D e
  personaggio del codice), `fogli/ctrl-8.jpg` e `ctrl-9.jpg` (controllo dello scheletro), `misure/r2-prima.json`,
  `r2-specchiato.json`, `r2-dopo.json`, `misure/riepilogo-rovescio.md`, `gioco5/` (fotogrammi),
  `video-finale/movenze-rovescio-10s.mp4`;
- `misure/prima-3d.json`, `dopo-3d.json`, `prima-toy.json`, `dopo-toy.json` (ossa a ogni passo), `misure/riepilogo.md`
  (tutte le tabelle);
- `video-finale/movenze-10s.mp4` (10 s di scambio con le movenze: servizio, dritti e rovesci dei due giocatori);
- strumenti: `strumenti/estrai-ritaglio.mjs`, `misura-gioco.mjs`, `fogli-gioco.mjs`, `batch-fogli.sh`, `confronto.py`;
- fotogrammi del gioco dei fogli: `gioco3/` (prima e dopo, 3D e personaggi del codice).

Per rifare le clip: `node scripts/movenze/costruisci-clip.mjs <cartella con scheletri/ e scheletri24/>`.
