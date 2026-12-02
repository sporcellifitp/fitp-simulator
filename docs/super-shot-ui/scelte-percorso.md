# Super Shot · scelte dell'utente sul percorso A · J · I (02/12/2026)

Prototipo guardato: `natpf-tennis/prototipi/super-shot-percorso/`, pubblicato di nuovo il 02/12 su
https://claude.ai/artifact/DFmx58WpayqzdDYBkhLeX9 perché le pagine dell'altro agente non si aprivano dall'account
dell'utente.

## Scelte per schermata (parole dell'utente riassunte)

| Schermata | Scelta |
|---|---|
| Menu | A · Diretta e J · Stadio «mi piacciono parecchio» |
| In due qui | piace molto quella di I · Studio. Però è un doppione di «Sfida un amico»: diventa **un'unica voce «Sfida un amico» con due modi, Stesso schermo e Online**. La voce «In due qui» esce dal menu. |
| Allenamento | livelli **Base / Medio / Avanzato** (non la lista delle 11 lezioni) |
| Minigiochi | stile J, con il **campo che cambia dal vivo** secondo il minigioco scelto |
| Spogliatoio | impaginazione di I: personaggio a sinistra che si cambia, a destra la lista degli oggetti. Tasto **Salva** per renderlo il personaggio principale. Personaggi e oggetti **non tutti sbloccati da subito** (ricerca e proposta in `sblocchi.md`) |
| Classifiche | J («molto figo») |
| Opzioni | J |
| Partita | A o I, indeciso |
| Pausa | I o J |
| Fine partita | I o J, «ancora poco convinto» |

## Decisione sulla costruzione (02/12)

Scelta dell'utente: **«J base + I e A dentro»**.
- Stile J · Stadio su tutto il percorso.
- Da I prendo le impaginazioni di «Sfida un amico» (Stesso schermo) e dello Spogliatoio.
- Da A prendo la grafica da diretta TV del tabellone in partita.
- In partita, pausa e fine partita c'è un interruttore per confrontare le varianti nello stesso stile.

Resta un prototipo fino al match, prima di portarlo nel gioco vero.

Sblocchi: l'utente ha chiesto un mix «giocando + monete» basato sulle buone pratiche; proposta in `sblocchi.md`, scelta
«Traguardi + monete» con 6 personaggi subito (02/12).

## Versione unica costruita (02/12)

- Codice: `natpf-tennis/prototipi/super-shot-percorso/d/s.js` e `d/s/`.
- Pagina, prima voce della barra: https://claude.ai/artifact/DFmx58WpayqzdDYBkhLeX9
- Fatto:
  - menu senza «In due qui», con le Palline;
  - Sfida un amico con Stesso schermo e Online;
  - scelta del personaggio con 6 liberi e 5 con il lucchetto e il traguardo;
  - Allenamento Base, Medio, Avanzato;
  - minigiochi con il campo che cambia (Target Rush, Precision, Combo, Survival, Radar);
  - Spogliatoio come I, con prezzi, oggetti speciali e Salva;
  - classifiche e opzioni di J;
  - varianti di partita (A, I, J), pausa (J, I) e fine (J, I);
  - premio a fine partita.
- Controllo: tutte le schermate fotografate e guardate in Chromium (disegno software), nessun errore della pagina.
  - Partita automatica di un game fino alla fine: 137 s, Palline +44.
  - A, J e I invariate, e J ritrova le sue inquadrature dopo la versione unica.
  - Una partita al meglio di 3 non finisce in 3 minuti con il disegno software, anche con J: è la lentezza del disegno.
- Non verificato: la pagina nel visualizzatore di claude.ai, PC con scheda video, TV, telefono vero.
- Numeri di esempio: Palline, prezzi e traguardi sono da bilanciare con le partite vere.

