# B6448 (3) — Read-Only Geometry Results on Tip `0743e0b4` (Lid Opening & Lower-Lip Rim)

Forecast pushed first at `fd6753e9f`. Read-only, by file and by sum, nothing drawn, no head file changed.

## (3)(a) Pupil-Column Lid Opening by File Alone (`0743e0b4`, Upper Rim to Lower Rim Along Head's `+Y`)

Exact skin (`_PART == 0`) upper-rim to lower-rim gap along the head's own `+Y` at the eyeball center column `x = ecx` in front of the eye sphere, converted to px at `94 px` IOD on the head's forward line (`openMm * 94 / iodMm`), beside the depth reader (`0.5 mm` grid):

| Tier (`iodMm`, `px/mm`) | Pose | Eye | `yLower` (mm) | `yUpper` (mm) | Geom Opening (mm) | Geom `px @ 94` | Depth Reader (mm / `px @ 94`) |
|:---|:---|:---:|---:|---:|---:|---:|:---|
| Film (`82.639`, `1.1375`) | Rest | L | `-8.19` | `+5.10` | **`13.289`** | **`15.12`** | `13.00` / `14.79` |
| Film (`82.639`, `1.1375`) | Rest | R | `-8.79` | `+4.43` | **`13.218`** | **`15.04`** | `13.00` / `14.79` |
| Film (`82.639`, `1.1375`) | `F1.03` hold | L | `-2.36` | `+5.15` | **`7.512`** | **`8.54`** | `7.00` / `7.96` |
| Film (`82.639`, `1.1375`) | `F1.03` hold | R | `-2.21` | `+5.91` | **`8.118`** | **`9.23`** | `8.00` / `9.10` |
| Film (`82.639`, `1.1375`) | `F1.03` peak (`tick=224`) | L | `-2.36` | `+5.15` | `7.516` | `8.55` | `7.00` / `7.96` |
| Film (`82.639`, `1.1375`) | `F1.03` peak (`tick=224`) | R | `-2.21` | `+5.91` | `8.123` | `9.24` | `8.00` / `9.10` |
| Rough (`85.017`, `1.1057`) | Rest | L | `-8.05` | `+4.53` | **`12.580`** | **`13.91`** | `12.00` / `13.27` |
| Rough (`85.017`, `1.1057`) | Rest | R | `-8.83` | `+3.80` | **`12.626`** | **`13.96`** | `12.00` / `13.27` |
| Rough (`85.017`, `1.1057`) | `F1.03` hold | L | `-3.00` | `+4.58` | **`7.587`** | **`8.39`** | `7.00` / `7.74` |
| Rough (`85.017`, `1.1057`) | `F1.03` hold | R | `-2.74` | `+4.02` | **`6.767`** | **`7.48`** | `6.50` / `7.19` |
| Rough (`85.017`, `1.1057`) | `F1.03` peak (`tick=224`) | L | `-2.99` | `+4.60` | `7.590` | `8.39` | `7.00` / `7.74` |
| Rough (`85.017`, `1.1057`) | `F1.03` peak (`tick=224`) | R | `-2.74` | `+4.08` | `6.821` | `7.54` | `6.50` / `7.19` |

## (3)(b) B6447 (1) — Lower-Lip Rim Over Lower Teeth Row on `0743e0b4` Film (`F1.03` Peak)

Found, not mended; no trial. Across the interior of the lower teeth arch (`x in [-22, +22] mm`, `0.5 mm` columns), the front lower-lip skin (`_PART == 0`) stands above the `teeth_lower` (`_PART == 2`) top edge (`over = lipCrest - teethTop > 0`) at **three places** with `sal_laughLowerRow = 0.50` (plus the far-left arch corner `x <= -22.5 mm`, peaking `+1.06 mm` at `x = -25.0 mm`):

| Place (`x` span, peak `x`) | `@ 0.50` `over` (mm) (`lipCrest` vs `teethTop`) | `@ 0.75` `over` (mm) (`lipCrest` vs `teethTop`) | Nearest Rim Vertex `restY -> peakY` (`net dY`) |
|:---|---:|---:|:---|
| 1. `x = -18.5..-18.0 mm` (peak `-18.0`) | **`+0.07`** (`-88.61` vs `-88.68`) | **`-0.56`** (`-88.61` vs `-88.05`, cleared) | `v=5961`: `-80.40 -> -88.92` (`-8.52 mm`) |
| 2. `x = -14.0..-13.0 mm` (peak `-13.0`) | **`+1.00`** (`-88.27` vs `-89.27`) | **`+0.35`** (`-88.27` vs `-88.61`, still over) | `v=5986`: `-80.44 -> -88.15` (`-7.71 mm`) |
| 3. `x = +0.5..+1.0 mm` (peak `+0.5`) | **`+0.54`** (`-87.38` vs `-87.92`) | **`-0.38`** (`-87.38` vs `-87.00`, cleared) | `v=5517`: `-81.01 -> -87.37` (`-6.36 mm`) |

### Which Shape Lifts the Rim There (Laugh Shapes vs Rest Form)

- **Not the rest form**: at rest, the center lower-lip rim (`x = +0.5 mm`, `restY = -81.01 mm`) sits **`0.57 mm` lower** than the flanks (`x = -13.0 mm`, `-80.44 mm`; `x = -18.0 mm`, `-80.40 mm`).
- **The laugh's own shapes** create the center lip hump (`+1.0 mm` higher at `x = +0.5..+3.5 mm` than the flanks) and leave the rim high over the inter-tooth dips:
  - At **`x = +0.5 mm` (`v=5517`)**: **`mouthShrugLower` (`w = 0.60`)** lifts the rim **`+0.87 mm`** (the only positive contributor there), while `jawOpen` (`-3.33`), `mouthLowerDownLeft/Right` (`-0.98 / -0.95`), `mouthSmileLeft/Right` (`-0.96 / -0.86`), and `mouthFrownRight/Left` (`-0.10 / -0.06`) pull it down only `-6.36 mm` net (vs `-7.71 mm` at `-13.0 mm` and `-8.52 mm` at `-18.0 mm`).
  - At **`x = -13.0 mm` (`v=5986`)**: **`mouthShrugLower`** lifts **`+0.31 mm`** (`jawOpen -3.16`, `mouthLowerDownRight -2.00`, `mouthSmileRight -1.59`, `mouthFrownRight -0.66`, `mouthSmileLeft -0.28`, `mouthLowerDownLeft -0.26`, `mouthFrownLeft -0.07`); the `+1.00 mm` overhang combines that rim height with the deep inter-tooth notch (`teethTop = -89.27 mm`).
  - At **`x = -18.0 mm` (`v=5961`)**: `mouthShrugLower = 0.00 mm` (`jawOpen -3.09`, `mouthLowerDownRight -2.36`, `mouthSmileRight -1.73`, `mouthFrownRight -1.06`); the small `+0.07 mm` overhang is where the lower teeth top dips to `-88.68 mm`.
- All results fall inside the pre-run forecast (`fd6753e9f`).
