# B6430 (4) — Forecast Before Read-Only Colour-Rule Measurement of m531 Close Rows

Forecast pushed BEFORE running any measurement script. Read-only, one process, nothing drawn.

## Scope & Inputs

- Source image: `notes/b6378_sal_b2735_trial2_blind_sheet.png` (`m531`, commit `759406f28`), exact cell boxes (`CELL_W=320, CELL_H=240, LABEL_W=84, PAD=12, HEADER_H=36`, `xA=96`, `xB=428`, `y(row) = 36 + (row - 1) * 252`).
- Six close rows measured (both cells A and B, both eyes L and R; 12 cells, 24 eye columns):
  - Row 3: `film D2.10 close` (same-twice control: A = base `0743e0b4`, B = base `0743e0b4`)
  - Row 4: `rough F1.03 close` (A = Trial 2 `9187458c5`, B = base `0743e0b4`)
  - Row 5: `rough F1.03 close` (swapped-repeat control: A = base `0743e0b4`, B = Trial 2 `9187458c5`)
  - Row 8: `film D2.10 close` (A = base `0743e0b4`, B = Trial 2 `9187458c5`)
  - Row 9: `rough D2.10 close` (A = Trial 2 `9187458c5`, B = base `0743e0b4`)
  - Row 10: `film F1.03 close` (A = Trial 2 `9187458c5`, B = base `0743e0b4`)
- Rest close stills of the tip's (`0743e0b4`) two heads at `320x240`: **none held** (older kept rest stills in `/dev/shm/brandon_sal/` are `960x540` rough from `b6114` and `440x320` film from `b6206`, neither from `0743e0b4` at `320x240`). Per B6430 (4), nothing will be drawn.

## Method (One Read-Only Python Process)

1. For each of the 12 `320x240` close cells, locate the viewer-left (`R` anatomical) and viewer-right (`L` anatomical) pupil middles inside their respective eye windows using the darkest pupil-core centroid, and compute `iod_px = hypot(x2 - x1, y2 - y1)`.
2. In the vertical column `x = round(x_eye)` through each pupil's middle (bounded to the eye vertical band around `y_eye` so hair/cigar/background cannot merge in), compute the longest unbroken vertical run of pixels with `R - B < 35`.
3. Scale each run to `iod = 94 px`: `scaled_px = run_px * 94 / iod_px`.
4. Print beside each the depth-reader's own value (`expr.heightMm * 94 / iodMm`) for that head, line, and tier.

## Forecast (Pre-Run)

- **Controls**:
  - Row 3 A == Row 3 B identically (`0.00 px` difference).
  - Row 4 A == Row 5 B and Row 4 B == Row 5 A identically (`0.00 px` difference).
- **Inter-pupil distance (`iod_px`)**: approximately `60–85 px` in the `320x240` close cells, consistent across base and Trial 2 within `<= 1 px`.
- **Colour-rule run scaled to `94 px` IOD vs depth reader**:
  - Depth-reader values (`px` at `94 px` IOD):
    - `film F1.03`: base `7.96 L / 9.10 R`, Trial 2 `6.82 L / 6.82 R`
    - `film D2.10`: base `5.69 L / 7.39 R`, Trial 2 `5.12 L / 6.26 R`
    - `rough F1.03`: base `7.74 L / 7.19 R`, Trial 2 `6.63 L / 6.63 R`
    - `rough D2.10`: base `6.63 L / 6.63 R`, Trial 2 `5.53 L / 6.08 R`
  - Forecast: colour-rule scaled runs will fall around **`5–11 px`** (within roughly `-2 px` to `+2.5 px` of the depth-reader numbers depending on whether shadowed upper-lash pixels satisfy `R - B < 35` or warm-lit sclera pixels exceed `R - B = 35`), with Trial 2 reading **`0 to 2 px` shorter** than base in each matched `(tier, line, eye)` pair.
