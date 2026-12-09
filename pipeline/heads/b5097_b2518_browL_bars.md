# B5097 Next NOT MET Line: `B2518 (5)` Film Left Brow Lower Edge (`b5097_b2518_browL`)

Base commit: `3596bfb5ec8e4540e8b4da964e24c5e69075ff0e` (`public/assets/men/sal-head.film.glb`, `5,451,236` B; spare `4,048,764` B under `9,500,000` B).
Standing failure on `3596bfb5`: `tests/scene.sal.b2518-brow-fold-nostril.test.ts`:
- `film browL_sd = 6.098` (bar `<= 0.75`), `film browL_maxStep = 53` (bar `<= 3.0`), caused by isolated dark texels at `(u=509, v=403)` (`lum=94.9`) and `(u=509, v=408)` (`lum=93.7`) below the left brow lower edge.

## Bars for ONE trial (`b5097_b2518_browL`, film head alone)
1. `tests/scene.sal.b2518-brow-fold-nostril.test.ts` (all 3 tests green on film + rough):
   - `film browL_sd <= 0.75` and `film browL_maxStep <= 3.0`.
   - `film browR_sd <= 0.75` and `film browR_maxStep <= 3.0`.
   - `film browLow_p95 <= 35.0`, `browLow_spikes == 0`, `fold_p95 <= 35.0`, `nostril_p95 <= 30.0`.
2. Forehead & under-eye & lash-line albedo integrity (zero regressions):
   - `tests/head.sal-b3004-forehead-unchanged.test.ts`: `0` forehead vertices differ by `> 4` RGB levels from `73f2fef20`.
   - `tests/head.sal-b2936-roll-and-blots.test.ts`, `tests/head.sal-b2960c-laugh-undereye-patches.test.ts`, and all other 15 head unit test suites pass as on `3596bfb5`.
3. Geometry, materials & rough head untouched:
   - `sal-head.rough.glb` untouched; `POSITION`, morph targets, normals, `_PART 1..5`, and protected rough vertices untouched (`0` geometry bytes changed).
4. File size:
   - `sal-head.film.glb <= 5,451,236` B (`<= +0` B over `3596bfb5`; spare `>= 4,048,764` B under `9,500,000` B).
5. Blind sheet (if all bars hold):
   - ONE blind sheet through `/root/sheet_clerk` comparing `3596bfb5` base vs `b5097_b2518_browL` by lot with a null row, drawn natively at `480 x 360` px with zero post-draw scaling, covering close brow/eyes and from the seat.
