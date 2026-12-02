# Ripresa del lavoro sull'identità di Super Shot (01/12/2026, sera)

Branch: `claude/exciting-hawking-dvrad4`. Il lavoro si è interrotto per il limite d'uso: questo file dice dove si è e
cosa fare dopo.

## Fatto e pubblicato
- Fasi 0-4 (domande, audit, ricerca su Apify, dieci direzioni): `consegna.md`. Pagine: dieci direzioni
  https://claude.ai/artifact/2ApmUWB1viVMn5RmhGrgbW · riferimenti https://claude.ai/artifact/JJMZxYnhQzNKvqAHuQYW7i
- Scelta dell'utente: **A · Diretta, J · Stadio, I · Studio**, da sviluppare «con le diverse sezioni fino a provare un match».
- Motore comune del percorso: `natpf-tennis/prototipi/super-shot-percorso/` (`LEGGIMI.md`): 15 schermate con modelli di
  base, dati veri del gioco, telefono simulato con la struttura del prototipo C, partita giocabile a tempismo. Provato nel
  browser da avvio a fine partita con la direzione A provvisoria.

## Aggiornamento (01/12, sera): percorso completo e pubblicato
A, J e I complete su tutte le 15 schermate, pagina https://claude.ai/artifact/JZR5UK8U7SAZu5sLwsHdUB. Si aspetta il giudizio
dell'utente sulle tre direzioni sviluppate.

## (storico) In corso al momento dell'interruzione
- Tre agenti stavano scrivendo `d/a.js`, `d/j.js`, `d/i.js` del percorso (ognuno con tutte le schermate, HUD, telefono e
  scene). I file salvati possono essere a metà: vanno controllati.

## Prossima azione esatta
1. Server: `cd natpf-tennis/prototipi && python3 -m http.server 8770`.
2. Per ogni direzione (a, j, i): `node natpf-tennis/prototipi/super-shot-identita/strumenti/perc-prova.mjs <lettera>
   <cartella>` (scatti di tutte le schermate e partita automatica; errori della console). Guardare gli scatti; completare
   o correggere il file della direzione dove manca qualcosa (contratto e schermate in `super-shot-percorso/LEGGIMI.md`;
   punto di partenza di ogni direzione: `super-shot-identita/d/<lettera>.js`).
3. Pubblicare la pagina del percorso (cartella con `index.html`, `motore.js`, `partita.js`, `base.js`, `dati.js`,
   `scena.js`, `icone.js`, `d/`, e le copie in base64 dei modelli in `media/` come in `strumenti/prepara-pubblicazione.sh`),
   aggiornare `consegna.md`, commit e push, consegnare il link all'utente.
