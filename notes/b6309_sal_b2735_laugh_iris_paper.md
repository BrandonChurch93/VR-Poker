# B6309 (6): Next Seat-Visible Item Paper & Forecast — `tests/faces.sal-laugh-iris.test.ts` (B2735 (3))

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-b2735-laugh-iris` (cut from `0743e0b4e`; `scratch/sal-sockets-b1900-paper` untouched at `b3e3017eb`)
Status: Paper & forecast pushed FIRST — NO make, NO browser run yet.

## 1. Item Chosen & Why It Is the Worst Seat-Visible Item on Sal's Head
- **Item**: `tests/faces.sal-laugh-iris.test.ts:61` (`B2735 (3)`, currently `it.fails`): *"F1.03 sound laugh and D2.10 performance laugh keep 5..7 px visible iris height on L and R, film and rough"* (at `320x240`, `IOD = 94 px`).
- **Measured baseline on `0743e0b4e`** (`5 of 8` out of `[5.0, 7.0] px`):
  - `film F1.03 L`: `7.00 mm (7.96 px)` — **over** `7.0 px` by `+0.96 px`
  - `film F1.03 R`: **`8.00 mm (9.10 px)`** — **over** `7.0 px` by **`+2.10 px`**
  - `film D2.10 L`: `5.00 mm (5.69 px)` — in band
  - `film D2.10 R`: `6.50 mm (7.39 px)` — **over** `7.0 px` by `+0.39 px`
  - `rough F1.03 L`: `7.00 mm (7.74 px)` — **over** `7.0 px` by `+0.74 px`
  - `rough F1.03 R`: `6.50 mm (7.19 px)` — **over** `7.0 px` by `+0.19 px`
  - `rough D2.10 L`: `6.00 mm (6.63 px)` — in band
  - `rough D2.10 R`: `6.00 mm (6.63 px)` — in band
- **Why it is the worst**:
  - Other open items are either already offered (`head.sal-b2814-l75-lid-split` at `85817524`, `scene.sal.rough-lid-dots-and-crease` at `476df0525`), outside Sal-head scope (mouths: `faces.sal-laugh-eye-arch:347`, `head.sal-b4038-laugh-lower-row`; collar/body; `scene.sal.eye-glint` ruled to stay expected failure), or closed/last (`world.sal.sockets`).
  - On `F1.03` film, Sal's viewer-left eye (`R`) opens to `9.10 px` (`8.00 mm`, `2.10 px` over the `7.0 px` bar) and sits `1.14 px` wider than his viewer-right eye (`L`, `7.96 px`; `1.70 px` wider on `D2.10`). Narrowing a wide-open `9.10 px` laugh eye by `~2.5 px` (`~2.2 mm`, ~30% of slit height) and equalizing L/R is directly tellable at drawn size from the seat.

## 2. Mechanism & Scratch Trial Plan (Zero Lines of `src/faces` Touched)
- Exact shape weights driven by `src/faces` on `0743e0b4e`:
  - `F1.03`: `cheekSquintLeft = 0.60`, `cheekSquintRight = 0.60`, `eyeSquintLeft = 0.00`, `eyeSquintRight = 0.00`.
  - `D2.10`: `cheekSquintLeft = 1.00`, `cheekSquintRight = 1.00`, `eyeSquintLeft = 0.4250`, `eyeSquintRight = 0.3500`.
- Because `F1.03` uses `cheekSquint = 0.60` with `eyeSquint = 0`, while `D2.10` uses `cheekSquint = 1.00` with `eyeSquint = 0.425 / 0.350`, the 2x2 linear morph system `(cheekSquintLeft/Right, eyeSquintLeft/Right)` in `sal-head.{film,rough}.glb` controls `F1.03` and `D2.10` independently:
  - Strengthen lid closure in `cheekSquintLeft/Right` (raising the lower-lid / upper-lid squint smoothly on `_PART == 0` skin only, preserving protected rough vertices `{3778, 3779, 3799, 3806, 3760, 3891, 3734}`, `_PART 1..5`, and zero new points/tris) so `F1.03` drops from `7.19..9.10 px` into **`5.8..6.6 px`**.
  - Rebalance `eyeSquintLeft/Right` slightly so `D2.10` stays centered in **`5.6..6.5 px`** (never squeezing below `5.0 px` on `film L`).
- Scratch build writes ONLY to `/dev/shm/brandon_sal/b6309/sal-head.{film,rough}.glb` (`0 MB` written to `/`).

## 3. Bars & Forecast
- `tests/faces.sal-laugh-iris.test.ts` (`B2735 (3)`): all 8 of 8 readings (`film` & `rough`, `F1.03` & `D2.10`, `L` & `R`) forecast inside **`[5.5, 6.7] px`** (bar `[5.0, 7.0] px`), with L/R symmetry within `<= 0.6 px`.
- Guardrails forecast unchanged (all PASS, no bar moved/reworded):
  - All 16 passing `tests/head.sal-*.test.ts` files (`head.sal-b2611-brow-clearance`, `head.sal-b2936-roll-and-blots`, `head.sal-b2953-scowl-upper-lid`, `head.sal-b2960-half-blink-slivers`, `head.sal-b2960c-laugh-undereye-patches`, `head.sal-b2965-rough-roll-and-lid`, `head.sal-b3004-forehead-unchanged`, `head.sal-b3384-undereye-ridges`, etc.).
  - `head.sal-b2814-l75-lid-split` (lower-lid straightness not worsened on `film`).
  - GLB caps: `film <= 9,500,000 B`, `rough <= 3,397,200 B`, `0` new points/tris, protected rough vertices untouched, `_PART 1..5` untouched.
