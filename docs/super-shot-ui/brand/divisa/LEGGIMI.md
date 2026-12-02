# Super Shot · Divisa rifinita e sei icone (02/12/2026, notte)

L'utente: «Divisa netta e su due righe sono le migliori, ma va rivista l'icona, è troppo debole». Qui D1 e D2 rifiniti e
sei icone nuove della stessa famiglia. Lettere tutte in tracciati, niente `<text>` né caratteri incorporati.
Colori del gioco: blu notte #10131A, lime #C8F031, bianco.

Artifact di tipo Design, privato: https://claude.ai/artifact/GktJEr1SXxCjLQPibfNLko
(`#artboard-Main` tavola finale nel menu con le due icone consigliate; `#artboard-Divisa` prima e dopo;
`#artboard-Confronto` le sei a confronto; `#artboard-I1` … `#artboard-I6` una scheda per icona).

## File

- `D1-divisa-netta-{pos,neg,lime}.svg`, `D2-divisa-due-righe-{pos,neg,lime}.svg`.
- `menu/D1-…-menu-{neg,pos}.svg` (piastra alta 56 px a schermo), `menu/D2-…-menu-{neg,pos}.svg` (96 px).
  Nel menu 1280 × 720: `left: 64px; top: 41px`, cioè allineate in alto ai pulsanti.
- `icone/<id>-{1024,256,48,32,16}.svg`: le 6 icone. Il file a 16 è disegnato sulla griglia di 16 px per tutte tranne I4.
- `anteprime/<id>-{16,32,48}.png`: le stesse rese da Chromium alla grandezza vera (per controllare i pixel).
- `sorgente/divisa.py` rigenera tutto: `python3 divisa.py <uscita> <cartella dei pacchetti Fontsource 5.3.0>`;
  usa `forme.py` di `../scelti/sorgente/`. `sorgente/indice.json`: proporzioni e parametri trovati per i 16 px.

## Cosa è cambiato

- **D1**: SUPER da peso 300 a 340 (a 56 px i tratti chiari non si spezzano); SUPER +2,2 % di spaziatura, SHOT −1,2 %;
  R e S unite sugli avanzamenti del carattere più 1 % di em.
- **D2**: SHOT ingrandito alla larghezza esatta di SUPER (blocco giustificato); riga sotto e banda a 10°, l'inclinazione
  vera del corsivo di Archivo (prima 12°); banda spessa quanto l'asta di SHOT, dalla cima di SUPER alla base di SHOT;
  interlinea 0,20 dell'altezza delle maiuscole.

## Le icone

Tutte Archivo corsivo nero largo (peso 900, larghezza 125), al massimo due colori fondo compreso.

| Id | Cosa è | A 16 px |
|---|---|---|
| I1 S piena | S lime su blu notte, riempie il quadrato | regge |
| I2 S tagliata | quadrato diviso a 10° blu notte / lime, la S cambia colore sul taglio | debole (quadretti) |
| I3 Due S | due S tonde sovrapposte, filo lime tra le due, su lime | al limite |
| I4 SHOT corto | SH sopra OT, blu notte su lime | non regge, da 32 px |
| I5 Banda e S | banda di D2 che esce dal quadrato + S, lime su blu notte | regge come «/S» |
| I6 Lime pieno | S blu notte su lime, con aria (l'icona di oggi rifatta: S dal 60 al 74 %) | la più leggibile |

**Consigliate**: **I6** con D1 (il lime si stacca dalla barra chiara e da quella scura; a 16 px la S resta aperta) e
**I5** con D2 (porta la banda nell'icona, quindi è Divisa e non una S qualunque; a 16 px si legge «/S»).

Versioni a 16 px: la S usa un taglio ottico dello stesso carattere (peso 820, larghezza 108) perché la S nera larga a
16 px chiude gli occhielli; grandezza e posizione sono scelte da `divisa.py` rasterizzando con PIL e cercando i valori
con meno pixel grigi. In I3 la seconda S è spostata di pixel interi (3, 2).

## Caratteri e licenze

Archivo variabile corsivo (assi wght e wdth), pacchetto npm Fontsource 5.3.0: SIL OFL 1.1, `OFL-archivo.txt`.

## Cosa non è verificato

- **Le tavole nel visualizzatore di claude.ai**: non aperte né fotografate. Gli SVG, le icone a 16/32/48 px e le
  piastre nel menu sono stati aperti in Chromium in locale e guardati, anche ingranditi al pixel.
- **Windows vero**: barra, area di notifica, tessera dello store e desktop sono finti, disegnati in HTML e CSS. Nessun
  `.ico` prodotto né provato; la barra di Windows 11 al 100 % mostra le icone a 24 px (qui il file a 32 ridotto), a
  125 % o 150 % le misure cambiano. Sulle barre scure il quadrato blu notte (I1, I2, I5) si confonde con il fondo.
- «Grandezza vera» nelle tavole vale solo con lo zoom del canvas al 100 %.
- I3 (due S sovrapposte): tonde e corsive apposta per stare lontane da sigle da evitare; il giudizio finale è dell'utente.
- Nessuna ricerca di marchi registrati simili.
- Il logo non è montato nel codice del gioco: le prove nel menu sono composte sulla foto senza stemma dei giri precedenti.
