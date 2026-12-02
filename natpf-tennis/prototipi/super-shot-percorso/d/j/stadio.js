// J · Stadio · la scena: un solo stadio per tutto il percorso. Ogni schermata è un'inquadratura dello stesso luogo
// (campo, tribune, panchina, tabellone); la scena si costruisce una volta e poi si muove solo la camera.
// Stadio della direzione approvata (tribune a gradoni con i settori colorati, teloni, bandiere, tabellone) più pochi
// oggetti leggeri: panchina con borsa, seggiolone dell'arbitro, lanciapalle, cesto, bersagli dei minigiochi (circa 450
// triangoli in tutto). Il tabellone dello stadio cambia con la schermata: record, codice, classifica, punteggio, risultato.
import { C, DISPLAY, TESTO } from './comuni.js';
import { CLASSIFICA, LEZIONI, personaggio } from '../../dati.js';

// stato condiviso: schermata attuale e stato del motore (li aggiornano fondo, hud e alFuoco; li legge la scena)
export const ST = { nome: '', S: null, posa: 'Gioca' };

// posto del proprio personaggio fuori dalla partita: dietro la riga di fondo, a sinistra del centro. Resta lì in quasi
// tutte le schermate (si muove la camera, non il personaggio: niente scivolate da una parte all'altra del campo)
export const H = { x: -0.9, z: 12.9 };

// ---------- viste: camera, obiettivo decentrato (px della TV), rotazione lenta intorno al punto guardato ----------
// off = [x, y]: con setViewOffset il punto guardato si sposta di (-x, -y) sullo schermo; serve a comporre la scena accanto
// ai pannelli (x) o sopra la striscia (y). Annullato in partita.
const CAM = {
  gioca: { pos: [0.4, 2.0, 20.5], look: [0.4, 1.4, 0], fov: 40 },
  avvio: { pos: [0, 7.2, 29], look: [0, 3.0, -6], fov: 44 },
  collega: { pos: [1.7, 1.45, 18.7], look: [-0.75, 1.12, 12.9], fov: 32 },
  personaggio: { pos: [2.6, 1.25, 18.4], look: [-0.9, 0.98, 12.9], fov: 34 },
  pronti: { pos: [0, 4.6, 24], look: [0, 0.5, -1], fov: 44 },
  indue: { pos: [0, 3.6, 23.5], look: [0.2, 0.8, 2], fov: 36 },
  sfida: { pos: [4.0, 2.2, 13.0], look: [0, 4.6, -12], fov: 40 },
  allenamento: { pos: [-0.4, 1.7, 21], look: [0, 3.4, -12], fov: 34 },
  minigiochi: { pos: [7.5, 15, 10], look: [0.3, 0, -6], fov: 40 },
  spogliatoio: { pos: [3.4, 1.35, 16.4], look: [-0.9, 1.05, 12.9], fov: 34 },
  classifiche: { pos: [2.5, 3.6, 8], look: [0, 8.0, -27], fov: 42 },
  opzioni: { pos: [9.0, 5.0, 8.0], look: [-5, 1.2, -6], fov: 44 },
  partita: { pos: [0, 4.6, 20.5], look: [0, 0.4, -1.5], fov: 44 },
  fine: { pos: [1.3, 1.45, 19.4], look: [-0.5, 2.7, 0], fov: 40 },
};
export const VISTE = {
  avvio: { camera: CAM.avvio, off: [0, 90], orbita: 0.075, durata: 1200 },
  collega: { camera: CAM.collega, off: [-560, 10], orbita: 0.06, durata: 1200 },
  menu: { camera: CAM.gioca, off: [0, 150], orbita: 0.075, durata: 1100 },
  personaggio: { camera: CAM.personaggio, off: [-250, 70], orbita: 0.05, durata: 1100 },
  pronti: { camera: CAM.pronti, off: [0, 80], orbita: 0, durata: 1200 },
  indue: { camera: CAM.indue, off: [0, 262], orbita: 0.04, durata: 1100 },
  sfida: { camera: CAM.sfida, off: [-440, 100], orbita: 0.05, durata: 1200 },
  allenamento: { camera: CAM.allenamento, off: [-470, 60], orbita: 0.03, durata: 1200 },
  minigiochi: { camera: CAM.minigiochi, off: [-300, 150], orbita: 0.05, durata: 1200 },
  spogliatoio: { camera: CAM.spogliatoio, off: [420, 0], orbita: 0.05, durata: 1100 },
  classifiche: { camera: CAM.classifiche, off: [480, 0], orbita: 0.05, durata: 1200 },
  opzioni: { camera: CAM.opzioni, off: [-470, 0], orbita: 0.06, durata: 1200 },
  partita: { camera: CAM.partita, off: [0, 0], orbita: 0, durata: 1000 },
  fine: { camera: CAM.fine, off: [-330, 40], orbita: 0.05, durata: 1200 },
};
// menu: a ogni voce la camera va dove porta la voce (l'inquadratura della sua schermata; Allenamento, Spogliatoio e
// Opzioni un po' più larghe o più basse, perché sopra la striscia il personaggio e il tabellone stiano interi)
export const POSE_MENU = {
  'Gioca': CAM.gioca, 'In due qui': CAM.indue, 'Sfida un amico': CAM.sfida, 'Allenamento': { ...CAM.allenamento, look: [0, 1.6, -12] },
  'Minigiochi': CAM.minigiochi, 'Spogliatoio': { pos: [4.6, 1.6, 17.4], look: [-0.9, 1.2, 12.9], fov: 34 }, 'Classifiche': CAM.classifiche,
  'Opzioni': { ...CAM.opzioni, look: [-6.5, 1.2, -3.5] },
};

