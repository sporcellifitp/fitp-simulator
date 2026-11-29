# A5 · Evidenze e lezioni apprese dal telefono-racchetta (NATPF Simulator)

Audit in sola lettura della documentazione e della storia git di `/home/user/fitp-simulator`, ramo
`claude/vibrant-cerf-nvguw5` = `origin/natpf-simulator` @`7714fbff` (1.647 commit, 24/09–29/11/2026). Scopo: ricostruire
le lezioni apprese sul controller telefono (e sullo stand) con le evidenze, come base per ping pong, pickleball, golf e
bowling. Nessun file del repository è stato modificato; solo `git log`/`git show` in lettura.

## 0. Legenda, metodo e avvertenze

| Segno | Significato |
|---|---|
| **[MR]** | **Misurato su dati reali**: registro dello stand (Worker), diagnostiche di sessioni vere, campioni grezzi veri del telefono. Fonte `file:riga` o commit. |
| **[MS]** | **Misurato su simulazione**: telefono e braccio simulati, banchi del motore senza grafica, prove nel browser con sensori finti, rete finta. Sono numeri veri del codice, **non** misure di persone. |
| **[OQ]** | Osservazione qualitativa: segnalazione dell'utente/operatore dello stand, foto, video guardato. Fonte. |
| **[IP]** | Ipotesi, con l'autore: *(agente)* = scritta nei documenti dagli agenti del progetto; *(utente)*; *(A5)* = di questo audit. |
| **[MANCA]** | Il dato non è nel repository. |

Avvertenze generali.
- Quasi tutto il lavoro è verificato **solo** in simulazione: i documenti lo dicono in quasi ogni blocco («Non verificato:
  telefono vero, Windows, ledwall, persone vere»; regola «Non fingere», `docs/PIANO_LAVORI.md:58-59`).
- I registri veri dello stand stanno **fuori dal repository** (privacy; il repository è pubblico). Qui ci sono solo gli
  aggregati scritti nei documenti. Alcune analisi e alcuni registri sono andati persi (§7).
- Nessuna misura ha l'**intenzione** di chi gioca (cosa voleva fare): la precisione «per tipo di colpo» sui dati veri
  non è calcolabile; ci sono solo distribuzioni e indizi.
- Gli intervalli di confidenza calcolati da A5 (Wilson, 95%) sui colpi sono **ingenui**: i colpi di una stessa partita
  non sono indipendenti, quindi gli intervalli veri sono più larghi.
- Nessun dato personale riportato: niente nomi di visitatori, niente indirizzi, niente account.

---

## 1. Sintesi in 12 punti

1. **La latenza di rete in LAN non è il problema.** Dal picco del gesto al PC: p50 38 ms, p90 47 ms [MR,
   `docs/NATPF_DIAGNOSI_2026-10-23.md:50`]. I problemi sono *quale* movimento è il colpo e *quando* il gioco lo
   applica (`:54-55`).
2. **Errore ricorrente n. 1: la preparazione (apertura) letta come colpo, e il colpo vero scartato.** Visto almeno 5
   volte: v0.7 (14–15/10), 22/10 (13 colpi forti persi), 23/10 (7 dei 10 gesti scartati erano colpi veri), 30/10
   (3 colpi su 13), fiera 18–19/11 («gesto doppio»). Corretto più volte in codice, **mai rimisurato** su persone dopo
   la correzione.
3. **I visitatori colpiscono in anticipo, in modo sistematico**: +49 ms di mediana (una persona, 22/10), +116–121 ms di
   mediana a Torino (587 partite, 84–91% dei colpi in anticipo) [MR]. Correzione di +100 ms solo in fiera (B56); dopo,
   media ancora +80–90 ms e «Perfetto» ~25% (18–19/11) [MR]: effetto della correzione non dimostrato.
4. **La direzione dalla «cima» del telefono non è affidabile nell'uso vero**: metà dei colpi entro ±52–60°, il 55–62%
   oltre 45°, il 63% del rumore è uniforme su tutto il giro [MR]. La palla la dirige il **momento del colpo**
   (rango 0,76–0,86 contro 0,35–0,46). Decisione: B36.1 «cima comanda» ferma.
5. **Assi del giroscopio letti nell'ordine sbagliato su Chrome Android** (scoperto il 20/11, a fiera quasi finita, dai
   campioni grezzi del 28–29/10): errore della gravità prevista 5,2° contro 20,7° [MR]. Le soglie erano tarate sull'ordine
   sbagliato: correggere cambiava il tipo nel 50–58% dei colpi [MR, rigiocati].
6. **Le piattaforme differiscono nei segni dei sensori**: Safari iPhone dà l'accelerazione con il segno opposto a Chrome
   Android (lato giusto 1 volta su 12 contro 7/8–14/16 su Android) [MR, 29/10].
7. **La calibrazione esplicita non regge la coda dello stand**: sostituita da «calibrazione giocando» (~10–15 s) [OQ
   utente, MS]. Sui dati veri metà dei giocatori non imparava niente (none 49%) [MR]; dopo la correzione ok+full 64% → 76%
   (giorni diversi, confondenti) [MR].
8. **I guasti in fiera sono di sistema operativo e di rete, non di gioco**: schermo spento (36 buchi ≥ 1 s su 36),
   tocchi sullo schermo che fanno buchi da ~200 ms (correlazione 0,87), uscita da Chrome, Wi-Fi tra la folla, sensori
   dell'app persi per 118 partite [MR]. Risposta: app Android dello stand, blocco del telefono, rete dedicata; gran parte
   **non verificata** su telefono vero.
9. **Lo stand ha regole sue**: staff con il solo mouse, scorciatoie da tastiera che non funzionano sul PC noleggiato,
   telefoni dello stand abbinati una volta, chiosco che non deve scollegare, fino a 12 versioni pubblicate in un giorno
   (13/11) con aggiornamento automatico → serve il «torna alla versione di prima» (B55).
10. **I dati raccolti bastano per aggregati, non per un playtest serio**: niente etichette d'intenzione, niente
    identificativo del visitatore, niente modello del telefono, niente misure soggettive; più cambi nello stesso giorno
    (confondenti); registri e analisi persi in uno scratchpad.
11. **I simulatori codificano assunzioni sbagliate**: il telefono finto mandava l'ordine W3C degli assi; la CI è rimasta
    rossa 6 giorni (22→28/11) senza che nessuno se ne accorgesse.
12. **Processo multi-agente**: file di ripresa e commit «IN CORSO» hanno salvato il lavoro dopo ≥ 10 interruzioni; le
    revisioni indipendenti hanno trovato difetti veri; si è perso lavoro quando i rami restavano solo in locale.

---

## 2. Cronologia delle lezioni sul controller telefono

Tipo di effetto: [MR] reale, [MS] simulato, [OQ] qualitativo. «—» = nessuna misura dopo.

