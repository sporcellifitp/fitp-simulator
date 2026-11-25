// B85 · d3 «Segnali» · prototipo del personaggio «pittogramma vivo». NON è codice del gioco: serve a provare forme,
// costo e resa. Riceve THREE dall'esterno (pagina di prova o pagina del gioco, stessa versione 0.160).
// Regola: lo scheletro del motore non cambia. Le sei parti hanno gli stessi nomi e le stesse posizioni di PART_BASE
// (copiate da natpf-tennis/src/natpf/natpf_character.js); cambiano solo le forme appese alle parti, le costanti degli
// arti (spalle, anche, lunghezze) e il materiale.
export const PART_BASE = Object.freeze({
  Torso: [0, 0.55, 0], Head: [0, 1.22, 0],
  Hand_L: [-0.33, 0.8, 0.1], Hand_R: [0.33, 0.82, 0.14],
  Foot_L: [-0.105, 0.13, 0.01], Foot_R: [0.105, 0.13, 0.01],
});
// costanti nuove (non sono PART_BASE): spalle più alte e larghe, anche più alte, gambe più lunghe
export const ARTI = Object.freeze({ spallaX: 0.215, spallaY: 0.5, braccio: 0.175, avambraccio: 0.165, ancaX: 0.085, ancaY: 0.03, coscia: 0.25, stinco: 0.245 });
export const TESTA = Object.freeze({ cy: 0.2 });

export const COLORI = Object.freeze({
  inchiostro: 0x14161b, bianco: 0xffffff, carta: 0xf4f1ea,
  arancio: 0xff6a13, viola: 0x7a4dff, fucsia: 0xe8338b, verde: 0x13a35a, azzurro: 0x1457e6, giallo: 0xe3ff33,
});

// I quattro personaggi della tavola: colore e segno di chi gioca, pelle, capelli, testa, taglio
export const TIPI = Object.freeze({
  bambina: { colore: COLORI.arancio, segno: 'triangolo', pelle: 0xc68a5d, capelli: 0x4a2a18, testa: { w: .235, h: .26, d: .22, r: .095, rastrema: .06 }, taglio: 'codini', gonna: true, scala: .8, testaScala: 1.16, calze: true },
  ragazzo: { colore: COLORI.viola, segno: 'cerchio', pelle: 0xeab48a, capelli: 0x2b1f4a, testa: { w: .205, h: .27, d: .215, r: .1, rastrema: .14 }, taglio: 'ciuffo', gonna: false, scala: 1, calze: true, maniche: true },
  adulta: { colore: COLORI.fucsia, segno: 'rombo', pelle: 0x8d5b3d, capelli: 0x17121a, testa: { w: .2, h: .275, d: .21, r: .085, rastrema: .24 }, taglio: 'caschetto', gonna: true, scala: 1, calze: true },
  adulto: { colore: COLORI.verde, segno: 'quadrato', pelle: 0xf0c6a2, capelli: 0x5d4b3c, testa: { w: .225, h: .275, d: .22, r: .055, rastrema: 0 }, taglio: 'squadrato', barba: true, gonna: false, scala: 1, calze: true, maniche: true },
});

