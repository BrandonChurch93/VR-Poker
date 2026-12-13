# B7481 (5) Paper — Vince `A`/`C` Shapes, Upper-Lip Split Share, Sample-Place Check & Other Faces

- Status: **BY FILE AND KEPT PRINT ONLY, ZERO STARTS** (`STATED`).
- Base tree: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`src/`, `tests/`, and all head/mouth files untouched).
- Own branch `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Files read on `0743e0b4`:
  - `src/faces/live.ts` (sha256 `b6e2ac608cd8b3ca38437eecb8d9ac595a12b3db0241e7a975ba43e830bdf0b5`, lines `850–890`, `1110–1139`)
  - `src/faces/face.ts` (sha256 `962349ee503ae47e081c2fe84336a44434099808b4bdb531ceb76c0c125c79b2`, lines `168–281`)
  - `src/faces/laugh-sound.ts` (lines `87–148`)
  - `tools/b7472_reader_split_diag.ts` on `a1bb430a62b7684fbd4ebcdf1d9b0dd96b110df9` (sha256 `0980d564e55a22a8616671b6ffdcd524c1f61cc00d9105138deecb25626305f9`, lines `16–46`, `147–170`)

## (a) Shapes Laid at `A` and at `C`, Weights, and Which Move the Upper Lip's Read Places

- At `A` (`tick = 124`, `startTick = 100`, `tSec = 0.8 s` inside burst `[0.2, 1.5]`, `level30 = -8 dB`, so `ls.hold = 1.0`, `ls.jaw = 1.0`, `laughSoundActive = true`; `MEASURED` by file read):
  - `mouthSmileLeft`: `1.00`, `mouthSmileRight`: `1.00`
  - `browInnerUp`: `0.90`
  - `eyeSquintLeft`: `0.57` (`0.37` hold + `0.20` pulse), `eyeSquintRight`: `0.57` (`0.37` + `0.20`)
  - `cheekSquintLeft`: `0.50` (`0.32` hold + `0.18` pulse), `cheekSquintRight`: `0.50` (`0.32` + `0.18`)
  - `mouthStretchLeft`: `0.45`, `mouthStretchRight`: `0.45`
  - `jawOpen`: `0.36`
  - `mouthLowerDownLeft`: `0.20`, `mouthLowerDownRight`: `0.20`
  - `mouthUpperUpLeft`: `0.14`, `mouthUpperUpRight`: `0.14`
  - `noseSneerLeft`: `0.11`, `noseSneerRight`: `0.11`
  - Live gaze/lid shapes from `faceAt` (`eyeLook*`, `eyeBlink*` via `lookAtTick`, `blinkAt`, `applyLidRule` at `seed = 1987, tick = 124`): exact numeric weights `NOT READ` by kept print.
- At `C` (`tools/b7472_reader_split_diag.ts:40-46`, `MEASURED` by file read): same as `A` on all shapes except five weights:
  - `jawOpen`: `0.32` (was `0.36`)
  - `mouthLowerDownLeft`: `0.40`, `mouthLowerDownRight`: `0.40` (were `0.20`)
  - `mouthUpperUpLeft`: `0.28`, `mouthUpperUpRight`: `0.28` (were `0.14`)
- Which of those shapes move the upper lip's read places: **`NOT READ` by name** for every individual shape on `vince-head.film.glb` and `vince-head.rough.glb`. (Kept B7478 print shows only that the combined `A -> C` delta moves the proposed upper-lip average by `+1.95 mm` on `film` vs `+1.90 mm` on `rough`, within `0.05 mm`, so the `1.84 mm` tier split is already present in `A`.)

## (b) Per-Shape Share of the `1.84–1.89 mm` Split

- Does the kept print give each shape's share of the `1.84` to `1.89 mm`? **NO** (`MEASURED` — B7478 printed only the combined `A` and `C` upper-lip deltas).
- On paper only, the ONE start that would (NOT written, NOT run):
  - Script (outside `tests/` and `src/`): `tools/b7481_vince_upper_lip_per_shape.ts`.
  - Command: `timeout 3 ./node_modules/.bin/tsx tools/b7481_vince_upper_lip_per_shape.ts`.
  - Process count: **`1` process** (unit alone, no page, no browser, loads `vince-head.film.glb` and `vince-head.rough.glb` once, writes nothing).
  - Timing forecast (`STATED`): low **`0.4 s`**, high **`2.4 s`**, bound (25% over high) **`3.0 s`** (`<= 60 s`).
  - What it gives: every non-zero shape's linear `dy` contribution (mm and IOD) at its `A` and `C` weights on the 10 upper-lip `x = 0` samples for `film` and `rough`, its exact `film - rough` share (mm) of the `1.84`/`1.89 mm` split, and each tier's `ecy`, `uRestY`, `lRestY`, and 10 sample `(y, z)` coordinates.
  - What it cannot give (`STATED`): why Vince's `film` and `rough` GLB morph targets were built differently in the head pipeline; whether the tiers may differ by `1.84–1.89 mm` or which tier's morph is intended (the lead's ruling after Vince's head builder responds); or any visual judgment on a rendered still.

## (c) Whether the 10 Upper-Lip Read Places Are the Same Places on the Face on Both Tiers

- **`NOT READ`** (`MEASURED` by file read of `tools/b7472_reader_split_diag.ts:147-170`): each tier's 10 samples span `[uRestY + 5 mm, uRestY + 14 mm]` at `x = 0`, where `uRestY` is taken independently per tier from discrete `uFront` vertices (`Math.min`) and was not printed in the B7478 output, so whether `uRestY` (and hence the 10 sample heights) coincides on `film` and `rough` is `NOT READ`.

## (d) Any Other Face Showing the Same Tier Difference by Kept Print (One Line)

- **`NOT READ`** under the proposed reader's upper-lip separation for any face other than `A` and `C` (B7374's 18-row Vince laugh grid showed a ~`0.028 IOD` total `dMouthOpenIod` split under the present reader across all 18 rows without separating upper lip from lower lip or reader rows from GLB shapes; all non-Vince-laugh faces are `NOT READ`).
