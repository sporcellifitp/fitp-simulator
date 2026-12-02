// H · Segnali — il menu come la segnaletica di un grande evento sportivo: pittogrammi pieni in quadrati di colore, una
// griglia rigorosa, testo nero su pannelli bianchi; la voce a fuoco si accende come un cartello (pannello nero, freccia).
// A destra un pannello con il pittogramma gigante del servizio e il personaggio 3D. Riferimenti: pin-B113, pin-B039, g23.
import { icona } from '../icone.js';

const C = { bianco: '#FFFFFF', grigio: '#F1F3F6', riga: '#D9DEE5', parete: '#E3E7ED', lime: '#C6EE2C', blu: '#0057D9', arancio: '#FF6B1A', nero: '#111418', testo2: '#4A5160' };
const DISPLAY = "'Overpass', 'Arial', sans-serif", MONO = "'Overpass Mono', 'Consolas', monospace";

// pittogramma del giocatore che colpisce (logo) e di quello al servizio (parete): teste staccate, tratti pieni e arrotondati
function giocatore(colore, palla){
  return `<g fill="none" stroke="${colore}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">
      <path d="M57 38 L45 61"/><path d="M45 61 L33 72 L25 88"/><path d="M45 61 L60 72 L66 89"/>
      <path d="M55 42 L70 48 L80 38"/><path d="M53 42 L40 40 L31 32"/></g>
    <circle cx="63" cy="22" r="9.5" fill="${colore}"/>
    <g transform="rotate(30 85 24)"><path d="M84 37 L85 29" stroke="${colore}" stroke-width="5.5" stroke-linecap="round"/><ellipse cx="85" cy="19.5" rx="7" ry="10" fill="none" stroke="${colore}" stroke-width="4.5"/></g>
    <circle cx="20" cy="24" r="7" fill="${palla}"/>`;
}
function servizio(colore){
  return `<g fill="none" stroke="${colore}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
      <path d="M50 46 L53 78"/><path d="M53 78 L44 98 L46 122"/><path d="M53 78 L65 97 L62 122"/>
      <path d="M49 50 L37 36 L33 16"/><path d="M52 50 L67 48 L70 32"/></g>
    <circle cx="52" cy="31" r="9" fill="${colore}"/>
    <g transform="rotate(-25 72 22)"><path d="M70 32 L71 24" stroke="${colore}" stroke-width="5" stroke-linecap="round"/><ellipse cx="72" cy="13" rx="7" ry="10.5" fill="none" stroke="${colore}" stroke-width="4.5"/></g>
    <circle cx="31" cy="5" r="6.5" fill="${colore}"/>`;
}

function logo(v = 'menu'){
  const mono = v === 'mono';
  const q = C.nero, palla = mono ? '#fff' : C.lime, testo = C.nero;
  const segno = `<rect x="0" y="0" width="100" height="100" rx="6" fill="${q}"/>${giocatore('#fff', palla)}`;
  if (v === 'piccolo') return `<svg class="h-logo-svg" viewBox="0 0 100 100" role="img" aria-label="Super Shot">${segno}</svg>`;
  if (v === 'menu') return `<svg class="h-logo-svg" viewBox="0 0 530 100" role="img" aria-label="Super Shot">${segno}
    <text x="124" y="72" fill="${testo}" font-family="${DISPLAY}" font-weight="900" font-size="62" letter-spacing="-0.5">SUPER SHOT</text></svg>`;
  return `<svg class="h-logo-svg h-logo-${v}" viewBox="0 0 440 262" role="img" aria-label="Super Shot"><g transform="translate(140 0) scale(1.6)">${segno}</g>
    <text x="220" y="248" text-anchor="middle" fill="${testo}" font-family="${DISPLAY}" font-weight="900" font-size="66" letter-spacing="-0.5">SUPER SHOT</text></svg>`;
}

