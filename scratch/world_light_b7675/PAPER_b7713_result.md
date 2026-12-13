# B7713 Item 7 & 8 — Two-Still Completion Result (`blue 1.75` + `donnie_painted` Sheen=0 Alone)

- **Timestamp (MT)**: `2026-12-13 09:50 AM MST` (`MEASURED`)
- **Item 6 Commit**: `4f16c39030156be100ceb9be6dcdef93e195d637` on `agent/world-light-b7675-scratch` (`MEASURED`)
- **Base Commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Completed both un-drawn stills in `49.57 s` (`exit 0`); no retry; `src/world/lights.ts` restored to `07307998` and `/tmp/donnie-body.rough.painted_nosheen.glb` removed at `49.57 s`; reading only, no bar MET (`MEASURED`).

---

## 1. Gates, Runtime, and Floor Readings (`MEASURED`)

- **15-file gate**: `15_OK` (`MEASURED`)
- **Gate (i) pre-start memory**: `MemAvailable = 6,134 MB` (check 1 of 10, `>= 5,600 MB`, PASS); `6,049 MB` at runner start (`MEASURED`)
- **Dry-matched edit applied**: `src/world/lights.ts:1638-1653` (`blue 1.75`, Part 1 film-only + Part 2 shared) at `0.23 s`, restored at `49.57 s` (`MEASURED`)
- **Scratch GLB**: `ZEROED_SHEEN mat=donnie_painted` (`changed = 1`); `KEPT_SHEEN` on `donnie_cloth_satin_cream` (`0.32`) and `donnie_clay_standin_head` (`0.50`); removed at `49.57 s` (`MEASURED`)
- **Bound & elapsed**: `150 s` bound; total `49.57 s` (`100.43 s` under bound):
  - `v1_rough_chg_nosheen`: `routed = 1`, `dt = 19.20 s`, `elapsed = 20.80 s`, `mem = 4,688 MB`, `root = 1,865 MB`, `shm = 2,915 MB` (`MEASURED`)
  - `over_rough_chg_nosheen`: `routed = 1`, `dt = 27.24 s`, `elapsed = 48.39 s`, `mem = 4,471 MB`, `root = 1,865 MB`, `shm = 2,910 MB` (`MEASURED`)
- **Lowest memory**: `4,471 MB` (`+1,471 MB` above `3,000 MB` floor) (`MEASURED`)

---

## 2. Measured Readings (`MEASURED`)

V1 targets (`+-10.0 / 255`): `donnie_R_hand = [152.0, 97.4, 78.1]`, `donnie_L_hand = [185.0, 115.1, 91.9]` (`STATED`).

### Seat Rough Rows (`v1_rough_chg_nosheen`, `blue 1.75` + `donnie_painted` Sheen=0 Alone)
- **`seat rough R` (`n = 2,461`)**: **`[148.4, 99.3, 72.4]`**, `delta_v1 = [-3.6, +1.9, -5.7]`, **`maxAbs = 5.7` (IN)** (forecast `[144.3, 96.8, 71.1]` `+-2.0`, miss `[+4.1, +2.5, +1.3]`) (`MEASURED`).
- **`seat rough L` (`n = 3,745`)**: **`[176.1, 104.3, 71.7]`**, `delta_v1 = [-8.9, -10.8, -20.2]`, **`maxAbs = 20.2` (OUT in G & B)** (forecast `[175.6, 105.2, 74.5]` `+-2.5`, miss `[+0.5, -0.9, -2.8]`; compare B7687 film before Part 1: `[174.1, 105.5, 72.5]`, `delta_v1 = [-10.9, -9.6, -19.4]` — rough without sheen and film before Part 1 are within `~1–2 / 255`!) (`MEASURED`).
- **5 other boxes (`vince_R/L`, `sal_R/L`, `donnie_neck`, `chg_nosheen` vs `base_nosheen`)**: **`0.0 / 255`** (`MEASURED`).

### Overhead `over_rough_chg_nosheen`
- **`R_box [1080, 300, 1380, 560]`**: `[151.57, 83.13, 54.97]`, `p95 [170.0, 96.0, 64.0]`, `p99 [180.0, 103.0, 69.0]` (`MEASURED`).
- **`L_box [2360, 330, 2600, 450]`**: `[168.60, 92.75, 62.16]`, `p95 [216.0, 132.0, 93.0]`, `p99 [220.0, 136.0, 97.0]` (`MEASURED`).
- **`L / R` linear**: **`[1.3144, 1.3394, 1.3719]`** (compare `over_film_chg` `[1.2797, 1.2353, 1.3250]`, and `over_base_nosheen` `[2.8337, 3.0462, 3.8969]`) (`MEASURED`).

### Pixels That Differ Outside Donnie's Two Hand Boxes (`chg_nosheen` vs `base_nosheen`)
- **`seat`**: `3,612` px (`>5`: `3,425`), 100% inside `[880, 438, 1022, 541]` (Donnie's hands/wrists), `max_ch = 129` at `(1021, 499)`, **`0` px outside `[780, 400, 1030, 560]`** (`MEASURED`).
- **`over`**: `655,123` px (`>5`: `628,420`), 100% inside `[877, 214, 2719, 1156]` (Donnie's two hands/wrists), `max_ch = 127` at `(2566, 520)` (`MEASURED`).

---

## 3. Item 8 Sheet (`b7713_kept_sheet.jpg`)

- File: `scratch/world_light_b7675/b7713_kept_sheet.jpg` (`1562x2056`), all 8 cells populated (`WITH SHEEN` left vs `donnie_painted SHEEN=0 ALONE` right, `SEAT` & `OVER`, `AS-IS 07307998` & `SCRATCH blue 1.75`, 1x drawn + 3x on Donnie's hands) (`MEASURED`).
- For the lead's eye and Brandon only; goes to no reader; key logged in `/tmp/world_light_sheet_keys.txt` and not pushed (`STATED`).

---

## 4. Post-Run Hygiene (`MEASURED`)

- `pgrep -fc 'chromium|chrome|vite|vitest'` = `0` (`MEASURED`)
- `/tmp/donnie-body.rough.painted_nosheen.glb` removed (`NO`) (`MEASURED`)
- Home `/home/user/workspace/VR-Poker`: `git status --short references/approved` prints nothing; `MANIFEST 15 OK` (`MEASURED`)
- Scratch `/dev/shm/work_bfa3d3fa`: `git diff -- src/ config/ tests/ public/ pipeline/` empty; `git status --short references/approved` prints nothing; `MANIFEST 15 OK` (`MEASURED`)
- Free MB: `/` `1,869 MB`, `/dev/shm` `2,909 MB`, `MemAvailable` `6,110 MB` (`MEASURED`)
