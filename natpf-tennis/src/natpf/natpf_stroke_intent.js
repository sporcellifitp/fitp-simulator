// Telefono come racchetta: dal gesto all'intenzione del colpo, sul computer (docs/NATPF_RACCHETTA_VIRTUALE.md §3).
// Il telefono misura la forma del colpo nel riferimento della gravità (site/js/tennis/stroke-shape.js): piano dello
// swing, verso della testa della racchetta, inclinazione del manico, velocità. Qui diventa:
//   • tipo di colpo, con margini chiari (un colpo speciale solo se il gesto lo dice davvero, altrimenti colpo normale);
//   • forza (velocità vera del gesto, rispetto al proprio colpo tipico se c'è la calibrazione);
//   • profondità voluta (forza e, poco, ampiezza: un colpo bloccato è un poco più corto, uno compatto e veloce no);
//   • mira del piatto rispetto al proprio colpo abituale per lato (zona morta: i colpi normali non si spostano).
// Niente caso: lo stesso gesto dà sempre la stessa intenzione. Tempo ed esecuzione li aggiunge il motore all'impatto
// (natpf_stroke_outcome.js), quando sa dov'è la palla.
//
// Riferimenti dei giochi con il controller di movimento: swing dal basso verso l'alto = pallonetto se deciso e verticale,
// top spin se il piano resta orizzontale; dall'alto verso il basso = tagliato, morbido o corto = palla corta; swing
// dall'alto su una palla alta = schiacciata.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const finite = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