const freccia = '<svg class="fr" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 20 H28 V9 L44 24 L28 39 V28 H6 Z" fill="currentColor"/></svg>';
const segnale = (voce, testo, colore, ic, cls = '') => `<div class="h-seg ${cls}" data-t data-voce="${voce}"${voce === 'Gioca' ? ' data-primo' : ''} style="--q:${colore}">
    <span class="q">${icona(ic, 'pieno')}</span><span class="p"><span class="txt">${testo}</span>${freccia}</span></div>`;

function menu(){
  return `<div class="h-ui">
    <div class="h-logo">${logo('menu')}</div>
    <div class="h-stato"><span class="pt"></span>Telefono collegato</div>
    <div class="h-opz">${segnale('Opzioni', 'Opzioni', C.nero, 'opzioni', 'h-pic')}</div>
    <nav class="h-griglia">
      <div class="h-seg h-gioca" data-t data-primo data-voce="Gioca" style="--q:${C.lime}">
        <span class="q">${icona('pallina', 'pieno')}</span>
        <span class="p"><span class="txt">GIOCA</span><span class="sub">Contro il computer</span>${freccia}</span></div>
      <div class="h-riga">${segnale('In due qui', 'IN DUE QUI', C.blu, 'indue', 'h-med')}${segnale('Sfida un amico', 'SFIDA UN AMICO', C.blu, 'sfida', 'h-med')}</div>
      <div class="h-riga">${segnale('Allenamento', 'ALLENAMENTO', C.arancio, 'allenamento', 'h-pic')}${segnale('Minigiochi', 'MINIGIOCHI', C.arancio, 'minigiochi', 'h-pic')}</div>
      <div class="h-riga">${segnale('Spogliatoio', 'SPOGLIATOIO', C.nero, 'spogliatoio', 'h-pic')}${segnale('Classifiche', 'CLASSIFICHE', C.nero, 'classifiche', 'h-pic')}</div>
    </nav>
    <div class="h-cartello"><b>TRECCINE</b></div>
    <div class="h-piede"><span>${icona('telefono', 'pieno')}Punta e tocca per scegliere</span><span>Tieni premuto per ricentrare</span></div>
  </div>`;
}

