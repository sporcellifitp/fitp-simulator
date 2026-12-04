// Audit per il lancio · riga «strada» del pannello Maiusc+D (natpf_diag.stradaTesto): per dove passa il collegamento con
// il telefono, se il canale veloce è pronto, salti dell'orologio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { stradaTesto } from '../src/natpf/natpf_diag.js';

test('strada del collegamento: stessa rete, diretta via internet, rilancio nostro o pubblico, non nota', () => {
  assert.equal(stradaTesto({}), 'strada        non nota');
  assert.equal(stradaTesto({ route: { locale: 'host', remoto: 'host', protocollo: 'udp', rtt: 4, turn: false } }), 'strada        diretta, stessa rete (udp) · viaggio ora 4 ms');
  assert.equal(stradaTesto({ route: { locale: 'srflx', remoto: 'prflx', protocollo: 'udp', rtt: 38, turn: false } }), 'strada        diretta via internet (udp) · viaggio ora 38 ms');
  assert.match(stradaTesto({ route: { locale: 'relay', remoto: 'srflx', protocollo: 'udp', relay: 'tls', nostro: true, turn: true, rtt: 120 } }), /server di rilancio nostro in tls \(udp\) · viaggio ora 120 ms/);
  assert.match(stradaTesto({ route: { locale: 'relay', remoto: 'srflx', protocollo: 'udp', relay: 'udp', nostro: false, turn: true } }), /server di rilancio pubblico in udp/);
  assert.match(stradaTesto({ route: { locale: 'srflx', remoto: 'relay', protocollo: 'udp', turn: true } }), /server di rilancio \(lato telefono\)/);
});

test('strada: canale veloce e salti dell’orologio solo quando ci sono', () => {
  const r = { locale: 'srflx', remoto: 'srflx', protocollo: 'udp', turn: false };
  assert.match(stradaTesto({ route: r, veloce: { ready: true, received: 1200, skipped: 3 } }), /canale veloce pronto \(arrivati 1200, saltati 3\)$/);
  assert.match(stradaTesto({ route: r, veloce: { ready: false, received: 0, skipped: 0 } }), /canale veloce non pronto/);
  assert.match(stradaTesto({ route: r, clockSteps: 2 }), /salti dell'orologio 2$/);
  assert.doesNotMatch(stradaTesto({ route: r }), /canale veloce|salti/);
});
