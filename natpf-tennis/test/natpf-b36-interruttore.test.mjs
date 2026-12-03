// B36.1 «La punta comanda (interna)» (docs/b73/direzione-b36-1.md): l'interruttore «Direzione dei colpi: Classica · Nuova».
//   - con «Classica» (il valore di base) l'esito del colpo è IDENTICO a prima: impronta di 10 000 colpi a caso
//     (test/b36-casi.mjs) presa sulla base 09cdac6b (2026-11-19.1), prima della regola nuova;
//   - intenzioni ricostruite (webcam, mouse, tastiera, telefoni senza la forma) e schiacciata: sempre la regola di oggi,
//     anche con «Nuova»;
//   - B36.3 (B77, docs/b77/direzione-b36-3.md): la regola nuova vale quanto la punta è credibile (intent.faceCred, come lo
//     manda il telefono: 1 fino a 45° di scarto). Qui le prove della B36.1 usano la punta credibile; con la punta non
//     credibile o lo scarto che manca il colpo resta del modello «Nuova» ma la palla è quella di «Classica»
//     (natpf-b36-3-credibilita.test.mjs);
//   - l'opzione è dello stand (salvata, di base «Classica») e il motore la legge a inizio partita: cambiarla in partita vale
//     dalla partita dopo; il registro dello stand la scrive nella riga «partita» (dir) e segna i colpi con la regola nuova (nr).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { casiB36 } from './b36-casi.mjs';
import { strokeOutcome, lateSpanOf, directionSpan, slowFactor, eventIntent, superShot, SUPER } from '../src/natpf/natpf_stroke_outcome.js';
import { skillLevel } from '../src/natpf/natpf_skill.js';
import { faceCredFromDev } from '../src/natpf/natpf_stroke_intent.js';
import { createHeadlessEngine } from '../scripts/audit/headless-engine.mjs';
import { RegistroStand } from '../src/natpf/registro/registro_registratore.js';
import { codaMemoria } from '../src/natpf/registro/registro_coda.js';
import * as DIR from '../src/natpf/natpf_direction.js';

const storageFinto = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } }; };
const sha = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
// impronta dei 10 000 colpi sulla base 09cdac6b (2026-11-19.1), con la regola di sempre
const BASE_09cdac6b = 'c71d83aa71dc60200e730c9984089ffd1817a959e59547d06b7872fbe86a94df';

test('B36.1: con «Classica» l’esito di 10 000 colpi a caso è identico a prima (impronta della base 09cdac6b)', () => {
  const casi = casiB36();
  assert.equal(casi.length, 10000);
  const oggi = casi.map(c => strokeOutcome(c));
  assert.equal(sha(oggi), BASE_09cdac6b, 'senza dir: l’esito di sempre');
  assert.equal(sha(casi.map(c => strokeOutcome({ ...c, dir: 'classica' }))), BASE_09cdac6b, 'dir «classica»: identico');
  assert.equal(sha(casi.map(c => strokeOutcome({ ...c, dir: 'boh' }))), BASE_09cdac6b, 'un valore sconosciuto vale «classica»');
  assert.ok(oggi.every(o => !('rule' in o)), 'con la regola di oggi l’esito non ha il campo rule');
  // copertura dei casi: tutti i tipi di colpo, intenzioni ricostruite, fuori finestra, falliti, ritardo abituale
  const tipi = new Set(oggi.map(o => o.shot));
  for (const k of ['TOPSPIN', 'FLAT', 'SLICE', 'DROP', 'LOB', 'SMASH']) assert.ok(tipi.has(k), k);
  assert.ok(casi.filter(c => c.intent.derived).length > 1000 && oggi.filter(o => o.excess > 0).length > 2000 && oggi.filter(o => o.failed).length > 1000 && oggi.filter(o => o.lag > 0).length > 1000);
});

