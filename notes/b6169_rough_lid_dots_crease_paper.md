# B6169: Sal Rough Upper-Lid Lash-Line Crease & Outer-Lid Dark Dots — Paper (Cause by Files, Bars, Forecast)

Branch: `scratch/sal-rough-lid-dots-crease` (cut from `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`; prior scratch branches `scratch/sal-rough-eyeball-v30` at `18e41089b` and `scratch/sal-rough-eyeball-v30-try2` at `4eb9debd2` left untouched).
Scope: Paper only (no make, no draw in this commit). Targets the worst standing red rows owned by Sal's head builder on `0743e0b4`:
1. `tests/scene.sal.rough-lid-dots-and-crease.test.ts` -> `B2474 (3)(b): rough upper-lid meeting rim carries a dark lash-line crease (p10 <= 98 lum, contrast >= 28 lum, min >= 45 lum)`
2. `tests/scene.sal.rough-lid-dots-and-crease.test.ts` -> `B2474 (3)(a): rough outer upper-lid albedo has 0 dark dot dips (> 6 lum below 5x5 median) and smooth normals (p95 <= 30)`

## 1. Cause by Files

Both red rows come from one asset and one image: `public/assets/men/sal-head.rough.glb`, `clay_head` material `baseColorTexture` (`images[2]`, `sal_mended_albedo_rough`, `1024x1024` RGB PNG, `569,893 B`).

- **Right upper-lid meeting rim missing dark lash-line crease (`B2474 (3)(b)`)**:
  - In `tests/scene.sal.rough-lid-dots-and-crease.test.ts`, `measure_crease()` samples the upper-lid meeting rim vertices (`|x| in (18, 56) mm`, `eyeBlink delta_y < -10 mm`, `y1 < -4 mm`, `v in [144..146]`, `u in [50..145]`).
  - On `rough L` (`33` rim verts), `sal_mended_albedo_rough` carries the dark lash-line band (`rgb ~ (124, 78, 71)`, `lum ~ 87.3`) at `v = 144..145`, `u = 118..123`, so `rough L` passes (`min = 87.3`, `p10 = 87.3 <= 98`, `lidMed = 130.9`, `contrast = 43.5 >= 28`).
  - On `rough R` (`34` rim verts, UV `u = 66..74`, `v = 144..146`), the painted dark lash-line band (`rgb ~ (122, 74, 68)`, `lum ~ 84..85`) sits 2 texels too high at `v = 138..142` (`u = 64..75`), leaving the actual `R` meeting rim at `v = 144..146, u = 66..74` at flat skin (`lum = 129.7..141.5`). Consequently `rough R` reads `min = 129.7`, `p10 = 129.7 > 98`, `contrast = 1.1 < 28` (while `film` passes on both eyes: `L p10=75.9/contrast=48.8`, `R p10=87.7/contrast=37.7`).
- **Outer upper-lid dark dot dips (`B2474 (3)(a)`)**:
  - In `tests/scene.sal.rough-lid-dots-and-crease.test.ts`, `outer_dots` inspects `v in [121..142]` for `R (u in [56..69])` and `L (u in [120..133])` using a `5x5` luminance median filter (`dip = med5 - lum > 6.0`).
  - Because the dark lash-line band (`lum = 83..87`) extends upward into `v = 138..142` on both eyes, its outer corners protrude into the `v = 121..142` skin box: `R` has `1` dipping texel at `(65, 139)` (`lum = 83.8`, `med5 = 129.5`, `dip = 45.7`), and `L` has `5` dipping texels at `(120, 138)`, `(121, 138)`, `(121, 139)`, `(127, 140)`, `(129, 142)` (`lum = 86.8..87.5`, `maxDip = 45.5`). Normals already pass (`normP95 = 3.2 <= 30` on both sides).
- **Proposed mend (not yet built)**:
  - Patch ONLY `images[2]` (`sal_mended_albedo_rough`, `1024x1024` PNG) inside `public/assets/men/sal-head.rough.glb` via a committed Python script beside the GLB:
    1. Replace all dark (`lum < 120`) lash-line bleed texels inside the two outer-upper-lid boxes (`R: u=56..69, v=138..142`; `L: u=120..133, v=138..142`) with smooth local upper-lid skin RGB interpolated from their `v=137` / `v=143` skin neighbors (`lum ~ 131..138`).
    2. Paint the missing `R` upper-lid meeting rim crease at `u = 69..74, v = 144` (`|x| = 34.2..46.9 mm`, strictly inside `|x| < 52 mm` so outer-corner blot guards in `tests/head.sal-b2936-roll-and-blots.test.ts` are untouched) to `rgb = (124, 78, 71)` (`lum = 87.3`), matching `rough L` (`u = 119..123, v = 144`).
  - Leave all geometry (`POSITION`, `NORMAL`, `TEXCOORD_0`, indices, morph targets, `_PART 0..5`, 7 protected rough vertices, eyeballs) byte-for-byte identical to `0743e0b4e`.

