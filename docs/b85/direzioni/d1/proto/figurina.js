// Prototipo B85 · direzione «Figurine» · un personaggio costruito nel codice con forme semplici di three.js.
// NON è codice del gioco: serve a provare forma, contorno d'inchiostro e ombre a due toni con retino.
// Si usa con qualunque copia di three (la si passa come argomento), così la stessa funzione gira nella pagina di prova
// e dentro la scena vera del gioco (iniettata da Playwright, senza toccare i file del gioco).
//
// Proporzioni: circa 4,5 teste (testa alta 0,36 su 1,62); testa a uovo-fagiolo più stretta delle spalle; occhi a
// mandorla con sclera, iride, pupilla, riflesso e palpebra; naso a triangolo; orecchie a C; capelli a blocchi.
// Lo scheletro del gioco (PART_BASE: Torso 0,55; Head 1,22; mani a 0,8; piedi a 0,13) resta dove è: qui la testa ha il
// centro a 1,36 (= Head 1,22 + 0,14), il busto sta tra 0,62 e 1,13, i piedi a terra.

export const PALETTE = {
  inchiostro: 0x23123f, carta: 0xfff4de, magenta: 0xe5157a, ciano: 0x00a3c4, lime: 0xc8f23a, mandarino: 0xff8a1f,
  viola: 0x5b2a86, bianco: 0xfffaf0,
};
export const PELLI = { chiara: 0xf6cfae, media: 0xdba27a, ambra: 0xb9764d, scura: 0x7a4a2f };