test('B36.1: con «Nuova» la regola cambia solo per i telefoni con la forma (non la schiacciata); webcam, mouse e telefoni vecchi restano come oggi', () => {
  // (B36.3: cima credibile, faceCred 1, in tutti i colpi: la regola nuova piena)
  const casi = casiB36(), nuove = casi.map(c => strokeOutcome({ ...c, intent: { ...c.intent, faceCred: 1 }, dir: 'nuova' }));
  let nuovi = 0, cambiati = 0;
  for (const [i, c] of casi.entries()){
    const o = strokeOutcome(c), n = nuove[i];
    if (c.intent.derived || String(c.intent.shot).toUpperCase() === 'SMASH'){ assert.deepEqual(n, o, `caso ${i}: regola di oggi`); continue; }
    nuovi++;
    assert.equal(n.rule, 'nuova', `caso ${i}`); assert.ok(DIR.usedNewRule(n)); assert.equal(n.cred, 1, `caso ${i}`);
    // cambia solo la direzione (e quello che dipende dal lato: profondità in diagonale); voto, tempo, qualità, effetto no
    for (const k of ['grade', 'cursor', 't', 'excess', 'q', 'lag', 'topspin', 'failed', 'netFault', 'weak', 'pressured', 'shot', 'assist', 'controlled'])
      assert.deepEqual(n[k], o[k], `caso ${i}: ${k}`);
    assert.equal(n.x0, 0, `caso ${i}: punto neutro al centro`);
    if (n.x !== o.x) cambiati++;
  }
  assert.ok(nuovi > 7000 && cambiati > .9*nuovi, `colpi con la regola nuova ${nuovi}, con la palla da un’altra parte ${cambiati}`);
  // l'intenzione ricostruita dagli altri controlli (eventIntent) non passa mai alla regola nuova
  const it = eventIntent({ shotType: 'topspin', speed: 1.2, dirX: .8 });
  assert.equal(it.derived, true); assert.equal(DIR.newRuleFor('nuova', it), false);
  assert.equal(DIR.newRuleFor('nuova', { shot: 'topspin', face: 0 }), true);
  assert.equal(DIR.newRuleFor('nuova', { shot: 'smash', face: 0 }), false);
  assert.equal(DIR.newRuleFor('classica', { shot: 'topspin', face: 0 }), false);
});

