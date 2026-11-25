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
