# Result: B7933 Part (c) — ONE Film Pair at V1 (Base 07307998 Beside Trial f7d0b86325)

- **Ruling**: B7933 item 3 (ONE start granted: film tier, V1 room.v1, hand.before-draw, seed 1987, page's own count after ready 4416 with 0 steps, 1280x720, bound 240 s, no retry).
- **Forecast**: `675a071491` (`scratch/world_light_b7675/FORECAST_b7933_partc_v1_film_pair.md`).
- **Blobs**: base `100e9233f64047534d45888269ca2980d3b27735` (`2bfb9f199c`) beside trial `a6071d4b7fe9e5c68cbedbbdfe37c37e83b4a70c` (`f7d0b86325`).
- **Run stats (MEASURED)**: exit `0`, wall `177.25 s` (`shot1 = 88.13 s`, `shot2 = 86.54 s`, both `tick = 4416`), least `MemAvailable = 4,063 MB`, `/` `1,372 MB -> 1,372 MB` (`0 MB` change), `/dev/shm` `3,702 MB -> 3,699 MB` (`-3 MB`), `pgrep = 0`.

## Misses First
1. **Part (c) moved 0 px on Sal's neck (`[622, 332, 658, 344]`) and darkened 4,467 px on Sal's two hands** (`1,454` px on Sal's right hand `[535, 360, 620, 415]`, `3,013` px on Sal's cigar-holding left hand `[655, 305, 755, 400]`; delta `-23..0` sRGB). In `sal-body.film.glb`, `sal_clay_skin` has `baseColorFactor.g = 0.3515` and `COLOR_0.g` median `0.2759`, so hand pixels have `diffuseColor.g = 0.0970` (up to `~0.123`), exceeding our `0.096` ramp floor. Meanwhile in V1 from the seat, `[622, 332, 658, 344]` falls on Sal's chin (`clay_head`), and Sal's neck is occluded by his chin and shirt collar (`sal_cloth_shirt`).
2. **Sal's right hand is BURNT on film** in both base and trial: `[535, 360, 620, 415]` is `395/4,675 (8.45%)` base and `385/4,675 (8.24%)` trial (`BURNT > 5%`, read holds nothing); tight `[555, 395, 595, 430]` is `110/1,400 (7.86%)` base and `108/1,400 (7.71%)` trial (`BURNT`).
3. **4 of 6 forecasts fell** (`F1`, `F2`, `F3`, `F4` FELL; `F5`, `F6` STOOD).

## Forecast Outcomes (MEASURED vs `675a071491`)
- **F1 (wall 110–170 s)**: **FELL** — `177.25 s` (`+7.25 s` over upper bound; under `240 s` hard bound).
- **F2 (least MemAvailable 4,200–4,800 MB, / unchanged, /dev/shm -3.6 MB, pgrep 0)**: **FELL** — `4,063 MB` (`137 MB` below `4,200 MB`; `1,063 MB` above `3,000 MB` floor). `/` unchanged (`1,372 MB`), `/dev/shm` `-3 MB`, `pgrep = 0`.
- **F3 (Sal neck `[622, 332, 658, 344]`)**: **FELL** — `0` diff px; base and trial identical at `204.4 / 133.1 / 97.2` (`0/432 = 0.00%` burnt, max `232/162/125`).
- **F4 (Sal two hand boxes 0 diff px)**: **FELL** — `4,467` diff px (`1,454` right hand `[535, 360, 620, 415]`, `3,013` left hand `[655, 305, 755, 400]`).
- **F5 (collateral 0 diff px on Vince, Donnie, player hands, table, all 3 heads)**: **STOOD** — `0` diff px outside Sal's two hand boxes anywhere in `1280x720`.
- **F6 (exit 0, 2 PNGs, sheet < 400 KB using copy of V1)**: **STOOD** — exit `0`, 2 PNGs (`1.6 MB` each), sheet `255.8 KB`.

## Skin and Collateral Box Readings (MEASURED, burnt share beside every box)
| Box | Rect | Diff px | Base burnt (%) | Base mean (all / unburnt) | Trial burnt (%) | Trial mean (all / unburnt) | V1 ref copy burnt (%) | V1 ref copy mean |
| --- | --- | ---: | --- | --- | --- | --- | --- | --- |
| sal_neck_forecast | [622, 332, 658, 344] | 0 | 0/432 (0.00%) | 204.4/133.1/97.2 | 0/432 (0.00%) | 204.4/133.1/97.2 | 0/432 (0.00%) | 131.3/56.2/63.1 |
| sal_hand_R_tight | [555, 395, 595, 430] | 286 | 110/1400 (7.86%) BURNT | 126.9/74.0/63.6 / 115.9/64.7/55.9 | 108/1400 (7.71%) BURNT | 126.8/73.8/63.4 / 116.1/64.7/55.8 | 0/1400 (0.00%) | 69.7/39.0/43.9 |
| sal_hand_R_full | [535, 360, 620, 415] | 1454 | 395/4675 (8.45%) BURNT | 148.2/90.6/78.7 / 138.3/82.0/71.6 | 385/4675 (8.24%) BURNT | 147.7/89.7/77.7 / 138.1/81.3/70.8 | 3/4675 (0.06%) | 82.2/47.7/51.3 |
| sal_hand_L_cigar | [655, 305, 755, 400] | 3013 | 0/9500 (0.00%) | 130.5/71.8/63.4 | 0/9500 (0.00%) | 128.2/69.4/61.0 | 129/9500 (1.36%) | 120.2/76.1/76.4 |
| vince_hand_R | [180, 480, 230, 520] | 0 | 0/2000 (0.00%) | 94.5/65.4/43.3 | 0/2000 (0.00%) | 94.5/65.4/43.3 | 0/2000 (0.00%) | 27.0/19.8/23.4 |
| vince_hand_L | [335, 455, 375, 490] | 0 | 0/1400 (0.00%) | 68.9/39.2/30.0 | 0/1400 (0.00%) | 68.9/39.2/30.0 | 0/1400 (0.00%) | 164.1/90.1/67.3 |
| vince_neck | [228, 300, 260, 320] | 0 | 0/640 (0.00%) | 154.7/119.9/101.8 | 0/640 (0.00%) | 154.7/119.9/101.8 | 1/640 (0.16%) | 128.4/64.9/46.7 |
| donnie_hand_L | [885, 465, 935, 505] | 0 | 0/2000 (0.00%) | 158.4/98.7/66.6 | 0/2000 (0.00%) | 158.4/98.7/66.6 | 88/2000 (4.40%) | 186.7/111.0/83.8 |
| donnie_hand_R | [1055, 455, 1105, 495] | 0 | 0/2000 (0.00%) | 36.0/26.7/20.1 | 0/2000 (0.00%) | 36.0/26.7/20.1 | 0/2000 (0.00%) | 72.8/49.8/45.7 |
| donnie_neck | [1090, 315, 1126, 328] | 0 | 0/468 (0.00%) | 175.3/114.9/85.5 | 0/468 (0.00%) | 175.3/114.9/85.5 | 0/468 (0.00%) | 124.8/68.9/53.2 |
| donnie_throat | [1095, 321, 1111, 336] | 0 | 0/240 (0.00%) | 221.3/158.4/124.8 | 0/240 (0.00%) | 221.3/158.4/124.8 | 0/240 (0.00%) | 146.0/83.2/63.4 |
| player_hands | [420, 580, 860, 720] | 0 | 13/61600 (0.02%) | 157.0/129.6/104.6 | 13/61600 (0.02%) | 157.0/129.6/104.6 | 1835/61600 (2.98%) | 146.5/133.3/109.4 |
| sal_head | [570, 170, 690, 320] | 0 | 0/18000 (0.00%) | 177.3/113.3/84.1 | 0/18000 (0.00%) | 177.3/113.3/84.1 | 126/18000 (0.70%) | 171.1/107.9/84.7 |
| vince_head | [190, 170, 310, 299] | 0 | 0/15480 (0.00%) | 129.0/90.7/74.6 | 0/15480 (0.00%) | 129.0/90.7/74.6 | 19/15480 (0.12%) | 133.2/82.2/64.8 |
| donnie_head | [1020, 180, 1150, 314] | 0 | 270/17420 (1.55%) | 181.6/119.6/90.5 | 270/17420 (1.55%) | 181.6/119.6/90.5 | 28/17420 (0.16%) | 123.6/77.2/60.6 |
| table_felt | [380, 430, 880, 580] | 0 | 1147/75000 (1.53%) | 132.0/122.3/85.2 | 1147/75000 (1.53%) | 132.0/122.3/85.2 | 1231/75000 (1.64%) | 145.2/110.3/81.1 |

This pair is a reading. Nothing is MET by it; Part (c) stays scratch, not offered.
