// B86 · La racchetta va incontro alla palla nell'istante del colpo (solo l'aspetto). Richiesta dell'utente del 25–26/11:
// «rivedi … il modo in cui colpiscono la palla per i diversi colpi». Misure in scambi veri (docs/b86/personaggi.md):
//   · la CPU (e il giocatore nella dimostrazione del menu) faceva partire lo swing nell'istante del colpo: la posa
//     dell'impatto arrivava 0,11 s dopo, con la palla già a 2 m. Nel fotogramma del colpo il centro delle corde era a
//     2,0–2,6 m dalla palla e non ci passava mai a meno di 1 m;
//   · chi gioca (swing che parte da poco prima dell'impatto, NS.swingFromContact) aveva il centro delle corde a 0,5–0,8 m:
//     le pose dell'impatto del motore tengono la testa della racchetta in alto (centro a 1,55 m) anche per le palle basse.
// Qui, nel generico (pacchetto: aspetto.contattoVisivo), per ogni colpo:
//   1. il punto da cui parte la palla (notaLancio, chiamata da _launchBallToTarget) si lega allo swing di chi colpisce;
//   2. lo swing si porta alla posa dell'impatto (CONTATTO.skip della sua durata) se era più indietro, come già faceva
//      NS.swingFromContact per chi gioca: nel fotogramma del colpo la racchetta è sulla palla;
//   3. intorno all'impatto (posaContatto, dopo racket_kinematics e prima del corpo, che fa seguire la mano) braccio e
//      racchetta si allungano verso il punto d'impatto: racchetta in linea con il braccio dalla spalla alla palla
//      (piatto verso la rete), con la mano mai oltre la portata del braccio; poi si torna allo swing del motore.
//   Le volée (palla presa al volo nello scambio) tengono la racchetta avanti più a lungo (colpo corto, senza la chiusura
//   sopra la spalla) e i personaggi 3D usano le loro pose della volée (natpf_persona_colpi.js).
// La fisica non c'entra: la palla, i tempi del colpo, la portata e le decisioni della CPU sono quelli di prima; si
// spostano solo perno della racchetta e pose, nel sistema della radice. Lo stato dello swing (racketKinematics) avanza
// solo nel tempo del disegno (come per chi gioca): niente di quello che legge la partita.
import * as THREE from 'three';
import { edizione, lancioVy, GIOCO_FIERA, pallaServizio } from './natpf_edition.js';

export const CONTATTO = Object.freeze({
  skip: 0.3,          // frazione dello swing nell'istante del colpo (l'impatto delle pose è a 0,34: un fotogramma dopo)
  lc: 0.34,           // impatto nelle pose del motore e dei personaggi 3D
  dopo: 0.2,          // tratto dello swing (frazione) in cui si torna allo swing del motore dopo l'impatto
  dopoVolee: 0.5,     // ... nella volée (la racchetta resta avanti)
  lento: 1.4,         // ... con le movenze (pesoContatto)
  vita: 0.6,          // s: dopo il colpo il legame non vale più
  center: 0.545,      // centro delle corde lungo il manico (sistema della racchetta, prima della sua scala)
  grip: 0.1,          // dove sta il pugno lungo il manico
  // spalla della mano della racchetta e portata del braccio fino al pugno (metri, sistema della radice, destro):
  // tennista del motore (braccia corte del giocattolo, che si allungano fino a 1,7 volte) e persona 3D di 1,86 m
  spalla: Object.freeze({ toy: Object.freeze([-0.25, 1.2, 0.05]), persona: Object.freeze([-0.19, 1.5, 0.03]) }),
  braccio: Object.freeze({ toy: 0.58, persona: 0.64 }),
  salto: 0.32, saltoPrima: 0.3, saltoDopo: 0.32,   // servizio: salto (m), da quanto prima del colmo del lancio, ricaduta (s)
  split: 0.07, splitT: 0.24,                        // split-step al colpo dell'altra parte: altezza (m) e durata (s)
});
let forzato = null;
// Per le prove: forza acceso o spento (null torna al pacchetto dell'edizione)
export function impostaContattoVisivo(on){ forzato = on == null ? null : !!on; return forzato; }
export const contattoAttivo = (ed = edizione()) => (forzato != null ? forzato : ed?.aspetto?.contattoVisivo === true);