## 2. Bars

- **Bar 1 (`B2474 (3)(a)`)**: `rough R` and `rough L` outer upper-lid albedo boxes (`v = 121..142`, `R u = 56..69`, `L u = 120..133`) read `0` dark dot dips (`dip > 6 lum` below `5x5` median) and `normP95 <= 30`.
- **Bar 2 (`B2474 (3)(b)`)**: `rough L` and `rough R` upper-lid meeting rims read `rimP10 <= 98 lum`, `contrast >= 28 lum`, and `rimMin >= 45 lum`.
- **Bar 3 (`B2474 (3)(c)` & Geometry Scope)**: All mesh/geometry/morph bytes of `public/assets/men/sal-head.rough.glb` remain byte-for-byte identical to `0743e0b4e` (`0` new vertices, `0` new triangles, `7` protected rough vertices untouched, `_PART 0..5` untouched).
- **Bar 4 (Budget & Texture Card)**: `public/assets/men/sal-head.rough.glb <= 3,397,200 B`; `sal_mended_albedo_rough` stays `1024x1024` (`11` mip levels, `5.33 MB` in `tests/scene.sal.rough-albedo-card.test.ts`).
- **Bar 5 (Adjacent Lid/Blot/Colour Guards)**: Every currently green row of `tests/head.sal-b2936-roll-and-blots.test.ts`, `tests/scene.sal.lid-edge-and-glint.test.ts`, `tests/scene.sal.k4-brow-and-skin.test.ts`, `tests/scene.sal.rough-albedo-card.test.ts`, `tests/scene.sal.closed-lid-colour.browser.test.ts`, `tests/scene.sal.closed-lid-spread.browser.test.ts`, and `tests/scene.sal.under-eye-color.browser.test.ts` stays green.
- **Bar 6 (Pin Rows & Other Files)**: Both sha256 pin rows (`tests/scene.sal.collar-cap.test.ts` and `tests/head.sal-b4038-laugh-lower-row.test.ts`) stay untouched (no pin written); every other tracked file stays byte-for-byte identical to `0743e0b4e`.

## 3. Forecast

- **Rows turning green (2 of the 9 standing reds)**:
  1. `tests/scene.sal.rough-lid-dots-and-crease.test.ts` -> `B2474 (3)(a)`: `R dip>6 = 0`, `L dip>6 = 0` (`maxDip <= 6.0`, `normP95 = 3.2`).
  2. `tests/scene.sal.rough-lid-dots-and-crease.test.ts` -> `B2474 (3)(b)`: `R min = 87.3`, `R p10 = 87.3`, `R contrast = 43.5` (matching `L min = 87.3`, `L p10 = 87.3`, `L contrast = 43.5`).
- **New red rows forecast by name (sha256 pins left untouched)**:
  1. `tests/scene.sal.collar-cap.test.ts` -> `rough: the cap lies at the depth made for the rough head and the rough body of the tree (rough.cap.json)`
  2. `tests/head.sal-b4038-laugh-lower-row.test.ts` -> `rough: the record speaks of the pair that stands (sha256 of sal-head.rough.glb)`
- **Pre-existing red rows remaining red (7 of 9, unchanged)**: `tests/head.sal-b4038-laugh-lower-row.test.ts` (2 rough strip rows), `tests/scene.sal.lip-rim.test.ts` (1 film row), `tests/world.sal.bodymask.test.ts` (2 missing-record rows), `tests/look.rides.test.ts` (2 missing-module rows).
- **File size**: `sal_mended_albedo_rough` PNG re-encoded with `optimize=True` shrinks by `~50 to 150 B` (`<= 569,893 B`), keeping `public/assets/men/sal-head.rough.glb <= 3,397,200 B`.
- **Seat-view (`70 deg`, `1760x990`) visual change**: At rest and half-blink, Sal's rough right upper-lid meeting rim gains a `1 px`-scale dark lash-line crease matching his left eye, and the faint dark smudges on his rough outer upper lids above the crease clear to lid skin; at full blink (`w = 1.0`), rough closed-lid mean RGB stays within `12` of film per channel and L-vs-R symmetry improves (rough R rim darkening toward rough L).
- **Disk forecast low**: Paper + make + unit tests (no browser): root `>= 1,238 MB` (floor `1,200 MB`, run-low floor `1,225 MB`); `/dev/shm >= 2,300 MB`. If browser tests or seat stills are later run, forecast root low `>= 1,232 MB` (dips `<= 7 MB` during Chromium, returning on exit).
