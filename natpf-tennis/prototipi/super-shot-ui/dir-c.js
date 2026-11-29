// Direzione C · Giocattolo: ogni cosa sullo schermo è un oggetto che si può schiacciare: pesa, rimbalza e fa clic.
// Pochi oggetti grandi su un tavolo chiaro, spessore visibile e ombra a contatto, niente che compaia in dissolvenza (cade,
// rotola o salta dentro), materiali del tennis (feltro, plastica del tubo, corde). Riferimento MagpUI: «Radial app
// launcher» (le icone arrivano una dopo l'altra con un piccolo rimbalzo): qui gli oggetti del menu cadono sul tavolo uno
// dopo l'altro e si assestano con una molla.

const css = /* css */`
.dir-c { --crema: #FFF4E0; --crema2: #F3E3C6; --crema3: #E6D3B0; --bianco: #FFFFFF; --bianco-d: #E2D0AE; --blu: #2F5BEA; --blu-d: #1D3DB0;
  --giallo: #E9F23B; --giallo-d: #A9B20E; --corallo: #FF6A4D; --corallo-d: #C9452C; --verde: #2DBE73; --verde-d: #1C8E53; --ink: #1C2340;
  --ink2: #4A5274; --disp: 'Fredoka', 'Nunito', system-ui, sans-serif; --testo: 'Nunito', system-ui, sans-serif; --molla: cubic-bezier(.34, 1.56, .64, 1); }
.tv.dir-c { font-family: var(--testo); color: var(--ink); background: var(--crema); }
.dir-c .view > section { position: absolute; inset: 0; }
.dir-c .view::before { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(90deg, var(--crema) 0%, rgba(255,244,224,.96) 32%, rgba(255,244,224,.7) 44%, rgba(255,244,224,0) 58%); }
.dir-c .view[data-schermata="intro"]::before { background: linear-gradient(180deg, var(--crema) 0%, rgba(255,244,224,.92) 34%, rgba(255,244,224,0) 54%); }
.dir-c .view[data-schermata="partita"]::before { background: none; }
.dir-c .view[data-schermata="fine"]::before { background: linear-gradient(90deg, var(--crema) 0%, rgba(255,244,224,.95) 34%, rgba(255,244,224,0) 48%, rgba(255,244,224,0) 68%, rgba(255,244,224,.95) 78%); }

/* tipografia */
.dir-c .kick { display: block; font: 800 28px/1 var(--testo); letter-spacing: .14em; text-transform: uppercase; color: var(--blu); }
.dir-c .tit { margin: 10px 0 0; font: 700 150px/.9 var(--disp); color: var(--ink); letter-spacing: -.01em; text-shadow: 0 6px 0 var(--crema3); }
.dir-c .tit em { font-style: normal; color: var(--blu); text-shadow: 0 6px 0 var(--blu-d); }
.dir-c .frase { font: 700 36px/1.3 var(--testo); color: var(--ink2); margin: 0; max-width: 760px; }
.dir-c .etic { display: block; font: 800 28px/1 var(--testo); letter-spacing: .12em; text-transform: uppercase; color: var(--ink2); margin-bottom: 18px; }
.dir-c .c-svg { display: block; }

/* oggetti di plastica (pulsanti): spessore sotto, ombra a contatto, si alzano a fuoco e si abbassano premuti */
.dir-c .cb { --c: var(--bianco); --d: var(--bianco-d); --fg: var(--ink); position: relative; display: inline-flex; align-items: center; gap: 18px;
  height: 100px; padding: 0 38px; border-radius: 50px; background: var(--c); color: var(--fg); font: 700 46px/1 var(--disp); white-space: nowrap;
  box-shadow: 0 12px 0 var(--d), 0 22px 24px rgba(28,35,64,.16); transition: translate .2s var(--molla), box-shadow .2s, scale .2s var(--molla); }
.dir-c .cb .ico { width: 40px; height: 40px; stroke-width: 2.8; }
.dir-c .cb.giallo { --c: var(--giallo); --d: var(--giallo-d); }
.dir-c .cb.blu { --c: var(--blu); --d: var(--blu-d); --fg: #fff; }
.dir-c .cb.corallo { --c: var(--corallo); --d: var(--corallo-d); --fg: #fff; }
.dir-c .cb.sel { --c: var(--giallo); --d: var(--giallo-d); }
.dir-c .cb.grande { height: 150px; padding: 0 56px; border-radius: 75px; font-size: 92px; gap: 26px; }
.dir-c .cb.grande .ico { width: 70px; height: 70px; fill: currentColor; }
.dir-c .cb.is-hot, .dir-c .c-ogg.is-hot, .dir-c .c-tondo.is-hot { translate: 0 -8px; outline: 6px solid var(--ink); outline-offset: 6px;
  box-shadow: 0 20px 0 var(--d), 0 34px 34px rgba(28,35,64,.22); }
.dir-c .cb.is-press, .dir-c .c-ogg.is-press, .dir-c .c-tondo.is-press { translate: 0 10px; box-shadow: 0 2px 0 var(--d), 0 6px 8px rgba(28,35,64,.18); }
.dir-c .cb[aria-disabled="true"] { --c: var(--crema2); --d: var(--crema3); --fg: rgba(28,35,64,.45); box-shadow: 0 8px 0 var(--d); }
.dir-c .cb[aria-disabled="true"] .ico { fill: none; }
.dir-c .chips { display: flex; flex-wrap: wrap; gap: 26px 18px; }

/* entrata: gli oggetti cadono sul tavolo uno dopo l'altro */
.dir-c .view.entering .c-in { animation: c-cade .56s var(--molla) both; animation-delay: calc(var(--i, 0) * 70ms); }
@keyframes c-cade { 0% { opacity: 0; translate: 0 -110px; } 14% { opacity: 1; } 70% { translate: 0 10px; scale: 1.03 .97; } 100% { opacity: 1; translate: 0 0; scale: 1; } }
.dir-c.ridotto .view.entering .c-in { animation: none; }
.dir-c.ridotto .cb, .dir-c.ridotto .c-ogg, .dir-c.ridotto .c-palla { transition: none; }

/* logo */
.dir-c .c-logo-s { position: absolute; top: 56px; left: 96px; display: flex; align-items: center; font: 700 58px/1 var(--disp); color: var(--blu);
  text-shadow: 0 4px 0 var(--blu-d), 0 10px 12px rgba(28,35,64,.18); }
.dir-c .c-logo-s .c-svg { width: 44px; height: 44px; margin: 0 2px; filter: drop-shadow(0 4px 0 var(--giallo-d)); }
.dir-c .c-logo-s b { font-weight: 700; color: var(--corallo); text-shadow: 0 4px 0 var(--corallo-d), 0 10px 12px rgba(28,35,64,.18); margin-left: 16px; display: flex; align-items: center; }

/* stato del telefono */
.dir-c .c-stato { display: inline-flex; align-items: center; gap: 12px; height: 76px; padding: 0 28px 0 18px; border-radius: 38px; background: var(--verde); color: #fff;
  font: 800 28px/1 var(--testo); letter-spacing: .02em; box-shadow: 0 10px 0 var(--verde-d), 0 18px 20px rgba(28,35,64,.16); }
.dir-c .c-stato .ico { width: 36px; height: 36px; stroke-width: 2.6; }

/* puntatore: una pallina da tennis vera */
.dir-c .cursore.p1 i { position: absolute; left: -31px; top: -31px; width: 62px; height: 62px; border-radius: 50%; overflow: hidden;
  background: radial-gradient(circle at 34% 30%, #F9FCA6 0 10%, #E9F23B 46%, #BCC519 100%);
  box-shadow: 0 0 0 3px var(--ink), 0 12px 14px rgba(28,35,64,.35); transition: transform .24s var(--molla), opacity .4s; }
.dir-c .cursore.p1 i::before, .dir-c .cursore.p1 i::after { content: ""; position: absolute; top: -12%; width: 100%; height: 124%; border: 4px solid #fff; border-radius: 50%; }
.dir-c .cursore.p1 i::before { left: -74%; }
.dir-c .cursore.p1 i::after { right: -74%; }
.dir-c .cursore.su-bersaglio i { transform: scale(.74); }
.dir-c .cursore.premuto i { transform: translateY(10px) scale(1.25, .62); transition-duration: .08s; }
.dir-c .cursore.dormi i { opacity: 0; }
.dir-c .cursore.eccoti i { animation: c-eccoti 1.1s linear; }
@keyframes c-eccoti { 0% { transform: translateY(-420px); } 30% { transform: translateY(0) scale(1.25, .7); } 42% { transform: translateY(-120px) scale(.92, 1.08); }
  56% { transform: translateY(0) scale(1.15, .82); } 66% { transform: translateY(-36px); } 76% { transform: translateY(0) scale(1.06, .94); } 100% { transform: none; } }
.dir-c .cursore.p2 i { position: absolute; left: -24px; top: -24px; width: 48px; height: 48px; border-radius: 12px; background: var(--corallo); transform: rotate(45deg);
  box-shadow: 0 0 0 3px var(--ink), 0 10px 12px rgba(28,35,64,.3); }
.dir-c .cursore.p2 span { position: absolute; left: 34px; top: -54px; font: 700 36px var(--disp); color: var(--corallo-d); }

/* avviso */
.dir-c .toast { left: 50%; top: 56px; translate: -50% -160px; background: var(--bianco); color: var(--ink); font: 700 40px/1 var(--disp); padding: 20px 38px;
  border-radius: 44px; white-space: nowrap; box-shadow: 0 10px 0 var(--bianco-d), 0 22px 26px rgba(28,35,64,.2); transition: translate .5s var(--molla), opacity .15s; }
.dir-c .toast.vista { translate: -50% 0; }

/* avvio */
.dir-c .c-intro .c-marchio { position: absolute; left: 0; right: 0; top: 120px; display: flex; flex-direction: column; align-items: center; gap: 28px; }
.dir-c .c-parola { display: flex; align-items: flex-end; font: 700 230px/.9 var(--disp); letter-spacing: -.01em; }
.dir-c .c-parola span { display: inline-block; }
.dir-c .c-parola.blu span { color: var(--blu); text-shadow: 0 5px 0 var(--blu-d), 0 10px 0 var(--blu-d), 0 15px 0 var(--blu-d), 0 34px 30px rgba(28,35,64,.22); }
.dir-c .c-parola.cor span { color: var(--corallo); text-shadow: 0 5px 0 var(--corallo-d), 0 10px 0 var(--corallo-d), 0 15px 0 var(--corallo-d), 0 34px 30px rgba(28,35,64,.22); }
.dir-c .c-parola .c-svg { width: 168px; height: 168px; margin: 0 4px 18px; filter: drop-shadow(0 15px 0 var(--giallo-d)) drop-shadow(0 30px 24px rgba(28,35,64,.2)); }
.dir-c .c-righe { display: flex; gap: 46px; align-items: flex-end; }
.dir-c .c-pillola { display: inline-block; background: var(--bianco); color: var(--ink); font: 800 36px/1 var(--testo); padding: 20px 34px; border-radius: 40px;
  box-shadow: 0 10px 0 var(--bianco-d), 0 20px 22px rgba(28,35,64,.14); }
.dir-c .c-intro .tocca { position: absolute; left: 0; right: 0; bottom: 64px; text-align: center; font: 800 30px var(--testo); letter-spacing: .14em; text-transform: uppercase; color: var(--ink2); }
.dir-c .c-intro .tocca .c-svg { display: inline-block; width: 34px; height: 34px; vertical-align: -6px; margin-right: 12px; animation: c-saltella 1.1s ease-in-out infinite; }
@keyframes c-saltella { 0%, 100% { translate: 0 0; } 45% { translate: 0 -14px; } 60% { translate: 0 0; scale: 1.15 .85; } }
.dir-c.ridotto .c-intro .tocca .c-svg { animation: none; }

/* collega il telefono */
.dir-c .c-collega .c-col { position: absolute; left: 96px; top: 140px; width: 740px; display: flex; flex-direction: column; gap: 30px; }
.dir-c .c-passi { list-style: none; margin: 10px 0 0; padding: 0; display: flex; flex-direction: column; gap: 22px; }
.dir-c .c-passi li { display: flex; align-items: center; gap: 24px; font: 800 40px/1.1 var(--testo); color: var(--ink2); }
.dir-c .c-passi li b { flex: none; width: 84px; height: 84px; border-radius: 50%; display: grid; place-items: center; font: 700 46px/1 var(--disp);
  background: var(--crema2); color: var(--ink2); box-shadow: 0 8px 0 var(--crema3); }
.dir-c .c-passi li.ora { color: var(--ink); }
.dir-c .c-passi li.ora b { background: var(--giallo); color: var(--ink); box-shadow: 0 8px 0 var(--giallo-d), 0 0 0 5px var(--ink); }
.dir-c .c-passi li.fatto { color: var(--verde-d); }
.dir-c .c-passi li.fatto b { background: var(--verde); color: #fff; box-shadow: 0 8px 0 var(--verde-d); }
.dir-c .c-passi li.fatto b .ico { width: 44px; height: 44px; stroke-width: 3.2; }
.dir-c .c-link { align-self: flex-start; font: 800 30px/1 var(--testo); color: var(--ink2); padding: 22px 30px; border-radius: 40px; background: var(--crema2); box-shadow: 0 8px 0 var(--crema3); }
.dir-c .c-link.is-hot { outline: 6px solid var(--ink); outline-offset: 5px; color: var(--ink); }
.dir-c .c-qr { position: absolute; left: 850px; top: 220px; display: flex; flex-direction: column; align-items: center; gap: 34px; }
.dir-c .c-qr-card { padding: 28px; border-radius: 44px; background: var(--bianco); rotate: -2deg; box-shadow: 0 0 0 10px var(--blu), 0 22px 0 var(--blu-d), 0 44px 40px rgba(28,35,64,.22); }
.dir-c .c-qr-card .qr { border-radius: 10px; }
.dir-c .c-eccoti { position: absolute; left: 860px; top: 330px; font: 700 210px/1 var(--disp); color: var(--giallo); rotate: -4deg;
  -webkit-text-stroke: 6px var(--ink); text-shadow: 0 8px 0 var(--ink), 0 16px 0 var(--ink), 0 40px 34px rgba(28,35,64,.25); animation: c-cade .56s var(--molla) both; }

/* menu */
.dir-c .c-palla { position: absolute; left: 110px; top: 236px; width: 420px; height: 420px; border-radius: 50%; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 8px; color: var(--ink); overflow: visible;
  background: radial-gradient(circle at 34% 28%, #F8FC9C 0, var(--giallo) 40%, #C6CF1C 100%);
  box-shadow: 0 0 0 6px var(--ink), 0 22px 0 var(--giallo-d), 0 22px 0 6px var(--ink), 0 52px 50px rgba(28,35,64,.26); transition: translate .22s var(--molla), scale .22s var(--molla), box-shadow .22s; }
.dir-c .c-palla::before { content: ""; position: absolute; inset: 0; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle 310px at -232px 50%, transparent 302px, #fff 303px, #fff 317px, transparent 318px),
    radial-gradient(circle 310px at 652px 50%, transparent 302px, #fff 303px, #fff 317px, transparent 318px); }
.dir-c .c-palla > * { position: relative; }
.dir-c .c-palla .nome { font: 700 112px/1 var(--disp); letter-spacing: -.01em; }
.dir-c .c-palla .sotto { font: 800 30px/1 var(--testo); color: var(--ink); background: rgba(255,255,255,.75); padding: 10px 18px; border-radius: 22px; }
.dir-c .c-palla .ico { width: 56px; height: 56px; fill: var(--ink); stroke-width: 2.4; margin-bottom: 4px; }
.dir-c .c-palla.is-hot { translate: 0 -10px; scale: 1.03; box-shadow: 0 0 0 6px var(--ink), 0 0 0 18px var(--bianco), 0 0 0 24px var(--ink), 0 30px 0 var(--giallo-d), 0 30px 0 6px var(--ink), 0 64px 56px rgba(28,35,64,.26); }
.dir-c .c-palla.is-press { translate: 0 14px; scale: 1.04 .96; box-shadow: 0 0 0 6px var(--ink), 0 6px 0 var(--giallo-d), 0 6px 0 6px var(--ink), 0 14px 16px rgba(28,35,64,.24); }
.dir-c .c-modi { position: absolute; left: 594px; top: 262px; display: flex; flex-direction: column; align-items: flex-start; gap: 34px; }
.dir-c .cb.modo { height: 140px; padding: 0 40px 0 20px; border-radius: 70px; gap: 22px; }
.dir-c .cb.modo .zoccolo { width: 104px; height: 104px; border-radius: 50%; background: var(--crema2); display: grid; place-items: center; }
.dir-c .cb.modo .zoccolo .c-svg { width: 78px; height: 78px; }
.dir-c .cb.modo .testi { display: flex; flex-direction: column; gap: 8px; }
.dir-c .cb.modo .nome { font: 700 54px/1 var(--disp); }
.dir-c .cb.modo .sotto { font: 800 28px/1 var(--testo); color: var(--ink2); }
.dir-c .c-scaffale { position: absolute; left: 110px; top: 742px; display: flex; gap: 28px; }
.dir-c .c-ogg { --d: var(--bianco-d); width: 300px; height: 200px; border-radius: 40px 40px 34px 34px; background: var(--bianco); display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 10px; padding: 0 18px; box-shadow: 0 14px 0 var(--d), 0 26px 26px rgba(28,35,64,.16); transition: translate .2s var(--molla), box-shadow .2s; }
.dir-c .c-ogg .c-svg { width: 104px; height: 104px; flex: none; }
.dir-c .c-ogg .nome { font: 700 42px/1 var(--disp); text-align: center; white-space: nowrap; }
.dir-c .c-sistema { position: absolute; top: 50px; right: 96px; display: flex; align-items: flex-start; gap: 26px; }
.dir-c .c-sistema .c-stato { margin-top: 12px; }
.dir-c .c-tondo { --d: var(--bianco-d); display: flex; flex-direction: column; align-items: center; gap: 10px; transition: translate .2s var(--molla), box-shadow .2s; border-radius: 52px; }
.dir-c .c-tondo .disco { width: 100px; height: 100px; border-radius: 50%; background: var(--bianco); display: grid; place-items: center; box-shadow: 0 10px 0 var(--bianco-d), 0 18px 18px rgba(28,35,64,.16); }
.dir-c .c-tondo .disco .c-svg { width: 66px; height: 66px; }
.dir-c .c-tondo span { font: 800 28px/1 var(--testo); color: var(--ink); }
.dir-c .c-tondo.is-hot, .dir-c .c-tondo.is-press { box-shadow: none; }
.dir-c .c-codice { position: absolute; right: 96px; bottom: 64px; font: 800 30px/1 var(--testo); color: var(--ink); padding: 22px 30px; border-radius: 40px;
  background: var(--bianco); box-shadow: 0 8px 0 var(--bianco-d); }
.dir-c .c-codice.is-hot { outline: 6px solid var(--ink); outline-offset: 5px; }

/* personaggio */
.dir-c .c-pers .c-col { position: absolute; left: 96px; top: 130px; width: 820px; display: flex; flex-direction: column; gap: 22px; align-items: flex-start; }
.dir-c .c-nome { display: flex; align-items: center; gap: 26px; font: 700 168px/.95 var(--disp); color: var(--ink); text-shadow: 0 7px 0 var(--crema3); margin-top: 24px; }
.dir-c .c-nome i { width: 54px; height: 54px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 5px var(--ink), 0 8px 0 5px var(--ink); flex: none; }
.dir-c .c-monete { position: absolute; left: 96px; right: 96px; bottom: 46px; display: flex; gap: 12px; }
.dir-c .c-moneta { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 138px; transition: translate .22s var(--molla); border-radius: 70px; }
.dir-c .c-moneta .disco { width: 138px; height: 138px; border-radius: 50%; background: var(--bianco); padding: 9px; box-shadow: 0 10px 0 var(--bianco-d), 0 18px 18px rgba(28,35,64,.16); }
.dir-c .c-moneta img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; display: block; background: var(--crema2); }
.dir-c .c-moneta > span:last-child { font: 800 28px/1 var(--testo); color: var(--ink2); background: var(--bianco); padding: 6px 12px; border-radius: 14px; box-shadow: 0 4px 0 var(--bianco-d); }
.dir-c .c-moneta.sel .disco { background: var(--giallo); box-shadow: 0 10px 0 var(--giallo-d), 0 18px 18px rgba(28,35,64,.16); }
.dir-c .c-moneta.sel > span:last-child { color: var(--ink); background: var(--giallo); box-shadow: 0 4px 0 var(--giallo-d); }
.dir-c .c-moneta.is-hot { translate: 0 -22px; }
.dir-c .c-moneta.is-hot .disco { outline: 6px solid var(--ink); outline-offset: 5px; }
.dir-c .c-moneta.is-hot > span:last-child { color: var(--ink); }
.dir-c .c-p2 { position: absolute; right: 96px; top: 70px; font: 800 32px var(--testo); color: #fff; background: var(--corallo); padding: 18px 28px; border-radius: 36px; box-shadow: 0 8px 0 var(--corallo-d); }

/* pronti */
.dir-c .c-pronti .c-col { position: absolute; left: 96px; top: 100px; width: 960px; display: flex; flex-direction: column; gap: 26px; align-items: flex-start; }
.dir-c .c-pronti .tit { font-size: 120px; }
.dir-c .c-pronti .chips .cb { font-size: 40px; padding: 0 30px; }
.dir-c .c-via { display: flex; flex-direction: column; align-items: flex-start; gap: 18px; margin-top: 6px; }
.dir-c .motivo { font: 800 32px var(--testo); color: var(--corallo-d); }
.dir-c .c-targa { position: absolute; top: 96px; display: flex; flex-direction: column; gap: 10px; align-items: flex-start; padding: 20px 28px 22px; border-radius: 34px;
  background: var(--bianco); box-shadow: 0 12px 0 var(--bianco-d), 0 22px 24px rgba(28,35,64,.16); }
.dir-c .c-targa .ruolo { font: 800 26px/1 var(--testo); letter-spacing: .08em; text-transform: uppercase; background: var(--giallo); color: var(--ink); padding: 8px 16px; border-radius: 18px; }
.dir-c .c-targa.loro .ruolo { background: var(--corallo); color: #fff; }
.dir-c .c-targa b { font: 700 64px/1 var(--disp); }
.dir-c .c-targa .ok { display: inline-flex; gap: 10px; align-items: center; font: 800 28px var(--testo); color: var(--verde-d); }
.dir-c .c-targa .ok .ico { width: 32px; height: 32px; stroke-width: 3.2; }
.dir-c .c-targa .attesa { color: var(--corallo-d); }
.dir-c .c-targa.me { left: 1010px; }
.dir-c .c-targa.loro { left: 1440px; }
.dir-c .c-invito { display: flex; flex-direction: column; gap: 22px; padding: 28px 32px 30px; border-radius: 40px; background: var(--bianco); box-shadow: 0 12px 0 var(--bianco-d), 0 22px 24px rgba(28,35,64,.14); }
.dir-c .c-invito .etic { margin: 0; }
.dir-c .c-invito .link { font: 700 52px/1 var(--disp); color: var(--blu); }
.dir-c .c-invito .riga { display: flex; gap: 18px; align-items: center; flex-wrap: wrap; }
.dir-c .c-invito .cb { background: var(--crema2); --d: var(--crema3); height: 100px; font-size: 40px; }
.dir-c .c-invito .codice { font: 800 30px var(--testo); color: var(--ink2); }
.dir-c .c-invito .codice b { color: var(--ink); letter-spacing: .08em; }
.dir-c .c-amico { display: flex; align-items: center; gap: 14px; font: 800 32px var(--testo); color: var(--corallo-d); }
.dir-c .c-amico.ok { color: var(--verde-d); }
.dir-c .c-amico i { width: 20px; height: 20px; border-radius: 50%; background: currentColor; animation: c-saltella 1.1s ease-in-out infinite; }
.dir-c .c-amico.ok i { animation: none; }
.dir-c .c-p2box { display: flex; gap: 26px; align-items: center; }
.dir-c .c-p2box .qr { border-radius: 18px; box-shadow: 0 0 0 6px var(--corallo), 0 12px 0 6px var(--corallo-d); }

/* partita */
.dir-c .c-tab { position: absolute; left: 96px; top: 56px; padding: 14px; border-radius: 34px; background: var(--bianco); display: flex; flex-direction: column; gap: 10px;
  box-shadow: 0 12px 0 var(--bianco-d), 0 22px 24px rgba(28,35,64,.18); }
.dir-c .c-tab .r { display: grid; grid-template-columns: 44px 92px 1fr 70px 96px; align-items: center; gap: 14px; height: 80px; padding-left: 10px; }
.dir-c .c-tab .chi-serve { width: 40px; height: 40px; }
.dir-c .c-tab .chi-serve .c-svg { width: 40px; height: 40px; }
.dir-c .c-tab .ruolo { font: 800 26px/1 var(--testo); text-transform: uppercase; letter-spacing: .06em; text-align: center; background: var(--giallo); color: var(--ink); padding: 9px 0; border-radius: 16px; }
.dir-c .c-tab .r.loro .ruolo { background: var(--corallo); color: #fff; }
.dir-c .c-tab b { font: 700 46px/1 var(--disp); white-space: nowrap; padding-right: 16px; }
.dir-c .c-tab .g { width: 64px; height: 64px; border-radius: 50%; display: grid; place-items: center; background: var(--crema2); font: 700 40px/1 var(--disp); font-variant-numeric: tabular-nums; }
.dir-c .c-tab .pt { height: 80px; border-radius: 20px; display: grid; place-items: center; background: var(--blu); color: #fff; font: 700 52px/1 var(--disp);
  font-variant-numeric: tabular-nums; box-shadow: 0 8px 0 var(--blu-d); transform-origin: 50% 0; }
.dir-c .c-tab .pt.gira { animation: c-gira .5s var(--molla); }
@keyframes c-gira { 0% { transform: perspective(300px) rotateX(-100deg); } 100% { transform: perspective(300px) rotateX(0); } }
.dir-c .c-tab .nota { align-self: flex-start; margin-left: 10px; font: 800 28px/1 var(--testo); color: #fff; background: var(--corallo); padding: 10px 18px; border-radius: 18px; }
.dir-c .c-pausa { position: absolute; right: 96px; top: 56px; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.dir-c .c-pausa .disco { width: 100px; height: 100px; border-radius: 50%; background: var(--bianco); display: grid; place-items: center; box-shadow: 0 10px 0 var(--bianco-d), 0 18px 18px rgba(28,35,64,.18); }
.dir-c .c-pausa .ico { width: 48px; height: 48px; stroke-width: 3.4; }
.dir-c .c-pausa span { font: 800 28px/1 var(--testo); background: rgba(255,255,255,.85); padding: 6px 12px; border-radius: 14px; }
.dir-c .c-tubo { position: absolute; right: 96px; bottom: 56px; display: flex; flex-direction: column; align-items: flex-end; gap: 14px; }
.dir-c .c-tubo .etic { margin: 0; color: var(--ink); background: rgba(255,255,255,.85); padding: 8px 14px; border-radius: 14px; }
.dir-c .c-tubo .corpo { display: flex; gap: 12px; align-items: center; height: 104px; padding: 0 22px; border-radius: 52px; background: var(--bianco);
  box-shadow: inset 0 -10px 0 var(--crema2), 0 0 0 5px var(--ink), 0 14px 0 5px var(--ink), 0 26px 24px rgba(28,35,64,.2); }
.dir-c .c-tubo .posto { width: 70px; height: 70px; border-radius: 50%; background: var(--crema2); box-shadow: inset 0 6px 0 var(--crema3); }
.dir-c .c-tubo .posto .c-svg { width: 70px; height: 70px; animation: c-cade .45s var(--molla) both; }
.dir-c .c-tubo .tappo { width: 26px; height: 84px; border-radius: 13px; background: var(--blu); box-shadow: 0 6px 0 var(--blu-d); margin-left: 6px; }
.dir-c .c-tubo.pronto .corpo { box-shadow: inset 0 -10px 0 var(--crema2), 0 0 0 5px var(--ink), 0 14px 0 5px var(--ink), 0 0 0 22px rgba(233,242,59,.55), 0 26px 24px rgba(28,35,64,.2); animation: c-pulsa .7s ease-in-out infinite; }
.dir-c .c-tubo .msg { font: 700 42px/1 var(--disp); color: var(--ink); background: var(--giallo); padding: 14px 24px; border-radius: 26px; box-shadow: 0 8px 0 var(--giallo-d); }
@keyframes c-pulsa { 50% { scale: 1.03; } }
.dir-c.ridotto .c-tubo.pronto .corpo { animation: none; }
.dir-c .c-msg { position: absolute; left: 50%; top: 40%; translate: -50% -50%; font: 700 180px/1 var(--disp); white-space: nowrap; color: var(--giallo);
  -webkit-text-stroke: 6px var(--ink); text-shadow: 0 8px 0 var(--ink), 0 16px 0 var(--ink), 0 44px 36px rgba(28,35,64,.3); animation: c-salta .5s var(--molla) both; }
.dir-c .c-msg.punto-loro, .dir-c .c-msg.game-loro, .dir-c .c-msg.sconfitta { color: var(--corallo); }
.dir-c .c-msg.super { font-size: 230px; color: var(--giallo); rotate: -4deg; }
.dir-c .c-msg.perfetto { top: 30%; font: 800 52px/1 var(--testo); color: var(--ink); -webkit-text-stroke: 0; background: var(--bianco); padding: 22px 34px; border-radius: 40px;
  text-shadow: none; box-shadow: 0 10px 0 var(--bianco-d), 0 22px 24px rgba(28,35,64,.2); }
@keyframes c-salta { 0% { opacity: 0; scale: .3; } 15% { opacity: 1; } 60% { scale: 1.12 .9; } 80% { scale: .96 1.04; } 100% { opacity: 1; scale: 1; } }
.tv.dir-c.aura-on::after { content: ""; position: absolute; inset: 0; z-index: 40; pointer-events: none; box-shadow: inset 0 0 0 14px var(--giallo), inset 0 0 0 20px var(--ink), inset 0 0 160px rgba(233,242,59,.7); animation: c-aura 1.6s ease-out both; }
.tv.dir-c.aura-on .view { animation: c-scuoti .4s linear; }
@keyframes c-aura { 0% { opacity: 0; } 12% { opacity: 1; } 100% { opacity: 0; } }
@keyframes c-scuoti { 20% { translate: 0 -14px; } 40% { translate: 0 8px; } 60% { translate: 0 -5px; } 80% { translate: 0 2px; } }
.tv.dir-c.ridotto.aura-on .view { animation: none; }

/* pausa */
.dir-c .c-pausa-ov { position: absolute; inset: 0; background-color: rgba(255,244,224,.95);
  background-image: radial-gradient(circle, rgba(28,35,64,.08) 3px, transparent 3.5px); background-size: 46px 46px; }
.dir-c .c-pausa-ov .c-col { position: absolute; left: 110px; top: 110px; display: flex; flex-direction: column; gap: 34px; align-items: flex-start; }
.dir-c .c-pausa-ov .tit { font-size: 190px; color: var(--blu); text-shadow: 0 6px 0 var(--blu-d), 0 12px 0 var(--blu-d); margin-bottom: 6px; }
.dir-c .c-pausa-ov .cb.esci { --fg: var(--corallo-d); }
.dir-c .c-mini { position: absolute; right: 96px; top: 64px; font: 700 44px/1 var(--disp); color: var(--ink2); background: var(--bianco); padding: 18px 28px; border-radius: 30px; box-shadow: 0 8px 0 var(--bianco-d); }
.dir-c .c-mini b { color: var(--ink); }

/* fine */
.dir-c .c-fine .c-col { position: absolute; left: 96px; top: 96px; width: 800px; display: flex; flex-direction: column; gap: 22px; align-items: flex-start; }
.dir-c .c-fine .tit { font-size: 140px; }
.dir-c .c-fine.perso .tit em { color: var(--corallo); text-shadow: 0 6px 0 var(--corallo-d); }
.dir-c .c-ris { display: flex; align-items: center; gap: 20px; }
.dir-c .c-ris .g { width: 112px; height: 112px; border-radius: 50%; display: grid; place-items: center; font: 700 72px/1 var(--disp); background: var(--giallo);
  box-shadow: 0 0 0 5px var(--ink), 0 10px 0 5px var(--ink); font-variant-numeric: tabular-nums; }
.dir-c .c-ris .g.loro { background: var(--corallo); color: #fff; }
.dir-c .c-ris i { width: 34px; height: 10px; border-radius: 5px; background: var(--ink); }
.dir-c .c-ris span { font: 800 28px var(--testo); letter-spacing: .1em; text-transform: uppercase; color: var(--ink2); margin-left: 8px; }
.dir-c .c-gettoni { list-style: none; margin: 0; padding: 0; display: flex; gap: 22px; }
.dir-c .c-gettoni li { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.dir-c .c-gettoni .disco { width: 132px; height: 132px; border-radius: 50%; display: grid; place-items: center; background: var(--bianco);
  box-shadow: inset 0 0 0 10px var(--crema2), 0 12px 0 var(--bianco-d), 0 22px 22px rgba(28,35,64,.16); font: 700 54px/1 var(--disp); font-variant-numeric: tabular-nums; }
.dir-c .c-gettoni span { font: 800 28px/1 var(--testo); color: var(--ink2); white-space: nowrap; }
.dir-c .view.entering .c-gettoni li { animation: c-gettone .6s var(--molla) both; animation-delay: calc(500ms + var(--i, 0) * 120ms); }
@keyframes c-gettone { 0% { opacity: 0; translate: 0 -160px; rotate: -30deg; } 12% { opacity: 1; } 70% { translate: 0 8px; rotate: 6deg; } 100% { opacity: 1; translate: 0 0; rotate: 0deg; } }
.dir-c.ridotto .view.entering .c-gettoni li { animation: none; }
.dir-c .c-xp { display: grid; grid-template-columns: auto 380px auto; gap: 18px; align-items: center; font: 800 30px var(--testo); color: var(--ink); }
.dir-c .c-xp .binario { height: 34px; border-radius: 17px; background: var(--crema2); box-shadow: inset 0 6px 0 var(--crema3); position: relative; }
.dir-c .c-xp .binario i { position: absolute; left: 0; top: 0; bottom: 0; width: var(--a); border-radius: 17px; background: var(--blu); box-shadow: inset 0 -6px 0 var(--blu-d); animation: c-xp 1.3s .7s cubic-bezier(.2,.8,.2,1) both; }
.dir-c .c-xp .binario .c-svg { position: absolute; top: -10px; left: calc(var(--a) - 27px); width: 54px; height: 54px; animation: c-rotola 1.3s .7s cubic-bezier(.2,.8,.2,1) both; }
@keyframes c-xp { from { width: var(--da); } to { width: var(--a); } }
@keyframes c-rotola { from { left: calc(var(--da) - 27px); rotate: -200deg; } to { left: calc(var(--a) - 27px); rotate: 0deg; } }
.dir-c .c-xp b { font: 700 40px/1 var(--disp); color: #fff; background: var(--blu); padding: 8px 16px; border-radius: 20px; box-shadow: 0 6px 0 var(--blu-d); }
.dir-c .c-azioni { display: flex; gap: 26px; align-items: center; margin-top: 10px; }
.dir-c .c-azioni .cb.grande { height: 140px; font-size: 80px; }
.dir-c .c-classifica { position: absolute; right: 96px; top: 210px; width: 480px; padding: 84px 22px 22px; border-radius: 40px; background: var(--bianco);
  box-shadow: 0 14px 0 var(--bianco-d), 0 26px 26px rgba(28,35,64,.16); }
.dir-c .c-classifica .coppa { position: absolute; left: 50%; top: -96px; width: 150px; height: 150px; margin-left: -75px; filter: drop-shadow(0 12px 10px rgba(28,35,64,.25)); }
.dir-c .view.entering .c-classifica .coppa { animation: c-coppa .7s .3s var(--molla) both; }
@keyframes c-coppa { 0% { opacity: 0; translate: 0 -320px; } 10% { opacity: 1; } 60% { translate: 0 0; scale: 1.15 .82; } 78% { translate: 0 -30px; scale: .95 1.05; } 100% { opacity: 1; translate: 0 0; scale: 1; } }
.dir-c.ridotto .view.entering .c-classifica .coppa { animation: none; }
.dir-c .c-classifica .etic { text-align: center; margin-bottom: 16px; }
.dir-c .c-classifica ol { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.dir-c .c-classifica li { display: grid; grid-template-columns: 56px 1fr auto; align-items: center; height: 62px; padding: 0 18px; border-radius: 20px; background: var(--crema); font: 800 32px var(--testo); }
.dir-c .c-classifica li .n { font: 700 38px var(--disp); color: var(--ink2); }
.dir-c .c-classifica li .pt { font: 700 34px var(--disp); font-variant-numeric: tabular-nums; }
.dir-c .c-classifica li.tu { background: var(--giallo); box-shadow: 0 6px 0 var(--giallo-d); }
.dir-c .c-classifica li.tu .n { color: var(--ink); }
.dir-c .c-classifica .gap { height: 10px; background: none; }

/* altre voci */
.dir-c .c-altro .c-col { position: absolute; left: 96px; top: 150px; width: 820px; display: flex; flex-direction: column; gap: 30px; align-items: flex-start; }
.dir-c .c-altro .scatola { width: 210px; height: 210px; }

/* schermata prima della partita: le due monete rotolano dentro, la pallina «VS» cade in mezzo */
.dir-c .c-vs-schermo { position: absolute; inset: 0; z-index: 45; overflow: hidden; background: var(--crema); }
.dir-c .c-vs-schermo::before { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 300px; margin-top: -150px; background: var(--blu); box-shadow: 0 16px 0 var(--blu-d); }
.dir-c .c-vs-schermo .lato { position: absolute; top: 50%; display: flex; flex-direction: column; align-items: center; gap: 22px; margin-top: -230px; }
.dir-c .c-vs-schermo .sx { left: 290px; animation: c-rotola-sx .62s var(--molla) both; }
.dir-c .c-vs-schermo .dx { right: 290px; animation: c-rotola-dx .62s .08s var(--molla) both; }
.dir-c .c-vs-schermo .disco { width: 340px; height: 340px; border-radius: 50%; padding: 16px; background: var(--giallo); box-shadow: 0 0 0 8px var(--ink), 0 18px 0 8px var(--ink), 0 40px 40px rgba(28,35,64,.3); }
.dir-c .c-vs-schermo .dx .disco { background: var(--corallo); }
.dir-c .c-vs-schermo img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; display: block; background: var(--crema2); }
.dir-c .c-vs-schermo b { font: 700 92px/1 var(--disp); color: var(--ink); background: var(--bianco); padding: 10px 34px; border-radius: 40px; box-shadow: 0 10px 0 var(--bianco-d); }
.dir-c .c-vs-schermo .vs { position: absolute; left: 50%; top: 50%; width: 250px; height: 250px; margin: -125px 0 0 -125px; border-radius: 50%; display: grid; place-items: center;
  font: 700 110px/1 var(--disp); color: var(--ink); background: radial-gradient(circle at 34% 28%, #F8FC9C 0, var(--giallo) 40%, #C6CF1C 100%);
  box-shadow: 0 0 0 7px var(--ink), 0 16px 0 7px var(--ink), 0 40px 36px rgba(28,35,64,.3); animation: c-vs .7s .42s linear both; }
@keyframes c-rotola-sx { from { translate: -900px 0; rotate: -360deg; } to { translate: 0 0; rotate: 0deg; } }
@keyframes c-rotola-dx { from { translate: 900px 0; rotate: 360deg; } to { translate: 0 0; rotate: 0deg; } }
@keyframes c-vs { 0% { translate: 0 -700px; opacity: 0; } 8% { opacity: 1; } 40% { translate: 0 0; scale: 1.25 .7; } 55% { translate: 0 -110px; scale: .92 1.08; } 72% { translate: 0 0; scale: 1.1 .9; } 86% { translate: 0 -24px; scale: 1; } 100% { translate: 0 0; opacity: 1; } }
.dir-c .c-vs-schermo.via { opacity: 0; transition: opacity .25s; }

/* ---------- telefono ---------- */
#phone.dir-c { background: var(--crema); color: var(--ink); font-family: var(--testo); }
.dir-c .t { position: absolute; inset: 0; display: flex; flex-direction: column; padding: 48px 18px 22px; gap: 14px; }
.dir-c .t-top { display: flex; align-items: center; justify-content: space-between; }
.dir-c .t-logo { display: flex; align-items: center; gap: 2px; font: 700 21px/1 var(--disp); color: var(--blu); text-shadow: 0 2px 0 var(--blu-d); }
.dir-c .t-logo b { color: var(--corallo); text-shadow: 0 2px 0 var(--corallo-d); margin-left: 5px; font-weight: 700; }
.dir-c .t-chip { font: 800 12px/1 var(--testo); color: #fff; background: var(--verde); padding: 7px 11px; border-radius: 14px; box-shadow: 0 3px 0 var(--verde-d); }
.dir-c .t-tit { font: 700 40px/.95 var(--disp); margin: 4px 0 0; color: var(--ink); }
.dir-c .t-tit em { font-style: normal; color: var(--blu); }
.dir-c .t-frase { font: 700 15px/1.35 var(--testo); color: var(--ink2); margin: 0; }
.dir-c .t-mirino { flex: 1; position: relative; border-radius: 28px; background: var(--ink); overflow: hidden; }
.dir-c .t-mirino::before { content: ""; position: absolute; inset: 22%; border-radius: 24px; border: 5px dashed var(--giallo); }
.dir-c .t-mirino::after { content: ""; position: absolute; left: 50%; top: 50%; width: 44px; height: 44px; margin: -22px; border-radius: 50%; background: var(--giallo); box-shadow: 0 0 0 3px #fff; animation: c-saltella 1.1s ease-in-out infinite; }
.dir-c .t-btn { height: 62px; border-radius: 31px; display: flex; align-items: center; justify-content: center; gap: 10px; background: var(--giallo); color: var(--ink);
  font: 700 23px/1 var(--disp); box-shadow: 0 7px 0 var(--giallo-d), 0 12px 12px rgba(28,35,64,.16); }
.dir-c .t-btn:active { translate: 0 5px; box-shadow: 0 2px 0 var(--giallo-d); }
.dir-c .t-btn.sec { background: var(--bianco); box-shadow: 0 6px 0 var(--bianco-d), 0 10px 10px rgba(28,35,64,.12); height: 56px; font-size: 20px; }
.dir-c .t-btn.sec:active { box-shadow: 0 2px 0 var(--bianco-d); }
.dir-c .t-btn .ico { width: 22px; height: 22px; stroke-width: 2.8; }
.dir-c .t-attiva { flex: 1; display: grid; place-items: center; }
.dir-c .t-attiva button { width: 196px; height: 196px; border-radius: 50%; display: grid; place-items: center; font: 700 40px/1 var(--disp); color: var(--ink);
  background: radial-gradient(circle at 34% 28%, #F8FC9C 0, var(--giallo) 42%, #C6CF1C 100%); box-shadow: 0 0 0 5px var(--ink), 0 14px 0 var(--giallo-d), 0 14px 0 5px var(--ink), 0 26px 22px rgba(28,35,64,.25); }
.dir-c .t-attiva button:active { translate: 0 10px; box-shadow: 0 0 0 5px var(--ink), 0 4px 0 var(--giallo-d), 0 4px 0 5px var(--ink); }
.dir-c .t-pad { flex: 1; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; text-align: center;
  border-radius: 34px; background: var(--blu); color: #fff; box-shadow: 0 12px 0 var(--blu-d), 0 22px 18px rgba(28,35,64,.2); touch-action: none; cursor: pointer;
  transition: translate .12s, box-shadow .12s; margin-bottom: 12px; }
.dir-c .t-pad.premuto { translate: 0 9px; box-shadow: 0 3px 0 var(--blu-d), 0 6px 8px rgba(28,35,64,.2); }
.dir-c .t-pad .c-svg { width: 76px; height: 76px; }
.dir-c .t-pad b { font: 700 27px/1.05 var(--disp); max-width: 190px; }
.dir-c .t-pad small { font: 700 14px/1.35 var(--testo); color: rgba(255,255,255,.85); max-width: 200px; }
.dir-c .t-pad.colpo { background: radial-gradient(circle at 34% 28%, #F8FC9C 0, var(--giallo) 45%, #C6CF1C 100%); color: var(--ink); box-shadow: 0 0 0 4px var(--ink), 0 12px 0 var(--giallo-d), 0 12px 0 4px var(--ink), 0 22px 18px rgba(28,35,64,.22); border-radius: 50%; flex: none; width: 236px; height: 236px; align-self: center; margin: 4px 0 14px; }
.dir-c .t-pad.colpo.premuto { box-shadow: 0 0 0 4px var(--ink), 0 3px 0 var(--giallo-d), 0 3px 0 4px var(--ink); }
.dir-c .t-pad.colpo b { font-size: 34px; }
.dir-c .t-pad.colpo small { color: var(--ink2); max-width: 170px; }
.dir-c .t-pad.colpo .c-svg { width: 64px; height: 64px; }
#phone.dir-c.swing .t-pad.colpo { animation: c-swing .32s var(--molla); }
@keyframes c-swing { 0% { scale: .9 1.06; } 100% { scale: 1; } }
.dir-c .t-riga { display: flex; gap: 10px; }
.dir-c .t-riga > * { flex: 1; }
.dir-c .t-punti { font: 700 22px/1 var(--disp); color: var(--ink2); text-align: center; }
.dir-c .t-punti b { color: var(--ink); }
.dir-c .t-super { display: flex; align-items: center; gap: 6px; justify-content: center; }
.dir-c .t-super span { font: 800 12px var(--testo); letter-spacing: .1em; text-transform: uppercase; color: var(--ink2); margin-right: 6px; }
.dir-c .t-super i { width: 22px; height: 22px; border-radius: 50%; background: var(--crema2); box-shadow: inset 0 3px 0 var(--crema3); }
.dir-c .t-super i.su { background: var(--giallo); box-shadow: 0 0 0 2px var(--ink); }
.dir-c .t-super.pronto span { color: var(--ink); }
`;

