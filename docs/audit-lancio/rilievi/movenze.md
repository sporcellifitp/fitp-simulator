# Audit "movenze" (body animation realism) — Super Shot (edition `generico`)

Branch `claude/audit-gameplay-lancio`, audited 2026-12-04. Nothing in the repository was modified; no git state changed;
only single scripts were run (no test suite). All numbers come from real headless matches (physics 120 Hz, one drawn
frame every 2 steps = 60 Hz unless stated), sampled by the scripts in this folder (section "How to re-run").

Paths below are relative to `natpf-tennis/`.

## 0. Who animates whom (what actually runs in Super Shot)

| Family | Where it is used | Body animation code |
|---|---|---|
| "Personaggi 3D" (11 GLB: fulmine, aura, ...; rig profile `persona`) | Super Shot on Windows program, Android app, dev server (`persone3dDisponibili({evento:true})`, `src/natpf/natpf_super_shot.js` ~229-246) | `src/natpf/natpf_movenze.js` (pose from 3 clips) -> `src/natpf/natpf_mascot_rig.js` `poseMovenzeBody` (490) + `poseStrokeArms` (828) |
| Code-built "generici" (toy tennis player, six parts + 2-bone IK limbs) | Super Shot in a plain browser | `natpf_movenze.js` -> `src/natpf/natpf_movenze_toy.js` `applicaMovenzeToy` -> `natpf_character.js` limbs |
| Mascotte Lob & Drop, "Classici", 3D personaggi in the fair | Fair edition only (`torino-2026`) | engine poses (`racket_kinematics.js`, `player_body_animation.js`) and hand-keyed `STROKES` in `natpf_persona_colpi.js`. Not driven by movenze. Not sampled in this audit (code-read only). |

In `generico` the whole body comes from ONLY THREE clips (`src/natpf/natpf_movenze_dati.js`, 24 fps, 18 joints):
`dritto` (67 frames), `rovescio` two-handed (80 frames, two videos stitched at impact), `servizio` (48 frames).
`clipDelColpo` (`natpf_movenze.js:72`): serve and smash -> `servizio`; backhand and backhand volley -> `rovescio`;
everything else -> `dritto`. Slice, lob, drop shot, volley reuse the same clip (volley = lower weight).

Gating that already exists (and must be used for every fix below): `edizioni/generico.js:40-49` holds
`aspetto: { scalaPersonaggi: 0.91, contattoVisivo: true, passi: true, movenze: true, ... }`,
`gioco: { cpuImpatto: 0.7, lancioVy: 5.4, lancioSopra: 0.5, salitaRete: 0 }`, `lancio: {...}`; the fair package has
`movenze: false, contattoVisivo: false, passi: false` and `gioco` = `GIOCO_FIERA`. Code reads them through
`movenzeAttive()` (`natpf_movenze.js:32`), `contattoAttivo()` (`natpf_contatto_visivo.js:42`), `giocoVal(...)`
(`natpf_edition.js`). Everything inside `natpf_movenze.js`, `natpf_movenze_toy.js`, `natpf_movenze_dati.js` and the
`rig.mov` / `MV` branches of `natpf_mascot_rig.js` runs only when `movenzeAttive()` is true, i.e. never in the fair.
Fair check after every change: `node --import ./test/register.mjs scripts/audit/b86-cpu-servizio.mjs --impronta`
must still print `afbcac23abc18ad4`. Purely visual consumer changes must leave the `generico` trajectory hashes of
`scripts/audit/b86-scala.mjs` unchanged (the sampler also prints a trajectory hash per run); changes that touch
`gioco.*` change the generico hash on purpose and must say so.

## 1. Findings, ordered by how visible they are in a match

Legend: V = verified by measurement (and by a per-frame dump where stated); S = suspected / partially verified.
Reference numbers for 3D characters, right-handed, 60 Hz, level casual / simulated player `medio`, 16 points, 155 strokes
(`out-3d-destra-60.json`). Other configurations are in section 2.

### 1. The racket does not swing through the ball: it stalls, then teleports onto it in the contact frame  [V] — CRITICAL
- Where: `natpf_movenze.js:146` (`attesaImpatto`), `:394-398` (`avanza`, the `freno` brake), `:543-562` (preparation
  runs to `contatto - attesaImpatto` and waits); `natpf_mascot_rig.js:856` (`cw` becomes 1 only when the engine hit
  exists), `:863-872` (`posaInLinea` target applied at once), `:421` (`CONTACT_MOV`).
