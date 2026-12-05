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
// B86 fluidità (27/11, docs/b86/movenze.md §8): tempo della preparazione a tratti e gesto compatto con poco tempo, una clip
// che entra mentre l'altra esce, molla per i salti di posa, attesa viva, servizio con il lancio che parte con la palla,
// chi risponde largo e basso con lo split-step poco prima del colpo.
// Tutto è posa: giunti nel sistema della radice dell'attore (metri, +z verso la rete, +x la sinistra del giocatore,
// destro: racchetta a x < 0; per i mancini specchia chi disegna, come per le parti del motore). Niente di quello che
// legge la partita cambia: non si scrive mai su palla, attori, swing, tempi, né si usa Math.random.
import { edizione, cpuImpatto, LANCIO, pallaServizio } from './natpf_edition.js';
import { CLIP_DATI } from './natpf_movenze_dati.js';
import { contattoAttivo, quotaVista, servizioVisto, saltoVoluto } from './natpf_contatto_visivo.js';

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
// Tratti in cui la clip si legge mediata su ±1 fotogramma (B86 fluidità), con il peso che entra e esce piano:
//   servizio: il trofeo, che nel riferimento è stato accorciato tenendo un fotogramma su tre o quattro (§2.1 di
//   docs/b86/movenze.md) e che con il lancio basso del gioco si guarda ancora più in fretta (fuori, nello swing, com'era);
//   rovescio: la cucitura dei due video subito prima e dopo l'impatto (§2.1), dove busto e testa passano da un video all'altro
const _cs = new Float32Array(NG*3), _cs2 = new Float32Array(NG*3);
export const LISCIO = Object.freeze({ servizio: Object.freeze([0.45, 0.6, 0.98, 1.1]), rovescio: Object.freeze([1.96, 2.04, 2.22, 2.32]) });
export function campionaClip(clip, t, out){
  campiona(clip, t, out);
  const L = LISCIO[clip.nome];
  if (!L || clip.dueMani) return out;
  const w = t <= L[0] || t >= L[3] ? 0 : t < L[1] ? (t - L[0])/(L[1] - L[0]) : t > L[2] ? (L[3] - t)/(L[3] - L[2]) : 1;
  if (w <= 0) return out;
  const d = 1/clip.fps, a = w*w*(3 - 2*w)*0.5;
  campiona(clip, t - d, _cs); campiona(clip, t + d, _cs2);
  for (let i = 0; i < NG*3; i++) out[i] += a*(0.5*(_cs[i] + _cs2[i]) - out[i]);
  return out;
}
// Verso e piatto della racchetta al tempo t (chiavi lette sui fotogrammi del riferimento). B86 fluidità: curva di Hermite
// nel tempo con le tangenti dalle chiavi vicine (ferme dove la racchetta sta ferma), invece di una sfumatura che si fermava
// a ogni chiave e girava di colpo a metà strada: la racchetta gira con continuità
const tangente = (K, i, q) => {
  if (i <= 0 || i >= K.length - 1) return 0;
  const a = K[i - 1], b = K[i], c = K[i + 1], d0 = b[q] - a[q], d1 = c[q] - b[q];
  if (d0*d1 <= 0) return 0;                                    // inversione o tratto fermo: tangente nulla (niente rimbalzi)
  return 0.5*(d0/Math.max(1e-4, b[0] - a[0]) + d1/Math.max(1e-4, c[0] - b[0]));
};
export function racchettaClip(clip, t, dir, face){
  const K = clip.racchetta; let i = 0;
  while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const j = Math.min(K.length - 1, i + 1), a = K[i], b = K[j], h = Math.max(1e-6, b[0] - a[0]), u = Math.min(1, Math.max(0, (t - a[0])/h));
  const u2 = u*u, u3 = u2*u, h00 = 2*u3 - 3*u2 + 1, h10 = u3 - 2*u2 + u, h01 = -2*u3 + 3*u2, h11 = u3 - u2;
  for (let k = 0; k < 3; k++){
    dir[k] = h00*a[1 + k] + h01*b[1 + k] + (h10*tangente(K, i, 1 + k) + h11*tangente(K, j, 1 + k))*h;
    face[k] = h00*a[4 + k] + h01*b[4 + k] + (h10*tangente(K, i, 4 + k) + h11*tangente(K, j, 4 + k))*h;
  }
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
  abbandono: 0.25,         // s oltre l'arrivo previsto senza swing: la preparazione si lascia
  voleeZ: 5,               // m dalla rete: più vicino il colpo è corto (volée)
  mira: 0.2,               // s prima dell'arrivo previsto in cui la mano comincia ad andare verso la palla
  arretraMax: 0.34,        // m (del riferimento): di quanto al più il corpo si disegna dietro la posizione del motore perché l'impatto sia davanti
  cambioLato: 0.06,        // s: da quanto la previsione deve dire l'altro lato perché la preparazione cambi clip
  portata: 3.8,            // m di lato: la palla più lontana di così non si prepara (non ci si arriva; nel doppio la prende il compagno)
  // B86 fluidità (27/11, docs/b86/movenze.md §8). Tempo della PREPARAZIONE: la clip va dall'inizio del giro all'impatto con
  // velocità diverse nei tre tratti (giro delle spalle, ricciolo della racchetta dietro, swing in avanti: il ricciolo si
  // accorcia di più, lo swing quasi niente), al più rateMax volte il tempo vero; con poco tempo si parte più avanti nel giro
  // e il gesto è più corto (ampiezza: verso la posizione d'attesa, piena all'impatto), come la risposta compatta di un
  // giocatore vero. Prima la clip rincorreva il suo tempo fino a 2,6 volte (e ripartiva da capo a ogni cambio).
  profilo: Object.freeze([1, 1.5, 0.9]),
  rateMax: 1.5,
  attesaImpatto: 0.015,    // s di clip prima dell'impatto in cui la preparazione aspetta lo swing del motore (= tempoColpo a 0,3: niente salto)
  compatto: Object.freeze([0.45, 1.3]),   // s di tempo: sotto il primo il gesto più corto, sopra il secondo quello pieno
  ampiezza: 0.6,           // ampiezza più corta della preparazione (frazione della clip rispetto all'attesa)
  schiaccia: 1.95,         // m: palla prevista più alta di così senza rimbalzo → preparazione della schiacciata (clip del servizio)
  // SERVIZIO: tratti della clip dall'attesa all'impatto (attesa → rilascio della palla, braccio del lancio, trofeo, spinta e
  // swing) e loro velocità; il tempo della clip arriva all'impatto quando la palla arriva al colmo, al più lancioMax volte il
  // tempo vero; la CPU (e chi gioca nella dimostrazione) lancia a un istante noto dal motore: lì il movimento che precede il
  // lancio parte prima (preLancio s), così il braccio sale con la palla
  profiloServizio: Object.freeze([2.4, 1.5, 1.6, 1]),
  lancioMax: 2.1,
  colpoServizio: 0.027,    // s prima del colmo in cui la CPU batte (vel.y ≤ 0,25 m/s nel motore)
  colpoUmano: 0.1,         // ... e in cui di solito batte chi gioca (il gesto non si può prevedere: giocatore simulato delle prove, 0,1–0,15 s)
  preLancio: 0.45,
  lancioCpu: 1.25, lancioAuto: 1.4,   // s di attesa prima del lancio: CPU, chi gioca nella dimostrazione (game_engine, fase SERVE_STANCE)
  rituale: 0.09, ritualeT: 2.2,       // attesa del servizio: dondolio del peso (s di clip, periodo in s)
  // ATTESA viva: il peso che va da un piede all'altro e il respiro (metri del riferimento, hertz); chi risponde al servizio
  // sta più largo e più basso, molleggia, entra di un passo mentre la palla sale e fa lo split-step al colpo
  vita: Object.freeze({ dondolo: 0.012, fDondolo: 0.42, respiro: 0.005, fRespiro: 0.27 }),
  risposta: Object.freeze({ largo: 0.16, giu: 0.05, avanti: 0.06, passo: 0.12, molla: 0.012, fMolla: 1.5, dondolo: 0.02 }),
  splitAnticipo: 0.1,      // s: lo split-step parte così prima del colpo previsto dell'avversario (servizio: dal colmo del lancio)
  // CONTINUITÀ. Un'altra clip entra mentre la precedente esce (sfuma s): la nuova pesa poco finché la vecchia pesa ancora,
  // così non si mescolano due pose girate dalle parti opposte (le spalle si accorcerebbero e i personaggi 3D girerebbero di
  // colpo). I salti di posa (colpo fuori tempo, lancio di chi gioca, ...) si assorbono con una molla criticamente smorzata
  // su posizione e velocità (molla, 1/s): la posa continua per la sua strada e raggiunge quella nuova senza scatti.
  sfuma: 0.2,
  molla: 20,
  mollaForte: 30,          // ... per i salti voluti (il lancio di chi gioca, lo swing che arriva prima): si raggiunge la posa in 0,15 s
  saltoAcc: 190,           // m/s² (del riferimento): un giunto del corpo che accelera di più tra due fotogrammi è un salto di posa
  salto: 22,               // (compatibilità: vecchia soglia in m/s)
  inerzia: 0.2,            // (compatibilità)
  recupero: 2.6,           // (compatibilità: velocità di prima)
  // Audit per il lancio (04/12/2026, docs/audit-lancio/rilievi/movenze.md §1): lo swing in avanti va al tempo vero e arriva
  // all'impatto quando arriva la palla, senza fermarsi prima ad aspettare lo swing del motore. swingMax: se la clip è indietro
  // recupera al più così in fretta (oltre, salta con la molla, come prima). quotaColpo: da che quota il motore fa ripartire la
  // palla (game_engine: la porta tra questi limiti nell'istante del colpo), per mirare al punto da cui partirà davvero
  swingMax: 2.25,
  // chi gioca col telefono e non ha ancora fatto il gesto: se arriva, arriva tardi (il gesto fatto in tempo il motore lo
  // tiene da parte, e allora il colpo è atteso come quello della CPU). Lo swing in avanti parte come se il colpo cadesse
  // gestoTardi secondi dopo l'arrivo della palla: quando il gesto arriva la racchetta è già in moto, non ferma all'impatto.
  // (misurato con chi gioca simulato, 12 punti: con 0 la racchetta si ferma ad aspettare in 4 dritti su 17; con 0,06–0,12 nel
  // fotogramma del colpo deve recuperare 0,22–0,32 m; con 0,03 nessuna fermata e 0,17–0,21 m)
  gestoTardi: 0.03,
  // cambio di lato tardi (audit per il lancio, §5): oltre questo salto del verso o del piatto della racchetta (radianti),
  // nella preparazione, la racchetta non salta: la differenza resta come rotazione e si chiude a giroVel rad/s mentre il gesto
  // va avanti (0: niente, come prima). 1,0 dal 05/12 (prima 1,3): con il movimento la CPU cambia lato anche 11 fotogrammi
  // prima del colpo e il verso si scostava dalla previsione di 1,28 e 1,21 rad in due fotogrammi di fila, appena sotto
  // (corde: scatto 1,20). Fuori dai salti lo scarto resta sotto 0,9 rad (partita del generico, 8 punti: 2.996 fotogrammi
  // di preparazione su 3.020 sotto 0,6, quattro tra 0,6 e 0,9)
  giroSalto: 1.0, giroVel: 18,
  miraPiena: 0.03,         // s prima dell'arrivo previsto in cui la mira è già tutta (prima: solo all'arrivo)
  quotaColpo: Object.freeze({ cpu: Object.freeze([0.82, 1.68, 2.9]), giocatore: Object.freeze([0.78, 1.92, 3.1]) }),
  // Audit per il lancio (05/12, §3): con la palla disegnata dove è davvero (natpf_contatto_visivo.PALLA_VISTA) le palle basse
  // si prendono basse: nella preparazione il bacino scende (ginocchia piegate) fino a `giu` m (del campo) per la palla a
  // quota `a` m, niente sopra `da` m; entra e esce con le sue velocità (1/s)
  basso: Object.freeze({ da: 0.8, a: 0.35, giu: 0.16, entra: 5, esce: 3 }),
});
const PASSO_FISICA = 1/120;   // passo della fisica del motore (game_engine: FIXED_DT)
const _pv = { tau: 0, lato: 'dritto', x: 0, y: 1, z: 0, yc: 1, zc: 0, ok: false, alto: false };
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
  // (audit per il lancio: conta anche la corsa dell'attore verso la palla o via da lei; prima solo la palla, e la CPU che le
  // andava incontro colpiva fino a 0,03 s prima del previsto)
  const va = Number(actor.vel?.z) || 0, vc = Math.max(0.5*Math.abs(vz), Math.sign(dz)*(vz - va));
  const tau = (Math.abs(dz) - d)/vc;
  // dove sarà la palla rispetto all'attore, nel sistema canonico (sinistra del giocatore a +x); il mancino è specchiato
  const sg = actor.pos.z > 0 ? -1 : 1, m = (actor.root?.scale?.x ?? 1) < 0 ? -1 : 1, t = Math.max(0, tau);
  out.tau = tau;
  out.x = sg*m*(b.pos.x + b.vel.x*t - actor.pos.x);
  out.z = d;
  // (audit per il lancio) il motore colpisce al primo passo di fisica (PASSO_FISICA s) in cui la palla è entro d: in media mezzo passo oltre
  out.zc = Math.max(0, d - 0.5*vc*PASSO_FISICA);
  // altezza: volo con la gravità; se nel frattempo tocca terra, un rimbalzo approssimato
  let y = b.pos.y + b.vel.y*t - 0.5*LANCIO.g*t*t;
  out.alto = y > MOV.schiaccia;
  if (y < 0.05){ const disc = b.vel.y*b.vel.y + 2*LANCIO.g*b.pos.y, tr = (b.vel.y + Math.sqrt(Math.max(0, disc)))/LANCIO.g, vu = 0.72*Math.sqrt(Math.max(0, disc)), u = Math.max(0, t - tr); y = Math.max(0.2, vu*u - 0.5*LANCIO.g*u*u); }
  out.y = Math.min(2.2, Math.max(0.2, y));
  // quota da cui la palla ripartirà: il motore la porta tra i suoi limiti nell'istante del colpo (schiacciata: più in alto)
  { const Q = mio === 'player' ? MOV.quotaColpo.giocatore : MOV.quotaColpo.cpu; out.yc = Math.max(Q[0], Math.min(out.alto ? Q[2] : Q[1], y));
    // (audit per il lancio, palla disegnata: con il contatto visivo le corde vanno dove la palla È nell'istante del colpo, non
    // dove il motore la fa ripartire: natpf_contatto_visivo.PALLA_VISTA e quotaVista; la palla disegnata parte da lì)
    if (contattoAttivo()) out.yc = quotaVista(y, out.yc); }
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
// B98 (richiesta dell'utente del 04/12: «Togli il saltello perché non mi piace», il saltello in attesa): niente split-step.
// Restano il molleggio e l'appoggio largo di chi aspetta. impostaSplitStep(true) lo rimette com'era (B86; le prove del
// meccanismo lo accendono)
let splitStepAcceso = false;
export function impostaSplitStep(v){ splitStepAcceso = !!v; }
export const splitStepAttivo = () => splitStepAcceso;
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
  splitAlza: 0.06, splitSu: 0.065, // ... quanto si alzano i piedi e il bacino nel volo (B86 fluidità: il saltello è tutto qui, la radice non salta più)
});
const nuovoPiede = () => ({ x: 0, z: 0, y: 0, ok: false, aria: false, u: 0, T: 0.2, h: 0.05, fx: 0, fz: 0, tx: 0, tz: 0 });
const liscio = u => u*u*(3 - 2*u);
// Un passo del conto dei piedi. S: stato dei passi; ax, az: posizione dell'attore nel mondo; cs, sn: coseno e seno del
// giro della radice; kx, kz: scala della radice (kx col segno del mancino); gamba: scala della clip (gambe corte = passi
// corti); nomi[i] = [x, z] posto del piede i nel sistema
// della radice; vx, vz: velocità nel mondo. Lascia in S.loc[i] = [x, y, z] il piede nel sistema della radice.
function passi(S, ax, az, cs, sn, kx, kz, nomi, vx, vz, dt, split, gamba = 1, soglia = PASSI.soglia){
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
  if (split){ for (let i = 0; i < 2; i++){ const p = S.p[i]; p.aria = true; p.u = 0; p.T = PASSI.splitT; p.h = PASSI.splitAlza*K; p.fx = p.x; p.fz = p.z; } }
  // quale piede parte: quello più indietro rispetto al suo posto (in movimento), o più lontano (da fermo)
  let parte = -1, peggio = -1;
  for (let i = 0; i < 2; i++){
    const p = S.p[i], o = S.p[1 - i];
    if (p.aria) continue;
    const ex = W[i][0] - p.x, ez = W[i][1] - p.z, dietro = ex*ux + ez*uz, lontano = Math.hypot(ex, ez);
    const muove = v > 0.35, serve = muove ? dietro > meta || lontano > meta + 0.22*K*gamba : lontano > soglia*K*gamba;
    if (!serve) continue;
    // passi alternati: l'altro piede deve essere a terra (in corsa: almeno a metà del suo volo); un piede rimasto molto
    // indietro (partenza da ferma dopo un colpo, con l'altro piede già in aria) parte lo stesso (B86 fluidità: prima il bacino
    // scendeva di 30 cm per arrivarci)
    const lascia = v > PASSI.corsa && lontano > meta + 0.3*K*gamba;
    if (o.aria && !lascia && (v <= PASSI.corsa || o.u < 0.5)) continue;
    // a parità parte il piede dal lato verso cui si va (passo accostato: prima il piede avanti, poi l'altro chiude)
    const quanto = (muove ? dietro : lontano) + 0.03*((W[i][0] - ax)*ux + (W[i][1] - az)*uz > 0 ? 1 : 0);
    if (quanto > peggio){ peggio = quanto; parte = i; }
  }
  if (parte >= 0){ const p = S.p[parte], ex = W[parte][0] - p.x, ez = W[parte][1] - p.z; p.aria = true; p.u = 0; p.T = Math.hypot(ex, ez) > meta + 0.3*K*gamba ? T*0.75 : T; p.h = H; p.fx = p.x; p.fz = p.z; }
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
const F3 = () => new Float32Array(NG*3);
export function nuovoStato(){
  return {
    attivo: false, fase: 'base', clip: null, t: 0, w: 0, wg: 0, corto: 0, cortoV: 0, swing: false, lato: null,
    J: F3(), base: F3(), cl: F3(), eta: 9, haPrima: false,
    dir: [0.25, 0.7, 0.65], face: [1, 0, -0.35], freeW: 1, freeV: 0, dueMani: false,
    mira: { w: 0, x: 0, y: 1, z: 0 }, atteso: false, Jc: F3(), dirC: [0.25, 0.7, 0.65], faceC: [1, 0, -0.35], appoggi: 3, sguardo: 0, braccio: 0.42, contatto: null, cont: { sh: [0, 0, 0], el: [0, 0, 0], wr: [0, 0, 0], petto: [0, 0, 0] },
    passi: { p: [nuovoPiede(), nuovoPiede()], w: [[0, 0], [0, 0]], loc: [[0, 0, 0], [0, 0, 0]] }, nomi: [[0, 0], [0, 0]],
    giro: 0, giu: 0, basso: 0, arretra: 0, cala: 0, calaV: 0, altroLato: 0, split: 0, splitAt: -1, splitToss: -1, splitPalla: -1, splitIni: -9, px: NaN, pz: NaN, vx: 0, vz: 0, ora: 0, scala: 1, servito: false,
    // B86 fluidità: clip che esce (sfuma mentre entra la nuova), ampiezza e tempo della preparazione, servizio, risposta
    clip0: null, t0: 0, u0: 0, r0: 1, w0: 0, wu0: 0, wl0: 0, cl0: F3(), dir1: [0, 1, 0], face1: [0, 0, 1], dir0: [0, 1, 0], face0: [0, 0, 1],
    amp: 1, mix: 0, sfumaT: 0.2, tPrep: 0, lancioT: 0, ricevi: 0, avanti: 0, wLast: 0, wuLast: 0, wlLast: 0,
    // molla dei salti di posa: scarto e sua velocità, posa grezza dei due fotogrammi prima
    off: F3(), offV: F3(), g1: F3(), g2: F3(), vPre: F3(), nG: 0, dt1: 1/60, dopoSalto: false, om: 20,
    r1: new Float32Array(6), r2: new Float32Array(6), rOff: new Float32Array(6), rOffV: new Float32Array(6), rVPre: new Float32Array(6), nR: 0, rDopo: false,
    rVis: new Float32Array(12), rSegue: { on: false, q: new Float32Array(4), qC: new Float32Array(4) },
  };
}
const ruotaY = (J, g, cx, cz, c, s) => { const x = J[g*3] - cx, z = J[g*3 + 2] - cz; J[g*3] = cx + x*c + z*s; J[g*3 + 2] = cz - x*s + z*c; };
const ALTI = [G.chest, G.head, G.nose, G.lsh, G.rsh, G.lel, G.rel, G.lwr, G.rwr];
const BACINO = [G.lhip, G.rhip];
const BRACCIA_C = [G.chest, G.lsh, G.lel, G.lwr, G.rsh, G.rel, G.rwr, G.lhip, G.rhip];   // giunti di cui serve la posa nell'istante del colpo (st.Jc)
// (elenchi fissi: niente oggetti nuovi a ogni fotogramma)
const PIEDI = [[0, G.lank, G.ltoe], [1, G.rank, G.rtoe]], GAMBE = [[G.lhip, G.lank], [G.rhip, G.rank]], PUNTE = [G.lank, G.rank, G.ltoe, G.rtoe], CONT_VOCI = ['sh', 'el', 'wr', 'petto'];
// giunti che dicono se la posa è saltata (corpo e ginocchia: le mani nello swing vanno veloci davvero)
const RILEVA = [G.pelvis, G.chest, G.head, G.lsh, G.rsh, G.lhip, G.rhip, G.lkn, G.rkn];
const NON_PIEDE = new Uint8Array(NG*3).fill(1);
for (const g of PUNTE) for (let q = 0; q < 3; q++) NON_PIEDE[g*3 + q] = 0;
const c01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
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
    // (audit per il lancio) tutta la posa e la racchetta nell'istante in cui il motore fa partire la palla (poco prima
    // dell'impatto della clip: lì la preparazione consegna la posa allo swing del motore)
    const tc = clip.fasi.contatto - MOV.attesaImpatto;
    c.J = campionaClip(clip, tc, new Float32Array(NG*3)); c.dir = [0, 1, 0]; c.face = [0, 0, 1]; racchettaClip(clip, tc, c.dir, c.face);
    CONT.set(clip, c);
  }
  return c;
}

