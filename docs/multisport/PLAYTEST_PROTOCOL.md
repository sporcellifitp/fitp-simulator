# Protocollo comune di playtest · quattro sport

Data: 29/11/2026. Stato: protocollo da usare dalla fase 3 (registrazioni etichettate) e nella fase 5 (playtest
comparativi). Nasce dalle lacune misurate nel tennis (`MULTISPORT_AUDIT.md` §4.3): nessuna intenzione registrata in
partita, nessun identificativo anonimo di sessione, modello del telefono assente, nessuna misura soggettiva, più cambi
nello stesso giorno, registri persi in spazi temporanei.

## 1. Obiettivi

1. Misurare se il controllo **funziona** (riconoscimento, falsi positivi e negativi, latenza, calibrazione).
2. Misurare se il gioco **si capisce** (tempo al primo gesto valido, tentativi prima di capire, errori corretti).
3. Misurare se il gioco **piace e dà controllo** (senso di controllo, divertimento, voglia di rigiocare).
4. Confrontare i quattro sport con le stesse regole, tenendo separate le metriche specifiche di ogni sport.

Le osservazioni qualitative e le metriche quantitative si raccolgono e si riportano **separate**.

## 2. Partecipanti e privacy

| Gruppo | Chi | Perché |
|---|---|---|
| Principianti | mai giocato con il telefono come controller | primo utilizzo, tutorial |
| Giocatori del tennis NATPF | hanno già giocato al tennis con il telefono | trasferimento delle abitudini (e degli errori) |
| Praticanti dello sport | giocano davvero (ping pong, pickleball, golf, bowling) | credibilità del gesto |
| Mancini | almeno 2 per sessione di prova | riflessione della mano |

Numero: per le registrazioni etichettate della fase 3, almeno **3 persone × 30 gesti** per ogni gesto chiave; per il
playtest della fase 5, almeno **8 persone per sport** (4 principianti, 2 del tennis, 2 praticanti). Sono minimi
pratici, non numeri statistici: i risultati si riportano con gli intervalli di confidenza e con «pochi dati» quando
serve (come già fa il riassunto del registro del tennis).

Privacy (regole del registro dello stand, `registro/registro_formato.js`):
- identificativo **anonimo di sessione** casuale nel campo `anonSid` (non legato al nome; i campi `id` e `sessione`
  restano vietati da `sanitizeTelemetry`, prova in `tools/test/platform-contracts.test.mjs`), fascia d'età dichiarata, mano dichiarata,
  esperienza (sì/no) per lo sport: niente nome, email, foto, video;
- telefono solo come classe aggregata («Android 15 · Chrome 142 · app sì/no», frequenza misurata, fondo scala): niente
  identificativi del dispositivo;
- minori: solo con il consenso di un genitore e con la presenza dell'adulto; niente dati oltre la fascia d'età;
- i campioni grezzi dei sensori si registrano solo nelle sessioni di laboratorio con consenso, mai allo stand;
- i dati vanno in uno spazio **durevole** e condiviso dal team (non lo scratchpad di una sessione: i registri del
  20–21/11 si sono persi così).

## 3. Preparazione

- Una sola variabile cambiata per giornata (versione, soglia, modalità): annotata nel diario di sessione con la
  versione esatta del gioco e della pagina del controller.
