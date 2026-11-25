# B84 · Proposte di nuovo design per Tennis Simulator (solo proposte)

Richiesta dell'utente del 24/11/2026: «proporre nuove versioni con un design rimodernato, ottimizzato e nuovo
dell'attuale versione, anche con nuovi colori». Prodotto: **ONLINE / generico** (Tennis Simulator). La fiera resta
com'è. **Niente è nel codice del gioco**: qui ci sono le proposte, pronte da portare quando l'utente sceglie.

## Contenuto della cartella

| File | Cosa è |
|---|---|
| `proposte/<id>.css` | le sei proposte, ognuna un foglio che vale solo sotto `:root[data-edizione="generico"]` (iniettato in fondo alla pagina) |
| `ponte.css` | livello unico di token `--tn-*` (23 scelte) collegato ai tre gruppi di oggi (`natpf-ui.css`, `--lb-*`, `--hud-*`) e a 96 colori scritti a mano; con i valori di oggi dà la stessa interfaccia (579 elementi in 8 stati: nessuna differenza oltre 2/255) |
| `mappa.md` | mappa dei colori e della specificità: cosa si ricolora con il CSS, cosa solo con `!important`, cosa solo nel JS |
| `critica.md` | critica dell'interfaccia di oggi: 18 problemi e 12 opportunità, con misure e contrasti |
| `vetrina.mjs` | strumento delle schermate (9 pagine nel gioco vero, edizione generica, CSS iniettato con `--css`) |

## Come è stato fatto

Lavoro a più agenti: analisi (mappa, critica) → sei proposte → giuria di tre (leggibilità, estetica, fattibilità)
→ rifinitura di tutte con le note della giuria → verifica avversaria di ognuna → correzione. Le correzioni dell'ultimo
giro le hanno controllate gli autori sulle schermate rifatte; un secondo revisore va fatto quando la scelta entra nel codice.
Le schermate finali sono nella pagina di confronto mostrata all'utente il 25/11 (non nel repository).

## Esito

Voti della giuria (sul primo giro):

| Proposta | Leggibilità | Estetica | Fattibilità | Media |
|---|---|---|---|---|
| Broadcast (nero, ciano, diretta TV, niente corsivi) | 7 | 7 | 8 | **7,3** |
| Notturna 2.0 (grafite, giallo palla, corallo) | 8 | 6,5 | 7 | 7,2 |
| Arcade pop (viola, magenta, ciano, lime) | 7,5 | 7,5 | 6 | 7,0 |
| Azzurro (azzurro su blu notte, tricolore nei dettagli) | 6,5 | 6 | 7,5 | 6,7 |
| Terra rossa (bruno, sabbia, mattone, turchese) | 6 | 7 | 6,5 | 6,5 |
| Club (bacheca verde bosco, cartellini crema, oro) | 4,5 | 5,5 | 4 | 4,7 |

Consiglio dato all'utente: **Broadcast**; alternative Arcade pop (più giocosa) e Notturna 2.0 (cambia il meno possibile).

Difetti comuni ereditati da oggi, da sistemare con qualunque scelta: didascalie del disegno della presa a 11-13 px
(testo SVG di `grip-art.js`), passo corrente non segnato nella striscia del telefono, banner in campo «PARTITA TUA!»
sempre verde, ultima riga delle Opzioni sotto la sfumatura.

## Come si porta nel codice (quando l'utente sceglie)

1. `ponte.css` nel gioco, caricato per ultimo, solo per il generico; prova che la fiera resta identica.
2. Il foglio della proposta scelta come tema del generico (stesso prefisso, niente `vw/vh/@media`).
3. Tre ritocchi nel JS per i colori scritti a mano: sfondo dell'animazione dei gesti (`natpf_gesture_demo.js`, costante
   `BG`), freccia della presa (`site/js/tennis/grip-art.js`, `C.accent`), colori della scritta «Colpisci» (`CUE_COLORS`).
4. Revisore indipendente, prove complete, confronto delle schermate della fiera con oggi, versione nuova e pacchetti.

Non cambia con lo stile: scena 3D (campo, tribune, cartelloni), QR su fondo bianco, ritratti e foto della guida.
Non provato: Windows, telefono vero, ledwall, GPU vera; schermo diviso e sfida in rete con il nuovo stile.
Segnalato dall'analisi e da controllare: nella guida del generico, sullo sfondo sfocato della scena di allenamento, si
legge «TORINO» (grafica dell'evento nell'arena dell'allenamento).
