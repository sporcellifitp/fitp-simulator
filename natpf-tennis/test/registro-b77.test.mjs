// B77 · riassunto del registro con il formato 6 (docs/b77/riconoscimento.md).
//   1. «Assi del giroscopio»: dal formato 6 la riga «partita» scrive sempre la scelta (stand.assi 'corretti' | 'oggi'); nelle
//      righe fino al formato 5 c'era solo 'corretti', e senza campo voleva dire 'oggi'. Il riassunto (e il confronto a
//      quattro gruppi del B75) legge bene le une e le altre, anche mescolate; nel formato 6 una partita senza il campo vuol
//      dire Worker non ricaricato (fermo al formato 4 o prima): gruppo «non noti» e avviso, non più un dubbio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Riassunto, rapporto, assiDellaPartita, CONFRONTO_GRUPPI } from '../scripts/registro/riassunto.mjs';
import { giornoFinto } from '../scripts/registro/finto.mjs';
import { REGISTRO, CAMPI, CAMPI_B77, pulisci, controllaRiga } from '../src/natpf/registro/registro_formato.js';

const L0 = { file: 1, blocchi: 1, righe: 1, byte: 1 };
const confronto = S => S.find(x => x.titolo.startsWith('Confronto: assi del giroscopio × direzione dei colpi'));
const sensori = S => S.find(x => x.titolo === 'Sensori del telefono');
const tabella = (sz, t) => sz.tabelle.find(x => x.titolo.startsWith(t));
const riga = (sz, t, k) => tabella(sz, t)?.righe.find(r => r[0] === k);

test('B77: scelta degli assi di una riga «partita»: formato 6 sempre scritta; formato 5 solo «corretti» (senza = «oggi»); prima del B74 «oggi»', () => {
  assert.equal(REGISTRO.versione, 6);
  const tel = { ctrl: 'telefono', displayLagMs: 0 };
  // formato 6: scritta sempre
  assert.equal(assiDellaPartita({ ...tel, stand: { assi: 'corretti' } }, 6), 'corretti');
  assert.equal(assiDellaPartita({ ...tel, stand: { assi: 'oggi' } }, 6), 'oggi');
  assert.equal(assiDellaPartita({ ...tel, stand: {} }, 6), 'non noti', 'formato 6 senza il campo: il Worker l’ha tolto (fermo al formato 4 o prima)');
  assert.equal(assiDellaPartita({ ctrl: 'mouse', stand: {} }, 6), 'non noti', 'anche senza telefono: dal formato 6 la scelta è scritta in ogni partita');
  assert.equal(assiDellaPartita({ ...tel, stand: { assi: 'boh' } }, 6), 'non noti');
  // formato 5 (B74): solo «corretti» è scritto; senza campo = «oggi»; senza nemmeno displayLagMs = Worker del formato 3: non noti
  assert.equal(assiDellaPartita({ ...tel, stand: { assi: 'corretti' } }, 5), 'corretti');
  assert.equal(assiDellaPartita({ ...tel, stand: {} }, 5), 'oggi', 'formato 5: campo assente = «oggi»');
  assert.equal(assiDellaPartita({ ctrl: 'telefono', stand: {} }, 5), 'non noti');
  assert.equal(assiDellaPartita({ ctrl: 'mouse', stand: {} }, 5), 'oggi');
  // prima del B74 (formato sotto 5) e senza riga «avvio»: «oggi»
  for (const f of [4, 3, 2, 1, 0, null, undefined]) assert.equal(assiDellaPartita({ ctrl: 'telefono', stand: {} }, f), 'oggi', String(f));
  assert.equal(assiDellaPartita({ ...tel, stand: { assi: 'oggi' } }, 5), 'oggi', 'un «oggi» scritto vale sempre');
  assert.equal(assiDellaPartita(null, 6), 'non noti'); assert.equal(assiDellaPartita(undefined, 4), 'oggi');
});