export const INTENT = Object.freeze({
  lobRise: .6,       // pallonetto, senza la propria salita abituale: la testa sale decisa…
  lobPlane: .55,     // … con lo swing nettamente verticale (|piano| fino a così: piano inclinato di oltre 57°). Era .8: il
                     // 23/10 un dritto da 1005 °/s in top spin (piano 0,65, salita 0,63) è diventato un pallonetto in rete
  // Con la salita abituale (calibrazione o, dopo qualche colpo, imparata giocando): la testa sale almeno lobRelMin e
  // lobRel più del proprio colpo normale, con lo swing più verticale che orizzontale (|piano| fino a lobRelPlane).
  // 29/10 pomeriggio: con il telefono nel palmo e la punta in avanti i colpi normali di chi gioca scendono (salita
  // −0,3…0) e i suoi gesti dal basso verso l'alto arrivavano a 0,53–0,64 con il piano a 0,47–0,61: tre su quattro
  // restavano top spin. Il top spin pieno di chi ha la salita abituale 0,3 (0,63, piano 0,65) resta un top spin
  lobRelMin: .5, lobRel: .45, lobRelPlane: .7,
  lobSoft: .3,       // … oppure con un gesto lento (circa 580 °/s: un pallonetto difensivo). Era .55 (850 °/s, un dritto
                     // normale di chi gioca da amatore): ogni dritto in salita oltre 33° diventava un pallonetto
  lobSoftOver: .35,  // gesto lento: basta che la testa salga di tanto oltre la propria salita abituale (almeno lobRise).
                     // 28/10 sera: a rete il braccio alzato sopra la testa (salita 0,71, forza 0,13) restava un top spin
                     // perché con la salita abituale 0,3 la soglia era 0,9
  lobStrong: .7,     // B77 (22/11, solo con il telefono che riordina gli assi del giroscopio, classifyStroke axesFixed):
                     // sopra questa forza per il tipo un gesto che sale con lo swing verticale non è un pallonetto ma
                     // un top spin (un pallonetto è un gesto morbido o medio). Misure in docs/b77/riconoscimento.md §2
                     // (scripts/audit/pallonetto-forte.mjs): il pallonetto del tutorial imitato a 0,8–1,25× arriva a
                     // 0,59 (a 1,4× 0,67); 0,70 vale circa 1020 °/s senza colpo tipico, 1,25× il proprio colpo da 800 °/s
  topRise: .15,      // top spin: la testa sale almeno un poco
  sliceRise: -.22,   // tagliato: la testa scende
  dropPower: .36,    // palla corta: tagliato morbido (forza fino a così) e verticale (|piano| fino a dropVerticalPlane) …
  dropSoft: .28,     // … o nettamente morbido (forza fino a così, anche con lo swing orizzontale: B18, D13) …
  dropAngle: 48,     // … o corto (ampiezza dello swing fino a così, gradi), ma sempre un gesto vero (almeno dropMinAngle:
  dropMinAngle: 15,  // il 23/10 12 palle corte su 14 venivano da micro-movimenti di 3–32°)
  dropSoftRise: -.12, dropVerticalPlane: .55, // taglio verticale morbido anche con pronazione abituale
  dropDeepRise: -.4, // B18 (revisione di D13): con la testa che scende decisa (fino a così) il gesto è un tagliato anche se
                     // verticale (presa a racchetta: tagliato −0,57/−0,80, palla corta −0,23/−0,25): palla corta solo se
                     // nettamente morbido (dropSoft)
  flatRise: .12,     // piatto: testa in piano (|salita| fino a così) …
  flatPower: .62,    // … e gesto forte
  smashRise: -.08,   // schiacciata (solo con la palla alta): la testa scende o almeno non sale…
  smashPlane: .55,   // … oppure swing verticale (|piano| sotto così) con il manico alto
  smashTilt: .4,
  smashMaxRise: 0,   // B18 (D7): … e la testa che non sale (un gesto che sale non è mai schiacciata)
  smashPower: .3,
  peakLow: 250, peakHigh: 1350,   // °/s: forza assoluta da 0 a 1 (i dritti veri arrivano a 1200–1650 °/s)
  compact: 30, wide: 100,          // gradi: swing corto (profondità ridotta) … ampio (profondità piena)
  reachDepth: .8,                  // profondità voluta di uno swing corto rispetto a uno ampio alla stessa forza (era
                                   // 0,55: un colpo compatto ma veloce perdeva quasi metà della profondità)
  faceDead: 3, faceSpan: 14,       // gradi: zona morta e scarto per la mira piena del piatto (27/10: era 8 e 28; un
                                   // piatto girato apposta di 15° vale ora .4, prima .25: la mira risponde prima).
                                   // 29/10: era 5 e 25; richiesta «angolazione più sensibile»: 15° valgono .6, la
                                   // mira piena a 23° (con il centro che si corregge sui colpi veri, createAimModel).
                                   // B15 (08/11, «gli scambi vanno quasi sempre nella stessa direzione»): era 20; ora
                                   // la mira piena a 17°, 10° valgono .5. Banco scripts/audit/colpi.mjs, persona vera
                                   // (piatto ±12° attorno al proprio colpo): x p10/p90 −3,04/+3,13 → −3,24/+3,58 m
                                   // (p90−p10 6,17 → 6,82, palle oltre 2,5 m dal centro 30 → 37%); piatto girato di 15°
                                   // 1,9–2,3 → 2,7–3,3 m dal colpo dritto; +30° tenuto ×14 alla fine 1,72 → 2,50 m.
                                   // Il prezzo: il piatto sbagliato di qualche grado sposta di più (5° ≈ 1 m)
  faceTrust: 45, faceTrustSpan: 15, // gradi: oltre faceTrust lo scarto è sempre meno credibile, oltre +span non conta. Il
                                   // 23/10 26 mire su 67 erano sature (scarti di 50–77° da un centro imparato male):
                                   // aggiungevano fino a 1,2 m di lato da una misura sbagliata
  riseRefMin: -.6, riseRefMax: .3, // salita abituale (calibrazione) che si tiene in conto, al massimo
  relPower: .6, relGain: .9, classGain: .6, // forza relativa al proprio colpo tipico (metà della forza): relPower con il
                                   // colpo tipico, relGain per ogni volta il colpo tipico in più o in meno (prima
                                   // .6·picco/tipico, cioè relGain .6). B15, secondo giro («stessa velocità»): relGain
                                   // .9 per l'esito; banco colpi.mjs, persona vera (gesto 1 ± 0,3 del proprio colpo):
                                   // forza p10/p90 .29/.79 → .23/.85, km/h p10/p50/p90 79,1/92,9/118,4 → 75,7/92,9/119,8
                                   // (p90−p10 39,3 → 44,1; prima del B15 33,4), profondità p90−p10 2,90 → 3,35 m; il
                                   // colpo tipico resta a .5. Con 1 il gesto 1,4× e 1,6× andavano alla stessa velocità
                                   // (123,4 e 123,2 km/h: in cima la decide l'altezza sulla rete). classGain: la pendenza
                                   // di prima per riconoscere il tipo di colpo (flatPower, dropPower, lobSoft) e per il
                                   // colpo super (superStrength): con la pendenza nuova anche lì il 2% dei colpi della
                                   // persona vera passava da top spin a piatto, tagliati morbidi diventavano palle corte
                                   // (4 prove di natpf-racchetta rosse) e il super era possibile da 1,4× invece di 1,5×
});
export const SHOTS = Object.freeze(['topspin', 'flat', 'slice', 'drop', 'lob', 'smash']);

