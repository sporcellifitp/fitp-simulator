# Critica «fattibilità e vincoli» di `docs/b85/progetto-bozza.md`

25/11/2026 · critico indipendente, sola lettura · ramo `natpf-simulator` a `4ec02fad`.

**Come ho verificato.** Ho letto `CLAUDE.md`, `docs/b85/RIPRESA.md`, `docs/b85/diagnosi.md` §5 (§5.1 decisioni con la
data, §5.2 regole, §5.3), `docs/PRODOTTI_FIERA_E_ONLINE.md` §4.2, le parti di `docs/PROJECT_MEMORY.md` su scambi di prova e
attività (righe 160-180), e la bozza intera. Ogni riferimento al codice l'ho cercato nei file veri. Tra la base della
bozza (`4958123`) e `HEAD` il codice è identico (`git diff --stat 4958123 HEAD -- natpf-tennis site tools natpf-desktop
natpf-android` è vuoto): le righe citate valgono ancora. **Non ho fatto girare** né prove, né il gioco, né un browser.

**Giudizio in una riga.** La struttura è fattibile e quasi tutti i riferimenti sono giusti. Però la bozza non vede quattro
meccanismi del codice che toccano proprio ciò che cambia: (1) «a ogni attività si riparte da capo»
(`freshForActivity`); (2) i tocchi sul telefono che votano il segno dei sensori; (3) il blocco del telefono, che fa anche
altre cose oltre a coprire lo schermo; (4) il posto della scritta dell'esito, che oggi evita apposta il campo. In più ha
blocchi troppo grandi (P2, P4), una dipendenza al contrario (sblocco del telefono in P1, pausa in P4) e alcune decisioni
dell'utente cambiate senza dirlo nel §0.2.

---

## 1. Riferimenti al codice

### 1.1 Giusti (controllati)

`natpf_lobby.js`: `LOBBY_STEPS` 66, `connectTarget` 86, `initialStep` 131, `go` 631, `paint` 703, `startWarmup` 941,
`_pageTrial` 990, `onTrainingEnd` 1031, «Allenamento completato ✓» 1042. `natpf_ui.js`: `_paintVictory` 387,
`backToMenu` 404, uovo «natpf» 528-537, `_bindStart` 569, `_watchPhoneDrop` 694, `paintPhone` 982. `natpf_ready_go.js:40`
`readyGoIds`. `natpf_trial.js:48` `trialDue`. `natpf_trial_learn.js:84` `TRIAL.maxS: 14`. `natpf_point_call.js:44`
(`whiff` solo nello stesso schermo, giusto). `natpf_timing_cue.js:68-73` (anello acceso solo con `bambini` ed `evento`,
mai nello stesso schermo, giusto). `natpf_battuta.js` 30 e 63. `natpf_match_stats.js:181` `tipsOf`.
`natpf_phone_racket.js`: 284-285, 394, `rm` 893, `nx` 916, `nm` 968, 1310, 1335, 1375. `natpf_kiosk.js:106`.
`natpf_intro.js:128`. `pairing.js:21` (`TOKEN_TTL` 5 min; il QR si rinnova davvero: `link.js:212`). `link.js:101`.
`phone-screen.js` 45 e 125. `natpf-ui.css` 690-691, 2485-2486, 2525-2526 (fuoco e «scelto» con lo stesso peso, giusto).
`natpf-desktop/src/main.mjs:42`. `grip-art.js:99` contro `natpf_gesture_motion.js:65` (frase della presa opposta, giusto).
`test/register.mjs` (prove in fiera), `impostaEdizione`. Tutti i file di prova citati come «da aggiornare» esistono.

### 1.2 Sbagliati o imprecisi

