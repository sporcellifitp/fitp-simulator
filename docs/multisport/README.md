# docs/multisport · piattaforma multisport con lo smartphone come motion controller

Prima consegna del 29/11/2026: audit del simulatore di tennis, piattaforma condivisa, specifiche di tennis tavolo,
pickleball, golf e bowling, organizzazione del lavoro. **Il tennis non è stato modificato.** L'unico codice nuovo è la
base comune in `site/js/platform/` (non collegata al gioco), con 54 prove in `tools/test/platform-*.test.mjs`.

Per riprendere il lavoro: leggere prima `AGENT_HANDOFF.md`.

| Documento | Contenuto |
|---|---|
| `AGENT_HANDOFF.md` | stato, scelte di branch, file, prove, decisioni, domande per l'utente, prossimo passo |
| `MULTISPORT_AUDIT.md` | stato reale del repository, architettura, percorso di un movimento, lezioni del tennis, bug verificati, test, file da non toccare |
| `MULTISPORT_ARCHITECTURE.md` | livelli, organizzazione del repository, sessione e pairing unico, protocollo v1, contratti, registro degli sport, tuning, migrazione, sviluppo parallelo |
| `MOTION_CONTROLLER_SPEC.md` | sensori e API, coordinate, calibrazione, filtri, primitive e confidenza, latenza, robustezza, strumenti di debug, dispositivi |
| `SPORTS_COMPARISON.md` | matrice del movimento, tassonomia delle primitive, matrice di priorità, risposte di game design |
| `TABLE_TENNIS_GAME_DESIGN.md` | tennis tavolo |
| `PICKLEBALL_GAME_DESIGN.md` | pickleball |
| `GOLF_GAME_DESIGN.md` | golf |
| `BOWLING_GAME_DESIGN.md` | bowling |
| `MULTISPORT_ROADMAP.md` | fasi, milestone, dipendenze, criteri di accettazione dei vertical slice |
| `MULTISPORT_RISK_REGISTER.md` | rischi tecnici, di prodotto e di esecuzione |
| `PLAYTEST_PROTOCOL.md` | protocollo comune, metriche comuni e per sport, privacy |
| `MULTISPORT_BACKLOG.md` | task atomici con priorità, taglia, dipendenze, accettazione, test, assegnatario |
| `audit/` | i sei rapporti di audit con le citazioni `file:riga` e lo script di misura |

Distinzione usata ovunque: **ESISTE** (nel repository prima di questo lavoro), **FATTO ORA** (aggiunto e provato in questa
consegna), **PROPOSTA** (da realizzare); fonti marcate [F] codice, [M] misura, [D] dichiarato, [U]/[S] fonte esterna,
[I] ipotesi, [DA MISURARE].

```mermaid
flowchart LR
  A[MULTISPORT_AUDIT] --> B[MULTISPORT_ARCHITECTURE]
  A --> C[MOTION_CONTROLLER_SPEC]
  B --> D[SPORTS_COMPARISON]
  C --> D
  D --> E1[TABLE_TENNIS] & E2[PICKLEBALL] & E3[GOLF] & E4[BOWLING]
  E1 & E2 & E3 & E4 --> F[MULTISPORT_ROADMAP]
  F --> G[MULTISPORT_BACKLOG]
  F --> H[MULTISPORT_RISK_REGISTER]
  F --> I[PLAYTEST_PROTOCOL]
  G --> J[AGENT_HANDOFF]
```