export function creaKit(THREE, { px = 1.6, larghezza = 1280, altezza = 720, inchiostro = COLORI.inchiostro } = {}){
  // rampa a 3 gradini (3 texel, filtro «nearest»): ombra, mezzo, luce. È l'unica texture nuova.
  const rampa = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
  rampa.minFilter = rampa.magFilter = THREE.NearestFilter; rampa.generateMipmaps = false; rampa.needsUpdate = true;
  const cache = new Map();
  // materiale a gradini; «taglio» = colore B oltre un piano nel sistema dell'oggetto (maglia divisa a 45°, suola)
  function toon(hex, { taglio = null, b = inchiostro, lato = THREE.FrontSide } = {}){
    const key = [hex, taglio && taglio.join(','), b, lato].join('|');
    if (cache.has(key)) return cache.get(key);
    const m = new THREE.MeshToonMaterial({ color: hex, gradientMap: rampa, side: lato });
    m.toneMapped = false;                                   // i colori pieni non devono passare dalla resa ACES
    if (taglio){
      const [nx, ny, nz, d] = taglio, cb = new THREE.Color(b);
      m.customProgramCacheKey = () => 'd3taglio';
      m.onBeforeCompile = sh => {
        sh.uniforms.uTaglio = { value: new THREE.Vector4(nx, ny, nz, d) }; sh.uniforms.uColB = { value: cb };
        sh.vertexShader = 'varying vec3 vObj;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vObj = position;');
        sh.fragmentShader = 'uniform vec4 uTaglio; uniform vec3 uColB; varying vec3 vObj;\n' + sh.fragmentShader
          .replace('#include <color_fragment>', '#include <color_fragment>\n if (dot(vObj, uTaglio.xyz) > uTaglio.w) diffuseColor.rgb = uColB;');
      };
    }
    cache.set(key, m); return m;
  }
  const piatto = hex => { const k = 'piatto|' + hex; if (!cache.has(k)){ const m = new THREE.MeshBasicMaterial({ color: hex }); m.toneMapped = false; cache.set(k, m); } return cache.get(k); };
  // contorno: guscio rovesciato spinto lungo le normali, spessore costante in pixel (uno per mesh grande)
  const contorno = new THREE.ShaderMaterial({
    uniforms: { uPx: { value: px }, uRes: { value: new THREE.Vector2(larghezza, altezza) }, uCol: { value: new THREE.Color(inchiostro) } },
    vertexShader: `uniform float uPx; uniform vec2 uRes;
      void main(){
        vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        vec3 nv = normalize(normalMatrix * normal);
        vec2 nd = (projectionMatrix * vec4(nv, 0.)).xy; float l = length(nd); nd = l > 1e-5 ? nd/l : vec2(0.);
        clip.xy += nd * uPx * 2. / uRes * clip.w; clip.z += .0004 * clip.w;
        gl_Position = clip;
      }`,
    fragmentShader: 'uniform vec3 uCol; void main(){ gl_FragColor = vec4(uCol, 1.); }',
    side: THREE.BackSide,
  });
  return { THREE, toon, piatto, contorno, stat: { mesh: 0, contorni: 0, triangoli: 0 } };
}

// ---------------------------------------------------------------------------------------------------------------
// blocco smussato senza dipendenze (come RoundedBoxGeometry degli esempi di three): normali calcolate dallo smusso
export function roundedBox(THREE, w, h, d, seg = 3, r = .02){
  const n = Math.max(2, seg*2), g = new THREE.BoxGeometry(w, h, d, n, n, n), p = g.attributes.position, nn = g.attributes.normal;
  const ix = w/2 - r, iy = h/2 - r, iz = d/2 - r, v = new THREE.Vector3(), c = new THREE.Vector3(), o = new THREE.Vector3();
  for (let i = 0; i < p.count; i++){
    v.fromBufferAttribute(p, i);
    c.set(Math.max(-ix, Math.min(ix, v.x)), Math.max(-iy, Math.min(iy, v.y)), Math.max(-iz, Math.min(iz, v.z)));
    o.subVectors(v, c); if (o.lengthSq() < 1e-12){ continue; }
    o.normalize(); p.setXYZ(i, c.x + o.x*r, c.y + o.y*r, c.z + o.z*r); nn.setXYZ(i, o.x, o.y, o.z);
  }
  return g;
}
function geoTesta(THREE, RoundedBox, { w, h, d, r, rastrema }){
  const g = new RoundedBox(w, h, d, 4, r), p = g.attributes.position;
  for (let i = 0; i < p.count; i++){
    const y = p.getY(i); if (y >= 0) continue;
    const k = 1 - rastrema * (-y/(h/2));                    // mento: la parte bassa si stringe (non è una sfera)
    p.setX(i, p.getX(i)*k); p.setZ(i, p.getZ(i)*(1 - rastrema*.4*(-y/(h/2))));
  }
  return g;
}
function forma(THREE, nome, s){
  const f = new THREE.Shape();
  if (nome === 'triangolo'){ f.moveTo(0, s*.62); f.lineTo(s*.62, -s*.46); f.lineTo(-s*.62, -s*.46); }
  else if (nome === 'quadrato'){ f.moveTo(-s*.45, -s*.45); f.lineTo(s*.45, -s*.45); f.lineTo(s*.45, s*.45); f.lineTo(-s*.45, s*.45); }
  else if (nome === 'rombo'){ f.moveTo(0, s*.62); f.lineTo(s*.5, 0); f.lineTo(0, -s*.62); f.lineTo(-s*.5, 0); }
  else f.absarc(0, 0, s*.5, 0, Math.PI*2, false);
  return new THREE.ShapeGeometry(f, 24);
}
function mandorla(THREE, w, h){
  const f = new THREE.Shape(); f.moveTo(-w/2, 0); f.quadraticCurveTo(0, h*1.25, w/2, h*.15); f.quadraticCurveTo(0, -h*.95, -w/2, 0);
  return new THREE.ShapeGeometry(f, 10);
}
function pupilla(THREE, r){            // mezzaluna: il cerchio tagliato in alto dalla palpebra
  const f = new THREE.Shape(); const a = Math.asin(.55); f.absarc(0, 0, r, Math.PI - a + Math.PI, a + Math.PI*2, false);
  f.absarc(0, 0, r, a, Math.PI - a, true); return new THREE.ShapeGeometry(f, 12);
}