| # | Dove nella bozza | Che cosa dice | Che cosa c'è davvero |
|---|---|---|---|
| R1 | Intestazione, §7 | Ramo locale `b85-prototipo`, worktree `.claude/worktrees/b85-prototipo` | Non esistono (né ramo né worktree; RIPRESA §5 passo 6 lo dice). Da togliere |
| R2 | §3.2 | «`endTrial` dà già tutto: `natpf_phone_racket.js:1335-1361`» | `endTrial` restituisce solo un riassunto `{ level, n, sign, ref, votes }`. Lo stato imparato è sparso: `this.profile`, `simple`, `madeBy`, i semi di `aimModel`, `riseModel`, `faceModel`, `liftModel`, `headModel`, `shapeModel` (1341-1348), `learner.sign`. Sul telefono: soglie `pf` applicate solo con un profilo semplice (`racchetta.js:491`), profilo nel **sessionStorage** (`racchetta.js:33`, `:856`), segno dell'accelerazione `accSign` salvato solo per i telefoni dello stand (`racchetta.js:70`) |
| R3 | §3.4, §3.7 | Ripresa «conto di 3 s … come la pausa del telefono di oggi, `WATCH.countdownMs`» | `countdownMs: 2400` (`natpf_phone_watch.js:16`) |
| R4 | §3.3 | «Aspetta la palla: colpisci quando il cerchio diventa verde» (le parole di oggi, `CUE_HINT`) | Oggi: «Colpisci quando il cerchio diventa verde» (`natpf_timing_cue.js:45`). «Aspetta la palla» è nuovo |
| R5 | §3.6 | Grazia di 1,5 s «come `NEXT_TAP.graceMs`» | `graceMs: 1000` (`natpf_phone_racket.js:57`); la bozza stessa al §1.4 dice «dopo 1 s» |
| R6 | §3.5, §3.6 | Telefono a fine partita all'evento: «Grazie! Restituisci il telefono» (stand), colonna «Oggi: uguale» | Oggi il telefono dello stand dice «Partita finita · Dai il telefono al prossimo giocatore.» (`phone-screen.js:203`), quello normale «Partita finita: guarda il computer.» (`racchetta.js:341`). Non è «uguale»: se lo si applica alla fiera, la fiera cambia |
| R7 | §3.4 | Al servizio il tocco lancia la palla, `racchetta.js:341` | La 341 è solo il testo. Il lancio è `racchetta.js:1016` (tocco su `#stage`) e `:937` |
| R8 | §4.4 | `ph: 'pause'` per la pausa della partita: pagina di prima mostra «Partita in pausa: guarda il computer» (`pauseNote`) | Il testo è in `phaseText` (`racchetta.js:341`); `pauseNote` (`phone-screen.js:138`) è solo il testo extra della moviola. E il messaggio **non è innocuo**: oggi in pausa la fase resta `play` (il motore non cambia `engine.phase`), con `pause` cambiano l'etichetta del velo bloccato da «Gioca!» a «In pausa» (`racchetta.js:213`) e il contesto del rilevatore dei colpi (`det.setContext`, `racchetta.js:494`). In fiera si vedrebbe |
| R9 | §2.4 (c) | Chi torna con la pagina chiusa «apre l'icona della racchetta» | `racchetta.html` non ha manifest né icona: in `site/tennis/` c'è solo `telecomando.webmanifest` |
| R10 | §4.1 | `?esperienza=` «come `?edizione=`», attributo `data-ed-esperienza` sulla radice | `applicaDocumento` esce subito se la pagina è già dell'edizione costruita (`natpf_edition.js:113`): con il solo `?esperienza=casa` l'attributo non si aggiornerebbe e il CSS sotto `[data-ed-esperienza]` non si accende. Serve un ramo a parte |
| R11 | §5.2, P4 | Postura provata «sulle sessioni registrate (`tools/test/session-23-10`, `session-28-10`)» | Sono prove: `session-23-10.test.mjs` costruisce gesti **sintetici** a campana dal profilo; `session-28-10.data.mjs` (18 KB) ha solo finestre attorno ad alcuni gesti. Niente dati tra un punto e l'altro, al servizio o con il palmo: «0 accensioni durante i colpi» non si può dimostrare con questi dati |
| R12 | §3.3, P5 | Nuovo `natpf_messaggio.js` che proietta la posizione dalla scena | Esiste già: `natpf_shot_feedback.js` `_place` / `_blocked` (272-358) con `E._projectToScreen` e `_halfView`, e una regola voluta: «si tiene il primo posto che **non copre il campo, i giocatori, la palla**» (commento 272-278, nato dal 06/11 e dalla revisione del B10). La bozza lo ignora |
| R13 | P2 | «Sono pronto» che accende i sensori: tocca `phone-screen.js`, `racchetta.js`, `cfg ux` | Manca il computer: oggi «Sono pronto» si offre solo a telefono già pronto (`readyGoWhy`, `natpf_ready_go.js:48-55` → «telefono non pronto»). Va cambiato anche lì |
| R14 | §1.9, §2.2 | All'evento l'operatore usa il telecomando dello staff | Nessun blocco aggiorna `natpf_remote_map.js` (mappa le pagine per passo: 136-141) per la pagina `base` né per la nuova fine partita |

