// B82.2 · Rimbalzo realistico: traiettorie di prova di top, piatto e tagliato (e servizio, pallonetto, palla corta),
// rimbalzo di sempre contro rimbalzo realistico, nel motore senza disegno. Misure dopo il rimbalzo (velocità orizzontale,
// colmo, distanza fino al colmo, tempo fino al secondo rimbalzo) e scarto tra la previsione (natpf_impact.predictBall) e la
// traiettoria vera. Uso: node --import ./test/register.mjs scripts/audit/b82-rimbalzo.mjs [--json] [--tracce=file.json]
import * as THREE from 'three';
import { writeFileSync } from 'node:fs';
import { createHeadlessEngine } from './headless-engine.mjs';
import { predictBall } from '../../src/natpf/natpf_impact.js';

// colpi della CPU verso chi gioca (da −11 m, la palla corta da −6 m, a 8,4 m oltre la rete), con lo spin del gioco per quel colpo
export const SHOTS = Object.freeze([
  { id: 'top', name: 'Top (18)', type: 'TOPSPIN', spin: 18, flight: 1.05, to: 8.4 },
  { id: 'topCarico', name: 'Top carico (23)', type: 'TOPSPIN', spin: 23, flight: 1.15, to: 8.4 },
  { id: 'piatto', name: 'Piatto (12)', type: 'FLAT', spin: 12, flight: .9, to: 8.4 },
  { id: 'tagliato', name: 'Tagliato (−6,5)', type: 'SLICE', spin: -6.5, flight: 1.1, to: 8.4 },
  { id: 'pallonetto', name: 'Pallonetto (5)', type: 'LOB', spin: 5, flight: 1.9, to: 9.6 },
  { id: 'corta', name: 'Palla corta (−3)', type: 'DROP', spin: -3, flight: 1.2, to: 2.6, from: -6 },
]);

export function fly(shot, real, { dt = 1/120 } = {}){
  const e = createHeadlessEngine({ difficulty: 'pro' }); e.startNewMatch({ showStartBanner: false });
  e.autoPlayMode = false; e.userHasInteracted = true; e.natpfRealBounce = !!real;
  e.phase = 'RALLY';
  Object.assign(e.ball, { inPlay: true, lastHitter: 'opponent', bounceCountOnCurrentSide: 0, rallyStrokeCount: 1, shotType: shot.type });
  e.ball.pos.set(-.5, 1, shot.from ?? -11);
  e._launchBallToTarget(e.ball.pos, new THREE.Vector3(1.2, 0, shot.to), shot.flight, { topspin: shot.spin });
  e.ball.realBounce = !!real;
  // nessuno colpisce: la palla vola, rimbalza e rimbalza di nuovo (fuori dallo scambio il motore la ferma)
  e.player.pos.set(40, 0, 40); e.player.targetPos.set(40, 0, 40);
  const pred = predictBall(e.ball, { maxT: 4, stopZ: 60 });
  const path = [{ t: 0, x: e.ball.pos.x, y: e.ball.pos.y, z: e.ball.pos.z, b: 0 }];
  let t = 0, bounces = 0, vIn = null, vOut = null, b1 = null, b2 = null, peak = null;
  for (let k = 0; k < 4/dt; k++){
    const vBefore = e.ball.vel.clone();
    e.phase = 'RALLY'; e.ball.inPlay = true; e.ball.bounceCountOnCurrentSide = 0;   // il motore non chiude il punto
    const y0 = e.ball.pos.y;
    e._stepPhysics(dt); t += dt;
    const bounced = e.ball.vel.y > 0 && vBefore.y < 0 && e.ball.pos.y <= .0751 && y0 > .075 - 1e-9;
    if (bounced){
      bounces++;
      if (bounces === 1){ vIn = vBefore; vOut = e.ball.vel.clone(); b1 = { t, x: e.ball.pos.x, z: e.ball.pos.z }; }
      else if (bounces === 2){ b2 = { t, x: e.ball.pos.x, z: e.ball.pos.z }; }
    }
    if (bounces === 1 && (!peak || e.ball.pos.y > peak.y)) peak = { t, y: e.ball.pos.y, z: e.ball.pos.z };
    path.push({ t, x: e.ball.pos.x, y: e.ball.pos.y, z: e.ball.pos.z, b: bounces });
    if (bounces >= 2 || e.ball.pos.z > 30) break;
  }
  // scarto previsione / traiettoria vera fino al secondo rimbalzo (stessi istanti)
  let maxErr = 0;
  for (const p of pred){
    const q = path.find(s => Math.abs(s.t - p.t) < dt/2);
    if (!q) continue;
    maxErr = Math.max(maxErr, Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z));
    if (p.bounces > 1) break;
  }
  const hIn = Math.hypot(vIn.x, vIn.z), hOut = Math.hypot(vOut.x, vOut.z);
  return {
    shot: shot.id, real: !!real, vIn: +hIn.toFixed(2), vyIn: +vIn.y.toFixed(2),
    vOut: +hOut.toFixed(2), vyOut: +vOut.y.toFixed(2), keep: +(hOut/hIn).toFixed(3), keepY: +(vOut.y/-vIn.y).toFixed(3),
    peakY: +peak.y.toFixed(3), peakDist: +(peak.z - b1.z).toFixed(2), peakT: +(peak.t - b1.t).toFixed(3),
    secondDist: b2 ? +(b2.z - b1.z).toFixed(2) : null, secondT: b2 ? +(b2.t - b1.t).toFixed(3) : null,
    // altezza della palla sulla riga di fondo (11,89 m) e quando ci arriva dal rimbalzo
    baseY: (() => { const q = path.find(s => s.b === 1 && s.z >= 11.89); return q ? +q.y.toFixed(2) : null; })(),
    predErr: +maxErr.toFixed(4),
    path: path.filter((_, i) => i % 2 === 0).map(s => [+s.t.toFixed(3), +s.y.toFixed(3), +s.z.toFixed(3), s.b]),
  };
}

if (import.meta.url === `file://${process.argv[1]}`){
  const json = process.argv.includes('--json'), out = process.argv.find(a => a.startsWith('--tracce='))?.slice(9);
  const rows = SHOTS.flatMap(s => [fly(s, false), fly(s, true)]);
  if (out) writeFileSync(out, JSON.stringify({ shots: SHOTS, rows }));
  if (json) console.log(JSON.stringify(rows.map(({ path, ...r }) => r)));
  else {
    console.log('colpo              rimbalzo   v arrivo  v dopo  tiene  vy dopo  colmo (m)  colmo a (m)  colmo dopo (s)  2° rimbalzo a (m, s)  alt. sul fondo  previsione−vera (m)');
    for (const r of rows){
      const s = SHOTS.find(k => k.id === r.shot);
      console.log(`${s.name.padEnd(18)} ${(r.real ? 'realistico' : 'di sempre').padEnd(10)} ${String(r.vIn).padStart(8)} ${String(r.vOut).padStart(7)} ${String(r.keep).padStart(6)} ${String(r.vyOut).padStart(8)} ${String(r.peakY).padStart(10)} ${String(r.peakDist).padStart(12)} ${String(r.peakT).padStart(15)} ${String(`${r.secondDist}, ${r.secondT}`).padStart(21)} ${String(r.baseY).padStart(15)} ${String(r.predErr).padStart(20)}`);
    }
  }
}