const css = `
.dir-h{--bianco:${C.bianco};--grigio:${C.grigio};--riga:${C.riga};--parete:${C.parete};--lime:${C.lime};--blu:${C.blu};--arancio:${C.arancio};--nero:${C.nero};--testo2:${C.testo2};--d:${DISPLAY};--m:${MONO}}
#tv.dir-h{background:var(--grigio)}
.dir-h .h-fondo{position:absolute;inset:0;background:var(--grigio)}
.dir-h .h-fondo::before{content:"";position:absolute;left:96px;right:96px;top:176px;height:4px;background:var(--nero)}
.dir-h .h-pannello{position:absolute;left:1464px;top:204px;width:360px;height:822px;background:var(--bianco);overflow:hidden;animation:h-taglio .25s .05s linear both}
.dir-h .h-pannello svg{position:absolute;left:-126px;top:34px;width:600px;height:auto}
.dir-h .h-pannello::after{content:"";position:absolute;left:0;right:0;top:738px;height:4px;background:var(--nero)}
.dir-h .h-ui{position:absolute;inset:0;font-family:var(--d);color:var(--nero)}
.dir-h .h-logo{position:absolute;left:96px;top:54px;width:530px}
.dir-h .h-logo-svg{display:block;width:100%;height:auto}
.dir-h .h-stato{position:absolute;right:432px;top:54px;height:96px;display:flex;align-items:center;gap:14px;font:600 26px/1 var(--m);text-transform:uppercase;letter-spacing:.02em;white-space:nowrap}
.dir-h .h-stato .pt{width:20px;height:20px;border-radius:3px;background:var(--lime);box-shadow:0 0 0 4px var(--nero)}
.dir-h .h-opz{position:absolute;right:96px;top:54px;width:316px}
.dir-h .h-cartello{position:absolute;left:1464px;top:942px;width:360px;height:84px;display:flex;align-items:center;justify-content:space-between;padding:0 24px;
  background:var(--nero);color:#fff;animation:h-taglio .25s .1s linear both}
.dir-h .h-cartello b{font:900 46px/1 var(--d);letter-spacing:.01em;padding-top:6px}
.dir-h .h-cartello span{font:700 26px/1 var(--m);color:var(--lime)}
.dir-h .h-piede{position:absolute;left:96px;bottom:54px;display:flex;gap:44px;font:500 24px/1 var(--m);color:var(--testo2)}
.dir-h .h-piede span{display:flex;align-items:center;gap:12px}
.dir-h .h-piede svg{width:28px;height:28px}

.dir-h .h-griglia{position:absolute;left:96px;top:204px;width:1344px;display:grid;gap:22px}
.dir-h .h-riga{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px}
.dir-h .h-seg{position:relative;display:flex;gap:8px;height:var(--h,100px);animation:h-taglio .2s linear both}
.dir-h .h-seg .q{flex:none;width:var(--h,100px);height:100%;display:grid;place-items:center;background:var(--q);color:#fff;border-radius:6px}
.dir-h .h-seg .q svg{width:62%;height:62%}
.dir-h .h-seg .p{flex:1;min-width:0;display:flex;align-items:center;gap:12px;padding:6px 16px 0 24px;background:var(--bianco);border-radius:6px;box-shadow:inset 0 0 0 2px var(--riga);transition:background .1s,color .1s}
.dir-h .h-seg .txt{font:800 46px/1 var(--d);letter-spacing:-.005em;white-space:nowrap}
.dir-h .h-seg .fr{width:46px;height:46px;margin-left:auto;margin-top:-6px;flex:none;opacity:0;color:#fff}
.dir-h .h-seg.fuoco .p{background:var(--nero);color:#fff;box-shadow:none}
.dir-h .h-seg.fuoco .fr{opacity:1}
.dir-h .h-seg.fuoco .q{box-shadow:inset 0 0 0 5px var(--nero)}
.dir-h .h-seg.premuto .p{background:#000}
.dir-h .h-med{--h:112px}
.dir-h .h-med .txt{font-size:56px;letter-spacing:-.012em}
.dir-h .h-med .fr{width:50px;height:50px}
.dir-h .h-pic{--h:96px}
.dir-h .h-pic .txt{font-size:46px}
.dir-h .h-opz .h-seg{--h:92px}
.dir-h .h-opz .txt{font-size:40px;text-transform:uppercase}
.dir-h .h-opz .p{padding-left:20px}
.dir-h .h-opz .fr{width:44px;height:44px}
.dir-h .h-gioca{--h:356px;margin-bottom:14px}
.dir-h .h-gioca .q{color:var(--nero)}
.dir-h .h-gioca .q svg{width:64%;height:64%}
.dir-h .h-gioca .p{flex-direction:column;align-items:flex-start;justify-content:center;gap:0;padding:0 40px 0 44px;position:relative}
.dir-h .h-gioca .txt{font:900 200px/.8 var(--d);letter-spacing:-.025em;margin:34px 0 0 -8px}
.dir-h .h-gioca .sub{font:700 36px/1 var(--d);margin-top:22px;color:var(--testo2)}
.dir-h .h-gioca.fuoco .sub{color:#C9CED8}
.dir-h .h-gioca .fr{position:absolute;right:40px;top:50%;width:120px;height:120px;margin-top:-60px;color:var(--lime)}
.dir-h .h-griglia > :nth-child(2) > :nth-child(1){animation-delay:.08s}.dir-h .h-griglia > :nth-child(2) > :nth-child(2){animation-delay:.14s}
.dir-h .h-griglia > :nth-child(3) > :nth-child(1){animation-delay:.2s}.dir-h .h-griglia > :nth-child(3) > :nth-child(2){animation-delay:.26s}
.dir-h .h-griglia > :nth-child(4) > :nth-child(1){animation-delay:.32s}.dir-h .h-griglia > :nth-child(4) > :nth-child(2){animation-delay:.38s}
@keyframes h-taglio{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
#tv.dir-h.ridotto *{animation:none!important;transition:none!important}
.dir-h .h-cur{width:40px;height:40px;margin:-20px 0 0 -20px;background:var(--nero);border-radius:6px;box-shadow:0 0 0 4px #fff;display:grid;place-items:center}
.dir-h .h-cur::after{content:"";width:14px;height:14px;border-radius:50%;background:var(--lime)}

/* scheda */
.dir-h .campione{zoom:.42}
.dir-h .campione .h-seg{animation:none}
.dir-h .tipo-d{font:900 130px/.85 var(--d);letter-spacing:-.025em}
.dir-h .tipo-n{font:800 58px/1 var(--d)}
.dir-h .tipo-m{font:600 30px/1.2 var(--m)}
.dir-h .tipo-t{font:600 26px/1.35 var(--d)}
.dir-h .tipo-e{font:600 16px/1.2 var(--m);text-transform:uppercase;letter-spacing:.04em;opacity:.75}
.dir-h .ico-scheda{display:grid;place-items:center;width:72px;height:72px;border-radius:6px;background:var(--q);color:#fff}
.dir-h .ico-scheda svg{width:46px;height:46px}
`;

