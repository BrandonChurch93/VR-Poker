# B6260 (4): Next `NOT MET` Row Paper & Forecast — `tests/world.sal.sockets.test.ts` (Sal Brow-to-Lid Socket Hue & Film Left Lift)

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-sockets-b1900-paper` (cut from `0743e0b4e`; `scratch/sal-film-b2844-lower-lid` untouched at `85817524f`; `scratch/sal-film-b6241-lid-curve-paper` untouched at `4dbeb465d`)
Status: Paper & forecast pushed FIRST — NO make, NO browser run yet.

## 1. Row Taken (Untouched by Lids' Forms & Outside Mouths' Scope)
`tests/world.sal.sockets.test.ts` (B1801 (4) & B1900 (2)–(5), 5 `it.fails` rows marked `NOT MET`):
1. Line 180 (`rough`): left socket hue `dh <= 2.0 deg` of cheek (recorded `6.18 deg`).
2. Line 185 (`rough`): right socket hue `dh <= 2.0 deg` of cheek (recorded `4.87 deg`).
3. Line 206 (`film`): left socket band `L` lift `3.0..9.0` above `0.24` baseline (recorded `+2.62`).
4. Line 226 (`film`): left socket hue `dh <= 2.0 deg` of cheek (recorded `6.99 deg`).
5. Line 231 (`film`): right socket hue `dh <= 2.0 deg` of cheek (recorded `4.51 deg`).

Why this row: `faces.sal-laugh-iris.test.ts:61` depends on lower/upper lid geometry; `faces.sal-laugh-eye-arch.test.ts:347` and `head.sal-b4038-laugh-lower-row.test.ts` lie in the mouths' scope (B6241 (3)); `scene.sal.eye-glint.browser.test.ts` is ruled to stay expected failure (B6237 (6)). `world.sal.sockets.test.ts` is purely Sal-head brow-to-lid socket skin albedo/lighting and touches no lid morphs.

## 2. Root-Cause Read from `0743e0b4e` GLB `baseColorTexture` (Read-Only, `0 MB` on `/`)
Both `sal-head.rough.glb` (`1024x1024`) and `sal-head.film.glb` (`2048x2048`) have white `COLOR_0 = (1, 1, 1)` and store skin color in their embedded `baseColorTexture`. Sampling `_PART == 0` skin vertices in the socket band (`y in [0.004..0.022], |x| in [0.018..0.060], z > 0.015`) vs cheek (`y in [-0.055..-0.020], x in [0.025..0.065], z > 0.015`):

| Tier | Region | Mean sRGB `(R, G, B)` | Lab `(L, a, b)` | Hue (deg) | vs Cheek |
| --- | --- | --- | --- | --- | --- |
| `rough` | `cheek` | `(193.6, 115.3, 102.9)` | `(56.81, 29.47, 20.09)` | `34.27` | `0.00` |
| `rough` | `sockL` | `(169.3, 104.5, 97.4)` | `(50.90, 25.08, 14.88)` | `30.69` | **`-3.58`** |
| `rough` | `sockR` | `(175.9, 107.6, 100.6)` | `(52.57, 26.34, 15.40)` | `30.31` | **`-3.96`** |
| `film` | `cheek` | `(195.5, 115.5, 103.5)` | `(57.12, 30.13, 20.19)` | `33.83` | `0.00` |
| `film` | `sockL` | `(155.2, 99.3, 94.8)` | `(47.75, 21.94, 11.85)` | `28.37` | **`-5.46`** |
| `film` | `sockR` | `(160.8, 102.8, 96.9)` | `(49.45, 22.57, 13.00)` | `29.94` | **`-3.89`** |

Both failures share one cause in `baseColorTexture`:
- **Hue mismatch (`dh = 4.5..7.0 deg`)**: the socket skin band is painted cooler/pinker (elevated `B` relative to `G`: `G - B = 4.5..7.1` in sockets vs `12.0..12.4` on cheek).
- **Film `sockL` lift shortfall (`+2.62 < +3.0`)**: `src/world/lights.ts:1400` (`salBrowSnippet`) scales brow-band indirect fill by `diffuseColor.rgb * sbWarm`, where `sbWarm = smoothstep(0.03, 0.09, r - b) * smoothstep(0.06, 0.14, L)`. Because film `sockL` is darker (`L = 47.75` vs `50.90` on rough) and lower in `r - b`, it attenuates `salBrowSnippet` below `+3.0`.

## 3. Proposed Mend (Paper Only — No Build Yet)
- Edit ONLY the socket skin band texels in `baseColorTexture` of `sal-head.rough.glb` and `sal-head.film.glb` (in `/dev/shm` first, no changes to `src/world/lights.ts`, `0` geometry/morph edits, `0` new points/tris):
  - Rasterize a UV mask strictly from `_PART == 0` triangles in the brow-to-lid socket band (`y in [0.002..0.024], |x| in [0.015..0.065], z > 0.012`), feathered smoothly over `4–6` texels and gated off dark brow hair (`L < 28`).
  - Rotate Lab hue of masked skin texels toward cheek hue (`+4.0..+6.0 deg`, primarily trimming excess `B` and slightly lifting warm `R, G` on film `sockL` by `+2..+3 L` to match rough `sockL` `L ~ 50.5`), preserving local `sd(L)` contrast (`>= 12.0`).

## 4. Touched Rows & Forecast
1. `tests/world.sal.sockets.test.ts` (13 rows total, 5 currently `it.fails`):
   - `rough` `dh(sockL, cheek)` & `dh(sockR, cheek)`: forecast **`<= 1.5 deg` (<= 2.0 deg)**, keeping lift in `3.0..9.0` and `sd(L) >= 12.0`.
   - `film` `sockL` lift: forecast **`+3.2..+4.0` (in `3.0..9.0`)**; `dh(sockL, cheek)` & `dh(sockR, cheek)`: forecast **`<= 1.5 deg` (<= 2.0 deg)**, keeping `sd(L) >= 12.0`.
2. Guardrail rows checked for zero regression:
   - `tests/head.sal-b3004-forehead-unchanged.test.ts`: forecast **PASS** (`0` forehead vertices touched; mask strictly `y <= 0.024`).
   - `tests/scene.sal.rough-albedo-card.test.ts` & `tests/scene.sal.k4-brow-and-skin.test.ts`: forecast **PASS** (cheek, brow hair, and lower-lid crease texels untouched).
   - File sizes: `sal-head.rough.glb <= 3,397,200 B`, `sal-head.film.glb <= 9,500,000 B`.
