# B6979 (2)-(4): Paper, Smaller Fix, and Pre-Run Forecasts (`scratch/faces-b6979-cuttail-entry`)

- Scratch branch: `scratch/faces-b6979-cuttail-entry` (base: `scratch/faces-b6964-tail-beforeslong` at `6a1ca7115228fa09a99c1cd3808bf6eaf05b96e4`, held untouched; earlier branches `1006bcd21`, `a39da813b`, `f76c05af`, `f7e170aad` untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: paper & forecasts pushed before any code edit — not offered, not laid, nothing called MET. No head file touched; `tests/faces.eye-disc-drawn.test.ts` (`film` half) stays **NOT READ**; `tests/faces.downward-head-cap.test.ts` stays **NOT READ** until Start 5 below.

## 1. B6979 (2): Sum on Paper & Smaller Change in `src/faces/face.ts` Alone (STATED)

- **Why matching `laughEnvelope(..., 96)` at `cutAt` is blocked without a world-state change**:
  - `wm.cutOf` and `wm.beforesLong` (`src/core/world.ts:310, 365`) store `{ action, variant, since, line, lineSince }` and do **not** store the cut laugh's original `actionUntil`. After `tick = cutAt`, `laughCapAt` (`src/faces/face.ts:68-95`) has no `winUntil` to evaluate `smooth01((winUntil - cutAt) / 96)`.
- **Smaller change in `src/faces/face.ts` alone (3 lines, zero changes to `world.ts`/`system.ts`)**:
  1. `src/faces/face.ts:65` (active-laugh branch): replace `laughEnvelope(tick, winSince, winUntil, LAUGH_PITCH_CAP_EASE_TICKS, LAUGH_PITCH_CAP_EASE_OUT_TICKS)` with `smooth01((tick - winSince) / Math.max(1, LAUGH_PITCH_CAP_EASE_TICKS))` when `tick > winSince && tick < winUntil` (else `0`). During an active laugh (`winSince < tick < winUntil`), the cap eases in over `16` ticks and holds `1.0` (`-2.0 deg` peak) instead of pre-decaying inside Sal's `28–60`-tick laughs.
  2. `src/faces/face.ts:74-77` (tail branch): scan `wm.beforesLong` from `i = 0` (instead of `i = 1`), setting `cutAt = i === 0 ? wm.actionSince : wm.beforesLong[i - 1]!.since`, so any ended laugh (cut or uncut) enters its `96`-tick ease-out tail continuously at `rampIn(cutAt) * smooth01(1 - 0 / 96) = rampIn(cutAt)` — matching the active branch's value on `cutAt` with **zero jump**.
- **Forecast on the 12 nights (`42` cutTail and `41` uncutEnd steps on `6a1ca711`, STATED)**:
  - `maxCutTailDeg`: drops from `6.5787 deg` to **`5.5555 deg`** (eliminates the `-6.5787 deg` cut-tick snap at `night.first:7 t = 55948` and `night.later:1987 t = 93416`; remaining `5.5555 deg` is Sal's own look turn `+72` ticks after cut).
  - `cutTailGt2` (`42` on `6a1ca711`): drops by at least `2` (`<= 40`; remaining steps are Sal's own look-turn steps inside `+100` ticks after a cut).
  - `uncutEndGt2` (`41` on `6a1ca711`): forecast `<= 41` (all `30/30` Sal laughs are `28–60` ticks `< 100`, so `inUncutEnd` still includes each laugh's `16`-tick ramp-in from look-down to `-2 deg`, while active-phase `96`-tick pre-decay steps disappear).
  - `nonLaughGt2`: stays near `27,256` (`-35` vs base `27,291`, `-42` vs `1006bcd21` `27,298`).
  - `allGt2`: forecast `<= 27,335` (`-90` or more vs base `27,425`).

## 2. Pre-Run Forecasts for B6979 (3) & (4) (Pushed Before Code, ONE Start Each, STATED)

1. **Start 1 — 5 unit test files** (`tests/faces.lid-rule.test.ts`, `tests/faces.shapes-left-out.test.ts`, `tests/faces.seat-cap-step.test.ts`, `tests/faces.sal-laugh-nights.test.ts`, `tests/faces.sal-laugh-pitch-ease.test.ts`): forecast `28 s`, bound `50 s`.
2. **Start 2 — `p1` tally** (`pipeline/faces/b6915_twelve_night_tally.ts b6979_p1 /tmp/b6979_p1.json 0 4`): forecast `70 s`, bound `105 s`.
3. **Start 3 — `p2` tally** (`pipeline/faces/b6915_twelve_night_tally.ts b6979_p2 /tmp/b6979_p2.json 4 4`): forecast `85 s`, bound `120 s`.
4. **Start 4 — `p3` tally** (`pipeline/faces/b6915_twelve_night_tally.ts b6979_p3 /tmp/b6979_p3.json 8 4`): forecast `88 s`, bound `125 s`.
5. **Start 5 (B6979 (4)) — `tests/faces.downward-head-cap.test.ts` alone** (currently **NOT READ**): forecast `35 s`, bound `75 s`.
- Disk gate before every start: `/` free `>= 1,640 MB`, stop at `1,600 MB`.
