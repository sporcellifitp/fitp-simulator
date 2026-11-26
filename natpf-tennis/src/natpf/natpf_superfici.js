// B86 · Superfici, cielo, rete, chiome e ombre dei campi di «Super Shot» (docs/b86/campi.md, richiesta dell'utente del
// 26/11/2026: «campi troppo sgranati, poco definiti e poveri»; analisi in docs/b86/campi-analisi.md).
// Principio: DETTAGLIO CALCOLATO, NON IMMAGINI PIÙ GRANDI. Le tele piccole stese su 40 m erano ingrandite da 3,6 a 12 volte;
// qui il dettaglio fine sta in coordinate del mondo (una texture di rumore 256 × 256 fatta nel codice, ripetuta a più scale:
// le mipmap e l'anisotropia fanno da sole l'antialias) e le cose che devono essere nette (righe, bordo del campo, strisce
// dell'erba, segni della scopa, maglia della rete, stelle, disco del sole) sono calcolate nello shader con l'antialias di un
// pixel (fwidth). Le righe non scendono mai sotto un pixel: più sottili di così restano larghe un pixel e schiariscono.
// Il dettaglio ha MEDIA ZERO: i colori medi del campo (e quindi il contrasto con la palla gialla, prove B80 e B81) restano
// quelli della tavolozza.
// Tutto qui è solo aspetto: nessun raycast, nessuna misura del gioco (fisica e rete del gioco sono costanti del motore).
// Solo i campi all'aperto del generico usano questo file (natpf_campo_aperto.js); il palazzetto della fiera no.
import * as THREE from 'three';

