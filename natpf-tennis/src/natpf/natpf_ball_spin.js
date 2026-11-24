// B82.1 · Spin visibile sulla palla (scelta dell'utente del 24/11). Solo disegno: la fisica, i tempi e l'esito dei colpi
// non cambiano. Prima la palla girava sempre «come se rotolasse» nella direzione del volo (game_engine.js, rotation.x/z
// dalla velocità): il tagliato girava come il top. Ora la rotazione viene dallo spin che il gioco già calcola
// (ball.spin.x: top > 0, tagliato < 0; ball.spin.y: spin laterale, la stessa spinta di lato del volo) e dal tipo del colpo
// (ball.shotType): top in avanti, tagliato e palla corta all'indietro, piatto lento.
// Velocità stilizzata, leggibile a 60 fotogrammi al secondo e non realistica (una palla vera gira a 30–50 giri al secondo):
// al massimo maxRev giri al secondo e al più maxStep radianti a fotogramma, sotto i 60° oltre i quali l'occhio vede la
// «ruota che gira al contrario».
// Verso: con l'asse ω, un punto della palla a r dal centro si muove a ω × r. Per il top la parte alta della palla va
// avanti, nella direzione del volo d (orizzontale): ω = su × d. Lo spin laterale gira attorno alla verticale, con il
// verso che curva la palla come la spinta di lato del motore (vel.x += spin.y·…, verso x del segno di spin.y). È anche il
// verso dell'effetto Magnus (ω × v: il top spinge in basso, il tagliato in alto, lo spin laterale di lato).
// Dopo il rimbalzo lo spin del gioco resta quello del colpo e la direzione orizzontale non cambia: la palla continua a
// girare nello stesso verso.
export const BALL_SPIN = Object.freeze({
  top: Object.freeze({ base: 1.5, k: .18 }),    // giri/s = base + k·|spin|: top 15 → 4,2; 26 → 6,2
  slice: Object.freeze({ base: 2, k: .3 }),     // tagliato −6,5 → 4,0; palla corta −3 → 2,9
  flat: Object.freeze({ base: .6, k: .04 }),    // piatto, colpo potente e smash: 12 → 1,1 giri/s, quasi fermo
  side: .25,                                    // giri/s per unità di spin laterale (servizio in slice ±6 → 1,5)
  maxRev: 7.5,                                  // giri/s al massimo: 45° a fotogramma a 60 fps
  maxStep: 50*Math.PI/180,                      // radianti a fotogramma al massimo (anche a 30 fps o meno)
  minSpeed: .5,                                 // m/s in orizzontale: sotto, la palla non gira (ferma, in mano, lancio)
});

const FLAT = new Set(['FLAT', 'POWER', 'SMASH']);
const SLICE = new Set(['SLICE', 'DROP']);
const finite = (v, d = 0) => (Number.isFinite(+v) ? +v : d);

// che rotazione disegnare: 'top', 'slice' o 'flat'. Il verso viene sempre dal segno dello spin, il tipo sceglie solo
// quanto gira (il piatto del gioco ha spin 12, quasi come un top leggero: senza il tipo girerebbe come un top)
export function spinKind(type, spinX){
  const t = String(type || '').toUpperCase();
  if (FLAT.has(t)) return 'flat';
  if (SLICE.has(t) || finite(spinX) < 0) return 'slice';
  return 'top';
}

// giri al secondo da disegnare, con il segno: top > 0 (in avanti), tagliato < 0 (all'indietro); side: laterale con il
// segno di spin.y. out (facoltativo) si riusa: niente oggetti nuovi a ogni fotogramma.
export function spinRates(spinX, spinY, type, out = { top: 0, side: 0 }){
  const sx = finite(spinX), sy = finite(spinY), c = BALL_SPIN[spinKind(type, sx)];
  out.top = sx === 0 ? 0 : Math.sign(sx)*Math.min(BALL_SPIN.maxRev, c.base + c.k*Math.abs(sx));
  out.side = sy === 0 ? 0 : Math.sign(sy)*Math.min(BALL_SPIN.maxRev, BALL_SPIN.side*Math.abs(sy));
  return out;
}

// asse (unitario, nel mondo) e velocità di rotazione (rad/s, ≥ 0) dai giri al secondo e dalla direzione del volo
// (vx, vz: velocità o spostamento in orizzontale). Palla ferma o quasi (sotto minSpeed): omega 0.
// out = { x, y, z, omega } si riusa.
export function spinAxis(rates, vx, vz, out = { x: 1, y: 0, z: 0, omega: 0 }, minSpeed = BALL_SPIN.minSpeed){
  const h = Math.hypot(finite(vx), finite(vz));
  if (!(h >= minSpeed) || !rates){ out.omega = 0; return out; }
  const dx = vx/h, dz = vz/h, t = finite(rates.top), s = finite(rates.side);
  // ω = t·(su × d) + s'·su, con su × d = (dz, 0, −dx). Il motore curva la palla verso x del segno di spin.y in qualunque
  // direzione voli (vel.x += spin.y·…): la forza ω × v = s'·(vz, 0, −vx) ha x di quel segno con s' = s·segno(vz)
  const wx = t*dz, wy = dz < 0 ? -s : s, wz = -t*dx, m = Math.hypot(wx, wy, wz);
  if (m < 1e-9){ out.omega = 0; return out; }
  const rev = Math.min(BALL_SPIN.maxRev, m);
  out.x = wx/m; out.y = wy/m; out.z = wz/m; out.omega = rev*2*Math.PI;
  return out;
}

// tutto insieme: tipo del colpo, spin del gioco e velocità della palla → asse e rad/s
export function ballSpinVisual(spinX, spinY, type, vx, vz, out = { x: 1, y: 0, z: 0, omega: 0 }){
  return spinAxis(spinRates(spinX, spinY, type, RATES), vx, vz, out);
}
const RATES = { top: 0, side: 0 };

// angolo di questo fotogramma (rad), mai oltre maxStep; dt ≤ 0 (pausa, fermo del colpo) → 0
export function spinStep(omega, dt){
  const a = finite(omega)*finite(dt);
  return a > 0 ? Math.min(BALL_SPIN.maxStep, a) : 0;
}
