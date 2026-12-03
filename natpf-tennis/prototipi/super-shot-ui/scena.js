// Prototipi della nuova interfaccia di Super Shot · scena 3D comune (Three.js r160 dal CDN).
// Campo, rete, personaggi veri del gioco (GLB senza animazioni: la posa si fa qui puntando le ossa), palla, camera che
// si muove tra le inquadrature di ogni schermata. Ogni direzione passa la sua configurazione (colori, luci, ambiente,
// inquadrature, posizioni dei personaggi) e può costruire il suo ambiente con `ambiente(THREE, ctx)`.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const LUNGO = 23.77, LARGO = 10.97, SINGOLO = 8.23, SERVIZIO = 6.40;
const ALTEZZA = 1.78;

// posizioni di base dei personaggi per schermata: [x, z, rotazione y]; vis false = nascosto
const ATTORI_BASE = {
  intro: { me: [-1.1, 3.6, 0.35], cpu: [1.1, 3.6, -0.35] },
  collega: { me: [-1.1, 3.6, 0.35], cpu: [1.1, 3.6, -0.35] },
  menu: { me: [-1.1, 3.6, 0.35], cpu: [1.1, 3.6, -0.35] },
  personaggio: { me: [0, 3.6, 0.2], cpu: [1.1, 3.6, -0.35, false] },
  pronti: { me: [-1.1, 3.6, 0.35], cpu: [1.1, 3.6, -0.35] },
  partita: { me: [0.6, 12.4, Math.PI], cpu: [-0.6, -12.4, 0] },
  fine: { me: [-1.1, 3.6, 0.35], cpu: [1.1, 3.6, -0.35] },
  altro: { me: [-1.1, 3.6, 0.35], cpu: [1.1, 3.6, -0.35] },
};
const CAMERE_BASE = {
  intro: { pos: [0, 1.6, 10], look: [0, 1.1, 3.6], fov: 34 },
  collega: { pos: [0, 1.6, 10], look: [0, 1.1, 3.6], fov: 34 },
  menu: { pos: [0, 1.5, 9.6], look: [0, 1.1, 3.6], fov: 34 },
  personaggio: { pos: [0, 1.3, 7.6], look: [0, 1.0, 3.6], fov: 32 },
  pronti: { pos: [0, 1.5, 9.6], look: [0, 1.1, 3.6], fov: 34 },
  partita: { pos: [0, 4.6, 20.5], look: [0, 0.4, -1.5], fov: 44 },
  fine: { pos: [0, 1.4, 9.0], look: [0, 1.1, 3.6], fov: 34 },
  altro: { pos: [0, 1.5, 9.6], look: [0, 1.1, 3.6], fov: 34 },
};

const curve = {
  snap: t => 1 - Math.pow(1 - t, 4),
  morbida: t => (t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2),
  molla: t => { const c4 = (2*Math.PI)/3; return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -9*t)*Math.sin((t*10 - 0.75)*c4) + 1; },
};

