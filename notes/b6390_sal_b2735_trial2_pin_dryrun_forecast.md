# B6390 (1) — Next Read and Forecast (Not Run): Pre-Placement Pin Dry-Run on B2735 (3) Trial 2

- **Target pair (scratch, not placed / not offered)**: `scratch/sal-b2735-laugh-iris` at `9187458c5`
  - `public/assets/men/sal-head.film.glb`: `4a3ed52ea5fa2a70077016df05e1cc09cc4dc6f2be38b6edcef636679f0281ce`
  - `public/assets/men/sal-head.rough.glb`: `0ea0df3a38d470f09b6de57077bcd0bf3d621c2f504951d88017ac4ea1bd7b9c`
- **Scope**: Read-only dry-run (no `src/` line changed, no file committed to `main`, outputs to `/dev/shm` only) verifying the exact numeric outputs of the pinned-head tools and rows cataloged in `notes/b6378_sal_b2735_trial2_pins_and_rows.md` (`9694d00db`), held until `/root` rules.

## Planned Read Steps (Not Yet Run)

1. **`pipeline/mouth/laugh_strip.py`** against `9187458c5` (`film` and `rough`), writing to `/dev/shm/brandon_sal/b6390/sal.laughstrip.dryrun.json` only.
2. **`tests/scene.sal.collar-cap.test.ts` / `capReader("rough")`** read-only ray count at ticks `0`, `58`, `124` on `9187458c5` (without modifying `sal-body.rough.glb` or `rough.cap.json`).
3. **`tests/scene.sal.places.test.ts`** (`placesOnDisk()`) against `9187458c5` film head.
4. **`tests/faces.sal-laugh-iris.test.ts`** against `9187458c5` (expected to fail its `it.fails` wrapper by passing all 8/8 rows).

## Forecast (Written Before Any Run)

- **B4038 laugh strip (`laugh_strip.py`)**: `widthShare`, `greatestShare`, `medianShare`, `stripColumns`, and `upperColumns` on both `film` and `rough`, both `level` and `seat`, match `pipeline/mouth/built/sal.laughstrip.json` on `0743e0b4` to `0.000` (Trial 2 moves `0` mouth, lip, or teeth vertices), with only `tiers.film.sha256` and `tiers.rough.sha256` changing to `4a3ed52e...` and `0ea0df3a...`.
- **Rough collar cap (`capReader("rough")`)**: `0` rays land first on a level face of the shirt's top at ticks `0`, `58`, and `124` at the existing `36 mm` depth (Trial 2 moves `0` rest, neck, or jaw vertices, and `sal_laughUpperLip` weight is `0` at those ticks), so `depthMm` stays `36` and `sal-body.rough.glb` needs `0` vertex changes; only `rough.cap.json` `head.sha256` and `head.blob` update.
- **Pinned rest places (`tests/scene.sal.places.test.ts`)**: `0.000 mm` max difference on all points (`eyes`, `mouth`, `head.centre`, `head.radiusM`, `grip`, `cigarTip`, `mount`, `reach`); test passes GREEN while logging `"NOT the two files it was made from"`.
- **B2735 (3) laugh iris (`tests/faces.sal-laugh-iris.test.ts`)**: `0` out-of-band entries (`film F1.03 6.82/6.82 px`, `D2.10 5.12/6.26 px`; `rough F1.03 6.63/6.63 px`, `D2.10 5.53/6.08 px`), causing `it.fails` to report an unexpected pass (RED until `/root/faces_owner_nine` flips `it.fails` to `it`).
