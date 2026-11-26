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
  personaggi: Object.freeze({ scelta: true, mascotte: true, generici: false, persone3d: true }),   // B83: niente personaggi del generico; B85.8: personaggi 3D
  arena: Object.freeze({ grafiche: true, ambiente: 'palazzetto', ambienti: Object.freeze(['palazzetto']) }),   // B81: un campo solo, niente scelta nel menu
  fisica: Object.freeze({ sceltaRimbalzo: false }),   // B82.2: la fiera non ha la riga «Rimbalzo realistico» (scelta dell'utente del 24/11)
  intro: Object.freeze({ trailer: true }),
  stand: true,
  testi: Object.freeze({
    arena: 'Arena NATPF in 3D',
    telefono: 'Smartphone come racchetta (NATPF)',
    racchetta: 'Racchetta · smartphone NATPF',
    certificato: 'certificato NATPF',
    tesseraTelefono: 'NATPF',
  }),
});
