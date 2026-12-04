# RILIEVI · fair data → consumer edition, and gameplay feel for a solo home player

Audit of `.` (branch `claude/audit-gameplay-lancio`), 04/12/2026.
Nothing in the repository was modified; no state-changing git command was run; the whole test suite was NOT run
(one single test file and the audit scripts only). Scratch scripts and raw outputs are in
`../docs/audit-lancio/strumenti/dati/` (list in §6).

## 0. How to read this file

Three labels are used everywhere:

- **VERIFIED** = read in the code or in a document of the repo, with file:line.
- **MEASURED (sim)** = number produced by my headless runs. The players are the simulated profiles of
  `natpf-tennis/scripts/audit/rally-balance.mjs` (`bambino`, `amatore`, `umano`, `medio`, `tennista`…), not people.
- **SUSPECTED** = follows from the code/docs but nobody measured it; it needs a real phone or a registry.

Not tested at all (to be said plainly): no real phone, no browser, no iPhone, no TV, no Wi-Fi. The raw fair
registries are not in the repository (only the summaries in `docs/`), and `docs/b77/riconoscimento.md` says the
registries of 20–21/11 "non ci sono più". Every "home player" statement about sensors is therefore an inference.

Editions: `generico` = Super Shot (consumer); `torino-2026` = NATPF Simulator (fair). The audit scripts run in the fair
edition by default (`natpf-tennis/test/register.mjs`: `process.env.NATPF_EDIZIONE ||= 'torino-2026'`); they all run for
the consumer edition with `NATPF_EDIZIONE=generico node --import ./test/register.mjs scripts/audit/<x>.mjs`
(verified for rally-balance, variety, rhythm, servizio, cpu-pressione, palla-corta, rete, legend).
`rally-balance.mjs` covers only `casual` and `pro` unless `--difficulty=bambini,evento,leggenda` is passed.

The single most important structural fact (VERIFIED): the consumer edition can never be in «modalità fiera»
(`natpf_fiera.js:34`, `readFairMode({ stand = standAcceso() })` returns off when the package has `stand: false`), and
several corrections that came out of the fair registries are written as `if (engine.natpfUi?.fiera?.on)`. They are
therefore OFF at home. The staff options, instead, are frozen at their defaults at home
(`natpf_edition.js:165-166`, `memoriaStand()` → `MEMORIA_VUOTA`).

---

## 1. PART 1 · What the fair data taught, and whether Super Shot benefits

