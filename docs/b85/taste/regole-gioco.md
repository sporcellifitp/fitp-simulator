# Regole TasteSkill per il nostro gioco · lista di controllo

Tradotte da TasteSkill 2.1.5 (`app-screens.md`, `critique.md`, `tells.md`, `layout.md`, `type.md`, `colour.md`) e 2.5.1
(`system.md`, `motion.md`, `gate.md`, `perf.md`, `copy.md`), adattate a menu, pannelli e HUD sopra una scena 3D, a schermi
da 1-4 m e al telefono come controller. **A** = chi analizza, **P** = chi progetta. Tra parentesi l'id del controllo
automatico che lo misura (`controlli.md`), quando c'è.

## 1. Il metodo, prima di disegnare (P, e A lo verifica)

1. **Inventario dei dati e dei compiti** (8-12 righe per schermata): gli oggetti (partita, giocatori, telefono, campo,
   personaggio, livello, punteggio) con i valori veri; chi apre la schermata, da dove (divano a 2-3 m, stand a 2-4 m, PC
   a 60 cm) e con che cosa in mano (telefono, telecomando, mouse); che cosa fa subito dopo; le cose solo nostre.
2. **La schermata risponde prima alla sua domanda.** Scrivila in una riga. Esempi: menu «Come comincio a giocare?»;
   Pronto «Posso partire? Cosa manca?»; telefono «Il mio telefono è pronto?»; HUD «Chi serve e come va?»; fine partita
   «Chi ha vinto e cosa faccio adesso?». **La cosa più grande risponde alla domanda**; la cifra più grande è la risposta.
3. **Un ritrovato per schermata**: il fatto che conta adesso, dove si legge per primo, accanto all'azione che provoca
   («Telefono non collegato · inquadra il QR»). Una volta sola, non in due posti.
4. **Il compito più frequente a un clic** (o un tasto, o un gesto). Nominalo e conta i passi dall'apertura alla prima
   palla. Ogni passo in più va giustificato.
