# B7461 (3) Pre-Start Forecast — Kind `A` vs Kind `C` Against `tests/faces.laugh-shapes.test.ts` (Lines `81–144`)

- Base tree: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`src/` and all tests of record untouched; no `it.fails` moved; no weight under `src/` changed).
- Own branch `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Scratch script (outside `tests/` and `src/`): `tools/b7461_vince_a_vs_c_bars.ts`.
- Command (ONE process, unit alone, no page, no browser): `timeout 5 ./node_modules/.bin/tsx tools/b7461_vince_a_vs_c_bars.ts`.
- Kinds compared side by side on both `film` and `rough`:
  - `A`: `peakLaughShapes("Vince")` from `0743e0b4` untouched (`jawOpen: 0.36`, `mouthLowerDownLeft/Right: 0.20`, `mouthUpperUpLeft/Right: 0.14`).
  - `C`: `A` with only `jawOpen: 0.32`, `mouthLowerDownLeft/Right: 0.40`, `mouthUpperUpLeft/Right: 0.28` applied inside `tools/b7461_vince_a_vs_c_bars.ts`.

## Per-Bar Forecast for Kind `C` (`STATED`)

Case 1 (`tests/faces.laugh-shapes.test.ts:81-110`):
- Eye lid ratio `[0.382, 0.582]` (lines `90-91`): **same as `A`** (`C` changes mouth weights alone); forecast `film L` ~`0.40` (PASS), `film R` ~`0.37` (FAIL `< 0.382`), `rough L/R` ~`0.37–0.41` (at least one FAIL `< 0.382`).
- Eye `lowerRiseFrac >= 0.39` (line `92`): **same as `A`**, forecast PASS (`>= 0.50`) on both tiers/eyes.
- Eye `upperDropFrac <= 0.20` (line `93`): **same as `A`**, forecast PASS (`<= 0.15`) on both tiers/eyes.
- Eye `openOverWidth >= 0.1472 (L) / 0.1496 (R)` (lines `95-96`): **same as `A`**, forecast FAIL on at least `film L` (`~0.12–0.13 < 0.1472`).
- Mouth `dMouthOpenIod >= 0.213` (line `98`): forecast `film` **PASS** (`~0.223`), `rough` **FAIL** (`0.1951 < 0.213`).
- Mouth `mouthGapIod >= 0.225` (line `99`): forecast `film` **PASS** (`~0.256`), `rough` **PASS** (`~0.256`).
- Weights (`cheekSquintL/R >= 0.45`, `browDownL/R == 0`, `browOuterUpL/R == 0`, `browInnerUp ~ 0.90`, lines `101-109`): **same as `A`**, all **PASS**.

Case 2 (`tests/faces.laugh-shapes.test.ts:114-144`):
- `chinDropIod` `[0.0806, 0.1091]` (lines `141-142`): forecast `film` **PASS** (`~0.1079`), `rough` **PASS** (`~0.1059`).
- `teethGapIod` `[0.121, 0.181]` (lines `143-144`): forecast `film` **PASS** (`~0.141`), `rough` **PASS** (`~0.153`).

## Time Forecast & Bound
- Forecast: `1.5` to `4.0 s` wall.
- Bound (25% over high of `4.0 s`): **`5.0 s`** (`<= 60 s`).
