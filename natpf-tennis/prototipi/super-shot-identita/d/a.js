// A · Diretta — il menu parla come la grafica di una diretta di tennis: barre da tabellone, sovrimpressione con il nome,
// il pallino di chi serve. Fondo chiaro da studio, il tuo personaggio in campo. Riferimenti: pin-B127, D93, D96, g04, g01.
import { icona } from '../icone.js';

const C = { carta: '#EDF0F4', inch: '#0E1A3A', lime: '#C8F031', blu: '#1F5BD6', linea: '#C6CEDA', bianco: '#FFFFFF', corallo: '#FF5B3A' };
const DISPLAY = "'Sofia Sans Extra Condensed', 'Arial Narrow', sans-serif", TESTO = "'Sofia Sans', 'Segoe UI', sans-serif";

function logo(v = 'menu'){
  const mono = v === 'mono';
  const fondo = mono ? C.inch : C.inch, acc = mono ? '#ffffff' : C.lime;
  return `<svg class="a-logo-svg a-logo-${v}" viewBox="0 0 430 150" role="img" aria-label="Super Shot">
    <rect x="0" y="0" width="364" height="70" fill="${fondo}"/>
    <rect x="0" y="78" width="364" height="70" fill="${fondo}"/>
    <rect x="372" y="0" width="58" height="148" fill="${acc}"/>
    <path d="M415 10 C384 34 418 58 401 74 C384 90 418 114 387 138" fill="none" stroke="${fondo}" stroke-width="7" stroke-linecap="square"/>
    <circle cx="34" cy="35" r="12" fill="${acc}"/>
    <text x="62" y="60" fill="#fff" font-family="${DISPLAY}" font-weight="900" font-style="italic" font-size="66" letter-spacing="1">SUPER</text>
    <text x="62" y="138" fill="#fff" font-family="${DISPLAY}" font-weight="900" font-style="italic" font-size="66" letter-spacing="1">SHOT</text>
  </svg>`;
}

const ic = n => icona(n, 'linea', { tratto: 3.6, punte: 'square' });

function menu(){
  return `<div class="a-ui">
    <div class="a-logo">${logo('menu')}</div>
    <div class="a-stato"><span class="pt"></span>Telefono collegato</div>
    <div class="a-opz" data-t data-voce="Opzioni">${ic('opzioni')}<span>Opzioni</span></div>
    <nav class="a-voci">
      <div class="a-bar a-gioca" data-t data-primo data-voce="Gioca"><span class="tab">${icona('gioca', 'pieno')}</span><span class="txt">GIOCA</span><span class="sub">Contro il computer</span></div>
      <div class="a-bar" data-t data-voce="In due qui"><span class="tab">${ic('indue')}</span><span class="txt">IN DUE QUI</span></div>
      <div class="a-bar" data-t data-voce="Sfida un amico"><span class="tab">${ic('sfida')}</span><span class="txt">SFIDA UN AMICO</span></div>
      <div class="a-griglia">
        <div class="a-bar a-pic" data-t data-voce="Allenamento"><span class="tab">${ic('allenamento')}</span><span class="txt">ALLENAMENTO</span></div>
        <div class="a-bar a-pic" data-t data-voce="Minigiochi"><span class="tab">${ic('minigiochi')}</span><span class="txt">MINIGIOCHI</span></div>
        <div class="a-bar a-pic" data-t data-voce="Spogliatoio"><span class="tab">${ic('spogliatoio')}</span><span class="txt">SPOGLIATOIO</span></div>
        <div class="a-bar a-pic" data-t data-voce="Classifiche"><span class="tab">${ic('classifiche')}</span><span class="txt">CLASSIFICHE</span></div>
      </div>
    </nav>
    <div class="a-bug" aria-label="Ultima partita">
      <div class="h">Ultima partita</div>
      <div class="r"><span class="srv"></span><b>AURA</b><i class="v">2</i></div>
      <div class="r"><span class="srv off"></span><b>BLU</b><i>1</i></div>
    </div>
    <div class="a-terzo"><span class="ruolo">Il tuo personaggio</span><b>AURA</b></div>
    <div class="a-piede"><span>${icona('telefono', 'linea', { tratto: 3 })}Punta e tocca per scegliere</span><span>Tieni premuto per ricentrare</span></div>
  </div>`;
}

