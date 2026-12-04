# RILIEVI · how the characters move around the court (locomotion audit)

Date: 2026-12-04 · branch `claude/audit-gameplay-lancio` · repository read-only (no file of the repo was changed).
Scope: positioning/locomotion logic (not limb animation, except where the limbs reveal a locomotion problem).

Everything below marked VERIFIED was measured with the headless simulation in this folder and/or read in the code.
Nothing was seen in a real browser, on a real phone, on Windows or on a ledwall: what the player "sees" is deduced from
positions, velocities and the drawn skeleton measured headless. The human is the simulated profile `umano` of
`scripts/audit/rally-balance.mjs` (other profiles only where stated).

---

## 0. How to re-run the measurements

All commands from `natpf-tennis` (the scripts import the game modules; they do not copy them).

```sh
cd natpf-tennis
A=docs/audit-lancio/strumenti/movimento

# 1) locomotion bench (real frame loop: frame dt -> NS.physicsSteps(dt, 1/120) substeps, as game_engine.update)
node --import ./test/register.mjs $A/sim.mjs --ed=generico --formato=singles --fps=60 --punti=120 --semi=2 --json > $A/out/x.json
#    --ed=fiera|generico   --formato=singles|doubles   --fps=60|30|120|144|irr (irr: jitter ±20 %, 8 % frames at 1/30, 2 % hitches 50–120 ms)
#    --livelli=casual,evento,pro,leggenda,bambini   --profilo=umano|amatore|medio|bambino   --punti=N --semi=N
#    --traccia=file.csv --tracciaSec=40   (per-frame trace: position, velocity, target, ball)
#    --proto=rientro[,pianta=0.18][,margine=0.1]   (prototype of the fix of finding 2, bench only)
#    ~3 s per 60 points; the 12-configuration matrix (2 editions × 2 formats × 3 clocks, 5 levels, 240 points) ≈ 5.5 min

# 2) compact table from the JSON files (env: ATT=player,opponent  LIV=evento,pro  COLS=vmax,a90,...)
node $A/tabella.mjs $A/out/generico-singles-60.json

# 3) drawn skeleton (generic edition, movenze + passi): planted-foot speed / body speed, pelvis yaw, strings-ball distance
node --import ./test/register.mjs $A/passi.mjs --personaggi=3d --punti=16 --livello=evento --profilo=umano     # ~17 s

# 4) balance effect of a movement profile (existing audit of the game)
NATPF_EDIZIONE=generico node --import ./test/register.mjs scripts/audit/movimento.mjs --difficulty=casual,evento,pro,leggenda \
  --profiles=umano,amatore --points=300 --nsemi=3 --prova='{"casual":{"playerRun":{"accel":14,"decel":20}}}'
```

Saved outputs: `../docs/audit-lancio/strumenti/movimento/out/{fiera,generico}-{singles,doubles}-{60,30,irr}.json`
(5 levels, 120 points × 2 seeds each), `proto-prima.json` / `proto-rientro.json` (250 points × 3 seeds, 4 levels),
`traccia-pro.csv`.

Column glossary of `tabella.mjs`: `vmax` configured top speed; `v90`/`vmax!` p90/max speed while moving; `>7%` share of
rally time above 7 m/s; `a90`/`amax` acceleration p90/max (m/s²); `frz>2%` share of points in which the actor is
running at > 2 m/s when the point ends (and is frozen in one step); `snap50/snapMax` metres of the jump to the serve
position; `wait50/90` seconds standing still at the contact point before hitting; `late%` target not reached at
contact; `run%` speed > 2 m/s at contact; `latMax` lateral ball-body distance at contact; `dz50/dzMin` ball in front
of the body (negative = behind); `behind%` hits with the ball > 0.3 m behind the body; `dMax`, `d>1.5%` 2D ball-body
distance; `v+.2` speed 0.2 s after own hit; `mSwing` metres travelled in the 0.36 s after the hit; `micro%` share of
movement episodes shorter than 0.2 s or 0.3 m; `zmin/zmax/xmax` extreme positions (m from the net / from the centre).

Known flaw of the bench: `pallaInArrivo.reazione` is not a reaction time when the actor is already moving at the
start of the segment (do not use it; the true values are the code constants: player `split .05 + read .04`, CPU
`cpuReact` 0.15–0.24 s).

---

## 1. What the code targets vs. a human

