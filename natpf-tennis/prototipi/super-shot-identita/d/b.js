// B · Pianta — il campo visto dall'alto è la griglia del menu: ogni voce sta in un rettangolo del campo, i personaggi sono
// pedine che corrono nel rettangolo scelto. Il campo è disegnato in SVG con la stessa camera della scena 3D (righe nitide
// che si tracciano all'avvio), i personaggi 3D ci stanno sopra. Riferimenti: pin-A050, pin-A056, I01 (Thwack), A03.
import { icona } from '../icone.js';

const C = { fuori: '#0F5E52', campo: '#14806C', riga: '#FFFFFF', scuro: '#0A3B33', lime: '#C8F031', corallo: '#FF6A4A', rete: '#0B2622', chiaro: '#E4F2EE' };
const DISPLAY = "'Bricolage Grotesque', 'Arial Narrow', sans-serif", TESTO = "'Instrument Sans', 'Segoe UI', sans-serif";

// ---------- camera e proiezione (identiche a quelle di scena.js: lookAt + prospettiva) ----------
const CAM = (() => { const th = 64*Math.PI/180, D = 78.25, look = [-1.05, 0, 0]; return { pos: [look[0] + D*Math.cos(th), D*Math.sin(th), 0], look, fov: 10 }; })();
function P(x, z, y = 0){
  const [ex, ey, ez] = CAM.pos, [tx, ty, tz] = CAM.look;
  let zx = ex - tx, zy = ey - ty, zz = ez - tz; const zl = Math.hypot(zx, zy, zz); zx /= zl; zy /= zl; zz /= zl;
  let xx = zz, xz = -zx; const xl = Math.hypot(xx, xz); xx /= xl; xz /= xl;
  const yx = zy*xz, yy = zz*xx - zx*xz, yz = -zy*xx;
  const dx = x - ex, dy = y - ey, dz = z - ez;
  const cx = dx*xx + dz*xz, cy = dx*yx + dy*yy + dz*yz, cz = dx*zx + dy*zy + dz*zz;
  const t = Math.tan(CAM.fov*Math.PI/360);
  return [((cx/-cz)/(t*16/9) + 1)/2*1920, (1 - (cy/-cz)/t)/2*1080];
}
const f = n => Math.round(n*10)/10;
const pt = (x, z, y) => P(x, z, y).map(f).join(',');
// x: attraverso il campo (negativo = lontano, in alto); z: lungo il campo (positivo = metà sinistra)
const L2 = 11.885, W2 = 5.485, S2 = 4.115, SV = 6.40;
const ZONE = [
  { voce: 'Gioca', x: [-S2, S2], z: [SV, L2] },
  { voce: 'In due qui', x: [-S2, 0], z: [0, SV], icona: 'indue' },
  { voce: 'Sfida un amico', x: [0, S2], z: [0, SV], icona: 'sfida' },
  { voce: 'Allenamento', x: [-S2, 0], z: [-SV, 0], icona: 'allenamento' },
  { voce: 'Minigiochi', x: [0, S2], z: [-SV, 0], icona: 'minigiochi' },
  { voce: 'Spogliatoio', x: [-S2, 0], z: [-L2, -SV], icona: 'spogliatoio' },
  { voce: 'Classifiche', x: [0, S2], z: [-L2, -SV], icona: 'classifiche' },
  { voce: 'Opzioni', x: [S2, W2], z: [-L2, -SV], icona: 'opzioni' },
];
const poli = (x, z, k = 0) => [[x[0] + k, z[1] - k], [x[0] + k, z[0] + k], [x[1] - k, z[0] + k], [x[1] - k, z[1] - k]].map(([a, b]) => pt(a, b)).join(' ');
// riquadro dritto contenuto nel trapezio proiettato
function box(x, z){
  const tl = P(x[0], z[1]), tr = P(x[0], z[0]), bl = P(x[1], z[1]), br = P(x[1], z[0]);
  const l = Math.max(tl[0], bl[0]), r = Math.min(tr[0], br[0]), t = Math.max(tl[1], tr[1]), b = Math.min(bl[1], br[1]);
  return { l: f(l), t: f(t), w: f(r - l), h: f(b - t) };
}
// lo stesso, ristretto all'area sicura della TV (96 px ai lati)
function boxSicuro(x, z, m = 96){ const b = box(x, z), l = Math.max(b.l, m), r = Math.min(b.l + b.w, 1920 - m); return { ...b, l, w: f(r - l) }; }
// dove corre la pedina per ogni voce: [attore, x, z]
const POSTO = {
  'Gioca': [0, 3.55, 9.3], 'In due qui': [0, -0.1, 3.0], 'Sfida un amico': [0, 3.85, 3.0],
  'Allenamento': [1, -0.1, -3.0], 'Minigiochi': [1, 3.85, -3.0], 'Spogliatoio': [1, -0.1, -9.3], 'Classifiche': [1, 3.85, -9.3],
};