---

## 2. Rischi, area per area

### 2.1 Gesti e calibrazione «Giocando» (non si tocca senza test)

1. **«A ogni attività si riparte da capo».** `PROJECT_MEMORY.md:167-180`: chi gioca non eredita niente
   (`freshPlayer`), e chi aggiunge un modo di cominciare chiama `demoteStale()`, `freshForActivity()` e
   `activityStarted()` (lo fa `_bindStart`, `natpf_ui.js:580`). La bozza non li nomina mai. Il profilo rimesso a chi
   torna (P3) verrebbe cancellato da `freshForActivity` all'inizio della partita; oppure, se lo si salta male, la fiera
   eredita profili tra visitatori. Ogni strada nuova (campo base, «Rivincita» dal telefono, «Gioca una partita» dopo
   l'Allenamento, «Riprova» del minigioco) deve dire se chiama i tre e perché.
2. **Il tocco vota il segno dei sensori.** `racchetta.js:1036-1046` con `tapVotesSign` (`phone-screen.js:237-241`): un
   tocco sulle schermate `enable`, `tutorial`, `cal` e `ready` al menu vota il segno dell'accelerazione; se il segno
   cambia, il profilo si cancella e la calibrazione riparte (`:1044`). La bozza aggiunge schermate («Ciao Ada», «⋯
   Telefono», fine partita casa, «Pausa» guardando il telefono) e fonde «Attiva i sensori» con «Sono pronto»: ognuna va
   messa in `tapVotesSign`, con prova. Dimenticarlo = dritto e rovescio invertiti (il difetto U23 della diagnosi).
3. **Stato imparato incompleto** (R2): `restoreLearned` deve rimettere profilo, modelli, segno del computer **e** del
   telefono; oggi il segno del telefono si salva solo per lo stand. La prova «stesse letture» va fatta anche con il
   segno invertito (iPhone).
4. **Pulsante «Pausa» al servizio.** Un tocco su un pulsante della pagina sale fino a `#stage` e lancia la palla
   (`racchetta.js:1016`): il pulsante deve fermare l'evento, con prova.
5. **Postura «guarda il telefono»**: è un rilevatore nuovo sui sensori, senza dati per provarlo (R11). Va dietro una voce
   sua, spenta finché non ci sono registrazioni vere tra i punti e al servizio.

### 2.2 Blocco del telefono

`bloccoTelefono: false` (P1) toglie più del velo: il blocco tiene anche la protezione del tasto «indietro» e della
chiusura della pagina (`createTouchLockHistory`, `phone-touch-lock.js`; `racchetta.js:176`) e dice all'app Android che il
telefono è in uso (`tellAppInUse`, `racchetta.js:1111`). Sbloccato in P1, il telefono del generico resta senza
protezione dal palmo (137 telefoni-partita su 437) **fino al P4**, che porta la pagina «senza pulsanti in partita».

### 2.3 Webcam

Lo stato «Ti vedo ✓ / Non ti vedo» del blocco della racchetta oggi non esiste: vuole il modello delle mani acceso nel
campo base, con la scena 3D dietro (budget 16 ms, `webcam_load.js:15-21`). Nessun blocco lo costruisce né misura i
fotogrammi al secondo. In più la bozza cambia l'indicazione del servizio per la webcam (§2.4 b1), contro il 13/11 (§3).

### 2.4 LAN e programma Windows

Nell'installer il telefono apre `https://<IP del PC>:8443` (`desktop-core.mjs:12-13`). La memoria del telefono è per
origine: se il PC cambia IP (DHCP), la chiave di casa salvata sul telefono non si legge più e la pagina salvata non si
apre. «Chi torna a 1 gesto, nell'installer» (§2.4) vale solo con IP fisso: va detto e provato.

### 2.5 Sfida in rete

`_pageTrial` serve anche la sfida (`natpf_lobby.js:991-1006`); la sfida fa gli scambi di prova **prima** perché l'altro
computer aspetta (`natpf_ui.js:567-568`). `dopoProva: 'partita'` e `prova: 'una-volta'` devono valere solo con
`mode === 'cpu'` (e `split` dove serve), altrimenti la sfida si rompe. Nella bozza manca. Le prove `natpf-1v1-p2p.mjs` e
`natpf-formato-fiera-p2p.mjs` vanno nel cancello.

### 2.6 App Android dello stand

Le pagine nuove del telefono si accendono con `cfg ux 2`, che arriva **dopo** il collegamento: le prime schermate
(collegamento, «Attiva i sensori») si disegnano prima. Il telefono sa già se è il generico da `?ed=generico` nel QR
(`edizione-telefono.js:34-41`): le schermate prima del `cfg` devono stare dietro `ed`, non dietro `ux`. L'app riapre la
pagina **senza «#»** (`RacketLink.isRacketUrl`, `MainActivity.java:191`), come la regola nuova della pagina di casa:
l'ordine va scritto (QR nell'indirizzo → abbinamento della scheda → posto dello stand → abbinamento di casa;
oggi `racchetta.js:52-56`). Nel cancello: `tools/e2e/natpf-app-android.mjs`.

