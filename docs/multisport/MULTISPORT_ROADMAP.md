# Roadmap multisport

Data: 29/11/2026. Stato: piano. Niente stime di durata arbitrarie: le fasi hanno **criteri di completamento**, non date.
La dimensione dei lavori è nel backlog (`MULTISPORT_BACKLOG.md`, taglie relative S/M/L/XL). Vincoli del progetto: il
tennis in produzione non si tocca fino alla fase 6; al più due agenti di sviluppo insieme; una sola variabile cambiata
per giornata di playtest.

## 1. Fasi

| Fase | Obiettivo | Uscita | Criterio di completamento | Stato |
|---|---|---|---|---|
| **0 · Audit e baseline** | capire il tennis prima di toccare | `MULTISPORT_AUDIT.md`, rapporti, test di base eseguiti | mappa dell'architettura, flusso del controller, lezioni, bug verificati, test di base (gioco 2.219/2.221 con 1 fallito preesistente, sito 347/347, LAN 15/15) | **fatto** (29/11) |
| **1 · Specifiche dei quattro sport** | game design tecnico | 4 GDD, `SPORTS_COMPARISON.md` | per ogni sport: controllo, gesti v1, fisica, regole con fonte, calibrazione, metriche, rischi, vertical slice | **fatto** (29/11), da rivedere con l'utente |
| **2 · Contratti condivisi** | interfacce stabili prima del parallelo | `site/js/platform/` v1 con prove; protocollo v1; registro degli sport | contratti con prove di contratto; caratterizzazione sui dati veri; protocollo v1 scritto e provato con un telefono finto **con assi verificati** | **in parte**: contratti, primitive (3 su 10), sessione, tuning e replay fatti, provati (56 prove) e rivisti da un revisore indipendente (15 rilievi corretti); restano protocollo v1, primitive proposte, registro |
| **3 · Strumenti e dati** | sviluppare con misure, non a sensazione | pagina del controller generica, motion debugger, registrazione, replay lab, calibration lab, prova guidata etichettata | registrazioni etichettate di 3 persone × 30 gesti per i gesti chiave dei 4 sport (+ iPhone e Android); prima baseline di latenza fine a fine; ordine degli assi e segno verificati su iPhone | da fare |
| **4 · Vertical slice** | un prototipo giocabile minimo per sport | 4 slice in `natpf-sport/src/sports/<id>/` dietro flag | criteri di accettazione del §4 su ogni slice; nessuna regressione degli altri sport né del tennis | da fare |
| **5 · Playtest comparativi** | divertimento e controllo con persone vere | rapporto comparativo, backlog per sport | protocollo `PLAYTEST_PROTOCOL.md` eseguito su principianti ed esperti, almeno 2 telefoni Android e 1 iPhone | da fare |
| **6 · Consolidamento** | integrazione stabile | menu multisport, sessioni, build e deploy; estrazioni dal tennis | ogni estrazione sotto le impronte del tennis; build della fiera invariata | da fare |
| **7 · Evoluzione** | solo dopo slice validati | multiplayer, classifiche, tornei, modalità evento, profili, nuovi sport, più controller, accessori (es. grip `docs/hardware/`) | decisione dell'utente | non iniziata |

## 2. Dipendenze

```mermaid
flowchart TB
  classDef fatto fill:#dde6f3,stroke:#3a5f95,color:#1a1a1a
  classDef parziale fill:#e8e0f3,stroke:#6a4a95,color:#1a1a1a
  classDef dafare fill:#f6ead2,stroke:#a07a2a,color:#1a1a1a
  F0[0 Audit]:::fatto --> F1[1 Specifiche]:::fatto
  F0 --> F2[2 Contratti]:::parziale
  F1 --> F2
  F2 --> F3a[3a Pagina controller<br/>protocollo v1]:::dafare
  F2 --> F3b[3b Motion debugger<br/>replay lab]:::dafare
  F3a --> F3c[3c Registrazioni etichettate<br/>Android + iPhone]:::dafare
  F3b --> F3c
  F3c --> D{Scelta del primo<br/>slice sui dati}
  D --> S1[4 Slice A]
  D --> S2[4 Slice B]
  S1 --> S3[4 Slice C]
  S2 --> S4[4 Slice D]
  S3 & S4 --> F5[5 Playtest]
  F5 --> F6[6 Consolidamento]
  F6 --> F7[7 Evoluzione]
  T0[Telefono vero e latenza<br/>fine a fine] --> S_TT[Prerequisito del<br/>tennis tavolo]
  H200[Decisione 60/200 Hz<br/>con l'app Android] --> S_G[Prerequisito del golf]
  SAFE[Laccio e regole di<br/>sicurezza dello stand] --> S_G
  SAFE --> S_B[Prerequisito del bowling]
  class D,S1,S2,S3,S4,F5,F6,F7,T0,S_TT,H200,S_G,SAFE,S_B dafare
```

