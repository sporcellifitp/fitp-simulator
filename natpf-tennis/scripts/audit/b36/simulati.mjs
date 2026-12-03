// B36.0 (docs/b36/misure-b36-0.md): i giocatori simulati dei banchi vedono la direzione del telefono.
//   cimaSimulata  piatto letto di un colpo simulato e, dagli stessi numeri, lo scarto della punta in gradi (natpf.aimDev) e
//                 la mira piena (natpf.aimFull), come li manda il telefono. Un sorteggio solo (g, normale standard, preso
//                 dal banco nello stesso punto di sempre): con «Classica» il motore non usa aimDev e le impronte restano
//                 identiche. Profili «gira tanto» (giro, giroSd): quando mirano girano la punta di giro ± giroSd gradi
//   contaColpo    quanti colpi della racchetta simulata hanno usato la regola nuova della direzione
//                 (natpf_direction.usedNewRule sull'esito). Lo contano rally-balance.simulate, b19/due-umani.play,
//                 b19/due-umani-distanza.match e direzione-telefono.mjs, così ogni banco costruito sopra di loro lo dice
//                 senza toccarlo: alla fine del programma una riga sull'uscita degli errori (uscite in JSON e righe delle
//                 impronte restano le stesse; sotto `node --test` niente riga: i test leggono out.direzione). Oggi la
//                 regola nuova non c'è: 0 colpi. Dalla B36.1 un test fallisce se con «Nuova» restano 0.
// B36.3 (B77, docs/b77/direzione-b36-3.md):
//   faceCred      cimaSimulata dà anche la credibilità della punta dello scarto simulato (natpf_stroke_intent.faceCredFromDev),
//                 che i banchi mettono nell'intenzione come fa il telefono (intent.faceCred);
//   CIMA_STAND    «cima come allo stand»: l'errore di lettura dello scarto della punta visto nel registro dello stand;
//   REGOLE_B36    le tre regole che i banchi confrontano; conRegola accende quella voluta per la durata di una misura.
import { usedNewRule, devOfFace, FACE_DEAD, credRules } from '../../../src/natpf/natpf_direction.js';
import { AIM_FULL, faceAimFromDev, faceCredFromDev } from '../../../src/natpf/natpf_stroke_intent.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const giro180 = a => { while (a > 180) a -= 360; while (a < -180) a += 360; return a; };
// «Cima come allo stand» (B36.3). Registro dello stand del 21/11/2026 (276 partite con «Nuova»): metà dei colpi ha lo scarto
// della punta entro ±48°, il 52,7% oltre 45° (i file non ci sono più: restano questi due numeri, docs/PROJECT_MEMORY.md
// «B75»). Modello DICHIARATO: lo scarto letto dal telefono è quello voluto dal giocatore simulato più un errore di lettura
// normale, di media 0 e deviazione standard `sd` gradi, riportato in ±180°. Una normale di media 0 e deviazione 71,2° dà
// tutti e due i numeri: metà entro ±48,0° (0,6745 × 71,2) e 52,7% oltre 45°; oltre 60° (credibilità 0) il 39,9%, tra 45° e
// 60° il 12,8%. È anche la forma vista a Torino (docs/b36/misure-torino.md §2: 9 colpi su 10 entro ±140–147° con metà entro
// ±52–60°). Con lo scarto voluto dei profili (pochi gradi) il totale si allarga di poco: i banchi stampano la quota misurata.
// Non modellato: lo scarto che manca del tutto (centro della mira non ancora imparato, gesto verticale), quota non nota
export const CIMA_STAND = Object.freeze({ sd: 71.2 });
// P: profilo (sd: deviazione del piatto in unità della mira piena; giro, giroSd in gradi; aimFull), face: piatto voluto
// (−1…+1, senza rumore), aimed: colpo mirato, g: un numero dalla normale standard
// errore (B36.3, «cima come allo stand»): gradi di errore di lettura dello scarto (un altro sorteggio, solo con l'opzione:
// senza, i sorteggi e i numeri di sempre). Con l'errore il piatto è quello che il gioco legge dallo scarto sbagliato
// (faceAimFromDev: oltre 45° cala, oltre 60° è 0), come sul telefono vero
export function cimaSimulata(P, face, aimed, g, { sd = P.wristSd, errore = 0 } = {}){
  const full = P.aimFull ?? AIM_FULL.alta, span = full - FACE_DEAD;
  const f = P.giro && aimed && face ? Math.sign(face)*(P.giro - FACE_DEAD)/span + g*(P.giroSd ?? 0)/span : face + g*sd;
  if (errore){
    const dev = +giro180(devOfFace(f, full) + errore).toFixed(1);
    return { f, face: faceAimFromDev(dev, full), aimDev: dev, aimFull: full, faceCred: +faceCredFromDev(dev).toFixed(3) };
  }
  const aimDev = +devOfFace(f, full).toFixed(1);
  return { f, face: clamp(f, -1, 1), aimDev, aimFull: full, faceCred: +faceCredFromDev(aimDev).toFixed(3) };
}
// lo stesso errore di lettura su un colpo del telefono simulato con il braccio (direzione-telefono.mjs): scarto, piatto e
// credibilità dell'evento riletti con l'errore; lo scarto che manca resta mancante
export function cimaStandEv(ev, errore){
  const n = ev?.natpf, it = n?.intent;
  if (!it || !Number.isFinite(n.aimDev) || !errore) return ev;
  const dev = +giro180(n.aimDev + errore).toFixed(1);
  return { ...ev, natpf: { ...n, aimDev: dev, intent: { ...it, face: faceAimFromDev(dev, n.aimFull), faceCred: +faceCredFromDev(dev).toFixed(3) } } };
}
// le tre regole della direzione dei banchi: «classica», «nuova-b36-1» (la regola di PRIMA: «Nuova» con la B36.3 spenta,
// natpf_direction.credRules.off, solo nei banchi) e «nuova» (B36.3, quella del gioco). conRegola accende quella voluta per
// la durata di fn(dir), dove dir è il modello per il motore ('classica' | 'nuova'), e poi rimette com'era
export const REGOLE_B36 = Object.freeze(['classica', 'nuova-b36-1', 'nuova']);
export const NOME_REGOLA = Object.freeze({ classica: 'Classica', 'nuova-b36-1': 'Nuova B36.1', nuova: 'Nuova B36.3' });
export function conRegola(regola, fn){
  const prima = credRules.off; credRules.off = regola === 'nuova-b36-1';
  try { return fn(regola === 'classica' ? 'classica' : 'nuova'); } finally { credRules.off = prima; }
}
// per i banchi che non hanno la scelta della regola (audit:legend, audit:cpu, …): NATPF_B36_1=1 spegne la B36.3 per tutto
// il programma (con NATPF_DIREZIONE=nuova è «Nuova» della B36.1). Solo banchi: nel gioco non c'è niente di simile
if (process.env.NATPF_B36_1 === '1') credRules.off = true;

