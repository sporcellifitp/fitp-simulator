# Audit: phone ↔ game link (Super Shot, edition `generico`, phone over the internet)

Build audited: `2026-12-04.4` (`site/js/tennis/version.js`). Nothing in the repository was modified.
Scratch proof script: `../docs/audit-lancio/strumenti/collegamento/prove.mjs` (run with `node prove.mjs`; output quoted below).
Existing test files run and green before the audit: `tools/test/{phone-link-fast,phone-reconnect,b45-collegamento,timing,b98-telefono-internet}.test.mjs` (48/48).

Legend: **VERIFIED** = read end to end in code and/or reproduced with the script. **SUSPECTED** = follows from the code plus
browser/network behaviour I could not measure here (no phone, no real network).

---

## 0. How the internet path really works (only what matters for the findings)

- Windows program: the game is always served at `https://localhost:17443/?lan=1`; if at start-up the public phone page and
  `https://0.peerjs.com/peerjs/id` answer within 4 s it loads `/?lan=1&tel=internet&phone=<public page>`
  (`natpf-desktop/src/main.mjs:733-740`, `desktop-core.mjs:466-493`). The decision is taken once per program start.
- Signalling: PeerJS cloud `0.peerjs.com:443` for both sides (`link.js:58-65` returns no host, so the PeerJS default applies).
- Media path: one `RTCPeerConnection` per PeerJS `DataConnection`. The phone opens **two**: main
  `{ reliable: true, serialization: 'json' }` (`racchetta.js:408`) and, after `welcome`, `fast-…`
  `{ reliable: false }` (`racchetta.js:606`). In vendored PeerJS 1.5.4 the only option passed to `createDataChannel` is
  `{ordered:!!e.reliable}`: main = reliable + ordered, fast = reliable + **unordered** (unlimited retransmissions).
  PeerJS never drops: it queues up to `MAX_BUFFERED_AMOUNT=8388608` bytes. No ICE restart anywhere in the library.
- What travels where (internet): `fo` (racket pose, 30 Hz) and the 3 extra swing copies on `fast`; everything else
  (`ping`, `st`, `dp/dq` clock, `sw` 4th copy, `toss`, `pr`, `cal`, and game→phone `ph`, `ex`, `cfg`, `ev`, `tl`) on main.
  If `fast` is not open, `fo` falls back to main (`racchetta.js:594-599`, `:839`).
- ICE servers: Google + Cloudflare STUN, public PeerJS TURN `eu-0/us-0.turn.peerjs.com:3478` udp+tcp with the static
  credentials `peerjs/peerjsp` (`link.js:52-55`). `iceTransportPolicy` is never set (default `all`).
- Is LAN-direct tried first? At ICE level yes: host candidates have the highest priority and the Windows program
  exposes real LAN addresses (`main.mjs:44` disables `WebRtcHideLocalIpsWithMdns`). But signalling always needs the
  internet, and there is no fallback to the LAN signalling server once `tel=internet` has been chosen.
- Swing timing: taken from the **phone timestamp** of the gesture peak (`pk`), mapped to the PC clock with an NTP-like
  offset (best of the last 12 one-per-second exchanges, `pairing.js:76-89`, `input-time.js:45-51`); without a clock
  the fallback is `arrival − lat`. Compensation in the engine is `clamp(now − at, 0, 0.3 s)`
  (`natpf_phone_racket.js:343`); swings older than `PHONE_STALE_S = 0.6 s` are ignored (`:135`, `:1080`).
- Racket pose on the game: last `fo` if younger than 250 ms (`link.js:537`), no interpolation; the wrist spring in
  `racket_kinematics.js:~700-720` is the only smoothing.

### Edition gating in this area

| Side | How to know it is the consumer edition | Where |
|---|---|---|
| Game (natpf-tennis) | `edizione().id === 'generico'`, or a key in `src/natpf/edizioni/generico.js` vs `torino-2026.js` with an accessor in `natpf_edition.js` (pattern of `salitaRete()`, `telefonoChiedeNome()`) | tests run as fair by default (`test/register.mjs` sets `NATPF_EDIZIONE=torino-2026`); generico tests call `impostaEdizione('generico')` |
| Phone page (one page for both editions) | `ed=generico` in the QR query: `edizioneTelefono(location.search) === 'generico'` (`edizione-telefono.js`), `paginaDiCasa()` (`link.js:87`) | added by `phoneSearch()` (`natpf_phone_racket.js:107`) only for `generico` |
| `site/js/tennis/link.js` (shared, cannot import `natpf_edition`) | must receive an option: `createPhoneLink({ stand, casa })` from `natpf_phone_racket.js:781` | new |
| Windows program | product record `P` (`natpf-desktop/src/prodotto.mjs`): `P.id`, `P.sitoTelefono`, `P.domandaRete`, `P.stand` | |
| On the wire | new behaviour is negotiated with an extra field in `hello`/`welcome`; a side that does not know the field ignores it | pattern already used for `f: 1`, `hb`, `cl`, `cd` |

