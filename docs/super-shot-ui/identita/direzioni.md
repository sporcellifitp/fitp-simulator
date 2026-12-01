# Le dieci direzioni · schede di progetto (art bible breve)

Valgono per tutte: brief (`brief.md`), audit (`audit.md`), sintesi e matrice (`sintesi.md`), regole tecniche in
`natpf-tennis/prototipi/super-shot-identita/LEGGIMI.md`. Misure in px della TV 1920 × 1080. Ogni direzione deve sembrare un
prodotto a sé: logo, fondo, composizione, carattere, icone e movimento propri. Il lime (#C8F031 o simile) è il colore
d'azione salvato dall'utente: si usa per GIOCA dove non è indicato altro. Testi in italiano, brevi, solo le voci fisse.

## A · Diretta (costruita: `d/a.js`)
La grafica di una diretta di tennis. Fondo chiaro da studio (#EDF0F4), barre blu notte (#0E1A3A) tagliate in diagonale,
GIOCA lime, linguette blu campo (#1F5BD6). Sofia Sans Extra Condensed nero corsivo + Sofia Sans. Logo a tabellone a due
righe con il pallino del servizio. Personaggio grande in campo, nome in sovrimpressione, tabellino dell'ultima partita.

## B · Pianta
- **Idea.** Il campo visto dall'alto è la griglia del menu: le voci stanno nei rettangoli del campo (pattern 6).
- **Scena.** Campo 3D vero visto da una camera alta e quasi a piombo (inclinazione 65-75°, fov stretto 18-24 così la
  prospettiva è leggera), campo intero o quasi a tutto schermo con il lato lungo in orizzontale (camera ruotata: il campo
  corre da sinistra a destra). Superficie verde acqua #14806C, fuori #0F5E52, righe bianche, rete scura. Due personaggi
  piccoli, materiale `toon`, uno per metà campo (pronto e palleggio). Quando una voce prende il fuoco, il proprio personaggio
  corre nel rettangolo della voce (`sc.sposta`).
- **Menu.** Voci come etichette piatte posate nei rettangoli del campo, calcolati con `sc.proietta`: nella metà sinistra il
  fondo campo intero = GIOCA (enorme, lime pieno), i due riquadri del servizio = IN DUE QUI e SFIDA UN AMICO; nella metà
  destra i due riquadri del servizio = ALLENAMENTO e MINIGIOCHI, il fondo campo diviso in SPOGLIATOIO e CLASSIFICHE; nei
  corridoi del doppio in alto e in basso: logo, stato del telefono, OPZIONI. Etichette bianche con testo verde scuro, fuoco
  = riempimento lime + bordo spesso.
- **Logo.** Monogramma: il rettangolo del campo in pianta con la rete al centro, una S per metà campo; sotto «SUPER SHOT».
- **Caratteri.** Bricolage Grotesque (larghezza stretta 75-80, peso 800) per voci e logo; Instrument Sans per etichette.
- **Colore.** Verde acqua del campo, bianco delle righe, lime per GIOCA, un corallo #FF6A4A solo per il pallino del fuoco.
- **Icone.** `linea`, tratto 3, punte arrotondate, bianche.
- **Movimento.** Le righe del campo si disegnano all'avvio (una volta), le etichette appaiono dentro i riquadri; il
  personaggio si sposta dove punti. Cursore: pallina vista dall'alto con la sua ombra.
- **Riferimenti.** pin-A050, pin-A053, pin-A056, I01 (Thwack), A03.

## C · Blocchi
- **Idea.** L'immediatezza di Brawl Stars, da grandi: blocchi di colore pieno con un compito ciascuno e icone grandi
  (pattern 3). Correggere a monte il cartoon di C: angoli 8-10 px, niente contorni neri, niente oggetti giganti decorativi,
  movimenti secchi.
- **Colore per compito (quattro, non di più).** Lime #C6F02E = GIOCA; blu #2F5BFF = giocare con altri (IN DUE QUI, SFIDA UN
  AMICO); corallo #FF5A36 = migliorare (ALLENAMENTO, MINIGIOCHI); inchiostro #15161C = il tuo (SPOGLIATOIO, CLASSIFICHE,
  OPZIONI). Fondo chiaro freddo #F2F4F7.
- **Menu.** A sinistra un blocco GIOCA enorme (circa 760 × 420) con l'icona della pallina `duo` grande e la scritta; sotto
  due blocchi blu; a destra del blocco GIOCA una colonna di blocchi più piccoli (corallo e inchiostro). Ogni blocco ha il
  «labbro» sotto (bordo inferiore 10 px di una tinta più scura) e una lieve inclinazione comune (skew -6°) per la
  velocità. Fuoco: il blocco sale di 8 px e il labbro cresce.
- **Scena.** Personaggio grande a destra con materiale `toon`, in posa `eroe`, davanti a una grande lastra inclinata del
  suo colore (forma CSS dietro il canvas). Niente campo: fondo chiaro. Ombra morbida.
- **Logo.** «SUPER SHOT» in Kanit 900 corsivo su due righe, dentro un parallelogramma lime con il labbro blu notte.
- **Caratteri.** Kanit 800-900 corsivo (voci) + Figtree 600-800 (etichette).
- **Icone.** `duo`, grandi (96-120 px) bianche con dettaglio nel colore del blocco più scuro.
- **Movimento.** I blocchi entrano con un taglio rapido (clip-path) da sinistra in sequenza; niente molle.
- **Riferimenti.** g23 (eFootball), g37 (Brawl Stars), pin-A229, Arcade pop (B84).

## D · Terra
- **Idea.** La terra rossa d'estate, l'Italia detta piano. Un campo in terra battuta al sole, ombre nette, menu disegnato
  come le righe di gesso.
- **Colore.** Terra #D4683B, terra scura #A94C26, gesso #F6F2EA, oltremare #1C3C9C (testo e fondo dei pannelli), lime
  #D6F03A per la pallina e GIOCA; il tricolore solo come filetto di 6 px nel logo.
- **Scena.** `ambiente: 'campo'` con superficie terra (grana), fuori terra più scura, righe gesso; `luci: 'sole'` con
  `ombre: true`; qualche pino stilizzato (coni e cilindri verdi scuri) e un muro bianco basso sul fondo con `extra`. Due
  personaggi: uno grande in primo piano a destra (eroe), uno lontano sul fondo (palleggio). Cielo azzurro chiaro (fondo CSS
  sfumato solo dove serve, niente gradienti decorativi).
- **Menu.** A sinistra un pannello oltremare pieno (circa 760 px di larghezza, a tutta altezza o quasi) con le voci come
  rettangoli di gesso: righe bianche di 6 px, testo bianco; GIOCA è un rettangolo pieno lime con testo oltremare. Fuoco:
  il rettangolo di gesso si riempie di bianco e il testo diventa oltremare.
- **Logo.** «SUPER SHOT» in Antonio 700 dentro il contorno di un campo in gesso, con il filetto tricolore sotto.
- **Caratteri.** Antonio 600-700 (voci) + Manrope 500-800 (etichette).
- **Icone.** `linea`, tratto 3, punte squadrate, gesso.
- **Movimento.** Le righe di gesso si tracciano come un segnalinee (stroke-dashoffset o clip-path); il sole muove appena le
  ombre (deriva lenta della camera).
- **Riferimenti.** A01, D40, pin-A072.

## E · Manifesto
- **Idea.** Il manifesto sportivo: la scritta SUPER SHOT gigante e tagliata dietro i personaggi (pattern 8).
- **Colore.** Blu cobalto #2233D6 (fondo), lime #C9F23A (seconda tinta), bianco #FFFFFF, inchiostro #0B0D1A per i testi su
  lime.
- **Composizione.** Fondo cobalto pieno con «SUPER» e «SHOT» in League Gothic alti circa 560 px ciascuno, bianchi e lime,
  tagliati dai bordi (dietro il canvas). Davanti due personaggi (Fulmine in `eroe` e Aura in `pronto`), materiale `vero`,
  grandi, sovrapposti alle lettere. Il menu è un elenco tipografico a sinistra in basso, in bianco su cobalto, molto grande:
  GIOCA in una fascia lime piena; le altre voci come righe con un filetto sotto. Fuoco: fascia bianca piena dietro la voce.
- **Logo.** Logotipo impilato SUPER / SHOT in League Gothic, interlinea strettissima, «SHOT» in lime; versione orizzontale
  per gli spazi piccoli.
- **Caratteri.** League Gothic (voci, logo) + Hanken Grotesk 500-800 (etichette, numeri).
- **Icone.** Nessuna icona nelle voci (il manifesto è tipografico); icone `linea` solo per OPZIONI e telefono.
- **Movimento.** All'avvio le due parole scorrono di qualche decina di px in senso opposto e si fermano; poi tutto fermo.
- **Riferimenti.** pin-B016, pin-B024, D35, pin-B001, A13.

## F · Hub
- **Idea.** Un hub da gioco vero con un riquadro dominante (pattern 11), senza diventare un'app.
- **Colore.** Indaco profondo #17123F (fondo, con le righe di un campo appena visibili come trama), riquadri: principale
  con il personaggio e bordo lime; IN DUE QUI ciano #1FC7E8, SFIDA UN AMICO rosa corallo #FF4F7B, gli altri bianco su indaco
  chiaro #2A2366.
- **Composizione.** In alto il logo a sinistra e una barra di schede (GIOCA attiva, ALLENAMENTO, MINIGIOCHI, SPOGLIATOIO,
  CLASSIFICHE) e OPZIONI a destra. Sotto un mosaico: riquadro principale grande (circa 1040 × 640) trasparente al centro in
  cui si vede il personaggio 3D in piedi (il canvas è dietro), con «GIOCA · Contro il computer» in basso; a destra due
  riquadri medi pieni (IN DUE QUI, SFIDA UN AMICO) con icona `duo` grande; sotto una fila di riquadri piccoli (Hai un
  codice? Entra nella sfida; Record di oggi 121 km/h). Fuoco: riquadro che si alza con un bordo bianco di 6 px.
- **Scena.** `ambiente: 'studio'` scuro indaco, personaggio inquadrato nel riquadro principale (camera calcolata), luce da
  studio più una luce di taglio lime leggera.
- **Logo.** Sigla «SS» corsiva con tagli obliqui dentro uno scudo esagonale + «SUPER SHOT» in piccolo.
- **Caratteri.** Saira Condensed 700-800 corsivo (voci, sigla) + Saira 500-600 (etichette).
- **Icone.** `duo` per i riquadri, `linea` per le schede.
- **Movimento.** Il mosaico si compone con tagli rapidi; cambiando scheda il riquadro principale scorre.
- **Riferimenti.** g01 (TopSpin 2K25), g23-g25 (eFootball), g40 (NBA 2K25).

## G · Campetto
- **Idea.** Il campo da strada dipinto, di giorno: Street Arena senza notte e senza neon.
- **Colore.** Campo blu vernice #2F6BFF con zone dipinte arancio #FF7A2F e verde #27B36A, rete metallica grigia chiara,
  cielo #BFE3FF, palazzi a blocchi pastello; nastro bianco #FFFFFF, inchiostro #111111, lime #C8F031 per GIOCA.
- **Scena.** `ambiente: 'campo'` con colori da vernice; `extra` con rete metallica (piani con trama a rombi da canvas, alta
  3 m, solo sul fondo e su un lato), palazzi a parallelepipedi pastello lontani, un canestro o una panchina semplice.
  Personaggi: Skater (eroe) in primo piano e Gamer (palleggio) dietro. Sole pieno, ombre vere.
- **Menu.** Voci come strisce di nastro adesivo inclinate (rotazioni diverse tra -4° e 3°), bianche con testo nero, i capi
  tagliati a zig-zag (clip-path); GIOCA è un nastro lime largo. Una colonna sulla sinistra, leggermente storta. Fuoco: il
  nastro si raddrizza e diventa più grande.
- **Logo.** «SUPER SHOT» in Big Shoulders Stencil Display su un nastro lime inclinato con i capi strappati.
- **Caratteri.** Big Shoulders Display 800-900 (voci) + Big Shoulders Stencil Display (logo, numeri) + Work Sans 500-700
  (etichette).
- **Icone.** `pieno`, nere, dentro un quadrato bianco tipo adesivo.
- **Movimento.** I nastri si attaccano uno dopo l'altro (clip-path da un lato); niente graffiti animati.
- **Riferimenti.** g33-g36 (Roller Champions), pin-B005, pin-B011, D29.

## H · Segnali
- **Idea.** Un sistema di pittogrammi sportivi, come la segnaletica di un grande evento: pulito, ordinato, riconoscibile.
- **Colore.** Bianco #FFFFFF e grigio chiaro #F1F3F6; quattro colori di funzione: lime #C6EE2C (GIOCA, pittogramma nero),
  blu #0057D9 (IN DUE QUI, SFIDA UN AMICO), arancio #FF6B1A (ALLENAMENTO, MINIGIOCHI), nero #111418 (SPOGLIATOIO,
  CLASSIFICHE, OPZIONI).
