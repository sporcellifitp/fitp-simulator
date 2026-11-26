# Critica «esperienza e TasteSkill» di `docs/b85/progetto-bozza.md`

B85 passo 2 (a) · 25/11/2026 · critico indipendente · sola lettura sul repository (ramo `natpf-simulator`).
Letti: `CLAUDE.md`, `docs/b85/RIPRESA.md`, `docs/b85/diagnosi.md` (tutto), `docs/b85/taste/studio.md`,
`taste/regole-gioco.md`, `taste/controlli.md`, `docs/b85/progetto-bozza.md` (tutto), più per controllo
`docs/PRODOTTI_FIERA_E_ONLINE.md` §4.2, `docs/b64/ridondanze.md`, `aggiunte/percorsi/tabella-3.2.md`,
`aggiunte/inventario.md` e qualche riga di codice (`natpf_lang.js`, `natpf_shot_feedback.js`, `natpf_trial_learn.js`).
Le righe citate «r. N» sono di `progetto-bozza.md`; «diagnosi r. N» di `diagnosi.md`. Non ho aperto il gioco: dove dico
«da misurare» è perché nessuno l'ha misurato.

**Giudizio in una riga.** La bozza è seria e copre quasi tutti i problemi gravi con la struttura giusta (campo base,
in campo una volta, telefono che conduce, voci del pacchetto, fiera identica). Ma: (1) alcuni numeri obiettivo sono
ottimisti e due criteri non misurano niente; (2) cinque scelte cambiano decisioni datate dell'utente senza dirlo nel §0.2;
(3) la partita, che la diagnosi mette prima di tutto, arriva solo al quinto blocco, e i marchi della guida all'ultimo;
(4) la pausa «guardando il telefono» non è protetta dal palmo e si scontra con il servizio; (5) manca il percorso della
famiglia che si passa il telefono.

---

## 1. Tabella D1-D29: dove la bozza risolve, e che cosa resta aperto

Legenda: **risolto** = la bozza dà una soluzione completa e un criterio misurabile · **in parte** = soluzione con buchi
o solo per una parte · **no** = rimandato o non trattato · **a parole** = c'è un titolo o una frase, ma niente schermata,
blocco o criterio.

