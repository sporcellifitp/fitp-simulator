# Super Shot · brand identity, proposta K «Centrale» (02/12/2026) · SCARTATA

> **Scartata dall'utente (02/12, sera)**: «La brand identity non mi piace per niente. È tutto da rifare, non voglio legarmi
> al concetto di telefono, voglio tenerlo semplice e pulito.» Vale anche per le alternative L e M. Si rifà da zero in
> `semplice/`. Da qui resta solo Mona Sans, già scelto e nel gioco. Questo file serve per sapere cosa evitare.

Richiesta: rifare la brand identity completa di Super Shot (edizione per casa, generica) con gli strumenti di design di
Claude, partendo da J · Stadio e dalle scelte già fatte (`../scelte-percorso.md`, `../identita/consegna.md`). Cambia solo
la grafica: motore, gesti, telefono, potenza, energia, coreografie, personaggi 3D, sblocchi, testi e voce restano quelli
del gioco (`CLAUDE.md`, «fondamenta del gioco»). Niente codice del gioco, niente prototipi, niente commit: solo questa
cartella.

## Dove guardare (artifact privati)

- **Brand identity**, artifact di tipo Design: https://claude.ai/artifact/MqVi3dmXB972G6QTQw26aQ
  Sedici tavole 1920 × 1080 (il post è 1080 × 1350):
  1. Posizionamento e personalità (`#artboard-Main`)
  2. Stemma: versioni e costruzione (`#artboard-Logo`)
  3. Stemma: usi corretti e sbagliati (`#artboard-LogoUsi`)
  4. Colori e contrasti (`#artboard-Colori`)
  5. Tipografia (`#artboard-Tipografia`)
  6. Icone (`#artboard-Icone`)
  7. Componenti e stati di fuoco, puntatore del telefono (`#artboard-Componenti`)
  8. Movimento, con le animazioni dal vivo (`#artboard-Movimento`)
  9. Voce e tono (`#artboard-Voce`)
  10. Menu (`#artboard-Menu`)
  11. Partita con tabellone, Potenza ed Energia (`#artboard-Partita`)
  12. Fine partita (`#artboard-Fine`)
  13. Avvio e icona dell'app (`#artboard-Avvio`)
  14. Post social 4:5 (`#artboard-Social`)
  15. Alternativa L · Bordocampo (`#artboard-AltL`)
  16. Alternativa M · Colpo pieno (`#artboard-AltM`)
- **Design system**, artifact di tipo Design System: https://claude.ai/artifact/2Y6z1NYiNLZDuvWpAARn17
  - `README.md`: il brand book in breve.
  - `tokens.json`, con due temi: «chiaro» per menu e schermate, «notte» per pausa, avvio e sovrimpressioni.
  - sette componenti con anteprima e guida: Tessera, Pulsante, Sovrimpressione, Targa, Tabellone, Barra, Puntatore.
  - i loghi.
  - la copertina.
- **File qui**: `stemma/` con sei SVG: stemma positivo, negativo e a un colore, segno positivo e negativo, icona dell'app
  1024. Lo stemma incorpora un sottoinsieme di Mona Sans di 3 KB: le otto lettere di SUPER SHOT, licenza OFL, testo in
  `stemma/OFL-mona-sans.txt`. Il sottoinsieme ha il nome «SS Stemma», perché «Mona» è un nome riservato dalla licenza
  per le versioni modificate.

## La direzione in quattro frasi

Il centrale è in salotto: Super Shot è un torneo vero in diretta, giocato in casa con il telefono come racchetta. Il
segno nuovo è lo **stemma racchetta**: lo stemma rotondo da torneo di J diventa la testa di una racchetta, con SUPER e
SHOT sull'anello e la pallina lime al centro; il manico è un telefono. L'interfaccia resta bianca e notte come J, con la
grafica della diretta di A (tabellone, linguette tagliate a 12°) e il personaggio protagonista di I. La regola che la tiene
insieme è **«dove punti, si accende la linea»**: un solo modo di mostrare il fuoco, leggibile a 3 m e con il telefono come
puntatore. La tessera diventa notte, si alza e accende la linea lime in basso, come la linea di fondo del campo.

