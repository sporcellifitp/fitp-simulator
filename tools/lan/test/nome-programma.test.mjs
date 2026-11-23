// B79.6 · il server dei telefoni dice il nome del programma che lo avvia: «NATPF Simulator» di suo (la fiera, come
// sempre), oppure quello che il programma Windows generico gli passa (NATPF_NOME_PROGRAMMA = «Tennis Simulator»).
import test from 'node:test';
import assert from 'node:assert/strict';
import { NOME_BASE, nomeProgramma, paginaCertificato } from '../certificato.mjs';

test('nome del programma: quello di sempre senza la variabile; ripulito se viene da fuori', () => {
  assert.equal(NOME_BASE, 'NATPF Simulator');
  assert.equal(nomeProgramma({}), 'NATPF Simulator'); assert.equal(nomeProgramma({ NATPF_NOME_PROGRAMMA: '  ' }), 'NATPF Simulator');
  assert.equal(nomeProgramma({ NATPF_NOME_PROGRAMMA: 'Tennis Simulator' }), 'Tennis Simulator');
  assert.equal(nomeProgramma({ NATPF_NOME_PROGRAMMA: '<b>Tennis</b> "Simulator"' }), 'bTennisb Simulator');
  assert.equal(nomeProgramma({ NATPF_NOME_PROGRAMMA: 'x'.repeat(200) }).length, 40);
});

test('pagina del certificato per il telefono: con il nome del programma generico non dice «NATPF»', () => {
  const prima = process.env.NATPF_NOME_PROGRAMMA;
  try {
    delete process.env.NATPF_NOME_PROGRAMMA;
    const fiera = paginaCertificato('http://192.168.1.5:8081/');
    assert.match(fiera, /<title>NATPF · certificato<\/title>/); assert.match(fiera, /NATPF Simulator · telefono/);
    assert.match(fiera, /certificato della rete NATPF,/); assert.match(fiera, /attiva «NATPF Simulator LAN»/);
    process.env.NATPF_NOME_PROGRAMMA = 'Tennis Simulator';
    const gen = paginaCertificato('http://192.168.1.5:8081/');
    assert.match(gen, /<title>Tennis Simulator · certificato<\/title>/); assert.match(gen, /Tennis Simulator · telefono/);
    assert.match(gen, /certificato della rete del gioco,/); assert.match(gen, /attiva «Tennis Simulator LAN»/);
    // resta solo il nome del file del certificato (natpf-ca.crt: è un nome di file, non un testo)
    assert.doesNotMatch(gen.replace(/natpf-ca\.crt/g, ''), /natpf/i);
  } finally { if (prima === undefined) delete process.env.NATPF_NOME_PROGRAMMA; else process.env.NATPF_NOME_PROGRAMMA = prima; }
});
