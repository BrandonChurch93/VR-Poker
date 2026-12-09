# B5153 (3): Sal Hanging Brow Strands — Diagnostic Print & Pre-Build Bars

Base: `023fffa224f4b92a8fa4f8780f717ed4c2088a86` (`sal-head.film.glb`, `5,451,236` B) and `a09de37706935bf84f875fe39db1acb01dfda758` (`sal-head.rough.glb`, `3,397,200` B).
Scope: Diagnostic print of Sal's hanging brow strands, lighter specks between strands, and flat lighter under-brow lobes on both tiers (`film` and `rough`), close (`fov=13.3`) and from the player seat (`fov=38.0`), on `F1.03` f0 (rest) and f124 (laugh), plus pre-build bars before any build. Sal's brow hair lives inside the head's baseColor/normal textures and sculpted brow ridge in `sal-head.{film|rough}.glb` (no separate hair GLB).

## Diagnostic print (480 x 360 native px, pure brow band above eyes)
- `rough` close (`fov=13.3`):
  - `f0` rest: viewer-left (Sal R) `max_hang = 5.3 px`, `4` strands (`x=115, 189, 192..196, 208`), `5` bright specks, `152` under-lobe px (`max_drop = 11 px`); viewer-right (Sal L) `max_hang = 3.9 px`, `3` strands (`x=269, 289, 321..330`), `2` bright specks, `217` under-lobe px (`max_drop = 18 px`).
  - `f124` laugh: viewer-left (Sal R) `max_hang = 9.2 px`, `5` strands (`x=115, 121..153, 195..197, 199, 207..211`), `28` bright specks, `323` under-lobe px (`max_drop = 43 px`); viewer-right (Sal L) `max_hang = 7.0 px`, `5` strands (`x=288..290, 317, 323..325, 327..329, 354..355`), `1` bright speck, `203` under-lobe px (`max_drop = 11 px`).
- `film` close (`fov=13.3`):
  - `f0` rest: viewer-left (Sal R) `max_hang = 5.8 px`, `4` strands (`x=123..130, 144, 149, 176..189`), `8` specks, `253` under-lobe px (`max_drop = 8 px`); viewer-right (Sal L) `max_hang = 5.9 px`, `6` strands (`x=287, 289..294, 297..299, 302, 332..333, 350..356`), `13` specks, `253` under-lobe px (`max_drop = 11 px`).
  - `f124` laugh: viewer-left (Sal R) `max_hang = 7.5 px`, `2` strands (`x=123..135, 180..191`), `2` specks, `307` under-lobe px (`max_drop = 30 px`); viewer-right (Sal L) `max_hang = 6.3 px`, `3` strands (`x=285..303, 331, 347..355`), `8` specks, `203` under-lobe px (`max_drop = 13 px`).
- From the seat (`fov=38.0`, both tiers, `f0` and `f124`):
  - `film`: `0.0 px` max hang (`0` strands >= `1.0 px`), `0` specks, `0` under-lobe px.
  - `rough`: `0.0–0.2 px` max hang (`0` strands >= `1.0 px`), `0` specks, `0–2` under-lobe px.

## Hard bars (all must hold before any carry)
1. Close-up (`fov=13.3`, `480 x 360`, `f0` and `f124`, both brows):
   - Dark hanging strand protrusion below smooth brow arch: `max_hang <= 3.0 px` (down from `5.3–9.2 px` rough, `5.8–7.5 px` film).
   - Bright skin specks enclosed between strands: `<= 2 px` per brow (down from up to `28 px` rough, `13 px` film).
   - Flat lighter under-brow lobe (`90 <= luma < 130` below dark brow): `under_lobe <= 120 px` and `max_drop <= 6 px` on `f0` (down from `152–253 px`, `max_drop = 8–18 px`).
2. Seat (`fov=38.0`, `480 x 360`): `0` strands >= `1.0 px`, `0` specks, `<= 2` under-lobe px (no regression).
3. Size and geometry:
   - `sal-head.rough.glb <= 3,397,200` B (`+0` B); `sal-head.film.glb <= 9,500,000` B (`+0` B).
   - `0` draws added, `0` protected rough vertices moved, `_PART 1..5` untouched, `tests/scene.sal.b2518-brow-fold-nostril.test.ts` stays green on both tiers.
4. Visual gate:
   - Native `480 x 360` px blind sheet with null row to `/root/sheet_clerk` (key to `/root` alone) before any carry.
