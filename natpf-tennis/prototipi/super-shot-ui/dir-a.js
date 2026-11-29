// Direzione A · Street Arena: il tennis come sport di strada visto di notte, tutto è un'insegna accesa su asfalto scuro.
// Una cosa sola accesa alla volta; personaggi grandi inquadrati dal basso; tagli diagonali per il gioco, linee dritte per
// le informazioni (il tabellone). Riferimento MagpUI: «Glowing Spotlight Mobile Tab Bar» (la voce a fuoco che si accende
// nel suo colore con un fascio di luce): qui ogni voce è un tubo al neon e il fascio va verso il personaggio.

const css = /* css */`
.dir-a { --asf: #0D0E12; --cem: #23252D; --cem2: #171920; --lime: #C8FF2E; --mag: #FF2D87; --cia: #29E3FF; --gesso: #F2F2EE;
  --aran: #FF8A1F; --muto: #9a9fac; --disp: 'Big Shoulders Display', 'Arial Narrow', Impact, sans-serif;
  --testo: 'Barlow Semi Condensed', 'Arial Narrow', system-ui, sans-serif; --sk: -12deg; }
.tv.dir-a { font-family: var(--testo); color: var(--gesso); background: var(--asf); }
.dir-a .view > section { position: absolute; inset: 0; }
.dir-a .view::before { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(90deg, rgba(13,14,18,.94) 0%, rgba(13,14,18,.7) 30%, rgba(13,14,18,0) 56%), linear-gradient(0deg, rgba(13,14,18,.75), rgba(13,14,18,0) 28%); }
.dir-a .view[data-schermata="partita"]::before { background: linear-gradient(180deg, rgba(13,14,18,.55), rgba(13,14,18,0) 22%); }
.dir-a .view[data-schermata="fine"]::before { background: linear-gradient(90deg, rgba(13,14,18,.95) 0%, rgba(13,14,18,.6) 36%, rgba(13,14,18,0) 52%, rgba(13,14,18,0) 66%, rgba(13,14,18,.9) 80%), linear-gradient(0deg, rgba(13,14,18,.8), rgba(13,14,18,0) 30%); }
.dir-a .view[data-schermata="intro"]::before { background: linear-gradient(90deg, rgba(13,14,18,.9), rgba(13,14,18,.2) 60%, rgba(13,14,18,0)); }

/* tipografia */
.dir-a .kick { display: block; font: 700 28px/1 var(--testo); letter-spacing: .2em; text-transform: uppercase; color: var(--cia); }
.dir-a .tit { margin: 14px 0 0; font: 900 150px/.84 var(--disp); text-transform: uppercase; letter-spacing: .005em; }
.dir-a .tit em { font-style: normal; color: var(--lime); text-shadow: 0 0 26px rgba(200,255,46,.45); }
.dir-a .frase { font: 600 36px/1.25 var(--testo); margin: 0; max-width: 760px; }
.dir-a .nastro { display: inline-block; background: var(--gesso); color: var(--asf); font: 700 28px/1 var(--testo); letter-spacing: .08em;
  text-transform: uppercase; padding: 10px 18px; transform: rotate(-3deg); box-shadow: 4px 4px 0 var(--mag); }
.dir-a .logo-s { position: absolute; top: 58px; left: 96px; font: 900 46px/.8 var(--disp); text-transform: uppercase; transform: skewX(-8deg); }
.dir-a .logo-s span { display: block; color: transparent; -webkit-text-stroke: 2px var(--lime); }
.dir-a .logo-s b { display: block; font-weight: 900; color: var(--gesso); text-shadow: 3px 3px 0 var(--mag); }

/* insegne al neon (pulsanti) */
.dir-a .ins { position: relative; display: inline-flex; align-items: center; gap: 22px; height: 100px; padding: 0 42px; transform: skewX(var(--sk));
  background: rgba(23,25,32,.86); border: 3px solid rgba(242,242,238,.16); color: var(--gesso); transition: border-color .12s, background .12s, color .12s; }
.dir-a .ins > * { transform: skewX(calc(var(--sk) * -1)); }
.dir-a .ins .ico { width: 44px; height: 44px; stroke-width: 2.6; }
.dir-a .ins .nome { font: 800 62px/1 var(--disp); text-transform: uppercase; letter-spacing: .01em; white-space: nowrap; }
.dir-a .ins .sotto { display: none; font: 600 30px/1 var(--testo); color: var(--muto); letter-spacing: .03em; white-space: nowrap; }
.dir-a .ins.grande { height: 170px; padding: 0 58px; }
.dir-a .ins.grande .nome { font-size: 140px; font-weight: 900; }
.dir-a .ins.grande .ico { width: 78px; height: 78px; color: var(--lime); fill: var(--lime); }
.dir-a .ins.grande .sotto { display: block; }
.dir-a .ins.piccola { height: 84px; padding: 0 34px; }
.dir-a .ins.piccola .nome { font-size: 50px; }
.dir-a .ins.piccola .ico { width: 36px; height: 36px; }
.dir-a .ins.is-hot { border-color: var(--lime); color: var(--lime); background: rgba(30,36,16,.9);
  box-shadow: 0 0 0 1px var(--lime), 0 0 34px rgba(200,255,46,.55), inset 0 0 26px rgba(200,255,46,.22); animation: a-acceso .24s steps(2, end) 1; }
.dir-a .ins.is-hot .nome { text-shadow: 0 0 14px rgba(200,255,46,.9); }
.dir-a .ins.is-hot .sotto { display: block; color: var(--gesso); }
.dir-a .ins.is-hot::after { content: ""; position: absolute; left: calc(100% + 3px); top: 50%; width: 260px; height: 5px; margin-top: -2.5px;
  background: linear-gradient(90deg, rgba(200,255,46,.9), rgba(200,255,46,0)); filter: blur(1px); transform: none; }
.dir-a .ins.is-press { background: var(--lime); color: var(--asf); }
.dir-a .ins.is-press .nome { text-shadow: none; }
.dir-a .ins.rosso.is-hot { border-color: var(--mag); color: var(--mag); background: rgba(40,12,26,.9); box-shadow: 0 0 0 1px var(--mag), 0 0 34px rgba(255,45,135,.55), inset 0 0 26px rgba(255,45,135,.25); }
.dir-a .ins.rosso.is-hot .nome { text-shadow: 0 0 14px rgba(255,45,135,.9); }
.dir-a .ins.rosso.is-hot::after { background: linear-gradient(90deg, rgba(255,45,135,.9), rgba(255,45,135,0)); }
.dir-a .ins[aria-disabled="true"] { opacity: .42; }
@keyframes a-acceso { 0% { opacity: .35; } 100% { opacity: 1; } }

.dir-a .chip { height: 82px; padding: 0 28px; transform: skewX(var(--sk)); border: 3px solid rgba(242,242,238,.2); background: rgba(23,25,32,.86);
  display: inline-flex; align-items: center; }
.dir-a .chip > span { transform: skewX(12deg); font: 800 42px/1 var(--disp); text-transform: uppercase; white-space: nowrap; }
.dir-a .chip.sel { background: var(--gesso); color: var(--asf); border-color: var(--gesso); }
.dir-a .chip.is-hot { border-color: var(--lime); box-shadow: 0 0 26px rgba(200,255,46,.55); }
.dir-a .chip.sel.is-hot { background: var(--lime); border-color: var(--lime); }
.dir-a .etic { display: block; font: 700 28px/1 var(--testo); letter-spacing: .16em; text-transform: uppercase; color: var(--muto); margin-bottom: 16px; }

/* stato del telefono */
.dir-a .stato { position: absolute; top: 62px; right: 96px; display: flex; align-items: center; gap: 14px; padding: 14px 24px; transform: skewX(var(--sk));
  border: 2px solid rgba(41,227,255,.55); color: var(--cia); font: 700 28px/1 var(--testo); letter-spacing: .12em; text-transform: uppercase; background: rgba(13,14,18,.6); }
.dir-a .stato > * { transform: skewX(12deg); }
.dir-a .stato i { width: 14px; height: 14px; border-radius: 50%; background: var(--cia); box-shadow: 0 0 12px var(--cia); animation: a-batti 1.6s ease-in-out infinite; }
.dir-a .stato .ico { width: 34px; height: 34px; }
@keyframes a-batti { 50% { opacity: .35; } }

/* cursore: mirino al neon */
.dir-a .cursore.p1 i { position: absolute; left: -28px; top: -28px; width: 56px; height: 56px; border-radius: 50%; border: 4px solid var(--lime);
  box-shadow: 0 0 18px rgba(200,255,46,.85), inset 0 0 12px rgba(200,255,46,.5); transition: transform .16s, opacity .4s; }
.dir-a .cursore.p1 i::after { content: ""; position: absolute; left: 50%; top: 50%; width: 10px; height: 10px; margin: -5px; border-radius: 50%; background: var(--lime); box-shadow: 0 0 10px var(--lime); }
.dir-a .cursore.su-bersaglio i { transform: scale(.6); }
.dir-a .cursore.premuto i { transform: scale(.36); }
.dir-a .cursore.dormi i { opacity: 0; }
.dir-a .cursore.eccoti i { animation: a-eccoti 1.2s ease-out; }
@keyframes a-eccoti { 0% { transform: scale(4); opacity: 0; } 35% { transform: scale(1); opacity: 1; } 55% { transform: scale(1.5); } 100% { transform: scale(1); } }
.dir-a .cursore.p2 i { position: absolute; left: -22px; top: -22px; width: 44px; height: 44px; border: 4px solid var(--mag); transform: rotate(45deg); box-shadow: 0 0 18px rgba(255,45,135,.8); }
.dir-a .cursore.p2 span { position: absolute; left: 30px; top: -50px; font: 900 34px var(--disp); color: var(--mag); text-shadow: 0 0 12px rgba(255,45,135,.8); }

/* avviso */
.dir-a .toast { left: 50%; top: 66px; transform: translate(-50%, -24px) skewX(var(--sk)); background: var(--lime); color: var(--asf); font: 900 42px/1 var(--disp);
  text-transform: uppercase; padding: 18px 38px; transition: opacity .2s, transform .28s cubic-bezier(.2,1.4,.4,1); white-space: nowrap; box-shadow: 6px 6px 0 var(--mag); }
.dir-a .toast.vista { transform: translate(-50%, 0) skewX(var(--sk)); }

/* entrata: il neon si accende */
.dir-a .view.entering .tit, .dir-a .view.entering .a-logo { animation: a-neon .6s steps(6, end) 1; }
.dir-a .view.entering .a-lista > *, .dir-a .view.entering .a-col > *, .dir-a .view.entering .a-tile { animation: a-taglio .34s cubic-bezier(.2,1.2,.4,1) both; }
.dir-a .view.entering .a-lista > *:nth-child(2), .dir-a .view.entering .a-col > *:nth-child(2) { animation-delay: .04s; }
.dir-a .view.entering .a-lista > *:nth-child(3), .dir-a .view.entering .a-col > *:nth-child(3) { animation-delay: .08s; }
.dir-a .view.entering .a-lista > *:nth-child(4), .dir-a .view.entering .a-col > *:nth-child(4) { animation-delay: .12s; }
.dir-a .view.entering .a-lista > *:nth-child(5), .dir-a .view.entering .a-col > *:nth-child(5) { animation-delay: .16s; }
.dir-a .view.entering .a-lista > *:nth-child(6), .dir-a .view.entering .a-col > *:nth-child(6) { animation-delay: .2s; }
@keyframes a-neon { 0%, 20%, 45% { opacity: .15; } 10%, 30%, 60%, 100% { opacity: 1; } }
@keyframes a-taglio { from { opacity: 0; translate: -60px 0; } to { opacity: 1; translate: 0 0; } }
.dir-a.ridotto .view.entering * { animation: none !important; }
.dir-a.ridotto .ins.is-hot { animation: none; }

/* avvio */
.dir-a .a-intro { display: flex; flex-direction: column; justify-content: center; padding-left: 120px; gap: 40px; }
.dir-a .a-logo { transform: skewX(-8deg) rotate(-4deg); transform-origin: left center; width: max-content; }
.dir-a .a-logo .l1 { display: block; font: 900 270px/.8 var(--disp); color: transparent; -webkit-text-stroke: 5px var(--lime); text-shadow: 0 0 40px rgba(200,255,46,.5); }
.dir-a .a-logo .l2 { display: block; font: 900 330px/.8 var(--disp); color: var(--gesso); text-shadow: 8px 8px 0 var(--mag); margin-top: 6px; }
.dir-a .a-logo .tubo { display: block; height: 14px; width: 86%; margin-top: 26px; border-radius: 7px; background: var(--mag); box-shadow: 0 0 26px var(--mag), 0 0 6px #fff inset; }
.dir-a .a-intro .frase { font-size: 40px; color: var(--gesso); }
.dir-a .a-intro .tocca { font: 700 28px var(--testo); letter-spacing: .2em; text-transform: uppercase; color: var(--muto); animation: a-batti 1.6s infinite; }

/* collega il telefono */
.dir-a .a-collega .a-col { position: absolute; left: 96px; top: 150px; width: 780px; display: flex; flex-direction: column; gap: 34px; }
.dir-a .a-collega .tit { font-size: 168px; }
.dir-a .a-passi { list-style: none; margin: 8px 0 0; padding: 0; display: flex; flex-direction: column; gap: 16px; }
.dir-a .a-passi li { display: flex; align-items: center; gap: 24px; font: 600 40px/1.1 var(--testo); color: var(--muto); }
.dir-a .a-passi li b { flex: none; width: 70px; height: 70px; display: grid; place-items: center; transform: skewX(var(--sk)); border: 3px solid rgba(242,242,238,.2); font: 900 44px/1 var(--disp); }
.dir-a .a-passi li b > * { transform: skewX(12deg); }
.dir-a .a-passi li.ora { color: var(--gesso); }
.dir-a .a-passi li.ora b { border-color: var(--lime); color: var(--lime); box-shadow: 0 0 22px rgba(200,255,46,.5); }
.dir-a .a-passi li.fatto { color: var(--cia); }
.dir-a .a-passi li.fatto b { border-color: var(--cia); background: var(--cia); color: var(--asf); }
.dir-a .a-passi li.fatto b .ico { width: 40px; height: 40px; stroke-width: 3; }
.dir-a .a-link { align-self: flex-start; font: 600 30px var(--testo); color: var(--muto); border-bottom: 2px solid rgba(154,159,172,.5); padding: 10px 0; }
.dir-a .a-link.is-hot { color: var(--lime); border-color: var(--lime); }
.dir-a .a-qr { position: absolute; left: 930px; top: 250px; display: flex; flex-direction: column; align-items: flex-start; gap: 26px; }
.dir-a .a-qr-card { padding: 18px; background: var(--gesso); transform: rotate(3deg); box-shadow: 0 0 0 4px var(--lime), 0 0 50px rgba(200,255,46,.4), 14px 14px 0 var(--mag); }
.dir-a .a-qr .nastro { margin-left: 40px; }
.dir-a .a-eccoti { position: absolute; left: 900px; top: 360px; font: 900 220px/.8 var(--disp); color: var(--lime); transform: skewX(-8deg) rotate(-4deg);
  text-shadow: 0 0 40px rgba(200,255,46,.6), 8px 8px 0 var(--mag); animation: a-neon .5s steps(5, end) 1; }

/* menu */
.dir-a .a-menu .a-lista { position: absolute; left: 110px; top: 196px; display: flex; flex-direction: column; align-items: flex-start; gap: 20px; }
.dir-a .a-menu .a-lista .sep { height: 6px; }
.dir-a .a-sistema { position: absolute; left: 110px; bottom: 70px; display: flex; gap: 22px; }
.dir-a .a-tondo { display: inline-flex; align-items: center; gap: 14px; height: 74px; padding: 0 26px 0 18px; border-radius: 40px; border: 3px solid rgba(242,242,238,.18);
  font: 700 30px/1 var(--testo); letter-spacing: .06em; text-transform: uppercase; color: var(--gesso); background: rgba(23,25,32,.8); }
.dir-a .a-tondo .ico { width: 38px; height: 38px; }
.dir-a .a-tondo.is-hot { border-color: var(--cia); color: var(--cia); box-shadow: 0 0 24px rgba(41,227,255,.5); }
.dir-a .a-codice { position: absolute; right: 96px; bottom: 70px; font: 600 30px var(--testo); color: var(--muto); padding: 10px 0; border-bottom: 2px solid rgba(154,159,172,.4); }
.dir-a .a-codice.is-hot { color: var(--lime); border-color: var(--lime); }

/* personaggio */
.dir-a .a-pers .a-col { position: absolute; left: 96px; top: 140px; width: 760px; display: flex; flex-direction: column; gap: 22px; }
.dir-a .a-pers-nome { font: 900 200px/.82 var(--disp); text-transform: uppercase; color: var(--c, var(--gesso)); text-shadow: 0 0 40px color-mix(in srgb, var(--c) 45%, transparent), 6px 6px 0 rgba(0,0,0,.6); margin-top: 26px; }
.dir-a .a-pers .nastro { align-self: flex-start; }
.dir-a .a-pers .frase { color: var(--muto); font-size: 32px; }
.dir-a .a-griglia { position: absolute; left: 96px; right: 96px; bottom: 60px; display: flex; gap: 12px; justify-content: flex-start; }
.dir-a .a-tile { position: relative; width: 142px; height: 184px; flex: none; clip-path: polygon(18% 0, 100% 0, 82% 100%, 0 100%); background: var(--cem); }
.dir-a .a-tile img { position: absolute; left: 4px; top: 4px; width: calc(100% - 8px); height: calc(100% - 8px); object-fit: cover; clip-path: polygon(18% 0, 100% 0, 82% 100%, 0 100%);
  filter: grayscale(.7) brightness(.62) contrast(1.1); transition: filter .15s; }
.dir-a .a-tile span { position: absolute; left: 22px; right: 10px; bottom: 10px; font: 800 28px/1 var(--disp); text-transform: uppercase; color: var(--gesso); text-shadow: 0 2px 6px #000; }
.dir-a .a-tile.sel { background: var(--c); }
.dir-a .a-tile.is-hot { background: var(--lime); }
.dir-a .a-tile.is-hot img { filter: none; }
.dir-a .a-p2 { position: absolute; right: 96px; top: 150px; color: var(--mag); font: 800 40px var(--disp); text-transform: uppercase; }

/* pronti */
.dir-a .a-pronti .a-col { position: absolute; left: 96px; top: 140px; width: 880px; display: flex; flex-direction: column; gap: 30px; }
.dir-a .a-pronti .tit { font-size: 160px; }
.dir-a .a-chips { display: flex; flex-wrap: wrap; gap: 14px 16px; }
.dir-a .a-via { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; margin-top: 6px; }
.dir-a .a-via .ins.grande .nome { font-size: 120px; }
.dir-a .a-via .ins.grande { height: 150px; }
.dir-a .motivo { font: 600 32px var(--testo); color: var(--aran); }
.dir-a .a-targa { position: absolute; top: 150px; display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
.dir-a .a-targa .ruolo { font: 700 26px/1 var(--testo); letter-spacing: .2em; text-transform: uppercase; background: var(--lime); color: var(--asf); padding: 8px 14px; transform: skewX(var(--sk)); }
.dir-a .a-targa.loro .ruolo { background: var(--mag); color: var(--gesso); }
.dir-a .a-targa b { font: 900 84px/.9 var(--disp); text-transform: uppercase; text-shadow: 0 4px 18px rgba(0,0,0,.7); }
.dir-a .a-targa .ok { display: inline-flex; gap: 10px; align-items: center; font: 700 28px var(--testo); color: var(--cia); letter-spacing: .06em; text-transform: uppercase; text-shadow: 0 2px 8px #000; }
.dir-a .a-targa .ok .ico { width: 32px; height: 32px; stroke-width: 3; }
.dir-a .a-targa .attesa { color: var(--aran); }
.dir-a .a-targa.me { left: 1060px; }
.dir-a .a-targa.loro { left: 1500px; }
.dir-a .a-vs { position: absolute; left: 1380px; top: 470px; font: 900 150px/1 var(--disp); color: transparent; -webkit-text-stroke: 4px var(--gesso); transform: skewX(-10deg); opacity: .9; }
.dir-a .a-invito { display: flex; flex-direction: column; gap: 18px; padding: 26px 30px; border: 3px solid rgba(41,227,255,.4); background: rgba(13,14,18,.75); transform: skewX(-4deg); }
.dir-a .a-invito > * { transform: skewX(4deg); }
.dir-a .a-invito .link { font: 800 58px/1 var(--disp); color: var(--gesso); letter-spacing: .01em; }
.dir-a .a-invito .riga { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
.dir-a .a-invito .codice { font: 600 30px var(--testo); color: var(--muto); }
.dir-a .a-invito .codice b { color: var(--gesso); letter-spacing: .1em; }
.dir-a .a-amico { display: flex; align-items: center; gap: 14px; font: 700 32px var(--testo); color: var(--aran); }
.dir-a .a-amico.ok { color: var(--cia); }
.dir-a .a-amico i { width: 14px; height: 14px; border-radius: 50%; background: currentColor; box-shadow: 0 0 10px currentColor; animation: a-batti 1.4s infinite; }
.dir-a .a-p2box { display: flex; gap: 24px; align-items: center; }
.dir-a .a-p2box .qr { box-shadow: 0 0 0 3px var(--mag); }

/* partita */
.dir-a .a-tabellone { position: absolute; left: 96px; top: 60px; display: grid; grid-template-columns: auto; background: rgba(13,14,18,.86); border: 2px solid rgba(242,242,238,.14); min-width: 640px; }
.dir-a .a-tabellone .r { display: grid; grid-template-columns: 16px 74px 1fr 70px 96px; align-items: center; height: 74px; gap: 12px; padding: 0 0 0 16px; border-left: 8px solid var(--lime); }
.dir-a .a-tabellone .r.loro { border-left-color: var(--mag); border-top: 2px solid rgba(242,242,238,.1); }
.dir-a .a-tabellone .dot { width: 14px; height: 14px; border-radius: 50%; }
.dir-a .a-tabellone .serve .dot { background: var(--lime); box-shadow: 0 0 12px var(--lime); }
.dir-a .a-tabellone .chi { font: 700 26px/1 var(--testo); letter-spacing: .14em; color: var(--muto); text-transform: uppercase; }
.dir-a .a-tabellone b { font: 800 48px/1 var(--disp); text-transform: uppercase; white-space: nowrap; }
.dir-a .a-tabellone .g { font: 800 48px/1 var(--disp); text-align: center; color: var(--muto); font-variant-numeric: tabular-nums; }
.dir-a .a-tabellone .pt { font: 900 56px/74px var(--disp); text-align: center; background: var(--gesso); color: var(--asf); height: 100%; font-variant-numeric: tabular-nums; }
.dir-a .a-tabellone .r.loro .pt { background: var(--cem); color: var(--gesso); }
.dir-a .a-tabellone .nota { position: absolute; left: 100%; top: 0; height: 74px; display: flex; align-items: center; padding: 0 22px; background: var(--aran); color: var(--asf); font: 800 36px var(--disp); text-transform: uppercase; }
.dir-a .a-servizio { position: absolute; left: 96px; top: 228px; font: 700 28px var(--testo); letter-spacing: .14em; text-transform: uppercase; color: var(--lime); }
.dir-a .a-pausa { position: absolute; right: 96px; top: 60px; display: inline-flex; align-items: center; gap: 12px; height: 74px; padding: 0 26px; border: 3px solid rgba(242,242,238,.2);
  background: rgba(13,14,18,.7); font: 700 28px var(--testo); letter-spacing: .12em; text-transform: uppercase; transform: skewX(var(--sk)); }
.dir-a .a-pausa > * { transform: skewX(12deg); }
.dir-a .a-pausa .ico { width: 32px; height: 32px; stroke-width: 3; }
.dir-a .a-super { position: absolute; left: 50%; bottom: 58px; width: 760px; margin-left: -380px; display: grid; grid-template-columns: auto 1fr; gap: 10px 22px; align-items: center; }
.dir-a .a-super .etic { margin: 0; color: var(--gesso); }
.dir-a .a-super .tubo { height: 26px; border-radius: 13px; background: rgba(242,242,238,.1); border: 2px solid rgba(242,242,238,.18); overflow: hidden; }
.dir-a .a-super .tubo i { display: block; height: 100%; background: var(--lime); box-shadow: 0 0 18px var(--lime); border-radius: 13px; transition: width .4s; }
.dir-a .a-super .msg { grid-column: 1 / -1; text-align: center; font: 900 40px var(--disp); text-transform: uppercase; color: var(--mag); min-height: 40px; text-shadow: 0 0 18px rgba(255,45,135,.7); }
.dir-a .a-super.pronto .tubo i { background: var(--mag); box-shadow: 0 0 24px var(--mag); animation: a-batti .6s infinite; }
.dir-a .a-msg { position: absolute; left: 50%; top: 40%; transform: translate(-50%, -50%) skewX(-10deg) rotate(-4deg); font: 900 190px/.85 var(--disp); text-transform: uppercase;
  white-space: nowrap; color: var(--lime); text-shadow: 0 0 40px rgba(200,255,46,.55), 8px 8px 0 var(--asf); animation: a-colpo .32s cubic-bezier(.2,1.6,.4,1) both; }
.dir-a .a-msg.punto-loro, .dir-a .a-msg.game-loro, .dir-a .a-msg.sconfitta { color: var(--mag); text-shadow: 0 0 40px rgba(255,45,135,.55), 8px 8px 0 var(--asf); }
.dir-a .a-msg.super { color: var(--gesso); -webkit-text-stroke: 4px var(--mag); font-size: 240px; text-shadow: 0 0 60px var(--mag), 10px 10px 0 var(--mag); }
.dir-a .a-msg.perfetto { font-size: 96px; top: 30%; color: var(--cia); text-shadow: 0 0 30px rgba(41,227,255,.6), 5px 5px 0 var(--asf); }
@keyframes a-colpo { from { opacity: 0; scale: 1.6; } to { opacity: 1; scale: 1; } }
.tv.dir-a.aura-on::after { content: ""; position: absolute; inset: 0; z-index: 40; pointer-events: none; box-shadow: inset 0 0 0 12px var(--mag), inset 0 0 160px rgba(255,45,135,.6); animation: a-aura 1.6s ease-out both; }
.tv.dir-a.aura-on .view { animation: a-scuoti .36s linear; }
@keyframes a-aura { 0% { opacity: 0; } 12% { opacity: 1; } 100% { opacity: 0; } }
@keyframes a-scuoti { 20% { translate: -10px 4px; } 40% { translate: 8px -6px; } 60% { translate: -6px 2px; } 80% { translate: 4px 0; } }
.tv.dir-a.ridotto.aura-on .view { animation: none; }

/* pausa */
.dir-a .a-pausa-ov { position: absolute; inset: 0; background: repeating-linear-gradient(-12deg, rgba(13,14,18,.9) 0 26px, rgba(18,20,26,.9) 26px 52px); }
.dir-a .a-pausa-ov .a-col { position: absolute; left: 110px; top: 140px; display: flex; flex-direction: column; gap: 22px; align-items: flex-start; }
.dir-a .a-pausa-ov .tit { font-size: 200px; margin-bottom: 20px; }
.dir-a .a-mini { position: absolute; right: 96px; top: 70px; font: 800 44px var(--disp); text-transform: uppercase; color: var(--muto); }
.dir-a .a-mini b { color: var(--gesso); }

/* fine */
.dir-a .a-fine .a-col { position: absolute; left: 96px; top: 120px; width: 760px; display: flex; flex-direction: column; gap: 26px; }
.dir-a .a-fine .tit { font-size: 176px; }
.dir-a .a-fine.perso .tit em { color: var(--mag); text-shadow: 0 0 26px rgba(255,45,135,.45); }
.dir-a .a-ris { display: flex; align-items: baseline; gap: 22px; font: 900 120px/1 var(--disp); font-variant-numeric: tabular-nums; }
.dir-a .a-ris i { font-style: normal; color: var(--muto); }
.dir-a .a-ris span { font: 700 28px var(--testo); letter-spacing: .14em; text-transform: uppercase; color: var(--muto); margin-left: 12px; }
.dir-a .a-stat { list-style: none; margin: 0; padding: 0; display: flex; gap: 14px; flex-wrap: wrap; }
.dir-a .a-stat li { display: flex; flex-direction: column; gap: 6px; padding: 16px 24px; border: 2px solid rgba(242,242,238,.16); background: rgba(23,25,32,.8); transform: skewX(var(--sk)); }
.dir-a .a-stat li > * { transform: skewX(12deg); }
.dir-a .a-stat b { font: 900 64px/1 var(--disp); color: var(--lime); font-variant-numeric: tabular-nums; }
.dir-a .a-stat span { font: 700 26px/1 var(--testo); letter-spacing: .1em; text-transform: uppercase; color: var(--muto); }
.dir-a .a-xp { display: grid; grid-template-columns: auto 1fr auto; gap: 18px; align-items: center; font: 700 30px var(--testo); text-transform: uppercase; letter-spacing: .08em; }
.dir-a .a-xp .tubo { height: 22px; border-radius: 11px; background: rgba(242,242,238,.1); overflow: hidden; }
.dir-a .a-xp .tubo i { display: block; height: 100%; width: var(--a); background: var(--cia); box-shadow: 0 0 16px var(--cia); border-radius: 11px; animation: a-xp 1.4s .5s cubic-bezier(.2,.8,.2,1) both; }
.dir-a .a-xp b { color: var(--cia); font: 900 44px var(--disp); }
@keyframes a-xp { from { width: var(--da); } to { width: var(--a); } }
.dir-a .a-azioni { display: flex; gap: 20px; align-items: center; margin-top: 4px; }
.dir-a .a-azioni .ins.grande { height: 140px; }
.dir-a .a-azioni .ins.grande .nome { font-size: 110px; }
.dir-a .a-classifica { position: absolute; right: 96px; top: 150px; width: 470px; }
.dir-a .a-classifica ol { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.dir-a .a-classifica li { display: grid; grid-template-columns: 56px 1fr auto; align-items: center; height: 66px; padding: 0 20px; background: rgba(23,25,32,.85); border-left: 6px solid rgba(242,242,238,.2); font: 700 32px var(--testo); }
.dir-a .a-classifica li .n { font: 900 40px var(--disp); color: var(--muto); }
.dir-a .a-classifica li .pt { font: 800 36px var(--disp); font-variant-numeric: tabular-nums; }
.dir-a .a-classifica li.tu { border-left-color: var(--lime); background: rgba(40,48,18,.9); color: var(--lime); }
.dir-a .a-classifica li.tu .n { color: var(--lime); }
.dir-a .a-classifica .gap { height: 14px; background: none; border: 0; }

/* altre voci */
.dir-a .a-altro .a-col { position: absolute; left: 96px; top: 150px; width: 820px; display: flex; flex-direction: column; gap: 30px; align-items: flex-start; }

/* schermata VS */
.dir-a .a-vs-schermo { position: absolute; inset: 0; z-index: 45; overflow: hidden; background: var(--asf); }
.dir-a .a-vs-schermo .meta { position: absolute; top: -10%; bottom: -10%; width: 62%; display: flex; flex-direction: column; justify-content: center; gap: 18px; padding: 0 9%; }
.dir-a .a-vs-schermo .sx { left: -6%; background: var(--lime); color: var(--asf); transform: skewX(-12deg); align-items: flex-start; animation: a-entra-sx .42s cubic-bezier(.2,1.2,.4,1) both; }
.dir-a .a-vs-schermo .dx { right: -6%; background: var(--mag); color: var(--gesso); transform: skewX(-12deg); align-items: flex-end; text-align: right; animation: a-entra-dx .42s .08s cubic-bezier(.2,1.2,.4,1) both; }
.dir-a .a-vs-schermo .meta > * { transform: skewX(12deg); }
.dir-a .a-vs-schermo img { width: 300px; height: 300px; object-fit: cover; border: 8px solid currentColor; filter: contrast(1.1); }
.dir-a .a-vs-schermo b { font: 900 170px/.85 var(--disp); text-transform: uppercase; }
.dir-a .a-vs-schermo span { font: 800 40px var(--testo); letter-spacing: .2em; text-transform: uppercase; }
.dir-a .a-vs-schermo .vs { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) skewX(-10deg); font: 900 300px/1 var(--disp); color: var(--asf);
  -webkit-text-stroke: 8px var(--gesso); text-shadow: 0 0 60px rgba(0,0,0,.6); animation: a-colpo .3s .38s cubic-bezier(.2,1.6,.4,1) both; }
.dir-a .a-vs-schermo.via { opacity: 0; transition: opacity .28s; }
@keyframes a-entra-sx { from { translate: -100% 0; } to { translate: 0 0; } }
@keyframes a-entra-dx { from { translate: 100% 0; } to { translate: 0 0; } }

/* ---------- telefono ---------- */
#phone.dir-a { background: var(--asf); color: var(--gesso); font-family: var(--testo); }
.dir-a .t { position: absolute; inset: 0; display: flex; flex-direction: column; padding: 48px 18px 20px; gap: 14px; }
.dir-a .t-top { display: flex; align-items: center; justify-content: space-between; }
.dir-a .t-logo { font: 900 22px/.85 var(--disp); text-transform: uppercase; transform: skewX(-8deg); }
.dir-a .t-logo span { color: transparent; -webkit-text-stroke: 1px var(--lime); }
.dir-a .t-chip { display: inline-flex; align-items: center; gap: 6px; font: 700 12px var(--testo); letter-spacing: .12em; text-transform: uppercase; color: var(--cia); border: 1.5px solid rgba(41,227,255,.5); padding: 5px 9px; transform: skewX(var(--sk)); }
.dir-a .t-chip > * { transform: skewX(12deg); }
.dir-a .t-chip i { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
.dir-a .t-tit { font: 900 46px/.88 var(--disp); text-transform: uppercase; margin: 6px 0 0; }
.dir-a .t-tit em { font-style: normal; color: var(--lime); }
.dir-a .t-frase { font: 600 16px/1.3 var(--testo); color: var(--muto); margin: 0; }
.dir-a .t-mirino { flex: 1; position: relative; border-radius: 6px; background: radial-gradient(circle at 50% 45%, #1d2029, #0b0c10); overflow: hidden; }
.dir-a .t-mirino::before, .dir-a .t-mirino::after { content: ""; position: absolute; inset: 22%; border: 3px solid var(--lime); clip-path: polygon(0 0, 25% 0, 25% 4%, 4% 4%, 4% 25%, 0 25%, 0 75%, 4% 75%, 4% 96%, 25% 96%, 25% 100%, 75% 100%, 75% 96%, 96% 96%, 96% 75%, 100% 75%, 100% 25%, 96% 25%, 96% 4%, 75% 4%, 75% 0); }
.dir-a .t-mirino::after { inset: 22%; border: 0; height: 3px; top: 22%; background: var(--lime); box-shadow: 0 0 12px var(--lime); clip-path: none; animation: a-scan 1.8s ease-in-out infinite alternate; }
@keyframes a-scan { to { top: 78%; } }
.dir-a .t-btn { height: 60px; display: flex; align-items: center; justify-content: center; gap: 10px; background: var(--lime); color: var(--asf); font: 900 26px var(--disp); text-transform: uppercase; transform: skewX(var(--sk)); }
.dir-a .t-btn > * { transform: skewX(12deg); }
.dir-a .t-btn.sec { background: transparent; color: var(--gesso); border: 2px solid rgba(242,242,238,.25); height: 54px; font-size: 22px; }
.dir-a .t-btn .ico { width: 22px; height: 22px; stroke-width: 2.6; }
.dir-a .t-attiva { flex: 1; display: grid; place-items: center; }
.dir-a .t-attiva button { width: 190px; height: 190px; border-radius: 50%; background: var(--lime); color: var(--asf); font: 900 40px var(--disp); text-transform: uppercase;
  box-shadow: 0 0 0 10px rgba(200,255,46,.15), 0 0 50px rgba(200,255,46,.5); animation: a-respiro 1.8s ease-in-out infinite; }
@keyframes a-respiro { 50% { box-shadow: 0 0 0 22px rgba(200,255,46,.08), 0 0 70px rgba(200,255,46,.6); } }
.dir-a .t-pad { flex: 1; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; border: 2px solid rgba(200,255,46,.45);
  background: repeating-linear-gradient(-12deg, rgba(200,255,46,.03) 0 14px, transparent 14px 28px); text-align: center; touch-action: none; cursor: pointer; }
.dir-a .t-pad .mir { width: 84px; height: 84px; border-radius: 50%; border: 4px solid var(--lime); box-shadow: 0 0 22px rgba(200,255,46,.6); position: relative; }
.dir-a .t-pad .mir::after { content: ""; position: absolute; left: 50%; top: 50%; width: 12px; height: 12px; margin: -6px; border-radius: 50%; background: var(--lime); }
.dir-a .t-pad b { font: 900 34px var(--disp); text-transform: uppercase; color: var(--lime); }
.dir-a .t-pad small { font: 600 14px/1.35 var(--testo); color: var(--muto); max-width: 200px; }
.dir-a .t-pad.premuto { background: rgba(200,255,46,.14); }
.dir-a .t-pad.colpo { border-color: rgba(255,45,135,.55); background: repeating-linear-gradient(-12deg, rgba(255,45,135,.05) 0 14px, transparent 14px 28px); }
.dir-a .t-pad.colpo b { color: var(--mag); font-size: 44px; }
.dir-a .t-pad.colpo .ico { width: 80px; height: 80px; color: var(--mag); stroke-width: 2; }
#phone.dir-a.swing .t-pad.colpo { animation: a-swing .3s ease-out; }
@keyframes a-swing { 0% { background-color: rgba(255,45,135,.5); } 100% { background-color: transparent; } }
.dir-a .t-riga { display: flex; gap: 10px; }
.dir-a .t-riga > * { flex: 1; }
.dir-a .t-super { display: grid; gap: 6px; }
.dir-a .t-super span { font: 700 12px var(--testo); letter-spacing: .14em; text-transform: uppercase; color: var(--muto); }
.dir-a .t-super div { height: 10px; border-radius: 5px; background: rgba(242,242,238,.1); overflow: hidden; }
.dir-a .t-super i { display: block; height: 100%; background: var(--lime); }
.dir-a .t-super.pronto i { background: var(--mag); }
.dir-a .t-super.pronto span { color: var(--mag); }
.dir-a .t-punti { font: 800 22px var(--disp); text-transform: uppercase; color: var(--muto); }
.dir-a .t-punti b { color: var(--gesso); }
`;

