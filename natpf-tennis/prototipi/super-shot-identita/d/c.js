// C · Blocchi — l'immediatezza dei giochi d'azione, da grandi: blocchi di colore pieno con un compito ciascuno e icone
// grandi. Quattro colori: lime = GIOCA, blu = giocare con altri, corallo = migliorare, inchiostro = il tuo. Angoli stretti,
// un'inclinazione comune, il labbro sotto come un tasto. Riferimenti: g23 (eFootball), g37 (Brawl Stars), pin-A229.
import { icona } from '../icone.js';

const C = { carta: '#F2F4F7', lime: '#C6F02E', limeS: '#8DB012', blu: '#2F5BFF', bluS: '#1A37B8', corallo: '#FF5A36', coralloS: '#C2361A',
  inch: '#15161C', inchS: '#000000', inchA: '#4C5060', ciano: '#1EB5EC', cianoS: '#0F7FAE', riga: '#DDE2EA' };
const DISPLAY = "'Kanit', 'Arial Black', sans-serif", TESTO = "'Figtree', 'Segoe UI', sans-serif";

function logo(v = 'menu'){
  const mono = v === 'mono';
  // targa inchiostro con la scritta bianca e il labbro lime; la pallina lime piccola (nella versione a un colore tutto inchiostro e bianco)
  const faccia = C.inch, labbro = mono ? C.inch : C.lime, testo = '#fff', palla = mono ? '#fff' : C.lime;
  return `<svg class="c-logo-svg c-logo-${v}" viewBox="0 0 364 190" role="img" aria-label="Super Shot">
    <path d="M22 0 H362 L342.7 184 H2.7 Z" fill="${labbro}"/>
    <path d="M22 0 H362 L344 170 H4 Z" fill="${faccia}"/>
    <text x="36" y="80" fill="${testo}" font-family="${DISPLAY}" font-weight="900" font-style="italic" font-size="82" letter-spacing="-1">SUPER</text>
    <text x="26" y="154" fill="${testo}" font-family="${DISPLAY}" font-weight="900" font-style="italic" font-size="82" letter-spacing="-1">SHOT</text>
    <circle cx="282" cy="128" r="17" fill="${palla}"/>
    <path d="M271 116 C278 122 277 134 270 140 M293 116 C286 122 287 134 294 140" fill="none" stroke="${faccia}" stroke-width="3.5" stroke-linecap="round"/>
  </svg>`;
}

const duo = (n, acc) => `<span class="ic" style="--icona-acc:${acc}">${icona(n, 'duo')}</span>`;

function blocco(voce, testo, cls, icona_, acc, extra = ''){
  return `<div class="c-blk ${cls}" data-t data-voce="${voce}"${voce === 'Gioca' ? ' data-primo' : ''}><div class="dentro">${duo(icona_, acc)}<span class="txt">${testo}</span>${extra}</div></div>`;
}

function menu(){
  return `<div class="c-ui">
    <div class="c-logo">${logo('menu')}</div>
    <div class="c-stato"><span class="pt"></span>Telefono collegato</div>
    <div class="c-opz-w">${blocco('Opzioni', 'OPZIONI', 'c-ink c-opz', 'opzioni', C.inchA)}</div>
    <div class="c-mosaico">
      ${blocco('Gioca', 'GIOCA', 'c-lime c-gioca', 'pallina', '#fff', '<span class="sub">Contro il computer</span>')}
      ${blocco('In due qui', 'IN DUE QUI', 'c-blu c-medio c-b1', 'indue', C.bluS)}
      ${blocco('Sfida un amico', 'SFIDA<br>UN AMICO', 'c-blu c-medio c-b2', 'sfida', C.bluS)}
      ${blocco('Allenamento', 'ALLENAMENTO', 'c-cor c-basso c-p1', 'allenamento', '#fff')}
      ${blocco('Minigiochi', 'MINIGIOCHI', 'c-cor c-basso c-p2', 'minigiochi', '#fff')}
      ${blocco('Spogliatoio', 'SPOGLIATOIO', 'c-ink c-basso c-p3', 'spogliatoio', C.inchA)}
      ${blocco('Classifiche', 'CLASSIFICHE', 'c-ink c-basso c-p4', 'classifiche', C.inchA)}
    </div>
    <div class="c-nome">FULMINE</div>
    <div class="c-piede"><span>${icona('telefono', 'pieno')}Punta e tocca per scegliere</span><span>Tieni premuto per ricentrare</span></div>
  </div>`;
}

