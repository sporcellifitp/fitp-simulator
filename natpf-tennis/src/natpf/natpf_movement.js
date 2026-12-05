// B32 · Tappa 3.2 del rapporto docs/b16/rapporto-gameplay.md (miglioramento 7, M7, MOV-5 e MOV-9): movimento con
// accelerazione e frenata e colpi in corsa per chi gioca contro la CPU. Misure e scelte: docs/b32/movimento.md.
//
// Prima: il personaggio di chi gioca partiva a velocità piena nell'istante del colpo della CPU, cambiava verso
// all'istante, si fermava di colpo e aspettava fermo: arrivava su quasi tutto e non colpiva mai in corsa (la CPU invece
// accelera e frena da ottobre: natpf_skill.cpuStep, natpf_legend.legendStep). Ora, solo per chi gioca contro la CPU:
//   • primo passo: al colpo della CPU chi gioca fa lo split-step (frena, se stava correndo) per `split` secondi, più
//     `read` secondi quando la palla è veloce (da readFrom m/s, pieno readSpan m/s dopo): la palla veloce si legge dopo;
//   • poi accelera (`accel` m/s²) fino alla velocità massima di sempre e frena (`decel` m/s²) per fermarsi sul punto;
//     correre dalla parte sbagliata costa: prima si frena, poi si riparte (cambio di direzione);
//   • arriva «giusto in tempo»: sulla palla vicina va al passo (almeno `jog` m/s) e si ferma `settle` secondi prima del
//     colpo, invece di correre a tutta e aspettare fermo quasi un secondo;
//   • il piano d'intercetto (natpf_impact.planPlayerIntercept) usa gli stessi tempi (runTime): la palla angolata e
//     lontana diventa «in allungo» (il piano ha poco margine) o non raggiunta (piano «stretch»: la racchetta arriva solo
//     a `reach` m di lato, come il campo aperto dello stesso schermo, natpf_duo_rules.OPEN_COURT.reach);
//   • sulla palla lontana (corsa di almeno `throughFrom` m) senza il tempo di fermarsi (margine sotto `through` s) si
//     colpisce in corsa: niente frenata finale, si arriva sulla palla correndo. La corsa al contatto toglie qualità come
//     sempre (natpf_skill.reachQuality: fino a −15% a velocità piena; prima non capitava mai), la scritta dell'esito lo
//     dice («in corsa», «in allungo») e l'animazione lo mostra da sola (i piedi corrono finché il personaggio si muove,
//     anche durante il colpo: player_body_animation.js, i modelli 3D che la seguono, la prova del dritto dal video).
// Non cambia: il riconoscimento dei gesti, il movimento automatico verso la palla (il bersaglio lo decide sempre il
// piano), la CPU, il Player 2 (sfida tra due computer), lo stesso schermo (con il campo aperto spento e acceso), il
// doppio, l'allenamento, gli eventi e la demo, il livello Bambini (playerRun: null, movimento di prima). Revisione finale:
// vale anche a rete e verso la rete (prima entro 7 m dalla rete restava il «passo corto» del B31, nascosto nel piano).
// Valori per livello: SKILL_LEVELS[livello].playerRun in natpf_skill.js (Evento: media tra Casual e Pro come il resto).
// Niente oggetti creati a ogni fotogramma: runStep scrive solo numeri sull'attore.
import { skillLevel } from './natpf_skill.js';
import { lentaInerzia, compagniInerzia, cpuPianta as cpuPiantaOn, GIOCO_FIERA, cpuImpatto, doppioSpazio, campoLimiti, corsaIndietro } from './natpf_edition.js';   // audit per il lancio (R3–R8): solo nel generico

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const finite = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

// Solo prove e banchi (scripts/audit/movimento.mjs --senza-b32, test): off = true rimette il movimento di prima per tutti
export const movementRules = { off: false };
export const moveOff = () => movementRules.off === true;
// distanza sotto cui il personaggio è arrivato (come il motore: game_engine._stepActorFootwork)
export const ARRIVE = .08;
// arrivo giusto in tempo: velocità media che serve × PACE (partenza e frenata fanno perdere un poco di strada)
export const PACE = 1.25;

