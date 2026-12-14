# Forecast: B7938 Rough Pair — b570dea921 (Donnie Lift) and afe4d92eb1 (Sal Cap)

- **Stills drawn (ONE start, bound 120 s, no retry)**: 2 rough stills at 1280x720 (`tier=rough`, `room.v1`, `preset=hand.before-draw`, `seed=1987`, `0` steps after ready -> `tick 4416`):
  1. `b570dea921` (`agent/world-light-b7933-donnie-lift-not-offered`, blob `a4c96cf2ec25`) -> `/dev/shm/b7938_rough_out/v1_rough_donnie_lift.png`
  2. `afe4d92eb1` (`agent/world-light-b7933-sal-cap-not-offered`, blob `ac6c6515b352`) -> `/dev/shm/b7938_rough_out/v1_rough_sal_cap.png`
- **Base `2bfb9f199c` (`07307998`, blob `100e9233`)**: KEPT at `/dev/shm/b7921_way2_out/v1_base_07307998.png` (`1,639,395 bytes`), not drawn again because it is byte-identical across 4 prior rough V1 runs (`b7783`, `b7840`, `b7880`, `b7921`), saving ~20 s and 1.6 MB on `/dev/shm`.

## Falsifiable Forecasts (RECKONED; base MEASURED from kept PNG)
- **F1 (wall time & exit)**: exit 0, wall `35–55 s` (bound `120 s`), both stills at `tick = 4416`.
- **F2 (memory & disk)**: least `MemAvailable = 5,000–6,000 MB` (`>= 3,000 MB`), `/` unchanged (`~1,365 MB >= 1,000 MB`), `/dev/shm -3.3 MB` (`~3,696 MB`), `pgrep = 0`.
- **F3 (`b570dea921` Donnie boxes)**:
  - `donnie_hand_L [885, 465, 935, 505]` (base `0/2,000 = 0.00%`, `171.2/113.3/83.2`): `0.00–1.00%` burnt, mean `140–165 / 108–126 / 78–96`.
  - `donnie_hand_R [1055, 455, 1105, 495]` (base `0/2,000 = 0.00%`, `43.9/33.1/25.1`): `0.00%` burnt, mean `40–48 / 30–37 / 23–28`.
  - `donnie_neck [1090, 315, 1126, 328]` (`0.00%`, `177.7/114.9/84.8`) and `donnie_throat [1095, 321, 1111, 336]` (`0.00%`, `217.1/152.3/118.2`): `0 diff px` (`0.00%` burnt).
- **F4 (`afe4d92eb1` Sal boxes)**:
  - `sal_hand_R_full [535, 360, 620, 415]` (base `411/4,675 = 8.79% BURNT`, all `149.3/91.3/78.6` / unburnt `139.2/82.7/71.6`): `0.00–3.50%` burnt (`<= 5.0%`), mean `130–145 / 78–90 / 67–78`.
  - `sal_hand_R_tight [555, 395, 595, 430]` (base `118/1,400 = 8.43% BURNT`, all `132.0/76.9/65.1` / unburnt `120.7/67.3/57.2`): `0.00–3.50%` burnt (`<= 5.0%`), mean `115–128 / 66–76 / 56–65`.
  - `sal_hand_L_cigar [655, 305, 755, 400]` (base `7/9,500 = 0.07%`, `131.7/72.8/64.8`): `0.00–0.10%` burnt, mean `128–132 / 71–73 / 63–65`.
- **F5 (collateral)**: `0 diff px` on Vince, player hands, table, all 3 heads, Sal in `b570dea921`, and Donnie in `afe4d92eb1`.
- **F6 (sheet)**: 3-panel contact sheet JPG `< 400 KB` (kept base beside trial beside copy of R4 V1 outside `references/approved`).

## What Makes the Read Itself a Miss
Non-zero exit or timeout (`> 120 s`); `tick != 4416`; any collateral `diff px > 0` outside the target man's hands; `b570dea921` burning `donnie_hand_L` (`> 5%`) or moving `donnie_neck`/`donnie_throat`; or `afe4d92eb1` leaving `sal_hand_R` `> 5%` burnt.
