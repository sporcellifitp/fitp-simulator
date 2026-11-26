// B86 · Movenze da tennista vero (solo l'aspetto, solo nel generico: pacchetto aspetto.movenze). Richiesta dell'utente del
// 26/11/2026: «Le movenze non sono corrette e non seguono i movimenti di un vero tennista: direzione, movimentazione del
// corpo». Analisi e numeri: docs/b86/movenze.md.
//
// Prima il corpo guardava sempre la rete e si muovevano solo la mano e le spalle, a partire dall'istante del colpo. Qui il
// corpo intero segue CLIP ricavate dallo scheletro di un giocatore vero (natpf_movenze_dati.js, costruite da
// scripts/movenze/costruisci-clip.mjs): giro delle anche e delle spalle, carica sulla gamba dietro, peso che passa
// avanti, accompagnamento, ritorno. Il tempo della clip è legato al gioco senza toccarlo:
//   · la PREPARAZIONE parte quando la palla viene verso l'attore (previsione dal volo della palla, in sola lettura) e
//     arriva alla posa di carica mentre la palla arriva;
//   · nello swing del motore il fotogramma d'impatto della clip cade all'impatto del motore (frazione 0,34 dello swing);
//   · dopo l'impatto la clip continua col suo tempo (accompagnamento), poi si torna alla posizione d'attesa.
// Tra un colpo e l'altro: posizione d'attesa del riferimento, passi piantati nel mondo (passi laterali, passo incrociato
// e corsa secondo la velocità rispetto a dove guarda il corpo), saltello (split-step) al colpo dell'avversario.
// Tutto è posa: giunti nel sistema della radice dell'attore (metri, +z verso la rete, +x la sinistra del giocatore,
// destro: racchetta a x < 0; per i mancini specchia chi disegna, come per le parti del motore). Niente di quello che
// legge la partita cambia: non si scrive mai su palla, attori, swing, tempi, né si usa Math.random.
import { edizione, cpuImpatto, LANCIO } from './natpf_edition.js';
import { CLIP_DATI } from './natpf_movenze_dati.js';

export const G = Object.freeze({ pelvis: 0, chest: 1, head: 2, lsh: 3, lel: 4, lwr: 5, rsh: 6, rel: 7, rwr: 8, lhip: 9, lkn: 10, lank: 11, ltoe: 12, rhip: 13, rkn: 14, rank: 15, rtoe: 16, nose: 17 });
export const NG = 18;
export const IMPATTO = 0.34;            // frazione dello swing del motore in cui cade l'impatto (racket_kinematics, CONTATTO.lc)
const SCAMBIO = [[G.lsh, G.rsh], [G.lel, G.rel], [G.lwr, G.rwr], [G.lhip, G.rhip], [G.lkn, G.rkn], [G.lank, G.rank], [G.ltoe, G.rtoe]];

let forzate = null;
// Per le prove: forza acceso o spento (null torna al pacchetto dell'edizione)
export function impostaMovenze(on){ forzate = on == null ? null : !!on; return forzate; }
export const movenzeAttive = (ed = edizione()) => (forzate != null ? forzate : ed?.aspetto?.movenze === true);

// ---------------------------------------------------------------------------------------------------------------
// CLIP
// Dati (natpf_movenze_dati.js): { fps, n, q: [millimetri, n × 18 giunti × 3], fasi: secondi, gamba, braccio: metri del
// riferimento, racchetta: [[t, dir x y z, piatto x y z], ...], appoggi: stringa (0 nessuno, 1 sinistro, 2 destro, 3 tutti) }
function decodifica(nome, d){
  const J = new Float32Array(d.q.length);
  for (let i = 0; i < J.length; i++) J[i] = d.q[i]/1000;
  return Object.freeze({ nome, fps: d.fps, n: d.n, dur: (d.n - 1)/d.fps, J, fasi: Object.freeze({ ...d.fasi }), gamba: d.gamba, braccio: d.braccio,
    racchetta: d.racchetta, appoggi: d.appoggi || null, dueMani: false, presa2: d.presa2 === true, fonte: d.fonte || nome });
}
// Rovescio a due mani. Dal 26/11 sera c'è la clip vera (dati `rovescio`, presa2: le due mani sul manico per tutto il
// colpo: la clip guida la mano destra, in fondo al manico, e la sinistra sta sulla racchetta, sopra). Questa funzione
// resta come ripiego se i dati non hanno il rovescio: lo ricava dal dritto specchiato (per gambe, anche e spalle è il
// dritto di un mancino: lo guida il braccio sinistro), con la mano destra in fondo al manico (lo fa chi disegna).
function specchia(nome, c){
  const J = new Float32Array(c.J.length), n = c.n;
  for (let f = 0; f < n; f++){
    const o = f*NG*3;
    for (let g = 0; g < NG; g++){ J[o + g*3] = -c.J[o + g*3]; J[o + g*3 + 1] = c.J[o + g*3 + 1]; J[o + g*3 + 2] = c.J[o + g*3 + 2]; }
    for (const [a, b] of SCAMBIO) for (let k = 0; k < 3; k++){ const t = J[o + a*3 + k]; J[o + a*3 + k] = J[o + b*3 + k]; J[o + b*3 + k] = t; }
  }
  const racchetta = c.racchetta.map(k => [k[0], -k[1], k[2], k[3], -k[4], k[5], k[6]]);
  let appoggi = null;
  if (c.appoggi) appoggi = [...c.appoggi].map(x => (x === '1' ? '2' : x === '2' ? '1' : x)).join('');
  return Object.freeze({ ...c, nome, J, racchetta, appoggi, dueMani: true });
}
const CONT = new Map();   // posa dell'impatto di ogni clip (contattoClip)
let CLIPS = null, rovescioSpecchiato = false;
// Per le prove e i confronti: true rimette il rovescio ricavato dal dritto specchiato (quello di prima della clip vera)
export function impostaRovescioSpecchiato(on){ rovescioSpecchiato = !!on; CLIPS = null; CONT.clear(); return rovescioSpecchiato; }
export function clips(){
  if (CLIPS) return CLIPS;
  const o = {};
  for (const [k, d] of Object.entries(CLIP_DATI)) o[k] = decodifica(k, d);
  if (o.dritto && (!o.rovescio || rovescioSpecchiato)) o.rovescio = specchia('rovescio', o.dritto);
  return (CLIPS = Object.freeze(o));
}
// quale clip per il colpo del motore (natpf_persona_colpi.strokeKind)
export const clipDelColpo = kind => (kind === 'serve' ? 'servizio' : kind === 'backhand' || kind === 'volleyB' ? 'rovescio' : 'dritto');

