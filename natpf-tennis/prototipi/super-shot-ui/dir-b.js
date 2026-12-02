// Direzione B · Regia: la scena è l'interfaccia. La camera racconta, le parole sono poche e grandi, come i titoli di un
// film. Nessun pannello, nessun riquadro, nessun vetro: il testo sta sulla scena con un'ombra morbida e una sfumatura scura
// sotto. Una parola per schermata; ogni cambio di schermata è un movimento di camera; i personaggi restano fermi sul set.
// Riferimento MagpUI: «Chrome 3D Logo Dive Into App» (la camera vola attraverso il logo ed entra nell'app): qui l'avvio è
// un'inquadratura larga dello stadio dietro la scritta SUPER SHOT, e la camera «si tuffa» verso i personaggi; prima della
// partita le barre del cinema si chiudono sui titoli di testa e si riaprono mentre la camera scende in campo.

const css = /* css */`
.dir-b { --notte: #07080B; --carbone: #15171C; --bianco: #F5EFE6; --ambra: #FFB547; --azzurro: #7FC8FF; --brace: #FF5A3C;
  --muto: rgba(245,239,230,.62); --fioco: rgba(245,239,230,.38);
  --font: 'Archivo', 'Helvetica Neue', Arial, sans-serif; --barra: 72px; }
.tv.dir-b { font-family: var(--font); color: var(--bianco); background: var(--notte); }
.dir-b .view > section { position: absolute; inset: 0; }

/* barre del cinema: ci sono nei menu, si chiudono sui titoli di testa, si aprono in campo */
.tv.dir-b::before, .tv.dir-b::after { content: ""; position: absolute; left: 0; right: 0; height: var(--barra); background: #000; z-index: 20;
  pointer-events: none; transition: height .9s cubic-bezier(.65,0,.35,1); }
.tv.dir-b::before { top: 0; }
.tv.dir-b::after { bottom: 0; }
.tv.dir-b[data-schermata="partita"] { --barra: 0px; }
.tv.dir-b.b-cine { --barra: 150px; }
.tv.dir-b[data-schermata="partita"]:has(.overlay.attiva) { --barra: 72px; }
.tv.dir-b:has(.overlay.attiva) .view .b-pausa, .tv.dir-b:has(.overlay.attiva) .view .b-super, .tv.dir-b:has(.overlay.attiva) .view .b-msg { opacity: 0; }
.tv.dir-b.ridotto::before, .tv.dir-b.ridotto::after { transition: none; }

/* sfumature sotto le parole (mai un riquadro) */
.dir-b .view::before { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(90deg, rgba(7,8,11,.78) 0%, rgba(7,8,11,.5) 34%, rgba(7,8,11,0) 58%),
    radial-gradient(120% 90% at 0% 100%, rgba(7,8,11,.85) 0%, rgba(7,8,11,.45) 40%, rgba(7,8,11,0) 66%),
    radial-gradient(70% 40% at 0% 0%, rgba(7,8,11,.7), rgba(7,8,11,0)); }
.dir-b .view[data-schermata="intro"]::before { background: radial-gradient(80% 70% at 50% 55%, rgba(7,8,11,.55), rgba(7,8,11,0) 70%); }
.dir-b .view[data-schermata="partita"]::before { background: radial-gradient(60% 45% at 0% 100%, rgba(7,8,11,.8), rgba(7,8,11,0) 70%),
  radial-gradient(40% 30% at 100% 0%, rgba(7,8,11,.55), rgba(7,8,11,0) 70%); }
.dir-b .view[data-schermata="fine"]::before { background: linear-gradient(90deg, rgba(7,8,11,.9) 0%, rgba(7,8,11,.82) 40%, rgba(7,8,11,0) 52%),
  radial-gradient(22% 30% at 61% 57%, rgba(7,8,11,.82), rgba(7,8,11,0) 100%),
  radial-gradient(70% 70% at 0% 100%, rgba(7,8,11,.92), rgba(7,8,11,0) 62%),
  radial-gradient(60% 40% at 50% 0%, rgba(7,8,11,.75), rgba(7,8,11,0) 70%), radial-gradient(40% 70% at 100% 40%, rgba(7,8,11,.85), rgba(7,8,11,0) 70%); }

/* tipografia: titoli larghi e leggeri, testi normali */
.dir-b .larga { font-stretch: 125%; font-variation-settings: "wdth" 125; }
.dir-b .kick { display: block; font: 600 28px/1 var(--font); letter-spacing: .32em; text-transform: uppercase; color: var(--muto);
  text-shadow: 0 2px 14px rgba(0,0,0,.8); }
.dir-b .parola { margin: 0; font-family: var(--font); font-weight: 200; font-stretch: 125%; font-variation-settings: "wdth" 125; font-size: 190px;
  line-height: .9; letter-spacing: -.01em; text-transform: uppercase; text-shadow: 0 6px 40px rgba(0,0,0,.65); }
.dir-b .parola em { font-style: normal; color: var(--ambra); }
.dir-b .frase { margin: 0; font: 500 36px/1.3 var(--font); color: var(--bianco); max-width: 820px; text-shadow: 0 2px 16px rgba(0,0,0,.85); }
.dir-b .sotto { font: 500 30px/1.25 var(--font); color: var(--muto); text-shadow: 0 2px 12px rgba(0,0,0,.8); }
.dir-b .logo-s { position: absolute; top: 112px; left: 96px; font: 300 30px/1 var(--font); font-stretch: 125%; font-variation-settings: "wdth" 125;
  letter-spacing: .42em; text-transform: uppercase; color: var(--bianco); text-shadow: 0 2px 14px rgba(0,0,0,.8); }
.dir-b .logo-s b { font-weight: 700; color: var(--ambra); }
.dir-b .stato { position: absolute; top: 112px; right: 96px; display: flex; align-items: center; gap: 14px; font: 600 28px/1 var(--font);
  letter-spacing: .2em; text-transform: uppercase; color: var(--bianco); text-shadow: 0 2px 14px rgba(0,0,0,.8); }
.dir-b .stato i { width: 12px; height: 12px; border-radius: 50%; background: var(--ambra); box-shadow: 0 0 16px 4px rgba(255,181,71,.6); animation: b-respiro 2.4s ease-in-out infinite; }
@keyframes b-respiro { 50% { opacity: .4; } }

/* voci: parole che si accendono e crescono, con una linea sotto */
.dir-b .voce { position: relative; display: inline-flex; align-items: baseline; gap: 22px; min-height: 100px; padding: 14px 0; color: rgba(245,239,230,.78);
  font: 300 68px/1 var(--font); font-stretch: 112%; font-variation-settings: "wdth" 112; text-shadow: 0 4px 24px rgba(0,0,0,.75);
  transform-origin: left center; transition: color .35s, transform .5s cubic-bezier(.2,.8,.2,1); white-space: nowrap; }
.dir-b .voce::after { content: ""; position: absolute; left: 0; bottom: 8px; height: 2px; width: 0; background: var(--ambra);
  box-shadow: 0 0 14px rgba(255,181,71,.8); transition: width .5s cubic-bezier(.2,.8,.2,1); }
.dir-b .voce .sotto { font-size: 30px; opacity: 0; transition: opacity .35s; }
.dir-b .voce.is-hot { color: var(--ambra); transform: scale(1.06); }
.dir-b .voce.is-hot::after { width: 100%; }
.dir-b .voce.is-hot .sotto { opacity: 1; color: var(--bianco); }
.dir-b .voce.is-press { transform: scale(.98); }
.dir-b .voce.primaria { font-weight: 200; font-size: 210px; font-stretch: 125%; font-variation-settings: "wdth" 125; line-height: .9; color: var(--bianco);
  text-transform: uppercase; letter-spacing: -.01em; min-height: 160px; }
.dir-b .voce.primaria::after { bottom: 0; height: 3px; }
.dir-b .voce.primaria.is-hot { color: var(--ambra); text-shadow: 0 0 60px rgba(255,181,71,.35), 0 6px 40px rgba(0,0,0,.6); transform: scale(1.03); }
.dir-b .voce.primaria .sotto { position: absolute; left: 6px; top: calc(100% + 10px); opacity: 1; color: var(--muto); text-transform: none; letter-spacing: 0;
  font: 500 32px/1 var(--font); }
.dir-b .voce.primaria.is-hot .sotto { color: var(--bianco); }
.dir-b .voce .ico { width: .5em; height: .5em; stroke-width: 1.6; align-self: center; }
.dir-b .voce.media { font-size: 60px; }
.dir-b .voce.rossa.is-hot { color: var(--brace); }
.dir-b .voce.rossa.is-hot::after { background: var(--brace); box-shadow: 0 0 14px rgba(255,90,60,.8); }
.dir-b .voce[aria-disabled="true"] { color: var(--fioco); }
.dir-b .titoli { display: flex; flex-wrap: wrap; align-items: center; gap: 0 10px; }
.dir-b .titolo { position: relative; min-height: 100px; padding: 0 22px; display: inline-flex; align-items: center; gap: 12px; font: 500 34px/1 var(--font);
  color: var(--muto); letter-spacing: .04em; text-shadow: 0 2px 14px rgba(0,0,0,.85); white-space: nowrap; transition: color .3s; }
.dir-b .titolo .ico { width: 32px; height: 32px; stroke-width: 1.8; }
.dir-b .titolo + .titolo::before { content: ""; position: absolute; left: -6px; top: 50%; width: 4px; height: 4px; margin-top: -2px; border-radius: 50%; background: var(--fioco); }
.dir-b .titolo::after { content: ""; position: absolute; left: 22px; right: 22px; bottom: 24px; height: 2px; background: var(--ambra); transform: scaleX(0); transform-origin: left; transition: transform .45s cubic-bezier(.2,.8,.2,1); }
.dir-b .titolo.is-hot { color: var(--ambra); }
.dir-b .titolo.is-hot::after { transform: scaleX(1); }

/* scelte con frecce: una parola alla volta */
.dir-b .scelta { display: grid; grid-template-columns: 290px auto; align-items: center; gap: 0 18px; }
.dir-b .scelta .etic { font: 600 28px/1 var(--font); letter-spacing: .28em; text-transform: uppercase; color: var(--muto); text-shadow: 0 2px 14px rgba(0,0,0,.85); }
.dir-b .scelta .valore { display: flex; align-items: center; gap: 10px; }
.dir-b .scelta .valore b { font: 300 64px/1 var(--font); font-stretch: 112%; font-variation-settings: "wdth" 112; min-width: 380px; text-align: center; text-shadow: 0 4px 24px rgba(0,0,0,.8); white-space: nowrap; }
.dir-b .scelta .valore small { grid-column: 2; }
.dir-b .scelta .nota { grid-column: 2; font: 500 30px/1.2 var(--font); color: var(--muto); text-align: center; white-space: nowrap; margin-top: -8px; text-shadow: 0 2px 12px rgba(0,0,0,.85); }
.dir-b .freccia { width: 100px; height: 100px; border-radius: 50%; display: grid; place-items: center; color: var(--muto); transition: color .3s, box-shadow .3s; }
.dir-b .freccia .ico { width: 54px; height: 54px; stroke-width: 1.6; }
.dir-b .freccia.dx .ico { transform: scaleX(-1); }
.dir-b .freccia.is-hot { color: var(--ambra); box-shadow: inset 0 0 0 2px rgba(255,181,71,.7), 0 0 40px rgba(255,181,71,.3); }

/* cursore: un punto di luce che illumina ciò che tocca */
.dir-b .cursore.p1 i { position: absolute; left: -20px; top: -20px; width: 40px; height: 40px; border-radius: 50%;
  background: radial-gradient(circle, #fffaf0 0 16%, rgba(255,214,150,.95) 26%, rgba(255,181,71,.55) 46%, rgba(255,181,71,0) 72%); transition: transform .5s cubic-bezier(.2,.8,.2,1), opacity .6s; }
.dir-b .cursore.p1 i::after { content: ""; position: absolute; left: 50%; top: 50%; width: 360px; height: 360px; margin: -180px; border-radius: 50%;
  background: radial-gradient(circle, rgba(255,181,71,.16), rgba(255,181,71,.05) 40%, rgba(255,181,71,0) 70%); transition: transform .6s cubic-bezier(.2,.8,.2,1); }
.dir-b .cursore.su-bersaglio i { transform: scale(.75); }
.dir-b .cursore.su-bersaglio i::after { transform: scale(1.35); }
.dir-b .cursore.premuto i { transform: scale(.5); }
.dir-b .cursore.dormi i { opacity: 0; }
.dir-b .cursore.eccoti i { animation: b-eccoti 1.4s cubic-bezier(.2,.8,.2,1); }
@keyframes b-eccoti { 0% { transform: scale(6); opacity: 0; } 50% { transform: scale(1); opacity: 1; } 70% { transform: scale(1.6); } 100% { transform: scale(1); } }
.dir-b .cursore.p2 i { position: absolute; left: -18px; top: -18px; width: 36px; height: 36px; transform: rotate(45deg);
  background: radial-gradient(circle, #eef8ff 0 14%, rgba(127,200,255,.85) 30%, rgba(127,200,255,0) 72%); }
.dir-b .cursore.p2 span { position: absolute; left: 26px; top: -42px; font: 600 28px var(--font); letter-spacing: .2em; color: var(--azzurro); text-shadow: 0 2px 10px #000; }

/* avvisi come sottotitoli */
.dir-b .toast { left: 50%; bottom: 112px; transform: translate(-50%, 10px); font: 500 38px/1.2 var(--font); color: var(--bianco); text-align: center;
  text-shadow: 0 2px 4px #000, 0 0 24px rgba(0,0,0,.9); transition: opacity .4s, transform .5s cubic-bezier(.2,.8,.2,1); white-space: nowrap; }
.dir-b .toast.vista { transform: translate(-50%, 0); }
.tv.dir-b[data-schermata="partita"] .toast { bottom: 250px; }

/* entrata: titoli di un film (lettere che si stringono, dissolvenza lenta) */
.dir-b .view.entering .parola, .dir-b .view.entering .b-logo { animation: b-titolo 1.1s cubic-bezier(.2,.8,.2,1) both; }
.dir-b .view.entering .kick, .dir-b .view.entering .b-col > *:not(.parola), .dir-b .view.entering .titoli, .dir-b .view.entering .b-ritratti,
.dir-b .view.entering .b-terzo, .dir-b .view.entering .b-classifica { animation: b-sale .9s .25s cubic-bezier(.2,.8,.2,1) both; }
@keyframes b-titolo { from { opacity: 0; letter-spacing: .12em; filter: blur(8px); } to { opacity: 1; filter: blur(0); } }
@keyframes b-sale { from { opacity: 0; translate: 0 22px; } to { opacity: 1; translate: 0 0; } }
.dir-b.ridotto .view.entering * { animation: none !important; }
.dir-b.ridotto .voce, .dir-b.ridotto .voce::after { transition: none; }

/* avvio */
.dir-b .b-intro { display: grid; place-items: center; }
.dir-b .b-logo { text-align: center; animation: b-avvicina 3s cubic-bezier(.3,0,.3,1) both; }
.dir-b .b-logo .r1 { display: block; font: 200 250px/.86 var(--font); font-stretch: 125%; font-variation-settings: "wdth" 125; letter-spacing: .06em;
  text-transform: uppercase; color: var(--bianco); text-shadow: 0 8px 60px rgba(0,0,0,.6); }
.dir-b .b-logo .r1 b { font-weight: 700; color: var(--ambra); text-shadow: 0 0 80px rgba(255,181,71,.45); }
.dir-b .b-logo .r2 { display: block; margin-top: 34px; font: 500 34px/1 var(--font); letter-spacing: .5em; text-transform: uppercase; color: var(--muto); }
.dir-b .b-intro .tocca { position: absolute; bottom: 120px; left: 0; right: 0; text-align: center; font: 500 30px var(--font); letter-spacing: .3em;
  text-transform: uppercase; color: var(--fioco); animation: b-respiro 2.4s infinite; }
@keyframes b-avvicina { from { transform: scale(.92); opacity: 0; } 30% { opacity: 1; } to { transform: scale(1.04); } }
.dir-b.ridotto .b-logo { animation: none; }

/* colonne */
.dir-b .b-col { position: absolute; left: 96px; display: flex; flex-direction: column; align-items: flex-start; }

/* collega */
.dir-b .b-collega .b-col { top: 170px; width: 1100px; gap: 26px; }
.dir-b .b-collega .parola { font-size: 160px; }
.dir-b .b-passi { list-style: none; margin: 10px 0 0; padding: 0; display: flex; flex-direction: column; gap: 18px; }
.dir-b .b-passi li { display: grid; grid-template-columns: 80px auto; align-items: center; font: 400 42px/1.1 var(--font); color: var(--muto); text-shadow: 0 2px 14px rgba(0,0,0,.85); }
.dir-b .b-passi li b { font: 200 64px/1 var(--font); font-stretch: 125%; font-variation-settings: "wdth" 125; }
.dir-b .b-passi li .ico { width: 44px; height: 44px; stroke-width: 1.8; }
.dir-b .b-passi li.ora { color: var(--bianco); }
.dir-b .b-passi li.ora b { color: var(--ambra); text-shadow: 0 0 30px rgba(255,181,71,.6); }
.dir-b .b-passi li.fatto { color: var(--muto); }
.dir-b .b-passi li.fatto b { color: var(--ambra); }
.dir-b .b-qr { position: absolute; left: 700px; top: 410px; display: flex; flex-direction: column; align-items: center; gap: 26px; }
.dir-b .b-qr .qr { border-radius: 10px; box-shadow: 0 0 0 1px rgba(255,214,150,.35), 0 0 80px rgba(255,181,71,.28), 0 30px 80px rgba(0,0,0,.6); }
.dir-b .b-qr span { font: 500 30px var(--font); letter-spacing: .14em; color: var(--muto); text-shadow: 0 2px 12px rgba(0,0,0,.85); }
.dir-b .b-qr span b { color: var(--bianco); font-weight: 600; }

/* menu */
.dir-b .b-menu .b-col { top: 300px; gap: 0; }
.dir-b .b-menu .b-col .voce.primaria { margin-bottom: 70px; }
.dir-b .b-crediti { position: absolute; left: 74px; right: 96px; bottom: 96px; display: flex; align-items: center; justify-content: space-between; }

/* personaggio */
.dir-b .b-pers .b-col { top: 160px; width: 980px; gap: 18px; }
.dir-b .b-pers .parola { font-size: 200px; color: var(--c, var(--bianco)); text-shadow: 0 0 80px color-mix(in srgb, var(--c) 30%, transparent), 0 6px 40px rgba(0,0,0,.6); }
.dir-b .b-ritratti { position: absolute; left: 96px; right: 96px; bottom: 100px; display: flex; justify-content: space-between; }
.dir-b .b-rit { width: 140px; display: flex; flex-direction: column; align-items: center; gap: 12px; min-height: 100px; }
.dir-b .b-rit img { width: 118px; height: 118px; border-radius: 50%; object-fit: cover; filter: grayscale(.85) brightness(.55); transition: filter .4s, box-shadow .4s, transform .5s cubic-bezier(.2,.8,.2,1); }
.dir-b .b-rit span { font: 500 28px/1 var(--font); color: var(--fioco); text-shadow: 0 2px 10px #000; transition: color .3s; }
.dir-b .b-rit.sel img { filter: grayscale(.2) brightness(.85); box-shadow: 0 0 0 2px rgba(245,239,230,.5); }
.dir-b .b-rit.sel span { color: var(--bianco); }
.dir-b .b-rit.is-hot img { filter: none; transform: scale(1.12); box-shadow: 0 0 0 3px var(--ambra), 0 0 50px rgba(255,181,71,.45); }
.dir-b .b-rit.is-hot span { color: var(--ambra); }
.dir-b .b-p2 { position: absolute; right: 96px; top: 170px; font: 600 28px var(--font); letter-spacing: .2em; text-transform: uppercase; color: var(--azzurro); text-shadow: 0 2px 12px #000; }

/* pronti */
.dir-b .b-pronti .b-col { top: 150px; width: 1000px; gap: 22px; }
.dir-b .b-pronti .parola { margin-bottom: 10px; font-size: 160px; }
.dir-b .b-via { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; margin-top: 18px; }
.dir-b .b-via .voce.primaria { font-size: 140px; min-height: 150px; }
.dir-b .motivo { font: 500 32px var(--font); color: var(--brace); text-shadow: 0 2px 12px rgba(0,0,0,.85); }
.dir-b .b-terzo { position: absolute; right: 96px; top: 168px; display: flex; gap: 46px; align-items: flex-start; text-align: right; }
.dir-b .b-terzo div { display: flex; flex-direction: column; gap: 10px; align-items: flex-end; }
.dir-b .b-terzo span { font: 600 28px/1 var(--font); letter-spacing: .28em; text-transform: uppercase; color: var(--ambra); text-shadow: 0 2px 10px #000; }
.dir-b .b-terzo .loro span { color: var(--azzurro); }
.dir-b .b-terzo b { font: 300 56px/1 var(--font); font-stretch: 125%; font-variation-settings: "wdth" 125; text-transform: uppercase; text-shadow: 0 4px 24px rgba(0,0,0,.8); }
.dir-b .b-terzo small { font: 500 30px/1 var(--font); color: var(--muto); text-shadow: 0 2px 10px #000; }
.dir-b .b-terzo .vs { font: 300 34px/1 var(--font); color: var(--muto); align-self: center; text-transform: lowercase; letter-spacing: .2em; text-shadow: 0 2px 10px #000; }
.dir-b .b-terzo .me { align-items: flex-end; }
.dir-b .b-invito { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
.dir-b .b-invito .link { font: 300 58px/1.05 var(--font); font-stretch: 112%; font-variation-settings: "wdth" 112; text-shadow: 0 4px 24px rgba(0,0,0,.8); }
.dir-b .b-invito .titoli { margin-left: -22px; }
.dir-b .b-amico { display: flex; align-items: center; gap: 14px; font: 500 34px var(--font); color: var(--muto); text-shadow: 0 2px 12px #000; }
.dir-b .b-amico i { width: 12px; height: 12px; border-radius: 50%; background: var(--brace); box-shadow: 0 0 14px var(--brace); animation: b-respiro 1.6s infinite; }
.dir-b .b-amico.entrato i { background: var(--ambra); box-shadow: 0 0 14px var(--ambra); }
.dir-b .b-amico.ok { color: var(--bianco); }
.dir-b .b-amico.ok i { background: var(--azzurro); box-shadow: 0 0 14px var(--azzurro); animation: none; }
.dir-b .b-p2box { display: flex; gap: 30px; align-items: center; }
.dir-b .b-p2box .qr { border-radius: 8px; box-shadow: 0 0 60px rgba(127,200,255,.25); }

/* partita */
.dir-b .b-tab { position: absolute; left: 96px; bottom: 70px; display: grid; grid-template-columns: 28px auto 70px 90px; align-items: center; gap: 8px 20px;
  padding-left: 26px; border-left: 2px solid rgba(255,181,71,.8); text-shadow: 0 2px 14px rgba(0,0,0,.9); }
.dir-b .b-tab .dot { width: 12px; height: 12px; border-radius: 50%; }
.dir-b .b-tab .serve { background: var(--ambra); box-shadow: 0 0 14px 3px rgba(255,181,71,.7); }
.dir-b .b-tab .nome { font: 300 46px/1.1 var(--font); font-stretch: 125%; font-variation-settings: "wdth" 125; text-transform: uppercase; white-space: nowrap; }
.dir-b .b-tab .nome small { font: 600 26px var(--font); font-stretch: 100%; letter-spacing: .2em; color: var(--muto); margin-left: 14px; vertical-align: middle; }
.dir-b .b-tab .g { font: 300 46px/1 var(--font); color: var(--muto); text-align: center; font-variant-numeric: tabular-nums; }
.dir-b .b-tab .pt { font: 500 52px/1 var(--font); text-align: right; font-variant-numeric: tabular-nums; }
.dir-b .b-tab .loro .nome, .dir-b .b-tab .nome.loro { color: rgba(245,239,230,.82); }
.dir-b .b-tab .nota { grid-column: 2 / -1; font: 600 28px var(--font); letter-spacing: .26em; text-transform: uppercase; color: var(--ambra); }
.dir-b .b-pausa { position: absolute; right: 96px; top: 64px; }
.dir-b .b-pausa.titolo { font-size: 34px; color: var(--bianco); }
.dir-b .b-super { position: absolute; right: 96px; bottom: 74px; width: 640px; white-space: nowrap; display: flex; flex-direction: column; gap: 14px; align-items: flex-end; text-shadow: 0 2px 12px #000; }
.dir-b .b-super span { font: 600 28px var(--font); letter-spacing: .28em; text-transform: uppercase; color: var(--muto); }
.dir-b .b-super .linea { width: 100%; height: 3px; background: rgba(245,239,230,.18); }
.dir-b .b-super .linea i { display: block; height: 100%; background: var(--ambra); box-shadow: 0 0 16px rgba(255,181,71,.9); transition: width .6s cubic-bezier(.2,.8,.2,1); }
.dir-b .b-super.pronto span { color: var(--ambra); }
.dir-b .b-super.pronto .linea i { animation: b-respiro .9s infinite; }
.dir-b .b-msg { position: absolute; left: 0; right: 0; top: 36%; text-align: center; font: 200 170px/1 var(--font); font-stretch: 125%; font-variation-settings: "wdth" 125;
  text-transform: uppercase; color: var(--bianco); text-shadow: 0 8px 50px rgba(0,0,0,.7); animation: b-titolo .7s cubic-bezier(.2,.8,.2,1) both; white-space: nowrap; }
.dir-b .b-msg.punto, .dir-b .b-msg.game, .dir-b .b-msg.vittoria { color: var(--ambra); text-shadow: 0 0 70px rgba(255,181,71,.35), 0 8px 40px rgba(0,0,0,.6); }
.dir-b .b-msg.punto-loro, .dir-b .b-msg.game-loro, .dir-b .b-msg.sconfitta { color: var(--azzurro); }
.dir-b .b-msg.super { font-weight: 700; font-size: 200px; color: var(--ambra); text-shadow: 0 0 90px rgba(255,181,71,.8), 0 0 20px rgba(255,214,150,.8); letter-spacing: .04em; }
.dir-b .b-msg.perfetto { top: 26%; font: 400 64px/1 var(--font); font-stretch: 112%; color: var(--bianco); text-transform: none; letter-spacing: .06em; }
.tv.dir-b.aura-on .view::after { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 5;
  background: radial-gradient(60% 60% at 50% 60%, rgba(255,181,71,0) 30%, rgba(255,181,71,.35) 100%); animation: b-lampo 1.6s ease-out both; }
.tv.dir-b.aura-on #scena { filter: brightness(1.35) saturate(1.2); transition: filter .1s; }
#scena { transition: filter 1.2s; }
@keyframes b-lampo { 0% { opacity: 0; } 10% { opacity: 1; } 100% { opacity: 0; } }

/* pausa */
.dir-b .b-pausa-ov { position: absolute; inset: 0; background: radial-gradient(90% 90% at 20% 60%, rgba(7,8,11,.82), rgba(7,8,11,.94)); }
.dir-b .b-pausa-ov .b-col { top: 170px; gap: 6px; }
.dir-b .b-pausa-ov .parola { margin-bottom: 40px; }
.dir-b .b-mini { position: absolute; right: 96px; top: 120px; font: 300 44px var(--font); font-stretch: 125%; font-variation-settings: "wdth" 125; color: var(--muto); text-transform: uppercase; }
.dir-b .b-mini b { font-weight: 500; color: var(--bianco); }

/* fine */
.dir-b .b-fine .b-alto { position: absolute; left: 96px; right: 96px; top: 110px; }
.dir-b .b-fine .parola { font-size: 200px; margin-top: 18px; }
.dir-b .b-fine.perso .parola { color: var(--bianco); }
.dir-b .b-fine .b-col { top: 450px; width: 840px; gap: 24px; }
.dir-b .b-ris { display: flex; align-items: baseline; gap: 24px; font: 200 104px/1 var(--font); font-stretch: 125%; font-variation-settings: "wdth" 125; font-variant-numeric: tabular-nums; text-shadow: 0 4px 30px rgba(0,0,0,.8); }
.dir-b .b-ris i { font-style: normal; color: var(--fioco); }
.dir-b .b-stat { margin: 0; font: 400 40px/1.25 var(--font); color: var(--bianco); text-shadow: 0 2px 14px #000; }
.dir-b .b-stat b { font-weight: 600; color: var(--ambra); }
.dir-b .b-stat span { color: var(--fioco); margin: 0 14px; }
.dir-b .b-xp { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 22px; width: 100%; font: 600 28px var(--font); letter-spacing: .2em; text-transform: uppercase; color: var(--muto); text-shadow: 0 2px 12px #000; }
.dir-b .b-xp .linea { height: 3px; background: rgba(245,239,230,.18); }
.dir-b .b-xp .linea i { display: block; height: 100%; width: var(--a); background: var(--ambra); box-shadow: 0 0 14px rgba(255,181,71,.8); animation: b-xp 1.8s .6s cubic-bezier(.2,.8,.2,1) both; }
.dir-b .b-xp b { color: var(--ambra); font-size: 36px; letter-spacing: .06em; }
@keyframes b-xp { from { width: var(--da); } to { width: var(--a); } }
.dir-b .b-azioni { display: flex; align-items: center; gap: 56px; margin-top: 4px; }
.dir-b .b-azioni .voce.primaria { font-size: 104px; min-height: 140px; }
.dir-b .b-classifica { position: absolute; left: 990px; top: 460px; width: 360px; text-shadow: 0 2px 14px #000; }
.dir-b .b-classifica .etic { display: block; white-space: nowrap; font: 600 28px/1 var(--font); letter-spacing: .2em; text-transform: uppercase; color: var(--muto); margin-bottom: 20px; }
.dir-b .b-classifica ol { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.dir-b .b-classifica li { display: grid; grid-template-columns: 50px 1fr auto; align-items: baseline; font: 400 34px/1.2 var(--font); color: var(--muto); }
.dir-b .b-classifica li .n { font-weight: 200; font-size: 34px; color: var(--fioco); font-variant-numeric: tabular-nums; }
.dir-b .b-classifica li .pt { font-variant-numeric: tabular-nums; }
.dir-b .b-classifica li.tu { color: var(--ambra); font-weight: 600; }
.dir-b .b-classifica li.tu .n { color: var(--ambra); }
.dir-b .b-classifica .gap { height: 6px; }

/* altre voci */
.dir-b .b-altro .b-col { top: 240px; width: 900px; gap: 30px; }
.dir-b .b-altro .parola { font-size: 160px; }

/* titoli di testa prima della partita */
.dir-b .b-titoli { position: absolute; inset: 0; z-index: 25; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px;
  background: radial-gradient(60% 60% at 50% 50%, rgba(7,8,11,.55), rgba(7,8,11,.82)); animation: b-sale .8s cubic-bezier(.2,.8,.2,1) both; text-shadow: 0 6px 40px rgba(0,0,0,.7); }
.dir-b .b-titoli .k { font: 600 28px/1 var(--font); letter-spacing: .4em; text-transform: uppercase; color: var(--muto); }
.dir-b .b-titoli b { font: 200 150px/.95 var(--font); font-stretch: 125%; font-variation-settings: "wdth" 125; text-transform: uppercase; animation: b-titolo 1.1s cubic-bezier(.2,.8,.2,1) both; }
.dir-b .b-titoli b.loro { color: var(--azzurro); animation-delay: .3s; }
.dir-b .b-titoli b:first-of-type { color: var(--ambra); }
.dir-b .b-titoli i { font: 300 40px/1 var(--font); font-style: normal; letter-spacing: .3em; color: var(--muto); text-transform: lowercase; }
.dir-b .b-titoli.via { opacity: 0; transition: opacity .5s; }

/* ---------- telefono: schermo nero, un solo cerchio di luce ---------- */
#phone.dir-b { background: #000; color: var(--bianco); font-family: var(--font); }
.dir-b .t { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: 56px 20px 26px; gap: 16px; text-align: center; }
.dir-b .t-top { font: 300 13px/1 var(--font); font-stretch: 125%; font-variation-settings: "wdth" 125; letter-spacing: .42em; text-transform: uppercase; color: var(--muto); }
.dir-b .t-top b { font-weight: 700; color: var(--ambra); }
.dir-b .t-stato { font: 600 11px var(--font); letter-spacing: .28em; text-transform: uppercase; color: var(--fioco); }
.dir-b .t-tit { margin: 10px 0 0; font: 200 40px/.95 var(--font); font-stretch: 125%; font-variation-settings: "wdth" 125; text-transform: uppercase; }
.dir-b .t-tit em { font-style: normal; color: var(--ambra); }
.dir-b .t-frase { margin: 0; font: 400 15px/1.4 var(--font); color: var(--muto); max-width: 230px; }
.dir-b .t-pad { flex: 1; width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; touch-action: none; cursor: pointer; }
.dir-b .t-luce { width: 150px; height: 150px; border-radius: 50%; display: grid; place-items: center; font: 600 15px var(--font); letter-spacing: .3em; text-transform: uppercase; color: #2a1a05;
  background: radial-gradient(circle, #fff6e2 0%, #ffd38a 35%, #ffb547 60%, rgba(255,181,71,.0) 72%); box-shadow: 0 0 80px 16px rgba(255,181,71,.25); animation: b-luce 2.6s ease-in-out infinite; transition: transform .25s; }
@keyframes b-luce { 50% { box-shadow: 0 0 110px 26px rgba(255,181,71,.34); } }
.dir-b .t-pad.premuto .t-luce { transform: scale(.9); }
.dir-b .t-pad small { font: 400 14px/1.45 var(--font); color: var(--fioco); max-width: 210px; }
.dir-b .t-pad b { font: 300 22px/1 var(--font); font-stretch: 125%; font-variation-settings: "wdth" 125; letter-spacing: .1em; text-transform: uppercase; color: var(--bianco); }
.dir-b .t-pad.colpo .t-luce { width: 190px; height: 190px; }
#phone.dir-b.swing .t-luce { animation: b-swing .35s ease-out; }
@keyframes b-swing { 0% { transform: scale(1.25); filter: brightness(1.4); } 100% { transform: scale(1); } }
.dir-b .t-mirino { flex: 1; width: 100%; position: relative; display: grid; place-items: center; }
.dir-b .t-mirino i { width: 170px; height: 170px; position: relative; }
.dir-b .t-mirino i::before { content: ""; position: absolute; inset: 0; border: 1.5px solid var(--ambra);
  clip-path: polygon(0 0, 22% 0, 22% 2%, 2% 2%, 2% 22%, 0 22%, 0 78%, 2% 78%, 2% 98%, 22% 98%, 22% 100%, 78% 100%, 78% 98%, 98% 98%, 98% 78%, 100% 78%, 100% 22%, 98% 22%, 98% 2%, 78% 2%, 78% 0); }
.dir-b .t-mirino i::after { content: ""; position: absolute; left: 8%; right: 8%; top: 10%; height: 1.5px; background: var(--ambra); box-shadow: 0 0 10px var(--ambra); animation: b-scan 2.2s ease-in-out infinite alternate; }
@keyframes b-scan { to { top: 90%; } }
.dir-b .t-testo { font: 500 14px var(--font); letter-spacing: .26em; text-transform: uppercase; color: var(--muto); padding: 14px 18px; }
.dir-b .t-testo .ico { width: 16px; height: 16px; vertical-align: -3px; margin-right: 6px; }
.dir-b .t-ambra { color: var(--ambra); }
.dir-b .t-punti { font: 300 18px var(--font); font-stretch: 125%; font-variation-settings: "wdth" 125; letter-spacing: .12em; text-transform: uppercase; color: var(--muto); }
.dir-b .t-punti b { color: var(--bianco); font-weight: 500; }
.dir-b .t-super { width: 100%; display: flex; flex-direction: column; gap: 8px; align-items: center; }
.dir-b .t-super span { font: 600 10px var(--font); letter-spacing: .3em; text-transform: uppercase; color: var(--fioco); }
.dir-b .t-super div { width: 70%; height: 2px; background: rgba(245,239,230,.15); }
.dir-b .t-super i { display: block; height: 100%; background: var(--ambra); box-shadow: 0 0 8px var(--ambra); }
.dir-b .t-super.pronto span { color: var(--ambra); }
`;

