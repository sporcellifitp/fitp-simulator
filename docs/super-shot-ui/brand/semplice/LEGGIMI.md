# Super Shot · identità semplice, tre direzioni (02/12/2026, sera) · SCARTATA

> **Scartata dall'utente (02/12)**: «Nessuna, ancora da rifare, e non devi cambiarmi le schermate già fatte e approvate».
> Errore da non ripetere: la brand identity NON ridisegna le schermate approvate. Si rifà solo logo e icona, in `../logo/`.

Richiesta: rifare da zero la brand identity, dopo che la proposta K (stemma a racchetta con il manico a telefono) e le
alternative L e M sono state scartate. Parole dell'utente: «Non voglio legarmi al concetto di telefono, voglio tenerlo
semplice e pulito». Quindi niente telefono nel segno, nei claim e nel racconto; niente stemmi; al massimo un segno
minimo; se serve un'idea, il movimento e lo sport, ma leggero. Cambia solo la grafica (regola delle fondamenta in
`CLAUDE.md`). Niente codice del gioco, niente commit: solo questa cartella.

## Dove guardare

Artifact di tipo Design, privato: https://claude.ai/artifact/7i39A9BqYbrS52QSPCiRBW

Dieci tavole, una riga per direzione e una colonna per schermata, così si confronta in verticale:

| | Menu | Partita | Fine partita |
|---|---|---|---|
| Marchio, icona e colori delle tre direzioni, affiancati | `#artboard-Main` | | |
| A · Arco | `#artboard-Arco-Menu` | `#artboard-Arco-Partita` | `#artboard-Arco-Fine` |
| B · Riga | `#artboard-Riga-Menu` | `#artboard-Riga-Partita` | `#artboard-Riga-Fine` |
| C · Punto | `#artboard-Punto-Menu` | `#artboard-Punto-Partita` | `#artboard-Punto-Fine` |

Le tre direzioni prendono il colore dalle tre superfici del tennis: cemento, terra rossa, erba. In tutte le schermate
la struttura è quella scelta sul prototipo (`../../scelte-percorso.md`): striscia in basso con GIOCA e le cinque voci,
tabellone in alto a sinistra, Potenza ed Energia in basso a sinistra su piastre scure, fine partita con esito,
risultato, tre statistiche e pulsanti. Nel menu il fuoco è su «Sfida un amico», nella fine su «Rivincita».

## Le tre direzioni

- **A · Arco** (cemento). Il segno è la traiettoria del colpo: un arco e la pallina che scende in campo. Logotipo
  «Super Shot» in Mona Sans corsivo, largo. Blu, arancio e notte: sportivo e veloce, senza rumore.
- **B · Riga** (terra rossa). Il nome poggia sulla riga di fondo, con il segno di centro tra le due parole.
  Logotipo «SUPER SHOT» in Mona Sans stretto e nero. Terra, bruno e gesso: il più grafico, da manifesto sportivo.
- **C · Punto** (erba). Il nome finisce con la pallina, come un punto fatto. Logotipo «super shot» in minuscole
  larghe. Erba, giallo pallina e bosco: il più amichevole e il più vicino ai ragazzi.

Raccomandazione: **A · Arco**. È l'unica in cui il segno stesso dice movimento, con una linea e un punto, e il blu con il
bianco si legge meglio degli altri dal divano. C è la seconda scelta se si vuole un tono più giocoso.

## File in questa cartella

- `a-arco-logotipo.svg`, `a-arco-logotipo-negativo.svg`, `a-arco-icona.svg` (1024)
- `b-riga-logotipo.svg`, `b-riga-logotipo-negativo.svg`, `b-riga-icona.svg` (1024)
- `c-punto-logotipo.svg`, `c-punto-logotipo-negativo.svg`, `c-punto-icona.svg` (1024)
- `OFL-mona-sans.txt`: licenza del carattere.

I logotipi sono **contorni vettoriali** (nessun carattere incorporato): ricavati da Mona Sans con fontTools e pesi fissati
(A: corsivo 800, larghezza 112; B: 900, larghezza 75; C: 800, larghezza 125). Si aprono ovunque come `<img>`.

## Regole comuni

- **Un colore, un compito.** Il primo colore fa i grandi campi (campo, striscia di GIOCA, fondo della fine); il secondo
  è solo il fuoco e il power shot (in B il fuoco è il bruno, il giallo pallina è solo il power shot); il terzo è il
  colore scuro delle piastre e dei testi.
