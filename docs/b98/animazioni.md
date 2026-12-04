# B98.8 · Diagnosi delle animazioni in partita (Super Shot, personaggi 3D)

Misura: `scripts/movenze/fluidita.mjs --personaggi 3d --punti 24` (stessa partita del B86 §8.4: «casual», seme 86, fisica a
120 Hz, disegno a 60 Hz). «Posa» = le movenze; «3D» = ossa disegnate e centro delle corde. Scatti al secondo: fotogrammi
oltre la soglia del giocatore vero (docs/b86/movenze.md §8). Solo lettura: la traiettoria della palla è la stessa in tutte
le misure qui sotto (`4baa62f2…`), quindi palla, colpi e tempi non cambiano.

## 1. Confronto con la fine del B86 (04/12/2026)

| situazione | B86 (fine) posa / 3D | oggi posa / 3D | nota |
|---|---|---|---|
| tutta la partita | 1,4 / 6,4 | 1,5 / 6,4 | come allora |
| servizio · attesa | 0,1 / 3,7 | 0,1 / 5,7 → **4,9** | |
| attesa → lancio | 0 / 5,4 | 2,7 / 4,6 → **3,0** | |
| servizio · lancio | 2,2 / 21,8 | **8,0** / 20,1 | tempi del gioco (sotto) |
| servizio · colpo | 3,1 / 23,9 | 3,4 / 24,6 | |
| cambio di lato nella preparazione | 5,7 / 16,9 | 7,2 / 20,9 | limite noto del B86 |

(Le frecce: dopo la correzione del §2.)

- Il peggioramento nel servizio nasce **tutto nel B94** (lancio con la palla nella mano, `c38366f`): misurato sul commit
  prima e su quello del B94, poi uguale fino a oggi. I lavori di B95–B98 non hanno cambiato le misure in partita.

## 2. Corretto (B98.8d)

- **Lancio della CPU (e della dimostrazione)**: con la carica del B94 il conto «fra quanti secondi parte la palla»
  (`natpf_movenze.lancioPrevisto`) arrivava a 0 all'inizio della carica e lì ripartiva da 0,3 s: la posa arrivava al
  rilascio, tornava indietro di colpo e risaliva. Ora il conto comprende la carica (registrata da `natpf_lancio_mano.js`
  con `impostaCaricaPrevista`) ed è continuo. Effetto: attesa → lancio nel 3D 4,6 → 3,0 scatti al secondo, attesa del
  servizio 5,7 → 4,9. Prova: `test/natpf-b98-lancio-continuo.test.mjs` (2).

## 3. Capito, non corretto (tocca i tempi del gioco)

- **Lancio di chi batte**: dal rilascio (1,6 m, B94) al colmo (2,8 m, il lancio basso del generico, B86) la palla vola
  0,49 s; il movimento vero dal rilascio all'impatto dura circa 0,8 s di clip, quindi la clip corre a 2–2,7 volte. Prima
  del B94 la palla partiva da 1,18 m (0,59 s al colmo): 1,4–2,2 volte. Si accorcia solo cambiando il lancio (altezza del
  colmo o del rilascio), cioè i tempi del servizio: **decisione dell'utente**, non presa.
- Provata e scartata: arrivo al rilascio già in velocità (curva u² invece di liscio): attesa → lancio 2,7 → 4,1, lancio
  8,0 → 9,5. Tolta.

## 4. Ancora da guardare

- Fogli da vicino (`scripts/movenze/fogli-gioco.mjs`): nella build di oggi la vista «lato» esce con la telecamera di gioco
  e il personaggio tagliato; lo strumento va sistemato prima di giudicare presa, posa di attesa e torsioni a occhio.
- Cambio di lato all'ultimo e volée (7,2 e 6,4 scatti al secondo nella posa): limiti già scritti nel B86 §8.6.

## 5. Saltello in attesa tolto (B98.19)

- Richiesta dell'utente del 04/12: «Togli il saltello perché non mi piace» (scelto: il saltello in attesa, lo split-step;
  il salto nel servizio resta). `natpf_movenze.impostaSplitStep` (spento di base; le prove del meccanismo lo accendono).
  Restano il molleggio, l'appoggio largo e il passo avanti di chi risponde.
- Misura (24 punti): partita intera posa 1,5 → 1,6, 3D 6,4 → 6,7 scatti al secondo; mai fermi; attesa → preparazione
  3D 3,9 → 4,8 (lo split preparava il primo passo): da guardare con i fogli da vicino.
