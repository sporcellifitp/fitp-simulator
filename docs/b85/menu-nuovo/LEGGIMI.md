# B85.11 · Menu nuovo «Campo base» · prototipo nel gioco (25/11/2026, sera)

Richiesta dell'utente: «Ma non ti avevo chiesto redesign del menu del gioco?» → «Prototipo nel gioco». La struttura è
quella approvata del progetto (`docs/b85/progetto.md` §3.1, risposte del §0.2): **una pagina sola** al posto di menu, «Con
chi giochi», «Con cosa giochi», «Collega» e «Pronto». Zone: in alto marchio e comandi; a sinistra la **racchetta** (casa:
telefono e QR, «Senza telefono»; fiera: chi gioca adesso e i telefoni dello stand); a destra la **scena** con i personaggi
3D veri nell'arena (Tu VS Avversario, nastro dei ritratti, modalità, velocità, durata, «Altre scelte»); in basso «Altro»
(Allenamento, Minigiochi, Record) e l'azione (casa: «Sul telefono: Sono pronto» o Gioca; fiera: Gioca).

![tavola](tavola.jpg)

Due stili:
- **A · Arena neon**: scuro, contorni che brillano, verde palla per la scelta e l'azione, aura sul tuo personaggio.
- **B · Sticker pop**: carta chiara, bordo nero e ombra piena, scritte e schede inclinate, colori a blocchi.

Come si apre: `?menu=nuovo` (stile A) o `?menu=nuovo-b`, con `&edizione=torino-2026` (fiera) o `&edizione=generico`
(casa); solo nel server di sviluppo e nel programma Windows (dove ci sono i personaggi 3D). Codice:
`natpf-tennis/src/natpf/natpf_campo_base.js`, `natpf-tennis/natpf-campo-base.css`; foto con `campo-base.mjs`.

È un **prototipo da guardare**: il nastro dei personaggi e le scelte cambiano davvero (i personaggi in scena cambiano), il
QR è vero, ma telefono, «Altre scelte», Allenamento, Minigiochi, Record e i comandi in alto non sono collegati; «Gioca»
porta alla pagina «Pronto per la partita» di oggi. Prove: 8 foto (due stili × fiera/casa × 1280×720 e 1024×600), nessun
errore di pagina, nessuno scorrimento. Non visto: GPU vera, ledwall, Android, telecomando dello staff.

## B85.12 · Stile B «Sticker pop» scelto e collegato (26/11)

L'utente ha scelto **B · Sticker pop** (ora lo stile di base: `?menu=nuovo`; A resta con `?menu=nuovo-a`). La pagina è
collegata davvero:
- **si vede al posto del menu principale** (e della pagina della fiera con la modalità dello stand); le altre pagine
  (Minigiochi, Record, Opzioni, Collega, Partita, fine partita) restano quelle di oggi e, tornando al menu, il Campo base
  ricompare;
- **Modalità** Da solo / In due qui / A distanza = CPU / stesso schermo / due computer della lobby; **Velocità** Lenta /
  Media / Veloce = Bambino / Ragazzo / Adulto (spenta con due persone); **Durata** = 1 game / al meglio di 3 / di 5;
- **personaggi**: il nastro sceglie il tuo, l'avversario è un altro; restano in campo nella partita;
- **racchetta** (casa): QR vero della pagina «Collega» (si rinnova con il codice monouso), stato del telefono; con mouse o
  webcam i comandi; «Senza telefono ›» / «Usa il telefono ›». **Fiera**: visitatore, nome, telefoni dello stand con lo stato
  e la batteria della pagina della fiera;
- **Gioca ›** avvia la partita (spento con il perché finché il telefono non è pronto); **Altro** e **Come si gioca, ⚙,
  schermo intero** aprono le pagine di oggi.

Prova nel browser `campo-base-flusso.mjs` (casa e fiera): 11/11 OK, nessun errore. Ancora da fare: due telefoni con «In
due qui» (due QR), «A distanza» (codice d'invito), telecomando dello staff, accenderlo di base al posto del menu.

![casa](img/b-collegato-casa.jpg) ![due qui](img/b-collegato-due-qui.jpg) ![fiera](img/b-collegato-fiera.jpg)

## B85.13 · Completato e acceso di base (26/11)

Scelta dell'utente: «Completa e accendi». Il Campo base ora **è il menu**, in tutte le edizioni:
- **acceso di base** (stile B); `?menu=vecchio` rimette il menu di prima, `?menu=nuovo-a` lo stile A. Nel browser comandato
  dalle prove automatiche (`navigator.webdriver`) senza parametro resta il menu di prima, perché le ~100 prove di
  `tools/e2e/` passano da lì (le pagine dietro sono le stesse); il Campo base si prova con `?menu=nuovo`
  (`campo-base-flusso.mjs`);
- **senza personaggi 3D** (web, Cloudflare): stessa pagina, nastro nascosto, in campo i tennisti di sempre;
- **In due qui** (casa): due QR piccoli, uno per telefono (`ui.split`, gli stessi della pagina «Collega» dello stesso
  schermo), stato di ognuno, «Nomi, mani e aiuto ›» apre la pagina «Collega»; Gioca aspetta che siano pronti tutti e due;
- **A distanza** (casa): QR del link d'invito, codice della stanza, stato del Player 2, «Link da mandare»; Gioca aspetta che
  entri il Player 2;
- **telecomando dello staff**: «Gioca» fa il Gioca del Campo base; frecce e OK (e la tastiera) passano sui suoi pulsanti
  (`natpf_lobby._tiles`), Invio senza fuoco = Gioca;
- il CSS è collegato in `index.html` (il modulo non importa più il foglio: si prova in node).

Prove: `campo-base-flusso.mjs` casa 1280×720 17/17 OK, fiera 1024×600 14/14 OK, nessun errore di pagina; gioco
2112/2112 (4 test nuovi in `test/natpf-b85-campo-base.test.mjs`), sito 347/347, build ok; `natpf-menu.mjs` 75/75.
`natpf-telecomando.mjs` 2/3 **anche senza queste modifiche** (si ferma prima, aspettando il pannello dello staff: rotta da
prima, da guardare a parte). Non visto: telefono vero, due telefoni veri, partita a distanza vera, GPU vera, ledwall.

![due qui](img/b-due-qui-qr.jpg) ![distanza](img/b-distanza.jpg) ![fiera 1024](img/b-fiera-1024.jpg)

Senza personaggi 3D (zip Cloudflare 2026-11-26.1 estratto, `?menu=nuovo`): nastro nascosto, tennisti di sempre, nomi
«Tu» / «Avversario» (etichette piccole tolte, erano doppie). ![web](img/b-web-senza-3d.jpg)