// regole del movimento per questo personaggio, o null (movimento di prima)
export function runProfile(engine, actor){
  if (moveOff() || !engine || !actor || actor !== engine.player) return null;
  if (engine.isMultiplayer || engine.versus?.active || engine.natpfSplit?.active) return null; // B49: anche nel doppio contro la CPU
  if (engine.autoPlayMode || engine.natpfUi?.training?.active || engine.natpfUi?.events?.active || engine.natpfUi?.trial?.active) return null;
  // (Prima del B32 finale: a rete e verso la rete, entro 7 m, si teneva il «passo corto» del B31, che però c'era solo nel
  // piano d'intercetto: il personaggio correva a velocità piena e il gioco lo trattava come lento, una regola nascosta.
  // Revisione finale: il passo corto nascosto è tolto e anche a rete vale questo movimento, che si vede: split-step,
  // accelerazione e frenata. Vale anche per la corsa in avanti sulla palla corta della CPU. Misure:
  // docs/revisione-finale-2026-11-13.md)
  const R = skillLevel(engine.matchConfig?.difficulty).playerRun;
  return R && finite(R.accel) > 0 ? R : null;
}

// Audit per il lancio (05/12/2026, docs/audit-lancio/rilievi/movimento.md R4) · INERZIA DOVE NON C'ERA, solo nel generico.
// Prima il livello «Lenta» (Bambini, playerRun null) e i compagni del doppio si muovevano con la velocità di prima: da
// fermi a velocità piena (8–10 m/s) in un passo e fermi di colpo sul bersaglio (accelerazione misurata 600–1200 m/s²):
// scatti e strappi, e a «Lenta» più di un secondo fermo prima di ogni colpo.
// LENTA (gioco.lentaInerzia): chi gioca accelera e frena con runStep come agli altri livelli, ma molto più svelto (da fermo
// a 10 m/s in un terzo di secondo) e senza split-step: il piano d'intercetto, la portata e i tempi di Bambini restano
// quelli (natpf_impact.planPlayerIntercept con R null), quindi un bambino non perde palle per l'accelerazione. Arriva
// «giusto in tempo» (startHold dal piano) e dopo il colpo rientra come agli altri livelli (game_engine._natpfRientroGiusto).
// COMPAGNO (gioco.compagniInerzia): i due compagni (di chi gioca e della CPU) accelerano e frenano verso il loro bersaglio.
// I colpi dei compagni partono come sempre (al tempo previsto e sul punto previsto della palla)
export const LENTA = Object.freeze({ accel: 34, decel: 44, jog: 3, settle: .15 });
export const COMPAGNO = Object.freeze({ accel: 28, decel: 36, jog: 2.5 });
// partita vera contro la CPU (come runProfile): né due computer, né stesso schermo, né demo, allenamento, eventi, prove
const controCpu = engine => !(engine.isMultiplayer || engine.versus?.active || engine.natpfSplit?.active || engine.autoPlayMode || engine.natpfUi?.training?.active || engine.natpfUi?.events?.active || engine.natpfUi?.trial?.active);
export function lentaProfile(engine, actor){
  if (moveOff() || !engine || !actor || actor !== engine.player || !lentaInerzia() || !controCpu(engine)) return null;
  return skillLevel(engine.matchConfig?.difficulty).playerRun ? null : LENTA;
}
export function partnerProfile(engine, actor){
  if (moveOff() || !engine || !actor || !compagniInerzia() || (actor !== engine.playerPartner && actor !== engine.opponentPartner)) return null;
  return !engine.isDoubles || engine.isMultiplayer || engine.natpfSplit?.active ? null : COMPAGNO;
}

// Audit per il lancio (05/12/2026, rilievo R3, versione ridotta) · CORSA ALL'INDIETRO PIÙ UMANA, solo con gioco.corsaIndietro
// (il generico) e solo per chi gioca con playerRun (non «Lenta», non i compagni, non la CPU). Prima all'indietro si correva
// alla velocità piena: fino a 9–10 m/s di schiena verso il fondo. Ora verso il proprio fondo al più
// (1 − CORSA.indietro·quota all'indietro della direzione) della velocità massima: 70 % correndo dritti all'indietro, piena di
// lato e in avanti. Il piano d'intercetto usa lo stesso tetto (stessa corsa prevista e vera). Accelerazione e frenata
// restano quelle: la versione piena del rilievo (14/20 m/s², all'indietro 3–4 m/s) costava 5 punti su 100 a Esperto, e
// già 18/26 m/s² con questo tetto ne costava 2–3 con il doppio dei colpi in ritardo (misure nel commit)
export const CORSA = Object.freeze({ indietro: .3 });
// velocità massima verso la direzione (dx, dz) per chi sta nella metà `half` (+1 / −1) con il profilo R
export function corsaVmax(R, vmax, dx, dz, half = 1){
  if (!R || R === LENTA || !corsaIndietro()) return vmax;
  const d = Math.hypot(dx, dz), back = d > 1e-6 ? Math.max(0, dz*(half < 0 ? -1 : 1)/d) : 0;
  return vmax*(1 - CORSA.indietro*back);
}

