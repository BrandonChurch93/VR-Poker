# B6590 (3)–(4) — Build vs F1 Readings at the Test's Own Camera (`640x480 @ 13.3 deg`, `[0, 1.25, 0.898]`, F1.03 f124)

- Pre-run forecast: `9a49230ae` (`notes/b6590_forecast.md`)
- Read-only probe, no make, no head file/shape/weight/test changed.
- No green and no red on any line.

## 1. Forecast Misses (Compared Against `9a49230ae`)
- `film eyeL (VR)` & `rough eyeL (VR)` ratio M2 (`aee0c29cb`) and M3 (`lid-to-lid`): forecast `NO`, actual **`YES`** (at `640x480 @ 13.3 deg`, base sat above F1 at `0.739` film / `0.714` rough, so trial `0.652` / `0.667` moved nearer F1 `0.650 / 0.625`).
- `rough eyeR (VL)` ratio M1: forecast `YES`, actual **`TIE`** (`15/21 = 0.714` on both base and trial); ratio M3: forecast `YES`, actual **`NO`** (`rough rest` upper-lid shade stretched M3 rest to `31 px`, leaving base `0.452` nearer `0.500` than trial `0.419`).
- `film eyeL (VR)` `measureBox` `archShare` & `sag/w`: forecast `YES`, actual **`NO`** on both (base `0.693 / 0.050` stood nearer F1 `0.699 / 0.092` than trial `0.667 / 0.039`).
- `contour` on `film eyeL`, `rough eyeR` `sag/w`, `rough eyeL`: forecast `YES`, actual **`NO`** on all 8 `contour` lines (pure eyeball contour without lower-lid shade flattened at the bottom in the trial, moving away from F1's `0.289 / 0.514` arch and `0.155 / 0.099` sag/w).
- `film` 5-cell base `eyeL`: forecast `~0.78–0.85 / 0.02–0.03`, actual `0.693 / 0.050`.

## 2. B6590 (3) — One Table Beside F1 (`F1 - build` on Every Line; Box-Edge Hits Flagged on the Line)

| Tier | Eye | Metric | F1 | Base `0743e0b4` | `F1 - Base` | Trial `7cbc5c26c` | `F1 - Trial` | Trial nearer F1? | Box-edge note |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| film | eyeR (VL) | ratio M1 (`ce83c1c1f`) | 0.391 | 0.783 (18/23) | -0.392 | 0.652 (15/23) | -0.261 | YES | — |
| film | eyeR (VL) | ratio M2 (`aee0c29cb`) | 0.409 | 0.783 (18/23) | -0.374 | 0.652 (15/23) | -0.243 | YES | — |
| film | eyeR (VL) | ratio M3 (`lid-to-lid`) | 0.500 | 0.750 (18/24) | -0.250 | 0.625 (15/24) | -0.125 | YES | — |
| film | eyeL (VR) | ratio M1 (`ce83c1c1f`) | 0.545 | 0.739 (17/23) | -0.194 | 0.652 (15/23) | -0.107 | YES | — |
| film | eyeL (VR) | ratio M2 (`aee0c29cb`) | 0.650 | 0.739 (17/23) | -0.089 | 0.652 (15/23) | -0.002 | YES | — |
| film | eyeL (VR) | ratio M3 (`lid-to-lid`) | 0.625 | 0.739 (17/23) | -0.114 | 0.652 (15/23) | -0.027 | YES | — |
| rough | eyeR (VL) | ratio M1 (`ce83c1c1f`) | 0.391 | 0.714 (15/21) | -0.323 | 0.714 (15/21) | -0.323 | TIE | — |
| rough | eyeR (VL) | ratio M2 (`aee0c29cb`) | 0.409 | 0.636 (14/22) | -0.227 | 0.545 (12/22) | -0.136 | YES | — |
| rough | eyeR (VL) | ratio M3 (`lid-to-lid`) | 0.500 | 0.452 (14/31) | +0.048 | 0.419 (13/31) | +0.081 | NO | — |
| rough | eyeL (VR) | ratio M1 (`ce83c1c1f`) | 0.545 | 0.762 (16/21) | -0.217 | 0.667 (14/21) | -0.122 | YES | — |
| rough | eyeL (VR) | ratio M2 (`aee0c29cb`) | 0.650 | 0.714 (15/21) | -0.064 | 0.667 (14/21) | -0.017 | YES | — |
| rough | eyeL (VR) | ratio M3 (`lid-to-lid`) | 0.625 | 0.714 (15/21) | -0.089 | 0.667 (14/21) | -0.042 | YES | — |
| film | eyeR (VL) | `measureBox` archShare | 0.307 | 0.787 | -0.480 | 0.855 | -0.548 | NO | F1 & build hit box edge (`xMin=0`, `bw=95`) |
| film | eyeR (VL) | `measureBox` sag/w | 0.127 | 0.023 | +0.104 | 0.014 | +0.113 | NO | F1 & build hit box edge (`xMin=0`, `bw=95`) |
| film | eyeL (VR) | `measureBox` archShare | 0.699 | 0.693 | +0.006 | 0.667 | +0.032 | NO | no edge hit (`x=15..88/82`, `bw=100`) |
| film | eyeL (VR) | `measureBox` sag/w | 0.092 | 0.050 | +0.042 | 0.039 | +0.053 | NO | no edge hit (`x=15..88/82`, `bw=100`) |
| rough | eyeR (VL) | `measureBox` archShare | 0.307 | 0.828 | -0.521 | 0.828 | -0.521 | TIE | F1 & build hit box edge (`xMax=94`, `bw=95`) |
| rough | eyeR (VL) | `measureBox` sag/w | 0.127 | 0.023 | +0.104 | 0.026 | +0.101 | YES | F1 & build hit box edge (`xMax=94`, `bw=95`) |
| rough | eyeL (VR) | `measureBox` archShare | 0.699 | 0.797 | -0.098 | 0.626 | +0.073 | YES | no edge hit (`x=12..90` / `15..89`, `bw=100`) |
| rough | eyeL (VR) | `measureBox` sag/w | 0.092 | 0.032 | +0.060 | 0.078 | +0.014 | YES | no edge hit (`x=12..90` / `15..89`, `bw=100`) |
| film | eyeR (VL) | `contour` archShare | 0.289 | 0.814 | -0.525 | 0.906 | -0.617 | NO | no edge hit (`w=80`) |
| film | eyeR (VL) | `contour` sag/w | 0.155 | 0.024 | +0.131 | 0.012 | +0.143 | NO | no edge hit (`w=80`) |
| film | eyeL (VR) | `contour` archShare | 0.514 | 0.855 | -0.341 | 0.885 | -0.371 | NO | no edge hit (`w=72/67`) |
| film | eyeL (VR) | `contour` sag/w | 0.099 | 0.019 | +0.080 | 0.014 | +0.085 | NO | no edge hit (`w=72/67`) |
| rough | eyeR (VL) | `contour` archShare | 0.289 | 0.918 | -0.629 | 1.000 | -0.711 | NO | no edge hit (`w=69/71`) |
| rough | eyeR (VL) | `contour` sag/w | 0.155 | 0.009 | +0.146 | 0.000 | +0.155 | NO | no edge hit (`w=69/71`) |
| rough | eyeL (VR) | `contour` archShare | 0.514 | 0.879 | -0.365 | 0.963 | -0.449 | NO | no edge hit (`w=69/69`) |
| rough | eyeL (VR) | `contour` sag/w | 0.099 | 0.020 | +0.079 | 0.006 | +0.093 | NO | no edge hit (`w=69/69`) |

## 3. B6590 (4) — Film Tier Same Five Weight-Isolation Cells (`sal-head.film.glb`, `640x480 @ 13.3 deg`, F1.03 f124)

| Weight state on `sal-head.film.glb` | `eyeR` (`edgeHit: xMin=0`) `archShare / sag/w` | `eyeL` (no edge hit) `width` | `eyeL` `arch` | `eyeL` `sag` | `eyeL` `archShare` | `eyeL` `sag/w` |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Base `0743e0b4` (`eL=0.00, cL=0.60, eR=0.00, cR=0.60`) | `0.787 / 0.023` | 74 | 8.36 | 3.71 | **0.693** | **0.050** |
| `eyeSquintLeft` alone (`eL=0.15, cL=0.60`) | `0.787 / 0.023` | 74 | 8.53 | 2.75 | **0.756** | **0.037** |
| `cheekSquintLeft` alone (`eL=0.00, cL=0.90`) | `0.787 / 0.023` | 73 | 8.07 | 2.85 | **0.739** | **0.039** |
| Right-side weights alone (`eR=0.55, cR=0.65, eL=0.00, cL=0.60`) | `0.855 / 0.014` | 74 | 8.36 | 3.71 | **0.693** | **0.050** |
| Combined `eL=0.15 + cL=0.90` (`7cbc5c26c`) | `0.855 / 0.014` | 68 | 5.29 | 2.65 | **0.667** | **0.039** |

Same interaction pattern as rough: neither `eyeSquintLeft = 0.15` alone (`0.756`) nor `cheekSquintLeft = 0.90` alone (`0.739`) lowers `film eyeL` `archShare` below base (`0.693`); only their combination lowers it (`0.667`).