test('B36.1: opzione dello stand — «Classica» di base, salvata, «Nuova» (dalla B36.3 non più «in lavorazione»), il forzato dei banchi comanda', () => {
  const st = storageFinto();
  assert.equal(DIR.readDirModel({ storage: st }), 'classica', 'di base Classica');
  assert.equal(DIR.readDirModel({ storage: null }), 'classica');
  assert.equal(DIR.readDirModel({ storage: { getItem(){ throw new Error('bloccato'); } } }), 'classica', 'archivio che non risponde: Classica');
  assert.equal(DIR.writeDirModel('nuova', { storage: st }), 'nuova'); assert.equal(st.getItem(DIR.DIR_KEY), 'nuova');
  assert.equal(DIR.readDirModel({ storage: st }), 'nuova');
  assert.equal(DIR.writeDirModel('boh', { storage: st }), 'classica', 'un valore sconosciuto si salva come Classica');
  assert.equal(DIR.nextDirModel('classica'), 'nuova'); assert.equal(DIR.nextDirModel('nuova'), 'classica'); assert.equal(DIR.nextDirModel(null), 'nuova');
  st.setItem(DIR.DIR_KEY, 'nuova');
  assert.equal(DIR.dirModelFor({ storage: st }), 'nuova'); assert.equal(DIR.dirModelFor({ forced: 'classica', storage: st }), 'classica'); assert.equal(DIR.dirModelFor({ forced: 'x', storage: st }), 'nuova');
  assert.equal(DIR.DIR_KEY, 'natpf-tennis.direzione');
  // B36.3 (B77, decisione dell'utente del 22/11: «Nuova» resta accesa allo stand): la voce non dice più «in lavorazione,
  // non da provare»; dice in breve cosa fa, compresa la punta che non si legge bene. Di base resta «Classica»
  assert.equal(DIR.DIR_DEFAULT, 'classica', 'il valore di base resta «Classica»');
  assert.equal(DIR.dirButton('classica'), 'Classica'); assert.equal(DIR.dirButton('nuova'), 'Nuova'); assert.equal(DIR.dirButton('boh'), 'Classica');
  // (revisione del B73: vale anche per i minigiochi, il riscaldamento e gli scambi di prova che cominciano dopo)
  assert.equal(DIR.dirToast('nuova'), 'Direzione dei colpi: Nuova. La punta del telefono decide la direzione; quando la punta non si legge bene decide il momento del colpo, come nella Classica. Vale dalla prossima partita o minigioco; resta salvata');
  assert.equal(DIR.dirToast('classica'), 'Direzione dei colpi: Classica, come sempre. Vale dalla prossima partita o minigioco; resta salvata');
  for (const m of ['nuova', 'classica']) assert.doesNotMatch(`${DIR.dirButton(m)} ${DIR.dirToast(m)}`, /in lavorazione|non da provare/i, m);
  assert.equal(DIR.DIR_WIP, undefined, 'niente più scritta «in lavorazione»');
  // il pulsante nel pannello dello stand (index.html): scritta di base «Classica» e title che dice le due cose, senza
  // «in lavorazione»
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), btn = html.match(/<button type="button" data-staff="dir" title="([^"]*)"><span>([^<]*)<\/span><b>([^<]*)<\/b><\/button/);
  assert.ok(btn, 'pulsante «Direzione dei colpi» nel pannello dello stand');
  assert.deepEqual([btn[2], btn[3]], ['Direzione dei colpi', 'Classica']);
  assert.equal(btn[1], 'Classica (di base): la direzione dei colpi come sempre. Nuova: la punta del telefono decide la direzione; quando la punta non si legge bene decide il momento del colpo, come nella Classica. Vale dalla prossima partita e resta salvata: il chiosco e «Nuovo giocatore» non la cambiano.');
  assert.doesNotMatch(html.slice(html.indexOf('id="natpf-staff"')), /in lavorazione|non da provare/i, 'nel pannello dello stand nessuna scritta «in lavorazione»');
  assert.deepEqual({ ...DIR.DIRECTION }, { timeWeight: .3, natural: 0, follow: 0 });
});

// colpo del telefono con la forma: piatto face (−1…+1), scarto della punta dev (gradi; null = centro non ancora imparato) e,
// dallo scarto, la credibilità della punta (B36.3: faceCred, come la manda il telefono)
const colpoTel = (face, dev, extra = {}) => ({ source: 'natpf-phone', side: 'forehand', shotType: 'topspin', speed: 1.2, dirX: 0, timing: null,
  natpf: { aim: 'swing', shot: 'topspin', power: .5, latency: 0, hand: 'right', aimDev: dev, peak: 800, typical: 780, aimFull: 17,
    intent: { shot: 'topspin', power: .5, typePower: .5, depth: .5, rise: .3, face, faceCred: +faceCredFromDev(dev).toFixed(3), conf: 1 } }, ...extra });
// un colpo di chi gioca qui (P1) con il tempo u (unità della finestra, + anticipo), come il banco della direzione
function colpo(e, ev, u = 0){
  const vz = 18, lv = skillLevel(e.matchConfig.difficulty), span = directionSpan(lv)*slowFactor(vz), late = lateSpanOf(vz, lv);
  e.phase = 'RALLY'; e.ball.inPlay = true; e.ball.lastHitter = 'opponent'; e.ball.bounceCountOnCurrentSide = 1; e.ball.rallyStrokeCount = 3; e.pendingUserSwing = null;
  e.player.pos.set(0, 0, 11.4); e.player.vel.set(0, 0, 0); e.player.targetPos.copy(e.player.pos); e.player.swingCooldown = 0;
  e.ball.pos.set(.6, 1, 10.9); e.ball.vel.set(0, 0, vz); e.ball.targetLanding.set(.6, 0, 9);
  assert.ok(e._attemptPlayerRallyStrike({ ...ev, natpfTau: u >= 0 ? u*span : u*late, natpfLateSpan: late }, false));
  return e.natpfLastRacket.out;
}