// ritardo del primo passo (s) per la palla in arrivo: split-step più la lettura della palla veloce
export function firstStep(R, ballSpeed = 0){
  return finite(R?.split) + finite(R?.read)*clamp((finite(ballSpeed) - finite(R?.readFrom, 18))/Math.max(1, finite(R?.readSpan, 12)));
}
// velocità (lungo la direzione del bersaglio) che resta dopo `hold` secondi di frenata dello split-step
export const afterHold = (v0, R, hold) => Math.sign(v0)*Math.max(0, Math.abs(finite(v0)) - finite(R?.decel, 20)*Math.max(0, finite(hold)));

// Tempo (s) per coprire d metri in linea retta partendo con velocità v0 lungo quella direzione (negativa: si corre
// dalla parte opposta e prima si frena), accelerando fino a vmax; senza fermarsi in fondo (si può colpire in corsa)
export function runTime(d, v0, R, vmax){
  const A = Math.max(1, finite(R?.accel, 20)), D = Math.max(1, finite(R?.decel, 25)), V = Math.max(1, finite(vmax, 8));
  let t = 0, dist = Math.max(0, finite(d)), v = finite(v0);
  if (v < 0){ t += -v/D; dist += v*v/(2*D); v = 0; }
  v = Math.min(v, V);
  const dAcc = (V*V - v*v)/(2*A);
  if (dist <= dAcc) return t + (-v + Math.sqrt(v*v + 2*A*dist))/A;
  return t + (V - v)/A + (dist - dAcc)/V;
}

// Si colpisce in corsa? Corsa lunga (almeno throughFrom m) con poco margine (meno di `through` secondi tra quando si
// arriverebbe correndo e quando arriva la palla), o palla non raggiunta: non c'è il tempo di fermarsi e piazzarsi, si
// arriva sulla palla correndo. slack: margine del piano (s); run: metri da correre; reach: false se il piano non arriva
export const runThrough = (R, { slack = 1, run = 0, reached = true } = {}) => !!R && (!reached || (finite(run) >= finite(R.throughFrom, 2) && finite(slack) < finite(R.through, .3)));

// Piano nuovo di chi gioca (natpf_impact.planPlayerIntercept): split-step fino a now + hold (solo al colpo
// dell'avversario, non quando il piano si rifà) e arrivo «giusto in tempo» sul punto (x, z): settle secondi prima del
// contatto (t secondi da adesso), o proprio al contatto e senza fermarsi se through (runThrough). Solo numeri sull'attore
export function startHold(engine, actor, R, { hold = 0, t = 0, x = 0, z = 0, through = false } = {}){
  const now = finite(engine?.elapsedTime);
  if (hold > 0) actor.natpfRunHold = now + hold;
  actor.natpfRunBy = now + finite(t) - (through ? 0 : finite(R?.settle, .25)); actor.natpfRunX = x; actor.natpfRunZ = z;
  actor.natpfRunThrough = through ? 1 : 0;
  return actor.natpfRunBy;
}

