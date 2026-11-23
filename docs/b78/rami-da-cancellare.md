# B78 · Rami di GitHub da cancellare (per l'utente)

Fatto il 23/11/2026 guardando i rami remoti dopo `git fetch --prune` (storia completa). Confronto con `natpf-simulator`
al commit `23e7660`. **Nessun ramo è stato cancellato e non è stato fatto nessun push: le cancellazioni le fa l'utente
da GitHub.**

## In breve

- I rami remoti sono 26: quello di lavoro (`natpf-simulator`) e altri 25.
- 9 (tra cui `main`) sono già tutti dentro `natpf-simulator`: si cancellano senza perdere niente.
- 13 hanno un solo commit in più, vecchio e superato (10 sono salvataggi del 17–18/10 della cartella `natpf-argon`, che
  oggi è `natpf-tennis`): si cancellano.
- 2 hanno lavoro sulle mascotte che non è in `natpf-simulator` in quella forma: consiglio di cancellarli, ma decide
  l'utente (sotto è scritto cosa si perde).
- 1 (`claude/higgsfield-connector-modify-gph02v`) contiene un altro progetto, mai entrato nel gioco: **da tenere** finché
  l'utente non decide.

## Passi, nell'ordine

### 1. Cambiare il ramo predefinito da `main` a `natpf-simulator`

Oggi il ramo predefinito su GitHub è `main`, che contiene solo il primo commit del 24/09/2026 («Prototipo v0.1 di Foro
Italico World»).

1. Aprire `https://github.com/sporcellifitp/fitp-simulator/settings` (Settings → General).
2. Alla voce **Default branch** premere il pulsante con le due frecce, scegliere `natpf-simulator`, premere **Update** e
   confermare.

Che cosa cambia:

- **Pagina del repository e link**: chi apre il repository vede il gioco e il README nuovo, non più il prototipo del
  24/09. I link senza ramo (per esempio `…/fitp-simulator` o «Code → Download ZIP») puntano a `natpf-simulator`. I link
  che contengono `main` nell'indirizzo (`…/blob/main/…`) continuano a funzionare finché `main` esiste; dopo la
  cancellazione danno «404».
- **Clone**: un `git clone` nuovo scarica `natpf-simulator` senza doverlo indicare.
- **Actions**: i quattro workflow (prove, build del gioco, installer Windows, app Android) partono già a ogni push su
  `natpf-simulator`: questo non cambia. Cambia il pulsante **Run workflow** nella scheda Actions: GitHub lo mostra solo
  per i workflow che sono nel ramo predefinito, quindi oggi può mancare e dopo il cambio c'è per tutti e quattro.
- **Pull request**: le nuove richieste hanno `natpf-simulator` come destinazione proposta. Due workflow
  (`natpf-simulator-tests.yml`, `natpf-tennis.yml`) partono sulle pull request solo se la destinazione è `main`: se un
  giorno si lavora con le pull request, quella riga va cambiata in `natpf-simulator` (oggi non si usano, quindi non è
  stata toccata).
- **Niente cambia** per i pacchetti, per Cloudflare e per il programma Windows.

### 2. Cancellare i rami

Da `https://github.com/sporcellifitp/fitp-simulator/branches` (scheda «All»): il cestino accanto a ogni ramo. GitHub
permette di ripristinare un ramo appena cancellato dalla stessa pagina, finché non la si ricarica; dopo, un ramo
cancellato si recupera solo conoscendo il codice del suo ultimo commit (è nelle tabelle qui sotto).

`main` si può cancellare solo **dopo** il passo 1 (GitHub non lascia cancellare il ramo predefinito). Se un ramo ha una
pull request aperta, cancellandolo la richiesta si chiude.

### 3. Dopo

- I due nomi di ramo vecchi scritti nei workflow (`feature/natpf-simulator-gameplay-audit`,
  `refactor/natpf-audit-20261015`, `feature/natpf-tennis-mvp`) restano come righe senza effetto: si possono togliere in
  un passo successivo.
- Sul computer di chi ha già il repository: `git fetch --prune` toglie i rami cancellati dall'elenco locale.

## Un solo repository, due nomi

