// F · Hub: un hub da gioco vero con un riquadro dominante. Schede in alto, mosaico 1 + 2 + 2, il personaggio in piedi dentro
// il riquadro di GIOCA, sera indaco con un colore per riquadro. Riferimenti: g01 (TopSpin 2K25), g23-g25 (eFootball), g40 (NBA 2K25).
import { icona } from '../icone.js';

const C = { notte: '#17123F', trama: '#221B57', piastra: '#2A2366', palco: '#2B2276', pavimento: '#211963', lime: '#C8F031', ciano: '#1FC7E8', corallo: '#FF4F7B',
  bianco: '#FFFFFF', lilla: '#ABA6E6', tenue: '#CFCBF4' };
const DISPLAY = "'Saira Condensed', 'Arial Narrow', sans-serif", TESTO = "'Saira', 'Segoe UI', sans-serif";
// riquadro principale in coordinate della TV (il canvas della scena si ritaglia qui dentro)
const R = { x: 96, y: 172, w: 1040, h: 652, smusso: 30 };

// Sigla: una S corsiva con due tagli obliqui dentro uno scudo da club con gli angoli smussati, accanto SUPER / SHOT.
function logo(v = 'menu'){
  const mono = v === 'mono';
  const scudo = mono ? C.bianco : C.lime, lettera = C.notte, parola = C.bianco, shot = mono ? C.bianco : C.lime;
  const sigla = `<path d="M12 0 H74 L86 12 V64 L43 100 L0 64 V12 Z" fill="${scudo}"/>
    <text x="45" y="76" text-anchor="middle" fill="${lettera}" font-family="${DISPLAY}" font-weight="800" font-style="italic" font-size="88">S</text>
    <path d="M10 58 L80 22 M14 72 L84 36" stroke="${scudo}" stroke-width="4.5" fill="none"/>`;
  if (v === 'sigla') return `<svg class="f-logo" viewBox="0 0 86 100" role="img" aria-label="Super Shot">${sigla}</svg>`;
  return `<svg class="f-logo f-logo-${v}" viewBox="0 0 236 100" role="img" aria-label="Super Shot">${sigla}
    <text x="104" y="46" fill="${parola}" font-family="${DISPLAY}" font-weight="800" font-style="italic" font-size="54" textLength="126" lengthAdjust="spacingAndGlyphs">SUPER</text>
    <text x="100" y="94" fill="${shot}" font-family="${DISPLAY}" font-weight="800" font-style="italic" font-size="54" textLength="103" lengthAdjust="spacingAndGlyphs">SHOT</text>
  </svg>`;
}

const lin = n => icona(n, 'linea', { tratto: 3.2, punte: 'round' });
const duo = n => icona(n, 'duo');

function menu(){
  const scheda = (nome, voce, ic) => `<div class="f-scheda" data-t data-voce="${voce}">${lin(ic)}<span>${nome}</span></div>`;
  return `<div class="f-ui">
    <div class="f-logo-box">${logo('menu')}</div>
    <nav class="f-schede" aria-label="Sezioni">
      <div class="f-scheda attiva" aria-current="page">${lin('gioca')}<span>GIOCA</span></div>
      ${scheda('ALLENAMENTO', 'Allenamento', 'allenamento')}
      ${scheda('MINIGIOCHI', 'Minigiochi', 'minigiochi')}
      ${scheda('SPOGLIATOIO', 'Spogliatoio', 'spogliatoio')}
      ${scheda('CLASSIFICHE', 'Classifiche', 'classifiche')}
    </nav>
    <div class="f-scheda f-opz" data-t data-voce="Opzioni">${lin('opzioni')}<span>OPZIONI</span></div>

    <div class="f-t f-gioca" data-t data-primo data-voce="Gioca">
      <div class="f-chi">RICCIOLO</div>
      <div class="f-targa"><span class="t">GIOCA</span><span class="s">Contro il computer</span></div>
    </div>
    <div class="f-t f-medio f-indue" data-t data-voce="In due qui">${duo('indue')}<span class="t">IN DUE QUI</span></div>
    <div class="f-t f-medio f-sfida" data-t data-voce="Sfida un amico">${duo('sfida')}<span class="t">SFIDA UN AMICO</span></div>
    <div class="f-t f-piccolo f-codice" data-t data-voce="Hai un codice?">${duo('sfida')}<span class="testi"><b>HAI UN CODICE?</b><small>Entra nella sfida</small></span></div>
    <div class="f-t f-piccolo f-record" data-t data-voce="Record di oggi">${duo('allenamento')}<span class="testi"><small>Record di oggi</small><b>121 <i>km/h</i></b></span></div>
    <div class="f-stato">${lin('telefono')}<span class="testi"><b><span class="pt"></span>Telefono collegato</b><small>Punta e tocca per scegliere</small></span></div>
  </div>`;
}

