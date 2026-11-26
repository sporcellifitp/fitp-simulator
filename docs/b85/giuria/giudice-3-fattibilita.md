# B85 · Giudice 3 · Fattibilità delle tre direzioni grafiche

25/11/2026 · lente: **fattibilità** (costo per portarla nel gioco, prestazioni su Android e ledwall, peso dello zip,
rischi per gesti, telefono e fiera identica, compatibilità con lo scheletro e le animazioni di oggi).
Repository letto in sola lettura; tutte le prove sono nello scratchpad (`misura/`).

Legenda: **[misurato]** = numero preso da uno script in questo passo; **[letto]** = visto nel codice o nei documenti;
**[dedotto]** = stima ragionata, da verificare.

---

## 0. In breve

| | d1 «Figurine» | d2 «In onda · telecronaca a fumetti» | d3 «Pittogrammi» |
|---|---|---|---|
| **Voto fattibilità** | **7** | **5** | **8** |
| Chiamate di disegno nella partita (oggi 160) [misurato] | **141** (−12 %) | **204** (+28 %, fuori dal cancello del +15 %) | **166** (+4 %) |
| Triangoli nella partita (oggi 219.956) [misurato] | 227.052 (+3 %) | 252.008 (+15 %) | **202.150** (−8 %) |
| Triangoli per personaggio [misurato] | 23.800 | 36.000 | **11.000** |
| Pezzi che fanno ombra per attore (oggi ≈ 42) [misurato] | **26** | 45 | 43 |
| Pubblico (oggi 645 × 152 = 98 mila triangoli) | cartoncini 2 tri l'uno ≈ 1.300 [letto] | 167 tri l'uno nel prototipo ≈ 108 mila [misurato]; ottimizzato ≈ 77 mila [dedotto dall'autore] | non prototipato; cartoncini come d1 [dedotto] |
| Caratteri nuovi | Bowlby One +21,5 KB | Bangers +21 KB | 0 KB |
| Struttura del prototipo rispetto allo scheletro | da rifare (gruppo unico, braccia «cotte» nella posa) | a metà (gruppo `Head`, IK come il motore, mani e piedi non sono le parti) | **pronta** (sei parti con i nomi e le posizioni di `PART_BASE`, `NatpfCharacter`, IK uguale a `solveTwoBone`) |
| Lavoro stimato (solo la direzione, senza la struttura P1-P8 comune) [dedotto] | 6,5-8 blocchi | 8-10 blocchi | **5,5-7 blocchi** |

**Verdetto:** d3 è la più facile e sicura da portare; d1 è fattibile con un po' di lavoro in più sulla struttura del
personaggio; d2 così com'è costa troppo (chiamate, triangoli, replay che legge la tela proprio sul colpo) e va
alleggerita prima di sceglierla.

---

## 1. Come ho misurato (uguale per le tre)

1. **Nella scena vera del gioco** (`misura/scena.mjs`): vite in locale, edizione generica, partita contro la CPU a
   1280 × 720, terza persona, Chromium con WebGL in software (SwiftShader), ombre PCFSoft e resa ACES del gioco.
   Misura di `renderer.info` su un fotogramma: oggi; senza i due attori; senza attori né pubblico; poi i due attori di
   oggi nascosti e al loro posto due personaggi del prototipo (adulta al posto del giocatore, adulto al posto
   dell'avversario), stessa posizione, stessa rotazione, scala 1,16 del motore. Stesso codice per d1, d2, d3; i
   prototipi sono quelli del repository, non modificati (per d3 la scatola smussata interna del file, senza l'addon).
2. **Banco comune** (`misura/banco.html`, `banco.mjs`): i quattro personaggi (bambina, ragazzo, adulta, adulto) di ogni
   direzione, stessa camera, stesse luci, ombre e resa del gioco; conti per personaggio (pezzi, contorni, triangoli,
   materiali, pezzi che fanno ombra), con e senza contorno.
3. **Pubblico di d2**: 20 spettatori di `creaSpettatore` contati con Node (`misura/conta-pubblico.mjs`).

Attenzione: in three 0.160 `renderer.info` **non conta il passaggio delle ombre** (si azzera dopo). Le chiamate vere
della GPU sono circa «chiamate + pezzi che fanno ombra»: oggi ≈ 250, d1 ≈ 198, d2 ≈ 300, d3 ≈ 257 [dedotto dai
conti]. I millisecondi in SwiftShader non valgono nulla (oscillano di ±50 % tra due prove): non li uso.

### Numeri nella scena vera [misurato]

| Scena | Chiamate | Triangoli | Pezzi visibili | Fanno ombra | Programmi shader |
|---|---|---|---|---|---|
| Oggi (attori «leo» e «omar») | 160 | 219.956 | 148 | 90 | 24 |
| Senza i due attori | 42 | 181.180 | 34 | 5 | — |
| Senza attori né pubblico | 40 | 81.760 | 32 | 5 | — |
| d1, due personaggi | 141 | 227.052 | 133 | 57 | +4 |
| d2, due personaggi | 204 | 252.008 | 194 | 96 | +3 |
| d3, due personaggi | 166 | 202.150 | 156 | 91 | +6 |

Un attore di oggi costa ≈ 59 chiamate e ≈ 19.300 triangoli (58 e 56 pezzi, con il viso del motore e i pezzi del B83).
Il pubblico di oggi: 645 persone × 152 triangoli + 46 oggetti × 30 = 99.420 triangoli in 2 chiamate.

### Banco comune, per personaggio [misurato]

| | pezzi pieni | contorni | triangoli (con contorno) | triangoli (senza) | materiali | fanno ombra |
|---|---|---|---|---|---|---|
| d1 | 29-31 | 18-19 | 22.500-23.800 | 12.500-13.200 | 12-15 | 25-26 |
| d2 | 42-53 (+1 linea) | 32-40 | 33.200-37.600 | ≈ 18.900 | 11-13 | 41-52 |
| d3 | 41-44 | 17-18 | 11.000-12.400 | ≈ 6.400 | 12 | 41-44 |

Con quattro personaggi nel banco: d1 197 chiamate e 92 mila triangoli, d2 344 e 141 mila, d3 246 e 47 mila.

**Differenze con le tavole degli autori:** d1 scrive 145 → 137 perché nella sua scena aveva nascosto giudici e
raccattapalle; con la stessa scena per tutti è 160 → 141. d2 scrive 153 → 210 (io 160 → 204). d3 aveva misurato solo
il prototipo da solo (246 chiamate con 4 personaggi, uguale al mio banco); nella partita è 160 → 166.

---

## 2. Che cosa costa in ogni direzione, pezzo per pezzo

### Uguale per tutte e tre (non entra nel confronto, ma va messo in conto) [letto]

- **Viso e 7 espressioni:** `player_facial_fx.js` (870 righe) mette occhi e bocca a z 0,218 per una testa ellissoidale
  larga 0,27; tutte e tre le teste sono più piccole e non sferiche, quindi il viso dinamico va riscritto o
  riparametrato. Costo medio-alto per tutte.
- **20 personaggi del B83:** 10 tagli di capelli, copricapi, occhiali vanno rifatti sulla testa nuova.
- **Ritratti SVG** (`natpf_portrait.js`) da sostituire con le foto del 3D; mosse della card a passo 2.
- **Bambina in scala 0,78-0,8 in tutte e tre**: fuori da `LIMITI_FORMA` (altezza 0,9-1,06). Cambia dove stanno le
  mani rispetto al motore: da rifare le prove del B83 o, meglio, fare il bambino con le proporzioni (testa più grande,
  arti più corti) restando ≥ 0,9.
- **Arti a ogni fotogramma:** nel gioco braccia e gambe sono cilindri lunghi 1 allungati con `scale.y`
  (`poseSegment`). Nessun prototipo è fatto così: capsule e profili hanno la lunghezza della posa ferma e si
  deformerebbero allungandoli. Vanno rifatti come segmenti + sfere ai giunti (o allungati nello shader).
- **Sistema dei colori** (`slotMaterial`, `applyNatpfLook`): va collegato ai materiali nuovi.
- **Fiera identica:** costruttore nuovo solo per il generico (`castLooks` della fiera dà solo Classici, `arena.js` non
  si tocca), più la prova dell'impronta sha256 dell'inquadratura ferma di `torino-2026`.
- **Telefono:** la pagina è una sola per fiera e generico; c'è già l'interruttore `ed=generico`
  (`edizione-telefono.js`): ogni stile nuovo del telefono passa da lì, con i test del sito.

### d1 «Figurine»

- **Personaggio:** materiale `ShaderMaterial` scritto a mano (due toni + retino) con la luce fissa in un uniforme:
  non riceve le ombre della scena, non segue la luce del tema, non passa dal sistema dei colori di oggi. Contorno a
  guscio rovesciato, 18 pezzi contornati. Il prototipo è **un gruppo unico** con le coordinate assolute e le braccia e
  le gambe **fuse nella posa** (`merge` di due capsule): per il gioco va rifatto nelle sei parti e con gli arti a
  segmenti. Rifacendo gli arti a segmenti le chiamate per attore salgono di ≈ 8-12 [dedotto]; tagliando il contorno a
  8-10 pezzi tornano giù: ≈ 40-45 per attore [dedotto].
- **Pubblico:** un piano per persona in una `InstancedMesh`, atlante di 8 sagome disegnato in un canvas all'avvio,
  `alphaTest`. Pochissimi triangoli (−97 mila), ma è **una texture nuova** (oltre la rampa ammessa dal brief) e
  `discard` sui telefoni toglie un'ottimizzazione della GPU; le braccia alzate e i salti del tifo di oggi vanno rifatti
  nello shader (seconda riga dell'atlante).
- **Retino nello spazio dello schermo** (`gl_FragCoord`): i punti stanno fermi sullo schermo mentre il personaggio si
  muove («effetto doccia») e su un ledwall a bassa risoluzione fa moiré. Su un giocatore lontano alto 25 pixel il
  retino a passo 5 e il contorno da 2,6 px sono rumore.
- **Interfaccia:** CSS in `cqh` (72 + 49 usi), `@container natpf` per la riduzione, niente `backdrop-filter`, niente
  blend; ombre a «labbro» con `box-shadow`, doppia stampa con `text-shadow`, animazioni a passo 2 con `steps()`. Costo
  basso-medio. Rischio: tante carte ruotate sopra la scena a 1024 × 600 e vicino alla traiettoria della palla.
- **Telefono:** «la tua figurina vive lì» vuol dire disegnare il personaggio sul telefono (immagine dal computer o
  disegno sul telefono): la pagina deve restare leggera per i sensori; mandare un'immagine sul canale dei colpi è da
  evitare.

### d2 «In onda»

- **Personaggio:** `MeshToonMaterial` con rampa a 3 texel e retino in `onBeforeCompile` (luci e ombre vere, bene).
  Funzione `geoTesta` che deforma la sfera e con cui i capelli seguono qualunque testa: **riutilizzabile** per i 20
  personaggi. Gruppo `Head` e IK come il motore; mani e piedi però non sono le parti del motore, l'anca è più alta
  (`LEG.hipY`, da riprovare). È il più pesante: 42-53 pezzi pieni e 32-40 contorni per personaggio, sfere 24 × 16 per
  occhi, naso, palmo, scarpe; 81 chiamate per attore nella partita (oggi 59). L'autore stima 175-180 chiamate dopo la
  fusione: plausibile ma **tutto da fare**.
- **Pubblico:** 13 pezzi e 167 triangoli per persona nel prototipo [misurato] → 645 persone ≈ 108 mila triangoli, più
  di oggi. Ottimizzato a 7 `InstancedMesh` e ≈ 120 triangoli: ≈ 77 mila e +7 chiamate [dedotto dall'autore]. Non scende
  quanto d1 e d3.
- **Replay in vignette:** fotogrammi «presi dalla tela al momento del colpo e del rimbalzo». Leggere la tela WebGL
  ferma la GPU (su Android da qualche ms a decine di ms [dedotto]) **proprio sul colpo**, il momento in cui il tempo
  conta; in alternativa serve un secondo disegno piccolo. È il cuore della proposta ed è la parte più rischiosa.
- **Regia:** «taglio secco sul colpo, rallenty sul punto». Un taglio di camera durante lo scambio toglie al giocatore il
  riferimento per il tempo del colpo con il telefono: solo dopo la fine del punto.
- **Interfaccia:** CSS in `cqh` (82), `@container`; ma il retino dei pannelli è un `::after` con
  `mix-blend-mode: multiply` sopra la scena: sui telefoni Android costa come un livello in più da fondere con la tela
  [dedotto], da togliere (retino stampato in un `radial-gradient` opaco). Ticker che scorre: solo `transform`.
- **Peso:** Bangers +21 KB. Il «−46 KB» del corsivo di Barlow Condensed vale solo se la fiera non lo usa più nello
  stesso pacchetto: oggi lo usa, quindi resta [dedotto].

### d3 «Pittogrammi»

- **Personaggio:** **già nelle sei parti** con i nomi e le posizioni di `PART_BASE`, dentro un gruppo `NatpfCharacter`,
  IK a due ossa uguale a `solveTwoBone`; cambiano solo le costanti degli arti (`spallaY` 0,5, anca alta 0,03, cosce e
  stinchi più lunghi), non `PART_BASE`. Testa a blocco smussato e viso fatto di forme piatte: le 7 espressioni si fanno
  cambiando forme e scale di pochi pezzi piatti, più semplice che su un uovo con le palpebre. Il più leggero:
  11 mila triangoli per personaggio, −8 % di triangoli nella partita. `MeshToonMaterial` (luci e ombre vere); maglia
  divisa a 45° nello shader, senza pezzi in più. Niente retino: niente «effetto doccia».
- **Contro:** 41-44 pezzi pieni (molti piccoli: orecchie, occhi a 4 pezzi, elastici, calze) → +6 programmi shader (il
  numero più alto: scatti alla prima comparsa su Android se non si compilano prima); le calze trapassano scarpe e
  stinchi (macchie di colore nel banco); il segno ▲ ● ◆ ■ è un pezzo davanti e uno dietro.
- **Pubblico:** non prototipato. «Cartoncini a mosaico dei colori dei giocatori»: se si fa come d1 (sagome piatte) i
  triangoli crollano; costo medio, numeri da misurare.
- **Segnali nel campo:** zona dove cade la palla, freccia della prova, segno a terra sotto chi gioca: pochi pezzi
  piatti (+3-6 chiamate [dedotto]), solo generico. Non devono somigliare all'ombra o al rimbalzo della palla.
- **Interfaccia:** CSS in `cqh` (54), `clip-path` per l'angolo tagliato, niente ombre, niente blend, niente
  `backdrop-filter`; pittogrammi SVG in linea; caratteri già nel gioco (0 KB). È l'interfaccia più economica e più
  leggera da disegnare sopra la scena.
- **Telefono:** il segno del giocatore è un carattere o un SVG; il pittogramma «del colpo appena fatto» chiede un
  messaggio dal computer al telefono (oggi ci sono `ph`, `rm`, `ev`…): piccolo, ma tocca il protocollo e i test del
  sito; il colpo mostrato deve essere quello riconosciuto davvero dal rilevatore.

---

## 3. Voti, forze, debolezze

### d1 «Figurine» · **7/10**

**Forze**
1. Meno chiamate di oggi già nel prototipo (141 contro 160) e meno pezzi che fanno ombra (26 per attore contro 42).
2. Il pubblico a cartoncini toglie ≈ 97 mila triangoli su 220 mila: il guadagno più grande per Android.
3. Peso minimo: tutto nel codice, un carattere OFL da 21,5 KB; CSS senza effetti costosi.

**Debolezze**
1. Prototipo da ristrutturare: gruppo unico, braccia e gambe fuse nella posa, viso fuso; per il gioco servono le sei
   parti e gli arti a segmenti (e le chiamate risalgono).
2. Materiale fatto a mano: niente ombre ricevute, luce fissa, fuori dal sistema dei colori; retino nello schermo che
   «scorre» sul personaggio in movimento e fa moiré sul ledwall; 23.800 triangoli per personaggio.
3. Atlante del pubblico = texture nuova con `alphaTest`; figurina sul telefono da inventare senza appesantire la pagina
   dei sensori.

### d2 «In onda» · **5/10**

**Forze**
1. `MeshToonMaterial` (luci e ombre vere) e meno programmi nuovi (+3).
2. `geoTesta` + calotta che segue la testa: un solo strumento per teste diverse e capelli, utile per i 20 personaggi.
3. Gruppo `Head` e IK come il motore; contorno e retino senza passate in più.

**Debolezze**
1. Fuori dal cancello del brief: +28 % chiamate e +15 % triangoli nella partita; 81 chiamate e 36 mila triangoli per
   attore; 45 pezzi che fanno ombra.
2. Il replay in vignette legge la tela sul colpo (fermo della GPU nel momento più delicato) e la regia con i tagli di
   camera durante lo scambio rovina il tempo del colpo con il telefono.
3. Pubblico che non scende davvero (167 triangoli a persona nel prototipo); `mix-blend-mode` sopra la scena; il
   risparmio del carattere corsivo non è reale finché la fiera lo usa.

### d3 «Pittogrammi» · **8/10**

**Forze**
1. Struttura già compatibile: sei parti con i nomi e le posizioni di oggi, gruppo `NatpfCharacter`, stessa IK. È
   l'unico prototipo che si avvicina a un «sostituisci il costruttore».
2. Numeri migliori nella partita: +4 % chiamate (166), −8 % triangoli (202 mila), 11 mila triangoli per personaggio;
   niente retino.
3. 0 KB di caratteri, CSS più semplice (niente ombre, blend, vetro), segni e pittogrammi in SVG; il viso piatto rende
   più facili le 7 espressioni.

**Debolezze**
1. Molti pezzi piccoli (41-44) e +6 programmi shader: va fusa (orecchie, occhi, segno, calze) e i programmi vanno
   compilati al caricamento.
2. Pubblico non prototipato e segnali nel campo da costruire: due parti nuove senza numeri.
3. Pittogramma del colpo sul telefono = messaggio nuovo nel protocollo; la testa a blocco obbliga comunque a
   riscrivere il viso dinamico e a rifare capelli, cappelli e occhiali dei 20 personaggi.

---

## 4. Correzioni concrete per la rifinitura (passo 4)

### Per tutte e tre
- Rifare il prototipo **con gli arti a segmenti lunghi 1 allungati come nel motore** (o `scale.y` nello shader) e
  misurare di nuovo con `misura/scena.mjs`: è il numero vero.
- Contorno **solo su 8-10 pezzi grandi** (testa, capelli, busto, pantaloncini o gonna, cosce, braccia, scarpe) e pezzi
  piccoli del viso fusi per stato d'espressione.
- Bambino con le proporzioni, non con la scala < 0,9 (`LIMITI_FORMA`).
- Dire nella tavola il numero di **pezzi che fanno ombra** (il passaggio delle ombre non è in `renderer.info`): per i
  pezzi piccoli `castShadow = false`.
- `renderer.compile` dei materiali nuovi al caricamento (niente scatti alla prima comparsa).
- Un piano di gating per edizione (costruttore nuovo solo per i look del generico) e la prova sha256 della fiera.

### d1
- Ristrutturare il prototipo nelle sei parti (`Head`, `Torso`, `Hand_*`, `Foot_*`) e togliere le fusioni che legano
  la posa.
- Sostituire lo `ShaderMaterial` con `MeshToonMaterial` + rampa (come d2 e d3) e il retino con un retino legato alla
  superficie (coordinate dell'oggetto) o solo nei ritratti e nelle card; tenere il contorno.
- Pubblico: sagome `ShapeGeometry` (20-40 triangoli, nessuna texture) al posto dell'atlante con `alphaTest`, oppure
  dichiarare la texture nel cancello.
- Sul telefono una figurina piatta disegnata in SVG/CSS dai dati del personaggio (colori, taglio), niente immagini sul
  canale.

### d2
- Rinunciare alla lettura della tela sul colpo: replay disegnato **dopo** il punto, dallo stato registrato (posizioni di
  palla e giocatori) o con un fotogramma preso a scena ferma; misurare prima su Android.
- Niente tagli di camera durante lo scambio; rallenty e vignette solo tra un punto e l'altro.
- Sfere 24 × 16 dei pezzi piccoli → 10 × 8; fondere ciuffi, occhi, naso e bocca; contorno su 8-10 pezzi; portare il
  pubblico a una sagoma sola per persona (come d1) e misurare.
- Togliere `mix-blend-mode` dal retino dei pannelli (sfondo opaco con `radial-gradient`).
- Correggere il calcolo del peso: il corsivo resta finché la fiera lo usa.

### d3
- Fondere orecchie, occhi (4 pezzi a occhio), elastici, segno e calze; correggere le calze che trapassano (raggio e
  altezza); racchetta con le corde opache (oggi trasparenti: ordinamento in più).
- Prototipare il pubblico (sagome piatte, un colore per settore) e misurarlo nella scena.
- Prototipare i segnali nel campo (zona, freccia, segno a terra) con il costo in chiamate e una prova che non si
  confondano con l'ombra della palla.
- Definire il messaggio «colpo riconosciuto» verso il telefono partendo dall'uscita vera del rilevatore, con il test.
- Un'esultanza a passo 2 provata in movimento (il rischio «freddezza» si risolve lì, non con più pezzi).

---

## 5. Stima del lavoro in blocchi [dedotto]

Un blocco = un gruppo di passi piccoli con test, commit, push e pacchetti. Fuori dal conto: la nuova struttura
(campo base, casa ed evento, P1-P8), che è comune.

| Lavoro | d1 | d2 | d3 |
|---|---|---|---|
| Materiale, contorno, gating per edizione, prova della fiera | 1 | 1 | 1 |
| Corpo nelle sei parti, arti a segmenti, prove B83 (mano, IK, racchetta) | 1,5 | 1 | 0,5 |
| Viso dinamico e 7 espressioni sulla testa nuova | 1 | 1 | 0,5-1 |
| 20 personaggi: capelli, copricapi, occhiali | 1 | 0,5-1 | 1 |
| Pubblico nuovo (con il tifo) e colori del campo | 0,5-1 | 1 | 0,5-1 |
| Ritratti, card, passo 2 | 0,5-1 | 0,5-1 | 0,5 |
| Parte propria della direzione | figurine che si staccano e si attaccano, figurina sul telefono: 0,5-1 | replay in vignette, regia, onomatopee nel posto della palla: 2-3 | segnali nel campo, pittogramma sul telefono: 1 |
| Interfaccia (CSS, carattere) | 0,5 | 0,5-1 | 0,5 |
| **Totale** | **6,5-8** | **8-10** | **5,5-7** |

---

## 6. Rischi per gesti, telefono e fiera

- **Gesti:** nessuna direzione tocca il riconoscimento. Le dimostrazioni dei colpi nel tutorial usano le stesse parti
  animate: con braccia più lunghe (d1) o anche più alte (d2, d3) vanno riguardate perché restino uguali al gesto vero.
  d3 mostra sul telefono il pittogramma del colpo: deve venire dall'uscita del rilevatore, mai da una stima a parte.
  d2: i tagli di camera durante lo scambio sono un rischio per il tempo del colpo.
- **Telefono:** tutte e tre cambiano la pagina del telefono; va fatto dietro `ed=generico`. d1 (figurina) è la più
  pesante sul telefono, d3 (segno e pittogramma) la più leggera.
- **Fiera identica:** fattibile per tutte e tre con un costruttore separato per il generico; i colori del campo
  (`COLORI_APERTO`) sono del generico, ma hanno test di contrasto (B80, B81) da aggiornare. `arena.js` non si tocca.
- **Zip web (≈ 24 MB su 25):** tutte e tre restano dentro (codice, al più un carattere da 21 KB).
- **Ledwall:** il contorno in pixel tiene; il retino nello spazio dello schermo (d1, d2) è il punto debole su pannelli
  a bassa risoluzione e con il movimento.

---

## 7. Non provato

- Nessun telefono Android vero, nessuna GPU vera, nessun ledwall: chiamate e triangoli sì, millisecondi no.
- Prototipi fermi in posa: nessuna animazione, nessuna espressione, nessuna esultanza provata.
- Pubblico di d1 e d3 e segnali nel campo di d3 non misurati nella scena (il codice del pubblico di d1 non è nel
  repository; quello di d3 non esiste).
- Replay di d2 non provato: il fermo della GPU è una stima.
- Le stime «dopo la fusione» e i blocchi di lavoro sono ragionamenti, da verificare con un primo passo vero.

Script (scratchpad): `misura/banco.html`, `misura/banco.mjs`, `misura/scena.mjs`, `misura/server.mjs`,
`misura/conta-pubblico.mjs`; risultati in `misura/scena.json`; foto `misura/scene-4.jpg` (oggi, d1, d2, d3 nella
partita) e `misura/banco-3.jpg` (i quattro personaggi di ogni direzione).