const css = `
.dir-a{--carta:${C.carta};--inch:${C.inch};--lime:${C.lime};--blu:${C.blu};--linea:${C.linea};--corallo:${C.corallo};--d:${DISPLAY};--t:${TESTO}}
#tv.dir-a{background:var(--carta)}
.dir-a .a-fondo{position:absolute;inset:0;background:linear-gradient(180deg,#E3E8EF 0%,#EEF1F5 55%,#E6EBF1 100%)}
.dir-a .a-fondo::after{content:"";position:absolute;left:0;right:0;top:118px;height:2px;background:var(--linea)}
.dir-a .a-ui{position:absolute;inset:0;font-family:var(--t);color:var(--inch)}
.dir-a .a-logo{position:absolute;left:96px;top:64px;width:300px}
.dir-a .a-logo-svg{display:block;width:100%;height:auto}
.dir-a .a-stato{position:absolute;right:340px;top:84px;display:flex;align-items:center;gap:14px;font:700 26px/1 var(--t);letter-spacing:.06em;text-transform:uppercase}
.dir-a .a-stato .pt{width:16px;height:16px;border-radius:50%;background:var(--lime);box-shadow:0 0 0 4px var(--inch)}
.dir-a .a-opz{position:absolute;right:96px;top:62px;height:68px;padding:0 26px 0 18px;display:flex;align-items:center;gap:14px;background:#fff;border:3px solid var(--inch);
  font:800 30px/1 var(--d);font-style:italic;text-transform:uppercase;letter-spacing:.04em;transition:background .15s,color .15s,transform .15s}
.dir-a .a-opz svg{width:40px;height:40px;--icona-fondo:#fff}
.dir-a .a-opz.fuoco{background:var(--inch);color:#fff;--icona-fondo:var(--inch)}
.dir-a .a-opz.fuoco svg{--icona-fondo:var(--inch)}

.dir-a .a-voci{position:absolute;left:96px;top:292px;width:840px;display:grid;gap:14px}
.dir-a .a-bar{position:relative;display:flex;align-items:center;gap:26px;height:104px;width:720px;background:var(--inch);color:#fff;
  clip-path:polygon(0 0,100% 0,calc(100% - 30px) 100%,0 100%);transition:transform .16s ease-out,background .16s,color .16s;
  animation:a-tendina .5s cubic-bezier(.2,.8,.2,1) both}
.dir-a .a-bar .tab{width:104px;align-self:stretch;display:grid;place-items:center;background:var(--blu);color:#fff;flex:none}
.dir-a .a-bar .tab svg{width:52px;height:52px}
.dir-a .a-bar .txt{font:900 66px/1 var(--d);font-style:italic;letter-spacing:.01em;padding-top:4px}
.dir-a .a-bar.fuoco{background:#fff;color:var(--inch);transform:translateX(18px)}
.dir-a .a-bar.fuoco .tab{background:var(--inch);color:var(--lime)}
.dir-a .a-gioca{height:176px;width:840px;background:var(--lime);color:var(--inch)}
.dir-a .a-gioca .tab{width:150px;background:var(--inch);color:var(--lime)}
.dir-a .a-gioca .tab svg{width:74px;height:74px}
.dir-a .a-gioca .txt{font-size:150px;margin-top:6px}
.dir-a .a-gioca .sub{font:700 30px/1.1 var(--t);text-transform:uppercase;letter-spacing:.06em;align-self:flex-end;margin:0 0 30px -4px}
.dir-a .a-gioca.fuoco{background:var(--lime);transform:translateX(18px);box-shadow:inset 0 -12px 0 var(--inch)}
.dir-a .a-griglia{display:grid;grid-template-columns:1fr 1fr;gap:14px;width:720px;margin-top:12px}
.dir-a .a-pic{height:88px;width:auto;gap:18px}
.dir-a .a-pic .tab{width:84px}
.dir-a .a-pic .tab svg{width:42px;height:42px}
.dir-a .a-pic .txt{font-size:42px}
.dir-a .a-voci > :nth-child(2){animation-delay:.06s}.dir-a .a-voci > :nth-child(3){animation-delay:.12s}
.dir-a .a-griglia > :nth-child(1){animation-delay:.18s}.dir-a .a-griglia > :nth-child(2){animation-delay:.22s}
.dir-a .a-griglia > :nth-child(3){animation-delay:.26s}.dir-a .a-griglia > :nth-child(4){animation-delay:.3s}
@keyframes a-tendina{from{clip-path:polygon(0 0,0 0,0 100%,0 100%)}to{clip-path:polygon(0 0,100% 0,calc(100% - 30px) 100%,0 100%)}}

.dir-a .a-bug{position:absolute;left:1000px;top:292px;width:330px;background:#fff;border:3px solid var(--inch);font-family:var(--d);animation:a-svela .45s .3s both}
.dir-a .a-bug .h{background:var(--inch);color:#fff;font:700 22px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;padding:10px 16px}
.dir-a .a-bug .r{display:flex;align-items:center;gap:14px;height:62px;padding-left:16px;border-top:2px solid var(--linea)}
.dir-a .a-bug .r b{flex:1;font:800 44px/1 var(--d);font-style:italic}
.dir-a .a-bug .r i{width:70px;align-self:stretch;display:grid;place-items:center;font:900 46px/1 var(--d);font-style:normal;background:#E4E9F0}
.dir-a .a-bug .r i.v{background:var(--lime)}
.dir-a .a-bug .srv{width:14px;height:14px;border-radius:50%;background:var(--inch)}
.dir-a .a-bug .srv.off{background:transparent}
.dir-a .a-terzo{position:absolute;right:150px;bottom:118px;display:flex;flex-direction:column;align-items:flex-start;animation:a-svela .45s .45s both}
.dir-a .a-terzo .ruolo{background:var(--lime);color:var(--inch);font:800 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;padding:10px 16px}
.dir-a .a-terzo b{display:block;background:var(--inch);color:#fff;font:900 112px/1 var(--d);font-style:italic;padding:10px 56px 4px 22px;clip-path:polygon(0 0,100% 0,calc(100% - 28px) 100%,0 100%)}
.dir-a .a-piede{position:absolute;left:96px;right:96px;bottom:54px;display:flex;gap:40px;font:600 26px/1 var(--t);color:#4A5672}
.dir-a .a-piede span{display:flex;align-items:center;gap:12px}
.dir-a .a-piede svg{width:30px;height:30px}
@keyframes a-svela{from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0 0 0 0)}}
#tv.dir-a.ridotto *{animation:none!important;transition:none!important}
.dir-a .a-cur{width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:var(--inch);display:grid;place-items:center;box-shadow:0 0 0 5px #fff}
.dir-a .a-cur::after{content:"";width:16px;height:16px;border-radius:50%;background:var(--lime)}

/* scheda */
.dir-a .campione{zoom:.42}
.dir-a .campione .a-bar{animation:none}
.dir-a .tipo-d{font:900 120px/0.9 var(--d);font-style:italic}
.dir-a .tipo-n{font:900 96px/0.9 var(--d)}
.dir-a .tipo-t{font:500 26px/1.35 var(--t)}
.dir-a .tipo-e{font:700 18px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;opacity:.7}
.dir-a .ico-scheda{display:grid;place-items:center;width:72px;height:72px;background:var(--blu);color:#fff}
.dir-a .ico-scheda svg{width:44px;height:44px}
`;

