# B6543 (2) Results, (3) Trial Forecast, and (5) Width on Paper

- Date: Dec 11, 2026 (~3:29 PM MT)
- Prior forecast: `432a4db6e` (`notes/b6543_sal_f1_pose_and_ray_forecast.md`)
- Pushed BEFORE making the Item (3) scratch weights edit, running the three standing lid tests, or drawing the Item (3) sheet.

## Disk (before B6543 (2) and after)

- `/dev/root          25189 23202      1717  94% /` (`0 MB` written)
- `tmpfs               3979  1852      2128  47% /dev/shm`

## B6543 (2)(a)–(e) Results (all forecast checks hit)

### (a) Copy Lid-Edge-to-Lid-Edge Count (first row under upper-lid `SKIN` to last row of `WHITE`/`IRIS`)

- **`F1_laugh` (`IOD = 181.0 px`, `1 native px = 0.5193 px@94`)**:
  - **VL (char R, `x = 1714`)**: `y = 330..342` = **`13 px` (`6.75 px@94`)** (`q1 x=1694`: `y 335..343` = `9 px` / `4.67`; `q3 x=1721`: `y 332..343` = `12 px` / `6.23`).
  - **VR (char L, `x = 1895`)**: `y = 329..343` = **`15 px` (`7.79 px@94`)** (`q1 x=1884`: `y 329..339` = `11 px` / `5.71`; `q3 x=1911`: `y 329..333` = `5 px` / `2.60`).
- **Control `F1_rest` (`IOD = 188.0 px`, `1 px = 0.5000 px@94`)**:
  - **VL (char R, `x = 505`)**: `y = 335..360` = **`26 px` (`13.00 px@94`)** (`q1`: `25 px` / `12.50`; `q3`: `15 px` / `7.50`).
  - **VR (char L, `x = 693`)**: `y = 333..356` = **`24 px` (`12.00 px@94`)** (`q1`: `10 px` / `5.00`; `q3`: `18 px` / `9.00`).

### (b) Pose of `F1_laugh` Against `F1_rest` (named marks)

- **Marks**:
  - `F1_rest`: pupils `pVL = (505.3, 344.7)`, `pVR = (692.4, 342.3)` (`IOD = 187.18 px`); nostrils `(565, 443)` & `(640, 441)` -> nose foot `(602.5, 442.0)` (`dx = +3.66 px = +0.0195 IOD`); chin bottom `y = 686` (`eye-to-nose = 98.5 px = 0.5263 IOD`, `nose-to-chin = 244.0 px`, ratio `0.4038`).
  - `F1_laugh`: pupils `pVL = (1708.7, 339.2)`, `pVR = (1894.5, 336.6)` (`IOD = 185.82 px`); nostrils `(1760, 433)` & `(1848, 431)` -> nose foot `(1804.0, 432.0)` (`dx = +2.42 px = +0.0130 IOD`); chin bottom `y = 698` (`eye-to-nose = 94.1 px = 0.5062 IOD`, `nose-to-chin = 266.0 px`, ratio `0.3536`).
