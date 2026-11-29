# docs/multisport/audit · rapporti dell'audit del 29/11/2026

Sei analisi in sola lettura del repository a `natpf-simulator@7714fbff`, fatte in parallelo da agenti separati con
perimetri distinti e consolidate in `../MULTISPORT_AUDIT.md`. Si consultano, non si aggiornano: se il codice cambia,
vale il codice. Etichette usate: FATTO/[F] (codice con `file:riga`), DICHIARATO/[D], MISURATO/[M], IPOTESI/[I]; in A6
[U] fonte ufficiale, [S] secondaria, [P] articolo, [C] calcolo, [NV] non verificato.

| File | Ambito |
|---|---|
| `A1_telefono.md` | lato telefono: sensori, istanti, unità, assi e segni, filtri, feature, rilevatore del colpo, messaggi, calibrazione, soglie, schermo spento, riuso per altri sport |
| `A2_host_gesti.md` | lato computer: dal messaggio del colpo all'esito, finestra d'impatto, latenza, soglie, registro e replay, problemi noti, primitive presenti, file da non toccare |
| `A3_trasporto_sessione.md` | trasporti, protocollo, pairing, stati, timeout, bug storici di collegamento, orologi, edizioni e flag, build e deploy |
| `A4_motore_test.md` | motore di gioco, fisica, regole, CPU, accoppiamento, edizioni, inventario dei test, raccomandazione sull'app separata |
| `A5_evidenze_lezioni.md` | cronologia delle lezioni, dati quantitativi, stato dei bug, decisioni dell'utente, raccolta dati, processo multi-agente |
| `A6_ricerca_regole_api.md` | regole ufficiali (ITTF 2026, USA Pickleball 2026, Rules of Golf 2023, USBC 2026-27), numeri fisici, API dei sensori, letteratura su IMU e latenza, con URL |
| `strumenti/misura.mjs` | script dell'appendice di A1: rigioca i campioni veri del 28/10 nella catena del telefono (`node docs/multisport/audit/strumenti/misura.mjs`) |

Nota sui test: i numeri di prove citati dagli agenti sono quelli dei loro sottoinsiemi; la baseline completa eseguita
dall'orchestratore è in `../MULTISPORT_AUDIT.md` §1.3.
