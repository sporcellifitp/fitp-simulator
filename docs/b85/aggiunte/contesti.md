# Per chi è Tennis Simulator · contesti d'uso, decisioni dell'utente, volto del prodotto

B85 · 25/11/2026 · sola lettura sul repository (`natpf-simulator`, `d483f8b`). Compito aggiuntivo chiesto dal critico.
La diagnosi (`b85/diagnosi.md` §1 punto 1, D2, D3) dà per certo che online giochi «quasi sempre la stessa persona, a
casa, da sola». Qui controllo se è vero, per quali contesti vale ogni D, e quali decisioni dell'utente lo legano.
Dettagli, prove dal vivo e problemi nuovi (X3.1-X3.8): `b85/analisi/extra-3.md`. Schermate: `b85/analisi/img/extra-3/`.

**Visto** = misurato nel gioco vivo (vite su 127.0.0.1:3902, stessa copia, edizione generica e `?edizione=torino-2026`,
1280×720). **Dedotto** = letto nei documenti o nel codice. Nessun dato su persone vere online (`analisi/extra-2.md` X2.1).

---

## 1. In breve

1. **Nessun documento dice che online gioca «la stessa persona, a casa, da sola».** L'ipotesi compare in 5 analisi su 6
   e nella diagnosi, sempre senza fonte. Nei documenti del repository «a casa» compare due volte: nel testo di un'opzione
   scritto da un agente (`docs/b79/piano-separazione.md:181`) e in un documento del 19/10 che racconta come il gioco,
   «pensato per un solo giocatore a casa», fu cambiato per gli eventi (`docs/NATPF_EVENTI_E_BACKLOG.md:22`).
2. **L'unico uso che l'utente nomina per FITP Simulator è l'evento**: «white label, brandizzabile a seconda degli eventi
   da usare», «tornerà sul campo esports FITP» (18/11) e «la prossima versione fiera servirà a un altro evento» (24/11).
   La casa è plausibile (web, TURN, sfida tra due computer nella mappa del §1), non dimostrata.
3. **Un pacchetto evento cambia solo marchio, personaggi, arena e stand.** Menu, Pronto e fine partita sono gli stessi in
   ogni edizione (visto: tolto il marchio, nel menu le stesse 18 scritte nello stesso ordine; nella fine partita le stesse
   34 scritte, cambiano solo i numeri). Quindi il generico non è «il prodotto di casa»: è la base di ogni evento.
4. **Matrice**: 14 D su 28 valgono in tutti i contesti noti. **10 D cambiano segno tra casa ed evento** (D1, D2, D3, D4,
   D6, D11, D12, D17, D19, D22): a casa sono difetti, all'evento sono scelte giuste. Questi vanno decisi **per
   edizione**, con voci nuove nel pacchetto, non cambiati per tutti.
5. **Decisioni**: 33 decisioni dell'utente toccano i D. 21 sono nate prima del 16/11, quando il registro dei prodotti non
   esisteva e il contesto era lo stand. 17 vanno riconfermate per l'online. Tre regole che pesano online non sono parole
   dell'utente ma estensioni degli agenti: la scelta del livello dopo «Rivincita» (l'utente aveva scritto «in modalità
   evento quindi fiera»), «a ogni partita si riparte da capo» (l'utente: «la farò una volta e poi farò giocare tante
   persone diverse») e il «Gioca» del computer accanto a «Sono pronto».
6. **Copri il marchio** fallisce nel menu (è il menu della fiera) e nella fine partita (la card è la stessa). Passa a metà
   in Pronto, grazie a campi e personaggi del generico. **L'unico tratto che nessun pacchetto può cambiare è il
   telefono-racchetta**, ed è la cosa più piccola delle tre schermate (14 px nel menu, una pillola in Pronto, niente
   nella fine partita).
