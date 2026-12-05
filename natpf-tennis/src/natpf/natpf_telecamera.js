// Super Shot · telefono come telecamera (solo edizione generica). Il telefono, appoggiato a 2–3 metri, riprende chi
// gioca con la racchetta vera in mano e manda il video al gioco in WebRTC (site/js/tennis/camera-link.js, pagina del
// telefono site/tennis/telecamera.html). Il gioco usa quel video al posto della webcam del computer: stesso
// riconoscimento, stesso modello delle mani, stessi gesti e tempi (motion_controls.js: setCameraSource,
// useRemoteStream, remoteStreamEnded). Il telefono non riconosce niente.
//
// Qui: la scelta della sorgente («Webcam del computer» / «Telefono come telecamera», ricordata), il collegamento con la
// pagina del telefono (QR, chiamata, richiamata quando il video si ferma), la riga di stato (in attesa del telefono ·
// video in arrivo · video fermo) e gli avvisi sull'immagine (telefono in verticale, immagine troppo piccola).
// Pannelli: quello della webcam della pagina «Collega» (natpf_ui.paintWebcamSetup) e quello della racchetta di Super Shot
// (natpf_super_shot.js: html() e paintInto()).
// Decisione per la prima versione (precisione prima di tutto): una persona per telefono. Singolare e doppio (il compagno
// lo guida la CPU) sono una persona davanti alla telecamera; nello stesso schermo per due resta la webcam del computer o
// i telefoni come racchetta (motion_controls.setWebcamDuo, TESTO_DUO).
import { createCameraLink, cameraMemo, CAMERA_PAGE, cameraVideoBlocked } from '@natpf/tennis/camera-link.js';
import { pairingUrl } from '@natpf/tennis/pairing.js';
import { phonePageUrl, phoneSearch } from './natpf_phone_racket.js';
import { lanOrigin } from './natpf_lan.js';
import { edizione, webcamPerTutti } from './natpf_edition.js';
import { TESTO_DUO } from './natpf_webcam_watch.js';

export { TESTO_DUO };
// sorgente scelta: 'telefono' | 'computer' (di base la webcam del computer, come prima)
export const SORGENTE_KEY = 'natpf-tennis.telecamera';
export const sorgenteDi = v => (v === 'telefono' ? 'telefono' : 'computer');
// solo nel gioco generico (Super Shot): la fiera resta com'è
export const telecameraOfferta = (ed = edizione()) => ed?.id === 'generico';
export const ISTRUZIONE = 'Appoggia il telefono in orizzontale, all’altezza del petto, a 2–3 metri: si devono vedere il busto e il braccio della racchetta, con la racchetta alzata. Davanti al telefono gioca una persona sola.';
export const TESTO_LAN = 'In rete locale senza internet il video del telefono non passa: collega telefono e computer a internet, oppure usa la webcam del computer.';
// tempi: video fermo da così tanto → si chiede al telefono di richiamare (al più una volta ogni recallEveryMs, e solo
// dopo recallMs di giri regolari: un giro in ritardo di oltre giroMs vuol dire pagina occupata, non video fermo);
// riga di stato «Video fermo» da fermoMs; avviso sull'immagine solo se dura (all'inizio WebRTC parte piccolo e cresce)
export const TELECAMERA_TEMPI = Object.freeze({ recallMs: 3000, recallEveryMs: 8000, giroMs: 1500, fermoMs: 2000, avvisoMs: 6000, retryMs: 10000, accendiMs: 2000 });
export const AVVISO = Object.freeze({ verticale: 'Gira il telefono in orizzontale', piccola: 'Immagine troppo piccola: avvicina il telefono' });

// avviso sull'immagine che arriva (w, h: misure del video ricevuto): verticale prima, poi sotto 640 px di larghezza
export function avvisoVideo({ w = 0, h = 0 } = {}){
  if (!(w > 0 && h > 0)) return null;
  if (h > w) return 'verticale';
  if (w < 640) return 'piccola';
  return null;
}

