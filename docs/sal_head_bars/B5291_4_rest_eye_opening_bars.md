# B5291 (4) — Rest Eye Opening H/W Bars (Sal, Film & Rough)

Base line: `ae31794f14dc9ca3af690bf6de77c69cc63070b9` (`sal-head.film.glb` 5,451,236 B; `sal-head.rough.glb` 3,397,200 B).
Measured on placed `ae31794f14dc` (native `480 x 360`, `dart=0`, `F1.03` tick 0 rest):
- Film: `Sal_R` (viewer-left) `H/W = 0.345` (`19/55 px`), `Sal_L` (viewer-right) `H/W = 0.373` (`19/51 px`).
- Rough: `Sal_R` (viewer-left) `H/W = 0.373` (`19/51 px`), `Sal_L` (viewer-right) `H/W = 0.396` (`19/48 px`).
- Approved copy (`VR Poker - R4 F1`, Neutral): `0.28–0.29` (standing bar `0.24–0.34`).

## Scope (Moves & Untouched)
- Moves: `_PART == 0` ONLY — upper-lid rim and immediate upper-lid fold (`y >= ec_y`, within the upper-lid hood band) in rest `POSITION` (bringing the upper lid smoothly down toward the copy's `0.28–0.29` rest opening), plus exact inverse compensation on `eyeBlinkLeft` / `eyeBlinkRight` (and `eyeSquint` / `mouthSmile` lid-lift if needed) so full blink closes cleanly at the exact same seal plane without overshoot or slivers.
- Untouched: lower-lid rim (`0.000 mm` move at rest), `_PART == 1..5` (`0.000000 mm`, `0` texels), textures (`0` texels), and protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}`.
- Step & gradient limits: `max_step <= 1.5 mm` per pass or smooth cosine lid drop with `max_grad <= 0.75` and `0` eyeball poke-through (`min clearance >= 0.30 mm` outside `eyeball_L/R`).

## Measurable Pass Bars (Both Tiers, 480x360 Native, `dart=0`)
1. **Rest eye opening H/W band**: On both `film` and `rough` at rest (`tick 0`, `dart=0`), both `Sal_L` and `Sal_R` eye opening `H/W` stand within **`0.26–0.32`** (targeting `0.28–0.30`, inside standing bar `0.24–0.34` and matching the copy's `0.28–0.29`), with left/right asymmetry `<= 0.03`.
2. **Standing lid, blink, and laugh rows that must stay green (by name)**:
   - Lid rows: `tests/faces.lid-rule.test.ts` (lower lid `<= 0.54 mm`), `tests/head.sal-b2814-l75-lid-split.test.ts`, `tests/head.sal-b2953-scowl-upper-lid.test.ts`, `tests/head.sal-b2965-rough-roll-and-lid.test.ts`, `tests/scene.sal.lid-edge-and-glint.test.ts`, `tests/scene.sal.rough-lid-dots-and-crease.test.ts`, `tests/scene.sal.lid-rim.browser.test.ts`, `tests/scene.sal.rough-lid-wedge-block.browser.test.ts`.
   - Blink rows: `tests/head.sal-b2960-half-blink-slivers.test.ts`, `tests/faces.sal-whole-blink.test.ts`, `tests/faces.blink-tail-squeeze.test.ts`, `tests/scene.sal.blink-slit.browser.test.ts`, `tests/scene.sal.closed-lid-colour.browser.test.ts`, `tests/scene.sal.closed-lid-spread.browser.test.ts`, `tests/scene.sal.whole-blink.browser.test.ts`.
   - Laugh rows: `tests/head.sal-b2960c-laugh-undereye-patches.test.ts`, `tests/head.sal-b2889a-laugh-upper-lip.test.ts`, `tests/faces.sal-laugh-eye-arch.test.ts`, `tests/faces.sal-laugh-iris.test.ts`, `tests/scene.sal.b2617-laugh-eye-opening.browser.test.ts`, `tests/scene.sal.b2712-laugh-pupil-hidden.browser.test.ts`, `tests/scene.sal.laugh-look.test.ts`.
   - Parity & head suite: all runnable `tests/head.sal-*.test.ts` + `tests/scene.sal.lip-seam-parity.test.ts` (`<= 0.50 mm`).
3. **Off-region stability**: `0 px > 8` outside the upper-lid / eye-opening band at rest and `0 px > 8` off the head on all shots.
4. **Asset budgets**: `sal-head.film.glb <= 9,500,000 B` (`+0 B` target), `sal-head.rough.glb <= 3,397,200 B` (`+0 B` target), `0` draws added.

## Blind Sheet Rules (B5209)
- One trial built ONLY on `/root`'s word after these bars are read.
- One sheet on `sheets/head_try2_depth_six`: balanced 4-A / 4-B lot across 8 rows (both tiers, rest & laugh, close & seat) + 1 null row, native `480 x 360` cells with no post-draw scaling, exact copy cut sizes and Pillow Lanczos stated.
