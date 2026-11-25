# Diagnosi unica · Tennis Simulator (ONLINE), con le parti comuni alla fiera

B85 · 25/11/2026 · **versione 2**, dopo la verifica avversaria e tre analisi aggiuntive · sola lettura sul repository
(ramo `natpf-simulator`, commit `d483f8b`).

Questo file riunisce sei analisi, lo studio di TasteSkill, quattordici verifiche (sette «riproduci», sette «contesta») e
tre analisi aggiuntive: percorsi visti nel gioco vivo (extra-1), partite vere e collaudi dell'utente (extra-2), contesti
d'uso e decisioni dell'utente (extra-3). Non ripete il lavoro sui colori del B84 (`docs/b84/critica.md`). Qui si parla
di **struttura**: che cosa c'è, dove sta, in che ordine arriva, chi comanda e da dove si guarda.

## 0. Come leggere

**Che cosa cambia rispetto alla versione 1.**

- I problemi hanno numeri nuovi, in ordine di importanza. La corrispondenza è nel §0.3.
- Cinque problemi sono tolti: la verifica ne ha smentito la tesi (§7). I fatti veri che contenevano sono passati ad altri.
- Tre lacune sono chiuse. I cinque percorsi dedotti ora sono visti (extra-1). Ci sono i numeri di 912 partite vere e i 24
  punti dei collaudi dell'utente (extra-2). «Online = a casa, da solo» era un'ipotesi senza prova (extra-3).
- La partita sale in cima: è lì che le persone vere sbagliano.
- Ogni causa che viene da una decisione dell'utente porta la data.

### 0.1 Fonti e sigle

| Sigla | Che cosa | File (relativi a `b85/`) |
|---|---|---|
| TS1-TS16 | controlli TasteSkill sul gioco vivo | `taste/studio.md`, `taste/controlli.md`, `taste/regole-gioco.md` |
| F, C, G, P, T, R | le sei analisi: flussi, contenuti, gerarchia, partita, telefono, riferimenti | `analisi/*.md` |
| X1.1-X1.13 | percorsi visti: chi torna, rigioca, webcam, minigioco, allenamento, link sul telefono, mancino | `analisi/extra-1.md`, `aggiunte/percorsi/` |
| X2.1-X2.11 · N1-N19 · U1-U24 | problemi dai dati veri · numeri delle fiere · punti dei collaudi dell'utente | `analisi/extra-2.md`, `aggiunte/dati-veri.md`, `aggiunte/dati-tipici.mjs` |
| X3.1-X3.8 · C1-C5 | contesti d'uso, 33 decisioni dell'utente, prove «copri il marchio» e «volto» | `analisi/extra-3.md`, `aggiunte/contesti.md` |
| inventario | passo 1 del metodo TasteSkill per le schermate d'uso (dati e compiti) | `aggiunte/inventario.md` |
| ex D1-ex D28 | i problemi della versione 1 | §0.3 |
| riproduci-N, contesta-N | verifiche: N=1 ex D1-D4, 2 ex D5-D8, 3 ex D9-D12, 4 ex D13-D16, 5 ex D17-D20, 6 ex D21-D24, 7 ex D25-D28 | `verifica/` |

Le righe di codice sono del repository (`natpf-tennis/src/natpf/` quando il percorso è corto).

### 0.2 Stato, prove, contesti, gravità

- **confermato**: le due verifiche l'hanno rifatto; reggono tesi e gravità.
- **conteso**: una verifica lo conferma, l'altra ne smentisce una parte. Scrivo il motivo e la correzione.
- **nuovo**: viene dalle analisi aggiuntive, con prove sue (registri, schermate, dati), ma nessuna seconda verifica l'ha rifatto.
- **non verificato**: gravità bassa, nessuna verifica l'ha rifatto.

**Visto** = misurato o fotografato nel gioco vivo (edizione generica, telefono simulato, webcam finta di Chromium).
**Dedotto** = letto nel codice o calcolato. **Dati veri** = numeri delle fiere del 13-19/11: sono FIERA, ma sono gli
unici su persone vere. «Guardata» = schermata aperta e vista per questa diagnosi.

**Contesti** (`aggiunte/contesti.md`): C1 casa da soli, C2 casa in due, C3 amico a distanza, C4 evento con operatore,
C5 campo esports FITP (significato non chiaro). Per ogni problema scrivo se vale ovunque o se **cambia segno**: difetto
dove non c'è operatore, scelta giusta all'evento. Quelli non si correggono «per l'online»: si decidono per edizione (D5).

**Gravità**: alta = blocca o allunga molto il compito principale, o espone qualcosa che non deve esserci; media = confonde
o fa perdere tempo; bassa = rifinitura.

**Non provato da nessuno**: telefono vero, iPhone, webcam vera con una mano, rete tra due computer via internet,
televisore vero e taglio dei suoi bordi, ledwall, Windows (Bahnschrift), voce, vibrazione, lettura del QR da lontano,
persone a casa, schermi 16:10, 4K con scala 2, ultrawide, pagina del telefono in WebKit.

### 0.3 Numeri nuovi e vecchi

| Nuovo | Da | Nuovo | Da |
|---|---|---|---|
| D1 feedback in partita | ex D18, X2.8 | D16 gioco aperto sul telefono | ex D22, X1.6, X1.7 |
| D2 errore di tempo senza aiuto | X2.2, X2.3, X2.4 | D17 volto del prodotto | X3.3, X3.4, X3.5 |
| D3 prova fuori dalla partita | ex D1, X1.3, X1.12, X2.5 | D18 parole e nomi di riserva | ex D24, X2.7 |
| D4 dopo il campo serve il mouse | ex D3, X1.1, X1.2, resti di ex D4 ed ex D13 | D19 due «Come si gioca» | ex D10 (spiegazioni) |
| D5 l'edizione cambia solo il marchio | ex D17, X3.2, X3.7 | D20 pagine da vicino in px | ex D13 (prima parte) |
| D6 chi torna rifà tutto | ex D2, X1.4, X1.5 | D21 l'avversario non serve | ex D19 |
| D7 livello per età | ex D16 | D22 Allenamento | X1.8, X1.9 |
| D8 marchi nella guida | ex D10 (marchi) | D23 catalogo | ex D15 |
| D9 telefono che cade | ex D9, X2.6 | D24 «Indietro» e finestre | ex D8, resto di ex D14 |
| D10 online non misurato | X2.1, X2.11, X3.8 | D25 fuoco e contrasto | ex D25 |
| D11 impostazioni | ex D5, X1.13 | D26 pagina del telefono | ex D23 |
| D12 in due | ex D7, X2.10 | D27 risorse | ex D27 |
| D13 fine partita | ex D11, X3.6, X2.9 | D28 tastiera a schermo | X1.10 |
| D14 pausa | ex D20 | D29 solo fiera | ex D28 |
| D15 senza telefono | ex D6, X1.11 | **tolti (§7)** | ex D4, ex D12, ex D14, ex D21, ex D26 |

---

## 1. Riassunto per l'utente

1. **Il generico non è «il gioco di casa» dimostrato.** Nessun documento dice per chi è. Due cose sono certe. Non ha un
   operatore (`stand: false`, `edizioni/generico.js:27`). Ed è la base di ogni evento: un pacchetto cambia marchio,
   personaggi e arena, non le schermate. Menu e fine partita del generico sono quelli della fiera, scritta per scritta (18
   su 18, 34 su 34). Dieci problemi sono difetti senza operatore e scelte giuste all'evento: vanno decisi per edizione (D5).
2. **Le persone vere sbagliano in partita, non nei menu.** Nei collaudi dell'utente 11 punti su 24 riguardano la partita,
   nessuno il menu. Dopo un punto il motivo sta in una fascia da 15 px; l'esito del colpo compare a 380-780 px dalla palla (D1).
3. **L'errore più frequente quasi non ha aiuto.** È colpire troppo presto: 84-91 % dei colpi a Torino, ancora il doppio
   dei ritardi dopo la correzione. Il segnale del momento giusto era acceso al più in 17 partite su 325. Il consiglio di
   fine partita è calcolato e nascosto. Online la correzione del tempo usata in fiera non c'è (D2).
4. **La prova sta fuori dalla partita.** Tutorial e scambi di prova sono tappe del menu. La prima volta si esce dal campo
   per scegliere e si rientra: 33-40 s dal menu alla prima palla, il 27-40 % di una partita da un game. Poi circa 18 s di
   scambi a ogni partita, anche per chi ha appena giocato. Il 12/11 l'utente aveva scritto «la farò una volta» e «poi parte
   il match vero» (D3).
5. **Dopo il campo serve il mouse.** Pronto, fine partita e Risultato arrivano quando chi gioca è a 1,5-3 m. Le scritte
   delle azioni sono a 2,1-2,6 cqh, cioè leggibili fino a 0,7-0,9 m su un portatile, e i pulsanti si premono solo con il
   mouse. Rigiocare costa 2 clic, 2 spostamenti e 24 s (D4).
6. **Chi torna rifà tutto**: 10-11 azioni e 41 s dal menu, come la prima volta. Il telefono rimasto aperto non si
   ricollega (D6).
7. **Tre problemi che chi gioca vede subito.** Il livello si sceglie per età, e «Ragazzo» spegne il segnale senza dirlo
   (D7). La guida mostra i loghi di un circuito professionistico reale in ogni edizione (D8). Quando il telefono cade, il
   computer dice cose false e mette il rimedio lontano dalla mano (D9).
8. **L'online non si misura e non è pubblicato per il browser.** Il registro è spento nel generico; lo zip web è quello
   della fiera (D10).
9. **Il volto del prodotto è il marchio.** Coperto il marchio, il menu è quello di un gioco sportivo qualsiasi. Il
   telefono-racchetta, l'unica cosa che nessun evento può togliere, è la scritta più piccola (D17).
10. **Che cosa ha tolto la verifica, e che cosa resta da fare.** Tolti cinque problemi come erano scritti: menu vetrina,
    Pronto a cinque domande, nessun telaio, telefono coperto, nessuna accessibilità (§7). Molte cause erano decisioni
    dell'utente non citate: ora hanno la data. La struttura che funziona c'è già in fiera (una pagina, 1-2 clic e 2 tocchi).
    Con il CSS si risolve poco: servono l'ordine dei passi, la memoria, chi conduce e voci nuove nel pacchetto
    dell'edizione. Prima di scegliere una direzione servono sei risposte dell'utente (§5.4).

---

## 2. Problemi

Ordine di importanza. Prima la partita (dove si sta e dove si sbaglia), poi flussi e architettura, poi gerarchia,
parole e rifiniture. Prodotto: per chi vale oggi. Si riprogetta l'ONLINE; la FIERA si segnala e resta com'è.

### Partita

#### D1 · In partita il gioco dice in grande chi ha fatto il punto, e in piccolo e lontano perché
**Partita · alta · ENTRAMBI · conteso · vale in tutti i contesti** · fonti ex D18 (P1, P2, P5, P10, P11, P15, G19, R10,
C24), X2.8, U4, U5, U13-U17, U19, U23, U24

- **Cosa non funziona.** Il feedback è diviso in cinque scritte (esito del colpo, gesto, punto, segnale, energia), ognuna
  con posto e taglia sua. Dopo il punto la scritta grande dice chi l'ha vinto, che il tabellone dice già. Il motivo sta
  in una fascia piccola. L'esito del colpo sta nell'angolo, lontano dalla palla. Il colpo a vuoto entra nel motivo solo
  nello stesso schermo.
- **Visto** (`verifica/riproduci-5/misure-feedback*.json`, `shots/d18-*.jpg`).
  - Su 34 colpi l'esito sta sempre in basso a sinistra (16,8 + 10,1 px, 0,88 s), da 379 a 783 px dalla palla, mediana 571.
  - Dopo il punto «PUNTO DELL'AVVERSARIO» a 76 px, sull'84 % della larghezza; il motivo in una fascia da 15 px. Dopo un
    colpo a vuoto la fascia dice «Palla non presa» (`verifica/riproduci-5/shots/d18b-punto-perso-1.jpg`, guardata).
  - A 1080p cifre del tabellone 3,24 cqh, «Al meglio di 3» 1,65, Energia 1,8, fascia del motivo 1,39 cqh (soglia 2,6).
  - «Fuori · troppo presto» e la scritta del punto stanno insieme 0,44 s. Il «Troppo presto» di un colpo a vuoto sparisce
    quando arriva la scritta del punto.
- **Dati veri (FIERA).** Nei collaudi dell'utente 11 punti su 24 sono qui, nessuno sul menu (`aggiunte/dati-veri.md` §2).
  Il proprietario non ha capito quattro segnali: il servizio che passava di mano (U10), il cerchio bianco (U17), «Fuori»
  detto prima della caduta (U15), dritto e rovescio «invertiti» (U23). Un colpo a vuoto ogni 5 colpi (N8); un colpo su
  tre dal lato opposto alla palla (N12). Il codice stesso dice che il voto più frequente è «Anticipo» (`natpf_timing_cue.js:2`).
- **Verifica: conteso.** (1) Tra «Vincente dell'avversario» e «Troppo tardi» non c'è contraddizione: è lo stesso fatto
  visto da due lati. Il difetto è un motivo incompleto, dal lato sbagliato; il B20 l'aveva corretto solo nello stesso
  schermo. (2) Le scelte criticate nascono da segnalazioni dell'utente: l'esito nell'angolo perché «nel 2v2 i nomi dei
  colpi ostruiscono la visuale del campo» (06/11); chi vince in grande perché voleva sapere «chi ha sbagliato, chi vince»
  (23/10). Ogni rimedio deve rispettarle. (3) «Scambio caldo», «Affaticato», la palla corta già passata e «Al servizio»
  nell'esercizio di dritto sono dettagli: tolti dal problema. Alta vale per la parte centrale: perché del punto ed esito del colpo.
- **Causa strutturale.** Cinque moduli nati in tempi diversi (`natpf_shot_feedback.js`, `natpf_gesture_hud.js`,
  `natpf_point_call.js`, `natpf_timing_cue.js`, energia). Nessuno compone una frase sola: che cosa è successo e perché.
  Ogni richiesta dell'utente sulla partita è stata risolta con un segnale in più, nel suo posto (X2.8). Il motore sa del
  colpo a vuoto, ma il motivo lo usa solo nello stesso schermo (`natpf_point_call.js:44-56`). Le analisi usavano un
  telefono simulato che sbaglia meno di una persona: per questo la versione 1 aveva messo la partita dopo i menu.

#### D2 · Colpire troppo presto è l'errore più frequente, e il gioco quasi non aiuta
**Partita · alta · ENTRAMBI (online peggio) · nuovo · vale in tutti i contesti** · fonti X2.2, X2.3, X2.4, ex D16 (parte),
ex D18 (segnale), N6, N7, N19

