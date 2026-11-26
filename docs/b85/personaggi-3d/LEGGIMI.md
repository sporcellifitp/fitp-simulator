# B85 · Personaggi 3D veri (prova del 25/11/2026)

**Richiesta dell'utente (25/11, dopo la giuria):** «Mi fanno tutti schifo. Perché non hai lavorato con modelli 3D?»;
stile scelto **«Cartoon 3D curato»** (proporzioni da cartoon moderno, corpo atletico, materiali morbidi, abbigliamento
sportivo vero, qualità da gioco per console, lontano dal gioco di riferimento), poi: «Vorrei però delle facce non troppo
cartoon. Qualcosa anche di più cazzuto, accattivante, quindi non solo personaggi molli, sbizzarrisciti».

Prodotto: FIERA di base (registro in `docs/PRODOTTI_FIERA_E_ONLINE.md` §3). **Il gioco non è cambiato**: la prova
sostituisce i file delle mascotte solo dentro il browser di prova.

![tavola](tavola.jpg)

## Cosa è stato fatto

1. **Sei disegni di riferimento** (Higgsfield, `gpt_image_2_6`, 2:3): tennisti diversi per età, corpo, viso e colori,
   in posa A, di fronte, su fondo neutro, senza marchi né scritte. Facce realistiche con un filo di stile, sguardi duri.
   `img/disegno-1-treccia.jpg` … `img/disegno-6-caschetto.jpg`.
