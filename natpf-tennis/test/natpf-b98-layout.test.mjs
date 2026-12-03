// B98.6 · Passata del layout di Super Shot (revisione del 03/12/2026, punto 1): «Pronti a giocare» con i personaggi in
// vista sugli schermi larghi, riga del titolo che non si taglia. Solo grafica dello stile Stadio.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { kickerPronti } from '../src/natpf/natpf_super_shot.js';
import { POSE_STADIO } from '../src/natpf/natpf_ss_stadio.js';

const src = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');

test('B98.6 · riga sopra «Pronti a giocare»: con lo Stadio solo il modo (i nomi sono sulle targhe), prima anche i nomi', () => {
  assert.equal(kickerPronti({ modo: 'Contro il computer', io: 'Fulmine', lui: 'Aura', corto: true }), 'CONTRO IL COMPUTER');
  assert.equal(kickerPronti({ modo: 'Contro il computer', io: 'Fulmine', lui: 'Aura' }), 'CONTRO IL COMPUTER · FULMINE CONTRO AURA');
  // sta nel riquadro del titolo: più corta di «PRONTI A GIOCARE» scritto più grande
  for (const m of ['Contro il computer', 'Stesso schermo', 'Online']) assert.ok(kickerPronti({ modo: m, corto: true }).length <= 20, m);
});

test('B98.6 · «Pronti»: posa dello Stadio con i due personaggi vicini al centro, di fronte alla camera', () => {
  const P = POSE_STADIO.pronti;
  assert.ok(P, 'posa «pronti» dello Stadio');
  const centro = (P.io[0] + P.lui[0]) / 2;
  assert.ok(Math.abs(centro - P.guarda[0]) < 0.6, 'la coppia sta vicino al centro dell\'inquadratura');
  assert.ok(Math.abs(P.lui[0] - P.io[0]) >= 1 && Math.abs(P.lui[0] - P.io[0]) <= 1.4, 'vicini ma non sovrapposti');
  assert.ok(P.camera[2] - P.io[2] > 5.5, 'camera abbastanza lontana da vederli interi');
  assert.ok(P.ryIo > 0 && P.ryLui < 0, 'girati un poco l\'uno verso l\'altro');
});

test('B98.6 · «Pronti» su tre colonne solo sugli schermi larghi; nel quadrato e in verticale niente targhe sopra i riquadri', () => {
  const st = src('../natpf-ss-stadio.css'), js = src('../src/natpf/natpf_super_shot.js');
  const i = st.indexOf('/* B98.6 · «Pronti a giocare» sugli schermi larghi'); assert.ok(i > 0);
  const blocco = st.slice(i, st.indexOf('/* area quadrata o verticale', i));
  assert.match(blocco, /@container natpf \(min-aspect-ratio: 21\/20\) \{\n  \.ss\.ss-stadio \.ss-velo/);
  assert.match(blocco, /\.ss-pronto \{ grid-template-columns: minmax\(0, \d+cqw\) minmax\(0, 1fr\) minmax\(0, \d+cqw\)/);
  assert.match(blocco, /\.ss-pronto \.ss-durate \{ grid-column: 3;/);
  assert.match(blocco, /@container natpf not \(min-aspect-ratio: 21\/20\) \{\n  \.ss\.ss-stadio\[data-schermo="pronti"\] \.ss-nome \{ display: none !important; \}/);
  assert.doesNotMatch(blocco, /\d(vw|vh)\b|@media/);
  // le targhe dei due personaggi ci sono anche in «Pronti» (solo Stadio) e seguono i personaggi
  assert.match(js, /const vistaIo = stadio \? 'menu giocatore pronti' : 'menu giocatore';/);
  assert.match(js, /const due = s === 'giocatore' \|\| \(stadio && s === 'pronti'\);/);
});