## Scelte e motivi

| Tema | Scelta | Perché |
|---|---|---|
| Posizionamento | «Il centrale è in salotto». Claim in inglese «PHONE UP. GAME ON.», sotto in italiano «Il telefono è la racchetta.» | Tiene insieme le tre cose piaciute: personaggio in campo, stemma da torneo, grafica da diretta. È sport e non duello. |
| Personalità | Sportivo, non serioso. Spavaldo, non aggressivo. Nitido, non una dashboard. Festoso, non neon. | Ogni coppia risponde a un «no» già detto dall'utente. |
| Stemma | Racchetta con il telefono come manico. Positivo, negativo, a un colore, segno senza scritte, icona. Griglia u = 8 su 240 × 360, area libera di 4u. | È l'unico segno che dice insieme il torneo e il modo di giocare. Resta riconoscibile a 48 px (icona di Windows). |
| Colore | Un colore, un compito: bianco e notte per l'interfaccia; lime solo per l'azione principale e per la linea del fuoco; arancio solo per il power shot; cielo, centrale e fuori solo per la scena; i colori dei personaggi solo come filetto. | Contro il «troppi colori, sembra un gioco da telefono». La palette è quella di J, ma ogni colore ora ha una regola. |
| Tipografia | Mona Sans (variabile in larghezza) per titoli, voci e numeri. Figtree per i testi. Khand resta il piano B. | Una famiglia sola per la parte sportiva: larga quando si festeggia, stretta (82 %) per le voci, più leggibile di Khand a parità di misura. Figtree c'è già nel pacchetto. |
| Componenti | Tessera, pulsante, sovrimpressione da diretta, targa del personaggio, tabellone, barre di Potenza ed Energia, puntatore con la calamita. Un solo raggio (6 px), ombre piene e mai sfocate. | Struttura di J e tabellone di A già scelti. Niente vetro, niente bagliori. |
| Fuoco | Tre segnali insieme: inversione a notte, alzata di 14 px, linea lime di 12 px dentro la tessera. Il puntatore rimpicciolisce quando si aggancia. | Si legge anche senza colore e da lontano. La linea lime sta su notte (14:1), non sul bianco (1,3:1). |
| HUD | Piastre notte con il binario notte 2. Potenza lime con la tacca arancio a 0,86; oltre la soglia la piastra diventa arancio e pulsa due volte. Energia verde, poi gialla, poi rossa, con la parola. | Le barre del prototipo erano lime su grigio chiaro, cioè 1,1:1. Sul binario scuro diventano 12:1. Dati e soglie restano quelli di `natpf_power_hud.js`. |
| Movimento | Partenza secca e arrivo morbido, con `cubic-bezier(.2,.8,.2,1)`. Taglio 240 ms, fuoco 150 ms, sovrimpressione 120 + 220 ms, camera 900 ms. Niente molle. Un solo momento orchestrato: il colpo d'avvio di 1,2 s. | Contro il cartoon da bambini (rimbalzi). Il rimbalzo è della pallina, in campo. |
| Voce | Interfaccia in italiano: tu, verbo davanti, tre parole. Voce del gioco in inglese, solo con le battute già registrate (`public/voce/`). | Regola del progetto. «POWER SHOT!» oggi è solo scritto: una clip nuova solo dopo la scelta di voce e costo. |

### Le due alternative brevi

- **L · Bordocampo**: più chiara ed elegante, da tennis della domenica in TV. Ha un logotipo largo con la pallina al
  posto della O e nessuno stemma. Il blu del campo è il colore del marchio. Archivio (OFL) come unico carattere.
  - Contro: perde lo stemma da torneo e rischia di sembrare un canale sportivo.
- **M · Colpo pieno**: più arcade. Ha fondi lime pieni e corsivo largo (Anybody, OFL); il segno è una pallina tagliata
  dalla velocità.
  - Contro: il lime non segnala più l'azione ed è la strada più vicina al «gioco da telefono».