const ACTORS = ['player', 'opponent', 'playerPartner', 'opponentPartner'];
const UP = new THREE.Vector3(0, 1, 0);

// Audit per il lancio (05/12/2026, docs/audit-lancio/rilievi/movenze.md §3) · PALLA DISEGNATA AL COLPO. Nell'istante del
// colpo il motore porta la palla tra le sue quote (CPU 0,82–1,68 m, chi gioca 0,78–1,92 m: game_engine, «d.y = Math.max(0.82
// …»): la CPU che prende la palla subito dopo il rimbalzo la faceva salire di 0,3–0,5 m in un fotogramma. La fisica resta
// com'è (cambiarla sposta l'equilibrio a «pro»). Qui, solo nel disegno: le corde vanno dove la palla È nell'istante del colpo
// (L.pv: quota di prima del motore, entro min–max, dove una racchetta arriva) e la palla disegnata parte da lì e raggiunge
// quella del motore in `rientro` secondi di fisica (fermo del colpo compreso: lì non si muove). Nella fiera non c'è.
// alza: sotto `min` la palla disegnata sale al più di tanto verso le corde (meno del suo diametro, 0,067 m: si legge come
// contatto, non come salto). Con la CPU che prende la palla appena rimbalzata, a 0,12 m (dal 05/12 il movimento la fa
// colpire più di lato, gioco.cpuPianta), saliva di 0,18 m in un fotogramma; lì, 1,4 m di lato, le corde non arrivano comunque
export const PALLA_VISTA = Object.freeze({ min: 0.3, max: 2.3, alza: 0.06, rientro: 0.14 });
// quota disegnata della palla nell'istante del colpo: y0 quella vera (prima che il motore la porti tra i suoi limiti), y
// quella da cui il motore la fa ripartire. Sopra: al più max; sotto: almeno min, ma al più alza sopra y0
export function quotaVista(y0, y){
  if (!Number.isFinite(y0)) return y;
  if (y0 >= y) return Math.max(y, Math.min(PALLA_VISTA.max, y0));
  return Math.min(y, y0 + Math.min(PALLA_VISTA.alza, Math.max(0, PALLA_VISTA.min - y0)));
}
const G_PALLA = 9.15;
// stato della palla all'inizio del passo di fisica e tempo della fisica (solo lettura: lo scrive installaContattoVisivo)
const prePasso = engine => engine.natpfPrePasso || (engine.natpfPrePasso = { dentro: false, x: 0, y: 0, z: 0, vy: 0, vz: 0, h: 0, tf: 0, yFine: NaN });
// quota della palla nel passo del colpo prima che il motore la porti tra i suoi limiti (x e z non le tocca: dicono quanto
// del passo la palla ha già volato). Colpo fuori da un passo di fisica (il gesto di chi gioca arriva tra due passi): la
// quota alla fine dell'ultimo passo. NaN se non si sa
function quotaPrima(engine){
  const Q = engine.natpfPrePasso, b = engine.ball;
  if (Q && !Q.dentro) return Q.yFine;
  if (!Q?.dentro || !b?.pos || !(Q.h > 0)) return NaN;
  const atteso = Q.vz*Q.h, r = Math.abs(atteso) > 1e-6 ? Math.min(1, Math.max(0, (b.pos.z - Q.z)/atteso)) : 1, t = r*Q.h;
  return Math.max(0.03, Q.y + Q.vy*t - 0.5*G_PALLA*t*t);
}

