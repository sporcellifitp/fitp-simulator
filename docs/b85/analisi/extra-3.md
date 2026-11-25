# Extra 3 · Per chi è il prodotto generico, quali decisioni dell'utente valgono online, e il volto nel white label

B85 · 25/11/2026 · sola lettura sul repository (ramo `natpf-simulator`, `d483f8b`). Compito aggiuntivo chiesto dal
critico: la diagnosi dà per certo che online giochi «quasi sempre la stessa persona, a casa, da sola» (§1 punto 1) senza
prove. Qui ricostruisco i contesti d'uso dai documenti, li incrocio con i 28 D, elenco tutte le decisioni dell'utente che
li toccano e faccio due prove TasteSkill mai usate: «copri il marchio» e «volto del prodotto».

## File

| File | Che cosa c'è |
|---|---|
| `b85/aggiunte/contesti.md` | Il risultato per chi decide: contesti dai documenti (§2), matrice D × contesto (§3), 33 decisioni dell'utente (§4), le due prove TasteSkill (§5), etichette e gravità nuove di D2, D3, D11, D12, D17 (§6), direzioni senza chiedere (§7), 6 domande a scelta (§8) |
| `b85/analisi/img/extra-3/` | Schermate dal vivo a 1280×720 delle due edizioni (menu, Pronto, fine partita), il menu con un marchio lungo, due fogli: `foglio-copri-marchio.jpg` e `foglio-volto-generico.jpg` (guardati) |
| `b85/analisi/lavoro-extra-3/marchio.mjs` | Lo script: vite su 3902 (generico), Chromium con swiftshader, stato per stato con `window.__natpfTennis`; misura scritte, taglie, riquadri del marchio e degli elementi solo nostri |
| `b85/analisi/lavoro-extra-3/misure-tutto.json` | Le misure (scritte con riquadro e taglia per schermata ed edizione) |
| `b85/analisi/lavoro-extra-3/fogli.py` | Costruisce i due fogli dalle misure |

## Come ho lavorato

- Letti: `docs/PRODOTTI_FIERA_E_ONLINE.md` (tutto), `docs/b79/piano-separazione.md` (§1-§3, §7, §10), `docs/TRACCIA_PASSI.md`
  (decisioni valide e sezioni dal 23/11), `docs/PROJECT_MEMORY.md` (decisioni del 28/10, 04/11, B9, B16, B28, 12/11,
  13/11, B41, B47, B38, B39, B40, B54, B64, B79), `docs/NATPF_EVENTI_E_BACKLOG.md:1-40`, `docs/NATPF_TENNIS_MVP.md:115-150`,
  `docs/b28/calibrazione-giocando.md:1-25`, `docs/b35/collaudo-13-11.md`, `docs/b64/ridondanze.md`,
  `docs/coda/B41-modalita-fiera-parte-1.md`, `docs/coda/B41-parte-2-richieste-14-11.md`, `edizioni/generico.js`,
  `edizioni/torino-2026.js`; le prove della verifica (`verifica/contesta-2/prove-codice.txt`, `contesta-3/prove-codice.txt`)
  e `aggiunte/dati-veri.md`.
- Righe di codice ricontrollate: `natpf_ui.js:193-200`, `natpf_new_player.js:1-3`, `natpf_end_card.js:1-8`, `:20`,
  `natpf_rematch.js:1-3`, `natpf_ready_go.js:1-12`, `natpf_battuta.js:18-20`, `natpf_who.js:1-12`, `natpf_kiosk.js:104-106`,
  `natpf_edition.js:60-70`, `natpf_onboarding.js:1-2`, `index.html:405-440`, `:747-850`.
- **Visto**: gioco vivo, stessa copia (vite generico su 127.0.0.1:3902), due edizioni (`/?intro=0` e
  `/?intro=0&edizione=torino-2026`), 1280×720, personaggio scelto Giada, stesso sorteggio delle analisi. Partita simulata
  fino alla fine con il giocatore finto del B84. Un solo browser, chiuso alla fine con vite. Nessun errore nella pagina.
- Le scritte sono i nodi di testo visibili (riquadro dentro lo schermo, elemento visibile). Il marchio sono gli elementi con
  `data-ed`, `data-ed-html` e la riga dei partner. Le aree sono riquadri in pixel su 921.600.

## In breve

