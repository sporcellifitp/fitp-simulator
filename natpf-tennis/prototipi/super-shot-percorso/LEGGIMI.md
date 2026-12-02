# Super Shot · percorso completo delle tre direzioni scelte (A · Diretta, J · Stadio, I · Studio) e versione unica

**Versione unica `s` (02/12/2026)**: scelta dell'utente «J base + I e A dentro» (`docs/super-shot-ui/scelte-percorso.md`),
in `d/s.js` e `d/s/`; si apre con `#s-menu` ed è la prima della barra.
- **Menu:** «In due qui» esce; «Sfida un amico» ha due modi, Stesso schermo (le due metà di I) e Online (la sfida di J).
- **Allenamento:** livelli Base, Medio, Avanzato.
- **Minigiochi:** il campo cambia dal vivo con il minigioco scelto (`d/s/campo-mini.js`).
- **Spogliatoio:** impaginazione di I, con prezzi, lucchetti e Salva.
- **Sblocchi:** 6 personaggi liberi e 5 con i traguardi; le Palline per gli oggetti (`d/s/progressi.js`,
  `docs/super-shot-ui/sblocchi.md`).
- **Fine partita:** premio della partita (Palline, «Hai sbloccato», prossimo traguardo).
- **Partita, pausa e fine** sono quelle scelte dall'utente (`d/s/partita.js`).
  - Partita: tabellone di A, Potenza ed Energia in basso come in NATPF Simulator (`partita.js` in modo «potenza»:
    `D.colpi = 'potenza'`).
  - Pausa: come Studio.
  - Fine: come J, con le statistiche in grafica.
  - Tutto nei colori di J.

Aggiunte al motore, generiche e facoltative per le altre direzioni:
- `D.classe`: classi della TV;
- `D.azione(k, v, w, api)`: azioni proprie della direzione, o cambiate; restituisce true se le gestisce;
- `D.varianti` e `D.alVariante`: tendine nella barra;
- `D.statoIniziale(S)`.

