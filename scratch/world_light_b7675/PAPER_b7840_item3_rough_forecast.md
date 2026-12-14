# B7840 Item 3 Pre-Start Rough Forecast (`1280x720` `room.v1`, `tier=rough`, `hand.before-draw`, `seed 1987`, `tick 33`)

Date: 2026-12-14 (~1:07 PM MST)
Order: B7840 Item 3 ("the ROUGH pair goes first... same two stills (without the knees, with them) on the rough tier, the same boxes, bound 240 s, the same floors, one Chromium at a time, forecast pushed first WITH the least memory you forecast from your own rough prints against MemAvailable read just before; one try, no retry. If that forecast is under 3,300 MB: no start, say the sum.")
Branch: `agent/world-light-b7768-neck` (pushed BEFORE start via GitHub Contents API)

---

## 1. Exact Base and Commit Pair (`MEASURED`)

- **Base tree (without knees)**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`/tmp/lights_base_07307998.ts`, sha256 prefix `c88f4c34d0bfc055`).
- **Knees commit (with knees)**: `38ed4dcb9198ce2b0ed4be06855c86c724bd2d5e` (`agent/world-light-b7835-knees`, `/dev/shm/work_bfa3d3fa/src/world/lights.ts`, sha256 prefix `50fe7a5e8a72b07b`), containing ONLY Sal's hands `capStart = 0.30, capKnee = 0.20` + Donnie's mid-face `DONNIE_MIDFACE_KNEE` (`knee = 0.60, slope = 2.00`) + rebuilt `pipeline/look/film-lab-record.json`.
- **Two stills differ by `38ed4dcb91` and nothing else** (`v1_rough_knees.png` vs `v1_rough_base.png`, fresh page load per still under B5314, one Chromium at a time under B5339 (2), Vite `cacheDir` under `/tmp/b7840_vite_rough` to avoid extra `/dev/shm` `Shmem`).

---

## 2. Rough Memory Forecast Gate (`>= 3,300 MB`, `MEASURED` + `RECKONED`)

- Prior 2-still `1280x720` rough starts on this machine (`MEASURED` from pushed result papers):
  - `B7783` (`PAPER_b7783_result.md`): `MemAvailable` before `5,160 MB`, `memLeast = 3,533 MB` -> **use = `1,627 MB`** (`44.47 s`).
  - `B7794` (`PAPER_b7794_result.md`): `MemAvailable` before `5,165 MB`, `memLeast = 3,414 MB` -> **use = `1,751 MB`** (`38.32 s`).
  - `B7805` (`PAPER_b7805_result.md`): `MemAvailable` before `5,351 MB`, `memLeast = 3,799 MB` -> **use = `1,552 MB`** (`43.28 s`).
- **Most any rough start used**: **`1,751 MB`** (`B7794`).
- **`MemAvailable` read just before start**: **`5,912 MB`** (`/` free `1,833 MB`, `/dev/shm` free `2,715 MB`, `pgrep = 0`, home `references/approved` clean + `MANIFEST 15 OK`).
- **Forecast least memory**: `5,912 MB - 1,751 MB` = **`4,161 MB >= 3,300 MB`** (**PASS**; `+861 MB` above the `3,300 MB` gate, `+1,161 MB` above the `3,000 MB` floor).
- **Bound & floors**: **`240 s`** wall clock, 1-sec floor watcher (`MemAvailable >= 3,000 MB`, `/` `>= 1,000 MB`), one try, no retry.

---

## 3. Box Forecasts (All Skin Boxes Print Burnt Share `max(R,G,B) == 255`, `> 5.0%` = `BURNT`)

- **F1 (`sal_R_hand_burnt [548, 378, 595, 395]`)**: rough base `24.4%` BURNT -> drops to **`<= 3.0%`** (unburnt, `< 5.0%` threshold); mean RGB shifts downward cleanly.
- **F2 (`sal_R_hand [556, 368, 594, 384]`)**: rough base `0.8%` burnt (`[190.2, 117.5, 96.0]`) -> burnt share drops to **`0.0%`**, mean RGB drops modestly (`-2..-12` R).
- **F3 (`sal_L_hand_2i [695, 355, 740, 375]` and `sal_L_hand [734, 392, 760, 408]`)**: **`0.0` RGB delta (`0` px touched)**, `0.0%` burnt.
- **F4 (`sal_face_broad [590, 175, 690, 290]` and `sal_face [635, 235, 675, 275]`)**: **`0.0` RGB delta (`0` px touched)**, `0.0%` burnt.
- **F5 (`brow_bridge [1040, 220, 1130, 238]`, rough base `6.0%` BURNT)**: burnt share drops to **`<= 2.0%`** (unburnt, `< 5.0%`).
- **F6 (`cheek_nose [1040, 238, 1130, 265]`, rough base `9.5%` BURNT)**: burnt share drops to **`<= 1.0%`** (unburnt, `< 5.0%`).
- **F7 (`tight_cluster [1044, 221, 1129, 251]`, rough base `12.0%` BURNT)**: burnt share drops to **`<= 2.0%`** (unburnt, `< 5.0%`).
- **F8 (`left_subpatch [1044, 221, 1085, 265]`, rough base `15.1%` BURNT)**: burnt share drops to **`<= 2.0%`** (unburnt, `< 5.0%`).
- **F9 (`donnie_fh_upper [1058, 224, 1104, 240]`, rough base `5.6%` BURNT)**: burnt share drops to **`<= 2.0%`** (partial overlap with `y = +0.022..+0.038` knee transition).
- **F10 (`forehead_upper [1040, 195, 1130, 220]`, `donnie_chin [1060, 290, 1085, 308]`, `donnie_jaw [1115, 285, 1155, 305]`, `donnie_neck [1090, 315, 1126, 328]`, `donnie_throat [1095, 321, 1111, 336]`)**: **`0.0` RGB delta** (or `< 0.5` at knee seam edge), `0.0%` burnt.
- **F11 (`donnie_R_hand [820, 430, 895, 480]`, `donnie_L_hand [895, 465, 970, 520]`, `vince_R_hand [312, 518, 375, 545]`, `vince_L_hand [415, 420, 445, 444]`)**: **`0.0` RGB delta (`0` px touched)** (`sal` cap touches only Sal's body skin; `DONNIE_MIDFACE_KNEE` touches only Donnie's head).
- **F12 (Elapsed & memory)**: wall time **`35–60 s`** (`<= 240 s`), `memLeast >= 3,900 MB` (`>= 3,000 MB` floor), `rootLeast >= 1,800 MB`.
