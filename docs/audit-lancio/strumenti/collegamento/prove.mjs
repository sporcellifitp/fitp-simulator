// Scratch di verifica dell'audit del collegamento telefono↔gioco. Non modifica il repository.
const R = new URL('../../../../', import.meta.url).pathname;
const { createClock } = await import(R + 'site/js/tennis/pairing.js');
const { phoneInputTime, INPUT_TIME } = await import(R + 'site/js/tennis/input-time.js');
const { retryPlan, lifeCheck, LIFE, kickNow } = await import(R + 'site/js/tennis/link-life.js');
const { touchLockActive } = await import(R + 'site/js/tennis/phone-touch-lock.js');
const { phoneHealth, createPhoneWatch, createResync, WATCH } = await import(R + 'natpf-tennis/src/natpf/natpf_phone_watch.js');
const { iceAllowed } = await import(R + 'site/js/tennis/ice-route.js');
const { createRacketMotion } = await import(R + 'site/js/tennis/racket-motion.js');

console.log('=== A. Orologio del telefono che si ferma (schermo spento N s, collegamento che sopravvive) ===');
for (const sleepMs of [300, 1500, 4000]){
  const clock = createClock();
  // prima del sonno: orologio del telefono = locale + 5000; 12 scambi con rtt 20..31 ms
  let pc = 100000; const off0 = 5000;
  for (let i = 0; i < 12; i++){ const rtt = 20 + i; clock.add(pc, pc + rtt/2 + off0, pc + rtt); pc += 1000; }
  // sonno: performance.now() del telefono non avanza per sleepMs → off vero = off0 - sleepMs
  const off1 = off0 - sleepMs; pc += sleepMs;
  const out = [];
  for (let s = 0; s < 14; s++){
    // un nuovo scambio al secondo dopo il risveglio, rtt 40 ms (un po' peggiore dei migliori di prima)
    clock.add(pc, pc + 20 + off1, pc + 40); pc += 1000;
    // colpo: picco 60 ms fa sul telefono, arriva ora
    const now = pc + 500, pk = now - 60 + off1;
    const at = phoneInputTime({ peakMs: pk, nowMs: now, clock, latencyMs: 50 });
    out.push(at == null ? 'SCARTATO' : `${Math.round(now - at*1000)}ms`);
  }
  console.log(`sonno ${sleepMs} ms → età del colpo vista dal computer nei 14 s dopo (vera: 60 ms):`, out.join(' '));
}

console.log('\n=== B. Tentativi via internet e blocco dei tocchi ===');
let wait = 0, n = 0; for (let t = 0; ; t++){ const p = retryPlan({ tries: t, stand: false, lan: false }); if (!p.again){ n = t; break; } wait += p.waitMs; }
console.log(`via internet: ${n} tentativi automatici, attese sommate ${wait/1000} s, poi again=false (LAN: ${retryPlan({ tries: 500, lan: true }).again})`);
console.log('blocco dei tocchi con linkState "lost" (paired = pair && linkState !== "denied"):', touchLockActive({ requested: true, overridden: false, paired: true, sensor: 'ready', gate: null }));
console.log('kickNow lost/visibile:', kickNow({ linkState: 'lost', hidden: false }), '· on:', kickNow({ linkState: 'on', hidden: false }));

console.log('\n=== C. Buco totale della rete in pieno scambio: quando arriva la pausa? ===');
for (const rtt of [40, 200]){
  for (const lastStAgo of [100, 900]){
    const watch = createPhoneWatch(); let paused = null, firstBad = null;
    for (let t = 0; t <= 6000; t += 16){
      // a t=0 si ferma tutto: fo vecchio di t, ultimo «st» arrivato lastStAgo ms prima del buco con sa 20 ms
      const h = phoneHealth({ connected: true, phone: 'ready', vis: true, rates: { fo: { ageMs: t } }, sensorAge: 20, beatAgeMs: t + lastStAgo, rtt });
      if (!h.ok && firstBad == null) firstBad = t;
      const a = watch.update(h, { inField: true, rally: true, now: t });
      if (a?.kind === 'pause'){ paused = { t, why: a.why }; break; }
    }
    console.log(`rtt ${rtt} ms, ultimo st ${lastStAgo} ms prima: salute non ok da ${firstBad} ms, pausa a ${paused?.t} ms (${paused?.why})`);
  }
}
{
  // il punto finisce durante il tratto «degradato ma ok»: si rigioca?
  const watch = createPhoneWatch(); let res = null;
  for (let t = 0; t <= 6000; t += 16){
    const h = phoneHealth({ connected: true, phone: 'ready', vis: true, rates: { fo: { ageMs: t } }, sensorAge: 20, beatAgeMs: t + 500, rtt: 40 });
    const rally = t < 1200;                      // la palla passa a 1,2 s: punto perso, fase POINT_OVER
    const a = watch.update(h, { inField: true, rally, now: t });
    if (a?.kind === 'pause'){ res = { t, replay: watch.replay }; break; }
  }
  console.log('buco a t=0, punto perso a 1,2 s senza racchetta → pausa a', res.t, 'ms, punto rigiocato:', res.replay);
}
{
  const rs = createResync(); let at = null;
  for (let t = 0; t <= 6000; t += 16){
    const h = phoneHealth({ connected: true, phone: 'ready', vis: true, rates: { fo: { ageMs: 401 + t } }, sensorAge: 20, beatAgeMs: 500, rtt: 40 });
    if (rs.update(h, { paused: false, busy: false, now: t })){ at = t; break; }
  }
  console.log('solo il canale veloce fermo (st che arrivano): «Ricollega» automatico dopo', at, 'ms (tra un punto e l\'altro)');
}

console.log('\n=== D. TURN nostro dal programma Windows (gioco su https://localhost:17443/?lan=1&tel=internet…) ===');
const loc = s => ({ search: s, href: 'https://localhost:17443/' + s });
console.log('iceAllowed gioco nel programma:', iceAllowed(loc('?lan=1&tel=internet&phone=https%3A%2F%2Fx.workers.dev%2Fnatpf%2Ftennis%2Fracchetta.html'), true));
console.log('iceAllowed pagina del telefono pubblica:', iceAllowed({ search: '?ed=generico&lg=it', href: 'https://x.workers.dev/natpf/tennis/racchetta?ed=generico&lg=it' }, true));

console.log('\n=== E. Controllo di vita ===');
console.log('LIFE', LIFE, '· INPUT_TIME', INPUT_TIME);
console.log('silenzio 9,9 s:', lifeCheck({ now: 20000, lastSeen: 10100, prevTick: 19000 }).drop, '· 10,1 s:', lifeCheck({ now: 20000, lastSeen: 9900, prevTick: 19000 }).drop);

console.log('\n=== F. Flusso del movimento (bin/sm): buco > 150 ms tra due campioni ===');
{
  const m = createRacketMotion(); let t = 0, now = 0;
  for (let i = 0; i < 40; i++){ m.push({ sequence: i, t, rot: [0, 0, 200] }, now); t += 25; now += 25; }
  const before = m.sample(now).rotation.map(v => +v.toFixed(3));
  t += 200; now += 200; m.push({ sequence: 48, t, rot: [0, 0, 200] }, now);
  const after = m.sample(now).rotation.map(v => +v.toFixed(3));
  console.log('rotazione prima del buco', before, '→ dopo un buco di 225 ms', after, '(identità = racchetta al centro)');
}