**Fondamenta del gioco** (regola dell'utente del 02/12): il prototipo importa i moduli del gioco da `natpf-tennis/src/`,
senza copiarli:
- `partita.js` (modo «potenza») usa `natpf_power_hud.js` e `natpf_stroke_outcome.js`;
- `d/s/mosse.js` usa `natpf_card_moves.js`, cioè le coreografie di fine partita di NATPF Simulator. Chi vince fa una
  coreografia di vittoria e chi perde una di sconfitta, scelte a caso senza ripetere l'ultima.

Pubblicazione: `python3 pubblica.py <cartella>` copia il prototipo, i modelli in base64 e i moduli del gioco così come
sono in `gioco/src/`, e stampa la mappa dei file per la pagina.

`ST.miniPropri` in `d/j/stadio.js` spegne i tre bersagli fissi di J quando la versione unica mette i suoi.

Richiesta dell'utente (01/12/2026): «A, J ed I mi piacciono molto. Dovrei vederli sviluppati meglio con le diverse sezioni
fino a provare un match». Cartella isolata: non tocca il gioco né la fiera.

```bash
cd natpf-tennis && python3 -m http.server 8770   # dalla cartella del gioco: il prototipo importa i moduli di src/
```

poi `http://127.0.0.1:8770/prototipi/super-shot-percorso/#a-avvio` (oppure `#j-menu`, `#i-partita`…: `<direzione>-<schermata>`).

## File

- `index.html` cornice: scelta della direzione, «Vai a», Ricomincia, Riduci movimento, telefono simulato, schermo intero.
- `motore.js` navigazione (Indietro/Esc), azioni `data-act`, puntatore con calamita (mouse, frecce, tappetino del telefono),
  scena per schermata, telefono con la struttura del prototipo C, partita. **Comune: non si modifica dalle direzioni.**
- `partita.js` partita a tempismo (si colpisce con Spazio, Invio o clic quando l'anello a terra si chiude; punteggio del
  tennis; Aura shot caricato dai colpi perfetti; modo «lezione» con il lanciapalle). Non è il gioco vero.
- `base.js` modelli neutri di tutte le schermate: fissano contenuti, dati e azioni. `dati.js` dati veri del gioco
  (personaggi, velocità, durate, lezioni, minigiochi, cosmetici) e di esempio (classifiche). `scena.js`, `icone.js`.
- `d/a.js`, `d/j.js`, `d/i.js` una direzione per file (si può dividere in `d/<lettera>/*.js` importati dal file).

## Schermate (nome → cosa contiene, azioni)

| Schermata | Contenuto | Azioni |
|---|---|---|
| avvio | logo grande, «Tocca o premi Invio per iniziare» | avvia |
| collega | QR (`QR()` in base.js), tre passi (Inquadra, Attiva, Punta la TV e tocca) con lo stato `S.telefono` (spento, scan, attiva, pronto), indirizzo e codice, «Senza telefono» | senza-telefono |
| menu | il menu della direzione (come nelle dieci) | gioca, modo:indue, modo:sfida, vai:allenamento/minigiochi/spogliatoio/classifiche/opzioni |
| personaggio | gli 11 personaggi (riquadri con `data-anteprima="<id>"`: il 3D cambia al fuoco), nome grande (`data-nome-anteprima`) | scegli:<id>, indietro |
| pronti | tu e l'avversario (computer, Giocatore 2 o amico secondo `S.modo`), velocità, durata, «Telefono pronto», SI GIOCA | avversario:prec/succ, velocita:<v>, durata:<1-3>, inizia, indietro |
| indue | due posti: Giocatore 1 collegato, Giocatore 2 con il suo QR finché `S.p2 !== 'pronto'` | p2 (simula), vai:personaggio, indietro |
| sfida | link e codice, Copia link, Condividi, stato dell'amico (`S.amico`) | copia, condividi, vai:personaggio, indietro |
| allenamento | le 11 lezioni (`DATI.LEZIONI`), una alla volta: `S.lezione` scelta, `S.lezioniFatte` fatte | lezione:<i>, inizia-lezione, indietro |
| minigiochi | i 5 minigiochi del gioco (`DATI.MINIGIOCHI`), quello scelto con descrizione | mini:<id>, gioca-mini, indietro |
| spogliatoio | il tuo personaggio grande (‹ ›), categorie Completo/Racchetta/Scarpe, oggetti veri (`DATI.COSMETICI`) | pers:prec/succ, cat:<id>, cosm:<cat>:<id>, indietro |
| classifiche | Oggi / Settimana, tabella (dati di esempio, scriverlo) | tab:oggi/settimana, indietro |
| opzioni | musica ed effetti, sottotitoli della voce (spenti di base), riduci movimento, grafica Alta/Media/Bassa, ricentra il telefono | opz:musica:±10, opz:effetti:±10, opz:sottotitoli, opz:movimento, opz:grafica:<g>, opz:ricalibra, indietro |
| partita | solo HUD (`hud(S, ctx)`): tabellone con nomi, game, punti (`testoPunti`), pallino del servizio, Aura shot (`aura` 0-100, `auraPronto`), `stato` (Parità, Vantaggio…), `suggerimento`; pulsante pausa | pausa |
| pausa | sopra la partita ferma: Riprendi, Opzioni, Lascia la partita → conferma (`S.conferma`): No, resto / Sì, esci | riprendi, vai:opzioni, lascia, lascia-no, lascia-si |
| fine | `S.ultima`: vinta, game, stats (perfetti, kmh, scambioMax), nomi; per una lezione: `modo:'lezione'`, `lezione`, `fatti` | rivincita, vai:personaggio, menu, avanti-lezione |

Messaggi in partita: `messaggio(testo, tipo, ctx)` con tipo `perfetto`, `aura`, `info`, `punto`, `game`, `errore`
(testi: Perfetto, Aura shot!, Aura shot pronto, Punto, Game AURA, Partita!, Presto, Tardi, Fuori…). Il colpo speciale nel
gioco generico si chiama «Aura shot».

## Contratto di una direzione (`d/<lettera>.js`, export default)

`id, nome, font` (Google Fonts), `css` (regole che iniziano con `.dir-<lettera>`; animazioni d'entrata solo sotto
`#tv.dir-<lettera>.entra`, che il motore mette per 1,2 s a ogni cambio di schermata), `logo(variante)`, `colori: { palla,
aura, anello, anelloOk }` (3D della partita), `fondo` (HTML o funzione `(nome, S)` dietro il canvas), `cursore`,
`transizione` (classe CSS messa sulla TV per 450 ms al cambio di schermata), `telefono: { bg, ink, pad, padInk, ind, indInk,
acc, accInk, font, r, titolo, logo, icona }` (solo colori e caratteri: la struttura del prototipo C non cambia),
`scena: { base: <cfg di scena.js>, schermate: { <nome>: { camera, p0, p1, cfg?, durata? } } }` (p0 = il tuo personaggio
`S.io`, o `S.anteprima` in personaggio e spogliatoio; p1 = l'avversario; `{x, z, ry, stato, vis}`; `cfg` = configurazione
completa diversa, per esempio la partita su un campo), `schermate: { <nome>(S, ctx) → HTML }`, `hud(S, ctx)`,
`messaggio(testo, tipo, ctx)`, facoltativi `alFuoco(el, {sc, tv, S})`, `alPersonaggio(S, {sc, tv})`.
`ctx = { icona, logo, DATI, S, personaggio }`.

In partita: p0 a (0, 11) girato verso la rete (ry = π), p1 a (0, -11); la camera sta dietro p0 (per esempio pos [0, 4.6,
20.5], look [0, 0.4, -1.5], fov 44); l'avversario deve vedersi (niente nebbia che lo copre a 30 m).

## Regole

Le stesse delle dieci direzioni (`../super-shot-identita/LEGGIMI.md`): misure in px della TV 1920 × 1080, area sicura 96/54
px, leggibilità da 3 m (titoli ≥ 72 px, voci ≥ 48, testi ≥ 28, etichette ≥ 24), bersagli alti ≥ 84 px, un fuoco evidente
anche senza colore, niente neon, vetro, cartoon da bambini, aria da dashboard, testi promozionali; animazioni d'entrata con
clip-path (non transform + opacity insieme su elementi pieni). Ogni schermata deve sembrare dello stesso prodotto del menu.

Prova: `node <scratchpad>/tools/perc-prova.mjs <lettera> <cartella>` fotografa tutte le schermate, gioca una partita in
automatico (`window.__ssp.auto = true`) e stampa gli errori della console (il 404 di `media/formato.txt` in locale è
normale).