const passiCollega = s => {
  const ora = { scan: 0, attiva: 1, punta: 2, pronto: 3 }[s.tel] ?? 0;
  return ['Inquadra il codice', 'Tocca «Attiva»', 'Punta la TV e tocca'].map((t, i) => ({ t, stato: i < ora ? 'fatto' : i === ora ? 'ora' : 'dopo' }));
};
const logo = '<div class="logo-s">Super <b>Shot</b></div>';
const statoTel = () => '<div class="stato"><i></i><span>Telefono pronto</span></div>';
const ciclo = (lista, id, passo) => { const i = lista.findIndex(x => x.id === id); return lista[(i + passo + lista.length) % lista.length].id; };
const scelta = (v, { etic, lista, id, act, t, nota }) => `<div class="scelta">
    <span class="etic">${etic}</span>
    <div class="valore">
      <button class="freccia sx" data-t="${t}-meno" data-act="${act}:${ciclo(lista, id, -1)}" aria-label="Precedente">${v.icona('indietro')}</button>
      <b>${v.esc(lista.find(x => x.id === id)?.nome || '')}</b>
      <button class="freccia dx" data-t="${t}-piu" data-act="${act}:${ciclo(lista, id, 1)}" aria-label="Successivo">${v.icona('indietro')}</button>
    </div>
    ${nota ? `<span class="nota">${v.esc(nota)}</span>` : ''}
  </div>`;