// ---------- disegni (contorno d'inchiostro, due o tre colori) ----------
const INK = '#1C2340', GIALLO = '#E9F23B', BLU = '#2F5BEA', CORALLO = '#FF6A4D';
const palla = (cls = '') => `<svg class="c-svg ${cls}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17.5" fill="${GIALLO}" stroke="${INK}" stroke-width="2.6"/><path d="M8.6 7.6c5.6 6 5.6 18.8 0 24.8M31.4 7.6c-5.6 6-5.6 18.8 0 24.8" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/></svg>`;
const pallaG = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${GIALLO}" stroke="${INK}" stroke-width="4"/><path d="M${x - r*0.66} ${y - r*0.7}c${r*0.42} ${r*0.48} ${r*0.42} ${r*0.92} 0 ${r*1.4}M${x + r*0.66} ${y - r*0.7}c${-r*0.42} ${r*0.48} ${-r*0.42} ${r*0.92} 0 ${r*1.4}" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>`;
const duePalle = () => `<svg class="c-svg" viewBox="0 0 100 100" aria-hidden="true">${pallaG(36, 44, 24)}${pallaG(64, 60, 24)}</svg>`;
function racchettaSvg(){
  const cx = 50, cy = 38, rx = 24, ry = 30; let corde = '';
  for (const dx of [-14, -7, 0, 7, 14]){ const h = ry*Math.sqrt(1 - (dx/rx)**2) - 3; corde += `M${cx + dx} ${(cy - h).toFixed(1)}V${(cy + h).toFixed(1)}`; }
  for (const dy of [-18, -9, 0, 9, 18]){ const w = rx*Math.sqrt(1 - (dy/ry)**2) - 3; corde += `M${(cx - w).toFixed(1)} ${cy + dy}H${(cx + w).toFixed(1)}`; }
  return `<svg class="c-svg" viewBox="0 0 100 110" aria-hidden="true"><g transform="rotate(-28 50 55)"><rect x="44" y="70" width="12" height="36" rx="6" fill="${BLU}" stroke="${INK}" stroke-width="4"/><path d="M50 70 L41 65 M50 70 L59 65" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="${corde}" stroke="#8fa6f2" stroke-width="2.2" fill="none"/></g>${pallaG(80, 88, 11)}</svg>`;
}
const bersaglio = () => `<svg class="c-svg" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="48" cy="86" rx="34" ry="8" fill="rgba(28,35,64,.12)"/><circle cx="48" cy="52" r="38" fill="${CORALLO}" stroke="${INK}" stroke-width="4"/><circle cx="48" cy="52" r="25" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="48" cy="52" r="12" fill="${CORALLO}" stroke="${INK}" stroke-width="3.5"/>${pallaG(78, 24, 12)}</svg>`;
const maglia = () => `<svg class="c-svg" viewBox="0 0 100 100" aria-hidden="true"><path d="M34 14 L50 22 L66 14 L88 29 L79 46 L70 42 L70 88 L30 88 L30 42 L21 46 L12 29 Z" fill="${BLU}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M30 60 H70" stroke="#fff" stroke-width="8"/><path d="M41 17 Q50 31 59 17" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></svg>`;
const coppa = (cls = '') => `<svg class="c-svg ${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="M28 12 H72 V32 C72 51 62 61 50 61 C38 61 28 51 28 32 Z" fill="${GIALLO}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M28 20 H15 C15 36 21 43 30 45 M72 20 H85 C85 36 79 43 70 45" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><rect x="43" y="61" width="14" height="14" fill="${GIALLO}" stroke="${INK}" stroke-width="4"/><rect x="28" y="75" width="44" height="14" rx="5" fill="${BLU}" stroke="${INK}" stroke-width="4"/><path d="M39 22 V37" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`;
function rotella(){
  let denti = ''; for (let i = 0; i < 8; i++) denti += `<rect x="42" y="7" width="16" height="22" rx="5" transform="rotate(${i*45} 50 50)" fill="#fff" stroke="${INK}" stroke-width="4"/>`;
  return `<svg class="c-svg" viewBox="0 0 100 100" aria-hidden="true">${denti}<circle cx="50" cy="50" r="28" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="50" cy="50" r="11" fill="${BLU}" stroke="${INK}" stroke-width="4"/></svg>`;
}
const aereo = () => `<svg class="c-svg" viewBox="0 0 100 100" aria-hidden="true"><path d="M10 50 L90 16 L67 86 L48 62 Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M48 62 L90 16 L39 55 Z" fill="#c9d5fb" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M48 62 L45 80 L56 71" fill="#c9d5fb" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M14 74 q8 -6 16 0 t16 0" fill="none" stroke="${CORALLO}" stroke-width="4" stroke-linecap="round"/></svg>`;
const scatola = () => `<svg class="c-svg scatola" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="90" rx="38" ry="6" fill="rgba(28,35,64,.12)"/><path d="M14 34 L50 20 L86 34 L86 78 L50 92 L14 78 Z" fill="#F3E3C6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M14 34 L50 48 L86 34 M50 48 V92" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M32 27 L68 41 V54" fill="none" stroke="${BLU}" stroke-width="8" stroke-linejoin="round"/>${pallaG(70, 18, 11)}</svg>`;

