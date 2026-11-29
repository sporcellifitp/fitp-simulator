# A6 — Regole ufficiali, numeri fisici, API sensori e letteratura IMU

Ricerca svolta il 29/11/2026 per un gioco sportivo arcade in cui lo smartphone fa da racchetta, paddle, mazza o controller di lancio e il gioco gira su PC/TV.

## Legenda

Ogni dato porta uno di questi marcatori.

| Marcatore | Significato |
|---|---|
| **[U]** | Fonte ufficiale (organismo sportivo, standard W3C/IETF, documentazione del produttore della piattaforma, codice sorgente del browser), letta direttamente |
| **[S]** | Fonte secondaria (stampa specializzata, produttori, blog, caniuse/MDN come aggregatori) oppure articolo scientifico citato tramite estratto |
| **[P]** | Articolo scientifico peer-reviewed o atti di convegno, letto nel testo o nell'abstract |
| **[C]** | Nostro calcolo o conversione di unità da un dato citato (non è una fonte) |
| **[NV]** | Non verificato: indicato da conoscenza pregressa o da un solo estratto e da controllare prima dell'uso |

---

## Parte A — Regole ufficiali e numeri fisici

### A1. Tennis tavolo (ITTF)

**Edizione corrente:** *ITTF Statutes 2026*, cinquantaquattresima edizione, in vigore dal 1° gennaio 2026 **[U]**. Nel database ITTF la validità indicata è 01/01/2026–31/12/2026.
- PDF ufficiale: https://db.ittf.com/sites/default/files/public/2026-02/2026_Statutes_v1_consolidated_clean.pdf (copertina: "Statutes 2026 (effective 1st January 2026)").
- Elenco dei documenti: https://db.ittf.com/document (voce n. 389).
- La pagina https://www.ittf.com/handbook/ al 29/11/2026 cita ancora "2025 ITTF Statutes" (dall'estratto di ricerca: il fetch diretto ha dato 403), quindi è indietro rispetto al database.
- Riproduzione delle sole Laws da parte di Table Tennis England, "Issue 1, Jul-2026", "reproduced from the 2026 version of the ITTF statutes": https://www.tabletennisengland.co.uk/content/uploads/2026/07/Laws-of-Table-Tennis-2026-27.pdf **[S]**. Il testo coincide con quello ufficiale.