| Data | Cosa non funzionava (evidenza) | Cosa è stato cambiato | Effetto misurato |
|---|---|---|---|
| 14–15/10 (v0.7→v0.8) | Apertura mandata come colpo, colpo vero nei 380 ms di pausa; soglia fissa 380 °/s che perde gli swing di braccio; potenza relativa al dritto di prova (rovescio 480 °/s dopo una prova a 1100 → potenza 0,157 = smorzata); colpo giudicato sullo swing con finestra ±110 ms [MS, `docs/v0.8-racchetta.md:15-24`] dopo una prova utente [OQ] | Colpo giudicato sulla palla, finestra −280/+220 ms, potenza dal colpo tipico, direzione dal tempo (`e4a798e2`) | [MS] con errore umano di 80 ms: 25 punti su 59 persi per errori propri **prima**; dopo: — |
| 15–16/10 | Timestamp del P2 in ms confrontati con secondi di partita; contatto con due criteri diversi (cue e giudizio); test reale: «Anticipo» con la palla vicina alla mano [OQ, `docs/archivio/NATPF_GESTURE_CONTACT_2026-10-16.md:3`] | Orologi in secondi di partita, picco originale conservato, un solo modello di contatto (`docs/NATPF_TIMING_BLOCK1_2026-10-16.md:37-43`); calibrazione da 14 gesti obbligatori a riposo + 4 gesti (`docs/NATPF_PLAYABILITY_2026-10-16.md:8`) | [MS] griglia di 48 combinazioni (30/60/120 fps, 0–320 ms) verde; persone: — |
| 20/10 | Calibrazione impossibile con il polso che prona (168 combinazioni su 432) [MS]; colpi consegnati tutti insieme al ritorno della rete | Verso dalla rotazione netta attorno alla verticale (`netTurn`); colpi oltre 0,6 s dal picco ignorati; calibrazione in campo guidata dal telefono (`docs/NATPF_GESTI_E_LATENZA.md` §8) | [MS] `natpf-training-flow` 5/9 → 13/13; `natpf-phone-blackout` 3/3 KO → 6/6 |
| 21/10 | Colpo sul solo canale affidabile: con perdite p99 153–293 ms via internet, 34–66 ms in LAN [MS, `docs/NATPF_APP_NATIVA_E_TRASPORTI.md:21`] | Tre copie sul canale senza ritrasmissione + una sull'affidabile | [MS] p99 6–15 ms, 0 colpi oltre 50 ms (`:41-48`). App nativa: guadagno stimato ~13 ms, Bluetooth nessuno (`:9`) |
| 22/10 (1ª diagnostica vera, 119 s) | Mano del telefono ≠ mano del gioco; `dir = 0` in 61/61 colpi; mira satura in 22/54; 11/11 servizi «POWER SERVE» qualunque gesto; 13 colpi forti (900–1874 °/s) persi dopo una preparazione; tempo +49 ms mediana, p90 +206 ms [MR, `docs/NATPF_RACCHETTA_VIRTUALE.md:65,118,139,216`] | Una sola mano decisa dal PC; verso dalla gravità senza calibrazione; direzione dal tempo; finestra d'impatto; servizio dal gesto (lancio + battuta); esito deterministico; colpo forte opposto entro 1,2× sostituisce la preparazione (P1–P11) | [MR] rigiocando i campioni grezzi: 39/40 colpi uguali alla partita (verifica della catena); dopo il cambio sulle persone: — |
| 23/10 (2ª diagnostica vera, 173,8 s, 81 colpi) | Dritto di calibrazione 143 °/s contro 1005 °/s in partita → soglie al livello del rumore: 28/81 gesti accettati sotto 200 °/s; 7 dei 10 gesti scartati erano colpi veri dopo un gesto debole; 12/14 palle corte da micro-movimenti; mira satura 26/67; contatto 0,12 s dopo il rimbalzo; 5/10 punti persi senza gesto registrato [MR, `docs/NATPF_DIAGNOSI_2026-10-23.md:65,81,105,121,132,162`] | T1 soglie in proporzione al più forte + colpo tipico imparato giocando + squilibrio > 3,5× rifiutato; T2 attesa del colpo vero fino a 0,22 s (0,3 al servizio); T3 palla corta ≥ 15° d'arco; T4 pallonetto solo con salita vera; T6 piatto pesato con l'affidabilità; T7 presa di taglio; A1–A4 schermo e pausa (`cf3a27db`) | [MS] test con gli episodi ricostruiti; prova fisica «da fare» (`:267-271`), mai riportata |
| 23/10 sera | Pallonetti e palle corte «quasi mai riusciti» [OQ]; il telefono scartava i gesti verticali | Gesti verticali senza verso accettati; tremolio del passo «fermo» max 30 °/s (era 300); esercizi che imparano il proprio pallonetto (`3f84f1a`, `da5d1b0`) | [MS] banco di 96 gesti verticali: 44 → 94 riconosciuti, 0 persi (`docs/NATPF_SEGNALAZIONI_2026-10-23_SERA.md:88-90`); il commit dichiarava 8/8, la CI ha trovato 8/9, poi 9/9 (`:100-116`) |
| 28/10 | Rovescio del match point (957 °/s) scartato per «verso» con l'asse quasi orizzontale; 16 gesti «debole»; direzione «quasi sempre centrale» (anticipo + piatto si annullano) [MR, `docs/archivio/WORK_PROGRESS_fino_al_2026-11-04.md:269-290`] | Verso dalla verticale da coseno 0,1; soglia al 40% del proprio colpo nel verso atteso | [MR] rigiocata: il rovescio del match point diventa rovescio, gli altri uguali (`session-28-10.test.mjs` con campioni veri) |
| 29/10 | Stesso schermo: dopo schermo spento e «Ricalibra» il telefono non tornava «Pronto»; calibrazione che parte troppo presto e vede movimenti non fatti [OQ]; P2 fermo 16 s con il canale vivo [MR]; iPhone con dritto/rovescio invertiti (concorde 1/12 contro Android 7/8, 14/16, 9/12) [MR, `…WORK_PROGRESS_fino_al_2026-11-04.md:847`]; centro della mira dai colpetti lontano 25–150° dai colpi veri [MR] | Conferma della calibrazione a partita in corso; `CAL.lead` 1,5 s + 0,6 s di quiete; salute del telefono e «Ricollega»; `motion-sign.js` (segno iPhone −1, `8e6cfcb`); centro mira verificato sui primi 4 colpi veri | [MS] simulazione iPhone: lati come Android; [MR] ripasso dei registri: mire più equilibrate (es. rovesci 7/3 → 6/6); iPhone vero: mai provato |
| 29/10 notte | Telefono del P2 (Pixel, via Cloudflare) che **ripeteva «Connessione persa»** [OQ, `git show 4b28d3a`] | Il PC chiudeva i collegamenti lenti (TURN) prima dell'apertura del canale: tempi da 6 s dall'apertura, STUN/TURN in TCP, motivo sul telefono | [MS] collegamento in 5–9 s nel browser; rete dell'amico: non verificata |
| 30/10 | Un gesto preliminare morbido prende il posto del colpo vero: 3 colpi su 13 (diagnostica 142317) [MR, `…WORK_PROGRESS_fino_al_2026-11-04.md:1074`] | Decisione sui gesti morbidi rinviata di ~60–70 ms (`SOFT`) | — |
| 04/11 | Presa «a martello» innaturale [OQ utente] | Presa nel palmo dalla foto dell'utente, con rollback | [MS] presa nuova 516/540 gesti giusti, tutti i 24 errori piatti letti top spin (`docs/PIANO_LAVORI.md:236-241`) |
| 05–06/11 (B9) | Schermo del telefono spento: nessun browser dà i sensori a pagina nascosta | Wake Lock ripreso, pausa immediata sul PC, ripresa automatica, velo; «Pronto» non più con lo schermo spento (`3ef25ed0`) | [MS] prove nel browser; telefoni veri: mai (`docs/PASSAGGIO_CONSEGNE.md:221`) |
| 07/11 (B10, B12) | Le palle corte insegnavano la «salita abituale» (tagliati/piatti poi letti top spin); dopo 4 palle corte il dritto letto piatto (forza 0,69 contro 0,51) | Il colpo tipico impara solo dai colpi normali | [MS] test che falliscono senza la correzione |
| 08/11 (B15) | «Tutti gli scambi vanno quasi sempre nella stessa direzione» [OQ]; 8 asimmetrie per i mancini (A–H) [codice] | Forza → velocità e profondità; centro della mira con isteresi; mancini a specchio in tutta la catena | [MS] il 2° giro aveva un difetto **bloccante** trovato dalla verifica (misure che mescolavano le partite): tornato al centro della mira di prima (`docs/b15/audit-colpi.md:14-18`) |
| 09–10/11 (B17) | Gesti del tutorial diversi dai gesti veri | Gesti misurati dal video dell'utente (MediaPipe Pose, 887 fotogrammi), presa «racchetta» (`GRIP_STYLE = 'racchetta'`) | [MS] fedeltà del tutorial col rilevatore vero (1416/1440 sui semi diversi dal 7, `docs/b17/STATO-B2.md`) |
| 12/11 (B28, allo stand) | «Se ho tanta gente, la calibrazione ogni volta me la rallenta… togli il check che uno deve aver fatto quel gesto» [OQ, `docs/b28/calibrazione-giocando.md:3-8`] | Calibrazione giocando: scambi di prova (2 colpi per lato, ≤ 6 palle o 14 s), profilo da capo per ogni visitatore, niente blocchi | [MS] tocchi fino alla prima palla 13 → 9 (CPU), 19 → 11 (stesso schermo); «Gioca» → primo punto 11,4–11,6 s (`:28-36`) |
| 13/11 (B35a, collaudo vero) | «Dritto per incrociare → lungolinea»; «molti colpi uscivano» [OQ, `docs/b35/precisione-telefono.md:3-7`] | Tre cause: direzione del piatto non girata con i sensori al contrario; centro della mira che inseguiva la mira tenuta; ritardo dello schermo non misurato → ritardo abituale (max 0,1 s) | [MS] incrociato → lungolinea 25% → 0%; con 1,2 finestre di ritardo giusti 27% → 66% (`:200-203, 245`); [OQ] utente dopo la 13.9: «direi bene» (`docs/PROJECT_MEMORY.md:914`) |
| 13/11 (B37) | Il «Fuori» si diceva al colpo, prima che la palla cadesse: «è brutto che tu anticipi» [OQ] | Verdetto (scritta, anello, vibrazione) all'atterraggio | [MS] prima 4–11 ms dopo il colpo; dopo 515–968 ms, nello stesso fotogramma dell'atterraggio (`docs/b37/collaudo-13-11-bis.md`, `docs/b37/misure/*.json`) |
| 13–16/11 (Torino) | Cima imprecisa; 84–91% dei colpi in anticipo [MR, `docs/b36/misure-torino.md:15-32`] | B36.1 ferma; trofei ritarati sui dati veri; B56: +100 ms solo in modalità fiera | [MR] trofei: bronzo 10–16%, argento 1,7–3,5%, oro 0,3–0,9% sui 753 lati (`:40-47`) |
| 14/11 (B45, B46) | Telefono che si scollega a schermo acceso tra la folla [OQ]; dritto/rovescio scambiati dal primo colpo nello stesso schermo [OQ] | Vita 10 s (era 5), ritentativi senza fine in LAN, chiosco che non scollega più, motivo di ogni caduta nel registro; mano con doppio tocco, tocchi che votano il segno solo in certe pagine, riga «tel» | [MS] rete finta: buchi fino a 3,5 s senza cadute, ≥ 5 s caduta sempre (`docs/b45/telefono-che-si-scollega.md:31-36`); dopo B45.1 bui di 3/7/12 s nel browser; rete vera: — |
| 15–16/11 (B51, B52) | Visitatori che toccano il display, chiudono il browser, escono da Chrome [OQ, `docs/b51/telefono-bloccato.md:3-6`] | Blocco del telefono in partita; app Android «NATPF Racchetta» con «Fissa app»; 1.0.0 si chiudeva sul lettore QR → 1.0.1; schermo vuoto senza certificato → 1.0.2 | [MS] prove nel browser 12/12; app: crash reale [OQ] corretto in giornata |
| 17/11 (B61) | «Dritto e rovescio invertiti a volte» [OQ] | Non riprodotto; campo `pl` (lato della palla) nel registro | (misurato il 18–19/11, sotto) |
| 18–19/11 (325 partite) | Calibrazione none ~50%; lato del colpo ≠ lato della palla ~36%; `cf` sempre 0,45; accelerazione satura nel 97% delle partite; buchi 100–300 ms in 137/437 telefoni-partita (correlazione 0,87 con i tocchi); 36/36 buchi ≥ 1 s con lo schermo spento; anticipo medio +80–90 ms; Wi-Fi mai registrata [MR, `docs/TRACCIA_PASSI.md:198-206`, `docs/b71/sensori.md:12-15`] | B71: scambi di prova che imparano da ogni colpo; segno girato solo con 6/8 voti (fiera); verso attorno al picco con confidenza; lato dalla palla con verso incerto; «Perfetto» asimmetrico (0,55 in anticipo); app 1.0.5 con sensori nativi e schermo che si riaccende | [MR-ricalcolo] none 50% → ~11% (stima sul registro, `docs/b71/gesti.md:24-27`); Perfetto 25,7% → 34,4% simulato sui `tu` veri (`docs/b71/registro-tempo.md:54`) |
| 20/11 (B73, B74) | Cima ±58° come a Torino; indizio sugli assi [MR, `docs/b73/misure-fiera-18-19.md:14-23`] | Verifica degli assi su 7 registrazioni vere; correzione dietro voce dello staff spenta | [MR] errore 5,2° (ordine Chrome) contro 20,7° (codice) e 15,2° (senza giroscopio); 7/7 registrazioni (`docs/TRACCIA_PASSI.md:293-303`) |
| 21/11 (prova allo stand) | — | «Assi: Corretti» + «Direzione: Nuova» accese allo stand | [MR, confronto 20/11 vs 21/11] verso incerto 34,4% → 12,5% (−21,9 punti, IC [−24,2; −19,6]); lato dal gesto 63% → 83%; colpi a vuoto 13,6 → 9,2 per 100; calibrazione ok+full 64% → 76%; parte opposta 32,1% → 28,8% (non dimostrato) (`docs/TRACCIA_PASSI.md:323-337`) |
| 21–22/11 | Sensori dell'app persi per 118 partite (ritorno al browser definitivo) [MR]; pallonetti con forza > 0,70: 56% e 59% [MR, `docs/TRACCIA_PASSI.md:398-403`]; re-abbinamento che richiedeva di cancellare i dati dell'app [OQ] | B77: «Corretti» di base, regola «pallonetto da gesto forte», sensori dell'app che tornano; B76 «Nuovo abbinamento» | [MS] 54/128 pallonetti da gesto forte → 0 (`docs/b77/riconoscimento.md`); la 22.1 non è mai stata usata allo stand (`docs/TRACCIA_PASSI.md:398-400`) |
| 28/11 (B90) | Prova CI «training flow» rossa dal 22/11 | Il telefono finto mandava gli assi nell'ordine W3C: corretto il telefono finto, non il gioco | [MS] 17/21 → 21/21 |