const passiCollega = s => {
  const ora = { scan: 0, attiva: 1, punta: 2, pronto: 3 }[s.tel] ?? 0;
  return ['Inquadra il QR', 'Tocca «Attiva»', 'Punta la TV e tocca'].map((t, i) => ({ t, stato: i < ora ? 'fatto' : i === ora ? 'ora' : 'dopo' }));
};
const logo = '<div class="logo-s"><span>Super</span><b>Shot</b></div>';
const statoTel = v => `<div class="stato"><i></i>${v.icona('telefono')}<span>Telefono pronto</span></div>`;

const views = {
  intro: v => `<section class="a-intro">
    <div class="a-logo"><span class="l1">Super</span><span class="l2">Shot</span><i class="tubo"></i></div>
    <p class="frase">Il tennis si gioca col telefono.</p>
    <span class="tocca">Tocca per iniziare</span>
  </section>`,

  collega: v => {
    const pronto = v.s.tel === 'pronto';
    return `<section class="a-collega">
      <div class="a-col">
        <span class="kick">Il telefono è il telecomando</span>
        <h1 class="tit">Prendi<br><em>il telefono</em></h1>
        <ol class="a-passi">${passiCollega(v.s).map((p, i) => `<li class="${p.stato}"><b><span>${p.stato === 'fatto' ? v.icona('check') : i + 1}</span></b>${v.esc(p.t)}</li>`).join('')}</ol>
        ${pronto ? '' : '<button class="a-link" data-t="senza" data-act="senza-telefono">Senza telefono? Usa mouse e tastiera</button>'}
      </div>
      ${pronto ? '<div class="a-eccoti">Eccoti!</div>' : `<div class="a-qr"><div class="a-qr-card">${v.qr(400, '#0D0E12', '#F2F2EE')}</div><span class="nastro">oppure apri supershot.gg</span></div>`}
    </section>`;
  },

  menu: v => `<section class="a-menu">
    ${logo}${statoTel(v)}
    <nav class="a-lista" aria-label="Menu">
      <button class="ins grande" data-t="gioca" data-act="${v.menu.gioca.act}" data-primo>${v.icona('gioca')}<span class="nome">Gioca</span><span class="sotto">${v.menu.gioca.sotto}</span></button>
      ${v.menu.modi.map(m => `<button class="ins" data-t="${m.id}" data-act="${m.act}">${v.icona(m.icona)}<span class="nome">${v.esc(m.nome)}</span><span class="sotto">${v.esc(m.sotto)}</span></button>`).join('')}
      ${v.menu.altre.map(m => `<button class="ins piccola" data-t="${m.id}" data-act="${m.act}">${v.icona(m.icona)}<span class="nome">${v.esc(m.nome)}</span><span class="sotto">${v.esc(m.sotto)}</span></button>`).join('')}
    </nav>
    <div class="a-sistema">${v.menu.sistema.map(m => `<button class="a-tondo" data-t="${m.id}" data-act="${m.act}">${v.icona(m.icona)}<span>${v.esc(m.nome)}</span></button>`).join('')}</div>
    <button class="a-codice" data-t="codice" data-act="modo:friend">Hai un codice? Entra nella sfida</button>
  </section>`,

  personaggio: v => `<section class="a-pers">
    ${statoTel(v)}
    <div class="a-col">
      <span class="kick">${v.s.modo === 'friend' ? 'Sfida un amico' : v.s.modo === 'split' ? 'In due qui · Giocatore 1' : 'Contro il computer'}</span>
      <h1 class="tit">Chi sei?</h1>
      <div class="a-pers-nome" style="--c:${v.vis.colore}">${v.esc(v.vis.nome)}</div>
      <span class="nastro">${v.esc(v.vis.motto)}</span>
      <p class="frase">Punta un personaggio per vederlo, tocca per sceglierlo.</p>
    </div>
    <div class="a-griglia">${v.P.map(c => `<button class="a-tile ${c.id === v.s.me ? 'sel' : ''}" style="--c:${c.colore}" data-t="c-${c.id}" data-act="char:${c.id}" data-hover="char:${c.id}" ${c.id === v.s.me ? 'data-primo' : ''}><img src="media/${c.id}.webp" alt=""><span>${v.esc(c.nome)}</span></button>`).join('')}</div>
    ${v.s.modo === 'split' ? '<div class="a-p2">Il Giocatore 2 sceglie col suo telefono</div>' : ''}
  </section>`,

  pronti: v => {
    const s = v.s;
    const amico = s.modo === 'friend';
    const statoAmico = { attesa: ['In attesa…', ''], entrato: ['Giuli_10 è entrata · prepara la racchetta', ''], pronto: ['Giuli_10 è pronta', 'ok'] }[s.amico];
    const sinistra = amico ? `
      <div class="a-invito">
        <span class="etic">Invita un amico</span>
        <span class="link">${v.esc(v.invito.link)}</span>
        <div class="riga">
          <button class="chip" data-t="copia" data-act="copia"><span>${v.icona('copia')} Copia link</span></button>
          <button class="chip" data-t="condividi" data-act="condividi"><span>${v.icona('condividi')} Condividi</span></button>
          <span class="codice">Codice <b>${v.esc(v.invito.codice)}</b></span>
        </div>
        <div class="a-amico ${statoAmico[1]}"><i></i>${v.esc(statoAmico[0])}</div>
      </div>` : s.modo === 'split' ? `
      <div>
        <span class="etic">Giocatore 2</span>
        <div class="a-p2box">${v.qr(150, '#0D0E12', '#F2F2EE')}<p class="frase" style="font-size:32px">Inquadra con il secondo telefono.<br><span style="color:var(--cia)">Collegato · pronto</span></p></div>
      </div>` : `
      <div>
        <span class="etic">Avversario</span>
        <div class="a-chips">${v.LIVELLI.map(l => `<button class="chip ${l.id === s.livello ? 'sel' : ''}" data-t="l-${l.id}" data-act="livello:${l.id}"><span>${v.esc(l.nome)}</span></button>`).join('')}</div>
      </div>`;
    const loroNome = amico ? (s.amico === 'attesa' ? 'In arrivo' : 'Giuli_10') : v.cpu.nome;
    const loroStato = amico ? (s.amico === 'pronto' ? `<span class="ok">${v.icona('check')} Pronta</span>` : `<span class="ok attesa">${s.amico === 'attesa' ? 'Link inviato' : 'Prepara la racchetta'}</span>`)
      : s.modo === 'split' ? `<span class="ok">${v.icona('check')} Pronto</span>` : `<span class="ok">${v.esc(v.livello.nome)}</span>`;
    return `<section class="a-pronti">
      <div class="a-col">
        <span class="kick">${amico ? 'Sfida un amico' : s.modo === 'split' ? 'In due qui' : 'Contro il computer'}</span>
        <h1 class="tit">Pronti?</h1>
        ${sinistra}
        <div>
          <span class="etic">Quanto dura</span>
          <div class="a-chips">${v.DURATE.map(d => `<button class="chip ${d.id === s.durata ? 'sel' : ''}" data-t="d-${d.id}" data-act="durata:${d.id}"><span>${v.esc(d.nome)}</span></button>`).join('')}</div>
        </div>
        <div class="a-via">
          <button class="ins grande" data-t="via" data-act="inizia" ${v.pronto ? 'data-primo' : 'aria-disabled="true"'}>${v.icona('gioca')}<span class="nome">Si gioca</span></button>
          ${v.pronto ? '' : `<span class="motivo">${v.esc(v.motivo)}</span>`}
        </div>
      </div>
      <div class="a-targa me"><span class="ruolo">Tu</span><b>${v.esc(v.me.nome)}</b><span class="ok">${v.icona('check')} Telefono pronto</span></div>
      <div class="a-targa loro"><span class="ruolo">${v.esc(v.avversario)}</span><b>${v.esc(loroNome)}</b>${loroStato}</div>
      <div class="a-vs">VS</div>
    </section>`;
  },

  partita: v => {
    const m = v.m || { game: [0, 0], serve: 0, super: 0 };
    const [p0, p1, nota] = v.punteggio;
    const pronto = m.superPronto;
    return `<section class="a-hud">
      <div class="a-tabellone" role="group" aria-label="Punteggio">
        <div class="r me ${m.serve === 0 ? 'serve' : ''}"><i class="dot"></i><span class="chi">Tu</span><b>${v.esc(v.me.nome)}</b><span class="g">${m.game[0]}</span><span class="pt">${p0}</span></div>
        <div class="r loro ${m.serve === 1 ? 'serve' : ''}"><i class="dot"></i><span class="chi">${v.s.modo === 'cpu' ? 'Cpu' : 'Avv'}</span><b>${v.esc(v.s.modo === 'friend' ? 'Giuli_10' : v.cpu.nome)}</b><span class="g">${m.game[1]}</span><span class="pt">${p1}</span></div>
        ${nota ? `<div class="nota">${nota}</div>` : ''}
      </div>
      <div class="a-servizio">${m.serve === 0 ? 'Servi tu' : 'Serve l’avversario'}</div>
      <button class="a-pausa" data-t="pausa" data-act="pausa">${v.icona('pausa')}<span>Pausa</span></button>
      <div class="a-super ${pronto ? 'pronto' : ''}"><span class="etic">Super Shot</span><div class="tubo"><i style="width:${Math.round((pronto ? 1 : m.super)*100)}%"></i></div><span class="msg">${pronto ? 'Pronto · colpisci forte' : ''}</span></div>
      ${m.messaggio ? `<div class="a-msg ${m.messaggio.tipo}">${v.esc(m.messaggio.testo)}</div>` : ''}
    </section>`;
  },

  pausa: v => {
    const m = v.m || { game: [0, 0] }; const [p0, p1] = v.punteggio;
    return `<section class="a-pausa-ov">
      <div class="a-col">
        <h1 class="tit">Pausa</h1>
        ${v.s.lascia ? `
          <p class="frase">Lasci la partita? Il punteggio si perde.</p>
          <button class="ins rosso" data-t="si" data-act="lascia-si">${v.icona('esci')}<span class="nome">Sì, lascia</span></button>
          <button class="ins" data-t="no" data-act="lascia-no" data-primo>${v.icona('gioca')}<span class="nome">No, resto</span></button>` : `
          <button class="ins grande" data-t="riprendi" data-act="riprendi" data-primo>${v.icona('gioca')}<span class="nome">Riprendi</span></button>
          <button class="ins" data-t="schermo" data-act="schermo-intero">${v.icona('schermo')}<span class="nome">Schermo intero</span></button>
          <button class="ins rosso" data-t="lascia" data-act="lascia">${v.icona('esci')}<span class="nome">Lascia la partita</span></button>`}
      </div>
      <div class="a-mini">Tu <b>${m.game[0]}–${m.game[1]}</b> · ${p0}–${p1}</div>
    </section>`;
  },

  fine: v => {
    const f = v.fine || { vinto: true, game: [1, 0], colpi: 0, superFatti: 0, kmhMax: 0, xp: { livello: 7, prima: .4, dopo: .8, guadagno: 120 } };
    const top = v.classifica.slice(0, 5); const tu = v.classifica.find(r => r.tu);
    const righe = top.some(r => r.tu) ? top : [...top, null, tu];
    return `<section class="a-fine ${f.vinto ? 'vinto' : 'perso'}">
      <div class="a-col">
        <span class="kick">${v.esc(v.durata.nome)} · contro ${v.esc(v.s.modo === 'cpu' ? v.cpu.nome : v.avversario)}</span>
        <h1 class="tit">${f.vinto ? 'Hai<br><em>vinto!</em>' : 'Persa<br><em>per poco</em>'}</h1>
        <div class="a-ris"><b>${f.game[0]}</b><i>–</i><b>${f.game[1]}</b><span>game</span></div>
        <ul class="a-stat">
          <li><b>${f.colpi}</b><span>Colpi</span></li>
          <li><b>${f.superFatti}</b><span>Super Shot</span></li>
          <li><b>${f.kmhMax}</b><span>km/h max</span></li>
        </ul>
        <div class="a-xp"><span>Livello ${f.xp.livello}</span><div class="tubo"><i style="--da:${Math.round(f.xp.prima*100)}%; --a:${Math.round(f.xp.dopo*100)}%"></i></div><b>+${f.xp.guadagno}</b></div>
        <div class="a-azioni">
          <button class="ins grande" data-t="rivincita" data-act="rivincita" data-primo>${v.icona('gioca')}<span class="nome">Rivincita</span></button>
          <button class="ins" data-t="menu" data-act="menu"><span class="nome">Menu</span></button>
        </div>
      </div>
      <div class="a-classifica">
        <span class="etic">Classifica di oggi</span>
        <ol>${righe.map(r => r ? `<li class="${r.tu ? 'tu' : ''}"><span class="n">${r.pos}</span><span>${v.esc(r.nome)}</span><span class="pt">${r.punti}</span></li>` : '<li class="gap" aria-hidden="true"></li>').join('')}</ol>
      </div>
    </section>`;
  },

  altro: v => `<section class="a-altro">
    ${statoTel(v)}
    <div class="a-col">
      <span class="kick">Prossimamente</span>
      <h1 class="tit">${v.esc(v.altro.titolo)}</h1>
      <p class="frase">${v.esc(v.altro.testo)}</p>
      <button class="ins" data-t="indietro" data-act="menu" data-primo>${v.icona('indietro')}<span class="nome">Indietro</span></button>
    </div>
  </section>`,
};

