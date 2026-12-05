import { WorkerVision, workerVisionAvailable } from "./natpf/webcam_inference.js";
// NATPF: posa continua della mano dalla webcam (racchetta e braccio), vedi src/natpf/webcam_hand_pose.js
import { WebcamHandTracker, handPoseFromLandmarks, handPoseFromFlow } from "./natpf/webcam_hand_pose.js";
// NATPF: colpi dalla traccia della mano (un evento per colpo) e scelta della mano da seguire, vedi src/natpf/webcam_strokes.js
import { createStrokeTracker, pickHand, trackOthers, handPoint, handSize } from "./natpf/webcam_strokes.js";
import { relayedNatpf } from "./natpf/natpf_skill.js";
import { newSwings, p2SwingAgeMs, p2SwingStale, p2SwingSentAtHost, P2_STALE_MS, P2_CLOCK_SAMPLES } from "./natpf/natpf_versus.js";
// NATPF 1v1: orologio del computer del P2 allineato a quello del relay (min-RTT, come telefono ↔ computer)
import { createClock } from "@natpf/tennis/pairing.js";
// NATPF: misure della webcam (camera, inferenza, età del dato) e carico del modello delle mani, vedi src/natpf/webcam_load.js
import { createLoadGovernor, createWebcamStats, WEBCAM_LEVELS } from "./natpf/webcam_load.js";
import { PoseStrokeSource, POSE_INPUT } from "./natpf/webcam_pose_strokes.js";
import { DuoTracker, DUO_PLAYERS, widestCamera, cameraAttempts } from "./natpf/webcam_duo.js";
import { ROI_FULL, RoiPlanner, roiToFull, roiPixels, singleCameraAttempts } from "./natpf/webcam_roi.js";
import { ARGON_TRACK, argonPickHand, argonBridging, argonBridgeStart, argonNearEdge, argonHandSize, argonScale, argonSameHand, argonHandPoint, argonTrailEvent, argonFlowBlob } from "./natpf/webcam_argon_track.js";
// NATPF: colpi della webcam dal movimento dell'immagine (rifacimento del 28–29/10), vedi src/natpf/webcam_motion.js
import { createMotionStrokes, grayFromRGBA, swingSpeed, MOTION } from "./natpf/webcam_motion.js";
// NATPF B8: il pacchetto offline ha solo il motore SIMD; senza SIMD i due file del motore vengono dal CDN fissato
import { mediapipeFileUrl } from "./natpf/mediapipe_locate.js";
import { drain, sendAndForget } from "./natpf/natpf_fetch.js";
// NATPF: MediaPipe Hands dal pacchetto offline (npm @mediapipe/hands, servito sotto /assets/); CDN fissato solo di riserva
export const MEDIAPIPE_LOCAL_BASE = "/assets/mediapipe/hands/";
export const MEDIAPIPE_CDN_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/";
// NATPF: mano persa da più di così (ms) con il modello delle mani attivo: niente colpi dal flusso ottico (stato «persa»)
export const HAND_FLOW_MAX_MS = 700;
// NATPF: da dove vengono i colpi della webcam. Predefinito «argon»: il riconoscimento dello zip argon-tennis consegnato
// dall'utente il 29/10 (motore base: mano di MediaPipe e flusso ottico, scia breve, _argonFrame), che lo ha chiesto come
// unico per la webcam. Per confronto sullo stesso computer: ?webcamMano=1 (traccia della mano NATPF, webcam_strokes.js),
// ?webcamMovimento=1 (movimento nella finestra della palla, webcam_motion.js)
export function webcamModeFrom(search = ""){
  try {
    const q = new URLSearchParams(search);
    return q.get("webcamMano") === "1" ? "hands" : q.get("webcamMovimento") === "1" ? "motion" : "argon";
  } catch { return "argon"; }
}
// NATPF: opzioni del modello delle mani dello zip argon-tennis (fisse: niente livelli di carico)
export const ARGON_HANDS_OPTIONS = Object.freeze({ maxNumHands: 2, modelComplexity: 1, minDetectionConfidence: 0.4, minTrackingConfidence: 0.4 });
// NATPF: webcam per due (webcam_duo.js): mani cercate dal modello (la racchetta e la mano libera di ciascuno)
export const DUO_HANDS = 4;
// NATPF: letture di /api/match/state (ottimizzazione LAN del 31/10).
//   • guardMs: una lettura in corso blocca le successive al massimo così a lungo (prima 5 s, più della finestra di
//     presenza del relay, 4 s: un solo socket bloccato dopo un'interruzione breve della Wi-Fi metteva in pausa la sfida);
//   • abortMs: la lettura che non risponde si annulla, e la successiva parte su una connessione nuova;
//   • idleMs: senza stanza 1v1 (roomId «default»: contro la CPU, stesso schermo, allenamento) nessuno legge i colpi
//     dal relay (il telefono NATPF arriva via WebRTC, non c'è companion): una lettura ogni mezzo secondo invece di 20
//     al secondo. Nella stanza 1v1 restano phonePollIntervalMs (50 ms), su cui conta natpf_versus (P2_STALE_MS).
export const PHONE_POLL = Object.freeze({ guardMs: 2500, abortMs: 2000, idleMs: 500 });
export class MotionController {
  constructor(e = {}) {
    (this.onSwing = typeof e.onSwing == "function" ? e.onSwing : null),
      (this.onToss = typeof e.onToss == "function" ? e.onToss : null),
      (this.onP2Swing = typeof e.onP2Swing == "function" ? e.onP2Swing : null),
      (this.onP2Toss = typeof e.onP2Toss == "function" ? e.onP2Toss : null),
      (this.onRoomState = typeof e.onRoomState == "function" ? e.onRoomState : null),
      (this.onStatusChange = typeof e.onStatusChange == "function" ? e.onStatusChange : null),
      (this.onOrientation = typeof e.onOrientation == "function" ? e.onOrientation : null),
      (this.roomId = (e.roomId || "default").trim().toLowerCase() || "default"),
      (this.role = (e.role || "p1").toLowerCase() === "p2" ? "p2" : "p1"),
      (this.webcamCanvasId = e.webcamCanvasId || "webcam-canvas"),
      (this.webcamCanvas = e.webcamCanvas || null),
      (this.webcamCtx = null),
      (this.flowWidth = 64),
      (this.flowHeight = 48),
      (this.offscreenCanvas = document.createElement("canvas")),
      (this.offscreenCanvas.width = this.flowWidth),
      (this.offscreenCanvas.height = this.flowHeight),
      (this.offscreenCtx = this.offscreenCanvas.getContext("2d", { willReadFrequently: !0 })),
      (this.prevLuma = new Float32Array(this.flowWidth * this.flowHeight)),
      (this.motionEnergyMap = new Float32Array(this.flowWidth * this.flowHeight)),
      (this.hasPrevFrame = !1),
      (this.videoElem = null),
      (this.webcamStream = null),
      (this.webcamActive = !1),
      (this.smoothedCentroid = { x: 0.5, y: 0.5 }),
      (this.motionVector = { vx: 0, vy: 0, mag: 0 }),
      (this.lastWebcamTriggerMs = 0),
      (this.handTracker = new WebcamHandTracker()),
      // NATPF: riconoscimento dei colpi della webcam, mano seguita, mano che impugna (NatpfHand), lancio accettato dal
      // gioco (NatpfHand: solo al proprio servizio) e aggancio facoltativo della diagnostica (onTrack)
      (this._strokes = createStrokeTracker()),
      (this._handTrack = null),
      (this._handOthers = []),
      (this.handPreference = "right"),
      (this.canToss = null),
      (this.onTrack = typeof e.onTrack == "function" ? e.onTrack : null),
      // NATPF: da dove vengono i colpi della webcam (webcamModeFrom: argon-tennis, predefinito); per i colpi dal movimento
      // (?webcamMovimento=1) la finestra del colpo data dal gioco (webcamGate) e la partita in corso (webcamInPlay)
      (this.webcamMode = webcamModeFrom(typeof location != "undefined" ? location.search : "")),
      (this._motion = createMotionStrokes()),
      (this.webcamGate = null),
      (this.webcamInPlay = null),
      (this.webcamMotionAt = null),
      // NATPF: webcam per due (stesso schermo con una webcam, webcam_duo.js; setWebcamDuo) e mano del Player 2
      (this.webcamDuo = !1),
      (this.p2HandPreference = "right"),
      (this.phonePollIntervalMs = e.phonePollIntervalMs || 50),
      (this.phonePollTimer = null),
      (this.phoneState = {
        connected: !1,
        p2Connected: !1,
        lastSeenMs: -1,
        orientation: { pitch: 0, roll: 0, yaw: 0, accelMag: 0, buttonB: !1 },
        lastSwing: null,
      }),
      (this.p2PhoneState = {
        connected: !1,
        lastSeenMs: -1,
        orientation: { pitch: 0, roll: 0, yaw: 0, accelMag: 0, buttonB: !1 },
        lastSwing: null,
      }),
      (this.lastProcessedPhoneSeq = 0),
      (this.phonePollInitialized = !1),
      (this.lastProcessedP2PhoneSeq = 0),
      (this.p2PhonePollInitialized = !1),
      (this.aimBiasX = 0),
      (this.selectedShotType = "topspin"),
      (this.keysDown = new Set()),
      (this.pointerDrag = null),
      (this.mouseTrail = []),
      (this.lastVisualSwing = {
        timestamp: 0,
        dirX: 0,
        dirY: -0.5,
        speed: 0,
        shotType: "topspin",
        source: "ready",
      }),
      (this._listeners = { swing: [], toss: [], status: [], orientation: [] }),
      (this._rafId = null),
      (this._disposed = !1),
      this._initDOMBindings(),
      this.startPhonePolling(),
      this._startHudRenderLoop();
  }
  setRoomConfig({ roomId: e, role: t } = {}) {
    e &&
      ((this.roomId = String(e).trim().toLowerCase() || "default"),
      (this.phonePollInitialized = !1),
      (this.p2PhonePollInitialized = !1),
      (this.lastProcessedPhoneSeq = 0),
      (this.lastProcessedP2PhoneSeq = 0),
      this._hostClock && this._hostClock.reset()),
      t && (this.role = String(t).toLowerCase() === "p2" ? "p2" : "p1");
  }
  // NATPF 1v1 (computer del P2): orologio dell'host stimato dalle letture dello stato (campo now del relay: nella sfida
  // senza server il relay gira nel browser dell'host, in LAN nel server). Vale lo scambio con il viaggio più breve
  // (pairing.createClock): relay ≈ locale + offset. Finestra lunga (P2_CLOCK_SAMPLES, ~10 s): dopo un tratto lento resta
  // il campione buono di prima
  get hostClock() {
    return (this._hostClock ||= createClock(P2_CLOCK_SAMPLES));
  }
  // stima corrente { offset, rtt } in ms, o null prima della prima lettura con l'ora del relay
  get hostClockEstimate() {
    const c = this._hostClock;
    return c && c.ok ? { offset: Math.round(c.off), rtt: Math.round(c.rtt) } : null;
  }
  // campo del colpo e del lancio del P2: ora del relay stimata all'invio (natpf_versus.p2SwingAgeMs sull'host). Niente
  // finché l'orologio non ha un campione con rtt ≤ P2_CLOCK_MAX_RTT_MS (natpf_versus.p2SwingSentAtHost): con una stima
  // imprecisa l'host scarterebbe colpi freschi, senza l'ora li gioca come prima
  _sentAtHost() {
    const t = p2SwingSentAtHost(this._hostClock, Date.now());
    return t == null ? {} : { sentAtHost: t };
  }
  on(e, t) {
    return (
      this._listeners[e] && typeof t == "function" && this._listeners[e].push(t),
      () => {
        this._listeners[e] && (this._listeners[e] = this._listeners[e].filter((i) => i !== t));
      }
    );
  }
  setShotType(e) {
    ["topspin", "slice", "lob", "smash", "flat"].includes(e) &&
      ((this.selectedShotType = e), this._updateHudShotPills(e));
  }
  _resolveSwingSide(e, t = 0) {
    return e === "backhand" || e === "forehand" || e === "overhead"
      ? e
      : t > 0.12
        ? "backhand"
        : t < -0.12
          ? "forehand"
          : null;
  }
  _inferShotTypeFromKinematics({
    shotType: e,
    dirY: t = -0.4,
    pitch: i = 0,
    roll: a = 0,
    speed: n = 1.1,
  } = {}) {
    return e && ["topspin", "slice", "lob", "smash", "flat"].includes(e)
      ? e
      : (t > 0.35 && n > 1.22) || n >= 1.46 || (i < -18 && n >= 1.25)
        ? "smash"
        : t > 0.14 || (Math.abs(a) > 26 && t > -0.15)
          ? "slice"
          : t < -0.65 || i > 26
            ? "lob"
            : "topspin";
  }
  _emitSwing(e = {}) {
    const t = performance.now(),
      i = Math.max(0.5, Math.min(2, Number(e.speed ?? 1.1))),
      a = Math.max(-1, Math.min(1, Number(e.dirX ?? e.angleX ?? this.aimBiasX ?? 0))),
      n = Math.max(-1, Math.min(1, Number(e.dirY ?? -0.4))),
      h = Number(e.pitch ?? this.phoneState.orientation.pitch ?? 0),
      p = Number(e.roll ?? this.phoneState.orientation.roll ?? 0),
      f = this._resolveSwingSide(e.side, a),
      s = this._inferShotTypeFromKinematics({ shotType: e.shotType, dirY: n, pitch: h, roll: p, speed: i }),
      l = {
        type: "swing",
        // NATPF 1v1: calibrazione del Player 2 nel campo d'allenamento (localPractice, natpf_versus_ui.js): i colpi restano
        // su questo computer, con il ruolo del P1, e non vanno all'host
        role: e.role || (this.localPractice ? "p1" : this.role),
        source: e.source || "manual",
        side: f,
        shotType: s,
        speed: i,
        dirX: a,
        dirY: n,
        angleX: a,
        pitch: h,
        roll: p,
        timing: e.timing || null,
        natpf: e.natpf || null, // NATPF: mira dal piatto del telefono e palla corta (natpf_phone_racket.js)
        hand: e.hand || (e.natpf && e.natpf.hand) || null, // NATPF: mano di chi gioca (mancino), anche per l'host nel 1v1
        timestamp: e.timestamp || Date.now(),
      };
    if (
      ((this.lastVisualSwing = {
        timestamp: t,
        side: f,
        dirX: a,
        dirY: n,
        speed: i,
        shotType: s,
        source: l.source,
      }),
      this.role === "p2" && e.role !== "p1" && !this.localPractice)
    )
      return (
        l.source !== "phone" &&
          !e._fromPoll &&
          fetch(`/api/racket/swing?room=${encodeURIComponent(this.roomId)}&role=p2`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              room: this.roomId,
              role: "p2",
              type: "swing",
              side: f,
              shotType: s,
              speed: i,
              angleX: a,
              dirX: a,
              dirY: n,
              pitch: h,
              roll: p,
              source: l.source,
              // NATPF: colpo speciale, mira, latenza e mano del telefono del P2, per l'host come per il P1
              ...(l.natpf ? { natpf: l.natpf } : {}),
              ...(l.hand ? { hand: l.hand } : {}),
              // NATPF 1v1: ora dell'host all'invio, per l'età del colpo sull'host
              ...this._sentAtHost(),
            }),
          })
            .then((r) => (r.ok ? r.json() : drain(r).then(() => null))) // B73: anche la risposta d'errore si legge
            .then((r) => {
              r &&
                r.swing &&
                typeof r.swing.seq == "number" &&
                ((this.p2PhonePollInitialized = !0),
                (this.lastProcessedP2PhoneSeq = Math.max(this.lastProcessedP2PhoneSeq, r.swing.seq)));
            })
            .catch(() => {}),
        this._emitP2Swing(l)
      );
    typeof this.onSwing == "function" && this.onSwing(l);
    for (const r of this._listeners.swing)
      try {
        r(l);
      } catch (o) {
        console.error(o);
      }
    return l;
  }
  _emitToss(e = {}) {
    const t = performance.now(),
      i = Number(e.dirX ?? e.angleX ?? 0),
      a = Number(e.dirY ?? -0.9),
      n = this._resolveSwingSide(e.side, i),
      h = e.shotType || "lob",
      p = Number(e.pitch ?? this.phoneState.orientation.pitch ?? 0),
      f = Number(e.roll ?? this.phoneState.orientation.roll ?? 0),
      s = {
        type: "toss",
        role: e.role || (this.localPractice ? "p1" : this.role),
        source: e.source || "manual",
        side: n,
        shotType: h,
        speed: Number(e.speed ?? 1),
        dirX: i,
        dirY: a,
        angleX: i,
        pitch: p,
        roll: f,
        timestamp: e.timestamp || Date.now(),
      };
    if (
      ((this.lastVisualSwing = {
        timestamp: t,
        side: n,
        dirX: i,
        dirY: -0.95,
        speed: 1.1,
        shotType: "toss",
        source: s.source,
      }),
      this.role === "p2" && e.role !== "p1" && !this.localPractice)
    )
      return (
        s.source !== "phone" &&
          !e._fromPoll &&
          fetch(`/api/racket/swing?room=${encodeURIComponent(this.roomId)}&role=p2`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              room: this.roomId,
              role: "p2",
              type: "toss",
              side: s.side,
              shotType: s.shotType,
              speed: s.speed,
              angleX: s.dirX,
              dirX: s.dirX,
              dirY: s.dirY,
              pitch: s.pitch,
              roll: s.roll,
              source: s.source,
              // NATPF 1v1: ora dell'host all'invio: un lancio vecchio non fa partire il servizio del P2
              ...this._sentAtHost(),
            }),
          })
            .then((r) => (r.ok ? r.json() : drain(r).then(() => null))) // B73: anche la risposta d'errore si legge
            .then((r) => {
              r &&
                r.swing &&
                typeof r.swing.seq == "number" &&
                ((this.p2PhonePollInitialized = !0),
                (this.lastProcessedP2PhoneSeq = Math.max(this.lastProcessedP2PhoneSeq, r.swing.seq)));
            })
            .catch(() => {}),
        this._emitP2Toss(s)
      );
    let l = !1;
    typeof this.onToss == "function" && (l = this.onToss(s) !== !1);
    for (const r of this._listeners.toss)
      try {
        r(s) !== !1 && (l = !0);
      } catch (o) {
        console.error(o);
      }
    // NATPF: lancio rifiutato (fuori dal proprio servizio) → swing, passando da _emitSwing come gli altri colpi: così
    // anche qui il mancino ha il lato giusto (NatpfHand) e vale il blocco della pausa. Dalla webcam solo come nello zip
    // argon-tennis (la mano che sale veloce nello scambio è un pallonetto); con la traccia della mano NATPF niente
    return !l && (s.source !== "webcam" || this.webcamMode === "argon") && this._emitSwing({ source: s.source, side: s.side, shotType: s.shotType, speed: s.speed, dirX: s.dirX, dirY: s.dirY, pitch: s.pitch, roll: s.roll }), s;
  }
  _emitP2Swing(e = {}) {
    const t = Math.max(0.5, Math.min(2, Number(e.speed ?? 1.15))),
      i = Math.max(-1, Math.min(1, Number(e.dirX ?? e.angleX ?? 0))),
      a = Math.max(-1, Math.min(1, Number(e.dirY ?? -0.45))),
      n = Number(e.pitch ?? 0),
      h = Number(e.roll ?? 0),
      p = this._resolveSwingSide(e.side, i),
      f = this._inferShotTypeFromKinematics({ shotType: e.shotType, dirY: a, pitch: n, roll: h, speed: t }),
      s = {
        type: "swing",
        role: "p2",
        source: e.source || "phone",
        side: p,
        shotType: f,
        speed: t,
        dirX: i,
        dirY: a,
        angleX: i,
        pitch: n,
        roll: h,
        timestamp: e.timestamp || Date.now(),
      };
    // NATPF: dati del telefono del P2 (tipo di colpo, mira, latenza, mano), solo se sono arrivati
    e.natpf && (s.natpf = e.natpf), e.hand && (s.hand = e.hand);
    return typeof this.onP2Swing == "function" && this.onP2Swing(s), s;
  }
  _emitP2Toss(e = {}) {
    const t = Number(e.dirX ?? e.angleX ?? 0),
      i = Number(e.dirY ?? -0.9),
      a = this._resolveSwingSide(e.side, t),
      n = {
        type: "toss",
        role: "p2",
        source: e.source || "phone",
        side: a,
        shotType: e.shotType || "lob",
        speed: Number(e.speed ?? 1.1),
        dirX: t,
        dirY: i,
        angleX: t,
        pitch: Number(e.pitch ?? 0),
        roll: Number(e.roll ?? 0),
        timestamp: e.timestamp || Date.now(),
      };
    let h = !1;
    return (
      typeof this.onP2Toss == "function" && (h = this.onP2Toss(n) !== !1),
      !h && typeof this.onP2Swing == "function" && this.onP2Swing(n),
      n
    );
  }
  triggerSyntheticSwing(e = {}) {
    return (e.type || "swing") === "toss"
      ? this._emitToss({
          source: e.source || "synthetic",
          side: e.side || null,
          shotType: e.shotType || "lob",
          speed: e.speed ?? 1.05,
          dirX: e.dirX ?? e.angleX ?? 0,
          dirY: e.dirY ?? -0.9,
        })
      : this._emitSwing({
          source: e.source || "synthetic",
          side: e.side || null,
          shotType: e.shotType,
          speed: e.speed ?? (e.shotType === "smash" ? 1.48 : 1.18),
          dirX: e.dirX ?? e.angleX ?? this.aimBiasX ?? 0,
          dirY: e.dirY ?? -0.45,
          pitch: e.pitch,
          roll: e.roll,
          timing: e.timing || null,
        });
  }
  async _ensureMediaPipeHands() {
    if (this.mpHands || this._mpLoading) return;
    const epoch = this._visionEpoch || 0;
    this._mpLoading = !0;
    const e = (t) =>
      new Promise((i, a) => {
        if (document.querySelector(`script[src="${t}"]`)) {
          i();
          return;
        }
        const n = document.createElement("script");
        (n.src = t),
          (n.crossOrigin = "anonymous"),
          (n.onload = () => i()),
          (n.onerror = (h) => a(h)),
          document.head.appendChild(n);
      });
    try {
      // NATPF: prima i file locali (LAN/offline), poi la stessa versione dal CDN; se mancano entrambi resta l'optical flow
      let base = this.mediapipeBase || MEDIAPIPE_LOCAL_BASE;
      // NATPF: nel worker solo a richiesta (webcam_inference.js); se lì non parte, il modello gira nella pagina (prima
      // restava il solo optical flow e la mano non si vedeva mai)
      const argon = this.webcamMode === "argon";
      if (!argon && workerVisionAvailable() && !this._mpWorkerFailed) {
        const model = new WorkerVision({ kind: 'Hands', base: new URL(base, location.href).href });
        this._handsLoadingModel = model;
        model.setOptions({ maxNumHands: this._wcLevel().maxNumHands, modelComplexity: this._wcLevel().modelComplexity, minDetectionConfidence: .4, minTrackingConfidence: .4 });
        model.onResults(r => { if (this.webcamActive && epoch === (this._visionEpoch || 0)) this._onHandResults(r); });
        let ok = !0;
        try { await model.initialize(); } catch (error) {
          model.close();
          // webcam spenta (o riaccesa) durante il caricamento: non è un errore del worker
          if (epoch !== (this._visionEpoch || 0)) throw error;
          ok = !1; this._mpWorkerFailed = !0; console.warn("[MotionController] MediaPipe Hands nel worker non disponibile, modello nella pagina:", error);
        }
        if (ok) {
          if (!this.webcamActive || epoch !== (this._visionEpoch || 0)){ model.close(); return; }
          this.mpHands = model;
          return;
        }
      }
      if (!window.Hands)
        try {
          await e(`${MEDIAPIPE_LOCAL_BASE}hands.js`), (base = MEDIAPIPE_LOCAL_BASE);
        } catch {
          await e(`${MEDIAPIPE_CDN_BASE}hands.js`), (base = MEDIAPIPE_CDN_BASE);
        }
      if (((this.mediapipeBase = base), window.Hands)) {
        const t = new window.Hands({
          locateFile: (i) => mediapipeFileUrl(i, { base, localBase: MEDIAPIPE_LOCAL_BASE, cdnBase: MEDIAPIPE_CDN_BASE }),
        });
        // NATPF: modello e numero di mani dal livello di carico (webcam_load.js: si alleggerisce se l'inferenza è lenta);
        // con la webcam di argon-tennis le opzioni e i risultati dello zip
        // (webcam per due: fino a quattro mani, due per giocatore)
        t.setOptions(argon ? { ...ARGON_HANDS_OPTIONS, ...(this.webcamDuo ? { maxNumHands: DUO_HANDS } : {}) } : {
          maxNumHands: this._wcLevel().maxNumHands,
          modelComplexity: this._wcLevel().modelComplexity,
          minDetectionConfidence: 0.4,
          minTrackingConfidence: 0.4,
        }),
          t.onResults((i) => { if (this.webcamActive && epoch === (this._visionEpoch || 0)) argon ? this._onArgonHandResults(i) : this._onHandResults(i); }),
          await t.initialize(),
          (this.mpHands = t);
        if (!this.webcamActive || epoch !== (this._visionEpoch || 0)){ await t.close?.(); this.mpHands = null; }
      }
    } catch (t) {
      if (epoch === (this._visionEpoch || 0)) console.warn("[MotionController] MediaPipe Hands non disponibile, ripiego optical flow:", t);
    } finally {
      this._handsLoadingModel = null; this._mpLoading = !1;
      if (this.webcamActive && epoch !== (this._visionEpoch || 0)) this._ensureMediaPipeHands();
    }
  }
  // NATPF: una sola apertura alla volta: una seconda richiesta (il menu che la accende da solo e il pulsante «Accendi la
  // webcam») aspetta la prima. Prima la seconda interrompeva il play() della prima («AbortError»: webcam non disponibile)
  // NATPF Super Shot · telefono come telecamera: con { stream } (o con la sorgente «telefono» scelta, setCameraSource) il
  // video è quello del telefono e la camera del computer non si apre mai; senza, la webcam di sempre
  enableWebcam(opts) {
    if ((opts && opts.stream) || this.cameraSource === "telefono") return this._enableRemote((opts && opts.stream) || this._remoteStream || null, (opts && opts.source) || "telefono");
    if (this.webcamActive) return Promise.resolve(!0);
    return (this._webcamOpening ||= this._openWebcam().finally(() => { this._webcamOpening = null; }));
  }
  // NATPF Super Shot · sorgente della camera (src/natpf/natpf_telecamera.js; video dal telefono con
  // site/js/tennis/camera-link.js). 'telefono': il video arriva dalla pagina telecamera.html in WebRTC, e né l'accensione
  // né la riapertura aprono mai la camera del computer; 'computer' (o mai chiamata): la webcam di sempre. Se la webcam è
  // accesa sull'altra sorgente si spegne (chi chiama la riaccende con enableWebcam)
  // Il telefono come telecamera è per UNA persona: con la webcam per due accesa (stesso schermo, setWebcamDuo) la scelta
  // del telefono si tiene da parte e vale quando la webcam per due si spegne
  setCameraSource(source) {
    const s = source === "telefono" ? "telefono" : "computer";
    if (this.webcamDuo) { this._duoSource = s; return; }
    if (s === (this.cameraSource || "computer")) return;
    this.cameraSource = s;
    if (s === "computer") this._remoteStream = null;
    if (this.webcamActive && !!this.webcamRemote !== (s === "telefono")) this.disableWebcam();
  }
  // stream del telefono arrivato (camera-link.js, evento «stream»): con la webcam già accesa sul telefono il video si
  // scambia senza toccare il modello delle mani (come la riapertura della camera); altrimenti resta per enableWebcam
  useRemoteStream(stream) {
    if (!stream) return Promise.resolve(!1);
    this._remoteStream = stream;
    return this.webcamActive && this.webcamRemote ? this._swapRemote(stream) : Promise.resolve(!1);
  }
  // video del telefono finito (chiamata chiusa, traccia finita): la webcam resta accesa e aspetta che il telefono
  // richiami; la salute della webcam lo dice (fotogrammi fermi: «telefono fermo», natpf_webcam_watch.js)
  remoteStreamEnded(stream, why = "telefono chiuso") {
    if (stream && this._remoteStream === stream) this._remoteStream = null;
    if (this.webcamActive && this.webcamRemote && (!stream || this.webcamStream === stream)) this._remoteStalled(why);
  }
  _enableRemote(stream, source = "telefono") {
    // mai il video del telefono con la webcam per due (una persona per telecamera del telefono)
    if (this.webcamDuo) {
      this.webcamError = { name: "telefono-duo", message: "phone camera is for one player" };
      return Promise.resolve(!1);
    }
    const live =!!stream && typeof stream.getVideoTracks == "function" && stream.getVideoTracks().some((t) => t.readyState !== "ended");
    if (!live) {
      // niente video dal telefono (ancora, o finito): si aspetta che chiami. La webcam già accesa sul telefono resta accesa
      if (this.webcamActive && this.webcamRemote) return Promise.resolve(!0);
      this.webcamError = { name: "telefono-attesa", message: "phone camera not connected" };
      this._notifyStatus && this._notifyStatus({ webcam: !1, error: "phone camera not connected" });
      return Promise.resolve(!1);
    }
    this._remoteStream = stream;
    if (this.webcamActive && this.webcamStream === stream) return Promise.resolve(!0);
    if (this.webcamActive && this.webcamRemote) return this._swapRemote(stream);
    // webcam del computer accesa: si chiude, poi il video del telefono
    if (this.webcamActive) this.disableWebcam();
    return (this._remoteOpening ||= this._openRemote(stream, source).finally(() => { this._remoteOpening = null; }));
  }
  // come _openWebcam, con lo stream dato al posto di getUserMedia; il formato lo decide il telefono (niente
  // _applyCameraSize). Il play() non si aspetta: i fotogrammi arrivano quando la strada WebRTC è aperta (anche qualche
  // secondo con il TURN), e fino ad allora la catena aspetta da sola (readyState)
  async _openRemote(stream, source) {
    if (this.webcamActive) return !0;
    this.webcamError = null;
    try {
      this.webcamStream = stream; this.webcamRemote = !0; this.webcamSource = source; this.remoteStall = null; this._remoteSince = performance.now();
      this.videoElem ||
        ((this.videoElem = document.createElement("video")),
        (this.videoElem.playsInline = !0),
        (this.videoElem.muted = !0));
      this.videoElem.srcObject = stream;
      const playing = this.videoElem.play();
      playing && playing.catch && playing.catch(() => {});
      this._watchTrackEnd(stream);
      this._wcStart(stream);
      (this.webcamActive = !0),
        (this.hasPrevFrame = !1),
        (this.latestHandLandmarks = null),
        (this._mpBusy = !1),
        this.handTracker.reset(),
        this._resetHandTracking(),
        this._watchFrames(),
        this._ensureMediaPipeHands(),
        this._notifyStatus({ webcam: !0, phone: this.phoneState.connected }),
        this._updateWebcamBadgeUI(!0);
      return !0;
    } catch (e) {
      console.warn("[MotionController] Video del telefono non disponibile:", e);
      this.webcamError = { name: e?.name || "", message: e?.message || "" };
      this.webcamActive = !1; this.webcamStream = null; this.webcamRemote = !1; this.webcamSource = null;
      this._notifyStatus({ webcam: !1, error: e?.message || "Phone camera unavailable" });
      this._updateWebcamBadgeUI(!1);
      return !1;
    }
  }
  // video nuovo dello stesso telefono (richiamata dopo un blocco, camera cambiata): come la riapertura della camera,
  // modello delle mani e partita restano
  async _swapRemote(stream) {
    if (!this.webcamActive || !this.webcamRemote) return !1;
    if (this.webcamStream === stream) return !0;
    this.webcamStream = stream; this.remoteStall = null; this._remoteSince = performance.now();
    this.videoElem.srcObject = stream;
    const playing = this.videoElem.play();
    playing && playing.catch && playing.catch(() => {});
    this._watchTrackEnd(stream);
    this.hasPrevFrame = !1; this._lastNewFrameAt = performance.now();
    this._watchFrames();
    this._diag({ kind: "riapertura", t: performance.now(), motivo: "telefono", stato: "riuscita" });
    return !0;
  }
  // video del telefono finito o fermo: niente camera del computer, si aspetta che il telefono richiami (lo chiede
  // natpf_telecamera.tick al telefono). Nel registro al più una volta ogni ARGON_TRACK.reopenEveryMs
  _remoteStalled(why, now = performance.now()) {
    if (!this.webcamActive || !this.webcamRemote) return !1;
    if (this.remoteStall && now - this.remoteStall.at < ARGON_TRACK.reopenEveryMs) return !1;
    this.remoteStall = { why, at: now };
    this._diag({ kind: "riapertura", t: now, motivo: why, stato: "attesa del telefono" });
    return !1;
  }
  async _openWebcam() {
    if (this.webcamActive) return !0;
    // NATPF: motivo per cui la webcam non si apre (natpf_webcam_watch.webcamOpenError, pannello della racchetta)
    this.webcamError = null;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
      return (
        (this.webcamError = { name: "insecure", message: "HTTPS required for browser camera access" }),
        this._notifyStatus({ webcam: !1, error: "HTTPS required for browser camera access" }),
        window.location.protocol === "http:" &&
          window.location.hostname !== "localhost" &&
          window.location.hostname !== "127.0.0.1" &&
          // NATPF: la stessa pagina in https (la webcam lo richiede), non l'indirizzo del motore base
          window.open(`https://${window.location.host}${window.location.pathname}?webcam=1`, "_blank"),
        !1
      );
    try {
      // NATPF: anche la frequenza (prima nessuna richiesta): quello che la camera dà davvero va nel registro (camera)
      const e = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 }, facingMode: "user" },
        audio: !1,
      });
      return (
        (this.webcamStream = e),
        this.videoElem ||
          ((this.videoElem = document.createElement("video")),
          (this.videoElem.playsInline = !0),
          (this.videoElem.muted = !0)),
        (this.videoElem.srcObject = e),
        await this.videoElem.play(),
        // NATPF: webcam per due al campo più largo; per uno (argon) 1280×720 se la camera lo dà a ≥24 fps (webcam_roi.js)
        (this.webcamDuo || this.webcamMode === "argon") && (await this._applyCameraSize(e)),
        this._watchTrackEnd(e),
        this._wcStart(e),
        (this.webcamActive = !0),
        (this.hasPrevFrame = !1),
        (this.latestHandLandmarks = null),
        (this._mpBusy = !1),
        this.handTracker.reset(),
        this._resetHandTracking(),
        this._watchFrames(),
        this._ensureMediaPipeHands(),
        this._notifyStatus({ webcam: !0, phone: this.phoneState.connected }),
        this._updateWebcamBadgeUI(!0),
        !0
      );
    } catch (e) {
      return (
        console.warn("[MotionController] Webcam access denied or unavailable:", e),
        (this.webcamError = { name: e?.name || "", message: e?.message || "" }),
        (this.webcamActive = !1),
        this._notifyStatus({ webcam: !1, error: e.message || "Camera permission denied" }),
        this._updateWebcamBadgeUI(!1),
        !1
      );
    }
  }
  // NATPF: camera chiusa dal sistema (driver, risparmio energetico, privacy, un altro programma) o ferma da
  // ARGON_TRACK.frameStallMs: si riapre da sola, senza toccare il modello delle mani né la partita (prima la webcam restava
  // spenta o ferma fino a «Accendi la webcam»; natpf_webcam_watch dava solo la pausa)
  _watchTrackEnd(stream) {
    const tr = stream && stream.getVideoTracks && stream.getVideoTracks()[0];
    tr && tr.addEventListener && tr.addEventListener("ended", () => { this.webcamStream === stream && this._reopenCamera("camera chiusa"); });
  }
  async _reopenCamera(why, now = performance.now()) {
    // NATPF Super Shot: con il video del telefono mai la camera del computer (_remoteStalled: si aspetta il telefono)
    if (this.webcamRemote) return this._remoteStalled(why, now);
    if (!this.webcamActive || this._reopening || now - (this._reopenedAt ?? -Infinity) < ARGON_TRACK.reopenEveryMs) return !1;
    this._reopening = !0; this._reopenedAt = now;
    this._diag({ kind: "riapertura", t: now, motivo: why, stato: "inizio" });
    try {
      const old = this.webcamStream;
      old && old.getTracks().forEach((t) => t.stop());
      const e = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 }, facingMode: "user" },
        audio: !1,
      });
      // spenta durante la riapertura: la camera nuova non serve
      if (!this.webcamActive) { e.getTracks().forEach((t) => t.stop()); return !1; }
      this.webcamStream = e;
      this.videoElem.srcObject = e;
      await this.videoElem.play();
      (this.webcamDuo || this.webcamMode === "argon") && (await this._applyCameraSize(e));
      this._watchTrackEnd(e);
      this.hasPrevFrame = !1; this._lastNewFrameAt = performance.now();
      this._watchFrames();
      this._diag({ kind: "riapertura", t: performance.now(), motivo: why, stato: "riuscita" });
      return !0;
    } catch (err) {
      this.webcamError = { name: err?.name || "", message: err?.message || "" };
      this._diag({ kind: "riapertura", t: performance.now(), motivo: why, stato: "fallita", errore: err?.name || String(err) });
      return !1;
    } finally { this._reopening = !1; }
  }
  disableWebcam() {
    this._visionEpoch = (this._visionEpoch || 0) + 1;
    this._handsLoadingModel?.close();
    if (this.mpHands) Promise.resolve(this.mpHands.close?.()).catch(() => {});
    this.mpHands = null; this._mpBusy = false; this._poseRequested = false; this._poseInferenceBusy = false;
    // (NATPF Super Shot: le tracce del video del telefono sono della chiamata, camera-link.js: non si fermano da qui)
    this.webcamStream && (this.webcamRemote || this.webcamStream.getTracks().forEach((e) => e.stop()), (this.webcamStream = null)),
      (this.webcamRemote = !1), (this.webcamSource = null), (this.remoteStall = null),
      this.videoElem && (this.videoElem.srcObject = null),
      (this.webcamActive = !1),
      (this.hasPrevFrame = !1),
      (this.latestHandLandmarks = null),
      this._resetHandTracking(),
      this._notifyStatus({ webcam: !1, phone: this.phoneState.connected }),
      this._updateWebcamBadgeUI(!1);
  }
  // NATPF: niente mano seguita e niente colpo a metà (webcam riaccesa, mano nuova)
  _resetHandTracking() {
    this.latestHandSeenAt = null; this._hasNewHandResult = false; this._nextHandFrameAt = -Infinity;
    (this._handTrack = null), (this._handOthers = []), (this._handLost = !1), (this._handPick = null), (this._handCapture = null), (this._handLastPos = null), (this._frameMeta = null), this._strokes && this._strokes.reset();
    this._poseCapture = null; this._poseSeenAt = null; this._poseUseUntil = 0; this._hasNewPoseResult = !1; this._poseHand = null; this._poseSource?.reset();
    this._motion && this._motion.reset(); this._motionWaiting = !1;
    this._argonHand = null; this._argonStalls = 0; this._argonSize = null;
    this._duo = null; this._hasNewDuo = false; this._duoList = [];
    this._roiPlan = null; this._mpRoi = ROI_FULL; this._mpResultAt = null;
  }
  // NATPF: livello di carico del modello delle mani (webcam_load.js); prima dell'accensione quello di partenza
  _wcLevel() {
    return (this._wcGov && this._wcGov.level) || WEBCAM_LEVELS[1];
  }
  // NATPF: webcam accesa: video nella pagina (2 px, invisibile: un video fuori dal documento il browser può aggiornarlo
  // di rado), misure e livello di carico (?webcamLivello=piena|leggera|minima lo impone, per confrontare i livelli sullo
  // stesso computer), richiesta e risposta della camera per il registro
  _wcStart(stream) {
    const v = this.videoElem;
    if (v && !v.isConnected && typeof document != "undefined" && document.body) {
      v.style.cssText = "position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0;pointer-events:none";
      document.body.appendChild(v);
    }
    let forced = null;
    try {
      const q = new URLSearchParams(location.search).get("webcamLivello");
      forced = WEBCAM_LEVELS.some((l) => l.id === q) ? q : null;
    } catch {}
    this._wcGov ? this._wcGov.restart() : (this._wcGov = createLoadGovernor({ start: forced || "leggera", fixed: !!forced }));
    this._wcApplied || (this._wcApplied = this._wcLevel().id);
    this._wcStats = createWebcamStats();
    this._wcFlushAt = null;
    this._wcStartedAt = performance.now();
    (this._handState = null), (this._handStateAt = null);
    this._frameWaiting = !1;
    const tr = stream && stream.getVideoTracks && stream.getVideoTracks()[0],
      st = (tr && tr.getSettings && tr.getSettings()) || {};
    this.webcamInfo = {
      chiesto: this._camAsked || { w: 640, h: 480, fps: 30 },
      ottenuto: { w: st.width ?? null, h: st.height ?? null, fps: Number.isFinite(st.frameRate) ? Math.round(st.frameRate * 10) / 10 : null },
      nome: (tr && tr.label) || null,
      livello: this._wcLevel().id,
      fisso: !!forced,
      richiamiFotogrammi: !!(v && typeof v.requestVideoFrameCallback == "function"),
      ...(this.webcamRemote ? { sorgente: this.webcamSource || "telefono" } : {}),
    };
    this._diag({ kind: "camera", ...this.webcamInfo });
  }
  // NATPF: inferenza sull'ultimo fotogramma, in un compito a sé subito dopo il fotogramma del gioco (prima partiva dentro
  // il ciclo di disegno e ne allungava il fotogramma). Un fotogramma arrivato durante un'inferenza si elabora appena
  // quella finisce; quelli superati dal successivo si saltano (solo l'ultimo conta)
  _kickInference() {
    if (this._kickQueued) return;
    this._kickQueued = !0;
    if (!this._kickCh) {
      this._kickCh = new MessageChannel();
      this._kickCh.port1.onmessage = () => {
        this._kickQueued = !1;
        // NATPF: prima il movimento (meno di un millisecondo, è il colpo), poi l'eventuale inferenza
        this._motionWaiting && ((this._motionWaiting = !1), this._motionStep(performance.now()));
        this._frameWaiting && this._sendFrame(performance.now()) && (this._frameWaiting = !1);
      };
      // in Node (prove) il canale non deve tenere vivo il processo
      this._kickCh.port1.unref && this._kickCh.port1.unref();
    }
    this._kickCh.port2.postMessage(0);
  }
  _sendFrame(e) {
    // NATPF: con la webcam di argon-tennis i fotogrammi al modello li manda _argonFrame (come nello zip)
    if (this.webcamMode === "argon") return !1;
    if (!this.mpHands || this._mpBusy || !this.webcamActive || !this.videoElem || this.videoElem.readyState < 2) return !1;
    if (e < (this._nextHandFrameAt ?? -Infinity)) return !1;
    // NATPF: colpi dal movimento e partita in corso: il modello delle mani non serve (ogni inferenza ferma il gioco per
    // 15–40 ms: era il ritardo del browser con la webcam). Gira nel menu e tra una partita e l'altra (mano vista, posa)
    if (this.webcamMode === "motion" && typeof this.webcamInPlay == "function" && this.webcamInPlay()) return !1;
    // Un solo lavoro WASM alla volta. A distanza Pose legge il polso; Hands verifica periodicamente le dita.
    if (this._poseRequested || this._poseLoading || this._poseInferenceBusy || (e < (this._poseUseUntil || 0) && e - (this._mpSentAt ?? -Infinity) < POSE_INPUT.handProbeMs)) return !1;
    // livello di carico cambiato: le opzioni nuove fuori dal richiamo dei risultati, prima dell'invio, e non con un punto
    // in gioco (il modello nuovo si carica: il gioco si ferma per un attimo; canReload lo dà il gioco, natpf_hand.js)
    this._wcPending &&
      (typeof this.canReload != "function" || this.canReload()) &&
      (this.mpHands.setOptions({ maxNumHands: this._wcPending.maxNumHands, modelComplexity: this._wcPending.modelComplexity }), this._diag({ kind: "carico", from: this._wcApplied || null, to: this._wcPending.id, applied: !0 }), (this._wcApplied = this._wcPending.id), (this._wcPending = null));
    const model = this.mpHands, epoch = this._visionEpoch || 0;
    (this._mpBusy = !0),
      (this._nextHandFrameAt = e + 33),
      (this._mpSentAt = e),
      (this._mpSentCapT = this._frameCaptureT(e)),
      model.send({ image: this.videoElem }).catch(() => {
        if (epoch !== (this._visionEpoch || 0) || this.mpHands !== model) return;
        this._mpBusy = !1;
        // NATPF: modello del worker chiuso (un fotogramma oltre il tempo limite): si ricarica nella pagina, invece di
        // restare senza modello con la webcam accesa
        if (this.mpHands?.closed) { this.mpHands = null; this._mpWorkerFailed = !0; this._ensureMediaPipeHands(); }
      });
    return !0;
  }
  // NATPF: istante di cattura dei fotogrammi della camera (requestVideoFrameCallback), per le velocità della mano
  // senza il ritardo variabile dell'inferenza; senza il supporto vale l'istante dell'invio al modello
  _watchFrames() {
    const v = this.videoElem,
      gen = (this._frameGen = (this._frameGen || 0) + 1);
    if (!v || typeof v.requestVideoFrameCallback != "function") return;
    // una sola catena di richiami: quella di una webcam spenta e riaccesa si ferma
    const cb = (now, md) => {
      if (this._frameGen !== gen) return;
      this._frameMeta = { capture: md && Number.isFinite(md.captureTime) ? md.captureTime : now, at: now };
      // NATPF: fotogramma nuovo della camera: misura e inferenza (fuori dal ciclo di disegno)
      this._wcStats && this._wcStats.frame(now, md || {});
      (this._frameWaiting = !0), (this._motionWaiting = this.webcamMode === "motion");
      (this.mpHands || this._motionWaiting) && this._kickInference();
      this.webcamActive && this.videoElem === v && v.requestVideoFrameCallback(cb);
    };
    v.requestVideoFrameCallback(cb);
  }
  _frameCaptureT(e) {
    const m = this._frameMeta;
    return m && e >= m.capture && e - m.capture < 250 ? m.capture : e;
  }
  // NATPF: movimento del fotogramma della camera appena arrivato (webcam_motion.js): immagine ridotta in grigio, poi lo
  // swing che parte. Al gioco solo dentro la finestra che il gioco stesso dà (webcamGate: palla in arrivo, proprio
  // servizio): fuori il movimento è chi si sposta, si sistema, torna in posizione
  _motionStep(e) {
    const v = this.videoElem;
    if (!this.webcamActive || !v || v.readyState < 2) return;
    const W = MOTION.w, H = MOTION.h;
    if (!this._motionCtx) {
      const c = document.createElement("canvas");
      (c.width = W), (c.height = H), (this._motionCtx = c.getContext("2d", { willReadFrequently: !0 })), (this._motionGray = new Uint8Array(W * H));
    }
    const ctx = this._motionCtx;
    if (!ctx) return;
    ctx.drawImage(v, 0, 0, W, H);
    const cap = this._frameCaptureT(e),
      o = this._motion.push({ t: cap, gray: grayFromRGBA(ctx.getImageData(0, 0, W, H).data, W * H, this._motionGray), w: W, h: H });
    if (!o.frame) return;
    this.onTrack && this._diag({ kind: "frame", t: e, captureT: o.frame.t, source: "motion", energy: o.frame.energy, thr: o.frame.thr, x: o.frame.cx, y: o.frame.cy, phase: this._motion.active ? "swing" : "idle" });
    o.start && this._motionSwing(o.start, e);
  }
  // NATPF: swing dal movimento → colpo o lancio, con l'istante stimato del colpo (latenza: anche negativa, il colpo vero
  // è poco dopo l'evento; natpf_skill.eventLatency) e il lato dalla palla (webcamGate). Senza piatto: la direzione viene
  // dal tempo
  _motionSwing(st, e) {
    this.webcamMotionAt = e;
    const g = typeof this.webcamGate == "function" ? this.webcamGate() : null,
      speed = swingSpeed(st.rel),
      latency = +((e - st.swingT) / 1000).toFixed(3),
      type = !g ? null : g.kind === "toss" ? "toss" : "swing";
    this.onTrack && this._diag({ kind: "event", t: e, captureT: st.t, source: "motion", type: type || "nessuno", side: g?.side || null, speed, reason: `movimento ${st.rel.toFixed(1)}× la soglia${g ? `, ${g.kind}${Number.isFinite(g.ttc) ? ` a ${Math.round(g.ttc * 1000)} ms dalla palla` : ""}` : ", fuori dalla finestra del colpo"}` });
    if (!g) return;
    this.lastWebcamTriggerMs = e;
    if (type === "toss") return void this._emitToss({ source: "webcam", shotType: "lob", speed, dirX: 0, dirY: -0.9 });
    this._emitSwing({
      source: "webcam", side: g.side || null, handedSide: !!g.side, shotType: g.kind === "serve" ? "flat" : "topspin", speed, dirX: 0, dirY: -0.4,
      natpf: { aim: "swing", latency, wrist: 0, source: "webcam", hand: this.handPreference || "right" },
    });
  }
  // NATPF: webcam di argon-tennis (zip consegnato dall'utente il 29/10, src/motion_controls.js del motore base):
  // risultati del modello delle mani, fotogramma (mano o, senza, flusso ottico) e scia del movimento → colpo o lancio.
  // Il codice è quello dello zip; da NATPF solo le misure e la diagnostica (onTrack) e webcamMotionAt (pannello)
  _onArgonHandResults(i) {
    this._mpBusy = false;
    const now = performance.now();
    Number.isFinite(this._mpSentAt) && ((this.lastInferMs = now - this._mpSentAt), this._wcStats && this._wcStats.infer(this.lastInferMs));
    this._argonStalls = 0;
    this._mpResultAt = now;
    // NATPF: mani trovate su un ritaglio (mano lontana, webcam_roi.js): punti riportati all'immagine intera
    const roi = this._mpRoi;
    if (roi && !roi.full && i && Array.isArray(i.multiHandLandmarks)) i = { ...i, multiHandLandmarks: i.multiHandLandmarks.map((lm) => roiToFull(lm, roi)) };
    // NATPF: webcam per due: tutte le mani trovate, le assegna webcam_duo.js (_duoFrame)
    if (this.webcamDuo) {
      const list = (i && i.multiHandLandmarks) || [];
      this._duoList = list; this._hasNewDuo = true;
      list.length && ((this.latestHandSeenAt = now), (this._handSeenForFlow = now));
      return;
    }
    // NATPF: una sola mano seguita (webcam_argon_track.js): al primo aggancio la più grande, poi la più vicina a quella
    // e solo se compatibile (velocità possibile, grandezza); le altre (mano libera, altre persone) come non viste
    const aspect = this._videoAspect(),
      list = i && i.multiHandLandmarks,
      k = argonPickHand(list, this._argonHand, now, aspect),
      lm = k >= 0 ? list[k] : null,
      ok = lm && argonSameHand(argonHandPoint(lm), argonHandSize(lm, aspect), this._argonHand && { ...this._argonHand, size: this._argonSize }, now);
    lm && !ok && this.onTrack && this._diag({ kind: "frame", t: now, captureT: now, source: null, hands: list.length, reason: "mano diversa da quella seguita" });
    ok
      ? ((this.latestHandLandmarks = lm), (this.latestHandSeenAt = now), (this._handSeenForFlow = now), (this._hasNewHandResult = true))
      : (this.latestHandLandmarks = null);
  }
  // NATPF: modello delle mani senza risposta da ARGON_TRACK.stallMs: si sblocca; dopo stallReload blocchi di fila si
  // ricarica (prima restava «occupato» per sempre: solo flusso ottico fino a riaccendere la webcam)
  _argonWatchModel(e) {
    if (!this._mpBusy || !Number.isFinite(this._mpSentAt) || e - this._mpSentAt < ARGON_TRACK.stallMs) return;
    this._mpBusy = false;
    this._argonStalls = (this._argonStalls || 0) + 1;
    const reload = this._argonStalls >= ARGON_TRACK.stallReload && !this._mpLoading;
    this._diag({ kind: "modello", t: e, stato: reload ? "ricaricato" : "sbloccato", blocchi: this._argonStalls });
    if (!reload) return;
    const old = this.mpHands;
    this._argonStalls = 0;
    this.mpHands = null;
    old && Promise.resolve(old.close?.()).catch(() => {});
    typeof this._ensureMediaPipeHands == "function" && this._ensureMediaPipeHands();
  }
  _argonFrame(e) {
    if (this.webcamDuo) return void this._duoFrame(e);
    const t = this.videoElem.currentTime !== this._lastVideoTime;
    this._argonWatchModel(e);
    if (
      (t &&
        ((this._lastVideoTime = this.videoElem.currentTime),
        this.mpHands &&
          !this._mpBusy &&
          ((this._mpBusy = true),
          (this._mpSentAt = e),
          // NATPF: immagine intera o, con la mano lontana, un ritaglio attorno alla mano (webcam_roi.js, _argonModelImage)
          this.mpHands.send({ image: this._argonModelImage(e) }).catch(() => {
            this._mpBusy = false;
          }))),
      this.latestHandLandmarks && e - (this.latestHandSeenAt || 0) < 240)
    ) {
      if (!this._hasNewHandResult) return;
      this._hasNewHandResult = false;
      const c = this.latestHandLandmarks,
        b = c[0],
        w = c[9],
        S = 1 - (b.x * 0.45 + w.x * 0.55),
        _ = b.y * 0.45 + w.y * 0.55,
        // NATPF: mano ritrovata dopo un buco breve senza colpi: la scia riparte dall'ultimo punto prima del buco
        // (lo spostamento attraverso il buco è il colpo; webcam_argon_track.js)
        from = this._lastWebcamSource !== "mediapipe" ? argonBridgeStart(this._argonHand, e, this.lastWebcamTriggerMs) : null;
      for (
        this.smoothedCentroid.x = S,
          this.smoothedCentroid.y = _,
          this._argonHand = { x: S, y: _, t: e },
          // grandezza della mano (media lenta): a distanza i movimenti contano in proporzione
          (this._argonSize = ((z) => (z == null ? this._argonSize : this._argonSize == null ? z : this._argonSize + (z - this._argonSize) * 0.2))(argonHandSize(c, this._videoAspect()))),
          (!this._webcamTrail || this._lastWebcamSource !== "mediapipe") && (this._webcamTrail = from ? [from] : []),
          this._lastWebcamSource = "mediapipe",
          this._webcamTrail.push({ x: S, y: _, t: e });
        this._webcamTrail.length > 5 || (this._webcamTrail.length > 2 && e - this._webcamTrail[0].t > 160);

      )
        this._webcamTrail.shift();
      this.onTrack && this._diag({ kind: "frame", t: e, captureT: e, source: "hands", x: S, y: _, inferMs: this.lastInferMs ?? null, ...(this._mpRoi && !this._mpRoi.full ? { zoom: 1 / this._mpRoi.w } : {}) });
      this._argonEvaluateHandTrail(e, true);
      return;
    }
    if (!t) return;
    // NATPF: mano persa da poco a metà immagine (mosso del colpo): si aspetta che torni, niente flusso ottico; uscita dal
    // bordo o assente da più di ARGON_TRACK.bridgeMs: flusso ottico, che riparte da un'immagine nuova (prima
    // confrontava con l'ultima elaborata, anche di secondi prima: movimento enorme e colpi al limite)
    if (this._lastWebcamSource === "mediapipe" || argonBridging(this._argonHand, e)) {
      this.hasPrevFrame = !1;
      if (argonBridging(this._argonHand, e)) return;
      this._lastWebcamSource = "attesa";
      this.onTrack && this._diag({ kind: "frame", t: e, captureT: e, source: null, reason: argonNearEdge(this._argonHand) ? "mano uscita dal bordo" : "mano non tornata" });
    }
    const a = this.flowWidth,
      n = this.flowHeight,
      h = this.offscreenCtx;
    h.save(), h.scale(-1, 1), h.drawImage(this.videoElem, -a, 0, a, n), h.restore();
    const p = h.getImageData(0, 0, a, n).data,
      cur = this._argonLuma && this._argonLuma.length === a * n ? this._argonLuma : (this._argonLuma = new Float32Array(a * n));
    for (let k = 0; k < a * n; k++) cur[k] = (p[k * 4] * 0.299 + p[k * 4 + 1] * 0.587 + p[k * 4 + 2] * 0.114) / 255;
    // NATPF: flusso ottico dello zip in webcam_argon_track.argonFlowBlob (lo stesso della webcam per due, per metà)
    const blob = this.hasPrevFrame ? argonFlowBlob(cur, this.prevLuma, a, n) : null;
    // mappa del movimento per l'anteprima della webcam (come nello zip)
    if (this.hasPrevFrame) for (let k = 0; k < a * n; k++) { const X = Math.abs(cur[k] - this.prevLuma[k]); this.motionEnergyMap[k] = this.motionEnergyMap[k] * 0.45 + (X > 0.11 ? X : 0) * 0.55; }
    this.prevLuma.set(cur);
    if (!this.hasPrevFrame) {
      (this.hasPrevFrame = true), (this._webcamTrail = []);
      return;
    }
    if (blob) {
      const c = blob.x,
        b = blob.y;
      for (
        this.smoothedCentroid.x = this.smoothedCentroid.x * 0.35 + c * 0.65,
          this.smoothedCentroid.y = this.smoothedCentroid.y * 0.35 + b * 0.65,
          (!this._webcamTrail || this._lastWebcamSource !== "flow") && (this._webcamTrail = []),
          this._lastWebcamSource = "flow",
          this._webcamTrail.push({ x: this.smoothedCentroid.x, y: this.smoothedCentroid.y, t: e });
        this._webcamTrail.length > 5 || (this._webcamTrail.length > 2 && e - this._webcamTrail[0].t > 160);

      )
        this._webcamTrail.shift();
      this.onTrack && this._diag({ kind: "frame", t: e, captureT: e, source: "flow", x: this.smoothedCentroid.x, y: this.smoothedCentroid.y });
      this._argonEvaluateHandTrail(e, false);
    } else
      (this.motionVector.vx *= 0.72),
        (this.motionVector.vy *= 0.72),
        (this.motionVector.mag *= 0.72),
        this._webcamTrail && this._webcamTrail.length > 0 && e - this._webcamTrail[this._webcamTrail.length - 1].t > 150 && (this._webcamTrail = []);
  }
  // NATPF: webcam per due (stesso schermo con una webcam, webcam_duo.js): un fotogramma al modello delle mani (come la
  // webcam per uno), le mani trovate alle due corsie, il flusso ottico per metà a chi non ha la mano, i colpi al P1 o al P2
  _duoFrame(e) {
    const v = this.videoElem, t = v.currentTime !== this._lastVideoTime;
    this._argonWatchModel(e);
    this._duo ||= new DuoTracker();
    if (t) {
      this._lastVideoTime = v.currentTime;
      if (this.mpHands && !this._mpBusy) {
        (this._mpBusy = true), (this._mpSentAt = e), (this._mpRoi = ROI_FULL);
        this.mpHands.send({ image: v }).catch(() => { this._mpBusy = false; });
      }
    }
    if (this._hasNewDuo) {
      this._hasNewDuo = false;
      for (const ev of this._duo.hands(this._duoList, e, this._videoAspect())) this._duoEmit(ev, e);
      if (this.onTrack) for (const id of DUO_PLAYERS) { const L = this._duo.lanes[id]; L.handNow && this._diag({ kind: "frame", t: e, captureT: e, source: "hands", chosen: id, hands: this._duoList.length, x: L.hand.x, y: L.hand.y, inferMs: this.lastInferMs ?? null }); }
    }
    if (!t || !this.offscreenCtx) return;
    const a = this.flowWidth, n = this.flowHeight, h = this.offscreenCtx;
    h.save(), h.scale(-1, 1), h.drawImage(v, -a, 0, a, n), h.restore();
    const p = h.getImageData(0, 0, a, n).data,
      cur = this._argonLuma && this._argonLuma.length === a * n ? this._argonLuma : (this._argonLuma = new Float32Array(a * n));
    for (let k = 0; k < a * n; k++) cur[k] = (p[k * 4] * 0.299 + p[k * 4 + 1] * 0.587 + p[k * 4 + 2] * 0.114) / 255;
    // flusso dall'immagine subito prima (la base si rinnova a ogni fotogramma), solo per chi non ha la mano
    if (this.hasPrevFrame)
      for (const id of DUO_PLAYERS) {
        if (!this._duo.wantsFlow(id, e)) continue;
        const blob = argonFlowBlob(cur, this.prevLuma, a, n, this._duo.cols(id)), ev = this._duo.flow(id, blob, e, this._videoAspect());
        blob && this.onTrack && this._diag({ kind: "frame", t: e, captureT: e, source: "flow", chosen: id, x: blob.x, y: blob.y });
        ev && this._duoEmit(ev, e);
      }
    this.prevLuma.set(cur), (this.hasPrevFrame = true);
  }
  _duoEmit(v, e) {
    this.lastWebcamTriggerMs = e; this.webcamMotionAt = e;
    const ev = { source: "webcam", side: v.side, shotType: v.shotType, speed: v.speed, dirX: v.dirX, dirY: v.dirY };
    this.onTrack && this._diag({ kind: "event", t: e, captureT: e, type: v.type, side: v.side, shotType: v.shotType, speed: v.speed, dirX: v.dirX, dirY: v.dirY, source: v.source, chosen: v.who, reason: `webcam per due, ${v.who === "p2" ? "Player 2" : "Player 1"}` });
    // NATPF B15: il lato della scia è nella convenzione del destro (verso destra = rovescio); il P2 mancino lo scambia
    // qui, come NatpfHand (leftySide) fa per il P1 (prima il suo dritto arrivava al motore come rovescio)
    const p2Hand = this.p2HandPreference === "left" ? "left" : "right", p2Side = p2Hand === "left" && (ev.side === "forehand" || ev.side === "backhand") ? (ev.side === "forehand" ? "backhand" : "forehand") : ev.side;
    if (v.who === "p2") v.type === "toss" ? this._emitP2Toss({ ...ev, side: p2Side, hand: p2Hand }) : this._emitP2Swing({ ...ev, side: p2Side, hand: p2Hand });
    else v.type === "toss" ? this._emitToss(ev) : this._emitSwing(ev);
  }
  // NATPF: webcam per due accesa o spenta (stesso schermo, natpf_split_ui.js): corsie da capo, modello con più mani, camera
  // al campo visivo più largo che dà (webcam_duo.widestCamera); spegnendola la camera torna a 640×480
  // NATPF Super Shot: il telefono come telecamera è per una persona. Con la sorgente «telefono» la webcam per due usa la
  // webcam del computer (duoTookPhone: la scelta del telefono tenuta da parte, il pannello lo dice, natpf_telecamera.js) e
  // spegnendola si torna al telefono. Mai la webcam per due sul video del telefono
  setWebcamDuo(on) {
    on = !!on;
    if (this.webcamDuo === on) return;
    if (on && (this.cameraSource === "telefono" || this.webcamRemote)) {
      this.setCameraSource("computer");
      this.webcamRemote && this.disableWebcam();
      this._duoSource = "telefono"; this.duoTookPhone = !0;
    } else if (!on) this.duoTookPhone = !1;
    this.webcamDuo = on;
    if (!on && this._duoSource) { const s = this._duoSource; this._duoSource = null; this.setCameraSource(s); }
    this._duo = new DuoTracker(); this._hasNewDuo = false; this._duoList = [];
    this._webcamTrail = null; this._lastWebcamSource = null; this._argonHand = null; this._roiPlan = null; this._mpRoi = ROI_FULL;
    this.mpHands?.setOptions?.({ maxNumHands: on ? DUO_HANDS : ARGON_HANDS_OPTIONS.maxNumHands });
    // (NATPF Super Shot: il formato del video del telefono lo decide il telefono)
    this.webcamStream && !this.webcamRemote && this._applyCameraSize(this.webcamStream);
  }
  // camera della webcam per due al campo visivo più largo (prima la risoluzione, poi lo zoom a parte: senza il permesso
  // del controllo della camera lo zoom può essere rifiutato, e non deve far perdere la risoluzione)
  async _applyCameraSize(stream) {
    const tr = stream && stream.getVideoTracks && stream.getVideoTracks()[0];
    if (!tr || !tr.applyConstraints) return null;
    if (!this.webcamDuo) {
      // NATPF: webcam per uno da 1 a 4 m (webcam_roi.js): il formato della camera dentro 1280×720 con almeno 24 fotogrammi al
      // secondo, altrimenti 640×480 come prima (?webcam640=1 lo impone, per confrontare sullo stesso computer)
      let small = this.webcamMode !== "argon";
      try { small ||= new URLSearchParams(location.search).get("webcam640") === "1"; } catch {}
      const tries = small ? [{ width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } }] : singleCameraAttempts(tr.getCapabilities ? tr.getCapabilities() : null);
      for (const a of tries) if (await tr.applyConstraints(a).then(() => !0, () => !1)) { this._camAsked = { w: a.width?.ideal ?? a.width, h: a.height?.ideal ?? a.height, fps: 30 }; break; }
      if (small) return null;
      const st = (tr.getSettings && tr.getSettings()) || {}, got = { w: st.width ?? null, h: st.height ?? null, fps: Number.isFinite(st.frameRate) ? Math.round(st.frameRate * 10) / 10 : null };
      this.webcamInfo && ((this.webcamInfo.chiesto = this._camAsked || this.webcamInfo.chiesto), (this.webcamInfo.ottenuto = got));
      // all'apertura lo registra _wcStart (con quanto chiesto qui); dopo (riapertura, webcam per due spenta) qui
      this.webcamActive && this._diag({ kind: "camera", chiesto: this._camAsked || null, ottenuto: got, nome: tr.label || null, livello: "per uno", fisso: !1, richiamiFotogrammi: null });
      return st;
    }
    const c = widestCamera(tr.getCapabilities ? tr.getCapabilities() : null);
    if (!c) return null;
    // (webcam_duo.cameraAttempts: la più grande con almeno 24 fotogrammi al secondo, poi 1280 di larghezza, poi senza vincolo)
    for (const a of cameraAttempts(c)) if (await tr.applyConstraints(a).then(() => !0, () => !1)) break;
    if (Number.isFinite(c.zoom)) await tr.applyConstraints({ advanced: [{ zoom: c.zoom }] }).catch(() => {});
    const st = (tr.getSettings && tr.getSettings()) || {};
    this._diag({ kind: "camera", chiesto: { w: c.width, h: c.height, fps: 30 }, ottenuto: { w: st.width ?? null, h: st.height ?? null, fps: Number.isFinite(st.frameRate) ? Math.round(st.frameRate * 10) / 10 : null }, nome: tr.label || null, livello: "per due", fisso: !1, richiamiFotogrammi: null });
    return st;
  }
  // NATPF: immagine data al modello delle mani (webcam_roi.js): il video intero come prima (nessuna copia) o, con la mano
  // lontana, un ritaglio attorno alla mano ai pixel veri della camera (canvas, mai più di 640 pixel di larghezza); i
  // punti trovati tornano all'immagine intera (_onArgonHandResults). Il ritaglio usato resta in _mpRoi fino al risultato
  // (un fotogramma in volo alla volta). Senza canvas (prove senza browser) il video intero; le prove danno un _roiCtx finto
  _argonModelImage(e) {
    const v = this.videoElem, vw = v.videoWidth || 640, vh = v.videoHeight || 480;
    this._roiPlan ||= new RoiPlanner();
    const h = this._argonHand, seenAt = this.latestHandSeenAt;
    const hand = h && Number.isFinite(seenAt) ? { x: h.x, y: h.y, size: this._argonSize, seenAt } : null;
    const roi = this._roiPlan.next(e, hand, Number.isFinite(this._mpResultAt) && Number.isFinite(seenAt) && this._mpResultAt > seenAt);
    if (roi.full) return (this._mpRoi = ROI_FULL), v;
    if (!this._roiCtx && typeof document != "undefined" && document.createElement) {
      const c = document.createElement("canvas");
      this._roiCtx = (c.getContext && c.getContext("2d", { alpha: !1 })) || null;
    }
    const ctx = this._roiCtx;
    if (!ctx) return (this._mpRoi = ROI_FULL), v;
    const px = roiPixels(roi, vw, vh), c = ctx.canvas;
    if (c && (c.width !== px.cw || c.height !== px.ch)) (c.width = px.cw), (c.height = px.ch);
    ctx.drawImage(v, px.sx, px.sy, px.sw, px.sh, 0, 0, px.cw, px.ch);
    this._mpRoi = roi;
    return c || v;
  }
  _argonEvaluateHandTrail(e, t) {
    // NATPF: regole dello zip in webcam_argon_track.argonTrailEvent (la stessa funzione della webcam per due); mano lontana:
    // movimento ingrandito in proporzione alla sua grandezza (argonScale; il flusso ottico no, non sa quanto è lontana).
    // Camera 16:9 (webcam_roi.js): x e grandezza della mano riportate alla geometria 4:3 su cui lo zip è tarato
    // (argonAspectK); la scia, il ritaglio e il bordo restano sulle coordinate vere
    const aspect = this._videoAspect();
    const o = argonTrailEvent(this._webcamTrail, { hand: t, scale: argonScale(this._argonSize, aspect), aspect, now: e, lastTrigger: this.lastWebcamTriggerMs });
    if (!o) return;
    (this.motionVector.vx = o.motion.vx), (this.motionVector.vy = o.motion.vy), (this.motionVector.mag = o.motion.mag);
    const v = o.event;
    if (!v) return;
    (this.lastWebcamTriggerMs = e), (this._webcamTrail = [v.last]), (this.webcamMotionAt = e);
    const ev = { source: "webcam", side: v.side, shotType: v.shotType, speed: v.speed, dirX: v.dirX, dirY: v.dirY };
    this.onTrack && this._diag({ kind: "event", t: e, captureT: e, source: t ? "hands" : "flow", type: v.type, ...ev, source: t ? "hands" : "flow", reason: v.type === "toss" ? "argon-tennis: mano che sale veloce" : "argon-tennis: scia veloce e dritta" });
    v.type === "toss" ? this._emitToss(ev) : this._emitSwing(ev);
  }
  _videoAspect() {
    const v = this.videoElem;
    return v && v.videoWidth > 0 && v.videoHeight > 0 ? v.videoHeight / v.videoWidth : 0.75;
  }
  _diag(o) {
    if (typeof this.onTrack == "function")
      try {
        this.onTrack(o);
      } catch (e) {
        console.error(e);
      }
  }
  // NATPF: diagnostica di un fotogramma elaborato (s: campione della mano o del flusso; senza, source null)
  _diagFrame(e, s) {
    const h = this._handPick;
    this._diag({ kind: "frame", t: e, captureT: s ? s.t : this._frameCaptureT(e), source: s ? s.src : null, hands: h ? h.hands : null, chosen: h ? h.chosen : null, reason: h ? h.reason : null, x: s ? s.x : null, y: s ? s.y : null, inferMs: s?.src === "pose" ? this._poseInferMs ?? null : this.lastInferMs ?? null, phase: this._strokes.state.phase });
  }
  // NATPF: risultato del modello delle mani: la mano da seguire tra quelle trovate (continuità, lateralità, taglia),
  // non la prima della lista (una mano che entra, di un passante o la mano libera, la prendeva e la teneva). Un solo
  // soggetto: le altre mani viste (un'altra persona, la mano libera) si ricordano e non prendono il posto di quella di
  // chi gioca quando si perde (trackOthers)
  _onHandResults(i) {
    this._mpBusy = !1;
    // NATPF: un fotogramma arrivato durante l'inferenza: subito il prossimo
    this._frameWaiting && this._kickCh && this._kickInference();
    const now = performance.now(),
      lms = (i && i.multiHandLandmarks) || [],
      hd = (i && i.multiHandedness) || [],
      aspect = this._videoAspect(),
      T = this._handTrack,
      hands = lms.map((lm, k) => ({ lm, label: hd[k] && hd[k].label, score: hd[k] && hd[k].score }));
    this.lastInferMs = this.mpHands?.inWorker ? this.mpHands.lastInferMs : Number.isFinite(this._mpSentAt) ? now - this._mpSentAt : null;
    // NATPF: misura dell'inferenza e livello di carico (il cambio si applica al prossimo invio)
    if (this._wcStats) {
      this._wcStats.infer(this.lastInferMs);
      const ch = this._wcGov && this._wcGov.push(this.lastInferMs);
      ch && ((this._wcPending = ch.level), this.webcamInfo && (this.webcamInfo.livello = ch.level.id), this._diag({ kind: "carico", from: ch.from.id, to: ch.level.id, p50: ch.p50, reason: ch.why }));
    }
    const pick = pickHand(hands, { track: T, others: this._handOthers || [], t: now, prefer: this.handPreference, aspect });
    this._handOthers = trackOthers(this._handOthers || [], hands, { chosen: pick.index, track: T, t: now, aspect });
    this._handPick = { hands: lms.length, chosen: pick.index, reason: pick.reason };
    if (pick.index < 0) {
      (this.latestHandLandmarks = null), T && !this._handLost && ((this._handLost = !0), this._diag({ kind: "lost", t: now, hands: lms.length, reason: pick.reason }));
      return;
    }
    const lm = lms[pick.index],
      p = handPoint(lm),
      u = -p.y * aspect,
      size = handSize(lm, aspect),
      fresh = !T || now - T.t > 500,
      dt = T ? Math.max(0.016, (now - T.t) / 1000) : 0;
    (this._handTrack = {
      x: p.x,
      u,
      vx: fresh ? 0 : (p.x - T.x) / dt,
      vu: fresh ? 0 : (u - T.u) / dt,
      t: now,
      size: size > 1e-4 ? size : T ? T.size : 0,
      k: this._strokes.state.k,
      label: (hd[pick.index] && hd[pick.index].label) || null,
    }),
      // NATPF: mano ritrovata dopo un po': i colpi contano da quando sta ferma (una mano che entra in movimento no)
      fresh && this._strokes.reset(),
      (fresh || this._handLost) && this._diag({ kind: "found", t: now, hands: lms.length, reason: pick.reason }),
      (this._handLost = !1),
      (this._poseUseUntil = 0),
      (this.latestHandLandmarks = lm),
      (this.latestHandSeenAt = now),
      (this._handCapture = { lm, t: Number.isFinite(this._mpSentCapT) ? this._mpSentCapT : now }),
      (this._hasNewHandResult = !0);
  }
  _onPoseResults(results, captureT, now = performance.now()) {
    if (!this.webcamActive || captureT < (this._wcStartedAt ?? -Infinity)) return;
    this._poseSource ||= new PoseStrokeSource();
    if (this._poseHand && this._poseHand !== this.handPreference){
      this._poseCapture = null; this._poseSeenAt = null; this._hasNewPoseResult = !1; this._poseUseUntil = 0;
      if (this._lastWebcamSource === "pose"){ this._strokes.reset(); this.handTracker.reset(); }
    }
    this._poseHand = this.handPreference;
    const anchor = this._handTrack ? { ...this._handTrack, y: -this._handTrack.u/this._videoAspect() } : null;
    const sample = this._poseSource.push(results?.poseLandmarks, { now, captureT, hand: this.handPreference, aspect: this._videoAspect(), anchor });
    if (!sample) return;
    this._poseCapture = sample; this._hasNewPoseResult = !0; this._poseSeenAt = now;
    if (!this.latestHandLandmarks || now - (this.latestHandSeenAt || 0) >= 240) this._poseUseUntil = now + POSE_INPUT.freshMs;
  }
  // NATPF: un campione della mano (o del flusso ottico) al riconoscimento dei colpi, poi gli eventi decisi
  _strokeSample(s, e) {
    const evs = this._strokes.push({ ...s, aspect: this._videoAspect(), canToss: typeof this.canToss == "function" ? !!this.canToss() : null }),
      o = this._strokes.motion();
    o && ((this.motionVector.vx = o.vx), (this.motionVector.vy = o.vy), (this.motionVector.mag = o.mag));
    this.onTrack && this._diagFrame(e, s);
    for (const v of evs) {
      // NATPF: conferma di un colpo anticipato (arriva dopo l'impatto): solo diagnostica, al gioco niente
      if (v.type === "confirm") {
        const p = v.early || {};
        this.onTrack && this._diag({ kind: "confirm", t: e, captureT: s.t, source: s.src, side: v.side, shotType: v.shotType, reason: `${v.agree ? "come il colpo anticipato" : `diverso dal colpo anticipato (${p.side || "-"} ${p.shotType || "-"})`}: ${v.why}` });
        continue;
      }
      this.lastWebcamTriggerMs = e;
      this.onTrack && this._diag({ kind: "event", t: e, captureT: s.t, source: s.src, type: v.type, side: v.side, shotType: v.shotType, speed: v.speed, dirX: v.dirX, dirY: v.dirY, reason: v.why });
      v.type === "toss"
        ? this._emitToss({ source: "webcam", side: v.side, shotType: "lob", speed: v.speed, dirX: v.dirX, dirY: -0.9 })
        : this._emitSwing({ source: "webcam", side: v.side, shotType: v.shotType, speed: v.speed, dirX: v.dirX, dirY: v.dirY });
    }
  }
  // NATPF: stato della mano, nel registro a ogni cambio con la durata dello stato finito: valida (vista ora), degradata
  // (persa da 0,25 s: il flusso ottico può finire un colpo), persa (oltre HAND_FLOW_MAX_MS o mai vista: nessun colpo),
  // ripresa (ritrovata dopo una perdita: per 0,6 s; i colpi contano da quando sta ferma, webcam_strokes.js), movimento
  // (modello delle mani non disponibile: solo flusso ottico)
  _handStateTick(e) {
    const seen = this._webcamSeenAt(),
      age = seen == null || (this._wcStartedAt != null && seen < this._wcStartedAt) ? Infinity : e - seen,
      prev = this._handState;
    const st = this.webcamMode === "motion" || (!this.mpHands && !this._poseModelReady)
      ? "movimento"
      : age > HAND_FLOW_MAX_MS
        ? "persa"
        : age > 250
          ? prev === "persa" ? "persa" : "degradata"
          : prev === "persa" || (prev === "ripresa" && e - this._handStateAt < 600) ? "ripresa" : "valida";
    if (st === prev) return;
    this._diag({ kind: "stato", t: e, from: prev || null, to: st, ms: this._handStateAt != null ? Math.round(e - this._handStateAt) : null });
    (this._handState = st), (this._handStateAt = e);
  }
  // NATPF: salute della webcam per la pausa della partita (natpf_webcam_watch.js): accesa, modello delle mani, da quanto
  // non si vede la mano (dall'accensione se mai vista), da quanto non arriva un fotogramma della camera
  webcamHealth(now = performance.now()) {
    const seen = this._webcamSeenAt(),
      from = this._wcStartedAt ?? now;
    return {
      active: !!this.webcamActive,
      // NATPF: con i colpi dal movimento la mano non si giudica (il modello non gira in partita): pausa solo per la camera
      // (né con la webcam di argon-tennis: nello zip la partita non si ferma mai)
      model: this.webcamMode === "hands" && (!!this.mpHands || !!this._poseModelReady),
      handAgeMs: seen == null || seen < from ? now - from : now - seen,
      // (NATPF Super Shot: video del telefono che non ha ancora dato un fotogramma: fermo da quando è arrivato)
      frameAgeMs: this._frameMeta && Number.isFinite(this._frameMeta.at) ? now - this._frameMeta.at : this.webcamRemote ? now - (this._remoteSince ?? now) : null,
      state: this._handState || null,
      // NATPF Super Shot: il video è (o deve essere) quello del telefono: motivi e testi della pausa sono del telefono
      ...(this.webcamRemote || this.cameraSource === "telefono" ? { source: "telefono" } : {}),
    };
  }
  _webcamSeenAt() {
    const seen = Math.max(this._handSeenForFlow ?? -Infinity, this._poseSeenAt ?? -Infinity);
    return Number.isFinite(seen) ? seen : null;
  }
  // NATPF: posa della mano per la racchetta (liveInput), null se la webcam è spenta o la mano non si vede
  webcamLiveInput(e = performance.now()) {
    return this.webcamActive ? this.handTracker.sample(e) : null;
  }
  async toggleWebcam() {
    return this.webcamActive ? (this.disableWebcam(), !1) : this.enableWebcam();
  }
  _processWebcamFrame() {
    if (!this.webcamActive || !this.videoElem || this.videoElem.readyState < 2) return;
    const e = performance.now(),
      t = this.videoElem.currentTime !== this._lastVideoTime;
    // NATPF: misure della webcam, una volta al secondo nel registro
    if (this._wcStats) {
      this._wcFlushAt == null && (this._wcFlushAt = e);
      e - this._wcFlushAt >= 1000 && (this._diag({ kind: "ritmo", ...this._wcStats.flush(e - this._wcFlushAt), worker: !!this.mpHands?.inWorker, livello: this._wcLevel().id }), (this._wcFlushAt = e));
    }
    this._wcStats && this._handStateTick(e);
    // NATPF: camera ferma (nessun fotogramma nuovo da ARGON_TRACK.frameStallMs): si riapre da sola
    // (dopo una pausa del ciclo del gioco, scheda nascosta, si riparte da adesso)
    t || this._lastNewFrameAt == null || e - (this._frameCheckAt ?? e) > 500 ? (this._lastNewFrameAt = e) : e - this._lastNewFrameAt > ARGON_TRACK.frameStallMs && this._reopenCamera("camera ferma", e);
    this._frameCheckAt = e;
    if (this.webcamMode === "argon") return void this._argonFrame(e);
    // NATPF: l'inferenza la fanno partire i richiami dei fotogrammi (_watchFrames); qui solo se non arrivano (browser
    // senza il supporto, richiami fermi da 150 ms: thread molto occupato). Con i richiami visti almeno una volta anche
    // da qui in un compito a sé dopo il fotogramma; senza (browser che non li ha), subito come prima
    t &&
      ((this._lastVideoTime = this.videoElem.currentTime),
      (!this._frameMeta || e - this._frameMeta.at > 150) && (this._frameMeta && this.mpHands ? ((this._frameWaiting = !0), this._kickInference()) : this._sendFrame(e)),
      // NATPF: movimento da qui solo senza i richiami dei fotogrammi (o fermi): con i richiami lo misura _watchFrames
      this.webcamMode === "motion" && (!this._frameMeta || e - this._frameMeta.at > 150) && this._motionStep(e));
    // NATPF: colpi dal movimento (_motionStep): la mano e il corpo, quando i modelli girano, danno solo la posa della
    // racchetta; niente colpi dalla mano né dal flusso ottico
    const motion = this.webcamMode === "motion";
    if (this.latestHandLandmarks && e - (this.latestHandSeenAt || 0) < 240) {
      if (!this._hasNewHandResult) return;
      this._hasNewHandResult = !1;
      // NATPF: la mano scelta (_onHandResults), con l'istante di cattura del suo fotogramma quando c'è
      const c = this.latestHandLandmarks,
        p = handPoint(c),
        cap = this._handCapture && this._handCapture.lm === c ? this._handCapture.t : e;
      (this.smoothedCentroid.x = p.x),
        (this.smoothedCentroid.y = p.y),
        (this._lastWebcamSource = "hands"),
        (this._handSeenForFlow = e),
        (this._handLastPos = { x: p.x, y: p.y }),
        this.handTracker.push(handPoseFromLandmarks(c), e),
        this._wcStats && this._wcStats.use(e - cap),
        motion || this._strokeSample({ t: cap, x: p.x, y: p.y, src: "hands", scale: handSize(c, this._videoAspect()) }, e);
      return;
    }
    const pose = this._poseCapture;
    if (pose && e - (this._poseSeenAt ?? -Infinity) < POSE_INPUT.freshMs) {
      if (!this._hasNewPoseResult) return;
      this._hasNewPoseResult = !1;
      this.smoothedCentroid.x = pose.x; this.smoothedCentroid.y = pose.y;
      this._lastWebcamSource = "pose"; this._handLastPos = { x: pose.x, y: pose.y };
      this.handTracker.push(pose.pose, e);
      this._wcStats && this._wcStats.use(e - pose.t);
      motion || this._strokeSample(pose, e);
      return;
    }
    if (!t || motion) return;
    // NATPF: mano persa da poco (il mosso nella parte veloce dello swing): si aspetta che torni, il colpo continua sulla
    // traccia della mano invece di ripartire sul flusso ottico
    if (e - (this._handSeenForFlow ?? -1e9) < 220) {
      this.onTrack && this._diagFrame(e, null);
      return;
    }
    // NATPF: mano persa da oltre HAND_FLOW_MAX_MS (o mai vista) con il modello delle mani attivo: niente colpi dal flusso
    // ottico, che sarebbero inventati (il corpo, l'altra mano, chi passa), e niente lettura dei pixel. Il flusso resta
    // per finire un colpo appena perso per il mosso e come unico ingresso quando il modello non c'è
    if ((this.mpHands || this._poseModelReady) && e - (this._webcamSeenAt() ?? -1e9) > HAND_FLOW_MAX_MS) {
      this.onTrack && this._diagFrame(e, null);
      return;
    }
    // NATPF: il fotogramma di confronto è vecchio (la mano si vedeva, il flusso era fermo): si riparte da questo
    const stale = !this.hasPrevFrame || e - (this._flowAt ?? -1e9) > 250;
    this._flowAt = e;
    const a = this.flowWidth,
      n = this.flowHeight,
      h = this.offscreenCtx;
    h.save(), h.scale(-1, 1), h.drawImage(this.videoElem, -a, 0, a, n), h.restore();
    const p = h.getImageData(0, 0, a, n).data;
    let f = 0;
    const s = 8,
      l = 6,
      r = a / s,
      o = n / l,
      y = new Float32Array(s * l),
      P = new Float32Array(s * l),
      d = new Float32Array(s * l);
    for (let c = 0; c < n; c++) {
      const b = Math.min(l - 1, Math.floor(c / o));
      for (let w = 0; w < a; w++) {
        const S = c * a + w,
          _ = S * 4,
          C = (p[_] * 0.299 + p[_ + 1] * 0.587 + p[_ + 2] * 0.114) / 255;
        if (!stale) {
          const X = Math.abs(C - this.prevLuma[S]),
            M = X > 0.11 ? X : 0;
          if (((this.motionEnergyMap[S] = this.motionEnergyMap[S] * 0.45 + M * 0.55), M > 0.13)) {
            const v = M;
            f += v;
            const I = Math.min(s - 1, Math.floor(w / r)),
              k = b * s + I;
            (y[k] += v), (P[k] += (w / a) * v), (d[k] += (c / n) * v);
          }
        }
        this.prevLuma[S] = C;
      }
    }
    if (stale) {
      (this.hasPrevFrame = !0), this.onTrack && this._diagFrame(e, null);
      return;
    }
    // NATPF: flusso ottico di riserva solo vicino all'ultima posizione della mano (vista da meno di 1,5 s) o, senza,
    // nella zona centrale: un passante ai lati o sullo sfondo non diventa un colpo
    const near = e - (this._handSeenForFlow ?? -1e9) < 1500 && this._handLastPos,
      rx = near ? this._handLastPos.x : 0.5,
      ry = near ? this._handLastPos.y : 0.5,
      rw = near ? 0.28 : 0.32,
      rh = near ? 0.36 : 0.6;
    let m = 0,
      g = 0,
      T = 0;
    for (let c = 0; c < l; c++)
      for (let b = 0; b < s; b++) {
        if (Math.abs((b + 0.5) / s - rx) > rw || Math.abs((c + 0.5) / l - ry) > rh) continue;
        let w = 0,
          S = 0,
          _ = 0;
        for (let C = -1; C <= 1; C++) {
          const X = c + C;
          if (!(X < 0 || X >= l))
            for (let M = -1; M <= 1; M++) {
              const v = b + M;
              if (v < 0 || v >= s || Math.abs((v + 0.5) / s - rx) > rw || Math.abs((X + 0.5) / l - ry) > rh) continue;
              const I = X * s + v;
              (w += y[I]), (S += P[I]), (_ += d[I]);
            }
        }
        w > m && ((m = w), (g = S), (T = _));
      }
    const u = f > 0.001 ? m / f : 0;
    if (m > 3.2 && u >= 0.45) {
      // NATPF: dopo una pausa del flusso (o dopo la mano) il centro riparte da qui, senza la media con quello vecchio
      const c = g / m,
        b = T / m,
        k = e - (this._flowSampleAt ?? -1e9) < 200 ? 0.35 : 0;
      (this._flowSampleAt = e),
        (this.smoothedCentroid.x = this.smoothedCentroid.x * k + c * (1 - k)),
        (this.smoothedCentroid.y = this.smoothedCentroid.y * k + b * (1 - k)),
        (this._lastWebcamSource = "flow"),
        this.handTracker.push(handPoseFromFlow(this.smoothedCentroid), e),
        this._strokeSample({ t: this._frameCaptureT(e), x: this.smoothedCentroid.x, y: this.smoothedCentroid.y, src: "flow", scale: null }, e);
    } else
      (this.motionVector.vx *= 0.72),
        (this.motionVector.vy *= 0.72),
        (this.motionVector.mag *= 0.72),
        // NATPF: il moto si è fermato: per un po' la mano resta all'ultimo centro, così il movimento finisce e uno swing
        // secco rimasto in attesa si decide anche con il solo flusso ottico
        e - (this._flowSampleAt ?? -1e9) < 400
          ? this._strokeSample({ t: this._frameCaptureT(e), x: this.smoothedCentroid.x, y: this.smoothedCentroid.y, src: "flow", scale: null }, e)
          : this.onTrack && this._diagFrame(e, null);
  }
  startPhonePolling() {
    if (this.phonePollTimer) return;
    // NATPF: una lettura alla volta. Prima ne partiva una ogni 50 ms senza aspettare la precedente: con il collegamento
    // tra i due computer lento (sfida senza server, server di inoltro) si accodavano fino a 80 richieste, le risposte
    // arrivavano sempre più tardi e tutte insieme. Una lettura ferma da più di PHONE_POLL.guardMs non blocca le
    // successive (e dopo abortMs viene annullata). Senza stanza 1v1 si legge ogni PHONE_POLL.idleMs
    const e = async () => {
      const now = Date.now();
      if (this._pollBusyAt && now - this._pollBusyAt < (this.phonePoll || PHONE_POLL).guardMs) return;
      if ((this.roomId || "default") === "default" && this._pollStartedAt && now - this._pollStartedAt < (this.phonePoll || PHONE_POLL).idleMs) return;
      const tok = (this._pollBusyAt = this._pollStartedAt = now);
      try { await poll(); } finally {
        this._pollBusyAt === tok && (this._pollBusyAt = 0);
        // lettura chiesta da pollNow mentre questa era in corso: subito un'altra, che vede il colpo nuovo
        this._pollAgain && this.phonePollTimer && !this._disposed && ((this._pollAgain = !1), e());
      }
    };
    this._pollTick = e;
    const poll = async () => {
      let abortTimer = null;
      if (!this._disposed)
        try {
          // NATPF 1v1: touch con il proprio ruolo (prima «touch=1», che il relay ignorava: l'host non vedeva mai il P2
          // online) e, dal P2, se è pronto in lobby e se in partita non può giocare (hold: telefono scollegato, pagina
          // nascosta…, natpf_versus.p2HoldWhy; vuoto = può giocare). B15: anche la sua mano (hand), così l'host la sa prima
          // del suo primo colpo (piano d'intercetto, personaggio specchiato, palla del servizio); un relay di prima la ignora
          const t = `?room=${encodeURIComponent(this.roomId || "default")}&role=${encodeURIComponent(this.role || "p1")}&touch=${this.role === "p2" ? "p2" : "p1"}${this.role === "p2" && this.versusReady != null ? `&ready=${this.versusReady ? 1 : 0}` : ""}${this.role === "p2" && this.versusHold !== undefined ? `&hold=${encodeURIComponent(this.versusHold || "")}` : ""}${this.role === "p2" ? `&hand=${this.handPreference === "left" ? "left" : "right"}` : ""}`,
            t0 = Date.now(),
            ac = typeof AbortController == "function" ? new AbortController() : null;
          ac && (abortTimer = setTimeout(() => ac.abort(), (this.phonePoll || PHONE_POLL).abortMs));
          const i = await fetch(`/api/match/state${t}`, ac ? { cache: "no-store", signal: ac.signal } : { cache: "no-store" });
          // NATPF 1v1: stanza che non esiste (link vecchio o sbagliato)
          // (B73: le risposte che non si usano si leggono lo stesso, natpf_fetch.drain: una risposta mai letta resta aperta e
          // dopo circa 180 ogni richiesta della pagina fallisce; senza relay, es. sito statico, questa è una ogni 0,5 s)
          if (i.status === 404 && this.role === "p2") { await drain(i); typeof this.onRoomState == "function" && this.onRoomState({ invalidRoom: !0 }); return; }
          if (!i.ok) await drain(i);
          if (i.ok) {
            const a = await i.json(),
              t1 = Date.now(),
              relayAt = typeof a.now == "number" && Number.isFinite(a.now) ? a.now : null;
            // NATPF 1v1: il P2 allinea il suo orologio a quello del relay (lettura partita a t0, risposta a t1, ora del
            // relay a.now). L'host misura l'età dei colpi del P2 sull'orologio del relay, portato a ora (relayNow): nella
            // sfida senza server è il suo stesso orologio, in LAN quello del server
            this.role === "p2" && relayAt != null && this.hostClock.add(t0, relayAt, t1);
            const relayNow = relayAt != null ? relayAt + (Date.now() - t1) : Date.now();
            // NATPF 1v1: relay ripartito (epoca nuova): i contatori dei colpi ricominciano da capo
            a.epoch && a.epoch !== this.relayEpoch && (this.relayEpoch != null && ((this.lastProcessedPhoneSeq = 0), (this.lastProcessedP2PhoneSeq = 0)), (this.relayEpoch = a.epoch));
            typeof this.onRoomState == "function" && this.onRoomState(a);
            const n = a.p1 || a,
              h = a.p2 || null,
              p = this.phoneState.connected,
              f = this.p2PhoneState.connected;
            // NATPF: con il telefono NATPF collegato (externalRacket) stato e orientamento arrivano dal suo
            // collegamento WebRTC, non dal relay
            const ext = !!this.externalRacket;
            ext ||
              ((this.phoneState.connected = !!n.connected),
              (this.phoneState.lastSeenMs = Number(n.lastSeenMs ?? -1))),
              h &&
                ((this.p2PhoneState.connected = !!h.connected),
                (this.p2PhoneState.lastSeenMs = Number(h.lastSeenMs ?? -1)));
            const s = this.role === "p2" && h ? h : n;
            s &&
              s.orientation &&
              !ext &&
              ((this.phoneState.orientation = {
                pitch: Number(s.orientation.pitch || 0),
                roll: Number(s.orientation.roll || 0),
                yaw: Number(s.orientation.yaw || 0),
                accelMag: Number(s.orientation.accelMag || 0),
                buttonB: !!s.orientation.buttonB,
              }),
              typeof this.onOrientation == "function" && this.onOrientation(this.phoneState.orientation));
            const l = this.phoneState.connected || this.p2PhoneState.connected;
            if (
              ((p !== this.phoneState.connected || f !== this.p2PhoneState.connected) &&
                (this._notifyStatus({
                  webcam: this.webcamActive,
                  phone: l,
                  p1Phone: this.phoneState.connected,
                  p2Phone: this.p2PhoneState.connected,
                }),
                this._updatePhoneBadgeUI(l)),
              n && n.lastSwing && typeof n.lastSwing.seq == "number")
            ) {
              const r = n.lastSwing.seq;
              if (!this.phonePollInitialized) {
                this.phonePollInitialized = !0;
                const o = Date.now() - Number(n.lastSwing.serverTimeMs || 0);
                this.lastProcessedPhoneSeq = o < 1200 ? r - 1 : r;
              }
              if (r > this.lastProcessedPhoneSeq) {
                (this.lastProcessedPhoneSeq = r), (this.phoneState.lastSwing = n.lastSwing);
                const o = n.lastSwing;
                o.type === "toss"
                  ? this._emitToss({
                      source: "phone",
                      role: "p1",
                      side: o.side,
                      shotType: o.shotType || "lob",
                      speed: o.speed || 1.1,
                      dirX: o.angleX ?? o.dirX ?? 0,
                      dirY: o.dirY ?? -0.9,
                      pitch: o.pitch,
                      roll: o.roll,
                    })
                  : this._emitSwing({
                      source: "phone",
                      role: "p1",
                      side: o.side,
                      shotType: o.shotType,
                      speed: o.speed || 1.15,
                      dirX: o.angleX ?? o.dirX ?? 0,
                      dirY: o.dirY ?? -0.45,
                      pitch: o.pitch,
                      roll: o.roll,
                    });
              }
            } else
              this.phonePollInitialized ||
                ((this.phonePollInitialized = !0), (this.lastProcessedPhoneSeq = 0));
            if (h && h.lastSwing && typeof h.lastSwing.seq == "number") {
              const r = h.lastSwing.seq;
              if (!this.p2PhonePollInitialized) {
                this.p2PhonePollInitialized = !0;
                const o = Date.now() - Number(h.lastSwing.serverTimeMs || 0);
                this.lastProcessedP2PhoneSeq = o < 1200 ? r - 1 : r;
              }
              // NATPF 1v1: tutti i colpi arrivati dall'ultima lettura, in ordine (prima solo l'ultimo: un lancio e il
              // colpo del servizio nella stessa lettura perdevano il lancio)
              for (const o of newSwings(h.swingHistory, this.lastProcessedP2PhoneSeq, h.lastSwing)) {
                (this.lastProcessedP2PhoneSeq = o.seq), (this.p2PhoneState.lastSwing = o);
                // NATPF 1v1: sull'host un colpo o un lancio del P2 più vecchio di P2_STALE_MS (dal picco sul telefono,
                // natpf_versus.p2SwingAgeMs) non si gioca: resta contato come letto e lo si dice alla diagnostica
                // (onP2Stale). Prima si giocava sempre: un lancio arrivato 2–3 s dopo faceva partire il servizio del P2.
                // Senza l'ora dell'host nel colpo (P2 di prima, orologio non ancora stimato) si gioca come prima
                const age = this.role === "p2" ? null : p2SwingAgeMs(o, relayNow),
                  info = { eta: age == null ? null : Math.round(age), tipo: o.type === "toss" ? "toss" : "swing", seq: o.seq, n: o.natpf?.seq ?? null };
                if (p2SwingStale(age)) {
                  try { this.onP2Stale?.({ ...info, max: P2_STALE_MS }); } catch (x) { console.error(x); }
                  continue;
                }
                o.type === "toss"
                  ? this._emitP2Toss({
                      source: "phone",
                      role: "p2",
                      side: o.side,
                      shotType: o.shotType || "lob",
                      speed: o.speed || 1.1,
                      dirX: o.angleX ?? o.dirX ?? 0,
                      dirY: o.dirY ?? -0.9,
                      pitch: o.pitch,
                      roll: o.roll,
                    })
                  : this._emitP2Swing({
                      source: "phone",
                      role: "p2",
                      side: o.side,
                      shotType: o.shotType,
                      speed: o.speed || 1.15,
                      dirX: o.angleX ?? o.dirX ?? 0,
                      dirY: o.dirY ?? -0.45,
                      pitch: o.pitch,
                      roll: o.roll,
                      // NATPF: con il tempo passato nel relay prima di questa lettura
                      natpf: relayedNatpf(o),
                      hand: o.hand,
                    });
                // NATPF 1v1: età del colpo giocato (null senza l'ora dell'host), per la diagnostica dell'host
                if (this.role !== "p2") try { this.onP2Played?.(info); } catch (x) { console.error(x); }
              }
            } else
              this.p2PhonePollInitialized ||
                ((this.p2PhonePollInitialized = !0), (this.lastProcessedP2PhoneSeq = 0));
          }
        } catch {} finally { abortTimer && clearTimeout(abortTimer); }
    };
    e(), (this.phonePollTimer = setInterval(e, this.phonePollIntervalMs));
  }
  stopPhonePolling() {
    this.phonePollTimer && (clearInterval(this.phonePollTimer), (this.phonePollTimer = null));
    (this._pollTick = null), (this._pollAgain = !1);
  }
  // NATPF 1v1: lettura dello stato subito, senza aspettare il prossimo giro (phonePollIntervalMs). La chiama l'host della
  // sfida senza server quando il P2 gli manda un colpo o un lancio (natpf_p2p.onP2Input): in media 25 ms in meno prima che
  // il colpo arrivi al motore (diagnostiche 142317/142438, C10: i colpi del P2 si leggevano solo a ogni giro di 50 ms).
  // Una lettura alla volta come sempre: se ce n'è una in corso, un'altra parte appena finisce. Nessun doppione: i colpi
  // si giocano una volta sola (lastProcessedP2PhoneSeq)
  pollNow() {
    if (!this.phonePollTimer || !this._pollTick || this._disposed) return !1;
    if (this._pollBusyAt && Date.now() - this._pollBusyAt < (this.phonePoll || PHONE_POLL).guardMs) return (this._pollAgain = !0), !0;
    return this._pollTick(), !0;
  }
  triggerHapticFeedback({
    kind: e = "hit",
    grade: t = "PERFECT",
    shotType: i = "TOPSPIN",
    speedKmh: a = 165,
    intensity: n = 1,
    role: h = null,
  } = {}) {
    const p = h || this.role || "p1";
    if (typeof navigator < "u" && navigator.vibrate)
      try {
        e === "whiff" || e === "fault"
          ? navigator.vibrate([18, 35, 18])
          : n >= 1.25 || /PERFECT|POWER|SMASH/i.test(t)
            ? navigator.vibrate([45, 28, 65])
            : navigator.vibrate([32]);
      } catch {}
    // NATPF B73: a ogni colpo di chi gioca, in tutte le modalità; la risposta si legge (natpf_fetch.js). Prima
    // fetch(...).catch(): ogni risposta mai letta restava aperta e dopo circa 180 colpi dalla pagina caricata ogni
    // richiesta del gioco (registro, voce, relay) falliva con net::ERR_INSUFFICIENT_RESOURCES
    sendAndForget("/api/racket/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        room: this.roomId || "default",
        role: p,
        kind: e,
        grade: t,
        shotType: i,
        speedKmh: Math.round(Number(a || 150)),
        intensity: Number(n || 1),
      }),
    });
  }
  _initDOMBindings() {
    (this._onKeyDown = (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      const t = e.code;
      this.keysDown.add(t),
        t === "KeyQ" || t === "ArrowLeft" || t === "KeyA"
          ? (this.aimBiasX = Math.max(-1, this.aimBiasX - 0.55))
          : t === "KeyE" || t === "ArrowRight" || t === "KeyD"
            ? (this.aimBiasX = Math.min(1, this.aimBiasX + 0.55))
            : t === "Digit1"
              ? (this.setShotType("topspin"),
                this._emitSwing({
                  source: "keyboard",
                  shotType: "topspin",
                  speed: 1.18,
                  dirX: this.aimBiasX,
                  dirY: -0.45,
                }))
              : t === "Digit2"
                ? (this.setShotType("slice"),
                  this._emitSwing({
                    source: "keyboard",
                    shotType: "slice",
                    speed: 1.05,
                    dirX: this.aimBiasX,
                    dirY: 0.45,
                  }))
                : t === "Digit3"
                  ? (this.setShotType("lob"),
                    this._emitSwing({
                      source: "keyboard",
                      shotType: "lob",
                      speed: 1.08,
                      dirX: this.aimBiasX,
                      dirY: -0.85,
                    }))
                  : t === "Digit4"
                    ? (this.setShotType("smash"),
                      this._emitSwing({
                        source: "keyboard",
                        shotType: "smash",
                        speed: 1.48,
                        dirX: this.aimBiasX,
                        dirY: 0.65,
                      }))
                    : t === "KeyT" || t === "ArrowUp" || t === "KeyW"
                      ? this._emitToss({
                          source: "keyboard",
                          shotType: "lob",
                          speed: 1.1,
                          dirX: this.aimBiasX,
                          dirY: -0.9,
                        })
                      : (t === "Space" || t === "Enter") &&
                        (e.preventDefault(),
                        this._emitSwing({
                          source: "keyboard",
                          speed: 1.2,
                          dirX: this.aimBiasX,
                          dirY: -0.45,
                        }));
    }),
      (this._onKeyUp = (e) => {
        const t = e.code;
        this.keysDown.delete(t),
          !this.keysDown.has("KeyQ") &&
            !this.keysDown.has("ArrowLeft") &&
            !this.keysDown.has("KeyA") &&
            !this.keysDown.has("KeyE") &&
            !this.keysDown.has("ArrowRight") &&
            !this.keysDown.has("KeyD") &&
            (this.aimBiasX = 0);
      }),
      (this._onPointerDown = (e) => {
        (e.target && e.target.closest("button, a, input, select, .hud-interactive, .control-btn")) ||
          ((this.pointerDrag = {
            startX: e.clientX,
            startY: e.clientY,
            startTime: performance.now(),
            lastX: e.clientX,
            lastY: e.clientY,
          }),
          (this.mouseTrail = [{ x: e.clientX, y: e.clientY, t: performance.now() }]));
      }),
      (this._onPointerMove = (e) => {
        this.pointerDrag &&
          ((this.pointerDrag.lastX = e.clientX),
          (this.pointerDrag.lastY = e.clientY),
          this.mouseTrail.push({ x: e.clientX, y: e.clientY, t: performance.now() }),
          this.mouseTrail.length > 20 && this.mouseTrail.shift());
      }),
      (this._onPointerUp = (e) => {
        if (!this.pointerDrag) return;
        const t = this.pointerDrag;
        this.pointerDrag = null;
        const i = (e.clientX ?? t.lastX) - t.startX,
          a = (e.clientY ?? t.lastY) - t.startY,
          n = Math.max(16, performance.now() - t.startTime),
          h = Math.hypot(i, a);
        if (h < 18) return;
        const p = h / n,
          f = Math.min(1.65, Math.max(0.82, 0.78 + p * 0.42));
        let s = null;
        i > 14 ? (s = "backhand") : i < -14 && (s = "forehand");
        const l = Math.max(-1, Math.min(1, i / 180)),
          r = s === "backhand" ? Math.max(0.22, l) : s === "forehand" ? Math.min(-0.22, l) : l,
          o = Math.max(-1, Math.min(1, a / 150));
        if (a < -55 && Math.abs(a) > Math.abs(i) * 1.3)
          this._emitToss({ source: "mouse", side: s, shotType: "lob", speed: f, dirX: r, dirY: -0.9 });
        else {
          let y = "topspin";
          (a > 38 && f > 1.22) || f > 1.46
            ? (y = "smash")
            : a > 14
              ? (y = "slice")
              : a < -32
                ? (y = "lob")
                : (y = "topspin"),
            this._emitSwing({ source: "mouse", side: s, shotType: y, speed: f, dirX: r, dirY: o });
        }
      }),
      window.addEventListener("keydown", this._onKeyDown),
      window.addEventListener("keyup", this._onKeyUp),
      window.addEventListener("pointerdown", this._onPointerDown),
      window.addEventListener("pointermove", this._onPointerMove),
      window.addEventListener("pointerup", this._onPointerUp);
  }
  _startHudRenderLoop() {
    const e = () => {
      this._disposed ||
        (this.webcamActive && this._processWebcamFrame(),
        this.webcamCanvas ||
          ((this.webcamCanvas = document.getElementById(this.webcamCanvasId)),
          this.webcamCanvas && (this.webcamCtx = this.webcamCanvas.getContext("2d"))),
        this.webcamCanvas &&
          this.webcamCtx &&
          this._drawHudCanvas(this.webcamCtx, this.webcamCanvas.width, this.webcamCanvas.height),
        (this._rafId = requestAnimationFrame(e)));
    };
    this._rafId = requestAnimationFrame(e);
  }
  // NATPF: parte del video mostrata nel riquadro della webcam (160×120, 4:3): il centro dell'immagine nelle proporzioni
  // del riquadro (con la camera 16:9 i lati tagliati, prima il video era schiacciato); X, Y: da coordinate dell'immagine
  // (0–1, specchiate o no: il taglio è simmetrico) al riquadro
  _hudCrop(t, i) {
    const v = this.videoElem, vw = v && v.videoWidth, vh = v && v.videoHeight;
    if (!(vw > 0 && vh > 0 && t > 0 && i > 0)) return { sx: 0, sy: 0, sw: vw || t, sh: vh || i, X: (x) => x * t, Y: (y) => y * i };
    const k = Math.min(vw / t, vh / i), sw = t * k, sh = i * k, ox = (vw - sw) / 2 / vw, oy = (vh - sh) / 2 / vh, kw = sw / vw, kh = sh / vh;
    return { sx: (vw - sw) / 2, sy: (vh - sh) / 2, sw, sh, X: (x) => ((x - ox) / kw) * t, Y: (y) => ((y - oy) / kh) * i };
  }
  _drawHudCanvas(e, t, i) {
    const C = this._hudCrop(t, i);
    if ((e.clearRect(0, 0, t, i), this.webcamActive && this.videoElem && this.videoElem.readyState >= 2)) {
      e.save(), e.scale(-1, 1), e.drawImage(this.videoElem, C.sx, C.sy, C.sw, C.sh, -t, 0, t, i), e.restore();
      const d = performance.now();
      if (this.latestHandLandmarks && d - (this.latestHandSeenAt || 0) < 240) {
        const g = this.latestHandLandmarks,
          T = [
            [0, 1],
            [1, 2],
            [2, 3],
            [3, 4],
            [0, 5],
            [5, 6],
            [6, 7],
            [7, 8],
            [0, 9],
            [9, 10],
            [10, 11],
            [11, 12],
            [0, 13],
            [13, 14],
            [14, 15],
            [15, 16],
            [0, 17],
            [17, 18],
            [18, 19],
            [19, 20],
            [5, 9],
            [9, 13],
            [13, 17],
          ];
        (e.strokeStyle = "#00e436"), (e.lineWidth = 2);
        for (const [u, c] of T) {
          const b = g[u],
            w = g[c];
          e.beginPath(), e.moveTo(C.X(1 - b.x), C.Y(b.y)), e.lineTo(C.X(1 - w.x), C.Y(w.y)), e.stroke();
        }
        for (let u = 0; u < g.length; u++) {
          const c = g[u];
          (e.fillStyle = u === 0 || u === 8 || u === 9 ? "#dfff00" : "#ffffff"),
            e.beginPath(),
            e.arc(C.X(1 - c.x), C.Y(c.y), u === 0 || u === 9 ? 3.5 : 2, 0, Math.PI * 2),
            e.fill();
        }
      } else {
        const g = C.X(1 / this.flowWidth) - C.X(0),
          T = C.Y(1 / this.flowHeight) - C.Y(0);
        e.fillStyle = "rgba(223, 255, 0, 0.35)";
        for (let u = 0; u < this.flowHeight; u += 2)
          for (let c = 0; c < this.flowWidth; c += 2)
            this.motionEnergyMap[u * this.flowWidth + c] > 0.14 && e.fillRect(C.X(c / this.flowWidth), C.Y(u / this.flowHeight), g * 1.8, T * 1.8);
      }
    } else {
      const d = e.createRadialGradient(t * 0.5, i * 0.5, 6, t * 0.5, i * 0.5, t * 0.65);
      d.addColorStop(0, "rgba(24, 68, 42, 0.92)"),
        d.addColorStop(1, "rgba(10, 24, 36, 0.96)"),
        (e.fillStyle = d),
        e.fillRect(0, 0, t, i),
        (e.strokeStyle = "rgba(255, 255, 255, 0.14)"),
        (e.lineWidth = 1),
        e.beginPath(),
        e.moveTo(0, i * 0.5),
        e.lineTo(t, i * 0.5),
        e.moveTo(t * 0.5, 0),
        e.lineTo(t * 0.5, i),
        e.arc(t * 0.5, i * 0.5, Math.min(t, i) * 0.32, 0, Math.PI * 2),
        e.stroke();
    }
    const n = performance.now() - this.lastVisualSwing.timestamp,
      h = n < 550,
      p = this.webcamActive ? C.X(this.smoothedCentroid.x) : t * 0.5,
      f = this.webcamActive ? C.Y(this.smoothedCentroid.y) : i * 0.52;
    e.save();
    const s = ((this.phoneState.orientation.roll || this.aimBiasX * 28) * Math.PI) / 180;
    e.translate(p, f),
      e.rotate(s),
      (e.strokeStyle = h ? "#dfff00" : "#00c8ff"),
      (e.lineWidth = 2.2),
      e.beginPath(),
      e.ellipse(0, 0, 14, 18, 0, 0, Math.PI * 2),
      e.stroke(),
      e.beginPath(),
      e.moveTo(0, 18),
      e.lineTo(0, 28),
      e.stroke(),
      e.restore();
    let l = this.webcamActive ? this.motionVector.vx * 26 : 0,
      r = this.webcamActive ? this.motionVector.vy * 26 : 0;
    if (h) {
      const d = 1 - n / 550;
      (l = this.lastVisualSwing.dirX * 36 * d), (r = this.lastVisualSwing.dirY * 32 * d);
    }
    if (Math.hypot(l, r) > 3) {
      const d = p + l,
        m = f + r,
        g = Math.atan2(r, l);
      e.save(),
        (e.strokeStyle = "#dfff00"),
        (e.fillStyle = "#dfff00"),
        (e.lineWidth = 2.5),
        e.beginPath(),
        e.moveTo(p, f),
        e.lineTo(d, m),
        e.stroke(),
        e.beginPath(),
        e.moveTo(d, m),
        e.lineTo(d - 7 * Math.cos(g - 0.5), m - 7 * Math.sin(g - 0.5)),
        e.lineTo(d - 7 * Math.cos(g + 0.5), m - 7 * Math.sin(g + 0.5)),
        e.closePath(),
        e.fill(),
        e.restore();
    }
    const o = h
        ? Math.min(1, (this.lastVisualSwing.speed / 1.6) * (1 - n / 650))
        : Math.min(1, this.motionVector.mag / 1.4),
      y = 5;
    (e.fillStyle = "rgba(0, 0, 0, 0.55)"),
      e.fillRect(6, i - y - 5, t - 12, y),
      (e.fillStyle = o > 0.75 ? "#dfff00" : "#00d2ff"),
      e.fillRect(6, i - y - 5, (t - 12) * o, y),
      (e.fillStyle = h ? "#dfff00" : "rgba(255, 255, 255, 0.9)"),
      (e.font = "bold 9px sans-serif");
    let P = this.webcamActive
      ? "CAM OPTICAL FLOW"
      : this.phoneState.connected
        ? "POCKET RACKET LIVE"
        : "MOTION RADAR";
    if (h) {
      const d =
          this.lastVisualSwing.side === "backhand"
            ? "BH"
            : this.lastVisualSwing.side === "forehand"
              ? "FH"
              : "",
        m = (this.lastVisualSwing.shotType || "topspin").toUpperCase();
      P = d ? `${d} \u2022 ${m}` : m;
    }
    e.fillText(P, 6, 12);
  }
  _updateWebcamBadgeUI(e) {
    const t = document.getElementById("webcam-status-badge") || document.getElementById("btn-webcam");
    t && t.classList.toggle("active", e);
  }
  _updatePhoneBadgeUI(e) {
    const t = document.getElementById("phone-status-badge") || document.getElementById("phone-racket-status");
    t &&
      (t.classList.toggle("connected", e),
      (t.textContent = e ? "Pocket Racket: Connected" : "Pocket Racket: Ready"));
  }
  _updateHudShotPills(e) {
    if (typeof document > "u") return;
    const t = document.querySelectorAll("[data-shot-type]");
    !t ||
      t.length === 0 ||
      t.forEach((i) => {
        i.classList.toggle("active", i.dataset.shotType === e);
      });
  }
  _notifyStatus(e) {
    typeof this.onStatusChange == "function" && this.onStatusChange(e);
    for (const t of this._listeners.status)
      try {
        t(e);
      } catch (i) {
        console.error(i);
      }
  }
  dispose() {
    (this._disposed = !0),
      this.disableWebcam(),
      this.stopPhonePolling(),
      this._rafId && cancelAnimationFrame(this._rafId),
      window.removeEventListener("keydown", this._onKeyDown),
      window.removeEventListener("keyup", this._onKeyUp),
      window.removeEventListener("pointerdown", this._onPointerDown),
      window.removeEventListener("pointermove", this._onPointerMove),
      window.removeEventListener("pointerup", this._onPointerUp);
  }
}
export default MotionController;
