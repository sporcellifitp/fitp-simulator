// Super Shot · telefono come telecamera, pagina del telefono (telecamera.js): regole e testi senza DOM, provati da
// tools/test/telecamera-telefono.test.mjs. Il formato chiesto alla fotocamera è quello della webcam per uno del computer
// (motion_controls._applyCameraSize, webcam_roi.js: fino a 1280×720 a 30 fotogrammi al secondo): così a 3 metri la mano
// resta abbastanza grande per il modello delle mani. «ideal», non «exact»: il telefono dà quello che ha di più vicino.

export const CAMERA_VIDEO = Object.freeze({ width: 1280, height: 720, fps: 30 });
// lato della fotocamera: 'environment' (dietro, di base: è la migliore e lo schermo resta verso chi gioca) o 'user'
export const otherFacing = f => (f === 'user' ? 'environment' : 'user');
export const facingOf = f => (f === 'user' ? 'user' : 'environment');
export function cameraConstraints(facing = 'environment'){
  return {
    audio: false,
    video: { facingMode: { ideal: facingOf(facing) }, width: { ideal: CAMERA_VIDEO.width }, height: { ideal: CAMERA_VIDEO.height }, frameRate: { ideal: CAMERA_VIDEO.fps } },
  };
}
// stato della fotocamera dall'errore del browser: 'denied' (negata), 'none' (nessuna), 'busy' (usata da un'altra app),
// 'insecure' (pagina senza https), 'error'
export function cameraErrorKind(err){
  const name = String(err?.name || ''), msg = String(err?.message || '');
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') return 'denied';
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') return 'none';
  if (name === 'NotReadableError' || name === 'TrackStartError' || /in use|already/i.test(msg)) return 'busy';
  if (name === 'insecure') return 'insecure';
  return 'error';
}
export const CAMERA_TEXT = Object.freeze({
  denied: 'Fotocamera negata: consenti la fotocamera per questa pagina (tocca il lucchetto o le impostazioni del sito accanto all’indirizzo), poi tocca «Riprova».',
  none: 'Questo telefono non dà una fotocamera alla pagina: prova con l’altra fotocamera o con un altro browser (Chrome su Android, Safari su iPhone).',
  busy: 'La fotocamera è usata da un’altra app: chiudila (videochiamate, fotocamera), poi tocca «Riprova».',
  insecure: 'La fotocamera vuole una pagina https: inquadra di nuovo il codice sullo schermo del gioco.',
  error: 'La fotocamera non si è accesa: tocca «Riprova». Se non basta, ricarica la pagina.',
});
// stato per il gioco (messaggio st) dalla fotocamera
export const camWord = kind => (kind === 'busy' || kind === 'insecure' ? 'error' : kind);

// Il video deve tenere il ritmo (i colpi si leggono dal movimento): traccia «motion» (il codificatore privilegia la
// fluidità sui dettagli) e, se la rete non basta, prima cala la risoluzione e non i fotogrammi. Dove il browser non lo
// permette resta com'è (niente errori: iPhone e browser vecchi ignorano o rifiutano)
export function tuneVideoTrack(track){
  try { if (track && 'contentHint' in track) track.contentHint = 'motion'; return true; } catch { return false; }
}
export async function keepFrameRate(pc, fps = CAMERA_VIDEO.fps){
  let ok = false;
  for (const s of (pc && typeof pc.getSenders === 'function' ? pc.getSenders() : [])){
    if (!s?.track || s.track.kind !== 'video' || typeof s.getParameters !== 'function') continue;
    try {
      const p = s.getParameters();
      p.degradationPreference = 'maintain-framerate';
      if (Array.isArray(p.encodings) && p.encodings[0]) p.encodings[0].maxFramerate = fps;
      await s.setParameters(p);
      ok = true;
    } catch {}
  }
  return ok;
}

// Schermata della pagina (funzione pura). link: off | connecting | on | lost | denied; why (con denied): qr | nogame |
// busy | code | bye; cam: wait | on | off | denied | none | busy | insecure | error; want: il gioco vuole il video;
// calling: chiamata in corso; netText: motivo di un collegamento non riuscito (link.netWhy)
export function cameraView({ link = 'off', why = null, cam = 'wait', want = true, calling = false, netText = null } = {}){
  const bar = { off: 'Non collegato', connecting: 'Collegamento…', on: 'Collegato al gioco', lost: 'Connessione persa', denied: 'Non collegato' }[link] || 'Non collegato';
  const barCls = link === 'on' ? 'ok' : link === 'lost' || link === 'denied' ? 'bad' : '';
  if (link === 'denied'){
    const sub = {
      qr: 'Inquadra il codice nel pannello della telecamera sullo schermo del gioco.',
      nogame: 'Il gioco sul computer è stato chiuso o ricaricato: inquadra di nuovo il codice.',
      busy: 'C’è già un altro telefono come telecamera: scollegalo dal gioco, poi inquadra di nuovo il codice.',
      code: 'Codice scaduto o già usato: inquadra di nuovo il codice sullo schermo del gioco.',
      bye: 'Il gioco ha scollegato il telefono. Per usarlo di nuovo come telecamera inquadra il nuovo codice.',
    }[why] || 'Inquadra il codice sullo schermo del gioco.';
    return { bar, barCls, big: why === 'bye' ? 'Scollegato' : 'Nessuna partita', sub, retry: false, ring: 'bad' };
  }
  // la fotocamera non c'è o è negata: lo si dice per primo (il collegamento da solo non basta)
  if (CAMERA_TEXT[cam]) return { bar, barCls, big: cam === 'denied' ? 'Fotocamera negata' : 'Fotocamera non disponibile', sub: CAMERA_TEXT[cam], retry: true, ring: 'bad' };
  if (link === 'lost') return { bar, barCls, big: 'Connessione persa', sub: `${netText ? `${netText} ` : ''}Riprovo da solo tra poco. Il video riparte appena il gioco risponde.`, retry: false, ring: 'bad' };
  if (link !== 'on') return { bar, barCls, big: 'Collegamento…', sub: 'Mi collego al gioco sul computer.', retry: false, ring: '' };
  if (!want) return { bar, barCls, big: 'In pausa', sub: 'Il gioco adesso non usa la telecamera: la fotocamera è spenta. Riparte da sola quando serve.', retry: false, ring: '' };
  if (cam === 'wait') return { bar, barCls, big: 'Fotocamera…', sub: 'Se il telefono lo chiede, consenti la fotocamera.', retry: false, ring: '' };
  if (calling && cam === 'on') return { bar, barCls, big: 'Telecamera accesa', sub: 'Il video va al gioco: guarda lo schermo del gioco per vedere se ti inquadra bene.', retry: false, ring: 'ok' };
  return { bar, barCls, big: 'Mando il video…', sub: 'Avvio il video verso il gioco.', retry: false, ring: '' };
}
