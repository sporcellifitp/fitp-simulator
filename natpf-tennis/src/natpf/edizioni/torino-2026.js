// B79 · Primo pacchetto evento: la fiera di Torino, novembre 2026 («NATPF Simulator» allo stand delle Nitto ATP Finals).
// Con questo pacchetto acceso il gioco è quello pubblicato fino alla 2026-11-22.1, identico: marchio dell'evento, riga
// dei partner, Lob e Drop, arena con le grafiche dell'evento, trailer, funzioni dello stand.
// Si accende con NATPF_EDIZIONE=torino-2026 nella costruzione, o con ?edizione=torino-2026 nell'indirizzo
// (natpf_edition.js). Solo dati: le stesse voci di edizioni/generico.js. I file dell'evento (loghi in site/assets/brand,
// grafiche in site/assets/arena, mascotte in public/media, trailer in natpf-desktop/media) restano nel repository.
export default Object.freeze({
  id: 'torino-2026',
  nome: 'NATPF Simulator',
  titolo: Object.freeze({ forte: 'NATPF', leggero: 'Simulator' }),
  descrizione: 'NATPF Simulator: il tennis 3D delle Nitto ATP Finals di Torino. Smartphone o webcam come racchetta, sfida 1v1, prima e terza persona.',
  evento: 'Nitto ATP Finals · Torino 2026',
  // (i loghi si scrivono con il nome intero: scripts/natpf-site-plugin.mjs copia nella build quelli che trova nominati)
  partner: Object.freeze([
    Object.freeze({ testo: 'Un progetto' }),
    Object.freeze({ logo: './natpf/assets/brand/esports-fitp-neg.png', alt: 'Esports FITP' }),
    Object.freeze({ testo: 'per le' }),
    Object.freeze({ logo: './natpf/assets/brand/nitto-atp-finals-white.png', alt: 'Nitto ATP Finals' }),
  ]),
  personaggi: Object.freeze({ scelta: true, mascotte: true, generici: false, persone3d: true, attesa3d: null }),   // B83: niente personaggi del generico; B85.8: personaggi 3D
  aspetto: Object.freeze({ scalaPersonaggi: 1, contattoVisivo: false, passi: false, movenze: false, cameraConto: 0 }),   // B86: personaggi e colpi disegnati come sempre
  arena: Object.freeze({ grafiche: true, ambiente: 'palazzetto', ambienti: Object.freeze(['palazzetto']) }),   // B81: un campo solo, niente scelta nel menu
  fisica: Object.freeze({ sceltaRimbalzo: false }),   // B82.2: la fiera non ha la riga «Rimbalzo realistico» (scelta dell'utente del 24/11)
  gioco: Object.freeze({ cpuImpatto: 1.32, lancioVy: 6.32, lancioSopra: 0, salitaRete: 1, rientroGiusto: 0, finePuntoMorbido: 0, compagniInerzia: 0, lentaInerzia: 0, cpuPianta: 0, doppioSpazio: 0, campoLimiti: 0, pausaRincorsa: 0, corsaIndietro: 0, profonditaLenta: 0 }),   // B86: CPU e lancio del servizio come sempre (il generico: 0,7 m e 5,4 m/s)
  lancio: Object.freeze({ carica: null, rilascio: null, braccio: null, pallaVera: null }),   // B94: lancio e palla come sempre
  colpi: Object.freeze({ auraShot: false, superRelativo: 0 }),          // B86: in fiera «Super!» e l'aura dei personaggi 3D come oggi; audit per il lancio: la soglia del colpo super di sempre
  tempo: Object.freeze({ perfettoAnticipo: null, anticipo: null }),   // audit per il lancio: il tempo del colpo lo corregge la modalità fiera (B56, B71), come sempre
  gesti: Object.freeze({ latoDallaPalla: null, votiSegno: null, provaIncerta: null, controlloLato: null }),   // audit per il lancio: dritto e rovescio con le regole della modalità fiera (B71), come sempre
  servizio: Object.freeze({ assi: false }),   // audit per il lancio: il servizio di sempre (niente assi sorteggiati, il ritardo come sempre)
  scambio: Object.freeze({ pressioneSuPerfetto: true, spanPressCaldo: null, caldoSulTempo: 0 }),   // audit per il lancio: scambi lunghi come sempre
  regole: Object.freeze({ battuta: null }),
  guida: Object.freeze({ clip: null, asciutta: false }),   // B97.13d: clip della guida di sempre (public/guide/*.jpg)
  controlli: Object.freeze({ webcam: null }),   // B95.8: la webcam si sceglie come sempre
  lingua: null,   // B98.2: in fiera ogni telefono sceglie la sua lingua (B72)
  telefono: Object.freeze({ chiedeNome: null }),   // B98.2: il nome si chiede sul telefono, come sempre (B54)
  finePartita: Object.freeze({ rivincitaDiretta: false }),   // B98.4: dopo «Rivincita» la scelta del livello (B47)
  opzioni: Object.freeze({ puntatore: null, movimentiVideo: null }),   // B98.5: in fiera puntatore e movimenti si scelgono nelle Opzioni
  dimostrazioni: Object.freeze({ treD: false }),   // B98.10: in fiera restano la figura e l'animazione di prima
  schermo: Object.freeze({ interoAutomatico: null }),   // B96.2: schermo intero al primo input, come sempre   // B95.7: battuta di base quella dello stand («Sempre lo stesso», B47)
  livelli: Object.freeze({ nomi: null, ricordaSuMisura: false, suMisuraFinoALeggenda: false }),   // B86: nei testi i nomi dei livelli di sempre (natpf_who.LEVEL_NAME); audit per il lancio: «Evento» riparte da capo a ogni giocatore e si ferma a k = 1
  grafica: Object.freeze({ livelli: false }),   // B86: niente livelli di qualità grafica, il disegno di sempre
  intro: Object.freeze({ trailer: true }),
  tabellone: 'riquadro',   // B86: il riquadro a due righe in alto a sinistra di sempre (la striscia è del generico)
  stand: true,
  testi: Object.freeze({
    arena: 'Arena NATPF in 3D',
    telefono: 'Smartphone come racchetta (NATPF)',
    racchetta: 'Racchetta · smartphone NATPF',
    certificato: 'certificato NATPF',
    tesseraTelefono: 'NATPF',
    pausa: 'Pausa (Esc) · tenuto premuto 3 secondi: pannello dello stand',
    certificatoLan: ' Nella versione LAN classica apri anche «PREPARA I TELEFONI» sul PC.',
  }),
});