// obiettivo decentrato e perno della rotazione: passano alla nuova vista con la stessa durata della camera
const ora = () => performance.now();
const V0 = VISTE.avvio;
const cur = { ox: V0.off[0], oy: V0.off[1], px: V0.camera.look[0], pz: V0.camera.look[2], amp: V0.orbita };
let M = { da: { ...cur }, a: { ...cur }, t0: 0, dur: 1 };
export function mira(off, look, amp, dur){
  M = { da: { ...cur }, a: { ox: off[0], oy: off[1], px: look[0], pz: look[2], amp }, t0: ora(), dur: Math.max(1, dur) };
}
function passo(rid){
  const k = rid ? 1 : Math.min(1, (ora() - M.t0)/M.dur), e = k < 0.5 ? 4*k*k*k : 1 - Math.pow(-2*k + 2, 3)/2;
  for (const c of ['ox', 'oy', 'px', 'pz', 'amp']) cur[c] = M.da[c] + (M.a[c] - M.da[c])*e;
  return cur;
}

// ---------- stato della schermata (da fondo/hud): vista e tabellone ----------
export function aggiorna(nome, S){
  ST.S = S;
  const n = nome === 'pausa' ? 'partita' : nome;
  if (n !== ST.nome){
    ST.nome = n;
    const v = VISTE[n] || VISTE.menu;
    if (n === 'menu') ST.posa = 'Gioca';
    mira(v.off, v.camera.look, v.orbita, v.durata);
  }
  tabellone();
}

