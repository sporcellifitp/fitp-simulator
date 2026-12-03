// B98.12 · La presa in 3D sulla pagina del telefono (Super Shot, ed=generico).
// La figura è quella del gioco (natpf-tennis/src/natpf/natpf_presa3d.js: mano, dita e telefono sulla posa che il gioco
// riconosce), fotografata in una striscia di fotogrammi quadrati da natpf-tennis/scripts/presa3d-fotogrammi.mjs: la
// pagina del telefono resta leggera (niente three.js). Qui i tempi dei fotogrammi e il piccolo lettore che li scorre.
// istanti: secondi dentro il ciclo della scheda «presa» (9 s: mano aperta, si chiude sul telefono, la camera gira, si
// riapre). Più fitti dove la mano si chiude; durate: quanto resta a schermo ogni fotogramma (ms).
const ISTANTI = [.35, .85, 1.05, 1.25, 1.45, 1.65, 1.85, 2.1, 2.7, 3.3, 3.9, 4.5, 5.1, 5.7, 6.3, 6.9, 7.5, 8.1, 8.55, 8.8];
export const PRESA_3D = Object.freeze({
  // (accanto alla pagina: site/tennis/presa-3d.webp)
  src: './presa-3d.webp',
  lato: 300,
  ciclo: 9,
  istanti: Object.freeze(ISTANTI),
  // ogni fotogramma resta fino all'istante del successivo (l'ultimo fino alla fine del ciclo)
  durate: Object.freeze(ISTANTI.map((t, i) => Math.round(((i + 1 < ISTANTI.length ? ISTANTI[i + 1] : 9 + ISTANTI[0]) - t)*1000))),
});
// fotogramma da mostrare dopo ms millisecondi dall'inizio (il ciclo si ripete)
export function fotogrammaPresa(ms, P = PRESA_3D){
  const tot = P.durate.reduce((a, b) => a + b, 0); let r = ((ms % tot) + tot) % tot;
  for (let i = 0; i < P.durate.length; i++){ if (r < P.durate[i]) return i; r -= P.durate[i]; }
  return 0;
}
// Lettore: el è un riquadro quadrato; start() scorre i fotogrammi, stop() si ferma (pagina nascosta: non consuma).
// mano 'left': la stessa figura allo specchio.
export function lettorePresa(el, { P = PRESA_3D, src = P.src, orologio = () => performance.now() } = {}){
  let timer = 0, t0 = 0, ultimo = -1;
  const disegna = () => {
    const i = fotogrammaPresa(orologio() - t0, P);
    if (i !== ultimo){ ultimo = i; el.style.backgroundPosition = `${P.istanti.length > 1 ? (i/(P.istanti.length - 1)*100).toFixed(3) : 0}% 0`; }
  };
  return {
    get attivo(){ return !!timer; },
    start(){
      if (timer) return;
      if (!el.style.backgroundImage){ el.style.backgroundImage = `url("${src}")`; el.style.backgroundSize = `${P.istanti.length*100}% 100%`; el.style.backgroundRepeat = 'no-repeat'; }
      t0 = orologio(); ultimo = -1; disegna(); timer = setInterval(disegna, 50);
    },
    stop(){ if (timer) clearInterval(timer); timer = 0; },
    mano(h){ el.style.transform = h === 'left' ? 'scaleX(-1)' : ''; },
  };
}