---

## 3. Dati quantitativi disponibili

### 3.1 Latenza

| Tratto | Valore | Tipo e fonte |
|---|---|---|
| Riconoscimento sul telefono (picco → invio) | p50 31 ms, p90 39, p99 49 | [MR] 23/10, 81 colpi, `NATPF_DIAGNOSI_2026-10-23.md:47` |
| Consegna in LAN | p50 6 ms, p90 9,4, p99 17,7 | [MR] `:49` |
| Totale picco → PC | p50 38 ms, p90 47, p99 298 (i 4 gesti trattenuti di proposito) | [MR] `:50` |
| Orologio telefono/PC | viaggio p50 9 ms, p99 42, max 104; deriva 11,9 ppm, residuo 0,8 ms | [MR] `:51` |
| Riconoscimento e consegna (22/10) | 31,8 ms e 6,7 ms, nessuna caduta | [MR] `NATPF_RACCHETTA_VIRTUALE.md:244-250` |
| Rete con perdite (3–8%) | prima p99 153–293 ms (internet), 34–66 ms (LAN); dopo le tre copie p99 6–15 ms | [MS] `NATPF_APP_NATIVA_E_TRASPORTI.md:41-48` |
| Disegno e schermo | 16–33 ms del browser, televisore 10–150 ms | [IP agente] stime non misurate, `NATPF_APP_NATIVA_E_TRASPORTI.md:13-25` |
| Ritardo del ledwall | 0 su tutte e due le postazioni (mai misurato) | [MR del valore salvato] `docs/b71/registro-tempo.md` §3c |
| Latenza in fiera (`lat.arr/ris` p50/p90/p99, B66) | **[MANCA]**: i campi esistono dal formato 3 (18/11), i valori veri non sono riportati in nessun documento | `docs/b66/registro-sensori.md:64-71` |

Lettura (A5): i soli numeri reali di latenza vengono da **due** sessioni di una persona in LAN (22 e 23/10). I picchi p99
sono dovuti a scelte del gioco (attesa del colpo vero), non alla rete. La latenza percepita «gesto → schermo» non è mai
stata misurata (nessun video a 240 fps).

### 3.2 Frequenza dei campioni e qualità dei sensori

| Misura | Valore | Fonte |
|---|---|---|
| Frequenza (browser, 22–23/10) | 59,9 Hz mediana, intervallo p95 16,9 ms, p99 17,3 ms, nessun buco > 50 ms | [MR] `NATPF_DIAGNOSI_2026-10-23.md:46`, `NATPF_RACCHETTA_VIRTUALE.md:247` |
| Frequenza in fiera (app 1.0.4 → Chrome) | 60 Hz esatti (16 ms dichiarati) | [MR] `TRACCIA_PASSI.md:203` |
| Buchi 100–300 ms (moda 200–220) | 137/437 telefoni-partita = 31,4% (IC A5 27,2–35,8%); 85 partite sotto 50 Hz | [MR] `docs/b71/sensori.md:12` |
| Buchi e tocchi sullo schermo bloccato | correlazione 0,87; 0,14 buchi/min senza tocchi, 15,9/min con > 50 tocchi | [MR] stessa riga; causa: [IP agente] priorità dell'input in Chromium |
| Buchi ≥ 1 s | 36 su 36 con lo schermo spento (tasto d'accensione premuto impugnando; P1 23, P2 30 schermi spenti; pause 5–8 s) | [MR] `docs/b71/sensori.md:13` |
| Accelerazione satura | 423/437 telefoni-partita (96,8%); 1,95% dei campioni; 5,8 campioni per gesto | [MR] `docs/b73/misure-fiera-18-19.md:152-160` |
| Effetto della saturazione | nei registri nessun effetto visibile su tipo, lato, «Perfetto», km/h a parità di forza [MR]; telefono simulato a 8 g: tipo diverso in 12/540 gesti (2,2%), lato mai [MS] | `docs/b73/misure-fiera-18-19.md:182-226` |
| Telefoni a 30 Hz | possibili in risparmio energetico | [IP agente] `NATPF_GESTI_E_LATENZA.md:186`; [MANCA] misura |

### 3.3 Tempo del colpo (anticipo/ritardo)

| Sessione | Valore | Fonte |
|---|---|---|
| 22/10 (1 persona, Leggenda) | mediana +49 ms, p90 +206 ms (in anticipo) | [MR] `NATPF_RACCHETTA_VIRTUALE.md:118` |
| Torino 13–16/11 | 84–91% dei colpi in anticipo; errore medio +105…+221 ms; «Perfetto» 23% dei top spin | [MR] `docs/b36/misure-torino.md:29-32` |
| Torino, per velocità della palla | +116–121 ms di mediana a 30–75 km/h; 179 ms a 15 km/h, 246 ms sulle smorzate, 42 ms a 90 km/h, 87 ms a rete | [MR] `:59-62` |
| Fiera 18–19/11 (dopo B56) | media +80–90 ms (palla corta +179); «Perfetto» ~25% | [MR] `TRACCIA_PASSI.md:205` |
| «Perfetto» per numero di colpo | 18/11: 23,7 · 25,2 · 26,2 · 25,4%; 19/11: 23,2 · 23,6 · 26,3 · 36,4% | [MR] `docs/b71/registro-tempo.md` §2 |

Analisi (A5): l'anticipo è **quasi costante** con la velocità della palla (lo nota anche l'agente: [IP agente] «errore
di sistema più che visitatori impazienti», `misure-torino.md:62`). Dopo la correzione di 100 ms la quota di «Perfetto»
resta ~23–26%: o la correzione era già dentro il valore registrato, o non basta. Il documento non dice se `ms` registrato
include la correzione: **[MANCA]**. Il ritardo dello schermo non è mai stato misurato, quindi la causa (schermo, latenza
compensata male, persone) resta aperta.

### 3.4 Riconoscimento: lato, tipo di colpo, falsi positivi e negativi

**Lato (dritto/rovescio).**

| Misura | Valore | Fonte |
|---|---|---|
| Verso del gesto senza calibrazione (22/10) | `dir = 0` in 61/61 colpi | [MR] `NATPF_RACCHETTA_VIRTUALE.md:65` |
| Lato concorde con la palla, per piattaforma (29/10) | iPhone 1/12; Android 7/8, 14/16, 9/12 | [MR] `…WORK_PROGRESS_fino_al_2026-11-04.md:847` |
| Lato del colpo ≠ lato della palla (18–19/11) | ~36% (2111/5618 = 37,6% nella tabella B73); lato «aiutato» ~64% | [MR] `TRACCIA_PASSI.md:201`; `docs/b73/misure-fiera-18-19.md:86` |
| Cambi di segno del verso (18–19/11) | 147 cambi negli scambi di prova su 493; 74 cambi del rilevatore in partita | [MR] `docs/b71/gesti.md:35-36` |
| Con «Assi corretti» (21/11 contro 20/11) | verso incerto 34,4% → 12,5%; lato dal gesto 63% → 83%; parte opposta 32,1% → 28,8% | [MR] `TRACCIA_PASSI.md:329-332` |

**Tipo di colpo.** Sui dati veri non c'è l'intenzione: niente precisione per tipo [MANCA]. Ci sono distribuzioni e
indizi.

| Misura | Valore | Fonte |
|---|---|---|
| Distribuzione 22/10 (54 colpi) | 15 pallonetti, 15 tagliati, 4 palle corte, 20 normali; molti pallonetti con confidenza 0,05–0,49 | [MR] `NATPF_RACCHETTA_VIRTUALE.md:168` |
| Palle corte 23/10 | 14 lette palla corta, 12 sotto 200 °/s (micro-movimenti) | [MR] `NATPF_DIAGNOSI_2026-10-23.md:105` |
| Distribuzione 18.3 (terzili di saturazione) | top spin 34–39%, piatto 7–10%, tagliato 26–28%, pallonetto 11–14%, schiacciata 7–11%, palla corta 5–8% | [MR] `docs/b73/misure-fiera-18-19.md:193` |
| Cambio dopo «Corretti» (20→21/11) | top spin 40 → 55%, piatto 7 → 16%, tagliati 25 → 13%, pallonetti 14 → 7% | [MR] `TRACCIA_PASSI.md:326-327`; giudizio dell'agente: «in gran parte rumore» (`:332`) |
| Pallonetti 21/11 e 22/11 | 617 (7,5%) e 491 (6,8%); con forza > 0,70 il 56% e il 59% | [MR] `TRACCIA_PASSI.md:401-403` |
| Confidenza del tipo nel registro | 0,45 in 5.313/5.313 colpi (era del telefono, inutile) | [MR] `docs/b71/registro-tempo.md:13` |
| Precisione simulata | presa nel palmo 516/540; martello 216/240 → 240/240; gesti verticali 44/96 → 94/96; tutorial 1416/1440 | [MS] fonti in §2 |