/* ---------- texture di rumore (dati puri, deterministici) ---------- */
// Quattro canali, ognuno un rumore di valore PERIODICO (si ripete senza giunte) a due ottave:
//   R macchie larghe (4 e 8 celle per lato) · G medio (16, 32) · B fine (64, 128) · A fibre (celle allungate 128 × 16:
//   righe sottili lungo v, per i fili d'erba e la grana della terra battuta).
// Ogni canale è riportato a media 127,5 e scarto fisso: «valore − 0,5» nello shader ha media zero.
export const RUMORE_LATO = 256;
const STRATI = Object.freeze([[[4, 4, 1], [8, 8, .5]], [[16, 16, 1], [32, 32, .5]], [[64, 64, 1], [128, 128, .5]], [[128, 16, 1], [64, 8, .5]]]);
const caso = s => () => ((s = (s*16807) % 2147483647) / 2147483647);
const cacheRumore = new Map();
export function generaRumore(lato = RUMORE_LATO, seme = 86){
  const chiave = lato + ':' + seme;
  if (cacheRumore.has(chiave)) return cacheRumore.get(chiave);
  const r = caso(seme), acc = new Float32Array(lato*lato*4), out = new Uint8Array(lato*lato*4);
  STRATI.forEach((strati, canale) => {
    for (const [cx, cy, peso] of strati){
      const g = new Float32Array(cx*cy); for (let i = 0; i < g.length; i++) g[i] = r();
      for (let y = 0; y < lato; y++){
        const fy = y/lato*cy, y0 = Math.floor(fy), ty = fy - y0, sy = ty*ty*(3 - 2*ty), y1 = (y0 + 1) % cy;
        for (let x = 0; x < lato; x++){
          const fx = x/lato*cx, x0 = Math.floor(fx), tx = fx - x0, sx = tx*tx*(3 - 2*tx), x1 = (x0 + 1) % cx;
          const a = g[y0*cx + x0], b = g[y0*cx + x1], c = g[y1*cx + x0], d = g[y1*cx + x1];
          acc[(y*lato + x)*4 + canale] += peso*((a + (b - a)*sx)*(1 - sy) + (c + (d - c)*sx)*sy);
        }
      }
    }
    // media 127,5, scarto 42 (quasi tutto dentro 0…255)
    let m = 0, q = 0; const n = lato*lato;
    for (let i = 0; i < n; i++) m += acc[i*4 + canale]; m /= n;
    for (let i = 0; i < n; i++){ const v = acc[i*4 + canale] - m; q += v*v; }
    const s = Math.sqrt(q/n) || 1;
    let somma = 0;
    for (let i = 0; i < n; i++){ const v = Math.max(0, Math.min(255, Math.round(127.5 + (acc[i*4 + canale] - m)/s*42))); out[i*4 + canale] = v; somma += v; }
    // ritocco della media (gli arrotondamenti e i tagli a 0 e 255): ±1 sui valori lontani dai bordi
    let scarto = Math.round(somma - 127.5*n);
    for (let i = 0; scarto !== 0 && i < n; i++){ const j = i*4 + canale, v = out[j]; if (scarto > 0 && v > 1){ out[j] = v - 1; scarto--; } else if (scarto < 0 && v < 254){ out[j] = v + 1; scarto++; } }
  });
  cacheRumore.set(chiave, out);
  return out;
}
export function texturaRumore({ lato = RUMORE_LATO, anisotropia = 8 } = {}){
  const t = new THREE.DataTexture(generaRumore(lato), lato, lato, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = anisotropia; t.name = 'aperto:rumore'; t.needsUpdate = true;
  return t;
}

/* ---------- pezzi di shader comuni ---------- */
const GLSL_MONDO_V = `
  vec4 natW4 = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    natW4 = instanceMatrix*natW4;
  #endif
  vNatW = (modelMatrix*natW4).xyz;`;
// copertura di una riga lungo l'asse «a» (quota a0, mezza larghezza hw) lunga fino a ±L sull'altro asse «b»: bordo
// antialias di un pixel; mai più sottile di un pixel, ma più chiara in proporzione se lo sarebbe (niente tratteggio)
const GLSL_RIGA = `
  float natRiga(float a, float b, float a0, float L, float hw){
    float pa = max(fwidth(a), 1e-5), pb = max(fwidth(b), 1e-5);
    float he = max(hw, .5*pa);
    float c = clamp((he - abs(a - a0))/pa + .5, 0.0, 1.0)*sqrt(hw/he);
    return c*clamp((L + hw - abs(b))/pb + .5, 0.0, 1.0);
  }`;
const conDerivate = m => { m.extensions = { ...(m.extensions || {}), derivatives: true }; return m; };
// Inietta nel materiale di three la posizione nel mondo (vNatW) e un pezzo di fragment shader dopo color_fragment.
// testa: dichiarazioni (uniform, funzioni); corpo: codice in main che può cambiare diffuseColor. chiave: per la cache dei
// programmi (materiali con lo stesso codice condividono il programma, quelli diversi no)
export function inietta(mat, { uniforms = {}, testa = '', corpo = '', dopoRuvidita = '', chiave, senzaLuceAmbiente = false, brillo = null }){
  conDerivate(mat);
  mat.userData.natUniformi = uniforms;   // (natpf_arena.js, liberaAmbiente: le texture di qui si liberano con il campo)
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = 'varying vec3 vNatW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>' + GLSL_MONDO_V);
    let f = 'varying vec3 vNatW;\n' + testa + '\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + corpo);
    if (dopoRuvidita) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + dopoRuvidita);
    // la mappa d'ambiente serve solo per i riflessi: la luce diffusa resta quella delle luci del motore (colori invariati)
    if (senzaLuceAmbiente) f = f.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', ''));
    // riflesso più debole di un dielettrico vero (anche ai bordi): i colori del campo restano quelli della tavolozza
    if (brillo != null) f = f.replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\n material.specularColor *= ${f1(brillo)}; material.specularF90 = ${f1(brillo)};`);
    sh.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => 'natpf-b86:' + chiave + ':' + brillo;
  return mat;
}
const rgbLineare = c => new THREE.Color(c);
const v3 = c => `vec3(${c.r.toFixed(5)}, ${c.g.toFixed(5)}, ${c.b.toFixed(5)})`;
const f1 = n => (Number.isInteger(n) ? n.toFixed(1) : String(+n.toFixed(5)));

/* ---------- superficie del campo ---------- */
// Un piano solo su campo e fuori campo (fino al muro), con tutto calcolato nello shader:
//   acrilico (turchese, cemento): campo e fuori campo con il bordo netto, sabbia fine, macchie larghe, segni delle suole
//     vicino alle righe di fondo; di sera (fari) le pozze di luce dei fari;
//   erba: strisce di taglio nette (i due verdi della tavolozza), fili e ciuffi, usura chiara con il bordo frastagliato
//     (maschera: tela piccola con le forme grandi), lucentezza diversa tra le bande;
//   terra: grana fine, segni della scopa paralleli al fondo, polvere chiara e bordo più cupo (maschera), righe sporche.
// Sempre: righe vere (fondo 8 cm, le altre 5 cm), occlusione alla base del muro, ombra morbida sotto la rete.
// misure: { DW, HW, HL, SZ, WX, WZ, XR (mezza rete), SW, SD (lati della superficie) }
// pbr: null (Lambert, livello Basso) oppure { envMap, ruvido, riflessi, brillo } (MeshStandardMaterial, livelli Medio e Alto;
// brillo: quanto riflette rispetto a un dielettrico vero, 1 = acrilico lucido, meno = più opaco ai bordi)
export function materialeSuperficie({ tipo, colori, misure: M, rumore, dettaglio, maschera = null, luce = [0, 1, 0], fari = false, pbr = null }){
  // (i colori che il tipo non usa valgono il campo: il codice GLSL di tutti i tipi si scrive comunque)
  const pieni = { fuori: colori.campo, righe: 0xffffff, strisce: colori.campo, usura: colori.campo, polvere: colori.campo, segni: colori.campo, ...Object.fromEntries(Object.entries(colori).filter(([, v]) => v != null)) };
  const C = Object.fromEntries(Object.entries(pieni).map(([k, v]) => [k, rgbLineare(v)]));
  const L = new THREE.Vector3(...luce).normalize();
  const reteOmbra = -.5*L.z/Math.max(.2, L.y);     // dove cade l'ombra della rete (metà altezza) lungo z
  const uniforms = { uRumore: { value: rumore }, uDettaglio: dettaglio, uMaschera: { value: maschera } };
  const defs = `#define NAT_DW ${f1(M.DW)}\n#define NAT_HW ${f1(M.HW)}\n#define NAT_HL ${f1(M.HL)}\n#define NAT_SZ ${f1(M.SZ)}\n#define NAT_WX ${f1(M.WX)}\n#define NAT_WZ ${f1(M.WZ)}\n#define NAT_XR ${f1(M.XR)}\n#define NAT_SW ${f1(M.SW)}\n#define NAT_SD ${f1(M.SD)}\n`
    + `#define NAT_${tipo.toUpperCase()}\n` + (fari ? '#define NAT_FARI\n' : '') + (maschera ? '#define NAT_MASCHERA\n' : '') + (pbr ? '#define NAT_PBR\n' : '');
  const ruvido = pbr ? pbr.ruvido : .9;
  const testa = defs + `
    uniform sampler2D uRumore; uniform float uDettaglio;
    #ifdef NAT_MASCHERA
      uniform sampler2D uMaschera;
    #endif
    ${GLSL_RIGA}
    // rumore a media zero alla scala s (metri per ripetizione della texture)
    vec4 natN(vec2 p, float s){ return texture2D(uRumore, p/s) - 0.5; }
    float natHash(float n){ return fract(sin(n*12.9898)*43758.5453); }
    float natPozza(vec2 q, vec2 c, float r){ vec2 d = (q - c)/r; return exp(-dot(d, d)); }
    vec3 natSuperficie(vec3 w, out float ruv){
      vec2 q = w.xz, s = abs(q);
      vec2 fq = fwidth(q); float fw = max(max(fq.x, fq.y), 1e-5);
      float d2 = step(1.5, uDettaglio), d3 = step(2.5, uDettaglio);
      vec4 nL = natN(q, 41.0), nM = natN(q, 7.3), nF = natN(q, 1.7);
      vec3 c; ruv = ${f1(ruvido)};
      #ifdef NAT_MASCHERA
        vec4 m = texture2D(uMaschera, vec2((q.x + NAT_SW*.5)/NAT_SW, 1.0 - (q.y + NAT_SD*.5)/NAT_SD));
      #endif
      #if defined(NAT_ACRILICO)
        vec2 dq = s - vec2(NAT_DW, NAT_HL);
        float dentro = clamp(-max(dq.x, dq.y)/fw + .5, 0.0, 1.0);
        c = mix(${v3(C.fuori)}, ${v3(C.campo)}, dentro);
        // macchie larghe e medie, sabbia dell'acrilico (fine e finissima: livelli Medio e Alto)
        c *= 1.0 + .1*nL.r + .1*nM.g + d2*.15*nF.b + d3*.12*natN(q, .43).b;
        // segni delle suole: chiazze più scure vicino alle righe di fondo, al centro
        float zona = smoothstep(4.5, 1.5, abs(s.y - NAT_HL + .6))*smoothstep(5.2, 2.0, s.x);
        c *= 1.0 - .09*zona*smoothstep(.0, .22, nM.g + .35*nL.r);
        ruv += .08*nM.g;
        #ifdef NAT_FARI
          float luce = natPozza(q, vec2(-6.5, -9.5), 9.0) + natPozza(q, vec2(6.5, -9.5), 9.0) + natPozza(q, vec2(-6.5, 9.5), 9.0) + natPozza(q, vec2(6.5, 9.5), 9.0) + .7*natPozza(q, vec2(0.0), 11.0);
          c *= .8 + .2*min(luce, 1.0);   // (mai più chiaro della tavolozza: la palla stacca almeno come prima)
        #endif
      #elif defined(NAT_ERBA)
        // strisce di taglio traverse (bande di 23,77/8 m, come la tela di prima), bordo netto
        float b = (q.y + NAT_HL)/${f1(23.77/8)}*.5, u = fract(b), fb = max(fwidth(b), 1e-5);
        float sd = u < .5 ? min(u, .5 - u) : -min(u - .5, 1.0 - u);
        float st = clamp(sd/fb + .5, 0.0, 1.0);
        c = mix(${v3(C.campo)}, ${v3(C.strisce)}, st);
        // fili: rumore allungato nel verso del taglio (lungo x), ciuffi medi, macchie larghe
        float fili = texture2D(uRumore, vec2(q.y/1.6, q.x/7.0)).a - .5;
        c *= 1.0 + .06*nL.r + .08*nM.g + d2*(.12*fili + .08*nF.b) + d3*.1*natN(q, .37).b;
        // usura: maschera morbida (forme grandi) con il bordo frastagliato dal rumore
        float us = clamp(m.r*(1.3 + 2.6*nM.g + 1.5*nF.b) - .03, 0.0, 1.0);
        c = mix(c, ${v3(C.usura)}*(1.0 + .25*nF.b), us*.82);
        c *= 1.0 - .12*m.g;
        ruv = mix(.9, .74, st) + .1*us;
      #elif defined(NAT_TERRA)
        c = ${v3(C.campo)}*(1.0 - .17*m.g);
        // polvere chiara (maschera) e macchie più cupe
        c = mix(c, ${v3(C.polvere)}, clamp(m.r*(.75 + 1.4*nM.g + .6*nF.b), 0.0, 1.0)*.6);
        c = mix(c, ${v3(C.segni)}, clamp(m.b*(.8 + 1.2*nM.g), 0.0, 1.0)*.55);
        // segni della scopa: righe chiare ogni 0,55 m parallele al fondo, d'intensità diversa, rotte dal rumore
        float bz = q.y/.55, id = floor(bz), hs = natHash(id + 3.0), pz = max(fwidth(bz)*.55, 1e-5);
        float hwS = .035 + .03*hs, dl = abs(fract(bz) - .5)*.55;
        float cop = mix(clamp((hwS - dl)/pz + .5, 0.0, 1.0), 2.0*hwS/.55, smoothstep(.25, .6, pz/.55));
        c = mix(c, ${v3(C.polvere)}*1.06, cop*(.18 + .16*hs)*clamp(.75 + 2.2*natN(vec2(q.x*.35, id*3.1), 1.0).g, 0.0, 1.0));
        // grana della terra battuta: fine e finissima (livelli Medio e Alto), fibre corte
        c *= 1.0 + .06*nL.r + .08*nM.g + d2*(.11*nF.b + .06*(texture2D(uRumore, vec2(q.x/2.1, q.y/.9)).a - .5)) + d3*.09*natN(q, .41).b;
        c *= .965;   // (segni della scopa e polvere schiariscono un poco: la media resta il colore della tavolozza)
        ruv = .95;
      #endif
      // righe
      float k = 0.0;
      k = max(k, natRiga(s.y, q.x, NAT_HL, NAT_DW, .04));
      k = max(k, natRiga(s.x, q.y, NAT_DW, NAT_HL, .025));
      k = max(k, natRiga(s.x, q.y, NAT_HW, NAT_HL, .025));
      k = max(k, natRiga(s.y, q.x, NAT_SZ, NAT_HW, .025));
      k = max(k, natRiga(q.x, q.y, 0.0, NAT_SZ, .025));
      k = max(k, natRiga(q.x, s.y - (NAT_HL - .05), 0.0, .05, .025));
      vec3 righe = ${v3(C.righe)};
      #if defined(NAT_TERRA)
        righe = mix(righe, ${v3(C.polvere)}, clamp(.25 + .9*nF.b + .5*nM.g, 0.0, .6));
      #elif defined(NAT_ERBA)
        righe *= 1.0 + .06*nF.b;
      #endif
      c = mix(c, righe, k);
      ruv = mix(ruv, .55, k);
      // occlusione alla base del muro, ombra morbida sotto la rete e dove cade quella del sole
      float dm = min(NAT_WX - s.x, NAT_WZ - s.y);
      float ao = mix(.66, 1.0, smoothstep(0.0, .75, dm));
      float rx = step(s.x, NAT_XR + .05);
      ao *= 1.0 - rx*(.2*exp(-q.y*q.y/.006) + .14*exp(-(q.y - ${f1(reteOmbra)})*(q.y - ${f1(reteOmbra)})/.05));
      #ifdef NAT_PBR
        c *= .975;   // (il riflesso del materiale schiarisce un poco: la luminanza media resta quella di prima, §3 di docs/b86/campi.md)
      #endif
      return c*ao;
    }`;
  const mat = pbr ? new THREE.MeshStandardMaterial({ roughness: ruvido, metalness: 0, envMap: pbr.envMap || null, envMapIntensity: pbr.riflessi ?? .6 })
    : new THREE.MeshLambertMaterial();
  inietta(mat, {
    uniforms, testa, chiave: `sup:${tipo}:${fari}:${!!maschera}:${pbr ? 'pbr' : 'lam'}:${Math.round(reteOmbra*100)}`,
    corpo: 'float natRuv; diffuseColor.rgb = natSuperficie(vNatW, natRuv);',
    dopoRuvidita: pbr ? 'roughnessFactor = natRuv;' : '', senzaLuceAmbiente: !!pbr, brillo: pbr ? (pbr.brillo ?? .6) : null,
  });
  mat.name = 'NatpfSuperficie:' + tipo;
  return mat;
}

