# B6499 — Read-Only Results: Rough vs Film `mouthSmileLeft`/`mouthSmileRight` Lid Lift (`0743e0b4`)

Forecast pushed first at `ab9f7ee4d`. By file alone on `0743e0b4`, no make, no draw, nothing changed, placed, or offered.

## (1) Numbers Confirmed / Corrected from `0743e0b4` (mm and `px @ IOD=94`)

Exact front `-Z` raycast (eyeball visible vertical span at pupil column `x = ecx_L, ecx_R`) plus all lower-lid vertices in `|x - ecx| < 2.0 mm, y in [-9.5, -7.5] mm, z > 20 mm`:
- Film (`IOD = 82.637 mm`, `1.1375 px/mm`): `ecx_L = +41.324`, `ecx_R = -41.313 mm`.
- Rough (`IOD = 85.014 mm` eyeball-bbox [`1.1057 px/mm`]; `82.637 mm` node-translation [`1.1375 px/mm`]): `ecx_L = +42.725`, `ecx_R = -42.289 mm`.

| Tier & Shape (`w = 1.0`) | Raycast `dHi` (mm / px) | Raycast `dLo` (mm / px) | Raycast `dOpen` (mm / px) | `±2 mm` Lower-Lid Verts (min..max, mean) | Faces' Owner Paper |
|:---|:---|:---|:---|:---|:---|
| Film `mouthSmileLeft` | `0.000 / 0.00` | **`+6.900 / +7.85`** | **`-6.900 / -7.85`** | `+4.96..+6.97 mm` (`+5.64..+7.92 px`, mean `+5.735 mm / +6.52 px`) | `-2.40 px` (**corrected**) |
| Film `mouthSmileRight` | **`+1.200 / +1.37`** | **`+6.850 / +7.79`** | **`-5.650 / -6.43`** | `+4.86..+6.94 mm` (`+5.53..+7.89 px`, mean `+5.642 mm / +6.42 px`) | `-1.90 px` (`up +1.27, lo +3.18`) (**corrected**) |
| Rough `mouthSmileLeft` | `0.000 / 0.00` | **`+5.650 / +6.25`** (`+6.43` @ 82.64) | **`-5.650 / -6.25`** | `+4.82..+5.82 mm` (`+5.33..+6.44 px`, mean `+5.524 mm / +6.11 px`) | `-5.45 px` (within `0.80 px`) |
| Rough `mouthSmileRight` | `0.000 / 0.00` | **`+6.900 / +7.63`** (`+7.85` @ 82.64) | **`-6.900 / -7.63`** | `+6.17..+7.06 mm` (`+6.82..+7.81 px`, mean `+6.601 mm / +7.30 px`) | `-7.07 px` (within `0.56 px`) |

- **Key correction**:
  - On `0743e0b4`, **every** lower-lid vertex at film's pupil columns lifts by `+4.86..+6.97 mm` (`+5.53..+7.92 px`), more than double the `+2.40 / +3.18 px` reported in `bd32e6073`.
  - Consequently, on **`mouthSmileLeft`**, **rough closes *LESS* than film** (`-5.650 mm / -6.25 px` rough vs `-6.900 mm / -7.85 px` film: `1.250 mm / 1.60 px` *smaller* at `w = 1.0`; at `F1.03` `w = 0.78`: `-4.400 / -4.87` rough vs `-5.350 / -6.09` film; at `w = 0.949`: `-5.93` rough vs `-7.45 px` film, `1.52 px` *smaller*, not `+2.90 px` more).
  - On **`mouthSmileRight`**, **lower-lid lift is virtually identical on both tiers** (`+6.900 mm / +7.63 px` rough vs `+6.850 mm / +7.79 px` film, within `0.050 mm`); rough closes `1.250 mm` (`1.20 px`) more at `w = 1.0` (`1.050 mm / 1.02 px` at `w = 0.78`; `1.02 px` at `w = 0.851`, not `+4.39 px`) solely because film's `mouthSmileRight` lifts the upper lid `+1.200 mm` (`+1.37 px`) while rough's does not (`0.000 mm`).

## (2) Classification of Rough's Lift

- **Word**: **`known and by design`** (for the `+5.7..+6.9 mm` lower-lid lift present on **both** tiers).
- **Commit & sheet**: introduced on both film and rough in **`f89b5ffd8a`** (Dec 7, *"B2844: carry Sal l75_new open-eye/squeeze lid split on d568e754a (no rough brow darkening) + B2814/B2844 rows"*), raising rough's `mouthSmileLeft/Right` lower-lid lift from `+2.08 / +2.28 mm` (`288858c908`) to `+5.83 / +7.06 mm` (and film's from `+1.99 / +2.01 mm` to `+6.97 / +8.25 mm`), carried unchanged on rough through `a523cca8b` to `0743e0b4`; pinned by `tests/head.sal-b2814-l75-lid-split.test.ts` and read on the `B2814` / `B2844` sheets (script not committed in `f89b5ffd8a`, predating B5245 (3)).

## (3) Side Effects of Trimming Rough's Lower-Lid Lift by `1.17 / 1.18 px` (`~1.06 / 1.07 mm`) at `w = 1.0`

- **Roll under the eye (`y in [-18.0, -10.5] mm`)**: rough `mouthSmileLeft/Right` lifts the infraorbital roll by `med +3.53 mm` (L) / `+4.57 mm` (R) (vs `+5.39 / +6.19 mm` at the rim). A `1.06–1.07 mm` rim trim either flattens the under-eye roll (wide falloff) or creates a pinch/shelf between rim and roll (tight falloff).
- **Cheek's edge (`y in [-30, -18] mm` & `faces.laugh-squeeze` cheek cluster `y in [-69, -38] mm`)**: a lid-only trim above `y = -18 mm` leaves the `faces.laugh-squeeze` cheek cluster (`12.283 mm` = `0.144 IOD` vs `0.0139` bar) untouched, while a wider falloff into `y = -25 mm` softens the upper-cheek transition.
- **Rows / sheets at risk**:
  - `tests/head.sal-b2814-l75-lid-split.test.ts` (`B2814/B2844` rough `F1.03` lower-lid arch `[-1.0, +0.5] px` and corner drop `[-1.0, +1.0] px`): a `~0.92 px` drop at `F1.03` (`w = 0.78`) risks pushing `archPx` below `-1.0 px` (if centered) or `cornerDropPx` near `-1.0 px` (if carried to corners), undoing the `B2814`/`B2844` sheet findings.
  - Standing B6416 trio (`faces.laugh-squeeze`, `faces.laugh-shapes`, `faces.sal-laugh-eye-arch`) and `faces.smile-scowl` (shared `mouthSmileLeft/Right`).

## (4) Bearing of Film `mouthSmileRight` `+1.196 mm` Upper-Lid Lift (`f89b5ffd8a`)

- **Bears directly.** Film and rough have virtually identical lower-lid lift in `mouthSmileRight` (`+6.850` vs `+6.900 mm` at `w = 1.0`). The entire `1.250 mm` (`1.20 px`) right-eye closure gap between rough and film in `mouthSmileRight` is film's `+1.200 mm` (`+1.37 px`, `+1.196 mm` at `v=1929`) upper-lid lift from `f89b5ffd8a` (`0.000 mm` on rough), already on the standing found-not-mended list per B6485 (1).