| # | Lesson from the fair data (numbers from docs) | Where it lives | In `generico` | What the home player loses | Action |
|---|---|---|---|---|---|
| 1 | People swing EARLY: 84–91% of shots early, median ≈ +120 ms at every ball speed, «Perfetto» only 23% (`docs/b36/misure-torino.md`, 587 matches 13–16/11). Fix B56: the gesture counts as made 100 ms later | `natpf_phone_racket.js:288-289` `ANTICIPATION_S = .1`, `anticipationFor = engine => (engine?.natpfUi?.fiera?.on ? ANTICIPATION_S : 0)`; used at `:342` | **OFF** (fair mode only) | If home players are early like the visitors: «In anticipo» on most shots, fewer Perfect and Aura shots, more balls pushed out (sim: see finding 1) | Finding 1 |
| 2 | After B56 the centre is right (median +26 ms) but each person's spread (127 ms) is wider than the Perfect window (≈95 ms, −33…+62 ms): Perfect 25%. Widening only the early side to 0.55 units → 25.7 → 34.4% (`docs/b71/registro-tempo.md`, 7,542 shots) | `natpf_skill.js:466-468` `FAIR_PERFECT = { early: .55 }`, `fairPerfect(level, fair)`; callers `game_engine.js:2508`, `natpf_timing_cue.js:203` | **OFF** (fair mode only) | Narrower «Perfetto» than the stand: fewer Perfect streaks, Cecchino trophy harder, timing ring stricter | Finding 1 |
| 3 | Screen delay: in fair mode the saved display lag is not added because the 100 ms already contains it (`LAG_FAIR_NOTE`) | `natpf_phone_racket.js:293-295` `DISPLAY_LAG_KEY`, `:342` | Value 0 and the measuring page is hidden (`natpf-super-shot.css:342` hides `[data-pause="diag"]`; only Shift+D or `?diag=1`) | A living-room TV (often 30–100 ms of lag outside «game mode») is never compensated | Finding 1 |
| 4 | Forehand/backhand sign: flipped in 147 of 493 trial exchanges (30%) with the 2-vote rule; 74 flips by the phone detector during matches (`docs/b71/gesti.md`). Fix: 6 concordant votes in the trial, 8 in the detector | `natpf_trial_learn.js:90` `TRIAL_SIGN = { fiera: 6, detector: 8 }`; `natpf_phone_racket.js:880`, `:1349`; phone side `site/js/tennis/swing-detect.js:45,58,473-475` | **OFF**: `signNeed` 0 → old rule (`TRIAL.signMin: 2` votes; detector `signVotes: 4`) | A spurious flip mirrors forehand and backhand; at home it is also remembered per phone (row 14) | Finding 2 |
| 5 | Shots that arrive ≥150 ms after the gesture peak were read on the wrong side 73% of the time (120/164); with uncertain verse the side is taken from the ball | `natpf_phone_racket.js:258-264` `VERSE_FAIR = { conf: .35, hold: 20, late: .15 }`, `verseUnsure`; gate at `:1115` (`fiera && verseUnsure(...)`) | **OFF** | Character plays a backhand on a forehand ball (or the reverse) on doubtful gestures | Finding 2 |
| 6 | Held preparation: in the expected verse half of the held gesture is enough | `swing-detect.js:55` `prepFollowExpected: .5`, used at `:451` only when `C.signNeed > 0` | **OFF** (tied to the fair sign rule) | Some real shots after a back-swing are discarded as "preparation" | Finding 2 |
| 7 | Trial learner counted only "clean" shots: learned level none 49% / partial 24% / ok 23% / full 2%; counting every non-weak shot → none ≈ 11% (`docs/b71/gesti.md`) | `natpf_trial_learn.js:84` `TRIAL` (`weak: .5`…) — shared code | **ACTIVE** | – | Keep |
| 8 | Gyro axis order of Chrome on Android is x,y,z = alpha,beta,gamma: with the right order verse uncertain 34% → 12%, side from the gesture 63% → 83% (`docs/b77/riconoscimento.md`) | `natpf_gyro_axes.js:23` `AXES_DEFAULT = 'corretti'`; `site/js/tennis/motion-sign.js:64-66` `rotOrderFor = (on, device) => (on && isAndroid(device) ? 'chrome' : 'w3c')` | **ACTIVE on Android only**; iPhone keeps the old order: "Safari su iPhone: non verificato (nessun campione grezzo)" (`motion-sign.js:45`) | iPhone owners get the pre-B77 reading; nobody knows if it is right | Finding 4 |
| 9 | Strong lob rule: above `INTENT.lobStrong` 0.70 a rising, vertical swing is a topspin, not a lob — only with reordered axes | `natpf_stroke_intent.js:32,131` (`!!axesFixed && p > I.lobStrong …`) | **ACTIVE on Android only**. Tuned on a simulated phone; doc: "da rivedere con il primo registro del formato 6" — that registry never arrived | Unknown lob/topspin confusion on iPhone and on Android models never seen | Findings 3, 4 |
| 10 | Tip of the phone is imprecise (half of shots within ±52–60°, 55–62% beyond 45°, only 51% of shots have a usable tip reading); time weighs 72–77% of where the ball goes (`docs/b36`, `docs/b73`). Direction «Nuova» + B36.3: at the stand points ended out 31% with «Classica» vs 19% with «Nuova» (`docs/b77/direzione-b36-3.md`) | `natpf_direction.js:52` `DIR_DEFAULT = 'classica'`, `:64` `DIRECTION` | **Home = «Classica»** (staff option frozen at default), while the stand ran «Nuova» from 21/11 | Possibly more balls out than the stand's last days (31% vs 19%); B36.3 numbers are simulated, "lo dirà il prossimo registro" | Finding 9 |
| 11 | Aim sensitivity (B16): alta 17° default, media 20°, bassa 23°; the guide asks ~80 matches per level to compare (`docs/GUIDA_MISURA_MIRA.md`, PROJECT_MEMORY B16) — never compared | `natpf_aim_level.js` (key `natpf-tennis.mira`, read through `memoriaStand`) | **Fixed alta 17°** | No way to make aiming more forgiving at home | Finding 9 |
| 12 | Late whiffs: 779 late air-shots; late window widened by the anticipation (`docs/b71/registro-tempo.md`) | `natpf_stroke_outcome.js:530` `IMPACT`, `natpf_phone_racket.js:342` (`ant`) | Window table ACTIVE; the widening is tied to `ant`, so **OFF** | Part of finding 1 | Finding 1 |
| 13 | Calibration while playing (B28): ~10 s of trial exchanges, 4 balls (max 6, 14 s) | `natpf_trial_learn.js:47` `CAL_MODE_DEFAULT = 'play'`, `:84` `TRIAL` | **ACTIVE**, and it is the only mode (staff option frozen) | Nothing lost; but see row 14 | – |
| 14 | (Consumer-only addition, B96.8) a phone that already did the trial does not repeat it; its learned sign is restored | `natpf_telefoni_noti.js` (`supershot.telefoni`, max 8 phones); `natpf_phone_racket.js:1243,1360-1362`; `natpf_trial.js:52-54,255` | ACTIVE (generico only) | A wrong sign learned once stays until «Ricalibra» (`natpf_ui.js:1061`) or «Nuovo giocatore» (`natpf_phone_racket.js:1416`); a second family member with another grip inherits the first one's sign | Finding 2 |
| 15 | Trophies recalibrated on 587 real matches: Cecchino 8·12·15, Maratoneta 23·29·37, Asso 1·2·3, Vincente 3·4·5, Muro 18·25·33, scaled by games played | `natpf_trofei.js:18-29` `TROPHY_TIERS` | **ACTIVE** | Thresholds assume the fair's Perfect rate (23–25%); see finding 10 | Low priority |
| 16 | Hot rally from the 20th stroke (B42, user request of 13/11 after a stand match) | `natpf_hot_rally.js:30` `HOT_RALLY`, `:62` default on | **ACTIVE** (staff switch frozen on) | See finding 7 | – |
| 17 | App sensors fell back to the browser for good (118 matches on 21/11) — fixed in the phone page (`docs/b77/sensori-app.md`) | `site/js/tennis/racchetta.js` | ACTIVE but irrelevant: at home there is no app, the browser sensors are the only path | – | – |
| 18 | Sensor quality fields (rate, gaps, saturation), Wi-Fi, latency (`docs/b66/registro-sensori.md`) | `natpf_registro.js`, `src/natpf/registro/` | **NOT RUNNING**: `natpf_ui.js:225` `this.registro = standAcceso() ? new NatpfRegistro(engine, this) : null;` | The consumer edition records nothing and sends nothing: no home data will ever exist to re-tune anything | Finding 3 |
| 19 | Sensors at 60 Hz: thresholds and filters are per sample (`swing-detect.js:19-26`: `on: 140`, `minPeak: 230` °/s, `smooth: .55` per sample); PROJECT_MEMORY B71: "200 Hz would need retuning" | `site/js/tennis/swing-detect.js` | ACTIVE, same values | On a phone that delivers 100–200 Hz in the browser the smoothing is 2–3 times faster in time; never measured | Finding 4 |
| 20 | B36.5 direction gate, «Precisione» aim test, Sniper rarity check | docs only | **Never implemented / never measured** | – | Needs a registry |

### 1.1 Does the consumer edition log a registry? Privacy

- VERIFIED: no. `natpf_ui.js:225` creates the registry only with the stand. No row is written, nothing goes to the
  Cloudflare Worker (`natpf-tennis/cloudflare/registro-worker.js`). Privacy is respected trivially, and the price is
  that the launch will produce zero calibration data.
- What the FAIR registry sent (for reference, `docs/b66/registro-sensori.md`): gameplay numbers per shot and per match,
  sensor quality, a Wi-Fi quality class and latency; explicitly never SSID/BSSID/IP/MAC or device identifiers, no names.
- At home the phone still tells the game PC `{ t:'dev', id: <random 16 hex>, ua: navigator.userAgent, … }`
  (`site/js/tennis/racchetta.js:739`). It goes over the phone↔game link, not to a logging server; the PC keeps
  `id` + learned sign in `localStorage` (`supershot.telefoni`). I did not audit the transport/relay of that link.

### 1.2 What can only be re-tuned with raw data (not possible from this repository)

1. The value of the anticipation (100 ms was measured on the stand screen, with stand phones on a LAN) and whether it
   exists at all on a home TV + home Wi-Fi + browser.
2. The width of «Perfetto» (0.35 / 0.55 units) against the real per-person spread at home.
3. `VERSE_FAIR` (confidence .35, hold 20 ms, late .15 s) and the vote counts 6/8 for arbitrary phones and grips.
4. `INTENT.lobStrong` 0.70 and the other stroke-type thresholds on reordered axes (format-6 registry never arrived).
5. iPhone: gyro axis order and units, accelerometer sign (`platformAccSign` decides by user agent), sampling rate.
6. `SUPER.power` .86 ("top 10% of the logs of 29/10", PROJECT_MEMORY B15): the distribution of gesture strength of
   home players.
7. Direction «Classica» vs «Nuova»/B36.3 and aim sensitivity 17/20/23°: the guide itself asks ~80 matches per arm.

---

## 2. PART 2 · Measurements (consumer edition, simulated players)

Runs: `partite.mjs` 200 points × 3 seeds per cell; official audits with their own seeds. Fair edition measured side by
side for the first table: almost identical (e.g. casual/amatore 87.3%, pro/amatore 53.3%, leggenda/tennista 29.7%).

