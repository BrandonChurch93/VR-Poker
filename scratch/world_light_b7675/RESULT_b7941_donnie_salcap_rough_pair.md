# Result: B7941 Rough Pair — b570dea921 (Donnie Lift) and afe4d92eb1 (Sal Cap)

- **Ruling**: B7941 item 3 (ONE start granted: 2 rough 1280x720 stills `b570dea921` and `afe4d92eb1` at `room.v1`, `hand.before-draw`, `seed 1987`, `tick 4416`, bound `120 s`, no retry; base `2bfb9f199c` kept after verifying `compare/07307998...2bfb9f199c` over `src/` and `public/` is empty `[]`).
- **Forecast**: `f1014a0060` (`scratch/world_light_b7675/FORECAST_b7938_donnie_salcap_rough_pair.md`).
- **Run stats (MEASURED)**: exit `0`, wall `39.43 s` (`b570dea921` `19.17 s` at `tick 4416`, `afe4d92eb1` `17.72 s` at `tick 4416`), least `MemAvailable = 5,304 MB`, `/` `1,363 MB -> 1,363 MB` (`0 MB` change), `/dev/shm` `3,699 MB -> 3,695 MB` (`-4 MB`), `pgrep = 0`.

## Misses First
1. **F3 (`b570dea921` Donnie boxes) FELL on `donnie_hand_L` R mean**: forecast `140–165 / 108–126 / 78–96`, measured `184.3 / 125.7 / 92.5` (`1/2,000 = 0.05%` burnt, inside `0.00–1.00%`). Switching `bsUp` from Z-gate to normal-gate released vertical/side pixels from the cap while `bsDonnieL` lifted them, raising R instead of lowering it.
2. **F4 (`afe4d92eb1` Sal boxes) FELL slightly on R mean**: `sal_hand_R_full` measured `148.5 / 89.2 / 76.2` (forecast `130–145 / 78–90 / 67–78`) and `sal_hand_R_tight` measured `131.5 / 75.4 / 63.4` (forecast `115–128 / 66–76 / 56–65`), while burnt share dropped to `0.00%` (`0/4,675`, `0/1,400`, `0/1,400`) in all three boxes (`STOOD`).
3. **Note on `table_felt [380, 430, 880, 580]` in `b570dea921`**: `104` changed px fell inside `x=[875..879]` where Donnie's left fingertip pokes 5 px left of `x = 880` (all `7,363` changed px lie strictly on Donnie's left hand `x=[875..1022], y=[437..541]`; `0` felt/collateral px changed).

## Forecast Outcomes (4/6 STOOD, 2/6 FELL)
- **F1 (exit 0, wall 35–55 s, tick 4416)**: **STOOD** (`exit 0`, `39.43 s`, both `tick 4416`).
- **F2 (least MemAvailable 5,000–6,000 MB, / unchanged, /dev/shm -3.3 MB, pgrep 0)**: **STOOD** (`5,304 MB`, `/` unchanged `1,363 MB`, `/dev/shm -4 MB`, `pgrep 0`).
- **F3 (`b570dea921` Donnie boxes)**: **FELL** (`donnie_hand_L` R mean `184.3` over `140–165`; burnt `0.05%`, G `125.7`, B `92.5`, `donnie_hand_R` `0 diff px`, `donnie_neck` & `donnie_throat` `0 diff px` all held).
- **F4 (`afe4d92eb1` Sal boxes)**: **FELL** (R means `148.5` and `131.5` slightly over `130–145` and `115–128`; burnt share `0.00%` in all boxes and `sal_hand_L` `0 diff px` held).
- **F5 (collateral 0 diff px outside target man's hands)**: **STOOD** (`b570dea921` all `7,363` diff px on Donnie's left hand `x=[875..1022], y=[437..541]`; `afe4d92eb1` all `1,116` diff px on Sal's right hand `x=[546..610], y=[370..403]`).
- **F6 (sheet < 400 KB)**: **STOOD** (`219.8 KB`).

## Sal Right Hand — All Three Boxes (MEASURED, B7941 3(d))
- **Earlier 3:42 PM box `[548, 376, 598, 404]` (`1,400 px`, unforecasted reading)**:
  - Base `2bfb9f199c`: `373/1,400 (26.64% BURNT)`, all `231.2/150.1/119.4` / unburnt `222.6/138.9/107.9`, max `255/197/158`.
  - Trial `afe4d92eb1`: `0/1,400 (0.00% burnt)`, `228.7/143.5/112.2`, max `254/197/140` (`941` diff px).
- **`sal_hand_R_full [535, 360, 620, 415]` (`4,675 px`)**:
  - Base: `411/4,675 (8.79% BURNT)`, all `149.3/91.3/78.6` / unburnt `139.2/82.7/71.6`.
  - Trial `afe4d92eb1`: `0/4,675 (0.00% burnt)`, `148.5/89.2/76.2`, max `254/197/141` (`1,116` diff px).
- **`sal_hand_R_tight [555, 395, 595, 430]` (`1,400 px`)**:
  - Base: `118/1,400 (8.43% BURNT)`, all `132.0/76.9/65.1` / unburnt `120.7/67.3/57.2`.
  - Trial `afe4d92eb1`: `0/1,400 (0.00% burnt)`, `131.5/75.4/63.4`, max `254/172/140` (`193` diff px).

## Line-by-Line Analysis: What `b570dea921` Changes at Donnie's Cap and Bounce (B7941 Item 4)
1. **Donnie's cap (`capSnippet`, line 1647: `if (bsUp > 0.001 && bsY > 0.0400)`)**:
   - In `2bfb9f199c`, `bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt`, so the soft-knee cap (`capStart 0.04, capKnee 0.068`) ran only on Donnie's far hand (`z <= 0.04`, all normals) and was off (`bsUp = 0`) on his near hand (`z >= 0.24`).
   - In `b570dea921`, `bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt`, so the cap now runs on upward-facing surfaces (`NY > 0.32`) of BOTH hands: it caps the lamp-lit top of Donnie's near hand (`donnie_hand_L`) for the first time (eliminating the flat coral blow-out on the top surface) and stops capping vertical/downward-facing sides of his far hand (`donnie_hand_R`).
2. **Donnie's shadow bounce (`lights_fragment_end`, line 1683: `* (bsShadow * bsNearFelt * bsSkinMask${bounceSide})`)**:
   - In `2bfb9f199c`, `bounceSide = " * (1.0 - bsUp)"` restricted the shadow bounce `[0.45, 0.30, 0.36]` to Donnie's near hand (`z >= 0.24`) and zeroed it on his far hand (`z <= 0.04`).
   - In `b570dea921`, `bounceSide = ""` enables the shadow bounce on shadowed near-felt skin of BOTH hands (`bsShadow * bsNearFelt * bsSkinMask > 0`); on V1 `hand.before-draw`, `donnie_hand_R` still measured `0` diff px because it sits outside the near-felt band or occluded behind his sleeve.

Nothing is MET by any figure; both commits remain scratch and not offered.
