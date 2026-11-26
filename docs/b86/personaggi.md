# B86 · Personaggi in campo: proporzioni, colpi, passi (26/11/2026)

Richiesta dell'utente (25–26/11): «i personaggi sembrano troppo alti rispetto al campo» e «rivedi le posizioni dei nuovi
giocatori in campo, le loro movenze, il modo in cui colpiscono la palla per i diversi colpi». Prodotto: **ONLINE**
(edizione generica, «Super Shot»); la **fiera resta identica** (pacchetto `torino-2026`: scala 1, niente contatto, niente
passi nuovi). **Solo l'aspetto**: fisica, traiettorie, portata, tempi del colpo, movimento, decisioni della CPU e
punteggio non cambiano (prova `test/natpf-b86-personaggi.test.mjs`, «SOLO L'ASPETTO», e quella del B83; nel browser
vero lo stesso scambio di 22 colpi, generico e personaggi 3D, ha le stesse altezze di colpo prima e dopo).

Prove, fogli e misure: cartella di lavoro `b86/personaggi/` dello scratchpad della sessione (strumenti `misura.mjs`,
`fogli.mjs`, `confronta.sh`; `misure/riepilogo.json`; fogli `fogli/prima-*` e `fogli/dopo-*`; confronti `confronti/`;
video `video/dopo-3d.mp4`), riassunte qui sotto.

## Cosa c'è nel codice

