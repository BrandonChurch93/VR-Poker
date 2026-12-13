# B7472 (4)(c) / B7478 (3) Pre-Start Forecast — Proposed Reader Readout (`A` & `C`) & `0.028 IOD` Tier-Split Cause

- Status: **FORECAST PUSHED BEFORE START** (`STATED`).
- Base tree: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`src/` and all tests of record untouched; `tests/faces.sheet-reader.ts` untouched).
- Own branch `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Proposed reader map: `pipeline/faces/b7433_proposed_reader_change_map.md` (`20772dff453ab420dbe65cad56eb5ae50d16a8f4`, PROPOSED, NOT RULED).
- Standalone script (outside `tests/` and `src/`): `tools/b7472_reader_split_diag.ts`.
- Command: `timeout 5 ./node_modules/.bin/tsx tools/b7472_reader_split_diag.ts`.

## Per-Number Forecast Table (`STATED`, lines `14–27`)

- Present reader (`tests/faces.sheet-reader.ts:520-525, 536-538`):
  - `A film dMouthOpenIod`: `0.2008`
  - `A rough dMouthOpenIod`: `0.1725`
  - `A split_present (film - rough)`: `+0.0283`
  - `C film dMouthOpenIod`: `0.2235`
  - `C rough dMouthOpenIod`: `0.1951`
  - `C split_present (film - rough)`: `+0.0284`
- Proposed `x = 0` triangle-interpolated outer-vermilion reader (10 uniform samples on `[uRestY + 5 mm, uRestY + 14 mm]` and `[lRestY - 16 mm, lRestY - 5 mm]`):
  - `A film dMouthOpenIod_proposed`: `0.200` (band `0.195–0.205`)
  - `A rough dMouthOpenIod_proposed`: `0.197` (band `0.193–0.203`)
  - `C film dMouthOpenIod_proposed`: `0.222` (band `0.218–0.226`)
  - `C rough dMouthOpenIod_proposed`: `0.219` (band `0.214–0.224`)
- Split decomposition (`split_present = reader_rows_part + glb_shape_part`):
  - `A`: `reader_rows_part` forecast `+0.025` (band `+0.020..+0.028`), `glb_shape_part` (`split_proposed`) forecast `+0.003` (band `0.000..+0.008`).
  - `C`: `reader_rows_part` forecast `+0.025` (band `+0.020..+0.028`), `glb_shape_part` (`split_proposed`) forecast `+0.003` (band `0.000..+0.008`).
  - Falsification branch: if `glb_shape_part >= 0.015 IOD`, then the split comes primarily from the two GLB head files' morph shapes rather than the reader's discrete vertex rows.

## Time Forecast & Bound (`STATED`)

- Wall time: **`1.5` to `4.0 s`** (2 GLBs loaded once in one `tsx` process).
- Bound (25% over high of `4.0 s`): **`5.0 s`** (`<= 60 s`).