// Un passo del movimento (al posto della velocità costante del motore). vmax: velocità massima di adesso (con stanchezza
// e palla super, natpf_skill.moveFactor). Come natpf_skill.cpuStep: velocità voluta piena lontano dal bersaglio, poi
// quella che permette di fermarsi frenando; accelerazione limitata (frenata più forte dell'accelerazione).
// Arrivo giusto in tempo: verso il punto del piano (natpfRunX/Z, finché il bersaglio è quello) la velocità voluta è quella
// che serve per arrivarci entro natpfRunBy (almeno R.jog, al più vmax): sulla palla vicina si va al passo e si arriva
// pronti; sulla palla lontana si corre al massimo e, se il tempo non basta, si colpisce ancora in corsa. Prima si partiva
// sempre a velocità piena e si aspettava fermi quasi un secondo
export function runStep(engine, a, dt, R, vmax0){
  if (!(dt > 0)) return;
  const now = finite(engine?.elapsedTime), hold = finite(a.natpfRunHold, -1) > now;
  const dx = a.targetPos.x - a.pos.x, dz = a.targetPos.z - a.pos.z, d = Math.hypot(dx, dz);
  // (R3, corsaIndietro: chi gioca corre più piano verso il suo fondo; senza la regola vmax0)
  const vmax = a === engine?.player ? corsaVmax(R, vmax0, dx, dz, a.sideSign ?? Math.sign(a.pos.z)) : vmax0;
  let cap = vmax, through = false;
  if (finite(a.natpfRunBy) > 0 && Math.abs(a.targetPos.x - finite(a.natpfRunX)) < .01 && Math.abs(a.targetPos.z - finite(a.natpfRunZ)) < .01){
    const left = a.natpfRunBy - now;
    // in corsa (natpfRunThrough): verso il punto alla velocità che serve per esserci al contatto, senza la frenata finale
    through = a.natpfRunThrough === 1 && left > -.15;
    if (left > .05) cap = Math.min(vmax, Math.max(finite(R.jog, 2.5), (through ? 1.05 : PACE)*Math.max(0, d - ARRIVE)/left));
  }
  const vDes = hold || d <= ARRIVE ? 0 : through ? cap : Math.min(cap, Math.sqrt(2*R.decel*Math.max(0, d - ARRIVE)));
  const wx = d > 1e-6 ? dx/d*vDes : 0, wz = d > 1e-6 ? dz/d*vDes : 0;
  let ax = wx - a.vel.x, az = wz - a.vel.z; const am = Math.hypot(ax, az);
  // frena quando la velocità voluta è più piccola di quella di adesso o va dall'altra parte
  const braking = vDes < Math.hypot(a.vel.x, a.vel.z) || a.vel.x*wx + a.vel.z*wz < 0;
  const lim = (braking ? R.decel : R.accel)*dt;
  if (am > lim){ ax *= lim/am; az *= lim/am; }
  a.vel.set(a.vel.x + ax, 0, a.vel.z + az);
  if (!vDes && Math.hypot(a.vel.x, a.vel.z) < .05) a.vel.set(0, 0, 0);
  if (campoLimiti()) limitiCampo(a, dt, finite(R.decel, 30));   // audit per il lancio (R8, solo nel generico)
  const s = Math.hypot(a.vel.x, a.vel.z)*dt;
  a.pos.x += a.vel.x*dt; a.pos.z += a.vel.z*dt; a.stridePhase += s*4.4;
}

// Audit per il lancio (05/12/2026, rilievo R8) · LIMITI DEL CAMPO PER CHI CORRE, solo con gioco.campoLimiti (il generico).
// Prima, dopo una corsa «in corsa» (runThrough: niente frenata finale, si arriva sulla palla correndo) chi gioca finiva di
// slancio fino a 16 m dalla rete (4 m oltre la riga di fondo) e a 6,7 m dal centro, vicino ai cartelloni e ai bordi
// dell'inquadratura. Ora oltre i limiti non si va: verso il fondo e verso i lati la velocità resta quella da cui ci si
// ferma prima del limite con la frenata di chi corre (R.decel). I limiti sono quelli del piano d'intercetto
// (natpf_impact.PLAN: deepBack 14,3 m + IMPACT.contactAhead 0,35 m dalla rete; di lato SINGLES_X + 1,4 = 5,515 m), quindi
// il piano non cambia: cambia solo lo slancio dopo il colpo. Solo numeri sull'attore
export const LIMITI = Object.freeze({ fondo: 14.65, lato: 5.6 });
// velocità massima a `room` metri dal limite: quella da cui, frenando D·dt a ogni passo, ci si ferma prima del limite
// (v² + v·D·dt = 2·D·room: la velocità cala proprio di D·dt a ogni passo fino a fermarsi, senza strappo nell'ultimo), e mai
// oltre il limite in un passo
const fermoEntro = (room, D, dt) => (room > 0 ? Math.min((Math.sqrt(D*D*dt*dt + 8*D*room) - D*dt)/2, room/dt) : 0);
export function limitiCampo(a, dt, D){
  if (!(dt > 0)) return;
  const s = (a.sideSign ?? Math.sign(a.pos.z)) < 0 ? -1 : 1, vn = a.vel.z*s;
  if (vn > 0){ const c = fermoEntro(LIMITI.fondo - a.pos.z*s, D, dt); if (vn > c) a.vel.z = s*c; }
  if (a.vel.x > 0){ const c = fermoEntro(LIMITI.lato - a.pos.x, D, dt); if (a.vel.x > c) a.vel.x = c; }
  else if (a.vel.x < 0){ const c = fermoEntro(LIMITI.lato + a.pos.x, D, dt); if (-a.vel.x > c) a.vel.x = -c; }
}