// Forza 0…1: velocità vera del telefono al picco; con un proprio colpo tipico (calibrazione) per metà relativa a quello.
// gain: pendenza della parte relativa (INTENT.relGain per l'esito del colpo, INTENT.classGain per riconoscerne il tipo)
export function strokePower(peak, ref = null, gain = INTENT.relGain){
  const p = finite(peak, NaN);
  if (!Number.isFinite(p)) return .5;
  const abs = clamp((p - INTENT.peakLow)/(INTENT.peakHigh - INTENT.peakLow));
  return Number.isFinite(ref) && ref > 60 ? clamp(.5*abs + .5*clamp(INTENT.relPower + gain*(p/ref - 1))) : abs;
}
// Forza del gesto per il confronto con i propri gesti (personalSpecial): la parte assoluta, dal picco vero se c'è.
// Non dipende dal colpo tipico, che si sposta con i colpi della partita: prima i prototipi del pallonetto e della palla
// corta, imparati negli esercizi con la forza relativa alla calibrazione, non erano più confrontabili con i gesti della
// partita (stesso gesto: forza 0,31 negli esercizi, poi 0,39–0,58) e la palla corta finiva letta come un dritto
export const shapePower = s => strokePower(Number.isFinite(s?.rawPeak) ? s.rawPeak : s?.peak);
// Quanto è ampio lo swing: 0 corto … 1 ampio (la profondità voluta lo segue)
export const swingReach = angle => (Number.isFinite(angle) ? clamp((angle - INTENT.compact)/(INTENT.wide - INTENT.compact)) : .7);

