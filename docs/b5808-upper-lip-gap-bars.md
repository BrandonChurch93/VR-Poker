# B5808 — Upper-Lip-to-Cigar-Shaft Dark-Gap Measurement & Bars (Pushed Before Count)

## Scope
Measure the dark gap between the upper lip inner rim and the top edge of the cigar shaft on:
1. Build `428e15ea` (`scratch/head_try2_depth_six-b5775-axial-taper`)
2. Base `ae31794f1`
3. A temporary `/dev/shm` copy of the approved laughing face (`references/approved/VR Poker - R4 L - 2400x1792.png`, scaled to the same mouth-opening breadth as the rendered frame; original untouched, copy deleted after measuring)

## Frames & Views
- Laugh peak: `F1.03` frame `124` (`preset=night.first`, `seed=1988`, `dart=0`, `480x360` px)
- Spoken frame: `A1.10` frame `49` (`preset=night.first`, `seed=1988`, `dart=0`, `480x360` px)
- Tiers: `film`, `rough`
- Cameras: `close` (`fov=14.0`, `yOff=-0.025`) and `seat` (`fov=38.0`, `yOff=0.000`)

## Measurement Rule (Dark px Between Upper Lip and Shaft)
- Region of interest (ROI): horizontal span covering the visible cigar shaft from the mouth corner / inner shaft tip to the inner edge of the gold band, and vertical span strictly between the lower boundary of the upper lip and the upper boundary of the cigar shaft.
- Dark pixel predicate: Rec.709 luma `Y = 0.2126*R + 0.7152*G + 0.0722*B < 35` (dark mouth cavity / black gap, excluding skin, lip, tooth, and cigar pixels).
- Reported numbers for every cell:
  - Total dark-px count in the upper-lip-to-shaft ROI
  - Maximum vertical dark-run height (in px) in any single column of that ROI
  - Mouth-opening breadth `M` (in px) used to scale the temporary `/dev/shm` copy of `R4 L` to the exact same breadth before applying the same dark-px rule.

## Bars (Set Before Count)
- **Spoken frame (`A1.10 f49`, film & rough, close & seat)**: maximum vertical dark run between upper lip and cigar shaft `<= 2 px` (no open dark pocket over the shaft).
- **Laugh peak (`F1.03 f124`, film & rough, close & seat)**: compare `428e15ea` and `ae31794f1` directly against the scaled `R4 L` approved laughing mouth; bar is vertical dark-run height within `+/- 50%` of scaled `R4 L` (or `<= 4 px` if scaled `R4 L` shows no open dark pocket above the shaft).
- **File-level film vs rough cause**: read per-target upper-lip Y displacement and cigar `rideM` Y displacement on `428e15ea` at `F1.03 f124` in both `sal-head.film.glb` and `sal-head.rough.glb`, and state in words (with one form at most) why film opens `8.8 mm` where rough opens none.
