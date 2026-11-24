# B80 · Campo all'aperto del gioco generico «Tennis Simulator»

Richiesta dell'utente (23/11/2026): «Tennis simulator deve avere un campo diverso, più bello, magari all'aperto e
vivace, in spazi generici, magari turchese».

Ramo locale `b80-campo-aperto`, da `natpf-simulator` @ `cb0b539`. Non pubblicato, versione non cambiata, documenti vivi
non toccati (le righe da aggiungere sono in fondo). Prodotto: **solo il generico**; la fiera (pacchetto `torino-2026`)
resta nel palazzetto di sempre, identica.

## 1. Che cosa è stato fatto

**L'ambiente lo sceglie il pacchetto dell'edizione.** Voce nuova `arena.ambiente` in `edizioni/*.js`: `'aperto'` nel
generico, `'palazzetto'` nella fiera; si legge con `ambienteArena()` (`natpf_edition.js`). In `natpf_arena.js` la tabella
`AMBIENTI` dice per ogni ambiente le luci (partita e allenamento), il rinforzo per i personaggi, il riquadro delle ombre
del sole e chi lo costruisce: `installNatpfArena` prende tutto di lì, senza `if` sull'edizione. Un nome sconosciuto o
mancante vale il palazzetto. Con `?edizione=torino-2026` la stessa copia torna nel palazzetto (prova F di
`natpf-generico.mjs`).

**Il campo all'aperto** (`natpf-tennis/src/natpf/natpf_campo_aperto.js`, 42 KB di sorgente, nessun file nuovo):

- **campo turchese** (`#067d8e`, a schermo circa `#0090a8`) dentro un **fuori campo blu** (`#093f7a`), righe bianche,
  rete con il nastro bianco, pali bianchi; stesse misure del palazzetto (stesse costanti: 23,77 × 10,97 m, fuori campo
  fino al muro a ±12,2 × ±21 m);