const PASSI = ['Inquadra il QR', 'Tocca «Attiva»', 'Punta la TV e tocca'];
const passiCollega = s => { const ora = { scan: 0, attiva: 1, punta: 2, pronto: 3 }[s.tel] ?? 0; return PASSI.map((t, i) => ({ t, stato: i < ora ? 'fatto' : i === ora ? 'ora' : 'dopo' })); };
const logo = () => `<div class="c-logo-s">Super<b>Sh${palla()}t</b></div>`;
const stato = v => `<div class="c-stato">${v.icona('telefono')}<span>Telefono pronto</span></div>`;
const DISEGNO = { split: duePalle, friend: aereo, allenamento: racchettaSvg, minigiochi: bersaglio, spogliatoio: maglia, classifiche: () => coppa(), opzioni: rotella };
const nomeLoro = v => (v.s.modo === 'friend' ? (v.s.amico === 'attesa' ? 'In arrivo' : 'Giuli_10') : v.cpu.nome);
let ultimiPunti = null;   // per far girare solo la paletta che è cambiata

const views = {
  intro: v => `<section class="c-intro">
    <div class="c-marchio">
      <div class="c-righe">
        <div class="c-parola blu">${'Super'.split('').map((l, i) => `<span class="c-in" style="--i:${i}">${l}</span>`).join('')}</div>
        <div class="c-parola cor"><span class="c-in" style="--i:5">S</span><span class="c-in" style="--i:6">h</span><span class="c-in" style="--i:7">${palla()}</span><span class="c-in" style="--i:8">t</span></div>
      </div>
      <span class="c-pillola c-in" style="--i:10">Il tennis si gioca col telefono</span>
    </div>
    <span class="tocca">${palla()}Tocca per iniziare</span>
  </section>`,

  collega: v => {
    const pronto = v.s.tel === 'pronto';
    return `<section class="c-collega">
      <div class="c-col">
        <span class="kick c-in" style="--i:0">Il telefono è il telecomando</span>
        <h1 class="tit c-in" style="--i:1">Prendi<br><em>il telefono</em></h1>
        <ol class="c-passi">${passiCollega(v.s).map((p, i) => `<li class="${p.stato} c-in" style="--i:${i + 2}"><b>${p.stato === 'fatto' ? v.icona('check') : i + 1}</b>${v.esc(p.t)}</li>`).join('')}</ol>
        ${pronto ? '' : '<button class="c-link c-in" style="--i:5" data-t="senza" data-act="senza-telefono">Senza telefono? Usa mouse e tastiera</button>'}
      </div>
      ${pronto ? '<div class="c-eccoti">Eccoti!</div>' : `<div class="c-qr"><div class="c-qr-card c-in" style="--i:2">${v.qr(380, INK, '#ffffff')}</div><span class="c-pillola c-in" style="--i:4">oppure apri supershot.gg</span></div>`}
    </section>`;
  },

  menu: v => `<section class="c-menu">
    ${logo()}
    <div class="c-sistema">${stato(v)}${v.menu.sistema.map((m, i) => `<button class="c-tondo c-in" style="--i:${i + 6}" data-t="${m.id}" data-act="${m.act}"><span class="disco">${DISEGNO[m.id]()}</span><span>${v.esc(m.nome)}</span></button>`).join('')}</div>
    <button class="c-palla c-in" style="--i:0" data-t="gioca" data-act="${v.menu.gioca.act}" data-primo>${v.icona('gioca')}<span class="nome">Gioca</span><span class="sotto">${v.esc(v.menu.gioca.sotto)}</span></button>
    <div class="c-modi">${v.menu.modi.map((m, i) => `<button class="cb modo c-in" style="--i:${i + 1}" data-t="${m.id}" data-act="${m.act}"><span class="zoccolo">${DISEGNO[m.id]()}</span><span class="testi"><span class="nome">${v.esc(m.nome)}</span><span class="sotto">${v.esc(m.sotto)}</span></span></button>`).join('')}</div>
    <div class="c-scaffale">${v.menu.altre.map((m, i) => `<button class="c-ogg c-in" style="--i:${i + 3}" data-t="${m.id}" data-act="${m.act}">${DISEGNO[m.id]()}<span class="nome">${v.esc(m.nome)}</span></button>`).join('')}</div>
    <button class="c-codice c-in" style="--i:8" data-t="codice" data-act="modo:friend">Hai un codice? Entra nella sfida</button>
  </section>`,

  personaggio: v => `<section class="c-pers">
    <div class="c-col">
      <span class="kick">${v.s.modo === 'friend' ? 'Sfida un amico' : v.s.modo === 'split' ? 'In due qui · Giocatore 1' : 'Contro il computer'}</span>
      <h1 class="tit c-in" style="--i:0">Chi sei?</h1>
      <div class="c-nome" style="--c:${v.vis.colore}"><i></i>${v.esc(v.vis.nome)}</div>
      <span class="c-pillola">${v.esc(v.vis.motto)}</span>
      <p class="frase">Punta un personaggio per vederlo, tocca per sceglierlo.</p>
    </div>
    <div class="c-monete">${v.P.map((c, i) => `<button class="c-moneta c-in ${c.id === v.s.me ? 'sel' : ''}" style="--i:${Math.min(i, 8)}" data-t="c-${c.id}" data-act="char:${c.id}" data-hover="char:${c.id}" ${c.id === v.s.me ? 'data-primo' : ''}><span class="disco"><img src="media/${c.id}.webp" alt=""></span><span>${v.esc(c.nome)}</span></button>`).join('')}</div>
    ${v.s.modo === 'split' ? '<div class="c-p2">Il Giocatore 2 sceglie col suo telefono</div>' : ''}
  </section>`,

  pronti: v => {
    const s = v.s, amico = s.modo === 'friend';
    const sa = { attesa: ['In attesa del tuo amico…', ''], entrato: ['Giuli_10 è entrata · prepara la racchetta', ''], pronto: ['Giuli_10 è pronta', 'ok'] }[s.amico];
    const sinistra = amico ? `
      <div class="c-invito c-in" style="--i:2">
        <span class="etic">Invita un amico</span>
        <span class="link">${v.esc(v.invito.link)}</span>
        <div class="riga">
          <button class="cb" data-t="copia" data-act="copia">${v.icona('copia')}Copia link</button>
          <button class="cb" data-t="condividi" data-act="condividi">${v.icona('condividi')}Condividi</button>
          <span class="codice">Codice <b>${v.esc(v.invito.codice)}</b></span>
        </div>
        <div class="c-amico ${sa[1]}"><i></i>${v.esc(sa[0])}</div>
      </div>` : s.modo === 'split' ? `
      <div class="c-in" style="--i:2">
        <span class="etic">Giocatore 2</span>
        <div class="c-p2box">${v.qr(160, INK, '#ffffff')}<p class="frase">Inquadra con il secondo telefono.<br><b style="color:var(--verde-d)">Collegato · pronto</b></p></div>
      </div>` : `
      <div class="c-in" style="--i:2">
        <span class="etic">Avversario</span>
        <div class="chips">${v.LIVELLI.map(l => `<button class="cb ${l.id === s.livello ? 'sel' : ''}" data-t="l-${l.id}" data-act="livello:${l.id}">${v.esc(l.nome)}</button>`).join('')}</div>
      </div>`;
    const loroStato = amico ? (s.amico === 'pronto' ? `<span class="ok">${v.icona('check')} Pronta</span>` : `<span class="ok attesa">${s.amico === 'attesa' ? 'Link inviato' : 'Prepara la racchetta'}</span>`)
      : s.modo === 'split' ? `<span class="ok">${v.icona('check')} Pronto</span>` : `<span class="ok" style="color:var(--ink2)">Livello ${v.esc(v.livello.nome)}</span>`;
    return `<section class="c-pronti">
      <div class="c-col">
        <span class="kick">${amico ? 'Sfida un amico' : s.modo === 'split' ? 'In due qui' : 'Contro il computer'}</span>
        <h1 class="tit c-in" style="--i:1">Pronti?</h1>
        ${sinistra}
        <div class="c-in" style="--i:3">
          <span class="etic">Quanto dura</span>
          <div class="chips">${v.DURATE.map(d => `<button class="cb ${d.id === s.durata ? 'sel' : ''}" data-t="d-${d.id}" data-act="durata:${d.id}">${v.esc(d.nome)}</button>`).join('')}</div>
        </div>
        <div class="c-via c-in" style="--i:4">
          <button class="cb giallo grande" data-t="via" data-act="inizia" ${v.pronto ? 'data-primo' : 'aria-disabled="true"'}>${v.icona('gioca')}Si gioca!</button>
          ${v.pronto ? '' : `<span class="motivo">${v.esc(v.motivo)}</span>`}
        </div>
      </div>
      <div class="c-targa me c-in" style="--i:2"><span class="ruolo">Tu</span><b>${v.esc(v.me.nome)}</b><span class="ok">${v.icona('check')} Telefono pronto</span></div>
      <div class="c-targa loro c-in" style="--i:3"><span class="ruolo">${v.esc(v.avversario)}</span><b>${v.esc(nomeLoro(v))}</b>${loroStato}</div>
    </section>`;
  },

  partita: v => {
    const m = v.m || { game: [0, 0], serve: 0, super: 0 };
    const [p0, p1, nota] = v.punteggio;
    const prima = ultimiPunti; ultimiPunti = [p0, p1];
    const gira = i => (prima && prima[i] !== [p0, p1][i] ? 'gira' : '');
    const pronto = !!m.superPronto, pieni = pronto ? 5 : Math.min(5, Math.floor((m.super || 0)*5 + 1e-6));
    return `<section class="c-hud">
      <div class="c-tab" role="group" aria-label="Punteggio">
        <div class="r me"><span class="chi-serve">${m.serve === 0 ? palla() : ''}</span><span class="ruolo">Tu</span><b>${v.esc(v.me.nome)}</b><span class="g">${m.game[0]}</span><span class="pt ${gira(0)}">${p0}</span></div>
        <div class="r loro"><span class="chi-serve">${m.serve === 1 ? palla() : ''}</span><span class="ruolo">${v.s.modo === 'cpu' ? 'Cpu' : 'Avv'}</span><b>${v.esc(v.s.modo === 'friend' ? 'Giuli_10' : v.cpu.nome)}</b><span class="g">${m.game[1]}</span><span class="pt ${gira(1)}">${p1}</span></div>
        ${nota ? `<span class="nota">${nota}</span>` : ''}
      </div>
      <button class="c-pausa" data-t="pausa" data-act="pausa"><span class="disco">${v.icona('pausa')}</span><span>Pausa</span></button>
      <div class="c-tubo ${pronto ? 'pronto' : ''}">
        ${pronto ? '<span class="msg">Pronto! Colpisci forte</span>' : '<span class="etic">Super Shot</span>'}
        <div class="corpo">${Array.from({ length: 5 }, (_, i) => `<span class="posto">${i < pieni ? palla() : ''}</span>`).join('')}<span class="tappo"></span></div>
      </div>
      ${m.messaggio ? `<div class="c-msg ${m.messaggio.tipo}">${v.esc(m.messaggio.testo)}</div>` : ''}
    </section>`;
  },

  pausa: v => {
    const m = v.m || { game: [0, 0] }; const [p0, p1] = v.punteggio;
    return `<section class="c-pausa-ov">
      <div class="c-col">
        <h1 class="tit">Pausa</h1>
        ${v.s.lascia ? `
          <p class="frase">Lasci la partita? Il punteggio si perde.</p>
          <button class="cb corallo" data-t="si" data-act="lascia-si">${v.icona('esci')}Sì, lascia</button>
          <button class="cb giallo grande" data-t="no" data-act="lascia-no" data-primo>${v.icona('gioca')}No, resto</button>` : `
          <button class="cb giallo grande" data-t="riprendi" data-act="riprendi" data-primo>${v.icona('gioca')}Riprendi</button>
          <button class="cb" data-t="schermo" data-act="schermo-intero">${v.icona('schermo')}Schermo intero</button>
          <button class="cb esci" data-t="lascia" data-act="lascia">${v.icona('esci')}Lascia la partita</button>`}
      </div>
      <div class="c-mini">Tu <b>${m.game[0]}–${m.game[1]}</b> · ${p0}–${p1}</div>
    </section>`;
  },

  fine: v => {
    const f = v.fine || { vinto: true, game: [1, 0], colpi: 0, superFatti: 0, kmhMax: 0, xp: { livello: 7, prima: .4, dopo: .8, guadagno: 120 } };
    const top = v.classifica.slice(0, 5), tu = v.classifica.find(r => r.tu);
    const righe = top.some(r => r.tu) ? top : [...top, null, tu];
    return `<section class="c-fine ${f.vinto ? 'vinto' : 'perso'}">
      <div class="c-col">
        <span class="kick">${v.esc(v.durata.nome)} · contro ${v.esc(v.s.modo === 'cpu' ? v.cpu.nome : v.avversario)}</span>
        <h1 class="tit c-in" style="--i:0">${f.vinto ? 'Hai<br><em>vinto!</em>' : 'Persa<br><em>per poco</em>'}</h1>
        <div class="c-ris c-in" style="--i:2"><span class="g">${f.game[0]}</span><i></i><span class="g loro">${f.game[1]}</span><span>game</span></div>
        <ul class="c-gettoni">
          <li style="--i:0"><span class="disco">${f.colpi}</span><span>Colpi</span></li>
          <li style="--i:1"><span class="disco">${f.superFatti}</span><span>Super Shot</span></li>
          <li style="--i:2"><span class="disco">${f.kmhMax}</span><span>km/h max</span></li>
        </ul>
        <div class="c-xp"><span>Livello ${f.xp.livello}</span><div class="binario" style="--da:${Math.round(f.xp.prima*100)}%; --a:${Math.round(f.xp.dopo*100)}%"><i></i>${palla()}</div><b>+${f.xp.guadagno}</b></div>
        <div class="c-azioni">
          <button class="cb giallo grande" data-t="rivincita" data-act="rivincita" data-primo>${v.icona('gioca')}Rivincita</button>
          <button class="cb" data-t="menu" data-act="menu">Menu</button>
        </div>
      </div>
      <div class="c-classifica c-in" style="--i:1">
        ${coppa('coppa')}
        <span class="etic">Classifica di oggi</span>
        <ol>${righe.map(r => r ? `<li class="${r.tu ? 'tu' : ''}"><span class="n">${r.pos}</span><span>${v.esc(r.nome)}</span><span class="pt">${r.punti}</span></li>` : '<li class="gap" aria-hidden="true"></li>').join('')}</ol>
      </div>
    </section>`;
  },

  altro: v => `<section class="c-altro">
    ${logo()}
    <div class="c-col">
      <span class="kick">Prossimamente</span>
      <h1 class="tit c-in" style="--i:0">${v.esc(v.altro.titolo)}</h1>
      <p class="frase c-in" style="--i:1">${v.esc(v.altro.testo)}</p>
      <span class="c-in" style="--i:2">${scatola()}</span>
      <button class="cb giallo c-in" style="--i:3" data-t="indietro" data-act="menu" data-primo>${v.icona('indietro')}Indietro</button>
    </div>
  </section>`,
};