1. Nessun documento dice per chi è il generico. «A casa, la stessa persona» è un'ipotesi ripetuta in 5 analisi su 6 e
   nella diagnosi. L'unico uso nominato dall'utente per FITP Simulator è l'evento (18/11, 24/11) e il «campo esports».
2. Un pacchetto evento cambia 12 voci (nome, titolo, descrizione, evento, partner, personaggi, arena, fisica, intro, stand,
   testi, id). Le schermate e i flussi sono gli stessi in ogni edizione: visto, il menu ha le stesse 18 scritte nello stesso
   ordine, la fine partita le stesse 34.
3. Matrice: 14 D valgono ovunque; 10 cambiano segno tra casa ed evento. Questi vanno decisi per edizione.
4. 33 decisioni dell'utente toccano i D; 21 sono nate per lo stand prima che esistesse il registro dei prodotti; 17 vanno
   riconfermate. Tre regole che pesano online sono estensioni degli agenti, non parole dell'utente.
5. Copri il marchio: menu e fine partita non passano, Pronto a metà. L'unico tratto che nessun pacchetto può cambiare è il
   telefono-racchetta, ed è la cosa più piccola delle tre schermate.
6. Il generico per il browser non è pubblicato: lo zip web è della fiera. Il generico esiste solo come installer Windows.

---

## Le due prove TasteSkill, nel formato della critica (`taste/regole-gioco.md` §2)

```
GIRO 1 · Menu · Tennis Simulator 1280×720 (img/extra-3/generico-menu.jpg)
Visto in un secondo: «Tennis» a 107,5 px e il pulsante giallo «Gioca» (440×96).
Domanda della schermata: «Come comincio o riprendo?» · Risponde la cosa più grande? In parte: per corpo vince il
  marchio, per area e contrasto «Gioca» (verifica contesta-3).
Compito più frequente: una partita · passi: 9 azioni, 9 stati (D1).
Copri il marchio: NO. Tolti «Tennis Simulator» e i partner, il menu è quello della fiera (18 scritte su 18, stesso
  ordine). Restano Gioca, Allenamento, Minigiochi, Classifica, Opzioni: un gioco sportivo qualsiasi.
Volto / elemento solo nostro: «Tennis 3D · il telefono è la racchetta» a 14 px (9ª taglia su 10, 0,6 % dello
  schermo) e l'icona del telefono 40×40 (0,17 %). Campo turchese e Giada solo sfocati sotto il velo.
Tre problemi:
1. Il volto è il marchio (3,5 % dello schermo): un evento con un altro nome cancella l'unica cosa che distingue il
   menu. Correzione: il telefono-racchetta e il campo scelto come immagine del menu; il marchio in un posto fisso.
2. Il gesto, che è il prodotto, è la penultima taglia. Correzione: frase e stato del telefono grandi, accanto a «Gioca».
3. Nessuno stato (telefono, ultima partita): D2. Correzione: decidere per edizione (Q1, Q3).
```

```
GIRO 1 · Pronto per la partita · Tennis Simulator 1280×720 (img/extra-3/generico-match.jpg)
Visto in un secondo: «PRONTO PER LA PARTITA» a 50 px e le tre tessere di «Chi gioca».
Domanda della schermata: «Posso partire? Cosa manca?» · Risponde la cosa più grande? No: il telefono è la pillola
  «Telefono: telefono scollegato» a 15,1 px (D4).
Compito più frequente: «Gioca» · passi da qui: 1 clic + QR + scambi (D1).
Copri il marchio: A METÀ. Il marchio è lo 0,5 % (in alto a sinistra). Coperto, restano «Campo» (4 anteprime) e
  «Personaggio» (nastro di 20), che la fiera non ha: si capisce che è un gioco di tennis con personaggi suoi.
  Le altre 24 scritte sono le stesse della fiera.
Volto / elemento solo nostro: campi 3,4 %, nastro 3,4 %, «Tu VS Avversario» con il volto del rivale 1,6 %: in tutto
  8,4 %. Sono le scritte più piccole della pagina: nomi a 12,8 px, «Tu» e «Avversario» a 10,9 px (le due taglie più
  piccole su 17). «Chi gioca», uguale alla fiera, prende di più: 8,7 %.
Tre problemi:
1. Le cose solo nostre hanno le taglie più piccole. Correzione: campo e personaggio scelti in grande (la scena vera,
   non un'anteprima di 80×45), il nastro solo per cambiare.
2. Il campo scelto non si vede: la scena dietro è sfocata e velata. Correzione: niente velo sulla parte che mostra il campo.
3. Il telefono è una pillola (D4, D9). Correzione: un blocco del telefono con stato, motivo e rimedio.
```