const icone = ['gioca', 'indue', 'sfida', 'allenamento', 'minigiochi', 'spogliatoio', 'classifiche', 'opzioni', 'telefono']
  .map(n => `<span class="ico-scheda">${n === 'gioca' ? icona('gioca', 'pieno') : ic(n)}</span>`).join('');

export default {
  id: 'a', nome: 'Diretta',
  idea: 'Il menu parla come la grafica di una diretta di tennis: barre da tabellone, sovrimpressioni, il pallino del servizio.',
  font: 'family=Sofia+Sans+Extra+Condensed:ital,wght@0,800;0,900;1,700;1,800;1,900&family=Sofia+Sans:wght@500;600;700;800',
  css, logo, menu,
  fondo: '<div class="a-fondo"></div>',
  cursore: '<div class="a-cur"></div>',
  scena: {
    sfondo: null, ambiente: 'campo', luci: 'studio', esposizione: 1.05, materiale: 'vero',
    campo: { superficie: '#C3CEDD', fuori: '#D5DCE6', linee: '#FFFFFF', rete: '#1A2033', nastro: '#F4F6F8', margine: 16 },
    nebbia: { colore: '#E8ECF2', vicino: 9, lontano: 32 },
    attori: [{ id: 'aura', x: 1.2, z: 9.4, ry: -0.3, stato: 'eroe' }],
    camera: { pos: [0, 1.0, 14.5], look: [0, 1.0, 9.4], fov: 30 },
    parallasse: 0.18, deriva: { ampiezza: 0.08, velocita: 0.18 }, racchetta: '#0E1A3A',
  },
  scheda: {
    fondo: C.carta, inchiostro: C.inch, fondoLogo: '#fff',
    loghi: `<div style="width:220px">${logo('mono')}</div><span class="tipo-e">Versione a un colore</span>`,
    palette: [
      { nome: 'Carta da studio', hex: C.carta, ruolo: 'fondo' },
      { nome: 'Blu notte', hex: C.inch, ruolo: 'barre, testo' },
      { nome: 'Lime', hex: C.lime, ruolo: 'solo GIOCA e chi vince' },
      { nome: 'Blu campo', hex: C.blu, ruolo: 'linguette, campo' },
      { nome: 'Grigio riga', hex: C.linea, ruolo: 'righe e separatori' },
    ],
    caratteri: `<div class="tipo-d">GIOCA · 15-30</div><div class="tipo-e">Sofia Sans Extra Condensed · nero corsivo · titoli, voci, numeri</div>
      <div class="tipo-t">Contro il computer · Telefono collegato · Tieni premuto per ricentrare</div><div class="tipo-e">Sofia Sans · medio e grassetto · etichette e indicazioni</div>`,
    componenti: `<div class="campione"><div class="a-bar a-gioca"><span class="tab">${icona('gioca', 'pieno')}</span><span class="txt">GIOCA</span><span class="sub">Contro il computer</span></div></div>
      <div class="campione"><div class="a-bar"><span class="tab">${ic('indue')}</span><span class="txt">IN DUE QUI</span></div></div>
      <div class="campione"><div class="a-bar fuoco" style="transform:none"><span class="tab">${ic('sfida')}</span><span class="txt">A FUOCO</span></div></div>
      <div class="campione" style="position:relative;height:auto"><div class="a-bug" style="position:static;animation:none"><div class="h">Tabellino</div><div class="r"><span class="srv"></span><b>AURA</b><i class="v">2</i></div><div class="r"><span class="srv off"></span><b>BLU</b><i>1</i></div></div></div>`,
    icone,
    superfici: 'Fondo chiaro grigio-azzurro come uno studio televisivo; superfici piene blu notte senza ombre sfumate; il campo blu sfuma nel fondo con la distanza. Angoli vivi e tagli diagonali sulle barre, come i tabelloni. Decorazioni ridotte a ciò che serve: linguette, pallino del servizio, una riga orizzontale.',
    movimento: 'Le barre entrano da sinistra come una tendina della diretta, una dopo l\'altra; tabellino e sovrimpressione arrivano da destra. La voce a fuoco avanza di qualche pixel e diventa bianca. Niente rimbalzi, niente bagliori; la camera respira appena.',
    telefono: { bg: C.carta, ink: C.inch, pad: C.inch, padInk: '#fff', ind: '#fff', indInk: C.inch, acc: C.lime, accInk: C.inch, font: TESTO, r: '4px', rPiccolo: '2px',
      titolo: `italic 900 34px/0.95 ${DISPLAY}`, logo: `<div style="width:96px">${logo('menu')}</div>`,
      icona: '<div class="a-cur" style="margin:0"></div>' },
  },
  descrizione: {
    concetto: 'Il menu parla come la grafica di una diretta di tennis: barre del tabellone, il nome del giocatore in sovrimpressione, il pallino di chi serve. Fondo chiaro da studio e il tuo personaggio in campo.',
    distintivi: 'Logo a tabellone con il pallino del servizio; voci come barre da diretta tagliate in diagonale; il nome del personaggio in sovrimpressione; il risultato dell\'ultima partita come un tabellino.',
    carattere: 'Sportivo e televisivo. Adulto ma vivace, serio quanto basta per sembrare uno sport vero.',
    riusciti: 'Si legge da lontano: barre grandi e contrasto alto. GIOCA è l\'unica cosa lime. Il linguaggio del tabellone è del tennis e continua da solo in partita (punteggio, chi serve, fine partita).',
    limiti: 'Se le barre aumentano diventa un elenco televisivo e perde il gioco; meno colorata di altre direzioni. Il fondo chiaro chiede un campo 3D pulito.',
    riferimenti: [
      { titolo: 'Tabellini del calcio inglese (pin-B127)', url: 'https://www.pinterest.com/amkid777/%D1%88%D0%B0%D0%B1%D0%BB%D0%BE%D0%BD%D0%B8/' },
      { titolo: 'Roland Garros Scoreboard Motion (D93)', url: 'https://dribbble.com/shots/27414244-Roland-Garros-Scoreboard-Motion' },
      { titolo: 'Scoreboard, Jeffrey Leong (D96)', url: 'https://dribbble.com/shots/5200289-Scoreboard' },
      { titolo: 'TopSpin 2K25, menu e HUD (g01, g04)', url: 'https://store.steampowered.com/app/1785650/' },
    ],
  },
};
