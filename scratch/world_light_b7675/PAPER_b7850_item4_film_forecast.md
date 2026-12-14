# B7850 Item 4 Pre-Start Film Retry Forecast (`1280x720` `room.v1`, `tier=film`, `hand.before-draw`, `seed 1987`, `tick 4416`)

Date: 2026-12-14 (~1:40 PM MST)
Order: B7850 Item 4 / B7840 Item 4 ("ONE try, forecast first, only when its (a) and (b) both hold by a fresh read of MemAvailable after 3... Both numbers go in the forecast.")
Branch: `agent/world-light-b7768-neck` (pushed BEFORE film retry via GitHub Contents API)

---

## 1. Exact Gate Verification (`MEASURED`, B7840 Item 4(a)–(b))

- **(a) Memory paper pushed**: `dd7b4c0a9d` (`PAPER_b7840_item4_film_memory.md`).
- **(b) Fresh `MemAvailable` read just before retry**: **`6,925 MB`** (`Shmem = 262 MB`, `/dev/shm` free `3,717 MB`, `/` free `1,432 MB`, `pgrep = 0`, home `references/approved` clean + `MANIFEST 15 OK`).
- **MOST any prior film start used**: **`3,065 MB`** upper bound (`2,942 MB` conservative lower bound, B7835 Start 1 at `24.0 s`).
- **Gate sum**:
  - `6,925 MB - 3,065 MB` = **`3,860 MB >= 3,300 MB`** (**PASS**, `+560 MB` above `3,300 MB` gate, `+860 MB` above `3,000 MB` floor).
  - `6,925 MB - 2,942 MB` = **`3,983 MB >= 3,300 MB`** (**PASS**, `+683 MB` above `3,300 MB` gate).
- **Draw tree**: `/tmp/work_draw` (`387 MB` non-`.git` copy of `07307998cb` with `38ed4dcb91` `src/world/lights.ts` sha256 `50fe7a5e8a72b07b`; Vite load hook swaps `/tmp/lights_base_07307998.ts` sha256 `c88f4c34d0bfc055` for `v1_film_base.png` so the two stills differ by `38ed4dcb91` and nothing else).
- **Bound & floors**: **`240 s`** wall clock, 1-sec floor watcher (`MemAvailable >= 3,000 MB`, `/` `>= 1,000 MB`), one Chromium at a time, fresh load per still, ONE try, no retry.

---

## 2. Film Box Forecasts (Burnt = `max(R,G,B) == 255`, `> 5.0%` = `BURNT`)

- **FF1 (`sal_R_hand_burnt [548, 378, 595, 395]`)**: film base `24.0%` BURNT (`[235.3, 153.5, 122.0]`) -> drops to **`0.0%`** (`<= 2.0%`), delta `[-2..-6, -5..-10, -5..-10]`.
- **FF2 (`sal_R_hand [556, 368, 594, 384]`)**: film base `1.5%` burnt (`[195.7, 122.3, 99.8]`) -> drops to **`0.0%`**, delta `[-0.5..-4.0, -1.0..-4.0, -1.0..-4.0]`.
- **FF3 (`sal_L_hand_2i [695, 355, 740, 375]` and `sal_L_hand [734, 392, 760, 408]`, `sal_face_broad [590, 175, 690, 290]`)**: **`0.0` RGB delta (`0` px touched)**, `0.0%` burnt.
- **FF4 (`brow_bridge [1040, 220, 1130, 238]`, film base `5.3%` BURNT)**: drops to **`0.0%`** (`<= 1.0%`).
- **FF5 (`cheek_nose [1040, 238, 1130, 265]`, film base `7.6%` BURNT)**: drops to **`0.0%`** (`<= 1.0%`).
- **FF6 (`tight_cluster [1044, 221, 1129, 251]`, film base `10.6%` BURNT)**: drops to **`0.0%`** (`<= 1.0%`).
- **FF7 (`left_subpatch [1044, 221, 1085, 265]`, film base `13.2%` BURNT)**: drops to **`0.0%`** (`<= 1.0%`).
- **FF8 (`donnie_fh_upper [1058, 224, 1104, 240]`, film base `4.8%` burnt)**: drops to **`0.0%`**.
- **FF9 (`forehead_upper [1040, 195, 1130, 220]`, `donnie_chin [1060, 290, 1085, 308]`, `donnie_jaw [1115, 285, 1155, 305]`, `donnie_neck [1090, 315, 1126, 328]`, `donnie_throat [1095, 321, 1111, 336]`)**: `0.0` delta (forehead seam `<= 0.5`), `0.0%` burnt.
- **FF10 (`donnie_R_hand`, `donnie_L_hand`, `vince_R_hand`, `vince_L_hand`)**: **`0.0` RGB delta (`0` px touched)**.
- **FF11 (Telemetry)**: wall time **`150–210 s`** (`<= 240 s`), **`memLeast >= 3,700 MB`** (`>= 3,000 MB` floor), **`rootLeast >= 1,380 MB`** (`>= 1,000 MB` floor).