// ---------- campo in SVG (sta nel fondo, dietro i personaggi) ----------
function campoSVG(){
  const righe = [];
  const seg = (x1, z1, x2, z2, cl = '') => righe.push(`<path class="b-riga ${cl}" pathLength="1" d="M${pt(x1, z1)} L${pt(x2, z2)}"/>`);
  seg(-W2, L2, -W2, -L2, 'b-r1'); seg(W2, L2, W2, -L2, 'b-r1'); seg(-W2, L2, W2, L2, 'b-r1'); seg(-W2, -L2, W2, -L2, 'b-r1');
  seg(-S2, L2, -S2, -L2, 'b-r2'); seg(S2, L2, S2, -L2, 'b-r2');
  seg(-S2, SV, S2, SV, 'b-r3'); seg(-S2, -SV, S2, -SV, 'b-r3'); seg(0, SV, 0, -SV, 'b-r3');
  seg(0, L2, 0, L2 - 0.3, 'b-r3'); seg(0, -L2, 0, -L2 + 0.3, 'b-r3');
  const zone = ZONE.filter(z => z.voce !== 'Gioca').map(z => `<polygon class="b-z" data-z="${z.voce}" points="${poli(z.x, z.z)}"/>`).join('');
  const cornici = ZONE.map(z => `<polygon class="b-cornice${z.voce === 'Gioca' ? ' g' : ''}" data-z="${z.voce}" points="${poli(z.x, z.z, z.voce === 'Gioca' ? 0.3 : 0)}"/>`).join('');
  const g = ZONE[0];
  const reteA = P(-W2 - 0.45, 0, 1.07), reteB = P(W2 + 0.45, 0, 0);
  return `<svg class="b-campo" viewBox="0 0 1920 1080" aria-hidden="true">
    <polygon class="b-sup" points="${poli([-W2, W2], [-L2, L2])}"/>
    ${zone}
    <polygon class="b-z-gioca" points="${poli(g.x, g.z)}"/>
    <g class="b-righe">${righe.join('')}</g>
    ${cornici}
    <g class="b-rete"><path d="M${f(reteA[0])},${f(reteA[1])} L${f(reteB[0])},${f(reteB[1])}"/><circle cx="${f(reteA[0])}" cy="${f(reteA[1])}" r="9"/><circle cx="${f(reteB[0])}" cy="${f(reteB[1])}" r="9"/></g>
  </svg>`;
}
// icone dipinte sul campo (bianche, in basso a sinistra di ogni rettangolo)
function iconeCampo(){
  return ZONE.filter(z => z.icona && z.voce !== 'Opzioni').map(z => {
    const b = boxSicuro(z.x, z.z);
    return `<span class="b-dipinta" data-z="${z.voce}" style="left:${f(b.l + 22)}px;top:${f(b.t + b.h - 86)}px">${icona(z.icona, 'linea', { tratto: 3 })}</span>`;
  }).join('');
}