// Materiale «stampa»: due toni netti (luce e ombra) e un retino di punti nell'ombra, colori piatti senza resa dei toni.
// Nessuna texture: il retino si calcola dal pixel dello schermo (gl_FragCoord), quindi costa pochi conti.
export function materialeStampa(THREE, hex, { ombra = 0.72, retino = 1, luce = [-0.45, 0.8, 0.55] } = {}){
  const c = new THREE.Color(hex);
  return new THREE.ShaderMaterial({
    uniforms: {
      uColore: { value: c }, uOmbra: { value: ombra }, uRetino: { value: retino },
      uLuce: { value: new THREE.Vector3(...luce).normalize() }, uInk: { value: new THREE.Color(PALETTE.inchiostro) },
      uPasso: { value: 5.0 },
    },
    vertexShader: /* glsl */`
      varying vec3 vN;
      void main(){
        vN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColore; uniform float uOmbra; uniform float uRetino; uniform vec3 uLuce; uniform vec3 uInk; uniform float uPasso;
      varying vec3 vN;
      void main(){
        float d = dot(normalize(vN), uLuce);
        float luce = smoothstep(-0.02, 0.04, d);                       // due toni, bordo netto
        vec3 col = mix(uColore * uOmbra, uColore, luce);
        // retino nell'ombra: punti su griglia ruotata di 45°, più grandi dove l'ombra è più fonda
        vec2 p = gl_FragCoord.xy / uPasso;
        p = vec2(p.x + p.y, p.x - p.y) * 0.7071;
        vec2 cella = fract(p) - 0.5;
        float r = mix(0.18, 0.34, clamp(-d, 0.0, 1.0));
        float punto = 1.0 - smoothstep(r - 0.06, r + 0.06, length(cella));
        col = mix(col, mix(col, uInk, 0.35), punto * (1.0 - luce) * uRetino);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

// Contorno d'inchiostro: la stessa geometria, facce dietro, spinta verso fuori nello spazio dello schermo di uPx pixel
// (spessore costante sullo schermo). Una chiamata di disegno in più per ogni pezzo contornato.
export function materialeContorno(THREE, { px = 2.6, altezza = 720 } = {}){
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uInk: { value: new THREE.Color(PALETTE.inchiostro) }, uPx: { value: px }, uAlt: { value: altezza } },
    vertexShader: /* glsl */`
      uniform float uPx; uniform float uAlt;
      void main(){
        vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec3 nV = normalize(normalMatrix * normal);
        vec4 nC = projectionMatrix * vec4(nV, 0.0);
        vec2 dir = normalize(nC.xy + 1e-5);
        clip.xy += dir * (uPx * 2.0 / uAlt) * clip.w;
        gl_Position = clip;
      }`,
    fragmentShader: /* glsl */`uniform vec3 uInk; void main(){ gl_FragColor = vec4(uInk, 1.0);
      #include <colorspace_fragment>
    }`,
  });
}

const CAPELLI = ['codini', 'ciuffo', 'caschetto', 'spazzola'];

export function creaFigurina(THREE, opz = {}){
  const o = Object.assign({
    pelle: PELLI.media, capelli: 0x2a1a14, maglia: PALETTE.ciano, fascia: PALETTE.magenta, pantaloncini: PALETTE.lime,
    scarpe: PALETTE.bianco, suola: PALETTE.magenta, occhi: 0x1f8f8a, taglio: 'caschetto', barba: false, lentiggini: false,
    racchetta: PALETTE.inchiostro, contorno: true, px: 2.6, altezza: 720, posa: 'pronto', retino: 1, numero: null,
  }, opz);
  const g = new THREE.Group(); g.name = 'Figurina';
  const mats = new Map();
  const mat = hex => { if (!mats.has(hex)) mats.set(hex, materialeStampa(THREE, hex, { retino: o.retino })); return mats.get(hex); };
  const inkMat = new THREE.MeshBasicMaterial({ color: PALETTE.inchiostro });
  const flat = hex => new THREE.MeshBasicMaterial({ color: hex });
  const linea = o.contorno ? materialeContorno(THREE, { px: o.px, altezza: o.altezza }) : null;
  const pezzi = [];
  const add = (geo, m, { bordo = true, nome = '' } = {}) => {
    const mesh = new THREE.Mesh(geo, m); mesh.name = nome; mesh.castShadow = true; g.add(mesh); pezzi.push(mesh);
    if (bordo && linea){ const l = new THREE.Mesh(geo, linea); l.name = nome + '-bordo'; g.add(l); }
    return mesh;
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const merge = list => {
    // fusione semplice (stessi attributi: position, normal, uv)
    const non = list.map(x => x.index ? x.toNonIndexed() : x);
    let n = 0; for (const x of non) n += x.attributes.position.count;
    const pos = new Float32Array(n*3), nor = new Float32Array(n*3); let k = 0;
    for (const x of non){ pos.set(x.attributes.position.array, k*3); nor.set(x.attributes.normal.array, k*3); k += x.attributes.position.count; }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    return out;
  };
  const xf = (geo, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) => {
    const m = new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(...s));
    return geo.applyMatrix4(m);
  };
  const lathe = (pts, seg = 28) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
  // capsula tra due punti (arti): raggio r
  const seg = (a, b, r) => {
    const d = new THREE.Vector3().subVectors(b, a), L = d.length();
    const geo = new THREE.CapsuleGeometry(r, Math.max(0.001, L), 4, 12);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
    geo.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1)));
    return geo;
  };

  // ---- posa: punti delle articolazioni (il modello guarda verso +z, la destra del personaggio è a x < 0)
  const P = o.posa === 'esulta' ? {
    spallaR: V(-0.25, 1.06, 0), gomitoR: V(-0.36, 1.26, 0.04), manoR: V(-0.40, 1.50, 0.06),
    spallaL: V(0.25, 1.06, 0), gomitoL: V(0.37, 1.24, 0.02), manoL: V(0.43, 1.47, 0.03),
  } : o.posa === 'dritto' ? {
    spallaR: V(-0.25, 1.06, 0), gomitoR: V(-0.42, 0.93, -0.06), manoR: V(-0.58, 0.88, 0.10),
    spallaL: V(0.25, 1.06, 0), gomitoL: V(0.34, 0.90, 0.17), manoL: V(0.22, 0.86, 0.32),
  } : {
    spallaR: V(-0.25, 1.06, 0), gomitoR: V(-0.33, 0.86, 0.08), manoR: V(-0.22, 0.74, 0.27),
    spallaL: V(0.25, 1.06, 0), gomitoL: V(0.32, 0.86, 0.09), manoL: V(0.13, 0.78, 0.27),
  };
  const anca = { R: V(-0.1, 0.56, 0), L: V(0.1, 0.56, 0) }, ginocchio = { R: V(-0.13, 0.33, 0.05), L: V(0.13, 0.33, 0.05) };
  const caviglia = { R: V(-0.14, 0.12, 0), L: V(0.14, 0.12, 0) };

  // ---- gambe, pantaloncini, scarpe
  for (const k of ['R', 'L']){
    add(merge([seg(anca[k], ginocchio[k], 0.062), seg(ginocchio[k], caviglia[k], 0.055)]), mat(o.pelle), { nome: 'gamba' + k });
    // scarpa grande: suola spessa e tomaia a fagiolo
    const sx = caviglia[k].x;
    add(xf(new THREE.SphereGeometry(1, 18, 12), { p: [sx, 0.1, 0.05], s: [0.095, 0.075, 0.17] }), mat(o.scarpe), { nome: 'scarpa' + k });
    add(xf(new THREE.CylinderGeometry(1, 1, 1, 18), { p: [sx, 0.03, 0.05], s: [0.105, 0.06, 0.185] }), mat(o.suola), { nome: 'suola' + k });
  }
  {
    const bacino = lathe([[0.001, 0.52], [0.15, 0.52], [0.2, 0.55], [0.205, 0.62], [0.195, 0.69], [0.001, 0.7]]).applyMatrix4(new THREE.Matrix4().makeScale(1, 1, 0.72));
    const gambe = ['R', 'L'].map(k => { const a = anca[k].clone(), b = anca[k].clone().lerp(ginocchio[k], 0.62); a.y += 0.05; return seg(a, b, 0.098); });
    add(merge([bacino, ...gambe]), mat(o.pantaloncini), { nome: 'pantaloncini' });
  }

  // ---- busto: maglietta larga, spalle larghe e vita più stretta; fascia di colore sul petto
  const busto = lathe([[0.001, 0.62], [0.2, 0.62], [0.205, 0.66], [0.19, 0.74], [0.215, 0.86], [0.245, 0.97], [0.262, 1.04], [0.235, 1.1], [0.14, 1.135], [0.07, 1.14]], 30)
    .applyMatrix4(new THREE.Matrix4().makeScale(1, 1, 0.62));
  add(busto, mat(o.maglia), { nome: 'maglia' });
  add(xf(lathe([[0.219, 0.82], [0.236, 0.88], [0.244, 0.93], [0.247, 0.935], [0.238, 0.94], [0.226, 0.885], [0.214, 0.825]], 30), { s: [1.01, 1, 0.635] }), mat(o.fascia), { bordo: false, nome: 'fascia' });
  add(xf(new THREE.CylinderGeometry(0.058, 0.064, 0.12, 14), { p: [0, 1.17, 0] }), mat(o.pelle), { nome: 'collo' });

  // ---- braccia: maniche corte larghe, braccia lunghe, mani a manopola con il pollice
  for (const k of ['R', 'L']){
    const s = P['spalla' + k], e = P['gomito' + k], h = P['mano' + k];
    const manica = seg(s, s.clone().lerp(e, 0.55), 0.085);
    add(manica, mat(o.maglia), { nome: 'manica' + k });
    add(merge([seg(s.clone().lerp(e, 0.4), e, 0.048), seg(e, h, 0.044)]), mat(o.pelle), { nome: 'braccio' + k });
    const mano = merge([xf(new THREE.SphereGeometry(1, 14, 10), { p: [h.x, h.y, h.z], s: [0.06, 0.068, 0.058] }),
      xf(new THREE.SphereGeometry(1, 10, 8), { p: [h.x + (k === 'R' ? 0.045 : -0.045), h.y + 0.025, h.z + 0.02], s: [0.022, 0.034, 0.022] })]);
    add(mano, mat(o.pelle), { nome: 'mano' + k });
  }

  // ---- racchetta nella mano destra: manico, cuore, ovale; corde come piano chiaro
  if (o.racchetta !== null) {
    const h = P.manoR;
    const r = new THREE.Group(); r.position.copy(h);
    const dir = o.posa === 'esulta' ? V(-0.25, 1, 0.1) : o.posa === 'dritto' ? V(-1, 0.25, 0.25) : V(-0.35, 0.75, 0.55);
    r.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
    const manico = new THREE.Mesh(xf(new THREE.CylinderGeometry(0.017, 0.019, 0.25, 10), { p: [0, 0.12, 0] }), mat(o.racchetta));
    const ovale = new THREE.Mesh(xf(new THREE.TorusGeometry(1, 0.09, 8, 30), { p: [0, 0.38, 0], s: [0.112, 0.145, 0.11] }), mat(o.racchetta));
    const corde = new THREE.Mesh(xf(new THREE.CircleGeometry(1, 24), { p: [0, 0.38, 0], s: [0.104, 0.137, 1] }), new THREE.MeshBasicMaterial({ color: PALETTE.carta, side: THREE.DoubleSide }));
    r.add(manico, ovale, corde);
    if (linea){ for (const m of [manico, ovale]){ const l = new THREE.Mesh(m.geometry, linea); r.add(l); } }
    g.add(r); pezzi.push(manico, ovale, corde);
  }

  // ---- testa a uovo-fagiolo: più larga sul cranio, mento definito, più stretta delle spalle
  const CY = 1.36;
  const testaGeo = lathe([[0.001, -0.18], [0.06, -0.176], [0.105, -0.155], [0.13, -0.11], [0.142, -0.05], [0.152, 0.02], [0.156, 0.08], [0.146, 0.13], [0.118, 0.165], [0.07, 0.185], [0.001, 0.19]], 32)
    .applyMatrix4(new THREE.Matrix4().compose(V(0, CY, 0), new THREE.Quaternion(), V(1, 1, 0.9)));
  const orecchie = [-1, 1].map(s => xf(new THREE.SphereGeometry(1, 12, 10), { p: [s*0.148, CY - 0.01, -0.01], s: [0.02, 0.042, 0.034] }));
  const testa = add(merge([testaGeo, ...orecchie]), mat(o.pelle), { nome: 'testa' });
  // superficie del viso: un raggio da davanti trova il punto della testa (per appoggiarci occhi, naso, bocca)
  const ray = new THREE.Raycaster(); const solo = new THREE.Mesh(testaGeo, new THREE.MeshBasicMaterial());
  const sulViso = (x, y, fuori = 0.004) => { ray.set(V(x, y, 1), V(0, 0, -1)); const hit = ray.intersectObject(solo)[0]; return hit ? hit.point.z + fuori : 0.13; };
  // occhi a mandorla: sclera bianca grande, iride colorata, pupilla, riflesso; palpebra d'inchiostro sopra
  const occhioY = CY + 0.012, occhioX = 0.058;
  const sclere = [], iridi = [], pupille = [], riflessi = [], palpebre = [];
  for (const s of [-1, 1]){
    const x = s*occhioX, z = sulViso(x, occhioY, -0.004);
    sclere.push(xf(new THREE.SphereGeometry(1, 16, 12), { p: [x, occhioY, z], s: [0.04, 0.05, 0.016], r: [0, 0, s*0.12] }));
    iridi.push(xf(new THREE.SphereGeometry(1, 14, 10), { p: [x - s*0.004, occhioY - 0.006, z + 0.012], s: [0.022, 0.028, 0.008] }));
    pupille.push(xf(new THREE.SphereGeometry(1, 12, 8), { p: [x - s*0.004, occhioY - 0.006, z + 0.017], s: [0.012, 0.016, 0.005] }));
    riflessi.push(xf(new THREE.SphereGeometry(1, 8, 6), { p: [x - s*0.004 + 0.008, occhioY + 0.006, z + 0.021], s: [0.006, 0.006, 0.003] }));
    // palpebra: arco spesso sopra l'occhio, più spesso verso l'esterno
    palpebre.push(xf(new THREE.TorusGeometry(0.044, 0.0075, 6, 18, Math.PI*0.86), { p: [x, occhioY - 0.006, z + 0.004], r: [0, 0, Math.PI*0.07 + s*0.1], s: [0.98, 1.12, 0.6] }));
    // sopracciglio: un blocco inclinato, forma sua
    palpebre.push(xf(new THREE.BoxGeometry(0.062, 0.016, 0.014), { p: [x + s*0.004, occhioY + 0.075, sulViso(x, occhioY + 0.075, 0.002)], r: [0, 0, -s*0.16] }));
  }
  add(merge(sclere), flat(PALETTE.bianco), { bordo: false, nome: 'sclere' });
  add(merge(iridi), flat(o.occhi), { bordo: false, nome: 'iridi' });
  add(merge(pupille), inkMat, { bordo: false, nome: 'pupille' });
  add(merge(riflessi), flat(0xffffff), { bordo: false, nome: 'riflessi' });
  // naso a triangolo (punta in giù e in avanti)
  const nasoZ = sulViso(0, CY - 0.045, -0.006);
  const naso = xf(new THREE.ConeGeometry(0.022, 0.05, 3), { p: [0, CY - 0.04, nasoZ + 0.012], r: [-1.25, 0, 0] });
  // bocca: sorriso aperto (mezzo disco d'inchiostro) con i denti
  const boccaY = CY - 0.098, boccaZ = sulViso(0, boccaY, 0.0) + (o.barba ? 0.014 : 0);
  const bocca = xf(new THREE.CircleGeometry(1, 20, Math.PI, Math.PI), { p: [0, boccaY + 0.012, boccaZ + 0.003], s: [0.048, 0.034, 1], r: [-0.25, 0, 0] });
  add(merge([...palpebre, bocca]), inkMat, { bordo: false, nome: 'tratti' });
  add(xf(new THREE.CircleGeometry(1, 16, Math.PI*1.12, Math.PI*0.76), { p: [0, boccaY + 0.011, boccaZ + 0.006], s: [0.04, 0.012, 1], r: [-0.25, 0, 0] }), flat(0xffffff), { bordo: false, nome: 'denti' });
  add(naso, mat(o.pelle), { nome: 'naso' });
  if (o.lentiggini){
    const pts = []; for (const s of [-1, 1]) for (const [dx, dy] of [[0.0, 0], [0.018, 0.012], [0.03, -0.006], [0.012, -0.016]]){ const x = s*(0.05 + dx), y = CY - 0.045 + dy; pts.push(xf(new THREE.CircleGeometry(0.0055, 8), { p: [x, y, sulViso(x, y, 0.003)] })); }
    add(merge(pts), flat(0xa8613d), { bordo: false, nome: 'lentiggini' });
  }

  // ---- capelli a blocchi grafici (forme proprie)
  const cap = c => mat(c);
  const calotta = (sc = 1.06, fino = Math.PI*0.42, dietro = 0) => xf(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI*2, 0, fino), { p: [0, CY + 0.03, -0.02 - dietro], r: [-0.24, 0, 0], s: [0.158*sc, 0.19*sc, 0.15*sc] });
  let capelli = [];
  if (o.taglio === 'codini'){
    capelli = [calotta(1.07, Math.PI*0.5),
      ...[-1, 1].map(s => xf(new THREE.SphereGeometry(1, 16, 12), { p: [s*0.17, CY + 0.13, -0.03], s: [0.075, 0.085, 0.075] })),
      // frangia a tre punte
      ...[-0.055, 0, 0.055].map((x, i) => xf(new THREE.ConeGeometry(0.04, 0.07, 4), { p: [x, CY + 0.12, sulViso(x, CY + 0.12, -0.012)], r: [Math.PI + 0.2, 0, (i - 1)*0.2] }))];
  } else if (o.taglio === 'ciuffo'){
    capelli = [calotta(1.07, Math.PI*0.47),
      xf(new THREE.ConeGeometry(0.09, 0.22, 5), { p: [0, CY + 0.2, 0.08], r: [0.95, 0, 0] }),
      ...[[0, 0.21, 0.09, 0.11, 0.2], [-0.06, 0.2, 0.04, 0.085, 0.17], [0.06, 0.2, 0.04, 0.085, 0.17], [0, 0.2, -0.04, 0.09, 0.15], [-0.1, 0.16, 0.0, 0.07, 0.11], [0.1, 0.16, 0.0, 0.07, 0.11]]
        .map(([x, y, z, r, h]) => xf(new THREE.ConeGeometry(r*0.55, h, 5), { p: [x, CY + y, z], r: [0.55 + z*2, 0, -x*3] }))];
  } else if (o.taglio === 'caschetto'){
    // caschetto asimmetrico: guscio aperto davanti, più lungo a sinistra, frangia a lama
    const guscio = xf(new THREE.CylinderGeometry(0.172, 0.168, 0.24, 26, 1, false, Math.PI*0.28, Math.PI*1.44), { p: [0, CY + 0.0, -0.005], s: [1, 1, 0.98] });
    const lungo = xf(new THREE.BoxGeometry(0.07, 0.11, 0.12), { p: [0.15, CY - 0.13, 0.02], r: [0, 0, 0.12] });
    const lama = xf(new THREE.BoxGeometry(0.24, 0.07, 0.05), { p: [-0.02, CY + 0.125, sulViso(0, CY + 0.12, -0.03)], r: [0.25, 0, -0.22] });
    capelli = [calotta(1.1, Math.PI*0.5), guscio, lungo, lama];
  } else {
    // spazzola: blocco piatto in cima, lati corti
    capelli = [calotta(1.08, Math.PI*0.5), xf(new THREE.BoxGeometry(0.3, 0.1, 0.29), { p: [0, CY + 0.165, -0.015], r: [0.06, 0, 0] })];
  }
  add(merge(capelli), cap(o.capelli), { nome: 'capelli' });
  if (o.barba){
    const barba = xf(new THREE.SphereGeometry(1, 22, 12, 0, Math.PI*2, Math.PI*0.52, Math.PI*0.48), { p: [0, CY - 0.03, -0.002], s: [0.154, 0.168, 0.14] });
    add(barba, cap(o.capelli), { nome: 'barba' });
    // il sorriso resta visibile sopra la barba
  }
  // numero sulla schiena: due barre stampate (niente texture) · solo se richiesto
  if (o.numero === 7){
    const z = -0.162;
    add(merge([xf(new THREE.BoxGeometry(0.16, 0.035, 0.01), { p: [0, 1.0, z] }), xf(new THREE.BoxGeometry(0.035, 0.2, 0.01), { p: [0.0, 0.89, z], r: [0, 0, 0.35] })]), flat(PALETTE.carta), { bordo: false, nome: 'numero' });
  }
  g.userData.figurina = { pezzi: pezzi.length, contorni: linea ? g.children.filter(c => c.name.endsWith('-bordo')).length : 0 };
  return g;
}
export { CAPELLI };
