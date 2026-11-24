# B83 · Personaggi nuovi per «Tennis Simulator»

Richiesta dell'utente (24/11/2026): «nuovi personaggi, non Lob e Drop ma inventati, quasi una ventina, dove puoi
personalizzare l'abbigliamento (in futuro) insieme a manici, racchetta, etc». Scelte dell'utente: **solo Tennis
Simulator** (la fiera resta identica); **nel codice, nello stile toy di oggi** (niente modelli né file nuovi); **base
pronta, editor dopo**; scelta **nella pagina «Pronto per la partita»**, accanto alla riga «Campo» del B81, e il gioco
ricorda l'ultimo.

Ramo locale `b83-personaggi`, da `natpf-simulator` @ `c5a22e5` (2026-11-24.2). Non pubblicato, versione non cambiata,
documenti vivi non toccati. Prodotto: **solo il generico** (ONLINE).

## 1. I venti personaggi

L'avversario è il personaggio a metà elenco (posizione + 10): le coppie sono fisse e simmetriche (Leo ↔ Omar, Giada ↔
Viola…). Nel doppio i compagni sono a + 5 e a + 15: quattro personaggi diversi.

| # | Nome | Chi è | Corpo (carnagione, forma, capelli) | Abbigliamento | Racchetta · manico | Avversario |
|---|---|---|---|---|---|---|
| 1 | **Leo** (di base) | uomo | chiara, media, corti castani | polo bianca con le rifiniture blu, pantaloncini blu notte, fascia e polsini bianchi | nera · liscio nero | Omar |
| 2 | **Giada** | donna | olivastra, alta, coda di cavallo | canotta rosa con i bordi bianchi, gonna bianca, **visiera**, polsino destro | bicolore bianca/rosa · overgrip bianco | Viola |
| 3 | **Tobia** | ragazzo | media, giovane, **ricci** | maglietta rossa a righe bianche, pantaloncini neri, **calze alte** | rossa · liscio nero | Pietro |
| 4 | **Dalia** | donna | scura, media, **treccine** | **vestito** bianco con la fascia viola, fascia, polsini, calze invisibili | bicolore viola/bianca · overgrip bianco | Ada |
| 5 | **Bruno** | uomo | ambrata, **robusta**, **rasati** | polo blu notte con la fascia gialla, **occhiali sportivi** | bicolore gialla/nera · liscio nero | Elia |
| 6 | **Irene** | donna | rosata, media, **chignon** ramato | polo rosa con colletto bianco, gonna blu, fascia | blu · overgrip rosa | Noemi |
| 7 | **Samu** | ragazzo | bruna, giovane, **ciuffo** | maglietta gialla, **cappellino** blu | bicolore blu/gialla · liscio giallo | Remo |
| 8 | **Mia** | ragazza | chiarissima, giovane, **caschetto** biondo | maglietta bianca a righe rosa, gonna rosa, fascia rosa | rosa · overgrip bianco | Sole |
| 9 | **Ettore** | uomo | olivastra, alta, corti neri | polo nera con i bordi bianchi, pantaloncini bianchi, scarpe nere | bicolore bianca/nera · liscio nero | Dario |
| 10 | **Zoe** | ragazza | ambrata, giovane, **afro** | canotta fucsia con la fascia bianca, gonna bianca | fucsia · liscio grafite | Lina |
| 11 | **Omar** | uomo | bruna, media, corti | maglietta bianca con la fascia rossa, pantaloncini rossi, cappellino bianco | rossa · overgrip bianco | Leo |
| 12 | **Viola** | donna | chiara, **snella**, coda | polo viola, gonna bianca, visiera viola | bicolore viola · liscio viola | Giada |
| 13 | **Pietro** | uomo | chiarissima, snella, ricci rossi | polo bianca a righe blu, calze alte, fascia blu | blu · overgrip bianco | Tobia |
| 14 | **Ada** | donna | profonda, media, rasati | canotta rossa, pantaloncini neri, occhiali sportivi bianchi | bicolore nera/rossa · liscio rosso | Dalia |
| 15 | **Elia** | ragazzo | olivastra, giovane, corti | canotta bianca con i bordi rossi, pantaloncini rossi, visiera rossa | bianca/rossa · overgrip rosso | Bruno |
| 16 | **Noemi** | donna | media, media, coda alta | vestito blu notte con i bordi bianchi, fascia | bicolore bianca/blu · liscio bianco | Irene |
| 17 | **Remo** | signore | rosata, robusta, rasati grigi | polo rossa, calze alte, cappellino bianco | grafite/rossa · liscio grafite | Samu |
| 18 | **Sole** | donna | chiarissima, snella, chignon biondo | canotta bianca a righe azzurre, gonna azzurra, visiera | bicolore bianca/azzurra · overgrip azzurro | Mia |
| 19 | **Dario** | uomo | scura, alta, treccine | maglietta bianca con la fascia blu, fascia e polsini blu | blu · liscio blu | Ettore |
| 20 | **Lina** | donna | media, **bassa**, caschetto nero | polo gialla, gonna blu, occhiali sportivi con la montatura rosa | bicolore gialla/blu · overgrip blu | Zoe |

