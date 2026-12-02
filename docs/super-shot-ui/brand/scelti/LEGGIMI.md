# Super Shot · loghi scelti, affinati (02/12/2026, notte)

L'utente ha scelto Traiettoria («mi gasa abbastanza»), Bolla e Divisa tra i dieci di `../dieci/`. Qui le varianti.
Colori del gioco: blu notte #10131A, lime #C8F031, bianco. Lettere tutte in tracciati, nessun `<text>` né carattere
incorporato. Nel menu il logo prende solo il posto dello stemma in alto a sinistra: il resto della schermata approvata
non è toccato.

Artifact di tipo Design, privato: https://claude.ai/artifact/J91b6TxrsZQH22mXopmk8Y

- `#artboard-Main`: le tre consigliate (menu a grandezza vera, positivo e negativo, icona a 256, 32 e 16 px);
  `#artboard-Menu-1`, `#artboard-Menu-2`, `#artboard-Menu-3`: le tre nel menu intero 1280 × 720.
- `#artboard-T-Spessori`, `#artboard-T-Nome`, `#artboard-T-Volo` (animazione, con «Rivedi il volo»).
- `#artboard-Abbinamenti`, `#artboard-Bolla-Divisa`, `#artboard-NelMenu` (tutte e 14 nel menu, al pixel).

## Le proposte

Ogni proposta ha tre file, `-pos` (bianco), `-neg` (blu notte), `-lime`, più `menu/<id>-menu.svg` (con la piastra).

| Id | Cosa è | Icona |
|---|---|---|
| T1 filo | Traiettoria, tratto 12: solo grandi formati | `icona-traiettoria-filo` |
| T2 medio | tratto 24, regge da 48 px | `icona-traiettoria-medio` |
| T3 pieno | tratto 38, il peso per logo, nome e abbinamenti | `icona-traiettoria-pieno` |
| T4 corto | volo più stretto, tratto 34: la forma per l'icona | `icona-traiettoria-corto` (+ `-lime`, + `-16` disegnata sulla griglia di 16 px) |
| N1 super shot | segno pieno + «super shot» piccolo sotto (Lexend 500) | corto |
| N2 shot | segno pieno + «shot» sulla riga del rimbalzo (Lexend 700) | corto |
| A1 / A2 | segno + SUPERSHOT di Divisa, affiancati / sovrapposti | corto |
| A3 / A4 | segno + etichetta «super shot» di Bolla, affiancati / sovrapposti | corto |
| B1 bolla piatta | SHOT pieno, «super» in un'etichetta diritta; senza contorno né rotazione | `icona-bolla` |
| B2 bolla in riga | etichetta e SHOT sulla stessa riga | `icona-bolla` |
| D1 divisa netta | SUPERSHOT corsivo largo senza linguetta; su blu notte SHOT è lime | `icona-divisa` |
| D2 divisa due righe | SUPER sopra SHOT con una banda inclinata | `icona-divisa` |

**Consigliate**: 1) N1 Traiettoria + super shot; 2) A1 Traiettoria + Divisa affiancati; 3) B1 Bolla piatta.
Le prime due hanno la stessa icona (Traiettoria corta).

Animazione per la schermata d'avvio: `animazione/traiettoria-volo.svg` (e `-pos`), solo CSS dentro l'SVG: la linea si
disegna con `stroke-dashoffset` (0,15–1,05 s), una pallina corre in punta con `offset-path`, la palla lime arriva con un
piccolo rimbalzo di scala (1,02 s), poi compare il nome (1,25 s). Con `prefers-reduced-motion` il logo è fermo e completo.

Nel menu (foto 1280 × 720): piastra a `left: 64px`, `top: 41px` (le piastre basse 52 e 44 px a 43 e 47, centrate sulla
riga dei pulsanti alti 56); altezze in `#artboard-NelMenu`.

`sorgente/`: lo script Python che rigenera tutto (`scelti.py`, con `forme.py` del giro «dieci»): fontTools e HarfBuzz;
i percorsi dei caratteri puntano ai pacchetti Fontsource 5.3.0 scaricati in una cartella temporanea e vanno adattati.

## Caratteri e licenze

| Carattere | Dove | Licenza |
|---|---|---|
| Lexend 500 e 700 | nome di N1, N2 e dell'animazione | SIL OFL 1.1, `OFL-lexend.txt` |
| Archivo variabile corsivo, larghezza 125, pesi 300 e 900 | Divisa, A1, A2, icona Divisa | SIL OFL 1.1, `OFL-archivo.txt` |
| Baloo 2, 800 e 700 | Bolla, A3, A4, icona Bolla | SIL OFL 1.1, `OFL-baloo-2.txt` |

Traiettoria e le icone T non usano caratteri. Pacchetti npm Fontsource 5.3.0.

## Cosa non è verificato

- **Le tavole nel visualizzatore di claude.ai**: non aperte né fotografate. Gli SVG, le prove nel menu e l'animazione
  sono stati invece aperti in Chromium in locale e guardati (fotogrammi a 0,35, 0,6, 0,9, 1,15 e 1,9 s).
- **L'animazione dentro la tavola** (SVG in linea con il CSS nella tavola e il pulsante «Rivedi»): non provata nel
  visualizzatore. `offset-path` sugli elementi SVG è provato solo in Chromium; Safari e Firefox non provati (dove manca,
  la pallina in punta non compare e il resto funziona).
- **Icone su Windows vero** (barra delle applicazioni, `.ico` a 16–256 px): viste solo ridotte dal browser, anche
  ingrandite al pixel. A 32 px reggono pieno, corto, Bolla e Divisa; il filo no. A 16 px la Traiettoria si legge solo
  nella versione disegnata sulla griglia (`icona-traiettoria-16.svg`), che ha un volo più alto della forma corta.
- Contrasti non misurati su TV o ledwall; la lettura da 3 m. La palla lime su bianco ha bisogno del bordo scuro.
- La piastra dietro il logo nel menu (blu notte o bianca, angoli di 4 px) è una scelta di tavola: il logo non è montato
  nel codice del gioco. La foto del menu senza stemma è quella dei giri precedenti (sfondo rifatto, può differire di un
  istante).
- Nessuna ricerca di marchi registrati simili: va fatta prima di adottarne uno.
