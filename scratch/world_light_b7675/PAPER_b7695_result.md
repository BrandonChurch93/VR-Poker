# B7695 Item 8 — Single Granted Start Result (`run_b7695.mjs`)

- **Timestamp (MT)**: `2026-12-13 09:14 AM MST` (`MEASURED`)
- **Plan & Runner Commit**: `09adcb361b54b5de44eb7d67adf320172f87a105` on `agent/world-light-b7675-scratch` (`MEASURED`)
- **Base Commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Outcome**: **Outcome B** (`STOP OUTCOME_B_TRIPLE_OUT_OF_BAND`, exit code `11`) (`MEASURED`)
- **No retry run**; `src/world/lights.ts` restored to `07307998` at `342.56 s` (`git diff src/` = `0` lines) (`MEASURED`).

---

## 1. Gates, Timing, and Memory Floors (`MEASURED`)

- **15-file gate**: `15_OK` (`MEASURED`)
- **Gate (i) pre-start memory**: `MemAvailable = 6,135 MB` (`>= 5,600 MB`, PASS) (`MEASURED`)
- **Pre-start disk**: `/` free `1,869 MB`, `/dev/shm` free `2,995 MB` (`MEASURED`)
- **Bound**: `600 s` (`720 s` max allowed) (`STATED`)
- **Total elapsed (all 4 stills)**: `339.35 s` (`260.65 s` under `600 s` bound; `32.65 s` faster than `~372 s` forecast) (`MEASURED`)
- **Per-still timing & memory (sampled before `ctx.close()`, film floor `3,000 MB`)**:
  - `v1_rough_chg`: `dt = 21.96 s`, `elapsed = 24.38 s`, `mem = 4,756 MB`, `root = 1,867 MB`, `shm = 2,986 MB`, `bytes = 1,640,424` (`MEASURED`)
  - `over_rough_chg`: `dt = 27.65 s`, `elapsed = 52.20 s`, `mem = 4,621 MB`, `root = 1,867 MB`, `shm = 2,981 MB`, `bytes = 5,298,209` (`MEASURED`)
  - `v1_film_chg`: `dt = 85.55 s`, `elapsed = 137.95 s`, `mem = 3,503 MB`, `root = 1,863 MB`, `shm = 2,979 MB`, `bytes = 1,610,598` (`MEASURED`)
  - `over_film_chg`: `dt = 201.25 s`, `elapsed = 339.35 s`, `mem = 3,483 MB`, `root = 1,863 MB`, `shm = 2,974 MB`, `bytes = 5,035,242` (`MEASURED`)
- **Lowest readings**: `memLeast = 3,483 MB` (`+483 MB` above `3,000 MB` film floor), `rootLeast = 1,863 MB` (`+863 MB` above `1,000 MB` floor), `shmLeast = 2,974 MB` (`MEASURED`)
- **Gate (ii) px-for-px rough equality vs kept `/dev/shm/b7675_out/{v1_rough_chg,over_rough_chg}.png`**:
  - `v1_rough_chg.png`: `diff_px = 0`, `max_diff = 0` (PASS) (`MEASURED`)
  - `over_rough_chg.png`: `diff_px = 0`, `max_diff = 0` (PASS) (`MEASURED`)

---

## 2. F1–F5 Measured Triples vs V1 Targets (`+-10.0 / 255`) (`MEASURED`)

V1 targets: `donnie_R_hand = [152.0, 97.4, 78.1]`, `donnie_L_hand = [185.0, 115.1, 91.9]` (`STATED`).