## Token in CSS custom properties

Misure per la TV 1920 × 1080 convertite in `cqh` (1 cqh = 10,8 px) e `cqw` (1 cqw = 19,2 px). Valgono dentro il
contenitore `natpf` (`container-type: size`), mai `vw`/`vh` né `@media` per le misure. Prefisso `--ss-` per non scontrarsi
con le variabili di oggi del gioco.

```css
.ss-stadio {
  /* colori · interfaccia */
  --ss-bianco: #FFFFFF;          /* pannelli, striscia del menu */
  --ss-notte: #10131A;           /* testi, tessera a fuoco, piastre HUD · su bianco 18,6:1 */
  --ss-notte-2: #1C2230;         /* binari delle barre, superfici su notte */
  --ss-gesso: #E9EDF2;           /* tessere a riposo · notte su gesso 15,8:1 */
  --ss-chiuso: #DDE2E8;          /* tessere bloccate */
  --ss-muto: #566070;            /* testo secondario su chiaro · 6,4:1 su bianco, 5,4:1 su gesso */
  --ss-nebbia: #AEB8C8;          /* testo secondario su notte · 9,3:1 */
  --ss-testo-chiuso: #6B7584;    /* testo su --ss-chiuso, solo ≥ 24 px · 3,6:1 */
  /* colori · funzione (uno per compito) */
  --ss-lime: #C8F031;            /* SOLO azione principale e linea del fuoco · notte su lime 14,1:1; mai testo su bianco (1,3:1) */
  --ss-power: #FF5A1F;           /* SOLO power shot · notte su power 6,0:1 (bianco 3,1:1: evitare) */
  --ss-centrale: #2B6CD4;        /* campo e linguette d'informazione · bianco su centrale 5,0:1 */
  --ss-verde: #2DBE60;           /* collegato, Energia piena */
  --ss-giallo: #E9B824;          /* in attesa, Affaticato */
  --ss-rosso: #D9434A;           /* Stanco · su notte 2: 3,7:1 (grafica) */
  --ss-testo-errore: #C93A41;    /* errori su bianco · 5,0:1 */
  /* colori · scena (mai interfaccia) */
  --ss-cielo: #9FD3FF;
  --ss-cielo-alto: #86C4F7;
  --ss-cielo-basso: #E8F5FF;
  --ss-fuori: #2F9E5B;
  /* colori dei personaggi: solo filetti */
  --ss-pers-aura: #FF7A1F; --ss-pers-fulmine: #14B3E6; --ss-pers-treccine: #F2B416; --ss-pers-lavanda: #8E5CF0;
  --ss-pers-ricciolo: #FFD23A; --ss-pers-gamer: #E8403F; --ss-pers-skater: #4BB878; --ss-pers-bicolore: #6E9BEA;
  --ss-pers-blu: #2F66F0; --ss-pers-codini: #7DC242; --ss-pers-perline: #13A89A;

  /* caratteri */
  --ss-display: 'Mona Sans', 'Khand', 'Arial Narrow', sans-serif;
  --ss-testo: 'Figtree', 'Segoe UI', sans-serif;
  --ss-largo: 112%;              /* logotipo; 125% per esito e avvio */
  --ss-normale: 100%;            /* titoli */
  --ss-stretto: 82%;             /* voci, pulsanti */
  --ss-numeri: 80%;              /* tabellone, statistiche (con font-variant-numeric: tabular-nums) */
  --ss-t-esito: 15.56cqh;        /* 168 px, peso 900 */
  --ss-t-titolo: 8.89cqh;        /* 96 px, peso 900 */
  --ss-t-numero: 5.93cqh;        /* 64 px, peso 850 */
  --ss-t-claim: 5.74cqh;         /* 62 px, peso 900, corsivo */
  --ss-t-voce: 5.19cqh;          /* 56 px, peso 850, maiuscolo */
  --ss-t-corpo: 2.78cqh;         /* 30 px, Figtree 600 */
  --ss-t-etichetta: 2.22cqh;     /* 24 px, Figtree 800: il minimo sulla TV */

  /* spazi */
  --ss-sp-1: 0.74cqh;            /* 8 px */
  --ss-sp-2: 1.11cqh;            /* 12 px, tra tessere */
  --ss-sp-3: 1.48cqh;            /* 16 px */
  --ss-sp-4: 2.22cqh;            /* 24 px, imbottitura tessere */
  --ss-sp-5: 3.7cqh;             /* 40 px, imbottitura pannelli */
  --ss-sp-6: 5.93cqh;            /* 64 px */
  --ss-margine-x: 5cqw;          /* 96 px, area sicura */
  --ss-margine-y: 5cqh;          /* 54 px, area sicura */

  /* forme */
  --ss-r-piccolo: 0.37cqh;       /* 4 px */
  --ss-r-tessera: 0.56cqh;       /* 6 px: il raggio di tutto */
  --ss-bersaglio-min: 8.89cqh;   /* 96 px: altezza minima di ciò che si sceglie col telefono */
  --ss-icona: 5.19cqh;           /* 56 px; mai sotto 3.89cqh (42 px) */
  --ss-tratto-icona: 3.5;        /* su griglia 48 */
  --ss-linea-fuoco: 1.11cqh;     /* 12 px */
  --ss-alza-fuoco: 1.3cqh;       /* 14 px */
  --ss-striscia-menu: 26.3cqh;   /* 284 px */
  --ss-taglio: 12deg;            /* fine delle linguette da diretta */

  /* ombre piene, mai sfocate */
  --ss-sollevamento: 0 1.3cqh 0 rgba(16, 19, 26, 0.18);
  --ss-sollevamento-azione: 0 1.3cqh 0 #10131A;
  --ss-alone-power: 0 0 0 0.56cqh rgba(255, 90, 31, 0.35);

  /* movimento */
  --ss-curva: cubic-bezier(0.2, 0.8, 0.2, 1);
  --ss-dur-fuoco: 150ms;
  --ss-dur-taglio: 240ms;
  --ss-dur-linguetta: 120ms;
  --ss-dur-fascia: 220ms;
  --ss-dur-resta: 1200ms;
  --ss-dur-esce: 160ms;
  --ss-dur-power: 350ms;         /* × 2 pulsazioni */
  --ss-dur-camera: 900ms;
  --ss-dur-avvio: 1200ms;        /* il colpo d'avvio, una volta sola */
  --ss-dur-ridotta: 120ms;       /* riduci movimento o grafica bassa: solo dissolvenze */
}
```