/* ---------- dettaglio sui pezzi fermi (muri, gradoni, piazza, telo) ---------- */
// Grana in coordinate del mondo sul piano della faccia (pavimento, muri) e occlusione di contatto: le facce in piedi si
// scuriscono negli ultimi 40 cm verso terra (muri, telo, gambe della sedia, fioriere «poggiano» a terra). Media zero.
export function conDettaglioFermi(mat, { rumore, dettaglio, ampiezza = .1, contatto = .28 }){
  return inietta(mat, {
    uniforms: { uRumore: { value: rumore }, uDettaglio: dettaglio },
    testa: 'uniform sampler2D uRumore; uniform float uDettaglio; varying vec3 vNatN;',
    corpo: `{
      vec3 n = normalize(vNatN), a = abs(n);
      vec2 p = a.y > .6 ? vNatW.xz : (a.x > a.z ? vNatW.zy : vNatW.xy);
      float g = (texture2D(uRumore, p/5.3).g - .5) + step(1.5, uDettaglio)*.8*(texture2D(uRumore, p/1.3).b - .5);
      diffuseColor.rgb *= 1.0 + ${f1(ampiezza)}*g;
      diffuseColor.rgb *= 1.0 - ${f1(contatto)}*(1.0 - a.y)*(1.0 - smoothstep(0.0, .42, vNatW.y));
    }`,
    chiave: `fermi:${ampiezza}:${contatto}`,
  }) && aggiungiNormaleMondo(mat);
}
// normale nel mondo (vNatN) accanto a vNatW: per i pezzi fusi (matrice identità) basta la normale dell'oggetto
function aggiungiNormaleMondo(mat){
  const prima = mat.onBeforeCompile;
  mat.onBeforeCompile = sh => {
    prima(sh);
    sh.vertexShader = 'varying vec3 vNatN;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vNatN = normalize(mat3(modelMatrix)*objectNormal);');
  };
  return mat;
}