**Falsi positivi e negativi** (solo sessioni con i campioni grezzi o con il registro).

| Tipo | Valore | Fonte |
|---|---|---|
| Falsi positivi (gesti piccoli accettati) | 28/81 gesti accettati sotto 200 °/s (14 nel lancio del servizio) | [MR] 23/10, `NATPF_DIAGNOSI_2026-10-23.md:65` |
| Falsi negativi (colpi veri scartati) | 22/10: 13 colpi forti persi dopo la preparazione; 23/10: 7 dei 10 «palla che si allontana»; 28/10: 16 «debole» + 2 «verso»; 30/10: 3/13 | [MR] fonti in §2 |
| Punti persi senza gesto registrato | 5 dei 10 punti persi (23/10) | [MR] `NATPF_DIAGNOSI_2026-10-23.md:121` |
| Colpi a vuoto in partita | 1.502 su 7.542 colpi (19,9%, 18–19/11), di cui 779 «tardi»; 13,6 → 9,2 per 100 colpi (20/11 → 21/11) | [MR] `docs/b71/registro-tempo.md:5,15`; `TRACCIA_PASSI.md:326` |
| Webcam (solo banco) | passanti fino a 15 colpi falsi al minuto; lato giusto 30% (destri) | [MS] `docs/NATPF_WEBCAM.md:9-16` |

**Direzione (cima del telefono).**

| Misura | Torino 13–16/11 | Fiera 18–19/11 | Fonte |
|---|---|---|---|
| Colpi con lo scarto della cima | non misurato | 51% (2866/5618) | [MR] `docs/b73/misure-fiera-18-19.md:51-65` |
| Metà dei colpi entro | ±52–60° | ±58° | idem |
| 9 su 10 entro | ±140–147° | ±149° | idem |
| Oltre 45° | 55–62% | 60% | idem |
| Peso del tempo nella mira | 72–77% | 78% | idem |
| Rango tempo → rimbalzo / cima → rimbalzo | 0,76–0,84 / 0,39–0,46 | 0,86 / 0,35 | idem |
| Rumore uniforme sul giro intero | — | 63% (modello normale + uniforme) | `:109-115` |
| Con «Corretti» (21/11) | — | metà entro ±63° → ±48° | `TRACCIA_PASSI.md:327` |

Analisi (A5): la dispersione della cima è **stabile** tra giornate, versioni e postazioni (±52–60° contro ±58°), quindi è
una proprietà del sensore/gesto e non rumore di misura. Un giro voluto di 15–25° si perde nel rumore: con 20° la palla
andrebbe dalla parte giusta 61 volte su 100 (50 = a caso) [MR-stima, `docs/b73/misure-fiera-18-19.md:18`].

### 3.5 Calibrazione: tempi ed esiti

| Misura | Valore | Tipo e fonte |
|---|---|---|
| Calibrazione con i gesti (29/10) | 1,5 s di attesa + 0,6 s di quiete prima del primo gesto | [codice] `PROJECT_MEMORY.md:416-418` |
| Criterio della calibrazione breve | entro 10 s con il tremolio simulato | [MS] `NATPF_RACCHETTA_VIRTUALE.md` P9 |
| Calibrazione giocando, «Gioca» → primo punto | 11,4–11,6 s colpendo; 16,3 s senza colpire | [MS] `docs/b28/calibrazione-giocando.md:30` |
| Scambi di prova fino a «Pronto per la partita» | 14,3–14,5 s | [MS] `docs/b35/collaudo-13-11.md` punto 4 |
| Conto alla rovescia aggiunto (B59) | +3,2 s | [MS] `docs/b59/conto-allenati.md:34-35` |
| Tempo vero allo stand | **[MANCA]** (nessuna durata della calibrazione riportata dai registri) | — |
| Esiti veri 18–19/11 | none 49% · partial 24% · ok 23% · full 2% (493 scambi) | [MR] `docs/b71/gesti.md:10` |
| Ricalcolo con la regola B71 | none 50% → ~11% | [MR-stima] `docs/b71/gesti.md:24-27` |
| 20/11 → 21/11 | ok+full 64% → 76% | [MR] `TRACCIA_PASSI.md:325` |
| Tocchi dall'apertura alla prima palla | singolo 20 → 13 → 9; stesso schermo 31 → 19 → 11; due computer 25 → 18 → 14 | [MS] B16, B28 |

### 3.6 Partite e visitatori (aggregati)

| Periodo | Partite | Dettaglio | Fonte |
|---|---|---|---|
| Torino 13–16/11 | **587** (13/11 15 · 14/11 125 · 15/11 251 · 16/11 196) | 552 finite (94,0%, IC A5 91,8–95,7), 34 abbandonate (5,8%, IC 4,2–8,0); contro la CPU 371 (63%), stesso schermo 216 (37%); tutte con il telefono; 99% a un game; durata media di una partita finita 74 s (metà sotto 66 s); nome inserito nel 64% | [MR] `docs/b36/misure-torino.md:9-11` |
| 17/11 | **[MANCA]** | registro chiesto, mai riportato | `docs/b61/collaudo-17-11.md:72` |
| 18/11 · 19/11 | 263 · 62 (= 325) | 5.618 colpi in partita + 1.924 negli scambi di prova; stesso schermo 292 (89,8%, IC 86,1–92,7); contro l'avversario 33; 416 colpi di mancini (7,4%) | [MR] `docs/b73/misure-fiera-18-19.md:34-42` |
| 20/11 | 171 (+2 di prova) | «oggi · classica» | [MR] `TRACCIA_PASSI.md:323` |
| 21/11 · 22/11 | 276 · 228 | «corretti · nuova» | [MR] `TRACCIA_PASSI.md:398-400` |
| **Totale registrato** | **1.589 partite** (somma A5; 17/11 escluso) | — | — |
| Visitatori unici | **[MANCA]**: il registro non ha identità; a Torino 753 «lati» di partite finite | `misure-torino.md:36` |

Analisi (A5): la quota di partite nello stesso schermo passa dal 37% (Torino) al 90% (18–19/11), probabilmente per la
modalità fiera con due telefoni dello stand (B41) [IP A5]. Il volume giornaliero varia molto (15–276 partite), quindi i
confronti tra giorni vanno pesati con il numero di partite e con i giorni della settimana [IP A5].

### 3.7 Dispositivi provati

| Dispositivo | Uso e risultato | Fonte |
|---|---|---|
| Samsung Galaxy S24 Ultra | telefono di prova dell'utente (fine ottobre): raggiunge il server LAN; prova fisica «demandata all'utente, non dichiarata completata»; è anche il modello del telefono disegnato nell'animazione 3D | [OQ] `docs/archivio/SESSION_HANDOFF_fino_al_2026-11-04.md:174`; `…WORK_PROGRESS_fino_al_2026-11-04.md:36,175` |
| Xiaomi 15T Pro | non raggiungeva il server LAN (causa non chiusa) | [OQ] `SESSION_HANDOFF_fino_al_2026-11-04.md:174` |
| Pixel (P2 di un amico) | «Connessione persa» ripetuta via Cloudflare | [OQ] `4b28d3a` |
| iPhone (P2, 29/10) | segno dell'accelerazione opposto: lato giusto 1/12 | [MR] `…WORK_PROGRESS_fino_al_2026-11-04.md:845-858` |
| Android con Chrome 156 | 7 registrazioni grezze del 28–29/10 (verifica degli assi); diagnostiche 30/10 e 08/11 (Android 10) | [MR] `docs/b74/verifica-assi.md:56`; `docs/b77/riconoscimento.md:102` |
| Telefoni dello stand | Android 17 + Chrome 157 nell'app 1.0.4 (18–19/11); modello non registrato | [MR] `docs/b73/misure-fiera-18-19.md:42` |
| Android 10 senza app | usato dopo il riavvio del PC del 21/11 | [MR] `TRACCIA_PASSI.md:335` |
| PC e webcam | portatile Windows (8 processori logici, GPU integrata, 1536×864) il 23/10; Lenovo E14; webcam Logitech C925e; PC dello stand noleggiato Windows 10 con GPU ignota; ledwall 2×2 da 1024×1024 | [MR/OQ] `NATPF_DIAGNOSI_2026-10-23.md:33-36`; `PIANO_LAVORI.md:90-94`; `PASSAGGIO_CONSEGNE.md:170` |

**Confronto per modello: impossibile.** Il registro salva solo «Android NN · Chrome NN» per privacy
(`registro_formato.js`, regole di riservatezza) e non ci sono misure per modello [MANCA].

---

## 4. Stato dei bug storici

