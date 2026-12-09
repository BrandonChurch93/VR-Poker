# B5179 (3)(b): Sal Under-Collar Dark Part Identification & Pre-Build Bars

Base: `023fffa224f4b92a8fa4f8780f717ed4c2088a86` (`sal-head.film.glb`, `5,451,236` B) and `a09de37706935bf84f875fe39db1acb01dfda758` (`sal-head.rough.glb`, `3,397,200` B).
Scope: Identification print only (no build) for the `163 px` dark head part under the collar reported by `/root/sal_scene_second`, plus pre-build bars awaiting lead authorization.

## Diagnostic print (under-collar geometry & paint, `y < -145 mm`)
- Part name in our GLBs:
  - `sal-head.film.glb`: node `head`, mesh `head`, primitive `0`, `_PART = 0`, material `clay_head` (`baseColorTexture` = embedded `image[4]`, `2048 x 2048` JPEG; `COLOR_0 = [1.0, 1.0, 1.0]`).
  - `sal-head.rough.glb`: node `head`, mesh `head.001`, primitive `0`, `_PART = 0`, material `clay_head.002` (`baseColorTexture` = embedded `image[2]`, `1024 x 1024` PNG; `COLOR_0 = [1.0, 1.0, 1.0]`).
- Is the dark paint the file's own? **Yes — baked directly into each GLB's own `baseColorTexture`** (residual dark maroon-brown jacket/collar paint on the lower neck skirt of `_PART = 0` below `y = -145 mm`, down to `y = -248 mm`; `COLOR_0` is `[1.0, 1.0, 1.0]`):
  - `film`: `953` verts with `y < -145 mm` (`363` verts have `baseColorTexture` `luma < 110`, median RGB `[106, 64, 66]`, min `[76, 28, 32]`, luma `76.8`, bbox `x=[-85.0, 84.0], y=[-248.0, -145.1], z=[-165.4, -24.2] mm`, including `19` viewer-left front collar verts at `x < -40, z > -40` with median RGB `[101, 60, 64]`).
  - `rough`: `84` verts with `y < -145 mm` (`17` verts have `baseColorTexture` `luma < 110`, median RGB `[112, 69, 68]`, min `[92, 48, 46]`, luma `81.8`, bbox `x=[-19.3, 74.0], y=[-248.0, -152.0], z=[-165.2, -86.6] mm`).

## Pre-build bars (awaiting lead word before any build)
1. Under-collar dark paint on `head` (`_PART = 0`, `y < -145 mm`):
   - `0` vertices with `baseColorTexture` `luma < 115` on the front/side neck skirt (`y < -145 mm`, `z > -90 mm`) on both tiers (repainted cleanly to Sal's lower-neck skin RGB `[195, 130, 118]` and/or tucked cleanly inside the shirt collar without creating a collar gap).
   - Sal's scene part-colour print dark-head-under-collar pixel count `<= 10 px` (down from `163 px`).
2. Size, geometry, and gate:
   - `+0` B on both GLBs (`film <= 9,500,000` B, `rough <= 3,397,200` B), `0` protected rough vertices moved, `_PART 1..5` untouched, all runnable `tests/head.sal-*.test.ts` green, native `480 x 360` px blind sheet with null row to `/root/sheet_clerk`.
