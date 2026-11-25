// B85 · direzione d2 «Telecronaca a fumetti» · prototipo di personaggio (NON è codice del gioco).
// Solo forme semplici di three.js 0.160: profili di rivoluzione, sfere deformate, tubi. Nessun file, nessuna texture
// tranne la rampa di 3 texel delle ombre a gradini. THREE si passa da fuori: la stessa funzione gira nella pagina di
// prova e dentro la scena del gioco (iniettata dallo script delle schermate, senza toccare il codice del gioco).
//
// Scheletro: le sei parti del motore restano dove sono (PART_BASE di natpf_character.js):
//   Torso [0, .55, 0] · Head [0, 1.22, 0] · Hand_L [-.33, .8, .1] · Hand_R [.33, .82, .14] · Foot_L/R [±.105, .13, .01]
// Cambia il disegno intorno: testa piccola e non sferica (4,6-5 teste invece di 3,3), spalle larghe e vita stretta,
// mani grandi con il pollice, scarpe grandi, contorno d'inchiostro e retino nelle ombre.

export const PART_BASE = { Torso: [0, .55, 0], Head: [0, 1.22, 0], Hand_L: [-.33, .8, .1], Hand_R: [.33, .82, .14], Foot_L: [-.105, .13, .01], Foot_R: [.105, .13, .01] };

/* ---------- kit: materiali condivisi (uno per colore), contorno e conteggi ---------- */
export function creaKit(THREE, { inchiostro = 0x2b1b14, px = 2.2, retino = true, larghezza = 1280, altezza = 720 } = {}){
  const rampa = new THREE.DataTexture(new Uint8Array([96, 178, 255]), 3, 1, THREE.RedFormat);
  rampa.minFilter = rampa.magFilter = THREE.NearestFilter; rampa.generateMipmaps = false; rampa.needsUpdate = true;
  const U = { uRes: { value: new THREE.Vector2(larghezza, altezza) }, uPx: { value: px }, uInk: { value: new THREE.Color(inchiostro) },
    uDot: { value: 5.0 }, uSoglia: { value: retino ? .62 : -1 } };
  const cache = new Map();
  // materiale «a gradini»: MeshToonMaterial con la rampa a 3 gradini; nel gradino più scuro un retino di punti fatto con
  // gl_FragCoord (nessuna passata in più, nessuna texture). toneMapped false: la resa ACES del gioco spegne i colori piatti
  function toon(color, { lucido = false } = {}){
    const k = color + (lucido ? 'l' : '');
    if (cache.has(k)) return cache.get(k);
    const m = new THREE.MeshToonMaterial({ color, gradientMap: rampa });
    m.toneMapped = false;
    m.onBeforeCompile = sh => {
      sh.uniforms.uDot = U.uDot; sh.uniforms.uSoglia = U.uSoglia;
      sh.fragmentShader = 'uniform float uDot; uniform float uSoglia;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
  float lumL = dot(outgoingLight, vec3(.299, .587, .114)), lumB = dot(diffuseColor.rgb, vec3(.299, .587, .114)) + 1e-3;
  if (lumL/lumB < uSoglia){
    vec2 q = gl_FragCoord.xy/uDot; q = vec2(q.x + q.y, q.y - q.x)*.7071;       // griglia a 45 gradi, come la stampa
    vec2 c = fract(q) - .5;
    if (dot(c, c) < .085) outgoingLight *= .62;
  }
  #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'toon-d2';
    cache.set(k, m); return m;
  }
  // contorno d'inchiostro: mesh rovesciata spinta lungo la normale IN PIXEL (spessore costante a ogni distanza)
  const inkMat = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.BackSide,
    vertexShader: `uniform vec2 uRes; uniform float uPx;
void main(){
  vec4 clip = projectionMatrix*modelViewMatrix*vec4(position, 1.);
  vec3 n = normalize(normalMatrix*normal);
  vec2 d = (projectionMatrix*vec4(n, 0.)).xy; float l = length(d);
  if (l > 1e-5) clip.xy += d/l*uPx*2./uRes*clip.w;
  gl_Position = clip;
}`,
    fragmentShader: `uniform vec3 uInk; void main(){ gl_FragColor = vec4(uInk, 1.); }`,
  });
  inkMat.toneMapped = false;
  const unito = { calls: 0 };
  function mesh(geo, color, { contorno = true, lucido = false } = {}){
    const m = new THREE.Mesh(geo, typeof color === 'number' ? toon(color, { lucido }) : color);
    m.castShadow = true;
    if (contorno){ const o = new THREE.Mesh(geo, inkMat); o.name = 'inchiostro'; m.add(o); }
    return m;
  }
  return { THREE, U, toon, inkMat, mesh, rampa, unito };
}