// ---------- tabellone dello stadio ----------
const tab = { cv: null, tex: null, chiave: '' };
function contenuto(){
  const n = ST.nome, S = ST.S || {};
  if (n === 'partita' && S.partita){
    const P = S.partita;
    if (P.modo === 'lezione') return { m: 'lezione', nome: P.lezione?.nome || '', fatti: P.fatti, ob: P.lezione?.obiettivo };
    return { m: 'punti', nomi: P.nomi, game: P.game, punti: P.testoPunti, srv: P.servizio };
  }
  if (n === 'fine' && S.ultima){
    const u = S.ultima;
    if (u.modo === 'lezione') return { m: 'lezione', nome: u.lezione?.nome || '', fatti: u.fatti, ob: u.lezione?.obiettivo };
    return { m: 'fine', nomi: u.nomi || [personaggio(u.io).nome.toUpperCase(), personaggio(u.avversario).nome.toUpperCase()], game: u.game || [0, 0], vinta: !!u.vinta };
  }
  if (n === 'sfida' || n === 'collega') return { m: 'codice', codice: S.codice || '' };
  if (n === 'allenamento') return { m: 'allena', nome: LEZIONI[S.lezione ?? 0]?.nome || '' };
  if (n === 'pronti') return { m: 'punti', nomi: [personaggio(S.io).nome.toUpperCase(), personaggio(S.avversario).nome.toUpperCase()], game: [0, 0], punti: ['0', '0'], srv: 0 };
  if (n === 'classifiche'){ const t = S.tabClassifica || 'oggi', r = CLASSIFICA[t][0]; return { m: 'classifica', t, nome: r.nome, kmh: r.kmh }; }
  return { m: 'record' };
}
// testo che entra nella larghezza data (i nomi lunghi si stringono invece di invadere la colonna accanto)
function scrivi(g, testo, x, y, size, maxW){
  let k = size; g.font = `700 ${k}px ${DISPLAY}`;
  while (k > 40 && g.measureText(testo).width > maxW){ k -= 4; g.font = `700 ${k}px ${DISPLAY}`; }
  g.fillText(testo, x, y);
}
function testata(g){
  g.fillStyle = C.lime; g.beginPath(); g.arc(80, 86, 38, 0, Math.PI*2); g.fill();
  g.fillStyle = '#FFFFFF'; g.font = `700 64px ${DISPLAY}`; g.textAlign = 'left'; g.fillText('SUPER SHOT', 136, 92);
}
function disegnaTabellone(cv, d){
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  g.fillStyle = C.inch; g.fillRect(0, 0, W, H);
  g.fillStyle = C.tab; g.fillRect(16, 16, W - 32, H - 32);
  g.textBaseline = 'middle'; g.textAlign = 'left';
  if (d.m === 'punti' || d.m === 'fine'){
    [0, 1].forEach(i => {
      const y = i ? 262 : 104;
      if (i) { g.fillStyle = '#2A3242'; g.fillRect(16, 180, W - 32, 4); }
      const evid = d.m === 'punti' ? d.srv === i : (d.vinta ? i === 0 : i === 1);
      if (evid){ g.fillStyle = C.lime; g.beginPath(); g.arc(62, y, 16, 0, Math.PI*2); g.fill(); }
      g.fillStyle = '#FFFFFF'; scrivi(g, String(d.nomi?.[i] || ''), 96, y + 6, 88, d.m === 'punti' ? 300 : 390);
      if (d.m === 'punti'){
        g.fillStyle = '#2A3242'; g.fillRect(414, y - 58, 92, 116);
        g.fillStyle = '#FFFFFF'; g.font = `700 92px ${DISPLAY}`; g.textAlign = 'center'; g.fillText(String(d.game?.[i] ?? 0), 460, y + 8);
        g.fillStyle = C.lime; g.font = `700 104px ${DISPLAY}`; g.fillText(String(d.punti?.[i] ?? '0'), 568, y + 8); g.textAlign = 'left';
      } else {
        g.fillStyle = evid ? C.lime : '#FFFFFF'; g.font = `700 112px ${DISPLAY}`; g.textAlign = 'center'; g.fillText(String(d.game?.[i] ?? 0), 548, y + 8); g.textAlign = 'left';
      }
    });
    return;
  }
  testata(g);
  g.fillStyle = '#AEB8C8'; g.font = `700 40px ${TESTO}`;
  if (d.m === 'codice'){
    g.fillText('CODICE', 48, 196);
    g.fillStyle = C.lime; g.font = `700 156px ${DISPLAY}`; g.fillText(d.codice, 44, 298);
  } else if (d.m === 'classifica'){
    g.fillText(d.t === 'settimana' ? 'CLASSIFICHE · SETTIMANA' : 'CLASSIFICHE · OGGI', 48, 196);
    g.fillStyle = '#FFFFFF'; scrivi(g, `1 ${d.nome}`, 48, 300, 104, 380);
    g.fillStyle = C.lime; g.font = `700 104px ${DISPLAY}`; g.textAlign = 'right'; g.fillText(String(d.kmh), W - 48, 300); g.textAlign = 'left';
  } else if (d.m === 'allena'){
    g.fillText('ALLENAMENTO', 48, 196);
    g.fillStyle = C.lime; scrivi(g, String(d.nome).toUpperCase(), 44, 298, 120, W - 92);
  } else if (d.m === 'lezione'){
    g.fillText('ALLENAMENTO', 48, 196);
    g.fillStyle = '#FFFFFF'; scrivi(g, String(d.nome).toUpperCase(), 48, 294, 92, 360);
    g.fillStyle = C.lime; g.font = `700 92px ${DISPLAY}`; g.textAlign = 'right'; g.fillText(`${d.fatti ?? 0} di ${d.ob ?? 0}`, W - 48, 294); g.textAlign = 'left';
  } else {
    g.fillText('RECORD DI OGGI', 48, 196);
    g.fillStyle = C.lime; g.font = `700 150px ${DISPLAY}`; g.fillText('121', 48, 300); const w = g.measureText('121').width;
    g.fillStyle = '#FFFFFF'; g.font = `700 64px ${DISPLAY}`; g.fillText('km/h', 48 + w + 18, 318);
  }
}
export function tabellone(forza = false){
  if (!tab.cv) return;
  const d = contenuto(), chiave = JSON.stringify(d);
  if (!forza && chiave === tab.chiave) return;
  tab.chiave = chiave; disegnaTabellone(tab.cv, d); if (tab.tex) tab.tex.needsUpdate = true;
}