- **Composizione.** Griglia rigorosa a sinistra: un segnale grande per GIOCA (quadrato di circa 380 px con il pittogramma
  della pallina), poi segnali quadrati da circa 180 px con il pittogramma `pieno` e l'etichetta accanto, come i cartelli
  con la freccia. A destra un grande pannello bianco con un pittogramma gigante grigio chiaro di un giocatore al servizio
  (SVG) come parete, e davanti il personaggio 3D (materiale `vero`, ombra morbida) in piedi.
- **Logo.** Quadrato nero con il pittogramma di un giocatore che colpisce (testa tonda, corpo a tratti spessi, racchetta,
  pallina lime) + «SUPER SHOT» in Overpass 900.
- **Caratteri.** Overpass 800-900 (voci, logo) + Overpass Mono (numeri ed etichette piccole).
- **Icone.** `pieno` (sono il cuore della direzione), dentro quadrati colorati con angoli di 6 px.
- **Movimento.** I segnali compaiono con un taglio netto in ordine di lettura; nessun altro movimento.
- **Riferimenti.** pin-B113, pin-B039, g23.

## I · Studio
- **Idea.** Il colore del personaggio riempie la scena (pattern 10): la vetrina del tuo personaggio.
- **Colore.** Lo studio prende il colore del personaggio: Aura arancio #FF7A1F, Fulmine ciano #14B3E6, Lavanda viola
  #8E5CF0, Treccine giallo zafferano #F2B416 (per gli altri si sceglie a vista). Interfaccia neutra: bianco #FFFFFF e nero
  #0E0E10; GIOCA nero con testo lime.
