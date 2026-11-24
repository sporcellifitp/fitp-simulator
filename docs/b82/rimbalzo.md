# B82.2 · Rimbalzo realistico (opzione spenta di base)

Scelta dell'utente del 24/11 dall'analisi `analisi-tennis-lab.md` (proposta 3, «Rimbalzo più realistico, spegnibile»).
Prodotto: **solo Tennis Simulator** (scelta dell'utente del 24/11, «Spento, solo Tennis Sim.»): spento di base. Nella fiera
la riga delle Opzioni non c'è, la chiave non si legge né si scrive e il rimbalzo è sempre quello di sempre (pacchetto
`fisica.sceltaRimbalzo`, commit `78c32b9`). Pubblicato nella 2026-11-24.3. L'utente decide poi se accenderlo.

Ramo locale `b82-rimbalzo`, da `natpf-simulator` @ `c9f947c`. Non pubblicato, versione non cambiata, documenti vivi non
toccati.

![Traiettoria attorno al rimbalzo: top, piatto e tagliato, rimbalzo di sempre e realistico](img/rimbalzo-traiettorie.png)

`img/rimbalzo-traiettorie.png` (e `.svg`): palla della CPU da 11 m verso chi gioca, rimbalzo a 8,4 m oltre la rete, motore
senza disegno. Linea blu tratteggiata: rimbalzo di sempre; arancione piena: rimbalzo realistico. Il punto è il colmo dopo
il rimbalzo. Rifatto con `node --import ./test/register.mjs scripts/audit/b82-rimbalzo-grafico.mjs`.

## Che cosa cambia (solo con l'opzione accesa)

