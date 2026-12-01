// D · Terra · la terra rossa d'estate, l'Italia detta piano. Un campo in terra battuta al sole con i pini, un pannello
// blu oltremare con le voci tracciate come righe di gesso, GIOCA lime. Riferimenti: A01, D40, pin-A072.
import { icona } from '../icone.js';

const C = { terra: '#D4683B', scura: '#A94C26', gesso: '#F6F2EA', oltre: '#1C3C9C', notte: '#132A70', lime: '#D6F03A', cielo: '#BFDDF2',
  verde: '#0B8A4A', rosso: '#C9302C', pino: '#2E5A3B' };
const DISPLAY = "'Antonio', 'Arial Narrow', sans-serif", TESTO = "'Manrope', 'Segoe UI', sans-serif";

// Logo: il campo in pianta disegnato a gesso, SUPER e SHOT nelle due metà, la rete in mezzo, la pallina sulla riga e un
// filetto tricolore sotto la linea di fondo.
function logo(v = 'menu'){
  const mono = v === 'mono';
  const riga = mono ? C.oltre : C.gesso, palla = mono ? C.oltre : C.lime;
  const filetto = mono
    ? `<rect x="3" y="176" width="150" height="6" fill="${C.oltre}"/>`
    : `<rect x="3" y="176" width="50" height="6" fill="${C.verde}"/><rect x="53" y="176" width="50" height="6" fill="#FFFFFF"/><rect x="103" y="176" width="50" height="6" fill="${C.rosso}"/>`;
  return `<svg class="d-logo-svg d-logo-${v}" viewBox="0 0 420 190" role="img" aria-label="Super Shot">
    <rect x="3" y="15" width="414" height="152" fill="none" stroke="${riga}" stroke-width="6"/>
    <path d="M3 91 H14 M406 91 H417" stroke="${riga}" stroke-width="6"/>
    <path d="M210 4 V178" stroke="${riga}" stroke-width="9"/>
    <rect x="204" y="0" width="12" height="10" fill="${riga}"/><rect x="204" y="170" width="12" height="10" fill="${riga}"/>
    <text x="107" y="119" text-anchor="middle" fill="${riga}" font-family="${DISPLAY}" font-weight="700" font-size="76" letter-spacing="1">SUPER</text>
    <text x="311" y="119" text-anchor="middle" fill="${riga}" font-family="${DISPLAY}" font-weight="700" font-size="76" letter-spacing="1">SHOT</text>
    <circle cx="397" cy="37" r="12" fill="${palla}"/>
    ${filetto}
  </svg>`;
}

const ic = n => icona(n, 'linea', { tratto: 3, punte: 'square' });
// riquadro di gesso: rettangolo SVG a misura vera, così la riga si traccia come un segnalinee (stroke-dashoffset)
const gesso = (w, h) => `<svg class="d-gesso" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><rect x="3" y="3" width="${w - 6}" height="${h - 6}" pathLength="100"/></svg>`;
const voce = (nome, testo, w, h, cls = '') => `<div class="d-voce ${cls}" data-t data-voce="${nome}" style="width:${w}px;height:${h}px">${gesso(w, h)}<span class="ic">${ic(voce.icone[nome])}</span><span class="txt">${testo}</span></div>`;
voce.icone = { 'In due qui': 'indue', 'Sfida un amico': 'sfida', 'Allenamento': 'allenamento', 'Minigiochi': 'minigiochi', 'Spogliatoio': 'spogliatoio', 'Classifiche': 'classifiche', 'Opzioni': 'opzioni' };