Varietà (provata in `natpf-personaggi-b83.test.mjs`): 9 carnagioni su 9, 9 tagli su 10 (calvo c'è nell'elenco delle
scelte, nessuno lo usa), 6 forme su 6, polo/maglietta/canotta/vestito, pantaloncini e gonna, i 4 motivi, fascia /
cappellino / visiera / niente, polsini nessuno/destro/sinistro/entrambi, calze corte/alte/invisibili, 3 con gli occhiali,
telai classici e bicolori, grip lisci e overgrip. Ragazzi e ragazze, uomini e donne, un signore. Nomi inventati brevi,
nessun giocatore vero, nessun marchio. Nessuna maglia verde, turchese o color terra (non si confondono con i campi).

Schermate (in `docs/b83/img/`, guardate): `personaggi-davanti.webp` e `personaggi-dietro.webp` (i venti in 3D, di tre
quarti davanti e di schiena), `ritratti-tutti.webp` (i venti ritratti).

## 2. Modello dei dati (per l'editor futuro)

Tutto in `natpf-tennis/src/natpf/natpf_personaggi_generici.js` (niente three.js, niente DOM). Un personaggio è
`{ id, nome, chi, aspetto }`; l'aspetto ha quattro parti, ognuna sceglibile da sola:

```js
aspetto = {
  corpo:         { carnagione, forma, capelli: { taglio, colore }, viso: { sopracciglia } },
  abbigliamento: { maglia: { tipo, colore, rifiniture, motivo, coloreMotivo }, basso: { tipo, colore },
                   calze: { tipo, colore }, scarpe: { colore, suola }, testa: { tipo, colore },
                   polsini: { tipo, colore }, occhiali: { tipo, colore } },
  racchetta:     { telaio, colore, accento, corde },
  manico:        { tipo, colore },
}
```

- Le scelte sono elenchi (`SCELTE`, `CARNAGIONI`, `FORME`, con i nomi italiani in `NOMI_SCELTE`): taglio (corti, ciuffo,
  rasati, ricci, afro, coda, chignon, treccine, caschetto, calvo), sopracciglia (sottili, normali, folte), maglia (polo,
  maglietta, canotta, vestito), motivo (tinta, fascia, righe, bordo), basso (pantaloncini, gonna), calze (corte, alte,
  invisibili), testa (nessuno, fascia, cappellino, visiera), polsini (nessuno, destro, sinistro, entrambi), occhiali
  (nessuno, sportivi), telaio (classico, bicolore), manico (liscio, overgrip). I colori sono stringhe `#rrggbb`.
- Forme (altezza, larghezza, spessore degli arti): media, alta, bassa, robusta, snella, giovane, entro `LIMITI_FORMA`
  (altezza 0,90–1,06, larghezza 0,90–1,12, arti 0,84–1,18).
- `validaAspetto(x)` rende **sempre** un aspetto completo e congelato: ogni campo mancante, di tipo sbagliato, con un nome
  che non c'è o un colore scritto male prende quello di base (`ASPETTO_BASE`, Leo); legge le parti una per una dentro un
  try (anche un oggetto che lancia a ogni lettura dà l'aspetto di base, mai un'eccezione). `#abc` e i numeri diventano
  `#aabbcc`. Coerenza: con il vestito il basso è la gonna dello stesso colore.
- L'elenco dei venti è scritto come differenza dall'aspetto di base (`P(id, nome, chi, parziale)`): un editor potrà
  salvare un aspetto intero e farlo passare da `validaAspetto` prima di usarlo.

