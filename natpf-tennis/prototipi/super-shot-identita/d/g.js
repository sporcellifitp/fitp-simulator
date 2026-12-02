// G · Campetto · il campo da strada dipinto, di giorno: le voci sono strisce di nastro adesivo attaccate storte, GIOCA è il
// nastro lime. Rete metallica, palazzi a blocchi, sole pieno. Riferimenti: g33-g35, pin-B005, pin-B011, D29, A03.
import { icona } from '../icone.js';

const C = { blu: '#2F6BFF', arancio: '#FF7A2F', verde: '#27B36A', cielo: '#BFE3FF', nastro: '#FFFFFF', inch: '#111111', lime: '#C8F031',
  asfalto: '#8C95A1', cemento: '#EEF1F4', rete: '#D3D9E0' };
const DISPLAY = "'Big Shoulders Display', 'Arial Narrow', sans-serif", STENCIL = "'Big Shoulders Stencil Display', 'Big Shoulders Display', 'Arial Narrow', sans-serif",
  TESTO = "'Work Sans', 'Segoe UI', sans-serif";

// capi del nastro tagliati a zig-zag (stesso profilo per la carta e per la sua ombra)
const ZZ = 'polygon(14px 0,calc(100% - 14px) 0,100% 17%,calc(100% - 11px) 34%,100% 50%,calc(100% - 11px) 67%,100% 83%,calc(100% - 14px) 100%,14px 100%,0 83%,11px 67%,0 50%,11px 34%,0 17%)';

// punti di un nastro con i capi strappati (per il logo in SVG)
function nastroSVG(x, y, w, h, denti = 4){
  const p = [], d = 12, s = h/(denti*2);
  for (let i = 0; i <= denti*2; i++) p.push([x + w - (i % 2 ? d : 0), y + i*s]);
  for (let i = denti*2; i >= 0; i--) p.push([x + (i % 2 ? d : 0), y + i*s]);
  return p.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ');
}
// Logo: SUPER su un nastro bianco e SHOT su un nastro lime, attaccati storti uno sull'altro, carattere stencil.
function logo(v = 'menu'){
  const mono = v === 'mono';
  const n1 = mono ? C.inch : C.nastro, n2 = mono ? C.inch : C.lime, t1 = mono ? '#FFFFFF' : C.inch, t2 = mono ? '#FFFFFF' : C.inch, om = mono ? 'transparent' : C.inch;
  const a = nastroSVG(8, 18, 372, 128), b = nastroSVG(150, 128, 392, 128);
  return `<svg class="g-logo-svg g-logo-${v}" viewBox="0 0 560 280" role="img" aria-label="Super Shot">
    <g transform="rotate(-5 194 82)"><polygon points="${a}" fill="${om}" transform="translate(7 7)"/><polygon points="${a}" fill="${n1}"/>
      <text x="194" y="133" text-anchor="middle" fill="${t1}" font-family="${STENCIL}" font-weight="900" font-size="138" letter-spacing="2">SUPER</text></g>
    <g transform="rotate(3 346 192)"><polygon points="${b}" fill="${om}" transform="translate(7 7)"/><polygon points="${b}" fill="${n2}"/>
      <text x="346" y="243" text-anchor="middle" fill="${t2}" font-family="${STENCIL}" font-weight="900" font-size="138" letter-spacing="2">SHOT</text></g>
  </svg>`;
}

// «In due» disegnata qui: nella famiglia piena comune, piccola, le due figure si fondono e sembra un viso
const INDUE = '<svg class="icona icona-pieno" viewBox="0 0 48 48" aria-hidden="true" fill="currentColor"><circle cx="13.5" cy="13" r="6.2"/><circle cx="34.5" cy="13" r="6.2"/><path d="M4 42 V31 C4 22.5 23 22.5 23 31 V42 Z"/><path d="M25 42 V31 C25 22.5 44 22.5 44 31 V42 Z"/></svg>';
const ic = n => n === 'indue' ? INDUE : icona(n, 'pieno');
const ICONE = { 'In due qui': 'indue', 'Sfida un amico': 'sfida', 'Allenamento': 'allenamento', 'Minigiochi': 'minigiochi', 'Spogliatoio': 'spogliatoio', 'Classifiche': 'classifiche', 'Opzioni': 'opzioni' };
// una striscia di nastro: ombra nera, carta con i capi a zig-zag, adesivo quadrato con l'icona
const nastro = (nome, testo, { w, h, r, ra = 4, cls = '', dentro = '' }) =>
  `<div class="g-nastro ${cls}" data-t data-voce="${nome}" style="width:${w}px;height:${h}px;--r:${r}deg;--ra:${ra}deg">
    <span class="g-ombra"></span><span class="g-carta"><span class="txt">${testo}</span>${dentro}</span>
    <span class="g-adesivo">${ic(ICONE[nome] || 'gioca')}</span></div>`;