2. **Sei modelli 3D** dai disegni (`meshy_v7_image_to_3d`: posa A, 20.000 triangoli, texture, scheletro; 44 crediti
   l'uno). Escono con **lo stesso scheletro di 24 ossa di Lob e Drop** (stessi nomi: Hips, Spine02, …, RightToeBase):
   quindi usano senza altro lavoro il rig del gioco (`natpf_mascot_rig.js`), cioè corsa, colpi, servizio, schiacciata,
   esultanza, mancini, Player 2, moviola.
3. **Alleggeriti** con lo strumento già nel repository (`natpf-tennis/scripts/mascotte-modelli.py --solo lob`): texture
   1024 WebP, attributi compressi. Da circa 5 MB a **0,73–0,89 MB** a personaggio. File in `modelli/` (non nel gioco).
4. **Prova nella scena vera** (`strumenti/scena3d.mjs`): vite, edizione fiera con «Lob & Drop», partita a 1280×720,
   SwiftShader. I due file delle mascotte sono serviti al posto dei modelli nuovi; nel modulo del rig, solo per la prova,
   tre misure da persona invece che da pupazzo: altezza in campo (scala 1,06: 1,80–1,91 m), braccio che non si allunga
   (`ARM_MAX_STRETCH` 1,04 invece di 3,5) e riposo della mano libera all'altezza della coscia, forma della testa
   piccola per la racchetta. Poi gioco automatico in tempo reale: servizio, scambi, dritto e rovescio girano.

## Misure (scena «fiera», 1280×720, SwiftShader)

| | chiamate di disegno | triangoli |
|---|---|---|
| oggi con Lob e Drop | 153 | 1.444.362 |
| con due personaggi 3D nuovi | 153 | 1.468.032 – 1.469.400 |
| senza attori | 137 | 1.423.436 |

Peso: 0,73–0,89 MB a personaggio con 20.000 triangoli (Lob e Drop: ~0,32 MB con ~8.200). Con 6 personaggi nel
pacchetto ~5 MB: lo zip Cloudflare è a ~24 MB su 25, quindi o si scende a ~8.000 triangoli (~0,35 MB l'uno) o i
personaggi si caricano a parte (come le mascotte: solo quando servono).

## Cosa si vede e cosa manca (onesto)

- Visi, corpi e vestiti reggono il primo piano e in campo i personaggi si leggono bene; tutti tengono la racchetta.
- **Gambe rigide**: lo strumento delle mascotte fa di gamba e piede un pezzo solo (le mascotte non piegano il
  ginocchio). Per una persona servono ginocchia che si piegano (due ossa per gamba, come le braccia).
- **Materiale**: è quello delle mascotte (luce propria alta): sul bianco brucia un po' (n. 6). Per le persone va
  abbassata.
- **Viso fermo**: niente sguardo né espressioni (il viso dinamico del gioco è fatto per la testa a sfera).
- Pose di posa A ereditate: in qualche fotogramma le spalle restano un po' alte.
- Non provato: GPU vera, Android, ledwall, card di fine partita (le mascotte ballano solo su Windows), doppio 2v2 con
  quattro modelli, tempi di caricamento.

## Lavori Higgsfield

Id in `higgsfield-jobs.txt` (da togliere a mano dalla cronologia, regola dell'utente del 25/11). Spesa: 6 immagini
(~4,5 crediti) + 6 modelli (264 crediti): 268,5 crediti in tutto. Progetto Higgsfield cancellato il 25/11.

---

# B85.4 · Serie Gen Z nel gioco (25/11/2026, sera)

**Risposte dell'utente alla prima tavola:** «Vanno, rifiniscili, e prevedi anche dei personaggi cartoon come i primi, ma
diversi dal gioco di riferimento. Tieni lo stile tondeggiante». Poi: «evita personaggi anziani tipo una nonna, punta su
ragazzini, Gen Z, pop culture, aura battle… Gli altri non mi convincono, se troppo seri. Ricordati che il target è una
Gen Z, se non anche gente più piccola». Quindi i sei tennisti qui sopra restano **solo nei documenti** (`modelli/`); nel
gioco ci sono gli **11 personaggi cartoon Gen Z**.

![tavola Gen Z](genz/tavola.jpg)

## Cosa c'è nel gioco (voce spenta)

- `natpf-tennis/src/natpf/natpf_personaggi3d.js`: elenco degli 11 personaggi (Fulmine, Lavanda, Ricciolo, Gamer, Skater,
  Aura, Bicolore, Perline, Codini, Blu, Treccine) e scelta **solo dall'indirizzo**: `?personaggi3d=fulmine,aura` (lato del
  Player 1, altro lato, poi i compagni del doppio). Senza il parametro non cambia niente e non si scarica niente; con Lob &
  Drop vincono le mascotte; finché un modello non arriva resta il tennista di sempre.
- `public/media/personaggi/personaggio-*.glb`: 8.300 triangoli, texture 1024 WebP, 0,43–0,59 MB l'uno (5,5 MB in tutto),
  **solo nel programma Windows** (`FIERA_ONLY` di `scripts/pacchetto-cloudflare.mjs`): nel pacchetto web non ci sono.
- `natpf_mascot_rig.js`: profilo **«persona»** (`RIG_PROFILES`): **ginocchia a due ossa** (coscia e stinco tengono la
  lunghezza, ginocchio in avanti, piede piatto che gira con il bacino), braccio che non si allunga (1,04 al più), mano
  libera all'altezza della coscia, testa che gira come quella del tennista, passi della misura del motore; ogni personaggio
  alto 1,86 m in campo (le pose del motore sono fatte per il tennista). Lob e Drop restano identici (profilo «mascotte»).
- `natpf_mascot_models.js`: carica anche i personaggi, con un materiale da persona (luce propria 0,14 invece di 0,22–0,26).
- `scripts/mascotte-modelli.py --persona NOME`: come per le mascotte ma tiene i pesi delle gambe (ginocchia).
- Test: `test/natpf-b85-personaggi3d.test.mjs` (file, indirizzo, materiale, altezza, ginocchia su 240 fotogrammi con dritto,
  rovescio e servizio, mascotte che vincono, niente senza parametro).

## Misure (scena fiera 1280×720, SwiftShader)

| in campo | chiamate di disegno | triangoli |
|---|---|---|
| tennisti di oggi (singolo) | 314 | 1.463.678 |
| Lob e Drop | 153 | 1.444.362 |
| due personaggi 3D (singolo) | 178–182 | ~1.445.000 |
| quattro personaggi 3D (doppio) | 292 | 1.483.929 |

## Non verificato

GPU vera, Android, ledwall, programma Windows (i file vanno nell'installer solo alla prossima versione), card di fine
partita con i personaggi (lì restano le pose dei tennisti), viso dinamico (i visi sono fermi, disegnati nella texture),
tempi di caricamento su una rete vera, effetti «aura» (non ancora fatti: si possono aggiungere come effetti del gioco).

## B85.5 · Impugnatura, busto e mano libera (25/11, sera)

Richiesta dell'utente: «Dobbiamo decisamente migliorare il modo in cui impugnano la racchetta, così come la direzione e i
movimenti». Guardati da vicino, fotogramma per fotogramma (`strumenti/colpi.mjs`), servizio, dritto e rovescio:

- **Mani aperte** (lo scheletro del generatore non ha le dita) e **mano orientata come l'avambraccio**: il manico non
  stava nel pugno. Ora `scripts/mascotte-modelli.py --persona` chiude le dita a pugno (piegatura ad arco verso il palmo)
  e scrive nell'osso della mano il centro del pugno; nel rig (`poseGripArm`) la mano prende l'orientamento della racchetta
  e il polso va dove serve perché il manico passi nel pugno; se il braccio non ci arriva la racchetta si sposta di quel
  poco (solo il disegno). Test: il manico resta entro 3 cm dal centro del pugno in dritto, rovescio e servizio.
- **Busto che girava poco**: per le persone la rotazione del busto intorno alla verticale è 1,45 volte quella del
  tennista (`torsoTwist`): si vede il caricamento.
- **Mano libera aperta di lato**: ora sta sul cuore della racchetta in attesa e nel **rovescio a due mani** (circa metà
  del colpo: il motore lo fa a una mano, a braccio teso), libera nel lancio del servizio, nella corsa e nell'applauso.

![colpi](genz/colpi-dopo.jpg)

Non ancora: dita vere (servirebbe uno scheletro con le dita), sguardo verso la palla, pose del motore pensate per
persone (oggi sono quelle del tennista a testa grande, riportate sulle ossa).

## B85.6 · Pose da tennista: la racchetta segue la mano (25/11, sera)

Richiesta dell'utente: «Il movimento delle mani continua a non essere realistico. L'impugnatura, soprattutto durante il
colpo, nelle varie posizioni da tennista, ancora non mi soddisfa». Causa: la mano inseguiva la racchetta del motore,
fatta per il tennista a testa grande. Ora per i personaggi 3D (`src/natpf/natpf_persona_colpi.js`) ci sono **pose chiave
da tennista** per una persona di 1,86 m, con il tempo del colpo del motore (preparazione fino a 0,18, impatto a 0,34):
attesa a due mani; dritto (spalle girate, racchetta dietro, testa che cade, impatto davanti con il piatto verso la rete,
chiusura sopra la spalla opposta); rovescio a due mani; servizio e schiacciata (trofeo, caduta dietro la schiena, impatto
in alto, chiusura verso il fianco); volée corte. Le spalle girano (solo la parte alta: i piedi restano piantati). Vicino
all'impatto la mano va dove la mette il motore (la palla tocca la racchetta); **la racchetta segue il pugno**. Nel lancio
del servizio la mano libera segue quella del motore e la racchetta va al trofeo.

![pose](genz/colpi-pose.jpg)

## B85.7 · Polso con i limiti di una persona (25/11, sera)

Richiesta dell'utente: «per certi versi la rotazione del polso mi sembra ancora innaturale». Causa: la mano prendeva
l'orientamento della posa senza limiti. Ora (`natpf_mascot_rig.js`, `limitWrist`, `WRIST`): la rotazione intorno
all'asse dell'avambraccio la fa l'avambraccio (pronazione e supinazione, fino a 100°), il polso si piega al più di 80°
verso il palmo o il dorso e di 35° di lato; il polso si rifà con l'orientamento che la mano ha davvero (due passate) e,
per ogni presa, si sceglie il verso (manico e palmo) più naturale per il polso. La racchetta segue il pugno. Test: in
dritto, rovescio e servizio nessun polso oltre il limite. Effetto da tenere d'occhio: con i limiti il dritto ha
un'ampiezza un po' più piccola (la racchetta va meno indietro).

![polso](genz/colpi-polso.jpg)

## B85.8–B85.9 · Scelta in fiera e aura (25/11, sera)

Scelta dell'utente: «Scelta in fiera + aura».

- **Scelta del personaggio** (`natpf_personaggi3d.js`, `natpf_personaggi.js`, `natpf_lobby.js`, `index.html`, `natpf-ui.css`):
  nella riga «Personaggi» di «Pronto per la partita» la voce **«Personaggi 3D»** accanto a «Classici» e «Lob & Drop»;
  scelta, compare il nastro con i ritratti degli 11 (dai disegni, 52 kB in tutto, `public/media/personaggi/ritratti/`) e
  sotto «Tu: … · Avversario: …» (stesso schermo: Player 1 e Player 2). Con il mouse (clic, rotella sul nastro) e con le
  frecce. L'avversario e i compagni del doppio sono altri personaggi, sempre diversi. La scelta si ricorda
  (`natpf-tennis.personaggio3d`). Solo nella fiera (`personaggi.persone3d` dell'edizione) e solo dove ci sono i file:
  programma Windows e server di sviluppo (come le mascotte della card); nel browser (Cloudflare) la voce non c'è.
- **Aura** (`natpf_aura_campo.js`): quando un personaggio 3D fa un colpo super o un colpo oltre 110 km/h, intorno a lui per
  1,15 s l'alone con le fiammelle della card «Aura» (entra in 0,12 s, esce in 0,35 s). Solo l'aspetto.
- Prova nel browser (`strumenti/scelta3d.mjs`): voce visibile, 11 schede, clic su Aura, «Tu: Aura · Avversario: Treccine»,
  in campo Aura contro Treccine, aura accesa in un colpo forte, nessun errore di pagina.

![scelta](genz/scelta-fiera.jpg) ![aura](genz/aura-campo.jpg)
