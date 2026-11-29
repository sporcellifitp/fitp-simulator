# B95 · Identità di Super Shot, blocco 1 dell'audit (29/11/2026)

Prodotto: **ONLINE** (Super Shot, edizione generica). La fiera resta identica. Origine: audit «AUDIT COMPLETO DEL GIOCO»
del 29/11 (risultati nella chat, nessun file); l'utente ha detto «Si» al blocco 1.

## B95.1 · Niente personaggi «classici» mentre arrivano quelli 3D

Prima (visto nel browser, programma Windows simulato): al primo menu e a ogni personaggio scelto in «Chi gioca» si vedevano
per qualche secondo i tennisti disegnati nel codice (Leo e Omar, o quello scelto una volta), con il nome del personaggio 3D,
finché il modello non arrivava. Cause: la lista 3D si accendeva solo al primo disegno del menu di Super Shot; i modelli si
chiedevano solo quando servivano; nell'attesa `mascotModelFor` mostrava il tennista (`natpf_character.js`); il menu
ridisegnava al più una volta al secondo.

Ora, solo dove il pacchetto ha `personaggi.attesa3d: 'nascosto'` (generico; la fiera `null`, come sempre):
- `avviaSuperShot`: lista in campo da subito e `precaricaModelli` (nuovo, `natpf_mascot_models.js`): tutti gli 11 modelli,
  uno dopo l'altro, prima i due in campo; a ogni modello il menu si ridisegna;
- `mascotModelFor`: mentre il modello di un personaggio 3D è in arrivo non si vede nessuno (né il tennista né la sua
  racchetta); se il modello non arriva (errore) torna il tennista, come prima; quando arriva si ridisegna subito.

## B95.2 · Nomi dei personaggi 3D su tabellone e fine partita

Prima: in campo Fulmine e Aura, sul tabellone e nella fine partita LEO e OMAR (nomi dei tennisti del codice). Ora
`nomi3dInCampo()` (`natpf_personaggi3d.js`) dà i nomi dei 3D in campo; `scoreboardView` (opzione `nomi3d`, senza la
linguetta del colore della maglia del codice) e `NatpfUi.castNames()` li usano. Stesse regole di prima: solo nel generico,
contro il computer, in singolo; chi ha scritto il suo nome resta con il suo nome.

## B95.3 · Primo fotogramma senza la lobby di prima

Prima (visto nel browser con `?intro=0`): per circa mezzo secondo la lobby vecchia (logo «Super SHOT», riquadri GIOCA,
ALLENAMENTO, MINIGIOCHI), il campo blu e un tennista del codice, poi il menu di Super Shot (Super Shot partiva dopo un import
e 400 ms). Ora `coperturaSuperShot` (`natpf_ui.js`): nel generico, nel browser vero (non con `navigator.webdriver`, non con
`?menu=vecchio|campobase`) un velo `#121212` sopra la lobby e sotto l'intro (z-index 150 contro 200) fino al menu disegnato e
ai due personaggi in campo (`engine.natpfPrimiPersonaggi`, al più 2,5 s), poi dissolvenza di 0,28 s; via comunque dopo 6 s.
Visto: programma Windows simulato e web, nessun fotogramma della lobby; nel web restano i personaggi del codice (scelta del
16/11: i 3D solo nel programma Windows).

## B95.4 · Testi e comandi della fiera tolti dalle pagine della lobby di Super Shot

- `natpf-super-shot.css` (sotto `html.con-super-shot`): nascosti la riga «Area» delle Opzioni (Intero · Ledwall 2×2 · 3×2 ·
  Calibra lo schermo…) e la sua nota sul ledwall, «Nuovo giocatore» a fine partita e nel risultato dei minigiochi, «Diagnostica»
  nella pausa (strumento dello staff). La riga «Schermo» (schermo intero) resta.
- `testiSenzaFiera` (`natpf_super_shot.js`): il pulsante della pausa dice «Pausa (Esc)» (prima «… pannello dello stand»); il
  suggerimento del segnale del momento giusto usa i livelli di Super Shot.
- Rivincita (`natpf_rematch.js`, `rematchCpuTilesEdizione`): nel generico «Livello dell’avversario» con Lenta, Media, Su misura,
  Esperto, Leggenda (prima «Chi gioca? Bambino · Ragazzo · Adulto»); nella fiera identica.
