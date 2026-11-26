// B86 · Prova delle prestazioni grafiche dei campi (docs/b86/campi.md, P0.1 dell'analisi docs/b86/campi-analisi.md).
// Si apre con ?prova=grafica nell'indirizzo (anche ?intro=0 per saltare l'intro). Per ogni campo dell'edizione, per ogni
// livello di qualità (generico: Alta, Media, Bassa; fiera: quello di sempre) e per due inquadrature (camera della partita e
// prima persona, che si muovono piano) disegna la scena per qualche secondo e misura i tempi dei fotogrammi (e, dove la
// scheda lo permette, il tempo della scheda video con EXT_disjoint_timer_query_webgl2). Alla fine una tabella con i
// fotogrammi al secondo e i pulsanti «Copia risultati» e «Scarica JSON»: così si misurano le macchine vere (PC della fiera,
// portatile con grafica integrata, telefoni Android, ledwall). Non cambia niente del gioco e non salva la scelta della
// qualità: alla fine rimette campo e livello di prima.
// Parametri: &durata=8 (secondi per misura), &campi=aperto,erba, &livelli=alto,basso, &pose=partita,prima
import { ambientiArena } from './natpf_edition.js';
import { frameMatchCamera, firstPersonPose, firstPersonFov, setFirstPersonBody } from './natpf_camera.js';

export const PROVA_PARAM = 'prova';
export const POSE_PROVA = Object.freeze(['partita', 'prima']);
export const LIVELLI_PROVA = Object.freeze(['alto', 'medio', 'basso']);
export const provaRichiesta = (search = globalThis.location?.search || '') => { try { return new URLSearchParams(search).get(PROVA_PARAM) === 'grafica'; } catch { return false; } };

// Parametri della prova dall'indirizzo (funzione pura): campi e livelli possibili dati da chi chiama
export function parametriProva(search = '', { campi = [], livelli = [] } = {}){
  let q; try { q = new URLSearchParams(search); } catch { q = new URLSearchParams(); }
  const lista = (k, tutti) => { const v = (q.get(k) || '').split(',').map(s => s.trim()).filter(s => tutti.includes(s)); return v.length ? v : [...tutti]; };
  const d = Number(q.get('durata'));
  return { durata: Number.isFinite(d) && d >= 2 && d <= 60 ? d : 8, campi: lista('campi', campi), livelli: lista('livelli', livelli), pose: lista('pose', [...POSE_PROVA]) };
}
// Le misure da fare, in ordine (funzione pura): un passo per campo × livello × posa
export function pianoProva({ campi, livelli, pose }){
  const out = [];
  for (const campo of campi) for (const livello of (livelli.length ? livelli : [null])) for (const posa of pose) out.push({ campo, livello, posa });
  return out;
}
// Riassunto dei tempi dei fotogrammi in millisecondi (funzione pura)
export function riassunto(tempi){
  const t = tempi.filter(v => Number.isFinite(v) && v > 0).sort((a, b) => a - b);
  if (!t.length) return { n: 0, fps: 0, mediana: 0, p95: 0, lenti: 0 };
  const q = k => t[Math.min(t.length - 1, Math.floor(k*(t.length - 1)))], media = t.reduce((a, b) => a + b, 0)/t.length;
  return { n: t.length, fps: +(1000/media).toFixed(1), mediana: +q(.5).toFixed(2), p95: +q(.95).toFixed(2), lenti: +(100*t.filter(v => v > 33.4).length/t.length).toFixed(1) };
}

const attesa = ms => new Promise(r => setTimeout(r, ms));
const fotogramma = () => new Promise(r => requestAnimationFrame(r));

