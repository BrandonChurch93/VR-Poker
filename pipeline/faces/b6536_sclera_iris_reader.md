# B6536 (4)(a)-(b): Second Eye-Opening Reader (White + Iris Alone) & Control One Forecast

- Scope: One-page specification for the second pixel-column reader (B6536 (4)(a)) and pre-run forecast for Control One (B6536 (4)(b)) on the existing 2x Sal stills (`/dev/shm/b6523_sal_2x_draw/`, `640x480`, no new draw).
- Standing holds: No head file, morph weight, test of record, or `src/faces/` line changed. Nothing is called MET.

## 1. Reader Rule in Pixel Values (At the Pupil Column)

For each eye (`R` = viewer's left, `L` = viewer's right):
1. **Pupil column (`cx, cy`)**: Inside the eye ROI, take the darkest 50 pixels by Rec.601 luminance \(L = 0.299 R + 0.587 G + 0.114 B\); set `cx = round(median(x))`, `cy = round(median(y))`.
2. **Local skin reference (`skin_lum`, `skin_rb`)**: Sample the unshaded lower-cheek strip `[cy+30..cy+45, cx-15..cx+15]`; compute median RGB -> `skin_lum`, `skin_rb = R - B`.
3. **Bidirectional walk (`step = -1` up, `+1` down) from `cy` along column `x = cx`**: Classify each pixel `(R, G, B)` with `L`, `rb = R - B`, `rg = R / max(G, 1)`:
   - **`WHITE` (sclera) or `CATCHLIGHT` (point of light)**: `rb < 0.50 * skin_rb` AND `L >= 0.42 * skin_lum`. Counted as open eye (`WHITE + IRIS`). Because a catchlight is a bright neutral specular dot (`rb` low, `L` high), it is classified as open and never splits or stops the walk.
   - **`SKIN` (lit lid)**: `L >= 0.50 * skin_lum` AND `rb >= 0.55 * skin_rb`. Stops the walk; excluded.
   - **`SHADE` (shaded lid rim)**: (`rb >= 0.58 * skin_rb` AND `L >= 0.22 * skin_lum`) OR (`rg >= 2.60` AND `L >= 30.0` AND `rb >= 0.42 * skin_rb`), when lit `SKIN` appears within `1..2 px` ahead in the walk direction. Stops the walk; excluded.
   - **`LASH` / upper-lid crease valley**: After the walk has risen out of the black pupil onto the iris ring (`peak_iris_lum >= 25.0`), a local luminance valley (`L <= peak_iris_lum - 5.0`) whose next pixel (`yy + step`) is neither `WHITE` nor `SKIN` and rises (`L_next >= L + 4.0`) into lit `SKIN` within `2..3 px` (with no `WHITE` intervening). Stops the walk; the valley pixel and all shaded lid pixels beyond it are excluded.
   - **`IRIS` / `PUPIL`**: All remaining pixels between `cy` and the stopping boundary (`L` below lit skin, low warmth or inside iris ring). Counted as open eye (`WHITE + IRIS`).
4. **Measured opening**: `span_px = y_bot - y_top + 1` (whole pixels at image scale), normalized to `@94` by `span_px * 94.0 / (cx_L - cx_R)`.

## 2. Control One Forecast (B6536 (4)(b))

- **Target**: All 12 cells of `/dev/shm/b6523_sal_2x_draw/` (`film` & `rough` x `rest`, `F1.03`, `D2.10` hold x `L`, `R`), compared against exact perspective raycast of `0743e0b4` `sal-head.{film,rough}.glb` at the stills' own weights (`rest`: `eyeBlink = 0.0123`; `F1.03`: `LAUGH_MIX_BY_MAN.Sal.hold` + `jawOpen = 0.0634`, `eyeBlink = 0`; `D2.10` hold: `LAUGH_MIX_BY_MAN.Sal.hold` + `jawOpen = 0.0907`, `eyeBlink = 0`), camera `FOV = 13.3 deg`, `W = 640`, `H = 480`, **view pitch `0.00 deg` relative to head local forward** (`sal_head_mount` local `+Z`), traced at the same pupil column `cx`.
- **Bar**: Every cell (`12/12`) within `<= 1` whole 2x pixel (`<= 0.324 px @ 94`). If any cell fails (`|diff| > 1 px`), stop and report at once.

## Illuminant-aware studio branch (Control Two on copies of F1, F2, F3)
- Let `w_ill = skin_rb / max(skin_lum, 1.0)` be the illuminant warmth ratio of the cheek patch below the eye.
- Warm poker-table build renders have `w_ill > 0.68` (`0.80..1.11`): the warm-lamp rules above apply unchanged (`12/12` on Sal 2x Control One).
- Neutral studio-lit copies (`F1`, `F2`, `F3`) have `w_ill <= 0.68` (`0.38..0.64`): every pixel in `[cy - 22 .. cy + 22]` at pupil column `cx` is classified independently without seed-walk dependence, and the opening is the longest contiguous run of `WHITE + IRIS`:
  - `SKIN`: `L >= 0.65 * skin_lum` AND `RB >= 0.30 * skin_rb`
  - `WHITE`: `RB < 0.30 * skin_rb` AND `L >= 0.42 * skin_lum` AND `S < 0.28`
  - `LASH`: `L < 45.0` AND (`S >= 0.62` OR `R/G >= 2.20`)
  - `SHADE`: (`RB >= 0.27 * skin_rb` AND `L >= 35.0`) OR (`RB >= 0.32 * skin_rb`)
  - `IRIS`: otherwise

## B6565 (4) Reader v2.2 Updates (warm-lamp build branch; studio copy branch unchanged)
Each changed rule and the spent px rows that called for it (counted as spent, no proof):
1. **Pupil-ROI lock narrowed to inner eye-socket band**: `[0.24W..0.40W]` and `[0.60W..0.76W]` x `[0.42H..0.60H]` (was `[0.20W..0.42W]` / `[0.58W..0.80W]` x `[0.38H..0.62H]`).
   - Spent rows: `donnie_rough_rest` (`x=117 y=131..140`, `x=358 y=129..141`) and `donnie_rough_f133` (`x=105 y=133..141`, `x=371 y=135..143`), where the wider ROI locked onto dark outer brow/hair.
2. **Bright-sclera WHITE clause + 1-px iris-to-sclera border bridge**:
   - `is_white_px` adds `OR (L >= 150.0 and RB / max(L, 1.0) <= 0.26 and R/G <= 1.22)` so lit white sclera stays `WHITE` when the cheek patch below is in shadow.
   - Before stopping at a `SKIN` pixel during the walk, peek 1 px ahead (`yy + step`): if `yy + step` is `WHITE`, treat `yy` as the 1-px antialiased iris-sclera border and continue into the sclera.
   - Spent rows: `vince_film_rest` R (`x=131 y=171..174`) and L (`x=297 y=153..157`).
3. **Shaded upper-lid lookahead extended to 3 px**:
   - `SHADE`-to-`SKIN` lookahead checks `a in (1, 2, 3)` (was `(1, 2)`) and includes dark warm lid crease `(R/G >= 2.60 and L >= 15.0 and RB >= 0.30 * skin_rb)`.
   - Spent rows: `vince_rough_rest` R (`x=133 y=151..154`).
4. **Lash-valley stop restricted to upper lid (`step == -1`)**:
   - The `in_iris` dark-valley lash stop runs only when walking upward (`step == -1`), preventing false stops on the lower iris limbus.
   - Spent rows: `sal_film_rest` L (`x=286 y=164..165`) and `sal_rough_rest` L (`x=286 y=164`).
