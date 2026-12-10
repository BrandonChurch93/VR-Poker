# B5817 — Upper-Lip Right-Corner Lift-Hold Form & Bars (Pushed Before Build)

## Starting Commit
- Base for this scratch build: `13df0a669ac6a3b176a36b9711697e36c2195b27` (`scratch/head_try2_depth_six-b5795-rough-strip`), which carries `428e15ea`'s exact film GLB and exact rough accessors/images with lossless dead-byte stripping (`sal-head.rough.glb = 3,341,172 B`, `-56,028 B` vs `3,397,200 B` cap), so all 5 strip bars stay MET.
- Gap row RED on starting commit `13df0a66` (identical geometry to `428e15ea`, measured in B5808):
  - `laugh_close` (`F1.03 f124`, bar `<= 4 px` max vertical dark run): film `348` dark px / `23 px` run (RED), rough `280` dark px / `18 px` run (RED) vs scaled approved `R4 F1` (`29` dark px / `3 px` run).
  - `laugh_seat` (`F1.03 f124`, bar `<= 4 px`): film `51` dark px / `5 px` run (RED), rough `30` dark px / `4 px` run.

## Chosen Form & Why
- **Chosen form (Form 2 — upper-lip lift hold over the cigar shaft span)**: In the `mouthSmileLeft` morph target of both `sal-head.film.glb` and `sal-head.rough.glb`, dampen the positive vertical (`+Y`) displacement on `_PART == 0` upper-lip / right-corner skin vertices over the cigar shaft span (`rest x >= 20 mm`, `rest y in [-81.5, -55.0] mm`, `rest z >= 25 mm`, excluding all 7 protected rough head vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}`), using a smooth `smoothstep(20 mm -> 29 mm)` ramp in `rest x` and `smoothstep(-55 mm -> -72 mm)` in `rest y` up to `90%` vertical hold at the inner rim over the shaft (`x >= 29 mm`).
- **Why Form 2 instead of Form 1 (raising cigar `rideM`)**: Pre-build 3D geometry check on `13df0a66` at `F1.03 f124` showed upper teeth (`_PART == 1`) extend down to `y = -75.59 mm` (film) / `-76.05 mm` (rough) while the cigar shaft top sits at `y = -77.64 mm` (`2.05 mm` / `1.59 mm` clearance). Raising the cigar by even `+3 mm` drives `11` (film) / `6` (rough) cigar vertices into the upper-tooth 3D AABB (`35` / `13` at `+8 mm`), failing the zero-tooth-cut bar. Holding the upper lip's `mouthSmileLeft` lift over the shaft span leaves the cigar, band, `rideM`, and all teeth (`_PART 1..5`) 100% untouched while draping the upper lip down over the tapered shaft to close the dark pocket.

## Bars (Pushed Before Build)
1. **Gap bars (`2a824a51`)**:
   - `laugh_close` (`F1.03 f124`, film & rough): max vertical dark run (`luma < 20`, `R < 28`) between upper lip inner rim and top of cigar shaft `<= 4 px` (matching scaled approved `R4 F1` `3 px`).
   - `laugh_seat` (`F1.03 f124`, film & rough): max vertical dark run `<= 4 px` (scaled `R4 F1` `0 px`).
   - `spoken_close` & `spoken_seat` (`A1.10 f49`, film & rough): max vertical dark run `<= 2 px` (stay MET).
2. **Rough strip bars (`13df0a66`)**:
   - `sal-head.rough.glb <= 3,397,200 B` (and `sal-head.film.glb <= 9,500,000 B`), `0` orphan bufferViews, `<= 14,000` head tris, `headVertices <= 8,000`, `0` draws added, protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` and `_PART 1..5` untouched, all images byte-identical to `13df0a66`.
3. **Cigar slope row**: read again on both tiers at rest and `F1.03 f124` and reported whatever it reads.
4. **Zero tooth cut at laugh peak (`F1.03 f124`, film & rough)**:
   - Geometry count: `0` cigar vertices inside the upper-tooth (`_PART == 1`) 3D bounding box.
   - Image count: `0` upper-tooth pixels touching cigar pixels in `laugh_close`.