function menu(){
  return `<div class="g-ui">
    <div class="g-logo">${logo('menu')}</div>
    <div class="g-alto">
      <span class="g-stato"><span class="pt"></span>Telefono collegato</span>
      ${nastro('Opzioni', 'OPZIONI', { w: 270, h: 84, r: 2, ra: -5, cls: 'opz' })}
    </div>
    <nav class="g-voci">
      <div class="g-nastro g-gioca" data-t data-primo data-voce="Gioca" style="width:704px;height:206px;--r:-2.5deg;--ra:-6deg">
        <span class="g-ombra"></span><span class="g-carta"><span class="txt">GIOCA</span></span>
        <span class="g-adesivo">${icona('gioca', 'pieno')}</span>
        <span class="g-sub">Contro il computer</span></div>
      ${nastro('In due qui', 'IN DUE QUI', { w: 604, h: 106, r: 1.6, ra: -4 })}
      ${nastro('Sfida un amico', 'SFIDA UN AMICO', { w: 664, h: 106, r: -1.2, ra: 5 })}
      <div class="g-griglia">
        ${nastro('Allenamento', 'ALLENAMENTO', { w: 332, h: 88, r: -2.6, ra: 6 })}
        ${nastro('Minigiochi', 'MINIGIOCHI', { w: 332, h: 88, r: 2.2, ra: -5 })}
        ${nastro('Spogliatoio', 'SPOGLIATOIO', { w: 332, h: 88, r: 1.4, ra: -3 })}
        ${nastro('Classifiche', 'CLASSIFICHE', { w: 332, h: 88, r: -1.8, ra: 4 })}
      </div>
    </nav>
    <div class="g-nome"><span>SKATER</span></div>
    <div class="g-aiuto"><span>${icona('telefono', 'pieno')}Punta e tocca per scegliere</span></div>
  </div>`;
}

