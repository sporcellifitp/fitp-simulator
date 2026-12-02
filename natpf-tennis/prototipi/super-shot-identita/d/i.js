// I · Studio: la vetrina del tuo personaggio. Lo studio prende il suo colore, il nome gigante tono su tono sta dietro, le frecce
// cambiano personaggio e colore; a destra una pila di pulsanti neutri, GIOCA nero con il testo lime.
// Riferimenti: pin-A178, g37 (Brawl Stars), g42 (Riders Republic), D16.
import { icona } from '../icone.js';

const C = { nero: '#0E0E10', bianco: '#FFFFFF', lime: '#C8F031', grigio: '#F3F3F1' };
const DISPLAY = "'Gabarito', 'Arial Black', sans-serif", TESTO = "'Onest', 'Segoe UI', sans-serif";

// colore dello studio (c) e tono più scuro per il nome gigante (n), uno per personaggio, nell'ordine delle frecce
const STUDI = {
  aura: { nome: 'AURA', c: '#FF7A1F', n: '#E8620B' },
  bicolore: { nome: 'BICOLORE', c: '#6E9BEA', n: '#5785D9' },
  blu: { nome: 'BLU', c: '#2F66F0', n: '#2254D8' },
  codini: { nome: 'CODINI', c: '#7DC242', n: '#68AB2F' },
  fulmine: { nome: 'FULMINE', c: '#14B3E6', n: '#079CCD' },
  gamer: { nome: 'GAMER', c: '#E8403F', n: '#CF2D2D' },
  lavanda: { nome: 'LAVANDA', c: '#8E5CF0', n: '#7B47E1' },
  perline: { nome: 'PERLINE', c: '#13A89A', n: '#0A9184' },
  ricciolo: { nome: 'RICCIOLO', c: '#FFD23A', n: '#F0BD10' },
  skater: { nome: 'SKATER', c: '#4BB878', n: '#36A063' },
  treccine: { nome: 'TRECCINE', c: '#F2B416', n: '#DC9C00' },
};
const ORDINE = Object.keys(STUDI);
const INIZIO = 'treccine';
const POS = { x: -0.56, z: 0 };

// Simbolo: una pallina nera la cui cucitura lime disegna una S; accanto SUPER SHOT su una riga.
function logo(v = 'menu'){
  const mono = v === 'mono';
  const palla = C.nero, cuc = mono ? C.bianco : C.lime, testo = C.nero;
  const simbolo = `<circle cx="50" cy="50" r="48" fill="${palla}"/>
    <path d="M80 23 C62 6 24 12 26 33 C28 52 72 46 74 66 C76 88 38 94 20 77" fill="none" stroke="${cuc}" stroke-width="10" stroke-linecap="round"/>`;
  if (v === 'simbolo') return `<svg class="i-logo-svg" viewBox="0 0 100 100" role="img" aria-label="Super Shot">${simbolo}</svg>`;
  return `<svg class="i-logo-svg i-logo-${v}" viewBox="0 0 692 100" role="img" aria-label="Super Shot">${simbolo}
    <text x="120" y="85" fill="${testo}" font-family="${DISPLAY}" font-weight="900" font-size="100" textLength="571" lengthAdjust="spacingAndGlyphs">SUPER SHOT</text></svg>`;
}