5. **Ogni blocco risponde a una domanda che viene dopo.** Un blocco senza domanda si toglie o va in «Altre impostazioni».
6. **La prova accanto alla risposta**: lo stato del telefono con il motivo e il rimedio, non solo un colore.
7. **Dare un volto al prodotto**: un tratto preso dal prodotto (il campo turchese, il telefono-racchetta, i personaggi),
   scritto nelle note e visibile nella prima schermata. **Un elemento che ha solo questo prodotto** (per esempio la
   presa vera disegnata, l'anteprima del campo scelto, il volto del rivale): scrivi dove appare.
8. **Parole del mestiere, una parola per una cosa.** «Al servizio», «Vantaggio», «Telefono in mano», non «Stato»,
   «Elementi», «Impostazioni varie». Lo stesso livello ha lo stesso nome in tutte le schermate. Nessuna parola della fiera
   nell'edizione online (Ledwall, Puntatore grande, Evento, Prossimo giocatore) e viceversa.
9. **Stati onesti.** Ogni blocco ha vuoto, zero, caricamento ed errore. Lo zero si scrive «0», il mancante «—». L'errore
   sta nel blocco che fallisce: una frase su cosa è successo e cosa fare, un pulsante «Riprova». Il rosso solo per un
   errore vero; uno stato normale (telefono non ancora collegato prima della partita) è neutro.
10. **Densità**: passo delle righe, margini e taglia si muovono insieme. Mai rimpicciolire il testo tenendo i margini.
    Spazio messo apposta = calma; spazio avanzato (griglia che non torna, colonna vuota) = non finito.

## 2. Critica in giri (A)

Si giudicano **le schermate, non il codice**: se un problema si vede, è vero. Al massimo 3 giri: critica → si sistemano
i 3 problemi peggiori → controlli di nuovo → critica. Ogni schermata a 1280×720, 1024×600 e 1920×1080 (più il telefono
360-430 px per la pagina della racchetta).

Domande (un passaggio alla volta):
1. **Un secondo, poi cinque.** Cosa si vede per primo? Uno sconosciuto sa cos'è e cosa fare?
2. **Strizza gli occhi.** Restano 2-3 masse con differenze nette, o tante masse medie uguali?
3. **Copri il marchio.** Potrebbe essere di un altro gioco sportivo? Se sì, manca il volto.
4. **La domanda.** La cosa più grande risponde alla domanda della schermata? Si legge per prima?
5. **Bordi.** Quante x diverse di partenza per i testi? Due o tre, non sei.
6. **Spazio.** Ogni vuoto è una pausa (qualcosa lo chiude) o un buco?
7. **Testo.** Salto netto tra testo e titolo (×3 o più)? Più di 5-6 taglie? Parole tagliate con «…»?
8. **Colore.** Dov'è l'accento? Su una sola azione piena per vista? Il colore dice «buono/cattivo», non decora?
9. **Uguale.** Lo stesso schema ripetuto (file di schede uguali con icona)?
10. **Stati e fuoco.** Con le frecce: si vede sempre dove si è? Il fuoco è diverso da «scelto»?
11. **Collisioni.** Niente sopra titoli e pulsanti, niente che esce dallo schermo, niente sotto un velo a metà.
12. **I conti tornano?** Punteggi, record, medaglie, km/h: lo stesso fatto ha lo stesso valore ovunque.

Formato da scrivere a ogni giro:
```
GIRO n · schermata · misura
Visto in un secondo: …
Domanda della schermata: … · Risponde la cosa più grande? sì/no
Compito più frequente: … · passi: n
Volto / elemento solo nostro: … (dove)
Tre problemi (il più visibile prima), con la schermata e la correzione:
1. … 2. … 3. …
```
Si scrive come a un collega: «il chip del telefono a 1920 è la scritta più grande della barra in basso», mai «potrebbe
essere più curato».

## 3. Tells da non riprodurre (P) · da cercare (A)

| Tell | Al posto | Controllo |
|---|---|---|
| Vetro sfocato (`backdrop-filter`) sopra la scena viva | Pannello opaco (≥ 0,94) un passo di tono sopra il fondo | `glass` |
| Aloni colorati sui pulsanti, ombre grandi su ciò che sta fermo | Pieno piatto; ombra corta solo su ciò che galleggia (finestre) | `button-fx`, `shadow`, `heavy-shadow` |
| Gradienti decorativi (raggiera, giallo-verde, medaglie metalliche) | Colore piatto; un velo neutro solo dove serve leggere sopra la scena | `gradient` |
| Etichette minuscole maiuscole spaziate (CAMPO, PERSONAGGIO, kicker) | Frase normale a una taglia leggibile, o nel titolo | `micro-label` |
| Fila di schede uguali con icona in un quadratino colorato | Composizione che segue la domanda; icona semplice o niente | `icon-cards`, `icon-chips` |
| Emoji o simboli di testo come icone (📱, ❚❚) | Un solo set di icone a tratto, 14-20 px nei pannelli | `emoji` |
| Due pulsanti pieni in concorrenza, tre stili di pulsante su una vista | Uno pieno (l'azione), uno a contorno, il terzo come testo | `button-styles` |
| Nove taglie quasi uguali (13, 14, 15, 16, 17) | Una scala di 5-6 taglie lontane | `size-count` |
| Un raggio medio per tutto, raggi diversi per pannelli simili | Una scala di raggi decisa una volta, annidati a scendere | `radius-mix` |
| Rosso per uno stato normale | Neutro con icona e testo; rosso solo per l'errore | critica |
| Testo grigio tenue per tutto | Testo nell'inchiostro pieno; il grigio per le note | `grey-body`, `contrast` |
| Avvisi doppi (nota + chip che dicono la stessa cosa) | Un fatto, un posto | critica |

Togliere un tell lascia un vuoto: si riempie con la cosa del prodotto (più grande, più vera), non con un altro ornamento.

## 4. Soglie misurabili

| Regola | TasteSkill | Nostra soglia (schermi a 1-4 m) | Controllo |
|---|---|---|---|
| Contrasto del testo | 4,5:1; testo grande 3:1; sotto 2,6 bocciato | 4,5:1 per tutto ciò che si legge, **anche sopra la scena** nel decimo peggiore; 3:1 solo per titoli ≥ 5 cqh | `contrast`, `text-contrast` |
| Taglia minima | pagine 13 px; schermate d'uso 11 px | Nulla da leggere sotto **2,6 cqh** (19 px a 720p, 28 px a 1080p); testo corrente 3,4-3,8 cqh; pagina del telefono 16 px, minimo 13 px | `tiny-text`, `small-text`, sonda |
| Bersagli | 44 px; sotto 32×24 con un vicino a meno di 8 px bocciato | Telefono: 44 px, 48 px per l'azione principale. Schermo: ogni comando ≥ 6 cqh d'altezza | `tap-size` |
| Fuoco | Anello di 2 px, 3:1 sul fondo, subito (niente dissolvenza), mai sotto un altro strato | Anello di un colore riservato al fuoco, staccato, 3:1 sul fondo e sul pulsante; **diverso da «scelto»**; il fuoco resta dentro la finestra aperta | `focus-visible`, `focus-hidden`, `focus-ring` |
| Un sistema di pulsanti | Una coppia, una forma, un pieno per vista, stessa altezza in una riga | Uguale | `button-styles`, `button-shape` |
| Raggi | ≤ 3 raggi di pannello | Uguale | `radius-mix` |
| Titoli | Un h1 per schermata, h1 > h2 > h3, una taglia per livello, ≤ 2 righe | Un titolo per schermata con il ruolo di h1; ≤ 2 righe a ogni misura | `no-title`, `heading-scale`, `headline-lines` |
| Scala dei tipi | 4-9 taglie per schermata (mediana 6) | ≤ 6 taglie per schermata | `size-count` |
| Colore | Accento ≤ 5 % dello schermo; schermate d'uso ~3 %, avviso oltre 12 % | Nei menu ≤ 12 % di pixel saturi esclusa la scena | `colour-sprawl` (solo menu) |
| Testo tagliato | Niente «…» né parole fuori dal riquadro | Uguale, a ogni misura e in tutte e due le lingue | `cut-text`, `edge-text` |
| Cifre | Cifre tabellari dove cambiano | Punteggio, tempi e km/h in cifre tabellari | `tabular` |
| Movimento | 150 ms entrata, 120 uscita, 90 pressione; solo trasformazione e opacità; niente rimbalzi; movimento ridotto rispettato | Uguale; nei menu sopra la scena, niente entrate | revisione |
| Caratteri | ≤ 2 famiglie, tutte caricate | Barlow e Barlow Condensed locali; nessuna famiglia chiesta e non caricata (oggi Bahnschrift) | `font-load`, `font-fallback`, `font-count` |
| Peso | JS ≤ 900 KiB; trasferimento ≤ 3000 KiB; richieste ≤ 110; nessuna richiesta rotta | Nessuna richiesta rotta; niente media caricati se non servono; per JS e trasferimento si guarda la differenza tra versioni | `perf.mjs` |