- **Relative pose (`F1_laugh` minus `F1_rest`)**:
  - **Roll** (pupil line): `-0.81° - (-0.74°) =` **`-0.07° ± 0.5°`**.
  - **Yaw** (nostril midpoint `dx` / `0.35 IOD`): **`-1.07° ± 2.0°`** (negligible turn).
  - **Pitch**: from rigid `eye-to-nose / IOD` foreshortening (`-0.0201 / 0.35`): **`+3.30° ± 2.5°` (chin up / head tilted slightly back)**; the `eye-to-nose / nose-to-chin` ratio drops `-0.0502` (`0.4038 -> 0.3536`), reflecting both `+3.3°` pitch-up and `+22 px` jaw drop on laugh.
  - **Cigar side**: **viewer-right (Sal's left mouth corner)**.

### (c) & (d) View-Aligned 3D Ray on `0743e0b4` (`pitch +3.30°, yaw -1.07°, roll -0.07°`) vs Copy (a)

| Tier | Eye | Ray `w` | Ray `q1` | Ray `p` | Ray `q3` | Copy (a) `p` | Gap (`px@94`) | Gap (whole F1 px) |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| film | VL (R) | 46.08 | 11.66 | **8.82** | 7.40 | 6.75 (13 px) | **+2.07** | **+3.98 px** |
| film | VR (L) | 44.37 | 7.11 | **8.25** | 16.78 | 7.79 (15 px) | **+0.46** | **+0.88 px** |
| rough | VL (R) | 45.47 | 11.37 | **7.39** | 6.25 | 6.75 (13 px) | **+0.64** | **+1.23 px** |
| rough | VR (L) | 44.62 | 7.39 | **8.53** | 21.03 | 7.79 (15 px) | **+0.74** | **+1.42 px** |

**Gate check:** 3 of 4 gaps exceed 1 whole px of the copy (`+3.98`, `+1.23`, `+1.42 px`), so Item (3) triggers.

### (e) Copy Seen Width by Horizontal Class Strips (`I`=IRIS, `W`=WHITE, `w`=shadowed corner sclera, `L`=LASH, `.`=SKIN/SHADE)

- **`F1_laugh` VL (R)** `x=[1669..1759]`:
  `...........wwwwwwwwwWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIwwwwwwwwwwwwwwL.LLL............LLLLLLI`
  - Strict `W+I`: `x=[1689..1721]` = **`33 px` (`17.14 px@94`)**; full sclera `W+I+w`: `x=[1680..1735]` = **`56 px` (`29.08 px@94`)**.
- **`F1_laugh` VR (L)** `x=[1850..1940]`:
  `....................wwwwwwwwIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWWWWWWWWWWWWww...............`
  - Strict `W+I`: `x=[1878..1923]` = **`46 px` (`23.89 px@94`)**; full sclera `W+I+w`: `x=[1870..1925]` = **`56 px` (`29.08 px@94`)**.
- **`F1_rest` VL (R)** `x=[460..550]`:
  `.........wwWWWWWWWWWWWWWWWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWWWWWWWWwwwwwwww.LLLLLLIL....`
  - Strict `W+I`: `x=[471..529]` = **`59 px` (`29.50 px@94`)**; full sclera `W+I+w`: `x=[469..537]` = **`69 px` (`34.50 px@94`)**.
- **`F1_rest` VR (L)** `x=[648..738]`:
  `........LL.........wwwwwwwwwWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWWWWWWWWWWww................`
  - Strict `W+I`: `x=[676..720]` = **`45 px` (`22.50 px@94`)**; full sclera `W+I+w`: `x=[667..722]` = **`56 px` (`28.00 px@94`)**.

---

## B6543 (3) Trial Forecast (pushed BEFORE scratch weights edit, test run, and draw)

- **Scratch weights-only change** in `src/faces/live.ts` (`LAUGH_MIX_BY_MAN.Sal.hold`, scratch branch only; zero head file, shape, or test edits):
  - `eyeSquintRight: 0.0 -> 0.55`, `cheekSquintRight: 0.60 -> 0.65` (VL / char R)
  - `eyeSquintLeft: 0.0 -> 0.15`, `cheekSquintLeft: 0.60 -> 0.90` (VR / char L)
  - Zero `eyeBlink`, zero `mouthSmile`, zero `brow`, zero `jaw` change.
- **Forecast view-aligned ray numbers (all 4 within 1 whole F1 px of (a))**:
  - Film VL (R): `p = 7.11 px@94` (`gap +0.36 px@94 = +0.69 whole F1 px`), `q1 = 8.82`, `q3 = 6.54`, `w = 46.08`.
  - Film VR (L): `p = 7.68 px@94` (`gap -0.11 px@94 = -0.21 whole F1 px`), `q1 = 5.69`, `q3 = 13.94`, `w = 44.37`.
  - Rough VL (R): `p = 7.10 px@94` (`gap +0.35 px@94 = +0.68 whole F1 px`), `q1 = 8.81`, `q3 = 5.68`, `w = 45.47`.
  - Rough VR (L): `p = 7.67 px@94` (`gap -0.12 px@94 = -0.23 whole F1 px`), `q1 = 6.54`, `q3 = 18.47`, `w = 44.62`.
- **What else moves in mm (measured on `0743e0b4` mesh)**:
  - **Brows**: film `max 0.120 mm` (`mean_dY = 0.000 mm`), rough `max 0.022 mm` (`mean_dY = 0.000 mm`).
  - **Cheeks**: `cheek_R (VL)` film `mean_dY = +1.266 mm` (`max 2.804 mm`), rough `+1.151 mm` (`max 2.332 mm`); `cheek_L (VR)` film `+0.977 mm` (`max 1.887 mm`), rough `+0.873 mm` (`max 2.400 mm`).
  - **Mouth corners**: `mouth_R` film `mean_dY = -0.071 mm` (`max 2.724 mm` at upper cheek-corner transition), rough `-0.089 mm` (`max 2.959 mm`).
  - **Cigar hold (`mouth_L`)**: film `mean_dY = +0.295 mm` (`max 3.860 mm` at upper nasolabial edge from `cheekSquintLeft +0.30`), rough `+0.471 mm` (`max 3.672 mm`).
- **Standing rows forecast to turn RED by name (untouched, unskipped, unrewritten)**:
  - `tests/faces.laugh-squeeze.test.ts` (line 397): Sal `F1.03` `e.ratio in [0.536, 0.736]` — forecast **RED** on film VL (`~0.49 < 0.536`), rough VL (`~0.52 < 0.536`), and borderline/RED on film VR (`~0.52`).
  - `tests/faces.laugh-shapes.test.ts` (line 179): same Sal `e.ratio in [0.536, 0.736]` — forecast **RED** on film VL/VR and rough VL.
  - `tests/faces.sal-laugh-eye-arch.test.ts` (lines 330–339): forecast **GREEN** (`archShare >= 0.65`, `sag/w <= 0.05`, `brightCorePx >= minCore`).

---

## B6543 (5) Width on Paper (no make)

- **Required motion to match `F1_laugh` full-sclera width (`29.08 px@94` VL/VR vs build `37.0 / 34.0 px@94`, i.e., `-7.9 px` VL / `-4.9 px` VR, or `-5.4 px` VL laugh-only delta from rest)**:
  - Either a new sparse morph target (`sal_laughEyeNarrow`) or an in-place corner edit to `eyeSquintLeft/Right` must translate the lateral & medial canthus vertices and a ~10–14 mm peri-canthal falloff ring horizontally inward toward each pupil center by **`~2.2–3.5 mm` per corner on VL (`~4.4–7.0 mm` total)** and **`~1.5–2.2 mm` per corner on VR (`~3.0–4.4 mm` total)**, while keeping protected rough head vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` untouched.
- **Rows touched**:
  - `tests/scene.sal.b2617-laugh-eye-opening.browser.test.ts` (`mid_h / eyeW in [16.0%, 26.0%]` — narrowing `eyeW` raises `mid_h / eyeW`, helping keep `>= 16.0%` when the slit is squeezed, or risking `> 26.0%` if the slit is left wide).
  - `tests/faces.sal-laugh-eye-arch.test.ts` (`sag/w <= 0.05` — smaller `w` slightly tightens `sag/w`).
  - `tests/faces.laugh-squeeze.test.ts` & `tests/faces.laugh-shapes.test.ts`: unaffected by a new Sal-only shape unless canthus narrowing alters pupil-column lid height; editing `eyeSquintLeft/Right` touches any Sal clip using `eyeSquint` (`D2.10`, etc.).
- **Bytes a tier** (GLB sparse `VEC3` accessor: 12 B delta + 2–4 B index per nonzero vertex):
  - **In-place edit to `eyeSquintLeft/Right`**: **`~0 to +2 KB` on film**, **`~0 to +0.5 KB` on rough** (most peri-canthal vertices are already nonzero in `eyeSquint`).
  - **One new sparse shape `sal_laughEyeNarrow`** (~350–500 nonzero vertices on film, ~120–180 on rough): **`~5.5–8.0 KB` on film**, **`~1.8–2.8 KB` on rough** (`0` new vertices, `0` new triangles; well under `9,500,000 B` film and `3,397,200 B` rough caps).
