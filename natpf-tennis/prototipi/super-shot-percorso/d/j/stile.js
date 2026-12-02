// J · Stadio · stile. Interfaccia bianca e grigio chiaro da console, angoli da 6 px, Khand per voci e numeri, Figtree
// per etichette e testi. Fuoco: la voce diventa scura e si alza, con il filetto lime sotto (si vede anche senza colore).
// Selezione (.on): contorno scuro spesso. Animazioni d'entrata solo con clip-path e solo sotto #tv.dir-j.entra.
import { C, DISPLAY, TESTO } from './comuni.js';

export const css = `
.dir-j{--cielo:${C.cielo};--campo:${C.campo};--fuori:${C.fuori};--rosso:${C.rosso};--giallo:${C.giallo};--inch:${C.inch};--lime:${C.lime};--grigio:${C.grigio};
  --grigio2:#D3D9E1;--muto:${C.muto};--tab:${C.tab};--tab2:${C.tab2};--aura:${C.aura};--verde:${C.verde};--d:${DISPLAY};--t:${TESTO}}
#tv.dir-j{background:${C.cielo}}
.dir-j .j-cielo{position:absolute;inset:0;background:linear-gradient(180deg,#86C4F7 0%,${C.cielo} 30%,${C.cielo2} 62%)}
.dir-j .j-ui{position:absolute;inset:0;font-family:var(--t);color:var(--inch)}
.dir-j .j-logo-svg{display:block;width:100%;height:auto}
.dir-j .j-et{font:800 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;color:var(--muto)}

/* ---------- menu (direzione approvata) ---------- */
.dir-j .j-logo{position:absolute;left:96px;top:50px;width:208px}
.dir-j .j-alto{position:absolute;right:96px;top:62px;display:flex;align-items:center;gap:18px}
.dir-j .j-stato{display:flex;align-items:center;gap:12px;height:84px;padding:0 22px;background:rgba(255,255,255,.94);border-radius:6px;font:700 25px/1 var(--t);text-transform:uppercase;letter-spacing:.06em;white-space:nowrap}
.dir-j .j-stato .pt{width:16px;height:16px;border-radius:50%;background:var(--verde);box-shadow:0 0 0 4px #D5F3DF}
.dir-j .j-stato.spento .pt{background:#98A1B0;box-shadow:0 0 0 4px #E3E7ED}
.dir-j .j-opz{display:flex;align-items:center;gap:14px;height:84px;padding:0 26px 0 20px;background:#fff;border-radius:6px;font:700 42px/1 var(--d);letter-spacing:.03em;
  transition:transform .15s ease-out,background .15s,color .15s,box-shadow .15s}
.dir-j .j-opz span{padding-top:5px}
.dir-j .j-opz svg{width:42px;height:42px;--icona-fondo:#fff}
.dir-j .j-opz.fuoco{background:var(--inch);color:#fff;transform:translateY(-8px);box-shadow:0 8px 0 var(--lime)}
.dir-j .j-opz.fuoco svg{--icona-fondo:var(--inch)}

.dir-j .j-striscia{position:absolute;left:0;right:0;bottom:0;height:284px;background:#fff}
.dir-j .j-fila{position:absolute;left:96px;right:96px;bottom:54px;display:flex;align-items:flex-end;gap:12px}
.dir-j .j-fila.dx{justify-content:flex-end}
.dir-j .j-tile{position:relative;display:flex;flex-direction:column;justify-content:space-between;background:var(--grigio);color:var(--inch);border-radius:6px;
  padding:18px 20px 16px;transition:transform .15s ease-out,background .15s,color .15s,box-shadow .15s}
.dir-j .j-tile .ic svg{width:56px;height:56px;--icona-fondo:var(--grigio)}
.dir-j .j-tile .txt{font:700 56px/.86 var(--d);letter-spacing:.01em;padding-top:6px;text-transform:uppercase}
.dir-j .j-tile.grande{width:300px;height:200px}
.dir-j .j-tile.fuoco{background:var(--inch);color:#fff;transform:translateY(-14px);box-shadow:0 14px 0 var(--lime)}
.dir-j .j-tile.fuoco .ic{color:var(--lime)}
.dir-j .j-tile.fuoco .ic svg{--icona-fondo:var(--inch)}
.dir-j .j-gioca{width:420px;height:286px;background:var(--lime);padding:22px 28px 24px}
.dir-j .j-gioca .ic svg{width:70px;height:70px}
.dir-j .j-gioca .txt{font-size:138px;line-height:.78;padding-top:14px}
.dir-j .j-gioca .sub{font:800 26px/1.1 var(--t);text-transform:uppercase;letter-spacing:.07em;margin-top:6px}
.dir-j .j-gioca.fuoco{background:var(--lime);color:var(--inch);box-shadow:0 14px 0 var(--inch)}
.dir-j .j-gioca.fuoco .ic{color:var(--inch)}
.dir-j .j-quattro{display:grid;grid-template-columns:330px 330px;gap:12px}
.dir-j .j-tile.pic{height:94px;flex-direction:row;align-items:center;justify-content:flex-start;gap:14px;padding:0 18px}
.dir-j .j-tile.pic .ic svg{width:42px;height:42px}
.dir-j .j-tile.pic .txt{font-size:46px;line-height:1;padding-top:6px}
.dir-j .j-tile.pic.fuoco{transform:translateY(-6px);box-shadow:0 6px 0 var(--lime)}
.dir-j .j-info{position:absolute;left:540px;bottom:298px;display:flex;align-items:center;gap:16px;background:var(--inch);color:#fff;border-radius:6px;padding:0 24px;height:64px;
  transition:clip-path .2s;clip-path:inset(0 0 0 0)}
.dir-j .j-info .v{font:700 36px/1 var(--d);text-transform:uppercase;letter-spacing:.03em;color:var(--lime);padding-top:4px}
.dir-j .j-info .d{font:600 27px/1 var(--t)}
.dir-j .j-info.via{clip-path:inset(0 100% 0 0)}

/* ---------- pezzi comuni ---------- */
.dir-j .j-testa{position:absolute;left:96px;top:54px;height:112px;display:flex;align-items:center;gap:22px;padding:0 40px 0 14px;background:#fff;border-radius:6px}
.dir-j .j-testa .em{width:84px;height:84px;flex:none}
.dir-j .j-testa .em svg{width:100%;height:100%;display:block}
.dir-j .j-testa h1{margin:0;font:700 80px/1 var(--d);text-transform:uppercase;letter-spacing:.01em;padding-top:12px;white-space:nowrap}
.dir-j .j-ind{position:absolute;right:96px;top:62px;height:96px;display:flex;align-items:center;gap:10px;padding:0 30px 0 18px;background:#fff;border-radius:6px;
  font:700 46px/1 var(--d);letter-spacing:.03em;transition:transform .15s ease-out,background .15s,color .15s,box-shadow .15s}
.dir-j .j-ind span{padding-top:6px}
.dir-j .j-ind svg{width:38px;height:38px}
.dir-j .j-ind.fuoco{background:var(--inch);color:#fff;transform:translateY(-8px);box-shadow:0 8px 0 var(--lime)}
.dir-j .j-alto .j-ind{position:static}
.dir-j .j-alto-ind .j-stato{height:96px}

.dir-j .j-btn{position:relative;display:flex;align-items:center;justify-content:center;gap:14px;min-height:92px;padding:0 28px;background:var(--grigio);color:var(--inch);border-radius:6px;
  font:700 46px/1 var(--d);letter-spacing:.01em;white-space:nowrap;transition:transform .15s ease-out,background .15s,color .15s,box-shadow .15s}
.dir-j .j-btn > span{padding-top:6px}
.dir-j .j-btn > svg{width:40px;height:40px;flex:none;--icona-fondo:var(--grigio)}
.dir-j .j-btn.fuoco{background:var(--inch);color:#fff;transform:translateY(-10px);box-shadow:0 10px 0 var(--lime)}
.dir-j .j-btn.fuoco > svg{--icona-fondo:var(--inch)}
.dir-j .j-btn.on{background:#fff;box-shadow:inset 0 0 0 5px var(--inch)}
.dir-j .j-btn.on.fuoco{background:var(--inch);box-shadow:inset 0 0 0 5px var(--lime),0 10px 0 var(--lime)}
.dir-j .j-quadro{width:92px;min-width:92px;padding:0}
.dir-j .j-quadro .seg{font-size:64px;line-height:.6;padding-top:0}
.dir-j .j-quadro svg{width:44px;height:44px}
.dir-j .j-prim{display:flex;align-items:center;justify-content:center;gap:18px;min-height:112px;padding:0 40px;background:var(--lime);color:var(--inch);border-radius:6px;
  font:700 60px/1 var(--d);text-transform:uppercase;white-space:nowrap;transition:transform .15s ease-out,box-shadow .15s}
.dir-j .j-prim .ic svg{width:46px;height:46px;display:block}
.dir-j .j-prim .txt{padding-top:8px}
.dir-j .j-prim.fuoco{transform:translateY(-12px);box-shadow:0 12px 0 var(--inch)}
.dir-j .premuto{filter:brightness(.9)}
.dir-j .j-pann{position:absolute;background:#fff;border-radius:6px;padding:40px}
.dir-j .j-spunta{width:34px;height:34px;flex:none}
.dir-j .j-codice{display:inline-flex;align-items:center;height:84px;padding:8px 24px 0;background:var(--inch);color:var(--lime);border-radius:6px;font:700 64px/1 var(--d);letter-spacing:.08em}
.dir-j .j-codice.grande{height:120px;padding:12px 32px 0;font-size:104px}
.dir-j .j-schede{display:flex;gap:10px}
.dir-j .j-scheda{flex:1;display:flex;align-items:center;justify-content:center;height:96px;padding:0 24px;border-radius:6px;background:var(--grigio);font:700 48px/1 var(--d);text-transform:uppercase;
  transition:transform .15s ease-out,background .15s,color .15s,box-shadow .15s}
.dir-j .j-scheda span{padding-top:6px}
.dir-j .j-scheda.on{background:#fff;box-shadow:inset 0 0 0 5px var(--inch)}
.dir-j .j-scheda.fuoco{background:var(--inch);color:#fff;transform:translateY(-10px);box-shadow:0 10px 0 var(--lime)}
.dir-j .j-scheda.on.fuoco{box-shadow:inset 0 0 0 5px var(--lime),0 10px 0 var(--lime)}
.dir-j .j-targa{position:absolute;background:#fff;border-radius:6px;padding:22px 32px 18px 44px;overflow:hidden}
.dir-j .j-targa::before{content:"";position:absolute;left:0;top:0;bottom:0;width:16px;background:var(--c)}
.dir-j .j-targa b{display:block;font:700 84px/.9 var(--d);text-transform:uppercase;padding-top:10px;white-space:nowrap}
.dir-j .j-targa .riga{display:flex;align-items:center;gap:20px;margin-top:6px}
.dir-j .j-targa .riga b{min-width:250px;text-align:center}

/* ---------- avvio ---------- */
.dir-j .j-emblema{position:absolute;left:50%;top:64px;width:420px;margin-left:-210px}
.dir-j .j-str-avvio{height:236px}
.dir-j .j-avvia{position:absolute;left:50%;bottom:54px;transform:translateX(-50%);min-height:128px;padding:0 60px;font-size:62px}
.dir-j .j-avvia.fuoco{transform:translate(-50%,-12px)}
.dir-j .j-avvia .ic svg{width:54px;height:54px}

/* ---------- collega ---------- */
.dir-j .j-collega{left:96px;top:196px;width:1150px;display:grid;grid-template-columns:400px 1fr;gap:34px 44px;align-items:start}
.dir-j .j-qr{width:400px;height:400px;padding:22px;background:#fff;box-shadow:inset 0 0 0 4px var(--grigio);border-radius:6px}
#tv.dir-j .j-qr .qr{width:100%;height:100%;padding:0;background:none;color:var(--inch);display:block}
.dir-j .j-qr.piccolo{width:236px;height:236px;padding:14px;box-shadow:none}
.dir-j .j-passi{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.dir-j .j-passi li{display:flex;align-items:center;gap:22px;height:124px;padding:0 26px;border-radius:6px;background:var(--grigio);color:var(--muto);font:700 32px/1.15 var(--t)}
.dir-j .j-passi .n{flex:none;display:grid;place-items:center;width:70px;height:70px;border-radius:6px;background:#fff;color:var(--muto);font:700 52px/1 var(--d);padding-top:8px}
.dir-j .j-passi li.ora{background:var(--inch);color:#fff}
.dir-j .j-passi li.ora .n{background:var(--lime);color:var(--inch)}
.dir-j .j-passi li.fatto{background:#fff;box-shadow:inset 0 0 0 4px var(--grigio);color:var(--inch)}
.dir-j .j-passi li.fatto .n{background:var(--inch);color:var(--lime);padding:0}
.dir-j .j-passi .n .j-spunta{width:40px;height:40px}
.dir-j .j-indirizzo{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.dir-j .j-indirizzo .url{width:100%;font:700 48px/1 var(--d);padding-top:6px}
.dir-j .j-senza{align-self:end;justify-self:end}

/* ---------- scelta del personaggio ---------- */
.dir-j .j-cartellino{position:absolute;left:96px;top:236px;min-width:500px;background:#fff;border-radius:6px;padding:34px 48px 26px;overflow:hidden}
.dir-j .j-cartellino .col{position:absolute;left:0;right:0;top:0;height:16px;background:var(--j-pers);transition:background .2s}
.dir-j .j-cartellino b{display:block;font:700 176px/.8 var(--d);text-transform:uppercase;padding-top:26px;white-space:nowrap}
.dir-j .j-str-pers{height:330px}
.dir-j .j-griglia-pers{position:absolute;left:96px;right:96px;bottom:54px;display:grid;grid-template-columns:repeat(6,1fr);gap:14px}
.dir-j .j-pers{justify-content:flex-start;min-height:100px;padding:0 18px 0 40px;font-size:52px;text-transform:uppercase}
.dir-j .j-pers .col{position:absolute;left:0;top:0;bottom:0;width:16px;border-radius:6px 0 0 6px}

/* ---------- pronti ---------- */
.dir-j .j-str-pronti{height:292px}
.dir-j .j-imp{position:absolute;left:96px;bottom:54px;display:grid;gap:18px}
.dir-j .j-imp .gr{display:flex;align-items:center;gap:12px}
.dir-j .j-imp .gr .j-et{width:172px}
.dir-j .j-op{min-width:176px;padding:0 24px}
.dir-j .j-inizia{position:absolute;right:96px;bottom:54px;width:470px}
.dir-j .j-inizia .txt{font-size:112px;white-space:nowrap}
.dir-j .j-targa-io{left:96px;top:400px}
.dir-j .j-targa-avv{right:96px;top:400px;padding-right:22px}

/* ---------- in due qui ---------- */
.dir-j .j-str-indue{height:396px}
.dir-j .j-posti{position:absolute;left:96px;right:96px;bottom:54px;display:grid;grid-template-columns:560px 1fr 420px;gap:14px;align-items:end}
.dir-j .j-posto{position:relative;height:288px;background:var(--grigio);border-radius:6px;padding:26px 32px;display:flex;flex-direction:column;justify-content:flex-end;gap:16px}
.dir-j .j-posto .num{position:absolute;left:32px;top:22px;font:700 96px/.8 var(--d);color:var(--inch);padding-top:10px}
.dir-j .j-posto h2{margin:0;font:700 72px/.9 var(--d);text-transform:uppercase;padding-top:8px}
.dir-j .j-posto .st{display:flex;align-items:center;gap:12px;font:700 30px/1.2 var(--t)}
.dir-j .j-posto .st .pt{width:16px;height:16px;border-radius:50%;background:var(--verde);box-shadow:0 0 0 4px #D5F3DF}
.dir-j .j-posto.attesa{padding-right:290px}
.dir-j .j-posto.attesa .j-qr{position:absolute;right:26px;top:26px}
.dir-j .j-posto .st.attesa{color:var(--muto)}
.dir-j .j-azione{display:flex;justify-content:flex-end;align-items:flex-end;height:288px}
.dir-j .j-simula{width:100%;min-height:130px;white-space:normal;line-height:.95;justify-content:flex-start;padding:0 26px}
.dir-j .j-avanti{width:420px}

/* ---------- sfida ---------- */
.dir-j .j-sfida{left:96px;top:196px;width:940px;display:flex;flex-direction:column;align-items:flex-start;gap:20px}
.dir-j .j-link{font:700 76px/1 var(--d);padding-top:8px;margin-top:-6px}
.dir-j .j-codice-riga{display:flex;align-items:center;gap:20px}
.dir-j .j-sfida .riga{display:flex;gap:14px;margin-top:8px}
.dir-j .j-amico{display:flex;align-items:center;gap:14px;height:64px;font:700 32px/1 var(--t)}
.dir-j .j-amico .pt{width:18px;height:18px;border-radius:50%;background:var(--giallo);box-shadow:0 0 0 4px #F8EBC2;animation:j-attesa 1s ease-in-out infinite alternate}
.dir-j .j-amico.ok .pt{background:var(--verde);box-shadow:0 0 0 4px #D5F3DF;animation:none}
.dir-j .j-avanti-sfida{align-self:stretch}

/* ---------- allenamento ---------- */
.dir-j .j-allena{left:96px;top:190px;width:900px;padding:28px 34px 32px}
.dir-j .j-prog{display:flex;flex-direction:column;gap:14px;margin-bottom:22px}
.dir-j .j-prog .tx{font:700 30px/1.2 var(--t)}
.dir-j .j-prog .barra{display:flex;gap:6px}
.dir-j .j-prog .barra i{flex:1;height:12px;border-radius:2px;background:var(--grigio)}
.dir-j .j-prog .barra i.f{background:var(--inch)}
.dir-j .j-prog .barra i.s{background:#fff;box-shadow:inset 0 0 0 3px var(--inch)}
.dir-j .j-lezioni{display:grid;grid-template-columns:1fr 1fr;gap:12px 14px}
.dir-j .j-lez{justify-content:flex-start;min-height:84px;padding:0 20px;font-size:46px;text-transform:uppercase}
.dir-j .j-lez .n{width:40px;color:var(--muto)}
.dir-j .j-lez.fuoco .n{color:#AEB8C8}
.dir-j .j-lez .j-spunta{margin-left:auto;color:var(--fuori)}
.dir-j .j-lez.fuoco .j-spunta{color:var(--lime)}
.dir-j .j-inizia-lez{margin-top:24px;width:100%;min-height:104px}

/* ---------- minigiochi ---------- */
.dir-j .j-mini{width:250px}
.dir-j .j-mini .txt{font-size:50px;line-height:.88}
.dir-j .j-mini.on{background:#fff;box-shadow:inset 0 0 0 5px var(--inch)}
.dir-j .j-mini.on .ic svg{--icona-fondo:#fff}
.dir-j .j-mini.on.fuoco{background:var(--inch);box-shadow:inset 0 0 0 5px var(--lime),0 14px 0 var(--lime)}
.dir-j .j-mini.on.fuoco .ic svg{--icona-fondo:var(--inch)}
.dir-j .j-gioca-mini{width:400px;margin-left:auto}
.dir-j .j-gioca-mini .txt{font-size:120px}
.dir-j .j-scheda-mini{position:absolute;left:96px;bottom:330px;width:880px;background:#fff;border-radius:6px;padding:30px 38px 32px}
.dir-j .j-scheda-mini .nm{display:block;font:700 96px/.86 var(--d);text-transform:uppercase;padding-top:10px}
.dir-j .j-scheda-mini p{margin:14px 0 20px;font:600 32px/1.3 var(--t)}
.dir-j .j-dato{display:inline-flex;align-items:center;gap:12px;height:60px;padding:0 20px 0 14px;background:var(--grigio);border-radius:6px;font:800 28px/1 var(--t);text-transform:uppercase;letter-spacing:.04em}
.dir-j .j-dato svg{width:38px;height:38px;--icona-fondo:var(--grigio)}

/* ---------- spogliatoio ---------- */
.dir-j .j-sp{right:96px;top:196px;width:880px;padding:30px 34px 34px}
.dir-j .j-sp .j-schede{margin-bottom:24px}
.dir-j .j-oggetti{display:grid;grid-template-columns:1fr 1fr;gap:12px 14px}
.dir-j .j-ogg{justify-content:flex-start;min-height:112px;padding:0 18px;font-size:44px;white-space:normal;line-height:.92;text-align:left}
.dir-j .j-ogg .tx{flex:1}
.dir-j .j-ogg .cp{flex:none;width:64px;height:64px;border-radius:6px;background:var(--cp);box-shadow:inset 0 0 0 3px rgba(16,19,26,.22)}
.dir-j .j-ogg .cp.suo{background:linear-gradient(135deg,var(--cp) 0 50%,#fff 50% 100%)}
.dir-j .j-ogg .j-spunta{color:var(--inch)}
.dir-j .j-ogg.fuoco .j-spunta{color:var(--lime)}
.dir-j .j-targa-sp{left:96px;bottom:54px;display:flex;align-items:center;gap:22px;padding:18px 18px 18px 40px}
.dir-j .j-targa-sp b{min-width:330px;text-align:center}

/* ---------- classifiche: tabella del tabellone ---------- */
.dir-j .j-classifica{position:absolute;right:96px;top:196px;width:1000px}
.dir-j .j-classifica .j-schede{width:560px;margin-bottom:16px}
.dir-j .j-tab-cl{background:var(--inch);border-radius:6px;padding:12px}
.dir-j .j-cl-testa,.dir-j .j-cl-riga{display:grid;grid-template-columns:64px 18px 1fr 170px 150px;align-items:center;gap:22px;padding:0 26px}
.dir-j .j-cl-testa{height:46px;color:#AEB8C8;font:800 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em}
.dir-j .j-cl-testa span:nth-child(2){grid-column:4;text-align:right}
.dir-j .j-cl-testa span:nth-child(3){grid-column:5;text-align:right}
.dir-j .j-cl-riga{height:92px;margin-top:6px;background:var(--tab);border-radius:4px;color:#fff}
.dir-j .j-cl-riga .pos{font:700 58px/1 var(--d);color:#AEB8C8;padding-top:8px}
.dir-j .j-cl-riga .col{width:18px;height:58px;border-radius:3px}
.dir-j .j-cl-riga .nm{font:700 62px/1 var(--d);padding-top:8px}
.dir-j .j-cl-riga .kmh{font:700 66px/1 var(--d);color:var(--lime);text-align:right;padding-top:8px}
.dir-j .j-cl-riga .sc{font:700 58px/1 var(--d);text-align:right;padding-top:8px}
.dir-j .j-cl-riga.tu{background:#fff;color:var(--inch)}
.dir-j .j-cl-riga.tu .pos,.dir-j .j-cl-riga.tu .kmh{color:var(--inch)}
.dir-j .j-cl-piede{height:52px;display:flex;align-items:flex-end;padding:0 26px 4px;color:#AEB8C8;font:700 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em}

/* ---------- opzioni ---------- */
.dir-j .j-opzioni{left:96px;top:196px;width:1060px;padding:10px 38px}
.dir-j .j-opz-riga{display:flex;align-items:center;justify-content:space-between;gap:24px;min-height:128px;border-bottom:3px solid var(--grigio)}
.dir-j .j-opz-riga:last-child{border-bottom:0}
.dir-j .j-opz-riga .et{font:700 52px/1 var(--d);text-transform:uppercase;padding-top:8px}
.dir-j .j-opz-riga .ctl{display:flex;align-items:center;gap:14px}
.dir-j .j-vol{display:flex;gap:6px;margin:0 6px}
.dir-j .j-vol i{width:22px;height:48px;border-radius:2px;background:var(--grigio)}
.dir-j .j-vol i.f{background:var(--inch)}
.dir-j .j-opz-riga .val{width:76px;text-align:center;font:700 58px/1 var(--d);padding-top:8px}
.dir-j .j-interr{min-width:236px;justify-content:flex-start;padding:0 26px 0 20px}
.dir-j .j-int{position:relative;flex:none;width:88px;height:48px;border-radius:6px;background:#C3CAD4;padding:0}
.dir-j .j-int i{position:absolute;left:6px;top:6px;width:36px;height:36px;border-radius:4px;background:#fff;transition:left .15s}
.dir-j .j-int.si{background:var(--campo)}
.dir-j .j-int.si i{left:46px}
.dir-j .j-op-g{min-width:150px}

/* ---------- pausa ---------- */
.dir-j .j-velo{position:absolute;inset:0;background:rgba(16,19,26,.42)}
.dir-j .j-str-pausa{height:284px}
.dir-j .j-pausa-tit{position:absolute;left:96px;bottom:54px;height:200px;display:flex;flex-direction:column;justify-content:center}
.dir-j .j-pausa-tit b{font:700 150px/.8 var(--d);text-transform:uppercase;padding-top:16px}
.dir-j .j-pausa-tit.j-conferma b{font-size:100px}
.dir-j .j-pausa-tit span{font:600 32px/1.3 var(--t);margin-top:14px}
.dir-j .j-p{width:420px}
.dir-j .j-p .txt{font-size:88px;white-space:nowrap}
.dir-j .j-p2{width:290px}
.dir-j .j-p2 .ic svg{width:56px;height:56px}
#tv.dir-j[data-schermata="pausa"] .j-aura,#tv.dir-j[data-schermata="pausa"] .j-sugg,#tv.dir-j[data-schermata="pausa"] .j-pausa{display:none}

/* ---------- fine ---------- */
.dir-j .j-esito{left:96px;top:54px;width:800px;padding:34px 40px 36px}
.dir-j .j-esito h1{margin:0 0 26px;font:700 120px/.84 var(--d);text-transform:uppercase;padding-top:12px}
.dir-j .j-mini-tab{background:var(--inch);border-radius:6px;padding:8px}
.dir-j .j-mini-tab .riga{display:grid;grid-template-columns:28px 1fr 120px;align-items:center;gap:14px;height:88px;padding:0 0 0 18px;background:var(--tab);border-radius:4px;color:#fff}
.dir-j .j-mini-tab .riga + .riga{margin-top:6px}
.dir-j .j-mini-tab .pl{width:22px;height:22px;border-radius:50%;background:var(--lime);visibility:hidden}
.dir-j .j-mini-tab .riga.vince .pl,.dir-j .j-mini-tab .pl.on{visibility:visible}
.dir-j .j-mini-tab .nm{font:700 62px/1 var(--d);padding-top:8px;white-space:nowrap}
.dir-j .j-mini-tab .gm{height:100%;display:grid;place-items:center;background:var(--tab2);font:700 70px/1 var(--d);padding-top:8px}
.dir-j .j-mini-tab .riga.vince .gm{color:var(--lime)}
.dir-j .j-mini-tab .riga.lez{grid-template-columns:28px 1fr 200px}
.dir-j .j-mini-tab .riga.lez .gm{color:var(--lime);font-size:60px}
.dir-j .j-stats{position:absolute;left:96px;bottom:54px;display:flex;gap:12px}
.dir-j .j-stat{width:206px;height:200px;background:var(--grigio);border-radius:6px;padding:24px 22px 20px;display:flex;flex-direction:column;justify-content:space-between}
.dir-j .j-stat b{font:700 100px/.8 var(--d);padding-top:12px;white-space:nowrap}
.dir-j .j-stat b small{font-size:38px;margin-left:8px;letter-spacing:.02em}
.dir-j .j-stat .j-et{line-height:1.15}
.dir-j .j-str-fine .j-p{width:360px}
.dir-j .j-str-fine .j-p .txt{font-size:84px}
.dir-j .j-str-fine .j-p .txt.lungo{font-size:66px;line-height:.86}
.dir-j .j-str-fine .j-p2{width:220px}
.dir-j .j-str-fine .j-p2.largo{width:320px}
.dir-j .j-str-fine .j-p2 .txt{font-size:52px}
.dir-j .j-stat:has(small){width:270px}

/* ---------- HUD della partita ---------- */
.dir-j .j-hud{position:absolute;left:96px;top:54px;font-family:var(--t)}
.dir-j .j-tabl{min-width:580px;background:var(--inch);border-radius:6px;padding:10px}
.dir-j .j-tabl .testa{display:flex;align-items:center;gap:12px;height:44px;padding:0 12px;color:#AEB8C8;font:800 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em}
.dir-j .j-tabl .testa .pl{width:22px;height:22px;border-radius:50%;background:var(--lime)}
.dir-j .j-tabl .riga{display:grid;grid-template-columns:24px 1fr 86px 118px;align-items:center;gap:12px;height:86px;padding:0 0 0 16px;margin-top:6px;background:var(--tab);color:#fff;border-radius:4px;overflow:hidden}
.dir-j .j-tabl .riga .pl{width:22px;height:22px;border-radius:50%;background:var(--lime);visibility:hidden}
.dir-j .j-tabl .riga.srv .pl{visibility:visible}
.dir-j .j-tabl .nm{font:700 60px/1 var(--d);padding-top:8px;white-space:nowrap;padding-right:10px}
.dir-j .j-tabl .gm{height:100%;display:grid;place-items:center;background:var(--tab2);font:700 62px/1 var(--d);padding-top:8px}
.dir-j .j-tabl .pt{height:100%;display:grid;place-items:center;font:700 70px/1 var(--d);color:var(--lime);padding-top:8px}
.dir-j .j-tabl .riga.lez{grid-template-columns:1fr auto;padding:0 24px}
.dir-j .j-tabl .riga.lez .nm{text-transform:uppercase}
.dir-j .j-tabl .riga.lez .pt{padding-left:24px}
.dir-j .j-hud-stato{display:inline-flex;align-items:center;height:66px;padding:8px 24px 0;margin-top:10px;background:#fff;border-radius:6px;font:700 46px/1 var(--d);text-transform:uppercase}
.dir-j .j-aura{position:absolute;left:96px;bottom:54px;display:flex;align-items:center;gap:18px;height:96px;padding:0 26px;background:#fff;border-radius:6px}
.dir-j .j-aura .et{font:700 46px/1 var(--d);text-transform:uppercase;padding-top:8px;white-space:nowrap}
.dir-j .j-aura .barra{display:flex;gap:5px}
.dir-j .j-aura .barra i{width:22px;height:44px;border-radius:2px;background:var(--grigio)}
.dir-j .j-aura .barra i.f{background:var(--aura)}
.dir-j .j-aura b{min-width:110px;font:700 50px/1 var(--d);padding-top:8px;text-align:right;text-transform:uppercase}
.dir-j .j-aura.pronto{background:var(--aura);color:#fff}
.dir-j .j-aura.pronto .barra i{background:#fff}
.dir-j .j-sugg{position:absolute;right:96px;bottom:54px;display:flex;align-items:center;gap:14px;height:88px;padding:0 28px 0 20px;background:#fff;border-radius:6px;font:700 32px/1 var(--t)}
.dir-j .j-sugg .ic svg{width:36px;height:36px;display:block;color:var(--inch)}
.dir-j .j-pausa{position:absolute;right:96px;top:54px;height:96px;display:flex;align-items:center;gap:10px;padding:0 30px 0 20px;background:#fff;border-radius:6px;
  font:700 46px/1 var(--d);letter-spacing:.03em;transition:transform .15s ease-out,background .15s,color .15s,box-shadow .15s}
.dir-j .j-pausa span{padding-top:6px}
.dir-j .j-pausa svg{width:38px;height:38px}
.dir-j .j-pausa.fuoco{background:var(--inch);color:#fff;box-shadow:0 8px 0 var(--lime)}

/* ---------- messaggi in partita: fascia sopra la rete ---------- */
.dir-j .j-msg{position:relative;top:-174px;display:flex;align-items:center;height:120px;padding:14px 52px 0;background:#fff;color:var(--inch);border-radius:6px;
  font:700 100px/1 var(--d);text-transform:uppercase;letter-spacing:.01em;white-space:nowrap;box-shadow:0 10px 0 rgba(16,19,26,.22)}
.dir-j .j-msg-perfetto{background:var(--lime)}
.dir-j .j-msg-aura{height:132px;font-size:116px;background:var(--aura);color:#fff;box-shadow:0 12px 0 var(--inch)}
.dir-j .j-msg-info{height:104px;font-size:80px;padding-left:70px;box-shadow:inset 18px 0 0 var(--aura),0 10px 0 rgba(16,19,26,.22)}
.dir-j .j-msg-punto{padding-left:70px;box-shadow:inset 18px 0 0 var(--lime),0 10px 0 rgba(16,19,26,.22)}
.dir-j .j-msg-game{height:132px;font-size:116px;background:var(--inch);color:#fff;box-shadow:0 12px 0 var(--lime)}
.dir-j .j-msg-errore{padding-left:70px;box-shadow:inset 18px 0 0 var(--rosso),0 10px 0 rgba(16,19,26,.22)}

/* ---------- cursore ---------- */
.dir-j .j-cur{width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:#fff;border:6px solid var(--inch);display:grid;place-items:center;box-shadow:3px 4px 0 rgba(16,19,26,.3)}
.dir-j .j-cur::after{content:"";width:14px;height:14px;border-radius:50%;background:var(--lime)}

/* ---------- entrate (solo al cambio di schermata) e transizione ---------- */
#tv.dir-j.entra .j-striscia{animation:j-sale .5s cubic-bezier(.2,.8,.2,1) both}
#tv.dir-j.entra .j-logo,#tv.dir-j.entra .j-testa,#tv.dir-j.entra .j-alto,#tv.dir-j.entra .j-ind{animation:j-svela .45s .2s both}
#tv.dir-j.entra .j-pann,#tv.dir-j.entra .j-cartellino,#tv.dir-j.entra .j-targa,#tv.dir-j.entra .j-scheda-mini,#tv.dir-j.entra .j-classifica{animation:j-svela .5s .15s both}
#tv.dir-j.entra .j-emblema{animation:j-svela .6s .15s both}
#tv.dir-j.entra .j-hud .j-tabl,#tv.dir-j.entra .j-aura,#tv.dir-j.entra .j-pausa{animation:j-svela .45s .1s both}
#tv.dir-j.entra .j-velo{animation:j-velo .3s both}
#tv.dir-j .msg.su .j-msg{animation:j-msg .22s cubic-bezier(.2,.8,.2,1) both}
#tv.dir-j.j-passa::after{content:"";position:absolute;left:0;right:0;top:0;height:10px;background:var(--lime);z-index:7;pointer-events:none;animation:j-passa .45s cubic-bezier(.4,0,.2,1) both}
@keyframes j-sale{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(-140px 0 0 0)}}
@keyframes j-svela{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(-24px -24px -24px -24px)}}
@keyframes j-velo{from{opacity:0}to{opacity:1}}
@keyframes j-msg{from{clip-path:inset(0 50% 0 50%)}to{clip-path:inset(-20px -20px -20px -20px)}}
@keyframes j-passa{0%{clip-path:inset(0 100% 0 0)}55%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 0 0 100%)}}
@keyframes j-attesa{from{opacity:1}to{opacity:.25}}
#tv.dir-j.ridotto *,#tv.dir-j.ridotto::after{animation:none!important;transition:none!important}
`;
