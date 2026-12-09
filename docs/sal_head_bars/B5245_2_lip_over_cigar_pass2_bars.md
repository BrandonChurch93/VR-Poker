# B5245 (2) — Sal Lip Over Cigar Second Pass: Bars as Words

Target: ONE second pass on `sal-head.film.glb` and `sal-head.rough.glb` to close the dark mouth-cavity gap above the cigar shaft.

Baseline: `023fffa224f4` (film), `a09de3770693` (rough).
First pass (CLOSED NOT MET): `dc6db784ca3c` (`y1` dark-gap counts: `356, 287, 1,053, 1,327` px; B5231 (1) part-mask print showed `0 px` empty background hole and `100%` of the gap/black hole is `_PART = 4` inner mouth wall + `_PART = 5` deep mouth cavity showing through).

## Part Ownership (Which Part Moves)

- **Moves (ours)**: `_PART = 0` ONLY (outer lip / upper-lip roll shape and its morph deltas around the cigar seat).
- **Does NOT move (first mouth's files)**: `_PART = 1..5` (teeth, tongue, inner mouth wall `_PART = 4`, deep mouth cavity `_PART = 5`). Zero vertices, triangles, morphs, or texels modified in `_PART = 1..5`.
- **Handoff rule if inside shade is still needed**: if after shaping `_PART = 0` outer lip down to the cigar any `_PART = 4` or `_PART = 5` pixels still read dark above the cigar, no build is made in `_PART = 1..5`; instead, the remaining `_PART = 4 / 5` pixel counts, boxes, and mean RGBs are sent to `/root/first_mouth` and `/root` as numbers.

## Bars (both tiers, `480 x 360` native, `dart=0`, close and seat at `G5.04` tick 20 and `F1.03` tick 124 / rest)

1. **Dark-gap and black-hole pixels above the cigar** (in the upper-lip-over-cigar band above the cigar top edge):
   - **Black hole (Lum `< 25` from `_PART = 5`)**: **`0 px`** on both tiers in close and seat views (down from `142` film / `601` rough in `dc6db784`).
   - **Dark gap (Lum `< 55` from `_PART = 4/5`)**: **`<= 40 px`** in close-up on both tiers (down from `356, 287, 1,053, 1,327` px in `dc6db784`), strictly lower than base, and `0` visible hole at `1x` seat view.
   - **Empty background hole (`_PART = none`)**: **`0 px`**.

2. **Cigar clearance and lip smoothness (`_PART = 0` only)**:
   - **No cigar poke-through**: `0` `_PART = 0` lip vertices penetrating the cigar cylinder (`min signed distance >= 0.0 mm`; `0` cigar-clipping px).
   - **No hard crease or shelf**: edited `_PART = 0` upper-lip region `max_step <= 1.5 mm`, `max_grad <= 0.75`.
   - **No outside leakage**: `0 px > 8` outside the mouth/upper-lip/cigar band.

3. **Standing invariants & reproducibility**:
   - `_PART = 1..5` untouched (`0.000000 mm` vertex movement, `0` texels changed); protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` untouched (`0.000000 mm`).
   - `sal-head.film.glb <= 9,500,000 B`, `sal-head.rough.glb <= 3,397,200 B`, `0` draws added.
   - `tests/scene.sal.lip-seam-parity.test.ts` (`<= 0.50 mm`), `tests/head.sal-rough-upper-lip-flap.test.ts`, and `16/16` runnable `tests/head.sal-*.test.ts` green.
   - The deterministic Python script that produces both GLBs is committed beside the modified assets.
