# B6291 (3): Skin-Only Readback Plan & Forecast for `tests/world.sal.sockets.test.ts`

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-sockets-b1900-paper`
Standing test file (`tests/world.sal.sockets.test.ts`): untouched (no bar moved, reworded, skipped, or pinned).

## 1. How Skin Pixels Are Separated from Brow Hair (Named Before Running)
Both rules are evaluated on the exact `640x640` `eyes` camera stills used by `tests/world.sal.sockets.test.ts` at `strength = 0.24` (`base`) and `strength = 0.36` (`lifted`), inside the exact boxes `sockL [155, 210, 240, 238]` (`2,380 px`) and `sockR [390, 210, 475, 238]` (`2,380 px`), against `cheek [160, 340, 250, 405]` (`5,850 px`, all pixels).

1. **Primary rule — luminance cut (`L* >= 35.0` on the `0.24` baseline still)**:
   - Compute CIELAB `L*` per pixel on the `0.24` still (using the exact `srgbToLin` / `fLab` math of `tests/world.sal.sockets.test.ts`).
   - Keep pixels with `L* >= 35.0` on the `0.24` still, and apply that exact pixel mask to both `0.24` and `0.36` stills so `d = lifted.L - base.L` compares identical pixel sets.
   - Rationale: dark reddish-brown brow hair sits in `L* ~ 8..32`; brow-to-lid socket skin sits above `L* = 35`.
   - Count of kept pixels per box will be printed alongside `L`, `lifted L`, `d`, `sd`, `dh`.
2. **Secondary rule — fixed lower pixel strip (`y in [224, 238)`, bottom 14 of 28 rows)**:
   - Pure geometric row cut (`85 x 14 = 1,190 px` per box, `50.0%` of each box), no luminance threshold, reported beside the primary rule so both separation methods can be compared directly.

## 2. Forecast (Written Before the Read-Only Run)
- **Kept pixel count (`L* >= 35.0`)**: roughly `700–1,400 px` of `2,380 px` per box (~`30–60%`), matching the visual fraction of skin vs brow hair in the 4x nearest crops.
- **Base `0743e0b4e` on skin alone**:
  - `base L*` and `lifted L*` will rise by ~`15–25` units compared to whole-box means.
  - `d = lifted L* - base L*` will stay `>= 3.0` (and likely rise on `film sockL`, where whole-box `d` was `+2.60`).
  - `sd(L*)` will drop (likely below `12.0`) because dark brow hair vs lit skin variance is removed from the box.
  - `dh` vs cheek will drop sharply from `3.85..7.64 deg` down toward `0.5..3.5 deg` on both tiers.
- **Trial 1 (`318a9a61` rough / `117bcb2a` film) on skin alone**:
  - Because Trial 1 rotated the skin strip yellow-ochre to offset dark reddish-brown brow hair in the whole-box average, `dh` on skin alone will be **worse** than base `0743e0b4e` (forecast: `6–16 deg` on `sockL`, `2–8 deg` on `sockR`).

## 3. Next Step Rule (Per B6291 (4))
- If base `0743e0b4e` already reads `dh <= 2.0 deg` on skin alone on both tiers, build nothing more on the sockets and report the readback.
- If base `0743e0b4e` still reads `dh > 2.0 deg` (on skin alone) on either eye/tier, push a second-trial forecast before building one `/dev/shm/brandon_sal/b6291/` scratch trial painted toward the skin-only bar, with the same plain before/after picture at 1:1 and 4x nearest.