const css = `
.dir-g{--blu:${C.blu};--arancio:${C.arancio};--verde:${C.verde};--nastro:${C.nastro};--inch:${C.inch};--lime:${C.lime};--zz:${ZZ};--d:${DISPLAY};--s:${STENCIL};--t:${TESTO}}
#tv.dir-g{background:${C.cielo}}
.dir-g .g-cielo{position:absolute;inset:0;background:linear-gradient(180deg,#A9D8FF 0%,#C9E8FF 45%,#E7F4FF 70%)}
.dir-g .g-ui{position:absolute;inset:0;font-family:var(--t);color:var(--inch)}
.dir-g .g-logo{position:absolute;left:86px;top:40px;width:470px;animation:g-attacca .5s cubic-bezier(.2,.8,.2,1) both}
.dir-g .g-logo-svg{display:block;width:100%;height:auto}

.dir-g .g-nastro{position:relative;display:block;transform:rotate(var(--r));transition:transform .14s ease-out;isolation:isolate;
  animation:g-attacca .42s cubic-bezier(.2,.8,.2,1) both}
.dir-g .g-carta{position:absolute;inset:0;display:flex;align-items:center;padding:0 30px 0 74px;background:var(--nastro);color:var(--inch);clip-path:var(--zz);transition:background .14s,color .14s;
  box-shadow:inset 0 4px 0 rgba(17,17,17,.07),inset 0 -4px 0 rgba(17,17,17,.07)}
.dir-g .g-ombra{position:absolute;inset:0;background:var(--inch);clip-path:var(--zz);transform:translate(5px,6px);transition:transform .14s ease-out;z-index:-1}
.dir-g .g-carta .txt{font:900 74px/1 var(--d);letter-spacing:.01em;text-transform:uppercase;padding-top:4px;white-space:nowrap}
.dir-g .g-adesivo{position:absolute;left:-30px;top:50%;width:84px;height:84px;margin-top:-42px;display:grid;place-items:center;background:var(--nastro);color:var(--inch);
  border:5px solid var(--inch);transform:rotate(var(--ra));transition:transform .14s ease-out}
.dir-g .g-adesivo svg{width:52px;height:52px}
.dir-g .g-nastro.fuoco{transform:rotate(0deg) scale(1.07);z-index:2}
.dir-g .g-nastro.fuoco:not(.g-gioca) .g-carta{background:var(--inch);color:#fff;box-shadow:none}
.dir-g .g-nastro.fuoco:not(.g-gioca) .g-ombra{background:#fff;outline:0}
.dir-g .g-nastro.fuoco .g-ombra{transform:translate(12px,14px)}
.dir-g .g-nastro.fuoco .g-adesivo{transform:rotate(0deg)}

.dir-g .g-voci{position:absolute;left:1120px;top:196px;width:704px;display:grid;gap:22px;justify-items:end}
.dir-g .g-gioca{margin-bottom:22px}
.dir-g .g-gioca .g-carta{background:var(--lime);padding-left:124px}
.dir-g .g-gioca .txt{font-size:176px;line-height:.9;padding-top:10px}
.dir-g .g-gioca .g-adesivo{width:132px;height:132px;margin-top:-66px;left:-40px;background:var(--inch);color:var(--lime);border-color:var(--inch)}
.dir-g .g-gioca .g-adesivo svg{width:76px;height:76px}
.dir-g .g-sub{position:absolute;right:26px;bottom:-26px;background:var(--inch);color:#fff;font:700 26px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;
  padding:14px 20px 13px;transform:rotate(3deg);clip-path:var(--zz)}
.dir-g .g-griglia{display:grid;grid-template-columns:332px 332px;gap:22px 40px}
.dir-g .g-griglia .g-carta{padding-left:58px;padding-right:16px}
.dir-g .g-griglia .txt{font-size:48px}
.dir-g .g-griglia .g-adesivo{width:72px;height:72px;margin-top:-36px;left:-24px}
.dir-g .g-griglia .g-adesivo svg{width:44px;height:44px}
.dir-g .g-voci > :nth-child(1){animation-delay:.1s}.dir-g .g-voci > :nth-child(2){animation-delay:.2s}.dir-g .g-voci > :nth-child(3){animation-delay:.28s}
.dir-g .g-griglia > :nth-child(1){animation-delay:.36s}.dir-g .g-griglia > :nth-child(2){animation-delay:.42s}
.dir-g .g-griglia > :nth-child(3){animation-delay:.48s}.dir-g .g-griglia > :nth-child(4){animation-delay:.54s}

.dir-g .g-alto{position:absolute;right:96px;top:54px;display:flex;align-items:center;gap:40px}
.dir-g .g-stato{display:flex;align-items:center;gap:12px;font:700 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;background:var(--inch);color:#fff;padding:14px 18px;transform:rotate(-1.5deg)}
.dir-g .g-stato .pt{width:16px;height:16px;border-radius:50%;background:#5BE08A}
.dir-g .g-nastro.opz .g-carta{padding-left:62px;padding-right:20px}
.dir-g .g-nastro.opz .txt{font-size:46px}
.dir-g .g-nastro.opz .g-adesivo{width:68px;height:68px;margin-top:-34px;left:-22px}
.dir-g .g-nastro.opz .g-adesivo svg{width:38px;height:38px}
.dir-g .g-alto .g-nastro{animation-delay:.6s}

.dir-g .g-nome{position:absolute;left:96px;bottom:62px;animation:g-attacca .4s .7s both}
.dir-g .g-nome span{display:block;font:900 64px/1 var(--s);letter-spacing:.06em;background:var(--inch);color:#fff;padding:12px 34px 8px;clip-path:var(--zz);transform:rotate(-2deg)}
.dir-g .g-aiuto{position:absolute;right:96px;bottom:54px;animation:g-attacca .4s .75s both}
.dir-g .g-aiuto span{display:flex;align-items:center;gap:12px;font:600 26px/1 var(--t);background:#fff;color:var(--inch);padding:12px 20px;border:3px solid var(--inch)}
.dir-g .g-aiuto svg{width:28px;height:28px}

@keyframes g-attacca{from{clip-path:polygon(-60px -60px,-60px -60px,-60px calc(100% + 60px),-60px calc(100% + 60px))}
  to{clip-path:polygon(-60px -60px,calc(100% + 60px) -60px,calc(100% + 60px) calc(100% + 60px),-60px calc(100% + 60px))}}
#tv.dir-g.ridotto *{animation:none!important;transition:none!important}
.dir-g .g-cur{width:40px;height:40px;margin:-20px 0 0 -20px;transform:rotate(45deg);background:var(--inch);border:5px solid #fff;display:grid;place-items:center;box-shadow:4px 4px 0 rgba(17,17,17,.35)}
.dir-g .g-cur::after{content:"";width:12px;height:12px;background:var(--lime)}

/* scheda */
.dir-g .campione{zoom:.42;padding:30px 30px 40px 50px}
.dir-g .campione *{animation:none!important}
.dir-g .tipo-d{font:900 120px/.9 var(--d);text-transform:uppercase}
.dir-g .tipo-s{font:900 96px/.9 var(--s)}
.dir-g .tipo-t{font:500 26px/1.35 var(--t)}
.dir-g .tipo-e{font:700 18px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;opacity:.7}
.dir-g .ico-scheda{display:grid;place-items:center;width:72px;height:72px;background:#fff;color:var(--inch);border:4px solid var(--inch)}
.dir-g .ico-scheda:nth-child(odd){transform:rotate(-4deg)}.dir-g .ico-scheda:nth-child(even){transform:rotate(3deg)}
.dir-g .ico-scheda svg{width:40px;height:40px}
`;

