# B98 · Super Shot verso il rilascio consumer: revisione di UX, collegamento, personaggi, animazioni, identità e fine partita

Richiesta dell'utente del 03/12/2026 (dopo la prova dell'installer `prova-23` su Windows): dieci punti in quattro parti,
metodo a fasi (audit → riferimenti → soluzioni → decisioni → implementazione → verifica). Solo edizione `generico`
(Super Shot, stile «Stadio»). La fiera resta identica: impronte da controllare a ogni passo.

Principi dell'utente: consumer first · less is more · coerenza visiva · naturalità · gameplay first · autonomia ·
niente eredità inutili · verifica concreta. Le decisioni che cambiano il gameplay si chiedono, una alla volta, con
problema, alternative e raccomandazione.

Perché Super Shot sta nel repository di NATPF Simulator: è lo stesso codice con due «edizioni»
(`natpf-tennis/src/natpf/edizioni/generico.js` = Super Shot, `torino-2026.js` = fiera). Si costruiscono due programmi
diversi dallo stesso branch `natpf-simulator`; non c'è (ancora) un repository separato.

## 1. Audit (03/12) · che cosa c'è davvero

Fatto con sei letture del codice in parallelo e con il gioco aperto in Chromium (build `VITE_SS_MENU=stadio`, ponte del
programma Windows simulato per i personaggi 3D, 1280×720 e 1920×1080; una partita intera giocata dal giocatore simulato).

### 1.1 Collegamento del telefono nel programma Windows (punto 3) · la criticità più grave

- Il programma Windows usa **solo la rete locale**, per tutte e due le edizioni: `natpf-desktop/src/main.mjs:147-165`
  avvia il server `lan/server.mjs` (HTTPS 8443, `upstream:false`) e la pagina del certificato (HTTP 8081); il gioco si
  apre su `https://localhost:8443/?lan=1` (`desktop-core.mjs:13`). `?lan=1` sceglie il trasporto (`lan-transport.js:2`,
  `link.js:160,172`): segnalazione su WebSocket locale, WebRTC senza STUN/TURN.
- Il QR porta a `https://192.168.x.x:8443/natpf/tennis/racchetta.html?lan=1&ed=generico` (`natpf_lan.js:10-19`,
  `natpf_phone_racket.js:97-100,720`). Il certificato è firmato da una CA locale: **senza installare il certificato sul
  telefono il browser mostra l'avviso di sicurezza** (pulsante «Prima volta su questo telefono», `index.html:675-681`).
- La domanda all'avvio è un `dialog.showMessageBox` di Electron (`main.mjs:678-681`, `:379-380`): «I telefoni devono poter
  raggiungere questo computer.» · «Apri la rete ai telefoni» / «Più tardi», poi UAC. Non guarda l'edizione.
  `firewallReady()` (`:366-369`) legge `netsh … show rule` con `ruleCoversExe` (`desktop-core.mjs:235-238`), che cerca
  `/(enabled|abilitat)[^\n]*:\s*(yes|sì|si)/`. **Causa probabile del ripetersi della domanda** (non provata su Windows):
  `execFile` decodifica in UTF-8 l'uscita di netsh, che è nella code page OEM: «Sì» diventa «S�» e il controllo fallisce
  anche con la regola dell'installer presente.
- Altri punti tecnici visibili: secondo dialogo «Rete non aperta.» (`main.mjs:389`); menu «Rete per i telefoni» con
  firewall, indirizzi e certificato (`desktop-core.mjs:14-15,322,333`, `main.mjs:393-397`); installer
  (`build/installatore.nsi:58,219`); errore della porta (`desktop-core.mjs:429-433`).
- Che cosa succede oggi: senza internet funziona sulla stessa Wi-Fi; con telefono e PC su reti diverse (4G, Wi-Fi ospiti,
  isolamento dei dispositivi) non si collega mai; con il firewall chiuso il telefono riprova all'infinito.
- «Sfida un amico» nel programma Windows passa dal relay del server locale (`lan/game-handler.mjs:32,40`): l'amico deve
  essere sulla stessa rete. La partita online vera c'è solo nel sito (`natpf_p2p.js:18`, PeerJS).
- Testi tecnici: `natpf_ui.js:575` (codice d'errore grezzo), `:581-586`, `:85-89`, `:738` (localhost, `npm run
  dev:https`, `avvia-lan.cmd`); `natpf_versus.js:30-66` («server», «collegamento diretto»); `natpf_super_shot.js:130`;
  telefono `link.js:67-75` («SBLOCCA LA RETE.cmd», firewall, hotspot, «versione LAN»), `edizione-telefono.js:18`.
- Riconnessione: il telefono riprova da solo (1, 2 … 6 s, in LAN senza fine; `link-life.js:10,22-29`); il gioco va in
  pausa e riprende con il conto alla rovescia rigiocando il punto (`natpf_ui.js:783-800`, `natpf_phone_watch.js:135-152`).

### 1.2 Pagina del telefono (punti 2 e 5)

- Percorso: link → attiva i sensori → (tutorial) → calibrazione → pronto (`phone-screen.js:26-80`, `racchetta.js:251-296`).
- **Nome**: `#nameBox` «Come ti chiami?» (`racchetta.html:228-234`) quando il gioco manda `nm` in «Pronto per la
  partita» (`natpf_ready_go.js:129,183-185`; telefono `phone-screen.js:48,72`). Nessun controllo dell'edizione: in Super
  Shot lo chiede a ogni arrivo. Il gioco sa già il nome (`ui.events.nickname`, `natpf_events.js:168-172`) e il personaggio.
- **Lingua**: tre selettori sul telefono (`#langBar` :163, `#langOptions` :206, `#langLock` :249; `racchetta.js:1165-1192`),
  salvati in `natpf-simulator.lingua`. Il gioco non ha una lingua sua: i menu sono solo in italiano e i testi della
  partita seguono la lingua del telefono (`natpf_lang.js:1-5`, `natpf_phone_racket.js:574,680-694`).
- Canali già esistenti: QR con `lan|peer`, `ed=generico`, `#s=&k=`; messaggi `cfg{…,lg}` (gioco → telefono) e
  `lang{l,k}`, `nm`, `dev{nm:1}` (telefono → gioco).
- Resti della fiera sul telefono: `link.js:69-72`, titolo «NATPF» per un attimo (`racchetta.html:8,173`).
- Opzioni del telefono che toccano i gesti: «Movimento: Naturale / Corto-compatto» (`#motionRange`), «Riconosci il gesto
  solo mentre tengo premuto» (`#intentGate`), «Gioca con i tocchi».

### 1.3 Scelta del personaggio (punto 6) · causa del difetto

- **Il personaggio della CPU non si sceglie: è calcolato dal tuo.** 3D: `natpf_personaggi3d.js:88-94`
  (`rivale3d = altro(id, 5)`, `listaPersonaggi3d`); generici: `natpf_personaggi_generici.js:262-263` (`rivaleDi`,
  `looksGenerici`). Ogni clic sul nastro (`natpf_super_shot.js:783`) ricalcola anche l'avversario (`nomi()` :400).
- Vale anche per il secondo giocatore dello «Stesso schermo» (nessuna scelta sua) e per l'amico online (ognuno vede la
  sua coppia: la scelta non viaggia).
