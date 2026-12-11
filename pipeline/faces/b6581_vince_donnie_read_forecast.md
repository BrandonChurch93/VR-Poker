# B6581 Forecast: Vince (F2) & Donnie (F3) Read — Exact Judge vs Copy Reader (±2 px band)

- **Scope**: 16 lines — Vince (`rest`, `c621`) and Donnie (`rest`, `f133`) × `film`, `rough` × `R (VL)`, `L (VR)`.
- **Stills source**: existing single-process capture `/dev/shm/b6565_exact_judge_draw/` (`render_b6565_exact_judge.mjs`, `errors=0`, all 52 weights + exact `headWorld`/`eyeLWorld`/`eyeRWorld`/`camWorld`), drawn at copy size (`vince` `432x324`, `donnie` `476x357`, `FOV=13.3 deg`). Estimated runtime for this read + 8x eye crop: **< 5 seconds** (no new Playwright draw needed).
- **Rules (B6581 (3)-(5))**:
  - Build opening = exact judge (`ray`), never the reader; reader `v2.2` printed beside it only.
  - Copy opening = studio reader `v2.2` with a `±2 px` band stated on every line that uses it (band measured on build stills, carried to sheets with Control Two as its one check there).
  - Classification: `APART` (`|judge - copy| > 2 px`), `NOT TOLD APART` (`|judge - copy| <= 2 px`), `OPEN` (all 4 Vince rest lines). Never write "equal".
  - Each `APART` line prints the copy's px rows at `y_top` and `y_bot`.
  - Vince's rest face (`F2_rest` VL `x=515` & VR `x=682`): both eyes cut from a copy of `F2` at `8x` nearest-neighbor with px rows (`y`) numbered at the side (`pipeline/faces/b6581_vince_f2_rest_eyes_8x.png`); that cut goes to no reader.
  - B6536 (3): exact judge at weights 0 printed beside rest frames as drawn.
- **Forecast (before running)**:
  - Vince `rest` (4 lines): `OPEN` (by ruling B6581 (3)-(4)).
  - Vince `c621` (4 lines): build judge `7 px` VL / `7 px` VR vs `F2_laugh` copy `6 ± 2 px` VL / `9 ± 2 px` VR -> forecast `4/4 NOT TOLD APART` (`|7-6|=1`, `|7-9|=2`).
  - Donnie `rest` (4 lines): build judge `22..23 px` VL / `21..22 px` VR vs `F3_rest` copy `15 ± 2 px` VL / `17 ± 2 px` VR -> forecast `4/4 APART` (`+6..+8 px` VL, `+4..+5 px` VR).
  - Donnie `f133` (4 lines): build judge `13 px` VL / `12..13 px` VR vs `F3_laugh` copy `5 ± 2 px` VL / `11 ± 2 px` VR -> forecast `VL APART` (`+8 px`, both tiers) and `VR NOT TOLD APART` (`+1..+2 px`, both tiers).