| Bug | Evidenza | Stato | Come (commit/test/doc) | Cosa manca |
|---|---|---|---|---|
| **(a) Ciclo «pronto» ↔ «connessione persa»** | Nessun documento usa questa espressione; i casi più vicini: telefono del P2 che **ripeteva** «Connessione persa» (29/10, `4b28d3a`); telefono dello stesso schermo che **non tornava** «Pronto» dopo schermo spento + «Ricalibra» (29/10); telefono «Pronto» anche con lo schermo spento (`3ef25ed0`, 06/11); telefono che si scollega in fiera a schermo acceso (B45, 14/11); pausa del P2 che nel registro si chiudeva e riapriva ogni secondo (solo contabilità, B71) | **Risolto nel codice, non verificato sul campo** | `4b28d3a` (tempi di 6 s dall'apertura del canale, TURN in TCP); `natpf_split_ui._onCal` a partita in corso; `3ef25ed0`; B45.1 `506ec412`/`beaeead8` (vita 10 s, ritentativi senza fine, chiosco che non scollega, «Ricollega» solo se il telefono risponde) e B45.2 `7d45ada5`; prove `natpf-phone-blackout` parte D, `phone-reconnect`, `phone-link-net` | Rete vera della fiera; quante cadute al giorno e perché (i campi ci sono, i numeri non sono nei documenti); app 1.0.6 «Nuovo abbinamento» (B76) non provata su telefono vero |
| **(b) Telefono dopo lo spegnimento dello schermo** | Nessun browser dà i sensori a pagina nascosta (B9); in fiera 36/36 buchi ≥ 1 s con lo schermo spento, pause 5–8 s [MR]; sensori dell'app persi per 118 partite dopo cadute (21/11) [MR] | **Mitigato, non verificato** | Web: Wake Lock ripreso, pausa immediata, ripresa con conto alla rovescia, punto rigiocato (`cf3a27db`, B9); app 1.0.5 `RisveglioSchermo` (riaccende lo schermo dopo 0,3 s, tre spegnimenti in 20 s = spento apposta; wake lock parziale) `69a79525`, `5bfdd5ac`; B77 sensori dell'app che tornano (`0751815e`, test `sensori-nativi` «B77: un buco di 0,7 s…») | Misura sul telefono vero del tempo di riaccensione (protocollo in `docs/b71/sensori.md` §6 punto 4); iPhone; produttori diversi |
| **(c) Difficoltà dei colpi corti** (palla corta e colpi morbidi) | Palle corte da micro-movimenti (12/14, 23/10) [MR]; «pallonetti e palle corte quasi mai riusciti» (23/10) [OQ]; «palle corte quasi perfette» (29/10) [OQ]; palle corte che abbassavano la forza e cambiavano la lettura (B10, B12); palle corte «very early» = 43% delle palle corte, un lato su tre al contrario (B71) [MR]; cima delle palle corte la più dispersa (±74°, solo 33% con lo scarto) [MR] | **Risolto in parte; efficacia sulle persone non misurata** | T3 (≥ 15° d'arco, `cf3a27db`); `3f84f1a`/`da5d1b0` (gesti verticali, prototipi propri); B10/B12 (colpo tipico solo dai normali); T2.3 «palla corta che può sbagliare» con il perché (`33dc3fe8`); B71 `KEEP` solo dentro la finestra e gesti morbidi molto in anticipo = deboli (`a4e00b41`) | Una prova con colpi richiesti (prova guidata o Precision) mai fatta: non si sa se chi vuole una palla corta la ottiene |
| **(d) CPU in situazioni specifiche** | La CPU recupera tutto (5/10 punti persi su vincenti della CPU, 23/10) [MR]; corsa in avanti dopo il servizio nel 100% dei servizi [MS]; corsa a rete a vuoto (29/10) [MR]; Leggenda: «Perfetti» in rete per qualità minima, ace regalati dalla CPU che scattava nel verso sbagliato [MS]; servizio della CPU troppo uguale (68–72% al corpo a Bambini) [MS]; «CPU che vince sempre / perde sempre» per livello | **Risolto nei banchi; giudizio delle persone non misurato** | `186d8988` (risposta da fondo: a Leggenda punti in risposta 6,1% → 47,1% [MS]); `87c8075` corsa a rete; B16 Leggenda (`5ffa5305`, criteri `audit:legend` in CI, 69 criteri); B18.2 personaggi fermi e CPU che sbaglia per la pressione (`fd5f252f`); B48/B48.1 servizio della CPU vario; B42 scambio caldo | Aperto da documento: in corsa il piatto della racchetta della CPU va verso la palla meno della mano (`PASSAGGIO_CONSEGNE.md:151-152`); posa nell'allungo in corsa a Leggenda (6/7 nel browser, `TRACCIA_PASSI_fino_al_2026-11-18.md`); «Razzo troppo facile» (21/11) |
| **(e) Tracking durante il servizio** | 11/11 servizi «POWER SERVE» qualunque fosse il gesto (22/10) [MR]; servizio battuto da un gesto da 175 °/s con la battuta vera scartata (23/10) [MR]; 14 dei 28 gesti piccoli accettati erano nel lancio (23/10) [MR]; visitatori che non capivano di dover battere [OQ, B44/B72] | **Risolto nel codice; il rilevamento nel lancio non è rimisurato** | Servizio dal gesto: lancio + battuta, qualità dal punto più alto (`2f2a77d9`); T2 attesa 0,3 s al servizio; gesto debole dopo il lancio ignorato; B48 direzione dal tempo rispetto al colmo; B44 icona del lancio; B72 casella che lampeggia e alone dopo 3 s; in fiera batte sempre il visitatore (B47); registro: servizio senza tempo segnato come tentativo (`5ef4a972`) | Quota vera di lanci a vuoto e di servizi «sbagliati»: nel registro c'è la riga «servizio» (km/h: mediana 87, 9 su 10 sotto 107 a Torino [MR]), ma i lanci a vuoto non sono riportati [MANCA] |
| **(f) Rovescio letto come dritto** | §3.4: iPhone 1/12; lato ≠ palla ~36% (18–19/11); «invertiti a volte» (17/11) [OQ]; ordine degli assi sbagliato su Android [MR] | **Migliorato, non chiuso** | `8e6cfcb` segno iPhone; B15 specchio; B46 (`natpf-b46-lato-sicuro`: mano con doppio tocco, tocchi che votano solo in certe pagine; caso SEGNO «reso visibile, non chiuso», `docs/b46/lato-sicuro.md:25-28`); B71 segno di fiera 6/8 voti, verso attorno al picco, lato dalla palla con verso incerto; B74/B77 «Corretti» di base (`5d70cde`) | Con «Corretti» la parte opposta su tutti i colpi resta 28,8% (non dimostrato il calo) [MR]; la 22.1 con «Corretti» di base non è mai stata usata allo stand; iPhone senza dati grezzi |
| **(g) Mancini** | Calibrazione che chiedeva prima il rovescio al mancino; webcam per due e stesso schermo con il lato del destro; racchetta animata con la regola del destro (8 asimmetrie, `docs/b15/audit-mancini.md` §2); in fiera 416 colpi di mancini: cima ±51° contro ±59° dei destri [MR] | **Risolto nel codice e nei test; dati veri scarsi** | B15 (`natpf-mancini.test.mjs` 13 prove, `natpf-mancini-mondo` 5); B46 «Mancino» visibile e doppio tocco; «Nuovo giocatore» rimette destro | Nessuna misura vera di lato/tipo per i mancini oltre la cima; mano cambiata per sbaglio = una delle cause del bug (f) |

---

## 5. Lezioni per categoria

### 5.1 Dipendenti dal dispositivo e dal sistema operativo

- **Il riferimento dei sensori va verificato su ogni piattaforma con dati grezzi veri.** Safari iPhone: segno
  dell'accelerazione opposto [MR 29/10]. Chrome Android: `rotationRate` con alpha = x, non z come W3C [MR 20/11]. Il
  secondo errore è stato trovato dopo **un mese** e dopo la fiera, perché i test usavano un telefono simulato con la
  stessa assunzione sbagliata [MR + MS, B74, B90].
- **Saturazione dell'accelerometro**: presente nel 97% delle partite, ma pesa poco se tempo, forza e verso vengono dal
  giroscopio [MR + MS, B73]. Regola utile: le decisioni critiche sul giroscopio, l'accelerazione solo per la forma.
- **Frequenza**: 60 Hz con il browser; l'app nativa può dare di più ma «Fase B (200 Hz): non fatta» (`docs/b71/sensori.md`
  §4). Il guadagno stimato di un'app nativa sulla latenza è ~13 ms [IP agente, `NATPF_APP_NATIVA_E_TRASPORTI.md:9`].
- **Schermo spento e pagina nascosta**: nel browser i sensori si fermano, senza rimedio; solo un'app nativa riaccende lo
  schermo [codice + doc B9, B71].
- **Tocchi sullo schermo**: votavano il segno dei sensori e (col blocco B51) si associano a buchi da ~200 ms
  (correlazione 0,87) [MR]. Una correzione di UX (blocco dei tocchi) ha avuto un effetto collaterale sui sensori.
- **WebView e certificati**: l'app 1.0.0 si chiudeva sul lettore QR (classe mancante), la 1.0.1 restava bianca senza il
  certificato del PC [OQ, `docs/WORK_PROGRESS.md:53-87`]. Serve un controllo automatico delle classi (`controlla-classi.mjs`).
- **Modello del telefono non registrato** → nessuna lezione per modello è possibile [MANCA].

### 5.2 Dipendenti dalla connessione

- In LAN la rete conta poco (consegna p50 6 ms) [MR]; con perdite di pacchetti conta molto se il colpo aspetta la
  ritrasmissione → **mandare il colpo in più copie su un canale senza ritrasmissione** [MS].
- Le cadute vere in fiera avvengono a schermo acceso tra la folla; con una soglia di 5 s un buco ≥ 5 s fa sempre cadere
  il collegamento [MS]. Lezioni: soglia di vita 10 s, ritentativi senza fine in LAN, ogni messaggio è segno di vita,
  «Ricollega» solo se il telefono risponde, scritte calme («segnale debole») [codice B45.1].
- **La causa più certa delle cadute l'ha trovata la revisione, non l'analisi**: il chiosco scollegava di proposito il
  telefono col QR (`docs/b45/telefono-che-si-scollega.md:14-17`).
- Rete dello stand: router dedicato in alto, solo 5 GHz su canale fisso 36–48, PC via cavo, telefoni senza dati mobili e
  con l'app fissata [raccomandazione dell'agente, `GUIDA_STAND.md` §8.5]; **non provato** con la rete vera.
- Online (due computer): senza un relay proprio la sfida non funziona su ogni rete; scelto un TURN su Cloudflare; poi la
  sfida tra due computer è stata **sospesa** per gli eventi (`PIANO_LAVORI.md:393`).