const cr = (a, b, c, d, u) => 0.5*((2*b) + (-a + c)*u + (2*a - 5*b + 4*c - d)*u*u + (-a + 3*b - 3*c + d)*u*u*u);
// Giunti della clip al tempo t (secondi, tenuto dentro la clip) in out (Float32Array di 54), con curve di Catmull-Rom
export function campiona(clip, t, out){
  const x = Math.min(clip.n - 1, Math.max(0, t*clip.fps)), i1 = Math.min(clip.n - 2, Math.floor(x)), u = x - i1;
  const i0 = Math.max(0, i1 - 1), i2 = i1 + 1, i3 = Math.min(clip.n - 1, i1 + 2), S = NG*3, J = clip.J;
  for (let k = 0; k < S; k++) out[k] = cr(J[i0*S + k], J[i1*S + k], J[i2*S + k], J[i3*S + k], u);
  return out;
}
// Verso e piatto della racchetta al tempo t (chiavi lette sui fotogrammi del riferimento)
export function racchettaClip(clip, t, dir, face){
  const K = clip.racchetta; let i = 0;
  while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const a = K[i], b = K[Math.min(K.length - 1, i + 1)], u0 = Math.min(1, Math.max(0, (t - a[0])/Math.max(1e-6, b[0] - a[0]))), u = u0*u0*(3 - 2*u0);
  for (let k = 0; k < 3; k++){ dir[k] = a[1 + k] + (b[1 + k] - a[1 + k])*u; face[k] = a[4 + k] + (b[4 + k] - a[4 + k])*u; }
  const l = Math.hypot(dir[0], dir[1], dir[2]) || 1; dir[0] /= l; dir[1] /= l; dir[2] /= l;
  return dir;
}
// appoggi al tempo t: bit 1 sinistro, bit 2 destro
export const appoggiClip = (clip, t) => (clip.appoggi ? +clip.appoggi[Math.min(clip.n - 1, Math.max(0, Math.round(t*clip.fps)))] : 3);

// Tempo della clip per lo swing del motore: l'impatto della clip (fasi.contatto) cade a l = IMPATTO, intorno il tempo è
// quello vero (durata: secondi dello swing del motore)
export const tempoColpo = (clip, l, durata) => clip.fasi.contatto + (l - IMPATTO)*durata;