const telTop = chip => `<div class="t-top"><div class="t-logo">Super<b>Shot</b></div>${chip ? `<span class="t-chip">${chip}</span>` : ''}</div>`;
const phone = {
  scan: v => `<div class="t">${telTop()}
    <h2 class="t-tit">Inquadra<br><em>il QR</em></h2>
    <p class="t-frase">Apri la fotocamera e inquadra il codice sulla TV.</p>
    <div class="t-mirino" aria-hidden="true"></div>
    <button class="t-btn" data-pact="tel:scan">Simula: inquadra</button>
  </div>`,
  attiva: v => `<div class="t">${telTop('Collegato')}
    <h2 class="t-tit">Un tocco<br><em>e ci sei</em></h2>
    <p class="t-frase">Il gioco legge solo i movimenti del telefono. Niente fotocamera, niente dati personali.</p>
    <div class="t-attiva"><button data-pact="tel:attiva">Attiva</button></div>
  </div>`,
  punta: v => `<div class="t">${telTop('Sensori attivi')}
    <h2 class="t-tit">Punta<br><em>la TV</em></h2>
    <div class="t-pad" data-pad>${palla()}<b>Tocca qui</b><small>Tieni il telefono verso lo schermo, poi tocca.</small></div>
  </div>`,
  puntatore: v => `<div class="t">${telTop('Telecomando')}
    <div class="t-pad" data-pad>${palla()}<b>Tocca per scegliere</b><small>Punta la TV per muovere la pallina. Tieni premuto per rimetterla al centro.</small></div>
    <div class="t-riga"><button class="t-btn sec" data-pact="indietro">${v.icona('indietro')} Indietro</button></div>
  </div>`,
  racchetta: v => {
    const m = v.m || { super: 0, game: [0, 0] }; const [p0, p1] = v.punteggio;
    const pieni = m.superPronto ? 5 : Math.min(5, Math.floor((m.super || 0)*5 + 1e-6));
    return `<div class="t">${telTop('Racchetta')}
      <div class="t-punti">Tu <b>${m.game[0]}–${m.game[1]}</b> · ${p0}–${p1}</div>
      <div class="t-pad colpo" data-pad data-pact="colpo">${racchettaSvg()}<b>Colpisci</b><small>Col telefono vero colpisci col gesto. Qui tocca.</small></div>
      <div class="t-super ${m.superPronto ? 'pronto' : ''}"><span>${m.superPronto ? 'Super Shot pronto' : 'Super Shot'}</span>${Array.from({ length: 5 }, (_, i) => `<i class="${i < pieni ? 'su' : ''}"></i>`).join('')}</div>
      <button class="t-btn sec" data-pact="pausa">${v.icona('pausa')} Pausa</button>
    </div>`;
  },
};

