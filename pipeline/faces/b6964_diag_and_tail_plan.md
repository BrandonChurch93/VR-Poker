# B6964 (1) & (2): `6.5787` Cause (`after_p1` & `after_p3`) and Smallest Tail-Continuation Change

- Branch: `scratch/faces-b6946-diag` (base: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`; forecasts pushed first at `a71bd7ef640bd2b7299aa79aa6dc11e35ec0a39d`).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- File sha256s (MEASURED, printed before numbers):
  - `pipeline/faces/b6964_p1_p3_forecast.md`: `7b7f3e39b732c839311958be0a8a2f5a5606353f785ede48f6066a176fde44a6`
  - `pipeline/faces/b6946_diag_cuttail.ts`: `3f2e79991279122f88bc14430aa56c68d77b82925c474586e9879f852816ae96`
- Status: diagnostic read and paper only — not offered, not laid, nothing called MET. `tests/faces.eye-disc-drawn.test.ts` (`film` half) stays NOT READ.

## 1. B6964 (1): `after_p1` & `after_p3` Results and Cause of `6.5787` (MEASURED)

- **`after_p1`** (`night.first:2, 3, 5, 7`; forecast `75 s`, bound `110 s`, elapsed `65.39 s`, `maxInlineErrDeg = 0`):
  - `6.5787` located at `night.first:7`, `tick = 55948` (`action = idle`, `actionSince = 55948`, `actionUntil = 55964`, `cut = true`, `cutOf = laugh`, `laughSoundActive = false`, `lineId = D2.106`, `dBefore = 0`, `dAfter = 6.5787`, `pBefore = -2`, `pAfter = -2`).
  - `nonLaughGt2` deltas (`+3`): `night.first:3 t = 44672` (`+5.5363`, `idle`), `night.first:5 t = 81396` (`+10.8856`, `deal the draw`, `cutOf = square the deck`), `night.first:7 t = 35280` (`+5.5363`, `lean back`).
- **`after_p3`** (`night.later:5, 7, 9, 1987`; forecast `90 s`, bound `125 s`, elapsed `84.39 s`, `maxInlineErrDeg = 0`):
  - `6.5787` located at `night.later:1987`, `tick = 93416` (`action = idle`, `actionSince = 93416`, `actionUntil = 93432`, `cut = true`, `cutOf = laugh`, `laughSoundActive = false`, `lineId = D2.106`, `dBefore = 0`, `dAfter = 6.5787`, `pBefore = -2`, `pAfter = -2`).
  - `nonLaughGt2` deltas (`+2`): `night.later:7 t = 32108` (`+5.5363`, `idle`), `night.later:9 t = 17680` (`+5.5363`, `idle`).
- **Cause of `6.5787` by file and line (MEASURED)**:
  - **NOT** the clearing of `wm.cut`/`wm.cutOf` (both `55948` and `93416` occur at `tick === wm.actionSince` with `cut = true` and `cutOf = laugh`).
  - Caused by **`src/faces/face.ts:63-80`** (`laughCapAt` on `scratch/faces-b6915-laugh-cap-96` `1006bcd21`): on the step before the cut (`t - 4`), the active-laugh branch (`face.ts:65`) evaluates `laughEnvelope(t - 4, winSince, winUntil, 16, 96)`, which has already decayed `ease < 1` because `winUntil - (t - 4) < 96`, letting head pitch ease down to `+4.5787 deg`. On the cut tick (`t = wm.actionSince`), the cut-tail branch (`face.ts:77-79`) computes `ease = rampIn * smooth01(1 - 0 / 96) = 1.0`, snapping the cap back up to `-2.0 deg` (`-6.5787 deg` in one 4-tick step).
- **Cause of all `+7` `nonLaughGt2` deltas by file and line (MEASURED)**:
  - All `7` (`3` in `p1`, `2` in `p2`, `2` in `p3`) are caused by **`src/scenes/sal/puppet/system.ts:444-445`** overwriting `s.cut` and `s.cutOf` when a new action starts `12–52` ticks into the `96`-tick cut-laugh tail, which makes `src/faces/face.ts:68-73` drop the tail immediately on that step.

## 2. B6964 (2): Smallest Change for Independent Tail Count + Forecast (STATED, Pushed Before Build)

- **Target branch for B6964 (3) scratch trial**: new branch `scratch/faces-b6964-tail-beforeslong` off `scratch/faces-b6915-laugh-cap-96` (`1006bcd21ed45c62c13c8b158c2cc107f85b43d5`), leaving `1006bcd21` untouched.
- **Smallest change by file and line** (zero changes to `src/core/world.ts` or `src/scenes/sal/puppet/system.ts`, so slice keys and determinism are untouched):
  1. `src/faces/types.ts` (`FaceWorld["men"][string]`): add optional `readonly beforesLong?: readonly { readonly action: string; readonly since: number }[];` (`1` line; field already populated on `world.men[man]` by `src/core/world.ts:365` for `43` puppet steps = `172` ticks `> 96` ticks).
  2. `src/faces/face.ts:68-82` (`laughCapAt`): when `!laughActive`, resolve the cut-laugh tail source either from `wm.cut && wm.cutOf?.action === "laugh"` (`cutAt = wm.actionSince`, `laughSince = wm.cutOf.since`) OR by scanning `wm.beforesLong` newest-first for the newest entry with `action === "laugh"`, taking its end tick `cutAt = i === 0 ? wm.actionSince : wm.beforesLong[i - 1]!.since` and `laughSince = entry.since`. Whenever `tick >= cutAt && tick < cutAt + LAUGH_PITCH_CAP_EASE_OUT_TICKS`, apply the same `rampIn * smooth01(1 - (tick - cutAt) / eOut)` tail ease.
- **Forecast on the same 12 nights (`pipeline/faces/tally_b6915.ts`, 3 four-night starts, ONE start each) + 4 unit test files (STATED)**:
  - `nonLaughGt2` drops from `27,298` (`+7` vs `before` `27,291`) to `<= 27,291` (`0` or negative delta vs `before` — all `7` mid-tail snap steps eliminated).
  - `allGt2` drops from `27,381` (`-44` vs `before`) to `~27,374` (`~ -51` vs `before`).
  - `maxCutTailDeg` remains `6.5787` at `first:7 t = 55948` and `later:1987 t = 93416` because this change addresses only the mid-tail clearing of `wm.cut`/`wm.cutOf` and does not alter the active-laugh-to-cut-tick jump at `src/faces/face.ts:65` vs `77-79`.
  - Start 1 (`p1`: `startIdx = 0`, `count = 4`): forecast `70 s`, bound `105 s`.
  - Start 2 (`p2`: `startIdx = 4`, `count = 4`): forecast `85 s`, bound `120 s`.
  - Start 3 (`p3`: `startIdx = 8`, `count = 4`): forecast `88 s`, bound `125 s`.
  - Start 4 (4 unit test files: `tests/faces.laugh-pitch-cap.test.ts`, `tests/faces.laugh-beat-squint.test.ts`, `tests/faces.lid-rule.test.ts`, `tests/faces.shapes-left-out.test.ts`): forecast `8 s`, bound `30 s`.
  - Disk gate before every start: `/` free `>= 1,640 MB`, stop at `1,600 MB`.