// ---------------------------------------------------------------------------------------------------------------
// TEMPO DELLA CLIP a tratti (B86 fluidità). Una clip si divide in tratti con una velocità relativa ciascuno; «peso» di un
// tratto = secondi di clip / velocità. Se dal tempo t all'arrivo il peso è W e mancano tau secondi veri, la clip va a
// (W/tau) × velocità del tratto: arriva all'impatto quando arriva la palla, con i tratti lenti (swing) quasi al tempo vero
// e quelli che si accorciano bene (ricciolo della racchetta, trofeo) più in fretta.
const TRATTI = new Map();
// preparazione: inizio del giro, carica, inizio dello swing, impatto (servizio usato per la schiacciata: lancio, trofeo, spinta, impatto)
export function trattiPrep(c){
  let T = TRATTI.get(c);
  if (!T){
    const F = c.fasi, k = c.nome === 'servizio' ? [F.lancio, F.trofeo, F.spinta, F.contatto] : [F.giro, F.carica, F.avanti, F.contatto];
    T = Object.freeze({ k: Object.freeze(k), v: c.nome === 'servizio' ? Object.freeze([1.3, MOV.profiloServizio[2], 1]) : MOV.profilo });
    TRATTI.set(c, T);
  }
  return T;
}
// servizio: attesa, rilascio della palla (il braccio del lancio è salto a un terzo della strada verso il trofeo), trofeo, spinta, impatto
const TRATTI_SERVIZIO = new Map();
export function trattiServizio(c){
  let T = TRATTI_SERVIZIO.get(c);
  if (!T){ const F = c.fasi; T = Object.freeze({ k: Object.freeze([F.pronto, rilascio(c), F.trofeo, F.spinta, F.contatto]), v: MOV.profiloServizio }); TRATTI_SERVIZIO.set(c, T); }
  return T;
}
export const rilascio = c => c.fasi.lancio + 0.35*(c.fasi.trofeo - c.fasi.lancio);
// (m: quanto valgono le velocità dei tratti, da 0 = tutta la clip al tempo uniforme, come il giocatore vero quando ha tempo, a 1)
const vel = (T, i, m) => 1 + (T.v[i] - 1)*m;
export function pesoResto(T, t, fine, m = 1){
  const K = T.k, n = T.v.length;
  let w = t < K[0] ? (K[0] - t)/vel(T, 0, m) : 0;
  for (let i = 0; i < n; i++){ const a = Math.max(t, K[i]), b = Math.min(fine, K[i + 1]); if (b > a) w += (b - a)/vel(T, i, m); }
  return w;
}
export const velocitaTratto = (T, t, m = 1) => { const K = T.k; let i = 0; while (i < T.v.length - 1 && t >= K[i + 1]) i++; return vel(T, i, m); };
// il tempo da cui il peso fino a `fine` è x (all'indietro da fine; non prima dell'inizio)
export function tempoPerPeso(T, x, fine, m = 1){
  const K = T.k;
  let rest = x;
  for (let i = T.v.length - 1; i >= 0; i--){ const a = K[i], b = Math.min(fine, K[i + 1]); if (b <= a) continue; const v = vel(T, i, m), p = (b - a)/v; if (rest <= p) return b - rest*v; rest -= p; }
  return K[0];
}
// quanto contano i tratti: niente se la clip ci sta al suo tempo, tutto quando dovrebbe andare 1,5 volte più in fretta
export const mixTratti = (T, t, fine, tau) => c01((pesoResto(T, t, fine, 0)/Math.max(0.02, tau) - 1)/0.5);
// ampiezza della preparazione con `tau` secondi davanti (1 = gesto pieno)
export const ampiezzaPer = tau => MOV.ampiezza + (1 - MOV.ampiezza)*liscio(c01((tau - MOV.compatto[0])/(MOV.compatto[1] - MOV.compatto[0])));
// passo del tempo della clip verso `fine` con tau secondi veri davanti (velocità di base al più vmax; frena negli ultimi 0,06 s di clip)
function avanza(T, t, fine, tau, vmax, dt, m = 1, frena = true){
  if (!(t < fine)) return fine;
  // (frena solo se il colpo è già dovuto e la clip è all'impatto: se il colpo arriva in tempo la clip ci arriva in velocità)
  const b = Math.min(vmax, pesoResto(T, t, fine, m)/Math.max(0.02, tau)), freno = !frena || tau > 0.04 ? 1 : liscio(c01((fine - t)/0.06));
  return Math.min(fine, t + b*velocitaTratto(T, t, m)*Math.max(0.12, freno)*dt);
}
// Il colpo cadrà quando arriva la palla? (audit per il lancio) La CPU, i compagni e la dimostrazione colpiscono all'arrivo.
// Chi gioca col telefono solo se ha già fatto il gesto e il motore lo tiene da parte fino all'arrivo (pendingUserSwing; per
// il secondo giocatore pendingP2Swing). Un motore che non ha quelle voci (le scene delle prove) vale come atteso. Sola lettura
export function colpoAtteso(engine, actor){
  if (!engine || !actor) return true;
  const umano = actor === engine.player ? !engine.autoPlayMode : actor === engine.opponent ? !!(engine.isMultiplayer || engine.versus?.active) : false;
  if (!umano) return true;
  const p = actor === engine.player ? engine.pendingUserSwing : engine.pendingP2Swing;
  return p === undefined ? true : !!p;
}
// chi batte è la CPU (o chi gioca nella dimostrazione): batte al colmo del lancio, a un istante noto dal motore
export const lancioNoto = (engine, actor) => !engine?.isMultiplayer && ((engine?.score?.server === 'opponent' && actor === engine.opponent) || (!!engine?.autoPlayMode && engine?.score?.server === 'player' && actor === engine.player));
// B98.8 · durata della carica del lancio (palla nella mano, B94) prima che la palla parta; la registra natpf_lancio_mano.js
// (che legge pacchetto e prove: ?lancio=prima, impostaGioco({ carica })), così qui non serve importarlo. 0 senza carica
let caricaPrevista = () => 0;
export function impostaCaricaPrevista(fn){ caricaPrevista = typeof fn === 'function' ? fn : () => 0; }
// fra quanti secondi chi batte lancerà la palla, se il motore lo fa a un istante noto (CPU, dimostrazione); altrimenti -1.
// «Lancerà» = la palla lascia la mano: con la carica del B94 il motore comincia la carica all'istante di sempre e la palla
// parte `carica` secondi dopo. B98.8: prima il conto arrivava a 0 all'inizio della carica e lì ripartiva da 0,3 s: la posa
// del servizio arrivava al rilascio, tornava indietro di colpo e risaliva (lancio della CPU: 8 scatti al secondo contro 2,2)
export function lancioPrevisto(engine, actor){
  // B94 (generico): nella carica del lancio (palla nella mano, natpf_lancio_mano.js) la palla parte alla fine della carica
  const C = engine?.natpfCarica;
  if (C && C.actor === actor && engine.phase === 'SERVE_STANCE') return Math.max(0, C.dur - C.t);
  if (!engine || engine.phase !== 'SERVE_STANCE' || engine.persistentStateLock || engine.isMultiplayer) return -1;
  const pt = engine.phaseTimer || 0;
  if (engine.score?.server === 'opponent' && actor === engine.opponent) return Math.max(0, MOV.lancioCpu - pt) + caricaPrevista();
  if (engine.autoPlayMode && engine.score?.server === 'player' && actor === engine.player) return Math.max(0, MOV.lancioAuto - pt) + caricaPrevista();
  return -1;
}
// La clip attiva lascia il posto a un'altra: se si vede ancora, diventa quella che esce (sfuma mentre l'altra entra)
// (anche la stessa clip ripresa da un altro tempo, per esempio la preparazione del colpo dopo nella stessa clip)
function passaA(st, c, t){
  if (st.clip && (st.clip !== c || Math.abs(t - st.t) > 0.08) && st.wLast > 0.02){
    st.clip0 = st.clip; st.t0 = st.t; st.u0 = 0; st.w0 = st.wLast; st.wu0 = st.wuLast; st.wl0 = st.wlLast;
    st.r0 = st.t > st.clip.fasi.contatto ? 1 : 0.35;   // accompagnamento: continua; preparazione lasciata: piano
    st.w = 0; st.wg = 0;
  } else if (st.clip !== c){ st.w = Math.min(st.w, 0.02); }
  st.clip = c; st.t = t; st.amp = 1; st.sfumaT = MOV.sfuma;
}