const views = {
  intro: v => `<section class="b-intro">
    <div class="b-logo"><span class="r1">Super <b>Shot</b></span><span class="r2">Il tennis si gioca col telefono</span></div>
    <span class="tocca">Tocca per iniziare</span>
  </section>`,

  collega: v => {
    const pronto = v.s.tel === 'pronto';
    return `<section class="b-collega">
      <div class="b-col">
        <span class="kick">Il telefono è il telecomando</span>
        <h1 class="parola">${pronto ? '<em>Eccoti.</em>' : 'Inquadra'}</h1>
        <ol class="b-passi">${passiCollega(v.s).map((p, i) => `<li class="${p.stato}"><b>${p.stato === 'fatto' ? v.icona('check') : i + 1}</b><span>${v.esc(p.t)}</span></li>`).join('')}</ol>
        ${pronto ? '' : '<button class="titolo" data-t="senza" data-act="senza-telefono" style="margin-left:-22px">Senza telefono? Usa mouse e tastiera</button>'}
      </div>
      ${pronto ? '' : `<div class="b-qr">${v.qr(300, '#07080B', '#F5EFE6')}<span>oppure apri <b>supershot.gg</b></span></div>`}
    </section>`;
  },

  menu: v => `<section class="b-menu">
    ${logo}${statoTel()}
    <nav class="b-col" aria-label="Menu">
      <button class="voce primaria" data-t="gioca" data-act="${v.menu.gioca.act}" data-anteprima="gioca" data-primo>Gioca<span class="sotto">${v.esc(v.menu.gioca.sotto)}</span></button>
      ${v.menu.modi.map(m => `<button class="voce media" data-t="${m.id}" data-act="${m.act}" data-anteprima="${m.id}">${v.esc(m.nome)}<span class="sotto">${v.esc(m.sotto)}</span></button>`).join('')}
    </nav>
    <div class="b-crediti titoli">
      ${[...v.menu.altre, ...v.menu.sistema].map(m => `<button class="titolo" data-t="${m.id}" data-act="${m.act}" data-anteprima="${m.id}">${v.esc(m.nome)}</button>`).join('')}
      <button class="titolo" data-t="codice" data-act="modo:friend">Hai un codice?</button>
    </div>
  </section>`,

  personaggio: v => `<section class="b-pers">
    <div class="b-col">
      <span class="kick">${v.s.modo === 'friend' ? 'Sfida un amico' : v.s.modo === 'split' ? 'In due qui · Giocatore 1' : 'Chi sei'}</span>
      <h1 class="parola" style="--c:${v.vis.colore}; font-size:${v.vis.nome.length > 7 ? 150 : v.vis.nome.length > 5 ? 175 : 200}px">${v.esc(v.vis.nome)}</h1>
      <p class="frase">${v.esc(v.vis.motto)}</p>
      <p class="sotto">Punta un volto per vederlo in campo, tocca per sceglierlo.</p>
    </div>
    <div class="b-ritratti">${v.P.map(c => `<button class="b-rit ${c.id === v.s.me ? 'sel' : ''}" data-t="c-${c.id}" data-act="char:${c.id}" data-hover="char:${c.id}" ${c.id === v.s.me ? 'data-primo' : ''}><img src="media/${c.id}.webp" alt=""><span>${v.esc(c.nome)}</span></button>`).join('')}</div>
    ${v.s.modo === 'split' ? '<div class="b-p2">Il Giocatore 2 sceglie col suo telefono</div>' : ''}
  </section>`,

  pronti: v => {
    const s = v.s;
    const amico = s.modo === 'friend';
    const statoAmico = { attesa: ['Link inviato · in attesa', ''], entrato: ['Giuli_10 è entrata · prepara la racchetta', 'entrato'], pronto: ['Giuli_10 è pronta', 'ok'] }[s.amico];
    const centro = amico ? `
      <div class="b-invito">
        <span class="kick">Invita un amico</span>
        <span class="link">${v.esc(v.invito.link)}</span>
        <div class="titoli">
          <button class="titolo" data-t="copia" data-act="copia">${v.icona('copia')} Copia link</button>
          <button class="titolo" data-t="condividi" data-act="condividi">${v.icona('condividi')} Condividi</button>
          <span class="titolo" style="pointer-events:none">Codice&nbsp;<b style="color:var(--bianco)">${v.esc(v.invito.codice)}</b></span>
        </div>
        <div class="b-amico ${statoAmico[1]}"><i></i>${v.esc(statoAmico[0])}</div>
      </div>` : s.modo === 'split' ? `
      <div class="b-p2box">${v.qr(170, '#07080B', '#F5EFE6')}<div><span class="kick" style="margin-bottom:14px">Giocatore 2</span><p class="frase">Inquadra con il secondo telefono.</p><p class="sotto" style="color:var(--azzurro)">Collegato · pronto</p></div></div>`
      : scelta(v, { etic: 'Avversario', lista: v.LIVELLI, id: s.livello, act: 'livello', t: 'l', nota: v.livello.sotto });
    const loroNome = amico ? (s.amico === 'attesa' ? 'In arrivo' : 'Giuli_10') : v.cpu.nome;
    const loroNota = amico ? (s.amico === 'pronto' ? 'Pronta' : s.amico === 'entrato' ? 'Prepara la racchetta' : 'In attesa') : s.modo === 'split' ? 'Pronto' : v.livello.nome;
    return `<section class="b-pronti">
      ${statoTel()}
      <div class="b-col">
        <span class="kick">${amico ? 'Sfida un amico' : s.modo === 'split' ? 'In due qui' : 'Contro il computer'}</span>
        <h1 class="parola">Pronti?</h1>
        ${centro}
        ${scelta(v, { etic: 'Durata', lista: v.DURATE, id: s.durata, act: 'durata', t: 'd' })}
        <div class="b-via">
          <button class="voce primaria" data-t="via" data-act="inizia" ${v.pronto ? 'data-primo' : 'aria-disabled="true"'}>Si gioca</button>
          ${v.pronto ? '' : `<span class="motivo">${v.esc(v.motivo)}</span>`}
        </div>
      </div>
      <div class="b-terzo">
        <div class="me"><span>Tu</span><b>${v.esc(v.me.nome)}</b><small>Telefono pronto</small></div>
        <span class="vs">contro</span>
        <div class="loro"><span>${v.esc(v.avversario)}</span><b>${v.esc(loroNome)}</b><small>${v.esc(loroNota)}</small></div>
      </div>
    </section>`;
  },

  partita: v => {
    const m = v.m || { game: [0, 0], serve: 0, super: 0 };
    const [p0, p1, nota] = v.punteggio;
    const pronto = m.superPronto;
    const loro = v.s.modo === 'friend' ? 'Giuli_10' : v.cpu.nome;
    return `<section class="b-hud">
      <div class="b-tab" role="group" aria-label="Punteggio">
        <i class="dot ${m.serve === 0 ? 'serve' : ''}"></i><span class="nome">${v.esc(v.me.nome)}<small>Tu</small></span><span class="g">${m.game[0]}</span><span class="pt">${p0}</span>
        <i class="dot ${m.serve === 1 ? 'serve' : ''}"></i><span class="nome loro">${v.esc(loro)}</span><span class="g">${m.game[1]}</span><span class="pt">${p1}</span>
        ${nota ? `<span></span><span class="nota">${nota}</span>` : ''}
      </div>
      <button class="titolo b-pausa" data-t="pausa" data-act="pausa">${v.icona('pausa')} Pausa</button>
      <div class="b-super ${pronto ? 'pronto' : ''}"><span>${pronto ? 'Super Shot pronto · colpisci' : 'Super Shot'}</span><div class="linea"><i style="width:${Math.round((pronto ? 1 : m.super)*100)}%"></i></div></div>
      ${m.messaggio ? `<div class="b-msg ${m.messaggio.tipo}">${v.esc(m.messaggio.testo)}</div>` : ''}
    </section>`;
  },

  pausa: v => {
    const m = v.m || { game: [0, 0] }; const [p0, p1] = v.punteggio;
    return `<section class="b-pausa-ov">
      <div class="b-col">
        <h1 class="parola">Pausa</h1>
        ${v.s.lascia ? `
          <p class="frase" style="margin-bottom:20px">Lasci la partita? Il punteggio si perde.</p>
          <button class="voce rossa" data-t="si" data-act="lascia-si">Sì, lascia</button>
          <button class="voce" data-t="no" data-act="lascia-no" data-primo>No, resto</button>` : `
          <button class="voce primaria" data-t="riprendi" data-act="riprendi" data-primo style="font-size:150px;margin-bottom:24px">Riprendi</button>
          <button class="voce" data-t="schermo" data-act="schermo-intero">Schermo intero</button>
          <button class="voce rossa" data-t="lascia" data-act="lascia">Lascia la partita</button>`}
      </div>
      <div class="b-mini">Tu <b>${m.game[0]}–${m.game[1]}</b> · ${p0}–${p1}</div>
    </section>`;
  },

  fine: v => {
    const f = v.fine || { vinto: true, game: [1, 0], colpi: 0, superFatti: 0, kmhMax: 0, xp: { livello: 7, prima: .4, dopo: .8, guadagno: 120 } };
    const top = v.classifica.slice(0, 5); const tu = v.classifica.find(r => r.tu);
    const righe = top.some(r => r.tu) ? top : [...top, null, tu];
    return `<section class="b-fine ${f.vinto ? 'vinto' : 'perso'}">
      <div class="b-alto">
        <span class="kick">${v.esc(v.durata.nome)} · contro ${v.esc(v.s.modo === 'cpu' ? v.cpu.nome : v.avversario)}</span>
        <h1 class="parola">${f.vinto ? '<em>Vittoria</em>' : 'Partita persa'}</h1>
      </div>
      <div class="b-col">
        <div class="b-ris"><span>${f.game[0]}</span><i>—</i><span>${f.game[1]}</span></div>
        <p class="b-stat"><b>${f.colpi}</b> colpi<span>·</span><b>${f.superFatti}</b> Super Shot<span>·</span><b>${f.kmhMax}</b> km/h</p>
        <div class="b-xp"><span>Livello ${f.xp.livello}</span><div class="linea"><i style="--da:${Math.round(f.xp.prima*100)}%; --a:${Math.round(f.xp.dopo*100)}%"></i></div><b>+${f.xp.guadagno}</b></div>
        <div class="b-azioni">
          <button class="voce primaria" data-t="rivincita" data-act="rivincita" data-primo>Rivincita</button>
          <button class="voce" data-t="menu" data-act="menu">Menu</button>
        </div>
      </div>
      <div class="b-classifica">
        <span class="etic">Classifica di oggi</span>
        <ol>${righe.map(r => r ? `<li class="${r.tu ? 'tu' : ''}"><span class="n">${r.pos}</span><span>${v.esc(r.nome)}</span><span class="pt">${r.punti}</span></li>` : '<li class="gap" aria-hidden="true"></li>').join('')}</ol>
      </div>
    </section>`;
  },

  altro: v => `<section class="b-altro">
    ${logo}${statoTel()}
    <div class="b-col">
      <span class="kick">Prossimamente</span>
      <h1 class="parola" style="font-size:${v.altro.titolo.length > 9 ? 112 : 150}px">${v.esc(v.altro.titolo)}</h1>
      <p class="frase">${v.esc(v.altro.testo)}</p>
      <button class="voce" data-t="indietro" data-act="menu" data-primo>${v.icona('indietro')} Indietro</button>
    </div>
  </section>`,
};

