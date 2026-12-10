# B5953 Second Scratch Build — Bars Written Before First Draw

Base revision: `ae31794f1`
Branch: `scratch/head_try2_depth_six-b5953-cigar-lip-rim`

## Bars

1. **B5953 (3)(a) — `mouthSmileLeft` byte-for-byte identical to `ae31794f1`**
   - No smile crest compensation. Every morph target other than `sal_cigarClench` is byte-for-byte identical to `ae31794f1` on both `film` and `rough`.

2. **B5953 (3)(b) — No opposite-sign split at `(6324, 6348)` and no steep clench-boundary drop**
   - Largest edge-joined neighbour travel step in the lower-lip / cigar zone (`_PART == 0`, `x ∈ [12, 46] mm`, `y ∈ [-100, -76] mm`, `z >= 25 mm`) at `smile` (`D2.10 f9`) and `laugh_peak` (`F1.03 f124`) does not exceed `ae31794f1`'s own largest:
     - `film` (`1,032` edges):
       - `smile`: 3D travel step `<= 19.01 mm`, Y travel step `<= 18.23 mm`
       - `laugh_peak`: 3D travel step `<= 18.94 mm`, Y travel step `<= 18.19 mm`
     - `rough` (`600` edges):
       - `smile`: 3D travel step `<= 14.92 mm`, Y travel step `<= 14.24 mm`
       - `laugh_peak`: 3D travel step `<= 15.63 mm`, Y travel step `<= 14.97 mm`

3. **B5953 (3)(c) — Lip zone only, 0 cheek points changed**
   - Every moved vertex in `sal_cigarClench` lies strictly inside the lip zone (`_PART == 0`, `|x| <= 36.0 mm`, `y ∈ [-98.0, -67.0] mm`, `z >= 25.0 mm` in head rest coordinates `hpos0`).
   - Cheek points changed: `0` on both `film` and `rough`.

4. **B5953 (3)(d) — Render & scene bars**
   - `tests/scene.sal.laugh-flap.browser.test.ts` (B2204): `flapPx = 0` on both `film` and `rough`.
   - Pixels differing outside the unchanged close box (`x ∈ [240, 330], y ∈ [235, 330]` at `480x360`, `fov=14°`): `0` in `6 of 6` close views (`rest`, `smile`, `laugh` × `film`, `rough`), and `0` in `6 of 6` seat views (`x ∈ [240, 300], y ∈ [200, 260]`, `fov=38°`).
   - `tests/scene.sal.lower-lip-step.browser.test.ts` (B3181 (3)): `drop8 <= 7.9 px` (and each number no worse than `ae31794f1`).
   - Raw rest (`sal_cigarClench = 0`, `hpos0` untouched): `0 px` diff against `ae31794f1` on both tiers.

5. **B5953 (4) & B5947 (4) — Standing cigar clearance, lip-rim, and asset bars (unchanged)**
   - `tests/head.sal-b5925-cigar-lip-rim.test.ts` (8 rows): `vertsInside = 0`, `maxTriPen <= 1.0 mm` at `rest_clench` and `laugh_peak` on both tiers; `0` new points, `0` new triangles; `film <= 9,500,000 B`; `rough <= 3,397,200 B`, `<= 14,000` tris, `<= 8,000` head verts; cigar, `_PART 1..5`, 7 protected rough points, and laugh lower-row pin unmoved.
   - `tests/scene.sal.lip-rim.test.ts`: no worse than `3.19 mm` and `2` on film (rough `<= 3.0 mm`, `0`).
