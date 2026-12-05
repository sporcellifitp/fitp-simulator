// B79 · Edizione di base: il gioco generico «Super Shot» (prima «Tennis Simulator»: nome scelto dall'utente il 26/11, B86;
// le chiavi salvate «tennis-simulator.*» restano quelle, per non perdere le scelte) (docs/b79/piano-separazione.md). Nessun evento, nessun
// marchio di terzi, personaggi Classici, niente funzioni dello stand. È anche la forma di un pacchetto: ogni pacchetto
// evento (edizioni/<evento>.js) dichiara le stesse voci. Solo dati: niente codice, niente import.
export default Object.freeze({
  id: 'generico',
  nome: 'Super Shot',                                               // titolo della pagina, intro, condivisione
  titolo: Object.freeze({ forte: 'Super', leggero: 'Shot' }),         // le due metà del titolo grande
  descrizione: 'Super Shot: tennis 3D con lo smartphone come racchetta, sfida 1v1, prima e terza persona.',   // B95.8: senza la webcam
  evento: null,                                                     // nome dell'evento (null: nessuno)
  // riga dei partner nell'intro e nel menu: elenco di { testo } e { logo, alt } nell'ordine in cui si leggono (null: niente riga)
  partner: null,
  personaggi: Object.freeze({
    scelta: false,          // riga «Personaggi: Classici · Lob & Drop» e ?personaggi=
    mascotte: false,        // mascotte nella card di fine partita (GIF e 3D che ballano)
    persone3d: false,       // B85.8: personaggi 3D (natpf_personaggi3d.js) nella riga «Personaggi», solo programma Windows
    generici: true,         // B83: i personaggi inventati di Tennis Simulator (natpf_personaggi_generici.js), scelti nella
                            // pagina «Pronto per la partita» e ricordati (chiave tennis-simulator.personaggio)
    // B95 (audit del 29/11): mentre il modello di un personaggio 3D arriva, in campo non c'è nessuno ('nascosto') invece
    // del tennista disegnato nel codice (i personaggi «classici» che si vedevano per qualche secondo); null = come sempre
    attesa3d: 'nascosto',
  }),
  // B86 · aspetto dei personaggi in campo (solo il disegno, natpf_proporzioni.js e natpf_contatto_visivo.js):
  // scalaPersonaggi: scala di tutto il personaggio con la racchetta (1 = come nella fiera); contattoVisivo: la racchetta va
  // incontro alla palla nell'istante del colpo (tempo dello swing e allungo del braccio, salto nel servizio); passi: nella
  // corsa il piede a terra resta fermo sul campo (passo lungo quanto serve e più frequente, player_body_animation)
  // movenze (B86, natpf_movenze.js): il corpo intero segue clip ricavate da un giocatore vero (giro di anche e spalle, peso,
  // accompagnamento, preparazione mentre la palla arriva, passi laterali e incrociati, split-step); la fiera no
  // cameraConto (B98, segnalazione dell'utente del 04/12: «scatto» dopo «Sono pronto»): ms in cui la telecamera scivola
  // dalla schermata «Pronti a giocare» all'inquadratura del servizio durante il conto (0 = taglio netto, come in fiera)
  aspetto: Object.freeze({ scalaPersonaggi: 0.91, contattoVisivo: true, passi: true, movenze: true, cameraConto: 1100 }),
  // grafiche: cartelloni, scritte e loghi dell'evento nell'arena 3D. ambiente: dove si gioca (natpf_arena.js, AMBIENTI):
  // 'aperto' = campo turchese all'aperto, di giorno (B80, natpf_campo_aperto.js); 'palazzetto' = l'arena al chiuso.
  // ambienti (B81): i campi che chi gioca sceglie dal menu prima della partita (natpf_campi.js), nell'ordine delle schede;
  // ambiente è quello di base (chi non ha mai scelto, o un valore salvato che non si conosce)
  arena: Object.freeze({ grafiche: false, ambiente: 'aperto', ambienti: Object.freeze(['aperto', 'erba', 'terra', 'cemento', 'stadio']) }),   // B97.13: lo stadio di J
  // B82.2: chi gioca può accendere il rimbalzo realistico (Opzioni → «Rimbalzo realistico»); un pacchetto che non lo
  // dice (la fiera) non mostra la riga e gioca sempre con il rimbalzo di sempre (scelta dell'utente del 24/11)
  fisica: Object.freeze({ sceltaRimbalzo: true }),
  // B86 · regole del gioco approvate dall'utente il 26/11 perché i personaggi sembrino naturali (natpf_edition.js, GIOCO_FIERA;
  // misure in docs/b86/cpu-servizio.md): la CPU colpisce la palla a 0,7 m davanti a sé (fiera 1,32) e il lancio del servizio
  // sale a 2,8 m (5,4 m/s; fiera 6,32 m/s, 3,39 m). Le finestre del servizio rispetto al colmo restano quelle della fiera
  // B98 (scelta dell'utente del 04/12): la palla sale 0,5 m sopra il punto del colpo (colmo a 3,3 m) e si colpisce in discesa
  // salitaRete 0 (B98, scelta dell'utente del 04/12 «Sempre in fondo»: il personaggio andava spesso a rete e ci restava)
  // rientroGiusto 1 (audit per il lancio, 04/12): dopo il colpo il personaggio non scatta più via durante l'accompagnamento
  // per poi aspettare fermo: resta piantato un attimo e rientra al passo che serve (natpf_edition.js, RIENTRO)
  // finePuntoMorbido 1 (audit per il lancio, 04/12): a punto finito nessuno si blocca di colpo e nessuno compare di colpo al
  // servizio: chi correva frena e tutti vanno a piedi al posto del prossimo punto (natpf_movement.js, PAUSA)
  // compagniInerzia 1 (audit per il lancio, 05/12): nel doppio i compagni accelerano e frenano e al servizio sono già al loro
  // posto d'attesa; lentaInerzia 1: a «Lenta» chi gioca accelera e frena (svelto) e arriva giusto in tempo (natpf_movement.js)
  // cpuPianta 1 (audit per il lancio, 05/12): la CPU si pianta prima di colpire e non parte dalla parte sbagliata
  // doppioSpazio 1 (audit per il lancio, 05/12): nel doppio i due compagni non si attraversano; campoLimiti 1: chi corre
  // frena prima di finire oltre il punto più arretrato del piano (14,65 m dalla rete) o a più di 5,6 m dal centro;
  // pausaRincorsa 1: nella pausa chi è lontano dal posto del servizio (la CPU di Leggenda) ci arriva, senza il salto;
  // corsaIndietro 1: chi gioca corre all'indietro, verso il suo fondo, più piano (versione ridotta del rilievo R3)
  // profonditaLenta −0,8 (audit per il lancio, 05/12, rilievo 6): a «Lenta» la palla buona della CPU cade 0,8 m più vicino alla
  // rete (non sotto 6 m), così chi gioca colpisce di nuovo dopo aver visto il rimbalzo come in fiera (rimbalzo → impatto p50
  // da 0,24 a 0,52 s, la fiera 0,46; con −1,6 m 0,63 s, più lento della fiera; giocatori simulati, natpf_skill.cpuDepthLenta)
  gioco: Object.freeze({ cpuImpatto: 0.7, lancioVy: 5.4, lancioSopra: 0.5, salitaRete: 0, rientroGiusto: 1, finePuntoMorbido: 1, compagniInerzia: 1, lentaInerzia: 1, cpuPianta: 1, doppioSpazio: 1, campoLimiti: 1, pausaRincorsa: 1, corsaIndietro: 1, profonditaLenta: -0.8 }),
  // B94 (29/11/2026): lancio con la palla nella mano (carica in s, rilascio [lato, altezza, avanti] in m da chi batte, braccio
  // teso sopra il rilascio in m) e palla in proporzione (diametro minimo rispetto all'altezza dello schermo, scala massima
  // del modello della palla): natpf_lancio_mano.js
  lancio: Object.freeze({ carica: 0.3, rilascio: Object.freeze([0.24, 1.6, 0.3]), braccio: 0.3, pallaVera: Object.freeze({ schermo: 0.0095, massimo: 1.65 }) }),
  // B86 · «Aura shot» (richiesta dell'utente del 26/11): il colpo super di sempre (natpf_stroke_outcome.superShot) a schermo
  // si chiama «Aura shot» (scritta del colpo, barra della potenza, fine partita) e SOLO lui accende l'aura intorno a chi
  // l'ha fatto, con ogni personaggio (natpf_aura_campo.js). Solo l'aspetto: gioco, fisica, punti e CPU non cambiano.
  // false (la fiera): «Super!» e l'aura di prima (solo personaggi 3D, anche sui colpi oltre 110 km/h)
  // Audit per il lancio (05/12, docs/audit-lancio/rilievi/dati-natpf.md rilievo 7): superRelativo 1.1 = il colpo super («Power
  // shot») vuole un gesto almeno 1,1 volte il proprio colpo abituale (e sopra quasi tutti i propri colpi recenti), non più la
  // soglia uguale per tutti: lo fanno anche i bambini e gli adulti che tirano piano, e chi tira sempre forte non lo fa a ogni
  // colpo (natpf_stroke_outcome.superRelOf). 0 o assente: la soglia di sempre (la fiera)
  colpi: Object.freeze({ auraShot: true, superRelativo: 1.1 }),
  // Audit per il lancio (dati della fiera, rilievo 1, docs/audit-lancio/rilievi/dati-natpf.md): il tempo del colpo del
  // telefono come allo stand. perfettoAnticipo: «Perfetto» più largo dalla parte dell'anticipo (0,55 unità della finestra
  // invece di 0,35, il FAIR_PERFECT della modalità fiera: allo stand Perfetto dal 25,7 al 34,4%); cambia solo il voto
  // (natpf_skill.fairPerfect). anticipo 'adattivo': invece dei 100 ms fissi dello stand (B56: lo schermo e i telefoni dello
  // stand; a casa la TV fa colpire più tardi) il gesto vale come fatto più tardi dell'anticipo abituale di chi gioca,
  // misurato sui suoi colpi (scambi di prova e primi colpi della partita, da 0 a 150 ms, al più 10 ms a colpo) e ricordato
  // con il telefono (natpf_impact.ANTICIPO). null (la fiera): «Perfetto» di sempre e nessuna correzione fuori dalla
  // modalità fiera
  tempo: Object.freeze({ perfettoAnticipo: 0.55, anticipo: 'adattivo' }),
  // Audit per il lancio (dati della fiera, rilievo 2): dritto e rovescio al sicuro a casa (natpf_edition.gestiEdizione). In
  // fiera il segno girava in 147 scambi di prova su 493 con due soli voti, e il generico ricorda il segno con il telefono.
  // latoDallaPalla: con il verso del gesto incerto il lato lo dà la palla, come in fiera; votiSegno: il segno si gira negli
  // scambi di prova con 3 voti al contrario e nessuno a favore, sul telefono con 6 voti (fiera 6 e 8: a casa un segno girato
  // può servire davvero); provaIncerta: con i voti misti fino a 2 palle in più (al più 8 palle e 18 s); controlloLato: nei
  // primi 10 colpi chiari della partita, se il 70% è dalla parte opposta alla palla, il segno si gira una volta.
  // null (la fiera): le regole della modalità fiera (B71), come sempre
  gesti: Object.freeze({ latoDallaPalla: true, votiSegno: Object.freeze({ prova: 3, rilevatore: 6 }), provaIncerta: Object.freeze({ palle: 8, secondi: 18 }), controlloLato: Object.freeze({ colpi: 10, quota: 0.7 }) }),
  // Audit per il lancio (05/12, rilievo 8): servizio contro la CPU. assi true = il servizio a tempo e pieno a volte non lo prende
  // nessuno (sorteggio del 5% a Lenta, 4,5% a Media, 4% a Esperto, 3,5% a Leggenda, un quarto in più verso un angolo:
  // natpf_skill.serveAce; con gli assi «naturali», quando la CPU non ci arriva, il 4–7% dei servizi insegnati), e
  // quello colpito dopo il punto più alto del lancio è più lento e cade al centro del quadrato (natpf_stroke_outcome.SERVE_LATE).
  // I falli restano esclusi. false o assente: il servizio di sempre (la fiera)
  servizio: Object.freeze({ assi: true }),
  // audit per il lancio (05/12, docs/audit-lancio/rilievi/dati-natpf.md rilievo 10): negli scambi lunghi il «Perfetto» non
  // fallisce più per la sola pressione (diventa una palla corta e alta) e a Leggenda, con lo scambio caldo, la pressione stringe
  // la finestra del tempo invece di mandare in rete un colpo buono (natpf_edition.js, natpf_stroke_outcome.longRallyRules)
  scambio: Object.freeze({ pressioneSuPerfetto: false, spanPressCaldo: 2, caldoSulTempo: 1 }),
  // B86 · nomi dei livelli contro il computer nei testi della fine partita (natpf_who.levelName): quelli del menu di Super
  // Shot (natpf_super_shot.LIVELLI). null (la fiera): i nomi di sempre (natpf_who.LEVEL_NAME: Bambini, Facile, Evento…)
  // B95.7 (29/11, richiesta dell'utente: «quando ci sono i diversi game, il servizio deve essere alternato»): regola della
  // battuta di base (natpf_battuta.js): 'alternata' = un battitore per game come nel tennis; null = quella della fiera
  regole: Object.freeze({ battuta: 'alternata' }),
  // B97.13d · clip della guida «Come si gioca» (natpf_onboarding.js) dal campo di Super Shot, senza i marchi della fiera:
  // public/guide/generico/*.jpg (scripts/guide-clips.mjs con GUIDE_DIR=generico). null (la fiera): public/guide/*.jpg
  // B98.11 · asciutta: guida, schede dei gesti e lezioni con una riga grande per scheda (richiesta dell'utente del 03/12:
  // «tutorial molto più asciutti, testi grandi e sintetici»); nella fiera i testi di sempre
  guida: Object.freeze({ clip: 'guide/generico', asciutta: true }),
  // B95.8 (29/11, richiesta dell'utente: «togli i riferimenti alla webcam, tieni la funzionalità ma toglila perché non deve
  // essere utilizzata dal consumer finale»): webcam false = nessuna scelta né scritta della webcam nell'interfaccia (la
  // funzione resta nel codice, per esempio per le prove); null = come sempre
  controlli: Object.freeze({ webcam: false }),
  // B96.2 (revisione UX del 29/11: «il fullscreen non deve essere imposto durante la navigazione»): niente schermo intero
  // automatico al primo tasto; si apre solo con un comando esplicito (pulsante in campo, F, pausa) e si chiude tornando
  // al menu. null = come sempre (la fiera: schermo intero al primo input)
  schermo: Object.freeze({ interoAutomatico: false }),
  // B98.2 (revisione del 03/12): la pagina del telefono non chiede niente che il gioco sa già. lingua = lingua del gioco
  // principale, che il telefono segue (niente selettore sul telefono); telefono.chiedeNome false = niente «Come ti chiami?»
  lingua: 'it',
  telefono: Object.freeze({ chiedeNome: false }),
  // B98.4 (revisione del 03/12: fine partita con «azioni successive chiare», niente schermate intermedie): contro il
  // computer «Gioca ancora» rigioca subito la stessa partita (stesso livello; il livello si cambia dal menu), anche dal
  // telefono. false (la fiera): prima la scelta del livello (B47, natpf_rematch.js)
  finePartita: Object.freeze({ rivincitaDiretta: true }),
  // B98.5 (revisione del 03/12: «impostazioni ereditate dalla fiera»): voci delle Opzioni che a casa non servono e non si
  // mostrano, con il valore fisso. puntatore 'normale' = niente freccia gialla da ledwall (natpf_cursor.js);
  // movimentiVideo true = i colpi disegnati come nel video, sempre (natpf_forehand_video.js). null (la fiera): si scelgono
  opzioni: Object.freeze({ puntatore: 'normale', movimentiVideo: true }),
  // B98.10: presa e gesti del telefono mostrati in 3D vero (natpf_presa3d.js) al posto della figura piatta
  dimostrazioni: Object.freeze({ treD: true }),
  // Audit per il lancio (05/12, docs/audit-lancio/rilievi/dati-natpf.md rilievo 5) · «Su misura» a casa: ricordaSuMisura = il
  // livello raggiunto si ricorda nel browser (localStorage «supershot.suMisura») e alla visita dopo, al ritorno al menu o al
  // cambio di livello si riparte da lì invece che da capo; suMisuraFinoALeggenda = sale oltre Esperto, verso Leggenda, per chi
  // gioca bene (natpf_evento.js, natpf_skill.eventoLevelAt). Assenti o false (la fiera): riparte da capo e si ferma a Esperto
  livelli: Object.freeze({ nomi: Object.freeze({ bambini: 'Lenta', casual: 'Media', evento: 'Su misura', pro: 'Esperto', leggenda: 'Leggenda' }), ricordaSuMisura: true, suMisuraFinoALeggenda: true }),
  // B86 · qualità grafica dei campi (docs/b86/campi.md): livelli Alto, Medio e Basso scelti da soli (o in Opzioni → «Qualità
  // grafica»), con densità dei pixel, ombre e dettaglio delle superfici del livello (natpf_qualita.js). false (la fiera):
  // tutto come sempre
  grafica: Object.freeze({ livelli: true }),
  intro: Object.freeze({ trailer: false }),    // trailer dell'evento prima del titolo (false: il video senza marchi)
  // B86: tabellone in partita. 'striscia' = la striscia orizzontale in alto al centro di «Super Shot» (natpf-round.css,
  // radice <html> con data-ed-striscia); 'riquadro' = il riquadro a due righe in alto a sinistra (B17.3, la fiera)
  tabellone: 'striscia',
  stand: false,             // pannello dello stand, modalità fiera, chiosco, salvaschermo, registro, telecomando, classifica di fine partita
  testi: Object.freeze({
    arena: 'Arena in 3D',
    telefono: 'Smartphone come racchetta',
    racchetta: 'Racchetta · smartphone',
    certificato: 'certificato',
    tesseraTelefono: 'Racchetta',
    // B98.13: testi della fiera che in Super Shot si potevano ancora leggere (suggerimento del pulsante di pausa, riga del certificato)
    pausa: 'Pausa (Esc)',
    certificatoLan: '',
  }),
});
