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
    titolo: 'Super Shot · controller smartphone',
    marchio: 'SUPER SHOT',
    certificato: 'I sensori vogliono una pagina https. In LAN serve il certificato del gioco sul telefono.',
  }),
});
// B95.5: colore della barra del browser e icona di Super Shot. B98.13: colori dello «Stadio» (pallina lime su inchiostro)
export const TEMA_GENERICO = Object.freeze({
  colore: '#10131A',
  icona: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2310131A'/%3E%3Ccircle cx='32' cy='32' r='20' fill='%23C8F031'/%3E%3Cpath d='M15 26c9 2 14 8 14 16M49 38c-9-2-14-8-14-16' stroke='%2310131A' stroke-width='3' fill='none'/%3E%3C/svg%3E",
});
// edizione della pagina dall'indirizzo: 'generico' solo con ed=generico, altrimenti quella di sempre
export function edizioneTelefono(search = ''){
  try { return new URLSearchParams(search || '').get(ED_PARAM) === ED_GENERICO ? 'generico' : 'fiera'; } catch { return 'fiera'; }
}
export const testiTelefono = (search = '') => TESTI_TELEFONO[edizioneTelefono(search)];
// Lato del gioco: la parte «?…» dell'indirizzo del QR con l'edizione. generico falso → la stringa resta com'è
// (i QR della fiera non cambiano di un carattere)
// B98.2: con la lingua del gioco principale ('it' | 'en') anche «lg=…»: la pagina del telefono la segue e non la chiede
export const LINGUA_PARAM = 'lg';
export function searchConEdizione(search = '', generico = false, lingua = null){
  if (!generico) return search || '';
  const s = String(search || '');
  return `${s}${s.includes('?') ? '&' : '?'}${ED_PARAM}=${ED_GENERICO}${lingua === 'it' || lingua === 'en' ? `&${LINGUA_PARAM}=${lingua}` : ''}`;
}
// B98.2 · Lingua della pagina decisa dal gioco: solo nel generico. 'it' | 'en' dal QR (lg), 'it' se manca; null per la
// fiera (lì la sceglie chi gioca, sul telefono)
export function linguaDalGioco(search = ''){
  if (edizioneTelefono(search) !== 'generico') return null;
  try { const v = new URLSearchParams(search || '').get(LINGUA_PARAM); return v === 'en' ? 'en' : 'it'; } catch { return 'it'; }
}
// Mette sulla pagina i testi dell'edizione. Per la fiera non tocca niente (la pagina li ha già).
export function applicaEdizioneTelefono(doc = globalThis.document, search = globalThis.location?.search || ''){
  if (edizioneTelefono(search) !== 'generico' || !doc) return false;
  const t = TESTI_TELEFONO.generico;
  doc.title = t.titolo;
  const big = doc.getElementById?.('big');
  if (big && big.textContent === TESTI_TELEFONO.fiera.marchio) big.textContent = t.marchio;
  // B95.5 (audit del 29/11): colori (racchetta.html, html[data-ed="generico"]), colore della barra e icona di Super Shot
  if (doc.documentElement?.setAttribute) doc.documentElement.setAttribute('data-ed', ED_GENERICO);
  const meta = doc.querySelector?.('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', TEMA_GENERICO.colore);
  const icona = doc.querySelector?.('link[rel="icon"]');
  if (icona) icona.setAttribute('href', TEMA_GENERICO.icona);
  return true;
}