- L'avversario calcolato può essere un personaggio ancora bloccato.
- Nessun dato per personaggio oltre a nome e modello (niente statistiche: i personaggi sono solo aspetto).
- Test che fissano la regola di oggi: `natpf-personaggi-b83` :194-209, :426; `natpf-b85-personaggi3d` :203-219;
  `natpf-b95-identita` :27, :42; `natpf-b88-verso-fiera` :115; `natpf-b97-stadio` :76-78.
- Nel browser: in «Chi gioca» il nastro è tagliato a destra (11 volti), la nota del livello è tagliata, le targhe dei nomi
  coprono i piedi, il personaggio in primo piano tiene la racchetta davanti al viso.

### 1.4 Opzioni (punto 7) · inventario

Visibili in Super Shot (pagina Opzioni, `index.html:506-636`):

| Voce | Chiave | Di base | Che cosa cambia | Proposta |
|---|---|---|---|---|
| Schermo intero (pulsante) | — | — | schermo | resta (il pulsante oggi è bianco su bianco: difetto) |
| All'avvio: Schermo intero / Finestra | `natpf-tennis.fullscreen` | auto | **niente** in Super Shot | togliere |
| Puntatore Normale / Grande | `natpf-tennis.puntatore` | Grande nel programma | freccia gialla da ledwall | togliere, Normale fisso |
| Giochi con la mano Destra / Sinistra | `natpf-tennis.hand` | Destra | specchia il personaggio e i gesti | resta (personale) |
| Segnale del momento giusto: Di base / Sì / No | `natpf-tennis.segnaleTempo` | auto | anello visivo, non i tempi | resta, due stati |
| Scia della palla | `natpf-tennis.sciaPalla` | No | solo estetica | resta (estetica) |
| Movimenti come nel video («PROVA») | `natpf-tennis.drittoVideo` | Sì | solo disegno dei colpi | togliere, Sì fisso |
| Rimbalzo realistico | `natpf-tennis.rimbalzoRealistico` | No | **fisica** dopo il rimbalzo | resta, spento (decisione del 04/12) |
| Qualità grafica | `tennis-simulator.grafica` | Auto | prestazioni | resta |
| Campo | `tennis-simulator.campo` | aperto | scena | resta |
| Volumi | `natpf.audio` | 0,8 | audio | resta |
| Telefono: «Dimentica pallonetto e palla corta imparati» | `natpf-tennis.specials` | — | **gesti** imparati | tolto (decisione del 04/12) |
| Rivedi l'intro | — | — | — | togliere dalle opzioni |

Altrove: livello e durata (scelte di partita), «Cambia regole» (Singolare/Doppio, chi batte, visuale), foglio del
telefono («Rifai i gesti», «Inverti direzioni», «Salta l'impugnatura», «Calibra con i gesti», «Salta la calibrazione»),
pausa (musica, voce, visuale, schermo, moviola, ricalibra). Parametri dell'indirizzo che cambiano il gioco anche nella
build consumer: `ritmo`, `lancio=prima`, `cal`, `dritto`, `grafica`, `diag`.

### 1.5 Animazioni (punto 8) · come sono fatte

- Nessuna clip registrata nei modelli (GLB con 0 animazioni, 24 ossa): tutto è codice, su tre strati.
  - A · motore (fiera e Super Shot): `player_body_animation.js` (busto a molle, piedi, mani), `racket_kinematics.js`
    (tabelle di pose per colpo: caricamento, frusta, chiusura; durata 0,28–0,35 s).
  - B · «movenze» (solo Super Shot, `natpf_movenze.js`): tre clip del corpo intero ricavate da riprese vere (dritto,
    rovescio a due mani, servizio; 18 punti a 24 fps), macchina a stati base → prepara → colpo → chiusura; passi piantati,
    split-step, molle sui salti di posa.
  - C · ossa dei personaggi 3D (`natpf_mascot_rig.js`): `poseMovenzeBody` scrive bacino, tre vertebre, testa, gambe e i
    bersagli delle braccia (IK a due ossa); pugno risolto con i limiti del polso, racchetta messa nel pugno (`placeRacket`),
    mano libera sul cuore della racchetta in attesa e nel rovescio.
- La racchetta è figlia della radice dell'attore, non di un osso della mano: la mano la raggiunge (o la racchetta viene
  riportata nel pugno).
- La radice non gira mai in gioco (0 o π, a scatto solo a inizio punto); le torsioni sono di bacino e spalle.
- **L'animazione è solo aspetto**: il contatto lo decide il gioco (`game_engine.js:2247,2672`, `natpf_skill.js:364-371`);
  test «SOLO L'ASPETTO» in `natpf-b86-movenze` (:428).
- Limiti già scritti (`docs/b86/movenze.md` §5, §8.6): niente clip per volée, slice, schiacciata, pallonetto, colpo in
  corsa, risposta; rovescio cucito da due riprese; servizio 1,4–2,2 volte più veloce del vero; lato previsto male in
  alcuni casi (cambio di lato tardivo = transizione rapida); racchetta in basso dopo un rovescio basso; piccolo scatto
  del braccio sinistro in attesa al servizio; mano libera che salta all'inizio dell'esultanza.
- Strumenti: `scripts/movenze/fluidita.mjs` (scatti per articolazione), `fogli-gioco.mjs` (fotogrammi da vicino),
  `misura-gioco.mjs`.

### 1.6 Fine partita (punto 10)

- `hud_ui.js:334-411` riempie il vecchio `#victory-modal`; con lo Stadio `vestiFine` (`natpf_ss_stadio.js:196-246`) ci
  mette sopra il pannello `st-fine` (titolo, risultato, tre righe, premio) e la striscia dei pulsanti.
- Tempi: scritta di fine 2,6 s + attesa 1,8 s, poi il pannello entra in 0,34 s.
- Statistiche disponibili per lato (`natpf_match_stats.js:167-177`): punti vinti e persi, %, ace, vincenti, errori (rete,
  fuori, a vuoto), colpi, servizi, più veloce, colpi super, tempi (perfetto, anticipo, ritardo, buono), scambio più
  lungo, serie. **Contro il computer c'è solo la colonna di chi gioca**: i numeri della CPU non si raccolgono.
- Oggi si mostrano: colpo più veloce, colpi perfetti «x su y», power shot; premio in SuperCoin e prossimo personaggio.
- Nel browser: pannello largo 45,8 % con righe quasi vuote, «CAMBIA PERSONAGGIO» che esce dalla sua tessera, striscia
  bianca bassa alta 26,5 % con molto vuoto, quattro frasi di spiegazione, nessun confronto con l'avversario.
- «Rivincita» apre `#natpf-rematch` con l'aspetto vecchio (blu, altri caratteri).

