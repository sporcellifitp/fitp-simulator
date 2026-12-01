// I · Studio · stile di tutto il percorso. Misure in px della TV 1920 × 1080. Colori: lo studio (--c, --n dal fondo), nero
// #0E0E10, bianco, lime solo per l'azione principale (e per «Perfetto», come l'anello giusto). Angoli da 6 px.
import { C, DISPLAY, TESTO, STUDI } from './comune.js';

const ENTRA = 'cubic-bezier(.2,.8,.2,1)';
export const css = `
.dir-i{--nero:${C.nero};--bianco:${C.bianco};--lime:${C.lime};--d:${DISPLAY};--t:${TESTO};--c:${STUDI.aura.c};--n:${STUDI.aura.n};--grigio:#2B2B31}
#tv.dir-i{background:var(--c)}

/* ---------- fondo: zone di colore con il nome gigante tono su tono ---------- */
.dir-i .i-fondo{position:absolute;inset:0;overflow:hidden}
.dir-i .i-zona{position:absolute;top:0;bottom:0;overflow:hidden}
.dir-i .i-strato{position:absolute;inset:0;background:var(--c)}
.dir-i .i-strato.vuoto{background:${C.vuoto}}
.dir-i .i-strato.da-destra{animation:i-da-destra .42s cubic-bezier(.3,.7,.2,1) both}
.dir-i .i-strato.da-sinistra{animation:i-da-sinistra .42s cubic-bezier(.3,.7,.2,1) both}
@keyframes i-da-destra{from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0 0 0 0)}}
@keyframes i-da-sinistra{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.dir-i .i-nomeg{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;font-family:var(--d);font-weight:900;line-height:.8;letter-spacing:-.01em;color:var(--n)}
.dir-i .i-nomeg.v{transform:translate(-50%,-50%) rotate(-90deg)}

/* transizione: una tenda del tono scuro dello studio si ritira da sinistra a destra e scopre la schermata nuova */
#tv.dir-i.i-via::after{content:"";position:absolute;inset:0;z-index:7;pointer-events:none;background:var(--n);animation:i-tenda .44s cubic-bezier(.6,0,.25,1) both}
@keyframes i-tenda{from{clip-path:inset(0 0 0 0)}to{clip-path:inset(0 0 0 100%)}}

/* ---------- elementi comuni ---------- */
.dir-i .i-ui{position:absolute;inset:0;font-family:var(--t);color:var(--nero)}
.dir-i .i-logo{position:absolute;left:96px;top:58px;width:380px}
.dir-i .i-logo-svg{display:block;width:100%;height:auto}
.dir-i .i-alto{position:absolute;right:96px;top:54px;display:flex;align-items:center;gap:30px}
.dir-i .i-stato{display:flex;align-items:center;gap:12px;font:700 26px/1 var(--t)}
.dir-i .i-stato .pt{width:16px;height:16px;border-radius:50%;background:var(--nero);box-shadow:0 0 0 4px var(--bianco)}
.dir-i .i-stato.no .pt{background:var(--bianco);box-shadow:inset 0 0 0 4px var(--nero)}
.dir-i .i-et{font:700 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em}
.dir-i .pts{display:inline-flex;gap:7px;align-items:center}
.dir-i .pts i{width:11px;height:11px;border-radius:50%;background:currentColor;animation:i-pt 1.2s infinite}
.dir-i .pts i:nth-child(2){animation-delay:.2s}.dir-i .pts i:nth-child(3){animation-delay:.4s}
@keyframes i-pt{0%,60%,100%{opacity:.25}30%{opacity:1}}

/* testa delle sottoschermate: Indietro bianco e titolo nero sul colore */
.dir-i .i-testa{position:absolute;left:96px;top:54px;display:flex;align-items:center;gap:28px}
.dir-i .i-titolo{position:absolute;left:1104px;top:54px;margin:0;font:900 84px/1 var(--d);letter-spacing:-.015em;white-space:nowrap;padding-top:6px}
.dir-i .i-titolo.due{font-size:80px;line-height:.9}
.dir-i .i-pronti .i-titolo{left:1140px}
.dir-i .i-class .i-titolo{left:880px}
.dir-i .i-ind{display:flex;align-items:center;gap:8px;height:84px;padding:0 26px 0 12px;background:var(--bianco);color:var(--nero);border-radius:6px;font:800 34px/1 var(--d);transition:transform .14s ease-out,background .14s,color .14s}
.dir-i .i-ind svg{width:44px;height:44px;flex:none}
.dir-i .i-ind span{padding-top:2px}
.dir-i .i-ind.fuoco{background:var(--nero);color:var(--bianco);transform:translateY(-8px)}
.dir-i .i-ind.premuto{transform:translateY(-2px)}

/* colonna destra (dove nel menu c'è la pila) */
.dir-i .i-dx{position:absolute;left:1104px;top:200px;width:720px;display:flex;flex-direction:column;gap:14px}

/* pulsanti della pila: bianchi con il testo nero; il fuoco li fa neri e li sposta verso il personaggio */
.dir-i .i-b{position:relative;display:flex;align-items:center;gap:20px;height:104px;padding:0 30px;background:var(--bianco);color:var(--nero);border-radius:6px;
  font:900 60px/1 var(--d);letter-spacing:-.005em;white-space:nowrap;transition:transform .14s ease-out,background .14s,color .14s,box-shadow .14s}
.dir-i .i-b svg{width:50px;height:50px;flex:none;--icona-fondo:var(--bianco)}
.dir-i .i-b span{padding-top:2px}
.dir-i .i-b.fuoco{background:var(--nero);color:var(--bianco);transform:translateX(-20px)}
.dir-i .i-b.fuoco svg{--icona-fondo:var(--nero)}
.dir-i .i-b.premuto{transform:translateX(-10px)}
/* azione principale: nera, testo lime, quadrato lime con il triangolo (GIOCA, SI GIOCA, Riprendi, Rivincita, Avanti…) */
.dir-i .i-p{height:212px;background:var(--nero);color:var(--lime);padding:0 26px 0 36px;justify-content:space-between}
.dir-i .i-p .testi{display:flex;flex-direction:column;gap:18px;padding:0;min-width:0}
.dir-i .i-p .t{font:900 156px/.74 var(--d);letter-spacing:-.02em;padding:0}
.dir-i .i-p .s{display:flex;align-items:center;gap:12px;font:600 30px/1 var(--t);color:var(--bianco);padding:0}
.dir-i .i-p .s .pt{width:14px;height:14px;border-radius:50%;background:var(--lime)}
.dir-i .i-p .play{display:grid;place-items:center;flex:none;width:136px;height:136px;border-radius:4px;background:var(--lime);color:var(--nero);padding:0}
.dir-i .i-p .play svg{width:76px;height:76px;margin-left:8px;--icona-fondo:transparent}
.dir-i .i-p.fuoco{background:var(--nero);color:var(--lime);box-shadow:inset 0 0 0 7px var(--bianco)}
.dir-i .i-p.i-medio{height:180px}
.dir-i .i-p.i-medio .t{font-size:120px}
.dir-i .i-p.i-medio .play{width:116px;height:116px}
.dir-i .i-p.i-medio .play svg{width:64px;height:64px}
.dir-i .i-p.i-piccolo{height:140px;padding-left:32px}
.dir-i .i-p.i-piccolo .t{font-size:92px}
.dir-i .i-p.i-piccolo .testi{gap:14px}
.dir-i .i-p.i-piccolo .s{font-size:28px}
.dir-i .i-p.i-piccolo .play{width:96px;height:96px}
.dir-i .i-p.i-piccolo .play svg{width:54px;height:54px;margin-left:6px}
/* righe di una lista (bianche, a tutta larghezza): scelta attuale con la barra nera a sinistra e la spunta */
.dir-i .i-r{position:relative;display:flex;align-items:center;gap:18px;height:84px;padding:0 24px 0 28px;background:var(--bianco);color:var(--nero);border-radius:6px;
  font:800 40px/1 var(--d);white-space:nowrap;transition:transform .14s ease-out,background .14s,color .14s}
.dir-i .i-r svg{width:42px;height:42px;flex:none;--icona-fondo:var(--bianco)}
.dir-i .i-r .tx{flex:1;min-width:0;padding-top:2px}
.dir-i .i-r .ok{display:grid;place-items:center;width:52px;height:52px;border-radius:4px;background:var(--nero);color:var(--bianco);flex:none}
.dir-i .i-r .ok svg{width:34px;height:34px}
.dir-i .i-r.on{box-shadow:inset 14px 0 0 var(--nero);padding-left:40px}
.dir-i .i-r.fuoco{background:var(--nero);color:var(--bianco);transform:translateX(-20px)}
.dir-i .i-r.fuoco svg{--icona-fondo:var(--nero)}
.dir-i .i-r.fuoco .ok{background:var(--bianco);color:var(--nero)}
.dir-i .i-r.fuoco.on{box-shadow:inset 14px 0 0 var(--bianco)}
.dir-i .i-r.premuto{transform:translateX(-10px)}
/* chip (scelte in riga o in griglia): scelta attuale con la barra nera sotto; il fuoco solleva */
.dir-i .i-k{position:relative;display:flex;align-items:center;justify-content:center;gap:14px;height:88px;padding:0 26px;background:var(--bianco);color:var(--nero);border-radius:6px;
  font:800 40px/1 var(--d);white-space:nowrap;transition:transform .14s ease-out,background .14s,color .14s}
.dir-i .i-k span{padding-top:2px}
.dir-i .i-k.on{box-shadow:inset 0 -12px 0 var(--nero)}
.dir-i .i-k.fuoco{background:var(--nero);color:var(--bianco);transform:translateY(-8px)}
.dir-i .i-k.fuoco.on{box-shadow:inset 0 -12px 0 var(--bianco)}
.dir-i .i-k.premuto{transform:translateY(-3px)}
/* frecce nere (selettore del personaggio, dell'avversario) e quadrati – + */
.dir-i .i-freccia,.dir-i .i-q{display:grid;place-items:center;flex:none;width:96px;height:96px;background:var(--nero);color:var(--bianco);border-radius:6px;transition:transform .14s,background .14s,color .14s}
.dir-i .i-freccia svg{width:56px;height:56px}
.dir-i .i-freccia.fuoco,.dir-i .i-q.fuoco{background:var(--bianco);color:var(--nero);transform:translateY(-8px);box-shadow:0 8px 0 var(--nero)}
.dir-i .i-freccia.premuto,.dir-i .i-q.premuto{transform:translateY(0);box-shadow:none}
.dir-i .i-nome{font:900 84px/1 var(--d);letter-spacing:-.01em;color:var(--nero);text-align:center;white-space:nowrap;text-transform:uppercase}
.dir-i .i-sel{position:absolute;left:290px;width:880px;top:926px;display:flex;align-items:center;justify-content:center;gap:22px}
.dir-i .i-sel .i-nome{min-width:400px}
.dir-i .sw{flex:none;width:56px;height:56px;border-radius:4px;box-shadow:inset 0 0 0 3px var(--nero)}
.dir-i .i-riga2,.dir-i .i-riga3{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.dir-i .i-riga3{grid-template-columns:1fr 1fr 1fr}
.dir-i .i-lista{display:flex;flex-direction:column;gap:12px}
.dir-i .i-gr2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#tv.dir-i.ridotto *{animation:none!important;transition:none!important}
#tv.dir-i.ridotto::after{display:none}

/* cursore: pallino nero con l'anello bianco e il centro del colore dello studio */
.dir-i .i-cur{width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:var(--nero);display:grid;place-items:center;box-shadow:0 0 0 5px var(--bianco)}
.dir-i .i-cur::after{content:"";width:18px;height:18px;border-radius:50%;background:var(--studio,var(--c))}

/* ---------- avvio ---------- */
.dir-i .i-av{position:absolute;left:1104px;top:356px;width:720px;display:flex;flex-direction:column;align-items:flex-start;gap:56px}
.dir-i .i-av-logo{width:720px}
.dir-i .i-av-via{height:96px;padding:0 32px 0 28px;background:var(--nero);color:var(--bianco);font:800 36px/1 var(--d);gap:18px}
.dir-i .i-av-via .pt{width:18px;height:18px;border-radius:50%;background:var(--lime);animation:i-batte 1.4s ease-in-out infinite}
.dir-i .i-av-via.fuoco{background:var(--nero);color:var(--bianco);box-shadow:inset 0 0 0 6px var(--bianco)}
@keyframes i-batte{0%,100%{opacity:1}50%{opacity:.25}}

/* ---------- collega ---------- */
.dir-i .i-collega .i-dx{top:238px;gap:0}
.dir-i .i-qr-riga{display:flex;gap:30px;align-items:flex-end}
.dir-i .i-qr{flex:none;width:340px;height:340px;padding:24px;background:var(--bianco);color:var(--nero);border-radius:6px}
#tv.dir-i .i-qr .qr{display:block;width:100%;height:100%;padding:0;background:none}
.dir-i .i-qr-dati{display:flex;flex-direction:column;gap:12px;padding-bottom:4px}
.dir-i .i-qr-dati .url{font:800 36px/1.1 var(--d);margin-bottom:26px}
.dir-i .i-qr-dati b{font:900 120px/.85 var(--d);letter-spacing:.02em}
.dir-i .i-passi{list-style:none;margin:26px 0 0;padding:0;display:flex;flex-direction:column;gap:10px}
.dir-i .i-passi li{display:flex;align-items:center;gap:20px;height:86px;padding:0 24px 0 12px;border-radius:6px;font:800 34px/1 var(--d)}
.dir-i .i-passi .n{display:grid;place-items:center;flex:none;width:62px;height:62px;border-radius:4px;font:900 40px/1 var(--d)}
.dir-i .i-passi .n svg{width:40px;height:40px}
.dir-i .i-passi .fatto{box-shadow:inset 0 0 0 4px var(--nero)}
.dir-i .i-passi .fatto .n{background:var(--nero);color:var(--bianco)}
.dir-i .i-passi .ora{background:var(--bianco);color:var(--nero)}
.dir-i .i-passi .ora .n{background:var(--nero);color:var(--lime)}
.dir-i .i-passi .poi{box-shadow:inset 0 0 0 4px rgba(14,14,16,.35);color:rgba(14,14,16,.6)}
.dir-i .i-passi .poi .n{box-shadow:inset 0 0 0 4px rgba(14,14,16,.35)}
.dir-i .i-senza{align-self:flex-start;margin-top:26px;height:88px;font-size:36px}

/* ---------- menu (approvato) ---------- */
.dir-i .i-pila{position:absolute;left:1104px;top:230px;width:720px;display:grid;gap:12px}
.dir-i .i-griglia{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.dir-i .i-pic{height:90px;padding:0 16px;gap:10px;font:800 40px/1 var(--d);letter-spacing:-.012em}
.dir-i .i-pic svg{width:36px;height:36px}
.dir-i .i-opz{height:84px;padding:0 24px 0 18px;gap:12px;font:800 36px/1 var(--d)}
.dir-i .i-opz svg{width:40px;height:40px}
.dir-i .i-piede{display:flex;align-items:center;gap:12px;margin-top:22px;font:600 26px/1 var(--t)}
.dir-i .i-piede svg{width:30px;height:30px}

/* ---------- personaggio ---------- */
.dir-i .i-pers .i-dx{top:236px}
.dir-i .i-pers .i-gr2{gap:12px}
.dir-i .i-pk{justify-content:flex-start;height:92px;padding:0 18px;gap:18px;font:900 44px/1 var(--d)}
.dir-i .i-pk .sw{width:64px;height:64px}
.dir-i .i-pk .tx{flex:1}
.dir-i .i-pk .ok{display:grid;place-items:center;width:40px;height:40px}
.dir-i .i-pk .ok svg{width:36px;height:36px}

/* ---------- pronti ---------- */
.dir-i .i-pr-tu{position:absolute;left:40px;width:600px;top:924px;display:flex;justify-content:center}
.dir-i .i-pr-tu .i-nome{font-size:64px}
.dir-i .i-pr-avv{position:absolute;left:590px;width:490px;top:892px;display:flex;flex-direction:column;align-items:center;gap:14px}
.dir-i .i-sel2{display:flex;align-items:center;gap:12px}
.dir-i .i-sel2 .i-freccia{width:84px;height:84px}
.dir-i .i-sel2 .i-freccia svg{width:48px;height:48px}
.dir-i .i-sel2 .i-nome{font-size:52px;min-width:250px}
.dir-i .i-pronti .i-dx{left:1140px;width:684px;top:214px;gap:30px}
.dir-i .i-due{display:grid;grid-template-columns:250px 1fr;gap:20px}
.dir-i .i-colonna{display:flex;flex-direction:column;gap:12px}
.dir-i .i-colonna .i-et{margin-bottom:4px}
.dir-i .i-colonna .i-r.fuoco{transform:translateX(-12px)}

/* ---------- in due qui ---------- */
.dir-i .i-g{position:absolute;top:788px;width:960px;display:flex;flex-direction:column;align-items:center;gap:16px}
.dir-i .i-g1{left:0}.dir-i .i-g2{left:960px}
.dir-i .i-gt{font:900 64px/1 var(--d);letter-spacing:-.01em}
.dir-i .i-gs{display:flex;align-items:center;gap:12px;height:56px;padding:0 22px 0 16px;border-radius:6px;background:var(--nero);color:var(--bianco);font:600 28px/1 var(--t)}
.dir-i .i-gs svg{width:32px;height:32px;color:var(--lime)}
.dir-i .i-gs.attesa{background:transparent;color:var(--nero);box-shadow:inset 0 0 0 4px var(--nero)}
.dir-i .i-qr2{position:absolute;left:290px;top:-588px;width:380px;height:380px;box-shadow:0 0 0 4px var(--nero)}
.dir-i .i-g2-az{position:absolute;left:960px;bottom:54px;display:flex;transform:translateX(-50%)}
.dir-i .i-g2-az .i-p{width:520px}
.dir-i .i-sim{height:96px;font-size:36px}

/* ---------- sfida ---------- */
.dir-i .i-sfida .i-dx{top:214px;gap:16px}
.dir-i .i-info{display:flex;flex-direction:column;gap:12px}
.dir-i .i-info .link{font:800 56px/1 var(--d);letter-spacing:-.01em}
.dir-i .i-info .codice{font:900 150px/.8 var(--d);letter-spacing:.04em;margin-top:4px}
.dir-i .i-sfida .i-riga2{margin-top:22px}
.dir-i .i-amico{display:flex;align-items:center;gap:16px;height:72px;padding:0 22px;border-radius:6px;box-shadow:inset 0 0 0 4px var(--nero);font:600 30px/1 var(--t);margin-bottom:10px}
.dir-i .i-amico svg{width:36px;height:36px}
.dir-i .i-amico.ok{background:var(--nero);color:var(--bianco);box-shadow:none}

/* ---------- allenamento ---------- */
.dir-i .i-allena .i-dx{top:196px;gap:16px}
.dir-i .i-sotto{font:600 30px/1 var(--t);margin-bottom:4px}
.dir-i .i-lk{justify-content:flex-start;height:82px;padding:0 18px 0 12px;gap:16px;font:800 38px/1 var(--d)}
.dir-i .i-lk .n{display:grid;place-items:center;flex:none;width:56px;height:56px;border-radius:4px;box-shadow:inset 0 0 0 4px var(--nero);font:900 32px/1 var(--d)}
.dir-i .i-lk.fatta .n{background:var(--nero);color:var(--bianco);box-shadow:none}
.dir-i .i-lk .n svg{width:36px;height:36px}
.dir-i .i-lk.fuoco .n{box-shadow:inset 0 0 0 4px var(--bianco)}
.dir-i .i-lk.fuoco.fatta .n{background:var(--bianco);color:var(--nero)}
.dir-i .i-lez .testi{flex-direction:column-reverse}

/* ---------- minigiochi ---------- */
.dir-i .i-mini .i-dx{top:196px;gap:18px}
.dir-i .i-mini .i-r{height:84px}
.dir-i .i-mg-info{display:flex;flex-direction:column;align-items:flex-start;gap:14px;min-height:150px}
.dir-i .i-mg-info .dato{display:inline-flex;align-items:center;height:44px;padding:0 16px;border-radius:4px;background:var(--nero);color:var(--bianco);font:700 26px/1 var(--t)}
.dir-i .i-mg-info p{margin:0;font:600 32px/1.3 var(--t);max-width:700px}

/* ---------- spogliatoio ---------- */
.dir-i .i-spoglia .i-dx{top:214px;gap:20px}
.dir-i .i-spoglia .i-lista{gap:10px}
.dir-i .i-spoglia .i-r{height:84px;padding-left:16px}
.dir-i .i-spoglia .i-r.on{padding-left:30px}
.dir-i .i-spoglia .sw{width:52px;height:52px}
.dir-i .i-spoglia .sw.base{box-shadow:inset 0 0 0 3px var(--nero)}
.dir-i .i-spoglia .i-sel{top:944px;left:250px}

/* ---------- classifiche ---------- */
.dir-i .i-cl{position:absolute;left:880px;top:196px;width:944px;display:flex;flex-direction:column}
.dir-i .i-cl-testa{display:flex;gap:14px;align-items:center}
.dir-i .i-cl-testa .i-k{width:240px}
.dir-i .i-cl-testa .nota{margin-left:auto}
.dir-i .i-ci,.dir-i .i-cr{display:grid;grid-template-columns:76px 56px 1fr 230px 150px;align-items:center;gap:20px;padding:0 24px 0 14px}
.dir-i .i-ci{grid-template-columns:1fr 230px 150px;margin:30px 0 8px}
.dir-i .i-ci span{font:700 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;text-align:right}
.dir-i .i-tab-cl{display:flex;flex-direction:column;border-top:4px solid var(--nero)}
.dir-i .i-cr{height:96px;border-bottom:4px solid var(--nero)}
.dir-i .i-cr .pos{font:900 52px/1 var(--d);text-align:center}
.dir-i .i-cr .sw{width:48px;height:48px}
.dir-i .i-cr .nm{font:900 50px/1 var(--d);letter-spacing:-.01em;white-space:nowrap}
.dir-i .i-cr .v{font:900 50px/1 var(--d);text-align:right;white-space:nowrap}
.dir-i .i-cr .v small{font:700 24px/1 var(--t);margin-left:8px}
.dir-i .i-cr.tu{background:var(--bianco);border-radius:6px;border-bottom-color:transparent;box-shadow:0 4px 0 var(--nero)}

/* ---------- opzioni ---------- */
.dir-i .i-opzioni .i-dx{top:200px;gap:14px}
.dir-i .i-ov,.dir-i .i-og{display:flex;align-items:center;gap:16px;height:100px}
.dir-i .i-ov .l,.dir-i .i-og .l{width:210px;flex:none;font:900 44px/1 var(--d)}
.dir-i .i-ov .i-q{width:88px;height:88px}
.dir-i .i-ov .i-q svg{width:44px;height:44px}
.dir-i .i-ov .barra{flex:1;display:flex;gap:6px;height:44px}
.dir-i .i-ov .barra i{flex:1;height:44px;border-radius:2px;box-shadow:inset 0 0 0 3px var(--nero)}
.dir-i .i-ov .barra i.si{background:var(--nero)}
.dir-i .i-ov .num{width:74px;text-align:right;font:900 48px/1 var(--d)}
.dir-i .i-og .i-k{flex:1;height:88px}
.dir-i .i-ot{height:100px}
.dir-i .i-tg{display:flex;height:60px;border-radius:4px;box-shadow:inset 0 0 0 4px var(--nero);overflow:hidden;font:800 30px/1 var(--d)}
.dir-i .i-tg span{display:grid;place-items:center;width:78px}
.dir-i .i-tg.si span:first-child,.dir-i .i-tg:not(.si) span:last-child{background:var(--nero);color:var(--bianco)}
.dir-i .i-r.fuoco .i-tg{box-shadow:inset 0 0 0 4px var(--bianco)}
.dir-i .i-r.fuoco .i-tg.si span:first-child,.dir-i .i-r.fuoco .i-tg:not(.si) span:last-child{background:var(--bianco);color:var(--nero)}

/* ---------- pausa: lo studio torna sopra la partita ferma, a destra ---------- */
.dir-i .i-velo{position:absolute;inset:0;background:rgba(14,14,16,.38)}
.dir-i .i-pannello{position:absolute;left:1040px;top:0;right:0;bottom:0;background:var(--c);overflow:hidden}
.dir-i .i-pn-nome{position:absolute;left:40px;top:18px;font:900 230px/.8 var(--d);letter-spacing:-.02em;color:var(--n);white-space:nowrap}
.dir-i .i-pila2{position:absolute;left:64px;width:720px;top:330px;display:flex;flex-direction:column;gap:14px}
.dir-i .i-conf{margin-bottom:18px}
.dir-i .i-conf .q{margin:0 0 14px;font:900 72px/1 var(--d);letter-spacing:-.01em}
.dir-i .i-conf .d{margin:0;font:600 32px/1.2 var(--t)}

/* ---------- fine ---------- */
.dir-i .i-fine .i-dx{top:170px;gap:24px}
.dir-i .i-fit{margin:0;font:900 132px/.84 var(--d);letter-spacing:-.02em;white-space:nowrap}
.dir-i .i-fit.due{font-size:104px}
.dir-i .i-tab.i-tab-fine{position:static;width:max-content}
.dir-i .i-tab.i-tab-fine .i-hr{grid-template-columns:12px 300px 84px}
.dir-i .i-tab.i-tab-fine .i-hr:not(.vince) .i-hp{background:var(--grigio);color:var(--bianco)}
.dir-i .i-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;padding:4px 0 6px}
.dir-i .i-st{display:flex;flex-direction:column;gap:10px;border-left:6px solid var(--nero);padding-left:16px}
.dir-i .i-st b{font:900 72px/.9 var(--d);letter-spacing:-.01em;white-space:nowrap}
.dir-i .i-st b small{font:700 26px/1 var(--t);margin-left:6px}
.dir-i .i-st span{font:600 26px/1.15 var(--t)}
.dir-i .i-lez-es{display:flex;flex-wrap:wrap;align-items:center;gap:8px 22px}
.dir-i .i-lez-es .nm{font:900 64px/1 var(--d)}
.dir-i .i-lez-es .v{font:900 64px/1 var(--d)}
.dir-i .i-lez-es .pip,.dir-i .i-tab-lez .pip{display:flex;gap:10px;width:100%}
.dir-i .i-lez-es .pip i{width:72px;height:22px;border-radius:3px;box-shadow:inset 0 0 0 4px var(--nero)}
.dir-i .i-lez-es .pip i.si{background:var(--nero)}

/* ---------- HUD della partita: bianco e nero, leggibile da 3 m ---------- */
.dir-i .i-hud{position:absolute;inset:0;font-family:var(--t);color:var(--bianco)}
.dir-i .i-tab{position:absolute;left:96px;top:54px;display:flex;flex-direction:column;gap:6px;padding:10px;background:var(--nero);border-radius:6px;color:var(--bianco)}
.dir-i .i-hr{display:grid;grid-template-columns:26px 12px 300px 72px 104px;align-items:center;gap:12px;height:68px}
.dir-i .i-hs{display:grid;place-items:center}
.dir-i .i-hs i{width:22px;height:22px;border-radius:50%;background:#E2F24A}
.dir-i .i-hc{width:12px;height:52px;border-radius:2px}
.dir-i .i-hn{font:900 46px/1 var(--d);letter-spacing:-.01em;white-space:nowrap;padding-top:3px}
.dir-i .i-hg,.dir-i .i-hp{display:grid;place-items:center;height:68px;border-radius:4px;font:900 50px/1 var(--d);padding-top:3px}
.dir-i .i-hg{background:var(--grigio);color:var(--bianco)}
.dir-i .i-hp{background:var(--bianco);color:var(--nero)}
.dir-i .i-tab-lez .i-hr{grid-template-columns:auto auto;gap:24px;padding:0 6px}
.dir-i .i-tab-lez .i-hp{padding:3px 18px 0}
.dir-i .i-tab-lez .pip{padding:6px 6px 4px}
.dir-i .i-tab-lez .pip i{flex:1;height:14px;border-radius:2px;background:var(--grigio)}
.dir-i .i-tab-lez .pip i.si{background:var(--lime)}
.dir-i .i-hstato{position:absolute;left:96px;top:302px;height:72px;display:flex;align-items:center;padding:3px 24px 0;background:var(--bianco);color:var(--nero);border-radius:6px;font:900 42px/1 var(--d);white-space:nowrap}
.dir-i .i-hpausa{position:absolute;right:96px;top:54px;height:84px;padding:0 26px 0 18px;font:800 36px/1 var(--d)}
.dir-i .i-hpausa svg{width:40px;height:40px}
.dir-i .i-hsugg{position:absolute;left:960px;top:54px;transform:translateX(-50%);display:flex;align-items:center;gap:14px;height:84px;padding:0 28px 0 20px;background:var(--bianco);color:var(--nero);border-radius:6px;font:700 32px/1 var(--t);white-space:nowrap}
.dir-i .i-hsugg svg{width:38px;height:38px}
/* Aura shot: ultima riga del tabellone, la barra si riempie del colore del tuo personaggio (tre colpi perfetti) */
.dir-i .i-aura{display:flex;align-items:center;gap:18px;height:62px;margin-top:4px;padding:0 12px 0 16px;border-radius:4px;background:var(--grigio);color:var(--bianco)}
.dir-i .i-aura .l{font:900 32px/1 var(--d);white-space:nowrap;padding-top:3px}
.dir-i .i-aura .bar{position:relative;flex:1;height:26px;border-radius:3px;background:var(--nero);overflow:hidden}
.dir-i .i-aura .bar i{position:absolute;left:0;top:0;bottom:0;background:var(--a)}
.dir-i .i-aura .bar b{position:absolute;top:0;bottom:0;width:5px;margin-left:-2px;background:var(--nero)}
.dir-i .i-aura.pronto{background:var(--bianco);color:var(--nero);animation:i-pronto 1s ease-in-out infinite}
.dir-i .i-aura.pronto .bar{background:var(--nero)}
@keyframes i-pronto{0%,100%{box-shadow:inset 0 0 0 0 var(--a)}50%{box-shadow:inset 0 0 0 7px var(--a)}}

/* messaggi in partita: blocchi pieni, entrano con un taglio da sinistra */
.dir-i .i-msg{align-self:start;margin-top:70px;display:flex;align-items:center;padding:20px 40px 12px;border-radius:6px;font:900 104px/.9 var(--d);letter-spacing:-.02em;white-space:nowrap;
  animation:i-msg .2s ${ENTRA} both}
.dir-i .i-msg.centro{align-self:center;margin-top:0;transform:translateY(-60px);padding:26px 52px 16px 70px}
@keyframes i-msg{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.dir-i .i-msg.m-perfetto{background:var(--nero);color:var(--lime)}
.dir-i .i-msg.m-aura{background:var(--c);color:var(--nero);box-shadow:inset 0 0 0 8px var(--nero)}
.dir-i .i-msg.m-info{background:var(--bianco);color:var(--nero);box-shadow:inset 14px 0 0 var(--c);padding-left:40px}
.dir-i .i-msg.m-punto{background:var(--nero);color:var(--bianco)}
.dir-i .i-msg.m-game{background:var(--nero);color:var(--lime);box-shadow:inset 18px 0 0 var(--c)}
.dir-i .i-msg.m-errore{background:var(--bianco);color:var(--nero)}

/* ---------- entrate (solo al cambio di schermata) ---------- */
@keyframes i-entra{from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0 0 0 0)}}
@keyframes i-entra-sx{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes i-entra-su{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(0 0 0 0)}}
#tv.dir-i.entra .i-pila > *,#tv.dir-i.entra .i-griglia > *,#tv.dir-i.entra .i-dx > *,#tv.dir-i.entra .i-gr2 > *,#tv.dir-i.entra .i-lista > *,#tv.dir-i.entra .i-pila2 > *,#tv.dir-i.entra .i-tab-cl > *{animation:i-entra .4s ${ENTRA} both}
#tv.dir-i.entra .i-dx > :nth-child(2),#tv.dir-i.entra .i-pila > :nth-child(2),#tv.dir-i.entra .i-pila2 > :nth-child(2),#tv.dir-i.entra .i-gr2 > :nth-child(n+3),#tv.dir-i.entra .i-lista > :nth-child(2),#tv.dir-i.entra .i-tab-cl > :nth-child(2){animation-delay:.05s}
#tv.dir-i.entra .i-dx > :nth-child(3),#tv.dir-i.entra .i-pila > :nth-child(3),#tv.dir-i.entra .i-pila2 > :nth-child(3),#tv.dir-i.entra .i-gr2 > :nth-child(n+5),#tv.dir-i.entra .i-lista > :nth-child(3),#tv.dir-i.entra .i-tab-cl > :nth-child(3){animation-delay:.1s}
#tv.dir-i.entra .i-dx > :nth-child(4),#tv.dir-i.entra .i-pila > :nth-child(4),#tv.dir-i.entra .i-gr2 > :nth-child(n+7),#tv.dir-i.entra .i-lista > :nth-child(4),#tv.dir-i.entra .i-tab-cl > :nth-child(4){animation-delay:.15s}
#tv.dir-i.entra .i-dx > :nth-child(5),#tv.dir-i.entra .i-pila > :nth-child(5),#tv.dir-i.entra .i-gr2 > :nth-child(n+9),#tv.dir-i.entra .i-lista > :nth-child(5),#tv.dir-i.entra .i-tab-cl > :nth-child(5){animation-delay:.2s}
#tv.dir-i.entra .i-dx > :nth-child(6),#tv.dir-i.entra .i-gr2 > :nth-child(n+11),#tv.dir-i.entra .i-lista > :nth-child(6),#tv.dir-i.entra .i-tab-cl > :nth-child(6){animation-delay:.25s}
#tv.dir-i.entra .i-testa,#tv.dir-i.entra .i-logo{animation:i-entra-sx .4s ${ENTRA} both}
#tv.dir-i.entra .i-titolo{animation:i-entra .4s ${ENTRA} both}
#tv.dir-i.entra .i-sel,#tv.dir-i.entra .i-pr-tu,#tv.dir-i.entra .i-pr-avv,#tv.dir-i.entra .i-g,#tv.dir-i.entra .i-g2-az{animation:i-entra-su .4s ${ENTRA} .12s both}
#tv.dir-i.entra .i-pannello{animation:i-entra .34s ${ENTRA} both}
#tv.dir-i.entra .i-tab,#tv.dir-i.entra .i-aura{animation:i-entra-sx .34s ${ENTRA} both}
`;
