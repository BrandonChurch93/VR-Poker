# B6241 (4)–(5): Row 3 Lower-Lid Curve Read (`x 96..150`) & One-Page Paper for Second Form of `aa08566ce`

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-film-b6241-lid-curve-paper` (cut from `85817524f`; live offer `scratch/sal-film-b2844-lower-lid` untouched at `85817524f`)
Status: Paper & read only — NO build, NO draw (`/` is `1,256 MB < 1,400 MB`).

## 1. B6241 (4) Read Results (Standing Cells + Exact GLB Geometry)

### Rendered Row 3 Close Cells (`laugh_peak__close_before.png` vs `laugh_peak__close_after.png`, `x 96..150`, skin transition `R - B = 75`)
- **Base (`0743e0b4e`)**:
  - Ends: `y(96) = 172.67 px`, `y(150) = 174.43 px`.
  - **Greatest distance from straight chord**: **`4.50 px`** (`+4.50 px` downward at `x = 109`; `RMS = 2.58 px`).
  - Shape: deep outer-half droop (`x108 = 177.48`, `x114 = 177.65`) followed by a **`3.1 px` upward step** between `x = 114` and `x = 126` (`174.53`).
- **Make (`aa08566ce`)**:
  - Ends: `y(96) = 171.80 px`, `y(150) = 174.23 px`.
  - **Greatest distance from straight chord**: **`3.02 px`** (`+3.02 px` downward at `x = 113`; `RMS = 2.03 px`).
  - Shape: outer-half step removed, but the middle span `x = 108..132` (`175.25, 175.62, 175.44, 175.47, 175.50`) sits flat within `0.37 px` across 24 px, explaining `x2`'s enlarged note of a straight lower edge.

### 3D Geometry (`0743e0b4e` vs `aa08566ce`, `sal-head.film.glb`, `F1.03` f124, `L72_PX_PER_MM = 166.25 / 82.64 = 2.0117 px/mm`)
- **`eyeball_R` lower-lid rim (`36` verts, viewer-left `x 96..150`, `x = -56.83..-25.09 mm`)**:
  - **Base (`0743e0b4e`)**: max `|perp|` from straight chord = **`2.885 mm` (`5.80 px`)** at `v = 6697` (`x = -51.44 mm`); `RMS spreadPx = 3.035 px`.
  - **Make (`aa08566ce`)**: max `|perp|` from straight chord = **`0.180 mm` (`0.36 px`)** at `v = 6642` (`x = -40.45 mm`); `RMS spreadPx = 0.241 px`.
- **`eyeball_L` lower-lid rim (`36` verts, viewer-right, `x = +26.22..+56.58 mm`)**:
  - **Base (`0743e0b4e`)**: max `|perp|` = **`2.788 mm` (`5.61 px`)** at `v = 6613` (`x = +51.49 mm`); `RMS spreadPx = 2.437 px`.
  - **Make (`aa08566ce`)**: max `|perp|` = **`0.199 mm` (`0.40 px`)** at `v = 6598` (`x = +40.89 mm`); `RMS spreadPx = 0.265 px`.
- **Moved vertices in `aa08566ce`**: `244` vertices total across `3` morph targets (`mouthSmileLeft` `118`, `mouthSmileRight` `118`, `cheekSquintLeft` `113`; rest `POSITION` untouched), `dx = dz = 0` (`Y`-only):
  - All `36` rim vertices on `R` (`6660, 6661, 6662, 6663, 6636, 6637, 6696, 6697, 6638, 6641, 6639, 6640, 6650, 6651, 6648, 6649, 6682, 6683, 6642, 6643, 6644, 6645, 6646, 6647, 6652, 6653, 6654, 6655, 6658, 6659, 6694, 6695, 6656, 6657, 6676, 6677`), moving from **`-0.521 mm` (`-1.05 px`)** at mid-lid `v = 6642` (`x = -40.45 mm`) up to **`+2.812 mm` (`+5.66 px`)** at outer-step `v = 6697` (`x = -51.44 mm`).
  - All `36` rim vertices on `L` (`6573..6620`), moving from **`-1.095 mm` (`-2.20 px`)** at `v = 6558` (`x = +39.06 mm`) up to **`+2.623 mm` (`+5.28 px`)** at `v = 6613` (`x = +51.49 mm`).

## 2. B6241 (5) One-Page Paper: Second Form of the Make (Curved, Step-Free Lower Lid)

### Design
`aa08566ce` flattened the 3D rim onto the straight chord `y_line(t)` (`max |perp| = 0.180 mm / 0.36 px`, `RMS = 0.241 px`), leaving a flat 24-px mid-span in the enlarged crop. Instead of targeting `y_line(t)`, target a **smooth parabolic arch** through the exact same corner endpoints (`t = (x - x0) / (x1 - x0)`):
- `y_target(t) = y_line(t) - A * 4 * t * (1 - t)` with `A = 0.65 px = 0.323 mm` downward mid-lid sag.
- Apply the same smooth falloff (`1–2` rings below the rim) solely to the same `3` morph targets (`mouthSmileLeft`, `mouthSmileRight`, `cheekSquintLeft`), keeping `+0 B` file size (`5,451,236 B`), `0` new vertices/tris, and rest `POSITION` byte-identical to `0743e0b4e`.

### Analytical Tradeoff & Why `A = 0.65 px` (`0.323 mm`)
- A parabola of amplitude `A` has analytical `RMS = sqrt(8/15) * A = 0.7303 * A` about the straight chord.
- Combining with the film rim's two-row vertical thickness floor (`~0.24 px` on `R`, `~0.26 px` on `L`):
  - `spreadPx_R ≈ sqrt(0.24^2 + (0.7303 * 0.65)^2) ≈ 0.53 px <= 0.60 px` (`0.07 px` margin).
  - `spreadPx_L ≈ sqrt(0.26^2 + (0.7303 * 0.65)^2) ≈ 0.54 px <= 0.60 px` (`0.06 px` margin).
- `max |perp|` on the 3D rim increases from `0.180 mm` (`0.36 px`, ruler-flat) to **`~0.42–0.50 mm` (`~0.85–1.00 px`, gentle continuous downward curve)** while keeping the `2.89 mm` outer-lid step completely eliminated.

### Rows Touched & Forecast
1. `tests/head.sal-b2814-l75-lid-split.test.ts`:
   - `B2844` (`spreadPx <= 0.60 px` on film `R` and `L`): **PASS** (`~0.53 / 0.54 px <= 0.60 px`).
   - `film: F1.03 open-eye lower lid arch in [-1.0, +0.5] px and corners within 1.0 px`: **PASS** (`archPx ≈ -0.65 px`, corners unchanged `0.00 px`).
   - `film: D2.10 f35 squeeze openGapPx >= 9.5 px`: **PASS** (lowering mid-lid by `0.323 mm` slightly increases `openGapPx`).
2. All other film Sal-head unit tests (`faces.head.test.ts` blink closure, `b2953` scowl, `b2960` half-blink, `b2936` roll/blots, `b3303` lower-lip dip, `b4149` lip crest, `b4186` speech corner, `b4038` film laugh lower-row sha256 — note: `b4038` checks film sha256 if pinned, wait: `aa08566ce` already left `b4038` film green on our earlier 81/88 run; exact sha256 changes only on `sal-head.film.glb`).
3. No build will be run until `/root` approves this page AND `/` is `>= 1,400 MB`.