function logo(v = 'menu'){
  const mono = v === 'mono';
  const riga = mono ? C.scuro : '#fff', acc = mono ? C.scuro : C.lime;
  const S = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" fill="${riga}" font-family="${DISPLAY}" font-weight="800" font-size="${s}" style="font-stretch:75%">S</text>`;
  const marchio = (ox, oy) => `<g transform="translate(${ox} ${oy})">
      <rect x="4" y="4" width="196" height="112" fill="none" stroke="${riga}" stroke-width="7"/>
      <path d="M102 -8 V128" stroke="${riga}" stroke-width="9"/>
      <circle cx="102" cy="-8" r="7" fill="${riga}"/><circle cx="102" cy="128" r="7" fill="${riga}"/>
      ${S(53, 94, 90)}${S(151, 94, 90)}
      <circle cx="128" cy="24" r="9" fill="${acc}"/>
    </g>`;
  const parola = (x, y, s, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${riga}" font-family="${DISPLAY}" font-weight="800" font-size="${s}" letter-spacing="1" style="font-stretch:75%">SUPER SHOT</text>`;
  if (v === 'menu') return `<svg class="b-logo-svg" viewBox="0 0 600 132" role="img" aria-label="Super Shot">${marchio(4, 6)}${parola(236, 94, 80)}</svg>`;
  if (v === 'piccolo') return `<svg class="b-logo-svg" viewBox="0 0 208 140" role="img" aria-label="Super Shot">${marchio(2, 10)}</svg>`;
  return `<svg class="b-logo-svg b-logo-${v}" viewBox="0 0 300 236" role="img" aria-label="Super Shot">${marchio(48, 8)}${parola(150, 222, 76, 'middle')}</svg>`;
}

const ic = n => icona(n, 'linea', { tratto: 3 });

function menu(){
  const zone = ZONE.map(z => {
    const b = boxSicuro(z.x, z.z);
    if (z.voce === 'Gioca') return `<div class="b-zona b-gioca" data-t data-primo data-voce="Gioca" style="left:${b.l}px;top:${b.t}px;width:${b.w}px;height:${b.h}px">
        <span class="ic">${icona('gioca', 'pieno')}</span><span class="txt">GIOCA</span><span class="sub">Contro il computer</span><i class="pt"></i></div>`;
    if (z.voce === 'Opzioni') return `<div class="b-zona b-opz" data-t data-voce="Opzioni" style="left:${b.l}px;top:${b.t}px;width:${b.w}px;height:${b.h}px">
        <span class="b-tag piccola"><span class="ic">${ic('opzioni')}</span>OPZIONI<i class="pt"></i></span></div>`;
    return `<div class="b-zona" data-t data-voce="${z.voce}" style="left:${b.l}px;top:${b.t}px;width:${b.w}px;height:${b.h}px">
        <span class="b-tag">${z.voce.toUpperCase()}<i class="pt"></i></span></div>`;
  }).join('');
  const st = boxSicuro([-W2, -S2], [-L2, -0.6]);    // corridoio in alto, metà destra
  const ric = boxSicuro([-W2, -S2], [0.6, L2]);     // corridoio in alto, metà sinistra
  const ind = boxSicuro([S2, W2], [0.6, L2]);       // corridoio in basso, metà sinistra
  return `<div class="b-ui">
    <div class="b-logo">${logo('menu')}</div>
    ${zone}
    <div class="b-stato" style="left:${st.l}px;top:${st.t}px;width:${st.w}px;height:${st.h}px"><span class="pt"></span>Telefono collegato</div>
    <div class="b-piede" style="left:${ind.l}px;top:${ind.t}px;height:${ind.h}px">${icona('telefono', 'linea', { tratto: 3 })}Punta e tocca per scegliere</div>
    <div class="b-piede ric" style="left:${ric.l}px;top:${ric.t}px;height:${ric.h}px">Tieni premuto per ricentrare</div>
  </div>`;
}

const fuochi = ZONE.map(z => `.dir-b[data-fuoco="${z.voce}"] .b-z[data-z="${z.voce}"]{fill:rgba(255,255,255,.13)}
.dir-b[data-fuoco="${z.voce}"] .b-cornice[data-z="${z.voce}"]{opacity:1}
.dir-b[data-fuoco="${z.voce}"] .b-dipinta[data-z="${z.voce}"]{color:var(--lime)}`).join('\n');

const css = `
.dir-b{--fuori:${C.fuori};--campo:${C.campo};--riga:${C.riga};--scuro:${C.scuro};--lime:${C.lime};--corallo:${C.corallo};--rete:${C.rete};--d:${DISPLAY};--t:${TESTO}}
#tv.dir-b{background:var(--fuori)}
.dir-b .b-fondo{position:absolute;inset:0;background:var(--fuori)}
.dir-b .b-campo{position:absolute;inset:0;width:1920px;height:1080px}
.dir-b .b-sup{fill:var(--campo)}
.dir-b .b-z{fill:transparent;transition:fill .18s}
.dir-b .b-z-gioca{fill:var(--lime);animation:b-appare .4s .55s both}
.dir-b .b-cornice{fill:none;stroke:var(--lime);stroke-width:12;stroke-linejoin:miter;opacity:0;transition:opacity .15s}
.dir-b .b-cornice.g{stroke:var(--scuro);stroke-width:12}
.dir-b .b-riga{fill:none;stroke:var(--riga);stroke-width:6;stroke-linecap:square;stroke-dasharray:1;stroke-dashoffset:0;animation:b-traccia .7s cubic-bezier(.3,.7,.2,1) both}
.dir-b .b-r1{stroke-width:7}
.dir-b .b-r2{animation-delay:.2s}.dir-b .b-r3{animation-delay:.38s}
.dir-b .b-rete path{stroke:var(--rete);stroke-width:12}
.dir-b .b-rete circle{fill:var(--rete)}
.dir-b .b-dipinta{position:absolute;width:64px;height:64px;color:#fff;transition:color .15s;animation:b-appare .4s .7s both}
.dir-b .b-dipinta svg{width:64px;height:64px}
@keyframes b-traccia{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes b-appare{from{opacity:0}to{opacity:1}}

.dir-b .b-ui{position:absolute;inset:0;font-family:var(--t);color:var(--scuro)}
.dir-b .b-logo{position:absolute;left:96px;top:62px;width:590px}
.dir-b .b-logo-svg{display:block;width:100%;height:auto}
.dir-b .b-stato{position:absolute;display:flex;white-space:nowrap;align-items:center;justify-content:flex-end;gap:14px;padding-right:12px;color:#fff;font:700 26px/1 var(--t);letter-spacing:.05em;text-transform:uppercase}
.dir-b .b-stato .pt{width:18px;height:18px;border-radius:50%;background:var(--lime);box-shadow:0 0 0 4px var(--scuro)}
.dir-b .b-piede{position:absolute;display:flex;align-items:center;gap:12px;padding-left:4px;color:#fff;font:600 26px/1 var(--t);white-space:nowrap}
.dir-b .b-piede svg{width:30px;height:30px}
.dir-b .b-piede.ric{color:#CFE6E0}

.dir-b .b-zona{position:absolute;display:flex;justify-content:center;align-items:flex-start;padding-top:20px}
.dir-b .b-tag{position:relative;display:inline-flex;align-items:center;gap:14px;height:80px;padding:6px 22px 0;background:#fff;color:var(--scuro);
  font:800 60px/1 var(--d);font-stretch:75%;letter-spacing:.005em;white-space:nowrap;box-shadow:inset 0 0 0 0 var(--scuro);
  transition:transform .14s ease-out,background .14s,box-shadow .14s;animation:b-posa .32s cubic-bezier(.2,.8,.2,1) both}
.dir-b .b-tag .pt,.dir-b .b-gioca .pt{position:absolute;left:-13px;top:-13px;width:26px;height:26px;border-radius:50%;background:var(--corallo);box-shadow:0 0 0 5px #fff;opacity:0;transition:opacity .12s}
.dir-b .b-zona.fuoco .b-tag{background:var(--lime);box-shadow:inset 0 0 0 7px var(--scuro),9px 9px 0 var(--scuro);transform:translate(-6px,-6px)}
.dir-b .b-zona.fuoco .pt{opacity:1}
.dir-b .b-tag.piccola{height:74px;padding:4px 22px 0 16px;font-size:44px;gap:12px}
.dir-b .b-tag.piccola .ic{display:grid;place-items:center;margin-top:-4px}
.dir-b .b-tag.piccola svg{width:38px;height:38px;--icona-fondo:#fff}
.dir-b .b-zona.fuoco .b-tag.piccola svg{--icona-fondo:var(--lime)}
.dir-b .b-opz{padding-top:0;align-items:center;justify-content:flex-end;padding-right:0}

.dir-b .b-gioca{flex-direction:column;justify-content:flex-start;align-items:flex-start;padding:40px 0 0 34px;color:var(--scuro);animation:b-appare .4s .6s both}
.dir-b .b-gioca .ic{display:grid;place-items:center;width:72px;height:72px;background:var(--scuro);color:var(--lime);margin-bottom:18px;transition:transform .14s}
.dir-b .b-gioca .ic svg{width:42px;height:42px}
.dir-b .b-gioca .txt{font:800 150px/.8 var(--d);font-stretch:75%;letter-spacing:-.01em;margin-left:-6px;transition:transform .14s}
.dir-b .b-gioca .sub{font:700 30px/1.1 var(--t);letter-spacing:.01em;margin-top:14px;white-space:nowrap;transition:transform .14s}
.dir-b .b-gioca .pt{left:20px;top:18px}
.dir-b .b-gioca.fuoco .txt,.dir-b .b-gioca.fuoco .sub,.dir-b .b-gioca.fuoco .ic{transform:translateX(10px)}
.dir-b .b-zona.premuto .b-tag{transform:translate(0,0);box-shadow:inset 0 0 0 7px var(--scuro)}
@keyframes b-posa{from{clip-path:inset(-40px 100% -40px -40px)}to{clip-path:inset(-40px -40px -40px -40px)}}
.dir-b .b-zona:nth-child(3) .b-tag{animation-delay:.75s}.dir-b .b-zona:nth-child(4) .b-tag{animation-delay:.8s}
.dir-b .b-zona:nth-child(5) .b-tag{animation-delay:.85s}.dir-b .b-zona:nth-child(6) .b-tag{animation-delay:.9s}
.dir-b .b-zona:nth-child(7) .b-tag{animation-delay:.95s}.dir-b .b-zona:nth-child(8) .b-tag{animation-delay:1s}
.dir-b .b-zona:nth-child(9) .b-tag{animation-delay:1.05s}
${fuochi}
#tv.dir-b.ridotto *{animation:none!important;transition:none!important}

.dir-b .b-cur{position:relative;width:44px;height:44px;margin:-22px 0 0 -22px}
.dir-b .b-cur .om{position:absolute;left:12px;top:16px;width:44px;height:40px;border-radius:50%;background:rgba(4,30,26,.5)}
.dir-b .b-cur svg{position:absolute;inset:0;width:44px;height:44px}

/* scheda */
.dir-b .campione{zoom:.42}
.dir-b .campione .b-tag,.dir-b .campione .b-gioca{animation:none}
.dir-b .campione .b-zona{position:relative;padding:14px}
.dir-b .campione .b-gioca{width:360px;height:420px;background:var(--lime);padding:40px 0 0 34px}
.dir-b .tipo-d{font:800 132px/.9 var(--d);font-stretch:75%}
.dir-b .tipo-n{font:800 64px/1 var(--d);font-stretch:75%}
.dir-b .tipo-t{font:500 26px/1.35 var(--t)}
.dir-b .tipo-e{font:700 18px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;opacity:.75}
.dir-b .ico-scheda{display:grid;place-items:center;width:72px;height:72px;background:var(--campo);color:#fff;box-shadow:inset 0 0 0 3px #fff, 0 0 0 2px var(--campo)}
.dir-b .ico-scheda svg{width:46px;height:46px}
.dir-b .mini-campo{width:100%;max-width:520px;display:block}
`;

const icone = ['gioca', 'indue', 'sfida', 'allenamento', 'minigiochi', 'spogliatoio', 'classifiche', 'opzioni', 'telefono']
  .map(n => `<span class="ico-scheda">${ic(n)}</span>`).join('');

// campione del campo per la scheda: la stessa griglia vista dritta, con le voci al loro posto
const miniCampo = `<svg class="mini-campo" viewBox="0 0 520 260" aria-label="Griglia del menu nel campo">
  <rect width="520" height="260" fill="${C.fuori}"/><rect x="24" y="22" width="472" height="216" fill="${C.campo}"/>
  <rect x="24" y="49" width="109" height="162" fill="${C.lime}"/>
  <g fill="none" stroke="#fff" stroke-width="3"><rect x="24" y="22" width="472" height="216"/><path d="M24 49 H496 M24 211 H496 M133 49 V211 M387 49 V211 M133 130 H387"/></g>
  <path d="M260 14 V246" stroke="${C.rete}" stroke-width="5"/>
  <g font-family="${TESTO}" font-weight="700" font-size="11" fill="#fff" text-anchor="middle">
    <text x="78" y="134" fill="${C.scuro}">GIOCA</text><text x="196" y="94">IN DUE QUI</text><text x="196" y="174">SFIDA UN AMICO</text>
    <text x="323" y="94">ALLENAMENTO</text><text x="323" y="174">MINIGIOCHI</text><text x="441" y="94">SPOGLIATOIO</text><text x="441" y="174">CLASSIFICHE</text>
    <text x="441" y="229">OPZIONI</text><text x="441" y="40">TELEFONO</text></g>
  <path d="M387 130 H496" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 4" opacity=".6"/>
</svg>`;

export default {
  id: 'b', nome: 'Pianta',
  idea: 'Il campo visto dall\'alto è la griglia del menu: ogni voce sta in un rettangolo, i personaggi corrono dove punti.',
  font: 'family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600..800&family=Instrument+Sans:wght@500;600;700',
  css, logo, menu,
  fondo: `<div class="b-fondo">${campoSVG()}${iconeCampo()}</div>`,
  cursore: `<div class="b-cur"><i class="om"></i><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="20" fill="${C.lime}" stroke="${C.scuro}" stroke-width="3"/><path d="M8 10 C17 17 17 27 8 34 M36 10 C27 17 27 27 36 34" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg></div>`,
  scena: {
    sfondo: null, ambiente: 'nessuno', luci: 'giorno', esposizione: 1.05, materiale: 'toon', macchia: 0.9,
    attori: [
      { id: 'treccine', x: POSTO.Gioca[1], z: POSTO.Gioca[2], ry: 2.0, stato: 'pronto', scala: 1.85 },
      { id: 'lavanda', x: POSTO.Spogliatoio[1], z: POSTO.Spogliatoio[2], ry: 1.15, stato: 'palleggio', scala: 1.85 },
    ],
    camera: { pos: CAM.pos, look: CAM.look, fov: CAM.fov },
    parallasse: 0, racchetta: C.scuro, palla: C.lime,
  },
  alFuoco(el, { sc }){
    const p = POSTO[el?.dataset.voce]; if (!p) return;
    const [i, x, z] = p;
    sc.sposta(i, x, z, 520);
    sc.stato(i, el.dataset.voce === 'Classifiche' ? 'esulta' : 'pronto');
  },
  scheda: {
    fondo: C.fuori, inchiostro: '#fff', fondoLogo: C.campo,
    loghi: `<div style="width:170px;background:#fff;padding:12px">${logo('mono')}</div><span class="tipo-e">Versione a un colore</span><div style="width:300px">${logo('menu')}</div><span class="tipo-e">Versione orizzontale</span>`,
    palette: [
      { nome: 'Verde campo', hex: C.campo, ruolo: 'campo, superfici' },
      { nome: 'Verde fuori', hex: C.fuori, ruolo: 'fondo, area fuori dal campo' },
      { nome: 'Riga', hex: C.riga, ruolo: 'righe, targhette, testo su verde' },
      { nome: 'Verde scuro', hex: C.scuro, ruolo: 'testo sulle targhette, bordo del fuoco' },
      { nome: 'Lime', hex: C.lime, ruolo: 'solo GIOCA e la voce a fuoco' },
      { nome: 'Corallo', hex: C.corallo, ruolo: 'solo il pallino del fuoco' },
    ],
    caratteri: `<div class="tipo-d">GIOCA</div><div class="tipo-n">SFIDA UN AMICO · 121 KM/H</div><div class="tipo-e">Bricolage Grotesque · larghezza 75 · peso 800 · voci e logo</div>
      <div class="tipo-t">Contro il computer · Telefono collegato · Punta e tocca per scegliere</div><div class="tipo-e">Instrument Sans · 500-700 · etichette e indicazioni</div>`,
    componenti: `<div class="campione"><div class="b-zona b-gioca"><span class="ic">${icona('gioca', 'pieno')}</span><span class="txt">GIOCA</span><span class="sub">Contro il computer</span></div></div>
      <div class="campione"><div class="b-zona"><span class="b-tag">IN DUE QUI</span></div></div>
      <div class="campione"><div class="b-zona fuoco"><span class="b-tag">A FUOCO<i class="pt"></i></span></div></div>
      <div class="campione"><div class="b-zona b-opz" style="padding-top:14px"><span class="b-tag piccola"><span class="ic">${ic('opzioni')}</span>OPZIONI</span></div></div>
      ${miniCampo}`,
    icone,
    superfici: 'Il campo in pianta è la griglia: verde campo dentro le righe, verde più scuro fuori. Righe bianche spesse e nitide, rete come una riga scura. Le voci sono targhette bianche ad angoli vivi posate nei rettangoli; le icone sono dipinte sul campo in bianco. Nessuna sfumatura, nessuna texture: solo superfici piatte e l\'ombra morbida delle pedine.',
    movimento: 'All\'avvio le righe del campo si tracciano dall\'esterno verso l\'interno, poi il fondo campo di GIOCA si riempie di lime e le targhette si posano una dopo l\'altra. Quando punti una voce il suo rettangolo si schiarisce e prende il bordo lime, la targhetta si alza e diventa lime, e la pedina della metà campo corre in quel rettangolo. La camera è ferma: la pianta non si muove.',
    telefono: { bg: C.fuori, ink: '#fff', pad: C.campo, padInk: '#fff', ind: '#fff', indInk: C.scuro, acc: C.lime, accInk: C.scuro, font: TESTO, r: '2px', rPiccolo: '2px',
      titolo: `800 condensed 40px/0.92 ${DISPLAY}`, logo: `<div style="width:56px">${logo('piccolo')}</div>`,
      ombra: 'inset 0 0 0 4px #fff, inset 0 0 0 14px #14806C, inset 0 0 0 17px #fff',
      icona: `<svg width="54" height="54" viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="${C.lime}" stroke="${C.scuro}" stroke-width="3"/><path d="M8 10 C17 17 17 27 8 34 M36 10 C27 17 27 27 36 34" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>` },
  },
  descrizione: {
    concetto: 'Il campo visto dall\'alto diventa la griglia del menu. GIOCA occupa il fondo campo di sinistra, le altre voci stanno nei riquadri del servizio e nel fondo campo di destra. I due personaggi sono pedine sul campo e corrono nel rettangolo della voce che punti.',
    distintivi: 'Logo con il campo in pianta, la rete al centro e una S per metà campo; voci come targhette bianche posate nei rettangoli; GIOCA è un fondo campo lime; icone dipinte sul campo; le righe si tracciano all\'avvio.',
    carattere: 'Ordinato e chiaro, come uno schema di gioco disegnato su una lavagna. Sportivo, calmo, adulto.',
    riusciti: 'La geometria del campo è solo del tennis e ordina il menu senza altri elementi. Si capisce subito cosa scegliere e dove si trova. La pedina che corre conferma la scelta in modo naturale, senza effetti.',
    limiti: 'I personaggi sono piccoli e visti dall\'alto: si riconoscono dal colore più che dal volto. I rettangoli hanno misure fisse, quindi voci più lunghe o voci in più non ci stanno. Il verde pieno su tutto lo schermo è meno vivace di altre direzioni.',
    riferimenti: [
      { titolo: 'Mosaico illustrato di campi sportivi (pin-A050)', url: 'https://www.pinterest.com/pin/571605377727046946/' },
      { titolo: 'Campi sportivi visti dall\'alto (pin-A056)', url: 'https://www.pinterest.com/pin/253820128992285498/' },
      { titolo: 'Thwack, jontopielski (I01)', url: 'https://jontopielski.itch.io/thwack' },
      { titolo: 'Tennis Court Park, Regis Lee (A03)', url: 'https://www.artstation.com/artwork/elQ6Y3' },
    ],
  },
};