// IK a due ossa (come solveTwoBone del gioco): giunto tra S e T, piegato verso «polo»
function dueOssa(THREE, S, T, a, b, polo){
  const d0 = S.distanceTo(T), ax = new THREE.Vector3().subVectors(T, S).normalize();
  const d = Math.min(Math.max(d0, Math.abs(a - b) + 1e-4), a + b - 1e-4);
  const x = (a*a - b*b + d*d)/(2*d), h = Math.sqrt(Math.max(0, a*a - x*x));
  const p = polo.clone().sub(ax.clone().multiplyScalar(polo.dot(ax))).normalize();
  return S.clone().add(ax.multiplyScalar(x)).add(p.multiplyScalar(h));
}

const POSE = {
  riposo: { R: [0.29, 0.72, 0.06], L: [-0.29, 0.73, 0.05], piedi: .11, racchetta: [0.12, -1, 0.2] },
  pronto: { R: [0.31, 0.86, 0.2], L: [-0.27, 0.8, 0.16], piedi: .15, racchetta: [0.3, 0.88, 0.38] },
  esulta: { R: [0.4, 1.33, 0.08], L: [-0.4, 1.33, 0.08], piedi: .17, racchetta: [0.6, 1, 0.15] },
};

// Personaggio con le sei parti del motore (Head, Torso, Hand_L, Hand_R, Foot_L, Foot_R) nelle posizioni di PART_BASE
export function creaPersonaggio(K, tipo = 'adulta', posa = 'pronto', { RoundedBox } = {}){
  const { THREE } = K, T = TIPI[tipo], P = POSE[posa] || POSE.pronto, I = COLORI.inchiostro;
  RoundedBox = RoundedBox || K.RoundedBox || function(w, h, d, seg, r){ return roundedBox(THREE, w, h, d, seg, r); };
  const root = new THREE.Group(); root.name = 'D3Personaggio';
  const model = new THREE.Group(); model.name = 'NatpfCharacter'; root.add(model);
  const mesh = (parent, geo, mat, { bordo = false, nome = '' } = {}) => {
    const m = new THREE.Mesh(geo, mat); m.name = nome; m.castShadow = true; parent.add(m); K.stat.mesh++;
    K.stat.triangoli += (geo.index ? geo.index.count : geo.attributes.position.count)/3;
    if (bordo){ const o = new THREE.Mesh(geo, K.contorno); o.name = nome + 'Contorno'; o.renderOrder = -1; m.add(o); K.stat.contorni++; }
    return m;
  };
  const parte = nome => { const g = new THREE.Group(); g.name = nome; g.position.fromArray(PART_BASE[nome]); model.add(g); return g; };
  const pelle = K.toon(T.pelle), capelli = K.toon(T.capelli), scuro = K.toon(I), bianco = K.toon(COLORI.bianco), col = K.toon(T.colore);

  // ---- busto: tronco di cono schiacciato, spalle larghe e vita stretta; maglia divisa a 45° (colore / inchiostro)
  const torso = parte('Torso');
  const prof = [[0.001, 0.05], [0.13, 0.05], [0.14, 0.2], [0.195, 0.4], [0.215, 0.49], [0.195, 0.565], [0.09, 0.625], [0.058, 0.64], [0.001, 0.64]];
  const maglia = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 20); maglia.scale(1, 1, .62);
  const scuroCol = new THREE.Color(T.colore).multiplyScalar(.42).getHex();
  mesh(torso, maglia, K.toon(T.colore, { taglio: [0.7071, -0.7071, 0, -0.235], b: scuroCol }), { bordo: true, nome: 'D3Maglia' });
  // segno di chi gioca, davanti e dietro (è il «nome» per chi non legge)
  for (const z of [1, -1]){
    const e = forma(THREE, T.segno, .12); e.translate(0, 0.4, 0); if (z < 0) e.rotateY(Math.PI);
    const m = mesh(torso, e, K.piatto(COLORI.bianco), { nome: 'D3Segno' }); m.position.set(z*.035, 0, z*.128); m.rotation.x = z*0.2;
  }
  // pantaloncini o gonna: inchiostro
  const pg = T.gonna ? [[0.001, -0.09], [0.2, -0.09], [0.185, -0.02], [0.15, 0.08], [0.13, 0.1], [0.001, 0.1]] : [[0.001, -0.1], [0.16, -0.1], [0.155, 0.0], [0.14, 0.08], [0.128, 0.1], [0.001, 0.1]];
  const pant = new THREE.LatheGeometry(pg.map(([x, y]) => new THREE.Vector2(x, y)), 20); pant.scale(1, 1, .66);
  mesh(torso, pant, scuro, { bordo: true, nome: 'D3Pantaloncini' });
  const collo = new THREE.CylinderGeometry(.04, .046, .16, 10); collo.translate(0, 0.7, 0); mesh(torso, collo, pelle, { nome: 'D3Collo' });

  // ---- testa: blocco smussato più alto che largo, mento rastremato; viso geometrico
  const head = parte('Head'); const hs = T.testaScala || 1, cy = TESTA.cy, t = T.testa;
  const hg = new THREE.Group(); hg.position.y = cy; hg.scale.setScalar(hs); head.add(hg);
  mesh(hg, geoTesta(THREE, RoundedBox, t), pelle, { bordo: true, nome: 'D3Testa' });
  for (const s of [-1, 1]){ const o = new RoundedBox(.022, .05, .036, 2, .009); o.translate(s*(t.w/2 + .004), -.01, -.005); mesh(hg, o, pelle, { nome: 'D3Orecchio' }); }
  const zf = t.d/2 + .002;
  for (const s of [-1, 1]){
    const occhio = new THREE.Group(); occhio.position.set(s*t.w*.25, .008, zf); hg.add(occhio);
    mesh(occhio, mandorla(THREE, .064, .036), K.piatto(0xffffff), { nome: 'D3Occhio' });
    const pu = mesh(occhio, pupilla(THREE, .0175), K.piatto(I), { nome: 'D3Pupilla' }); pu.position.set(-s*.003, .008, .001);
    const lu = mesh(occhio, new THREE.CircleGeometry(.0055, 8), K.piatto(0xffffff), { nome: 'D3Luce' }); lu.position.set(-s*.003 + .006, .014, .002);
    const sb = new THREE.BoxGeometry(.058, .014, .006); const sm = mesh(occhio, sb, K.toon(T.capelli), { nome: 'D3Sopracciglio' });
    sm.position.set(0, .046, .001); sm.rotation.z = s*-0.18;
  }
  const naso = new THREE.ConeGeometry(.016, .032, 3); naso.rotateX(Math.PI/2); naso.rotateZ(Math.PI); const nm = mesh(hg, naso, K.toon(new THREE.Color(T.pelle).multiplyScalar(.82).getHex()), { nome: 'D3Naso' }); nm.position.set(0, -.03, zf + .012);
  const bf = new THREE.Shape(); bf.moveTo(-.03, 0); bf.lineTo(.03, 0); bf.lineTo(.018, -.022); bf.lineTo(-.018, -.022);
  const bocca = mesh(hg, new THREE.ShapeGeometry(bf), K.piatto(0x2a0f12), { nome: 'D3Bocca' }); bocca.position.set(0, -.068, zf - .004 - t.rastrema*.01);
  capelliDi(K, hg, T, t, capelli, mesh, RoundedBox);

  // ---- mani, piedi, arti (IK a due ossa come nel gioco) e racchetta
  const V = (...a) => new THREE.Vector3(...a);
  const hand = {};
  for (const [nome, pos] of [['Hand_R', P.R], ['Hand_L', P.L]]){
    const g = parte(nome); g.position.fromArray(pos); hand[nome] = g;
    const m = new RoundedBox(.08, .095, .06, 2, .022); mesh(g, m, pelle, { nome: 'D3Mano' });
    const p = new RoundedBox(.026, .045, .026, 1, .01); p.translate(nome === 'Hand_R' ? -.04 : .04, .015, .02); mesh(g, p, pelle, { nome: 'D3Pollice' });
  }
  for (const [nome, s] of [['Foot_R', 1], ['Foot_L', -1]]){
    const g = parte(nome); g.position.x = s*P.piedi;
    const sp = new THREE.Shape(); sp.moveTo(-.075, 0); sp.lineTo(.135, 0); sp.lineTo(.14, .03); sp.lineTo(.05, .07); sp.lineTo(-.06, .085); sp.lineTo(-.08, .05);
    const sg = new THREE.ExtrudeGeometry(sp, { depth: .092, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 1, curveSegments: 4 });
    sg.rotateY(-Math.PI/2); sg.translate(.046, -.135, 0); sg.scale(1.25, 1.2, 1.3);
    mesh(g, sg, K.toon(COLORI.bianco, { taglio: [0, -1, 0, .128], b: T.colore }), { bordo: true, nome: 'D3Scarpa' });
  }
  const arto = (A, B, r, mat, nome) => {
    const len = A.distanceTo(B), g = new THREE.CapsuleGeometry(r, Math.max(.001, len), 3, 10);
    const m = mesh(model, g, mat, { bordo: true, nome }); m.position.copy(A).add(B).multiplyScalar(.5);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); return m;
  };
  const tb = V(...PART_BASE.Torso);
  for (const [s, mano] of [[1, 'Hand_R'], [-1, 'Hand_L']]){
    const S = V(s*ARTI.spallaX, ARTI.spallaY, 0).add(tb), H = hand[mano].position.clone().add(V(0, .03, -.01));
    const E = dueOssa(THREE, S, H, ARTI.braccio, ARTI.avambraccio, V(s*.4, -.6, -1));
    arto(S, E, .046, pelle, 'D3Braccio'); arto(E, H, .04, pelle, 'D3Avambraccio');
    if (T.maniche) arto(S.clone().add(V(0, .01, 0)), S.clone().lerp(E, .42), .054, col, 'D3Manica');
  }
  for (const [s, piede] of [[1, 'Foot_R'], [-1, 'Foot_L']]){
    const A = V(s*ARTI.ancaX, ARTI.ancaY, 0).add(tb), F = model.getObjectByName(piede).position.clone().add(V(0, -.03, -.02));
    const G = dueOssa(THREE, A, F, ARTI.coscia, ARTI.stinco, V(s*.1, 0, 1));
    const orlo = A.clone().lerp(G, (A.y - (tb.y + (T.gonna ? -0.06 : -0.075)))/(A.y - G.y));   // la coscia comincia sotto l'orlo
    arto(orlo, G, .068, pelle, 'D3Coscia'); arto(G, F, .055, pelle, 'D3Stinco');
    if (T.calze){ const c = new THREE.CylinderGeometry(.059, .058, .1, 10); const cm = mesh(model, c, col, { nome: 'D3Calza' }); cm.position.copy(F).add(V(0, .06, 0)); }
  }
  racchetta(K, hand.Hand_R, T, mesh, P.racchetta);
  model.scale.setScalar(T.scala || 1);
  root.userData.d3 = { tipo, posa };
  return root;
}

