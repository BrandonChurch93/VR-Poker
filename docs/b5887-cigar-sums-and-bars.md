# B5887 Cigar Sums and Bars (over `ae31794f1`)

## 1. Form

Applied identically to `cigar` and `cigar_3` on `sal-head.film.glb` and `sal-head.rough.glb` of `ae31794f1` (head mesh, morphs, `_PART 1..5`, and protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` untouched):

- Uniform radial scale `r = 0.85` about the cigar's own centerline axis through the band middle `[45.0, -82.2, 33.3] mm`.
- Rigid pitch turn `+10.0 deg` about the band middle `[45.0, -82.2, 33.3] mm` (inner bite end drops `-4.5 mm`, outer ember rises `+10.1..+11.9 mm`).
- `extras.rideM.mouthSmileLeft[1]` set to the least-drop value from Section 2 (`-0.60 mm` = `-0.0006 m`).

## 2. Least-Drop Sums (`rideM.mouthSmileLeft.y`, from `+13.652 mm`)

Evaluated across `LAUGH` (`F1.03` curve idx 13 / take `f124`: `jawOpen=0.3176`, `mouthSmileLeft=0.7686`) and `SMILE` (`SMILE_SHAPES`: `jawOpen=0.2400`, `mouthSmileLeft=0.9000`) on both `film` and `rough`:

| Criterion | `rideM.mouthSmileLeft.y` | Drop from `+13.652 mm` | Band `dy` at laugh | Band `dy` at smile | Film L (`min_d` / cross / box) | Rough L (`min_d` / cross / box) | Film S (`min_d` / cross / box) | Rough S (`min_d` / cross / box) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Every cigar pt `>= 0.3 mm` from every `_PART==1` upper-tooth tri & `0` tri crossings | `-0.60 mm` | `-14.25 mm` | `-10.95 mm` | `-12.83 mm` | `1.936 mm` / `0` / `3` | `1.158 mm` / `0` / `3` | `1.566 mm` / `0` / `4` | `0.756 mm` / `0` / `3` |
| Whole upper-tooth 3D AABB box == `0` | `-1.45 mm` | `-15.10 mm` | `-11.61 mm` | `-13.59 mm` | `2.44 mm` / `0` / `0` | `1.81 mm` / `0` / `0` | `2.31 mm` / `0` / `0` | `1.53 mm` / `0` / `0` |

## 3. Bars (pushed before build)

1. Upper-tooth triangle clearance at laugh (`F1.03 f124`) and smile (`SMILE_SHAPES`), both tiers: `0` cigar points `< 0.3 mm` from any `_PART==1` upper-tooth triangle and `0` cigar-vs-upper-tooth triangle crossings.
2. Shaft breadth: inner shaft breadth `>= 0.85` of outer body `C` on both tiers.
3. Laugh dark run (`luma < 20 & R < 28`): `<= 4 px` at `laugh_close` and `laugh_seat` on both tiers.
4. Rest and spoken: `0` upper-tooth cuts (`0` crossings and `0` points `< 0.3 mm`) on both tiers.
5. Band middle at rest: moved `0.00 mm`.
6. File limits & untouched parts: `film <= 9,500,000 B`, `rough <= 3,397,200 B`, `<= 14,000` rough head tris, `<= 8,000` rough head verts, `0` draws added; head mesh, morphs, `_PART 1..5`, and protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` untouched.
7. Whole upper-tooth 3D AABB box row (printed as it reads, not reworded): `0` cigar points inside upper-tooth 3D AABB at laugh and smile on both tiers; if any point stays in the box it reads `NOT MET` by name.