Il fuoco, con questi token (esempio):

```css
.ss-tessera.fuoco {
  background: var(--ss-notte);
  color: var(--ss-bianco);
  transform: translateY(calc(-1 * var(--ss-alza-fuoco)));
  box-shadow: var(--ss-sollevamento);
}
.ss-tessera.fuoco::after { /* la linea */
  content: ""; position: absolute; inset: auto 0 0 0;
  height: var(--ss-linea-fuoco); background: var(--ss-lime);
}
```

## Caratteri (licenza libera, dentro il programma Windows senza rete)

| Carattere | Uso | Licenza | Nel pacchetto oggi | Peso misurato |
|---|---|---|---|---|
| Mona Sans (GitHub) | titoli, voci, numeri, logotipo | SIL Open Font License 1.1 | **no**, da aggiungere a `natpf-tennis/fonts/` con il testo OFL | variabile latin da Google Fonts: diritto 53 KB, corsivo 105 KB (scaricati il 02/12) |
| Figtree | testi | SIL OFL 1.1 | sì (`figtree-latin-500…800-normal.woff2`, B97.1) | 11 KB per peso |
| Khand | piano B se Mona Sans non convince | SIL OFL 1.1 | sì (`khand-latin-500…700-normal.woff2`) | 15 KB per peso |
| Archivo (alternativa L), Anybody (alternativa M) | solo nelle alternative | SIL OFL 1.1 | no | non misurato |

