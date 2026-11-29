# B94 · Pallina e lancio del servizio di Super Shot (29/11/2026)

Prodotto: **ONLINE** (Super Shot, edizione generica). La fiera resta identica (impronta `afbcac23abc18ad4`).

## Richiesta

L'utente (con una foto del servizio di un personaggio 3D): pallina sproporzionata rispetto al corpo; il lancio «appare
innaturale e poco integrato con la gestualità del personaggio, quasi come se la pallina si muovesse indipendentemente dal
corpo». Rivedere tutta la sequenza: proporzioni, coordinazione corpo-pallina (la palla parte dalla mano), fluidità,
parabola credibile, sincronizzazione con busto, spalle, braccio e gambe, senza rovinare le animazioni che funzionano.

## Misure di partenza (personaggio 3D Fulmine, scala 0,91; `tools`: scratchpad `b94/strumenti/misura-lancio.mjs`)

- Palla disegnata: raggio 0,065 m × scala 1,65 = 0,107 m, contro 0,0335 m di una palla vera (3,2 volte).
- Lancio: nasceva a 1,18 m, 32 cm di lato e 22 cm davanti a chi batte, già in salita a 5,4 m/s (colmo 2,79 m, gravità
  9,15 m/s²). Nell'attesa la palla stava ferma a 1,12 m, a 52 cm dalla mano del personaggio 3D.
- Mano libera nel lancio: quella del personaggio del codice saliva da sola da 0,96 a 1,88 m, sempre 0,6–1 m sotto la palla;
  quella del personaggio 3D (l'unica che si vede) restava a 1,1 m, all'altezza del fianco, mentre la palla saliva a 2,8 m.
  Causa: la clip del servizio (B86, dal video 5) porta il polso del lancio al più a 1,45 m e lo riabbassa nel trofeo.

## Cosa cambia (solo con `lancio` nel pacchetto: generico)

`src/natpf/natpf_lancio_mano.js` (funzioni pure), `edizioni/generico.js` (`lancio: { carica: 0.3, rilascio: [0.24, 1.6, 0.3],
braccio: 0.3, pallaVera: { schermo: 0.0095, massimo: 1.65 } }`; nella fiera tutti null).

1. **Palla in proporzione** (`scalaPalla`): grandezza vera vicino alla telecamera, mai sotto un diametro pari allo 0,95%
   dell'altezza dello schermo, mai sopra la scala di sempre (1,65). Vicino a chi batte, dalla telecamera di gioco, scala
   ~0,75 (prima 1,65); a fondo campo resta 1,65, si vede come prima. Ombra in proporzione. Solo disegno.
2. **Palla nella mano nell'attesa**: si disegna nel palmo della mano libera di chi batte (osso della mano del personaggio 3D,
   o mano del personaggio del codice). Solo disegno (vettore a parte: la palla del gioco non si tocca).
3. **Carica del lancio** (motore, `_startServeToss` → `_natpfCaricaPasso` → `_natpfLancioParte`): al comando la palla resta
   nella mano per 0,3 s e sale con lei (Hermite: parte ferma, arriva in salita); la fase resta SERVE_STANCE e un secondo
   comando non la ricomincia. Poi parte dal **rilascio**, 24 cm verso la mano libera, 30 cm avanti, a 1,6 m, con la
   velocità che la porta al **colmo di sempre** (4,6 m/s): le soglie del servizio, scritte rispetto al colmo, restano giuste.
   Le movenze sanno quando la palla parte e portano il corpo al rilascio in tempo (`lancioPrevisto`).
4. **Braccio del lancio** (`aggiornaManoLancio`, poi `natpf_mascot_rig.js` per i 3D e `natpf_movenze_toy.js` per quelli del
   codice): nella carica la mano tiene la palla (la presa a due mani sulla racchetta molla); dopo il rilascio sale ancora
   di 30 cm fino a braccio teso e resta su finché parte lo swing (o la palla ricade sotto il rilascio); poi in 0,15 s torna
   alle movenze.

## Misure dopo

| | prima | dopo |
|---|---|---|
| Palla vicino a chi batte (scala) | 1,65 | ~0,75 |
| Palla nell'attesa: distanza dalla mano 3D | 0,52 m | 0,04–0,06 m |
| Nella carica: distanza palla–mano | (non c'era) | 0,06–0,17 m |
| Rilascio | 1,18 m a 5,4 m/s, lontano dalla mano | 1,67 m a 4,5 m/s, mano a 0,13 m |
| Mano del lancio al colmo (3D) | 1,11 m | 1,75 m (braccio teso) |
| Colmo | 2,79 m | 2,79 m |

Video prima/dopo a velocità vera, registrato con un orologio finto a 30 fotogrammi al secondo (scratchpad
`b94/strumenti/clip-servizio.mjs`), con `?lancio=prima` per rimettere lancio e palla di prima.

## Gioco e impronte

- Fiera: `b86-cpu-servizio --impronta` `afbcac23abc18ad4` (identica).
- Generico senza la carica (`--gioco=carica=0`): `9d17975be709ea66` (identica al B86).
- Generico con la carica: `62f5d8e1fff28dfb` (nuova: la palla parte 0,3 s dopo il comando e dal rilascio; la CPU batte a
  2,75 m di mediana, appena prima del colmo, come prima). `b86-scala b86 6` (generico): traiettoria `cf11b7daa8717c15`.
- I test del B86 sul servizio girano con la carica spenta (`impostaGioco({ carica: 0 })`): descrivono le regole del B86.

## Non verificato

PC con scheda video (fluidità vera), telefono vero (il lancio dal telefono ora parte 0,3 s dopo il gesto), personaggi
mancini nel browser (provati solo nel codice), schermo condiviso e sfida tra due computer nel browser.
