# B6184 (8) Paper: `NOT MET (B2844)` — Film Lower-Lid Line Spread at `F1.03` Frame 124

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-film-b2844-lower-lid` (cut from `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`)
Target row: `tests/head.sal-b2814-l75-lid-split.test.ts:186` (`it.fails` — `NOT MET (B2844)`):
> "at F1.03 frame 124 on film the lower lid line at each eye spreads no more than 0.60 px about its own straight (readers measured 1.42 px at viewer-left eye)"

## Cause by Files (`0743e0b4e` `public/assets/men/sal-head.film.glb`, `5,451,236 B`)
At `F1.03` frame 124 (`mouthSmileLeft = 0.78`, `mouthSmileRight = 0.78`, `cheekSquintLeft = 0.60`, `cheekSquintRight = 0.60`), `tests/head.sal-b2814-l75-lid-split.test.ts` measures the RMS vertical deviation (`spreadPx`, at `2.0117 px/mm`) of all `36` boundary vertices on each lower-lid rim (`_PART = 0`, `|x - ec.x| < 16 mm`, `y in [ec.y - 15 mm, ec.y - 0.5 mm]`, `z > ec.z`) from the straight line joining the two endpoints (`lowRim[0]` to `lowRim[35]`):

- **Current read on `0743e0b4e`**:
  - `film R` (viewer-left, `n = 36`): `spreadPx = 3.035 px` (bar `<= 0.60 px`; rest `8.291 px`).
  - `film L` (viewer-right, `n = 36`): `spreadPx = 2.437 px` (bar `<= 0.60 px`; rest `7.338 px`).

- **Two distinct geometric causes in `mouthSmileRight` / `mouthSmileLeft` and `cheekSquintRight` / `cheekSquintLeft`**:
  1. **Front-vs-back lid-margin vertical shear (`1.2 to 1.6 mm`)**: The `36` boundary vertices on each lower lid are `18` paired vertices (`0.4500 mm` apart in Z at rest, e.g. `(6660, 6661)`, `(6682, 6683)`, `(6642, 6643)` on `R`; `(6572, 6573)`, `(6598, 6599)` on `L`), representing the front and back boundary edges of the `0.45 mm` lower-lid margin. In `mouthSmileRight`/`mouthSmileLeft`, the front loop rises `1.20 to 1.60 mm` higher in Y than its paired back-loop vertex (`2.4 to 3.2 px` vertical split between paired margin edges).
  2. **S-wave / double-dip along the lower-lid span**: Even along the front loop alone on `film R`, `y - ec.y` dips to `-4.44 mm` (`dPx = -3.19 to -3.34 px`) at `x = -12..-8.5 mm`, arches up to `-1.88 mm` (`dPx = +0.74 px`) at `x = +0.87 mm`, and dips again to `-3.21 mm` (`dPx = -2.71 px`) at `x = +9.36 mm` (similarly on `film L`: `+2.45 px` at `x = -2.26 mm` vs `-3.06 px` at `x = +10.37 mm`).

## Proposed Minimal Mend (Pending Lead's GO — No Make Yet)
- Adjust ONLY the `Y` morph deltas of `mouthSmileRight` / `mouthSmileLeft` (and, if needed to keep `D2.10` open gap `>= 9.5 px`, smooth falloff onto adjacent `_PART = 0` lower-lid skin rings) on `public/assets/men/sal-head.film.glb`:
  - Lock each paired front/back lower-lid margin vertex to the same vertical (`Y`) morph lift so the `0.45 mm` eyelid margin stays level instead of shearing `1.2..1.6 mm`.
  - Smooth the `Y` profile of the `36` lower-lid rim vertices at `F1.03` onto the straight chord between the two endpoints (`lowRim[0]`, `lowRim[35]`), blended smoothly into 2–3 surrounding `_PART = 0` skin rings so no step or crease forms below the lid.
- Rest `POSITION` stays untouched; `_PART 1..5` untouched; `0` new vertices, `0` new triangles; file size stays `5,451,236 B` (`+0 B`, well under `9,500,000 B` cap).

## Bars
1. **Target bar (`B2844`)**: `film R` and `film L` `spreadPx <= 0.60 px` at `F1.03` frame 124 (target `<= 0.35 px` on both eyes).
2. **Existing `B2814 (1)` bars in `tests/head.sal-b2814-l75-lid-split.test.ts`**:
   - `F1.03` arch stays in `[-1.0, +0.5] px` on both `R` and `L`.
   - `F1.03` corners stay within `1.0 px` (`>= -1.0 px`) of `d568e754a` (`BASE_END_Y_M`).
   - `D2.10` f35 squeeze holds `>= 9.5 px` 3D rim gap on both `R` and `L`.
3. **Adjacent film-head geometry & parity bars**: all existing unit tests reading `sal-head.film.glb` (under-eye ridges `b3384`, lid-edge-and-glint, rough-shape-parity, brow-clearance `b2611`, jaw-open-parity, lip-rim, etc.) hold with zero new reds.
4. **Scope & budget**: `sal-head.film.glb` stays `5,451,236 B` (`+0 B`); `0` new verts/tris; `_PART 1..5` untouched; `tests/head.sal-b2814-l75-lid-split.test.ts` stays untouched until the lead rules on lifting `it.fails`.
5. **Forecast sha256 pin row (untouched)**: `tests/head.sal-b4038-laugh-lower-row.test.ts` (`pipeline/mouth/built/sal.laughstrip.json` pins `sal-head.film.glb` sha256 — owned by the mouth-inside builder; geometry at the mouth/teeth is untouched).

## Disk Forecast (Before Any Make)
- Current `/` free: `1,239 MB` (hard floor `1,200 MB`, run-low floor `1,225 MB`).
- Note before committing any `5.45 MB` GLB on scratch: a new git blob of `sal-head.film.glb` compressed in `.git/objects` will cost `~3 to 4 MB` on `/` (forecast root low `~1,234 MB`, above `1,225 MB` floor). No make or draw will run without checking `df -m /` first and verifying the forecast low stays `>= 1,225 MB`.
