// Versione unica · stile delle parti nuove, con i colori, i caratteri e le forme di J (pannelli bianchi, fuoco nero con
// la riga lime sotto). Misure in px della TV 1920 × 1080; area sicura 96/54.
export const css = `

/* Palline (moneta) */
.dir-s .s-pallina{display:inline-block;flex:none;width:30px;height:30px;border-radius:50%;background:var(--lime);box-shadow:inset 0 0 0 4px var(--inch)}
.dir-s .s-monete{display:flex;align-items:center;gap:12px;height:84px;padding:0 24px 0 18px;background:#fff;border-radius:6px;white-space:nowrap}
.dir-s .s-monete b{font:700 48px/1 var(--d);padding-top:6px}
.dir-s .s-monete span{font:800 22px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;color:var(--muto)}
.dir-s .j-alto-ind .s-monete{height:96px}
.dir-s .s-lucch{width:34px;height:34px;flex:none}

/* menu: Sfida un amico alta come GIOCA (In due qui non c'è più), con il sottotitolo */
.dir-s .j-tile.grande.s-sfida-tile{height:286px;width:330px}
.dir-s .s-menu .j-quattro{grid-template-columns:370px 370px}
.dir-s .s-sfida-tile .sub{font:800 24px/1.1 var(--t);text-transform:uppercase;letter-spacing:.07em;color:var(--muto)}
.dir-s .s-sfida-tile.fuoco .sub{color:#AEB8C8}

/* personaggio: i bloccati */
.dir-s .j-pers.s-chiuso{background:#DDE2E8;color:#6B7584}
.dir-s .j-pers.s-chiuso .col{opacity:.45}
.dir-s .j-pers.s-chiuso .s-lucch{position:absolute;right:16px;top:50%;margin-top:-17px;width:30px;height:30px}
.dir-s .j-pers.s-chiuso.fuoco{background:var(--inch);color:#fff}
.dir-s .s-req-box:empty{display:none}
.dir-s .s-req-box{margin-top:18px}
.dir-s .s-req,.dir-s .s-req-sp{display:flex;align-items:center;gap:14px;background:var(--inch);color:#fff;border-radius:6px;padding:14px 20px;font:700 28px/1.15 var(--t)}
.dir-s .s-req b,.dir-s .s-req-sp b{margin-left:auto;font:700 44px/1 var(--d);color:var(--lime);padding-top:4px}
.dir-s .s-req .s-lucch,.dir-s .s-req-sp .s-lucch{color:var(--lime)}
.dir-s .s-conta{position:absolute;right:96px;top:196px;background:#fff;border-radius:6px;padding:16px 24px;font:800 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em}

/* sfida: i due modi sotto il titolo */
.dir-s .s-modi{position:absolute;left:96px;top:190px;display:flex;gap:12px}
.dir-s .s-modi .j-scheda{flex:none;padding:0 30px;white-space:nowrap}
.dir-s .s-modo{gap:14px}
.dir-s .s-modo svg{width:44px;height:44px;--icona-fondo:var(--grigio)}
.dir-s .s-modo.on svg{--icona-fondo:#fff}
.dir-s .s-modo.fuoco svg{--icona-fondo:var(--inch)}
.dir-s .s-sfida-online{top:322px;width:940px}
/* stesso schermo: due metà come «In due qui» di I; i personaggi stanno sopra le targhe, il QR al posto del Giocatore 2 */
.dir-s .s-posti{position:absolute;left:96px;right:96px;bottom:186px;display:grid;grid-template-columns:1fr 1fr;gap:14px}
.dir-s .s-posto{position:relative;height:200px;background:#fff;border-radius:6px;display:flex;align-items:center;gap:26px;padding:20px 36px 20px 46px}
.dir-s .s-posto::before{content:"";position:absolute;left:0;top:0;bottom:0;width:20px;border-radius:6px 0 0 6px;background:var(--c)}
.dir-s .s-posto .num{font:700 160px/.8 var(--d);color:var(--c);padding-top:16px}
.dir-s .s-posto .tx{display:flex;flex-direction:column;gap:8px;min-width:0}
.dir-s .s-posto h2{margin:0;font:700 40px/1 var(--d);text-transform:uppercase;color:var(--muto);padding-top:6px}
.dir-s .s-posto b{font:700 88px/.85 var(--d);text-transform:uppercase;padding-top:8px}
.dir-s .s-posto .st{display:flex;align-items:center;gap:12px;font:700 28px/1.2 var(--t)}
.dir-s .s-posto .st .pt{width:16px;height:16px;border-radius:50%;background:var(--verde);box-shadow:0 0 0 4px #D5F3DF}
.dir-s .s-posto .st.attesa{color:var(--muto)}
.dir-s .s-posto .st.attesa .pt{background:var(--giallo);box-shadow:0 0 0 4px #F8EBC2;animation:j-attesa 1s ease-in-out infinite alternate}
.dir-s .s-posto.attesa .j-qr{position:absolute;left:50%;bottom:226px;margin-left:-180px;width:360px;height:360px;padding:20px;box-shadow:0 0 0 6px var(--inch)}
.dir-s .s-azione-due{position:absolute;left:96px;right:96px;bottom:54px;display:flex;justify-content:center}
.dir-s .s-azione-due > *{min-width:640px}
/* allenamento: tre livelli, le lezioni del livello */
.dir-s .s-allena{left:96px;top:196px;width:1000px;padding:28px 34px 32px}
.dir-s .s-livelli{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:22px}
.dir-s .s-liv{flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:8px;min-height:188px;padding:20px 22px;text-align:left;white-space:normal}
.dir-s .s-liv .nm{font:700 62px/.9 var(--d);text-transform:uppercase;padding-top:6px}
.dir-s .s-liv .br{font:600 24px/1.2 var(--t);color:var(--muto)}
.dir-s .s-liv.fuoco .br{color:#C5CCD7}
.dir-s .s-liv .pr{display:flex;align-items:center;gap:12px;width:100%;margin-top:auto}
.dir-s .s-liv .barra{display:flex;gap:5px;flex:1}
.dir-s .s-liv .barra i{flex:1;height:12px;border-radius:2px;background:#C9D0D9}
.dir-s .s-liv .barra i.f{background:var(--fuori)}
.dir-s .s-liv .pr b{font:700 30px/1 var(--d);padding-top:4px;white-space:nowrap}
.dir-s .s-liv .j-spunta{width:34px;height:34px;color:var(--fuori)}
.dir-s .s-liv.fuoco .j-spunta,.dir-s .s-liv.fuoco .barra i.f{color:var(--lime);background:var(--lime)}
.dir-s .s-lez-lista{display:grid;grid-template-columns:1fr 1fr;gap:12px 14px}

/* spogliatoio: personaggio grande a sinistra (come I), lista a destra, Salva in fondo alla lista */
.dir-s .s-sotto-sx{position:absolute;left:96px;bottom:54px;display:flex;flex-direction:column;align-items:flex-start;gap:12px}
.dir-s .s-nome-pers{position:relative;display:flex;align-items:center;gap:24px;background:#fff;border-radius:6px;padding:16px 16px 16px 38px;overflow:hidden}
.dir-s .s-nome-pers::before{content:"";position:absolute;left:0;top:0;bottom:0;width:16px;background:var(--c)}
.dir-s .s-nome-pers b{min-width:380px;text-align:center;font:700 112px/.8 var(--d);text-transform:uppercase;padding-top:14px;white-space:nowrap}
.dir-s .s-tag{background:#fff;border-radius:6px;padding:12px 20px;font:800 24px/1 var(--t);text-transform:uppercase;letter-spacing:.08em}
.dir-s .s-tag.prova{background:var(--giallo)}
.dir-s .s-lista{right:96px;top:196px;width:800px;padding:28px 30px 30px;display:flex;flex-direction:column;gap:16px}
.dir-s .s-lista .j-scheda{height:84px;font-size:44px}
.dir-s .s-oggetti{display:flex;flex-direction:column;gap:8px}
.dir-s .s-ogg{justify-content:flex-start;min-height:78px;padding:0 18px;font-size:40px;text-transform:none;gap:16px}
.dir-s .s-ogg .tx{flex:1;display:flex;flex-direction:column;gap:4px;text-align:left}
.dir-s .s-ogg .tx small{font:600 20px/1.1 var(--t);color:var(--muto)}
.dir-s .s-ogg.fuoco .tx small{color:#C5CCD7}
.dir-s .s-ogg .cp{flex:none;width:52px;height:52px;border-radius:6px;background:var(--cp);box-shadow:inset 0 0 0 3px rgba(16,19,26,.22)}
.dir-s .s-ogg .cp.suo{background:linear-gradient(135deg,var(--cp) 0 50%,#fff 50% 100%)}
.dir-s .s-ogg .j-spunta{width:36px;height:36px;color:var(--fuori)}
.dir-s .s-ogg.fuoco .j-spunta{color:var(--lime)}
.dir-s .s-tuo{font:800 20px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;color:var(--muto)}
.dir-s .s-prezzo{display:flex;align-items:center;gap:8px;font:700 40px/1 var(--d);padding-top:4px}
.dir-s .s-prezzo .s-pallina{width:24px;height:24px}
.dir-s .s-spec .s-lucch{color:var(--muto)}
.dir-s .s-ogg.fuoco .s-spec .s-lucch,.dir-s .s-ogg.fuoco .s-tuo{color:#C5CCD7}
.dir-s .s-ogg.prova.on{box-shadow:inset 0 0 0 5px var(--giallo)}
.dir-s .s-salva{width:100%;min-height:104px;margin-top:4px}
.dir-s .s-salva .j-spunta{width:42px;height:42px}
.dir-s .s-salva .s-prezzo{margin-left:12px;background:var(--inch);color:#fff;border-radius:6px;padding:8px 14px 4px}
.dir-s .s-salva.no{background:#DDE2E8;color:#5A6474}
.dir-s .s-salva.no .s-lucch{width:40px;height:40px}
.dir-s .s-salva.fatto{background:#fff;box-shadow:inset 0 0 0 5px var(--inch)}

/* fine partita: il premio sotto l'esito */
.dir-s .s-premio{position:absolute;left:96px;top:506px;width:800px;display:flex;flex-direction:column;gap:10px}
.dir-s .s-guad{display:flex;align-items:center;gap:14px;background:#fff;border-radius:6px;padding:14px 24px;font:700 26px/1.2 var(--t)}
.dir-s .s-guad b{font:700 64px/1 var(--d);padding-top:6px}
.dir-s .s-nuovo{position:relative;background:var(--inch);color:#fff;border-radius:6px;padding:16px 24px 12px 40px;overflow:hidden}
.dir-s .s-nuovo::before{content:"";position:absolute;left:0;top:0;bottom:0;width:16px;background:var(--c)}
.dir-s .s-nuovo .j-et{color:var(--lime)}
.dir-s .s-nuovo b{display:block;font:700 92px/.9 var(--d);padding-top:8px}
.dir-s .s-pross{background:#fff;border-radius:6px;padding:16px 24px;display:grid;grid-template-columns:1fr auto;gap:10px 18px;align-items:center}
.dir-s .s-pross .j-et{grid-column:1 / -1}
.dir-s .s-pross .r{display:flex;align-items:center;gap:14px;font:600 26px/1.2 var(--t);grid-column:1 / -1}
.dir-s .s-pross .r .col{width:16px;height:44px;border-radius:3px}
.dir-s .s-pross .r b{font:700 52px/1 var(--d);text-transform:uppercase;padding-top:6px}
.dir-s .s-pross .barra{display:block;min-width:200px;height:14px;border-radius:7px;background:var(--grigio);overflow:hidden}
.dir-s .s-pross .barra i{display:block;height:14px;background:var(--fuori)}
.dir-s .s-pross .n{font:700 32px/1 var(--d);padding-top:4px}

/* ---------- partita: tabellone come A · Diretta, colori e caratteri di J ---------- */
.dir-s .s-hud{position:absolute;inset:0;font-family:var(--t);color:var(--inch)}
.dir-s .s-hud-sx{position:absolute;left:96px;top:54px;display:flex;flex-direction:column;align-items:flex-start;gap:8px}
.dir-s .s-score{width:500px;background:#fff;border-radius:6px;box-shadow:0 0 0 4px var(--inch);overflow:hidden}
.dir-s .s-score .r{display:grid;grid-template-columns:44px 12px 1fr 72px 96px;height:68px;align-items:stretch}
.dir-s .s-score .r + .r{border-top:3px solid var(--grigio)}
.dir-s .s-score .sv{display:grid;place-items:center}
.dir-s .s-score .sv i{width:18px;height:18px;border-radius:50%;background:var(--lime);box-shadow:0 0 0 4px var(--inch);visibility:hidden}
.dir-s .s-score .r.srv .sv i{visibility:visible}
.dir-s .s-score .c{display:block}
.dir-s .s-score b{display:flex;align-items:center;padding:6px 0 0 16px;font:700 50px/1 var(--d);text-transform:uppercase;white-space:nowrap;overflow:hidden}
.dir-s .s-score .g{display:grid;place-items:center;background:var(--grigio);font:700 54px/1 var(--d);padding-top:6px}
.dir-s .s-score .p{display:grid;place-items:center;background:var(--inch);color:var(--lime);font:700 56px/1 var(--d);padding-top:6px}
.dir-s .s-score-lez .r{grid-template-columns:1fr auto 110px}
.dir-s .s-score-lez .seg{display:flex;gap:6px;align-items:center;padding:0 14px}
.dir-s .s-score-lez .seg i{width:30px;height:30px;border-radius:4px;background:var(--grigio)}
.dir-s .s-score-lez .seg i.f{background:var(--lime);box-shadow:inset 0 0 0 3px var(--inch)}
.dir-s .s-hud-stato{background:var(--blu,#2350A8);color:#fff;border-radius:6px;font:800 26px/1 var(--t);text-transform:uppercase;letter-spacing:.06em;padding:12px 18px 11px}
.dir-s .s-hud-pausa{position:absolute;right:96px;top:54px;height:84px;display:flex;align-items:center;gap:12px;padding:0 30px 0 22px;background:#fff;border-radius:6px;box-shadow:0 0 0 4px var(--inch);font:700 42px/1 var(--d)}
.dir-s .s-hud-pausa span{padding-top:6px}
.dir-s .s-hud-pausa svg{width:36px;height:36px}
.dir-s .s-hud-pausa.fuoco{background:var(--inch);color:#fff;box-shadow:0 0 0 4px var(--inch),0 10px 0 var(--lime)}
.dir-s .s-sugg{position:absolute;right:96px;bottom:54px;display:flex;align-items:stretch;height:76px}
.dir-s .s-sugg .tab{width:76px;display:grid;place-items:center;background:var(--lime);border-radius:6px 0 0 6px}
.dir-s .s-sugg .tab svg{width:34px;height:34px}
.dir-s .s-sugg .txt{display:flex;align-items:center;background:var(--inch);color:#fff;padding:4px 28px 0;border-radius:0 6px 6px 0;font:700 40px/1 var(--d);text-transform:uppercase;letter-spacing:.02em}
/* Potenza ed Energia in basso a sinistra, come in NATPF Simulator */
.dir-s .s-metri{position:absolute;left:96px;bottom:54px;width:600px;display:flex;flex-direction:column;gap:10px}
.dir-s .s-met{display:grid;grid-template-columns:236px 1fr;align-items:center;gap:16px;height:64px;padding:0 20px;background:#fff;border-radius:6px;box-shadow:0 0 0 4px var(--inch)}
.dir-s .s-met .l{display:flex;align-items:center;gap:8px;font:700 36px/1 var(--d);text-transform:uppercase;padding-top:5px;white-space:nowrap}
.dir-s .s-met .l svg{flex:none;width:34px;height:34px;margin-top:-5px}
.dir-s .s-met .bar{position:relative;height:22px;border-radius:11px;background:var(--grigio);overflow:hidden}
.dir-s .s-met .bar i{position:absolute;left:0;top:0;bottom:0;border-radius:inherit;background:var(--verde);transition:width .25s}
.dir-s .s-met-pot{opacity:0;transform:translateY(10px);transition:opacity .2s,transform .2s}
.dir-s .s-met-pot.on{opacity:1;transform:none}
.dir-s .s-met-pot .bar i{background:var(--lime);box-shadow:inset 0 0 0 3px rgba(16,19,26,.18)}
.dir-s .s-met-pot .bar b{position:absolute;top:0;bottom:0;width:5px;margin-left:-2px;background:var(--aura)}
.dir-s .s-met-pot.super{background:var(--aura);color:#fff;box-shadow:0 0 0 4px var(--inch),0 0 0 10px rgba(255,90,31,.35);animation:s-super .35s ease-in-out infinite alternate}
.dir-s .s-met-pot.super .bar{background:rgba(255,255,255,.35)}
.dir-s .s-met-pot.super .bar i{background:#fff}
.dir-s .s-met-pot.super .bar b{display:none}
.dir-s .s-met-en[data-stato="affaticato"] .bar i{background:var(--giallo)}
.dir-s .s-met-en[data-stato="stanco"] .bar i{background:var(--rosso)}
.dir-s .s-met-en[data-stato="stanco"]{animation:s-stanco .9s ease-in-out infinite alternate}
@keyframes s-super{from{transform:scale(1)}to{transform:scale(1.04)}}
@keyframes s-stanco{from{box-shadow:0 0 0 4px var(--inch)}to{box-shadow:0 0 0 4px var(--inch),0 0 0 12px rgba(217,67,74,.45)}}
#tv.ridotto .dir-s .s-met,#tv.ridotto.dir-s .s-met{animation:none}
/* messaggi: sovrimpressione come A (linguetta + fascia), colori di J */
.dir-s .s-msg{position:relative;top:-190px;display:flex;align-items:stretch;height:112px;box-shadow:0 10px 0 rgba(16,19,26,.22);border-radius:6px}
.dir-s .s-msg .tab{width:112px;display:grid;place-items:center;background:var(--lime);color:var(--inch);border-radius:6px 0 0 6px}
.dir-s .s-msg .tab svg{width:56px;height:56px}
.dir-s .s-msg .txt{display:flex;align-items:center;padding:12px 48px 0;background:var(--inch);color:#fff;border-radius:0 6px 6px 0;font:700 88px/1 var(--d);text-transform:uppercase;white-space:nowrap}
.dir-s .s-msg-perfetto .txt{color:var(--lime)}
.dir-s .s-msg-aura{height:132px}
.dir-s .s-msg-aura .tab{width:132px;background:var(--aura);color:#fff}
.dir-s .s-msg-aura .txt{background:var(--aura);font-size:110px;border-left:6px solid var(--inch)}
.dir-s .s-msg-game .txt{font-size:104px}
.dir-s .s-msg-errore .tab{background:var(--rosso);color:#fff}
.dir-s .s-msg-errore .txt{background:#fff;color:var(--inch)}
.dir-s .s-msg-info .tab{background:var(--blu,#2350A8);color:#fff}
#tv.dir-s .msg.su .s-msg{animation:j-msg .22s cubic-bezier(.2,.8,.2,1) both}

/* ---------- pausa: impaginazione di Studio (pannello a destra, PAUSA gigante, voci in colonna), colori di J ---------- */
.dir-s .s-velo{position:absolute;inset:0;background:rgba(16,19,26,.38)}
.dir-s .s-pann-p{position:absolute;left:1040px;top:0;right:0;bottom:0;background:var(--inch);overflow:hidden}
.dir-s .s-pann-p::before{content:"";position:absolute;left:0;top:0;bottom:0;width:20px;background:var(--c)}
.dir-s .s-pn-nome{position:absolute;left:52px;top:26px;font:700 300px/.8 var(--d);color:var(--tab2);padding-top:40px;white-space:nowrap}
.dir-s .s-pila{position:absolute;left:96px;right:96px;top:330px;display:flex;flex-direction:column;gap:16px}
.dir-s .s-p-prim{justify-content:space-between;min-height:132px;padding:0 24px 0 40px;font:700 100px/1 var(--d)}
.dir-s .s-p-prim .ic{display:grid;place-items:center;width:84px;height:84px;background:var(--inch);color:var(--lime);border-radius:6px}
.dir-s .s-p-prim .ic svg{width:40px;height:40px}
.dir-s .s-p-prim.fuoco{box-shadow:0 12px 0 #fff}
.dir-s .s-p-voce{justify-content:flex-start;min-height:100px;background:#fff;font:700 56px/1 var(--d);gap:18px}
.dir-s .s-p-voce svg{width:44px;height:44px;--icona-fondo:#fff}
.dir-s .s-p-voce.fuoco{background:var(--lime);color:var(--inch);box-shadow:0 10px 0 #fff}
.dir-s .s-p-voce.fuoco svg{--icona-fondo:var(--lime)}
.dir-s .s-conf{display:flex;flex-direction:column;gap:10px;color:#fff;margin-bottom:10px}
.dir-s .s-conf b{font:700 92px/.9 var(--d);text-transform:uppercase;padding-top:10px}
.dir-s .s-conf span{font:600 34px/1.2 var(--t);color:#C5CCD7}
#tv.dir-s.entra .s-pann-p{animation:s-pann .34s cubic-bezier(.2,.8,.2,1) both}
@keyframes s-pann{from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0 0 0 0)}}

/* ---------- fine partita: J, rifatta con una lettura sola (esito, risultato, tre numeri, premio, pulsanti) ---------- */
.dir-s .s-fine-pann{left:96px;top:54px;width:880px;padding:30px 44px 30px}
.dir-s .s-fine-pann h1{margin:8px 0 16px;font:700 112px/.84 var(--d);text-transform:uppercase;padding-top:14px}
.dir-s .s-ris{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:20px;height:104px;padding:0 26px;background:var(--inch);border-radius:6px;color:#fff}
.dir-s .s-ris .n{position:relative;padding:6px 0 0 26px;font:700 60px/1 var(--d);text-transform:uppercase;color:#AEB8C8;white-space:nowrap}
.dir-s .s-ris .n::before{content:"";position:absolute;left:0;top:4px;bottom:4px;width:12px;border-radius:3px;background:var(--c)}
.dir-s .s-ris .n.dx{text-align:right;padding:6px 26px 0 0}
.dir-s .s-ris .n.dx::before{left:auto;right:0}
.dir-s .s-ris .n.v{color:#fff}
.dir-s .s-ris .g{font:700 92px/1 var(--d);color:var(--lime);padding-top:12px;white-space:nowrap}
.dir-s .s-ris .g i{font-style:normal;color:#5A6474;margin:0 16px}
.dir-s .s-frs{display:flex;flex-direction:column;margin-top:10px}
.dir-s .s-fr{display:grid;grid-template-columns:64px 1fr auto;grid-template-rows:auto 14px;column-gap:18px;row-gap:8px;align-items:center;padding:12px 0;border-bottom:3px solid var(--grigio)}
.dir-s .s-fr:last-child{border-bottom:0;padding-bottom:0}
.dir-s .s-fr.senza{grid-template-rows:auto}
.dir-s .s-fr .ic{grid-row:1 / 3;display:grid;place-items:center;width:64px;height:64px;border-radius:6px;background:var(--grigio);color:var(--inch)}
.dir-s .s-fr .ic svg{width:38px;height:38px}
.dir-s .s-fr .et{display:flex;flex-direction:column;gap:4px;font:700 34px/1.1 var(--t)}
.dir-s .s-fr .et small{font:600 22px/1.2 var(--t);color:var(--muto)}
.dir-s .s-fr b{font:700 66px/.8 var(--d);padding-top:10px;white-space:nowrap;text-align:right}
.dir-s .s-fr b small{font-size:32px;margin-left:8px;color:var(--muto)}
.dir-s .s-fr .bar{grid-column:2 / 4;height:14px;border-radius:7px;background:var(--grigio);overflow:hidden}
.dir-s .s-fr .bar i{display:block;height:100%;border-radius:inherit;background:var(--inch)}
.dir-s .s-fr:nth-child(3) .ic{background:var(--aura);color:#fff}
.dir-s .s-fr:nth-child(3) .bar i{background:var(--aura)}
.dir-s .s-fr:nth-child(2) .bar i{background:var(--fuori)}
/* striscia: una frase sul premio a sinistra, pulsanti a destra */
.dir-s .s-premio2{position:absolute;left:96px;bottom:54px;width:800px;display:flex;flex-direction:column;gap:14px}
.dir-s .s-pal{display:flex;align-items:center;gap:16px}
.dir-s .s-pal .s-pallina{width:44px;height:44px;box-shadow:inset 0 0 0 6px var(--inch)}
.dir-s .s-pal b{font:700 84px/.8 var(--d);padding-top:10px}
.dir-s .s-pal span{font:800 28px/1 var(--t);text-transform:uppercase;letter-spacing:.08em;color:var(--muto)}
.dir-s .s-tr{position:relative;display:flex;flex-direction:column;gap:12px;background:var(--grigio);border-radius:6px;padding:18px 24px 20px 40px;overflow:hidden}
.dir-s .s-tr::before{content:"";position:absolute;left:0;top:0;bottom:0;width:14px;background:var(--c)}
.dir-s .s-tr .tx{font:600 32px/1.2 var(--t)}
.dir-s .s-tr .tx b{font:700 40px/1 var(--d)}
.dir-s .s-tr .bar{height:12px;border-radius:6px;background:#fff;overflow:hidden}
.dir-s .s-tr .bar i{display:block;height:100%;background:var(--fuori)}
.dir-s .s-tr.nuovo{background:var(--inch);color:#fff}
.dir-s .s-tr.nuovo .tx b{color:var(--lime)}
.dir-s .s-str-fine2 .s-f-prim{width:360px;height:232px}
.dir-s .s-str-fine2 .s-f-prim .txt{font-size:84px}
.dir-s .s-str-fine2 .s-f-sec{width:210px;height:200px}
.dir-s .s-str-fine2 .s-f-sec.largo{width:290px}
.dir-s .s-str-fine2 .s-f-sec .txt{font-size:48px}
`;