function testoCampo({ superficie, linee }){
  const W = 548, H = 1188, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = superficie; g.fillRect(0, 0, W, H);
  const sx = W/LARGO, sz = H/LUNGO, lw = 0.05*sx*1.4;
  g.strokeStyle = linee; g.lineWidth = lw;
  const line = (x1, z1, x2, z2) => { g.beginPath(); g.moveTo(x1*sx, z1*sz); g.lineTo(x2*sx, z2*sz); g.stroke(); };
  const ins = (LARGO - SINGOLO)/2, mz = LUNGO/2;
  g.strokeRect(lw/2, lw/2, W - lw, H - lw);
  line(ins, 0, ins, LUNGO); line(LARGO - ins, 0, LARGO - ins, LUNGO);
  line(ins, mz - SERVIZIO, LARGO - ins, mz - SERVIZIO); line(ins, mz + SERVIZIO, LARGO - ins, mz + SERVIZIO);
  line(LARGO/2, mz - SERVIZIO, LARGO/2, mz + SERVIZIO);
  line(LARGO/2, 0, LARGO/2, 0.15); line(LARGO/2, LUNGO - 0.15, LARGO/2, LUNGO);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function testoRete(colore){
  const c = document.createElement('canvas'); c.width = 512; c.height = 48; const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 48); g.strokeStyle = colore; g.lineWidth = 1.2;
  for (let x = 0; x <= 512; x += 6){ g.beginPath(); g.moveTo(x, 6); g.lineTo(x, 48); g.stroke(); }
  for (let y = 6; y <= 48; y += 6){ g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, 512, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function ombraTonda(){
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(0,0,0,0.55)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t;
}
function bagliore(colore){
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, colore); r.addColorStop(0.35, colore + '88'); r.addColorStop(1, colore + '00');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function racchetta(colore){
  const g = new THREE.Group();
  const telaio = new THREE.MeshStandardMaterial({ color: colore, roughness: 0.35, metalness: 0.2 });
  const manico = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.2, 10), new THREE.MeshStandardMaterial({ color: '#1b1b1f', roughness: 0.8 }));
  manico.position.y = 0.06; g.add(manico);
  const gola = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8), telaio); gola.position.y = 0.21; g.add(gola);
  const testa = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.011, 8, 32), telaio); testa.scale.set(0.82, 1, 1); testa.position.y = 0.38; g.add(testa);
  const corde = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.28, side: THREE.DoubleSide }));
  corde.scale.set(0.82, 1, 1); corde.position.y = 0.38; g.add(corde);
  g.userData.telaio = telaio;
  return g;
}

// ruota l'osso perché punti verso `dir` (coordinate del mondo), tenendo conto del genitore
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
function punta(osso, figlio, dir){
  osso.updateWorldMatrix(true, true);
  osso.getWorldPosition(_a); figlio.getWorldPosition(_b);
  const ora = _b.sub(_a).normalize();
  _q.setFromUnitVectors(ora, dir.clone().normalize());
  osso.getWorldQuaternion(_q2); osso.parent.getWorldQuaternion(_q3);
  osso.quaternion.copy(_q3.invert().multiply(_q.multiply(_q2)));
  osso.updateWorldMatrix(false, true);
}