// Audit per il lancio (04/12/2026, docs/audit-lancio/rilievi/movimento.md R1) · PAUSA TRA I PUNTI, solo con
// gioco.finePuntoMorbido (il generico; la fiera resta com'è). Prima, a punto finito, tutti diventavano statue nello stesso
// passo (velocità azzerata: la CPU era in corsa in 3 punti su 4) e 2,15 s dopo comparivano di colpo sui posti del
// servizio (salto mediano 1,5–3,5 m, fino a 8–9 m). Ora, nella pausa:
//   • chi correva frena con `decel` m/s² (più dolce di ogni frenata dello scambio: 16–32 m/s²);
//   • dopo `attesa` secondi ognuno va al suo posto del prossimo servizio: al passo (`passo` m/s) se il posto è vicino,
//     di corsa quanto serve per esserci `entro` secondi dopo il punto (mai oltre `corsa` m/s), partendo con `accel` m/s²
//     e fermandosi con `decel`. Chi è troppo lontano per arrivare (raro: misure nel rilievo) fa l'ultimo tratto con il
//     salto di sempre, quando il motore prepara il servizio;
//   • nessuno passa la rete o esce dal fuori campo frenando: vicino al limite si frena più forte (`duro`).
// La velocità dell'attore è sempre quella dello spostamento: le gambe (player_body_animation, passi piantati) la leggono
// da lì, quindi camminano e non scivolano. Il punteggio, le fasi, i tempi e i posti al servizio non cambiano.
// accel e decel sono da atleta, non da passeggio: con valori più bassi in 2,15 s non si arriva (misure nel rilievo)
export const PAUSA = Object.freeze({
  attesa: .18, accel: 10, decel: 12, passo: 1.4, corsa: 7.5, entro: 2.08,
  fine: 1.2,                          // s: a partita finita, dopo questo tempo tutti fermi comunque (la frenata dura meno)
  arrivo: .03,                        // m: distanza sotto cui si è arrivati
  lato: 8.5, rete: 1, fondo: 18,      // m dal centro, dalla rete e dalla rete verso il fondo: fin dove ci si può fermare
  duro: 32,                           // m/s²: frenata vicino a quei limiti (quella di chi gioca nello scambio)
});
// Audit per il lancio (05/12, gioco.pausaRincorsa): passo della pausa per chi è troppo lontano dal suo posto (pausaLontano).
// Prima (solo R1) chi non ci arrivava faceva l'ultimo tratto con il salto al servizio: il 4 % dei punti della CPU di
// Leggenda oltre 0,5 m (fino a 1,7 m), perché a fine punto corre spesso a 8 m/s dalla parte opposta. Valori dentro quelli
// dello scambio della Leggenda (22/30 m/s², 8,6 m/s nell'affondo)
export const PAUSA_RINCORSA = Object.freeze({ ...PAUSA, accel: 16, decel: 20, corsa: 8.6 });
// Arriva al posto (tx, tz) entro `left` secondi con il passo della pausa P? Prima frena la parte della velocità che va
// dall'altra parte, poi la formula di pausaStep (accelera, tiene, frena)
export function pausaArriva(a, tx, tz, left, P = PAUSA){
  const dx = tx - a.pos.x, dz = tz - a.pos.z, d = Math.hypot(dx, dz);
  if (d <= P.arrivo) return true;
  const vu = (a.vel.x*dx + a.vel.z*dz)/d, via = Math.max(0, -vu), T = finite(left) - via/P.decel, va = Math.max(0, vu), D = d + via*via/(2*P.decel);
  if (!(T > 0)) return false;
  const c = 1/(2*P.accel) + 1/(2*P.decel), B = T + va/P.accel, disc = B*B - 4*c*(D + va*va/(2*P.accel));
  return disc >= 0 && (B - Math.sqrt(disc))/(2*c) <= P.corsa;
}
// velocità massima verso un limite a `room` metri: quella da cui ci si ferma prima frenando forte, e mai oltre in un passo
const frenata = (room, dt) => (room > 0 ? Math.min(Math.sqrt(2*PAUSA.duro*room), room/dt) : 0);
// Un passo della pausa per un attore. (tx, tz): posto dove andare, o NaN per frenare soltanto (appena finito il punto, e a
// partita finita); left: secondi che restano per arrivare. Solo numeri sull'attore, niente oggetti nuovi
export function pausaStep(a, dt, tx = NaN, tz = NaN, left = 0, P = PAUSA){
  if (!(dt > 0) || !a?.vel || !a.pos) return;
  const vx0 = a.vel.x, vz0 = a.vel.z, v0 = Math.hypot(vx0, vz0);
  let wx = 0, wz = 0, vDes = 0;
  if (Number.isFinite(tx) && Number.isFinite(tz)){
    const dx = tx - a.pos.x, dz = tz - a.pos.z, d = Math.hypot(dx, dz);
    if (d > P.arrivo){
      // velocità di crociera V per arrivare tra T secondi partendo da va (la velocità di adesso verso il posto): si
      // accelera fino a V, si tiene V per tc secondi, si frena:  d = (V² − va²)/(2·accel) + V·tc + V²/(2·decel) e
      // T = (V − va)/accel + tc + V/decel, cioè  c·V² − (T + va/accel)·V + d + va²/(2·accel) = 0. Senza soluzione: non si
      // arriva in tempo, si va al massimo
      const T = Math.max(0, finite(left)), va = Math.max(0, (vx0*dx + vz0*dz)/d), c = 1/(2*P.accel) + 1/(2*P.decel),
        B = T + va/P.accel, disc = B*B - 4*c*(d + va*va/(2*P.accel));
      vDes = Math.min(clamp(disc >= 0 ? (B - Math.sqrt(disc))/(2*c) : P.corsa, P.passo, P.corsa), Math.sqrt(2*P.decel*(d - P.arrivo)));
      wx = dx/d*vDes; wz = dz/d*vDes;
    }
  }
  let ax = wx - vx0, az = wz - vz0; const am = Math.hypot(ax, az);
  const lim = (vDes < v0 || vx0*wx + vz0*wz < 0 ? P.decel : P.accel)*dt;
  if (am > lim){ ax *= lim/am; az *= lim/am; }
  let vx = vx0 + ax, vz = vz0 + az;
  // limiti: di lato, verso il fondo e verso la rete (zn: metri dalla rete nel proprio lato)
  const s = a.sideSign < 0 ? -1 : 1, zn = a.pos.z*s, vn = vz*s;
  if (vx > 0) vx = Math.min(vx, frenata(P.lato - a.pos.x, dt)); else if (vx < 0) vx = -Math.min(-vx, frenata(P.lato + a.pos.x, dt));
  if (vn > 0) vz = s*Math.min(vn, frenata(P.fondo - zn, dt)); else if (vn < 0) vz = -s*Math.min(-vn, frenata(zn - P.rete, dt));
  a.vel.set(vx, 0, vz);
  a.pos.x += vx*dt; a.pos.z += vz*dt; a.stridePhase = finite(a.stridePhase) + Math.hypot(vx, vz)*dt*4.4;
}

