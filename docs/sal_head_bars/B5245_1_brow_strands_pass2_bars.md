# B5245 (1) — Sal Brow Strands Second Pass: Bars as Words

Target: ONE second pass on `sal-head.film.glb` and `sal-head.rough.glb` (albedo colour only inside the two brow UV masks; 0 vertices moved; +0 B both tiers; build script committed beside the files it makes).

Baseline: `023fffa224f4` (film), `a09de3770693` (rough).
First pass (NOT carried): `396e428b2d3c`.

## Bars (both tiers unless stated)

1. **Rough gains kept**:
   - Flat lobes below the lower brow arch (close-up `480 x 360`, `F1.03` tick 124 and rest tick 0): **`0 px`** on both brows (down from `311` and `463 px` on base).
   - Hanging strands along the lower brow edge: **at most `2` and `2`** on rough (down from `7` and `8` on base).

2. **Zero leakage outside the brows' boxes (both tiers)**:
   - **`0 px`** with `max(|dR|, |dG|, |dB|) > 8` outside the two brow boxes in close-up (`480 x 360`: picL/Sal R `x 95..230, y 65..148`; picR/Sal L `x 250..385, y 65..148`) and seat (`480 x 360`) on both tiers.
   - **`0`** texels modified outside the two brow UV masks; skin, under-eye folds, lids, forehead, nose, mouth, neck, and room unchanged (`0 px > 8`).

3. **No level step along the lower brow edge (named measure)**:
   - For each brow in close-up (`480 x 360`, `F1.03` tick 124 and rest tick 0), let `y_bot(x)` be the lowest brow pixel (Lum `< 95`) in column `x`, `L_near(x) = mean Lum(y_bot+1..y_bot+4, x)`, `L_far(x) = mean Lum(y_bot+6..y_bot+11, x)`, and `S_step(x) = L_near(x) - L_far(x)`.
   - **No ruler-straight horizontal cut**: max constant-`y_bot` flat run `<= 14 px` and not longer than base.
   - **No paler halo band below the lower edge**: `max_x (S_step_trial(x) - S_step_base(x)) <= 6.0` Lum and `mean_x (S_step_trial(x) - S_step_base(x)) <= 2.0` Lum on both brows, both tiers.

4. **Film-specific bars**:
   - **Brow area vs F1 copy**: measured in the same inter-eye-normalized frame against F1 neutral copy, `|area_trial - area_F1| <= |area_base - area_F1|` on both brows (mass not trimmed farther from F1 than base `023fffa2`).
   - **Dark square corner** (present on base film brow): **`0 px`** remaining (gone).
   - **Orange speck** (present on base film brow): **`0 px`** remaining (gone).
   - **Shut-in light pixels** inside the filled brow outline: **`0 px`** on both brows (down from `8–11 px` in outer left brow of `396e428b`).
   - **Hanging strands**: at most `2` and `2` small strands (no new strands added).

5. **Standing invariants & reproducibility**:
   - `sal-head.film.glb <= 9,500,000 B` (`+0 B`), `sal-head.rough.glb <= 3,397,200 B` (`+0 B`), `0` vertices moved, `_PART 1..5` and protected rough vertices untouched, `16/16` runnable `tests/head.sal-*.test.ts` green, and `tests/scene.sal.b2518-brow-fold-nostril.test.ts` + `tests/scene.sal.b2611-brow-holes.browser.test.ts` green.
   - The deterministic Python script that produces both GLBs is committed beside the modified assets.
