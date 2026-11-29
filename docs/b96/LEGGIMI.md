# B96 · Revisione UX e navigazione di Super Shot (29/11/2026)

Prodotto: **ONLINE** (Super Shot, edizione generica, web e installer Windows). La fiera resta identica. Richiesta dell'utente:
prompt «REVISIONE COMPLETA DELLA UX, DELLA NAVIGAZIONE E DELLA USER STORY MAP DELLA PIATTAFORMA» (29/11). Gameplay, fisica e
riconoscimento dei gesti **non si toccano** (`natpf_gestures.js`, `swing-detect.js`, `classifyPhoneShot`, `learnSpecials`).

## 1. Audit dell'esperienza di oggi (dal codice, tre analisi del 29/11; C = confermato nel codice, P = probabile)

### Come è fatto

- Pagina unica (`index.html`), nessuna rotta: niente `pushState`/`popstate`/hash/`beforeunload` (C). Gli «indirizzi» sono
  parametri letti una volta (`?room=AT-XXXX&role=p2&net=p2p` per l'invito, `racchetta.html#s=…&k=…` per il telefono).
- Super Shot (`natpf_super_shot.js`) ridisegna solo 4 viste (menu, «Chi gioca», «Pronti a giocare», Spogliatoio) sopra la
  lobby vecchia (`natpf_lobby.js`, passi menu/mode/controller/connect/match), che resta dietro e guida le altre pagine.
- Niente server nostro: telefono e sfida tra due computer passano dal server pubblico di PeerJS; il computer che invita è
  l'host e tiene la «stanza» nella sua pagina (`natpf_p2p.js`, `scripts/match-relay.mjs`, codice `AT-XXXX`).
- Il telefono si collega con un QR monouso (token che scade in 5 minuti, ruota a ogni abbinamento); la «calibrazione» di
  base nel generico è automatica in circa 1 s (modo `play`), poi gli scambi di prova («Allenati un po'!»).

### Problemi (priorità: P0 bloccante, P1 importante, P2 usabilità, P3 rifinitura)

| # | Problema | Dove | P |
|---|---|---|---|
| 1 | Schermo intero al primo tasto o clic (anche durante l'intro): poi non si condivide il link né si esce facilmente | `natpf_screen.js:156,300` | P1 → **fatto B96.2** |
| 2 | Tasto indietro del browser o ricarica in partita: si esce o si perde la partita senza avviso | nessuna history, nessun `beforeunload` | P0 |
| 3 | «Pronti a giocare» dice «Apri la pagina e tocca «Collega»», ma sul telefono quel pulsante non c'è (c'è «Attiva i sensori») | `natpf_super_shot.js:368` | P0 |
| 4 | Errori della stanza (rete, stanza non creata) mai mostrati in Super Shot: «Preparo la stanza…» per sempre | `natpf_super_shot.js:380` vs barra nascosta `natpf_lobby.js:879` | P0 |
| 5 | Codice inesistente o host chiuso: l'amico aspetta 20 s «Mi collego…», poi un messaggio vago | `natpf_versus.js:34`, `natpf_p2p.js:289` | P1 |
| 6 | QR dell'invito accanto al QR del telefono: l'host lo inquadra con il telefono e apre la pagina dell'amico sul telefono | `natpf_super_shot.js:358` | P1 |
| 7 | «Copia il link» senza conferma (fallisce in silenzio); nessun «Condividi» in Super Shot | `natpf_super_shot.js:674` | P1 |
| 8 | L'amico che apre il link vede il foglio vecchio «Sei il Player 2» con la lobby vecchia dietro, non una schermata di Super Shot | `natpf_ui.js:288-296,349` | P1 |
| 9 | Il sito si apre e «si gioca» anche dal telefono, che invece è solo la racchetta | nessun controllo (solo `onPhone()` per l'ospite) | P1 |
| 10 | «Telefono pronto» appena i sensori sono accesi, ma per giocare serve lo stato «pronto» | `natpf_super_shot.js:288,365,407` | P1 |
| 11 | Calibrazione e scambi di prova a ogni partita per lo stesso telefono (niente memoria del dispositivo) | `natpf_phone_racket.js:1296-1320`, `natpf_ui.js:668-677` | P1 |
| 12 | Ricaricata la pagina del gioco o chiusa quella del telefono: nessun modo di riprendere se non un nuovo QR | `pairing.js:52-54` | P1 |
| 13 | Host che ricarica: torna al menu in «Contro il computer»; cambiare modo chiude la stanza senza dirlo | `natpf_lobby.js:184`, `game_engine.js:821` | P1 |
| 14 | Esc sulla fine partita apre la pausa sopra; Esc nel menu non chiude il foglio del telefono | `natpf_pause.js:26`, `natpf_lobby.js:952,960` | P2 |
| 15 | In Super Shot, «Indietro» dalla pagina di collegamento vecchia porta a «Con cosa giochi?», poi a «Con chi giochi?» | `natpf_lobby.js:105`, `natpf_super_shot.js:109` | P2 |
| 16 | L'host non vede il nome dell'amico (sempre «Amico»); i pulsanti della durata non dicono perché non partono | `natpf_super_shot.js:338,435` | P2 |
| 17 | Tre «scale» di avanzamento diverse (passi della lobby, foglio del telefono, lista di Super Shot) | `index.html:1070`, `natpf_lobby.js:73` | P2 |
| 18 | Pausa: «Torna al menu» (doppio clic) e nient'altro; nessuna distinzione tra lasciare la partita e uscire | `natpf_pause.js:39` | P2 |
| 19 | Il nome chiesto a ogni visita della pagina della partita; QR che ruota ogni 5 minuti senza dirlo | `natpf_ready_go.js:22`, `pairing.js:21` | P3 |

## 2. User story map (percorsi)

Attività: **Entrare** → **Scegliere** → **Creare o raggiungere la partita** → **Preparare la lobby** → **Collegare il
telefono** → **Calibrare** → **Pronti** → **Giocare** → **Finire o uscire**.

- **Nuovo utente (computer o TV)**: apre il sito → menu di Super Shot (niente schermo intero) → «Gioca» o una modalità →
  «Chi gioca» → «Pronti a giocare» = la lobby: istruzioni del telefono in 3 passi giusti → telefono collegato (conferma
  grande) → calibrazione automatica e scambi di prova la prima volta → partita.
- **Utente abituale**: come sopra, ma con lo stesso telefono niente scambi di prova né tutorial di nuovo (memoria del
  dispositivo, B96.8).
- **Host (Sfida un amico)**: «Sfida un amico» → «Chi gioca» → lobby con il blocco **Invita un amico** in alto: link
  leggibile, **Copia link** con conferma, **Condividi** (se il dispositivo lo offre), codice; stato dell'amico (in attesa,
  entrato con il nome, telefono, pronto); collega il suo telefono; quando entrambi sono pronti sceglie la durata e parte.
- **Invitato**: apre il link (WhatsApp, mail…) → schermata **Unisciti alla partita** di Super Shot (gioco, chi lo invita
  se noto, stato) → «Unisciti alla partita» → lobby dell'ospite: collega il telefono, pronto → aspetta l'host.
  Dal telefono: «Apri questo link sul computer» con «Copia link»/«Condividi»; link scaduto o host assente: messaggio chiaro
  e «Torna alla home».
- **Chi ha solo il codice**: nel menu «Hai un codice? Entra nella sfida» (c'è già) → stessa schermata dell'invitato.
- **Dal telefono senza invito**: «Super Shot si gioca su computer o smart TV; il telefono è la racchetta» con «Copia
  link» del sito.
- **Uscita**: in campo pausa (Esc o ❚❚; anche il tasto indietro del browser): Riprendi · Schermo intero · Lascia la
  partita (torna al menu, conferma). Fine partita: Rivincita · Menu. Lobby: ‹ Indietro. Il browser non si chiude da solo:
  dal menu si esce chiudendo la scheda come ogni sito.

## 3. Architettura (che cosa cambia rispetto a oggi)

- **«Pronti a giocare» è la lobby**: un pannello con, nell'ordine, invito (solo Sfida un amico), giocatori e stato,
  telefono (QR grande e 3 passi veri), durata/avvio con il motivo quando non si può ancora partire.
- **Stati mostrati** (derivati da quelli che il gioco ha già, non nuovi): telefono `waiting` → «Inquadra il codice»,
  `connected` → «Collegato: tocca Attiva i sensori», `cal/tut` → «Preparazione della racchetta…», `ready` → «Telefono
  pronto»; amico: in attesa / entrato / pronto (`lobbyState`, `hostLobbyStatus`, `engine.roomStatus`).
- **Navigazione del browser**: una voce di cronologia entrando in campo; il tasto indietro apre la pausa invece di
  lasciare il sito; `beforeunload` solo durante una partita.
- **Schermo intero**: solo su comando (pulsante in campo, F, pausa); si torna in finestra al menu (fatto B96.2).

## 4. Piano a passi (ognuno con test, commit e push; ordine per priorità)

1. **B96.2** schermo intero solo su richiesta — fatto (54497a8).
2. **B96.3** «Pronti a giocare»: passi del telefono veri (Inquadra · Attiva i sensori · Tieni il telefono), spunte per
   stato, «Telefono pronto» solo a racchetta pronta, motivo visibile quando la durata non può partire.
3. **B96.4** Invito nella lobby: blocco «Invita un amico» (link, Copia link con conferma, Condividi, codice), niente QR
   dell'invito accanto a quello del telefono, errori della stanza con «Riprova», nome e stato dell'amico.
4. **B96.5** Invitato: schermata «Unisciti alla partita» in stile Super Shot al posto del foglio vecchio con la lobby
   dietro; testi di attesa e di link non valido chiari, «Torna alla home».
5. **B96.6** Telefono che apre il sito: schermata «si gioca su computer o TV» (con il link da copiare/condividere).
6. **B96.7** Navigazione: tasto indietro del browser in campo → pausa; avviso prima di chiudere durante una partita; pausa
   con «Lascia la partita»; Esc sulla fine partita e sul foglio del telefono; indietro dalle pagine vecchie verso Super Shot.
7. **B96.8** Calibrazione: la prima volta con lo stesso telefono scambi di prova (e tutorial corto); dopo no, finché il
   telefono è lo stesso (identificativo casuale del dispositivo sulla pagina del telefono, nessun dato personale);
   «Ricalibra» resta nelle opzioni.
8. **B96.9** Riprova di tutti i percorsi nel browser come utente nuovo, abituale, host e invitato; punteggi; residui.

## 5. Requisito di piattaforma (utente, 29/11)

«Questo gioco nasce per smart TV e PC»: sulle **smart TV** in futuro servono **app dedicate** (per ora il browser della
TV: il B96.6 non le blocca); sui **PC** il gioco resta **web** (sito su Cloudflare) e **installer Windows** (.exe, come
già fatto). Il telefono è sempre e solo la racchetta. Le scelte del B96 lo rispettano: niente gioco dal telefono,
schermo intero su richiesta (una TV o un PC lo decidono loro), invito con link da aprire su computer o TV.

## 6. Risultato (29/11, B96.2–B96.9)

Fatto e su GitHub: schermo intero solo su richiesta (B96.2); passi veri del telefono e «Telefono pronto» solo a racchetta
pronta (B96.3); invito nella lobby con Copia link, Condividi, codice e stato dell'amico, errori con Riprova (B96.4);
«Unisciti alla partita» per chi apre il link, con «Torna alla home» (B96.5); dal telefono «si gioca sul computer o sulla
smart TV» (B96.6); tasto indietro del browser coerente, «Lascia la partita», Esc senza sorprese (B96.7); scambi di prova
solo la prima volta con lo stesso telefono (B96.8); testi del collegamento senza host/stanza/Player (B96.9).

Prova reale con due finestre del browser (stesso computer, collegamento via internet con il server pubblico): l'host
crea la partita, l'amico apre il link, vede «Partita trovata ✓ Premi «Unisciti alla partita»», entra, e l'host vede «Il
tuo amico è entrato ✓ Sta collegando il suo telefono». Un link a una partita che non c'è: dopo 20 s «La partita del tuo
amico non risponde…» con «Torna alla home».

**Punteggi** (1–10, visti con occhio critico; prima → dopo):

| | Nuovo utente | Abituale | Host | Invitato |
|---|---|---|---|---|
| Orientamento | 5 → 7 | 7 → 8 | 4 → 7 | 3 → 8 |
| Chiarezza delle azioni | 5 → 7 | 6 → 8 | 4 → 8 | 3 → 8 |
| Passaggi inutili | 5 → 6 | 4 → 7 | 5 → 6 | 4 → 7 |
| Lobby | 4 → 6 | 5 → 7 | 3 → 7 | 3 → 7 |
| Condivisione | – | – | 3 → 8 | – |
| Ingresso con l'invito | – | – | – | 3 → 8 |
| Collegamento del telefono | 4 → 7 | 6 → 7 | 4 → 7 | 4 → 7 |
| Calibrazione | 5 → 6 | 3 → 8 | 5 → 6 | 5 → 6 |
| Uscita | 3 → 7 | 3 → 7 | 3 → 7 | 4 → 8 |
| Coerenza | 4 → 6 | 5 → 6 | 4 → 7 | 3 → 7 |

**Problemi che restano** (non risolti qui, con il perché):
- Le pagine secondarie della lobby (Opzioni, Classifiche, Minigiochi, collegamento vecchio) restano nello stile di
  NATPF: è il blocco 4 dell'audit visivo (design system), lavoro grande a parte.
- La riconnessione dopo aver ricaricato il gioco o chiuso la pagina del telefono richiede un nuovo QR (il codice di
  ripresa sta solo nella scheda): serve un cambio al protocollo del telefono, da fare con prove su telefoni veri.
- L'host che ricarica la pagina torna al menu e deve riaprire «Sfida un amico» (la partita riprende lo stesso codice).
- Nessun «codice non valido» immediato: senza server nostro l'invitato capisce che la partita non c'è solo dopo 20 s.
- Lo stesso schermo («In due qui») non ha avuto revisione dedicata (QR piccoli, il telefono non sa se è Player 1 o 2).
- Non provato: telefoni e smart TV veri, Firefox e Safari, la conferma del browser alla chiusura, il gioco a due
  computer su reti diverse, l'installer Windows con queste modifiche.