/* ---------- prato attorno ---------- */
// strisce del taglio (bande di 5,55 m lungo z, come la tela di prima) con il bordo netto, ciuffi e macchie; i due verdi
// del tema
export function materialePrato({ colori: [a, b], rumore, dettaglio }){
  const A = rgbLineare(a), B = rgbLineare(b);
  return inietta(new THREE.MeshLambertMaterial(), {
    uniforms: { uRumore: { value: rumore }, uDettaglio: dettaglio },
    testa: 'uniform sampler2D uRumore; uniform float uDettaglio;',
    corpo: `{
      vec2 q = vNatW.xz;
      float b = q.x/11.111, u = fract(b), fb = max(fwidth(b), 1e-5);
      float sd = u < .5 ? min(u, .5 - u) : -min(u - .5, 1.0 - u);
      vec3 c = mix(${v3(A)}, ${v3(B)}, clamp(sd/fb + .5, 0.0, 1.0));
      c *= 1.0 + .16*(texture2D(uRumore, q/60.0).r - .5) + .12*(texture2D(uRumore, q/9.0).g - .5) + step(1.5, uDettaglio)*.12*(texture2D(uRumore, vec2(q.y/2.2, q.x/7.0)).a - .5);
      diffuseColor.rgb = c;
    }`,
    chiave: 'prato:' + a + b,
  });
}

