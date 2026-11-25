# Dati veri · partite delle fiere e collaudi dell'utente, letti con la lente della diagnosi

B85 · aggiunta · 25/11/2026 · sola lettura sul repository (ramo `natpf-simulator`, `d483f8b`). Niente browser.

Le sei analisi del B85 e la diagnosi (`b85/diagnosi.md`, D1-D28) usano solo il telefono simulato. Con `grep` nessuna cita
i registri delle fiere né i collaudi dell'utente (cercati `misure-torino`, `misure-fiera-18-19`, `registro-tempo`,
`collaudo-13-11`, `collaudo-17-11`, `SEGNALAZIONI`, `PROVA_GUIDATA`, «587», «325 partite», «1924»: zero righe). Qui
metto quei dati accanto a ogni D.

Calcoli e controlli di coerenza: `b85/aggiunte/dati-tipici.mjs` (`node dati-tipici.mjs`: «Tutti i controlli tornano»).

**Come leggere.** «Letto» = numero scritto in un documento del repository (con file e riga). «Calcolato» = conto mio sui
numeri letti. «Dedotto» = ragionamento mio, non misurato. «Guardata» = schermata di un'altra analisi che ho aperto.

---

## 0. Fonti e limiti

| Fonte | Che cosa contiene | Periodo | Quanto |
|---|---|---|---|
| `docs/b36/misure-torino.md` | partite, modi, durata, nome, tempo dei colpi, trofei | fiera di Torino, 13-16/11 | 587 partite |
| `docs/b73/misure-fiera-18-19.md` | modi, livelli, colpi, mancini, lato rispetto alla palla, direzione | fiera, 18-19/11 | 325 partite, 7.542 colpi |
| `docs/b71/registro-tempo.md` | voti dei colpi, colpi a vuoto, pause del Player 2, segnale | 18-19/11 | stessi registri |
| `docs/b71/sensori.md` | buchi dei sensori, schermo spento, tocchi sul velo | 18-19/11 | 437 telefoni-partita |
| `docs/b71/gesti.md` | che cosa imparano gli scambi di prova | 18-19/11 | 493 scambi di prova |
| `docs/b77/riconoscimento.md` | assi del giroscopio, pallonetto | 20-22/11 | nessun dato d'esperienza nuovo |
| `docs/b45/telefono-che-si-scollega.md` | perché il telefono cade, richiesta dell'utente | 14/11 | prove di laboratorio, nessun conteggio di cadute vere |
| `docs/b40/fine-partita-v2.md` §3.1 | trofei ritarati sui dati di Torino | 16/11 | rimanda a `misure-torino.md` §4 |
| `docs/PROJECT_MEMORY.md:1814-1826` | registri del 20-21/11 (B75) | 20-21/11 | «118 partite sui sensori del browser» il 21/11 |
| Collaudi dell'utente (5 documenti, §2) | richieste e segnalazioni con le sue parole | 23/10-17/11 | 24 punti |

**Limiti, da tenere sempre a mente.**

1. **Tutti i numeri sono FIERA.** Stand con l'operatore al mouse, telefoni dello stand già abbinati (zero QR), Android 17
   con Chrome 157 nell'app 1.0.4 (18-19/11), rete locale, modalità fiera accesa, partite da un game decise dallo staff,
   un visitatore nuovo a ogni partita, schermo grande a 2-4 m.