export const REGOLA = { colpi: 0, nuova: 0 };
let armato = false;
// out: l'esito del colpo (natpfLastRacket.out); conti: i conti del banco (out.direzione), facoltativi
// (B36.3: tra i colpi con la regola nuova, quanti con la punta non del tutto credibile, credMeno: cred < 1, e per niente,
// credZero: cred 0; i due conti nascono solo con il primo colpo nuovo: con «Classica» i conti restano quelli di sempre)
export function contaColpo(out, conti = null){
  const nuova = usedNewRule(out), meno = nuova && out.cred < 1 ? 1 : 0, zero = nuova && out.cred === 0 ? 1 : 0;
  REGOLA.colpi++; if (nuova){ REGOLA.nuova++; REGOLA.credMeno = (REGOLA.credMeno || 0) + meno; REGOLA.credZero = (REGOLA.credZero || 0) + zero; }
  if (conti){ conti.colpi++; if (nuova){ conti.nuova++; conti.credMeno = (conti.credMeno || 0) + meno; conti.credZero = (conti.credZero || 0) + zero; } }
  if (!armato && !process.env.NODE_TEST_CONTEXT){ armato = true; process.once('exit', () => { if (REGOLA.colpi) process.stderr.write(rigaRegola()); }); }
  return nuova;
}
export const rigaRegola = (R = REGOLA) => `[B36] colpi della racchetta simulata con la regola nuova della direzione: ${R.nuova} su ${R.colpi}${R.nuova ? ` (cima non del tutto credibile ${R.credMeno || 0}, per niente ${R.credZero || 0}${credRules.off ? '; B36.3 SPENTA: è la B36.1' : ''})` : ' (con «Classica» sono sempre 0)'}\n`;