// Audit per il lancio (05/12/2026, §2) · SERVIZIO DISEGNATO. Il motore batte a 2,8–3,3 m (colmo del lancio a 3,3 m, colpo in
// discesa): un personaggio di 1,4–1,6 m con il braccio teso e la racchetta arriva a 2,1–2,4 m, e chi gioca batte spesso
// prima, con la palla ancora più in alto (corde 0,8–1,0 m sotto la palla). La fisica e i tempi non cambiano. Nel disegno:
//   · il lancio si disegna più basso in proporzione (quota sopra il rilascio × s, la stessa curva con gli stessi tempi: sale,
//     si ferma, scende), con s tale che il colmo disegnato sia a portata + colmo: chi batte al colmo (chi gioca, spesso) ci
//     arriva con il salto più alto, la CPU che batte in discesa con un salto più basso;
//   · il salto di chi batte dipende da quanto manca (palla disegnata − portata, tra saltoMin e saltoMax);
//   · dopo il colpo la palla disegnata torna su quella del motore in rientro s, in proporzione alla quota (a terra coincidono:
//     il rimbalzo è dove è; sopra la rete la differenza è già di millimetri).
// portata: centro delle corde a braccio quasi teso sopra la spalla, in metri del campo; spalla e braccio di
// CONTATTO.spalla/braccio, misurati sui due tipi di personaggio (fattore: quanto ne arriva davvero, misurato a 60 Hz: il
// gomito resta sui 145°, la racchetta non è del tutto verticale)
export const SERVIZIO_VISTO = Object.freeze({ colmo: 0.5, saltoMin: 0.12, saltoMax: 0.45, sosta: 0.06, rientro: 0.4, sMin: 0.45, portata: Object.freeze({ toy: 0.9, persona: 0.94 }) });
export function portata(actor){
  const kind = actor?.natpfMascot3dOn && !actor?.natpfMascot ? 'persona' : 'toy', s = CONTATTO.spalla[kind], rs = actor?.racketMesh?.scale?.y || 1.22;
  return (s[1] + CONTATTO.braccio[kind] + CONTATTO.center*rs)*Math.abs(actor?.root?.scale?.y || 1)*SERVIZIO_VISTO.portata[kind];
}
const servente = engine => (engine?.score?.server === 'opponent' ? engine.opponent : engine?.player);
// stato del lancio disegnato (uno per lancio): quota del rilascio y0 e scala s della quota sopra il rilascio. Lo calcola il
// primo che lo chiede nel lancio (palla del motore riportata indietro all'inizio del lancio); fuori dal lancio resta l'ultimo
export function servizioVisto(engine){
  const S = engine.natpfServizioVisto || (engine.natpfServizioVisto = { dentro: false, ok: false, y0: 0, s: 1, chi: null });
  if (engine.phase !== 'SERVE_TOSS'){ S.dentro = false; return S; }
  if (S.dentro) return S;
  S.dentro = true; S.ok = false;
  const b = engine.ball, chi = servente(engine);
  if (!contattoAttivo() || !b?.pos || !b.vel || !chi) return S;
  // (colmo del lancio: dall'energia, vale in salita e in discesa)
  const t = Math.max(0, engine.phaseTimer || 0), y0 = b.pos.y - b.vel.y*t - 0.5*G_PALLA*t*t, colmo = b.pos.y + b.vel.y*b.vel.y/(2*G_PALLA);
  S.chi = chi; S.y0 = y0; S.s = Math.max(SERVIZIO_VISTO.sMin, Math.min(1, (portata(chi) + SERVIZIO_VISTO.colmo - y0)/Math.max(0.1, colmo - y0)));
  S.ok = S.s < 0.999 && Number.isFinite(y0);
  return S;
}
// quota disegnata di una quota del motore nel lancio
export const quotaLancioVista = (S, y) => (S?.ok && y > S.y0 ? S.y0 + (y - S.y0)*S.s : y);

