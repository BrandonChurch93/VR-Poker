# Trial b5111_b2518_rough_browL — Bars (written and pushed before build)

Base: `3596bfb5ec8e4540e8b4da964e24c5e69075ff0e` (`sal-head.rough.glb`, `3,397,200` B).
Scope: ONE rough-only albedo paint trial targeting `B2518 (5)` rough `browL_sd` and `browL_maxStep` (`tests/scene.sal.b2518-brow-fold-nostril.test.ts`).

## Diagnostic print on untouched 3596bfb5 rough head
- `sal-head.rough.glb`: `3,397,200` B; `sal_mended_albedo_rough` `1024x1024` PNG (`569,919` B).
- `rough L box (u=98..150, v=95..138)`: `n_cols=36`, `sd=4.810`, `maxStep=20.0` (`+20` at `u=117->118`: `v_max 117->137`; `-20` at `u=120->121`: `v_max 137->117`).
- Cause: paint, not mesh. Five dark texels in `sal_mended_albedo_rough` at `(u=118..119, v=136)` and `(u=118..120, v=137)` (`lum = 82.3..87.0` vs surrounding skin `RGB=(189,116,106)`, `lum = 130.8`) jut 2 texels up into `v=136..137` from the top edge of Sal's left upper-eyelid dark band (`v=138..147`; on the R side the upper-lid dark band starts at `v=138`). The rough left brow lower edge itself (`v=104..119`) already measures `sd = 0.524`, `maxStep = 1.0`.

## Planned edit
- Paint only those 5 dark texels (`u=118..119, v=136` and `u=118..120, v=137`) on `sal_mended_albedo_rough` to surrounding skin `RGB=(189,116,106)` and patch the PNG in-place inside `sal-head.rough.glb` (`+0` B). Zero mesh, vertex, normal-map, or material changes.

## Hard bars (all must hold)
1. `B2518 (5) rough` (`tests/scene.sal.b2518-brow-fold-nostril.test.ts`):
   - `browR_sd <= 0.75`, `browR_maxStep <= 3.0`
   - `browL_sd <= 0.75`, `browL_maxStep <= 3.0`
   - `browLow_p95 <= 35.0`, `browLow_spikes(>45) == 0`
   - `fold_p95 <= 35.0`, `fold_spikes(>45) == 0`
   - `nostril_p95 <= 30.0`, `nostril_spikes(>45) == 0`
2. Size and geometry:
   - `sal-head.rough.glb <= 3,397,200` B (`+0` B added).
   - `headTris <= 14,000`, `headVertices <= 8,000`, `0` draws added, `0` protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` moved.
   - `sal-head.film.glb` untouched.
3. No regressions:
   - `B3004 (2)` rough forehead unchanged.
   - All 16 `tests/head.sal-*.test.ts` suites unchanged (no new failures).
   - `B2474` rough lid-crease and outer-dot metrics do not worsen.
4. Visual gate:
   - Blind sheet rendered natively at `480 x 360` px per cell (no post-draw scaling) with a null row (row shown twice), submitted to `/root/sheet_clerk`, before any carry.