// ---------- luci (come la direzione approvata) ----------
export function luci(THREE, g){
  g.add(new THREE.HemisphereLight('#E3F1FF', '#7FA889', 1.15));
  const k = new THREE.DirectionalLight('#FFF4E0', 2.5);
  k.position.set(-11, 16, 12); k.target.position.set(0, 0, 3); g.add(k, k.target);
  k.castShadow = true; k.shadow.mapSize.set(1024, 1024);
  const s = k.shadow.camera; s.left = -17; s.right = 17; s.top = 17; s.bottom = -17; s.near = 1; s.far = 70; s.updateProjectionMatrix();
  k.shadow.bias = -0.0004; k.shadow.normalBias = 0.03;
}

// ---------- trame ----------
const SETTORI = [C.blu, '#EDF0F4', C.blu, C.rosso, C.blu, '#EDF0F4', C.blu, C.giallo];
function texSettori(THREE){
  const c = document.createElement('canvas'); c.width = 512; c.height = 32; const g = c.getContext('2d'), w = 512/SETTORI.length;
  SETTORI.forEach((col, i) => { g.fillStyle = col; g.fillRect(i*w, 0, w, 32); g.fillStyle = 'rgba(16,19,26,0.16)'; g.fillRect(i*w, 0, w, 5); g.fillRect(i*w, 0, 2, 32); });
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function texTelone(THREE){
  const c = document.createElement('canvas'); c.width = 256; c.height = 32; const g = c.getContext('2d');
  g.fillStyle = '#183E8E'; g.fillRect(0, 0, 256, 32); g.fillStyle = '#FFFFFF'; g.fillRect(0, 22, 256, 3);
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- stadio ----------
export function extra(THREE, ctx){
  const { scene: g, camera, renderer, LUNGO, LARGO } = ctx;
  renderer.shadowMap.enabled = true;
  const ris = [];
  const tieni = x => (ris.push(x), x);
  const mat = (c, o = {}) => tieni(new THREE.MeshLambertMaterial({ color: c, ...o }));
  const box = tieni(new THREE.BoxGeometry(1, 1, 1));
  const blocco = (m, x, y, z, sx, sy, sz, ombra = false, padre = g) => { const o = new THREE.Mesh(box, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = ombra; o.receiveShadow = ombra; padre.add(o); return o; };

  const xb = LARGO/2 + 6.2, zb = LUNGO/2 + 7.6;   // barriere oltre il fuori campo
  const pav = new THREE.Mesh(tieni(new THREE.PlaneGeometry(160, 160)), mat('#D7DCE2')); pav.rotation.x = -Math.PI/2; pav.position.y = -0.02; g.add(pav);
  const tt = tieni(texTelone(THREE));
  const telone = (w, x, z, ry) => { const t = tieni(tt.clone()); t.repeat.set(w/8, 1); t.needsUpdate = true; const b = blocco(mat('#FFFFFF', { map: t }), x, 0.6, z, w, 1.2, 0.3); b.rotation.y = ry; };
  telone(2*xb + 0.3, 0, -zb, 0); telone(2*zb, -xb, 0, Math.PI/2); telone(2*zb, xb, 0, -Math.PI/2);

  // tribune a gradoni: un solo materiale con la trama dei settori
  const ts = tieni(texSettori(THREE)), mCem = mat(C.cemento);
  ts.repeat.set((2*zb - 2)/24, 1);
  const mGradone = mat('#FFFFFF', { map: ts });
  // tutti i gradoni (16) in una sola chiamata di disegno
  const tribune = new THREE.InstancedMesh(box, mGradone, 16), d3 = new THREE.Object3D(); let k = 0;
  const gradoni = (lato, n, lung) => {
    for (let i = 0; i < n; i++){
      const h = 1.3 + 0.62*(i + 1); d3.rotation.set(0, 0, 0); d3.scale.set(lung, h, 1.15);
      if (lato === 'fondo') d3.position.set(0, h/2, -zb - 0.8 - 1.15*i);
      else { const s = lato === 'sx' ? -1 : 1; d3.rotation.y = -s*Math.PI/2; d3.position.set(s*(xb + 0.8 + 1.15*i), h/2, -1); }
      d3.updateMatrix(); tribune.setMatrixAt(k++, d3.matrix);
    }
  };
  gradoni('fondo', 6, 2*zb - 2); gradoni('sx', 5, 2*zb - 2); gradoni('dx', 5, 2*zb - 2);
  tribune.instanceMatrix.needsUpdate = true; tribune.computeBoundingSphere(); g.add(tribune);
  const hF = 1.3 + 0.62*6, zF = -zb - 0.8 - 1.15*5.5;
  blocco(mCem, 0, hF + 0.35, zF - 0.4, 2*xb + 14, 0.7, 1.2);

  // tabellone sopra la tribuna di fondo: il contenuto cambia con la schermata
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360;
  const tb = tieni(new THREE.CanvasTexture(cv)); tb.colorSpace = THREE.SRGBColorSpace; tb.anisotropy = 4;
  tab.cv = cv; tab.tex = tb; tab.chiave = ''; tabellone(true);
  const ridisegna = () => tabellone(true);
  document.fonts.addEventListener('loadingdone', ridisegna); document.fonts.ready.then(ridisegna);
  Promise.all([document.fonts.load(`700 100px ${DISPLAY}`), document.fonts.load(`700 40px ${TESTO}`)]).then(ridisegna).catch(() => {});
  const mInch = mat(C.inch);
  blocco(mInch, 0, hF + 4.0, zF - 0.6, 11.2, 6.6, 0.5);
  const schermo = new THREE.Mesh(tieni(new THREE.PlaneGeometry(10.4, 5.85)), tieni(new THREE.MeshBasicMaterial({ map: tb })));
  schermo.position.set(0, hF + 4.0, zF - 0.33); g.add(schermo);
  blocco(mInch, -3, hF + 0.9, zF - 0.6, 0.35, 1.8, 0.35); blocco(mInch, 3, hF + 0.9, zF - 0.6, 0.35, 1.8, 0.35);

  // bandiere sul parapetto
  const asta = tieni(new THREE.CylinderGeometry(0.04, 0.04, 3, 5)), drappo = tieni(new THREE.PlaneGeometry(1.5, 0.95));
  const bandiere = [];
  [C.rosso, C.giallo, C.blu, C.bianco, C.rosso, C.giallo].forEach((col, i) => {
    const x = (i < 3 ? -1 : 1)*(8 + (i % 3)*4.6), y = hF + 0.7;
    const a = new THREE.Mesh(asta, mCem); a.position.set(x, y + 1.5, zF - 0.4); g.add(a);
    const p = new THREE.Group(); p.position.set(x, y + 2.5, zF - 0.4); g.add(p);
    const d = new THREE.Mesh(drappo, mat(col, { side: THREE.DoubleSide })); d.position.x = 0.75; p.add(d); bandiere.push(p);
  });

  // panchina del giocatore accanto al suo posto (Spogliatoio): seduta, schienale, gambe, borsa, asciugamano
  const panca = new THREE.Group(); panca.position.set(-6.4, 0, 9.6); panca.rotation.y = -Math.PI/2; g.add(panca);
  const mPanca = mat('#F4F6F9'), mGambe = mat(C.tab2);
  blocco(mPanca, 0, 0.46, 0, 2.0, 0.08, 0.46, true, panca);
  blocco(mPanca, 0, 0.82, 0.22, 2.0, 0.42, 0.06, true, panca);
  blocco(mGambe, -0.85, 0.22, 0, 0.08, 0.44, 0.42, true, panca); blocco(mGambe, 0.85, 0.22, 0, 0.08, 0.44, 0.42, true, panca);
  blocco(mat(C.rosso), 0.42, 0.67, -0.02, 0.78, 0.34, 0.34, true, panca);
  blocco(mat('#FFFFFF'), -0.5, 0.52, -0.04, 0.52, 0.04, 0.4, false, panca);
  // cesto delle palline
  const cesto = new THREE.Mesh(tieni(new THREE.CylinderGeometry(0.3, 0.26, 0.56, 8, 1, true)), mat(C.tab2, { side: THREE.DoubleSide }));
  cesto.position.set(-6.3, 0.28, 11.3); cesto.castShadow = true; g.add(cesto);
  const palline = new THREE.Mesh(tieni(new THREE.CircleGeometry(0.29, 8)), mat(C.lime)); palline.rotation.x = -Math.PI/2; palline.position.set(-6.3, 0.5, 11.3); g.add(palline);

  // seggiolone dell'arbitro alla rete
  const seg = new THREE.Group(); seg.position.set(-LARGO/2 - 1.15, 0, 0); seg.rotation.y = Math.PI/2; g.add(seg);
  const mSeg = mat('#1E5E3A');
  blocco(mSeg, -0.34, 0.95, 0, 0.07, 1.9, 0.7, true, seg); blocco(mSeg, 0.34, 0.95, 0, 0.07, 1.9, 0.7, true, seg);
  blocco(mSeg, 0, 1.92, 0, 0.75, 0.1, 0.66, true, seg); blocco(mSeg, 0, 2.3, -0.3, 0.75, 0.7, 0.06, true, seg);
  blocco(mSeg, 0, 0.9, 0.32, 0.62, 0.06, 0.24, false, seg);

  // lanciapalle in fondo al campo (allenamento e lezioni)
  const lancia = new THREE.Group(); lancia.position.set(0, 0, -LUNGO/2 - 1.1); lancia.scale.setScalar(1.5); g.add(lancia);
  blocco(mat(C.blu), 0, 0.42, 0, 0.72, 0.6, 0.86, true, lancia);
  blocco(mat(C.inch), 0, 0.86, 0, 0.62, 0.28, 0.62, true, lancia);
  blocco(mat(C.lime), 0, 1.01, 0, 0.56, 0.03, 0.56, false, lancia);
  const tubo = new THREE.Mesh(tieni(new THREE.CylinderGeometry(0.09, 0.09, 0.62, 8, 1, true)), mInch);
  tubo.rotation.x = Math.PI/2 - 0.35; tubo.position.set(0, 0.62, 0.55); tubo.castShadow = true; lancia.add(tubo);
  lancia.visible = false;

  // bersagli dei minigiochi sulla metà campo lontana
  const bersagli = new THREE.Group(); g.add(bersagli);
  const gDisco = tieni(new THREE.CircleGeometry(1.0, 20)), gAnello = tieni(new THREE.RingGeometry(0.5, 0.76, 20)), gCentro = tieni(new THREE.CircleGeometry(0.24, 12));
  const mB = mat('#FFFFFF'), mR = mat(C.rosso), mL = mat(C.lime);
  [[-2.4, -9.2], [2.6, -4.4], [-0.6, -5.8]].forEach(([x, z], i) => {
    const s = i === 1 ? 0.8 : 1;
    [[gDisco, mB, 0.012], [gAnello, mR, 0.016], [gCentro, mL, 0.02]].forEach(([geo, m, y]) => {
      const o = new THREE.Mesh(geo, m); o.rotation.x = -Math.PI/2; o.position.set(x, y, z); o.scale.setScalar(s); o.receiveShadow = true; bersagli.add(o);
    });
  });
  bersagli.visible = false;

  const tv = document.querySelector('#tv'), Y = new THREE.Vector3(0, 1, 0);
  let grafica = '';
  return {
    update(dt, t){
      for (const [i, p] of bandiere.entries()) p.rotation.y = Math.sin(t*1.3 + i)*0.25;
      const n = ST.nome, S = ST.S || {};
      const ant = n === 'menu' ? ST.posa : '';   // nel menu la voce a fuoco mostra già gli oggetti della sua schermata
      lancia.visible = n === 'allenamento' || ant === 'Allenamento' || (n === 'partita' && S.partita?.modo === 'lezione') || (n === 'fine' && S.ultima?.modo === 'lezione');
      bersagli.visible = (n === 'minigiochi' || ant === 'Minigiochi') && !ST.miniPropri;   // la versione unica mette i suoi
      // Opzioni › Grafica: Bassa toglie le ombre (circa un terzo del lavoro della scena), Media e Alta le tengono
      const gr = S.opzioni?.grafica || 'Media';
      if (gr !== grafica){
        grafica = gr; const ombre = gr !== 'Bassa';
        if (renderer.shadowMap.enabled !== ombre){ renderer.shadowMap.enabled = ombre; g.parent?.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); }); }
      }
      const rid = !!tv?.classList.contains('ridotto');
      const v = passo(rid);
      if (Math.abs(v.ox) > 0.5 || Math.abs(v.oy) > 0.5) camera.setViewOffset(1920, 1080, v.ox, v.oy, 1920, 1080);
      else if (camera.view?.enabled) camera.clearViewOffset();
      if (rid || v.amp < 0.0005) return;
      // la camera gira piano intorno al punto guardato (pochi gradi), come nel menu approvato
      const theta = Math.sin(t*0.09)*v.amp;
      const dx = camera.position.x - v.px, dz = camera.position.z - v.pz, c = Math.cos(theta), s = Math.sin(theta);
      camera.position.x = v.px + dx*c - dz*s; camera.position.z = v.pz + dx*s + dz*c;
      camera.rotateOnWorldAxis(Y, theta);
    },
    dispose(){ document.fonts.removeEventListener('loadingdone', ridisegna); camera.clearViewOffset(); tab.cv = tab.tex = null; ris.forEach(r => r.dispose()); },
  };
}

