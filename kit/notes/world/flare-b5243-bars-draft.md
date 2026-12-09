# B5243 (3) — Flare Bars Draft (No Build Yet)

Status: DRAFT OF BARS PUSHED AS WORDS FOR `/root` REVIEW (no build yet).
Base: `b8802e5d0a104063ec30605b29b1f86af05ce748` (`agent/whole-game-upper-unread-2`).

## MEASURED Breakdown at Tick 950 (`1360x765`, seat `"eyes"`, `gag.use.flare.strike`)

Boxes: `ring_cloth` (25–55 px cloth ring around tip `830.5,554.8`), `far_wall (850,120)-(1050,260)`, `ceiling (480,10)-(880,80)`.

Rough mean Lum rise vs no-flare (`layers.mask = 0` isolation, MEASURED):
- `as_drawn`: `cloth +54.50`, `wall +34.59`, `ceil +22.34` | `cloth/wall = 1.58x` | `(c) = 0.569`
- `no_glare_only` (`shop.flare.glare` off): `cloth +47.76` (`-6.74`), `wall +28.01` (`-6.58`), `ceil +19.45` (`-2.89`) | `cloth/wall = 1.71x` | `(c) = 0.480`
- `no_shop_shapes_only` (`shop.flare.glare` + `shop.flare.pieces` off): `cloth +36.85`, `wall +3.70` (`-30.89`), `ceil +1.74` (`-20.60`) | `cloth/wall = 9.95x` | `(c) = 0.364`
- `no_baked_only` (`uFlareLevel = 0`): `cloth +54.50` (`0.00`), `wall +32.83` (`-1.76`), `ceil +21.81` (`-0.53`) | `cloth/wall = 1.66x` | `(c) = 0.569`
- `no_light_only` (`world.light.flare` off): `cloth +36.24` (`-18.26`), `wall +34.55` (`-0.04`), `ceil +22.33` (`-0.01`) | `cloth/wall = 1.05x` | `(c) = 0.002`
- `light_only_035` (`world.light.flare` at `0.35x = 0.56`, `decay = 2`, shop shapes & baked off): `cloth +19.11`, `wall +0.03`, `ceil +0.01` | `cloth/wall = 565x` | `(c) = 0.009`

Film (`glare 0.25x, baked 0.25x, world.light.flare 0.35x`, MEASURED):
- `cloth +38.21`, `wall +28.45`, `ceil +19.75` | `(b) = 4.52 <= 12`, `(c) = 0.088 <= 0.35`, `(d)~ = +71.9 >= 12`.

## Proposed Bars (a)–(e) for ONE Trial

- **(a) Row (c) green on both tiers with shop's shapes as they stand**: `R > 240` fraction on the 25–55 px cloth ring `<= 0.35` on both `rough` and `film` (with rows `(b) <= 12` and `(d) >= 12` green). Scaling `world.light.flare` intensity from `1.6` to `0.56` (`0.35x`, keeping `decay = 2`) reaches `(c) = 0.088` film / `0.106` rough; `0.40x` (`0.64`) stays comfortably under `0.35` while keeping higher cloth light.
- **(b) Room fall-off on the drawn picture**: `ring_cloth` mean Lum rise `>= 4.0 * far_wall` mean Lum rise on both `rough` and `film`.
- **(c) Proposed cloth-light floor**:
  - `world.light.flare` alone (with shop shapes and baked flare off) raises `ring_cloth` mean Lum by **`>= +15.0`** (MEASURED at `0.35x` / `0.56`: `+19.11`; at `0.0x`: `0.00`), AND on the drawn picture `ring_cloth` mean Lum rises **`>= +35.0`** with `tests/shop.flareglow.browser.test.ts` row `(d) >= 12` (MEASURED at `0.35x`: `+38.21` film / `+38.04` rough, `(d)~ +71.9`).
  - Why this floor: it prevents meeting `(c)` by turning `world.light.flare` nearly off (at `0x`, cloth drops `-18.26` to `+36.24` from shop shapes alone), while leaving headroom under `(c) <= 0.35` (`0.35x` gives `+19.11` from the light alone and `(c) = 0.088`).
- **(d) No-flare & lamp-out invariance**: every frame with no flare (`flare.level == 0`) is `0 px` changed against base; lamp-out (`?lamp=0`, no flare) print is `0 px` changed against base.
- **(e) What `bakedUniforms.uFlareLevel` and the shop's shapes each must give up for (b) (`cloth >= 4 * far_wall`), in numbers**:
  - At `cloth ≈ +38.2` Lum (with `world.light.flare` at `0.35x`, `decay = 2`), bar (b) requires `far_wall <= +9.55` Lum (a total cut of **`>= 25.0` Lum** from `+34.59`).
  - **World (`src/world/materials.ts`, `bakedUniforms.uFlareLevel`)**: contributes `+1.76` Lum on `far_wall` as drawn (`+3.70` Lum when unmasked by smoke) and `0.00` Lum on `ring_cloth`. Tightening `attenF` reach in `src/world/materials.ts` (e.g., `6 m -> 2.2 m`) or cutting `uFlareLevel` by `75%–100%` on far surfaces gives up **`1.3–3.7` Lum** on `far_wall` with `0` cloth loss.
  - **Shop (`src/shop/flare3d.ts`, `shop.flare.glare` + `shop.flare.pieces` smoke/haze)**: contributes **`+30.89` Lum** on `far_wall` (`+6.58` from `shop.flare.glare` + **`+24.31` from the red-lit haze/smoke sheets in `shop.flare.pieces`**). Even with `uFlareLevel = 0`, `far_wall` stays `+32.83` (`1.16x–1.66x`) until `shop.flare.glare` + `shop.flare.pieces` haze/smoke over the far wall are cut by at least **`~23.3` Lum** (from `+30.89` down to `<= +7.6` Lum on `far_wall`, ~75% reduction in far-wall glare + haze/smoke brightness).