**Points won by the player (%)**

| Level (name in Super Shot) | bambino | amatore | umano | tennista |
|---|---|---|---|---|
| bambini («Lenta») | 82 | 97.2 | 89 | 100 |
| casual («Media») | 50.7 | 87.8 | 86.5 | 99.7 |
| evento («Su misura», default) | 49.2 | 67 | 67.9 | 93 |
| pro («Esperto») | 15.7 | 51.5 | 61.9 | 91.2 |
| leggenda | 7.7 | 11.8 | 20.7 | 27.9 |

**Rally length (strokes per point: mean / median / p90 / max; share of points over 12 strokes)**

| Cell | mean | median | p90 | max | >12 |
|---|---|---|---|---|---|
| Lenta / bambino | 10.1 | 8 | 22 | 32 | 31.5% |
| Media / amatore | 9.4 | 7 | 21 | 33 | 29% |
| Su misura / amatore | 12.5 | 11 | 25 | 35 | 44.7% |
| Su misura / umano | 14.9 | 14 | 27 | 40 | 56% |
| Esperto / amatore | 13.2 | 11 | 26 | 34 | 46.8% |
| Leggenda / tennista | 16.9 | 20 | 27 | 30 | 64% |
| Lenta or Media / tennista | 4.7 | 3 | 9 | – | – |

No rally reached the 60-stroke cap (`infiniti` 0 in `audit:legend`): the hot rally closes long exchanges.

**How points end (share of all points)**

| Cell | own winner | CPU out | CPU net | own out | own net | ball not reached |
|---|---|---|---|---|---|---|
| Lenta / bambino | 41.2 | 34.7 | 6.2 | 5 | 0 | 12.8 |
| Media / bambino | 17.5 | 28.3 | 4.8 | 15.2 | 0 | 33.3 |
| Media / amatore | 45 | 34.7 | 8.2 | 9.5 | 0 | 2.7 |
| Su misura / amatore | 38.2 | 22.3 | 6.5 | 19 | ~0 | 14 |
| Esperto / amatore | 32.8 | 13.8 | 4.8 | 24.5 | 6.7 | 17.3 |
| Leggenda / amatore | – | 11.2 | – | 35.7 | – | 42.8 |
| Leggenda / tennista | 6.5 | 20.7 | – | 27.2 | 32 | 11.6 |

**Ball speed and time to react** (real tennis for comparison: amateur rally ball ≈ 60–90 km/h, club first serve
≈ 120–150 km/h, baseline-to-baseline time at 80 km/h ≈ 1.1–1.3 s including the bounce)

| Level | CPU shot km/h p10/p50/p90 | CPU hit → player contact, s p10/p50/p90 | bounce → contact, s p50 |
|---|---|---|---|
| Lenta | 54/62–68/70–84 | 1.02–1.25 / 1.30–1.35 / 1.72–1.83 | **0.16–0.22 (fair: 0.41–0.43)** |
| Media | 53–57/68–71/103–107 | 0.87–0.97 / 1.34–1.54 / 1.63–1.76 | 0.36–0.45 |
| Su misura, Esperto | 55–62/92–101/116–126 | 0.84–0.87 / 0.95–1.02 / 1.4–1.78 | 0.17–0.22 |
| Leggenda | 63–71/85–98/111–119 | 0.86–0.92 / 1.03–1.07 / 1.23–1.33 | 0.15–0.16 |

Player shots: p50 68–113 km/h (tennista p90 up to 163 km/h). Speeds are credible for amateur tennis; the reaction time
at Esperto/Leggenda (≈1 s) is that of a real fast rally.

**Timing window** (VERIFIED from code: `swingGrade` `natpf_skill.js:452-457`, `SWING_AIM.centre` .35 at `:423`,
`lateSpanOf` `natpf_stroke_outcome.js:515`, `IMPACT` `:530`)

| Level | timingSpan | «Perfetto» early side | «Perfetto» late side (ball 13–18 m/s) | whole Perfect window | swing accepted (waits) up to |
|---|---|---|---|---|---|
| Lenta | .28 s | 98 ms | ≈ 38 ms | ≈ 135 ms | 0.5 s early |
| Media | .20 s | 70 ms | ≈ 38 ms | ≈ 108 ms | 0.5 s early |
| Su misura (k .8) | ≈ .16 s | ≈ 56 ms | ≈ 30 ms | ≈ 86 ms | 0.5 s early |
| Esperto | .15 s | 52 ms | ≈ 27 ms | ≈ 80 ms | 0.42 s early |
| Leggenda | .115 s | 40 ms | ≈ 27 ms | ≈ 67 ms | 0.4 s early |
| Fair mode, Media | .20 s | **110 ms** (0.55) | ≈ 38 ms | ≈ 148 ms | – |

The late side of «Perfetto» is 1.5–2 screen frames at 60 Hz. The fair measured a per-person spread of 127 ms.

**Serve** (`audit:serve`, generico): no faults exist by design (in-rate 100% unless the toss is missed); **aces 0% at
every level and profile**; phone-form serve 77–84 km/h (fair real median 87 km/h); "direct point" (return in the net,
out or missed) 19–29% at Lenta, 10–20% at Media, 4–7% at Esperto. A deliberately late serve (quality .86–.87) wins as
many or more direct points than the taught on-time serve (Lenta/bambino 29.2% vs 21.1%).

**Own errors** (`errori.mjs`): points lost by the player's own out/net: Lenta/bambino 5.2%, Media/bambino 15.2%,
Media/amatore 9.5%, Su misura/amatore 22.8%, Esperto/amatore 31.2%, Esperto/tennista 8%, Leggenda/amatore 40.8%,
Leggenda/tennista 59.2%. At the easy levels ≈97% of them are "pushed out beyond the window" with grade VERY LATE
(61–79%), 0% with PERFECT: the cause is visible. Errors with grade PERFECT and cause «scambio lungo»: Esperto/amatore
7.5% of own errors, Esperto/tennista 4.2%, Leggenda/amatore 4.9%, Leggenda/tennista 6.8% — all from the 20th stroke.

**Tactics** (`audit:drop`, `audit:rete`): no degenerate tactic found. Only drop shots loses (Media/tennista 100% → 46%
of points, Esperto/tennista 92% → 7%); one drop shot per point is neutral (±2 points). CPU "tired" share of strokes 0%
at Lenta/Media, 30–43% at Su misura/Esperto.

---

## 3. FINDINGS, ordered by impact on a home player

### 1. The timing corrections learned at the fair are switched off at home, and the screen-lag measure is hidden

- **Severity**: HIGH. **Status**: gate VERIFIED in code; size of the effect MEASURED (sim) under an assumption;
  whether home players are early like the visitors is SUSPECTED (no home data).
