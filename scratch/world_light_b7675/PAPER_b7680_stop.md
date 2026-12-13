# B7680 Stop Paper — Outcome D (`FLOOR_MEM 2801MB < 3000MB`, No Retry) + Item 7 & Item 3 Named Starts

- **Time (MEASURED)**: `2026-12-13 07:20 AM MST`
- **Branch (MEASURED)**: `agent/world-light-b7675-scratch` (off `07307998cb2eca1b0b812caa47e09c7a6c1c002a`)
- **Pre-launch gate commit (MEASURED)**: `abd14683816ae5faf3c7758e6bba618e5519d34c`
- **Outcome (MEASURED)**: **D** — `FOUND NOT MENDED`, stopped cleanly at `108.02 s`, `exit 2`, `FLOOR_MEM 2801MB < 3000MB`, zero retries.

## 1. Exact Cause & Miss Acknowledgment (MEASURED / STATED)

- **B7675 miss (STATED)**: Yes — adding the 15-file `MANIFEST.sha256` gate inside `run_b7675.mjs` (pushed in `abd1468381`) would have caught the missing scratch `references/approved` copy before Vite or Chromium launched.
- **B7680 floor trip (MEASURED)**:
  - Pre-launch gate passed (`gate=15_OK`, `MemAvailable=4,868 MB`, `/` free `1,869 MB`, `/dev/shm` free `2,132 MB`).
  - Step 1 drew and saved `/dev/shm/b7675_out/v1_film_base.png` (`1.6 MB`, `07307998` film `room.v1`).
  - Immediately after `v1_film_base.png` (while the film Chromium context was still open before `ctx.close()`), `checkFloors(true)` measured `MemAvailable = 2,801 MB < 3,000 MB` (B5339 (2) film floor) and stopped cleanly (`exit 2`, `108.02 s`).
  - **Root cause (MEASURED)**: `/dev/shm/work_bfa3d3fa` currently occupies `1,633 MB` of RAM-backed `tmpfs` (mostly `public/audio` and `public/faces` pulled in by `git sparse-checkout add public`), plus `~200 MB` of older scratch folders in `/dev/shm` (`b5135..b7656_out`). That `~1.85 GB` of `tmpfs` sits directly in RAM, reducing pre-launch `MemAvailable` from `~6.3 GB` to `4.87 GB` so a single film Chromium draw (`~2.0 GB`) dipped `199 MB` below the `3,000 MB` floor.
  - **Clean unblock if a re-run is granted (STATED)**: (a) narrow scratch sparse-checkout from full `public` to `public/assets`, `public/models`, `public/baked` (dropping `public/audio` and `public/faces` from `/dev/shm`, freeing `~1.0+ GB` of RAM) and clear stale `/dev/shm/b5135..b7656_out` folders (`~200 MB`); (b) reuse already-drawn `/dev/shm/b7675_out/v1_film_base.png` or check `MemAvailable >= 3,000 MB` after `ctx.close()` and before each film draw.
- **State untouched (MEASURED)**: `git diff --stat src/ tests/ pipeline/` is empty; `F1-F7`: NOT RUN.
- **Hygiene (MEASURED)**: `git status --short references/approved` prints nothing; home `MANIFEST 15 OK`; scratch `MANIFEST 15 OK`; `pgrep = 0`; `MemAvailable = 5,347 MB`; `/` free `1,869 MB`; `/dev/shm` free `2,132 MB`.
- **Guard check (MEASURED)**: All hashes (`812e0508`, `b96cba71`, `cbb75647`), counts (`3.77 s`, `exit 2`, `15 OK`, `167.4, 107.8, 83.1`, `217.2, 139.0, 107.4`), and file lines (`lights.ts l.207-211`, `tests/world.body.skin.test.ts l.30-31, 39-40`) in B7680 match our papers.

## 2. B7680 Item 7 — ONE Named Start for Vince's `capStart`/`capKnee` + `shadowHi` Together (Paper Only, Not Granted Now)

