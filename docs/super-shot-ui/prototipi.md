# Super Shot · prototipi navigabili delle tre direzioni (consegna)

Passi 1 e 2 del brief (`brief.md`), costruiti con il metodo di Claude Code Game Studios: brief → art bible breve
(`direzioni.md`) → prototipi → controllo nel browser → giudizio dell'utente. **Non ancora giocati da una persona.**

## Dove sono e come si aprono

- Pagina pubblicata (privata, va condivisa dal menu Condividi): https://claude.ai/artifact/WfJFkYT3mBS4wtbzzGQiUa

- Codice: `natpf-tennis/prototipi/super-shot-ui/` (pagina `index.html`, guscio `app.js`, scena 3D `scena.js`, una
  direzione per file: `dir-a.js`, `dir-b.js`, `dir-c.js`; modelli e ritratti dei personaggi in `media/`, copiati dal gioco).
- In locale serve un server qualunque e la connessione a internet (Three.js 0.160 e i caratteri arrivano dal CDN):

```bash
cd natpf-tennis/prototipi/super-shot-ui && python3 -m http.server 8000
```

  poi `http://localhost:8000`. Con `#b-menu`, `#c-partita` e simili si parte da una direzione e da una schermata.
- Non tocca il gioco: nessun file di `natpf-tennis/src`, nessuna build, la fiera e Super Shot restano come sono.

## Le tre direzioni in breve

- **A · Street Arena** (`dir-a.js`): cortile di notte con rete metallica, insegna al neon e fari; voci come insegne
  inclinate che si accendono una alla volta; schermata VS divisa in diagonale prima della partita; tabellone dritto.
  Riferimento MagpUI: «Glowing Spotlight Mobile Tab Bar» (la voce a fuoco si accende con un fascio di luce).
- **B · Regia** (`dir-b.js`): stadio vuoto di sera con tribune, torri di luce e pulviscolo; niente riquadri, una parola
  enorme per schermata, barre del cinema; puntando una voce del menu la camera va su ciò che rappresenta; titoli di testa
  prima della partita; tabellone sottile come in una diretta. Riferimento MagpUI: «Chrome 3D Logo Dive Into App» (la
  camera entra nel logo e arriva nell'app).
- **C · Giocattolo** (`dir-c.js`): il campo è una tavola spessa su un tavolo crema con palline giganti e un tubo; GIOCA è
  una pallina gigante, le voci sono pillole e blocchi di plastica che cadono e rimbalzano; tabellone a palette, Super Shot
  come tubo di palline, coppa e gettoni a fine partita. Riferimento MagpUI: «Radial app launcher» (gli oggetti arrivano
  uno dopo l'altro con un rimbalzo).

## Cosa c'è

- Barra di revisione: direzione A · Street Arena, B · Regia, C · Giocattolo; «Vai a» una schermata; Ricomincia; Riduci
  movimento; mostra o nascondi il telefono simulato.
- TV 1920 × 1080 scalata alla finestra, con la scena 3D vera (campo, rete, gli 11 personaggi del gioco con una posa fatta
  sulle ossa: braccia, colpo, esultanza, delusione) e l'interfaccia davanti.
- Schermate: avvio, collega il telefono (QR, Attiva, Punta e tocca, «Eccoti!»), menu, scelta del personaggio, Pronti
  (contro il computer, In due qui, Sfida un amico con invito e stato dell'amico simulato), passaggio in campo, partita
  (tabellone, chi serve, barra Super Shot, messaggi di punto e game, colpo Super Shot), pausa con «Lascia la partita»
  confermato, fine partita con statistiche, livello e classifica di oggi, rivincita; Allenamento, Minigiochi, Spogliatoio,
  Classifiche e Opzioni portano a una pagina «Prossimamente» (si disegnano nella direzione scelta).
- Telefono simulato per ogni direzione: inquadra, Attiva, punta e tocca, telecomando (tocco = conferma, trascinamento =
  polso, tocco lungo = ricentra, Indietro), racchetta (tocco = colpo, Super Shot, Pausa).
- Puntatore con calamita: il cursore viene tirato verso la voce vicina, la voce si accende, il telefono «vibra»; parte
  sempre sull'azione principale della schermata. Mouse, frecce, Invio, Esc e Spazio funzionano come riserva.
- La partita gioca da sola; Spazio o il tocco sulla racchetta rendono «perfetto» il colpo e caricano il Super Shot.

## Controllo prima della consegna

Prove con Chromium senza scheda video (SwiftShader), TV a 1920 × 1080:
- ogni schermata di ogni direzione fotografata e guardata; corretti inquadrature, testi tagliati e sovrapposizioni;
- percorso completo come un utente in A, B e C (stesso copione): clic sull'avvio → telefono (inquadra, Attiva, tocco) → menu con il fuoco su
  GIOCA → Invio → trascinamento sul tappetino del telefono (il cursore va sulle tessere) → mouse su un personaggio
  (anteprima 3D) → clic → Pronti → Invio → schermata VS → partita con colpi (punti contati) → Esc (pausa) → Lascia la
  partita (conferma con il fuoco su «No, resto») → Esc (si riprende). Nessun errore nella console in nessuna delle tre;
- pagina a larghezza di telefono (400 px): nessuno scorrimento orizzontale;
- caricamento dei modelli dalla copia in base64 della pagina pubblicata (vedi sotto): 11 modelli, nessun errore.

## Il brief, voce per voce

| Voce del brief | Stato |
|---|---|
| Guscio comune: schermate collegate, puntatore, cambio di direzione al volo | costruito |
| Primo avvio e collegamento del telefono | costruito (QR di prova, non si legge) |
| Menu principale e scelta del modo | costruito |
| Scelta del personaggio e lobby «Pronti» | costruito (amico e Giocatore 2 simulati) |
| In partita: tabellone, chi serve, colpo speciale, pausa | costruito (partita simulata, non il gioco vero) |
| Fine partita e rivincita | costruito |
| Pagina del telefono: telecomando e racchetta | costruito come telefono simulato |
| Telefono come puntatore vero | non valutato: serve la prova col telefono (passo 5 del brief) |

## Limiti e cose non verificate

- La pagina pubblicata non è stata aperta nel visualizzatore di claude.ai da qui: se la scena 3D non compare, va detto.
  Il servizio delle pagine non accetta i file `.glb`: nella pagina pubblicata i modelli sono copie in base64
  (`media/<id>.glb.txt`, con `media/formato.txt` = «txt»), generate al momento e non salvate nel repository.
- Regia usa ombre del testo molto sfumate e luci volumetriche: nel disegno software è molto più lenta delle altre due; va
  vista su un PC con scheda video e su una smart TV prima di sceglierla.

- Telefono, rete, amico e Giocatore 2 sono simulati; il QR è un disegno.
- Non provato su una TV vera, su un PC con scheda video né con un telefono vero: la fluidità vista qui è quella del disegno
  in software.
- I personaggi non hanno le movenze del gioco: la posa è semplice (braccia, colpo dritto, esultanza).
- Su iPhone il telefono vero non vibra (Safari non lo permette): la calamita resta solo visiva.

## Giudizio (domande del metodo, una direzione alla volta)

1. L'ipotesi era: «una di queste direzioni fa venire voglia di giocare dal divano e il telefono come puntatore basta».
   Regge? Confermata, in parte o no?
2. Il momento migliore, preciso.
3. Il momento peggiore, preciso.
4. Una sorpresa, bella o brutta.
5. Verdetto per ogni direzione: avanti, cambia strada o scarta, e una frase sul perché. Va bene anche un misto (per esempio
   il menu di A con il passaggio in campo di B).