### 1.7 Identità e coerenza (punto 9)

- **Intro**: video dello stadio blu della fiera con il vecchio logo «Super SHOT» rosa e giallo e il pulsante giallo.
- Due sistemi di impaginazione: le viste di Super Shot (menu, Chi gioca, Pronti, Spogliatoio) e le **pagine della vecchia
  lobby** vestite in J (Opzioni, Classifiche, Allenamento, Minigiochi): titoli, pulsante «Indietro», «Come si gioca» e
  «Esci da schermo intero» stanno in posti diversi.
- Classifiche: testo con i nomi dei livelli della fiera («Bambini ×1 · Facile ×1,1 · Evento ×1,4»).
- Ancora con l'aspetto vecchio (blu, Barlow, giallo e rosa): `#natpf-rematch`, `#natpf-toast` (anche per SuperCoin e
  sblocchi), `#natpf-hand-notice`, `#natpf-prematch` (conto alla rovescia), `#natpf-trial`, `#natpf-calibra`,
  `#natpf-wipe`, `#center-banner-layer`, `#natpf-hot-rally`, `#natpf-split-hud`, `#natpf-challenge-demo`,
  `#companion-modal`, `#connect-certificate-dialog`, `#natpf-phone-hold`, `#natpf-popups`, `#natpf-cue-hint`,
  `#natpf-serve-halo`, `#natpf-serve-hint`, `.natpf-cal-hint`, `.natpf-hold`, `#natpf-tastiera`.
- Foglio «Collega il telefono»: cinque linguette «1 · Collega … 5 · Pronto», «Torna alla lobby», «Apri il link del
  controller», doppione del QR di «Pronti».
- Testi della fiera raggiungibili: `index.html:1150` (titolo del pulsante pausa: «pannello dello stand»), `:677`
  («versione LAN classica», «PREPARA I TELEFONI»).

### 1.8 Layout (punto 1)

- Opzioni: righe larghe tutto il pannello con l'etichetta a sinistra e i pulsanti a destra (molto vuoto), pannello
  tagliato in basso, pulsante dello schermo bianco su bianco.
- Chi gioca: vedi 1.3. Pronti: sottotitolo tagliato («Fulmine contro …»).
- Fine partita: vedi 1.6.
- Da misurare su più formati (21:9, 16:9, 4:3, quadrato, verticale) e sul telefono (360×640, 390×844, 412×915).

## 2. Soluzioni e passi

Ordine: prima quello che non dipende da decisioni dell'utente.

- [x] **B98.1 Chi gioca a due posti** (punto 6): TU e AVVERSARIO scelti separatamente, posto attivo evidente, livello
      accanto all'avversario; secondo giocatore dello «Stesso schermo» con la sua scelta.
- [x] **B98.2 Telefono senza domande** (punti 2 e 5): niente nome e niente lingua sul telefono in Super Shot; la lingua
      arriva dal gioco (QR e `cfg`), il nome è quello scelto in «Chi gioca».
- [x] **B98.3 Avvio senza domande sulla rete** (punto 3, parte che non cambia l'architettura): in Super Shot nessun
      dialogo all'avvio, lettura di netsh corretta, riparazione a richiesta dal menu, parole semplici nel gioco, sul
      telefono e nell'installer. Resta la decisione 1 del §3 (certificato sul telefono: si toglie solo passando da internet).
- [x] **B98.4 Fine partita** (punto 10): esito e risultato, tre confronti in grafica con l'avversario, dettaglio a
      richiesta, premio in una riga, pulsanti proporzionati; «Gioca ancora» riparte subito, anche dal telefono.
- [x] **B98.5 Opzioni** (punto 7, parte sicura): via le voci senza effetto o da ledwall, pagina compatta. Restano da
      decidere con l'utente «Rimbalzo realistico» e «Dimentica pallonetto e palla corta imparati» (§3, 2 e 3).
- [x] **B98.6 Layout** (punto 1): passata su 16:9, 21:9, 4:3, quadrato e verticale; «Pronti» a tre colonne; angoli tondi.
- [x] **B98.10 Presa e gesti in 3D vero** (richiesta del 03/12: «schermate per l'impugnatura 2d e poco comprensibili,
      go all out con modelli 3D»): `natpf_presa3d.js`, sulla posa del gioco.
- [x] **B98.14 Identità, secondo pezzo**: conto alla rovescia, avviso della mano, tastiera, foglio «Collega il telefono».
- [x] **B98.13 Identità, primo pezzo**: telefono con i colori dello Stadio, intro nativa, avvisi, rivincita, testi della fiera.
- [x] **B98.12 Presa in 3D sulla pagina del telefono**: la figura del gioco a fotogrammi, solo in Super Shot.
- [x] **B98.11 Tutorial asciutti** (richieste del 03/12: «molto più asciutti, testi grandi e sintetici»; «non usare
      parole come "cima"»): guida, schede dei gesti, lezione ed esercizi con una riga grande; «punta» al posto di
      «cima» in tutti i testi, fiera e telefono compresi.
- [ ] **B98.7 Identità** (punto 9): intro, avvisi, conto alla rovescia, prova, calibrazione, foglio del telefono.
- [~] **B98.8 Animazioni** (punto 8): [x] personaggi del menu vivi e che guardano la telecamera (B98.8a);
  [x] racchetta a riposo lungo il fianco nel menu (B98.8b); [~] diagnosi in partita (`docs/b98/animazioni.md`): misure
  fatte, lancio della CPU continuo (B98.8d); [x] saltello in attesa tolto (B98.19); [x] lancio più alto, colpo in
  discesa (B98.20, §6 di `animazioni.md`); [ ] fogli da vicino (presa, attesa, torsioni).
- [x] **B98.9 TV** (punto 4): studio e roadmap in `docs/b98/tv.md` (niente sviluppo, niente prove su una TV).

## 3. Decisioni da prendere con l'utente (una alla volta)

1. ~~Collegamento del telefono nel programma Windows~~ **Deciso dall'utente il 04/12: internet di base, rete di casa come
   riserva; sito https://super-shot.pages.dev** → fatto in B98.15.
2. ~~Rimbalzo realistico~~ **Deciso il 04/12: resta in Super Shot, spento di base, senza «prova»** (B98.16).
3. ~~Gesti imparati~~ **Deciso il 04/12: via il pulsante da Super Shot; l'azzeramento resta automatico** (B98.16).
4. ~~Opzioni del telefono che toccano i gesti~~ **Deciso il 04/12: restano, con nomi semplici** (B98.17: «Gesti:
   Normali / Piccoli», «Colpisci solo con il dito sullo schermo»; valori e riconoscimento invariati, fiera con i nomi di prima).
5. ~~Doppio contro il computer~~ **Deciso il 04/12: resta com'è** (singolare di base, doppio a scelta, compagno che colpisce
   da solo; la scelta «Con il tuo gesto» resta solo in fiera). Provato nel browser: quattro personaggi 3D, scambio, punto.

## 4. Stato