7. **Direzioni**: A si può fare senza chiedere (come prototipo nel generico, dietro una voce dell'edizione). B in parte
   (comandi dal telefono, «Sono pronto» unico avvio; non il blocco del telefono). C no: va contro le scelte del 24/11 e
   contro due questioni aperte.

---

## 2. Che cosa dicono i documenti sui contesti

| Contesto | Che cosa c'è nei documenti | Che cosa manca | Stato |
|---|---|---|---|
| **C1 · Casa, da solo** | Colonna ONLINE «web», telefono «via internet (TURN)» (`PRODOTTI_FIERA_E_ONLINE.md:17`, `:20`); «ha vita propria online» (16/11, `:3-5`); opzione 4a del B79 scelta dall'utente, con il testo dell'agente «chi gioca a casa non le vede» (`b79/piano-separazione.md:181`); B83 «personalizzare l'abbigliamento (in futuro)» (`PRODOTTI:82`), utile a chi torna (dedotto) | Nessun dato: il registro è spento nel generico (`edizioni/generico.js:27`). **Il generico per il browser non è pubblicato**: lo zip web si costruisce in fiera (`PIANO_LAVORI.md:408`), «niente zip web generico» (`TRACCIA_PASSI.md:399-401`). Il generico esiste come installer Windows (dal 23/11) | plausibile, non dimostrato |
| **C2 · Casa, in due** | Stesso schermo sì in tutti e due i prodotti (`PRODOTTI:19`). In fiera è il modo più giocato quando i telefoni sono già pronti: 36,8 % a Torino, 89,8 % il 18-19/11 (`aggiunte/dati-veri.md` N1) | A casa servono due telefoni e due QR: nessun dato | plausibile |
| **C3 · Amico a distanza** | «Sfida un amico tra due computer (P2P via internet)» ONLINE sì (`PRODOTTI:31`), TURN (`:32`). Il 23/10 l'utente l'ha provata: «la lobby 1v1 online va resa più semplice e immediata» (`dati-veri.md` U3). Il 04/11: «niente 1v1 tra due PC… agli eventi… non si sviluppa oltre» (`PROJECT_MEMORY.md:288-291`) | Se online vada sviluppata: mai chiesto dopo il 04/11 | previsto, fermo |
| **C4 · Evento con operatore** | 18/11: «FITP Simulator diventa una sorta di white label, brandizzabile a seconda degli eventi da usare» (`PRODOTTI:96-99`). 23/11: funzioni dello stand «nascoste, riattivabili» con un pacchetto (`b79/piano-separazione.md:3-8`). 24/11: «la prossima versione fiera servirà a un altro evento gaming/live e seguirà gli aggiornamenti, ma non tutti» (`PRODOTTI:82`). 04/11: PC noleggiato, ledwall, telefoni dello staff, «stesso schermo, allenamento, minigiochi, al massimo 1v1 contro la CPU» (`PROJECT_MEMORY.md:288-291`) | Che cosa contiene un «pacchetto di marchio» (`PRODOTTI:107-108`) | **dichiarato dall'utente** |
| **C5 · Campo esports FITP** | Una frase sola: «FITP Simulator tornerà sul campo esports FITP» (18/11, `PRODOTTI:99`, ripresa in `:106` e `TRACCIA_PASSI.md:88`). Il 23/11 l'utente sceglie il nome «Tennis Simulator» (2a, non «FITP Simulator») e l'arena senza marchio FITP (3a: «il logo Esports FITP solo nei pacchetti evento che lo chiedono»): quindi FITP sarebbe un pacchetto sopra il generico (dedotto) | Che cosa vuol dire «campo»: un luogo con postazioni e giocatori che tornano, o l'ambito esports della FITP? Nessun altro documento | dichiarato, significato non chiaro |

Due cose da sapere per leggere il resto:

- **Il «white label» del 18/10 non è quello del 18/11.** Il 18/10 voleva dire «il gioco non deve sembrare il tennis
  arcade da cui deriva il motore» (`NATPF_TENNIS_MVP.md:132-134`). Il 18/11 vuol dire «marchio che cambia a ogni evento».
- **Prima del 16/11 ogni richiesta era per un prodotto solo**, e dal 19/10 lo scenario di riferimento era «stand in fiera o
  evento pubblico, schermo grande, coda di persone» (`NATPF_EVENTI_E_BACKLOG.md:8-9`). Dal 16/11 vale «di base FIERA»
  (`PRODOTTI:11-12`). Sette righe del registro dicono «FIERA (vale anche online)» o «(vale anche nel web)»: le ha scritte
  l'agente, non l'utente (`PRODOTTI:45`, `:55`, `:58`, `:66`, `:68`, `:69`, `:70`).

---

## 3. Matrice D × contesto

**vale** = il problema c'è in quel contesto · **non vale** = non c'è, o lì è la scelta giusta · **non si sa** = mancano
fatti. C1 casa da solo · C2 casa in due · C3 amico a distanza · C4 evento con operatore (pacchetto con lo stand acceso) ·
C5 campo esports FITP. «Prodotto» = etichetta della diagnosi.

| D | Prodotto | C1 | C2 | C3 | C4 | C5 | Perché (C4 e casi al limite) |
|---|---|---|---|---|---|---|---|
| D1 · 9 stati, due volte in campo prima di scegliere | ONLINE | vale | vale | vale | non vale | non si sa | All'evento la pagina della fiera fa 1-2 clic e 2 tocchi (`tocchi-fiera.log`). C2: 11 azioni e scelte mai offerte (D7) |
| D2 · non ricorda chi gioca | ONLINE | vale | vale | vale | **non vale** | non si sa | All'evento «a ogni partita da capo» è giusto: persone diverse (B28). C3: alla ricarica |
| D3 · il telefono non comanda | ONLINE | vale | vale | vale | **non vale** | non si sa | All'evento conduce l'operatore con il mouse (B27, B41). Il doppio avvio però c'è anche lì (`natpf_ready_go.js:10`) |
| D4 · Pronto risponde a cinque domande | ONLINE | vale | non vale | vale | non vale | non si sa | C2: Pronto si salta. C4: pagina della fiera |
| D5 · impostazioni senza casa | ENTRAMBI | vale | vale | vale | vale | vale | |
| D6 · senza telefono non si gioca | ONLINE | vale | vale | vale | non vale | non si sa | C4: telefoni dello stand. C5: forse postazioni attrezzate (anche il grip HW1, `TRACCIA_PASSI.md:64-70`) |
| D7 · partite in due incomplete | ONLINE | non vale | vale | vale | non vale | non si sa | C4: pagina della fiera per due; niente sfida in rete agli eventi (04/11) |
| D8 · Indietro e fuoco | ENTRAMBI | vale | vale | vale | vale | vale | C4: telecomando dello staff (B27) |
| D9 · collegamento, stato in 4 modi | ENTRAMBI | vale | vale | vale | vale | vale | C4: riquadro e pannello a 5 tappe alla caduta |
| D10 · si spiega prima, guida con l'arena di Torino | ENTRAMBI | vale | vale | vale | vale | vale | C4: in un evento diverso da Torino le clip mostrano i marchi di un altro evento |
| D11 · dopo la partita «e adesso?» | ONLINE | vale | vale | non vale | non vale | non si sa | C3: rivincita immediata. C4: «Prossimo giocatore» e livello dopo «Rivincita» sono la richiesta del 14/11. Due pulsanti pieni in tutti (D14, D15) |
| D12 · menu vetrina | ONLINE | vale | vale | vale | non vale | non si sa | Resta vero solo «niente stato né Continua». C4: il marchio grande è voluto (28/10) |
| D13 · pagine in px per 60 cm | ENTRAMBI | vale | vale | vale | vale | non si sa | C4: ledwall a 2-4 m. C5: monitor o schermo grande? |
| D14 · nessun telaio | ENTRAMBI | vale | vale | vale | vale | vale | |
| D15 · nessun catalogo | ENTRAMBI | vale | vale | vale | vale | vale | |
| D16 · livello per età, tre vocabolari | ENTRAMBI | vale | vale | non vale | vale | non si sa | C3: le tessere non ci sono (`natpf_who.js:10`). C4: «Livello Evento» anche in fiera (`torino-2026-fine.jpg`) |
| D17 · stand dentro l'online | ONLINE | vale | vale | vale | **non vale** | non si sa | C4: Ledwall, Puntatore, Calibra lo schermo, classifica di oggi servono |
| D18 · feedback in partita | ENTRAMBI | vale | vale | vale | vale | vale | Dati veri della fiera (`dati-veri.md` §3) |
| D19 · l'avversario non serve mai | ONLINE | vale | vale | non vale | non vale | non si sa | C2: con «Sempre lo stesso» uno dei due non serve mai. C3: alternata. C4: chiesta il 14/11. C5: in una gara servirebbe alternata |
| D20 · pausa | ENTRAMBI | vale | vale | vale | vale | vale | |
| D21 · telefono coperto, vibrazione | ENTRAMBI | vale | vale | vale | vale | vale | |
| D22 · ingresso con il QR | ONLINE | vale | vale | vale | non vale | non si sa | C4: telefoni dello stand, nessun QR |
| D23 · pagina del telefono | ENTRAMBI | vale | vale | vale | vale | vale | |
| D24 · molte parole | ENTRAMBI | vale | vale | vale | vale | vale | |
| D25 · fuoco, contrasto, titoli | ENTRAMBI | vale | vale | vale | vale | vale | |
| D26 · nessuna accessibilità | ONLINE | vale | vale | vale | non si sa | non si sa | C4: l'operatore regola per il visitatore? Mai chiesto |
| D27 · risorse avviate prima | ENTRAMBI | vale | vale | vale | vale | non si sa | |
| D28 · solo fiera | FIERA | non vale | non vale | non vale | vale | non si sa | |

**Conti.** In tutti e quattro i contesti noti (C1-C4) valgono 14 D: D5, D8, D9, D10, D13, D14, D15, D18, D20, D21, D23,
D24, D25, D27. Cambiano segno tra casa ed evento 10 D: D1, D2, D3, D4, D6, D11, D12, D17, D19, D22. Restano D7 (solo in
due), D16 (non nella sfida in rete), D26 (evento non si sa), D28 (solo evento). Per C5 non si sa niente in 16 D su 28.

**Che cosa cambia per la riprogettazione.** I 14 D comuni si correggono una volta per tutte le edizioni (rispettando «la
fiera resta com'è» del 25/11). I 10 D che cambiano segno non si correggono «per l'online»: servono **voci nuove nel
pacchetto dell'edizione**, accanto a `stand` (`edizioni/generico.js`), per esempio: chi gioca (si ricorda · nuovo a ogni
partita), scambi di prova (la prima volta · a ogni partita), chi conduce (telefono · operatore), rivincita (subito · con
la scelta), battuta (alternata · sempre lo stesso), parole (casa · evento). Oggi l'edizione ha un solo interruttore,
`stand`, per sette funzioni insieme.

---

## 4. Decisioni dell'utente che toccano i D

«Prima del 16/11» = il registro dei prodotti non c'era: la richiesta valeva per il prodotto unico, usato allo stand.
**Riconfermare** = sì se oggi vale anche online e cambiarla vuol dire chiedere; no se vale ovunque senza danno, oppure se
l'utente l'ha detta per la fiera (allora nel generico non lo lega).

| # | Data | Parole dell'utente (o sintesi, quando le parole non ci sono) | Contesto in cui nasce | D che blocca | Riconfermare per l'online? | Fonte |
|---|---|---|---|---|---|---|
| 1 | 17/10 | Menu «lobby in stile console», scelta «fra tre proposte (A Broadcast TV, B Lobby console, C Editoriale FITP)» (sintesi) | prima dei prodotti; il 19/10 lo scenario è già lo stand | D12, D14 | **sì**: era una scelta di aspetto tra tre menu, la direzione A cambia la pagina | `NATPF_TENNIS_MVP.md:121-124` (trovata dalla verifica, `contesta-3`) |
| 2 | 28/10 sera | «Gioca ancora» riapre la pagina «Partita» per scegliere di nuovo livello, formato e lunghezza: «prima ripartiva subito la stessa partita» (sintesi del codice) | prodotto unico, già per gli eventi | D11 | **sì**: a casa la rivincita in un tocco va contro | `natpf_ui.js:193-195`; `archivio/WORK_PROGRESS_fino_al_2026-11-04.md:374` (verifica `contesta-3`) |
| 3 | 28/10 | Niente clip video generate dei gesti: animazione 3D e foto (sintesi) | prodotto unico | D10 | no: vale ovunque | `CLAUDE.md`; `PROJECT_MEMORY.md:326-333` |
| 4 | 28/10 | Intro: «il solo titolo grande è "NATPF Simulator"», i partner «sempre una riga piccola» (sintesi) | marchio dell'evento | D12, X3.3 | **sì**: nel white label va deciso se il titolo grande è l'evento o il gioco | `PROJECT_MEMORY.md:345-348` |
| 5 | 30/10 | «testi a caso, rendili più grandi e intuitivi, una modale che scorre card per card» | prodotto unico | D10 | no per la forma a schede; sì solo se la direzione C toglie la guida dal percorso | `natpf_onboarding.js:1-2` (verifica `contesta-3`) |
| 6 | 04/11 | «Niente 1v1 tra due PC né multiplayer agli eventi: la sfida tra due computer resta com'è ma non si sviluppa oltre» | eventi | D7 | **sì**: nella mappa la sfida è una funzione dell'online (`PRODOTTI:31`) | `PROJECT_MEMORY.md:288-291` |
| 7 | 04/11 | Tutorial: «Tutto chiaro, ho capito» sul telefono, «una volta per sessione e per giocatore» (sintesi) | eventi | D2, D10 | **sì**: a casa «sessione» vuol dire «a ogni ricarica» | `PROJECT_MEMORY.md:296-299` |
| 8 | 08/11 sera | Tutorial corto (5 schede); riscaldamento facoltativo; con la webcam subito la partita (risposte a scelta del B15) | stand | D1, D6, D10 | tutorial corto no (accorcia); webcam senza lezione **sì** | `PROJECT_MEMORY.md:218-227` (verifica `contesta-3`) |
| 9 | 09/11 | Presa a racchetta: schermo verso lo schermo di gioco (sintesi) | gesti | D21 | no: riconoscimento, vincolo per tutti | diagnosi §5.1 |
| 10 | 10/11 | «Nuovo giocatore»: «sì» | stand: il visitatore dopo ereditava nome e calibrazione | D11 | **sì**: a casa non c'è un «prossimo» | `natpf_new_player.js:1-3` (verifica `contesta-3`) |
| 11 | 12/11 | «Se ho tanta gente, la calibrazione ogni volta me la rallenta. La farò una volta e poi farò giocare tante persone diverse… Per me la calibrazione deve avvenire direttamente giocando: si parte con qualche scambio… e poi dopo circa 10-15 secondi di scambi, parte il match vero» | stand delle Nitto ATP Finals | D1, D2, D11 | **sì**. Nota: «a ogni partita si riparte da capo» l'hanno scritto gli agenti per le «tante persone diverse» (`PROJECT_MEMORY.md:167-170`). Per una persona sola le parole dell'utente dicono «la farò una volta». E dicono che gli scambi sono l'inizio della partita, non una tappa del menu | `docs/b28/calibrazione-giocando.md:3-8` |
| 12 | 12/11 | «Chi gioca: Bambino · Ragazzo · Adulto»: «il gioco non può riconoscere un bambino, quindi lo chiede» (idea dell'utente) | stand: l'operatore vede chi gioca | D16 | **sì** | `natpf_who.js:1-4` |
| 13 | 12/11 | «Non voglio che nessuno abbia un vantaggio di punti, anzi voglio solo che il vantaggio si traduca nel gameplay» | stesso schermo | D16 | no: principio valido ovunque | `PROJECT_MEMORY.md:807-811` |
| 14 | 13/11 | Collaudo: dopo gli scambi la partita partiva «senza poter scegliere niente» (parole del documento) → pagina «Pronto» dopo gli scambi | collaudo del programma Windows | D1, D4 | no: la richiesta è «poter scegliere»; scegliere prima del campo (direzione A) la rispetta | `docs/b35/collaudo-13-11.md:18` |
| 15 | 13/11 | «Le statistiche alla fine del match sono troppe e poco comprensibili: forme tondeggianti e statistiche di cui uno può essere fiero (cose positive)» → «mai numeri negativi… niente "cosa migliorare"» | collaudo | D11 | no: un consiglio scritto in positivo c'è già nella card («Prossimo trofeo… colpisci quando l'anello diventa verde»); quello calcolato si può mostrare così | `docs/b35/collaudo-13-11.md:19`, `:125-129`; `dati-veri.md` U12 (verifica `contesta-3`) |
| 16 | 13/11 | Card della tavola: «va bene così», con i personaggi animati | stand | D11, X3.6 | **sì** per «MVP della partita», «classifica di oggi», «Livello Evento» fuori dalla fiera | `PROJECT_MEMORY.md:936-939`; `natpf_end_card.js:1` (verifica `contesta-3`) |
| 17 | 13/11 | «durante l'evento fiera i telefoni sono sempre gli stessi, quindi è inutile ogni volta collegare il telefono, scansionare un QR code e fare la calibrazione» | fiera | D2, D22 | no: è della fiera. La stessa logica vale per chi a casa usa sempre lo stesso telefono (domanda Q3) | `docs/coda/B41-modalita-fiera-parte-1.md:3` |
| 18 | 13/11 | «l'utente deve toccare sullo smartphone "Sono pronto"… e quando entrambi sono pronti la partita parte da sola, senza che uno clicchi su Gioca» | fiera; esteso «anche fuori dalla modalità fiera» dal coordinatore | D3 | no: le parole vanno già verso «il telefono avvia». Il «Gioca» del computer «resta per lo staff» è una scelta del coordinatore | `coda/B41-modalita-fiera-parte-1.md:3`; `natpf_ready_go.js:1-3`, `:10` |
| 19 | 13/11 | In fiera contro la CPU «batte sempre il visitatore»; visitatori numerati (decisioni a scelta) | fiera | D19 | no: detta per la fiera | `PROJECT_MEMORY.md:921-923` |
| 20 | 14/11 | «in modalità evento quindi fiera, dopo "rivincita", devo poter impostare i livelli di difficoltà… ha più senso lasciare la battuta ad un solo giocatore piuttosto che alternata perché la gente non lo capisce» | fiera, dopo la prova della 14.1 | D11, D19 | livello dopo «Rivincita»: **no**, l'utente l'ha detto per la fiera e il codice lo applica a ogni edizione. Battuta: **sì** («la gente» sono i visitatori, ma non c'è scritto «fiera») | `coda/B41-parte-2-richieste-14-11.md:3-6`; `natpf_rematch.js:1-3`; `natpf_battuta.js:19` |
| 21 | 14/11 | «Gioca come Ospite»: senza nome fuori classifica (sintesi) | stand | D17 | no | `PROJECT_MEMORY.md:1125-1127` |
| 22 | 16/11 | Due prodotti; ogni richiesta «di base FIERA» | — | tutti | no (regola di lavoro) | `PRODOTTI:3-13` |
| 23 | 16/11 | Nome dal telefono prima di «Sono pronto» (FIERA; «vale anche online» scritto dall'agente) | fiera | D3, D5 | **sì**: a casa il nome si può ricordare | `PRODOTTI:45`; `PROJECT_MEMORY.md:1553-1556` |
| 24 | 16/11 | Conto «Allenati un po'!» prima degli scambi (FIERA; «vale anche online» dell'agente) | fiera | D1 | **sì** | `PRODOTTI:55` |
| 25 | 17/11 | Sì a «Fascia una volta sola», «Livello CPU senza doppioni», «Impostazioni doppie»; no alla mano in due posti | ENTRAMBE | D5, D7 | mano: **sì** (7 posti, D5). Fascia: no. La proposta approvata la spostava in «Pronto»; è rimasta in «Collega» per scelta dell'agente (`docs/b64/ridondanze.md:14-20`), quindi spostarla non va contro l'utente | `docs/b64/ridondanze.md:3-4` (verifica `contesta-2`) |
| 26 | 18/11 | «le mascotte nella versione web non servono… FITP Simulator diventa una sorta di white label, brandizzabile a seconda degli eventi da usare, e FITP Simulator tornerà sul campo esports FITP» | prodotti | D12, D17, i 10 D che cambiano segno | **sì**: non dice per chi è la base (domanda 1 del §4 aperta) | `PRODOTTI:96-106` |
| 27 | 19/11 | «calibrazione giocando (importantissima)» | fiera | D1, D2 | no: vale ovunque; vincolo per la direzione C | `PRODOTTI:67` |
| 28 | 19/11 | Lingua IT/EN dall'app del telefono; «Avversario» al posto di «CPU»; «Al servizio» che lampeggia | fiera («vale anche nel web» dell'agente) | D5, D24 | lingua del computer: **sì** («menu, staff e toast restano in italiano» è una scelta dell'agente) | `PRODOTTI:68-70` |
| 29 | 23/11 | Un codice, due modalità; stand «nascoste, riattivabili»; 1a, 2a «Tennis Simulator», 3a arena con il nome del gioco, 4a «valori fissi, niente da scegliere»; «Pubblica ora» l'installer generico | prodotti | D2, D17, D19 | 4a: **sì**: fissa nel generico le regole della fiera (battuta «Sempre lo stesso», scambi a ogni partita) | `b79/piano-separazione.md:3-8`, `:175-182`, `:246-249`; `TRACCIA_PASSI.md:393` |
| 30 | 23/11 | «Tennis Simulator deve avere un campo diverso, più bello, magari all'aperto e vivace, in spazi generici, magari turchese» | generico | X3.4, X3.5 (volto) | no: è il volto del generico, va usato | `PRODOTTI:78` |
| 31 | 24/11 | Campi e circa 20 personaggi scelti «dal menu prima della partita», si ricordano; «la prossima versione fiera servirà a un altro evento gaming/live e seguirà gli aggiornamenti, ma non tutti» | generico | D4; direzione C | no: è recente e per il generico. La direzione C («scegli dopo») va contro | `PRODOTTI:79`, `:82`; `TRACCIA_PASSI.md:422-426`, `:447-452` |
| 32 | 24/11 | Rimbalzo realistico: «Spento, solo Tennis Sim.» | generico | D5 | no | `PRODOTTI:81` |
| 33 | 25/11 | Ripensare la UI/UX dell'ONLINE; la fiera resta com'è finché l'utente non decide | generico | tutti | no | `PRODOTTI:84` |

**Ancora aperte** (non decise): telefono bloccato in partita online (`PRODOTTI:22`, §4 domanda 2; codice acceso,
`natpf_kiosk.js:106`); «Chi gioca» salvato (`PROJECT_MEMORY.md:1188`); domanda 1 del §4 («FITP Simulator» = zip di oggi
con un altro marchio, o prodotto diverso?); contenuto del pacchetto di marchio (`PRODOTTI:107-108`).

**Conti.** 33 decisioni. 21 prima del 16/11. Da riconfermare: 17 (righe 1, 2, 4, 6, 7, 8 per la webcam, 10, 11, 12, 16,
20 per la battuta, 23, 24, 25 per la mano, 26, 28 per la lingua, 29 per la 4a). Le verifiche avevano trovato sette
decisioni che la diagnosi non cita (righe 1, 2, 5, 8 per il tutorial corto, 10, 15, 16) e la fascia lasciata in «Collega» dall'agente (riga 25):
qui ci sono tutte.

---

## 5. Due prove TasteSkill mai fatte: «copri il marchio» e «volto del prodotto»

Lente: `taste/regole-gioco.md` §1.7 e §2 domanda 3. Schermate del generico a 1280×720, rifatte dal vivo nello stesso stato
delle analisi (stessa copia, stesso sorteggio), più le stesse della fiera per il confronto. In un white label il marchio
cambia a ogni evento: se il volto è il marchio, ogni evento lo cancella.

| Schermata | Copri il marchio | Volto: tratto del prodotto e elemento solo nostro (dove) | Esito |
|---|---|---|---|
| Menu | Coperti «Tennis Simulator» e la riga dei partner, il menu del generico e quello della fiera sono uguali: le stesse 18 scritte, nello stesso ordine. Restano Gioca, Allenamento, Minigiochi, Classifica, Opzioni: le voci di un gioco sportivo qualsiasi | Il marchio occupa il 3,5 % dello schermo, con il titolo da 107,5 px (7,7 volte la scritta sul telefono). Il telefono-racchetta: la scritta «Tennis 3D · il telefono è la racchetta» a 14 px (9ª taglia su 10, 0,6 %) e un'icona di 40×40 px (0,17 %). Campo turchese e personaggio scelto: solo sfocati sotto il velo | **non passa** |
| Pronto | Coperto il marchio (0,5 %), restano le righe «Campo» (4 anteprime) e «Personaggio» (nastro di 20): solo del generico. Si capisce che è un gioco di tennis con personaggi suoi | Elementi solo nostri 8,4 % dello schermo: campi 3,4 %, nastro 3,4 %, «Tu VS Avversario» 1,6 %. Sono le scritte più piccole della pagina: nomi a 12,8 px, «Tu» e «Avversario» a 10,9 px (le due taglie più piccole su 17). Il telefono: solo la pillola «Telefono: telefono scollegato» (15,1 px) | **passa a metà** |
| Fine partita | Il marchio non c'è (0 %) in nessuna edizione. Le 34 scritte sono le stesse nelle due edizioni; cambiano solo i numeri della partita (e quindi l'ordine di due trofei) e il ritratto | Il ritratto del personaggio (274×343 px, 10,2 %) è il volto più grande delle tre schermate, ma su un fondo verde «del livello» (`natpf_end_card.js:20`), non sul campo scelto. Il rivale non c'è. Il telefono: solo «km/h, il tuo colpo più forte». Parole dell'evento: «Livello Evento» due volte, «MVP della partita», «1° posto nella classifica di oggi» | **non passa** |

**Che cosa resta a ogni evento.** Nel pacchetto ci sono anche `personaggi` e `arena` (Torino: Lob & Drop e palazzetto). Del
telefono il pacchetto cambia solo tre nomi (`testi.telefono`, `racchetta`, `tesseraTelefono`). Quindi **l'unico tratto
che nessun evento può togliere è il telefono-racchetta** (il gesto, la presa, la pagina del telefono). Oggi è la cosa più
piccola delle tre schermate. Il posto del marchio invece regge un nome lungo (visto: «Campionato / Esports Regionale» su
due righe, senza sovrapposizioni, `img/extra-3/generico-menu-marchio-lungo.jpg`).

---

## 6. Etichette e gravità nuove

| D | Prima | Dopo | Perché |
|---|---|---|---|
| **D2** · non ricorda chi gioca | Architettura · alta · ONLINE | **CASA (C1-C3), da decidere per edizione · media**; torna alta se l'utente risponde «casa» a Q1 | Matrice: vale a casa, all'evento è l'opposto (riga 11: «tante persone diverse»). Nessun dato su quanto pesa la casa. La correzione è una voce del pacchetto (chi gioca: si ricorda · nuovo), non un cambio per tutti |
| **D3** · il telefono non comanda | Architettura · alta · ONLINE | **CASA (C1-C3) · media**; alta se Q1 = casa. La parte «due avvii» è **ENTRAMBI** | All'evento conduce l'operatore (B27, B41). Il doppio avvio c'è anche in fiera: «"Gioca" sul computer resta per lo staff» (`natpf_ready_go.js:10`), scelta del coordinatore e non dell'utente (riga 18) |
| **D11** · dopo la partita | Priorità · alta · ONLINE | **ENTRAMBI · media** (resta CASA solo la rivincita lenta) | La card è identica nelle due edizioni (`img/extra-3/foglio-copri-marchio.jpg`). Due pulsanti pieni anche in fiera: alla riga y=612 rosa 294 px e giallo 158 px (`analisi/img/flussi/fiera-05-pc-fiera-fine-partita.jpg`); nel generico 263 e 226 px (DOM). Il consiglio nascosto viene da «mai numeri negativi» (riga 15), la scelta dopo «Gioca ancora» dal 28/10 (riga 2), la card è approvata (riga 16): metà dei punti sono decisioni, non sviste |
| **D12** · menu vetrina | Priorità · media · ONLINE | **ENTRAMBI · bassa**; il resto va in D2 (stato e «Continua») e in X3.3 (volto) | La verifica `contesta-3` ha smentito quasi tutto: «Gioca» vince per area e contrasto, le voci hanno tre pesi, il menu l'ha scelto l'utente il 17/10. Il menu è uguale nelle due edizioni: non è un difetto «online». Il difetto vero è la mancanza di volto (X3.3, media) |
| **D17** · stand dentro l'online | Coerenza · media · ONLINE | **ENTRAMBI (white label) · alta** | Il pacchetto ha un solo interruttore `stand` per sette funzioni; righe come Ledwall, Puntatore, Calibra lo schermo e la diagnostica stanno fuori. A casa mostra ciò che non deve esserci; a un evento non lascia scegliere ciò che serve (il ledwall c'è a ogni evento: 04/11). Ogni pacchetto nuovo ne ha bisogno: è la condizione per decidere per edizione i 10 D che cambiano segno |

