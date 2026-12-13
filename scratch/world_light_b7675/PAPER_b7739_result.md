# B7739 Item 6 Result Paper — Four Rough Stills on `w028` (`bsSkinMask` Plan) (Scratch Only)

- **Timestamp (MT)**: `2026-12-13 10:56 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Plan paper hash**: `a6dcd7f475` (`PAPER_b7739_plan.md`) (`MEASURED`)
- **Runner hash**: `6685d707b3` (`run_b7730.mjs`, aligned verbatim with `run_b7727.mjs` + B7739 5(ii) patch) (`MEASURED`)
- **Run summary**: ONE start (`timeout 240s node scratch/world_light_b7675/run_b7730.mjs`), **4 rough stills** (`v1_rough_base_w028`, `over_rough_base_w028`, `v1_rough_chg_b7739`, `over_rough_chg_b7739`), **`exit 0` in `96.79 s`** (`143.21 s` under `240 s` bound). Gate (i) `5,752 MB` (`>= 5,600 MB`), `memLeast 4,178 MB` (`>= 3,000 MB`), `rootLeast 1,865 MB`, `shmLeast 2,794 MB`. `src/world/lights.ts` restored to `07307998` (`DIFF_LEN=0`), `/tmp/donnie-body.rough.w028.glb` removed (`NO`), `PGREP_AFTER=0` (`MEASURED`).
- **Status**: Reading & scratch runner only; nothing named, offered, or laid; no bar MET (`STATED`).

---

## Forecasts (`STOOD` / `FELL`) & Hand Status (`IN` / `OUT`) (`MEASURED`)

V1 targets (`+-10.0 / 255`): `donnie_R_hand [152.0, 97.4, 78.1]`, `donnie_L_hand [185.0, 115.1, 91.9]`, `donnie_neck [135.1, 74.2, 45.0]`.

| Box | Forecast (`a6dcd7f475`) | Band | Measured (`chg_b7739`) | Miss | Verdict | `delta_v1` | `maxAbs` | Status |
|---|---|---|---|---|---|---|---|---|
| `seat_rough_R_base_w028` | — (as-is baseline) | — | `[142.2, 96.4, 70.8]` | — | — | `[-9.8, -1.0, -7.3]` | `9.8` | **IN** (`MEASURED`) |
| `seat_rough_L_base_w028` | — (as-is baseline) | — | `[198.4, 118.3, 87.4]` | — | — | `[+13.4, +3.2, -4.5]` | `13.4` | **OUT** in R (`MEASURED`) |
| `seat_rough_R_chg_b7739` | `[150.1, 101.9, 82.8]` | `+-3.0/3.0/3.5` | **`[150.3, 102.0, 76.9]`** | `[+0.2, +0.1, -5.9]` | **FELL** (B `-5.9` outside `+-3.5`; R/G stood) | `[-1.7, +4.6, -1.2]` | **`4.6`** | **IN** (`MEASURED`) |
| `seat_rough_L_chg_b7739` | `[179.9, 109.6, 84.5]` | `+-3.0/3.0/3.5` | **`[181.4, 111.4, 87.4]`** | `[+1.5, +1.8, +2.9]` | **STOOD** | `[-3.6, -3.7, -4.5]` | **`4.5`** | **IN** (`MEASURED`) |
| `over_rough_L_chg_b7739` | `[177.5, 105.7, 80.5]` | `+-4.0/4.0/4.5` | **`[178.4, 106.8, 84.6]`** | `[+0.9, +1.1, +4.1]` | **STOOD** | — | — | (`p99 [227,162,140]`) (`MEASURED`) |
| `bare_neck [1090,315,1126,328]` | `[148.0, 89.0, 60.0]` | `+-10.0` | **`[176.7, 113.9, 83.5]`** | `[+28.7, +24.9, +23.5]` | **FELL** (`delta 0.0` vs base!) | `[+41.6, +39.7, +38.5]` | `41.6` | **OUT** (`MEASURED`) |
| `R_cuff (n=509)` | `[11.9, 10.6, 8.7]` | `+-0.5` | **`[122.8, 101.6, 86.3]`** | `[+110.9, +91.0, +77.6]` | **FELL** (quoted `nosheen` value in plan; actual `chg - base = 0.0`) | — | — | `delta 0.0` vs base (`MEASURED`) |
| `L_cuff/lapel (n=3,434)` | `[22.9, 20.4, 16.5]` | `+-0.5` | **`[76.2, 59.2, 45.9]`** | `[+53.3, +38.8, +29.4]` | **FELL** (quoted `nosheen` value in plan; actual `chg - base = 0.0`) | — | — | `delta 0.0` vs base (`MEASURED`) |

- **Additional boxes (`MEASURED`)**:
  - `over_rough_R_base_w028`: mean `[149.0, 81.4, 53.7]`, `p99 [151.0, 84.0, 56.0]`.
  - `over_rough_R_chg_b7739`: mean `[151.1, 83.0, 62.1]`, `p99 [179.0, 103.0, 79.0]`.
  - `over_rough_L_base_w028`: mean `[238.0, 143.9, 112.3]`, `p99 [245.0, 181.0, 156.0]`.
  - `neck_b1332 [1078,327,1114,335]` (white tee): `[232.1, 180.8, 154.2]` (`0.0` change vs base).

---

## Why `seat_rough_R` B & `bare_neck` Missed (`RECKONED` & `MEASURED`)

1. **`seat_rough_R` B landed at `76.9` (`delta_v1 -1.2`, closer to V1 than forecast `82.8`)**: `bsCapScale` highlight compression (`l.1648`) runs on the right hand BEFORE `MEN_HAND_SPECS` (`l.1754`) multiplies by `0.605`, compressing the `2.149` blue channel more strongly than linear scaling predicted (`RECKONED`).
2. **`bare_neck [1090, 315, 1126, 328]` moved `0.0 / 255`** despite changing BOTH `l.879` (`bsSkinMask`) AND `l.125` (`DONNIE_NECK_FILL_STRENGTH = 0.40 -> 0.16`): visually confirmed in row 3 of `b7739_kept_sheet.jpg`, the bare neck pixels right under Donnie's chin in `room.v1` belong to **`donnie-head` (`donnie_clay_face`)**, NOT `donnie_painted` (`donnie_body`) — which also explains why all 4 `donnie_painted` sheens in B7711–B7727 moved `bare_neck` by `0.0` (`MEASURED`).
3. **`R_cuff` and `L_cuff/lapel` moved `0.0 / 255`** from `base_w028` (`[122.8, 101.6, 86.3]` and `[76.2, 59.2, 45.9]`), confirming `bsSkinMask` leaves all non-skin cloth completely untouched (`MEASURED`).

---

## Sheet (`MEASURED`)

- File: `scratch/world_light_b7675/b7739_kept_sheet.jpg` (`1340x1298`, inspected visually), 2x3 grid with every cell named in the picture: `SEAT HANDS`, `OVER HANDS`, and `BARE NECK` for `BASE w028 (07307998)` (left) vs `CHG B7739` (right).
- One-line key logged outside repo in `/tmp/world_light_sheet_keys.txt` (never pushed).