### 2.7 Protocollo del telefono

- `nx { rd: 1, sa: 1 }`: `sa` è già un campo di `st` (telefono → computer, «ms dall'ultimo campione»,
  `racchetta.js:665`). Verso diverso, ma lo stesso nome con due significati confonde: usare un nome libero.
- `ph: 'pause'` per la pausa della partita cambia la fiera (R8): solo con la voce accesa.
- Un abbinamento con id fisso: se l'id è occupato, il computer riprova finché il server non lo libera
  (`ID_TAKEN`, `link.js:87-89`, `:196`). Con due schede **vince la prima**, non «l'ultima» come dice P3. Sul server
  pubblico di PeerJS il tempo per liberare l'id dopo una ricarica non è noto: il criterio «senza QR entro 10 s» si
  misura solo con il server di prova locale.
- Manca una prova che in fiera i messaggi mandati al telefono siano **gli stessi** di prima (non solo i pixel).

### 2.8 Registro dello stand

Il registratore si aggancia ai metodi per nome (`registro_registratore.js`): `ui.trial.start`, `skip`, `_close`,
`ui._holdAction`, `ui.training.stop`, `ui.events.finish`, `kiosk.reset`, metodi del motore. P3 (dividere `endTrial`),
P4 (pausa) e P6 (pannello del telefono) toccano proprio queste parti: rinominare o spostare un metodo spegne una riga del
registro **in fiera** senza errori. Servono: nomi congelati e una prova che ogni aggancio trova il suo metodo, più le prove
`natpf-registro*.test.mjs` e `tools/e2e/natpf-registro.mjs`.

### 2.9 Fiera identica a pixel

Buona l'idea (§4.3), ma: la scena 3D animata trema (la prova `natpf-b81-campi.mjs` parte B dipende già dal momento,
RIPRESA §7); conviene confrontare lo strato dell'interfaccia con la tela nascosta, più la tela in uno stato fermo. Le
misure: la diagnosi §5.2 chiede 1280×720, 1024×600, 1920×1080, 2×2, 3×2, 1920×540, 720×720 e il telefono 360-430 px; il
piano usa 3 misure più 390×844. Il telefono dello stand va fotografato anche **prima** del `cfg`.

### 2.10 Regole CSS

La bozza le rispetta sulla carta (gettoni in cqh, fogli opachi). Rischio concreto: i componenti di oggi da riusare
hanno già `backdrop-filter` sopra la scena (`.natpf-rematch`, `natpf-ui.css:259`; `.split-countdown`, `:1320`), e il campo
base è una pagina con la scena viva dietro. Serve una prova che vieta `backdrop-filter` nelle regole sotto
`[data-ed-esperienza]` e una misura dei fotogrammi del campo base. I messaggi «nel mondo» vanno posizionati nell'area del
gioco (`viewport()`, `natpf_screen.js:144`; `E._projectToScreen` lo fa già): il gioco può stare in un'area del ledwall.