// 1 · Punto di partenza della palla in un colpo (chiamata all'inizio di _launchBallToTarget). Lo swing di chi colpisce
// può essere già partito in questo passo (chi gioca: prima lo swing, poi la palla) o partire subito dopo (CPU).
export function notaLancio(engine, from){
  if (!engine || !from || !contattoAttivo()) return null;
  const L = engine.natpfLancio || (engine.natpfLancio = { at: -1, p: new THREE.Vector3(), bound: null, volee: false });
  const b = engine.ball;
  L.at = engine.elapsedTime; L.p.set(from.x, from.y, from.z); L.bound = null;
  // (audit per il lancio, palla disegnata: dove le corde incontrano la palla e tempo della fisica del colpo)
  { const pv = L.pv || (L.pv = new THREE.Vector3()), y0 = engine.phase === 'RALLY' ? quotaPrima(engine) : NaN, y = L.p.y;
    pv.copy(L.p);
    pv.y = quotaVista(y0, y);
    // (servizio: il punto del lancio disegnato)
    L.servizio = engine.phase === 'SERVE_TOSS';
    if (L.servizio){ const S = servizioVisto(engine); pv.y = quotaLancioVista(S, y); }
    L.tf = prePasso(engine).tf; }
  // volée: palla presa al volo nello scambio (prima del rimbalzo nella metà di chi colpisce; il motore azzera il conto dopo)
  L.volee = engine.phase === 'RALLY' && !!b && (b.bounceCountOnCurrentSide | 0) === 0 && (b.rallyStrokeCount | 0) >= 1 && from.y < 1.95;
  let best = null, bd = Infinity;
  for (const k of ACTORS){
    const a = engine[k];
    if (!a || a.natpfSwingAt !== L.at || !a.pos) continue;
    const d = Math.hypot(a.pos.x - from.x, a.pos.z - from.z);
    if (d < bd){ bd = d; best = a; }
  }
  if (best) lega(engine, best);
  return L;
}

// 2 · Lega il colpo allo swing dell'attore e porta lo swing alla posa dell'impatto
export function lega(engine, actor){
  const L = engine?.natpfLancio;
  if (!L || !actor) return null;
  L.bound = actor;
  const c = actor.natpfContatto || (actor.natpfContatto = { p: new THREE.Vector3(), at: -1, volee: false, w: 0, grip: new THREE.Vector3(), dir: new THREE.Vector3(0, 1, 0), bl: new THREE.Vector3() });
  // (audit per il lancio: le corde vanno dove si disegna la palla nell'istante del colpo, L.pv)
  c.p.copy(L.pv || L.p); c.at = L.at; c.volee = L.volee; c.w = 0;
  const rk = actor.racketKinematics;
  c.servizio = !!rk?.isServe; c.salto0 = c.servizio ? actor.natpfSalto || 0 : 0;
  if (c.servizio) c.volee = false;
  if (rk?.swingActive && Number.isFinite(rk.swingDuration)){
    // solo la posa va avanti (racket_kinematics legge natpfAnticipo): swingElapsed e swingTimer restano quelli del motore,
    // che li leggono anche il viso e gli effetti (il loro caso, Math.random, è lo stesso della partita: non va toccato)
    rk.natpfAnticipo = Math.max(0, CONTATTO.skip*rk.swingDuration - (rk.swingElapsed || 0));
    rk.natpfVolee = c.volee;
  }
  return c;
}
// Frazione dello swing che si vede (con l'anticipo della posa)
export const frazioneVista = rk => Math.min(1, ((rk?.swingElapsed || 0) + (rk?.natpfAnticipo || 0))/Math.max(1e-3, rk?.swingDuration || 0.33));

// Avvolge racketKinematics.triggerSwing (una volta sola): annota quando parte lo swing e lo lega al colpo di questo passo
export function installaContattoVisivo(engine){
  const rk = engine?.racketKinematics;
  if (!rk || rk.natpfContattoVisivo) return false;
  const orig = rk.triggerSwing;
  rk.triggerSwing = function(actor, opts){
    const st = orig.call(this, actor, opts);
    if (actor && contattoAttivo()){
      actor.natpfSwingAt = engine.elapsedTime;
      if (st){ st.natpfVolee = false; st.natpfAnticipo = 0; }
      const L = engine.natpfLancio;
      if (L && !L.bound && L.at === engine.elapsedTime) lega(engine, actor);
    }
    return st;
  };
  rk.natpfContattoVisivo = true;
  // (audit per il lancio, palla disegnata) stato della palla all'inizio di ogni passo di fisica (sola lettura) e palla
  // disegnata che parte dalle corde; nella fiera (contattoAttivo() falso) le due funzioni del motore fanno quello di prima
  const passo = engine._stepPhysics, vista = engine._natpfBallDrawPos;
  if (typeof passo === 'function' && !engine.natpfPassoAvvolto){
    engine._stepPhysics = function(h){
      if (!contattoAttivo()) return passo.call(this, h);
      const Q = prePasso(this), b = this.ball;
      if (b?.pos && b.vel){ Q.x = b.pos.x; Q.y = b.pos.y; Q.z = b.pos.z; Q.vy = b.vel.y; Q.vz = b.vel.z; }
      Q.h = h; Q.dentro = true;
      try { return passo.call(this, h); } finally { Q.dentro = false; if (h > 0) Q.tf += h; Q.yFine = b?.pos ? b.pos.y : NaN; }
    };
    engine.natpfPassoAvvolto = true;
  }
  if (typeof vista === 'function' && !engine.natpfVistaAvvolta){
    engine._natpfBallDrawPos = function(){ return pallaDisegnata(this, vista.call(this)); };
    engine.natpfVistaAvvolta = true;
  }
  return true;
}

