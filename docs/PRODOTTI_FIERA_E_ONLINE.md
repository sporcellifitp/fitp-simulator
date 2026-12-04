# Prodotti: versione per la FIERA e versione ONLINE · BOZZA da confermare con l'utente

Richiesta dell'utente del 16/11/2026: «buttare giù una struttura topologica delle funzionalità che fino ad oggi ti ho
chiesto per la fiera, di cui l'installer per la fiera, e quella che invece ha vita propria online, che non è NATPF
Simulator ma è FITP Simulator. Tu inizia a ricordarti di queste modifiche che ti chiedo per la versione in fiera.»

Oggi il codice è **uno solo** (branch `natpf-simulator`) e dà due pacchetti con lo stesso gioco: l'**installer Windows**
(stand) e lo **zip Cloudflare** (web). Questa bozza divide le funzionalità per prodotto; la separazione vera nel codice
(interruttori, marchi, due build) si fa dopo le risposte alle domande del §4.

**Regola da adesso** (CLAUDE.md): ogni richiesta dell'utente si segna con il prodotto a cui va. **Di base FIERA**
(«ricordati di queste modifiche per la versione in fiera»); ONLINE o ENTRAMBE solo se l'utente lo dice o è ovvio.
Registro delle richieste in §3.

## 1. Mappa delle funzionalità