- **Solo il rimbalzo a terra.** Il volo non si tocca: gravità 9,15, aria 0,012, il top come gravità in più, il laterale.
  Niente effetto Magnus vero (escluso dall'utente).
- **Dopo il rimbalzo la palla frena di più.** Orizzontale × 0,74 sul piatto invece di 0,86. Tutte e due le componenti
  orizzontali: prima la laterale frenava solo con 0,86 e lo spin non contava.
- **Lo spin conta di più.** Il top «salta» avanti e più alto, il tagliato resta basso e frena.
- **Verticale come oggi sul piatto** (0,77). Più alto con il top, più basso con il tagliato.

### Coefficienti scelti (`natpf-tennis/src/natpf/natpf_rimbalzo.js`, `REAL_BOUNCE`)

Con lo spin `s` del gioco:

- verticale: `0,77 × clamp(1 + (s − 12)·0,015, 0,78, 1,15)`;
- orizzontale: `0,74 × clamp(1 + (s − 12)·0,018, 0,86, 1,16)`.

| Colpo (spin del gioco) | Verticale prima | Verticale acceso | Orizzontale prima | Orizzontale acceso |
|---|---|---|---|---|
| Top carico (22–28, kick) | 0,85 | **0,88** | 0,91 | **0,86** |
| Top (18) | 0,81 | **0,84** | 0,88 | **0,82** |
| Piatto (12) | 0,75 | **0,77** | 0,85 | **0,74** |
| Servizio slice (9) | 0,72 | **0,74** | 0,83 | **0,70** |
| Pallonetto (5) | 0,69 | **0,69** | 0,81 | **0,65** |
| Tagliato (−6,5) e palla corta (−3) | 0,62 | **0,60** | 0,82 | **0,64** |

Prima: `0,77 × bounceSpin.up` e `0,86 × bounceSpin.along`. Riferimento dell'analisi (Tennis Lab): 0,74 e 0,68 fissi,
senza spin. Nel tennis vero l'orizzontale va da circa 0,55 (terra) a circa 0,75 (erba).

### Perché questi valori

- **Base 0,74** (piatto): dentro la proposta (0,72–0,75), vicino al riferimento (0,68) ma un po' più vivace.
- **Verticale del piatto 0,77**, come oggi. Il riferimento ha 0,74, ma 0,77 cambia meno l'altezza d'impatto e i tempi
  del gesto.
- **Spin più marcato sull'orizzontale (0,018 per unità)**, misurato con i banchi:
  - con la prima prova (0,012, fra 0,84 e 1,12: top 18 → 0,79) Pro contro «medio» saliva all'**85,2%** dei game sugli
    8 semi di `audit:legend`. È fuori dal criterio 70–85 (83,7% con 24 semi);
  - con 0,018 il top tiene più velocità (0,82–0,86) e l'avversario ha meno tempo sulle palle cariche. Il piatto e il
    tagliato frenano come prima prova: **82,4%** sugli 8 semi, **81,4%** su 40.
- **Prove scartate** (24 semi, Pro contro «medio», % dei game): vedi la tabella qui sotto. Tutte danno l'80–84%: il
  rimbalzo più lento rende il gioco un po' più facile per chi gioca, comunque lo si regoli dentro la proposta.

| Prova | Valori | % dei game |
|---|---|---|
| A | spento | 75,1 |
| B | prima prova | 83,7 |
| C | 0,75, tagliato min 0,88 | 81,5 |
| D | 0,75, spin 0,008 | 83,1 |
| E | 0,75, tagliato 0,88, verticale come oggi | 81,3 |
| F | 0,76, tagliato 0,86 | 83,1 |
| **G** | **scelta** | **80,6** |
| H | G con base 0,75 | 83,1 |

La CPU non è stata ritoccata: con G tutti i criteri passano.

### Un solo punto di verità

Il rimbalzo vive in **due posti**, cercati con `bounce`, `restitution`, `FRICTION`, `predict` e con le copie della
fisica:

- il motore: `game_engine._stepPhysics`;
- la previsione: `natpf_impact.predictBall`.

La previsione la usano:

- il piano d'intercetto di chi gioca e del P2;
- la CPU che sale a rete (`natpf_net_play.cpuOverheadPlan`);
- il compagno del doppio (`natpf_doubles`);
- il segnale del momento giusto (`natpf_timing_cue`, da `timeToContact` del piano);
- il punto di rimbalzo dell'esito (`natpf_shot_feedback`).

Le altre copie della fisica, `natpf_legend.predictLanding`, `natpf_skill.fixAir` e `flyAir`, simulano solo il volo fino al
primo rimbalzo e non cambiano. Come si tengono insieme motore e previsione:

- la regola è `ball.realBounce`, rinfrescata dal motore all'inizio di ogni passo della fisica con `realBounceOf(engine)`;
- il motore usa `applyBounce`, la previsione `realBounceFactors`: stessi fattori, stesse operazioni, stesso ordine;
- **spento**: le righe di prima, identiche.

Prova: la previsione è uguale alla traiettoria vera, scarto **0 m** su sei colpi, spento e acceso
(`scripts/audit/b82-rimbalzo.mjs`).

### Dove si accende e chi decide

**Opzioni → «Rimbalzo realistico: Sì · No»**: sotto «Movimenti come nel video», di base **No**.

- La scelta resta salvata in `localStorage`, chiave `natpf-tennis.rimbalzoRealistico` ('1' / '0'), e vale dal rimbalzo
  successivo.
- Non è nella pagina «Pronto per la partita» (lì lavora il B83) né nel pannello dello staff.
- Il chiosco e «Nuovo giocatore» non la cambiano, come la scia della palla.

Chi decide il rimbalzo:

- **Contro la CPU, allenamento, minigiochi, riscaldamento, stesso schermo** (un motore solo): la scelta di questo
  computer.
- **Sfida tra due computer**: decide **l'host**.
  - Lo manda negli snapshot della lobby e della partita (campo `rb`).
  - Il P2 rimbalza la palla con quello (`engine.natpfHostRealBounce`), qualunque sia la sua scelta salvata.
  - Un host di prima non manda il campo: il P2 usa il rimbalzo di sempre, che è quello dell'host di prima.
  - Il relay passa lo snapshot com'è.

**Cosa vede lo staff in fiera:** niente di nuovo (dopo la scelta dell'utente del 24/11 la riga resta nascosta anche nelle
Opzioni; prova nel browser: con «1» salvato a mano la fiera gioca 23590 passi con il rimbalzo di sempre).

## Misure prima e dopo

Banchi in `natpf-tennis/scripts/audit`. Ognuno è stato lanciato tre volte, con gli stessi semi di sempre:

- «prima»: copia estratta di `c9f947c`;
- «spento»: questo ramo, opzione spenta;
- «acceso»: questo ramo, `NATPF_RIMBALZO=1`.

### Spento = identico

| Banco | Prima → spento |
|---|---|
| `audit:rally`, `variety`, `legend`, `rhythm`, `serve`, `cpu`, `evento`, `drop`, `rete`, `movimento` | **diff vuoti tutti e 10** (uscita e messaggi d'errore) |
| `rally`, `variety`, `rhythm`, `rete`, `legend`, rifatti dopo i valori finali | di nuovo identici |
| Prove di unità (`test/natpf-rimbalzo-b82.test.mjs`) | rimbalzo del motore bit per bit uguale alle operazioni di prima (2000 velocità e spin a caso); `predictBall` uguale alla copia di prima (2000 palle); partita uguale con l'opzione mai toccata e spenta |
| Prova B81 «SOLO L'ASPETTO» (`natpf-campi-b81.test.mjs`) | passa |

### Acceso: i numeri principali

In grassetto quelli che contano per il criterio.

#### Rimbalzo nel motore (`scripts/audit/b82-rimbalzo.mjs`)

Palla da 11 m, rimbalzo a 8,4 m oltre la rete.

| Colpo | Tiene della velocità orizzontale | Colmo (m) | 2° rimbalzo dopo (m) | Altezza sulla riga di fondo (m) |
|---|---|---|---|---|
| Top 18 | 88% → **82%** | 1,20 → **1,30** | 10,9 → 10,5 | 1,20 → 1,28 |
| Top 23 | 91% → **86%** | 1,57 → 1,69 | 11,3 → 11,2 | 1,57 → 1,68 |
| Piatto 12 | 85% → **74%** | 0,82 → 0,86 | 10,4 → 9,4 | 0,81 → 0,82 |
| Tagliato −6,5 | 82% → **64%** | 0,64 → 0,61 | 8,2 → **6,3** | 0,55 → **0,25** |
| Pallonetto 5 | 82% → 65% | 1,93 → 1,95 | 8,1 → 6,5 | 1,75 → 1,19 |
| Palla corta −3 (da 6 m) | 82% → 64% | 0,92 → 0,74 | 4,5 → 3,1 | — |

#### Banchi di gioco

| Banco | Misura | Prima (= spento) | Acceso |
|---|---|---|---|
| `audit:legend` | **Pro contro «medio», game di chi gioca** | **73,1%** (8 semi) | **82,4%** (8 semi) |
| | stesso, 40 semi (`b82-taratura.mjs`) | 74,7% | 81,4% |
| | Pro contro «umano», 40 semi | 76,5% | 81,1% |
| | Casual contro «medio» | 100% | 100% |
| | Criteri della Leggenda | tutti OK | **tutti OK** |
| | Leggenda contro «tennista», game vinti dalla CPU (criterio ≥ 85%) | 92,3% | **86,0%** (margine stretto) |
| | Leggenda contro «preciso» (≥ 60%) | 89,2% | 77,8% |
| | Leggenda contro «medio», punti di chi gioca | 13,9% | 16,4% |
| `audit:rally` | Pro/medio: colpi per punto e punti vinti | 10,25 · 59,3% | 10,49 · 63,3% |
| | Pro/umano | 13,86 · 61,2% | 14,35 · 59,3% |
| | Casual/umano | 8,6 · 86% | 8,5 · **76,2%** |
| | Casual/bambino | 7,4 · 53,5% | 8,3 · 52,7% |
| | Scambi «infiniti» (60 colpi) | 0 | 0 |
| `audit:cpu` | Pro/medio: game, errori della CPU per colpo, «palla non presa» da chi gioca | 74,3% · 3,7% · 21,6% | 81,2% · 4,0% · 18,8% |
| | Pro/tennista: vincenti | 82,5% | 84,5% |
| | Casual/bambino: game, «palla non presa» | 54,8% · 31,9% | 60,2% · 29,2% |
| `audit:rhythm` | Pro/medio: velocità dopo il rimbalzo p10 / p50 | 9,9 / 16,7 m/s | 8,0 / 15,6 m/s |
| | Pro/medio: altezza all'impatto p50 / p90, rimbalzo → impatto p50 | 0,83 / 1,65 m · 0,25 s | 0,83 / 1,72 m · 0,25 s |
| | Casual/tennista: impatto dopo il colmo | 37,5% | 44,6% |
| `audit:serve` | **Ace con il servizio perfetto e stretto**, Casual / Pro | 3,7% / 4,8% | **0% / 1,8%** |
| | Punti diretti al servizio, Pro, «tutorial» | 5,0% | 4,4% |
| | Punti vinti con il servizio, Pro, «tutorial» | 54,3% | 58,3% |
| `audit:evento` (1 game in fiera) | Bambini/bambino, punti vinti | 82,1% | 86,5% |
| | Bambini/umano | 82,5% | 78,2% |
| | Evento/bambino | 26,8% | 28,7% |
| | Evento/umano | 72,6% | 74,1% |
| | Casual/umano | 84,7% | 78,9% |
| `audit:drop` (palla corta di chi gioca) | Pro/tennista «ogni»: riuscite, raggiunte dalla CPU, fa punto | 94,3% · 95% · 21,9% | 97,1% · 97% · 21,1% |
| | Casual/tennista «ogni» | 100% · 87,6% · 49,5% | 99,6% · 82,7% · 51,3% |
| | Leggenda: raggiunte | 100% | 99,9–100% |
| `audit:rete` | Chi gioca a rete (% dei punti), Casual/tennista e Pro/tennista | 9,6% · 7,5% | 22,5% · 15,1% |
| | Volée riuscite | 93–100% | 93–99% |
| `audit:movimento` | Casual/umano: palle «passate» per punto | 3,6% | **14,6%** |
| | Bambini/umano | 18% | 25,2% |
| | Palle non prese (tutti i profili) | 0–5,4% | 0–4,5% |
| `audit:variety` | Medio/Casual: profondità p50 dei colpi di chi gioca e della CPU | 8,62 · 8,59 m | 8,76 · 8,54 m |

### Criterio dell'utente

Pro contro «medio» deve vincere dal **70 all'85% dei game**:

- oggi: 73,1% (8 semi), 75,1% (24), 74,7% (40);
- acceso: **82,4%** (8), 80,6% (24), **81,4%** (40). Dentro, con 3–4 punti di margine.

**Scambi impossibili? No.** Nessuno scambio «infinito». Colpi per punto quasi uguali (Pro/medio 10,3 → 10,5).

**La CPU arriva ancora sulle palle tagliate e corte? Sì.**

- Errori della CPU per colpo quasi uguali: 3,7 → 4,0% Pro/medio; Leggenda 2,4 → 2,8%, criterio 2–6%.
- Palle corte di chi gioca raggiunte: 83–100%, come prima.
- Nella partita nel browser la CPU risponde a top, tagliato e piatto.

## Che cosa cambia per chi gioca (con l'opzione accesa)

- **Più tempo dopo il rimbalzo**: la palla arriva più lenta, soprattutto il piatto e il tagliato. Chi gioca contro la CPU
  vince un po' di più: Pro contro «medio» +7 punti nei game, Bambini e Evento +1–4 punti.
- **Il tagliato muore**: resta basso (25 cm sulla riga di fondo invece di 55) e si ferma prima. Il top resta vivo e sale
  un po' di più.
- **Più gioco a rete**: l'attacco riesce più spesso, perché la risposta arriva più lenta. Chi gioca a rete passa dal
  7,5–9,6% al 15–22,5% dei punti.
- **Meno ace**: il servizio, anche quello perfetto e stretto, arriva più lento alla CPU (Pro 4,8 → 1,8%).
- **Chi colpisce «dal rimbalzo» con un tempo fisso arriva in anticipo.** Il profilo «umano» dei banchi colpisce 0,25 s
  dopo il rimbalzo, misurato sui giocatori veri con il rimbalzo di sempre. Prende più palle «passate» (Casual/umano 3,6 →
  14,6% dei punti) e vince meno (Casual 86 → 76%). Una persona vera vede la palla più lenta e probabilmente si adatta: da
  provare.

## Prove

- `npm test`: **2080 test**, 2079 passati, 1 saltato (come prima), 0 falliti, con le 10 prove nuove di
  `test/natpf-rimbalzo-b82.test.mjs` (giro completo sul commit finale).
- Prove nuove, spento:
  - rimbalzo identico bit per bit;
  - previsione identica a prima;
  - partita uguale.
- Prove nuove, acceso:
  - fattori nei limiti, il top tiene più del piatto e il piatto più del tagliato;
  - nel motore tiene il 60–87%, frena più di prima, il top è più alto e più lungo del tagliato;
  - previsione = traiettoria vera (scarto < 1e-9 m).
- Prove nuove, opzione:
  - salvata, Sì e No dal clic, valori strani e storage rotto;
  - voce nelle Opzioni e non nella pagina Pronto.
- Prove nuove, sfida tra due computer:
  - l'host manda `rb` (lobby e partita, spento e acceso);
  - il P2 usa quello dell'host e non il suo, un host di prima vale «spento», fuori dalla sfida torna la scelta locale;
  - stesso schermo: la scelta locale.
- **B81 con l'opzione accesa**: lo scambio di `b81-scambio.mjs` dà la **stessa impronta** senza campo, su aperto, erba,
  terra, cemento e cambiando campo, e un'impronta diversa da quella spenta.
- `node --test tools/test/*.test.mjs`: **347/347**.
- Build della fiera (`NATPF_EDIZIONE=torino-2026 npm run build`) e generica (`npm run build`): riuscite. La voce è nella
  pagina costruita.
- Browser (Chromium, grafica in software): `natpf-menu.mjs` **75/75**, `natpf-generico.mjs` **41/41**,
  `natpf-b82-spin.mjs` **16/16** (il foglio dei fotogrammi in una cartella a parte: quello del B82.1 non è stato
  riscritto), `natpf-b82-rimbalzo.mjs` (nuova): vedi sotto.

### Nel browser: `tools/e2e/natpf-b82-rimbalzo.mjs`

Prova le due edizioni, fiera (`torino-2026`) e generica:

1. **Opzioni**:
   - voce su No di base, nella pagina Opzioni e non nella pagina Pronto;
   - un clic vero su «Sì»: motore acceso, `'1'` salvato, avviso «Rimbalzo realistico acceso…»;
   - «No»: spento e salvato;
   - schermata: `opzioni-<edizione>.png` nella cartella `SHOTS`.
2. **Partita vera contro la CPU (Pro)**, una con l'opzione spenta e una accesa, letta all'avvio dalla scelta salvata:
   - chi gioca colpisce dalla tastiera del gioco a turno top, tagliato e piatto, la CPU risponde da sola;
   - a ogni passo si controlla che la palla usi la regola scelta.

Misure dei rimbalzi della partita, ultimo giro, mediane (tiene · velocità orizzontale dopo il rimbalzo · colmo):

| Edizione | Opzione | Rimbalzi | Top | Piatto | Tagliato |
|---|---|---|---|---|---|
| fiera | spenta | 174 | 0,885 · 18,5 m/s · 0,81 m | 0,849 · 16,9 · 0,82 | 0,818 · 13,1 · 0,61 |
| fiera | accesa | 49 | **0,834** · 15,7 · **1,04** | **0,739** · 14,8 · 0,92 | **0,635** · 10,6 · 0,54 |
| generica | spenta | 41 | 0,876 · 13,0 · 1,09 | 0,849 · 16,0 · 0,90 | 0,820 · 12,9 · 0,60 |
| generica | accesa | 97 | **0,834** · 15,0 · **0,99** | **0,739** · 14,7 · 0,83 | **0,636** · 10,1 · 0,58 |

Note sulla tabella:

- Il colmo è quello del volo libero dopo il rimbalzo, calcolato con la fisica del motore: chi gioca colpisce spesso
  prima del colmo.
- Dal rimbalzo al colmo: top 5,5–6,5 m spento e 6,3 m acceso; piatto 6,0 → 5,3–5,4 m; tagliato 4,7 → **3,6 m**.
- Le velocità e i colmi dipendono anche da quanto forte arriva la palla, diverso da partita a partita: per il confronto
  vale «tiene», che è la stessa regola in ogni rimbalzo.
- Colpi per punto e fine dei punti variano molto tra un giro e l'altro (6–11 punti per partita): non sono misure di
  equilibrio, lo sono i banchi.

Esito dell'ultimo giro: **35/35**, 0 errori nella pagina, nelle due edizioni.

Due soglie della prova sono state corrette dopo i primi giri:

- **«La CPU colpisce almeno 10 volte»**: i colpi dalla tastiera della prova sono spesso angoli corti (rimbalzo a
  x ≈ ±3,5, z ≈ −6,4) che la CPU non prende, con l'opzione **spenta come accesa**. In un giro, con l'opzione spenta,
  8 punti su 9 sono finiti così. La soglia è scesa a 3 colpi della CPU: quanto la CPU arriva lo misurano i banchi.
- **«Frena di più di 5 punti»**: il top carico, di proposito, frena poco più di prima (0,86 contro 0,91). La soglia è
  scesa a 3 punti.

## Limiti

- **Il gioco diventa un po' più facile** per chi gioca contro la CPU, a tutti i livelli. Resta dentro il criterio (Pro
  contro «medio» 81–82%), ma il margine della Leggenda contro «tennista» è stretto: 86% dei game alla CPU, con il
  limite a 85%. Se l'utente accende l'opzione per tutti, conviene un giro di taratura della CPU solo con l'opzione
  accesa. Non è stato fatto: non serviva per i criteri.
- **Meno ace e più gioco a rete**, con l'opzione accesa (vedi sopra).
- **Il gesto «dal rimbalzo»**: chi ha imparato il tempo con il rimbalzo di sempre colpisce in anticipo (profilo
  «umano»). La finestra del tempo e i gesti non sono stati toccati.
- **Una regola per tutte le superfici.** Il B81 resta «solo l'aspetto», anche con l'opzione accesa. Due numeri per
  superficie sarebbero il passo successivo (analisi, §8), da decidere.
- **Il registro di gioco e la diagnostica non scrivono** se l'opzione era accesa.
- **Animazioni e voce dei colpi** (dimostrazioni del tutorial, palla della moviola) non cambiano: la moviola registra le
  posizioni vere, quindi rivede il rimbalzo giusto. Le animazioni dei gesti non dipendono dal rimbalzo.

## NON verificato

- **Telefono vero e sensazione reale di gioco.** Nessuna persona ha giocato con l'opzione accesa: le misure vengono dai
  banchi (giocatori simulati) e dal browser con colpi dalla tastiera.
- Il tempo del gesto con il telefono vero dopo il rimbalzo più lento (vedi il profilo «umano»).
- **Sfida tra due computer veri**: provata con il mondo di prova (snapshot dell'host e P2 nel motore senza disegno), non
  su due computer.
- **Stesso schermo, app Android, programma Windows, ledwall**: stesso codice, nessuna prova dedicata.
- GPU vera e Android: la regola costa una moltiplicazione in più a rimbalzo, ma non è stato misurato.

## File

| File | Cosa |
|---|---|
| `natpf-tennis/src/natpf/natpf_rimbalzo.js` (nuovo) | regola, coefficienti, `applyBounce`, `realBounceOf`, scelta salvata, avviso |
| `natpf-tennis/src/game_engine.js` | regola a ogni passo, rimbalzo, preferenza all'avvio, campo `rb` negli snapshot (host) e lettura sul P2 |
| `natpf-tennis/src/natpf/natpf_impact.js` | `predictBall` con il rimbalzo realistico (`real`, di base dalla palla) |
| `natpf-tennis/src/natpf/natpf_lobby.js` | clic, `setRealBounce`, pulsanti dipinti (tre righe, pagina Opzioni) |
| `natpf-tennis/index.html` | riga «Rimbalzo realistico» nelle Opzioni |
| `natpf-tennis/scripts/audit/headless-engine.mjs` | `NATPF_RIMBALZO=1` per i banchi |
| `natpf-tennis/scripts/audit/b82-rimbalzo.mjs` (nuovo) | traiettorie di prova e scarto della previsione |
| `natpf-tennis/scripts/audit/b82-rimbalzo-grafico.mjs` (nuovo) | il grafico di questa nota |
| `natpf-tennis/scripts/audit/b82-taratura.mjs` (nuovo) | Pro contro «medio» con più semi e valori di prova |
| `natpf-tennis/test/natpf-rimbalzo-b82.test.mjs` (nuovo) | 10 prove |
| `tools/e2e/natpf-b82-rimbalzo.mjs` (nuovo) | prova nel browser |
| `docs/b82/img/rimbalzo-traiettorie.png`, `.svg` (nuovi) | grafico |

### Come rifare le misure

```sh
cd natpf-tennis
npm run audit:legend                         # spento (come nel gioco di base)
NATPF_RIMBALZO=1 npm run audit:legend        # acceso (vale per tutti gli audit:*)
NATPF_RIMBALZO=1 node --import ./test/register.mjs scripts/audit/b82-taratura.mjs '{}' --seeds=40 --cells=pro:medio
node --import ./test/register.mjs scripts/audit/b82-rimbalzo.mjs
cd ../tools/e2e && CHROMIUM_PATH=/opt/pw-browsers/chromium node natpf-b82-rimbalzo.mjs
```

## Da aggiungere ai documenti vivi (fatto all'unione, 2026-11-24.3)

- **`docs/PROJECT_MEMORY.md`**, sezione fisica: il rimbalzo è in `natpf_rimbalzo.js`. Motore e `predictBall` leggono la
  stessa regola (`ball.realBounce`, da `realBounceOf`). Ogni cambio del rimbalzo si fa lì, con le prove di
  `natpf-rimbalzo-b82.test.mjs`.
- **`docs/PRODOTTI_FIERA_E_ONLINE.md`**, registro: «B82.2 rimbalzo realistico, opzione spenta di base, solo ONLINE/generico».
- **`CLAUDE.md`**: numero delle prove del gioco ~2080.
