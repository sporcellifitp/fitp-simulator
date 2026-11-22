// B77 · regola «pallonetto da gesto forte», SOLO con «Assi del giroscopio: Corretti» e il telefono che riordina davvero la
// rotazione (decisione dell'utente del 22/11: «ritocco piccolo + dati»; docs/b77/riconoscimento.md §2).
// Con l'ordine corretto la salita della testa e il piano dello swing sono quelli veri: un gesto che sale con lo swing
// inclinato è letto «pallonetto» dalla regola «testa che sale decisa + swing verticale» (natpf_stroke_intent.classifyStroke)
// a qualunque forza. Ma un pallonetto è un gesto morbido o medio verso l'alto: un gesto FORTE che sale è un top spin.
// La regola: con il telefono che riordina gli assi (messaggio «dev» ax 1 → NatpfPhoneRacket.axesFixed), un gesto con la
// forza per il tipo sopra INTENT.lobStrong non è un pallonetto per quella regola e diventa il colpo che sarebbe senza.
//   1. la regola, da sola: soglia, prima e dopo, niente altro cambia (griglia di 123.480 forme);
//   2. senza il telefono che riordina («Come prima», iPhone, pagine di prima, webcam, mouse): classificazione IDENTICA a
//      prima del B77, con le impronte calcolate sul codice di prima (2600953);
//   3. le dimostrazioni del tutorial corrispondono al riconoscimento: il pallonetto del tutorial fatto dal telefono Android
//      simulato con la rotazione di Chrome e «Corretti» resta pallonetto a 0,8–1,25× (specifica dei gesti §6.5) e oltre,
//      fino a 1,4×; il pallonetto difensivo morbido pure; tutte le altre schede come senza la regola;
//   4. il difetto riprodotto e misurato: gesti del braccio che salgono, da morbidi a forti (telefono simulato), e i gesti
//      veri del 28/10 rigiocati nell'ordine corretto.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { makeWorld } from './ui-world.mjs';
import { simPhone, SIM_UA } from './phone-sim.mjs';
import { photoGrip, grip, palmGrip, armSwing, STROKES } from './arm-sim.mjs';
import { readCard, judgeCard, calibratedPhone } from './pose-sensors.mjs';
import * as GP from '../src/natpf/natpf_gesture_pose.js';
import { GESTURES, GRIP_STYLE } from '../src/natpf/natpf_gesture_motion.js';
import { classifyStroke, strokeIntent, INTENT } from '../src/natpf/natpf_stroke_intent.js';
import { natpfSwingToEngine } from '../src/natpf/natpf_phone_racket.js';
import { AXES_KEY } from '../src/natpf/natpf_gyro_axes.js';
import { banco, famiglia, veri2810 } from '../scripts/audit/pallonetto-forte.mjs';

const ANDROID = { order: 'chrome', fix: true, axes: true };      // telefono Android con la rotazione di Chrome e «Corretti»