| actor | top speed (m/s) | acceleration / braking (m/s²) | where |
|---|---|---|---|
| player, level casual ("Media") | 10.2 | 22 / 30 | `natpf_skill.js:83,86` |
| player, level evento ("Su misura", default) | 9.3–9.8 (adaptive) | 22–24 / 30–32 | `natpf_skill.js:185` + adaptive |
| player, pro / leggenda | 8.8 | 24 / 32 | `natpf_skill.js:28,31` |
| player, bambini ("Lenta") | 10.2 | **instantaneous** (`playerRun: null`) | `natpf_skill.js:163` |
| CPU casual / evento / pro | 4.4 / 5.6 / 5.3 | 9–11 / 16–17 | `natpf_skill.js:74-98,185` |
| CPU leggenda | 8.0 (lunge 8.6) | 22 / 30 (lunge 30) | `natpf_skill.js:126`, `natpf_legend.js` |
| doubles partner of the player | 8.4–8.6 | **instantaneous** | `game_engine.js:3725-3730` |
| doubles partner of the CPU | 5.15–6.6 | **instantaneous** | same |

Reference for an elite tennis player: top speed 6–7 m/s on a long run, acceleration 4–6 m/s², braking up to ~8 m/s²,
backpedal ≤ 3–4 m/s, side shuffle ≤ 4–5 m/s. The CPU at casual/evento/pro is inside the human envelope in speed; the
player's character is 1.3–1.6× faster than an elite player and accelerates 4–6× harder, by design ("chi gioca è
spostato dal gioco fino a 10 m/s: a quelle velocità nessuna gamba arriva", `docs/b86/movenze.md` §3.2).

---

## 2. Findings, ordered by how visible they are

### R1 · At the end of every point everybody freezes in one frame, then all four characters teleport to the serve positions  — VERIFIED (code + simulation; not seen in a browser)

- Severity: HIGH (happens every single point; the CPU is caught mid-run in 3 points out of 4).
- Where: `natpf-tennis/src/game_engine.js:3749` (`_awardPoint` → `_natpfStandStill()`), `:1939-1946`
  (`_natpfStandStill`: `a.vel.set(0,0,0)` for the four actors), `:3473-3479` (footwork is stepped only while
  `phase === "RALLY" && ball.inPlay`), `:3386` (`phaseTimer > 2.15` → `_setupPointServe`), `:1351-1370`
  (`pos.set(...)` for player, opponent and the two partners).
- What the player sees: the ball bounces twice or goes out and the opponent, who was sprinting, becomes a statue in
  the same frame (velocity 4–5 m/s → 0 with no braking step; the run cycle stops because speed is 0). Everybody stays
  frozen where they were for 2.15 s, then all characters "pop" to the serve positions. Camera position does not cover
  the jump (SERVE_CAM and RALLY_CAM look at the court from nearly the same vantage; no fade found in the code).
- Evidence (generic singles 60 fps, 240 points per level):

  | actor | points frozen while running > 2 m/s | max speed at freeze | jump to serve position p50 / max |
  |---|---|---|---|
  | CPU casual / evento / pro | 84.6 % / 80.4 % / 74.6 % | 4.4 / 5.6 / 5.3 m/s | 2.8 / 3.4 / 2.9 m · 8.2–8.7 m |
  | CPU leggenda | 28.3 % | 8.6 m/s | 2.3 m · 9.0 m |
  | player casual / evento / pro / leggenda | 8.8 / 12.9 / 11.7 / 25 % | 9.6 / 9.3 / 8.8 / 8.8 m/s | 1.5–2.1 m · 7.3–7.8 m |
  | doubles partner (player side) | 0 % | — | 3.46 m every point (always the same pop) |
  | doubles partner (CPU side) | 0 % | — | 2.7–3.4 m · 4.9 m |

  Fair edition: same code path, same numbers (CPU 65.8–79.6 %).
- Proposed fix (two parts, both draw-side or physics-neutral):
  1. Coast to a stop instead of freezing. In `_awardPoint` do not zero the velocity; keep stepping the footwork during
     `POINT_OVER` with every target set to the point where the actor stops with its own braking:
     `target = pos + vel·|vel|/(2·decel)` (decel: `playerRun.decel`, `cpuDecel`, 16 for the legacy branch), i.e. add
     `|| this.phase === "POINT_OVER"` to the guard at `game_engine.js:3473` and skip `tickCpuRun`. The reason for
     `_natpfStandStill` (comment at `:1934`: actors with inertia restarted with the old velocity at the next point)
     stays covered by the call at `:1370` (`_natpfStandStill(!0)` at serve setup), which must remain.
     Nothing in POINT_OVER reads the actors' positions for the rules (to be confirmed with the fingerprint tests below:
     the replay and the end-of-match choreography read positions).
  2. Walk to the serve position instead of teleporting. Cheapest robust version: during the last ~1.2 s of
     `POINT_OVER` (from `phaseTimer > 0.9`) set `targetPos` of each actor to its next serve position (the values
     computed at `:1351-1365`, extracted into a helper `_natpfServeSpots()` returning the four points for the *next*
     server/side, which is known after `_awardPoint` updated the score) and step them with a jog cap of 3.5–4 m/s and
     accel 6 / decel 8 (new small helper in `natpf_movement.js`, e.g. `walkStep(actor, dt, { v: 3.6, accel: 6, decel: 8 })`).
     Median distances are 1.5–3.5 m, so most actors arrive; whoever is still more than ~0.3 m away at 2.15 s keeps the
     `pos.set` (rare long cases: change of side of the server, 7–9 m), optionally masked by the existing score banner.
     Alternative with identical physics: keep `pos.set` and add a draw-only offset that decays to zero in ~0.5 s,
     as `natpf_guest_view.js` / `_natpfGuestFrame` already does for the guest's view (worse result: a slide, not a walk).
