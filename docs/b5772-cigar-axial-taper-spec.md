# B5772 (3): Second Cigar Taper Kind — Axial-Coordinate Taper Leaving Band Points Untouched

Words-only specification and point-by-point arithmetic read from base `ae31794f1` git blobs (`eacc94c4...` film, `d2ad543d...` rough). No build is made in this step.

## Root Cause of Band Pinch in `9e1936a9c`

In `9e1936a9c`, the taper mask used world `x < 54 mm`. Because Sal's cigar shaft is angled forward and sideways (`axis = [0.8736, -0.0889, 0.4785]` from near-end centroid `near_c = [15.15, -81.51, 29.16] mm` to far-end centroid `[91.94, -89.32, 71.22] mm`), the cigar band starts at `world x = 35.08 mm` on its inner edge, so a world-`X` cutoff sliced diagonally through the band.

## Named Band Points & Axial Separation (Base `ae31794f1`)

Define axial coordinate `s = (p_world - near_c) . axis` (in mm):

- **Film band points**: `mesh["cigar"].primitives[1]` (`material = "clay_band.001"`), **`192` vertices**, spanning `s in [28.51 .. 43.76] mm` (`world x in [35.08 .. 60.72] mm`, `z in [30.21 .. 58.60] mm`).
  - Overlap with upper-teeth envelope (`x <= 38.75 mm, z <= 41.36 mm`): **`0` vertices**.
- **Rough band points**: `mesh["cigar.001"].primitives[0]` (`material = "clay_cigar_atlas"`), the **`230` vertices** with `s in [28.01 .. 44.26] mm` and distance `< 2.0 mm` to film `clay_band.001`.
  - Overlap with upper-teeth envelope (`x <= 39.26 mm, z <= 39.51 mm`): **`0` vertices**.
- **Cigar vertices inside the upper-teeth envelope (+2 mm margin)**:
  - Film (`x <= 38.75, z <= 41.36`): `86` vertices on `primitives[0]` (`clay_cigar.001`), spanning **`s in [-3.58 .. 17.86] mm`** (all `<= 18.23 mm`, leaving a `10.28 mm` axial gap before the band begins at `s = 28.51 mm`).
  - Rough (`x <= 39.26, z <= 39.51`): `21` vertices on `primitives[0]` (`clay_cigar_atlas`), spanning **`s in [-3.58 .. 0.55] mm`** (leaving a `27.46 mm` axial gap before the rough band zone begins at `s = 28.01 mm`).

## Second Taper Kind (Axial-Only)

- For every cigar vertex with axial coordinate `s`:
  - `s <= 18.5 mm`: full vertical bite-end taper (`w = 1.0`) toward `y_center = -83.2 mm`, vertical scale `0.36`.
  - `18.5 < s < 27.5 mm`: smooth C1 cosine blend `w = 1.0 - smoothstep(18.5, 27.5, s)`.
  - **`s >= 27.5 mm`**: **`w = 0.0` (exact `0.000 mm` move)** — stops `1.01 mm` before film `clay_band.001` (`s = 28.51 mm`) and `0.51 mm` before rough band points (`s = 28.01 mm`).
- Keep `extras.rideM.mouthSmileLeft[1] = +0.002` (`jawOpen[1] = -0.0085`) and the `_PART == 0` rest lip-corner pocket unchanged from `9e1936a9c`.

## Arithmetic Proof on Base Points (Whether Teeth Clearance Bar Still Holds)

Yes — all four tested poses meet the `>= +0.50 mm` upper-teeth Y clearance bar on both tiers with zero band movement:

| Tier | `t1MinY` | `rest` (`cigarMaxY` / `yClr`) | `jawOpen=0.65` (`yClr`) | `jawOpen=1.0` (`yClr`) | `F1.03 f124` laugh (`yClr`) | Band max move |
|---|---|---|---|---|---|---|
| Film | `-75.59 mm` | `-77.23 mm` / **`+1.64 mm`** | **`+7.17 mm`** | **`+10.14 mm`** | **`+5.47 mm`** | **`0.000000 mm`** |
| Rough | `-76.05 mm` | `-77.23 mm` / **`+1.19 mm`** | **`+6.71 mm`** | **`+9.69 mm`** | **`+5.01 mm`** | **`0.000000 mm`** |

Note on `cigarEndsOf` AABB box-middle shift (for completeness): leaving the band untouched reduces the `box.max.y` drop from `-4.479 mm` (`9e1936a9c`) to `-3.199 mm` (`homeTip` AABB-center shift drops from `3.459 mm` to `2.471 mm` in room space; far-end ring vertices remain `0.000000 mm` moved).

## Complete Bar List (6 Standing Bars Unchanged + 1 Band Bar + Disk Stop Margin)

1. Open-mouth `_PART == 1` upper teeth / cigar Y clearance `>= 0.5 mm` (`0.0 mm` penetration) at rest, `jawOpen 0.65..1.0`, and `F1.03 f124` laugh peak (both tiers).
2. Rest shut-mouth cigar near-end seated inside parted lip-corner pocket on `_PART == 0` (`>= 1.5 mm` opening, both tiers).
3. `_PART 1..5` moved `0.000 mm` (both tiers).
4. Protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}` moved `0.000 mm`.
5. All standing head rows hold with none new red.
6. `sal-head.film.glb <= 9,500,000 B`, `sal-head.rough.glb <= 3,397,200 B`, `0` draws added.
7. **New band bar**: All `192` film `clay_band.001` vertices and all `230` rough band vertices (`s >= 27.5 mm`) move **`<= 0.000 mm` (`0.000 mm` exact)**.
8. **Disk stop margin**: Root stop `650 MB` + named margin **`50 MB`** = **`700 MB`** minimum free on `/` before any build runs (currently `716 MB`).
