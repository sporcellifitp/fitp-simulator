# B88 · Verso dei personaggi in fiera e inventario delle novità (28/11/2026)

Prodotto: **FIERA** (NATPF Simulator, edizione `torino-2026`). Correzione condivisa nel motore (vale anche per Super Shot).

## 1. Segnalazione dell'utente (28/11, con una foto)

«Ho aggiornato NATPF Simulator e si è aggiornato tutto; inoltre il verso dei personaggi è completamente sbagliato.
NATPF Simulator deve restare semplice e legato alla modalità fiera; puoi portare migliorie come Lob & Drop, ma tutto il
resto della personalizzazione (personaggi ecc.) deve restare invariato.»
Foto: arena della fiera («TORINO» sul campo), Lob & Drop, Drop al servizio con «AL SERVIZIO» sopra, **girato verso la
camera** invece che verso la rete; tabellone in alto a sinistra, «1 GAME», barra dell'energia.

## 2. Come si è aggiornato il programma e quale versione gira

- Il programma Windows legge il manifesto `windows/latest.json` del bucket R2 (`natpf-desktop/aggiornamenti.json`,
  `natpf-desktop/src/aggiornamenti.mjs`: mai senza il clic dell'utente, file controllato con dimensione e sha256) e
  installa l'ultima versione. Il manifesto lo scrive il workflow `.github/workflows/natpf-windows.yml` solo quando cambia
  `site/js/tennis/version.js` (o `natpf-desktop/`), solo per una versione più nuova, con la build della fiera
  (`NATPF_EDIZIONE: torino-2026`). Il gioco gira dai file dell'installer (`https://localhost:8443/?lan=1`,
  `natpf-desktop/src/desktop-core.mjs`), quindi senza parametri nell'indirizzo.
- Manifesto pubblico letto il 28/11: `build` **2026-11-26.1**, `NATPF-Simulator-Setup-2026-11-26.1.exe`, 134.742.216 B,
  sha256 `69b4e789…d8b4`, pubblicato il 26/11 alle 08:49 UTC, nota «Menu nuovo «Campo base»…». Dopo `e493ce4` nessun
  commit tocca `version.js` o `natpf-desktop/`: niente di nuovo pubblicato.
- Quindi l'utente gira la **2026-11-26.1 = `e493ce4`**, edizione fiera. Il programma scarica solo l'ultima: da qualunque
  versione partisse (la fiera si era fermata alla 2026-11-22.1) ha preso in un colpo solo tutte le novità fino alla 26.1.
- `windows/versioni.json` (per «Torna alla versione di prima», B55) elenca 26.1, 25.1, 24.4, 24.3, 24.2.

## 3. Causa

Nella 26.1 il menu «Campo base» (B85.13) è acceso di base anche in fiera (fuori dalle prove automatiche). La sua posa
(`posa()` in `natpf_campo_base.js`) gira la radice di chi gioca a 0,18 rad e dell'avversario a -0,22 rad (verso la
camera); il motore gira la radice solo quando crea il personaggio (`game_engine.js`, `_createActor`), e nella 26.1 nessuno
la rimetteva: chi gioca resta girato verso la camera per tutta la partita, le rivincite e le partite dopo. Vale per ogni
personaggio (Classici, Lob & Drop, personaggi 3D: sono tutti figli della stessa radice). Solo il disegno: fisica e colpi
non usano quella rotazione (impronte uguali, §5).

A HEAD (non pubblicato) il Campo base è già spento di base in fiera (B86 `f1f542a`, si vede solo con `?menu=campobase`) e
`9752fdc` rimette il verso quando il Campo base esce di vista (controllo ogni 250 ms). Restavano scoperti: i primi
fotogrammi dopo «Gioca», la chiusura del menu senza uscita di vista e la moviola di riserva
(`_resetReplayNetExchangePose`, che gira i personaggi di lato e non li rimetteva).

## 4. Correzione (B88)

- `natpf_verso_di_gioco.js`: `rimettiVersoDiGioco` vale anche per i compagni del doppio.
- `game_engine.js`: il motore la chiama quando il menu esce di vista (`_natpfBackdropFrame`, prima del primo fotogramma di
  partita, scambi di prova, allenamento o minigiochi) e a ogni servizio (`_setupPointServe`, dopo `_natpfStandStill`).
  Nel gioco normale non cambia niente (la radice è già nel verso di gioco).
- `natpf_campo_base.js`: `posa` esportata per le prove (stesso codice).
- Test nuovo `test/natpf-b88-verso-fiera.test.mjs` (10): motore vero senza browser in fiera (Campo base → partita e
  rivincita, ogni posa di Super Shot, uscita dal menu, moviola di riserva, gioco normale invariato) e personaggi veri della
  fiera disegnati (Classici, Lob & Drop con i modelli 3D, personaggi 3D) uguali a quelli di una partita mai passata dal
  menu. Senza la correzione 5 su 10 falliscono.

## 5. Prove

- Test: `natpf-b88-verso-fiera` 10/10 (senza la correzione 5/10); gioco 2214/2214, sito 347/347; build generica e della
  fiera ok.