function menu(){
  return `<div class="d-ui">
    <div class="d-pannello"></div>
    <div class="d-logo">${logo('menu')}</div>
    <nav class="d-voci">
      <div class="d-gioca" data-t data-primo data-voce="Gioca"><span class="testo"><span class="txt">GIOCA</span><span class="sub">Contro il computer</span></span><span class="play">${icona('gioca', 'pieno')}</span></div>
      ${voce('In due qui', 'IN DUE QUI', 624, 96)}
      ${voce('Sfida un amico', 'SFIDA UN AMICO', 624, 96)}
      <div class="d-griglia">
        ${voce('Allenamento', 'ALLENAMENTO', 304, 84, 'pic')}
        ${voce('Minigiochi', 'MINIGIOCHI', 304, 84, 'pic')}
        ${voce('Spogliatoio', 'SPOGLIATOIO', 304, 84, 'pic')}
        ${voce('Classifiche', 'CLASSIFICHE', 304, 84, 'pic')}
      </div>
    </nav>
    <div class="d-piede">
      ${voce('Opzioni', 'OPZIONI', 230, 84, 'opz')}
      <span class="d-stato"><span class="pt"></span>Telefono collegato</span>
    </div>
    <div class="d-record" aria-label="Record di oggi"><span class="h">Record di oggi</span><b>121</b><span class="u">km/h</span></div>
    <div class="d-nome"><b>BICOLORE</b></div>
  </div>`;
}

