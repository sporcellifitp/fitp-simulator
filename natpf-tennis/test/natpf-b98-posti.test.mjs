// B98.1 · «Chi gioca» a due posti (revisione del 03/12/2026: «modificando il mio personaggio cambiava anche quello della
// CPU»). L'avversario è una scelta sua, ricordata a parte; senza una scelta vale la regola di sempre (fiera identica).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { impostaEdizione, edizione } from '../src/natpf/natpf_edition.js';
import * as P3 from '../src/natpf/natpf_personaggi3d.js';
import * as PG from '../src/natpf/natpf_personaggi_generici.js';
import { sceltaPosto, etichettePosti, lucchettoVale } from '../src/natpf/natpf_super_shot.js';

const mem = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
const GENERICO = 'generico';
const conEd = (ed, fn) => { impostaEdizione(ed); P3.resetPersonaggio3d(); PG.resetPersonaggio(); try { return fn(); } finally { impostaEdizione(null); P3.resetPersonaggio3d(); PG.resetPersonaggio(); } };

test('B98.1 · 3D: senza una scelta l\'avversario e i compagni sono quelli di sempre', () => {
  P3.resetPersonaggio3d();
  for (const id of P3.ID_PERSONAGGI_3D){
    const L = P3.listaPersonaggi3d(id, null), i = P3.ID_PERSONAGGI_3D.indexOf(id), n = P3.ID_PERSONAGGI_3D.length, a = k => P3.ID_PERSONAGGI_3D[(i + k) % n];
    assert.deepEqual([...L], [id, a(5), a(3), a(8)], id);
  }
});

test('B98.1 · 3D: l\'avversario scelto resta quando cambia chi gioca; quattro personaggi sempre diversi', () => {
  for (const io of P3.ID_PERSONAGGI_3D) for (const lui of P3.ID_PERSONAGGI_3D){
    const L = P3.listaPersonaggi3d(io, lui);
    assert.equal(L[0], io);
    if (lui !== io) assert.equal(L[1], lui, `${io} contro ${lui}`);
    assert.equal(new Set(L).size, 4, `${io} contro ${lui}: ${L}`);
    assert.ok(L.every(P3.isPersonaggio3d));
  }
  // stesso oggetto finché la coppia non cambia (si legge a ogni fotogramma)
  assert.equal(P3.listaPersonaggi3d('fulmine', 'gamer'), P3.listaPersonaggi3d('fulmine', 'gamer'));
  assert.notEqual(P3.listaPersonaggi3d('fulmine', 'gamer'), P3.listaPersonaggi3d('lavanda', 'gamer'));
});

test('B98.1 · 3D: la scelta dell\'avversario si ricorda solo in Super Shot (la fiera non la legge e non la scrive)', () => {
  conEd(GENERICO, () => {
    const s = mem();
    assert.equal(P3.leggiAvversario3d({ storage: s }), null);
    assert.equal(P3.setAvversario3d('gamer', { storage: s }), 'gamer');
    assert.equal(s.getItem(P3.AVVERSARIO3D_KEY), 'gamer');
    assert.equal(P3.leggiAvversario3d({ storage: s }), 'gamer');
    assert.equal(P3.getAvversario3d(), 'gamer');
    assert.equal(P3.listaPersonaggi3d('lavanda')[1], 'gamer');
    assert.equal(P3.listaPersonaggi3d('fulmine')[1], 'gamer', 'cambiare chi gioca non sposta l\'avversario');
    assert.equal(P3.setAvversario3d('inesistente', { storage: s }), 'gamer');
  });
  // fiera (edizione di base delle prove): niente lettura, niente scrittura, regola di sempre
  P3.resetPersonaggio3d();
  const s = mem(); s.setItem(P3.AVVERSARIO3D_KEY, 'gamer');
  assert.notEqual(edizione().id, 'generico');
  assert.equal(P3.leggiAvversario3d({ storage: s }), null);
  P3.setAvversario3d('aura', { storage: s });
  assert.equal(s.getItem(P3.AVVERSARIO3D_KEY), 'gamer');
  assert.equal(P3.listaPersonaggi3d('fulmine')[1], P3.rivale3d('fulmine'));
});