Nel 3D (`natpf_personaggi_modello.js`) e nei ritratti (`natpf_portrait.js`) si legge solo l'aspetto validato.

## 3. Come è fatto nel modello «toy»

- **Colori**: le stesse slot dei Classici (pelle, capelli, sopracciglia, polo, colletto, pantaloncini, fascia, polsini,
  calze, scarpe, suola) con i materiali condivisi del personaggio (uno per colore e tipo: `toyMaterial`).
- **Pezzi** (geometrie costruite una volta sola per tutti): capelli (una geometria per taglio, più una variante «sotto il
  cappellino» senza i volumi in cima), cappellino, visiera, occhiali (lente avvolgente e montatura), girocollo al posto del
  colletto, motivo della maglia (anelli che seguono il profilo del busto), gonna, overgrip. Ogni attore ha al più **quattro
  mesh in più** (copricapo, lenti, montatura, motivo), create la prima volta che serve un personaggio e poi solo accese,
  spente o vestite di un altro materiale; maniche, polsini, orli e calze esistono già e si accendono o spengono.
- **Nuca**: i capelli dei Classici lasciano la pelle nella metà bassa della testa vista da dietro; i personaggi hanno un
  volume in più sulla nuca (resta dentro la testa davanti e ai lati: viso e orecchie liberi; provato con raggi da davanti).
- **Forma**: scala del modello (`rig.baseModelScale`, su cui il rig mette lo schiacciamento dei salti) e spessore di
  braccia e gambe. La racchetta non è nel modello e la mano destra la segue sempre (provato: mano a meno di 3 cm dal manico
  per tutti e venti, fermi e dopo un dritto).
- **Racchetta e manico**: materiali del telaio, della gola (bicolore), del fondello, delle corde e del manico per attore;
  con l'overgrip il manico prende una geometria un po' più grossa con il nastro a spirale. I punti della racchetta usati
  dai colpi (`RACKET_POINTS`) non cambiano.
- **Viso**: palpebre del colore della pelle, sopracciglia del colore dei capelli scurito e dello spessore scelto.
- **Ritorno ai Classici** (prove, cambio di edizione): `togliPersonaggio` rimette geometrie, materiali, scale e pezzi
  accesi come prima (provato: stessa «firma» di un attore Classico nuovo).
- Si applica solo quando l'aspetto cambia: a ogni fotogramma `updateNatpfCharacters` confronta una stringa e basta
  (provato: 200 fotogrammi, nessun oggetto three.js nuovo, stessi materiali).

