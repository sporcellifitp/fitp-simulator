# Super Shot · identità visiva e menu principale (brief della fase 0)

Prodotto: ONLINE (Super Shot). La fiera (NATPF Simulator) non si tocca. Branch: `claude/exciting-hawking-dvrad4`.
Richiesta dell'utente del 01/12/2026: ripartire dalla direzione artistica con ricerca su Apify (Pinterest, Behance e altre
fonti), dieci direzioni A-J con logo, menu principale desktop e linguaggio grafico, poi fermarsi per la scelta.
Questo brief sostituisce, per l'identità, `../brief.md` e `../direzioni.md` (le tre direzioni del 29/11).

## Risposte della fase 0 (01/12, testuali)

1. Genere: **sport arcade**. «Non voglio un duello, forse hai capito male. Voglio che NON sembri un duello, non è un gioco
   di combattimento ma un gioco di sport.»
2. Schermo: **TV dal divano**. «Il gioco prevede il concetto di mobilità. La gente potrà giocarlo usando il proprio PC
   andando sul sito web o installato l'exe, oppure scaricando l'app da una smart tv. Pensa anche se possibile far usare la
   smart tv mediante condivisione schermo tipo chromecast per trasformarla in un gioco evitando lo step del download dallo
   store della smart tv.»
3. Da salvare. Street Arena: il lime come colore dell'azione, scritte strette e maiuscole, personaggi grandi accanto al
   menu. C: le icone disegnate, colori pieni (uno per compito), il fondo chiaro.
4. Telecomando: **quello del prototipo C**. Si tengono il percorso (inquadra il QR, Attiva, punta la TV e tocca) e il
   tappetino grande «Tocca per scegliere» con Indietro sotto. «I colpi da cellulare al momento non ci devono essere. Magari
   in futuro si può trasformare in un controller touch stile Brawl Stars per controllare il proprio giocatore.»
5. Proposte: **dieci menu veri in codice**, con i personaggi 3D, in una galleria a confronto.
6. Immagini: **solo codice**. «Usa B [immagini generate] solo se strettamente necessario.»
7. Giochi che piacciono: Top Spin, EA FC, eFootball, Pro Evolution Soccer.

Valgono anche le ipotesi della pagina delle domande, non corrette dall'utente: nome Super Shot (il logo cambia in ogni
direzione, anche con un simbolo); niente marchio FITP nel menu; personaggi 3D come sono; fondi chiari e scuri tra le
dieci; Italia come dettaglio in due o tre direzioni; voci di oggi (Gioca, In due qui, Sfida un amico, Allenamento,
Minigiochi, Spogliatoio, Classifiche, Opzioni) senza sottotitoli promozionali; proposte in una cartella a parte del branch;
Apify al massimo 10 $.

## Cosa deve fare il menu (criteri dell'utente)

- Si capisce in un attimo dove si è e cosa si può fare (immediatezza).
- Ha un'identità che non sembra un modello (personalità): logo, colori, tipografia e composizione legati tra loro.
- Sembra un videogioco vero (qualità videoludica), non una dashboard, un sito o un gestionale.
- Colorato ma non caotico, essenziale ma non vuoto, moderno ma non futuristico, accessibile ma non infantile.
- Elementi proporzionati: niente testi minuscoli né scritte che riempiono lo schermo. Gerarchia evidente tra titolo,
  pulsante principale, voci, etichette.
- Testi brevi e da gioco: nessuno slogan, nessuna descrizione enfatica.

## Vincoli tecnici e di prodotto

- Schermo: TV a 2-3 m (interfaccia da 10 piedi) e PC; 1920 × 1080 di riferimento, area sicura del 5 %, testi del corpo
  ≥ 28 px, etichette ≥ 24 px, bersagli ≥ 100 px di altezza.
- Comandi: telefono come puntatore (cursore con calamita), mouse e tastiera come riserva.
- Piattaforme: PC (web ed exe), smart TV con app; da valutare la trasmissione su TV dal browser (vedi sotto).
- Personaggi: gli 11 modelli 3D del gioco (Aura, Bicolore, Blu, Codini, Fulmine, Gamer, Lavanda, Perline, Ricciolo,
  Skater, Treccine); la posa si fa in codice sulle ossa, come nei prototipi del 29/11.
- Niente asset pesanti, niente immagini generate (salvo stretta necessità, chiedendo modello e costo).
- Nessuna somiglianza con il gioco sportivo commerciale di riferimento (regola del progetto: non si nomina).

## Trasmissione su smart TV senza store (da valutare dopo la scelta, non fa parte delle dieci direzioni)

Strade possibili, nessuna provata: (1) condivisione della scheda o dello schermo dal browser del PC verso un Chromecast:
funziona senza codice, ma con ritardo e con il PC acceso; (2) un'app ricevitore Google Cast: la TV o il Chromecast apre
il gioco web da un indirizzo e i telefoni restano i controller, senza passare dallo store; richiede la registrazione come
sviluppatore Google Cast e un hardware della TV che regga il 3D (serve un livello di grafica leggero); (3) AirPlay su
Apple TV solo come duplicazione dello schermo. Le dieci direzioni devono quindi reggere anche con una scena 3D leggera.