### 2.11 Testi italiani e voce inglese

Rispettati: frasi in italiano e inglese con `natpf_lang.js`, voce invariata, nomi italiani dei minigiochi. Da guardare:
lunghezza delle frasi inglesi nei posti fissi (lo dice la bozza).

### 2.12 Peso dello zip

Lo zip Cloudflare è l'edizione **fiera** (`pacchetto-cloudflare.mjs:117`), limite 25.000.000 B, avviso a 24.000.000
(`:33-34`); gli ultimi zip nel `WORK_PROGRESS` pesano 23,95-24,02 MB: circa 1 MB di margine. Le «5 immagini della guida»
sono in realtà 5 strisce da 12 fotogrammi (`natpf_onboarding.js:14`, `:62`), circa 113 KB l'una (565 KB in tutto), fatte
con `scripts/guide-clips.mjs`. Rifarle per il generico **più** lo sfondo fermo del tutorial supera i 400 KB previsti, e
tutto ciò che sta in `public/` entra anche nello zip della fiera. Va escluso per edizione (lo script esclude già trailer e
mascotte) e misurato a ogni blocco che aggiunge file, non solo nel P8.

---

## 3. Decisioni dell'utente con la data

**Rispettate**: 23/10 (chi ha fatto il punto), 09/11 (presa), 28/10 (niente clip generate), 19/11 («Giocando»
tenuta, «Avversario», lingua dal telefono), 12/11 (nessun vantaggio di punti: aiuto spento nello stesso schermo), 24/11
(campi e personaggi prima della partita, rimbalzo spento), le quattro risposte del 25/11 (`PRODOTTI` §4.2), fiera ferma
(nelle intenzioni). Già nel §0.2: consiglio (13/11), un solo conto (16/11), livello per età (12/11), intro.

**Cambiate senza dirlo** (vanno nel §0.2, sono «riconfermare: sì» o «aperte» nella diagnosi §5.1):

| Data | Decisione | Che cosa fa la bozza |
|---|---|---|
| 17/11 (B64) | «No alla mano in due posti»: la mano resta com'è | Toglie la mano da più posti (resta nel nome sul telefono, «Io», «⋯ Telefono») |
| 13/11 (B44) | Servizio: icona del telefono che sale per tutti i modi | Per la webcam un'indicazione diversa (§2.4 b1) |
| 28/10 | «Il solo titolo grande è il nome del gioco» | Marchio piccolo, criterio «≤ 3,5 % dello schermo». La Q5 della diagnosi non risulta tra le risposte del 25/11 (`PRODOTTI` §4.2 riporta Q1, Q3, Q4, Q6) |
| 17/10 | Menu «lobby in stile console» | Il menu sparisce, sostituito dal campo base |
| 13/11 | Card con MVP, classifica di oggi (riconfermare fuori dalla fiera) | Tolte a casa |
| aperta | «Chi gioca» salvato (`PROJECT_MEMORY.md:1188-1189`) | Salva la velocità con la persona |
| 08/11 | Con la webcam subito la partita, senza lezione | Non detto: §3.2 dà la lezione a ogni «persona nuova» |
| 17/11 (B64) | Esperta e Leggenda in «Altre impostazioni» | «Veloce» (`pro`) nella riga principale |
| 14/11 | Battuta a un solo giocatore → a casa «sorteggiata» (25/11) | Non dice se dopo il sorteggio si alterna; oggi con regola diversa da «fissa» compare la riga «Chi serve» (`natpf_lobby.js:464`), che la bozza vuole nascosta |
| 06/11 | Esito del colpo fuori dal campo (nel doppio copriva la visuale) | In singolo il messaggio sta **sopra il personaggio**, cioè sul campo, contro la regola del codice (R12). Va chiesto |