- **Cosa non funziona.** Per il tempo del colpo il gioco ha tre aiuti: il segnale del momento giusto, il consiglio di
  fine partita, la correzione del tempo. Il segnale è spento nello stesso schermo e con «Ragazzo», e la sua scritta dura 3
  palle. Il consiglio è calcolato e non si mostra. La correzione vale solo in fiera.
- **Dati veri (FIERA).** Torino, senza correzione: 84-91 % dei colpi in anticipo, «Perfetto» nel 23 % dei top spin, un
  anticipo costante di circa +120 ms che «fa pensare a un errore di sistema» (`docs/b36/misure-torino.md:29-32`,
  `:59-63`). 18-19/11, con la correzione: anticipo 50,3 % contro 24 % di ritardo (`docs/b71/registro-tempo.md:52-57`).
  Segnale acceso al più in 17 partite su 325: spento nelle 292 dello stesso schermo, nelle 14 con «Ragazzo», nelle 2 a
  Leggenda (`docs/b73/misure-fiera-18-19.md:38-39`). Il proprietario non aveva capito l'anello finché non è arrivata una
  scritta (`docs/b37/collaudo-13-11-bis.md:205-216`).
- **Dedotto (codice, verificato per questa diagnosi).** `natpf_phone_racket.js:284-285`: la correzione di 100 ms vale
  solo con `natpfUi.fiera.on`; `natpf_fiera.js:33-35`: «nel gioco generico la modalità fiera non c'è». Il «Perfetto» più
  largo vale solo in fiera (`natpf_skill.js:466-468`, `game_engine.js:2447-2448`). `natpf_timing_cue.js:68-73`: segnale
  acceso di base solo per `bambini` ed `evento`, mai nello stesso schermo. `natpf_match_stats.js:215`: il consiglio
  (`tipsOf`) entra nella vista e nessun file lo legge. Nella partita tipica sarebbe «Aspetta un attimo la palla: tanti
  colpi in anticipo» (`aggiunte/dati-tipici.mjs`).
- **Non misurato.** Che l'anticipo ci sia anche online: lo deduco dalla forma dell'errore in fiera. Online non c'è registro (D10).
- **Causa strutturale.** Le correzioni del tempo sono legate alla modalità fiera «per prudenza» (`misure-torino.md:65-66`),
  non al canale: l'online le perde senza che nessuno l'abbia deciso. Il segnale dipende dal livello, non dall'errore di
  chi gioca. Il consiglio è nascosto per **decisione dell'utente del 13/11** (B35: «mai numeri negativi… niente "cosa
  migliorare"», `natpf_match_stats.js:224-229`), pensata per il visitatore che gioca una volta. Online la stessa persona
  rigioca: un consiglio sul tempo, detto in positivo, è quello che le serve. Va chiesto all'utente.

### Flussi e architettura

#### D3 · La prova sta fuori dalla partita: la prima volta si esce dal campo e si rientra, poi si rifà a ogni partita
**Flussi · alta (prima partita; media per chi rigioca) · ONLINE · conteso · vale senza operatore; all'evento la pagina
della fiera va dritta in campo, ma anche lì la prova dura circa 19 s** · fonti ex D1 (F1, F14, F22, P9, R1, TS9), X1.3,
X1.12, X2.5, X3.7 (parte), scambi di ex D2 ed ex D11

- **Cosa non funziona.** Tutorial e scambi di prova sono tappe del menu, non l'inizio della partita. La prima volta: menu
  → modalità → racchetta → collega → campo (tutorial e scambi, una visita sola) → si esce a «Pronto per la partita» →
  conto → si rientra in campo. A ogni «Gioca ancora» o «Rivincita» gli scambi si rifanno. «Riprova» del minigioco invece
  non li rifà, e nemmeno la rivincita chiesta dai telefoni nello stesso schermo: tre «ancora», due regole. La barra delle
  tappe non nomina tutorial e scambi; in Minigiochi e Classifica mostra «1 2 3 4» senza nomi (`natpf-ui.css:584-586`).
- **Visto.**
  - Prima volta: 9 azioni (5 sul computer, 4 sul telefono) e 9 stati. Dal menu alla prima palla 33 s senza esitazioni
    (`verifica/riproduci-1`, `contesta-1`), 39,6 s nello script di extra-1 (`aggiunte/percorsi/tocchi-a-base.log`). Il
    menu resta nascosto da −2,5 s a +21,9 s rispetto a «Tutto chiaro».
  - Tempo morto: due conti di fila (6,3 s), il conto prima della partita (3 s), la pagina Pronto. 16-22 s sono colpi veri.
  - «Gioca ancora» 23,9 s e «Rivincita» 24,0 s dal clic alla prima palla, con 6 palle di prova
    (`aggiunte/percorsi/tocchi-rigioca.log`; `foglio-rigioca.jpg`, guardato). «Riprova» del minigioco: 4,1 s, niente
    scambi (`tocchi-minigioco.log`).
  - Con la webcam da «Gioca» al servizio passano 5,2 s, senza tutorial, scambi né conto (`tocchi-webcam-tempi.log`): il
    percorso più corto è quello senza il telefono, che è l'identità del prodotto.
- **Dati veri (FIERA).** 1.924 colpi di prova su 7.542 (25,5 %), 493 scambi da 3,9 colpi; in fiera la prova dura circa
  19 s, il 26 % di una partita da 74 s (`misure-fiera-18-19.md:37`, `misure-torino.md:10`). Prima del 19/11 il 49 % degli
  scambi di prova non insegnava niente; dopo, la stima è 11 % (`docs/b71/gesti.md:10`, `:24-26`).
- **Verifica: conteso.** (1) «Si entra in campo due volte prima di scegliere» va letto così: una visita con due fasi,
  poi l'uscita a Pronto e il rientro. Il difetto è l'andata e ritorno. (2) Le scelte dopo il campo sono la correzione
  chiesta dall'utente al collaudo del 13/11 (B35: la partita partiva «senza poter scegliere niente»). Non è una regola
  dello stand: in fiera dopo gli scambi si va dritti alla partita. La richiesta era poter scegliere, non scegliere dopo
  il campo. (3) Gli scambi sono la calibrazione «Giocando», «importantissima» per l'utente (19/11, B71). (4) La
  preparazione è il 27-40 % della partita (28,8 s su 72,8-105,8 s), non metà. (5) Chi rigioca nello stesso caricamento
  non rifà QR, intro e tutorial: rifà livello e scambi. (6) In fiera la pagina unica fa risparmiare clic allo staff, non
  tempo. Gravità alta per la prima partita; media per chi rigioca (circa 18 s su 74).
- **Causa strutturale.** La prova è una pagina del menu (`natpf_lobby.js:990-1014`, `_pageTrial`, `toPage`). Le parole
  dell'utente del 12/11 erano: «La farò una volta e poi farò giocare tante persone diverse… si parte con qualche
  scambio… e poi dopo circa 10-15 secondi di scambi, parte il match vero» (`docs/b28/calibrazione-giocando.md:3-8`). Cioè
  la prova come inizio della partita, una volta per persona. Gli agenti l'hanno scritta «A ogni partita si riparte da
  capo» (`PROJECT_MEMORY.md:167-170`), anche per chi gioca da solo (X3.7). Ogni passo l'ha aggiunto un blocco diverso
  (B16, B28, B35, B59), senza un tetto al tempo totale.

#### D4 · Dopo il campo serve il mouse: le schermate che arrivano in campo si leggono e si comandano da vicino
**Flussi · alta · ONLINE · conteso (ex D3) e nuovo (X1.1, X1.2) · vale senza operatore; all'evento l'operatore sta al
mouse** · fonti X1.1, X1.2, ex D3 (T2, T3, T4, R5), ex D13 (seconda parte), resti di ex D4 (F23, C2, G7, TS3)

- **Cosa non funziona.** Cinque schermate che chiedono una decisione arrivano mentre chi gioca è in campo con il telefono
  in mano: Pronto (dopo gli scambi), fine partita, Risultato del minigioco, menu dopo l'Allenamento, scambi di prova. Le
  scritte delle azioni sono a 2,1-2,6 cqh e i comandi stanno solo sul computer. Ogni partita finisce con il giro campo →
  mouse → campo. In Pronto ci sono due avvii con due istruzioni diverse. In pausa il telefono dice ancora «Gioca!».
- **Visto.**
  - Pronto compare alla fine degli scambi in 5 giri su 5. «Scegli la partita e premi «Gioca»» 2,08 cqh, «Telefono: scrive
    il nome» 2,10, «Gioca ›» 2,64: su un portatile da 15,6" si leggono fino a 0,68-0,86 m
    (`aggiunte/percorsi/shots/a-base/12-pronto-pc.jpg`, guardata; calcolo in `aggiunte/percorsi/tabella-3.2.md` §B).
  - Fine partita: «Gioca ancora» 4,02 cqh (1,31 m). Risultato del minigioco: «Riprova ›» 2,64 cqh (0,86 m). Da 1,5 m sul
    portatile servirebbero 4,6 cqh.
  - Rigiocare: 2 clic e 2 spostamenti a ogni giro. Il telefono dice solo «Partita finita: guarda il computer.» (al
    Risultato «Guarda il computer per iniziare.») e offre Ricalibra, Ricollega, Scollega (`foglio-rigioca.jpg`,
    guardato; `racchetta.js:341`).
  - In Pronto il computer scrive «Scegli la partita e premi «Gioca»» con «Gioca» acceso. Il telefono chiede il nome e poi
    «Sono pronto», che avvia la partita in 0,1 s. Premendo «Gioca» sul computer il nome si salta senza dirlo
    (`verifica/riproduci-1`, `contesta-1`). Il titolo resta «Pronto per la partita» anche con il telefono scollegato.
  - In pausa il telefono scrive «Telefono 1 · Gioca!»: `phoneGamePhase` non conosce la pausa (`natpf_phone_racket.js:394-406`).
  - Dopo «Tutto chiaro» il computer mostra «Telefono di nuovo pronto · Si riprende tra 2…» e il telefono «Aspetta ·
    Partita ferma sul computer», senza nessuna partita in corso.
