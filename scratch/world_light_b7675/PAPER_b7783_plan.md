# B7783 Pre-Start Plan & Forecasts — 3-Line Neck Cut on Rough (Scratch Only)

- **Timestamp (MT)**: `2026-12-14 09:38 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Pre-start cleanup (`MEASURED`, strictly per Item 3)**:
  - Deleted Vite caches (`vite*`) inside the 13 older `/dev/shm/*_out` folders (`b7623_out` through `b7730_out`, `b7751_out`, `b7762_out`); freed `151 MB`. Kept all PNGs and JSONs, kept `b7744_out` and `b7768_out` whole, and kept all work-tree folders intact.
  - `audio/` (`637 MB`) **stays**: `config/showcase.json:445` sets `"sourceDir": "audio/music/source"`, checked at startup by `src/core/validate.ts:174–179`.
  - Verified `SCRATCH_MANIFEST 15 OK` and `HOME_MANIFEST 15 OK` (`git status --short references/approved` empty).
- **`MemAvailable` before start (`MEASURED`)**: **`5,160 MB`** (`< 5,650 MB` threshold in Item 4 -> **rough alone, 2 stills**: `v1_rough_neck` with the 3 lines, and `v1_rough_base` as `07307998` stands via in-memory Vite load hook; `3,000 MB` floor, `420 s` bound, no retry).

## Pre-Start Forecasts (`1280x720` `room.v1`, Rough Tier, `RECKONED`)

- `donnie_neck` `[1090, 315, 1126, 328]`: delta **`[-30..-48, -30..-48, -28..-45]`** (darkening substantially toward V1 `[135.1, 74.2, 45.0]`; `07307998` rough baseline currently `UNKNOWN`).
- `donnie_throat` `[1095, 321, 1111, 336]` (ruled in Item 2): delta **`[-40..-65, -40..-65, -35..-55]`** (larger drop than `donnie_neck` since it sits on bright lower throat below `y = -0.170` without the dark upper crease).
- `donnie_chin` `[1060, 290, 1085, 308]`: **`0.0` change** (`max_px_diff = 0.0`).
- `donnie_jaw` `[1115, 285, 1155, 305]`: **`0.0` change** (`max_px_diff = 0.0`).
- `donnie_band_wrist` `[800, 420, 860, 450]` & `donnie_band_arm` `[960, 415, 1030, 455]`: **`0.0` change**.
- All 6 hands (`donnie_R`, `donnie_L`, `vince_R`, `vince_L`, `sal_R`, `sal_L`): **`0.0` change**.
- `hands minus neck` (against `donnie_neck` `[1090, 315, 1126, 328]`): increases by **`[+30..+48, +30..+48, +28..+45]`** (hands `0.0`, neck darkened).
- `hands minus throat` (against `donnie_throat` `[1095, 321, 1111, 336]`): increases by **`[+40..+65, +40..+65, +35..+55]`** (hands `0.0`, throat darkened).