// Dove si disegna la palla subito dopo un colpo (p: quella che disegnerebbe il motore). Parte da L.pv (le corde) e
// raggiunge p in PALLA_VISTA.rientro secondi di fisica, senza scatti (smorzamento liscio: all'inizio la palla esce con la
// velocità del colpo). Fuori da lì, o nella fiera, p tale e quale.
// (servizio: nel lancio la quota disegnata del lancio; dopo il colpo, in proporzione alla quota, in SERVIZIO_VISTO.rientro s)
const _pd = new THREE.Vector3();
export function pallaDisegnata(engine, p){
  if (!p || !engine || !contattoAttivo()) return p;
  const S = servizioVisto(engine);
  if (engine.natpfReplay?.playing) return p;
  if (engine.phase === 'SERVE_TOSS') return S.ok ? _pd.set(p.x, quotaLancioVista(S, p.y), p.z) : p;
  const L = engine.natpfLancio;
  if (!L?.pv || !(L.at >= 0) || engine.phase !== 'RALLY') return p;
  const dy = L.pv.y - L.p.y, Q = engine.natpfPrePasso, eta = (Q?.tf ?? 0) - (L.tf ?? 0), T = L.servizio ? SERVIZIO_VISTO.rientro : PALLA_VISTA.rientro;
  if (Math.abs(dy) < 1e-4 || !(eta >= 0) || eta >= T) return p;
  const u = eta/T, w = 1 - u*u*(3 - 2*u);
  if (L.servizio) return _pd.set(p.x, p.y*(1 + (L.pv.y/Math.max(0.05, L.p.y) - 1)*w), p.z);
  return _pd.set(p.x, p.y + dy*w, p.z);
}

// B86 · Quota della palla del lancio riportata al lancio della fiera (solo il disegno). Le sfumature dell'animazione del
// lancio (braccio che sale, busto, racchetta che carica, sguardo in prima persona) sono scritte per la palla che parte da
// LANCIO_DA e arriva a 3,36 m (lancio della fiera, 6,32 m/s). Con un lancio più basso (generico: 5,4 m/s, colmo a 2,77 m)
// si fermavano a metà: qui la salita si riporta in proporzione (stessa frazione della salita = stessa quota di allora).
// Nella fiera restituisce y tale e quale (rapporto 1 esatto): niente cambia.
export const LANCIO_DA = 1.18;
// B98: quota della palla di riferimento del lancio (natpf_edition.pallaServizio: con il colpo in discesa la palla che arriva
// al colmo quando quella vera arriva al colpo), riportata al lancio della fiera. Nella fiera: la quota della palla vera
export const quotaServizio = ball => quotaLancio(pallaServizio(ball).y);
export function quotaLancio(y, vy = lancioVy()){
  const k = (vy*vy)/(GIOCO_FIERA.lancioVy*GIOCO_FIERA.lancioVy);
  return k === 1 || !(k > 0) || !Number.isFinite(y) ? y : LANCIO_DA + (y - LANCIO_DA)/k;
}

