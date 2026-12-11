# B6368 (4) — Standing NOT MET Line: Sal Laugh Peak Iris Visibility (B2735 (3))

## 1. Line Chosen (and why it is the one)
- Test file & row: `tests/faces.sal-laugh-iris.test.ts:61` (`it.fails`, ruling **B2735 (3)**).
- Ownership: owed by `faces_owner_nine` (every other standing `it.fails` in `tests/faces.*` on `0743e0b4` is owed by Vince's head builder — `faces.eye-disc-drawn` B2575(3)/B3107, `faces.head.vince`, `faces.laugh-shapes`, `faces.laugh-squeeze` — or by Sal's head/mouth builder — `faces.sal-laugh-eye-arch` B3059(1) upper teeth height).
- Camera / still basis: seat eye to Sal (`320x240`, `13.3 deg` fov, `CLOSE_SHEET_IOD_PX = 94`).

## 2. Standing Bars (unchanged)
- `MIN_IRIS_PX = 5.0`, `MAX_IRIS_PX = 7.0` (`[5.0, 7.0] px` visible iris height at `IOD = 94 px`).
- Checked across all 8 cells: `{film, rough} x {F1.03 sound laugh, D2.10 performance laugh} x {L, R}`.

## 3. On-Paper Forecast on Tip `0743e0b4` (written BEFORE any tool run)
- `F1.03` (sound laugh, `cheekSquint 0.6`, `eyeSquint 0`): forecast **too open** at `7.5 .. 11.0 px` on L and R, both `film` and `rough` (above `MAX_IRIS_PX = 7.0` by `+0.5 .. +4.0 px`).
- `D2.10` (performance laugh, `cheekSquint 1.0`, `eyeSquint 0.39`): forecast **squeezed too tight / shut** at `0.0 .. 4.5 px` on L and R, both `film` and `rough` (below `MIN_IRIS_PX = 5.0` by `-0.5 .. -5.0 px`).
- Forecast summary: **6 to 8 of 8** cells fail `[5.0, 7.0] px`, so `tests/faces.sal-laugh-iris.test.ts` stays failing (the `it.fails` test passes).

## 4. First Read-Only Step (in `/dev/shm`, 0 bytes to `/`)
- Run `npx vitest run tests/faces.sal-laugh-iris.test.ts` inside `/dev/shm/b6327_repo` to record the exact current `MEASURED B2735 (3)` `heightMm`, `px @320x240`, `iod`, and `irisCovPct` for all 8 cells on tip `0743e0b4`, without modifying any source file or bar.
