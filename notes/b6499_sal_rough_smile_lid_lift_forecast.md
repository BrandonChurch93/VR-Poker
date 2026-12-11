# B6499 — Pre-Run Forecast: Rough vs Film `mouthSmileLeft`/`mouthSmileRight` Lid Lift (`0743e0b4`)

Pushed before running read-only file measurements on `0743e0b4`. By file alone, no make, no draw, nothing changed, placed, or offered.

## Forecast

1. **Numbers in mm and px@94 (`film: 1.1375 px/mm`, `rough: 1.1057 px/mm`)**:
   - At the right pupil column (`x = ecx_R`), from B6457 (3)(b) skin rim-to-rim (`_PART == 0`), `mouthSmileRight` at `w = 1.0` is forecast at **`-5.73 mm` (`-6.52 px`)** on film (`Up +1.19 mm`, `Lo +6.93 mm`) and **`-6.80 mm` (`-7.52 px`)** on rough (`Up 0.00 mm`, `Lo +6.80 mm`).
   - We will measure both **geometric skin rim-to-rim** (`_PART == 0` at `x = ecx_L, ecx_R`) and **eyeball-visible / Z-projected opening** at `w = 1.0` and `w = 0.78` (`F1.03` peak) on both eyes and both tiers to confirm or correct the faces' owner's `5.45 / 7.07 px` (rough) vs `2.40 / 1.90 px` (film) figures and identify why the two measures diverge (if they do).
2. **Classification (`known and by design` / `known and a fault` / `not known`)**:
   - Will inspect git history of `mouthSmileLeft`/`mouthSmileRight` on both GLBs to classify rough's larger closure accurately with exact commit hashes.
3. **Side effects of trimming rough's lower-lid lift by `1.17 / 1.18 px` (`~1.06 / 1.07 mm`) at `w = 1.0`**:
   - Forecast: affects the infraorbital roll under the eye and adjacent cheek transition (shelf/flattening if tight, or cheek-lift loss if wide), and risks moving `B2814/B2844` lower-lid arch/corner rows (`tests/head.sal-b2814-l75-lid-split.test.ts`), `minLowerLidFrac` (`0.21`) / `minCheekLiftIod` (`0.0139`) in `tests/faces.laugh-squeeze.test.ts`, and `F1.03`/`D2.10` eye-opening/smile-scowl rows.
4. **Bearing of film `mouthSmileRight` `+1.196 mm` upper-lid lift (`f89b5ffd8a`)**:
   - Forecast: **bears directly** — film's `+1.196 mm` (`+1.36 px @ 94`) upper-lid lift at `w = 1.0` (`+1.06 px` at `w = 0.78`) reduces film's right-eye closure relative to rough (`0.000 mm` upper-lid lift).
