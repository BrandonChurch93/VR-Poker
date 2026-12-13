# B7675 Stop Paper — Outcome D (`FOUND NOT MENDED`, No Retry)

- **Time (MEASURED)**: `2026-12-13 07:10 AM MST`
- **Branch (MEASURED)**: `agent/world-light-b7675-scratch` (off `07307998cb2eca1b0b812caa47e09c7a6c1c002a`)
- **Pre-launch commit (MEASURED)**: `812e0508a5e267794fe82ad9d2e7be03f44f2e6b`
- **Outcome (MEASURED)**: **D** — `FOUND NOT MENDED`, stopped at `3.77 s`, `exit 2`, no retry.

## Exact Cause (MEASURED)

When `git sparse-checkout add public` was run in `/dev/shm/work_bfa3d3fa` to pull the `07307998` GLBs (`sal-head.film.glb`, `left-hand.film.glb`, `right-hand.film.glb` differed from `/home/user/workspace/VR-Poker/public`), Git cleared the untracked `/dev/shm/work_bfa3d3fa/references/` copy. On Step 1 (`v1_film_base`), `src/main.ts:46,61` threw `config/showcase.json failed its startup check (14): references/approved/VR Poker - R4 P1..H5 missing`.

- `src/world/lights.ts`, `tests/world.body.skin.test.ts`, `pipeline/look/film-lab-record.json`, and `b1332_men_hands_necks_film_pair.record.json`: **UNTOUCHED** (`07307998`).
- `F1-F7`: **NOT RUN** (stopped at `3.77 s`, `exit 2`, before any still was written or any source line edited).
- Runner floors & hygiene (MEASURED): `mem=5421 MB` at start (`5500 MB` now), `/` free `1869 MB`, `/dev/shm` free `2281 MB`, `pgrep=0`, `git status --short references/approved` prints nothing, `MANIFEST 15 OK`.
- **Single-step unblock if a re-run is granted (STATED)**: copy `/home/user/workspace/VR-Poker/references/approved` into `/dev/shm/work_bfa3d3fa/references/approved` (never symlink/write inside `references/approved/`), verify `15` files present, and run the already-pushed `scratch/world_light_b7675/run_b7675.mjs` once (`<= 600 s`).

## Item 7(i) — What Moves the `2.4` Green and `2.5` Blue Headroom on Other Counts and Poses of the Night

At `hand.before-draw`, `seed 1987`, `tick 33` (initial `4416`), `room.v1`, rough Donnie right-hand headroom to the `+-10.0 / 255` V1 pin was `2.4` in green and `2.5` in blue (`105.0` vs `107.4` ceiling; `70.6` vs `68.1` floor — MEASURED in B7623). What moves those two channels on other ticks and poses:

- **Hand pose and world normal `vBodySkinWorldNY` (RECKONED)**: Under the `l.1641-1653` edit, `bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt`. When Donnie's hand rotates (cards raised, chip push, gesture, or wrist tilt), `vBodySkinWorldNY` shifts between `0.32` and `0.72`, moving the hand between the `uBodySkinFeltBounce` (green-warm felt bounce, `bsNearFelt`) and `uBodySkinLamp` top key (`bsUp`), which directly moves green and blue.
- **Hand height above felt `vBodySkinWorldPos.y` (RECKONED)**: `bsNearFelt = smoothstep(0.95, 0.80, vBodySkinWorldPos.y)` (`src/world/lights.ts:1637`). Lifting a hand off the table above `y = 0.80` fades out both `bsUp` and felt bounce, dropping green/blue relative to a resting hand.
- **Overhead lamp swing and dimmer (`lamp`, `bulb` position) (RECKONED)**: `lights.set(now, frame)` updates lamp intensity and swing position across the night (`night.first` through later acts), scaling `uBodySkinLamp` and direct diffuse proportionally; green and blue move with lamp swing distance and any dimmer change.
- **Neon / ambient fill changes across acts (NOT READ)**: Whether `neon` or room fill shifts Donnie's hand green/blue across late-night acts has not been measured.
- **What reading would tell (STATED)**: A single rough-tier capture sweep of Donnie's two hands (using `YOUR boxes` or projected hand-bone screen boxes) across 3-4 representative ticks/poses of `night.first` (e.g., idle rest on felt, card-hold raised, chip-bet forward, and late-night lamp swing), comparing green and blue means against the `room.v1` baseline.

## Item 7(ii) — Named Search for Other Test Rows Holding Written Numbers Moved by `l.1641-1653`

- **Named search (MEASURED)**:
  `rg -n 'donnie_R_hand|donnie_L_hand|bsDonnieL|MEN_BODY_SKIN_GRADE|menBodySkin|donnie_clay_skin|donnie_painted' tests/`
- **Served-text count & lines (MEASURED)**:
  - `tests/world.body.skin.test.ts:18-19` (`V1_BOXES` reference targets — NOT moved by code change).
  - `tests/world.body.skin.test.ts:30-31` (`MEASURED.rough.donnie_R_hand`, `MEASURED.rough.donnie_L_hand` — **MOVED**).
  - `tests/world.body.skin.test.ts:39-40` (`MEASURED.film.donnie_R_hand`, `MEASURED.film.donnie_L_hand` — **MOVED**).
  - `tests/world.body.skin.test.ts:9,83,90,100` (static shader/symbol checks — no written color numbers).
  - `tests/world.hand.skin.seat.test.ts`, `tests/world.sal.bodymask.test.ts`, and all other files under `tests/`: **0** written numeric rows moved by `src/world/lights.ts:1641-1653`.
