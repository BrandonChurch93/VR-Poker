# B5826 — Top-Aligned Bite-End Taper Form & Bars (Pushed Before Build)

## Starting Commit
- Base for this scratch build: `2beed3698b6781d194f1b6d987d83acadd974c78` (`scratch/head_try2_depth_six-b5817-lip-hold`), which holds the upper-lip right-corner lift in `mouthSmileLeft` and carries `13df0a66`'s lossless rough strip (`3,341,172 B`).

## Form (In-Place Edit of Cigar Shaft Upper Half)
- Target: `cigar` mesh primitive `0` (`clay_cigar.001` on film, `clay_cigar_atlas` on rough), strictly for bite-end shaft vertices with `x_laugh <= 41.5 mm` and `y_laugh > -82.5 mm` (upper half of the tapered shaft, leaving the band `x >= 41.99 mm`, ember, ash, lower shaft half `y_laugh <= -82.5 mm`, head mesh, and `rideM` 100% untouched).
- Transform: raise each upper-half shaft ring proportionally from centerline `y_mid = -82.5 mm` so its top surface reaches a flat ceiling at `y_laugh = -76.20 mm` (i.e. `y_rest = -75.7955 mm`, strictly below rough upper-tooth `ut_minY = -76.058 mm` and film `ut_minY = -75.605 mm`), written in-place to the existing `POSITION` bufferView with updated `min`/`max` (`0` bytes added).
- Note on rest vs laugh: because the cigar node has no morph targets (rigid `rideM` translation only), this ceiling lives in the cigar's own rest geometry as well as at laugh peak.

## Bars (Pushed Before Build — No Bar Moved)
1. **Gap row (`2a824a51`)**:
   - `laugh_close` (`F1.03 f124`, film & rough): max vertical dark run (`luma < 20 & R < 28`) in ROI `(265, 312, 250, 292)` `<= 4 px`.
   - `laugh_seat` (`F1.03 f124`, film & rough): max vertical dark run in ROI `(244, 260, 220, 238)` `<= 4 px`.
   - `spoken_close` & `spoken_seat` (`A1.10 f49`, film & rough): max vertical dark run `<= 2 px`.
2. **Tooth cut at laugh peak (`F1.03 f124`, film & rough)**:
   - `0` cigar vertices inside the upper-tooth (`_PART == 1`) 3D bounding box.
   - `0` upper-tooth pixels touching cigar pixels in `laugh_close`.
3. **Cigar slope bar**: within `<= 2.0 deg` delta vs base `ae31794f1` (main roll band->ember unchanged; full cigar reported).
4. **Band & ride**: `0.000 mm` move on all band vertices (`cigar_2`); `rideM` unchanged.
5. **Five rough strip bars (`13df0a66`)**: `sal-head.rough.glb <= 3,397,200 B` (`sal-head.film.glb <= 9,500,000 B`), `0` orphan bufferViews, `<= 14,000` head tris, `<= 8,000` head verts, `0` draws added, protected rough vertices & `_PART 1..5` untouched, all images byte-identical.

## Reads Reported (As Reads, Not Bars)
1. Pixel count differing from `2beed369` at **rest**, close and seat, on both tiers (`film`, `rough`).
2. Cigar top line from the side at `F1.03 f124`: largest vertical step (in mm) between neighbouring points along the shaft's top where the raised half meets the untouched part.