- **Verifica: conteso** (sull'ex D3). Falso che «il telefono in mano non comanda»: «Sono pronto» avvia la partita
  (richiesta dell'utente del 13/11, B41.6), e dal telefono si sfoglia e si chiude il tutorial, si scrive il nome, si salta
  la prova. Falso che «nessuna riga dice dove guardare»: le righe ci sono in 9 passi su 12. «Conferma la racchetta» c'è
  solo nella calibrazione con i gesti, non nel percorso online. Restano veri la pausa che non arriva al telefono, la
  rivincita solo con il mouse, i due avvii in Pronto. Extra-1 aggiunge, visto, la distanza delle schermate che arrivano in campo.
- **Causa strutturale.** Modello della fiera: staff al mouse, visitatore con il telefono (B27, B41). «"Gioca" sul
  computer resta per lo staff» (`natpf_ready_go.js:10`) è una scelta del coordinatore, non dell'utente (X3.7). Pronto sta
  dopo gli scambi (decisione dell'utente del 13/11, B35). Le pagine sono in px, per 60 cm (`natpf-ui.css:595`). La
  rivincita dai telefoni esiste solo nello stesso schermo (`natpf_rematch.js:9-13`). Nessuno ha scritto da dove si guarda
  ogni schermata (TasteSkill, passo 1: `aggiunte/inventario.md`).

#### D5 · L'edizione cambia il marchio, non il modello: le regole dello stand arrivano nel generico
**Architettura · alta · ENTRAMBI · conteso (ex D17) e nuovo (X3.2, X3.7)** · fonti ex D17 (TS5, C5, C19, C20, P13), X3.1,
X3.2, X3.7, X3.6 (parole)

- **Cosa non funziona.** Un pacchetto d'edizione ha 12 voci: nome, titolo, descrizione, evento, partner, personaggi,
  arena, fisica, intro, stand, testi, id. Un solo interruttore, `stand`, accende o spegne sette funzioni insieme. Non ci
  sono voci per i modelli che cambiano l'esperienza: chi gioca (si ricorda o è nuovo), prova (una volta o a ogni partita),
  chi conduce (telefono o operatore), rivincita (subito o con la scelta), battuta, parole. Così le regole della fiera
  arrivano nel generico, e un cambio fatto «per l'online» arriverebbe anche al prossimo evento.
- **Visto.**
  - Stessa copia, due edizioni: menu con le stesse 18 scritte nello stesso ordine; fine partita con le stesse 34 (cambiano
    i numeri); Pronto con 24 in comune, cambiano solo Campo e Personaggio (`analisi/img/extra-3/foglio-copri-marchio.jpg`,
    guardato; `analisi/lavoro-extra-3/misure-tutto.json`).
  - Nelle Opzioni del generico: «Area: Intero · Ledwall 2×2 · Ledwall 3×2 · Calibra lo schermo…», Puntatore, la nota
    «?area=x,y,larghezza,altezza nell'indirizzo» (`verifica/riproduci-5/shots/d17-opzioni-alto.jpg`, `d17-opzioni-nota.jpg`).
  - Nello stesso schermo il riassunto dice «1 game · formato fiera · 3ª persona» (`FAIR_DEFAULT` vale `'split'`). In
    pausa c'è «Diagnostica · Registra la sessione». Il suggerimento di «❚❚» promette il pannello dello stand con una
    pressione di 3 s, che nel generico non fa niente (`natpf_stand_mouse.js:94`).
  - Fine partita del generico: «Livello Evento» due volte, «MVP della partita», «1° posto nella classifica di oggi»
    (`analisi/img/extra-3/generico-fine.jpg`).
- **Dedotto.** Il livello dopo «Rivincita», chiesto «in modalità evento quindi fiera»
  (`docs/coda/B41-parte-2-richieste-14-11.md:3`), vale in ogni edizione (`natpf_rematch.js:1-3`, verificato). Sette
  righe del registro dei prodotti dicono «FIERA (vale anche online)»: le ha scritte l'agente, non l'utente
  (`PRODOTTI_FIERA_E_ONLINE.md:45`, `:55`, `:58`, `:66`, `:68`, `:69`, `:70`). Matrice: 10 problemi su 28 della versione
  1 sono difetti senza operatore e scelte giuste all'evento (`aggiunte/contesti.md` §3).
- **Verifica: conteso** (sull'ex D17). Smentito il titolo «NATPF» del telefono online: il QR del generico porta
  `?ed=generico` e il titolo diventa «Tennis Simulator · controller smartphone» (B79.7). Classifica del giorno e
  minigiochi sono «sì» anche online nella mappa dei prodotti: non sono funzioni dello stand. «Bravo» con 0 punti è un
  difetto del testo, uguale nei due prodotti (`natpf_lobby.js:410`, in D13). Le righe dello schermo sono rimaste comuni
  apposta (`docs/b79/piano-separazione.md:96`), e «Puntatore Grande» serve anche su un televisore. Il contestatore dava
  media-bassa per le sole righe in più; con X3.2 il problema diventa la condizione per decidere per edizione gli altri
  dieci, quindi alta.
- **Causa strutturale.** Regola del B79: «un pacchetto non cambia il gioco, solo marchio, personaggi e stand»
  (`docs/b79/piano-separazione.md:196`). Prima del 16/11 ogni richiesta era per il prodotto unico, usato allo stand;
  dopo, «di base FIERA» non dice che cosa fare del generico. Due decisioni in sospeso: il white label «brandizzabile a
  seconda degli eventi» (decisione dell'utente del 18/11) e la domanda 2 di `PRODOTTI` §4 (funzioni dello stand online sì
  o no). Nessuno ha chiesto per chi è il generico (X3.1; domanda 1 di `PRODOTTI` §4, aperta).

#### D6 · Chi torna rifà tutto: il gioco non ricorda né la persona né il telefono
**Architettura · alta · ONLINE · conteso · vale dove la stessa persona torna (casa, postazione fissa); all'evento
«persona nuova a ogni partita» è giusto** · fonti ex D2 (F2, F3, R2, C23), X1.4, X1.5, resto di ex D12 (stato e «Continua»)

- **Visto.**
  - Computer ricaricato: 11 azioni (5 sul computer, 6 sul telefono) e 41,8 s dal menu: intro breve che vuole comunque un
    tasto, menu, modalità, racchetta, QR nuovo, tutorial, scambi (`aggiunte/percorsi/tocchi-torna-ricarica.log`).
    Sessione nuova del browser: 10 azioni e 41,0 s, con l'intro intera (`tocchi-torna-sessione-nuova.log`).
  - Il menu di chi torna è identico a quello della prima volta: nessun «Continua», nessuna ultima partita, nessuno stato
    del telefono (`aggiunte/percorsi/shots/torna-sessione-nuova/02-menu-chi-torna-pc.jpg`).
  - Delle 7 chiavi salvate dopo tre partite nessuna accorcia il percorso (`localStorage-dopo-tre-partite.json`). «Chi
    gioca» torna «Adulto» dopo una ricarica (`index.html:804`); il campo scelto resta.
  - Il telefono rimasto aperto dice «Connessione persa… inquadra di nuovo il QR. Riprovo da solo tra poco.» con
    «Riprova», ma il computer ricaricato non lo vede (`{"conn":false}`, `shots/torna-ricarica/02-dopo-ricarica-tel.jpg`).
    Dopo la chiusura del browser il telefono dice ancora «Collegato al computer · Pronto» per circa 10 s.
  - Minigiochi «Nessun record oggi: il primo è tuo», Classifica «Si azzera ogni giorno».
- **Dedotto (codice, verificato).** `site/js/tennis/link.js:101` crea una sessione nuova a ogni caricamento.
  `natpf_intro.js:72`, `:123`: intro intera una volta per scheda, poi breve, sempre con un tasto.
  `natpf_phone_racket.js:999`: tutorial «visto» solo in memoria. `natpf_lobby.js:131`: si riparte da «menu». Il
  collegamento che dura esiste già, ma solo per i telefoni dello stand.
- **Verifica: conteso.** «Chi rigioca rifà tutto» era falso: nello stesso caricamento rifà solo livello e scambi (in D3).
  Gli scambi a ogni partita sono decisioni dell'utente (12/11 B28, 13/11 B35) e i valori dello staff fissi nel generico
  sono del 23/11 (B79): vanno presentati come effetto di decisioni da riconfermare, non come svista. «Chi gioca» salvato è
  già una domanda aperta (`PROJECT_MEMORY.md:1188`). Alta per chi torna un altro giorno.
- **Causa strutturale.** Non esiste un modello di «chi torna»: per lo stand ogni partita è un visitatore nuovo, e il
  pacchetto non ha una voce per dire il contrario (D5). Il 13/11 l'utente ha detto dei telefoni dello stand «è inutile
  ogni volta collegare il telefono, scansionare un QR code e fare la calibrazione» (`docs/coda/B41-modalita-fiera-parte-1.md:3`):
  la stessa logica vale per chi usa sempre lo stesso telefono (domanda Q3).

#### D7 · Il livello: si sceglie l'età, si ottiene una difficoltà, con tre vocabolari e un segnale che si spegne senza dirlo
**Coerenza · alta · ONLINE (le parole anche in fiera) · confermato** · fonti ex D16 (C3, C4, F7, TS4, R14), X2.3 (parte),
resto di ex D26 (palla lenta)

- **Visto** (`verifica/riproduci-4/misure-fine-persa.json`, `misure-segnale.json`).
  - Bambino → livello `bambini`, Ragazzo → `casual`, Adulto → `evento`. Fine partita e classifica dicono «Evento»,
    «Facile», «Bambini»: nomi che le tessere non hanno.
  - Dopo una sconfitta con Adulto il gioco consiglia «prova il livello Facile», cioè la tessera «Ragazzo»; con Ragazzo
    consiglia «Bambini».
  - Il segnale del momento giusto è spento solo con «Ragazzo» (`natpf_timing_cue.js:68`), ma la fine partita con Ragazzo
    dice «colpisci quando l'anello diventa verde».
  - Esperto e Leggenda stanno solo in «Altre impostazioni». Nello stesso schermo le stesse tre parole sono una «fascia»
    senza etichetta; «Non è la difficoltà» sta solo nel suggerimento (`index.html:698`).
  - Una palla più lenta c'è solo con «Bambino» (`natpf_skill.js:152-166`).
- **Dedotto.** Online il formato di base è 1 game, e in 1 game «Evento» quasi non si regola (`docs/b18`). Evento è più
  difficile di Casual: adulti simulati 62-75 punti su 100 contro 84-95. Un adulto alle prime armi che vuole un avversario
  facile deve scegliere «Ragazzo», e perde il segnale.
- **Dati veri (FIERA).** In fiera la scelta funziona: lo staff guarda chi gioca (Adulto 16, Ragazzo 14, Bambino 1,
  Leggenda 2 su 33, N5). Ma 14 partite su 33 con «Ragazzo» avevano il segnale spento (N19). Online ci si dichiara da
  soli: il problema è dell'online.
- **Verifica: confermato** dalle due. Correzioni: «Chi gioca» è un'idea dell'utente del 12/11 («il gioco non può
  riconoscere un bambino, quindi lo chiede», `natpf_who.js:1-2`), non un ripiego per l'operatore. «Livelli per esperti» in
  un altro posto è decisione dell'utente del 17/11 (B64). La proposta «parole diverse per le due cose» gli è stata
  presentata il 17/11 e non l'ha scelta: la domanda va rifatta per l'online. Il problema era già scritto il 17/11
  (`docs/analisi/ridondanze-2026-11-17.md` §1).
- **Causa strutturale.** «Chi gioca» è uno strato sopra i livelli del motore (bambini, casual, evento, pro, leggenda:
  `natpf_who.js:20`), e i nomi interni escono nelle pagine fatte prima o dopo. Il segnale è legato al livello, non
  all'aiuto che serve (D2).

#### D8 · Guida e tutorial mostrano i loghi di un circuito professionistico reale e l'arena di Torino, in ogni edizione
**Coerenza · alta · ONLINE (e ogni evento diverso da Torino) · confermato dalle due verifiche (parte dell'ex D10)** ·
fonti ex D10 (C6, G10)

- **Visto.** Le 5 clip della guida (`natpf-tennis/public/guide/{run,hit,aim,serve,shots}.jpg`, commit `46943a8` del 18/10)
  sono girate nell'arena blu della fiera, con il logo di un circuito professionistico reale sulla rete e sui cartelloni
  (`analisi/img/contenuti/g13c-guida-clip-colpisci.jpg`, `g13d-guida-clip-altre.jpg`;
  `verifica/riproduci-3/d10-clip-hit-zoom-loghi.jpg`, guardata). Lo sfondo del tutorial in campo
  (`tutorial-sfondo-1.mp4`, fotogramma in `verifica/riproduci-3/d10-tutorial-sfondo-1-f3s.jpg`) mostra l'arena della
  fiera con «TORINO» e il tabellone «TU / CPU».
- **Dedotto.** Clip e sfondi non dipendono dall'edizione (`natpf_onboarding.js:62`, `natpf_tutorial_bg.js:13-15`), mentre
  `edizioni/generico.js:1-2` promette «nessun marchio di terzi». Nessun documento lo segnala. In un evento diverso da
  Torino le stesse immagini mostrano i marchi di un altro evento.
- **Causa strutturale.** La separazione delle edizioni (B79) non copre le immagini della guida e dello sfondo. Vincolo:
  niente clip video generate per i gesti (decisione dell'utente del 28/10): le immagini nuove vanno prese dal gioco, sui
  campi del generico.

#### D9 · Quando il telefono cade o si spegne, il computer dice cose false e mette il rimedio lontano dalla mano
**Telefono · alta · ENTRAMBI · confermato (ex D9) e nuovo (X2.6)** · fonti ex D9 (F11, F12, T6, T7, T8, C17, P8), X2.6,
U20, «Scollega» di ex D23, pausa del telefono di ex D20

- **Cosa non funziona.** Il collegamento ha due componenti (pagina «Collega» a 3 passi, pannello a 5 tappe). Lo stato ha
  quattro forme (pillola, nota, riquadro in campo, pannello con il QR). Ogni caduta ha un rimedio diverso, spesso
  sbagliato. La pausa del telefono che capita davvero, lo schermo spento per sbaglio, non è progettata.
- **Visto** (`verifica/riproduci-3/shots-b/d9-*.jpg`).
  - Caduta della rete: dopo 2,7 s il riquadro «Telefono 1: segnale debole» con il pulsante pieno «Ricollega il telefono»
    sul computer; dopo 10,5 s «Telefono 1 scollegato · si ricollega da solo»; dopo 30,5 s il pannello a 5 tappe si apre da
    solo sopra la partita, su «1 · Collega», con «riapri la pagina sul telefono, si ricollega da solo»
    (`d9-07-pc-pannello-dopo-caduta.jpg`, guardata). «Telefono 1» anche in una partita da soli.
  - Le tappe Impugna, Prova e Verifica nel percorso online non compaiono («Impugna» dura 0-10 ms). Nel pannello aperto in
    partita sono segnate come fatte (`natpf_ui.js:986`).
  - «Inquadra di nuovo il codice QR» ha come unico pulsante «Riprova», che cerca la stessa partita chiusa. Dopo
    «Scollega» sul telefono ci sono tre rimedi insieme: telefono e riquadro dicono di inquadrare il QR, il riquadro offre
    «Ricollega il telefono», il pannello dice «riapri la pagina, si ricollega da solo» (una frase per ogni caduta,
    `natpf_ui.js:992`). Nessuno dei due «Scollega» chiede conferma; sul telefono sta 10 px sotto «Sono pronto» e
    dimentica l'abbinamento.
- **Dati veri (FIERA).** Impugnando il telefono si preme il tasto di accensione: 53 schermi spenti, pause di 5-8 s, uno
  ogni 4-6 partite (`docs/b71/sensori.md:12-13`). Buchi da 200 ms in 137 telefoni-partita su 437, legati ai tocchi sul
  velo. Il 21/11, 118 partite passate ai sensori del browser. «La ledwall … dice "scollegato"» ha allarmato il
  proprietario (U20, 14/11). La schermata di quella pausa dice «si riprende da solo» e mette il pulsante pieno sul
  computer (`analisi/img/partita/b10-telefono-spento.jpg`).
- **Verifica: confermato.** Le due verifiche danno media: non blocca il percorso normale, ma nelle cadute il computer
  dice cose false. I dati di fiera mostrano che cadute e schermi spenti sono frequenti: per questo alta. Correzioni: le
  tappe 2-4 si raggiungono con «Calibra con i gesti» (`natpf_ui.js:1016`), fuori dal percorso normale; il pannello
  esiste dal 18/10 (commit `d8c98cb`); la «versione LAN» consigliata da `link.js:72` è il programma Windows della fiera,
  online non serve; con i sensori negati «Attiva i sensori» funziona su Android dopo il lucchetto, non su iPhone.
- **Causa strutturale.** Il pannello viene dalla calibrazione a tappe di prima (B9), la pagina «Collega» dal menu a tappe
  (B15-B16). Ogni caso l'ha sistemato un blocco diverso (B9, B41.5, B45.1); un pulsante per tutti gli errori di
  collegamento e uno per quelli dei sensori (`racchetta.js:398`, `:965`, `:727-736`); i 20 s sono una scelta tecnica del
  B45.1. Online, nel browser, manca l'app che riaccende lo schermo in circa 1 s.

#### D10 · L'online non si misura e non è pubblicato per il browser
**Architettura · media · ONLINE · nuovo** · fonti X2.1, X2.11, X3.8, X3.1

- **Prova.** `edizioni/generico.js:27`: `stand: false` spegne anche il registro (verificato); `PRODOTTI_FIERA_E_ONLINE.md`
  §1: registro «ONLINE no». Il registro comincia con la partita: chi apre il gioco e non arriva alla prima palla non lascia
  traccia (`docs/b30/registro-dello-stand.md:34`; le «abbandonate» sono solo partite iniziate, 34 su 587). Lo zip
  Cloudflare si costruisce con `NATPF_EDIZIONE=torino-2026` (`docs/PIANO_LAVORI.md:408`), «niente zip web generico»
  (`docs/TRACCIA_PASSI.md:399-401`): il generico esiste solo come installer Windows, dal 23/11. Ogni numero su persone in
  questa diagnosi viene dalla fiera o dal telefono simulato.
- **Perché conta.** Non tocca chi gioca. Ma senza dati nessuna correzione dell'online si può verificare, e non si sa per
  chi è (X3.1). La parte che la diagnosi giudica peggiore (D3: 9 stati prima della prima palla) non ha un numero vero, né
  in fiera né online. Media, non alta, perché non blocca né allunga un compito.
- **Causa.** Il registro è nato come strumento dello stand (B30, B36.0) ed è legato allo stesso interruttore. Il B79 ha
  lasciato la pubblicazione web sulla fiera.

#### D11 · Le impostazioni non hanno una casa
**Architettura · media · ENTRAMBI (pesa online) · conteso** · fonti ex D5 (F8, F9, C11, C12, F24, T13), X1.13, lingua
di ex D23, «Movimento» di ex D26

- **Visto** (`verifica/riproduci-2/d5-opzioni-alto.jpg`, `d5-opzioni-fondo.jpg`).
  - 46 regolazioni fuori dai fogli dello staff, in 18 posti online (`analisi/contenuti.md:717`). La voce del menu
    promette «Schermo, mano, visuale e audio» (`index.html:431`), ma la riga Visuale è nascosta (`index.html:553-561`,
    resto del B64).
  - Le Opzioni online hanno 10 righe: Schermo, Area con il ledwall, Puntatore, Mano, Segnale, Scia, due righe di prova
    («Movimenti come nel video», «Rimbalzo realistico»), Volumi e «Telefono», che contiene «Rivedi l'intro». Il riquadro
    scorre (948 px in 564): si vede solo la settima riga tagliata dal bordo.
  - La durata torna a «1 game» a ogni caricamento (regola della fiera) e si cambia solo in «Altre impostazioni» di Pronto:
    6 passi dal menu, dopo il campo.
  - Sul telefono la lingua compare due volte nella stessa vista (IT|EN e la riga «Lingua»); il computer non ha un
    selettore. «Movimento: Naturale · Corto, compatto» («Bastano due colpetti. Puoi giocare anche da seduto.») esiste, ma
    in un «Opzioni» chiuso, visibile solo prima di «Attiva i sensori» (`racchetta.html:216-219`, `phone-screen.js:58`).
  - Mancino: 2 tocchi in più sul telefono; la mano resta dopo una ricarica; «Nuovo giocatore» la riporta destra prima di
    chiedere (`tocchi-mancino*.log`; `natpf_hand.js:29-36`, B46 del 14/11, per lo stand).
- **Verifica: conteso.** Il conto di 69 comprendeva le 21 voci del pannello dello stand (in D5) e posti che non sono
  impostazioni. La mano in 7 posti è un doppione senza incoerenze, e l'utente il 17/11 ha detto no a lasciarla in due
  posti (B64). La visuale in 4 posti è il B64 approvato. Il computer in italiano è la decisione dell'utente del 19/11
  (B72). Per giocare non serve aprire le Opzioni: media, non alta.
- **Causa strutturale.** Manca la famiglia «io» (nome, mano, lingua, visuale, livello di partenza, movimento corto). Ogni
  blocco ha messo la sua scelta dove serviva in quel momento; le Opzioni sono nate come pannello d'installazione dello stand.

#### D12 · In due: lo stesso schermo salta le scelte, la sfida in rete è incompleta
**Flussi · media · ONLINE · conteso · vale a casa in due e con l'amico a distanza; all'evento c'è la pagina della fiera** ·
fonti ex D7 (F6, F17, C18, T18), X2.10, U1-U3

- **Visto** (`verifica/riproduci-2/d7-*.jpg`).
  - Stesso schermo: «Collega i due telefoni» ha QR, nome, mano e fascia per giocatore (14 controlli). La pagina delle
    scelte (campo, personaggio, durata, chi batte) si raggiunge solo con «Impostazioni partita ›», acceso nei 3 s del
    conto (12 campioni su 12): di fatto si gioca con i valori di base, cioè 1 game. 11 tocchi, 3 al computer.
  - Sfida in rete: 13 azioni più l'intro, su 4 dispositivi (circa 7 a persona). Il Player 2 non ha tutorial, non sceglie
    il personaggio (l'host ne ha 20), si collega con il pannello a 5 tappe. Il codice d'invito sta in fondo a «Con chi
    giochi?». La barra dell'invito spinge la riga della mano sotto il bordo.
- **Dati veri (FIERA).** In due il 36,8 % delle partite a Torino e l'89,8 % il 18-19/11, quando i telefoni erano già
  pronti (N1). Nello stesso schermo il segnale del momento giusto è sempre spento (D2). Il 23/10 l'utente chiedeva «la
  lobby 1v1 online … più semplice e immediata» (U3).
- **Verifica: conteso.** «Mai offerti» era falso: la finestra di 3 s c'è. La fascia accanto al QR è voluta (B64); i
  tutorial che coprono le schede anche (B9: un tutorial per metà schermo). La sfida è sospesa dall'utente: «resta com'è
  ma non si sviluppa oltre» (04/11). `PRODOTTI` §1 dice «sì» online, non «funzione principale». La barra dell'invito non
  si sovrappone alla scelta della racchetta: la spinge in basso.
- **Causa strutturale.** Partenza automatica nella pagina «Collega» (B9, 05/11), pensata per lo stand. In fiera i telefoni
  sono già abbinati; online ogni telefono passa dal QR. Non si sa quanto si giochi in due a casa (D10).

#### D13 · Fine partita: la card dello stand, due pulsanti pieni, parole dell'evento
**Priorità · media · ENTRAMBI · conteso** · fonti ex D11 (C10, F15, F16, F25, TS6, P4, P12, G9, G18, R11), X3.6, X2.9,
fuoco di ex D14

- **Visto.**
  - «NUOVO GIOCATORE» rosa pieno, largo 263 px; «GIOCA ANCORA» giallo pieno, 226 px (176 quando si chiama «RIVINCITA»);
    «MENU» a contorno. Due pulsanti pieni anche in fiera: rosa 294 px e giallo 158 px
    (`analisi/img/flussi/fiera-05-pc-fiera-fine-partita.jpg`).
  - Giocando da soli: «MVP della partita», «1° posto nella classifica di oggi», «Livello Evento»
    (`analisi/img/extra-3/generico-fine.jpg`). Senza nome la card dice «TU» e «140 punti · Ospite, fuori classifica»
    (`foglio-rigioca.jpg`).
  - All'apertura il fuoco resta sul body e Invio non fa niente: è l'unica eccezione alla tastiera (`verifica/contesta-4`).
  - Risultato del minigioco: 4 pulsanti in 4 stili, in ordine rovesciato rispetto alle altre schermate, nessuno porta alla
    partita. «Bravo, Ada!» anche con 0 punti (`natpf_lobby.js:410`).
- **Dati veri (FIERA).** La card si vede alla fine del 94 % delle partite (N3). Le persone vere prendono pochi trofei:
  Cecchino di bronzo 6,8 % contro un obiettivo del 10-12 %; servizio mediano 87 km/h contro i 140 del bronzo di Razzo
  (N18; X2.9, non verificato).
- **Verifica: conteso.** Il consiglio nascosto è decisione dell'utente del 13/11 (`docs/b35/collaudo-13-11.md:19`,
  `:129`): ora sta in D2. La card un consiglio lo dà comunque («Prossima volta prova il livello Facile», «Prossimo trofeo:
  colpisci quando l'anello diventa verde»). «Bella sfida, Ada!» in sconfitta faceva parte della proposta del 13/11, e la
  sconfitta la dice la pillola «0 game a 1» a 66 px. «Gioca ancora» che riapre una scelta è una richiesta dell'utente del
  28/10; la card è approvata il 13/11 (`natpf_end_card.js:1`); «Nuovo giocatore» è deciso il 10/11 (`natpf_new_player.js:1`).
  La rivincita lenta è in D3 e D4. Resta la presentazione: media.
- **Causa strutturale.** Card del B40 per il visitatore nuovo, comune a tutte le edizioni; nomi interni dei livelli usciti
  nella card (`natpf_who.js:4`). Decisioni dell'utente del 28/10, 10/11, 13/11 e 14/11, da riconfermare per l'online.

#### D14 · Pausa: si riparte a scambio in corso, e «Aiuto» fa ripartire la partita da sola
**Partita · media · ENTRAMBI · conteso** · fonti ex D20 (P6, P7, C9, G8), Pausa → Aiuto di ex D8

- **Visto** (`verifica/riproduci-5/shots/d20-pausa.jpg`, `d20-guida-dalla-pausa.jpg`, `d20-dopo-guida.jpg`).
  - Pausa a scambio in corso, poi «Riprendi ›»: la palla riparte in volo (z da −2,58 a 11,9 in 4 s), senza conto né avviso.
  - Pausa → «Come si gioca»: la pausa si chiude; chiusa la guida, la partita riparte da sola, senza passare dalla pausa.
    Pausa → Diagnostica invece torna alla pausa.
  - Quando si ferma il telefono, al contrario, c'è un conto di 2,4 s e il punto si rigioca (`natpf_phone_watch.js:16`,
    `natpf_ui.js:800-812`): due pause, due regole. Il progetto aveva visto il problema il 23/10 e l'aveva corretto solo
    per il telefono.
  - Nel riquadro: tre cursori del volume in cima, «Musica: Sì» e «Voce: Sì» doppioni dei cursori, Visuale, Schermo,
    Aiuto, Diagnostica. Niente «Ricomincia».
- **Verifica: conteso.** «Riprendi è il bersaglio più piccolo» non è un problema: è il pulsante principale, prende il
  fuoco e Esc fa lo stesso (tolto). Che il telefono non metta in pausa discende dalla presa (09/11) e dal telefono bloccato
  (B51, 15/11). Musica e Voce in pausa sono la decisione del 17/11 (B64). Il danno arriva solo se la pausa cade durante lo
  scambio, e costa al massimo un punto: media. Il cambio di scheda del browser non è provato.
- **Causa strutturale.** La pausa è il cassetto dei comandi tolti dall'HUD (`natpf_pause.js:1-3`). La ripresa non pensa a
  chi deve tornare in posizione con il telefono in mano.

#### D15 · Senza telefono: la webcam è il percorso più corto ma senza lezione, e il mouse è segreto
**Flussi · media · ONLINE · conteso · casa; all'evento ci sono i telefoni dello stand** · fonti ex D6 (F4, F5, R15, T15,
T17), X1.11, X1.12

- **Visto.**
  - «Con cosa giochi?» mostra Smartphone e Webcam («Senza telefono»). Mouse e tastiera compaiono solo scrivendo «natpf» nel
    menu (`natpf_ui.js:528-537`, verificato); nessuna pagina ne parla, e la guida li nasconde (`natpf_onboarding.js:101-104`).
  - Webcam (finta di Chromium): 5 azioni, 6 stati, 5,2 s da «Gioca» al servizio, senza tutorial, scambi né conto
    (`tocchi-webcam.log`, `tocchi-webcam-tempi.log`).
  - In partita l'unica indicazione per servire è la casella «Al servizio» a 1,94 cqh con l'icona di un telefono che sale
    (`aggiunte/percorsi/shots/webcam/07-partita-6s-dopo-pc.jpg`; `natpf_serve_hint.js:1-5`, B44, decisione dell'utente
    del 13/11): a chi usa la webcam l'icona dice la cosa sbagliata.
  - Permesso negato: motivo e rimedio chiari, «Alla partita ›» spento, uscite «‹ Indietro» e «Hai il telefono? Usalo
    come racchetta» (`shots/webcam-negata/03-negata-pc.jpg`). Chi non ha né telefono né webcam non ha una strada visibile.
- **Verifica: conteso.** La pagina senza webcam non è un vicolo cieco: ha due uscite. «Gioca con i tocchi» è una via
  d'uscita voluta per quando i sensori non vanno (`phone-screen.js:52`) e richiede comunque un telefono. La webcam senza
  lezione è decisione dell'utente dell'08/11 (B16). Dei testi della webcam una sola frase è da sviluppatore. Il mouse è
  dichiarato «per le prove al computer» e `PRODOTTI` §1 elenca solo telefono e webcam: esporlo è una scelta di prodotto da
  proporre. Webcam vera mai provata.
- **Causa strutturale.** Tutorial e prova sono tappe del percorso del telefono (D3); con la webcam si va dritti. Le
  indicazioni del servizio sono state unificate sull'icona del telefono per tutti i modi di giocare.

#### D16 · Il gioco aperto sul telefono porta a un QR che il telefono non può inquadrare
**Telefono · media · ONLINE · conteso (ex D22) e nuovo (X1.6, X1.7)** · fonti ex D22 (T11, R4, F18, TS7), X1.6, X1.7

- **Visto** (`analisi/img/extra-1/striscia-link-sul-telefono.jpg`, `aggiunte/percorsi/tocchi-link-sul-telefono.log`).
  - Sul telefono il tocco sull'intro attraversa e apre «Allenamento» (`{"step":"controller","mode":"training"}`); con il
    mouse sul computer, nello stesso punto, resta il menu. L'intro si chiude su `pointerdown` e il clic che segue cade sulla
    voce sotto il dito (`natpf_intro.js:128`, verificato).
  - «Avanti ›» porta a «Collega il telefono» sul telefono stesso: un QR che non si può inquadrare, il link «Apri il link
    del controller ↗» di 157×18 px, «Al campo d'allenamento ›» spento, la riga della webcam fuori schermo (y 963 su 844),
    «Come si gioca» tagliato. 7 tocchi, nessuna palla, nessun avviso.
  - L'avviso «aprilo sul computer» c'è solo per l'invito (`natpf_versus_ui.js:23`, `:221`).
  - QR di 200×200 px a ogni misura di schermo (`natpf-ui.css:788`), scade dopo 5 minuti (`pairing.js:21`), nessun codice corto.
- **Verifica: conteso.** La parte del gioco aperto sul telefono regge, ed è più forte di come era scritta. La parte del
  QR no: la distanza di lettura è calcolata senza fotocamera, a casa ci si avvicina per una scansione, e nella stessa
  pagina ci sono il link e la webcam. Il codice corto è un'idea di funzione: bassa.
- **Causa strutturale.** Il gioco non riconosce il telefono come schermo di gioco; l'ingresso è un indirizzo di sessione
  lungo (`link.js:101`), pensato solo per il QR.

#### D17 · Il volto del prodotto è il marchio: il telefono-racchetta è la cosa più piccola
**Gerarchia · media · ENTRAMBI · nuovo (prove TasteSkill «copri il marchio» e «volto del prodotto»)** · fonti X3.3, X3.4,
X3.5, resto di ex D12

- **Visto** (`analisi/img/extra-3/foglio-copri-marchio.jpg`, `foglio-volto-generico.jpg`, guardati).
  - Menu: coperti marchio e partner, generico e fiera sono uguali (18 scritte su 18). Il marchio occupa il 3,5 % dello
    schermo, con il titolo a 107,5 px. «Tennis 3D · il telefono è la racchetta» è a 14 px (9ª taglia su 10, 0,6 %),
    l'icona del telefono 40×40 (0,17 %). Campo e personaggio scelti si vedono solo sfocati sotto il velo.
  - Pronto: passa a metà. Campi 3,4 %, personaggi 3,4 %, «Tu VS Avversario» 1,6 %: le scritte più piccole della pagina
    (nomi a 12,8 px, «Tu» e «Avversario» a 10,9 px). Il telefono è una pillola da 15,1 px.
  - Fine partita: nessun marchio, 34 scritte uguali alla fiera. Il ritratto (10,2 %) sta su un fondo verde «del livello»
    (`natpf_end_card.js:20`), non sul campo; il rivale non c'è; del telefono resta «km/h, il tuo colpo più forte».
- **Dedotto.** Il pacchetto cambia personaggi e arena; del telefono solo tre nomi (`testi.telefono`, `racchetta`,
  `tesseraTelefono`). L'unico tratto che nessun evento può togliere è il telefono-racchetta. Il posto del marchio regge un
  nome lungo (`analisi/img/extra-3/generico-menu-marchio-lungo.jpg`).
- **Causa strutturale.** Il volto del menu è il marchio per decisione dell'utente del 28/10 («il solo titolo grande è
  "NATPF Simulator"», `PROJECT_MEMORY.md:345-348`), in un menu «in stile console» che l'utente ha scelto il 17/10 tra tre
  proposte (`docs/NATPF_TENNIS_MVP.md:121-124`). Nel white label il marchio cambia a ogni evento: da riconfermare (Q5).
  Campi e personaggi (B81, B83 del 24/11) sono entrati come righe di Pronto, non come scena.

#### D18 · Una cosa, molte parole; e un nome di riserva diverso in ogni schermata
**Linguaggio · media · ENTRAMBI · conteso** · fonti ex D24 (C13, C14, C15, C16, F19, F20, T5, R7), X2.7

- **Visto.**
  - Durante il conto il telefono scrive «Allenamento tra 3» e il computer «Prima qualche scambio di prova»; «Allenamento» è
    anche una voce del menu (`foglio-rigioca.jpg`).
  - I minigiochi si chiamano Target Rush, Precision, Combo Challenge, con «0/500 XP» e «nickname» (`natpf_arcade.js:17-19`,
    `natpf_lobby.js:387`), mentre il menu dice «Bersagli, precisione, combo». Nomi scelti da un agente il 28/10, contro la
    regola dei testi in italiano (CLAUDE.md).
  - Una sola schermata usa SMARTPHONE, RACCHETTA e telefono. «Player 2» compare in 21 righe di `index.html`. La stessa
    persona è «ADA» sul computer e «Telefono 1» sul telefono.
  - Rimandi vecchi: la voce Opzioni promette la visuale, che lì non c'è più.
- **Dati veri (FIERA).** Il nome si scrive nel 64 % delle partite (N4): un giocatore su tre vede il nome di riserva, e il
  ripiego cambia in ogni schermata: «TU» nel tabellone, «Tu» e «Visitatore 12» nella card, «Telefono 1» sul telefono,
  «Player 1», «Ospite».
- **Verifica: conteso.** «Allenati un po'!» è sui due schermi. Il tasto V è scritto nella guida e nel suggerimento. «In
  campo ›» porta davvero in campo. I conti di «Pronto» (7 usi) e «Sfida» (5) contano parole normali in contesti diversi.
  Il problema vale per glossario comune, nomi inglesi, rimandi vecchi e nomi di riserva.
- **Causa strutturale.** Etichette scritte dal punto di vista della funzione e del blocco (`connectNextLabel`, i ruoli
  `p1`/`p2` del motore, «controller» del sito). Nessun glossario comune ai due schermi. Il nome si chiede in quattro modi
  e ogni schermata ha scelto il suo ripiego.

#### D19 · Due «Come si gioca», e la presa detta in due modi opposti nella stessa scheda
**Coerenza · media · ENTRAMBI · conteso** · fonti ex D10 (F10, C7, C8, T12, R3, P14)

- **Visto.** Guida di 6 passi e tutorial di 5 schede (11 nell'Allenamento), tutti e due «Come si gioca». La scheda 1/5
  dice «schermo verso lo schermo di gioco» e, tre righe sotto, «schermo verso l'interno» (`grip-art.js:99` contro
  `natpf_gesture_motion.js:65`; `analisi/img/flussi/singolo-09-pc-tutorial.jpg`, guardata). Il passo 1 della guida ha 59
  parole. La guida non nomina gli scambi di prova né l'«Energia», sempre in vista in partita. Tre disegni della presa,
  visti in quattro posti.
- **Dati veri.** La figura della presa poco chiara era già una segnalazione dell'utente (U8, 23/10). Il cerchio bianco
  si è capito solo con una scritta nel momento giusto (U17). La guida insegna giusto la direzione con il tempo («un attimo
  prima: incrociata», `natpf_onboarding.js:34`): il tempo decide il 72-78 % della mira (N13). Quel contenuto va tenuto.
- **Verifica: conteso.** Spiegare prima di giocare è decisione dell'utente: «tutorial corto prima della partita» (08/11,
  B16), guida rifatta su sua richiesta (30/10). Il telefono che non mostra la presa è voluto (B9). «Due colpetti, un
  dritto e un rovescio» è un testo vecchio ma non falso. L'errore sulla visuale sta nella voce Opzioni, non nella guida.
- **Causa strutturale.** Ogni blocco (B4, B9, B15, B16, B17) ha aggiunto la sua spiegazione. La presa è cambiata tre volte
  (`grip-art.js:1-14`) e i testi sono stati aggiornati file per file.

#### D20 · Le pagine da vicino sono in px fissi: su un televisore o un monitor grande restano piccole
**Layout · media (televisore, monitor grande) · ONLINE · conteso · bassa altrove** · fonti ex D13 (G1, G15, G11, G17, R8, R9)

- **Visto** (`verifica/riproduci-4`, `verifica/contesta-4`). Pagine del menu, pausa e foglio del telefono non cambiano
  grandezza: «Gioca» del Pronto è 170×52 e «Riprendi» 115×46 a ogni misura; la pausa è larga 560 px, il pannello del
  telefono 780. Fine partita e rivincita invece scalano (cqh e `--eu`). A 1920×1080 il menu occupa il 13,7-16,5 % dello
  schermo. A 1920×540 e 720×720 (formati del ledwall) i fogli scorrono di 28 e 66 px senza un segno.
- **Verifica: conteso.** A 1024×600 «Torna al campo» usciva solo per l'avviso «localhost» da 60 px, che c'è solo in
  sviluppo (`natpf_ui.js:510-515`): senza, il foglio entra (518 su 518, `verifica/contesta-4/telefono-senza-avviso-1024x600.jpg`).
  Alle misure dei portatili (1366×657, 1536×730, 1280×720) i pulsanti sono tutti in vista. «Contro la regola del progetto»
  era esagerato: la regola vieta vw/vh e @media, non i px. Le schermate lette da lontano sono in D4: queste si usano da
  vicino. Non provato su un televisore.
- **Causa strutturale.** Spazio a larghezza fissa `min(1040px, …)` (`natpf-ui.css:595`), tessere e pulsanti in px
  (`:611-660`, `:861-890`), fogli a 560 e 780 px (`:936`). Quattro sistemi di misura (D23).

#### D21 · Online l'avversario non serve mai
**Partita · media · ONLINE · conteso · casa; all'evento è stato chiesto così** · fonti ex D19 (P3), U10

- **Visto.** Al meglio di 3 contro l'avversario: 18 punti in due game, l'avversario non serve mai; con `?battuta=alternata`
  serve 5 punti su 15 (`verifica/riproduci-5/misure-servizio.json`). In Pronto, contro l'avversario, la riga «Batte per
  primo» è nascosta (`natpf_lobby.js:464`); nello stesso schermo c'è. Chi gioca non riceve mai il servizio.
- **Verifica: conteso.** La partita di base dura 1 game, e in un game serve uno solo: è la regola del tennis. Manca solo
  il sorteggio di chi batte. «Metà del tennis» era retorica. Il motivo dell'utente è di esperienza: «ha più senso lasciare
  la battuta ad un solo giocatore… perché la gente non lo capisce» (`docs/b47/fiera-subito.md:8-9`, 14/11), e può valere
  anche a casa la prima volta. Da riconfermare.
- **Dati veri.** U10: il proprietario ha segnalato come errore il servizio che passava di mano dentro un game. La
  correzione giusta è il sorteggio di chi batte il primo game, non un'alternanza dentro il game.
- **Causa.** Decisioni dell'utente del 13/11 e del 14/11 (B47), e del 23/11 (B79.9: valori dello staff fissi nel generico,
  `natpf_edition.js:64-69`; `natpf_battuta.js:19`, `:63-67`).

#### D22 · L'Allenamento: falso «Telefono scollegato» e «completato» anche se saltato
**Flussi · media · ENTRAMBI · nuovo** · fonti X1.8, X1.9

- **Visto** (`aggiunte/percorsi/tocchi-allenamento.log`, `foglio-allenamento.jpg`).
  - Tutorial di 11 schede, contro le 5 della partita.
  - Al primo esercizio la scheda dice «Telefono scollegato · Sul telefono tocca «Attiva i sensori»» (4,71 cqh), mentre in
    alto c'è «Telefono di nuovo pronto · Si riprende tra 1…» e il telefono, collegato, dice «Pronto · Partita in pausa».
  - 9 esercizi su 11 saltati con «Avanti ›», e il menu scrive «Allenamento completato ✓ · 23 colpi · 22 perfetti» mentre
    chi gioca è ancora in campo.
- **Limite.** I 9 salti dipendono dal telefono simulato, che non sa lanciare né fare volée e colpi speciali.
- **Causa.** «Togli il check che uno deve aver fatto quel gesto» (decisione dell'utente del 12/11, B28;
  `natpf_training.js:537`, `:592`): saltare è giusto, dire «completato» no (`natpf_lobby.js:1042`). La scheda dice
  «scollegato» per ogni stato diverso da calibrazione e pronto (`natpf_training.js:684`, `:695`).

### Rifiniture

#### D23 · Nessun catalogo di componenti
**Coerenza · bassa · ENTRAMBI · conteso, abbassato da media** · fonti ex D15 (G2, G14, TS10, TS11, TS16)

- **Visto.** A 1280, 112 controlli con 42 aspetti; il giallo principale ha 6 varianti in 7 usi; `seg-btn` sceglie un
  valore, cambia scheda e lancia azioni; le tessere della pausa sono uguali per interruttori e azioni
  (`analisi/lavoro-gerarchia/inventario-1280.txt`).
- **Verifica.** I conti sono veri ma riguardano chi disegna e chi mantiene il codice: il giallo pieno resta riconoscibile
  come azione principale. Bahnschrift su Windows è un carattere di sistema: l'avviso viene da Chromium su Linux.
  «heavy-borders» parla di contrasto, non di spessore. Una regola di base comune c'è già (`natpf-ui.css:861-878`). Molto
  ripete il B84 (punti 3-6, 10, 11, 15, 16). Utile come lavoro preliminare alla riprogettazione.

#### D24 · «Indietro» e finestre
**Flussi · bassa · ENTRAMBI · conteso, abbassato da media** · fonti ex D8 (F13, TS2), resto di ex D14 (G13, G3, G4, G5)

- **Visto.** Rivincita → «Altre impostazioni» → «‹ Indietro» porta a «Collega», non alla fine partita
  (`verifica/riproduci-2`). Il pannello del telefono ha `role=dialog` senza `aria-modal`; la fine partita non ha `role`;
  nel percorso vero Pausa → Telefono, con Tab, solo «❚❚» resta sotto il pannello. Nella guida «Indietro» vuol dire passo
  precedente. Il pannello del telefono ha solo l'uscita.
- **Verifica.** I 4 Esc da Pronto erano misurati a telefono scollegato (`esplora.mjs:87`); a telefono collegato «Collega»
  mostra la spunta, non il QR. 6 dei 7 casi di fuoco nascosto venivano da uno stato forzato (`controlla.mjs:100`). Il menu
  lascia Tab al browser (`natpf_lobby.js:898`). Dentro ogni contenitore lo schema «uscita a sinistra, azione a destra» è
  lo stesso (ex D14 smentito, §7).

#### D25 · Fuoco invisibile su ciò che è già scelto; un'etichetta a 1,6:1
**Accessibilità · bassa · ENTRAMBI · conteso, abbassato da alta** · fonti ex D25 (TS1, TS8, TS15)

- **Visto** (`verifica/contesta-7/d25-*.jpg`, `verifica/riproduci-7`). Con le frecce il fuoco sparisce sul campo o sul
  personaggio già scelti (2 fermate su 12 nel Pronto): la regola `.selected` viene dopo `:focus-visible`, con lo stesso
  peso, e cancella l'anello (`natpf-ui.css:690-691`, `:2485-2486`, `:2525-2526`). «Avversario» è a 1,6:1, per una classe
  senza colore suo (`natpf-ui.css:774`, `natpf.css:367-375`). Nel Pronto le frecce girano tra Bambino, Erba e «Altre
  impostazioni» senza arrivare a «Gioca» né ai personaggi (`natpf_lobby.js:907-913`); Invio però avvia.
- **Verifica.** «Schermate senza titolo» era falso per chi gioca: ogni pagina ha un titolo visibile da 43-50 px; manca
  solo l'h1 nel codice. Il telecomando esiste solo in fiera. Si corregge con poche righe di CSS (B84 punto 3).

#### D26 · Pagina del telefono: i comandi rari stanno sotto il pollice
**Telefono · bassa · ONLINE · conteso, abbassato da media** · fonti ex D23 (T9, T14, T16, C22, TS14)

- **Visto** (`lavoro-telefono/misure-run2.json`). Ricalibra · Ricollega · Scollega (114×48) a y 782, 10 px sotto «Sono
  pronto» (691-772), in vista anche durante il conto della prova; IT/EN 42×36 px; casella 13×13; il ritardo in ms sempre
  in vista.
- **Verifica.** L'avviso rosso «Lo schermo può spegnersi» viene dall'ambiente di prova (Chromium nega il blocco dello
  schermo; `racchetta.js:1081-1084`): tolto. «Lo stato è la scritta più grande» è una misura da disegnatore: per area vince
  il pulsante giallo (358×81). In fiera i comandi rari sono nascosti dietro la pressione lunga dello staff (B41.3): vale
  solo online. «Scollega» senza conferma è in D9.

#### D27 · Risorse avviate prima che servano
**Architettura · bassa · ENTRAMBI · non verificato** · fonti ex D27 (TS12, TS13)

- `index.html:191`: `intro.mp4` (1,27 MB) con `preload="auto"` anche quando l'intro si salta; nel menu, senza telefono,
  richieste al relay ogni 500 ms (`motion_controls.js:47`, `:1352-1377`). Misurato sulla build della fiera aperta con
  `?edizione=generico`; build generica e zip Cloudflare non provati.

#### D28 · La tastiera a schermo copre «Avanti ›» del nome
**Interazione · bassa · ENTRAMBI · non verificato** · fonte X1.10

- `aggiunte/percorsi/shots/minigioco/04-nickname-tastiera-pc.jpg`: al centro di «Avanti ›» c'è il tasto «9»; «Fatto»
  chiude soltanto (`natpf_tastiera.js:18-20`). Nel browser di prova la tastiera è rimasta aperta dopo tre tasti veri,
  mentre il codice dice che dovrebbe sparire (`:8`, `:278-284`): da provare su un PC vero. Tastiera nata per lo stand
  senza tastiera fisica (13/11, B38).

#### D29 · Solo fiera (si segnala, non si tocca)
**Gerarchia · bassa · FIERA · conteso, abbassato da media** · fonti ex D28 (G16, C21, R12, R13, T19)

- **Visto** (`verifica/riproduci-7/d28-misure.json`). Pannello dello stand con 21 tessere uguali per azioni, stati, regole
  e tarature (55 scritte, due pulsanti pieni). Riga «staff: tieni premuto 3 s» sul telefono del visitatore
  (`racchetta.html:160`), contro il progetto B41 che la voleva nascosta (`docs/b41/progetto-modalita-fiera.md:206`).
  Chiosco che azzera senza preavviso (`natpf_kiosk.js:93-97`, `:212-215`).
- **Verifica.** Il pannello è dell'operatore e ogni voce è spiegata (`GUIDA_STAND.md:142-159`). La pagina della fiera cresce
  in cqh (`natpf-ui.css:2264-2296`): la causa scritta nella versione 1 era falsa. Il menu nel ledwall 3×2 è quello
  generico (16 %, non 14 %). Il salvaschermo è la richiesta dell'utente del 17/11. Il chiosco è spento di base e in
  partita aspetta 90 s.

---

## 3. Mappa di oggi

### 3.1 Albero delle schermate (edizione generica)

Tra parentesi la profondità dopo il menu. «[campo]» = si esce dal menu, si gioca qualcosa e si rientra.

```
Apertura → Intro (intera una volta per scheda, poi breve; vuole sempre un tasto.
                  Sul telefono il tocco attraversa e apre «Allenamento»)
└─ MENU (0): Gioca · Allenamento · Minigiochi · Classifica · Opzioni · «Come si gioca» (foglio, da ogni pagina, H)
   │  nessuno stato del telefono, nessun «Continua», uguale per chi torna
   ├─ Gioca → Con chi giochi? (1)
   │   ├─ Contro l'avversario → Con cosa giochi? + mano (2) → Collega (3)
   │   │    ├─ telefono → [campo] tutorial 5 schede (4) + scambi di prova ~18 s (5)
   │   │    │            → Pronto per la partita (6): chi gioca · campo · personaggio · altre impostazioni · riscaldati
   │   │    │              arriva con chi gioca in campo; il telefono chiede il nome e offre «Sono pronto» (secondo avvio)
   │   │    │            → conto 3 s → PARTITA (7)
   │   │    ├─ webcam  → Accendi la webcam (3) → Pronto (4) → PARTITA (5): 5,2 s, senza lezione
   │   │    │            permesso negato: motivo e rimedio; uscite «Indietro» e «Hai il telefono?»
   │   │    └─ mouse e tastiera → solo dopo aver scritto «natpf»
   │   ├─ Sfida un amico → come sopra, con la barra dell'invito
   │   │                   ospite: link → foglio «Sei il Player 2» → pannello a 5 tappe → attesa dell'host
   │   ├─ Stesso schermo → Collega i due telefoni (2: nomi, mani, fasce, 2 QR) → conto 3 s, l'unico momento con
   │   │                   «Impostazioni partita ›» → [campo] scambi → PARTITA
   │   └─ codice d'invito (in fondo alla pagina) → pagina del Player 2
   ├─ Allenamento → Con cosa giochi? (1) → Collega (2) → [campo] tutorial 11 schede + 11 esercizi (3)
   │                → MENU con «Allenamento completato ✓» (anche saltato), chi gioca è ancora in campo
   ├─ Minigiochi (1) → gioco → nome o Ospite (tastiera a schermo) → Con cosa giochi? (2) → Collega (3)
   │                → [campo] tutorial + scambi (4) → minigioco 60 s (5)
   │                → Risultato (6): Riprova (4,1 s, senza scambi) · Nuovo giocatore · Classifica · Menu
   ├─ Classifica (1): di oggi, di questo computer
   └─ Opzioni (1): 10 righe, 948 px in 564; righe dello stand e due righe di prova

PARTITA ── Esc / ❚❚ → Pausa: Riprendi (palla in volo) · Torna al menu (2 clic) · Telefono → pannello 5 tappe
        │                   · Aiuto → guida → la partita riparte da sola · Diagnostica → torna alla pausa
        ├─ telefono perso → 2,7 s «segnale debole» + «Ricollega il telefono» → 10,5 s «scollegato · si ricollega
        │                   da solo» → 30,5 s pannello a 5 tappe sopra la partita
        └─ fine → card: Menu · Nuovo giocatore · Gioca ancora/Rivincita        (il telefono: «guarda il computer»)
                   → «Chi gioca?» → [campo] scambi ~18 s → conto → PARTITA   (2 clic, 24 s, 2 spostamenti)
                   → Altre impostazioni → Pronto, da cui «Indietro» va a «Collega»

Chi torna (ricarica o sessione nuova): intro → MENU uguale alla prima volta → QR nuovo → tutorial → scambi:
10-11 azioni, 41 s dal menu. Il telefono rimasto aperto resta su «Connessione persa».
```

Strati sullo schermo (dal basso): scena 3D → HUD → menu a pagine → sovrapposti in campo (tutorial, scambi, conti, fine
partita, rivincita) → fogli (nome, guida, pausa, pannello del telefono, Player 2) → fogli dello staff (solo fiera) →
calibrazione dello schermo, avvisi, intro.

### 3.2 Percorsi con i numeri

Tutti visti nel gioco vivo con il telefono simulato (la webcam è quella finta di Chromium). I secondi sono dello script,
senza lettura: sono un limite inferiore. Veri invece i tempi imposti dal gioco: scambi 16-22 s, conto 3,3 s, minigioco 60 s.
Spostamenti = quante volte chi gioca passa dal computer (60 cm) al campo (1,5-3 m) o viceversa.

| Percorso | Azioni (computer · telefono) | Stati | Tempo | Spostamenti | Fonte |
|---|---|---|---|---|---|
| (a) prima volta, telefono | **9** (5 · 4) | 9 + intro | 33-40 s dal menu alla prima palla | 3 (1 partendo dal telefono) | `tocchi-a-base.log`, `verifica/riproduci-1` |
| (a') prima volta, mancino | 10 (4 · 6) | 9 | 42,6 s | 3 | `tocchi-mancino.log` |
| (b1) webcam | **5** (5 · 0), 4 se vede subito la mano | 6 | 5,2 s da «Gioca» al servizio | 1 | `tocchi-webcam*.log` |
| (b1') webcam negata | 4, poi fermo | 4 | — | 0 | `tocchi-webcam-negata.log` |
| (b2) né telefono né webcam | solo scrivendo «natpf» | — | — | — | `verifica/riproduci-2/d6-*` |
| (c) chi torna, ricarica | **11** (5 · 6) | 9 + intro breve | 41,8 s dal menu | 1 | `tocchi-torna-ricarica.log` |
| (c) chi torna, sessione nuova | **10** (6 · 4) | 9 + intro intera | 41,0 s | 3 | `tocchi-torna-sessione-nuova.log` |
| (c') «Gioca ancora» o «Rivincita» | **2** (2 · 0) | 5 | 23,9-24,0 s, 6 palle di prova | **2** | `tocchi-rigioca.log` |
| (d) due persone, stesso schermo | 11 (3 · 8) | 6 | 16,6 s di prova; scelte solo nei 3 s del conto | — | `tocchi-stesso.log`, `verifica/riproduci-2` |
| (e) sfida in rete | 13 + intro, più mandare il link | host 8, ospite 3 | — | — | `tocchi-1v1.log`, `verifica/riproduci-2` |
| (f) fiera, per visitatore | 1-2 clic dello staff + 2 tocchi, 0 QR | 4 | 19,3-19,4 s di prova | 0 (lo staff è al mouse) | `tocchi-fiera.log`, `verifica/riproduci-1/fiera` |
| (g1) Allenamento | 6 (2 · 4) al primo esercizio; 13 al menu | 4 + 11 esercizi + menu | 153,7 s menu → menu | 1, più il ritorno al computer | `tocchi-allenamento.log` |
| (g2) minigioco | 9 (5 · 4), 8 come Ospite; «Riprova» 1 clic | 8 + Risultato | 37,4 s; «Riprova» 4,1 s | 1, poi 2 per ogni «Riprova» | `tocchi-minigioco.log` |
| (h) cambiare la durata | 2 clic + scorrimento | 6 pagine dopo il menu, dopo il campo | — | — | `verifica/riproduci-2` |
| link aperto sul telefono | 7 tocchi, nessuna palla | — | si ferma | — | `tocchi-link-sul-telefono.log` |

I registri `tocchi-*.log` stanno in `aggiunte/percorsi/` (quelli di (d), (e), (f) in `analisi/img/flussi/`).

### 3.3 Da dove si guarda

Distanza massima di lettura = cqh × 0,33 m su un portatile da 15,6", cqh × 1,15 m su un televisore da 55" (soglia 2,6 cqh
del televisore a 3 m, `analisi/riferimenti.md` §2.1). Calcolo, non prova con persone.

| Schermata | Chi gioca è | Scritta dell'azione | cqh | Portatile | TV 55" |
|---|---|---|---|---|---|
| Menu, Con chi, Con cosa, Collega | al computer | «Gioca», voci, «Inquadra il QR» | 2,8-5,6 | 0,9-1,8 m | 3,2-6,4 m |
| **Pronto per la partita** | **in campo** (dopo gli scambi) | «Scegli la partita e premi «Gioca»» · «Gioca ›» | 2,08 · 2,64 | 0,68 · 0,86 m | 2,40 · 3,05 m |
| **Fine partita** | **in campo** | «Gioca ancora», «Rivincita» | 4,02 | 1,31 m | 4,64 m |
| **Risultato del minigioco** | **in campo** | «Riprova ›» | 2,64 | 0,86 m | 3,05 m |
| **Menu dopo l'Allenamento** | **in campo** | «Allenamento completato ✓» | 2,78 | 0,91 m | 3,21 m |
| Partita, al servizio | in campo | «Al servizio» · punteggio | 1,94 · 3,24 | 0,63 · 1,06 m | 2,24 · 3,74 m |
| Conto alla rovescia | in campo | la cifra | 32 | 10,5 m | 36,9 m |

Fonte: `aggiunte/percorsi/tabella-3.2.md` §B e `tabelle-per-stato.md`.

**Altri numeri.** 46 regolazioni fuori dai fogli dello staff in 18 posti online (69 contando il pannello dello stand); la
mano in 7 posti; il telefono con 5 nomi; Pronto con 35 controlli (22 in vista), 44-48 scritte e 15-18 taglie; 112
controlli in 42 aspetti a 1280; QR di 200 px a ogni misura; 7 chiavi salvate, nessuna che accorci il percorso; in fiera
un colpo su quattro è di prova.

---

## 4. Principi per la riprogettazione

Ricavati dai problemi, dai dati veri, dalle fonti (`analisi/riferimenti.md`) e da TasteSkill (`taste/regole-gioco.md`:
inventario dei dati e dei compiti, critica in tre giri, prove «copri il marchio» e «volto del prodotto»).

1. **La partita prima di tutto.** È dove si passa il tempo e dove le persone vere sbagliano. Un solo messaggio per colpo e
   per punto, vicino alla palla o al personaggio, che dice che cosa è successo e perché. Chi ha fatto il punto resta
   (richiesta dell'utente del 23/10); il perché diventa grande. Niente scritte sopra il campo nel doppio (06/11). (D1)
2. **Aiutare sull'errore vero.** L'aiuto per il tempo del colpo si accende per chi sbaglia il tempo, non per un livello.
   Il consiglio di fine partita si mostra, detto in positivo. La correzione del tempo segue il canale, non la modalità
   fiera. (D2, D7)
3. **La prova è l'inizio della partita.** Si sceglie prima, poi si entra in campo una volta: tutorial corto la prima
   volta, scambi di prova, partita, di fila. La prova si fa una volta per persona e telefono, come diceva l'utente il
   12/11. (D3)
4. **Ogni schermata sa da dove la si guarda.** Per ognuna si scrive prima chi la apre, da dove e con che cosa in mano
   (TasteSkill, passo 1). Quelle che arrivano con chi gioca in campo si leggono da lontano (almeno 4,6 cqh sul portatile,
   comandi almeno 6 cqh) e si comandano dal telefono. Quelle da vicino restano da vicino. (D4, D20)
5. **Un dispositivo conduce per ogni momento, e lo dice.** Senza operatore il telefono in mano avvia, riprende e
   rigioca; «Sono pronto» è l'unico avvio. In partita un comando dal telefono non è un tocco semplice: il palmo tocca il
   velo e il dito preme il tasto di accensione (dati di fiera). (D4, D9, D14)
6. **L'edizione decide il modello, non solo il marchio.** Voci nuove nel pacchetto: chi gioca (si ricorda · nuovo),
   prova (una volta · a ogni partita), chi conduce (telefono · operatore), rivincita (subito · con la scelta), battuta,
   parole, aiuti. Si cambia una voce, non «l'online». La fiera resta com'è. (D5 e i problemi che cambiano segno)
7. **Dove la stessa persona torna, il gioco la ricorda:** persona, telefono, ultima partita, e un «Continua» in un posto
   fisso. (D6)
8. **Un fatto, un posto, un nome.** Lo stato del telefono ha un componente solo, con il rimedio vero accanto, sul
   dispositivo che si ha in mano. Un glossario comune ai due schermi, un solo nome di riserva, la famiglia «io» in un posto
   solo. (D9, D11, D18)
9. **Il volto è il telefono-racchetta, non il marchio.** Ogni schermata principale passa la prova «copri il marchio»:
   coperto il nome dell'evento, deve restare riconoscibile. Campo e personaggio scelti si vedono come scena. (D17, D8)
10. **Il compito più frequente a un gesto, con un tetto al tempo.** Rigiocare dalla fine partita senza tornare al mouse e
    senza rifare la prova. Si misurano azioni, spostamenti e secondi alla prima palla (`natpf-flusso-tocchi.mjs` e gli
    script di `aggiunte/percorsi/script/`); ogni passo in più si giustifica per scritto. (D3, D4, D13)
11. **Stati onesti e comandi veri.** Neutro per «non ancora», rosso solo per l'errore; il pulsante fa quello che dice il
    testo; «completato» solo se fatto; il fuoco si vede sempre ed è diverso da «scelto». (D9, D22, D25)
12. **Si misura l'online.** Un registro anonimo anche nel generico, dal primo clic e non dalla prima palla. Senza, ogni
    direzione si verifica solo con il telefono simulato. (D10)
13. **Si giudicano le schermate, e c'è un cancello.** Ogni schermata nuova passa la critica TasteSkill in al più 3 giri
    (formato fisso, a 1280×720, 1024×600 e 1920×1080, più il telefono), con le prove «copri il marchio» e «volto», e i
    controlli affidabili di `taste/controlli.md` §4, nelle due edizioni, prima di ogni unione. Le deroghe si scrivono con
    il motivo; le decisioni dell'utente si citano con la data.

---

## 5. Vincoli

### 5.1 Decisioni dell'utente che toccano i problemi

Da `aggiunte/contesti.md` §4, con i numeri nuovi, più quattro decisioni che le verifiche hanno trovato. «Prima del 16/11»
= il registro dei prodotti non c'era: la richiesta valeva per il prodotto unico, usato allo stand. «Riconfermare» = sì se
oggi vale anche online e cambiarla vuol dire chiedere.

| Data | Decisione (parole dell'utente o sintesi) | Nata per | D | Riconfermare per l'online? |
|---|---|---|---|---|
| 17/10 | Menu «lobby in stile console», scelto tra tre proposte | prodotto unico | D17 | sì, se la direzione cambia il menu |
| 23/10 | Dopo il punto dire «chi ha sbagliato, chi vince» | prodotto unico | D1 | no: vincolo (tenere chi ha fatto il punto) |
| 23/10 | «La lobby 1v1 online va resa più semplice e immediata» | online | D12 | no: va già in questa direzione |
| 28/10 | Niente clip video generate per i gesti: animazione 3D e foto | prodotto unico | D8, D19 | no: vale ovunque |
| 28/10 | «Il solo titolo grande è il nome del gioco», partner in una riga piccola | marchio dell'evento | D17 | **sì** (Q5) |
| 28/10 sera | «Gioca ancora» riapre la scelta di livello, formato e durata | prodotto unico | D3, D13 | **sì** |
| 30/10 | Guida rifatta «card per card», testi più grandi | prodotto unico | D19 | no |
| 04/11 | Niente 1v1 tra due PC agli eventi; la sfida «resta com'è ma non si sviluppa oltre» | eventi | D12 | **sì** |
| 04/11 | Tutorial «una volta per sessione e per giocatore», chiuso dal telefono | eventi | D6, D19 | **sì**: a casa «sessione» vuol dire ogni ricarica |
| 06/11 | Esito del colpo fuori dal campo: nel doppio i nomi dei colpi coprivano la visuale | stand | D1 | no: vincolo |
| 08/11 sera | Tutorial corto; riscaldamento facoltativo; con la webcam subito la partita | stand | D3, D15, D19 | webcam senza lezione: **sì** |
| 09/11 | Presa a racchetta: schermo del telefono verso lo schermo di gioco | gesti | D9, D14 | no: vincolo per ogni proposta sul telefono |
| 10/11 | «Nuovo giocatore»: «sì» | stand | D13 | **sì**: a casa non c'è un «prossimo» |
| 12/11 | «La farò una volta e poi farò giocare tante persone diverse… si parte con qualche scambio… poi parte il match vero» | stand di Torino | D3, D6 | **sì**: «a ogni partita da capo» l'hanno scritto gli agenti |
| 12/11 | «Chi gioca: Bambino · Ragazzo · Adulto»: «il gioco non può riconoscere un bambino, quindi lo chiede» | stand | D7 | **sì** |
| 12/11 | «Non voglio che nessuno abbia un vantaggio di punti» | stesso schermo | D7 | no |
| 12/11 | Allenamento: «togli il check che uno deve aver fatto quel gesto» | prodotto unico | D22 | no (resta, ma senza «completato») |
| 13/11 | Collaudo: dopo gli scambi la partita partiva «senza poter scegliere niente» → Pronto dopo gli scambi | collaudo | D3, D4 | no: scegliere prima del campo la rispetta |
| 13/11 | Statistiche «di cui uno può essere fiero (cose positive)» → «mai numeri negativi… niente cosa migliorare» | collaudo | D2, D13 | **da chiedere**: mostrare il consiglio calcolato, detto in positivo |
| 13/11 | Card della tavola: «va bene così» | stand | D13, D5 | **sì** per «MVP», «classifica di oggi», «Livello Evento» fuori dalla fiera |
| 13/11 | Telefoni dello stand: «è inutile ogni volta collegare il telefono, scansionare un QR code e fare la calibrazione» | fiera | D6, D16 | no: è della fiera; la stessa logica per chi torna è Q3 |
| 13/11 | «Sono pronto» sul telefono, «senza che uno clicchi su Gioca» | fiera | D4 | no: va verso «il telefono avvia»; il «Gioca per lo staff» è del coordinatore |
| 13/11 | Servizio: icona del telefono che sale, senza scritte, per tutti i modi (B44) | prodotto unico | D15 | **sì** per la webcam |
| 13/11 | In fiera contro l'avversario batte sempre il visitatore | fiera | D21 | no: detta per la fiera |
| 14/11 | «In modalità evento quindi fiera, dopo "rivincita", devo poter impostare i livelli»; «battuta ad un solo giocatore… la gente non lo capisce» | fiera | D5, D13, D21 | livello: no (era per la fiera, il codice lo applica ovunque); battuta: **sì** |
| 14/11 | «Gioca come Ospite»: senza nome fuori classifica | stand | D13 | no |
| 15/11 | Telefono bloccato in partita, «come se fosse bloccata fino alla fine del match» (B51) | fiera | D14, §7 | **sì**: online «da decidere», nel codice acceso (Q4) |
| 16/11 | Due prodotti; ogni richiesta «di base FIERA» | — | tutti | no (regola di lavoro) |
| 16/11 | Nome dal telefono prima di «Sono pronto» («vale anche online» scritto dall'agente) | fiera | D4, D11 | **sì** |
| 16/11 | Conto «Allenati un po'!» prima degli scambi («vale anche online» dell'agente) | fiera | D3, D18 | **sì** |
| 17/11 | B64: sì a fascia una volta sola, livello senza doppioni, impostazioni doppie; no alla mano in due posti | entrambi | D11, D12 | mano: **sì** |
| 17/11 | Salvaschermo con partita dimostrativa | fiera | D29 | no |
| 18/11 | Mascotte solo nel programma Windows; FITP Simulator «white label, brandizzabile a seconda degli eventi»; «tornerà sul campo esports FITP» | prodotti | D5, D17 | **sì** (Q1, Q2) |
| 19/11 | Calibrazione «Giocando» «importantissima» | fiera | D3 | no: vincolo per ogni direzione |
| 19/11 | Lingua dal telefono; «Avversario» al posto di «CPU»; «Al servizio» che lampeggia | fiera («vale anche nel web» dell'agente) | D11, D18 | lingua del computer: **sì** |
| 23/11 | Un codice, due modalità; stand «nascoste, riattivabili»; nome «Tennis Simulator»; valori dello staff fissi nel generico; installer generico pubblicato | prodotti | D5, D6, D10, D21 | valori fissi: **sì** |
| 23/11 | Campo del generico «più bello, magari all'aperto e vivace… magari turchese» | generico | D17 | no: è il volto del generico, va usato |
| 24/11 | Campi e circa 20 personaggi scelti «dal menu prima della partita», ricordati; «la prossima versione fiera servirà a un altro evento» | generico | D17, direzione C | no: recente, per il generico |
| 24/11 | Rimbalzo realistico: «Spento, solo Tennis Sim.» | generico | D11 | no |
| 25/11 | Ripensare la UI/UX dell'online; la fiera resta com'è finché l'utente non decide | generico | tutti | no |

**Aperte, mai decise**: per chi è il generico (domanda 1 di `PRODOTTI` §4); telefono bloccato in partita online (domanda
2, codice acceso: `natpf_kiosk.js:106`); «Chi gioca» salvato (`PROJECT_MEMORY.md:1188`); che cosa contiene un pacchetto di
marchio (`PRODOTTI:107-108`); che cosa vuol dire «campo esports FITP».

### 5.2 Regole tecniche (CLAUDE.md, PROJECT_MEMORY)

- Lavoro solo su `natpf-simulator`, un agente alla volta; ogni passo con test verdi, commit, push, documenti e, se cambia
  il contenuto, pacchetti con una versione nuova.
- Preservare gameplay, gesti, webcam e LAN. Ogni cambio al riconoscimento dei gesti richiede test. Le dimostrazioni dei
  colpi devono corrispondere agli algoritmi reali.
- CSS con `cqw/cqh` e `@container natpf`, mai `vw/vh` né `@media`; JS con `viewport()` di `natpf_screen.js`.
- Niente dipendenze né asset pesanti; zip Cloudflare sotto 25 MB; prestazioni su Android (niente `backdrop-filter` sopra
  il canvas: il B9 ha misurato da 59 a 27 fps).
- Testi dell'interfaccia in italiano; voce solo in inglese, cartoon; audio originale; nessun nome del gioco commerciale di
  riferimento nei file. Caratteri locali (Barlow, Barlow Condensed): l'installer va offline.
- Chi aggiunge un modo di cominciare a giocare chiama `demoteStale()`, `freshForActivity()` e `activityStarted()`
  (`PROJECT_MEMORY.md:170-176`). Chi aggiunge una schermata guidata dà «Avanti» o «Salta» sul computer e sul telefono.
- I telefoni con la pagina di prima devono continuare a funzionare (protocollo `tp`); l'app Android dello stand usa la
  stessa pagina.
- Ogni cambio si prova nelle due edizioni (generico e `torino-2026`) e alle misure 1280×720, 1024×600, 1920×1080, 2×2,
  3×2, 1920×540, 720×720, più il telefono 360-430 px.
- TasteSkill: niente skill intera nel repository e niente Stop hook (blocca la fine dei turni); sì a un piccolo strumento
  nostro (`tools/ui-check/`, circa 200 KB, con `probe.mjs`, `rules.mjs`, `cdp.mjs` della 2.1.5 e l'avviso MIT);
  `consistency.mjs` (1 MB) fuori, a una versione fissata. Soglie nostre: 2,6 cqh per il testo, 6 cqh per i comandi,
  fuoco diverso da «scelto».
- Le prove nel browser non bastano per il telefono: QR da lontano, iPhone con il permesso negato, vibrazione e schermo che
  si spegne vanno provati su un telefono vero. L'avviso «localhost» e l'avviso «Lo schermo può spegnersi» vengono
  dall'ambiente di prova: non si giudicano come problemi del prodotto.

### 5.3 Che cosa non si cambia con il CSS

| Problema | Dove sta la logica | D |
|---|---|---|
| Feedback della partita e aiuto sul tempo | `natpf_shot_feedback.js`, `natpf_gesture_hud.js`, `natpf_point_call.js`, `natpf_timing_cue.js`, `natpf_match_stats.js` (`tipsOf`), `natpf_phone_racket.js:284-285`, `natpf_skill.js:466-468` | D1, D2 |
| Ordine dei passi, prova come tappa, uscite automatiche, «Indietro» | `natpf_lobby.js` (`LOBBY_STEPS`, `connectTarget`, `stepReady`, `autoAdvance`, `_pageTrial`) | D3, D12, D24 |
| Chi conduce, comandi dal telefono, pausa | `racchetta.html`, `racchetta.js`, `phone-screen.js`, `phoneGamePhase`, `natpf_ready_go.js`, `natpf_rematch.js`, `natpf_pause.js` | D4, D14 |
| Voci dell'edizione | `edizioni/*.js`, `natpf_edition.js:64-72`, letture in `natpf_ui.js` e `natpf_lobby.js` | D5, D21 |
| Memoria della persona e del telefono | `link.js:101`, `pairing.js`, `natpf_phone_racket.js:999`, `natpf_intro.js:123`, `natpf_trial*.js` | D6 |
| Modello del livello | `natpf_who.js`, `index.html:796-806`, `natpf_match_stats.js:33`, `natpf_timing_cue.js:68` | D7 |
| Immagini della guida e del tutorial | `public/guide/*.jpg`, `natpf_tutorial_bg.js`, `natpf_onboarding.js:62` | D8 |
| Stato del telefono e rimedi | `natpf_ui.js:986-1016`, `racchetta.js:398`, `:965`, `:727-736`, `natpf_phone_watch.js` | D9 |
| Registro e pubblicazione | `edizioni/generico.js:27`, registro dello stand, costruzione dello zip | D10 |
| Dove sta ogni impostazione | righe di `index.html`, letture in `natpf_ui.js` e `natpf_lobby.js` | D11 |
| Fine partita | `natpf_end_card.js`, `natpf_match_stats.js`, `natpf_ui.js:195-205`, `natpf_new_player.js` | D13 |
| Gioco aperto sul telefono | `natpf_intro.js:128`, `natpf_versus_ui.js:23` | D16 |
| Fuoco nelle finestre | `inert`, `aria-modal`, gestione del fuoco nel JS | D24 |

Con il CSS si risolvono: la scala in cqh (D20 e le scritte di D4), contrasto e anello del fuoco (D25), una parte del
catalogo (D23) e del volto (D17). È il motivo per cui il B84, che toccava solo i colori, non ha cambiato l'esperienza.

### 5.4 Domande per l'utente

Da `aggiunte/contesti.md` §8. La prima risposta è quella consigliata, dove c'è.

- **Q1 · Per chi è prima di tutto Tennis Simulator?** a) Per tutti e due, e ogni pacchetto decide: a casa si ricorda chi
  gioca e comanda il telefono; all'evento conduce l'operatore e ogni partita è una persona nuova *(consigliata)*. b) Prima
  per la casa. c) Prima per gli eventi e il campo esports.
- **Q2 · «Campo esports FITP» che cosa vuol dire?** a) Un luogo con postazioni dove le stesse persone tornano. b) Eventi e
  tornei, ognuno con il suo pacchetto e un operatore. c) Un torneo online, da casa. *(domanda di fatto)*
- **Q3 · A casa valgono le regole chieste per lo stand?** (prova a ogni partita, livello dopo «Rivincita», battuta sempre
  allo stesso) a) No: a casa il gioco ricorda persona e telefono, la rivincita riparte subito, si sorteggia chi batte
  *(consigliata)*. b) Sì, come allo stand. c) Ognuna diventa una scelta nelle Opzioni.
