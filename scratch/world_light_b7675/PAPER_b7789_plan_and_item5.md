# B7789 Pre-Start Memory Sum (Film Refused), 14 Film Forecasts, and Item 5(i)–(iv) (On Paper, No Start)

- **Timestamp (MT)**: `2026-12-14 10:02 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Start status**: **NO START RUN** (`0` Chromium launched) — refused by the Item 4(ii) memory sum below (`MEASURED`).

---

## Item 4(ii) — Memory Sum & `pgrep` (`MEASURED`)

- `MemAvailable` read before start: **`5,165 MB`** (`MemTotal = 7,957 MB`; `/dev/shm` used `1,837 MB`, free `2,143 MB`; `/` free `1,841 MB`).
- Most our own earlier film start took: **`2,610 MB`** (`B7744` film 4-still start: `5,727 MB -> 3,117 MB`, transient drop `2,610 MB`; `B7771` film Still 1 alone: `5,018 MB -> 2,472 MB`, drop `2,546 MB`, logged in `PAPER_b7778_mem_forecast.md`).
- **Sum before joiner's `/dev/shm` fetch**: `5,165 - 2,610 = 2,555 MB` (**short of `3,000 MB` floor by `445 MB`**).
- **Sum counting joiner's `318 MB` (at 9:53 AM, growing) `/dev/shm` fetch**: `5,165 - 2,610 - 318 = 2,237 MB` (**short of `3,000 MB` floor by `763 MB`**).
- **Decision**: Per Item 4(ii), start nothing and mail the sum (an answer, not a miss).
- **What else ran by `pgrep` (`MEASURED`)**: `pid 9881 node /dev/shm/work_bfa3d3fa/node_modules/.bin/vite --port 4187 --strictPort --host 127.0.0.1` (`283 MB` RSS, started Dec 13 17:38 UTC, `ppid 1`); `0` Chromium.

---

## Item 4(i) — 14 Film Forecasts (`1280x720` `room.v1`, `07307998` vs 3-Line Neck Cut `96d3dfa8f7`, `RECKONED`)

Baseline `07307998` film values from `B7744` (`/dev/shm/b7744_out/v1_film_base.png`, `MEASURED`); the two boxes that FELL on rough (`donnie_throat` and `hands minus donnie_throat`) are re-made from rough's measured `-32.8, -53.2, -59.5`:

1. `donnie_neck [1090, 315, 1126, 328]` (base `[175.3, 114.9, 85.5]`): delta **`[-30..-46, -34..-46, -34..-46]`** (target `[129..145, 69..81, 40..52]`).
2. `donnie_throat [1095, 321, 1111, 336]` (**RE-MADE from rough FELL**; base `[221.3, 158.4, 124.8]`): delta **`[-28..-42, -46..-62, -52..-68]`** (target `[179..193, 96..112, 57..73]`; `vec3(0.554, 0.410, 0.299)` cuts B by `70%` and G by `59%` linear vs R by `45%`).
3. `donnie_chin [1060, 290, 1085, 308]`: **`0.0`** (`max_px_diff = 0.0`).
4. `donnie_jaw [1115, 285, 1155, 305]`: **`0.0`** (`max_px_diff = 0.0`).
5. `donnie_band_wrist [800, 420, 860, 450]`: **`0.0`**.
6. `donnie_band_arm [960, 415, 1030, 455]`: **`0.0`**.
7. `donnie_R_hand [820, 430, 895, 480]` (base raw `[118.1, 78.6, 57.2]`, skin `[140.6, 94.6, 68.3]`): **`0.0`**.
8. `donnie_L_hand [895, 465, 970, 520]` (base raw `[177.9, 104.1, 73.2]`, skin `[191.2, 111.7, 79.0]`): **`0.0`**.
9. `vince_R_hand [312, 518, 375, 545]` (base `[193.3, 132.6, 100.4]`): **`0.0`**.
10. `vince_L_hand [415, 420, 445, 444]` (base `[105.5, 62.7, 43.0]`): **`0.0`**.
11. `sal_R_hand [556, 368, 594, 384]` (base `[195.7, 122.3, 99.8]`): **`0.0`**.
12. `sal_L_hand [734, 392, 760, 408]` (base `[102.2, 32.6, 43.1]`): **`0.0`**.
13. `hands minus donnie_neck [1090, 315, 1126, 328]`: increases by **`[+30..+46, +34..+46, +34..+46]`**.
14. `hands minus donnie_throat [1095, 321, 1111, 336]` (**RE-MADE from rough FELL**): increases by **`[+28..+42, +46..+62, +52..+68]`**.

---

## Item 5(i)–(iv) — On Paper, By File, No Line Typed

### 5(i) Fewest Lines NOT TYPED to Make the Lift's Tint Even at `1.46` (`07307998` `src/world/lights.ts`, `blob 100e9233`)
- **1 line (`l.1652` of `07307998` `src/world/lights.ts`, NOT TYPED)**:
  - Replace `vec3(2.08, 1.26, 1.58)` inside `vec3 bsDonnieLScale = mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL);` with `vec3(1.46)`.
- **Forecast carried to film (`1280x720` `room.v1`, `RECKONED`)**:
  - `donnie_R_hand [820, 430, 895, 480]`: **`[0.0, 0.0, 0.0]`** (`hand_R` vertices all have `z <= 0.0047 < 0.04` -> `bsDonnieL = 0.0`; `R_hand - donnie_neck` and `R_hand - donnie_throat` **unchanged**).
  - `donnie_L_hand [895, 465, 970, 520]` (base raw `[177.9, 104.1, 73.2]`, skin `[191.2, 111.7, 79.0]`): linear ratio `[0.812, 1.081, 0.957]` at mean visible `bsDonnieL ~ 0.45` -> sRGB delta **`R: -11..-24`, `G: +2..+9`, `B: -5..0`** (center raw `~[-16, +4, -2]` -> `[162, 108, 71]`; skin `~[-17, +4, -2]` -> `[174, 116, 77]`).
  - `L_hand - donnie_neck [1090, 315, 1126, 328]` on `07307998` film (`neck [175.3, 114.9, 85.5]`): raw `[+2.6, -10.8, -12.3]` -> **`[-21..-8, -9..-2, -17..-12]`**; skin `[+15.9, -3.2, -6.5]` -> **`[-8..+5, -1..+6, -12..-7]`**.
  - `L_hand - donnie_throat [1095, 321, 1111, 336]` on `07307998` film (`throat [221.3, 158.4, 124.8]`): raw `[-43.4, -54.3, -51.6]` -> **`[-67..-54, -52..-45, -57..-52]`**; skin `[-30.1, -46.7, -45.8]` -> **`[-54..-41, -45..-38, -51..-46]`**.

### 5(ii) Why 3 Lines Move the Neck on Film Where 4 Did Not on Dec 13 (`MEASURED`)
- On Dec 13 (`B7771`), the 4-line cut included `dnNeckZ = 1.0 - smoothstep(-0.045, -0.025, vHeadRestPos.z)`. In `donnie-head.film.glb`, the visible front throat below `y = -0.145` extends forward to `z = +0.0251` (`y <= -0.165` to `z = -0.0039`), so `dnNeckZ` zeroed **`72%`** of `[1090, 315, 1126, 328]` (`x = 1090..1115`, `0.0` change), reaching only `102 / 468` px (`21.8%`) along the right edge `x = 1116..1125` and moving the box mean by only `[-2.0, -2.7, -2.9]` (`175.3, 114.9, 85.5` -> `173.3, 112.2, 82.6`).
- The 3-line cut (`96d3dfa8f7`) drops `dnNeckZ` and lowers the `y` cut to `dnNeckY = 1.0 - smoothstep(-0.170, -0.158, vHeadRestPos.y)` (clearing the chin bulge above `y = -0.156`). That puts the entire visible front throat (`x = 1090..1125`) at `dnNeckY = 1.0` on `donnie_clay_face` (`world.lights:headSkinGrade`), the same pass that just moved rough `donnie_neck` by `[-31.5, -40.0, -40.7]` and `donnie_throat` by `[-32.8, -53.2, -59.5]`.

### 5(iii) Which Tests of Record Read Hands Boxes or the Neck Box, by File Name (`MEASURED`)
- **Live browser tests reading hand pixel boxes**:
  - `tests/world.hand.skin.seat.test.ts` (player hands skin boxes at seat)
  - `tests/world.hand.fan-skin.browser.test.ts` (player hands fan-skin boxes)
  - `tests/world.sal.bodymask.test.ts` and `tests/world.sal.bodymask.whole.test.ts` (via `tests/world.sal.bodymask.helpers.ts`, Sal `handL [556, 362, 590, 380]`)
- **Non-browser unit tests with hardcoded box tables or shader-string checks (NO live pixel read)**:
  - `tests/world.body.skin.test.ts` (hardcoded `V1_BOXES` and `MEASURED` tables for `vince_R_hand`, `vince_L_hand`, `sal_R_hand`, `sal_L_hand`, `donnie_R_hand`, `donnie_L_hand`, `donnie_neck` + shader-injection check; renders no frame)
  - `tests/world.donnie.neckstep.test.ts` (shader-string check for `hfDownCap` and `bsDonnieNeck`; reads no pixel box)
  - `tests/world.hand.skin.test.ts` (unit shader/uniform check on player hands; reads no pixel box)
- **None** of the tests of record live-read `donnie_neck`, `donnie_throat`, `donnie_R_hand`, `donnie_L_hand`, or Vince's hands from a rendered frame.

### 5(iv) Right-Hand Cap (`capStart`, `capKnee`): What It Does by Line & Forecast with Cap Eased (`MEASURED` & `RECKONED`)
- **By line (`07307998` `src/world/lights.ts`, `blob 100e9233`)**:
  - `l.220–221`: `MEN_BODY_SKIN_GRADE.donnie` sets `capStart = 0.04`, `capKnee = 0.068`.
  - `l.1643`: `bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt` (`= 1.0` across all of `hand_R` at rest since `z <= 0.0047 < 0.04` and `y < 0.94`).
  - `l.1646–1648`: in `world.lights:menBodySkinLight`, for `bsUp > 0.001` and `bsY = luma(directDiffuse + indirectDiffuse) > 0.04`, computes `bsEx = bsY - 0.04`, `bsNew = 0.04 + (bsEx * 0.068) / (0.068 + bsEx)`, and multiplies both `directDiffuse` and `indirectDiffuse` by `bsCapScale = mix(1.0, bsNew / bsY, bsUp * bsSkinMask)`.
  - **Effect**: hard-asymptotes linear hand luminance at `capStart + capKnee = 0.108` (`bsY = 0.15` is cut by `45%` to `0.082`; `bsY = 0.25` is cut by `63%` to `0.091`).
- **Forecast of `donnie_R_hand [820, 430, 895, 480]` with cap eased (`RECKONED`, NOT TYPED)**:
  - **Moderate easing** (`capStart = 0.08, capKnee = 0.136`, asymptote `0.216`): `bsNew` rises `~1.55–1.75x` linear (`~1.22–1.29x` sRGB), neutral in hue -> delta **`[+24..+38, +16..+28, +12..+22]`** (rough raw `~[150, 102, 76]`, skin `~[178, 123, 92]`; film raw `~[147, 98, 71]`, skin `~[172, 116, 84]`, lifting `donnie_R_hand` near V1 `[152.0, 97.4, 78.1]`).
  - **Full removal (`capKnee = 0`)**: linear rises `~2.0–2.6x` (`~1.37–1.55x` sRGB) -> delta **`[+42..+65, +30..+48, +22..+38]`** (skin `~[195..210, 138..150, 103..115]`, overshooting V1 `[152.0, 97.4, 78.1]`).
