# B7825 Item 2(i) Paper — Visual & Pixel Audit of Every Other Box in `PAPER_b7815_film_result.md`

- **Timestamp (MT)**: `2026-12-14 11:55 MST` (`MEASURED` from kept film stills `/dev/shm/b7811_film_out/v1_film_base.png` and `v1_film_scratch.png`)
- **Status**: **New paper only; no pushed paper or script edited; no start.** Pushed via GitHub Contents API per B7825 Item 2.

---

## Pre-Read Forecast (cast before inspecting visual crops of the 11 other boxes)

1. `donnie_neck [1090, 315, 1126, 328]`: `>= 90%` Donnie neck skin, STANDS.
2. `donnie_throat [1095, 321, 1111, 336]`: `>= 95%` Donnie throat skin, STANDS.
3. `donnie_chin [1060, 290, 1085, 308]`: `>= 85%` Donnie chin skin, STANDS.
4. `donnie_jaw [1115, 285, 1155, 305]`: `>= 85%` Donnie jaw skin, STANDS.
5. `donnie_band_wrist [800, 420, 860, 450]`: `20–50%` wrist/sleeve/felt.
6. `donnie_band_arm [960, 415, 1030, 455]`: `70–100%` arm/jacket/sleeve.
7. `donnie_R_hand [820, 430, 895, 480]`: `50–80%` Donnie right hand skin.
8. `donnie_R_hand_outer_wrist [835, 445, 895, 470]`: `70–95%` outer wrist skin, STANDS.
9. `donnie_L_hand [895, 465, 970, 520]`: `60–85%` Donnie left hand skin.
10. `vince_R_hand [312, 518, 375, 545]`: `60–90%` Vince right hand skin.
11. `vince_L_hand [415, 420, 445, 444]`: `0–50%` Vince left hand skin (high risk of misplaced).

---

## Visual & Pixel Audit of All 11 Other Boxes (`MEASURED` on `v1_film_base.png`)

*(Rows 12 `sal_R_hand` and 13 `sal_L_hand` were already audited in `PAPER_b7819_item2_iv.md` `778b69207c`.)*

| Row | Box Name & Coords | Share of Px Named Thing (`MEASURED`) | What Else Is Inside | Row Status | Forecast Verdict |
|---:|---|---:|---|---|---|
| 1 | `donnie_neck [1090, 315, 1126, 328]` | **100%** Donnie neck skin | none (top edge sits in natural jaw-shadow crease) | **STANDS** | **STOOD** |
| 2 | `donnie_throat [1095, 321, 1111, 336]` | **~92%** Donnie throat skin | ~8% lower-right corner clips dark lapel piping | **STANDS** | **FELL** (`92%` vs `>= 95%`; STANDS verdict STOOD) |
| 3 | `donnie_chin [1060, 290, 1085, 308]` | **100%** Donnie chin skin | none | **STANDS** | **STOOD** |
| 4 | `donnie_jaw [1115, 285, 1155, 305]` | **100%** Donnie jaw skin | none | **STANDS** | **STOOD** |
| 5 | `donnie_band_wrist [800, 420, 860, 450]` | **0%** Donnie wrist/band | 100% neon-lit curtain, whiskey glass rim, bottle neck | **DOES NOT STAND** | **FELL** (`0%` vs `20–50%`) |
| 6 | `donnie_band_arm [960, 415, 1030, 455]` | **~5%** sleeve edge (`0%` arm skin) | ~95% Donnie white shirt/chest & black lapel trim | **DOES NOT STAND** (as arm) | **FELL** (shirt/lapel, not arm) |
| 7 | `donnie_R_hand [820, 430, 895, 480]` | **~15–20%** Donnie right fingertips | ~80–85% whiskey glass, bottle neck, table rail, curtain | **DOES NOT STAND** | **FELL** (`15–20%` vs `50–80%`) |
| 8 | `donnie_R_hand_outer_wrist [835, 445, 895, 470]` | **0%** outer wrist (~30% right fingertips) | ~70% glass bottle neck & whiskey glass | **DOES NOT STAND** | **FELL** (`0%` wrist vs `70–95%`) |
| 9 | `donnie_L_hand [895, 465, 970, 520]` | **~70%** Donnie left hand | ~15% Donnie right fingertips (top), ~15% bottle/money roll (left) | **DOES NOT STAND** (mixed; dilutes R drop) | **STOOD** (`~70%` in `60–85%`) |
| 10 | `vince_R_hand [312, 518, 375, 545]` | **~82%** Vince right hand fingers | `17.9%` green felt on right edge (`x > 358`) | **STANDS** (majority skin; pure skin `[312, 518, 355, 545]`) | **STOOD** |
| 11 | `vince_L_hand [415, 420, 445, 444]` | **~25%** Vince left fingertip edge | ~75% dark barrel behind Vince | **DOES NOT STAND** | **STOOD** |

---

## Side Note on Actual Clean Hand Boxes (`MEASURED` on kept film stills `v1_film_base.png` / `v1_film_scratch.png`)

- **Actual Donnie right hand back `[905, 435, 955, 465]`**: `base = scratch = [161.2, 107.8, 78.7]`, **`0 / 1,500` px changed (`max_diff = 0.0`)** — confirms Donnie's right hand genuinely has zero diff on film (`y >= 400` diff sits strictly at `x = 904..1022, y = 476..542`, which is Donnie's left hand).
- **Actual Donnie left hand back `[940, 480, 1015, 530]`**: `base = [213.8, 117.5, 87.8]` -> `scratch = [199.5, 120.9, 85.3]`, **`delta = [-14.3, +3.4, -2.5]`** (`3,535 / 3,750` px changed) — explains why Row 9's diluted box read only `-7.9` R.
- **Actual Vince left hand palm `[350, 410, 410, 445]`**: `base = scratch = [211.1, 130.8, 106.3]`, `0 / 2,100` px changed.
- **Actual Vince right hand pure `[312, 518, 355, 545]`**: `base = scratch = [211.1, 130.2, 101.9]`, `0 / 1,161` px changed.

---

## Summary
- **Rows standing (of 11)**: **5 STAND** (`donnie_neck`, `donnie_throat`, `donnie_chin`, `donnie_jaw`, `vince_R_hand`), **6 DO NOT STAND** (`donnie_band_wrist`, `donnie_band_arm`, `donnie_R_hand`, `donnie_R_hand_outer_wrist`, `donnie_L_hand` [mixed], `vince_L_hand`).
- **Forecasts**: **6 STOOD**, **5 FELL**.
