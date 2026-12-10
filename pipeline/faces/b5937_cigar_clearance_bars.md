# B5937 (3) Sal Cigar Upper-Teeth Clearance Bars (Committed Before Any Shift)

Parent commit (red-first baseline): `f88363a06c343e6a81fdd4435952578d9cdbf4c6` (`extraJawYM: -0.0050`, `extraJawXM: 0`).

## 1. 3D Clearance Bar (`tests/faces.sal-cigar-upper-teeth-clearance.test.ts`)
- Measured on `public/assets/men/sal-head.{film,rough}.glb` at `smile` (`body: { smile: 1 }`) and `laugh` peak (`F1.03` speaking + `body.laugh.open = 1`).
- Metric: signed 3D clearance (mm) from every front visible upper-tooth vertex (`_part === 1`, head-local `Z >= 25 mm`) to the cigar barrel capsule (principal axis + 90th-percentile barrel radius `~13.7 mm`); full-arch `_part === 1` clearance (including hidden back molars `Z < 25 mm`) is printed alongside for completeness.
- Bar: front upper-tooth clearance **`>= +0.50 mm`** and **`0`** front upper-tooth vertices inside the cigar barrel on BOTH `film` and `rough` at BOTH `smile` and `laugh` peak.

## 2. Drawn Upper-Tooth-to-Cigar Touch Bar (`pipeline/faces/measure_b5937_cigar_tooth_touch.py`)
- Measured on `640x640` close renders (`film` and `rough` at `smile` and `laugh` peak, mouth ROI `x=260..440, y=435..490`) beside the sheet's copy of approved picture F1 (`CROP_LAUGH = (1352, 0, 2248, 896)` resized to `640x640`, mouth ROI `x=255..405, y=360..405`).
- Shared connected-component pixel classifier (identical for renders and F1 copy):
  - Upper tooth: `lum >= 100, B >= 78, (R - G) <= 40, (G - B) <= 42`, 4-connected components `>= 25 px` with centroid left of cigar centroid and in upper 65% of mouth ROI.
  - Cigar barrel: `lum in [18, 98], R >= 28, G <= 86, B <= 52, (R - B) >= 20, (R - G) in [16, 53], (G - B) >= 8`, largest 4-connected component `>= 100 px`.
  - Touch count: upper-tooth pixels 8-adjacent to at least one cigar-barrel pixel.
- Bar: **`<= 12 px`** on BOTH `film` and `rough` at BOTH `smile` and `laugh` peak (matching F1 approved copy's own count of `12 px`).

## 3. Rest Invariance & Lip-Gap Regression Guards
- Rest face (`jawOpen = 0`): **`0 px`** difference vs `f88363a06` on both `film` and `rough`.
- `tests/faces.sal-laugh-cigar-lip-gap.browser.test.ts`: remains green on both `film` and `rough`.
- `tests/faces.sal-cigar-b5539-ease.test.ts`: remains green on both `film` and `rough`.

## 4. Blind Sheet Controls & Pairing (`pipeline/faces/compose_b5937_sal_cigar_sheet.py`)
- Both controls included: 1 same-picture-twice row + 1 sides-changed repeat on a differing row.
- Smile rows paired with F1's open-mouth smile/laugh panel (`CROP_LAUGH = (1352, 0, 2248, 896)`), fixing `4ebeb2971`'s pairing fault.