- What the player sees: on every groundstroke the arm reaches a position 0.4-1.0 m away from the ball, freezes for
  2-4 frames, then the racket appears on the ball in a single frame and the ball leaves. Forehands show a second
  artefact: a one-frame whip of about 1 m some 50 ms before contact, then the freeze. It reads as "the ball bounces
  off an invisible wall and the racket is pasted on".
- Evidence (string-centre displacement in the contact frame, median / max): player forehand 0.70 / 1.55 m, player
  backhand 0.75 / 1.35 m, CPU forehand 0.50 / 1.12 m, CPU backhand 0.42 / 0.73 m; wrist jumps 0.27-0.35 m in that
  frame. Mean string-centre speed over the 4 frames BEFORE contact: CPU backhand 2.7 m/s, player backhand 5.4,
  player forehand 7.6, while the contact frame alone is 25-45 m/s. 9/23 player forehands have >= 2 fully stalled
  frames. Per-frame dump of stroke 12 (player forehand): centre jumps (1.10,0.43,11.01)->(1.25,0.88,10.07) at
  -50 ms, stays 0.42 m from the ball for three frames, then jumps 0.37 m; clip time 1.677 -> 1.712. Stroke 3 (CPU
  backhand): centre->ball 0.49, 0.45, 0.44, 0.44 m, then 0.04 m at contact; wrist speed 0.2-0.9 m/s then 20 m/s.
  Kinetic-chain peaks (hips, shoulders, upper arm, forearm, racket) fall in the SAME frame in 22/35 CPU backhands and
  are in proximal-to-distal order only in 4/22 CPU forehands and 3/23 player forehands.
- Real tennis: forward swing 0.15-0.25 s of continuous acceleration; racket head reaches peak speed at or just before
  impact; hips peak ~80-100 ms, shoulders ~50 ms, arm ~20 ms before impact.
- Fix (consumer only, all inside movenze code):
  1. CPU (hit time is known in advance): remove the wait-and-brake. In `aggiornaMovenze` drive the forward segment so
     that clip time = `fasi.contatto` exactly at predicted `tau = 0` at real speed: when `pv.tau <= (contatto - avanti)`
     (0.146 s forehand, 0.208 s backhand) set `st.t = contatto - pv.tau` (no `rateMax`, no `freno`).
  2. Aim-ahead: compute the in-line contact pose BEFORE the hit. In `poseStrokeArms` replace
     `cw = ... cv.at === MV.cvAt ? pesoContatto(...)` by `cw = max(cwPost, wPre)` with
     `wPre = smoothstep(1 - pv.tau/0.22)` and the target built from the predicted contact point (`previsione` already
     returns it; store it as `mv.contattoPrevisto {x,y,z,tau}`), so hand and racket converge over ~13 frames.
  3. Player (swing instant unknown): keep 2, using the ball's predicted arrival; when the phone swing arrives early or
     late, play the remaining forward segment in 3 frames (50 ms) and hold the DRAWN ball on the strings for those
     frames (hit-stop: draw position = contact point, then ease to the physics position within 80 ms). This lives in
     `natpf_contatto_visivo.js` (`lega`/`notaLancio`), physics untouched.
- Fair: unchanged (all code under `movenzeAttive()` / `contattoAttivo()`). Trajectory hashes of generico unchanged.
- Automatic test: `sampler.mjs` columns `saltoRacc`, `v4prima`, `stallo`, `frustata`, `catenaOk`, `stessoFot`.
  Targets: `v4prima >= 0.5 x vRacc at contact` for every group, `stallo` 0/n, whip isolation < 2.5x, `stessoFot` 0/n,
  `catenaOk >= 80%`. Add them as asserts in a new `test/natpf-b99-movenze-contatto.test.mjs` importing `misura`.

### 2. Serve: the ball is struck above what the character can reach, and the hitting arm snaps  [V] — CRITICAL
- Where: `edizioni/generico.js:45` (`lancioVy 5.4`, `lancioSopra 0.5`, with `scalaPersonaggi 0.91`);
  `natpf_contatto_visivo.js:125-135` (`saltoServizio`, fixed amplitude `CONTATTO.salto`, driven by the reference
  ball); `game_engine.js:1607-1625` (player serve "hit when the gesture arrives"); `natpf_movenze.js:153-160`
  (`profiloServizio`, `lancioMax`, `colpoUmano`), `:528`.
