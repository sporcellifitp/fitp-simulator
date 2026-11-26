// Misura nella scena vera del gioco (vite, edizione generico, partita a 1280x720, SwiftShader): oggi, senza attori,
// senza pubblico, e con i due attori sostituiti dai prototipi d1/d2/d3 (adulta al posto del giocatore, adulto al posto
// dell'avversario), scala 1,16 del motore. Nessun file del repository viene scritto.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import http from 'node:http'; import { avvia } from './server.mjs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/playwright/')('/opt/node22/lib/node_modules/playwright');
const GAME = '/home/user/foro-italico-world/natpf-tennis', PORT = 3797;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ok = u => new Promise(r => http.get(u, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false)));
const vite = spawn(process.execPath, [GAME + '/node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: GAME, env: { ...process.env, DISABLE_HMR: 'true' }, stdio: 'ignore' });
const srv = await avvia(4392);
let su = false; for (let i = 0; i < 120 && !su; i++){ su = await ok(`http://127.0.0.1:${PORT}/`); if (!su) await sleep(500); }
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => { try { Element.prototype.requestFullscreen = function(){ return Promise.resolve(); }; } catch {} let s = 42; Math.random = () => ((s = (s*16807) % 2147483647)/2147483647); });
const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
await p.goto(`http://127.0.0.1:${PORT}/?intro=0`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__natpfTennis?.natpfUi?.lobby && window.__natpfTennis.player?.natpfLimbs, null, { timeout: 240000 });
await p.waitForTimeout(2500);
await p.evaluate(() => {
  const E = __natpfTennis, ui = E.natpfUi; ui.onboarding?.close?.(); document.getElementById('natpf-onboarding')?.classList.add('hidden');
  ui.events.nickname = 'Ada'; E.hud.hideTitleModal?.(); ui.lobby.visible = false; ui.testInput = true; ui.selectController('mouse', { open: false });
  E.autoPlayMode = false; E.userHasInteracted = true; E.isMultiplayer = false; E._applyDifficultyTuning('evento'); E.matchConfig.difficulty = 'evento';
  E.natpfFair = false; E.setViewMode('third'); E.startNewMatch({ showStartBanner: false });
  E.__upd = E.update.bind(E); E.update = () => {};
  for (let k = 0; k < 240; k++) E.__upd(1/60); E._snapCameraImmediate?.();
});
const misura = () => p.evaluate(() => {
  const E = __natpfTennis, R = E.renderer; E.render();
  let ombre = 0, mesh = 0; E.scene.traverse(o => { if (!o.isMesh) return; let v = true, x = o; while (x){ if (!x.visible){ v = false; break; } x = x.parent; } if (v){ mesh++; if (o.castShadow) ombre++; } });
  return { chiamate: R.info.render.calls, triangoli: R.info.render.triangles, meshVisibili: mesh, castShadowVisibili: ombre, programmi: R.info.programs.length, texture: R.info.memory.textures };
});
const out = {};
out.oggi = await misura();
out.attori = await p.evaluate(() => { const E = __natpfTennis; const c = a => { let m = 0, tri = 0; a.root.traverse(o => { if (o.isMesh && o.visible){ let v = true, x = o; while (x && x !== a.root){ if (!x.visible) v = false; x = x.parent; } if (v){ m++; const g = o.geometry; tri += (g.index ? g.index.count : g.attributes.position.count)/3; } } }); return { mesh: m, triangoli: Math.round(tri) }; }; return { player: c(E.player), opponent: c(E.opponent), look: [E.player.natpfLook, E.opponent.natpfLook] }; });
await p.evaluate(() => { const E = __natpfTennis; E.player.root.visible = false; E.opponent.root.visible = false; });
out.senzaAttori = await misura();
await p.evaluate(() => { const E = __natpfTennis; E.scene.traverse(o => { if (/NatpfPubblico/.test(o.name)) { o.userData.__v = o.visible; o.visible = false; } }); });
out.senzaAttoriNePubblico = await misura();
out.pubblico = await p.evaluate(() => { const E = __natpfTennis; const r = []; E.scene.traverse(o => { if (/NatpfPubblico/.test(o.name)){ o.visible = true; const g = o.geometry; r.push({ nome: o.name, istanze: o.count, triPerIstanza: (g.index ? g.index.count : g.attributes.position.count)/3 }); } }); return r; });
for (const d of ['d1', 'd2', 'd3']){
  out[d] = await p.evaluate(async d => {
    const E = __natpfTennis; const THREE = await import('http://127.0.0.1:4392/three/build/three.module.js');

    const W = 1280, H = 720; const figure = [];
    for (const [a, tipo] of [[E.player, 'adulta'], [E.opponent, 'adulto']]){
      let f;
      if (d === 'd1'){ const M = await import('http://127.0.0.1:4392/dir/d1/proto/figurina.js'); f = M.creaFigurina(THREE, { px: 2.6, altezza: H, numero: tipo === 'adulta' ? 7 : null, barba: tipo === 'adulto', taglio: tipo === 'adulta' ? 'caschetto' : 'spazzola' }); }
      else if (d === 'd2'){ const M = await import('http://127.0.0.1:4392/dir/d2/proto/personaggio-d2.js'); window.__K2 = window.__K2 || M.creaKit(THREE, { px: 1.6, larghezza: W, altezza: H }); f = M.creaPersonaggio(window.__K2, tipo); }
      else { const M = await import('http://127.0.0.1:4392/dir/d3/proto/pittogramma.js'); window.__K3 = window.__K3 || M.creaKit(THREE, { px: 1.6, larghezza: W, altezza: H }); f = M.creaPersonaggio(window.__K3, tipo, 'pronto'); }
      a.root.updateMatrixWorld(true); f.position.setFromMatrixPosition(a.root.matrixWorld); f.quaternion.setFromRotationMatrix(a.root.matrixWorld); f.scale.multiplyScalar(1.16);
      f.name = 'B85Proto'; E.scene.add(f); figure.push(f);
    }
    return figure.length;
  }, d);
  out[d] = await misura();
  if (d === 'd1') await p.screenshot({ path: process.cwd() + '/scena-d1.jpg', type: 'jpeg', quality: 80 });
  if (d === 'd2') await p.screenshot({ path: process.cwd() + '/scena-d2.jpg', type: 'jpeg', quality: 80 });
  if (d === 'd3') await p.screenshot({ path: process.cwd() + '/scena-d3.jpg', type: 'jpeg', quality: 80 });
  await p.evaluate(() => { const E = __natpfTennis; for (const o of [...E.scene.children]) if (o.name === 'B85Proto') E.scene.remove(o); });
}
await p.evaluate(() => { const E = __natpfTennis; E.player.root.visible = true; E.opponent.root.visible = true; });
out.ritorno = await misura(); await p.screenshot({ path: process.cwd() + '/scena-oggi.jpg', type: 'jpeg', quality: 80 });
out.errori = err;
console.log(JSON.stringify(out, null, 1));
await b.close(); srv.close(); vite.kill();
