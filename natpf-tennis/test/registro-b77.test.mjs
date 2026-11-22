// B77 · riassunto del registro con il formato 6 (docs/b77/riconoscimento.md).
//   1. «Assi del giroscopio»: dal formato 6 la riga «partita» scrive sempre la scelta (stand.assi 'corretti' | 'oggi'); nelle
//      righe fino al formato 5 c'era solo 'corretti', e senza campo voleva dire 'oggi'. Il riassunto (e il confronto a
//      quattro gruppi del B75) legge bene le une e le altre, anche mescolate; nel formato 6 una partita senza il campo vuol
//      dire Worker non ricaricato (fermo al formato 4 o prima): gruppo «non noti» e avviso, non più un dubbio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Riassunto, rapporto, assiDellaPartita, CONFRONTO_GRUPPI } from '../scripts/registro/riassunto.mjs';
import { giornoFinto } from '../scripts/registro/finto.mjs';
import { REGISTRO } from '../src/natpf/registro/registro_formato.js';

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
