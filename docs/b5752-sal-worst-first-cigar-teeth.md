# Worst-First #1 (Not Brow Row) — Sal Open-Mouth Upper Teeth / Cigar Intersection (`m486`, B5591 (4))

## Status
Words-only specification with bars and forecast pushed BEFORE any build (per B5752). No build yet.

## Defect Named
From `/root/faces_owner_nine`'s B5591 (4) handoff of `m486`:
1. At open-mouth / laugh peak, Sal's upper teeth (`_PART == 1`) intersect the cigar mesh by `8.71 mm` in Y.
2. At rest shut mouth, the cigar's near end sits outside the shut lips without a parted pocket.

Note: `_PART 1..5` (including `_PART == 1` upper teeth) are NOT modified unless explicitly authorized by the lead; the first trial addresses the **cigar mount/mesh** (`mesh[0] cigar`) and/or **lip-pocket skin (`_PART == 0`)** at the cigar corner (`x in [+18..+44] mm`) without moving `_PART 1..5`.

## Proposed Change (Words Only)
- Inspect the exact `8.71 mm` Y overlap between `_PART == 1` upper teeth and `mesh[0] cigar` at open-mouth / laugh peak and rest shut mouth on both `film` and `rough`.
- Lower / angle the cigar rest/open-mouth bite seat in `-Y` and/or seat its near end cleanly inside a small local lip-corner parting pocket on `_PART == 0` (`x in [+22..+40] mm, y in [-86..-68] mm`) so the cigar clears the `_PART == 1` upper teeth at open mouth while sitting gripped between upper and lower lip corners at rest, with `_PART 1..5` untouched (`0.000 mm` moved) and protected rough vertices untouched.

## Bars (None Moved)
1. **Open-mouth teeth/cigar clearance (`film` & `rough`)**: `0.0 mm` penetration (clearance `>= 0.5 mm` in Y between `_PART == 1` upper teeth and `mesh[0] cigar` at `jawOpen = 0.65..1.0` and `F1.03 f124` laugh peak).
2. **Rest shut-mouth cigar pocket (`film` & `rough`)**: cigar near end seated inside the parted lip corner (zero visible gap/float outside shut lips; upper and lower lip skin wrapping the cigar shaft within `<= 0.5 mm`).
3. **`_PART 1..5` untouched**: `0.000 mm` moved on `_PART 1..5` on both `film` and `rough`.
4. **Protected rough vertices untouched**: `0.000 mm` moved on `{3778, 3779, 3799, 3806, 3760, 3891, 3734}`.
5. **Standing rows**: all standing head rows hold with none new red (`head.sal-b2889a-laugh-upper-lip`, `head.sal-b2889b-lower-lip-step`, `head.sal-b3303-lower-lip-dip`, `head.sal-b4149-lower-lip-crest-fall`, `head.sal-b4186-speech-corner`, `head.sal-rough-upper-lip-flap`, and all eye/brow rows).
6. **Size & draw limits**: `sal-head.film.glb <= 9,500,000 B`, `sal-head.rough.glb <= 3,397,200 B`, `0` draws added.

## Forecast
- Open-mouth `_PART == 1` upper teeth / cigar Y-overlap: `8.71 mm -> 0.0 mm` (clearance `>= 0.5 mm`) on both `film` and `rough`.
- Rest shut mouth: cigar near end sits cleanly inside a `~6..8 mm` diameter parted lip-corner pocket instead of protruding outside shut lips.
- Side effects to check: cigar angle/tip position from the seat view (must stay within Sal's silhouette without clipping collar/chin), and `sal_cigarClench` / `sal_laughUpperLip` lip-corner behavior (`cigarCorner = 0.00 mm` in `head.sal-b2889a-laugh-upper-lip`).