const telTop = stato => `<div class="t-top">Super <b>Shot</b></div>${stato ? `<div class="t-stato">${stato}</div>` : ''}`;
const phone = {
  scan: v => `<div class="t">${telTop()}
    <h2 class="t-tit">Inquadra<br><em>il codice</em></h2>
    <p class="t-frase">Apri la fotocamera e inquadra il codice sulla TV.</p>
    <div class="t-mirino" aria-hidden="true"><i></i></div>
    <button class="t-testo t-ambra" data-pact="tel:scan">Simula: inquadra</button>
  </div>`,
  attiva: v => `<div class="t">${telTop('Collegato')}
    <h2 class="t-tit">Un tocco<br><em>e ci sei</em></h2>
    <p class="t-frase">Il gioco legge solo i movimenti del telefono. Niente fotocamera, niente dati personali.</p>
    <div class="t-pad" style="cursor:default"><button class="t-luce" data-pact="tel:attiva">Attiva</button></div>
  </div>`,
  punta: v => `<div class="t">${telTop('Sensori attivi')}
    <h2 class="t-tit">Punta<br><em>la TV</em></h2>
    <div class="t-pad" data-pad><span class="t-luce">Tocca</span><small>Tieni il telefono verso lo schermo, poi tocca la luce.</small></div>
  </div>`,
  puntatore: v => `<div class="t">${telTop('Telecomando')}
    <div class="t-pad" data-pad><span class="t-luce"></span><b>Tocca per scegliere</b><small>Punta la TV per muovere la luce. Tieni premuto per riportarla al centro.</small></div>
    <button class="t-testo" data-pact="indietro">${v.icona('indietro')}Indietro</button>
  </div>`,
  racchetta: v => {
    const m = v.m || { super: 0, game: [0, 0] }; const [p0, p1] = v.punteggio;
    return `<div class="t">${telTop('Racchetta')}
      <div class="t-punti">Tu <b>${m.game[0]}–${m.game[1]}</b> · ${p0}–${p1}</div>
      <div class="t-pad colpo" data-pad data-pact="colpo"><span class="t-luce">Colpisci</span><small>Col telefono vero colpisci col gesto. Qui tocca la luce per simularlo.</small></div>
      <div class="t-super ${m.superPronto ? 'pronto' : ''}"><span>${m.superPronto ? 'Super Shot pronto' : 'Super Shot'}</span><div><i style="width:${Math.round((m.superPronto ? 1 : m.super)*100)}%"></i></div></div>
      <button class="t-testo" data-pact="pausa">${v.icona('pausa')}Pausa</button>
    </div>`;
  },
};

