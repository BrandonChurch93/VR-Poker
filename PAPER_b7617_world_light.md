COMMANDS TO RUN: git -C /home/user/workspace/VR-Poker log --reverse -S "0.24, 0.04" --format="fuller" -- src/world/lights.ts; git -C /home/user/workspace/VR-Poker rev-list --count HEAD; git -C /dev/shm/work_bfa3d3fa ls-tree -r --name-only 07307998 src/scenes/sal/built/ src/scenes/vince/built/ src/scenes/donnie/built/ src/scenes/men/ src/hands/
LINES TO READ: src/world/lights.ts:188-235,1200-1240,1595-1690; src/scenes/sal/built/arms.json; src/scenes/vince/built/arms.json; src/scenes/donnie/built/arms.json; tests/world.hand.skin.test.ts:1-60; tests/world.body.skin.test.ts:1-45 (all on 07307998).
EXTRA COMMANDS TO RUN: git -C /home/user/workspace/VR-Poker log -G "smoothstep\(0\.24" --format="fuller" -- src/world/lights.ts; git -C /home/user/workspace/VR-Poker log -L 1641,1645:src/world/lights.ts -n 5 --no-patch
EXTRA LINES TO READ: src/scenes/sal/built/places.json; src/scenes/men/drawn.ts:1-80; src/hands/poses.ts:1-120 (all on 07307998).

# B7617 — World Light Builder Paper (Zero Starts, File-Only)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Pre-read commits**: `865d973` and `67f7e13` (every command and file read on this turn was pushed before running).
- **Scope**: Paper only; zero starts; nothing under `src`, `config`, or `tests`; no build; no film; nothing named, offered, or laid; no bar MET.
- **Guard check** (MEASURED): All hashes, counts, and names in B7617 match `PAPER_b7613_world_light.md` (`86b1ae776826117304bf95410426446aa7ed4539` on `6dc6c7ed22`, off `07307998`).

## 5(i) Accountability on 6dc6c7ed22 vs headsetgrade.ts and sampler.ts (MEASURED)

**YES** — on B7613, after pushing `6dc6c7ed22` (which named `src/world/lights.ts`, `src/main.ts`, and `config/look.json` alone), we ran `rg -n "toneMapping|look\.grade" src/`, which read matching lines from `src/core/headsetgrade.ts` and `src/core/sampler.ts` **before** a pushed line named those two files. That was a miss on our part. On this B7617 turn, every command and file read was named and pushed first in `865d973` and `67f7e13` before running.

## 5(ii) Which z the mask reads, where it is made, and which commit first typed 0.24, 0.04 (MEASURED)

1. **Which `z` and where it is made**:
   - `bsUp` (`src/world/lights.ts:1643`) reads **room (world-space) `z`**: `vBodySkinWorldPos.z`.
   - Made in the vertex shader block `world.lights:menBodySkinV` (`src/world/lights.ts:1625-1630`), injected at `#include <worldpos_vertex>`: `vec4 bsWp = vec4(transformed, 1.0);` (plus `instanceMatrix` if `USE_INSTANCING`) -> `vBodySkinWorldPos = (modelMatrix * bsWp).xyz;` (`l.1629`). Because `transformed` is already skinned before `#include <worldpos_vertex>`, `modelMatrix * bsWp` places the skinned vertex in room/world coordinates.

2. **Earliest commit typing `0.24, 0.04` and what its record says it was for**:
   - Across `git log --reverse -S "0.24, 0.04"`, `git log -G "smoothstep\(0\.24"`, and `git log -L 1641,1645:src/world/lights.ts` on `/home/user/workspace/VR-Poker` (`6,538` commits), the earliest commit returned is **`dee41950fea31c3cf4aa07476cc043458b254d55`** (`Mon Dec 7 10:23:14 PM MST 2026`, message: `vite: list tests/world.hand.fan-skin.browser.test.ts in BROWSER_TESTS (rule 7)`), followed by join commit `f19a2691cd955318cc713201ec18082bf03c0d18` (`Mon Dec 7 11:00:26 PM MST 2026`, `Join: the page's 80e236cb (B3131: ...)`).
   - **What its record says it was for**: **UNKNOWN** — neither commit message mentions the `0.24, 0.04` band or gives a reason for it, and no earlier commit introducing `0.24, 0.04` appears in `/home/user/workspace/VR-Poker`'s git history.

## 5(iii) Table for each man's two hands and the player's two, at rest and at his pile (MEASURED by file)

