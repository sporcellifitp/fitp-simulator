// A · Diretta · scene per schermata. Fuori dal campo: lo studio chiaro del menu (campo grigio-azzurro che sfuma nel
// fondo, il personaggio grande a destra). In campo (pronti, partita, pausa, fine): un campo blu da diretta con i
// tabelloni blu notte, nebbia solo molto lontano, così l'avversario a 30 m si vede bene.

// studio: la configurazione approvata del menu
export const studio = {
  sfondo: null, ambiente: 'campo', luci: 'studio', esposizione: 1.05, materiale: 'vero',
  campo: { superficie: '#C3CEDD', fuori: '#D5DCE6', linee: '#FFFFFF', rete: '#1A2033', nastro: '#F4F6F8', margine: 16 },
  nebbia: { colore: '#E8ECF2', vicino: 9, lontano: 32 },
  camera: { pos: [0, 1.0, 14.5], look: [0, 1.0, 9.4], fov: 30 },
  parallasse: 0.18, deriva: { ampiezza: 0.08, velocita: 0.18 }, racchetta: '#0E1A3A',
};

// tabellone di fondo campo (blu notte con il filo bianco) e sedia dell'arbitro: poche scatole
function tabelloni(THREE, { scene }){
  const g = new THREE.Group();
  const notte = new THREE.MeshStandardMaterial({ color: '#0E1A3A', roughness: 0.75 });
  const bianco = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.6 });
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  box(24, 1.0, 0.25, notte, 0, 0.5, -18.6);            // fondo
  box(24, 0.07, 0.27, bianco, 0, 1.0, -18.6);
  // sedia dell'arbitro accanto alla rete: due gambe, pedana, seduta, schienale
  for (const z of [-0.35, 0.35]) box(0.08, 1.9, 0.08, notte, -6.9, 0.95, z);
  box(0.8, 0.08, 0.9, notte, -6.9, 1.2, 0);
  box(0.8, 0.14, 0.8, bianco, -6.9, 1.95, 0);
  box(0.08, 0.7, 0.8, notte, -7.27, 2.35, 0);
  scene.add(g);
  return { dispose(){ g.traverse(o => o.geometry?.dispose()); } };
}

export const arena = {
  sfondo: null, ambiente: 'campo', luci: 'studio', esposizione: 1.0, materiale: 'vero',
  campo: { superficie: '#2B5EC4', fuori: '#AFBED6', linee: '#FFFFFF', rete: '#0E1A3A', nastro: '#FFFFFF', pali: '#0E1A3A', margine: 80 },
  nebbia: { colore: '#E6EBF2', vicino: 42, lontano: 100 },
  extra: tabelloni, palla: '#E2F43F', racchetta: '#0E1A3A', macchia: 0.9,
  camera: { pos: [0, 5.0, 19.5], look: [0, 0, -1], fov: 40 },
  parallasse: 0, deriva: null,
};

export const CAMERA_PARTITA = { pos: [0, 5.0, 19.5], look: [0, 0, -1], fov: 40 };

// S più recente (le schermate lo passano): serve a scegliere la scena di fine partita e della lezione
let ultimoS = null;
export const ricorda = S => { ultimoS = S; };

const PI = Math.PI;
const LARGA = { pos: [0, 1.08, 15.7], look: [0, 1.08, 9.4], fov: 30 };   // saluto e palleggio: braccio e palla restano sotto il logo
export const schermate = {
  avvio: { camera: { pos: [0.3, 1.25, 15.6], look: [0.3, 1.05, 9.0], fov: 30 }, p0: { x: 2.05, z: 9.2, ry: -0.35, stato: 'palleggio' } },
  collega: { camera: LARGA, p0: { x: 1.75, z: 9.4, ry: -0.4, stato: 'saluto' } },
  menu: { camera: studio.camera, p0: { x: 1.2, z: 9.4, ry: -0.3, stato: 'eroe' } },
  personaggio: { camera: studio.camera, p0: { x: 1.42, z: 9.4, ry: -0.28, stato: 'eroe' } },
  indue: { camera: LARGA, p0: { x: 2.0, z: 9.4, ry: -0.4, stato: 'saluto' } },
  sfida: { camera: LARGA, p0: { x: 1.8, z: 9.4, ry: -0.35, stato: 'palleggio' } },
  allenamento: { camera: studio.camera, p0: { x: 1.85, z: 9.2, ry: -0.55, stato: 'pronto' } },
  minigiochi: { camera: LARGA, p0: { x: 2.0, z: 9.4, ry: -0.35, stato: 'palleggio' } },
  spogliatoio: { camera: { pos: [0, 1.12, 15.2], look: [0, 1.12, 9.6], fov: 30 }, p0: { x: 1.05, z: 9.6, ry: -0.2, stato: 'eroe' } },
  classifiche: { camera: studio.camera, p0: { x: 1.75, z: 9.2, ry: -0.4, stato: 'idle' } },
  opzioni: { camera: studio.camera, p0: { x: 1.75, z: 9.2, ry: -0.4, stato: 'idle' } },
  // in campo
  pronti: { cfg: arena, camera: { pos: [-1.15, 1.15, 13.6], look: [-1.15, 0.95, 6.0], fov: 30 }, durata: 900,
    p0: { x: -0.05, z: 6.1, ry: 0.12, stato: 'eroe' }, p1: { x: 1.55, z: 5.9, ry: -0.12, stato: 'idle' } },
  get partita(){
    const lez = ultimoS?.partita?.modo === 'lezione' || ultimoS?.modo === 'lezione';
    return { cfg: arena, camera: CAMERA_PARTITA, durata: 900, p0: { x: 0, z: 11, ry: PI, stato: 'pronto' }, p1: { x: 0, z: -11, ry: 0, stato: 'pronto', vis: !lez } };
  },
  get fine(){
    const u = ultimoS?.ultima || {};
    const cam = { pos: [-1.0, 1.2, 15.6], look: [-1.0, 1.0, 8.6], fov: 30 };
    if (u.modo === 'lezione') return { cfg: arena, camera: cam, p0: { x: 1.05, z: 8.8, ry: -0.3, stato: u.vinta ? 'esulta' : 'idle' }, p1: { x: 0, z: -11, vis: false } };
    // chi vince festeggia: davanti il tuo personaggio, di là dalla rete l'avversario
    return { cfg: arena, camera: cam, p0: { x: 1.05, z: 8.8, ry: -0.3, stato: u.vinta ? 'esulta' : 'idle' }, p1: { x: 2.5, z: -3.2, ry: -0.1, stato: u.vinta ? 'idle' : 'esulta' } };
  },
};