- What the player sees: the ball is hit in mid-air well above the racket; the racket arrives there in one frame, the
  arm goes from bent to dead straight and back to folded in three frames; the head never looks up at the toss.
- Evidence. Stature (top of head, standing): 3D 1.58 / 1.54 m, code-built 1.40 m.
  - CPU, 3D: contact 2.89 m = 1.88x stature, string centre 2.73 m with elbow exactly 180 deg, jump 0.31 m -> gap
    0.15 m (constant in every run). CPU, code-built: string centre 2.37 m -> gap 0.56 m.
  - Player, 3D: contact 3.07-3.27 m (2.04x stature), string centre 2.37-2.66 m -> gap median 0.78 m (max 0.92);
    code-built: gap 1.04 m (max 1.13). The simulated player swings ~0.14 s before the ideal instant (real ball still
    at ~3.15 m because of `lancioSopra`); the engine accepts any swing up to `ignoreBefore = 0.42 s` early
    (`natpf_stroke_outcome.js:601`), so every early swing produces this gap. With perfect timing the gap would be the
    CPU one. Human timing on a phone was not measured (S for the exact frequency, V for the mechanism).
  - Arm: wrist and string centre move at 1-12 m/s until the contact frame, then 42-51 m/s for one frame (0.77-0.87 m
    jump). Elbow sequence around contact 123 -> 180 -> 137 -> 46 -> 91 deg in consecutive sampled frames; max
    single-frame elbow change 84-85 deg. The racket is turned 53-63 deg inside the fist at contact (0 deg otherwise).
  - Timing: toss release -> contact 0.71-0.82 s (player), 0.90 s (CPU) (+0.3 s `carica`). Clip time jumps
    1.13 -> 1.25 at the player's contact. Racket drop in 3D: tip only -0.24...+0.34 m below the hitting shoulder
    (code-built 0.75 m). Clip itself: elbow 118 deg at clip contact; racket-head peak 33 m/s at -287 ms, 13 m/s at
    contact (peak is in the wrong place).
  - Feet slide 0.5-0.67 m/s on the ground during the toss phase; the ball keeps rising after contact (CPU
    2.91 -> 3.40 m) (S: launch arc of the physics, looks like a lob-serve).
- Real tennis: contact at about 1.5x stature with the arm almost straight (165-175 deg), toss release -> contact
  1.0-1.3 s, racket tip drops 0.5-0.7 m below the shoulder behind the back, racket-head speed peaks at contact, eyes
  on the ball from release to contact.
- Fix (consumer only):
  1. Reach-aware jump: in `saltoServizio` replace the fixed `CONTATTO.salto` by
     `clamp(yContact - reachStanding(actor), 0.12, 0.45)` where `reachStanding` = shoulder height + arm length x 0.97
     + 0.545 x racket scale (measured: 3D 2.42 m, code-built 2.06 m). Store it per actor when the rig is created.
  2. Lower the consumer contact height to what the smaller family can reach: new `gioco.quotaBattuta` in
     `generico.js` (suggest 2.45 m; fair default = current behaviour) used by `altezzaColpo()`; or equivalently
     `lancioVy 4.82` keeping `lancioSopra 0.5`. This changes the generico trajectory hash on purpose.
  3. "Hit on the way down" for the player (what the owner asked on 04/12): when a valid serve swing arrives while the
     real ball is above `altezzaColpo() + 0.05`, keep it in `pendingServeSwing` and execute `_executeServeHit` when
     the ball descends to that height (wait <= `ritardoContatto()` = 0.32 s); quality (`tau`) stays the one measured
     at the gesture. Gate with `lancioSopra() > 0` (0 in the fair, so the fair path is never taken).
  4. Arm continuity as in finding 1 (aim-ahead at the known contact height from the trophy onwards) and cap the
     elbow at 172 deg (finding 5). Re-time the clip: racket keys so that the head-speed peak is at `contatto`.
  5. Gaze: finding 9.
- Fair: 1 and 4 are under `contattoAttivo()`/movenze (off in the fair); 2 and 3 are `gioco.*` values whose fair
  defaults reproduce today's numbers. Verify with the fair fingerprint.
- Automatic test: `confronto.mjs` prints the serve line; targets: gap (`errCentro`) <= 0.06 m for player and CPU in
  both families, elbow at contact 165-175 deg, max single-frame elbow change <= 35 deg (`verifiche.mjs`), racket
  tip >= 0.45 m below shoulder, toss -> contact >= 0.9 s.