/* ---------- 1. la regola ---------- */
test('B77: un gesto forte che sale non è un pallonetto, solo con gli assi corretti; fino alla soglia resta pallonetto', () => {
  assert.equal(INTENT.lobStrong, .7, 'soglia della forza per il tipo (docs/b77/riconoscimento.md §2: scelta con le misure)');
  // testa che sale decisa e swing verticale, senza salita abituale (soglie assolute) e con (soglie relative)
  for (const [shape, opt] of [[{ rise: .85, plane: .3, tilt: .5 }, {}], [{ rise: .75, plane: .6, tilt: .4 }, { riseRef: 0 }], [{ rise: .6, plane: -.5, tilt: .3 }, { riseRef: -.3 }]]){
    for (const power of [.71, .8, .92, 1]){
      assert.equal(classifyStroke(shape, { power, angle: 100, ...opt }).shot, 'lob', `senza la regola: pallonetto (forza ${power})`);
      const c = classifyStroke(shape, { power, angle: 100, ...opt, axesFixed: true });
      assert.equal(c.shot, 'topspin', `assi corretti, forza ${power}: top spin`);
      assert.match(c.why.join(' · '), /dal basso verso l'alto.*gesto forte \(\d\.\d\d\): non pallonetto/, 'il perché lo dice (diagnostica)');
    }
    // morbido e medio, fino alla soglia compresa: pallonetto come prima, con la stessa lettura
    for (const power of [.05, .3, .45, .6, .7]) assert.deepEqual(classifyStroke(shape, { power, angle: 100, ...opt, axesFixed: true }), classifyStroke(shape, { power, angle: 100, ...opt }), `forza ${power}`);
  }
  // il pallonetto difensivo morbido (gesto lento, testa che sale oltre la propria salita abituale) non c'entra
  assert.equal(classifyStroke({ rise: .711, plane: .889, tilt: .2 }, { power: .131, angle: 63, riseRef: .3, axesFixed: true }).shot, 'lob');
  assert.equal(classifyStroke({ rise: .7, plane: .9, tilt: .3 }, { power: .25, angle: 60, axesFixed: true }).shot, 'lob');
  // valori strani dell'opzione: spenta
  for (const v of [undefined, null, 0, false]) assert.equal(classifyStroke({ rise: .85, plane: .3 }, { power: .9, axesFixed: v }).shot, 'lob');
});

// la stessa griglia dell'impronta qui sotto: con la regola cambia SOLO chi senza la regola è un pallonetto «testa che sale
// decisa + swing verticale» con la forza sopra la soglia, e diventa top spin; tutto il resto è uguale, campo per campo
const GRIGLIA = { rise: [-1, -.8, -.6, -.45, -.3, -.2, -.12, -.05, 0, .1, .15, .3, .45, .5, .55, .6, .65, .7, .8, .9, 1], plane: [-1, -.8, -.6, -.5, -.3, 0, .2, .4, .55, .6, .7, .75, .9, 1],
  power: [0, .1, .2, .28, .3, .36, .45, .55, .62, .7, .71, .8, .9, 1], riseRef: [null, -.6, -.3, 0, .15, .3], altri: [[null, null, 0], [10, false, .2], [40, false, .5], [90, true, .5], [140, true, -.2]] };
function suGriglia(fn){
  for (const rise of GRIGLIA.rise) for (const plane of GRIGLIA.plane) for (const power of GRIGLIA.power) for (const riseRef of GRIGLIA.riseRef) for (const [angle, ballHigh, tilt] of GRIGLIA.altri) fn({ rise, plane, tilt }, { power, angle, ballHigh, riseRef });
}
test('B77, griglia di 123.480 forme: con la regola cambiano solo i pallonetti «testa che sale + swing verticale» sopra la soglia (→ top spin); nessun altro colpo', () => {
  let n = 0, cambiati = 0; const conti = {}, dopo = {};
  suGriglia((shape, opt) => {
    const a = classifyStroke(shape, opt), b = classifyStroke(shape, { ...opt, axesFixed: true }); n++;
    conti[a.shot] = (conti[a.shot] || 0) + 1; dopo[b.shot] = (dopo[b.shot] || 0) + 1;
    const forte = a.shot === 'lob' && /^swing verticale/.test(a.why[1]) && opt.power > INTENT.lobStrong;
    if (!forte){ assert.deepEqual(b, a, JSON.stringify([shape, opt])); return; }
    cambiati++; assert.equal(b.shot, 'topspin', JSON.stringify([shape, opt]));
  });
  assert.equal(n, 123480);
  assert.deepEqual(conti, { drop: 10932, slice: 8016, smash: 10520, topspin: 60093, flat: 5334, lob: 28585 });
  assert.equal(cambiati, conti.lob - dopo.lob); assert.ok(cambiati > 5000, `${cambiati} forme`);
  assert.deepEqual({ ...dopo, lob: 0, topspin: 0 }, { ...conti, lob: 0, topspin: 0 }, 'palle corte, tagliati, schiacciate e piatti: gli stessi');
  assert.equal(dopo.topspin - conti.topspin, cambiati);
});

/* ---------- 2. senza il telefono che riordina: identico a prima del B77 ---------- */
// impronte calcolate con il codice di prima del B77 (commit 2600953), sulla stessa griglia: classifyStroke e, di
// strokeIntent, i campi del tipo e della forza (gli altri non c'entrano con la regola)
test('B77, senza gli assi corretti («Come prima», iPhone, pagine di prima): classifyStroke e strokeIntent identici a prima del B77 (impronte del codice di prima)', () => {
  let firma = '', n = 0;
  suGriglia((shape, opt) => { const c = classifyStroke(shape, opt); firma += `${c.shot}|${c.conf}|${c.why.join('~')}|${c.byShape ? 1 : 0};`; n++; });
  assert.equal(n, 123480); assert.equal(createHash('sha256').update(firma).digest('hex').slice(0, 16), '001a0d465ddbefc6');
  let f2 = '', m = 0, f3 = '';
  for (const rise of [-.7, -.3, 0, .2, .5, .65, .8, .95]) for (const plane of [.1, .3, .5, .65, .9]) for (const peak of [200, 400, 600, 800, 1000, 1200, 1500]) for (const ref of [null, 500, 900]) for (const riseRef of [null, -.2, .3]) for (const angle of [20, 60, 120]){
    const s = { shape: { rise, plane, tilt: .3, roll: 0 }, peak, rawPeak: peak*1.06, angle }, o = { ref, rawRef: ref ? ref*1.06 : null, riseRef, headingDev: 5 };
    const campi = it => JSON.stringify([it.shot, it.conf, it.why, it.byShape, it.power, it.typePower, it.shapePower, it.reach, it.depth]) + ';';
    f2 += campi(strokeIntent(s, o)); f3 += campi(strokeIntent(s, { ...o, axesFixed: false })); m++;
  }
  assert.equal(m, 7560); assert.equal(createHash('sha256').update(f2).digest('hex').slice(0, 16), 'fc6d5dbe786c3418'); assert.equal(f3, f2);
  // natpfSwingToEngine: senza l'opzione (i colpi di webcam e mouse non passano nemmeno di qui) la lettura di prima
  const s = { dir: 1, power: .9, peak: 1300, angle: 110, at: 1, shape: { rise: .85, plane: .3, tilt: .5, roll: 0, head: 9, hand: 3 } };
  assert.equal(natpfSwingToEngine(s, { now: 1.03 }).natpf.shot, 'lob'); assert.equal(natpfSwingToEngine(s, { now: 1.03, axesFixed: false }).natpf.shot, 'lob');
  assert.equal(natpfSwingToEngine(s, { now: 1.03, axesFixed: true }).natpf.shot, 'topspin');
  // i propri gesti degli esercizi (pallonetto personale) restano quelli, anche con gli assi corretti
  const own = { normal: { rise: .1, plane: .9, power: .5 }, lob: { rise: .8, plane: .3, power: .95 } };
  assert.equal(strokeIntent({ shape: { rise: .8, plane: .3, tilt: .3 }, peak: 1300, angle: 100 }, { personal: own, axesFixed: true }).shot, 'lob', 'come il tuo pallonetto');
});

// nel gioco: la regola vale solo dopo che il telefono ha detto che riordina (dev ax 1); con «Come prima» il telefono dice 0
test('B77, nel gioco: lo stesso gesto forte che sale è top spin con il telefono che riordina (dev ax 1), pallonetto con «Come prima», con un iPhone e con una pagina di prima', async () => {
  const w = await makeWorld({ controller: 'phone', cal: 'play' }), P = w.ui.phone, letti = [];
  P.onSwing(ev => { letti.push(ev.ignored ? `ignorato: ${ev.ignored}` : ev.natpf.shot); });
  w.link.ready = true;                                                       // telefono calibrato
  // (la palla arriva a chi gioca: un colpo con la palla che si allontana non si legge nemmeno)
  const manda = s => { w.E.ball.lastHitter = 'opponent'; P._onSwing({ dir: 1, at: performance.now()/1000 - .03, ...s }); };
  const gesto = () => manda({ power: .9, peak: 1300, angle: 110, shape: { rise: .85, plane: .3, tilt: .5, roll: 0, head: 9, hand: 3 } });
  const morbido = () => manda({ power: .4, peak: 520, angle: 80, shape: { rise: .95, plane: .2, tilt: .5, roll: 0, head: 5, hand: 2 } });
  assert.equal(P.axesFixed, false); gesto(); assert.deepEqual(letti, ['lob'], 'pagina del telefono di prima (non dice l’ordine): come prima');
  P._axesSeen(1); assert.equal(P.axesFixed, true); gesto(); assert.equal(letti.at(-1), 'topspin', 'Android con «Corretti»');
  morbido(); assert.equal(letti.at(-1), 'lob', 'il pallonetto morbido resta pallonetto');
  P._axesSeen(0); gesto(); assert.equal(letti.at(-1), 'lob', 'iPhone, o Android con «Come prima» (dev ax 0): come prima');
  // la scelta dello staff da sola non basta: decide quello che fa il telefono
  localStorage.setItem(AXES_KEY, 'corretti'); assert.equal(P.axesWanted, true); gesto(); assert.equal(letti.at(-1), 'lob', '«Corretti» scelto ma il telefono non riordina (iPhone): la regola resta spenta');
  P._axesSeen(1); localStorage.setItem(AXES_KEY, 'oggi'); gesto(); assert.equal(letti.at(-1), 'topspin', 'finché il telefono non risponde al cfg usa ancora l’ordine corretto: la regola vale');
});

/* ---------- 3. tutorial ---------- */
const source = g => ({ pose: (id, t, hand) => GP.gesturePose(id, t, { hand, grip: g }), plan: id => GP.gesturePlan(id, { grip: g }) });
const STROKE_IDS = GP.POSE_IDS.filter(id => !GESTURES[id].still && id !== 'serve');
test('B77, tutorial: il pallonetto della scheda fatto dal telefono Android simulato con «Corretti» resta pallonetto a 0,8–1,4× (presa insegnata, nel palmo e a martello, destro e mancino, due calibrazioni)', () => {
  const forze = [];
  for (const g of [GRIP_STYLE, 'palmo', 'martello']) for (const cal of ['pose', 'arm']) for (const hand of ['right', 'left']) for (const rate of [.8, 1, 1.25, 1.4]){
    const src = source(g), r = readCard(src, 'lob', { hand, cal, rate, phone: calibratedPhone(src, { hand, cal, sim: ANDROID }) });
    assert.deepEqual(judgeCard(src, 'lob', r, { hand, rate }), [], `${g} ${cal} ${hand} ×${rate}`);
    assert.equal(r.read.length, 1); assert.equal(r.read[0].ev.natpf.shot, 'lob');
    assert.equal(r.fixed, true, 'il telefono simulato riordina: il gioco legge con la regola');
    if (rate <= 1.25) forze.push(r.read[0].ev.natpf.intent.typePower);
  }
  // margine: a 1,25× (il più veloce della specifica) la forza per il tipo resta ben sotto la soglia
  const max = Math.max(...forze); assert.ok(max <= INTENT.lobStrong - .1, `forza per il tipo più alta a 0,8–1,25×: ${max} (soglia ${INTENT.lobStrong})`);
});
test('B77, tutorial: tutte le schede dei colpi con «Corretti» sul telefono Android simulato danno la stessa lettura con e senza la regola (0,8×, 1×, 1,25×)', () => {
  let n = 0;
  for (const cal of ['pose', 'arm']) for (const hand of ['right', 'left']) for (const rate of [.8, 1, 1.25]) for (const id of STROKE_IDS){
    const src = source(GRIP_STYLE), leggi = fixed => readCard(src, id, { hand, cal, rate, fixed, phone: calibratedPhone(src, { hand, cal, sim: ANDROID }) }).read.map(x => [x.ev.natpf.shot, x.ev.side, x.ev.natpf.intent?.typePower]);
    assert.deepEqual(leggi(true), leggi(false), `${id} ${cal} ${hand} ×${rate}`); n++;
  }
  assert.ok(n >= 100, `${n} letture`);
});
test('B77: il pallonetto difensivo morbido (braccio che sale piano, 300–420 °/s) resta pallonetto con «Corretti», con il profilo calibrato e con quello semplice', () => {
  for (const presa of [p => photoGrip(p), p => grip(p, { tilt: 30 }), p => palmGrip(p, { tilt: 65 })]) for (const semplice of [false, true]) for (const peak of [300, 360, 420]){
    const p = simPhone({ seed: 11, shape: true, ...ANDROID }); presa(p);
    if (semplice) p.skip(); else p.calibrate({ armGesture: w => armSwing(p, w === 'L' ? STROKES.dritto : STROKES.rovescio) });
    const b = p.msgs.length; armSwing(p, { ...STROKES.pallonetto, peak }); p.rest(900, 4);
    const r = p.msgs.slice(b).map(d => p.game(d).ev.natpf);
    assert.equal(r.length, 1); assert.equal(r[0].shot, 'lob', `picco ${peak}${semplice ? ', profilo semplice' : ''}: ${r[0].why.join(' · ')}`);
    assert.ok(r[0].intent.typePower < .4);
  }
});
test('B77, iPhone simulato con «Corretti» (non riordina, dev ax 0): la regola resta spenta, letture uguali a quelle di sempre', () => {
  const partita = o => { const p = simPhone({ seed: 11, shape: true, ios: true, fix: true, ...o }); photoGrip(p); p.calibrate({ armGesture: w => armSwing(p, w === 'L' ? STROKES.dritto : STROKES.rovescio) });
    const out = []; for (const peak of [600, 1200]){ const b = p.msgs.length; armSwing(p, { axis: [.9, .44, .03], peak, ms: 260, rc: [.35, -.5, -.25] }); p.rest(900, 4); for (const d of p.msgs.slice(b)) out.push(p.game(d).ev.natpf.shot); }
    return { out, fixed: p.axesFixed }; };
  const sempre = partita({}), acceso = partita({ axes: true });
  assert.equal(acceso.fixed, false, SIM_UA.iphone.slice(13, 19)); assert.deepEqual(acceso.out, sempre.out); assert.deepEqual(acceso.out, ['lob', 'lob']);
});

/* ---------- 4. il difetto, riprodotto e misurato ---------- */
// famiglia di gesti del braccio che salgono: asse inclinato da 20° (dritto quasi orizzontale) a 80° (pallonetto), picco da
// 450 a 1400 °/s; tre prese, profilo calibrato e semplice; telefono Android simulato con la rotazione di Chrome e «Corretti»
test('B77, gesti del braccio che salgono (telefono simulato, 210 gesti): senza la regola i gesti forti con l’asse da 50° in su sono pallonetti; con la regola top spin, e i morbidi e medi restano pallonetti', () => {
  const F = famiglia();
  assert.equal(F.length, 210);
  const forti = F.filter(x => x.typePower > INTENT.lobStrong), miti = F.filter(x => x.typePower <= INTENT.lobStrong);
  // (22/11: 128 pallonetti senza la regola, 54 da gesto forte, da 1050 °/s in su; con la regola 74 e nessuno forte)
  assert.deepEqual(banco(F), { gesti: 210, pallonettiPrima: 128, pallonettiDopo: 74, daForte: 54, cambiati: 54 });
  assert.ok(F.filter(x => x.prima === 'lob' && x.dopo === 'topspin').every(x => x.chiesto >= 1050 && x.gradi >= 50), 'cambiano solo i gesti da 1050 °/s in su con l’asse da 50° in su');
  assert.ok(forti.filter(x => x.prima === 'lob').length >= 40, 'il difetto: gesti forti che salgono letti pallonetto');
  assert.ok(forti.every(x => x.dopo !== 'lob'), 'con la regola nessun gesto forte è un pallonetto');
  assert.ok(forti.filter(x => x.prima === 'lob').every(x => x.dopo === 'topspin'));
  assert.ok(miti.every(x => x.dopo === x.prima), 'fino alla soglia niente cambia');
  assert.ok(F.filter(x => x.prima !== 'lob').every(x => x.dopo === x.prima), 'chi non era un pallonetto resta com’era');
  // un pallonetto vero (asse a 80°, picco fino a 750 °/s) resta pallonetto in tutte le prese
  assert.ok(F.filter(x => x.gradi === 80 && x.chiesto <= 750).every(x => x.dopo === 'lob'));
});
// i cinque gesti veri del 28/10 (tools/test/session-28-10.data.mjs: finestre di un secondo), rigiocati nella catena del
// telefono e del gioco con il profilo della loro calibrazione e con quello semplice, per ogni verso atteso della palla.
// Con l'ordine di prima il rovescio del match point (957–991 °/s, forza per il tipo 0,63–0,72) era letto PALLONETTO (salita
// 0,97: l'alto del filtro era sbagliato); con l'ordine corretto è un tagliato (salita −0,36) e nessun gesto vero è un
// pallonetto: su questi gesti la regola non ha niente da cambiare (misura onesta: il difetto che resta con «Corretti» qui
// non si vede, lo riproduce il telefono simulato qui sopra; lo diranno i registri del formato 6)
test('B77, gesti veri del 28/10: con l’ordine di prima il rovescio forte del match point era un pallonetto; con l’ordine corretto no, e la regola non cambia nessun gesto vero', () => {
  const prima = veri2810({ ordine: 'w3c' }), V = veri2810();
  assert.deepEqual(banco(prima), { gesti: 40, pallonettiPrima: 6, pallonettiDopo: 6, daForte: 3, cambiati: 0 }, 'ordine di prima: la regola non c’è');
  assert.ok(prima.filter(x => x.prima === 'lob').every(x => x.finestra === 'rovescioMatchPoint' && x.picco > 900 && x.salita > .9));
  assert.deepEqual(banco(V), { gesti: 46, pallonettiPrima: 0, pallonettiDopo: 0, daForte: 0, cambiati: 0 }, 'ordine corretto');
  assert.ok(V.filter(x => x.finestra === 'rovescioMatchPoint' && x.picco > 900).every(x => x.dopo === 'slice' && x.salita < 0));
  assert.ok(V.every(x => x.dopo === x.prima));
});