const _pvA = { tau: 0, lato: 'dritto', x: 0, y: 1, z: 0, yc: 1, zc: 0, ok: false, alto: false };
const _vd = [0, 1, 0], _vf = [0, 0, 1], _vr = [0, 0, 0], _vr6 = new Float32Array(6);
function normalizza(v){ const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v; }
// (audit per il lancio, §5) la racchetta come terna: verso, piatto reso ortogonale al verso, loro prodotto (colonne di T)
const _T0 = new Float32Array(9), _T1 = new Float32Array(9);
function terna(d, f, T){
  const k = d[0]*f[0] + d[1]*f[1] + d[2]*f[2]; let x = f[0] - k*d[0], y = f[1] - k*d[1], z = f[2] - k*d[2]; const l = Math.hypot(x, y, z) || 1;
  x /= l; y /= l; z /= l;
  T[0] = d[0]; T[1] = d[1]; T[2] = d[2]; T[3] = x; T[4] = y; T[5] = z; T[6] = d[1]*z - d[2]*y; T[7] = d[2]*x - d[0]*z; T[8] = d[0]*y - d[1]*x;
}
// rotazione (asse in q[0..2], angolo in q[3], da 0 a π) che porta la terna di (d0, f0) su quella di (d1, f1)
function rotTerne(d0, f0, d1, f1, q){
  terna(d0, f0, _T0); terna(d1, f1, _T1);
  const R = (r, c) => _T1[r]*_T0[c] + _T1[3 + r]*_T0[3 + c] + _T1[6 + r]*_T0[6 + c];
  const a = R(0, 0), b = R(1, 1), c = R(2, 2), tr = a + b + c; let w, x, y, z, s;
  if (tr > 0){ s = 2*Math.sqrt(tr + 1); w = s/4; x = (R(2, 1) - R(1, 2))/s; y = (R(0, 2) - R(2, 0))/s; z = (R(1, 0) - R(0, 1))/s; }
  else if (a > b && a > c){ s = 2*Math.sqrt(1 + a - b - c); w = (R(2, 1) - R(1, 2))/s; x = s/4; y = (R(0, 1) + R(1, 0))/s; z = (R(0, 2) + R(2, 0))/s; }
  else if (b > c){ s = 2*Math.sqrt(1 + b - a - c); w = (R(0, 2) - R(2, 0))/s; x = (R(0, 1) + R(1, 0))/s; y = s/4; z = (R(1, 2) + R(2, 1))/s; }
  else { s = 2*Math.sqrt(1 + c - a - b); w = (R(1, 0) - R(0, 1))/s; x = (R(0, 2) + R(2, 0))/s; y = (R(1, 2) + R(2, 1))/s; z = s/4; }
  if (w < 0){ w = -w; x = -x; y = -y; z = -z; }
  const n = Math.hypot(x, y, z);
  if (n < 1e-9){ q[0] = 0; q[1] = 1; q[2] = 0; q[3] = 0; return q; }
  q[0] = x/n; q[1] = y/n; q[2] = z/n; q[3] = 2*Math.atan2(n, w); return q;
}
// v gira attorno all'asse q[0..2] (versore) dell'angolo q[3]
function giraAsse(q, v){
  const c = Math.cos(q[3]), s = Math.sin(q[3]), k = q[0]*v[0] + q[1]*v[1] + q[2]*v[2];
  const x = q[1]*v[2] - q[2]*v[1], y = q[2]*v[0] - q[0]*v[2], z = q[0]*v[1] - q[1]*v[0];
  v[0] = v[0]*c + x*s + q[0]*k*(1 - c); v[1] = v[1]*c + y*s + q[1]*k*(1 - c); v[2] = v[2]*c + z*s + q[2]*k*(1 - c);
}
// verso tra a e b (versori) per rotazione nel loro piano, u da 0 a 1 (out può essere a)
function ruotaVerso(a, b, u, out){
  const la = Math.hypot(a[0], a[1], a[2]) || 1, lb = Math.hypot(b[0], b[1], b[2]) || 1;
  const c = Math.max(-1, Math.min(1, (a[0]*b[0] + a[1]*b[1] + a[2]*b[2])/(la*lb))), th = Math.acos(c), s = Math.sin(th);
  if (s < 1e-3){ for (let i = 0; i < 3; i++) _vr[i] = a[i]/la + (b[i]/lb - a[i]/la)*u; }
  else { const ka = Math.sin((1 - u)*th)/s/la, kb = Math.sin(u*th)/s/lb; for (let i = 0; i < 3; i++) _vr[i] = a[i]*ka + b[i]*kb; }
  out[0] = _vr[0]; out[1] = _vr[1]; out[2] = _vr[2];
  return normalizza(out);
}
// inizio della preparazione (o cambio di lato): con poco tempo si parte più avanti nel giro e il gesto è più corto
function parti(st, c, T, fine, tau0, corto){
  const tau = Math.max(0.05, tau0);
  st.mix = mixTratti(T, T.k[0], fine, tau);
  // (audit per il lancio: lo swing in avanti si gioca al tempo vero; quello che si accorcia è il tratto prima. Con meno tempo
  // dello swing si parte dentro lo swing, al punto da cui al tempo vero si arriva giusti)
  const sw = T.k[2], tPrima = tau - (fine - sw);
  passaA(st, c, tPrima > 0 ? Math.max(T.k[0], tempoPerPeso(T, MOV.rateMax*tPrima, sw, st.mix)) : Math.max(sw, fine - tau));
  // (cambio di lato tardi: la clip di prima esce più in fretta e la nuova entra già pesata, così all'impatto si vede quella giusta)
  st.sfumaT = Math.max(0.08, Math.min(MOV.sfuma, 0.8*tau));
  if (tau < 0.3) st.w = Math.max(st.w, 1 - tau/0.3);
  st.amp = ampiezzaPer(tau);   // (passaA la rimette a 1: vale solo per la preparazione partita qui)
  st.corto = corto; st.altroLato = 0; st.tPrep = 0;
}
// quanto la mano libera lascia la racchetta in una clip al tempo t (dritto: accompagna il giro, poi indica la palla; servizio: lancia)
function libera(c, t, wu){
  if (!c || c.dueMani || c.presa2 || wu < 1e-5) return 0;
  const F = c.fasi, tA = c.nome === 'servizio' ? F.lancio - 0.04 : F.giro + 0.6*(F.carica - F.giro), tB = F.fine;
  return wu*liscio(c01((t - tA)/0.16))*(1 - liscio(c01((t - (tB - 0.3))/0.3)));
}
// il colpo dell'altro attore è vicino (previsione in sola lettura): per lo split-step poco prima
function colpoVicino(engine, o){
  if (!o?.pos) return false;
  const q = previsione(engine, o, _pvA);
  return q.ok && q.tau > 0 && q.tau < MOV.splitAnticipo && Math.abs(q.x) < MOV.portata;
}

