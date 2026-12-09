# B5281 (4) — Cheek Squint Pass 2 Bars (Sal, Film & Rough)

Base line: `ae31794f14dc9ca3af690bf6de77c69cc63070b9` (`sal-head.film.glb` 5,451,236 B; `sal-head.rough.glb` 3,397,200 B).
Previous trial (`753bb653cce1`, NOT carried per B5281 (1)) softened the base's flat pale under-eye shelf close-up on R3/R5/R7, but created broad dark oval hollows under each eye on film at `D2.10` (`p10_diff = -43.5 / -44.1` levels, `min_diff = -91.9 / -99.6` levels vs base) and shifted 46 / 13 px on the jacket right of the neck via cast shadow from outer-cheek vertices (`x` down to `-72.4 mm`).

## Scope (Moves & Untouched)
- Moves: `cheekSquintLeft` and `cheekSquintRight` morph targets on `_PART == 0` ONLY, strictly within the inner/mid under-eye and upper-cheek band (`|x| <= 58 mm`, `y in [-24, +18] mm`) so the outer cheek silhouette does not shift the cast shadow onto the jacket.
- Untouched: Rest `POSITION` (`0` verts moved), `_PART == 1..5` (`0.000000 mm`, `0` texels), all other morph targets (`0.000000 mm`), textures (`0` texels), and protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}`.
- Step & gradient limits: `max_step <= 1.5 mm` per vertex change vs base `ae31794f14dc`; `max_grad <= 0.75` edge-length distortion ratio.

## Measurable Pass Bars (Both Tiers, 480x360 Native, `dart=0`)
1. **Softened under-eye shelf (close)**: On `G5.04` tick 20 (`v.frame(10)`) and `D2.10` tick 70 (`v.frame(35)`), the flat pale band with a hard lower horizontal seam under each eye running into the nose wing (base's shelf on NOT MET list) is softened on both film and rough with no hard stepped crease seam.
2. **Under-eye darkness cap on film at `D2.10` tick 70 (copy-grounded)**: In the approved copy (`references/approved/VR Poker - R4 F1 - 2400x1792.png`, Laugh), the under-eye transition is a gentle warm fold (`<= 12` levels darker than adjacent upper-cheek skin, with no broad dark oval hollow). Therefore on `film` `D2.10` tick 70 close-up (`480 x 360`), inside viewer-left `(180..225, 155..185)` and viewer-right `(255..305, 155..185)`:
   - Mean luminance drop vs base `ae31794f14dc`: `mean(trial - base) >= -3.0` levels.
   - 10th-percentile luminance drop vs base: `p10(trial - base) >= -12.0` levels.
   - Worst-pixel luminance drop vs base: `min(trial - base) >= -25.0` levels.
   - Zero connected components `>= 40 px` with `trial - base < -20.0` levels.
3. **Off-head pixel stability**: `0 px` differing by `> 8` levels off the head on all 8 shots (including the jacket right of the neck `(351..355, 341..359)` and `(284..287, 258..267)`), or exact non-vertex cause (cast shadow) verified and named if any `<= 8`-level shadow-map texel shift occurs.
4. **Asset budgets & tests**:
   - `sal-head.film.glb <= 9,500,000 B` (target `5,451,236 B`, `+0 B`).
   - `sal-head.rough.glb <= 3,397,200 B` (target `3,397,200 B`, `+0 B`), `<= 14,000` head tris, `<= 8,000` head verts, `0` draws added.
   - `16/16` runnable `tests/head.sal-*.test.ts` green, `tests/scene.sal.lip-seam-parity.test.ts` (`<= 0.50 mm`), `tests/head.sal-rough-upper-lip-flap.test.ts` green.

## Blind Sheet Rules (B5209 / B5281 (4))
- One sheet on `sheets/head_try2_depth_six` after the ONE trial is built and pushed.
- Balanced 4-A / 4-B lot across the 8 test rows (with the drawn lot printed for the lead), plus 1 null row (same picture twice).
- Every rendered cell drawn natively at `480 x 360` px with no post-draw scaling; seat rows shown at the page's own `1x` size AND beside them enlarged (naming the exact resampling filter, e.g., Pillow Lanczos, for any resized reference/enlarged column).
