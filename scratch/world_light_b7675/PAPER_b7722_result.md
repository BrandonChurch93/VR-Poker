# B7722 Result Paper — Item 8 & Item 9 (Rough Tier with Weight Meant `[0.28, 0.28, 0.28]` at `0.28`)

- **Timestamp (MT)**: `2026-12-13 10:12 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Plan paper commit**: `097713f2cd` (`MEASURED`)
- **Dry-match proof before start**: `DRY_MATCH file=src/world/lights.ts oldGrade=1 (line 1638) oldBlock=1 (line 1641)` (`MEASURED`)
- **Run summary**: ONE start (`timeout 240s node scratch/world_light_b7675/run_b7722.mjs`), **4 rough stills** (`v1_rough_base_w028`, `over_rough_base_w028`, `v1_rough_chg_w028`, `over_rough_chg_w028`), `exit 0` in **`99.67 s`** (`140.33 s` under `240 s` bound). Gate (i) `6,008 MB` (`>= 5,600 MB`), `memLeast 4,405 MB` (`>= 3,000 MB`), `rootLeast 1,865 MB`, `shmLeast 2,852 MB`. `src/world/lights.ts` restored to `07307998` and `/tmp/donnie-body.rough.w028.glb` removed in `finally` (`MEASURED`).
- **Status**: Reading & scratch result only; nothing named, offered, or laid; no bar MET (`STATED`).

---

## 1. Item 7(v) Forecasts — ALL FOUR STOOD (`MEASURED`)

V1 targets (`+-10.0 / 255`): `donnie_R_hand = [152.0, 97.4, 78.1]`, `donnie_L_hand = [185.0, 115.1, 91.9]` (`STATED`).

| Seat Rough Row (`donnie_painted` = `[0.28, 0.28, 0.28]`, `0.28`) | Forecast (Band) | Measured RGB | Miss (`meas - fcst`) | Verdict | `delta_v1` | `maxAbs` / Test Level |
|---|---|---|---|---|---|---|
| `seat_rough_R` as-is (`07307998`) | `[141.7, 95.9, 70.5]` (`+-2.5`) | **`[142.2, 96.4, 70.8]`** | `[+0.5, +0.5, +0.3]` | **STOOD** | `[-9.8, -1.0, -7.3]` | `9.8` (**IN** `+-10`) (`MEASURED`) |
| `seat_rough_L` as-is (`07307998`) | `[197.1, 117.1, 86.7]` (`+-3.0`) | **`[198.4, 118.3, 87.4]`** | `[+1.3, +1.2, +0.7]` | **STOOD** | `[+13.4, +3.2, -4.5]` | `13.4` (**OUT** in R) (`MEASURED`) |
| `seat_rough_R` with way (`blue 1.75`) | `[149.8, 101.5, 74.9]` (`+-2.5`) | **`[150.1, 101.9, 75.1]`** | `[+0.3, +0.4, +0.2]` | **STOOD** | `[-1.9, +4.5, -3.0]` | `4.5` (**IN** `+-10`) (`MEASURED`) |
| `seat_rough_L` with way (`blue 1.75`) | `[179.0, 108.7, 76.5]` (`+-3.0`) | **`[179.9, 109.6, 77.1]`** | `[+0.9, +0.9, +0.6]` | **STOOD** | `[-5.1, -5.5, -14.8]` | `14.8` (**OUT** in B) (`MEASURED`) |

- **Over (`2720x1530`, tick `38936`) with `[0.28, 0.28, 0.28]` at `0.28`**:
  - `over_rough_base_w028`: `R_box` mean `[149.0, 81.4, 53.7]` (`p99 [151, 84, 56]`), `L_box` mean `[238.0, 143.9, 112.3]` (`p99 [245, 181, 156]`).
  - `over_rough_chg_w028`: `R_box` mean `[151.6, 83.2, 55.0]` (`p99 [180, 103, 69]`), `L_box` mean `[177.5, 105.7, 74.6]` (`p99 [222, 160, 133]`, down `-23 R, -54 G, -67 B` from white sheen `[245, 214, 200]`) (`MEASURED`).

---

## 2. Neck and Cuff Across All Four Columns (`MEASURED`)

As-is (`07307998`) and with the way (`blue 1.75`) are identical (`0.0` diff) on both neck boxes and both cuff masks across all four columns (`MEASURED`).
Test level of record for `donnie_neck`: `V1_BOXES.donnie_neck = [135.1, 74.2, 45.0]` (`+-10.0 / 255`, `tests/world.body.skin.test.ts:20`).

| Region (Seat, as-is = with way) | White (`1.0, #fff, 0.28`) | None (`0`) | Film's (`0.25, #ffd8c0, 0.50`) | Weight Meant (`0.28, #fff, 0.28`) |
|---|---|---|---|---|
| `donnie_neck` (`b1332` box `[1078,327,1114,335]`) | `[232.7, 181.6, 155.3]` | `[231.7, 180.2, 153.4]` | `[232.2, 180.5, 153.6]` | **`[232.1, 180.8, 154.2]`** (`max 109.2`, OUT; box clips white tee) |
| `donnie_neck` clean skin `[1090,315,1126,328]` | `[177.7, 114.9, 84.8]` | `[175.1, 112.3, 82.1]` | `[176.6, 113.4, 82.9]` | **`[176.7, 113.9, 83.5]`** (`max 41.6`, OUT) |
| `R_cuff` (`n=509`) mean / p95 | `[174.6, 151.5, 137.7]` / `[255, 236, 231]` | `[21.3, 14.7, 10.9]` / `[41, 30, 24]` | `[119.0, 79.0, 54.5]` / `[187, 132, 96]` | **`[122.8, 101.6, 86.3]`** / `[232, 203, 187]` |
| `L_cuff/lapel` (`n=3434`) mean / p95 | `[142.1, 117.7, 99.6]` / `[235, 207, 192]` | `[10.8, 6.4, 4.2]` / `[28.4, 16.0, 9.0]` | `[66.2, 40.1, 25.3]` / `[122, 78, 51]` | **`[76.2, 59.2, 45.9]`** / `[162, 132, 109]` |

---

## 3. Item 9 Four-Column Sheet (`MEASURED`)

- File: `scratch/world_light_b7675/b7722_kept_sheet.jpg` (`1970x1074`, built strictly from kept files; visually inspected; all 16 cells named in picture).
- Columns: `WHITE SHEEN (1.0, #fff, 0.28)` | `NO SHEEN (donnie_painted 0)` | `FILM SHEEN (0.25, #ffd8c0, 0.50)` | `WEIGHT MEANT (0.28, #fff, 0.28)`.
- Rows: `SEAT AS-IS`, `SEAT WAY (blue 1.75)`, `OVER AS-IS`, `OVER WAY (blue 1.75)`.
- Key logged in `/tmp/world_light_sheet_keys.txt` (never pushed to git) (`STATED`).