---

## 7. Direzioni: che cosa si fa senza chiedere

| Direzione | Senza chiedere | Da chiedere | Perché |
|---|---|---|---|
| **A · Campo base** (una pagina sola) | **Sì**, come prototipo nel generico e dietro una voce dell'edizione (la fiera e i pacchetti non lo vedono finché l'utente non decide) | Il menu «in stile console» (riga 1), solo al momento di unirlo | Le parole dell'utente vanno in questa direzione: «poter scegliere» (riga 14), «si parte con qualche scambio… poi parte il match vero» (riga 11: gli scambi sono l'inizio della partita), campi e personaggi «prima della partita» (riga 31). Riusa la pagina della fiera (B41.5), già approvata |
| **B · Il telefono conduce** | **In parte**: pausa, ripresa e rivincita anche dal telefono; «Sono pronto» unico avvio nelle edizioni senza stand (togliere il «Gioca per lo staff»); vibrazione progettata. Le parole del 13/11 (riga 18) chiedono già che parta dal telefono | Il blocco del telefono online (aperto); le scelte della partita spostate sul telefono e il computer «televisore» (cambia il menu del 17/10); la lingua del computer (riga 28) | Tocca la pagina del telefono e il protocollo: test sui gesti obbligatori (CLAUDE.md). All'evento conduce l'operatore: serve la voce «chi conduce» nel pacchetto |
| **C · Gioca subito, poi scegli** | **No** | L'ordine (va contro la riga 31: scelte «prima della partita»); la memoria della persona («Chi gioca» salvato, aperto); gli scambi a ogni partita (riga 11); la battuta (riga 20) | La memoria del telefono e della persona si può preparare solo come voce dell'edizione, spenta, dopo la risposta a Q3 |

