# Gerarchia visiva e layout · Tennis Simulator (ONLINE) e NATPF Simulator (FIERA)

B85 · 25/11/2026 · sola lettura sul repository (ramo `natpf-simulator`, commit `d483f8b`; ultimo commit che tocca
`natpf-tennis/`: `102427d`). Questo documento parla di **come sono composte le schermate**: che cosa si vede per primo,
quanti livelli di testo ci sono, su quali bordi si allinea il contenuto, dove restano buchi e dove c'è troppo, dove
stanno le azioni e che cosa succede quando lo schermo cambia misura. I colori e i contrasti sono già nel B84
(`docs/b84/critica.md`, 18 problemi): qui non si ripetono. I flussi (quali pagine, in che ordine, quanti passi) sono in
`flussi.md`, accanto a questo file.

Immagini: `img/gerarchia/` (91 schermate del generico, 13 schermate × 7 misure; 18 della fiera; fogli normali,
fogli sfocati e schermate annotate). Misure grezze: `lavoro-gerarchia/misure.json` (generico) e `misure-fiera.json`;
riassunti leggibili: `lavoro-gerarchia/riassunto.txt`, `riassunto-fiera.txt`, `inventario-1280.txt`.

## 0. Come è stato fatto

**Gioco vivo.** Lo script `lavoro-gerarchia/gerarchia.mjs` avvia vite sulla porta 3740 (senza `NATPF_EDIZIONE`, quindi
edizione generica), apre `/?intro=0` in Chromium con SwiftShader (un browser alla volta, scala 1) e porta il gioco in
13 stati con `window.__natpfTennis`, copiando i passi di `b84/vetrina.mjs` e di `flussi/esplora.mjs`:

