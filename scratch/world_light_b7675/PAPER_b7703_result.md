# B7703 Item 5 — Single Granted Start Result (`run_b7703.mjs`, Scratch Only)

- **Timestamp (MT)**: `2026-12-13 09:26 AM MST` (`MEASURED`)
- **Plan, Sheet & Runner Commit**: `0a5d81d351ea6c10a0d9cace50aada23f76d61ad` on `agent/world-light-b7675-scratch` (`MEASURED`)
- **Base Commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Outcome**: **Outcome A** (`exit 0`, all 4 triples within `+-10.0 / 255`, all 5 other boxes `0.0 / 255` rough & film, both rough stills `diff_px = 0`) (`MEASURED`)
- **Status**: Two-part way stays **SCRATCH ONLY**; no bar MET; no retry run; `src/world/lights.ts` restored to `07307998` at `335.99 s` (`git diff src/` empty) (`MEASURED`).

---

## 1. Gates, Timing, and Memory Floors (`MEASURED`)

- **15-file gate**: `15_OK` (`MEASURED`)
- **Gate (i) pre-start memory**: `MemAvailable = 6,105 MB` (`>= 5,600 MB`, PASS) (`MEASURED`)
- **Pre-start disk**: `/` free `1,869 MB`, `/dev/shm` free `2,973 MB` (`MEASURED`)
- **Bound**: `600 s` (`STATED`)
- **Elapsed**: `334.14 s` draw (`335.99 s` total with restore; `264.01 s` under `600 s` bound) (`MEASURED`)
- **Per-still timing & memory (sampled before `ctx.close()`, film floor `3,000 MB`)**:
  - `v1_rough_chg`: `dt = 19.15 s`, `elapsed = 22.24 s`, `mem = 4,757 MB`, `root = 1,867 MB`, `shm = 2,964 MB`, `bytes = 1,640,424` (`MEASURED`)
  - `over_rough_chg`: `dt = 27.76 s`, `elapsed = 50.58 s`, `mem = 4,621 MB`, `root = 1,867 MB`, `shm = 2,959 MB`, `bytes = 5,298,209` (`MEASURED`)
  - `v1_film_chg`: `dt = 81.83 s`, `elapsed = 132.56 s`, `mem = 3,499 MB`, `root = 1,863 MB`, `shm = 2,957 MB`, `bytes = 1,610,759` (`MEASURED`)
  - `over_film_chg`: `dt = 201.45 s`, `elapsed = 334.14 s`, `mem = 3,589 MB`, `root = 1,863 MB`, `shm = 2,952 MB`, `bytes = 5,035,551` (`MEASURED`)
- **Lowest readings**: `memLeast = 3,499 MB` (`+499 MB` above `3,000 MB` film floor), `rootLeast = 1,863 MB` (`+863 MB` above `1,000 MB` floor), `shmLeast = 2,952 MB` (`MEASURED`)
- **Gate (ii) px-for-px rough equality vs kept `/dev/shm/b7675_out/{v1_rough_chg,over_rough_chg}.png`**:
  - `v1_rough_chg.png`: `diff_px = 0`, `max_diff = 0` (PASS) (`MEASURED`)
  - `over_rough_chg.png`: `diff_px = 0`, `max_diff = 0` (PASS) (`MEASURED`)

---

## 2. F1–F5 Measured vs B7703 Plan Forecast (`0a5d81d3`) & V1 Targets (`MEASURED`)

V1 targets (`+-10.0 / 255`): `donnie_R_hand = [152.0, 97.4, 78.1]`, `donnie_L_hand = [185.0, 115.1, 91.9]` (`STATED`).

| Check | Box (`n`) | B7703 Forecast (Band) | B7703 Measured | Miss (`meas - fcst`) | `delta_v1` | `maxAbs` | Band (`<= 10.0`) |
|---|---|---|---|---|---|---|---|
| F1 | `rough.donnie_R_hand` (`2,461`) | `[152.1, 105.0, 78.9]` (`+-0.0`) | `[152.1, 105.0, 78.9]` | `[0.0, 0.0, 0.0]` | `[+0.1, +7.6, +0.8]` | `7.6` | IN (`MEASURED`) |
| F2 | `rough.donnie_L_hand` (`3,745`) | `[183.6, 115.9, 84.4]` (`+-0.0`) | `[183.6, 115.9, 84.4]` | `[0.0, 0.0, 0.0]` | `[-1.4, +0.8, -7.5]` | `7.5` | IN (`MEASURED`) |
| F3 | `film.donnie_R_hand` (`2,474`) | `[147.9, 98.8, 74.0]` (`+-0.3/0.3/0.5`) | `[147.9, 98.8, 74.5]` | `[0.0, 0.0, +0.5]` | `[-4.1, +1.4, -3.6]` | `4.1` | IN (`MEASURED`) |
| F4 | `film.donnie_L_hand` (`3,707`) | `[178.3, 107.1, 87.0]` (`+-0.3/0.3/1.2`) | `[178.0, 106.9, 87.8]` | `[-0.3, -0.2, +0.8]` | `[-7.0, -8.2, -4.1]` | `8.2` | IN (`MEASURED`) |
| F5 | 5 other boxes (`vince_R/L`, `sal_R/L`, `donnie_neck`) | `0.0` rough & film (`+-0.0`) | `0.0` rough & film | `0.0` | `0.0` | `0.0` | IN (`MEASURED`) |

Every single channel landed inside its forecast band (`|miss| <= 0.3` R, `<= 0.2` G, `<= 0.8` B) and within `+-10.0 / 255` (`maxAbs = 8.2`, minimum room to `10.0` is `1.8 / 255` on `film.donnie_L_hand` Green) (`MEASURED`).

---

## 3. Overhead `over` Hand Readings & Linear L/R Ratios (`MEASURED`)

| Still | R hand sRGB | L hand sRGB | `L / R` linear (`R, G, B`) |
|---|---|---|---|
| `over_rough_base` | `[148.89, 81.47, 53.80]` | `[239.14, 154.33, 124.82]` | `[2.8826, 3.9960, 5.8796]` (`MEASURED`) |
| `over_rough_chg` | `[151.44, 83.26, 55.09]` | `[189.84, 124.19, 94.32]` | `[1.6998, 2.5758, 3.5432]` (`MEASURED`) |
| `over_film_base` | `[156.31, 92.14, 60.97]` | `[222.02, 125.84, 91.76]` | `[2.1903, 1.9472, 2.2948]` (`MEASURED`) |
| `over_film_chg` | `[160.44, 92.93, 73.98]` | `[178.26, 101.77, 83.78]` | `[1.2797, 1.2353, 1.3250]` (`MEASURED`) |

---

## 4. Post-Run Hygiene (`MEASURED`)

- `pgrep -fc 'chromium|chrome|vite|vitest'` = `0` (`MEASURED`)
- Home `/home/user/workspace/VR-Poker`: `git status --short references/approved` prints nothing; `MANIFEST 15 OK` (`MEASURED`)
- Scratch `/dev/shm/work_bfa3d3fa`: `git diff src/` empty; `git status --short references/approved` prints nothing; `MANIFEST 15 OK` (`MEASURED`)
- Free MB: `/` `1,869 MB`, `/dev/shm` `2,952 MB`, `MemAvailable` `6,154 MB` (`MEASURED`)