// Audit per il lancio (05/12/2026, rilievo R7) · I COMPAGNI DEL DOPPIO NON SI ATTRAVERSANO, solo con gioco.doppioSpazio (il
// generico) e solo dove i compagni accelerano e frenano (partnerProfile). Prima nessuna regola li separava: chi gioca e il
// suo compagno arrivavano a 1–30 cm l'uno dall'altro (i due corpi uno dentro l'altro), anche la coppia della CPU. Ora il
// bersaglio del compagno (il personaggio che chi gioca non comanda) resta ad almeno `raggio` metri dal compagno di squadra,
// da dov'è adesso e fuori dalla striscia della sua corsa dei prossimi `avanti` secondi: chi arriva di corsa lo vede
// spostarsi di lato.
// Solo per il passo (il bersaglio del piano resta quello). Mai mentre il compagno di chi gioca va a prendere la sua volée
// (natpf_doubles.partnerBallPlan): lì comanda la palla
export const SPAZIO = Object.freeze({ raggio: 1.1, avanti: .5, rete: 1 });
// → [x, z] del bersaglio spostato per questo passo, o null (il bersaglio di sempre)
export function spazioCompagno(engine, mate){
  if (!doppioSpazio() || !partnerProfile(engine, mate)) return null;
  const b = engine.ball, mine = mate === engine.playerPartner, main = mine ? engine.player : engine.opponent, pb = engine.natpfPartnerBall;
  if (!main?.pos || (mine && pb && b?.lastHitter === 'opponent' && pb.stroke === b.rallyStrokeCount)) return null;
  const R = SPAZIO.raggio, px = main.pos.x, pz = main.pos.z, vx = finite(main.vel?.x), vz = finite(main.vel?.z), v = Math.hypot(vx, vz);
  let tx = mate.targetPos.x, tz = mate.targetPos.z;
  // il compagno di squadra corre: il bersaglio esce di lato dalla striscia larga 2·raggio lungo la sua corsa dei prossimi
  // `avanti` secondi, dalla parte dove già sta (il compagno si scansa, non scappa davanti a chi arriva)
  if (v > .5){
    const ux = vx/v, uz = vz/v, rx = tx - px, rz = tz - pz, along = rx*ux + rz*uz, perp = rz*ux - rx*uz;
    if (along > -R && along < v*SPAZIO.avanti + R && Math.abs(perp) < R){
      const now = (mate.pos.z - pz)*ux - (mate.pos.x - px)*uz, side = Math.abs(perp) > 1e-3 ? Math.sign(perp) : Math.abs(now) > 1e-3 ? Math.sign(now) : (px > 0 ? 1 : -1)*Math.sign(uz || 1);
      const k = side*R - perp; tx -= uz*k; tz += ux*k;
    }
  }
  // … e comunque ad almeno raggio metri da dov'è adesso
  let dx = tx - px, dz = tz - pz, d = Math.hypot(dx, dz);
  if (d < R){
    if (d < 1e-3){ dx = Math.abs(mate.pos.x - px) > 1e-3 ? mate.pos.x - px : (px > 0 ? -1 : 1); dz = 0; d = Math.abs(dx); }
    tx = px + dx/d*R; tz = pz + dz/d*R;
  }
  const s = mate.sideSign < 0 ? -1 : 1;
  if (tz*s < SPAZIO.rete) tz = s*SPAZIO.rete;   // mai oltre la rete
  return tx === mate.targetPos.x && tz === mate.targetPos.z ? null : [tx, tz];
}