const css = `
.dir-c{--carta:${C.carta};--lime:${C.lime};--lime-s:${C.limeS};--blu:${C.blu};--blu-s:${C.bluS};--cor:${C.corallo};--cor-s:${C.coralloS};
  --inch:${C.inch};--inch-s:${C.inchS};--ciano:${C.ciano};--ciano-s:${C.cianoS};--riga:${C.riga};--d:${DISPLAY};--t:${TESTO}}
#tv.dir-c{background:var(--carta)}
.dir-c .c-fondo{position:absolute;inset:0;background:var(--carta)}
.dir-c .c-lastra{position:absolute;left:1262px;top:54px;width:520px;height:948px;background:var(--ciano);transform:skewX(-6deg);transform-origin:0 100%;
  box-shadow:inset 0 -18px 0 var(--ciano-s);animation:c-taglio-su .45s .1s cubic-bezier(.2,.8,.2,1) both}
.dir-c .c-ui{position:absolute;inset:0;font-family:var(--t);color:var(--inch)}
.dir-c .c-logo{position:absolute;left:96px;top:54px;width:250px}
.dir-c .c-logo-svg{display:block;width:100%;height:auto}
.dir-c .c-stato{position:absolute;right:1092px;top:72px;height:56px;white-space:nowrap;display:flex;align-items:center;gap:14px;font:800 26px/1 var(--t);letter-spacing:.04em;text-transform:uppercase}
.dir-c .c-stato .pt{width:20px;height:20px;border-radius:50%;background:var(--lime);box-shadow:0 0 0 4px var(--inch)}
.dir-c .c-opz-w{position:absolute;left:880px;top:54px;width:268px;height:92px;transform:skewX(-6deg)}
.dir-c .c-nome{position:absolute;right:120px;top:86px;font:900 66px/1 var(--d);font-style:italic;color:var(--inch);letter-spacing:-.01em;animation:c-taglio .3s .45s both}
.dir-c .c-piede{position:absolute;left:96px;bottom:54px;display:flex;gap:40px;font:700 26px/1 var(--t);color:#4B5163}
.dir-c .c-piede span{display:flex;align-items:center;gap:12px}
.dir-c .c-piede svg{width:30px;height:30px}

.dir-c .c-mosaico{position:absolute;left:96px;top:240px;width:1052px;height:704px;display:grid;grid-template-columns:515px 123px 370px;grid-template-rows:199px 199px 120px 120px;
  gap:22px;transform:skewX(-6deg);transform-origin:0 100%}
.dir-c .c-gioca{grid-column:1/3;grid-row:1/3}
.dir-c .c-b1{grid-column:3;grid-row:1}.dir-c .c-b2{grid-column:3;grid-row:2}
.dir-c .c-p1{grid-column:1;grid-row:3}.dir-c .c-p2{grid-column:2/4;grid-row:3}
.dir-c .c-p3{grid-column:1;grid-row:4}.dir-c .c-p4{grid-column:2/4;grid-row:4}
.dir-c .c-blk{position:relative;background:var(--f);color:var(--c-ink,#fff);box-shadow:inset 0 -10px 0 var(--s);
  transition:transform .12s cubic-bezier(.3,.7,.2,1),box-shadow .12s;animation:c-taglio .28s cubic-bezier(.2,.8,.2,1) both}
.dir-c .c-blk .dentro{position:absolute;inset:0 0 10px;transform:skewX(6deg);transform-origin:0 100%}
.dir-c .c-blk .txt{position:absolute;font:800 56px/.92 var(--d);font-style:italic;letter-spacing:-.005em;white-space:nowrap}
.dir-c .c-blk .ic{position:absolute;display:block;color:var(--c-ink,#fff)}
.dir-c .c-blk .ic svg{width:100%;height:100%}
.dir-c .c-blk.fuoco{transform:translateY(-10px);box-shadow:inset 0 -10px 0 var(--s),0 10px 0 var(--s),0 22px 0 rgba(21,22,28,.16)}
.dir-c .c-blk.fuoco::after{content:"";position:absolute;inset:-8px -8px -18px;border:6px solid var(--inch);pointer-events:none}
.dir-c .c-blk.premuto{transform:translateY(0);box-shadow:inset 0 -4px 0 var(--s)}
.dir-c .c-lime{--f:var(--lime);--s:var(--lime-s);--c-ink:var(--inch)}
.dir-c .c-blu{--f:var(--blu);--s:var(--blu-s);--c-ink:#fff}
.dir-c .c-cor{--f:var(--cor);--s:var(--cor-s);--c-ink:var(--inch)}
.dir-c .c-ink{--f:var(--inch);--s:#000;--c-ink:#fff}
.dir-c .c-ink.fuoco::after{border-color:var(--lime-s)}

.dir-c .c-gioca .ic{left:44px;top:40px;width:128px;height:128px}
.dir-c .c-gioca .txt{left:36px;bottom:72px;font:900 196px/.8 var(--d);font-style:italic;letter-spacing:-.02em}
.dir-c .c-gioca .sub{position:absolute;left:44px;bottom:30px;font:800 32px/1 var(--t);text-transform:uppercase;letter-spacing:.04em}
.dir-c .c-medio .ic{right:26px;top:22px;width:92px;height:92px}
.dir-c .c-medio .txt{left:30px;bottom:24px}
.dir-c .c-basso .ic{left:24px;top:20px;width:74px;height:74px}
.dir-c .c-basso .txt{left:118px;top:28px;font-size:54px}
.dir-c .c-opz{position:absolute;inset:0}
.dir-c .c-opz .ic{left:18px;top:16px;width:52px;height:52px}
.dir-c .c-opz .txt{left:80px;top:24px;font-size:40px}

.dir-c .c-mosaico > :nth-child(2){animation-delay:.06s}.dir-c .c-mosaico > :nth-child(3){animation-delay:.1s}
.dir-c .c-mosaico > :nth-child(4){animation-delay:.14s}.dir-c .c-mosaico > :nth-child(5){animation-delay:.18s}
.dir-c .c-mosaico > :nth-child(6){animation-delay:.22s}.dir-c .c-mosaico > :nth-child(7){animation-delay:.26s}
@keyframes c-taglio{from{clip-path:inset(-40px 100% -40px -40px)}to{clip-path:inset(-40px -40px -40px -40px)}}
@keyframes c-taglio-su{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(0 0 0 0)}}
#tv.dir-c.ridotto *{animation:none!important;transition:none!important}
.dir-c .c-cur{width:58px;height:48px;margin:-24px 0 0 -29px;background:#fff;transform:skewX(-6deg);box-shadow:inset 0 0 0 5px var(--inch),inset 0 -12px 0 var(--inch)}

/* scheda */
.dir-c .campione{zoom:.42}
.dir-c .campione .c-blk{animation:none;transform:skewX(-6deg)}
.dir-c .campione .c-blk.fuoco{transform:skewX(-6deg) translateY(-10px)}
.dir-c .tipo-d{font:900 130px/.9 var(--d);font-style:italic;letter-spacing:-.02em}
.dir-c .tipo-n{font:800 60px/1 var(--d);font-style:italic}
.dir-c .tipo-t{font:600 26px/1.35 var(--t)}
.dir-c .tipo-e{font:800 17px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;opacity:.7}
.dir-c .ico-scheda{display:grid;place-items:center;width:76px;height:76px;background:var(--f);color:var(--c-ink,#fff);box-shadow:inset 0 -6px 0 var(--s)}
.dir-c .ico-scheda svg{width:52px;height:52px;margin-bottom:4px}
`;

