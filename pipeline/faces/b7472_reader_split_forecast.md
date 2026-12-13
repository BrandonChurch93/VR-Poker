# B7472 (4)(c) Pre-Start Forecast — Proposed Reader Readout (`A` & `C`) & `0.028 IOD` Tier-Split Cause

- Status: **FORECAST ONLY — ZERO STARTS RUN**, awaiting lead's ruling (`STATED`).
- Base tree: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`src/` and all tests of record untouched; `tests/faces.sheet-reader.ts` untouched).
- Own branch `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Proposed reader map: `pipeline/faces/b7433_proposed_reader_change_map.md` (`20772dff453ab420dbe65cad56eb5ae50d16a8f4`, PROPOSED, NOT RULED).

## Planned ONE Start (if granted)

- ONE process, standalone `tsx` script outside `tests/` and `src/` (`tools/b7472_reader_split_diag.ts`), no page, no browser, zero edits to `tests/` or `src/`.
- Command: `timeout 5 ./node_modules/.bin/tsx tools/b7472_reader_split_diag.ts`.
- Inputs: `public/assets/men/vince-head.film.glb` (sha256 `29570caa...`) and `public/assets/men/vince-head.rough.glb` (sha256 `cf2fda54...`), evaluated at kind `A` (`BASE` on `0743e0b4`: `jawOpen 0.36, ld 0.20, uu 0.14`) and kind `C` (`jawOpen 0.32, ld 0.40, uu 0.28`).
- What it prints:
  1. Current `tests/faces.sheet-reader.ts` `uOuter`/`lOuter` vertex counts, rest `y` centroids (`uOutRest`, `lOutRest`), rest seam (`uRestY`, `lRestY`), peak `uOutPeak`/`lOutPeak`, and `dMouthOpenIod` for `A` and `C` on both `film` and `rough`.
  2. Proposed triangle-interpolated `x = 0` middle-column outer-vermilion surface profile (`uOutRest`, `lOutRest`, `uOutPeak`, `lOutPeak`, `dMouthOpenIod`) for `A` and `C` on both `film` and `rough`, plus the exact `film - rough` split under both readers.
  3. Direct decomposition of the `0.0283 IOD` (`A`) / `0.0284 IOD` (`C`) tier split into: (i) reader vertex-subset sampling difference vs (ii) underlying GLB morph-target displacement difference at matched `(x = 0, y)` outer-lip coordinates.

## Forecast (`STATED`)

- Wall time: **`1.5` to `4.0 s`** (2 GLBs loaded once in one `tsx` process).
- Bound (25% over high of `4.0 s`): **`5.0 s`** (`<= 60 s`).
- Outcome branches:
  - If the `0.028 IOD` split comes from the reader's discrete `uOuter`/`lOuter` rows: the proposed `x = 0` surface-profile reader drops the `film - rough` split to `<= 0.008 IOD` (`A`: `~0.195–0.205` film / `~0.193–0.203` rough; `C`: `~0.218–0.226` film / `~0.214–0.224` rough).
  - If the `0.028 IOD` split comes from the two head files' shapes: the proposed `x = 0` surface-profile reader still shows a `>= 0.015 IOD` `film - rough` split on both `A` and `C`, with `vince-head.rough.glb` displacing less than `vince-head.film.glb` at matched `x = 0` outer-lip coordinates.