- **Scope (STATED)**: On a scratch branch off `07307998`, edit ONLY `src/world/lights.ts:209-211` (`MEN_BODY_SKIN_GRADE.vince`: `shadowHi: 0.36 -> 0.20`, `capStart: 0.120 -> 0.075`, `capKnee: 0.055 -> 0.042`). One rough-tier runner (`room.v1`, `hand.before-draw`, `seed 1987`, `tick 33`, `1280x720`, fresh load, one Chromium, no retry) comparing as-is `v1_base.png` against changed `v1_vince_chg.png`.
- **Bound (STATED)**: `180 s` (`timeout 180s`), floors `MemAvailable >= 1,600 MB` (rough) and `/` free `>= 1,000 MB`, `pgrep = 0`.
- **F lines (STATED)**:
  - `F1`: `vince_R_hand` own skin pixels move inside `V1 [190.6, 115.7, 92.1] +- 10.0 / 255` (currently `[206.9, 141.3, 111.3]`, excess `+16.3, +25.6, +19.2` over V1).
  - `F2`: `vince_L_hand` own skin pixels (`[385, 405, 470, 475]` skin mask, currently `[167.4, 107.8, 83.1]` vs V1 `[217.2, 139.0, 107.4]`) drop by `<= 3.0 / 255` per channel relative to as-is (do not deepen left-hand deficit).
  - `F3`: Vince's head (`vince_head` screen box on `room.v1`) max pixel delta `= 0.0 / 255`.
  - `F4`: Sal (`sal_R_hand`, `sal_L_hand`, head) and Donnie (`donnie_R_hand`, `donnie_L_hand`, `donnie_neck`, head) max pixel delta `= 0.0 / 255`.
  - `F5`: Runner exits `0` within `<= 180 s`.
- **Outcomes by letter (STATED)**:
  - **A**: `F1-F5` all pass (right hand inside V1 `+-10`, left hand spared within `3/255`, head & other two men `0.0`).
  - **B**: `F1` fails (right hand still outside `+-10`, e.g. green still high because `bsCapScale` is scalar) while `F2-F4` pass -> reports exact residual chromatic delta for a `grade` G/B decision.
  - **C**: `F2` fails (left hand darkened `> 3.0 / 255`) or `F3`/`F4` non-zero -> STOP, `FOUND NOT MENDED`.
  - **D**: Floor breach, time bound `>= 180 s`, or runtime error -> STOP, `FOUND NOT MENDED`.

## 3. B7680 Item 3 — ONE Named Start for the Night Headroom Pose Sweep (Paper Only, Not Granted Now)

- **Scope (STATED)**: Read-only rough-tier capture of Donnie's hands on `night.first` (`seed 1987`, `1280x720`, `view="eyes"` / `room.v1`) across 4 poses/ticks (resting on felt, card-hold raised, chip-push forward, late-act lamp swing) with `src/world/lights.ts:1641-1653` applied on the scratch branch, measuring green and blue skin-masked means vs the `room.v1` `+-10` V1 ceiling/floor.
- **Bound (STATED)**: `180 s` (`timeout 180s`), rough floor `MemAvailable >= 1,600 MB`, `/` free `>= 1,000 MB`, one Chromium, no retry.
- **F lines (STATED)**:
  - `F1`: All 4 ticks/poses render cleanly with `n >= 200` skin-masked pixels on each visible Donnie hand.
  - `F2`: Report exact `G` and `B` headroom (or excursion beyond `V1 +- 10`) at all 4 ticks/poses.
  - `F3`: Runner exits `0` within `<= 180 s` with `MemAvailable >= 1,600 MB`.
- **Outcomes by letter (STATED)**:
  - **A**: `F1-F3` pass and all 4 poses keep `G` and `B` within `V1 +- 10` (`headroom >= 0`).
  - **B**: `F1-F3` pass and one or more poses cross `V1 +- 10` -> reports exact tick, pose, `vBodySkinWorldNY`, and channel excursion.
  - **C**: Any pose yields `< 200` skin-masked pixels (occluded/out-of-box) -> reports exact pose and stops without guessing.
  - **D**: Floor breach, time bound, or runtime error -> STOP, `FOUND NOT MENDED`.