// titoli di testa: le barre del cinema si chiudono, i nomi, poi le barre si riaprono mentre la camera scende in campo
async function transizione({ tv, vista: v, attesa, ridotto }){
  const el = document.createElement('div'); el.className = 'b-titoli';
  const loro = v.s.modo === 'friend' ? 'Giuli_10' : v.cpu.nome;
  el.innerHTML = `<span class="k">${v.esc(v.durata.nome)} · ${v.esc(v.avversario)}</span><b>${v.esc(v.me.nome)}</b><i>contro</i><b class="loro">${v.esc(loro)}</b>`;
  tv.classList.add('b-cine'); tv.appendChild(el);
  await attesa(ridotto ? 500 : 1700);
  el.classList.add('via'); tv.classList.remove('b-cine');
  await attesa(ridotto ? 0 : 420); el.remove();
}

// ambiente: stadio vuoto di sera, tribune a gradoni, torri di luce calde, foschia, fasci di luce e pulviscolo
function ambiente(THREE, { scene, bagliore }){
  const oggetti = [];
  const add = o => { scene.add(o); oggetti.push(o); return o; };
  // cielo: piano lontano con un bagliore caldo all'orizzonte (fuori dalla nebbia)
  const cielo = (() => {
    const c = document.createElement('canvas'); c.width = 16; c.height = 256; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#050608'); gr.addColorStop(0.55, '#0e0b0c'); gr.addColorStop(0.8, '#2a1a12'); gr.addColorStop(1, '#3a2414');
    g.fillStyle = gr; g.fillRect(0, 0, 16, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const sfondo = add(new THREE.Mesh(new THREE.PlaneGeometry(400, 90), new THREE.MeshBasicMaterial({ map: cielo, fog: false, depthWrite: false })));
  sfondo.position.set(0, 30, -90);
  const sfondo2 = add(sfondo.clone()); sfondo2.position.set(0, 30, 90); sfondo2.rotation.y = Math.PI;
  // tribune a gradoni sui quattro lati
  const sedili = (() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 32; const g = c.getContext('2d');
    g.fillStyle = '#17181d'; g.fillRect(0, 0, 128, 32);
    for (let x = 2; x < 128; x += 8){ g.fillStyle = Math.random() < 0.06 ? '#5a3d24' : '#202229'; g.fillRect(x, 6, 6, 18); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const gradone = (lungo, prof, alto, x, y, z, ry) => {
    const t = sedili.clone(); t.needsUpdate = true; t.repeat.set(lungo/2.4, 1);
    const m = add(new THREE.Mesh(new THREE.BoxGeometry(lungo, alto, prof), [
      new THREE.MeshStandardMaterial({ color: '#111216', roughness: .95 }), new THREE.MeshStandardMaterial({ color: '#111216', roughness: .95 }),
      new THREE.MeshStandardMaterial({ color: '#1b1c22', roughness: .9 }), new THREE.MeshStandardMaterial({ color: '#111216', roughness: .95 }),
      new THREE.MeshStandardMaterial({ map: t, roughness: .9 }), new THREE.MeshStandardMaterial({ color: '#0d0e12', roughness: .95 }),
    ]));
    m.position.set(x, y, z); m.rotation.y = ry; return m;
  };
  const N = 9, P = 1.1, A = 0.75;
  for (let i = 0; i < N; i++){
    const h = 0.9 + i*A;
    gradone(34 + i*2.2, P, h, 0, h/2, -(19 + i*P), 0);
    gradone(34 + i*2.2, P, h, 0, h/2, 19 + i*P, Math.PI);
    gradone(40 + i*2.2, P, h, -(13 + i*P), h/2, 0, Math.PI/2);
    gradone(40 + i*2.2, P, h, 13 + i*P, h/2, 0, -Math.PI/2);
  }
  // muretto attorno al campo
  const muro = new THREE.MeshStandardMaterial({ color: '#1a1714', roughness: .8 });
  for (const [w, x, z, ry] of [[26, 0, -18.4, 0], [26, 0, 18.4, 0], [36, -12.4, 0, Math.PI/2], [36, 12.4, 0, Math.PI/2]]){
    const m = add(new THREE.Mesh(new THREE.BoxGeometry(w, 1.0, .25), muro)); m.position.set(x, .5, z); m.rotation.y = ry;
  }
  // torri di luce con bagliori caldi e fasci
  const palo = new THREE.MeshStandardMaterial({ color: '#1e1f24', metalness: .5, roughness: .5 });
  const lampade = new THREE.MeshBasicMaterial({ color: '#ffe2b0' });
  const fasci = [];
  for (const [x, z] of [[-20, -26], [20, -26], [-20, 26], [20, 26]]){
    const p = add(new THREE.Mesh(new THREE.CylinderGeometry(.25, .4, 24, 10), palo)); p.position.set(x, 12, z);
    const pan = add(new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, .3), lampade)); pan.position.set(x, 24.5, z); pan.lookAt(0, 0, 0);
    const s = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: bagliore('#ffc986'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
    s.position.copy(pan.position); s.scale.setScalar(16);
    const lungo = Math.hypot(x, 24.5, z);
    const cono = add(new THREE.Mesh(new THREE.CylinderGeometry(7, 0.8, lungo, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffb547', transparent: true, opacity: .03, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })));
    cono.position.set(x/2, 24.5/2, z/2);
    cono.lookAt(0, 0, 0); cono.rotateX(Math.PI/2);
    fasci.push(cono);
  }
  // luce calda dall'alto sul campo
  const sp = add(new THREE.SpotLight('#ffcf95', 900, 70, 0.5, 0.75, 1.6)); sp.position.set(-4, 30, 14); sp.target.position.set(0, 0, 2); add(sp.target);
  const sp2 = add(new THREE.SpotLight('#ffb867', 500, 70, 0.45, 0.8, 1.6)); sp2.position.set(6, 28, -16); sp2.target.position.set(0, 0, -4); add(sp2.target);
  const rim = add(new THREE.PointLight('#7fc8ff', 12, 30, 1.6)); rim.position.set(8, 3, -2);
  // pulviscolo nella luce
  const N2 = 260, pos = new Float32Array(N2*3);
  for (let i = 0; i < N2; i++){ pos[i*3] = (Math.random() - .5)*22; pos[i*3 + 1] = Math.random()*9; pos[i*3 + 2] = (Math.random() - .5)*30; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const polvere = add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffd9a0', size: .06, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending })));
  return {
    update(dt, t){
      const a = geo.attributes.position.array;
      for (let i = 0; i < N2; i++){ a[i*3 + 1] += dt*0.12; a[i*3] += Math.sin(t*0.3 + i)*dt*0.05; if (a[i*3 + 1] > 9) a[i*3 + 1] = 0; }
      geo.attributes.position.needsUpdate = true;
      fasci.forEach((f, i) => { f.material.opacity = 0.028 + Math.sin(t*0.6 + i*1.7)*0.008; });
    },
    dispose(){ oggetti.forEach(o => o.removeFromParent()); },
  };
}

// i personaggi restano fermi sul set: si muove solo la camera
const SET = { me: [1.3, 3.6, 0.35], cpu: [2.4, 3.2, -0.3] };
export default {
  id: 'b', nome: 'Regia', css, views, phone, transizione,
  tempi: { entrata: 1200 },
  scena: {
    cielo: '#07080b', nebbia: { colore: '#120e0c', densita: 0.022 }, luci: 'sera',
    campo: { superficie: '#1d4650', fuori: '#152f35', linee: '#efe8dc', rete: '#e6dfd2', ruvido: 0.7, pali: '#1b1c20' },
    racchetta: '#FFB547', palla: '#F2F06A', aura: '#FFB547',
    durataCamera: 900, durataAnteprima: 1100, curva: 'morbida', parallasse: 0.25, ambiente,
    camere: {
      intro: { pos: [-7, 8.5, 30], look: [1.2, 1.6, 0], fov: 38 },
      collega: { pos: [-1.4, 1.5, 10.2], look: [-0.4, 1.2, 3.6], fov: 30 },
      menu: { pos: [-0.6, 1.5, 9.6], look: [0.2, 1.0, 3.6], fov: 32 },
      personaggio: { pos: [-0.1, 1.2, 9.1], look: [0.24, 0.8, 3.6], fov: 30 },
      pronti: { pos: [-0.6, 1.0, 9.6], look: [0.3, 1.15, 3.6], fov: 32 },
      partita: { pos: [0, 3.9, 19.5], look: [0, 0.6, -2], fov: 42 },
      fine: { pos: [-0.9, 1.6, 11.8], look: [-0.74, 1.55, 3.6], fov: 30 },
      altro: { pos: [-1.0, 2.2, 10.5], look: [0.0, 1.4, 3.6], fov: 34 },
    },
    attori: {
      intro: SET, collega: SET, menu: SET, pronti: SET, fine: SET, altro: SET,
      personaggio: { me: SET.me, cpu: [...SET.cpu, false] },
    },
    // puntando una voce del menu la camera si avvicina a ciò che rappresenta
    anteprime: {
      gioca: { pos: [0.3, 1.4, 7.6], look: [0.9, 1.2, 3.6], fov: 30 },
      split: { pos: [-1.6, 2.8, 11.5], look: [1.0, 0.9, 1.0], fov: 34 },
      friend: { pos: [-0.8, 1.7, 9.4], look: [3.5, 1.6, -14], fov: 30 },
      allenamento: { pos: [2.8, 0.55, 7.6], look: [0.6, 0.3, 1.0], fov: 36 },
      minigiochi: { pos: [0.4, 15, 9], look: [0.4, 0, -2], fov: 42 },
      spogliatoio: { pos: [0.75, 1.55, 5.9], look: [1.05, 1.42, 3.6], fov: 26 },
      classifiche: { pos: [-1.2, 2.0, 9.4], look: [-7, 5, -16], fov: 36 },
      opzioni: { pos: [-0.6, 1.6, 9.6], look: [-6, 9, -18], fov: 36 },
    },
  },
};
