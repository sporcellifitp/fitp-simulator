# Passaggio di consegne · multisport

Questo file serve a riprendere il lavoro multisport da un'altra sessione o da un altro agente senza ricostruire il
contesto. Si aggiorna **a ogni passo** del lavoro multisport (in fondo, sezione §8). Non sostituisce i file vivi del
tennis (`docs/TRACCIA_PASSI.md`, `docs/PIANO_LAVORI.md`), che restano del prodotto in produzione.

## 1. Obiettivo assegnato

Prima fase del progetto multisport (prompt dell'utente del 29/11/2026): audit del simulatore di tennis con telefono come
controller, piattaforma condivisa, specifiche di tennis tavolo, pickleball, golf e bowling, sviluppo parallelo
organizzato, roadmap, rischi, protocollo di playtest, backlog. Vincolo: non compromettere il tennis.

## 2. Stato iniziale del repository e scelte di branch

| Voce | Valore |
|---|---|
| Repository | `sporcellifitp/fitp-simulator` (ex `sergio4/foro-italico-world`) |
| Branch di partenza della sessione | `claude/vibrant-cerf-nvguw5` = `main` (`174dc1e`, prototipo Foro Italico World) |
| Base del lavoro | `natpf-simulator@7714fbff` (29/11/2026): il branch del prodotto, dove vive il tennis con il telefono |
| Branch di lavoro | `claude/vibrant-cerf-nvguw5`, riportato su `natpf-simulator@7714fbff` (avanzamento lineare: `main` è antenato) |
| Perché non `natpf-simulator` | 1) questa sessione può pubblicare solo sul suo branch; 2) un altro agente sta lavorando su `natpf-simulator` (B92, nuova UI di Super Shot) e la regola del progetto è «un agente alla volta» (`CLAUDE.md`); 3) il lavoro è fatto solo di **file nuovi** (`site/js/platform/`, `tools/test/platform-*`, `docs/multisport/`): unirlo più avanti in `natpf-simulator` è un avanzamento senza conflitti, quando l'utente lo chiede |
| File vivi del tennis | **non toccati** (`TRACCIA_PASSI.md`, `PIANO_LAVORI.md`, `WORK_PROGRESS.md`, `PROJECT_MEMORY.md`): le righe proposte sono al §7 |
| Pacchetti (installer, zip) | non rifatti: nessun file dei pacchetti è cambiato (la regola dei pacchetti vale per i commit su `natpf-simulator`) |

## 3. File nuovi e file modificati

Nessun file esistente è stato modificato. File nuovi:

| Percorso | Contenuto |
|---|---|
| `site/js/platform/motion-frames.js` | riferimenti, assi, mano, quaternioni, filtro d'orientamento, verifica dell'ordine degli assi |
| `site/js/platform/motion-contracts.js` | contratti versionati e adattatori dai campioni del tennis |
| `site/js/platform/motion-primitives.js` | picco della velocità angolare, pausa, inversione |
| `site/js/platform/controller-session.js` | macchina a stati della sessione del controller |
| `site/js/platform/tuning.js` | parametri a strati |
| `site/js/platform/replay.js` | replay, abbinamento con etichette, confronto di configurazioni |
| `site/js/platform/README.md` | guida del modulo |
| `tools/test/platform-{frames,contracts,tuning,primitives,session,replay}.test.mjs`, `tools/test/platform-sim.mjs` | 56 prove e generatore sintetico |
| `docs/multisport/*.md` | i 12 documenti richiesti, il backlog, l'indice |
| `docs/multisport/audit/` | i sei rapporti di audit e lo script di misura |

## 4. Interfacce, test e risultati

Interfacce: `MULTISPORT_ARCHITECTURE.md` §5 (contratti), §4 (sessione e protocollo), §6 (registro degli sport), §7
(tuning). Codice: `site/js/platform/`.

| Prova | Comando | Risultato (29/11) |
|---|---|---|
| Piattaforma | `node --test tools/test/platform-*.test.mjs` | 56/56 (dopo le due revisioni indipendenti) |
| Sito e telefono (comprese le nuove) | `node --test tools/test/*.test.mjs` | 403/403 |
| Gioco (baseline, nessun file del gioco cambiato) | `cd natpf-tennis && npm ci && npm test` | 2.219/2.221: 1 fallito preesistente e instabile (`natpf-rimbalzo-b82.test.mjs:185`, passa da solo: backlog MS-T-01), 1 saltato (serve `npm ci` in `tools/lan`) |
| LAN | `cd tools/lan && npm ci && node --test test/*.test.mjs` | 15/15 |
| Sintassi dei moduli nuovi | `node --input-type=module --check < site/js/platform/<file>.js` | ok |
| Non eseguiti | programma Windows, app Android, prove nel browser, build | nessun file loro è cambiato; da eseguire nella CI |