| Check | Box (`n`) | As-is `07307998` | B7695 Changed | `delta_v1` | `maxAbs` | Band (`<= 10.0`) |
|---|---|---|---|---|---|---|
| F1 | `rough.donnie_R_hand` (`2,461`) | `[145.6, 100.5, 75.3]` | `[152.1, 105.0, 78.9]` | `[+0.1, +7.6, +0.8]` | `7.6` | IN (`MEASURED`) |
| F2 | `rough.donnie_L_hand` (`3,745`) | `[202.8, 125.4, 95.1]` | `[183.6, 115.9, 84.4]` | `[-1.4, +0.8, -7.5]` | `7.5` | IN (`MEASURED`) |
| F3 | `film.donnie_R_hand` (`2,474`) | `[140.8, 94.5, 68.3]` | `[147.9, 98.8, 73.1]` | `[-4.1, +1.4, -5.0]` | `5.0` | IN (`MEASURED`) |
| F4 | `film.donnie_L_hand` (`3,707`) | `[191.2, 111.7, 79.0]` | `[178.3, 107.1, 81.0]` | `[-6.7, -8.0, -10.9]` | `10.9` | **OUT (`0.9` over in B)** (`MEASURED`) |
| F5 | `vince_R_hand`, `vince_L_hand`, `sal_R_hand`, `sal_L_hand`, `donnie_neck` | — | — | `0.0` rough & `0.0` film | `0.0` | IN (`MEASURED`) |

### Forecast vs Measured Gap on Film (`RECKONED` from `MEASURED` B7687 vs B7695)
- B7687 (`bsGrade = (1.00, 1.00, 1.00)`) to B7695 (`bsGrade = (1.16, 1.10, 1.42)` blended by `smoothstep(0.94, 1.02, vBodySkinWorldPos.y)`):
  - `film.donnie_R_hand`: `[145.4, 98.1, 71.9]` -> `[147.9, 98.8, 73.1]` (`+2.5, +0.7, +1.2` sRGB; linear ratio `[1.037, 1.015, 1.037]`) (`MEASURED`).
  - `film.donnie_L_hand`: `[174.1, 105.5, 72.5]` -> `[178.3, 107.1, 81.0]` (`+4.2, +1.6, +8.5` sRGB; linear ratio `[1.052, 1.035, 1.275]`) (`MEASURED`).
- Both film hands received less than the full `(1.16, 1.10, 1.42)` factor (`RECKONED`: partial attenuation from the `smoothstep(0.94, 1.02, vBodySkinWorldPos.y)` ramp plus specular/non-diffuse terms not scaled by `diffuseColor.rgb *= bsGrade`). `film.donnie_L_hand` blue moved `+8.5 / 255` (`-19.4` -> `-10.9`), landing `0.9 / 255` short of `-10.0`, while `film.donnie_R_hand` improved from `maxAbs 6.6` to `5.0` (`MEASURED`).

---

## 3. Overhead `over` Hand Readings & Linear L/R Ratios (`MEASURED`)

| Still | R hand sRGB | L hand sRGB | `L / R` linear (`R, G, B`) |
|---|---|---|---|
| `over_rough_base` | `[148.89, 81.47, 53.80]` | `[239.14, 154.33, 124.82]` | `[2.8826, 3.9960, 5.8796]` (`MEASURED`) |
| `over_rough_chg` | `[151.44, 83.26, 55.09]` | `[189.84, 124.19, 94.32]` | `[1.6998, 2.5758, 3.5432]` (`MEASURED`) |
| `over_film_base` | `[156.31, 92.14, 60.97]` | `[222.02, 125.84, 91.76]` | `[2.1903, 1.9472, 2.2948]` (`MEASURED`) |
| `over_film_chg` | `[160.80, 93.15, 68.08]` | `[178.57, 101.93, 76.58]` | `[1.2781, 1.2328, 1.3011]` (`MEASURED`) |

---

## 4. Post-Run Hygiene (`MEASURED`)

- `pgrep -fc 'chromium|chrome|vite|vitest'` = `0` (`MEASURED`)
- Home `/home/user/workspace/VR-Poker`: `git status --short references/approved` prints nothing; `MANIFEST 15 OK` (`MEASURED`)
- Scratch `/dev/shm/work_bfa3d3fa`: `git diff src/` empty; `git status --short references/approved` prints nothing; `MANIFEST 15 OK` (`MEASURED`)
- Free MB: `/` `1,869 MB`, `/dev/shm` `2,974 MB`, `MemAvailable` `6,179 MB` (`MEASURED`)