// Tempo della scheda video (WebGL2 con EXT_disjoint_timer_query_webgl2): interroga una misura per fotogramma e legge i
// risultati quando sono pronti
function cronometroGpu(gl){
  const ext = gl?.getExtension?.('EXT_disjoint_timer_query_webgl2');
  if (!ext || typeof gl.createQuery !== 'function') return null;
  const aperte = [], tempi = [];
  return {
    inizio(){ const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); return q; },
    fine(q){ gl.endQuery(ext.TIME_ELAPSED_EXT); aperte.push(q); },
    leggi(){
      while (aperte.length){
        const q = aperte[0];
        if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break;
        if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) tempi.push(gl.getQueryParameter(q, gl.QUERY_RESULT)/1e6);
        gl.deleteQuery(q); aperte.shift();
      }
    },
    prendi(){ const v = tempi.splice(0); return v; },
  };
}

export async function avviaProvaGrafica(engine, { search = globalThis.location?.search || '', doc = globalThis.document } = {}){
  for (let i = 0; i < 600 && !(engine.natpfArena && engine.ball?.mesh && engine.player?.model && engine.camera); i++) await attesa(200);
  await attesa(1500);
  const A = engine.natpfArena, R = engine.renderer, gl = R.getContext();
  const P = parametriProva(search, { campi: ambientiArena(), livelli: A.qualita ? [...LIVELLI_PROVA] : [] });
  const passi = pianoProva(P);
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const scheda = String((dbg && gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || '');
  const intestazione = {
    quando: new Date().toISOString(), scheda, agente: globalThis.navigator?.userAgent || '', densita: globalThis.devicePixelRatio || 1,
    schermo: [globalThis.screen?.width, globalThis.screen?.height], memoria: globalThis.navigator?.deviceMemory || null, core: globalThis.navigator?.hardwareConcurrency || null,
    livelloAuto: A.qualita?.auto || null, durata: P.durata,
  };

  /* pannello */
  const lobby = engine.natpfUi?.lobby?.el;
  if (lobby) lobby.style.visibility = 'hidden';   // (il menu resta «aperto»: il motore non gioca e non disegna da sé)
  const box = doc.createElement('div');
  box.id = 'natpf-prova-grafica';
  box.style.cssText = 'position:fixed;left:1.2%;top:1.2%;max-width:96%;max-height:92%;overflow:auto;z-index:99999;background:rgba(6,14,28,.88);color:#eef3ff;font:13px/1.35 system-ui,sans-serif;padding:10px 12px;border-radius:8px;box-shadow:0 4px 18px rgba(0,0,0,.4)';
  box.innerHTML = '<b>Prova delle prestazioni grafiche</b><div data-k="info"></div><div data-k="stato" style="margin:6px 0">Preparazione…</div><table data-k="tab" style="border-collapse:collapse;font-variant-numeric:tabular-nums"></table><div data-k="azioni" style="margin-top:8px;display:none"><button type="button" data-k="copia">Copia risultati</button> <button type="button" data-k="scarica">Scarica JSON</button> <button type="button" data-k="chiudi">Chiudi</button></div>';
  doc.body.appendChild(box);
  const q = k => box.querySelector(`[data-k="${k}"]`);
  q('info').textContent = `${scheda} · densità ${intestazione.densita} · ${R.domElement.width}×${R.domElement.height} px · livello automatico: ${intestazione.livelloAuto || 'nessuno (fiera)'}`;
  const tab = q('tab');
  const riga = (celle, th = false) => { const tr = doc.createElement('tr'); for (const c of celle){ const td = doc.createElement(th ? 'th' : 'td'); td.textContent = c; td.style.cssText = 'padding:2px 8px;border-bottom:1px solid rgba(255,255,255,.12);text-align:right'; tr.appendChild(td); } tab.appendChild(tr); };
  riga(['campo', 'livello', 'posa', 'fps', 'ms (mediana)', 'ms (95%)', 'lenti %', 'GPU ms', 'chiamate', 'triangoli'], true);

  /* misure */
  const camPrima = A.ambiente, sceltaPrima = A.qualita?.scelta;
  A.provaGrafica = true;
  const cam = engine.camera.clone(), V = cam.position.constructor, look = new V(), base = new V(0, 7.8, 22.8), occhi = new V(0, .35, 1.8);
  const crono = cronometroGpu(gl);
  const risultati = [];
  const posa = (p, t) => {
    const aspect = R.domElement.width/Math.max(1, R.domElement.height);
    cam.aspect = aspect;
    if (p === 'partita'){
      const pos = base.clone(); pos.x = 2.2*Math.sin(t*.35); look.copy(occhi); look.x = 1.5*Math.sin(t*.5);
      cam.fov = frameMatchCamera(pos, look, { aspect }).fov; cam.position.copy(pos);
    } else {
      const P = firstPersonPose(engine.player, 11.885); cam.position.copy(P.position); cam.position.x += .8*Math.sin(t*.4); look.copy(P.target); look.x += 1.2*Math.sin(t*.3);
      cam.fov = firstPersonFov(aspect);
    }
    cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  };
  try {
    for (const [i, passo] of passi.entries()){
      q('stato').textContent = `Misura ${i + 1} di ${passi.length}: ${passo.campo}${passo.livello ? ' · ' + passo.livello : ''} · ${passo.posa}`;
      if (A.ambiente !== passo.campo) A.cambiaAmbiente(passo.campo);
      if (passo.livello && A.qualita?.livello !== passo.livello) A.impostaQualita(passo.livello, { salva: false });
      if (passo.posa === 'prima') setFirstPersonBody(engine.player, true);
      const tempi = [], t0 = performance.now();
      let prima = 0, info = null;
      crono?.prendi();
      while (performance.now() - t0 < (P.durata + 1.5)*1000){
        const ora = await fotogramma(), t = (ora - t0)/1000;
        posa(passo.posa, t);
        A.update(t, .5);
        const misura = t > 1.5;
        const qg = misura && crono ? crono.inizio() : null;
        R.render(engine.scene, cam);
        if (qg) crono.fine(qg);
        crono?.leggi();
        if (misura && prima) tempi.push(ora - prima);
        if (misura && !info) info = { chiamate: R.info.render.calls, triangoli: R.info.render.triangles };
        prima = ora;
      }
      if (passo.posa === 'prima') setFirstPersonBody(engine.player, false);
      await attesa(150); crono?.leggi();
      const gpu = crono ? riassunto(crono.prendi()) : null;
      const r = { ...passo, ...riassunto(tempi), gpuMs: gpu?.n ? gpu.mediana : null, ...info, pixel: [R.domElement.width, R.domElement.height] };
      risultati.push(r);
      riga([r.campo, r.livello || '-', r.posa, r.fps, r.mediana, r.p95, r.lenti, r.gpuMs ?? '-', r.chiamate, r.triangoli]);
    }
    q('stato').textContent = 'Fatto. Copia i risultati o scarica il file e mandalo a chi segue il progetto.';
  } catch (e){
    q('stato').textContent = 'Prova interrotta: ' + (e?.message || e);
  } finally {
    A.provaGrafica = false;
    if (sceltaPrima) A.impostaQualita(sceltaPrima, { salva: false });
    if (A.ambiente !== camPrima) A.cambiaAmbiente(camPrima);
    engine.natpfBackdropDirty = true;
  }
  const json = JSON.stringify({ ...intestazione, risultati }, null, 1);
  q('azioni').style.display = '';
  q('copia').onclick = () => globalThis.navigator?.clipboard?.writeText?.(json).then(() => { q('copia').textContent = 'Copiati'; }, () => { q('copia').textContent = 'Non copiati'; });
  q('scarica').onclick = () => { const a = doc.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = `prova-grafica-${Date.now()}.json`; a.click(); };
  q('chiudi').onclick = () => { box.remove(); if (lobby) lobby.style.visibility = ''; engine.natpfBackdropDirty = true; };
  globalThis.__natpfProvaGrafica = { ...intestazione, risultati };
  return { ...intestazione, risultati };
}
