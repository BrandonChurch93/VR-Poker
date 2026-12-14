# Forecast: B7947 Film Pair — b570dea921 (Donnie Lift) and afe4d92eb1 (Sal Cap)

- **Stills, tier, count (ONE start, bound 240 s, no retry)**: 2 film 1280x720 stills (`tier=film`, `room.v1`, `preset=hand.before-draw`, `seed=1987`, `0` steps after ready -> `tick 4416`):
  1. `b570dea921` (`blob a4c96cf2ec25`) -> `/dev/shm/b7947_film_out/v1_film_donnie_lift.png`
  2. `afe4d92eb1` (`blob ac6c6515b352`) -> `/dev/shm/b7947_film_out/v1_film_sal_cap.png`
- **Base `2bfb9f199c` (`07307998`, `blob 100e9233`)**: KEPT at `/dev/shm/b7933_film_c_out/v1_film_base_07307998.png` (`1,609,618` B, byte-identical across 6 prior film V1 runs).

## Falsifiable Forecasts (RECKONED by method (b); base MEASURED from kept film PNG)
- **F1 (wall time & exit)**: exit `0`, wall `160–195 s` (bound `240 s`), both stills at `tick = 4416`.
- **F2 (memory & disk)**: least `MemAvailable = 3,900–4,600 MB` (`>= 3,000 MB` floor), `/` unchanged (`~1,363 MB >= 1,000 MB`), `/dev/shm -3.2 MB` (`~3,692 MB`), `pgrep = 0`.
- **F3 (`b570dea921` Donnie boxes, moving-gate bracket `+/- 20` sRGB)**:
  - `donnie_hand_L [885, 465, 935, 505]`: base `0/2,000 (0.00%)` `158.4/98.7/66.6` -> trial `0.00–1.00%` burnt, `170 +/- 20 / 112 +/- 15 / 78 +/- 12`.
  - `donnie_hand_R [1055, 455, 1105, 495]`: base `0/2,000 (0.00%)` `36.0/26.7/20.1` -> trial `0 diff px` (`0.00%` burnt).
  - `donnie_neck [1090, 315, 1126, 328]`: base `0/468 (0.00%)` `175.3/114.9/85.5` -> trial `0 diff px` (`0.00%` burnt).
  - `donnie_throat [1095, 321, 1111, 336]`: base `0/240 (0.00%)` `221.3/158.4/124.8` -> trial `0 diff px` (`0.00%` burnt).
- **F4 (`afe4d92eb1` Sal right-hand 3 boxes, method (b) `+/- 6` sRGB on wide boxes, `+/- 15` on tight knuckle patch)**:
  - `sal_hand_R_b7921 [548, 376, 598, 404]`: base `362/1,400 (25.86% BURNT)` `227.9/148.5/120.4` -> trial `0.00–2.00%` burnt, `210.4 +/- 15 / 136.2 +/- 8 / 110.0 +/- 8`.
  - `sal_hand_R_full [535, 360, 620, 415]`: base `395/4,675 (8.45% BURNT)` `148.2/90.6/78.7` -> trial `0.00–2.00%` burnt, `142.0 +/- 6 / 86.2 +/- 6 / 75.0 +/- 6`.
  - `sal_hand_R_tight [555, 395, 595, 430]`: base `110/1,400 (7.86% BURNT)` `126.9/74.0/63.6` -> trial `0.00–2.00%` burnt, `122.4 +/- 6 / 70.8 +/- 6 / 60.9 +/- 6`.
- **F5 (collateral rule by box, B7947 item 3)**: `0 diff px` everywhere outside `[865, 430, 1030, 550]` in `b570dea921` and outside `[530, 355, 625, 420]` in `afe4d92eb1`, with `table_felt` defined as `[380, 430, 864, 580]`.
- **F6 (sheet)**: 4-panel contact sheet JPG `< 400 KB` staged in `/dev/shm/` using a copy of R4 V1 outside `references/approved`.

## What Makes the Read Itself a Miss
Exit `!= 0` or `> 240 s`; `tick != 4416`; any `diff px > 0` outside the declared target box (or inside `table_felt [380, 430, 864, 580]`); `b570dea921` burning `donnie_hand_L` (`> 5%`) or moving `donnie_neck`/`donnie_throat`; or `afe4d92eb1` leaving any of the 3 `sal_hand_R` boxes `> 5%` burnt.

## What Film Can Tell That Rough Did Not
Film uses `donnie_clay_skin` (`bsMask = 1.0`, no `1.16` `roughComp` multiplier) and `sal_clay_skin` (`bsMask = 1.0`, separate `sal_cloth_shirt`), so only film proves whether `b570dea921` stays unburnt/balanced without `roughComp` and whether `afe4d92eb1` drops film's `sal_hand_R` (`25.86%` / `8.45%` burnt) under `5.0%`.