function capelliDi(K, hg, T, t, mat, mesh, RoundedBox){
  const { THREE } = K, top = t.h/2;
  if (T.taglio === 'codini'){
    mesh(hg, new RoundedBox(t.w + .03, .12, t.d + .03, 3, .05).translate(0, top - .035, -.005), mat, { bordo: true, nome: 'D3Calotta' });
    mesh(hg, new THREE.BoxGeometry(t.w + .012, .05, .03).translate(0, top - .06, t.d/2 - .004), mat, { nome: 'D3Frangia' });
    for (const s of [-1, 1]){
      const c = new THREE.ConeGeometry(.055, .16, 4); c.rotateY(Math.PI/4); c.rotateZ(-s*(Math.PI/2 + .55)); c.translate(s*(t.w/2 + .085), top - .01, -.02);
      mesh(hg, c, mat, { bordo: true, nome: 'D3Codino' });
      const l = new THREE.CylinderGeometry(.022, .022, .02, 8); l.rotateZ(Math.PI/2); l.translate(s*(t.w/2 + .02), top - .04, -.02);
      mesh(hg, l, K.toon(T.colore), { nome: 'D3Elastico' });
    }
  } else if (T.taglio === 'ciuffo'){
    mesh(hg, new RoundedBox(t.w + .025, .1, t.d + .03, 3, .04).translate(0, top - .025, -.008), mat, { bordo: true, nome: 'D3Calotta' });
    const f = new THREE.Shape(); f.moveTo(-.1, 0); f.lineTo(.1, 0); f.lineTo(.13, .2); f.lineTo(.06, .1); f.lineTo(.02, .22); f.lineTo(-.03, .11); f.lineTo(-.09, .18);
    const g = new THREE.ExtrudeGeometry(f, { depth: .12, bevelEnabled: false }); g.translate(0, 0, -.06); g.rotateX(-.75); g.translate(0, top - .01, .03);
    mesh(hg, g, mat, { bordo: true, nome: 'D3Ciuffo' });
  } else if (T.taglio === 'caschetto'){
    mesh(hg, new RoundedBox(t.w + .05, .16, t.d + .05, 3, .035).translate(0, top - .045, -.012), mat, { bordo: true, nome: 'D3Calotta' });
    const l1 = new RoundedBox(.045, .2, t.d*.8, 2, .015); l1.translate(-(t.w/2 + .012), -.02, -.01); mesh(hg, l1, mat, { bordo: true, nome: 'D3Lato' });
    const l2 = new RoundedBox(.04, .13, t.d*.75, 2, .015); l2.translate(t.w/2 + .01, .015, -.015); mesh(hg, l2, mat, { bordo: true, nome: 'D3Lato' });
    mesh(hg, new RoundedBox(t.w + .04, .14, .05, 2, .015).translate(0, -.005, -t.d/2 - .01), mat, { nome: 'D3Nuca' });
    const f = new THREE.Shape(); f.moveTo(-.13, .02); f.lineTo(.13, .02); f.lineTo(.13, -.02); f.lineTo(-.02, -.065); f.lineTo(-.13, -.07);
    const g = new THREE.ExtrudeGeometry(f, { depth: .04, bevelEnabled: false }); g.translate(0, top - .045, t.d/2 - .022);
    mesh(hg, g, mat, { bordo: true, nome: 'D3Frangia' });
  } else {
    mesh(hg, new RoundedBox(t.w + .022, .075, t.d + .022, 2, .018).translate(0, top - .012, -.004), mat, { bordo: true, nome: 'D3Calotta' });
    for (const s of [-1, 1]) mesh(hg, new THREE.BoxGeometry(.016, .07, t.d*.6).translate(s*(t.w/2 + .004), top - .07, -.03), mat, { nome: 'D3Basetta' });
    if (T.barba){
      const b = new THREE.Shape(); b.moveTo(-t.w/2 - .004, .02); b.lineTo(t.w/2 + .004, .02); b.lineTo(t.w/2 - .01, -.06); b.lineTo(t.w*.22, -.105); b.lineTo(-t.w*.22, -.105); b.lineTo(-t.w/2 + .01, -.06);
      b.holes.push(new THREE.Path().moveTo(-.04, -.035).lineTo(.04, -.035).lineTo(.026, -.075).lineTo(-.026, -.075));
      const g = new THREE.ExtrudeGeometry(b, { depth: .05, bevelEnabled: false }); g.translate(0, -.06, t.d/2 - .045);
      mesh(hg, g, mat, { bordo: true, nome: 'D3Barba' });
      mesh(hg, new THREE.BoxGeometry(.075, .016, .02).translate(0, -.052, t.d/2 + .002), mat, { nome: 'D3Baffi' });
    }
  }
}

function racchetta(K, mano, T, mesh, dir){
  const { THREE } = K, g = new THREE.Group(); g.name = 'D3Racchetta'; g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize()); mano.add(g); g.scale.setScalar(1.7);
  mesh(g, new THREE.CylinderGeometry(.016, .016, .2, 8).translate(0, .06, 0), K.toon(COLORI.inchiostro), { nome: 'D3Manico' });
  const tor = new THREE.TorusGeometry(.11, .011, 6, 28); tor.scale(.82, 1.08, 1); tor.translate(0, .29, 0);
  mesh(g, tor, K.toon(T.colore), { bordo: true, nome: 'D3Telaio' });
  const c = new THREE.CircleGeometry(.105, 24); c.scale(.82, 1.08, 1); c.translate(0, .29, 0);
  const m = mesh(g, c, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45, side: THREE.DoubleSide }), { nome: 'D3Corde' });
}