// Tipo di colpo dalla forma. ballHigh: la palla all'impatto sarà alta (zona della schiacciata); se non si sa, null.
// riseRef: salita abituale dei propri colpi normali in quel verso (imparata giocando o dalla calibrazione,
// natpf_phone_racket.habitualRise). Con il telefono in verticale nel pugno il polso che prona abbassa la testa della
// racchetta virtuale anche nel colpo normale (presa del 19/10), con il telefono nel palmo e la punta in avanti il colpo
// normale scende (29/10): top spin e piatto si leggono rispetto a questa; tagliato e schiacciata si spostano solo per
// diventare più difficili, il pallonetto si misura sopra il proprio colpo normale. Senza (null) le soglie assolute.
// Restituisce { shot, conf (margine 0…1 dalla soglia più vicina), why }, più byShape: true quando il colpo è riconosciuto
// dalla sua forma senza la salita abituale (palla corta «taglio verticale morbido»): non insegna la salita abituale
// (natpf_phone_racket.createRiseModel.learn).
// axesFixed (B77, decisione dell'utente del 22/11: «ritocco piccolo + dati»): il telefono riordina la rotazione del
// giroscopio (Android con «Assi del giroscopio: Corretti»: lo dice lui al computer, natpf_phone_racket.axesFixed). Con
// l'ordine corretto salita e piano sono quelli veri, e un gesto FORTE che sale con lo swing inclinato era letto pallonetto
// a qualunque forza: allora sopra INTENT.lobStrong la regola «testa che sale decisa + swing verticale» non vale e il gesto
// è il colpo che sarebbe senza (sempre un top spin: la testa sale ben oltre topRise). Senza (false: «Come prima», iPhone,
// pagine del telefono di prima) la classificazione è quella di prima del B77, identica.
export function classifyStroke(shape, { power = .5, angle = null, ballHigh = null, riseRef = null, axesFixed = false } = {}){
  const I = INTENT, r = finite(shape?.rise), P = Math.abs(finite(shape?.plane, 1)), tilt = finite(shape?.tilt), p = clamp(finite(power, .5));
  const ref = clamp(finite(riseRef), I.riseRefMin, I.riseRefMax), rel = r - ref;
  const known = Number.isFinite(Number(riseRef)) && riseRef !== null;
  const lobAt = known ? Math.max(I.lobRelMin, ref + I.lobRel) : I.lobRise, lobPlane = known ? I.lobRelPlane : I.lobPlane, sliceAt = I.sliceRise + Math.min(0, ref), smashAt = I.smashRise + Math.min(0, ref);
  const m = (v, scale) => +clamp(Math.abs(v)/scale).toFixed(2);
  const said = r.toFixed(2) + (ref ? `, abituale ${ref.toFixed(2)}` : '');
  // B18 (D7): il ramo «swing verticale e manico alto» solo se la testa non sale (r ≤ smashMaxRise): un gesto che sale non è
  // mai una schiacciata. Prima con la palla alta metà dei pallonetti del tutorial diventavano schiacciate
  if (ballHigh && p >= I.smashPower && (r <= smashAt || (P < I.smashPlane && tilt >= I.smashTilt && r <= I.smashMaxRise)))
    return { shot: 'smash', conf: Math.max(m(smashAt - r, .3), m(I.smashPlane - P, .3)), why: ['palla alta', r <= smashAt ? `dall'alto (${said})` : `swing verticale, manico alto (${tilt.toFixed(2)})`] };
  const softLobAt = Math.max(I.lobRise, ref + I.lobSoftOver);
  // B77: gesto forte che sale, con gli assi corretti: non è un pallonetto per questa regola (più giù diventa top spin)
  const strongLob = !!axesFixed && p > I.lobStrong && r >= lobAt && P <= lobPlane;
  if (r >= lobAt && P <= lobPlane && !strongLob)
    return { shot: 'lob', conf: m(r - lobAt, .3), why: [`la testa sale decisa (${said})`, `swing verticale (${P.toFixed(2)})`] };
  if (p <= I.lobSoft && r >= softLobAt)
    return { shot: 'lob', conf: m(r - softLobAt, .3), why: [`la testa sale decisa (${said})`, `gesto morbido (${p.toFixed(2)})`] };
  // Una carezza verticale resta una palla corta: non deve scendere ancora oltre la pronazione del dritto.
  // B18 (revisione di D13): con la discesa decisa (r ≤ dropDeepRise) serve la forza del nettamente morbido. Con la presa a
  // racchetta (quella insegnata dal B17) il tagliato del tutorial è uno swing verticale (|piano| 0,20–0,29) che scende
  // −0,57/−0,80: a 0,7–0,9× (forza 0,27–0,36) finiva qui come palla corta. La palla corta del tutorial scende −0,23/−0,25
  const deep = r <= I.dropDeepRise;
  if ((!Number.isFinite(angle) || angle >= I.dropMinAngle) && r <= I.dropSoftRise && P <= I.dropVerticalPlane && p <= (deep ? I.dropSoft : I.dropPower))
    return { shot: 'drop', conf: Math.min(m(I.dropSoftRise - r, .3), m(I.dropPower - p, .2)), why: ['taglio verticale morbido', `discesa ${r.toFixed(2)}, forza ${p.toFixed(2)}`], byShape: true };
  if (r <= sliceAt){
    // palla corta: morbido o corto, ma un gesto vero (senza ampiezza misurata vale com'era). B18 (D13 del rapporto B16):
    // morbido vuol dire nettamente morbido (fino a dropSoft), oppure morbido (fino a dropPower) e verticale (|piano| fino a
    // dropVerticalPlane). Prima bastava dropPower: il tagliato del tutorial (swing orizzontale, |piano| 0,9) imitato a
    // 0,8–0,9× diventava una palla corta (2 m invece di 8). Tra le due soglie il colpo resta un tagliato, più corto
    const real = !Number.isFinite(angle) || angle >= I.dropMinAngle;
    // (revisione: verticale e con la testa che non scende decisa; vedi dropDeepRise)
    const softAt = P <= I.dropVerticalPlane && !deep ? I.dropPower : I.dropSoft;
    const soft = real && p <= softAt, short = real && Number.isFinite(angle) && angle <= I.dropAngle;
    if (soft || short) return { shot: 'drop', conf: Math.min(m(sliceAt - r, .3), soft ? m(softAt - p, .2) : m(I.dropAngle - angle, 20)), why: [`dall'alto in basso (${said})`, soft ? `morbido (${p.toFixed(2)})` : `corto (${Math.round(angle)}°)`] };
    return { shot: 'slice', conf: m(sliceAt - r, .3), why: [`dall'alto in basso (${said})`] };
  }
  if (rel >= I.topRise) return { shot: 'topspin', conf: m(rel - I.topRise, .3), why: [`dal basso verso l'alto (${said})`, ...(strongLob ? [`gesto forte (${p.toFixed(2)}): non pallonetto`] : [])] };
  if (p >= I.flatPower && Math.abs(rel) <= I.flatRise) return { shot: 'flat', conf: Math.min(m(p - I.flatPower, .2), m(I.flatRise - Math.abs(rel), .12)), why: [`in piano e forte (${p.toFixed(2)})`] };
  return { shot: 'topspin', conf: .5, why: ['colpo normale'] };
}