Su GitHub esiste **un solo repository** per questo progetto: `sporcellifitp/fitp-simulator`. Il vecchio nome
`sergio4/foro-italico-world` non è una copia: è un rimando che GitHub tiene dopo il trasferimento e la rinomina del
10/11/2026. Il rimando smette di funzionare se qualcuno crea un repository nuovo con il vecchio nome nell'account
`sergio4`.

La copia locale su cui lavorano gli agenti usa ancora il vecchio indirizzo
(`origin = https://github.com/sergio4/foro-italico-world`): funziona grazie al rimando. Per metterlo a posto, una volta:

```sh
git remote set-url origin https://github.com/sporcellifitp/fitp-simulator
```

Non è stato fatto in questo blocco (un altro agente lavora in parallelo sulla stessa copia). Anche la cartella locale
si chiama ancora `foro-italico-world`: è solo un nome sul disco.

## Elenco dei rami

«Contenuto» = tutti i commit del ramo sono già in `natpf-simulator` (`git merge-base --is-ancestor`).
«In più» = commit del ramo che non sono in `natpf-simulator`.

### Da tenere

| Ramo | Ultimo commit | Data | Stato | Consiglio |
|---|---|---|---|---|
| `natpf-simulator` | `23e7660` | 23/11/2026 | ramo di lavoro | **tieni** (diventa il predefinito) |
| `claude/higgsfield-connector-modify-gph02v` | `46cb922` Documenti: aggiornamento parità col video pubblicato e verificato | 29/10/2026 | 12 commit in più: un altro gioco («SuperTennis Arena», cartella `esports-tennis/`, 73 file) pubblicato nella community Higgsfield. Non è mai entrato in `natpf-simulator` | **tieni** finché l'utente non decide: è l'unica copia di quel lavoro |

### Da cancellare: già contenuti in `natpf-simulator` (non si perde niente)

| Ramo | Ultimo commit | Data |
|---|---|---|
| `main` | `174dc1e` Prototipo v0.1 di Foro Italico World | 24/09/2026 |
| `analysis/priorities-audit-v2` | `0d382e1` docs: propose gameplay improvements for skill gap and shot placement | 15/10/2026 |
| `claude/lucid-cannon-us9l0g` | `6af91d3` Racchetta v0.8.1: branding dell'arena come nelle immagini di riferimento | 15/10/2026 |
| `claude/determined-tesla-8dgaks` | `40d58b2` Racchetta virtuale: piano d'intercetto della palla… | 22/10/2026 |
| `feature/natpf-simulator-gameplay-audit` | `a73299c` fix: render racket throat from both player viewpoints | 15/10/2026 |
| `feature/natpf-argon-mvp` | `2eb54c5` docs: NATPF Argon MVP analysis, architecture and how to play | 17/10/2026 |
| `feature/natpf-argon-lobby` | `55f27a7` feat(natpf-argon): console-style lobby, guided onboarding and practice point | 17/10/2026 |
| `feature/natpf-integrazione` | `2dd59eb` feat(natpf-tennis): complete white label | 18/10/2026 |
| `feature/natpf-tennis-v2` | `d8b7bec` Rovescio lungolinea non più letto come dritto | 19/10/2026 |

`main` va cancellato per ultimo, dopo il cambio del ramo predefinito. Con `main` sparisce da GitHub la pagina del
vecchio prototipo; il commit resta nella storia di `natpf-simulator`.

### Da cancellare: un commit in più, superato

