# B6430 (4) — Read-Only Colour-Rule (`R - B < 35`) Results on m531 Close Rows

Forecast pushed first at `f69fb07d4`. Read-only measurement on `notes/b6378_sal_b2735_trial2_blind_sheet.png` (`m531`, `759406f28`); nothing drawn.

## Rest Close Stills of the Tip (`0743e0b4`) at `320x240`

- **None held** at `320x240` for the tip's (`0743e0b4`) two heads (older kept rest stills under `/dev/shm/brandon_sal/` are `960x540` rough from `b6114` and `440x320` film from `b6206`, neither from `0743e0b4` at `320x240`). Per B6430 (4), nothing was drawn.

## Six Close Rows of m531 (Both Cells, Both Eyes)

For each cell (`320x240`): `IODpx` is the Euclidean distance between the viewer-left (anatomical `R`) and viewer-right (anatomical `L`) pupil middles; `run` is the longest unbroken vertical run of pixels with `R - B < 35` in the integer column through each pupil's middle; `sc94 = run * 94 / IODpx`; `rdr` is the depth-reader's value (`expr.heightMm * 94 / iodMm`) for that head, line, tier, and eye.

| Row | Cell | Tier | Line | Head | `IODpx` | `R` pupil `(x,y)` | `R` run (px) | `R` `sc94` | `R` `rdr` | `L` pupil `(x,y)` | `L` run (px) | `L` `sc94` | `L` `rdr` |
|---:|:---:|:---|:---|:---|---:|:---|---:|---:|---:|:---|---:|---:|---:|
| 3 | A | film | D2.10 | base | `80.72` | `(156.9, 55.9)` `x=157` | `4` (`y=54..57`) | `4.66` | `7.39` | `(237.2, 63.4)` `x=237` | `3` (`y=62..64`) | `3.49` | `5.69` |
| 3 | B | film | D2.10 | base | `80.72` | `(156.9, 55.9)` `x=157` | `4` (`y=54..57`) | `4.66` | `7.39` | `(237.2, 63.4)` `x=237` | `3` (`y=62..64`) | `3.49` | `5.69` |
| 4 | A | rough | F1.03 | trial2 | `84.16` | `(113.6, 63.0)` `x=114` | `5` (`y=61..65`) | `5.58` | `6.63` | `(197.8, 62.2)` `x=198` | `5` (`y=60..64`) | `5.58` | `6.63` |
| 4 | B | rough | F1.03 | base | `84.16` | `(113.6, 63.0)` `x=114` | `5` (`y=61..65`) | `5.58` | `7.19` | `(197.8, 62.2)` `x=198` | `5` (`y=60..64`) | `5.58` | `7.74` |
| 5 | A | rough | F1.03 | base | `84.16` | `(113.6, 63.0)` `x=114` | `5` (`y=61..65`) | `5.58` | `7.19` | `(197.8, 62.2)` `x=198` | `5` (`y=60..64`) | `5.58` | `7.74` |
| 5 | B | rough | F1.03 | trial2 | `84.16` | `(113.6, 63.0)` `x=114` | `5` (`y=61..65`) | `5.58` | `6.63` | `(197.8, 62.2)` `x=198` | `5` (`y=60..64`) | `5.58` | `6.63` |
| 8 | A | film | D2.10 | base | `80.72` | `(156.9, 55.9)` `x=157` | `4` (`y=54..57`) | `4.66` | `7.39` | `(237.2, 63.4)` `x=237` | `3` (`y=62..64`) | `3.49` | `5.69` |
| 8 | B | film | D2.10 | trial2 | `80.72` | `(156.9, 55.9)` `x=157` | `4` (`y=54..57`) | `4.66` | `6.26` | `(237.2, 63.4)` `x=237` | `3` (`y=62..64`) | `3.49` | `5.12` |
| 9 | A | rough | D2.10 | trial2 | `80.96` | `(156.8, 55.7)` `x=157` | `4` (`y=54..57`) | `4.64` | `6.08` | `(237.3, 63.5)` `x=237` | `4` (`y=62..65`) | `4.64` | `5.53` |
| 9 | B | rough | D2.10 | base | `80.96` | `(156.8, 55.7)` `x=157` | `4` (`y=54..57`) | `4.64` | `6.63` | `(237.3, 63.5)` `x=237` | `4` (`y=62..65`) | `4.64` | `6.63` |
| 10 | A | film | F1.03 | trial2 | `83.97` | `(113.7, 62.9)` `x=114` | `5` (`y=61..65`) | `5.60` | `6.82` | `(197.6, 62.3)` `x=198` | `5` (`y=60..64`) | `5.60` | `6.82` |
| 10 | B | film | F1.03 | base | `83.97` | `(113.7, 62.9)` `x=114` | `5` (`y=61..65`) | `5.60` | `9.10` | `(197.6, 62.3)` `x=198` | `5` (`y=60..64`) | `5.60` | `7.96` |

## Findings vs Forecast

- **Controls match forecast**: Row 3 A == Row 3 B (`0.00 px`), Row 4 A == Row 5 B and Row 4 B == Row 5 A (`0.00 px`).
- **IOD matches forecast**: `80.72–84.16 px` across all 12 cells (forecast `60–85 px`).
- **Why `R - B < 35` reads shorter than the depth reader (`-0.89` to `-3.50 px`) and reads identically for Base vs Trial 2**: in the column through the pupil's middle (`Row 10 Eye R x=114` checked pixel-by-pixel), Sal's warm-lit brown iris above the pupil (`y=57..60`) has `R - B = 77..107` (well above `35`), so `R - B < 35` counts **only the dark neutral pupil core** (`y=61..65`, `R - B = 0..25`, `5 px` on `F1.03`, `3–4 px` on `D2.10`). Trial 2's `1–2 px` upper-lid drop (`y=57..59` in Row 10) moves over the brown iris (`R - B >= 77`), leaving the `R - B < 35` pupil run unchanged.
