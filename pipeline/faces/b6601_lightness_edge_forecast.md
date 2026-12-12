# B6601 Words & Forecast (Pushed Before Run)

- Scope (B6601 (3)): No new Playwright draw (`0 s` draw time; Python read `< 5 s`). Uses existing exact-judge stills in `/dev/shm/b6565_exact_judge_draw/` and temporary copies of `F1`, `F2`, `F3` in `/dev/shm/b6601_copies/` (deleted immediately after run).
- Second way (no colour class):
  - Uses pure lightness `L(y, x) = 0.299*R + 0.587*G + 0.114*B` only.
  - Along three columns per eye (`cx - 4`, `cx`, `cx + 4`), computes vertical lightness step `d(y) = L(y) - L(y - 1)` smoothed with `[0.25, 0.5, 0.25]` over `[cy - 22, cy + 22]`.
  - Upper edge `y_top = argmin_{y in [cy - 22, cy - 1]} d_s(y)` (steepest downward lightness drop entering the opening).
  - Lower edge `y_bot = argmax_{y in [cy + 1, cy + 22]} d_s(y) - 1` (last row before steepest upward lightness rise onto the lower lid).
  - Column opening = `y_bot - y_top + 1`; eye count = median of the three columns (all three columns printed).
- Rule (B6601 (3)):
  - Printed beside the exact judge's count and colour-class reader (way 1) for all 16 lines of Vince & Donnie, plus Control One (all 24 build stills: Sal, Vince, Donnie) and Control Two (`F1`, `F2`, `F3` copies: all 12 eyes).
  - Where way 1 and way 2 on the copy stand within `2 px` (`|way1 - way2| <= 2`), the line keeps its B6581 word; where `|way1 - way2| > 2`, the line is `OPEN`. Never write the word "equal".

## Forecast
1. **Control One (24 build stills vs exact judge)**: Lightness-edge (way 2) will stand within `±2 px` of the exact judge on most stills (`>= 16/24`), with possible misses where white sclera sits between upper lid and dark iris (causing the steepest drop to land at the sclera-to-iris edge instead of the lash edge) or where a specular catchlight sits at `cx`.
2. **Control Two (`F1`, `F2`, `F3` 12 copy eyes: way 1 vs way 2)**:
   - On `F1` (4 eyes): way 1 and way 2 will agree within `±2 px` on at least 3 of 4 eyes.
   - On `F2_rest` (2 eyes): way 2 will read wider than way 1 on `VR` (moving beyond `14 px`), confirming `OPEN`.
   - On `F2_laugh` (2 eyes): way 1 and way 2 will agree within `±2 px` (Vince laugh keeps `NOT TOLD APART`).
   - On `F3_rest` (2 eyes) and `F3_laugh VL`: way 2 will read **wider** than way 1 by `> 2 px` because pure lightness is not stopped by `F3`'s warm-brown iris rim (`SHADE` rows), so Donnie's 6 previously-`APART` lines will flip to `OPEN` under the two-way rule while `F3_laugh VR` stays within `±2 px` (`NOT TOLD APART`).
