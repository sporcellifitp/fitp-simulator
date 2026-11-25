// B79 · Edizione di base: il gioco generico «Tennis Simulator» (docs/b79/piano-separazione.md). Nessun evento, nessun
// marchio di terzi, personaggi Classici, niente funzioni dello stand. È anche la forma di un pacchetto: ogni pacchetto
// evento (edizioni/<evento>.js) dichiara le stesse voci. Solo dati: niente codice, niente import.
export default Object.freeze({
  id: 'generico',
  nome: 'Tennis Simulator',                                         // titolo della pagina, intro, condivisione
  titolo: Object.freeze({ forte: 'Tennis', leggero: 'Simulator' }), // le due metà del titolo grande
  descrizione: 'Tennis Simulator: tennis 3D con lo smartphone o la webcam come racchetta, sfida 1v1, prima e terza persona.',
  evento: null,                                                     // nome dell'evento (null: nessuno)
  // riga dei partner nell'intro e nel menu: elenco di { testo } e { logo, alt } nell'ordine in cui si leggono (null: niente riga)
  partner: null,
  personaggi: Object.freeze({
    scelta: false,          // riga «Personaggi: Classici · Lob & Drop» e ?personaggi=
    mascotte: false,        // mascotte nella card di fine partita (GIF e 3D che ballano)
    persone3d: false,       // B85.8: personaggi 3D (natpf_personaggi3d.js) nella riga «Personaggi», solo programma Windows
    generici: true,         // B83: i personaggi inventati di Tennis Simulator (natpf_personaggi_generici.js), scelti nella
                            // pagina «Pronto per la partita» e ricordati (chiave tennis-simulator.personaggio)
  }),
  // grafiche: cartelloni, scritte e loghi dell'evento nell'arena 3D. ambiente: dove si gioca (natpf_arena.js, AMBIENTI):
  // 'aperto' = campo turchese all'aperto, di giorno (B80, natpf_campo_aperto.js); 'palazzetto' = l'arena al chiuso.
  // ambienti (B81): i campi che chi gioca sceglie dal menu prima della partita (natpf_campi.js), nell'ordine delle schede;
  // ambiente è quello di base (chi non ha mai scelto, o un valore salvato che non si conosce)
  arena: Object.freeze({ grafiche: false, ambiente: 'aperto', ambienti: Object.freeze(['aperto', 'erba', 'terra', 'cemento']) }),
  // B82.2: chi gioca può accendere il rimbalzo realistico (Opzioni → «Rimbalzo realistico»); un pacchetto che non lo
  // dice (la fiera) non mostra la riga e gioca sempre con il rimbalzo di sempre (scelta dell'utente del 24/11)
  fisica: Object.freeze({ sceltaRimbalzo: true }),
  intro: Object.freeze({ trailer: false }),    // trailer dell'evento prima del titolo (false: il video senza marchi)
  stand: false,             // pannello dello stand, modalità fiera, chiosco, salvaschermo, registro, telecomando, classifica di fine partita
  testi: Object.freeze({
    arena: 'Arena in 3D',
    telefono: 'Smartphone come racchetta',
    racchetta: 'Racchetta · smartphone',
    certificato: 'certificato',
    tesseraTelefono: 'Racchetta',
  }),
});