The fair is held at 2026-11-28.1 and its release check compares a fingerprint (`afbcac23abc18ad4` in
`docs/TRACCIA_PASSI.md`). Every code change proposed below is either consumer-gated as in the table or said to be
shared.

---

## TOP 5 (implementation-ready)

### 1. No infrastructure of our own on the internet path: public PeerJS signalling and public PeerJS TURN only

**Severity: critical** (decides whether a home player connects at all, and how much latency a relayed player gets).

**Where**
- `site/js/tennis/link.js:52-55` (`ICE_SERVERS`), `:58-65` (`peerConfig`: no host → `0.peerjs.com`).
- `natpf-desktop/src/desktop-core.mjs:466` (`TELEFONO_INTERNET.segnale: 'https://0.peerjs.com/peerjs/id'`).
- `docs/GUIDA_SUPER_SHOT_CLOUDFLARE.md:32-33,74-77`: "Nessun `natpf/turn.json` nello zip"; the existing `natpf-turn`
  Worker only answers the fair's origin.
- `site/js/tennis/ice-route.js:27-33` (`iceAllowed`).

**What happens**
- VERIFIED: the Super Shot site zip has no `/natpf/turn.json`, so the phone page never gets Cloudflare TURN credentials.
  The only relays are `eu-0/us-0.turn.peerjs.com` on port 3478 (udp/tcp, no TLS, no 443) with credentials that are
  public. A phone on 4G/CGNAT or behind a symmetric NAT, a Wi-Fi with client isolation, or a network that only lets
  443 out, either does not connect or is relayed through a shared community server.
- VERIFIED: on the PC inside the Windows program `iceAllowed()` is false because the game URL carries `lan=1`
  (script D: `iceAllowed gioco nel programma: false`), so the PC would not fetch our TURN even if it existed.
  (A relay candidate on the phone side alone is enough to connect, so this half is secondary.)
- VERIFIED: every connection and every reconnection needs `0.peerjs.com`: the phone creates a brand-new `Peer` per
  attempt (`racchetta.js:403`), with no id, so PeerJS first does an HTTPS `GET /peerjs/id`, then the WebSocket, then
  offer/answer. If that server is slow or down, a phone that dropped mid-match cannot come back, even when phone and
  PC sit on the same Wi-Fi.
- SUSPECTED: this is the main source of "lag since 04.4" for players whose route is not host↔host. The route actually
  chosen is known (`L.route` from `watchRoute`, `link.js:319`) but only written to the diagnostic recorder when it is
  recording (`diag_recorder.js:107,397`); the player and the owner never see "relay".

**Fix**
1. Ops, no code: create a second Worker `supershot-turn` from `natpf-tennis/cloudflare/turn-worker.js` with its own TURN
   key and `ALLOWED_ORIGINS=https://long-limit-7a12.s-porcelli.workers.dev`; rebuild the Super Shot zip with
   `node scripts/pacchetto-cloudflare.mjs … --turn-url=https://supershot-turn.<account>.workers.dev/`.
   The phone page then gathers Cloudflare relay candidates (udp 3478, tcp, TLS 443) and they go first
   (`mergeIceServers(ourIceServers(), ICE_SERVERS)`, `link.js:60`). Nothing else changes; without the file everything
   is as today.
2. Code, optional: let the PC ask too when the phone is on the internet. In `iceAllowed` replace the `lan` test with
   `lan === '1' && params.get('tel') !== 'internet'`; in `fetchIceServers` resolve `TURN_CONFIG_PATH` against the origin
   of the `phone=` parameter when `tel=internet` (the local server has no such file); add `https://localhost:17443` to
   the Worker's `ALLOWED_ORIGINS`. Only needed for a PC whose network blocks outbound UDP.