- **cielo di giorno** fatto su una tela (azzurro pieno in alto, chiaro solo sull'orizzonte), **sole** nella direzione da
  cui arrivano le ombre, **nuvole** a batuffoli, filare di alberi lontani, prato a fasce;
- **telo scuro** alto 4,4 m dietro le due righe di fondo, con dietro una parete di **cipressi** alta 11–14 m: è lo sfondo
  della palla in prima persona (lì niente pubblico e niente scritte chiare; il nome del gioco sta in cima al telo e ai
  lati del muro, non dietro il singolare);
- due **tribune basse scoperte** sui lati lunghi (6 file, 696 sedili colorati a settori, circa 660 persone con le maglie
  corallo, gialle, bianche, turchesi, rosa…) con lo stesso shader del pubblico del palazzetto (braccia alzate e salti col
  tifo, telefoni e bandierine);
- sedia dell'arbitro e panchine sotto gli **ombrelloni** a spicchi, sei raccattapalle in corallo, **tabellone** con
  «PUNTI» e «KM/H» (stesse chiamate `setScore`/`setSpeed` di sempre), fioriere con i fiori;
- **siepi, alberi a chioma tonda, palme**; tavolini con gli ombrelloni nei quattro angoli; **bandierine** a festone
  tutt'attorno (le punte si muovono appena, nello shader); stendardi e **cartelloni «TENNIS SIMULATOR»** corallo e
  turchese: sono le tele di `natpf_arena_generica.js` (`disegnaGrafica` ora accetta i colori; di base restano quelli blu);
- nessun logo di terzi, nessun luogo o evento vero, nessun file dell'arena dell'evento richiesto alla rete (prima il
  generico scaricava comunque le 10 immagini di `site/assets/arena/`, 850 KB).

**Luci**: quelle del sole del motore base, per cui sono pensati i personaggi (emisfero 1,22, sole 2,55 da
`[18, 26, 10]`, 52° sull'orizzonte, di lato rispetto al campo); ombre vere di giocatori, palla, rete, muro, telo, sedia,
panchine, ombrelloni e raccattapalle; macchie finte sotto alberi e palme. L'allenamento è lo stesso campo senza pubblico.

**Che cosa non cambia**: misure del campo, fisica, telecamere, gioco, interfaccia. Il file nuovo costruisce solo oggetti
della scena. Tra il campo e la camera della partita (fino a z 25,3 m, da 7,8 m in su) non c'è niente di più alto di
5,8 m, e il telo sta dietro la camera (lo controlla una prova).

**Interfaccia sullo sfondo chiaro**: guardata nel menu, in campo in terza e in prima persona e nella schermata finale.
Punteggio, suggerimento, barre, pausa e menu hanno già il loro fondo scuro: si leggono bene. **Nessun ritocco al CSS**.

## 2. Schermate (1280 × 720, Chromium, guardate)

| File in `docs/b80/img/` | Che cosa mostra |
|---|---|
| `generico-campo-terza-1280x720.webp` | scambio in terza persona, palla nel cerchio |
| `generico-campo-prima-1280x720.webp` | prima persona, palla contro il telo scuro |
| `generico-campo-prima-palla-alta-1280x720.webp` | prima persona più avanti nello scambio |
| `generico-campo-lato-1280x720.webp` | vista di lato (camera a parte) |
| `generico-campo-panoramica-1280x720.webp` | tutto l'ambiente dall'alto (camera a parte) |
| `generico-menu-1280x720.webp` | menu sopra l'ambiente sfocato |
| `generico-prima-del-b80-palazzetto-1280x720.webp` | com'era il generico prima (palazzetto rivestito) |
| `fiera-prima-1280x720.webp`, `fiera-dopo-1280x720.webp` | la fiera prima e dopo: **lo stesso file**, byte per byte |

## 3. Numeri

Misurati con `tools/e2e/natpf-b80-campo.mjs` (gioco vero con vite, 1280 × 720, uno scambio fermo con la camera di gioco
in terza persona, caso fissato). **WebGL qui è in software** (SwiftShader, niente scheda video): i millisecondi valgono
come confronto prima/dopo, non come valore su un PC o su un telefono.

| Generico | Prima (palazzetto) | Dopo (aperto) |
|---|---|---|
| chiamate di disegno per fotogramma | 310 | **206** |
| triangoli per fotogramma | 1.456.820 | **222.428** |
| ms per fotogramma, mediana di 15 | 1.389 | **477–543** (quattro misure; minimo 430–499 contro 1.227) |
| geometrie / texture in memoria | 230 / 22 | 125 / 16 |

Il solo ambiente (contato con Node): 23 mesh, 179.652 triangoli (di cui 99.864 il pubblico e 16.704 i sedili), 3 mesh
che fanno ombra, 11 tele per 1,7 milioni di pixel in tutto (la più grande è il cielo, 1024 × 512). Il resto delle
chiamate sono i personaggi, la palla e gli effetti del gioco, uguali a prima.

| Fiera | Prima | Dopo |
|---|---|---|
| chiamate / triangoli | 304 / 1.456.156 | 304 / 1.456.156 |
| ms per fotogramma (mediana) | 1.368 | 1.309 |
| impronta dell'inquadratura ferma (sha256 del PNG) | `d0512e8166308359…` | `d0512e8166308359…` |

**Contrasto della palla** (rapporto di luminanza come nelle regole di accessibilità: 1 = uguali, 21 = bianco su nero).
Sui colori scritti nel codice (prova `natpf-campo-aperto-b80.test.mjs`): palla `#d8f23a` sul campo 3,85; sul fuori campo
8,3; sul muro 6,9; sul telo 6,3; sul cielo da 14° in su almeno 3,1; righe bianche sul campo 4,85.
Sui pixel veri, con la palla messa in una griglia di punti (sul campo, a 1, 2,5, 5 e 8 m) e letta con e senza la palla:

| Sfondo dietro la palla | Terza persona (59 punti visti) | Prima persona (57 punti) |
|---|---|---|
| campo turchese | minimo 2,51 · mediana 2,72 | minimo 2,32 · mediana 2,76 |
| fuori campo blu | minimo 6,61 · mediana 7,77 | minimo 5,14 · mediana 6,65 |
| scuro (telo, muro, cipressi, rete) | minimo 8,81 · mediana 9,91 | mediana 10,11 (1,04 dove la palla è dietro la rete) |
| cielo | (non capita) | minimo 2,09 · mediana 2,38 |
| chiaro (righe, nastro della rete, scritte) | circa 1,1 | circa 1,1 |

Mediana di tutti i punti: 7,8 in terza persona, 3,4 in prima.

## 4. Prove

| Prova | Esito |
|---|---|
| Gioco, `npm test` (in fiera per costruzione) | **2045/2045** (2037 + 8 nuove in `natpf-campo-aperto-b80.test.mjs`; nessuna attesa esistente cambiata) |
| Sito e pagina del telefono, `node --test tools/test/*.test.mjs` | **347/347** |
| Server LAN | 15/15 |
| Build fiera `NATPF_EDIZIONE=torino-2026 npm run build` | riuscita, `{"edizione":"torino-2026","nome":"NATPF Simulator"}`, 42.142.639 B |
| Build generica `npm run build` | riuscita, `{"edizione":"generico","nome":"Tennis Simulator"}`, 42.142.134 B |
| Browser, `natpf-generico.mjs` | **41/41** (40 + 1) |
| Browser in fiera, `natpf-menu.mjs` | **75/75** |
| Browser, `natpf-b80-campo.mjs` (generico e fiera, prima e dopo) | 3/3 ogni volta |

Le 8 prove nuove: ambiente per edizione; in fiera si costruisce solo il palazzetto, con luci, nebbia, ombre e luci
d'allenamento scritte a mano con i valori di sempre; nel generico solo l'aperto, con il sole che copre di ombre tutto il
fuori campo; contrasto della palla su campo, fuori campo, muro, telo e cielo, e nuvole mai basse dietro le righe di
fondo; grafiche con i colori nuovi e, senza colori, quelle blu; tabellone in italiano; ambiente leggero (al massimo 26
mesh, meno di 260.000 triangoli, tele piccole, nessun marchio, niente davanti alla camera, pubblico solo sui lati
lunghi); punteggio, velocità, verso delle scritte, pubblico.

**Prova esistente toccata: `tools/e2e/natpf-generico.mjs`, verifica D.** Voleva il palazzetto con ogni superficie
rivestita dalle tele del gioco (B79.8, almeno 30 oggetti, 10 tele `generico:`). Con la richiesta dell'utente il generico
non gioca più lì: ora la D vuole l'ambiente `aperto`, nessuna grafica dell'evento nella scena, nessun file di
`assets/arena/` richiesto alla rete, le tele `aperto:` disegnate e piccole. La terza schermata guarda il panorama invece
del cubo (che non c'è più). La verifica F (la stessa copia con `?edizione=torino-2026` ha tutte le grafiche dell'evento)
è rimasta com'era e passa. Il rivestimento del palazzetto (`vestiArenaGenerica`) resta nel codice con le sue prove: serve
a un pacchetto senza grafiche che scelga il palazzetto.

## 5. Limiti

- **Turchese più scuro di un turchese «da piscina»**: con il turchese chiaro della prima stesura la palla aveva sul campo
  un contrasto di 1,9; scurito, 2,5–2,8. Sul blu e sul telo è molto più alto. Nel palazzetto il campo è blu scuro e la
  palla stacca di più (circa 10): sul turchese la palla si riconosce soprattutto dal colore (giallo su verde-azzurro).
- **Contro il cielo in prima persona** il contrasto è 2,1–2,4: capita solo con la palla molto alta (sopra i cipressi,
  cioè oltre 15° sull'orizzonte). Un cielo ancora più scuro non sarebbe più un cielo di giorno.
- Davanti alle righe bianche, al nastro della rete e alle scritte bianche la palla stacca poco: è così anche in fiera.
- Alberi, palme, tribune e pubblico non fanno ombre vere (solo macchie finte sotto le piante); le nuvole sono dipinte
  sul cielo e stanno ferme.
- La camera della moviola guarda dal lato dell'arbitro: i due ombrelloni delle panchine e quello dell'arbitro entrano in
  basso nell'inquadratura (nel palazzetto lì c'è la sedia alta). Li ho fatti piccoli e verso il muro.
- La build generica porta ancora i file dell'evento (limite già noto del B79); ora però non li scarica.
- Il pubblico e le piante cambiano posto a ogni avvio (come nel palazzetto).

## 6. NON verificato

- **Telefono e Android veri**, PC con scheda video, **Windows**, **ledwall**: qui solo Chromium con WebGL in software a
  1280 × 720. I millisecondi su una scheda video vera non sono stati misurati.
- Schermo diviso (due giocatori sullo stesso schermo), sfida 1v1 tra due computer, allenamento e minigiochi
  nell'ambiente nuovo: non guardati (usano le stesse chiamate dell'arena; `setViewer`, `setCrowd` e il punteggio sono
  provati con Node).
- Formati diversi dal 16:9 (4:3, quadrato, verticale) nell'ambiente nuovo.
- Programma Windows «Tennis Simulator» e zip: non rifatti (versione non cambiata).

## 7. Righe proposte per i documenti vivi

- `docs/TRACCIA_PASSI.md`: «[x] B80 sul ramo `b80-campo-aperto`: nel generico campo all'aperto turchese
  (`natpf_campo_aperto.js`), scelto dal pacchetto (`arena.ambiente`); la fiera resta nel palazzetto, identica. Numeri e
  limiti in `docs/b80/campo-aperto.md`. Da fare: prova su un telefono e su un PC veri.»
- `docs/PROJECT_MEMORY.md`, sezione «Edizioni»: gli ambienti stanno in `AMBIENTI` (`natpf_arena.js`); un ambiente nuovo è
  una voce lì più un costruttore con la forma di `buildArena`; dietro le righe di fondo lo sfondo resta scuro e senza
  scritte chiare (palla in prima persona).
- `CLAUDE.md` (Comandi): numeri delle prove del gioco ~2045.