**Regola di lavoro (CLAUDE.md)**: «solo `natpf-simulator`», «push dopo ogni commit», «il lavoro si interrompe». Otto
blocchi su un ramo locale mai spinto, in un contenitore che si perde (RIPRESA §5 passo 6), vanno contro queste regole.
Va chiesto all'utente: (a) lavorare su `natpf-simulator` con le voci nuove spente nel generico (`contesto` resta `oggi`
fino al sì; anteprima con `?esperienza=casa`), con push e pacchetti come da regola; oppure (b) un ramo locale con il
permesso esplicito e un modo di salvarlo.

---

## 4. Ordine e dimensione dei blocchi

- **P1 mescola infrastruttura e prodotto.** Voci, attributo, prova a pixel e strumento `tools/ui-check/` sono
  fondamenta; sblocco del telefono, battuta e mouse cambiano il gioco. Lo sblocco va spostato al blocco della pagina del
  telefono (dipendenza al contrario, §2.2).
- **P2 è troppo grande** (pagina, passi della lobby, «Sono pronto» che accende i sensori con il permesso di iPhone, due
  telefoni, webcam, mouse, sfida). Dividere in tre.
- **P3 unisce tre rischi diversi**: memoria della persona (facile), profilo rimesso (gesti), abbinamento di casa
  (sicurezza). Dividere: chi tocca i gesti sta da solo, con le sue prove.
- **P4 è il più grande** (fasi, tre messaggi nuovi, pagina del telefono intera, rilevatore della postura, regola di
  ripresa, foglio di pausa, due fini partita, minigiochi, Allenamento). Dividere in quattro; la postura per ultima, dietro
  una voce spenta.
- **P4 e P6 si sovrappongono** sullo schermo spento (pausa in P4, stato del telefono in P6): una sola volta.
- **P5 prima di P7**: le frasi del P5 usano parole che il glossario del P7 cambia: fare prima il nucleo del glossario.
- **La guida senza loghi (D8, «da correggere in ogni caso»)** è indipendente e piccola: va presto, anche per misurare il
  peso subito. P8 mescola funzioni nuove e chiusura (critica TasteSkill, numeri visti): separare.

**Prove mancanti nel piano**: la suite delle prove nel browser di oggi (88 `tools/e2e/natpf-*.mjs`, di base in fiera per
`th.mjs:9`) come cancello di ogni blocco; quelle del generico (`natpf-generico.mjs`, `natpf-b80/b81/b82-*.mjs`) da
aggiornare quando cambia l'ingresso; le prove dei gesti (`tools/test/b46-lato-sicuro`, `b71-gesti`, `b74-assi`,
`gesture-*`, `calibration-*`, `session-*`, `natpf-scambi-di-prova.mjs`, `natpf-mano-sicura.mjs`) dove si tocca la pagina
del telefono o il profilo; sfida, app Android, registro, telecomando (`natpf-telecomando.test.mjs`) e lo zip per blocco;
le prove nuove nel browser nelle **due** edizioni (oggi lo dice solo il P8).

---

## 5. Le 10 correzioni più importanti (in ordine)

1. **Profilo imparato e «da capo a ogni attività».** *Problema*: la memoria di chi torna non considera `freshForActivity`,
   `demoteStale`, `activityStarted`, `madeBy`, `keepsGesture`, e lo stato imparato è più di `endTrial` (R2). *Dove*: §3.2,
   P3, §5.2. *Correzione*: scrivere lo stato completo da salvare (computer: profilo, modelli, `learner.sign`; telefono:
   segno `accSign`, soglie `pf`) e l'eccezione in `freshForActivity` solo con persona e telefono noti e la voce accesa;
   un blocco a parte, con le prove dei gesti e la fiera che continua a ripartire da capo.
2. **Non sbloccare il telefono in P1.** *Problema*: senza blocco il generico resta senza protezione dal palmo fino al P4,
   e si perdono la protezione di «indietro» e l'«in uso» dell'app. *Dove*: P1, §4.2. *Correzione*: `bloccoTelefono` nel
   blocco della pagina del telefono; separare il velo (da togliere a casa) dalla protezione della cronologia e
   dall'«in uso» (da tenere).