- Segnale del momento giusto (`natpf_timing_cue.js`, `cueLivelliDiBase`): «acceso con «Lenta» e «Su misura»» nel generico.
Visto nel browser: Opzioni (Schermo sì, Area no), fine partita con «Menu» e «Gioca ancora», rivincita con i cinque livelli.

## B95.5 · Pagina del telefono con l'identità di Super Shot

Con `ed=generico` (il QR del gioco generico lo aggiunge da sempre) la pagina `site/tennis/racchetta.html` ora prende i
colori di Super Shot (fondo `#121212`, giallo `#FFD23F`, anello giallo, scritta in corsivo), la scritta «SUPER SHOT»
nell'anello (prima «TENNIS»), il colore della barra del browser e l'icona (pallina gialla su fondo scuro)
(`edizione-telefono.js`, `TEMA_GENERICO`). I colori scritti a mano nella pagina sono diventati variabili con gli stessi
valori: la pagina della fiera è identica (schermate prima e dopo a 390×844 confrontate pixel per pixel: nessuna
differenza). Test `tools/test/b95-telefono.test.mjs` (2). Non provato su un telefono vero. Il carattere resta quello di
sistema (Barlow non è nella pagina del telefono); il disegno del telefono nella guida ha ancora la freccia lime.

## B95.6 · Striscia del menu premium meno sensibile (richiesta dell'utente del 29/11)

«C'è troppa sensibilità del cursore quando finisco su queste finestre del menu»: la striscia laterale si apriva e chiudeva a
ogni passaggio del mouse (`:hover`) e ogni voce sfiorata muoveva la telecamera dopo 90 ms. Ora (`STRISCIA` in
`natpf_super_shot.js`, classe `.sopra` in `natpf-super-shot-premium.css`): si apre se il mouse resta sopra 0,25 s, si chiude
0,35 s dopo l'uscita, l'anteprima nella scena parte dopo 0,4 s fermi su una voce e solo a striscia aperta; un tocco la apre
subito; con la tastiera si apre con il fuoco come prima.

## B95.7 · Servizio alternato game per game (richiesta dell'utente del 29/11)

«Quando ci sono i diversi game, il servizio deve essere alternato»: il generico ereditava la regola dello stand «Sempre lo
stesso» (B47: contro il computer batteva sempre chi gioca). Ora il pacchetto ha `regole.battuta`: generico `'alternata'`
(un battitore per game), fiera `null` (valore di base «Sempre lo stesso», identica). `readServeRule` usa il valore del
pacchetto quando non c'è una scelta salvata; `?battuta=fissa` resta per le prove. Impronte delle partite identiche (il
banco usa già «Alternata»). Non provato giocando una partita a più game nel browser.

## B95.8 · Webcam tolta dall'interfaccia di Super Shot (richiesta dell'utente del 29/11)

«Togli i riferimenti alla webcam. Tieni la funzionalità ma toglila perché non deve essere utilizzata dal consumer finale».
Pacchetto `controlli.webcam` (generico `false`, fiera `null`), `webcamPerTutti()` in `natpf_edition.js`: nel generico niente
link «Non hai il telefono? Gioca con la webcam» (Pronti a giocare), niente scheda «Webcam» nella guida «Come si gioca», e
(`natpf-super-shot.css`) niente scelta «Webcam» nelle pagine della lobby, «Senza telefono? Usa la webcam», «Una webcam per
due», pulsante della webcam nell'HUD; descrizione della pagina senza «o la webcam». Il codice della webcam resta.

## Prove

- `test/natpf-b95-identita.test.mjs` (11); `natpf-b86-difetti` aggiornato (riga dei nomi). Gioco 2245/2245, sito 347/347,
  build generica e della fiera ok. Impronte: fiera `afbcac23abc18ad4`, generico `62f5d8e1fff28dfb` (identiche).
- Browser (Chromium senza scheda video, programma Windows simulato con un finto `window.natpfDesktop`): menu con Fulmine e
  Aura senza tennisti prima; in «Chi gioca» un personaggio non ancora arrivato lascia il posto vuoto (niente tennista, niente
  racchetta sospesa), poi compare. Senza scheda video ogni modello impiega ~4 s; su un PC vero molto meno (non misurato).
- Non verificato: programma Windows vero, PC con scheda video. Resta per un attimo la scia dello swing del menu.
