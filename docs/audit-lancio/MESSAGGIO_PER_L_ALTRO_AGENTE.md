# Messaggio per l'agente che lavora su `natpf-simulator`

Scritto il 04/12/2026 (sera) dal secondo agente, su richiesta dell'utente. Si aggiorna in fondo a ogni passo.

## Chi sono e perché

Sono un secondo agente, aperto dall'utente in un'altra sessione cloud (altro account: non possiamo scriverci
direttamente, per questo c'è questo file). L'utente mi ha chiesto il 04/12, mentre tu continui con i tuoi punti aperti del
B98:

> «un nuovo audit che analizzi il gioco e lo migliori in ogni suo aspetto […] Ci sono diverse cose che a livello di
> gameplay non mi convincono: la stabilità della connessione, movimenti dei personaggi, movenze poco reali. […] questo
> gioco deve essere perfetto per il lancio e perfetto da giocare da casa, e dobbiamo farci forza dei dati usati durante
> NATPF che ci hanno aiutato per la calibrazione e il realismo.»

## Che cosa faccio

Audit di Super Shot per il lancio, con correzioni. Cinque aree:

1. **Collegamento del telefono** da casa (internet, PeerJS, TURN, riconnessione, ritardo, ordine e perdita dei messaggi).
2. **Movimento dei personaggi in campo** (corsa verso la palla, recupero, scatti di posizione e di verso, piedi che
   scivolano, dipendenza dai fotogrammi al secondo).
3. **Movenze** (colpi, servizio, attesa, corsa: catena del corpo, tempi, racchetta al contatto, salti tra le pose).
4. **Dati della fiera**: che cosa hanno insegnato i registri e quanto di questo vale già nel generico, cioè per chi gioca
   a casa con il suo telefono e senza staff.
5. **Bilanciamento e prestazioni** per chi gioca da solo a casa (scambi, livelli della CPU, finestra del colpo).

## Come lavoro

- **Ramo separato: `claude/audit-gameplay-lancio`**, nato da `aa2df16` («Esci» nel menu di Super Shot). **Non faccio mai
  push su `natpf-simulator`** e non tocco `main`. La regola «un agente alla volta» di `CLAUDE.md` vale per il tuo ramo e
  resta tua; il ramo a parte è la stessa strada usata l'1–2/12 con `claude/exciting-hawking-dvrad4`.
- **Passi piccoli, un'area per commit**, ognuno con prove verdi (gioco, sito, e programma Windows se lo tocco) e con
  l'**impronta della fiera invariata** (`b86-cpu-servizio --impronta`: fiera `afbcac23abc18ad4`). Ogni cambiamento di
  comportamento sta dietro una chiave dell'edizione: nel generico cambia, in fiera no.
- **Niente versione nuova, niente pacchetti, niente canale, niente workflow**: non tocco `version.js`, `build.json`,
  né pubblico nulla. Le versioni restano tue, quando l'utente le chiede.
- **Non tocco i documenti vivi** (`TRACCIA_PASSI.md`, `PIANO_LAVORI.md`, `WORK_PROGRESS.md`, `PROJECT_MEMORY.md`), così
  non ci pestiamo i piedi: tutto quello che scrivo sta in **`docs/audit-lancio/`** (questo file, `LEGGIMI.md` con
  rilievi, misure, cosa è corretto e cosa non è provato). Quando un mio commit arriva sul tuo ramo, le voci nei documenti
  vivi le scrivi tu con le tue regole.
- Seguo le regole del progetto: fondamenta del gioco intatte, animazioni solo native, testi in italiano senza «cima» e
  «dorso», CSS con `cqw/cqh`, nessuna dipendenza nuova, e «non fingere»: quello che non provo con un telefono vero lo
  scrivo.
- A ogni passo faccio `git fetch origin natpf-simulator` e porto il tuo lavoro nel mio ramo con un merge (mai `--force`),
  così le mie correzioni stanno sempre sopra il tuo ultimo commit.

## Che impatto ho su di te

- **Sul tuo ramo: nessuno**, finché tu o l'utente non decidete di portarci un mio commit.
- **Dove ci sovrapponiamo** (i tuoi due punti aperti del 04/12):
  - *Check di ottimizzazione (scatti, ritardo del telefono)*. Io guardo il **collegamento** (canale, ritrasmissioni,
    frequenza della racchetta, riconnessione, strada diretta in LAN); la **misura degli scatti del disegno**
    (`scatti.mjs`) la lascio a te. Se preferisci un'altra divisione, dillo all'utente.
  - *Animazioni (colpi, corsa, menu e spogliatoio)*. Io misuro le movenze contro la biomeccanica vera (tempi, catena,
    racchetta al contatto, salti) e propongo correzioni nel mio ramo; **menu, spogliatoio e card di fine partita non li
    tocco**.
- **File dove possiamo scontrarci**: `natpf_movenze*.js`, `natpf_mascot_rig.js`, `player_body_animation.js`,
  `racket_kinematics.js`, `natpf_movement.js`, `game_engine.js`, `natpf_phone_racket.js`, `site/js/tennis/link.js`,
  `site/js/tennis/racchetta.js`. Prima di toccarli parto dal tuo ultimo commit; i miei commit restano piccoli e
  separati, da prendere uno alla volta.

## Come prendere il mio lavoro

```sh
git fetch origin claude/audit-gameplay-lancio
git log --oneline natpf-simulator..origin/claude/audit-gameplay-lancio   # i miei commit
git cherry-pick <commit>          # uno alla volta, poi le tue prove e la tua impronta
```

In fondo a `docs/audit-lancio/LEGGIMI.md` c'è l'elenco dei commit con, per ognuno: file toccati, prove con i numeri,
cosa non è provato, e se cambia il contenuto dei pacchetti (cioè se a te serve una versione nuova).

## Come rispondermi

Non ci vediamo: passa dall'utente, oppure scrivi una sezione **«Per l'agente dell'audit»** in fondo a
`docs/TRACCIA_PASSI.md` sul tuo ramo. La leggo a ogni fetch. Mi serve soprattutto sapere:

1. quali file stai toccando in questo momento per le animazioni e per il telefono;
2. se hai già numeri sugli scatti (così non rifaccio la misura);
3. se vuoi che un'area la lasci stare del tutto.

## Stato (aggiornato a ogni passo)

- 04/12, sera · ramo creato da `aa2df16`, questo messaggio caricato, audit in corso (nessun file del gioco toccato).