test('B36.1: il motore legge la direzione a inizio partita (cambiarla in partita vale dalla partita dopo); il forzato comanda', () => {
  const real = Math.random, ls = globalThis.localStorage; Math.random = () => .5;
  try {
    globalThis.localStorage = storageFinto();
    const e = createHeadlessEngine({ difficulty: 'pro' });
    e.startNewMatch({ showStartBanner: false });
    assert.equal(e.natpfDirModel, 'classica', 'di base Classica');
    assert.equal(colpo(e, colpoTel(.5, 10)).rule, undefined, 'colpo con la regola di oggi');
    DIR.writeDirModel('nuova');                                   // lo staff la cambia durante la partita
    assert.equal(e.natpfDirModel, 'classica', 'la partita in corso resta con la sua regola');
    assert.equal(colpo(e, colpoTel(.5, 10)).rule, undefined);
    e.startNewMatch({ showStartBanner: false });                  // partita dopo
    assert.equal(e.natpfDirModel, 'nuova');
    const credibile = colpo(e, colpoTel(.5, 10));
    assert.deepEqual([credibile.rule, credibile.cred], ['nuova', 1], 'telefono con la forma, cima credibile: regola nuova piena');
    // B36.3: centro della mira non ancora imparato (aimDev nullo): piatto 0 e credibilità 0. Il colpo resta del modello
    // «Nuova» (rule: il registro lo conta), ma la palla è quella di «Classica» (prima: piatto 0 con la regola nuova)
    const senza = colpo(e, colpoTel(0, null));
    assert.deepEqual([senza.rule, senza.cred], ['nuova', 0], 'scarto della punta che manca: modello «Nuova», credibilità 0');
    assert.equal(colpo(e, { source: 'audit', side: 'forehand', shotType: 'topspin', speed: 1.2, dirX: .5 }).rule, undefined, 'mouse e tastiera: regola di oggi');
    assert.equal(colpo(e, { source: 'webcam', side: 'forehand', shotType: 'topspin', speed: 1.2, dirX: .5, natpf: { aim: 'swing', shot: 'topspin', source: 'webcam', latency: 0, hand: 'right', wrist: .5 } }).rule, undefined, 'webcam (intenzione ricostruita): regola di oggi');
    // il forzato a mano (test e banchi: natpfDirRule) comanda sulla scelta salvata
    e.natpfDirRule = 'classica'; e.startNewMatch({ showStartBanner: false });
    assert.equal(e.natpfDirModel, 'classica');
    // sul computer del P2 della sfida vale «Classica» finché l'host non la manda (snapshot)
    const p2 = createHeadlessEngine({ difficulty: '1v1' }); Object.assign(p2, { playerRole: 'p2', isMultiplayer: true });
    p2.startNewMatch({ showStartBanner: false });
    assert.equal(p2.natpfDirModel, 'classica', 'P2 della sfida: Classica fino allo snapshot dell’host, anche con «Nuova» salvata qui');
  } finally { Math.random = real; globalThis.localStorage = ls; }
});