const icone = [['pallina', C.lime, C.nero], ['indue', C.blu], ['sfida', C.blu], ['allenamento', C.arancio], ['minigiochi', C.arancio],
  ['spogliatoio', C.nero], ['classifiche', C.nero], ['opzioni', C.nero], ['telefono', C.nero]]
  .map(([n, q, ink = '#fff']) => `<span class="ico-scheda" style="--q:${q};color:${ink}">${icona(n, 'pieno')}</span>`).join('');

export default {
  id: 'h', nome: 'Segnali',
  idea: 'La segnaletica di un grande evento: pittogrammi pieni in quadrati di colore, griglia rigorosa, la voce scelta si accende come un cartello.',
  font: 'family=Overpass:wght@600;700;800;900&family=Overpass+Mono:wght@500;600;700',
  css, logo, menu,
  fondo: `<div class="h-fondo"><div class="h-pannello"><svg viewBox="0 0 100 133" aria-hidden="true">${servizio(C.parete)}</svg></div></div>`,
  cursore: '<div class="h-cur"></div>',
  scena: {
    sfondo: null, ambiente: 'nessuno', luci: 'studio', esposizione: 1.05, materiale: 'vero', macchia: 0.5,
    attori: [{ id: 'treccine', x: 2.647, z: 0, ry: -0.5, stato: 'idle' }],
    camera: { pos: [0, 1.556, 7.8], look: [0, 1.556, 0], fov: 30 },
    parallasse: 0, racchetta: C.nero,
  },
  scheda: {
    fondo: C.grigio, inchiostro: C.nero, fondoLogo: '#fff',
    loghi: `<div style="width:150px">${logo('mono')}</div><span class="tipo-e">Versione a un colore</span><div style="width:280px">${logo('menu')}</div>`,
    palette: [
      { nome: 'Bianco pannello', hex: C.bianco, ruolo: 'pannelli e cartelli' },
      { nome: 'Grigio parete', hex: C.grigio, ruolo: 'fondo' },
      { nome: 'Lime', hex: C.lime, ruolo: 'GIOCA, pittogramma nero' },
      { nome: 'Blu', hex: C.blu, ruolo: 'in due qui, sfida un amico' },
      { nome: 'Arancio', hex: C.arancio, ruolo: 'allenamento, minigiochi' },
      { nome: 'Nero', hex: C.nero, ruolo: 'testo, il tuo, cartello a fuoco' },
    ],
    caratteri: `<div class="tipo-d">GIOCA</div><div class="tipo-n">SFIDA UN AMICO</div><div class="tipo-e">Overpass · 800-900 · voci e logo</div>
      <div class="tipo-m">121 KM/H · AURA 2 · BLU 1</div><div class="tipo-e">Overpass Mono · 500-700 · numeri, stato, indicazioni</div>`,
    componenti: `<div class="campione" style="width:1040px">${segnale('Gioca', 'GIOCA', C.lime, 'pallina').replace('h-seg ', 'h-seg h-gioca ').replace('<span class="txt">GIOCA</span>', '<span class="txt">GIOCA</span><span class="sub">Contro il computer</span>')}</div>
      <div class="campione" style="width:600px">${segnale('In due qui', 'IN DUE QUI', C.blu, 'indue', 'h-med')}</div>
      <div class="campione" style="width:600px">${segnale('Allenamento', 'ALLENAMENTO', C.arancio, 'allenamento', 'h-pic fuoco')}</div>
      <div class="campione" style="width:600px">${segnale('Classifiche', 'CLASSIFICHE', C.nero, 'classifiche', 'h-pic')}</div>
      <span class="tipo-e">Il cartello arancio è a fuoco: pannello nero e freccia</span>`,
    icone,
    superfici: 'Fondo grigio parete, pannelli bianchi piatti con un filo grigio, quadrati di colore pieno con angoli di 6 px. Una riga nera spessa sotto il logo fa da testata, come su un cartello. Il pittogramma gigante del servizio è dipinto in grigio chiaro sul pannello del personaggio. Nessuna ombra, nessuna sfumatura, nessuna decorazione oltre ai pittogrammi.',
    movimento: 'All\'avvio i cartelli compaiono con un taglio netto da sinistra, in ordine di lettura. La voce a fuoco si accende: il pannello diventa nero, il testo bianco e compare la freccia. Nessun altro movimento: camera ferma, il personaggio respira appena.',
    telefono: { bg: C.grigio, ink: C.nero, pad: C.nero, padInk: '#fff', ind: '#fff', indInk: C.nero, acc: C.lime, accInk: C.nero, font: DISPLAY, r: '6px', rPiccolo: '3px',
      titolo: `900 34px/0.95 ${DISPLAY}`, logo: `<div style="width:40px">${logo('piccolo')}</div>`,
      icona: `<span style="display:grid;place-items:center;width:64px;height:64px;border-radius:6px;background:${C.lime};color:${C.nero}">${icona('pallina', 'pieno')}</span>` },
  },
  descrizione: {
    concetto: 'Il menu è costruito come la segnaletica di un grande evento sportivo. Ogni voce è un cartello: un quadrato di colore con un pittogramma pieno e il nome su un pannello bianco. La voce scelta si accende come un cartello luminoso: pannello nero e freccia.',
    distintivi: 'Logo con il pittogramma di un giocatore che colpisce, pallina lime; quattro colori di funzione; griglia rigorosa a tre livelli (GIOCA, voci con altri, il resto); pittogramma gigante del servizio sul pannello del personaggio; numeri e stato in carattere monospaziato.',
    carattere: 'Pulito, ordinato, internazionale. Sportivo come un grande evento, non come un videogioco d\'azione.',
    riusciti: 'Si capisce dove andare anche senza leggere: il colore e il pittogramma bastano. La gerarchia è netta e la griglia regge da lontano. Il fuoco è evidentissimo anche senza colore, perché il pannello passa dal bianco al nero.',
    limiti: 'È la direzione più fredda: il personaggio è piccolo e il gioco si sente meno. Il rigore della griglia lascia poco spazio a sorprese. Molto bianco: su una TV con il contrasto alto può abbagliare.',
    riferimenti: [
      { titolo: 'Mawiri RPG UI Design, François Sourichanh (pin-B113)', url: 'https://www.artstation.com/artwork/4XegyY' },
      { titolo: 'Sport NN Visual Identity (pin-B039)', url: 'https://www.behance.net/gallery/223070823/Sport-NN-Visual-Identity' },
      { titolo: 'eFootball, schermata Home (g23)', url: 'https://www.youtube.com/watch?v=-iWRudrTHCk' },
      { titolo: 'CEV EuroVolley 2019, applicazioni dell\'identità (pin-B035)', url: 'https://www.pinterest.com/pin/303711568634434862/' },
    ],
  },
};