// ---------- scena: campetto dipinto, rete metallica, palazzi a blocchi, canestro ----------
const SINGOLO = 8.23, SERVIZIO = 6.40;
function campoDipinto(THREE, LUNGO, LARGO){
  const W = 548, H = 1188, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const sx = W/LARGO, sz = H/LUNGO, ins = (LARGO - SINGOLO)/2, mz = LUNGO/2, lw = 0.05*sx*1.5;
  g.fillStyle = C.blu; g.fillRect(0, 0, W, H);
  g.fillStyle = C.verde; g.fillRect(0, 0, ins*sx, H); g.fillRect((LARGO - ins)*sx, 0, ins*sx + 1, H);
  g.fillStyle = C.arancio; g.fillRect(ins*sx, (mz - SERVIZIO)*sz, SINGOLO*sx, 2*SERVIZIO*sz);
  for (let i = 0; i < 7000; i++){ g.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.045)' : 'rgba(255,255,255,0.045)'; g.fillRect(Math.random()*W, Math.random()*H, 2, 2); }
  g.strokeStyle = '#FFFFFF'; g.lineWidth = lw;
  const line = (x1, z1, x2, z2) => { g.beginPath(); g.moveTo(x1*sx, z1*sz); g.lineTo(x2*sx, z2*sz); g.stroke(); };
  g.strokeRect(lw/2, lw/2, W - lw, H - lw);
  line(ins, 0, ins, LUNGO); line(LARGO - ins, 0, LARGO - ins, LUNGO);
  line(ins, mz - SERVIZIO, LARGO - ins, mz - SERVIZIO); line(ins, mz + SERVIZIO, LARGO - ins, mz + SERVIZIO);
  line(LARGO/2, mz - SERVIZIO, LARGO/2, mz + SERVIZIO); line(LARGO/2, 0, LARGO/2, 0.15); line(LARGO/2, LUNGO - 0.15, LARGO/2, LUNGO);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function texRete(THREE){
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 4; g.lineCap = 'square';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 64); g.moveTo(64, 0); g.lineTo(0, 64); g.stroke();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function texFinestre(THREE){
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = 'rgba(40,60,90,0.16)'; g.fillRect(12, 16, 14, 20); g.fillRect(38, 16, 14, 20);
  g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(10, 36, 16, 3); g.fillRect(38, 36, 16, 3);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

function luci(THREE, g){
  g.add(new THREE.HemisphereLight('#E6F3FF', '#A0968A', 1.2));
  const k = new THREE.DirectionalLight('#FFF2DC', 2.5);
  k.position.set(11, 13, 15); k.target.position.set(0, 0, 4); g.add(k, k.target);
  k.castShadow = true; k.shadow.mapSize.set(1024, 1024);
  const s = k.shadow.camera; s.left = -14; s.right = 14; s.top = 14; s.bottom = -14; s.near = 1; s.far = 60; s.updateProjectionMatrix();
  k.shadow.bias = -0.0004; k.shadow.normalBias = 0.03;
}

function extra(THREE, ctx){
  const { scene: g, camera, renderer, LUNGO, LARGO } = ctx;
  renderer.shadowMap.enabled = true;
  camera.setViewOffset(1920, 1080, 408, 0, 1920, 1080);   // la scena si compone a sinistra, a destra c'è il menu
  const ris = [];
  const tieni = x => (ris.push(x), x);
  const mat = (c, o = {}) => tieni(new THREE.MeshLambertMaterial({ color: c, ...o }));
  const mesh = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };

  // il campo prende la vernice: blu, servizio arancio, corridoi verdi
  const piano = g.children.find(o => o.geometry?.parameters?.width === LARGO && o.geometry.parameters.height === LUNGO);
  if (piano){ piano.material.map?.dispose(); piano.material.map = tieni(campoDipinto(THREE, LUNGO, LARGO)); piano.material.needsUpdate = true; }
  // asfalto fino all'orizzonte
  const asf = mesh(tieni(new THREE.PlaneGeometry(220, 220)), mat('#9AA2AD'), 0, -0.02, -60); asf.rotation.x = -Math.PI/2; asf.receiveShadow = true;

  // rete metallica alta 3,2 m: sul fondo e sul lato sinistro
  const tr = tieni(texRete(THREE));
  const H = 3.2, zf = -LUNGO/2 - 3.6, xl = -LARGO/2 - 1.8;
  const pannello = (w, x, z, ry) => {
    const t = tieni(tr.clone()); t.repeat.set(w/0.42, H/0.42); t.needsUpdate = true;
    const m = mesh(tieni(new THREE.PlaneGeometry(w, H)), mat(C.rete, { map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false }), x, H/2, z); m.rotation.y = ry;
  };
  pannello(26, 0, zf, 0); pannello(30, xl, zf + 15, Math.PI/2);
  const palo = tieni(new THREE.CylinderGeometry(0.055, 0.055, H + 0.1, 4, 1, true)), mPalo = mat('#59616C', { side: THREE.DoubleSide });
  for (let x = -13; x <= 13.01; x += 3.25) mesh(palo, mPalo, x, H/2, zf);
  for (let z = zf + 3; z <= zf + 30; z += 3) mesh(palo, mPalo, xl, H/2, z);
  const corr = tieni(new THREE.CylinderGeometry(0.04, 0.04, 1, 4, 1, true));
  const r1 = mesh(corr, mPalo, 0, H, zf); r1.scale.y = 26; r1.rotation.z = Math.PI/2;
  const r2 = mesh(corr, mPalo, xl, H, zf + 15); r2.scale.y = 30; r2.rotation.x = Math.PI/2;

  // palazzi a blocchi pastello, lontani, con le finestre appena accennate
  const tf = tieni(texFinestre(THREE)), geoB = tieni(new THREE.BoxGeometry(1, 1, 1));
  [[-62, -96, 22, 15, '#F3CBD3'], [-38, -104, 20, 22, '#F5E1A6'], [-16, -98, 18, 12, '#CBEBDB'], [4, -108, 24, 19, '#DCD3F4'], [27, -99, 18, 13, '#FFDCC3'],
    [48, -106, 22, 21, '#C6DFF6'], [-84, -108, 20, 18, '#D7EDBE']].forEach(([x, z, w, h, col]) => {
    const t = tieni(tf.clone()); t.repeat.set(w/4.2, h/4.2); t.needsUpdate = true;
    const b = mesh(geoB, mat(col, { map: t }), x, h/2, z); b.scale.set(w, h, 12);
  });

  // canestro fuori dalla rete, nell'angolo in fondo a sinistra
  const mScuro = mat('#2B3038'), xc = xl - 2.6, zc = zf - 1.2;
  mesh(tieni(new THREE.CylinderGeometry(0.09, 0.09, 3.5, 6, 1, true)), mScuro, xc, 1.75, zc);
  const braccio = mesh(geoB, mScuro, xc + 0.45, 3.35, zc); braccio.scale.set(0.9, 0.12, 0.12);
  const tab = mesh(geoB, mat('#FFFFFF'), xc + 0.92, 3.4, zc); tab.scale.set(0.06, 1.05, 1.8);
  const qu = mesh(geoB, mat(C.arancio), xc + 0.95, 3.25, zc); qu.scale.set(0.02, 0.45, 0.6);
  const anello = mesh(tieni(new THREE.TorusGeometry(0.23, 0.025, 4, 12)), mat(C.arancio), xc + 1.2, 3.05, zc); anello.rotation.x = Math.PI/2;

  return { dispose(){ camera.clearViewOffset(); ris.forEach(r => r.dispose()); } };
}

const icone = ['gioca', 'indue', 'sfida', 'allenamento', 'minigiochi', 'spogliatoio', 'classifiche', 'opzioni', 'telefono']
  .map(n => `<span class="ico-scheda">${ic(n)}</span>`).join('');

export default {
  id: 'g', nome: 'Campetto',
  idea: 'Il campo da strada dipinto, di giorno: voci come strisce di nastro adesivo, GIOCA è il nastro lime.',
  font: 'family=Big+Shoulders+Display:wght@800;900&family=Big+Shoulders+Stencil+Display:wght@800;900&family=Work+Sans:wght@500;600;700',
  css, logo, menu,
  fondo: '<div class="g-cielo"></div>',
  cursore: '<div class="g-cur"></div>',
  scena: {
    sfondo: null, ambiente: 'campo', luci, ombre: true, esposizione: 1.0, materiale: 'vero',
    campo: { superficie: C.blu, fuori: C.asfalto, linee: '#FFFFFF', rete: '#22262D', pali: '#2B3038', nastro: '#FFFFFF', margine: 10 },
    nebbia: { colore: '#DDEFFF', vicino: 50, lontano: 200 },
    extra,
    attori: [
      { id: 'skater', x: -1.25, z: 11.3, ry: 0.42, stato: 'eroe' },
      { id: 'gamer', x: 0.9, z: 5.6, ry: -0.25, stato: 'palleggio' },
    ],
    camera: { pos: [-1.2, 1.75, 17.2], look: [-1.2, 0.8, 2], fov: 33 },
    parallasse: 0.16, deriva: { ampiezza: 0.08, velocita: 0.16 }, racchetta: C.inch, palla: C.lime,
  },
  scheda: {
    fondo: C.cemento, inchiostro: C.inch, fondoLogo: C.cielo,
    loghi: `<div style="width:240px">${logo('mono')}</div><span class="tipo-e">Versione a un colore</span>`,
    palette: [
      { nome: 'Lime', hex: C.lime, ruolo: 'solo GIOCA' },
      { nome: 'Nastro', hex: C.nastro, ruolo: 'voci, adesivi' },
      { nome: 'Inchiostro', hex: C.inch, ruolo: 'testo, ombre dei nastri' },
      { nome: 'Blu vernice', hex: C.blu, ruolo: 'campo' },
      { nome: 'Arancio', hex: C.arancio, ruolo: 'zone dipinte' },
      { nome: 'Verde', hex: C.verde, ruolo: 'zone dipinte' },
      { nome: 'Cielo', hex: C.cielo, ruolo: 'fondo' },
    ],
    caratteri: `<div class="tipo-d">GIOCA · Minigiochi</div><div class="tipo-e">Big Shoulders Display · nero · voci</div>
      <div class="tipo-s">SUPER SHOT 121</div><div class="tipo-e">Big Shoulders Stencil Display · logo e numeri</div>
      <div class="tipo-t">Contro il computer · Punta e tocca per scegliere</div><div class="tipo-e">Work Sans · medio e grassetto · etichette</div>`,
    componenti: `<div class="campione"><div class="g-nastro g-gioca" style="width:704px;height:206px;--r:-2.5deg;--ra:-6deg"><span class="g-ombra"></span><span class="g-carta"><span class="txt">GIOCA</span></span><span class="g-adesivo">${icona('gioca', 'pieno')}</span><span class="g-sub">Contro il computer</span></div></div>
      <div class="campione">${nastro('In due qui', 'IN DUE QUI', { w: 604, h: 106, r: 1.6, ra: -4 })}</div>
      <div class="campione">${nastro('Sfida un amico', 'A FUOCO', { w: 520, h: 106, r: -1.2, ra: 5, cls: 'fuoco' })}</div>`,
    icone,
    superfici: 'Il campo è vernice piena: blu, arancio nel servizio, verde nei corridoi, con un po\' di grana. Le voci sono nastro adesivo bianco con i capi strappati a zig-zag e un\'ombra nera netta; le icone sono adesivi quadrati con il bordo nero. Niente sfumature, niente bagliori: il colore viene dal luogo e dal lime di GIOCA.',
    movimento: 'All\'avvio i nastri si attaccano uno dopo l\'altro, scoprendosi da sinistra. La voce a fuoco si raddrizza, cresce del 7 % e diventa un nastro nero; GIOCA resta lime e si stacca dal muro (l\'ombra si allunga). In scena la camera ondeggia appena e segue il puntatore.',
    telefono: { bg: C.cemento, ink: C.inch, pad: C.inch, padInk: '#FFFFFF', ind: '#FFFFFF', indInk: C.inch, acc: C.lime, accInk: C.inch, font: TESTO, r: '2px', rPiccolo: '0px',
      titolo: `900 40px/0.95 ${DISPLAY}`, ombra: `6px 6px 0 ${C.lime}`, logo: `<div style="width:92px">${logo('menu')}</div>`,
      icona: '<div class="g-cur" style="margin:0"></div>' },
  },
  descrizione: {
    concetto: 'Un campetto di quartiere dipinto a colori pieni, in una giornata di sole. Le voci sono strisce di nastro adesivo attaccate storte; GIOCA è il nastro lime più largo. È Street Arena senza notte e senza neon.',
    distintivi: 'Logo su due nastri incrociati con il carattere stencil; voci a nastro con i capi a zig-zag e un adesivo per icona; il fuoco raddrizza il nastro; campo dipinto in tre colori dentro la rete metallica, con i palazzi a blocchi dietro.',
    carattere: 'Urbano, solare, giovane. Più vivace delle altre direzioni, ma con un ordine chiaro: colonna unica, un solo colore d\'azione.',
    riusciti: 'Il nastro è un oggetto che tutti riconoscono come «attaccato apposta», quindi le voci sembrano pulsanti veri. Il fuoco si vede anche senza colore (il nastro si raddrizza). Il luogo dà il colore e il menu resta bianco e nero.',
    limiti: 'Le rotazioni vanno dosate: troppe e sembra disordine. Il carattere molto stretto chiede corpi grandi. Il campo a tre colori ruba attenzione se la camera lo inquadra troppo.',
    riferimenti: [
      { titolo: 'Roller Champions, menu principale (g33)', url: 'https://interfaceingame.com/screenshots/roller-champions-main-menu/' },
      { titolo: 'Roller Champions, scelta della modalità (g34)', url: 'https://interfaceingame.com/screenshots/roller-champions-game-mode-selection/' },
      { titolo: 'LEC identity, Creative Review (pin-B005)', url: 'https://www.creativereview.co.uk/lec-finals-2020-esports-design-studio/' },
      { titolo: 'WOS, World of Sports (pin-B011)', url: 'https://www.instagram.com/p/DW9eoLPlOEd/' },
      { titolo: 'STUNT DECK, uixNinja (D29)', url: 'https://dribbble.com/shots/27905027-STUNT-DECK-Skate-Bail-Combo-in-Your-Browser' },
      { titolo: 'Tennis Court Park, Regis Lee (A03)', url: 'https://www.artstation.com/artwork/elQ6Y3' },
    ],
  },
};