const ic = n => icona(n, 'linea', { tratto: 3.5, punte: 'round' });
const chevron = d => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="square" stroke-linejoin="miter"><path d="${d < 0 ? 'M29 10 L15 24 L29 38' : 'M19 10 L33 24 L19 38'}"/></svg>`;

function menu(){
  const b = (nome, voce, n, cls = '') => `<div class="i-b ${cls}" data-t data-voce="${voce}">${ic(n)}<span>${nome}</span></div>`;
  const s = STUDI[INIZIO];
  return `<div class="i-ui">
    <div class="i-logo">${logo('menu')}</div>
    <div class="i-alto"><span class="i-stato"><span class="pt"></span>Telefono collegato</span>${b('OPZIONI', 'Opzioni', 'opzioni', 'i-opz')}</div>
    <nav class="i-pila">
      <div class="i-b i-gioca" data-t data-primo data-voce="Gioca"><span class="testi"><span class="t">GIOCA</span><span class="s">Contro il computer</span></span><span class="play">${icona('gioca', 'pieno')}</span></div>
      ${b('IN DUE QUI', 'In due qui', 'indue')}
      ${b('SFIDA UN AMICO', 'Sfida un amico', 'sfida')}
      <div class="i-griglia">
        ${b('ALLENAMENTO', 'Allenamento', 'allenamento', 'i-pic')}
        ${b('MINIGIOCHI', 'Minigiochi', 'minigiochi', 'i-pic')}
        ${b('SPOGLIATOIO', 'Spogliatoio', 'spogliatoio', 'i-pic')}
        ${b('CLASSIFICHE', 'Classifiche', 'classifiche', 'i-pic')}
      </div>
      <div class="i-piede">${icona('telefono', 'linea', { tratto: 3.2 })}Punta e tocca per scegliere</div>
    </nav>
    <div class="i-sel">
      <div class="i-freccia" data-t data-freccia="-1" data-voce="Personaggio precedente" aria-label="Personaggio precedente">${chevron(-1)}</div>
      <div class="i-nome" aria-live="polite">${s.nome}</div>
      <div class="i-freccia" data-t data-freccia="1" data-voce="Personaggio successivo" aria-label="Personaggio successivo">${chevron(1)}</div>
    </div>
  </div>`;
}

const strato = (id, cls = '') => { const s = STUDI[id];
  return `<div class="i-strato ${cls}" style="--c:${s.c};--n:${s.n}"><div class="i-nomeg" style="font-size:${corpoNome(s.nome)}px">${s.nome}</div></div>`; };
// il nome gigante occupa al massimo 960 px di larghezza (corpo tra 200 e 360 px)
let tela = null;
function corpoNome(nome){
  let w = nome.length*62;
  try { tela ??= document.createElement('canvas').getContext('2d'); tela.font = `900 100px ${DISPLAY}`; w = tela.measureText(nome).width || w; } catch {}
  return Math.round(Math.max(200, Math.min(360, 100*960/w)));
}

const css = `
.dir-i{--nero:${C.nero};--bianco:${C.bianco};--lime:${C.lime};--d:${DISPLAY};--t:${TESTO}}
#tv.dir-i{background:${STUDI[INIZIO].c}}
.dir-i .i-fondo{position:absolute;inset:0;overflow:hidden}
.dir-i .i-strato{position:absolute;inset:0;background:var(--c)}
.dir-i .i-strato.da-destra{animation:i-da-destra .42s cubic-bezier(.3,.7,.2,1) both}
.dir-i .i-strato.da-sinistra{animation:i-da-sinistra .42s cubic-bezier(.3,.7,.2,1) both}
@keyframes i-da-destra{from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0 0 0 0)}}
@keyframes i-da-sinistra{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.dir-i .i-nomeg{position:absolute;left:120px;width:960px;top:640px;transform:translateY(-50%);text-align:center;white-space:nowrap;
  font-family:var(--d);font-weight:900;line-height:.8;letter-spacing:-.01em;color:var(--n)}

.dir-i .i-ui{position:absolute;inset:0;font-family:var(--t);color:var(--nero)}
.dir-i .i-logo{position:absolute;left:96px;top:58px;width:380px}
.dir-i .i-logo-svg{display:block;width:100%;height:auto}
.dir-i .i-alto{position:absolute;right:96px;top:54px;display:flex;align-items:center;gap:30px}
.dir-i .i-stato{display:flex;align-items:center;gap:12px;font:700 26px/1 var(--t)}
.dir-i .i-stato .pt{width:16px;height:16px;border-radius:50%;background:var(--nero);box-shadow:0 0 0 4px var(--bianco)}

/* pila di pulsanti: bianchi con testo nero, GIOCA nero con il testo lime; il fuoco va verso il personaggio e si fa nero */
.dir-i .i-pila{position:absolute;left:1104px;top:230px;width:720px;display:grid;gap:12px}
.dir-i .i-b{position:relative;display:flex;align-items:center;gap:20px;height:104px;padding:0 30px;background:var(--bianco);color:var(--nero);border-radius:6px;
  font:900 60px/1 var(--d);letter-spacing:-.005em;white-space:nowrap;transition:transform .14s ease-out,background .14s,color .14s;
  animation:i-entra .4s cubic-bezier(.2,.8,.2,1) both}
.dir-i .i-b svg{width:50px;height:50px;flex:none;--icona-fondo:var(--bianco)}
.dir-i .i-b span{padding-top:2px}
.dir-i .i-b.fuoco{background:var(--nero);color:var(--bianco);transform:translateX(-20px)}
.dir-i .i-b.fuoco svg{--icona-fondo:var(--nero)}
.dir-i .i-b.premuto{transform:translateX(-10px)}
.dir-i .i-gioca{height:212px;background:var(--nero);color:var(--lime);padding:0 26px 0 36px;justify-content:space-between}
.dir-i .i-gioca .testi{display:flex;flex-direction:column;gap:18px}
.dir-i .i-gioca .t{font:900 156px/.74 var(--d);letter-spacing:-.02em;padding:0}
.dir-i .i-gioca .s{font:600 30px/1 var(--t);color:var(--bianco);padding:0}
.dir-i .i-gioca .play{display:grid;place-items:center;width:136px;height:136px;border-radius:4px;background:var(--lime);color:var(--nero);padding:0}
.dir-i .i-gioca .play svg{width:76px;height:76px;margin-left:8px}
.dir-i .i-gioca.fuoco{color:var(--lime);box-shadow:inset 0 0 0 7px var(--bianco)}
.dir-i .i-griglia{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.dir-i .i-pic{height:90px;padding:0 16px;gap:10px;font:800 40px/1 var(--d);letter-spacing:-.012em}
.dir-i .i-pic svg{width:36px;height:36px}
.dir-i .i-pila > :nth-child(2){animation-delay:.05s}.dir-i .i-pila > :nth-child(3){animation-delay:.1s}
.dir-i .i-griglia > :nth-child(1){animation-delay:.15s}.dir-i .i-griglia > :nth-child(2){animation-delay:.18s}
.dir-i .i-griglia > :nth-child(3){animation-delay:.21s}.dir-i .i-griglia > :nth-child(4){animation-delay:.24s}
@keyframes i-entra{from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0 0 0 0)}}
.dir-i .i-opz{height:84px;padding:0 24px 0 18px;gap:12px;font:800 36px/1 var(--d);animation:none}
.dir-i .i-opz svg{width:40px;height:40px}
.dir-i .i-piede{display:flex;align-items:center;gap:12px;margin-top:22px;font:600 26px/1 var(--t)}
.dir-i .i-piede svg{width:30px;height:30px}