- **B98.1 (03/12) · «Chi gioca» a due posti.**
  - Dati: `natpf_personaggi3d.js` (`AVVERSARIO3D_KEY`, `getAvversario3d`, `setAvversario3d`, `avversario3dDi`,
    `listaPersonaggi3d(id, avv)`), `natpf_personaggi_generici.js` (`AVVERSARIO_KEY`, `getAvversario`, `setAvversario`,
    `avversarioDi`, `looksGenerici(…, avv)`). Solo generico; senza scelta vale la regola di sempre (fiera identica).
  - Interfaccia (`natpf_super_shot.js`): le due targhe dei nomi sono i due posti e si premono; il nastro cambia il posto
    attivo (titolo «Scegli il tuo personaggio» / «Scegli l'avversario», in due «Player 1 / Player 2»); il volto
    dell'altro posto ha l'etichetta (Tu, Avv., P1, P2); scegliere il personaggio dell'altro posto li scambia; i lucchetti
    valgono per chi gioca e per il secondo giocatore, non per l'avversario del computer. Funzioni pure `sceltaPosto`,
    `etichettePosti`, `lucchettoVale`. Nella sfida online il posto dell'amico non si sceglie (la scelta non viaggia ancora).
  - Layout: gli 11 volti stanno tutti nella striscia; la nota del livello sta sulla riga dell'etichetta (prima tagliata).
  - Prove: `natpf-b98-posti` (7); gioco 2290/2290, sito verde, build fiera e generica ok, impronte identiche.
  - Nel browser (1280×720, personaggi 3D): Lavanda per me e Aura resta; posto dell'avversario → Gamer; scambio rifiutato
    se darebbe a chi gioca un personaggio chiuso.
  - Non verificato: Windows, «Stesso schermo» e sfida online a occhio, formati quadrato e verticale (passo B98.6).
  - Da fare più avanti: la scelta del personaggio nella sfida online deve viaggiare tra i due computer.

- **B98.2 (03/12) · Il telefono non chiede più nome e lingua.**
  - Una sola fonte per la lingua: `natpf_edition.linguaGioco()` (edizione `lingua: 'it'` nel generico, `null` in fiera;
    `?lingua=en` per le prove). Il QR porta `&lg=it` (`edizione-telefono.js`: `searchConEdizione(…, lingua)`,
    `linguaDalGioco`), il messaggio `cfg` la ripete; il gioco ignora il messaggio `lang` del telefono
    (`natpf_phone_racket._onPhoneLang`) e gli rimanda la sua. `natpf_lang.resetLangs` riparte dalla lingua del gioco.
  - Nome: `telefonoChiedeNome()` (edizione `telefono.chiedeNome: false` nel generico); `NatpfPhoneRacket.asksName` è
    falso, quindi il gioco non manda mai `nm` al telefono. Il nome resta quello scritto in «Chi gioca».
  - Pagina del telefono (`racchetta.html`, `racchetta.js`): con `ed=generico` la barra IT/EN, la lingua nelle Opzioni, il
    lucchetto della lingua e il riquadro del nome non si vedono; la lingua del QR non si salva sul telefono.
  - Difetto trovato provando: in «Pronti», a telefono collegato, il pannello «La tua racchetta» si rompeva (la riga di
    stato allargava la prima colonna e i passi finivano a larghezza zero). Corretto in `natpf-super-shot.css`
    (`.ss-racc-corpo > .ss-tel-riga { grid-column: 1 / -1 }`): colonne 180 px e 242 px, prima 422 px e 0.
  - Scelta fatta: la lingua è quella del gioco e oggi è l'italiano, perché i menu esistono solo in italiano. Seguire la
    lingua del telefono darebbe un telefono in inglese davanti a un gioco in italiano. Menu in inglese: da mettere in roadmap.
  - Prove: `natpf-b98-telefono` (4), `tools/test/b98-telefono` (3); aggiornate `b72-lingua`, `natpf-telefono-b79`,
    `natpf-b90-super-shot` (il nome non si chiede: 0 richieste) e `natpf-b86-striscia` (il telefono non cambia la lingua
    del tabellone). Fiera: QR, nome e lingua come prima (stesse prove di sempre, verdi).
  - Nel browser: gioco e pagina vera del telefono collegati tra loro (telefono emulato 390×844 e 412×915). QR con
    `?ed=generico&lg=it`; sul telefono solo «Mano», «Attiva i sensori», «Gioca con i tocchi», «Opzioni».
  - Non verificato: telefono vero; il percorso fino a «Pronto» (l'emulazione non dà i sensori: «Sensori negati»);
    Windows. Non fatto in questo passo: il nome e il personaggio di chi gioca scritti sul telefono.

- **B98.3 (03/12) · Avvio senza domande sulla rete, parole semplici.**
  - Causa della domanda a ogni avvio: `ruleCoversExe` (`natpf-desktop/src/desktop-core.mjs`) cercava «Sì» nell'uscita di
    netsh, che su Windows in italiano arriva nella code page 850 e Node legge come «S» più un carattere non valido. Ora
    vale la prima lettera del valore («Yes», «Sì», «Si», «S?»); «No» resta no. Vale per tutti e due i prodotti: è un
    difetto, non una scelta. **Non provato su Windows** (non ce l'ho): provato con l'uscita ricostruita.
  - Super Shot (`prodotto.mjs`: `domandaRete: false`): se la regola del firewall manca il programma **non chiede niente**
    all'avvio (a chiedere, se serve, è Windows con il suo avviso di sempre). La riparazione resta nel menu del tasto
    destro: «Rete per i telefoni» → «Il telefono non si collega? Ripara il collegamento…», con l'esito in parole semplici
    (`vociRete`, `testiRete`). La fiera tiene domanda, voci e testi di prima.
  - Installer (`build/installatore.nsi`, `SENZA_STAND`): benvenuto, pagina finale e avviso senza «firewall»,
    «certificati» e cartelle di sistema. Compilato con makensis per tutti e due i prodotti (senza avvisi).
  - Gioco, «Pronti» (`natpf_super_shot.js`: `problemaTelefono`, `PROBLEMI_TELEFONO`, `ATTESA_TELEFONO_MS`): la riga sotto
    i passi dice che cosa non va (telefono scollegato, sensori negati, browser senza sensori) e dopo 25 s senza telefono
    dà il consiglio giusto (stessa Wi-Fi in rete locale, internet nel sito). Prima restava «In attesa del telefono…».
  - Telefono (`site/js/tennis/link.js`: `NET_CASA`, `paginaDiCasa`): con `ed=generico` le cause del collegamento non
    riuscito sono dette con parole di tutti i giorni (niente «SBLOCCA LA RETE.cmd», firewall, server, «versione LAN»).
  - Prove: programma Windows 67/67 (+1), sito 354/354 (+1), gioco 2295/2295 (+1); impronte identiche; build fiera e
    generica. Nel browser: «Pronti» dopo 27 s mostra il consiglio nel riquadro giallo.
  - Non verificato: Windows (avvio senza domanda, menu, installer installato), telefono vero.
  - Resta aperto (decisione 1): nel programma Windows il telefono apre una pagina servita dal computer con un certificato
    locale, quindi il browser del telefono mostra un avviso di sicurezza finché non si installa il certificato. Si toglie
    solo facendo aprire al telefono la pagina del sito pubblico (collegamento via internet, come nella versione web).

- **B98.9 (03/12) · Studio TV.** `docs/b98/tv.md`: cinque strade (cavo HDMI, browser della TV, app per Google TV / Fire
  TV, Google Cast con app ricevente, mirroring), ritardo atteso, lavoro, priorità. Solo studio: niente provato su una TV.

- **B98.4 (03/12) · Fine partita in tre livelli e «Gioca ancora» diretto.**
  - Livello 1, esito: «Hai vinto!» / «Ha vinto …», tabellone scuro con i due nomi e i game.
  - Livello 2, confronto: tre righe con barra a due colori, «Punti vinti», «Colpi vincenti» (vincenti + ace), «Errori»
    (qui vince chi ne ha meno). Sotto, fino a tre vanti di chi gioca presi da `natpf_match_stats.bestOf` (colpi perfetti,
    km/h con «record di oggi», scambio più lungo…). Nello stesso schermo la quarta riga è il colpo più veloce.
  - Livello 3, dettagli a richiesta: pulsante «Dettagli» in alto a destra, stessa scheda (colpo più veloce, colpi
    perfetti «x su y», power shot, ace, scambio più lungo, punti di fila, punti nei game). «Riepilogo» torna indietro.
  - Premio in una riga: SuperCoin vinti e prossimo personaggio con la barra.
  - Azioni: «Gioca ancora» (grande, lime), «Cambia personaggio», «Menu», sotto la scheda e non più in una striscia a
    tutta larghezza. La scheda sta a sinistra e lascia in vista il personaggio che festeggia.
  - Dati: `natpf_match_stats.viewOf` porta ora anche `avv` (riassunto del lato dell'avversario: punti, vincenti, ace,
    errori; il computer non ha km/h né tempi, e non si inventano). Funzioni pure in `natpf_ss_stadio.js`:
    `confrontoHtml`, `vantiHtml`, `dettagliHtml`, `fineStadio`; `vestiFine` aggiunge il passaggio tra le due viste.
  - «Gioca ancora» diretto (edizione `finePartita.rivincitaDiretta`, vero solo nel generico): contro il computer la
    stessa partita riparte subito con il livello di prima, senza la finestra «Livello dell'avversario» (che aveva
    l'aspetto vecchio); il livello si cambia da «Cambia personaggio» o dal menu. In fiera resta la scelta del B47.
  - Dal telefono: a fine partita contro il computer il gioco manda `rm` con `so: 1` e il telefono mostra «Gioca ancora»
    («Partita finita · Tocca «Gioca ancora» per rigiocare»); il tocco torna come `rm y` e la partita riparte. L'offerta
    parte solo con la schermata finale in vista (non taglia il festeggiamento) e si ritira al menu o alla ripartenza.
    Codice: `natpf_rematch.js` (`soloOffer`, `direct`, `_tickSolo`), `natpf_phone_racket.offerRematch({ solo })`,
    `site/js/tennis/phone-screen.js` (`rematchOnMsg`, `rematchView`), inglese in `lingua.js`.
  - Prove: `natpf-b98-gioca-ancora` (6), `natpf-b97-stadio` (21, quella della fine riscritta), `tools/test/b98-telefono`
    (+1); gioco 2301/2301, sito 355/355, programma Windows 67/67; impronte identiche; build fiera e generica.
  - Nel browser (partita simulata fino alla fine): 1280×720, 1920×1080, 900×900 e 700×1000 senza testi fuori dai
    pulsanti; «Dettagli» e ritorno; «Gioca ancora» → partita 2 sullo 0-0 senza finestre in mezzo.
  - Non verificato: Windows, telefono vero («Gioca ancora» sul telefono è provato solo nei test), fine partita dello
    stesso schermo e della sfida online a occhio, sconfitta nei formati quadrato e verticale.

- **B98.5 (03/12) · Opzioni senza le voci della fiera.**
  - Tolte dalla pagina di Super Shot: «All'avvio» (non faceva niente), «Puntatore» (freccia gialla da ledwall),
    «Movimenti come nel video» (prova del B23), «Rivedi l'intro». Le voci restano nel codice e in fiera.
  - Valori fissi nell'edizione (`opzioni.puntatore: 'normale'`, `opzioni.movimentiVideo: true`; `puntatoreFisso()`,
    `movimentiVideoFissi()`): valgono più di una scelta salvata prima. Nel programma Windows di Super Shot il puntatore
    è quello normale (prima, di base, la freccia gialla grande dello stand).
  - Pulsante «Schermo intero»: testo scuro su chiaro anche a schermo intero (prima bianco su bianco).
  - Pagina a due colonne sugli schermi larghi (da 21:20 in su), ordinata per argomento (schermo e grafica, campo, come
    giochi, volumi su una riga, telefono): a 1280×720 e 1024×768 sta tutta senza scorrere (prima 825 px in 526).
    Quadrato e verticale: una colonna che scorre.
  - Restano in pagina, in attesa della decisione dell'utente: «Rimbalzo realistico» (fisica) e «Dimentica pallonetto e
    palla corta imparati» (gesti). «Segnale del momento giusto» e «Scia della palla» restano (aiuto visivo, estetica).
  - Prove: `natpf-b98-opzioni` (4); Chromium a 1280×720, 1024×768, 900×900, 700×1000 (nessuna riga che esce).
  - Visto e rimandato a B98.6: nei formati quadrato e verticale la scritta «SUPER SHOT» del fondo passa sopra il bordo
    basso del pannello delle Opzioni.
  - Non verificato: Windows (puntatore normale nel programma, riga «Aggiornamenti» nella griglia).

- **B98.6 (03/12) · Layout su tutti i formati e angoli tondi.**
  - Angoli: una sola variabile `--st-r` (`natpf-ss-stadio.css`), ora `1.6cqh` (richiesta dell'utente: «preferisco dei
    bordi tondi per la UI più che squadrati»).
  - «Pronti a giocare» sugli schermi larghi: tre colonne (racchetta, personaggi, durata), durate in un pannello bianco,
    targhe dei nomi; in 4:3 le targhe e i passi in alto non si vedono (non c'è spazio). Posa dei due personaggi
    `POSE_STADIO.pronti` (`natpf_ss_stadio.js`).
  - Formati stretti (quadrato, verticale): titoli e pulsanti con `min(cqh, cqw)`, QR accanto ai passi, Spogliatoio con il
    pannello in basso a sei colonne, etichette dei minigiochi su due righe.
  - Difetto trovato: accanto alla racchetta, nei menu, un fascio traslucido. Era la scia del colpo
    (`RacketRibbonTrail_player`) tirata dalla posizione di gioco alla posa del menu. `pulisciEffetti()` ora chiama
    `swingVfx.clearAllTrails()`.
  - Prove: `natpf-b98-layout` (3). Giri nel browser con foto e misure (testi tagliati, fuori schermo, piccoli):
    1280×720 e 1024×768 puliti; 600×860 e 800×800 solo righe della pagina Opzioni, che scorre; 1280×540 testi piccoli
    in Classifiche e Opzioni.
  - Non verificato: Windows, TV, monitor veri.

- **B98.10 (03/12) · Presa e gesti in 3D vero.**
  - `natpf_presa3d.js`: figura a solidi (braccio, mano con le dita, telefono, busto, testa, gambe) costruita sulla posa
    del gioco `gesturePose`/`gestureRig` (`natpf_gesture_pose.js`): la stessa che il telefono simulato riconosce. Non è
    un'altra animazione: se cambia la posa, cambia la figura. `NatpfPresa3D` ha la stessa interfaccia di
    `NatpfGestureDemo` (`mount`, `play`, `stop`, `setSize`).
  - Presa: la mano si apre e si chiude sul telefono (`aperturaPresa`), camera che gira tra le due viste della scheda,
    tre etichette con la riga che indica il punto. Colpi: scia del telefono, arco del gesto, palla, fase («Carica»,
    «Al rallentatore»).
  - Dove si vede (solo generico, `dimostrazioni.treD` → `gesti3D()`; nella fiera il disegno di sempre):
    «Pronti» (al posto del QR appena il telefono è collegato, poi «Muovilo così»), guida «Come si gioca» (presa a
    tutto riquadro, negli altri passi «Fai così» accanto alla clip), schede dei gesti, lezione e allenatore, eventi e
    stesso schermo (`demoGesti()` al posto di `getGestureDemo()`). Senza WebGL resta il disegno di prima.
  - Banco di prova: `natpf-tennis/prototipi/presa-3d/` (importa dal gioco).
  - Prove: `natpf-b98-presa3d` (7): mano chiusa = presa del gioco punto per punto, solidi sulla posa per ogni gesto,
    avambraccio lungo `ARM.fore`, telefono con le misure di `PHONE`, inquadratura e specchio per i mancini.
  - Nel browser (Chromium, 1280×720 e 1024×768): presa aperta e chiusa, dritto, rovescio, servizio, pallonetto nel banco
    di prova; nel gioco costruito «Pronti» collegato e pronto, guida passi 1, 3, 5, schede dei gesti 1, 3, 5.
  - Non verificato: mancini a occhio (la logica è provata), il 3D durante una calibrazione vera, nell'allenatore, negli
    eventi e nello stesso schermo (collegati e coperti dalla suite, non visti); Windows; telefono vero.
  - Non fatto: la figura della presa sulla pagina del telefono (`#grip`, ancora il disegno piatto).

- **B98.11 (03/12) · Tutorial asciutti e parole semplici.**
  - Interruttore dell'edizione `guida.asciutta` → `guidaAsciutta()` (generico sì, fiera no: nella fiera i testi di sempre).
  - Guida «Come si gioca» (`natpf_onboarding.js`, `GUIDA_CORTA`): per ogni passo un titolo di due o tre parole e UNA riga
    grande, al posto dei riquadri «Cosa fai tu» e «Cosa succede in campo». Parole chiave evidenziate di lime.
  - Schede dei gesti (`natpf_tutorial.js`): niente paragrafo, due indicazioni grandi (`CUES_CORTE` in
    `natpf_gesture_motion.js`), riga in fondo «Quando vuoi: «Tutto chiaro» sul telefono». Nello stile Stadio (scheda
    bianca, prima era ancora scura e gialla), senza le clip della fiera dietro e senza la foto della mano allo stand.
  - Lezione ed esercizi (`natpf_training.js`): `corto` nella lezione, `SUGGERIMENTI_CORTI` e `drillHint()` negli esercizi
    con il telefono. «Pronti»: i tre passi del collegamento in tre righe corte.
  - Parole dei testi corti: «come un manico», «punta in avanti», «retro del telefono» (niente «dorso»).
  - Prove: `natpf-b98-asciutto` (6). Nel browser a 1280×720 e 1024×768: guida (telefono e tastiera), schede 1, 3, 5.
  - **«Punta» al posto di «cima», dappertutto** (risposta dell'utente del 03/12: «sì, cima la odio, parla di punta del
    telefono oppure indica proprio che è meglio»). La parte alta del telefono si chiama **punta** in tutti i testi che
    si leggono: gioco, fiera, pagina del telefono (`grip-art.js`, `lingua.js`, `main.js`, `racchetta.js`), opzione
    «Direzione dei colpi», pagina «Collega», sessione di diagnosi. Della palla si dice «in alto»
    o «nel punto più alto». Dove si può la punta si indica: l'etichetta «Punta in avanti» della presa in 3D ha la riga
    che parte dalla punta. Nel codice i nomi (`punti.cima`, `C.cima`) e i commenti con altri sensi («in cima alla
    pagina») restano. Il registro delle partite (`src/natpf/registro/`, `scripts/registro/`) non è toccato: sono dati e
    rapporti interni, e le prove del Worker confrontano il sorgente riga per riga con quello pubblicato. La prova `natpf-b98-asciutto` controlla che fuori dai commenti la parola non ci sia più.
  - La fiera riceve i testi nuovi con la prossima versione (non ne ho fatta una: si fa quando l'utente la chiede).

- **B98.12 (03/12) · La presa in 3D sulla pagina del telefono.**
  - La pagina del telefono resta leggera (niente three.js): la figura è quella del gioco (`natpf_presa3d.js`)
    fotografata in una striscia di 20 fotogrammi quadrati da 300 px, `site/tennis/presa-3d.webp` (69 KB). La rifà
    `natpf-tennis/scripts/presa3d-fotogrammi.mjs` (Chromium, server di vite avviato da sé) quando cambia la posa.
  - `site/js/tennis/presa-3d.js`: tempi dei fotogrammi (`PRESA_3D`: più fitti dove la mano si chiude) e lettore
    (`lettorePresa`: scorre lo sfondo del riquadro, si ferma quando non si vede, specchio per i mancini).
  - `racchetta.html` / `racchetta.js`: riquadro `#grip3d` al posto del disegno `#grip` nei passi «presa» e «tieni
    fermo» della calibrazione, solo con `ed=generico`; scritta «Come un manico, punta in avanti.». Fiera: disegno di sempre.
  - La striscia viaggia con la pagina: `natpf-site-plugin.mjs` (`ENTRIES`, `ALLOWED`, tipo `.webp`) e
    `tools/package-natpf.py`.
  - Prove: `tools/test/b98-presa3d-telefono` (4): tempi, file (WebP, misure, peso), lettore, pagina.
  - Nel browser (390×844): pagina vera con `?ed=generico`, riquadro mostrato a mano, tre istanti (mano aperta, chiusa,
    vista da dietro). **Non visto** dentro una calibrazione vera (l'emulazione non dà i sensori) né su un telefono.
  - Resta: la pagina del telefono in Super Shot ha ancora i colori di prima (giallo su nero), non quelli dello Stadio
    (B98.7).

- **B98.13 (03/12) · Identità fuori dal menu, primo pezzo (punto 9).**
  - **Pagina del telefono** (`site/tennis/racchetta.html`, `edizione-telefono.js`): con `ed=generico` i colori sono
    quelli dello Stadio (inchiostro `#10131A`, lavagna `#1C2230`, lime `#C8F031`), non più giallo su nero; anche lo
    schermo bloccato durante il gioco (prima blu con le scritte azzurre della fiera), l'icona e il colore della barra.
    Titoli dritti (prima corsivi), pulsanti più tondi.
  - **Intro nativa** (`natpf_intro.js`, `introNativa`): con lo Stadio non parte più il video dello stadio blu. Al suo posto
    il marchio del menu sopra un campo disegnato in CSS in prospettiva, una pallina lime che rimbalza, il pulsante lime;
    2,4 s e poi «premi un tasto» (prima 7,8 s). Animazioni in codice. La build dello Stadio non scarica più il video
    (1,2 MB) né la sua ultima inquadratura (`scripts/edizione-plugin.mjs`, `introSenzaVideo`).
  - **Variabili rivestite** (`natpf-ss-stadio.css`, fondo): i riquadri di prima prendono colori e caratteri dalle variabili
    di `natpf-ui.css`; con lo Stadio diventano inchiostro, lime, Mona Sans e Figtree. Vale per rivincita, avvisi, conto
    alla rovescia, prova, mano, scritte in campo, tastiera.
  - **Avviso** (`#natpf-toast`): targa bianca con il segno lime, grande, al centro sotto la barra in alto (prima una
    pillola scura e piccola sopra i pulsanti del menu). **Rivincita**: scheda bianca, scelta in lime.
  - **Testi della fiera tolti**: Classifiche diceva «Bambini ×1 · Facile ×1,1 · Evento ×1,4», ora i nomi di Super Shot
    (`scoreRule`, `natpf_match_stats.js`); suggerimento del pulsante di pausa («pannello dello stand») e riga del
    certificato in LAN («PREPARA I TELEFONI») ora sono testi dell'edizione (`testi.pausa`, `testi.certificatoLan`).
  - Prove: `natpf-b98-identita` (8), `tools/test/b95-telefono` aggiornata. Gioco 2330/2330, sito 359/359, programma Windows
    67/67, impronte invariate, build fiera e generica.
  - Nel browser (build generica, 1280×720): intro (ingresso, pallina, pulsante; nessuna richiesta del video), avviso nel
    menu e in partita, rivincita, foglio del telefono; le undici schermate del menu confrontate prima e dopo il cambio
    delle variabili: uguali (cambia solo il carattere dei tasti nella guida). Telefono a 390×844: cinque stati.
  - **Non visto**: conto alla rovescia, prova, avviso della mano, sfida in due e tastiera con i colori nuovi (cambiano
    con le variabili, non li ho aperti uno per uno); telefono vero; Windows.
  - **Resta di B98.7**: foglio «Collega il telefono» (cinque linguette, «Torna alla lobby»), pagine della vecchia lobby
    con «Indietro» e «Come si gioca» in posti diversi, testi corti sulla pagina del telefono.

- **B98.14 (03/12) · Identità fuori dal menu, secondo pezzo (punto 9).**
  - Aperti nel browser uno per uno i riquadri che dopo B98.13 restavano da vedere. **Conto alla rovescia**, **avviso
    della mano** e **tastiera sullo schermo** avevano i colori scritti a mano (blu notte, azzurro, rosa), non dalle
    variabili: rivestiti in fondo a `natpf-ss-stadio.css` (scheda bianca con numero inchiostro e base lime; targa bianca;
    tasti lavagna con «Fatto» lime). Il pulsante «Gioca come Ospite» del nickname: blu dello Stadio.
  - **Foglio «Collega il telefono»** (`natpf_ui.js`, `_foglio3D`): la presa in 3D vero al posto del disegno piatto (lo
    stesso modello del riquadro «La tua racchetta»; il colpo mentre si provano i gesti), linguette e stato leggibili sul
    bianco, «Torna al menu» al posto di «Torna alla lobby», via il collegamento «Apri il link del controller» (strumento
    di prova). I cinque passi restano: sono la calibrazione, non si tocca.
  - Prove: `natpf-b98-identita` (10). Gioco 2332/2332, sito 359/359, programma Windows 67/67, impronte invariate.
  - Nel browser (build generica, 1280×720): conto alla rovescia (3 e 1), avviso della mano, tastiera, foglio del
    nickname, foglio del telefono ai passi «collega» e «prova» (il passo «prova» imposto a mano).
  - **Non visto**: scambi di prova, sfida in due, telefono che cade in partita (`#natpf-phone-hold`), su Windows e con un
    telefono vero.
  - **Resta di B98.7**: pagine della vecchia lobby con «Indietro» e «Come si gioca» in posti diversi; testi corti sulla
    pagina del telefono.


- **B98.8a (04/12) · Personaggi del menu vivi, che guardano la telecamera (punto 8).**
  - Diagnosi: nel menu, in «Chi gioca», in «Pronti» e nello Spogliatoio i personaggi erano **fermi del tutto** (0,00 % di
    pixel cambiati in 1,5 s). Il motore con il menu aperto non anima: disegna un'inquadratura ferma solo quando serve
    (`_natpfBackdropFrame`, scelta fatta per i PC senza scheda video, dove un disegno costa fino a un secondo). La testa,
    nelle movenze, segue la palla, che nel menu è nascosta sotto il campo.
  - Correzione (solo Stadio, solo disegno): `src/natpf/natpf_ss_vita.js` fa girare **l'attesa del gioco** (respiro, peso
    da un piede all'altro, la stessa delle partite: `_updatePlayerAnimation` e le movenze) e ridisegna al più 30 volte al
    secondo; posizione e verso della posa della schermata non cambiano. La testa va verso la telecamera:
    `sguardoVerso` in `natpf_mascot_rig.js`, attivo solo con `actor.natpfGuarda` (lo scrive solo il menu dello Stadio),
    limitato a quanto gira un collo (`GUARDA`), con un passaggio morbido.
  - Dove il disegno non ce la fa il menu resta fermo come prima, ma con lo sguardo verso la telecamera: «riduci
    movimento» del sistema, grafica Bassa (`movimentoConsentito`) o disegno che costa in media più di 28 ms.
  - Prove: `natpf-b98-vita` (9). Gioco 2341/2341, sito 359/359, programma Windows 67/67, build fiera e generica,
    impronte `afbcac23abc18ad4` e `62f5d8e1fff28dfb` (invariate).
  - Nel browser (build generica, 1280×720, `?movimento=1` perché senza scheda video la grafica è Bassa): menu, «Chi
    gioca», «Pronti», Spogliatoio si muovono (0,4–2,4 % di pixel cambiati ogni 0,5 s), posizione e verso fermi; la testa
    segue il punto chiesto (telecamera, sinistra, destra, alto).
  - **Visto e da correggere**: in attesa la racchetta sta davanti alla faccia e, nello Spogliatoio, davanti alla maglia.
  - **Non visto**: un PC con scheda video vera (fluidità a 30 fotogrammi), Windows.

- **B98.8b (04/12) · Racchetta a riposo nel menu (punto 8).**
  - Visto dopo B98.8a: in attesa la racchetta sta su, davanti al petto (prima fotografia del dritto delle movenze), e nel
    menu copriva la faccia e, nello Spogliatoio, la maglia.
  - Correzione (solo menu dello Stadio, solo disegno): con `actor.natpfRiposo`, scritto solo da `natpf_ss_vita.js`, il
    braccio della racchetta scende lungo il fianco con la testa verso terra e la mano libera lungo l'altro fianco
    (`riposoMenu`, `mescolaRiposo`, `RIPOSO` in `natpf_mascot_rig.js`), con un passaggio morbido; in partita torna la
    posa di gioco. Provata anche la racchetta inclinata verso l'esterno: per un personaggio (Aura) il polso non ci
    arrivava e la racchetta finiva di traverso; tenuta quasi verticale, con la mano più all'esterno.
  - Prove: `natpf-b98-vita` (11). Gioco 2343/2343, sito 359/359, programma Windows 67/67, build fiera e generica,
    impronte invariate.
  - Nel browser (build generica, `?movimento=1`): menu, «Pronti» (Fulmine e Aura) e Spogliatoio con faccia e maglia libere;
    dal menu alla partita la racchetta torna nella posa del servizio, sguardo e riposo spenti.
  - **Non visto**: gli altri personaggi uno per uno (scelti in «Chi gioca»), un PC con scheda video vera, Windows.

- **B98.8c (04/12) · Racchetta a riposo per tutti i personaggi.**
  - Passati in rassegna in «Chi gioca» i sei personaggi sbloccati: Fulmine, Lavanda e Codini con la racchetta verso terra;
    Aura, Blu e Treccine ancora di traverso. Causa: la racchetta segue la mano, e il polso (limitato) di quei modelli non
    arriva a quel verso. Correzione: a riposo la racchetta gira nel pugno verso terra, come fa già il gioco all'impatto
    (`poseStrokeArms`, peso `MV.rw`, che in partita è 0).
  - Verificato nel browser: tutti e sei con la racchetta lungo il fianco. Prove `natpf-b98-vita` (12); gioco 2343/2343
    (prima della prova aggiunta, che da sola passa), sito 359/359, programma Windows 67/67, impronte invariate.
  - **Non visto**: i cinque personaggi ancora bloccati (Ricciolo, Gamer, Skater, Bicolore, Perline).

- **B98.15 (04/12) · Telefono via internet nel programma Windows di Super Shot (decisione 1 del §3).**
  - Decisione dell'utente: «internet di base, rete di casa come riserva»; indirizzo del sito: `super-shot.pages.dev`.
  - Come: il programma serve il gioco in LAN come sempre (`/?lan=1`); all'avvio controlla in 4 s che rispondano la pagina
    del telefono sul sito (`https://super-shot.pages.dev/natpf/tennis/racchetta.html`) e il server pubblico di
    collegamento (PeerJS). Se sì apre il gioco con `&tel=internet&phone=<pagina>`, se no come prima (rete di casa). La
    scelta va nel registro del programma («collegamento del telefono»). Con `tel=internet` cambia **solo** il telefono
    (`isPhoneLanMode`, `phoneTestSearch` in `site/js/tennis/`): QR verso la pagina pubblica senza `lan=1`, PeerJS al posto
    del collegamento LAN, niente pulsante del certificato né consigli della rete locale. Sfida tra due computer e
    telecomando restano in LAN. La fiera non ha `sitoTelefono`: identica.
  - File: `natpf-desktop/src/prodotto.mjs` (`sitoTelefono`), `src/desktop-core.mjs` (`paginaTelefonoDi`, `percorsoGioco`,
    `telefonoInternetPronto`), `src/main.mjs`; `site/js/tennis/lan-transport.js`, `site/js/tennis/link.js`;
    `natpf-tennis/src/natpf/natpf_phone_racket.js`, `natpf_ui.js`, `natpf_super_shot.js`. Prove:
    `natpf-desktop/test/telefono-internet.test.mjs` (5), `tools/test/b98-telefono-internet.test.mjs` (4).
  - Verifiche: gioco 2344/2344, sito 363/363, LAN 15/15, programma Windows 72/72, build fiera e generica, impronte
    invariate. Nel browser (build generica): con `?lan=1&tel=internet&phone=…` il QR è
    `https://super-shot.pages.dev/natpf/tennis/racchetta.html?ed=generico&lg=it#…`, il gioco si registra sul server
    pubblico, trasporto `webrtc`; con la pagina del telefono della build al posto di quella pubblica un telefono emulato
    (Pixel 7) si è **collegato davvero via internet** («Collegato al computer», 105 ms). Senza `tel` tutto come prima.
  - **Non verificato**: il programma Windows vero (Electron, `net.fetch`); `super-shot.pages.dev` da qui non si
    raggiunge (il proxy della sessione risponde 502: il sito potrebbe non essere ancora pubblicato); telefono vero.
  - **Da sapere**: la pagina del telefono ora viene dal sito, non dal programma. Il sito va aggiornato alla stessa
    versione del programma (zip Cloudflare insieme all'installer); con versioni diverse la pagina si ricarica una volta
    sola e poi funziona con i messaggi che conosce. Reti che bloccano il collegamento diretto (Wi-Fi per gli ospiti):
    senza un TURN nostro per Super Shot il telefono può non collegarsi via internet; in quel caso oggi non si torna da
    soli alla rete di casa (la riserva scatta solo all'avvio, se il sito o il server non rispondono).

- **B98.16 (04/12) · Decisioni 2 e 3 del §3 (Opzioni di Super Shot).**
  - **Rimbalzo realistico** (decisione dell'utente: «Tienila, spenta»): era già così nell'interfaccia (riga «Rimbalzo
    realistico: Sì · No», No di base, assente in fiera); «prova» era solo nei commenti, tolto. Fissato in una prova.
  - **Gesti imparati** (decisione: «Togli il pulsante»): la riga «Telefono» (il pulsante e «Rivedi l'intro», già nascosto)
    non c'è più in Super Shot (`natpf-super-shot.css`); quello che il gioco impara di pallonetto e palla corta si azzera
    ancora da solo a ogni calibrazione nuova e con «Nuovo giocatore». In fiera il pulsante resta.
  - Prove: `natpf-b98-opzioni` (6). Gioco 2346/2346, sito 363/363, programma Windows 72/72, build fiera (con il pulsante) e
    generica, impronte invariate. Nel browser: Opzioni senza la riga «Telefono», «Rimbalzo realistico» su «No».