3. Code: always log the route and tell the player when it is a relay. In `natpf_phone_racket.js` add
   `link.on('route', r => …)` next to the other handlers (`:784-820`): store `this.route = r`, write one line to the
   stand/consumer log, and when `r.turn === true` and `edizione().id === 'generico'` show once per connection a toast
   such as «Il telefono passa da un server lontano: mettilo sulla stessa Wi-Fi del computer per meno ritardo». This is
   also the measurement the owner is missing: host↔host vs relay, and the RTT.
4. Signalling of our own (decision for the owner, because it needs hosting): any `peerjs-server` instance. Code:
   `peerConfig()` gains a second, non-test parameter (for example `ps=<host>`) giving
   `{ host, port: 443, path: '/', secure: true }`; the existing `peer=` parameter stays the test hook (it also turns
   TURN off in `iceAllowed`, so it must not be reused). `phoneTestSearch()` (`link.js:107`) copies `ps` into the QR;
   `percorsoGioco()` (`desktop-core.mjs:472-476`) appends `&ps=…` from a new product field next to `sitoTelefono`;
   `telefonoInternetPronto()` probes that host instead of `0.peerjs.com`.

**Fair**: untouched. Steps 1 and 4 only concern the Super Shot package and product record; step 2 only triggers with
`tel=internet`; step 3 is gated by edition.
**Compatibility**: none of this changes the phone↔game protocol.
**Tests**: `tools/test/phone-link-net.test.mjs` (TURN fetch, `iceAllowed`), `tools/test/ice-route.test.mjs`,
`tools/test/b98-telefono-internet.test.mjs` (QR parameters), `natpf-desktop/test/telefono-internet.test.mjs`
(`percorsoGioco`, `telefonoInternetPronto`), `natpf-tennis/test/turn-worker.test.mjs` and
`pacchetto-cloudflare-zip.test.mjs` (zip with `turn.json`).

---

### 2. The internet "fast" path is a second reliable PeerConnection; the pose is 30 Hz and can silently end up on the ordered channel

**Severity: high** (the phone-lag / stutter report).

**Where**: `site/js/tennis/racchetta.js:594-613` (`sendFast`, `openFast`), `:839` (`fo` every ≥ 33 ms via internet, every
sample in LAN), `:940` (swing copies); `site/js/tennis/link.js:259-265` (`acceptFast`), `:248-249` (heartbeat);
`site/js/vendor/peerjs.min.js` (`r={ordered:!!e.reliable}`); LAN reference `lan-transport.js:24`
(`createDataChannel('motion',{ordered:false,maxRetransmits:0})`).

**What happens**
- VERIFIED: in LAN pose and swing copies travel on a truly disposable channel (`maxRetransmits: 0`) at every sensor
  sample (60 Hz). Via internet they travel on a reliable SCTP stream (retransmissions without limit, sender queue up to
  8 MB) at 30 Hz, in a **separate** RTCPeerConnection with its own ICE, DTLS, TURN allocation and failure modes.
- VERIFIED: `openFast()` is called once, at `welcome` (`racchetta.js:468`). Until that second connection is open, and
  for the rest of the session if it ever closes (`f.on('close', …) → fast = null`), `fo` goes on the ordered main
  channel, where one lost packet delays every later pose, ping, clock exchange and swing copy. Nothing reopens it.
- VERIFIED: if the second connection stalls without closing (PeerJS only closes on ICE `failed`; on `disconnected` it
  just logs), `fast.open` stays true, `fast.send()` "succeeds" and the pose goes nowhere while the main channel is
  fine. The only recovery is the game's automatic «Ricollega» after 2.5 s, between points
  (`natpf_phone_watch.js:71-86`; script C: `«Ricollega» automatico dopo 2512 ms`), i.e. a full reconnection through
  signalling.
- VERIFIED: `k.t - lastFaceSent >= 33` with 16.7 ms samples gives an irregular 20–30 Hz (two samples are 33.3 ms, but
  16.4 + 16.4 misses the threshold and waits for a third).
- SUSPECTED (SCTP behaviour, not measured): after a short blackout a reliable association waits for its backed-off
  retransmission timer before anything new gets through, so a 1 s Wi-Fi hole costs more than 1 s of frozen racket;
  with `maxRetransmits: 0` stale poses are abandoned instead.

**Fix: an unreliable, unordered data channel inside the main connection, negotiated by both sides** (same shape as the
LAN `motion` channel, no change to the vendored library).

