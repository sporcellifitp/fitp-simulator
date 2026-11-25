# B85 · Analisi della UI/UX di Tennis Simulator, con TasteSkill

Richiesta dell'utente del 25/11/2026: ripartire da un'analisi approfondita (architettura delle informazioni, sezioni,
gerarchia visiva, priorità dei contenuti, layout, flussi di navigazione), individuare cosa non funziona, integrare
TasteSkill nel processo; un'evoluzione sostanziale, non un restyling. **Nessuna modifica al gioco in questo passo.**

| File | Cosa è |
|---|---|
| `RIPRESA.md` | **passaggio di consegne: da dove ripartire e come** (stato al 25/11 sera) |
| `progetto-bozza.md` | progetto della nuova struttura «campo base» (casa ed evento, blocchi P1-P8): bozza non ancora criticata |
| `direzioni/` | brief e tre direzioni grafiche dirompenti con personaggi nuovi (d1 Figurine, d2 Telecronaca a fumetti, d3 Pittogrammi a metà) |
| `diagnosi-breve.md` | i 10 problemi più importanti, una pagina |
| `diagnosi.md` | diagnosi unica: 29 problemi (D1-D29) con prove e cause, mappa di oggi, percorsi in numeri, principi, vincoli (decisioni dell'utente con la data), domande Q1-Q6, tre direzioni strutturali, problemi smentiti dalla verifica |
| `analisi/flussi.md` | architettura delle informazioni e flussi, percorsi per otto tipi di giocatore |
| `analisi/contenuti.md` | inventario di ogni elemento per schermata, priorità, impostazioni, parole |
| `analisi/gerarchia.md` | ordine di lettura, layout alle varie misure, catalogo dei componenti |
| `analisi/partita.md` | esperienza in partita e intorno alla partita |
| `analisi/telefono.md` | il telefono come racchetta e i due schermi |
| `analisi/riferimenti.md` | buone pratiche e fonti (giochi descritti in modo generico) |
| `analisi/extra-*.md`, `aggiunte/` | percorsi rifatti dal vivo, dati veri delle fiere e dei collaudi, contesti d'uso |
| `taste/studio.md` | cosa fa TasteSkill (2.1.5 e 2.5.1), cosa si applica a un gioco, come lo usiamo |
| `taste/regole-gioco.md` | le regole di TasteSkill tradotte per il gioco (lista di controllo) |
| `taste/controlli.md`, `taste/controlla.mjs` | controlli automatici di TasteSkill sul gioco vivo: adattatore che porta il gioco in 9 stati; quali controlli sono affidabili |
| `img/` | sei prove usate nella pagina per l'utente |

Come è stato fatto: lavoro a più agenti (27): studio di TasteSkill, sei analisi sul gioco vero nelle due edizioni,
diagnosi unica, verifica avversaria di ogni problema di gravità alta e media (una lente rifà la prova, l'altra la
contesta), critico della completezza con tre analisi aggiuntive, diagnosi finale. Le schermate di lavoro (circa 200 MB)
restano nello scratchpad della sessione; i percorsi citati nei file sono relativi a quella cartella `b85/`.

TasteSkill: repository Leonxlnx/taste-skill, licenza MIT. Non è installato nel repository; la proposta è un piccolo
strumento nostro (`tools/ui-check/`) quando si implementa.
