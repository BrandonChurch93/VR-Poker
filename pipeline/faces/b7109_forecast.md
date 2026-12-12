# B7109 Forecast & Peak-Difference Clip-Pair Moment (Pushed Before Start)

- Branch: `scratch/faces-b6987-stills` (over `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; five held/closed branches untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: pushed before the `src/faces/face.ts` commit and ONE granted tally start (B7109 (2)) — not offered, not laid, nothing called MET; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.

## 1. B7109 (2) Wording of the `src/faces/face.ts`-Only Change

In `src/faces/face.ts` (`laughCapAt`, lines 50–53), when `wm?.action === "laugh"` and `wm.before?.action === "laugh"` with numeric `wm.before.since < winSince`, extend `winSince = wm.before.since`. Because `src/core/CONTRACT.md:184` writes `wm.before` at every start and `wm.actionSince` is the exact tick the prior action ended, a back-to-back laugh whose window begins on the tick the previous laugh ended keeps `tick > winSince` and holds `ease = 1.0` across the boundary instead of resetting `ease = 0` (`cap = +30 deg`) for one tick and re-ramping in over `16` ticks.

## 2. B7109 (2) Forecast (Pushed First)

- **Type check**: `npx tsc --noEmit` exits `0` before the tally start.
- **Tally start**: `1` Node start (`./node_modules/.bin/tsx pipeline/faces/b7099_manifest_step_tally.ts`), `~236.5 s` (bound `320 s`), `0 MB` scratch disk (`/` stays `~2,400 MB` free, above `1,640 MB` start floor and `2,100 MB` paper floor), `maxVerifyErrDeg = 0`.
- **Expected counts (`STATED`, compared to `ca8375b75` in `pipeline/faces/b7099_print.md`)**:
  - Back-to-back boundary resets at `off = -96t`: **`23 -> 0`** (`-23`).
  - Matching re-ramp-in steps `16` ticks later at `off = -80t`: **`23 -> 0`** (`-23`, all `23` were `laugh-cap's ramp alone` in `/tmp/b7099_manifest_step_tally.json`).
  - `uncutEndGt2`: `158 -> 112` (`-46`, or slightly lower if any `both` step on a back-to-back laugh also clears; `laugh-cap's ramp alone` inside `uncutEndGt2` `48 -> 2`), with trailing end (`off >= -16t`) unchanged at **`0`**.
  - `cutTailGt2`: unchanged at **`14`** (`13` `look-target turn alone`, `0` `laugh-cap's ramp alone`, `1` `both`).
  - `laughEndOrCutGt2`: `172 -> 126` (`-46` vs `ca8375b75`, `-75` vs base `201`).
  - `cutTailBeforesLongGt2`: unchanged at **`126`** (`-24` vs base `150`).
  - `allGt2`: `27,496 -> 27,450` (`-46` vs `ca8375b75`, `-99` vs base `27,549`).

## 3. B7109 (3) Peak-Difference Cut-Laugh Tail Moment for a Clip Pair After (2) (2 Lines, Paper Only, Not Granted)

1. **`night.later:9`, cut laugh `92364..92380` (`dur 16`, cut at `t = 92380`)**: peak pitch difference in the cut tail is at **`t = 92408` (`cut+28t`)**, where Node reads `base +17.74 deg` vs `trial +4.58 deg` (**`13.16 deg`** difference; `b7038_print.md:20`).
2. In `b7099_print.md`, the same cut laugh also carries `base`'s largest cut-tail `laugh-cap's ramp alone` step (`+5.0000 deg` at `t = 92384`, `cut+4t`, `-2 -> +3 deg`, followed by `+4.8992 deg` at `t = 92388`, `cut+8t`, `+3 -> +7.8992 deg`), both reduced below `2 deg` on the trial (`ca8375b75`).
