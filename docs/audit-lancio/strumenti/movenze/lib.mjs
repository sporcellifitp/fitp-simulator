// Audit movenze · funzioni comuni (geometria, statistiche). Nessuna dipendenza dal gioco.
export const R2D = 180/Math.PI;
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a, k) => [a[0]*k, a[1]*k, a[2]*k];
export const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
export const cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
export const len = a => Math.hypot(a[0], a[1], a[2]);
export const norm = a => { const l = len(a) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };
export const dist = (a, b) => len(sub(a, b));
// angolo interno in B del triangolo A-B-C (gradi; 180 = teso)
export const angolo = (A, B, C) => { const u = norm(sub(A, B)), v = norm(sub(C, B)); return Math.acos(Math.max(-1, Math.min(1, dot(u, v))))*R2D; };
// angolo tra due versori (gradi)
export const tra = (u, v) => Math.acos(Math.max(-1, Math.min(1, dot(norm(u), norm(v)))))*R2D;
export const wrap = a => { while (a > 180) a -= 360; while (a < -180) a += 360; return a; };
// srotola una serie di angoli in gradi
export function srotola(A){ const o = [A[0]]; for (let i = 1; i < A.length; i++){ o.push(o[i - 1] + wrap(A[i] - A[i - 1])); } return o; }
export const pct = (arr, p) => { const s = [...arr].filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.max(0, Math.floor(p*s.length)))] : NaN; };
export const med = arr => pct(arr, 0.5);
export const max = arr => arr.reduce((m, x) => (Number.isFinite(x) && x > m ? x : m), -Infinity);
export const min = arr => arr.reduce((m, x) => (Number.isFinite(x) && x < m ? x : m), Infinity);
export const media = arr => { const s = arr.filter(Number.isFinite); return s.length ? s.reduce((a, b) => a + b, 0)/s.length : NaN; };
export const r = (x, n = 2) => (Number.isFinite(x) ? +x.toFixed(n) : x);
// derivata centrale di una serie scalare
export function der(X, dt){ const n = X.length, o = new Array(n).fill(NaN); for (let i = 1; i < n - 1; i++) o[i] = (X[i + 1] - X[i - 1])/(2*dt); return o; }
// velocità (modulo) di una serie di punti [x,y,z]
export function velocita(P, dt){ const n = P.length, o = new Array(n).fill(NaN); for (let i = 1; i < n; i++) o[i] = dist(P[i], P[i - 1])/dt; return o; }
// accelerazione (modulo della differenza seconda)
export function accel(P, dt){ const n = P.length, o = new Array(n).fill(NaN); for (let i = 1; i < n - 1; i++) o[i] = len(add(sub(P[i + 1], P[i]), sub(P[i - 1], P[i])))/(dt*dt); return o; }
// velocità angolare (gradi/s) del versore di un segmento
export function velAng(D, dt){ const n = D.length, o = new Array(n).fill(NaN); for (let i = 1; i < n; i++) o[i] = tra(D[i], D[i - 1])/dt; return o; }
export function argmax(X, a = 0, b = X.length){ let m = -Infinity, k = -1; for (let i = Math.max(0, a); i < Math.min(X.length, b); i++) if (Number.isFinite(X[i]) && X[i] > m){ m = X[i]; k = i; } return k; }
export function argmin(X, a = 0, b = X.length){ let m = Infinity, k = -1; for (let i = Math.max(0, a); i < Math.min(X.length, b); i++) if (Number.isFinite(X[i]) && X[i] < m){ m = X[i]; k = i; } return k; }
// imbardata di una linea sinistra→destra (gradi; 0 = guarda la rete +z, > 0 = girato verso la sua sinistra) nel sistema canonico
export const imbardata = (L, Rr) => Math.atan2(-(L[2] - Rr[2]), L[0] - Rr[0])*R2D;
export function tabella(righe, colonne){
  const w = colonne.map(c => Math.max(c.length, ...righe.map(x => String(x[c] ?? '').length)));
  const riga = v => '| ' + v.map((x, i) => String(x ?? '').padEnd(w[i])).join(' | ') + ' |';
  return [riga(colonne), '|' + w.map(n => '-'.repeat(n + 2)).join('|') + '|', ...righe.map(x => riga(colonne.map(c => x[c])))].join('\n');
}