3. **Protocollo davvero compatibile.** *Problema*: `ph: 'pause'` cambia la fiera (R8), `sa` ha già un significato, le
   prime schermate del telefono arrivano prima del `cfg`, il computer non offre «Sono pronto» a sensori spenti (R13).
   *Dove*: §4.3 punto 3, §4.4, P2, P4. *Correzione*: tutto il nuovo dietro la voce sul computer e dietro `ed=generico` più
   `ux 2` sul telefono; nome nuovo al posto di `sa`; prova «stessi messaggi in fiera» accanto alla prova a pixel.
4. **Tocchi e segno dei sensori.** *Problema*: schermate nuove e «Sono pronto» fuso con «Attiva i sensori» cambiano quando
   si vota il segno; il pulsante «Pausa» al servizio lancerebbe la palla. *Dove*: §3.4, §3.6, P2, P4. *Correzione*:
   tabella schermata → vota sì/no in `tapVotesSign`, con prova; il pulsante ferma l'evento prima di `#stage`; prova con le
   sessioni e con `b46-lato-sicuro`.
5. **Ramo e consegna secondo CLAUDE.md.** *Problema*: ramo locale mai spinto per otto blocchi, in un contenitore che si
   perde. *Dove*: intestazione, §6 «Dopo il P8». *Correzione*: domanda all'utente; consigliato lavorare su
   `natpf-simulator` con le voci nuove spente nel generico e l'anteprima con `?esperienza=casa` (correggendo
   `applicaDocumento`, R10).
6. **Decisioni da aggiungere al §0.2.** *Problema*: dieci decisioni cambiate senza dirlo (§3 qui sopra). *Dove*: §0.2.
   *Correzione*: una riga ciascuna, con la data, e una voce per spegnerla; nel frattempo tenere la mano dove sta e l'icona
   del servizio anche per la webcam.
7. **Messaggi in partita sul codice che c'è.** *Problema*: nuovo modulo al posto di `_place` / `_blocked`; sopra il
   personaggio in singolo va contro la regola «non coprire il campo». *Dove*: §3.3, P5. *Correzione*: estendere
   `natpf_shot_feedback.js` (stessa proiezione, area del gioco, metà dello stesso schermo), chiedere all'utente il posto
   in singolo, provare anche alle misure del ledwall.
8. **Blocchi più piccoli e nell'ordine giusto.** *Problema*: P2, P3, P4 troppo grandi; P4 e P6 sovrapposti; guida
   senza loghi troppo tardi. *Dove*: §6. *Correzione*: P1a fondamenta, P1b guida senza loghi e peso, P2a-c, P3a-c,
   P4a-d (postura per ultima, spenta), P6 con tutto lo schermo spento, nucleo del glossario prima del P5.
9. **Cancelli completi prima di unire.** *Problema*: il piano non mette nel cancello le prove nel browser di oggi, le
   misure del ledwall, sfida, app Android, registro, telecomando, peso. *Dove*: §6 introduzione, §4.3. *Correzione*: per
   ogni blocco: prove del gioco, del sito, LAN, programma Windows, build; tutte le `natpf-*.mjs` (fiera di base) più
   quelle del generico; `natpf-fiera-identica` con le 7 misure e il telefono prima e dopo il `cfg`; prova degli agganci
   del registro; zip della fiera e del generico sotto 25 MB; revisore indipendente.
10. **Abbinamento di casa realistico.** *Problema*: memoria per origine (IP del PC nell'installer), nessuna icona della
    racchetta, id fisso che «vince la prima», ordine con lo stand non scritto. *Dove*: §2.4 (c), §4.4, P3. *Correzione*:
    scrivere i limiti (IP fisso o QR di nuovo), aggiungere il manifest della pagina solo se serve davvero, correggere «vince
    l'ultima», scrivere l'ordine QR → scheda → stand → casa, misurare la ricollegata sul server pubblico come «non
    provato» finché non la si prova.

---

## 6. Che cosa non ho verificato

Non ho fatto girare prove né il gioco. Il tempo in cui il server pubblico di PeerJS libera un id è una mia incertezza,
non una misura. Il peso delle immagini nuove della guida è una stima dal peso di quelle di oggi. Non ho controllato
riga per riga tutte le parole del glossario (§3.10) nel codice.
