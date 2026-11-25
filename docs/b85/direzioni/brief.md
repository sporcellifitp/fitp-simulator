# Brief · nuova direzione grafica di Tennis Simulator (B85)

25/11/2026 · per tre direttori artistici · prodotto: **ENTRAMBI** (ogni pacchetto sceglie la variante evento o casa; la fiera
`torino-2026` resta com'è finché l'utente non decide).

Richiesta dell'utente del 25/11: «attualmente è ancora troppo orientato al gioco di riferimento. Deve essere cartoon
sicuramente ma i personaggi non devono assomigliare in alcun modo a quelli del gioco di riferimento. Arcade pop come stile
mi piace, anche Azzurro. Però dobbiamo prevedere qualcosa di disruptive, che ripensi completamente le interfacce grafiche
da evento fiera e gioco per consumatore finale».

Il «gioco di riferimento» è un gioco sportivo commerciale per console. Il suo nome, quello della console e quello dei suoi
avatar **non si scrivono mai**: né nei file, né nei prompt per le immagini, né nei nomi delle cartelle.

Legenda: **[visto]** = l'ho guardato in una schermata o letto nel codice; **[contato]** = misurato con uno script;
**[dedotto]** = ragionamento mio, da verificare; **[non provato]** = nessuna prova in questo passo.

Prove: le immagini sono in `brief-img/` (ritagli con una didascalia). Le schermate di partenza sono in `lavoro/`, in
`../../b84/oggi/`, `../../b84/proposte/arcade/shots3/`, `../../b84/proposte/azzurro/shots3/` e in `../analisi/img/`.

---

## 0. In breve

- **Che cosa ci tradisce.** Non è l'interfaccia: sono i **personaggi** e quello che sta intorno a loro. Testa quasi
  sferica e più larga del busto, occhi a puntino, guance rosa, corpo a botte di 3,3 teste, plastica liscia senza contorno,
  completo da tennis bianco con la fascia, una folla di bambolotti uguali in tribuna, campo dentro un mare di blu. Ogni
  tratto da solo è innocuo; **insieme** fanno il gioco di riferimento.
- **Che cosa piace di Arcade pop e Azzurro.** Colori pieni con un compito ciascuno, il pulsante con il «labbro» che sembra
  un tasto vero, i numeri grandi da festeggiare (Arcade pop); l'identità italiana detta piano, con il tricolore come filo e
  l'oro per la festa (Azzurro). **Non basta** perché erano solo colori sopra la pagina, i personaggi e la scena di oggi.
- **Dirompente qui** vuol dire cambiare **dove sta** l'interfaccia, **che forma ha**, **come si muove** e **come parla**,
  non il colore dei pannelli. E disegnare due situazioni diverse: l'evento (schermo grande, operatore, pubblico, bambini)
  e la casa (una persona o una famiglia, il telefono in mano).
- **Tre angoli** per tre direttori (§6): «Figurine» (carta stampata e adesivi), «Telecronaca a fumetti» (la partita come
  una diretta TV disegnata), «Pittogrammi» (un sistema di segnali sportivi che vive nel campo).
- **Vincolo tecnico chiave** (§4): si cambia molto **senza toccare lo scheletro** (le sei parti che il motore muove).
  Forme, occhi, capelli, contorno e ombre a gradini costano poco; modelli scolpiti e rig nuovi costano troppo.

---

## 1. Tratti da evitare

Guardate le schermate del generico (personaggi davanti e dietro, partita in terza persona e da vicino, fine partita,
ritratti, menu, Pronto) e della fiera (Pronto, partita con i Classici). **[visto]**

