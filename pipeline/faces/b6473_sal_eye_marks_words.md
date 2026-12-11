# B6473 (3)–(4) — Draft Sal Eye Marks (70% Relative Skin-Level Measure, IOD = 94 px)

On scratch alone; no bar of record changed; nothing called MET or NOT MET until lead rules these words.

## 1. Measure definition (shared across F1 copy and front-on drawn head stills)
- Camera on built head: `320 x 240`, `13.3 deg` fov, on `sal_head_mount`'s forward axis level with the eye midpoint (pitch and yaw removed).
- Pupil column: dark pupil centroid `(cx, cy)` inside each eye box; `x_col = round(cx)`; panel `IOD = hypot(cx_L - cx_R, cy_L - cy_R)`.
- Lid-skin anchors (scale-invariant, avoiding brow bleed):
  - `y_top` = `argmax(R - B)` in `[cy - round(0.11 * IOD), cy - round(0.03 * IOD)]` (upper-lid skin peak below the brow).
  - `y_bot` = `argmax(R - B)` in `[cy + round(0.03 * IOD), cy + round(0.14 * IOD)]` (lower-lid skin peak).
  - `skin = 0.5 * ((R - B)[y_top] + (R - B)[y_bot])`, threshold `cut = 0.70 * skin`.
- Opening: outer span (first to last `y` in `[y_top, y_bot]` with `(R - B)[y] < cut`), scaled to `IOD = 94 px` (`span * 94 / IOD`).

## 2. Mark construction rule (B6473 (3))
- Four draft marks: `rest L`, `rest R`, `F1.03 L`, `F1.03 R`.
- **Middle**: F1 copy's reading at `x_col` (`dx = 0`).
- **Half-width**: `max(0.90 px, F1_3col_spread, 1_native_px)` where `F1_3col_spread = max - min` across `{x_col - 3, x_col, x_col + 3}` at F1's native resolution (`2400 x 1792`), and `1_native_px = 0.65 px` (head) / `0.52 px` (F1) — both `< 0.90 px`.
- All three F1 columns (`x_col - 3`, `x_col`, `x_col + 3`) must stand inside each mark.

## 3. Forecast (pushed BEFORE running)
- Draft marks (middle ± half-width, @ `IOD = 94`):
  - `rest L`: `~14.10 ± 0.90` (`[13.20, 15.00]`); all 3 F1 cols inside by `>= 0.35 px`.
  - `rest R`: `~14.10 ± 1.57` (`[12.53, 15.67]`) or `~13.58 ± 1.57`; all 3 F1 cols inside (`>= 0.00 px`).
  - `F1.03 L`: `~8.85 ± 0.90` (`[7.95, 9.75]`); all 3 F1 cols inside by `>= 0.35 px`.
  - `F1.03 R`: `~9.38 ± 0.90` (`[8.48, 10.28]`); all 3 F1 cols inside by `>= 0.35 px`.
- Built heads (`0743e0b4`, front-on stills):
  - `film rest` L & R: inside.
  - `film F1.03` L & R: inside.
  - `rough rest` L & R: inside.
  - `rough F1.03` L & R: **outside** (below lower edge by `~0.10 .. 0.30 px` on both eyes, matching lead's hand sum).
  - `D2.10` hold (beside): `film` L & R inside; `rough` L inside, `rough` R slightly outside (`~0.14 px` below lower edge).
