# B6457 (3) — Forecast Before Read-Only File Run (Tip `0743e0b4`)

Forecast pushed BEFORE running any script. By file alone, no trial, no head file changed, no draw.

## (3)(a) Lower-Lip Rim Per-Shape Table & Least `sal_laughLowerRow` Weight (`0743e0b4` Film, `F1.03` Peak)

- **Places**: the three interior break x-columns from `a2625090e`: `x = -18.0 mm`, `-13.0 mm`, and `+0.5 mm`.
- **Method**: For each place, take the exact front lower-lip rim vertex/triangle at `F1.03` peak and list every active laugh morph target's exact `w * dY` contribution in mm (`>= 0.01 mm`), summing to `net dY`. Then compute by exact linear sum the least weight `w_min` of `sal_laughLowerRow` at which `lipCrest(x) <= teethTop(x)` at all three places (naming no value for placing).
- **Forecast**:
  - `x = -18.0 mm` and `x = +0.5 mm` already clear by `w = 0.75` (`-0.56` and `-0.38 mm`); `x = -13.0 mm` is the binding place (`+1.00 mm` at `0.50`, `+0.35 mm` at `0.75`, slope `-2.60 mm` per `+1.00` weight).
  - By linear sum, `w_min` will fall at approximately **`0.88–0.90`** (`0.75 + 0.35 / 2.60 ≈ 0.885`).
  - Only `mouthShrugLower` (`+0.87 mm` at `+0.5 mm`, `+0.31 mm` at `-13.0 mm`, `0.00 mm` at `-18.0 mm`) lifts the rim; `jawOpen`, `mouthLowerDownLeft/Right`, `mouthSmileLeft/Right`, and `mouthFrownLeft/Right` pull it down.

## (3)(b) Why Rough Right Eye at `F1.03` Hold Stands `1.351 mm` Under Film (`6.767` vs `8.118 mm`)

- **Method**: Compare the right-eye pupil-column (`x = ecx_R`) upper skin rim and lower skin rim between `0743e0b4` film and rough:
  1. Rest opening difference: `12.626 - 13.218 = -0.592 mm`.
  2. Per-shape `+Y` move of the upper rim (`dY_up`) and lower rim (`dY_lo`), and their opening effect `dOpen = dY_up - dY_lo`, for every active shape in `LAUGH_MIX_BY_MAN.Sal.hold` on film vs rough.
- **Forecast**:
  - From `a2625090e`, film R upper rim rises `+1.48 mm` (`4.43 -> 5.91 mm`) while rough R upper rim rises only `+0.22 mm` (`3.80 -> 4.02 mm`) — a **`~-1.26 mm`** upper-rim divergence on rough vs film, partially offset by rough's lower rim rising `~0.49 mm` less than film (`+6.09` vs `+6.58 mm`, `+0.49 mm` to opening), giving `-0.592 - 1.26 + 0.49 ≈ -1.35 mm`.
  - The upper-rim divergence is expected to come primarily from `cheekSquintRight` (`0.60`), `browOuterUpRight` (`0.11`), `browInnerUp` (`0.12`), `mouthSmileRight` (`0.78`), or `sal_laughUpperLip` (`0.65`) lifting the film upper-lid rim more than rough's.