| # | Tratto | Che cosa si vede | Dove sta nel codice | Come si cambia | Prova |
|---|---|---|---|---|---|
| T1 | **Testa quasi sferica, più larga del busto** | Ellissoide 0,54 × 0,49 × 0,47 (unità del modello); busto largo 0,46. **[visto nel codice]** | `natpf_character.js` (`HEAD`, `geometries().headSkin`); copia in `natpf_personaggi_modello.js` (`H`) | Codice 3D: scala o profilo della testa | `tratti-01-teste.jpg` |
| T2 | **Bambolotto di 3,3 teste** | Testa = 30 % dell'altezza (36 % con i capelli); busto a botte senza vita; braccia e gambe a tubo sottile; mani a pugno tondo; scarpe a fagiolo. **[dedotto dalle misure del codice]** | `PART_BASE`, `ARM`, `LEG`, profili di `polo`, `shorts`, `hand`, `shoe` in `natpf_character.js`; `FORME` e `LIMITI_FORMA` in `natpf_personaggi_generici.js` (al più ±10 %) | Codice 3D: profili e scale; le sei «forme» di oggi non escono dalla sagoma | `tratti-02-corpo.jpg` |
| T3 | **Occhi a puntino, vicini** | Sclera bianca rimpicciolita fino a sparire: resta una pupilla nera con un riflesso; occhi a ±0,08 dal centro. **[visto]** | `restyleFace` in `natpf_character.js` (sclera 0,54 × 0,7, pupilla 0,92 × 1,16); posizione in `player_facial_fx.js` | Codice 3D: pochi numeri (vedi §4) | `tratti-01-teste.jpg` |
| T4 | **Viso «da bambola»** | Sopracciglia spesse aggrottate, naso e orecchie a pallina, guance rosa a dischetto, bocca a lineetta. **[visto]** | `geometries()` (`ears`, `nose`), `restyleFace` (guance, bocca), toppa del viso del motore | Codice 3D | `tratti-01-teste.jpg` |
| T5 | **Plastica liscia senza contorno** | Materiale «vinile» opaco con bordo di luce e luce dall'alto; nessuna linea. **[visto]** | `toyMaterial` in `natpf_character.js` (`MeshStandardMaterial` + `onBeforeCompile`) | Codice 3D: materiale a gradini e contorno | tutte |
| T6 | **Completo da tennis classico** | Polo o canotta bianca in 8 personaggi su 20, gonna o pantaloncini bianchi in 7, fascia o visiera in 11, polsini, calze bianche. I Classici della fiera tutti in bianco con la fascia. **[contato]** | Dati in `natpf_personaggi_generici.js` (`PERSONAGGI_GENERICI`, `ASPETTO_BASE`: fascia e polsini di base); `CHARACTER_LOOKS` in `natpf_character.js` | Dati (basso) | `tratti-02-corpo.jpg` |
| T7 | **Pubblico di bambolotti** | Figure sedute con testa a sfera, capelli a calotta, maglie a tinta unita di colori vivi, braccia alzate a ondate. Sembra una tribuna di avatar. **[visto]** | `crowdGeometry`, `crowdMaterial` in `site/js/tennis/arena.js`, usati da `natpf_campo_aperto.js`. **Lo stesso file disegna il pubblico della fiera** | Codice 3D: geometria nuova solo per il generico | `tratti-03-pubblico.jpg` |
| T8 | **«Campo blu»** | Campo turchese (scelta dell'utente del 23/11) dentro fuori campo, muro e telo blu: da lontano si legge blu. In fiera il campo è blu. **[visto]** | `COLORI_APERTO` in `natpf_campo_aperto.js` (`campo` 0x067d8e, `fuori` 0x093f7a, `muro` 0x0b4f7a, `telo` 0x0d5680) | Costanti (basso). Il turchese resta: cambia il blu intorno | `tratti-04-campo.jpg` |
| T9 | **Ritratti tondi con la fascia** | Cerchio, testa tonda, fascia, occhi a puntino: il volto dei personaggi nel menu, nel tabellone e nella card. **[visto]** | `natpf_portrait.js` (SVG, 233 righe); i ritratti della card vengono dal 3D (`natpf_ritratti.js`) | File SVG da ridisegnare (medio); quelli 3D seguono il modello | `tratti-06-ritratti.jpg` |
| T10 | **Fine partita con il bambolotto che salta** | Personaggio a braccia alzate su un fondo verde. **[visto]** | `natpf_end_card.js`, `natpf_ritratti.js`, `natpf_card_moves.js` | CSS per la card, codice 3D per il modello | `tratti-05-fine.jpg` |
| T11 | **Interfaccia: pillole e corsivo condensato** (tratto debole) | Rettangoli smussati e pillole, Barlow Condensed corsivo maiuscolo, blu notte con lime e rosa. Non ho schermate del gioco di riferimento per confrontarle; da quel che ricordo il suo menu è chiaro, bianco e azzurro. **[non provato]** Il guaio vero è un altro: è **anonima** (prova «copri il marchio», D17). | `natpf-ui.css`, `natpf-flow.css`, `natpf-hud.css`, righe di `index.html` | CSS (e la struttura delle pagine, B85) | `tratti-07-interfaccia.jpg` |

**Che cosa non è un tratto da evitare** (lo fanno tutti i giochi di tennis, o l'ha chiesto l'utente): la camera alle
spalle dalla riga di fondo, la palla gialla, il campo turchese (23/11), l'ambiente all'aperto con palme e ombrelloni (B80),
la voce cartoon in inglese.

**Regola per i direttori.** Ogni proposta cambia **almeno** T1, T3, T5 e T7. Sono i quattro tratti che, insieme, fanno
riconoscere il gioco di riferimento a colpo d'occhio. Poi T2, T6, T8 e T9 secondo l'angolo.

**Prova della sagoma** (da aggiungere alla critica TasteSkill): il personaggio nuovo in nero pieno, alto 64 px, accanto a
quello di oggi. Se la testa resta una sfera grande quanto il busto, la proposta non passa. Stessa prova con una fila di
dieci spettatori.

**Una lezione dal mondo vero.** Dal 2024 un torneo del Grande Slam trasmette in rete le partite ridisegnate come cartoni
dai dati di tracciamento. La stampa l'ha paragonato **subito** al gioco di riferimento. Tennis + cartoon + teste tonde si
legge così, anche quando non lo si vuole (§3, riferimento 1).

---

## 2. Arcade pop e Azzurro: che cosa tenere

Le due proposte del B84 sono fogli CSS che valgono solo nel generico, sopra la pagina, i personaggi e la scena di oggi.
Giuria del B84: Arcade pop 7,0 (leggibilità 7,5, estetica 7,5, fattibilità 6); Azzurro 6,7 (6,5, 6, 7,5). L'utente le ha
scelte lo stesso: quindi gli piace **il carattere**, non l'impaginazione. **[dedotto]**

### Arcade pop (`brief-img/piace-01-arcade.jpg`) **[visto]**

- **Colori:** fondo viola notte; **un colore, un compito**: magenta = l'azione (una per schermata), ciano = scelto e passo
  corrente, lime = anello del fuoco e numeri da festeggiare, viola = superfici.
- **Forme:** adesivi di colore pieno; ombra piena sotto i pulsanti (il «labbro»: sembra un tasto da premere); marchio con
  l'etichetta «SIMULATOR» inclinata come un adesivo; forme morbide.
- **Energia:** sala giochi per famiglie; il titolo «VINCE ADA!» in lime con l'ombra magenta sfalsata, come una stampa a
  due colori.
- **Tipografia:** corsivo condensato maiuscolo solo per titoli, marchio, azione e numeri grandi; il resto in Barlow dritto.

### Azzurro (`brief-img/piace-02-azzurro.jpg`) **[visto]**

- **Colori:** azzurro intenso su blu notte; tricolore come filetto sotto il marchio; **oro per la festa** (vittoria,
  record, medaglie); rosso solo per i dettagli caldi.
- **Forme:** pieno azzurro con il labbro per l'azione; bordo doppio per lo scelto; bande di velocità diagonali sul «Gioca».
- **Energia:** sportiva, italiana, calma; più «nazionale» che «sala giochi».
- **Tipografia:** titoli in maiuscolo e minuscolo dritti, più leggibili; corsivo solo per marchio, azione, VS e numeri;
  cifre tabellari nel tabellone; anello del fuoco bianco ben staccato.

### Che cosa portare avanti

1. **Un colore, un compito**, scritto come regola (TasteSkill: un pieno per vista).
2. **Il labbro**: il pulsante è un oggetto fisico. Sta bene con il telefono-racchetta, che è un oggetto fisico.
3. **La festa ha un colore suo** (lime in Arcade pop, oro in Azzurro), diverso dall'azione.
4. **Numeri enormi** dove c'è da festeggiare; testo dritto dove c'è da leggere.
5. **Il tricolore come firma piccola** (Azzurro), non come tema: è l'«Italia» detta in un filo.

### Che cosa non basta

- **Solo colore.** La struttura è quella di oggi: stessi pannelli sopra la scena sfocata, stesse file di schede, stesse
  pillole. Il B84 lo diceva già (`docs/b84/LEGGIMI.md`: «Niente è nel codice»; diagnosi §5.3).
- **I personaggi e la scena non cambiano.** In partita la scena 3D è quasi tutto lo schermo: lì sta la somiglianza.
- **Un'interfaccia di notte sopra un campo di giorno.** Tutte e due tengono un fondo scuro (viola o blu notte) sopra un
  campo all'aperto pieno di sole. **[dedotto dalle schermate]** Una direzione nuova può anche essere chiara.
- **Azzurro rinforza il blu** intorno al campo (T8). Arcade pop porta il viola-magenta della serata esport.

---

## 3. Che cosa vuol dire «dirompente» qui

Non un altro tema di colori. Quattro domande, per ogni schermata:

| Domanda | Oggi | Che cosa può diventare |
|---|---|---|
| **Dove sta** l'interfaccia? | In pannelli rettangolari sopra la scena sfocata, sul computer | Nella scena (tabelloni, muri, campo, tribuna), sul telefono, o in un «canale» che sembra una diretta |
| **Che forma ha?** | Schede, pillole, file di tessere uguali | Un oggetto con una storia: figurina, adesivo, grafica TV, cartello sportivo, pittogramma |
| **Come si muove?** | Dissolvenze brevi uguali per tutto | A tempo con il gioco: scatta sul colpo, rallenta sul punto, esulta a passo 2 |
| **Come parla?** | Etichette in maiuscoletto, frasi da modulo | Una voce (solo inglese, cartoon) che annuncia, e poche parole italiane grandi e vere |

I limiti non cambiano (§5): leggibile da 2-4 m, contrasto 4,5:1, un'azione piena per vista, niente vetro sfocato.
Dirompente non vuol dire illeggibile (riferimento 3).

### Evento: schermo grande, operatore, pubblico, bambini

- **Lo schermo è per chi guarda**, non solo per chi gioca. Tra un punto e l'altro: chi ha fatto il punto e **perché**,
  grande, vicino alla palla (D1); il colpo più forte di oggi; chi gioca dopo.
- **L'operatore non sta sullo schermo grande.** Le sue scelte stanno sul suo telefono o nel pannello F9; sul ledwall non
  compaiono mai impostazioni.
- **Ogni partita è una persona nuova** (decisione del 25/11): presentarla in tre secondi, come un giocatore che entra in
  campo, con il suo personaggio grande.
- **Bambini:** capire senza leggere. Il gesto si vede (personaggio e telefono), il risultato si sente e si vede.
  Qualcosa di loro sullo schermo grande (riferimento 10).

### Casa: una persona o una famiglia, il telefono in mano

- **Conduce il telefono** (decisione del 25/11): «Sono pronto» avvia; pausa, ripresa, rivincita dal telefono; il mouse
  resta un'alternativa.
- **Il gioco ricorda chi torna**: il personaggio e il telefono sono «tuoi». Il volto del prodotto è il telefono-racchetta
  (D17): il tuo personaggio può vivere anche sul telefono, nella tua mano.
- **Famiglia:** chi gioca adesso si sceglie passando il telefono, non con un modulo.
- **Calma sul televisore** tra le partite: il campo base con le ultime scelte segnate, poi in campo una volta sola.

### Dodici riferimenti

Descritti senza nominare giochi commerciali. Le URL portano alle fonti trovate il 25/11. **[visto: letti i riassunti delle
ricerche, non le pagine intere]**

1. **Canale animato di un torneo del Grande Slam** (dal 2024): partite vere ridisegnate in tempo reale come cartoni dai
   dati di tracciamento, in rete con due minuti di ritardo; pubblico in crescita. **Lezione a rovescio:** la stampa l'ha
   letto subito come il gioco di riferimento. https://www.irishtimes.com/sport/tennis/2025/01/14/australian-open-avatars-helping-tennis-reach-new-audience
   · https://www.sportsvideo.org/2026/01/29/espn-debuts-tennis-australias-ao-animated-altcasts-for-semis-and-finals/
2. **Party game da salotto con il telefono come controller** (studio di Chicago): il telefono è privato, lo schermo grande
   è pubblico; pochi tipi di comando sul telefono (scegliere, scrivere, disegnare); tutto si prova prima su carta.
   **Lezione:** due schermi, due ruoli. https://builtin.com/articles/jackbox-games-design-party-pack
3. **Gioco di ruolo giapponese con i menu rossi e neri** (2016): ogni pagina disegnata a sé, un solo colore forte, scritte e
   modelli in movimento; l'interfaccia è diventata il marchio della serie. Criticato per la leggibilità; il regista dice
   che farlo è «davvero faticoso». **Lezione:** si può, ma costa e non deve costare la lettura.
   https://www.siliconera.com/what-makes-the-ui-and-menus-in-persona-games-so-good/ ·
   https://www.pcgamer.com/games/rpg/persona-series-director-says-atluss-flashy-menus-are-actually-really-annoying-to-design
4. **Gioco di palla 2D velocissimo** (studio olandese, 2018): graffiti, cartoni anni '90, scena musicale underground;
   colori acidi; la palla accelera a ogni colpo. **Lezione:** uno sport con la palla può avere una cultura sua, non da
   club. https://gamedeveloper.com/design/developing-the-stylish-indie-hit-fighting-game-i-lethal-league-blaze-i-
5. **Gioco d'azione a tempo di musica in cel shading** (2023): fumetto, retini, contorni spessi, onomatopee; il mondo si
   muove sul battito; resa «toon» in 3D a 60 fps. **Lezione:** contorno e ombre a gradini cambiano tutto, e l'interfaccia
   può battere il tempo del gioco. https://80.lv/articles/the-making-of-hi-fi-rush-s-3d-toon-rendering-style
6. **Pista a LED di un marchio sportivo** (Manila, 2017): corri contro il tuo avatar che ripete il tuo giro migliore sui
   muri della pista. **Lezione per l'evento:** lo schermo è il campo, e la sfida con sé stessi si vede da fuori.
   https://www.designboom.com/design/nike-unlimited-stadium-manila-worlds-first-led-running-track-05-08-2017/
7. **Identità visiva delle Olimpiadi di Parigi 2024**: pastelli, art déco, 62 pittogrammi nuovi, un sistema che ogni sede
   declina a modo suo. **Lezione per il white label:** un sistema, non un tema; il pacchetto dell'evento cambia il colore,
   non la grammatica. https://olympics.com/ioc/news/paris-2024-reveals-look-of-games-62-pictograms-ioc
8. **Pittogrammi delle Olimpiadi di Monaco 1972** (Otl Aicher): figure su griglia, angoli a 45° e 90°, si capiscono senza
   leggere. **Lezione per i bambini e per i 4 m.**
   https://www.smithsonianmag.com/innovation/this-graphic-artists-olympic-pictograms-changed-urban-design-forever-180978256/
9. **Party game a eliminazione con personaggi a fagiolo** (2020): sagoma nata da un giocattolo in vinile; semplicissima,
   leggibile da lontano, riconoscibile con qualunque costume; «poco atletici ma ambiziosi». **Lezione:** una sagoma tutta
   nostra che regge 20 vestiti. https://www.ggrecon.com/articles/fall-guys-developers-reveal-what-makes-their-jelly-beans-so-lovable
10. **Installazione per bambini di un collettivo giapponese**: colori un pesce su un foglio, lo scansionano e nuota sulla
    parete insieme a quelli degli altri. **Lezione per l'evento:** il bambino mette qualcosa di suo sullo schermo grande.
    https://futurepark.teamlab.art/en/playinstallations/sketch_aquarium
11. **App per bambini di uno studio svedese**: niente testo, i personaggi fanno da interfaccia, «giocattoli, non giochi».
    **Lezione:** per chi non legge, il personaggio è il pulsante. https://www.macstories.net/linked/characters-as-an-interface/
    · https://gamesbeat.com/how-toca-boca-got-100m-mobile-downloads-by-putting-kids-first/
12. **Un film d'animazione con il fumetto in 3D** (2018): modelli semplici, linee a mano, retini, animazione a passo 2 o 3.
    **Lezione:** lo stile è una somma di scelte, non un filtro; e il passo 2 dà carattere senza costare.
    https://www.cartoonbrew.com/feature-film/if-its-not-broke-break-it-sony-imageworks-renegade-approach-to-spider-man-into-the-spider-verse-167321.html

---

## 4. Vincoli tecnici per i personaggi 3D

### Com'è fatto oggi **[visto nel codice]**

- Il personaggio è **costruito nel codice** con forme semplici di three.js 0.160 (sfere, profili di rivoluzione, cilindri),
  niente modelli esterni. Geometrie e materiali sono condivisi tra tutti gli attori.
- Il motore muove **sei parti con nomi fissi** (`Head`, `Torso`, `Hand_L`, `Hand_R`, `Foot_L`, `Foot_R`) nelle posizioni di
  `PART_BASE`. Animazioni (`player_body_animation.js`, 856 righe), viso (`player_facial_fx.js`, 7 espressioni) e racchetta
  (`racket_kinematics.js`, 1005 righe) leggono quelle parti. Braccia e gambe sono due segmenti ciascuna, calcolati a ogni
  fotogramma (IK a due ossa).
- Per attore: **circa 39 mesh** del corpo (17 nel modello, 22 negli arti) più il viso del motore e fino a 4 pezzi dei
  personaggi del B83. **[contato a mano nel codice]**
- I 20 personaggi del B83 cambiano colori, capelli (10 tagli), copricapo, occhiali, maglia, gonna, calze, racchetta,
  manico e forma (±10 %). La fiera non passa mai di lì.
- Numeri del B83 (scena di gioco a 1280 × 720, WebGL in software): **137-207 chiamate di disegno**, circa 210-227 mila
  triangoli; del solo ambiente all'aperto 179.652 triangoli, di cui **99.864 il pubblico** (B80).

### Costo basso (ore o un giorno, stesso modo di costruire)

| Che cosa | Come | Nota |
|---|---|---|
| **Testa non sferica** | Profilo di rivoluzione (uovo, pera, fagiolo, cilindro smussato) o scala diversa del gruppo `Head` | Lo scheletro non cambia. Con una forma molto diversa il viso va rimesso a posto (vedi «medio») |
| **Proporzioni del disegno** | Testa più piccola (4,5-5 teste) o più grande; spalle larghe e vita stretta cambiando i punti del profilo del busto; mani e scarpe grandi | Senza spostare `PART_BASE`: animazioni e racchetta restano giuste |
| **Occhi con sclera e pupilla** | In `restyleFace` la sclera oggi è schiacciata (0,54 × 0,7): rimetterla grande, pupilla più piccola, riflesso; distanza tra gli occhi nel gruppo dell'occhio | Pochi numeri. Sopracciglia: già tre spessori |
| **Capelli, copricapi, vestiti** | Nuove geometrie fuse (punte, blocchi, ciuffo a fiamma; magliette larghe, numeri sulla schiena come pezzo) | Come il B83: 600-7.500 triangoli per taglio |
| **Colori** | Costanti: `COLORI_APERTO`, `CARNAGIONI`, `ASPETTO_BASE`, `CHARACTER_LOOKS` | Tenere le carnagioni varie; togliere le guance a dischetto |
| **Ombre a gradini** | `MeshToonMaterial` con una rampa di 3 texel (filtro `NearestFilter`), o i gradini nello shader di `toyMaterial` | Costa meno del materiale fisico di oggi. Attenzione alla resa dei toni ACES del renderer (`game_engine.js:319`): spegne i colori piatti, quindi `toneMapped: false` sui materiali nuovi o una resa diversa nel generico **[dedotto]** |
| **Contorno «inchiostro»** | Mesh rovesciata (`BackSide`), spinta lungo le normali nel vertex shader, colore scuro (non nero puro) | **Una chiamata in più per ogni mesh contornata.** Tutto il corpo = circa +39 per attore. Solo 8-10 pezzi grandi (testa, capelli, busto, pantaloncini o gonna, cosce, braccia, scarpe) = circa +10 per attore, +20-40 per scena (+10-20 %). Gli arti sono cilindri aperti: il contorno va provato lì |
| **Pubblico** | Una geometria nuova per il generico in `natpf_campo_aperto.js` (sagome piatte a cartoncino, figure-pittogramma, teste non sferiche) | **Non toccare** `site/js/tennis/arena.js`: disegna anche la fiera. Sagome piatte = molti meno triangoli |

### Costo medio (giorni)

- **Viso su una testa non ellissoidale**: la toppa del viso, gli occhi, le sopracciglia, la bocca e le guance sono pensati
  per una testa quasi sferica (`restyleFace`, `conformalPatchMesh`); con un uovo o un fagiolo vanno rimessi a posto per
  tutte e 7 le espressioni.
- **Ritratti SVG** (`natpf_portrait.js`, 233 righe) da ridisegnare nello stile nuovo. I ritratti della card invece si
  fotografano dal 3D e cambiano da soli.
- **Braccia «a tubo di gomma»** curve, o mani con le dita: più segmenti o una curva per braccio.
- **Animazione a passo 2** solo per esultanze, entrate e card (`natpf_card_moves.js`). In partita no: il tempo della palla
  e del colpo deve restare fluido.
- **Forme fuori da `LIMITI_FORMA`**: da rifare le prove del B83 (mano sul manico, IK, racchetta, «solo l'aspetto»).

### Costo troppo alto (settimane; sconsigliato)

- **Modelli scolpiti esterni** per 20 personaggi. Le due mascotte del B29 pesano 320-330 KB ciascuna e hanno chiesto un rig
  a parte (`natpf_mascot_rig.js`, 756 righe), un viso e mosse della card. Venti modelli = circa 6 MB e lo stesso lavoro
  venti volte. **[dedotto]**
- **Un rig con ossa** al posto delle sei parti: animazioni, racchetta, prove della posa e dei colpi da rifare.
- **Spostare `PART_BASE`** (dove stanno testa, mani e piedi): tocca rig, racchetta e dimostrazioni dei colpi, che devono
  corrispondere al riconoscimento vero.
- **Effetti a schermo intero** (contorni con una passata di profondità e normali, retino in post): un'altra passata per
  ogni fotogramma. Su Android da evitare, o da misurare prima.

### Prestazioni e peso

- **Android:** niente `backdrop-filter` sopra la scena (B9: da 59 a 27 fps). Contorno e gradini sono la parte che costa:
  si misurano su un telefono Android vero prima di scegliere. **[non provato]** Qui WebGL gira in software: i millisecondi
  valgono solo come confronto prima/dopo.
- **Cancello proposto:** chiamate di disegno al più +15 % rispetto a oggi (come nel B83), triangoli al più uguali (il
  pubblico nuovo deve farli scendere), nessuna texture nuova oltre la rampa di 3 texel.
- **Peso:** tutto nel codice = 0 KB di file. Zip web sotto 25 MB. Un carattere display nuovo solo con licenza OFL, un
  peso, sottoinsieme latino (di solito 15-40 KB in woff2 **[dedotto, da verificare sul file]**); oggi i caratteri sono
  180 KB.
- **Due edizioni:** ogni cambio passa da una voce del pacchetto (`edizioni/*.js`); in `torino-2026` l'inquadratura ferma
  resta identica (impronta sha256, come B80 e B83).

---

## 5. Regole per tutte e tre le proposte

- Testi dell'interfaccia in **italiano**, frasi brevi; **voce del gioco solo in inglese**, cartoon.
- Caratteri e risorse **locali** (l'installer va offline). Niente asset pesanti; niente clip video per i gesti
  (28/10): animazione 3D verificata e foto.
- CSS con `cqw`/`cqh` e `@container natpf`, niente `vw`/`vh`/`@media`; JS con `viewport()` di `natpf_screen.js`.
- Leggibile da 2-4 m, su ledwall e a 1024 × 600: niente da leggere sotto 2,6 cqh, comandi almeno 6 cqh, contrasto 4,5:1
  anche sopra la scena (`taste/regole-gioco.md` §4).
- **Il QR resta su fondo bianco.**
- Niente vetro sfocato sopra la scena; pannelli opachi.
- Le dimostrazioni dei colpi devono corrispondere agli algoritmi veri di riconoscimento.
- Struttura già decisa (25/11): campo base prima del campo, poi in campo una volta sola; comandi dal telefono; memoria di
  chi torna; a casa conduce il telefono, all'evento l'operatore.
- Il volto del prodotto è il **telefono-racchetta** (D17, risposta consigliata alla Q5, da confermare): deve vedersi nella
  prima schermata di ogni proposta.
- Nei prompt per le immagini: «il gioco di riferimento» non si nomina; si descrive che cosa **non** fare con i tratti T1-T11.

---

## 6. Tre angoli dirompenti, uno per direttore

Diversi tra loro per natura: il primo è **un materiale** (la carta stampata), il secondo **un tempo** (la diretta), il terzo
**uno spazio** (i segnali nel campo).

### A · «Figurine»

**Idea.** Tutto è carta stampata: figurine, adesivi, nastro, retino a due colori. Ogni giocatore è una figurina che si
stacca dall'album ed entra in campo; la partita finita diventa una figurina nuova da attaccare. L'energia di Arcade pop,
con un oggetto vero dietro (l'album di figurine, una tradizione italiana).

- **Personaggi:** 4,5 teste; testa a fagiolo o a uovo, non sfera; occhi grandi con la sclera e la palpebra disegnata;
  contorno d'inchiostro spesso e ombre a due toni; capelli a blocchi grafici; scarpe enormi. Bordo bianco «da adesivo»
  nei ritratti.
- **Interfaccia:** dove = carte che entrano dai bordi e si attaccano alla scena; forma = figurina, adesivo con il labbro;
  movimento = si stacca, si gira, si attacca (passo 2); voce = l'annunciatore legge il nome come una figurina rara.
- **Evento:** la fila di chi gioca dopo è una fila di figurine sullo schermo grande; il bambino colora la sua (rif. 10).
- **Casa:** l'album della famiglia sul telefono; il personaggio vive sulla carta che hai in mano.
- **Da Arcade pop:** magenta, ciano, lime, il labbro, la doppia stampa sfalsata. **Rischio:** troppi oggetti sullo
  schermo; tenere un pieno per vista.

### B · «Telecronaca a fumetti»

**Idea.** La partita è una diretta TV disegnata: grafica da telecronaca, replay del punto in vignette con le onomatopee,
un annunciatore cartoon che parla (in inglese) e poche parole italiane enormi. Lo schermo è un canale da guardare, non un
menu da usare.

- **Personaggi:** atletici e caricaturali, 5 teste; spalle larghe, vita stretta, braccia lunghe; sopracciglia e bocche
  espressive che gridano; contorno e retino nelle ombre; esultanze a passo 2.
- **Interfaccia:** dove = sottopancia, tabellone della diretta, replay tra i punti; forma = grafica TV con i bordi a
  fumetto; movimento = taglio sul colpo, rallenty sul punto, ritmo del commento; voce = l'annunciatore è il narratore e
  spiega il **perché** del punto (D1).
- **Evento:** il ledwall diventa il canale per chi guarda in fila; «il colpo più forte di oggi» in replay.
- **Casa:** una diretta per la famiglia sul divano; il telefono è il telecomando della regia (pausa, rivincita).
- **Da Azzurro:** la calma della diretta sportiva italiana, il tricolore come filo del sottopancia, l'oro per la vittoria.
  **Rischio:** il campo dentro il blu (T8): cambiare il fuori campo in un colore caldo.

### C · «Pittogrammi»

**Idea.** Un sistema di segnali sportivi che vive nel campo: frecce, zone colorate, numeri giganti, pittogrammi al posto
delle parole. I personaggi sono pittogrammi vivi, fatti di forme geometriche e colori pieni. Si capisce da 4 m e senza
leggere, anche a sei anni.

- **Personaggi:** 6 teste; testa piccola a capsula o a cubo smussato, viso minimo (due tratti per gli occhi); corpo di
  capsule e coni; colori pieni per squadra; niente plastica lucida, ombre piatte.
- **Interfaccia:** dove = sul campo e sui muri (zone che si accendono dove cade la palla, il servizio indicato a terra);
  forma = cartello, pittogramma, numero; movimento = secco, a scatti di 45°; voce = poche parole e suoni chiari.
- **Evento:** si spiega da solo ai bambini e a chi passa; il pacchetto dell'evento cambia i colori del sistema, non la
  grammatica (rif. 7).
- **Casa:** sul telefono lo stesso pittogramma del colpo appena fatto; calma e pulizia sul televisore.
- **Da Azzurro:** azzurro pieno e tricolore come segnale; **da Arcade pop:** un colore per compito. **Rischio:** freddezza;
  serve la voce e un'esultanza che rompa la geometria.

### Che cosa consegna ogni direttore

1. **Tavola dei personaggi:** tre personaggi (un adulto, un bambino, una persona anziana) davanti, dietro e di tre
   quarti; la **prova della sagoma** accanto a quella di oggi; una fila di dieci spettatori.
2. **Quattro schermate** a 1280 × 720 (più 1024 × 600): campo base, partita con il perché del punto, fine partita,
   pagina del telefono (390 × 844). Due varianti dove cambia qualcosa: **evento** e **casa**.
3. **Prove TasteSkill:** «copri il marchio», «volto» (dov'è il telefono-racchetta), schermata ridotta a un quarto (4 m).
4. **Costo** secondo il §4: che cosa è basso, medio, alto; chiamate di disegno stimate.

---

## 7. Che cosa ho provato e che cosa no

- **Provato:** guardate le schermate di oggi (generico e fiera), di Arcade pop e di Azzurro; letto il codice dei
  personaggi, del viso, del pubblico e del campo; contati con Node fasce, visiere e vestiti bianchi dei 20 personaggi;
  ritagliate le prove in `brief-img/`; dodici riferimenti dalla ricerca in rete (riassunti, non pagine intere).
- **Non provato:** nessuna schermata nuova e nessun browser aperto in questo passo; nessuna misura di prestazioni
  (contorno e gradini da misurare su Android vero); nessun confronto con schermate del gioco di riferimento (non ne ho:
  i tratti vengono dalla descrizione del compito e dal mio ricordo); peso dei caratteri OFL da verificare sul file.
