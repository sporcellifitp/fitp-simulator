// B98.2 · Pagina del telefono di Super Shot senza domande (revisione del 03/12/2026): la lingua e il nome arrivano dal
// gioco principale. La fiera resta com'è (selettore IT/EN e «Come ti chiami?» sul telefono).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { searchConEdizione, linguaDalGioco, LINGUA_PARAM } from '../../site/js/tennis/edizione-telefono.js';

const HTML = fs.readFileSync(new URL('../../site/tennis/racchetta.html', import.meta.url), 'utf8');
const JS = fs.readFileSync(new URL('../../site/js/tennis/racchetta.js', import.meta.url), 'utf8');

test('B98.2 · il QR di Super Shot porta la lingua del gioco; quello della fiera non cambia di un carattere', () => {
  assert.equal(LINGUA_PARAM, 'lg');
  assert.equal(searchConEdizione('?lan=1', true, 'it'), '?lan=1&ed=generico&lg=it');
  assert.equal(searchConEdizione('', true, 'en'), '?ed=generico&lg=en');
  assert.equal(searchConEdizione('?peer=x', true), '?peer=x&ed=generico');
  assert.equal(searchConEdizione('?lan=1', false, 'en'), '?lan=1');
  assert.equal(searchConEdizione('', false, 'it'), '');
});

test('B98.2 · la pagina prende la lingua dal QR solo in Super Shot', () => {
  assert.equal(linguaDalGioco('?ed=generico&lg=en'), 'en');
  assert.equal(linguaDalGioco('?ed=generico&lg=it'), 'it');
  assert.equal(linguaDalGioco('?ed=generico'), 'it', 'QR di un gioco di prima: italiano');
  assert.equal(linguaDalGioco('?ed=generico&lg=xx'), 'it');
  assert.equal(linguaDalGioco('?lg=en'), null, 'fiera: la sceglie chi gioca');
  assert.equal(linguaDalGioco(''), null);
});

test('B98.2 · in Super Shot niente selettori della lingua né richiesta del nome; in fiera restano', () => {
  assert.match(HTML, /html\[data-ed="generico"\] :is\(#langBar,#langOptions,#langLock,#nameBox\)\{display:none!important\}/);
  for (const id of ['langBar', 'langOptions', 'langLock', 'nameBox']) assert.match(HTML, new RegExp(`id="${id}"`), `${id} resta nella pagina (fiera)`);
  assert.match(JS, /const linguaGioco = linguaDalGioco\(location\.search\);/);
  assert.match(JS, /if \(!linguaGioco\) writeLang\(lang\);/, 'la lingua del gioco non si salva sul telefono');
});

// B98.3 · Collegamento non riuscito: nel prodotto per casa le cause si dicono con parole di tutti i giorni
test('B98.3 · collegamento non riuscito in Super Shot: niente file .cmd, firewall, server o «versione LAN»; la fiera come prima', async () => {
  const { netWhy, NET_CASA } = await import('../../site/js/tennis/link.js');
  const { lostText } = await import('../../site/js/tennis/link-life.js');
  const { phoneText } = await import('../../site/js/tennis/lingua.js');
  const casi = [{ signal: false }, { signal: true, ice: 'failed' }, { signal: true, ice: 'checking' }, { signal: true, ice: 'disconnected' }, { signal: true, ice: 'new' }];
  for (const lan of [true, false]) for (const n of casi){
    const w = netWhy(n, { lan, casa: true });
    assert.ok(w, JSON.stringify(n));
    assert.doesNotMatch(w, /\.cmd|firewall|server|LAN|hotspot|NATPF|Chrome|Edge|certificat/i, w);
    assert.doesNotMatch(w, /Riprova/, 'il «Riprova» lo aggiunge lostText, una volta sola');
    assert.notEqual(phoneText(lostText(w, false), 'en'), lostText(w, false), `in inglese: ${w}`);
    assert.equal(lostText(w, false).match(/Riprova/g).length, 1);
  }
  assert.equal(netWhy({ signal: false }, { lan: true, casa: true }), NET_CASA.lan.segnale);
  assert.equal(netWhy({ signal: false }, { lan: false, casa: true }), NET_CASA.rete.segnale);
  assert.equal(netWhy({ signal: true, ice: 'connected' }, { lan: true, casa: true }), null);
  assert.equal(netWhy(null, { casa: true }), null);
  // fiera: i testi di sempre
  assert.match(netWhy({ signal: false }, { lan: true }), /SBLOCCA LA RETE\.cmd/);
  assert.match(netWhy({ signal: false }, { lan: false }), /non raggiunge il server/);
  // la pagina non deve passare niente: netWhy guarda l'indirizzo (ed=generico), come il resto della pagina
  const { paginaDiCasa } = await import('../../site/js/tennis/link.js');
  assert.equal(paginaDiCasa('?lan=1&ed=generico&lg=it'), true); assert.equal(paginaDiCasa('?ed=generico'), true);
  assert.equal(paginaDiCasa('?lan=1'), false); assert.equal(paginaDiCasa(''), false); assert.equal(paginaDiCasa('?ed=genericox'), false);
});

// B98.4 · «Gioca ancora» dal telefono a fine partita contro il computer (Super Shot): messaggio rm con so 1
test('B98.4 · fine partita contro il computer: il telefono mostra «Gioca ancora», un tocco e si riparte', async () => {
  const { rematchOnMsg, rematchView, phoneView } = await import('../../site/js/tennis/phone-screen.js');
  const { phoneText } = await import('../../site/js/tennis/lingua.js');
  const r = rematchOnMsg({ t: 'rm', on: 1, me: 0, ot: 0, nm: '', so: 1 });
  assert.equal(r.solo, true);
  assert.deepEqual(rematchView(r), { label: 'Gioca ancora', disabled: false, big: 'Partita finita', sub: 'Tocca «Gioca ancora» per rigiocare.' });
  assert.deepEqual(rematchView({ ...r, me: true }), { label: 'Si riparte…', disabled: true, big: 'Si riparte', sub: 'Guarda lo schermo.' });
  // il pulsante c'è solo a partita finita, con il telefono pronto
  assert.equal(phoneView({ linkState: 'on', sensor: 'ready', phase: 'over', rematch: r }).show['#rematch'], true);
  assert.equal(phoneView({ linkState: 'on', sensor: 'ready', phase: 'play', rematch: r }).show['#rematch'], false);
  assert.equal(phoneView({ linkState: 'on', sensor: 'ready', phase: 'over', rematch: null }).show['#rematch'], false);
  // in inglese (il telefono segue la lingua del gioco)
  for (const v of [rematchView(r), rematchView({ ...r, me: true })]) for (const s of [v.label, v.big, v.sub]) assert.notEqual(phoneText(s, 'en'), s, `in inglese: ${s}`);
  // la rivincita nello stesso schermo resta quella di sempre (senza so)
  const due = rematchOnMsg({ t: 'rm', on: 1, me: 0, ot: 0, nm: 'Giulia' });
  assert.ok(!due.solo); assert.equal(rematchView(due).label, 'Rivincita');
  // il tocco sul telefono manda rm y come per la rivincita (racchetta.js): nessun messaggio nuovo
  assert.match(JS, /send\(\{ t: 'rm', y: 1 \}\)/);
});
