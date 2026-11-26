import * as THREE from '/home/user/foro-italico-world/natpf-tennis/node_modules/three/build/three.module.js';
const M = await import('/home/user/foro-italico-world/docs/b85/direzioni/d2/proto/personaggio-d2.js');
const K = M.creaKit(THREE, {});
let tri = 0, mesh = 0, mats = new Set();
for (let i = 0; i < 20; i++){ const g = M.creaSpettatore(K, i); g.traverse(o => { if (o.isMesh){ mesh++; mats.add(o.material.type); const q = o.geometry; tri += (q.index ? q.index.count : q.attributes.position.count)/3; } }); }
console.log(JSON.stringify({ spettatori: 20, triPerPersona: tri/20, meshPerPersona: mesh/20, tipiMateriale: [...mats] }));