const css = `
.dir-d{--terra:${C.terra};--scura:${C.scura};--gesso:${C.gesso};--oltre:${C.oltre};--notte:${C.notte};--lime:${C.lime};--d:${DISPLAY};--t:${TESTO}}
#tv.dir-d{background:${C.cielo}}
.dir-d .d-cielo{position:absolute;inset:0;background:linear-gradient(180deg,#86BDE6 0%,#B9DAF0 34%,#E4ECEB 58%,#E9E2D4 100%)}
.dir-d .d-ui{position:absolute;inset:0;font-family:var(--t);color:var(--gesso)}
.dir-d .d-pannello{position:absolute;left:0;top:0;bottom:0;width:800px;background:var(--oltre);animation:d-apri .5s cubic-bezier(.2,.8,.2,1) both}
.dir-d .d-pannello::after{content:"";position:absolute;right:28px;top:0;bottom:0;width:6px;background:var(--gesso);opacity:.9}
.dir-d .d-logo{position:absolute;left:96px;top:54px;width:360px}
.dir-d .d-logo-svg{display:block;width:100%;height:auto}

.dir-d .d-voci{position:absolute;left:96px;top:256px;display:grid;gap:16px;justify-items:start}
.dir-d .d-gioca{position:relative;width:804px;height:204px;margin-bottom:10px;background:var(--lime);color:var(--oltre);display:flex;align-items:stretch;
  transition:transform .16s ease-out,outline-color .16s;outline:6px solid transparent;outline-offset:10px;animation:d-svela-g .5s .15s cubic-bezier(.2,.8,.2,1) both}
.dir-d .d-gioca .testo{flex:1;display:flex;flex-direction:column;justify-content:center;padding:6px 0 0 40px}
.dir-d .d-gioca .play{width:190px;flex:none;display:grid;place-items:center;color:var(--oltre)}
.dir-d .d-gioca .play svg{width:112px;height:112px}
.dir-d .d-gioca .txt{font:700 142px/.8 var(--d);letter-spacing:.005em}
.dir-d .d-gioca .sub{font:800 26px/1 var(--t);text-transform:uppercase;letter-spacing:.09em;margin-top:20px}
.dir-d .d-gioca.fuoco{outline-color:var(--gesso)}

.dir-d .d-voce{position:relative;isolation:isolate;display:flex;align-items:center;gap:20px;padding:0 26px;color:var(--gesso);outline:5px solid transparent;outline-offset:6px;transition:color .16s,outline-color .16s}
.dir-d .d-gesso{position:absolute;left:0;top:0;z-index:-1;overflow:visible}
.dir-d .d-gesso rect{fill:var(--notte);stroke:var(--gesso);stroke-width:6;stroke-dasharray:100 100;stroke-dashoffset:0;transition:fill .16s;animation:d-traccia .7s cubic-bezier(.4,0,.2,1) both}
.dir-d .d-voce .ic{display:grid;place-items:center;flex:none}
.dir-d .d-voce .ic svg{width:48px;height:48px}
.dir-d .d-voce .txt{font:700 64px/1 var(--d);letter-spacing:.01em;padding-top:2px;white-space:nowrap}
.dir-d .d-voce.pic{gap:14px;padding:0 18px}
.dir-d .d-voce.pic .ic svg{width:38px;height:38px}
.dir-d .d-voce.pic .txt{font-size:44px}
.dir-d .d-voce.fuoco{color:var(--oltre);outline-color:var(--gesso)}
.dir-d .d-voce.fuoco .d-gesso rect{fill:var(--gesso)}
.dir-d .d-griglia{display:grid;grid-template-columns:304px 304px;gap:16px;margin-top:8px}
.dir-d .d-voci > :nth-child(2) rect{animation-delay:.25s}.dir-d .d-voci > :nth-child(3) rect{animation-delay:.32s}
.dir-d .d-griglia > :nth-child(1) rect{animation-delay:.4s}.dir-d .d-griglia > :nth-child(2) rect{animation-delay:.46s}
.dir-d .d-griglia > :nth-child(3) rect{animation-delay:.52s}.dir-d .d-griglia > :nth-child(4) rect{animation-delay:.58s}

.dir-d .d-piede{position:absolute;left:96px;bottom:54px;display:flex;align-items:center;gap:34px}
.dir-d .d-voce.opz{gap:14px;padding:0 22px}
.dir-d .d-voce.opz .ic svg{width:40px;height:40px;--icona-fondo:var(--oltre)}
.dir-d .d-voce.opz.fuoco .ic svg{--icona-fondo:var(--gesso)}
.dir-d .d-voce.opz .txt{font-size:42px}
.dir-d .d-piede .d-voce rect{animation-delay:.64s}
.dir-d .d-stato{display:flex;align-items:center;gap:14px;font:700 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em}
.dir-d .d-stato .pt{width:18px;height:18px;border-radius:50%;background:var(--lime)}

.dir-d .d-record{position:absolute;right:96px;top:54px;display:grid;grid-template-columns:auto auto;align-items:end;column-gap:10px;background:var(--oltre);color:var(--gesso);
  padding:14px 26px 16px 24px;border-bottom:8px solid var(--terra);animation:d-svela .45s .5s both}
.dir-d .d-record .h{grid-column:1/3;font:800 22px/1 var(--t);text-transform:uppercase;letter-spacing:.1em;margin-bottom:8px}
.dir-d .d-record b{font:700 92px/.86 var(--d)}
.dir-d .d-record .u{font:700 36px/1 var(--d);padding-bottom:4px}
.dir-d .d-nome{position:absolute;right:96px;bottom:54px;animation:d-svela .45s .6s both}
.dir-d .d-nome b{display:block;font:700 64px/1 var(--d);letter-spacing:.04em;color:var(--oltre);background:var(--gesso);padding:8px 24px 6px;border-left:12px solid var(--terra)}

@keyframes d-traccia{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
@keyframes d-svela{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes d-svela-g{from{clip-path:inset(-24px 100% -24px -24px)}to{clip-path:inset(-24px -24px -24px -24px)}}
@keyframes d-apri{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
#tv.dir-d.ridotto *{animation:none!important;transition:none!important}
.dir-d .d-cur{width:54px;height:54px;margin:-27px 0 0 -27px}
.dir-d .d-cur svg{display:block;width:100%;height:100%}

/* scheda */
.dir-d .campione{zoom:.42;background:var(--oltre);padding:26px 30px}
.dir-d .campione *{animation:none!important}
.dir-d .campione .d-gioca{width:744px}
.dir-d .tipo-d{font:700 116px/.9 var(--d);color:var(--oltre)}
.dir-d .tipo-t{font:600 26px/1.35 var(--t)}
.dir-d .tipo-e{font:700 18px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;opacity:.7}
.dir-d .ico-scheda{display:grid;place-items:center;width:72px;height:72px;background:var(--oltre);color:var(--gesso)}
.dir-d .ico-scheda svg{width:44px;height:44px;--icona-fondo:var(--oltre)}
`;

