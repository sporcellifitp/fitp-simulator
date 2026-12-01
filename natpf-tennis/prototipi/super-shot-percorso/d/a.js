// PROVVISORIO per provare il motore: la direzione A delle dieci, con i modelli di base. Da sostituire.
import A from '../../super-shot-identita/d/a.js';
export default { ...A, menu: undefined, schermate: {}, colori: { palla: '#dff24a', aura: '#C8F031', anello: '#ffffff', anelloOk: '#C8F031' },
  scena: { base: A.scena, schermate: {
    menu: { camera: A.scena.camera, p0: { x: 1.2, z: 9.4, ry: -0.3, stato: 'eroe' } },
    partita: { camera: { pos: [0, 4.6, 20.5], look: [0, 0.4, -1.5], fov: 44 }, p0: { x: 0, z: 11, ry: Math.PI, stato: 'pronto' }, p1: { x: 0, z: -11, ry: 0, stato: 'pronto' } },
  } } };
