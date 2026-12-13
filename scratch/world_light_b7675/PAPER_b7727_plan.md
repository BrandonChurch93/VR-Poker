# B7727 Plan Paper — Item 4(i), (ii), and (iii) (Scratch Only)

- **Timestamp (MT)**: `2026-12-13 10:21 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Dry-match proof**: `node scratch/world_light_b7675/dry_check_b7713.mjs` -> `DRY_MATCH file=src/world/lights.ts oldGrade=1 (line 1638) oldBlock=1 (line 1641)` (`MEASURED`)
- **Status**: Reading & scratch runner only; nothing named, offered, or laid; no bar MET (`STATED`).

---

## Item 4(i) — By Sum on Weight-Meant Copy (`[0.28, 0.28, 0.28]` at `0.28`): Smallest Rough-Grade Change (`RECKONED`)

- Measured `w028` with the way (`rough` at `vec3(1.16, 1.02, 1.02)`, `film` at `vec3(1.16, 1.10, 1.75)`):
  - `seat_rough_R`: `[150.1, 101.9, 75.1]`, `delta_v1 = [-1.9, +4.5, -3.0]` (IN).
  - `seat_rough_L`: `[179.9, 109.6, 77.1]`, `delta_v1 = [-5.1, -5.5, -14.8]` (OUT in B alone by `4.8`).
- Only **one number** on the rough branch (`src/world/lights.ts:1639`) needs to move: **blue `1.02 -> 1.30`** (`vec3(1.16, 1.02, 1.30)`), leaving film untouched at `vec3(1.16, 1.10, 1.75)`.
- **Linear-sRGB sum** (separating `bsGrade`-scaled diffuse B from constant sheen B using `nosheen` vs `w028`, with `0.75x–1.0x` ACES compression range):
  - `B = 1.20`: `L_B = [81.3..82.6]` (`dV1 [-10.6..-9.3]`, risks OUT);
  - `B = 1.25`: `L_B = [82.4..84.1]` (`dV1 [-9.5..-7.8]`, `< 0.5` margin if ACES compresses);
  - **`B = 1.30` (`1.275x`)**: **`L_B = [83.4..85.5]` (`dV1 [-8.5..-6.4]`, safely IN)** and **`R_B = [81.7..83.9]` (`dV1 [+3.6..+5.8]`, safely IN)** — smallest clean step with safe margin on both hands (`RECKONED`).

### Forecasts with Bands (`w028` + rough `vec3(1.16, 1.02, 1.30)`, `RECKONED`)

| Target Row | Measured `w028` (`1.02`) | Forecast (`1.30`) | Forecast Band | Forecast `delta_v1` | Expected Status |
|---|---|---|---|---|---|
| `seat_rough_R` (with grade `1.30`) | `[150.1, 101.9, 75.1]` | **`[150.1, 101.9, 82.8]`** | `+-2.5 / +-2.5 / +-3.0` | `[-1.9, +4.5, +4.7]` | **IN** (`RECKONED`) |
| `seat_rough_L` (with grade `1.30`) | `[179.9, 109.6, 77.1]` | **`[179.9, 109.6, 84.5]`** | `+-2.5 / +-2.5 / +-3.0` | `[-5.1, -5.5, -7.4]` | **IN** (`RECKONED`) |
| `over_rough_L` `[2360,330,2600,450]` (`1.30`) | `[177.5, 105.7, 74.6]` | **`[177.5, 105.7, 80.5]`** | `+-3.0 / +-3.0 / +-3.5` | — | (`RECKONED`) |

---

## Item 4(ii) — `tests/world.body.skin.test.ts:20` (`donnie_neck`), Light vs Paint, and Neck Forecast (`MEASURED` & `RECKONED`)

- **What `tests/world.body.skin.test.ts` draws and reads (by file)**: It draws **nothing**. It is a unit test checking (a) `MEN_BODY_SKIN_GRADE` shader injection on dummy `BoxGeometry` meshes (`l.69–103`), and (b) hardcoded `MEASURED` RGB constants (`l.24–43`, from Dec 6 `b1332` `room.v1`, `hand.before-draw`, `seed 1987`, `tick 33`, `rough` & `film`, box `[1078, 327, 1114, 335]`) against `V1_BOXES` (`l.105–114`).
- **Whether that row is red on `07307998`**: By kept vitest execution, **`UNKNOWN`** (not run in this session; by file read its hardcoded constants satisfy `<= 10`). On our kept `07307998` renders, the actual pixels at `[1078, 327, 1114, 335]` (`232.1, 180.8, 154.2` rough / `231.2, 180.1, 152.5` film, clipping white tee) and bare neck `[1090, 315, 1126, 328]` (`176.7, 113.9, 83.5` rough / `175.3, 114.9, 85.5` film) sit `~40–42` above `V1_BOXES.donnie_neck [135.1, 74.2, 45.0]` (`MEASURED`).
- **Light's or paint's?**: **The light's (`MEASURED`)**. Both `rough_w028` (`donnie_painted`, `[176.7, 113.9, 83.5]`) and `film_chg` (`worldMaterial("clay")`, `[175.3, 114.9, 85.5]`) read `+40.2 to +41.6` above V1 on bare neck `[1090, 315, 1126, 328]`, matching within `2.0 / 255` across two completely different materials/paints — isolating the shared lighting (`DONNIE_NECK_FILL_STRENGTH` / lamp at `lights.ts:1652`).
- **Forecast of bare-neck box `[1090, 315, 1126, 328]` under 4(i) (`B = 1.30`)**: **`[176.7, 113.9, 83.5]`** (`+-0.5`, unchanged `0.0` because `lights.ts:1639` mixes to `spec.roughComp` via `smoothstep(0.94, 1.02, vBodySkinWorldPos.y)` and Donnie's neck sits above `y = 1.02`) (`RECKONED`).

---

## Item 4(iii) — Cuff & Lapel Against Approved V1 Picture (`MEASURED`)

- No test file holds Donnie's bomber cuff or lapel RGB levels (all `cuff`/`lapel` hits in `tests/` are player denim cuffs or Sal's jacket geometry).
- Read from a temporary `/tmp` copy of `VR Poker - R4 V1 - 2720x1530.png` (resized to `1280x720`, copy removed immediately after; `references/approved/` untouched):
  - **V1 ref dark cloth in `R_cuff` region `[895, 408, 954, 470]` (`n=447`)**: **`[62.1, 24.4, 29.3]`**.
    - Nearest of the four sheens: **No sheen** (`[21.3, 14.7, 10.9]`, `dist 45.8`), then Film sheen (`[119.0, 79.0, 54.5]`, `dist 82.8`), Weight 0.28 (`[122.8, 101.6, 86.3]`, `dist 113.5`), White sheen (`[174.6, 151.5, 137.7]`, `dist 201.4`).
  - **V1 ref dark cloth in `L_cuff/lapel` region `[965, 385, 1069, 544]` (`n=5,857`)**: **`[47.2, 22.9, 20.9]`**.
    - Nearest of the four sheens: **Film sheen** (`[66.2, 40.1, 25.3]`, `dist 26.0`), then No sheen (`[10.8, 6.4, 4.2]`, `dist 43.3`), Weight 0.28 (`[76.2, 59.2, 45.9]`, `dist 52.8`), White sheen (`[142.1, 117.7, 99.6]`, `dist 155.5`).
  - White sheen (`1.0`) is by far the farthest on both (`3x–4x` worse than the other three) (`MEASURED`).

Runner (`scratch/world_light_b7675/run_b7727.mjs`): 4 rough stills (`v1_rough_base_w028`, `over_rough_base_w028`, `v1_rough_chg_w028_b130`, `over_rough_chg_w028_b130`), bound `240 s`, Gate (i) `>= 5,600 MB`, floor `3,000 MB`, restores `lights.ts` to `07307998` and removes `/tmp/donnie-body.rough.w028.glb` in `finally` (`STATED`).