/* ---------- geometrie ---------- */
// testa: sfera deformata. e < 1 = più squadrata; rastrema = larghezza in basso rispetto all'alto (mento stretto < 1,
// mascella larga > 1); piatto = quanto si schiaccia la calotta
// theta < PI = solo la calotta (per i capelli), inclinata di «tilt» all'indietro prima della deformazione: i capelli
// seguono la forma della testa qualunque essa sia
export function geoTesta(THREE, { rx, ry, rz, e = 1, rastrema = 1, piatto = 0, mento = 0, theta = Math.PI, tilt = 0 }){
  const g = new THREE.SphereGeometry(1, 24, theta < Math.PI ? 10 : 16, 0, Math.PI*2, 0, theta), p = g.attributes.position, v = new THREE.Vector3();
  if (tilt) g.rotateX(-tilt);
  const se = t => Math.sign(t)*Math.pow(Math.abs(t), e);
  for (let i = 0; i < p.count; i++){
    v.fromBufferAttribute(p, i);
    let x = se(v.x), y = se(v.y), z = se(v.z);
    const t = (y + 1)/2, w = rastrema + (1 - rastrema)*Math.pow(t, .8);       // larghezza secondo l'altezza
    x *= w; z *= (1 + (w - 1)*.6);
    if (y > 0) y *= 1 - piatto*y*.35;
    if (y < -.55 && z > 0) z += mento*(-y - .55);                               // mento in avanti
    p.setXYZ(i, x*rx, y*ry, z*rz);
  }
  g.computeVertexNormals(); return g;
}
// arto: profilo di rivoluzione con le punte tonde, da r0 (in basso) a r1 (in alto), lungo l'asse y, alto L
export function geoArto(THREE, L, r0, r1, { pancia = 0, dove = .4 } = {}){
  const pts = [], n = 6;
  for (let i = 0; i <= n; i++){ const a = -Math.PI/2 + i/n*Math.PI/2; pts.push(new THREE.Vector2(Math.cos(a)*r0, r0 + Math.sin(a)*r0)); }
  for (let i = 1; i < 6; i++){ const t = i/6, y = r0 + t*(L - r0 - r1), b = pancia*Math.sin(Math.min(1, t/dove)*Math.PI/2)*Math.cos(Math.max(0, t - dove)/(1 - dove)*Math.PI/2);
    pts.push(new THREE.Vector2(r0 + (r1 - r0)*t + b, y)); }
  for (let i = 0; i <= n; i++){ const a = i/n*Math.PI/2; pts.push(new THREE.Vector2(Math.cos(a)*r1, L - r1 + Math.sin(a)*r1)); }
  pts[pts.length - 1].x = 0;
  return new THREE.LatheGeometry(pts, 10);
}
// mette una geometria «lungo y» tra due punti A e B
export function tra(THREE, obj, A, B){
  const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B), d = b.clone().sub(a);
  obj.position.copy(a); obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return obj;
}
// IK a due ossa (come il motore): gomito/ginocchio con un polo
export function ik(THREE, S, H, l1, l2, polo){
  const s = new THREE.Vector3(...S), h = new THREE.Vector3(...H), d = h.clone().sub(s), L = Math.min(d.length(), (l1 + l2)*.999);
  const dir = d.clone().normalize(), a = (l1*l1 - l2*l2 + L*L)/(2*L), hgt = Math.sqrt(Math.max(0, l1*l1 - a*a));
  const p = new THREE.Vector3(...polo).sub(s); p.sub(dir.clone().multiplyScalar(p.dot(dir))).normalize();
  const e = s.clone().add(dir.multiplyScalar(a)).add(p.multiplyScalar(hgt));
  return [e.x, e.y, e.z];
}
// busto: profilo di rivoluzione (raggio, altezza), schiacciato davanti-dietro
export function geoBusto(THREE, prof, sz = .62){
  const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 22); g.scale(1, 1, sz); return g;
}
// tubo che si stringe (coda di cavallo, ciuffi)
export function geoTuboStretto(THREE, punti, r0, r1, seg = 24){
  const curva = new THREE.CatmullRomCurve3(punti.map(p => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curva, seg, 1, 10, false), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++){
    const t = i/seg, c = curva.getPointAt(t), r = r0 + (r1 - r0)*Math.pow(t, 1.3) + Math.sin(t*Math.PI)*r0*.25;
    for (let j = 0; j <= 10; j++){ const k = i*11 + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, v.x, v.y, v.z); }
  }
  g.computeVertexNormals(); return g;
}

