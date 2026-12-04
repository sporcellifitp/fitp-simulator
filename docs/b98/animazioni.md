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

- Fogli da vicino (`scripts/movenze/fogli-gioco.mjs`): rifatti il 04/12 sul codice di oggi (dopo B98.19 e B98.20): la
  vista «lato» esce giusta (camera di lato a 6,2 m, personaggio intero; il problema di prima non si ripresenta). Scambio
  di 12 s (passi 340–1060, uno ogni 4): rovescio a due mani (apertura, impatto, accompagnamento, rientro), attesa senza
  saltello (ginocchia piegate, racchetta davanti con due mani), servizio con il lancio più alto (trofeo, impatto, gamba
  dietro che si alza e atterraggio in avanti). A occhio nessun difetto evidente: niente parti che si compenetrano,
  racchetta sempre in mano, nessun salto di posa tra un fotogramma e l'altro. Da guardare in prova vera: la piega in
  avanti all'atterraggio del servizio (accentuata, ma è il movimento del B86) e il passaggio attesa → preparazione senza
  saltello (§5). I fogli restano fuori dal repository (immagini pesanti): si rifanno con il comando del file.
- Cambio di lato all'ultimo e volée (7,2 e 6,4 scatti al secondo nella posa): limiti già scritti nel B86 §8.6.

## 5. Saltello in attesa tolto (B98.19)

- Richiesta dell'utente del 04/12: «Togli il saltello perché non mi piace» (scelto: il saltello in attesa, lo split-step;
  il salto nel servizio resta). `natpf_movenze.impostaSplitStep` (spento di base; le prove del meccanismo lo accendono).
  Restano il molleggio, l'appoggio largo e il passo avanti di chi risponde.
- Misura (24 punti): partita intera posa 1,5 → 1,6, 3D 6,4 → 6,7 scatti al secondo; mai fermi; attesa → preparazione
  3D 3,9 → 4,8 (lo split preparava il primo passo): da guardare con i fogli da vicino.

## 6. Lancio più alto, colpo in discesa (B98.20, solo Super Shot)

- Richiesta dell'utente del 04/12: «lancio del servizio cambia l'altezza del lancio e fixalo»; scelta: «Più alta, colpo in
  discesa». Risolve il §3: la clip del lancio non deve più correre.
- Come: nuovo valore dell'edizione `gioco.lancioSopra` (generico 0,5 m; fiera 0, cioè nessun cambiamento). La palla vera
  sale 0,5 m sopra l'altezza di colpo (colmo ≈ 3,3 m invece di 2,8 m; `lancioVyVero()` = √(5,4² + 2·9,15·0,5) ≈ 6,2 m/s)
  e il colpo arriva mentre ridiscende. Tutte le regole del servizio (finestra del colpo, battuta della CPU e
  dell'automatico, servizio debole, lancio mancato, direzione, indicatore, posa) leggono una **palla di riferimento**
  (`natpf_edition.pallaServizio`): la palla vera spostata in avanti di D = √(2·0,5/g) ≈ 0,33 s, cioè il lancio basso di
  prima. Così i tempi di gioco restano quelli del B86, ma l'occhio vede un lancio più alto e la clip ha 0,33 s in più.
  Lancio mancato: anche quando la palla vera scende sotto 0,4 m.
- Fiera: `lancioSopra` 0 → `pallaServizio` restituisce la palla vera; impronta `afbcac23abc18ad4` identica.
- Misura (24 punti, posa / 3D, scatti al secondo; la traiettoria del generico cambia: nuova impronta `76edd043d524558f`):

| situazione | prima (B98.19) | dopo (B98.20) |
|---|---|---|
| tutta la partita | 1,6 / 6,7 | **1,3 / 5,9** |
| attesa → lancio | 2,7 / 3,0 | **0 / 0** |
| servizio · lancio | 8,0 / 20,6 | **0,7 / 3,1** |
| servizio · colpo | 3,4 / 24,6 | **1,6 / 17,1** |
| velocità della clip nel lancio (p95) | 2,66× | **1,27×** |

  (Il lancio dura di più: 10 → 19,9 s in 24 punti, cioè circa 0,33 s in più a servizio.)

- Altezza di battuta: CPU 2,89 m (mediana), chi gioca (simulato) 3,05–3,29 m, cioè 0,1–0,28 s prima del contatto di
  riferimento. Prove: `natpf-b86-cpu-servizio`, `natpf-b86-movenze`, `natpf-b94-lancio`. **Non provato** con il telefono
  vero: il tempo del gesto di battuta è lo stesso di prima per costruzione, ma va sentito in mano.