- **Composizione.** `ambiente: 'studio'` con pavimento e sfondo dello stesso colore, un disco più chiaro sul pavimento sotto
  il personaggio. Personaggio enorme (circa 900 px) a sinistra del centro, il suo nome gigante tono su tono dietro (testo
  CSS dietro il canvas). Frecce ‹ › grandi ai lati del nome per cambiare personaggio (`sc.cambia` e cambio di colore con una
  transizione di 400 ms). A destra una pila di pulsanti rettangolari: GIOCA nero enorme, poi le voci bianche con testo nero.
- **Logo.** Simbolo: una pallina la cui cucitura disegna una S + «SUPER SHOT» in Gabarito 900.
- **Caratteri.** Gabarito 800-900 + Onest 500-700.
- **Icone.** `linea`, tratto 3,5, nere.
- **Movimento.** Il cambio di personaggio fa scorrere il colore da un lato all'altro (clip-path) e il personaggio nuovo
  entra con un passo; il personaggio segue appena il puntatore con la testa (`guarda: true`).
- **Riferimenti.** pin-A178, g37, g42, D16.

## J · Stadio
- **Idea.** Il menu sta dentro uno stadio luminoso in una giornata di torneo; il menu è una striscia da console in basso.
- **Colore.** Cielo #9FD3FF → #E8F5FF, campo blu #2B6CD4 con fuori verde #2F9E5B, tribune a blocchi colorati (rosso
  #E5484D, giallo #F5C518, bianco, blu), striscia del menu bianca #FFFFFF con testo #10131A, GIOCA lime.