// Pallonetto e palla corta personali: prototipi della forma dei propri gesti fatti a richiesta negli esercizi del
// riscaldamento (lob, drop: { rise, plane (|piano|), power }) e del proprio colpo normale (normal, imparato giocando).
// Segnalazione del 23/10, sera: pallonetti e palle corte quasi mai riconosciuti. Con il telefono dritto nel pugno e il
// gesto fatto di polso la testa virtuale (asse lungo del telefono) si muove di lato: un pallonetto vero dava salita
// 0,2 (soglia 0,6) e una palla corta −0,07, come un dritto. Le soglie fisse non vedono la differenza, il confronto con i
// propri gesti sì. Il gesto è il colpo speciale se è più vicino al proprio pallonetto (o alla propria palla corta) che al
// proprio colpo normale di almeno «margin», entro «maxDist»; un prototipo troppo simile al colpo normale (sotto
// «minSep») non si usa. Distanze in unità di «scale»; power è la forza assoluta del gesto (shapePower).
// riseGuard: se il proprio colpo speciale sale (o scende) di almeno tanto più del proprio colpo normale, il gesto deve
// arrivare almeno a metà strada in quel verso (con il solo pallonetto imparato, una palla corta, verticale e morbida,
// era più vicina al pallonetto che al colpo normale e si leggeva pallonetto)
export const PERSONAL = Object.freeze({ scale: Object.freeze({ rise: .3, plane: .3, power: .25 }), maxDist: 1.6, margin: .2, minSep: .9, riseGuard: .12 });
const shapeDist = (a, b) => { const S = PERSONAL.scale; return Math.hypot((a.rise - b.rise)/S.rise, (a.plane - b.plane)/S.plane, (a.power - b.power)/S.power); };
// il proprio colpo speciale si distingue dal proprio colpo normale (altrimenti non si può riconoscere)
export const shapeDistinct = (p, normal) => !!p && !!normal && shapeDist(p, normal) >= PERSONAL.minSep;
export function personalSpecial(f, { normal = null, lob = null, drop = null } = {}){
  if (!normal || !f) return null;
  let best = null;
  const sameWay = p => { const d = p.rise - normal.rise; return Math.abs(d) < PERSONAL.riseGuard || (f.rise - normal.rise)*Math.sign(d) >= .5*Math.abs(d); };
  for (const [shot, p] of [['lob', lob], ['drop', drop]]){
    if (!shapeDistinct(p, normal) || !sameWay(p)) continue;
    const d = shapeDist(f, p);
    if (!best || d < best.d) best = { shot, d };
  }
  if (!best) return null;
  const dN = shapeDist(f, normal);
  return best.d <= PERSONAL.maxDist && best.d + PERSONAL.margin < dN ? { shot: best.shot, d: +best.d.toFixed(2), dN: +dN.toFixed(2) } : null;
}