```
GIRO 1 · Fine partita · Tennis Simulator 1280×720 (img/extra-3/generico-fine.jpg)
Visto in un secondo: «Vince Ada!» a 100 px e la card con il ritratto.
Domanda della schermata: «Chi ha vinto e cosa faccio adesso?» · Risponde la cosa più grande? «Chi ha vinto» sì;
  «adesso» no: due pulsanti pieni, «Nuovo giocatore» (263 px) più largo di «Gioca ancora» (226 px) (D11).
Compito più frequente: rigiocare · passi: 2 clic e circa 20 s (D11).
Copri il marchio: NO, e non c'è niente da coprire: il marchio è lo 0 % in tutte e due le edizioni. Le 34 scritte sono
  le stesse; cambiano i numeri della partita e il ritratto (Giada contro la mascotte Drop).
Volto / elemento solo nostro: il ritratto del personaggio (274×343, 10,2 %): il volto più grande delle tre schermate,
  ma su un fondo verde «del livello» (natpf_end_card.js:20), non sul campo scelto. Il rivale non c'è. Il telefono
  solo come «km/h, il tuo colpo più forte».
Tre problemi:
1. Parole dell'evento in ogni edizione: «Livello Evento» due volte, «MVP della partita», «1° posto nella classifica
   di oggi». In un white label «Livello Evento» si legge «il livello di questo evento». Correzione: parole per edizione.
2. La card è la stessa per il visitatore della fiera e per chi rigioca a casa. Correzione: «adesso» per edizione.
3. Due pulsanti pieni (anche in fiera). Correzione: uno pieno, l'azione dell'edizione.
```

Controllo in più, non un problema: il posto del marchio regge un nome lungo. Con «Campionato» e «Esports Regionale» il
titolo va su due righe e non tocca niente (`img/extra-3/generico-menu-marchio-lungo.jpg`, guardata).

---

## Problemi (sigle X3)

### X3.1 · La diagnosi dà per certo «a casa, la stessa persona, da sola»: nessun documento né dato lo prova
**Diagnosi §1.1, D2, D3 e 5 analisi · ONLINE · alta**

- **Prova.** L'ipotesi senza fonte compare in `analisi/contenuti.md:918`, `flussi.md:484-492`, `partita.md:466`,
  `telefono.md:641`, `riferimenti.md:511`, `extra-2.md:103` e in `diagnosi.md:38`, `:113`, `:118` (`grep "stessa
  persona|a casa"`). Nei documenti del repository «a casa» compare due volte: `docs/b79/piano-separazione.md:181` (testo
  di un'opzione scritto dall'agente) e `docs/NATPF_EVENTI_E_BACKLOG.md:22` (19/10: «Pensato per un solo giocatore a casa»,
  poi cambiato per gli eventi). Le parole dell'utente su FITP Simulator parlano di eventi: `PRODOTTI_FIERA_E_ONLINE.md:96-99`
  («white label, brandizzabile a seconda degli eventi da usare… tornerà sul campo esports FITP») e `:82` («la prossima
  versione fiera servirà a un altro evento»). La domanda 1 del §4 è aperta (`:88-89`). Il registro è spento nel generico:
  nessun dato (`edizioni/generico.js:27`, X2.1).
- **Causa.** Nessuno ha mai chiesto all'utente per chi è il generico. Il registro dei prodotti nasce il 16/11 con «di base
  FIERA»; prima ogni richiesta era per il prodotto unico, usato allo stand.

### X3.2 · Il pacchetto evento cambia il marchio, non le schermate: ogni cambio «online» arriva agli eventi, ogni regola della fiera arriva a casa
**Tutte le schermate · ENTRAMBI · alta**