**Chi decide cosa va in campo**: `natpf_personaggi.castLooks` (lo usano personaggi 3D, tabellone e card di fine partita).
Con il pacchetto del generico (`personaggi.generici: true`) dà `{ player, opponent, playerPartner, opponentPartner }` dai
personaggi; nella fiera (`generici: false`) dà come prima Classici o Lob & Drop. Sfida tra due computer: niente passa in
rete; ogni computer mette il **suo** personaggio su chi gioca lì (chi è stato invitato sta dalla parte dell'avversario) e
l'altro è il suo «rivale».

## 4. La scelta nella pagina «Pronto per la partita»

- Nel generico **Campo** e **Personaggio** stanno fianco a fianco (sotto i 900 px d'area uno sopra l'altro). La riga
  Personaggio ha «Tu VS Avversario» con i nomi sotto i ritratti (lo stesso riquadro della pagina, spostato lì dentro: così
  non c'è una riga in più e non finisce più sotto la barra in basso) e un **nastro** di venti schede (ritratto e nome) che
  scorre di lato: frecce della tastiera (il fuoco passa senza scegliere, il nastro scorre e la scheda con il fuoco resta
  tutta in vista), Invio sceglie, Tab va avanti, clic, rotella del mouse, le due frecce ‹ › ai lati.
- La scelta si vede subito: personaggi 3D dietro il menu, ritratti «Tu VS Avversario», avviso «Personaggio: Giada».
- **Memoria**: chiave `tennis-simulator.personaggio`, letta (dentro il try) e scritta solo nel generico; mai scelto,
  valore sconosciuto o archivio bloccato: **Leo**.
- Misure in `cqw/cqh` dentro `@container natpf`; a 1024 × 600 la riga finisce a 397 px e «Gioca» comincia a 525.
- **Avversario**: deterministico (metà elenco), mai lo stesso; nel 2 giocatori e nello schermo diviso il P2 è il rivale
  del P1; nel doppio quattro personaggi diversi. Scelta deterministica: stessa scelta, stessa coppia; prove e schermate
  ripetibili; niente da mandare in rete.
- **Tabellone**: la linguetta di ogni riga ha il colore della maglia del personaggio (con la maglia quasi bianca il colore
  del motivo o delle rifiniture). Card di fine partita: il ritratto del personaggio.

Schermate: `pronto-1280x720.webp`, `pronto-zoe-1280x720.webp` (dopo il ricaricamento), `pronto-1024x600.webp`; in
partita `partita-giada-terza-1280x720.webp` (Giada contro Viola), `partita-bruno-terza-1280x720.webp` e
`partita-bruno-prima-1280x720.webp` (Bruno contro Elia, la seconda in prima persona: racchetta bicolore gialla e polsino),
`partita-giada-avversario-…` e `partita-bruno-avversario-…` (l'avversario da vicino); `fine-partita-1280x720.webp` (card
di fine partita con la figura 3D di Leo, dalla prova `natpf-generico.mjs`).

## 5. Fiera invariata

Nella fiera la riga non c'è (il contenitore è `display: contents` e le righe restano nascoste), `castLooks` dà i Classici
o Lob & Drop come prima, nessun pezzo nuovo si crea, la chiave non si legge né si scrive (provato con Node e nel browser
contando letture e scritture). L'inquadratura ferma della fiera, misurata come il B81 (`natpf-b81-campi.mjs`, parte C, e
la parte C della prova nuova con lo stesso seme), è **lo stesso PNG byte per byte** di prima: sha256 `fb29cfd3…cfda212`
su `c5a22e5` e sul ramo. Schermate `fiera-prima-1280x720.webp`, `fiera-dopo-1280x720.webp`, `fiera-partita-1280x720.webp`.

## 6. Numeri

**Solo l'aspetto** (`scripts/audit/b83-scambio.mjs`, ogni partita in un processo a sé, 6 punti, stesso caso): senza
modelli, con Leo/Omar, Zoe/Lina, Bruno/Elia, Remo/Samu e cambiando personaggio a ogni punto: **stessa traiettoria**
(sha256 delle posizioni di palla e giocatori a ogni passo) e stesso esito (scambi 23, 5, 13, 29, 13, 28).

**Chiamate di disegno e triangoli** nella scena di gioco (browser, 1280 × 720, scambio fermo con la palla in volo, stessa
scena misurata con la coppia nuova e poi con i Classici accendendo il pacchetto della fiera per un disegno; limite +15 %):

| Coppia | Chiamate (nuovi / Classici) | Triangoli (nuovi / Classici) |
|---|---|---|
| Giada / Viola | 178 / 187 | 224.620 / 225.232 |
| Bruno / Elia | 137 / 142 | 210.220 / 209.256 (+0,5 %) |
| Dalia / Ada | 150 / 160 | 220.244 / 223.116 |
| Samu / Remo | 182 / 187 | 220.868 / 225.232 |
| Leo / Omar | 171 / 173 | 224.912 / 224.952 |
| Zoe / Lina | 199 / 207 | 227.476 / 227.264 (+0,1 %) |

Le chiamate scendono sempre (polo con abbottonatura e bottoni solo sulla polo; le mesh spente non costano), i triangoli
stanno entro ±2 %. Capelli per taglio (triangoli; Classici 3.968): corti 4.592, ciuffo 3.584, rasati 864, ricci 7.544,
afro 5.064, coda 3.580, chignon 2.828, treccine 4.816, caschetto 3.840. Pezzi: cappellino 724, visiera 592, occhiali 136,
gonna 448, overgrip 648, motivi 192–384. Memoria del disegno nel browser: dieci cambi rifatti due volte, geometrie,
texture e oggetti della scena uguali (116 / 15 / 705).

**Prove**: `natpf-personaggi-b83.test.mjs` 13/13 (elenco e varietà, validazione, memoria e fiera che non legge, avversario
e compagni, montaggio e animazione dei venti con mano sul manico, pezzi giusti e viso libero, ritorno ai Classici e niente
oggetti per fotogramma, fiera senza pezzi nuovi, geometrie condivise e capelli dentro il cappellino, ritratti e tabellone,
lobby solo nel generico, solo l'aspetto).

| Prova | Esito |
|---|---|
| `npm test` (gioco) | 2083 prove, 2082 superate, 1 saltata (come prima), 0 fallite |
| `node --test tools/test/*.test.mjs` (sito) | 347/347 |
| `NATPF_EDIZIONE=torino-2026 npm run build` e `npm run build` (generico) | tutte e due costruite |
| Browser, `natpf-b83-personaggi.mjs` (nuova) | A+C **19/19** (scelta, tastiera, memoria, 1280 × 720 e 1024 × 600, fiera: niente riga, chiave mai letta né scritta, inquadratura ferma `fb29cfd3…` identica); F e P+D **21/21** (fogli; sei partite con coppie diverse, linguette del tabellone, chiamate e triangoli entro il limite) |
| Browser, `natpf-generico.mjs` | **41/41** (card di fine partita con il personaggio, `data-look="leo"`) |
| Browser, `natpf-menu.mjs` (fiera) | **75/75** |
| Browser, `natpf-b81-campi.mjs` | A e C verdi (C: impronta della fiera `fb29cfd3…` come prima); B **28/31**: le tre verifiche «chiamate entro +20 % del turchese» falliscono, vedi sotto |

**La verifica del B81 «chiamate entro +20 % del turchese»** confronta fotogrammi di momenti diversi dello scambio: lo
scambio si ferma al primo fotogramma che soddisfa una condizione, e quando arriva dipende dal caso del motore, che ogni
oggetto three.js nuovo consuma (identificativi). Già su `c5a22e5` il turchese si fermava al passo 243 e l'erba al 299
(242 e 209 chiamate). Sul ramo i pezzi dei personaggi nuovi spostano il turchese al passo 310, un fotogramma con la palla
alta e meno cose in vista: 169 chiamate, e gli altri campi (207–217) superano il +20 %. Non è più disegno: l'erba passa da
209 a 217 chiamate (+4 %, altro fotogramma) e, nella stessa scena, i personaggi nuovi costano meno chiamate dei Classici
(tabella sopra). La prova del B81 non l'ho cambiata: andrebbe resa indipendente dal momento (stessa posa per ogni campo).

## 7. Limiti e cosa NON è verificato

Revisione indipendente prima dell'unione (24/11), corretti nel commit `1f0b82b`: frecce dalla riga Campo che finivano su
schede del nastro scorse fuori (ora `fuoriNastro` le esclude; provato a 1024×600 con Zoe), pezzi del tennista che
tornavano in vista passando da un personaggio a Lob o Drop (solo cambiando edizione a gioco aperto), rotella che bloccava
la pagina a nastro finito, una stringa per fotogramma in `looksGenerici`. Non corretti (minori): le sopracciglia disegnate
dal viso restano castane con tutti i capelli (`player_facial_fx.js`); il nastro ha venti fermate di Tab come le schede dei
campi del B81.

- Niente editor (come chiesto): l'aspetto è pronto per uno, ma la pagina per cambiare vestiti, racchetta e manico non c'è.
- L'avversario non si sceglie: è il rivale fisso del personaggio scelto.
- Sfida tra due computer: ognuno vede il **suo** personaggio su di sé e il rivale sull'altro (niente passa in rete); i due
  schermi possono quindi mostrare personaggi diversi per la stessa persona. Non provato con due computer veri.
- Doppio: compagni con un personaggio loro, provato in Node; non guardato in una partita 2v2 nel browser.
- Forme: differenze leggere (±5 % in altezza, ±10 % in larghezza) per non rompere animazioni e IK; la racchetta resta della
  stessa misura per tutti.
- Capelli lunghi e treccine sono attaccati alla testa: nelle pose estreme (testa molto inclinata) possono sfiorare il
  colletto. La racchetta non ha un controllo in più per i capelli voluminosi (afro): con i Classici non c'era nemmeno per la
  testa; nelle schermate non entra nella testa.
- WebGL qui è in software (SwiftShader): chiamate e triangoli sono esatti, i millisecondi non si misurano. Non provato su
  Android, telefono vero, Windows, ledwall.
- La card 3D di fine partita è stata guardata solo con Leo (partita di `natpf-generico.mjs`), non con gli altri diciannove.
- Lo schermo diviso e la sfida tra due computer con i personaggi nuovi non sono stati provati nel browser (solo in Node:
  `castLooks` con `multiplayer` e `guest`).
