# Tabella che sostituisce le righe dedotte del §3.2 della diagnosi

B85 · extra-1 · 25/11/2026. Gioco vivo, edizione generica (vite sulla porta 3900 senza `NATPF_EDIZIONE`), Chromium con
grafica software, computer 1280×720, telefono simulato 390×844 (pagina vera del telefono, movimenti finti). Script in
`aggiunte/percorsi/script/` (partiti da una copia di `tools/e2e/natpf-flusso-tocchi.mjs`, `natpf-flusso-tocchi.copia.mjs`).
Registri `tocchi-*.log`, dati per stato `stati-*.json`, fogli `foglio-*.jpg`, schermate `shots/<percorso>/`.
Le tabelle complete stato per stato sono in `tabelle-per-stato.md`.

**Come leggere.** «Stati» = schermate del computer dal menu alla partita, come nel §3.2 (l'intro a parte). Sigle della colonna «Mossa dopo»: **C** = clic o tasto sul computer, **T** = tocco sul telefono,
**[G]** = si gioca con i gesti (nessun tocco), **[W]** = davanti alla webcam. «Spostamenti» = quante volte chi gioca deve
passare dal computer (mouse a 60 cm) al campo (telefono in mano a 1,5-3 m) o viceversa. Lo deduco dall'azione richiesta:
un clic vuole la persona al mouse, un colpo la vuole in campo (il gioco stesso chiede 1,5-2 m, `natpf_tutorial.js:38`).
I secondi sono quelli dello script: una persona ci mette di più a leggere e a camminare. Sono invece veri i tempi che
impone il gioco (scambi di prova circa 18-22 s, conto alla rovescia circa 3,3 s, minigioco 60 s).

## A. Le righe nuove

| Percorso | Azioni (computer · telefono) | Dispositivi | Decisioni | Stati | Tempo | Mossa dopo, in ordine | Spostamenti computer ↔ campo | Visto o dedotto |
|---|---|---|---|---|---|---|---|---|
| (a) prima volta, telefono (rifatto per confronto) | **9** (5 · 4) | 2 | 2 + Pronto | 9 dal menu alla partita (+ intro) | 39,6 s dal menu alla prima palla; di questi circa 22 s di scambi di prova e 3,3 s di conto | C C C C → T T T T → [G] → C → [G] | **3** (campo per gli scambi, computer per «Gioca», di nuovo campo) | visto: `tocchi-a-base.log`, `foglio-a-base.jpg` |
| (b1) webcam, permesso dato | **5** (5 · 0); **4** se la webcam vede subito la mano o un movimento (la pagina va avanti da sola) | 1 + webcam | 2 + Pronto | **6**: menu, modalità, racchetta, «Accendi la webcam», Pronto, partita | «Gioca» → al servizio **5,2 s**: niente tutorial, niente scambi di prova, niente conto | C C C (C) C → [W] | 1 (dopo «Gioca», a 1-4 m dalla webcam) | visto con la webcam finta di Chromium: `tocchi-webcam.log`, `tocchi-webcam-tempi.log`. Primo giro: la pagina è andata avanti da sola (movimento dell'immagine finta); secondo giro: no, serve «Alla partita ›» |
| (b1) webcam, permesso negato | 4 (4 · 0), poi nessuna strada verso la partita | 1 | — | 4 | — | C C C C → fermo | 0 | visto (rifiuto simulato nella pagina: `getUserMedia` → `NotAllowedError`): `tocchi-webcam-negata.log`. Motivo e rimedio scritti, «Alla partita ›» spento, uscita solo verso il telefono |
| (c) chi torna: computer ricaricato, pagina del telefono aperta | **11** (5 · 6) | 2 | come (a) | 9 + intro breve (e il telefono vecchio fermo su «Connessione persa») | 41,8 s dal menu | C (ricarica) C (intro breve) C C C → T T T T → [G] → T T («Salta» il nome, «Sono pronto») → [G] | 1 (partenza dal telefono) | visto: `tocchi-torna-ricarica.log`. Il telefono vecchio dice «Connessione persa… inquadra di nuovo il QR»: si rifà QR, tutorial e scambi |
| (c) chi torna: sessione del browser nuova, stesso localStorage | **10** (6 · 4) | 2 | come (a) | 9 + intro intera | 41,0 s dal menu | C (apre) C (intro intera) C C C → T T T T → [G] → C → [G] | 3 | visto: `tocchi-torna-sessione-nuova.log`, `localStorage-dopo-tre-partite.json` (7 chiavi, nessuna accorcia il percorso) |
| (c') «Gioca ancora» (partita vinta), telefono collegato | **2** (2 · 0) | 1 (+ telefono per giocare) | 1 (livello, già segnato) | 5: fine, «Chi gioca?», scambi di prova, conto, partita | **23,9 s** dal clic alla prima palla | C C → [G] scambi → [G] | **2** (campo → computer → campo) | visto: `tocchi-rigioca.log`, `foglio-rigioca.jpg` |
| (c') «Rivincita» (partita persa), telefono collegato | **2** (2 · 0) | 1 | 1 | 5 | **24,0 s** | C C → [G] → [G] | **2** | visto: come sopra |
| (g1) Allenamento fino al ritorno al menu | fino al primo esercizio **6** (2 · 4); fino al menu **13** (2 · 11), di cui 9 «Avanti ›» | 2 | 1 (racchetta) | 4 + 11 esercizi + menu | 153,7 s dal menu al menu, con «Avanti ›» dopo 15 s su 9 esercizi su 11 | C C → T T T T → [G] + T×9 → C | 1, poi il ritorno al computer per qualsiasi cosa dopo | visto: `tocchi-allenamento.log`. Il telefono simulato fa dritto e rovescio, non lancio, mira, volée né colpi speciali: i 9 salti dipendono dal simulatore, non da una persona |
| (g2) minigioco (Target Rush) fino al Risultato e a «Riprova» | fino alla prima palla **9** (5 · 4), **8** come Ospite; «Riprova»: **1** clic | 2 | 3 (minigioco, nome o Ospite, racchetta) | 8 fino alla prima palla + Risultato | 37,4 s dal menu alla prima palla; minigioco 63 s; «Riprova» → prima palla **4,1 s**, senza scambi di prova | C C C C C → T T T T → [G] scambi → [G] 60 s → C → [G] | 1, poi 2 per ogni «Riprova» | visto: `tocchi-minigioco.log`, `foglio-minigioco.jpg` |
| (a) con la mano sinistra scelta sul telefono | **10** (4 · 6) senza intro: **2 tocchi in più** di (a) | 2 | 2 + Pronto | 9 | 42,6 s dal menu | C C C → T T (Sinistra, Sinistra) T T T T → [G] → C → [G] | 3 | visto: `tocchi-mancino.log`. Dopo una ricarica: 0 tocchi (la mano resta). Dopo «Nuovo giocatore»: torna destro subito (`tocchi-mancino-nuovo-giocatore.log`) |
| link del gioco aperto prima sul telefono | **7** tocchi (0 · 7), nessuna palla | 1 | — | 7 | si ferma | T T («tocco sull'intro» che apre «Allenamento») T («Avanti ›») T T (link, seconda scheda) T («Attiva i sensori») T (torna alla scheda del gioco) | — (tutto sul telefono) | visto fino alla scheda del gioco in campo con il tutorial di 11 schede: `tocchi-link-sul-telefono.log`, `foglio-link-sul-telefono.jpg`. Che una scheda in secondo piano si fermi su un telefono vero è dedotto |

**Come cambiano le righe di oggi del §3.2.** (c) era «9, come (a), dedotto»: è **10-11**, visto, e non si accorcia nulla.
(c') era «2 clic, circa 23 s, scambi dedotti»: **visto 2 clic e 23,9-24,0 s**, con gli scambi di prova rifatti a ogni
rivincita e 2 spostamenti. (b1) era «6, dedotto»: **5 azioni (4 se la webcam vede la mano), 6 stati, 5,2 s da «Gioca»
al servizio**, il percorso più corto del gioco. (g1) era «3 computer + 3-4 telefono»: **2 + 4 fino al primo esercizio**,
11 esercizi, e alla fine il menu dice «Allenamento completato ✓» anche con 9 esercizi saltati. (g2) era «9-10»: **9 (8
come Ospite)** fino alla prima palla, e «Riprova» è il solo «ancora» del gioco che non rifà gli scambi.

## B. Da dove si guarda, schermata per schermata

«Chi gioca è» viene dall'azione che la schermata chiede o da quella appena fatta (vedi sopra). Distanza massima di
lettura: la scritta deve avere almeno l'altezza angolare del minimo TV (2,6 cqh su un televisore 55" a 3 m:
`analisi/riferimenti.md` §2.1). Formula: distanza = cqh/100 × altezza dello schermo / 0,00594. Altezza: portatile 15,6"
19,4 cm (distanza = cqh × 0,33 m), televisore 55" 68,5 cm (cqh × 1,15 m). Misure a 1280×720 (1 cqh = 7,2 px).
«Basta?»: sì se la distanza massima è almeno quella di chi guarda (0,6 m al computer, 1,5 m in campo sul portatile).

| Schermata | Percorsi | Chi gioca è quando compare | Scritta che serve per la mossa dopo | cqh | Portatile 15,6" | TV 55" | Basta? |
|---|---|---|---|---|---|---|---|
| Intro | a, c | al computer | «Clicca o premi un tasto per iniziare» | 2,78 | 0,91 m | 3,21 m | sì |
| Menu | tutti | al computer | «Gioca» | 5,56 | 1,82 m | 6,42 m | sì |
| Menu dopo l'Allenamento | g1 | **in campo** (ha appena fatto l'ultimo esercizio) | «Allenamento completato ✓» / «Gioca» | 2,78 / 5,56 | 0,91 / 1,82 m | 3,21 / 6,42 m | l'esito no, «Gioca» sì |
| Con chi giochi? · Con cosa giochi? | a, b1, c, g1, g2 | al computer | voci «Contro l'avversario», «Smartphone» | 3,89 | 1,27 m | 4,49 m | sì |
| Nome del minigioco | g2 | al computer | «Avanti ›» (coperto dalla tastiera a schermo) | 2,36 | 0,77 m | 2,72 m | sì, se si vede |
| Collega il telefono | a, c, g1, g2 | al computer, telefono in mano | «Inquadra il QR» | 2,78 | 0,91 m | 3,21 m | sì (il QR: D22) |
| Accendi la webcam (anche negata) | b1 | al computer | motivo e rimedio | 2,22 | 0,73 m | 2,56 m | sì da vicino |
| Tutorial in campo | a, c, g1, g2 | al computer o mentre si allontana | testo della scheda / titolo | 2,76 / 5,33 | 0,90 / 1,74 m | 3,18 / 6,15 m | il testo solo da vicino |
| Scambi di prova | a, c, c', g2 | **in campo** | «Prima qualche scambio di prova» / «Palle facili dal lanciapalle…» | 4,60 / 2,80 | 1,50 / 0,91 m | 5,31 / 3,23 m | titolo al limite, istruzione no |
| …la prima volta, sopra gli scambi | a, c, g1 | **in campo** | «Telefono di nuovo pronto · Si riprende tra 2…» | 2,20 | 0,72 m | 2,54 m | no |
| **Pronto per la partita** | a, c, mancino (5 giri su 5) | **in campo** (arriva alla fine degli scambi di prova) | «Scegli la partita e premi «Gioca»» / «Telefono: scrive il nome» / «Gioca ›» / tessere «Chi gioca» | 2,08 / 2,10 / 2,64 / 3,33 | 0,68 / 0,69 / 0,86 / 1,09 m | 2,40 / 2,42 / 3,05 / 3,84 m | **no** sul portatile; sul TV solo da 2,4-3 m |
| Conto alla rovescia | a, c, c', mancino | in campo | la cifra | 32 | 10,5 m | 36,9 m | sì |
| Partita, al servizio | tutti | in campo (webcam: 1-4 m) | «Al servizio» / punteggio | 1,94 / 3,24 | 0,63 / 1,06 m | 2,24 / 3,74 m | no |
| **Fine partita** | a, c', mancino | **in campo** | «Hai vinto!» / «Gioca ancora», «Rivincita», «Nuovo giocatore», «Menu» | 13,92 / 4,02 | 4,55 / 1,31 m | 16,1 / 4,64 m | titolo sì; le azioni quasi (1,31 m) e solo con il mouse |
| «Chi gioca?» della rivincita | c' | al computer (ci è appena tornato) | «Gioca» | 3,20 | 1,05 m | 3,69 m | sì da vicino |
| Minigioco in corso | g2 | in campo | punti / tempo / nome | 7,78 / 4,72 / 1,81 | 2,54 / 1,54 / 0,59 m | 8,98 / 5,45 / 2,09 m | punti e tempo sì |
| **Risultato del minigioco** | g2 | **in campo** | «Bravo, Ada!» / «30 punti» / «Riprova ›» | 6,94 / 8,89 / 2,64 | 2,27 / 2,91 / 0,86 m | 8,01 / 10,3 / 3,05 m | esito sì; «Riprova» no, e solo con il mouse |
| Esercizio dell'Allenamento | g1 | in campo | nome dell'esercizio / stato «Aspetta» / «Allenamento · 2 di 11» | 4,71 / 2,22 / 1,94 | 1,54 / 0,73 / 0,63 m | 5,43 / 2,56 / 2,24 m | nome al limite, il resto no |
| Avviso della mano cambiata dal telefono | mancino | al computer o in campo | «Telefono 1: mano sinistra (mancino)» | 6,40 | 2,09 m | 7,38 m | sì |

**Che cosa dice per D13.** Le schermate di preparazione (menu, «Con chi giochi?», «Con cosa giochi?», «Collega»,
nome, «Chi gioca?» della rivincita) si usano davvero al computer: lì 2,2-3,9 cqh bastano. Ma **cinque schermate che
chiedono una decisione arrivano mentre chi gioca è in campo con il telefono**: Pronto (in tutti e 5 i giri con il
telefono verso una partita), fine partita, Risultato del minigioco, menu dopo l'Allenamento, scambi di prova. In queste la
scritta che dice cosa fare sta tra 2,08 e 2,64 cqh: su un portatile si legge fino a 0,68-0,86 m, cioè non dal campo. Sul
portatile da 1,5 m ne servirebbero 4,6 (riferimenti §2.1). Solo titoli, conto e numeri grandi passano.
