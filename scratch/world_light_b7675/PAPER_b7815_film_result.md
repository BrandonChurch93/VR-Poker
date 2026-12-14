# B7815 Item 2(v) Film Result Paper (`1280x720` `room.v1`, `tier=film`, `hand.before-draw`, `seed 1987`, `tick 4416`)

- **Timestamp (MT)**: `2026-12-14 11:17 MST` (`MEASURED`)
- **Pre-start commit**: `4d8d782c96` (`PAPER_b7815_prestart.md`; 15 film forecasts + film sum `3,335 MB`).
- **Telemetry (`MEASURED`)**: ONE film start, 2 stills in **`177.40 s`** (`v1_film_scratch` `88.59 s`, `v1_film_base` `85.84 s`), **`memLeast = 3,251 MB >= 3,000 MB`** (`STOOD`), `rootLeast = 1,831 MB`, `shmLeast = 2,723 MB`, `0` Chromium left.
- **Full-frame diff (`MEASURED`)**: `6,803` changed px, `max_abs = 69.0`, `bbox = [904, 310, 1143, 542]` (strictly Donnie's neck/throat + left hand; `0` px changed left of `x = 904`).

---

## 15 Film Box Readings & Forecast Verdicts (`scratch - base`, `MEASURED`)

| # | Box (corners) | Base (`07307998`) | Scratch (`HEAD`) | Delta (`scratch - base`) | `max_px_diff` | Verdict vs `4d8d782c96` |
|---:|---|---|---|---|---:|---|
| 1 | `donnie_neck [1090, 315, 1126, 328]` | `[175.3, 114.9, 85.5]` | `[144.9, 75.3, 44.6]` | **`[-30.4, -39.6, -40.9]`** | `66.0` | **STOOD** |
| 2 | `donnie_throat [1095, 321, 1111, 336]` | `[221.3, 158.4, 124.8]` | `[189.3, 104.1, 62.1]` | **`[-32.0, -54.3, -62.7]`** | `69.0` | **STOOD** |
| 3 | `donnie_chin [1060, 290, 1085, 308]` | `[231.5, 168.3, 133.1]` | `[231.5, 168.3, 133.1]` | `[0.0, 0.0, 0.0]` | `0.0` | **STOOD** |
| 4 | `donnie_jaw [1115, 285, 1155, 305]` | `[172.8, 109.4, 78.2]` | `[172.8, 109.4, 78.2]` | `[0.0, 0.0, 0.0]` | `0.0` | **STOOD** |
| 5 | `donnie_band_wrist [800, 420, 860, 450]` | `[92.9, 45.8, 45.4]` | `[92.9, 45.8, 45.4]` | `[0.0, 0.0, 0.0]` | `0.0` | **STOOD** |
| 6 | `donnie_band_arm [960, 415, 1030, 455]` | `[189.4, 161.6, 141.2]` | `[189.4, 161.6, 141.2]` | `[0.0, 0.0, 0.0]` | `0.0` | **STOOD** |
| 7 | `donnie_R_hand [820, 430, 895, 480]` | raw `[118.1, 78.6, 57.2]` / skin `[129.0, 87.8, 62.0]` | identical | `[0.0, 0.0, 0.0]` | `0.0` | **FELL** (on film `hand_R` has `bsDonnieL = 0.0`, unlike rough) |
| 8 | `donnie_R_hand_outer_wrist [835, 445, 895, 470]` | raw `[131.3, 92.4, 68.7]` / skin `[130.3, 91.1, 67.1]` | identical | `[0.0, 0.0, 0.0]` | `0.0` | **FELL** (same: `0` px changed left of `x = 904` on film) |
| 9 | `donnie_L_hand [895, 465, 970, 520]` | raw `[177.9, 104.1, 73.2]` / skin `[186.0, 108.4, 76.5]` | raw `[170.0, 106.1, 72.0]` / skin `[177.7, 110.5, 75.3]` | raw **`[-7.9, +2.0, -1.2]`** / skin **`[-8.3, +2.1, -1.2]`** | `18.0` | **FELL** on R magnitude (`-7.9` vs `-24..-11`; G `+2.0` and B `-1.2` in band) |
| 10 | `vince_R_hand [312, 518, 375, 545]` | `[193.3, 132.6, 100.4]` | `[193.3, 132.6, 100.4]` | `[0.0, 0.0, 0.0]` | `0.0` | **STOOD** |
| 11 | `vince_L_hand [415, 420, 445, 444]` | `[105.5, 62.7, 43.0]` | `[105.5, 62.7, 43.0]` | `[0.0, 0.0, 0.0]` | `0.0` | **STOOD** |
| 12 | `sal_R_hand [556, 368, 594, 384]` | `[195.7, 122.3, 99.8]` | `[195.7, 122.3, 99.8]` | `[0.0, 0.0, 0.0]` | `0.0` | **STOOD** |
| 13 | `sal_L_hand [734, 392, 760, 408]` | `[102.2, 32.6, 43.1]` | `[102.2, 32.6, 43.1]` | `[0.0, 0.0, 0.0]` | `0.0` | **STOOD** |
| 14 | `L_hand minus donnie_neck` (`R_hand - neck`) | `[+2.6, -10.8, -12.3]` (`[-57.2, -36.3, -28.3]`) | `[+25.1, +30.8, +27.4]` (`[-26.8, +3.3, +12.6]`) | **`[+22.5, +41.6, +39.7]`** (`[+30.4, +39.6, +40.9]`) | — | **STOOD** |
| 15 | `L_hand minus donnie_throat` (`R_hand - throat`) | `[-43.4, -54.3, -51.6]` (`[-103.2, -79.8, -67.6]`) | `[-19.3, +2.0, +9.9]` (`[-71.2, -25.5, -4.9]`) | **`[+24.1, +56.3, +61.5]`** (`[+32.0, +54.3, +62.7]`) | — | **STOOD** |

- **Summary**: **`12 / 15` STOOD**, **`3 / 15` FELL** (`donnie_R_hand`, `donnie_R_hand_outer_wrist`, `donnie_L_hand` R magnitude); memory floor forecast **STOOD** (`memLeast = 3,251 MB >= 3,000 MB`).
- **Sheet**: `scratch/world_light_b7675/b7815_film_sheet.jpg` (`1=tree_as_it_stands_07307998_film, 2=scratch_branch_3neck_plus_vec3_1_46_film`).