// Riga di stato (funzione pura). link: stato di camera-link (off | starting | waiting | connected | lost | error | lan);
// stream: c'è un video del telefono; active: webcam accesa sul video del telefono; frameAgeMs: da quanto non arriva un
// fotogramma; phone: ultimo st del telefono (readCameraState); duo: webcam per due accesa; avviso: chiave di AVVISO.
// stato: lan | duo | prepara | errore | attesa | perso | negata | fotocamera | nascosta | collegato | video | fermo
export function statoTelecamera({ link = 'off', stream = false, active = false, frameAgeMs = null, phone = null, duo = false, avviso = null } = {}){
  if (duo) return { stato: 'duo', testo: TESTO_DUO, ok: false, qr: false };
  if (link === 'lan') return { stato: 'lan', testo: TESTO_LAN, ok: false, qr: false };
  if (link === 'off' || link === 'starting') return { stato: 'prepara', testo: 'Preparo il codice per il telefono…', ok: false, qr: false };
  if (link === 'error') return { stato: 'errore', testo: 'Il collegamento per il telefono non parte: controlla che il computer sia collegato a internet. Riprovo da solo.', ok: false, qr: false };
  if (link === 'waiting') return { stato: 'attesa', testo: 'In attesa del telefono: inquadra il codice con la fotocamera del telefono.', ok: false, qr: true };
  if (link === 'lost') return { stato: 'perso', testo: 'Telefono scollegato: si ricollega da solo. Se non torna, inquadra di nuovo il codice.', ok: false, qr: true };
  const cam = phone?.cam || null;
  if (cam === 'denied') return { stato: 'negata', testo: 'Sul telefono la fotocamera è negata: consentila per la pagina, poi tocca «Riprova» sul telefono.', ok: false, qr: false };
  if (cam === 'none' || cam === 'error') return { stato: 'fotocamera', testo: 'Il telefono non riesce ad aprire la fotocamera: guarda il messaggio sul telefono.', ok: false, qr: false };
  if (phone?.visible === false) return { stato: 'nascosta', testo: 'La pagina della telecamera sul telefono non è in primo piano: riaprila e lascia lo schermo acceso.', ok: false, qr: false };
  if (!stream) return { stato: 'collegato', testo: 'Telefono collegato: aspetto il video…', ok: false, qr: false };
  if (active && Number.isFinite(frameAgeMs) && frameAgeMs > TELECAMERA_TEMPI.fermoMs) return { stato: 'fermo', testo: 'Video fermo: controlla che il telefono sia acceso, con la pagina della telecamera aperta. Riprovo da solo.', ok: false, qr: false };
  const extra = avviso && AVVISO[avviso] ? ` · ${AVVISO[avviso]}` : '';
  return { stato: 'video', testo: `Video in arrivo ✓${extra}`, ok: !extra, qr: false, avviso: avviso || null };
}

