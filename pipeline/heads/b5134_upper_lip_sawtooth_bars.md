# Trial b5134_upper_lip_sawtooth — Bars (written and pushed before build)

Base: `a09de37706935bf84f875fe39db1acb01dfda758` (`sal-head.rough.glb`, `3,397,200` B; `sal-head.film.glb` `5,451,236` B on `023fffa2`).
Scope: ONE rough-first upper-lip rim smoothing trial targeting B5134's "saw-toothed upper-lip edge" on Sal's head mesh (`clay_head.002` in `sal-head.rough.glb`).

## Diagnostic print on untouched a09de3770 rough head (and 023fffa2 film reference)
- Rendered `F1.03` f124 upper-lip-over-teeth silhouette (`480 x 360` native px, `x = 175..267`):
  - `rough`: `y range = 295..318`, `max|dy| = 22 px`, `steps >= 2 px = 10`, `maxSaw = 12.0 px`, `signReversals = 12`.
  - `film`: `y range = 310..315`, `max|dy| = 5 px`, `steps >= 2 px = 4`, `maxSaw = 5.0 px`, `signReversals = 9`.
- 3D upper-lip front rim (`|x| < 24 mm`, `z > 0.052`, `jawOpen_y > -0.004`, 3 mm x-bins, `n = 12`):
  - `rough` rest: `maxStep = 5.80 mm`, `maxSaw = 5.74 mm`, `sd(dy) = 2.59 mm`.
  - `rough` smile (`mouthSmile L/R = 0.85`, `jawOpen = 0.55`, `mouthUpperUp L/R = 0.35`): `maxStep = 3.37 mm`, `maxSaw = 3.29 mm`, `sd(dy) = 1.52 mm` — sharp upward saw-tooth notch at `x = +16.5 mm` (`-55.92 -> -52.56 -> -55.78 mm`) above the cigar and rightmost upper tooth, plus secondary dip at `x = +10.5 mm` (`-55.65 -> -56.63 -> -55.92 mm`).
  - `film` rest: `maxStep = 5.01 mm`, `maxSaw = 4.51 mm`, `sd(dy) = 2.18 mm`.
  - `film` smile: `maxStep = 2.61 mm`, `maxSaw = 2.27 mm`, `sd(dy) = 1.16 mm` — notch at `x = +13.5 mm` (`-56.11 -> -53.50 -> -55.42 mm`).

## Planned edit (rough first, ONE trial)
- Smooth only the vertical (`y`) saw-tooth spikes along the rough upper-lip lower rim vertices (`|x| < 24 mm`, `z > 0.052`, `jawOpen_y > -0.004`) in rest `POSITION` and active smile/upperUp morph deltas (`mouthSmileLeft/Right`, `mouthUpperUpLeft/Right`) so adjacent 3 mm x-bins follow a smooth arch without alternating notches.
- Zero changes to protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}`, zero changes to `_PART 1..5`, zero changes to lower lip, teeth, or cigar.
- Per B4823 (4), because this touches the mouth rim, any carried pair goes to `/root/mouth_inside_builder` for fit check before naming to `/root/whole_game_joiner`.

## Hard bars (all must hold)
1. 3D upper-lip front rim (`|x| < 24 mm`, 3 mm x-bins):
   - `rough` rest: `maxStep <= 1.80 mm`, `maxSaw <= 1.50 mm`, `sd(dy) <= 1.00 mm`.
   - `rough` smile (`mouthSmile L/R = 0.85`, `jawOpen = 0.55`, `mouthUpperUp L/R = 0.35`): `maxStep <= 1.50 mm`, `maxSaw <= 1.20 mm`, `sd(dy) <= 0.75 mm`.
2. Rendered `F1.03` f124 upper-lip-over-teeth silhouette (`480 x 360` native px):
   - `rough`: `max|dy| <= 4 px`, `maxSaw <= 3.0 px`, `signReversals <= 6`.
3. Size and geometry:
   - `sal-head.rough.glb <= 3,397,200` B (`+0` B added).
   - `headTris <= 14,000`, `headVertices <= 8,000`, `0` draws added, `0` protected rough vertices moved.
   - `sal-head.film.glb` untouched in this rough-first trial.
4. No regressions:
   - `tests/scene.sal.b2518-brow-fold-nostril.test.ts` unchanged (`rough` green).
   - `tests/scene.sal.rough-lid-dots-and-crease.test.ts` unchanged (`3/3` green when stacked on `b5134_b2474_rough_lid`).
   - All 16 runnable `tests/head.sal-*.test.ts` suites unchanged (including `tests/head.sal-b2889b-lower-lip-step.test.ts`, `tests/head.sal-b4186-speech-corner.test.ts`).
   - `tests/scene.sal.lip-rim.test.ts` rough numbers not worsened.
5. Visual gate & mouth fit:
   - Native `480 x 360` px blind sheet (no post-draw scaling) with a null row submitted to `/root/sheet_clerk` before any carry.
   - Fit check with `/root/mouth_inside_builder` per B4823 (4) before naming to `/root/whole_game_joiner`.