| Seat & Hand | Rest `z` (by file) | At pile `z` (by file) | `bsUp` formula & value (`src/world/lights.ts`) |
|---|---|---|---|
| Sal L | `-0.5196` (`sal/built/places.json` `grip.L`, `y = 0.8300`) | UNKNOWN | `smoothstep(0.32, 0.72, worldNY) * bsNearFelt` (`l.1644`); **unused on Sal** (`capKnee: 0` at `l.201`, no lift, no `bounceSide` mask) |
| Sal R | `-0.5038` (`sal/built/places.json` `grip.R`, `y = 0.8135`) | UNKNOWN | Same as Sal L (**unused on Sal**) |
| Vince L | UNKNOWN (`vince/built/arms.json` has bone chain/quaternions only; no `places.json`) | UNKNOWN | `smoothstep(0.32, 0.72, worldNY) * bsNearFelt` (`l.1644`); drives Vince's soft knee (`capStart 0.120, capKnee 0.055`, `l.210-211`); numeric value UNKNOWN without posed `worldNY` |
| Vince R | UNKNOWN (same) | UNKNOWN | Same as Vince L (numeric value UNKNOWN without posed `worldNY`) |
| Donnie L | UNKNOWN (`donnie/built/arms.json` has bone chain/quaternions only; no `places.json`) | UNKNOWN by file (overhead print carried in B7613: 590 pts `z = 0.061..0.221`, mid `0.128, y = 0.817`; box `0.140..0.233`) | `smoothstep(0.24, 0.04, z) * bsNearFelt` (`l.1643`); rest/pile UNKNOWN by file (overhead print: `0.967..0.026` over 590 pts, `0.590` at mid, `0.500..0.004` over box) |
| Donnie R | UNKNOWN (same) | UNKNOWN by file (overhead print carried in B7613: box `z = -0.149..0.020`, held pts `-0.039..0.067`, `y` UNKNOWN) | `smoothstep(0.24, 0.04, z) * bsNearFelt` (`l.1643`); rest/pile UNKNOWN by file (overhead print: `1.000` over box assuming `y <= 0.94`) |
| Player L | `0.52` (`src/hands/poses.ts:58`, `restPose` wrist) | UNKNOWN | **NONE / N/A** — player hands are not in `MEN_BODY_SKIN_MATS` (`l.226-234`); they use `handFillMap`/`handFillLight` (`l.1200-1231`), no `bsUp` |
| Player R | `0.52` (`src/hands/poses.ts:58`, `restPose` wrist) | UNKNOWN | **NONE / N/A** (same as Player L) |

## 5(iv) One change in words, what else by (iii) it would change, and forecast of ONE start (RECKONED; nothing granted)

- **The one change (in words, nothing typed)**: remove Donnie's `entry.man === "donnie"` room-`z` branch at `src/world/lights.ts:1641-1653` so Donnie uses the same `worldNY` normal split (`smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt`) and soft-knee cap as Vince (keeping Donnie's neck fill `bsDonnieNeck`), dropping `donnieHandLift` (`(2.08, 1.26, 1.58)`) and the `(1.0 - bsUp)` `z`-mask on `bounceSide`.
- **What else by (iii) it would change (MEASURED by file)**:
  - **Sal L & R**: **NOTHING** (Sal's branch is untouched).
  - **Vince L & R**: **NOTHING** (Vince's branch is untouched).
  - **Player L & R**: **NOTHING** (player hands do not use `menBodySkinV3` / `bsUp`).
  - **Donnie's neck (`y >= 1.02`)**: **NOTHING** (`bsNearFelt = 0`, `bsDonnieNeck` kept).
  - **Donnie L & R (`y <= 0.94`, rest & pile, rough & film)**: **BOTH hands change** — his `+z` hand loses the `(2.08, 1.26, 1.58)` lift and gains normal-gated soft-knee compression when upward-facing; his `-z` hand loses the `z`-forced cap on side/downward normals and gains shadow bounce where shadowed.
- **Forecast of the ONE start that would show it (RECKONED; nothing granted here)**:
  - One rough-tier headless Chromium run (1 `vite` dev server + 1 Chromium, zero files edited on disk, serving the `src/world/lights.ts:1641-1653` change via `page.route` on fresh page loads per B5314), capturing 4 rough frames (baseline + served change on both (a) the men's builder's overhead rough still of Donnie with both boxes' linear RGB and L/R ratio, and (b) `room.v1` `hand.before-draw` tick 33 with `donnie_R_hand` and `donnie_L_hand` sRGB vs `V1_BOXES`).
  - **Duration**: **`35` to `80` seconds**; **memory floor**: **`>= 1,800 MB`** available RAM; **stop rule**: abort immediately if available RAM drops below **`1,600 MB`**, `/` free disk drops below **`1,000 MB`** (B5159), or wall-clock exceeds **`150 s`**.