- **Q4 · A casa chi comanda avvio, pausa, ripresa e rivincita? Il telefono resta bloccato in partita?** a) Il telefono,
  con «Sono pronto» unico avvio; il mouse resta un'alternativa; il telefono non si blocca *(consigliata)*. b) Il telefono
  comanda e resta bloccato, con una pressione lunga per sbloccarlo. c) Il computer, come oggi.
- **Q5 · Nel white label che cosa resta il volto del gioco a ogni evento?** a) Il telefono-racchetta e il campo scelto,
  grandi nel menu; il marchio in un posto fisso, più piccolo *(consigliata)*. b) Il marchio grande come oggi. c) Lo decide
  ogni pacchetto.
- **Q6 · Scelte prima o dopo il campo?** a) Prima, in una pagina con le ultime scelte già segnate, poi in campo una volta
  sola *(consigliata: rispetta il 13/11 e il 24/11)*. b) Subito in campo, scelte dopo il primo game. c) Come oggi.

In più: mostrare il consiglio calcolato a fine partita, detto in positivo (13/11); «Chi gioca» salvato; misurare l'online
con un registro anonimo.

---

## 6. Tre direzioni strutturali

Tre modi diversi di organizzare schermate, flussi e priorità, non disegni. In tutte e tre si fanno comunque: il feedback
in partita e l'aiuto sul tempo (D1, D2), le voci nuove del pacchetto (D5, condizione per tutto il resto), le immagini
senza marchi (D8), il livello per velocità (D7), il registro dell'online (D10), il volto (D17), il glossario (D18), la
scala in cqh (D20), catalogo, fuoco e contrasto (D23, D25). Ognuna si attiva con una voce dell'edizione: la fiera e i
pacchetti evento non la vedono finché l'utente non decide.