| Elemento | Valore / regola | Articolo (Statutes 2026, cap. 2 "Laws") | Tipo |
|---|---|---|---|
| Tavolo | 2,74 m × 1,525 m, piano a 76 cm dal suolo | 2.1.1 | [U] |
| Rimbalzo standard | "uniform bounce of about 23cm when a standard ball is dropped … from a height of **30cm**" | 2.1.3 | [U] |
| ↳ nota | La richiesta parlava di 30,5 cm: la Law 2026 indica **30 cm**. Il coefficiente di restituzione equivalente è e ≈ √(23/30) ≈ **0,88** | — | [C] |
| Linee | Laterali e di fondo larghe 2 cm; linea centrale per il doppio larga 3 mm | 2.1.4, 2.1.6 | [U] |
| Rete | Bordo superiore a 15,25 cm per tutta la lunghezza; paletti alti 15,25 cm, posti 15,25 cm oltre la linea laterale | 2.2.2–2.2.3 | [U] |
| Palla | Sferica, diametro 40 mm, massa 2,7 g, plastica, bianca o arancione, opaca | 2.3.1–2.3.3 | [U] |
| Servizio, posizione | Palla appoggiata sul palmo aperto e fermo della mano libera | 2.6.1 | [U] |
| Servizio, lancio | Lancio "near vertically upwards, without imparting spin", la palla sale di **almeno 16 cm** e va colpita mentre scende | 2.6.2–2.6.3 | [U] |
| Servizio, traiettoria | Tocca prima il campo del battitore, poi direttamente quello del ricevitore (nel doppio: mezzo campo destro → mezzo campo destro) | 2.6.3 | [U] |
| Servizio, posizione della palla | Dall'inizio del servizio all'impatto la palla resta sopra il piano di gioco e **dietro la linea di fondo** del battitore, e visibile al ricevitore | 2.6.4 | [U] |
| Let | Il servizio tocca la rete ma è altrimenti corretto; ricevitore non pronto; disturbo esterno; interruzione dell'arbitro | 2.9.1 | [U] |
| Game | Lo vince chi arriva per primo a **11**. Dal **10-10** serve un vantaggio di **2 punti** | 2.11.1 | [U] |
| Partita | "best of **any odd number** of games". Al meglio di 5 o di 7 lo decide il regolamento della singola competizione, non la Law | 2.12.1 | [U] |
| Alternanza del servizio | Ogni **2 punti**. Dal 10-10 (o con l'expedite system) **1 punto** a testa | 2.13.3 | [U] |
| Game successivo | Chi ha servito per primo riceve per primo nel game dopo | 2.13.6 | [U] |
| Cambio campo | A ogni game. Nell'ultimo game possibile si cambia quando uno dei due arriva a **5 punti** | 2.13.7 | [U] |
| Expedite system | Dopo 10 minuti di game, salvo che siano già stati giocati almeno 18 punti. Si serve 1 punto a testa; se il ricevitore fa 13 risposte corrette vince il punto | 2.15.1–2.15.4 | [U] |
| Pause | Massimo 1 minuto tra i game; breve pausa per l'asciugamano ogni 6 punti; un time-out di 1 minuto per partita | 3.4.4.1–3.4.4.2 | [U] |
| Area di gioco minima | Parallelepipedo di 14 m × 7 m × 5 m | 3.2.3.1 | [U] |

**Velocità e spin misurati.** Fonti: [P].

| Colpo (palla da 40 mm) | Velocità iniziale | Spin | Fonte |
|---|---|---|---|
| Smash di dritto (FS) | 21,7–27,4 m/s (≈ 78–99 km/h [C]) | 49,5–84,3 giri/s | Xie, Teh, Qin, *Speed and spin of 40mm table tennis ball and the effects on elite players*, ISBS 2002 (Cáceres), tab. 1: https://ojs.ub.uni-konstanz.de/cpa/article/view/846/757 |
| Topspin di dritto su palla in topspin (FDL) | 18,3–23,6 m/s (≈ 66–85 km/h [C]) | 109,8–137,2 giri/s (≈ 6600–8200 rpm [C]) | come sopra |
| Topspin alto su palla tagliata (FHL) | 12,3–15,4 m/s | 102,9–146,8 giri/s | come sopra |
| Servizio | — | 48,9–63,1 giri/s | come sopra |
| Effetto dell'aria (FDL) | Prima del rimbalzo la velocità cala di circa il **29%**, lo spin solo del **3–4%** | — | come sopra (a livello del mare, 24 °C, UR 60%) |
| Topspin di dritto (giocatori giovani esperti) | ≈ 23 m/s, misurata 0,15 s dopo che la palla ha superato la linea di fondo | 117 ± 29 giri/s | Kidokoro et al., *Sports Biomechanics* 24(3):778–794, 2022, DOI 10.1080/14763141.2022.2156916, scheda: https://lida.sport-iat.de/dfb-fechten/Record/4084591 |
| Effetto dello spin sul tempo di volo | A parità di velocità iniziale, con 110 giri/s la palla arriva 1 m oltre la linea di fondo **27 ± 5 ms** prima che con 80 giri/s. Il rimbalzo sul tavolo cambia la velocità orizzontale di −3,1…+2,6 m/s | — | come sopra |

---

### A2. Pickleball (USA Pickleball 2026)

**Edizione corrente:** *2026 USA Pickleball Official Rulebook* ("2010©; revised 2026©") **[U]**.
- Il PDF ufficiale USAP l'ho letto nella copia ospitata da Pickleball Canada: https://pickleballcanada.org/wp-content/uploads/2026/03/2026-Official-Rulebook-EN.pdf. Le pagine del sito usapickleball.org che ho provato restituivano 404.
- *2026 USA Pickleball Rulebook Change Document*, pubblicato il 17/12/2025 e modificato il 30/01/2026 **[U]**: https://pickleballcanada.org/wp-content/uploads/2026/04/2026-Rulebook-Change-Document-EN.pdf. Lo stesso documento fissa l'iter per un regolamento 2027 in vigore dal 1/1/2027, che non risulta ancora pubblicato.

| Elemento | Valore / regola | Rif. 2026 | Tipo |
|---|---|---|---|
| Campo | 20 ft × 44 ft (6,10 × 13,41 m), uguale per singolo e doppio | 3.A.1 | [U] |
| Superficie minima | 30 × 60 ft. Consigliata 34 × 64 ft | 3.A.3 | [U] |
| Zona di non-volley (NVZ, "kitchen") | 7 ft × 20 ft (2,13 × 6,10 m) per lato. Le linee fanno parte della zona. È **bidimensionale**: non si estende in altezza sopra il campo | 3.A.4.c | [U] |
| Rete | 36 in ± 0,25 (91,44 cm) ai lati e 34 in ± 0,25 (86,36 cm) al centro | 3.B.6–3.B.7 | [U] |
| Regola dei due rimbalzi | Il servizio e la risposta al servizio devono rimbalzare prima di essere colpiti | 10.A | [U] |
| Massimo rimbalzi | Si risponde prima del secondo rimbalzo | 10.B | [U] |
| Servizio, piazzamento | In diagonale. La palla deve superare la NVZ avversaria e cadere nel quadrato giusto. **Può toccare la rete** ("with or without touching the net"): non esiste il let | 7.E | [U] |
| Volley serve | Racchetta in "clear upward arc"; testa della racchetta non sopra l'articolazione del polso; contatto con la palla non sopra la vita; dritto o rovescio | 7.C.1–7.C.4 | [U] |
| Drop serve | Palla lasciata cadere da altezza naturale, senza spinta. Nessun limite al numero o al punto dei rimbalzi prima del colpo | 7.D.1–7.D.4 | [U] |
| Rilascio della palla | Vietato imprimere spin con mano o racchetta. Lo spin è ammesso solo al contatto con la racchetta. Il rilascio deve essere visibile | 7.B.2–7.B.3 | [U] |
| Tempo per servire | 10 secondi dalla chiamata del punteggio | 6.D | [U] |
| Punteggio standard (side-out) | Segna solo chi serve. Si vince a 11 con 2 punti di scarto. Nel doppio servono entrambi i giocatori, tranne il primo servizio del game | 4.A, 5.B, sommario p.1 | [U] |
| Formati da torneo | 2 game su 3 a 11, 3 su 5 a 11, 1 game a 15 o 21. Sempre con 2 punti di scarto, tranne il gioco a squadre | 15.C.1 | [U] |
| **Rally scoring 2026** | Ancora **provvisorio** (14.A). Il punto va a chi vince lo scambio. Novità 2026: eliminato il "freeze", quindi anche **il punto decisivo si fa in ricezione**. Nel doppio serve un solo giocatore per squadra | 14.A.2, 14.A.5. Change Doc §20 | [U] |
| Rally scoring nei tornei | A discrezione del direttore di torneo, ma escluso dai doppi a doppia eliminazione, dagli eventi Golden Ticket 2026 e dai Nationals 2026. Formati: 11, 15 o 21 su 1, 3 o 5 game. Con maltempo, game a 7 con cambio campo a 4. USAP deciderà nel 2027 se renderlo definitivo | 15.C.2 | [U] |
| Fallo di kitchen | Ogni volée va iniziata fuori dalla NVZ. Fallo se chi colpisce al volo (o qualcosa a contatto con lui, compreso il compagno) tocca la NVZ | 11.A, 11.A.1 | [U] |
| Fallo per inerzia | Fallo se l'inerzia della volée porta il giocatore a toccare qualcosa a contatto con la NVZ, **"even after the ball becomes dead"**. L'inerzia finisce quando il giocatore ritrova equilibrio e controllo oppure smette di muoversi verso la NVZ (definizione di "Momentum") | 11.A.2. Definizioni | [U] |
| Uscita dalla NVZ | Dopo essere entrato nella NVZ, per colpire al volo bisogna prima avere entrambi i piedi a terra fuori dalla zona | 11.A.3 | [U] |
| Doppio tocco | Ammesso solo se il gesto è continuo e in una sola direzione | 10.D | [U] |

**Palla.** Il regolamento 2026 (3.C) rimanda le specifiche all'*Equipment Standards Manual*. La versione completa che ho letto è quella del **2021** **[U, ma datata]**: https://www.pickleball.ph/uploads/1/2/5/9/125919777/-_official_equipment_standards_manual.pdf

| Parametro | Valore (ESM 2021, §2.D) |
|---|---|
| Diametro | 2,87–2,97 in (72,9–75,4 mm); variazione di rotondità ±0,020 in |
| Massa | 0,78–0,935 oz (22,1–26,5 g) |
| Rimbalzo | **30–34 in (76,2–86,4 cm)**, misurato alla sommità della palla, con caduta da **78 in (198,1 cm)** su piastra di granito, a 70 ± 5 °F. Restituzione equivalente e ≈ 0,62–0,66 [C] |
| Compressione | Media < 43 lbf (ASTM F1888-09) |
| Fori | Da 26 a 40, circolari |

Un sito terzo cita una "Revision 3.0, January 2025" del manuale, che non ho trovato **[NV]**: https://rpmpb.com/pages/rules-and-compliance (da estratto di ricerca).

**Altre federazioni e circuiti.**
- **UPA-A (PPA Tour e Major League Pickleball):** ha un regolamento proprio, distinto da quello USAP, pubblicato il 4/5/2026 e in vigore dal 22/5/2026 **[S]**. Introduce cartellini "Mark/Foul", video challenge e il divieto di soffiare sulla palla: https://pickleball.com/news/upa-a-releases-rulebook-to-govern-ppa-tour-major-league-pickleball-matches. Il PDF UPA-A non l'ho trovato, quindi non so se cambi punteggio, servizio o kitchen **[NV]**.
- **PPA Tournament Handbook:** "The USAP Official Rulebook rules shall apply to all PPA Tournaments except as amended" **[U]**. Il file ha URL 2026/01 ma contenuto "2025": https://ppatour.com/wp-content/uploads/2026/01/PPA-Tournament-Handbook.pdf
- **GPF (Global Pickleball Federation):** pubblica una "GPF Edition" del regolamento USAP per il 2024 e il 2025 **[S]**: https://www.pickleball.ph/uploads/1/2/5/9/125919777/2025_gpf_rulebook_1.pdf. Un'edizione GPF 2026 non l'ho trovata.

**Velocità tipiche.** Fonti: [S] e [P].

| Colpo | Valore | Fonte |
|---|---|---|
| Servizio piatto più veloce che resta in campo | ≈ 54 mph (24 m/s [C]) | Scientific American, M. Fischetti, 01/10/2024, che riporta calcoli di P. Hipol: https://www.scientificamerican.com/article/pickleball-physics-explained-from-balls-and-paddles-to-shots/ |
| Servizio con circa 1200 rpm di topspin | Fino a 65 mph (29 m/s [C]), circa 0,64 s per arrivare a fondo campo | come sopra |
| Scambio veloce a rete | 45 mph (20 m/s [C]); con 14 ft di distanza restano circa 0,2 s per reagire | come sopra |
| Third-shot drop (modello) | 10,9–16 m/s, con angolo di lancio di 12,5–22,5° | Steyn et al., *Executing a Successful Third Shot Drop in Pickleball*, arXiv:2501.00163 (dic. 2024): https://arxiv.org/html/2501.00163v1 |
| Servizio (nello stesso modello) | 18–24 m/s | come sopra |
| Spin | Modellato a 10 giri/s (600 rpm [C]), fino a 15 giri/s. Un tiro misurato: 5,9 giri/s | come sopra |
| Aerodinamica | Cd = 0,30 ± 0,02. Cl = 0,195·S, con S = parametro di spin | come sopra |
| **Dink** | **Nessuna misura trovata** | — [NV] |

---

### A3. Golf (R&A/USGA)

**Edizione in vigore:** *Rules of Golf 2023*, in vigore dal 1/1/2023 **[U]**. Non esiste un'edizione 2027.
- L'R&A scrive: "**The next edition of the Rules of Golf will be published on 1 January 2028**" (articolo del 14/01/2026 sulle nuove Model Local Rules 2026): https://www.randa.org/articles/new-and-updated-model-local-rules-for-2026
- Esiste anche il documento USGA "Additional Clarifications of the 2023 Rules of Golf – 1 July 2026" (il fetch ha dato 403, quindi non l'ho letto): https://www.usga.org/content/dam/usga/pdf/2026/rules/Additional%20Clarifications%20of%20the%202023%20Rules%20of%20Golf%20-%201%20July%202026.pdf
- Attrezzatura: nuovo protocollo di test delle palline dal 2028 (palline che volano meno); le palline approvate nel 2027 restano usabili dai dilettanti fino al 2030 **[U]**: https://www.randa.org/articles/decision-to-revise-golf-ball-testing-conditions-beginning-in-2028-announced

**Regole utili a un gioco arcade.**

| Situazione | Regola | Rif. | URL |
|---|---|---|---|
| Conteggio (stroke play) | Il punteggio è la somma dei colpi giocati e dei colpi di penalità; vince il totale più basso. In ogni buca bisogna imbucare (pena la squalifica) | R. 3.1, 3.3c | https://www.randa.org/rog/the-rules-of-golf/rule-3 |
| Match play | Si gioca buca per buca: vinte, perse, pari | R. 3.1 | idem |
| Palla fuori limite o persa | **Colpo e distanza**: **1 colpo di penalità** e si rigioca dal punto del colpo precedente. Una palla è fuori limite solo quando "all of it is outside the boundary edge". È persa se non viene trovata entro **3 minuti** | R. 18.1–18.2 | https://www.randa.org/rog/the-rules-of-golf/rule-18 |
| Area di penalità | Si può giocare la palla dove si trova senza penalità. Altrimenti 1 colpo di penalità. Aree **gialle**: colpo e distanza, oppure drop sulla linea all'indietro. Aree **rosse**: anche drop laterale entro **2 lunghezze di bastone**, non più vicino alla buca | R. 17.1 | https://www.randa.org/rog/the-rules-of-golf/rule-17 |
| Palla ingiocabile | 1 colpo di penalità: colpo e distanza, drop sulla linea all'indietro, oppure drop laterale entro 2 lunghezze di bastone. In bunker: 2 colpi di penalità per droppare fuori dal bunker sulla linea all'indietro | R. 19 | https://www.randa.org/rog/the-rules-of-golf/rule-19 |
| Par (non è nelle Rules of Golf, è nel World Handicap System) | Par 3 fino a 260 yd (uomini) e 220 yd (donne); par 4 da 240 a 490 yd (uomini); a 470 yd (uomini) o 400 yd (donne) la buca può essere par 4 o par 5. Valori validi sotto i 610 m di quota | WHS, Appendix F | Estratto di ricerca da https://www.usga.org/handicapping/roh/Content/rules/Appendix%20F%20Establishing%20Par.htm (fetch 403). Range par 5 e par 4 femminile **[NV]** |
| Palla | Massa ≤ 45,93 g, diametro ≥ 42,67 mm | Equipment Rules, Appendix III / Part 4 | [S] tramite estratto: https://www.randa.org/roe/the-rules-of-equipment/part-4-conformance-of-balls |
| Limite del driver | Characteristic time 239 µs + 18 µs di tolleranza: oltre 257 µs il bastone non è conforme | Notice R&A/USGA dic. 2023 | https://assets.randa.org/c42c7bf4-dca7-00ea-4f2e-373223f80f76/13a7b591-a88f-4f3f-aba1-36f1df278bdf/SLE%20Testing%20Notice%20-%20Dec%202023.pdf (da estratto) |

**Fisica: velocità della testa del bastone e della palla con il driver, per livello di gioco.** Fonte: TrackMan, articoli del 23/09/2024 **[S]** (dati del produttore). Club speed: https://trackman.com/blog/golf/what-is-club-speed; ball speed: https://trackman.com/blog/golf/ball-speed

| Livello | Club speed (driver) | Ball speed (driver) | Smash factor [C] |
|---|---|---|---|
| PGA Tour | 115 mph (51,4 m/s) | 171 mph (76,4 m/s) | 1,49 |
| LPGA Tour | 96 mph (42,9 m/s) | 143 mph (63,9 m/s) | 1,49 |
| Uomo scratch o migliore | 110 mph | 161 mph | 1,46 |
| Uomo hcp 5 | 101 mph | 147 mph | 1,46 |
| Uomo hcp 10 | 95 mph | 138 mph | 1,45 |
| Uomo medio (hcp 14,5) | 94 mph (42,0 m/s) | 133 mph (59,5 m/s) | 1,41 |
| Uomo bogey golfer | 92 mph | 131 mph | 1,42 |
| Donna scratch | 90 mph | 131 mph | 1,46 |
| Donna hcp 15 | 79 mph | 111 mph | 1,41 |

- **Smash factor:** per TrackMan con il driver si punta a circa **1,50**, con il pitching wedge circa **1,25**; nel ferro 6 la media è 1,39 sul PGA Tour e 1,41 sull'LPGA (23/09/2024): https://www.trackman.com/blog/golf/smash-factor **[S]**.
- **Ipotesi standard di TrackMan Optimizer:** driver 94/137 mph, ferro 6 80/110 mph, PW 72/86 mph (club/ball).
- **Driver, angolo di lancio e spin:** PGA 113 mph, angolo d'attacco −1,3°, lancio **10,9°**, 167 mph di ball speed. LPGA 94 mph, angolo d'attacco +3,0°, lancio **13,2°**. Fonte: GOLF.com, 23/04/2019, tabelle TrackMan: https://www.golf.com/instruction/2019/04/23/pga-tour-lpga-players-trackman-stats **[S]**.
- **Spin per bastone, PGA Tour (TrackMan 2022, via Golf Monthly del 28/12/2023)** **[S]**, in rpm: driver 2686, legno 3 3655, legno 5 4350, ibrido 4437, ferro 3 4630, ferro 4 4836, ferro 5 5361, ferro 6 6231, **ferro 7 7097**, ferro 8 7998, ferro 9 8647, **PW 9304**. LPGA: driver 2611, ferro 6 5943. Fonte: https://golfmonthly.com/features/the-game/what-is-the-average-spin-rate-of-a-pga-tour-pro-with-every-club
- **Angoli di lancio di ferri e wedge:** non li ho trovati in forma testuale. TrackMan pubblica le tabelle solo come immagini, su https://trackman.media/tour-averages **[NV]**.
- **Fonte ufficiale storica:** R&A, "R12 – Clubhead Speed". Club speed media sul PGA Tour (TrackMan): 112,4 mph nel 2007 e 113,7 nel 2018; ball speed 169,2 mph nel 2018. Nel campione femminile R&A di 1667 giocatrici la club speed va da 93,8 mph (professioniste) a 62,6 mph (handicap alti) **[U]**. Fonte: https://assets.randa.org/c42c7bf4-dca7-00ea-4f2e-373223f80f76/55727333-c10e-40f7-b40d-a70ee264ca81/R12%20-%20Clubhead%20Speed.pdf. Il report USGA/R&A R22-01 sulle condizioni di lancio per livello di gioco ha dato 403 e non l'ho letto.

**Modello aerodinamico semplificato.**

| Elemento | Dato | Fonte |
|---|---|---|
| Forze | Resistenza D = ½ρAC_D v², portanza (Magnus) L = ½ρAC_L v², con C_L funzione del parametro di spin S = ωr/v | Struttura standard, descritta in Penner, AJP 2001, tramite estratto [S] |
| C_D, C_L (simulazione LES a G = 0,1) | Re 4,3·10⁴: Cd 0,51, Cl +0,15. Re 7,5·10⁴ (regime critico): Cd 0,32, **Cl −0,14** (Magnus negativo). Re 1,1·10⁵: Cd 0,24, Cl +0,14 | Li, Tsubokura, Tsunoda, *Flow Turbulence Combust.* 99:837–864 (2017), DOI 10.1007/s10494-017-9859-1: https://pmc.ncbi.nlm.nih.gov/articles/PMC6044256 [P] |
| Crisi di resistenza | Con i dimple la caduta di C_D avviene a Re più bassi che per una sfera liscia (sperimentalmente intorno a 5·10⁴) | come sopra [P] |
| Modello Smits & Smith | Smorzamento dello spin più resistenza non lineare in Re (calo sopra circa 2·10⁵). Costanti riportate da fonti terze: CD1 = 0,24, CD2 = 0,18, CD3 = 0,06, CL1 = 0,54… | Abstract: https://www.taylorfrancis.com/chapters/edit/10.4324/9780203474709-54/new-aerodynamic-model-golf-ball-flight-smits-smith. Costanti **[NV]** |
| Smorzamento dello spin in volo | Costante di tempo **τ ≈ 25 s a 100 mph** (fit Smits-Smith) | A. Nathan, nota "spindown": https://baseball.physics.illinois.edu/spindown-rev1.pdf [S] |
| Spin all'atterraggio | Con il driver circa il **75%** dello spin iniziale | Penner, *Am. J. Phys.* 2001, tramite estratto [S/NV] |
| Rotolamento sul green | Con lo Stimpmeter la palla parte a circa 1,83 m/s (6 ft/s) **[S/NV]**. Green veloci fanno 11–12 ft "di stimp" (Masters 1982, USGA). Con 10 ft si ottiene una decelerazione di circa **0,55 m/s²** [C] | https://en.wikipedia.org/wiki/Stimpmeter [S]; USGA Green Section Record (1982): https://archive.lib.msu.edu/tic/holen/article/1982nov3.pdf |
| Rimbalzo e rotolamento sul fairway | **Nessun coefficiente ufficiale trovato** | [NV] |

---

### A4. Bowling (USBC)

**Edizione corrente.** *USBC Playing Rules 2026-2027*, indicato così su https://www.bowl.com/rules **[U]**.
- PDF: https://images.bowl.com/bowl/media/assets/usbc/rules/general%20pdfs/usbc-playing-rules.pdf.
- Metadati del PDF: creato il 19/11/2026, con calendari 2026-27 e 2027-28. In copertina compaiono però "Copyright © 2025" e il codice "25515 07/25": la data stampata non è coerente.
- Per le specifiche tecniche: *USBC Equipment Specifications and Certifications Manual*, "Last updated on 11/26" **[U]**: https://images.bowl.com/bowl/media/assets/usbc/equipment%20specs/26_231-26-march-es-manual.pdf

| Elemento | Valore / regola | Rif. | Tipo |
|---|---|---|---|
| Lunghezza della pista | **60 ft ± ½ in** (18,29 m) dalla linea di fallo al centro del birillo n. 1. Lunghezza totale con il pin deck: 62 ft 10-3/16 in | ES Manual, "Length" | [U] |
| Larghezza | **41½ in ± ½ in** (1,054 m) | ES Manual, "Width" | [U] |
| Numero di tavole | Il manuale non lo dichiara. Indica una tavola "approximately 1 1/16 inches", da cui 41,5 / 1,0625 ≈ **39 tavole** | ES Manual | [C] |
| Birilli, disposizione | Pin spot distanziati **12 in ± 1/16** (30,48 cm), a triangolo equilatero | ES Manual | [U] |
| Birilli, massa e altezza | Massa nominale 3 lb 8 oz (min 3 lb 6 oz, max 3 lb 10 oz, cioè 1,53–1,64 kg). Altezza **15,000 in** (38,1 cm). Diametro massimo 4,766 in, a 4½ in dalla base | ES Manual, "Bowling Pin Dimensions" | [U] |
| Palla | Massa **≤ 16,00 lb** (7,26 kg), senza minimo. Diametro **8,500–8,595 in** (21,59–21,83 cm) | ES Manual, "Weight" e "Physical Specifications" | [U] |
| Olio (lane dressing) | Steso da bordo a bordo, con almeno **3 unità** in ogni punto della zona trattata | ES Manual, "Lane Dressing/Lane Surface Requirements" | [U] |
| Condizioni di pista | "Sport": rapporto di condizionamento ≤ 4:1, oppure medie di almeno 20 birilli più basse che in "house". "Challenge" è intermedia. "House" è la condizione che favorisce punteggi alti | Playing Rules, Rule 200a | [U] |
| Partita | 10 frame, 2 tiri per frame salvo strike. Nel **10° frame si tirano 3 palle** se si fa strike o spare | Rule 2a | [U] |
| Strike | 10 + birilli dei **due** tiri successivi. Massimo 300 punti con 12 strike consecutivi | Rule 2c–2e | [U] |
| Spare | 10 + birilli del tiro successivo | Rule 2f | [U] |
| Open, split | Definizioni | Rule 2g–2h | [U] |
| Foul | Il corpo supera la linea di fallo e tocca pista, attrezzatura o edificio. **Il tiro conta, ma non vengono accreditati birilli.** La linea di fallo è "of infinite length" | Rule 5a | [U] |

**Fisica.**

| Dato | Valore | Fonte |
|---|---|---|
| Fasi del moto | **skid → hook → roll**: rettilinea, poi parabolica, poi di nuovo rettilinea. È la correzione USBC alla vecchia sequenza "skid-roll-hook", ottenuta con il tracciamento C.A.T.S. | USBC, "Skid/Hook/Roll" (senza data): https://images.bowl.com/bowl/media/legacy/internap/bowl/equipandspecs/pdfs/articles/skid_hook_roll_v3_final.pdf [U] |
| Velocità e rev rate "normali" | **17 mph** (7,6 m/s) e **350 rpm**, usati come tiro standard nel test USBC su pattern piatto da 35 ft | USBC, Bowling Technology Study, Continued Research (PDF del 23/04/2018): https://images.bowl.com/bowl/media/legacy/internap/bowl/equipandspecs/pdfs/TechnologyStudy/BTS-ContinuedResearch.pdf [U] |
| Velocità media | 17 mph misurata alle frecce; circa 2–3 s per percorrere la pista (con 18,29 m a 7,6 m/s si ottengono circa 2,4 s [C]) | USBC, "What's Your Rev Rate?" (senza data): https://bowl.com/what-s-your-rev-rate [U] |
| Perdita di velocità tra rilascio e birilli | Circa 3–3,5 mph. Categorie: lento < 17, medio 17–19, veloce > 19 mph | Topend Sports, senza fonti primarie: https://www.topendsports.com/sport/tenpin/physics-speed.htm [S] |
| Velocità ai birilli e al rilascio | Circa 17 mph ai birilli e circa 21 mph al rilascio, attribuiti a "ricerca USBC". Rev rate tipici dei giocatori competitivi: 300–350 rpm | bowlingball.com BowlVersity [S]: https://www.bowlingball.com/BowlVersity/ideal-bowling-ball-speed, https://www.bowlingball.com/BowlVersity/bowling-ball-rev-rate |
| Angolo di entrata | Studi USBC (BowlScore, anni '90) e pin carry study del 2009: **più angolo di entrata dà più strike**; testati 0, 2, 4 e 6°. Nella ricerca del 2018 gli angoli massimi ottenuti erano circa 6–6,8° | USBC Pin Carry Study (06/11/2009): https://images.bowl.com/bowl/media/legacy/uploadedfiles/Equipment_Specs/Information/pinCarryStudy(1).pdf; ASQ Ball Motion (10/2008): https://images.bowl.com/bowl/media/legacy/internap/bowl/equipandspecs/pdfs/ASQBallMotionPresentation.pdf; BTS 2018 [U] |
| Angolo "ideale" di circa 6° | Attribuito a uno studio USBC Expo del 2009. Altre fonti indicano una finestra di 4–6° | bowlingball.com: https://www.bowlingball.com/BowlVersity/angle-of-entry-and-bowling-pin-carry [S/NV] |
| Pocket | Entrando alla **tavola 17,5** si fa strike circa l'85% delle volte (studio USBC "I Left What Where?") | National Bowling Academy: https://www.nationalbowlingacademy.com/post/aiming-for-the-pocket-why-didnt-i-strike [S/NV] |
| Effetto dell'olio | Dove c'è olio l'attrito è basso e la palla scivola (skid); l'aggancio arriva dove l'olio è più scarso. Più attrito della copertura e più asimmetria del nucleo danno angoli di entrata maggiori | ASQ Ball Motion 2008 [U]. Il meccanismo del pattern è descritto solo in termini qualitativi |

---

## Parte B — API dei sensori (stato al 29/11/2026)

### B1. DeviceMotionEvent e DeviceOrientationEvent

**Specifica:** W3C *DeviceOrientation Event Specification*, Editor's Draft del **18/11/2026**: https://w3c.github.io/deviceorientation/ **[U]**

| Aspetto | Dato | Fonte |
|---|---|---|
| Unità | `acceleration` e `accelerationIncludingGravity` in **m/s²**. `rotationRate` in **deg/s**. Orientamento (alpha, beta, gamma) in **gradi** | Spec W3C [U] |
| Assi di `rotationRate` | `alpha` = velocità attorno all'asse **X** del dispositivo, `beta` attorno a **Y**, `gamma` attorno a **Z** ("x axis rotation rate" e così via) | Spec W3C §6.3.2 [U] |
| ↳ attenzione | In `deviceorientation` gli stessi nomi indicano altri assi: alpha attorno a Z, beta attorno a X, gamma attorno a Y. Per il mapping dei browser (soprattutto iOS) conviene una verifica empirica | [NV] |
| `interval` | Costante, in **ms**: "the interval at which data is obtained from the underlying hardware". La frequenza è "implementation-defined" | Spec W3C §6.3.3 [U] |
| Precisione limitata (anti-fingerprinting) | 0,1 m/s², 0,1 deg/s, 0,1° | Spec W3C [U] |
| Contesto sicuro | Interfacce `[SecureContext]`: serve **HTTPS** (localhost è eccezione solo in sviluppo). Safari 26.4 ha corretto l'esposizione delle interfacce nei contesti non sicuri | Spec W3C [U]; WebKit, "Safari 26.4" (24/03/2026): https://webkit.org/?p=17862 [U] |
| Permissions Policy | Feature `accelerometer`, `gyroscope`, `magnetometer`, con allowlist predefinita `'self'`. Un iframe cross-origin deve dichiarare `allow="accelerometer; gyroscope"` | Spec W3C [U] |
| `requestPermission()` | Restituisce una `Promise<"granted"\|"denied">`. Va chiamata durante un'**attivazione utente** (per esempio un click), altrimenti genera `NotAllowedError` | Spec W3C [U]; MDN (modificata il 04/08/2026): https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static [S] |
| Da quando su iOS | Le note di rilascio Apple di Safari 13 (iOS 13) dicono "Added a permission API on iOS for DeviceMotionEvent and DeviceOrientationEvent". caniuse/BCD indica invece **iOS 14.5** per `DeviceMotionEvent.requestPermission`: le due fonti non concordano | https://webkit.org/blog/9674/new-webkit-features-in-safari-13/ [U]; https://caniuse.com/mdn-api_devicemotionevent_requestpermission_static [S] |
| Chrome e `requestPermission` | Secondo caniuse il metodo statico esiste da **Chrome 152** (anche su Android). Comportamento effettivo (prompt o concessione automatica) non verificato: conviene sempre fare feature detection e chiamarlo | caniuse [S/NV] |
| WKWebView | Nel 2019 `requestPermission` era esposto solo in MobileSafari, non in WKWebView. Situazione attuale non verificata | Estratto WebKit Bugzilla 201676 [S/NV] |
| **Frequenza su Chrome** | **60 Hz**. Nel codice Blink: `kDefaultPumpFrequencyHz = 60`, da cui `interval` di circa 16,67 ms. Usa i sensori ACCELEROMETER, LINEAR_ACCELERATION e GYROSCOPE; il giroscopio viene convertito da rad/s a gradi/s (`base::RadToDeg`) | Chromium `device_sensor_event_pump.h` e `device_motion_event_pump.cc` (ramo main, letto il 29/11/2026): https://raw.githubusercontent.com/chromium/chromium/main/third_party/blink/renderer/modules/device_orientation/device_sensor_event_pump.h [U] |
| **Frequenza su Safari iOS** | **60 Hz**. Nel codice WebKit: `constexpr float kMotionUpdateInterval = 1.0f / 60.0f;`. Era 20 Hz (0,05 s) fino al bug 145814 del 10/06/2015 | WebKit main: https://raw.githubusercontent.com/WebKit/WebKit/main/Source/WebCore/platform/ios/WebCoreMotionManager.h; https://bugs.webkit.org/show_bug.cgi?id=145814 [U] |
| Frequenza su Firefox Android | Portata da circa 200 Hz (SENSOR_DELAY_FASTEST) a **60 Hz** "like Chrome" in Firefox 154 | Bugzilla 1515780: https://bugzilla.mozilla.org/show_bug.cgi?id=1515780 [U] |
| ↳ quindi | Il "cap a 60 Hz" è confermato sui tre motori principali. La frequenza effettivamente consegnata alla pagina dipende anche dal carico del main thread (non misurato) | [C/NV] |
| Background e schermo bloccato | Gli eventi vengono emessi **solo se `document.visibilityState === "visible"`**: con schermo bloccato, scheda in background o app in secondo piano non arrivano dati. Per tenere lo schermo acceso serve il Wake Lock (vedi B3) | Spec W3C [U] |
| Supporto | Chrome Android, Firefox Android e Samsung Internet sì. Safari iOS "partial" dalla 4.2 alla 16.7, pieno dalla 17.0 | https://caniuse.com/deviceorientation [S] |

### B2. Generic Sensor API

| Aspetto | Dato | Fonte |
|---|---|---|
| Classi | Accelerometer, LinearAccelerationSensor, GravitySensor, Gyroscope, AbsoluteOrientationSensor, RelativeOrientationSensor (e, dietro flag, Magnetometer e AmbientLightSensor) | Chrome for Developers, "Sensors for the web": https://developer.chrome.com/docs/capabilities/web-apis/generic-sensor [U] |
| Supporto | Chrome desktop 67+, Chrome Android, Edge 79+, Opera 54+, Samsung Internet 9.2+. **Non supportata** da Firefox né da Safari/iOS (fino a 27.x) | https://caniuse.com/mdn-api_gyroscope [S] |
| Frequenza massima | **60 Hz** (`kMaxAllowedFrequency = 60.0`, predefinita 10 Hz). Magnetometro e sensore di luce sono limitati a 10 Hz. Chiedere più di 60 Hz genera l'errore "Maximum allowed frequency value for this sensor type is 60 Hz" | Chromium `sensor_traits.h` (main): https://raw.githubusercontent.com/chromium/chromium/main/services/device/public/cpp/generic_sensor/sensor_traits.h; README: https://chromium.googlesource.com/chromium/src.git/+show/HEAD/services/device/generic_sensor/README.md [U] |
| Contesto e visibilità | Solo HTTPS (localhost in sviluppo). Letture disponibili solo con pagina visibile. Se il focus passa a un sotto-frame cross-origin, il frame padre smette di ricevere dati | Chrome for Developers [U] |
| Permissions Policy | `accelerometer` (vale anche per LinearAcceleration e Gravity), `gyroscope`, `magnetometer`. Per gli orientation sensor servono le policy dei sensori sottostanti | Chrome for Developers [U] (cita `allow="accelerometer"`); le altre combinazioni **[NV]** |
| Backend | Device Orientation e Generic Sensor condividono il backend `//services` di Chromium, ma non sono costruite l'una sull'altra | README Chromium [U] |
| Implicazione | In pratica non porta né a più di 60 Hz né al supporto iOS. Il suo unico vantaggio è il quaternione di RelativeOrientationSensor, che su Android corrisponde a GAME_ROTATION_VECTOR | [C/NV, il mapping non è documentato nel README] |

### B3. Screen Orientation, Wake Lock, Vibration, Fullscreen

| API | Chrome Android | Safari iOS | Firefox Android | Note e fonti |
|---|---|---|---|---|
| `screen.orientation.lock()` | Sì | **No** (fino a 27.2) | Sì | Di norma funziona solo su mobile e a schermo intero. Possibili errori: `NotSupportedError`, `SecurityError` con pagina nascosta. MDN (03/11/2025): https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock [S]; https://caniuse.com/mdn-api_screenorientation_lock [S] |
| Screen Wake Lock | Sì | **Dalla 16.4**. Nelle web app installate sulla Home ("Fixed Wake Lock API for Home Screen Web Apps") **dalla 18.4**, uscita il 31/03/2025 | Sì (dalla 126) | Il lock viene **rilasciato automaticamente** quando il documento diventa nascosto e va richiesto di nuovo su `visibilitychange`. Policy `screen-wake-lock`. https://caniuse.com/wake-lock [S]; note di rilascio Safari 18.4: https://developer.apple.com/documentation/safari-release-notes/safari-18_4-release-notes [U]; MDN (12/11/2026): https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API [S] |
| Vibration (`navigator.vibrate`) | Sì | **No** (nessuna versione) | **No** | Firefox desktop l'ha rimossa dalla 129. Samsung Internet sì. https://caniuse.com/vibration [S] |
| Fullscreen API | Sì | **Parziale** dalla 12 | Sì | Su **iPhone** a schermo intero va solo il video (`webkitEnterFullscreen`). `requestFullscreen()` su elementi arbitrari non funziona: un bug WebKit di marzo 2026 lo segnala, ancora aperto con la beta di Safari 27 (giugno 2026). Su iPad è supportato. https://caniuse.com/fullscreen [S]; https://bugs.webkit.org/show_bug.cgi?id=310661 [S/NV] |
| WebTransport | Sì (desktop dalla 97) | **Dalla 26.4** | Sì (desktop dalla 114) | WebKit, "Safari 26.4 adds support for WebTransport" (24/03/2026): https://webkit.org/?p=17862 [U]; https://caniuse.com/webtransport [S] |

### B4. Android nativo (SensorManager)

Fonti **[U]**:
- Sensors overview: https://developer.android.com/develop/sensors-and-location/sensors/sensors_overview
- Motion sensors: https://developer.android.com/develop/sensors-and-location/sensors/sensors_motion
- SensorEvent: https://developer.android.com/reference/android/hardware/SensorEvent

| Aspetto | Dato |
|---|---|
| TYPE_GYROSCOPE | rad/s attorno agli assi del dispositivo. Positivo in senso antiorario (regola della mano destra). Senza filtri su rumore e bias |
| TYPE_GYROSCOPE_UNCALIBRATED | Velocità angolare senza compensazione della deriva, più la stima del bias. Fondo scala di almeno **17,45 rad/s (circa 1000 °/s)** |
| TYPE_LINEAR_ACCELERATION | m/s² senza gravità. Vale acceleration = gravity + linear. "Always has an offset", da calibrare |
| TYPE_GAME_ROTATION_VECTOR | Come TYPE_ROTATION_VECTOR ma **senza magnetometro**. L'asse Y non punta a nord, e lo yaw deriva quanto il giroscopio. Restituisce un quaternione |
| Costanti SENSOR_DELAY | NORMAL 200.000 µs, UI 60.000 µs, **GAME 20.000 µs (50 Hz)**, **FASTEST 0** (il più veloce possibile). Sono solo suggerimenti: il sistema può cambiarli |
| **Limite di frequenza (target ≥ Android 12, API 31)** | Con `registerListener()` accelerometro, giroscopio e magnetometro sono limitati a **200 Hz**. Con `SensorDirectChannel` il limite è `RATE_NORMAL`, circa 50 Hz. Per andare oltre serve `android.permission.HIGH_SAMPLING_RATE_SENSORS`, altrimenti si ottiene una `SecurityException`. Se l'utente disattiva il microfono dal toggle di sistema, i sensori restano **sempre** limitati |
| Background | Da Android 9 i sensori continui (accelerometro, giroscopio) **non inviano eventi** alle app in background. Servono app in primo piano o un foreground service |
| `event.timestamp` | In **nanosecondi**, monotono, con la stessa base temporale di **`SystemClock.elapsedRealtimeNanos()`** |
| Requisiti CDD (Android 15, handheld) | Se il dispositivo ha un giroscopio deve riportare eventi ad almeno **100 Hz** e misurare fino ad almeno **1000 °/s** (7.3.4/H-3-1, H-3-2). Per l'accelerometro almeno 100 Hz (7.3.1/H-1-1). https://source.android.com/docs/compatibility/15/android-15-cdd [U] |
| Implicazione | Un gesto di swing può superare i 1000 °/s: in uno studio sul golf con IMU al polso si usava un fondo scala di ±2000 °/s (vedi C1). Su telefoni con fondo scala basso il picco può **saturare**. Va gestito, per esempio stimando la velocità dalla durata o dall'integrale invece che dal solo picco [C/NV] |

### B5. Trasporto dell'input: WebRTC DataChannel, WebSocket, WebTransport

| Aspetto | Dato | Fonte |
|---|---|---|
| Canale "tipo UDP" | `createDataChannel(label, { ordered: false, maxRetransmits: 0 })`: "For UDP semantics, set maxRetransmits to 0 and ordered to false" | web.dev (non datato): https://web.dev/articles/webrtc-datachannels [U] |
| Opzioni | `ordered` (predefinito `true`). `maxRetransmits` **oppure** `maxPacketLifeTime`: specificarli entrambi genera `SyntaxError` | MDN (14/09/2026): https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/createDataChannel [S] |
| Protocollo | SCTP, con i dati cifrati in DTLS | web.dev [U] |
| Uso consigliato | "No retries or ordering" quando l'applicazione tollera perdite e scarta gli aggiornamenti vecchi, come per stato di gioco o sensori | Cloudflare Realtime, changelog del 13/08/2026: https://developers.cloudflare.com/changelog/post/2026-08-13-datachannels-reliability-ordering/ [S] |
| WebSocket | Viaggia su TCP, quindi è sempre ordinato e affidabile. Una perdita blocca i messaggi successivi (head-of-line blocking). In una demo con 15% di perdite il WebSocket degrada e il DataChannel non affidabile no | https://github.com/Sh3b0/realtime-web [S]; https://bloggeek.me/webrtcglossary/data-channel/ [S] |
| Bug storico | In Firefox `maxRetransmits: 0` creava un canale affidabile; corretto in Firefox 62 | Bugzilla 1464917: https://bugzilla.mozilla.org/show_bug.cgi?id=1464917 [S] |
| WebTransport | Chrome dalla 97, Firefox dalla 114, **Safari macOS e iOS dalla 26.4 (marzo 2026)**. Richiede un server HTTP/3 e offre datagrammi non affidabili e stream | caniuse e WebKit, vedi B3 [U/S] |
| Pattern suggerito | Due canali: uno non ordinato e non affidabile per i campioni dei sensori (invia sempre lo stato più recente), uno affidabile per eventi discreti come colpo, servizio o punto | Cloudflare e Metered [S]. Applicazione al nostro caso [C] |

---

## Parte C — Letteratura su gesture recognition con IMU

### C1. Rilevamento di colpi e swing

1. **Blank, Hoßbach, Schuldhaus, Eskofier**, *Sensor-based stroke detection and stroke type classification in table tennis*, ISWC 2015 (Osaka), pp. 93–100, DOI 10.1145/2802083.2802087 **[P]**: https://cris.fau.de/publications/122405184
   - IMU montata sulla racchetta, 8 tipi di colpo, 10 giocatori.
   - Prima un algoritmo di **event detection** sul segnale, poi la classificazione.
   - Sensibilità del rilevamento 95,7%, classificazione 96,7%.
   - Il dettaglio delle soglie non l'ho letto (solo l'abstract).
2. **Kim & Park**, *Golf Swing Segmentation from a Single IMU Using Machine Learning*, Sensors 20(16):4466, 2020, DOI 10.3390/s20164466 **[P]**: https://pmc.ncbi.nlm.nih.gov/articles/PMC7472298/
   - IMU a **200 Hz**, giroscopio **±2000 dps**.
   - Il metodo euristico di base usa **minimi, massimi e zero-crossing** della velocità angolare e dell'accelerazione. Al polso: impatto = minimo di ω_y; top del backswing = zero-crossing di ω_z; finish = minimo della norma di ω.
   - Errori da 5 a 16 ms per top del backswing e impatto, da 41 a 92 ms per address e finish. L'euristica al polso sbaglia di circa 10–80 ms.
   - Il paper cita lavori che usano **soglie sulla magnitudine** del segnale (Hsu et al.; Nam et al.).
3. **Soglie con isteresi (trigger di Schmitt) sul picco di |ω|**: non ho trovato una fonte dedicata nel contesto smartphone e racchetta. La propongo come scelta progettuale coerente con i lavori sopra (picco più zero-crossing), non come dato di letteratura **[C]**.

### C2. Filtri di orientamento

1. **Madgwick, Harrison, Vaidyanathan**, *Estimation of IMU and MARG orientation using a gradient descent algorithm*, IEEE ICORR 2011 (Zurigo), DOI 10.1109/ICORR.2011.5975346 **[P]**: https://pure.ul.ie/en/publications/estimation-of-imu-and-marg-orientation-using-a-gradient-descent-a/
   - Errore RMS statico < 0,8° e dinamico < 1,7° rispetto a un sensore commerciale basato su Kalman.
   - Costo computazionale basso.
2. **Büscher, Gis, Kühn, Haubelt**, *On the Functional and Extra-Functional Properties of IMU Fusion Algorithms for Body-Worn Smart Sensors*, Sensors 21(8):2747, 2021, DOI 10.3390/s21082747 **[P]**: https://pmc.ncbi.nlm.nih.gov/articles/PMC8069451
   - Su ARM Cortex-M0+, in virgola mobile: errore medio Kalman 1,56°, Madgwick 1,66°, Mahony 1,59°.
   - Tempo per campione: Kalman 3,96 ms, Madgwick 1,14 ms, Mahony 0,76 ms. Il Kalman è circa 3,4 volte più lento.
   - Gli autori non lo raccomandano su hardware limitato.
   - Implicazione: un filtro complementare tipo Mahony o Madgwick basta. Su Android si può anche usare direttamente GAME_ROTATION_VECTOR, già fuso dal sistema [C].

### C3. Latenza percepita nei giochi di movimento

1. **Waltemate et al.**, *The Impact of Latency on Perceptual Judgments and Motor Performance in Closed-loop Interaction in Virtual Reality*, ACM VRST 2016, DOI 10.1145/2993369.2993381 **[P]**: https://cg.cs.tu-dortmund.de/publications/2016-latency.pdf
   - Prestazione motoria e percezione di simultaneità peggiorano **sopra i 75 ms**.
   - Senso di agency e di possesso del corpo calano sopra i 125 ms e si deteriorano sopra i 300 ms.
   - Il paper cita soglie di percezione di 120–150 ms, ma anche utenti che notano già 50 ms.
2. **Durnez, Zheleva, Claypool et al.**, *Spaz! The Effects of Local Latency on Player Actions in a Desktop-based Exergame*, IEEE Transactions on Games, 2022, DOI 10.1109/TG.2021.3128714 **[P]**: https://web.cs.wpi.edu/~claypool/papers/spaz-22/paper-preprint.pdf
   - Le azioni di un exergame con Kinect tollerano **centinaia di ms**, con un punto di rottura intorno ai **400 ms**.
   - Latenze locali citate: PlayStation Move circa **115 ms**, Kinect di prima generazione circa **218 ms**. La latenza di base del sistema dello studio era circa 121 ms.
3. **Sintesi [C]**:
   - Per un gioco "a racchetta", dove il tempismo dell'impatto conta come nei platform o nei giochi d'azione, un obiettivo ragionevole di latenza end-to-end (sensore → rete → render → display) è **≤ 75–100 ms**.
   - Sotto i 50 ms la latenza è difficilmente percepibile. Oltre i 125–150 ms peggiorano controllo e senso di agency.
   - Il campionamento web a 60 Hz aggiunge da solo fino a circa 16,7 ms di quantizzazione, più l'eventuale filtraggio.

---

## Cosa NON sono riuscito a verificare

1. **ITTF:** il numero di game per partita (meglio di 5 o di 7) non è nelle Laws (2.12.1 dice solo "odd number"). Dipende dai regolamenti delle singole competizioni (ITTF/WTT), che non ho letto.
2. **ITTF:** la pagina ittf.com/handbook (403) cita ancora gli Statutes 2025. Il PDF 2026 l'ho letto dal database db.ittf.com.
3. **Pickleball, PDF ufficiale USAP 2026:** l'ho letto dalla copia di Pickleball Canada. Gli URL su usapickleball.org che ho provato davano 404.
4. **Pickleball, specifiche della palla:** l'unico Equipment Standards Manual completo che ho letto è del 2021. Della revisione 3.0 (gennaio 2025) ho solo una citazione di terzi.
5. **Pickleball, UPA-A, PPA e MLP:** non ho trovato il PDF del regolamento UPA-A, quindi non so se cambi punteggio, servizio o kitchen per i pro. Non ho trovato neppure un'edizione GPF 2026.
6. **Pickleball, velocità del dink:** nessuna misura trovata. Le velocità di drive e servizio vengono da un modello (arXiv) e da calcoli divulgativi (Scientific American), non da misure su campioni ampi.
7. **Golf:** il report USGA/R&A R22-01 (condizioni di lancio per livello e sesso) e l'Appendix F del WHS (tabella del par completa) hanno dato 403. Ho solo estratti parziali.
8. **Golf:** non ho tabelle testuali TrackMan con angolo di lancio, altezza e angolo di atterraggio per ferri e wedge (esistono solo come immagini). Mancano anche fonti ufficiali per rimbalzo e rotolamento su fairway e green.
9. **Golf:** le costanti del modello Smits & Smith (CD1, CL1…) vengono da fonti terze (un brevetto). La frazione di spin all'atterraggio (75%, Penner 2001) viene da un estratto.
10. **Golf:** i "Clarifications 1 July 2026" della USGA non li ho letti (403).
11. **Bowling:** il numero di **39 tavole** non è scritto nel manuale USBC: è un calcolo. Il pocket a 17,5 tavole, l'angolo ottimale di 6° e i range di rev rate e velocità al rilascio vengono da fonti secondarie (bowlingball.com, National Bowling Academy). Il report originale USBC "I Left What Where?" non l'ho trovato.
12. **Bowling:** la data del PDF delle Playing Rules 2026-27 è incoerente: in copertina "© 2025 / 07/25", nei metadati 19/11/2026.
13. **DeviceMotion su iOS:** non ho misurato l'`interval` reale (il codice dice 1/60 s). Il mapping di `rotationRate` alpha/beta/gamma va verificato sul dispositivo. Le fonti non concordano sulla versione iOS di `requestPermission` (13 per Apple, 14.5 per BCD).
14. **Chrome 152+ e `requestPermission`:** il metodo risulta presente secondo caniuse, ma non so se mostri un prompt o conceda automaticamente.
15. **Fullscreen su iPhone:** l'assenza di `requestFullscreen` per elementi non-video risulta da bug WebKit e forum, non da documentazione Apple ufficiale.
16. **Generic Sensor:** non ho trovato una fonte primaria sul mapping RelativeOrientationSensor → TYPE_GAME_ROTATION_VECTOR né sulle policy richieste per ogni classe.
17. **Soglie con isteresi per il rilevamento dello swing:** nessun riferimento specifico trovato. Restano una proposta progettuale.
18. **Fondo scala reale dei giroscopi degli smartphone:** il CDD impone solo un minimo di 1000 °/s. I valori effettivi per modello non li ho verificati.