- **Where**: `natpf-tennis/src/natpf/natpf_phone_racket.js:288-289` (anticipation only with `fiera.on`), `:342`
  (`const ant = clamp(...anticipation, 0, .15), lag = ant ? 0 : clamp(displayLag, 0, .2)`);
  `natpf-tennis/src/natpf/natpf_skill.js:466-468` (`fairPerfect`); `natpf-tennis/src/game_engine.js:2508`;
  `natpf-tennis/src/natpf/natpf_timing_cue.js:203`; `natpf-tennis/natpf-super-shot.css:342` (diagnostics hidden).
- **What the home player experiences**: if they swing like the 587+325 matches of visitors did (median ≈ +120 ms
  early), the game says «In anticipo» most of the time, «Perfetto» is rare, the ball is pulled cross-court and out,
  and the Aura shot (which needs timing ≤ 0.6 units) fires about half as often. They cannot fix it: the only
  compensation (display lag) is behind Shift+D.
- **Evidence**:
  - Docs: `docs/b36/misure-torino.md` (84–91% early, median +116…+121 ms at every ball speed, Perfect 23%);
    `docs/b71/registro-tempo.md` (after the 100 ms: median +26 ms; Perfect 25.7 → 34.4% with early .55).
  - Sim (`anticipo.mjs`; A = no bias; B = player 120 ms early, game as shipped; C = same player with the fair
    correction and the fair Perfect; D = correction only):

    | Cell | Perfect % A/B/C/D | points won % A/B/C/D | own outs % of points A/B/C/D |
    |---|---|---|---|
    | Media / amatore | 42 / 27.5 / 55.1 / 43.4 | 88 / 81.6 / 88.7 / 89.8 | 9.8 / 15.6 / 10 / 8.4 |
    | Su misura / amatore | 35.5 / 20.6 / 48.4 / 34.5 | 67.1 / 65.1 / 66.9 / 65.8 | 20.9 / 31.6 / 24.4 / 27.6 |
    | Su misura / tennista | 28.2 / 9.7 / 42.4 / 22.1 | 92.9 / 85.6 / 96.7 / 96.9 | 6.7 / 13.1 / 3.3 / 3.1 |
    | Esperto / amatore | 35.6 / 17.6 / 47.6 / 34.1 | 50.4 / 39.8 / 59.6 / 60.9 | 24.2 / 49.8 / 29.3 / 27.6 |
    | Esperto / tennista | 27.2 / 11.7 / 41.8 / 25.1 | 90.9 / 80.9 / 94.9 / 96 | 6.7 / 17.8 / 2.4 / 2.4 |

    «Very early» for the strong profile goes from 2.5–2.7% to 35–38% in B; Aura shots per 100 strokes 6.5 → 3.4
    (Esperto/tennista), 13.3 → 8.2 (Media/tennista).
  - Caveat: the 100 ms was measured with the stand screen and stand phones. A home TV adds its own lag, which makes the
    player see the ball late and therefore swing later: the two effects partly cancel. The true home bias is unknown.
- **Proposed fix** (three steps, the first is safe on its own):
  1. Widen «Perfetto» on the early side at home exactly as at the fair. It only changes the grade (and what depends
     on the grade), not direction or whiffs (`natpf_skill.js:458-465`). Add to `edizioni/generico.js` a block
     `tempo: Object.freeze({ perfettoAnticipo: .55 })`; add in `natpf_edition.js` `export const tempoEdizione = () =>
     edizione()?.tempo || null;`; change `fairPerfect(level, fair)` callers to pass
     `fair || Number.isFinite(tempoEdizione()?.perfettoAnticipo)` (or give `fairPerfect` a third argument with the
     value). The fair package declares no `tempo` key, so its result is the same expression as today.
  2. Do NOT hard-code 100 ms at home. Make the correction adaptive per player: the game already keeps the player's
     habitual timing (`RHYTHM`, `natpf_stroke_outcome.js:247`, last 8 shots, used only to centre the direction). Use
     the same median, measured on the trial exchanges plus the first ~8 rally shots, as the anticipation fed to
     `queueUserSwing` (`natpf_impact.js:437`), clamped to 0…150 ms (the clamp at `natpf_phone_racket.js:342` already
     exists), moved by at most 10 ms per shot, and stored with the known phone in `supershot.telefoni`. Edition key:
     `tempo.anticipo: 'adattivo'` (fair: absent → `anticipationFor` unchanged).
  3. Put the display-lag test (`natpf_lag_test.js`) in the Super Shot options as «Sincronizza lo schermo» (one
     30-second clap/tap test), instead of hiding it with the diagnostics.
- **Fair edition**: unchanged if the new behaviour is read only from the new `tempo` key that `torino-2026.js` does
  not declare. Check: §4 (impronta) plus `test/natpf-b56-anticipo.test.mjs` and the B71 timing tests, which pin the
  fair-mode values.
- **Automatic test**: (a) unit: `fairPerfect` in `generico` returns `perfectEarly .55`, in `torino-2026` with fair mode
  off returns the level untouched; (b) the bias experiment as a test: a simulated player 120 ms early at
  Media/amatore must reach Perfect ≥ 35% and own outs ≤ 12% after 10 shots of adaptation, and a player with zero bias
  must stay within ±2 points of today's numbers; (c) impronta of §4 unchanged.

### 2. The forehand/backhand protections learned at the fair are off at home, and a wrong sign is now remembered

- **Severity**: HIGH (when it happens the game is unplayable: every shot on the wrong side). **Status**: gates and
  persistence VERIFIED; frequency at home SUSPECTED (the 30% is a fair number, on stand phones held one way).
- **Where**: `natpf_phone_racket.js:880` (`signNeed` 0 outside fair mode), `:1115` (side from the ball only in fair
  mode), `:1349` (trial learner votes), `:1243` (sign restored for a known phone), `:1360-1362`
  (`provaFatta`, `segnaProva`); `natpf_trial.js:52-54` (known phone skips the trial), `:255`;
  `natpf_trial_learn.js:84,90`; `site/js/tennis/swing-detect.js:45,55,58,451,473-475`.
- **What the home player experiences**: (a) during the 4–6 trial balls two "opposite" votes are enough to flip the
  sign; if that flip was spurious, forehand and backhand are swapped for the whole match; (b) Super Shot then saves
  that sign for the phone and skips the trial the next time, so the fault survives across sessions until the player
  finds «Ricalibra»; (c) a brother or parent who picks up the same phone with another grip or the other hand inherits
  the first player's sign without a trial; (d) on doubtful gestures the character plays the wrong wing because the
  "side from the ball" rule is fair-only.
- **Evidence**: `docs/b71/gesti.md`: 147 of 493 trials flipped (30%) with 2 opposite votes, 74 detector flips in
  matches; late gestures (≥150 ms after the peak) on the wrong side 73% (120/164). Code quote:
  `get signNeed(){ return this.engine.natpfUi?.fiera?.on ? TRIAL_SIGN.detector : 0; }`.
  Important difference from the stand: there the right sign was always the same (same phones, same app, same way of
  holding), so every flip was wrong. At home a real flip can be necessary (unknown phone, phone held the other way
  round), so copying 6/8 votes blindly would block legitimate learning in a 6-ball trial.