// ---------------------------------------------------------------------------------------------------------------
// PREVISIONE (solo lettura): tra quanto la palla arriva all'attore, da che lato e a che altezza
export const MOV = Object.freeze({
  impattoGiocatore: 0.3,   // m lungo il campo tra chi gioca e la palla quando colpisce (misura: 0,2–0,5; la CPU: cpuImpatto())
  latoDritto: 0.05,        // m: la palla oltre questo dalla parte del rovescio si prende di rovescio (come sceglie il motore)
  entra: 7, esce: 4.5,     // 1/s: quanto in fretta la clip prende e lascia il corpo
  recupero: 2.6,           // la clip rincorre il suo tempo al più a questa velocità (volte il tempo vero)
  abbandono: 0.25,         // s oltre l'arrivo previsto senza swing: la preparazione si lascia
  inerzia: 0.2,            // s in cui si assorbe un salto di posa (cambio di clip, colpo fuori tempo)
  salto: 22,               // m/s: oltre, il movimento di un giunto tra due fotogrammi è un salto di posa
  voleeZ: 5,               // m dalla rete: più vicino il colpo è corto (volée)
  mira: 0.2,               // s prima dell'arrivo previsto in cui la mano comincia ad andare verso la palla
  arretraMax: 0.34,        // m (del riferimento): di quanto al più il corpo si disegna dietro la posizione del motore perché l'impatto sia davanti
  cambioLato: 0.06,        // s: da quanto la previsione deve dire l'altro lato perché la preparazione cambi clip
  portata: 3.8,            // m di lato: la palla più lontana di così non si prepara (non ci si arriva; nel doppio la prende il compagno)
});
const _pv = { tau: 0, lato: 'dritto', x: 0, y: 1, z: 0, ok: false };
export function previsione(engine, actor, out = _pv){
  out.ok = false;
  const b = engine?.ball;
  if (!b?.pos || !b.vel || engine.phase !== 'RALLY' || b.inPlay === false || !actor?.pos) return out;
  // dimostrazione del menu: la palla non vola con la fisica (il motore la porta lungo un arco): niente previsione
  if (engine.autoPlayMode && !engine.userHasInteracted) return out;
  const dz = actor.pos.z - b.pos.z, vz = b.vel.z;
  if (dz*vz <= 0 || Math.abs(vz) < 1.5) return out;
  const mio = (actor.sideSign || (actor.pos.z > 0 ? 1 : -1)) > 0 ? 'player' : 'opponent';
  if (b.lastHitter === mio) return out;
  const d = mio === 'player' ? MOV.impattoGiocatore : Math.min(1.4, Math.max(0.2, cpuImpatto()));
  const tau = (Math.abs(dz) - d)/Math.abs(vz);
  // dove sarà la palla rispetto all'attore, nel sistema canonico (sinistra del giocatore a +x); il mancino è specchiato
  const sg = actor.pos.z > 0 ? -1 : 1, m = (actor.root?.scale?.x ?? 1) < 0 ? -1 : 1, t = Math.max(0, tau);
  out.tau = tau;
  out.x = sg*m*(b.pos.x + b.vel.x*t - actor.pos.x);
  out.z = d;
  // altezza: volo con la gravità; se nel frattempo tocca terra, un rimbalzo approssimato
  let y = b.pos.y + b.vel.y*t - 0.5*LANCIO.g*t*t;
  if (y < 0.05){ const disc = b.vel.y*b.vel.y + 2*LANCIO.g*b.pos.y, tr = (b.vel.y + Math.sqrt(Math.max(0, disc)))/LANCIO.g, vu = 0.72*Math.sqrt(Math.max(0, disc)), u = Math.max(0, t - tr); y = Math.max(0.2, vu*u - 0.5*LANCIO.g*u*u); }
  out.y = Math.min(2.2, Math.max(0.2, y));
  // lato: quello che il motore della racchetta sta già preparando (racket_kinematics tiene anticipationSide mentre la palla
  // arriva, con le sue regole e, col telefono, con la preparazione vera di chi gioca: è il lato che userà lo swing); se
  // non c'è, dalla posizione della palla rispetto all'attore
  const an = actor.racketKinematics?.anticipationSide;
  out.lato = an === 'backhand' ? 'rovescio' : an === 'forehand' ? 'dritto' : out.x < MOV.latoDritto ? 'dritto' : 'rovescio';
  out.ok = true;
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// PASSI piantati nel mondo. Ogni piede ha un punto d'appoggio nel mondo; quando il corpo se ne allontana il piede fa un
// passo verso dove serve (più avanti nel verso della corsa), uno alla volta (in corsa anche tutti e due in aria).
export const PASSI = Object.freeze({
  larghezza: 0.56,        // m tra le caviglie in attesa (riferimento: docs/b86/movenze.md §1.3), per una gamba di 0,76 m
  larghezzaCorsa: 0.2,    // ... in corsa
  largoSplit: 0.2,        // di quanto si allarga l'appoggio nello split-step
  soglia: 0.11,           // m: da fermo il piede si sposta se il suo posto è più lontano di così
  appoggio: [0.14, 0.06], // m e s: il piede atterra avanti di (0,14 + velocità × 0,06) e riparte quando è indietro di altrettanto...
  appoggioMax: 0.3,       // ... al più questi metri (oltre la gamba non arriva: la cadenza sale)
  volo: [0.3, 0.25],      // s di un passo in aria: piano, in corsa (circa 4 passi al secondo a 3 m/s; nei video di riferimento 1,6–3,4 a 1,5–2,5 m/s)
  alza: [0.035, 0.09],    // m di alzata del piede: piano, forte
  corsa: 2.2,             // m/s: oltre, i due piedi possono essere in aria insieme (corsa); sotto, uno alla volta
  laterale: 3.3,          // m/s: oltre, di lato si passa dai passi accostati al passo incrociato (il bacino gira)
  giro: 1.05,             // rad: quanto gira il bacino nella corsa di lato
  giroSpalle: 0.45,       // ... e le spalle (lo sguardo resta alla palla)
  splitT: 0.26, splitGiu: 0.07,   // split-step: durata del volo, quanto scende il bacino all'atterraggio
});
const nuovoPiede = () => ({ x: 0, z: 0, y: 0, ok: false, aria: false, u: 0, T: 0.2, h: 0.05, fx: 0, fz: 0, tx: 0, tz: 0 });
const liscio = u => u*u*(3 - 2*u);
// Un passo del conto dei piedi. S: stato dei passi; ax, az: posizione dell'attore nel mondo; cs, sn: coseno e seno del
// giro della radice; kx, kz: scala della radice (kx col segno del mancino); gamba: scala della clip (gambe corte = passi
// corti); nomi[i] = [x, z] posto del piede i nel sistema
// della radice; vx, vz: velocità nel mondo. Lascia in S.loc[i] = [x, y, z] il piede nel sistema della radice.
function passi(S, ax, az, cs, sn, kx, kz, nomi, vx, vz, dt, split, gamba = 1){
  const v = Math.hypot(vx, vz), forte = Math.min(1, v/4.5), K = Math.abs(kz);
  const T = PASSI.volo[0] + (PASSI.volo[1] - PASSI.volo[0])*forte, H = (PASSI.alza[0] + (PASSI.alza[1] - PASSI.alza[0])*forte)*K;
  // metà del tratto d'appoggio: il piede atterra avanti di tanto e riparte quando è indietro di tanto
  const meta = Math.min(PASSI.appoggioMax*K*gamba, (PASSI.appoggio[0]*gamba + v*PASSI.appoggio[1])*K);
  const ux = v > 1e-3 ? vx/v : 0, uz = v > 1e-3 ? vz/v : 0;
  const W = S.w;
  for (let i = 0; i < 2; i++){
    const lx = nomi[i][0]*kx, lz = nomi[i][1]*kz;
    W[i][0] = ax + lx*cs + lz*sn; W[i][1] = az - lx*sn + lz*cs;
  }
  for (let i = 0; i < 2; i++){
    const p = S.p[i];
    if (!p.ok || !(dt > 0) || dt > 0.25){ p.x = W[i][0]; p.z = W[i][1]; p.y = 0; p.aria = false; p.ok = true; }
  }
  if (split){ for (let i = 0; i < 2; i++){ const p = S.p[i]; p.aria = true; p.u = 0; p.T = PASSI.splitT; p.h = 0.045*K; p.fx = p.x; p.fz = p.z; } }
  // quale piede parte: quello più indietro rispetto al suo posto (in movimento), o più lontano (da fermo)
  let parte = -1, peggio = -1;
  for (let i = 0; i < 2; i++){
    const p = S.p[i], o = S.p[1 - i];
    if (p.aria) continue;
    const ex = W[i][0] - p.x, ez = W[i][1] - p.z, dietro = ex*ux + ez*uz, lontano = Math.hypot(ex, ez);
    const muove = v > 0.35, serve = muove ? dietro > meta || lontano > meta + 0.22*K*gamba : lontano > PASSI.soglia*K*gamba;
    if (!serve) continue;
    // passi alternati: l'altro piede deve essere a terra (in corsa: almeno a metà del suo volo)
    if (o.aria && (v <= PASSI.corsa || o.u < 0.5)) continue;
    // a parità parte il piede dal lato verso cui si va (passo accostato: prima il piede avanti, poi l'altro chiude)
    const quanto = (muove ? dietro : lontano) + 0.03*((W[i][0] - ax)*ux + (W[i][1] - az)*uz > 0 ? 1 : 0);
    if (quanto > peggio){ peggio = quanto; parte = i; }
  }
  if (parte >= 0){ const p = S.p[parte]; p.aria = true; p.u = 0; p.T = T; p.h = H; p.fx = p.x; p.fz = p.z; }
  for (let i = 0; i < 2; i++){
    const p = S.p[i];
    if (p.aria){
      p.u = Math.min(1, p.u + dt/p.T);
      p.tx = W[i][0] + ux*meta; p.tz = W[i][1] + uz*meta;
      const e = liscio(p.u);
      p.x = p.fx + (p.tx - p.fx)*e; p.z = p.fz + (p.tz - p.fz)*e; p.y = p.h*Math.sin(Math.PI*p.u);
      if (p.u >= 1){ p.aria = false; p.y = 0; }
    }
    // nel sistema della radice
    const dx = p.x - ax, dz = p.z - az, rx = dx*cs - dz*sn, rz = dx*sn + dz*cs;
    S.loc[i][0] = rx/kx; S.loc[i][1] = p.y/K; S.loc[i][2] = rz/kz;
  }
}
// i piedi dello stato dei passi messi dove dice la posa (sistema della radice): dopo un colpo si riparte da lì
function piantaQui(S, ax, az, cs, sn, kx, kz, lx, lz, rx, rz){
  const set = (p, x, z) => { const X = x*kx, Z = z*kz; p.x = ax + X*cs + Z*sn; p.z = az - X*sn + Z*cs; p.y = 0; p.aria = false; p.ok = true; };
  set(S.p[0], lx, lz); set(S.p[1], rx, rz);
}

// ---------------------------------------------------------------------------------------------------------------
// STATO dell'attore e posa del fotogramma
export function nuovoStato(){
  return {
    attivo: false, fase: 'base', clip: null, t: 0, w: 0, wg: 0, corto: 0, swing: false, lato: null,
    J: new Float32Array(NG*3), base: new Float32Array(NG*3), cl: new Float32Array(NG*3), prima: new Float32Array(NG*3), scarto: new Float32Array(NG*3), eta: 9, haPrima: false,
    dir: [0.25, 0.7, 0.65], face: [1, 0, -0.35], freeW: 1, dueMani: false,
    mira: { w: 0, x: 0, y: 1, z: 0 }, appoggi: 3, sguardo: 0, braccio: 0.42, contatto: null, cont: { sh: [0, 0, 0], el: [0, 0, 0], wr: [0, 0, 0], petto: [0, 0, 0] },
    passi: { p: [nuovoPiede(), nuovoPiede()], w: [[0, 0], [0, 0]], loc: [[0, 0, 0], [0, 0, 0]] }, nomi: [[0, 0], [0, 0]],
    giro: 0, giu: 0, arretra: 0, cala: 0, altroLato: 0, split: 0, splitAt: -1, px: NaN, pz: NaN, vx: 0, vz: 0, tossAt: -1, ora: 0, scala: 1, servito: false,
  };
}
const ruotaY = (J, g, cx, cz, c, s) => { const x = J[g*3] - cx, z = J[g*3 + 2] - cz; J[g*3] = cx + x*c + z*s; J[g*3 + 2] = cz - x*s + z*c; };
const ALTI = [G.chest, G.head, G.nose, G.lsh, G.rsh, G.lel, G.rel, G.lwr, G.rwr];
const BACINO = [G.lhip, G.rhip];
// (elenchi fissi: niente oggetti nuovi a ogni fotogramma)
const PIEDI = [[0, G.lank, G.ltoe], [1, G.rank, G.rtoe]], GAMBE = [[G.lhip, G.lank], [G.rhip, G.rank]], PUNTE = [G.lank, G.rank, G.ltoe, G.rtoe], CONT_VOCI = ['sh', 'el', 'wr', 'petto'];
let PRONTO = null;
// posizione d'attesa: il primo fotogramma del dritto del riferimento, centrata sui suoi piedi
function pronto(){
  if (PRONTO) return PRONTO;
  const c = clips().dritto, J = campiona(c, c.fasi.pronto ?? 0, new Float32Array(NG*3));
  // di lato sul bacino (i piedi dei passi stanno ai due lati del bacino), avanti e indietro sui piedi
  const mx = J[0], mz = (J[G.lank*3 + 2] + J[G.rank*3 + 2])/2;
  for (let g = 0; g < NG; g++){ J[g*3] -= mx; J[g*3 + 2] -= mz; }
  return (PRONTO = J);
}
export const posaPronta = () => pronto();
// metri della radice per metro del riferimento, dalla gamba del personaggio (anca–caviglia, metri della radice)
export const scalaGamba = gamba => (gamba > 0 ? gamba/clips().dritto.gamba : 1);
// posa dell'impatto di una clip (spalla, gomito e polso della racchetta, petto): serve a chi disegna per la mira
function contattoClip(clip){
  let c = CONT.get(clip);
  if (!c){
    const J = campiona(clip, clip.fasi.contatto, new Float32Array(NG*3)), v = g => [J[g*3], J[g*3 + 1], J[g*3 + 2]];
    // rovescio a due mani: guida il polso sinistro (il pugno destro sta poco più indietro lungo il manico)
    c = { sh: v(G.rsh), el: v(clip.dueMani ? G.lel : G.rel), wr: v(clip.dueMani ? G.lwr : G.rwr), petto: v(G.chest) };
    CONT.set(clip, c);
  }
  return c;
}

// Posa del fotogramma. scala: metri della radice per metro del riferimento (gamba del personaggio / gamba della clip).
// Restituisce lo stato (actor.natpfMov) con J (giunti nel sistema della radice), dir e face della racchetta, freeW (mano
// libera sulla racchetta), mira (punto verso cui va la mano prima dell'impatto) e appoggi; attivo = false se le movenze
// sono spente (allora chi disegna fa come prima).
export function aggiornaMovenze(engine, actor, dt, scala = 1){
  const st = actor.natpfMov || (actor.natpfMov = nuovoStato());
  if (!movenzeAttive() || !actor?.pos || !actor.root || engine?.fpBodyActor === actor){ st.attivo = false; st.haPrima = false; st.passi.p[0].ok = st.passi.p[1].ok = false; return st; }
  const C = clips(), rk = actor.racketKinematics, now = engine?.elapsedTime ?? 0, ok = dt > 0 && dt <= 0.25;
  const k = scala; st.scala = k;
  // velocità dell'attore (dalla posizione: un salto di posto non è una corsa)
  if (ok && Number.isFinite(st.px)){ const vx = (actor.pos.x - st.px)/dt, vz = (actor.pos.z - st.pz)/dt; if (Math.hypot(vx, vz) < 14){ st.vx += (vx - st.vx)*Math.min(1, dt*14); st.vz += (vz - st.vz)*Math.min(1, dt*14); } else { st.vx = st.vz = 0; st.passi.p[0].ok = st.passi.p[1].ok = false; } }
  else { st.vx = st.vz = 0; }
  st.px = actor.pos.x; st.pz = actor.pos.z;
  const th = actor.root.rotation?.y || 0, cs = Math.cos(th), sn = Math.sin(th), sx = actor.root.scale?.x || 1, sz = actor.root.scale?.z || 1;
  // velocità nel sistema canonico (avanti = verso la rete)
  const lvx = (st.vx*cs - st.vz*sn)/sx, lvz = (st.vx*sn + st.vz*cs)/sz, vel = Math.hypot(st.vx, st.vz);

  // --- quale clip e a che tempo
  const swing = !!rk?.swingActive, l = swing ? Math.min(1, Math.max(0, ((rk.swingElapsed || 0) + (rk.natpfAnticipo || 0))/Math.max(1e-3, rk.swingDuration || 0.33))) : 0;
  const servente = engine?.score?.server === 'opponent' ? engine.opponent : engine?.player, batte = actor === servente;
  let fase = st.fase, clip = st.clip, t = st.t, salto = false;
  const pv = previsione(engine, actor);
  if (swing){
    const serve = !!rk.isServe || rk.swingShotType === 'serve' || rk.swingShotType === 'smash' || rk.swingSide === 'overhead';
    const nome = serve ? 'servizio' : rk.swingSide === 'backhand' ? 'rovescio' : 'dritto', c = C[nome] || C.dritto;
    const tt = tempoColpo(c, l, rk.swingDuration || 0.33);
    if (fase !== 'colpo' || clip !== c || !st.swing){ if (clip !== c) salto = true; clip = c; fase = 'colpo'; t = tt; st.corto = !serve && rk.natpfVolee === true ? 1 : serve ? 0 : st.corto; }
    else t = Math.max(t, tt);
    st.servito = serve;
  } else if (fase === 'colpo' || fase === 'chiusura'){
    fase = 'chiusura';
    t += ok ? dt : 0;
    // nuova palla in arrivo durante l'accompagnamento: si passa alla preparazione appena la clip ha chiuso
    if (t >= clip.fasi.fine || (pv.ok && t > clip.fasi.chiusura - 0.05 && pv.tau < C[pv.lato].fasi.contatto - C[pv.lato].fasi.giro)) fase = 'base';
  }
  if (!swing && fase !== 'chiusura'){
    if (engine?.phase === 'SERVE_STANCE' && batte && C.servizio){
      if (clip !== C.servizio || fase !== 'battuta') salto = fase !== 'base';
      fase = 'battuta'; clip = C.servizio; t = clip.fasi.pronto; st.tossAt = -1; st.corto = 0;
    } else if (engine?.phase === 'SERVE_TOSS' && batte && C.servizio){
      const c = C.servizio, b = engine.ball, T0 = Math.max(0.2, (b?.vel?.y || 0)/LANCIO.g + (engine.phaseTimer || 0));
      if (fase !== 'lancio'){ fase = 'lancio'; clip = c; t = c.fasi.lancio; st.tossT0 = T0; }
      // la palla sale: la clip va dal lancio all'impatto nel tempo che manca al colmo; se scende senza colpo si aspetta
      const tau = (b?.vel?.y || 0)/LANCIO.g, tot = Math.max(0.25, st.tossT0), u = Math.min(1, Math.max(0, 1 - tau/tot));
      const tt = Math.min(c.fasi.contatto - 0.03, c.fasi.lancio + u*(c.fasi.contatto - c.fasi.lancio));
      t = Math.max(t, Math.min(tt, t + (ok ? dt*4 : 1)));
      st.corto = 0;
    } else if (pv.ok && pv.tau > -MOV.abbandono && Math.abs(pv.x) < MOV.portata){
      const c = C[pv.lato], anticipo = c.fasi.contatto - c.fasi.giro;
      if (pv.tau < anticipo){
        const corto = Math.abs(actor.pos.z) < MOV.voleeZ ? 1 : 0;
        if (fase !== 'prepara' || clip !== c){
          // cambio di lato a preparazione avviata (l'attore si è spostato e la palla gli arriva dall'altra parte): solo se la
          // previsione lo dice da MOV.cambioLato secondi e c'è ancora tempo; allora si passa all'altra clip già al suo tempo
          const cambia = fase === 'prepara' && !!clip && clip !== c;
          if (cambia) st.altroLato += ok ? dt : 0;
          if (!cambia){ fase = 'prepara'; clip = c; t = c.fasi.giro; st.corto = corto; st.altroLato = 0; }
          else if (st.altroLato > MOV.cambioLato && pv.tau > 0.05){ salto = true; clip = c; t = Math.max(c.fasi.giro, Math.min(c.fasi.contatto - 0.035, c.fasi.contatto - Math.max(0, pv.tau))); st.corto = corto; st.altroLato = 0; }
        } else st.altroLato = 0;
        const cc = clip, tt = Math.min(cc.fasi.contatto - 0.035, cc.fasi.contatto - Math.max(0, pv.tau));
        t = Math.max(t, Math.min(tt, t + (ok ? dt*MOV.recupero : 1)));
      } else if (fase === 'prepara') fase = 'base';
    } else if (fase !== 'base') fase = 'base';
  }
  st.swing = swing;
  if (fase === 'base' && st.fase !== 'base' && st.clip){ /* la clip resta per sfumare */ }
  st.fase = fase; st.clip = clip; st.t = t;
  const dentro = fase !== 'base' && !!clip;
  const wv = dentro ? 1 : 0, rate = dentro ? MOV.entra : MOV.esce;
  st.w = ok ? st.w + (wv - st.w)*Math.min(1, dt*rate) : wv;
  if (!dentro && st.w < 0.004){ st.w = 0; if (fase === 'base') st.clip = clip = null; }
  // in chiusura il tempo della clip continua anche mentre sfuma (ritorno)
  if (!dentro && clip && ok) st.t = t = Math.min(clip.dur, t + dt);

  // --- posa di base: attesa del riferimento, bacino che gira nella corsa di lato, piedi piantati nel mondo
  const B = st.base, P0 = pronto();
  B.set(P0);
  const lat = Math.abs(lvx), corsaLato = Math.min(1, Math.max(0, (lat - PASSI.laterale + 0.6)/1.2))*(lat > Math.abs(lvz)*0.8 ? 1 : 0);
  const giroV = Math.sign(lvx)*PASSI.giro*corsaLato;         // +x è la sinistra: correndo a sinistra il bacino gira a sinistra (> 0)
  st.giro = ok ? st.giro + (giroV - st.giro)*Math.min(1, dt*7) : giroV;
  const corsa = Math.min(1, vel/4.5);
  if (Math.abs(st.giro) > 1e-3){
    const cx = B[0], cz = B[2], c1 = Math.cos(st.giro), s1 = Math.sin(st.giro), fr = PASSI.giroSpalle/PASSI.giro, c2 = Math.cos(st.giro*fr), s2 = Math.sin(st.giro*fr);
    for (const g of BACINO) ruotaY(B, g, cx, cz, c1, s1);
    for (const g of ALTI) ruotaY(B, g, cx, cz, c2, s2);
  }
  // split-step: al colpo di chi sta dall'altra parte (natpf_contatto_visivo.notaLancio lo annota; qui solo si legge)
  const L = engine?.natpfLancio, chi = L?.bound;
  let split = false;
  if (engine?.phase === 'RALLY' && chi && chi !== actor && L.at !== st.splitAt && Math.sign(chi.sideSign || 1) !== Math.sign(actor.sideSign || 1) && now - L.at < 0.12){ st.splitAt = L.at; split = fase === 'base' || fase === 'chiusura'; if (split) st.split = PASSI.splitT + 0.22; }
  if (st.split > 0 && ok) st.split = Math.max(0, st.split - dt);
  // dopo il volo dello split il bacino scende (ginocchia) e risale
  const dopo = st.split > 0 && st.split < 0.22 ? Math.sin(Math.PI*(1 - st.split/0.22)) : 0;
  const largo = PASSI.larghezza + (st.split > 0 ? PASSI.largoSplit : 0) + (PASSI.larghezzaCorsa - PASSI.larghezza)*Math.max(corsaLato, Math.min(1, Math.abs(lvz)/3.5));
  // posti dei piedi nel sistema della radice: sulla linea delle anche (girata col bacino), larghi `largo`
  const cg = Math.cos(st.giro), sg = Math.sin(st.giro), kk = k;
  st.nomi[0][0] = (B[0] + cg*largo/2)*kk; st.nomi[0][1] = (B[2] - sg*largo/2 - 0.02)*kk;
  st.nomi[1][0] = (B[0] - cg*largo/2)*kk; st.nomi[1][1] = (B[2] + sg*largo/2 - 0.02)*kk;
  // peso dei piedi della clip: pieno da fermi, niente in corsa (allora le gambe corrono e il busto prepara il colpo)
  const fermo = 1 - Math.min(1, Math.max(0, (vel - 0.5)/1.3));
  const wgV = st.w*fermo*(fase === 'prepara' && clip && t < clip.fasi.giro + 0.05 ? 0 : 1);
  st.wg = ok ? st.wg + (wgV - st.wg)*Math.min(1, dt*9) : wgV;
  const ax = actor.pos.x, az = actor.pos.z;
  passi(st.passi, ax, az, cs, sn, sx, sz, st.nomi, st.vx, st.vz, ok ? dt : 0, split, Math.min(1.3, k));   // (gambe corte: passi più corti)
  // bacino della base: più basso in corsa e dopo lo split, ondeggia con i passi
  const aria = (st.passi.p[0].aria ? Math.sin(Math.PI*st.passi.p[0].u) : 0) + (st.passi.p[1].aria ? Math.sin(Math.PI*st.passi.p[1].u) : 0);
  const giu = 0.075*corsa + PASSI.splitGiu*dopo - (st.split > 0.22 ? 0.05*Math.sin(Math.PI*(st.split - 0.22)/PASSI.splitT) : 0) - 0.012*aria*corsa;
  st.giu = giu;
  for (let g = 0; g < NG; g++){ if (g === G.lank || g === G.rank || g === G.ltoe || g === G.rtoe || g === G.lkn || g === G.rkn) continue; B[g*3 + 1] -= giu; }
  // busto in avanti nella corsa verso la rete, indietro all'indietro (poco)
  if (Math.abs(lvz) > 0.5){ const a = Math.max(-0.08, Math.min(0.14, lvz*0.03)); for (const g of ALTI) B[g*3 + 2] += a*(B[g*3 + 1] - B[1]); }

  // --- clip
  const J = st.J, Cl = st.cl, w = liscio(Math.min(1, Math.max(0, st.w)));
  let wCorto = 1;
  if (clip){
    campiona(clip, st.t, Cl);
    // impatto DAVANTI al corpo. Nella clip le corde incontrano la palla a `avantiClip` m davanti all'origine; il motore fa
    // colpire chi gioca con la palla a soli 0,2–0,5 m davanti a sé (la CPU a cpuImpatto()): il corpo si disegna più indietro
    // di quanto manca (al più MOV.arretraMax), deciso all'inizio della preparazione, così la palla non si colpisce di fianco
    {
      const avantiClip = contattoClip(clip).wr[2] + 0.13, vuole = clip.nome === 'servizio' || !pv.ok ? null : Math.max(-MOV.arretraMax, Math.min(0, pv.z/Math.abs(sz)/k - avantiClip));
      if (vuole != null && fase === 'prepara') st.arretra = st.w < 0.15 || !ok ? vuole : st.arretra + (vuole - st.arretra)*Math.min(1, dt*5);
      if (clip.nome === 'servizio' || fase === 'base' && st.w < 0.02) st.arretra = clip.nome === 'servizio' ? 0 : st.arretra;
      if (st.arretra) for (let g = 0; g < NG; g++) Cl[g*3 + 2] += st.arretra;
    }
    racchettaClip(clip, st.t, st.dir, st.face);
    st.appoggi = appoggiClip(clip, st.t);
    // colpo corto (volée): la clip pesa meno lontano dall'impatto (niente apertura ampia né chiusura sopra la spalla)
    if (st.corto){ const d = Math.abs(st.t - clip.fasi.contatto); wCorto = 0.42 + 0.4*Math.max(0, 1 - d/0.16); }
    st.dueMani = clip.dueMani;
  } else { st.dir[0] = 0.25; st.dir[1] = 0.7; st.dir[2] = 0.65; st.face[0] = 1; st.face[1] = 0; st.face[2] = -0.35; st.appoggi = 3; st.dueMani = false; }
  const wu = clip ? w*wCorto : 0, wl = clip ? liscio(Math.min(1, Math.max(0, st.wg)))*wCorto : 0;
  // bacino: posizione con il peso dei piedi (wl), tutto il resto riferito al bacino con il peso della clip (wu)
  const bx = B[0], by = B[1], bz = B[2];
  let px = bx, py = by, pz = bz;
  if (clip){ px = bx + (Cl[0] - bx)*wl; py = by + (Cl[1] - by)*Math.max(wl, wu*0.6); pz = bz + (Cl[2] - bz)*wl; }
  for (let g = 0; g < NG; g++){
    const o = g*3;
    if (clip){ J[o] = px + (B[o] - bx) + ((Cl[o] - Cl[0]) - (B[o] - bx))*wu; J[o + 1] = py + (B[o + 1] - by) + ((Cl[o + 1] - Cl[1]) - (B[o + 1] - by))*wu; J[o + 2] = pz + (B[o + 2] - bz) + ((Cl[o + 2] - Cl[2]) - (B[o + 2] - bz))*wu; }
    else { J[o] = B[o]; J[o + 1] = B[o + 1]; J[o + 2] = B[o + 2]; }
  }
  for (let i = 0; i < NG*3; i++) J[i] *= k;
  // piedi: quelli dei passi (mondo) e quelli della clip, con il peso dei piedi; in mezzo un filo di alzata
  const S = st.passi.loc, mezzo = Math.sin(Math.PI*wl);
  for (const [i, ank, toe] of PIEDI){
    const cxk = clip ? Cl[ank*3]*k : 0, cyk = clip ? Cl[ank*3 + 1]*k : 0, czk = clip ? Cl[ank*3 + 2]*k : 0;
    const qy = P0[ank*3 + 1]*k + S[i][1];
    const fx = S[i][0] + (cxk - S[i][0])*wl, fz = S[i][2] + (czk - S[i][2])*wl, dist = clip ? Math.hypot(cxk - S[i][0], czk - S[i][2]) : 0;
    const fy = qy + (cyk - qy)*wl + Math.min(0.07, dist*0.35)*mezzo;
    // punta: quella della clip (verso del piede) o, nei passi, avanti dove guarda il bacino
    const tdx = clip ? (Cl[toe*3] - Cl[ank*3])*k : 0, tdz = clip ? (Cl[toe*3 + 2] - Cl[ank*3 + 2])*k : 0, lp = (P0[toe*3 + 2] - P0[ank*3 + 2])*k || 0.12*k;
    const bdx = (P0[toe*3] - P0[ank*3])*k*Math.cos(st.giro) + lp*Math.sin(st.giro), bdz = lp*Math.cos(st.giro) - (P0[toe*3] - P0[ank*3])*k*Math.sin(st.giro);
    J[ank*3] = fx; J[ank*3 + 1] = fy; J[ank*3 + 2] = fz;
    J[toe*3] = fx + bdx + (tdx - bdx)*wl; J[toe*3 + 1] = Math.max(0.02*k, fy - P0[ank*3 + 1]*k + P0[toe*3 + 1]*k); J[toe*3 + 2] = fz + bdz + (tdz - bdz)*wl;
  }
  // gambe alla portata: se una caviglia è più lontana dall'anca della gamba (passo lungo, corsa) il bacino scende di
  // quanto serve (subito) e risale piano: le ginocchia si piegano invece di tendersi
  { const Lg = C.dritto.gamba*k*0.975; let serve = 0;
    for (const [h, a] of GAMBE){
      const dx = Math.hypot(J[a*3] - J[h*3], J[a*3 + 2] - J[h*3 + 2]), dy = J[h*3 + 1] - J[a*3 + 1];
      if (dx*dx + dy*dy > Lg*Lg) serve = Math.max(serve, dy - Math.sqrt(Math.max(0, Lg*Lg - dx*dx)));
    }
    serve = Math.min(serve, 0.3*k);
    st.cala = serve > (st.cala || 0) ? serve : ok ? Math.max(serve, (st.cala || 0) - dt*0.6*k) : serve;
    if (st.cala > 1e-4) for (let g = 0; g < NG; g++){ if (g === G.lank || g === G.rank || g === G.ltoe || g === G.rtoe) continue; J[g*3 + 1] -= st.cala; }
  }
  // finché comandano i piedi della clip, i passi ripartono da lì (niente scatto quando la clip lascia)
  if (wl > 0.6) piantaQui(st.passi, ax, az, cs, sn, sx, sz, J[G.lank*3], J[G.lank*3 + 2], J[G.rank*3], J[G.rank*3 + 2]);

  // --- salti di posa assorbiti (cambio di clip, colpo arrivato fuori tempo): lo scarto dalla posa di prima si spegne
  const Pr = st.prima, Sc = st.scarto;
  if (st.haPrima && ok){
    let mx = 0;
    for (const g of ALTI){ const o = g*3, d = Math.hypot(J[o] + scartoAt(st, o) - Pr[o], J[o + 1] + scartoAt(st, o + 1) - Pr[o + 1], J[o + 2] + scartoAt(st, o + 2) - Pr[o + 2]); if (d > mx) mx = d; }
    if (salto || mx > MOV.salto*k*dt){
      for (let i = 0; i < NG*3; i++) Sc[i] = Pr[i] - J[i];
      // i piedi no: restano dove sono piantati
      for (const g of PUNTE) for (let q = 0; q < 3; q++) Sc[g*3 + q] = 0;
      st.eta = 0;
    }
  }
  if (ok) st.eta += dt;
  const dec = decadi(st.eta);
  if (dec > 0) for (let i = 0; i < NG*3; i++) J[i] += Sc[i]*dec;
  Pr.set(J); st.haPrima = true;

  // --- mira: la mano va verso il punto in cui arriverà la palla nell'ultimo tratto della preparazione
  const M = st.mira;
  if (fase === 'prepara' && pv.ok && pv.tau < MOV.mira){ M.w = liscio(Math.min(1, Math.max(0, 1 - pv.tau/MOV.mira))); M.x = pv.x/Math.abs(sx); M.y = pv.y/Math.abs(actor.root.scale?.y || 1); M.z = pv.z/Math.abs(sz); }
  else if (fase !== 'colpo') M.w = ok ? Math.max(0, M.w - dt*8) : 0;
  if (clip){ const c = contattoClip(clip), o = st.cont; for (const q of CONT_VOCI){ for (let i = 0; i < 3; i++) o[q][i] = c[q][i]*k; o[q][2] += st.arretra*k; } st.contatto = o; st.braccio = clip.braccio; }
  else { st.contatto = null; st.braccio = C.dritto.braccio; }
  // sguardo: la testa resta verso la palla (imbardata nel sistema canonico, limitata)
  { const b = engine?.ball; let sgv = 0;
    if (b?.pos && engine.phase === 'RALLY'){ const dx = b.pos.x - ax, dz = b.pos.z - az, lx = (dx*cs - dz*sn)/sx, lz = (dx*sn + dz*cs)/sz; if (lz > 0.3) sgv = Math.max(-0.9, Math.min(0.9, Math.atan2(lx, lz))); }
    st.sguardo = ok ? st.sguardo + (sgv - st.sguardo)*Math.min(1, dt*9) : sgv; }
  // mano libera sulla racchetta: in attesa e nel rovescio a due mani (clip.presa2, o il ripiego clip.dueMani); libera nel dritto e nel servizio
  // (dritto: la sinistra accompagna la racchetta nel giro delle spalle, poi si stacca e indica la palla; servizio: lancia)
  let libera = 1;
  if (clip && !clip.dueMani && !clip.presa2){
    const F = clip.fasi, tA = clip.nome === 'servizio' ? F.lancio - 0.04 : F.giro + 0.6*(F.carica - F.giro), tB = F.fine;
    const a = Math.min(1, Math.max(0, (st.t - tA)/0.16)), b = Math.min(1, Math.max(0, (st.t - (tB - 0.3))/0.3));
    libera = 1 - wu*liscio(a)*(1 - liscio(b));
  }
  st.freeW = libera;
  st.ora = now; st.attivo = true; st.lato = clip ? clip.nome : null;
  return st;
}
const decadi = eta => { const u = eta/MOV.inerzia; return u >= 1 ? 0 : (1 - u)*(1 - u)*(1 + 2*u); };
const scartoAt = (st, i) => st.scarto[i]*decadi(st.eta + 0);

// ---------------------------------------------------------------------------------------------------------------
// MISURE di una posa (per le prove): imbardata di bacino e spalle (radianti; 0 = guarda la rete, > 0 verso la sua sinistra)
export const imbardata = (J, sin, des) => Math.atan2(-(J[sin*3 + 2] - J[des*3 + 2]), J[sin*3] - J[des*3]);
export const imbardataBacino = J => imbardata(J, G.lhip, G.rhip), imbardataSpalle = J => imbardata(J, G.lsh, G.rsh);