- Impronte uguali prima e dopo la correzione: `b86-scala b86 6` traiettoria `8bee32e7a0888ded…`; `b86-cpu-servizio
  --impronta` fiera `afbcac23abc18ad4` e generico `9d17975be709ea66`; `fine-partita --impronte` (fiera) `9bf8cfa8d4da57f7`,
  `6c34ceb3678b6896`, `ed05dbe833424db2`, le stesse anche sulla 26.1: il gioco della fiera non è cambiato dalla 26.1.
- Nel browser (Chromium con SwiftShader, fiera, server di sviluppo: modelli 3D delle mascotte e personaggi 3D presenti come
  nel programma Windows), radice al servizio chi gioca / avversario: 26.1 dal Campo base 0,18 / -0,22 con Classici (in campo
  però i personaggi 3D), Lob & Drop (come nella foto) e Personaggi 3D, anche nella modalità fiera dello stand, nella
  rivincita e nella partita dopo «Menu» → «Gioca»; menu di prima π / 0. Con la correzione π / 0 in tutti i percorsi provati. Il «Gioca» della
  modalità fiera senza telefoni dello stand abbinati è partito con mouse e tastiera di prova.
- Non verificato: programma Windows vero, GPU vera, telefoni veri e telefoni dello stand, ledwall. Nella prova della
  rivincita i punti li dà la sonda; fine partita e rivincita sono quelle del gioco.
- Foglio prima/dopo (al servizio dopo il Campo base, 26.1 a sinistra, correzione a destra): `img/prima-dopo.webp`.

## 6. Inventario per la decisione dell'utente (cosa vede un visitatore della fiera)

Categoria: **P** = personalizzazione/personaggi · **LD** = Lob & Drop · **A** = altro. «Spegnibile per la sola fiera»:
voce del pacchetto `edizioni/torino-2026.js` o indirizzo (il programma Windows apre sempre `/?lan=1`: un parametro
d'indirizzo lì non si può dare).

| Novità | 24.4 | 25.1 | 26.1 (pubblicata) | HEAD + B88 (non pubblicata) | Cat. | Spegnibile per la sola fiera |
|---|---|---|---|---|---|---|
| Voce «3D» nella riga «Personaggi» di «Pronto per la partita» (11 personaggi 3D con nastro di ritratti, avversario scelto dal gioco), solo nel programma Windows | no | sì | sì | sì | P | sì: `personaggi.persone3d: false` (la scelta salvata «3D» torna a «Classici») |
| Aura nei colpi forti dei personaggi 3D | no | sì (solo con «3D») | sì | sì | P | sì, con la stessa voce |
| Menu «Campo base» al posto del menu e della pagina dello stand | no | no | **sì, acceso di base** | no (spento; solo `?menu=campobase`) | A | 26.1: solo `?menu=vecchio` (non usabile nel programma); HEAD: già spento |
| Nel Campo base i personaggi 3D in campo anche con «Classici» scelto, nastro dei 3D e i loro nomi in alto («Fulmine vs Aura») anche con Lob & Drop in campo | no | no | sì (programma Windows) | no in fiera (Campo base spento) | P | nella 26.1 no; a HEAD non c'è (Campo base spento in fiera). La voce `persone3d` da sola non basta: il Campo base la ignora |
| Personaggi girati verso la camera per tutta la partita dopo il Campo base (il difetto) | no | no | **sì** | no (B88) | A (difetto) | corretto, nessuna scelta |
| Lob & Drop (modelli, pose, balletti, card) | c'erano già | uguali (profilo «mascotte» invariato) | uguali | uguali | LD | non serve |
| Super Shot (B86: menu, tabellone a striscia, Aura shot, cosmetici, scala 0,91, movenze, CPU a 0,7 m, lancio 5,4 m/s, campi nuovi, nomi sul tabellone) | no | no | no | solo generico; fiera con i valori di prima nel pacchetto | A | già spento in fiera (voci `aspetto`, `gioco`, `colpi`, `grafica`, `tabellone`, `livelli`, `personaggi.generici`) |
| Testo della novità nell'aggiornamento | 24.4: «Nessuna novità nella versione della fiera» | personaggi 3D | Campo base | (da scrivere alla pubblicazione) | A | `natpf-desktop/novita.txt` |

Gioco (fisica, punti, CPU, controlli) della fiera uguale tra 26.1, HEAD e HEAD + B88 (impronte del §5).

## 7. Pubblicare la correzione (scritto prima della decisione dell'utente; com'è andata: §8)

Una versione nuova pubblica l'aggiornamento automatico della fiera: decide l'utente. Servirebbe: scegliere prima cosa
tenere (§6: per esempio `personaggi.persone3d: false` in `edizioni/torino-2026.js` per la fiera semplice), poi versione
nuova `AAAA-MM-GG.n` in `site/js/tennis/version.js` e `site/tennis/build.json`, riga in `natpf-desktop/novita.txt`, test,
build della fiera, push: il workflow `natpf-windows.yml` costruisce e pubblica l'installer su R2 e `windows/latest.json`;
il programma lo propone al prossimo avvio con internet. Attenzione: lo stesso cambio di `version.js` fa partire anche
`tennis-simulator-windows.yml`, che pubblica l'installer generico (Tennis Simulator, oggi «Super Shot» con tutto il B86)
nel suo canale `tennis-simulator/`: pubblicare la correzione della fiera vuol dire pubblicare anche Super Shot, salvo
fermare quel workflow (da decidere). Con la versione la fiera riceve anche, rispetto alla 26.1: menu di prima e pagina
dello stand al posto del Campo base, verso corretto; il resto del B86 resta spento in fiera. Zip Cloudflare con `scripts/pacchetto-cloudflare.mjs`
(`docs/PIANO_LAVORI.md` §6). Prima della pubblicazione, nel programma già installato: Opzioni → Aggiornamenti →
«Torna alla versione …» rimette la versione di prima (B55, `docs/GUIDA_STAND.md` §8.10).

## 8. Versione 2026-11-28.1 solo per la fiera (decisione dell'utente del 28/11)

Decisione: pubblicare la correzione del verso **solo per la fiera** (NATPF Simulator); il programma generico «Super Shot»
(Tennis Simulator) **trattenuto**; personaggi 3D in fiera **come oggi** (`persone3d` invariato). La fiera riceve, rispetto
alla 26.1: menu di prima e pagina dello stand (Campo base spento in fiera), verso corretto; niente altro di Super Shot.

- Versione **2026-11-28.1** nei quattro file (`site/js/tennis/version.js`, `site/tennis/build.json`,
  `natpf-tennis/lan/LEGGIMI.txt`, `natpf-desktop/novita.txt`: «Personaggi di nuovo girati verso la rete; torna il menu di
  prima.»).
- **Tennis Simulator trattenuto**: in testa a `.github/workflows/tennis-simulator-windows.yml` la voce
  `TENNIS_SIMULATOR_CANALE: trattenuto`. Un lavoro piccolo («Canale di Tennis Simulator») la legge; il lavoro
  dell'installer ha `needs: canale` e parte solo con `aperto`: con «trattenuto» risulta **saltato** (niente installer,
  niente Artifact, niente su R2, i PC con Tennis Simulator restano alla 2026-11-26.1 del loro canale). Il workflow della
  fiera non ne dipende. Prova: `natpf-desktop/test/prodotto.test.mjs` («B88 workflow»).
