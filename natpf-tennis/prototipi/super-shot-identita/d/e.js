// E · Manifesto: il menu come un manifesto sportivo. SUPER SHOT gigante e tagliato dai bordi dietro i personaggi, due
// inchiostri (bianco e lime) su blu cobalto, menu tipografico in colonna. Riferimenti: pin-B016, pin-B024, D35, pin-B001, A13.
import { icona } from '../icone.js';

const C = { cob: '#2233D6', lime: '#C9F23A', bianco: '#FFFFFF', inch: '#0B0D1A', filetto: '#6F7BEA', tenue: '#C9CEF7' };
const DISPLAY = "'League Gothic', 'Arial Narrow', sans-serif", TESTO = "'Hanken Grotesk', 'Segoe UI', sans-serif";

// Logotipo impilato a blocco giustificato: SUPER sopra, SHOT sotto con la pallina come punto finale che chiude la riga.
// Misure in unità del carattere a corpo 100 (League Gothic: maiuscole alte 75). Varianti: menu/grande (bianco e lime),
// mono (un colore, cucitura ritagliata nel fondo), riga (orizzontale per gli spazi piccoli).
function logo(v = 'menu'){
  const mono = v === 'mono';
  const a = mono ? C.inch : C.bianco, b = mono ? C.inch : C.lime, palla = mono ? C.inch : C.bianco, cuc = mono ? '#FFFFFF' : C.cob;
  const t = (x, y, w, col, s) => `<text x="${x}" y="${y}" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="${col}" font-family="${DISPLAY}" font-size="100">${s}</text>`;
  const sfera = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="14" fill="${palla}"/><path d="M${cx - 10} ${cy - 10} C${cx - 3} ${cy - 4} ${cx - 3} ${cy + 4} ${cx - 10} ${cy + 10} M${cx + 10} ${cy - 10} C${cx + 3} ${cy - 4} ${cx + 3} ${cy + 4} ${cx + 10} ${cy + 10}" fill="none" stroke="${cuc}" stroke-width="2.6" stroke-linecap="round"/>`;
  if (v === 'riga'){
    return `<svg class="e-logo e-logo-riga" viewBox="0 0 378 76" role="img" aria-label="Super Shot">${t(0, 75, 174, a, 'SUPER')}${t(202, 75, 140, b, 'SHOT')}${sfera(362, 61)}</svg>`;
  }
  return `<svg class="e-logo e-logo-${v}" viewBox="0 0 174 156" role="img" aria-label="Super Shot">
    <g class="e-l1">${t(0, 75, 174, a, 'SUPER')}</g>
    <g class="e-l2">${t(0, 156, 140, b, 'SHOT')}${sfera(160, 142)}</g>
  </svg>`;
}

const ic = n => icona(n, 'linea', { tratto: 3.4, punte: 'square' });
const freccia = '<svg class="e-segno" viewBox="0 0 24 32" aria-hidden="true"><path d="M0 0 L24 16 L0 32 Z"/></svg>';

function menu(){
  const voce = (nome, voceDati, cls = '') => `<div class="e-voce ${cls}" data-t data-voce="${voceDati}">${freccia}<span class="t">${nome}</span></div>`;
  return `<div class="e-ui">
    <div class="e-alto">
      <div class="e-opz" data-t data-voce="Opzioni">${ic('opzioni')}<span>OPZIONI</span></div>
      <div class="e-stato"><span class="pt"></span>Telefono collegato</div>
    </div>
    <nav class="e-lista">
      <div class="e-gioca" data-t data-primo data-voce="Gioca">${freccia}<span class="s">Contro il computer</span><span class="t">GIOCA</span></div>
      <div class="e-grandi">
        ${voce('IN DUE QUI', 'In due qui')}
        ${voce('SFIDA UN AMICO', 'Sfida un amico')}
      </div>
      <div class="e-piccole">
        ${voce('ALLENAMENTO', 'Allenamento', 'e-pic')}
        ${voce('MINIGIOCHI', 'Minigiochi', 'e-pic')}
        ${voce('SPOGLIATOIO', 'Spogliatoio', 'e-pic')}
        ${voce('CLASSIFICHE', 'Classifiche', 'e-pic')}
      </div>
    </nav>
    <div class="e-piede">${icona('telefono', 'linea', { tratto: 3 })}<span>Punta e tocca per scegliere</span></div>
  </div>`;
}

const css = `
.dir-e{--cob:${C.cob};--lime:${C.lime};--bianco:${C.bianco};--inch:${C.inch};--filetto:${C.filetto};--tenue:${C.tenue};--d:${DISPLAY};--t:${TESTO}}
#tv.dir-e{background:var(--cob)}
.dir-e .e-fondo{position:absolute;inset:0;background:var(--cob);overflow:hidden}
.dir-e .e-gigante{position:absolute;left:716px;top:-30px;width:1280px}
.dir-e .e-logo{display:block;width:100%;height:auto;overflow:visible}
.dir-e .e-gigante .e-l1{animation:e-scorri-a 1.6s cubic-bezier(.12,.8,.2,1) both}
.dir-e .e-gigante .e-l2{animation:e-scorri-b 1.6s cubic-bezier(.12,.8,.2,1) both}
@keyframes e-scorri-a{from{transform:translateX(9px)}to{transform:none}}
@keyframes e-scorri-b{from{transform:translateX(-9px)}to{transform:none}}

.dir-e .e-ui{position:absolute;inset:0;font-family:var(--t);color:var(--bianco)}
.dir-e .e-alto{position:absolute;left:96px;top:54px;display:flex;align-items:center;gap:34px}
.dir-e .e-opz{display:flex;align-items:center;gap:14px;height:84px;padding:0 26px 0 20px;border:4px solid var(--bianco);font:400 50px/1 var(--d);letter-spacing:.03em;
  transition:background .14s,color .14s}
.dir-e .e-opz svg{width:40px;height:40px;--icona-fondo:var(--cob)}
.dir-e .e-opz span{padding-top:4px}
.dir-e .e-opz.fuoco{background:var(--bianco);color:var(--cob)}
.dir-e .e-opz.fuoco svg{--icona-fondo:var(--bianco)}
.dir-e .e-stato{display:flex;align-items:center;gap:14px;font:700 26px/1 var(--t);letter-spacing:.06em;text-transform:uppercase}
.dir-e .e-stato .pt{width:16px;height:16px;border-radius:50%;background:var(--lime)}

/* elenco tipografico: GIOCA in fascia lime che esce dal bordo, poi righe con il filetto */
.dir-e .e-lista{position:absolute;left:0;top:224px;width:660px}
.dir-e .e-segno{position:absolute;left:40px;top:50%;width:26px;height:34px;margin-top:-17px;fill:currentColor;visibility:hidden}
.dir-e .fuoco > .e-segno{visibility:visible}
.dir-e .e-gioca{position:relative;width:640px;height:254px;background:var(--lime);color:var(--inch);animation:e-taglio .5s .15s cubic-bezier(.2,.8,.2,1) both;
  transition:width .16s ease-out}
.dir-e .e-gioca .s{position:absolute;left:100px;top:24px;font:800 26px/1 var(--t);letter-spacing:.14em;text-transform:uppercase}
.dir-e .e-gioca .t{position:absolute;left:92px;bottom:18px;font:400 214px/.78 var(--d);letter-spacing:.01em}
.dir-e .e-gioca .e-segno{width:34px;height:46px;margin-top:6px}
.dir-e .e-gioca.fuoco{width:664px;box-shadow:inset 0 -14px 0 var(--inch)}
.dir-e .e-gioca.premuto,.dir-e .e-voce.premuto{background:var(--bianco);color:var(--inch)}
.dir-e .e-grandi{margin-top:22px}
.dir-e .e-piccole{margin-top:16px;display:grid;grid-template-columns:356px 284px}
.dir-e .e-voce{position:relative;width:640px;display:flex;align-items:center;height:100px;padding:0 34px 0 96px;
  animation:e-taglio .45s cubic-bezier(.2,.8,.2,1) both;transition:background .12s,color .12s}
.dir-e .e-voce .t{font:400 96px/.78 var(--d);letter-spacing:.015em;padding-top:8px;white-space:nowrap}
.dir-e .e-voce::after{content:"";position:absolute;left:96px;right:40px;bottom:0;height:3px;background:var(--filetto)}
.dir-e .e-voce.fuoco{background:var(--bianco);color:var(--cob)}
.dir-e .e-voce.fuoco::after{visibility:hidden}
.dir-e .e-pic{width:auto;height:84px;padding-right:16px}
.dir-e .e-pic::after{right:24px}
.dir-e .e-pic:nth-child(even){padding-left:28px}
.dir-e .e-pic:nth-child(even)::after{left:28px;right:40px}
.dir-e .e-pic:nth-child(even) .e-segno{display:none}
.dir-e .e-pic .t{font-size:56px;padding-top:6px}
.dir-e .e-pic .e-segno{width:20px;height:26px;margin-top:-13px;left:46px}
.dir-e .e-grandi > :nth-child(1){animation-delay:.22s}.dir-e .e-grandi > :nth-child(2){animation-delay:.28s}
.dir-e .e-piccole > :nth-child(1){animation-delay:.34s}.dir-e .e-piccole > :nth-child(2){animation-delay:.38s}
.dir-e .e-piccole > :nth-child(3){animation-delay:.42s}.dir-e .e-piccole > :nth-child(4){animation-delay:.46s}
@keyframes e-taglio{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.dir-e .e-piede{position:absolute;left:96px;bottom:54px;display:flex;align-items:center;gap:30px;font:600 26px/1 var(--t);color:var(--tenue)}
.dir-e .e-piede svg{width:30px;height:30px}
#tv.dir-e.ridotto *{animation:none!important;transition:none!important}
.dir-e .e-cur{width:50px;height:50px;margin:-25px 0 0 -25px}
.dir-e .e-cur svg{display:block;width:100%;height:100%}

/* scheda */
.dir-e .campione{zoom:.42}
.dir-e .campione *{animation:none!important}
.dir-e .campione .e-voce,.dir-e .campione .e-gioca{position:relative}
.dir-e .campione-fondo{background:var(--cob);padding:18px 0;width:700px}
.dir-e .tipo-d{font:400 150px/.8 var(--d);letter-spacing:.01em}
.dir-e .tipo-d em{font-style:normal;color:var(--lime)}
.dir-e .tipo-t{font:500 26px/1.35 var(--t)}
.dir-e .tipo-e{font:700 18px/1 var(--t);text-transform:uppercase;letter-spacing:.1em;color:var(--tenue)}
.dir-e .ico-scheda{display:grid;place-items:center;width:76px;height:76px;border:3px solid var(--bianco);color:var(--bianco)}
.dir-e .ico-scheda svg{width:44px;height:44px;--icona-fondo:var(--cob)}
.dir-e .nota-ico{font:500 15px/1.4 var(--t);color:var(--tenue);max-width:300px}
`;

const cursore = `<div class="e-cur"><svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="21" fill="${C.lime}" stroke="${C.inch}" stroke-width="4"/>
  <path d="M10 13 C19 20 19 30 10 37 M40 13 C31 20 31 30 40 37" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg></div>`;

// luci: chiave bianca da sinistra, riempimento freddo dal blu del fondo, un taglio lime appena accennato da dietro
function luci(THREE, g){
  g.add(new THREE.HemisphereLight('#ffffff', '#3e4bd0', 1.3));
  const k = new THREE.DirectionalLight('#ffffff', 1.7); k.position.set(-4, 6, 8); g.add(k);
  const r = new THREE.DirectionalLight('#e4f78f', 1.2); r.position.set(6, 4, -7); g.add(r);
}

export default {
  id: 'e', nome: 'Manifesto',
  idea: 'Un manifesto sportivo: SUPER SHOT gigante e tagliato dai bordi dietro i personaggi, menu tipografico su blu cobalto.',
  font: 'family=League+Gothic&family=Hanken+Grotesk:wght@500;600;700;800',
  css, logo, menu, cursore,
  fondo: `<div class="e-fondo"><div class="e-gigante">${logo('menu')}</div></div>`,
  scena: {
    sfondo: null, ambiente: 'nessuno', luci, esposizione: 1.0, materiale: 'vero', macchia: 0.45,
    attori: [
      { id: 'aura', x: 1.56, z: -0.9, ry: -0.45, stato: 'pronto' },
      { id: 'fulmine', x: 0.42, z: 0, ry: -0.2, stato: 'eroe' },
    ],
    camera: { pos: [0, 1.02, 6.82], look: [0, 1.02, 0], fov: 20 },
    parallasse: 0.05, deriva: { ampiezza: 0.04, velocita: 0.2 }, racchetta: C.inch,
  },
  scheda: {
    fondo: C.cob, inchiostro: C.bianco, fondoLogo: C.cob,
    loghi: `<div style="width:260px">${logo('riga')}</div><span class="tipo-e">Versione orizzontale</span>
      <div style="width:120px;background:#fff;padding:14px">${logo('mono')}</div><span class="tipo-e">A un colore</span>`,
    palette: [
      { nome: 'Blu cobalto', hex: C.cob, ruolo: 'fondo pieno' },
      { nome: 'Bianco', hex: C.bianco, ruolo: 'SUPER, voci, fuoco' },
      { nome: 'Lime', hex: C.lime, ruolo: 'SHOT e GIOCA' },
      { nome: 'Inchiostro', hex: C.inch, ruolo: 'testo sul lime' },
      { nome: 'Filetto', hex: C.filetto, ruolo: 'righe sotto le voci' },
      { nome: 'Blu tenue', hex: C.tenue, ruolo: 'indicazioni' },
    ],
    caratteri: `<div class="tipo-d">SUPER <em>SHOT</em></div><div class="tipo-e">League Gothic · un solo peso · logo, voci, numeri</div>
      <div class="tipo-t">Contro il computer · Telefono collegato · Tieni premuto per ricentrare</div><div class="tipo-e">Hanken Grotesk · medio e grassetto · etichette e indicazioni</div>`,
    componenti: `<div class="campione"><div class="campione-fondo"><div class="e-gioca">${freccia}<span class="s">Contro il computer</span><span class="t">GIOCA</span></div></div></div>
      <div class="campione"><div class="campione-fondo"><div class="e-voce"><span class="t">IN DUE QUI</span></div><div class="e-voce fuoco">${freccia}<span class="t">A FUOCO</span></div><div class="e-piccole"><div class="e-voce e-pic"><span class="t">ALLENAMENTO</span></div><div class="e-voce e-pic"><span class="t">MINIGIOCHI</span></div></div></div></div>
      <div class="campione"><div class="e-opz">${ic('opzioni')}<span>OPZIONI</span></div></div>`,
    icone: `<span class="ico-scheda">${ic('opzioni')}</span><span class="ico-scheda">${ic('telefono')}</span>
      <span class="nota-ico">Il manifesto è tipografico: le voci non hanno icone. Solo Opzioni e il telefono, a linea con le punte squadrate.</span>`,
    superfici: 'Un solo campo di blu cobalto pieno, senza sfumature né trame. La scritta SUPER SHOT, alta più di mezzo schermo, fa da immagine ed esce dai bordi; i personaggi le stanno davanti. Angoli vivi; le sole decorazioni sono il filetto sotto le voci e la pallina che chiude il logo.',
    movimento: 'All\'avvio SUPER e SHOT scorrono di qualche decina di pixel in senso opposto e si fermano; le voci si scoprono da sinistra una dopo l\'altra. Poi è tutto fermo: la voce a fuoco prende la fascia bianca; GIOCA e le voci della colonna di sinistra anche il triangolo. I personaggi respirano appena.',
    telefono: { bg: C.cob, ink: C.bianco, pad: C.lime, padInk: C.inch, ind: C.bianco, indInk: C.cob, acc: C.lime, accInk: C.inch, font: TESTO, r: '0px', rPiccolo: '0px',
      titolo: `400 46px/0.9 ${DISPLAY}`, logo: `<div style="width:78px">${logo('riga')}</div>`,
      icona: `<div style="width:54px">${cursore.replace('class="e-cur"', 'style="width:54px;height:54px"')}</div>` },
  },
  descrizione: {
    concetto: 'Il menu è un manifesto sportivo. Il nome del gioco, gigante e tagliato dai bordi, fa da immagine; i personaggi gli stanno davanti; le voci sono un elenco tipografico grande in una colonna.',
    distintivi: 'Logo a blocco giustificato con la pallina come punto finale; due soli inchiostri, bianco e lime, su blu cobalto; GIOCA in una fascia lime che esce dal bordo; fuoco come fascia bianca con un triangolo.',
    carattere: 'Deciso e grafico, da affissione. Adulto, sportivo, senza ornamenti.',
    riusciti: 'Ha un\'identità che si riconosce anche in miniatura. Le voci si leggono da lontano perché stanno su un fondo pieno. La gerarchia è netta: nome del gioco, GIOCA, due voci grandi, quattro piccole.',
    limiti: 'La scritta gigante occupa metà schermo: con molti contenuti in più il manifesto non regge. I personaggi coprono parte delle lettere. Il colore per compito non c\'è: è la direzione meno «arcade».',
    riferimenti: [
      { titolo: 'Poster GAME ON e VICTOOOORY (pin-B016, pin-B024)', url: 'https://www.pinterest.com/agarro3265/2025-florida-football/' },
      { titolo: 'World Rugby WXV, Further (pin-B001)', url: 'https://www.further.group/work/world-rugby-wxv' },
      { titolo: 'Football, Geex Arts (D35)', url: 'https://dribbble.com/shots/26098463-Football' },
      { titolo: 'American football Poster, Thiru S (A13)', url: 'https://www.artstation.com/artwork/1No3yq' },
    ],
  },
};
