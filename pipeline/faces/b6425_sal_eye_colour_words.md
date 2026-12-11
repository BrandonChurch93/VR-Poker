# B6425 (4) — Drawn Colour-Rule Eye Opening on Tip `0743e0b4` (`320x240`, `13.3 deg`)

## 1. Setup (read-only on tip `0743e0b4`, 0 `src` lines changed)
- Camera: `320 x 240`, `13.3 deg` fov, seat eye `(0, 1.25, 0.898)` aimed at `[mid[0], mid[1] - 0.04, mid[2]]` (midpoint of `eyeball_L` and `eyeball_R`, matching `tests/faces.sal-laugh-eye-arch.test.ts`).
- Stills: both tiers (`film` and `rough`), at **rest** (frame `0`, `night.first`, `seed = 1988`, `line = "F1.03"`) and at **F1.03 laugh peak** (frame `124`).
- Colour rule (same as B6415 (2)(b) on F1): find each pupil center `(cx, cy)` in each eye window, compute panel `IOD = hypot(cx_L - cx_R, cy_L - cy_R)`, measure vertical contiguous non-skin run `(R - B) < 35` through `cy` along column `x = round(cx)`, and scale to `IOD = 94 px` (`h * 94 / IOD`).

## 2. Forecast (pushed BEFORE running the draw)
- Panel `IOD` at `320x240 @ 13.3 deg`: `88 .. 98 px` on both tiers (close to `CLOSE_SHEET_IOD_PX = 94`).
- Because rendered skin shadow under the upper lid and dark lower-lid crease can add or subtract `0.5 .. 2.0 px` relative to the orthographic z-buffer mesh depth read (`tests/faces.sheet-reader.ts`):
  - **Film rest** (depth reader `14.79 px`): forecast `12.5 .. 16.0 px` @ 94 IOD on L and R.
  - **Film F1.03 peak** (depth reader L `7.96` / R `9.10 px`): forecast `7.0 .. 10.5 px` @ 94 IOD on L and R; ratio `0.50 .. 0.70`.
  - **Rough rest** (depth reader `13.27 px`): forecast `11.5 .. 15.0 px` @ 94 IOD on L and R.
  - **Rough F1.03 peak** (depth reader L `7.74` / R `7.19 px`): forecast `6.5 .. 9.5 px` @ 94 IOD on L and R; ratio `0.48 .. 0.68`.
