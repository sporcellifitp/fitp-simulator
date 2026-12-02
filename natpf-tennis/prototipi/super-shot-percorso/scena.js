// Super Shot · percorso completo (A, J, I) · scena 3D comune, derivata da quella delle dieci direzioni, con in più colpo,
// palla, anello del tempismo, aura e colori della racchetta per la partita giocabile. (Three.js r160 dal CDN.)
// Personaggi veri del gioco (GLB senza animazioni: la posa si fa qui puntando le ossa), campo opzionale, ambienti semplici
// e leggeri (devono reggere anche su una TV). Ogni direzione passa la sua configurazione con `imposta(cfg)`:
//   sfondo        colore della scena, oppure null per un canvas trasparente sopra il fondo disegnato in CSS
//   luci          'giorno' | 'sole' | 'studio' | 'sera' | funzione (THREE, gruppo) → luci proprie
//   ambiente      'campo' | 'studio' | 'nessuno'   (+ cfg.campo per colori di campo, fuori, linee, rete)
//   extra         funzione (THREE, ctx) → { update(dt, t), dispose() } per oggetti propri della direzione
//   materiale     'vero' | 'toon' | { sagoma: '#colore' }
//   attori        [{ id, x, z, ry, stato, scala }]   stati: idle, pronto, eroe, palleggio, esulta, saluto
//   mossa(i, m)   coreografia di fine partita { giro, at(u), posa(u) } (d/s/mosse.js), sopra lo stato
//   camera        { pos:[x,y,z], look:[x,y,z], fov }, deriva { ampiezza, velocita }, parallasse (numero)
//   racchetta, palla, ombre (true = ombre vere dal sole, altrimenti macchia morbida sotto i piedi)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const LUNGO = 23.77, LARGO = 10.97, SINGOLO = 8.23, SERVIZIO = 6.40;
const ALTEZZA = 1.78;

function testoCampo({ superficie, linee, grana = 0 }){
  const W = 548, H = 1188, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = superficie; g.fillRect(0, 0, W, H);
  if (grana){   // terra battuta o cemento: un po' di grana per non sembrare plastica
    const n = 9000*grana; for (let i = 0; i < n; i++){ g.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'; g.fillRect(Math.random()*W, Math.random()*H, 2, 2); }
  }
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
function testoRete(colore, nastro = '#f4f4f0'){
  const c = document.createElement('canvas'); c.width = 512; c.height = 48; const g = c.getContext('2d');
  g.strokeStyle = colore; g.lineWidth = 1.2;
  for (let x = 0; x <= 512; x += 6){ g.beginPath(); g.moveTo(x, 6); g.lineTo(x, 48); g.stroke(); }
  for (let y = 6; y <= 48; y += 6){ g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = nastro; g.fillRect(0, 0, 512, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function macchia(forza = 0.5){
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, `rgba(0,0,0,${forza})`); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
function racchetta(colore){
  const g = new THREE.Group();
  const telaio = new THREE.MeshStandardMaterial({ color: colore, roughness: 0.35, metalness: 0.15 });
  const manico = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.2, 10), new THREE.MeshStandardMaterial({ color: '#1b1b1f', roughness: 0.8 }));
  manico.position.y = 0.06; g.add(manico);
  const gola = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8), telaio); gola.position.y = 0.21; g.add(gola);
  const testa = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.011, 8, 32), telaio); testa.scale.set(0.82, 1, 1); testa.position.y = 0.38; g.add(testa);
  const corde = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.28, side: THREE.DoubleSide }));
  corde.scale.set(0.82, 1, 1); corde.position.y = 0.38; g.add(corde);
  const centro = new THREE.Object3D(); centro.position.y = 0.38; g.add(centro);
  g.userData = { telaio, centro };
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

