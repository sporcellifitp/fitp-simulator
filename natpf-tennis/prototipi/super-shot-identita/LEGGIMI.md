# Super Shot · dieci direzioni del menu principale (prototipi)

Cartella isolata: non tocca il gioco né la fiera. Si apre con un server qualunque dalla cartella `natpf-tennis/prototipi/`
(serve anche `../super-shot-ui/media/` con i modelli dei personaggi):

```bash
cd natpf-tennis/prototipi && python3 -m http.server 8770
```

poi `http://127.0.0.1:8770/super-shot-identita/` (galleria) oppure `#a` … `#j` (una direzione dal vivo). Con `?foto` la TV
è a scala 1 (per gli scatti della galleria).

## File

- `index.html` pagina di confronto (barra, galleria, TV virtuale 1920 × 1080, descrizione, scheda di stile).
- `guscio.js` carica le direzioni, il puntatore con calamita (mouse o frecce + Invio), la scheda e il telefono.
- `scena.js` scena 3D comune: personaggi veri con pose sulle ossa, campo, studio, luci, ombre, materiale «toon».
- `icone.js` icone disegnate in tre famiglie (`linea`, `pieno`, `duo`).
- `d/<lettera>.js` una direzione per file (contratto in testa a `guscio.js`; esempio completo: `d/a.js`).
- `galleria/<lettera>.jpg` scatti per la galleria.

## Regole per chi costruisce una direzione

- Tutto in coordinate della TV 1920 × 1080 (px). Area sicura: 96 px ai lati, 54 px sopra e sotto.
- Leggibilità da 3 m: voce principale (GIOCA) ≥ 120 px, voci ≥ 56 px, voci secondarie ≥ 40 px, etichette e indicazioni
  ≥ 24 px; bersagli alti almeno 84 px. Contrasto alto. Niente testo sopra immagini confuse.
- Voci (testi fissi, niente sottotitoli promozionali): GIOCA («Contro il computer»), IN DUE QUI, SFIDA UN AMICO,
  ALLENAMENTO, MINIGIOCHI, SPOGLIATOIO, CLASSIFICHE, OPZIONI. Stato: «Telefono collegato». Indicazioni facoltative:
  «Punta e tocca per scegliere», «Tieni premuto per ricentrare». Dati di esempio ammessi, se servono alla composizione:
  nome del personaggio (AURA, FULMINE…), ultima partita (AURA 2 · BLU 1), record di oggi 121 km/h, «Hai un codice? Entra
  nella sfida», Minigiochi: Bersagli, Precisione, Combo. Nient'altro inventato (niente valute, negozi, pass, livelli XP).
- Ogni bersaglio ha `data-t` e `data-voce`; il primo fuoco è `data-primo` (di solito GIOCA). Stato `.fuoco` ben visibile
  anche senza colore (forma, spostamento, spessore). `.premuto` per il clic.
- CSS: tutte le regole iniziano con `.dir-<lettera>`; i colori come variabili su `.dir-<lettera>{...}` (valgono anche
  nella scheda). Font solo da Google Fonts (campo `font`).
- Animazioni d'entrata: usare `clip-path` o `opacity` da sola; **non** animare insieme `transform` e `opacity` su elementi
  con fondo pieno (nel disegno software lasciano un «fantasma» rettangolare). Sotto `#tv.dir-x.ridotto` niente animazioni.
- Nessuna immagine esterna: loghi, icone e decorazioni in SVG o CSS. Nessuna libreria in più.
- Niente neon, bagliori, vetro smerigliato, ologrammi, metallo; niente arrotondamenti da giocattolo; niente grammatica del
  duello (VS, «V» centrale, statistiche contrapposte).
- Scena (`scena` in `scena.js`): personaggi `aura, bicolore, blu, codini, fulmine, gamer, lavanda, perline, ricciolo,
  skater, treccine`; stati `idle, pronto, eroe, palleggio, saluto, esulta`; `materiale: 'vero' | 'toon' | {sagoma}`;
  `ambiente: 'campo' | 'studio' | 'nessuno'` + `extra(THREE, ctx)` per oggetti propri (leggeri: niente modelli esterni,
  poche centinaia di triangoli); `sfondo: null` per vedere il fondo CSS dietro il canvas. API a runtime (in `avvio` o
  `alFuoco(el, {sc, tv})`): `sc.camera(posa, ms)`, `sc.sposta(i, x, z, ms, ry)`, `sc.cambia(i, id)`, `sc.stato(i, st)`,
  `sc.proietta(x, y, z)`.
- Verifica: `node <scratchpad>/tools/id-galleria.mjs <lettera> <cartella> 3000` produce `<lettera>.png` (TV a scala 1) e
  `<lettera>-scheda.png`, e stampa gli errori della console (il 404 di una lettera mancante è normale).
