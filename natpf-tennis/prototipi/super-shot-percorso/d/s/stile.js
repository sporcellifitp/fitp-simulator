// Versione unica · stile delle parti nuove, con i colori, i caratteri e le forme di J (pannelli bianchi, fuoco nero con
// la riga lime sotto). Misure in px della TV 1920 × 1080; area sicura 96/54.
export const css = `
/* contenitori delle varianti di A e I: prendono colori e regole della loro direzione, non il fondo pieno */
#tv .s-var{position:absolute;inset:0;background:none!important}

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
.dir-s .s-pross .barra{height:14px;border-radius:7px;background:var(--grigio);overflow:hidden}
.dir-s .s-pross .barra i{display:block;height:100%;background:var(--fuori)}
.dir-s .s-pross .n{font:700 32px/1 var(--d);padding-top:4px}
/* variante I della fine: pannello del colore del vincitore a destra, premio in alto a sinistra */
#tv .s-var .s-pann-fine{left:1040px}
#tv .s-var .i-fine .i-logo{display:none}
.dir-s .s-premio-i .s-premio{top:54px;width:700px}
`;