| File | Cosa fa |
|---|---|
| `src/natpf/natpf_proporzioni.js` (nuovo) | una scala sola per tutto il personaggio (radice dell'attore: corpo, braccia e gambe, racchetta e perno, arco dello swing, modelli 3D e mascotte); `SCALA_GENERICO` 0,91; segno del mancino tenuto; prima persona a scala 1; `sopraTesta`, `scalaDi`; `passiPiantati` |
| `src/natpf/natpf_contatto_visivo.js` (nuovo) | la racchetta incontro alla palla: colpo legato allo swing (`notaLancio` da `_launchBallToTarget`, `triggerSwing` avvolto), posa dello swing portata all'impatto nel fotogramma del colpo (`natpfAnticipo`: va avanti solo la posa, il tempo dello swing del motore no), allungo «in linea» dalla spalla (rovescio: dal petto) verso il punto d'impatto, piatto verso la rete (aperto nel tagliato e nel pallonetto), volée tenuta avanti, salto del servizio, split-step |
| `src/natpf/edizioni/*.js` | voce nuova `aspetto: { scalaPersonaggi, contattoVisivo, passi }` (generico 0,91 / sì / sì; fiera 1 / no / no) |
| `src/game_engine.js` | scritta del colpo a `sopraTesta(2.35)` (6 punti), `notaLancio`, `installaContattoVisivo`, `posaContatto` |
| `src/racket_kinematics.js` | la posa dello swing legge `natpfAnticipo` (0 nella fiera) |
| `src/natpf/natpf_character.js` | scala, passi e salto a ogni fotogramma (`updateNatpfCharacters`) |
| `src/player_body_animation.js` | passi piantati e posizione d'attesa con le ginocchia piegate (solo con `actor.natpfPassi`) |
| `src/natpf/natpf_mascot_rig.js`, `natpf_persona_colpi.js` | personaggi 3D: pugno e racchetta nella posa in linea con le spalle vere del modello, il manico gira nel pugno quanto il polso limitato non concede; pose della volée per le palle al volo; passi della persona senza amplificazione e più rapidi (solo generico) |
| `src/player_facial_fx.js`, `src/player_materials.js` | gocce, stelline, punto esclamativo e ombra di contatto alla scala del personaggio |
| `scripts/audit/b86-scala.mjs`, `test/natpf-b86-personaggi.test.mjs` | prove (9) |

## Problemi visti (fogli «prima»: fotogrammi ogni 33 ms intorno al colpo, e misure)

- **Tutti i colpi della CPU** (e del giocatore nella dimostrazione del menu): lo swing partiva nell'istante del colpo;
  nel fotogramma del colpo la racchetta era ancora in preparazione davanti al petto e la palla ripartiva un metro più
  avanti, all'altezza della caviglia; la racchetta passava dove la palla era stata 0,1–0,15 s dopo. La CPU colpisce
  quando la palla è a 1,32 m davanti a lei (regola del gioco): nessun braccio di un personaggio alto 1,7–2 m ci arriva.
- **Dritto e rovescio di chi gioca**: nel fotogramma del colpo lo swing era a 0,29 (prima dell'impatto delle pose,
  0,34); il centro delle corde a 0,5–0,8 m dalla palla. Le pose dell'impatto del motore tengono la testa della racchetta
  in alto (centro delle corde a 1,55 m) anche per le palle basse; nei personaggi 3D a 0,29 la racchetta è nella posa
  «la testa cade dietro» e punta verso terra mentre la palla riparte.
- **Tagliato, palla corta, pallonetto**: stesso swing del dritto con un altro arco; piatto non aperto all'impatto.
- **Servizio**: il lancio arriva a 3,36 m e il colpo è al colmo o quasi (3,2–3,4 m); la racchetta all'impatto della posa
  è a 1,9 m (motore) o 2,4 m (persona): oltre un metro sotto la palla, nessun salto.
- **Schiacciata**: racchetta all'altezza della testa, palla 0,5–0,8 m più in alto.
- **Volée**: lo stesso swing pieno del colpo da fondo con la chiusura sopra la spalla; le pose della volée dei personaggi
  3D (`volleyF`, `volleyB`) non si usavano mai (il motore non dice mai `volley`).
- **Lato sbagliato** (solo con il giocatore simulato): il lato dello swing viene dal gesto (`dirX`), non dalla palla; un
  dritto su una palla dalla parte del rovescio passava lontano. Con il telefono il lato è quello del gesto vero.
- **Corsa**: i piedi andavano avanti e indietro di 7–8 cm intorno al corpo che si spostava a 3–7 m/s: il piede a terra
  scivolava sul campo all'87–89% della velocità del corpo (chi gioca) e al 71–74% (CPU).
- **Attesa**: personaggio dritto con le gambe tese tra un colpo e l'altro; niente split-step al colpo dell'avversario.
- **Posizione in campo**: il punto medio dei piedi sta a 2–5 cm dalla posizione del motore (95% entro 4–7 cm): il disegno
  corrisponde alla posizione e l'ombra è sotto i piedi. Il personaggio non si stacca dal suo posto.
- **Proporzioni**: a 1440×900 in terza persona il personaggio del generico vicino era alto 154 px su un campo largo 839 px
  alla sua riga di fondo (0,183); i personaggi 3D, con i capelli, 131 px (0,156) e 58/307 px l'avversaria (0,190).

## Numeri (stesso scambio prima e dopo, 60 s di gioco, giocatore simulato contro la CPU a Casual)

Proporzioni (altezza in pixel / larghezza del campo del doppio alla riga di fondo; tra parentesi l'altezza equivalente:
quanto sarebbe alta una persona disegnata della stessa altezza a schermo; una persona vera di 1,80 m dà 0,146):

| | prima | dopo (0,91) |
|---|---|---|
| generico, vicino | 0,183 (2,27 m) | 0,167 (2,06 m) |
| generico, lontano | 0,188 | 0,165 |
| 3D Fulmine, vicino | 0,156 (1,93 m) | 0,141 (1,74 m) |
| 3D Aura, lontana | 0,190 (2,09 m) | 0,167 (1,84 m) |

La fascia chiesta (0,162–0,168) vale per i personaggi del generico (testa grande, capelli); per i personaggi 3D, più
realistici, la stessa scala dà 1,74–1,84 m equivalenti.

Centro delle corde ↔ punto da cui riparte la palla, nel fotogramma del colpo (mediana, metri; pixel a 1440×900):

| | prima generico | dopo generico | prima 3D | dopo 3D |
|---|---|---|---|---|
| chi gioca, palla bassa (< 0,8 m) | 0,56 (36 px) | 0,02 (1 px) | 0,85 (58 px) | 0,02 (1 px) |
| chi gioca, palla media | 0,53 (30 px) | 0,03 (2 px) | 0,41 (22 px) | 0,02 (1 px) |
| chi gioca, palla alta (> 1,4 m) | 0,69 (31 px) | 0,32 (15 px) | 1,20 (56 px) | 0,22 (10 px) |
| CPU, palla bassa | 1,99 (31 px) | 0,42 (8 px) | 1,22 (29 px) | 0,31 (7 px) |
| CPU, palla media | 1,96 (27 px) | 0,22 (2 px) | 0,84 (15 px) | 0,32 (2 px) |
| servizio (palla a 3,3–3,4 m) | 2,27 (188 px) | 0,93 (73 px) | 1,66 (139 px) | 0,72 (59 px) |

Solo la scala 0,91, senza il resto: chi gioca 0,48 / 0,53 / 0,83 m, CPU 1,91 / 1,87 m, servizio 2,33 m (la scala da sola
non peggiora in modo visibile; il contatto la compensa).

Piede a terra nella corsa (velocità del piede più fermo / velocità del corpo; 0 = piantato): generico 0,89 → 0,52 (chi
gioca), 0,74 → 0,48 (CPU); 3D 0,87 → 0,48 e 0,71 → 0,49. Nella prova con il corpo che corre dritto: avanti a 4 m/s
0,82 → 0,10, indietro a 3 m/s 0,84 → 0,10, di lato a 2 m/s 0,90 → 0,19, di lato a 4 m/s 0,90 → 0,58 (di lato i piedi
non si incrociano e la cadenza ha un tetto: resta un po' di scivolata).

## Verifiche

- `npm test` del gioco: 2121 prove, 2120 passate, 1 saltata (quella di sempre), 0 fallite; `test/natpf-b86-personaggi.test.mjs`
  9/9; le prove del B83 («SOLO L'ASPETTO»), B85 (personaggi 3D), mascotte e polso passano.
- «SOLO L'ASPETTO» (`scripts/audit/b86-scala.mjs`): con motore della racchetta, animazione del corpo, personaggi, viso e
  tutto il B86 acceso lo scambio ha la stessa impronta (traiettoria della palla e dei giocatori a ogni passo, punti,
  rimbalzi) che con tutto spento. Una prima versione portava avanti `swingElapsed` della CPU come fa
  `NS.swingFromContact` per chi gioca: il viso leggeva `swingTimer`, cambiava espressione prima e le gocce di sudore
  prendevano `Math.random` (il caso della partita) in altri istanti, e dopo una decina di colpi lo scambio nel browser
  cambiava. Ora va avanti solo la posa (`natpfAnticipo`) e nel browser vero lo stesso scambio di 22 colpi (generico e 3D)
  ha le stesse altezze di colpo prima e dopo.
- Fiera: prova e2e `tools/e2e/natpf-b83-personaggi.mjs` parte C 3/3 sulla copia di prima e sul worktree; nell'inquadratura
  ferma della fiera il personaggio è identico pixel per pixel (cambiano solo le scritte dell'arena, caricate più tardi
  nella copia di prima).
- Fogli prima/dopo dei colpi (10 fotogrammi ogni 33 ms, più la vista di lato nel «dopo»), del movimento tra i colpi, e
  confronti fianco a fianco; video di uno scambio dopo le modifiche (personaggi 3D). Nota: i fogli (disegno lento) non
  rifanno sempre lo stesso scambio da una prova all'altra, anche con il codice di prima; per i confronti si usano colpi
  uguali o dello stesso tipo e altezza.

## Cosa resta (non si può sistemare senza toccare il gioco: proposte)

- **CPU che colpisce a 1,32 m davanti a sé** (`game_engine._stepPhysics`, `r < 1.32`): il braccio teso arriva a
  0,2–0,4 m dalla palla. Proposta (gioco): far colpire la CPU più vicino (0,6–0,8 m), cioè cambiare quando colpisce.
- **Servizio al colmo di un lancio di 3,36 m** (`_startServeToss`: 6,32 m/s da 1,18 m): anche con il salto (0,32 m) e il
  braccio teso la racchetta resta 0,7–0,9 m sotto la palla. Proposta (gioco): lancio più basso (circa 5,4 m/s, colmo a
  2,8 m) o colpo sulla palla che scende.
- **Corsa di lato veloce**: servirebbero passi incrociati o il corpo che gira nella corsa (animazione nuova).
- Non verificato: GPU vera, telefono, ledwall, prima persona (resta a scala 1 e con il contatto), moviola (gli swing
  rifatti dalla moviola non hanno il contatto), Player 2 su un altro computer (non ha i colpi legati), doppio con quattro
  personaggi 3D, card di fine partita.

Da fare in `natpf_aura_campo.js` (un altro agente lo stava modificando, non toccato qui): `AURA.altezza` 1,86 m e il
riquadro ±0,4 m vanno moltiplicati per la scala del personaggio (`scalaDi(actor)` di `natpf_proporzioni.js`; nel generico
1,86 → 1,69 m, 0,4 → 0,36 m).
