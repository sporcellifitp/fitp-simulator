// I · Studio · scena 3D per schermata. Lo studio è il colore CSS dietro un canvas trasparente; il personaggio sta fermo nello
// stesso punto (niente scivolate) e si muove la camera. Dischi chiari sotto i piedi che seguono i personaggi. In partita un
// campo vero: il fuori e i dintorni nel colore del tuo personaggio, il campo in un tono più scuro dello stesso colore.
import { C, studio, profondo, statoS, nomeDi } from './comune.js';

export const POS = { x: -0.56, z: 0 };
const CAM = { pos: [0, 1.2, 7.7], look: [0, 0.82, 0], fov: 22 };                       // menu approvato: personaggio a x ≈ 758
const CAM_ALTO = { pos: [0, 1.42, 7.7], look: [0, 1.04, 0], fov: 22 };                  // braccia alzate (saluto, esulta): personaggio più in basso
const CAM_PRONTI = { pos: [1.29, 1.25, 8.3], look: [1.29, 0.99, 0], fov: 22 };          // tu a x ≈ 340, avversario a ≈ 845, un po' più in basso
const CAM_INDUE = { pos: [1.1, 1.2, 9.6], look: [1.1, 0.74, 0], fov: 22 };              // due metà: 480 e 1440
const CAM_SPOGLIATOIO = { pos: [0.1, 1.2, 7.0], look: [0.1, 0.86, 0], fov: 22 };        // vetrina: più vicino
const CAM_CLASSIFICHE = { pos: [0.91, 1.2, 7.7], look: [0.91, 0.82, 0], fov: 22 };      // personaggio a x ≈ 430
export const CAM_PARTITA = { pos: [0, 6.2, 27], look: [0, 0.4, -2.5], fov: 23 };   // da regia TV: tutto il campo, avversario grande

// dischi più chiari sul pavimento sotto i personaggi visibili (il pavimento è il colore CSS dello studio dietro il canvas)
function dischi(THREE, ctx){
  const g = new THREE.CircleGeometry(0.82, 64);
  const lista = [0, 1].map(() => {
    const m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.28, depthWrite: false, toneMapped: false });
    const d = new THREE.Mesh(g, m); d.rotation.x = -Math.PI/2; d.position.y = 0.003; d.visible = false; ctx.scene.add(d); return d;
  });
  return {
    update(){
      const radice = ctx.scene.parent; if (!radice) return;
      const attori = radice.children.filter(o => o.isGroup && o !== ctx.scene && !o.children.some(c => c.isLight));
      const k = statoS()?.schermata === 'pronti' ? 0.72 : 1;
      lista.forEach((d, i) => { const a = attori[i]; d.visible = !!(a && a.visible); if (a){ d.position.set(a.position.x, 0.003, a.position.z); d.scale.setScalar(k); } });
    },
    dispose(){ g.dispose(); lista.forEach(d => d.material.dispose()); },
  };
}

export const BASE = {
  sfondo: null, ambiente: 'nessuno', luci: 'studio', esposizione: 1.0, materiale: 'vero', guarda: true, extra: dischi, macchia: 0.75,
  camera: CAM, parallasse: 0.1, deriva: { ampiezza: 0.04, velocita: 0.18 }, racchetta: C.nero,
};