New shared module `site/js/tennis/fast-channel.js`:
```js
export const FAST_DC = Object.freeze({ label: 'natpf-fast', id: 100, maxQueue: 16384, maxText: 8192 });
// c: PeerJS DataConnection already open. Adds c.sendFast(m) and emits 'fast' on c, like LanConnection.
export function attachFastChannel(c){
  const pc = c?.peerConnection; if (!pc?.createDataChannel) return false;
  let ch; try { ch = pc.createDataChannel(FAST_DC.label, { negotiated: true, id: FAST_DC.id, ordered: false, maxRetransmits: 0 }); } catch { return false; }
  ch.onmessage = e => { if (typeof e.data !== 'string' || e.data.length > FAST_DC.maxText) return; try { c.emit('fast', JSON.parse(e.data)); } catch {} };
  c.sendFast = m => { if (ch.readyState !== 'open' || ch.bufferedAmount > FAST_DC.maxQueue) return false; try { ch.send(JSON.stringify(m)); return true; } catch { return false; } };
  return true;
}
```
`negotiated: true` with the same `id` on both sides means no `ondatachannel` event, so PeerJS's own handler (which
would replace the main channel) is never involved. PeerJS's channel uses stream 0 or 1.

Handshake (two new fields, both optional):
- Phone, `racchetta.js:416` (`c.on('open')`): add `fu: 1` to `hello` when
  `!isLanMode() && edizioneTelefono(location.search) === 'generico'`.
- Game, `link.js:379` (non-stand admission): `const fu = casa && d.fu === 1 && attachFastChannel(c);` before
  `enter(...)`, and the welcome becomes `{ t: 'welcome', r, f: 1, ...(fu ? { fu: 1 } : {}) }`. `casa` is the new option of
  `createPhoneLink`. The existing listener `c.on('fast', …)` (`link.js:439`) and the heartbeat branch
  `if (conn.sendFast) conn.sendFast({ t: 'hb' })` (`link.js:248`) then work unchanged.
- Phone, `racchetta.js:468` (`welcome`): `if (d.fu === 1 && attachFastChannel(c)) { /* no second connection */ } else openFast();`.
  `sendFast` already prefers `conn.sendFast` (`:596`), and `c.on('fast', …)` already refreshes `lastRx` (`:419`).
- Phone, `racchetta.js:839`: send `fo` at every sample when the disposable channel exists:
  `k.t - lastFaceSent >= (isLanMode() || conn?.sendFast ? 0 : 33)`. About 50 bytes of JSON, 60 per second.
- Do not add `sendMotion`: `racchetta.js:819/844` use it as the "binary LAN stream" marker.

**Compatibility**
| Game | Phone page | Result |
|---|---|---|
| new | old | `hello` has no `fu` → game does not attach, welcome `f: 1` → today's second connection |
| old | new | old game ignores `hello.fu`, welcome has no `fu` → phone calls `openFast()` as today |
| new | new, fair QR (no `ed=generico`) | phone does not send `fu` → today's behaviour, byte for byte |
| new | new, Super Shot | disposable channel, one PeerConnection |

**Fair**: unchanged (gated on the phone by `ed=generico` and on the game by `casa`).
**Tests**: extend `tools/test/phone-link-fast.test.mjs` (give `FakeConn` a fake `peerConnection.createDataChannel`;
assert `welcome.fu`, `hb` on the channel, swing copies deduplicated, `fo` out of order discarded, and that without
`hello.fu` nothing is created); `tools/test/phone-reconnect.test.mjs` runs the `connect()` block of `racchetta.js` in a
sandbox and must be given the new helper; browser check with `tools/e2e/natpf-phone-blackout.mjs` (network holes of
3, 7, 12 s).

---

### 3. Via internet the phone stops retrying after 10 attempts, and the touch lock hides «Riprova»

**Severity: high.**

**Where**: `site/js/tennis/link-life.js:22-26` (`RETRY.tries: 10`, `retryPlan`), `site/js/tennis/racchetta.js:573-575`
(`lost()`), `:220-228` (`paintTouchLock`), `site/js/tennis/phone-touch-lock.js:6-8` (`touchLockActive`),
`racchetta.js:529-530` (`touchRequest` only changes on a `tl` message from the game).

**What happens** (VERIFIED, script B: `via internet: 10 tentativi automatici, attese sommate 45 s, poi again=false`;
`blocco dei tocchi con linkState "lost": true`)
- After a drop the phone retries with waits of 1, 2, 3, 4, 5, 6, 6, 6, 6, 6 s and then stops for good unless it is in
  LAN or a stand phone. A home router restart, an ISP hiccup or `0.peerjs.com` being unreachable for about a minute
  uses the 10 attempts up.