const CURSORE = `<div class="d-cur"><svg viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="22" fill="${C.lime}" stroke="${C.oltre}" stroke-width="5"/>
  <path d="M13.5 15 C21.5 21.5 21.5 32.5 13.5 39 M40.5 15 C32.5 21.5 32.5 32.5 40.5 39" fill="none" stroke="${C.gesso}" stroke-width="3.4"/></svg></div>`;

// ---------- scena: terra battuta, muro bianco basso, pini a ombrello e cipressi, sole del pomeriggio ----------
function luci(THREE, g){
  g.add(new THREE.HemisphereLight('#DCEBFA', '#C98A5E', 1.05));
  const k = new THREE.DirectionalLight('#FFE9C8', 2.7);
  k.position.set(-9, 12, 12); k.target.position.set(0, 0, 3); g.add(k, k.target);
  k.castShadow = true; k.shadow.mapSize.set(2048, 2048);
  const s = k.shadow.camera; s.left = -15; s.right = 15; s.top = 15; s.bottom = -15; s.near = 1; s.far = 60; s.updateProjectionMatrix();
  k.shadow.bias = -0.0004; k.shadow.normalBias = 0.03;
  g.userData.soleD = k;
}

function extra(THREE, ctx){
  const { scene: g, camera, renderer, LUNGO } = ctx;
  renderer.shadowMap.enabled = true;
  // obiettivo decentrato: il campo si compone nella parte di schermo libera a destra del pannello
  camera.setViewOffset(1920, 1080, -390, 0, 1920, 1080);
  const ris = [];
  const tieni = x => (ris.push(x), x);
  const mat = (c, o = {}) => tieni(new THREE.MeshLambertMaterial({ color: c, ...o }));
  const mesh = (geo, m, x, y, z) => { const o = new THREE.Mesh(tieni(geo), m); o.position.set(x, y, z); g.add(o); return o; };

  // terreno oltre il campo (erba secca d'estate) fino all'orizzonte
  const prato = mesh(new THREE.PlaneGeometry(400, 300), mat('#B9A86C'), 0, -0.02, -110); prato.rotation.x = -Math.PI/2; prato.receiveShadow = true;
  // muro bianco basso con la cimasa blu oltremare
  const zm = -LUNGO/2 - 8.5;
  const muro = mesh(new THREE.BoxGeometry(46, 1.15, 0.45), mat(C.gesso), 0, 0.575, zm); muro.receiveShadow = true;
  mesh(new THREE.BoxGeometry(46.2, 0.14, 0.55), mat(C.oltre), 0, 1.2, zm);
  // pineta lontana sull'orizzonte (pini a ombrello: chioma piatta a facce) e qualche cipresso dietro il muro
  const tronco = mat('#6E4C36'), chiome = [mat('#3F6E45', { flatShading: true }), mat('#335E3C', { flatShading: true })], cipresso = mat('#2F5537', { flatShading: true });
  const geoT = tieni(new THREE.CylinderGeometry(0.2, 0.3, 1, 5, 1, true)), geoI = tieni(new THREE.IcosahedronGeometry(1, 0)), geoK = tieni(new THREE.ConeGeometry(1, 1, 6, 1, true));
  const pino = (x, z, h, r, m) => {
    const t = new THREE.Mesh(geoT, tronco); t.scale.set(r*0.35, h, r*0.35); t.position.set(x, h/2, z); g.add(t);
    for (const [dx, dy, dz, s] of [[0, 0.2, 0, 1], [(x % 2 ? -0.6 : 0.6), 0.02, 0.1, 0.62]]){
      const c = new THREE.Mesh(geoI, m); c.scale.set(r*s, r*0.36*s, r*0.85*s); c.position.set(x + dx*r, h + dy*r, z + dz*r); c.rotation.y = x*0.7 + dx; g.add(c);
    }
  };
  for (let i = 0; i < 10; i++){ const x = -34 + i*7.6 + Math.sin(i*2.3)*1.6, z = -120 - Math.cos(i*1.7)*7; pino(Math.round(x), z, 4.2 + (i*7 % 5)*0.35, 4.6 + (i*5 % 4)*0.5, chiome[i % 2]); }
  const cip = (x, z, h) => { const c = new THREE.Mesh(geoK, cipresso); c.scale.set(0.7, h, 0.7); c.position.set(x, h/2, z); g.add(c); };
  [[-6.4, -30, 4.6], [-5.4, -30.4, 5.4], [-4.5, -30.1, 4.2], [6.6, -31, 5], [7.5, -31.3, 4.4]].forEach(a => cip(...a));
  const sole = g.parent?.children.find(o => o.userData?.soleD)?.userData.soleD, tv = document.querySelector('#tv');
  const base = sole?.position.clone();
  return {
    update(dt, t){   // il sole si sposta appena: le ombre respirano
      if (!sole || tv?.classList.contains('ridotto')) return;
      sole.position.set(base.x + Math.sin(t*0.07)*1.6, base.y, base.z + Math.cos(t*0.05)*0.8);
    },
    dispose(){ camera.clearViewOffset(); ris.forEach(r => r.dispose()); },
  };
}