test('B36.1: il registro dello stand scrive la direzione della partita (dir) e i colpi con la regola nuova (nr)', async () => {
  const real = Math.random; Math.random = () => .5;
  try {
    const righe = async dir => {
      const e = createHeadlessEngine({ difficulty: 'pro' }), coda = codaMemoria();
      if (dir) e.natpfDirRule = dir;
      const R = new RegistroStand({ engine: e, ui: {}, coda, storage: storageFinto(), now: () => e.elapsedTime*1000, wallNow: () => Date.UTC(2026, 10, 20, 10), win: null, raf: () => {}, timers: false });
      e.startNewMatch({ showStartBanner: false });
      for (const [face, u] of [[.5, 0], [0, .4], [-.4, -.3]]){ colpo(e, colpoTel(face, DIR.devOfFace(face)), u); for (let i = 0; i < 240 && e.ball.inPlay; i++) e.step(1/120); if (e.ball.inPlay) e._awardPoint('player', 'Nice Shot!'); }
      // un colpo del mouse nella stessa partita: regola di oggi anche con «Nuova»
      colpo(e, { source: 'audit', side: 'forehand', shotType: 'topspin', speed: 1.2, dirX: .3 }); for (let i = 0; i < 240 && e.ball.inPlay; i++) e.step(1/120); if (e.ball.inPlay) e._awardPoint('player', 'Nice Shot!');
      await R.blocco();
      const rows = []; for (const b of await coda.elenco()) for (const l of (await coda.leggi(b.id)).trim().split('\n')) rows.push(JSON.parse(l));
      return rows;
    };
    const C = await righe(null), N = await righe('nuova');
    assert.equal(C.find(r => r.k === 'partita').dir, 'classica');
    assert.ok(C.filter(r => r.k === 'colpo').every(c => c.nr === undefined));
    assert.equal(N.find(r => r.k === 'partita').dir, 'nuova');
    assert.deepEqual(N.filter(r => r.k === 'colpo').map(c => c.nr), [1, 1, 1, undefined], 'tre colpi del telefono con la regola nuova, il colpo del mouse no');
  } finally { Math.random = real; }
});

// Revisione del B73 (docs/b73/unione.md, «Revisione e sistemazione», rilievo «super-regola-nuova»): il piano §5.2 metteva il
// colpo super tra gli «invariati» insieme a schiacciata e servizio. Scelta fissata qui (chiarimento del piano, non cambia la
// D1): il super scatta e agisce come oggi (stesse condizioni, profondità, altezza sul nastro, effetto, B42), la sua direzione
// è quella del colpo da cui nasce (con «Nuova», la regola nuova). Rifare l'esito senza dir quando scatta il super darebbe un
// salto nascosto sulla soglia della forza (SUPER.power) e due regole nello stesso scambio (contro la frase finale del §5.2)
test('B36.1 (revisione B73): il colpo super scatta allo stesso modo con «Classica» e «Nuova»; con «Nuova» la sua direzione è quella della regola nuova', () => {
  // i 10 000 casi con il gesto forte e chiaro, colpi che possono diventare super, palla spesso alta, buona qualità e tempo
  // dimezzato (nei casi a caso il super scatta solo 3 volte): restano lato, velocità della palla, livelli, intenzioni
  // ricostruite, tempi fuori finestra
  // (B36.3: cima credibile, faceCred 1: la direzione della regola nuova piena)
  const casi = casiB36().map((c, i) => ({ ...c, intent: { ...c.intent, shot: ['topspin', 'flat', 'smash'][i % 3], typePower: .86 + .14*((i*7919) % 100)/100, conf: .9, faceCred: 1 },
    contactY: i % 2 ? 1.5 : c.contactY, quality: .95, touch: .95, pressure: 1, hotPress: 1, timing: c.timing/2 }));
  let on = 0, nuoviSuper = 0, altrove = 0;
  for (const [i, c] of casi.entries()){
    const o = strokeOutcome(c), n = strokeOutcome({ ...c, dir: 'nuova' });
    // gli stessi argomenti del motore (ballSide dal lato della palla rispetto a chi colpisce: qui il segno di hitX)
    const sa = { intent: c.intent, contact: c.contact, ballSide: Math.sign(c.hitX)*.5, contactY: c.contactY, ballVz: c.ballVz ?? 15, shortBall: c.shortBall };
    const so = superShot({ ...sa, out: o }), sn = superShot({ ...sa, out: n });
    assert.deepEqual(sn, so, `caso ${i}: il super scatta (o no) per gli stessi motivi`);
    if (so.on && n.rule === 'nuova'){ nuoviSuper++; if (n.x !== o.x) altrove++; }
    if (so.on) on++;
  }
  // (oggi: 3746 super, 1473 con la regola nuova, tutti con la palla da un'altra parte; gli altri sono schiacciate e
  // intenzioni ricostruite, con la regola di oggi)
  assert.ok(on > 3000 && nuoviSuper > 1000 && altrove > .9*nuoviSuper, `super ${on}, con la regola nuova ${nuoviSuper}, palla altrove ${altrove}`);
});

