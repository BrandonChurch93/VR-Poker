# B5914 — `sal_laughUpperLip` Reads, Unseen-Seam Record, Next Open Line & One-Draw Cigar Proposal

Date: Dec 10, 2026 (9:15 AM MT ruling B5914)
Standing base: `ae31794f1` (`sal-head.rough.glb` `d2ad543d820bd95df89b38075a42bc788c0f46f8`, `3,397,200` B; `sal-head.film.glb` `eacc94c4bab062a1da954899cd19a18cf9c9ef3b`, `5,451,236` B). No GLB build made.

## 1. B5914 (1) Reads on `sal_laughUpperLip` (`ae31794f1`)

- **(a) Film head scan (`sal-head.film.glb`, mesh 3 `head`, target 68 `sal_laughUpperLip`, sparse count `799`)**:
  - Omitted `_PART != 0` vertices within `0.05 mm` of any moved `_PART == 0` vertex: **`0`**.
  - Max coincident-pair gap at weight `1.0`: **`0.000000 mm`**. (Omission is rough-only: `6479` and `6481`.)
- **(b) Greatest weight the page gives `sal_laughUpperLip` across laughs and smile (`src/faces/face.ts` + `src/faces/live.ts`)**:
  - Smile (`mood: "smile"`): **`0.0000`**.
  - Laughs (`14` Sal lines drive `sal_laughUpperLip > 0` via `laughSound` base `0.65` + pulse `0.35`): greatest weight = **`1.0000`** (e.g. `F1.03` curve frame `136`; also `B2.r01` f32, `D1.r01` f14, `D1.r03` f10, `D2.106` f14, `F1.02` f18, `F1.04` f56, `F1.06` f16, `F1.08` f16, `F1.16` f18). On the live rough capture page (`night.first`, `line=F1.03`, `seed=1988`), peak is frame `124` at weight **`0.9949375`**.
- **(c) Seam pixel opening on rough (`scripts/measure-b5914-laugh-upper-lip-seam.mjs`, pushed first at `4e348749c` / `a3e49f53b`)**:
  - `laugh_seat` (`fov=38°`, `480x360`, `F1.03` f124, weight `0.9949375`): world-space gap `4.4375 mm` (`3378-6479`) / `4.4355 mm` (`3401-6481`), projected `1.600 px` / `1.599 px`; open seam quad `totalSeamPx=1`, **`visibleSeamPx=0`** (`occludedSeamPx=1`); 4 incident hanging `_PART=5` tris `totalHangFrontPx=4`, **`visibleHangFrontPx=0`**, **`visibleHangAnyPx=0`**.
  - `laugh_close` (`fov=14°`, `480x360`, `F1.03` f124, weight `0.9949375`): projected `4.480 px` / `4.476 px`; open seam quad `totalSeamPx=25`, **`visibleSeamPx=0`** (`occludedSeamPx=25`); 4 incident hanging `_PART=5` tris `totalHangFrontPx=16`, **`visibleHangFrontPx=0`**, **`visibleHangAnyPx=0`**.

## 2. B5914 (3) Disposition & Next Open Lines by Reads (No Build)

- Because visible pixels are **`0 px` in every view** (`laugh_seat` and `laugh_close`), **no build** is made.
- Recorded row: **`sal_laughUpperLip` rough sparse omission of `_PART=5` rows `6479` and `6481` — NOT MET by sum (`2.8775 mm` / `2.8762 mm` at `w=1.0`), unseen (`0 px` visible) from seat and close**.
- Next open lines read on `ae31794f1` (no build):
  1. `tests/head.sal-b4038-laugh-lower-row.test.ts` (B4038 lower teeth strip at laugh peak): only failing file of our 17 `head.sal-*.test.ts` files (`4/7` failed: 2 sha256 mismatches in `pipeline/mouth/built/sal.laughstrip.json` vs `ae31794f1`, plus rough `greatestShare` `0.207` level / `0.226` seat against `[0.25, 0.40]`).
  2. Full 70-shape scan of coincident `(_PART=0, _PART=5)` lip-loop pairs (`61` rough, `70` film) on `ae31794f1` (for the mouth-piece builder, untouched per B5914 (4)): rough has 2 other shapes with gap `> 0.05 mm` (`mouthRollLower` `52` pairs max `14.452 mm`, `mouthRollUpper` `61` pairs max `11.4016 mm`); film has `33` shapes with gap `> 0.05 mm` (`mouthRollLower` `51` pairs `14.172 mm`, `mouthRollUpper` `55` pairs `11.1216 mm`, `viseme_U` `2` pairs `4.7062 mm`, `viseme_O` `2` pairs `4.5898 mm`, etc.).

## 3. B5914 (5) One-Draw Rough Cigar Proposal (By Sum, No Build)

Both causes of `f062f3a9d`'s `> 8/255` pixels at the ash-to-ember collar ring are answered without adding draws (`4` rough head draws total) or changing geometry (`635` pts, `744` tris):

1. **Depth tie-break on the 1 coplanar ash/ember triangle**:
   - Exact sum on `ae31794f1`: `162/506` `cigar.001` vertices coincide (`0.000000 mm`, normal dot `1.0000`) with `cigar_3` vertices, producing **exactly `1 / 520` `cigar.001` triangle** wholly coplanar with `cigar_3` (the sharp triangle at `(382, 324)`).
   - On `ae31794f1`, Three.js opaque front-to-back sort draws `cigar_3` first (closer bounding sphere) and `cigar` second, so under `LessEqualDepth` (`GL_LEQUAL`) `cigar`'s ash triangle wins.
   - Fix in one merged mesh: **emit `cigar_3` indices FIRST (`0..671`) and `cigar.001` indices SECOND (`672..2231`)** so `cigar.001`'s 1 coplanar triangle still draws second and wins `GL_LEQUAL` identically to `ae31794f1`.
2. **Mipmap bleed across the atlas edge (`minFilter: 9987`)**:
   - On `f062f3a9d`, `70` `cigar.001` vertices had `v > 0.98` -> `v' = 0.490..0.498`, directly adjacent to `v' = 0.50` where bilinear mipmap filtering (`GL_LINEAR_MIPMAP_LINEAR`) at mip levels 3–5 sampled across texel `255`/`256` into `cigar_ember_emit`.
   - Fix in a `1024x512` (or `512x512` inset) atlas: place `cigar_atlas_base` (`512x256`) in the left half (`x = 0..479` or `0..511`, `y = 0..255`) with replicated edge padding in `baseColorTexture` and pure `#000000` in `emissiveTexture`, and place `cigar_ember_base` / `cigar_ember_emit` (`256x256`) centered in the right half (`x = 640..895, y = 128..383`) surrounded by a **`>= 64`-texel pure-`#000000` moat** on all 4 sides in `emissiveTexture` (and edge-replicated in `baseColorTexture`).
   - At mip level 6 (`16x8`, 1 texel = `64x64` base texels), the left half (`u' <= 0.46875`) and right ember non-zero region (`u' >= 0.640625`) are separated by `>= 2` full mip-6 texels of pure `#000000`, guaranteeing exact `0.0000` emissive bleed at every mip level `0..6` while keeping `cigar_atlas_base` at 1:1 resolution and file size under `3,397,200` B.
