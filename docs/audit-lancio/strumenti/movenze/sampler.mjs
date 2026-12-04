// Audit movenze · CAMPIONATORE. Fa giocare partite vere senza browser e misura ogni colpo (analisi.mjs).
//   cd natpf-tennis
//   node --import ./test/register.mjs docs/audit-lancio/strumenti/movimentoenze/sampler.mjs [opzioni]
// Opzioni (tutte facoltative):
//   --personaggi 3d|codice      famiglia (3d: Fulmine e Aura dai GLB; codice: personaggi costruiti nel codice)
//   --mano destra|mancino       mano di chi gioca (la CPU è sempre destra)
//   --disegno 2|4|6|singhiozzo  passi di fisica (120 Hz) per fotogramma: 2 = 60 Hz, 4 = 30 Hz, 6 = 20 Hz, singhiozzo = 60 Hz con buchi
//   --punti 12 --seme 86 --livello casual|pro|evento --profilo medio|preciso|umano|amatore
//   --edizione generico|torino-2026   (fiera: movenze spente; con --mascotte Lob & Drop)
//   --out file.json             tutte le misure per colpo
//   --colpi                     stampa una riga per colpo
//   --tutte                     matrice intera (famiglia × mano × fps) con il riassunto di ognuna
import fs from 'node:fs';
import { cattura } from './cattura.mjs';
import { analizza, riassumi } from './analisi.mjs';
import * as L from './lib.mjs';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ha = k => process.argv.includes(k);
const num = x => (x === 'singhiozzo' ? x : +x);

export function misura(o){ const C = cattura(o), A = analizza(C); return { C, A }; }
function stampa(A, righeColpi = false){
  const o = A.opzioni;
  console.log(`\n##### ${o.edizione} · personaggi ${o.personaggi} · chi gioca ${o.mano} · disegno ${o.disegno === 'singhiozzo' ? '60 Hz con singhiozzi' : (120/o.disegno) + ' Hz'} · ${o.livello}/${o.profilo} · ${o.punti} punti · traiettoria ${A.traiettoria} · ${A.colpi.length} colpi`);
  console.log('globali:', JSON.stringify(A.globali));
  console.log('attesa:', JSON.stringify(A.attese));
  const R = riassumi(A.colpi);
  const col = ['gruppo', 'n', 'errCentro', 'quota', 'quotaSuStat', 'avantiBacino', 'lato', 'vRacc', 'vPalla', 'palla/racc', 'piatto'];
  const col2 = ['gruppo', 'n', 'gomito', 'X', 'inizioGiro', 'giroMax', 'spalleC', 'swing', 'accomp', 'ritorno', 'catenaOk', 'stessoFot', 'scattoPeggio', 'piedeScivola', 'appoggio', 'peso', 'inCorsa', 'sguardo'];
  const col3 = ['gruppo', 'n', 'saltoPalla', 'saltoRacc', 'saltoPolso', 'v4prima', 'frustata', 'stallo', 'polso', 'giroManico', 'allungo', 'ginIndietro', 'collo', 'busto', 'mano2', 'pugno'];
  console.log(L.tabella(R, col)); console.log(L.tabella(R, col2)); console.log(L.tabella(R, col3));
  if (righeColpi) for (const c of A.colpi) console.log(JSON.stringify(c));
}
if (import.meta.url.endsWith(process.argv[1].split('/').pop())){
  const base = { personaggi: arg('--personaggi', '3d'), mano: arg('--mano', 'destra'), disegno: num(arg('--disegno', '2')), punti: +arg('--punti', '12'), seme: +arg('--seme', '86'), livello: arg('--livello', 'casual'), profilo: arg('--profilo', 'medio'), edizione: arg('--edizione', 'generico'), mascotte: ha('--mascotte') };
  const lista = ha('--tutte') ? [
    { ...base, personaggi: '3d', mano: 'destra', disegno: 2 }, { ...base, personaggi: 'codice', mano: 'destra', disegno: 2 },
    { ...base, personaggi: '3d', mano: 'mancino', disegno: 2 }, { ...base, personaggi: 'codice', mano: 'mancino', disegno: 2 },
    { ...base, personaggi: '3d', mano: 'destra', disegno: 4 }, { ...base, personaggi: '3d', mano: 'destra', disegno: 'singhiozzo' },
  ] : [base];
  const tutto = [];
  for (const o of lista){ const { A } = misura(o); stampa(A, ha('--colpi')); tutto.push(A); }
  const f = arg('--out'); if (f) fs.writeFileSync(f, JSON.stringify(tutto.length === 1 ? tutto[0] : tutto));
}