---

## 8. Domande per l'utente (a scelta; la prima opzione è quella consigliata, salvo dove è scritto)

**Q1 · Per chi è prima di tutto Tennis Simulator?**
a) Per tutti e due, e ogni pacchetto decide come si comporta: a casa si ricorda chi gioca e comanda il telefono, all'evento
conduce l'operatore e ogni partita è una persona nuova *(consigliata: è il white label del 18/11 e lo schema «nascoste,
riattivabili» del 23/11)*.
b) Prima per la casa (da soli o in due); gli eventi si adattano con il pacchetto.
c) Prima per gli eventi e il campo esports; la casa viene dopo.

**Q2 · «FITP Simulator tornerà sul campo esports FITP»: che cosa vuol dire?** *(domanda di fatto, nessuna consigliata)*
a) Un luogo con postazioni, dove le stesse persone tornano (servono profili, classifiche vere, servizio alternato).
b) Gli eventi e i tornei della FITP, ognuno con il suo pacchetto e un operatore.
c) Un torneo online, da casa.

**Q3 · A casa valgono ancora le regole chieste per lo stand?** (scambi di prova a ogni partita, 12/11; scelta del livello
dopo «Rivincita», 14/11 «in modalità evento quindi fiera»; battuta sempre allo stesso giocatore, 14/11)
a) No: a casa il gioco ricorda persona e telefono, la rivincita riparte subito, il servizio si alterna come nel tennis;
allo stand tutto resta com'è *(consigliata)*.
b) Sì, come allo stand.
c) Ognuna diventa una scelta nelle Opzioni.

**Q4 · A casa chi comanda avvio, pausa, ripresa e rivincita? E il telefono resta bloccato in partita?**
a) Il telefono in mano (con «Sono pronto» unico avvio, come hai chiesto il 13/11), il mouse resta un'alternativa; a casa
il telefono non si blocca *(consigliata)*.
b) Il telefono comanda, ma resta bloccato in partita come allo stand (si sblocca con una pressione lunga).
c) Il computer, come oggi.

**Q5 · Nel white label, che cosa resta il volto del gioco a ogni evento?**
a) Il telefono-racchetta e il campo scelto, grandi nel menu; il marchio dell'evento in un posto fisso, più piccolo
*(consigliata: il marchio cambia, il gesto no)*.
b) Il marchio dell'evento grande come oggi; il resto uguale.
c) Lo decide il pacchetto di ogni evento.

**Q6 · Nel nuovo generico, scelte prima o dopo il campo?**
a) Prima, in una pagina sola con le ultime scelte già segnate; poi si entra in campo una volta, con gli scambi di prova
come inizio della partita *(consigliata: direzione A, rispetta le scelte del 13/11 e del 24/11)*.
b) Subito in campo con i valori di base, le scelte dopo il primo game (direzione C).
c) Come oggi.