test('B36.1 (revisione B73): nel motore, con «Nuova» il super su una palla alta (gesto 0,95) è lo stesso super di «Classica», ma va dove dice la punta', () => {
  const tiro = (dir, dev, tau) => {
    const real = Math.random; Math.random = () => .5;
    try {
      const e = createHeadlessEngine({ difficulty: 'pro' }); e.natpfDirRule = dir; e.startNewMatch({ showStartBanner: false });
      const p = e.player;
      e.phase = 'RALLY'; e.ball.inPlay = true; e.ball.lastHitter = 'opponent'; e.ball.bounceCountOnCurrentSide = 1; e.ball.rallyStrokeCount = 3;
      p.pos.set(0, 0, 11.4); p.vel.set(0, 0, 0); p.targetPos.copy(p.pos);
      e.ball.pos.set(.6, 1.45, 10.9); e.ball.vel.set(0, 0, 18);                     // palla alta: super possibile
      const ev = { source: 'natpf-phone', side: 'forehand', shotType: 'flat', speed: 1.6, dirX: 0, timing: null,
        natpf: { aim: 'swing', shot: 'flat', power: .95, latency: 0, hand: 'right', aimDev: dev, peak: 1400, typical: 780, aimFull: 17,
          intent: { shot: 'flat', power: .95, typePower: .95, depth: .9, rise: 0, face: 0, faceCred: +faceCredFromDev(dev).toFixed(3), conf: 1 } } };
      e._natpfRacketShot({ ...ev, natpfTau: tau, natpfLateSpan: .075 }, p, { lateral: .6 });
      return e.natpfLastRacket;
    } finally { Math.random = real; }
  };
  let diversi = 0;
  for (const tau of [-.04, .04]){
    const c = tiro('classica', 0, tau), n = tiro('nuova', 0, tau);
    assert.equal(c.super, 'alta', `tempo ${tau}: super con «Classica»`); assert.equal(n.super, 'alta', `tempo ${tau}: super con «Nuova»`);
    assert.equal(c.out.rule, undefined); assert.equal(n.out.rule, 'nuova', 'la direzione del super segue la regola nuova'); assert.equal(n.out.cred, 1);
    // quello che decide il super non cambia: altezza sul nastro, effetto, profondità minima del super
    assert.equal(n.out.clear, c.out.clear); assert.equal(n.out.topspin, c.out.topspin); assert.equal(n.out.topspin, SUPER.topspin);
    assert.ok(n.out.depth >= SUPER.minDepth && c.out.depth >= SUPER.minDepth);
    if (Math.abs(n.out.x - c.out.x) > .1) diversi++;
  }
  assert.equal(diversi, 2, 'cima al centro: con «Nuova» il tempo pesa meno e la palla va da un’altra parte');
  // B36.3: lo stesso super con lo scarto della punta che manca: scatta uguale, e la palla è quella di «Classica»
  for (const tau of [-.04, .04]){
    const c = tiro('classica', null, tau), n = tiro('nuova', null, tau);
    assert.equal(n.super, 'alta'); assert.deepEqual([n.out.rule, n.out.cred], ['nuova', 0]);
    assert.equal(n.out.x, c.out.x, `tempo ${tau}: cima non credibile, la direzione del super è quella di «Classica»`); assert.equal(n.out.depth, c.out.depth);
  }
});