### 3. The ball teleports upward when the CPU hits it (and less often when the player does)  [V] — HIGH
- Where: `src/game_engine.js:2940` and `:3017` `d.y = Math.max(0.82, Math.min(natpfSmashC ? 2.9 : 1.68, d.y))`;
  player `:2390-2398`, `:2782-2791` `Math.max(0.78, Math.min(1.92, ...))`.
- What the player sees: the CPU meets the ball just after the bounce and the ball pops up to hip height in one frame.
- Evidence: CPU groundstrokes: ball jump in the contact frame > 0.15 m in 48/71 (68%), > 0.30 m in 28/71 (39%);
  median 0.27-0.28 m, max 0.47 m. Contact height is exactly 0.82 m in 54/71 (76%). Dump of stroke 3: ball at
  0.07, 0.17, 0.25, 0.34, 0.42 m (83 ms after the bounce) then 0.82 m at contact. Player: median 0, max 0.28 m;
  with profile `amatore` median 0.13-0.16 m; player slices in the `preciso` run 0.26 m.
- Real tennis: the ball leaves from where it is; low balls are hit low with bent knees (0.3-0.6 m).
- Fix: new `gioco.quotaColpoMin` (generico 0.40 for CPU and player; fair defaults 0.82 / 0.78) replacing the
  literals at the four sites; `NS.minClearFlight` already lifts the arc for net clearance. Alternatively make the
  CPU wait for the ball to rise (`cpuImpatto` already places contact 0.7 m in front; add "not before 0.18 s after
  the bounce"). The first is simpler and also makes low balls look right once the knees bend (movenze already
  lowers the hips). Changes the generico trajectory hash on purpose.
- Fair: literals stay as fair defaults in `GIOCO_FIERA` -> fingerprint unchanged.
- Automatic test: sampler column `saltoPalla`: median <= 0.03 m, max <= 0.10 m for every group.

### 4. Player strokes accepted with the ball far behind the body; preparation already abandoned  [V in harness, S on phone] — HIGH
- Where: `natpf_movenze.js:133` (`abbandono 0.25`), `:130` (`impattoGiocatore 0.3`), `:542`; engine player hit
  `game_engine.js:2216-2262`.
- What the player sees: the character has dropped back to the ready stance, the ball is already past the hips, and
  the racket snaps backwards onto it (or misses it visibly) while the ball flies forward.
- Evidence (simulated player `medio`, timing sd 0.09 s): contact point relative to the hips from -1.93 m (behind) to
  +0.45 m (forehand) and -1.46...+0.55 m (backhand); 26/68 groundstrokes (38%) contacted behind the hips, 15/68
  (22%) more than 0.5 m behind; racket-to-ball gap > 0.15 m in 10/68, > 0.4 m in 6/68 (max 1.22 m).
- Real tennis: groundstroke contact 0.2-0.6 m in front of the leading hip.
- Fix: (a) raise `abbandono` to 0.45 s and, when the engine hit arrives after the predicted time, do not go back to
  `base`: hold the "carica" pose; (b) for a late hit draw the body `arretraMax` further back (today 0.34 m) up to
  0.8 m with the spring, so the contact stays in front of the hips; (c) hit-stop of finding 1.3. All inside movenze.
  The real distribution on a phone must be measured from diagnostics before choosing 0.45.
- Fair: unchanged. Test: sampler `avantiBacino` minimum >= -0.15 m and `errCentro` max <= 0.15 m.

### 5. Elbow pops, arm locked dead straight and stretched, racket rotating inside the fist  [V] — HIGH
- Where: `natpf_mascot_rig.js:135` (`armMaxStretch: 1.04`), `:942` (`stretch`), `:889-892` and `:898-899`
  (`_ry.lerp(_cvD, cw)`: the racket axis is turned toward the ball inside the hand), `:422` (`bracciaMax 0.93`).
- What the player sees: at contact the arm becomes a rigid stick 4% longer than the model's arm, and the racket
  flips in the hand for three frames.
- Evidence: racket axis versus hand axis at contact (0 deg in every other frame): CPU forehand median 102 deg (max
  154), CPU backhand 108 (max 139), player forehand 71 (max 139), player backhand 77 (max 129); it lasts 3-4 frames
  (dump stroke 1: 148, 102, 117, 38, 9 deg; stroke 3: 130, 111, 57, 14 deg). Fist stays on the handle (0.00 m).
  Elbow single-frame change in the stroke phase: p99 70-112 deg, max 120-131 deg (stroke 3: 180 -> 68 deg in one
  frame after six frames locked at 180). Elbow > 177 deg in 15-20% of stroke frames; arm stretch hits the 1.04
  limit in every stroke; elbow minimum 15-33 deg. Wrist deviation saturates at the 80-83 deg limit in every stroke.