- **Come riaprire il canale generico**: in `.github/workflows/tennis-simulator-windows.yml` scrivere
  `TENNIS_SIMULATOR_CANALE: aperto`, commit e push su `natpf-simulator`. Quel push cambia il workflow e lo fa partire: si
  costruisce e si pubblica in `tennis-simulator/` la versione di quel momento, se è più nuova di quella del canale (oggi
  2026-11-26.1). In alternativa, dopo il commit, Actions → «Tennis Simulator eseguibili Windows» → Run workflow. Da sapere:
  con il canale aperto ogni versione nuova della fiera pubblica anche Super Shot (stesso `version.js`).
- Prove prima del push: gioco 2214/2214, sito 347/347, LAN 15/15, desktop 65/65 (uno nuovo), build generica e della fiera
  ok; build della fiera nel browser (servita con `vite preview`, come il programma senza prove automatiche): menu di prima,
  niente Campo base anche con `?stand=fiera`, versione 2026-11-28.1, radici π / 0, partita con Lob & Drop e Classici π / 0,
  nessun errore della pagina. Zip Cloudflare 24.164.183 B, sha256
  `18acdc6c9e0d38adc349a81b664401fa37046db862771e1eec27e4fae3376c4f` (sopra l'avviso dei 24.000.000 come la 26.1, sotto il
  limite di 25.000.000), provato estratto su un server statico: fiera, 2026-11-28.1, niente Campo base, partita con Lob &
  Drop π / 0; 404 attesi solo per i servizi che lo zip non ha (`/api/match/state`, `/natpf/registro.json`, `/lan/status`).

- **Pubblicata** (28/11): commit `51bbc7f`. Manifesto pubblico `windows/latest.json`: build 2026-11-28.1, file
  `NATPF-Simulator-Setup-2026-11-28.1.exe`, 134.797.472 B, sha256
  `b49b7b1445344fd8579bee577a35fec5985b44e42bb3f02aa7c87eb7f143de93`, pubblicato 2026-11-28T12:01:09Z. Workflow «NATPF
  eseguibili Windows» run 89 (https://github.com/sporcellifitp/fitp-simulator/actions/runs/46142281820) riuscito; «Tennis
  Simulator eseguibili Windows» run 10 (https://github.com/sporcellifitp/fitp-simulator/actions/runs/46142281836) concluso
  in 6 s con l'installer **saltato**: il canale `tennis-simulator/latest.json` resta 2026-11-26.1 (sha256 `dad13bdc…5648`).
  Zip Cloudflare 2026-11-28.1 consegnato all'utente (24.164.183 B, sha256 `18acdc6c…376c4f`). Il workflow «NATPF Simulator
  tests» resta rosso solo per «Browser NATPF training flow tests», rosso dal 22/11 (`90bffd0`): causa e correzione nel B90
  (`docs/TRACCIA_PASSI.md`, sezione B90).
