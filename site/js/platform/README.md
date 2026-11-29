# site/js/platform · base comune del motion controller multisport

Stato: **proposta implementata, NON collegata al gioco**. Nessun file del tennis importa questi moduli: il tennis
continua a funzionare esattamente come prima. Il piano completo è in `docs/multisport/` (architettura §8 per la migrazione, specifica del
controller, backlog).

Perché qui: `site/js` è già il posto dei moduli che servono sia alla pagina del telefono sia al gioco (alias `@natpf`
del gioco). I moduli non sono ancora nell'elenco `ALLOWED` di `natpf-tennis/scripts/natpf-site-plugin.mjs`, quindi non
finiscono nei pacchetti finché la pagina del controller e l'app `natpf-sport` non li usano (task MS-P3-01 e
MS-P3-02 di `docs/multisport/MULTISPORT_BACKLOG.md`, con un plugin proprio: quello del tennis non si tocca).

| Modulo | Responsabilità | Prove |
|---|---|---|
| `motion-frames.js` | riferimenti (dispositivo, giocatore), ordine degli assi del giroscopio, segno dell'accelerazione, mano (riflessione esplicita), quaternioni, filtro d'orientamento, verifica matematica dell'ordine degli assi | `tools/test/platform-frames.test.mjs` |
| `motion-contracts.js` | contratti versionati: `SensorFrame`, `GestureCandidate`, `SportAction`, `ControllerFeedback`, `CalibrationProfile` (estensioni per sport isolate), telemetria senza dati personali; adattatori dai campioni del tennis | `platform-contracts.test.mjs` |
| `tuning.js` | parametri a strati con precedenza fissa e schema (limiti, unità), confronto tra configurazioni | `platform-tuning.test.mjs` |
| `motion-primitives.js` | primitive di movimento: picco della velocità angolare (nucleo del rilevatore del tennis, senza le regole del tennis), pausa/posa neutra, inversione del verso | `platform-primitives.test.mjs` |
| `controller-session.js` | macchina a stati unica della sessione del controller (abbinato, calibrazione, pronto, in gioco, pausa, ripresa, perso) con tempi del tennis | `platform-session.test.mjs` |
| `replay.js` | campioni registrati → `SensorFrame`, abbinamento con etichette (veri/falsi positivi), confronto di due configurazioni | `platform-replay.test.mjs` |

Regole:
- moduli puri: niente DOM, niente orologio di sistema (il tempo arriva dai campioni o da chi chiama), niente stato
  globale; tutto si prova con `node --test tools/test/platform-*.test.mjs`;
- unità sempre nel nome o nel contratto: ms, °/s, m/s², gradi; riferimento del dispositivo come Android/W3C;
- valori di base presi dal tennis **solo come punto di partenza**: ogni sport li ritara con misure (replay lab);
- ogni cambiamento al contratto alza `MOTION_CONTRACT_VERSION` e aggiunge una prova di compatibilità.

Revisione indipendente del 29/11: 15 rilievi (tra cui la destra del riferimento del giocatore rovesciata e l'inversione
senza isteresi), tutti corretti, ognuno con una prova: 56 prove in tutto.

Caratterizzazione sui dati veri (`tools/test/session-28-10.data.mjs`, Android, 28/10): il picco generico ritrova i 6
colpi del rilevatore del tennis con lo stesso istante e lo stesso picco (scarto < 1%) e nessun picco in più; la verifica dell'ordine degli assi
conferma su tutte e 5 le finestre l'ordine x,y,z di Chrome trovato dal B74.