| Ramo | Ultimo commit | Data | Cosa c'è in più |
|---|---|---|---|
| `refactor/natpf-audit-20261015` | `e29357a` Merge pull request #2 from sergio4/feature/natpf-argon-mvp | 17/10/2026 | solo il commit di unione della pull request n. 2; il contenuto unito è già in `natpf-simulator` |
| `analysis/priorities-audit` | `1d137f1` docs: add technical audit and prioritized roadmap | 15/10/2026 | prima stesura di `docs/PRIORITY_AUDIT.md` (72 righe); la versione successiva è in `docs/archivio/PRIORITY_AUDIT.md` |
| `claude/friendly-fermat-dwv2w2` | `32e5293` Ignora le cartelle di contesto PromptOps | 11/11/2026 | 6 righe in `.gitignore` per cartelle di uno strumento che il progetto non usa |
| `backup/20261017-2252/natpf-argon-lan` | `31bb813` | 17/10/2026 | salvataggio di lavoro in corso: documento dell'MVP, prova LAN, 5 righe della racchetta (cartella `natpf-argon`) |
| `backup/20261017-2252/natpf-argon-lobby` | `92566b7` | 17/10/2026 | salvataggio vuoto (nessun file cambiato) |
| `backup/20261017-2252/natpf-musica-whitelabel-161a02` | `fbc1448` | 17/10/2026 | salvataggio: foglio di stile dell'interfaccia e ritocchi all'audio (`natpf-argon`) |
| `backup/20261017-2252/natpf-personaggio-3d-f953d2` | `9fa4bed` | 17/10/2026 | salvataggio: ritocchi al personaggio 3D (`natpf-argon`) |
| `backup/20261017-2252/natpf-presa-skillgap-c7c7bd` | `6a920e2` | 17/10/2026 | salvataggio: prima stesura dello «skill gap» e script di prova (`natpf-argon`) |
| `backup/20261018-1030/natpf-argon-lan` | `09aaa99` | 18/10/2026 | come quello del 17/10, un giorno dopo |
| `backup/20261018-1030/natpf-argon-lobby` | `63fea68` | 18/10/2026 | salvataggio vuoto |
| `backup/20261018-1030/natpf-musica-whitelabel-161a02` | `bee3cff` | 18/10/2026 | come quello del 17/10, un giorno dopo |
| `backup/20261018-1030/natpf-personaggio-3d-f953d2` | `f1a41a1` | 18/10/2026 | come quello del 17/10, più 27 righe di documento |
| `backup/20261018-1030/natpf-presa-skillgap-c7c7bd` | `3c8b85a` | 18/10/2026 | un file (`site/js/tennis/face-tracker.js`) nella versione di allora; lo stesso cambiamento è già in `natpf-simulator` |

I dieci rami `backup/…` sono fotografie del lavoro non ancora salvato di sessioni del 17 e 18/10, sulla cartella
`natpf-argon` che il 18/10 è diventata `natpf-tennis`. Il lavoro di quelle sessioni è poi entrato in `natpf-simulator`
dai rami veri; i file dei salvataggi non coincidono byte per byte con quelli di oggi (il gioco è andato avanti di oltre
un mese), quindi «superato» è un giudizio sul contenuto, non una prova automatica.

### Da cancellare, ma con lavoro che non è in `natpf-simulator` (decide l'utente)

| Ramo | Ultimo commit | Data | Cosa c'è in più | Consiglio |
|---|---|---|---|---|
| `feature/natpf-mascotte-fine-partita` | `237c95e` Mascotte: 20 animazioni di Lob e Drop per la schermata di fine partita | 16/11/2026 | 1 commit: 20 GIF di Lob e Drop in `site/assets/mascotte/` (circa 4,7 MB) | **cancella**: prima stesura, rifatta nel ramo sotto e poi nel gioco (B58, versioni 2026-11-16.9–.11) |
| `feature/natpf-mascotte-fine-partita-2` | `d92e2de` B58: Lob e Drop a fine partita accanto al titolo, solo nel programma Windows | 16/11/2026 | 2 commit: le stesse 20 GIF in `natpf-tennis/public/media/mascotte/` e una versione del B58 | **cancella** se le GIF originali sono conservate altrove; il B58 è entrato in `natpf-simulator` con altri commit (`7772083`, `0a102d0`, `ddc1167`) e dal B63 le mascotte sono in 3D |

Se si vuole tenere una copia delle 20 GIF prima di cancellare: sono nel commit `9d48127`.

## Come sono stati fatti i controlli

```sh
git fetch --unshallow origin && git fetch --prune origin
git branch -r
git merge-base --is-ancestor origin/<ramo> origin/natpf-simulator   # contenuto sì/no
git rev-list --count origin/natpf-simulator..origin/<ramo>          # commit in più
git log origin/natpf-simulator..origin/<ramo>                       # di cosa parlano
git ls-remote --symref origin HEAD                                  # ramo predefinito: main
```

Non verificato: se ci sono pull request aperte su questi rami, regole di protezione dei rami o collegamenti esterni
(Cloudflare, Vercel) che pubblicano da `main`: si vede solo dalle impostazioni di GitHub e dei due servizi.
