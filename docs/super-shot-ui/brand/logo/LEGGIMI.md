# Super Shot · logo e icona, terzo giro (02/12/2026, sera) · SCARTATO

> **Scartato dall'utente (02/12)**: «Non mi piace. Non dovrebbe neanche essere tutto esteso il naming». Poi: «Valutiamo
> tutto, anche monogramma insieme a logotipo. Fai dieci versioni di stili diverse», «sono aperto a tutto». Si prosegue in `../dieci/`.

Solo logotipo, segno, icona dell'app e schermata d'avvio. Le schermate approvate non sono state toccate: nelle tavole
«nel gioco» il logo prende soltanto il posto dello stemma rotondo in alto a sinistra. Niente telefono, niente claim.

Artifact di tipo Design, privato: https://claude.ai/artifact/BdWSyNXpQJgnLH7eTp3rNh

- Confronto delle tre direzioni (positivo, negativo, un colore, icona a 1024, 256, 48 e 32 px): `#artboard-Main`
- Nel gioco: `#artboard-Finale-Gioco`, `#artboard-Rimbalzo-Gioco`, `#artboard-Terra-Gioco`
- Avvio: `#artboard-Finale-Avvio`, `#artboard-Rimbalzo-Avvio`, `#artboard-Terra-Avvio`

## Le tre direzioni

1. **Finale** (sportivo premium). Solo lettere, come il marchio di un torneo: SUPER piccolo e spaziato sopra SHOT grande,
   larghi uguali, divisi da una riga lime. Nel menu sta su una piastra blu notte; icona «SS» con la riga.
2. **Rimbalzo** (giocoso e pop). «super shot» in minuscole tonde che saltano, con un'ombra lime piena. Sulla foto
   diventa un adesivo con il bordo blu notte (`2-rimbalzo-adesivo.svg`); icona: la «s» su lime.
3. **Terra** (classico tennis). Segno: mezzo campo in terra rossa visto dal fondo, la T del servizio e la pallina lime;
   accanto «Super Shot» in un graziato caldo. Nel menu sta su una piastra bianca alta come i pulsanti in alto a destra.

Colori: quelli del gioco (blu notte #10131A, lime #C8F031, bianco); Terra aggiunge solo la terra #C8532B nel segno.

## File

Per ogni direzione `N-nome-positivo.svg`, `-negativo.svg`, `-un-colore.svg`, `-icona-1024.svg`; in più
`2-rimbalzo-adesivo.svg` (la versione per la foto). Sfondo trasparente nei logotipi; le icone sono quadrati 1024 con gli
angoli arrotondati (raggio 224). Lettere convertite in tracciati con fontTools e HarfBuzz (crenatura del carattere
applicata): nessun carattere incorporato.

## Caratteri e licenze

| Direzione | Carattere | Peso e larghezza | Licenza |
|---|---|---|---|
| Finale | Mona Sans (il file variabile del gioco) | 800, larghezza 125; SUPER spaziato 0,16 em | SIL OFL 1.1, `OFL-mona-sans.txt` |
| Rimbalzo | Fredoka (pacchetto Fontsource 5.3.0) | 700 | SIL OFL 1.1, `OFL-fredoka.txt` |
| Terra | Young Serif (pacchetto Fontsource 5.3.0) | 400 (unico peso) | SIL OFL 1.1, `OFL-young-serif.txt` |

I tracciati sono derivati dai caratteri, quindi la licenza resta accanto ai file. Nessun nome riservato usato.

## Immagini delle tavole

- Menu: la foto approvata (`menu-mona.png`, 1280 × 720) con lo stemma tolto. Per togliere lo stemma ho rifatto lo stesso
  menu del gioco (`?menu=stadio`, server di sviluppo locale) nascondendo solo lo stemma, e ho preso da lì tutto lo
  sfondo tranne il giocatore e l'avversario, che vengono dalla foto originale. Pubblico, bandierine e striscioni
  possono avere una posa diversa di un istante. Controllo sui pixel: la striscia in basso e «Hai ricevuto un codice?»
  sono identici; i tre pulsanti in alto a destra differiscono al massimo di 15 livelli su 255, perché la scena dietro
  si muove e traspare appena. Testi, forme e colori dell'interfaccia non cambiano.
- Avvio: lo stesso stadio del gioco a 1920 × 1080 senza interfaccia, sfocato e coperto da blu notte all'84 %.
- Nessuna immagine generata, nessun servizio a pagamento; codice del gioco non modificato.

## Cosa non è verificato

- **Le tavole nel visualizzatore di claude.ai**: non aperte né fotografate (regola del tipo Design). Gli SVG sono stati
  invece aperti in Chromium in locale e guardati, anche a 48 e 32 px.
- **L'icona su Windows vero** (barra delle applicazioni, Start, file `.ico` a 16–256 px) e nello store: vista solo
  ridotta dal browser, senza hinting. A 32 px Finale e Rimbalzo restano leggibili; in Terra le righe del campo sono
  sottili (circa 1,7 px): se si sceglie Terra va provata, e forse serve una versione semplificata per 16–32 px.
- Contrasti non misurati su una TV; la lettura da 3 m.
- I caratteri Fredoka e Young Serif non sono nel gioco: servono solo se si vuole scrivere altro con lo stesso stile
  (i logotipi sono già in tracciati).
- Il logo nella schermata d'avvio dentro il programma Windows: non montato, è solo una tavola.