// Modelli: in locale i .glb della cartella dei prototipi del 29/11; nella pagina pubblicata (che non serve i .glb) copie
// in base64 in `media/<id>.glb.txt`, segnalate da `media/formato.txt` = «txt».
const loader = new GLTFLoader();
const modelli = new Map();
let fonte = null;
const fonteModelli = () => (fonte ??= fetch('media/formato.txt').then(r => (r.ok ? r.text() : '')).then(t => (t.trim() === 'txt' ? 'txt' : 'glb')).catch(() => 'glb'));
function caricaModello(id){
  if (!modelli.has(id)) modelli.set(id, fonteModelli().then(async f => {
    if (f === 'glb') return (await loader.loadAsync(`../super-shot-ui/media/${id}.glb`)).scene;
    const testo = await (await fetch(`media/${id}.glb.txt`)).text();
    const bin = Uint8Array.from(atob(testo.trim()), c => c.charCodeAt(0));
    return (await loader.parseAsync(bin.buffer, '')).scene;
  }));
  return modelli.get(id);
}
export const PERSONAGGI = ['aura', 'bicolore', 'blu', 'codini', 'fulmine', 'gamer', 'lavanda', 'perline', 'ricciolo', 'skater', 'treccine'];

export function creaScena(canvas){
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 16/9, 0.1, 500);
  const look = new THREE.Vector3(0, 1.1, 0);
  const base = { pos: new THREE.Vector3(0, 1.5, 9), look: new THREE.Vector3(0, 1.1, 0), fov: 34 };
  const gruppoLuci = new THREE.Group(), gruppoAmbiente = new THREE.Group(); scene.add(gruppoLuci, gruppoAmbiente);
  const macchiaTex = macchia(0.5);
  let cfg = {}, extra = null, sole = null, ridotto = false, attivo = false, generazione = 0;
  const attori = new Map();   // chiave → attore
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  let tempo = 0, ultimo = performance.now(), tween = null;
  const effetti = [];   // funzioni (dt) → true per finire
  let palla = null, ombraPalla = null, anello = null;
  const gradiToon = (() => { const d = new Uint8Array([60, 150, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();

  function luci(){
    gruppoLuci.clear(); sole = null;
    const p = cfg.luci || 'giorno';
    if (typeof p === 'function'){ p(THREE, gruppoLuci); return; }
    const L = {
      giorno: () => { gruppoLuci.add(new THREE.HemisphereLight('#ffffff', '#b9ad98', 1.2)); const k = new THREE.DirectionalLight('#fff4e2', 1.7); k.position.set(-5, 12, 9); gruppoLuci.add(k); return k; },
      sole: () => { gruppoLuci.add(new THREE.HemisphereLight('#dff0ff', '#c7a27a', 1.0)); const k = new THREE.DirectionalLight('#fff1d6', 2.6); k.position.set(-7, 14, 6); gruppoLuci.add(k); return k; },
      studio: () => { gruppoLuci.add(new THREE.HemisphereLight('#ffffff', '#8c8c99', 1.35)); const k = new THREE.DirectionalLight('#ffffff', 1.5); k.position.set(-4, 8, 10); gruppoLuci.add(k); const r = new THREE.DirectionalLight('#ffffff', 0.9); r.position.set(6, 5, -6); gruppoLuci.add(r); return k; },
      sera: () => { gruppoLuci.add(new THREE.HemisphereLight('#ffd9b0', '#2a2030', 0.7)); const k = new THREE.DirectionalLight('#ffc98a', 2.0); k.position.set(-9, 9, 6); gruppoLuci.add(k); return k; },
    };
    sole = (L[p] || L.giorno)();
    if (cfg.ombre && sole){
      renderer.shadowMap.enabled = true; sole.castShadow = true;
      sole.shadow.mapSize.set(1024, 1024); const s = sole.shadow.camera; s.left = -6; s.right = 6; s.top = 6; s.bottom = -6; s.near = 1; s.far = 40;
      sole.shadow.bias = -0.0005; sole.shadow.radius = 3;
    } else renderer.shadowMap.enabled = false;
  }

  function ambiente(){
    gruppoAmbiente.clear();
    scene.background = cfg.sfondo ? new THREE.Color(cfg.sfondo) : null;
    scene.fog = cfg.nebbia ? new THREE.Fog(cfg.nebbia.colore, cfg.nebbia.vicino, cfg.nebbia.lontano) : null;
    const tipo = cfg.ambiente || 'nessuno';
    if (tipo === 'campo'){
      const c = { superficie: '#2f6fb8', linee: '#ffffff', fuori: '#285f9e', rete: '#20232b', pali: '#1a1c22', ...(cfg.campo || {}) };
      const fuori = new THREE.Mesh(new THREE.PlaneGeometry(LARGO + (c.margine ?? 14), LUNGO + (c.margine ?? 14)*1.3), new THREE.MeshStandardMaterial({ color: c.fuori, roughness: 0.9 }));
      fuori.rotation.x = -Math.PI/2; fuori.position.y = -0.003; fuori.receiveShadow = true; gruppoAmbiente.add(fuori);
      const piano = new THREE.Mesh(new THREE.PlaneGeometry(LARGO, LUNGO), new THREE.MeshStandardMaterial({ map: testoCampo(c), roughness: 0.9 }));
      piano.rotation.x = -Math.PI/2; piano.receiveShadow = true; gruppoAmbiente.add(piano);
      if (c.rete !== false){
        const rete = new THREE.Mesh(new THREE.PlaneGeometry(LARGO + 0.9, 1.0), new THREE.MeshBasicMaterial({ map: testoRete(c.rete, c.nastro), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
        rete.position.set(0, 0.5, c.zRete ?? 0); gruppoAmbiente.add(rete);
        const pali = new THREE.MeshStandardMaterial({ color: c.pali, roughness: 0.5, metalness: 0.3 });
        for (const x of [-(LARGO/2 + 0.45), LARGO/2 + 0.45]){ const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.07, 10), pali); p.position.set(x, 0.535, c.zRete ?? 0); gruppoAmbiente.add(p); }
      }
    } else if (tipo === 'studio'){
      // fondale infinito: pavimento e cielo dello stesso colore, solo la macchia sotto i piedi a dare il suolo
      const col = cfg.studio?.pavimento || cfg.sfondo || '#dddddd';
      const pav = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshBasicMaterial({ color: col }));
      pav.rotation.x = -Math.PI/2; gruppoAmbiente.add(pav);
    }
    extra?.dispose?.(); extra = null;
    if (cfg.extra){ try { extra = cfg.extra(THREE, { scene: gruppoAmbiente, camera, renderer, LUNGO, LARGO, testoCampo, testoRete }) || null; } catch (e) { console.error('extra', e); } }
  }

  function materiale(m){
    const tipo = cfg.materiale || 'vero';
    if (tipo === 'vero') return m.clone();
    if (tipo === 'toon') return new THREE.MeshToonMaterial({ map: m.map || null, color: m.map ? 0xffffff : m.color, gradientMap: gradiToon });
    if (tipo.sagoma) return new THREE.MeshBasicMaterial({ color: tipo.sagoma });
    return m.clone();
  }

  async function creaAttore(chiave, d, gen){
    const a = { chiave, id: d.id, radice: new THREE.Group(), ossa: {}, riposo: new Map(), stato: d.stato || 'idle', fase: Math.random()*6,
      pos: new THREE.Vector3(d.x || 0, 0, d.z || 0), ry: d.ry || 0, scala: d.scala || 1, swing: 0 };
    let modello;
    try { modello = (await caricaModello(d.id)).clone(true); } catch (e) { console.error('modello', d.id, e); return null; }
    if (gen !== generazione) return null;
    const ossa = {}; modello.traverse(o => { if (o.isBone) ossa[o.name] = o; });
    modello.traverse(o => {
      if (o.isSkinnedMesh){
        o.skeleton = new THREE.Skeleton(o.skeleton.bones.map(b => ossa[b.name] || b), o.skeleton.boneInverses);
        o.bind(o.skeleton, o.bindMatrix); o.frustumCulled = false;
        o.material = Array.isArray(o.material) ? o.material.map(materiale) : materiale(o.material);
        o.castShadow = !!cfg.ombre;
      }
    });
    modello.updateMatrixWorld(true);
    const wy = n => { const b = ossa[n]; if (!b) return null; const v = new THREE.Vector3(); b.getWorldPosition(v); return v.y; };
    const cima = wy('head_end'), piedi = Math.min(...['LeftToeBase', 'RightToeBase', 'LeftFoot', 'RightFoot'].map(wy).filter(v => v !== null));
    let h = cima !== null && Number.isFinite(piedi) ? cima - piedi : 0, fondo = Number.isFinite(piedi) ? piedi : 0;
    if (!(h > 0)){ const box = new THREE.Box3().setFromObject(modello); h = box.max.y - box.min.y || 1; fondo = box.min.y; }
    const s = ALTEZZA/h; modello.scale.multiplyScalar(s); modello.position.y = -fondo*s + 0.02; a.base = modello.position.y;
    a.radice.add(modello); a.modello = modello; a.ossa = ossa;
    for (const b of Object.values(ossa)) a.riposo.set(b, b.quaternion.clone());
    if (!cfg.ombre && cfg.macchia !== false){
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: macchiaTex, transparent: true, depthWrite: false, opacity: cfg.macchia ?? 1 }));
      sh.rotation.x = -Math.PI/2; sh.position.y = 0.012; a.radice.add(sh);
    }
    if (ossa.RightHand && cfg.racchetta !== false){
      const r = racchetta(cfg.racchetta || '#e9e9e9'); a.racchetta = r;
      ossa.RightHand.add(r); ossa.RightHand.updateWorldMatrix(true, false);
      const ws = new THREE.Vector3(); ossa.RightHand.getWorldScale(ws); r.scale.setScalar(1/(ws.x || 1)); r.position.set(0, 0.06/(ws.x || 1), 0);
      r.traverse(o => { if (o.isMesh) o.castShadow = !!cfg.ombre; });
    }
    if (a.stato === 'palleggio'){
      a.palla = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshStandardMaterial({ color: cfg.palla || '#dff24a', roughness: 0.6 }));
      a.palla.castShadow = !!cfg.ombre; scene.add(a.palla);
    }
    a.radice.scale.setScalar(a.scala);
    return a;
  }

  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const _p = new THREE.Vector3();
  function posa(a, t){
    if (!a.modello) return;
    const O = a.ossa; for (const [b, q] of a.riposo) b.quaternion.copy(q);
    // mossa di fine partita: tutto il personaggio si sposta (destra/avanti per chi guarda, su, giro) come in NATPF,
    // e la posa di braccia, busto, testa e gambe viene dalla mossa
    let M = null, MP = null;
    if (a.mossa){
      const u = ridotto ? 0.2 : (((t - (a.mossaT0 || 0))/(a.mossa.giro || 2.05)) % 1 + 1) % 1;
      M = a.mossa.at(u); MP = a.mossa.posa(u);
      const c = Math.cos(a.ry), s2 = Math.sin(a.ry), r = M.right || 0, f = M.fwd || 0;
      a.radice.position.x += r*c + f*s2; a.radice.position.z += -r*s2 + f*c;
      a.radice.rotation.y = a.ry + (M.yaw || 0);
    }
    a.radice.updateWorldMatrix(true, true);
    const rq = a.radice.quaternion;
    const loc = (x, y, z) => V(x, y, z).applyQuaternion(rq);
    const respiro = Math.sin(t*2.1 + a.fase);
    let la = [0.28, -1, 0.06], lf = [0.12, -1, 0.42], ra = [-0.32, -1, 0.18], rf = [-0.06, -0.55, 1];
    const st = ridotto && a.stato === 'esulta' ? 'idle' : a.stato;
    if (st === 'pronto'){ la = [0.45, -0.8, 0.5]; lf = [-0.3, -0.2, 1]; ra = [-0.45, -0.8, 0.4]; rf = [0.1, -0.3, 1]; }
    if (st === 'eroe'){ la = [0.35, -1, -0.05]; lf = [0.25, -0.5, 0.6]; ra = [-0.8, -0.25, 0.2]; rf = [0.05, 1, 0.15]; }   // racchetta sulla spalla, mano sul fianco
    if (st === 'saluto'){ const k = Math.sin(t*5 + a.fase)*0.25; ra = [-0.6, 0.75, 0.15]; rf = [-0.2 + k, 1, 0.2]; }
    if (st === 'esulta'){ const k = Math.sin(t*7 + a.fase)*0.15; la = [0.5, 1, 0.1 + k]; lf = [0.2, 1, 0]; ra = [-0.5, 1, 0.1 - k]; rf = [-0.2, 1, 0.1]; }
    if (st === 'palleggio'){ ra = [-0.3, -0.75, 0.6]; rf = [0.45, 0.05, 0.9]; la = [0.3, -1, 0.15]; lf = [0.15, -0.6, 0.6]; }
    if (MP){ ({ la, lf, ra, rf } = { la, lf, ra, rf, ...MP }); }
    if (a.swing > 0){
      // colpo: il braccio della racchetta passa da dietro a davanti; rovescio = dal lato opposto
      const p = 1 - a.swing, ang = -1.2 + p*3.6, sx = a.swingDir < 0 ? -1 : 1;
      ra = [-Math.cos(ang)*0.9*sx, -0.15 + Math.sin(p*Math.PI)*0.25, Math.sin(ang)*0.9];
      rf = [-Math.cos(ang + 0.4)*sx, 0.05, Math.sin(ang + 0.4)];
      if (sx < 0){ la = [0.2, -0.6, 0.5]; lf = [-0.2, -0.2, 1]; }
    }
    if (O.Spine02){ O.Spine02.rotateX(respiro*0.015 + (st === 'pronto' ? 0.18 : 0)); }
    if (O.LeftArm && O.LeftForeArm){ punta(O.LeftArm, O.LeftForeArm, loc(...la)); punta(O.LeftForeArm, O.LeftHand, loc(...lf)); }
    if (O.RightArm && O.RightForeArm){ punta(O.RightArm, O.RightForeArm, loc(...ra)); punta(O.RightForeArm, O.RightHand, loc(...rf)); }
    if (MP){
      if (O.Spine02 && MP.busto) O.Spine02.rotateX(MP.busto);
      if (O.Head){ if (MP.testa?.pitch) O.Head.rotateX(MP.testa.pitch); if (MP.testa?.roll) O.Head.rotateZ(MP.testa.roll); if (MP.testa?.yaw) O.Head.rotateY(MP.testa.yaw); }
      // piedi che si staccano da terra: coscia avanti e ginocchio piegato (l'alzata in metri della mossa)
      const gamba = (su, giu, h, indietro = 0) => { if (!O[su] || !O[giu] || !(h > 0.002 || indietro)) return; const k = Math.min(1.2, h*7); O[su].rotateX(-k + indietro); O[giu].rotateX(2*k + Math.abs(indietro)*1.4); };
      gamba('RightUpLeg', 'RightLeg', M.footL || 0, MP.calcioD || 0); gamba('LeftUpLeg', 'LeftLeg', M.footR || 0, MP.calcioS || 0);
    }
    if (O.Head && cfg.guarda){ O.Head.rotateY(mouse.sx*0.25); O.Head.rotateX(-mouse.sy*0.12); }
    const salto = M ? (M.up || 0) + (MP?.molla || 0) : st === 'pronto' ? Math.abs(Math.sin(t*4.4 + a.fase))*0.05 : st === 'esulta' ? Math.abs(Math.sin(t*7 + a.fase))*0.22 : respiro*0.006;
    a.modello.position.y = a.base + salto;
    if (st === 'palleggio' && !a.palla && a.racchetta){ a.palla = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshStandardMaterial({ color: cfg.palla || '#dff24a', roughness: 0.6 })); scene.add(a.palla); }
    if (a.palla) a.palla.visible = st === 'palleggio' && a.radice.visible;
    if (a.palla && a.racchetta){
      a.racchetta.userData.centro.getWorldPosition(_p);
      const k = ridotto ? 0.3 : Math.abs(Math.sin(t*3.2 + a.fase));
      a.palla.position.set(_p.x, _p.y + 0.08 + k*0.7*a.scala, _p.z);
    }
  }

  function loop(){
    if (!attivo) return;
    const ora = performance.now(), dt = Math.min(0.05, (ora - ultimo)/1000); ultimo = ora; tempo += dt;
    mouse.sx += (mouse.x - mouse.sx)*Math.min(1, dt*4); mouse.sy += (mouse.y - mouse.sy)*Math.min(1, dt*4);
    if (tween){
      const k = Math.min(1, (ora - tween.t0)/tween.durata), e = k < 0.5 ? 4*k*k*k : 1 - Math.pow(-2*k + 2, 3)/2;
      base.pos.lerpVectors(tween.da.pos, tween.a.pos, e); base.look.lerpVectors(tween.da.look, tween.a.look, e); base.fov = tween.da.fov + (tween.a.fov - tween.da.fov)*e;
      if (k >= 1) tween = null;
    }
    const der = cfg.deriva && !ridotto ? cfg.deriva : null;
    camera.position.copy(base.pos);
    if (der){ camera.position.x += Math.sin(tempo*(der.velocita || 0.15))*(der.ampiezza || 0.3); camera.position.y += Math.sin(tempo*(der.velocita || 0.15)*0.7)*(der.ampiezza || 0.3)*0.25; }
    const par = !ridotto ? (cfg.parallasse || 0) : 0;
    camera.position.x += mouse.sx*par; camera.position.y += mouse.sy*par*0.4;
    look.copy(base.look); camera.fov = base.fov; camera.updateProjectionMatrix(); camera.lookAt(look);
    for (const a of attori.values()){ if (a.muovi && a.muovi()) a.muovi = null; if (a.swing > 0) a.swing = Math.max(0, a.swing - dt*3); a.radice.position.copy(a.pos); a.radice.rotation.y = a.ry; posa(a, tempo); }
    for (let i = effetti.length - 1; i >= 0; i--){ try { if (effetti[i](dt)) effetti.splice(i, 1); } catch (e) { effetti.splice(i, 1); } }
    extra?.update?.(dt, tempo);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  const api = {
    THREE, scene, camera, renderer,
    async imposta(nuova){
      const gen = ++generazione;
      cfg = nuova || {};
      for (const a of attori.values()){ a.radice.removeFromParent(); a.palla?.removeFromParent(); }
      palla?.removeFromParent(); ombraPalla?.removeFromParent(); anello?.removeFromParent(); palla = ombraPalla = anello = null; effetti.length = 0;
      attori.clear();
      renderer.toneMappingExposure = cfg.esposizione ?? 1.0;
      luci(); ambiente();
      const c = cfg.camera || {};
      base.pos.set(...(c.pos || [0, 1.5, 9])); base.look.set(...(c.look || [0, 1.1, 0])); base.fov = c.fov || 34; tween = null;
      const lista = cfg.attori || [];
      const fatti = await Promise.all(lista.map((d, i) => creaAttore(`p${i}`, d, gen)));
      if (gen !== generazione) return;
      fatti.forEach(a => { if (a){ attori.set(a.chiave, a); scene.add(a.radice); } });
    },
    camera(p, durata = 900){
      const a = { pos: V(...p.pos), look: V(...p.look), fov: p.fov ?? base.fov };
      if (durata <= 0 || ridotto){ base.pos.copy(a.pos); base.look.copy(a.look); base.fov = a.fov; tween = null; return; }
      tween = { da: { pos: base.pos.clone(), look: base.look.clone(), fov: base.fov }, a, t0: performance.now(), durata };
    },
    stato(i, st){ const a = attori.get(`p${i}`); if (a) a.stato = st; },
    // mossa di fine partita (d/s/mosse.js: le coreografie di NATPF Simulator); null la toglie
    mossa(i, m){ const a = attori.get(`p${i}`); if (a){ a.mossa = m || null; a.mossaT0 = tempo; } },
    // sposta l'attore i verso (x, z) in `durata` ms, girandolo verso ry se dato
    sposta(i, x, z, durata = 700, ry){
      const a = attori.get(`p${i}`); if (!a) return;
      const da = { x: a.pos.x, z: a.pos.z, ry: a.ry }, t0 = performance.now(), d = ridotto ? 0 : durata;
      a.muovi = () => { const k = d ? Math.min(1, (performance.now() - t0)/d) : 1, e = k < 0.5 ? 2*k*k : 1 - Math.pow(-2*k + 2, 2)/2;
        a.pos.x = da.x + (x - da.x)*e; a.pos.z = da.z + (z - da.z)*e; if (ry !== undefined) a.ry = da.ry + (ry - da.ry)*e; return k >= 1; };
    },
    // cambia il personaggio dell'attore i (stessa posizione, stato e scala)
    async cambia(i, id){
      const vecchio = attori.get(`p${i}`); if (!vecchio || vecchio.id === id) return;
      const gen = generazione;
      const nuovo = await creaAttore(`p${i}`, { id, x: vecchio.pos.x, z: vecchio.pos.z, ry: vecchio.ry, stato: vecchio.stato, scala: vecchio.scala }, gen);
      if (!nuovo || gen !== generazione) return;
      const ora = attori.get(`p${i}`); ora?.radice.removeFromParent(); ora?.palla?.removeFromParent();
      attori.set(`p${i}`, nuovo); scene.add(nuovo.radice);
    },
    // partita: colpo, palla con la sua ombra, anello del tempismo a terra, lampo e aura
    swing(i, dir = 1){ const a = attori.get(`p${i}`); if (a){ a.swing = 1; a.swingDir = dir; } },
    attore(i){ const a = attori.get(`p${i}`); return a ? { x: a.pos.x, z: a.pos.z, ry: a.ry, id: a.id } : null; },
    metti(i, x, z, ry){ const a = attori.get(`p${i}`); if (!a) return; a.muovi = null; a.pos.x = x; a.pos.z = z; if (ry !== undefined) a.ry = ry; },
    mostra(i, vis){ const a = attori.get(`p${i}`); if (a) a.radice.visible = !!vis; },
    racchettaColore(i, colore){ const a = attori.get(`p${i}`); a?.racchetta?.userData.telaio.color.set(colore); },
    palla(x, y, z, vis = true, colore){
      if (!palla){
        palla = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), new THREE.MeshStandardMaterial({ color: cfg.palla || '#dff24a', roughness: 0.55, emissive: new THREE.Color(cfg.palla || '#dff24a'), emissiveIntensity: 0.25 }));
        palla.castShadow = true; scene.add(palla);
        ombraPalla = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: macchiaTex, transparent: true, depthWrite: false }));
        ombraPalla.rotation.x = -Math.PI/2; scene.add(ombraPalla);
      }
      if (colore) palla.material.color.set(colore), palla.material.emissive.set(colore);
      palla.visible = ombraPalla.visible = vis; palla.position.set(x, y, z); ombraPalla.position.set(x, 0.015, z);
      const k = Math.max(0.35, 1 - y/4); ombraPalla.scale.setScalar(k); ombraPalla.material.opacity = k;
    },
    anello(x, z, k, vis = true, colore = '#ffffff'){
      if (!anello){ anello = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 40), new THREE.MeshBasicMaterial({ color: colore, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })); anello.rotation.x = -Math.PI/2; scene.add(anello); }
      anello.visible = vis; if (!vis) return;
      anello.material.color.set(colore); anello.position.set(x, 0.02, z); anello.scale.setScalar(Math.max(0.6, k));
    },
    lampo(x, y, z, colore = '#ffffff', scala = 1){
      const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
      const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, colore); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); sp.position.set(x, y, z); scene.add(sp);
      let t = 0; effetti.push(dt => { t += dt/0.4; sp.scale.setScalar((0.4 + t*2.2)*scala); sp.material.opacity = Math.max(0, 1 - t); if (t >= 1){ sp.removeFromParent(); return true; } return false; });
    },
    aura(i, colore = '#ff7a1f'){
      const a = attori.get(`p${i}`); if (!a || ridotto) return;
      const m = new THREE.MeshBasicMaterial({ color: colore, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.78, 48), m); ring.rotation.x = -Math.PI/2; ring.position.set(a.pos.x, 0.03, a.pos.z); scene.add(ring);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.6, 32, 1, true), new THREE.MeshBasicMaterial({ color: colore, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
      col.position.set(a.pos.x, 1.3, a.pos.z); scene.add(col);
      let t = 0; effetti.push(dt => { t += dt/1.2; ring.scale.setScalar(1 + t*3); m.opacity = 0.85*(1 - t); col.material.opacity = 0.25*(1 - t); col.scale.set(1 + t, 1, 1 + t); if (t >= 1){ ring.removeFromParent(); col.removeFromParent(); return true; } return false; });
    },
    nascondiPartita(){ if (palla){ palla.visible = false; ombraPalla.visible = false; } if (anello) anello.visible = false; },
    // punto del mondo → coordinate della TV (1920 × 1080)
    proietta(x, y, z){ camera.updateMatrixWorld(); const v = V(x, y, z).project(camera); return { x: (v.x + 1)/2*1920, y: (1 - v.y)/2*1080 }; },
    mouse(x, y){ mouse.x = x; mouse.y = y; },
    ridotto(v){ ridotto = !!v; },
    precarica(ids){ ids.forEach(caricaModello); },
    dimensiona(w, h){ renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = w/h; camera.updateProjectionMatrix(); },
    avvia(){ if (!attivo){ attivo = true; ultimo = performance.now(); requestAnimationFrame(loop); } },
    ferma(){ attivo = false; },
    get pronto(){ return attori.size > 0; },
  };
  return api;
}