- **Proposed fix**:
  1. Side from the ball when the verse is unsure (`verseUnsure`): enable it at home. It is per shot, it does not
     depend on which sign is right. Edition key `gesti: Object.freeze({ latoDallaPalla: true })`; at `:1115`
     `const fiera = !!this.engine.natpfUi?.fiera?.on || !!edizione()?.gesti?.latoDallaPalla`.
  2. Trial sign at home: flip only with ≥ 3 opposite votes AND no vote in favour; with mixed votes add up to 2 balls
     (`TRIAL.maxBalls` 6 → 8 in generico only) and, if still mixed, keep the current sign and do NOT save the phone as
     known (so the trial is repeated next time). Key `gesti.votiSegno: { prova: 3, rilevatore: 6 }`.
  3. `segnaProva()` saves the sign only when the votes were concordant; store the hand (`natpf-tennis.hand`) with the
     sign and ignore the saved sign when the hand changed.
  4. In-match safety net: if in the first 10 rally shots the side read from the gesture disagrees with the side of
     the ball in ≥ 70% of the clear shots, flip once, show «Ho invertito dritto e rovescio» and update the saved sign.
- **Fair edition**: unchanged — all new behaviour behind `edizione()?.gesti`, absent in `torino-2026.js`; fair mode
  keeps `TRIAL_SIGN` 6/8. Check: §4, plus `tools/test/phone-stats.test.mjs`, `tools/test/b74-assi.test.mjs`,
  `tools/test/sensori-nativi.test.mjs` (real gestures of 28/10, fingerprint `933e330650269e1e`) for the phone page.
- **Automatic test**: trial-learner unit tests with scripted votes (2 against + 2 for → no flip, phone not saved;
  3 against + 0 for → flip, saved); a phone-racket test where a known phone reconnects with the other hand → trial
  requested again; a headless match with the sign forced wrong → the safety net flips within 10 shots.

### 3. The consumer edition records nothing: the launch will produce no calibration data

- **Severity**: HIGH for the owner's goal ("leverage the data"), none for the single player today. **Status**: VERIFIED.
- **Where**: `natpf-tennis/src/natpf/natpf_ui.js:225`; `edizioni/generico.js:96` (`stand: false` covers "registro").
- **What the home player experiences**: nothing directly; but every threshold listed in §1.2 stays a fair number
  forever, and problems on phones never seen at the stand will not be visible to anyone.
- **Evidence**: `this.registro = standAcceso() ? new NatpfRegistro(engine, this) : null;`. All the corrections in the
  Part 1 table exist only because a registry existed (B56 from 587 matches, B71 from 7,542 shots, B77 from two days).
- **Proposed fix**: an opt-in, anonymous "aiutaci a migliorare" registry for Super Shot, reusing format 6:
  - new edition key `registro: Object.freeze({ consenso: true, url: … })` separate from `stand`; `natpf_ui.js:225`
    becomes `standAcceso() || consensoRegistro()`; default off, asked once after the first finished match, switch in
    Options;
  - send per match: level, duration, points, per-shot timing error (`rit`), grade, side from gesture vs ball, verse
    confidence, stroke-type fields of format 6 (`sh, rr, tp, pk, an, vt, pp, cr, cs`), sensor quality (`tq`: hz, gaps,
    saturation), trial votes and sign events, platform CLASS only (android/ios, browser family and major version),
    display-lag value; nothing else;
  - never send: user agent string, the phone's 16-hex id, names, room codes, IP-derived data, SSID. A random
    per-install id is not needed for the tuning listed in §1.2 (per-match rows are enough); if kept, rotate it;
  - the Worker must not log request IPs; write this in the privacy text shown with the consent;
  - `scripts/registro/riassunto.mjs` already summarises these fields; add the split by platform class and by sensor Hz.
- **Fair edition**: unchanged (`standAcceso()` still true there; the consent path is read only from the new key).
- **Automatic test**: with `generico` and no consent, `ui.registro === null` and no fetch is made (spy); with consent a
  finished headless match produces a row that validates against a whitelist of fields (the test fails if any field
  outside the whitelist appears, e.g. `ua` or `id`).

### 4. Every sensor threshold comes from one device family: Android 17 + Chrome 157 inside the stand app, 60 Hz

- **Severity**: HIGH. **Status**: provenance VERIFIED in docs; consequences on other phones SUSPECTED (nothing was run
  on a real phone, and the docs say the same).
- **Where**: `site/js/tennis/motion-sign.js:16` (`platformAccSign`: sign by user agent, iPhone/iPad −1), `:45`
  ("Safari su iPhone: non verificato"), `:64-66` (axes reordered only on Android); `natpf_stroke_intent.js:32,131`
  (`lobStrong` only with `axesFixed`); `site/js/tennis/swing-detect.js:19-26` (thresholds per sample, tuned at 60 Hz);
  `site/js/tennis/racchetta.js:770-800` (motion permission on iPhone asked inside a tap; `noMotion` messages).
- **What the home player experiences**: on iPhone, the order of the gyroscope axes is the old one (the one that on
  Android gave 34% uncertain verse and only 63% of sides from the gesture); the stroke type rules for lob/topspin
  differ from Android; on phones that deliver 100–200 Hz the per-sample smoothing reacts 2–3 times faster in time, so
  the peak, the "two falling samples" rule and the 140 ms gap behave differently; desktop-mode browsers or in-app
  browsers (links opened from chat apps) may not deliver motion at all.
- **Evidence**: `docs/b73/misure-fiera-18-19.md` (325 matches, all Android 17 + Chrome 157 in app 1.0.4, LAN);
  `docs/b77/riconoscimento.md` ("iPhone order unverified", "nothing verified on a real phone");
  PROJECT_MEMORY B71 (thresholds tuned at 60 Hz).
- **Proposed fix**:
  1. Make the detector rate-independent: express `smooth` as a time constant (`alpha = 1 − exp(−dt/τ)`, with τ chosen
     so that at dt = 16.7 ms alpha = .55 exactly → τ ≈ 20.9 ms) and the "falling" rule as a time (≥ 25 ms) instead of
     two samples. At 60 Hz the output must be bit-identical (see test).
  2. Decide the gyro order per device from data, not from the user agent: during the trial exchanges compare the
     main rotation axis of the swing with gravity (the test `tools/test/b74-assi.test.mjs` already contains the
     5.2° vs 20.7° criterion) and pick the order with the smaller error; log the choice (finding 3).
  3. A 20-second self-check before the first match on an unknown phone (rate, gaps, gyro present, units plausible:
     a normal swing must peak between 200 and 2,500 °/s), with a plain message when the browser is not delivering
     motion ("apri il link in Safari/Chrome").
  4. A device matrix before launch: at least two iPhones (one 120 Hz), three Android models at different rates, each
     in the system browser. This is the part no script can replace.
- **Fair edition**: point 1 must be bit-identical at 60 Hz; points 2–3 behind an edition key sent in the `cfg` message.
  Check: `tools/test/sensori-nativi.test.mjs` (real gestures of 28/10: fingerprint `933e330650269e1e`, 35 swings,
  9 others) and `tools/test/phone-stats.test.mjs` must stay green unchanged.