// smusso in alto a destra e anello (bordo) che segue lo smusso: poligono evenodd fra contorno esterno e interno
const sm = (s = 30) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,0 100%)`;
const anello = (t, s = 30) => { const k = +(t*0.4142).toFixed(2);
  return `polygon(evenodd,0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,0 100%,0 0,${t}px ${t}px,${t}px calc(100% - ${t}px),calc(100% - ${t}px) calc(100% - ${t}px),calc(100% - ${t}px) ${s + k}px,calc(100% - ${s + k}px) ${t}px,${t}px ${t}px)`; };
const smChiuso = (s = 30) => `polygon(0 0,0 0,0 ${s}px,0 100%,0 100%)`;

const css = `
.dir-f{--notte:${C.notte};--trama:${C.trama};--piastra:${C.piastra};--lime:${C.lime};--ciano:${C.ciano};--corallo:${C.corallo};--lilla:${C.lilla};--tenue:${C.tenue};
  --d:${DISPLAY};--t:${TESTO}}
#tv.dir-f{background:var(--notte)}
#tv.dir-f #scena{clip-path:polygon(${R.x}px ${R.y}px,${R.x + R.w - R.smusso}px ${R.y}px,${R.x + R.w}px ${R.y + R.smusso}px,${R.x + R.w}px ${R.y + R.h}px,${R.x}px ${R.y + R.h}px);transition:transform .16s ease-out}
#tv.dir-f[data-fuoco="Gioca"] #scena{transform:translateY(-10px)}
.dir-f .f-fondo{position:absolute;inset:0;background:var(--notte);overflow:hidden}
.dir-f .f-fondo svg{position:absolute;left:-150px;top:-40px;width:2220px;height:auto}
.dir-f .f-ui{position:absolute;inset:0;font-family:var(--t);color:#fff}

.dir-f .f-logo-box{position:absolute;left:96px;top:48px;width:222px}
.dir-f .f-logo{display:block;width:100%;height:auto}
.dir-f .f-schede{position:absolute;left:372px;top:54px;display:flex;gap:6px}
.dir-f .f-scheda{position:relative;display:flex;align-items:center;gap:10px;height:84px;padding:0 18px;color:var(--lilla);font:800 40px/1 var(--d);font-style:italic;
  letter-spacing:.01em;clip-path:${sm(18)};transition:background .14s,color .14s}
.dir-f .f-scheda svg{width:30px;height:30px;flex:none}
.dir-f .f-scheda.attiva{color:#fff}
.dir-f .f-scheda.attiva::after{content:"";position:absolute;left:18px;right:18px;bottom:6px;height:7px;background:var(--lime)}
.dir-f .f-scheda.fuoco{background:#fff;color:var(--notte)}
.dir-f .f-opz{position:absolute;right:96px;top:54px;color:#fff;background:var(--piastra)}
.dir-f .f-opz.fuoco{background:#fff;color:var(--notte)}

/* riquadri: smusso in alto a destra; il fuoco alza il riquadro e accende un bordo bianco che segue lo smusso */
.dir-f .f-t{position:absolute;clip-path:${sm()};transition:transform .16s ease-out;animation:f-taglio .42s cubic-bezier(.2,.8,.2,1) both}
.dir-f .f-t::after{content:"";position:absolute;inset:0;background:#fff;clip-path:${anello(7)};visibility:hidden;pointer-events:none}
.dir-f .f-t.fuoco{transform:translateY(-10px)}
.dir-f .f-t.fuoco::after{visibility:visible}
.dir-f .f-t.premuto{transform:translateY(-4px)}
@keyframes f-taglio{from{clip-path:${smChiuso()}}to{clip-path:${sm()}}}

.dir-f .f-gioca{left:${R.x}px;top:${R.y}px;width:${R.w}px;height:${R.h}px;animation:none}
.dir-f .f-gioca::after{background:var(--lime);clip-path:${anello(5)};visibility:visible}
.dir-f .f-gioca.fuoco::after{background:#fff;clip-path:${anello(9)}}
.dir-f .f-targa{position:absolute;left:0;bottom:0;width:560px;height:206px;background:var(--lime);color:var(--notte);clip-path:${sm(34)};
  display:flex;flex-direction:column;justify-content:flex-end;padding:0 0 26px 44px;animation:f-taglio2 .5s .1s cubic-bezier(.2,.8,.2,1) both}
.dir-f .f-targa .t{font:800 158px/.74 var(--d);font-style:italic;letter-spacing:-.005em;margin-left:-6px}
.dir-f .f-targa .s{font:600 30px/1 var(--t);margin-top:18px;letter-spacing:.01em}
.dir-f .f-gioca.fuoco .f-targa{box-shadow:inset 0 -12px 0 var(--notte)}
.dir-f .f-chi{position:absolute;left:44px;top:38px;padding-left:20px;border-left:8px solid var(--lime);font:800 54px/.8 var(--d);font-style:italic;color:#fff;letter-spacing:.01em}
@keyframes f-taglio2{from{clip-path:${smChiuso(34)}}to{clip-path:${sm(34)}}}

.dir-f .f-medio{left:1166px;width:658px;height:316px;color:var(--notte);padding:30px 36px 30px;display:flex;flex-direction:column;justify-content:space-between}
.dir-f .f-medio svg{width:150px;height:150px;--icona-acc:#fff}
.dir-f .f-medio .t{font:800 82px/.8 var(--d);font-style:italic;letter-spacing:.005em}
/* righe del campo tono su tono dentro i riquadri medi: un rettangolo del servizio con la linea centrale */
.dir-f .f-medio::before{content:"";position:absolute;inset:0;pointer-events:none;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 658 316'%3E%3Cpath d='M372 -10 V330 M372 150 H670 M520 150 V330' fill='none' stroke='%2317123F' stroke-opacity='.13' stroke-width='7'/%3E%3C/svg%3E") no-repeat 0 0/100% 100%}
.dir-f .f-medio > *{position:relative}
.dir-f .f-indue{top:172px;background:var(--ciano);animation-delay:.12s}
.dir-f .f-sfida{top:508px;background:var(--corallo);animation-delay:.2s}

.dir-f .f-piccolo{top:850px;height:150px;background:var(--piastra);display:flex;align-items:center;gap:26px;padding:0 30px}
.dir-f .f-piccolo svg{width:76px;height:76px;flex:none;color:#fff;--icona-acc:var(--lime)}
.dir-f .f-piccolo .testi{display:flex;flex-direction:column;gap:10px}
.dir-f .f-piccolo b{font:800 52px/.8 var(--d);font-style:italic}
.dir-f .f-piccolo small{font:600 27px/1 var(--t);color:var(--tenue)}
.dir-f .f-piccolo b i{font-size:34px;color:var(--lime)}
.dir-f .f-codice{left:96px;width:500px;animation-delay:.28s}
.dir-f .f-record{left:620px;width:516px;animation-delay:.34s}
.dir-f .f-record b{font-size:76px}
.dir-f .f-stato{position:absolute;left:1166px;top:850px;height:150px;display:flex;align-items:center;gap:22px;padding-left:8px}
.dir-f .f-stato svg{width:58px;height:58px;color:var(--lime);flex:none}
.dir-f .f-stato .testi{display:flex;flex-direction:column;gap:12px}
.dir-f .f-stato b{display:flex;align-items:center;gap:12px;font:700 30px/1 var(--t)}
.dir-f .f-stato .pt{width:14px;height:14px;border-radius:50%;background:var(--lime)}
.dir-f .f-stato small{font:500 26px/1 var(--t);color:var(--tenue)}
#tv.dir-f.ridotto *{animation:none!important;transition:none!important}
#tv.dir-f.ridotto #scena{transition:none}
.dir-f .f-cur{width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;border:6px solid #fff;background:var(--notte);display:grid;place-items:center;box-shadow:0 0 0 3px var(--notte)}
.dir-f .f-cur::after{content:"";width:14px;height:14px;background:var(--lime);transform:rotate(45deg)}

/* scheda */
.dir-f .campione{zoom:.42}
.dir-f .campione .f-t,.dir-f .campione .f-scheda,.dir-f .campione .f-targa{position:relative;left:auto;top:auto;right:auto;animation:none}
.dir-f .campione .f-t.fuoco{transform:none}
.dir-f .tipo-d{font:800 132px/.85 var(--d);font-style:italic}
.dir-f .tipo-t{font:500 26px/1.35 var(--t)}
.dir-f .tipo-e{font:700 18px/1 var(--t);text-transform:uppercase;letter-spacing:.1em;color:var(--lilla)}
.dir-f .ico-scheda{display:grid;place-items:center;width:76px;height:76px;clip-path:${sm(14)}}
.dir-f .ico-scheda svg{width:48px;height:48px}
`;

const trama = `<svg viewBox="0 0 2378 1097" aria-hidden="true" fill="none" stroke="${C.trama}" stroke-width="6">
  <rect x="3" y="3" width="2372" height="1091"/><path d="M3 137 H2375 M3 960 H2375 M548 137 V960 M1830 137 V960 M548 548 H1830 M1189 3 V1094"/></svg>`;

// luci da studio con un taglio lime leggero da dietro a destra
function luci(THREE, g){
  g.add(new THREE.HemisphereLight('#ffffff', '#3a3184', 1.15));
  const k = new THREE.DirectionalLight('#fff6ea', 1.7); k.position.set(-4, 7, 9); g.add(k);
  const r = new THREE.DirectionalLight('#d5f55c', 1.5); r.position.set(6, 4, -6); g.add(r);
}
// righe del campo sul pavimento del palco, che si perdono nella nebbia del colore del fondo
function righe(THREE, { scene }){
  const mat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false });
  const geos = [new THREE.CircleGeometry(60, 48)];
  const pav = new THREE.Mesh(geos[0], new THREE.MeshBasicMaterial({ color: C.pavimento, toneMapped: false }));
  pav.rotation.x = -Math.PI/2; scene.add(pav);
  const riga = (x1, z1, x2, z2, w = 0.06) => {
    const lx = Math.abs(x2 - x1), lz = Math.abs(z2 - z1);
    const g = new THREE.PlaneGeometry(lx || w, lz || w); geos.push(g);
    const m = new THREE.Mesh(g, mat); m.rotation.x = -Math.PI/2; m.position.set((x1 + x2)/2, 0.004, (z1 + z2)/2); scene.add(m);
  };
  const zb = -1.1, zs = zb - 5.485, zr = zb - 11.885;
  riga(-5.485, zb, 5.485, zb); riga(-5.485, zb, -5.485, zr - 11.885); riga(5.485, zb, 5.485, zr - 11.885);
  riga(-4.115, zb, -4.115, zr - 11.885); riga(4.115, zb, 4.115, zr - 11.885);
  riga(-4.115, zs, 4.115, zs); riga(0, zs, 0, zr); riga(0, zb, 0, zb - 0.2);
  return { dispose(){ geos.forEach(g => g.dispose()); mat.dispose(); pav.material.dispose(); } };
}

const POSE = { Gioca: 'pronto', 'In due qui': 'saluto', 'Sfida un amico': 'saluto', 'Hai un codice?': 'saluto' };

export default {
  id: 'f', nome: 'Hub',
  idea: 'Un hub da gioco vero: schede in alto e un mosaico con un riquadro dominante, il personaggio in piedi dentro GIOCA.',
  font: 'family=Saira+Condensed:ital,wght@0,700;0,800;1,700;1,800&family=Saira:wght@500;600;700',
  css, logo, menu,
  fondo: `<div class="f-fondo">${trama}</div>`,
  cursore: '<div class="f-cur"></div>',
  scena: {
    sfondo: C.palco, ambiente: 'nessuno', luci, esposizione: 1.05, materiale: 'vero',
    nebbia: { colore: C.palco, vicino: 12, lontano: 30 }, extra: righe,
    attori: [{ id: 'ricciolo', x: -0.5, z: 0, ry: -0.3, stato: 'pronto' }],
    camera: { pos: [0, 1.6, 8.7], look: [0, 0.84, 0], fov: 24 },
    parallasse: 0.06, deriva: { ampiezza: 0.05, velocita: 0.2 }, racchetta: C.lime, macchia: 0.8,
  },
  alFuoco(el, { sc }){ sc.stato(0, POSE[el?.dataset.voce] || 'idle'); },
  scheda: {
    fondo: C.notte, inchiostro: '#fff', fondoLogo: C.piastra,
    loghi: `<div style="width:84px">${logo('sigla')}</div><span class="tipo-e">Sigla da sola</span>
      <div style="width:200px">${logo('mono')}</div><span class="tipo-e">A un colore</span>`,
    palette: [
      { nome: 'Indaco notte', hex: C.notte, ruolo: 'fondo, testo sui colori' },
      { nome: 'Indaco chiaro', hex: C.piastra, ruolo: 'riquadri piccoli' },
      { nome: 'Lime', hex: C.lime, ruolo: 'GIOCA, scheda attiva' },
      { nome: 'Ciano', hex: C.ciano, ruolo: 'In due qui' },
      { nome: 'Corallo', hex: C.corallo, ruolo: 'Sfida un amico' },
      { nome: 'Lilla', hex: C.lilla, ruolo: 'schede non attive' },
      { nome: 'Palco', hex: C.palco, ruolo: 'fondo della scena 3D' },
    ],
    caratteri: `<div class="tipo-d">GIOCA · 121 KM/H</div><div class="tipo-e">Saira Condensed · nero corsivo · voci, sigla, numeri</div>
      <div class="tipo-t">Contro il computer · Entra nella sfida · Telefono collegato</div><div class="tipo-e">Saira · medio e semigrassetto · etichette e indicazioni</div>`,
    componenti: `<div class="campione"><div class="f-scheda attiva">${lin('gioca')}<span>GIOCA</span></div></div>
      <div class="campione"><div class="f-scheda">${lin('allenamento')}<span>ALLENAMENTO</span></div></div>
      <div class="campione"><div class="f-scheda fuoco">${lin('minigiochi')}<span>A FUOCO</span></div></div>
      <div class="campione"><div class="f-targa"><span class="t">GIOCA</span><span class="s">Contro il computer</span></div></div>
      <div class="campione"><div class="f-t f-medio f-indue" style="height:300px">${duo('indue')}<span class="t">IN DUE QUI</span></div></div>
      <div class="campione"><div class="f-t f-medio f-sfida fuoco" style="height:300px">${duo('sfida')}<span class="t">A FUOCO</span></div></div>
      <div class="campione"><div class="f-t f-piccolo f-record">${duo('allenamento')}<span class="testi"><small>Record di oggi</small><b>121 <i>km/h</i></b></span></div></div>`,
    icone: ['indue', 'sfida', 'allenamento', 'minigiochi'].map((n, i) => `<span class="ico-scheda" style="background:${[C.ciano, C.corallo, C.piastra, C.piastra][i]};color:${i < 2 ? C.notte : '#fff'};--icona-acc:${i < 2 ? '#fff' : C.lime}">${duo(n)}</span>`).join('')
      + ['gioca', 'allenamento', 'spogliatoio', 'classifiche', 'opzioni', 'telefono'].map(n => `<span class="ico-scheda" style="color:${C.lilla}">${lin(n)}</span>`).join(''),
    superfici: 'Fondo indaco notte con le righe di un campo appena visibili come trama. Riquadri pieni, un colore per compito, con un solo angolo smussato in alto a destra (lo stesso dello scudo della sigla). Il riquadro di GIOCA è una finestra sulla scena 3D, con il bordo lime. Nessuna ombra sfumata, nessun vetro.',
    movimento: 'All\'avvio il mosaico si compone con tagli rapidi da sinistra, uno dopo l\'altro. La voce a fuoco si alza di 10 px e prende un bordo bianco che segue lo smusso; sul riquadro principale si alza anche la scena. Il personaggio cambia posa con la voce: pronto per GIOCA, saluta per le sfide con gli amici.',
    telefono: { bg: C.notte, ink: '#fff', pad: C.piastra, padInk: '#fff', ind: C.lime, indInk: C.notte, acc: C.lime, accInk: C.notte, font: TESTO, r: '4px', rPiccolo: '2px',
      titolo: `italic 800 38px/0.9 ${DISPLAY}`, logo: `<div style="width:40px">${logo('sigla')}</div>`,
      icona: '<div class="f-cur" style="margin:0"></div>' },
  },
  descrizione: {
    concetto: 'Un hub come nei giochi sportivi da console. In alto le schede delle sezioni, sotto un mosaico con un riquadro dominante: GIOCA, con dentro il tuo personaggio in piedi sul campo.',
    distintivi: 'Sigla a scudo con la S corsiva tagliata in obliquo; riquadri pieni con un angolo smussato; un colore per compito (lime GIOCA, ciano In due qui, corallo Sfida un amico); il riquadro principale è una finestra sulla scena 3D.',
    carattere: 'Sportivo e curato, da sera. Più ordinato e «premium» delle altre direzioni, senza effetti.',
    riusciti: 'Si capisce subito cosa fare: il riquadro più grande è GIOCA. C\'è spazio per crescere (eventi, sfide) senza rifare il menu. Il personaggio inquadrato nel riquadro regge anche con una scena 3D piccola e leggera.',
    limiti: 'È la direzione più vicina a un\'app: va tenuta con pochi riquadri e senza contatori. Le schede in alto chiedono una navigazione a sezioni che il prototipo non simula. Il cambio di scheda non è animato.',
    riferimenti: [
      { titolo: 'TopSpin 2K25, menu principale (g01)', url: 'https://www.youtube.com/watch?v=NegQqWM_F2c' },
      { titolo: 'eFootball, Home, Shop e Academy (g23-g25)', url: 'https://www.youtube.com/watch?v=-iWRudrTHCk' },
      { titolo: 'NBA 2K25, menu principale (g40)', url: 'https://www.youtube.com/watch?v=yPzBhYUv8sY' },
    ],
  },
};