- Registro: il Worker accetta le righe ma **toglie in silenzio** i campi che non conosce finché l'utente non lo ricarica
  a mano → giornate con campi mancanti (avvisi nel riassunto, B36.0, B66, B71).

### 5.3 Dipendenti dal gesto

- **Preparazione contro colpo** (5 episodi, §1 punto 2). Lezioni del codice: soglie in proporzione al colpo di chi gioca,
  attesa breve del colpo vero (0,22 s; 0,3 al servizio), un gesto opposto più forte di 1,2× è il colpo, verso misurato
  attorno al picco. Costo: latenza aggiunta (§5.8).
- **Il gesto di calibrazione non rappresenta il gesto di gioco**: dritto di calibrazione 143 °/s contro 1005 °/s in
  partita (×7) [MR 23/10]; centro della mira dai colpetti lontano 25–150° dai colpi veri [MR 29/10]. Lezione: imparare
  dai colpi veri (colpo tipico, salita abituale, centro della mira), con pavimenti assoluti di sicurezza.
- **La direzione fine dal polso/cima non è leggibile in fiera** (§3.4): usare il tempo del colpo come comando principale;
  la cima solo se credibile (B36.3, `cred`).
- **Gesti verticali** (pallonetto, palla corta, schiacciata) sono i più fragili: senza verso orizzontale venivano scartati
  [MS 44/96]; pallonetti «da gesto forte» nel 56–59% dei pallonetti letti [MR]; cima della schiacciata ±87° [MR].
- **Presa**: tre prese insegnate in un mese (martello 29/10 → palmo 04/11 → «racchetta» 09/11, `site/js/tennis/grip-art.js:15-16`);
  il riconoscimento è nel riferimento della gravità e regge le diverse prese [MS], ma l'orientamento del telefono cambia
  segni e letture (piatto, cima). Lezione: rendere il riconoscimento indipendente dalla presa e insegnare una sola presa.
- **Il tutorial deve passare dagli stessi algoritmi**: l'animazione dei gesti è verificata facendo passare la posa
  disegnata dal telefono simulato e dal rilevatore vero (`PROJECT_MEMORY.md:244-251`).

### 5.4 Dipendenti dal gameplay

- **Assistenza e decisione**: il colpo va giudicato sulla palla, non sullo swing; finestra larga e premio stretto
  (v0.8, blocco 1).
- **Determinismo**: esito senza `Math.random` (stesso gesto → stesso esito) per poter misurare e tarare (P8, 22/10).
- **Tra due persone** il punto finisce solo per errore di tempo: vincenti < 1 punto su 100, chi mira perde di più, scambi
  senza tetto [MS, `docs/b19/audit-1v1-utenti.md:21-33`]. In fiera servono un tetto e uno «scambio che si scalda» (B42).
- **CPU**: va misurata con criteri automatici sempre in CI (`audit:legend`, 69 criteri) e con impronte delle partite per
  dimostrare che un cambio non tocca il gioco.
- **Formato da fiera**: partite a un game (99% a Torino), durata media 74 s [MR] → il gioco deve essere comprensibile e
  giudicabile in meno di 2 minuti.

### 5.5 UX: primo utilizzo, tutorial, impugnatura

