// B79 · Edizione nella costruzione (docs/b79/piano-separazione.md). NATPF_EDIZIONE=<id> (di base: generico):
//   • scrive nel gioco la costante __NATPF_EDIZIONE__ (src/natpf/natpf_edition.js la legge);
//   • applica il pacchetto a index.html (titolo, testi, riga dei partner, segni sulla radice), in sviluppo e nella build;
//   • nella build scrive dist/edizione.json { edizione, nome }: natpf-desktop/scripts/prepara.mjs controlla che sia quella
//     attesa prima di fare l'installer.
// Un nome sconosciuto ferma la costruzione (meglio di un pacchetto con l'edizione sbagliata).
import { EDIZIONI, EDIZIONE_BASE, edizioneNota, applicaHtml } from '../src/natpf/natpf_edition.js';

export function edizioneDiCostruzione(env = process.env){
  const raw = String(env.NATPF_EDIZIONE || '').trim().toLowerCase();
  if (!raw) return EDIZIONE_BASE;
  const id = edizioneNota(raw);
  if (!id) throw new Error(`[edizione] NATPF_EDIZIONE=${raw} non esiste: ${Object.keys(EDIZIONI).join(', ')}`);
  return id;
}
// B98.13 · Super Shot costruito con lo «Stadio» (VITE_SS_MENU=stadio) ha l'intro nativa, senza video: la pagina non deve
// scaricare il video di prima (1,2 MB) né la sua ultima inquadratura. L'indirizzo resta in data-src: natpf_intro.js lo
// rimette se si apre un altro stile con ?menu=. Fiera e build senza lo Stadio: pagina identica a prima.
export function introSenzaVideo(html){
  return String(html)
    .replace(/(<img class="intro-still") src=("[^"]*")/, '$1 data-src=$2')
    .replace(/(<video class="intro-video" id="intro-video") src=("[^"]*")([^>]*?) preload="auto"/, '$1 data-src=$2$3 preload="none"');
}
export const stileDiCostruzione = (env = process.env) => String(env.VITE_SS_MENU || '').trim().toLowerCase();
export function edizionePlugin({ id = edizioneDiCostruzione(), stile = stileDiCostruzione() } = {}){
  const ed = EDIZIONI[id], nativa = id === 'generico' && stile === 'stadio';
  return {
    name: 'natpf-edizione',
    config: () => ({ define: { __NATPF_EDIZIONE__: JSON.stringify(id) } }),
    transformIndexHtml: { order: 'pre', handler: html => (nativa ? introSenzaVideo(applicaHtml(html, ed)) : applicaHtml(html, ed)) },
    generateBundle(){ this.emitFile({ type: 'asset', fileName: 'edizione.json', source: JSON.stringify({ edizione: ed.id, nome: ed.nome }) + '\n' }); },
  };
}
