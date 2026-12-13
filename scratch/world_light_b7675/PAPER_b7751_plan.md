# B7751 Plan Paper — Item 5(i)–(iii) (Pushed Before Any Start, Scratch Only)

- **Timestamp (MT)**: `2026-12-13 11:24 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Runner**: `scratch/world_light_b7675/run_b7751.mjs` (`STATED`)

---

## 5(i) — Plan, Runner, and Forecasts (Forecasts First, B7744 Form) (`STATED` & `RECKONED`)

### Forecasts for the ONE granted start (3 stills, change typed for run alone)

| Still | Box / Reading | Forecast RGB (`RECKONED`) | Forecast `delta_v1` / Rule | Tolerance for `STOOD` |
|---|---|---|---|---|
| 1. `v1_film_chg_b7751` (Donnie film seat) | `seat_film_R_chg` | `[152.4, 101.8, 77.7]` | `[+0.4, +4.4, -0.4]`, `maxAbs 4.4`, IN (`<= 10.0`) | `+-3.0 / 255` per channel & IN |
| 1. `v1_film_chg_b7751` (Donnie film seat) | `seat_film_L_chg` | `[184.5, 110.7, 92.3]` | `[-0.5, -4.4, +0.4]`, `maxAbs 4.4`, IN (`<= 10.0`) | `+-3.0 / 255` per channel & IN |
| 2. `over_film_chg_b7751` (Donnie film over table) | `over_film_R_chg` | mean `[165.1, 95.5, 76.8]` | Softer/broader lighter band across near hand back than rough `w028` | `+-5.0 / 255` per channel |
| 2. `over_film_chg_b7751` (Donnie film over table) | `over_film_L_chg` | mean `[184.5, 105.0, 87.6]` | `p99 <= [235, 145, 125]` (no blow-out) | `+-5.0 / 255` per channel & `p99` bound |
| 3. `v1_rough_chg_b7751` (Donnie rough seat, `w028`) | `seat_rough_R_chg` | `[150.3, 102.0, 76.9]` | `[-1.7, +4.6, -1.2]`, `maxAbs 4.6`, IN (`0.0` diff from B7739/B7744) | `+-0.2 / 255` per channel & IN |
| 3. `v1_rough_chg_b7751` (Donnie rough seat, `w028`) | `seat_rough_L_chg` | `[189.2, 119.6, 95.9]` | `[+4.2, +4.5, +4.0]`, `maxAbs 4.5`, IN (`0.0` diff from B7739/B7744) | `+-0.2 / 255` per channel & IN |

### Run Plan (`run_b7751.mjs`)
- **ONE start**, no retry, external `timeout 300s`, internal bound `295 s`, Gate (i) `MemAvailable >= 5,600 MB`, floors `MemAvailable >= 3,000 MB` and `/` free `>= 1,000 MB`, `MANIFEST 15 OK` check before start, one Chromium at a time.
- **Change typed for run alone** (`src/world/lights.ts`, restored to `0` byte diff in `finally`): B7744 change (`l.879` mask -> `"bsSkinMask"`, `l.1639` rough grade `vec3(1.526, 1.511, 2.149)`, `l.1640–1653` way Part 2 removing `bsDonnieLScale`, `l.200` `DONNIE_NECK_FILL_STRENGTH = 0.16`) **with film hand grade at our B7749 sum `vec3(1.26, 1.19, 1.95)`**.
- **3 stills drawn** (at most 3):
  1. `v1_film_chg_b7751` (`tier=film`, `1280x720`, `room.v1`, `hand.before-draw`, `seed 1987`, `tick 33`);
  2. `over_film_chg_b7751` (`tier=film`, `2720x1530`, `eyes`, `night.first`, `seed 1987`, `tick 38936`, `CAM_OVER`, `autoplay=1`, `captions=0`);
  3. `v1_rough_chg_b7751` (`tier=rough`, `w028` via `page.route` as B7744 ran it, `1280x720`, `room.v1`, `hand.before-draw`, `seed 1987`, `tick 33`).
- **Contact sheet (`b7751_kept_sheet.jpg`)**: pairs our 3 kept base stills (`07307998`: `/dev/shm/b7744_out/v1_film_base.png`, `/dev/shm/b7675_out/over_film_base.png`, `/dev/shm/b7744_out/v1_rough_base_w028.png`) on the left beside the 3 new B7751 change stills on the right.
- **Cleanup**: `finally` restores `src/world/lights.ts` to `07307998` (`0` byte diff), deletes `/tmp/donnie-body.rough.w028.glb`, closes browser & Vite (`0` Chromium left).

---

## 5(ii) — What `w028` Sets vs On-Disk GLBs (`MEASURED` by file read)

Files read: `public/assets/men/donnie-body.rough.glb`, `public/assets/men/donnie-body.film.glb`, `scratch/world_light_b7675/run_b7730.mjs:72–74`, `scratch/world_light_b7675/run_b7744.mjs:69–71`.
- **On disk in `public/assets/men/donnie-body.rough.glb` (`donnie_painted`)**: `KHR_materials_sheen` has **`sheenColorFactor: [1, 1, 1]`** and **`sheenRoughnessFactor: 0.28`** (confirming the men's builder's papers: `0.28` is sheen roughness and sheen colour is `[1, 1, 1]`).
- **On disk in `public/assets/men/donnie-body.film.glb` (`donnie_clay_skin`)**: `KHR_materials_sheen` has **`sheenColorFactor: [1.0, 1.0, 1.0]`** and **`sheenRoughnessFactor: 0.5`**.
- **What our `w028` scratch copy sets (`run_b7730.mjs:73`, `run_b7744.mjs:70`)**: keeps `sheenRoughnessFactor: 0.28` and overwrites **`sheenColorFactor` from `[1, 1, 1]` to `[0.28, 0.28, 0.28]`**.
- **Which our kept stills were drawn with**:
  - Kept **rough** stills (`b7739_kept_sheet.jpg` and the rough Vince/Sal pane of `b7744_kept_sheet.jpg`): drawn with **`w028`** (`sheenColorFactor [0.28, 0.28, 0.28]`, `sheenRoughnessFactor 0.28`).
  - Kept **film** stills (Donnie film pane of `b7744_kept_sheet.jpg`): drawn with the **on-disk** `donnie-body.film.glb` (`sheenColorFactor [1.0, 1.0, 1.0]`, `sheenRoughnessFactor 0.5`).

---

## 5(iii) — What Draws the Pale Washed Band on the Rough Near Hand (`MEASURED` by file read & `RECKONED`)

Files read: `src/world/lights.ts:216–224, 1638–1685`, `scratch/world_light_b7675/dry_check_b7713.mjs`, `scratch/world_light_b7675/b7739_kept_sheet.jpg`.
- **What draws the pale washed band across the back of Donnie's near (R) hand in the rough over-table view with the change**:
  1. **Primary driver — the cap transition of way Part 2 (`bsCapScale`, `lights.ts:1640–1650`) combined with the `y`-height grade ramp (`donnieCompExpr`, `lights.ts:1639`)**:
     - In base (`07307998`), `bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt` held `bsUp = 1.0` across the entire R hand, so `capSnippet` (`capStart 0.04, capKnee 0.068`) compressed the whole hand uniformly.
     - With way Part 2, `bsUp` switches to `smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt`. Across the curved mid-back / knuckle ridge of the near hand (`vBodySkinWorldNY` dropping through `0.72 -> 0.32` while `y <= 0.96`), **`bsCapScale` releases its compression** on pixels that still face the overhead lamp AND still receive the full `[1.526, 1.511, 2.149]` rough grade (blue boosted `2.149x`), whereas higher up toward the wrist (`y -> 1.02`) `bsGrade` ramps down to `[0.88, 0.86, 0.82]` and upward-facing pixels (`NY > 0.72`) remain capped.
  2. **Secondary contributor — the shadow bounce (`bounceSide = ""`, `lights.ts:1643, 1683`)**: lifts the lower edge of the band where `directDiffuse` drops below `shadowHi = 0.28` (`[0.45, 0.30, 0.36]`).
  3. **Sheen (`KHR_materials_sheen`)**: identical between base `w028` and change `w028` (and absent as a band in base `w028`), so sheen is **not** what creates the new band, though its `0.28` sharp grazing highlight adds slight pallor along the top ridge.
- **Forecast of the band on film (`over_film_chg_b7751`)**: the same `bsUp` cap-release mechanism exists on film, so a **milder, broader lighter band** will appear across the curved back of the near hand, **significantly softer and less pale** than rough `w028` because (a) film's `y`-ramp (`[1.26, 1.19, 1.95] -> [1.0, 1.0, 1.0]`) has a much gentler step than rough's (`[1.526, 1.511, 2.149] -> [0.88, 0.86, 0.82]`), (b) `donnie_clay_skin` has broader `sheenRoughnessFactor 0.5` instead of `0.28`, and (c) the film mesh is smoother across the back of the hand (`RECKONED`).