- Real tennis: forehand contact elbow 130-165 deg, backhand 150-170 deg, serve 165-175 deg; the grip never rotates
  in the hand; wrist extension at forehand contact 30-50 deg.
- Fix: `armMaxStretch: 1.0` for `persona` when `rig.mov.on` and cap the reach so that elbow <= 172 deg (use
  `R = (a + bw + fist) x 0.985`); cover the missing reach with trunk lean / root offset (the pose already has
  `arretra`) and accept <= 0.05 m residual gap. Clamp the in-fist rotation: angle(`_ry`, hand axis) <= 0.35 rad
  (20 deg) and obtain the rest by rotating the HAND (wrist IK within `WRIST`). With finding 1.2 the target is
  already reached before contact, so the single-frame pop disappears.
- Fair: `armMaxStretch` of profile `persona` is shared with the fair 3D characters: do NOT edit the profile; apply
  the cap only when `rig.mov.on` (consumer). Test: `verifiche.mjs` (elbow p99 <= 30 deg/frame, > 177 deg share
  < 2%), sampler `giroManico` max <= 25 deg, `allungo` max <= 1.0.

### 6. Knees bending against the foot (backhand preparation, serve stance, serve landing)  [V] — HIGH
- Where: `natpf_mascot_rig.js:555-571` (knee direction: pelvis-forward + foot yaw, then pulled toward the clip's
  knee offset with weight `min(1, piega/(0.05*scala*k))`); clip data `natpf_movenze_dati.js` (`rovescio`
  t = 1.0-1.75 s, right leg; `servizio` t = 0-0.25 s and after landing, left leg).
- What the player sees: the knee points one way and the toes the opposite way (135-146 deg apart) with 53-55 deg of
  flexion: "bird leg" in the serve stance (front leg) and a twisted racket-side leg while preparing the backhand.
- Evidence (share of frames with knee direction > 110 deg from the toe direction and flexion > 25 deg): backhand
  preparation 24.7% (player) / 26.3% (CPU), always the racket-side leg; serve stance 47% / 62%, front leg; player
  serve follow-through 100% (182/182 frames); forehand preparation 8.3% (player). Hand check of a serve-stance
  frame: hip (0.19,0.73,-0.05), knee (0.11,0.40,-0.05), ankle (0.01,0.18,0.19), toe (0.01,0.07,0.30): thigh
  vertical, shin sloping forward to a foot that points at the net = 46 deg of hyperextension. In the clip that leg
  is almost straight (knee 0.05 m off the hip-ankle line), so the "direction" taken from the clip is noise. In the
  backhand clip at t = 1.68 the right knee is 0.13 m above the ankle and 0.40 m to the side of it, and the pelvis
  drops 0.26-0.30 m (0.82 -> 0.51 m in clip units): a depth error of the single-camera pose estimate.
- Real tennis: the knee tracks over the toes (within ~30-40 deg); no hyperextension; backhand loading lowers the
  hips by 0.10-0.15 m.
- Fix: in the loop at `:548-573`, (1) trust the clip offset only when the clip leg is really bent: weight
  `smoothstep(0.08, 0.16, piega/(scala*k))` instead of `min(1, piega/0.05...)`; (2) after blending, clamp `_mvG` to
  within 50 deg of the foot yaw (rotate it toward the foot direction about Y); (3) if the clip toe direction is
  more than 100 deg from pelvis-forward, limit `side.footYaw` to pelvis-forward +/- 80 deg. Data: in the clip
  generator, re-solve the right leg of `rovescio` for t in [1.0, 1.75] (knee on the plane of hip-ankle and toe
  direction) and limit the pelvis drop to 0.15 m.
- Fair: unchanged (movenze branch only). Test: `verifiche.mjs` column "ginocchio indietro %" = 0.0 in every phase;
  `clip.mjs` field `quotaTempoGinocchioIndietro` = [0,0].

