// B81 · conta i pezzi di ogni campo all'aperto costruito con Node (senza disegno): mesh, triangoli, mesh che fanno ombra,
// tele, persone in tribuna. Serve alla nota docs/b81/campi.md (i numeri del disegno vero sono nella prova nel browser
// tools/e2e/natpf-b81-campi.mjs).
//   cd natpf-tennis && node --import ./test/register.mjs scripts/audit/b81-campi-conta.mjs
import * as THREE from 'three';
import { buildCampoAperto, costruisciAllAperto } from '../../src/natpf/natpf_campo_aperto.js';
import { TEMI_CAMPI } from '../../src/natpf/natpf_campi_aperti.js';

function finto(){
  const base = { measureText: t => ({ width: String(t).length*10 }), createLinearGradient: () => ({ addColorStop(){} }), createRadialGradient: () => ({ addColorStop(){} }) };
  return new Proxy(base, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
}
const tela = (w, h) => { const x = finto(); return { width: w, height: h, getContext: () => x }; };
export function contaCampo(costruisci){
  let s = 7; const caso = () => ((s = (s*16807) % 2147483647) / 2147483647);
  const sc = new THREE.Scene(), A = costruisci(sc, { tela, caso });
  let mesh = 0, triangoli = 0, ombre = 0, pixel = 0; const tele = new Set();
  A.group.traverse(o => {
    if (!o.isMesh && !o.isSprite) return;
    mesh++;
    const m = o.material?.map; if (m && !tele.has(m.name)){ tele.add(m.name); pixel += (m.image?.width || 0)*(m.image?.height || 0); }
    if (o.isSprite) return;
    const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count)/3;
    triangoli += n*(o.isInstancedMesh ? o.count : 1);
    if (o.castShadow) ombre++;
  });
  return { mesh, triangoli: Math.round(triangoli), ombre, tele: tele.size, pixel, persone: A.persone };
}
const campi = { aperto: (sc, o) => buildCampoAperto(sc, o), ...Object.fromEntries(Object.entries(TEMI_CAMPI).map(([id, T]) => [id, (sc, o) => costruisciAllAperto(sc, T, o)])) };
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) for (const [id, f] of Object.entries(campi)) console.log(id, JSON.stringify(contaCampo(f)));