Risultati notevoli: sui campioni veri del 28/10 il picco generico ritrova i 6 colpi del rilevatore del tennis con lo
stesso istante e lo stesso picco e nessun picco in più; la verifica degli assi conferma l'ordine x,y,z di Chrome su 5/5
finestre; durante la scrittura le prove hanno trovato un errore vero del filtro d'orientamento (integrazione in ritardo di
un campione, 11,7° a 700 °/s), corretto con il trapezio. Una **revisione indipendente** del codice ha trovato 15 difetti
(2 gravi: la destra del riferimento del giocatore rovesciata, l'inversione del verso senza isteresi), tutti corretti con
una prova ciascuno (commit `06ca9fa2`).

## 5. Decisioni prese (con motivazione)

| # | Decisione | Motivo |
|---|---|---|
| 1 | Il tennis non si tocca fino alla fase 6 | in produzione, monolite, impronte, altro agente al lavoro |
| 2 | App sorella `natpf-sport/` (proposta) e base comune in `site/js/platform/` (fatta) | rischio nullo per la fiera, schema alias già collaudato (audit A4 §9) |
| 3 | Confine piattaforma/sport sulle primitive (`GestureCandidate`) | la stessa grandezza ha significati diversi per sport |
| 4 | Ogni primitiva che decide un'azione (critica per il tempo o continua) calcolata sul telefono; il flusso dei campioni solo per presentazione, debug, registrazione e replay | lezione del tennis: niente dipendenza dalla perdita di pacchetti né dalla decimazione via internet (allineato ai GDD dalla revisione dei documenti) |
| 5 | Una macchina a stati della sessione con i tempi del tennis | stato oggi in sei posti; cicli «pronto ↔ perso» |
| 6 | Parametri a strati con estensioni per sport isolate | richiesta del prompt §12.3; soglie oggi sparse |
| 7 | Nessuna taratura senza campioni grezzi veri della piattaforma | lezioni B74/B90 (assi sbagliati, telefono finto sbagliato) |
| 8 | Primo vertical slice scelto con i dati della fase 3 | il prompt chiede di non decidere in anticipo; ipotesi di partenza in `SPORTS_COMPARISON.md` §4.1 |
| 9 | Rapporti di audit nel repository (`docs/multisport/audit/`) | lo scratchpad è temporaneo (lezione dei registri persi) |
| 10 | Il commento «ordine W3C» del tennis indica la vecchia specifica; la bozza W3C attuale ha alpha = x come Chrome | ricerca A6 [U]; il codice nuovo dice «xyz» e «zxy» senza ambiguità |
| 11 | Riferimento del giocatore P = (destra, alto, **indietro**), destrorso come il dispositivo e three.js | la terna «destra, alto, avanti» è sinistrorsa (revisione indipendente) |
| 12 | Strati di tuning `defaults < sport < device < player < player.sports < difficulty < session` | i valori di base dello sport non devono cancellare misure e calibrazione personale (revisione) |
| 13 | GDD scritti da quattro agenti in parallelo con lo stesso modello e decisioni comuni fissate prima | sviluppo parallelo con confini chiari (prompt §13); scelte divergenti dichiarate nei GDD e riportate in `SPORTS_COMPARISON.md` |
| 15 | Ogni primitiva che decide un'azione gira sul telefono; l'agente A scrive le primitive, l'orchestratore i contratti | revisione dei documenti: architettura, GDD e backlog dicevano cose diverse |
| 16 | Riferimenti del mondo degli sport sempre destrorsi (obiettivo a −z) | «destra, alto, avanti» è sinistrorsa e rovescerebbe hook e curva nei prodotti vettoriali |
| 14 | Lato del colpo: tennis tavolo con due indizi a voto, pickleball dalla palla | nel tennis il lato dal gesto con il telefono dritto nel pugno è giusto solo nell'83% dei colpi [M]; da misurare nella fase 3 |

Registro delle decisioni dell'utente (da riempire): —

## 6. Problemi aperti e domande per l'utente (solo bloccanti)

1. **Unione**: quando unire `claude/vibrant-cerf-nvguw5` in `natpf-simulator` (solo file nuovi), o se tenere un branch
   d'integrazione `multisport` separato fino ai primi vertical slice.
2. **Sicurezza allo stand**: laccio da polso obbligatorio per golf, bowling (con conferma dello staff a ogni visitatore,
   proposta del GDD) e anche per tennis tavolo e pickleball (proposta dei GDD); quale laccio e quale attacco per i
   telefoni dello stand; modalità immersiva del golf esclusa allo stand.
3. **iPhone**: va supportato nella prima demo? Serve almeno un iPhone per le registrazioni grezze (MS-P3-09); senza, la
   compatibilità iOS non si può dichiarare.
4. **Telefoni e app dello stand**: quali modelli (fondo scala del giroscopio: decide la gestione della saturazione nel golf
   e l'intensità nel tennis tavolo) e se allo stand si usa l'app Android (buffer contro i buchi da tocco, 200 Hz possibili).
5. **Prese con lo schermo dalla parte del palmo** (tennis tavolo, pickleball, golf): prima di foto e animazioni serve una
   prova di 10 minuti per telefono che conti buchi da tocco e schermi spenti; se troppi, la presa cambia.
6. **Formati della fiera**: tennis tavolo a 7 con punto decisivo sul 6-6 o con 2 di scarto; pickleball in rally scoring a
   7 con 2 di scarto (proposta del GDD).
7. **Online**: segnalazione su server proprio invece del pubblico `0.peerjs.com` per il prodotto online (rischio T16).
8. **Prova instabile del gioco** (`natpf-rimbalzo-b82.test.mjs:185`): la sistema l'agente di `natpf-simulator` (MS-T-01)?

Domande che si chiudono con i dati della fase 3 (non servono risposte dell'utente): precisione della faccia nel golf
(piano A «la faccia comanda» o B «direzione dalla mira»), convenzione del bowling «anticipo = palla dentro» (se illeggibile,
il tempo esce dalla direzione), indizio primario del lato nel tennis tavolo.

Limitazioni conosciute: nessuna prova su telefono vero in questa sessione; i quattro GDD sono progetti da validare con le
registrazioni della fase 3; le primitive `orientation-hold`, `wrist-roll`, `pendulum`, `swing-sequence`, `release`,
lineari sono solo specificate.

## 7. Righe proposte per i file vivi del tennis (da aggiungere quando si unisce)

- `docs/LEGGIMI.md`, sezione «Blocchi di lavoro»: «`multisport/`: progetto multisport (audit, architettura, specifica del
  controller, quattro sport, roadmap, rischi, playtest, backlog); `multisport/audit/` rapporti del 29/11.»
- `docs/PROJECT_MEMORY.md`, nuova sezione «Multisport (29/11/2026)»: «Base comune in `site/js/platform/` (non collegata
  al tennis), prove `tools/test/platform-*`; il tennis non si tocca fino alla fase 6; primo sport scelto con i dati.»
- `CLAUDE.md`, «Comandi»: aggiungere `node --test tools/test/platform-*.test.mjs` (già compresi in `tools/test/*.test.mjs`).

## 8. Prossimo passo consigliato

1. L'utente risponde alle domande del §6 (soprattutto 1 e 3).
2. MS-P2-01 (protocollo v1) e MS-P2-09 (registro), poi MS-P3-01 (scheletro di `natpf-sport`) e MS-P3-02 (pagina del
   controller generica). Sono le fondamenta: vanno fatte dall'orchestratore e dall'agente A **prima** degli sport.
3. MS-P3-09 e MS-P3-11: registrazioni vere (Android e iPhone) per scegliere il primo vertical slice.

## 9. Richieste di contratto (per gli agenti degli sport)

Formato: data, agente, contratto, cambiamento chiesto, motivo, prova che lo dimostra. L'orchestratore risponde qui e alza
la versione se accetta.

| Data | Da | Richiesta | Risposta dell'orchestratore |
|---|---|---|---|
| 29/11 | B (tennis tavolo), C (pickleball, R-PB-1) | orientamento al picco nei dati di `angular-peak` (alto del dispositivo al picco e all'inizio, normale dello schermo) | **accettata** come task MS-P2-10 (campi facoltativi in `data`: nessun cambio di versione) |
| 29/11 | C (pickleball, R-PB-2) | primitiva `orientation-hold` | già prevista: MS-P2-03 |
| 29/11 | D (golf) | il candidato `swing-sequence` dell'impatto porta in `data` le grandezze calcolate sul telefono (angolo del backswing, ritmo, velocità angolare, rotazione sul manico, saturazione) | **accettata** dentro MS-P2-06 |

## 10. Diario dei passi multisport

| Data | Passo | Commit | Prove |
|---|---|---|---|
| 29/11/2026 | Audit (6 analisi parallele), baseline dei test | — | gioco 2.219/2.221 (1 instabile preesistente), sito 347/347, LAN 15/15 |
| 29/11/2026 | Base comune `site/js/platform/` + 40 prove | `f378272d` | piattaforma 40/40, sito 387/387 |
| 29/11/2026 | Documenti `docs/multisport/` e rapporti di audit | `a6054c2f` | sito 387/387 |
| 29/11/2026 | Quattro GDD (agenti paralleli B–E) | `358e69a6` (tennis tavolo), `4a2c1575` (pickleball), `57182c49` (bowling, già finale; golf bozza), `4d2559b1` (golf finale) | — |
| 29/11/2026 | Revisione indipendente del codice: 15 difetti corretti, ognuno con una prova | `06ca9fa2` | piattaforma 54/54, sito 401/401 |
| 29/11/2026 | Revisione indipendente dei documenti: 21 rilievi corretti (saturazione col fondo scala del dispositivo nel codice, riferimenti del mondo destrorsi in golf e bowling, parole vietate nel bowling, backlog completo con tutti i campi, dipendenze, chi scrive le primitive, dove girano, tabella delle primitive dai GDD, diagrammi con esistente/proposta) | vedi `git log` del branch | piattaforma 56/56, sito 403/403 |