### 7. Only three motions for every stroke: volley, smash, slice, lob and drop shot do not exist  [V by code, partly measured] — HIGH
- Where: `natpf_movenze.js:72` (`clipDelColpo`), `:149` (`schiaccia`), `natpf_movenze_dati.js:6-8`.
- What the player sees: a volley is a shortened full groundstroke with a big backswing; a slice or a drop shot is
  played with the same low-to-high topspin swing; the lob looks like a drive; the smash is the serve clip; there is
  no one-handed backhand, and on slices the "two-handed" clip keeps the second hand logic inconsistent.
- Evidence: CPU "dritto tagliato" (slice) and "pallonetto" (lob) groups: gap at contact 0.17-0.60 m (median, max
  0.83), racket moved 1.3-1.6 m in the contact frame (the largest of all groups), kinetic chain in order 0/4 and
  0/1. Player "rovescio tagliato": second hand 0.79-0.96 m away from the handle although the clip is two-handed
  (harness sends specials without a side, so the size is S; the mechanism is in the code). Volleys: only 9 sampled
  (owner chose `salitaRete: 0`), swing reuses the groundstroke clip.
  Clip quality (`clip.mjs`): forehand forward swing = 0.15 s = 3.5 source frames, wrist speed peaks 12.5 m/s at
  -58 ms and is 4.7 m/s at contact, racket head 17.1 m/s peak, 11.7 m/s at contact, forearm length varies 34.7%
  along the clip (straight-line interpolation of joint positions cuts the arc). Two-handed backhand: racket head
  max 7.7 m/s, wrist 0.9 m/s at contact, hips/shoulders ~200 deg/s, wrists 0.21-0.37 m apart (hands not together).
  Outgoing ball 20-25 m/s on groundstrokes: ball/racket ratio 2.6-3.2 for the backhand clip (real ~1.3-1.5).
- Real tennis: volley = punch with almost no backswing, racket head above the wrist, contact 0.4-0.5 m in front;
  slice = high-to-low path with open face and a one-handed, long, flat follow-through; lob = low-to-high with open
  face and a high finish; drop shot = short slice that decelerates; smash = sideways turn, both arms up, no toss.
- Fix (procedural, no new video, in line with the project rule): add derived clips in the generator and map them
  in `clipDelColpo(kind, shot)`: `voleeD`/`voleeR` from the fair's hand-keyed `STROKES.volleyF/volleyB`
  (`natpf_persona_colpi.js`) converted to the 18-joint format (backswing <= 30 deg of shoulder turn, duration 0.35 s
  to contact, follow-through 0.25 m); `tagliatoD`/`tagliatoR` = same legs/trunk as the base clip, wrist path keyed
  from shoulder height (1.25 m) down to 0.75 m at contact, racket keys with face open 25-35 deg, `presa2: false`
  from `avanti` on; `pallonetto` = base clip with racket keys ending 0.5 m above the head and face open 35 deg;
  `smorzata` = `tagliato` with the forward segment at 0.6x speed and follow-through cut at 0.3 m; `schiacciata` =
  `servizio` from `trofeo` with the left arm already up and no knee dip. Re-time the backhand forward segment
  (keys between `avanti` 1.917 and `contatto` 2.125) to 0.15 s, bring the two wrists <= 0.12 m apart, and interpolate
  arms in joint-angle space (fixed bone lengths) instead of positions in `campiona`.
- Fair: unchanged (data and mapping are movenze-only). Test: `clip.mjs` per clip (racket-head peak within +/-20 ms of
  contact, peak >= 15 m/s forehand / 12 m/s backhand, arm bone length variation < 3%, wrists <= 0.12 m); sampler
  group rows for slice/lob/volley with the targets of finding 1.

### 8. Running: tiny fast steps, feet barely leave the ground, backward running, feet skating during the swing  [V] — MEDIUM-HIGH
- Where: `natpf_movenze.js:219-235` (`PASSI`: `appoggio [0.14, 0.06]`, `appoggioMax 0.3`, `volo [0.3, 0.25]`,
  `alza [0.035, 0.09]`, `laterale 3.3`, `giro 1.05`), `:241` (`passi`), feet blend `wl` in `aggiornaMovenze`.
- What the player sees: characters scuttle with very quick short steps and flat feet, run backwards at full speed
  facing the net, and the CPU often hits while still gliding.