- **Prova.** Le voci di un pacchetto sono 12 (`edizioni/generico.js`, `edizioni/torino-2026.js`): id, nome, titolo,
  descrizione, evento, partner, personaggi, arena, fisica, intro, stand, testi. Visto dal vivo, stessa copia, due edizioni:
  menu con le stesse 18 scritte nello stesso ordine; Pronto con 24 scritte in comune (cambiano solo le righe Campo e
  Personaggio); fine partita con le stesse 34 scritte (cambiano i numeri) (`lavoro-extra-3/misure-tutto.json`,
  `img/extra-3/foglio-copri-marchio.jpg`). Il livello dopo «Rivincita», chiesto «in modalità evento quindi fiera»
  (`docs/coda/B41-parte-2-richieste-14-11.md:3`), vale in ogni edizione (`natpf_rematch.js:1-3`; `analisi/img/flussi/g-25-rivincita.jpg`
  nel generico). Un solo interruttore, `stand`, per sette funzioni (`edizioni/generico.js:27`).
- **Conseguenza (matrice, `aggiunte/contesti.md` §3).** 10 D su 28 sono difetti a casa e scelte giuste all'evento: D1, D2,
  D3, D4, D6, D11, D12, D17, D19, D22. Cambiarli «per l'online» li cambia anche per il prossimo evento.
- **Causa.** Regola del B79: «un pacchetto non cambia il gioco, solo marchio, personaggi e stand»
  (`b79/piano-separazione.md:196`, regola scritta nel B79). L'edizione non ha voci per i modelli: chi gioca (si ricorda o è nuovo), scambi di
  prova, chi conduce, rivincita, battuta, parole.

### X3.3 · Copri il marchio: il menu del generico è il menu della fiera, e quello di un gioco sportivo qualsiasi
**Menu principale · ENTRAMBI · media**

- **Prova.** `img/extra-3/foglio-copri-marchio.jpg` (riga 1, guardata). 18 scritte su 18 uguali alla fiera, nello stesso
  ordine. Il marchio occupa il 3,5 % dello schermo, con il titolo a 107,5 px. L'unica frase sul prodotto, «Tennis 3D · il
  telefono è la racchetta», è a 14 px: 9ª taglia su 10, 0,6 % dello schermo, 7,7 volte più piccola del marchio. Icona
  del telefono 40×40 px (0,17 %).
- **Causa.** Il volto del menu è il marchio: «il solo titolo grande è "NATPF Simulator"» (28/10, `PROJECT_MEMORY.md:345-348`),
  in un menu «in stile console» scelto il 17/10 (`NATPF_TENNIS_MVP.md:121-124`) e comune a tutte le edizioni. Nel white
  label ogni evento cambia la parola grande, e il menu perde l'unica cosa che lo distingue.

### X3.4 · L'unico tratto che nessun pacchetto può cambiare, il telefono-racchetta, è la cosa più piccola delle tre schermate
**Menu, Pronto, fine partita · ENTRAMBI · media**

- **Prova.** Nel pacchetto ci sono `personaggi` e `arena` (Torino li cambia: Lob & Drop e palazzetto). Del telefono solo
  tre nomi: `testi.telefono`, `testi.racchetta`, `testi.tesseraTelefono` (`edizioni/generico.js`, `torino-2026.js`).
  Nel menu: 14 px e un'icona di 40 px. In Pronto: la pillola «Telefono: telefono scollegato» a 15,1 px. Nella fine
  partita: nessun segno del telefono, solo «km/h, il tuo colpo più forte» (`img/extra-3/foglio-volto-generico.jpg`, guardato).
- **Causa.** Il gesto è stato spiegato (tutorial, guida, presa in sei posti: D10), mai usato come immagine del prodotto.
  La presa disegnata (`grip-art.js`) sta solo nel pannello del telefono e nel tutorial.

### X3.5 · Campi, personaggi e rivale, gli elementi solo del generico, hanno le taglie più piccole di Pronto e non arrivano al menu né alla fine
**Pronto, menu, fine partita · ONLINE · media**

- **Prova.** Pronto a 1280×720: campi 3,4 %, nastro dei personaggi 3,4 %, «Tu VS Avversario» 1,6 % (8,4 % in tutto); nomi
  a 12,8 px, «Tu» e «Avversario» a 10,9 px, le due taglie più piccole su 17. Nel menu il campo scelto e Giada sono solo
  sfocati sotto il velo (`img/extra-3/generico-menu.jpg`). Nella fine partita il ritratto (274×343, 10,2 %) sta su un fondo
  verde del livello (`natpf_end_card.js:20`, `ART_BG.evento = '#24521c'`), non sul campo; il rivale non c'è.