/* ---------- i quattro personaggi della tavola (dati) ---------- */
export const TIPI = {
  adulta: { pelle: 0xd99a6c, capelli: 0x4a2418, maglia: 0xff8a2a, pantaloni: 0x24345e, scarpe: 0xff7a5c, suola: 0xfff3dd, calze: 0xfff3dd,
    racchetta: 0x19a7a8, testa: { rx: .118, ry: .158, rz: .132, e: .95, rastrema: .78, mento: .12 }, altezzaTesta: 1.275, spalle: .235, vita: .118, fianchi: .15,
    capigliatura: 'coda', naso: 'dritto', bocca: 'sorriso', sopracciglia: 'sicure', maniche: false, numero: false, calzeAlte: false },
  ragazzo: { pelle: 0xe8b48a, capelli: 0x1d1512, maglia: 0x0f7c78, striscia: 0xf2b630, pantaloni: 0x3a2c2a, scarpe: 0xfff3dd, suola: 0x0f7c78, calze: 0xfff3dd,
    racchetta: 0xff6b57, testa: { rx: .112, ry: .165, rz: .13, e: .9, rastrema: .62, mento: .18 }, altezzaTesta: 1.285, spalle: .215, vita: .115, fianchi: .135,
    capigliatura: 'punte', naso: 'punta', bocca: 'ghigno', sopracciglia: 'alzata', maniche: true, numero: true, calzeAlte: false },
  adulto: { pelle: 0xe0a07a, capelli: 0x8b8b8b, maglia: 0xf2b630, pantaloni: 0x7a2335, scarpe: 0x7a2335, suola: 0xfff3dd, calze: 0xfff3dd, righe: 0x7a2335,
    racchetta: 0xff6b57, testa: { rx: .132, ry: .158, rz: .138, e: .7, rastrema: 1.12, mento: .08 }, altezzaTesta: 1.27, spalle: .27, vita: .13, fianchi: .15,
    capigliatura: 'corti', naso: 'patata', bocca: 'grido', sopracciglia: 'folte', maniche: true, numero: true, calzeAlte: true, baffi: true },
  bambina: { pelle: 0x9a5f3c, capelli: 0x2a1610, maglia: 0xff6b57, pantaloni: 0x16a3a0, scarpe: 0x16a3a0, suola: 0xfff3dd, calze: 0xfff3dd, righe: 0x16a3a0, numeroCol: 0xf2b630,
    racchetta: 0x16a3a0, testa: { rx: .15, ry: .145, rz: .14, e: .82, rastrema: 1.08, mento: 0 }, altezzaTesta: 1.24, spalle: .19, vita: .125, fianchi: .14, scala: .78,
    capigliatura: 'nuvole', naso: 'bottone', bocca: 'risata', sopracciglia: 'arco', maniche: true, numero: true, calzeAlte: true },
};