const telTop = (v, chip) => `<div class="t-top"><div class="t-logo"><span>Super</span> Shot</div>${chip ? `<span class="t-chip"><span><i></i></span><span>${chip}</span></span>` : ''}</div>`;
const phone = {
  scan: v => `<div class="t">${telTop(v)}
    <h2 class="t-tit">Inquadra<br><em>il QR</em></h2>
    <p class="t-frase">Apri la fotocamera e inquadra il codice sulla TV.</p>
    <div class="t-mirino" aria-hidden="true"></div>
    <button class="t-btn" data-pact="tel:scan"><span>Simula: inquadra</span></button>
  </div>`,
  attiva: v => `<div class="t">${telTop(v, 'Collegato')}
    <h2 class="t-tit">Un tocco<br><em>e ci sei</em></h2>
    <p class="t-frase">Il gioco legge solo i movimenti del telefono. Niente fotocamera, niente dati personali.</p>
    <div class="t-attiva"><button data-pact="tel:attiva">Attiva</button></div>
  </div>`,
  punta: v => `<div class="t">${telTop(v, 'Sensori attivi')}
    <h2 class="t-tit">Punta<br><em>la TV</em></h2>
    <div class="t-pad" data-pad><span class="mir"></span><b>Tocca qui</b><small>Tieni il telefono verso lo schermo, poi tocca.</small></div>
  </div>`,
  puntatore: v => `<div class="t">${telTop(v, 'Telecomando')}
    <div class="t-pad" data-pad><span class="mir"></span><b>Tocca per scegliere</b><small>Punta la TV per muovere il mirino. Tieni premuto per ricentrarlo.</small></div>
    <div class="t-riga"><button class="t-btn sec" data-pact="indietro"><span>${v.icona('indietro')} Indietro</span></button></div>
  </div>`,
  racchetta: v => {
    const m = v.m || { super: 0, game: [0, 0] }; const [p0, p1] = v.punteggio;
    return `<div class="t">${telTop(v, 'Racchetta')}
      <div class="t-punti">Tu <b>${m.game[0]}–${m.game[1]}</b> · ${p0}–${p1}</div>
      <div class="t-pad colpo" data-pad data-pact="colpo">${v.icona('racchetta')}<b>Colpisci</b><small>Col telefono vero colpisci col gesto. Qui tocca per simularlo.</small></div>
      <div class="t-super ${m.superPronto ? 'pronto' : ''}"><span>${m.superPronto ? 'Super Shot pronto' : 'Super Shot'}</span><div><i style="width:${Math.round((m.superPronto ? 1 : m.super)*100)}%"></i></div></div>
      <button class="t-btn sec" data-pact="pausa"><span>${v.icona('pausa')} Pausa</span></button>
    </div>`;
  },
};

