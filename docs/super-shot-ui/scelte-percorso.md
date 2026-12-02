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

## Scelte dopo il confronto delle varianti (02/12, sera)

> «Partita stile A, niente aura shot, magari indicatore di energia e power shot in basso come avevamo fatto per NATPF
> Simulator. Non devi cambiare queste dinamiche. Pausa meglio studio. Fine è meglio J. Però ha più senso mostrare le
> statistiche in maniera più visiva. Insomma adatta anche i colori e tutto il resto per la versione J.»

Fatto in `d/s/partita.js`, con lo stile in `d/s/stile.js`. Le tendine delle varianti non ci sono più.
- **Partita:**
  - tabellone con l'impaginazione di A, nei colori e nei caratteri di J;
  - niente Aura shot;
  - in basso a sinistra Potenza ed Energia come in NATPF Simulator (`natpf_power_hud.js`).
    - Potenza: barra dopo ogni colpo, con la tacca della soglia del super a 0,86; si vede 1,8 s, e il «POWER SHOT!» 2,6 s.
    - Energia: cala correndo durante lo scambio e torna tra un punto e l'altro; «Affaticato» sotto 0,5, «Stanco» sotto
      0,25.
  - Il power shot scatta quando la potenza passa la soglia.
  - Nel prototipo la potenza viene dal tempismo; nel gioco viene dal telefono, e lì le dinamiche restano quelle di oggi.
  - Messaggi come la sovrimpressione di A.
- **Pausa:** impaginazione di Studio (pannello a destra, PAUSA gigante, voci in colonna), nei colori di J (blu notte, lime,
  bianco, riga del colore del personaggio).
- **Fine:** impaginazione di J, con le statistiche in grafica:
  - tachimetro del colpo più veloce;
  - anello dei colpi perfetti;
  - barra dei punti vinti;
  - barre degli scambi punto per punto;
  - power shot.

  Il premio (Palline e prossimo traguardo) sta nella striscia.
- Controllo in Chromium: partita automatica di un game fino alla fine, con 2 power shot e le statistiche vere. Fotografati
  potenza, power shot, «Stanco», pausa, conferma di uscita e fine; nessun errore della pagina.

## Fine partita rifatta (02/12, notte)

> «La schermata di vittoria ancora non mi piace. Vedo tante info sparse e poco comprensibili.»

Rifatta in `d/s/partita.js` per una lettura sola, dall'alto in basso:
1. «Partita finita · Al meglio di 3».
2. **HAI VINTO!** (oppure «Ha vinto BLU»).
3. Risultato in una riga: AURA 2 – 1 BLU, con i colori dei personaggi.
4. Tre righe nella stessa forma, ognuna con una nota che spiega il numero:
   - colpo più veloce, con il record di oggi o «Nuovo record di oggi!»;
   - colpi perfetti, «9 su 22», con la barra;
   - power shot.
5. Nella striscia: le Palline guadagnate e una frase sola sul premio («Ancora 2 colpi perfetti per sbloccare BICOLORE»,
   oppure «Hai sbloccato GAMER: lo trovi tra i personaggi»).
6. Pulsanti: Rivincita (principale), Cambia personaggio, Menu.

Tolti tachimetro, anello, barra dei punti vinti, barre degli scambi e il riquadro staccato del premio. Provata nei casi
partita vinta, partita persa e sblocco.

## Animazioni di fine partita e regola delle fondamenta (02/12, notte)

> «Il giocatore faccia qualche animazione, come quelle fatte per NATPF Simulator in caso di vittoria o sconfitta. Solo
> animazioni native, non immagini generate.» E poi: «Questo deve valere per ogni aspetto del gioco: le fondamenta sono
> tutto ciò che abbiamo costruito e che è in memoria.»

- Le coreografie sono quelle del gioco (`natpf_card_moves.js`, importato), 11 di vittoria e 6 di sconfitta:
  - vittoria: salti di gioia, giravolta, sei-sette, Aura, quattro passi di festa, robot, disco con il dab, corsa
    all'indietro, passi incrociati, braccia a pendolo, su il soffitto;
  - sconfitta: testa bassa con la racchetta trascinata, sospiro, lacrima, passi indietro, sassolino, capriccio.
- Chi vince fa una mossa di vittoria e chi perde una di sconfitta; la scelta a caso non ripete l'ultima.
- La posa delle mascotte è adattata ai personaggi 3D (`d/s/mosse.js`). Mancano la faccia triste e gli effetti disegnati
  (alone, nuvoletta), perché i personaggi 3D non li hanno.
- Potenza ed Energia ora vengono dai moduli del gioco.
- Regola scritta in `CLAUDE.md`, `docs/PIANO_LAVORI.md` §2 e `docs/PROJECT_MEMORY.md`.

