// B79.7 · Pagina del telefono senza il nome dell'evento quando il gioco è quello generico («Tennis Simulator»).
// La pagina è una sola (site/tennis/racchetta.html) ed è servita così com'è da tutte le copie del gioco: di suo porta
// i testi della fiera («NATPF»), come sempre. Il gioco generico aggiunge «ed=generico» all'indirizzo del QR
// (natpf-tennis/src/natpf/natpf_phone_racket.js, phoneSearch): con quello la pagina cambia titolo, scritta nell'anello e
// il testo del certificato. Senza il parametro (tutti i QR della fiera, l'app Android dello stand) non cambia niente.
// Funzioni pure: le provano tools/test/b79-telefono.test.mjs.
export const ED_PARAM = 'ed';
export const ED_GENERICO = 'generico';
export const TESTI_TELEFONO = Object.freeze({
  fiera: Object.freeze({
    titolo: 'NATPF Simulator · controller smartphone',
    marchio: 'NATPF',
    certificato: 'I sensori vogliono una pagina https. In LAN serve il certificato NATPF sul telefono.',
  }),
  generico: Object.freeze({
    titolo: 'Tennis Simulator · controller smartphone',
    marchio: 'TENNIS',
    certificato: 'I sensori vogliono una pagina https. In LAN serve il certificato del gioco sul telefono.',
  }),
});
// edizione della pagina dall'indirizzo: 'generico' solo con ed=generico, altrimenti quella di sempre
export function edizioneTelefono(search = ''){
  try { return new URLSearchParams(search || '').get(ED_PARAM) === ED_GENERICO ? 'generico' : 'fiera'; } catch { return 'fiera'; }
}
export const testiTelefono = (search = '') => TESTI_TELEFONO[edizioneTelefono(search)];
// Lato del gioco: la parte «?…» dell'indirizzo del QR con l'edizione. generico falso → la stringa resta com'è
// (i QR della fiera non cambiano di un carattere)
export function searchConEdizione(search = '', generico = false){
  if (!generico) return search || '';
  const s = String(search || '');
  return `${s}${s.includes('?') ? '&' : '?'}${ED_PARAM}=${ED_GENERICO}`;
}
// Mette sulla pagina i testi dell'edizione. Per la fiera non tocca niente (la pagina li ha già).
export function applicaEdizioneTelefono(doc = globalThis.document, search = globalThis.location?.search || ''){
  if (edizioneTelefono(search) !== 'generico' || !doc) return false;
  const t = TESTI_TELEFONO.generico;
  doc.title = t.titolo;
  const big = doc.getElementById?.('big');
  if (big && big.textContent === TESTI_TELEFONO.fiera.marchio) big.textContent = t.marchio;
  return true;
}