- Fair edition: the change alters only what happens between points, but positions at serve setup are overwritten by
  `pos.set` anyway, so the rally physics is identical provided the velocity is zeroed at `:1370` (already there).
  To be strictly safe gate it with a draw key: `aspetto.finePuntoVivo: true` in
  `natpf-tennis/src/natpf/edizioni/generico.js:31`, `false` in `edizioni/torino-2026.js:21`, read with the same
  accessor style as `aspetto.passi`/`aspetto.movenze` in `natpf_edition.js`.
- Automatic test: (a) `sim.mjs` columns `frz>2%` must become 0 (no actor loses more than `decel·dt` of speed in one
  substep after `_awardPoint`) and `snap50` < 0.3 m; (b) new unit test: after `_awardPoint` with the opponent at
  5 m/s, 10 substeps later `|vel|` is between 3 and 5 m/s, and after 1 s it is 0; (c) fingerprints unchanged:
  `node --import ./test/register.mjs --test test/natpf-b86-cpu-servizio.test.mjs test/natpf-b32-movimento.test.mjs`.

### R2 · After every stroke the player's character sprints away while the racket is still swinging, then stands waiting  — VERIFIED, fix prototyped

- Severity: HIGH (every stroke of the human's character, all levels except "Lenta").
- Where: `game_engine.js:2483` (`NI.recoverAfterShot(...)` sets `player.targetPos` in the same step as the contact),
  `natpf_impact.js:280-288` (no plant time, no arrival time), `natpf_movement.js:100-106` (the "arrive just in time"
  cap applies only while `targetPos` equals `natpfRunX/Z`, i.e. only to the approach to the ball; for any other
  target `cap = vmax`).
- What the player sees: the character hits and in the same instant starts accelerating at 22–24 m/s² towards the
  centre, covering about 1.5 m during the follow-through; it reaches the recovery spot at sprint speed and then stands
  still for a long time while the ball is still travelling to the opponent. The recovery is run *faster* than the
  approach to the ball. In the generic edition this is exactly where the feet slide (R3).
- Evidence (generic singles, 60 fps):

  | level | speed 0.2 s after contact | metres in the 0.36 s swing | recovery speed p50 / p90 | approach speed p90 | standing still before the next hit p50 / p90 |
  |---|---|---|---|---|---|
  | casual | 4.4 m/s | 1.45 | 3.8 / 7.2 | 5.3 | 0.52 / 1.17 s |
  | evento | 4.7 | 1.36 | 4.2 / 8.3 | 6.6 | 0.29 / 1.13 s |
  | pro | 4.8 | 1.56 | 4.1 / 7.9 | 6.3 | 0.22 / 1.13 s |
  | leggenda | 4.8 | 1.54 | 4.8 / 8.7 | 7.5 | 0.24 / 0.79 s |

- Proposed fix: plant during the follow-through, then recover "just in time" with the mechanism that already exists.
  Right after `NI.recoverAfterShot` at `game_engine.js:2483` (player branch only, when `NM.runProfile(this, this.player)`
  is not null):
  ```js
  const R = NM.runProfile(this, this.player);
  if (R && rientroGiusto()) {                       // new accessor, see gating
    const path = NI.predictBall(this.ball);         // own shot just launched
    const tb = (path.find(p => p.bounces === 1) || path.at(-1) || { t: 1 }).t;   // s to the first bounce on the other side
    const PIANTA = 0.18, MARGINE = 0.10;            // s planted; s of margin before the bounce
    NM.startHold(this, this.player, R, { hold: PIANTA, t: Math.max(PIANTA + 0.25, tb - MARGINE) + R.settle,
      x: this.player.targetPos.x, z: this.player.targetPos.z, through: false });
  }
  ```
  (`startHold` already sets `natpfRunHold`, `natpfRunBy`, `natpfRunX/Z`; `runStep` then paces the run with
  `PACE·d/left`, min `R.jog`.) The next `planPlayerIntercept` at the CPU's hit overwrites the plan as today.
  This is the code of `--proto=rientro` in `sim.mjs:97-100`.
- Prototype result (generic singles, 250 points × 3 seeds per level, `out/proto-prima.json` → `out/proto-rientro.json`):

  | level | points won % | strokes/point | speed at +0.2 s | m in swing | recovery p50 | recovery p90 | time > 7 m/s | time accel > 12 |
  |---|---|---|---|---|---|---|---|---|
  | casual | 84.4 → 84.7 | 8.89 → 9.02 | 4.6 → 0.7 | 1.38 → 0.41 | 3.80 → 2.84 | 7.24 → 5.75 | 3.3 → 2.0 % | 31.6 → 23.3 % |
  | evento | 71.5 → 71.1 | 14.92 → 15.07 | 4.9 → 0.8 | 1.45 → 0.43 | 4.18 → 3.17 | 8.30 → 6.93 | 7.1 → 4.7 % | 39.1 → 30.2 % |
  | pro | 63.6 → 64.3 | 14.26 → 13.85 | 5.0 → 0.8 | 1.56 → 0.46 | 4.07 → 3.01 | 7.94 → 6.13 | 5.7 → 3.4 % | 37.0 → 27.1 % |
  | leggenda | 20.0 → 21.9 | 15.38 → 15.42 | 5.0 → 0.8 | 1.54 → 0.45 | 4.84 → 3.63 | 8.72 → 8.69 | 13.6 → 12.1 % | 38.9 → 32.4 % |

  Balance unchanged within the noise of 750 points (±3 points of %), so it can ship without retuning the CPU.
  Not measured: profiles other than `umano`; doubles; the effect on the foot-slide ratio (expected to drop in the
  phases "colpo"/"chiusura", must be re-measured with `passi.mjs` after the change in the game, because `passi.mjs`
  drives the real engine and cannot take the bench prototype).
- Fair edition: this changes positions, therefore the fingerprint. Gate it: `GIOCO_FIERA.rientroGiusto = 0` in
  `natpf_edition.js:106`, `gioco.rientroGiusto: 1` in `edizioni/generico.js:45`, accessor
  `export const rientroGiusto = (ed = edizione()) => giocoVal('rientroGiusto', ed) > 0;` (same shape as `salitaRete`,
  `natpf_edition.js:115`). `edizioni/torino-2026.js:24` can stay as it is (missing key → `GIOCO_FIERA`), or list the
  key explicitly with 0. The fingerprint test forces the generic package to the fair values with
  `--gioco=cpuImpatto=1.32,lancioVy=6.32,carica=0,lancioSopra=0,salitaRete=1`
  (`test/natpf-b86-cpu-servizio.test.mjs:48`): add `rientroGiusto=0` to that list.
- Automatic test: unit test in `test/natpf-b32-movimento.test.mjs` style: after a player hit, speed at +0.15 s
  < 0.5 m/s and at the opponent's contact the player is within 0.3 m of the recovery target in ≥ 90 % of the strokes;
  `sim.mjs` thresholds `v+.2 < 1.2`, `mSwing < 0.6`; balance with `npm run audit:movimento` (points won within ±3);
  fingerprints: `test/natpf-b86-cpu-servizio.test.mjs`, `test/natpf-b32-movimento.test.mjs`.

### R3 · The player's character moves like no human can: 9–10 m/s, 30+ m/s², backwards and sideways at sprint speed; the feet cannot follow  — VERIFIED (numbers), fix needs a decision

- Severity: HIGH for the perception "it skates"; touching it changes the balance (decision of the owner).
- Where: `natpf_skill.js:28,31,83,86` (speeds and `playerRun`), `natpf_movement.js:96-118` (`runStep`: the limit is on
  the change of the velocity *vector*, there is no notion of facing), `player_body_animation.js` (fair: the body never
  turns, run cycle only), `natpf_movenze.js` PASSI (generic: planted steps, hips turn above 3.3 m/s lateral).
- What the player sees: the character always faces the net and is translated at up to 10 m/s in any direction:
  backpedalling from the service line to behind the baseline at 8.75 m/s (trace `out/traccia-pro.csv`: z 5.3 → 10.4 m
  at 8.75 m/s), side-shuffling at 9.5 m/s, reversing direction with 30–38 m/s². The legs take 4.5–5.8 steps per second
  with a stride of about 0.33 m (fair edition formula; `docs/b86/movenze.md` §3.2 reports a planted foot moving at
  0.47 of the body speed), so the body covers 3–5× the distance the feet show.
- Evidence (generic singles 60 fps; fair is the same within 0.2):

  | level | speed p90 / max | accel p90 / max | time > 7 m/s | time accel > 12 m/s² |
  |---|---|---|---|---|
  | casual | 6.6 / 10.2 m/s | 30 / 36 m/s² | 3.4 % | 31.9 % |
  | evento | 7.5 / 9.8 | 31.8 / 37.9 | 7.4 % | 39.0 % |
  | pro | 7.2 / 8.8 | 32 / 38 | 5.9 % | 37.0 % |
  | leggenda | 8.6 / 8.8 | 32 / 38 | 13.1 % | 38.5 % |

  Direction relative to the facing (evento): backwards up to 9.1 m/s, 5.8 % of the rally time backpedalling faster
  than 3 m/s; sideways up to 9.5 m/s, 11.6 % of the time faster than 5 m/s.
  Drawn skeleton, generic edition with 3D characters (`passi.mjs`, planted-foot speed / body speed, body > 1.5 m/s;
  0 = foot planted, 1 = foot dragged with the body): casual with profile `medio` 0.22 (close to the 0.16 of the docs),
  evento/`umano` 0.62, leggenda 0.55, bambini 0.84. By phase the slide is in "colpo" 0.53–0.84 and "chiusura"
  0.20–0.83 (the dash of R2) and above 7 m/s (0.8–1.08). CPU: 0.15–0.19 at casual/evento/bambini, 0.58 at leggenda
  (0.98 in "colpo").
- Proposed fix, in order of cost:
  1. R2 first (removes the dash during the swing: −25 % of the time spent above 12 m/s² and the worst sliding phase).
  2. Generic edition only, draw side: turn and run. When the body moves away from the net faster than ~3 m/s or
     sideways faster than ~3.3 m/s (threshold already used by PASSI), the hips/feet should point along the velocity
     with the torso still looking at the ball; today the hips turn up to 1.05 rad only for lateral speed. This is a
     `natpf_movenze.js` change (limb domain) and does not touch the rules.
  3. Kinematic limits (changes the rules, generic only): lower accel/decel and cap the backward speed
     (e.g. `runStep`: `vmax` × 0.6 when `vel·toNet < 0` and the target is more than 1.5 m behind). Sensitivity
     measured with `scripts/audit/movimento.mjs` (generic, points won % for profiles umano / amatore):

     | level | today (22–24 / 30–32) | accel 14 / decel 20 | accel 10 / decel 16 |
     |---|---|---|---|
     | casual | 86.0 / 87.6 | 86.2 / 85.5 | 84.5 / 82.7 |
     | evento | 69.8 / 65.5 | 65.9 / 65.0 | 64.3 / 63.8 |
     | pro | 59.9 / 53.0 | 55.2 / 48.4 | 49.9 / 39.3 |
     | leggenda | 20.1 / 13.6 | 18.7 / 11.7 | 14.6 / 12.0 |

     With 14/20 the share of stretched hits ("allungo") rises from 4–29 % to 22–42 %. So 14/20 costs 0–5 points of
     win rate and needs a CPU retune at pro; 10/16 is too much. Recommendation: do 1 and 2, then decide on 3 with the
     owner looking at the game.
- Fair edition: 1 see R2; 2 draw-only, gate with `aspetto.*` (like `aspetto.passi`); 3 via new `gioco.*` keys
  (e.g. `gioco.corsaAccel`, `gioco.corsaIndietro`), fair default = today's values, read where `runProfile` builds the
  profile (`natpf_movement.js:41`).
- Automatic test: `sim.mjs` thresholds per level (e.g. time accel > 12 m/s² < 25 %, backward > 5 m/s < 1 %);
  `passi.mjs` slide ratio < 0.3 at every level; `npm run audit:movimento` for the balance; fingerprints as R2.

### R4 · "Lenta" level (bambini) and all doubles partners move with instantaneous velocity: stop-and-go jerks, 0 → 10 m/s in one physics step  — VERIFIED

- Severity: HIGH for "Lenta" (it is the level a first-time player is likely to choose) and for doubles (two of the four
  characters on screen).
- Where: `game_engine.js:3725-3730` (legacy branch of `_stepActorFootwork`: `e.vel.set(h, 0, r)` with
  `n = min(s, maxSpeed·dt)`), reached when `NM.runProfile` returns null (`natpf_movement.js:41`: bambini level,
  multiplayer, split screen, training, demo) and always for `playerPartner` / `opponentPartner`;
  `natpf_skill.js:163` (`playerRun: null`, comment: "un bambino non perde palle per l'accelerazione").
- What the player sees:
  - "Lenta": the character jumps to full speed (10.2 m/s) in one step and stops dead on the target; it reaches the
    spot very early and then stands for more than a second: stand-still before the hit p50 1.08 s, p90 1.64 s;
    54.4 % of its movement episodes last less than 0.2 s or 0.3 m (little snaps); 16.5 % of the rally time is at
    > 7 m/s; in motion only 16.5 % of the time (the other levels 47–62 %).
  - Doubles partner of the player: 100 % of its moves are micro-snaps (about 0.6 m in less than 0.1 s at 8.4–8.6 m/s,
    acceleration 1008–1032 m/s²). CPU's partner: slides sideways at constant 5.15–6.6 m/s following `t.x·0.45`
    (`game_engine.js:2859, 3123`), 44–54 % micro moves, acceleration 618–792 m/s².
  - Every point of doubles: the player's partner starts at (±2.05, 5.2) (`game_engine.js:1364-1365`) and at the first
    stroke snaps to its waiting spot (±1.4, 5.1) (`natpf_doubles.js:12`, target set at `game_engine.js:2486, 3053`):
    a 0.65 m sideways pop with no reason.
- Proposed fix:
  1. Partners (no rule change intended): give the legacy branch an accel-limited step for non-human actors:
     reuse `NM.runStep` with a fixed profile `{ accel: 12, decel: 18, jog: 2.5 }` and `vmax = e.maxSpeed`, or the
     same integrator as `NS.cpuStep` (`natpf_skill.js:847-853`). Partner volleys are fired on time and on the ball's
     predicted point, not on the partner's position (`game_engine.js:3566-3568`), so outcomes should not change, but
     this must be confirmed by a doubles fingerprint (I did not check every reader of the partners' positions, e.g. the CPU's aim and the "own ball" rule of `natpf_doubles.js:60-66`, which uses the waiting spot, not the position).
  2. Serve position of the partner = its waiting spot: at `game_engine.js:1364` use `NDB.partnerHome(this)` when
     `NDB.newDoubles(this)` (and the mirrored point for the CPU's partner).
  3. "Lenta": a run profile changes results for the weakest player. Measured with
     `scripts/audit/movimento.mjs --difficulty=bambini` (generic; points won % bambino / umano / amatore; in brackets
     balls that pass the player per 100 points):
     - today: 83.9 / 88.8 / 98.5 (10.9 / 10 / 0.6)
     - profile of casual with reach 2.4: 76.2 / 93.8 / 95.7 (18.9 / 5.4 / 2.8)
     - accel 14, decel 20, no hold: 73.8 / 90.7 / 96.2 (18.6 / 7.8 / 3.0)
     So a real acceleration costs the child profile 8–10 points. Two options: (a) keep the rule and smooth only the
     drawing (draw offset that follows the physics position with a critically damped filter, time constant ~0.12 s,
     the pattern of `natpf_guest_view.js`); (b) a generous profile (accel 40, decel 50, no hold, `reach` 2.6) plus
     `IMPACT.reach` compensation, to be tuned until the child profile is back at ≥ 83 %. Needs a decision; (a) is safe.
     In both cases apply R2's just-in-time idea to remove the 1.1 s of standing: for the legacy branch cap the speed at
     `max(4, 1.25·d/timeToContact)`.
- Fair edition: all three change positions → gate with `gioco.*` keys (`gioco.compagniInerzia: 1`,
  `gioco.compagnoCasaAlServizio: 1`, `gioco.lentaCorsa: 1`; fair defaults 0 in `GIOCO_FIERA`), or `aspetto.*` for the
  draw-only variant (a). Fair untouched by default.
- Automatic test: `sim.mjs --formato=doubles`: `amax` of the partners ≤ 20, `micro%` < 20, `snap` of the partner at
  the first stroke < 0.1 m; `sim.mjs --livelli=bambini`: `amax` ≤ 50 (or draw-speed metric for variant a), `wait50`
  < 0.6 s; `npm run audit:movimento -- --difficulty=bambini --profiles=bambino` ≥ 83 %; fingerprints as R2 plus
  `test/natpf-b49-doppio.test.mjs`.

### R5 · The CPU often hits while still running, and changes its mind twice per ball  — VERIFIED

- Severity: MEDIUM-HIGH (the opponent is the character the player watches most).
- Where: `game_engine.js:3099-3125` (`_predictBallIntercept`: stands 2.15 m behind the landing point, ±0.38 m to the
  side), hit condition in `_stepPhysics` (`game_engine.js:3546`: distance in depth < `cpuImpatto()`, lateral ≤ `cpuReach`), `natpf_skill.js` `planCpuRun`
  / `tickCpuRun` (target sequence hold → wrong read → true point), `natpf_skill.js:847-853` (`cpuStep`).
- What the player sees: at casual/evento/pro the opponent is slower than the ball requires (4.4–5.6 m/s), so in about
  half of its strokes it has not reached its spot and swings while translating at more than 2 m/s (no set-up, no
  plant); when it reads the ball wrong it starts one way, then turns (target jump p90 ≈ 3.5 m), 4–7.6 % of the balls
  with two lateral reversals. With the fair edition's contact distance the ball is struck 1.24–1.26 m in front of the
  body.
- Evidence:

  | CPU level (generic singles) | target not reached at contact | speed > 2 m/s at contact | double reversal | 2D distance > 1.5 m | max lateral |
  |---|---|---|---|---|---|
  | casual | 52.8 % | 46.6 % | 5.5 % | 3.0 % | 1.40 m |
  | evento | 43.8 % | 32.9 % | 5.4 % | 6.5 % | 2.04 m |
  | pro | 43.7 % | 31.5 % | 4.0 % | 5.8 % | 1.89 m |
  | leggenda | 4.4 % | 3.4 % | 1.2 % | 0.1 % | 2.01 m |

  Fair edition: contact 1.24–1.26 m in front (generic 0.62–0.64), 2D distance > 1.5 m in 15.6–20 % of the hits,
  running at contact 43–55 %.
- Proposed fix (generic only): (1) brake into the hit: in `cpuStep`, when the time to contact
  (`NI.timeToContact`) is below 0.25 s, replace the target by the point reachable with a full stop
  (`pos + vel·|vel|/(2·cpuDecel)`) if the ball is still within `cpuReach` from there, so the CPU plants and reaches
  with the arm instead of sliding through; (2) make the wrong read smaller in distance rather than opposite in
  direction for the first 0.15 s (`cpuReadFix`), which removes most double reversals; (3) the drawn side already
  reaches for the ball in generic (`aspetto.contattoVisivo`).
- Fair edition: gate with `gioco.cpuPianta: 1` (fair 0). Changes CPU results → re-run `npm run audit:cpu` and
  `npm run audit:legend`.
- Automatic test: `sim.mjs` `run%` of the opponent < 20 %, `rev2%` < 2 %; balance audits within ±3 points.

### R6 · Ball hit far from the body or behind it ("telekinesis" tails)  — VERIFIED in physics; frequency for real players SUSPECTED

- Severity: MEDIUM (5–10 % of the strokes, but very noticeable when it happens).
- Where: `natpf_stroke_outcome.js:530-539` (`IMPACT.reach` 2.4 m, `lateBehind` 1.4 m × `lateExtra` 2 / 1.8 / 1.5),
  `natpf_impact.js` `PLAN` (`side` .72, `contactAhead` .35).
- What the player sees: the normal contact is fine (lateral p50 0.72–0.78 m, 0.22–0.30 m in front). The tails are
  not: lateral up to 1.9–2.4 m, ball more than 0.3 m *behind* the body in 10.7 % (casual), 14.3 % (evento), 16.8 %
  (pro), 27.8 % (leggenda) of the player's hits, down to 1.7–2.5 m behind; 2D distance > 1.5 m in 4.2–8.6 %, max
  2.3–2.8 m. Drawn (generic 3D, `passi.mjs`): centre of the strings to ball p50 0.20–0.22 m, p90 0.43–0.80 m, max
  0.83–1.48 m; at "Lenta" 13 hits out of 74 with the strings more than 0.5 m from the ball and 3 more than 1 m; at
  evento 8 out of 116 above 0.5 m. CPU: p50 0.07–0.19 m, max 0.49–0.92 m.
- Caveat: "behind the body" depends on when the human swings; the bench uses the simulated timing of profile `umano`.
  Real players (late swings are common) will probably be worse, not better. Not verified with a phone.
- Proposed fix: this is intended forgiveness (late hits are allowed so that the player is not punished), so keep the
  rule and fix the picture in generic: when the accepted contact is more than ~0.6 m from the reachable arm envelope,
  move the drawn body towards the ball during the swing (a lunge step of up to 0.8 m, decaying after the hit) — the
  draw offset pattern of `natpf_guest_view.js`, applied in the movenze layer next to `aspetto.contattoVisivo`. For
  balls behind the body, draw the late hit with the body turned sideways (hips to the side line) so that the racket
  can be behind the shoulder line. Alternatively reduce `lateBehind·lateExtra` at pro/leggenda in generic (rule
  change, makes the game harder: decision).
- Fair edition: draw-only under `aspetto.*`; untouched.
- Automatic test: `passi.mjs`: strings-ball distance p90 < 0.35 m and max < 0.6 m at every level;
  `test/natpf-b86-movenze.test.mjs:431` ("SOLO L'ASPETTO": same fingerprint with movenze on and off) must stay green.

### R7 · Doubles: the player's character and its partner run through each other  — VERIFIED

- Severity: MEDIUM (rare in generic, frequent in the fair edition).
- Where: no separation logic anywhere in `_stepActorFootwork` / `natpf_doubles.js`.
- Evidence: minimum distance between player and partner 0.01–0.33 m; time closer than 0.6 m: fair edition 7.2–12.3 s
  per 2400–4300 s in play (5 levels), generic 0–1.5 s (9.6 s at leggenda); CPU pair minimum 0.03–0.16 m (0–3 s).
  The generic edition is better because the player stays at the baseline (`salitaRete: 0`).
- Proposed fix: in `recoverAfterShot` / `planPlayerIntercept`, when the path of the player crosses a circle of 0.9 m
  around the partner, shift the partner's target sideways by 0.9 m away from the path for the duration of the run
  (the partner is the non-controlled one). Or draw-only: push apart the two drawn bodies when closer than 0.7 m.
- Fair edition: gate (`gioco.doppioSpazio: 1`, fair 0) or draw-only.
- Automatic test: `sim.mjs --formato=doubles`: `coppie.secSovrapposti` = 0 and `minChiGiocaCompagno` ≥ 0.6.

### R8 · The player's character ends up 3–4 m behind the baseline and close to the side walls  — VERIFIED (positions); collision with the arena SUSPECTED

- Severity: LOW-MEDIUM.
- Where: `natpf_impact.js` `PLAN` (`maxBack` 13.4, `apexBack` 13.8, `deepBack` 14.3; stand x clamp ±5.515) and
  `natpf_movement.js:103-105` (`through`: runs through the contact point without braking).
- Evidence: maximum distance from the net 14.2–16.06 m (baseline at 11.89 m, so up to 4.2 m behind it; the plan allows
  14.3, the rest is the overshoot of the "through" run), lateral up to 6.66 m from the centre (side line of singles
  at 4.11 m). Nobody crosses the net (player minimum 1.6–3.1 m from the net, CPU 3.7 m) and nobody leaves these bounds.
- Not verified: whether 16 m from the net is still inside the drawn run-off (back wall, banners, ball kids) and still
  inside the camera frame in both editions. To check in a browser.
- Proposed fix: after a "through" run clamp the overshoot: in `runStep`, when `through` and `left < 0`, brake with
  `R.decel` (already the case after −0.15 s) but clamp the target to `|z| ≤ PLAN.deepBack` and `|x| ≤ 5.5`.
- Fair edition: positions change only in rare points; gate with the same key as R2 or leave fair as is.
- Automatic test: `sim.mjs` `zmax` ≤ 14.4 and `xmax` ≤ 5.6.

### R9 · Minor

- Pelvis yaw of the drawn character (generic, `passi.mjs`): p50 ≈ 1.1°/frame, p99 7.8–11.9°, max 24.5–43°/frame;
  55–224 frames above 12°/frame out of 11–23 thousand. Cause not analysed (limb domain: the "giro" filter
  `min(1, dt*7)` in `natpf_movenze.js` is dt-correct; the spikes are probably clip switches). SUSPECTED visible as a
  twitch of the hips.
- `player_body_animation.js:882` `handLPivot...lerp(…, 0.42)` is a fixed per-frame blend (frame-rate dependent), limb
  only, fair edition drawing.
- Fair edition drawing: the character never turns (`model.rotation.y` is used only for reactions) and the run cycle
  cadence is `clamp(14.2 + 0.42·v, 14, 18.2)` rad/s with a foot swing of ±0.165·b m: at 9.8 m/s the legs cover about
  a fifth of the distance. Known and accepted for the fair ("la fiera le ha come sempre"); listed only for completeness.

---

## 3. What is OK (verified)

- Frame-rate independence: 60 fps and 30 fps give bit-identical results (every metric and every point outcome);
  irregular dt with hitches is statistically the same. Locomotion uses dt everywhere (`physicsSteps` gives equal
  substeps ≤ 1/120 s, `game_engine.js:3136-3137`). The only effect of a hitch is that game time slows down above
  80 ms per frame (cap at `game_engine.js:909-912`).
- No teleports during the rally (0 in 14 400 points across the matrix); the engine velocity always equals the actual
  displacement (no hidden position writes while the ball is in play).
- Nobody runs through the net; no NaN or runaway positions.
- The approach to the ball of the player (levels with a run profile) is well paced: reaction 0.05–0.09 s, arrival
  "just in time", speed p90 5.3–7.5 m/s; the defect is the recovery (R2), not the approach.
- CPU at casual/evento/pro has human speed and acceleration (4.4–5.6 m/s, 9–17 m/s²); CPU leggenda 8–8.6 m/s and
  22–30 m/s² is superhuman but consistent with the player.

## 4. Verified vs. suspected, in one place

- VERIFIED by simulation and code: R1 (freeze and jump numbers), R2 (and its prototype), R3 numbers, R4, R5, R6 physics
  and drawn distances in generic, R7, R8 positions, section 3.
- SUSPECTED / NOT VERIFIED: anything "as seen on screen" (no browser, no phone, no Windows build, no ledwall);
  whether the camera or a banner hides the jump of R1 in practice; how often real players hit behind the body (R6);
  arena limits behind the baseline (R8); cause of the pelvis yaw spikes (R9); foot sliding in the fair edition was not
  re-measured (formula and `docs/b86/movenze.md` only); prototype of R2 measured only for singles with profile `umano`.

## 5. Suggested order of work

1. R2 (prototype ready, balance-neutral, generic-gated) → re-measure foot sliding with `passi.mjs`.
2. R1 (coast to a stop + walk to the serve position).
3. R4 partners (inertia + serve spot), then the decision on "Lenta".
4. R5 CPU plant, R6 lunge drawing, R7 separation, R8 clamp.
5. R3.3 (kinematic limits) only after the owner has seen 1–4 in the game.
