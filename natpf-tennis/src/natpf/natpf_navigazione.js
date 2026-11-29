// B96.7 · Navigazione del browser in Super Shot (revisione UX del 29/11: «il tasto indietro non deve causare stati
// incoerenti», «nessun hack che modifica continuamente la cronologia per impedire di uscire»). Solo nel generico.
//   · Entrando in campo (partita, allenamento, minigioco) una voce di cronologia: il tasto indietro del browser apre la
//     pausa invece di lasciare il sito (da lì «Lascia la partita» o «Riprendi»). Un secondo indietro esce: niente trappole.
//   · Nelle schermate di Super Shot dopo il menu («Chi gioca», «Pronti a giocare», Spogliatoio) il tasto indietro fa come
//     «‹ Indietro» (una schermata alla volta, fino al menu); dal menu il browser esce come da ogni sito.
//   · Tornando al menu con i pulsanti del gioco la voce aggiunta si toglie (la cronologia resta pulita).
//   · Durante una partita il browser chiede conferma prima di chiudere o ricaricare la scheda (beforeunload).
// Funzione pura in cima (test/natpf-b96-ux.test.mjs), poi il controllore.
import { edizione } from './natpf_edition.js';

// che cosa fa il tasto indietro del browser: 'pausa' (in campo, pausa chiusa), 'niente' (in campo, pausa già aperta: il
// browser ha già tolto la voce, il prossimo indietro esce), 'indietro' (schermata di Super Shot dopo il menu), 'esci'
export function azioneIndietro({ inCampo = false, pausaAperta = false, schermata = null } = {}){
  if (inCampo) return pausaAperta ? 'niente' : 'pausa';
  if (schermata && schermata !== 'menu') return 'indietro';
  return 'esci';
}

export function avviaNavigazione(ui, { win = globalThis, doc = globalThis.document, ed = edizione() } = {}){
  const H = win?.history;
  if (ed?.id !== 'generico' || !H?.pushState || !doc) return null;
  const vittoria = () => { const v = doc.getElementById?.('victory-modal'); return !!v && !v.classList.contains('hidden'); };
  const inCampo = () => !!ui.pause?.inGame && !vittoria();
  const schermata = () => { const ss = ui.superShot; return ss?.inVista?.() ? ss.schermata?.() : null; };
  let campo = false, vista = 'menu', salta = 0;
  const nostra = () => !!(H.state && (H.state.ssCampo || H.state.ssVista));
  const togli = () => { if (nostra()){ salta++; H.back(); } };
  const tick = () => {
    const c = inCampo(), s = schermata() || 'menu';
    if (c && !campo && !H.state?.ssCampo) H.pushState({ ssCampo: true }, '');
    if (!c && campo && H.state?.ssCampo) togli();
    if (!c && s !== 'menu' && vista === 'menu' && !H.state?.ssVista) H.pushState({ ssVista: s }, '');
    if (!c && s === 'menu' && vista !== 'menu' && H.state?.ssVista) togli();
    campo = c; vista = c ? vista : s;
  };
  const timer = setInterval(() => { try { tick(); } catch {} }, 250);
  const pop = () => {
    if (salta > 0){ salta--; return; }
    const a = azioneIndietro({ inCampo: inCampo(), pausaAperta: !!ui.pause?.isOpen, schermata: schermata() });
    if (a === 'pausa') ui.pause?.open?.();
    else if (a === 'indietro'){
      ui.superShot?.indietro?.();
      // ancora dentro le schermate di Super Shot: la voce torna, così il prossimo indietro fa ancora un passo
      setTimeout(() => { const s = schermata(); if (s && s !== 'menu' && !nostra()) H.pushState({ ssVista: s }, ''); vista = s || 'menu'; }, 0);
    }
  };
  win.addEventListener('popstate', pop);
  // partita in corso: il browser chiede conferma prima di chiudere o ricaricare (il testo lo decide il browser)
  const prima = e => { if (inCampo()){ e.preventDefault(); e.returnValue = ''; return ''; } };
  win.addEventListener('beforeunload', prima);
  return { tick, stop(){ clearInterval(timer); win.removeEventListener('popstate', pop); win.removeEventListener('beforeunload', prima); } };
}