// Audit per il lancio (05/12/2026, rilievo R5) · LA CPU SI PIANTA PRIMA DEL COLPO, solo con gioco.cpuPianta (il generico) e
// solo dove la CPU corre con natpf_skill.cpuStep (Media, Su misura, Esperto: la Leggenda arriva già ferma, 3 % in corsa).
// Prima la CPU colpiva in corsa (oltre 2 m/s) in un colpo su tre o su due, perché va più piano della palla e insegue il
// punto fino all'ultimo; e quando leggeva male la palla partiva dalla parte sbagliata e poi si girava (due cambi di verso
// per palla nel 4–6 % delle palle). Ora:
//   • negli ultimi `prima` secondi prima del colpo, se dal punto in cui si fermerebbe frenando (pos + v·|v|/(2·cpuDecel))
//     la palla passa entro `lato` × portata (la palla resta comoda e la prende: niente colpi a vuoto in più), la CPU frena lì e
//     colpisce ferma; altrimenti continua a correre come sempre (la palla lontana si prende ancora in allungo);
//   • la lettura sbagliata dalla parte opposta (natpf_skill.planCpuRun: read dall'altra parte rispetto al punto vero) diventa
//     «resto dove sono» fino alla correzione: niente corsa dalla parte sbagliata, niente doppio cambio di verso;
//   • errori e scelta del colpo (lettura della palla, game_engine._natpfCpuImpatto) leggono velocità e distanza di lato
//     dell'«ombra», cioè della CPU come sarebbe stata senza piantarsi (cpuPiantaOmbra): il piantarsi si vede e basta, la
//     palla che la fa correre la mette in difficoltà come prima.
// Stato sul motore (natpfPianta), un oggetto per palla; la traiettoria si prevede una volta per palla (predict)
export const PIANTA = Object.freeze({ prima: .25, lato: .6, vicino: .3 });
const piantaLv = engine => { const lv = skillLevel(engine?.matchConfig?.difficulty); return lv.cpuAccel && !lv.cpuLegend && lv.cpuDecel > 0 ? lv : null; };
// → [x, z] del punto dove piantarsi in questo passo, o null (si corre come sempre). predict: natpf_impact.predictBall
export function cpuPianta(engine, a, predict){
  if (!engine || a !== engine.opponent || engine.isMultiplayer || engine.phase !== 'RALLY' || !cpuPiantaOn()) return null;
  const b = engine.ball, lv = piantaLv(engine);
  if (!lv || !b?.inPlay || b.lastHitter === 'opponent' || finite(b.vel?.z)*a.sideSign <= .5) return null;
  const now = finite(engine.elapsedTime), s = a.sideSign < 0 ? -1 : 1;
  let P = engine.natpfPianta;
  if (!P || P.stroke !== b.rallyStrokeCount || P.hitter !== b.lastHitter) P = engine.natpfPianta = { stroke: b.rallyStrokeCount, hitter: b.lastHitter, at: now, path: predict(b), on: false, g: null };
  const vx = a.vel.x, vz = a.vel.z, v = Math.hypot(vx, vz), k = v/(2*lv.cpuDecel), sx = a.pos.x + vx*k, sz = a.pos.z + vz*k;
  if (P.on) return [sx, sz];
  // dove la CPU legge la palla (alla distanza della fiera) e dove la colpisce (cpuImpatto), dal punto in cui si fermerebbe
  const el = now - P.at, R = GIOCO_FIERA.cpuImpatto, rc = cpuImpatto(), lim = PIANTA.lato*finite(lv.cpuReach, 1.5);
  let pr = null, pc = null;
  for (const p of P.path){
    if (p.t < el) continue;
    const gap = (sz - p.z)*s;
    if (!pr && gap <= R) pr = p;
    if (gap <= rc){ pc = p; break; }
  }
  if (!pr || !pc || pc.t - el > PIANTA.prima || Math.abs(pr.x - sx) > lim || Math.abs(pc.x - sx) > lim) return null;
  // l'«ombra»: la CPU come sarebbe senza piantarsi (stessi passi di natpf_skill.cpuStep verso il bersaglio del piano), per
  // la lettura della palla (cpuPiantaOmbra)
  P.on = true; P.g = { x: a.pos.x, z: a.pos.z, vx, vz };
  return [sx, sz];
}
// Un passo dell'ombra (dopo il passo vero, con lo stesso dt): gli stessi conti di natpf_skill.cpuStep
export function cpuPiantaPasso(engine, a, dt, vmax){
  const P = engine?.natpfPianta, g = P?.on ? P.g : null, lv = g ? piantaLv(engine) : null;
  if (!g || !lv || !(dt > 0)) return;
  const dx = a.targetPos.x - g.x, dz = a.targetPos.z - g.z, d = Math.hypot(dx, dz);
  const vDes = d > .05 ? Math.min(vmax, Math.sqrt(2*lv.cpuDecel*Math.max(0, d - .05))) : 0, wx = d > 1e-6 ? dx/d*vDes : 0, wz = d > 1e-6 ? dz/d*vDes : 0;
  let ax = wx - g.vx, az = wz - g.vz; const am = Math.hypot(ax, az), lim = (Math.hypot(wx, wz) < Math.hypot(g.vx, g.vz) ? lv.cpuDecel : lv.cpuAccel)*dt;
  if (am > lim){ ax *= lim/am; az *= lim/am; }
  g.vx += ax; g.vz += az; g.x += g.vx*dt; g.z += g.vz*dt;
}
// l'ombra della CPU per la palla di adesso ({ x, z, vx, vz }), o null se non si è piantata
export const cpuPiantaOmbra = engine => { const P = engine?.natpfPianta, b = engine?.ball; return P && P.on && P.g && b && P.stroke === b.rallyStrokeCount && P.hitter === b.lastHitter ? P.g : null; };
// Lettura sbagliata (natpf_skill.planCpuRun), una volta per piano: dalla parte opposta al punto vero → la CPU resta dov'è (in
// x) fino alla correzione; dalla stessa parte e a meno di `vicino` m dal punto vero → va subito al punto vero (un cambio di
// bersaglio in meno, la stessa corsa). true se l'ha cambiata
export function cpuLetturaFerma(engine, a){
  if (!engine || a !== engine.opponent || engine.isMultiplayer || !cpuPiantaOn() || !piantaLv(engine)) return false;
  const plan = engine.natpfSkill?.cpuPlan, now = finite(engine.elapsedTime);
  if (!plan || plan.legend || plan.natpfFerma || !plan.read || !plan.truth || now < plan.readAt || now >= plan.fixAt) return false;
  plan.natpfFerma = true;
  const dr = plan.read.x - a.pos.x, dt = plan.truth.x - a.pos.x;
  if (Math.abs(dt) >= .3 && Math.sign(dr) !== Math.sign(dt)) plan.read.x = a.pos.x;
  else if (Math.abs(plan.read.x - plan.truth.x) < PIANTA.vicino) plan.read.x = plan.truth.x;
  else return false;
  a.targetPos.x = plan.read.x;
  return true;
}