export function creaScena(canvas){
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 16/9, 0.1, 400);
  camera.position.set(0, 1.6, 10);
  const look = new THREE.Vector3(0, 1.1, 3.6);
  const loader = new GLTFLoader();
  const ombra = ombraTonda();

  let cfg = null, ambiente = null, gruppoDir = new THREE.Group(); scene.add(gruppoDir);
  const campo = new THREE.Group(); scene.add(campo);
  const modelli = new Map();     // id → Promise<gltf.scene>
  const attori = { me: null, cpu: null };
  let schermata = 'intro', tweenCam = null, ridotto = false, palla = null, scia = [], auraFx = null;
  const animazioni = [];         // funzioni (dt, t) → true per finire
  let ultimo = performance.now(), tempo = 0;

  function costruisciCampo(){
    campo.clear();
    const c = cfg.campo;
    const fuori = new THREE.Mesh(new THREE.PlaneGeometry(LARGO + 12, LUNGO + 16), new THREE.MeshStandardMaterial({ color: c.fuori, roughness: c.ruvido ?? 0.85, metalness: 0 }));
    fuori.rotation.x = -Math.PI/2; fuori.position.y = -0.002; campo.add(fuori);
    const piano = new THREE.Mesh(new THREE.PlaneGeometry(LARGO, LUNGO), new THREE.MeshStandardMaterial({ map: testoCampo(c), roughness: c.ruvido ?? 0.85 }));
    piano.rotation.x = -Math.PI/2; piano.position.y = 0.001; campo.add(piano);
    const rete = new THREE.Mesh(new THREE.PlaneGeometry(LARGO + 0.9, 1.0), new THREE.MeshBasicMaterial({ map: testoRete(c.rete), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    rete.position.set(0, 0.5, 0); campo.add(rete);
    const pali = new THREE.MeshStandardMaterial({ color: c.pali || '#1a1c22', roughness: 0.5, metalness: 0.4 });
    for (const x of [-(LARGO/2 + 0.45), LARGO/2 + 0.45]){
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.07, 10), pali); p.position.set(x, 0.535, 0); campo.add(p);
    }
  }

  function impostaLuci(){
    gruppoDir.clear();
    scene.background = new THREE.Color(cfg.cielo);
    scene.fog = cfg.nebbia ? new THREE.FogExp2(cfg.nebbia.colore, cfg.nebbia.densita) : null;
    const preset = cfg.luci || 'giorno';
    if (preset === 'notte'){
      gruppoDir.add(new THREE.HemisphereLight('#7f8cff', '#120a18', 0.55));
      const k = new THREE.DirectionalLight('#dfe8ff', 1.4); k.position.set(-6, 14, 10); gruppoDir.add(k);
    } else if (preset === 'sera'){
      gruppoDir.add(new THREE.HemisphereLight('#ffd7a8', '#0b0a10', 0.35));
      const k = new THREE.DirectionalLight('#ffc27a', 1.8); k.position.set(-8, 16, 6); gruppoDir.add(k);
      const r = new THREE.DirectionalLight('#7fc8ff', 0.9); r.position.set(9, 6, -12); gruppoDir.add(r);
    } else {
      gruppoDir.add(new THREE.HemisphereLight('#ffffff', '#c9b79a', 1.15));
      const k = new THREE.DirectionalLight('#fff3df', 1.6); k.position.set(-5, 12, 9); gruppoDir.add(k);
    }
    ambiente?.dispose?.(); ambiente = null;
    if (cfg.ambiente){ try { ambiente = cfg.ambiente(THREE, { scene: gruppoDir, renderer, camera, LUNGO, LARGO, bagliore }) || null; } catch (e) { console.error('ambiente', e); } }
  }

  // I modelli sono GLB; dove il sito non serve i .glb (la pagina pubblicata come artifact) ci sono le copie in base64
  // `media/<id>.glb.txt` e il file `media/formato.txt` con scritto «txt».
  let formato = null;
  const formatoModelli = () => (formato ??= fetch('media/formato.txt').then(r => (r.ok ? r.text() : 'glb')).then(t => (t.trim() === 'txt' ? 'txt' : 'glb')).catch(() => 'glb'));
  function caricaModello(id){
    if (!modelli.has(id)) modelli.set(id, formatoModelli().then(async f => {
      if (f === 'glb') return (await loader.loadAsync(`media/${id}.glb`)).scene;
      const testo = await (await fetch(`media/${id}.glb.txt`)).text();
      const bin = Uint8Array.from(atob(testo.trim()), c => c.charCodeAt(0));
      return (await loader.parseAsync(bin.buffer, '')).scene;
    }));
    return modelli.get(id);
  }

  async function creaAttore(chi, id){
    const vecchio = attori[chi];
    if (vecchio && vecchio.id === id) return vecchio;
    const radice = new THREE.Group(); radice.name = chi;
    const a = { id, chi, radice, ossa: {}, riposo: new Map(), stato: 'idle', swing: 0, swingDir: 1, pos: new THREE.Vector3(), ry: 0, dest: null, vis: true, opacita: 1, fase: Math.random()*6 };
    attori[chi] = a;
    if (vecchio){ vecchio.radice.removeFromParent(); a.pos.copy(vecchio.pos); a.ry = vecchio.ry; a.vis = vecchio.vis; }
    scene.add(radice);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: ombra, transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI/2; sh.position.y = 0.01; radice.add(sh);
    let modello;
    try { modello = (await caricaModello(id)).clone(true); } catch (e) { console.error('modello', id, e); return a; }
    if (attori[chi] !== a) return a;   // nel frattempo è stato scelto un altro
    // con clone(true) lo scheletro punta ancora alle ossa dell'originale: si rifà il legame
    const ossaClone = {}; modello.traverse(o => { if (o.isBone) ossaClone[o.name] = o; });
    modello.traverse(o => {
      if (o.isSkinnedMesh){
        o.skeleton = new THREE.Skeleton(o.skeleton.bones.map(b => ossaClone[b.name] || b), o.skeleton.boneInverses);
        o.bind(o.skeleton, o.bindMatrix); o.frustumCulled = false;
        o.material = o.material.clone();
      }
    });
    // altezza dalle ossa (il riquadro della mesh compressa e con pelle non è affidabile): dalla punta dei piedi alla punta
    // della testa
    modello.updateMatrixWorld(true);
    const wy = n => { const b = ossaClone[n]; if (!b) return null; const v = new THREE.Vector3(); b.getWorldPosition(v); return v.y; };
    const cima = wy('head_end'), piedi = Math.min(...['LeftToeBase', 'RightToeBase', 'LeftFoot', 'RightFoot'].map(wy).filter(v => v !== null));
    let h = cima !== null && Number.isFinite(piedi) ? cima - piedi : 0, fondo = Number.isFinite(piedi) ? piedi : 0;
    if (!(h > 0)){ const box = new THREE.Box3().setFromObject(modello); h = box.max.y - box.min.y || 1; fondo = box.min.y; }
    const s = ALTEZZA/h; modello.scale.multiplyScalar(s); modello.position.y = -fondo*s + 0.02; a.base = modello.position.y;
    radice.add(modello);
    a.ossa = ossaClone;
    for (const b of Object.values(ossaClone)) a.riposo.set(b, b.quaternion.clone());
    if (ossaClone.RightHand){
      const r = racchetta(cfg.racchetta || '#e6e6e6'); a.racchetta = r;
      ossaClone.RightHand.add(r);
      ossaClone.RightHand.updateWorldMatrix(true, false);
      const ws = new THREE.Vector3(); ossaClone.RightHand.getWorldScale(ws); r.scale.setScalar(1/(ws.x || 1));
      r.position.set(0, 0.06/(ws.x || 1), 0);
    }
    a.modello = modello;
    applicaVisibilita(a);
    return a;
  }

  function applicaVisibilita(a){ if (a) a.radice.visible = a.vis; }

  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  function posa(a, t){
    if (!a?.modello) return;
    const O = a.ossa; for (const [b, q] of a.riposo) b.quaternion.copy(q);
    a.radice.updateWorldMatrix(true, true);
    const rq = a.radice.quaternion;
    const loc = (x, y, z) => V(x, y, z).applyQuaternion(rq);
    const respiro = Math.sin(t*2.1 + a.fase);
    let la = [0.28, -1, 0.06], lf = [0.12, -1, 0.42], ra = [-0.32, -1, 0.18], rf = [-0.06, -0.55, 1];
    if (a.stato === 'pronto'){ la = [0.45, -0.8, 0.5]; lf = [-0.3, -0.2, 1]; ra = [-0.45, -0.8, 0.4]; rf = [0.1, -0.3, 1]; }
    if (a.stato === 'esulta'){ const k = Math.sin(t*7 + a.fase)*0.15; la = [0.5, 1, 0.1 + k]; lf = [0.2, 1, 0]; ra = [-0.5, 1, 0.1 - k]; rf = [-0.2, 1, 0.1]; }
    if (a.stato === 'triste'){ la = [0.12, -1, 0.1]; lf = [0.05, -1, 0.2]; ra = [-0.14, -1, 0.12]; rf = [0, -1, 0.3]; }
    if (a.swing > 0){
      // swing: il braccio della racchetta va da dietro a davanti (dritto)
      // angolo attorno alla verticale misurato dal fianco destro: 0 = destra, +90° = davanti, -90° = dietro
      const p = 1 - a.swing, ang = -1.2 + p*3.6;
      ra = [-Math.cos(ang)*0.9, -0.15 + Math.sin(p*Math.PI)*0.25, Math.sin(ang)*0.9];
      rf = [-Math.cos(ang + 0.4), 0.05, Math.sin(ang + 0.4)];
    }
    if (O.Spine02){ O.Spine02.rotateX(respiro*0.015 + (a.stato === 'pronto' ? 0.18 : 0) + (a.stato === 'triste' ? 0.25 : 0)); }
    if (O.Head && a.stato === 'triste') O.Head.rotateX(0.35);
    if (O.LeftArm && O.LeftForeArm){ punta(O.LeftArm, O.LeftForeArm, loc(...la)); punta(O.LeftForeArm, O.LeftHand, loc(...lf)); }
    if (O.RightArm && O.RightForeArm){ punta(O.RightArm, O.RightForeArm, loc(...ra)); punta(O.RightForeArm, O.RightHand, loc(...rf)); }
    // saltello
    const salto = a.stato === 'pronto' ? Math.abs(Math.sin(t*4.4 + a.fase))*0.05 : a.stato === 'esulta' ? Math.abs(Math.sin(t*7 + a.fase))*0.22 : respiro*0.006;
    a.modello.position.y = a.base + salto;
  }

  function vaiAttori(nome, durata){
    const tab = { ...ATTORI_BASE[nome], ...(cfg.attori?.[nome] || {}) };
    for (const chi of ['me', 'cpu']){
      const a = attori[chi]; const d = tab[chi]; if (!a || !d) continue;
      const [x, z, ry, vis = true] = d;
      a.vis = vis && (a.forzaVis ?? true); applicaVisibilita(a);
      const da = { x: a.pos.x, z: a.pos.z, ry: a.ry }, t0 = performance.now();
      const salta = durata <= 0 || !a.radice.parent || a.pos.lengthSq() === 0;
      if (salta){ a.pos.set(x, 0, z); a.ry = ry; continue; }
      a.dest = { x, z, ry };
      animazioni.push(() => {
        const k = Math.min(1, (performance.now() - t0)/durata), e = curve.morbida(k);
        a.pos.x = da.x + (x - da.x)*e; a.pos.z = da.z + (z - da.z)*e; a.ry = da.ry + (ry - da.ry)*e;
        return k >= 1;
      });
    }
  }

  function poseCamera(nome){ return { ...CAMERE_BASE[nome], ...(cfg.camere?.[nome] || {}) }; }
  function vaiCamera(p, durata, curva){
    const da = { pos: camera.position.clone(), look: look.clone(), fov: camera.fov };
    const a = { pos: V(...p.pos), look: V(...p.look), fov: p.fov ?? camera.fov };
    if (durata <= 0){ camera.position.copy(a.pos); look.copy(a.look); camera.fov = a.fov; camera.updateProjectionMatrix(); tweenCam = null; return; }
    tweenCam = { da, a, t0: performance.now(), durata, curva: curve[curva] || curve.morbida };
  }

  function partitaPosizioni(){
    // me vicino (z positivo), avversario lontano
    const me = attori.me, cpu = attori.cpu;
    if (me){ me.pos.set(0.6, 0, 12.4); me.ry = Math.PI; me.stato = 'pronto'; }
    if (cpu){ cpu.pos.set(-0.6, 0, -12.4); cpu.ry = 0; cpu.stato = 'pronto'; }
  }

  // ---- palla e colpi ----
  function creaPalla(){
    if (palla) return palla;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), new THREE.MeshStandardMaterial({ color: cfg.palla || '#e6f24a', roughness: 0.6, emissive: new THREE.Color(cfg.palla || '#e6f24a'), emissiveIntensity: 0.25 }));
    m.visible = false; scene.add(m); palla = m;
    for (let i = 0; i < 8; i++){
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.1*(1 - i/10), 10, 8), new THREE.MeshBasicMaterial({ color: cfg.palla || '#e6f24a', transparent: true, opacity: 0.35*(1 - i/8) }));
      s.visible = false; scene.add(s); scia.push(s);
    }
    return m;
  }
  const storia = [];
  // punto d'impatto: a destra di chi colpisce (dritto) e un po' davanti; me guarda verso -z, l'avversario verso +z
  const lato = a => (a.chi === 'me' ? 1 : -1);
  function contatto(a){ return V(a.pos.x + 0.55*lato(a), 1.0, a.pos.z - 0.4*lato(a)); }
  function colpo({ da = 'me', fuori = false, superColpo = false, perfetto = false, durata = 1050 } = {}){
    const p = creaPalla(); p.visible = true;
    const chi = attori[da], altro = attori[da === 'me' ? 'cpu' : 'me'];
    if (!chi || !altro) return Promise.resolve();
    chi.swing = 1; chi.swingDir = 1;
    const start = contatto(chi);
    const verso = da === 'me' ? -1 : 1;
    const xArrivo = (Math.random() - 0.5)*6.4;
    // chi riceve si sposta verso la palla
    const dest = { x: xArrivo - 0.55*lato(altro), z: altro.pos.z };
    const rimbalzo = V(fuori ? xArrivo*1.6 : xArrivo*0.92, 0.02, verso*(fuori ? 12.9 : 7 + Math.random()*3.5));
    const fine = fuori ? V(rimbalzo.x*1.2, 0.6, verso*17) : V(xArrivo, 1.0, altro.pos.z - 0.4*lato(altro));
    const altezza = superColpo ? 1.2 : 2.4 + Math.random()*0.8;
    const t0 = performance.now(), d = durata*(superColpo ? 0.62 : 1), quota1 = 0.62;
    const ax0 = altro.pos.x;
    if (superColpo || perfetto) fxColpo(start, superColpo ? cfg.aura : cfg.palla, superColpo ? 1.6 : 0.8);
    if (superColpo) aura(da);
    return new Promise(res => {
      animazioni.push(() => {
        const k = Math.min(1, (performance.now() - t0)/d);
        let pos;
        if (k < quota1){
          const u = k/quota1; pos = start.clone().lerp(rimbalzo, u); pos.y = start.y*(1 - u) + rimbalzo.y*u + Math.sin(u*Math.PI)*altezza;
        } else {
          const u = (k - quota1)/(1 - quota1); pos = rimbalzo.clone().lerp(fine, u); pos.y = rimbalzo.y*(1 - u) + fine.y*u + Math.sin(u*Math.PI)*0.9;
        }
        p.position.copy(pos);
        storia.unshift(pos.clone()); storia.length = Math.min(storia.length, 16);
        scia.forEach((s, i) => { const q = storia[i*2]; s.visible = !!q && (superColpo || perfetto || i < 4); if (q) s.position.copy(q); s.material.color.set(superColpo ? cfg.aura : cfg.palla); });
        if (!fuori){ const e = curve.morbida(Math.min(1, k*1.25)); altro.pos.x = ax0 + (dest.x - ax0)*e; }
        if (k >= 1){ res(); return true; }
        return false;
      });
    });
  }
  function nascondiPalla(){ if (palla) palla.visible = false; scia.forEach(s => (s.visible = false)); storia.length = 0; }
  function servizio(da = 'me'){
    const p = creaPalla(); const a = attori[da]; if (!a) return Promise.resolve();
    const base = contatto(a); p.visible = true; const t0 = performance.now();
    return new Promise(res => {
      animazioni.push(() => {
        const k = Math.min(1, (performance.now() - t0)/650);
        p.position.set(base.x, 1.1 + Math.sin(k*Math.PI)*1.6, base.z);
        if (k >= 1){ res(); return true; } return false;
      });
    });
  }
  function fxColpo(pos, colore, scala){
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: bagliore(colore || '#ffffff'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    sp.position.copy(pos); scene.add(sp); const t0 = performance.now();
    animazioni.push(() => { const k = (performance.now() - t0)/420; sp.scale.setScalar(0.4 + k*2.6*scala); sp.material.opacity = Math.max(0, 1 - k); if (k >= 1){ sp.removeFromParent(); return true; } return false; });
  }
  function aura(chi){
    const a = attori[chi]; if (!a) return;
    const col = cfg.aura || '#ff2d87';
    const anello = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.75, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    anello.rotation.x = -Math.PI/2; anello.position.set(a.pos.x, 0.03, a.pos.z); scene.add(anello);
    const col2 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.6, 32, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.25, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    col2.position.set(a.pos.x, 1.3, a.pos.z); scene.add(col2);
    const t0 = performance.now();
    animazioni.push(() => { const k = (performance.now() - t0)/1300; anello.scale.setScalar(1 + k*3); anello.material.opacity = 0.9*(1 - k); col2.material.opacity = 0.3*(1 - k); col2.scale.set(1 + k, 1, 1 + k); if (k >= 1){ anello.removeFromParent(); col2.removeFromParent(); return true; } return false; });
  }

  function loop(){
    const ora = performance.now(), dt = Math.min(0.05, (ora - ultimo)/1000); ultimo = ora; tempo += dt;
    for (let i = animazioni.length - 1; i >= 0; i--){ try { if (animazioni[i](dt, tempo)) animazioni.splice(i, 1); } catch (e) { console.error(e); animazioni.splice(i, 1); } }
    if (tweenCam){
      const k = Math.min(1, (ora - tweenCam.t0)/tweenCam.durata), e = tweenCam.curva(k);
      camera.position.lerpVectors(tweenCam.da.pos, tweenCam.a.pos, e); look.lerpVectors(tweenCam.da.look, tweenCam.a.look, e);
      camera.fov = tweenCam.da.fov + (tweenCam.a.fov - tweenCam.da.fov)*e; camera.updateProjectionMatrix();
      if (k >= 1) tweenCam = null;
    }
    const par = cfg?.parallasse && !ridotto ? cfg.parallasse : 0;
    camera.lookAt(look.x + mouse.x*par, look.y + mouse.y*par*0.5, look.z);
    for (const a of [attori.me, attori.cpu]){
      if (!a) continue;
      a.radice.position.copy(a.pos); a.radice.rotation.y = a.ry;
      if (a.swing > 0) a.swing = Math.max(0, a.swing - dt*2.8);
      posa(a, tempo);
    }
    ambiente?.update?.(dt, tempo, schermata);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  const mouse = { x: 0, y: 0 };

  const api = {
    THREE, scene, camera,
    imposta(nuovaCfg){
      cfg = nuovaCfg;
      impostaLuci(); costruisciCampo();
      if (palla){ palla.removeFromParent(); scia.forEach(s => s.removeFromParent()); palla = null; scia = []; }
      for (const a of [attori.me, attori.cpu]) a?.racchetta?.userData.telaio.color.set(cfg.racchetta || '#e6e6e6');
      api.vai(schermata, { subito: true });
    },
    async personaggi({ me, cpu }){
      const jobs = [];
      if (me) jobs.push(creaAttore('me', me)); if (cpu) jobs.push(creaAttore('cpu', cpu));
      await Promise.all(jobs);
      if (schermata === 'partita') partitaPosizioni(); else vaiAttori(schermata, 0);
    },
    precarica(ids){ ids.forEach(caricaModello); },
    vai(nome, { subito = false } = {}){
      const cambio = nome !== schermata; schermata = nome;
      const d = subito ? 0 : (ridotto ? 180 : (cfg.durataCamera ?? 700));
      vaiCamera(poseCamera(nome), d, cfg.curva);
      if (nome === 'partita'){ partitaPosizioni(); }
      else { nascondiPalla(); for (const a of [attori.me, attori.cpu]) if (a) a.stato = 'idle'; vaiAttori(nome, cambio ? d : 0); }
    },
    anteprima(nome){
      const p = nome && cfg.anteprime?.[nome];
      vaiCamera(p || poseCamera(schermata), ridotto ? 0 : (cfg.durataAnteprima ?? 900), 'morbida');
    },
    stato(chi, st){ if (attori[chi]) attori[chi].stato = st; },
    mostra(chi, vis){ const a = attori[chi]; if (a){ a.forzaVis = vis; a.vis = vis; applicaVisibilita(a); } },
    colpo, servizio, nascondiPalla, aura,
    riposiziona(){ partitaPosizioni(); },
    ridotto(v){ ridotto = !!v; },
    mouse(x, y){ mouse.x = x; mouse.y = y; },
    dimensiona(w, h){ renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = 16/9; camera.updateProjectionMatrix(); },
    avvia(){ requestAnimationFrame(loop); },
  };
  return api;
}