test('B98.1 · generici: avversario scelto, compagni sempre diversi, regola di sempre senza scelta', () => {
  conEd(GENERICO, () => {
    PG.resetPersonaggio();
    const ids = PG.ID_PERSONAGGI;
    for (const id of ids){ const l = PG.looksGenerici(id, false, false, null); assert.equal(l.opponent, PG.rivaleDi(id)); assert.equal(l.playerPartner, PG.compagnoDi(id)); assert.equal(l.opponentPartner, PG.compagnoDi(PG.rivaleDi(id))); }
    for (const io of ids) for (const lui of ids){
      const l = PG.looksGenerici(io, false, false, lui);
      assert.equal(l.player, io);
      if (lui !== io) assert.equal(l.opponent, lui);
      assert.equal(new Set([l.player, l.opponent, l.playerPartner, l.opponentPartner]).size, 4, `${io} contro ${lui}`);
    }
    assert.equal(PG.looksGenerici(ids[0], false, false, ids[3]), PG.looksGenerici(ids[0], false, false, ids[3]));
    // chi è stato invitato sta dalla parte dell'avversario
    const g = PG.looksGenerici(ids[0], true, true, ids[3]);
    assert.equal(g.opponent, ids[0]); assert.equal(g.player, ids[3]);
    // memoria e avviso a chi ascolta (ritratti, tabellone)
    const s = mem(); let avvisi = 0; const via = PG.onPersonaggio(() => avvisi++);
    assert.equal(PG.setAvversario(ids[4], { storage: s }), ids[4]);
    assert.equal(s.getItem(PG.AVVERSARIO_KEY), ids[4]); assert.equal(avvisi, 1);
    assert.equal(PG.avversarioDi(ids[1]), ids[4]);
    assert.equal(PG.avversarioDi(ids[4]), PG.rivaleDi(ids[4]), 'se coincide con chi gioca vale la regola di sempre');
    via();
  });
});

test('B98.1 · un volto scelto va al posto attivo; l\'altro posto non cambia', () => {
  assert.deepEqual(sceltaPosto({ posto: 'io', id: 'lavanda', io: 'fulmine', lui: 'aura' }), { io: 'lavanda', lui: 'aura' });
  assert.deepEqual(sceltaPosto({ posto: 'lui', id: 'gamer', io: 'fulmine', lui: 'aura' }), { io: 'fulmine', lui: 'gamer' });
  // scegliere il personaggio dell'altro posto li scambia
  assert.deepEqual(sceltaPosto({ posto: 'io', id: 'aura', io: 'fulmine', lui: 'aura' }), { io: 'aura', lui: 'fulmine' });
  assert.deepEqual(sceltaPosto({ posto: 'lui', id: 'fulmine', io: 'fulmine', lui: 'aura' }), { io: 'aura', lui: 'fulmine' });
  // lucchetti: chi gioca non prende un personaggio chiuso, nemmeno con lo scambio
  const chiuso = id => id === 'gamer';
  assert.equal(sceltaPosto({ posto: 'io', id: 'gamer', io: 'fulmine', lui: 'aura', chiusoIo: chiuso }), null);
  assert.deepEqual(sceltaPosto({ posto: 'lui', id: 'gamer', io: 'fulmine', lui: 'aura', chiusoIo: chiuso }), { io: 'fulmine', lui: 'gamer' });
  assert.equal(sceltaPosto({ posto: 'lui', id: 'fulmine', io: 'fulmine', lui: 'gamer', chiusoIo: chiuso }), null, 'lo scambio darebbe a chi gioca un personaggio chiuso');
  assert.equal(sceltaPosto({ posto: 'lui', id: 'gamer', io: 'fulmine', lui: 'aura', chiusoLui: chiuso }), null, 'secondo giocatore: lucchetto come il primo');
  assert.equal(sceltaPosto({}), null);
});

test('B98.1 · parole dei posti e lucchetti secondo il modo', () => {
  assert.equal(etichettePosti('cpu').io.titolo, 'Scegli il tuo personaggio');
  assert.equal(etichettePosti('cpu').lui.titolo, 'Scegli l’avversario');
  assert.match(etichettePosti('split').lui.titolo, /Player 2/);
  assert.equal(etichettePosti('cpu').lui.corta, 'Avv.');
  assert.equal(lucchettoVale('cpu', 'io'), true); assert.equal(lucchettoVale('cpu', 'lui'), false); assert.equal(lucchettoVale('split', 'lui'), true);
});

test('B98.1 · il menu: due targhe che si premono, titolo del posto, nessun avversario ricalcolato dal clic', () => {
  const s = fs.readFileSync(new URL('../src/natpf/natpf_super_shot.js', import.meta.url), 'utf8');
  assert.match(s, /<button type="button" class="ss-nome io"[^>]*data-ss-posto="io"/);
  assert.match(s, /<button type="button" class="ss-nome lui"[^>]*data-ss-posto="lui"/);
  assert.match(s, /data-ss-posto-titolo/);
  assert.match(s, /if \(p3 && !getAvversario3d\(\)\) setAvversario3d\(avversario3dDi\(getPersonaggio3d\(\), null\)\)/);
  assert.doesNotMatch(s, /rivaleDi\(/, 'il menu non calcola più l\'avversario da chi gioca');
  const css = fs.readFileSync(new URL('../natpf-ss-stadio.css', import.meta.url), 'utf8');
  assert.match(css, /button\.ss-nome\.attivo small/);
  assert.match(css, /\.ss-faccia\.altro::before/);
});
