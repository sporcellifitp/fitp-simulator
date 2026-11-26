// B86 movenze · Serie delle misure di un video di riferimento. node analisi.mjs <cartella scheletri> <nome> [passo]
import fs from 'node:fs'; import path from 'node:path';
import { canonica, aTerra, serie, velocita, G, len, controlloDoppi, statura } from './scheletro.mjs';
import { RIFERIMENTI } from './riferimenti.mjs';
const [DIR, NOME, PASSO] = process.argv.slice(2);
const S = JSON.parse(fs.readFileSync(path.join(DIR, NOME + '.json'))), cfg = RIFERIMENTI[NOME];
console.log(NOME, 'fps', S.fps, 'fotogrammi', S.n, 'con scheletro', S.trovati, 'doppione', JSON.stringify(controlloDoppi(S)));
const C = aTerra(canonica(S, cfg), cfg);
console.log('inclinazione camera', C.inclinazione.toFixed(1), 'affinamento', C.affinamento.toFixed(1), 'statura', statura(C.lung).toFixed(2));
console.log('ossa (m, variazione %):', Object.entries(C.lung).map(([j, l]) => `${Object.keys(G)[j]} ${l.toFixed(3)} ${(C.variazione[j]*100).toFixed(0)}%`).join(' · '));
const M = serie(C), vd = velocita(C, G.rwr), f = (x, n = 0) => (x >= 0 ? ' ' : '') + x.toFixed(n);
console.log('  i  bacino spalle  sep avanti rete | piedi ang ginS ginD bacY peso | polsoD x     y     z   v(m/s) gom | polsoS x    y    z  | cont');
for (let i = 0; i < M.length; i += +(PASSO || 2)){ const m = M[i];
  console.log(String(i).padStart(3), f(m.bacino).padStart(6), f(m.spalle).padStart(6), f(m.separazione).padStart(5), f(m.avanti).padStart(5), f(m.bustoRete).padStart(5), '|', m.piediDist.toFixed(2), f(m.piediAng).padStart(4), f(m.ginS).padStart(4), f(m.ginD).padStart(4), m.bacinoY.toFixed(2), m.pesoPiede.toFixed(2), '|',
    f(m.polsoD[0], 2), f(m.polsoDy, 2), f(m.polsoD[2], 2), len(vd[i]).toFixed(1).padStart(5), f(m.gomitoD).padStart(4), '|', f(m.polsoS[0], 2), f(m.polsoSy, 2), f(m.polsoS[2], 2), '|', (C.contatti.l[i] ? 'S' : '-') + (C.contatti.r[i] ? 'D' : '-'), i === cfg.contatto ? '<< contatto' : ''); }
