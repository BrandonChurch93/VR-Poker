# B7811 Item 3 Pre-Start Film Forecasts (`1280x720` `room.v1`, `tier=film`, `hand.before-draw`, `seed 1987`, `tick 33`)

- **Timestamp (MT)**: `2026-12-14 11:01 MST` (`MEASURED`)
- **Comparison**: `07307998` tree as it stands (`v1_film_base`, via Vite load hook) vs scratch `HEAD` (`v1_film_scratch`: 3-line neck cut + 1-line `vec3(1.46)` even lift).
- **Runner**: `scratch/world_light_b7675/run_b7811_film.mjs` (ONE start, 2 stills, 420 s bound, no retry, floor `3,000 MB` mem / `1,000 MB` root).

---

## 15 Film Forecasts (`scratch - base`, `RECKONED`)

Baseline `07307998` film values from `B7744` (`/dev/shm/b7744_out/v1_film_base.png`, `MEASURED`), combining B7789's 14 film forecasts (`c358e5a`) with the `vec3(1.46)` even-lift forecasts from `PAPER_b7789_plan_and_item5.md` and `B7800` outer-wrist finding:

1. `donnie_neck [1090, 315, 1126, 328]` (base `[175.3, 114.9, 85.5]`): delta **`[-46..-30, -46..-34, -46..-34]`**.
2. `donnie_throat [1095, 321, 1111, 336]` (base `[221.3, 158.4, 124.8]`): delta **`[-42..-28, -62..-46, -68..-52]`**.
3. `donnie_chin [1060, 290, 1085, 308]`: **`[0.0, 0.0, 0.0]`** (`max_px_diff = 0.0`).
4. `donnie_jaw [1115, 285, 1155, 305]`: **`[0.0, 0.0, 0.0]`** (`max_px_diff = 0.0`).
5. `donnie_band_wrist [800, 420, 860, 450]`: **`[-4..0, 0..+2, -2..0]`** (wrist outer edge overlaps `z > 0.04`).
6. `donnie_band_arm [960, 415, 1030, 455]`: **`[0.0, 0.0, 0.0]`**.
7. `donnie_R_hand [820, 430, 895, 480]` (base raw `[118.1, 78.6, 57.2]`, skin `[140.6, 94.6, 68.3]`): raw **`[-8..-1, 0..+4, -4..0]`** (driven by outer wrist at `x = 835..895` where `z > 0.04` per B7800; Pad 0 fingers unchanged).
8. `donnie_R_hand_outer_wrist [835, 445, 895, 470]`: raw **`[-18..-8, +1..+6, -6..-1]`** (parallel to B7800 rough `[-14.1, +3.3, -3.2]`).
9. `donnie_L_hand [895, 465, 970, 520]` (base raw `[177.9, 104.1, 73.2]`, skin `[191.2, 111.7, 79.0]`): raw **`[-24..-11, +2..+9, -5..0]`**, skin **`[-25..-11, +2..+9, -5..0]`**.
10. `vince_R_hand [312, 518, 375, 545]` (base `[193.3, 132.6, 100.4]`): **`[0.0, 0.0, 0.0]`**.
11. `vince_L_hand [415, 420, 445, 444]` (base `[105.5, 62.7, 43.0]`): **`[0.0, 0.0, 0.0]`**.
12. `sal_R_hand [556, 368, 594, 384]` (base `[195.7, 122.3, 99.8]`): **`[0.0, 0.0, 0.0]`**.
13. `sal_L_hand [734, 392, 760, 408]` (base `[102.2, 32.6, 43.1]`): **`[0.0, 0.0, 0.0]`**.
14. `L_hand minus donnie_neck [1090, 315, 1126, 328]`: delta **`[+10..+32, +36..+55, +29..+46]`** (neck drop minus L_hand shift; `R_hand minus donnie_neck` increases by `[+24..+44, +34..+50, +31..+46]`).
15. `L_hand minus donnie_throat [1095, 321, 1111, 336]`: delta **`[+8..+28, +48..+71, +47..+68]`** (`R_hand minus donnie_throat` increases by `[+22..+40, +46..+66, +49..+68]`).
