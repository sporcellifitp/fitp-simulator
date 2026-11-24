# B82.1 · Spin visibile sulla palla (solo disegno)

Scelta dell'utente del 24/11 (proposta 1 di `analisi-tennis-lab.md`). Prodotto: FIERA e ONLINE insieme.

## Cosa fa

- Prima la palla girava sempre «come se rotolasse» nella direzione del volo (`game_engine.js`, `rotation.x/z` dalla
  velocità, dentro il passo della fisica): il tagliato girava come il top.
- Ora la rotazione viene dallo spin che il gioco già calcola (`ball.spin.x`: top > 0, tagliato < 0; `ball.spin.y`:
  laterale) e dal tipo del colpo (`ball.shotType`). Funzioni pure in `natpf-tennis/src/natpf/natpf_ball_spin.js`:
  - **top** (TOPSPIN, LOB e ogni spin > 0): in avanti, la parte alta della palla va verso la direzione del volo.
    Giri/s = 1,5 + 0,18·|spin|: top 15 → 4,2; 18 → 4,7; 26 → 6,2;
  - **tagliato** (SLICE, DROP o spin < 0): all'indietro. Giri/s = 2 + 0,3·|spin|: −6,5 → 4,0; palla corta −3 → 2,9;
  - **piatto** (FLAT, POWER, SMASH): lento, 0,6 + 0,04·|spin| (spin 12 → 1,1 giri/s);
  - **laterale** (servizio in slice): attorno alla verticale, 0,25 giri/s per unità, nel verso in cui il motore curva
    la palla (`vel.x += spin.y·…`). Il verso di tutto è quello dell'effetto Magnus (ω × v: il top spinge in basso).
  - Limiti: al massimo **7,5 giri/s** (45° a fotogramma a 60 fps) e **50° a fotogramma** comunque (anche a 30 fps o con
    un fotogramma lungo): niente «ruota che gira al contrario». Sotto 0,5 m/s in orizzontale la palla non gira.
- Dopo il rimbalzo lo spin del gioco resta quello del colpo e la direzione orizzontale non cambia: la palla continua a
  girare nello stesso verso (verificato nel motore e nel browser).
- Motore: `_natpfBallSpinFrame(dt)` in `update()`, una volta per fotogramma, con il tempo della fisica (fermo nel fermo
  del colpo e in pausa, rallentato nella moviola e nel riscaldamento). Solo con la palla in gioco (`RALLY`); la
  dimostrazione del menu tiene la sua rotazione di prima. Niente oggetti nuovi a ogni fotogramma (asse e risultato si
  riusano, `rotateOnWorldAxis` usa il quaternione di lavoro di three.js). Nessuna mesh e nessun materiale nuovi.
- La cucitura bianca curva su feltro giallo c'era già (`createNatpfBall` in `natpf_character.js`, geometria): non è
  cambiata, quindi il colore della palla resta quello di prima.
- **Moviola**: ogni fotogramma registrato ha due numeri in più per la palla (giri/s del top e laterali, 0 a palla non in
  gioco, `natpf_replay.frameOf`); la palla rivista gira con quelli, nella direzione del suo spostamento, al rallentatore.
  Le registrazioni di prima (4 numeri) danno spin 0.
- 1v1 (P2): lo spin e il tipo del colpo arrivano già dall'host nello snapshot (`spin`, `ball.shotType`); schermo diviso:
  la palla è una sola, disegnata due volte. Stesso codice in tutte le modalità.

## Numeri

- Banchi, uscita del commit di partenza `a73fc24` (copia estratta a parte) contro questo blocco, stesso seme:
  `audit:rally`, `audit:variety`, `audit:legend`, `audit:rhythm`, `audit:serve`, `audit:cpu`, `audit:evento`,
  `audit:drop`, `audit:rete`, `audit:movimento`: **diff vuoti tutti e 10**. Nota: il motore senza disegno dei banchi
  non ha la palla disegnata, quindi i banchi provano che il passo della fisica (da cui è stata tolta la vecchia
  rotazione) è identico; la prova «la fisica è identica con e senza la palla che gira» nel motore con una palla
  disegnata è in `test/natpf-ball-spin.test.mjs`.
- `npm test`: **2053** test, 2052 passati, 1 saltato (come prima), 0 falliti (8 nuovi in `natpf-ball-spin.test.mjs`).
- `node --test tools/test/*.test.mjs`: **347/347**.
- Build della fiera (`NATPF_EDIZIONE=torino-2026 npm run build`) e generica (`npm run build`): riuscite.
- Browser (Chromium, grafica in software): `natpf-menu.mjs` 75/75, `natpf-generico.mjs` 41/41, `natpf-b82-spin.mjs`
  16/16. Nella partita vera contro la CPU, fotogrammi del gioco con la palla in volo:
  fiera: top 552 in avanti e 0 indietro (27,6° a fotogramma, 161 dopo il rimbalzo), tagliato 229 indietro e 0 in avanti
  (25,0°), piatto 6,5°; generico: top 561/0 (27,4°), tagliato 233/0 (24,8°), piatto 6,5°. Massimo 50,0° a fotogramma
  (fotogrammi lunghi della grafica in software, tagliati dal limite); fuori dallo scambio 0 rotazioni su 82 fotogrammi.
- Costo (mediane, stessa prova `COSTO=1` sul commit di prima e su questo):
  | | update() prima → dopo | render() prima → dopo | chiamate di disegno |
  |---|---|---|---|
  | fiera | 0,5 → 0,4 ms | 2267 → 2335 ms | 250 → 250 |
  | generico | 0,4 → 0,4 ms | 940 → 926 ms | 155 → 155 |

  Il calcolo dello spin da solo: **0,3–0,5 µs a fotogramma**. I tempi di render sono quelli della grafica in software
  del contenitore (SwiftShader), non di una GPU: servono solo al confronto, e la differenza è rumore.
- Foglio di fotogrammi ravvicinati: `img/spin-fotogrammi.webp` (telecamera di lato, la palla vola verso destra, un
  fotogramma ogni 1/60 s; il punto rosso c'è solo nel foglio, come riferimento). Guardato: top in senso orario (il punto
  rosso va a destra e scende), tagliato antiorario (scende dal lato sinistro), piatto quasi fermo; la cucitura si vede
  e la palla resta gialla.

## NON verificato

- Telefono o Android vero (app dello stand), GPU vera, schermo a 120 Hz, ledwall: misurato solo in Chromium con la
  grafica in software.
- 1v1 su due computer veri e schermo diviso: lo stesso codice gira, ma non c'è una prova nel browser dedicata a queste
  modalità per lo spin.
- La leggibilità a occhio a distanza di gioco (palla piccola nell'inquadratura normale): il verso si vede bene da
  vicino (foglio), da lontano non è stato giudicato da una persona.