// ---------- configurazione e inquadrature per schermata (p0 = il tuo personaggio, p1 = l'avversario) ----------
const qui = (stato, ry = 0.2) => ({ x: H.x, z: H.z, ry, stato });
const vista = n => ({ camera: VISTE[n].camera, durata: VISTE[n].durata });
const P1_RISCALDA = { x: 1.8, z: -8.4, ry: -0.05, stato: 'pronto' };
export const base = {
  sfondo: null, ambiente: 'campo', luci, ombre: true, esposizione: 1.0, materiale: 'vero',
  campo: { superficie: C.campo, fuori: C.fuori, linee: '#FFFFFF', rete: '#151A24', pali: '#2A3242', nastro: '#FFFFFF', margine: 12 },
  nebbia: { colore: '#DDEEFF', vicino: 70, lontano: 190 },
  extra, camera: CAM.avvio, parallasse: 0.12, racchetta: C.inch, palla: C.lime,
};
export const schermate = {
  avvio: { ...vista('avvio'), p0: qui('palleggio'), p1: P1_RISCALDA },
  collega: { ...vista('collega'), p0: qui('palleggio') },
  menu: { ...vista('menu'), p0: qui('palleggio'), p1: P1_RISCALDA },
  personaggio: { ...vista('personaggio'), p0: qui('eroe', 0.55) },
  pronti: { ...vista('pronti'), p0: { x: 0, z: 11, ry: Math.PI - 0.7, stato: 'pronto' }, p1: { x: 0, z: -11, ry: 0.15, stato: 'pronto' } },
  indue: { ...vista('indue'), p0: { x: -2.6, z: 12.6, ry: 0.15, stato: 'saluto' }, p1: { x: 2.6, z: -8.4, ry: -0.1, stato: 'saluto' } },
  sfida: { ...vista('sfida'), p0: qui('palleggio') },
  allenamento: { ...vista('allenamento'), p0: qui('pronto', Math.PI + 0.15) },
  minigiochi: { ...vista('minigiochi'), p0: qui('pronto', Math.PI) },
  spogliatoio: { ...vista('spogliatoio'), p0: qui('eroe', 0.75) },
  classifiche: { ...vista('classifiche'), p0: qui('palleggio') },
  opzioni: { ...vista('opzioni'), p0: qui('palleggio') },
  get partita(){
    const lez = ST.S?.partita?.modo === 'lezione';
    return { ...vista('partita'), p0: { x: 0, z: 11, ry: Math.PI, stato: 'pronto' }, p1: { x: 0, z: -11, ry: 0, stato: 'pronto', vis: !lez } };
  },
  get fine(){
    const u = ST.S?.ultima || {}, lez = u.modo === 'lezione', v = !!u.vinta;
    return { ...vista('fine'), p0: { x: -0.5, z: 11.6, ry: 0.15, stato: v ? 'esulta' : 'idle' }, p1: { x: 0.8, z: -10.8, ry: 0, stato: v ? 'idle' : 'esulta', vis: !lez } };
  },
};