/* ---------- il personaggio ---------- */
// posa: 'pronto' (mani dove le mette il motore a riposo) o 'esulta' (racchetta in alto, pugno)
export function creaPersonaggio(K, tipo = 'adulta', posa = 'pronto'){
  const { THREE, mesh } = K, T = TIPI[tipo], g = new THREE.Group(); g.name = 'personaggio-d2-' + tipo;
  const ink = 0x2b1b14, bianco = 0xfff8ec;
  const P = JSON.parse(JSON.stringify(PART_BASE));
  if (posa === 'esulta'){ P.Hand_R = [.27, 1.52, .02]; P.Hand_L = [-.24, 1.02, .22]; }
  const spallaY = 1.02, anca = .53;
  // gambe: anca più alta di oggi (gambe più lunghe), ginocchio in avanti
  for (const s of [-1, 1]){
    const H = [s*.085, anca, 0], F = [s*.105, .15, .02], ginocchio = ik(THREE, H, F, .2, .2, [s*.12, .35, .6]);
    g.add(tra(THREE, mesh(geoArto(THREE, dist(H, ginocchio) + .02, .046, .06, { pancia: .002 }), T.pelle), ginocchio, H));
    g.add(tra(THREE, mesh(geoArto(THREE, dist(ginocchio, F) + .02, .032, .044, { pancia: .01, dove: .7 }), T.pelle), F, ginocchio));
    // calze (alte con le righe o basse) e scarpe grandi
    const hC = T.calzeAlte ? .17 : .06;
    g.add(tra(THREE, mesh(geoArto(THREE, hC, .046, .046), T.calze), [F[0], .1, F[2]], [F[0], .1 + hC, F[2] - .004]));
    if (T.righe && T.calzeAlte) for (const y of [.2, .235]) { const r = mesh(new THREE.CylinderGeometry(.048, .048, .014, 14), T.righe, { contorno: false }); r.position.set(F[0], y, F[2] - .003); g.add(r); }
    const scarpa = mesh(geoTesta(THREE, { rx: .066, ry: .05, rz: .125, e: .8 }), T.scarpe); scarpa.position.set(F[0], .07, F[2] + .045); g.add(scarpa);
    const suola = mesh(geoTesta(THREE, { rx: .072, ry: .022, rz: .135, e: .5 }), T.suola); suola.position.set(F[0], .025, F[2] + .045); g.add(suola);
  }
  // pantaloncini: gonnellino a profilo + due polsini sulle cosce
  const pant = mesh(geoBusto(THREE, [[0, .44], [T.fianchi + .025, .44], [T.fianchi + .03, .45], [T.fianchi, .58], [T.vita*.98, .66], [0, .66]], .7), T.pantaloni);
  g.add(pant);
  for (const s of [-1, 1]) g.add(tra(THREE, mesh(geoArto(THREE, .13, .066, .07), T.pantaloni), [s*.088, .4, .0], [s*.085, .56, 0]));
  // busto: spalle larghe, vita stretta (la maglia)
  const busto = mesh(geoBusto(THREE, [[0, .6], [T.vita + .01, .6], [T.vita, .68], [T.vita + .035, .8], [T.spalle - .02, .93], [T.spalle, .99], [T.spalle*.75, 1.05], [.05, 1.075], [0, 1.075]], .6), T.maglia);
  g.add(busto);
  if (T.striscia){ const s = mesh(geoBusto(THREE, [[0, .84], [T.vita + .052, .84], [T.spalle - .012, .9], [0, .9]], .61), T.striscia, { contorno: false }); g.add(s); }
  // collo e testa
  g.add(tra(THREE, mesh(geoArto(THREE, .14, .042, .04), T.pelle, { contorno: false }), [0, 1.02, -.005], [0, 1.16, .0]));
  const testa = new THREE.Group(); testa.name = 'Head'; testa.position.set(0, T.altezzaTesta, .005); g.add(testa);
  const tt = T.testa; testa.add(mesh(geoTesta(THREE, tt), T.pelle));
  faccia(K, testa, T, ink, bianco, posa);
  capelli(K, testa, T);
  // braccia: da spalla a mano con l'IK; braccia scoperte (canotta) o maniche corte
  for (const s of [-1, 1]){
    const S = [s*(T.spalle - .035), spallaY - .005, -.01], H = s < 0 ? P.Hand_L : P.Hand_R;
    const E = ik(THREE, S, H, .17, .17, [s*.32, .55, -.7]);
    g.add(tra(THREE, mesh(geoArto(THREE, dist(S, E) + .02, .036, .048, { pancia: .008, dove: .6 }), T.pelle), E, S));
    if (T.maniche) g.add(tra(THREE, mesh(geoArto(THREE, .1, .06, .066), T.maglia), lerp(S, E, .55), S));
    g.add(tra(THREE, mesh(geoArto(THREE, dist(E, H) + .01, .034, .045, { pancia: .008, dove: .5 }), T.pelle), H, E));
    // mano: muffola con il pollice
    const mano = new THREE.Group(); mano.position.set(...H); g.add(mano);
    const palmo = mesh(geoTesta(THREE, { rx: .045, ry: .055, rz: .034, e: .85 }), T.pelle); mano.add(palmo);
    const pollice = mesh(geoArto(THREE, .055, .016, .018), T.pelle); pollice.position.set(-s*.03, -.01, .02); pollice.rotation.set(-.9, 0, s*.9); mano.add(pollice);
    if (s > 0) mano.add(racchetta(K, T, posa));
  }
  if (T.numero){ // numero grande sulla schiena: due blocchi piatti a forma di «7» (pezzo, non texture)
    const col = T.numeroCol || T.righe || 0xf2b630;
    const a = mesh(new THREE.BoxGeometry(.13, .03, .012), col, { contorno: false }); a.position.set(0, .93, -.135); g.add(a);
    const b = mesh(new THREE.BoxGeometry(.03, .15, .012), col, { contorno: false }); b.position.set(-.029, .85, -.13); b.rotation.z = .35; g.add(b);
  }
  if (T.scala) g.scale.setScalar(T.scala);
  g.userData.parti = P;
  return g;
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v)*t);

