// Audit movenze · CONFRONTO compatto tra configurazioni (famiglia × mano × fps × livello). Una tabella corta per configurazione.
//   node --import ./test/register.mjs .../confronto.mjs [--punti 12] [--solo 0,1,2] [--out prefisso]
import fs from 'node:fs';
import { misura } from './sampler.mjs';
import { riassumi } from './analisi.mjs';
import * as L from './lib.mjs';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const punti = +arg('--punti', '12');
const base = { personaggi: '3d', mano: 'destra', disegno: 2, punti, seme: 86, livello: 'casual', profilo: 'medio', edizione: 'generico', mascotte: false };
const lista = [
  { ...base, nome: '3d-destra-60' }, { ...base, personaggi: 'codice', nome: 'codice-destra-60' },
  { ...base, mano: 'mancino', nome: '3d-mancino-60' }, { ...base, personaggi: 'codice', mano: 'mancino', nome: 'codice-mancino-60' },
  { ...base, disegno: 4, nome: '3d-destra-30' }, { ...base, disegno: 'singhiozzo', nome: '3d-destra-singhiozzo' },
  { ...base, livello: 'pro', profilo: 'preciso', nome: '3d-destra-60-pro-preciso' }, { ...base, livello: 'evento', profilo: 'amatore', nome: '3d-destra-60-evento-amatore' },
  { ...base, edizione: 'torino-2026', nome: 'fiera-3d-destra-60' },
];
const solo = arg('--solo'); const quali = solo ? solo.split(',').map(Number) : lista.map((_, i) => i);
const col = ['gruppo', 'n', 'errCentro', 'quota', 'avantiBacino', 'saltoPalla', 'saltoRacc', 'v4prima', 'vRacc', 'gomito', 'giroManico', 'catenaOk', 'stessoFot', 'scattoPeggio', 'ginIndietro', 'piedeScivola', 'mano2', 'sguardo', 'inCorsa'];
for (const i of quali){ const o = lista[i];
  try {
    const { A } = misura(o); const R = riassumi(A.colpi).filter(r => r.n >= 2 || /servizio|vol|schiacc/.test(r.gruppo));
    console.log(`\n##### [${i}] ${o.nome} · traiettoria ${A.traiettoria} · ${A.colpi.length} colpi · scatti/s giocatore ${A.globali.giocatore?.scattiAlSecondo} CPU ${A.globali.CPU?.scattiAlSecondo} · attesa mano2↔gola ${A.attese.map(a => a.secondaManoGolaMed).join('/')}`);
    console.log(L.tabella(R, col));
    const sv = A.colpi.filter(c => c.servizio); for (const k of ['giocatore', 'CPU']){ const s = sv.filter(c => (c.chi === k || c.chi === (k === 'CPU' ? 1 : 0))).map(c => c.servizio); if (s.length) console.log(`  servizio ${k}: lancio→colpo ${L.r(L.med(s.map(x => x.lancioAlColpo)))} s · colmo ${L.r(L.med(s.map(x => x.colmoPalla)))} · quota colpo ${L.r(L.med(s.map(x => x.quotaColpo)))} (${L.r(L.med(s.map(x => x.quotaSuStatura)))}× statura) · centro corde ${L.r(L.med(s.map(x => x.centroCordeContatto)))} · salto ${L.r(L.med(s.map(x => x.salto)))} · gomito ${L.r(L.med(s.map(x => x.gomitoContatto)), 0)}° · caduta racchetta: punta sotto la spalla ${L.r(L.med(s.map(x => x.cadutaRacchetta?.puntaSottoSpalla)))} m · ginocchia trofeo ${s[0].ginocchiaTrofeo}`); }
    if (arg('--out')) fs.writeFileSync(`${arg('--out')}-${o.nome}.json`, JSON.stringify(A));
  } catch (e){ console.log(`\n##### [${i}] ${o.nome}: ERRORE ${e.message}`); }
}