// prima della partita: le monete dei due personaggi rotolano dentro e la pallina «VS» cade in mezzo
async function transizione({ tv, vista: v, attesa, ridotto }){
  const el = document.createElement('div'); el.className = 'c-vs-schermo';
  const loro = v.s.modo === 'friend' ? { id: v.cpu.id, nome: 'Giuli_10' } : v.cpu;
  el.innerHTML = `<div class="lato sx"><span class="disco"><img src="media/${v.me.id}.webp" alt=""></span><b>${v.esc(v.me.nome)}</b></div>
    <div class="lato dx"><span class="disco"><img src="media/${loro.id}.webp" alt=""></span><b>${v.esc(loro.nome)}</b></div><div class="vs">VS</div>`;
  tv.appendChild(el);
  await attesa(ridotto ? 500 : 1600);
  el.classList.add('via'); await attesa(ridotto ? 0 : 260); el.remove();
}

// ambiente: il campo è una tavola spessa con gli angoli arrotondati su un tavolo crema, con palline e tubo giganti
function ambiente(THREE, { scene }){
  const W = 23.6, L = 40.4, R = 1.3, H = 0.5, BV = 0.16;
  const forma = new THREE.Shape();
  forma.moveTo(-W/2 + R, -L/2); forma.lineTo(W/2 - R, -L/2); forma.quadraticCurveTo(W/2, -L/2, W/2, -L/2 + R);
  forma.lineTo(W/2, L/2 - R); forma.quadraticCurveTo(W/2, L/2, W/2 - R, L/2); forma.lineTo(-W/2 + R, L/2);
  forma.quadraticCurveTo(-W/2, L/2, -W/2, L/2 - R); forma.lineTo(-W/2, -L/2 + R); forma.quadraticCurveTo(-W/2, -L/2, -W/2 + R, -L/2);
  const geo = new THREE.ExtrudeGeometry(forma, { depth: H, bevelEnabled: true, bevelThickness: BV, bevelSize: 0.18, bevelSegments: 4, curveSegments: 10 });
  const tavola = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#1D3DB0', roughness: 0.55 }));
  tavola.rotation.x = -Math.PI/2; tavola.position.y = -(H + BV) - 0.004; scene.add(tavola);
  const base = -(H + 2*BV) - 0.004;
  // tavolo crema e ombra morbida della tavola
  const piano = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: '#F4E4C7' }));
  piano.rotation.x = -Math.PI/2; piano.position.y = base - 0.01; scene.add(piano);
  const ombra = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 384; const g = c.getContext('2d');
    g.filter = 'blur(18px)'; g.fillStyle = 'rgba(28,35,64,0.32)'; g.beginPath(); g.roundRect(40, 40, 176, 304, 26); g.fill();
    const t = new THREE.CanvasTexture(c); return t;
  })();
  const om = new THREE.Mesh(new THREE.PlaneGeometry(W*1.45, L*1.3), new THREE.MeshBasicMaterial({ map: ombra, transparent: true, depthWrite: false }));
  om.rotation.x = -Math.PI/2; om.position.set(0.6, base - 0.005, 0.8); scene.add(om);
  // feltro della pallina con la cucitura
  const feltro = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#E3EC34'; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 2600; i++){ g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.18)' : 'rgba(120,130,0,.12)'; g.fillRect(Math.random()*512, Math.random()*256, 2, 2); }
    g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.lineCap = 'round';
    g.beginPath(); for (let x = 0; x <= 512; x += 4){ const y = 128 + Math.sin(x/512*Math.PI*4)*66; x === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const mPalla = new THREE.MeshStandardMaterial({ map: feltro, roughness: 0.95 });
  const blob = (x, z, r) => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(28,35,64,.35)'); gr.addColorStop(1, 'rgba(28,35,64,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r*2.6, r*2.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI/2; m.position.set(x + r*0.25, base, z + r*0.2); scene.add(m);
  };
  const palle = [];
  for (const [x, z, r, ry] of [[-15.2, -5, 1.7, 0.4], [-13.0, -1.6, 1.05, 1.9], [13.5, -22, 1.4, 2.6], [15.4, -12, 1.2, 0.9]]){
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 24), mPalla); p.position.set(x, base + r, z); p.rotation.set(0.3, ry, 0.2); scene.add(p); blob(x, z, r); palle.push(p);
  }
  // tubo di palline in piedi
  const tubo = new THREE.Group();
  const plastica = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, transparent: true, opacity: 0.55 });
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 4.4, 40, 1, true), plastica); corpo.position.y = 2.2; tubo.add(corpo);
  for (let i = 0; i < 3; i++){ const p = new THREE.Mesh(new THREE.SphereGeometry(1.12, 28, 18), mPalla); p.position.y = 0.4 + 1.18 + i*1.15; p.rotation.y = i; tubo.add(p); }
  const fascia = new THREE.Mesh(new THREE.CylinderGeometry(1.27, 1.27, 1.2, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#2F5BEA', roughness: 0.5, side: THREE.DoubleSide })); fascia.position.y = 1.0; tubo.add(fascia);
  const tappo = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, 0.42, 40), new THREE.MeshStandardMaterial({ color: '#FF6A4D', roughness: 0.45 })); tappo.position.y = 4.6; tubo.add(tappo);
  const fondo = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.3, 40), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 })); fondo.position.y = 0.15; tubo.add(fondo);
  tubo.position.set(14.6, base, -3.5); tubo.rotation.y = 0.3; scene.add(tubo); blob(14.6, -3.5, 1.4);
  const fill = new THREE.DirectionalLight('#ffe9c9', 0.55); fill.position.set(10, 6, 14); scene.add(fill);
  return { update(dt, t){ palle[1].position.y = base + 1.05 + Math.abs(Math.sin(t*1.6))*0.0; } };
}

