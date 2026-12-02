// Versione unica · stadio di J più il campo dei minigiochi che cambia dal vivo (richiesta dell'utente del 02/12: «far
// vedere come cambia dinamicamente il campo»). Ogni minigioco ha la sua disposizione sulla metà campo lontana; quando la
// scelta cambia, la vecchia scende e la nuova sale con un piccolo rimbalzo (niente animazione con «Riduci movimento»).
// Sostituisce i tre bersagli fissi di J (ST.miniPropri). Pochi oggetti leggeri: dischi, rettangoli, coni, un pannello.
import { ST, extra as extraJ } from '../j/stadio.js';
import { C, DISPLAY } from '../j/comuni.js';

export function extra(THREE, ctx){
  const base = extraJ(THREE, ctx);
  ST.miniPropri = true;
  const { scene: g, LUNGO, LARGO } = ctx;
  const ris = [], tieni = x => (ris.push(x), x);
  const mat = c => tieni(new THREE.MeshLambertMaterial({ color: c }));
  const mB = mat('#FFFFFF'), mR = mat(C.rosso), mL = mat(C.lime), mI = mat(C.inch), mG = mat(C.giallo), mA = mat(C.aura), mBlu = mat(C.blu);
  const disco = tieni(new THREE.CircleGeometry(1, 28)), anello = tieni(new THREE.RingGeometry(0.62, 0.8, 28)), piano = tieni(new THREE.PlaneGeometry(1, 1));
  const cono = tieni(new THREE.ConeGeometry(0.22, 0.5, 10)), cubo = tieni(new THREE.BoxGeometry(1, 1, 1));
  const aTerra = (geo, m, x, z, s = 1, y = 0.02, padre) => { const o = new THREE.Mesh(geo, m); o.rotation.x = -Math.PI/2; o.position.set(x, y, z); o.scale.setScalar(s); o.receiveShadow = true; padre.add(o); return o; };
  const zf = -LUNGO/2, xs = LARGO/2 - 1.37;   // fondo lontano; metà larghezza del singolare (il doppio ha i corridoi da 1,37)

  // ---- un gruppo per minigioco ----
  const G = {};
  const gruppo = id => { const p = new THREE.Group(); p.visible = false; p.scale.setScalar(0.001); g.add(p); G[id] = p; return p; };

  // Target Rush: tanti bersagli sparsi, di misure diverse (un minuto per abbatterne il più possibile)
  { const p = gruppo('rush'); const posti = [[-3.2, -9.6, 0.9], [2.9, -10.2, 0.75], [0, -8, 1.05], [-1.9, -5, 0.8], [2.2, -4.3, 0.95], [-3.6, -2.4, 0.7], [3.4, -7, 0.65], [0.9, -2.6, 0.7]];
    posti.forEach(([x, z, s], i) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.userData.fase = i*0.7; p.add(b);
      aTerra(disco, mB, 0, 0, s, 0.02, b); aTerra(anello, mR, 0, 0, s, 0.026, b); aTerra(disco, mL, 0, 0, s*0.28, 0.03, b); }); }

  // Precision: dieci zone numerate (due file da cinque); più ci si avvicina al centro di ciascuna, più punti
  { const p = gruppo('precision'); const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1024;
    const k = cv.getContext('2d');
    for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++){
      const x = c*204.8, y = r*512, n = r*5 + c + 1;
      k.fillStyle = (r + c) % 2 ? 'rgba(255,255,255,0.20)' : 'rgba(200,240,49,0.30)'; k.fillRect(x + 6, y + 6, 192, 500);
      k.strokeStyle = '#FFFFFF'; k.lineWidth = 8; k.strokeRect(x + 6, y + 6, 192, 500);
      k.fillStyle = C.lime; k.beginPath(); k.arc(x + 102, y + 256, 36, 0, Math.PI*2); k.fill();
      k.fillStyle = '#FFFFFF'; k.font = `700 120px ${DISPLAY}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(String(n), x + 102, y + 120);
    }
    const t = tieni(new THREE.CanvasTexture(cv)); t.colorSpace = THREE.SRGBColorSpace;
    const m = tieni(new THREE.MeshLambertMaterial({ map: t, transparent: true }));
    const o = aTerra(piano, m, 0, zf/2 - 0.2, 1, 0.025, p); o.scale.set(2*xs, LUNGO/2 - 1.2, 1);
    document.fonts?.ready?.then(() => { k.clearRect(0, 0, 1024, 1024); for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++){ const x = c*204.8, y = r*512, n = r*5 + c + 1; k.fillStyle = (r + c) % 2 ? 'rgba(255,255,255,0.20)' : 'rgba(200,240,49,0.30)'; k.fillRect(x + 6, y + 6, 192, 500); k.strokeStyle = '#FFFFFF'; k.lineWidth = 8; k.strokeRect(x + 6, y + 6, 192, 500); k.fillStyle = C.lime; k.beginPath(); k.arc(x + 102, y + 256, 36, 0, Math.PI*2); k.fill(); k.fillStyle = '#FFFFFF'; k.font = `700 120px ${DISPLAY}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(String(n), x + 102, y + 120); } t.needsUpdate = true; }); }

  // Combo Challenge: tre corsie colorate con i coni, una per colpo della sequenza (sinistra, centro, destra)
  { const p = gruppo('combo'); [[-2.9, mBlu], [0, mG], [2.9, mA]].forEach(([x, m], i) => {
      const s = aTerra(piano, m, x, zf/2, 1, 0.024, p); s.scale.set(2.2, LUNGO/2 - 1.6, 1);
      for (let j = 0; j < 3; j++){ const c = new THREE.Mesh(cono, mB); c.position.set(x, 0.25, -2.4 - j*3.2); c.castShadow = true; p.add(c); }
      const n = new THREE.Mesh(cubo, mI); n.position.set(x, 0.5, zf + 0.9); n.scale.set(0.9, 1, 0.15); n.userData.fase = i; p.add(n); }); }

  // Survival: il lanciapalle in fondo e tre vite (cuori a blocchi) sopra la riga di fondo
  { const p = gruppo('survival'); const l = new THREE.Group(); l.position.set(0, 0, zf + 1.0); l.scale.setScalar(1.7); p.add(l);
    const blocco = (m, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(cubo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; l.add(o); };
    blocco(mR, 0, 0.42, 0, 0.72, 0.6, 0.86); blocco(mI, 0, 0.86, 0, 0.62, 0.28, 0.62); blocco(mL, 0, 1.01, 0, 0.56, 0.03, 0.56);
    [-2.4, 0, 2.4].forEach((x, i) => { const v = new THREE.Group(); v.position.set(x, 2.2, -6.2); v.scale.setScalar(1.7); v.userData.fase = i*0.9; p.add(v);
      [[-0.2, 0.14], [0.2, 0.14], [0, -0.1]].forEach(([dx, dy], j) => { const o = new THREE.Mesh(cubo, mR); o.position.set(dx, dy, 0); o.scale.set(j < 2 ? 0.34 : 0.44, j < 2 ? 0.3 : 0.4, 0.18); if (j === 2) o.rotation.z = Math.PI/4; v.add(o); }); });
    // corsia del pericolo: strisce che si stringono verso il fondo
    for (let j = 0; j < 4; j++){ const s = aTerra(piano, mR, 0, -2 - j*2.6, 1, 0.024, p); s.scale.set(2*xs - j*1.4, 0.35, 1); } }

  // Radar del servizio: il quadrato di battuta acceso e un pannello dei km/h accanto alla rete
  { const p = gruppo('radar'); const b = aTerra(piano, mL, xs/2, -6.4/2, 1, 0.024, p); b.scale.set(xs, 6.4, 1);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const k = cv.getContext('2d');
    const scrivi = () => { k.fillStyle = C.inch; k.fillRect(0, 0, 512, 256); k.fillStyle = '#AEB8C8'; k.font = `700 40px ${DISPLAY}`; k.textAlign = 'left'; k.textBaseline = 'middle'; k.fillText('RADAR', 32, 50); k.fillStyle = C.lime; k.font = `700 150px ${DISPLAY}`; k.fillText('121', 32, 160); k.fillStyle = '#FFFFFF'; k.font = `700 56px ${DISPLAY}`; k.fillText('km/h', 300, 184); };
    scrivi(); document.fonts?.ready?.then(() => { scrivi(); t.needsUpdate = true; });
    const t = tieni(new THREE.CanvasTexture(cv)); t.colorSpace = THREE.SRGBColorSpace;
    // il numero del radar dipinto a terra nel fondo campo, leggibile dalla camera dall'alto
    const pan = aTerra(piano, tieni(new THREE.MeshBasicMaterial({ map: t })), 0, -9.7, 1, 0.03, p); pan.scale.set(6.4, 3.2, 1); }

  // ---- animazione: la disposizione del minigioco scelto sale, le altre scendono ----
  const tv = document.querySelector('#tv');
  const scala = {}; Object.keys(G).forEach(id => { scala[id] = 0; });
  return {
    update(dt, t){
      base.update(dt, t);
      const n = ST.nome, S = ST.S || {};
      const vedi = n === 'minigiochi' || (n === 'menu' && ST.posa === 'Minigiochi');
      const rid = !!tv?.classList.contains('ridotto');
      for (const [id, p] of Object.entries(G)){
        const vuoi = vedi && (S.minigioco || 'rush') === id ? 1 : 0;
        scala[id] = rid ? vuoi : scala[id] + (vuoi - scala[id])*Math.min(1, dt*9);
        const s = scala[id]; p.visible = s > 0.01;
        if (!p.visible) continue;
        const e = vuoi ? s + Math.sin(s*Math.PI)*0.12 : s;   // piccolo rimbalzo in salita
        p.scale.set(Math.max(0.001, e), Math.max(0.001, e), Math.max(0.001, e));
        if (!rid) for (const c of p.children) if (c.userData.fase !== undefined){
          if (id === 'rush') c.position.y = 0.02 + Math.max(0, Math.sin(t*2.2 + c.userData.fase))*0.05, c.rotation.y = 0;
          else c.position.y = (id === 'survival' ? 2.2 : 0.5) + Math.sin(t*2 + c.userData.fase)*0.12;
        }
      }
    },
    dispose(){ ST.miniPropri = false; base.dispose(); ris.forEach(r => r.dispose()); },
  };
}
