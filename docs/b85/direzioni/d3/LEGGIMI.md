# d3 «Pittogrammi» · i segnali del campo

Direzione grafica 3 del B85 (brief: `../brief.md` §6.C). Proposta, il gioco non cambia.

- **Tavola riassuntiva:** `tavola.jpg` (1920 di larghezza, fatta da `tavola.html`).
- **Schermate** della nuova struttura (`schermate/*.html`, foto in `img/schermate-*.jpg`): campo base prima volta e chi
  torna (anche 1024 × 600), prova in campo, partita con il perché del punto (anche 1024 × 600), fine partita a casa,
  pagina dell'operatore all'evento, ledwall 1920 × 1080, telefono 390 × 844 (pronto e in partita). Sfondi: fotografie
  vere della scena con il prototipo dei personaggi iniettato (`img/sfondi-*.jpg`). A differenza di d1 e d2, le pagine
  usano solo file del repository (sfondi, caratteri in `fonts/`, `schermate/qrcode.js`): si aprono così come sono.
- **Sistema:** `schermate/d3.css` (colori, cartelli con l'angolo tagliato, tasti, tessere, stato del telefono) e
  `schermate/pagina.js` (pittogrammi, segni dei giocatori ▲ ● ◆ ■, QR vero su bianco).
- **Personaggi:** prototipo three.js in `proto/` (`pittogramma.js`, `personaggio.html`); immagini generate in `img/img-hf-*`
  (id in `higgsfield-jobs.txt`), foto del prototipo in `img/proto-p-*`, prova della sagoma `img/proto-p-sagoma.jpg`.
- **Rifare le foto:** `node docs/b85/direzioni/d3/foto.mjs [nomi | tutte]` dalla radice del repository (Playwright
  globale o `PLAYWRIGHT_DIR`; `natpf-tennis/node_modules` installati per three.js).

Misurato (25/11): prototipo con 4 personaggi a 1280 × 720 in SwiftShader: 246 chiamate di disegno, 23.292 triangoli,
170 parti, 71 contorni. Caratteri: Barlow e Barlow Condensed, già nel gioco (0 KB in più). Non provato: telefono vero,
ledwall, GPU vera, Android, animazioni, lettura dal vivo a 4 m.