### A · «Il campo base»: una pagina di scelte prima del campo, poi una sola visita in campo

- **Idea.** La procedura a tappe sparisce. Dopo l'intro una pagina risponde a «con che partita gioco?». In alto il blocco
  del telefono: collegato, oppure QR con il link, oppure «con cosa giochi». Sotto, già segnate con le ultime scelte:
  modalità (da solo · in due qui · in due a distanza), livello, campo e personaggio mostrati come scena, durata. «Gioca»
  sempre in basso a destra. Allenamento, Minigiochi, Opzioni e Guida diventano voci secondarie. Poi si entra in campo una
  volta: tutorial (la prima volta), scambi di prova, partita, di fila. A fine partita «Rivincita» è la stessa partita con
  un tocco; «Cambia» riporta alla pagina.
- **Cosa risolve.** D3 (una visita sola, niente Pronto dopo il campo), D4 in parte (nessuna pagina di scelte arriva in
  campo), D9 (un solo blocco del telefono), D11 (la durata in vista), D12 (stesse scelte per chi gioca in due), D13, D17
  in parte. Riusa la pagina della fiera (B41.5), già approvata. Rispetta le parole dell'utente del 12/11 (prova come
  inizio della partita), del 13/11 (poter scegliere) e del 24/11 (scelte prima della partita).
