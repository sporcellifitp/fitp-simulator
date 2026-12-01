// A · Diretta · foglio di stile di tutto il percorso. Misure in px della TV 1920 × 1080; area sicura 96/54.
// Regole: barre blu notte tagliate in diagonale (fuoco = diventano bianche e avanzano), tabellini bianchi con il bordo
// blu notte (fuoco = cornice spessa e la scheda sale), pallino lime = la scelta attuale, lime pieno = azione che porta in
// campo o chi vince, corallo = Aura shot. Animazioni d'entrata solo sotto #tv.dir-a.entra, con clip-path.
import { C, DISPLAY, TESTO } from './kit.js';

export const css = `
.dir-a{--carta:${C.carta};--inch:${C.inch};--lime:${C.lime};--blu:${C.blu};--linea:${C.linea};--corallo:${C.corallo};--grigio:${C.grigio};--t2:${C.t2};--d:${DISPLAY};--t:${TESTO}}
#tv.dir-a{background:var(--carta)}
.dir-a .a-fondo{position:absolute;inset:0;background:linear-gradient(180deg,#E3E8EF 0%,#EEF1F5 55%,#E6EBF1 100%)}
.dir-a .a-fondo::after{content:"";position:absolute;left:0;right:0;top:118px;height:2px;background:var(--linea)}
.dir-a .a-fondo.arena{background:linear-gradient(180deg,#D2DAE5 0,#E6EBF2 300px)}
.dir-a .a-fondo.arena::after{display:none}
.dir-a .a-ui,.dir-a .a-pg{position:absolute;inset:0;font-family:var(--t);color:var(--inch)}
.dir-a .a-logo-svg{display:block;width:100%;height:auto}
.dir-a .icona{display:block}

/* ---------- pezzi comuni ---------- */
.dir-a .a-pt{display:inline-block;flex:none;width:16px;height:16px;border-radius:50%;background:var(--inch)}
.dir-a .a-pt.lime{background:var(--lime);box-shadow:0 0 0 4px var(--inch)}
.dir-a .a-pt.attesa{background:var(--linea);box-shadow:0 0 0 4px var(--inch);animation:a-attesa 1.4s steps(2,jump-none) infinite}
@keyframes a-attesa{from{background:var(--linea)}to{background:#fff}}

.dir-a .a-tit{position:absolute;left:96px;top:54px;display:flex;height:112px;z-index:1}
.dir-a .a-tit .tab{flex:none;width:112px;display:grid;place-items:center;background:var(--blu);color:#fff}
.dir-a .a-tit .tab svg{width:58px;height:58px}
.dir-a .a-tit.gioca .tab,.dir-a .a-tit.vinto .tab{background:var(--lime);color:var(--inch)}
.dir-a .a-tit h1{margin:0;display:flex;align-items:center;background:var(--inch);color:#fff;font:900 88px/1 var(--d);font-style:italic;letter-spacing:.005em;text-transform:uppercase;padding:9px 80px 0 30px;clip-path:polygon(0 0,100% 0,calc(100% - 36px) 100%,0 100%);white-space:nowrap}
.dir-a .a-tit.chiaro h1{background:#fff;color:var(--inch)}
.dir-a .a-sotto{position:absolute;left:96px;top:192px;display:flex;align-items:center;gap:26px;font:800 28px/1 var(--t);letter-spacing:.06em;text-transform:uppercase;color:var(--t2)}
.dir-a .a-canale{position:absolute;right:96px;top:60px;width:230px}

.dir-a .a-ind{position:absolute;left:96px;bottom:54px;height:84px;display:flex;align-items:center;gap:8px;padding:0 36px 0 16px;background:#fff;border:3px solid var(--inch);color:var(--inch);
  font:900 42px/1 var(--d);font-style:italic;text-transform:uppercase;transition:background .15s,color .15s,transform .15s}
.dir-a .a-ind svg{width:40px;height:40px}
.dir-a .a-ind span{padding-top:5px}
.dir-a .a-ind.fuoco{background:var(--inch);color:#fff;transform:translateX(12px)}

/* barre da tabellone (le voci del menu) */
.dir-a .a-bar{position:relative;display:flex;align-items:center;gap:26px;height:104px;width:720px;background:var(--inch);color:#fff;
  clip-path:polygon(0 0,100% 0,calc(100% - 30px) 100%,0 100%);transition:transform .16s ease-out,background .16s,color .16s}
.dir-a .a-bar .tab{width:104px;align-self:stretch;display:grid;place-items:center;background:var(--blu);color:#fff;flex:none}
.dir-a .a-bar .tab svg{width:52px;height:52px}
.dir-a .a-bar .txt{display:flex;align-items:center;gap:20px;font:900 66px/1 var(--d);font-style:italic;letter-spacing:.01em;padding-top:4px;text-transform:uppercase;white-space:nowrap}
.dir-a .a-bar.fuoco{background:#fff;color:var(--inch);transform:translateX(18px)}
.dir-a .a-bar.fuoco .tab{background:var(--inch);color:var(--lime)}
.dir-a .a-bar.premuto{transform:translateX(24px)}
.dir-a :is(.a-cel,.a-scheda,.a-lez,.a-ogg,.a-frec,.a-sw).premuto{transform:scale(.96)}
.dir-a .a-media{height:96px;width:auto;padding-right:66px;gap:22px}
.dir-a .a-media .tab{width:96px}
.dir-a .a-media .tab svg{width:48px;height:48px}
.dir-a .a-media .txt{font-size:56px}
.dir-a .a-largo{width:auto;padding-right:70px}
.dir-a .a-largo .txt{font-size:60px}
/* azione che porta in campo: lime, come GIOCA */
.dir-a .a-via{height:132px;width:840px;background:var(--lime);color:var(--inch)}
.dir-a .a-via .tab{width:132px;background:var(--inch);color:var(--lime)}
.dir-a .a-via .tab svg{width:64px;height:64px}
.dir-a .a-via .txt{font-size:96px;margin-top:6px}
.dir-a .a-via.fuoco{background:var(--lime);color:var(--inch);transform:translateX(18px);box-shadow:inset 0 -12px 0 var(--inch)}
/* barra chiara (sopra il velo della pausa) */
.dir-a .a-chiara{background:#fff;color:var(--inch)}
.dir-a .a-chiara.fuoco{background:#fff;box-shadow:inset 0 -12px 0 var(--blu)}

/* tabellino bianco: righe con l'etichetta e le celle da scegliere */
.dir-a .a-tab{position:absolute;background:#fff;border:3px solid var(--inch)}
.dir-a .a-tab > .h{background:var(--inch);color:#fff;font:800 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;padding:13px 22px 12px}
.dir-a .a-riga{display:flex;align-items:center;gap:20px;min-height:116px;padding:0 22px}
.dir-a .a-riga + .a-riga{border-top:2px solid var(--linea)}
.dir-a .a-lab{flex:none;width:200px;font:800 26px/1.1 var(--t);text-transform:uppercase;letter-spacing:.06em;color:var(--t2)}
.dir-a .a-celle{display:flex;gap:14px;align-items:center}
.dir-a .a-cel{display:flex;align-items:center;gap:14px;height:84px;padding:6px 26px 0;background:var(--grigio);color:var(--inch);font:900 46px/1 var(--d);font-style:italic;
  text-transform:uppercase;white-space:nowrap;transition:transform .14s,background .14s,color .14s}
.dir-a .a-cel .a-pt{margin-top:-6px}
.dir-a .a-cel.on{background:var(--inch);color:#fff}
.dir-a .a-cel.fuoco,.dir-a .a-sw.fuoco{outline:5px solid var(--inch);outline-offset:4px;transform:translateY(-5px)}
.dir-a .a-cel.on.fuoco{outline-color:var(--blu)}
.dir-a .a-frec{flex:none;width:84px;height:84px;display:grid;place-items:center;background:#fff;border:3px solid var(--inch);color:var(--inch);transition:background .14s,color .14s,transform .14s}
.dir-a .a-frec svg{width:42px;height:42px}
.dir-a .a-frec.fuoco{background:var(--inch);color:#fff;transform:translateY(-5px);box-shadow:0 6px 0 var(--blu)}

/* sovrimpressione col nome (terzo inferiore) */
.dir-a .a-terzo{position:absolute;right:150px;bottom:118px;display:flex;flex-direction:column;align-items:flex-start}
.dir-a .a-terzo .ruolo,.dir-a .a-sovra .ruolo{background:var(--lime);color:var(--inch);font:800 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;padding:10px 16px}
.dir-a .a-terzo b{display:block;background:var(--inch);color:#fff;font:900 112px/1 var(--d);font-style:italic;text-transform:uppercase;padding:10px 56px 4px 22px;clip-path:polygon(0 0,100% 0,calc(100% - 28px) 100%,0 100%)}

/* ---------- menu (quello approvato) ---------- */
.dir-a .a-logo{position:absolute;left:96px;top:64px;width:300px}
.dir-a .a-stato{position:absolute;right:340px;top:84px;display:flex;align-items:center;gap:14px;font:700 26px/1 var(--t);letter-spacing:.06em;text-transform:uppercase}
.dir-a .a-opz{position:absolute;right:96px;top:62px;height:84px;padding:0 26px 0 18px;display:flex;align-items:center;gap:14px;background:#fff;border:3px solid var(--inch);
  font:800 30px/1 var(--d);font-style:italic;text-transform:uppercase;letter-spacing:.04em;transition:background .15s,color .15s,transform .15s}
.dir-a .a-opz svg{width:40px;height:40px;--icona-fondo:#fff}
.dir-a .a-opz.fuoco{background:var(--inch);color:#fff}
.dir-a .a-opz.fuoco svg{--icona-fondo:var(--inch)}
.dir-a .a-voci{position:absolute;left:96px;top:292px;width:840px;display:grid;gap:14px}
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
.dir-a .a-bug{position:absolute;left:1000px;top:292px;width:330px;background:#fff;border:3px solid var(--inch);font-family:var(--d)}
.dir-a .a-bug .h{background:var(--inch);color:#fff;font:700 22px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;padding:10px 16px}
.dir-a .a-bug .r{display:flex;align-items:center;gap:14px;height:62px;padding-left:16px;border-top:2px solid var(--linea)}
.dir-a .a-bug .r b{flex:1;font:800 44px/1 var(--d);font-style:italic}
.dir-a .a-bug .r i{width:70px;align-self:stretch;display:grid;place-items:center;font:900 46px/1 var(--d);font-style:normal;background:var(--grigio)}
.dir-a .a-bug .r i.v{background:var(--lime)}
.dir-a .a-bug .srv{width:14px;height:14px;border-radius:50%;background:var(--inch)}
.dir-a .a-bug .srv.off{background:transparent}
.dir-a .a-piede{position:absolute;left:96px;right:96px;bottom:54px;display:flex;gap:40px;font:600 26px/1 var(--t);color:var(--t2)}
.dir-a .a-piede span{display:flex;align-items:center;gap:12px}
.dir-a .a-piede svg{width:30px;height:30px}

/* ---------- avvio ---------- */
.dir-a .a-avvio-logo{position:absolute;left:96px;top:214px;width:860px}
.dir-a .a-pg-avvio .a-via{position:absolute;left:96px;top:600px;width:auto;padding-right:80px}
.dir-a .a-pg-avvio .a-via .txt{font-size:62px}

/* ---------- collega ---------- */
.dir-a .a-qr{position:absolute;left:96px;top:236px;width:420px;height:420px;background:#fff;border:3px solid var(--inch);display:grid;place-items:center}
#tv.dir-a .a-qr .qr{width:356px;height:356px;padding:0;background:none;color:var(--inch)}
.dir-a .a-indirizzo{position:absolute;left:96px;top:672px;width:420px;background:var(--inch);color:#fff}
.dir-a .a-indirizzo .r{display:flex;align-items:center;gap:16px;height:76px;padding:0 20px}
.dir-a .a-indirizzo .r + .r{border-top:2px solid #2A3A63}
.dir-a .a-indirizzo .k svg{width:34px;height:34px}
.dir-a .a-indirizzo .k.l{font:800 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;color:#AEB9D3}
.dir-a .a-indirizzo b{font:800 34px/1 var(--t)}
.dir-a .a-indirizzo b.cod{font:900 64px/1 var(--d);letter-spacing:.06em;padding-top:6px}
.dir-a .a-passi{position:absolute;left:560px;top:236px;width:760px;display:grid;gap:14px}
.dir-a .a-passo{display:flex;align-items:center;height:124px;background:#fff;color:var(--t2)}
.dir-a .a-passo .n{width:124px;align-self:stretch;flex:none;display:grid;place-items:center;background:var(--grigio);color:var(--inch);font:900 76px/1 var(--d);padding-top:6px}
.dir-a .a-passo .n svg{width:58px;height:58px}
.dir-a .a-passo .t{padding:6px 30px 0;font:900 54px/1 var(--d);font-style:italic;text-transform:uppercase;white-space:nowrap}
.dir-a .a-passo.ora{background:var(--inch);color:#fff;clip-path:polygon(0 0,100% 0,calc(100% - 30px) 100%,0 100%)}
.dir-a .a-passo.ora .n{background:var(--blu);color:#fff}
.dir-a .a-passo.fatto .n{background:var(--blu);color:#fff;padding:0}
.dir-a .a-senza{position:absolute;left:560px;top:690px;width:auto;padding-right:70px;height:96px}
.dir-a .a-senza .tab{width:96px}
.dir-a .a-senza .txt{font-size:58px}

/* ---------- personaggio: schede dei giocatori ---------- */
.dir-a .a-schede{position:absolute;left:96px;top:236px;width:852px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.dir-a .a-scheda{position:relative;height:124px;background:#fff;color:var(--inch);display:flex;flex-direction:column;justify-content:space-between;padding:14px 18px 10px 36px;
  transition:transform .14s,background .14s,color .14s}
.dir-a .a-scheda .band{position:absolute;left:0;top:0;bottom:0;width:16px}
.dir-a .a-scheda .num{display:flex;align-items:center;gap:12px;font:800 24px/1 var(--t);letter-spacing:.06em;color:var(--t2)}
.dir-a .a-scheda b{font:900 62px/1 var(--d);font-style:italic;text-transform:uppercase;white-space:nowrap}
.dir-a .a-scheda.fuoco{background:var(--inch);color:#fff;transform:translateY(-6px);box-shadow:0 8px 0 var(--blu)}
.dir-a .a-scheda.fuoco .num{color:#AEB9D3}
.dir-a .a-scheda.fuoco .a-pt{background:var(--lime)}
.dir-a .a-terzo-p b{box-shadow:inset 18px 0 0 var(--pc,var(--blu));padding-left:44px}

/* ---------- pronti: grafica pre-partita ---------- */
.dir-a .a-tab-pronti{left:96px;top:236px;width:900px}
.dir-a .a-tab-pronti .a-lab{width:160px;font-size:24px;letter-spacing:.04em}
.dir-a .a-tab-pronti .a-celle{gap:12px}
.dir-a .a-tab-pronti .a-cel{padding:6px 20px 0;font-size:40px;gap:12px}
.dir-a .a-riga-tel{min-height:84px}
.dir-a .a-ok{display:flex;align-items:center;gap:18px;color:var(--inch);font:800 30px/1 var(--t);text-transform:uppercase;letter-spacing:.05em}
.dir-a .a-ok svg{width:40px;height:40px;margin-right:4px}
.dir-a .a-avv{display:flex;flex-direction:column;justify-content:center;gap:6px;min-width:330px;height:84px;padding:0 22px 0 30px;background:var(--grigio);box-shadow:inset 12px 0 0 var(--pc,var(--blu))}
.dir-a .a-avv b{font:900 50px/.9 var(--d);font-style:italic;text-transform:uppercase;padding-top:6px}
.dir-a .a-avv small{font:800 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;color:var(--t2)}
.dir-a .a-pg-pronti .a-via{position:absolute;left:96px;top:722px;width:900px;height:150px}
.dir-a .a-pg-pronti .a-via .tab{width:150px}
.dir-a .a-pg-pronti .a-via .txt{font-size:120px}
.dir-a .a-sovra{position:absolute;top:806px;display:flex;flex-direction:column;align-items:flex-start}
.dir-a .a-sovra-1 .ruolo{background:var(--blu);color:#fff}
.dir-a .a-sovra b{display:block;background:var(--inch);color:#fff;font:900 72px/1 var(--d);font-style:italic;text-transform:uppercase;padding:9px 48px 3px 20px;clip-path:polygon(0 0,100% 0,calc(100% - 24px) 100%,0 100%)}
.dir-a .a-sovra-0{left:1080px}
.dir-a .a-sovra-1{left:1452px}

/* ---------- in due qui ---------- */
.dir-a .a-posti{position:absolute;left:96px;top:236px;display:flex;gap:28px}
.dir-a .a-posto{width:540px;height:496px;background:#fff;border:3px solid var(--inch);display:flex;flex-direction:column}
.dir-a .a-posto .h{display:flex;align-items:stretch;height:96px;background:var(--inch);color:#fff;flex:none}
.dir-a .a-posto .h .n{width:96px;display:grid;place-items:center;background:var(--blu);font:900 66px/1 var(--d);padding-top:6px}
.dir-a .a-posto:not(.on) .h .n{background:var(--grigio);color:var(--inch)}
.dir-a .a-posto .h b{display:flex;align-items:center;padding:8px 26px 0;font:900 62px/1 var(--d);font-style:italic;text-transform:uppercase}
.dir-a .a-posto .c{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px}
.dir-a .a-posto .t{display:flex;align-items:center;gap:16px;font:800 30px/1 var(--t);text-transform:uppercase;letter-spacing:.05em}
.dir-a .a-tel-ok{display:flex;flex-direction:column;align-items:center;gap:30px}
.dir-a .a-tel-ok .k{position:relative;width:170px;height:170px;color:var(--inch)}
.dir-a .a-tel-ok .k > svg{width:170px;height:170px}
.dir-a .a-tel-ok .k i{position:absolute;right:-6px;bottom:6px;width:72px;height:72px;border-radius:50%;background:var(--blu);color:#fff;display:grid;place-items:center;box-shadow:0 0 0 6px #fff}
.dir-a .a-tel-ok .k i svg{width:44px;height:44px}
.dir-a .a-qr.a-qr-p2{position:static;width:290px;height:290px;border:0}
#tv.dir-a .a-qr-p2 .qr{width:270px;height:270px}
.dir-a .a-pg-indue > .a-bar{position:absolute;left:96px;top:766px}

/* ---------- sfida un amico ---------- */
.dir-a .a-tab-sfida{left:96px;top:236px;width:900px}
.dir-a .a-link{padding:26px 24px 20px;font:900 80px/1 var(--d);font-style:italic;color:var(--inch);letter-spacing:.01em}
.dir-a .a-riga-cod{min-height:140px;border-top:2px solid var(--linea)}
.dir-a .a-riga-cod .a-lab{width:120px}
.dir-a .a-cifre{display:flex;gap:10px}
.dir-a .a-cifre b{width:96px;height:112px;display:grid;place-items:center;background:var(--inch);color:#fff;font:900 96px/1 var(--d);padding-top:8px}
.dir-a .a-azioni{position:absolute;left:96px;top:596px;display:flex;gap:34px}
.dir-a .a-amico{position:absolute;left:96px;top:728px;display:flex;align-items:stretch;height:76px;background:#fff;border:3px solid var(--inch)}
.dir-a .a-amico .k{display:flex;align-items:center;padding:0 22px;background:var(--inch);color:#fff;font:800 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em}
.dir-a .a-amico .v{display:flex;align-items:center;gap:16px;padding:0 30px 0 24px;font:800 32px/1 var(--t);text-transform:uppercase;letter-spacing:.04em}
.dir-a .a-pg-sfida > .a-bar{position:absolute;left:560px;top:718px}
.dir-a .a-pg-sfida > .a-via{width:auto;height:96px;padding-right:66px}
.dir-a .a-pg-sfida > .a-via .tab{width:96px}
.dir-a .a-pg-sfida > .a-via .txt{font-size:56px}

/* ---------- allenamento ---------- */
.dir-a .a-seg{display:flex;gap:5px}
.dir-a .a-seg i{width:24px;height:22px;background:var(--linea)}
.dir-a .a-seg i.f{background:var(--inch)}
.dir-a .a-seg i.o{background:var(--lime);box-shadow:inset 0 0 0 3px var(--inch)}
.dir-a .a-lezioni{position:absolute;left:96px;top:262px;width:900px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.dir-a .a-lez{display:flex;align-items:center;gap:16px;height:92px;background:#fff;color:var(--inch);padding-right:16px;transition:transform .14s,background .14s,color .14s}
.dir-a .a-lez .n{width:76px;align-self:stretch;flex:none;display:grid;place-items:center;background:var(--grigio);font:900 48px/1 var(--d);padding-top:5px}
.dir-a .a-lez .n svg{width:40px;height:40px}
.dir-a .a-lez b{flex:1;font:900 44px/1 var(--d);font-style:italic;text-transform:uppercase;padding-top:5px;white-space:nowrap}
.dir-a .a-lez.fatta .n{background:var(--blu);color:#fff;padding:0}
.dir-a .a-lez.on{background:var(--inch);color:#fff}
.dir-a .a-lez.on .n{background:#22336A;color:#fff}
.dir-a .a-lez.fuoco,.dir-a .a-ogg.fuoco{outline:5px solid var(--inch);outline-offset:4px;transform:translateY(-5px)}
.dir-a .a-lez.on.fuoco,.dir-a .a-ogg.on.fuoco{outline-color:var(--blu)}
.dir-a .a-pg-allenamento > .a-via{position:absolute;left:96px;top:700px;width:auto;padding-right:80px}
.dir-a .a-pg-allenamento > .a-via .txt{font-size:84px}

/* ---------- minigiochi ---------- */
.dir-a .a-minis{position:absolute;left:96px;top:236px;display:grid;gap:14px}
.dir-a .a-mini{height:100px;width:640px}
.dir-a .a-mini .txt{font-size:60px}
.dir-a .a-mini.on .tab{background:#fff;color:var(--inch)}
.dir-a .a-mini.on.fuoco .tab{background:var(--inch);color:var(--lime)}
.dir-a .a-scheda-mini{position:absolute;left:790px;bottom:288px;width:620px;display:flex;flex-direction:column;align-items:flex-start}
.dir-a .a-scheda-mini .dato{background:var(--blu);color:#fff;font:800 26px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;padding:11px 18px 10px}
.dir-a .a-scheda-mini h2{margin:0;max-width:620px;box-sizing:border-box;background:var(--inch);color:#fff;font:900 80px/1 var(--d);font-style:italic;text-transform:uppercase;padding:12px 60px 4px 22px;clip-path:polygon(0 0,100% 0,calc(100% - 30px) 100%,0 100%);white-space:nowrap}
.dir-a .a-scheda-mini p{margin:0;width:100%;box-sizing:border-box;background:#fff;border:3px solid var(--inch);border-top:0;padding:20px 24px 22px;font:600 32px/1.3 var(--t);color:var(--inch)}
.dir-a .a-scheda-mini .a-via{margin-top:18px;width:auto;height:112px;padding-right:70px}
.dir-a .a-scheda-mini .a-via .tab{width:112px}
.dir-a .a-scheda-mini .a-via .txt{font-size:80px}

/* ---------- spogliatoio ---------- */
.dir-a .a-tabs{position:absolute;left:96px;top:236px;display:flex;background:#fff;border:3px solid var(--inch)}
.dir-a .a-scheda-tab{height:84px;display:flex;align-items:center;padding:7px 36px 0;font:900 50px/1 var(--d);font-style:italic;text-transform:uppercase;color:var(--inch);transition:background .14s,color .14s,box-shadow .14s}
.dir-a .a-scheda-tab + .a-scheda-tab{border-left:3px solid var(--inch)}
.dir-a .a-scheda-tab.on{background:var(--inch);color:#fff}
.dir-a .a-scheda-tab.fuoco{box-shadow:inset 0 -12px 0 var(--blu);background:var(--grigio)}
.dir-a .a-scheda-tab.on.fuoco{background:var(--inch)}
.dir-a .a-oggetti{position:absolute;left:96px;top:364px;width:900px;display:grid;grid-template-columns:1fr 1fr;gap:14px}
.dir-a .a-ogg{display:flex;align-items:center;gap:20px;height:104px;background:#fff;color:var(--inch);padding-right:20px;transition:transform .14s,background .14s,color .14s}
.dir-a .a-ogg .sw{width:84px;align-self:stretch;flex:none;box-shadow:inset 0 0 0 2px rgba(14,26,58,.18)}
.dir-a .a-ogg .sw.base{background:linear-gradient(135deg,var(--pc) 0 50%,#fff 50% 100%)}
.dir-a .a-ogg b{flex:1;font:900 42px/.95 var(--d);font-style:italic;text-transform:uppercase;padding-top:5px}
.dir-a .a-ogg.on{background:var(--inch);color:#fff}
.dir-a .a-terzo-s{right:120px}
.dir-a .a-terzo-s .nome{display:flex;align-items:stretch;gap:10px}
.dir-a .a-terzo-s .nome b{box-shadow:inset 18px 0 0 var(--pc,var(--blu));padding-left:44px;font-size:100px}
.dir-a .a-terzo-s .a-frec{height:auto}

/* ---------- classifiche ---------- */
.dir-a .a-tab-cl{left:96px;top:356px;width:1000px}
.dir-a .a-cl{display:grid;grid-template-columns:84px 14px 1fr 170px 200px;align-items:center;height:80px}
.dir-a .a-cl + .a-cl{border-top:2px solid var(--linea)}
.dir-a .a-cl.h{height:54px;background:var(--inch);color:#fff}
.dir-a .a-cl .pos{align-self:stretch;display:grid;place-items:center;background:var(--grigio);font:900 50px/1 var(--d);font-style:normal;padding-top:5px}
.dir-a .a-cl.h .pos{background:transparent}
.dir-a .a-cl .sw{align-self:stretch}
.dir-a .a-cl b{padding:6px 0 0 24px;font:900 54px/1 var(--d);font-style:italic}
.dir-a .a-cl .num{text-align:right;padding:6px 30px 0 0;font:900 54px/1 var(--d);font-style:normal}
.dir-a .a-cl.h .num{font:800 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;padding:0 30px 0 0}
.dir-a .a-cl.primo .pos{background:var(--lime)}
.dir-a .a-cl.tu{background:var(--inch);color:#fff}
.dir-a .a-cl.tu .pos{background:var(--blu);color:#fff}
.dir-a .a-nota{position:absolute;left:96px;top:910px;display:flex;align-items:center;gap:12px;font:700 26px/1 var(--t);color:var(--t2);text-transform:uppercase;letter-spacing:.06em}
.dir-a .a-pg-classifiche .a-nota{left:auto;right:824px;top:266px}

/* ---------- opzioni ---------- */
.dir-a .a-tab-opz{left:96px;top:236px;width:1000px}
.dir-a .a-tab-opz .a-riga{min-height:106px}
.dir-a .a-tab-opz .a-lab{width:300px}
.dir-a .a-metro{display:flex;gap:5px;margin:0 6px 0 10px}
.dir-a .a-metro i{width:26px;height:46px;background:var(--grigio)}
.dir-a .a-metro i.f{background:var(--inch)}
.dir-a .a-val{width:86px;text-align:center;font:900 54px/1 var(--d);padding-top:5px}
.dir-a .a-sw{display:flex;height:84px;border:3px solid var(--inch);background:#fff;transition:transform .14s}
.dir-a .a-sw span{display:grid;place-items:center;width:120px;font:900 46px/1 var(--d);font-style:italic;text-transform:uppercase;color:var(--t2);padding-top:6px}
.dir-a .a-sw span.on{background:var(--inch);color:#fff}
.dir-a .a-ricentra{position:absolute;left:96px;top:822px}

/* ---------- partita: HUD ---------- */
.dir-a .a-hud{position:absolute;inset:0;font-family:var(--t);color:var(--inch)}
.dir-a .a-hud-sx{position:absolute;left:96px;top:54px;display:flex;flex-direction:column;align-items:stretch;width:440px}
.dir-a .a-score{background:#fff;border:3px solid var(--inch)}
.dir-a .a-score .r{display:grid;grid-template-columns:42px 1fr 68px 88px;height:62px;align-items:stretch}
.dir-a .a-score .r + .r{border-top:2px solid var(--linea)}
.dir-a .a-score .srv{display:grid;place-items:center}
.dir-a .a-score .srv i{width:18px;height:18px;border-radius:50%;background:var(--lime);box-shadow:0 0 0 4px var(--inch)}
.dir-a .a-score b{display:flex;align-items:center;padding-top:6px;font:900 46px/1 var(--d);font-style:italic;text-transform:uppercase;white-space:nowrap;overflow:hidden}
.dir-a .a-score .g{display:grid;place-items:center;background:var(--grigio);font:900 48px/1 var(--d);font-style:normal;padding-top:5px}
.dir-a .a-score .p{display:grid;place-items:center;background:var(--inch);color:#fff;font:900 50px/1 var(--d);font-style:normal;padding-top:5px}
.dir-a .a-score-lez .r{grid-template-columns:62px 1fr auto}
.dir-a .a-score-lez .srv svg{width:34px;height:34px}
.dir-a .a-score-lez .seg{display:flex;gap:6px;align-items:center;padding:0 16px}
.dir-a .a-score-lez .seg i,.dir-a .a-seg-lez i{width:34px;height:34px;background:var(--grigio);box-shadow:inset 0 0 0 3px var(--inch)}
.dir-a .a-score-lez .seg i.f,.dir-a .a-seg-lez i.f{background:var(--inch)}
.dir-a .a-hud-stato{align-self:flex-start;background:var(--blu);color:#fff;font:800 26px/1 var(--t);text-transform:uppercase;letter-spacing:.06em;padding:11px 18px 10px}
.dir-a .a-aura{margin-top:10px;display:flex;align-items:center;gap:16px;height:58px;padding:0 14px 0 16px;background:#fff;border:3px solid var(--inch)}
.dir-a .a-aura b{flex:none;font:800 24px/1 var(--t);text-transform:uppercase;letter-spacing:.07em}
.dir-a .a-aura .seg{flex:1;display:flex;gap:4px}
.dir-a .a-aura .seg i{flex:1;height:26px;background:var(--grigio)}
.dir-a .a-aura .seg i.f{background:var(--corallo)}
.dir-a .a-aura.pronto{background:var(--corallo);border-color:var(--inch);color:#fff}
.dir-a .a-aura.pronto .ic svg{width:34px;height:34px}
.dir-a .a-hud-pausa{position:absolute;right:96px;top:54px;height:84px;display:flex;align-items:center;gap:12px;padding:0 30px 0 20px;background:#fff;border:3px solid var(--inch);color:var(--inch);
  font:900 40px/1 var(--d);font-style:italic;text-transform:uppercase;transition:background .15s,color .15s}
.dir-a .a-hud-pausa svg{width:34px;height:34px}
.dir-a .a-hud-pausa span{padding-top:5px}
.dir-a .a-hud-pausa.fuoco{background:var(--inch);color:#fff}
#tv.dir-a[data-schermata="pausa"] .a-hud{display:none}
.dir-a .a-sugg{position:absolute;left:96px;bottom:54px;display:flex;height:80px}
.dir-a .a-sugg .tab{width:80px;display:grid;place-items:center;background:var(--blu);color:#fff}
.dir-a .a-sugg .tab svg{width:44px;height:44px}
.dir-a .a-sugg .txt{display:flex;align-items:center;padding:3px 56px 0 24px;background:var(--inch);color:#fff;font:800 34px/1 var(--t);clip-path:polygon(0 0,100% 0,calc(100% - 26px) 100%,0 100%)}

/* messaggi della regia */
.dir-a .a-msg{position:absolute;left:50%;top:156px;transform:translateX(-50%);display:flex;height:132px;animation:a-msg .28s cubic-bezier(.2,.8,.2,1) both}
@keyframes a-msg{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.dir-a .a-msg .tab{width:132px;flex:none;display:grid;place-items:center;background:var(--blu);color:#fff}
.dir-a .a-msg .tab svg{width:66px;height:66px}
.dir-a .a-msg .tab .a-pt{width:34px;height:34px;box-shadow:0 0 0 7px var(--inch)}
.dir-a .a-msg .txt{display:flex;align-items:center;padding:12px 84px 0 34px;background:var(--inch);color:#fff;font:900 112px/1 var(--d);font-style:italic;text-transform:uppercase;white-space:nowrap;
  clip-path:polygon(0 0,100% 0,calc(100% - 40px) 100%,0 100%)}
.dir-a .a-msg-perfetto .tab{background:var(--lime);color:var(--inch)}
.dir-a .a-msg-aura .tab{background:var(--inch);color:var(--corallo)}
.dir-a .a-msg-aura .txt{background:var(--corallo);color:#fff}
.dir-a .a-msg-info{height:104px}
.dir-a .a-msg-info .tab{width:104px;background:var(--corallo);color:#fff}
.dir-a .a-msg-info .tab svg{width:54px;height:54px}
.dir-a .a-msg-info .txt{background:#fff;color:var(--inch);font-size:78px;box-shadow:inset 0 -6px 0 var(--corallo)}
.dir-a .a-msg-game .tab{background:var(--inch);color:var(--lime)}
.dir-a .a-msg-game .txt{background:var(--lime);color:var(--inch)}
.dir-a .a-msg-errore .tab{background:var(--t2);color:#fff}
.dir-a .a-msg-errore .txt{background:#fff;color:var(--inch)}

/* ---------- pausa: il cambio di campo ---------- */
.dir-a .a-velo{position:absolute;inset:0;background:rgba(14,26,58,.66)}
.dir-a .a-pausa-score{position:absolute;left:96px;top:236px;width:620px}
.dir-a .a-score.grande .r{grid-template-columns:56px 1fr 96px 120px;height:92px}
.dir-a .a-score.grande .srv i{width:24px;height:24px}
.dir-a .a-score.grande b{font-size:68px}
.dir-a .a-score.grande .g{font-size:70px}
.dir-a .a-score.grande .p{font-size:72px}
.dir-a .a-pausa-voci{position:absolute;left:96px;top:480px;display:grid;gap:14px;justify-items:start}
.dir-a .a-pausa-voci .a-bar:not(.a-via){width:720px}
.dir-a .a-domanda{display:flex;flex-direction:column;gap:10px;background:#fff;border-left:16px solid var(--corallo);padding:22px 30px 22px 26px;margin-bottom:8px}
.dir-a .a-domanda b{font:900 76px/1 var(--d);font-style:italic;text-transform:uppercase;padding-top:6px}
.dir-a .a-domanda span{font:700 32px/1.2 var(--t)}

/* ---------- fine partita: statistiche di fine incontro ---------- */
.dir-a .a-score-fine{position:absolute;left:96px;top:226px;width:640px}
.dir-a .a-score-fine .h{background:var(--inch);color:#fff;font:800 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;padding:13px 22px 12px}
.dir-a .a-score-fine .r{grid-template-columns:76px 1fr 124px;height:96px}
.dir-a .a-score-fine .srv svg{width:44px;height:44px}
.dir-a .a-score-fine b{font-size:72px}
.dir-a .a-score-fine .g{font-size:80px}
.dir-a .a-score-fine .vince .g{background:var(--lime)}
.dir-a .a-fine-voci{position:absolute;left:96px;top:500px;display:grid;gap:14px;justify-items:start}
.dir-a .a-fine-voci .a-via{width:auto;min-width:840px;padding-right:84px}
.dir-a .a-coppia{display:flex;gap:16px}
.dir-a .a-stats{left:96px;right:96px;bottom:54px;display:grid;grid-template-columns:repeat(3,1fr)}
.dir-a .a-stat{display:flex;flex-direction:column;justify-content:center;gap:10px;height:150px;padding:0 30px}
.dir-a .a-stat + .a-stat{border-left:2px solid var(--linea)}
.dir-a .a-stat .k{font:800 26px/1 var(--t);text-transform:uppercase;letter-spacing:.07em;color:var(--t2)}
.dir-a .a-stat b{font:900 88px/.9 var(--d);font-style:normal}
.dir-a .a-stat small{font:800 32px/1 var(--t);letter-spacing:.02em}
.dir-a .a-fine-lez{left:96px;top:226px;width:640px}
.dir-a .a-fine-lez .a-stat{height:140px}
.dir-a .a-seg-lez{display:flex;gap:10px;padding:0 30px 30px}
.dir-a .a-seg-lez i{width:60px;height:24px}

/* ---------- cursore ---------- */
.dir-a .a-cur{width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:var(--inch);display:grid;place-items:center;box-shadow:0 0 0 5px #fff}
.dir-a .a-cur::after{content:"";width:16px;height:16px;border-radius:50%;background:var(--lime)}

/* ---------- entrata (solo al cambio di schermata) e stacco ---------- */
#tv.dir-a.entra .a-bar{animation:a-tendina .5s cubic-bezier(.2,.8,.2,1) both}
#tv.dir-a.entra .a-tit,#tv.dir-a.entra .a-sotto,#tv.dir-a.entra .a-tab,#tv.dir-a.entra .a-bug,#tv.dir-a.entra .a-qr,#tv.dir-a.entra .a-indirizzo,#tv.dir-a.entra .a-posto,
#tv.dir-a.entra .a-tabs,#tv.dir-a.entra .a-amico,#tv.dir-a.entra .a-score,#tv.dir-a.entra .a-aura,#tv.dir-a.entra .a-passo,#tv.dir-a.entra .a-scheda,#tv.dir-a.entra .a-lez,
#tv.dir-a.entra .a-ogg,#tv.dir-a.entra .a-avvio-logo,#tv.dir-a.entra .a-domanda{animation:a-svela .42s cubic-bezier(.2,.8,.2,1) both}
#tv.dir-a.entra .a-terzo,#tv.dir-a.entra .a-sovra,#tv.dir-a.entra .a-scheda-mini{animation:a-svela .45s .3s cubic-bezier(.2,.8,.2,1) both}
#tv.dir-a.entra .a-velo{animation:a-velo .3s both}
@keyframes a-tendina{from{clip-path:polygon(0 0,0 0,0 100%,0 100%)}to{clip-path:polygon(0 0,100% 0,calc(100% - 30px) 100%,0 100%)}}
@keyframes a-svela{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes a-velo{from{opacity:0}to{opacity:1}}
#tv.dir-a.entra :is(.a-voci,.a-minis,.a-pausa-voci,.a-fine-voci,.a-azioni,.a-passi) > :nth-child(2){animation-delay:.06s}
#tv.dir-a.entra :is(.a-voci,.a-minis,.a-pausa-voci,.a-fine-voci,.a-azioni,.a-passi) > :nth-child(3){animation-delay:.12s}
#tv.dir-a.entra :is(.a-voci,.a-minis) > :nth-child(4){animation-delay:.18s}
#tv.dir-a.entra :is(.a-voci,.a-minis) > :nth-child(5){animation-delay:.24s}
#tv.dir-a.entra .a-griglia > :nth-child(1){animation-delay:.18s}#tv.dir-a.entra .a-griglia > :nth-child(2){animation-delay:.22s}
#tv.dir-a.entra .a-griglia > :nth-child(3){animation-delay:.26s}#tv.dir-a.entra .a-griglia > :nth-child(4){animation-delay:.3s}
#tv.dir-a.entra .a-coppia > :nth-child(2){animation-delay:.08s}
#tv.dir-a.entra :is(.a-schede,.a-lezioni,.a-oggetti) > :nth-child(3n+2){animation-delay:.05s}
#tv.dir-a.entra :is(.a-schede,.a-lezioni,.a-oggetti) > :nth-child(3n){animation-delay:.1s}
#tv.dir-a.entra .a-bug,#tv.dir-a.entra .a-tab{animation-delay:.12s}
#tv.dir-a.a-stacco::before,#tv.dir-a.a-stacco::after{content:"";position:absolute;inset:0;z-index:7;pointer-events:none}
#tv.dir-a.a-stacco::before{background:var(--lime);animation:a-stacco .4s cubic-bezier(.55,0,.45,1) both}
#tv.dir-a.a-stacco::after{background:var(--inch);animation:a-stacco .4s .012s cubic-bezier(.55,0,.45,1) both}
@keyframes a-stacco{from{clip-path:polygon(-34% 0,-8% 0,-18% 100%,-44% 100%)}to{clip-path:polygon(110% 0,136% 0,126% 100%,100% 100%)}}
#tv.dir-a.ridotto *,#tv.dir-a.ridotto::before,#tv.dir-a.ridotto::after{animation:none!important;transition:none!important}
#tv.dir-a.ridotto.a-stacco::before,#tv.dir-a.ridotto.a-stacco::after{display:none}
`;