export default {
  id: 'c', nome: 'Giocattolo', css, views, phone, transizione,
  tempi: { entrata: 1250 },
  scena: {
    cielo: '#FFF4E0', nebbia: { colore: '#FFF4E0', densita: 0.012 }, luci: 'giorno',
    campo: { superficie: '#2F5BEA', fuori: '#2550D8', linee: '#ffffff', rete: '#1C2340', ruvido: 0.75, pali: '#1C2340' },
    racchetta: '#FF6A4D', palla: '#E9F23B', aura: '#E9F23B',
    durataCamera: 650, curva: 'morbida', parallasse: 0.08, ambiente,
    camere: {
      intro: { pos: [0, 2.0, 10.5], look: [0, 1.9, 3.6], fov: 36 },
      collega: { pos: [-2.8, 2.2, 9.6], look: [-2.6, 1.5, 3.6], fov: 36 },
      menu: { pos: [-3.0, 2.6, 9.8], look: [-2.7, 1.3, 3.6], fov: 38 },
      personaggio: { pos: [-1.3, 1.9, 8.4], look: [-1.1, 0.65, 3.6], fov: 34 },
      pronti: { pos: [-2.7, 2.3, 10.0], look: [-2.4, 1.25, 3.6], fov: 36 },
      partita: { pos: [0, 6.0, 20.2], look: [0, 0.2, -1.2], fov: 42 },
      fine: { pos: [0.2, 2.2, 10.0], look: [0.2, 1.2, 3.6], fov: 30 },
      altro: { pos: [-3.0, 2.6, 9.8], look: [-2.7, 1.3, 3.6], fov: 38 },
    },
    attori: {
      intro: { me: [-1.0, 3.6, 0.25], cpu: [1.0, 3.6, -0.25] },
      collega: { me: [-1.0, 3.6, 0.35], cpu: [0.0, 3.2, -0.3] },
      menu: { me: [-1.4, 3.6, 0.4], cpu: [-0.2, 3.2, -0.3] },
      altro: { me: [-1.4, 3.6, 0.4], cpu: [-0.2, 3.2, -0.3] },
      personaggio: { me: [-0.3, 3.6, 0.3], cpu: [1.6, 3.6, -0.3, false] },
      pronti: { me: [-1.4, 3.6, 0.45], cpu: [0.0, 3.3, -0.45] },
      fine: { me: [0.3, 3.6, 0.2], cpu: [1.15, 3.1, -0.25] },
    },
  },
};