- Evidence (run = body speed > 2 m/s): cadence 257-277 steps/min (same-foot period 0.43-0.47 s) with 0.59-0.69 m
  per step; ankle lift median 0.078 m (p90 0.16 m); pelvis facing more than 120 deg away from the running direction
  14% (player) and 28% (CPU) of running time. CPU still moving at contact in 14/22 forehands and 17/35 backhands;
  support foot of the clip slides at median 0.64-0.86 m/s during the stroke phase. Step-planted feet are otherwise
  fine (median 0.00 m/s, p90 0.02-0.26 m/s). Player body: 652 decelerations above 25 m/s^2 in 258 s, top speed
  10.2 m/s (engine auto-movement; CPU 4.4 m/s, p95 16 m/s^2).
- Real tennis: at 4-5 m/s about 170-190 steps/min with 1.3-1.5 m steps, heel recovery 0.3-0.5 m; side shuffle up to
  ~3 m/s, above that a crossover with the hips turned; backpedalling only for short, slow retreats; players plant
  the outside foot before contact.
- Fix: `appoggio: [0.14, 0.13]`, `appoggioMax: 0.62`, `volo: [0.3, 0.2]`, `alza: [0.035, 0.22]` (scaled by speed);
  add a backward rule mirroring `laterale`: above 2.2 m/s backwards the pelvis turns `giro` toward the side of the
  ball and the steps become crossovers; before a CPU hit, plant: when `pv.tau < 0.25 s` blend the root speed used
  for the feet to zero and let the clip stride absorb the remaining travel. Limit the player's drawn deceleration
  with a visual lag (spring on the drawn root, 8 m/s^2 max) if the engine movement cannot change.
- Fair: `passi: false` there, unchanged. Test: `corsa.mjs` (cadence 170-200, step >= 1.1 m at > 3.5 m/s, lift
  >= 0.18 m, backward share < 3%), sampler `inCorsa` <= 20%, `verifiche.mjs` clip support foot < 0.15 m/s.

### 9. Head never looks up or down; no ball tracking during the serve  [V] — MEDIUM
- Where: `natpf_movenze.js:783-786` (`sguardo` only `if (b?.pos && ph === 'RALLY')`, yaw only, clamp +/-0.9 rad),
  `natpf_mascot_rig.js:540` (`_mvE.set(0.06, 0, 0)`: fixed pitch).
- Evidence: angle between head-forward and the ball during the serve: median 74-77 deg; in rallies 20-25 deg median
  (12-27 by group); neck twist reaches 57-71 deg in every stroke.
- Real tennis: eyes on the ball through toss and contact (head tilted back 40-60 deg at the trophy), head still at
  contact on groundstrokes.
- Fix: compute `st.sguardoSu = atan2(ball.y - headY, horizontalDistance)` clamped to [-0.5, 1.0] rad, also in
  `SERVE_TOSS` for the server (and for the receiver), smooth with the same `dt*9` filter; pass it as
  `_mvE.x = 0.06 - m*sguardoSu`; limit yaw + shoulder turn so the neck twist stays <= 60 deg.
- Fair: unchanged. Test: sampler column `sguardo`: serve median <= 20 deg, rally <= 15 deg.

### 10. 30 fps devices: the racket misses the ball by 10-13 cm at the contact frame  [V] — MEDIUM
- Evidence (`3d-destra-30`): gap at contact median 0.10-0.13 m on all groundstrokes versus 0.01-0.04 m at 60 Hz;
  trajectory hash identical at 30 Hz, 60 Hz and with hitches (`b77e75472e2207f0`), so the physics is frame-rate
  independent and the problem is only where the pose is evaluated. With hitches the ball jump at contact reaches
  1.3 m (expected) and the gap 0.46-0.59 m.
- Fix: evaluate the contact pose at the engine's contact time, not at the frame time: in the frame in which a hit
  is detected, draw racket AND ball at the contact instant (sub-frame), then resume. Comes for free with the
  hit-stop of finding 1.3. Test: `sampler.mjs --disegno 4`: `errCentro` median <= 0.04 m.

### 11. Verified as correct (no action)
- Grip: the fist stays on the handle (0.00 m in every stroke, both families); ready stance: second hand on the
  throat (median 0.015-0.025 m, p95 0.07-0.11 m); two-handed backhand: second hand on the grip (0.04-0.08 m).
- Left-handed player: same error, jump, knee and chain numbers as right-handed in both families (section 2); no
  left-specific defect found numerically. Not verified visually in a browser.