const icone = ['gioca', 'indue', 'sfida', 'allenamento', 'minigiochi', 'spogliatoio', 'classifiche', 'opzioni', 'telefono']
  .map(n => `<span class="ico-scheda">${ic(n)}</span>`).join('');

export default {
  id: 'd', nome: 'Terra',
  idea: 'La terra rossa d\'estate, al sole: le voci tracciate come righe di gesso su un pannello blu, l\'Italia detta piano.',
  font: 'family=Antonio:wght@600;700&family=Manrope:wght@500;600;700;800',
  css, logo, menu,
  fondo: '<div class="d-cielo"></div>',
  cursore: CURSORE,
  scena: {
    sfondo: null, ambiente: 'campo', luci, ombre: true, esposizione: 1.0, materiale: 'vero',
    campo: { superficie: C.terra, fuori: '#B95A30', linee: C.gesso, rete: '#2E3F35', pali: '#2E3F35', nastro: C.gesso, grana: 1, margine: 18 },
    nebbia: { colore: '#E3EAE6', vicino: 45, lontano: 230 },
    extra,
    attori: [
      { id: 'bicolore', x: 0.55, z: 13.8, ry: -0.42, stato: 'eroe' },
      { id: 'codini', x: -1.6, z: -8.6, ry: 0.12, stato: 'palleggio' },
    ],
    camera: { pos: [0.2, 1.6, 22.8], look: [0.2, 0.28, 6], fov: 18 },
    parallasse: 0.1, deriva: { ampiezza: 0.06, velocita: 0.12 }, racchetta: C.oltre, palla: C.lime,
  },
  scheda: {
    fondo: C.gesso, inchiostro: C.oltre, fondoLogo: C.oltre,
    loghi: `<div style="width:230px">${logo('mono')}</div><span class="tipo-e">Versione a un colore</span>`,
    palette: [
      { nome: 'Terra', hex: C.terra, ruolo: 'campo, filetti' },
      { nome: 'Terra scura', hex: C.scura, ruolo: 'fuori campo, ombre' },
      { nome: 'Gesso', hex: C.gesso, ruolo: 'righe, testo sul blu' },
      { nome: 'Oltremare', hex: C.oltre, ruolo: 'pannello, testo sul chiaro' },
      { nome: 'Lime', hex: C.lime, ruolo: 'solo GIOCA e la pallina' },
      { nome: 'Pino', hex: C.pino, ruolo: 'alberi della scena' },
      { nome: 'Tricolore', hex: C.verde, ruolo: 'solo il filetto del logo' },
    ],
    caratteri: `<div class="tipo-d">GIOCA · 121 km/h</div><div class="tipo-e">Antonio · grassetto · voci, logo, numeri</div>
      <div class="tipo-t">Contro il computer · Telefono collegato · Record di oggi</div><div class="tipo-e">Manrope · medio e grassetto · etichette</div>`,
    componenti: `<div class="campione"><div class="d-gioca"><span class="testo"><span class="txt">GIOCA</span><span class="sub">Contro il computer</span></span><span class="play">${icona('gioca', 'pieno')}</span></div></div>
      <div class="campione">${voce('In due qui', 'IN DUE QUI', 624, 100)}</div>
      <div class="campione">${voce('Sfida un amico', 'A FUOCO', 624, 100, 'fuoco')}</div>
      <div class="campione" style="background:transparent;padding:0"><div class="d-record" style="position:static"><span class="h">Record di oggi</span><b>121</b><span class="u">km/h</span></div></div>`,
    icone,
    superfici: 'Due materie: il blu oltremare pieno del pannello e la terra battuta del campo, con la sua grana. Le righe sono gesso: 6 px, angoli vivi, nessun arrotondamento. Il sole fa ombre vere sulla terra. Il tricolore compare una volta sola, come filetto sotto il logo; il resto dell\'Italia lo dicono i pini e la luce.',
    movimento: 'All\'avvio le righe di gesso si tracciano una dopo l\'altra, come un segnalinee; il pannello e il blocco GIOCA si aprono da sinistra. La voce a fuoco si riempie di gesso e prende una seconda riga intorno, come il corridoio del doppio. In scena il sole si sposta appena e la camera respira.',
    telefono: { bg: C.oltre, ink: C.gesso, pad: C.terra, padInk: C.gesso, ind: C.gesso, indInk: C.oltre, acc: C.lime, accInk: C.oltre, font: TESTO, r: '0px', rPiccolo: '0px',
      titolo: `700 40px/0.95 ${DISPLAY}`, ombra: `inset 0 0 0 4px ${C.gesso}`, logo: `<div style="width:70px">${logo("menu")}</div>`,
      icona: `<div style="width:54px;height:54px">${CURSORE.replace('class="d-cur"', 'class="d-cur" style="margin:0"')}</div>` },
  },
  descrizione: {
    concetto: 'Un campo in terra rossa d\'estate, al sole del pomeriggio. Il menu è un pannello blu oltremare con le voci tracciate come righe di gesso. L\'Italia c\'è, ma detta piano: la terra, i pini a ombrello, un filetto tricolore sotto il logo.',
    distintivi: 'Logo come un campo in pianta disegnato a gesso, con SUPER e SHOT nelle due metà e la pallina sulla riga; voci come riquadri di gesso che si riempiono al fuoco; GIOCA lime che esce dal pannello verso il campo; il record di velocità come il tabellone del servizio.',
    carattere: 'Caldo, solare, adulto. Grafico più che spettacolare: due colori forti, il gesso e la luce del sole.',
    riusciti: 'Il contrasto tra blu e terra si legge da lontano e non somiglia a nessun altro gioco di tennis. Le voci di gesso sono un\'idea solo del tennis e restano sobrie. Il campo con le ombre vere dà profondità senza effetti.',
    limiti: 'Il pannello pieno occupa quasi metà dello schermo: va tenuto essenziale perché non sembri una barra laterale. La terra con le ombre vere costa più di un fondo piatto: sulle TV deboli le ombre vanno spente. Senza la pallina lime la palette sarebbe tutta calda.',
    riferimenti: [
      { titolo: 'Tennis Court, Harsh Maan (A01)', url: 'https://www.artstation.com/artwork/DLeNRy' },
      { titolo: 'AI Tennis Court Booking, Imran Jakir (D40)', url: 'https://dribbble.com/shots/27866690-AI-Tennis-Court-Booking-Sports-Venue-Mobile-App-UI' },
      { titolo: 'Tennis Player, poster (pin-A072)', url: 'https://www.pinterest.com/pin/703406035593257043/' },
    ],
  },
};
