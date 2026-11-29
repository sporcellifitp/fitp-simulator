// B93 · ingresso in campo senza stacchi (idea 4 del menu «Minimal premium», da «Portfolio cube flip into case study» della
// galleria MagpUI, scelta dell'utente del 29/11/2026). Quando il menu lascia il posto al gioco (partita, scambi di prova,
// allenamento) la telecamera non salta: per un attimo il disegno parte dall'inquadratura del menu e scivola fino a quella del
// gioco, che intanto si muove da sola come sempre. Si cambia solo il disegno di quei fotogrammi: la telecamera del gioco
// (cameraPosSmooth, campo visivo) la ricalcola il motore a ogni fotogramma e non sa niente di questo.
// Lo accende solo Super Shot «premium» (engine.natpfIngresso); la fiera non lo mette mai e il motore lo chiama con ?.
export function creaIngresso({ durata = 1300, facilita = t => t } = {}){
  let da = null, t0 = null;
  return {
    get attivo(){ return !!da; },
    // all'uscita dal menu: si ricorda l'inquadratura del menu (posizione, rotazione, campo visivo)
    // (il tempo del volo parte dal primo fotogramma del gioco disegnato, non da qui: il primo fotogramma dopo il menu può
    // costare più del volo intero, 1,7 s nel disegno senza scheda video, e il volo sarebbe finito prima di vedersi)
    parti(camera, now = 0){
      if (!camera?.position?.clone || !camera?.quaternion?.clone) return false;
      da = { p: camera.position.clone(), q: camera.quaternion.clone(), fov: camera.fov };
      t0 = null;
      return true;
    },
    // dopo il fotogramma del gioco e prima del disegno: la telecamera va dall'inquadratura del menu a quella del gioco
    applica(camera, now = 0){
      if (!da || !camera?.position?.lerpVectors) return false;
      if (t0 == null) t0 = now;
      const t = (now - t0) / durata;
      if (!(t < 1)){ da = null; return false; }
      const e = facilita(Math.max(0, t)), p = camera.position.clone(), q = camera.quaternion.clone(), f = camera.fov;
      camera.position.lerpVectors(da.p, p, e);
      camera.quaternion.slerpQuaternions(da.q, q, e);
      if (Number.isFinite(da.fov) && Number.isFinite(f)){ camera.fov = da.fov + (f - da.fov) * e; camera.updateProjectionMatrix?.(); }
      camera.updateMatrixWorld?.();
      return true;
    },
    annulla(){ da = null; },
  };
}
