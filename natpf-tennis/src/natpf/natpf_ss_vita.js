// B98.8 · Super Shot «Stadio»: i personaggi del menu vivi e che guardano la telecamera.
// Il menu del motore è un'inquadratura ferma, ridisegnata solo quando serve (_natpfBackdropFrame: senza GPU ogni disegno
// costa molto). Con lo Stadio, mentre il menu è aperto, questo ciclo fa avanzare l'attesa del motore (respiro, peso da un
// piede all'altro, racchetta: _updatePlayerAnimation e le movenze nel disegno) e ridisegna al più VITA.fps volte al
// secondo; i personaggi restano dove li ha messi la posa della schermata e la testa va verso la telecamera
// (natpf_mascot_rig.sguardoVerso), con la racchetta a riposo lungo il fianco (riposoMenu). Solo disegno: niente fisica, niente palla, niente punteggio.
// Se il disegno costa troppo (WebGL in software), con «riduci movimento» del sistema o con la grafica Bassa
// (movimentoConsentito di natpf_ss_premium.js) il ciclo non gira: il menu resta fermo come prima, ma con lo sguardo verso
// la telecamera (un disegno solo).
export const VITA = Object.freeze({ fps: 30, lentoMs: 28, campioni: 12 });

// stato puro del ciclo (per le prove): quando disegnare e quando rinunciare
export function passoVita(st, now, costoMs = null){
  if (st.spento) return false;
  if (costoMs != null){
    st.costi.push(costoMs); if (st.costi.length > VITA.campioni) st.costi.shift();
    if (st.costi.length >= VITA.campioni && st.costi.reduce((a, b) => a + b, 0)/st.costi.length > VITA.lentoMs) st.spento = true;
    return false;
  }
  if (st.ultimo != null && now - st.ultimo < 1000/VITA.fps - 1) return false;
  st.dt = st.ultimo == null ? 1/VITA.fps : Math.min(0.1, (now - st.ultimo)/1000);
  st.ultimo = now;
  return true;
}
export const nuovoStatoVita = () => ({ ultimo: null, dt: 0, costi: [], spento: false });

// attori in scena nel menu (il P2 lontano, a x 40, non si vede ma non costa nulla)
const attori = E => [E?.player, E?.opponent].filter(a => a?.root);

export function creaVitaMenu(engine, { raf = globalThis.requestAnimationFrame?.bind(globalThis), caf = globalThis.cancelAnimationFrame?.bind(globalThis), ora = () => performance.now() } = {}){
  let id = null, st = nuovoStatoVita();
  // sguardo verso la telecamera e racchetta a riposo lungo il fianco (B98.8b: in attesa copriva la faccia e la maglia)
  const guarda = on => { for (const a of attori(engine)){ a.natpfGuarda = on ? engine.camera?.position : null; a.natpfRiposo = !!on; } };
  const giro = () => {
    id = null;
    const E = engine;
    if (!E?.natpfBackdrop){ guarda(false); return; }       // menu chiuso: la partita ha il suo ciclo
    id = raf?.(giro) ?? null;
    if (!passoVita(st, ora())) return;
    const t0 = ora();
    guarda(true);
    for (const a of attori(E)){
      // posa della schermata (posa() in natpf_super_shot.js): l'attesa del motore non la sposta
      const p = a.root.position.clone(), ry = a.root.rotation.y;
      E._updatePlayerAnimation?.(a, st.dt);
      a.pos?.copy?.(p); a.root.position.copy(p); a.root.rotation.y = ry;
    }
    E.render?.();
    passoVita(st, t0, ora() - t0);
    if (st.spento){ E.natpfBackdropDirty = true; if (id != null) caf?.(id); id = null; }
  };
  return {
    get attiva(){ return id != null; },
    get stato(){ return st; },
    // moto falso: niente ciclo, solo lo sguardo (il motore ridisegna una volta il menu fermo)
    avvia({ moto = true } = {}){
      if (!engine?.natpfBackdrop) return;
      if (moto && !st.spento && raf){ if (id == null) id = raf(giro); return; }
      if (id != null){ caf?.(id); id = null; }
      if (!attori(engine).some(a => a.natpfGuarda)){ guarda(true); engine.natpfBackdropDirty = true; }
    },
    ferma(){ if (id != null) caf?.(id); id = null; guarda(false); },
  };
}
