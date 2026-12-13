# B7621 — World Light Builder Paper (NOT LAUNCHED — Zero Starts)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Status**: **NOT LAUNCHED** (zero starts; nothing under `src`, `config`, or `tests`; no build; no film; nothing named, offered, or laid; no bar MET).
- **Guard check** (MEASURED): All hashes, counts, and names in B7621 match `PAPER_b7617_world_light.md` (`7387a92e6af4ecd40376c4fba8b0e9c4cf846212`, after `865d973` and `67f7e13`).

## Pre-launch hardware gates (MEASURED)
- `pgrep -af "chromium|chrome|vite|playwright"`: **0**
- Available memory (`free -m`): **`6,183 MB`** (`>= 1,800 MB`)
- Disk free: `/` **`1,869 MB`** (`>= 1,000 MB`), `/dev/shm` **`2,953 MB`**

## Why NOT LAUNCHED (blocking missing inputs — zero retry granted)
B7621 grants ONE start alone (no retry) to draw 4 rough stills on **Donnie's over still** and **`room.v1` at tick 33 against `V1_BOXES`**, with the script and box forecasts pushed before launch. Two required inputs are absent from `07307998` and not reachable on `origin`:

1. **Donnie's over still (camera, take/seed, resolution, and pixel boxes)**: B7605/B7613 carried the linear ratio `(2.88, 4.00, 5.88)`, tick `38,936`, and `z` bands (`-0.149..0.020`, `0.140..0.233`), not the camera `(from, aim, fov)`, take/seed, resolution, or the two pixel boxes. Commit `4e6a326c` (his scratch paper) is not an `origin` branch tip in `git ls-remote`.
2. **`room.v1` tick 33 `V1_BOXES` pixel rectangles**: `tests/world.body.skin.test.ts:13-43` stores the 7 target RGB triples (`donnie_R_hand: [152.0, 97.4, 78.1]`, `donnie_L_hand: [185.0, 115.1, 91.9]`) and prior `MEASURED` triples, but not the pixel `(x0, y0, x1, y1)` rectangles; `rg "donnie_R_hand|donnie_L_hand" pipeline/ tools/` on `07307998` returned no matches.

Also noted for transparency: our full local repo `/home/user/workspace/VR-Poker` sits on `9724e903` (with `1,869 MB` free on `/`, so a full fetch risks ENOSPC), whereas `/dev/shm/work_bfa3d3fa` is a sparse clone of `07307998` without `node_modules` or `public/assets/` (Donnie's body and head GLBs have identical blob hashes between `9724e903` and `07307998`, while Sal's and Vince's heads differ).

Rather than invent a camera or pixel boxes and burn the single granted start, we stopped before launch and report at once. To proceed on our side we would need: (a) the exact branch/commit holding the men's builder's overhead still script (or its camera, take/seed/tick, resolution, and two pixel boxes), and (b) the `V1_BOXES` pixel rectangles (or authorization to use skin-segmented hand boxes on `room.v1` tick 33).