- **Automatic test**: resample the recorded gestures of 28/10 to 100, 120 and 200 Hz and require the same swings
  (count, side, type) as at 60 Hz ±1; a synthetic iPhone stream with each axis order must be classified right.

### 5. The level ladder has one trivial step and one cliff; the default level forgets the player

- **Severity**: MEDIUM-HIGH (retention at home; at the stand nobody played twice). **Status**: MEASURED (sim).
- **Where**: `natpf_skill.js` `LEVELS` (:55-165), `EVENTO_ENDS` (:182-186); `natpf_evento.js` `EVENTO`
  (`start: .8, target: .65`), state in memory only (`let S = fresh()`); `natpf_ui.js:508` (`eventoRestart` on every
  return to the menu); `natpf_super_shot.js:68-76` (`LIVELLI`, `SCELTE_BASE = { livello: 'evento', durata: '1' }`);
  `natpf_legend.js`.
- **What the home player experiences**: «Media» is described as "per prendere confidenza" and an average adult wins
  88% of the points and 99–100% of the games; «Esperto» is balanced for the average adult (51.5%) but a good player
  wins 91%; the next and last step, «Leggenda», drops the same good player to 28% of points and 7% of games, and the
  average adult to 12% of points and 0% of games. There is nothing between 91% and 28%. «Su misura» (the default)
  restarts from k = 0.8 at every page load and every return to the menu: a child loses the first points of every
  session before the game comes down again (−0.13 per lost point for 6 points).
- **Evidence**: first table of §2; `audit:legend` table: Esperto/tennista 90.9% of points, 100% of games (101 games);
  `audit:rete`: Leggenda/tennista games won 6.7%, Leggenda/amatore 0%; `audit:cpu`: Media/amatore games 99.4%.
- **Proposed fix**:
  1. Persist «Su misura» per player at home: save `k` (and `points`) in `localStorage` (`supershot.suMisura`) when a
     match ends and reload it at start; keep the "fast" first 6 points only when no saved value exists. Edition key
     `livelli.ricordaSuMisura: true`; `natpf_ui.js:508` skips `eventoRestart` when the key is set.
  2. Let «Su misura» go above Esperto: today `k` is clamped to 1 and the hard end keeps Media's impact window and
     assistance (`natpf_skill.js:178-180`). Add a second segment 1 < k ≤ 2 that blends Esperto → Leggenda the same way
     (`blend` already exists), so a strong player keeps finding ≈65%. Home only (key `livelli.suMisuraFinoALeggenda`).
  3. Or, minimal: an intermediate fixed level between Esperto and Leggenda (blend at 0.5) named in
     `livelli.nomi`, and rename the sub-text of «Media» to say it is easy.
- **Fair edition**: unchanged (new keys absent; the fair keeps resetting at «Prossimo giocatore»). Check: §4 and
  `npm run audit:evento` numbers for the fair identical before/after.
- **Automatic test**: bench assertion in generico: for profiles amatore, umano, tennista the adaptive level converges
  to 60–70% of points within 40 points, including after a simulated reload; no adjacent pair of fixed levels differs
  by more than 35 points of win rate for any profile.

### 6. «Lenta» is not the fair's «Bambini» any more: the ball is on the player right after the bounce

- **Severity**: MEDIUM (it is the level a child or a first-time player picks). **Status**: MEASURED (sim), cause
  VERIFIED by forcing the value.
- **Where**: `edizioni/generico.js:45` (`gioco: { cpuImpatto: 0.7, … }`), `natpf_edition.js:106`
  (`GIOCO_FIERA.cpuImpatto 1.32`); level `bambini` in `natpf_skill.js:154` (`cpuFlight`, `timingSpan: .28`).
