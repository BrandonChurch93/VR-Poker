# B7861 Item 3 Film Start Result: Front-Face Gate on `DONNIE_MIDFACE_KNEE` (`v1_film_frontgate.png` vs `v1_film_base.png`)

Date: 2026-12-14 (~2:02 PM MST)
Order: B7861 Item 3 (ONE start, no retry, result at once)
Pre-start forecast commit: `750d60aaac` (`PAPER_b7861_item3_frontface_gate_forecast.md`, pushed before start)
Scratch file: `/tmp/work_draw/src/world/lights.ts` (sha256 `fc769dae7628263f`, `zLo=-0.005, zHi=0.010, xHiFull=0.064, xHi=0.076`)
Base file: `/tmp/lights_base_07307998.ts` (sha256 `c88f4c34d0bfc055`)

---

## 1. Misses & Forecast Scorecard (`7/9 STOOD, 2/9 FELL`, `MEASURED`)

- **TWO FORECASTS FELL (`FG2` and `FG4`)**:
  - `brow_bridge [1040, 220, 1130, 238]` dropped `5.3% BURNT -> 1.7%` (unburnt, under `5.0%`, NOT `0.0%`; **FG2 FELL**).
  - `tight_cluster [1044, 221, 1129, 251]` dropped `10.6% BURNT -> 1.1%` (unburnt, under `5.0%`, NOT `0.0%`; **FG4 FELL**).
  - **Cause (`MEASURED`)**: The same **`28` remaining burnt px** at `bbox = [1105, 221, 1128, 231]` (Donnie's screen-right outer brow ridge) sit just beyond where the front-face gate tapered off (`Donnie diff bbox = [1042, 197, 1113, 266]`).
- **SEVEN FORECASTS STOOD (`FG1, FG3, FG5, FG6, FG7, FG8, FG9`)**:
  - `FG1` (temple/ear/hat-brim `x > 1130`): **`0` px changed** (down from `1,542` px in `38ed4dcb91`), **STOOD**.
  - `FG3` (`cheek_nose` `7.6% BURNT -> 0.0%`), `FG5` (`left_subpatch` `13.2% BURNT -> 0.0%`), `FG6` (`donnie_fh_upper` `4.8% -> 0.0%`): **STOOD**.
  - `FG7` (Sal `1,312` px, **`0` diff px** vs B7850 film knees, `sal_R_hand_burnt 24.0% -> 0.0%`): **STOOD**.
  - `FG8` (Vince `0` px, `donnie_chin`/`donnie_jaw`/`donnie_neck`/`donnie_throat`/`donnie_R_hand`/`donnie_L_hand` `0` px touched): **STOOD**.
  - `FG9` (telemetry `177.10 s <= 240 s`, `memLeast = 4,062 MB`, `rootLeast = 1,394 MB`, `v1_film_base.png` `0` diff px vs B7811): **STOOD**.

---

## 2. Telemetry & Full-Frame Diff (`MEASURED`)

- **Outcome**: CAME HOME (`exit 0`, `cut_reason: null`, ONE try, no retry).
- **Wall time**: **`177.10 s`** (`v1_film_frontgate`: `87.00 s`, `tick=4416`, `1,608,788` bytes, sha256 `a629f2e5b2338b14`; `v1_film_base`: `84.45 s`, `tick=4416`, `1,609,618` bytes, sha256 `79a04c1c56305f06`).
- **Memory & Disk**: `memBefore = 6,923 MB`, **`memLeast = 4,062 MB`** (`+1,062 MB` above `3,000 MB` floor), `memAfter = 6,928 MB`; `rootBefore = 1,415 MB`, **`rootLeast = 1,394 MB`** (`+394 MB` above `1,000 MB` floor), `rootAfter = 1,400 MB`; `shmLeast = 3,711 MB`, `shmAfter = 3,709 MB`.
- **Base bit-check vs B7811**: **`0` diff px, `max_abs = 0`**.
- **Full-frame diff**: **`2,923` changed px (`0.317%`, `99.683%` unchanged)**, `max_abs = 52`, `bbox = [541, 197, 1113, 403]` (Vince `0` px, Sal `1,312` px, Donnie `1,611` px, Donnie `x > 1130` `0` px).

---

## 3. Box Readings (`MEASURED`, Burnt = `max(R,G,B) == 255`, `> 5.0%` = `BURNT`)

| Box | Coords | Burnt (base -> gate) | r>=240 (base -> gate) | Delta burnt-in | Delta burnt-out | Touched px |
|---|---|---|---|---|---|---|
| `sal_R_hand_burnt` | `[548, 378, 595, 395]` | `24.0% BURNT -> 0.0%` | `68.2% -> 64.8%` | `[-3.7, -8.2, -8.9]` | `[+2.6, +1.3, +1.4]` | `631` |
| `sal_R_hand` | `[556, 368, 594, 384]` | `1.5% -> 0.0%` | `37.0% -> 30.4%` | `[-1.6, -2.8, -2.9]` | `[-0.7, -1.9, -2.1]` | `367` |
| `brow_bridge` | `[1040, 220, 1130, 238]` | `5.3% BURNT -> 1.7%` | `28.0% -> 21.5%` | `[-1.7, -3.0, -3.6]` | `[+0.0, -0.8, -1.1]` | `584` |
| `cheek_nose` | `[1040, 238, 1130, 265]` | `7.6% BURNT -> 0.0%` | `15.9% -> 11.4%` | `[-2.0, -4.2, -5.0]` | `[+2.1, +2.4, +1.9]` | `864` |
| `tight_cluster` | `[1044, 221, 1129, 251]` | `10.6% BURNT -> 1.1%` | `30.5% -> 23.8%` | `[-2.7, -5.5, -6.6]` | `[+1.0, +0.6, +0.2]` | `1,202` |
| `left_subpatch` | `[1044, 221, 1085, 265]` | `13.2% BURNT -> 0.0%` | `30.5% -> 20.9%` | `[-3.7, -7.6, -9.1]` | `[+3.9, +2.5, +1.6]` | `939` |
| `donnie_fh_upper` | `[1058, 224, 1104, 240]` | `4.8% -> 0.0%` | `27.9% -> 14.7%` | `[-3.3, -5.9, -6.9]` | `[-1.9, -3.4, -4.0]` | `505` |
| `forehead_upper` | `[1040, 195, 1130, 220]` | `0.0% -> 0.0%` | `0.8% -> 0.4%` | `[-0.1, -0.1, -0.1]` | `[-0.1, -0.1, -0.1]` | `157` |
| `donnie_chin` | `[1060, 290, 1085, 308]` | `0.0% -> 0.0%` | `0.0% -> 0.0%` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `donnie_jaw` | `[1115, 285, 1155, 305]` | `0.0% -> 0.0%` | `0.0% -> 0.0%` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `donnie_neck` | `[1090, 315, 1126, 328]` | `0.0% -> 0.0%` | `0.0% -> 0.0%` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `donnie_throat` | `[1095, 321, 1111, 336]` | `0.0% -> 0.0%` | `0.0% -> 0.0%` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `donnie_R_hand` | `[820, 430, 895, 480]` | `0.7% -> 0.7%` | `1.1% -> 1.1%` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `donnie_L_hand` | `[895, 465, 970, 520]` | `0.0% -> 0.0%` | `2.0% -> 2.0%` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `vince_R_hand` | `[312, 518, 375, 545]` | `0.0% -> 0.0%` | `0.0% -> 0.0%` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
| `vince_L_hand` | `[415, 420, 445, 444]` | `0.0% -> 0.0%` | `0.0% -> 0.0%` | `[0.0, 0.0, 0.0]` | `[0.0, 0.0, 0.0]` | `0` |
