# B7794 Result Paper — 1-Line Even Lift (`vec3(1.46)`) on Rough (`1280x720` `room.v1`, 2 Stills)

- **Timestamp (MT)**: `2026-12-14 10:19 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (pre-start `d14739e119`, comparing `d14739e119` with `vec3(1.46)` against `96d3dfa8f7` with `vec3(2.08, 1.26, 1.58)`) (`MEASURED`)
- **Rough memory sum (`MEASURED`)**: `MemAvailable` before start `5,165 MB` minus `1,627 MB` (most earlier rough start took, `B7783`) `= 3,538 MB > 3,000 MB` floor (**PASS**).
- **Start summary (`MEASURED`)**: ONE rough start (`v1_rough_lift_after` `18.40 s`, `v1_rough_lift_before` `18.23 s`, both drawn cleanly in **`38.32 s`**, **`memLeast = 3,414 MB >= 3,000 MB`**, `rootLeast = 1,838 MB`, `shmLeast = 2,125 MB`, `0` Chromium left). Bet step 17 with reach on pile is not held by our capture tool (`src/capture/presets.ts`), so seat at rest (`hand.before-draw`, `seed 1987`, `tick 33`) was drawn per Item 4 ("if your tool holds it").

---

## Rough Readings & Forecasts (`1280x720` `room.v1`, `MEASURED`)

| Box (corners) | Before (`96d3dfa8f7`) | After (`d14739e119`) | Delta (`after - before`) | `max_px_diff` | Forecast (rough / quoted film) | Verdict |
|---|---:|---:|---:|---:|---|---|
| `donnie_R_hand` `[820, 430, 895, 480]` | `[120.3, 81.8, 61.1]` (skin `[136.2, 94.4, 69.7]`) | `[120.3, 81.8, 61.1]` (skin `[136.2, 94.4, 69.7]`) | `[0.0, 0.0, 0.0]` (skin `[0.0, 0.0, 0.0]`) | `0.0` | `0.0` | **STOOD** |
| `donnie_L_hand` `[895, 465, 970, 520]` | `[189.8, 117.5, 88.4]` (skin `[200.6, 123.9, 93.8]`) | `[182.0, 119.4, 86.9]` (skin `[192.3, 126.0, 92.3]`) | **`[-7.8, +1.9, -1.5]`** (skin **`[-8.3, +2.1, -1.5]`**) | `18.0` (`21.0` wrist) | rough `[-12..-26, +2..+10, -6..0]`; quoted film `[-11..-24, +2..+9, -5..0]` | **FELL** (`R` `-7.8`/`-8.3`, raw `G` `+1.9`; `B` `-1.5` inside; `[182.0, 119.4, 86.9]` vs V1 `[185.0, 115.1, 91.9]`) |
| `donnie_neck` `[1090, 315, 1126, 328]` | `[146.2, 74.9, 44.1]` | `[146.2, 74.9, 44.1]` | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |
| `donnie_throat` `[1095, 321, 1111, 336]` | `[184.3, 99.1, 58.6]` | `[184.3, 99.1, 58.6]` | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |
| `donnie_chin` `[1060, 290, 1085, 308]` | `[232.1, 169.2, 134.1]` | `[232.1, 169.2, 134.1]` | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |
| `donnie_jaw` `[1115, 285, 1155, 305]` | `[172.2, 108.7, 77.7]` | `[172.2, 108.7, 77.7]` | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |
| `vince_R_hand` `[312, 518, 375, 545]` | `[192.0, 138.8, 108.0]` | `[192.0, 138.8, 108.0]` | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |
| `vince_L_hand` `[415, 420, 445, 444]` | `[99.6, 60.0, 42.6]` | `[99.6, 60.0, 42.6]` | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |
| `sal_R_hand` `[556, 368, 594, 384]` | `[190.2, 117.5, 96.0]` | `[190.2, 117.5, 96.0]` | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |
| `sal_L_hand` `[734, 392, 760, 408]` | `[99.1, 33.6, 42.0]` | `[99.1, 33.6, 42.0]` | `[0.0, 0.0, 0.0]` | `0.0` | `0.0` | **STOOD** |

- **Full-frame check**: `diff_px_total = 5,616`, strictly inside `x = 904..1022, y = 476..541` (Donnie's left hand and wrist only; `0` px changed outside).
- **Hands minus `donnie_neck [1090, 315, 1126, 328]`**:
  - `R_raw`: `[-25.9, +6.9, +17.0]` unchanged (`0.0`) — **STOOD** (`R_skin`: `[-10.0, +19.5, +25.6]` unchanged).
  - `L_raw`: `[+43.6, +42.6, +44.3]` -> `[+35.8, +44.5, +42.8]` (`L_skin`: `[+54.4, +49.0, +49.7]` -> `[+46.1, +51.1, +48.2]`; delta `[-7.8, +1.9, -1.5]` raw / `[-8.3, +2.1, -1.5]` skin) — **FELL** on R.
- **Hands minus `donnie_throat [1095, 321, 1111, 336]`**:
  - `R_raw`: `[-64.0, -17.3, +2.5]` unchanged (`0.0`) — **STOOD** (`R_skin`: `[-48.1, -4.7, +11.1]` unchanged).
  - `L_raw`: `[+5.5, +18.4, +29.8]` -> `[-2.3, +20.3, +28.3]` (`L_skin`: `[+16.3, +24.8, +35.2]` -> `[+8.0, +26.9, +33.7]`) — **FELL** on R.
- **Why `donnie_L_hand` R dropped `-7.8`/`-8.3` instead of `-12..-26`**: `[895, 465, 970, 520]` covers mostly the fingers/palm (`z ≈ 0.05..0.18`, lower `bsDonnieL`), while the outer wrist (`x = 970..1022, y = 476..541`, where `z -> 0.24` and `max_px_diff = 21.0`) sits right outside the box's right edge.

## Sheet (`MEASURED`)
- `scratch/world_light_b7675/b7794_rough_lift_sheet.jpg`: 3x crop of Donnie's hands (`x=800..1030, y=420..545`), headed `a reading, not a change`. Key: `1=COPY_OF_V1, 2=before_lift_edit_96d3dfa8f7_rough, 3=after_1line_vec3_1_46_rough`.