function racchetta(K, T, posa){
  const { THREE, mesh } = K, r = new THREE.Group();
  const manico = mesh(new THREE.CylinderGeometry(.016, .018, .2, 8), 0x2b1b14, { contorno: false }); manico.position.y = .05; r.add(manico);
  const telaio = mesh(new THREE.TorusGeometry(1, .075, 6, 28), T.racchetta); telaio.scale.set(.1, .125, .1); telaio.position.y = .28; r.add(telaio);
  const corde = new THREE.Mesh(new THREE.CircleGeometry(1, 20), K.toon(0xf3e6c8)); corde.scale.set(.095, .12, 1); corde.position.y = .28; r.add(corde);
  const linee = []; for (let k = -2; k <= 2; k++){ const x = k*.034, h = .12*Math.sqrt(1 - (x/.095)**2); linee.push(x, .28 - h, .001, x, .28 + h, .001); const y = k*.042, w = .095*Math.sqrt(1 - (y/.12)**2); linee.push(-w, .28 + y, .001, w, .28 + y, .001); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(linee, 3));
  r.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xb59a74 })));
  if (posa === 'esulta') r.rotation.set(.15, 0, -.2); else r.rotation.set(-.1, -.15, -.32);
  return r;
}

function faccia(K, testa, T, ink, bianco, posa){
  const { THREE, mesh } = K, t = T.testa, testaMesh = testa.children[0];
  // dove sta la pelle davanti, per qualunque forma della testa: un raggio da davanti verso la testa
  testaMesh.updateMatrixWorld(true);
  const rc = new THREE.Raycaster(), M = new THREE.Mesh(testaMesh.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const zF = (x, y) => { rc.set(new THREE.Vector3(x, y, 1), new THREE.Vector3(0, 0, -1)); const h = rc.intersectObject(M)[0]; return h ? h.point.z : t.rz*.6; };
  const grande = T.bocca === 'risata' ? 1.2 : 1, esulta = posa === 'esulta';
  for (const s of [-1, 1]){
    const ex = s*t.rx*.36, ey = t.ry*.2, ez = zF(ex, ey) - .012;
    const sclera = mesh(geoTesta(THREE, { rx: .031*grande, ry: .041*grande, rz: .018 }), bianco); sclera.position.set(ex, ey, ez); sclera.rotation.y = s*.3; testa.add(sclera);
    const pup = mesh(new THREE.SphereGeometry(.0145*grande, 10, 8), ink, { contorno: false }); pup.position.set(ex - s*.005, ey - (esulta ? -.006 : .004), ez + .016); testa.add(pup);
    const luce = mesh(new THREE.SphereGeometry(.004*grande, 6, 4), bianco, { contorno: false }); luce.position.set(ex - s*.001, ey + .005, ez + .03); testa.add(luce);
    // sopracciglio: un trattino spesso, inclinato secondo il carattere (quello che «grida»)
    const inc = esulta ? .3 : ({ sicure: -.2, alzata: s < 0 ? .4 : -.25, folte: -.5, arco: .3 }[T.sopracciglia] ?? 0);
    const sp = T.sopracciglia === 'folte' ? .017 : .011, ly = ey + .058*grande + (T.sopracciglia === 'alzata' && s < 0 ? .014 : 0) + (esulta ? .012 : 0);
    const sop = mesh(geoArto(THREE, T.sopracciglia === 'folte' ? .062 : .05, sp, sp*.75), T.capelli === 0x8b8b8b ? 0x55504a : ink, { contorno: false });
    sop.position.set(ex + s*.026, ly, zF(ex, ly) + .006); sop.rotation.set(0, s*.3, s*(Math.PI/2) + s*inc); testa.add(sop);
    // orecchie
    const or = mesh(geoTesta(THREE, { rx: .016, ry: .036, rz: .028 }), T.pelle); or.position.set(s*t.rx*.97, .0, -.01); testa.add(or);
  }
  // naso: è la caricatura
  const nasi = {
    dritto: [{ rx: .019, ry: .03, rz: .036, e: .9 }, -.035, .012],
    punta: [{ rx: .017, ry: .02, rz: .06, e: .9, rastrema: .5 }, -.03, .03],
    patata: [{ rx: .036, ry: .032, rz: .034 }, -.03, .016],
    bottone: [{ rx: .02, ry: .016, rz: .018 }, -.03, .006],
  };
  const [ng, ny, nz] = nasi[T.naso]; const naso = mesh(geoTesta(THREE, ng), T.pelle); naso.position.set(0, ny, zF(0, ny) + nz); testa.add(naso);
  // bocca
  const by = -t.ry*.48, bz = zF(0, by);
  if (T.bocca === 'grido' || T.bocca === 'risata' || esulta){
    const b = mesh(geoTesta(THREE, { rx: .034, ry: T.bocca === 'grido' || esulta ? .032 : .024, rz: .014 }), 0x5c1a1a); b.position.set(0, by, bz - .004); testa.add(b);
    const denti = mesh(new THREE.BoxGeometry(.042, .009, .006), bianco, { contorno: false }); denti.position.set(0, by + .018, bz + .006); testa.add(denti);
  } else {
    const arco = mesh(new THREE.TorusGeometry(.026, .0045, 6, 16, Math.PI*.7), ink, { contorno: false });
    arco.position.set(T.bocca === 'ghigno' ? .01 : 0, by + .016, bz + .003); arco.rotation.z = Math.PI + Math.PI*.15 + (T.bocca === 'ghigno' ? .25 : 0); testa.add(arco);
  }
  if (T.baffi){ for (const s of [-1, 1]){ const b = mesh(geoTesta(THREE, { rx: .042, ry: .017, rz: .018 }), 0x6e6e6e); b.position.set(s*.032, by + .036, zF(s*.03, by + .036) + .006); b.rotation.z = -s*.3; testa.add(b); } }
}

function capelli(K, testa, T){
  const { THREE, mesh } = K, t = T.testa, c = T.capelli;
  // calotta: la stessa forma della testa, solo la parte alta, inclinata all'indietro (fronte scoperta, nuca coperta)
  const cal = mesh(geoTesta(THREE, { ...t, rx: t.rx*1.08, ry: t.ry*1.07, rz: t.rz*1.09, theta: Math.PI*.5, tilt: T.capigliatura === 'corti' ? .5 : .62 }), c);
  cal.position.set(0, .006, -.004); testa.add(cal);
  if (T.capigliatura === 'coda'){
    testa.add(mesh(geoTuboStretto(THREE, [[0, t.ry*.85, -t.rz*.5], [0, t.ry*1.35, -t.rz*1.1], [0, t.ry*1.1, -t.rz*2.2], [0, -t.ry*.2, -t.rz*2.5], [0, -t.ry*1.1, -t.rz*1.9]], .045, .008), c));
    const el = mesh(new THREE.TorusGeometry(.032, .011, 8, 16), 0xff6b57); el.position.set(0, t.ry*1.0, -t.rz*.66); el.rotation.x = 1.0; testa.add(el);
  } else if (T.capigliatura === 'punte'){
    // ciuffo a fiamma: punte coniche che vanno in su e indietro
    const punte = [[0, 1.0, .5, .16, .05, -.55], [-.07, .92, .25, .12, -.5, -.8], [.07, .92, .25, .12, .5, -.8], [-.05, .85, -.25, .12, -.35, -1.3], [.06, .85, -.3, .12, .4, -1.3], [0, .7, -.7, .1, 0, -1.9], [-.08, .5, -.75, .08, -.6, -2.1], [.08, .5, -.75, .08, .6, -2.1]];
    for (const [x, y, z, l, rz, rx] of punte){ const k = mesh(new THREE.ConeGeometry(.05, .1 + l, 7), c); k.position.set(x, t.ry*y + .035, t.rz*z); k.rotation.set(rx + 1.1, 0, rz); testa.add(k); }
  } else if (T.capigliatura === 'nuvole'){
    for (const s of [-1, 1]){ const n = mesh(geoNuvola(THREE, .088), c); n.position.set(s*t.rx*.92, t.ry*1.0, -.015); testa.add(n); }
  }
}
// nuvola di capelli ricci: sfera con bozzi (forma propria, non una pallina liscia)
export function geoNuvola(THREE, r){
  const g = new THREE.IcosahedronGeometry(r, 3), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++){ v.fromBufferAttribute(p, i).normalize(); const k = 1 + .09*Math.sin(v.x*11)*Math.sin(v.y*13)*Math.sin(v.z*9 + 1); p.setXYZ(i, v.x*r*k, v.y*r*k, v.z*r*k); }
  g.computeVertexNormals(); return g;
}