- Split-step: off (`natpf_movenze.js:216`), as the owner asked; nothing here proposes to restore it.
- Step-planted feet in the ready/base phase do not slide (median 0.00-0.05 m/s).
- Serve trophy knee flexion 82-88 deg, shoulder turn 100 deg, X-factor 39-41 deg; groundstroke shoulder turn starts
  0.85-1.4 s before contact and peaks at 82-91 deg: plausible.

### 12. Suspected, not fully verified
- Serve ball keeps rising 0.4-0.5 m after contact (launch arc from the engine); looks like an upward push.
- Trunk inclination saturates at exactly 60 deg in some strokes (looks like a clamp being hit).
- Code-built characters: `ARM.maxStretch 1.7` in `natpf_character.js` allows rubber arms; stretch not measured.
- Player specials (slice/lob) on the wrong side: produced by the harness, may not occur with a phone.
- Fair-edition strokes (`natpf_persona_colpi.js` `STROKES`, mascotte) were read but not sampled: the hit log used by
  the sampler (`engine.natpfLancio`) exists only with `contattoVisivo`.
- No screenshots were taken (numbers only).

## 2. Other configurations (same seed; median, max in brackets)

| Configuration | Groundstroke gap at contact | Racket jump in contact frame | Player serve gap | CPU serve gap | Notes |
|---|---|---|---|---|---|
| 3D, right, 60 Hz | 0.01-0.04 (1.22) | 0.42-0.75 (1.55) | 0.78 (0.92) | 0.15 | reference |
| code-built, right, 60 Hz | 0.01-0.04 (1.06) | 0.44-0.67 (1.58) | 1.04 (1.13) | 0.56 | no knee defect (0 frames); chain peaks in same frame 24/28 CPU backhands |
| 3D, left-handed, 60 Hz | 0.01-0.05 (1.29) | 0.43-0.85 (1.51) | 0.82 (0.90) | 0.15 | racket in fist 65-114 deg, knees 14-21 of 19-23 |
| code-built, left, 60 Hz | 0.01 (1.21) | 0.39-0.63 (1.60) | 1.04 (1.10) | 0.56 | |
| 3D, right, 30 Hz | 0.10-0.13 (1.22) | 0.38-0.72 (1.30) | 0.82 | 0.16 | finding 10 |
| 3D, right, 60 Hz with hitches | 0.03-0.04 (1.10) | 0.41-0.76 | 0.79 | 0.15 | ball jump up to 1.38 m |
| 3D, pro / `preciso` | 0.01-0.04 (0.66) | 0.39-0.70 (1.78) | 0.70 | 0.15 | CPU ball jump median 0.38-0.40 m |
| 3D, evento / `amatore` | 0.02-0.04 (1.46) | 0.39-0.69 (1.81) | 0.69 | 0.15 | |

## 3. How to re-run (scripts stay in this folder)

All from `cd natpf-tennis`, prefix `node --import ./test/register.mjs` and the folder
`docs/audit-lancio/strumenti/movimentoenze/`:

- `sampler.mjs [--personaggi 3d|codice] [--mano destra|mancino] [--disegno 2|4|6|singhiozzo] [--punti N] [--seme N]
  [--livello casual|pro|evento] [--profilo medio|preciso|umano|amatore] [--out file.json] [--colpi] [--tutte]`
  — real match, three summary tables per stroke group (contact, timing/chain, pops/grip/knees). ~1-2 min per run.
- `confronto.mjs [--solo 0,1,...] [--punti N] [--out prefix]` — compact table for the 8 configurations of section 2
  plus one serve line per side.
- `verifiche.mjs` — per phase: knee against foot, planted-foot slide (steps / clip), arm locked, elbow pops.
- `corsa.mjs` — run cycle: cadence, step length, foot lift, facing versus direction, accelerations.
- `clip.mjs --json out.json` — biomechanics of the three clips alone at 240 Hz.
- `dbg2.mjs "<stroke numbers>" --da -N --a N` — per-frame series around a stroke; `dbg3.mjs <stroke> <frames>` —
  joint positions in the character's frame.
- Library: `cattura.mjs` (capture), `analisi.mjs` (`analizza`, `riassumi`, `scheletro`), `lib.mjs`.
- Saved outputs: `out-3d-destra-60.json`, `out-<configuration>.json`, `out-clip.json`.

Known limits of the sampler: the player is the simulated one of `scripts/audit/rally-balance.mjs` (not a phone);
at 30 Hz the "scatti/s" figure is not comparable (thresholds are per-frame accelerations); volley and smash samples
are few because the consumer edition keeps the character at the baseline.
