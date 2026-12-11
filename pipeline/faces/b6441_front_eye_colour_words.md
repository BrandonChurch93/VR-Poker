# B6441 (3) — Front-On Drawn Colour-Rule Eye Openings (Cuts 30, 35, 40) vs F1 Copy

## 1. Setup (read-only on tip `0743e0b4`, 0 `src` lines changed)
- Six drawn stills (12 eyes) at `320 x 240`, `13.3 deg` fov, both tiers (`film` and `rough`), one process, one draw per tier:
  - **Rest**: `night.first`, `seed = 1988`, `line = "F1.03"`, `frame = 0`.
  - **F1.03 peak**: `night.first`, `seed = 1988`, `line = "F1.03"`, `frame = 124`.
  - **D2.10 beat**: `night.later`, `seed = 1987`, `line = "D2.10"`, `frame = startTick + 18` (tick 18 of `D2.10`, matching `tests/faces.laugh-floor.test.ts` B1580 (1) and `tests/faces.sal-laugh-iris.test.ts`).
- Camera: on `sal_head_mount`'s own forward axis (`mid + fwd * 0.918` aimed at `mid`, where `mid` is the world midpoint of `eyeball_L` and `eyeball_R` and `fwd` is `sal_head_mount` local `+Z` normalized in world space), level with the eyes so head pitch and yaw fall out.
- Shared colour-rule reader (`pipeline/faces/measure_b6441_front_eye_colour.py`): finds each eye's dark pupil centroid `(cx, cy)`, computes panel `IOD = hypot(cx_L - cx_R, cy_L - cy_R)`, and at column `x = round(cx)` measures BOTH **outer span** (first-to-last `y` in eye band with `(R - B) < cut`) AND **strict contiguous run** through `cy` for `cut` in `{30, 35, 40}`, scaled to `IOD = 94 px`. The exact same function runs on a temporary `/dev/shm` copy of F1's rest face and laughing face.

## 2. Forecast (pushed BEFORE running the draw)
- Cost: ~`2 min` total (`~25 s` rough, `~95 s` film) and `< 2 MB` in `/dev/shm` (well under the 10 min / 300 MB gate).
- Panel `IOD` on all 6 drawn stills: `90 .. 98 px` (no pitch/yaw drop between rest and peak).
- Drawn openings at `IOD = 94 px` (cut `35`, outer span):
  - **Film rest**: `12.0 .. 14.5 px` on L and R (up from `11.62 / 12.68` seat-eye once pitch falls out; cut `30` drops `0..2 px`, cut `40` adds `0..2 px` and closes the warm-brown lower-iris split so contiguous approaches outer).
  - **Film F1.03**: `6.5 .. 9.0 px` on L and R.
  - **Film D2.10**: `5.0 .. 7.5 px` on L and R.
  - **Rough rest**: `11.0 .. 13.5 px` on L and R.
  - **Rough F1.03**: `6.5 .. 8.5 px` on L and R.
  - **Rough D2.10**: `5.5 .. 7.5 px` on L and R.
- **F1 copy** (cut `35`): rest L `~12.4`, R `~12.9`; laugh L `~7.6`, R `~7.6`; cuts `30` and `40` within `±1.5 px` of cut `35`.