// ---- partita: lo studio diventa un campo. Il fuori (senza luci, come lo sfondo) si fonde con lo studio infinito; un muro
// basso nel tono scuro dietro l'avversario dà l'orizzonte; un anello del suo colore lo fa vedere anche da lontano.
function arena(s, avv, nome){
  return (THREE, ctx) => {
    const roba = [];
    const fuori = ctx.scene.children.find(o => o.isMesh && o.geometry?.parameters?.width > 20);
    if (fuori){ const m = new THREE.MeshBasicMaterial({ color: s.c, toneMapped: false }); fuori.material.dispose?.(); fuori.material = m; roba.push(m); }
    const piano = (w, h, materiale, x, y, z, ry = 0) => {
      const g = new THREE.PlaneGeometry(w, h), p = new THREE.Mesh(g, materiale); p.position.set(x, y, z); p.rotation.y = ry; ctx.scene.add(p); roba.push(g, materiale); return p;
    };
    const tinta = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, side: THREE.DoubleSide });
    // muro di fondo nel tono scuro con il nome ripetuto tono su tono (come i cartelloni a bordo campo) e il filo bianco
    const H = 2.6, W = 64, tela = document.createElement('canvas'); tela.width = 4096; tela.height = 168;
    const g = tela.getContext('2d'); g.fillStyle = s.n; g.fillRect(0, 0, tela.width, tela.height);
    g.fillStyle = s.c; g.font = `900 120px ${"'Gabarito', 'Arial Black', sans-serif"}`; g.textBaseline = 'middle'; g.textAlign = 'center';
    const passo = 820; for (let x = passo/2 - 10; x < tela.width; x += passo) g.fillText(nome, x, 92);
    const tex = new THREE.CanvasTexture(tela); tex.colorSpace = THREE.SRGBColorSpace; roba.push(tex);
    piano(W, H, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, H/2, -19.5);
    piano(W, 0.14, tinta('#ffffff'), 0, H - 0.07, -19.46);
    // sponde basse ai lati, dello stesso tono, che chiudono il campo verso il fondo
    for (const lato of [-1, 1]){ piano(52, 1.1, tinta(s.n), lato*14.5, 0.55, 6.5, Math.PI/2); piano(52, 0.1, tinta('#ffffff'), lato*14.49, 1.05, 6.5, Math.PI/2); }
    // anello del colore dell'avversario sotto i suoi piedi (segue l'attore più lontano)
    const ga = new THREE.RingGeometry(0.62, 0.8, 48), ma = new THREE.MeshBasicMaterial({ color: avv.c, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false });
    const anello = new THREE.Mesh(ga, ma); anello.rotation.x = -Math.PI/2; anello.position.y = 0.01; ctx.scene.add(anello); roba.push(ga, ma);
    return {
      update(){
        const radice = ctx.scene.parent; if (!radice) return;
        const lontano = radice.children.filter(o => o.isGroup && o !== ctx.scene && !o.children.some(c => c.isLight) && o.visible && o.position.z < -3)[0];
        anello.visible = !!lontano; if (lontano) anello.position.set(lontano.position.x, 0.01, lontano.position.z);
      },
      dispose(){ roba.forEach(r => r.dispose?.()); },
    };
  };
}
const campi = new Map();
export function cfgPartita(io, avversario){
  const k = `${io}:${avversario}`;
  if (!campi.has(k)){
    const s = studio(io), a = studio(avversario);
    campi.set(k, {
      sfondo: s.c, ambiente: 'campo', luci: 'studio', esposizione: 1.0, materiale: 'vero', macchia: 0.85, racchetta: C.nero, palla: '#E2F24A',
      campo: { superficie: profondo(s.c), linee: '#FFFFFF', fuori: s.c, rete: '#121214', nastro: '#FFFFFF', pali: '#121214', margine: 40 },
      camera: CAM_PARTITA, extra: arena(s, a, nomeDi(io)), parallasse: 0, deriva: null,
    });
  }
  return campi.get(k);
}

const P1_VIA = { x: 0.95, z: 0, ry: 0.04, stato: 'pronto', vis: false };   // l'avversario aspetta nascosto al suo posto di Pronti
const p0 = (stato, ry = -0.12) => ({ x: POS.x, z: POS.z, ry, stato });
// Spogliatoio: il personaggio si gira secondo la categoria (completo di tre quarti, racchetta davanti, scarpe di fianco)
export const vetrina = cat => ({ completo: { stato: 'idle', ry: 0.3 }, racchetta: { stato: 'pronto', ry: 0.15 }, scarpe: { stato: 'idle', ry: 0.95 } }[cat] || { stato: 'idle', ry: 0.3 });

export const scena = {
  base: BASE,
  schermate: {
    avvio: { camera: CAM, p0: p0('palleggio'), p1: P1_VIA },
    collega: { camera: CAM_ALTO, p0: p0('saluto', 0.1), p1: P1_VIA },
    menu: { camera: CAM, p0: p0('eroe'), p1: P1_VIA },
    personaggio: { camera: CAM, p0: p0('eroe'), p1: P1_VIA },
    pronti: { camera: CAM_PRONTI, p0: p0('pronto', 0.22), p1: { ...P1_VIA, vis: true } },
    get indue(){ const S = statoS(); return { camera: CAM_INDUE, p0: p0('pronto', 0.17), p1: { x: 2.76, z: 0, ry: -0.17, stato: 'pronto', vis: S?.p2 === 'pronto' } }; },
    sfida: { camera: CAM_ALTO, p0: p0('saluto', 0.1), p1: P1_VIA },
    allenamento: { camera: CAM, p0: p0('pronto', 0.1), p1: P1_VIA },
    minigiochi: { camera: CAM, p0: p0('palleggio'), p1: P1_VIA },
    get spogliatoio(){ const v = vetrina(statoS()?.categoria); return { camera: CAM_SPOGLIATOIO, p0: p0(v.stato, v.ry), p1: P1_VIA }; },
    classifiche: { camera: CAM_CLASSIFICHE, p0: p0('idle', 0.25), p1: P1_VIA },
    opzioni: { camera: CAM, p0: p0('idle'), p1: P1_VIA },
    get partita(){
      const S = statoS();
      return { cfg: cfgPartita(S?.io, S?.avversario), camera: CAM_PARTITA, p0: { x: 0, z: 11, ry: Math.PI, stato: 'pronto' }, p1: { x: 0, z: -11, ry: 0, stato: 'pronto', vis: S?.modo !== 'lezione' } };
    },
    get fine(){   // torna lo studio con il colore di chi ha vinto: il vincitore esulta al posto del protagonista
      const u = statoS()?.ultima || {};
      if (u.modo === 'lezione') return { camera: CAM_ALTO, p0: p0(u.vinta ? 'esulta' : 'idle'), p1: P1_VIA };
      if (u.vinta !== false) return { camera: CAM_ALTO, p0: p0('esulta'), p1: P1_VIA };
      return { camera: CAM_ALTO, p0: { ...p0('idle'), vis: false }, p1: { x: POS.x, z: POS.z, ry: -0.12, stato: 'esulta', vis: true } };
    },
  },
};
