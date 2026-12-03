// B98.2 · Il telefono di Super Shot non chiede niente che il gioco sa già (revisione del 03/12/2026): lingua del gioco
// principale nel QR e in cfg, nessuna richiesta del nome. Fiera identica.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { impostaEdizione, linguaGioco, telefonoChiedeNome, EDIZIONI } from '../src/natpf/natpf_edition.js';
import { phoneSearch } from '../src/natpf/natpf_phone_racket.js';

const con = (id, fn) => { impostaEdizione(id); try { return fn(); } finally { impostaEdizione(null); } };
const src = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');

test('B98.2 · lingua del gioco: Super Shot italiano (o ?lingua=en per le prove), fiera nessuna', () => {
  assert.equal(EDIZIONI.generico.lingua, 'it'); assert.equal(EDIZIONI['torino-2026'].lingua, null);
  assert.equal(con('generico', () => linguaGioco('')), 'it');
  assert.equal(con('generico', () => linguaGioco('?lingua=en')), 'en');
  assert.equal(con('generico', () => linguaGioco('?lingua=fr')), 'it');
  assert.equal(con('torino-2026', () => linguaGioco('?lingua=en')), null);
});

test('B98.2 · il nome sul telefono si chiede solo in fiera', () => {
  assert.equal(con('generico', () => telefonoChiedeNome()), false);
  assert.equal(con('torino-2026', () => telefonoChiedeNome()), true);
  assert.match(src('../src/natpf/natpf_phone_racket.js'), /get asksName\(\)\{ return !!this\.device\?\.names && telefonoChiedeNome\(\); \}/);
});

test('B98.2 · QR: Super Shot con la lingua del gioco, fiera come sempre', () => {
  assert.equal(con('generico', () => phoneSearch('?lan=1')), '?lan=1&ed=generico&lg=it');
  assert.equal(con('torino-2026', () => phoneSearch('?lan=1')), '?lan=1');
  assert.equal(con('torino-2026', () => phoneSearch('')), '');
});

test('B98.2 · il gioco tiene la sua lingua: parte da quella, ci torna a ogni giocatore nuovo, non la cambia un telefono', () => {
  const pr = src('../src/natpf/natpf_phone_racket.js'), lg = src('../src/natpf/natpf_lang.js');
  assert.match(pr, /this\.lang = linguaGioco\(\); this\.langListeners = new Set\(\);/);
  assert.match(pr, /if \(linguaGioco\(\)\)\{ if \(l !== this\.lang && this\.connected\) this\.link\.send\(this\._cfg\(\)\); return; \}/);
  assert.match(lg, /p\.setLang\(linguaGioco\(\) \|\| 'it', causa\)/);
});

// B98.3 · «Pronti»: la riga sotto i passi dice che cosa non va, senza parole tecniche
test('B98.3 · racchetta in «Pronti»: problemi del telefono con parole di tutti i giorni, e consiglio dopo un\'attesa lunga', async () => {
  const { passiTelefono, problemaTelefono, PROBLEMI_TELEFONO, ATTESA_TELEFONO_MS } = await import('../src/natpf/natpf_super_shot.js');
  for (const t of Object.values(PROBLEMI_TELEFONO)) assert.doesNotMatch(t, /https|localhost|npm|LAN|firewall|certificat|server|\bIP\b|NATPF|QR/i, t);
  assert.equal(problemaTelefono({}), null);
  assert.equal(problemaTelefono({ attesaMs: ATTESA_TELEFONO_MS - 1 }), null, 'prima del tempo nessun consiglio');
  assert.deepEqual(problemaTelefono({ attesaMs: ATTESA_TELEFONO_MS, lan: true }), { tipo: 'attesa', testo: PROBLEMI_TELEFONO.attesaLan });
  assert.match(PROBLEMI_TELEFONO.attesaLan, /stessa Wi-Fi/);
  assert.deepEqual(problemaTelefono({ attesaMs: ATTESA_TELEFONO_MS, lan: false }), { tipo: 'attesa', testo: PROBLEMI_TELEFONO.attesaRete });
  assert.equal(problemaTelefono({ attesaMs: 1e6, connesso: true }), null, 'a telefono collegato il consiglio non serve');
  assert.equal(problemaTelefono({ stato: 'lost', connesso: false }).tipo, 'perso');
  assert.equal(problemaTelefono({ stato: 'error' }).tipo, 'errore');
  for (const k of ['denied', 'nomotion', 'insecure']) assert.equal(problemaTelefono({ telefono: k, connesso: true }).testo, PROBLEMI_TELEFONO[k]);
  // la riga: il problema al posto dello stato, mai a telefono pronto
  const P = passiTelefono({ connesso: true, problema: problemaTelefono({ telefono: 'denied', connesso: true }) });
  assert.equal(P.riga, PROBLEMI_TELEFONO.denied); assert.equal(P.avviso, true);
  const ok = passiTelefono({ connesso: true, sensori: true, pronto: true, problema: { tipo: 'perso', testo: 'x' } });
  assert.equal(ok.riga, 'Telefono pronto'); assert.equal(ok.avviso, false);
  assert.equal(passiTelefono({}).avviso, false); assert.equal(passiTelefono({}).riga, 'In attesa del telefono…');
});
