# B86 · Piano per movenze e colpi naturali (26/11/2026)

Richiesta dell'utente dopo il video di 10 s: «sulle movenze sono ancora innaturali. Fatti aiutare da Higgsfield con la
generazione delle movenze e dei colpi in maniera reale. Fai un piano d'azione per migliorarle».

## Perché oggi sembrano innaturali
1. **Le pose sono scritte a mano nel codice.** Ogni colpo è fatto di poche pose chiave interpolate, più una correzione della
   mano verso la palla (B86 personaggi). Il risultato è un movimento a scatti: mancano la rotazione di anche e spalle, il
   trasferimento del peso, l'accompagnamento e il ritorno. Il corpo non lavora come quello di un giocatore vero.
2. **Il colpo parte troppo tardi.** La preparazione comincia quando il motore decide il colpo, quasi all'impatto. Un
   giocatore vero si prepara mentre la palla arriva. Per la CPU il colpo parte all'impatto e la palla riparte 1,3 m più avanti.
3. **Gli spostamenti sono un ciclo di corsa unico.** Mancano i passi laterali, il passo incrociato, lo split-step e la
   frenata.

## L'idea
Movimenti presi da riprese realistiche invece che inventati. Higgsfield genera **video di riferimento** di un giocatore
vero che fa ogni colpo, con camera ferma e corpo intero in vista. Da quei video si **estrae lo scheletro 3D fotogramma per
fotogramma** con MediaPipe Pose, che è già nel progetto (lo usa la webcam), offline e gratis. Lo scheletro diventa una
**clip di animazione leggera** (un file JSON di 20-40 KB per colpo) che muove i nostri personaggi, sia 3D sia quelli
disegnati nel codice. I video servono solo come fonte: non entrano nel gioco (regola del 28/10 sulle clip dei gesti).
**La fisica non cambia:** il tempo della clip si allinea all'istante d'impatto che il motore già calcola.

## Fasi
| Fase | Cosa | Costo Higgsfield | Prova |
|---|---|---|---|
| F0 | Elenco delle 16 movenze, con fasi e tempi: preparazione, carica, impatto, accompagnamento, ritorno. | 0 | tabella dei tempi |
| F1 · pilota | Video di riferimento di **dritto, rovescio a due mani, servizio, split-step con passo laterale**, camera laterale e 3/4, 2 versioni ciascuno (≈ 8 clip da 5 s, Seedance 2.5, 720p, senza audio). Si scelgono con te le versioni migliori, su fogli di fotogrammi. | ≈ 280 crediti (35 a clip, preventivo verificato) | fogli di fotogrammi |
| F2 | Estrazione dello scheletro 3D con MediaPipe Pose nel browser senza schermo, filtro anti-tremolio, piedi a terra, fotogramma d'impatto. | 0 | video affiancato riferimento/scheletro |
| F3 | Trasferimento sui personaggi: clip per il rig dei 3D e per quello dei personaggi del codice. Tempo allineato all'impatto del motore, varianti per palla bassa, media e alta, correzione finale della mano verso la palla, mancini a specchio. | 0 | foglio per colpo prima/dopo |
| F4 | Livello d'animazione: preparazione che parte quando la palla arriva (solo disegno), rotazione di anche e spalle, peso, accompagnamento, ritorno; spostamenti fusi (corsa, passi laterali, passo incrociato, frenata) con i piedi fermi a terra. | 0 | video di 10 s, lo stesso scambio |
| F5 · facoltativa | Anteprima con il «motion control» di Higgsfield: Fulmine che fa il movimento di riferimento, per approvare lo stile prima di scrivere il codice. | da preventivare | video di 5 s |
| F6 | Estensione agli altri colpi: tagliato, volée di dritto e di rovescio, schiacciata, pallonetto, palla corta, risposta al servizio, rovescio a una mano. | ≈ 12-16 clip, 420-560 crediti | come F1-F3 |
| F7 | Verifica: impronta dello scambio identica (fisica), prestazioni, peso dei file, video di 10 s affiancato al precedente. | 0 | test e video |

Regole: progetto Higgsfield dedicato, cancellato alla fine (la cronologia la cancella l'utente); nei testi per Higgsfield
niente nomi di giochi o di persone reali; preventivo prima di ogni generazione.

## Decisioni dell'utente
- **Budget:** pilota (≈ 280 crediti) e poi il resto dopo l'ok, oppure tutto subito (≈ 700-850 crediti). Crediti disponibili
  oggi: circa 2.146.
- **Due ritocchi che toccano il gioco** (oggi vietati senza permesso), segnalati dall'agente dei personaggi:
  1. la CPU colpisce quando la palla è ancora a 1,32 m davanti a lei (proposta: 0,6-0,8 m);
  2. il lancio del servizio sale a 3,36 m (proposta: circa 2,8 m).

  Senza questi due ritocchi la CPU resta un po' innaturale anche con le animazioni nuove.
