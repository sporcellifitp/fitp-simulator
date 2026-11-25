# Extra 1 · Percorsi visti nel gioco vivo: chi torna, rigioca, webcam, minigioco, allenamento, link sul telefono, mancino

B85 · 25/11/2026 · sola lettura sul repository (ramo `natpf-simulator`, commit `d483f8b`). Chiude le cinque righe
«dedotte» del §3.2 della diagnosi ((b1), (c), gli scambi di (c'), (g1), (g2)), il link aperto sul telefono oltre
«Avanti ›» (verifica/contesta-6) e il percorso (a) con la mano sinistra. Aggiunge le due colonne che mancavano: **quale
dispositivo ha la mossa dopo** e **dove sta chi gioca** (domanda 1 dell'inventario TasteSkill, `taste/regole-gioco.md`
§1.1), e **da che distanza si legge** ogni schermata. Serve a chiudere D13, contestato perché «menu e Pronto si usano al
computer».

Percorsi dei file: relativi a `b85/`. Le righe di codice sono del repository.

## 0. In breve

1. **Pronto arriva quando chi gioca è in campo.** In 5 giri su 5 verso una partita con il telefono, «Pronto per la
   partita» compare alla fine degli scambi di prova, cioè con la persona a 1,5-3 m. La riga che dice cosa fare è 2,08 cqh
   e lo stato del telefono 2,10 cqh: su un portatile si leggono fino a 0,68-0,69 m. Lo stesso per fine partita
   («Gioca ancora» 4,02 cqh, 1,31 m) e Risultato del minigioco («Riprova ›» 2,64 cqh, 0,86 m). D13 regge per queste
   schermate; per menu e pagine di preparazione ha ragione la contestazione.
2. **Rigiocare vuol dire tornare al mouse.** «Gioca ancora» e «Rivincita»: 2 clic, 23,9 e 24,0 s alla prima palla, 2
   spostamenti (campo → computer → campo). Il telefono dice solo «Partita finita: guarda il computer.».
3. **Tre «ancora», due regole.** «Gioca ancora» e «Rivincita» rifanno gli scambi di prova (circa 18 s); «Riprova» del
   minigioco no: prima palla in 4,1 s.
4. **Chi torna rifà tutto.** Computer ricaricato: 11 azioni e 41,8 s dal menu; sessione nuova del browser: 10 azioni e
   41,0 s. Intro (anche la breve vuole un tasto), QR nuovo, tutorial di 5 schede, scambi di prova. Delle 7 chiavi salvate
   nessuna accorcia il percorso. Il telefono rimasto aperto non può ricollegarsi.
5. **La webcam è il percorso più corto del gioco.** 5 azioni (4 se vede subito la mano), 6 schermate, 5,2 s da «Gioca»
   al servizio, niente tutorial né scambi. Il telefono, che è l'identità del prodotto, ne chiede 9-11 e circa 40 s.
   Con il permesso negato la pagina spiega bene motivo e rimedio, ma l'unica uscita è il telefono.
6. **Link aperto sul telefono: 7 tocchi e nessuna palla.** Il tocco sull'intro attraversa e apre «Allenamento».
   «Avanti ›» porta a «Collega il telefono» sul telefono stesso, con un QR che non si può inquadrare.
7. **Allenamento: «completato» anche se saltato.** 9 esercizi su 11 saltati con «Avanti ›» e il menu scrive
   «Allenamento completato ✓ · 23 colpi · 22 perfetti». Al primo esercizio compare per un attimo «Telefono scollegato»
   con il telefono collegato.
8. **Mancino: 2 tocchi in più, poi ricordato.** Dopo una ricarica la mano resta; «Nuovo giocatore» la riporta destra
   subito, prima di chiedere. L'avviso sul computer è grande (6,4 cqh) e chiaro.

## 1. Come è stato fatto

- **Ambiente.** vite sulla porta 3900 senza `NATPF_EDIZIONE` (edizione generica), server peer locale sulla 9900,
  Chromium con grafica software (`--use-gl=swiftshader`), un browser alla volta. Computer 1280×720, telefono 390×844 con
  tocco e la pagina vera `racchetta.html`; i movimenti del telefono sono eventi `devicemotion` finti. Il campo si
  ridisegna solo per le schermate (come `natpf-flusso-tocchi.mjs`).
- **Script.** `aggiunte/percorsi/script/`: `h.mjs` (registro comune), `flusso.mjs` (percorso (a) a passi), `torna.mjs`
  ((a) di base, (c') e i due (c)), `webcam.mjs` e `webcam-tempi.mjs` ((b1)), `minigioco.mjs` ((g2)), `allenamento.mjs`
  ((g1)), `mancino.mjs`, `telefono-prima.mjs`, `fogli.py`, `tabella.py`. Partiti da una copia di
  `tools/e2e/natpf-flusso-tocchi.mjs` (`natpf-flusso-tocchi.copia.mjs`), stesse regole di conteggio: «QR» e «link» un'azione
  ciascuno, i gesti non sono tocchi.
- **Per ogni stato** (`aggiunte/percorsi/stati-*.json`, `tocchi-*.log`): secondi, schermata jpg dei due schermi, azioni
  fatte per dispositivo, dispositivo della mossa dopo, dove sta chi gioca, misura delle scritte (px, cqh, se stanno in cima).
- **Dove sta chi gioca** è dedotto dall'azione richiesta: un clic vuole la persona al mouse (computer, 60 cm); un colpo
  la vuole in campo (il gioco chiede 1,5-2 m, `natpf_tutorial.js:38`). Lo dico ogni volta.
- **Distanza di lettura.** La scritta deve avere almeno l'altezza angolare del minimo TV (2,6 cqh su un 55" a 3 m,
  `analisi/riferimenti.md` §2.1): distanza = cqh × 0,33 m su un portatile 15,6", cqh × 1,15 m su un televisore 55".
- **I secondi** sono quelli dello script (clic subito, niente lettura): sono un limite inferiore. Sono veri i tempi
  imposti dal gioco: scambi di prova circa 18-22 s, conto 3,3 s, minigioco 60 s.

Prodotti: un foglio jpg per percorso in `aggiunte/percorsi/` (copiati in `analisi/img/extra-1/`), la tabella
`aggiunte/percorsi/tabella-3.2.md`, le tabelle stato per stato `aggiunte/percorsi/tabelle-per-stato.md`.

## 2. La tabella che sostituisce le righe dedotte del §3.2

Sigle: **C** computer, **T** telefono, **[G]** si gioca con i gesti, **[W]** davanti alla webcam. «Stati» = schermate
del computer dal menu alla partita, come nel §3.2.

| Percorso | Azioni (computer · telefono) | Stati | Tempo | Mossa dopo, in ordine | Spostamenti computer ↔ campo | Visto |
|---|---|---|---|---|---|---|
| (a) prima volta, rifatto per confronto | 9 (5 · 4) | 9 + intro | 39,6 s dal menu; ~22 s di scambi + 3,3 s di conto | C C C C → T T T T → [G] → C → [G] | 3 (1 se si parte dal telefono) | `aggiunte/percorsi/tocchi-a-base.log` |
| (b1) webcam | **5** (5 · 0), 4 se vede subito la mano | **6** | «Gioca» → servizio **5,2 s**; niente tutorial, scambi, conto | C C C (C) C → [W] | 1 | `tocchi-webcam.log`, `tocchi-webcam-tempi.log` (webcam finta) |
| (b1) webcam negata | 4 (4 · 0), poi fermo | 4 | — | C C C C → fermo | 0 | `tocchi-webcam-negata.log` (rifiuto simulato) |
| (c) chi torna, computer ricaricato | **11** (5 · 6) | 9 + intro breve | 41,8 s dal menu | C C C C C → T T T T → [G] → T T → [G] | 1 | `tocchi-torna-ricarica.log` |
| (c) chi torna, sessione nuova | **10** (6 · 4) | 9 + intro intera | 41,0 s dal menu | C C C C C → T T T T → [G] → C → [G] | 3 | `tocchi-torna-sessione-nuova.log` |
| (c') «Gioca ancora» | **2** (2 · 0) | 5 | **23,9 s** dal clic | C C → [G] scambi → [G] | **2** | `tocchi-rigioca.log` |
| (c') «Rivincita» | **2** (2 · 0) | 5 | **24,0 s** | C C → [G] → [G] | **2** | `tocchi-rigioca.log` |
| (g1) Allenamento | 6 (2 · 4) al primo esercizio; 13 (2 · 11) al menu | 4 + 11 esercizi + menu | 153,7 s menu → menu, con 9 salti dopo 15 s | C C → T T T T → [G] + T×9 → C | 1 + ritorno al computer | `tocchi-allenamento.log` |
| (g2) minigioco | **9** (5 · 4) alla prima palla, 8 come Ospite; «Riprova» 1 clic | 8 + Risultato | 37,4 s dal menu; 63 s di gioco; «Riprova» → **4,1 s** | C×5 → T×4 → [G] → [G] 60 s → C → [G] | 1 + 2 per «Riprova» | `tocchi-minigioco.log` |
| (a) mancino sul telefono | **10** (4 · 6): +2 tocchi | 9 | 42,6 s dal menu | C C C → T T T T T T → [G] → C → [G] | 3 | `tocchi-mancino.log` |
| link aperto sul telefono | **7** (0 · 7), nessuna palla | — | si ferma | T×7 | — | `tocchi-link-sul-telefono.log` |

Le colonne per dispositivo e per decisioni, con le note, sono in `aggiunte/percorsi/tabella-3.2.md` §A.

![(c') rigioca con il telefono collegato](img/extra-1/foglio-rigioca.jpg)

## 3. Da dove si guarda: la risposta a D13

Tabella completa: `aggiunte/percorsi/tabella-3.2.md` §B; stato per stato: `aggiunte/percorsi/tabelle-per-stato.md`.

**Visto.** Le schermate di preparazione si usano al computer: menu («Gioca» 5,56 cqh), «Con chi giochi?» e «Con cosa
giochi?» (voci 3,89 cqh), «Collega» («Inquadra il QR» 2,78 cqh), «Chi gioca?» della rivincita («Gioca» 3,20 cqh). Lì
chi gioca è a 60 cm e queste misure bastano (si leggono fino a 0,9-1,8 m su un portatile).

**Visto.** Cinque schermate che chiedono una decisione compaiono **mentre chi gioca è in campo**:

| Schermata | Quando compare | Scritta della mossa dopo | Portatile 15,6" | TV 55" |
|---|---|---|---|---|
| Pronto per la partita | alla fine degli scambi di prova (5 giri su 5) | «Scegli la partita e premi «Gioca»» 2,08 cqh; «Telefono: scrive il nome» 2,10; «Gioca ›» 2,64 | 0,68 · 0,69 · 0,86 m | 2,40 · 2,42 · 3,05 m |
| Fine partita | appena finito il punto | «Gioca ancora» / «Rivincita» 4,02 cqh | 1,31 m | 4,64 m |
| Risultato del minigioco | appena finiti i 60 s | «Riprova ›» 2,64 cqh | 0,86 m | 3,05 m |
| Menu dopo l'Allenamento | appena finito l'ultimo esercizio | «Allenamento completato ✓» 2,78 cqh | 0,91 m | 3,21 m |
| Scambi di prova | dopo il tutorial e a ogni partita | «Palle facili dal lanciapalle…» 2,80 cqh; la prima volta sopra c'è «Telefono di nuovo pronto» 2,20 | 0,91 · 0,72 m | 3,23 · 2,54 m |

Schermate: `aggiunte/percorsi/shots/a-base/12-pronto-pc.jpg`, `shots/rigioca/01-fine-vinta-pc.jpg`,
`shots/minigioco/15-risultato-pc.jpg`, `shots/allenamento/` (stato 8), `shots/rigioca/05-gioca-ancora-scambi-pc.jpg`.

**Dedotto (calcolo).** Da 1,5 m un portatile chiede 4,6 cqh (riferimenti §2.1). Nessuna delle scritte di azione qui sopra
ci arriva; passano solo i titoli («Hai vinto!» 13,9 cqh), il conto (32 cqh) e i numeri grandi («30 punti» 8,9 cqh).
Su un 55" le stesse scritte reggono fino a 2,4-3 m: al limite.

**Verdetto su D13.** La contestazione ha ragione per menu, pagine di preparazione e opzioni: si usano da vicino. Non ha
ragione per Pronto, fine partita, Risultato, menu dopo l'Allenamento e scambi di prova: si vedono per la prima volta dal
campo, e Pronto si può perfino far partire dal telefono senza tornare al computer (percorso (c) ricarica: «Salta» e «Sono
pronto»). D13 va riscritto in due parti: «pagine da vicino» (scala e telaio, gravità media) e «pagine che arrivano mentre
si è in campo» (gravità alta).

**Lente TasteSkill** (`taste/regole-gioco.md`). §1.1 chiede per ogni schermata «da dove la si apre e con che cosa in
mano»: le due colonne nuove rispondono, e mostrano che Pronto, fine partita e Risultato si aprono dal campo con il
telefono in mano. §1.4 chiede «il compito più frequente a un clic, e ogni passo in più giustificato»: rigiocare oggi è
2 clic al mouse, 2 spostamenti e 24 s, di cui 18 s di scambi già fatti dalla stessa persona un minuto prima; nessun
documento lo giustifica per l'online. §4 («ogni comando ≥ 6 cqh» per schermi a 1-4 m): «Gioca ›» di Pronto e «Riprova ›»
sono 2,64 cqh, «Gioca ancora» 4,02.

## 4. I percorsi uno per uno

### (c') Rigiocare con il telefono collegato · ONLINE

- **Visto** (`aggiunte/percorsi/tocchi-rigioca.log`, foglio sopra). Fine partita → «Gioca ancora» (clic) → «Rivincita ·
  Chi gioca?» con «Adulto» già segnato → «Gioca» (clic) → «Preparati · Prima qualche scambio di prova» con il conto →
  scambi (6 palle) → «Preparati · La partita sta per cominciare» → al servizio. 23,9 s. Dopo una sconfitta il pulsante si
  chiama «Rivincita»: stesso percorso, 24,0 s.
- Il telefono, per tutto il tempo della fine e di «Chi gioca?», mostra «Pronto · Partita finita: guarda il computer.» e
  solo «Ricalibra», «Ricollega», «Scollega» (`shots/rigioca/02-fine-vinta-tel.jpg`, `racchetta.js:341`).
- Il conto sul telefono dice «Allenamento tra 1» prima degli scambi e «Si gioca tra 2» prima della partita
  (`shots/rigioca/06-…-tel.jpg`, `08-…-tel.jpg`).
- Fine partita online: «140 punti · Ospite, fuori classifica», «Livello Evento», «MVP della partita» (`shots/a-base/18-…`):
  già in D11 e D17.

### (c) Chi torna · ONLINE

- **Computer ricaricato** (`tocchi-torna-ricarica.log`, `analisi/img/extra-1/foglio-torna-ricarica.jpg`). Dopo 4 s il
  telefono dice «Connessione persa · Il computer non risponde: se il gioco sul computer è stato ricaricato, inquadra di
  nuovo il QR. Riprovo da solo tra poco.» con «Riprova»; dopo 12 s è uguale. Il computer riparte dall'intro breve, che
  vuole comunque un tasto, poi menu senza nessuno stato del telefono. Alla pagina «Collega» il telefono vecchio non è
  collegato (`{"conn":false}`): serve un QR nuovo, poi di nuovo tutorial (5 schede) e scambi di prova (6 palle). Con
  «Salta» e «Sono pronto» dal telefono si arriva alla palla senza tornare al computer: 11 azioni, 1 spostamento.
- **Sessione nuova del browser, stesso localStorage** (`tocchi-torna-sessione-nuova.log`). Intro intera, menu identico
  alla prima volta (`shots/torna-sessione-nuova/02-menu-chi-torna-pc.jpg`: nessun «Continua», nessuna ultima partita,
  nessun telefono). Il telefono, circa 10 s dopo la chiusura del browser del computer, dice ancora «Collegato al
  computer · 65 ms · Pronto · Partita finita: guarda il computer.» (`03-menu-chi-torna-tel.jpg`); più tardi passa a
  «Collegamento…». 10 azioni.
- **Che cosa resta salvato** (`aggiunte/percorsi/localStorage-dopo-tre-partite.json`): mano, classifica del giorno,
  formato, salvaschermo, racchetta (`controller: phone`), colpi speciali, ultima musica. «Con cosa giochi?» si chiede lo
  stesso, con «Smartphone» già segnato.
- **Dedotto (codice).** Sessione nuova a ogni caricamento (`link.js:101`); intro ricordata solo per la sessione
  (`natpf_intro.js:123`); tutorial «visto» solo in memoria (`natpf_phone_racket.js:999`); scambi a ogni partita contro
  l'avversario (`natpf_lobby.js` `_pageTrial`, `pageTrialFresh`).

### (b1) Webcam · ONLINE

- **Visto** con la webcam finta di Chromium (`tocchi-webcam.log`, `tocchi-webcam-tempi.log`,
  `analisi/img/extra-1/foglio-webcam.jpg`). Gioca → Contro l'avversario → Webcam → pagina «Accendi la webcam» («Mostra la
  mano che colpisce…», «Cerco la mano…»). Primo giro: la pagina è passata da sola a «Pronto» (il gioco conta come colpo
  il movimento dell'immagine finta: `natpf_lobby.js:279`); secondo giro no in 20 s, serve «Alla partita ›». Pronto senza
  il riquadro degli scambi né lo stato del telefono. «Gioca» → al servizio in **5,2 s** (registro ogni 50 ms: nessun conto,
  nessuno scambio).
- In partita l'unica indicazione per servire è la casella «Al servizio» (14 px, 1,94 cqh) con l'**icona del telefono**
  (`shots/webcam/07-partita-6s-dopo-pc.jpg`); dopo 12 s la partita è ancora 0-0 al servizio, in attesa di un lancio che la
  webcam finta non può fare.
- **Permesso negato** (`tocchi-webcam-negata.log`, `shots/webcam-negata/03-negata-pc.jpg`): «Accesso alla webcam negato:
  consentilo dall'icona della fotocamera nella barra dell'indirizzo, poi «Accendi la webcam».» (16 px), badge «Webcam
  negata», «Alla partita ›» spento. «Accendi la webcam» di nuovo: stesso messaggio. Uscite: «Indietro» e «Hai il
  telefono? Usalo come racchetta» (15 px). Mouse e tastiera non sono offerti (D6).
- **Non provato:** webcam vera, una mano vera, il riconoscimento del lancio.

### (g2) Minigioco · ONLINE

- **Visto** (`tocchi-minigioco.log`, `analisi/img/extra-1/foglio-minigioco.jpg`). Menu → Minigiochi → Target Rush →
  «Il tuo nickname»: cliccato il campo compare la **tastiera a schermo**, che copre «Avanti ›» e «Indietro» (al centro
  di «Avanti ›» c'è il tasto «9»: `shots/minigioco/04-nickname-tastiera-pc.jpg`); con un Invio si va avanti → Con cosa
  giochi? → Collega → tutorial → scambi di prova (6 palle) → minigioco. Prima palla 37,4 s dopo il menu.
- Durante il gioco: punti 7,78 cqh e tempo 4,72 cqh si leggono dal campo; il nome «Target Rush · Ada» 1,81 cqh no.
- **Risultato** (`15-risultato-pc.jpg`): «Bravo, Ada!», «30 punti», «1° posto su 1 di oggi», 4 pulsanti. Il telefono
  dice «Pronto · Guarda il computer per iniziare.» e non offre «Riprova».
- «Riprova ›» (1 clic) → prima palla in **4,1 s**, senza scambi di prova (`natpf_lobby.js` `_resultAction`: `again`).

### (g1) Allenamento · ENTRAMBI

- **Visto** (`tocchi-allenamento.log`, `analisi/img/extra-1/foglio-allenamento.jpg`). Menu → Allenamento → Con cosa
  giochi? → Collega → tutorial di **11 schede** (contro le 5 della partita) → 11 esercizi. Il telefono simulato ha fatto
  Dritto e Rovescio; gli altri 9 li ho saltati con «Avanti ›» sul telefono dopo 15 s (non sa lanciare, mirare, fare
  volée e colpi speciali: limite del simulatore).
- Al primo esercizio la scheda dice **«Telefono scollegato · Sul telefono tocca «Attiva i sensori»»** (4,71 cqh) mentre in
  alto c'è «Telefono di nuovo pronto · Si riprende tra 1…» e il telefono, collegato, dice «Pronto · Partita in pausa:
  guarda il computer…» (`shots/allenamento/` stato 5).
- Fine: torna al menu con **«Allenamento completato ✓ · 23 colpi · 22 perfetti»** anche con 9 esercizi saltati. Chi gioca
  è in campo; per fare altro deve tornare al mouse. «Gioca» → «Contro l'avversario» → di nuovo «Con cosa giochi?» con
  «Smartphone · Pronto ✓» e «Avanti ›» (già in D12).

### Link del gioco aperto prima sul telefono · ONLINE

- **Visto** (`tocchi-link-sul-telefono.log`, `analisi/img/extra-1/striscia-link-sul-telefono.jpg`,
  `foglio-link-sul-telefono.jpg`).
  1. Intro su 390×844. Il **tocco sull'intro attraversa**: chiude l'intro e preme la voce che sta sotto il dito,
     «Allenamento». Il gioco si trova su «Con cosa giochi?» in modalità allenamento (`{"step":"controller","mode":"training"}`).
     È lo stato di `g-29` che la verifica aveva preso per il menu. Controprova sul computer: un clic del mouse nello stesso
     punto lascia il menu (`{"step":"menu","mode":"cpu"}`).
  2. «Avanti ›» → «Collega il telefono» **sul telefono stesso**: un QR che il telefono non può inquadrare, il link «Apri il
     link del controller ↗» di 157×18 px, «Al campo d'allenamento ›» spento, «Senza telefono? Usa la webcam» fuori schermo
     (y 963 su 844), «Come si gioca» tagliato a destra. Nessun avviso «questo è il gioco: aprilo sul computer».
  3. Il link apre una seconda scheda: «Collegato» → «Attiva i sensori» → la scheda del gioco entra in campo con il
     tutorial di 11 schede, la scheda della racchetta dice «Guarda lo schermo» con «Tutto chiaro». 7 tocchi.
- **Dedotto.** Su un telefono vero si vede una scheda alla volta: o il campo o la racchetta. Nel browser di prova tutte e
  due restano «visibili», quindi qui non si vede il blocco.

### (a) con la mano sinistra scelta sul telefono · ONLINE

- **Visto** (`tocchi-mancino.log`, `analisi/img/extra-1/foglio-mancino.jpg`). Sul telefono, prima di «Attiva i sensori»:
  «Sinistra» → il pulsante diventa «Mancino? Tocca di nuovo» → «Sinistra» di nuovo. Sul computer compare un avviso grande
  «Telefono 1: mano sinistra (mancino) · Cambiata dal telefono. Per un destro: sul telefono «Destra», due tocchi» (6,4 cqh,
  `shots/mancino/09-tel-mano-scelta-pc.jpg`). Pronto mostra l'etichetta «Mancino». 10 azioni contro 8 di (a) senza intro.
- **Dopo una ricarica** (`tocchi-mancino-ricarica.log`): mano sinistra già lì sul computer e sul telefono, 0 tocchi.
- **Dopo «Nuovo giocatore»** (`tocchi-mancino-nuovo-giocatore.log`): la mano torna destra subito, prima di chiedere
  niente, e si riapre il tutorial (1/5). Il mancino deve dirla di nuovo.
- La stessa scelta c'è anche in «Con cosa giochi?» (1 clic) e in «Altre impostazioni» di Pronto: tre posti (D5).

## 5. Problemi nuovi o precisati

Gravità come nella diagnosi. «Nuovo» = non c'era in nessun D; «precisa» = il D c'era, ora è visto e misurato.

#### X1.1 · Pronto, fine partita e Risultato arrivano mentre chi gioca è in campo, ma si leggono e si comandano da vicino
**Gerarchia e flusso · alta · ONLINE · precisa D13 e D4**
- **Prova.** §3: Pronto 5 giri su 5 dopo gli scambi; istruzione 2,08 cqh (0,68 m su portatile), stato del telefono 2,10,
  «Gioca ›» 2,64; «Gioca ancora» 4,02 (1,31 m); «Riprova ›» 2,64 (0,86 m). Schermate `shots/a-base/12-pronto-pc.jpg`,
  `shots/rigioca/01-fine-vinta-pc.jpg`, `shots/minigioco/15-risultato-pc.jpg`.
- **Causa.** Gli scambi di prova stanno prima della pagina Pronto (B35, collaudo dell'utente del 13/11) e le pagine sono
  pensate per il mouse (`natpf-ui.css:595`, D13). Lo stesso schermo serve due distanze senza saperlo.

#### X1.2 · Per rigiocare bisogna tornare al mouse: 2 spostamenti a ogni «Gioca ancora», «Rivincita», «Riprova»
**Flusso · alta · ONLINE · precisa D3 e D11**
- **Prova.** `tocchi-rigioca.log`: 2 clic e 2 spostamenti per giro; il telefono dice «Partita finita: guarda il computer.»
  e, al Risultato, «Guarda il computer per iniziare.» (`racchetta.js:341`), senza comandi di gioco.
- **Causa.** La rivincita dai telefoni c'è solo nello stesso schermo (`natpf_rematch.js:9-13`); il modello è lo staff al
  mouse (B27, B41).

#### X1.3 · Tre «ancora» con due regole: la rivincita rifà gli scambi di prova (24 s), «Riprova» no (4,1 s)
**Flusso · media · ONLINE · precisa D2 e D11**
- **Prova.** «Gioca ancora» 23,9 s e «Rivincita» 24,0 s con 6 palle di scambi; «Riprova» del minigioco 4,1 s senza scambi
  (`tocchi-rigioca.log`, `tocchi-minigioco.log`).
- **Causa.** Contro l'avversario gli scambi valgono una partita sola (`natpf_lobby.js` `pageTrialFresh`, B35); nel
  minigioco «Riprova» passa `again: true` e li salta (`_resultAction`, B28.1: «è la stessa persona»); nello stesso schermo la
  rivincita chiesta dai telefoni li salta anche lei (`natpf_rematch.js:9-11`, B20: «la stessa partita da capo»). La
  stessa idea vale in due posti e non nel terzo.

#### X1.4 · Chi torna rifà tutto: 10-11 azioni, intro, QR, tutorial e scambi; nulla di salvato accorcia il percorso
**Architettura · alta · ONLINE · precisa D2 (da dedotto a visto)**
- **Prova.** `tocchi-torna-ricarica.log` (11 azioni, 41,8 s dal menu), `tocchi-torna-sessione-nuova.log` (10, 41,0 s);
  `localStorage-dopo-tre-partite.json` (7 chiavi); menu identico alla prima volta (`02-menu-chi-torna-pc.jpg`).
- **Causa.** `link.js:101`, `natpf_intro.js:123`, `natpf_phone_racket.js:999`; regola dello stand «a ogni partita si
  riparte da capo» (decisione dell'utente del 12/11, B28).

#### X1.5 · Il telefono rimasto aperto non può tornare al computer ricaricato, e dopo la chiusura dice ancora «Collegato»
**Telefono · media · ONLINE (in fiera i telefoni dello stand hanno l'indirizzo fisso)**
- **Prova.** Dopo la ricarica: «Connessione persa… inquadra di nuovo il QR. Riprovo da solo tra poco.» con «Riprova»
  (`shots/torna-ricarica/02-dopo-ricarica-tel.jpg`); il computer nuovo non lo vede (`{"conn":false}`). Dopo la chiusura
  del browser: «Collegato al computer · Pronto» per circa 10 s (`shots/torna-sessione-nuova/03-menu-chi-torna-tel.jpg`).
- **Causa.** Ogni caricamento crea una sessione nuova (`link.js:101`): «Riprova» e «Riprovo da solo» cercano una
  sessione che non c'è più (dedotto). Il testo stesso lo ammette (`link.js:73`).

#### X1.6 · Sul telefono il tocco sull'intro apre «Allenamento»
**Interazione · media · ONLINE (anche schermi tattili: dedotto) · nuovo**
- **Prova.** `tocchi-link-sul-telefono.log`: dopo il tocco `{"step":"controller","mode":"training"}`; controprova con il
  mouse sul computer: `{"step":"menu","mode":"cpu"}`. Schermate `shots/link-sul-telefono/01-…` e `02-dopo-tocco-intro-tel.jpg`.
- **Causa.** L'intro si chiude su `pointerdown` (`natpf_intro.js:128`); il clic che il tocco genera subito dopo cade sulla
  voce del menu che ora sta sotto il dito. Visto in Chromium con tocco emulato; da confermare su un telefono vero.

#### X1.7 · Il link aperto sul telefono porta in 7 tocchi a un punto morto, senza un avviso
**Telefono · media · ONLINE · precisa D22 (oltre «Avanti ›»)**
- **Prova.** §4 «Link»: QR mostrato al telefono stesso, link 157×18 px, «Al campo d'allenamento ›» spento, webcam fuori
  schermo (y 963 su 844), seconda scheda per la racchetta (`striscia-link-sul-telefono.jpg`).
- **Causa.** L'avviso «aprilo sul computer» esiste solo per l'invito (`natpf_versus_ui.js:22-26`); il gioco non distingue
  il telefono come schermo di gioco.

#### X1.8 · Allenamento «completato» anche con 9 esercizi su 11 saltati
**Contenuti · media · ENTRAMBI · nuovo**
- **Prova.** `tocchi-allenamento.log`: 9 «Avanti ›»; menu «Allenamento completato ✓ · 23 colpi · 22 perfetti»
  (`shots/allenamento/`, stato 8).
- **Causa.** Dopo l'ultimo esercizio, anche saltato, l'allenamento finisce come completato (`natpf_training.js:537`,
  commento `:592`, B28 «togli il check che uno deve aver fatto quel gesto», decisione dell'utente del 12/11); la riga del
  menu non conta i salti (`natpf_lobby.js:1042`).

#### X1.9 · Falso «Telefono scollegato» al primo esercizio, accanto a «Telefono di nuovo pronto»
**Stati · media · ENTRAMBI · nuovo (parente di D3 e D9)**
- **Prova.** Allenamento, stato 5: scheda «Telefono scollegato · Riprova · Sul telefono tocca «Attiva i sensori»» (4,71
  cqh) e in alto «Telefono di nuovo pronto · Si riprende tra 1…» (2,2 cqh); il telefono è collegato e non ha quel pulsante.
- **Causa.** La scheda dice «scollegato» per ogni stato del telefono diverso da calibrazione e pronto
  (`natpf_training.js:684`, `:695`): anche nell'attimo dopo il tutorial.

#### X1.10 · La tastiera a schermo copre «Avanti ›» del nome, e «Fatto» chiude soltanto
**Interazione · bassa · ENTRAMBI · nuovo**
- **Prova.** `shots/minigioco/04-nickname-tastiera-pc.jpg`: al centro di «Avanti ›» c'è il tasto «9»; un clic su «Avanti ›»
  è fallito per 30 s. Nel browser di prova la tastiera è rimasta aperta dopo tre tasti veri; il codice dice che dovrebbe
  sparire (`natpf_tastiera.js:8`, `:278-284`): da provare su un PC vero.
- **Causa.** Tastiera a schermo per lo stand senza tastiera (richiesta dell'utente del 13/11, B38); «Fatto» non manda il
  modulo (`natpf_tastiera.js:18-20`). Con il mouse servono campo, lettere, «Fatto», «Avanti ›».

#### X1.11 · Webcam: in partita l'unica indicazione per servire è un'icona di telefono da 1,94 cqh
**Partita · media · ONLINE · nuovo (decisione dell'utente del 13/11)**
- **Prova.** `shots/webcam/07-partita-6s-dopo-pc.jpg`: «Al servizio» 14 px con l'icona del telefono; dopo 12 s ancora 0-0
  al servizio (`tocchi-webcam-tempi.log`).
- **Causa.** Il B44 ha sostituito i testi del servizio per webcam e tastiera con l'icona del telefono
  (`natpf_serve_hint.js:1-5`, decisione dell'utente del 13/11). A chi usa la webcam l'icona dice la cosa sbagliata.

#### X1.12 · Il percorso più corto è la webcam, il più lungo il telefono che è l'identità del prodotto
**Flusso · media · ONLINE · precisa D1 e D6**
- **Prova.** §2: webcam 5 azioni e 5,2 s da «Gioca»; telefono 9-11 azioni, ~40 s dal menu, ~22 s di scambi a ogni partita.
- **Causa.** Tutorial e scambi di prova sono tappe del percorso del telefono (D1); con la webcam si va dritti alla partita
  (decisione dell'utente dell'08/11, B16), senza lezione.

#### X1.13 · Il mancino si dice in tre posti, resta dopo una ricarica, si perde con «Nuovo giocatore»
**Impostazioni · bassa · ONLINE · precisa D5**
- **Prova.** `tocchi-mancino.log` (+2 tocchi), `tocchi-mancino-ricarica.log` (0), `tocchi-mancino-nuovo-giocatore.log`
  (torna destro subito).
- **Causa.** `resetHands` (`natpf_hand.js:29-36`, «ogni visitatore nuovo parte destro», decisione del 14/11, B46, per lo
  stand); due tocchi per cambiare (`phone-screen.js:246-256`). Online «Nuovo giocatore» lo preme anche chi vuole solo
  scrivere il nome.

## 6. Che cosa cambia nei D

- **D1.** Confermato e allargato: chi torna 10-11 azioni; la webcam 5. Il tempo del gioco (scambi ~22 s + conto 3,3 s) si
  paga a ogni partita contro l'avversario.
- **D2.** Da «dedotto» a **visto**: §4 (c). Unica cosa ricordata e utile: la mano. Nuovo dettaglio: il telefono rimasto
  aperto resta orfano (X1.5).
- **D3.** Precisato: dopo ogni partita la mossa dopo è sul computer mentre chi gioca è in campo (X1.2). In Pronto il
  telefono offre «Sono pronto» e il computer dice «premi «Gioca»»: due schermi, due istruzioni (già in D3).
- **D6.** Va corretto: con la webcam il percorso funziona ed è il più corto; con il permesso negato la pagina **non è un
  vicolo cieco muto**: dice motivo e rimedio, ma l'unica alternativa è il telefono (mouse nascosto). Aggiungere X1.11.
- **D11.** Visto con il telefono: 2 clic, 24 s, 2 spostamenti; «Riprova» 4,1 s; Allenamento «completato» falso (X1.3, X1.8).
- **D13.** Diviso in due (§3): pagine da vicino (media) e pagine che arrivano mentre si è in campo (alta, X1.1). La
  contestazione «menu e Pronto si usano al computer» è giusta per il menu, sbagliata per Pronto.
- **D22.** «Avanti ›» provato: 7 tocchi fino a un punto morto, e il primo tocco sull'intro apre l'Allenamento (X1.6, X1.7).

## 7. Non provato

Telefono vero, iPhone, webcam vera con una mano, permesso della webcam negato dal browser (qui simulato nella pagina),
televisore e portatile veri a distanza, persone vere (i secondi sono dello script), tastiera fisica vera sul foglio del
nome, una scheda in secondo piano su un telefono vero. Nel percorso dell'Allenamento i 9 salti dipendono dal simulatore.
La pagina «Collega» mostra l'avviso «aperto da questo computer (localhost)», che online non c'è.
