# B7794 Pre-Start Plan, Rough Memory Sum & Forecasts — 1-Line Even Lift (`vec3(1.46)`) on Rough (Scratch Only)

- **Timestamp (MT)**: `2026-12-14 10:17 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7768-neck` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **1-line scratch edit (`MEASURED`)**: `src/world/lights.ts:1659` (`l.1652` on `07307998`) replaces `vec3(2.08, 1.26, 1.58)` with `vec3(1.46)` inside `bsDonnieLScale`.
- **Rough memory sum (`MEASURED`)**:
  - `MemAvailable` before start: **`5,165 MB`** (`/` free `1,841 MB`, `/dev/shm` free `2,143 MB`).
  - Most our own earlier rough start took: **`1,627 MB`** (`B7783` 2 rough stills: `5,160 MB -> 3,533 MB`).
  - Sum: `5,165 - 1,627 = 3,538 MB > 3,000 MB` floor (**PASSES** by `538 MB`).
  - `SCRATCH_MANIFEST 15 OK` and `HOME_MANIFEST 15 OK`; `0` Chromium running (`pgrep`: `pid 9881` Vite only).
- **Stills in ONE rough start (`420 s`, no retry)**:
  - `v1_rough_lift_after`: tip after the 1-line edit (`vec3(1.46)`), `1280x720` `room.v1`, `hand.before-draw`, `seed 1987`, `tick 33` (seat at rest).
  - `v1_rough_lift_before`: tip before the 1-line edit (`96d3dfa8f7`, `vec3(2.08, 1.26, 1.58)`) via Vite in-memory load hook.
  - Bet step 17 with reach on pile: our capture tool (`src/capture/presets.ts`) holds `hand.before-draw` (seat at rest) and does not expose a deterministic bet step-17 reach-on-pile still, so seat at rest is drawn per Item 4 ("if your tool holds it").
- **Film start (Item 3)**: still refused (`5,165 - 2,610 = 2,555 MB < 3,000 MB`), so film waits.

## Pre-Start Forecasts (`1280x720` `room.v1`, Rough Tier, `RECKONED`)
- `donnie_R_hand [820, 430, 895, 480]`: **`[0.0, 0.0, 0.0]`** (raw & skin-cut; `z <= 0.0047 < 0.04` -> `bsDonnieL = 0.0`).
- `donnie_L_hand [895, 465, 970, 520]`: delta **`R: -12..-26`, `G: +2..+10`, `B: -6..0`** (our rough forecast from `f2619c2742`; note B7794 Item 4 quoted our film forecast `R -11..-24, G +2..+9, B -5..0` — both will be checked explicitly).
- `donnie_neck [1090, 315, 1126, 328]` & `donnie_throat [1095, 321, 1111, 336]`: **`[0.0, 0.0, 0.0]`** (`max_px_diff = 0.0`).
- `donnie_chin`, `donnie_jaw`, `vince_R/L`, `sal_R/L`: **`[0.0, 0.0, 0.0]`**.
- `R_hand minus donnie_neck` & `R_hand minus donnie_throat`: **`[0.0, 0.0, 0.0]`** (unchanged).
- `L_hand minus donnie_neck` & `L_hand minus donnie_throat`: shift by the `donnie_L_hand` delta (**`R: -12..-26`, `G: +2..+10`, `B: -6..0`**).