// Salto del servizio (metri, solo il disegno). Il lancio del motore porta la palla al colmo (fiera 3,36 m; generico 2,77 m:
// lancioVy() del pacchetto) e la CPU batte lì: un personaggio di 1,7–2 m con il braccio e la racchetta tesi arriva a
// 2,1–2,4 m. Chi batte sale nell'ultimo tratto del
// lancio (colmo tra CONTATTO.saltoPrima secondi) e ricade dopo il colpo: nel colpo è in aria, come nel servizio vero.
export function saltoServizio(engine, actor){
  const b = engine?.ball, S = engine?.score, srv = S?.server === 'player' ? engine?.player : engine?.opponent;
  if (!b || !actor) return 0;
  if (engine.phase === 'SERVE_TOSS' && actor === srv && b.vel){
    // (B98: s al colpo, dalla palla di riferimento)
    const tA = Math.max(0, pallaServizio(b).vy)/9.15;
    // (audit per il lancio, §2: con il lancio disegnato il salto è quello che serve per arrivare alla palla disegnata dove la
    // si colpirà, e arriva in cima quando si colpisce: la CPU poco prima del colmo della palla di riferimento, chi gioca di
    // solito un poco prima ancora, ANTICIPO. Prima il salto era sempre di 0,32 m, al colmo, e chi batteva tardi restava in
    // aria ad aspettare: ora, passato l'istante atteso di SERVIZIO_VISTO.sosta s, ricade in CONTATTO.saltoDopo s)
    const S = servizioVisto(engine);
    if (S.ok && S.chi === actor){
      const v = saltoVoluto(engine, actor, S);
      actor.natpfSaltoA = v.A;
      return v.tr >= 0 ? v.A*Math.sin(Math.min(1, Math.max(0, 1 - v.tr/CONTATTO.saltoPrima))*Math.PI/2) : v.h;
    }
    const u = Math.min(1, Math.max(0, 1 - tA/CONTATTO.saltoPrima));
    return CONTATTO.salto*Math.sin(u*Math.PI/2);
  }
  const c = actor.natpfContatto, now = engine.elapsedTime ?? 0, age = now - (c?.at ?? -1);
  if (c?.servizio && age >= 0 && age < CONTATTO.saltoDopo) return c.salto0*Math.cos(age/CONTATTO.saltoDopo*Math.PI/2);
  // split-step: un saltello quando colpisce chi sta dall'altra parte (nello scambio), come i tennisti veri. Con le movenze
  // (natpf_movenze.js, solo generico) lo split-step lo fa la posa, con i suoi tempi (anche poco prima del colpo): la radice no
  const L = engine.natpfLancio, chi = L?.bound;
  if (actor.natpfMov?.attivo) return 0;
  if (engine.phase === 'RALLY' && chi && chi !== actor && Math.sign(chi.sideSign || 1) !== Math.sign(actor.sideSign || 1)){
    const t = now - L.at;
    if (t >= 0 && t < CONTATTO.splitT) return CONTATTO.split*Math.sin(Math.PI*t/CONTATTO.splitT);
  }
  return 0;
}

// Salto voluto nel servizio con il lancio disegnato: { A: altezza del salto (m), anticipo: s prima del colmo della palla di
// riferimento in cui si colpirà, y: quota disegnata della palla in quell'istante, tau: s a quell'istante (0 se è passato),
// tr: lo stesso con il segno (negativo: chi batte è in ritardo), h: altezza di chi batte in quell'istante (A; in ritardo,
// quella della ricaduta) }
// (la CPU come natpf_movenze.MOV.colpoServizio; chi gioca batte quando vuole: il giocatore simulato delle prove a 0,21–0,24 s,
// poco dopo il colmo vero. Il salto ha la cima larga, ±0,1 s cambiano la quota di pochi centimetri)
const ANTICIPO = Object.freeze({ cpu: 0.027, umano: 0.2 });
const _sv = { A: 0, anticipo: 0, y: 0, tau: 0, tr: 0, h: 0 };
export function saltoVoluto(engine, actor, S = servizioVisto(engine), out = _sv){
  const b = engine.ball, noto = !engine.isMultiplayer && ((engine.score?.server === 'opponent' && actor === engine.opponent) || (!!engine.autoPlayMode && actor === engine.player));
  out.anticipo = noto ? ANTICIPO.cpu : ANTICIPO.umano;
  out.tau = Math.max(0, pallaServizio(b).vy/G_PALLA - out.anticipo);
  out.y = quotaLancioVista(S, b.pos.y + b.vel.y*out.tau - 0.5*G_PALLA*out.tau*out.tau);
  // (chi gioca può battere prima del previsto e la prende più in alto: la quota di adesso, se è più alta; la CPU no)
  if (!noto) out.y = Math.max(out.y, quotaLancioVista(S, b.pos.y));
  out.A = Math.max(SERVIZIO_VISTO.saltoMin, Math.min(SERVIZIO_VISTO.saltoMax, out.y - portata(actor)));
  out.tr = pallaServizio(b).vy/G_PALLA - out.anticipo;
  const r = out.tr >= 0 ? 0 : Math.max(0, -out.tr - SERVIZIO_VISTO.sosta)/CONTATTO.saltoDopo;
  out.h = r >= 1 ? 0 : out.A*Math.cos(r*Math.PI/2);
  return out;
}