const ls = {
  get(){ try { return globalThis.localStorage?.getItem(SORGENTE_KEY) || null; } catch { return null; } },
  set(v){ try { globalThis.localStorage?.setItem(SORGENTE_KEY, v); } catch {} },
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export class NatpfTelecamera {
  // link (prove): collegamento finto al posto di createCameraLink
  constructor(engine, ui, { link = null } = {}){
    this.engine = engine; this.ui = ui;
    this.sorgente = sorgenteDi(ls.get());
    this.lanOrigin = null;
    this.link = link || createCameraLink({ memo: cameraMemo() });
    this._avviso = null; this._avvisoDa = 0; this._avvisoDetto = null; this._recallAt = -Infinity; this._retryAt = 0; this._accendiAt = -Infinity;
    // traccia breve (prove nel browser) e registro della diagnostica: collegamento, video, richiamate, avvisi
    this.trace = []; this._statoLink = null;
    this.link.on('change', L => {
      if (L && L.state !== this._statoLink){ this._statoLink = L.state; this._log('telecamera.collegamento', { stato: L.state, errore: L.error || null }); }
      this.paint();
    });
    this.link.on('stream', s => this._onStream(s));
    this.link.on('end', e => this._onEnd(e || {}));
    if (typeof window !== 'undefined') lanOrigin().then(o => { this.lanOrigin = o; this.paint(); }).catch(() => {});
    this._apply();
  }
  get mc(){ return this.engine?.motionController || null; }
  _log(k, v){
    this.trace.push([Math.round(globalThis.performance?.now?.() ?? 0), k, v]); if (this.trace.length > 60) this.trace.shift();
    this.ui?.diag?.recorder?.log?.(k, v);
  }
  // il telefono è la sorgente scelta / è in uso adesso (racchetta «Webcam» scelta)
  get attiva(){ return this.sorgente === 'telefono'; }
  get inUso(){ return this.attiva && this.ui?.controller === 'webcam'; }
  get duo(){ return !!this.mc?.webcamDuo; }
  get lan(){ return cameraVideoBlocked(); }
  // indirizzo del QR: pagina della telecamera accanto a quella della racchetta (anche quella pubblica del programma Windows
  // con «tel=internet&phone=…»), con i parametri di prova (?peer=…) e dell'edizione
  get pageUrl(){ try { return new URL(CAMERA_PAGE, phonePageUrl(window.location, this.lanOrigin)).href; } catch { return null; } }
  get pairingUrl(){ const b = this.pageUrl; return b ? pairingUrl(b, phoneSearch(), this.link.session, this.link.token) : null; }

  // sorgente scelta: con il telefono il collegamento parte e, con la racchetta «Webcam», la webcam si riaccende sul video
  // del telefono (o resta in attesa del telefono); con il computer la webcam di sempre
  scegli(sorgente){
    const s = sorgenteDi(sorgente);
    if (s === this.sorgente){ this._apply(); this.paint(); return; }
    this.sorgente = s; ls.set(s);
    this._log('telecamera.sorgente', { sorgente: s });
    const wasOn = !!this.mc?.webcamActive;
    this._apply();
    if (this.inUso || (wasOn && this.ui?.controller === 'webcam')) this.ui?.startWebcam?.();
    this.paint();
  }
  // «Gioca a mano libera: telefono come telecamera» (Super Shot): racchetta «Webcam» con il telefono come sorgente
  usaTelefono(){
    this.sorgente = 'telefono'; ls.set('telefono');
    this._log('telecamera.sorgente', { sorgente: 'telefono' });
    this._apply();
    if (this.ui?.controller !== 'webcam') this.ui?.selectController?.('webcam', { open: false });
    this.ui?.startWebcam?.();
    this.paint();
  }
  // racchetta cambiata (natpf_ui.selectController): il telefono accende la fotocamera solo quando serve
  onController(){ this._apply(); }
  _apply(){
    this.mc?.setCameraSource?.(this.attiva ? 'telefono' : 'computer');
    if (this.attiva && this.link.L.state === 'off') this.link.start();
    this.link.want(this.inUso && !this.duo);
  }
  _onStream(s){
    this._log('telecamera.video', { stato: 'arrivato' });
    this._avviso = null; this._avvisoDa = 0;
    const mc = this.mc; if (!mc) return;
    mc.useRemoteStream?.(s);
    // racchetta «Webcam» con il telefono: la webcam si accende da sola appena arriva il video (la scelta è già fatta)
    if (this.inUso && !this.duo && !mc.webcamActive){ this._accendiAt = performance.now(); this.ui?.startWebcam?.(); }
    this.paint();
  }
  _onEnd({ stream, why }){
    this._log('telecamera.video', { stato: 'finito', motivo: why || null });
    this.mc?.remoteStreamEnded?.(stream, why || 'telefono chiuso');
    this.paint();
  }
  // ogni 100 ms (natpf_ui): richiesta del video, video fermo → richiamata, avvisi sull'immagine, collegamento da rifare
  tick(now = performance.now()){
    if (!this.attiva) return;
    // pagina occupata (un giro in ritardo: modello delle mani che si carica, computer lento): il video si giudica fermo
    // solo dopo recallMs di giri regolari, se no si farebbe richiamare un telefono che manda bene
    const gap = now - (this._tickAt ?? -Infinity); this._tickAt = now;
    if (gap > TELECAMERA_TEMPI.giroMs) this._regolareDa = now;
    const mc = this.mc, L = this.link.L;
    this.link.want(this.inUso && !this.duo);
    if (L.state === 'error' && now - this._retryAt > TELECAMERA_TEMPI.retryMs){ this._retryAt = now; this.link.stop(); this.link.start(); }
    if (now - (this._paintAt ?? -Infinity) >= 500){ this._paintAt = now; this.paint(); }
    if (!mc) return;
    // webcam per due accesa (stesso schermo) con il telefono scelto: la webcam per due usa la webcam del computer
    // (motion_controls.setWebcamDuo) e lo si dice una volta, chiaro
    if (mc.webcamDuo && mc.duoTookPhone){
      if (!this._duoDetto){ this._duoDetto = true; this.ui?.toast?.(TESTO_DUO, 6000); this._log('telecamera.duo', { sorgente: 'computer' }); }
    } else this._duoDetto = false;
    // (motore creato dopo il pannello, o sorgente tolta da qualcun altro: il telefono resta la sorgente scelta)
    if (mc.cameraSource !== 'telefono' && !mc.webcamDuo) mc.setCameraSource?.('telefono');
    const s = this.link.stream;
    // (il video c'è ma la webcam è stata spenta, o la webcam per due l'ha tenuto da parte: si ridà alla webcam)
    if (s && mc.cameraSource === 'telefono' && mc._remoteStream !== s) mc.useRemoteStream?.(s);
    if (s && this.inUso && !this.duo && !mc.webcamActive && now - this._accendiAt > TELECAMERA_TEMPI.accendiMs){ this._accendiAt = now; this.ui?.startWebcam?.(); }
    if (!(mc.webcamActive && mc.webcamRemote)) { this._avviso = null; this._avvisoDa = 0; return; }
    const h = mc.webcamHealth?.(now) || {};
    // video fermo qui: il telefono chiude la chiamata e richiama (succede con le reti che cambiano strada)
    if (Number.isFinite(h.frameAgeMs) && h.frameAgeMs > TELECAMERA_TEMPI.recallMs && now - this._regolareDa >= TELECAMERA_TEMPI.recallMs && this.link.connected && now - this._recallAt > TELECAMERA_TEMPI.recallEveryMs){
      this._recallAt = now;
      if (this.link.recall()) this._log('telecamera.video', { stato: 'richiamata', fermoMs: Math.round(h.frameAgeMs) });
    }
    // avviso sull'immagine (senza fermare niente): solo se dura TELECAMERA_TEMPI.avvisoMs
    const v = mc.videoElem, a = Number.isFinite(h.frameAgeMs) && h.frameAgeMs < 1000 ? avvisoVideo({ w: v?.videoWidth || 0, h: v?.videoHeight || 0 }) : null;
    if (a !== this._avviso){ this._avviso = a; this._avvisoDa = now; }
    const fermo = this._avviso && now - this._avvisoDa >= TELECAMERA_TEMPI.avvisoMs ? this._avviso : null;
    if (fermo && this._avvisoDetto !== fermo){
      this._avvisoDetto = fermo;
      this.ui?.toast?.(AVVISO[fermo], 4000);
      this._log('telecamera.avviso', { avviso: fermo, w: v?.videoWidth || 0, h: v?.videoHeight || 0 });
      this.paint();
    } else if (!this._avviso && this._avvisoDetto){ this._avvisoDetto = null; this.paint(); }
  }
  get avviso(){ return this._avvisoDetto; }
  stato(now = performance.now()){
    const mc = this.mc, h = mc?.webcamActive && mc.webcamRemote ? mc.webcamHealth?.(now) || {} : {};
    return statoTelecamera({ link: this.link.L.state, stream: !!this.link.stream, active: !!(mc?.webcamActive && mc.webcamRemote), frameAgeMs: h.frameAgeMs ?? null, phone: this.link.L.phone, duo: this.duo && this.attiva, avviso: this._avvisoDetto });
  }
  // per il pannello di Super Shot: cambia quando il pannello va ridisegnato (non a ogni riga di stato)
  chiave(){ return `${this.sorgente}|${this.inUso}|${webcamPerTutti()}`; }

  /* ---------- pannelli ---------- */
  // blocco del pannello: scelta della sorgente (la webcam del computer solo dove è offerta), anteprima del video del
  // telefono, QR della pagina della telecamera, riga di stato
  html({ scelta = webcamPerTutti() } = {}){
    const seg = scelta ? `<div class="natpf-tc-seg" role="radiogroup" aria-label="Telecamera"><button type="button" role="radio" data-natpf-tc="computer" aria-checked="${!this.attiva}" class="${this.attiva ? '' : 'selected'}">Webcam del computer</button><button type="button" role="radio" data-natpf-tc="telefono" aria-checked="${this.attiva}" class="${this.attiva ? 'selected' : ''}">Telefono come telecamera</button></div>` : '';
    if (!this.attiva) return `<div class="natpf-tc" data-natpf-tc-box>${seg}</div>`;
    return `<div class="natpf-tc" data-natpf-tc-box>${seg}<div class="natpf-tc-corpo"><div class="natpf-tc-qr natpf-qr" data-natpf-tc-qr></div><div class="natpf-tc-vista"><video data-natpf-tc-video autoplay playsinline muted></video></div></div><p class="natpf-tc-stato" data-natpf-tc-stato role="status"></p><p class="natpf-tc-nota">${esc(ISTRUZIONE)}</p></div>`;
  }
  // aggiorna QR, anteprima e riga di stato dentro root (pannello di Super Shot o della pagina «Collega»)
  paintInto(root){
    if (!root?.querySelector) return;
    for (const b of root.querySelectorAll('[data-natpf-tc]')){ const on = b.dataset.natpfTc === this.sorgente; b.classList.toggle('selected', on); b.setAttribute('aria-checked', String(on)); }
    if (!this.attiva) return;
    const S = this.stato(), st = root.querySelector('[data-natpf-tc-stato]');
    if (st){ if (st.textContent !== S.testo) st.textContent = S.testo; st.dataset.stato = S.stato; st.classList.toggle('ok', !!S.ok); }
    const box = root.querySelector('[data-natpf-tc-qr]');
    if (box){
      const url = S.qr ? this.pairingUrl : null, key = url ? this.link.token : S.stato;
      if (box.dataset.token !== key){
        if (url && typeof window !== 'undefined' && window.qrcode){ const q = window.qrcode(0, 'M'); q.addData(url); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); box.dataset.url = url; box.dataset.token = key; }
        else if (!url){ box.innerHTML = S.stato === 'video' || S.stato === 'fermo' || S.stato === 'collegato' ? '<div class="natpf-qr-ok">✓</div>' : '<div class="natpf-qr-wait">…</div>'; box.dataset.token = key; }
        else this._loadQr();
      }
    }
    // anteprima: il video del telefono come lo vede il riconoscimento (specchiato, come l'anteprima della webcam)
    const v = root.querySelector('[data-natpf-tc-video]'), s = this.link.stream || null;
    if (v && v.srcObject !== s){ v.srcObject = s; s && v.play?.()?.catch?.(() => {}); }
  }
  _loadQr(){
    if (this._qrLoading || typeof document === 'undefined' || window.qrcode) return;
    this._qrLoading = true;
    const el = document.createElement('script'); el.src = '/natpf/js/vendor/qrcode.js';
    el.onload = () => { this._qrLoading = false; this.paint(); }; el.onerror = () => { this._qrLoading = false; };
    document.head.appendChild(el);
  }
  // pannello della webcam della pagina «Collega» (natpf_ui.paintWebcamSetup): il blocco si mette una volta sotto lo stato
  paint(){
    if (typeof document === 'undefined') return;
    const side = document.querySelector('[data-setup="webcam"] .setup-side');
    if (side){
      let box = side.querySelector('[data-natpf-tc-box]');
      const k = this.chiave();
      if (!box || box.dataset.k !== k){
        const html = this.html({ scelta: true });
        if (box) box.outerHTML = html; else side.querySelector('.setup-status')?.insertAdjacentHTML('afterend', html);
        box = side.querySelector('[data-natpf-tc-box]');
        if (box){ box.dataset.k = k; box.addEventListener('click', e => { const b = e.target.closest('[data-natpf-tc]'); if (b){ e.stopPropagation(); this.scegli(b.dataset.natpfTc); } }); }
      }
      if (box) this.paintInto(box);
    }
    const ss = document.querySelector('[data-ss-racc-corpo] [data-natpf-tc-box]');
    if (ss) this.paintInto(ss);
  }
  stop(){ this.link.stop(); }
}