- **menu**, **modalità** («Con chi giochi?»), **Pronto** (contro l'avversario, telefono non collegato), **opzioni**,
  **minigiochi**, **classifica** (con sei partite finte di oggi, per vederla piena), **risultato** di un minigioco
  (dati finti);
- **guida** («Come si gioca»);
- in campo con mouse e tastiera (modo prova): **partita** (HUD dopo due punti), **pausa** (Esc), **telefono**
  (`openPhone()`), **fine partita** (punti assegnati dal codice) e **rivincita** («Gioca ancora»).

Le misure dello schermo sono sette: 1024×600, 1280×720, 1920×1080, ledwall 2×2 e 3×2 (`?schermo=2x2` e `3x2` su una
finestra 1920×1080: l'area di gioco diventa 1080×1080 e 1620×1080), striscia 1920×540, quadrato 720×720. Per la fiera
(`NATPF_EDIZIONE=torino-2026`) solo le pagine del menu e la pagina della fiera, a 1920×1080 e 3×2 (`--solo-menu`).

**Misure dal DOM, in ogni stato.** Tutto è riferito all'area di gioco (il `body`, che con il ledwall è un riquadro
dentro la finestra):

- ogni scritta visibile e **non coperta** da un velo: taglia, peso, corsivo, famiglia, maiuscolo, allineamento, bordo
  sinistro del testo vero (non del riquadro), testo tagliato, testo fuori dall'area;
- ogni controllo: misure e stili calcolati (fondo, bordo, raggio, taglia, colore), per l'inventario del §3;
- i blocchi con fondo o bordo;
- gli scorrimenti;
- una griglia di occupazione 48×27: una cella è piena se ci cade una scritta, un controllo o un blocco.

Lo script `analizza.py` riassume, `inventario.py` raggruppa i controlli per aspetto, `annota.py` disegna sulle schermate
i bordi sinistri dei testi (righe rosse), i blocchi (azzurro) e le celle vuote (velo scuro).

**Test della sfocatura.** `fogli.py` riduce ogni schermata a 1/8, la sfoca e la riporta a 480 px di larghezza
(`img/gerarchia/sfocato-<misura>.jpg`): le parole spariscono e restano le masse, come da 3-4 m o socchiudendo gli occhi.
Le ho guardate tutte; quello che scrivo come «si vede per primo» viene da lì (**visto**). Il peso della scena è misurato
anche come luminanza e saturazione per terzi dello schermo sulla schermata ridotta.

**Come entra TasteSkill.** Ho usato `taste/regole-gioco.md` come lente, con il dettaglio di tre riferimenti di
TasteSkill 2.1.5:

- `critique.md`, passaggi 1, 2, 4 e 5: «un secondo, poi cinque», «strizza gli occhi» (2-3 masse nette o tante masse
  medie?), «bordi» (quante x di partenza: due o tre, non sei), «spazio e cornice» (vuoto voluto o buco? margini uguali?
  metà larghezza vuota?);
- `type.md` §2: poche taglie e lontane, cinque al massimo;
- `app-screens.md`:
  - §4.2, un bordo sinistro e uno destro; le schede in fila finiscono alla stessa altezza; niente vuoto da una griglia
    che non torna;
  - §4.3, un titolo per schermata, un'azione piena;
  - §8.2-8.3, impostazioni: etichetta e controllo vicini, una sola altezza per i controlli di una riga.

Le soglie sono quelle di `regole-gioco.md` §4: niente da leggere sotto **2,6 cqh**, al massimo 6 taglie per
schermata, ogni comando di almeno 6 cqh.

**Limiti.**

- Nessun telefono vero, webcam vera, ledwall vero o Windows: le misure del ledwall sono l'area simulata dal gioco.
- Il pannello del telefono mostra l'avviso «Il gioco è aperto da questo computer (localhost)…», che c'è solo in
  sviluppo: occupa una fascia che online non ci sarebbe.
- La fine partita arriva con punti assegnati dal codice, non con una partita giocata: i numeri sono pochi (4 punti).
- Il menu ha il fuoco su «Gioca» (per questo il giallo è il più chiaro `#efff7a`).
- **Visto** vuol dire misurato o guardato nelle schermate. **Dedotto** vuol dire letto nel codice: lo segno ogni volta.

## 1. Le schermate a 1280×720

Fogli: `img/gerarchia/foglio-1280x720.jpg` (normale) e `img/gerarchia/sfocato-1280x720.jpg` (sfocato).
Colonne della tabella:

- **taglie / livelli**: taglie distinte, e gruppi di taglie lontane più del 18 % tra loro;
- **bordi sx**: x distinte di partenza dei testi allineati a sinistra (±3 px);
- **occupazione**: celle piene della griglia, in totale e per terzi (colonne sinistra, centro, destra).

| Schermata | Domanda | Si vede per primo (sfocato) | La cosa più grande risponde? | Scritte · sotto 2,6 cqh | Taglie / livelli | Bordi sx | Occupazione · colonne |
|---|---|---|---|---|---|---|---|
| Menu | «Come comincio?» | tessera gialla «Gioca» | sì («Gioca»), ma «Tennis» a 108 px è più grande | 20 · 40 % | 10 / 5 | 6 | 25 % · 16/20/38 |
| Modalità | «Con chi gioco?» | niente: tre masse uguali, il fuoco giallo sulla prima | no: nessuna massa guida | 27 · 81 % | 9 / 5 | 14 | 39 % · 39/40/37 |
| Pronto | «Posso partire? Cosa manca?» | «Gioca» giallo in basso a destra, poi la fila dei ritratti | no: ciò che manca (il telefono) è una nota da 15 px | 44 · 73 % | 15 / 7 | 21 | 38 % · 35/39/38 |
| Opzioni | «Come sistemo il gioco?» | una colonna di pillole bianche a destra | no: le etichette spariscono | 36 · 94 % | 8 / 5 | 4 | 44 % · 51/67/16 |
| Minigiochi | «Quale minigioco?» | niente: tre pannelli scuri uguali | no | 40 · 85 % | 10 / 6 | 18 | 43 % · 41/43/45 |
| Classifica | «Chi è il migliore oggi?» | la linguetta bianca «Partite», poi la colonna dei punti gialli | in parte: il primo posto non spicca | 42 · 67 % | 8 / 5 | 15 | 34 % · 50/45/6 |
| Risultato | «Com'è andata?» | due pulsanti pieni affiancati (giallo e rosa) | quasi: «120» a 64 px, ma i pulsanti pesano di più | 21 · 76 % | 10 / 6 | 6 | 10 % · 3/21/8 |
| Guida | «Come si fa questo passo?» | il disegno delle mani, poi «Avanti» | sì (figura e titolo del passo) | 22 · 59 % | 11 / 7 | 11 | 42 % |
| Telefono | «Il telefono è pronto?» | il QR | sì | 16 · 94 % | 9 / 6 | 9 | 53 % |
| Partita | «Chi serve e come va?» | la scritta del punto, rosa, al centro | sì nel momento del punto; il tabellone fisso è piccolo | 10 · 30 % | 5 / 3 | 4 | 2 % |
| Pausa | «Riprendo o esco?» | i tre cursori gialli del volume | **no**: «Riprendi» è l'ultima cosa, 115×46 px | 22 · 68 % | 6 / 4 | 3 | 36 % · 15/78/15 |
| Fine partita | «Chi ha vinto e adesso?» | «Vince Ada!», poi due pulsanti pieni (rosa e giallo) | sì per «chi ha vinto»; «adesso?» è diviso in due | 16 · 31 % | 11 / 7 | 11 | 36 % · 59/39/8 |
| Rivincita | «Chi gioca?» | «Gioca» giallo e la tessera scelta | sì | 12 · 33 % | 5 / 5 | 0 (tutto centrato) | 60 % |

In breve: le schermate che rispondono bene (telefono, guida, fine partita, rivincita) hanno **una figura o un numero
grande**. Le pagine del menu (modalità, Pronto, opzioni, minigiochi, classifica) hanno **tante masse medie uguali**,
che con la sfocatura si confondono con la scena.

### 1.1 Menu principale

![menu annotato](img/gerarchia/annotata-1280x720-menu.jpg)

- **Visto in un secondo** (sfocato): la tessera gialla «Gioca», poi la parola «Tennis». «Allenamento» e «Minigiochi»
  si sciolgono nella scena; «Classifica» e «Opzioni» non si vedono.
- **Ordine di lettura**: «Gioca» (440×96 px, l'unica massa chiara e satura), «Tennis» (108 px), la scena a destra. Va
  bene con la priorità del compito (giocare). Ma la colonna di sinistra fa da **eco**: «Gioca» compare due volte (h2 da
  38 px a sinistra e pulsante da 40 px). La descrizione sotto («Una partita contro l'avversario, o contro un amico»)
  ripete la riga dentro il pulsante («Avversario · Sfida un amico»). La colonna di sinistra non ha un contenuto suo: si
  riscrive con la voce che ha il fuoco (`natpf_lobby.js:238`).
- **Livelli**: 10 taglie in 5 gruppi (13-15 | 17-20 | 28 | 38-40 | 107,5). Per un menu bastano tre (marchio, voce,
  descrizione).
- **Griglia**: 6 bordi sinistri. Il marchio sta a x 124, le voci a 793 e a 797: il testo di «Gioca» parte 4 px più a
  destra delle altre voci, perché la tessera piena ha un'altra imbottitura.
- **Vuoti**: occupazione 25 %; il terzo in basso è pieno al 12 %. Tra la descrizione (che finisce a y 505) e la riga
  dei tasti (y 676) ci sono 170 px vuoti su tutta la larghezza.
- **Scena**: il velo del menu è un gradiente da 0,88 a sinistra a 0,35 a destra (`natpf-ui.css:561-563`). Scurisce
  dove c'è il marchio e lascia chiaro dove ci sono i pulsanti. Luminanza della schermata ridotta: terzo sinistro
  36 ± 31, terzo destro **65 ± 54**. Le voci del menu stanno sul fondo più chiaro e più movimentato dello schermo (le
  tribune colorate).

### 1.2 Con chi giochi? (modalità)

- **Visto**: nessuna massa guida. Tre pannelli scuri uguali. La cosa più chiara è l'anello giallo del fuoco sulla
  prima tessera, che sembra già una scelta (già nel B84).
- **Struttura**: fila di tre schede uguali con l'icona in un quadratino (il tell «icon-cards» di TasteSkill). Ogni
  scheda ha nome (28 px), descrizione (17 px) e 2-3 chip da 13 px che ripetono la descrizione («1 giocatore»,
  «Telefono o webcam»): 11 delle 27 scritte sono chip da 13 px.
- **Nessuna azione principale nella pagina**: la tessera stessa porta avanti dopo 160 ms (`flussi.md` §1.2). Così
  non c'è un punto di arrivo per l'occhio.
- **Vuoti**: la prima scheda ha 53 px vuoti sotto i chip (20 % della sua altezza), stirata all'altezza delle altre.
  La riga del codice d'invito è larga 1032 px, ma etichetta, campo ed «Entra ›» finiscono a x 636: **520 px di bordo
  tratteggiato vuoto** a destra.
- **Griglia**: 14 bordi sinistri (3 colonne × 4-5 bordi interni per scheda, più la riga dell'invito).

### 1.3 Pronto per la partita

![Pronto annotato](img/gerarchia/annotata-1280x720-pronto.jpg)

- **Visto**: prima il «Gioca» giallo in basso a destra, poi la fila dei ritratti (tanti piccoli cerchi colorati), poi il
  titolo. Il chip rosso del telefono è una macchia debole in basso al centro.
- **La domanda non ha risposta in grande**: «Posso partire?» dipende dal telefono. La risposta è una nota da 15 px
  («Telefono da ricollegare: con «Gioca» compare il QR») e un chip nella barra in basso: due posti, nessuno dei due in
  vista per primo.
- **Densità**: 44 scritte in 15 taglie e **7 livelli**. 35 blocchi con 32 bordi sinistri diversi, **21 bordi sinistri
  di testo**. I testi interni non stanno su una riga comune: «Campo» a 138, testi delle tessere a 141, «Altre
  impostazioni» a 143. Il titolo è a 124, «‹ Indietro» a 112, il marchio a 32.
- **Fasce**: titolo; «Chi gioca?» con tre tessere; campo e personaggio affiancati in due pannelli; «Altre
  impostazioni»; nota; barra in basso con quattro elementi di quattro pesi diversi (contorno, chip, contorno, pieno).
- **Annidamento**: pagina > pannello «Campo» > scheda > miniatura: tre livelli di scatola. Nel pannello «Personaggio»
  convivono un riassunto («Tu VS Avversario») e un carosello.
- **Carosello**: 1508 px di schede in una finestra di 338 px, cioè 4,5 finestre da scorrere di lato. 14 nomi sono
  fuori vista, e la quinta scheda («BRU…») è tagliata a metà. «Terra rossa» è accorciata con «…».
- **Peso della scena**: alla sfocatura la scena (campo turchese al centro) è più grande di ogni blocco tranne la fila
  delle tessere.

### 1.4 Opzioni

![Opzioni annotata](img/gerarchia/annotata-1280x720-opzioni.jpg)

- **Visto**: una colonna di pillole bianche (le scelte attive) nella metà destra; etichette e titoli spariscono.
- **Composizione spinta a sinistra**: la pagina ha `max-width: 820px` senza centratura (`natpf-ui.css:596`) dentro uno
  spazio largo 1040. Il contenuto va da x 124 a x 944: margine sinistro 124 px, destro **336 px**. Occupazione per
  colonne 51/67/**16** %.
- **Etichetta lontana dal controllo**: etichette a x 143, controlli allineati a destra tra x 640 e 930. In mezzo ci
  sono 300-600 px di nulla. È il caso «tabella stretta stirata» di `app-screens.md` §4.2.
- **Dieci righe uguali** (stessa altezza, stesso fondo, stessa etichetta maiuscola da 14 px), senza gruppi. Le prime
  due sono «Schermo» e «Area» (Intero · Ledwall 2×2 · Ledwall 3×2 · Calibra lo schermo…).
- **Scorre senza dirlo**: 948 px di contenuto in 564 (il 40 % non si vede); l'ultima riga è tagliata dalla barra in
  basso.
- **Controlli in una riga con forme diverse**: nella riga «Schermo» ci sono un'azione oliva, la didascalia «All'avvio»
  da 12 px e due pillole di scelta.

### 1.5 Minigiochi

- **Visto**: tre pannelli scuri uguali, il primo con l'anello giallo del fuoco. Nessun punto focale.
- **Struttura**: di nuovo tre schede uguali con l'icona nel quadratino. In ognuna ci sono nome (26 px), descrizione
  (15 px), 2-3 chip da 12-13 px, «Bronzo a 250 punti» e «Nessun record oggi: il primo è tuo». 40 scritte, 85 % sotto
  2,6 cqh, **18 bordi sinistri**. In alto a destra un riquadro «Livello 1 · 0/500 XP» con tre medaglie a 0: un secondo
  centro d'attenzione staccato dalle schede.
- **Barra in alto**: c'è l'avanzamento «1 — 2 — 3 — 4», anche se questa pagina non è un passo di un percorso
  (`flussi.md` F14).

### 1.6 Classifica

![Classifica annotata](img/gerarchia/annotata-1280x720-classifica.jpg)

- **Visto**: la linguetta bianca «Partite» e una colonna di punti gialli. Il primo posto è uguale agli altri: stessa
  riga, stessa taglia (il numero «1» è 24 px come il «6»).
- **Spinta a sinistra**: lista larga al massimo 640 px (`natpf-ui.css:817`) in una pagina di 820 px allineata a
  sinistra. Il contenuto va da x 124 a 759: **520 px vuoti a destra**, colonna destra occupata al 6 %.
- **Scorre**: 584 px in 564; la nota sul punteggio (13 px, due righe) finisce sotto la barra in basso.
- **Le linguette sono lo stesso segmento delle Opzioni** (§3.3): qui cambiano la vista, là cambiano un'impostazione.

### 1.7 Risultato di un minigioco

- **Visto**: due pulsanti pieni affiancati, giallo «Riprova» e rosa «Nuovo giocatore», poi il «120».
- È l'unica pagina del menu centrata: occupa il 10 % dello schermo, terzo sinistro 3 %. Quattro pulsanti in quattro
  stili (pieno giallo, pieno rosa, secondario, contorno) sulla stessa riga.
- «Riprova ›» è al 34 % della larghezza e al 65 % dell'altezza. In ogni altra pagina del menu l'azione principale sta
  in basso a destra.

### 1.8 Guida «Come si gioca»

- **Visto**: il disegno delle mani (blu e beige) è la massa principale, poi «Avanti» giallo in basso a destra. Il
  blocco di testo a destra è una macchia grigia uniforme.
- **Titoli rovesciati**: il titolo del passo «Impugna la racchetta» (35 px) è più grande del titolo della finestra
  «Come si gioca» (31 px). Sopra il titolo della finestra c'è anche l'occhiello «Guida · Passo 1 di 6» (13 px).
- **Tre scatole una dentro l'altra**: foglio > pannello della scheda > riquadro della figura e due riquadri di testo.
  27 blocchi con 21 bordi sinistri diversi.
- **Vuoti e pieni**: la figura (305 px di altezza) sta al centro di un pannello di 505 px, con circa 100 px vuoti
  sopra e sotto. Accanto, «Cosa fai tu» è un paragrafo di 7 righe da 21,5 px. Le didascalie della figura sono a 7,5 e
  10 px e sono tagliate («…schermo di giocc»).
- **Due uscite di senso diverso**: «×» in alto a destra (chiude) e «‹ Indietro» in basso a sinistra (passo
  precedente). Nelle pagine del menu «‹ Indietro» in basso a sinistra vuol dire «pagina precedente».

### 1.9 Pannello del telefono

- **Visto**: il QR (quadrato chiaro) è la massa principale. Va bene: è ciò che il telefono deve inquadrare.
- Sotto il titolo ci sono **cinque pillole di passo uguali** da 12,5 px («1 · Collega» … «5 · Pronto»); quella
  corrente è gialla. Il QR è 210 px in un foglio di 780: il resto è disegno e testo piccolo (94 % delle scritte sotto
  2,6 cqh).
- **Nessuna azione piena** nello stato iniziale. L'unico pulsante, «Torna al campo», è secondario, in basso a destra:
  occupa il posto dove nelle altre schermate c'è l'azione principale.

### 1.10 Partita (HUD)

- **Visto**: nel momento del punto domina la scritta rosa «PUNTO DELL'AVVERSARIO» (circa 70 px, larga quasi quanto
  lo schermo), sopra la rete. Il tabellone in alto a sinistra è piccolo.
- L'interfaccia occupa il **2 %** dello schermo: la scena è il contenuto, ed è giusto. Il tabellone (unica
  informazione fissa) ha cifre di 22-23 px (3,2 cqh) a ogni misura; «1 GAME» è a 12 px (1,7 cqh), «ENERGIA» a 12-13 px.
  La famiglia è Bahnschrift (che non c'è: B84).

### 1.11 Pausa

![pausa](img/gerarchia/1280x720-pausa.jpg)

- **Visto**: tre barre gialle (Musica, Effetti, Voci) sono la massa più forte; «Riprendi» viene dopo, in basso a
  destra.
- **La domanda è «Riprendo o esco?»**, ma l'ordine è: occhiello, titolo, tre cursori, sei tessere, e solo alla fine
  «Torna al menu» e «Riprendi ›» (115×46 px, al 65 % della larghezza e all'83 % dell'altezza).
- **Doppioni**: «Musica» è sia un cursore (65) sia una tessera «Musica · Sì»; «Voci» è un cursore e «Voce · Sì» una
  tessera.
- **Tessere uguali, funzioni diverse**: «Musica · Sì» accende e spegne, «Aiuto · Come si gioca» apre la guida,
  «Diagnostica · Registra la sessione» avvia una registrazione. Tutte hanno lo stesso aspetto (h 64, etichetta grigia
  13 px, valore 19 px).
- Occhiello «Partita in pausa» e titolo «Pausa» dicono la stessa cosa.

### 1.12 Fine partita

![fine annotata](img/gerarchia/annotata-1280x720-fine.jpg)

- **Visto**: «Vince Ada!» (100 px, giallo) risponde a «chi ha vinto». Poi la scheda verde con il personaggio, poi due
  pulsanti pieni in fondo (rosa «Nuovo giocatore» e giallo «Gioca ancora»): due risposte a «e adesso?».
- **Buchi a destra**: colonne occupate 59/39/**8** %. Nella colonna destra ci sono solo il riquadro «1 game a 0»
  (in alto) e una riga «+ 4 punti vinti» (al centro). Tra i due restano circa 470×190 px vuoti, sotto la riga altri
  470×160.
- **Doppioni**: «1° posto nella classifica di oggi» (chip in basso) e «Re di oggi · 1° nella classifica di oggi»
  (nella scheda); «Livello Evento» nell'occhiello e sotto il nome.
- **Bordi**: 11 bordi sinistri. La riga dei punti parte a x 722 e non si allinea con niente sopra o sotto (riquadro del
  punteggio a 963, «Menu» a 538).
- È l'unica schermata che **copre tutta la scena** con un pannello opaco: le altre stanno sopra la scena velata.

### 1.13 Rivincita

- **Visto**: «Gioca» giallo e la tessera scelta. Composizione centrata, un pieno, due contorni: la schermata più
  ordinata del gruppo (5 taglie, tutte centrate).
- **Ma è la stessa scelta del Pronto** («Chi gioca? Bambino · Ragazzo · Adulto») con un altro componente: tessere alte
  188 px con l'icona in alto, nome 36 px, scelta indicata con la tinta gialla e senza ✓. Nel Pronto le tessere sono alte
  78 px, con il nome a 24 px e la ✓. Da qui «Altre impostazioni» porta proprio al Pronto: la stessa scelta cambia
  forma e taglia (×1,5) da un passo all'altro.

## 2. Alle misure vere dello schermo

Fogli: `img/gerarchia/foglio-<misura>.jpg` e `sfocato-<misura>.jpg` per 1024x600, 1920x1080, led2x2, led3x2, 1920x540,
720x720.

**Quota di scritte sotto 2,6 cqh · occupazione dello schermo**, per schermata e misura (visto, `misure.json`):

| Schermata | 1024×600 | 1280×720 | 1920×1080 | led 2×2 (1080²) | led 3×2 (1620×1080) | 1920×540 | 720×720 |
|---|---|---|---|---|---|---|---|
| menu | 25 % · 32 % | 40 % · 25 % | 80 % · **11 %** | 83 % · 14 % | 80 % · 14 % | 6 % · 18 % | 38 % · 37 % |
| modalità | 48 % · 58 % | 81 % · 39 % | 93 % · 17 % | 93 % · 30 % | 93 % · 20 % | 40 % · 19 % | 79 % · 61 % |
| Pronto | 59 % · 50 % | 73 % · 38 % | 96 % · 19 % | 95 % · 28 % | 95 % · 22 % | 60 % · 32 % | 80 % · 57 % |
| opzioni | 80 % · 57 % | 94 % · 44 % | 96 % · 30 % | 96 % · 53 % | 96 % · 34 % | 25 % · 37 % | 94 % · 74 % |
| minigiochi | 70 % · 60 % | 85 % · 43 % | 95 % · 18 % | 95 % · 34 % | 95 % · 23 % | 33 % · 16 % | 81 % · 61 % |
| classifica | 37 % · 46 % | 67 % · 34 % | 95 % · 15 % | 95 % · 28 % | 95 % · 18 % | 27 % · 24 % | 65 % · 55 % |
| risultato | 38 % · 12 % | 76 % · 10 % | 81 % · 5 % | 81 % · 9 % | 81 % · 6 % | 30 % · 8 % | 74 % · 14 % |
| guida | 50 % · 44 % | 59 % · 42 % | 86 % · 67 % | 82 % · 40 % | 86 % · 36 % | 27 % · 65 % | 79 % · 49 % |
| telefono | 81 % · 30 % | 94 % · 53 % | 94 % · 23 % | 94 % · 39 % | 94 % · 28 % | 80 % · 39 % | 93 % · 30 % |
| partita | 30 % · 2 % | 30 % · 2 % | 30 % · 2 % | 30 % · 4 % | 30 % · 3 % | 20 % · 2 % | 30 % · 4 % |
| pausa | 45 % · 50 % | 68 % · 36 % | 95 % · 16 % | 95 % · 28 % | 95 % · 19 % | 29 % · 27 % | 68 % · 31 % |
| fine | 31 % · 37 % | 31 % · 36 % | 31 % · 36 % | 69 % · 37 % | 38 % · 32 % | 31 % · 18 % | 69 % · 36 % |
| rivincita | 33 % · 60 % | 33 % · 60 % | 33 % · 42 % | 33 % · 41 % | 33 % · 50 % | 33 % · 42 % | 33 % · 37 % |

La tabella mostra **due famiglie di schermate**:

- **Pagine del menu, pausa e telefono** (misure in px): la quota di testo piccolo passa dal 25-60 % a 1024 al 93-96 %
  a 1920 e sul ledwall. L'occupazione cala dal 30-60 % all'11-30 %.
- **Fine partita, rivincita e HUD** (misure in `--eu` e cqh): la quota resta ferma al 30-33 % a ogni misura 16:9, e
  la composizione resta la stessa.

Il sistema che cresce con l'area esiste già nel gioco (`natpf-hud.css:747`, `natpf-ui.css:259-268`), ma copre solo tre
schermate su tredici.

**Grandezza dei fogli e delle finestre** (larghezza × altezza, e quota dell'area):

| Misura | Pausa | Telefono | Guida | Fine | Rivincita |
|---|---|---|---|---|---|
| 1280×720 | 560×569 (44 %×79 %) | 780×604 (61 %×84 %) | 1232×672 (96 %×93 %) | 1229×677 (96 %×94 %) | 1232×443 (96 %×62 %) |
| 1920×1080 | 560×569 (**29 %**×53 %) | 780×604 (41 %×56 %) | 1560×960 (81 %×89 %) | 1843×1015 (96 %×94 %) | 1280×664 (67 %×62 %) |
| 1920×540 | 560×492 (29 %×91 %, scorre) | 780×492 (scorre) | 1560×492 | 1843×508 | 1280×334 |

Cinque finestre, cinque regole di misura: due fisse in px (pausa 560, telefono 780), tre che seguono l'area con
regole diverse.

### 2.1 1024×600

- Tutte le pagine del menu entrano in larghezza (lo spazio diventa 979 px, il 96 %), ma **scorrono in verticale**:
  - opzioni 941/445 px (più di metà fuori vista);
  - classifica 574/445;
  - minigiochi 481/445;
  - Pronto 454/439.
- **Pausa**: il foglio scorre (567/553).
- **Telefono**: il foglio scorre (602/553). «Torna al campo» esce sotto il bordo: è l'unico pulsante del pannello.
- Il menu è la schermata che sta meglio: due colonne piene (occupazione 32 %, il terzo destro al 54 %).

### 2.2 1920×1080

![menu 1920 annotato](img/gerarchia/annotata-1920x1080-menu.jpg)

- **Menu**: un blocco di 1040 px al centro. Occupazione **11 %**; il terzo in basso è vuoto allo **0 %**, quello in alto
  al 2 %. Il marchio a x 32 in alto a sinistra è a 412 px dal titolo della pagina (x 444).
- **Pagine del menu**: alla sfocatura (`sfocato-1920x1080.jpg`) la massa più grande è **il campo turchese della
  scena**, non l'interfaccia. Il «Gioca» del Pronto è un rettangolo giallo di 170×52 px su 1920×1080. Il 93-96 % delle
  scritte è sotto 2,6 cqh.
- **Il titolo salta da una pagina all'altra**: y = 84 px nelle opzioni, 235 nella classifica, 291 nel Pronto, 302 nei
  minigiochi, 320 nella modalità. Lo spazio centra il contenuto in verticale (`justify-content: safe center`,
  `natpf-ui.css:595`): pagine corte hanno il titolo più in basso. A 1280 lo scarto è 84-140 px; a 1920 è di 236 px.
- **Fine partita e rivincita** crescono: «Gioca ancora» 337×99 px, «Gioca» della rivincita 420×97. Lo stesso gesto
  («gioca un'altra partita») nel Pronto è un pulsante di 170×52: **un quarto dell'area**.

### 2.3 Ledwall 2×2 (area 1080×1080) e 3×2 (1620×1080)

![foglio 2x2](img/gerarchia/foglio-led2x2.jpg)

- Le pagine del menu restano in px. Nel 2×2 il menu va su una colonna (`@container (max-aspect-ratio: 5/4)`,
  `natpf-ui.css:1084-1085`) e occupa il 14 % del quadrato, il 95 % delle scritte sotto 2,6 cqh. Nel 3×2 lo spazio è il
  64 % della larghezza e l'occupazione del menu è del 14 %.
- La fine partita nel 2×2 si riordina in verticale (punteggio sotto il titolo, punti sotto la scheda), ma le scritte
  sotto 2,6 cqh salgono dal 31 % al **69 %**: la regola `--eu` = `min(1,04 cqh, 0,58 cqw)` è limitata dalla larghezza.
- **Fiera** (`f-1920x1080-pagina-fiera.jpg`, `f-led3x2-*.jpg`): nella pagina della fiera alcune parti seguono l'area
  (titolo, tessere, nota: `natpf-ui.css:2264-2296`) e altre no.
  - Nella stessa pagina a 1920 i nomi delle tessere sono a 48 px, mentre «Personaggi», «Altre impostazioni» e il chip
    del telefono restano a 12-17 px.
  - 14 taglie in 7 livelli; 74 % delle scritte sotto 2,6 cqh.
  - Il menu della fiera nel 3×2 è lo stesso del generico: blocco di 1040 px, occupazione 14 %.

### 2.4 Striscia 1920×540

![fine 1920x540](img/gerarchia/annotata-1920x540-fine.jpg)

- **Pausa**: il foglio è più alto della striscia. L'occhiello «Partita in pausa» esce sopra il bordo e il titolo è
  tagliato.
- **Telefono**: «Torna al campo» esce sotto.
- **Guida**: quattro riquadri di testo scorrono dentro la scheda (327-350 px in 321).
- **Fine partita**:
  - la riga dei punti diventa un riquadro largo 1000 px con un solo «4» al centro;
  - la colonna centrale è occupata all'**1 %**;
  - «Gioca ancora» cala a 162×47 px, più piccolo che a 1280.
- **Opzioni**: scorrono 819/420.

### 2.5 Quadrato 720×720

![Pronto 720](img/gerarchia/annotata-720x720-pronto.jpg)

- **Barra in alto**: marchio, avanzamento, «Schermo intero» e «Come si gioca» non stanno in 720 px. «Come si gioca»
  esce a destra in modalità e Pronto (scritta fuori dall'area, visto nelle misure e nel foglio).
- **Modalità**: due colonne più una; la terza scheda e il codice d'invito sono sotto il bordo (716/570).
- **Minigiochi**: la terza scheda è sotto il bordo (853/570).
- **Pronto**: scorre (617/529). «Altre impostazioni» va sotto il bordo e il chip del telefono sale sopra la barra in
  basso.
- **Telefono**: il foglio scorre (836/686) e «Torna al campo» è fuori.
- **Fine partita**: «Gioca ancora» 137×40 px, contro 226×66 a 1280.

## 3. Inventario dei componenti

Fonte: stili calcolati dei controlli visibili nelle 13 schermate a 1280×720 (`lavoro-gerarchia/inventario-1280.txt`),
più il conteggio delle classi nel markup (`index.html`) e nel JS.

### 3.1 Numeri

- **112 controlli visibili** con **42 aspetti diversi**. Un aspetto è la combinazione di altezza, raggio, fondo, bordo,
  taglia, peso, corsivo, famiglia, maiuscolo, colore e ombra.
- **19 altezze** di controllo (8, 16, 32, 36, 38, 40, 44, 46, 52, 64, 66, 74, 78, 86, 92, 96, 188, 266, 318 px).
- **7 raggi** nei controlli (0, 8, 12, 16, 22 px, 50 %, pillola). Con i pannelli diventano 11 (6,9, 20,8, 29,7 e
  37,1 px nella fine partita e nel tabellone).
- **15 taglie** di testo nei soli controlli (13-40 px).
- **Nel markup**, classi sui `<button>`: 3 famiglie di pulsanti con nomi diversi per lo stesso ruolo:
  - `lobby-primary/secondary/ghost`, 18 + 8 + 38 usi;
  - `btn/btn-primary/btn-ghost`, 10 + 2 + 8;
  - `nt-footer-btn primary/secondary/new-player` e `rematch-btn primary/ghost`.

  Poi 5 famiglie di tessere (`menu-item`, `lobby-tile`/`mode-tile`, `arcade-tile`, `rematch-tile`, `court-card` e
  `char-card`), segmenti (`seg-btn` ×75, `nt-green-choice` ×7) e pulsanti singoli (`guide-close`, `char-arrow`,
  `match-more-btn`, `natpf-pause-btn`, `cal-btn`, `hud-mini-btn`, pulsanti della pausa senza classe).

### 3.2 Stesso lavoro, aspetto diverso

| Lavoro | Dove | Aspetti (visti) |
|---|---|---|
| **Azione principale gialla** | menu, Pronto, risultato, pausa, guida, fine, rivincita | **6 varianti**: tessera 440×96 con testo 40 px (menu); pillola h52 19 px (Pronto, risultato); pillola h46 17 px (pausa); pillola h46 18 px `btn-primary` (guida); pillola h66 29 px con un altro giallo `#e8ff3a` e un altro inchiostro `#0b1a52` (fine); pillola h64 23 px **dritta, non corsiva** (rivincita) |
| **Uscire / tornare** | ovunque | 7 forme: «‹ Indietro» contorno in basso a sinistra (pagine del menu); «‹ Indietro» `btn-ghost` (guida, ma vuol dire passo precedente); «×» cerchio in alto a destra (guida); «Torna al campo» pieno grigio in basso a destra (telefono); «Torna al menu» contorno accanto al primario (pausa); «Menu» contorno h66 (fine); «‹ Indietro» contorno h64 al centro (rivincita) |
| **Scegliere chi gioca** | Pronto, rivincita, fiera | tessera bassa h78, nome 24 px, ✓ (Pronto); tessera alta h188, icona sopra, nome 36 px, tinta gialla senza ✓ (rivincita); tessera alta fino a 200 px, nome fino a 56 px (pagina della fiera) |
| **Scegliere una cosa tra 3-4** | menu, modalità, minigiochi, Pronto | `menu-item` h74 (riga con icona e freccia), `mode-tile` h266, `arcade-tile` h318, `lobby-tile` h78, `court-card` h78, `char-card` h86: sei tessere con sei altezze, quattro raggi (12, 16, 22 px) e tre segni di «scelto» (bordo giallo con ✓, bordo giallo con nome giallo, tinta gialla) |
| **Finestra sopra il gioco** | pausa, telefono, guida, nome, rivincita, fine | 560 px fissi (pausa), 780 px fissi (telefono), fino a 1560 px in cqh (guida), 96 % in `--eu` (fine), 67 % in cqh (rivincita) |
| **Titolo della schermata** | tutte | `lobby-title` 50 px a sinistra (menu); `sheet-title` 36 px a sinistra (pausa, telefono); `sheet-title` 31-44 px nella guida, più piccolo del titolo della scheda (35-48); `rematch-title` 46-69 px centrato; `result-title` 50 px centrato; `victory-result-banner` 100-150 px giallo, l'unico in maiuscole e minuscole; `menu-brand` 107 px con un secondo titolo h2 da 38 px |
| **Occhiello sopra il titolo** | fogli, fine, rivincita, risultato, Pronto | rosa spaziato 13 px (fogli), giallo in pillola (fine), giallo spaziato (rivincita), rosa spaziato 15 px (risultato), giallo corsivo 20 px «Chi gioca?» (Pronto): 5 versioni |
| **Barra delle azioni** | lobby, fogli, guida, fine, rivincita, risultato | `lobby-bottom` (spazio 1120 px centrato), `sheet-actions` (allineata a destra nel foglio), `guide-foot` (tre zone), `end-btns` (a destra, con un chip a sinistra), `rematch-btns` (centrata), `welcome-actions` (centrata, a metà pagina) |

### 3.3 Stesso aspetto, lavoro diverso

- **Il segmento a pillole** (`seg-btn`) sceglie un valore nelle Opzioni («Destra · Sinistra»). Nella classifica è una
  fila di linguette che cambia vista («Partite · Target Rush · …»). Nella guida sceglie le istruzioni («Smartphone ·
  Webcam»). Nella stessa riga delle Opzioni due `seg-btn` tinti d'oliva sono **azioni** («Schermo intero», «Calibra lo
  schermo…»).
- **Il pulsante grigio pieno** (`lobby-secondary`, fondo bianco al 10 %) fa tre cose:
  - va a un'altra pagina («Classifica» nel risultato);
  - chiude un foglio («Torna al campo»);
  - invia un modulo («Entra ›» del codice).

  Con la classe `new-player` diventa rosa pieno e fa una quarta cosa (cambia giocatore).
- **Le tessere della pausa** sono identiche, ma tre sono interruttori (Musica, Voce, Visuale), una è un'azione di
  schermo (Schermo intero), una apre un'altra finestra (Aiuto) e una avvia una registrazione (Diagnostica).
- **«‹ Indietro»** in basso a sinistra vuol dire «pagina precedente» nel menu, «passo precedente» nella guida (dove
  l'uscita è la «×») e «torna alla fine partita» nella rivincita.
- **Il bordo giallo** vuol dire «scelto» nelle tessere e «fuoco» con le frecce (B84 n. 3). Qui conta per la
  composizione: nella modalità e nei minigiochi il fuoco sulla prima tessera è la cosa più vistosa della pagina.

### 3.4 Chip, pillole e targhette

Senza contare i controlli, le pillole che informano sono almeno 12 (viste nelle schermate):

- chip dei fatti (modalità, minigiochi);
- «Tu» e «Avversario» (Pronto);
- cinque passi (telefono);
- «Scansiona il QR» (telefono);
- chip «Telefono: telefono scollegato» (Pronto);
- «+40 XP · livello 1» e «3 bersagli d'oro» (risultato);
- «Fine partita · Livello Evento», «MVP della partita» e «1° posto» (fine);
- «1 GAME» (HUD);
- «Al servizio» (campo);
- le medaglie a 0 (minigiochi).

Nelle schermate si vedono almeno sei trattamenti diversi: grigio, giallo pieno, giallo-verde sfumato, blu scuro
con testo giallo, contorno rosso, contorno ciano. Non li ho misurati uno per uno: lo script tiene solo i blocchi sopra lo 0,6 %
dell'area. «Scansiona il QR» ha la forma di un pulsante ma non si clicca (B84
n. 11); il chip del telefono nel Pronto ha la forma di un'etichetta ma sta in mezzo ai pulsanti.

### 3.5 Un sistema o tanti?

**Tanti.** Il gioco ha almeno quattro sistemi sovrapposti:

1. **pagine del menu** in px, con tessere e pulsanti `lobby-*`;
2. **fogli** in px (pausa, telefono, nome), con gli stessi `lobby-*` ma un altro occhiello e un altro titolo;
3. **guida e rivincita** in cqh, con `btn-*` e `rematch-*`;
4. **fine partita** in `--eu`, con `nt-footer-btn`, altri gialli e altri raggi;

più l'HUD con `--hud-*` e Bahnschrift. Ogni schermata nuova ha portato i suoi componenti. Non c'è un catalogo comune
(pulsante primario, secondario e terziario; tessera di scelta; foglio; barra delle azioni) che le schermate usano.
È la causa comune di molti problemi del §5: G2, G3, G13 e G14.

## 4. Schema di impaginazione

Posizioni del centro dei controlli in percentuale dell'area (x %, y %), a 1280×720 (visto, `riassunto.txt`).

| Schermata | Barra in alto | Contenuto | Barra in basso | Azione principale | Uscita |
|---|---|---|---|---|---|
| Menu | solo «Schermo intero» e «Come si gioca» (marchio nascosto) | due colonne: marchio ed eco a sinistra, voci a destra | riga dei tasti | «Gioca» (73, 33) | — |
| Modalità | marchio · avanzamento · 2 pulsanti | titolo, 3 tessere, riga del codice | Indietro · tasti | **nessuna** (la tessera va avanti da sola) | «‹ Indietro» (13, 93) |
| Pronto | marchio · avanzamento · 2 pulsanti | titolo, 5 fasce | Indietro · chip · Riscaldati · Gioca | «Gioca ›» (85, 93) | «‹ Indietro» (13, 93) |
| Opzioni | marchio · **solo** «Come si gioca» | 10 righe a sinistra | Indietro · tasti | nessuna | «‹ Indietro» (13, 93) |
| Minigiochi | marchio · avanzamento (finto) · 2 pulsanti | titolo + livello a destra, 3 schede | Indietro · tasti | nessuna (la tessera apre il nome) | «‹ Indietro» (13, 93) |
| Classifica | come sopra | titolo, linguette, lista a sinistra | Indietro · tasti | nessuna | «‹ Indietro» (13, 93) |
| Risultato | come sopra | tutto centrato | **solo** tasti (niente Indietro) | «Riprova ›» (34, 65) | «Menu» a destra dei pulsanti |
| Guida | occhiello · titolo · linguette · × | figura a sinistra, testo a destra | Indietro · puntini · Avanti | «Avanti ›» (89, 91) | «×» (94, 9) |
| Telefono | occhiello · titolo · targhetta | passi, QR, disegno, avviso | azioni a destra | nessuna piena | «Torna al campo» (72, 86) |
| Partita | tabellone (sinistra) · pausa (destra) | scena | energia (sinistra) | — | «❚❚» (in alto a destra) |
| Pausa | occhiello · titolo | cursori, 6 tessere | Torna al menu · Riprendi | «Riprendi ›» (65, 83) | «Torna al menu» (54, 83) |
| Fine | occhiello · titolo grande · punteggio a destra | scheda + punti | chip · Menu · Nuovo giocatore · Gioca ancora | «Gioca ancora» (84, 88) | «Menu» (47, 88) |
| Rivincita | occhiello · titolo centrati | 3 tessere | Indietro · Altre impostazioni · Gioca (centrati) | «Gioca» (67, 73) | «‹ Indietro» (~30, 73) |

Che cosa si vede:

- **Tre telai orizzontali diversi nelle pagine del menu** (dedotto dal CSS, misurato a 1280 e a 1920):
  - barra in alto da x 32 a 1248 (`natpf-ui.css:567-573`, imbottitura `--gutter` + 8);
  - contenuto da 124 a 1156 (spazio di 1040, `natpf-ui.css:595`);
  - barra in basso da 112 a 1168 (`natpf.css:393-399`, spazio di 1120, più l'imbottitura di `natpf-ui.css:856`).

  Il marchio, il titolo e «‹ Indietro» partono da tre x diverse (32, 124, 112). A 1920 diventano 32, 444 e 432.
- **L'azione principale sta in 7 posti diversi**: in alto a destra (menu), in basso a destra (Pronto, guida, fine), a
  metà a sinistra (risultato), dentro il foglio a destra (pausa), al centro (rivincita), da nessuna parte (modalità,
  minigiochi, opzioni, classifica, telefono). Con le frecce o un telecomando non c'è un posto dove guardare per «avanti».
- **L'uscita sta in 6 posti**: in basso a sinistra (menu), in alto a destra (guida), in basso a destra (telefono),
  accanto all'azione principale (pausa, fine, rivincita), in fila con le altre (risultato), in alto a destra con «❚❚»
  (partita).
- **La barra in alto cambia**:
  - nel menu il marchio è nascosto;
  - nelle Opzioni manca «Schermo intero» (è dentro la pagina);
  - nei minigiochi, nella classifica e nel risultato c'è l'avanzamento «1-2-3-4» senza un percorso;
  - nei fogli e nelle finestre la barra non c'è e il titolo passa dentro il foglio.
- **Il titolo delle pagine del menu non ha un posto fisso** in verticale (§2.2): 84-140 px a 1280, 84-320 px a 1920.
- **Cosa è coerente**: nelle pagine del menu il titolo parte sempre da x 124, «‹ Indietro» è sempre in basso a sinistra
  e, quando c'è, «Gioca ›» è sempre in basso a destra. È lo schema da estendere, non da rifare.

## 5. Problemi

Gravità: **alta** = cambia che cosa si capisce o si riesce a fare; **media** = rallenta o confonde; **bassa** = si
nota ma non blocca. Prodotto: per cosa vale oggi. Il lavoro riguarda ONLINE; la fiera resta com'è finché l'utente non
decide.

### G1 · La composizione non cresce con lo schermo: a 1920 il menu occupa l'11 % · ENTRAMBI · alta

- **Dove**: menu, modalità, Pronto, opzioni, minigiochi, classifica, risultato, pausa, telefono. A 1920×1080 e sui
  ledwall.
- **Prova**:
  - menu a 1920 con occupazione 11 %, terzo in basso 0 % (`annotata-1920x1080-menu.jpg`);
  - nelle pagine del menu il 93-96 % delle scritte è sotto 2,6 cqh a 1920, 2×2 e 3×2 (tabella §2);
  - alla sfocatura la massa più grande è il campo della scena (`sfocato-1920x1080.jpg`);
  - fiera: menu del 3×2 al 14 %, pagina della fiera con il 74 % sotto 2,6 cqh.
- **Causa**: spazio a larghezza fissa `min(1040px, …)` (`natpf-ui.css:595`), tessere e pulsanti in px
  (`natpf-ui.css:611-660` e 861-890), fogli a 560 e 780 px (`natpf-ui.css:936`). Il B84 aveva misurato le taglie;
  qui la conseguenza è di impaginazione. La griglia non ha un'unità legata all'area, quindi il vuoto attorno cresce
  con lo schermo e nessun blocco lo occupa.

### G2 · Un componente per schermata: 42 aspetti di controllo, 6 pulsanti principali · ENTRAMBI · alta

- **Dove**: tutto il gioco.
- **Prova**:
  - 112 controlli in 42 aspetti, 19 altezze, 7 raggi (11 con i pannelli), 15 taglie di testo nei soli pulsanti
    (`inventario-1280.txt`);
  - il pulsante principale giallo ha 6 varianti (§3.2);
  - «scegli chi gioca» ha 3 componenti;
  - le finestre hanno 5 regole di larghezza;
  - nel markup ci sono 3 famiglie di pulsanti per lo stesso ruolo (`lobby-*`, `btn-*`, `nt-footer-btn`/`rematch-btn`).
- **Causa**: ogni schermata (B15 Pronto, B18 rivincita, B35 fine partita, B9 guida) ha i suoi componenti e la sua unità
  (px, cqh, `--eu`), e i fogli si sovrappongono (`styles.css` → `natpf.css` → `natpf-ui.css`). Non c'è un catalogo
  comune: il risultato è che lo stesso gesto ha forme e taglie diverse (G13).

### G3 · Tre telai orizzontali: marchio, titolo e «Indietro» su tre bordi · ENTRAMBI · media

- **Dove**: tutte le pagine del menu.
- **Prova**: a 1280 il marchio è a x 32, il titolo a 124, «‹ Indietro» a 112 e «Gioca» finisce a 1168 contro i 1156
  del contenuto. A 1920 il marchio è a 32 e il titolo a 444 (`annotata-1280x720-pronto.jpg`,
  `annotata-1920x1080-menu.jpg`). TasteSkill, `critique.md` passaggio 4: due o tre x, non sei; il Pronto ne ha 21.
- **Causa**: barra in alto a tutta larghezza con `--gutter` (`natpf-ui.css:567-573`), spazio a 1040
  (`natpf-ui.css:595`), barra in basso a 1120 (`natpf.css:393-399` + `natpf-ui.css:856`): tre regole scritte in
  momenti diversi.

### G4 · Il titolo delle pagine del menu salta in verticale fino a 236 px · ENTRAMBI · media

- **Dove**: modalità, Pronto, opzioni, minigiochi, classifica, risultato.
- **Prova**: y del titolo a 1920×1080 di 84 (opzioni), 235 (classifica), 291 (Pronto), 302 (minigiochi), 320
  (modalità); a 1280 di 84-140. Passando da una pagina all'altra il punto di lettura si sposta.
- **Causa**: `justify-content: safe center` sullo spazio (`natpf-ui.css:595`): il contenuto è centrato in verticale,
  quindi il titolo dipende dall'altezza della pagina.

### G5 · Opzioni e classifica appoggiate a sinistra, con 336-520 px vuoti a destra · ENTRAMBI · media

- **Dove**: opzioni e classifica, a ogni misura 16:9.
- **Prova**:
  - opzioni da x 124 a 944 a 1280: margine destro 336 px contro 124 a sinistra, colonne 51/67/16 %;
  - classifica da 124 a 759: 520 px vuoti, colonna destra 6 % (a 1920 2 %);
  - nelle opzioni etichetta e controllo distano 300-600 px (`annotata-1280x720-opzioni.jpg`,
    `annotata-1280x720-classifica.jpg`).
- **Causa**: `max-width: 820px` senza `margin-inline: auto` sulle due pagine (`natpf-ui.css:596`); lista della classifica
  `max-width: 640px` (`natpf-ui.css:817`); righe delle opzioni `justify-content: space-between` (`natpf-ui.css:743`).

### G6 · Menu: la colonna di sinistra fa da eco e le voci stanno sul fondo più movimentato · ENTRAMBI · media

- **Dove**: menu principale. Nella fiera è lo stesso, con la modalità fiera spenta.
- **Prova**:
  - «Gioca» due volte (h2 38 px e pulsante 40 px);
  - la descrizione ripete la riga del pulsante;
  - occupazione per righe 16/46/12 % a 1280 e 2/32/0 % a 1920;
  - luminanza della schermata ridotta: terzo sinistro 36 ± 31, terzo destro **65 ± 54**: le voci stanno dove la
    scena è più chiara e più movimentata (`sfocato-1280x720.jpg`).
- **Causa**:
  - la colonna di sinistra si riscrive con la voce che ha il fuoco (`natpf_lobby.js:238`) e non ha un contenuto suo;
  - il velo scurisce a sinistra (0,88) e schiarisce a destra (0,35) (`natpf-ui.css:561-563`), al contrario di dove
    sono le azioni (`natpf-ui.css:611`, voci nella colonna destra).

### G7 · Pronto: sette livelli di testo, 21 bordi e la risposta più piccola di tutte · ONLINE · alta

- **Dove**: Pronto per la partita.
- **Prova**:
  - 44 scritte, 15 taglie in 7 livelli, 21 bordi sinistri di testo, 35 blocchi con 32 bordi sinistri;
  - annidamento a 3 livelli;
  - carosello 1508/338 px con 14 nomi fuori vista;
  - «Terra rossa» accorciato;
  - la risposta a «posso partire?» è una nota da 15 px più un chip, la cosa più piccola della pagina
    (`annotata-1280x720-pronto.jpg`);
  - a 720×720 scorre e «Altre impostazioni» finisce sotto il bordo.
- **Causa**: la pagina raccoglie scelte aggiunte nel tempo (B15 «Chi gioca», B81 campo, B83 personaggio in due pannelli
  affiancati con `display: contents`/griglia 0,85fr-1,15fr, `natpf-ui.css:2499-2514`), senza una gerarchia. Ogni
  scelta ha il suo contenitore e la sua imbottitura (138, 141, 143 px). Vedi anche `flussi.md` F23.

### G8 · Pausa: i cursori del volume pesano più di «Riprendi» · ENTRAMBI · media

- **Dove**: foglio della pausa.
- **Prova**:
  - alla sfocatura la massa più forte sono le tre barre gialle (`sfocato-1280x720.jpg`, `1280x720-pausa.jpg`);
  - «Riprendi ›» (115×46) arriva dopo 9 controlli;
  - doppioni Musica/Musica e Voci/Voce;
  - 6 tessere uguali per interruttori, azioni e registrazione;
  - a 1920 il foglio occupa il 29 % della larghezza (16 % dello schermo);
  - a 1920×540 il titolo esce sopra il bordo.
- **Causa**: i cursori (`data-audio-sliders`) e la griglia (`index.html:1117-1128`) vengono prima delle azioni
  (`index.html:1129-1132`). La griglia riusa una sola forma di tessera per comandi diversi (`natpf-ui.css:1005-1024`).
  Il foglio è a 560 px fissi (`natpf-ui.css:936`).

### G9 · Fine partita: buchi nella colonna destra e informazioni doppie · ENTRAMBI · media

- **Dove**: fine partita. Nella fiera ci sono altri pulsanti, ma la stessa composizione.
- **Prova**:
  - colonne occupate 59/39/8 % a 1280;
  - due vuoti di circa 470×190 e 470×160 px a destra (`annotata-1280x720-fine.jpg`);
  - a 1920×540 la colonna centrale è all'1 % e c'è un riquadro largo 1000 px per un solo «4»
    (`annotata-1920x540-fine.jpg`);
  - «1° posto nella classifica di oggi» due volte, «Livello Evento» due volte;
  - 11 bordi sinistri;
  - 3 uscite e un chip sulla stessa riga.
- **Causa**: la colonna destra contiene solo il punteggio e una riga di statistiche, che con pochi numeri resta corta.
  La griglia della card (`natpf-hud.css:744-790`, `natpf_end_card.js`) non adatta il numero delle colonne al numero
  dei dati (il caso «grid that does not fit the data» di `app-screens.md` §4.2).

### G10 · Guida: titolo della scheda più grande di quello della guida, tre scatole annidate · ENTRAMBI · media

- **Dove**: «Come si gioca».
- **Prova**:
  - «Impugna la racchetta» 35 px contro «Come si gioca» 31 px (a 1920: 48 contro 44);
  - 27 blocchi con 21 bordi sinistri;
  - figura di 305 px in un pannello di 505;
  - didascalie a 7,5 e 10 px, tagliate;
  - a 1920×540 i riquadri di testo scorrono dentro la scheda;
  - «‹ Indietro» vuol dire «passo precedente», mentre nelle pagine vuol dire «pagina precedente».
- **Causa**: regole di taglia indipendenti per il titolo della finestra e quello della scheda (`natpf-ui.css:1686-1687`
  e seguenti). Il foglio, la scheda e i blocchi hanno ognuno il suo fondo. Le didascalie sono dentro l'SVG (B84 n. 11).

### G11 · Pannello del telefono: l'unico pulsante esce dallo schermo a 1024×600, 1920×540 e 720×720 · ENTRAMBI · media

- **Dove**: pannello del telefono (Pausa → Telefono, telefono perso, «Gioca» con il telefono non pronto).
- **Prova**: il foglio scorre a 602/553, 602/490 e 836/686. «Torna al campo» è fuori dall'area a tutte e tre le
  misure (`foglio-1024x600.jpg`, `foglio-1920x540.jpg`, `foglio-720x720.jpg`). Nello stato iniziale non c'è un'azione
  piena. Le 5 pillole dei passi sono uguali e da 12,5 px.
- **Causa**:
  - foglio a 780 px fissi con il contenuto in px;
  - azioni in fondo al foglio, dentro la parte che scorre (`index.html:1058-1068`);
  - l'avviso di localhost (solo in sviluppo) aggiunge una fascia, ma il foglio scorre anche senza (a 720×720 servono
    150 px in più).

### G12 · Modalità e minigiochi: file di tre schede uguali, nessun punto focale · ONLINE · media

- **Dove**: «Con chi giochi?» e «Minigiochi».
- **Prova**:
  - alla sfocatura tre masse uguali, e la più vistosa è l'anello del fuoco (`sfocato-1280x720.jpg`);
  - 14 e 18 bordi sinistri;
  - 11 chip da 13 px nella modalità che ripetono le descrizioni;
  - 53 px vuoti nella prima scheda;
  - 520 px di riga tratteggiata vuota nel codice d'invito;
  - nessuna azione principale nella pagina;
  - a 720×720 la terza scheda è sotto il bordo.
- **Causa**: lo schema «tre tessere uguali con icona» (`index.html:437-462`, `natpf-ui.css:671-720`) è usato per
  scelte di peso diverso. La prima scelta (contro l'avversario) è la più frequente ma ha lo stesso peso delle altre
  (`flussi.md` F21).

### G13 · L'azione principale e l'uscita cambiano posto e forma a ogni schermata · ENTRAMBI · alta

- **Dove**: tutte (§4).
- **Prova**:
  - azione principale in 7 posizioni (73,33 · 85,93 · 34,65 · 65,83 · 89,91 · 84,88 · 67,73) e assente in 5
    schermate;
  - uscita in 6 posizioni e 7 forme (§3.2);
  - lo stesso «gioca un'altra partita» a 1920 misura 170×52 (Pronto), 337×99 (fine) e 420×97 (rivincita).
- **Causa**: manca uno schema comune (barra delle azioni sempre nello stesso posto, primario sempre in fondo a destra).
  Ogni finestra ha la sua barra (`lobby-bottom`, `sheet-actions`, `guide-foot`, `end-btns`, `rematch-btns`,
  `welcome-actions`). Con frecce, tastiera o telecomando (online sul divano a 2-3 m) l'occhio non sa dove cercare.

### G14 · Stesso aspetto, funzione diversa: segmenti come azioni, linguette come impostazioni · ENTRAMBI · media

- **Dove**: Opzioni, classifica, guida, pausa, risultato, telefono, modalità.
- **Prova** (§3.3):
  - «Schermo intero» e «Calibra lo schermo…» sono `seg-btn` ma eseguono un'azione;
  - le linguette della classifica sono lo stesso segmento delle opzioni;
  - `lobby-secondary` va a una pagina, chiude un foglio o invia un modulo;
  - le tessere della pausa fanno quattro cose diverse;
  - «Scansiona il QR» sembra un pulsante e non lo è.
- **Causa**: si riusa la forma che c'è (`seg-btn` ×75 nel markup) invece di un componente per ruolo (scelta, azione,
  navigazione, informazione).

### G15 · Striscia 1920×540 e quadrato 720×720: titoli e pulsanti fuori dall'area · ENTRAMBI · media

- **Dove**: pausa, telefono, guida, fine (striscia); barra in alto, modalità, minigiochi, Pronto, telefono (quadrato).
- **Prova**:
  - a 1920×540 il titolo della pausa esce sopra, «Torna al campo» sotto, la guida scorre dentro le schede e la fine
    partita lascia la colonna centrale all'1 %;
  - a 720×720 «Come si gioca» esce a destra della barra in alto (modalità e Pronto), le pagine scorrono (716/570,
    853/570, 617/529) e «Gioca ancora» cala a 137×40.

  Visto nelle misure e nei fogli `foglio-1920x540.jpg`, `foglio-720x720.jpg`.
- **Causa**:
  - i fogli in px hanno un'altezza minima più alta della striscia;
  - la barra in alto ha quattro gruppi su una riga senza regola per lo stretto (`natpf-ui.css:567-573`, 1037-1038);
  - la card di fine usa `min(1,04 cqh, 0,58 cqw)`, che sul quadrato e sulla striscia restringe tutto.

### G16 · Ledwall: pagine che crescono solo a metà, nella stessa schermata · FIERA · alta

- **Dove**: pagina della fiera e menu sul ledwall 2×2 e 3×2; vale anche per il generico aperto su schermi grandi.
- **Prova**:
  - pagina della fiera a 1920: nomi delle tessere a 48 px e titolo a 60 px, accanto a «Personaggi», «Altre
    impostazioni» e chip del telefono a 12-17 px; 14 taglie in 7 livelli;
  - menu della fiera nel 3×2: blocco di 1040 px, occupazione 14 % (`f-led3x2-menu.jpg`,
    `f-1920x1080-pagina-fiera.jpg`);
  - fine partita nel 2×2 con il 69 % delle scritte sotto 2,6 cqh.
- **Causa**: le regole in cqh della pagina della fiera coprono solo titolo, tessere e nota (`natpf-ui.css:2264-2296`);
  il resto viene dalle regole in px del generico. **Decisione dell'utente** (la fiera resta com'è finché non decide): il
  problema si segnala, non si tocca.

### G17 · La scena pesa più delle pagine del menu dove l'interfaccia è piccola · ENTRAMBI · media

- **Dove**: tutte le pagine del menu, di più a 1920 e sul ledwall.
- **Prova**:
  - in tutte le pagine del menu il terzo destro dello schermo è il più chiaro e il più movimentato: luminanza 47-65
    contro 29-37 a sinistra, deviazione 21-54;
  - alla sfocatura a 1920 il campo turchese è la massa più grande (`sfocato-1920x1080.jpg`);
  - il Pronto mette «Gioca» e il chip del telefono proprio nel terzo destro e in basso.
- **Causa**:
  - velo a gradiente orizzontale (`natpf-ui.css:561-563`) pensato per un menu con il testo a sinistra;
  - con il contenuto centrato e piccolo (G1) la scena resta la parte più grande dello schermo.

### G18 · Risultato del minigioco: unica pagina centrata, quattro pulsanti in quattro stili · ONLINE · bassa

- **Dove**: pagina del risultato.
- **Prova**:
  - occupazione 10 % (5 % a 1920);
  - «Riprova ›» al 34 %/65 % dello schermo, mentre nelle altre pagine l'azione è in basso a destra;
  - due pulsanti pieni (giallo e rosa) e quattro stili sulla stessa riga;
  - la barra in basso non ha «‹ Indietro».
- **Causa**: la pagina usa una sua composizione centrata (`natpf-ui.css:845-853`, `welcome-actions`) e mette tutte le
  uscite insieme.

### G19 · HUD: il tabellone, unica informazione fissa, è la scritta più piccola della scena · ENTRAMBI · bassa

- **Dove**: partita.
- **Prova**: cifre a 3,2 cqh, «1 GAME» a 1,7 cqh, «ENERGIA» a 1,7 cqh, uguali a ogni misura. La scritta del punto è
  circa 10 cqh e passa sopra la rete. L'interfaccia occupa il 2 % (`1280x720-partita.jpg`).
- **Causa**: tabellone piccolo per lasciare libero il campo (giusto), ma l'informazione secondaria («1 GAME», energia)
  è sotto la soglia di lettura. Nella composizione nulla collega il tabellone alla scritta del punto. Il carattere è
  Bahnschrift, che non c'è (B84).

## 6. Che cosa funziona e va tenuto

- **Pannello del telefono**: il QR è la cosa più vistosa, ed è la cosa giusta.
- **Fine partita**: «Vince Ada!» risponde subito. La card in `--eu` mantiene la composizione da 1024 a 1920.
- **Rivincita**: centrata, un solo pieno, cinque taglie; cresce con l'area (cqh) e si riordina da sola sul quadrato.
  È la prova che il gioco ha già il modo di scalare: va esteso, non inventato.
- **HUD**: occupa il 2 % e lascia il campo alla scena.
- **Pagine del menu**: titolo sempre a x 124, «‹ Indietro» sempre in basso a sinistra, «Gioca ›» sempre in basso a
  destra. È lo schema da portare a tutte le schermate.
- **Guida**: il disegno al centro e una sola azione piena («Avanti»).

## 7. Note per chi riprogetta (vincoli trovati, non soluzioni)

- **Unità**: le regole del progetto chiedono `cqw/cqh` e `@container natpf` (CLAUDE.md, `docs/PROJECT_MEMORY.md`).
  Fine partita e rivincita lo fanno già; le pagine del menu e i fogli no. Un ridisegno che resta in px ripete G1, G15 e
  G16.
- **Sette misure da provare**: 1024×600, 1280×720, 1920×1080, 2×2, 3×2, 1920×540, 720×720. Lo script
  `lavoro-gerarchia/gerarchia.mjs` le fa tutte in circa 8 minuti, e `analizza.py` dà le stesse righe di questo documento:
  si può usare come controllo prima e dopo.
- **Ogni schermata ha una domanda** (§1, colonna «Domanda»): la cosa più grande deve rispondere. Oggi non risponde in
  modalità, Pronto, opzioni, minigiochi e pausa.
- **Un telaio solo**: barra in alto, contenuto e barra in basso sullo stesso bordo sinistro e destro (G3); titolo in
  un posto fisso (G4); azioni sempre nella stessa barra in basso, il primario a destra (G13).
- **Un catalogo di componenti per ruolo** (G2, G14): un'azione principale, un'azione secondaria, un'uscita, una
  tessera di scelta, un segmento di valore, una linguetta, un foglio con una regola di misura.
- **La scena**: il velo segue dove sta il testo (G6, G17).
- **Fiera**: per decisione dell'utente resta com'è. Problemi che valgono anche lì: G1, G2, G3, G4, G5, G6, G8, G9,
  G10, G11, G13, G14, G15, G17, G19; solo della fiera: G16.