// due postazioni nello stesso giorno: una con il gioco del B74 (formato 5: «oggi» sottinteso), una con il gioco del B77
// (formato 6: «oggi» e «corretti» scritti). Ogni gruppo ha partite dei due formati
function mescolato(){
  const A = { giorno: '2026-11-23', postazione: 'aaaa1111' }, B = { giorno: '2026-11-23', postazione: 'bbbb2222' }, R = new Riassunto();
  const partita = (c, n, t, V, stand, tel, dir, colpi) => {
    R.aggiungi({ k: 'partita', t, n, versione: V, modo: 'cpu', chi: 'adulto', livello: 'evento', ctrl: 'telefono', displayLagMs: 0, stand, tel, dir }, c);
    for (let i = 0; i < colpi; i++) R.aggiungi({ k: 'colpo', t: t + 1 + i, n, gesto: i % 2 ? 'LOB' : 'TOPSPIN', voto: 'perfect', ms: 0, pl: 1, lato: 1 }, c);
    R.aggiungi({ k: 'partita.fine', t: t + 50, n, esito: 'finita', vince: 'g', durS: 60 }, c);
  };
  R.aggiungi({ k: 'avvio', t: 0, v: 5, versione: '2026-11-20.2', ora: '2026-11-23T09:00:00.000Z', fuso: 60 }, A);
  partita(A, 1, 100, '2026-11-20.2', {}, { so: 'Android 14' }, 'classica', 3);                                             // 5: oggi sottinteso
  partita(A, 2, 200, '2026-11-20.2', { assi: 'corretti' }, { so: 'Android 14', assi: 'corretti' }, 'classica', 4);         // 5: corretti
  R.aggiungi({ k: 'avvio', t: 0, v: 6, versione: '2026-11-22.1', ora: '2026-11-23T09:00:00.000Z', fuso: 60 }, B);
  partita(B, 1, 100, '2026-11-22.1', { assi: 'oggi' }, { so: 'Android 14', assi: 'oggi' }, 'classica', 5);                 // 6: oggi scritto
  partita(B, 2, 200, '2026-11-22.1', { assi: 'corretti' }, { so: 'Android 14', assi: 'corretti' }, 'classica', 6);         // 6: corretti
  partita(B, 3, 300, '2026-11-22.1', { assi: 'corretti' }, { so: 'iPhone iOS 18', assi: 'oggi' }, 'nuova', 2);             // 6: corretti, iPhone
  partita(B, 4, 400, '2026-11-22.1', { assi: 'oggi' }, { so: 'iPhone iOS 18', assi: 'oggi' }, 'nuova', 1);                 // 6: oggi, iPhone
  return R;
}
test('B77, confronto a quattro gruppi: righe del formato 5 («oggi» sottinteso) e del formato 6 («oggi» scritto) nello stesso registro, ognuna nel suo gruppo', () => {
  const R = mescolato(), S = rapporto(R, L0), C = confronto(S);
  assert.ok(C, 'la sezione del confronto');
  const g = k => riga(C, 'Gruppi', k);
  assert.deepEqual(CONFRONTO_GRUPPI.map(k => [k, g(k)[1], g(k)[4]]), [['oggi · classica', '2', '8'], ['oggi · nuova', '1', '1'], ['corretti · classica', '2', '10'], ['corretti · nuova', '1', '2']],
    'partite e colpi: oggi · classica = 3 (formato 5) + 5 (formato 6); corretti · classica = 4 + 6');
  assert.deepEqual(Object.keys(R.cfr.gruppi).sort(), [...CONFRONTO_GRUPPI].sort(), 'nessun gruppo «non noti»');
  assert.equal(R.cfr.partite.assiNonNoti, 0);
  const testo = C.testo.join('\n');
  assert.doesNotMatch(testo, /ATTENZIONE/); assert.doesNotMatch(testo, /Corretti · prova|Corretti \(prova\)/, 'niente più «prova»');
  assert.match(testo, /«corretti» \(di base dal B77/); assert.match(testo, /«oggi» \(«Come prima»/);
  // per telefono: con «oggi» scritto dal telefono (formato 6) il nome resta quello del sistema, come con le righe di prima
  assert.ok(riga(C, 'Per telefono', 'oggi · classica · Android'), 'Android con «oggi», formato 5 e 6 insieme');
  assert.equal(riga(C, 'Per telefono', 'oggi · classica · Android')[1], '2');
  assert.ok(riga(C, 'Per telefono', 'oggi · nuova · iPhone'));
  assert.ok(riga(C, 'Per telefono', 'corretti · classica · Android riordinato')); assert.ok(riga(C, 'Per telefono', 'corretti · nuova · iPhone e altri, come oggi'));
  // «Sensori del telefono»: quante partite per scelta, senza «prova»
  const st = sensori(S).testo.join('\n');
  assert.match(st, /Assi del giroscopio \(B74; dal B77 «Corretti» di base\): «Corretti» in 3 partite, «Come prima» in 3\./);
  assert.match(st, /Telefoni con «Corretti»: riordinati \(Android\) 2 · come oggi \(iPhone e altri\) 1\./);
});

test('B77, Worker non ricaricato: nel formato 6 una partita senza `assi` va in «non noti» con l’avviso (anche se displayLagMs c’è: Worker fermo al formato 4); niente più «dubbio»', () => {
  const A = { giorno: '2026-11-23', postazione: 'aaaa1111' }, R = new Riassunto();
  R.aggiungi({ k: 'avvio', t: 0, v: 6, versione: '2026-11-22.1', ora: '2026-11-23T09:00:00.000Z', fuso: 60 }, A);
  // Worker fermo al formato 4: lascia displayLagMs, toglie assi (dallo stand e dal telefono)
  R.aggiungi({ k: 'partita', t: 100, n: 1, versione: '2026-11-22.1', modo: 'cpu', chi: 'adulto', livello: 'evento', ctrl: 'telefono', displayLagMs: 0, stand: {}, tel: { so: 'Android 14' }, dir: 'classica' }, A);
  R.aggiungi({ k: 'colpo', t: 101, n: 1, gesto: 'TOPSPIN', voto: 'perfect', ms: 0, pl: 1, lato: 1 }, A);
  const C = confronto(rapporto(R, L0)), testo = C.testo.join('\n');
  assert.equal(R.cfr.partite.assiNonNoti, 1); assert.ok(R.cfr.gruppi['non noti · classica'], 'gruppo a parte');
  assert.match(testo, /ATTENZIONE: 1 partite .*senza `assi`.*il Worker del registro non è stato ricaricato/);
  assert.match(testo, new RegExp(`«Formato delle righe: ${REGISTRO.versione}»`)); assert.match(testo, /Formato delle righe: 6/);
  assert.doesNotMatch(testo, /il riassunto non può accorgersene/, 'con il formato 6 si vede: nessun dubbio');
  // controprova: lo stesso con il campo scritto → nessun avviso, gruppo «oggi · classica»
  const R2 = new Riassunto();
  R2.aggiungi({ k: 'avvio', t: 0, v: 6, versione: '2026-11-22.1', ora: '2026-11-23T09:00:00.000Z', fuso: 60 }, A);
  R2.aggiungi({ k: 'partita', t: 100, n: 1, versione: '2026-11-22.1', modo: 'cpu', chi: 'adulto', livello: 'evento', ctrl: 'telefono', displayLagMs: 0, stand: { assi: 'oggi' }, tel: { so: 'Android 14', assi: 'oggi' }, dir: 'classica' }, A);
  const t2 = confronto(rapporto(R2, L0)).testo.join('\n');
  assert.equal(R2.cfr.partite.assiNonNoti, 0); assert.ok(R2.cfr.gruppi['oggi · classica']); assert.doesNotMatch(t2, /ATTENZIONE/);
  assert.doesNotMatch(t2, /il riassunto non può accorgersene/);
});

// Registri finti con i quattro gruppi (finto.mjs, B75), le stesse partite scritte come le scriveva il gioco del B74 (formato
// 5: «oggi» senza campo, il telefono dice l'ordine solo con «corretti») e come le scrive il gioco del B77 (formato 6: la
// scelta sempre scritta, il telefono lo dice sempre): il confronto deve dare le stesse tabelle, numero per numero
test('B77, registri finti con i quattro gruppi: le righe del formato 5 e quelle del formato 6 danno lo stesso confronto, tabella per tabella', () => {
  const leggi = formato => {
    const { righe } = giornoFinto({ giorno: '2026-11-23', partite: 160, seme: 9, confronto: true, formato }), R = new Riassunto();
    for (const l of righe) R.aggiungi(JSON.parse(l), { giorno: '2026-11-23', postazione: 'abcd1234' });
    R.fine();
    return { R, C: confronto(rapporto(R, L0)), righe: righe.map(l => JSON.parse(l)) };
  };
  const v5 = leggi(5), v6 = leggi(6), di = leggi(undefined);
  assert.equal(v5.righe[0].v, 5); assert.equal(v6.righe[0].v, 6); assert.equal(di.righe[0].v, REGISTRO.versione, 'di base il formato del gioco di adesso');
  // le righe «partita»: formato 5 con «oggi» senza campo; formato 6 sempre scritto, stand e telefoni
  const partite = x => x.righe.filter(r => r.k === 'partita');
  assert.deepEqual([...new Set(partite(v5).map(p => p.stand.assi))].sort((a, b) => String(a).localeCompare(String(b))), ['corretti', undefined]);
  assert.deepEqual([...new Set(partite(v6).map(p => p.stand.assi))].sort(), ['corretti', 'oggi']);
  assert.ok(partite(v6).every(p => p.tel.assi === 'corretti' || p.tel.assi === 'oggi'), 'formato 6: il telefono dice sempre il suo ordine');
  assert.ok(partite(v5).filter(p => !p.stand.assi).every(p => p.tel.assi === undefined), 'formato 5 con «oggi»: il telefono non lo dice');
  assert.equal(partite(v6).filter(p => p.stand.assi === 'oggi').length, 80); assert.equal(partite(v5).filter(p => !p.stand.assi).length, 80);
  // lo stesso confronto: gruppi, tabelle
  assert.deepEqual(Object.keys(v6.R.cfr.gruppi).sort(), [...CONFRONTO_GRUPPI].sort()); assert.deepEqual(Object.keys(v5.R.cfr.gruppi).sort(), [...CONFRONTO_GRUPPI].sort());
  assert.equal(v5.C.tabelle.length, v6.C.tabelle.length); assert.ok(v6.C.tabelle.length >= 8);
  for (const [i, t] of v6.C.tabelle.entries()) assert.deepEqual(v5.C.tabelle[i], t, t.titolo);
  for (const k of CONFRONTO_GRUPPI) assert.equal(riga(v6.C, 'Gruppi', k)[1], '40', k);
  assert.deepEqual([v5.R.assi.partite, v5.R.assiPrima], [80, 80]); assert.deepEqual([v6.R.assi.partite, v6.R.assiPrima], [80, 80]);
  for (const x of [v5, v6]) assert.doesNotMatch(x.C.testo.join('\n'), /ATTENZIONE|non può accorgersene/);
});

test('B77: con sole partite del formato 5 senza «Corretti» resta il dubbio di prima (voce spenta o Worker fermo al formato 4), e dice il formato da vedere nella pagina', () => {
  const A = { giorno: '2026-11-21', postazione: 'aaaa1111' }, R = new Riassunto();
  R.aggiungi({ k: 'avvio', t: 0, v: 5, versione: '2026-11-20.2', ora: '2026-11-21T09:00:00.000Z', fuso: 60 }, A);
  R.aggiungi({ k: 'partita', t: 100, n: 1, versione: '2026-11-20.2', modo: 'cpu', chi: 'adulto', livello: 'evento', ctrl: 'telefono', displayLagMs: 0, stand: {}, tel: { so: 'Android 14' }, dir: 'classica' }, A);
  const testo = confronto(rapporto(R, L0)).testo.join('\n');
  assert.match(testo, /Nessuna partita con «Corretti» tra quelle del formato 5: o la voce dello stand era su «Come oggi», o il Worker era fermo al formato 4/);
  assert.match(testo, new RegExp(`«Formato delle righe: ${REGISTRO.versione}»`));
});

/* ---------- 2. forma dei colpi, pallonetti per fascia di forza, credibilità della cima (formato 6) ---------- */
const forma = S => S.find(x => x.titolo.startsWith('Forma dei colpi'));
const finti = (formato, togli = false) => {
  const { righe, verita } = giornoFinto({ giorno: '2026-11-23', partite: 160, seme: 9, confronto: true, formato }), R = new Riassunto();
  for (const l of righe){ const r = JSON.parse(l); if (togli){ for (const c of CAMPI_B77) delete r[c]; for (const t of Object.values(r.tq || {})) for (const c of CAMPI_B77) delete t[c]; } R.aggiungi(r, { giorno: '2026-11-23', postazione: 'abcd1234' }); }
  R.fine();
  return { R, S: rapporto(R, L0), V: Object.values(verita.confronto), verita, righe: righe.map(l => JSON.parse(l)) };
};
test('B77, registri finti del formato 6: sezione «Forma dei colpi» con i numeri del generatore (colpi con la forma, pallonetti da gesto forte solo dai telefoni che non riordinano, tipo rifatto fuori dal gioco, credibilità della cima)', () => {
  const { R, S, V, righe } = finti(6), F = forma(S), T = F.testo.join('\n'), tot = k => V.reduce((s, v) => s + v[k], 0);
  const colpi = righe.filter(r => r.k === 'colpo' && !r.amb);
  assert.ok(tot('conSh') > 1500 && tot('conSh') === colpi.filter(c => Array.isArray(c.sh)).length);
  assert.equal(R.forma.colpi, tot('conSh')); assert.equal(R.forma.partite.senzaForma, 0); assert.doesNotMatch(T, /ATTENZIONE/);
  // la regola del pallonetto: dai telefoni che riordinano nessun pallonetto forte, dagli altri quelli del generatore
  assert.ok(tot('lobForti') > 20); assert.equal(R.forma.regola.no.lob, tot('lobForti')); assert.equal(R.forma.regola.si.lob, 0);
  assert.match(T, new RegExp(`dai telefoni che riordinano gli assi \\(regola accesa\\) ${R.forma.regola.si.n}: letti pallonetto 0`));
  assert.match(T, new RegExp(`dagli altri \\(regola spenta\\) ${R.forma.regola.no.n}: letti pallonetto ${tot('lobForti')}`));
  // il tipo rifatto con i campi della riga è quello scritto, sempre (il generatore scrive forme coerenti con il tipo)
  assert.equal(R.forma.ricl.n, tot('conSh')); assert.equal(R.forma.ricl.uguali, R.forma.ricl.n); assert.match(T, /uguale a quello scritto in .* \(100%\)/);
  // tabelle: forma per tipo (tutti e sei), pallonetti per fascia di forza, credibilità
  const perTipo = tabella(F, 'Forma per tipo di colpo letto');
  assert.deepEqual(perTipo.righe.map(r => r[0]).sort(), ['palla corta', 'pallonetto', 'piatto', 'schiacciata', 'tagliato', 'topspin']);
  const lob = perTipo.righe.find(r => r[0] === 'pallonetto'), top = perTipo.righe.find(r => r[0] === 'topspin');
  assert.ok(parseFloat(lob[2].replace(',', '.')) > .6 && parseFloat(lob[3].replace(',', '.')) < .5, `pallonetto: salita ${lob[2]}, |piano| ${lob[3]}`);
  assert.ok(parseFloat(top[3].replace(',', '.')) > .6, `topspin: |piano| ${top[3]}`);
  const fasce = tabella(F, 'Pallonetti per fascia di forza');
  const righeDi = tel => fasce.righe.filter(r => r[0] === tel), n = v => +String(v).replace(/\./g, '');
  assert.equal(righeDi('assi riordinati').length, 5); assert.equal(righeDi('assi non riordinati').length, 5);
  assert.equal(righeDi('assi riordinati').filter(r => /^oltre|^0,70|^0,85/.test(r[1])).reduce((s, r) => s + n(r[3]), 0), 0, 'riordinati: nessun pallonetto sopra 0,70');
  assert.equal(righeDi('assi non riordinati').filter(r => /^0,70|^0,85/.test(r[1])).reduce((s, r) => s + n(r[3]), 0), tot('lobForti'));
  assert.equal(fasce.righe.reduce((s, r) => s + n(r[2]), 0), tot('conSh'), 'ogni colpo con la forma in una fascia');
  // credibilità della cima: solo i colpi con la direzione «Nuova»
  assert.ok(tot('cr') > 300); assert.equal(R.forma.cr.n, tot('cr')); assert.equal(R.forma.crBassa, tot('crBassa'));
  assert.match(T, new RegExp(`Credibilità della cima \\(cr, solo con la direzione «Nuova»\\): ${tot('cr').toLocaleString('it-IT')} colpi`));
  assert.equal(tabella(F, 'Credibilità della cima').righe.reduce((s, r) => s + n(r[1]), 0), tot('cr'));
  // revisione: niente colonna «Giocati con la regola nuova (nr)» (era sempre uguale a «Colpi»: cr c'è solo con nr 1), e una
  // nota per chi confronta con i registri del 21/11: dal B77 nr 1 comprende anche i colpi con cr 0, palle di «Classica»
  assert.deepEqual(tabella(F, 'Credibilità della cima').colonne, ['Credibilità', 'Colpi', 'Quota']);
  const zero = colpi.filter(c => c.cr === 0).length; assert.equal(R.forma.crZero, zero);
  assert.ok(T.includes(`Nota: dal B77 \`nr: 1\` comprende anche i colpi con cr 0 (qui ${zero.toLocaleString('it-IT')}), che sono palle di «Classica»`), T);
});
test('B77, Worker non ricaricato (fermo al formato 5): le righe del formato 6 arrivano senza la forma → avviso con il formato da vedere nella pagina; con il formato 5 del gioco nessun avviso', () => {
  const senza = finti(6, true), F = forma(senza.S), T = F.testo.join('\n');
  const nS = senza.R.forma.partite.senzaForma; assert.equal(senza.R.forma.colpi, 0); assert.ok(nS >= 150 && nS <= 160, `${nS} partite con colpi del telefono (le altre non hanno colpi con il piatto)`);
  assert.ok(T.includes(`ATTENZIONE: ${nS} partite`), T);
  assert.match(T, /ATTENZIONE: \d+ partite con il telefono di un gioco con il formato delle righe 6 o più hanno colpi con il piatto \(`pf`\) ma nessuno con la forma \(`sh`\): il Worker del registro non è stato ricaricato \(è fermo al formato 5\) e ha tolto i campi del B77/);
  assert.ok(T.includes(`«Formato delle righe: ${REGISTRO.versione}»`), T); assert.match(T, /Formato delle righe: 6/);
  // gli assi invece restano (il Worker del formato 5 li conosce): il confronto non ha «non noti»
  assert.equal(senza.R.cfr.partite.assiNonNoti, 0);
  // registro di un gioco del formato 5: niente forma e niente avviso (non c'era ancora)
  const v5 = finti(5), T5 = forma(v5.S).testo.join('\n');
  assert.equal(v5.R.forma.colpi, 0); assert.equal(v5.R.forma.partite.senzaForma, 0); assert.doesNotMatch(T5, /ATTENZIONE/);
  assert.match(T5, /Nessun colpo con la forma: il registro è di una versione prima del B77 \(formato delle righe sotto 6\)/);
});

// B77 sensori (docs/b77/sensori-app.md): il telefono manda nello stato «st» tre conti che salgono (d.cr: cadute dai sensori
// dell'app al browser, ritorni all'app, secondi sul browser); la riga «partita» li porta in tq.cs solo se non sono tutti
// zero. (Revisione: nel registro il campo si chiama `cs`, cadute dei sensori; `cr` è la credibilità della cima della riga
// «colpo» e un nome solo per due cose non si poteva leggere)
test('B77 sensori: tq.cs = [cadute, ritorni, secondi] della partita dai conti del telefono (d.cr del messaggio st)', async () => {
  const { MisureTelefono } = await import('../src/natpf/registro/registro_misure.js');
  const sq = [60, 0, 0, 1000, 17, 0, 0];
  // conti che salgono dall'apertura della pagina: 2 cadute e 1 ritorno prima della partita non contano
  const M = new MisureTelefono();
  M.stato({ sq, sr: 'n', cr: [2, 1, 30] }, 1000);
  M.stato({ sq, sr: 'b', cr: [3, 1, 31] }, 2000);
  M.stato({ sq, sr: 'n', cr: [3, 2, 34] }, 3000);
  const out = M.fine(4000);
  assert.deepEqual(out.tq.cs, [1, 1, 4]); assert.equal(out.tq.cr, undefined, '`cr` nel registro è solo la credibilità della cima del colpo');
  // nessuna caduta nella partita (o telefono senza app, che non manda cr): il campo non c'è
  const Z = new MisureTelefono();
  Z.stato({ sq, sr: 'n', cr: [0, 0, 0] }, 1000); Z.stato({ sq, sr: 'n', cr: [0, 0, 0] }, 2000);
  assert.equal(Z.fine(3000).tq?.cs, undefined);
  const S = new MisureTelefono(); S.stato({ sq }, 1000); S.stato({ sq }, 2000);
  assert.equal(S.fine(3000).tq?.cs, undefined);
});
test('B77 revisione: `cs` è tra i campi del registro (CAMPI, CAMPI_B77) e passa intero da pulisci e controllaRiga', () => {
  assert.ok(CAMPI.includes('cs')); assert.ok(CAMPI_B77.includes('cs')); assert.ok(CAMPI_B77.includes('cr'));
  const fine = { k: 'partita.fine', t: 90000, n: 1, esito: 'finita', durS: 89, tq: { g: { hz: [59.8, 41.2], n: 5300, sr: 'nb', rp: 'f', cs: [2, 1, 7] }, a: { hz: [60, 55], n: 5200, sr: 'n' } } };
  assert.deepEqual(pulisci(fine), fine); assert.deepEqual(controllaRiga(fine), []);
});
// righe scritte a mano: una sfida del formato 6 con due telefoni dell'app, tutti e due con cadute
function conCadute({ fermo5 = false } = {}){
  const c = { giorno: '2026-11-23', postazione: 'cccc3333' }, R = new Riassunto();
  R.aggiungi({ k: 'avvio', t: 0, v: 6, versione: '2026-11-22.1', ora: '2026-11-23T09:00:00.000Z', fuso: 60 }, c);
  const partita = (n, t, tq) => {
    R.aggiungi({ k: 'partita', t, n, versione: '2026-11-22.1', modo: 'sfida', chi: 'adulto', livello: 'evento', ctrl: 'telefono', displayLagMs: 0, stand: { assi: 'corretti' }, tel: { so: 'Android 14', browser: 'Chrome 131', app: '1.0.6', assi: 'corretti' }, tel2: { so: 'Android 14', browser: 'Chrome 131', app: '1.0.6', assi: 'corretti' }, dir: 'classica' }, c);
    for (let i = 0; i < 3; i++) R.aggiungi({ k: 'colpo', t: t + 1 + i, n, gesto: 'TOPSPIN', voto: 'perfect', ms: 0, pl: 1, lato: 1, pf: .2, ...(fermo5 ? {} : { sh: [.4, .1, 0, .3, 9, 4], tp: .5, pk: 700, an: 90 }) }, c);
    const senza = Object.fromEntries(Object.entries(tq).map(([k, v]) => { const { cs, ...resto } = v; return [k, resto]; }));
    R.aggiungi({ k: 'partita.fine', t: t + 50, n, esito: 'finita', vince: 'g', durS: 60, tq: fermo5 ? senza : tq }, c);
  };
  partita(1, 100, { g: { hz: [60, 55], n: 3600, sr: 'nb', rp: 'f', cs: [1, 1, 4] }, a: { hz: [60, 55], n: 3600, sr: 'nb', rp: 'f', cs: [2, 1, 3] } });
  partita(2, 200, { g: { hz: [60, 55], n: 3600, sr: 'n' }, a: { hz: [60, 55], n: 3600, sr: 'nb', rp: 'f', cs: [1, 0, 9] } });
  partita(3, 300, { g: { hz: [60, 55], n: 3600, sr: 'n' }, a: { hz: [60, 55], n: 3600, sr: 'n' } });
  R.fine();
  return { R, T: sensori(rapporto(R, L0)).testo.join('\n') };
}
test('B77 revisione, riassunto «Sensori del telefono»: le PARTITE con almeno una caduta si contano una volta (non una per telefono), con cadute, ritorni e secondi di tutti i telefoni', () => {
  const { R, T } = conCadute();
  assert.deepEqual(R.b66.b71.cs, { partite: 2, telefoni: 3, cadute: 4, ritorni: 2, secondi: 16, nonNoti: 0 });
  assert.match(T, /sensori dell'app caduti e tornati \(B77, `cs`\): 2 partite con almeno una caduta \(3 telefoni\), 4 cadute, 2 ritorni all'app, 16 s in tutto sui sensori del browser/);
  assert.doesNotMatch(T, /non noti: Worker fermo/);
});
test('B77 revisione, riassunto: Worker fermo al formato 5 (ha tolto `cs` e la forma dalle righe del formato 6) → «cadute e ritorni dei sensori dell’app non noti: Worker fermo al formato 5», non il silenzio', () => {
  const { R, T } = conCadute({ fermo5: true });
  assert.equal(R.b66.b71.cs.partite, 0); assert.equal(R.b66.b71.cs.nonNoti, 3, 'le tre partite con i sensori dell’app');
  assert.match(T, /cadute e ritorni dei sensori dell'app non noti: Worker fermo al formato 5 \(3 partite con i sensori dell'app;/);
  assert.doesNotMatch(T, /partite con almeno una caduta/);
});
test('B77 revisione, registri finti del formato 6: `cs` nei telefoni con l’app, il riassunto dà i numeri del generatore; tolti i campi del formato 6 (Worker fermo al 5) lo dice; nel formato 5 non ci sono', () => {
  const { R, S, verita, righe } = finti(6), T = sensori(S).testo.join('\n'), V = verita.cs;
  const conCs = righe.filter(r => r.k === 'partita.fine' && Object.values(r.tq || {}).some(t => Array.isArray(t.cs)));
  assert.ok(V.partite >= 5, `${V.partite} partite con cadute`); assert.equal(conCs.length, V.partite);
  for (const r of conCs){ assert.deepEqual(pulisci(r), r); assert.deepEqual(controllaRiga(r), []); for (const t of Object.values(r.tq)) if (t.cs){ assert.equal(t.cs.length, 3); assert.ok(t.cs[0] >= 1); assert.match(t.sr, /^nb?$/); } }
  assert.deepEqual({ ...R.b66.b71.cs, secondi: Math.round(R.b66.b71.cs.secondi) }, { partite: V.partite, telefoni: V.telefoni, cadute: V.cadute, ritorni: V.ritorni, secondi: Math.round(V.secondi), nonNoti: 0 });
  assert.ok(T.includes(`${V.partite} partite con almeno una caduta (${V.telefoni} telefoni), ${V.cadute} cadute, ${V.ritorni} ritorni all'app`), T);
  const senza = finti(6, true), Ts = sensori(senza.S).testo.join('\n');
  assert.equal(senza.R.b66.b71.cs.partite, 0); assert.ok(senza.R.b66.b71.cs.nonNoti > 50);
  assert.match(Ts, /cadute e ritorni dei sensori dell'app non noti: Worker fermo al formato 5/);
  const v5 = finti(5); assert.equal(v5.verita.cs, undefined); assert.ok(v5.righe.every(r => !JSON.stringify(r).includes('"cs"')));
  assert.doesNotMatch(sensori(v5.S).testo.join('\n'), /non noti: Worker fermo/);
});