2. **L'ONLINE non ha nessun dato.** Nel generico il registro è spento con tutto lo stand
   (`natpf-tennis/src/natpf/edizioni/generico.js:27`, `stand: false`); `docs/PRODOTTI_FIERA_E_ONLINE.md` §1: registro
   «ONLINE no (oggi il web non ha l'indirizzo)». Nessun numero di questo file misura l'online.
3. **Il registro comincia con la partita.** Chi lascia nel menu, al QR, nel tutorial o negli scambi di prova non lascia
   traccia nei documenti. Il «prima della prima palla» con persone vere non è misurato da nessuno.
4. **I registri grezzi non sono nel repository.** Ho solo gli aggregati dei documenti: non posso rifare i conti né
   dividere per persona.
5. **L'età non si registra.** Il livello «Bambino · Ragazzo · Adulto» si sa, chi c'era davvero no.
6. **Versioni diverse.** Torino (13-16/11) è prima della correzione dell'anticipo (B56, 16/11). Il 18-19/11 ha la
   correzione di 100 ms ma non ancora il «Perfetto» più largo (B71, 19/11). I numeri sul tempo dei due periodi non si
   sommano.

---

## 1. I numeri che toccano l'esperienza

| # | Misura | Valore | Fonte | Che cosa dice per l'esperienza | Vale per l'ONLINE? |
|---|---|---|---|---|---|
| N1 | Modi di gioco | Torino: contro l'avversario 371 (63,2 %), stesso schermo 216 (36,8 %). 18-19/11: stesso schermo 292 su 325 (89,8 %), avversario 33 | `misure-torino.md:10`; `misure-fiera-18-19.md:38-39` | Quando i due telefoni sono già pronti, in due è il modo più giocato | No: in fiera zero QR e telefoni dello stand. A casa servono due telefoni |
| N2 | Durata di una partita finita | 74 s di media, metà sotto 66 s; 99 % a un game | `misure-torino.md:10-11` | La partita dura poco: ogni secondo di preparazione pesa | In parte: online la durata di base è anche 1 game (`index.html:873`) |
| N3 | Partite abbandonate | 34 su 587 (5,8 %); 552 finite | `misure-torino.md:9` | Chi comincia arriva in fondo: la fine partita si vede nel 94 % dei casi | Non si sa |
| N4 | Nome inserito | 64 % delle partite (prima del B54 solo dal computer) | `misure-torino.md:11` | Una partita su tre è senza nome, anche con lo staff accanto | Non si sa |
| N5 | Livello contro l'avversario | Adulto 16, Ragazzo 14, Leggenda 2, Bambino 1 (33 partite) | `misure-fiera-18-19.md:39` | Ragazzo quasi quanto Adulto (42,4 %); Bambino quasi mai; i livelli per esperti 2 volte | No: in fiera sceglie lo staff guardando chi gioca (diagnosi §3.2 riga f) |
| N6 | Tempo del colpo, Torino | 84-91 % dei colpi in anticipo, errore medio +105…+221 ms; «Perfetto» nel 23 % dei top spin; anticipo di circa +120 ms a ogni velocità, versione, latenza e postazione | `misure-torino.md:29-32`, `:59-63` | L'errore più frequente, di gran lunga, è colpire troppo presto. Lo spostamento costante «fa pensare a un errore di sistema» | **Sì, probabilmente** (dedotto): online la correzione della fiera non c'è (X2.2) |
| N7 | Tempo del colpo, 18-19/11 (con la correzione di 100 ms) | Perfetto 25,7 %, anticipo 29,8 %, molto in anticipo 20,5 %, ritardo 18,6 %, molto in ritardo 5,4 % (7.542 colpi). In anticipo 50,3 % contro 24 % in ritardo (calcolato). Con il «Perfetto» più largo del B71, simulato: 34,4 % | `registro-tempo.md:52-57` | Anche corretto, l'anticipo resta il doppio del ritardo. Tre colpi su quattro non sono «Perfetto» | No: online né correzione né «Perfetto» più largo |
| N8 | Colpi a vuoto | 1.502 contro 7.542 colpi (circa uno ogni 5); 779 «tardi»; 19,9-22,3 % per colpo nelle partite della 18.3 | `registro-tempo.md:5`, `:15`; `misure-fiera-18-19.md:194` | Un gesto su sei non tocca la palla. Che cosa si vede in quel momento conta | Non si sa |
| N9 | Colpi negli scambi di prova | 1.924 su 7.542 (25,5 %); 493 scambi, 3,9 colpi ciascuno (calcolato); «Perfetto» 29,2 % negli scambi contro 24,5 % in partita | `misure-fiera-18-19.md:37`; `registro-tempo.md:56` | Un colpo su quattro dello stand è di prova | Online gli scambi si rifanno a ogni partita come in fiera (`natpf_trial.js:48-49`, diagnosi D2) |
| N10 | Che cosa imparano gli scambi di prova | prima del B71 niente nel 49 % (243 scambi, «none»); stima dopo il B71 11 % | `gesti.md:10`, `:24-26` | Fino al 19/11 metà degli scambi di prova era tempo perso; dopo, la stima è buona ma non misurata | Sì (stessa regola), non misurato |
| N11 | Colpi dei mancini | 416 su 5.618 (7,4 %); non peggio dei destri (metà entro ±51° contro ±59°) | `misure-fiera-18-19.md:40`, `:83-84` | La mano conta per circa un colpo su 13 | Non si sa |
| N12 | Lato rispetto alla palla | 2.111 colpi su 5.618 (37,6 %) giocati con il lato opposto alla palla | `misure-fiera-18-19.md:85-86` | Un colpo su tre «al contrario»; l'utente l'ha visto (17/11, §2) | Probabile (stesso riconoscimento), non misurato |
| N13 | Direzione | metà dei colpi con la cima entro ±58°; il momento del colpo decide il 72-78 % della mira | `misure-fiera-18-19.md:14-16`; `misure-torino.md:18-19` | La direzione si governa con il tempo, non con la punta del telefono | Sì (stesso codice) |
| N14 | Schermo spento con il tasto | P1 23 e P2 30 volte, pause di 5-8 s; i buchi di almeno 1 s sono tutti a schermo spento (36 su 36) | `sensori.md:12-13` | Impugnando, il tasto di accensione si preme: uno spegnimento ogni 4-6 partite (53 in 219-325 partite: calcolato) | Peggio (dedotto): online niente app che riaccende lo schermo |
| N15 | Tocchi sul velo | buchi da ~200 ms in 137 telefoni-partita su 437; correlazione 0,87 con i tocchi; 15,9 buchi al minuto con più di 50 tocchi | `sensori.md:12` | In partita il palmo tocca lo schermo, spesso e senza volerlo | Probabile (stessa presa), non misurato |
| N16 | Pause del Player 2 | «pagina nascosta» 82 s il 18/11 e 45 s il 19/11; «sensori fermi» 26 s e 7 s | `registro-tempo.md:14` | Le pause del telefono sono normali, non rare | Non si sa |
| N17 | Sensori del browser al posto dell'app | 118 partite il 21/11 | `PROJECT_MEMORY.md:1826` | Il collegamento cambia stato anche a partita in corso | Online c'è solo il browser |
| N18 | Trofei | con le soglie dei giocatori simulati: Cecchino 0,7 %, Muro 0,7 %, Asso 0,3 %, Maratoneta 2,7 % (753 lati). Servizio: mediana 87 km/h, 9 su 10 sotto 107 (bronzo di Razzo a 140). Cecchino di bronzo 2,0 → 6,8 % dopo il B71 (obiettivo 10-12 %) | `misure-torino.md:36-50`; `registro-tempo.md:70-75` | Le persone vere prendono pochi trofei: la card mostra spesso «Prossimo trofeo» | Online le soglie sono le stesse; dati nessuno |
| N19 | Segnale del momento giusto | acceso al più in 17 partite su 325 (5,2 %): Adulto 16 + Bambino 1. Spento nelle 292 dello stesso schermo, nelle 14 con Ragazzo, nelle 2 a Leggenda | calcolato da `misure-fiera-18-19.md:38-39`, `registro-tempo.md:142-144`, `natpf_timing_cue.js:68-73` | L'unico aiuto per l'errore più frequente (N6, N7) si vede in una partita su venti | Online acceso di base contro l'avversario con «Adulto» (`index.html:804`), spento nello stesso schermo e con «Ragazzo» |

---

## 2. I collaudi dell'utente

Cinque documenti. Le parole tra «» sono dell'utente, riportate dai documenti. Il resto è il riassunto del documento.

| # | Data | Segnalazione | Dove | Categoria | D |
|---|---|---|---|---|---|
| U1 | 23/10 sera | «La modalità multiplayer su Cloudflare non va» | sfida in rete | flusso | D7 |
| U2 | 23/10 sera | «la calibrazione dei gesti del Player 2 non vede l'arena di allenamento» (chi non trovava i pulsanti «restava lì e l'host aveva «Gioca» spento») | sfida, ospite | flusso | D7 |
| U3 | 23/10 sera | «la lobby 1v1 online va resa più semplice e immediata» | sfida, invito | flusso | D7 |
| U4 | 23/10 sera | colpi a rete con il tempo perfetto che finiscono in rete (il messaggio diceva «Perfetto» con l'anello verde) | partita | in partita | D18 |
| U5 | 23/10 sera | punto con la palla fuori: «chi ha sbagliato, chi vince» | partita, punto | in partita | D18 |
| U6 | 23/10 sera | moviola che non mostra l'ultimo punto | pausa | pausa | D20 |
| U7 | 23/10 sera | pallonetti e palle corte quasi mai riusciti | riconoscimento | solo gioco | — |
| U8 | 23/10 sera | figura dell'impugnatura poco chiara | spiegazioni | spiegazioni | D10 |
| U9 | 23/10 sera | corsa in avanti senza motivo dopo il servizio | movimento | solo gioco | — |
| U10 | 13/11 | «Su un game BO1 la battuta era alternata e non fissa ad un giocatore» | partita, servizio | in partita (regola che non si vede) | D19, D17 |
| U11 | 13/11 | dopo gli scambi di prova la partita partiva subito, «senza poter scegliere niente» (parole del documento) | Pronto | flusso | D1, D4 |
| U12 | 13/11 | «Le statistiche alla fine del match sono troppe e poco comprensibili: forme tondeggianti e statistiche di cui uno può essere fiero (cose positive)» | fine partita | fine partita | D11 |
| U13 | 13/11 | «Al servizio» assente nello stesso schermo | partita | in partita | D18 |
| U14 | 13/11 | scia della palla troppo larga e luminosa | partita | in partita | D18 |
| U15 | 13/11 (11:25) | «Fuori» e punto prima che la palla cada | partita | in partita | D18 |
| U16 | 13/11 (11:25) | chi deve servire «con un elemento di gioco» | partita | in partita | D18 |
| U17 | 13/11 (11:25) | il «cerchietto bianco che segue la palla» (non spiegato) | partita | in partita | D18 |
| U18 | 13/11 (11:25) | pannello dello stand dal programma Windows | stand | stand | D28 |
| U19 | 13/11 sera | «Il triangolino in alto è orribile, meglio la casella tonda che usavi prima "al servizio"» | partita | in partita | D18 |
| U20 | 14/11 | «a volte il telefono si disconnette da solo»; «la ledwall si disconnette e dice "scollegato"» | telefono | telefono | D9 |
| U21 | 17/11 | «Uno dovrebbe essere Drop e l'altro Lob, qui hai messo entrambi Lob» | fine partita | fine partita | D11, D28 |
| U22 | 17/11 | «Ti ho chiesto esplicitamente gif e quindi immagini animate, io sul display vedo immagini statiche» | fine partita | fine partita | D26, D28 |
| U23 | 17/11 | «Ho l'impressione … che il dritto e rovescio siano invertiti a volte» | partita | in partita | D18 |
| U24 | 17/11 | «il cerchio di anteprima di dove finisce la palla non mi pare ci sia da entrambi»; «TORINO dritto» | partita, stesso schermo | in partita | D18, D7 |

Fonti: U1-U9 `docs/NATPF_SEGNALAZIONI_2026-10-23_SERA.md:5-10` e `:31-33`; U10-U14 `docs/b35/collaudo-13-11.md:15-21`,
`:51`, `:76-79`, e la citazione di U12 in `natpf-tennis/src/natpf/natpf_match_stats.js:224-225`; U15-U19
`docs/b37/collaudo-13-11-bis.md:3-10`, `:119-122`, `:205`; U20 `docs/b45/telefono-che-si-scollega.md:3-4`, `:16`;
U21-U24 `docs/b61/collaudo-17-11.md:6-11`. `docs/NATPF_PROVA_GUIDATA_2026-10-23.md` è un protocollo di prova (30 minuti,
telefono e webcam, con la diagnostica): non riporta esiti, quindi non conta come prova di niente.

**Conteggio** (24 punti): **in partita 11** (U4, U5, U10, U13-U17, U19, U23, U24) · flusso 4 (U1, U2, U3, U11) · fine
partita 3 (U12, U21, U22) · telefono 1 (U20) · spiegazioni 1 (U8) · pausa 1 (U6) · stand 1 (U18) · solo gioco 2 (U7,
U9). **Nessun punto** riguarda il menu principale, le Opzioni, la pagina «Collega» o la guida.

**Che cosa si legge nei collaudi.**

- **Chi conosce il gioco meglio di tutti non ha capito quattro segnali della partita**: il servizio che passava di mano
  (U10: una regola della fiera che nessuna scritta diceva), il cerchio bianco (U17), il «Fuori» detto prima della caduta
  (U15), dritto e rovescio «invertiti» (U23). Ognuno è stato corretto con un segnale in più, in un posto suo (riga
  «Formato veloce», scritta del cerchio per 3 palle, verdetto all'atterraggio, campo `pl` nel registro). È la causa di D18
  vista dall'utente: un segnale per ogni richiesta, nessun modello unico.
- **Tre richieste dell'utente hanno dato forma alla struttura di oggi**: le scelte dopo gli scambi di prova (U11, 13/11:
  nasce «Pronto per la partita» dopo il campo); la card «solo positiva» senza «cosa migliorare» (U12, 13/11); la scritta
  grande «chi vince, chi ha sbagliato» dopo il punto (U5, 23/10). Chi riprogetta deve rispondere agli stessi bisogni
  (scegliere, sentirsi bravo, sapere chi ha fatto il punto) in un ordine diverso, non toglierli.
- **L'unica richiesta esplicita sull'online** è del 23/10, prima della divisione in due prodotti: la sfida in rete più
  semplice (U1-U3). Conferma D7 dal lato dell'utente.
- **U20**: la parola «scollegato» in grande sullo schermo condiviso ha allarmato il proprietario. Il B45.1 ha messo
  «scritte calme sul ledwall». Lo stato del telefono è anche una questione di tono, non solo di posto (D9).

---

## 3. D per D: che cosa dicono i dati veri

Verdetti: **conferma** · **smentisce** · **cambia priorità** (su o giù) · **cambia la correzione** (il problema resta,
la soluzione giusta è un'altra) · **non dice**. Tutti i dati citati sono FIERA.

| D | Verdetto | Dati veri | Che cosa non vale per l'ONLINE |
|---|---|---|---|
| D1 · 9 stati prima della prima palla | **Conferma**, alta | Partita vera 74 s, metà sotto 66 s (N2): i 28,8 s simulati di preparazione valgono il 39-44 % di una partita (calcolato). Anche in fiera, con 1-2 clic dello staff, la prova dura circa 19 s: il 26 % della partita. Un colpo su quattro è di prova (N9). L'ordine «campo, poi scelte» nasce da U11 (decisione dell'utente del 13/11, B35): l'utente voleva poter scegliere, non scegliere dopo il campo | In fiera il percorso a 9 stati non esiste (pagina della fiera). La durata vale anche online solo perché la durata di base è 1 game |
| D2 · il gioco non ricorda | **Conferma**, alta | 36 % senza nome con lo staff accanto (N4): chiedere a ogni partita fa perdere il nome a una persona su tre. Gli scambi di prova insegnano poco per volta (3,9 colpi, N9) e prima del 19/11 non insegnavano niente nella metà dei casi (N10): ripartire da zero a ogni partita butta via quel poco | In fiera «si riparte da capo» è giusto (visitatore nuovo). I dati non dicono quanto pesi online, dove gioca la stessa persona |
| D3 · due schermi senza regola | **Cambia la correzione** | Il telefono in mano è toccato e premuto senza volerlo (N14, N15). Un comando dal telefono in partita (pausa, ripresa) non può essere un tocco: deve resistere al palmo e al tasto premuto per sbaglio | Online, senza l'app, lo schermo spento ferma la pagina: un comando «alla cieca» dal telefono è ancora più fragile (dedotto) |
| D4 · «Pronto» risponde a cinque domande | **Non dice** | In fiera la pagina non c'è. Unico indizio: i livelli per esperti 2 volte su 33 (N5) | — |
| D5 · impostazioni senza casa | **Conferma**, alta; pesa meno la mano | Mancini 7,4 % dei colpi (N11): la mano chiesta in 7 posti serve a circa un colpo su 13. Ma una mano sbagliata è una delle cause di «dritto e rovescio invertiti» (`collaudo-17-11.md:60-61`): va in un posto solo, ben visibile, non ripetuta | 99 % a un game in fiera dice solo che lo staff non cambia la durata |
| D6 · senza telefono non si gioca | **Non dice** | Tutte le 587 partite di Torino con il telefono (`misure-torino.md:10`); il 18-19/11 tutti i telefoni dello stand. Webcam e mouse mai usati da visitatori | Per l'online non c'è nessun dato |
| D7 · partite in due incomplete | **Cambia priorità, su** | In due 37 % a Torino e 90 % il 18-19/11 (N1): quando costa poco, è il modo più giocato. U1-U3: la sfida online era già un problema per l'utente il 23/10. Nello stesso schermo il segnale è spento (N19) | In fiera i telefoni sono dello stand: zero QR. A casa servono due telefoni e due QR: non sappiamo quanti lo faranno (X2.10) |
| D8 · Indietro e fuoco | **Non dice** | — | — |
| D9 · collegamento | **Conferma**, priorità su (da media ad alta) | U20: «la ledwall … dice "scollegato"». Schermo spento 53 volte (N14), sensori tornati al browser in 118 partite il 21/11 (N17): lo stato del telefono cambia durante la partita, non solo all'inizio | Online passa da internet (TURN): cadute non misurate, nessuna app che riaccende |
| D10 · si spiega prima di far giocare | **Conferma** in parte, **smentisce** un timore | Conferma: U8 (figura poco chiara), presa cambiata tre volte; il cerchio bianco (U17) si è capito solo con una scritta nel momento giusto, non con la guida. Smentisce: la guida insegna la direzione con il tempo («un attimo prima: incrociata», `natpf_onboarding.js:34`) ed è vero, il tempo decide il 72-78 % della mira (N13). Quel contenuto va tenuto | — |
| D11 · fine partita | **Cambia priorità, su**; c'è un conflitto con una decisione | La card si vede alla fine del 94 % delle partite (N3), una volta ogni 75 s circa. Il consiglio calcolato e nascosto sarebbe quasi sempre sul tempo (X2.4). Le persone vere prendono pochi trofei (N18, X2.9). Il consiglio è nascosto per la **decisione dell'utente del 13/11** (U12, B35: «statistiche di cui uno può essere fiero») | In fiera chi ha finito se ne va: «cose positive» ha senso. Online la stessa persona rigioca: il consiglio serve proprio a lei (dedotto) |
| D12 · menu vetrina | **Non dice** | In fiera il menu non si usa | — |
| D13 · pagine non crescono | **Non dice** | Nessuna misura di lettura con persone | — |
| D14 · nessun telaio | **Non dice** | — | — |
| D15 · nessun catalogo | **Non dice** | — | — |
| D16 · livello per età | **Cambia la lettura** | In fiera la scelta per età funziona come era pensata: lo staff guarda chi gioca (Adulto 16, Ragazzo 14, Bambino 1, Leggenda 2; N5). Il registro non ha l'età: **non si può dire** se adulti scelgano «Ragazzo». Però 14 partite su 33 (42 %) con «Ragazzo» hanno il segnale spento (N19): il nome del livello nasconde una conseguenza sul gioco | Online nessuno sceglie per gli altri: ci si dichiara da soli. Il problema di D16 è dell'online, la fiera regge |
| D17 · lo stand dentro l'online | **Non dice** sull'online; U10 mostra il costo di una regola dello stand invisibile | Il «formato in fiera» (servizio ogni 2 punti) sembrava un errore al proprietario | — |
| D18 · feedback in partita | **Conferma**, priorità su: **la prima** | Errore più frequente: il tempo, con l'anticipo doppio del ritardo anche dopo la correzione (N6, N7); un colpo a vuoto ogni 5 (N8); un colpo su tre dal lato opposto alla palla (N12); il segnale per il tempo in una partita su 20 (N19); 11 dei 24 punti dei collaudi sono qui (X2.8). La scritta grande di chi vince il punto è una richiesta dell'utente (U5, **decisione dell'utente del 23/10**): la correzione deve tenere chi ha fatto il punto e mettere il perché in grande, non togliere il primo | Online, senza le correzioni del tempo della fiera, l'anticipo pesa probabilmente di più (X2.2, dedotto) |
| D19 · l'avversario non serve | **Conferma il fatto, cambia la correzione** | 99 % delle partite a un game (N2). In tennis chi serve tiene il servizio per tutto il game, e l'utente ha segnalato come errore il servizio che passava di mano in un game (U10). Con 1 game di base l'unico modo di ricevere è che l'avversario serva il primo game: serve un sorteggio di chi batte, non un'alternanza dentro il game | In fiera «batte sempre il visitatore» è una decisione per lo stand (13/11). Online va riconfermata |
| D20 · pausa | **Cambia priorità** dentro il problema | La pausa che si incontra di più è quella del telefono: uno schermo spento ogni 4-6 partite, 5-8 s ciascuno (N14), più le pause del Player 2 (N16). Della pausa con Esc non ci sono dati. La schermata di quella pausa (guardata: `analisi/img/partita/b10-telefono-spento.jpg`) dice «si riprende da solo» e offre un pulsante pieno «Ricollega il telefono» sul computer, lontano dalla mano | Online, senza l'app che riaccende lo schermo in ~1 s, la pausa dura di più (dedotto, non misurato) |
| D21 · telefono coperto in partita | **Conferma**, e dà ragione al blocco | In partita il palmo tocca molto lo schermo (N15): senza velo quei tocchi premerebbero pulsanti. Il telefono in partita va pensato senza sguardo e senza tocchi (vibrazione) | Il blocco online è «da decidere» (`PRODOTTI_FIERA_E_ONLINE.md` §1); i dati di fiera vengono da telefoni dello stand nell'app |
| D22 · QR | **Non dice** | In fiera zero QR | — |
| D23 · pagina del telefono | **Non dice** | — | — |
| D24 · una cosa, molte parole | **Cambia priorità, su** per i nomi delle persone | 36 % senza nome (N4): i nomi di riserva («Visitatore 12», «Tu», «TU», «Telefono 1», «Player 1», «Ospite») si vedono in una partita su tre (X2.7) | — |
| D25 · fuoco e contrasto | **Non dice** | — | — |
| D26 · accessibilità | **Non dice** sull'online | In fiera c'è un precedente: **decisione dell'utente del 17/11** (U22, B61): animazioni sempre, anche con «riduci movimento» del sistema. Vale solo per le mascotte, che online non ci sono. Bambino (l'unico modo di rallentare la palla) scelto 1 volta su 33, ma lo sceglie lo staff | Il precedente non va esteso all'online |
| D27 · risorse avviate prima | **Non dice** | — | — |
| D28 · solo fiera | **Conferma che la struttura della fiera regge** | 912 partite con l'operatore (587 + 325), 94 % finite a Torino; nei collaudi un solo punto sullo stand (U18) | — |

### Priorità rivista con i dati

1. **La partita** (D18, con X2.2, X2.3, X2.8): è dove si passa il tempo, dove sbagliano le persone vere e dove si
   concentrano le segnalazioni dell'utente. Oggi è il gruppo «Partita» dopo l'architettura.
2. **La prova a ogni partita** (D1, D2, X2.5): un colpo su quattro e un quarto della durata di una partita.
3. **La fine partita** (D11, X2.4, X2.9): si vede quasi sempre e nasconde l'unico consiglio utile.
4. **Il telefono in mano** (D20, D21, D9, X2.6): la pausa vera è quella del telefono, non quella del menu.
5. **In due** (D7, X2.10): il modo più giocato quando costa poco.
6. **Prima di tutto, misurare l'online** (X2.1, X2.11): senza dati la riprogettazione si verifica solo con il telefono
   simulato.

Restano alte per l'online, senza dati che le tocchino: D3, D4, D5, D12, D13, D14, D16 (lato online), D17.

---

## 4. Che cosa manca nei dati

- **Prima della partita**: quanti aprono il gioco e non arrivano alla prima palla, e dove si fermano (menu, QR, sensori,
  tutorial, scambi). Né in fiera né online.
- **Dopo la partita**: quante volte si preme «Gioca ancora», «Rivincita», «Nuovo giocatore», «Menu». I documenti letti
  non lo dicono (il registro scrive come finisce una partita abbandonata, `docs/b30/registro-dello-stand.md:34`, ma non
  il pulsante della card).
- **Il perché di un punto per persona**: i registri hanno il voto di ogni colpo, ma i documenti danno solo le quote
  totali. Non si sa quante persone hanno quasi tutti colpi in anticipo.
- **Webcam, mouse, iPhone, sfida in rete, QR**: mai usati con persone vere nei dati.
- **L'età**: non si registra (scelta giusta per la privacy), quindi D16 non si può verificare con i registri.
- **Online**: niente di tutto questo.

---

## 5. Problemi nuovi

I problemi che nascono da questi dati sono in `b85/analisi/extra-2.md` (sigle X2.1-X2.11). In breve: online nessuna
misura (X2.1); online il tempo senza le correzioni della fiera (X2.2); l'aiuto per l'errore più frequente in una partita
su venti (X2.3); il consiglio nascosto sarebbe sul tempo (X2.4); un colpo su quattro di prova (X2.5); il telefono toccato
e spento senza volerlo (X2.6); un giocatore su tre senza nome (X2.7); le persone vere inciampano in partita, non nei
menu (X2.8); trofei tarati su giocatori simulati (X2.9); in due è il modo più giocato quando costa poco (X2.10); il
registro comincia alla partita (X2.11).