- **Fuoco leggibile senza colore**: in tutte e tre la voce a fuoco cambia forma, non solo tinta. A si alza, B ha un
  bordo spesso staccato, C si allarga.
- **Niente telefono** nel segno, nelle tavole e nei testi. Nessun claim: il nome basta.
- **Niente ombre sfocate, vetro, neon, sfumature.** Il campo è disegnato piatto, con le sole righe bianche.
- Testo minimo sulla TV 22 px (2.04cqh), etichette delle voci 30–34 px.

## Token in CSS custom properties

Misure per la TV 1920 × 1080: 1 cqh = 10,8 px, 1 cqw = 19,2 px. Valgono dentro il contenitore `natpf`
(`container-type: size`); mai `vw`/`vh` né `@media` per le misure. Prefisso `--ss-`. Le tre classi sono alternative:
se ne sceglie una.

```css
/* comuni a tutte e tre */
.ss-arco, .ss-riga, .ss-punto {
  --ss-display: 'Mona Sans', 'Arial Narrow', sans-serif;  /* titoli, voci, numeri */
  --ss-testo: 'Figtree', 'Segoe UI', sans-serif;          /* testi, etichette piccole */
  --ss-bianco: #FFFFFF;
  --ss-margine-x: 5cqw;            /* 96 px, area sicura */
  --ss-margine-y: 5cqh;            /* 54 px */
  --ss-striscia: 27.78cqh;         /* 300 px, striscia del menu */
  --ss-voce-h: 18.15cqh;           /* 196 px, voci della striscia */
  --ss-voce-gioca-l: 22.92cqw;     /* 440 px, larghezza di GIOCA (B 400 px = 20.83cqw, C 420 px = 21.88cqw) */
  --ss-spazio-voci: 1.48cqh;       /* 16 px */
  --ss-t-voce: 2.78cqh;            /* 30 px */
  --ss-t-sotto: 2.04cqh;           /* 22 px, il minimo */
  --ss-t-corpo: 2.59cqh;           /* 28 px */
  --ss-t-numero: 9.26cqh;          /* 100 px, statistiche di fine partita */
  --ss-piastra-l: 31.25cqw;        /* 600 px, Potenza ed Energia */
  --ss-barra-h: 2.04cqh;           /* 22 px */
  --ss-tacca: 0.37cqh;             /* 4 px, soglia del power shot a 0,86 (dato del gioco) */
  --ss-riga-tabellone: 6.11cqh;    /* 66 px */
  --ss-dur-fuoco: 150ms;
  --ss-curva: cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* A · Arco (cemento) */
.ss-arco {
  --ss-primo: #1747D6;             /* blu: campo, GIOCA, fondo della fine · bianco sul blu 7,2:1 */
  --ss-accento: #FF6B3D;           /* arancio: SOLO fuoco e power shot · notte sull'arancio 6,4:1; mai bianco (2,8:1) */
  --ss-scuro: #0A1430;             /* notte: testi, piastre · bianco sulla notte 18,2:1 */
  --ss-scuro-2: #1C2A55;           /* binario delle barre, separatori sulle piastre */
  --ss-chiaro: #E9EEF8;            /* nebbia: voci a riposo, muro · notte sulla nebbia 15,6:1 */
  --ss-muto: #4B587A;              /* testo secondario su chiaro · 7,1:1 sul bianco */
  --ss-muto-scuro: #AFC0E8;        /* testo secondario su notte · 10,0:1 */
  --ss-logo-stile: italic;
  --ss-logo-peso: 800;
  --ss-logo-larghezza: 112%;
  --ss-voce-peso: 750;
  --ss-voce-larghezza: 100%;
  --ss-maiuscole: none;            /* «Super Shot», «Gioca», «Sfida un amico» */
  --ss-raggio: 0.93cqh;            /* 10 px */
  --ss-t-esito: 21.3cqh;           /* 230 px, corsivo */
  --ss-t-gioca: 8.89cqh;           /* 96 px, corsivo */
  /* fuoco: fondo arancio, testo notte, si alza */
  --ss-fuoco-fondo: var(--ss-accento);
  --ss-fuoco-testo: var(--ss-scuro);
  --ss-fuoco-alza: 2.04cqh;        /* 22 px */
}
.ss-arco .ss-voce.fuoco { background: var(--ss-fuoco-fondo); color: var(--ss-fuoco-testo);
  transform: translateY(calc(-1 * var(--ss-fuoco-alza))); transition: transform var(--ss-dur-fuoco) var(--ss-curva); }

/* B · Riga (terra rossa) */
.ss-riga {
  --ss-primo: #B5412A;             /* terra: campo, GIOCA, fondo della fine · bianco sulla terra 5,6:1 */
  --ss-accento: #E9F25C;           /* pallina: SOLO power shot, solo su scuro · bruno sulla pallina 14,4:1; sul bianco 1,2:1 */
  --ss-scuro: #241713;             /* bruno: testi, piastre, voce a fuoco · bianco sul bruno 17,4:1 */
  --ss-scuro-2: #3E2A23;
  --ss-chiaro: #F4ECE6;            /* sabbia: voci a riposo, muro · bruno sulla sabbia 14,9:1; terra sulla sabbia 4,8:1 */
  --ss-muto: #6E5A52;              /* testo secondario su chiaro · 6,5:1 sul bianco */
  --ss-muto-scuro: #D9C3B8;        /* testo secondario su bruno · 10,3:1 */
  --ss-logo-stile: normal;
  --ss-logo-peso: 900;
  --ss-logo-larghezza: 75%;
  --ss-voce-peso: 900;
  --ss-voce-larghezza: 75%;
  --ss-maiuscole: uppercase;       /* «SUPER SHOT», «GIOCA», «SFIDA UN AMICO» */
  --ss-raggio: 0.37cqh;            /* 4 px */
  --ss-t-esito: 25.93cqh;          /* 280 px */
  --ss-t-gioca: 13.89cqh;          /* 150 px */
  --ss-t-voce: 3.15cqh;            /* 34 px: lo stretto regge una misura in più */
  /* la riga: spessore 0,08 em, distanza dal testo 0,16 em, segno di centro largo quanto la riga e alto 0,1 em */
  --ss-riga-spessore: 0.08em;
  --ss-riga-distanza: 0.16em;
  /* fuoco: fondo bruno, testo bianco, bordo staccato */
  --ss-fuoco-fondo: var(--ss-scuro);
  --ss-fuoco-testo: var(--ss-bianco);
  --ss-fuoco-stacco: 0.56cqh;      /* 6 px di vuoto */
  --ss-fuoco-bordo: 1.2cqh;        /* fino a 13 px: bordo di 7 px */
}
.ss-riga .ss-voce.fuoco { background: var(--ss-fuoco-fondo); color: var(--ss-fuoco-testo);
  box-shadow: 0 0 0 var(--ss-fuoco-stacco) var(--ss-bianco), 0 0 0 var(--ss-fuoco-bordo) var(--ss-scuro); }
/* sul fondo terra (fine partita) il bordo è bianco e lo stacco è terra */

/* C · Punto (erba) */
.ss-punto {
  --ss-primo: #0D6B47;             /* erba: campo, GIOCA, fondo della fine · bianco sull'erba 6,5:1 */
  --ss-primo-2: #117A52;           /* strisce del taglio dell'erba, solo scena */
  --ss-accento: #E6F84E;           /* pallina: fuoco, power shot, il punto del nome · bosco sulla pallina 13,2:1; sul bianco 1,2:1 */
  --ss-scuro: #062A1C;             /* bosco: testi, piastre · bianco sul bosco 15,5:1 */
  --ss-scuro-2: #0F3D2A;
  --ss-chiaro: #EAF3EE;            /* prato: voci a riposo, muro · bosco sul prato 13,7:1 */
  --ss-muto: #4A665A;              /* testo secondario su chiaro · 6,3:1 sul bianco */
  --ss-muto-scuro: #A9C9B9;        /* testo secondario su bosco · 8,7:1 */
  --ss-logo-stile: normal;
  --ss-logo-peso: 800;
  --ss-logo-larghezza: 125%;
  --ss-voce-peso: 750;
  --ss-voce-larghezza: 110%;
  --ss-maiuscole: none;            /* tutto minuscolo: «super shot», «gioca», «sfida un amico» */
  --ss-raggio: 2.59cqh;            /* 28 px; piastre 24 px, pulsanti a pillola */
  --ss-t-esito: 20cqh;             /* 216 px */
  --ss-t-gioca: 8.7cqh;            /* 94 px */
  --ss-punto: 0.35em;              /* diametro della pallina dopo il nome; sul chiaro è verde erba, sullo scuro gialla */
  /* fuoco: fondo pallina, testo bosco, si allarga */
  --ss-fuoco-fondo: var(--ss-accento);
  --ss-fuoco-testo: var(--ss-scuro);
  --ss-fuoco-scala: 1.07;
}
.ss-punto .ss-voce.fuoco { background: var(--ss-fuoco-fondo); color: var(--ss-fuoco-testo);
  transform: scale(var(--ss-fuoco-scala)); transform-origin: 50% 100%; transition: transform var(--ss-dur-fuoco) var(--ss-curva); }
```