- **Cosa rischia.** La pagina può diventare un Pronto più carico (oggi 35 controlli e 44 scritte) se non nasconde quasi
  tutto dietro «Altre impostazioni». A 1024×600 lo spazio è poco. Al primo avvio il QR accanto a 20 personaggi confonde.
  Da sola non risolve D6 (memoria) né i comandi dal telefono.
- **Si può fare senza chiedere**, come prototipo nel generico dietro una voce dell'edizione. Da chiedere solo il menu «in
  stile console» (17/10) al momento di unirlo.

### B · «Il telefono conduce»: il computer è il televisore, il telefono il telecomando

- **Idea.** Schema dei giochi di gruppo con il telefono come controller. Dove non c'è operatore il telefono porta il
  giro: «Sono pronto» è l'unico avvio; pausa e ripresa con un gesto o una pressione lunga (non un tocco: palmo e tasto di
  accensione); rivincita dal telefono; vibrazione per «tocca a te» e fine partita. Il computer mostra poche cose grandi,
  leggibili da 1,5-3 m: stato, scena, punteggio, il perché del punto. Collegamento con QR, link e un avviso quando il
  gioco è aperto sul telefono.
- **Cosa risolve.** D4 (niente ritorni al mouse), D14 (pausa coerente), D16 (avviso sul telefono), D20 (lo schermo mostra
  poco e grande), D9 in parte (il rimedio sulla mano), D18 (un nome per momento, uguale sui due schermi).
