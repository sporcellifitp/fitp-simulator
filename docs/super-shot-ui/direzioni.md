# Super Shot · tre direzioni visive (art bible breve)

Passo «art bible» del metodo Game Studios (`.claude/skills/art-bible`, densità `terse`): per ogni direzione le sezioni 1-4
(identità, atmosfera, forme, colori), 7 (UI e HUD, vista dell'arte e vista UX) e 9 (riferimenti). Le sezioni 5, 6 e 8
(personaggi, ambienti, standard degli asset) non servono: personaggi e campi restano quelli del gioco. Tutto è una proposta
*(guessed)* da giudicare sui prototipi. Brief: `brief.md`.

## 0. Regole comuni (TV a 2-3 m, telefono come puntatore)

Valgono per tutte e tre le direzioni. Misure riferite a uno schermo 1920 × 1080; nel gioco diventano `cqh` dentro
`@container natpf` (regola del progetto per l'area del ledwall).

- **Area sicura**: niente di importante nel 5 % di bordo (le TV tagliano i bordi).
- **Testo**: frasi ≥ 34 px, etichette ≥ 28 px, titoli ≥ 96 px; una frase di istruzione per schermata al massimo; numeri
  con cifre di larghezza uguale.
- **Bersagli del puntatore**: azione principale alta ≥ 140 px, voci ≥ 100 px, distanza tra voci ≥ 24 px; al massimo 6 scelte
  per schermata e una sola azione principale.
- **Puntatore dal telefono** (schema d'interazione nuovo, da mettere nella libreria degli schemi):
  - orientamento del telefono → cursore, con filtro contro il tremolio (filtro «One Euro»: fermo quando la mano è ferma,
    pronto quando si muove) e guadagno che cresce con la velocità;
  - **calamita**: vicino a una voce il cursore viene attirato e la voce si accende; il telefono vibra 10 ms a ogni voce nuova
    (solo Android: Safari su iPhone non vibra);
  - **tocco** in qualunque punto dello schermo del telefono = conferma; tasto **Indietro** grande sul telefono;
  - **ricentrare**: tocco lungo sul telefono, oppure il cursore che esce dallo schermo resta sul bordo e tornando si
    riallinea; mai una schermata di calibrazione;
  - **due cursori** (In due qui): forma diversa (P1 cerchio, P2 rombo), colore diverso e l'iniziale del nome accanto;
  - mouse e tastiera sempre attivi come riserva: il cursore del mouse prende l'aspetto del puntatore della direzione.
- **Stato mai solo a colori**: icona, forma o parola insieme al colore; contrasto del testo ≥ 4,5:1.
- **Movimento**: ogni animazione si salta con un tocco; con «riduci movimento» niente lampeggi, niente movimenti di camera
  lunghi, solo dissolvenze brevi.
- **Testi** in italiano, voce del gioco in inglese (regole del progetto).

## A · Street Arena

**1. Identità.** Regola: *il tennis come sport di strada visto di notte: tutto è un'insegna accesa su asfalto scuro.*
- Energia, non rumore: una cosa sola accesa alla volta. Prova: se due cose gridano, una si spegne.
- Il personaggio prima del testo: personaggi enormi, inquadrati dal basso, come copertine. Prova: tra più testo e più
  personaggio vince il personaggio.
- Tagli diagonali per i momenti di gioco, linee dritte per le informazioni. Prova: il tabellone è dritto, la schermata VS no.

**2. Atmosfera.** Notte, campo di cemento in un cortile sotto i fari, rete metallica, neon riflessi sull'asfalto bagnato.
Notturna, elettrica, sfrontata, urbana. Energia alta a scatti, a tempo (120 bpm).

**3. Forme.** Parallelogrammi inclinati di 12°, adesivi con bordo bianco spesso, tubi al neon (contorno luminoso di 4 px),
scritte a stampino. Puntatore: mirino al neon con una breve scia. Pulsanti: targhe al neon che si accendono.

**4. Colori.**

| Colore | Valore | Ruolo |
|---|---|---|
| Asfalto | `#0D0E12` | fondo |
| Cemento | `#23252D` | superfici, targhe spente |
| Neon lime | `#C8FF2E` | tu, azione principale, puntatore |
| Neon magenta | `#FF2D87` | l'avversario, Player 2, colpo speciale |
| Ciano | `#29E3FF` | stato del sistema (telefono collegato, rete) |
| Gesso | `#F2F2EE` | testo |
| Arancio segnale | `#FF8A1F` | avvisi |

Lime e magenta hanno luminosità molto diverse e vanno sempre con forma ed etichetta (P1, P2).

**Caratteri.** Titoli Big Shoulders Display 900 (condensato, urbano); testi Barlow Semi Condensed 600.
**Movimento.** Entrate a scatto 180-240 ms con un piccolo rimbalzo; il neon a fuoco si accende con due fotogrammi di
sfarfallio; transizioni a tendina diagonale; schermata VS divisa in diagonale prima della partita.

**7. UI e HUD.**
- *Vista dell'arte*: menu come colonna di targhe al neon inclinate a sinistra, personaggio enorme a destra che cambia posa
  a ogni voce; tabellone dritto in alto, stile campionato di strada, punteggio grande e chi serve; colpo speciale: il bordo
  dello schermo si accende magenta; telefono: pagina nera con un pad lime gigante «TOCCA» e il mirino.
- *Vista UX*: il neon su nero si legge bene; il testo resta orizzontale anche dentro i pannelli inclinati; niente sfarfallio
  con «riduci movimento»; attenzione al numero di elementi accesi insieme (rischio «troppi colori», vedi Avoid).

**9. Riferimenti.**
- Jet Set Radio: colori pieni e contorni spessi degli adesivi. Da evitare: personaggi in cel-shading, la città giapponese.
- Street Fighter 6: tipografia da graffito e schermata VS divisa. Da evitare: la densità dei suoi menu.
- Basket da playground notturno (cortili, fari, rete metallica): l'ambiente e la luce. Da evitare: i marchi delle scarpe.

## B · Regia

**1. Identità.** Regola: *la scena è l'interfaccia: la camera racconta, le parole sono poche e grandi, come i titoli di un
film.*
- Nessun pannello: niente riquadri, schede o vetri; il testo sta sulla scena con un'ombra morbida. Prova: se serve un
  riquadro, è sbagliata l'inquadratura.
- Una parola per schermata (GIOCA, CHI SEI, PRONTI, VITTORIA). Prova: se i titoli sono due, uno diventa piccolo.
- Ogni cambio di schermata è un movimento di camera, mai un taglio. Prova: se non sai dove va la camera, la schermata non
  serve.

**2. Atmosfera.** Sera, stadio vuoto, luce calda dall'alto, foschia leggera, profondità di campo. Cinematografica, calda,
silenziosa, intensa. Ritmo misurato che esplode solo sul punto vinto.

**3. Forme.** Linee sottili di 2 px, tipografia enorme, barre nere da cinema che si aprono entrando in campo. Puntatore:
un punto di luce morbido che illumina ciò che tocca. Pulsanti: parole che si accendono e crescono, con una linea sotto.

**4. Colori.**

| Colore | Valore | Ruolo |
|---|---|---|
| Notte | `#07080B` | fondo, barre cinema |
| Carbone | `#15171C` | sfumature dietro il testo |
| Bianco caldo | `#F5EFE6` | testo |
| Ambra | `#FFB547` | accento unico: tu, fuoco, puntatore, azione |
| Azzurro freddo | `#7FC8FF` | l'avversario, Player 2 (la luce fredda dell'altra metà campo) |
| Brace | `#FF5A3C` | errori e avvisi |

Caldo = tu, freddo = l'altro; sempre con il nome accanto.

**Caratteri.** Archivo a larghezza variabile: titoli larghi (125) e leggeri (300) in corpo enorme, testi normali (100) a
600. **Movimento.** Lento e morbido, 700-900 ms con accelerazione e frenata dolci; la scena segue il puntatore di ±2°
(parallasse); entrando in campo le barre cinema si aprono.

**7. UI e HUD.**
- *Vista dell'arte*: menu = la camera sui personaggi, in basso a sinistra 4-5 parole in colonna con GIOCA enorme; puntando
  una parola la camera si avvicina a ciò che rappresenta; tabellone sottile in basso a sinistra come la grafica di una
  diretta elegante, chi serve = puntino ambra; fine partita = il vincitore al rallentatore e la parola VITTORIA; telefono =
  schermo nero con un solo cerchio di luce ambra.
- *Vista UX*: testo sulla scena 3D a rischio contrasto → sfumatura scura in basso a sinistra sotto le parole; movimenti
  lenti per un bambino possono sembrare ritardo → massimo 900 ms e un tocco li salta; con poche parole le voci secondarie
  vanno in «Altro». Conflitto da decidere sul prototipo: eleganza contro immediatezza per i più piccoli.

**9. Riferimenti.**
- Gran Turismo 7: menu come scena, luce e calma. Da evitare: la densità delle sue pagine.
- tvOS (Apple TV): parallasse dell'elemento a fuoco visto da lontano. Da evitare: le schede rettangolari.
- Ingressi dei giocatori nelle dirette sportive: inquadratura dal basso e barre cinema. Da evitare: grafiche e marchi
  dei broadcaster veri.
- Nota: anche il prototipo B93 muoveva la camera tra le voci; qui niente vetro, niente striscia, notte e solo tipografia.

## C · Giocattolo

**1. Identità.** Regola: *ogni cosa sullo schermo è un oggetto che si può schiacciare: pesa, rimbalza e fa clic.*
- Pochi oggetti grandi: al massimo 5 per schermata, molto spazio intorno. Prova: se sembra un gioco da telefono, togli.
- Fisica vera: ogni oggetto ha peso, ombra e rimbalzo; niente compare dal nulla, cade, rotola o salta dentro. Prova: un
  elemento che compare in dissolvenza è sbagliato.
- Materiali del tennis: feltro della pallina, plastica del tubo, corde, gomma del campo. Prova: un pulsante che potrebbe
  stare in qualunque app prende un materiale del tennis.

**2. Atmosfera.** Luce di giorno morbida da studio, giocattoli su un tavolo, colori pieni ma pochi. Tattile, allegra,
morbida, giocosa. Energia rimbalzante.

**3. Forme.** Tutto arrotondato (raggi 28-40 px), spessore visibile (bordo sotto più scuro di 12 px), ombre morbide a
contatto. Puntatore: pallina da tennis con feltro e cucitura, si schiaccia al tocco. Pulsanti: pastiglie di plastica che
si abbassano. Voci del menu come oggetti: tubo di palline, racchetta, coppa, armadietto, rotella.

**4. Colori.**

| Colore | Valore | Ruolo |
|---|---|---|
| Crema | `#FFF4E0` | fondo di giorno |
| Blu campo | `#2F5BEA` | superfici principali |
| Giallo pallina | `#E9F23B` | tu, azione principale, puntatore |
| Corallo | `#FF6A4D` | l'avversario, Player 2 |
| Verde erba | `#2DBE73` | fatto, collegato |
| Inchiostro | `#1C2340` | testo e contorni |

Al massimo tre colori per schermata oltre a crema e inchiostro (contro il «troppi colori»). Di sera il fondo crema diventa
blu notte `#1A2140` per non abbagliare in salotto.

**Caratteri.** Titoli Fredoka 700 (tondo); testi Nunito 700. **Movimento.** Molle con rimbalzo, 400-600 ms; al tocco lo
schiacciamento (92 % → 105 % → 100 %); gli oggetti entrano cadendo e si assestano; la pallina-puntatore rimbalza quando
tocca un oggetto; un «pop» sonoro e la vibrazione del telefono.

**7. UI e HUD.**
- *Vista dell'arte*: menu = 5 oggetti grandi su un tavolo, GIOCA è una pallina gigante al centro; tabellone = palette di
  plastica che girano con un rimbalzo; fine partita = la coppa cade sul tavolo e i punti arrivano come gettoni; telefono =
  un grande pulsante giallo di plastica che si schiaccia.
- *Vista UX*: i rimbalzi rallentano → massimo 600 ms, saltabili, e mai prima di poter toccare; il fondo chiaro in una
  stanza buia abbaglia → tono serale; il rischio principale è tornare al «gioco da telefono» rifiutato: pochi oggetti,
  tanto spazio.

**9. Riferimenti.**
- Nintendo Switch Sports: chiarezza e bersagli grandi di un gioco sportivo da divano con il controller in mano. Da evitare:
  personaggi, menu e aspetto del gioco.
- Fall Guys: fisica gommosa e oggetti che rimbalzano. Da evitare: la confusione di colori.
- Teenage Engineering (prodotti fisici): comandi come oggetti, semplici e precisi. Da evitare: l'aspetto da strumento
  musicale.

## Prossimi passi del metodo

1. Prototipi navigabili delle tre direzioni (passi 1 e 2 del brief), poi giudizio con le domande del metodo: cosa ha
   funzionato, cosa ha frustrato, sorprese, verdetto.
2. Sulla direzione scelta: art bible completo, libreria degli schemi d'interazione (`ux-design patterns`), livello di
   accessibilità confermato (`ux-design accessibility`), specifiche per schermata e HUD, revisione (`ux-review`).
3. Realizzazione nel gioco e revisione finale (UX, arte, accessibilità) secondo `team-ui`.