- **What the home player experiences**: the menu says "Palla lenta, tanto tempo per colpire". The flight is slow
  (1.3 s from the CPU's hit), but the ball must be hit 0.16–0.22 s after the bounce (p10 0.09 s), where at the fair
  the same level gave 0.41–0.43 s. A beginner reads the ball from the bounce; here the bounce comes too late to help.
  In the consumer edition «Lenta» has the bounce-to-contact time of «Esperto».
- **Evidence**: `contatto.mjs`: generico bambini/bambino bounce → contact p50 0.23 s; the same run with
  `--gioco=cpuImpatto:1.32` 0.39 s; with `salitaRete:1` no change. The Bambini level was tuned (B18/B45) when the CPU
  hit 1.32 m in front of itself; B86 moved the CPU's contact point to 0.7 m for looks, and its document
  (`docs/b86/cpu-servizio.md`) never mentions Bambini/Lenta (grep: no match). `audit:rhythm` covers
  casual/pro/leggenda only, so nothing flagged it.
- **Proposed fix**: keep the B86 look and retune only the level: give `bambini` in generico a shorter landing depth
  (the CPU's target depth −0.6 m, the same 0.62 m the contact point moved) through a new package value
  `gioco.profonditaLenta: -0.6` read where the CPU shot of the level is built (`cpuFlightFactor` neighbours in
  `natpf_skill.js`), until bounce → contact p50 is back to ≥ 0.38 s. Verify that points won by `bambino` stay 80–88%.
- **Fair edition**: unchanged (value read with the same fallback pattern as `giocoVal`, default 0). Check: §4 — the
  impronta test already proves that `generico` forced with the fair's `gioco` values is the fair bit for bit; add the
  new key to that forced list.
- **Automatic test**: extend `scripts/audit/rhythm.mjs` to `bambini` and assert in generico bounce → contact p50
  ≥ 0.38 s and p10 ≥ 0.15 s at «Lenta».

### 7. Aura shot (the game's namesake): absent for average players, near auto-win for strong swingers

- **Severity**: MEDIUM. **Status**: MEASURED (sim); the real distribution of gesture strength at home is unknown.
- **Where**: `natpf_stroke_outcome.js:477` `SUPER = { power: .86, conf: .5, timing: .6, quality: .8, highY: 1.25,
  slowVz: 12.5, … }`, `superShot` (:497); `natpf_hot_rally.js:44` (`superPower: .14`); `natpf_power_hud.js`
  (`POWER_HUD`, label); `edizioni/generico.js:54` (`colpi.auraShot`).
- **What the home player experiences**: the title mechanic needs an absolute gesture strength (.86 = "top 10% of the
  logs of 29/10", a handful of adult testers). In the bench `amatore` and `bambino` (peaks 700 and 380 °/s) get
  0–0.1 Aura shots per 100 strokes — effectively never before the 20th stroke of a rally. `tennista` gets 6.7 per 100
  at Esperto and 13.3 per 100 at Media, and wins 97.9% of the points in which one fires. So for most people the power
  bar never fills, and for a strong arm it is the only tactic needed.
- **Evidence**: `errori.mjs` and `anticipo.mjs` columns "super/100"; PROJECT_MEMORY B15.
- **Proposed fix**: in generico make "gesto fortissimo" relative to the player's own usual shot, as the same-screen
  mode already does (`natpf_duo_rules.relStrong`, 1.3 × own typical): threshold = max(absolute floor .6,
  1.3 × median power of the last 12 non-weak shots), learned from the trial exchanges on. Edition key
  `colpi.superRelativo: 1.3`. Target from the bench: 2–5 Aura shots per 100 strokes for every profile, point won in
  75–85% of them (today 97.9% for `tennista` at Esperto: let the CPU reach a few more).
- **Fair edition**: unchanged (key absent → absolute `SUPER.power`). Check: §4; `test/natpf-b36-interruttore.test.mjs`
  style: 10,000 random shots with the key absent give identical outcomes.
- **Automatic test**: bench assertion per profile (2–5 per 100 strokes); unit test that a player who always swings at
  the same strength never gets it (it must be a clearly stronger swing than their own).

### 8. Serve: no aces at any level, no faults, and timing does not matter

- **Severity**: MEDIUM-LOW (every point starts with it; over a long home session it is a dead moment).
  **Status**: MEASURED (sim); "no faults" is a declared design choice (VERIFIED in `SERVE`).
- **Where**: `natpf_stroke_outcome.js:600` `SERVE` (perfect window ±.18 s around the apex, `choiceTau: .15`),
  `serveOutcome` (:683); CPU return in `natpf_skill.js` (return error tables); trophy «Asso» `natpf_trofei.js`.
- **What the home player experiences**: the serve always goes in; an ace (ball not touched) never happens — 0 in
  the 16,000 simulated points of `g-cpu.txt` and 0 in the serve audit. A serve hit late on purpose gives the same or more direct points than the
  perfect one, so there is nothing to learn. «Asso» is earned only through the CPU's return errors.
- **Evidence**: `g-serve-naturale.txt`, `g-serve-telefono.txt` (generico): "vincente … (+ al servizio 0%)" in every
  cell of `g-cpu.txt`; direct point with the taught serve vs late serve: Lenta/bambino 21.1% vs 29.2%.
  Same behaviour in the fair edition (not an edition bug).
- **Proposed fix** (home only, key `servizio: { assi: true }`): a serve inside the perfect window AND with a strong
  gesture aimed at a corner (T or wide, already chosen by timing) is out of the CPU's reach with probability
  8% at Lenta/Media, 5% at Esperto, 2% at Leggenda; a late serve loses 15% of speed and lands central (today
  quality .86 changes almost nothing). No faults stays.
- **Fair edition**: unchanged. Check: §4 — the impronta of `b86-cpu-servizio.mjs` contains the serves of the fixed
  match, so any leak shows immediately.
- **Automatic test**: `audit:serve` assertion in generico: aces 2–8% with the taught serve, 0% with the late one;
  direct points of the late serve at least 5 points below the taught one.

### 9. Direction and aim: home plays the configuration the stand abandoned

- **Severity**: MEDIUM. **Status**: defaults VERIFIED; which one is better at home SUSPECTED (the doc itself says the
  B36.3 numbers are simulated).
- **Where**: `natpf_direction.js:52` (`DIR_DEFAULT = 'classica'`), `:80` (read through `memoriaStand`);
  `natpf_aim_level.js` (alta 17°); `docs/b77/direzione-b36-3.md`.
- **What the home player experiences**: the ball's direction depends on the tip of the phone, which the fair showed
  to be noise for most people (half of the shots within ±58°, tip → bounce rank 0.35 vs time → bounce 0.86). The stand
  switched to «Nuova» on 21/11 and kept it; with «Classica» 31% of the stand's points ended with a ball out, with
  «Nuova» 19%.
- **Evidence**: docs above; every one of my runs prints "colpi … con la regola nuova della direzione: 0" — the whole
  Part 2 is «Classica».
- **Proposed fix**: do not flip the default blind. (1) Add the direction model and the aim level as edition values
  (`mira: { direzione: 'classica', livello: 'alta' }`) so the consumer default can change without touching the fair's
  storage keys; (2) with the opt-in registry (finding 3) run both arms and compare own-out rate and winners with
  the comparison described in `docs/b75/confronto-registro.md`; (3) until then, if one must choose without data,
  the stand's last four days are the only real evidence and they favour «Nuova».
- **Fair edition**: unchanged (staff option and its saved key untouched). Check: `test/natpf-b36-interruttore.test.mjs`
  (10,000 random shots identical with «Classica») and §4.
- **Automatic test**: the same interruttore test parametrised on the edition value; bench comparison of own-out rate
  for the `umano` and `impreciso` profiles under the two models.

### 10. Long rallies end by a rule the player cannot beat; the energy bar offers no choice

- **Severity**: MEDIUM at Leggenda (the project's own target is missed), LOW elsewhere. **Status**: MEASURED (sim) +
  VERIFIED design.
- **Where**: `natpf_stroke_outcome.js:277` `RALLY_PRESSURE = { from: 16, step: .015, max: .45 }`;
  `natpf_hot_rally.js:30-52` (`press: .35, pressMin: .4`, comment: "anche chi non sbaglia mai il tempo … arriva sotto
  la qualità del colpo fallito verso il 34° colpo"); `natpf_skill.js:775` `FATIGUE` (`maxSlow: .1`);
  `natpf_shot_feedback.js:84-92` (the cause «scambio lungo» is shown).
- **What the home player experiences**: at Su misura/Esperto an average adult plays 12–15 strokes per point (median
  11–14, p90 25–27), about half of the points go over 12 strokes. From the 20th stroke a shot graded «Perfetto» can
  still fail, with the label «scambio lungo»: it is explained, but there is nothing the player can do differently.
  At Leggenda/tennista 59% of the points are lost by the player's own error and half of those errors (170 of 337)
  carry the cause «scambio lungo» (median pressure 0.66). The energy bar only slows the automatic movement by at most
  10%; the player has no way to spend or save it.
- **Evidence**: §2 "Own errors"; `g-drop.txt`, column "scambio lungo" (points closed by a failed shot of the
  player with that cause): Leggenda/tennista 31.7% of points, Leggenda/amatore 7%, Esperto/amatore 6.8%.
  The repository's own target is missed: `scripts/audit/palla-corta.mjs --obiettivi` (line 120: "a Leggenda «in rete
  per scambio lungo» al massimo in 1 punto su 10") prints, in the FAIR edition too (run by me, 34 s):
  `KO  leggenda/tennista: punti chiusi da un colpo fallito «scambio lungo» 27.2% (al massimo 10)`.
  So this is not a consumer-only problem: both editions miss a B18.2 target (the comment at
  `natpf_stroke_outcome.js:202-205` describes exactly this defect as fixed; the hot rally of B42 came later).
  Origin of the rule: B42, a request made after a stand match
  ("la serie di colpi porti a un risultato"), where a match lasted 74 s in the median.
- **Proposed fix** (home only, key `scambio: { pressioneSuPerfetto: false }`): from the 20th stroke a shot graded
  PERFECT never fails by pressure alone; the pressure turns it into a shorter, higher ball (attackable by the CPU,
  which the hot rally already makes more aggressive). The rally still ends, but by a visible ball. Optional: let a
  full energy bar buy one "safe" shot (gives the bar a use).
  That rule alone removes only the PERFECT cases (23 of 337 own errors at Leggenda/tennista). To bring Leggenda back
  under the 10% target the narrowing of the window in long rallies (`ASSIST.leggenda.spanPress: 3`) must also be
  softened from the 20th stroke when the hot rally is on (e.g. `spanPress` 3 → 2), re-measured with
  `palla-corta.mjs --obiettivi`. Doing the same in the fair edition would change fair behaviour: that is an owner
  decision, not part of this proposal.
- **Fair edition**: unchanged. Check: §4 and `scripts/audit/b42/scambi-lunghi.mjs` (fixed-draw fingerprints of the hot
  rally, `docs/b42/scambi-lunghi.md`).
- **Automatic test**: in generico, 0 failed shots with grade PERFECT and cause «scambio lungo» over 2,000 points;
  share of rallies over 40 strokes still 0 (`infiniti` in `audit:legend`).

### 11. Smaller points

- **Trophies** (LOW, VERIFIED + sim): `TROPHY_TIERS` were set so that bronze ≈ 10–12% of fair visitors (Perfect rate
  23–25%, one game). A home player who repeats matches at Media has ≈ 42% Perfect in the bench: Cecchino bronze
  (8 per game) becomes routine. Fix after the registry exists: recompute tiers on home data; nothing to do now.
- **Leggenda pulls the player to the net** (LOW, MEASURED): with `salitaRete: 0` the player never goes forward by
  choice, yet in `audit:rete` Leggenda/tennista has the player at the net in 54.4% of points (CPU drop shots, 2.2 per
  game) and wins 22.8% of them. Worth watching when retuning Leggenda (finding 5).
- **Match length default** (VERIFIED): `SCELTE_BASE.durata: '1'` (one game, the stand's format: 99% of fair matches
  were one game). With ≈ 6 points per game a home match is over in one or two minutes of play; «Gioca ancora» is direct
  (`finePartita.rivincitaDiretta`). Suggest default «Al meglio di 3» at home.
- **Hand and grip** (VERIFIED): the hand is chosen on the phone page ("Mancino? Tocca di nuovo",
  `site/js/tennis/lingua.js:124`) and stored on the PC (`natpf_hand.js:8`); the sign learned in the trial covers the
  grip. The hole is only the one in finding 2 (saved sign reused after a change of hand or person).

---

## 4. How the fair edition is proven identical (the "impronta")

- Main check, run by me on this branch: `cd natpf-tennis && node --import ./test/register.mjs
  --test test/natpf-b86-cpu-servizio.test.mjs` → 6 tests, 6 pass, 0 fail (3.8 s).
  The test starts `scripts/audit/b86-cpu-servizio.mjs --impronta` in a child process: a fixed simulated match whose CPU
  shots and serves are rounded to 1e-6 and hashed. It requires (`test/natpf-b86-cpu-servizio.test.mjs:25,46-61`):
  fair hash = `afbcac23abc18ad4` (measured on the game before the editions diverged); `--edizione=generico` forced with
  `--gioco=cpuImpatto=1.32,lancioVy=6.32,carica=0,lancioSopra=0,salitaRete=1` = the same hash (so those package values
  are the ONLY gameplay differences between the two editions); plain generico ≠ that hash.
  Rule for every fix above: a new edition key must have the fair's value as fallback, and must be added to that
  forced list so the equality keeps holding.
- By hand: `node --import ./test/register.mjs scripts/audit/b86-cpu-servizio.mjs --impronta` prints `{ "hash": … }`.
- LIMIT (VERIFIED): the headless engine has no UI, so `natpfUi.fiera.on` is false in that match. The impronta does not
  exercise the fair-mode branches touched by findings 1 and 2. Those are pinned by their own tests, to be run as single
  files: `test/natpf-b56-anticipo.test.mjs` (anticipation), `test/natpf-b36-interruttore.test.mjs` (10,000 random
  shots identical with «Classica»), `test/natpf-b32-movimento.test.mjs`, `test/natpf-b77-pallonetto.test.mjs`
  (classifyStroke 123,480 shapes `001a0d465ddbefc6`, strokeIntent 7,560 intents `fc6d5dbe786c3418`), and for the phone
  page, from the repository root, `node --test tools/test/phone-stats.test.mjs tools/test/b74-assi.test.mjs
  tools/test/sensori-nativi.test.mjs` (real gestures of 28/10: `933e330650269e1e`). I ran only the first file
  (b86); the others are cited from the code, not run in this audit.
- Suggested addition: a second impronta with `e.natpfUi = { fiera: { on: true } }` set after the match start (as my
  `anticipo.mjs` does in condition C) and a phone-driven player, so that the fair-mode timing path has a hash too.

## 5. Verified / suspected at a glance

| Finding | Code fact | Size of the effect |
|---|---|---|
| 1 timing corrections off | VERIFIED | MEASURED in sim under the assumption "home = fair bias"; real bias unknown |
| 2 sign protections off + remembered | VERIFIED | SUSPECTED (30% is a fair number) |
| 3 no registry | VERIFIED | – |
| 4 one device family | VERIFIED in docs | SUSPECTED, no phone tested |
| 5 level ladder | VERIFIED | MEASURED in sim |
| 6 «Lenta» contact time | VERIFIED (forced value) | MEASURED in sim |
| 7 Aura shot | VERIFIED | MEASURED in sim; real strength distribution unknown |
| 8 serve | VERIFIED | MEASURED in sim |
| 9 direction default | VERIFIED | SUSPECTED |
| 10 long rallies | VERIFIED | MEASURED in sim |

## 6. Files of this audit (all in `../docs/audit-lancio/strumenti/dati/`)

- `partite.mjs` → `partite-generico.json/.log`, `partite-fiera.json/.log`: edition × level × profile, 200 points × 3
  seeds (rally length, reasons, grades, km/h, reaction times).
- `anticipo.mjs` → `anticipo-generico.json/.log`: the early-bias experiment of finding 1 (conditions A–D).
- `errori.mjs` → `errori-generico.json/.log`: own errors by grade and cause, Aura shots.
- `contatto.mjs`: contact point and time after the bounce, with `--gioco=k:v` forcing (finding 6).
- Official audits in the consumer edition: `g-serve-naturale.txt`, `g-serve-telefono.txt`, `g-rhythm.txt`,
  `g-variety.txt`, `g-variety-tennista-pro.txt`, `g-variety-bambino.txt`, `g-cpu.txt`, `g-drop.txt`, `g-rete.txt`,
  `g-legend-table.txt`; `t-b86.txt` = output of the impronta test.
- Reproduce any of them: `cd natpf-tennis && NATPF_EDIZIONE=generico node --import
  ./test/register.mjs <script> [options]`.