- **Cosa rischia.** È il lavoro più grande sulla pagina del telefono e sul protocollo, vicino al riconoscimento dei gesti
  (test obbligatori). Con la presa a racchetta (09/11) in partita il telefono non si legge: i comandi devono funzionare
  alla cieca. Webcam e mouse vogliono un'altra strada. Nello stesso schermo due telefoni conducono insieme. iPhone e
  permessi dei sensori. Il blocco del telefono online va deciso prima (Q4).
- **In parte senza chiedere**: pausa, ripresa e rivincita anche dal telefono; nel generico togliere il «Gioca per lo
  staff», che è una scelta del coordinatore. Da chiedere il blocco online e il computer «televisore».

### C · «Gioca subito, poi scegli»: partita immediata e persona ricordata

- **Idea.** L'ordine si capovolge. Al primo avvio si collega il telefono e si è subito in una partita vera con i valori
  di base. La lezione sta dentro le prime palle (segnale, presa, un consiglio breve vicino alla palla) e il
  riconoscimento impara da quei colpi. Dopo il primo game il gioco chiede «vuoi cambiare livello, campo, personaggio o
  durata?». Il gioco ricorda la persona e il telefono. Chi torna trova «Continua come Ada» in grande, con lo stato del
  telefono. La rivincita è la stessa partita con un tocco, senza prova.