- The touch lock requested by the game during play (B51) stays active while the link is down: its condition is
  `paired: !!pair && linkState !== 'denied'`, and `touchRequest` cannot be cleared because the game cannot reach the
  phone. The full-screen overlay keeps saying «Ricollegamento…» (`racchetta.js:226`) on top of the «Riprova» button
  and of the text «Tocca «Riprova»», although no retry is scheduled. From the player's side the phone is frozen on
  "reconnecting" for ever. Only the phone going offline→online, a change of network type, or the page being hidden
  and shown again starts a new attempt (`kick`, `onVisible`).

**Fix** (phone only, no protocol change)
- `retryPlan({ tries, stand, lan, casa })`: `again = stand || lan || casa || tries < RETRY.tries`;
  `waitMs = casa && tries >= RETRY.tries ? 10000 : Math.min(RETRY.maxMs, RETRY.stepMs*(tries + 1))`
  (after the tenth attempt one request every 10 s per phone).
  Call site `racchetta.js:573`: `retryPlan({ tries, stand: !!pair?.stand, lan: isLanMode(), casa: paginaDiCasa() })`
  (`paginaDiCasa` is exported by `link.js`, already imported in the file's import line).
- `touchLockActive` gets `linkDown = false` and returns false when it is true; `paintTouchLock` passes
  `linkDown: paginaDiCasa() && linkState === 'lost'`. The player then sees the reason (`netWhy`: `NET_CASA` texts) and
  can tap «Riprova» while the automatic attempts continue.

**Fair**: unchanged (`casa` false: same 10 attempts, same lock).
**Tests**: `tools/test/b45-collegamento.test.mjs` (`retryPlan` cases), `tools/test/phone-touch-lock.test.mjs`
(`touchLockActive`), `tools/test/phone-reconnect.test.mjs` and `tools/test/stand-phone.test.mjs` (sandbox of `lost()`:
the comment in `docs/PROJECT_MEMORY.md` B45.1 says whoever changes that block adds what it uses to the sandbox).

---

### 4. Pause rules are tuned for the LAN: a relayed player is paused by any 0.7 s hiccup, a direct one plays blind for up to 2.7 s and can lose the point

**Severity: high** (this is what "connection stability" looks like on screen: pause box, 3-2-1, replayed or lost points).

**Where**: `natpf-tennis/src/natpf/natpf_phone_watch.js:16-22` (`WATCH`: `sensorGapMs 400`, `graceMs 300`,
`beatMs 2500`, `phoneSensorMs 700`, `rttMax 150`, `steadyMs 700`, `countdownMs 2400`), `:38-54` (`phoneHealth`),
`:100-108` (`replay = badRally`), `natpf_ui.js:812-826`, `:908-909`.

**What happens** (VERIFIED, script C)
```
rtt 40 ms,  ultimo st 100 ms prima: salute non ok da 2416 ms, pausa a 2720 ms (segnale debole)
rtt 40 ms,  ultimo st 900 ms prima: salute non ok da 1616 ms, pausa a 1920 ms (segnale debole)
rtt 200 ms, ultimo st 100 ms prima: salute non ok da  416 ms, pausa a  720 ms (segnale debole)
buco a t=0, punto perso a 1,2 s senza racchetta → pausa a 2320 ms, punto rigiocato: false
```
- With the best clock RTT above `rttMax` (150 ms: normal through a relay or on 4G) the rule "pose missing but phone
  answering → keep playing" does not apply: 400 ms without `fo` plus 300 ms of grace pauses the match, then 700 ms of
  steady signal and a 2.4 s countdown, and the point is replayed. A single 0.7 s jitter burst costs about 4 s.
- With RTT ≤ 150 ms and a total stall, health stays "ok (degraded)" until the last `st` is older than 2.5 s. The match
  keeps running with no racket for 1.6–2.7 s. If the ball passes in that window the point is awarded, and because the
  rally is already over when the problem is first recorded (`badRally` false) it is **not** replayed.
  (This second part is the same in LAN and at the fair; only the thresholds are the consumer problem.)

**Fix**
- `phoneHealth` already takes `gapMs`; add `beatMs`, `rttMax` parameters with the `WATCH` values as defaults, and let
  `phoneHealthOf(p, now)` choose a profile: `const net = p?.link?.transport === 'webrtc' && edizione().id === 'generico'`
  (`link.transport` exists, `link.js:528`). Proposed consumer-internet profile, to be confirmed with real route logs
  from finding 1.3: `{ gapMs: 700, rttMax: 400, beatMs: 1600 }`. Effect: a hiccup under 1 s no longer pauses a relayed
  player; a real stall pauses after about 0.9–1.9 s instead of up to 2.7 s.
- Point protection, needs an owner decision because it touches scoring: remember in the engine the score before the
  last point and when it was awarded; in `createPhoneWatch.update` accept `{ lostAt, silentMs }` and set
  `replay = badRally || (h.silent && lostAt != null && now - lostAt <= silentMs)`; on resume `_holdAction`
  (`natpf_ui.js:908`) restores the saved score before `E._setupPointServe()`. `silentMs` is the age of the last message
  of any kind, which `link.js` has as `lastSeen` and should expose in `stats()`.

**Fair**: thresholds unchanged (profile only for `generico` + internet transport). Point protection must be gated the
same way or left out.
**Tests**: `natpf-tennis/test/natpf-phone-watch.test.mjs` (table of `phoneHealth` cases per profile; the script's
timeline can be turned into a test as is), `natpf-tennis/test/natpf-split-ricollega.test.mjs`,
`natpf-tennis/test/natpf-b45-cadute.test.mjs`.

---

### 5. Clock step: after the phone has slept, swings are discarded or mistimed for up to 12 s

**Severity: high when it happens** (silent: the player swings and nothing, or everything is "late").

**Where**: `site/js/tennis/pairing.js:76-89` (`createClock`: best RTT of the last 12, `reset()` only),
`site/js/tennis/link.js:316` (the only `clock.reset()`, at a new connection), `:278`, `:387`;
`site/js/tennis/input-time.js:45-51`; `natpf_phone_racket.js:1080`.

**What happens**
- VERIFIED (script A): if the phone's `performance.now()` loses N ms relative to the PC while the connection
  survives, the offset used stays the old one until the 12 old samples have left the window, because the old samples
  usually have the lower RTT:
```
sonno 300 ms  → età del colpo vista dal computer: 360ms ×11, poi 60ms   (true age 60 ms)
sonno 1500 ms → 1560ms ×11, poi 60ms        → ignored: older than PHONE_STALE_S (0.6 s)
sonno 4000 ms → SCARTATO ×11, poi 60ms      → 'istante del colpo non valido' (older than 3 s)
```
  With 300 ms the swing is played, but as if made 300 ms earlier than it was.
- SUSPECTED (platform behaviour, to confirm on a device): the monotonic clock behind `performance.now()` does not
  advance while an Android phone or an iPhone is suspended. Screen off for a few seconds (power button, a call, the
  auto-lock that the wake lock failed to prevent) followed by screen on within the 10 s life check is exactly this case:
  the link is never dropped, so the clock is never reset.
- The same `createClock` serves the P2 host clock (`motion_controls.js:150`) and `site/js/tennis/session.js:82`.

**Fix** (game side only; works with phone pages already published)
```js
export function createClock(max = 12, { stepMs = Infinity } = {}){
  …
  add(sent, remote, recv){
    const rtt = recv - sent; if (!(rtt >= 0 && rtt < 2000)) return;
    const off = remote - (sent + recv)/2, b = this.best;
    // two honest samples can differ by at most half the sum of their round trips: more is a clock that jumped
    if (b && Math.abs(off - b.off) > (rtt + b.rtt)/2 + stepMs) S.length = 0;
    S.push({ rtt, off }); if (S.length > max) S.shift();
  },
```
`link.js:163`: `createClock(12, { stepMs: casa ? 40 : Infinity })`. Optionally also reset when an `st` reports the page
visible again after hidden (`link.js:393`, where `vis` flips to true).

**Fair**: unchanged with `stepMs: Infinity`. (It is a plain bug fix; the owner may want it in the fair too at the next
fair release.)
**Compatibility**: no protocol change.
**Tests**: `tools/test/tennis.test.mjs` and `tools/test/sensori-nativi.test.mjs` already import `createClock`;
`tools/test/phone-link-fast.test.mjs` for the end-to-end case (send `dq` pairs, step the phone time, assert the next
`sw` is emitted with the right `at`). The script's section A is the test body.

---

## Other findings (by impact)

### 6. A network change is noticed only by the 10 s life check, and the path can never recover in place
**Severity: medium-high.** VERIFIED in code; timings SUSPECTED.
`link-life.js:10` (`silentMs: 10000`), `:35-37` (`kickNow` only in state `lost`), `racchetta.js:679-685`, vendored PeerJS
(no ICE restart; closes only on ICE `failed`). Phone moving from Wi-Fi to mobile data, or to another access point with
a new address: the old path is dead immediately, but the phone waits 10 s of silence, then 1 s (`retryPlan` first
wait), then signalling + ICE + `hello`, and the game adds 0.7 s + 2.4 s countdown: roughly 15–20 s. The game accepts a
resuming phone at any time (`link.js:376-379`, `enter()` closes the old connection), so the phone can act early.
**Fix** (phone, `generico` only): on a real network-type change or `online` while `linkState === 'on'`, and on
`iceStateChanged === 'disconnected'` of the main connection (`racchetta.js:409` already listens), set
`lastRx = Math.min(lastRx, now - (LIFE.silentMs - 3000))` and send a `ping`: if nothing arrives in 3 s the existing
life check closes with `cl: 'silenzio'` and reconnects. For `generico` make the first retry immediate when the cause is
a closed channel. **Fair**: unchanged. **Tests**: `tools/test/b45-collegamento.test.mjs`, `phone-reconnect.test.mjs`.

### 7. A game page reload orphans the phone
**Severity: medium.** VERIFIED. `link.js:130` (`newSessionId()` per page load), `pairing.js:42-63` (resume key in
memory), `natpf-desktop/src/main.mjs:731` (the program reloads the page 1 s after a renderer crash). After a reload
the peer id and the resume key are new: the phone retries the old id, gets `peer-unavailable`, and can only be
recovered by scanning the QR again («Il gioco sul computer è ripartito…», `link.js:84`). Stand phones have fixed
addresses for this reason; the consumer phone does not. **Fix** (`casa` only): keep `session` and the gate's `resume`
in `sessionStorage` of the game page and reuse them in `createPhoneLink` / `createGate({ resume })`.
**Tests**: `tools/test/phone-link-fast.test.mjs`, `tools/test/remote-pairing.test.mjs` (same pattern for the remote).

### 8. Internet or LAN is chosen once, in the first 4 s of the program
**Severity: medium.** VERIFIED. `main.mjs:733-740`, `desktop-core.mjs:466` (`attesaMs: 4000`). If the network is not up
4 s after launch (PC just woken, Wi-Fi still joining) the whole session uses the LAN page with the certificate
warning that 04.4 was meant to remove. If the internet goes away later, a phone that drops cannot return and nothing
switches to LAN. **Fix**: retry the probe in the background and reload the phone link (not the game) when the answer
changes while no phone is connected; show which mode is active in the phone panel. **Tests**:
`natpf-desktop/test/telefono-internet.test.mjs`.

### 9. Racket snaps to neutral after 250 ms without pose
**Severity: medium-low.** VERIFIED. `link.js:537` (`face()` valid 250 ms), `natpf_phone_racket.js:1530-1531`: with no
`fo` and no fresh motion sample the tilt is `{ pitch: 0, roll: 0, yaw: 0 }`, so a 300 ms jitter burst shows as the
racket returning to centre and jumping back. Same family: `racket-motion.js:16` clears the integrated orientation when
two samples are more than 150 ms apart (script F: orientation back to identity after a 225 ms hole; this is the LAN
binary stream and the pre-calibration `sm` stream). **Fix** (`generico`): hold the last pose up to about 1 s, then
ease to neutral. **Tests**: `natpf-tennis/test/natpf-grip-skill.test.mjs`, `phone-link-fast.test.mjs`.

### 10. Swings delivered 300–600 ms after the gesture are played with the wrong timing
**Severity: medium-low.** VERIFIED. `natpf_phone_racket.js:343`: latency is clamped to 0.3 s, while swings are accepted
up to `PHONE_STALE_S = 0.6` (`:135`). In between, the engine judges the gesture as made 0.3 s ago, i.e. up to 300 ms
later than it was («Ritardo» or a miss for a gesture that was on time). Rare in LAN, plausible on a relayed path
with spikes. **Fix** (`generico`): make the two limits agree (either clamp at `PHONE_STALE_S`, or ignore above 0.35 s
and tell the phone). It changes shot outcomes, so it must be gated and checked with the rally benches.

### 11. Game → phone control messages only exist on the ordered channel
**Severity: low-medium.** Code VERIFIED, effect SUSPECTED. `ex` (expected stroke side, `natpf_phone_racket.js:1507-1508`)
feeds the phone detector's "preparation or stroke?" rule and the sensor-sign vote (`swing-detect.js:413,451,456,469`).
Under head-of-line blocking it can describe the previous ball. `ph` is less exposed because the phone stays in `play`
between points. **Fix**: with the channel of finding 2, send `ex` there as well with a counter and keep the newest.

### 12. Toss has no age check
**Severity: low.** VERIFIED. `link.js:398` computes `at` and accepts up to 3 s (`INPUT_TIME.presentationAge`);
`natpf_phone_racket.js:1310-1315` ignores it and tosses on arrival; `racchetta.js:979,1071` send it on the ordered
channel only. A tap delayed by a stall throws the ball when the player no longer expects it. **Fix**: drop a toss
older than `PHONE_STALE_S`, as for swings.

### 13. Smaller items
- `link.js:194`: `peer.reconnect()` in a timer without `try/catch` (the stand branch at `:222` has it); two
  `disconnected` events in a row make the second call throw. VERIFIED, harmless apart from the console.
- `racchetta.js:403`: a `Peer` without id costs an extra HTTPS request to `0.peerjs.com` on every attempt. Passing a
  random id (`new Peer('tel-' + randomString(20), peerConfig())`) removes one round trip and one failure point.
  SUSPECTED gain of a few hundred ms per reconnection on mobile data.
- `racchetta.js:844-845`: before calibration the `sm` gyroscope stream (30 Hz JSON) goes on the ordered main channel,
  in front of the calibration messages. Low.
- `link.js:52-55`: six STUN/TURN URLs including `us-0` and TCP on 3478; fine with trickle ICE, but they should be
  trimmed once our TURN is in place.
- iPhone + Windows firewall rule missing (SUSPECTED): Safari hides its LAN address behind mDNS, so the direct path
  then depends on the inbound rule `remoteip=localsubnet` for the program (`desktop-core.mjs:228-232`). Super Shot
  does not ask at start-up (`prodotto.mjs:56`, `main.mjs:695`), so a missing rule shows up only as a relayed, slower
  link. Finding 1.3 (route shown) makes it visible; the menu repair already exists.

### For the PC ↔ PC work (noticed in passing, not audited)
- `natpf_p2p.js:24` `LIVE_MS = 5000` with the comment "come il telefono": the phone moved to 10 s in B45.1.
- `natpf_p2p.js:305`: one `{ reliable: true }` ordered channel carries the whole RPC traffic, so it has the
  head-of-line behaviour described in finding 2; the negotiated-channel helper could serve P2 input too.
- Findings 1 (no TURN of ours in Super Shot, `iceAllowed` false with `lan=1`) and 5 (`createClock` step,
  `motion_controls.js:150`) apply to that path as well.
- In the Windows program `isLanMode()` stays true with `tel=internet` (by design, `lan-transport.js:2-7`), so
  "Sfida un amico" from the program is the LAN flavour unless `net=p2p` is forced elsewhere: worth a check.

---

## Already solid (no need to re-check)

- Swing delivery and de-duplication: four copies on two paths, first one wins by number `n`, window of 64, reset on
  every new connection (`link.js:270-274`, `:316`); covered by `phone-link-fast.test.mjs`.
- Out-of-order pose is discarded by phone timestamp (`link.js:286`).
- Swing time comes from the phone's peak timestamp, not from arrival; a late-running game frame does not shift it.
- Life check: 10 s of real silence, every message on either path counts, a late tick does not judge
  (`link-life.js:12-15`); no false disconnect found.
- Intentional closes are not counted as drops; the reason of every drop is recorded (`cl`, `cd`, `closeMotivo`).
- Resume: the same phone can re-enter at any time with its key while another phone gets `busy`; the old connection is
  closed without a drop event (`link.js:310-316`, `:376-379`).
- State resync after reconnect in both directions (grip, cfg, tutorial progress, phase, touch lock, calibration
  replay) keyed on `joins`.
- Signalling loss does not close an open data connection on either side (`racchetta.js:426,446`, `link.js:195`), and
  the game's signalling socket reconnects every 1.5 s for ever with the same id and token.
- Pairing security: one-time QR code after `#`, per-phone resume key, fast connection accepted only from the peer of
  the main one (`link.js:261-262`).
- LAN signalling server: ping every 10 s frees dead ids (`tools/lan/server.mjs:45-49`).
- TURN credential fetch never blocks a connection for more than 2.5 s and renews itself (`ice-route.js`).
- Message sizes are far below the 16300-byte PeerJS JSON limit on this path.