Il passo B97.1 ha già messo Khand e Figtree nel pacchetto. Se si sceglie K, Mona Sans prende il posto di Khand in `--d` di
`natpf-ss-stadio.css`. È un lavoro del gioco: va fatto con i test, dall'agente che lavora sul branch.

## Immagini usate

I personaggi delle tavole sono fotografie dei modelli 3D del gioco (`natpf-tennis/prototipi/super-shot-ui/media/*.glb`).
- Messi in posa con la scena del prototipo (`super-shot-identita/scena.js`): pose «eroe» e «pronto».
- Fotografati con sfondo trasparente in Chromium senza scheda video, poi caricati nell'artifact come webp. Sono 7 file da
  33-52 KB.
- Nessuna immagine generata, nessun servizio a pagamento.
- La posa «esulta» non c'è: con il movimento ridotto la scena la trasforma in «idle». Per questo Lavanda è ferma.
- Stadio, campo, tribune, icone e stemma sono SVG e CSS fatti a mano.

## Cosa è verificato e cosa no

- Verificato:
  - ogni tavola fotografata in locale con Chromium a 1920 × 1080: testi senza sovrapposizioni, dopo le correzioni;
  - gli SVG dello stemma aperti come `<img>`, con il carattere incorporato che si vede.
- Non verificato:
  - le tavole nel visualizzatore di claude.ai: la regola del tipo Design dice di non controllarle;
  - il design system nella sua pagina, comprese copertina e anteprime;
  - nel design system, gli SVG risultano più leggeri dopo il caricamento (1,9 KB invece di 5,9 KB): forse il carattere
    incorporato è stato tolto, e allora SUPER/SHOT si vedono in Arial Black. I file di `stemma/` sono quelli completi.
- Contrasti: **calcolati** con la formula WCAG 2.1 dai valori esadecimali, non misurati su uno schermo. Sulla TV cambiano
  con pannello, luce e modalità immagine.
- Leggibilità dal divano a 3 m, puntatore del telefono con la calamita, movimento e prestazioni: non provati su TV, PC
  con scheda video o telefono vero.
- Mona Sans: non provato nel gioco. Mancano anche la resa nel programma Windows e il confronto dal vivo con Khand sulla TV.
- Il «colpo d'avvio» e la clip «POWER SHOT!» sono proposte: la prima va costruita in codice, la seconda non esiste.

## Domande aperte per l'utente

1. K · Centrale va bene come direzione, o preferisci L (più chiara, senza stemma) o M (più arcade)?
2. Lo stemma racchetta con il telefono come manico ti piace, o vuoi tenere lo stemma rotondo di J?
3. Mona Sans al posto di Khand: si cambia nel gioco (circa 160 KB in più nel pacchetto) o si resta su Khand?
4. Il claim resta «PHONE UP. GAME ON.» in inglese?
5. La voce «POWER SHOT!»: vuoi una clip nuova? Prima vanno scelti modello e costo.
6. Le piastre del HUD diventano scure (notte) invece che bianche: va bene per la partita?

## Scelte dell'utente (02/12/2026, sera)

1. Direzione (K, L o M): **ancora da guardare**. L'utente guarda le tavole con calma.
2. Stemma: **niente telefono nel segno**. Parole dell'utente: «Non voglio legarmi al telefono quanto alla mobilità». Lo
   stemma racchetta con il manico a telefono è scartato: il segno deve parlare di movimento, non del telefono. Va
   ridisegnato prima di portarlo nel gioco.
3. Carattere: **Mona Sans** al posto di Khand. Fatto nel gioco con lo stile «Stadio»: file variabile in peso e larghezza
   `natpf-tennis/fonts/mona-sans-latin-variabile-normal.woff2` (98 KB, OFL), voci strette all'82 %, GIOCA al 75 %. Khand
   resta di riserva.
4. HUD: **piastre scure** (blu notte) per Potenza ed Energia, da fare nel passo B97.5.