- **Cosa risolve.** D3 (tempo alla prima palla minimo), D6 (memoria), D11 (famiglia «io»), D19 (si impara giocando), D13
  (rivincita con un tocco), D7 (il livello si regola giocando).
- **Cosa rischia.** Va contro la decisione dell'utente del 24/11 (campi e personaggi scelti «dal menu prima della
  partita») e contro tre regole da riconfermare (12/11, 13/11, 14/11). La calibrazione «Giocando» è «importantissima»: le
  prime palle di una partita vera devono dare un campione buono come gli scambi. A casa il telefono passa di mano: serve
  un «Chi gioca?» rapido. Ricordare il telefono tra due caricamenti cambia il collegamento (`link.js:101`) e la sua
  sicurezza. La fiera vuole il contrario: serve la voce del pacchetto (D5).
- **Non senza chiedere**: servono Q3, Q6 e «Chi gioca» salvato.

### Confronto

| | A · Campo base | B · Il telefono conduce | C · Gioca subito |
|---|---|---|---|
| Che cosa cambia | le pagine del menu e l'ordine dei passi | chi comanda, la pagina del telefono, il protocollo | l'ordine, la memoria, le regole dell'online |
| Quanto codice nuovo | medio (la pagina della fiera esiste) | alto | alto (memoria del telefono, apprendimento in partita) |
| Decisioni dell'utente da rivedere | poche (menu del 17/10) | blocco del telefono online; «Gioca» per lo staff | 12/11, 13/11, 14/11, 24/11, «Chi gioca» salvato |
| Senza chiedere | sì, come prototipo | in parte | no |
| Rischio sui gesti | basso | medio | medio (calibrazione) |
| Problemi coperti | D3, D4 in parte, D9, D11, D12, D13, D17 in parte | D4, D9 in parte, D14, D16, D18, D20 | D3, D6, D7, D11, D13, D19 |

Le direzioni si combinano: la memoria di C e i comandi dal telefono di B stanno bene sopra la pagina di A. L'ordine
sensato è A come prototipo subito, B nelle parti che non chiedono decisioni, C solo dopo le risposte Q3 e Q6.

---

## 7. Smentiti dalla verifica

### 7.1 Problemi tolti

Per tutti e cinque il verdetto complessivo era «conteso»: la verifica «riproduci» ha confermato le misure, quella
«contesta» ha smentito la tesi. Li tolgo perché la tesi non regge; i fatti veri sono passati ad altri problemi.

| Ex | Titolo della versione 1 | Perché non regge | Dove sono finiti i fatti veri |
|---|---|---|---|
| ex D4 | «Pronto per la partita» risponde a cinque domande, e la risposta che conta è la più piccola (fonti F23, C2, G7, TS3) | La pagina non è un cancello: «Gioca» è sempre acceso e a telefono scollegato apre il QR. Il testo dice che cosa succede dopo (note «Telefono da ricollegare: con «Gioca» compare il QR», «Con «Gioca» prima qualche scambio di prova…», `natpf_lobby.js:770`). I gruppi non hanno lo stesso peso. Le misure sono già il punto 7 del B84, e il B84 giudicava lo stesso chip troppo allarmista (`verifica/contesta-1/1-pronto-scollegato.jpg`) | D4 (Pronto arriva in campo, due avvii, titolo fisso), D17 (le cose del generico sono le più piccole) |
| ex D12 | Il menu principale è una vetrina: marchio grande, voci di peso uguale, niente stato né «Continua» (C1, F21, G6, G12) | «Gioca» vince per area (42.240 px² contro 25.809 di «Tennis») e contrasto, e ha il fuoco. Le voci hanno tre pesi (42.240, 32.821, 11.180 px², `natpf-ui.css:653-662`) e ognuna ha il suo fondo (`:637`). In «Con chi giochi?» il fuoco è già sull'azione e Invio va avanti. L'Allenamento non rifà il collegamento (`natpf_lobby.js:126-128`). Il menu l'ha scelto l'utente il 17/10. A 1920 occupa il 13,7-16,5 %, non l'11 % (`verifica/contesta-3/menu-1920x1080.jpg`) | D6 (stato e «Continua»), D17 (volto), D20 (px); «Gioca» scritto due volte è cosmetico |
| ex D14 | Nessun telaio: azione principale e uscita cambiano posto a ogni schermata (G13, G3, G4, G5) | Le coordinate confrontavano contenitori diversi. Dentro ogni contenitore lo schema è lo stesso: uscita a sinistra, azione a destra. Invio vuol dire avanti, Esc indietro; il fuoco parte da «Gioca» e da «Riprendi»; in Pronto Invio avvia. Online il telecomando non c'è (B79). Le schermate senza azione principale non ne hanno bisogno | D13 (fuoco sul body a fine partita, ordine rovesciato del Risultato), D24 (pannello con la sola uscita, «Indietro» della guida), D20 (misure diverse) |
| ex D21 | In partita il telefono è coperto e scrive per nessuno; la vibrazione non è progettata (T1, T10, R6) | Il velo è la richiesta dell'utente del 15/11 (B51), e la presa del 09/11 gira già lo schermo verso il televisore: i testi sotto il velo non tolgono niente. La vibrazione c'è per esito (lunga per perfetto, breve per buono, doppia per errore) e per il conto; chi batte si vede sul televisore (B37-2). «Salta ›» coperto c'è anche sul computer. I dati di fiera danno ragione al velo: il palmo tocca lo schermo (137 telefoni-partita su 437) | Q4 (blocco online da decidere); D4 (fase della pausa non mandata al telefono) |
| ex D26 | Nessuna regolazione d'accessibilità (R16) | Le Opzioni hanno Puntatore Grande, Segnale, Scia, Mano, Volumi (`index.html:529-606`). Lo zoom del browser funziona (al 200 % «GIOCA» passa da 40 a 60 px, `verifica/contesta-7/d26-menu-zoom200.jpg`). 19 regole `prefers-reduced-motion` nel CSS e 2 nel JS. La palla più lenta c'è (Bambino). Sul telefono c'è «Movimento: Corto, compatto». Mancano solo testo più grande e alto contrasto nel gioco, senza prove che servano né richieste | D7 (palla lenta legata all'età), D11 (movimento corto nascosto) |

### 7.2 Affermazioni smentite dentro problemi che restano

| Affermazione della versione 1 | Che cosa dice la verifica | Ora in |
|---|---|---|
| «Online gioca quasi sempre la stessa persona, a casa, da sola» | Nessun documento né dato lo prova; certo è solo «senza operatore» (X3.1) | §1, D5 |
| «Si entra in campo due volte prima di scegliere»; «la preparazione dura metà partita» | Una visita con due fasi, poi uscita e rientro; 27-40 %, non metà | D3 |
| «Chi rigioca rifà tutto» | Nello stesso caricamento rifà solo livello e scambi | D3, D6 |
| «Il telefono in mano non comanda»; «nessuna riga dice dove guardare» | «Sono pronto» avvia; le righe ci sono in 9 passi su 12 | D4 |
| Il titolo «NATPF» del telefono online | Il QR porta `?ed=generico`; il titolo cambia | D5 |
| «69 regolazioni in 22 posti» | Comprende le 21 voci del pannello dello stand; fuori dai fogli dello staff sono 46, in 18 posti online | D11 |
| La sfida in rete «funzione principale» dell'online; «campo, personaggio e durata mai offerti» nello stesso schermo; la barra dell'invito «si sovrappone» | `PRODOTTI` §1 dice solo «sì»; la scelta c'è nei 3 s del conto; la barra spinge in basso | D12 |
| Da «Pronto» 4 Esc «tornando al QR»; 7 casi di fuoco nascosto | Misurato a telefono scollegato; 6 casi su 7 da uno stato forzato | D24 |
| Il consiglio di fine partita «calcolato e dimenticato» | Nascosto per decisione dell'utente del 13/11 | D2, D13 |
| «Vincente dell'avversario» e «Troppo tardi» in contraddizione | Lo stesso fatto da due lati: motivo incompleto | D1 |
| «Metà del tennis non esiste» | In un game serve uno solo; manca il sorteggio | D21 |
| A 1024×600 il pannello del telefono perde il pulsante | Solo per l'avviso «localhost», che online non c'è | D20 |
| Le pagine in px «contro la regola del progetto» | La regola vieta vw/vh e @media, non i px | D20 |
| «Riprendi è il bersaglio più piccolo» | È il pulsante principale, con il fuoco ed Esc | D14 |
| Senza webcam «vicolo cieco»; «Gioca con i tocchi» pannello da prova; testi della webcam da sviluppatore | Due uscite; via d'uscita voluta; una sola frase da sviluppatore | D15 |
| «QR senza alternativa» | Nella pagina ci sono il link e la webcam | D16 |
| «Il telefono non mostra mai la presa»; «la guida descrive una calibrazione che non si fa» | Voluto (B9); testo vecchio ma non falso | D19 |
| «Lo schermo può spegnersi» sui due schermi | Viene dall'ambiente di prova | D26 |
| «Bahnschrift chiesto e mai caricato» | Su Windows è un carattere di sistema | D23 |
| «Schermate senza titolo» | Ogni pagina ha un titolo visibile; manca solo l'h1 nel codice | D25 |
| Pagina della fiera «in px» sul ledwall; menu del 3×2 al 14 % | Cresce in cqh; il menu è quello generico, al 16 % | D29 |