Il logotipo in CSS, quando non si usa l'SVG:

```css
.ss-logo { font-family: var(--ss-display); font-style: var(--ss-logo-stile); font-weight: var(--ss-logo-peso);
  font-stretch: var(--ss-logo-larghezza); text-transform: var(--ss-maiuscole); letter-spacing: -0.02em; }
```

## Caratteri e licenze

| Carattere | Uso | Licenza | Nel gioco oggi |
|---|---|---|---|
| Mona Sans (GitHub) | logotipo, titoli, voci, numeri | SIL Open Font License 1.1, nome riservato «Mona» (`OFL-mona-sans.txt`) | sì, diritto: `natpf-tennis/fonts/mona-sans-latin-variabile-normal.woff2` (98 KB, larghezza 75–125, peso 200–900). **Il corsivo no**: serve solo per A (file latin variabile di Google Fonts, 105 KB scaricati il 02/12) |
| Figtree | testi | SIL Open Font License 1.1 (`natpf-tennis/fonts/OFL-figtree.txt`) | sì, pesi 500–800 |

I logotipi SVG sono contorni dei glifi, non contengono il carattere: si possono usare senza incorporare file. Restano
derivati da un carattere OFL, quindi la licenza è accanto ai file. Nessun nome «Mona» usato per file modificati.

