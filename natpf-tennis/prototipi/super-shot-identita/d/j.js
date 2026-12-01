// J · Stadio · il menu sta dentro uno stadio luminoso in una giornata di torneo. Scena intera con tribune a blocchi di colore,
// il menu è una striscia da console in basso; a ogni voce la camera cambia inquadratura. Riferimenti: g01, A01, A08, g43.
import { icona } from '../icone.js';

const C = { cielo: '#9FD3FF', cielo2: '#E8F5FF', campo: '#2B6CD4', fuori: '#2F9E5B', rosso: '#E5484D', giallo: '#F5C518', bianco: '#FFFFFF', blu: '#1F4FB0',
  inch: '#10131A', lime: '#C8F031', grigio: '#E9EDF2', cemento: '#C9D0D9' };
const DISPLAY = "'Khand', 'Arial Narrow', sans-serif", TESTO = "'Figtree', 'Segoe UI', sans-serif";

const stella = (cx, cy, r, col) => {
  const p = []; for (let i = 0; i < 10; i++){ const a = -Math.PI/2 + i*Math.PI/5, k = i % 2 ? r*0.45 : r; p.push(`${(cx + Math.cos(a)*k).toFixed(1)},${(cy + Math.sin(a)*k).toFixed(1)}`); }
  return `<polygon points="${p.join(' ')}" fill="${col}"/>`;
};
const SEAM = (cx, cy, r, col, w) => `<path d="M${cx - r*0.78} ${cy - r*0.62} C${cx - r*0.2} ${cy - r*0.25} ${cx - r*0.2} ${cy + r*0.25} ${cx - r*0.78} ${cy + r*0.62} M${cx + r*0.78} ${cy - r*0.62} C${cx + r*0.2} ${cy - r*0.25} ${cx + r*0.2} ${cy + r*0.25} ${cx + r*0.78} ${cy + r*0.62}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;

// Logo: emblema rotondo da torneo (SUPER sull'arco in alto, SHOT su quello in basso, due stelle, pallina al centro);
// variante 'piccolo' = versione piatta in riga.
let nLoghi = 0;
function logo(v = 'menu'){
  if (v === 'piccolo') return `<svg class="j-logo-svg j-logo-piatto" viewBox="0 0 420 96" role="img" aria-label="Super Shot">
    <circle cx="48" cy="48" r="44" fill="${C.inch}"/><circle cx="48" cy="48" r="30" fill="${C.lime}"/>${SEAM(48, 48, 30, C.inch, 5)}
    <text x="112" y="74" fill="${C.inch}" font-family="${DISPLAY}" font-weight="700" font-size="76" letter-spacing="2">SUPER SHOT</text></svg>`;
  const mono = v === 'mono', id = `j-arco-${++nLoghi}`;
  const anello = C.inch, testo = mono ? C.bianco : C.bianco, disco = mono ? C.bianco : C.bianco, palla = mono ? C.inch : C.lime, cuc = mono ? C.bianco : C.inch, st = mono ? C.bianco : C.giallo;
  return `<svg class="j-logo-svg j-logo-${v}" viewBox="0 0 240 240" role="img" aria-label="Super Shot">
    <defs><path id="${id}-a" d="M33 120 A87 87 0 0 1 207 120"/><path id="${id}-b" d="M16 120 A104 104 0 0 0 224 120"/></defs>
    <circle cx="120" cy="120" r="118" fill="${anello}"/>
    <circle cx="120" cy="120" r="76" fill="${disco}"/>
    <circle cx="120" cy="120" r="80" fill="none" stroke="${disco}" stroke-width="2"/>
    <text fill="${testo}" font-family="${DISPLAY}" font-weight="700" font-size="40" letter-spacing="5"><textPath href="#${id}-a" startOffset="50%" text-anchor="middle">SUPER</textPath></text>
    <text fill="${testo}" font-family="${DISPLAY}" font-weight="700" font-size="40" letter-spacing="5"><textPath href="#${id}-b" startOffset="50%" text-anchor="middle">SHOT</textPath></text>
    ${stella(22, 120, 11, st)}${stella(218, 120, 11, st)}
    <circle cx="120" cy="120" r="54" fill="${palla}"/>${SEAM(120, 120, 54, cuc, 7)}
  </svg>`;
}

const ic = n => icona(n, 'linea', { tratto: 3, punte: 'round' });
// testo di contesto per la voce a fuoco: solo i dati ammessi
const INFO = { 'Sfida un amico': 'Hai un codice? Entra nella sfida', 'Minigiochi': 'Bersagli · Precisione · Combo',
  'Spogliatoio': 'Il tuo personaggio · TRECCINE', 'Classifiche': 'Record di oggi · 121 km/h' };

const tile = (nome, testo, cls, icon) => `<div class="j-tile ${cls}" data-t data-voce="${nome}"><span class="ic">${ic(icon)}</span><span class="txt">${testo}</span></div>`;
function menu(){
  return `<div class="j-ui">
    <div class="j-logo">${logo('menu')}</div>
    <div class="j-alto">
      <span class="j-stato"><span class="pt"></span>Telefono collegato</span>
      <div class="j-opz" data-t data-voce="Opzioni">${ic('opzioni')}<span>OPZIONI</span></div>
    </div>
    <div class="j-info via" aria-live="polite"><span class="v"></span><span class="d"></span></div>
    <div class="j-striscia">
      <nav class="j-fila">
        <div class="j-tile j-gioca" data-t data-primo data-voce="Gioca"><span class="ic">${icona('gioca', 'pieno')}</span><span class="txt">GIOCA</span><span class="sub">Contro il computer</span></div>
        ${tile('In due qui', 'IN DUE<br>QUI', 'grande', 'indue')}
        ${tile('Sfida un amico', 'SFIDA UN<br>AMICO', 'grande', 'sfida')}
        <div class="j-quattro">
          ${tile('Allenamento', 'ALLENAMENTO', 'pic', 'allenamento')}
          ${tile('Minigiochi', 'MINIGIOCHI', 'pic', 'minigiochi')}
          ${tile('Spogliatoio', 'SPOGLIATOIO', 'pic', 'spogliatoio')}
          ${tile('Classifiche', 'CLASSIFICHE', 'pic', 'classifiche')}
        </div>
      </nav>
    </div>
  </div>`;
}

const css = `
.dir-j{--cielo:${C.cielo};--campo:${C.campo};--fuori:${C.fuori};--rosso:${C.rosso};--giallo:${C.giallo};--inch:${C.inch};--lime:${C.lime};--grigio:${C.grigio};--d:${DISPLAY};--t:${TESTO}}
#tv.dir-j{background:${C.cielo}}
.dir-j .j-cielo{position:absolute;inset:0;background:linear-gradient(180deg,#86C4F7 0%,${C.cielo} 30%,${C.cielo2} 62%)}
.dir-j .j-ui{position:absolute;inset:0;font-family:var(--t);color:var(--inch)}
.dir-j .j-logo{position:absolute;left:96px;top:50px;width:208px;animation:j-svela .5s .2s both}
.dir-j .j-logo-svg{display:block;width:100%;height:auto}

.dir-j .j-alto{position:absolute;right:96px;top:62px;display:flex;align-items:center;gap:18px;animation:j-svela .45s .3s both}
.dir-j .j-stato{display:flex;align-items:center;gap:12px;height:84px;padding:0 22px;background:rgba(255,255,255,.94);border-radius:6px;font:700 25px/1 var(--t);text-transform:uppercase;letter-spacing:.06em}
.dir-j .j-stato .pt{width:16px;height:16px;border-radius:50%;background:#2DBE60;box-shadow:0 0 0 4px #D5F3DF}
.dir-j .j-opz{display:flex;align-items:center;gap:14px;height:84px;padding:0 26px 0 20px;background:#fff;border-radius:6px;font:700 42px/1 var(--d);letter-spacing:.03em;
  transition:transform .15s ease-out,background .15s,color .15s,box-shadow .15s}
.dir-j .j-opz svg{width:42px;height:42px;--icona-fondo:#fff}
.dir-j .j-opz.fuoco{background:var(--inch);color:#fff;transform:translateY(-8px);box-shadow:0 8px 0 var(--lime)}
.dir-j .j-opz.fuoco svg{--icona-fondo:var(--inch)}

.dir-j .j-striscia{position:absolute;left:0;right:0;bottom:0;height:284px;background:#fff;animation:j-sale .55s cubic-bezier(.2,.8,.2,1) both}
.dir-j .j-fila{position:absolute;left:96px;right:96px;bottom:54px;display:flex;align-items:flex-end;gap:12px}
.dir-j .j-tile{position:relative;display:flex;flex-direction:column;justify-content:space-between;background:var(--grigio);color:var(--inch);border-radius:6px;
  padding:18px 20px 16px;transition:transform .15s ease-out,background .15s,color .15s,box-shadow .15s}
.dir-j .j-tile .ic svg{width:56px;height:56px;--icona-fondo:var(--grigio)}
.dir-j .j-tile .txt{font:700 56px/.86 var(--d);letter-spacing:.01em;padding-top:6px}
.dir-j .j-tile.grande{width:300px;height:200px}
.dir-j .j-tile.fuoco{background:var(--inch);color:#fff;transform:translateY(-14px);box-shadow:0 14px 0 var(--lime)}
.dir-j .j-tile.fuoco .ic{color:var(--lime)}
.dir-j .j-tile.fuoco .ic svg{--icona-fondo:var(--inch)}
.dir-j .j-gioca{width:420px;height:286px;background:var(--lime);padding:22px 28px 24px}
.dir-j .j-gioca .ic svg{width:70px;height:70px}
.dir-j .j-gioca .txt{font-size:138px;line-height:.78;padding-top:14px}
.dir-j .j-gioca .sub{font:800 26px/1 var(--t);text-transform:uppercase;letter-spacing:.07em;margin-top:6px}
.dir-j .j-gioca.fuoco{background:var(--lime);color:var(--inch);box-shadow:0 14px 0 var(--inch)}
.dir-j .j-gioca.fuoco .ic{color:var(--inch)}
.dir-j .j-quattro{display:grid;grid-template-columns:330px 330px;gap:12px}
.dir-j .j-tile.pic{height:94px;flex-direction:row;align-items:center;justify-content:flex-start;gap:14px;padding:0 18px}
.dir-j .j-tile.pic .ic svg{width:42px;height:42px}
.dir-j .j-tile.pic .txt{font-size:46px;line-height:1;padding-top:6px}
.dir-j .j-tile.pic.fuoco{transform:translateY(-6px);box-shadow:0 6px 0 var(--lime)}

.dir-j .j-info{position:absolute;left:540px;bottom:298px;display:flex;align-items:center;gap:16px;background:var(--inch);color:#fff;border-radius:6px;padding:0 24px;height:64px;
  transition:clip-path .2s;clip-path:inset(0 0 0 0)}
.dir-j .j-info .v{font:700 36px/1 var(--d);text-transform:uppercase;letter-spacing:.03em;color:var(--lime);padding-top:4px}
.dir-j .j-info .d{font:600 27px/1 var(--t)}
.dir-j .j-info.via{clip-path:inset(0 100% 0 0)}

@keyframes j-sale{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(-120px 0 0 0)}}
@keyframes j-svela{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(-20px -20px -20px -20px)}}
#tv.dir-j.ridotto *{animation:none!important;transition:none!important}
.dir-j .j-cur{width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:#fff;border:6px solid var(--inch);display:grid;place-items:center;box-shadow:3px 4px 0 rgba(16,19,26,.3)}
.dir-j .j-cur::after{content:"";width:14px;height:14px;border-radius:50%;background:var(--lime)}

/* scheda */
.dir-j .campione{zoom:.42;padding:24px 10px}
.dir-j .campione *{animation:none!important}
.dir-j .tipo-d{font:700 124px/.85 var(--d)}
.dir-j .tipo-t{font:500 26px/1.35 var(--t)}
.dir-j .tipo-e{font:700 18px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;opacity:.7}
.dir-j .ico-scheda{display:grid;place-items:center;width:72px;height:72px;background:#fff;color:var(--inch);border-radius:6px}
.dir-j .ico-scheda svg{width:44px;height:44px;--icona-fondo:#fff}
`;

// ---------- scena: stadio di giorno, tribune a gradoni con settori colorati, teloni, torri di luce, bandiere, tabellone ----------
const SETTORI = [C.blu, C.bianco, C.blu, C.rosso, C.blu, C.bianco, C.blu, C.giallo];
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
function disegnaTabellone(canvas){
  const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  g.fillStyle = C.inch; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1C2230'; g.fillRect(16, 16, W - 32, H - 32);
  g.fillStyle = C.lime; g.beginPath(); g.arc(84, 92, 40, 0, Math.PI*2); g.fill();
  g.fillStyle = '#FFFFFF'; g.font = `700 66px ${DISPLAY}`; g.textBaseline = 'middle'; g.fillText('SUPER SHOT', 148, 96);
  g.fillStyle = '#AEB8C8'; g.font = `700 40px ${TESTO}`; g.fillText('RECORD DI OGGI', 48, 196);
  g.fillStyle = C.lime; g.font = `700 150px ${DISPLAY}`; g.fillText('121', 48, 300);
  g.fillStyle = '#FFFFFF'; g.font = `700 64px ${DISPLAY}`; g.fillText('km/h', 300, 318);
}

const orbita = { x: 0, z: 0 };   // perno della rotazione lenta della camera (lo sguardo della posa attiva)
function luci(THREE, g){
  g.add(new THREE.HemisphereLight('#E3F1FF', '#7FA889', 1.15));
  const k = new THREE.DirectionalLight('#FFF4E0', 2.5);
  k.position.set(-11, 16, 12); k.target.position.set(0, 0, 3); g.add(k, k.target);
  k.castShadow = true; k.shadow.mapSize.set(2048, 2048);
  const s = k.shadow.camera; s.left = -17; s.right = 17; s.top = 17; s.bottom = -17; s.near = 1; s.far = 70; s.updateProjectionMatrix();
  k.shadow.bias = -0.0004; k.shadow.normalBias = 0.03;
}

function extra(THREE, ctx){
  const { scene: g, camera, renderer, LUNGO, LARGO } = ctx;
  renderer.shadowMap.enabled = true;
  camera.setViewOffset(1920, 1080, 0, 150, 1920, 1080);   // la scena si compone sopra la striscia del menu
  const ris = [];
  const tieni = x => (ris.push(x), x);
  const mat = (c, o = {}) => tieni(new THREE.MeshLambertMaterial({ color: c, ...o }));
  const box = tieni(new THREE.BoxGeometry(1, 1, 1));
  const blocco = (m, x, y, z, sx, sy, sz, ombra = false) => { const o = new THREE.Mesh(box, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = ombra; o.receiveShadow = true; g.add(o); return o; };

  const xb = LARGO/2 + 6.2, zb = LUNGO/2 + 7.6;   // barriere oltre il fuori campo
  // terreno tutto intorno (cemento chiaro) e teloni blu sulle barriere
  const pav = new THREE.Mesh(tieni(new THREE.PlaneGeometry(160, 160)), mat('#D7DCE2')); pav.rotation.x = -Math.PI/2; pav.position.y = -0.02; pav.receiveShadow = true; g.add(pav);
  const tt = tieni(texTelone(THREE));
  const telone = (w, x, z, ry) => { const t = tieni(tt.clone()); t.repeat.set(w/8, 1); t.needsUpdate = true; const b = blocco(mat('#FFFFFF', { map: t }), x, 0.6, z, w, 1.2, 0.3); b.rotation.y = ry; };
  telone(2*xb + 0.3, 0, -zb, 0); telone(2*zb, -xb, 0, Math.PI/2); telone(2*zb, xb, 0, -Math.PI/2);

  // tribune a gradoni: ogni gradone è un blocco pieno, i settori colorati sono una sola trama
  const ts = tieni(texSettori(THREE)), mCem = mat(C.cemento);
  const gradoni = (lato, n, lung) => {
    for (let i = 0; i < n; i++){
      const h = 1.3 + 0.62*(i + 1), t = tieni(ts.clone()); t.repeat.set(lung/24, 1); t.needsUpdate = true;
      const m = [mCem, mCem, mat('#FFFFFF', { map: t }), mCem, mat('#FFFFFF', { map: t }), mCem];   // +x −x +y −y +z −z
      const o = new THREE.Mesh(box, m); o.castShadow = lato !== 'fondo'; o.receiveShadow = true;
      if (lato === 'fondo'){ o.scale.set(lung, h, 1.15); o.position.set(0, h/2, -zb - 0.8 - 1.15*i); }
      else { const s = lato === 'sx' ? -1 : 1; o.scale.set(lung, h, 1.15); o.rotation.y = -s*Math.PI/2; o.position.set(s*(xb + 0.8 + 1.15*i), h/2, lato === 'sx' ? -1 : -6); }
      g.add(o);
    }
  };
  gradoni('fondo', 6, 2*xb + 14); gradoni('sx', 6, 2*zb - 2); gradoni('dx', 4, 2*zb - 12);
  const hF = 1.3 + 0.62*6, zF = -zb - 0.8 - 1.15*5.5;
  blocco(mCem, 0, hF + 0.35, zF - 0.4, 2*xb + 14, 0.7, 1.2);   // parapetto in cima

  // tabellone del record sopra la tribuna di fondo (testo disegnato su canvas; ridisegnato quando i caratteri sono pronti)
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; disegnaTabellone(cv);
  const tb = tieni(new THREE.CanvasTexture(cv)); tb.colorSpace = THREE.SRGBColorSpace; tb.anisotropy = 4;
  Promise.all([document.fonts.load(`700 100px ${DISPLAY}`), document.fonts.load(`700 40px ${TESTO}`)]).then(() => { disegnaTabellone(cv); tb.needsUpdate = true; }).catch(() => {});
  const mInch = mat(C.inch);
  blocco(mInch, 0, hF + 4.0, zF - 0.6, 11.2, 6.6, 0.5);
  const schermo = new THREE.Mesh(tieni(new THREE.PlaneGeometry(10.4, 5.85)), tieni(new THREE.MeshBasicMaterial({ map: tb })));
  schermo.position.set(0, hF + 4.0, zF - 0.33); g.add(schermo);
  blocco(mInch, -3, hF + 0.9, zF - 0.6, 0.35, 1.8, 0.35); blocco(mInch, 3, hF + 0.9, zF - 0.6, 0.35, 1.8, 0.35);

  // torri di luce spente agli angoli in fondo
  const mTorre = mat('#B8C0CB'), mFari = mat('#5B6574');
  const fusto = tieni(new THREE.CylinderGeometry(0.28, 0.4, 1, 6));
  for (const s of [-1, 1]){
    const x = s*(xb + 9), z = -zb - 9, h = 24;
    const f = new THREE.Mesh(fusto, mTorre); f.scale.y = h; f.position.set(x, h/2, z); g.add(f);
    const t = blocco(mFari, x - s*0.2, h + 1.2, z + 0.3, 4.6, 2.6, 0.45); t.rotation.y = s*0.35; t.rotation.x = -0.15;
  }
  // bandiere sul parapetto
  const asta = tieni(new THREE.CylinderGeometry(0.04, 0.04, 3, 5)), drappo = tieni(new THREE.PlaneGeometry(1.5, 0.95));
  const bandiere = [];
  [C.rosso, C.giallo, C.blu, C.bianco, C.rosso, C.giallo].forEach((col, i) => {
    const x = -16 + i*6.4 + (i > 2 ? 1.6 : -1.6), y = hF + 0.7;
    const a = new THREE.Mesh(asta, mCem); a.position.set(x, y + 1.5, zF - 0.4); g.add(a);
    const p = new THREE.Group(); p.position.set(x, y + 2.5, zF - 0.4); g.add(p);
    const d = new THREE.Mesh(drappo, mat(col, { side: THREE.DoubleSide })); d.position.x = 0.75; p.add(d); bandiere.push(p);
  });
  // seggiolone dell'arbitro accanto al palo della rete
  const mSeg = mat('#1C2B4A');
  blocco(mSeg, -LARGO/2 - 1.3, 1.0, 0, 0.12, 2.0, 0.9); blocco(mSeg, -LARGO/2 - 1.3, 2.05, 0, 0.8, 0.1, 0.9); blocco(mSeg, -LARGO/2 - 1.62, 2.4, 0, 0.12, 0.7, 0.9);

  const tv = document.querySelector('#tv'), Y = new THREE.Vector3(0, 1, 0);
  let theta = 0;
  return {
    update(dt, t){
      for (const [i, p] of bandiere.entries()) p.rotation.y = Math.sin(t*1.3 + i)*0.25;
      if (tv?.classList.contains('ridotto')) return;
      // la camera gira piano intorno al punto guardato (qualche grado): stessa ampiezza in campo lungo e in primo piano
      theta = Math.sin(t*0.09)*0.075;
      const dx = camera.position.x - orbita.x, dz = camera.position.z - orbita.z, c = Math.cos(theta), s = Math.sin(theta);
      camera.position.x = orbita.x + dx*c - dz*s; camera.position.z = orbita.z + dx*s + dz*c;
      camera.rotateOnWorldAxis(Y, theta);
    },
    dispose(){ camera.clearViewOffset(); ris.forEach(r => r.dispose()); },
  };
}

// inquadrature per voce (la striscia copre il basso: lo sguardo sta nella parte alta grazie all'obiettivo decentrato)
const POSE = {
  'Gioca': { pos: [3.8, 2.1, 19.2], look: [-0.8, 1.8, 0], fov: 40 },
  'In due qui': { pos: [0, 3.0, 20.5], look: [0, 1.0, 0], fov: 38 },
  'Sfida un amico': { pos: [-10.5, 2.2, 5.5], look: [2, 1.1, -4], fov: 40 },
  'Allenamento': { pos: [1.4, 1.7, 18.4], look: [-1.6, 1.0, 13.0], fov: 34 },
  'Minigiochi': { pos: [0.01, 19, 13], look: [0, 0, 0.5], fov: 42 },
  'Spogliatoio': { pos: [-0.3, 1.55, 16.6], look: [-1.6, 1.2, 13.0], fov: 28 },
  'Classifiche': { pos: [3, 4.2, 7], look: [0, 8.2, -26], fov: 44 },
};
let posaAttiva = 'Gioca';
function alFuoco(el, { sc, tv }){
  const v = el?.dataset.voce; if (!v) return;
  const info = tv.querySelector('.j-info');
  if (info){
    const d = INFO[v];
    info.classList.toggle('via', !d);
    if (d){ info.querySelector('.v').textContent = v; info.querySelector('.d').textContent = d; }
  }
  const p = POSE[v]; if (!p || v === posaAttiva) return;
  posaAttiva = v; orbita.x = p.look[0]; orbita.z = p.look[2];
  sc.camera(p, 1100);
}
function avvio(){ posaAttiva = 'Gioca'; orbita.x = POSE.Gioca.look[0]; orbita.z = POSE.Gioca.look[2]; return null; }

const icone = ['gioca', 'indue', 'sfida', 'allenamento', 'minigiochi', 'spogliatoio', 'classifiche', 'opzioni', 'telefono']
  .map(n => `<span class="ico-scheda">${ic(n)}</span>`).join('');

export default {
  id: 'j', nome: 'Stadio',
  idea: 'Il menu sta dentro uno stadio luminoso in una giornata di torneo: una striscia da console in basso, la camera cambia inquadratura a ogni voce.',
  font: 'family=Khand:wght@500;600;700&family=Figtree:wght@500;600;700;800',
  css, logo, menu, alFuoco, avvio,
  fondo: '<div class="j-cielo"></div>',
  cursore: '<div class="j-cur"></div>',
  scena: {
    sfondo: null, ambiente: 'campo', luci, ombre: true, esposizione: 1.0, materiale: 'vero',
    campo: { superficie: C.campo, fuori: C.fuori, linee: '#FFFFFF', rete: '#151A24', pali: '#2A3242', nastro: '#FFFFFF', margine: 12 },
    nebbia: { colore: '#DDEEFF', vicino: 70, lontano: 190 },
    extra,
    attori: [
      { id: 'treccine', x: -1.6, z: 13.0, ry: 0.62, stato: 'palleggio' },
      { id: 'lavanda', x: 2.3, z: -8.4, ry: 0.2, stato: 'pronto' },
    ],
    camera: POSE.Gioca,
    parallasse: 0.12, racchetta: C.inch, palla: C.lime,
  },
  scheda: {
    fondo: '#F1F6FC', inchiostro: C.inch, fondoLogo: 'linear-gradient(180deg,#9FD3FF,#E8F5FF)',
    loghi: `<div style="width:120px">${logo('mono')}</div><div style="width:250px">${logo('piccolo')}</div><span class="tipo-e">A un colore · versione piatta</span>`,
    palette: [
      { nome: 'Lime', hex: C.lime, ruolo: 'solo GIOCA' },
      { nome: 'Inchiostro', hex: C.inch, ruolo: 'testo, voce a fuoco' },
      { nome: 'Striscia', hex: C.bianco, ruolo: 'fondo del menu' },
      { nome: 'Grigio', hex: C.grigio, ruolo: 'voci a riposo' },
      { nome: 'Cielo', hex: C.cielo, ruolo: 'fondo della scena' },
      { nome: 'Campo', hex: C.campo, ruolo: 'campo, filetto' },
      { nome: 'Fuori', hex: C.fuori, ruolo: 'fuori campo, filetto' },
      { nome: 'Rosso tribuna', hex: C.rosso, ruolo: 'settori, filetto' },
      { nome: 'Giallo tribuna', hex: C.giallo, ruolo: 'settori, stelle' },
    ],
    caratteri: `<div class="tipo-d">GIOCA · 121 km/h</div><div class="tipo-e">Khand · grassetto · voci, logo, numeri</div>
      <div class="tipo-t">Contro il computer · Hai un codice? Entra nella sfida</div><div class="tipo-e">Figtree · medio e grassetto · etichette</div>`,
    componenti: `<div class="campione"><div class="j-tile j-gioca"><span class="ic">${icona('gioca', 'pieno')}</span><span class="txt">GIOCA</span><span class="sub">Contro il computer</span></div></div>
      <div class="campione">${tile('In due qui', 'IN DUE<br>QUI', 'grande', 'indue')}</div>
      <div class="campione">${tile('Sfida un amico', 'A<br>FUOCO', 'grande fuoco', 'sfida').replace('class="j-tile grande fuoco"', 'class="j-tile grande fuoco" style="transform:none"')}</div>
      <div class="campione"><div style="display:grid;gap:12px">${tile('Allenamento', 'ALLENAMENTO', 'pic', 'allenamento')}<div class="j-info" style="position:static">
        <span class="v">Classifiche</span><span class="d">Record di oggi · 121 km/h</span></div></div></div>`,
    icone,
    superfici: 'La scena dà il colore: cielo, campo blu, fuori verde, settori delle tribune a blocchi. L\'interfaccia è bianca e grigio chiaro con angoli da 6 px, come le schede di una console; il lime sta solo su GIOCA e sotto la voce a fuoco. Un filetto nei quattro colori del luogo apre la striscia.',
    movimento: 'La striscia sale dal basso una volta. A ogni voce la camera si sposta morbida verso la sua inquadratura (campo intero, primo piano, tribune, vista dall\'alto) e intanto gira piano di pochi gradi. La voce a fuoco si alza di 14 px e diventa scura; le bandiere si muovono appena.',
    telefono: { bg: '#FFFFFF', ink: C.inch, pad: C.campo, padInk: '#FFFFFF', ind: C.inch, indInk: '#FFFFFF', acc: C.lime, accInk: C.inch, font: TESTO, r: '8px', rPiccolo: '4px',
      titolo: `700 42px/0.9 ${DISPLAY}`, ombra: 'inset 0 0 0 4px #FFFFFF, inset 0 0 0 7px ' + C.campo, logo: `<div style="width:46px">${logo('menu')}</div>`,
      icona: '<div class="j-cur" style="margin:0"></div>' },
  },
  descrizione: {
    concetto: 'Il menu sta dentro uno stadio luminoso in una giornata di torneo. La scena occupa lo schermo; il menu è una striscia bianca in basso, come quella di una console. A ogni voce la camera cambia inquadratura: il campo, il personaggio, le tribune.',
    distintivi: 'Emblema rotondo da torneo con la pallina al centro; striscia bianca con le voci a schede, GIOCA lime più alta delle altre; filetto nei colori del luogo; tribune a blocchi di colore, bandiere e tabellone del record; inquadratura diversa per ogni voce.',
    carattere: 'Festoso e luminoso, da evento sportivo. Il colore è nel luogo, l\'interfaccia resta pulita.',
    riusciti: 'Il 3D lavora per il menu: la camera mostra dove porta la voce. La striscia in basso lascia libera quasi tutta la scena e si legge come un oggetto da console. Il tabellone porta un dato vero dentro lo stadio.',
    limiti: 'È la direzione più pesante: scena intera, ombre e camera in movimento costante. Su una TV debole servono meno gradoni e niente ombre. Le schede piccole stanno al minimo di leggibilità; con voci nuove la striscia non ha posto.',
    riferimenti: [
      { titolo: 'TopSpin 2K25, menu principale (g01)', url: 'https://www.youtube.com/watch?v=NegQqWM_F2c' },
      { titolo: 'Tennis Court, Harsh Maan (A01)', url: 'https://www.artstation.com/artwork/DLeNRy' },
      { titolo: 'Kinect Sports, Dave Rose (A08)', url: 'https://www.artstation.com/artwork/58eE8O' },
      { titolo: 'Riders Republic, schermata iniziale (g43)', url: 'https://www.youtube.com/watch?v=moNSTGENBH8' },
    ],
  },
};