// Sensibilità della mira (opzione dello staff nel pannello dello stand, B16 · decisione (d) dell'utente «ok ma come lo
// misuro?»): gradi di scarto del piatto per la mira piena. alta = 17° (B15: INTENT.faceDead + INTENT.faceSpan, la base),
// media = 20° (faceSpan 17), bassa = 23° (faceSpan 20, quella di prima del B15). Cosa cambia, nel banco
// (scripts/audit/colpi.mjs --mode=lato, persona vera, partite da 40 colpi): con la calibrazione giusta le palle angolate
// (oltre 2,5 m dal centro) scendono da 37 a 34 e 31 % (il guadagno del B15 che si perde); con un riferimento della mira
// sbagliato (seme di ±15°) le palle stanno circa il 10 % meno da una parte a ogni passo (|mediana x| 1,27 → 1,13 →
// 1,00 m, 400 partite) e le partite sbilanciate scendono poco (41 / 38 / 32 %). Media e bassa non dimezzano l'effetto di un
// riferimento sbagliato: lo attenuano di poco; lo cura la calibrazione. Si misura con la diagnostica (lato delle palle per
// partita, diag_metrics.sideBalance) e scripts/audit/lato-palle.mjs: docs/GUIDA_MISURA_MIRA.md
export const AIM_FULL = Object.freeze({ alta: 17, media: 20, bassa: 23 });
export const AIM_LEVELS = Object.freeze(['alta', 'media', 'bassa']);
export const AIM_DEFAULT = 'alta';
export const aimLevelOf = v => (AIM_LEVELS.includes(v) ? v : AIM_DEFAULT);
export const aimFullOf = level => AIM_FULL[aimLevelOf(level)];
// livello dai gradi della mira piena (diagnostica: ogni colpo registra i gradi con cui è stato letto), null se non è uno dei tre
export const aimLevelFromFull = deg => AIM_LEVELS.find(k => AIM_FULL[k] === deg) || null;

// Credibilità della punta, 0…1 (B36.3, docs/b77/direzione-b36-3.md): la fiducia che il piatto dà da sempre allo scarto della
// cima dal proprio colpo abituale. Piena (1) fino a INTENT.faceTrust (45°), in calo fino a 0 a faceTrust + faceTrustSpan
// (60°); 0 se lo scarto manca (centro della mira non ancora imparato, gesto verticale, telefono senza direzione). Con la
// direzione «Nuova» decide quanto il colpo segue la punta e quanto il momento del colpo, come «Classica»
// (natpf_stroke_outcome.strokeOutcome, natpf_direction.credOf)
export const faceCredFromDev = dev => (Number.isFinite(dev) ? 1 - clamp((Math.abs(dev) - INTENT.faceTrust)/INTENT.faceTrustSpan) : 0);

// Mira del piatto: scarto (gradi) della direzione del piatto all'impatto dal proprio colpo abituale per lato, con zona
// morta. +1 piatto girato a destra … −1 a sinistra; 0 se non misurata. full: gradi della mira piena (AIM_FULL; senza, la
// base INTENT.faceDead + INTENT.faceSpan = 17°)
export function faceAimFromDev(dev, full = null){
  if (!Number.isFinite(dev)) return 0;
  const span = Number.isFinite(full) && full > INTENT.faceDead ? full - INTENT.faceDead : INTENT.faceSpan;
  const a = Math.max(0, Math.abs(dev) - INTENT.faceDead)/span, trust = faceCredFromDev(dev);
  return +(Math.sign(dev)*clamp(a)*trust).toFixed(3);
}