| D | Problema (diagnosi) | Dove nella bozza | Giudizio | Che cosa resta aperto |
|---|---|---|---|---|
| D1 | Feedback in partita: chi in grande, perché piccolo e lontano | §1.5 (r. 162-175), §3.3 (r. 488-519), P5 (r. 966-984) | **in parte** | La tabella dei messaggi (r. 495-507) non copre «Buono» e «Super!» (esistono: `natpf_shot_feedback.js:73`, `:243`), il colpo «Perfetto» con palla fuori o in rete, il doppio fallo e il servizio in rete. Il messaggio sta «sopra il proprio personaggio» (r. 513), ma con la visuale in 1ª persona (r. 656) il personaggio non si vede: posto non definito. Frasi causali («Hai colpito presto: palla fuori», r. 501) affermano una causa che il motore non sa: è lo stesso difetto dei «testi falsi» di D9 se la palla esce per un altro motivo. L'«Energia» (P2, r. 174) resta senza spiegazione (diagnosi r. 595). In fiera niente cambia (per decisione). |
| D2 | Colpire presto: l'errore più frequente quasi senza aiuto | §3.3 aiuto e consiglio (r. 521-534), §0.2 (r. 72), §5.1 (r. 838-842), P5 | **in parte** | La correzione di 100 ms resta solo in fiera (r. 838-840) «dopo una misura», ma la misura non sta in nessun blocco e il registro dell'online è spento (r. 789, 843): nessuno potrà mai misurare. Se l'anticipo online è in parte un ritardo di sistema (+120 ms «fa pensare a un errore di sistema», diagnosi r. 162), l'anello insegna a compensare un difetto. Nello stesso schermo, dove in fiera stava il 90 % delle partite, l'aiuto resta spento (r. 529). Il consiglio aspetta il sì dell'utente. |
| D3 | La prova sta fuori dalla partita | §0 punto 2, §2.1, §3.2 (r. 472-486), P2-P3 | **in parte** (risolto a casa) | Non dice che cosa succede se la prova si salta con «Salta ›» dopo 1 s (r. 155): se conta come fatta, la calibrazione «Giocando» (19/11, «importantissima») si perde per sempre per quella persona e quel telefono. Incoerenze sull'evento: §1.4 r. 151 e §3.2 r. 479 «a ogni partita», §2.2 r. 344 «a ogni persona», e la rivincita dell'evento (r. 351) salta la prova; §2.2 non ha la lezione che §1.3 r. 136 e §3.2 r. 477 prevedono, e ha un conto solo dove §3.2 r. 478 ne vuole due. Durata della prova sottostimata (§3 di questa critica). |
| D4 | Dopo il campo serve il mouse | §0.3, §3.4-§3.6, P4 | **in parte** (quasi risolto) | Resta un doppio avvio: con il telefono collegato e i sensori spenti «Gioca ›» è acceso ma non avvia, «il telefono parte appena pronto» (r. 451). È il difetto di D4 («due avvii con due istruzioni diverse», diagnosi r. 227) e va contro «il pulsante fa quello che dice il testo» (principio 11). Il glossario conferma tre parole per avviare (r. 671). La pausa dal telefono non si scopre (nessuna scheda della lezione la insegna, r. 142). |
| D5 | L'edizione cambia solo il marchio | §4 (r. 743-829), P1 | **risolto** (nel progetto) | 22 voci in 3 modelli (r. 765-789): servono le prove che la bozza elenca. Rischio di prodotto: il modello «evento», con messaggi, fine partita e pausa nuovi, non è mai stato provato con persone vere, mentre la fiera di oggi ha 912 partite (vedi §4). |
| D6 | Chi torna rifà tutto | §2.3, §3.1 r. 460-463, P3 | **in parte** | 1 tocco solo nell'installer con la pagina del telefono ancora viva. Nel browser serve un clic sul computer per il suono (r. 855) e su iPhone un tocco per i sensori: 2 azioni e **1 spostamento**, non 0 (r. 386). «Pagina chiusa, 2 azioni» (r. 387) conta su «l'icona della racchetta», che non esiste e non è progettata. Manca il percorso della famiglia (vedi §4). Non dice come persona e telefono si legano: se Marco collega il suo telefono, il gioco propone Ada (l'ultima persona del computer) o Marco? |
| D7 | Livello per età, tre vocabolari, segnale spento senza dirlo | §3.8 (r. 635-649), §0.2 r. 75, P7 | **in parte** | Da confermare (12/11, giusto in §0.2). «Su misura · Parte media e accelera se vinci» (r. 643) promette una regolazione che in 1 game, la durata di base, «quasi non si regola» (diagnosi r. 335-336); ed `evento` è più difficile di `casual` (diagnosi r. 336-337), quindi «parte media» è falso. Il nome mescola due assi (velocità e adattamento) più un nome («Leggenda»). La fascia rinominata «Aiuto: Tanto · Un po' · Niente» (r. 648) è un'altra parola nuova da far confermare (17/11: parole diverse non scelte). |
| D8 | Loghi di un circuito reale nella guida e nel tutorial | §5.2 r. 862, P8 (r. 1023-1029) | **in parte** (giusto, ma ultimo) | RIPRESA §4.9 dice «da correggere in ogni caso»: è alta e mostra marchi di terzi nel generico, ed è un lavoro piccolo e indipendente. Nella bozza arriva all'ultimo blocco, dopo sette blocchi lunghi. Non dice quali immagini prende un pacchetto evento nuovo (quelle del generico?). |
| D9 | Telefono che cade: testi falsi, rimedio lontano | §1.7, §3.7 (r. 616-633), P6 | **in parte** (risolto a casa) | Progetto buono. Ma la causa vera è nata in fiera (U20, 14/11: il proprietario allarmato dal «scollegato» sulla ledwall) e la fiera resta con i testi falsi (`statoTelefono: 'oggi'`, r. 781). RIPRESA §4.9 dice «da correggere in ogni caso»: la bozza non pone la domanda all'utente. «Rete lenta» mette in pausa dopo 2 s (r. 625): con Wi-Fi debole a casa pause ripetute, non misurate. |
| D10 | Online non misurato | §4.2 r. 789, §5.1 r. 843 | **no** | Rimandato a una decisione dell'utente. Senza registro, nessun numero del §2.4 si verifica su persone vere e la correzione del tempo (D2) resta bloccata. Andava messo tra le domande con una data, non tra le cose «dopo». |
| D11 | Impostazioni senza casa | §1.11, §3.9 (r. 651-662), P7 | **in parte** | La casa c'è, ma crea doppioni: durata (campo base r. 425 e Impostazioni r. 656), singolo o doppio e visuale (r. 465 e r. 656), «Rifai la prova» in 4 posti (r. 188, 249, 655, 672), mano in 3-4 posti. Il 17/11 (B64) l'utente ha detto **sì a togliere le impostazioni doppie**. Toglie dalla pausa musica, voce e visuale (r. 190), che il B64 ha messo proprio in pausa (diagnosi r. 436, r. 502). «Rimbalzo realistico (prova)» (r. 656) è ancora una parola del cantiere. |
| D12 | In due: lo stesso schermo salta le scelte; sfida incompleta | §3.1 r. 454, §2.4 (d)-(e) | **in parte** (per decisione) | Stesso schermo: scelte prima del campo, risolto. Sfida in rete: solo l'ingresso (04/11, corretto). Segnale nello stesso schermo sempre spento (r. 529, 841): resta. Non dice dove si sceglie l'aiuto per ciascuno (sul computer? quanti clic in più?). |
| D13 | Fine partita: card dello stand, due pieni, parole dell'evento | §1.8, §1.9, §3.5, P4 | **risolto** a casa; **in parte** all'evento | Manca lo stato «zero» della card (nessuna «cosa bella», 0 punti: il «Bravo con 0 punti» di oggi era proprio un difetto di stato, diagnosi r. 475). «Rivincita» anche dopo una vittoria (r. 675) è una parola strana in italiano. Tolto «Nuovo giocatore» senza un'altra strada rapida per il cambio di persona (vedi §4). |
| D14 | Pausa: si riparte a scambio in corso; «Aiuto» fa ripartire | §1.6, §3.4 (r. 536-559), P4 | **in parte** | Una regola di ripresa: risolto. Ma la pausa «guardando il telefono» (r. 541-545) non ha la regola del tocco vero (r. 612-614 la applica solo a fine partita, Rivincita, Riprova) e si accende proprio tra un punto e l'altro, quando il telefono si abbassa: pause per sbaglio. Al servizio il tocco lancia la palla (r. 544): se il pulsante «Pausa» è acceso, quale vince? Non detto. |
| D15 | Senza telefono: webcam senza lezione, mouse segreto | §3.1 r. 455-457, §0.2 r. 74, §2.4 (b1)-(b2) | **in parte** | Il mouse in vista va confermato (giusto in §0.2). L'«indicazione del servizio giusta per la webcam» compare solo in una cella del §2.4 (r. 383): nessuna schermata, nessun blocco, nessun criterio. È anche una decisione del 13/11 (B44: icona del telefono per tutti) da riconfermare. |
| D16 | Gioco aperto sul telefono | §1.12, P8 | **risolto** | Codice corto rimandato (bassa, va bene). Il riconoscimento di tablet e portatili a sfioramento è un rischio dichiarato, con l'uscita «Gioca qui lo stesso». |
| D17 | Il volto è il marchio | §0.3, §3.1 r. 432-435, P2 r. 910-911 | **in parte** (criterio vuoto) | Il criterio «marchio ≤ 3,5 %» (r. 910) è **il valore di oggi** (diagnosi r. 552: «Il marchio occupa il 3,5 %»): non chiede nessun cambiamento. «Racchetta più scena ≥ 60 %» è vero per costruzione del disegno (le due zone sono tutto il centro, r. 420-427): misura l'area, non la riconoscibilità. Q5 (volto nel white label) non ha risposta dell'utente, e il 28/10 «il solo titolo grande è il nome del gioco» va riconfermato: manca nel §0.2. |
| D18 | Molte parole per una cosa; nomi di riserva | §3.10 (r. 664-684), P7 | **in parte** | Glossario buono. Ma: tre parole per avviare (r. 671), il che contraddice il principio 5 («Sono pronto» unico avvio); «Rivincita» per vinta o persa; la scala dei livelli mescola assi (D7). La «classifica» resta nel campo base (r. 114, 294) ma «classifica di oggi» è «mai nel modello casa» (r. 684): non si sa che cos'è la classifica a casa. |
| D19 | Due «Come si gioca», presa detta in due modi | §1.3 r. 145, §3.10 r. 673, P8 r. 1024-1025 | **in parte** | Lezione e guida distinte, una fonte, frase della presa corretta: bene. La guida («Come si gioca») cambia ma non ha una riga d'inventario nel §1. La guida non nomina prova ed Energia (diagnosi r. 595): non trattato. |
| D20 | Pagine da vicino in px fissi | §3.11 (r. 686-705), §3.12 | **in parte** | Scala in cqh per le schermate nuove: bene. Il componente «Foglio» (r. 719) non dice la sua misura in cqh; i fogli di oggi a 560 e 780 px (diagnosi r. 610-611) non hanno un criterio. |
| D21 | Online l'avversario non serve mai | §4.2 r. 777, P1 r. 886-887 | **risolto** | Decisione del 25/11 rispettata, criterio misurabile (12-28 su 40). |
| D22 | Allenamento: falso «scollegato» e «completato» | §1.13 r. 295, P4 r. 950, r. 956 | **in parte** | «Completato» falso: risolto. Il falso «Telefono scollegato · Sul telefono tocca «Attiva i sensori»» sulla scheda del primo esercizio (diagnosi r. 641-642, `natpf_training.js:684`) **è dimenticato**: nessuna sezione e nessun blocco ne parla. |
| D23 | Nessun catalogo | §3.12 (r. 707-726) | **risolto** (nel progetto) | — |
| D24 | «Indietro» e finestre | §3.12 r. 719, §3.13 | **in parte** | Fuoco intrappolato e uscita fissa: bene. «Indietro» della guida che vuol dire «passo precedente» (diagnosi r. 669): non trattato. |
| D25 | Fuoco invisibile su «scelto», etichetta a 1,6:1 | §3.13 (r. 728-739) | **risolto** a casa | In fiera resta (per decisione, r. 800). «Avversario» a 1,6:1 non è citato per nome: va nel cancello `contrast`. |
| D26 | Comandi rari sotto il pollice | §1.10 r. 248-250, §3.6 r. 610 | **risolto** | — |
| D27 | Risorse avviate prima | §5.1 r. 847 | **no** | Con l'intro «solo la prima volta» (r. 76) scaricare `intro.mp4` (1,27 MB, `preload="auto"`) a ogni apertura diventa spreco puro: correzione di una riga che sta naturalmente nel P3. |
| D28 | Tastiera a schermo copre «Avanti» | §5.1 r. 847 | **no** (accettabile) | Con il nome sul telefono a casa si usa meno; va bene lasciarlo. |
| D29 | Solo fiera | §5.1 r. 847 | **no** (per decisione) | Giusto: non si tocca. |

**Dimenticati o risolti solo a parole:** D22 (falso «scollegato» nell'esercizio, dimenticato); D15 (servizio con la
webcam, solo una cella); D10 (rimandato senza domanda all'utente); D27 (rimandato anche se diventa banale); D17 (i
criteri non chiedono cambiamenti); D19 (guida senza inventario).

---

## 2. Le schermate e il metodo TasteSkill 2.1.5

Che cosa chiede il metodo (`taste/studio.md` §2.2, `regole-gioco.md` §1): per ogni schermata chi la apre, da dove, con
che cosa in mano, **che cosa fa subito dopo**, una domanda, **un ritrovato** (il fatto che conta adesso, accanto
all'azione), il compito più frequente a un gesto, **il volto e un elemento solo nostro** (scritto dove appare), **gli stati
(vuoto, zero, caricamento, errore; sopra, scelto, fuoco, spento)**, e poi la critica in giri **sulle schermate**.

**Difetto comune a tutto il §1.** Le tabelle (r. 95-295) hanno chi, da dove, in mano, domanda, compito e P0-P3: bene.
Mancano in ogni schermata, tranne il campo base, quattro righe del metodo: il **ritrovato**, il **volto o elemento solo
nostro**, **che cosa si fa subito dopo**, gli **stati vuoto/zero/errore**. E la critica in giri non si può ancora fare:
nessuna schermata della struttura nuova è disegnata dal progetto. Le direzioni d1-d3 hanno già schermate HTML del campo
base, della prova e della fine partita (RIPRESA §5 passo 1): la revisione dovrebbe fare almeno il giro 1 su quelle.

Schermate mancanti dall'inventario: «Cambia persona» (elenco, r. 461-462), la guida «Come si gioca» (cambia nel P8),
l'inizio dell'Allenamento «solo con le schede non viste» (r. 392), la Classifica a casa, la scelta dell'aiuto in due.

| Schermata | Che cosa non passa (metodo e lista di `regole-gioco.md`) |
|---|---|
| **1.1 / 3.1 Campo base · casa** | (a) **Due domande** in una (r. 109). La cosa più grande (scena, 62 %) risponde a «con che partita»; il fatto che decide se si parte (telefono) sta nella zona più piccola: regge solo perché sta in alto a sinistra. (b) **Due avvii** nello stato «sensori spenti» (r. 451): «Gioca ›» acceso che non avvia. Rompe «il pulsante fa quello che dice» e il principio 5. (c) **Densità**: contando le zone di r. 418-429 si arriva a circa 30 comandi (3+4+3+4 valori, ‹ ›, «Altre impostazioni», «Cambia persona», 3 voci «Altro», 3 in alto, 2 racchette alternative, l'azione): è il «Pronto più carico» che la diagnosi temeva (diagnosi r. 1016-1017: 35 controlli). Il campo è P2 nel §1.1 (r. 113) ma sempre in vista nel §3.1 (r. 426): incoerenza. (d) **Due distanze** (r. 107): righe di scelta da vicino (3,4 cqh) e «Continua come Ada» da lontano, senza dire che cosa si legge da 1,5-3 m oltre all'azione. (e) **Stati**: manca «nessuna persona salvata» per «Cambia persona», e il QR scaduto mentre il computer era in sospensione. (f) Va bene: ritrovato accanto all'azione (r. 432-433), un solo pieno, fuoco distinto, ultime scelte segnate. |
| **1.2 / 3.1 Campo base · evento** | Domanda chiara (r. 124). Mancano: grandezze per il visitatore a 2-4 m (r. 122) — nessuna riga del §3.11 la copre; volto (il marchio all'evento è il valore del cliente: Q5 non ha risposta); stati dei telefoni dello stand. Due avvii (operatore e visitatore, r. 125): all'evento è giusto, ma va scritto che vince il primo. |
| **1.3 Lezione** | Passa su domanda e gesto. Non passa: nessuna misura per leggere le schede da 1-2 m (r. 137; il §3.11 non ha la riga della lezione); «la prima volta della persona» senza dire come si rivede dal telefono (solo Impostazioni → Io, al computer, r. 655). |
| **1.4 / 3.2 Prova e conto** | Domanda generica («Che cosa faccio adesso?», r. 154): meglio «Il gioco sta imparando il mio colpo: colpisco?». Manca lo stato «prova saltata» (r. 155) e che cosa si salva. Durata incoerente: 10-18 s (r. 479) contro 16-18 s (r. 381) contro 16-22 s visti (diagnosi r. 778, 22 s nel registro di (a)). |
| **1.5 / 3.3 Partita** | **Tre domande** (r. 169). Messaggio «sopra il proprio personaggio»: indefinito in 1ª persona; nella 3ª persona sta nella zona dove la palla arriva verso chi gioca (la bozza dice il contrario, r. 984, senza misura). Tabella dei messaggi incompleta (D1). Il volto c'è (personaggio, anello). |
| **1.6 / 3.4 Pausa** | Passa su domanda, gesto, un pieno. Non passa: toglie musica, voce e visuale contro il B64 del 17/11 (vedi §4); il pulsante sul telefono non ha la regola del tocco vero. |
| **1.7 / 3.7 Stato del telefono** | Il migliore del progetto: domanda, prova accanto alla risposta, rosso solo per l'errore. Manca solo lo stato «pause ripetute per rete lenta» (quante in un minuto prima di dire altro?). |
| **1.8 / 3.5 Fine partita · casa** | Domanda giusta, un pieno, fuoco su «Rivincita», volto (personaggi che esultano). Non passa: stato zero (nessuna cosa bella, 0 game, partita persa da un bambino); nessuna strada rapida per «adesso gioca mio fratello»; «Cambia» porta a una pagina da vicino mentre chi gioca è in campo (accettabile, ma va scritto). |
| **1.9 Fine partita · evento** | Passa (un pieno, compito dell'operatore). Mancano le grandezze per il visitatore a 2-4 m. |
| **1.10 / 3.6 Pagina del telefono** | Passa: una schermata per momento, un pulsante grande, comandi rari lontani dal pollice. Non passa: il momento «Telefono guardato» (r. 602) non ha la protezione dal palmo (r. 612-614) e non dice che cosa succede «al servizio» (r. 601). Nessuna schermata per «prova saltata». |
| **1.11 / 3.9 Impostazioni** | Domanda e niente scorrimento: bene. Non passa «un fatto, un posto» (doppioni con campo base, pausa e «⋯»): va contro il B64 (sì a togliere i doppioni). «Puntatore grande» è nell'elenco delle parole della fiera di `regole-gioco.md` §1.8 (ma la diagnosi r. 283 lo difende per il televisore: scegliere e scriverlo). |
| **1.12 Gioco aperto sul telefono** | Passa: domanda, ritrovato, gesto, uscita. |
| **1.13 Fine Allenamento e Risultato** | Due schermate in una riga d'inventario: domanda uguale, va bene. Manca lo stato zero del minigioco (che cosa sostituisce «Bravo, Ada!» con 0 punti). |

---

## 3. I numeri obiettivo: credibili?

| Numero della bozza | Giudizio | Perché |
|---|---|---|
| (a) prima volta: **4 azioni (0 · 4)**, **24-31 s**, guadagno **9-16 s** (r. 381, r. 405-407); criterio P2 **≤ 31 s** (r. 907) | **ottimista** | La prova è presa a 16-18 s; nel gioco vivo dura 16-22 s (diagnosi r. 778), circa 22 s nel registro di (a) (`tabella-3.2.md` r. 20), 19,3 s in fiera. Somma con i tempi fissi della bozza (passaggio 1,4 + conto 3 + prova 16-22 + «0-0» 1,5 + «Start» 1,3) = 23-29 s **senza** pagine e tocchi: il tetto di 31 s è quasi tutto prova, e un rallentamento della prova lo farebbe fallire senza nessun difetto della struttura. Il guadagno realistico è di circa 6-10 s, non 9-16. «0 sul computer» vale solo accettando tutti i valori di base: chi la prima volta sceglie il personaggio (24/11: «scelti dal menu prima della partita») fa 2-4 clic. **Correzione**: criterio sul tempo **escluso la prova** (≤ 9 s) e azioni «con i valori di base» e «scegliendo il personaggio». |
| (c) chi torna, pagina aperta: **1 tocco, 0 spostamenti, circa 5 s** (r. 386); P3 **≤ 6 s** (r. 931) | **vero solo nell'installer** | Nel browser: clic per il suono (r. 855) più il tocco su iPhone, cioè 2 azioni e 1 spostamento. I 5 s partono da «Sono pronto», non dall'apertura: non contano la ricollocazione del telefono (fino a 10 s, r. 931). Somma dei tempi fissi: 1,4 + 3 + 1,3 = 5,7 s, già vicino al tetto di 6 s. La pagina di un telefono lasciata aperta ore viene spesso sospesa dal sistema: «pagina aperta» sarà il caso raro. |
| (c) chi torna, pagina chiusa: **2 azioni, circa 7 s** (r. 387) | **non credibile** | Conta «apre l'icona della racchetta», che non esiste e non è progettata (nessuna «aggiungi alla schermata Home»). Sbloccare, aprire il browser, trovare la pagina, caricarla, ricollegarsi: realisticamente 3-4 azioni e 15-25 s. Non si misura con il telefono simulato. |
| (c') rivincita: **1 tocco, ≤ 6 s, 0 spostamenti** (r. 388, r. 951) | **credibile** | Conto 3 s + «Start» 1,3 s + grazia di 1,5 s (r. 613) se si tocca subito. Misurabile nel browser. |
| (d) in due: prima volta **9 (1 · 8)**, **circa 28 s** | **credibile ma incompleto** | Non conta la scelta dell'aiuto di ciascuno (fascia) né il nome di due persone. |
| (g2) minigioco «Riprova» **1 tocco, 4 s** | credibile | Oggi 4,1 s con 1 clic. |
| (l) link sul telefono **0 tocchi** | credibile | Dipende dal riconoscimento del telefono (rischio dichiarato). |
| Profondità «0» per tutto ciò che serve (r. 336) | vero per costruzione | Ma il campo base ha ~30 comandi: la profondità si è spostata nella densità. Serve un tetto: per esempio **≤ 12 comandi in vista** a 1024×600, il resto dietro «Altre impostazioni». |
| Aiuto sul tempo «entro il 3° colpo in 10 su 10» (r. 977) | misurabile | Ma senza la correzione di 100 ms e con l'84-91 % di colpi in anticipo, si accenderà per quasi tutti: diventa «sempre acceso» di fatto. Non è un errore; va detto e misurato su persone vere. |
| Messaggio a ≤ 15 cqh dal personaggio, perché ≥ 4,6 cqh (r. 975) | misurabile | Va aggiunto: **0 fotogrammi in cui il messaggio copre la palla** nell'ultimo 0,5 s prima del colpo (oggi il criterio guarda solo il tabellone e la palla «in arrivo», r. 514, senza numero). |
| Scala: perché del punto a 4,6 cqh «da lontano» (r. 696) | **limite non detto** | 4,6 cqh si legge a 1,5 m su un portatile da 15,6" (r. 696). La bozza stessa dà la partita a 1,5-3 m a casa (r. 167): sul portatile oltre 1,5-2 m il perché non si legge. O si dice nella lezione «stai a 1,5 m dal portatile», o il perché sul portatile va a 6 cqh. |
| «Copri il marchio»: marchio ≤ 3,5 %, racchetta + scena ≥ 60 % (r. 910-911) | **non misura niente** | 3,5 % è il valore di oggi; ≥ 60 % è vero per disegno. Sostituire con la prova vera di `regole-gioco.md` §2.3 fatta da un critico sulla schermata (coperto il marchio: si capisce che il telefono è la racchetta?) e con «telefono-racchetta disegnato ≥ N % dello schermo». |
| Percorsi **non contati** | — | Famiglia che si passa il telefono (cambio persona dopo la partita); persona nota con telefono nuovo; persona nuova con telefono noto; chi torna su iPhone nel browser; tempo per riprendere dopo un telefono che cade; un visitatore all'evento con la lezione «a ogni persona». |

---

## 4. Contraddizioni con le decisioni dell'utente e rischi

### 4.1 Decisioni datate cambiate senza dirlo (assenti dal §0.2, r. 70-78)

| Decisione (data, fonte) | Che cosa fa la bozza | Dove |
|---|---|---|
| 17/11 B64: **sì** a «Impostazioni doppie» tolte; Audio e Voci **restano in pausa**; Visuale in «Altre impostazioni» **e in pausa** (`docs/b64/ridondanze.md` r. 12; diagnosi r. 436, r. 502) | Toglie musica, voce e visuale dalla pausa e crea doppioni (durata, visuale, singolo o doppio tra campo base e Impostazioni) | r. 190, r. 425, r. 465, r. 656 |
| 17/11 B64: **no** alla mano in due posti, «la mano resta com'è» (diagnosi r. 909: riconfermare sì) | Sposta la mano in nome sul telefono, Impostazioni → Io, «⋯ Telefono» | r. 249, r. 382, r. 655 |
| 28/10: «il solo titolo grande è il nome del gioco» (diagnosi r. 883: riconfermare **sì**, Q5) e Q5 senza risposta | Marchio «piccolo in alto a sinistra» nel campo base | r. 114, r. 419 |
| 17/10: menu «lobby in stile console» scelto tra tre (diagnosi r. 879; la direzione A diceva «da chiedere al momento di unirlo», r. 1019-1020) | Il menu sparisce | r. 115 |
| 13/11 B44: icona del telefono che sale per tutti i modi (diagnosi r. 901: riconfermare per la webcam) | «Non l'icona del telefono» per la webcam, senza disegno | r. 383 |
| 10/11 «Nuovo giocatore» e 13/11 card «va bene così» (diagnosi r. 891, r. 898: riconfermare sì) | Tolti a casa | r. 220 |

Le ultime due sono coperte in parte dalla risposta del 25/11 («a casa niente regole dello stand»), ma per onestà vanno
nel §0.2 con quella data. Le prime quattro non sono coperte da nessuna risposta del 25/11 (`PRODOTTI` §4.2 risponde a
Q1, Q3, Q4, Q6; non a Q2, Q5).

### 4.2 Preferenze dell'utente

- **Telefono che conduce a casa** (25/11): rispettato nel flusso (r. 31-33, §3.6). Due punti lo indeboliscono: «Gioca ›»
  acceso che non avvia (r. 451) e la pausa dal telefono che nessuno scopre (la lezione non la insegna, r. 142). In pratica
  la pausa resterà Esc al computer, cioè il mouse.
- **Operatore all'evento**: rispettato (§1.2, §1.9, §2.2). Ma il modello «evento» porta in un evento vero messaggi, pausa,
  stato del telefono e fine partita mai provati con il pubblico, mentre «oggi» ha 912 partite vere. Va scritto che il
  prossimo evento parte da «oggi» con singole voci accese una per una, e che il passaggio a «evento» è una scelta
  dell'utente (r. 810 lo accenna solo per la fiera).
- **Calibrazione «Giocando» da tenere** (19/11): tenuta e salvata (r. 483-486). Rischio non coperto: la prova saltata
  (r. 155) che diventa «fatta per sempre». Va scritto: prova saltata = non salvata, si rifà alla partita dopo (una volta),
  e il gioco lo dice in una riga.
- **Testi falsi** (D9) e **marchi di terzi** (D8): RIPRESA §4.9 li chiede «in ogni caso». La bozza tiene la fiera
  identica anche lì. Va fatta all'utente una domanda precisa: «Correggo anche in fiera i testi falsi quando il telefono
  cade?» (sono un difetto, non una scelta grafica; U20 viene dalla fiera).

### 4.3 Rischi per bambini, famiglie, eventi

- **Bambini: pausa per sbaglio.** Tra un punto e l'altro un bambino abbassa il telefono e lo guarda: si accende «Pausa»
  per 3 s (r. 541-543), il palmo o un dito lo tocca, la partita si ferma. La regola del tocco vero (r. 612-614) non vale
  per «Pausa». Il criterio del P4 misura «0 accensioni durante i colpi» (r. 961), non tra i colpi, dove il rischio sta.
- **Bambini: servizio e pausa sullo stesso tocco.** Al servizio il tocco lancia la palla (r. 544, r. 601). Chi aspetta
  di servire sta fermo e spesso guarda il telefono: il pulsante «Pausa» può comparire proprio lì.
- **Bambini: prova saltata** con «Salta ›» dopo 1 s: profilo vuoto salvato (vedi sopra).
- **Bambini: livello di base.** «Su misura» (motore `evento`) è il livello di base ed è più difficile di «Media» (diagnosi
  r. 336-337). Un bambino alla prima partita, se nessuno cambia, gioca il livello più duro dei tre comuni.
- **Bambini: leggere.** Tutti gli aiuti in partita sono scritte (la voce è solo inglese, per regola). Un bambino che non
  legge ha solo l'anello. Un segno grafico per «presto» e «tardi» (accanto alla parola) costa poco e aiuta.
- **Famiglie: turni con un telefono.** Il percorso più frequente in una famiglia («adesso tocca a me») non è contato: fine
  partita → «Cambia» → campo base al computer → «Cambia persona» → elenco → poi il telefono; per una persona nuova anche
  lezione e prova. Togliendo «Nuovo giocatore» (r. 220) la bozza non dà una strada rapida. Proposta: sulla fine partita
  casa, «Gioca un altro» a testo (non pieno) e sul telefono «Non sei Ada?» anche alla fine partita; contare il percorso.
- **Famiglie: persona sbagliata.** Se ogni membro ha il suo telefono, il telefono che si collega dovrebbe proporre la sua
  ultima persona; la bozza propone «l'ultima persona del computer» (r. 460). Rischio di usare il profilo di Ada con
  Marco, cioè una calibrazione sbagliata.
- **Famiglie: Wi-Fi di casa.** «Rete lenta» mette in pausa dopo 2 s (r. 625): con una rete debole pause continue, che a
  un genitore sembrano un gioco rotto. Serve un tetto (per esempio dopo 3 pause in un minuto: una frase sola che
  propone di avvicinarsi al router e smette di fermare per 200 ms di buco).
- **Eventi:** il campo base evento non dà grandezze per il visitatore a 2-4 m; la lezione «a ogni persona con un
  telefono non dello stand» (r. 136) allunga ogni visita senza un numero; l'evento nuovo eredita schermate mai provate.

### 4.4 Ordine dei blocchi contro le priorità della diagnosi

La diagnosi mette **la partita prima di tutto** (principio 1, diagnosi r. 830; «11 punti su 24 dei collaudi in partita,
nessuno nel menu», r. 87-88). La bozza fa: P2 campo base, P3 memoria, P4 comandi, e solo P5 la partita (r. 966). P5 non
dipende da P2-P4 (messaggi e aiuto sul tempo stanno nella partita). D8, «da correggere in ogni caso», è nel P8.

---

## 5. Le 10 correzioni più importanti (in ordine)

1. **Spostare la partita (P5) subito dopo le fondamenta (P1), e i marchi della guida (parte del P8) insieme a P1.**
   Dove: §6, r. 868-1034. Correzione: ordine P1 → P5 → P2 → P3 → P4 → P6 → P7 → P8, con «guida e tutorial senza marchi»
   tolti dal P8 e messi in un blocco piccolo P1.b. Motivo: principio 1 della diagnosi, 11 punti su 24 dei collaudi, D8
   «in ogni caso».

2. **Mettere nel §0.2 le decisioni cambiate senza dirlo.** Dove: §0.2 r. 70-78. Correzione: aggiungere sei righe — pausa
   senza musica, voce e visuale (17/11 B64); doppioni di durata, visuale e singolo/doppio (17/11 B64, sì a togliere i
   doppioni: meglio toglierli dalle Impostazioni e lasciarli solo nel campo base e in pausa); mano spostata (17/11);
   marchio piccolo (28/10 e Q5); menu sostituito (17/10); indicazione del servizio per la webcam (13/11 B44). Ognuna con
   la sua voce del pacchetto e la domanda all'utente a scelta, con la consigliata per prima.

3. **Proteggere la pausa «guardando il telefono».** Dove: §3.4 r. 541-545, §3.6 r. 602 e r. 612-614, P4 r. 952 e r. 961.
   Correzione: la regola del tocco vero vale anche per «Pausa»; nessuna offerta di pausa quando chi tiene il telefono è
   «Al servizio» o nei 1,5 s dopo un colpo; criterio P4 sulle sessioni registrate **tra un punto e l'altro**: accensioni
   per sbaglio ≤ 1 ogni 10 partite e 0 pause senza tocco vero; insegnarla nella lezione (una scheda o una riga: «Per la
   pausa guarda il telefono»), altrimenti il telefono non conduce davvero.

4. **Un solo avvio quando il telefono c'è.** Dove: §3.1 r. 451, §3.10 r. 671. Correzione: con il telefono collegato e i
   sensori spenti, «Gioca ›» è spento con il perché «Sul telefono tocca «Sono pronto»» (4,6 cqh); il mouse resta
   alternativa vera solo con webcam o mouse scelti. Nel glossario «avviare» = «Sono pronto»; «Continua come Ada» è la
   scelta della persona, non un secondo avvio (o lo è solo nel browser, perché serve il clic del suono: scriverlo).

5. **Prova saltata = non salvata.** Dove: §1.4 r. 155, §3.2 r. 479-486, P3 r. 928. Correzione: se la prova è saltata o
   finisce senza colpi utili, il profilo non si salva e la prova si ripropone alla partita dopo (una volta), con la
   riga «La prova serve al gioco per imparare il tuo colpo». Prova di unità: prova saltata → `trialDue` vero la volta
   dopo.

6. **Numeri obiettivo onesti.** Dove: §2.4 r. 381-407, P2 r. 907, P3 r. 931, §3.2 r. 479. Correzione: prova 16-22 s
   (come visto) ovunque; guadagno della prima volta 6-10 s; criteri sul tempo **escluso la prova** (≤ 9 s); (c) con
   colonne separate installer / browser Android / browser iPhone; (c) pagina chiusa tolto finché non c'è un modo
   progettato per riaprire la racchetta (o progettarlo: icona sulla schermata Home); contare i percorsi mancanti
   (famiglia, telefono nuovo, persona nuova su telefono noto, evento con lezione).

7. **Criteri del volto che chiedono un cambiamento.** Dove: P2 r. 910-911, §3.1 r. 432-435. Correzione: togliere «marchio
   ≤ 3,5 %» (è oggi) e «≥ 60 %» (vero per disegno); mettere la prova «copri il marchio» fatta da un critico sulla
   schermata nel formato di `regole-gioco.md` §2, e una misura dell'elemento solo nostro (il telefono-racchetta disegnato,
   in P0, visibile anche con il telefono già collegato). Fare il giro 1 della critica sulle schermate delle direzioni
   d1-d3 prima di chiudere il progetto.

8. **Percorso della famiglia.** Dove: §1.8 r. 220, §3.5, §3.6 r. 605, §2.4, P3 r. 923-924. Correzione: sulla fine partita
   casa «Gioca un altro» (testo, non pieno) che apre «Chi gioca?» con le persone salvate; sul telefono «Non sei Ada?»
   anche a fine partita; il telefono che si collega propone la sua ultima persona; percorso contato (obiettivo: cambio
   persona nota ≤ 2 azioni, 0 spostamenti).

9. **Completare la tabella dei messaggi e il loro posto.** Dove: §3.3 r. 495-517, P5 r. 974-976. Correzione: righe per
   «Buono», «Super!», «Perfetto ma fuori/in rete», doppio fallo, servizio in rete; frasi causali solo quando il voto
   spiega l'esito (altrimenti solo il fatto: «Palla fuori»); posto in 1ª persona (in basso al centro, sopra la racchetta);
   criterio «0 fotogrammi con il messaggio sopra la palla nell'ultimo 0,5 s prima del colpo»; sul portatile perché a
   6 cqh o una riga nella lezione sulla distanza (4,6 cqh si legge a 1,5 m).

10. **Livello e misura dell'online come domande, non come «dopo».** Dove: §3.8 r. 640-645, §4.2 r. 789, §5.1 r. 838-843.
    Correzione: «Su misura» con una riga vera («Si adatta durante le partite lunghe») o scelta di base «Media» per la
    prima partita; un solo asse nei nomi (per esempio «Lenta · Media · Veloce · Leggenda» più l'interruttore «Si adatta»);
    registro anonimo e misura del tempo con un telefono vero messi come domanda all'utente con data e come blocco
    (senza, D2 e tutti i numeri del §2.4 restano non verificabili). In più, dimenticati da recuperare: il falso
    «Telefono scollegato» nell'esercizio dell'Allenamento (D22, `natpf_training.js:684`) nel P4 o P6, e `intro.mp4`
    senza `preload="auto"` nel P3 (D27).

---

## 6. Che cosa non ho verificato

Non ho aperto il gioco, né un browser, né un telefono: tutti i tempi sono somme dei valori citati da bozza e diagnosi.
Non ho rifatto le misure della diagnosi. Le affermazioni sul codice sono da lettura (`natpf_lang.js`,
`natpf_shot_feedback.js`, `natpf_trial_learn.js`, `racchetta.html`). Il rischio della pausa «guardando il telefono» è
dedotto dalla geometria della presa e dai dati di fiera sul palmo, non misurato.