- **Meno passi, nessun blocco**: tocchi fino alla prima palla 20 → 9 (singolo) [MS]; nessuna schermata guidata deve
  chiedere un gesto per andare avanti (decisione B28 dopo l'esperienza allo stand) [OQ].
- **Tutorial corto** (5 schede: presa, posizione, dritto, rovescio, servizio) prima della partita; il resto
  nell'Allenamento (B16).
- **Parole**: «CPU» incomprensibile per molti visitatori → «Avversario» [OQ utente, `docs/b72/avversario.md:3-5`]; schermate
  da 164 a 98 parole (B15) [MS conteggio].
- **Impugnatura**: foto vera + figura + animazione; le clip video generate sono state rifiutate (telefono che sembrava un
  telecomando, pose non coerenti) [OQ utente, `PROJECT_MEMORY.md:330-333`].
- **Mano**: un tocco su «Sinistra» bastava a invertire dritto e rovescio per tutti i visitatori dopo → doppio tocco,
  «Mancino» visibile, ogni visitatore riparte destro (B46).
- **Lingua**: IT/EN dal telefono per ciascun giocatore (B72), voce del gioco solo in inglese.

### 5.6 Stand e fiera

- **Staff con il solo mouse e un telecomando**: Ctrl+Maiusc+K non funzionava sul PC dello stand (causa non trovata,
  `docs/RIPRESA_AGENTE.md:189-190`) → F9, tasto destro, marchio tenuto premuto, telecomando dello staff (B27, B39).
- **Telefoni dello stand** abbinati una volta e sempre collegati, «Prossimo giocatore», chiosco che non scollega (B41,
  B45.1); app con «Fissa app» (B52).
- **Ogni visitatore è nuovo**: profilo da capo a ogni partita (nessuna taratura passa da una persona all'altra, B28).
- **Versioni**: 106 versioni in ~2 mesi, fino a 12 nel solo 13/11 e 11 il 16/11 (conteggio A5 sui messaggi di commit);
  l'installer si aggiorna dal gioco → «Torna alla versione di prima» (B55) [codice].
- **Ledwall**: area dello schermo in `cqw/cqh`, ritardo dello schermo misurabile (B50) ma mai misurato [MR del valore 0].
- **Batteria**: 4,5–5,4 punti %/h per telefono [MR, `docs/b71/registro-tempo.md:30`]; telefono del P2 arrivato al 6% il
  21/11 [MR].
- **Rischio di aggiornare durante l'evento**: la 26.1 (menu nuovo acceso di base anche in fiera) ha girato i personaggi
  verso la camera (B88) [OQ utente + riproduzione].

### 5.7 Quali feedback all'utente sono stati più utili

**Nessuna misura dell'efficacia dei feedback esiste** [MANCA]: non ci sono test A/B né domande ai visitatori. Ci sono
giudizi dell'operatore dello stand e misure di correttezza del codice.

| Feedback | Evidenza | Tipo |
|---|---|---|
| Voto del tempo («Perfetto/Anticipo/Ritardo») con anello del momento giusto spiegato nelle prime 3 palle | il cerchio bianco non era capito (`docs/RIPRESA_AGENTE.md:192`) → scritta «Colpisci quando il cerchio diventa verde» | [OQ] |
| Verdetto «Fuori/In rete» all'atterraggio, non al colpo | richiesta esplicita dell'utente, «è brutto che tu anticipi» | [OQ]; tempi [MS] |
| Fine partita con al massimo tre numeri, solo positivi | 38–52 numeri prima, 3 dopo | [MS conteggio]; preferenza [OQ] |
| Chi deve servire: casella «Al servizio», icona del lancio, lampeggio e alone dopo 3 s | richieste successive dell'utente (B35b, B44, B72): segno che il problema si ripresentava | [OQ] |
| Messaggi del collegamento calmi e con il motivo («segnale debole, aspetto che torni…»; motivo delle cadute nel pannello) | B45.1 | [OQ] |
| Vibrazione del telefono al colpo e all'errore | v0.8, B37 | [codice] |

Lettura (A5): i feedback sul **servizio** sono stati rifatti tre volte (B35b, B44, B72): è il punto in cui i visitatori
si bloccavano più spesso secondo l'operatore [IP A5].

### 5.8 Modifiche che hanno migliorato la precisione e modifiche che hanno aggiunto latenza

**Migliorata la precisione (con il tipo di prova).**

| Modifica | Effetto | Tipo |
|---|---|---|
| «Assi del giroscopio: Corretti» | verso incerto 34,4% → 12,5% (IC [−24,2; −19,6] punti); lato dal gesto 63% → 83% | [MR] confronto tra giorni con **due cambi insieme** (assi e direzione) e versioni diverse: attribuzione incerta |
| Calibrazione giocando che impara da ogni colpo (B71) | none 50% → ~11% | [MR-stima] ricalcolo sul registro |
| Segno dei sensori per piattaforma (iPhone) | lati come Android | [MS] |
| Verso dalla gravità senza calibrazione | `dir` non più 0 | [MS] + rigiocata [MR] |
| Tre correzioni della direzione (B35a) | incrociato → lungolinea 25% → 0% | [MS]; utente «direi bene» [OQ] |
| Direzione «Nuova» con fallback | punti fuori 31% → 19%, scambi +24%, ma palle oltre 2,5 m 54% → 27% (campo «chiuso») | [MR] tra giorni |

**Aggiunta latenza o ritardo (voluto).**

| Modifica | Latenza aggiunta | Fonte |
|---|---|---|
| Attesa del colpo vero dopo un gesto debole (T2) | fino a 0,22 s (0,3 s al servizio) | `NATPF_DIAGNOSI_2026-10-23.md:279-283` |
| Gesti morbidi: decisione rinviata | ~60–70 ms | `PROJECT_MEMORY.md:310-313` |
| Gesto debole in fiera dopo B71 | fino a 0,22 s invece di 0,17 (15 m/s) e 0,19 invece di 0,09 (28 m/s) | `docs/b71/registro-tempo.md` §3b |
| Controllo di vita del collegamento | 10 s invece di 5 prima di dichiarare la caduta | B45.1 |
| Ritorno ai sensori del browser senza campioni dell'app | dopo 0,5 s | `docs/b77/sensori-app.md` §2 |
| Verdetto del colpo | da 4–11 ms a 515–968 ms dopo il colpo (all'atterraggio) | B37, ritardo di feedback voluto |
| Flusso prima della partita | scambi di prova ~10–15 s + conto «Allenati un po'!» +3,2 s + conto della partita 3 s | B28, B59, B47 |
| B56 | sposta il giudizio di +100 ms (non la risposta a schermo) | `docs/b36/misure-torino.md:64-66` |

Nessuna di queste latenze è stata misurata sulle persone come «ritardo percepito» [MANCA].

---

## 6. Decisioni dell'utente e del prodotto che vincolano il lavoro futuro

| Decisione | Data | Perché (se scritto) | Fonte |
|---|---|---|---|
| Agli eventi niente 1v1 tra due PC né multiplayer; stesso schermo, allenamento, minigiochi, al più contro la CPU; sfida tra due computer **sospesa**, non si sviluppa | 04/11 | «agli eventi non serve» | `PIANO_LAVORI.md:90-94, 393`; `PROJECT_MEMORY.md:288-292` |
| Prima ancora: tenere 1 contro 1, niente 2 contro 2 (poi doppio con compagno CPU nel B49) | 22/10 → 15/11 | — | `archivio/SESSION_HANDOFF.md:174`; `PROJECT_MEMORY.md:1500` |
| Modalità tolte o nascoste: «Sfida il campione» tolto; Radar del servizio e Survival nascosti (`HIDDEN_MODES`); telefono in orizzontale tolto; zip LAN e portatile non più fatti; vecchio sito «Foro Italico World» tolto | 29/10, 30/10, 07/11, 23/11 | richieste dell'utente («sviluppa solo quella windows»); semplificare | `archivio/WORK_PROGRESS_fino_al_2026-11-04.md:755-762, 1065-1068`; `NATPF_EVENTI_E_BACKLOG.md:18`; `PASSAGGIO_CONSEGNE.md:40-41`; `TRACCIA_PASSI.md:410-415` |
| Webcam separata dal telefono: riconoscimento preso **solo** dallo zip «argon-tennis», alternative solo per confronto | 29/10 | richiesta dell'utente | `PROJECT_MEMORY.md:430-436` |
| Due prodotti: FIERA (installer Windows, stand, app Android) e ONLINE; poi «un codice, due modalità»: generico «Tennis Simulator»/«Super Shot» di base, fiera come pacchetto; ogni richiesta si segna con il prodotto (di base FIERA) | 16/11, 18/11, 23/11 | white label per eventi | `CLAUDE.md:76-78`; `PRODOTTI_FIERA_E_ONLINE.md` §3, §4.1; `TRACCIA_PASSI.md:410-415` |
| Lob & Drop solo per l'evento di Torino; dopo, personaggi Classici | 18/11 | — | `PRODOTTI_FIERA_E_ONLINE.md` §4.1 |
| Un agente alla volta sul branch (Codex non in parallelo); solo `natpf-simulator`; push lineare dopo test verdi; mai `--force` | 04/11 | continuità | `PIANO_LAVORI.md:42-53`; `CLAUDE.md:8, 48` |
| Al più due blocchi di sviluppo in parallelo; revisore indipendente alla fine della serie | 12/11 | limiti d'uso e macchina da 4 processori | `PROJECT_MEMORY.md:845-851` |
| Niente clip video generate per i gesti; animazione verificata e foto | 28/10 | telefono simile a un telecomando, pose incoerenti | `CLAUDE.md:87`; `PROJECT_MEMORY.md:330-333` |
| Voce solo in inglese, una voce cartoon; testi a schermo in italiano (poi IT/EN dal telefono) | 28/10, 19/11 | una sola lingua coerente | `CLAUDE.md:86`; `PROJECT_MEMORY.md:349-358` |
| Audio solo originale; musica generativa; certi modelli Higgsfield vietati; budget e modello chiesti prima di ogni generazione | 28/10, 04/11, 28/11 | licenze e costi | `PROJECT_MEMORY.md:359-366`; `PIANO_LAVORI.md:56-62` |
| Il nome del gioco commerciale di riferimento non si scrive mai | sempre | marchio | `CLAUDE.md:85`; `PIANO_LAVORI.md:37-38` |
| Calibrazione «Giocando» di base, nessun blocco nelle schermate guidate | 12/11 | coda allo stand | `PROJECT_MEMORY.md:152-217` |
| Direzione: «Classica» (tempo) di base; B36.1 ferma «finché la cima non è credibile»; «Nuova» solo con fallback | 13/11, 16/11, 22/11 | dati di Torino e del 18–19/11 | `TRACCIA_PASSI.md:152-154`; `docs/b36/misure-torino.md:23-25` |
| «Assi corretti» di base (B77); correzione dell'anticipo di 100 ms **solo** in modalità fiera | 22/11, 16/11 | dati veri | `TRACCIA_PASSI.md:338-341, 155` |
| In fiera batte sempre il visitatore; battuta «sempre lo stesso» | 14/11 | flusso dello stand | `TRACCIA_PASSI.md:157` |
| No alla mano in due posti | 17/11 | ridondanze | `TRACCIA_PASSI.md:159-160` |
| Domande all'utente solo a scelta; risposte sintetiche; «Non fingere» | 13/11, 04/11 | — | `PROJECT_MEMORY.md:929`; `PIANO_LAVORI.md:58-59` |
| Presa insegnata con rollback pronto (oggi «racchetta») | 04/11, 09/11 | foto e video dell'utente | `PIANO_LAVORI.md:73-81`; `site/js/tennis/grip-art.js:16` |

---

## 7. Infrastruttura di raccolta dati e lacune

### 7.1 Cosa esiste

**Registro dello stand** (B30 dal 12/11; formato attuale 6):
- Righe JSON Lines, una per fatto: tipi `avvio, chiusura, partita, partita.fine, punto, colpo, servizio, vuoto, tutorial,
  calibrazione, allenamento, minigioco, visita, tel, errore, crash, nota` (`natpf-tennis/src/natpf/registro/registro_formato.js`, `TIPI`).
- Solo campi in elenco (`CAMPI`), con tre difese per la riservatezza: mai nomi (solo «nome inserito sì/no»), mai video,
  audio, campioni grezzi, indirizzi, identificativi stabili (al più «Android NN · Chrome NN»).
- Blocchi ogni 45 s e a fine partita, coda sul PC (fino a 200 MB), invio a un Worker Cloudflare con bucket R2 privato e
  chiave di lettura solo dell'utente; ~2–3 kB a partita; solo nell'installer Windows (`GUIDA_STAND.md` §9).
- Campi per colpo (selezione): tempo `ms`, voto, forza `f`, mira `d`, lato, `pl` (lato della palla), piatto `pf`, scarto
  della cima `dv`, tempo in finestre `tu`, rimbalzo vero `rx/rz`, `fu`, `kmh`, verso grezzo `vg`, confidenza `vc`, durata
  `dur`, `hold`, origine del lato `ls`, confidenza del tipo `cf`, margine `mg`, buco `gb`, ritardo `rit`, forma `sh`,
  salita abituale `rr`, forza per tipo `tp`, picco `pk`, ampiezza `an`, verticale `vt`, `pp`, credibilità della cima `cr`.
- Per partita e telefono: sensori `tq` (hz, buchi, saturazione, sorgente `sr`, fondo scala `fs/vs`, tocchi `tk`, ritorni
  `rp`, `lg`, cadute dell'app `cs`), latenza `lat` (arr/ris p50/p90/p99, persi, fuori ordine), rete e batteria `wifi`,
  blocco, calibrazione `cal`, pause per motivo, `displayLagMs`, `stand.assi`, `stand.modo`, `dir`.
- Riassunto: `natpf-tennis/scripts/registro/riassunto.mjs` (sezioni Direzione, Confronto B75 con avvisi «pochi dati»,
  Sensori, Calibrazione, Precisione, Collegamento, Rete, Blocco, Velocità); registri finti `finto.mjs` per i test.

**Diagnostica** (Maiusc+D): sessione con `eventi.jsonl`, `metriche.json`, `telefono-sensori.jsonl` (campioni grezzi),
video facoltativi, `rapporto.html` con mappa dei rimbalzi e confronto tra sessioni; segni (Maiusc+M, ⚑ sul telefono);
**prova guidata dei colpi** (~5 min, il lanciapalle chiede colpi noti: evento `atteso` = etichetta d'intenzione)
(`docs/NATPF_DIAGNOSTICA.md`).

**Protocolli scritti ma non eseguiti**: prova guidata del 23/10 (30 min); misure con persone del B18 (15–20 persone,
«nessuna raccolta», `docs/b18/misure-con-persone.md:66-67`); prova a Precision con 3 persone (B36.0 §6, «mai fatta»);
confronto delle sensibilità della mira (~80 partite per valore, `GUIDA_MISURA_MIRA.md:13-16`).

### 7.2 Lacune rispetto a un protocollo di playtest serio

| Lacuna | Conseguenza vista | Evidenza |
|---|---|---|
| Nessuna intenzione registrata in partita (solo Precision e prova guidata, mai usate allo stand) | Precisione per tipo di colpo non calcolabile; «direzione voluta» confusa col rumore | `docs/b73/misure-fiera-18-19.md:291` |
| Nessun identificativo (anche anonimo) del visitatore | Niente visitatori unici, niente curve di apprendimento oltre la singola partita | `misure-torino.md:36` |
| Nessuna variabile del partecipante (età, mano dichiarata, esperienza) oltre la fascia scelta dallo staff | Impossibile stratificare | B18 chiede di annotarle «a parte», mai fatto |
| Modello del telefono non registrato | Nessuna lezione per dispositivo | regole di `registro_formato.js` |
| Nessuna misura soggettiva (gradimento, frustrazione, latenza percepita, comprensione) | I feedback non sono valutabili | §5.7 |
| Più cambi insieme e versioni diverse tra giorni (es. assi + direzione il 21/11; 12 versioni il 13/11) | Effetti non attribuibili; l'agente stesso dice «non dimostrato» | `TRACCIA_PASSI.md:329-333` |
| Campi persi in silenzio se il Worker non è ricaricato | Giornate senza misure (formati 2→6) | B36.0 §2, B66 §5, B71 |
| Registri e analisi tenuti nello scratchpad di una sessione | Persi i registri del 20–21/11 e i rapporti `b75an/` | `TRACCIA_PASSI.md:342-344` |
| Script di analisi fuori dal repository | Analisi non ripetibili | `docs/b73/misure-fiera-18-19.md:282-284` |
| Ritardo dello schermo mai misurato | Causa dell'anticipo non separabile | `docs/b71/registro-tempo.md` §3c |
| Campioni grezzi solo nella diagnostica (non allo stand) | Niente dati per ritarare i classificatori sui gesti dei visitatori | `GUIDA_STAND.md:956-958` |
| Nessun piano di campionamento (dimensione, ordine, controbilanciamento) | Decisioni su giornate singole, «pochi dati» per 4 gruppi | `docs/b75/confronto-registro.md` §2.3 |
| Video degli eventi non raccolti (privacy) | Gli episodi si ricostruiscono solo da segnalazioni a voce | — |

---

## 8. Processo multi-agente

### 8.1 Come si è lavorato

- Prima (14–22/10) più rami paralleli (`backup/20261017-*`, `backup/20261018-*`, `feature/natpf-*`, `claude/*`) poi
  riuniti in un ramo unico il 22/10 (`docs/archivio/MEMORY.md:28-31`); dal 04/11 solo `natpf-simulator`, un agente
  alla volta, push dopo test verdi (`PIANO_LAVORI.md:42-53`).
- Dal 06/11: un agente per blocco in una **worktree** con ramo `bNN-…` (es. `b71-gesti`, `b71-sensori`, `b71-registro`
  → `b71-int`; `b81-campi`, `b82-spin`), unione `--no-ff` in un ramo `-int`, revisori e «verifica avversaria», poi
  unione in `natpf-simulator`, versione, pacchetti. Workflow con `resumeFromRunId` (`TRACCIA_PASSI.md:210-230`).
- File di ripresa: `TRACCIA_PASSI.md` (a ogni passo), Checkpoint con «Prossima azione esatta», `WORK_PROGRESS.md`,
  `PROJECT_MEMORY.md`; commit «IN CORSO … NON verificato» quando un agente si ferma; bundle dei rami
  (`docs/ripresa/rami-b37-b42.bundle`) per cambiare contenitore.
- Numeri (A5 da `git log`): 1.647 commit in 44 giorni attivi; 1.441 firmati da agenti, ~206 da account umani; 148 merge;
  103 commit «Unione»; 145 messaggi con «revision»; 8 commit «IN CORSO»; 15 messaggi che citano il «limite d'uso»;
  picco 172 commit il 13/11.

### 8.2 Cosa ha funzionato

| Pratica | Evidenza |
|---|---|
| File di ripresa + commit «IN CORSO» + bundle | ripresa dopo ≥ 10 interruzioni (limiti d'uso del 06, 09, 12 ×3, 13, 14 ×3, 15/11) e un cambio di contenitore (13/11) senza perdere i rami B37/B42 (`archivio/TRACCIA_PASSI_fino_al_2026-11-18.md:656-672`) |
| Revisione indipendente | trovati difetti veri: causa più certa delle cadute (chiosco, B45); difetto bloccante nel metodo di misura (B15); affermazione sbagliata «li chiude tutti e tre» (B46); 11 rilievi (B71), 7 (B72, tra cui una regex che non caricava la pagina del telefono su iOS < 16.4), 6 (B73), 12 (B27); numeri smentiti del B19 (`docs/b19/audit-1v1-utenti.md:1000-1022`) |
| CI che smentisce gli agenti | «8/8» dichiarato, 8/9 trovato (23/10 sera) |
| Impronte delle partite e `audit:legend` | dimostrano che un cambio di interfaccia non tocca il gioco (B35b, B36.0, B88) |
| «Non verificato» scritto sempre | quasi ogni documento di blocco ha la sezione |
| Domande solo a scelta all'utente | decisioni rapide e registrate (B36, B74, B75, B79) |

### 8.3 Cosa ha causato problemi

| Problema | Evidenza |
|---|---|
| Lavoro perso perché solo in locale | workflow B77 **perso** il 22/11 (rami `b77-*` non su GitHub, registri del 20–21/11 e rapporti `b75an/` nello scratchpad) (`TRACCIA_PASSI.md:342-344`); B28.1 «mai unito», ramo solo in un contenitore (`archivio/TRACCIA_PASSI_fino_al_2026-11-18.md:677-681`); riavvio del contenitore del 29/11 che ha cancellato due commit di documenti non pubblicati (`TRACCIA_PASSI.md:694-698`) |
| Limiti d'uso frequenti con molti agenti | regola «al più 2 blocchi in parallelo» (`docs/RIPRESA_AGENTE.md:196`) |
| Macchina condivisa (4 processori) | prove nel browser e misure di costo falsate dal carico (B35, B35a, B71: costo del disegno 1121 → 1728 ms con la macchina carica) |
| Messaggi a un agente di un workflow in corso | «nasce un'istanza doppia» (`docs/RIPRESA_AGENTE.md:113`; `PROJECT_MEMORY.md:849-850`) |
| Disco pieno, worktree non ignorate da git | `docs/RIPRESA_AGENTE.md:195`; `archivio/TRACCIA_PASSI_fino_al_2026-11-18.md:665-666` |
| CI rossa ignorata | «training flow» rossa dal 22/11 al 28/11; già vista il 23/11 come «17/21 sulla base» (`TRACCIA_PASSI.md:654-660, 424`) |
| Simulatori con assunzioni sbagliate | telefono finto nell'ordine W3C; soglie tarate sull'ordine sbagliato (B74, B90) |
| Dipendenza da passi manuali dell'utente | ricaricare il Worker (6 volte), installare l'APK, scaricare i registri con la chiave |
| Rischio esterno | account GitHub sospeso il 28/11 (lettura e push rifiutati), segreti delle Actions solo su GitHub (`TRACCIA_PASSI.md:694-698`) |
| Troppe versioni durante l'evento | 12 il 13/11, 11 il 16/11 (conteggio A5) con aggiornamento automatico dello stand |
| Documenti molto lunghi e duplicati | `PROJECT_MEMORY.md` 1.952 righe, 72 cartelle `bNN`, `PASSAGGIO_CONSEGNE.md` fermo all'08/11 ma ancora citato |

---

## 9. Implicazioni per altri sport (IPOTESI di A5, da verificare)

Valgono come ipotesi di lavoro, non come risultati.

1. Separare dal primo giorno **rilevamento del gesto** (sul telefono, giroscopio) e **decisione del gioco** (sul PC, con
   la palla/l'oggetto): ha funzionato nel tennis.
2. Per ping pong e pickleball (gesti corti e veloci, molte palle per minuto) il problema «preparazione contro colpo» e
   l'anticipo sistematico saranno più gravi: prevedere prima la misura del ritardo dello schermo e una finestra di
   attesa breve, misurata.
3. Per golf e bowling (gesto singolo, niente palla in arrivo) il tempo non può comandare la direzione come nel tennis:
   serve l'orientamento del telefono, che nel tennis è risultato rumoroso (±58°). Prima di progettare, misurare la cima
   con colpi richiesti (protocollo Precision) su almeno 3 persone.
4. Verificare segni e ordine degli assi su iPhone e Android con campioni grezzi veri **prima** di tarare soglie; tenere
   quei campioni nei test.
5. Allo stand: app nativa con «Fissa app», telefoni dello stand abbinati una volta, staff con il solo mouse, nessuna
   calibrazione esplicita, una sola presa insegnata.
6. Registro con intenzione (modalità con colpo richiesto), identificativo anonimo di sessione e modello del telefono,
   e una sola variabile cambiata per giornata.

---

## Appendice · Fonti lette e comandi

Documenti: `docs/LEGGIMI.md`, `PIANO_LAVORI.md`, `TRACCIA_PASSI.md`, `PROJECT_MEMORY.md` (sezioni), `WORK_PROGRESS.md`
(sezioni), `PASSAGGIO_CONSEGNE.md`, `NATPF_EVENTI_E_BACKLOG.md`, `NATPF_DIAGNOSI_2026-10-23.md`,
`NATPF_SEGNALAZIONI_2026-10-23_SERA.md`, `NATPF_PROVA_GUIDATA_2026-10-23.md`, `NATPF_PLAYABILITY_2026-10-16.md`,
`NATPF_TIMING_BLOCK1_2026-10-16.md`, `NATPF_WEBCAM.md`, `NATPF_RACCHETTA_VIRTUALE.md`, `NATPF_APP_NATIVA_E_TRASPORTI.md`,
`NATPF_GESTI_E_LATENZA.md`, `NATPF_DIAGNOSTICA.md`, `v0.8-racchetta.md`, `PRODOTTI_FIERA_E_ONLINE.md`, `RIPRESA_AGENTE.md`,
`GUIDA_STAND.md`, `GUIDA_MISURA_MIRA.md`, `CLAUDE.md`, `b15/audit-*.md`, `b17/STATO-*.md`, `b18/misure-con-persone.md`,
`b18/t2-1-servizio.md`, `b18/t2-3-leggenda-e-palla-corta.md`, `b19/audit-1v1-utenti.md`, `b28/calibrazione-giocando.md`,
`b35/*.md`, `b36/misure-b36-0.md`, `b36/misure-torino.md`, `b37/collaudo-13-11-bis.md` e `b37/misure/*.json`,
`b45/*.md`, `b46/lato-sicuro.md`, `b51/telefono-bloccato.md`, `b59`, `b60`, `b61`, `b66`, `b71/*.md`, `b72/servizio.md`,
`b72/avversario.md`, `b73/misure-fiera-18-19.md`, `b75/confronto-registro.md`, `b77/*.md`, `archivio/` (MEMORY,
SESSION_HANDOFF, SESSION_HANDOFF_fino_al_2026-11-04, WORK_PROGRESS_fino_al_2026-11-04, TRACCIA_PASSI_fino_al_2026-11-18,
NATPF_GESTURE_CONTACT, NATPF_REFACTOR_AUDIT, PRIORITY_AUDIT); codice in sola lettura:
`natpf-tennis/src/natpf/registro/registro_formato.js`, `site/js/tennis/grip-art.js`.

Comandi git (sola lettura): `git log origin/natpf-simulator --format='%ad %h %s' --date=short` con `--grep` per gest,
rovescio, dritto, calibra, latenza, ritardo, falso, doppio, collegamento, pronto, bloccato, standby (0 risultati),
servizio, corto, CPU, assi, mancino, webcam, schermo spento; `git show 4b28d3ae`; `git branch -a`; `git worktree list`.