// Peso dell'allungo nello swing (l: frazione dello swing): pieno fino all'impatto, poi si torna allo swing del motore.
// lento: con le movenze (natpf_movenze.js, solo generico) chi disegna torna alla posa della clip in CONTATTO.lento volte il
// tempo (B86 fluidità: in 0,07 s il pugno saltava dalla posa in linea all'accompagnamento della clip); il perno qui no
export function pesoContatto(l, volee = false, lento = false){
  if (!(l >= 0)) return 0;
  if (l <= CONTATTO.lc) return 1;
  const t = Math.min(1, (l - CONTATTO.lc)/((volee ? CONTATTO.dopoVolee : CONTATTO.dopo)*(lento ? CONTATTO.lento : 1)));
  return 1 - t*t*(3 - 2*t);
}

// Posa d'impatto «in linea»: da O (la spalla della racchetta; nel rovescio il centro del petto) verso il punto B (sistema
// della radice, metri del personaggio), racchetta lunga Lc dal fondello al centro delle corde (pugno a Lg), pugno al più a
// R dalla spalla S. Scrive in outGrip il punto del perno (fondello) e in outDir il verso del manico; restituisce quanto il
// pugno resta indietro rispetto alla posa che porterebbe il centro delle corde su B (0 se ci arriva).
const _d = new THREE.Vector3(), _g = new THREE.Vector3();
export function posaInLinea(S, B, Lc, Lg, R, outGrip, outDir, O = S){
  _d.subVectors(B, O);
  const dist = _d.length();
  if (dist < 1e-6) _d.set(0, 0, 1); else _d.multiplyScalar(1/dist);
  // con la palla vicina alla spalla la racchetta resta avanti: il verso pende verso l'avanti
  outDir.copy(_d);
  if (dist < Lc + 0.2){ outDir.lerp(_g.set(0, 0, 1), Math.min(1, (Lc + 0.2 - dist)/(Lc + 0.2))).normalize(); }
  // pugno: sul punto che porta il centro delle corde su B, ma entro la portata del braccio
  _g.copy(B).addScaledVector(outDir, -(Lc - Lg));                       // centro del pugno
  const arm = _g.distanceTo(S);
  let miss = 0;
  if (arm > R){ _g.sub(S).multiplyScalar(R/arm).add(S); miss = arm - R; }
  outGrip.copy(_g).addScaledVector(outDir, -Lg);                         // fondello (perno della racchetta)
  return miss;
}

// Orientamento della racchetta con il manico lungo dir e il piatto verso l'avanti (rete), per il perno
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4();
export function quatRacchetta(dir, out, aperta = 0){
  _y.copy(dir).normalize();
  _z.set(0, aperta, 1).addScaledVector(_y, -_y.dot(_z.set(0, aperta, 1)));
  if (_z.lengthSq() < 1e-8) _z.set(1, 0, 0).addScaledVector(_y, -_y.x);
  _z.normalize(); _x.crossVectors(_y, _z);
  return out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
}

