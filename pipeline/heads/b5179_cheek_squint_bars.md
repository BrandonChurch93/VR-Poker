# B5179 (3)(a): Sal cheekSquintLeft/Right Neighbour-Point Step Print & Pre-Build Bars

Base: `023fffa224f4b92a8fa4f8780f717ed4c2088a86` (`sal-head.film.glb`, `5,451,236` B) and `a09de37706935bf84f875fe39db1acb01dfda758` (`sal-head.rough.glb`, `3,397,200` B).
Scope: Diagnostic print only (no build) of `cheekSquintLeft` and `cheekSquintRight` largest neighbour-point displacement steps across `_PART=0` mesh edges at weights `1.0` and `0.7` on both tiers, plus pre-build bars awaiting lead authorization.

## Diagnostic print (`_PART=0` mesh edges)
- `film` (`023fffa2`):
  - `cheekSquintLeft` `w=1.0`: `max_disp = 13.21 mm`, largest neighbour step = `5.892 mm` (`dy = 5.884 mm`, `dz = 0.284 mm`, base edge `5.937 mm`, verts `2385-2642`), `p99 = 2.647 mm`, `max_grad = 1.829` (`verts 2357-4375`).
  - `cheekSquintLeft` `w=0.7`: `max_disp = 9.24 mm`, largest neighbour step = `4.124 mm` (`dy = 4.119 mm`, `dz = 0.199 mm`), `p99 = 1.853 mm`, `max_grad = 1.280`.
  - `cheekSquintRight` `w=1.0`: `max_disp = 13.10 mm`, largest neighbour step = `4.797 mm` (`dy = 4.508 mm`, `dz = 1.534 mm`, base edge `5.900 mm`, verts `1201-1205`), `p99 = 2.463 mm`, `max_grad = 2.580` (`verts 4829-4836`).
  - `cheekSquintRight` `w=0.7`: `max_disp = 9.17 mm`, largest neighbour step = `3.358 mm` (`dy = 3.155 mm`, `dz = 1.074 mm`), `p99 = 1.726 mm`, `max_grad = 1.806`.
- `rough` (`a09de3770`):
  - `cheekSquintLeft` `w=1.0`: `max_disp = 13.32 mm`, largest neighbour step = `8.909 mm` (`dy = 7.976 mm`, `dz = 3.923 mm`, base edge `11.967 mm`, verts `1030-1589` at cheek/lower-lid shelf `y=-43.8/-32.8 mm`), `p99 = 3.682 mm`, `max_grad = 2.145` (`verts 2407-2409`).
  - `cheekSquintLeft` `w=0.7`: `max_disp = 9.32 mm`, largest neighbour step = `6.236 mm` (`dy = 5.583 mm`, `dz = 2.746 mm`), `p99 = 2.578 mm`, `max_grad = 1.502`.
  - `cheekSquintRight` `w=1.0`: `max_disp = 13.05 mm`, largest neighbour step = `8.920 mm` (`dy = 8.223 mm`, `dz = 3.249 mm`, base edge `10.769 mm`, verts `549-992` at `y=-33.6/-44.2 mm`), `p99 = 3.617 mm`, `max_grad = 2.181` (`verts 589-2108`).
  - `cheekSquintRight` `w=0.7`: `max_disp = 9.14 mm`, largest neighbour step = `6.244 mm` (`dy = 5.756 mm`, `dz = 2.274 mm`), `p99 = 2.532 mm`, `max_grad = 1.527`.

## Pre-build bars (awaiting lead word before any build)
1. `cheekSquintLeft` / `cheekSquintRight` at `w = 1.0`:
   - `film`: largest neighbour step `<= 2.50 mm` (down from `5.892 / 4.797 mm`), `max_grad <= 0.85` (down from `1.829 / 2.580`).
   - `rough`: largest neighbour step `<= 3.80 mm` (down from `8.909 / 8.920 mm`), `max_grad <= 0.85` (down from `2.145 / 2.181`).
2. Rendered `D2.10#70` & `G5.04#22` (coordinated with `/root/faces_owner_nine`'s F1 copy baseline `flatRowFrac = 0.3859`):
   - `flatRowFrac` reduced toward F1 (`<= 0.50` on `D2.10#70` at `cs=1.0`, down from `0.6650` film / `0.6068` rough) while keeping `underEyeFoldGrad >= 0.25`.
3. Size, geometry, and gate:
   - `+0` B on both GLBs (`film <= 9,500,000` B, `rough <= 3,397,200` B), `0` protected rough vertices moved, `_PART 1..5` untouched, all runnable `tests/head.sal-*.test.ts` green, native `480 x 360` px blind sheet with null row to `/root/sheet_clerk`.