Legenda: blu **fatto**, viola **in parte** (contratti, 3 primitive su 10, sessione, tuning e replay fatti e provati),
ocra **da fare**.

## 3. Milestone

| Milestone | Contenuto | Dipende da | Criterio |
|---|---|---|---|
| M0 | audit, specifiche, contratti v1 di base | — | **raggiunta** (questo pacchetto) |
| M1 · «controller che parla» | pagina del controller generica, protocollo v1 con `hello/welcome` e capacità, frame binario v2, sessione unica con N posti, motion debugger | M0 | un telefono Android e un iPhone collegati alla stessa sessione mostrano nel debugger campioni, orientamento, candidati con motivi; riconnessione dopo schermo spento senza ciclo |
| M2 · «dati etichettati» | prova guidata per i 4 sport, registrazioni durevoli, replay lab con confronto | M1 | dataset di almeno 3 persone × 30 gesti per gesto chiave, con intenzione; baseline di richiamo, falsi positivi, scarto di tempo e latenza fine a fine |
| M3 · «primo slice» | lo sport scelto con i dati di M2 | M2 | criteri di accettazione §4 e dello sport |
| M4 · «quattro slice» | gli altri tre, al più due in parallelo | M3 (nucleo comune stabilizzato) | criteri §4 per ognuno |
| M5 · «playtest» | protocollo comune | M4 | rapporto comparativo con numeri e osservazioni separati |
| M6 · «piattaforma» | menu multisport, estrazioni dal tennis, build/deploy | M5 + sì dell'utente | build della fiera invariata, impronte del tennis identiche |

## 4. Criteri di accettazione comuni di un vertical slice

Un gioco non è pronto perché la scena si apre. Ogni slice dimostra, con prove automatiche e una sessione con telefono
vero:

1. pairing completato con il flusso unico (QR → telefono → sport e ruolo mostrati);
2. calibrazione guidata (comune + sport) entro il tempo obiettivo dello sport;
3. sensori attivi e dati validi (frequenza misurata, assi e segno verificati per quella piattaforma);
4. movimento riconosciuto, con candidati e motivi visibili nel motion debugger;
5. azione coerente con il movimento (replay etichettato: richiamo e falsi positivi sopra/sotto le soglie fissate dopo
   la baseline di M2: **i numeri si fissano dopo la misura**, non prima);
6. feedback chiaro sul grande schermo e sul telefono (mai solo vibrazione);
7. nessun falso trigger sistematico (prova con movimenti accidentali registrati);
8. sessione giocabile completa (inizio → fine partita/sfida → rigioca);
9. gestione della riconnessione (schermo spento, rete persa, ritorno) senza cicli e con l'azione interrotta decisa
   dallo sport;
10. test automatici verdi (dello sport, della piattaforma, e del tennis invariati);
11. nessuna regressione degli altri sport;
12. prestazioni sufficienti sul dispositivo di riferimento (fotogrammi al secondo e tempo di caricamento misurati).

## 5. Che cosa è indispensabile per una demo pubblica e che cosa si rimanda (domande 32–33)

| Indispensabile | Rimandabile |
|---|---|
| un pairing semplice per i visitatori e lo staff con il solo mouse | multiplayer tra computer, classifiche online, tornei |
| calibrazione ≤ 10 s senza blocchi | profili persistenti dei giocatori |
| tutorial ≤ 60 s con prova senza punteggio | cosmetici, progressioni lunghe |
| gesti v1 dello sport riconosciuti in modo spiegabile | gesti avanzati (sidespin, servizi con effetto, hook controllati finemente) |
| sicurezza (laccio, spazio, niente lanci) | modalità immersiva del golf allo stand |
| app Android dello stand con «Fissa app», telefoni abbinati una volta | supporto iOS completo allo stand (serve prima la verifica dei sensori) |
| registro anonimo con intenzione nelle sfide | analisi avanzate |
| «Torna alla versione di prima» e nessun aggiornamento durante l'evento | aggiornamento automatico dell'app Android |