// come si è arrivati sulla palla, per la scritta dell'esito (natpf_shot_feedback.shotWhy) e il registro: 'corsa' (velocità
// al contatto oltre runSay della massima), 'allungo' (piano con poco margine o palla non raggiunta), null
export function moveTag(R, { running = 0, stretch = 0 } = {}){
  if (!R) return null;
  if (finite(running) >= finite(R.runSay, .5)) return 'corsa';
  if (finite(stretch) >= finite(R.stretchSay, .7)) return 'allungo';
  return null;
}
export const MOVE_WHY = Object.freeze({ corsa: 'in corsa', allungo: 'in allungo' });
// B34 (decisione dell'utente del 13/11, revisione finale n. 2 e 11): la SCRITTA «in corsa» solo con la corsa forte, cioè
// con la velocità al contatto da runShow (0,8) della massima in su. Tra runSay (0,5) e runShow il colpo resta un colpo in
// corsa per la regola (forza e precisione, che usano la velocità vera al contatto e non questa etichetta) e per il
// registro dello stand (campo «mov» di moveTag, come prima), ma la scritta non dice niente (nemmeno «in allungo»: le
// scritte «in allungo» restano quelle di prima). Prima a Evento chi gioca leggeva «in corsa» 1,6 volte per punto.
export function moveSay(R, { running = 0, stretch = 0 } = {}){
  const tag = moveTag(R, { running, stretch });
  return tag === 'corsa' && finite(running) < finite(R?.runShow, .8) ? null : tag;
}