- **Scena.** `ambiente: 'campo'` + `extra` con tribune a gradoni (box), teloni colorati, due torri di luce spente, bandiere
  semplici; `luci: 'sole'`, `ombre: true`. Due personaggi che si scaldano (palleggio, pronto). Camera a mezza altezza che
  gira lentamente (deriva ampia). Alla voce a fuoco la camera cambia inquadratura (`sc.camera`): GIOCA il campo intero,
  ALLENAMENTO vicino al personaggio in palleggio, SPOGLIATOIO primo piano del personaggio, CLASSIFICHE le tribune.
- **Menu.** Striscia bianca a tutta larghezza in basso (altezza circa 220 px): voci affiancate con icona `linea` sopra
  l'etichetta; GIOCA più larga e lime. In alto a sinistra il logo, in alto a destra stato del telefono e OPZIONI.
- **Logo.** Emblema rotondo da torneo: cerchio con «SUPER SHOT» sull'arco, pallina al centro, due stelle; versione piatta.
- **Caratteri.** Khand 600-700 (voci, logo) + Figtree 500-700.
- **Icone.** `linea`, tratto 3, punte arrotondate.
- **Movimento.** La camera si sposta morbida a ogni voce; la striscia entra dal basso una volta.
- **Riferimenti.** g01, A01, A08, g43.
