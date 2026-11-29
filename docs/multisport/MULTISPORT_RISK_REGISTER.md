# Registro dei rischi · piattaforma multisport

Data: 29/11/2026. Probabilità e impatto: A (alto), M (medio), B (basso), stimati dall'audit [I] salvo dove c'è una
misura. Responsabile: l'area di `MULTISPORT_ARCHITECTURE.md` §9 (Orch = orchestratore, A = piattaforma e controller,
B–E = sport, Utente = decisione di prodotto). Ogni rischio ha un metodo di rilevamento misurabile.

## 1. Tecnici (sensori, segnale, rete)

| # | Rischio | P | I | Evidenza | Rilevamento | Mitigazione | Resp. |
|---|---|---|---|---|---|---|---|
| T1 | Sensori non uniformi tra dispositivi (rumore, fondo scala, buchi) | A | A | soglie del tennis tarate su un solo Android; buchi 100–300 ms nel 31% delle partite-telefono in fiera [M] | `phone-stats` per sessione (hz, buchi, saturazione) nel registro, per classe di dispositivo | strato `device` del tuning; soglie relative al gesto tipico con minimi assoluti; matrice dei dispositivi (`MOTION_CONTROLLER_SPEC.md` §10) | A |
| T2 | Limiti delle API web mobili (60 Hz, niente sensori a pagina nascosta, permessi) | A | M | tetto a 60 Hz confermato nei sorgenti di Chrome, Safari, Firefox [U] | frequenza misurata; stato `denied/insecure/nomotion` | app Android nativa per gli sport che vogliono più frequenza; pausa immediata; permesso iOS nel tocco | A |
| T3 | Differenze Android/iOS (segno, ordine degli assi, vibrazione, Wake Lock, schermo intero) | A | A | iPhone con dritto/rovescio invertiti (1 su 12) [M]; ordine degli assi su iPhone mai verificato | `scoreGyroOrder` e voti dei tocchi sui primi secondi; prova di accettazione su iPhone | verifica automatica all'avvio; nessuna taratura senza campioni grezzi della piattaforma; feedback mai solo vibrazione | A |
| T4 | Frequenza di campionamento variabile (thread della pagina occupato, risparmio energetico) | M | A | correlazione 0,87 tra tocchi e buchi [M] | intervallo p95, buchi > 2 periodi | blocco dei tocchi durante il gioco; primitive che annullano il gesto sul buco (`gap`); app con buffer | A |
| T5 | Latenza e jitter (Wi-Fi affollato, internet) | M | A (TT, PB) | p99 da 293 ms a 11 ms con le copie, simulato [M] | percentili per sessione (`lat.arr/ris`) | copie su canale non affidabile; orologio a RTT minimo; finestra d'impatto con tempo vero del gesto; rete dedicata allo stand | A |
| T6 | Deriva dell'orientamento (niente magnetometro) | M | M (golf, bowling) | filtro con correzione solo da fermi [F] | errore dell'alto nel replay; deriva tra due address | riferimento relativo all'address di ogni tiro; ricalibrazione rapida della posa (2 s) | A, D, E |
| T7 | Saturazione del giroscopio e dell'accelerometro | A | A (golf) | accelerometro saturo nel 97% delle partite [M]; CDD garantisce solo 1.000 °/s [U] | bit `SAT_GYRO`/`SAT_ACCEL` per campione | decisioni sul giroscopio; stime di riserva da durata e angolo; modalità compatta; 200 Hz con l'app | A, D |
| T8 | Calibrazione insufficiente o non rappresentativa | A | A | 143 °/s in calibrazione contro 1.005 °/s in gioco [M]; calibrazione nulla nel 49% in fiera [M] | esito della calibrazione nel registro; scarto tra riferimento e gesti veri | riferimenti aggiornati dai gesti veri; nessun blocco; ricalibrazione rapida | A, B–E |
| T9 | Falsi positivi (preparazione letta come colpo, movimenti accidentali) | A | A | 5 episodi nel tennis [M] | candidati rifiutati/accettati con motivi; replay etichettato | isteresi, ampiezza, durata, refractory nello stesso verso; contesto della fase; prove con movimenti accidentali registrati | B–E |
| T10 | Gesti non riconosciuti (falsi negativi) | A | A | 13 colpi forti persi il 22/10; 5/10 punti persi senza gesto il 23/10 [M] | richiamo nel replay etichettato | soglie relative; modalità semplificata; replay lab prima di ogni ritaratura | B–E |
| T11 | Differenze individuali (forza, ampiezza, stile, mancini) | A | M | dispersione del tempo per persona 127 ms [D] | metriche per persona nella prova guidata | `amplitude`, `sensitivity`; riflessione esplicita per la mano; riferimenti personali | B–E |
| T12 | Ambiguità tra gesti di sport diversi | M | M | — | impossibile in una sessione: lo sport è fissato dal `welcome` | primitive senza nomi di colpi; adattatore per sport; nessun riconoscimento «multisport» automatico | Orch |
| T13 | Fisica poco credibile (palla che attraversa la pala, birilli casuali) | M | A | — | prove di fisica (energia, simmetria, determinismo), impronte | passo fisso con accumulatore, eventi interpolati, rng iniettato; esito dipendente dal gesto | B–E |
| T14 | Prestazioni insufficienti su hardware modesto (PC noleggiato, ledwall) | M | M | PC dello stand con GPU ignota [D] | fps e tempo di caricamento nel registro | livelli grafici (`natpf_qualita.js`), disegno solo quando serve | Orch |
| T15 | Perdita di sessione durante una partita | M | A | cadute in fiera corrette con il B45 [F] | motivi delle cadute nel registro | `controller-session.js` (10 s, pausa, ripresa stabile, azione interrotta allo sport); sessione persistente alla ricarica del gioco | A |
| T16 | Dipendenza da servizi pubblici (server PeerJS `0.peerjs.com`, TURN pubblici) | M | A (online) | [F] `link.js:46-58` | errori di segnalazione | segnalazione propria o PeerJS server proprio; TURN Cloudflare con `ALLOWED_ORIGINS` | Orch |
| T18 | Tocchi del palmo sullo schermo con le prese «a paddle» (schermo dalla parte del palmo) | A | A (TT, PB) | nel tennis i tocchi sullo schermo bloccato causavano buchi da ~200 ms (correlazione 0,87) [M] | buchi per minuto per sport e per presa | prova di 10 minuti su Android prima di foto e animazioni (`TABLE_TENNIS_GAME_DESIGN.md` §14); app Android con buffer allo stand; in alternativa dorso = faccia del dritto | B, C |
| T19 | Lato del colpo non leggibile dal verso del gesto con il telefono dritto nel pugno | A | A (TT, PB) | asse del colpo quasi orizzontale (coseno 0,29 con l'alto) il 28/10 [M]; lato dal gesto giusto nell'83% con assi corretti [M] | replay etichettato per lato | due indizi a voto (TT), lato dalla palla (PB); decisione con i dati della fase 3 | B, C |
| T17 | Simulatori con assunzioni sbagliate (telefono finto) | M | A | telefono finto con gli assi sbagliati, CI rossa 6 giorni [M] | prove di contratto sui dati veri | ogni simulatore è provato contro registrazioni vere (come `platform-*.test.mjs`) | A |

## 2. Prodotto ed esperienza

| # | Rischio | P | I | Rilevamento | Mitigazione | Resp. |
|---|---|---|---|---|---|---|
| P1 | Impugnatura scomoda o insicura | M | A | osservazione nel playtest (`PLAYTEST_PROTOCOL.md` §4), domande | una sola presa insegnata per sport con foto + animazione verificata; alternative per chi non riesce | B–E |
| P2 | Movimenti troppo ampi o pericolosi (golf, bowling) | M | A | incidenti, telefoni caduti, spazio | modalità compatta di base; laccio obbligatorio allo stand; spazio in metri; parole che non invitano a lanciare | D, E, Utente |
| P3 | Tutorial insufficiente | A | A | «capisce quando il sistema è pronto?», tentativi prima di capire | tutorial ≤ 60 s dimostrativo; prova senza punteggio; feedback sul perché | B–E |
| P4 | Troppa complessità per utenti occasionali | A | A | abbandoni, tempo al primo tiro | gesti v1 ridotti; aiuti; modalità semplificata; numeri tecnici solo in modalità avanzata | B–E |
| P5 | Dipendenza da un solo modello di telefono | A | A | dispositivi nel registro (classe aggregata) | matrice dei dispositivi; telefoni dello stand scelti e verificati | A |
| P6 | Sport «clone» del tennis (stessa gesture, cambio di grafica) | M | A | revisione dei GDD contro la matrice del movimento | identità e primitive diverse per sport (`SPORTS_COMPARISON.md`) | Orch |
| P7 | Regole confuse (mescolare federazioni o versioni) | B | M | revisione | modalità dichiarate e configurabili, fonte e edizione nei GDD | B–E |

## 3. Esecuzione

| # | Rischio | P | I | Rilevamento | Mitigazione | Resp. |
|---|---|---|---|---|---|---|
| E1 | Conflitti tra agenti (stessi file, interfacce divergenti) | M | A | conflitti di merge, prove di contratto rosse | aree di scrittura esclusive (`MULTISPORT_ARCHITECTURE.md` §9.1); contratti cambiati solo dall'orchestratore; worktree per agente | Orch |
| E2 | Refactor eccessivo del tennis | M | A | diff su file del tennis | elenco dei file congelati; estrazioni solo in fase 6 sotto le impronte | Orch |
| E3 | Duplicazione di logica tra i giochi | M | M | revisione | primitive e nucleo condivisi; un modulo per una sola sorgente | Orch |
| E4 | Interferenza con il lavoro della fiera su `natpf-simulator` | M | A | fetch prima di ogni passo | multisport su branch propri; unione solo con il sì dell'utente; solo cartelle nuove | Orch, Utente |
| E5 | Lavoro perso (branch o registri solo in locale) | M | A | B77 perso, registri del 20–21/11 persi [M] | push dopo ogni passo verificato; dati in spazio durevole | tutti |
| E6 | Limiti d'uso e macchina condivisa (4 processori) | A | M | interruzioni | file di ripresa (`AGENT_HANDOFF.md`); al più due agenti insieme | Orch |
| E7 | Effetti non attribuibili nei playtest (più cambi insieme) | A | M | due cambi il 21/11 [M] | una variabile per giornata; confronto con controllo | Orch |
| E8 | CI rossa ignorata; prova instabile nella suite del gioco | M | M | `natpf-rimbalzo-b82.test.mjs:185` fallisce solo nella suite completa (29/11) | backlog MS-T-01; controllo della CI a ogni passo | Orch |
| E9 | Diritti e marchi (nomi di eventi, giochi commerciali) | B | A | revisione dei testi | regole di `CLAUDE.md` (nessun nome di gioco commerciale, marchi autorizzati) | Utente |