## Immagini

- I personaggi sono le fotografie dei modelli 3D del gioco già caricate dall'agente precedente nel suo artifact,
  copiate nel nuovo: Aura di fronte, Aura di spalle, Fulmine. Una quarta foto (un altro personaggio) è stata copiata ma
  non usata.
- Campo, righe, rete, traiettoria, icone e marchi sono SVG e CSS fatti a mano. Nessuna immagine generata, nessun
  servizio a pagamento.

## Cosa è verificato e cosa no

- Verificato:
  - gli SVG dei logotipi e delle icone aperti come `<img>` in Chromium in locale e guardati: forme giuste, nessuna
    sovrapposizione (corretta la distanza tra riga e lettere in B);
  - le larghezze dei testi principali (logotipi, esiti, voci della striscia) calcolate dalle metriche di Mona Sans per
    ogni peso e larghezza: dopo le correzioni stanno nei loro spazi. «Sfida un amico» va a capo su due righe in A e C,
    di proposito.
- Non verificato:
  - **le tavole nel visualizzatore di claude.ai**: la regola del tipo Design dice di non aprirle né fotografarle senza
    richiesta. Le misure sono calcolate, non viste. Può esserci un testo che va a capo diversamente dal previsto;
  - contrasti **calcolati** con la formula WCAG 2.1 dai valori esadecimali, non misurati su uno schermo. Sulla TV cambiano
    con pannello, luce e modalità immagine;
  - la lettura da 3 m su una TV vera, il fuoco con le frecce e con il puntatore, le animazioni (descritte nei token,
    non costruite);
  - il nome del personaggio nella foto «Fulmine»: dedotto dal fulmine sulla maglietta;
  - gli stati di Energia sotto 0,5 e 0,25 («Affaticato», «Stanco»): restano le parole del gioco, il colore d'allarme
    per ciascuna direzione non è disegnato;
  - il corsivo di Mona Sans dentro il programma Windows (serve solo se si sceglie A).
- Non usato: il design system esistente «Super Shot · Design system» (https://claude.ai/artifact/2Y6z1NYiNLZDuvWpAARn17)
  è quello della proposta K scartata; non è stato toccato. Va rifatto sulla direzione scelta.

## Domande per l'utente

1. Quale direzione: A · Arco, B · Riga o C · Punto?
2. Il nome si scrive «Super Shot» (A), «SUPER SHOT» (B) o «super shot» (C)?
3. Va bene che le tre schermate restino quelle del prototipo, con solo il colore e i caratteri cambiati?
