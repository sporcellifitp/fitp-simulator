# Super Shot · dieci loghi, quarto giro (02/12/2026, notte)

> **Scelta dell'utente (02/12)**: «Traiettoria mi gasa abbastanza, anche Bolla e Divisa». Si affinano in `../scelti/`.

Dieci versioni con stile e forma del nome diversi, da far scegliere all'utente. Le schermate approvate non sono state
toccate: nelle tavole «nel menu» il logo prende soltanto il posto dello stemma rotondo in alto a sinistra. Niente
telefono, niente stemmi, niente claim. Colori del gioco: blu notte #10131A, lime #C8F031, bianco; un solo accento in
più, l'arancio #FF6B35 di Ottanta.

Artifact di tipo Design, privato: https://claude.ai/artifact/Q7ncPiV2QamvEkH2hNtkob

- Tavola d'insieme (i dieci in griglia, nome e stile in tre parole): `#artboard-Main`
- Tutti e dieci nel menu approvato (miniature): `#artboard-NelMenu`
- Una tavola per versione (logo, negativo, forma compatta, icona a 256 e 32 px): `#artboard-V01-Orbita` … `#artboard-V10-Ottanta`
- Le tre preferite nel menu a grandezza vera: `#artboard-Menu-Quadrato`, `#artboard-Menu-Maglia`, `#artboard-Menu-Orbita`

## Le dieci versioni

1. **Orbita** (geometrico, essenziale, rotondo). Monogramma da solo: una S di due archi uguali, la pallina lime come terminale; nessun carattere.
2. **Quadrato** (tech, minimale, matematico). Monogramma con logotipo: S² («S al quadrato», l'esponente in un quadratino lime) e «super shot» in monospazio su due righe.
3. **Divisa** (sportivo, largo, da abbigliamento). Nome attaccato: SUPER sottile e SHOT nero nello stesso corsivo largo, con una linguetta lime; compatta: la S in una targhetta inclinata.
4. **Autografo** (corsivo, firma, gestuale). Il nome scritto come una firma, sottolineato fino alla pallina lime; compatta: la S della firma.
5. **Maglia** (stencil, atletico, compatto). Lockup: una S alta due righe fa da iniziale a UPER e HOT, come un numero di maglia.
6. **Bolla** (pop, arrotondato, da adesivo). Nome accorciato: SHOT grande in lime con contorno pieno, «super» piccolo in un'etichetta.
7. **Circolo** (serif, classico, da circolo). Monogramma Ss intrecciato (maiuscola e corsiva) con SUPER SHOT spaziato sotto.
8. **Traiettoria** (lineare, monoline, leggero). Simbolo senza lettere: una linea disegna volo, rimbalzo e pallina; il nome piccolo sotto.
9. **Ritaglio** (negativo, positivo, tagliato). Lockup compatto: una piastra tagliata in obliquo dentro la S di SHOT, le lettere cambiano colore sul taglio.
10. **Ottanta** (retrò, anni Ottanta, a righe). «Super» in corsivo arancio sopra SHOT nero corsivo tagliato da due righe.

## File

Per ogni versione `NN-nome-`:

- `logo.svg`: logo principale in positivo, fondo trasparente;
- `negativo.svg`: su blu notte;
- `compatto.svg` e `compatto-negativo.svg`: forma compatta (monogramma o segno);
- `icona.svg`: icona dell'app, quadrato 1024 con angoli di raggio 224, da ridurre a 256, 32 e così via.

Per Orbita la forma compatta coincide con il logo, che è già un monogramma. Lettere convertite in tracciati con
fontTools e HarfBuzz (crenatura del carattere applicata): nessun carattere incorporato, nessun elemento `<text>`.
Le versioni del logo su piastra usate nelle tavole del menu sono solo nell'artifact, non in questa cartella.

## Caratteri e licenze

| Versione | Carattere | Licenza |
|---|---|---|
| Orbita | nessuno (cerchi e archi) | — |
| Quadrato | Space Grotesk 700, Space Mono 400 | SIL OFL 1.1, `OFL-space-grotesk.txt`, `OFL-space-mono.txt` |
| Divisa | Archivo variabile corsivo, larghezza 125, pesi 300 e 900 | SIL OFL 1.1, `OFL-archivo.txt` |
| Autografo | Mr Dafoe | SIL OFL 1.1, `OFL-mr-dafoe.txt` |
| Maglia | Big Shoulders Stencil Display 900 | SIL OFL 1.1, `OFL-big-shoulders-stencil-display.txt` |
| Bolla | Baloo 2, 800 e 700 | SIL OFL 1.1, `OFL-baloo-2.txt` |
| Circolo | Bodoni Moda 700, 500 e corsivo 400 | SIL OFL 1.1, `OFL-bodoni-moda.txt` |
| Traiettoria | Lexend 400 (solo il nome) | SIL OFL 1.1, `OFL-lexend.txt` |
| Ritaglio | Anton | SIL OFL 1.1, `OFL-anton.txt` |
| Ottanta | Kanit 900 corsivo, Yellowtail | SIL OFL 1.1 `OFL-kanit.txt`; Apache 2.0 `APACHE-yellowtail.txt` |

Caratteri presi dai pacchetti npm Fontsource 5.3.0 (`@fontsource/…`, `@fontsource-variable/archivo`). I nomi riservati
dei caratteri (per esempio «Mr Dafoe») non sono usati come nome del logo.

## Cosa non è verificato

- **Le tavole nel visualizzatore di claude.ai**: non aperte né fotografate (regola del tipo Design). Gli SVG e le
  composizioni sul menu sono stati invece aperti in Chromium in locale e guardati, anche a 32 px.
- **Le icone su Windows vero** (barra delle applicazioni, Start, file `.ico` a 16–256 px): viste solo ridotte dal
  browser. A 32 px restano leggibili Orbita, Quadrato (l'esponente diventa un punto lime), Divisa, Maglia, Bolla,
  Ritaglio e Ottanta; Autografo, Circolo e Traiettoria hanno tratti sottili e andrebbero semplificate per 16–32 px.
- Contrasti non misurati su TV o ledwall; la lettura da 3 m.
- La piastra sotto il logo nel menu (blu notte o bianca, angoli di 4 px come i pulsanti) è una scelta di tavola, non
  un'impostazione del gioco: il logo non è montato nel codice.
- La foto del menu senza stemma è quella del giro precedente (`../logo/LEGGIMI.md`): lo sfondo dietro lo stemma è
  rifatto dallo stesso menu del gioco e può differire di un istante (pubblico, bandierine).
- Nessuna ricerca di marchi registrati simili: prima di adottarne uno va fatta.