// Punto del mondo nel sistema della radice dell'attore (posizione del motore, giro intorno alla verticale, scala con il
// segno del mancino), senza aspettare la matrice del fotogramma (la radice si sposta dopo, nel corpo)
export function nellaRadice(actor, P, out){
  // (con le movenze, che in prima persona sono spente, la radice non fa il saltello della corsa: natpf_character.js)
  const r = actor.root, hop = (actor.natpfMov?.attivo ? 0 : actor.rig?.verticalHopOffset || 0) + (actor.natpfSalto || 0);
  out.set(P.x - actor.pos.x, P.y - actor.pos.y - hop, P.z - actor.pos.z).applyAxisAngle(UP, -(r?.rotation?.y || 0));
  const s = r?.scale;
  if (s){ out.x /= s.x || 1; out.y /= s.y || 1; out.z /= s.z || 1; }
  return out;
}

// 3 · Allungo verso la palla intorno all'impatto. Dopo racketKinematics.update, prima del corpo (che fa seguire la mano
// alla racchetta). Lascia in actor.natpfContatto il peso (w), il perno e il verso della posa in linea, che il rig dei
// personaggi 3D usa per il pugno e la racchetta (natpf_mascot_rig.poseStrokeArms).
const _B = new THREE.Vector3(), _S = new THREE.Vector3(), _O = new THREE.Vector3(), _G = new THREE.Vector3(), _D = new THREE.Vector3(), _q = new THREE.Quaternion(), _q0 = new THREE.Quaternion(), _e = new THREE.Euler();
export function posaContatto(engine, actor){
  if (actor) actor.natpfSalto = contattoAttivo() && engine?.fpBodyActor !== actor ? saltoServizio(engine, actor) : 0;
  const rk0 = actor?.racketKinematics;
  if (rk0 && !rk0.swingActive && rk0.natpfAnticipo) rk0.natpfAnticipo = 0;   // swing finito: l'anticipo della posa non vale più
  const c = actor?.natpfContatto;
  if (!c || c.at < 0) return 0;
  c.w = 0;
  if (!contattoAttivo()) return 0;
  const rk = actor.racketKinematics, piv = actor.racketPivot, age = (engine?.elapsedTime ?? 0) - c.at;
  if (!rk || !piv || !(age >= 0) || age > CONTATTO.vita || !rk.swingActive) return 0;
  const l = frazioneVista(rk), w = pesoContatto(l, c.volee);
  if (w <= 1e-3) return 0;
  const kind = actor.natpfMascot3dOn && !actor.natpfMascot ? 'persona' : 'toy', s = CONTATTO.spalla[kind];
  const rs = actor.racketMesh?.scale?.y || 1.22, Lc = CONTATTO.center*rs, Lg = CONTATTO.grip*rs;
  nellaRadice(actor, c.p, _B);
  // la spalla dal lato della racchetta (sistema della radice: il lato x < 0 anche per il mancino, la radice è specchiata)
  // (rovescio, palla dall'altra parte del corpo: la racchetta punta alla palla dal centro del petto, un po' avanti,
  // invece di attraversare il busto dalla spalla; il pugno resta alla portata del braccio della racchetta)
  _S.set(s[0], s[1], s[2]);
  if (_B.x > 0.05) _O.set(0, s[1], s[2] + 0.07); else _O.copy(_S);
  posaInLinea(_S, _B, Lc, Lg, CONTATTO.braccio[kind], _G, _D, _O);
  c.grip.copy(_G); c.dir.copy(_D); c.bl.copy(_B); c.w = w;
  // perno: posizione e rotazione verso la posa in linea, con il peso
  piv.position.lerp(_G, w);
  // piatto verso la rete; aperto (verso l'alto) nel tagliato, nella palla corta e nel pallonetto
  quatRacchetta(_D, _q, rk.swingShotType === 'slice' ? 0.35 : rk.swingShotType === 'lob' ? 0.6 : 0);
  _q0.setFromEuler(piv.rotation).slerp(_q, w);
  piv.rotation.copy(_e.setFromQuaternion(_q0, piv.rotation.order));
  return w;
}