- Matrice dei dispositivi: almeno 2 Android (uno con l'app NATPF) e 1 iPhone; ogni sessione dice quale telefono.
- Rete: locale stabile; una sessione anche con latenza e perdite introdotte (banco `tools/e2e/natpf-swing-loss.mjs`).
- Misura del ritardo dello schermo prima di iniziare (prova del B50, `natpf_lag_measure.js`): oggi mai misurato.
- Sicurezza: spazio libero in metri per lo sport, laccio da polso (obbligatorio per golf e bowling; proposto anche per tennis tavolo e pickleball, decisione dell'utente in
  `AGENT_HANDOFF.md` §6), niente persone
  nel raggio dello swing; facilitatore pronto a fermare.

## 4. Svolgimento (per persona, per sport, ~15 minuti)

| Passo | Durata | Cosa si fa | Cosa si osserva (qualitativo) | Cosa si misura (quantitativo) |
|---|---|---|---|---|
| 1 Accoglienza | 1 min | consenso, fascia d'età, mano, esperienza | — | — |
| 2 Pairing | — | scansiona il QR, il telefono mostra sport e ruolo | capisce cosa fare? | tempo dal QR al «Pronto» |
| 3 Calibrazione | — | posa neutra + gesto di riferimento | capisce quando il sistema è pronto? | tempo di calibrazione, esito |
| 4 Tutorial | ≤ 60 s | dimostrazione + prova senza punteggio | tiene il telefono come mostrato? esegue il gesto richiesto? | tentativi prima del primo gesto valido |
| 5 Prova guidata | ~4 min | il gioco chiede gesti noti (etichette) | si stanca? trova il gesto scomodo? | richiamo, falsi positivi, falsi negativi, scarto di tempo per gesto richiesto |
| 6 Gioco libero | ~5 min | partita o sfida breve | il gioco interpreta come si aspetta? capisce perché è andato fuori o corto? corregge un errore? migliora? | errori per sessione, cadute, falsi trigger, latenza dal registro |
| 7 Domande | 2 min | questionario §5 | commenti spontanei (trascritti senza nomi) | punteggi |

Osservazioni da annotare sempre (sì/no + nota): capisce come tenere il telefono; capisce quando il sistema è pronto;
esegue il gesto che il tutorial chiede; il gioco interpreta come si aspetta; riesce a correggere un errore; capisce
perché il colpo è andato fuori o corto; dopo alcuni minuti migliora; si stanca o trova il gesto scomodo; il controller
perde il collegamento; si vedono falsi trigger.

## 5. Questionario breve (scala da 1 a 5)

1. «Il gioco faceva quello che volevo fare con il telefono» (senso di controllo).
2. «Capivo perché un colpo o un tiro era riuscito o no» (comprensione del feedback).
3. «Il gioco rispondeva subito al mio movimento» (risposta percepita).
4. «Tenere il telefono era comodo e sicuro» (ergonomia).
5. «Mi sono divertito» (divertimento).
6. «Vorrei rigiocare» (rigiocabilità) + scelta volontaria: rigioca o no (comportamento, conta più della risposta).
7. Domanda aperta: «Cosa cambieresti?»

## 6. Registrazione ed etichette

- Ogni gesto richiesto nella prova guidata produce un'etichetta `{t, sport, gesto atteso, lato, intensità attesa}`;
  i `SensorFrame`, i `GestureCandidate` (accettati **e** rifiutati con motivo) e le `SportAction` della sessione si
  salvano in JSON Lines con l'identificativo anonimo.
- Analisi con `site/js/platform/replay.js` (`matchEvents`, `compareConfigs`): richiamo, precisione, scarto di tempo;
  ogni modifica alle soglie si valida rigiocando le stesse registrazioni prima di tornare dalle persone.
- Le registrazioni etichettate diventano prove di regressione (come `tools/test/session-28-10.data.mjs` nel tennis):
  solo numeri, nessun dato personale.

## 7. Metriche comuni

| Metrica | Definizione | Come |
|---|---|---|
| Riconoscimento corretto | gesti richiesti riconosciuti come quel gesto / gesti richiesti | replay etichettato |
| Falsi positivi | azioni senza un gesto richiesto entro la tolleranza / minuto di gioco | replay + osservazione |
| Falsi negativi | gesti richiesti senza azione / gesti richiesti | replay |
| Scarto di tempo | istante dell'azione − istante atteso (mediana, p90) | replay |
| Tempo di calibrazione | dal QR al «Pronto» | registro |
| Risposta percepita | domanda 3 | questionario |
| Latenza misurata | T0 → T3/T6 (`MOTION_CONTROLLER_SPEC.md` §7): mediana, p90, p95, peggiore | registro |
| Variabilità tra persone | dispersione per persona delle metriche sopra | analisi per persona |
| Tentativi prima di capire il gesto | numero di tentativi nella prova senza punteggio | osservazione + registro |
| Errori per sessione | errori di gioco dovuti al controllo (non alla strategia) | registro + osservazione |
| Sessioni complete | sessioni finite senza interruzioni / sessioni iniziate | registro |
| Gradimento e controllo | domande 1, 5, 6 | questionario |

## 8. Metriche specifiche per sport

| Sport | Metriche |
|---|---|
| Tennis tavolo | scambi per punto, % di colpi corti riconosciuti, % dritto/rovescio corretti, % faccia aperta/chiusa come richiesta, gesti doppi entro 250 ms, falsi trigger in preparazione |
| Pickleball | % dink/drive distinti come richiesto, controllo della profondità (scarto dal bersaglio), falli di kitchen voluti/non voluti, servizi validi, rispetto dei due rimbalzi |
| Golf | swing riconosciuti/annullati, ripetibilità (dispersione di distanza e direzione per lo stesso gesto), relazione faccia → direzione, swing saturi, tempo address → tiro |
| Bowling | lanci riconosciuti/annullati, ripetibilità della linea e della velocità, effetto voluto contro ottenuto, doppi trigger, punteggio medio per partita |

I numeri obiettivo si fissano **dopo** la prima misura (baseline di M2), non prima.

## 9. Versione dello stand (fiera)

Allo stand non si fanno questionari lunghi né registrazioni grezze: registro anonimo con le righe dello sport,
intenzione registrata solo nelle sfide che chiedono gesti noti, tre domande al più (1, 5, 6) toccando sul telefono dopo
la partita, e il diario dello staff (problemi, cadute, telefoni). Una variabile per giornata.