/* ---------- chiome, siepi, cipressi ---------- */
// Ciuffi di foglie: rumore in coordinate del mondo a due scale (ciuffi di 1,5 m e foglie), più chiaro verso l'alto della
// pianta (i colori nei vertici danno già il chiaro e scuro dentro la chioma)
export function conFogliame(mat, { rumore, dettaglio, ampiezza = .32 }){
  return inietta(mat, {
    uniforms: { uRumore: { value: rumore }, uDettaglio: dettaglio },
    testa: 'uniform sampler2D uRumore; uniform float uDettaglio;',
    corpo: `{
      vec3 w = vNatW;
      float g = (texture2D(uRumore, vec2(w.x + w.z*.7, w.y*1.3 - w.z*.4)/9.0).g - .5) + step(1.5, uDettaglio)*.9*(texture2D(uRumore, vec2(w.x*.8 - w.z*.6, w.y + w.z*.5)/2.2).b - .5);
      diffuseColor.rgb *= 1.0 + ${f1(ampiezza)}*g;
    }`,
    chiave: 'foglie:' + ampiezza,
  });
}
// colori nei vertici dal basso (scuro) all'alto (chiaro) di una geometria: chiome e siepi «tonde» anche senza più triangoli
export function sfumaInAltezza(geo, basso = .66, alto = 1.04){
  const P = geo.attributes.position; geo.computeBoundingBox();
  const y0 = geo.boundingBox.min.y, y1 = geo.boundingBox.max.y, col = geo.attributes.color, out = new Float32Array(P.count*3);
  for (let i = 0; i < P.count; i++){
    const t = (P.getY(i) - y0)/Math.max(1e-6, y1 - y0), k = basso + (alto - basso)*t*t*(3 - 2*t);
    for (let c = 0; c < 3; c++) out[i*3 + c] = (col ? col.array[i*3 + c] : 1)*k;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return geo;
}

// Ciuffo (siepe, chioma, cipresso): sfera con le bozze (raggio che cambia appena con la direzione, sempre uguale per lo
// stesso seme), più scura in basso. liscia: sfera 12 × 8 con le normali morbide (livello Alto), altrimenti l'icosaedro
// di sempre (80 triangoli)
export function geometriaCiuffo({ liscia = true, seme = 0, basso = .64, alto = 1.04 } = {}){
  const g = liscia ? new THREE.SphereGeometry(1, 10, 7) : new THREE.IcosahedronGeometry(1, 1);
  const P = g.attributes.position, N = g.attributes.normal, n = new THREE.Vector3();
  for (let i = 0; i < P.count; i++){
    n.fromBufferAttribute(P, i).normalize();
    const k = 1 + .075*Math.sin(n.x*5.1 + seme)*Math.sin(n.y*4.3 + 1.7) + .05*Math.sin(n.z*6.7 + n.x*2.3 + seme*2);
    P.setXYZ(i, n.x*k, n.y*k, n.z*k); N.setXYZ(i, n.x, n.y, n.z);
  }
  return sfumaInAltezza(g, basso, alto);
}

/* ---------- rete ---------- */
// Maglia vera di 4,5 cm con fili di 5 mm, antialias da vicino; quando la maglia scende sotto i due o tre pixel diventa un
// velo con la trasparenza media (niente moiré). In basso l'orlo, ai lati le fasce bianche verso i pali.
export function materialeRete({ colore = 0x0b1a24, bianco = 0xfffdf6, X }){
  const mat = new THREE.MeshLambertMaterial({ color: colore, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  return inietta(mat, {
    testa: `
      float natFilo(float x, float cella, float hw){
        float px = max(fwidth(x), 1e-6), d = (.5 - abs(fract(x/cella) - .5))*cella;
        float he = max(hw, .5*px), c = clamp((he - d)/px + .5, 0.0, 1.0)*hw/he;
        return mix(c, 2.0*hw/cella, smoothstep(.25, .55, px/cella));
      }`,
    corpo: `{
      float cx = natFilo(vNatW.x, .045, .0026), cy = natFilo(vNatW.y, .045, .0026);
      float a = 1.0 - (1.0 - cx)*(1.0 - cy);
      // da vicino si vede attraverso la maglia; da lontano (maglia sotto i due pixel) la rete è una fascia scura
      float lontano = smoothstep(.12, .5, max(fwidth(vNatW.x), fwidth(vNatW.y))/.045);
      a = mix(.18 + .82*a, .64, lontano);
      float orlo = 1.0 - smoothstep(.035, .05, vNatW.y);
      float lato = smoothstep(${f1(X - .07)}, ${f1(X - .055)}, abs(vNatW.x));
      a = max(a, max(orlo*.95, lato));
      diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(rgbLineare(bianco))}, lato);
      diffuseColor.a *= clamp(a, 0.0, 1.0);
    }`,
    chiave: 'rete:' + X,
  });
}

/* ---------- spalti con il pubblico (cemento) ---------- */
// File di sedili e persone (corpo e testa) calcolate per cella: una persona ogni 0,84 m, una fila ogni 0,75 m (come la tela
// 512 × 256 di prima, che era ingrandita tre volte), presenza e colore della maglia dal caso della cella. Bordi antialias;
// quando la cella scende sotto i due pixel diventa il colore medio (niente moiré). uv: u lungo la fila (1 = 57 persone),
// v lungo il gradone (1 = 16 file)
export function materialeSpalti({ fondo = '#12173a', file = ['#1a2148', '#1e2652'], pelle = '#c9967a', maglie, tinta = 0x9aa0b8, persone = 57, righe = 16 }){
  const L = c => new THREE.Color(c), M = maglie.map(L), F = L(fondo), S = file.map(L), P = L(pelle);
  // colore medio di una cella (frazioni d'area del disegno)
  const mm = M.reduce((a, c) => a.add(c), new THREE.Color(0, 0, 0)).multiplyScalar(1/M.length);
  const media = F.clone().multiplyScalar(.36).add(S[0].clone().lerp(S[1], .5).multiplyScalar(.36)).add(mm.clone().multiplyScalar(.224)).add(P.clone().multiplyScalar(.056));
  const arr = M.map(c => `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`);
  const mat = inietta(new THREE.MeshLambertMaterial({ color: tinta, side: THREE.DoubleSide }), {
    testa: `varying vec2 vNatUv;
      float natH2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
      float natRet(float a, float b, float x, float w){ return clamp((x - a)/w + .5, 0.0, 1.0)*clamp((b - x)/w + .5, 0.0, 1.0); }
      vec3 natMaglia(float h){ int i = int(floor(h*${M.length}.0));
        ${arr.map((c, i) => `if (i == ${i}) return ${c};`).join(' ')} return ${arr[0]}; }`,
    corpo: `{
      vec2 cc = vec2(vNatUv.x*${f1(persone)}, vNatUv.y*${f1(righe)});
      vec2 id = floor(cc), f = fract(cc), w = max(fwidth(cc), vec2(1e-4));
      float h = natH2(id), hc = natH2(id + 17.3), dx = natH2(id + 4.1)*.22;
      vec3 c = ${v3(F)};
      vec3 sedile = mod(id.y, 2.0) < .5 ? ${v3(S[0])} : ${v3(S[1])};
      c = mix(c, sedile, natRet(-1.0, .45, f.y, w.y));
      float c0 = h < .8 ? 1.0 : 0.0;
      c = mix(c, natMaglia(hc), c0*natRet(dx, dx + .667, f.x, w.x)*natRet(.28, .70, f.y, w.y));
      c = mix(c, ${v3(P)}, c0*natRet(dx + .167, dx + .5, f.x, w.x)*natRet(.72, .94, f.y, w.y));
      c = mix(c, ${v3(media)}, smoothstep(.3, .65, max(w.x, w.y)));
      diffuseColor.rgb *= c;
    }`,
    chiave: 'spalti:' + persone + ':' + righe,
  });
  const prima = mat.onBeforeCompile;
  mat.onBeforeCompile = sh => { prima(sh); sh.vertexShader = 'varying vec2 vNatUv;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vNatUv = uv;'); };
  return mat;
}
/* ---------- cielo ---------- */
// Cupola del cielo con il gradiente calcolato per pixel (stessi colori e stesse quote della tela di prima, mescolati come
// li mescolava la tela: in sRGB), il disco del sole (o della luna) con l'alone, e di sera le stelle (punti netti di un pixel
// e mezzo). Niente texture: nitido a qualunque ingrandimento, anche in prima persona.
const srgb = c => { const x = new THREE.Color(); x.setStyle(typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c, THREE.SRGBColorSpace); return x.getRGB(new THREE.Color(), THREE.SRGBColorSpace); };
const rgbaDa = s => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) { const c = srgb(s); return [c.r, c.g, c.b, 1]; } const p = m[1].split(',').map(Number); return [p[0]/255, p[1]/255, p[2]/255, p.length > 3 ? p[3] : 1]; };
export function materialeCielo({ stops, sole = null, stelle = false }){
  const N = 6, col = [], alt = [];
  for (let i = 0; i < N; i++){ const [g, c] = stops[Math.min(i, stops.length - 1)]; const x = srgb(c); col.push(new THREE.Vector3(x.r, x.g, x.b)); alt.push(i < stops.length ? g : -1 - i); }
  const sT = [], sC = [];
  const ss = sole?.tappe || [];
  for (let i = 0; i < 5; i++){ const [t, c] = ss[Math.min(i, ss.length - 1)] || [2, 'rgba(0,0,0,0)']; sT.push(i < ss.length ? t : 2 + i); sC.push(new THREE.Vector4(...rgbaDa(c))); }
  const dir = new THREE.Vector3(...(sole?.posizione || [0, 1, 0])).normalize();
  const raggio = sole ? Math.atan(sole.scala/2/sole.distanza) : 1;
  return new THREE.ShaderMaterial({
    uniforms: { uCol: { value: col }, uAlt: { value: alt }, uSoleT: { value: sT }, uSoleC: { value: sC }, uSoleDir: { value: dir }, uSoleR: { value: raggio } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 uCol[${N}]; uniform float uAlt[${N}]; uniform float uSoleT[5]; uniform vec4 uSoleC[5]; uniform vec3 uSoleDir; uniform float uSoleR;
      varying vec3 vDir;
      vec3 natLin(vec3 c){ return mix(c/12.92, pow((c + .055)/1.055, vec3(2.4)), step(.04045, c)); }
      float natH(vec3 p){ p = fract(p*.3183099 + .1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x + p.y + p.z)); }
      void main(){
        vec3 d = normalize(vDir);
        float e = degrees(asin(clamp(d.y, -1.0, 1.0)));
        vec3 c = uCol[0];
        for (int i = 0; i < ${N - 1}; i++){
          if (uAlt[i + 1] < -0.5) break;
          if (e <= uAlt[i] && e >= uAlt[i + 1]) c = mix(uCol[i + 1], uCol[i], (e - uAlt[i + 1])/max(1e-3, uAlt[i] - uAlt[i + 1]));
          if (e < uAlt[i + 1]) c = uCol[i + 1];
        }
        vec4 sc = vec4(0.0);
        float t = acos(clamp(dot(d, uSoleDir), -1.0, 1.0))/uSoleR;
        for (int i = 0; i < 4; i++){
          if (t >= uSoleT[i] && t <= uSoleT[i + 1]) sc = mix(uSoleC[i], uSoleC[i + 1], (t - uSoleT[i])/max(1e-4, uSoleT[i + 1] - uSoleT[i]));
        }
        if (t < uSoleT[0]) sc = uSoleC[0];
        c = mix(c, sc.rgb, sc.a);
        vec3 lin = natLin(c);
        #ifdef NAT_STELLE
          vec3 sp = d*95.0, cel = floor(sp);
          float h = natH(cel);
          if (h > .983){
            vec3 pos = normalize(cel + .25 + .5*vec3(natH(cel + 1.7), natH(cel + 3.1), natH(cel + 5.3)))*95.0;
            float px = max(length(fwidth(sp)), 1e-4), r = (.55 + .6*natH(cel + 7.7))*px;
            float stella = clamp((r - length(sp - pos))/px + .5, 0.0, 1.0)*(.35 + .6*natH(cel + 9.1))*smoothstep(12.0, 22.0, e);
            lin += vec3(.92, .94, 1.0)*stella;
          }
        #endif
        gl_FragColor = vec4(lin, 1.0);
        #include <colorspace_fragment>
      }`,
    defines: stelle ? { NAT_STELLE: '' } : {},
    extensions: { derivatives: true },
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
  });
}

/* ---------- nuvole ---------- */
// Batuffoli su quadrati che guardano il centro, una mesh sola; quattro forme disegnate in una tela (512 × 1024, una forma
// ogni 512 × 256), morbide e con la pancia ombreggiata. Posizioni e grandezze dal tema (le stesse della tela di prima:
// [u del giro dell'orizzonte, gradi d'altezza, grandezza]); mai basse dietro le righe di fondo.
export const TELA_NUVOLE = Object.freeze({ w: 512, h: 1024, forme: 4 });
// Una forma occupa 5,4 × 3,4 «raggi» della nuvola (r: 4,68° per grandezza 1, come la tela di prima), centrata sul punto
// d'appoggio: pancia piatta in basso, batuffoli in alto
const NUVOLA_R = Object.freeze({ x: 5.4, y: 3.4 });
// '#rrggbb' → lo stesso colore con alfa 0
const trasparente = c => { const v = /^#([0-9a-f]{6})$/i.exec(c); if (!v) return 'rgba(255,255,255,0)'; const n = parseInt(v[1], 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},0)`; };
export function disegnaNuvole(x, W, H, [sotto, sopra] = ['#cfe6fa', '#ffffff']){
  x.clearRect(0, 0, W, H);
  const r = caso(31), h = H/TELA_NUVOLE.forme, Rx = W/NUVOLA_R.x, Ry = h/NUVOLA_R.y;
  const base = [[-1.5, .12, .8], [-.7, -.35, 1.05], [.25, -.6, 1.25], [1.1, -.25, 1], [1.75, .15, .7], [0, .1, 1.3]];
  for (let f = 0; f < TELA_NUVOLE.forme; f++){
    const cx = W/2, cy = f*h + h/2;
    const pezzi = base.map(([dx, dy, k]) => [dx + (r() - .5)*.3, dy + (r() - .5)*.16, k*(.88 + r()*.22)]);
    if (f % 2) pezzi.push([-.2 + r()*.6, -.75 - r()*.15, .7 + r()*.15]);
    // il bordo sfuma verso lo STESSO colore trasparente (non verso il bianco: sulle nuvole colorate del tramonto lasciava un
    // alone chiaro attorno a ogni batuffolo)
    const puff = (dx, dy, k, colore, alfa) => {
      x.save(); x.translate(cx + dx*Rx, cy + dy*Ry); x.scale(k*Rx, k*Ry*.82);
      const g = x.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, colore); g.addColorStop(.78, colore); g.addColorStop(1, trasparente(colore));
      x.globalAlpha = alfa; x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, Math.PI*2); x.fill(); x.restore();
    };
    // pancia (ombra), corpo, una sola luce in alto sul batuffolo più alto (più luci sovrapposte facevano cerchi visibili)
    for (const [dx, dy, k] of pezzi) puff(dx, dy + .22, k, sotto, 1);
    for (const [dx, dy, k] of pezzi) puff(dx, dy, k*.97, sopra, 1);
    const alto = pezzi.reduce((a, b) => (b[1] < a[1] ? b : a));
    puff(alto[0] - .1, alto[1] - .1, alto[2]*.6, '#ffffff', .35);
    x.globalAlpha = 1;
  }
}
export function geometriaNuvole(nuvole, { distanza = 172 } = {}){
  const pos = [], uv = [], idx = [];
  const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), dx = new THREE.Vector3(), dy = new THREE.Vector3();
  nuvole.forEach(([u, gradi, k], i) => {
    const r = 4.68*k*Math.PI/180, e = gradi*Math.PI/180, a = 2*Math.PI*u;
    dir.set(-Math.cos(a)*Math.cos(e), Math.sin(e), Math.sin(a)*Math.cos(e));
    dx.crossVectors(dir, up).normalize(); dy.crossVectors(dx, dir).normalize();
    const w = Math.tan(NUVOLA_R.x/2*r)*distanza, h = Math.tan(NUVOLA_R.y/2*r)*distanza, c = dir.clone().multiplyScalar(distanza), f = i % TELA_NUVOLE.forme;
    const v0 = 1 - (f + 1)/TELA_NUVOLE.forme, v1 = 1 - f/TELA_NUVOLE.forme, o = pos.length/3;
    for (const [sx, sy, uu, vv] of [[-1, -1, 0, v0], [1, -1, 1, v0], [1, 1, 1, v1], [-1, 1, 0, v1]]){
      const p = c.clone().addScaledVector(dx, sx*w).addScaledVector(dy, sy*h);
      pos.push(p.x, p.y, p.z); uv.push(uu, vv);
    }
    idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

/* ---------- ombre finte a terra ---------- */
// Una mesh sola, trasparente, con l'opacità nei vertici (bordo morbido): macchie sotto le piante, ombre proiettate lungo la
// direzione del sole di tribune e palazzine (che non stanno nella mappa delle ombre vere), strisce di contatto alla base
// di muri e teli. Calcolate una volta: costo nel gioco zero.
const conv = pts => {
  // inviluppo convesso (catena monotona) di punti [x, z]
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p;
  const cr = (o, a, b) => (a[0] - o[0])*(b[1] - o[1]) - (a[1] - o[1])*(b[0] - o[0]);
  const lo = [], hi = [];
  for (const q of p){ while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()){ while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
};
export const inviluppo = conv;
// tinta: colore dell'ombra (quelle sul prato un po' verdi, le altre neutre); ogni pezzo può dare la sua
export function ombreAterra(luce, { tinta = 0x111a24 } = {}){
  const L = new THREE.Vector3(...luce).normalize(), k = { x: -L.x/L.y, z: -L.z/L.y };
  const pos = [], col = [], idx = [];
  let T = new THREE.Color(tinta);
  const v = (x, z, a, y = .016) => { pos.push(x, y, z); col.push(T.r, T.g, T.b, a); return pos.length/3 - 1; };
  const conTinta = (t, f) => { const prima = T; if (t != null) T = new THREE.Color(t); try { f(); } finally { T = prima; } };
  // poligono convesso con l'orlo morbido largo «orlo» (alfa a dentro, 0 fuori)
  const poligono = (pts, a, orlo = .7, y) => {
    const h = conv(pts); if (h.length < 3) return;
    let cx = 0, cz = 0; for (const [x, z] of h){ cx += x; cz += z; } cx /= h.length; cz /= h.length;
    const c = v(cx, cz, a, y), dentro = h.map(([x, z]) => v(x, z, a, y));
    const fuori = h.map(([x, z], i) => {
      const [ax, az] = h[(i + h.length - 1) % h.length], [bx, bz] = h[(i + 1) % h.length];
      let nx = (z - az) + (bz - z), nz = -((x - ax) + (bx - x)); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
      return v(x + nx*orlo, z + nz*orlo, 0, y);
    });
    for (let i = 0; i < h.length; i++){
      const j = (i + 1) % h.length;
      idx.push(c, dentro[j], dentro[i]);
      idx.push(dentro[i], dentro[j], fuori[j], dentro[i], fuori[j], fuori[i]);
    }
  };
  const ombre = {
    // ombra di un solido dato dai suoi vertici [x, y, z] (scatole, profili estrusi), proiettata a terra lungo il sole
    solido(punti, a = .3, orlo = .9, tinta = null){ conTinta(tinta, () => poligono(punti.map(([x, y, z]) => [x + k.x*y, z + k.z*y]), a, orlo)); return ombre; },
    scatola(x0, x1, y0, y1, z0, z1, a, orlo, tinta){ const p = []; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) p.push([x, y, z]); return ombre.solido(p, a, orlo, tinta); },
    // macchia tonda sotto una pianta alta «alta», raggio r (spostata dalla parte opposta al sole)
    macchia(x, z, alta, r, a = .3, tinta = null){ const n = 12, p = []; for (let i = 0; i < n; i++){ const t = i/n*Math.PI*2; p.push([x + k.x*alta + Math.cos(t)*r, z + k.z*alta + Math.sin(t)*r*1.25]); } conTinta(tinta, () => poligono(p, a, r*.55)); return ombre; },
    // striscia di contatto lungo il segmento (x0, z0) a (x1, z1): alfa a sulla linea, 0 a «largo» metri, dalla parte «verso» (±1)
    striscia(x0, z0, x1, z1, largo, a = .3, verso = 1){
      const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, nx = -dz/l*verso, nz = dx/l*verso;
      const i0 = v(x0, z0, a, .014), i1 = v(x1, z1, a, .014), o1 = v(x1 + nx*largo, z1 + nz*largo, 0, .014), o0 = v(x0 + nx*largo, z0 + nz*largo, 0, .014);
      idx.push(i0, i1, o1, i0, o1, o0); return ombre;
    },
    get pezzi(){ return idx.length/3; },
    fondi(){
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    },
  };
  return ombre;
}

/* ---------- mappa d'ambiente fatta nel codice ---------- */
// Una piccola immagine equirettangolare 128 × 64 calcolata qui (il cielo del campo con le sue quote, il terreno scuro sotto
// l'orizzonte, e di sera i fari accesi come macchie molto luminose) passata al PMREMGenerator: riflessi della superficie del
// campo (lucentezza dell'acrilico, riflesso dei fari sul cemento). Il risultato è piccolo (336 × 256 in mezzi float,
// circa 0,7 MB in memoria video: con una scena e la cupola sarebbero 6,3 MB). Una volta per campo, solo nei livelli Medio e
// Alto; senza renderer (prove in Node) non c'è.
export const AMBIENTE_LATO = Object.freeze({ w: 128, h: 64 });
// dati dell'immagine (funzione pura): Float32 RGBA lineare; fari: [x, y, z, lato (m a 45 m), intensità]
export function datiAmbiente({ stops, suolo = '#3a4a3a', fari = [] }, { w = AMBIENTE_LATO.w, h = AMBIENTE_LATO.h } = {}){
  const S = stops.map(([g, c]) => [g, srgb(c)]), T = new THREE.Color(suolo), out = new Float32Array(w*h*4);
  const lin = v => (v <= .04045 ? v/12.92 : ((v + .055)/1.055)**2.4);
  const F = fari.map(([x, y, z, lato = 5, I = 7]) => { const d = new THREE.Vector3(x, y, z).normalize(); return { d, r: Math.max(.05, Math.atan(lato/2/45)), I }; });
  const d = new THREE.Vector3();
  for (let j = 0; j < h; j++){
    const e = (j + .5)/h*180 - 90;                      // riga 0 = in basso (−90°), come si legge una texture con flipY spento
    let c = [T.r*.6, T.g*.6, T.b*.6];
    if (e >= 0){
      let k = S.length - 1;
      for (let i = 0; i < S.length - 1; i++) if (e <= S[i][0] && e >= S[i + 1][0]){ k = i; break; }
      const [ga, ca] = S[k], [gb, cb] = S[Math.min(k + 1, S.length - 1)], t = e >= ga ? 1 : (e - gb)/Math.max(1e-3, ga - gb);
      c = [lin(cb.r + (ca.r - cb.r)*t), lin(cb.g + (ca.g - cb.g)*t), lin(cb.b + (ca.b - cb.b)*t)];
    } else if (e > -4){ const t = (e + 4)/4, o = lin(S.at(-1)[1].r), g = lin(S.at(-1)[1].g), b = lin(S.at(-1)[1].b); c = [c[0] + (o - c[0])*t, c[1] + (g - c[1])*t, c[2] + (b - c[2])*t]; }
    for (let i = 0; i < w; i++){
      const az = ((i + .5)/w - .5)*Math.PI*2, el = e*Math.PI/180;
      // stessa convenzione delle mappe equirettangolari di three (u = atan(z, x))
      d.set(Math.cos(az)*Math.cos(el), Math.sin(el), Math.sin(az)*Math.cos(el));
      let r = c[0], g = c[1], b = c[2];
      for (const f of F){ const a = Math.acos(Math.max(-1, Math.min(1, d.dot(f.d)))); if (a < f.r*2.5){ const k = f.I*Math.exp(-2*((a/f.r)**2)); r += k; g += k*.98; b += k*.9; } }
      out.set([r, g, b, 1], (j*w + i)*4);
    }
  }
  return out;
}
export function creaMappaAmbiente(renderer, tema){
  if (!renderer || typeof THREE.PMREMGenerator !== 'function') return null;
  let gen = null, eq = null;
  try {
    const f = datiAmbiente(tema), half = new Uint16Array(f.length);
    for (let i = 0; i < f.length; i++) half[i] = THREE.DataUtils.toHalfFloat(Math.min(f[i], 60000));
    eq = new THREE.DataTexture(half, AMBIENTE_LATO.w, AMBIENTE_LATO.h, THREE.RGBAFormat, THREE.HalfFloatType);
    eq.mapping = THREE.EquirectangularReflectionMapping; eq.magFilter = eq.minFilter = THREE.LinearFilter; eq.colorSpace = THREE.LinearSRGBColorSpace; eq.needsUpdate = true;
    gen = new THREE.PMREMGenerator(renderer);
    const rt = gen.fromEquirectangular(eq);
    rt.texture.name = 'aperto:ambiente';
    return rt;
  } catch (e){ console.warn('[campi] mappa d\'ambiente non fatta', e?.message || e); return null; }
  finally { gen?.dispose(); eq?.dispose(); }
}
