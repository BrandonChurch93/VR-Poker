# B7861 Item 3 Pre-Start Forecast: Front-Face Gate on `DONNIE_MIDFACE_KNEE` (Film Pair)

Date: 2026-12-14 (~1:58 PM MST)
Order: B7861 Item 3 ("GRANTED, on your scratch tree alone, forecast pushed first: type the gate to the front of the face as you word it, 1 to 2 lines, no new input... Then GRANTED, ONE start: the same film try as B7850 4 with the gate in.")
Scratch file edited: `/tmp/work_draw/src/world/lights.ts` (sha256 `fc769dae7628263f`, no home repo edit, no new varying/uniform)
Base file: `/tmp/lights_base_07307998.ts` (sha256 `c88f4c34d0bfc055`)

---

## 1. Gate Typed (1 line in shader, 4 constants in `DONNIE_MIDFACE_KNEE`, no new input)

- `DONNIE_MIDFACE_KNEE` (`lights.ts:125-136`): added `zLo: -0.005`, `zHi: 0.010`, `xHiFull: 0.064`, `xHi: 0.076` (derived from `donnie-head.film.glb`: `hair` `z in [-0.2564, -0.0564]`, outer temple/ear `|x| >= 0.068` `z in [-0.2215, 0.0077]`, front cheeks/brows `0.035 <= |x| < 0.068` `z in [0.0000, 0.0255]`, nose/brow center `|x| < 0.035` `z in [0.0000, 0.0579]`).
- `donnieMidfaceKneeSnippet` (`lights.ts:1446`): multiplied `dmfM` by `smoothstep(-0.005, 0.010, vHeadRestPos.z) * (1.0 - smoothstep(0.064, 0.076, abs(vHeadRestPos.x)))`.

---

## 2. Pre-Start Floors, What Command Builds/Removes (`MEASURED`)

- **Fresh `MemAvailable` before start**: **`6,930 MB`** (`6,930 - 3,065 = 3,865 MB >= 3,300 MB` gate and `+3,930 MB` above `3,000 MB` floor).
- **Disk**: `/` **`1,416 MB`** free (`>= 1,000 MB` floor), `/dev/shm` **`3,713 MB`** free (`Shmem = 266 MB`).
- **Processes**: `pgrep = 0`.
- **What the command builds**: Vite dev cache under `/tmp/b7861_vite_film` (`~10 MB` on `/`) and two 1280x720 PNGs under `/dev/shm/b7861_film_out/` (`v1_film_frontgate.png`, `v1_film_base.png`, `~3.2 MB` on `/dev/shm`).
- **What the command removes**: **NOTHING**.
- **Bound & watcher**: `240 s` wall bound, 1-sec floor watcher (`MemAvailable >= 3,000 MB`, `/ >= 1,000 MB`), ONE try, no retry.

---

## 3. Box Forecasts (Burnt = `max(R,G,B) == 255`, `> 5.0%` = `BURNT`)

- **FG1 (Temple, ear & hat-brim band `x = 1131..1262, y = 185..235`)**: drops from `1,542` px changed (in `38ed4dcb91`) to **`0` px changed** (`<= 10` px on outer cheek edge `x = 1131..1140`, **`0` px** for `x >= 1150` ear/hair/hat-brim).
- **FG2 (`brow_bridge [1040, 220, 1130, 238]`, base `5.3%` BURNT)**: **`0.0%` burnt** (`<= 0.5%`).
- **FG3 (`cheek_nose [1040, 238, 1130, 265]`, base `7.6%` BURNT)**: **`0.0%` burnt** (`<= 0.5%`).
- **FG4 (`tight_cluster [1044, 221, 1129, 251]`, base `10.6%` BURNT)**: **`0.0%` burnt** (`<= 0.5%`).
- **FG5 (`left_subpatch [1044, 221, 1085, 265]`, base `13.2%` BURNT)**: **`0.0%` burnt** (`<= 0.5%`).
- **FG6 (`donnie_fh_upper [1058, 224, 1104, 240]`, base `4.8%` burnt)**: **`0.0%` burnt**.
- **FG7 (Sal's px unchanged from `38ed4dcb91`)**: **`1,312` px** changed on Sal, `sal_R_hand_burnt` **`24.0% BURNT -> 0.0%`**, `sal_R_hand` **`1.5% -> 0.0%`**, `sal_L_hand` / `sal_face_broad` **`0` px**.
- **FG8 (Vince & Donnie untouched boxes)**: **`0` px** on Vince (`x < 500`), `donnie_chin`, `donnie_jaw`, `donnie_neck [1090, 315, 1126, 328]`, `donnie_throat [1095, 321, 1111, 336]`, `donnie_R_hand` (`0.7% -> 0.7%`), `donnie_L_hand`.
- **FG9 (Telemetry)**: wall time **`150–210 s`** (`<= 240 s`), `memLeast >= 3,700 MB`, `rootLeast >= 1,380 MB`, `v1_film_base.png` `0` diff px vs B7811.