// schermata VS prima della partita
async function transizione({ tv, vista: v, attesa, ridotto }){
  const el = document.createElement('div'); el.className = 'a-vs-schermo';
  const loro = v.s.modo === 'friend' ? { id: v.cpu.id, nome: 'Giuli_10' } : v.cpu;
  el.innerHTML = `<div class="meta sx"><img src="media/${v.me.id}.webp" alt=""><b>${v.esc(v.me.nome)}</b><span>Tu</span></div>
    <div class="meta dx"><img src="media/${loro.id}.webp" alt=""><b>${v.esc(loro.nome)}</b><span>${v.esc(v.avversario)}</span></div><div class="vs">VS</div>`;
  tv.appendChild(el);
  await attesa(ridotto ? 500 : 1600);
  el.classList.add('via'); await attesa(ridotto ? 0 : 280); el.remove();
}

// ambiente: cortile di notte, rete metallica, insegna al neon, fari
function ambiente(THREE, { scene, bagliore }){
  const rete = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    g.strokeStyle = 'rgba(170,176,190,0.55)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 32); g.lineTo(32, 0); g.lineTo(64, 32); g.lineTo(32, 64); g.closePath(); g.stroke();
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  })();
  const mRete = (w, h) => { const t = rete.clone(); t.needsUpdate = true; t.repeat.set(w/0.6, h/0.6); return new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false }); };
  const H = 4.2;
  const recinto = [[0, -16, 22, 0], [0, 16, 22, Math.PI], [-11, 0, 32, Math.PI/2], [11, 0, 32, -Math.PI/2]];
  for (const [x, z, w, ry] of recinto){ const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), mRete(w, H)); m.position.set(x, H/2, z); m.rotation.y = ry; scene.add(m); }
  const palo = new THREE.MeshStandardMaterial({ color: '#2a2d36', metalness: .6, roughness: .4 });
  for (let x = -11; x <= 11; x += 5.5) for (const z of [-16, 16]){ const p = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, H, 8), palo); p.position.set(x, H/2, z); scene.add(p); }
  // insegna al neon sul fondo
  const insegna = (() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d');
    let fs = 170; g.textBaseline = 'middle';
    do { g.font = `900 ${fs}px "Big Shoulders Display", Impact, sans-serif`; fs -= 6; } while (g.measureText('SUPER SHOT').width > 940 && fs > 60);
    g.shadowColor = '#ff2d87'; g.shadowBlur = 30; g.strokeStyle = '#ff2d87'; g.lineWidth = 9; g.strokeText('SUPER SHOT', 40, 132);
    g.shadowBlur = 8; g.strokeStyle = '#ffd1e6'; g.lineWidth = 3; g.strokeText('SUPER SHOT', 40, 132);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.25), new THREE.MeshBasicMaterial({ map: insegna, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  neon.position.set(1.0, 3.4, -15.9); scene.add(neon);
  const tubo = (col, w, x, y, z, ry = 0, vert = false) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, w, 10), new THREE.MeshBasicMaterial({ color: col }));
    if (!vert) m.rotation.z = Math.PI/2; m.position.set(x, y, z); m.rotation.y += ry; scene.add(m);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bagliore(col), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .55 }));
    s.position.set(x, y, z); s.scale.set(vert ? 1.4 : w*1.25, vert ? w*1.25 : 1.4, 1); scene.add(s); return m;
  };
  tubo('#c8ff2e', 6, 6.5, 2.2, -15.85);
  tubo('#c8ff2e', 2.6, 9.6, 2.6, -15.85, 0, true);
  tubo('#29e3ff', 5, -8, 1.6, -15.85);
  tubo('#ff2d87', 3, -10.85, 2.4, -6, Math.PI/2, true);
  tubo('#c8ff2e', 3, 10.85, 2.0, -9, Math.PI/2, true);
  const luci = [['#ff2d87', -6, 3, -13, 14], ['#c8ff2e', 7, 2.6, -13, 10], ['#29e3ff', -8, 2.4, 8, 9]];
  const pl = luci.map(([c, x, y, z, i]) => { const l = new THREE.PointLight(c, i, 26, 1.6); l.position.set(x, y, z); scene.add(l); return l; });
  // fari agli angoli
  const faro = new THREE.MeshBasicMaterial({ color: '#fff6dd' });
  for (const [x, z] of [[-12.5, -17], [12.5, -17], [-12.5, 17], [12.5, 17]]){
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.09, .12, 10, 8), palo); p.position.set(x, 5, z); scene.add(p);
    const t = new THREE.Mesh(new THREE.BoxGeometry(1.4, .5, .3), faro); t.position.set(x*0.96, 10, z*0.97); t.lookAt(0, 0, 0); scene.add(t);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bagliore('#fff3d0'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.copy(t.position); s.scale.setScalar(5); scene.add(s);
  }
  const sp = new THREE.SpotLight('#eef2ff', 60, 50, 0.6, 0.6, 1.2); sp.position.set(0, 14, 10); sp.target.position.set(0, 0, 2); scene.add(sp, sp.target);
  // palazzi lontani con finestre
  const fin = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#0a0b10'; g.fillRect(0, 0, 64, 128);
    for (let y = 6; y < 128; y += 12) for (let x = 6; x < 64; x += 12) if (Math.random() < 0.28){ g.fillStyle = Math.random() < .7 ? '#3a3a52' : '#ffcf7a'; g.fillRect(x, y, 6, 7); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  for (let i = 0; i < 14; i++){
    const w = 6 + Math.random()*8, h = 12 + Math.random()*26, t = fin.clone(); t.needsUpdate = true; t.repeat.set(w/6, h/12);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), new THREE.MeshBasicMaterial({ map: t, fog: true }));
    b.position.set(-60 + i*9 + Math.random()*4, h/2, -50 - Math.random()*14); scene.add(b);
  }
  return { update(dt, t){ const f = Math.sin(t*23) > 0.97 ? 0.25 : 1; neon.material.opacity = f; pl[0].intensity = 14*f; } };
}