/* ---------- pubblico: sagome di cartone a fumetto (prova) ---------- */
// Ogni spettatore è una sagoma piatta (ShapeGeometry) con un'ombra d'inchiostro dietro, occhi con la sclera e un
// cartello ogni tanto. Nel gioco sarebbero InstancedMesh: una per tipo di sagoma + una per l'inchiostro + una per gli occhi.
export function creaSpettatore(K, i){
  const { THREE } = K, g = new THREE.Group(), r = n => { const x = Math.sin(i*12.9898 + n*78.233)*43758.5453; return x - Math.floor(x); };
  const pelli = [0xe8b48a, 0xc98a5e, 0x9a5f3c, 0xf0c7a0, 0x7a4a2c], maglie = [0xf2b630, 0x0f7c78, 0xff6b57, 0x7a2335, 0x24345e, 0xff8a2a];
  const pelle = pelli[i % 5], maglia = maglie[(i*7) % 6], capelli = [0x2a1610, 0x8b8b8b, 0x4a2418, 0xd9a441][(i*3) % 4];
  const s = new THREE.Shape(); // busto con le spalle
  s.moveTo(-.26, 0); s.lineTo(-.25, .38); s.quadraticCurveTo(-.24, .52, -.1, .55); s.lineTo(.1, .55); s.quadraticCurveTo(.24, .52, .25, .38); s.lineTo(.26, 0); s.lineTo(-.26, 0);
  const tipoTesta = i % 5; // lunga, quadrata, pera, fagiolo, tonda-larga
  const th = new THREE.Shape(), W = [.11, .13, .12, .14, .13][tipoTesta], Hh = [.17, .14, .15, .13, .14][tipoTesta], j = [.7, 1.05, .6, .95, .9][tipoTesta];
  th.moveTo(-W*j, -Hh); th.quadraticCurveTo(-W*1.1, -Hh*.2, -W, Hh*.3); th.quadraticCurveTo(-W*.9, Hh, 0, Hh); th.quadraticCurveTo(W*.9, Hh, W, Hh*.3); th.quadraticCurveTo(W*1.1, -Hh*.2, W*j, -Hh); th.quadraticCurveTo(0, -Hh*1.25, -W*j, -Hh);
  const mat = c => K.toon(c);
  const piatto = (shape, c, z, sc = 1) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shape, 6), mat(c)); m.position.z = z; m.scale.setScalar(sc); return m; };
  const ombra = (shape, z, y, sc) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shape, 6), new THREE.MeshBasicMaterial({ color: 0x2b1b14 })); m.position.set(0, y, z); m.scale.setScalar(sc); return m; };
  const corpo = new THREE.Group(); corpo.add(ombra(s, -.004, -.012, 1.06)); corpo.add(piatto(s, maglia, 0)); g.add(corpo);
  const testa = new THREE.Group(); testa.position.set((r(1) - .5)*.04, .55 + Hh + .02, .002); testa.rotation.z = (r(2) - .5)*.3; g.add(testa);
  testa.add(ombra(th, -.004, 0, 1.12)); testa.add(piatto(th, pelle, 0));
  // capelli o cappello: una forma sopra la testa (tagli diversi = sagome diverse da lontano)
  const cap = new THREE.Shape(), k = (i*5) % 6;
  if (k === 0){ cap.absellipse(0, Hh*.95, W*1.05, Hh*.45, 0, Math.PI, false); }
  else if (k === 1){ cap.moveTo(-W*1.7, Hh*.7); cap.lineTo(W*1.7, Hh*.7); cap.lineTo(W*.9, Hh*.9); cap.quadraticCurveTo(0, Hh*1.8, -W*.9, Hh*.9); }
  else if (k === 2){ cap.absarc(0, Hh*1.05, W*1.25, 0, Math.PI*2, false); }
  else if (k === 3){ cap.absellipse(0, Hh*1.45, W*.55, Hh*.5, 0, Math.PI*2, false); }
  else if (k === 4){ cap.moveTo(-W*1.05, Hh*.4); cap.quadraticCurveTo(-W*1.1, Hh*1.3, 0, Hh*1.2); cap.quadraticCurveTo(W*1.4, Hh*1.4, W*1.2, Hh*.6); cap.lineTo(W*.2, Hh*.9); }
  else { cap.moveTo(-W*1.2, Hh*.5); cap.lineTo(W*1.2, Hh*.5); cap.lineTo(W*.75, Hh*1.25); cap.lineTo(-W*.75, Hh*1.25); }
  const capC = k === 1 || k === 5 ? [0xf2b630, 0x0f7c78, 0xff6b57, 0xfff3dd][i % 4] : capelli;
  if (k === 2){ testa.add(ombra(cap, -.008, 0, 1.06)); const m = piatto(cap, capC, -.006); testa.add(m); }
  else { testa.add(ombra(cap, .0005, 0, 1.06)); testa.add(piatto(cap, capC, .001)); }
  for (const sx of [-1, 1]){ // occhi con la sclera e la pupilla
    const e = new THREE.Mesh(new THREE.CircleGeometry(.026, 10), new THREE.MeshBasicMaterial({ color: 0xfff8ec })); e.scale.y = 1.25; e.position.set(sx*W*.38, Hh*.15, .003); testa.add(e);
    const p = new THREE.Mesh(new THREE.CircleGeometry(.012, 8), new THREE.MeshBasicMaterial({ color: 0x2b1b14 })); p.position.set(sx*W*.38 + .004, Hh*.12, .004); testa.add(p);
  }
  const naso = new THREE.Mesh(new THREE.CircleGeometry(.028, 10), mat(pelle)); naso.scale.set(.8, 1, 1); naso.position.set(.02, -Hh*.15, .004); testa.add(naso);
  const bocca = new THREE.Mesh(new THREE.CircleGeometry(.03, 10, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: 0x5c1a1a })); bocca.position.set(0, -Hh*.48, .004); testa.add(bocca);
  // braccia alzate (forme piatte) per chi tifa
  if (r(3) > .45){ for (const sx of [-1, 1]){ if (sx < 0 && r(4) > .5) continue; const a = new THREE.Shape(); a.moveTo(-.04, 0); a.lineTo(.04, 0); a.lineTo(.05, .34); a.quadraticCurveTo(0, .42, -.05, .34);
    const ga = new THREE.Group(); ga.position.set(sx*.22, .44, .003); ga.rotation.z = -sx*.35; ga.add(ombra(a, -.002, 0, 1.08)); ga.add(piatto(a, pelle, 0)); g.add(ga); } }
  return g;
}
