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
export function edizionePlugin({ id = edizioneDiCostruzione() } = {}){
  const ed = EDIZIONI[id];
  return {
    name: 'natpf-edizione',
    config: () => ({ define: { __NATPF_EDIZIONE__: JSON.stringify(id) } }),
    transformIndexHtml: { order: 'pre', handler: html => applicaHtml(html, ed) },
    generateBundle(){ this.emitFile({ type: 'asset', fileName: 'edizione.json', source: JSON.stringify({ edizione: ed.id, nome: ed.nome }) + '\n' }); },
  };
}