export default {
  id: 'a', nome: 'Street Arena', css, views, phone, transizione,
  tempi: { entrata: 700 },
  scena: {
    cielo: '#07080c', nebbia: { colore: '#07080c', densita: 0.022 }, luci: 'notte',
    campo: { superficie: '#26314a', fuori: '#151925', linee: '#e9ecef', rete: '#cfd3db', ruvido: 0.5, pali: '#15161b' },
    racchetta: '#C8FF2E', palla: '#E6FF3D', aura: '#FF2D87',
    durataCamera: 420, curva: 'snap', parallasse: 0.12, ambiente,
    camere: {
      intro: { pos: [-2.5, 1.0, 8.6], look: [-2.2, 1.3, 3.6], fov: 36 },
      collega: { pos: [-3.0, 1.0, 8.8], look: [-2.7, 1.3, 3.6], fov: 36 },
      menu: { pos: [-2.7, 0.9, 7.0], look: [-2.4, 1.35, 3.6], fov: 42 },
      personaggio: { pos: [-1.3, 0.95, 7.2], look: [-1.1, 1.15, 3.6], fov: 34 },
      pronti: { pos: [-2.6, 1.1, 9.2], look: [-2.3, 1.25, 3.6], fov: 36 },
      fine: { pos: [0.1, 1.1, 9.4], look: [0.1, 1.3, 3.6], fov: 30 },
      altro: { pos: [-2.7, 0.9, 7.0], look: [-2.4, 1.35, 3.6], fov: 42 },
    },
    attori: {
      intro: { me: [-1.0, 3.6, 0.4], cpu: [0.1, 3.0, -0.3] },
      collega: { me: [-1.0, 3.6, 0.4], cpu: [0.0, 3.0, -0.3] },
      menu: { me: [-1.75, 3.6, 0.45], cpu: [-0.6, 3.1, -0.3] },
      altro: { me: [-1.75, 3.6, 0.45], cpu: [-0.6, 3.1, -0.3] },
      personaggio: { me: [-0.25, 3.6, 0.3], cpu: [1.6, 3.6, -0.3, false] },
      pronti: { me: [-1.5, 3.6, 0.5], cpu: [-0.05, 3.3, -0.5] },
      fine: { me: [0.21, 3.6, 0.2], cpu: [1.07, 3.1, -0.25] },
    },
  },
};
