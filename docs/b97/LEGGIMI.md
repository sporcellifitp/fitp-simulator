# B97 · Super Shot «Stadio»: la versione unica della nuova UI dentro il gioco vero (fase 6)

Richiesta dell'utente (02/12/2026): portare nel gioco vero la versione unica scelta sul prototipo (scelta «Nel gioco vero»).

Regola dell'utente dello stesso giorno, vincolante: **«le fondamenta sono tutto ciò che abbiamo costruito»**
(`CLAUDE.md` §Regole di prodotto).
- Qui cambia solo la grafica.
- Ogni scelta passa dai controlli e dai moduli di oggi: lobby, `natpf_super_shot.js`, partita, telefono, `natpf_power_hud.js`,
  `natpf_card_moves.js`, personaggi 3D, cosmetici, minigiochi, classifiche.
- Quello che manca (sblocchi e Palline, coreografie sui personaggi 3D, livelli dell'Allenamento) si aggiunge nel gioco,
  con i test. Non si aggiunge solo nella grafica.

Riferimenti:
- prototipo: `natpf-tennis/prototipi/super-shot-percorso/` (`d/s.js`, `d/s/`);
- scelte: `docs/super-shot-ui/scelte-percorso.md`;
- sblocchi: `docs/super-shot-ui/sblocchi.md`.

## Interruttore

- Stile **«stadio»** di Super Shot, solo nell'edizione generica.
- Si accende con `?menu=stadio` o con la build `VITE_SS_MENU=stadio`, come lo stile «premium» del B93
  (`natpf_ss_premium.stileDaIndirizzo`).
- Senza interruttore, Super Shot e la fiera restano identici. Le impronte della fiera e del generico di base non cambiano:
  si controllano a ogni passo.
- Codice nuovo in moduli suoi (`natpf_ss_stadio*.js`, `natpf-ss-stadio.css`), non dentro i rami di
  `natpf_super_shot.js`. Questo file è già di 818 righe con i rami del premium.
- Caratteri Khand e Figtree (licenza OFL) messi nel pacchetto come Barlow (`public/fonts/`): niente Google Fonts in
  partita, perché il programma Windows deve funzionare senza rete.

## Mappa: schermata del prototipo → pezzi del gioco

| Schermata (prototipo `d/s`) | Nel gioco oggi | Da fare |
|---|---|---|
| Menu (J, senza «In due qui») | `natpf_super_shot.js` MENU, scelte dalla lobby | grafica J sopra la stessa scena; Palline in alto |
| Scegli il personaggio | nastro dei personaggi 3D (`natpf_personaggi3d.js`) | lucchetti e traguardi (dopo gli sblocchi) |
| Pronti | PRONTI A GIOCARE (QR, telefono, durata) | grafica J |
| Sfida un amico: Stesso schermo / Online | lobby split (`ui.split`), invito (B96.4) | una voce con due modi |
| Allenamento Base / Medio / Avanzato | `natpf_training.js`, una lezione alla volta | livelli nel gioco (gruppi di lezioni), grafica |
| Minigiochi con il campo che cambia | `natpf_arcade.js` (5 minigiochi) | anteprima del minigioco nella scena |
| Spogliatoio come I, Salva, lucchetti | `natpf_cosmetici.js` (anteprima, conferma) | sblocchi e Palline: modulo nuovo nel gioco con test |
| Classifiche, Opzioni (J) | pagine della lobby | grafica J |
| Partita: tabellone come A, Potenza ed Energia | HUD del motore, `natpf_power_hud.js` | solo grafica: dati e dinamiche come oggi |
| Pausa come Studio | pausa del gioco | grafica |
| Fine partita (J, una lettura sola) | card di fine partita (`natpf_end_card.js`, `natpf_match_stats.js`) | grafica; premio quando ci sono gli sblocchi |
| Coreografie di fine partita | `natpf_card_moves.js` (mascotte) | adattatore per i personaggi 3D NEL GIOCO, con test |
| Stadio di J (tribune, tabellone) | ambienti `aperto` e `palazzetto` (`natpf_arena.js`) | da decidere con l'utente: stadio nuovo o ambienti di oggi |

## Passi (ognuno con test, build, impronte, commit e push)

1. **B97.1** Interruttore, caratteri e colori di J (variabili CSS) e guscio vuoto dello stile: con «stadio» acceso il
   menu di oggi resta e cambia solo l'aspetto delle parti comuni.
2. **B97.2** Menu J: GIOCA, Sfida un amico, quattro voci, Opzioni, stato del telefono. Le azioni sono quelle del menu di
   oggi.
3. **B97.3** Chi gioca e Pronti in J.
4. **B97.4** Sfida un amico con i due modi (Stesso schermo, Online) sopra split e invito di oggi.
5. **B97.5** HUD della partita: tabellone come A e Potenza ed Energia in basso (stile di `natpf_power_hud`, dati suoi).
6. **B97.6** Pausa come Studio.
7. **B97.7** Fine partita J (esito, risultato, tre righe, pulsanti) dai dati di `natpf_match_stats`.
8. **B97.8** Coreografie di fine partita sui personaggi 3D: adattatore in `natpf_card_moves` (o in un modulo accanto),
   con test.
9. **B97.9** Allenamento a livelli: gruppi di lezioni in `natpf_training`, con test.
10. **B97.10** Minigiochi con l'anteprima nel campo.
11. **B97.11** Sblocchi e Palline: modulo del gioco (salvataggio sul computer), Spogliatoio come I con Salva e lucchetti,
    personaggi bloccati, premio a fine partita.
12. **B97.12** Classifiche e Opzioni in J.
13. **B97.13** Stadio (se l'utente lo vuole), prova completa nel browser, installer di prova (workflow «prova»).

## Stato

- [x] B97.0 piano (questo documento).
- [x] B97.1 (02/12, notte): interruttore e caratteri.
  - `?menu=stadio` o la build `VITE_SS_MENU=stadio` (`natpf_ss_premium.stileDaIndirizzo`); classe `ss ss-stadio` sul menu
    di Super Shot.
  - `natpf-ss-stadio.css`: caratteri Khand e Figtree nel pacchetto (`natpf-tennis/fonts/`, licenza OFL) e colori di J
    sulle variabili del menu di oggi.
  - Test `natpf-b97-stadio` (3). Il test B93 è aggiornato alla riga nuova: senza stile la classe resta `ss`.
  - Prove: gioco 2263/2264 (1 saltata), sito 350/350, build generica e della fiera ok.
  - Nel browser, con `?menu=stadio`: classe e caratteri caricati, nessun errore. Senza: come prima.
- [x] B97.2 (02/12, notte): menu di J sopra i pulsanti di oggi, con i loro gestori. Il modulo nuovo
  `src/natpf/natpf_ss_stadio.js` aggiunge stemma, icone e inquadratura `POSE_STADIO`; lo stile è in `natpf-ss-stadio.css`.
  - Striscia bianca in basso con GIOCA lime, Sfida un amico e le quattro voci; stemma in alto a sinistra; telefono, guida
    e Opzioni in alto a destra.
  - «Sfida un amico» apre la scelta «Stesso schermo / Online», che preme i due pulsanti dei modi di oggi (In due qui, Sfida
    un amico); frecce ed Esc restano nella scelta.
  - Nel menu nessun nome sotto i personaggi, come in J; palla ed effetti rimasti nascosti come nel premium.
  - Area stretta (quadrata o verticale): la striscia va su due righe (`@container natpf`).
  - Test: `natpf-b97-stadio` (4); il test B93 è aggiornato alla riga della posa: senza stile la posa resta quella di sempre.
  - Prove: gioco 2264/2265 (1 saltata), sito 350/350, build generica e della fiera ok.
  - Nel browser (build, Chromium): menu a 1280×720 e 900×900, scelta aperta, frecce, Esc; Stesso schermo e Online portano a
    «Chi gioca» con il modo giusto («Telefoni da collegare» per lo Stesso schermo); GIOCA porta a «Chi gioca»; il menu di
    base (`?menu=nuovo`) è identico; nessun errore.
  - Non verificato:
    - personaggi 3D: nel browser di prova ci sono i personaggi del codice (i 3D si vedono solo nel programma Windows);
    - una pallina gialla sopra gli alberi, a sinistra: forse decoro dell'ambiente «aperto», da controllare;
    - Windows, TV, telefono vero.
- [x] B97.2b (02/12): Mona Sans al posto di Khand nello stile «Stadio» (scelta dell'utente dalla brand identity),
  variabile in peso e larghezza, voci all'82 %. Decisioni per i prossimi passi: HUD con piastre scure (B97.5); stemma senza
  telefono, da ridisegnare.
- [x] B97.2c (02/12): logo «Divisa netta» (D1), scelto dall'utente, al posto dello stemma nel menu.
  - File `public/media/marchio/super-shot-d1-menu.svg` (lettere in tracciati), con la licenza `OFL-archivo.txt`; copia di
    `docs/super-shot-ui/brand/divisa/menu/`.
  - Piastra alta 7,8cqh, allineata ai pulsanti in alto a destra.
  - L'icona è ancora da rivedere (decisione dell'utente: si lascia stare per ora).
  - Prove: gioco 2264/2265 (1 saltata), sito 350/350, build ok; menu a 1280×720 e 900×900 nel browser.
- Decisioni dell'utente (02/12):
  - moneta «SuperCoin»;
  - l'installer di prova di Super Shot si fa al termine del percorso 1-7;
  - stadio di J: visto il confronto (immagine A/B), scelta «Tutti e due». Lo stadio di J diventa un ambiente in più, da
    scegliere nelle Opzioni accanto ai campi di oggi (passo B97.13).
- Ordine scelto dall'utente: percorso completo B97.3 → B97.7 (Chi gioca e Pronti, Sfida, HUD, pausa, fine), poi
  l'installer di prova.
- [x] B97.3 (02/12): «Chi gioca» e «Pronti» in J, solo grafica sugli elementi di oggi.
  - Titolo in una linguetta bianca, passi e pulsanti di J (Indietro bianco, Personalizza grigio, Avanti lime).
  - Chi gioca: striscia bianca in basso con i personaggi (scelto con il bordo blu notte e la spunta lime) e il livello;
    nomi su targhe bianche; camera `POSE_STADIO.giocatore` con gli stessi posti dei personaggi di oggi.
  - Pronti: racchetta in un pannello bianco, durate come tessere (lime quella che parte), messaggio su piastra blu notte.
  - Area quadrata: titolo più piccolo, Pronti più in basso.
  - Prove: gioco 2265/2266 (1 saltata), sito 350/350, build ok; Chromium a 1280×720 e 900×900 senza sovrapposizioni.
- [x] B97.4 (02/12): Sfida un amico in J, solo nomi e grafica (i modi del gioco restano split e friend).
  - Titoli «Sfida un amico · Stesso schermo» e «· Online» (`NOMI_MODI`).
  - Stesso schermo: due posti affiancati come «In due qui» di Studio, ognuno con QR grande e stato.
  - Online: link in un campo grigio, «Copia link» come i pulsanti di J, codice grande blu notte e lime, il tuo telefono
    più compatto; Pronti un po' più in alto, così il pannello non tocca «Indietro».
  - Prove: gioco 2266/2267 (1 saltata), sito 350/350, build ok; Chromium a 1280×720 e 900×900 nei due modi.
- [x] B97.5 (02/12): partita, solo aspetto (sotto `html[data-ss-stile="stadio"]`).
  - Tabellone come A in alto a sinistra: righe bianche con bordo blu notte, pallino lime di chi serve, game su grigio,
    punti lime su blu notte, formato sotto. Stessi elementi di `natpf_scoreboard.js`.
  - Pausa e Schermo intero come i pulsanti bianchi di J.
  - Potenza ed Energia su piastre blu notte con il binario scuro: Potenza lime con la tacca arancio del super, piastra
    arancio sul colpo super; Energia verde, poi gialla, poi rossa. Stessi elementi e stati di `natpf_power_hud.js`.
  - Prove: gioco 2267/2268 (1 saltata), sito 350/350, build ok; Chromium: partita a 1280×720 e 900×900, piastre nei tre
    stati (stati forzati a mano solo per la foto).
  - Aperto, da chiedere all'utente: la scritta sul colpo super resta quella del generico («Aura shot!», con l'alone e la
    voce); nel prototipo era «POWER SHOT!».
- [x] B97.6 (02/12): pausa come Studio, nei colori di J.
  - A destra un pannello blu notte a tutta altezza, con la riga lime e PAUSA gigante tono su tono; «Riprendi» lime in cima,
    «Lascia la partita» bianco, poi volumi e impostazioni di sempre.
  - Stessi elementi e gestori di `natpf_pause.js`: la pausa del gioco ha più voci del prototipo e restano tutte.
  - Gli angoli di J sui pulsanti tolgono la capsula forzata da `natpf-round.css`, solo qui.
  - Prove: gioco 2268/2269 (1 saltata), sito 350/350, build ok; Chromium a 1280×720 e 900×900.
- [x] B97.7 (02/12): fine partita di J, come approvata sul prototipo.
  - In alto a sinistra un pannello bianco con una lettura sola: «Partita finita · durata», HAI VINTO! o «Ha vinto X»,
    risultato in una riga blu notte con i nomi, poi tre righe spiegate: colpo più veloce con il record di oggi, colpi
    perfetti «x su y» con la barra, colpi super («Aura shot» nel generico, nome ancora da decidere).
  - In basso la striscia bianca: a sinistra la pillola del gioco (punti e classifica, o il consiglio sul livello), a destra
    le tessere «Gioca ancora»/«Rivincita» (lime), «Cambia personaggio» e «Menu». Pausa e Schermo intero nascosti.
  - Stessi numeri del gioco (`natpf_match_stats.viewOf`, `matchEndView`) e stessi pulsanti con i loro gestori:
    `natpf_ss_stadio.vestiFine` mette il pannello sul `#victory-modal` (testa, card e riquadri restano nella pagina,
    nascosti). «Cambia personaggio» preme Menu e apre «Chi gioca» con il modo di prima.
  - Il ritratto 3D della card non si cattura con lo Stadio (`natpf_ritratti.stadio()`): l'arena resta viva dietro il
    pannello, con il personaggio in campo (le coreografie sono il B97.8).
  - SuperCoin e prossimo traguardo arrivano con gli sblocchi (B97.11).
  - Prove: gioco 2270/2271 (1 saltata), sito 350/350, build generico e fiera ok; Chromium: vittoria e sconfitta a
    1280×720, vittoria a 900×900, «Cambia personaggio» porta a «Chi gioca», fuoco su «Gioca ancora». Stesso schermo
    provato solo nei test (non nel browser: servono due telefoni).
- [x] B97.8 (02/12): coreografie di fine partita sul personaggio 3D in campo, con lo Stadio.
  - `natpf_ss_fine3d.js`: solo la scena (posto del personaggio sulla riga di fondo girato verso la rete, camera davanti,
    tre inquadrature: larga, quadrata, verticale). Le mosse sono quelle del gioco (`natpf_card_moves.pickCardMove` e
    `applyCardMove`: balletti, passi, testa bassa), la posa del corpo quella delle card (`poseMascotCard`, che vale anche
    per i personaggi 3D), la reazione del corpo quella del motore (cheer, clap, sad).
  - Il motore la chiama prima del disegno (`engine.natpfFineScena`); fuori da MATCH_OVER si toglie e rimette tutto.
  - Area quadrata: pannello più stretto a sinistra, personaggio a destra; verticale: pannello largo in alto.
  - Prove: gioco 2271/2272 (1 saltata), sito 350/350, build ok; Chromium a 1280×720 (vittoria, sconfitta), 900×900,
    700×1000. Non verificato su Windows.
- [x] B97.9 (03/12): Allenamento a livelli, con lo Stadio.
  - `natpf_training.LIVELLI_ALLENAMENTO` divide gli esercizi del gioco in tre gruppi:
    - Base: dritto, rovescio, servizio;
    - Medio: incrociato, lungolinea, volée;
    - Avanzato: pallonetto, smorzata, slice, schiacciata, piatto.
  - `drillsDelLivello(id, controller)` filtra `drillsFor`: col mouse l'Avanzato resta spento, perché i colpi speciali
    si fanno solo col telefono.
  - «Allenamento» apre la vista `allenamento` (striscia bianca con le tre tessere). Il livello parte con
    `startPractice(drills)` della lobby, che passa gli esercizi a `training.start` (stessi esercizi e controlli).
  - La scheda dell'esercizio (`#natpf-coach`) è vestita in J:
    - linguetta blu notte e tappa lime;
    - azioni bianche spostate a sinistra di Pausa;
    - piastra blu notte con la riga lime;
    - lezione e demo su pannelli bianchi.
  - Prove: gioco 2273/2274 (1 saltata); sito 350/350; build generico e fiera ok.
  - Chromium a 1280×720 e 900×900: livelli, Base e Medio partono.
  - Un primo giro della suite ha avuto 1 errore in «stesso schermo: scambi di prova» (tempo 17,0 s contro il limite
    di 17). Il test passa da solo e passa al secondo giro completo: è un limite di tempo al margine, non viene da
    questo passo.
- [x] B97.10 (03/12): Minigiochi in J, con lo Stadio.
  - «Minigiochi» apre la vista `minigiochi` (striscia bianca): una tessera per ogni minigioco che si sceglie
    (`natpf_arcade.VISIBLE_MODES`, gli stessi della lobby) e «Gioca» lime.
  - Sopra c'è la scheda del gioco scelto: regole, record e prossima medaglia (`nextMedal`).
  - Nel campo c'è l'anteprima con gli oggetti veri del gioco (`TargetField` di `natpf_events`):
    - Target Rush: quattro bersagli di `rushTarget`, sempre gli stessi;
    - Precision: la prima zona di `PRECISION_ZONES`;
    - Combo: campo vuoto, come in gioco.
    La camera guarda la metà lontana del campo. Con le frecce la scelta segue il fuoco, Invio sulla tessera scelta fa
    partire il gioco.
  - «Gioca» chiama `pickChallenge(id, { diretto: true })`: nickname, poi `startWarmup`. Non passa più dalla vecchia
    pagina «Con cosa giochi?», perché la racchetta si sceglie nella barra. Senza Stadio non cambia niente.
  - Vestiti in J anche il foglio del nickname, il riquadro del minigioco in partita e la pagina del risultato:
    - la barra della lobby è senza marchio e senza passi;
    - i pulsanti sono piastre.
  - Prove:
    - gioco 2275/2276 (1 saltata); sito 350/350; build generico e fiera ok;
    - Chromium a 1280×720, 900×900 e 700×1000: anteprime, Indietro (i bersagli spariscono), nickname, Target Rush e
      Precision in campo, risultato.
  - Non provati: telefono vero, pagina «Collega» (vestita poi nel B97.11).
- [x] B97.11 (03/12): sblocchi e SuperCoin, con lo Stadio (regole in `docs/super-shot-ui/sblocchi.md`).
  - Modulo del gioco nuovo `src/natpf/natpf_progressi.js`: funzioni pure sullo stato, salvataggio sul computer
    (`localStorage` «natpf-tennis.progressi»), niente rete.
  - Personaggi 3D: 6 liberi subito; gli altri 5 si sbloccano solo con un traguardo, mai con le monete:
    Ricciolo (Allenamento Base finito), Gamer (3 vittorie contro il computer), Skater (una partita in due), Bicolore
    (25 colpi perfetti), Perline (vittoria contro Esperto o Leggenda).
  - Spogliatoio: oggetti a prezzo fisso in SuperCoin (100-200), la versione base sempre libera; due speciali solo con un
    traguardo (racchetta Ghiaccio: 5 POWER SHOT; abito Bianco: vittoria al meglio di 5). «Compra e salva · N».
  - Guadagni, solo a fine attività: partita col computer 40 vinta e 20 persa, in due 30; +2 per colpo perfetto, +10 per
    POWER SHOT; minigioco 20 + 10/20/30 per bronzo/argento/oro; allenamento finito 30. Niente premi a tempo, offerte,
    scatole a sorpresa o soldi veri.
  - Al primo avvio con lo Stadio il personaggio e gli oggetti già in uso diventano propri (nessuno perde ciò che aveva).
  - Decisione: i lucchetti valgono solo sui personaggi 3D (programma Windows e vite dev). Nel browser di produzione i
    20 personaggi generici restano tutti liberi. I numeri sono un primo bilanciamento da rivedere con partite vere.
  - Grafica: saldo nella barra del menu e dello Spogliatoio, lucchetto e requisito sotto i volti chiusi, premio nella
    fine partita (monete, saldo, sbloccati, prossimo traguardo con la barra), badge nel risultato del minigioco, avviso
    a fine allenamento.
  - Vestite in J anche le pagine della lobby (pannello bianco), «Collega il telefono» compresa; corretto il pallino di
    chi serve che restava da solo in alto a sinistra con il tabellone nascosto (`natpf-round.css`, `visibility: inherit`).
  - Prove:
    - gioco 2277/2278 (1 saltata); sito 350/350; build generico e fiera ok; test B97 +2, test B86 aggiornato (il nuovo
      modulo legge i prezzi del catalogo dei cosmetici);
    - Chromium: lucchetti e requisito (dev :3000), Spogliatoio con prezzi e acquisto (140 → 40), fine partita (+122),
      risultato del minigioco (+50 con l'oro), «Collega» a 1280×720 e 900×900.
  - Non provati: telefono vero, Windows, premio dell'allenamento a fine esercizi veri (provato solo il conto).

- [x] B97.12 (03/12): Classifiche e Opzioni in J, con lo Stadio (pagine `ranking` e `options` della lobby, stessi
  controlli: solo grafica).
  - Righe grigio chiaro sul pannello bianco; le scelte sono segmenti bianchi e la scelta attiva è blu notte con la riga
    lime, senza «✓»; cursori dei volumi blu notte con il pomello lime; classifica larga quanto il pannello.
  - Corretto: nelle Opzioni le righe si schiacciavano (nel verticale si sovrapponevano e i volumi uscivano dalla riga).
  - Prove: gioco 2278/2279 (1 saltata); sito 350/350; build generico e fiera ok; Chromium 1280×720, 900×900, 700×1000.
  - Non provato: classifica con molti nomi su Windows.
- [x] B97.13a (03/12): lo stadio di J è un campo in più («Tutti e due», scelta dell'utente del 02/12).
  - Tema `TEMA_STADIO` del costruttore comune dei campi (`natpf_campi_aperti.js`): campo blu, fuori campo verde, cielo di
    giorno, tribune con i colori di J, anello alto a gradoni con otto settori colorati sui lati lunghi (blu scuri dietro i
    fondi, per la palla alta), bandiere che sventolano (una mesh a istanze), panchine e raccattapalle blu.
  - Solo aspetto: misure, fisica, rimbalzi, CPU e camere uguali (prova B81: stesso scambio con lo stesso esito su ogni
    campo, stadio compreso). Solo nel generico (`edizioni/generico.js`); la fiera resta col palazzetto.
  - Scelta: riga «Campo» nelle Opzioni (solo con lo Stadio) con gli stessi pulsanti `[data-campo]` della lobby
    (`setCampo`, si ricorda); il campo di base resta il Turchese.
  - Prove: gioco 2280/2281 (1 saltata); test B81 e B86 estesi allo stadio (contrasto della palla, niente davanti alla
    camera, mesh ≤ 26, triangoli e tele nel Basso non oltre il turchese); sito 350/350; build generico e fiera ok;
    Chromium: Opzioni, menu, minigiochi e partita sullo stadio.
  - Un giro della suite ha avuto 1 errore saltuario in «D3: la durata scelta…» (passa da solo e al giro successivo).
  - Non provato: Windows (prestazioni dello stadio sul PC dello stand), telefono vero.
- [x] B97.13b (03/12): prova completa nel browser e caccia ai bug.
  - Guida (`#natpf-onboarding`), foglio del telefono, ospite e camera dell'ospite in J: pannello bianco, titoli e pulsanti
    di J. Corretto: nella guida il pulsante «Smartphone» scelto era invisibile (testo bianco su bianco).
  - Menu nel quadrato (900×900): logo più basso, saldo più basso senza la parola «SuperCoin» (basta la moneta), tessere
    senza rialzo (il link del codice non copre più «Sfida un amico»). Nel verticale (700×1000): logo su una riga sua,
    tessere sotto il link, sottotitolo di Gioca su una riga.
  - Provati senza difetti: Sfida un amico (Stesso schermo, Online) fino alle pagine dei telefoni, a 1280×720 e 900×900;
    lucchetti e traguardo in Chi gioca con i personaggi 3D (programma desktop simulato nel browser).
  - Prove: gioco 2281/2282 (1 saltata); sito 350/350; build ok.
  - Punto aperto: le clip della guida (`public/guide/`) mostrano ancora l'arena della fiera; rigenerarle con lo Stadio
    non è riuscito dallo script (il riscaldamento non parte nascondendo il menu). Non provati: Windows, telefono vero.
- [x] B97.13c (03/12): prove nel browser di tools/e2e sul codice di oggi.
  - Corretto: la riga «Campo» della pagina «Partita» (menu classico) era a 4 colonne e lo stadio andava a capo; ora una
    riga sola (3 colonne sotto i 640 di larghezza).
  - Prove riallineate al prodotto di oggi: `natpf-b81-campi` (cinque campi; selettori ristretti alla riga della partita,
    perché c'è anche la riga delle Opzioni), `natpf-b86-aura-shot` («POWER SHOT!»), `natpf-generico` (nome Super Shot,
    battuta di base alternata del B95.7).
  - Esiti: training-flow 21/21, menu 75/75, fine-partita 68/68, solo-mouse 42/42, chi-gioca 55/55, stesso-schermo-b25
    57/57, classifica-fine 11/11, b83-personaggi 39/39, minigiochi-principianti 10/10, b81-campi 19/19 (stadio in partita),
    b86 15/15, generico 41/41.
  - Già così prima di B97 (provato sul commit precedente al B97.1): `natpf-tabellone` 61/73 (misure del tabellone di prima
    del B86, da riallineare) e `natpf-split-ready` instabile (a volte il telefono mostra il conto 3-2-1 due volte; 2 volte
    su 3 prima di B97, 1 su 2 oggi). Da guardare con due telefoni veri.
- [x] B97.13d (03/12): clip della guida «Come si gioca» di Super Shot.
  - Prima la guida di Super Shot mostrava il palazzetto della fiera con i marchi dell'evento. Ora l'edizione generica ha le
    sue clip in `public/guide/generico/` (campo Turchese, cartelloni Super Shot), riprese dal gioco vero con
    `GUIDE_DIR=generico node scripts/guide-clips.mjs 'http://127.0.0.1:3000/?ed=generico'` (lo script ora entra in campo
    anche dal menu di Super Shot). Pacchetti delle edizioni: voce `guida.clip` (fiera null: clip di sempre).
  - Nota: nelle clip c'è il giocatore del riscaldamento (personaggio classico), come nel riscaldamento del gioco.
- [x] Installer finale con lo Stadio (03/12): `prove/Super-Shot-Setup-2026-11-28.1-prova-23.exe` (esecuzione 23, commit `14b189d3`), 133.253.935 B, sha256 `334afc3d…119233f`. Non provato su Windows né con un telefono vero.
- [x] Prova `natpf-tabellone` riallineata (03/12): 73/73. Non era il tabellone: la prova cercava la pausa con la classe
  `.natpf-pause-btn`, che dal B96 ha anche il pulsante «Schermo intero» (nascosto in fiera); ora la cerca per id. Nel
  generico le sigle sono i personaggi scelti (B83: LEO e OMAR di base). Nessun cambio al gioco.
