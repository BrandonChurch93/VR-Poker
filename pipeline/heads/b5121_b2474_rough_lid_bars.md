# Trial b5121_b2474_rough_lid — Bars (written and pushed before build)

Base: `3596bfb5ec8e4540e8b4da964e24c5e69075ff0e` (`sal-head.rough.glb`, `3,397,200` B).
Scope: ONE rough-only albedo paint trial targeting `B2474 (3)(a)-(b)` (`tests/scene.sal.rough-lid-dots-and-crease.test.ts`).

## Diagnostic print on untouched 3596bfb5 rough head
- `B2474 (3)(a)` outer upper-lid dark dots (`dip > 6` lum below 5x5 median in `sal_mended_albedo_rough`):
  - `rough R` (`u=56..69, v=121..142`): 1 texel — `(65,139)` `RGB=(122,74,68)`, `lum=83.8`, `med5=129.5`, `dip=45.7`.
  - `rough L` (`u=120..133, v=121..142`): 5 texels — `(120,137)` `lum=87.0`, `(120,138)` `lum=86.8`, `(121,138)` `lum=86.8`, `(127,140)` `lum=87.5`, `(129,142)` `lum=87.3` (`med5=130.1..132.9`, `dip=43.1..45.5`).
- `B2474 (3)(b)` upper-lid meeting rim (`v_px in 144..146`):
  - `rough L` (33 rim verts): `min=87.3`, `p10=87.3`, `med=130.9`, `contrast=43.5` (dark band at `u=119..123, v=144` and `u=118,122,123, v=145`, `RGB ≈ (124,78,72)`).
  - `rough R` (34 rim verts): `min=129.7`, `p10=129.7`, `med=130.8`, `contrast=1.1` (all 34 verts at `u=66..74, v=144..146` sit on bright skin `lum=129.7..141.5`; R lash-line dark band stops at `v=143`).

## Planned edit
- Paint the 6 outer upper-lid dark-dot texels (1 on R, 5 on L) to surrounding lid skin color (`RGB ≈ (189,116,106)`) and extend the existing R upper-lid meeting-rim lash line into `v=144..145` (`u=69..73`) matching rough L's lash-line tone (`RGB ≈ (124,78,72)`, `lum ≈ 87.3`).
- Patch `sal_mended_albedo_rough` PNG in-place inside `sal-head.rough.glb` (`+0` B). Zero mesh, vertex, normal-map, draw, or film-head changes.

## Hard bars (all must hold)
1. `B2474 (3)(a)` rough outer upper lid:
   - `R dipGt6 == 0`, `L dipGt6 == 0`, `R normP95 <= 30`, `L normP95 <= 30`.
2. `B2474 (3)(b)` rough upper-lid meeting rim:
   - `L rimP10 <= 98`, `R rimP10 <= 98`, `L contrast >= 28`, `R contrast >= 28`, `L rimMin >= 45`, `R rimMin >= 45`.
3. `B2474 (3)(c)` seat-distance openings: unchanged and green.
4. Size and geometry:
   - `sal-head.rough.glb <= 3,397,200` B (`+0` B added).
   - `headTris <= 14,000`, `headVertices <= 8,000`, `0` draws added, `0` protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` moved.
   - `sal-head.film.glb` untouched.
5. No regressions:
   - `B3004 (2)` rough forehead unchanged (`max=0`).
   - All 16 runnable `tests/head.sal-*.test.ts` suites unchanged (no new failures).
   - Does not worsen `B2518 (5)` rough brow stats (`browR_sd <= 0.75`, `browR_maxStep <= 3`).
6. Visual gate:
   - Native `480 x 360` px blind sheet (no post-draw scaling) with a null row submitted to `/root/sheet_clerk` before any carry.
