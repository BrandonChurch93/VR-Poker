# B7771 Result Paper — Single Start on `agent/world-light-b7768-neck` (Stopped After Still 1 at Memory Floor)

- **Timestamp (MT)**: `2026-12-13 12:19 PM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (code `e6bbdd63c6`, pre-start `09e1f1a174`) (`MEASURED`)
- **Start outcome**: `EXIT_CODE=1` after Still 1 (`v1_film_neck.png`, `1,609,636` bytes, drawn cleanly in ~85 s) when `checkFloors()` measured `MemAvailable = 2,472 MB < 3,000 MB` right before `ctx.close()` (before Still 2 `v1_rough_neck`, Still 3 `v1_film_base`, Still 4 `v1_rough_base`). No retry run; 0 Chromium left (`MEASURED`).
- **Pre-start checks (`MEASURED`)**:
  - (i)–(ii) Copied `references/approved` into `/dev/shm/work_bfa3d3fa/references/approved` (never linked/moved) and verified `SCRATCH_MANIFEST 15 OK` (`HOME_MANIFEST 15 OK`, home `git status --short references/approved` empty).
  - (iii) By file (`src/core/validate.ts:163–179`, `config/showcase.json:160–213, 455–500, 671, 1334`), startup checks only the 14 approved pictures, `config/look.json`, `script/review_set.json`, and `audio/music/*.mp3`; nothing else stands outside the sparse checkout cone.
- **Comparison baseline**: Still 1 (`v1_film_neck.png`, `1280x720` `room.v1`, `hand.before-draw`, `seed 1987`, `tick 33`) compared against `B7744`'s `07307998` film baseline (`/dev/shm/b7744_out/v1_film_base.png`, same view/preset/seed/tick). Rough tier was not drawn before the floor stop (`UNKNOWN`).

---

## Readings & Forecasts (`MEASURED`, Film `1280x720` `room.v1`)

| Box (corners) | `07307998` (`B7744`) | With 4 lines (`B7771`) | Delta (`with4 - base`) | `max_px_diff` | Forecast | Verdict |
|---|---:|---:|---:|---:|---|---|
| `donnie_neck` `[1090, 315, 1126, 328]` | `[175.3, 114.9, 85.5]` | `[173.3, 112.2, 82.6]` | `[-2.0, -2.7, -2.9]` | `35.0` | `[135.1, 74.2, 45.0]` (`+-6.0`) | **FELL** (`+38.2, +38.0, +37.6` OUT vs V1) |
| `donnie_chin` `[1060, 290, 1085, 308]` | `[231.5, 168.3, 133.1]` | `[231.5, 168.3, 133.1]` | `[0.0, 0.0, 0.0]` | `0.0` | no change (`0.0`) | **STOOD** |
| `donnie_jaw` `[1115, 285, 1155, 305]` | `[172.8, 109.4, 78.2]` | `[172.8, 109.3, 78.2]` | `[0.0, -0.1, 0.0]` | `2.0` | no change (`0.0`) | **FELL** (`-0.1 G`, `max_px_diff 2.0` edge graze) |
| `donnie_band_wrist` `[800, 420, 860, 450]` | `[92.9, 45.8, 45.4]` | `[92.9, 45.8, 45.4]` | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |
| `donnie_band_arm` `[960, 415, 1030, 455]` | `[189.4, 161.6, 141.2]` | `[189.4, 161.6, 141.2]` | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |
| `donnie_R_hand` `[820, 430, 895, 480]` | `[118.1, 78.6, 57.2]` (skin `[140.6, 94.6, 68.3]`) | `[118.1, 78.6, 57.2]` (skin `[140.6, 94.6, 68.3]`) | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |
| `donnie_L_hand` `[895, 465, 970, 520]` | `[177.9, 104.1, 73.2]` (skin `[191.2, 111.7, 79.0]`) | `[177.9, 104.1, 73.2]` (skin `[191.2, 111.7, 79.0]`) | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |
| `vince_R_hand` `[312, 518, 375, 545]` | `[193.3, 132.6, 100.4]` | `[193.3, 132.6, 100.4]` | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |
| `vince_L_hand` `[415, 420, 445, 444]` | `[105.5, 62.7, 43.0]` | `[105.5, 62.7, 43.0]` | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |
| `sal_R_hand` `[556, 368, 594, 384]` | `[195.7, 122.3, 99.8]` | `[195.7, 122.3, 99.8]` | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |
| `sal_L_hand` `[734, 392, 760, 408]` | `[102.2, 32.6, 43.1]` | `[102.2, 32.6, 43.1]` | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |

- **Full-frame check**: `diff_px_total = 786`, `diff_px_outside_donnie_head = 0`, `max_px_diff_outside_donnie_head = 0.0`.
- **Donnie's hands minus neck (film, `MEASURED`)**:
  - `R_raw - neck`: `07307998` `[-57.2, -36.3, -28.3]` -> with 4 lines `[-55.2, -33.6, -25.4]`
  - `L_raw - neck`: `07307998` `[+2.6, -10.8, -12.3]` -> with 4 lines `[+4.6, -8.1, -9.4]`
  - `R_skin - neck`: `07307998` `[-34.7, -20.3, -17.2]` -> with 4 lines `[-32.7, -17.6, -14.3]`
  - `L_skin - neck`: `07307998` `[+15.9, -3.2, -6.5]` -> with 4 lines `[+17.9, -0.5, -3.6]`

## Sheet (`MEASURED`)
- `scratch/world_light_b7675/b7771_neck_sheet.jpg`: 3x crop of Donnie's head and neck (`x=1000..1200, y=200..380`), copy of V1 first, `07307998` film (`B7744`), with 4 neck lines film (`B7771`), headed `a reading, not a change`.