/* selettore del personaggio sotto i piedi */
.dir-i .i-sel{position:absolute;left:290px;width:880px;top:926px;display:flex;align-items:center;justify-content:center;gap:22px}
.dir-i .i-freccia{display:grid;place-items:center;width:96px;height:96px;background:var(--nero);color:var(--bianco);border-radius:6px;transition:transform .14s,background .14s,color .14s}
.dir-i .i-freccia svg{width:56px;height:56px}
.dir-i .i-freccia.fuoco{background:var(--bianco);color:var(--nero);transform:translateY(-8px);box-shadow:0 8px 0 var(--nero)}
.dir-i .i-freccia.premuto{transform:translateY(0);box-shadow:none}
.dir-i .i-nome{min-width:400px;text-align:center;font:900 84px/1 var(--d);letter-spacing:-.01em;color:var(--nero)}
#tv.dir-i.ridotto *{animation:none!important;transition:none!important}
.dir-i .i-cur{width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:var(--nero);display:grid;place-items:center;box-shadow:0 0 0 5px var(--bianco)}
.dir-i .i-cur::after{content:"";width:18px;height:18px;border-radius:50%;background:var(--studio, ${STUDI[INIZIO].c})}

/* scheda */
.dir-i .campione{zoom:.42}
.dir-i .campione .i-b{animation:none;width:720px}
.dir-i .campione .i-pic{width:354px}
.dir-i .campione .i-b.fuoco{transform:none}
.dir-i .campione .i-sel{position:static;width:auto}
.dir-i .studio-campione{padding:20px;background:${STUDI[INIZIO].c}}
.dir-i .tipo-d{font:900 128px/.85 var(--d);letter-spacing:-.02em}
.dir-i .tipo-t{font:500 26px/1.35 var(--t)}
.dir-i .tipo-e{font:700 18px/1 var(--t);text-transform:uppercase;letter-spacing:.1em;opacity:.7}
.dir-i .ico-scheda{display:grid;place-items:center;width:76px;height:76px;background:var(--bianco);border-radius:6px;color:var(--nero)}
.dir-i .ico-scheda svg{width:46px;height:46px;--icona-fondo:var(--bianco)}
.dir-i .studi{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.dir-i .studi span{display:grid;place-items:end start;width:84px;height:60px;padding:6px 7px;border-radius:6px;font:800 11px/1 var(--d);color:var(--nero)}
`;

// disco più chiaro sul pavimento sotto il personaggio (il pavimento è il colore CSS dello studio dietro il canvas)
function disco(THREE, { scene }){
  const g = new THREE.CircleGeometry(0.82, 64);
  const m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.28, depthWrite: false, toneMapped: false });
  const d = new THREE.Mesh(g, m); d.rotation.x = -Math.PI/2; d.position.set(POS.x, 0.003, POS.z); scene.add(d);
  return { dispose(){ g.dispose(); m.dispose(); } };
}

// stato del selettore (uno solo alla volta: la direzione dal vivo è una)
let st = null;
function vicini(){ if (!st) return; const n = ORDINE.length; st.sc.precarica([ORDINE[(st.i + 1)%n], ORDINE[(st.i - 1 + n)%n]]); }
async function applica(dir){
  const s = st; if (!s || s.inCorso) return; s.inCorso = true;
  try {
    while (st === s && s.voluto !== s.caricato){
      const id = s.voluto; await s.sc.cambia(0, id);
      if (st !== s) return;
      s.caricato = id;
      if (!s.ridotto()){   // il personaggio nuovo entra con un passo dal lato da cui arriva il colore
        s.sc.sposta(0, POS.x + dir*0.5, POS.z, 0);
        requestAnimationFrame(() => s.sc.sposta(0, POS.x, POS.z, 420));
      }
    }
  } finally { s.inCorso = false; }
  vicini();
}
function cambia(dir){
  const s = st; if (!s) return;
  const n = ORDINE.length; s.i = (s.i + dir + n)%n;
  const id = ORDINE[s.i], studio = STUDI[id];
  const fondo = s.tv.querySelector('.i-fondo');
  if (fondo){
    fondo.insertAdjacentHTML('beforeend', strato(id, s.ridotto() ? '' : (dir > 0 ? 'da-destra' : 'da-sinistra')));
    const nuovo = fondo.lastElementChild;
    const pulisci = () => { while (nuovo.previousElementSibling) nuovo.previousElementSibling.remove(); };   // via gli strati sotto quello appena coperto
    if (s.ridotto()) pulisci(); else { nuovo.addEventListener('animationend', pulisci, { once: true }); setTimeout(pulisci, 700); }
  }
  const nome = s.ui.querySelector('.i-nome'); if (nome) nome.textContent = studio.nome;
  s.tv.style.setProperty('--studio', studio.c);
  s.voluto = id;
  applica(dir);
}

export default {
  id: 'i', nome: 'Studio',
  idea: 'La vetrina del tuo personaggio: lo studio prende il suo colore, il nome gigante sta dietro, le frecce lo cambiano.',
  font: 'family=Gabarito:wght@700;800;900&family=Onest:wght@500;600;700',
  css, logo, menu,
  fondo: `<div class="i-fondo">${strato(INIZIO)}</div>`,
  cursore: '<div class="i-cur"></div>',
  scena: {
    sfondo: null, ambiente: 'nessuno', luci: 'studio', esposizione: 1.0, materiale: 'vero', guarda: true, extra: disco, macchia: 0.75,
    attori: [{ id: INIZIO, x: POS.x, z: POS.z, ry: -0.12, stato: 'eroe' }],
    camera: { pos: [0, 1.2, 7.7], look: [0, 0.82, 0], fov: 22 },
    parallasse: 0.1, deriva: { ampiezza: 0.04, velocita: 0.18 }, racchetta: C.nero,
  },
  avvio({ tv, ui, sc, ridotto }){
    st = { i: ORDINE.indexOf(INIZIO), caricato: INIZIO, voluto: INIZIO, inCorso: false, tv, ui, sc, ridotto };
    const f = tv.querySelector('.i-fondo');
    if (f) f.innerHTML = strato(INIZIO);   // ricalcola il corpo del nome ora che il carattere è caricato
    tv.style.setProperty('--studio', STUDI[INIZIO].c);
    vicini();
    return () => { tv.style.removeProperty('--studio'); st = null; };
  },
  alClic(el, { tv }){
    if (!el?.dataset.freccia) return;
    tv.querySelector('.avviso')?.classList.remove('su');   // le frecce funzionano davvero: niente avviso «il prototipo si ferma»
    cambia(+el.dataset.freccia);
  },
  scheda: {
    fondo: C.grigio, inchiostro: C.nero, fondoLogo: STUDI[INIZIO].c,
    loghi: `<div style="width:84px">${logo('simbolo')}</div><span class="tipo-e">Simbolo da solo</span>
      <div style="width:260px;background:#fff;padding:10px 12px">${logo('mono')}</div><span class="tipo-e">A un colore</span>`,
    palette: [
      { nome: 'Nero', hex: C.nero, ruolo: 'GIOCA, testi, frecce' },
      { nome: 'Bianco', hex: C.bianco, ruolo: 'pulsanti' },
      { nome: 'Lime', hex: C.lime, ruolo: 'solo il testo di GIOCA' },
      { nome: 'Zafferano · Treccine', hex: STUDI.treccine.c, ruolo: 'studio del personaggio' },
      { nome: 'Arancio · Aura', hex: STUDI.aura.c, ruolo: 'studio del personaggio' },
      { nome: 'Ciano · Fulmine', hex: STUDI.fulmine.c, ruolo: 'studio del personaggio' },
      { nome: 'Viola · Lavanda', hex: STUDI.lavanda.c, ruolo: 'studio del personaggio' },
    ],
    caratteri: `<div class="tipo-d">GIOCA · AURA</div><div class="tipo-e">Gabarito · nero e extra grassetto · voci, nome, logo</div>
      <div class="tipo-t">Contro il computer · Telefono collegato · Punta e tocca per scegliere</div><div class="tipo-e">Onest · medio e semigrassetto · etichette e indicazioni</div>
      <div class="studi">${ORDINE.map(id => `<span style="background:${STUDI[id].c}">${STUDI[id].nome}</span>`).join('')}</div>`,
    componenti: `<div class="campione"><div class="i-b i-gioca"><span class="testi"><span class="t">GIOCA</span><span class="s">Contro il computer</span></span><span class="play">${icona('gioca', 'pieno')}</span></div></div>
      <div class="campione"><div class="i-b">${ic('indue')}<span>IN DUE QUI</span></div></div>
      <div class="campione"><div class="i-b fuoco">${ic('sfida')}<span>A FUOCO</span></div></div>
      <div class="campione"><div class="i-b i-pic">${ic('allenamento')}<span>ALLENAMENTO</span></div></div>
      <div class="campione"><div class="studio-campione"><div class="i-sel"><div class="i-freccia">${chevron(-1)}</div><div class="i-nome">TRECCINE</div><div class="i-freccia fuoco">${chevron(1)}</div></div></div></div>`,
    icone: ['gioca', 'indue', 'sfida', 'allenamento', 'minigiochi', 'spogliatoio', 'classifiche', 'opzioni', 'telefono']
      .map(n => `<span class="ico-scheda">${n === 'gioca' ? icona('gioca', 'pieno') : ic(n)}</span>`).join(''),
    superfici: 'Uno studio infinito di un solo colore, quello del personaggio, senza orizzonte: lo dà solo il disco più chiaro sotto i piedi con la sua ombra. Dietro, il nome del personaggio gigante tono su tono. L\'interfaccia è neutra, bianco e nero, con angoli appena ammorbiditi (6 px); il lime compare solo nel testo di GIOCA.',
    movimento: 'Le frecce cambiano personaggio: il colore nuovo scorre da un lato all\'altro in 0,4 s insieme al nome, il personaggio nuovo entra con un passo dallo stesso lato. Il personaggio segue appena il puntatore con la testa. La voce a fuoco diventa nera e si sposta verso di lui.',
    telefono: { bg: STUDI[INIZIO].c, ink: C.nero, pad: C.nero, padInk: C.bianco, ind: C.bianco, indInk: C.nero, acc: C.nero, accInk: C.lime, font: TESTO, r: '6px', rPiccolo: '4px',
      titolo: `900 30px/1 ${DISPLAY}`, logo: `<div style="width:34px">${logo('simbolo')}</div>`,
      icona: '<div class="i-cur" style="margin:0;--studio:#F2B416"></div>' },
  },
  descrizione: {
    concetto: 'Il menu è la vetrina del tuo personaggio. Lo studio prende il suo colore e il suo nome gigante sta dietro di lui. Con le frecce cambi personaggio e cambia tutto lo studio; a destra una pila di pulsanti neutri.',
    distintivi: 'Un colore per personaggio che riempie lo schermo; il nome gigante tono su tono; il selettore con le frecce sotto i piedi; GIOCA nero con il testo lime; il logo con la pallina la cui cucitura disegna una S.',
    carattere: 'Caldo e diretto, da vetrina. Il personaggio è il protagonista, l\'interfaccia resta sobria.',
    riusciti: 'È l\'unica direzione che cambia faccia con il personaggio scelto: ogni giocatore ha il suo menu. Pulsanti bianchi e neri si leggono su ogni colore. Il personaggio è grande e ben visibile.',
    limiti: 'Alcuni colori sono vicini a quelli dei vestiti e il personaggio si stacca meno (Aura sull\'arancio). Le undici tinte vanno tenute in equilibrio con il lime di GIOCA. Il nome compare due volte, gigante e nel selettore.',
    riferimenti: [
      { titolo: 'Selezione personaggio a colonne di colore (pin-A178)', url: 'https://www.pinterest.com/pin/226376318758954021/' },
      { titolo: 'Brawl Stars, lobby principale (g37)', url: 'https://interfaceingame.com/screenshots/brawl-stars-main-menu/' },
      { titolo: 'Riders Republic, personalizzazione (g42)', url: 'https://store.steampowered.com/app/2290180/' },
      { titolo: 'Vorthane: Fantasy Game Menu Concept (D16)', url: 'https://dribbble.com/shots/27830670-Vorthane-Fantasy-Game-Menu-Concept' },
    ],
  },
};
