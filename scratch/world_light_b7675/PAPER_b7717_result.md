# B7717 Result Paper — Item 8 & Item 9 (Rough Tier with Film's Sheen on `donnie_painted`)

- **Timestamp (MT)**: `2026-12-13 09:59 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Plan paper commit**: `67641438e3` (`MEASURED`)
- **Dry-match proof before start**: `DRY_MATCH file=src/world/lights.ts oldGrade=1 (line 1638) oldBlock=1 (line 1641)` (`MEASURED`)
- **Run summary**: ONE start (`timeout 240s node scratch/world_light_b7675/run_b7717.mjs`), **4 rough stills** (`v1_rough_base_filmsheen`, `over_rough_base_filmsheen`, `v1_rough_chg_filmsheen`, `over_rough_chg_filmsheen`), `exit 0` in **`100.60 s`** (`139.40 s` under `240 s` bound). Gate (i) `6,030 MB` (`>= 5,600 MB`), `memLeast 4,465 MB` (`>= 3,000 MB`), `rootLeast 1,865 MB`, `shmLeast 2,881 MB`. `src/world/lights.ts` restored to `07307998` and `/tmp/donnie-body.rough.filmsheen.glb` removed in `finally` (`MEASURED`).
- **Status**: Reading & scratch result only; nothing named, offered, or laid; no bar MET (`STATED`).

---

## 1. Item 7(iii) Forecasts — STOOD or FELL (`MEASURED`)

V1 targets (`+-10.0 / 255`): `donnie_R_hand = [152.0, 97.4, 78.1]`, `donnie_L_hand = [185.0, 115.1, 91.9]` (`STATED`).

| Seat Rough Row (`donnie_painted` = film's sheen `[0.25, 0.171671, 0.131779], 0.50`) | Forecast (Band) | Measured RGB | Miss (`meas - fcst`) | Verdict | `delta_v1` | `maxAbs` / Test Level |
|---|---|---|---|---|---|---|
| `seat_rough_R` as-is (`07307998`) | `[140.9, 94.3, 68.5]` (`+-2.5`) | **`[142.7, 95.9, 69.7]`** | `[+1.8, +1.6, +1.2]` | **STOOD** | `[-9.3, -1.5, -8.4]` | `9.3` (**IN** `+-10`) (`MEASURED`) |
| `seat_rough_L` as-is (`07307998`) | `[195.9, 114.3, 83.3]` (`+-3.0`) | **`[199.0, 118.0, 86.0]`** | `[+3.1, +3.7, +2.7]` | **FELL** (R `+3.1`, G `+3.7` outside `+-3.0`; B `+2.7` stood) | `[+14.0, +2.9, -5.9]` | `14.0` (**OUT** in R) (`MEASURED`) |
| `seat_rough_R` with way (`blue 1.75`) | `[149.3, 100.3, 73.2]` (`+-2.5`) | **`[150.4, 101.4, 74.1]`** | `[+1.1, +1.1, +0.9]` | **STOOD** | `[-1.6, +4.0, -4.0]` | `4.0` (**IN** `+-10`) (`MEASURED`) |
| `seat_rough_L` with way (`blue 1.75`) | `[178.0, 106.3, 73.4]` (`+-3.0`) | **`[181.2, 109.8, 76.2]`** | `[+3.2, +3.5, +2.8]` | **FELL** (R `+3.2`, G `+3.5` outside `+-3.0`; B `+2.8` stood) | `[-3.8, -5.3, -15.7]` | `15.7` (**OUT** in B) (`MEASURED`) |

- **Why left rows came `~3` above forecast (`RECKONED`)**: `sheenRoughness 0.50` widens the Charlie sheen lobe across the broad curved left hand compared to `0.28`, lifting left-hand R/G/B by `[+5.1, +5.5, +4.5]` over `nosheen` rather than `[0.25, 0.17, 0.13]` of white sheen's narrow-lobe lift.
- **Comparison with `blue 1.75` film (`B7703`)**: `seat_rough_R_chg_filmsheen` (`[150.4, 101.4, 74.1]`, `maxAbs 4.0`) matches `film_R` (`[149.4, 101.5, 75.5]`, `maxAbs 4.1`) within `1.0–1.4 / 255`; `seat_rough_L_chg_filmsheen` (`[181.2, 109.8, 76.2]`) matches `film_L` (`[180.5, 111.7, 83.7]`) in R (`+0.7`) and G (`-1.9`) while sitting `7.5` lower in B (`delta_v1 B = -15.7`, OUT) (`MEASURED`).

---

## 2. Over Boxes, Ridge & Knuckle Stripes (`MEASURED`)

| Over Still (`2720x1530`, tick `38936`) | `R_box [1080,300,1380,560]` mean / p99 | `L_box [2360,330,2600,450]` mean / p99 | `L/R` linear |
|---|---|---|---|
| `over_rough_base` white sheen (`b7623`) | `[148.9, 81.5, 53.8]` / `[157, 92, 64]` | `[239.1, 154.3, 124.8]` / `[251, 217, 203]` | — |
| `over_rough_base` no sheen (`b7711`) | `[149.0, 81.3, 53.7]` / `[150, 83, 55]` | `[237.3, 137.1, 104.7]` / `[245, 151, 117]` | — |
| `over_rough_base` **film sheen** (`b7717`) | `[154.1, 86.2, 57.2]` / `[170, 101, 69]` | `[238.6, 143.4, 110.1]` / `[245, 156, 121]` | `[2.66, 2.96, 3.81]` |
| `over_rough_chg` white sheen (`b7703`) | `[151.4, 83.3, 55.1]` / `[179, 103, 70]` | `[189.8, 124.2, 94.3]` / `[245, 214, 200]` | — |
| `over_rough_chg` no sheen (`b7711`) | `[151.6, 83.1, 55.0]` / `[180, 103, 69]` | `[168.6, 92.7, 62.2]` / `[220, 136, 97]` | — |
| `over_rough_chg` **film sheen** (`b7717`) | `[156.6, 88.0, 58.5]` / `[179, 104, 71]` | `[181.8, 106.3, 72.6]` / `[222, 141, 102]` | `[1.42, 1.54, 1.60]` |

- **Ridge & knuckle stripes**: In `over_rough_chg` `L_box`, film's sheen drops `p99` from `[245, 214, 200]` (white sheen) to **`[222, 141, 102]`** (`-23 R, -73 G, -98 B`, only `+2/+5/+5` above `nosheen` `[220, 136, 97]`). Both visually (sheet col 3) and numerically, the chalky white grazing ridge and white knuckle stripes are gone, leaving a soft warm grazing lift (`MEASURED`).

---

## 3. Pixels Differing Outside Donnie's Hands (`MEASURED`)

- **Lighting way itself (`chg vs base`, both on `filmsheen`)**:
  - `seat`: **`0 px`** outside Donnie's hand/wrist region `[780, 400, 1030, 560]`; all 5 other boxes (`vince_R`, `vince_L`, `sal_R`, `sal_L`, `donnie_neck`) = **`0.0`**.
  - `over`: all changed pixels lie on Donnie's hands/wrists/cards (`bbox [877, 214, 2719, 1156]`); zero on Vince/Sal/room (`MEASURED`).
- **Material change (`filmsheen vs white sheen` on `donnie_painted`)**:
  - `donnie_painted` on `donnie-body.rough.glb` is Donnie's entire painted body (neck, head, jacket/lapel, arms, hands), not hands alone.
  - `seat_chg` (`fs vs wh`): **`53,556 px`** (`28,249 > 5`) differ outside `[780, 400, 1030, 560]`, `bbox [937, 280, 1279, 719]` (Donnie's neck/shoulders/jacket; `donnie_neck` box `max_ch = 64.0`); **`vince_R/L = 0.0`**, **`sal_R/L = 0.0`**.
  - `over` (`fs vs wh`): **`344,067 px`** (`base`) / **`342,311 px`** (`chg`) differ outside the two hand+forearm rectangles, `bbox [911, 0, 2370, 1117]` (Donnie's chest/collar/shoulders on `donnie_painted`) (`MEASURED`).

---

## 4. Item 9 Three-Column Sheet (`MEASURED`)

- File: `scratch/world_light_b7675/b7717_kept_sheet.jpg` (`1968x1376`, built strictly from kept files; visually inspected; cells named in picture).
- Columns: `WHITE SHEEN (1.0, #fff, 0.28)` | `NO SHEEN (donnie_painted 0)` | `FILM SHEEN (0.25, #ffd8c0, 0.50)`.
- Rows: `SEAT AS-IS`, `SEAT WAY (blue 1.75)`, `OVER AS-IS`, `OVER WAY (blue 1.75)`.
- Key recorded in `/tmp/world_light_sheet_keys.txt` (not pushed to git) (`STATED`).