- **Causa.** B81 e B83 (24/11) hanno aggiunto campi e personaggi come righe dentro Pronto (`index.html:830-850`), non come
  scena. La card del B40 è comune a tutte le edizioni.

### X3.6 · La fine partita del generico è la card della fiera, con le parole dell'evento
**Fine partita · ENTRAMBI · media**

- **Prova.** `img/extra-3/generico-fine.jpg` contro `torino-2026-fine.jpg` (guardate): «Fine partita · livello Evento»,
  «Livello Evento», «MVP della partita», «1° posto nella classifica di oggi», «Nuovo giocatore» in tutte e due. Due pulsanti
  pieni in tutte e due: nel generico 263 e 226 px (DOM); in modalità fiera rosa 294 px e giallo 158 px alla riga y=612
  (`analisi/img/flussi/fiera-05-pc-fiera-fine-partita.jpg`). In un white label «Livello Evento» si legge «il livello di
  questo evento».
- **Causa.** Card del B40 approvata il 13/11 per lo stand (`natpf_end_card.js:1`); nomi interni dei livelli
  (`natpf_who.js:4`: «Adulto → livello Evento») usciti nella card. Vedi D11 e D16.

### X3.7 · Tre regole che pesano online sono estensioni degli agenti, non parole dell'utente
**Rivincita, scambi di prova, avvio · ONLINE · alta**

- **Prova.**
  - 14/11: «in modalità evento quindi fiera, dopo "rivincita", devo poter impostare i livelli»
    (`docs/coda/B41-parte-2-richieste-14-11.md:3`) → il codice lo fa in ogni edizione (`natpf_rematch.js:1-3`).
  - 12/11: «Se ho tanta gente… La farò una volta e poi farò giocare tante persone diverse» (`docs/b28/calibrazione-giocando.md:3-8`)
    → «A ogni partita si riparte da capo» (`PROJECT_MEMORY.md:167-170`), anche per chi gioca da solo.
  - 13/11: «Sono pronto… la partita parte da sola, senza che uno clicchi su Gioca» (`coda/B41-modalita-fiera-parte-1.md:3`)
    → «Vale anche fuori dalla modalità fiera» e «"Gioca" sul computer resta per lo staff» (`natpf_ready_go.js:3`, `:10`):
    a casa due avvii.
  - Registro: 7 righe «FIERA (vale anche online)» o «(vale anche nel web)» scritte dall'agente (`PRODOTTI:45`, `:55`,
    `:58`, `:66`, `:68`, `:69`, `:70`).
- **Causa.** Il codice è uno solo: una richiesta per lo stand arriva nel generico se nessuno la ferma. Prima del 16/11 non
  c'era il registro; dopo, la regola «di base FIERA» non dice che cosa fare del generico.

### X3.8 · Il generico per il browser non è pubblicato: oggi esiste solo come programma Windows
**Pubblicazione · ONLINE · media**

- **Prova.** `docs/PIANO_LAVORI.md:408`: lo zip Cloudflare si costruisce con `NATPF_EDIZIONE=torino-2026`.
  `docs/TRACCIA_PASSI.md:399-401`: «niente zip web generico». Ultima versione: «zip fiera… (estratto: 2026-11-24.4,
  torino-2026)» (`:460-465`). Il generico è l'installer «Tennis Simulator» dal 23/11, con il server dei telefoni in rete
  locale (`b79/piano-separazione.md` §10.1).
- **Causa.** Il B79 ha lasciato la CI in fiera; lo zip generico si fa a mano e non è stato fatto. Effetto sull'analisi:
  il contesto «a casa, nel browser, via internet» non è nelle mani di nessuno. Chi usa il generico oggi ha installato un
  programma su un PC: a casa o in una postazione, non si sa.

---

## Non verificato

- Telefono vero: tutte le misure sono con il telefono non collegato o simulato.
- Le schermate della fiera sono l'edizione `torino-2026` sulla copia generica (`?edizione=`), con la modalità fiera
  spenta; la fine partita in modalità fiera viene da `analisi/img/flussi/fiera-05-pc-fiera-fine-partita.jpg`.
- Solo 1280×720: le due prove non sono state rifatte a 1024×600 e 1920×1080 (le taglie in px non cambiano: D13).
- Che cosa sia il «campo esports FITP»: nessun documento lo dice (domanda Q2 in `contesti.md` §8).