| Area | Funzionalità (blocco) | FIERA (NATPF Simulator, installer) | ONLINE (FITP Simulator, web) |
|---|---|---|---|
| Gioco | partita contro la CPU, livelli, doppio (B49), stesso schermo (B20, B25), minigiochi e classifica del giorno, tutorial, calibrazione, servizio con scelte (B48), fine partita v2 (B40), «Movimenti come nel video» (B23, B53) | sì | sì |
| Telefono | telefono-racchetta con il QR, gesti, webcam | sì (in rete locale, server del PC) | sì (via internet, TURN) |
| Telefono | nome dal telefono prima di «Sono pronto» (B54) | sì | sì (stessa pagina) |
| Telefono | telefono bloccato in partita (B51) | sì | da decidere |
| Gioco | Lob e Drop a fine partita, personaggio della card, una animazione a caso per esito (B58) | sì (programma Windows) | no (lo zip non porta i file: col peso passava i 25 MB) |
| Stand | modalità fiera: pagina della fiera, «Prossimo giocatore», chiosco, solo mouse (B39, B41) | sì | no |
| Stand | telefoni dello stand abbinati una volta (B41) | sì | no |
| Stand | pannello dello stand, telecomando dello staff (B27), tastiera a schermo (B38) | sì | no |
| Stand | registro dello stand su Cloudflare (Worker `natpf-registro`, B36.0) | sì (solo installer) | no (oggi il web non ha l'indirizzo) |
| Stand | app Android «NATPF Racchetta» con «Fissa app» (B52) | sì | no (online: Chrome o Safari) |
| Stand | ledwall: area dello schermo, prova del ritardo (B50) | sì | no |
| Stand | aggiornamenti dal gioco (R2, `latest.json`), firewall, certificato del PC | sì | no |
| Online | sfida un amico tra due computer (P2P via internet) | sì (anche in rete locale) | sì |
| Online | pubblicazione su Cloudflare Pages, TURN `natpf-turn` | no | sì |
| Marchio | nome e loghi | NATPF Simulator | FITP Simulator (da fare) |

## 2. Pacchetti

- FIERA: `natpf-desktop` → installer Windows unico (workflow «NATPF eseguibili Windows», R2 `windows/…`), app Android
  (`natpf-android`, R2 `android/…`).
- ONLINE: `natpf-tennis/scripts/pacchetto-cloudflare.mjs` → zip per Cloudflare Pages (sotto 25 MB).

## 3. Registro delle richieste per prodotto (dal 16/11/2026)

| Data | Richiesta | Prodotto | Stato |
|---|---|---|---|
| 16/11 | Nome dal telefono prima di «Sono pronto» (B54) | FIERA (vale anche online) | fatto, 2026-11-16.1 |
| 16/11 | Telefoni che prendono da soli la pagina nuova (B54.1) | FIERA | fatto, 16.2 |
| 16/11 | «Movimenti come nel video» su tutti i colpi (B53) | ENTRAMBE | fatto, 16.3–16.4 |
| 16/11 | Niente nome sulla tastiera del PC con «Nuovo giocatore» (B54.2) | FIERA | fatto, 16.5 |
| 16/11 | «Torna alla versione di prima» nelle Opzioni (B55) | FIERA | fatto, 16.6 |
| 16/11 | Soglie dei trofei sui dati di Torino | ENTRAMBE | fatto, 16.7 |
| 16/11 | Correzione dell'anticipo dei colpi del telefono (B56) | FIERA (solo in modalità fiera) | fatto, 16.8 |
| 16/11 | Fine partita nello stesso schermo: chi vince sopra (B57) | FIERA | fatto, 16.8 |
| 16/11 | Lob e Drop a fine partita, una a caso per esito (B58) | FIERA (solo programma Windows; lo zip web non le porta) | fatto, 16.9 accanto al titolo; 16.10 nella card al posto del personaggio (richiesta dell'utente) (`docs/b58/mascotte-fine-partita.md`) |
| 16/11 | Mascotte della card: passi avanti, indietro, di lato (B58.1) e velo sul fondo | FIERA | velo corretto nella 16.11; passi non fatti: l'utente il 17/11 «ok con versione senza sfondo bianco» (restano come sono) |
| 16/11 | Conto alla rovescia «Allenati un po'!» prima degli scambi di prova (B59) | FIERA (vale anche online: stesso gioco) | fatto, 17.1 (`docs/b59/conto-allenati.md`) |
| 17/11 | Velocità dei colpi nel registro dello stand, per ritarare il trofeo Razzo (B60) | FIERA (il registro è solo nell'installer) | fatto, 17.1 (`docs/b60/kmh-dei-colpi.md`) |
| 17/11 | Mascotte: una Drop e una Lob (Drop sul Player 1, Lob sul Player 2), animate e non ferme (B61) | FIERA | fatto, 17.2 (`docs/b61/collaudo-17-11.md`) |
| 17/11 | Stesso schermo: anello a terra anche per il Player 2, TORINO dritto nelle due metà (B61) | FIERA (vale anche online: stesso gioco) | fatto, 17.2 |
| 17/11 | Dritto e rovescio «invertiti a volte» (B61) | FIERA | non riprodotto; misura nuova nel registro (`pl`), serve il registro del 17/11 |
| 17/11 | Salvaschermo: partita dimostrativa dopo 1 min senza nessuno (B62) | FIERA (online spento di base) | fatto, 17.3 (`docs/b62/salvaschermo.md`) |
| 17/11 | Analisi delle ridondanze (fascia, mano, nome, impostazioni doppie) | ENTRAMBE | analisi fatta (`docs/analisi/ridondanze-2026-11-17.md`); decisione dell'utente: sì a «Fascia una volta sola», «Livello CPU senza doppioni», «Impostazioni doppie»; no alla mano in due posti; fatto (B64, `docs/b64/ridondanze.md`) |
| 17/11 | Mascotte con i modelli 3D di Lob e Drop invece delle GIF | FIERA | decisione dell'utente: «3D con animazioni nuove» (3 di vittoria, 3 di sconfitta), anteprima prima di pubblicare (B63: anteprima consegnata, interruttore spento, aspetta l'approvazione) |
| 17/11 | Classifica di oggi a fine partita: top 5 e posizione di chi ha giocato, poi sparisce (B65) | FIERA | fatto, 17.4 (`docs/b65/classifica-fine.md`); decisioni: nello stesso schermo solo chi vince, dopo la card per 8 s |
| 18/11 | Registro dello stand: più dati su qualità dei sensori, calibrazione, prestazioni e precisione dei gesti, rete e stato del telefono dall'app, telefono bloccato; niente percorso del visitatore né salute del PC (B66) | FIERA (il registro è solo nell'installer; app Android 1.0.4) | fatto, 18.1 (`docs/b66/registro-sensori.md`); il Worker del registro va ricaricato |
| 18/11 | Mascotte 3D: impugnatura, pose «Sei-sette» e «Aura», sconfitta visibilmente triste (B67); poi «Le mascotte ok, integra queste e butta dentro altre animazioni simili alle esultanze e balletti» (B69) | FIERA, accese anche nel web con «Lob & Drop» (solo codice, niente asset) | fatto, 18.2 (`docs/b69/balletti-mascotte.md`): accese di base dove in campo ci sono Lob e Drop; con i Classici GIF (Windows) o ritratti (web) come prima |
| 18/11 | «Batte per primo» meno a lungo sopra il campo (B68) | FIERA (codice comune: vale anche nel web) | fatto, 18.2 |
| 19/11 | Registri del 18 e 19/11: «fixiamo subito i punti più importanti come: calibrazione giocando (importantissima), dritto e rovescio, sensori» (B71) | FIERA (app Android 1.0.5; registro formato 4 solo nell'installer) | fatto, 19.1 (`docs/b71/unione.md`, `docs/b71/revisione.md`); il Worker del registro va ricaricato (formato 4) |
| 19/11 | Casella «Al servizio» che lampeggia + alone pulsante dopo 3 s attorno all'area di chi deve servire, in singolo e nello stesso schermo (B72) | FIERA (codice comune: vale anche nel web) | fatto, 19.1 (`docs/b72/servizio.md`) |
| 19/11 | «Avversario» al posto di «CPU»: molti non sanno cosa significa CPU (B72) | FIERA (vale anche nel web) | fatto, 19.1 (`docs/b72/avversario.md`) |
| 19/11 | Selettore della lingua IT/EN dall'app del telefono, anche per uno solo dei due giocatori nello stesso schermo (B72) | FIERA (vale anche nel web) | fatto, 19.1 (`docs/b72/lingua.md`): menu, staff e toast restano in italiano |
| 22/11 | App Android: quando dice di non raggiungere il PC dello stand, un pulsante «Nuovo abbinamento» direttamente nell'app (oggi serve premere tre volte «volume giù») (B76) | FIERA (app NATPF Racchetta) | fatto, app 1.0.6 (`docs/b76/nuovo-abbinamento.md`): scorciatoia sull'icona e pulsante giallo negli avvisi del collegamento, senza cancellare i dati |
| 22/11 | Decisioni dopo i registri del 20–21/11 (B77): «Assi del giroscopio: Corretti» di base; regola «pallonetto da gesto forte» e forma dei colpi nel registro (formato 6); «Nuova» accesa allo stand con la tappa B36.3; sensori dell'app che tornano dopo il passaggio al browser | FIERA (codice comune; per l'ONLINE «Corretti» consigliato ma da confermare a parte) | fatto (B77, 2026-11-22.1) |
| 16/11 | Direzione dei colpi (B36.1) | FIERA (interruttore dello staff, «Classica» di base) | 20/11 l'utente: «vai avanti»: tappa B36.1 fatta, 20.1 (`docs/b73/direzione-b36-1.md`), «Nuova» interna e «Classica» di base; misure del 18–19/11: cima ancora imprecisa, indizio sugli assi del giroscopio da verificare (`docs/b73/misure-fiera-18-19.md`) |
| 20/11 | Mascotte della card: passi veri con i piedi, avanti, indietro, destra, sinistra (B73, ripresa della B58.1: «falli») | FIERA (mascotte solo nel programma Windows) | fatto, 20.1 (`docs/b73/passi-mascotte.md`) |
| 20/11 | Prove nel browser rotte da prima e misura della saturazione dell'accelerazione (B73, «tecnico») | ENTRAMBE (prove e analisi) | fatto, 20.1 (`docs/b73/prove-rotte.md`, `prove-rotte-2.md`): in più corrette le risposte di rete mai lette (richieste bloccate dopo ~180 colpi); saturazione: pesa poco |
| 20/11 | Ordine degli assi del giroscopio su Android: verifica sui dati veri e correzione dietro un interruttore dello staff spento (B74, scelta «Verifica e correzione spenta») | FIERA (codice comune) | fatto, 20.2: confermato su Android; voce «Assi del giroscopio» spenta di base (`docs/b74/assi-giroscopio.md`); da provare sul telefono vero, poi ritaratura |
| 23/11 | Separazione: gioco generico «Tennis Simulator» di base, fiera come pacchetto (B79); installer nuovo con canale suo, arena con il nome del gioco, valori fissi, programma dello stand che resta fiera | ENTRAMBE (ONLINE/generico nuovo; FIERA invariata) | fatto, 23.2 (`docs/b79/piano-separazione.md`); da collaudare su Windows |
| 23/11 | «Tennis Simulator deve avere un campo diverso, più bello, magari all'aperto e vivace, in spazi generici, magari turchese» (B80) | ONLINE/generico (la fiera non cambia) | fatto, 24.1 (`docs/b80/campo-aperto.md`); l'utente ha approvato le schermate |
| 24/11 | Più campi e ambientazioni per Tennis Simulator: erba, terra rossa, cemento, turchese; solo aspetto; scelta dal menu (B81) | ONLINE/generico (la fiera non cambia) | fatto (2026-11-24.2) |
| 24/11 | Analisi di un sito di tecnica del tennis per realismo, movimenti e fisica della palla (B82) | ENTRAMBE (solo analisi) | fatto (`docs/b82/analisi-tennis-lab.md`) |
| 24/11 | Spin visibile sulla palla (B82.1) e rimbalzo più realistico spegnibile (B82.2), scelte dall'analisi | B82.1 ENTRAMBE; B82.2 ONLINE/generico (scelta dell'utente del 24/11: riga solo in Tennis Simulator, spento di base) | B82.1 fatto (2026-11-24.2); B82.2 fatto (2026-11-24.3) |
| 24/11 | Circa 20 personaggi nuovi inventati (non Lob & Drop), nel codice nello stile di oggi, scelti prima della partita; base pronta per abbigliamento, racchetta e manico personalizzabili in futuro (B83) | ONLINE/generico. La fiera resta com'è: la prossima versione fiera servirà a un altro evento gaming/live e seguirà gli aggiornamenti, ma non tutti | fatto (2026-11-24.3) |
| 24/11 | Proposte di un design rimodernato, ottimizzato e nuovo dell'interfaccia, anche con colori nuovi (B84) | ONLINE/generico (le proposte valgono per Tennis Simulator; la fiera resta com'è finché l'utente non decide) | proposte fatte (`docs/b84/`), in attesa della scelta dell'utente |
| 25/11 | Ripensare la UI/UX (architettura delle informazioni, flussi, gerarchia, priorità, layout), non solo i colori; integrare TasteSkill nel processo (B85) | ONLINE/generico (l'analisi copre le parti comuni; la fiera resta com'è finché l'utente non decide) | analisi fatta (`docs/b85/`), in attesa delle risposte dell'utente |
| 25/11 | Nuovo look dirompente e cartoon, personaggi che non assomiglino in nessun modo al gioco di riferimento; piacciono Arcade pop e Azzurro; ripensare le interfacce per l'evento in fiera e per il gioco a casa (B85) | ENTRAMBI (ogni pacchetto decide la variante evento o casa) | in corso (tre direzioni da scegliere) |
| 25/11 | Personaggi con modelli 3D veri, stile «Cartoon 3D curato», facce non troppo cartoon, personaggi tosti e accattivanti, vari (B85.3) | ENTRAMBI (di base FIERA) | prova fatta (`docs/b85/personaggi-3d/`), in attesa della scelta |
| 25/11 | Personaggi cartoon per un pubblico Gen Z e più piccolo: ragazzini, cultura pop, «aura battle»; niente anziani; i tennisti realistici sono troppo seri (B85.4) | ENTRAMBI (di base FIERA) | 11 personaggi nel gioco dietro `?personaggi3d=` (B85.4), in attesa della scelta |
| 25/11 | Scelta del personaggio 3D in fiera (con il mouse) ed effetti «aura» nei colpi forti (B85.8–B85.9) | FIERA | fatto, versione 2026-11-25.1 pubblicata |
| 25/11 | Redesign del menu del gioco (B85.11): prototipo del «Campo base» nel gioco, due stili | ENTRAMBI | stile scelto: **B · Sticker pop** (26/11); completato e acceso di base (B85.13, `?menu=vecchio` per il menu di prima) |
| 25/11 | Progetto futuro: carte legate ai personaggi, da sbustare per ottenere racchette o oggetti nel gioco | da decidere quando si inizia | in roadmap (`PIANO_LAVORI` §5, CARTE) |
| 28/11 | Super Shot: tre difetti piccoli (livello «Bambini» a fine partita invece di «Lenta», pallino rosso con «Telefono collegato», TU/AVV sul tabellone con Leo e Omar in campo) | ONLINE (Super Shot; la fiera resta identica) | fatto, su GitHub senza versione nuova |
| 28/11 | Super Shot: wireframe nuovo e completamente rinnovato di ogni schermata (metodo «team-ui») e 3 concept di logo e brand identity con Higgsfield | ONLINE (Super Shot) | in corso: concept non piaciuti, la A («Pop Arcade») solo come punto di partenza |
| 28/11 | Dopo l'aggiornamento alla 2026-11-26.1 il verso dei personaggi è sbagliato (girati verso la camera); NATPF Simulator deve restare semplice e legato alla fiera, Lob & Drop sì, il resto della personalizzazione (personaggi ecc.) invariato (B88) | FIERA | verso corretto su GitHub senza versione; inventario delle novità per la scelta dell'utente in `docs/b88/LEGGIMI.md` §6; pubblicazione da decidere |
| 28/11 | Pubblicare la correzione del verso solo per la fiera; Tennis Simulator «Super Shot» trattenuto; personaggi 3D in fiera come oggi (B88) | FIERA (ONLINE trattenuto) | versione 2026-11-28.1 in pubblicazione; canale generico trattenuto (`TENNIS_SIMULATOR_CANALE`) |
| 29/11 | Super Shot: non ancora convinto della posizione del menu; usare MagpUI per curare di nuovo la parte visiva; scelte tutte e quattro le idee (pallina che salta, menu che si apre, luce dell'ora, ingresso in campo) e prototipo nel gioco (B93) | ONLINE (Super Shot; la fiera resta identica) | prototipo con `?menu=premium`, si aspetta il giudizio |
| 29/11 | Installer Windows di Super Shot da installare accanto a NATPF Simulator (nome «Super Shot», menu premium acceso, solo il file) | ONLINE (Super Shot; la fiera resta identica) | consegnato il file, canale ancora trattenuto (`docs/b93/LEGGIMI.md`) |
| 29/11 | Pallina sproporzionata e lancio del servizio staccato dal corpo: proporzioni, palla che parte dalla mano, fluidità, parabola, sincronizzazione (B94) | ONLINE (Super Shot; la fiera resta identica) | fatto, su GitHub senza versione nuova (`docs/b94/LEGGIMI.md`) |
| 29/11 | Versione Cloudflare di Super Shot e istruzioni per un sito nuovo che non tocchi Tennis Simulator | ONLINE (Super Shot) | zip e guida consegnati (`docs/GUIDA_SUPER_SHOT_CLOUDFLARE.md`), si aspetta l'indirizzo |
| 29/11 | Audit completo dell'identità visiva (solo analisi), poi «Si» al blocco 1: personaggi classici che compaiono, nomi, primo fotogramma, testi della fiera, pagina del telefono (B95) | ONLINE (Super Shot; la fiera resta identica) | blocco 1 fatto, su GitHub senza versione nuova (`docs/b95/LEGGIMI.md`) |
| 29/11 | Striscia del menu troppo sensibile al cursore; servizio alternato tra i game; Spogliatoio storto e personaggi fermi; webcam da togliere per il consumatore; sfondi blu e scritte NATPF (B95.6-9) | ONLINE (Super Shot; la fiera resta identica) | B95.6 e B95.7 fatti; webcam e Spogliatoio in corso; sfondi nel blocco 2 dell'audit |
| 29/11 | Revisione UX e navigazione (schermo intero, invito, ingresso dell'amico, lobby, telefono, calibrazione, uscite, telefono che apre il sito) (B96); il gioco nasce per smart TV (app dedicate in futuro) e PC (web ed exe) | ONLINE (Super Shot; la fiera resta identica) | fatto, su GitHub senza versione nuova (`docs/b96/LEGGIMI.md`) |
| 01-02/12 | Nuova UI di Super Shot: dieci direzioni, poi A · Diretta, J · Stadio, I · Studio fino al match; scelte per schermata, base J con I e A dentro; In due qui unito a Sfida un amico; Allenamento Base/Medio/Avanzato; personaggi e oggetti da sbloccare (giocando + monete) | ONLINE (Super Shot; la fiera resta identica) | prototipi su GitHub (`docs/super-shot-ui/`); si aspetta la scelta sugli sblocchi (`docs/super-shot-ui/sblocchi.md`), poi la versione unica |
| 02/12 | Versione unica della UI dentro il gioco vero, stile «Stadio» (B97), con la regola delle fondamenta: solo grafica, moduli del gioco | ONLINE (Super Shot; la fiera resta identica) | in corso: B97.1 fatto (`docs/b97/LEGGIMI.md`) |
| 02/12 | Brand identity di Super Shot rifatta con gli strumenti di design di Claude, partendo dal contesto attuale | ONLINE (Super Shot) | proposta K · Centrale consegnata (`docs/super-shot-ui/brand/LEGGIMI.md`), si aspettano le scelte |
| 03/12 | Revisione per il rilascio consumer in dieci punti dopo la prova della `prova-23` (layout, telefono senza passaggi ridondanti, primo avvio senza rete da «aprire», TV, lingua, scelta dei personaggi, opzioni ereditate dalla fiera, animazioni, identità, fine partita) (B98) | ONLINE (Super Shot; la fiera resta identica) | in corso: B98.1-B98.4 e B98.9 fatti (`docs/b98/LEGGIMI.md`) |
| 03/12 | Schermate dell'impugnatura in 3D vero (come impugnare e come muovere il telefono) e angoli tondi nell'interfaccia (B98.10, B98.6) | ONLINE (Super Shot) | fatto nel gioco e sulla pagina del telefono (B98.12) |
| 03/12 | Tutorial molto più asciutti, testi grandi e sintetici (B98.11) | ONLINE (Super Shot) | fatto nel gioco; testi corti sul telefono da fare |
| 03/12 | «Cima» non si usa più: «punta del telefono», e dove si può si indica (B98.11) | FIERA e ONLINE | fatto in tutti i testi; la fiera lo riceve con la prossima versione |
| 03/12 | Identità unica: via gli sfondi blu e i testi della fiera da Super Shot (intro, telefono, avvisi, rivincita, classifiche) (B98.13) | ONLINE (Super Shot) | primo pezzo fatto; restano foglio del telefono e pagine della vecchia lobby |
| 04/12 | Personaggi del menu animati, non fermi, che guardano la telecamera (B98.8a) | ONLINE (Super Shot) | fatto (solo Stadio), con la racchetta a riposo lungo il fianco (B98.8b) |
| 04/12 | Programma Windows di Super Shot: telefono via internet di base, rete di casa come riserva (B98.15) | ONLINE (Super Shot) | fatto; da provare su Windows con il sito pubblicato |
| 04/12 | «Rimbalzo realistico» resta, spento di base; via «Dimentica pallonetto e palla corta imparati» (B98.16) | ONLINE (Super Shot) | fatto |
| 04/12 | Opzioni dei gesti sul telefono con nomi semplici (B98.17) | ONLINE (Super Shot) | fatto |
| 04/12 | Doppio contro il computer: resta com'è | ONLINE (Super Shot) | deciso, nessun cambio |
| 04/12 | Doppio: «Tu» sul tabellone al posto di «Tu + compagno» (B98.18) | ONLINE (Super Shot) | fatto |
| 04/12 | Via il saltello in attesa (split-step) (B98.19) | ONLINE (Super Shot) | fatto |
| 04/12 | Lancio del servizio più alto, colpo in discesa (B98.20) | ONLINE (Super Shot) | fatto; da provare con il telefono vero |
| 04/12 | «Retro» del telefono al posto di «dorso» nei testi lunghi (B98.21) | FIERA e ONLINE | fatto; la fiera lo riceve con la prossima versione |
| 04/12 | Versione TV: solo l'app sul telefono + mirroring, la TV diventa gioco e menu, il telefono racchetta e telecomando (Android prima) | ONLINE (Super Shot) | in corso: TV.1 lato web fatto (`docs/b98/tv.md` §6) |

## 4. Domande per l'utente (prima di separare il codice)

1. «FITP Simulator» online è lo zip Cloudflare di oggi con un altro marchio, o un prodotto diverso (altro repository,
   altro indirizzo, altre funzioni)?
2. Online vanno spente tutte le funzioni dello stand (§1, righe «Stand»)? Il telefono bloccato in partita (B51) online sì o no?
3. Il marchio: cosa cambia esattamente (nome, logo, colori, voce, testi), e chi fornisce i file?
4. Le richieste di oggi in poi: confermi «di base FIERA» salvo indicazione?

### 4.1 Risposte dell'utente (18/11/2026)

Parole dell'utente: «le mascotte nella versione web non servono, lasciamole solo nel programma Windows della fiera. Lob e
Drop a fine fiera non ci saranno più, quindi a fine fiera tornerà un prodotto online o comunque un installer Windows senza
Lob e Drop, e si tornerà ai Classici. FITP Simulator diventa una sorta di white label, brandizzabile a seconda degli
eventi da usare, e FITP Simulator tornerà sul campo esports FITP».

- **Subito (B70, versione 2026-11-18.3):** mascotte 3D che ballano nella card **solo nel programma Windows** della fiera
  (nel web spente salvo `?mascotte3d=1`).
- **Lob e Drop sono del solo evento** (fiera di Torino): finito l'evento, il prodotto (online o installer Windows) torna ai
  personaggi **Classici**, senza Lob e Drop né il marchio dell'evento.
- **FITP Simulator = prodotto white label**: marchio, personaggi/mascotte e testi dell'evento si cambiano per ogni evento
  (pacchetto di marchio); di base i Classici e il marchio FITP. FITP Simulator torna sul **campo esports della FITP**.
- Da chiarire quando si farà la separazione: cosa contiene esattamente un «pacchetto di marchio» (nome, logo, colori,
  mascotte, sfondi dell'arena, testi, voce) e chi fornisce i file; funzioni dello stand online sì/no (domanda 2 sopra).


### 4.2 Risposte dell'utente (25/11/2026, B85)

Domande della diagnosi B85 (`docs/b85/diagnosi.md` §5.4), tutte con la risposta consigliata:
- **Per chi è Tennis Simulator:** per tutti e due, casa ed eventi; ogni pacchetto decide. A casa il gioco ricorda chi
  gioca e comanda il telefono; all'evento conduce l'operatore e ogni partita è una persona nuova.
- **Regole dello stand a casa:** no. A casa il gioco ricorda persona e telefono, la prova si fa una volta, la rivincita
  riparte subito, chi batte si sorteggia.
- **Chi comanda a casa:** il telefono. «Sono pronto» avvia; pausa, ripresa e rivincita anche dal telefono; il mouse resta
  un'alternativa; il telefono non si blocca in partita.
- **Scelte:** prima di entrare in campo, in una pagina con le ultime scelte già segnate; poi in campo una volta sola
  (tutorial la prima volta, prova, partita di fila).
La fiera resta com'è: queste regole diventano voci del pacchetto dell'edizione, accese nel generico.