const icone = [['pallina', 'c-lime', '#fff'], ['indue', 'c-blu', C.bluS], ['sfida', 'c-blu', C.bluS], ['allenamento', 'c-cor', '#fff'], ['minigiochi', 'c-cor', '#fff'],
  ['spogliatoio', 'c-ink', C.inchA], ['classifiche', 'c-ink', C.inchA], ['opzioni', 'c-ink', C.inchA], ['telefono', 'c-blu', C.bluS]]
  .map(([n, cls, acc]) => `<span class="ico-scheda ${cls}" style="--icona-acc:${acc}">${icona(n, 'duo')}</span>`).join('');

export default {
  id: 'c', nome: 'Blocchi',
  idea: 'Blocchi di colore pieno, uno per compito, con icone grandi e il labbro sotto come un tasto. Il tuo personaggio sulla sua lastra.',
  font: 'family=Kanit:ital,wght@0,800;0,900;1,800;1,900&family=Figtree:wght@600;700;800',
  css, logo, menu,
  fondo: '<div class="c-fondo"><div class="c-lastra"></div></div>',
  cursore: '<div class="c-cur"></div>',
  scena: {
    sfondo: null, ambiente: 'nessuno', luci: 'studio', esposizione: 1.05, materiale: 'toon', macchia: 0.8,
    attori: [{ id: 'fulmine', x: 1.47, z: 0, ry: -0.3, stato: 'eroe' }],
    camera: { pos: [0, 1.04, 5.12], look: [0, 1.04, 0], fov: 30 },
    parallasse: 0.06, deriva: { ampiezza: 0.03, velocita: 0.2 }, racchetta: C.inch,
  },
  alFuoco(el, { sc }){
    const v = el?.dataset.voce;
    const st = { 'In due qui': 'saluto', 'Sfida un amico': 'saluto', 'Allenamento': 'pronto', 'Minigiochi': 'pronto' }[v] || 'eroe';
    sc.stato(0, st);
  },
  scheda: {
    fondo: C.carta, inchiostro: C.inch, fondoLogo: '#fff',
    loghi: `<div style="width:170px">${logo('mono')}</div><span class="tipo-e">Versione a un colore</span>`,
    palette: [
      { nome: 'Carta fredda', hex: C.carta, ruolo: 'fondo' },
      { nome: 'Lime', hex: C.lime, ruolo: 'GIOCA; nel logo solo labbro e pallina' },
      { nome: 'Blu', hex: C.blu, ruolo: 'giocare con altri' },
      { nome: 'Corallo', hex: C.corallo, ruolo: 'migliorare' },
      { nome: 'Inchiostro', hex: C.inch, ruolo: 'il tuo: spogliatoio, classifiche, opzioni' },
      { nome: 'Ciano Fulmine', hex: C.ciano, ruolo: 'la lastra del personaggio (cambia con lui)' },
    ],
    caratteri: `<div class="tipo-d">GIOCA</div><div class="tipo-n">SFIDA UN AMICO · 121 KM/H</div><div class="tipo-e">Kanit · 800-900 corsivo · voci, logo, numeri</div>
      <div class="tipo-t">Contro il computer · Telefono collegato · Tieni premuto per ricentrare</div><div class="tipo-e">Figtree · 600-800 · etichette e indicazioni</div>`,
    componenti: `<div class="campione" style="width:620px;height:400px;position:relative">${blocco('Gioca', 'GIOCA', 'c-lime c-gioca', 'pallina', '#fff', '<span class="sub">Contro il computer</span>').replace('class="c-blk', 'style="position:absolute;inset:0" class="c-blk')}</div>
      <div class="campione" style="width:370px;height:199px;position:relative">${blocco('In due qui', 'IN DUE QUI', 'c-blu c-medio', 'indue', C.bluS).replace('class="c-blk', 'style="position:absolute;inset:0" class="c-blk')}</div>
      <div class="campione" style="width:515px;height:120px;position:relative;margin-top:20px">${blocco('Allenamento', 'ALLENAMENTO', 'c-cor c-basso fuoco', 'allenamento', '#fff').replace('class="c-blk', 'style="position:absolute;inset:0" class="c-blk')}</div>
      <div class="campione" style="width:515px;height:120px;position:relative">${blocco('Spogliatoio', 'SPOGLIATOIO', 'c-ink c-basso', 'spogliatoio', C.inchA).replace('class="c-blk', 'style="position:absolute;inset:0" class="c-blk')}</div>
      <span class="tipo-e">Il blocco corallo è a fuoco: sale, mostra il labbro e prende il bordo</span>`,
    icone,
    superfici: 'Fondo chiaro freddo e campi di colore pieno, senza sfumature né trame. Ogni blocco ha la stessa inclinazione e il labbro sotto in una tinta più scura, come un tasto. Angoli vivi, nessun contorno a riposo (il bordo inchiostro compare solo sulla voce a fuoco), nessun oggetto decorativo: l\'unica forma grande è la lastra inclinata del personaggio, del suo colore.',
    movimento: 'I blocchi entrano con un taglio rapido da sinistra, uno dopo l\'altro; la lastra sale dal basso. Il blocco a fuoco sale di 10 px e mostra il labbro, come un tasto pronto a essere premuto; premuto, scende. Il personaggio cambia posa con la voce: saluta per giocare con altri, si mette in guardia per allenamento e minigiochi. Niente rimbalzi né molle.',
    telefono: { bg: C.carta, ink: C.inch, pad: C.blu, padInk: '#fff', ind: C.inch, indInk: '#fff', acc: C.lime, accInk: C.inch, font: TESTO, r: '6px', rPiccolo: '4px',
      titolo: `italic 900 36px/0.92 ${DISPLAY}`, logo: `<div style="width:84px">${logo('piccolo')}</div>`, ombra: `inset 0 -10px 0 ${C.bluS}`,
      icona: `<span style="display:block;width:64px;height:64px;--icona-acc:${C.bluS}">${icona('pallina', 'duo')}</span>` },
  },
  descrizione: {
    concetto: 'Ogni compito ha un colore pieno e un blocco con un\'icona grande: lime per giocare, blu per giocare con altri, corallo per migliorare, inchiostro per le tue cose. Il blocco GIOCA domina; il tuo personaggio sta a destra sulla sua lastra.',
    distintivi: 'Blocchi inclinati con il labbro sotto, come tasti; quattro colori con un significato fisso; icone a due toni grandi; logo su una targa inchiostro inclinata con il labbro lime; il personaggio cambia posa secondo la voce.',
    carattere: 'Pop e diretto, da gioco d\'azione, ma con angoli stretti e una tipografia sportiva invece delle forme tonde.',
    riusciti: 'Da lontano si legge il colore prima della parola: si capisce subito dove andare. GIOCA è il blocco più grande e l\'unico lime nel menu. Il labbro rende i blocchi premibili senza ombre sfumate.',
    limiti: 'Quattro colori pieni sono tanti: se si aggiungono voci o badge diventa un gioco da telefono. Il corsivo inclinato su tutto può stancare. La lastra ciano del personaggio è un quinto colore e cambia con lui.',
    riferimenti: [
      { titolo: 'eFootball, schermata Home (g23)', url: 'https://www.youtube.com/watch?v=-iWRudrTHCk' },
      { titolo: 'Brawl Stars, lobby principale (g37)', url: 'https://interfaceingame.com/screenshots/brawl-stars-main-menu/' },
      { titolo: 'LINE Soccer Eleven, tessere a colori pieni (pin-A229)', url: 'http://www.4gamer.net/games/260/G026027/screenshot.html' },
      { titolo: 'Riders Republic, personalizzazione su fondo chiaro (g42)', url: 'https://store.steampowered.com/app/2290180/' },
    ],
  },
};