// Intenzione completa da un colpo letto (parseSwingMessage) con la forma. null senza forma (telefono non aggiornato).
//   ref: colpo tipico (°/s) dalla calibrazione · headingDev: scarto del piatto dal proprio colpo abituale (gradi)
//   riseRef: salita abituale in quel verso dalla calibrazione (classifyStroke)
//   rawRef: colpo tipico con la velocità vera al picco (calibrazione). Con rawPeak del telefono la forza si misura sul picco
//   vero: il massimo della media mobile (peak) negli swing corti resta molto sotto (50° a 1100 °/s: 72%, forza 0,49
//   contro 0,70 di uno swing ampio alla stessa velocità). Con un profilo senza rawRef si resta sul picco della media.
//   personal: prototipi dei propri gesti (personalSpecial): pallonetto e palla corta come li fa chi gioca, tranne con
//   la palla alta (la schiacciata resta quella)
//   aimFull: gradi della mira piena (sensibilità della mira scelta dallo staff, AIM_FULL); null = la base (17°)
//   axesFixed (B77): il telefono riordina gli assi del giroscopio (classifyStroke: regola «pallonetto da gesto forte»)
// Restituisce anche faceCred (B36.3): la credibilità della punta dallo stesso scarto (faceCredFromDev)
export function strokeIntent(s, { ref = null, rawRef = null, ballHigh = null, headingDev = null, riseRef = null, personal = null, aimFull = null, axesFixed = false } = {}){
  if (!s?.shape) return null;
  const useRaw = Number.isFinite(s.rawPeak) && (Number.isFinite(rawRef) || !Number.isFinite(ref));
  const peak = useRaw ? s.rawPeak : s.peak, pref = useRaw ? (Number.isFinite(rawRef) ? rawRef : null) : ref;
  // forza dell'esito (velocità, profondità, colpo super) e forza per il tipo di colpo (soglie del piatto, della palla
  // corta, del pallonetto morbido: tarate con la pendenza di prima, INTENT.classGain)
  const power = strokePower(peak, pref, INTENT.relGain), typePower = strokePower(peak, pref, INTENT.classGain), reach = swingReach(s.angle);
  let cls = classifyStroke(s.shape, { power: typePower, angle: s.angle, ballHigh, riseRef, axesFixed });
  const sp = shapePower(s);
  const own = cls.shot === 'smash' ? null : personalSpecial({ rise: finite(s.shape.rise), plane: Math.abs(finite(s.shape.plane, 1)), power: sp }, personal || {});
  if (own && own.shot !== cls.shot) cls = { shot: own.shot, conf: +clamp((own.dN - own.d)/2).toFixed(2), why: [own.shot === 'lob' ? 'come il tuo pallonetto' : 'come la tua palla corta', `distanza ${own.d} (dal colpo normale ${own.dN})`] };
  // byShape: riconosciuto dalla forma senza la salita abituale (palla corta verticale e morbida, o come il proprio gesto
  // speciale degli esercizi): non insegna la salita abituale dei colpi normali (createRiseModel.learn)
  const byShape = !!cls.byShape || !!own;
  return {
    shot: cls.shot, conf: cls.conf, why: cls.why, byShape, power: +power.toFixed(3), typePower: +typePower.toFixed(3), shapePower: +sp.toFixed(3), reach: +reach.toFixed(3),
    // profondità voluta 0…1: la forza, un poco ridotta se lo swing è corto (un colpo bloccato è più corto)
    depth: +clamp(power*(INTENT.reachDepth + (1 - INTENT.reachDepth)*reach)).toFixed(3),
    rise: finite(s.shape.rise), plane: finite(s.shape.plane), tilt: finite(s.shape.tilt), roll: finite(s.shape.roll),
    riseRef: Number.isFinite(riseRef) ? +clamp(riseRef, INTENT.riseRefMin, INTENT.riseRefMax).toFixed(3) : null,
    face: faceAimFromDev(headingDev, aimFull),
    // B36.3: credibilità della punta (0…1) con cui il piatto qui sopra è stato letto; 0 se lo scarto manca
    faceCred: +faceCredFromDev(headingDev).toFixed(3),
  };
}