// Posa del fotogramma. scala: metri della radice per metro del riferimento (gamba del personaggio / gamba della clip).
// Restituisce lo stato (actor.natpfMov) con J (giunti nel sistema della radice), dir e face della racchetta, freeW (mano
// libera sulla racchetta), mira (punto verso cui va la mano prima dell'impatto) e appoggi; attivo = false se le movenze
// sono spente (allora chi disegna fa come prima).
export function aggiornaMovenze(engine, actor, dt, scala = 1){
  const st = actor.natpfMov || (actor.natpfMov = nuovoStato());
  if (!movenzeAttive() || !actor?.pos || !actor.root || engine?.fpBodyActor === actor){ st.attivo = false; st.haPrima = false; st.nG = 0; st.passi.p[0].ok = st.passi.p[1].ok = false; return st; }
  const C = clips(), rk = actor.racketKinematics, now = engine?.elapsedTime ?? 0, ok = dt > 0 && dt <= 0.25, h = ok ? dt : 0;
  const k = scala; st.scala = k;
  // velocità dell'attore (dalla posizione: un salto di posto non è una corsa)
  if (ok && Number.isFinite(st.px)){ const vx = (actor.pos.x - st.px)/dt, vz = (actor.pos.z - st.pz)/dt; if (Math.hypot(vx, vz) < 14){ st.vx += (vx - st.vx)*Math.min(1, dt*14); st.vz += (vz - st.vz)*Math.min(1, dt*14); } else { st.vx = st.vz = 0; st.passi.p[0].ok = st.passi.p[1].ok = false; st.nG = 0; } }
  else { st.vx = st.vz = 0; }
  st.px = actor.pos.x; st.pz = actor.pos.z;
  const th = actor.root.rotation?.y || 0, cs = Math.cos(th), sn = Math.sin(th), sx = actor.root.scale?.x || 1, sz = actor.root.scale?.z || 1;
  // velocità nel sistema canonico (avanti = verso la rete)
  const lvx = (st.vx*cs - st.vz*sn)/sx, lvz = (st.vx*sn + st.vz*cs)/sz, vel = Math.hypot(st.vx, st.vz);
  const ph = engine?.phase, b = engine?.ball;

  // --- quale clip e a che tempo
  const swing = !!rk?.swingActive, l = swing ? Math.min(1, Math.max(0, ((rk.swingElapsed || 0) + (rk.natpfAnticipo || 0))/Math.max(1e-3, rk.swingDuration || 0.33))) : 0;
  const servente = engine?.score?.server === 'opponent' ? engine.opponent : engine?.player, batte = actor === servente;
  // chi risponde: dall'altra parte di chi batte, mentre batte
  const altroBatte = !!servente && !batte && Math.sign(servente.sideSign || 1) !== Math.sign(actor.sideSign || 1);
  const pv = previsione(engine, actor);
  // schiacciata: palla prevista alta senza rimbalzo → si prepara con la clip del servizio
  const latoPv = pv.ok && pv.alto && C.servizio ? 'servizio' : pv.lato;
  let forza = false;   // un salto di posa che va assorbito comunque
  if (swing){
    const serve = !!rk.isServe || rk.swingShotType === 'serve' || rk.swingShotType === 'smash' || rk.swingSide === 'overhead';
    const nome = serve ? 'servizio' : rk.swingSide === 'backhand' ? 'rovescio' : 'dritto', c = C[nome] || C.dritto;
    const tt = tempoColpo(c, l, rk.swingDuration || 0.33);
    if (st.fase !== 'colpo' || st.clip !== c || !st.swing){
      // (stessa clip: la preparazione era già vicina all'impatto; se era avanti aspetta lo swing andando piano)
      if (st.clip !== c) passaA(st, c, tt); else { forza = tt - st.t > 0.05; st.t = Math.max(tt, st.t + h*0.25); }
      st.fase = 'colpo'; st.corto = !serve && rk.natpfVolee === true ? 1 : serve ? 0 : st.corto;
    } else st.t = Math.max(tt, st.t + h*0.25);
    st.servito = serve;
  } else if (st.fase === 'colpo' || st.fase === 'chiusura'){
    st.fase = 'chiusura';
    // verso la fine della clip il tempo rallenta (niente arresto di colpo mentre sfuma)
    st.t = Math.min(st.clip.dur, st.t + h*Math.max(0.05, liscio(c01((st.clip.dur - st.t)/0.25))));
    // nuova palla in arrivo durante l'accompagnamento: si passa alla preparazione appena la clip ha chiuso
    const cp = C[latoPv];
    if (st.t >= Math.min(st.clip.fasi.fine, st.clip.dur - 0.12) || (pv.ok && cp && st.t > st.clip.fasi.chiusura - 0.05 && pv.tau < pesoResto(trattiPrep(cp), trattiPrep(cp).k[0], cp.fasi.contatto, 0))) st.fase = 'base';
  }
  if (!swing && st.fase !== 'chiusura'){
    if (ph === 'SERVE_STANCE' && batte && C.servizio){
      // attesa del servizio: il peso dondola (la clip va avanti e indietro tra l'attesa e l'inizio del movimento); se il motore
      // lancerà a un istante noto, il movimento che precede il lancio parte prima e al lancio la mano è al rilascio
      const c = C.servizio, pt = engine.phaseTimer || 0;
      let tr = c.fasi.pronto + MOV.rituale*(0.5 - 0.5*Math.cos(2*Math.PI*pt/MOV.ritualeT));
      const tl = lancioPrevisto(engine, actor);
      // (B94: nella carica di chi gioca, che lancia quando vuole, il movimento che precede il lancio dura quanto la carica;
      // B98.8: per chi lancia a un istante noto il conto è continuo, prima e dentro la carica, e vale il preLancio di sempre)
      const pre = engine.natpfCarica?.actor === actor && !lancioNoto(engine, actor) ? engine.natpfCarica.dur : MOV.preLancio;
      if (tl >= 0 && tl < pre) tr += (rilascio(c) - tr)*liscio(1 - tl/pre);
      if (st.clip !== c) passaA(st, c, tr); else st.t = tr;
      st.fase = 'battuta'; st.corto = 0;
    } else if (ph === 'SERVE_TOSS' && batte && C.servizio){
      // lancio: la clip va verso l'impatto e ci arriva quando la palla è al colmo (la CPU batte lì), a tratti (il trofeo si
      // accorcia, lo swing quasi niente); all'inizio accelera (la palla di chi gioca parte quando la clip è ancora nell'attesa)
      const c = C.servizio, T = trattiServizio(c), fine = c.fasi.contatto - MOV.attesaImpatto;
      if (st.clip !== c) passaA(st, c, Math.max(c.fasi.pronto, Math.min(rilascio(c), st.t)));
      if (st.fase !== 'lancio'){
        st.fase = 'lancio'; st.lancioT = 0;
        // chi gioca lancia quando vuole: invece di far correre a 4 volte il movimento che precede il lancio, la posa va al
        // rilascio della palla con la molla (circa 0,2 s) e la clip riparte da lì
        if (!lancioNoto(engine, actor) && st.t < rilascio(c)){ st.t = rilascio(c); forza = true; }
      }
      st.lancioT += h; st.atteso = lancioNoto(engine, actor);
      // (B98: s al colpo dalla palla di riferimento: con il colpo in discesa il lancio dura di più e la clip va al suo passo)
      const tau = Math.max(0.03, (b?.vel ? pallaServizio(b).vy : 0)/LANCIO.g - (lancioNoto(engine, actor) ? MOV.colpoServizio : MOV.colpoUmano));
      const t1 = avanza(T, st.t, fine, tau, MOV.lancioMax, h);
      st.t += (t1 - st.t)*liscio(c01(st.lancioT/0.08 + 0.15));
      st.corto = 0;
    } else if (pv.ok && pv.tau > -MOV.abbandono && Math.abs(pv.x) < MOV.portata){
      const c = C[latoPv], T = trattiPrep(c), fine = c.fasi.contatto - MOV.attesaImpatto, W0 = pesoResto(T, T.k[0], fine, 0);
      if (pv.tau < W0){
        const corto = Math.abs(actor.pos.z) < MOV.voleeZ ? 1 : 0;
        if (st.fase !== 'prepara'){ parti(st, c, T, fine, pv.tau, corto); st.fase = 'prepara'; }
        else if (st.clip !== c){
          // cambio di lato a preparazione avviata: solo se la previsione lo dice da MOV.cambioLato secondi e c'è ancora tempo;
          // la clip di prima esce mentre entra l'altra
          st.altroLato += h;
          if (st.altroLato > MOV.cambioLato && pv.tau > 0.05) parti(st, c, T, fine, pv.tau, corto);
          // (intanto la clip di prima non si ferma: va avanti verso il suo impatto)
          else if (st.clip){ const Ta = trattiPrep(st.clip); st.t = avanza(Ta, st.t, st.clip.fasi.contatto - MOV.attesaImpatto, Math.max(0, pv.tau), MOV.rateMax, h, st.mix); }
        } else st.altroLato = 0;
        st.tPrep += h;
        if (st.clip === c){
          st.mix += (mixTratti(T, st.t, fine, pv.tau) - st.mix)*Math.min(1, h*4);
          // indietro sul tempo (la CPU va incontro alla palla, la palla arriva prima del previsto): lo swing in avanti si gioca
          // comunque per intero; si salta (con la molla) il resto del ricciolo, dove la racchetta è già dietro
          // (audit per il lancio) Lo swing in avanti va al TEMPO VERO e arriva alla posa dell'impatto nel fotogramma in cui
          // arriva la palla: prima frenava negli ultimi 0,04 s e la racchetta aspettava ferma lo swing del motore, poi saltava
          // sulla palla. Il tratto prima (giro, ricciolo) si accorcia o si allunga per arrivare all'inizio dello swing quando
          // manca giusto il tempo dello swing. Colpo non atteso (telefono, gesto non ancora fatto): come se cadesse più tardi
          const sw = T.k[2], tSw = fine - sw, atteso = colpoAtteso(engine, actor), tau = pv.tau + (atteso ? 0 : MOV.gestoTardi);
          st.atteso = atteso;
          if (st.t < sw){
            if (tau <= tSw + h){ if (st.t < sw - 0.02) forza = true; st.t = sw; }
            else st.t = avanza(T, st.t, sw, tau - tSw, MOV.rateMax, h, st.mix, false);
          }
          if (st.t >= sw && st.t < fine && h > 0){
            // (il colpo si vede nel primo fotogramma dopo l'arrivo, con lo swing del motore già un fotogramma oltre `fine`: da
            // qui al colpo mancano `fot` fotogrammi, e nell'ultimo prima del colpo la clip è a `fine`)
            const fot = Math.max(0, Math.ceil(tau/h - 1e-6)), resto = fine - st.t;
            if (fot <= 1){ if (resto > MOV.swingMax*h + 0.02) forza = true; st.t = fine; }
            else {
              // (indietro di più di quanto si recupera: il resto si salta con la molla, come faceva il ricciolo)
              let r = resto/(fot*h);
              if (r > MOV.swingMax){ if (resto - MOV.swingMax*fot*h > 0.02) forza = true; st.t = fine - MOV.swingMax*fot*h; r = MOV.swingMax; }
              st.t = Math.min(fine, st.t + r*h);
            }
          }
        }
      } else if (st.fase === 'prepara') st.fase = 'base';
    } else if (st.fase !== 'base') st.fase = 'base';
  }
  st.swing = swing;
  // (audit per il lancio) palla bassa: il bacino scende nella preparazione e resta giù nel colpo (metri del riferimento)
  { const Bs = MOV.basso, ky = Math.max(1e-3, k*Math.abs(actor.root.scale?.y || 1));
    const v = st.fase === 'prepara' && pv.ok ? Bs.giu*liscio(c01((Bs.da - pv.yc)/(Bs.da - Bs.a)))/ky : st.fase === 'colpo' ? st.basso : 0;
    st.basso = ok ? st.basso + (v - st.basso)*Math.min(1, dt*(v > st.basso ? Bs.entra : Bs.esce)) : v; }
  let fase = st.fase, clip = st.clip;
  const dentro = fase !== 'base' && !!clip;
  const wv = dentro ? 1 : 0, rate = dentro ? MOV.entra : MOV.esce;
  st.w = ok ? st.w + (wv - st.w)*Math.min(1, dt*rate) : wv;
  if (!dentro && st.w < 0.004){ st.w = 0; if (fase === 'base') st.clip = clip = null; }
  // dopo il colpo il tempo della clip continua anche mentre sfuma (ritorno), sempre più piano verso la fine
  if (!dentro && clip && ok) st.t = Math.min(clip.dur, st.t + dt*Math.max(0.05, liscio(c01((clip.dur - st.t)/0.25))));
  st.cortoV = ok ? st.cortoV + ((st.corto ? 1 : 0) - st.cortoV)*Math.min(1, dt*8) : (st.corto ? 1 : 0);
  // la clip che esce: il suo tempo continua (piano se era una preparazione), il suo peso cala fino a zero in MOV.sfuma
  if (st.clip0){ st.u0 += h; st.t0 = Math.min(st.clip0.dur, st.t0 + h*st.r0*Math.max(0.05, liscio(c01((st.clip0.dur - st.t0)/0.25)))); if (st.u0 >= st.sfumaT || !ok) st.clip0 = null; }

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
  // chi risponde al servizio: più largo, più basso, busto avanti; mentre la palla del lancio sale entra di un passo
  const RS = MOV.risposta, riV = (ph === 'SERVE_STANCE' || ph === 'SERVE_TOSS') && altroBatte ? 1 : 0;
  st.ricevi = ok ? st.ricevi + (riV - st.ricevi)*Math.min(1, dt*(riV ? 2.5 : 2)) : riV;
  const avV = ph === 'SERVE_TOSS' && altroBatte ? RS.passo*liscio(c01((engine.phaseTimer || 0)/0.45)) : 0;
  st.avanti = ok ? st.avanti + (avV - st.avanti)*Math.min(1, dt*(avV > st.avanti ? 8 : 1.5)) : avV;
  const ri = st.ricevi, fi = actor.sideSign > 0 ? 0 : 2.1;
  // split-step: al colpo di chi sta dall'altra parte (natpf_contatto_visivo.notaLancio lo annota; qui solo si legge) e, se il
  // colpo si può prevedere, poco prima: il servizio dal colmo del lancio, nello scambio dall'arrivo della palla all'altro
  const L = engine?.natpfLancio, chi = L?.bound;
  const puoSplit = fase === 'base' || fase === 'chiusura' || (fase === 'prepara' && st.tPrep < 0.2), recente = now - st.splitIni < 0.45;
  let split = false;
  if (ph === 'RALLY' && chi && chi !== actor && L.at !== st.splitAt && Math.sign(chi.sideSign || 1) !== Math.sign(actor.sideSign || 1) && now - L.at < 0.12){ st.splitAt = L.at; split = puoSplit && !recente; }
  if (ph === 'SERVE_TOSS' && altroBatte && b?.vel && pallaServizio(b).vy/LANCIO.g < MOV.splitAnticipo + (lancioNoto(engine, servente) ? MOV.colpoServizio : MOV.colpoUmano)){
    const id = now - (engine.phaseTimer || 0);
    if (Math.abs(id - st.splitToss) > 0.05){ st.splitToss = id; split = split || !recente; }
  }
  if (ph === 'RALLY' && b?.inPlay !== false && L && L.at !== st.splitPalla){
    const su = actor.sideSign > 0;
    if (colpoVicino(engine, su ? engine.opponent : engine.player) || (engine.isDoubles && colpoVicino(engine, su ? engine.opponentPartner : engine.playerPartner))){ st.splitPalla = L.at; split = split || (puoSplit && !recente); }
  }
  if (split && splitStepAcceso){ st.split = PASSI.splitT + 0.22; st.splitIni = now; }
  if (st.split > 0 && ok) st.split = Math.max(0, st.split - dt);
  // dopo il volo dello split il bacino scende (ginocchia) e risale
  const dopo = st.split > 0 && st.split < 0.22 ? Math.sin(Math.PI*(1 - st.split/0.22)) : 0;
  const largo = PASSI.larghezza + RS.largo*ri + (st.split > 0 ? PASSI.largoSplit : 0) + (PASSI.larghezzaCorsa - PASSI.larghezza)*Math.max(corsaLato, Math.min(1, Math.abs(lvz)/3.5));
  // posti dei piedi nel sistema della radice: sulla linea delle anche (girata col bacino), larghi `largo`
  const cg = Math.cos(st.giro), sg = Math.sin(st.giro), kk = k;
  st.nomi[0][0] = (B[0] + cg*largo/2)*kk; st.nomi[0][1] = (B[2] - sg*largo/2 - 0.02 + st.avanti)*kk;
  st.nomi[1][0] = (B[0] - cg*largo/2)*kk; st.nomi[1][1] = (B[2] + sg*largo/2 - 0.02 + st.avanti)*kk;
  // peso dei piedi della clip: pieno da fermi, niente in corsa (allora le gambe corrono e il busto prepara il colpo); all'inizio
  // della preparazione le gambe restano quelle dei passi (split-step, primo passo)
  const fermo = 1 - Math.min(1, Math.max(0, (vel - 0.5)/1.3));
  const wgV = st.w*fermo*(fase === 'prepara' && (st.tPrep < 0.12 || st.split > 0.22) ? 0 : 1);
  st.wg = ok ? st.wg + (wgV - st.wg)*Math.min(1, dt*9) : wgV;
  const ax = actor.pos.x, az = actor.pos.z;
  // (gambe corte: passi più corti; chi risponde al servizio sposta i piedi anche di poco, per allargarsi e per entrare)
  passi(st.passi, ax, az, cs, sn, sx, sz, st.nomi, st.vx, st.vz, h, split, Math.min(1.3, k), PASSI.soglia*(1 - 0.6*ri));
  // bacino della base: più basso in corsa, dopo lo split e in risposta (con un molleggio), ondeggia con i passi
  const aria = (st.passi.p[0].aria ? Math.sin(Math.PI*st.passi.p[0].u) : 0) + (st.passi.p[1].aria ? Math.sin(Math.PI*st.passi.p[1].u) : 0);
  const molla = RS.molla*ri*(0.5 - 0.5*Math.cos(2*Math.PI*RS.fMolla*now + fi))*(1 - c01(st.avanti/RS.passo));
  const giu = 0.075*corsa + PASSI.splitGiu*dopo - (st.split > 0.22 ? PASSI.splitSu*Math.sin(Math.PI*(st.split - 0.22)/PASSI.splitT) : 0) - 0.012*aria*corsa + RS.giu*ri + molla;
  st.giu = giu;
  for (let g = 0; g < NG; g++){ if (g === G.lank || g === G.rank || g === G.ltoe || g === G.rtoe || g === G.lkn || g === G.rkn) continue; B[g*3 + 1] -= giu; B[g*3 + 2] += st.avanti; }
  // busto in avanti nella corsa verso la rete, indietro all'indietro (poco); in risposta più avanti
  { const a = Math.abs(lvz) > 0.5 ? Math.max(-0.08, Math.min(0.14, lvz*0.03)) : 0, ar = a + RS.avanti*ri; if (ar) for (const g of ALTI) B[g*3 + 2] += ar*(B[g*3 + 1] - B[1]); }

  // --- clip: quella attiva e quella che esce
  const J = st.J, Cl = st.cl, C0 = st.cl0, clip0 = st.clip0;
  const fade0 = clip0 ? 1 - liscio(c01(st.u0/st.sfumaT)) : 0, w0e = st.w0*fade0;
  // la nuova pesa poco finché la vecchia pesa ancora (niente pose opposte mescolate a metà)
  const cap = liscio(c01(1 - 2.5*w0e));
  let f1 = 1;
  if (clip){
    campionaClip(clip, st.t, Cl);
    // impatto DAVANTI al corpo. Nella clip le corde incontrano la palla a `avantiClip` m davanti all'origine; il motore fa
    // colpire chi gioca con la palla a soli 0,2–0,5 m davanti a sé (la CPU a cpuImpatto()): il corpo si disegna più indietro
    // di quanto manca (al più MOV.arretraMax), deciso nella preparazione e raggiunto con continuità
    const avantiClip = contattoClip(clip).wr[2] + 0.13, vuole = clip.nome === 'servizio' ? 0 : !pv.ok || fase !== 'prepara' ? null : Math.max(-MOV.arretraMax, Math.min(0, pv.z/Math.abs(sz)/k - avantiClip));
    if (vuole != null) st.arretra = !ok ? vuole : st.arretra + (vuole - st.arretra)*Math.min(1, dt*(st.wLast < 0.15 ? 12 : 5));
    racchettaClip(clip, st.t, st.dir1, st.face1);
    // colpo corto (volée): la clip pesa meno lontano dall'impatto; preparazione con poco tempo: gesto più corto, pieno all'impatto
    const F = clip.fasi, d = st.t - F.contatto, fc = 1 + (0.42 + 0.4*Math.exp(-(d/0.12)*(d/0.12)) - 1)*st.cortoV;
    const K = trattiPrep(clip).k, fa = st.amp + (1 - st.amp)*liscio(c01((st.t - K[2] + 0.1)/(K[3] - K[2] + 0.1)));
    f1 = Math.min(fc, fa);
  }
  if (!clip && !clip0) st.arretra = ok ? st.arretra*Math.max(0, 1 - dt*5) : 0;
  if (st.arretra) for (let g = 0; g < NG; g++) Cl[g*3 + 2] += st.arretra;
  if (clip0){ campionaClip(clip0, st.t0, C0); racchettaClip(clip0, st.t0, st.dir0, st.face0); if (st.arretra) for (let g = 0; g < NG; g++) C0[g*3 + 2] += st.arretra; }
  const wc = clip ? liscio(c01(st.w))*cap : 0;
  const wu1 = wc*f1, wl1 = clip ? liscio(c01(st.wg))*cap*(0.5 + 0.5*f1) : 0;
  const wu0 = clip0 ? st.wu0*fade0 : 0, wl0 = clip0 ? st.wl0*fade0 : 0;
  st.wLast = wc + w0e; st.wuLast = wu1 + wu0; st.wlLast = wl1 + wl0;
  // bacino: posizione con il peso dei piedi (wl), tutto il resto riferito al bacino con il peso della clip (wu)
  const bx = B[0], by = B[1], bz = B[2];
  const px = bx + (Cl[0] - bx)*wl1 + (C0[0] - bx)*wl0, pz = bz + (Cl[2] - bz)*wl1 + (C0[2] - bz)*wl0;
  const py = by + (Cl[1] - by)*Math.max(wl1, wu1*0.6) + (clip0 ? (C0[1] - by)*Math.max(wl0, wu0*0.6) : 0);
  for (let g = 0; g < NG; g++){
    const o = g*3;
    for (let q = 0; q < 3; q++){
      const rb = B[o + q] - B[q];
      J[o + q] = (q === 0 ? px : q === 1 ? py : pz) + rb + (clip ? ((Cl[o + q] - Cl[q]) - rb)*wu1 : 0) + (clip0 ? ((C0[o + q] - C0[q]) - rb)*wu0 : 0);
    }
  }
  // (audit per il lancio: palla bassa, il corpo scende sulle gambe; i piedi restano a terra, le ginocchia scendono a metà)
  if (st.basso > 1e-4) for (let g = 0; g < NG; g++){ if (g === G.lank || g === G.rank || g === G.ltoe || g === G.rtoe) continue; J[g*3 + 1] -= st.basso*(g === G.lkn || g === G.rkn ? 0.5 : 1); }
  for (let i = 0; i < NG*3; i++) J[i] *= k;
  // piedi: quelli dei passi (mondo) e quelli delle clip, con il peso dei piedi; in mezzo un filo di alzata
  const S = st.passi.loc, wl = wl1 + wl0, mezzo = Math.sin(Math.PI*c01(wl));
  for (const [i, ank, toe] of PIEDI){
    let cxk = 0, cyk = 0, czk = 0, tdx = 0, tdz = 0;
    if (wl > 1e-6){
      const a1 = wl1/wl, a0 = wl0/wl;
      cxk = ((clip ? Cl[ank*3]*a1 : 0) + (clip0 ? C0[ank*3]*a0 : 0))*k; cyk = ((clip ? Cl[ank*3 + 1]*a1 : 0) + (clip0 ? C0[ank*3 + 1]*a0 : 0))*k; czk = ((clip ? Cl[ank*3 + 2]*a1 : 0) + (clip0 ? C0[ank*3 + 2]*a0 : 0))*k;
      tdx = ((clip ? (Cl[toe*3] - Cl[ank*3])*a1 : 0) + (clip0 ? (C0[toe*3] - C0[ank*3])*a0 : 0))*k; tdz = ((clip ? (Cl[toe*3 + 2] - Cl[ank*3 + 2])*a1 : 0) + (clip0 ? (C0[toe*3 + 2] - C0[ank*3 + 2])*a0 : 0))*k;
    }
    const qy = P0[ank*3 + 1]*k + S[i][1];
    const fx = S[i][0] + (cxk - S[i][0])*wl, fz = S[i][2] + (czk - S[i][2])*wl, dist = wl > 1e-6 ? Math.hypot(cxk - S[i][0], czk - S[i][2]) : 0;
    const fy = qy + (cyk - qy)*wl + Math.min(0.07, dist*0.35)*mezzo;
    // punta: quella della clip (verso del piede) o, nei passi, avanti dove guarda il bacino
    const lp = (P0[toe*3 + 2] - P0[ank*3 + 2])*k || 0.12*k;
    const bdx = (P0[toe*3] - P0[ank*3])*k*Math.cos(st.giro) + lp*Math.sin(st.giro), bdz = lp*Math.cos(st.giro) - (P0[toe*3] - P0[ank*3])*k*Math.sin(st.giro);
    J[ank*3] = fx; J[ank*3 + 1] = fy; J[ank*3 + 2] = fz;
    J[toe*3] = fx + bdx + (tdx - bdx)*wl; J[toe*3 + 1] = Math.max(0.02*k, fy - P0[ank*3 + 1]*k + P0[toe*3 + 1]*k); J[toe*3 + 2] = fz + bdz + (tdz - bdz)*wl;
  }
  // gambe alla portata: se una caviglia è più lontana dall'anca della gamba (passo lungo, corsa) il bacino scende. Prima
  // scendeva di colpo di quanto serve: ora una molla lo porta giù un poco prima (con un margine) e il limite vero vale solo
  // se la molla non è arrivata
  { const Lg = C.dritto.gamba*k*0.975, Lm = Lg*0.96; let serve = 0, vuole = 0;
    for (const [hp, a] of GAMBE){
      const dx = Math.hypot(J[a*3] - J[hp*3], J[a*3 + 2] - J[hp*3 + 2]), dy = J[hp*3 + 1] - J[a*3 + 1];
      if (dx*dx + dy*dy > Lg*Lg) serve = Math.max(serve, dy - Math.sqrt(Math.max(0, Lg*Lg - dx*dx)));
      if (dx*dx + dy*dy > Lm*Lm) vuole = Math.max(vuole, dy - Math.sqrt(Math.max(0, Lm*Lm - dx*dx)));
    }
    serve = Math.min(serve, 0.18*k); vuole = Math.min(vuole, 0.15*k);
    if (ok){ const om = 28, e = Math.exp(-om*dt), j0 = st.cala - vuole, j1 = st.calaV + om*j0; st.cala = vuole + e*(j0 + j1*dt); st.calaV = e*(st.calaV - j1*om*dt); }
    else { st.cala = vuole; st.calaV = 0; }
    if (st.cala < serve){ st.cala = serve; st.calaV = Math.max(0, st.calaV); }
    if (st.cala > 1e-4) for (let g = 0; g < NG; g++){ if (g === G.lank || g === G.rank || g === G.ltoe || g === G.rtoe) continue; J[g*3 + 1] -= st.cala; }
  }
  // finché comandano i piedi della clip, i passi ripartono da lì (niente scatto quando la clip lascia). B86 fluidità: solo
  // quando comandano del tutto: a metà (prima da 0,6) ripiantare i passi sul piede mescolato lo faceva saltare verso la clip
  if (wl > 0.97) piantaQui(st.passi, ax, az, cs, sn, sx, sz, J[G.lank*3], J[G.lank*3 + 2], J[G.rank*3], J[G.rank*3 + 2]);
  // attesa viva: il peso che va da un piede all'altro e il respiro (più in risposta), da fermi e fuori dai colpi
  { const V = MOV.vita, vw = fermo*(fase === 'base' || fase === 'battuta' ? 1 : 1 - liscio(c01(st.w)))*k;
    if (vw > 1e-4){
      const dx = (V.dondolo + RS.dondolo*ri)*Math.sin(2*Math.PI*V.fDondolo*now + fi)*vw, dy = V.respiro*Math.sin(2*Math.PI*V.fRespiro*now + 1.3 + fi)*vw;
      for (let g = 0; g < NG; g++){ if (!NON_PIEDE[g*3] || g === G.lkn || g === G.rkn) continue; J[g*3] += dx; }
      for (const g of ALTI) J[g*3 + 1] += dy;
    }
  }

  // --- salti di posa assorbiti con una molla (B86 fluidità). Se la posa grezza accelera troppo tra due fotogrammi (cambio
  // di tempo della clip, colpo fuori tempo, lancio di chi gioca) lo scarto da dove sarebbe andata va nella molla: la posa
  // continua con la sua velocità e raggiunge quella nuova in circa 0,2 s, senza scatti né di posizione né di velocità.
  // I piedi no: restano dove sono piantati.
  let assorbito = false;
  { const O = st.off, V = st.offV, G1 = st.g1, G2 = st.g2;
    if (!ok || !st.haPrima || st.nG === 0){ O.fill(0); V.fill(0); st.nG = 0; st.dopoSalto = false; }
    else {
      const om = st.om, e = Math.exp(-om*dt);
      for (let i = 0; i < NG*3; i++){ const j0 = O[i], j1 = V[i] + om*j0; O[i] = e*(j0 + j1*dt); V[i] = e*(V[i] - j1*om*dt); }
    }
    if (ok && st.nG >= 2 && st.dopoSalto){
      // il fotogramma dopo il salto: ora si sa la velocità della posa nuova; la molla parte dalla velocità di prima
      for (let i = 0; i < NG*3; i++) V[i] -= (J[i] - G1[i])/dt - st.vPre[i];
      st.dopoSalto = false;
    } else if (ok && st.nG >= 2){
      const r = dt/st.dt1, lim = MOV.saltoAcc*k*(fase === 'colpo' ? 2 : 1)*dt*dt;
      let mx = 0;
      for (const g of RILEVA){ const o = g*3; const d = Math.hypot(J[o] - G1[o] - (G1[o] - G2[o])*r, J[o + 1] - G1[o + 1] - (G1[o + 1] - G2[o + 1])*r, J[o + 2] - G1[o + 2] - (G1[o + 2] - G2[o + 2])*r); if (d > mx) mx = d; }
      if (forza || mx > lim){
        for (let i = 0; i < NG*3; i++){ const d = J[i] - G1[i] - (G1[i] - G2[i])*r; O[i] -= d; st.vPre[i] = (G1[i] - G2[i])/st.dt1; }
        st.eta = 0; st.dopoSalto = true; st.om = forza ? MOV.mollaForte : MOV.molla; assorbito = forza;
      }
    }
    G2.set(G1); G1.set(J); st.nG++; if (ok) st.dt1 = dt;
    // (piedi: solo per la parte che viene dalle clip; quelli dei passi sono piantati)
    for (let i = 0; i < NG*3; i++) J[i] += NON_PIEDE[i] ? O[i] : O[i]*wl;
  }
  if (ok) st.eta += dt;
  st.haPrima = true;
  // (audit per il lancio) braccia e spalle come saranno nell'istante del colpo, con i pesi e la molla di adesso: chi disegna
  // sposta il percorso della mano perché in quell'istante le corde siano sulla palla (natpf_mascot_rig, natpf_movenze_toy)
  { const Jc = st.Jc, Kc = clip ? contattoClip(clip).J : null;
    for (const g of BRACCIA_C){ const o = g*3; for (let q = 0; q < 3; q++) Jc[o + q] = J[o + q] + (Kc ? ((Kc[o + q] - Kc[q]) - (Cl[o + q] - Cl[q]))*wu1*k : 0); }
    // (bacino: si sposta con il peso dei piedi e sale o scende come sopra)
    const wy = Math.max(wl1, wu1*0.6);
    for (let q = 0; q < 3; q++) Jc[q] = J[q] + (Kc ? (Kc[q] + (q === 2 ? st.arretra : 0) - Cl[q])*(q === 1 ? wy : wl1)*k : 0); }

  // --- mira: la mano va verso il punto in cui arriverà la palla nell'ultimo tratto della preparazione
  const M = st.mira;
  // (audit per il lancio: la quota è quella da cui il motore farà ripartire la palla, pv.yc; il peso è pieno poco prima dell'arrivo)
  const miro = fase === 'prepara' && pv.ok;
  if (miro){ M.x = pv.x/Math.abs(sx); M.y = pv.yc/Math.abs(actor.root.scale?.y || 1); M.z = pv.zc/Math.abs(sz); }
  // (audit per il lancio, §2) servizio: la mano va verso la palla disegnata nell'istante in cui si batterà (la CPU lo sa, chi
  // gioca di solito un poco prima del colmo: natpf_contatto_visivo.saltoVoluto), nel sistema della radice in cima al salto.
  // Prima nel colpo pugno e racchetta saltavano sulla posa in linea (gomito da 123° a 180° e indietro a 46° in tre fotogrammi)
  const SV = fase === 'lancio' && batte && b?.pos && b.vel && contattoAttivo() ? servizioVisto(engine) : null, miroS = !!SV?.ok && SV.chi === actor;
  if (miroS){
    const v = saltoVoluto(engine, actor, SV), sg = actor.pos.z > 0 ? -1 : 1, mm = sx < 0 ? -1 : 1;
    M.x = sg*mm*(b.pos.x + b.vel.x*v.tau - ax)/Math.abs(sx); M.z = sg*(b.pos.z + b.vel.z*v.tau - az)/Math.abs(sz);
    M.y = (v.y - (actor.pos.y || 0) - v.h)/Math.abs(actor.root.scale?.y || 1);
    M.w = liscio(c01((MOV.mira - v.tau)/(MOV.mira - MOV.miraPiena)));
  }
  else if (miro && pv.tau < MOV.mira) M.w = liscio(c01((MOV.mira - pv.tau)/(MOV.mira - MOV.miraPiena)));
  else if (fase !== 'colpo') M.w = ok ? Math.max(0, M.w - dt*8) : 0;
  const cc = clip || clip0;
  if (cc){ const c = contattoClip(cc), o = st.cont; for (const q of CONT_VOCI){ for (let i = 0; i < 3; i++) o[q][i] = c[q][i]*k; o[q][2] += st.arretra*k; } st.contatto = o; st.braccio = cc.braccio; }
  else { st.contatto = null; st.braccio = C.dritto.braccio; }
  // racchetta: verso e piatto della posa d'attesa e delle clip, con i loro pesi
  // (per rotazione, non sommando i versi: due versi quasi opposti sommati si annullano e la racchetta girava di colpo)
  { const D = st.dir, Fc = st.face, wc1 = clip ? wu1 : 0, wc0 = clip0 ? wu0 : 0, wcl = Math.min(1, wc1 + wc0);
    D[0] = 0.25; D[1] = 0.7; D[2] = 0.65; normalizza(D); Fc[0] = 1; Fc[1] = 0; Fc[2] = -0.35; normalizza(Fc);
    if (wcl > 1e-5){
      const a = wc1 + wc0 > 1e-9 ? wc1/(wc1 + wc0) : 1;
      if (clip && clip0){ ruotaVerso(st.dir0, st.dir1, a, _vd); ruotaVerso(st.face0, st.face1, a, _vf); }
      else if (clip){ _vd[0] = st.dir1[0]; _vd[1] = st.dir1[1]; _vd[2] = st.dir1[2]; _vf[0] = st.face1[0]; _vf[1] = st.face1[1]; _vf[2] = st.face1[2]; }
      else { _vd[0] = st.dir0[0]; _vd[1] = st.dir0[1]; _vd[2] = st.dir0[2]; _vf[0] = st.face0[0]; _vf[1] = st.face0[1]; _vf[2] = st.face0[2]; }
      // (audit per il lancio) verso e piatto come saranno nell'istante del colpo (stessa mescola, con la clip attiva al suo impatto)
      { const DC = st.dirC, FC = st.faceC, cK = clip ? contattoClip(clip) : null;
        if (cK && clip0){ ruotaVerso(st.dir0, cK.dir, a, DC); ruotaVerso(st.face0, cK.face, a, FC); }
        else if (cK){ DC[0] = cK.dir[0]; DC[1] = cK.dir[1]; DC[2] = cK.dir[2]; FC[0] = cK.face[0]; FC[1] = cK.face[1]; FC[2] = cK.face[2]; }
        else { DC[0] = _vd[0]; DC[1] = _vd[1]; DC[2] = _vd[2]; FC[0] = _vf[0]; FC[1] = _vf[1]; FC[2] = _vf[2]; }
        ruotaVerso(D, DC, wcl, DC); ruotaVerso(Fc, FC, wcl, FC); }
      ruotaVerso(D, _vd, wcl, D); ruotaVerso(Fc, _vf, wcl, Fc);
    } else { for (let i = 0; i < 3; i++){ st.dirC[i] = D[i]; st.faceC[i] = Fc[i]; } }
    // ... e nei salti voluti (lancio di chi gioca, swing che arriva prima, cambio di tempo della clip) anche il verso della
    // racchetta raggiunge il nuovo con la stessa molla
    const Rr = st.r1, R2 = st.r2, O = st.rOff, V = st.rOffV, RS = st.rSegue;
    if (!ok || st.nR === 0){ O.fill(0); V.fill(0); st.nR = 0; st.rDopo = false; RS.on = false; }
    else { const om = st.om, e = Math.exp(-om*dt); for (let i = 0; i < 6; i++){ const j0 = O[i], j1 = V[i] + om*j0; O[i] = e*(j0 + j1*dt); V[i] = e*(V[i] - j1*om*dt); } }
    for (let i = 0; i < 3; i++){ _vr6[i] = D[i]; _vr6[i + 3] = Fc[i]; }
    // (audit per il lancio, §5 cambio di lato tardi: due clip girate dalle parti opposte e la posa d'attesa mescolate danno
    // versi quasi opposti, e il piano in cui ruotaVerso gira cambia di colpo: la racchetta girava di 100–140° in un fotogramma.
    // Se nella preparazione il verso o il piatto saltano di più di MOV.giroSalto radianti rispetto a dove andavano, la
    // differenza tra la racchetta che si vedeva e quella nuova resta come rotazione e si chiude a MOV.giroVel rad/s, mentre il
    // resto del gesto va avanti; i movimenti lisci, anche veloci (lo swing), e gli altri salti come prima. Solo con il contatto
    // visivo, come la mira: le movenze da sole restano com'erano)
    let giro = false;
    if (ok && st.nR >= 2 && !st.rDopo && MOV.giroSalto > 0 && fase === 'prepara' && contattoAttivo()){ const r = dt/st.dt1; let a = 0, b = 0;
      for (let i = 0; i < 3; i++){ a += (Rr[i] + (Rr[i] - R2[i])*r)*_vr6[i]; b += (Rr[i + 3] + (Rr[i + 3] - R2[i + 3])*r)*_vr6[i + 3]; }
      const la = Math.hypot(Rr[0] + (Rr[0] - R2[0])*r, Rr[1] + (Rr[1] - R2[1])*r, Rr[2] + (Rr[2] - R2[2])*r) || 1, lb = Math.hypot(Rr[3] + (Rr[3] - R2[3])*r, Rr[4] + (Rr[4] - R2[4])*r, Rr[5] + (Rr[5] - R2[5])*r) || 1;
      giro = Math.max(Math.acos(Math.max(-1, Math.min(1, a/la))), Math.acos(Math.max(-1, Math.min(1, b/lb)))) > MOV.giroSalto; }
    if (giro){}
    else if (ok && st.nR >= 2 && st.rDopo){ for (let i = 0; i < 6; i++) V[i] -= (_vr6[i] - Rr[i])/dt - st.rVPre[i]; st.rDopo = false; }
    else if (ok && st.nR >= 2 && assorbito){ const r = dt/st.dt1; for (let i = 0; i < 6; i++){ O[i] -= _vr6[i] - Rr[i] - (Rr[i] - R2[i])*r; st.rVPre[i] = (Rr[i] - R2[i])/st.dt1; } st.rDopo = true; }
    R2.set(Rr); Rr.set(_vr6); st.nR++;
    for (let i = 0; i < 3; i++){ D[i] += O[i]; Fc[i] += O[i + 3]; st.dirC[i] += O[i]; st.faceC[i] += O[i + 3]; }
    normalizza(D); normalizza(Fc); normalizza(st.dirC); normalizza(st.faceC);
    const DC = st.dirC, FC = st.faceC, q = RS.q, qC = RS.qC, vis = st.rVis;
    if (giro){ _vd[0] = vis[0]; _vd[1] = vis[1]; _vd[2] = vis[2]; _vf[0] = vis[3]; _vf[1] = vis[4]; _vf[2] = vis[5]; rotTerne(D, Fc, _vd, _vf, q);
      _vd[0] = vis[6]; _vd[1] = vis[7]; _vd[2] = vis[8]; _vf[0] = vis[9]; _vf[1] = vis[10]; _vf[2] = vis[11]; rotTerne(DC, FC, _vd, _vf, qC); RS.on = true; }
    else if (RS.on){ const m = MOV.giroVel*dt; q[3] = Math.max(0, q[3] - m); qC[3] = Math.max(0, qC[3] - m); RS.on = q[3] > 0 || qC[3] > 0; }
    // (verso e piatto all'impatto, con cui chi disegna mira, allo stesso modo)
    if (RS.on){ giraAsse(q, D); giraAsse(q, Fc); giraAsse(qC, DC); giraAsse(qC, FC); }
    for (let i = 0; i < 3; i++){ st.rVis[i] = D[i]; st.rVis[i + 3] = Fc[i]; st.rVis[i + 6] = DC[i]; st.rVis[i + 9] = FC[i]; }
  }
  st.appoggi = clip && wl1 >= wl0 ? appoggiClip(clip, st.t) : clip0 ? appoggiClip(clip0, st.t0) : clip ? appoggiClip(clip, st.t) : 3;
  st.dueMani = clip && wu1 >= wu0 ? clip.dueMani : clip0 ? clip0.dueMani : false;
  // sguardo: la testa resta verso la palla (imbardata nel sistema canonico, limitata)
  { let sgv = 0;
    if (b?.pos && ph === 'RALLY'){ const dx = b.pos.x - ax, dz = b.pos.z - az, lx = (dx*cs - dz*sn)/sx, lz = (dx*sn + dz*cs)/sz; if (lz > 0.3) sgv = Math.max(-0.9, Math.min(0.9, Math.atan2(lx, lz))); }
    st.sguardo = ok ? st.sguardo + (sgv - st.sguardo)*Math.min(1, dt*9) : sgv; }
  // mano libera sulla racchetta: in attesa e nel rovescio a due mani (clip.presa2, o il ripiego clip.dueMani); libera nel dritto e nel servizio
  // (dritto: la sinistra accompagna la racchetta nel giro delle spalle, poi si stacca e indica la palla; servizio: lancia)
  // (con una molla: quando il tempo della clip salta, per esempio al lancio di chi gioca, la mano libera non salta con lui)
  { const fv = Math.max(0, 1 - libera(clip, st.t, wu1) - libera(clip0, st.t0, wu0));
    if (ok && st.attivo){ const om = 18, e = Math.exp(-om*dt), j0 = st.freeW - fv, j1 = st.freeV + om*j0; st.freeW = Math.min(1, Math.max(0, fv + e*(j0 + j1*dt))); st.freeV = e*(st.freeV - j1*om*dt); }
    else { st.freeW = fv; st.freeV = 0; } }
  st.ora = now; st.attivo = true; st.lato = clip ? clip.nome : clip0 ? clip0.nome : null;
  return st;
}

// ---------------------------------------------------------------------------------------------------------------
// MISURE di una posa (per le prove): imbardata di bacino e spalle (radianti; 0 = guarda la rete, > 0 verso la sua sinistra)
export const imbardata = (J, sin, des) => Math.atan2(-(J[sin*3 + 2] - J[des*3 + 2]), J[sin*3] - J[des*3]);
export const imbardataBacino = J => imbardata(J, G.lhip, G.rhip), imbardataSpalle = J => imbardata(J, G.lsh, G.rsh);
